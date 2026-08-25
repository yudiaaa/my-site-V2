import { serveEdgeFunction } from "../_shared/edgeFunction.ts";
import { corsHeaders } from "../_shared/cors.ts";

// 随机狗狗：GET 转发 dog.ceo 随机照片接口，无需登录
serveEdgeFunction(async () => {
  console.log("[random-dog] 请求上游: https://dog.ceo/api/breeds/image/random");
  const res = await fetch("https://dog.ceo/api/breeds/image/random");

  if (!res.ok) {
    console.error("[random-dog] 上游失败, status:", res.status);
    throw new Error("获取随机狗狗失败");
  }

  const data = await res.json();
  console.log("[random-dog] 上游返回:", JSON.stringify(data));

  return new Response(JSON.stringify(data), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}, { requireAuth: false });
