// Menu "Đăng video fanpage" — phần tính toán thuần, dùng chung giữa trang
// dang-video.html (build-dist chép sang dist/js) và tests/dang-video.test.mjs.
//
// Facebook TỰ GIỮ LỊCH: video được tải lên kèm scheduled_publish_time rồi Meta đăng
// đúng giờ. CRM không cần cron, không cần kho video, không cần bảng D1.

/** Giới hạn hẹn giờ của Meta: sớm nhất 10 phút, xa nhất 30 ngày. Chừa lề cho thời gian tải. */
export const SOM_NHAT_S = 30 * 60;
export const XA_NHAT_S = 29 * 86400;
/** Lúc chốt mà giờ hẹn đã quá sát (tải lên lâu) thì lùi về mốc này. */
export const SAT_GIO_S = 11 * 60;
export const MAX_BAI = 300;
export const MAX_REELS_NGAY = 30;

const TZ_S = 7 * 3600; // Mọi giờ trên trang là giờ Việt Nam, không theo giờ máy.

/** "2026-12-30T09:15" (giờ VN) → epoch giây; sai định dạng → null. */
export function vnToEpoch(s) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(String(s || ""))) return null;
  const t = Date.parse(`${s}:00Z`);
  return Number.isFinite(t) ? t / 1000 - TZ_S : null;
}

/** epoch giây → "YYYY-MM-DDTHH:MM" giờ VN, hợp với input datetime-local. */
export function epochToVn(e) {
  return new Date((e + TZ_S) * 1000).toISOString().slice(0, 16);
}

function xaoTron(arr, rnd) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Rút `soBai` mốc giờ ngẫu nhiên trong khoảng ngày + khung giờ, chia đều cho các ngày,
 * hai bài liền nhau trong ngày cách ít nhất `cachNhau` phút.
 * Khung quá chật thì tự nới khoảng cách và báo `chat: true`.
 * @returns {{ gio: number[], chat: boolean }} gio = epoch giây, tăng dần
 */
export function raiNgauNhien({ soBai, tuNgay, denNgay, tuGio, denGio, cachNhau }, now, rnd = Math.random) {
  const phut = (hm) => { const [h, m] = String(hm).split(":").map(Number); return h * 60 + m; };
  const a = phut(tuGio), b = phut(denGio), gap = Math.max(0, Math.floor(Number(cachNhau) || 0));
  if (!(b > a)) throw new Error("Khung giờ kết thúc phải sau khung giờ bắt đầu");
  const dau = vnToEpoch(`${tuNgay}T00:00`), cuoi = vnToEpoch(`${denNgay}T00:00`);
  if (dau == null || cuoi == null) throw new Error("Chọn khoảng ngày");
  if (cuoi < dau) throw new Error("Ngày kết thúc phải sau ngày bắt đầu");

  const somNhat = now + SOM_NHAT_S, xaNhat = now + XA_NHAT_S;
  const ngay = [];
  for (let d = dau; d <= cuoi && d <= xaNhat; d += 86400) {
    const tu = Math.max(a, Math.ceil((somNhat - d) / 60));
    const den = Math.min(b, Math.floor((xaNhat - d) / 60));
    if (den > tu) ngay.push({ d, tu, den, n: 0, max: gap ? Math.floor((den - tu) / gap) + 1 : den - tu + 1 });
  }
  if (!ngay.length) throw new Error("Khung giờ đã qua hoặc xa hơn 29 ngày. Chọn lại ngày.");

  let chat = false;
  for (let con = soBai; con > 0;) {
    let mo = ngay.filter((x) => x.n < x.max);
    if (!mo.length) { chat = true; mo = [...ngay]; }
    const luot = xaoTron(mo, rnd).slice(0, con);
    luot.forEach((x) => x.n++);
    con -= luot.length;
  }

  // Rút n số trong khoảng đã trừ tổng khoảng cách rồi cộng dồn i*g: luôn thoả khoảng
  // cách tối thiểu, không cần thử lại.
  const gio = ngay.flatMap(({ d, tu, den, n }) => {
    const g = n > 1 ? Math.min(gap, Math.floor((den - tu) / (n - 1))) : 0;
    const du = den - tu - g * Math.max(0, n - 1);
    return Array.from({ length: n }, () => Math.floor(rnd() * (du + 1)))
      .sort((x, y) => x - y)
      .map((x, i) => d + (tu + x + i * g) * 60);
  });
  return { gio, chat };
}

