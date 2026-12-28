// Báo cáo SEO: luật tính + endpoint /api/seo/report (Google giả lập, không gọi mạng).
import { test } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import * as L from "../functions/lib/seo-report.js";
import { onRequestGet } from "../functions/api/seo/report.js";

const row = (k, clicks, impressions, position) => ({ keys: [k], clicks, impressions, position });

test("tổng: CTR và vị trí tính có trọng số, không trung bình cộng từng ngày", () => {
  const t = L.totals([row("a", 10, 100, 2), row("b", 0, 900, 12)]);
  assert.equal(t.ctr, 0.01);       // trung bình cộng sẽ ra 0.05
  assert.equal(t.position, 11);    // trung bình cộng sẽ ra 7
  assert.deepEqual(L.totals([]), { clicks: 0, impressions: 0, ctr: null, position: null });
});

test("kỳ trước cùng số ngày, qua ranh giới tháng", () => {
  assert.deepEqual(L.previousPeriod("2026-12-01", "2026-12-07"), { from: "2026-11-24", to: "2026-11-30" });
  assert.equal(L.isDate("2026-02-30"), false);
});

test("trang biến mất ở kỳ này vẫn nằm trong nhóm giảm; trang đứng yên không vào nhóm nào", () => {
  const m = L.movers([row("moi", 5, 9, 1), row("yen", 3, 9, 1)], [row("mat", 8, 9, 1), row("yen", 3, 9, 1)]);
  assert.deepEqual(m.up.map((x) => [x.key, x.diff]), [["moi", 5]]);
  assert.deepEqual(m.down.map((x) => [x.key, x.diff]), [["mat", -8]]);
});

test("từ khoá ưu tiên: chỉ vị trí 4–20, xếp theo hiển thị", () => {
  const o = L.opportunities([row("top", 9, 999, 2), row("it", 1, 10, 8), row("nhieu", 1, 500, 20), row("xa", 0, 800, 21)]);
  assert.deepEqual(o.map((x) => x.key), ["nhieu", "it"]);
});

const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048, privateKeyEncoding: { type: "pkcs8", format: "pem" }, publicKeyEncoding: { type: "spki", format: "pem" } });
const ENV = { GOOGLE_INDEXING_SA_JSON: JSON.stringify({ client_email: "x@y", private_key: privateKey }) };

async function goi(qs, { firstIncomplete = "2026-12-26", status = 200, env = ENV } = {}) {
  const calls = [], old = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    if (String(url).includes("oauth2")) return Response.json({ access_token: "t" });
    const b = JSON.parse(init.body); calls.push({ url: String(url), ...b });
    if (status !== 200) return new Response("forbidden", { status });
    if (b.dimensions[0] !== "date") return Response.json({ rows: [row("k", 1, 10, 5)] });
    const rows = [];
    for (let d = b.startDate; d <= b.endDate; d = L.addDays(d, 1)) rows.push(row(d, 10, 100, 5));
    return Response.json({ rows, metadata: { firstIncompleteDate: firstIncomplete } });
  };
  try {
    const res = await onRequestGet({ request: new Request("https://x/api/seo/report?" + qs), env });
    return { status: res.status, body: await res.json(), calls };
  } finally { globalThis.fetch = old; }
}

test("ngày chưa chốt bị bỏ, kỳ trước cắt bằng số ngày → không ra 'giảm' giả", async () => {
  const { body, calls } = await goi("site=doscom&from=2026-12-21&to=2026-12-27");
  const d = body.data;
  assert.deepEqual(d.range, { from: "2026-12-21", to: "2026-12-25", days: 5, trimmed: true });
  assert.deepEqual(d.previous, { from: "2026-12-16", to: "2026-12-20" });
  assert.equal(d.total.clicks, 50);
  assert.equal(d.total_previous.clicks, 50);
  assert.equal(calls.length, 5);
});

test("kỳ toàn ngày chưa chốt → empty, không báo 0 lượt nhấp", async () => {
  const { body } = await goi("site=doscom&from=2026-12-27&to=2026-12-27");
  assert.equal(body.ok, true);
  assert.equal(body.data.empty, true);
  assert.equal(body.data.total, undefined);
});

test("noma.vn dùng property dạng tiền tố URL", async () => {
  const { calls } = await goi("site=noma&from=2026-12-01&to=2026-12-07");
  assert.ok(calls[0].url.includes(encodeURIComponent("https://noma.vn/")));
});

test("tham số sai → 400; Google lỗi → 502 và KHÔNG ghi cache", async () => {
  assert.equal((await goi("site=toString&from=2026-12-01&to=2026-12-07")).status, 400);
  assert.equal((await goi("site=doscom&from=2026-12-08&to=2026-12-07")).status, 400);
  let puts = 0;
  const env = { ...ENV, INVENTORY: { get: async () => null, put: async () => { puts++; } } };
  const r = await goi("site=doscom&from=2026-12-01&to=2026-12-07", { status: 403, env });
  assert.equal(r.status, 502);
  assert.equal(r.body.ok, false);
  assert.equal(puts, 0);
});

// 28/12/2026 (chủ dự án): lọc theo tuần thì so tuần trước, theo tháng thì so tháng trước.
test("compare=week: tuần dở so đúng các thứ của tuần trước", () => {
  assert.deepEqual(L.previousPeriod("2026-12-21", "2026-12-23", "week"), { from: "2026-12-14", to: "2026-12-16" });
});

test("compare=month: tháng dở so cùng ngày, trọn tháng so trọn tháng, tháng ngắn không tràn", () => {
  const m = (a, b) => L.previousPeriod(a, b, "month");
  assert.deepEqual(m("2026-12-01", "2026-12-25"), { from: "2026-11-01", to: "2026-11-25" });
  assert.deepEqual(m("2026-11-01", "2026-11-30"), { from: "2026-10-01", to: "2026-10-31" });
  assert.deepEqual(m("2026-12-01", "2026-12-31"), { from: "2026-11-01", to: "2026-11-30" });
  assert.deepEqual(m("2027-03-01", "2027-03-30"), { from: "2027-02-01", to: "2027-02-28" });
  assert.deepEqual(m("2027-01-01", "2027-01-10"), { from: "2026-12-01", to: "2026-12-10" });
});

test("endpoint: tháng này bị cắt đuôi chưa chốt thì tháng trước cũng dừng ở cùng ngày", async () => {
  const { body, calls } = await goi("site=doscom&from=2026-12-01&to=2026-12-28&compare=month");
  assert.equal(body.data.compare, "month");
  assert.deepEqual(body.data.previous, { from: "2026-11-01", to: "2026-11-25" });
  assert.equal(body.data.total.clicks, body.data.total_previous.clicks);
  assert.equal(calls[0].startDate, "2026-11-01");
});
