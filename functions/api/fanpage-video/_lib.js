// Graph API cho menu "Đăng video fanpage".
//
// Token: FB_POST_TOKEN (nếu đặt) → FB_MESSAGING_TOKEN → FB_ACCESS_TOKEN. Token NGƯỜI DÙNG của quản trị viên
// Page, cần quyền pages_manage_posts. Kiểm 29/12/2026: hai token sau CHƯA có quyền này
// (Page thì đủ 15) → phải cấp token mới, đặt secret FB_POST_TOKEN.
// KHÔNG BAO GIỜ trả page token ra trình duyệt.
import { getIdentity } from "../../lib/access.js";
import { GRAPH, GraphError, graph, json } from "../messenger/_graph.js";

export { json };
const VIDEO_HOST = GRAPH.replace("graph.facebook.com", "graph-video.facebook.com");

/**
 * Chỉ quản trị viên ĐÃ đăng nhập. Khác các menu đọc dữ liệu: vai trò "open" (không có
 * danh tính, vd vào bằng URL bản deploy có hash không qua Access) bị từ chối, vì ở đây
 * là đăng bài công khai thay mặt công ty.
 */
export async function chanNguoiLa(context) {
  const id = await getIdentity(context);
  if (!id.email) return json({ ok: false, error: "Cần đăng nhập CRM để đăng bài lên fanpage" }, 401);
  if (!id.all) return json({ ok: false, error: "Chỉ quản trị viên được dùng menu này" }, 403);
  return null;
}

export function postToken(env) {
  return env.FB_POST_TOKEN || env.FB_MESSAGING_TOKEN || env.FB_ACCESS_TOKEN || "";
}

export function giaiThich(err) {
  const code = Number(err && err.code);
  const msg = String((err && err.message) || err || "");
  if (code === 190) return "Token Facebook hết hạn hoặc bị thu hồi, cần cấp token mới (FB_POST_TOKEN).";
  if (/pages_manage_posts|publish_video/.test(msg) || code === 200 || code === 10) {
    return `Token không đủ quyền đăng bài (cần pages_manage_posts). Facebook báo: ${msg}`;
  }
  if ([4, 17, 32, 613].includes(code)) return "Facebook đang giới hạn tốc độ, chờ một lúc rồi bấm Thử lại.";
  return msg || "Lỗi không rõ từ Facebook";
}

export async function coQuyenDang(env) {
  const d = await graph("/me/permissions", { token: postToken(env) });
  return (d.data || []).some((p) => p.permission === "pages_manage_posts" && p.status === "granted");
}

// Nhớ page token trong bộ nhớ isolate: một video gửi hàng chục phần, không thể mỗi phần
// lại hỏi /me/accounts một lần. Khoá theo token gốc để đổi secret là bỏ cache cũ.
let nho = { goc: "", luc: 0, ds: [] };

export async function dsTrang(env) {
  const goc = postToken(env);
  if (!goc) throw new Error("Chưa cấu hình token Facebook (FB_POST_TOKEN)");
  if (nho.goc === goc && Date.now() - nho.luc < 600000) return nho.ds;
  const ds = [];
  let next = `${GRAPH}/me/accounts?${new URLSearchParams({ fields: "id,name,tasks,access_token", limit: "100", access_token: goc })}`;
  for (let i = 0; i < 3 && next; i++) {
    const d = await graph(next);
    for (const p of d.data || []) {
      if ((p.tasks || []).includes("CREATE_CONTENT")) ds.push({ id: String(p.id), name: p.name, token: p.access_token });
    }
    next = d.paging && d.paging.next;
  }
  nho = { goc, luc: Date.now(), ds };
  return ds;
}

/** POST /{page}/videos theo giao thức tải từng phần (start → transfer → finish). */
export async function guiVideo(env, pageId, fields) {
  const page = (await dsTrang(env)).find((p) => p.id === String(pageId));
  if (!page) throw new Error("Token không có quyền đăng bài trên Page này");
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) {
    if (v instanceof Blob) fd.append(k, v, "phan.bin");
    else fd.append(k, String(v));
  }
  fd.append("access_token", page.token);
  const r = await fetch(`${VIDEO_HOST}/${page.id}/videos`, { method: "POST", body: fd, signal: AbortSignal.timeout(90000) });
  const data = await r.json().catch(() => null);
  if (!r.ok || !data || data.error) throw new GraphError(data && data.error, r.status);
  return data;
}
