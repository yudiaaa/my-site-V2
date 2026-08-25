import { serveEdgeFunction } from "../_shared/edgeFunction.ts";
import { corsHeaders } from "../_shared/cors.ts";

/**
 * profiles 胖函数（必须登录）
 * - GET：查询当前用户资料；不存在则用 Service Role 创建默认资料后返回
 * - POST / PUT / PATCH：更新当前用户资料（nickname / gender / avatar）
 * - 默认昵称：yudia朋友 + 随机乱码
 * - 默认性别：0（未知）
 * - 默认头像：固定 DiceBear URL
 */

const PROFILE_COLUMNS = "user_id, nickname, gender, avatar, created_at";

/** 性别：0未知 1男 2女 */
const DEFAULT_GENDER = 0;

/** 新用户统一使用的默认头像 */
const DEFAULT_AVATAR_URL =
  "https://api.dicebear.com/9.x/adventurer/svg?seed=yudia-friend";

/** 生成短随机乱码，拼在默认昵称后面 */
function randomSuffix(length = 6): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => chars[byte % chars.length]).join("");
}

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

function requireUserId(user: { id?: string }): string {
  const userId = user?.id;
  if (!userId) {
    console.error("[profiles] 认证用户缺少 id", user);
    throw new Error("无法识别当前用户");
  }
  return userId;
}

/** 读取 JSON body，并在后台打印原文与解析结果 */
async function readJsonBody(req: Request, method: string): Promise<Record<string, unknown>> {
  const text = await req.text();
  console.info(`[profiles] ${method} 传入原文`, text);

  if (!text.trim()) {
    console.info(`[profiles] ${method} body 为空`);
    return {};
  }

  try {
    const payload = JSON.parse(text);
    console.info(`[profiles] ${method} 解析后的值`, payload);
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      throw new Error("请求体必须是对象");
    }
    return payload as Record<string, unknown>;
  } catch (parseError) {
    if (parseError instanceof Error && parseError.message === "请求体必须是对象") {
      throw parseError;
    }
    console.error(`[profiles] ${method} body 解析失败`, parseError);
    throw new Error("请求体不是合法 JSON");
  }
}

/** 查询资料；没有则创建默认行 */
async function getOrCreateProfile(supabaseService: any, userId: string) {
  console.info("[profiles] 查询资料", { userId });
  const { data: existing, error: selectError } = await supabaseService
    .from("profiles")
    .select(PROFILE_COLUMNS)
    .eq("user_id", userId)
    .maybeSingle();

  if (selectError) {
    console.error("[profiles] 查询失败", selectError);
    throw new Error("查询用户资料失败");
  }

  if (existing) {
    return { profile: existing, created: false };
  }

  const nickname = `yudia朋友${randomSuffix()}`;
  const insertRow = {
    user_id: userId,
    nickname,
    gender: DEFAULT_GENDER,
    avatar: DEFAULT_AVATAR_URL,
  };

  console.info("[profiles] 资料不存在，准备用 Service Role 创建", insertRow);

  const { data: created, error: insertError } = await supabaseService
    .from("profiles")
    .insert(insertRow)
    .select(PROFILE_COLUMNS)
    .single();

  if (insertError) {
    console.error("[profiles] 创建资料失败", insertError);
    if (insertError.code === "23505") {
      console.info("[profiles] 主键冲突，回读已有资料", { userId });
      const { data: raced, error: retryError } = await supabaseService
        .from("profiles")
        .select(PROFILE_COLUMNS)
        .eq("user_id", userId)
        .maybeSingle();

      if (retryError || !raced) {
        console.error("[profiles] 冲突后回读失败", retryError);
        throw new Error("创建用户资料失败");
      }

      return { profile: raced, created: false };
    }

    throw new Error("创建用户资料失败");
  }

  return { profile: created, created: true };
}

/** 只接受 nickname / gender / avatar，忽略其余字段 */
function buildProfilePatch(payload: Record<string, unknown>): Record<string, unknown> {
  const patch: Record<string, unknown> = {};

  if (payload.nickname !== undefined) {
    if (typeof payload.nickname !== "string" || !payload.nickname.trim()) {
      throw new Error("昵称不能为空");
    }
    patch.nickname = payload.nickname.trim();
  }

  if (payload.gender !== undefined) {
    const gender = Number(payload.gender);
    if (![0, 1, 2].includes(gender)) {
      throw new Error("性别只能是 0未知、1男、2女");
    }
    patch.gender = gender;
  }

  if (payload.avatar !== undefined) {
    if (typeof payload.avatar !== "string") {
      throw new Error("头像必须是 URL 字符串");
    }
    patch.avatar = payload.avatar.trim();
  }

  if (Object.keys(patch).length === 0) {
    throw new Error("没有可更新的字段");
  }

  return patch;
}

serveEdgeFunction(async ({ req, supabaseService, user }) => {
  const method = req.method.toUpperCase();
  console.info("[profiles] 开始处理请求", {
    method,
    url: req.url,
    userId: user?.id,
    email: user?.email,
  });

  const userId = requireUserId(user);

  // GET：查询（必要时创建默认资料）
  if (method === "GET") {
    const result = await getOrCreateProfile(supabaseService, userId);
    const body = { profile: result.profile, created: result.created };
    console.info("[profiles] 返回前（查询）", body);
    return jsonResponse(body);
  }

  // POST / PUT / PATCH：更新资料
  if (method === "POST" || method === "PUT" || method === "PATCH") {
    const payload = await readJsonBody(req, method);
    const patch = buildProfilePatch(payload);
    console.info("[profiles] 准备更新字段", patch);

    // 没有资料时先创建，再更新，避免更新落空
    await getOrCreateProfile(supabaseService, userId);

    const { data: updated, error: updateError } = await supabaseService
      .from("profiles")
      .update(patch)
      .eq("user_id", userId)
      .select(PROFILE_COLUMNS)
      .single();

    if (updateError || !updated) {
      console.error("[profiles] 更新失败", updateError);
      throw new Error("更新用户资料失败");
    }

    const body = { profile: updated, updated: true };
    console.info("[profiles] 返回前（更新）", body);
    return jsonResponse(body);
  }

  console.error("[profiles] 不支持的请求方法", method);
  throw new Error("不支持的请求方法，请使用 GET 查询，或 POST/PUT/PATCH 更新");
}, { requireAuth: true });
