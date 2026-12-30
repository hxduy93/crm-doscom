// POST /api/noma911/order
// Nhận 1 đơn đăng ký từ landing NOMA 911 (noma-landings _worker.js fan-out).
// Bảo vệ bằng header X-Noma-Token == env.NOMA911_INGEST_TOKEN. Lưu vào D1 RIÊNG của CRM.
// Port từ facebookadsallinone — CRM tự thu đơn, độc lập dashboard cũ.

// Giá PHẢI khớp bảng giá hiển thị trên landing (noma-landings-deploy/nm911d.html +
// 911tpn.html) và bảng PRICING phía server của landing. Lệch là doanh thu trong
// /api/noma911/stats sai.
// Đổi giá 03/08/2026: 199k→219k, 398k→418k/438k (giá cũ dùng cho đơn trước ngày này,
// đơn cũ trong D1 GIỮ NGUYÊN số cũ vì hồi đó bán đúng giá đó — không sửa lịch sử).
const COMBO_META = {
  "le-911":        { label: "1 chai NOMA 911",      amount: 219000 },
  "combo-2x911":   { label: "2 chai NOMA 911",      amount: 438000 },
  "combo-911-686": { label: "Combo NOMA 911 + 686", amount: 418000 },   // từ 30/12/2026, thay 911 + 310
  "combo-911-310": { label: "Combo NOMA 911 + 310", amount: 418000 },
  "combo-911-922": { label: "Combo NOMA 911 + 922", amount: 458000 },
  "le-922":        { label: "1 chai NOMA 922",      amount: 239000 },   // 922 lên 239K từ 14/12/2026
};

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Access-Control-Allow-Origin": "*" },
  });
}

function vnDate(epochSec) {
  return new Date((epochSec + 7 * 3600) * 1000).toISOString().slice(0, 10);
}

// Cho phép preflight CORS (landing khác origin POST sang)
export async function onRequestOptions() {
  return new Response(null, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, X-Noma-Token",
      "Access-Control-Max-Age": "86400",
    },
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;

  const token = request.headers.get("X-Noma-Token");
  if (!env.NOMA911_INGEST_TOKEN || token !== env.NOMA911_INGEST_TOKEN) {
    return json({ ok: false, error: "unauthorized" }, 401);
  }
  if (!env.DB) return json({ ok: false, error: "D1 binding 'DB' missing" }, 500);

  let d;
  try { d = await request.json(); } catch { return json({ ok: false, error: "invalid_json" }, 400); }

  const staff = String(d.staff || "").trim();
  const comboRaw = String(d.combo || "").trim();
  if (!staff) return json({ ok: false, error: "missing_staff" }, 400);
  if (!comboRaw) return json({ ok: false, error: "missing_combo" }, 400);

  const meta = COMBO_META[comboRaw] || { label: comboRaw, amount: 0 };

  let createdAt = Math.floor(Date.now() / 1000);
  if (d.timestamp) {
    const t = Date.parse(d.timestamp);
    if (!Number.isNaN(t)) createdAt = Math.floor(t / 1000);
  }

  const row = {
    staff,
    combo: comboRaw,
    combo_label: meta.label,
    gift: String(d.gift || "").slice(0, 100),
    source: String(d.source || "").slice(0, 120),
    province: String(d.province || d.address || "").slice(0, 200),
    phone: String(d.phone || "").replace(/\s/g, "").slice(0, 20),
    amount: meta.amount,
    url: String(d.url || "").slice(0, 500),
    referrer: String(d.referrer || "").slice(0, 500),
    created_at: createdAt,
    created_date: vnDate(createdAt),
    // IP + trình duyệt của KHÁCH, do landing gửi kèm trong payload. KHÔNG đọc
    // CF-Connecting-IP ở đây được: lời gọi này là landing worker -> CRM, nên IP
    // nhìn thấy là của Cloudflare chứ không phải của khách.
    ip: String(d.ip || "").slice(0, 45),
    user_agent: String(d.user_agent || "").slice(0, 300),
  };

  try {
    await env.DB.prepare(`
      INSERT INTO noma911_orders
        (staff, combo, combo_label, gift, source, province, phone, amount, url, referrer, created_at, created_date, ip, user_agent)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      row.staff, row.combo, row.combo_label, row.gift, row.source,
      row.province, row.phone, row.amount, row.url, row.referrer,
      row.created_at, row.created_date, row.ip || null, row.user_agent || null
    ).run();
    return json({ ok: true, stored: { combo: row.combo, combo_label: row.combo_label, amount: row.amount, staff: row.staff } });
  } catch (err) {
    return json({ ok: false, error: String(err?.message || err).slice(0, 300) }, 500);
  }
}
