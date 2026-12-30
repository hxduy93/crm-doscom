// POST /api/fanpage-video/upload?step=start|transfer|finish&page_id=…
//   start    JSON { file_size }                       → { session, video_id, start, end }
//   transfer ?session=…&offset=…  body = byte của phần → { start, end } (bằng nhau = đủ file)
//   finish   JSON { session, description, scheduled_at, kho_id? } → { scheduled_at }
//
// Byte đi qua Function từng phần nhỏ do Facebook chỉ định, nên video lớn vẫn lọt giới hạn
// dung lượng mỗi request và token không lộ ra trình duyệt.
import { gioChot, khoaDaDung, XA_NHAT_S } from "../../lib/dang-video.js";
import { chanNguoiLa, giaiThich, guiVideo, json } from "./_lib.js";

const MAX_PHAN = 90 * 1024 * 1024;

export async function onRequestPost(context) {
  const chan = await chanNguoiLa(context);
  if (chan) return chan;
  const { request, env } = context;
  const q = new URL(request.url).searchParams;
  const step = q.get("step");
  const pageId = q.get("page_id") || "";
  if (!/^\d+$/.test(pageId)) return json({ ok: false, error: "Thiếu page_id" }, 400);

  try {
    if (step === "transfer") {
      const session = q.get("session") || "", offset = q.get("offset") || "";
      const buf = await request.arrayBuffer();
      if (!/^\d+$/.test(session) || !/^\d+$/.test(offset) || !buf.byteLength || buf.byteLength > MAX_PHAN) {
        return json({ ok: false, error: "Phần video không hợp lệ" }, 400);
      }
      const r = await guiVideo(env, pageId, {
        upload_phase: "transfer", upload_session_id: session, start_offset: offset, video_file_chunk: new Blob([buf]),
      });
      return json({ ok: true, start: Number(r.start_offset), end: Number(r.end_offset) });
    }

    const b = await request.json().catch(() => ({}));
    if (step === "start") {
      const size = Number(b.file_size);
      if (!Number.isInteger(size) || size <= 0) return json({ ok: false, error: "Thiếu file_size" }, 400);
      const r = await guiVideo(env, pageId, { upload_phase: "start", file_size: size });
      return json({ ok: true, session: r.upload_session_id, video_id: r.video_id, start: Number(r.start_offset), end: Number(r.end_offset) });
    }
    if (step === "finish") {
      const now = Math.floor(Date.now() / 1000), hen = Number(b.scheduled_at);
      const text = String(b.description || "").trim();
      if (!/^\d+$/.test(String(b.session || "")) || !text) return json({ ok: false, error: "Thiếu phiên tải lên hoặc content" }, 400);
      // Không bao giờ rơi về "đăng ngay": giờ hẹn thiếu hoặc quá xa là từ chối.
      if (!(hen > 0) || hen > now + XA_NHAT_S + 86400) return json({ ok: false, error: "Giờ đăng không hợp lệ" }, 400);
      const at = gioChot(hen, now);
      const r = await guiVideo(env, pageId, {
        upload_phase: "finish", upload_session_id: b.session, description: text,
        published: "false", unpublished_content_type: "SCHEDULED", scheduled_publish_time: at,
      });
      if (r.success === false) throw new Error("Facebook từ chối hẹn giờ bài này");
      // Nhớ page này đã nhận bài kho nào. Lỗi KV không được làm hỏng bài đã hẹn thành công.
      if (/^[a-z0-9-]{1,60}$/.test(String(b.kho_id || ""))) {
        try { await env.INVENTORY.put(khoaDaDung(pageId, b.kho_id), "", { metadata: { t: at } }); }
        catch (e) { console.error("Không ghi được lịch sử kho content", e); }
      }
      return json({ ok: true, scheduled_at: at });
    }
    return json({ ok: false, error: "step không hợp lệ" }, 400);
  } catch (e) {
    return json({ ok: false, error: giaiThich(e) }, 502);
  }
}
