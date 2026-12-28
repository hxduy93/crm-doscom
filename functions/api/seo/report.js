// GET /api/seo/report?site=doscom|noma&from=YYYY-MM-DD&to=YYYY-MM-DD&compare=period|week|month
// Báo cáo SEO đọc TRỰC TIẾP Google Search Console (chỉ đọc), cache KV 3 giờ.
// Dùng lại service account của GEO Monitor (GOOGLE_INDEXING_SA_JSON).
// Trả { ok, data } — data.empty = true khi kỳ chọn chưa có ngày nào Google chốt số.

import { getGscToken } from "../geo/_utils/google-searchconsole.js";
import {
  SITES, propertyOf, isDate, countDays, previousPeriod, lastCompleteDay,
  totals, topRows, movers, opportunities,
} from "../../lib/seo-report.js";

const CACHE_VERSION = "v2";
const CACHE_TTL = 3 * 3600;
const MAX_DAYS = 240; // GSC giữ 16 tháng; kỳ này + kỳ trước phải nằm gọn trong đó

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

async function query(token, property, from, to, dimensions) {
  const res = await fetch(
    `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(property)}/searchAnalytics/query`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ startDate: from, endDate: to, dimensions, rowLimit: 25000, dataState: "all" }),
    }
  );
  if (!res.ok) throw new Error(`Search Console ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const d = await res.json();
  // REST trả snake_case hoặc camelCase tuỳ phiên bản → nhận cả hai.
  const m = d.metadata || {};
  return { rows: d.rows || [], firstIncomplete: m.firstIncompleteDate || m.first_incomplete_date || null };
}

export async function onRequestGet({ request, env }) {
  const p = new URL(request.url).searchParams;
  const site = p.get("site") || "doscom", from = p.get("from"), to = p.get("to");
  const compare = ["week", "month"].includes(p.get("compare")) ? p.get("compare") : "period";
  if (!Object.hasOwn(SITES, site)) return json({ ok: false, error: "site phải là doscom hoặc noma" }, 400);
  if (!isDate(from) || !isDate(to) || from > to) return json({ ok: false, error: "from/to không hợp lệ" }, 400);
  if (countDays(from, to) > MAX_DAYS) return json({ ok: false, error: `Kỳ tối đa ${MAX_DAYS} ngày` }, 400);

  const cacheKey = `seo-report:${CACHE_VERSION}:${site}:${from}:${to}:${compare}`;
  if (env.INVENTORY) {
    const hit = await env.INVENTORY.get(cacheKey, "json").catch(() => null);
    if (hit) return json({ ok: true, cached: true, data: hit });
  }

  const { token, error } = await getGscToken(env);
  if (error) return json({ ok: false, error: `Không đăng nhập được Search Console: ${error}` }, 502);

  try {
    const property = propertyOf(site, env);
    const base = { site, site_label: SITES[site].label, compare, fetched_at: new Date().toISOString() };

    // Một lần gọi theo ngày phủ cả hai kỳ. Cắt đuôi chưa chốt không bao giờ làm kỳ trước bắt đầu SỚM hơn,
    // nên khoảng này luôn đủ rộng.
    const daily = await query(token, property, previousPeriod(from, to, compare).from, to, ["date"]);
    const end = lastCompleteDay(daily.rows, from, to, daily.firstIncomplete);
    let data;
    if (!end) {
      data = { ...base, empty: true };
    } else {
      const prev = previousPeriod(from, end, compare);
      const inside = (a, b) => daily.rows.filter((r) => r.keys[0] >= a && r.keys[0] <= b);
      const [pages, pagesPrev, queries, queriesPrev] = await Promise.all([
        query(token, property, from, end, ["page"]),
        query(token, property, prev.from, prev.to, ["page"]),
        query(token, property, from, end, ["query"]),
        query(token, property, prev.from, prev.to, ["query"]),
      ]);
      const current = inside(from, end);
      const total = totals(current);
      data = {
        ...base,
        range: { from, to: end, days: countDays(from, end), trimmed: end < to },
        previous: prev,
        total,
        total_previous: totals(inside(prev.from, prev.to)),
        by_date: current.map((r) => ({ date: r.keys[0], clicks: r.clicks, impressions: r.impressions })),
        top_pages: topRows(pages.rows, pagesPrev.rows),
        top_queries: topRows(queries.rows, queriesPrev.rows),
        movers: movers(pages.rows, pagesPrev.rows),
        opportunities: opportunities(queries.rows),
        // Phần lượt nhấp có tên từ khoá — phần còn lại Google giấu.
        named_query_clicks: totals(queries.rows).clicks,
      };
    }
    if (env.INVENTORY) {
      await env.INVENTORY.put(cacheKey, JSON.stringify(data), { expirationTtl: CACHE_TTL }).catch(() => {});
    }
    return json({ ok: true, cached: false, data });
  } catch (e) {
    return json({ ok: false, error: String(e?.message || e).slice(0, 300) }, 502);
  }
}
