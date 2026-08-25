import { serveEdgeFunction } from "../_shared/edgeFunction.ts";
import { corsHeaders } from "../_shared/cors.ts";
import { authenticateUser } from "../_shared/auth.ts";

/**
 * comments 胖函数（可选登录）
 * - GET：公开查询可见留言（未删除且已审核），附带 profiles 的 nickname / avatar；游客可看
 * - POST：发表留言，必须登录；content 必填；user_id 取当前登录用户
 * - DELETE：软删除自己的留言（is_deleted = true），必须登录且只能删自己的
 */

const COMMENT_COLUMNS = "id, user_id, content, is_deleted, is_approved, created_at";
const MAX_CONTENT_LENGTH = 2000;
const FALLBACK_NICKNAME = "yudia朋友";

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

function requireUserId(user: { id?: string } | null): string {
  const userId = user?.id;
  if (!userId) {
    console.error("[comments] 认证用户缺少 id", user);
    throw new Error("无法识别当前用户");
  }
  return userId;
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    .test(value);
}

/** 读取 JSON body，并在后台打印原文与解析结果 */
async function readJsonBody(req: Request, method: string): Promise<Record<string, unknown>> {
  const text = await req.text();
  console.info(`[comments] ${method} 传入原文`, text);

  if (!text.trim()) {
    console.info(`[comments] ${method} body 为空`);
    return {};
  }

  try {
    const payload = JSON.parse(text);
    console.info(`[comments] ${method} 解析后的值`, payload);
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      throw new Error("请求体必须是对象");
    }
    return payload as Record<string, unknown>;
  } catch (parseError) {
    if (parseError instanceof Error && parseError.message === "请求体必须是对象") {
      throw parseError;
    }
    console.error(`[comments] ${method} body 解析失败`, parseError);
    throw new Error("请求体不是合法 JSON");
  }
}

function getBearerToken(req: Request): string {
  const authHeader = req.headers.get("Authorization") ?? "";
  return authHeader.replace(/^Bearer\s+/i, "").trim();
}

/** 游客请求会带 anon key，不能当作用户 JWT 去 getUser */
function looksLikeUserAccessToken(token: string): boolean {
  if (!token) return false;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
  const publishableKey = Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? "";
  if (token === anonKey || token === publishableKey) return false;
  return true;
}

function resolveNickname(value: unknown): string {
  if (typeof value !== "string") return FALLBACK_NICKNAME;
  const nickname = value.trim();
  return nickname || FALLBACK_NICKNAME;
}

/**
 * 给留言补上 profiles 里的昵称和头像。
 * nickname / avatar 同时写在顶层和 author，避免前端漏读嵌套字段。
 */
async function attachAuthors(supabaseService: any, comments: any[]) {
  const userIds = [
    ...new Set(
      comments
        .map((item) => (item?.user_id ? String(item.user_id) : ""))
        .filter(Boolean),
    ),
  ];

  if (userIds.length === 0) {
    console.info("[comments] 留言没有 user_id，跳过作者资料");
    return comments.map((item) => withAuthor(item, null));
  }

  console.info("[comments] 查询作者资料", { userIds });
  const { data: profiles, error } = await supabaseService
    .from("profiles")
    .select("user_id, nickname, avatar")
    .in("user_id", userIds);

  if (error) {
    console.error("[comments] 查询作者资料失败", error);
    throw new Error("查询留言作者失败");
  }

  const profileMap = new Map(
    (profiles ?? []).map((row: { user_id: string }) => [String(row.user_id), row]),
  );

  console.info("[comments] 作者资料匹配结果", {
    requested: userIds.length,
    found: profileMap.size,
    nicknames: userIds.map((id) => ({
      user_id: id,
      nickname: resolveNickname(profileMap.get(id)?.nickname),
    })),
  });

  return comments.map((item) => withAuthor(item, profileMap.get(String(item.user_id)) ?? null));
}

function withAuthor(comment: any, profile: { nickname?: string; avatar?: string } | null) {
  const author = {
    user_id: comment?.user_id ? String(comment.user_id) : null,
    nickname: resolveNickname(profile?.nickname),
    avatar: profile?.avatar ?? null,
  };

  return {
    ...comment,
    nickname: author.nickname,
    avatar: author.avatar,
    author,
  };
}

