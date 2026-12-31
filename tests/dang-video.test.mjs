import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { raiNgauNhien, lapLich, chiaTheoTiLe, dienTiLe, vnToEpoch, epochToVn, loiGio, gioChot, chonTuKho, ghepBai, slugSp, khoaDaDung, SOM_NHAT_S, XA_NHAT_S, SAT_GIO_S } from "../functions/lib/dang-video.js";
import { GIA_BAN, kiemTraBai } from "../functions/lib/ad-copy-validate.js";
import { buildUserPrompt } from "../functions/lib/ad-prompts.js";
import { getFormat } from "../functions/lib/ad-formats.js";
import { PRODUCTS, getProduct } from "../functions/lib/product-catalog.js";
import { BAI_MAU_DA_DUYET } from "../functions/lib/ad-approved-examples.js";
import { onRequestPost } from "../functions/api/fanpage-video/upload.js";
import { onRequestGet } from "../functions/api/fanpage-video/pages.js";
import { onRequestGet as layDaDung } from "../functions/api/fanpage-video/da-dung.js";
import { footerFor } from "../functions/lib/ad-brands.js";

const NOW = vnToEpoch("2027-01-01T06:00");
const KHUNG = { tuNgay: "2027-01-01", denNgay: "2027-01-03", tuGio: "08:00", denGio: "22:00", cachNhau: 60 };
const V = ["a", "b", "c", "d"].map((k) => ({ key: k, name: `${k}.mp4` }));
const P = [{ id: "1", name: "P1" }, { id: "2", name: "P2" }];
const goc = { videos: V, pages: P, khung: KHUNG, gioTung: {}, chia: "tatca", cach: "ngaunhien" };

test("giờ Việt Nam đi và về không lệch", () => {
  assert.equal(new Date(vnToEpoch("2027-01-01T07:00") * 1000).toISOString(), "2027-01-01T00:00:00.000Z");
  assert.equal(epochToVn(vnToEpoch("2027-02-28T23:59")), "2027-02-28T23:59");
  assert.equal(vnToEpoch(""), null);
});

test("ngẫu nhiên: đủ bài, trong khung, đủ khoảng cách, chia đều ngày", () => {
  for (let i = 0; i < 200; i++) {
    const { gio, chat } = raiNgauNhien({ ...KHUNG, soBai: 20 }, NOW);
    assert.equal(gio.length, 20); assert.equal(chat, false);
    const ngay = {};
    gio.forEach((g, k) => {
      const s = epochToVn(g);
      assert.ok(s.slice(11) >= "08:00" && s.slice(11) <= "22:00", s);
      ngay[s.slice(0, 10)] = (ngay[s.slice(0, 10)] || 0) + 1;
      if (k) assert.ok(g - gio[k - 1] >= 3600);
    });
    assert.deepEqual(Object.values(ngay).sort(), [6, 7, 7]);
  }
});

test("ngẫu nhiên: không rơi vào giờ đã qua hay xa hơn hạn của Facebook", () => {
  const toi = vnToEpoch("2027-01-01T20:00");
  for (let i = 0; i < 100; i++) {
    const { gio } = raiNgauNhien({ ...KHUNG, denNgay: "2027-03-30", soBai: 60 }, toi);
    assert.ok(gio.every((g) => g >= toi + SOM_NHAT_S && g <= toi + XA_NHAT_S));
  }
  assert.throws(() => raiNgauNhien({ ...KHUNG, soBai: 1 }, vnToEpoch("2027-01-04T00:00")), /đã qua/);
  assert.equal(raiNgauNhien({ ...KHUNG, denNgay: "2027-01-01", denGio: "10:00", soBai: 9 }, NOW).chat, true);
});

test("ghép lịch: tất cả page / chia đều, mỗi video đúng một lần mỗi page", () => {
  const cap = (r) => r.bai.map((b) => b.page.id + b.video.key).sort();
  assert.deepEqual(cap(lapLich(goc, NOW)), ["1a", "1b", "1c", "1d", "2a", "2b", "2c", "2d"]);
  assert.deepEqual(cap(lapLich({ ...goc, chia: "deu" }, NOW)), ["1a", "1c", "2b", "2d"]);
});

