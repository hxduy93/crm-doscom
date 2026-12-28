import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// 28/12/2026 (chủ dự án): BỎ bảng "Lợi nhuận theo tháng" khỏi Dashboard.
// Phần còn lại canh cột LN của bảng nhân sự: lãi gộp, không VAT, không phụ phí agency.

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

test("đã bỏ bảng lợi nhuận theo tháng và mục menu của nó", () => {
  assert.doesNotMatch(html, /sec-profit|profit-rows|renderProfit|Bảng lợi nhuận theo tháng/);
});

test("bảng nhân sự giữ công thức đơn thuần DT − CP − GV", () => {
  const staff = html.match(/var ln=([^;]+);/);
  assert.ok(staff, "không trích được công thức LN của bảng nhân sự");
  assert.equal(staff[1].trim(), "rv-sp-cg, lnN=rvN-sp-cgN", "bảng nhân sự KHÔNG được trừ VAT/phụ phí");
  assert.doesNotMatch(staff[1], /vat|fee|agencyFee/i, "lọt VAT hoặc phụ phí vào bảng nhân sự là sai quyết định");
});

test("có ghi chú LN bảng nhân sự là lãi gộp", () => {
  assert.match(html, /CHƯA trừ VAT 10% và phụ phí agency/, "thiếu ghi chú dưới bảng nhân sự");
  assert.match(html, /KHÔNG phải lãi cuối/, "phải nói rõ đây không phải lãi cuối");
});
