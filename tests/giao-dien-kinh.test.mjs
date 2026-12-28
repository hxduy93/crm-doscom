// Lớp giao diện kính (28/12/2026) chỉ được đổi HÌNH THỨC. Mấy điều dưới đây hỏng là
// người dùng thấy số sai hoặc không bấm được, mà nhìn code thoáng qua không nhận ra.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const css = html.slice(html.indexOf('<style id="giao-dien-kinh">'), html.indexOf("</head>"));
const js = html.slice(html.indexOf('<script id="chuyen-dong">'));

test("số chạy phải kết thúc bằng đúng chuỗi gốc, không phải số tự định dạng lại", () => {
  assert.match(js, /if\(p>=1\)\{ ghi\(dich\); return; \}/);
});

test("khung chứa hộp thoại fixed không được có backdrop-filter/transform cố định", () => {
  for (const s of [".main", ".mod", ".view", ".content"]) {
    const luat = [...css.matchAll(/^\s*([^{}\n]+)\{([^}]*)\}/gm)].filter((m) => m[1].split(",").some((x) => x.trim() === s));
    for (const m of luat) assert.doesNotMatch(m[2], /(backdrop-filter|transform|filter):(?!none)/, s);
  }
});

test("mọi lối tắt trên dock đều trỏ vào mục có thật ở menu trái", () => {
  const muc = [...js.slice(js.indexOf("var MUC="), js.indexOf("var dock=")).matchAll(/\['([a-z-]+)','#/g)].map((m) => m[1]);
  assert.ok(muc.length >= 5);
  for (const v of muc) assert.ok(html.includes(`class="nav-item" data-view="${v}"`) || html.includes(`class="nav-item active" data-view="${v}"`), v);
});

test("người bật giảm chuyển động thì tắt hết hiệu ứng", () => {
  assert.match(css, /prefers-reduced-motion:reduce\)\{\*,::before,::after\{animation:none!important/);
});
