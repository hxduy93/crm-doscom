import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// GỘP 2026-08-05 (chủ dự án): đơn đăng ký NOMA 911 và đơn đăng ký ba landing sản phẩm
// (680 · 350 · 230) phải nằm trong MỘT bảng, không tách hai module như trước.
// Test này canh hai thứ: (1) trang chỉ còn một khối đơn đăng ký, (2) hàm cộng tổng
// cộng đủ bốn sản phẩm và KHÔNG coi endpoint lỗi là "0 đơn".

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

test("chỉ còn MỘT khối đơn đăng ký trên trang", () => {
  assert.equal((html.match(/id="dk-body"/g) || []).length, 1, "phải có đúng 1 thân bảng đơn đăng ký");
  assert.doesNotMatch(html, /id="lp-body"|id="lp-mod"|id="noma-body"/,
    "còn sót module đơn đăng ký cũ — đã gộp thì không được tách lại hai bảng");
  assert.doesNotMatch(html, /function (renderNoma|renderLanding|loadNoma|loadLanding)\b/,
    "còn hàm vẽ của module cũ");
});

// 2026-08-14: thêm NOMA 120 thành landing thứ NĂM. Test này canh việc đăng ký — quên
// thêm dòng vào DK_LIST là đơn 120 chảy về D1 mà dashboard không hiện, im lặng không báo.
test("bảng gộp đủ năm landing, mỗi landing hai nguồn", () => {
  const list = html.match(/var DK_LIST=\[[\s\S]*?\n  \];/);
  assert.ok(list, "không trích được DK_LIST từ index.html");
  for (const key of ["noma911", "noma680", "noma350", "noma230", "noma120"]) {
    assert.match(list[0], new RegExp(`key:'${key}'`), `thiếu ${key} trong bảng gộp`);
  }
  // Canh ĐẦY ĐỦ đường dẫn chứ không chỉ phần đuôi. 2026-08-14: landing 120 gắn tên miền
  // riêng và đổi sang đường rút gọn /d + /tpn — nếu chỉ canh đuôi thì "d" và "tpn" khớp
  // với gần như mọi chuỗi, test xanh cả khi link sai hoàn toàn.
  for (const link of [
    "noma.io.vn/nm911d", "noma.io.vn/911tpn",
    "nomaautocares.cloud/nm680d", "nomaautocares.cloud/nm680tpn",
    "noma890.click/nm350d", "noma890.click/nm350tpn",
    "noma620.click/nm230d", "noma620.click/nm230tpn",
    "noma120.asia/d", "noma120.asia/tpn",
  ]) {
    assert.ok(list[0].includes(link), `thiếu hoặc sai link landing: ${link}`);
  }
});

// Trích thẳng hai hàm tính từ index.html để đổi công thức là test đỏ ngay.
const tongFn = html.match(/function dkTong\(\)\{[\s\S]*?\n  \}/);
const comboFn = html.match(/function dkLaCombo\(c\)\{[^\n]*\}/);
assert.ok(tongFn && comboFn, "không trích được dkTong / dkLaCombo từ index.html");

const dung = new Function(`
  var DK_LIST = arguments[0], DK_DATA = arguments[1];
  ${comboFn[0]}
  ${tongFn[0]}
  return dkTong();
`);

const LIST = [{ key: "a" }, { key: "b" }, { key: "c" }, { key: "d" }];
const sp = (orders, khach, dt, giao, combos) => ({
  summary: { orders, unique_customers: khach, revenue: dt },
  actual: { orders_delivered: giao },
  by_combo: combos,
});

test("cộng tổng đủ bốn sản phẩm", () => {
  const t = dung(LIST, {
    a: sp(10, 9, 1000, 4, [{ combo: "le-911", orders: 6 }, { combo: "combo-2x911", orders: 4 }]),
    b: sp(5, 5, 500, 1, [{ combo: "combo-2x680", orders: 5 }]),
    c: sp(2, 2, 200, 0, [{ combo: "le-350", orders: 2 }]),
    d: sp(3, 3, 300, 2, [{ combo: "combo-230-680", orders: 3 }]),
  });
  assert.equal(t.don, 20);
  assert.equal(t.khach, 19);
  assert.equal(t.dt, 2000);
  assert.equal(t.giao, 7);
  assert.equal(t.ok, 4);
  assert.equal(t.loi, 0);
});