/** Lý do một mốc giờ không dùng được, hoặc "" nếu ổn. */
export function loiGio(epoch, now) {
  if (!epoch) return "chưa đặt giờ";
  if (epoch < now + SOM_NHAT_S) return "giờ đăng phải cách hiện tại ít nhất 30 phút";
  if (epoch > now + XA_NHAT_S) return "Facebook chỉ nhận hẹn giờ trong 29 ngày tới";
  return "";
}

/**
 * Chia `tong` thành các phần nguyên theo trọng số, tổng luôn đúng bằng `tong`:
 * lấy phần nguyên trước, phần dư trao cho nơi có số lẻ lớn nhất.
 */
export function chiaTheoTiLe(tong, trongSo) {
  const cong = trongSo.reduce((a, b) => a + b, 0);
  if (!(cong > 0)) return trongSo.map(() => 0);
  const phan = trongSo.map((w) => Math.floor((tong * w) / cong));
  const le = trongSo.map((w, i) => ({ i, du: (tong * w) % cong })).sort((x, y) => y.du - x.du || x.i - y.i);
  const con = tong - phan.reduce((a, b) => a + b, 0);
  for (let k = 0; k < con; k++) phan[le[k].i]++;
  return phan;
}

/** % của từng page: page đã nhập tay giữ nguyên, các page còn lại chia đều phần còn thiếu tới 100. */
export function dienTiLe(ids, daNhap) {
  const coNhap = (id) => daNhap[id] !== undefined;
  const conLai = Math.max(0, 100 - ids.filter(coNhap).reduce((a, id) => a + daNhap[id], 0));
  const trong = ids.filter((id) => !coNhap(id)), phan = chiaTheoTiLe(conLai, trong.map(() => 1));
  return Object.fromEntries(ids.map((id) => [id, coNhap(id) ? daNhap[id] : phan[trong.indexOf(id)]]));
}

/**
 * Ghép video × page × giờ thành danh sách bài.
 * chia: "tatca" = video nào cũng lên mọi page; "deu" = mỗi video chỉ lên một page;
 * "tile" = mỗi video chỉ lên một page, số video mỗi page theo tiLe[page_id] (%, tổng 100).
 * cach: "ngaunhien" dùng `khung`; "tung" dùng `gioTung[videoKey]`.
 */
export function lapLich({ videos, pages, chia, tiLe = {}, cach, khung, gioTung }, now, rnd = Math.random) {
  if (!videos.length) throw new Error("Chưa chọn video nào");
  if (!pages.length) throw new Error("Chọn ít nhất một page");
  const tong = chia === "tatca" ? videos.length * pages.length : videos.length;
  if (tong > MAX_BAI) throw new Error(`Lô này ra ${tong} bài, tối đa ${MAX_BAI}. Chia nhỏ lô ra.`);

  if (cach === "tung") {
    for (const v of videos) {
      const loi = loiGio(gioTung[v.key], now);
      if (loi) throw new Error(`${v.name}: ${loi}`);
    }
  }
  let phanTiLe = null;
  if (chia === "tile") {
    const pt = pages.map((p) => tiLe[p.id]);
    if (pt.some((x) => !Number.isInteger(x) || x < 0)) throw new Error("Tỉ lệ của mỗi page phải là số nguyên từ 0 tới 100");
    const cong = pt.reduce((a, b) => a + b, 0);
    if (cong !== 100) throw new Error(`Tổng tỉ lệ các page đang là ${cong}%, cần đúng 100%`);
    // Xáo trước khi cắt để page nào cũng nhận video rải khắp folder, không dồn theo tên file.
    const tron = xaoTron([...videos], rnd);
    phanTiLe = chiaTheoTiLe(videos.length, pt).map((n) => tron.splice(0, n));
  }
  let chat = false;
  const bai = [];
  pages.forEach((page, pi) => {
    const cua = phanTiLe ? phanTiLe[pi] : chia === "deu" ? videos.filter((_, i) => i % pages.length === pi) : videos;
    if (!cua.length) return;
    if (cach === "tung") {
      cua.forEach((v) => bai.push({ page, video: v, gio: gioTung[v.key] }));
      return;
    }
    const r = raiNgauNhien({ ...khung, soBai: cua.length }, now, rnd);
    chat = chat || r.chat;
    // Xáo riêng từng page để các page không đăng cùng video theo cùng thứ tự.
    const thuTu = xaoTron([...cua], rnd);
    r.gio.forEach((gio, i) => bai.push({ page, video: thuTu[i], gio }));
  });
  bai.sort((x, y) => x.gio - y.gio);
  const dem = {};
  for (const x of bai) {
    const k = `${x.page.id}|${epochToVn(x.gio).slice(0, 10)}`;
    dem[k] = (dem[k] || 0) + 1;
  }
  return { bai, chat, quaNhieu: Object.values(dem).some((n) => n > MAX_REELS_NGAY) };
}

