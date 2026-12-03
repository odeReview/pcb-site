// ============================================================
// 询盘端点（Keystatic 版，无 Sanity）
// POST /api/inquiry：接收表单 → 发邮件（Web3Forms，免费）
// 在 Cloudflare 适配器 Worker 内以服务端渲染方式运行（prerender=false）
// 询盘数据：本版不落库；如需"后台看询盘"，可加 Cloudflare KV 绑定 +
//   /admin/inquiries 查询页（可选升级）
// ============================================================
import type { APIRoute } from "astro";

// Web3Forms 访问密钥（免费表单服务）。生产可用环境变量 WEB3FORMS_KEY 覆盖。
const WEB3FORMS_KEY = "c8081e50-aa57-4691-8482-4798bc61daaa";

export const prerender = false;

function json(obj: unknown, status = 200): Response {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export const POST: APIRoute = async ({ request }) => {
  try {
    const form = await request.formData();
    const get = (k: string) => (form.get(k) || "").toString().trim();

    const name = get("name");
    const email = get("email");
    const message = get("message");
    if (!name || !email) return json({ success: false, message: "Name and email are required." }, 400);

    const wf = new FormData();
    wf.append("access_key", WEB3FORMS_KEY);
    wf.append("subject", `${get("subject") || "PCB Quotation Request"} - ${name}`);
    wf.append("from_name", name);
    wf.append("name", name);
    wf.append("email", email);
    wf.append("phone", get("phone"));
    wf.append("company", get("company"));
    wf.append("country", get("country"));
    wf.append("quantity", get("quantity"));
    wf.append("product", get("product"));
    wf.append("message", message);

    const mailRes = await fetch("https://api.web3forms.com/submit", { method: "POST", body: wf });
    if (!mailRes.ok) console.error("Web3Forms failed:", mailRes.status);

    return json({ success: true });
  } catch (err) {
    console.error("Inquiry error:", err);
    return json({ success: false, message: "Server error, please try again." }, 500);
  }
};