serveEdgeFunction(async ({ req, supabaseService }) => {
  const method = req.method.toUpperCase();

  // 可选登录：GET 允许游客；POST / DELETE 必须登录
  let user: { id?: string; email?: string } | null = null;
  const token = getBearerToken(req);

  if (looksLikeUserAccessToken(token)) {
    console.info("[comments] 逻辑处理前：尝试验证登录态");
    const authResult = await authenticateUser(supabaseService, req);
    if (authResult.isAuthenticated) {
      user = authResult.user;
    } else {
      console.info("[comments] 用户 JWT 无效", { method, error: authResult.error });
      if (method !== "GET") {
        throw new Error(authResult.error || "请先登录");
      }
    }
  } else {
    console.info("[comments] 逻辑处理前：当前为游客请求", { method });
  }

  console.info("[comments] 开始处理请求", {
    method,
    url: req.url,
    isAuthenticated: Boolean(user),
    userId: user?.id ?? null,
    email: user?.email ?? null,
  });

  // GET：公开查询可见留言列表
  if (method === "GET") {
    console.info("[comments] 查询可见留言", {
      viewer: user?.id ?? "guest",
    });
    const { data, error } = await supabaseService
      .from("comments")
      .select(COMMENT_COLUMNS)
      .eq("is_deleted", false)
      .eq("is_approved", true)
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      console.error("[comments] 查询失败", error);
      throw new Error("查询留言失败");
    }

    const comments = await attachAuthors(supabaseService, data ?? []);
    const body = { comments };
    console.info("[comments] 返回前（查询）", {
      count: comments.length,
      items: comments.map((item: { id: string; nickname?: string }) => ({
        id: item.id,
        nickname: item.nickname,
      })),
    });
    return jsonResponse(body);
  }

  if (!user) {
    console.error("[comments] 写操作拒绝：未登录", { method });
    throw new Error("请先登录后再留言");
  }

  const userId = requireUserId(user);

  // POST：发表留言
  if (method === "POST") {
    const payload = await readJsonBody(req, method);
    const content = typeof payload.content === "string" ? payload.content.trim() : "";

    if (!content) {
      throw new Error("留言内容不能为空");
    }
    if (content.length > MAX_CONTENT_LENGTH) {
      throw new Error(`留言不能超过 ${MAX_CONTENT_LENGTH} 字`);
    }

    const insertRow = {
      user_id: userId,
      content,
      is_deleted: false,
      is_approved: true,
    };

    console.info("[comments] 准备发表留言", insertRow);
    const { data: created, error: insertError } = await supabaseService
      .from("comments")
      .insert(insertRow)
      .select(COMMENT_COLUMNS)
      .single();

    if (insertError || !created) {
      console.error("[comments] 发表失败", insertError);
      throw new Error("发表留言失败");
    }

    const [comment] = await attachAuthors(supabaseService, [created]);
    const body = { comment, created: true };
    console.info("[comments] 返回前（发表）", {
      id: comment.id,
      nickname: comment.nickname,
      content: comment.content,
    });
    return jsonResponse(body);
  }

  // DELETE：只能软删除自己的留言
  if (method === "DELETE") {
    const payload = await readJsonBody(req, method);
    const id = typeof payload.id === "string" ? payload.id.trim() : "";

    if (!id || !isUuid(id)) {
      throw new Error("请提供要删除的留言 id");
    }

    console.info("[comments] 准备删除留言", { id, userId });
    const { data: existing, error: selectError } = await supabaseService
      .from("comments")
      .select(COMMENT_COLUMNS)
      .eq("id", id)
      .maybeSingle();

    if (selectError) {
      console.error("[comments] 删除前查询失败", selectError);
      throw new Error("查询留言失败");
    }
    if (!existing) {
      throw new Error("留言不存在");
    }
    if (existing.user_id !== userId) {
      console.error("[comments] 越权删除", { id, owner: existing.user_id, userId });
      throw new Error("只能删除自己的留言");
    }
    if (existing.is_deleted) {
      const [comment] = await attachAuthors(supabaseService, [existing]);
      const body = { comment, deleted: false };
      console.info("[comments] 返回前（已删除）", { id: comment.id, nickname: comment.nickname });
      return jsonResponse(body);
    }

    const { data: deleted, error: updateError } = await supabaseService
      .from("comments")
      .update({ is_deleted: true })
      .eq("id", id)
      .eq("user_id", userId)
      .select(COMMENT_COLUMNS)
      .single();

    if (updateError || !deleted) {
      console.error("[comments] 删除失败", updateError);
      throw new Error("删除留言失败");
    }

    const [comment] = await attachAuthors(supabaseService, [deleted]);
    const body = { comment, deleted: true };
    console.info("[comments] 返回前（删除）", { id: comment.id, nickname: comment.nickname });
    return jsonResponse(body);
  }

  console.error("[comments] 不支持的请求方法", method);
  throw new Error("不支持的请求方法，请使用 GET 查询、POST 留言、DELETE 删除");
}, { requireAuth: false });
