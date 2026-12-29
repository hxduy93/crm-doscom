// GET /api/fanpage-video/pages — fanpage đăng bài được + token đã có quyền đăng chưa.
import { chanNguoiLa, coQuyenDang, dsTrang, giaiThich, json } from "./_lib.js";

export async function onRequestGet(context) {
  const chan = await chanNguoiLa(context);
  if (chan) return chan;
  try {
    const [ds, quyen] = await Promise.all([dsTrang(context.env), coQuyenDang(context.env)]);
    return json({ ok: true, can_post: quyen, pages: ds.map(({ id, name }) => ({ id, name })) });
  } catch (e) {
    return json({ ok: false, error: giaiThich(e) }, 502);
  }
}