/** Giờ thật sẽ gửi cho Facebook lúc chốt: tải lên lâu quá giờ hẹn thì lùi lại. */
export function gioChot(epoch, now) {
  return Math.max(Math.floor(epoch), now + SAT_GIO_S);
}

// ---- Kho content đã duyệt (data/kho-content/<slug>.json, mỗi sản phẩm một file) ----

/** "Noma 686" → "noma-686", "DA8.1" → "da8-1": tên file kho và đầu mã bài. */
export const slugSp = (sp) => String(sp).toLowerCase().replace(/[^a-z0-9]+/g, "-");

/** Khoá KV ghi nhớ page nào đã nhận bài nào. */
export const khoaDaDung = (pageId, ma) => `khobai:${pageId}:${ma}`;

/**
 * Chọn bài trong kho cho từng lượt đăng, gán b.kho = bài chọn được.
 * Thứ tự ưu tiên: chưa đăng trên page đó (đăng hết rồi thì lấy bài đăng lâu nhất) → chưa
 * xuất hiện trong lô → khác góc với bài liền trước trên cùng page → ngẫu nhiên.
 * @param {object} o
 * @param {object[]} o.can     các bài cần content
 * @param {object[]} o.lo      cả lô (để không lặp với bài đã chọn trước đó)
 * @param {{id:string,goc:string,text:string}[]} o.kho
 * @param {object} o.daDung    { [page_id]: { [mã bài]: epoch } }
 */
export function chonTuKho({ can, lo, kho, daDung = {} }, rnd = Math.random) {
  if (!kho.length) throw new Error("Kho chưa có bài nào của sản phẩm này");
  const dem = {}, tranh = new Map();
  for (const b of can) if (b.kho) tranh.set(b, b.kho.id);
  for (const b of lo) if (b.kho && b.tt !== "xong") dem[b.kho.id] = (dem[b.kho.id] || 0) + 1;
  // Bài vừa gửi xong trong lô này cũng tính là đã dùng, KV có thể chưa kịp cập nhật.
  const dung = (b, id) => Math.max((daDung[b.page.id] || {})[id] || 0,
    ...lo.filter((x) => x !== b && x.page.id === b.page.id && x.kho && x.kho.id === id).map((x) => x.gio));
  for (const b of [...can].sort((x, y) => x.gio - y.gio)) {
    const truoc = lo.filter((x) => x !== b && x.page.id === b.page.id && x.kho && x.gio <= b.gio)
      .sort((x, y) => y.gio - x.gio)[0];
    let tot = null;
    for (const k of kho) {
      if (kho.length > 1 && tranh.get(b) === k.id) continue;
      const d = [dung(b, k.id), dem[k.id] || 0, truoc && truoc.kho.goc === k.goc ? 1 : 0, rnd()];
      const i = tot ? d.findIndex((x, j) => x !== tot.d[j]) : 0;
      if (!tot || (i >= 0 && d[i] < tot.d[i])) tot = { d, k };
    }
    b.kho = tot.k;
    dem[tot.k.id] = (dem[tot.k.id] || 0) + 1;
  }
}

/** Bài đăng hoàn chỉnh: bài kho + khuyến mãi (nếu nhập) + chân bài thương hiệu. */
export function ghepBai(bai, khuyenMai, footer) {
  return [bai.text, khuyenMai && `🎁 ${khuyenMai}`, footer].filter(Boolean).join("\n\n");
}
