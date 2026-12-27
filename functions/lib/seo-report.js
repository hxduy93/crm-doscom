// Báo cáo SEO (Google Search Console) — phần TÍNH TOÁN thuần, không gọi mạng.
// Endpoint: functions/api/seo/report.js · test: tests/seo-report.test.mjs
//
// Luật tính:
//  - Tổng nhấp/hiển thị cộng từ số THEO NGÀY, không cộng từ danh sách từ khoá: Google giấu
//    các từ khoá hiếm (đo 12/2026: chỉ ~40% lượt nhấp có tên từ khoá) nên cộng kiểu đó hụt nặng.
//  - CTR = tổng nhấp / tổng hiển thị; vị trí = trung bình CÓ TRỌNG SỐ theo hiển thị.
//    KHÔNG lấy trung bình cộng của từng ngày.
//  - Ngày Google chưa chốt số bị bỏ khỏi CẢ kỳ này, và kỳ trước được cắt cho bằng số ngày —
//    nếu không, kỳ nào chứa hôm nay cũng ra "giảm" giả.

export const SITES = {
  doscom: { label: "doscom.vn", property: "sc-domain:doscom.vn", envKey: "GSC_PROPERTY_DOSCOM" },
  // noma.vn chỉ được xác minh dạng tiền tố URL, sc-domain:noma.vn trả 403.
  noma: { label: "noma.vn", property: "https://noma.vn/", envKey: "GSC_PROPERTY_NOMA" },
};

export function propertyOf(site, env = {}) {
  const s = SITES[site];
  return s ? env[s.envKey] || s.property : null;
}

export function isDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(s || ""))) return false;
  const d = new Date(s + "T00:00:00Z");
  return !isNaN(d) && d.toISOString().slice(0, 10) === s;
}

export function addDays(ymd, n) {
  return new Date(Date.parse(ymd + "T00:00:00Z") + n * 86400000).toISOString().slice(0, 10);
}

export function countDays(from, to) {
  return Math.round((Date.parse(to + "T00:00:00Z") - Date.parse(from + "T00:00:00Z")) / 86400000) + 1;
}

// Kỳ liền trước, cùng số ngày.
export function previousPeriod(from, to) {
  return { from: addDays(from, -countDays(from, to)), to: addDays(from, -1) };
}

// Ngày cuối có số đã chốt. firstIncomplete = metadata Google trả; không có thì lấy ngày
// cuối cùng có dòng dữ liệu. Trả null nếu kỳ chọn chưa có ngày nào chốt.
export function lastCompleteDay(rows, from, to, firstIncomplete) {
  let last = null;
  for (const r of rows || []) {
    const d = r.keys[0];
    if (firstIncomplete && d >= firstIncomplete) continue;
    if (d >= from && d <= to && (!last || d > last)) last = d;
  }
  return last;
}

export function totals(rows) {
  let clicks = 0, impressions = 0, pos = 0;
  for (const r of rows || []) {
    clicks += r.clicks;
    impressions += r.impressions;
    pos += r.position * r.impressions;
  }
  return {
    clicks,
    impressions,
    ctr: impressions ? clicks / impressions : null,
    position: impressions ? pos / impressions : null,
  };
}

function flat(r, prev) {
  return {
    key: r.keys[0],
    clicks: r.clicks,
    impressions: r.impressions,
    ctr: r.impressions ? r.clicks / r.impressions : null,
    position: r.position,
    prev_clicks: prev ? prev.clicks : 0,
    prev_position: prev ? prev.position : null,
  };
}

const byKey = (rows) => new Map((rows || []).map((r) => [r.keys[0], r]));

export function topRows(cur, prev, n = 10) {
  const p = byKey(prev);
  return (cur || []).slice()
    .sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions)
    .slice(0, n)
    .map((r) => flat(r, p.get(r.keys[0])));
}

// Trang tăng / giảm lượt nhấp nhiều nhất, gồm cả trang biến mất hẳn ở kỳ này.
export function movers(cur, prev, n = 5) {
  const c = byKey(cur), p = byKey(prev), all = [];
  for (const k of new Set([...c.keys(), ...p.keys()])) {
    const now = c.get(k)?.clicks || 0, before = p.get(k)?.clicks || 0;
    if (now !== before) all.push({ key: k, clicks: now, prev_clicks: before, diff: now - before });
  }
  return {
    up: all.filter((x) => x.diff > 0).sort((a, b) => b.diff - a.diff).slice(0, n),
    down: all.filter((x) => x.diff < 0).sort((a, b) => a.diff - b.diff).slice(0, n),
  };
}

// Từ khoá đang ở vị trí 4–20 (cuối trang 1, trang 2) có nhiều lượt hiển thị nhất:
// nhích vài bậc là thêm nhấp, nên đáng tối ưu trước.
export function opportunities(cur, n = 10) {
  return (cur || [])
    .filter((r) => r.position >= 4 && r.position <= 20)
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, n)
    .map((r) => flat(r));
}