test("chia theo tỉ lệ: đúng số video, không trùng, không sót, tổng phải 100%", () => {
  assert.deepEqual(chiaTheoTiLe(10, [50, 30, 20]), [5, 3, 2]);
  assert.deepEqual(chiaTheoTiLe(7, [50, 30, 20]), [4, 2, 1]);
  assert.deepEqual(chiaTheoTiLe(3, [0, 0]), [0, 0]);
  assert.deepEqual(dienTiLe(["1", "2", "3"], {}), { 1: 34, 2: 33, 3: 33 });
  assert.deepEqual(dienTiLe(["1", "2", "3"], { 2: 60 }), { 1: 20, 2: 60, 3: 20 });
  assert.deepEqual(dienTiLe(["1", "2"], { 1: 0 }), { 1: 0, 2: 100 });
  const videos = Array.from({ length: 20 }, (_, i) => ({ key: `v${i}`, name: `v${i}.mp4` }));
  const o = { ...goc, videos, chia: "tile", tiLe: { 1: 70, 2: 30 } };
  const gioTung = Object.fromEntries(videos.map((v) => [v.key, NOW + 7200]));
  for (const r of [lapLich(o, NOW), lapLich({ ...o, cach: "tung", gioTung }, NOW)]) {
    assert.equal(r.bai.filter((b) => b.page.id === "1").length, 14);
    assert.equal(r.bai.length, 20); assert.equal(new Set(r.bai.map((b) => b.video.key)).size, 20);
  }
  assert.ok(lapLich({ ...o, tiLe: { 1: 100, 2: 0 } }, NOW).bai.every((b) => b.page.id === "1"));
  assert.throws(() => lapLich({ ...o, tiLe: { 1: 70, 2: 20 } }, NOW), /90%/);
  assert.throws(() => lapLich({ ...o, tiLe: { 1: 100 } }, NOW), /số nguyên/);
});

test("hẹn từng video: giữ đúng giờ, thiếu hoặc sai giờ thì báo tên file", () => {
  const gioTung = Object.fromEntries(V.map((v, i) => [v.key, NOW + 7200 + i * 60]));
  const r = lapLich({ ...goc, cach: "tung", gioTung }, NOW);
  assert.ok(r.bai.every((b) => b.gio === gioTung[b.video.key]));
  assert.throws(() => lapLich({ ...goc, cach: "tung", gioTung: { ...gioTung, c: null } }, NOW), /c\.mp4: chưa đặt giờ/);
  assert.match(loiGio(NOW + 60, NOW), /30 phút/); assert.match(loiGio(NOW + 40 * 86400, NOW), /29 ngày/);
  assert.equal(gioChot(NOW + 60, NOW), NOW + SAT_GIO_S); assert.equal(gioChot(NOW + 9999, NOW), NOW + 9999);
});

const docKho = (sp) => JSON.parse(readFileSync(new URL(`../data/kho-content/${slugSp(sp)}.json`, import.meta.url), "utf8")).bai;

