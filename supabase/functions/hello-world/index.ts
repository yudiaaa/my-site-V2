import { serveEdgeFunction } from "../_shared/edgeFunction.ts";
import { corsHeaders } from "../_shared/cors.ts";

// Hello World 云函数
// - 无需登录（requireAuth: false）
// - 支持 GET query `name`，也读取 POST body，便于前端 supabase.functions.invoke 调用
// - 返回 { message: "Hello, {name}!" }

serveEdgeFunction(async ({ req, supabaseService }) => {
  console.info("[hello-world] 开始处理请求", {
    method: req.method,
    url: req.url,
  });

  // 逻辑处理前：解析 query 与 POST body
  const { searchParams } = new URL(req.url);
  let name = searchParams.get("name") ?? "World";

  if (req.method === "POST") {
    try {
      const text = await req.text();
      console.info("[hello-world] POST 传入原文", text);
      if (text) {
        const payload = JSON.parse(text);
        console.info("[hello-world] POST 解析后的值", payload);
        if (payload && typeof payload.name === "string" && payload.name.trim()) {
          name = payload.name.trim();
        }
      }
    } catch (parseError) {
      console.error("[hello-world] POST body 解析失败", parseError);
    }
  }

  // supabaseService 已注入，本函数无需查库
  void supabaseService;

  const body = { message: `Hello, ${name}!` };
  console.info("[hello-world] 返回前", body);

  return new Response(JSON.stringify(body), {
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}, { requireAuth: false });
