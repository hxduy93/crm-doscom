// GET /api/fanpage-video/da-dung?sp=noma-686&page_ids=1,2
//   → { da_dung: { [page_id]: { [mã bài]: epoch lần gửi gần nhất } } }
// Menu "Đăng bài tự động" dùng để ưu tiên bài trong kho chưa đăng trên page đó.
import { chanNguoiLa, json } from "./_lib.js";
import { khoaDaDung } from "../../lib/dang-video.js";

export async function onRequestGet(context) {
  const chan = await chanNguoiLa(context);
  if (chan) return chan;
  const q = new URL(context.request.url).searchParams;
  const sp = q.get("sp") || "", pages = (q.get("page_ids") || "").split(",").filter(Boolean);
  if (!/^[a-z0-9-]+$/.test(sp) || !pages.length || pages.length > 50 || pages.some((p) => !/^\d+$/.test(p))) {
    return json({ ok: false, error: "Thiếu sản phẩm hoặc page" }, 400);
  }
  try {
    // Mỗi sản phẩm 200-300 bài nên một lượt list (1000 khoá) là đủ.
    const ds = await Promise.all(pages.map((p) => context.env.INVENTORY.list({ prefix: khoaDaDung(p, `${sp}-`) })));
    return json({ ok: true, da_dung: Object.fromEntries(pages.map((p, i) => [p, Object.fromEntries(
      ds[i].keys.map((k) => [k.name.slice(khoaDaDung(p, "").length), (k.metadata && k.metadata.t) || 1]),
    )])) });
  } catch (e) {
    return json({ ok: false, error: `Không đọc được lịch sử đăng: ${e.message}` }, 502);
  }
}