test("kho content: sản phẩm nào cũng có bài, không link trống, không giá", () => {
  for (const sp of Object.keys(PRODUCTS)) {
    const ds = docKho(sp);
    assert.ok(ds.length > 0, sp); assert.equal(new Set(ds.map((b) => b.id)).size, ds.length, sp);
    for (const b of ds) {
      assert.ok(b.id.startsWith(slugSp(sp) + "-") && b.goc && b.text.trim(), b.id);
      assert.doesNotMatch(b.text, /\{\{|URL/, b.id); assert.doesNotMatch(b.text, GIA_BAN, b.id);
    }
  }
});

test("kho Noma 692: đủ 300 bài, bài nào cũng có cảnh báo mắt và dặn xịt lên khăn", () => {
  const ds = docKho("Noma 692");
  assert.equal(ds.length, 300); assert.equal(new Set(ds.map((b) => b.text)).size, 300);
  for (const b of ds) { assert.match(b.text, /mắt/, b.id); assert.match(b.text, /lên khăn/, b.id); }
});

test("chọn từ kho: né bài page đã đăng, không lặp trong lô, đổi góc liên tiếp", () => {
  const kho = docKho("Noma 686"), daDung = { 1: Object.fromEntries(kho.slice(0, 150).map((b, i) => [b.id, i + 1])) };
  const lo = Array.from({ length: 80 }, (_, i) => ({ page: { id: String(1 + (i % 2)) }, gio: 1000 + i, tt: "nhap" }));
  chonTuKho({ can: lo, lo, kho, daDung });
  assert.equal(new Set(lo.map((b) => b.kho.id)).size, 80);
  const p1 = lo.filter((b) => b.page.id === "1");
  assert.ok(p1.every((b) => !daDung[1][b.kho.id]));
  lo.filter((b) => b.page.id === "2").forEach((b, i, a) => { if (i) assert.notEqual(b.kho.goc, a[i - 1].kho.goc); });
  // Đổi bài khác: ra bài khác, các bài còn lại giữ nguyên.
  const cu = lo.map((b) => b.kho.id);
  chonTuKho({ can: [lo[5]], lo, kho, daDung });
  assert.notEqual(lo[5].kho.id, cu[5]); assert.ok(lo.every((b, i) => i === 5 || b.kho.id === cu[i]));
  // Page đã đăng hết kho: lấy lại bài đăng lâu nhất.
  const het = [{ page: { id: "1" }, gio: 9999, tt: "nhap" }];
  chonTuKho({ can: het, lo: het, kho, daDung: { 1: Object.fromEntries(kho.map((b, i) => [b.id, 500 - i])) } });
  assert.equal(het[0].kho.id, kho.at(-1).id);
  assert.throws(() => chonTuKho({ can: het, lo: het, kho: [] }), /Kho chưa có bài/);
  assert.equal(ghepBai({ text: "A" }, "", "F"), "A\n\nF"); assert.equal(ghepBai({ text: "A" }, "Tặng khăn", "F"), "A\n\n🎁 Tặng khăn\n\nF");
  assert.match(footerFor("NOMA"), /Noma Auto/);
});

test("API lịch sử kho: gửi xong thì nhớ, đọc lại đúng page, hỏng KV vẫn hẹn được bài", async () => {
  const m = new Map(), kv = { put: async (k, v, o) => { m.set(k, o.metadata); }, list: async ({ prefix }) => ({ keys: [...m].filter(([k]) => k.startsWith(prefix)).map(([name, metadata]) => ({ name, metadata })) }) };
  const at = Math.floor(Date.now() / 1000) + 86400, body = JSON.stringify({ session: "5", description: "Bài", scheduled_at: at, kho_id: "noma-686-007" });
  await giaFetch({ success: true }, () => goiUp("step=finish&page_id=1", body, EMAIL, { FB_POST_TOKEN: "goc", INVENTORY: kv }));
  assert.deepEqual([...m.keys()], [khoaDaDung("1", "noma-686-007")]);
  const doc = (qs, headers = EMAIL) => layDaDung({ request: new Request("https://x/?" + qs, { headers }), env: { INVENTORY: kv } });
  assert.deepEqual((await (await doc("sp=noma-686&page_ids=1,2")).json()).da_dung, { 1: { "noma-686-007": at }, 2: {} });
  assert.equal((await doc("sp=noma-686&page_ids=1", {})).status, 401); assert.equal((await doc("sp=../x&page_ids=1")).status, 400);
  const { r } = await giaFetch({ success: true }, () => goiUp("step=finish&page_id=1", body));
  assert.equal(r.status, 200);
});

test("cấm giá: bắt mọi kiểu ghi, không bắt nhầm thông số, 22 bài mẫu vẫn đạt", () => {
  for (const t of ["219.000đ", "chỉ 219k thôi", "1,4 triệu", "1.400.000 VNĐ", "giá chỉ hôm nay"]) assert.match(t, GIA_BAN);
  for (const t of ["video 4K", "1500 lần/phút", "12 trường hợp", "pin 300 mAh", "192/512 kbps"]) assert.doesNotMatch(t, GIA_BAN);
  for (const [k, ds] of Object.entries(BAI_MAU_DA_DUYET)) for (const b of ds) {
    const v = { headline: b.headline, description: b.description, primary_text: b.body };
    assert.deepEqual(kiemTraBai(v, { productKey: k, product: getProduct(k), camGia: true }), [], k);
    const gia = { ...v, primary_text: b.body + "\nChỉ 219.000đ" };
    assert.ok(kiemTraBai(gia, { productKey: k, product: getProduct(k), camGia: true }).some((x) => /giá bán/.test(x)));
    assert.deepEqual(kiemTraBai(gia, { productKey: k, product: getProduct(k) }), [], "trang Tạo Ads giữ nguyên luật cũ");
  }
  const o = { product: getProduct("Noma 911"), formats: [getFormat("usp_bullet")] };
  assert.doesNotMatch(buildUserPrompt({ ...o, camGia: true }), /219\.000/);
  assert.match(buildUserPrompt(o), /TẦM GIÁ: 219\.000/);
});

const EMAIL = { "Cf-Access-Authenticated-User-Email": "admin@example.com" };
const goiUp = (qs, body, headers = EMAIL, env = { FB_POST_TOKEN: "goc" }) =>
  onRequestPost({ request: new Request(`https://x/api?${qs}`, { method: "POST", body, headers }), env });
async function giaFetch(tra, chay) {
  const cu = globalThis.fetch, log = [];
  globalThis.fetch = async (url, init) => {
    if (String(url).includes("/me/accounts")) return Response.json({ data: [{ id: "1", name: "P1", tasks: ["CREATE_CONTENT"], access_token: "tokpage" }, { id: "9", name: "Chỉ xem", tasks: ["ANALYZE"], access_token: "k" }] });
    if (String(url).includes("/me/permissions")) return Response.json({ data: [{ permission: "pages_manage_posts", status: "declined" }] });
    log.push({ url: String(url), f: Object.fromEntries(init.body) });
    return Response.json(tra);
  };
  try { return { r: await chay(), log }; } finally { globalThis.fetch = cu; }
}

test("API: không danh tính thì từ chối, không gọi Facebook", async () => {
  const { r, log } = await giaFetch({}, () => goiUp("step=start&page_id=1", "{}", {}));
  assert.equal(r.status, 401); assert.equal(log.length, 0);
});

test("API: start → transfer → finish luôn ở dạng hẹn giờ, không lộ token", async () => {
  let x = await giaFetch({ upload_session_id: "5", video_id: "6", start_offset: "0", end_offset: "3" }, () => goiUp("step=start&page_id=1", JSON.stringify({ file_size: 3 })));
  assert.deepEqual(await x.r.json(), { ok: true, session: "5", video_id: "6", start: 0, end: 3 });
  assert.equal(x.log[0].f.access_token, "tokpage"); assert.match(x.log[0].url, /graph-video\.facebook\.com\/v[\d.]+\/1\/videos$/);

  x = await giaFetch({ start_offset: "3", end_offset: "3" }, () => goiUp("step=transfer&page_id=1&session=5&offset=0", new Uint8Array([1, 2, 3])));
  assert.deepEqual(await x.r.json(), { ok: true, start: 3, end: 3 }); assert.equal(x.log[0].f.video_file_chunk.size, 3);

  const at = Math.floor(Date.now() / 1000) + 86400;
  x = await giaFetch({ success: true }, () => goiUp("step=finish&page_id=1", JSON.stringify({ session: "5", description: "Bài", scheduled_at: at })));
  assert.deepEqual(await x.r.json(), { ok: true, scheduled_at: at });
  assert.equal(x.log[0].f.published, "false"); assert.equal(x.log[0].f.scheduled_publish_time, String(at));
});

test("API: thiếu giờ hoặc page không có quyền thì không đăng", async () => {
  let x = await giaFetch({ success: true }, () => goiUp("step=finish&page_id=1", JSON.stringify({ session: "5", description: "Bài" })));
  assert.equal(x.r.status, 400); assert.equal(x.log.length, 0);
  x = await giaFetch({}, () => goiUp("step=start&page_id=9", JSON.stringify({ file_size: 3 })));
  assert.equal(x.r.status, 502); assert.equal(x.log.length, 0);
  x = await giaFetch({}, () => onRequestGet({ request: new Request("https://x/", { headers: EMAIL }), env: { FB_POST_TOKEN: "goc" } }));
  assert.deepEqual(await x.r.json(), { ok: true, can_post: false, pages: [{ id: "1", name: "P1" }] });
});

test("trang nối đủ vào CRM, danh sách sản phẩm khớp catalog", () => {
  const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
  const idx = read("index.html"), sh = read("scripts/build-dist.sh"), html = read("dang-video.html");
  assert.match(idx, /data-view="dang-video"/); assert.match(idx, /id="view-dang-video"/);
  assert.match(idx, /lazyFrame\('dang-video','dvf-frame','\/dang-video'\)/);
  assert.match(sh, /dang-video\.html/); assert.match(sh, /functions\/lib\/dang-video\.js/); assert.match(sh, /functions\/lib\/ad-brands\.js/); assert.doesNotMatch(html, /generate-ad-copy/); assert.match(read("_headers"), /\/dang-video/);
  const khoi = html.slice(html.indexOf("const SP = {"), html.indexOf("const S = {"));
  assert.deepEqual([...khoi.matchAll(/"([^"]+)"/g)].map((m) => m[1]).sort(), Object.keys(PRODUCTS).sort());
});

test("menu: 4 mục đã gỡ không quay lại, các mục Thái khác còn nguyên", () => {
  const idx = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  for (const v of ["thailand", "brandcore-fix", "roas-tool", "sync-us"]) assert.ok(!idx.includes(`class="nav-item" data-view="${v}"`), v);
  for (const v of ["thai-social", "thai-repost", "dang-video"]) assert.ok(idx.includes(`data-view="${v}"`), v);
});