test("endpoint lỗi KHÔNG bị tính thành 0 đơn — chỉ đếm vào loi", () => {
  const t = dung(LIST, {
    a: sp(10, 9, 1000, 4, [{ combo: "le-911", orders: 10 }]),
    b: { __failed: true },
    c: { __loading: true },
    d: sp(3, 3, 300, 1, [{ combo: "combo-230-680", orders: 3 }]),
  });
  assert.equal(t.don, 13, "chỉ cộng sản phẩm đọc được");
  assert.equal(t.ok, 2);
  assert.equal(t.loi, 1, "sản phẩm lỗi phải được đếm riêng để bảng cảnh báo thiếu số");
  assert.equal(t.dangTai, 1);
});

// 17/09/2026 (chủ dự án): bỏ thẻ KPI "Tỉ lệ đơn combo" gộp cả 5 sản phẩm, thay bằng cột
// "% đơn SP" trong khối chi tiết — tỉ trọng của TỪNG phương án trên tổng đơn của CHÍNH
// sản phẩm đó. Hai test dưới canh đúng chỗ dễ sai lại: phân loại combo/lẻ và MẪU SỐ.
test("dkLaCombo: chỉ mã 'le-…' là mua lẻ", () => {
  const laCombo = new Function(`${comboFn[0]}
    return dkLaCombo;`)();
  for (const ma of ["le-911", "le-680", "le-350", "le-230", "le-120"]) {
    assert.equal(laCombo(ma), false, `${ma} phải là mua lẻ`);
  }
  for (const ma of ["combo-2x911", "combo-911-922", "combo-230-680", "combo-120-130"]) {
    assert.equal(laCombo(ma), true, `${ma} phải là combo`);
  }
});

test("% đơn SP lấy mẫu số là tổng đơn CỦA SẢN PHẨM, mỗi khối cộng lại 100%", () => {
  const fn = html.match(/function dkChiTietCombo\(\)\{[\s\S]*?\n  \}/);
  assert.ok(fn, "không trích được dkChiTietCombo từ index.html");
  assert.match(fn[0], /var tongSP=N\.summary\.orders\|\|0;/,
    "mẫu số phải là tổng đơn của chính sản phẩm, KHÔNG phải tổng đơn cả bảng");
  assert.match(fn[0], /c\.orders\/tongSP\*100/, "công thức % đơn SP sai mẫu số");
  // Chỉ canh THẺ KPI của bảng đơn đăng ký (noKpi). Báo cáo tuần ở mục "3. Noma911 —
  // Tỉ lệ combo" vẫn có chữ này một cách hợp lệ, không được bắt nhầm.
  assert.doesNotMatch(html, /noKpi\('Tỉ lệ đơn combo'/, "thẻ KPI gộp 5 sản phẩm đã bỏ, không được dựng lại");

  // Cộng tay theo đúng công thức: 3 phương án của một sản phẩm 20 đơn phải ra 100%.
  const combos = [{ orders: 10 }, { orders: 6 }, { orders: 4 }];
  const tongSP = 20;
  const tong = combos.reduce((t, c) => t + Math.round(c.orders / tongSP * 1000) / 10, 0);
  assert.equal(tong, 100);
});

// 2026-10-20: tab mở lâu → phiên Cloudflare Access hết hạn → 4 endpoint stats không được
// Bypass (680/350/230/120) bị 302, chỉ 911 ra số. Trang phải TỰ tải lại một lần để đăng
// nhập lại, có chốt chống vòng lặp, thay vì bắt người dùng tự F5.
test("hết phiên Access thì tự tải lại trang một lần, có chốt chống lặp", () => {
  const fn = html.match(/function dkTaiLaiKhiHetPhien\(\)\{[\s\S]*?\n  \}/);
  assert.ok(fn, "thiếu hàm dkTaiLaiKhiHetPhien");
  assert.match(fn[0], /sessionStorage/, "phải nhớ mốc reload để không lặp vô hạn");
  assert.match(fn[0], /location\.reload\(\)/);
  assert.match(html, /function dkNhan\(key,N\)\{\s*if\(N&&N\.__ly==='access'&&dkTaiLaiKhiHetPhien\(\)\) return;/,
    "dkNhan phải gọi tự tải lại khi lỗi là 'access'");
});

// 2026-10-20: NOMA 922 không có bảng D1 riêng — dòng của nó dựng từ đơn POS trong snapshot
// (D.revenue.landing_pos_orders.noma922). Canh: lọc đúng khoảng ngày, đếm khách theo mã
// ẩn danh, gói/nhân sự/đã giao ra đúng hình dạng response /api/<sp>/stats.
test("NOMA 922 lấy số từ đơn POS, đúng hình dạng stats", async () => {
  const { runInNewContext } = await import("node:vm");
  const list = html.match(/var DK_LIST=\[[\s\S]*?\n  \];/)[0];
  assert.match(list, /key:'noma922'[^}]*pos:true/, "922 phải đánh dấu pos:true");
  assert.match(list, /n922d/); assert.match(list, /n922tpn/);
  const fn = html.match(/function dkTuDonPos\(key,from,to\)\{[\s\S]*?\n  \}/)[0];
  const D = { revenue: { landing_pos_orders: { noma922: [
    { d: "2026-10-17", s: "duy", st: 3, cod: 234000, combo: "le-922", label: "1 chai", c: 1 },
    { d: "2026-10-18", s: "duy", st: 3, cod: 453000, combo: "combo-911-922", label: "911+922", c: 2 },
    { d: "2026-10-18", s: "pn",  st: 6, cod: 453000, combo: "combo-911-922", label: "911+922", c: 2 },
    { d: "2026-10-19", s: "pn",  st: 0, cod: 234000, combo: "le-911", label: "911", c: 3 },
  ] } } };
  const N = runInNewContext(fn + "; dkTuDonPos('noma922','2026-10-18','2026-10-19')", { D });
  assert.deepEqual({ ...N.summary }, { orders: 3, unique_customers: 2, revenue: 1140000 });
  const cb = Object.fromEntries(N.by_combo.map((c) => [c.combo, c.orders]));
  assert.deepEqual(cb, { "combo-911-922": 2, "le-911": 1 });
  const st = Object.fromEntries(N.by_staff.map((s) => [s.staff, s.revenue]));
  assert.deepEqual(st, { duy: 453000, pn: 687000 });
  assert.equal(N.actual.orders_delivered, 1);
  const thieu = runInNewContext(fn + "; dkTuDonPos('noma922','2026-10-01','2026-10-31')", { D: { revenue: {} } });
  assert.equal(thieu.__failed, true, "snapshot cũ chưa có mục này thì báo thiếu, KHÔNG ra 0 đơn");
});

test("NOMA 880 có trong bảng đơn đăng ký, lấy từ đơn POS", () => {
  const list = html.match(/var DK_LIST=\[[\s\S]*?\n  \];/)[0];
  assert.match(list, /key:'noma880'[^}]*pos:true/);
  assert.match(list, /noma880\.io\.vn\/n880d/); assert.match(list, /noma880\.io\.vn\/n880tpn/);
  const py = readFileSync(new URL("../scripts/fetch_pancake_revenue.py", import.meta.url), "utf8");
  assert.match(py, /"noma880": \{[\s\S]*?"le-880"[\s\S]*?"combo-2x880"/, "LANDING_POS phải có gói 880");
});

test("'Gói khác' không tính vào tỉ lệ combo", () => {
  const fn = html.match(/function dkLaCombo\(c\)\{[^\n]*\}/)[0];
  const dkLaCombo = new Function(fn + "; return dkLaCombo;")();
  assert.equal(dkLaCombo("combo-2x880"), true);
  assert.equal(dkLaCombo("le-880"), false);
  assert.equal(dkLaCombo("khac"), false);
});

// 28/12/2026 (chủ dự án): bỏ box "Lead theo landing & nhân sự" và bảng chia 2 nhân sự.
test("đã bỏ box lead theo landing và bảng tỉ trọng nhân sự, vẫn báo lỗi từng sản phẩm", () => {
  assert.doesNotMatch(html, /lead-landing|renderLeadLanding|DK_STAFF|dkDongSanPham/);
  const loi = html.match(/function dkBaoLoi\(\)\{[\s\S]*?\n  \}/)[0];
  const ra = new Function("DK_LIST", "DK_DATA", "dkLyDo", loi + "; return dkBaoLoi();")(
    [{ key: "a", ten: "SP A" }, { key: "b", ten: "SP B" }, { key: "c", ten: "SP C" }],
    { a: { summary: {} }, b: { __failed: true }, c: { __loading: true } }, () => "lý do");
  assert.match(ra, /SP B/); assert.doesNotMatch(ra, /SP A|SP C/);
});
