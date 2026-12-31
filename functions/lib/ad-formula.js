// CÔNG THỨC VIẾT ADS DOSCOM — nguồn DUY NHẤT cho cách AI viết content quảng cáo.
//
// Chắt ra từ 4 vòng chủ dự án duyệt 88 bài AI viết thật (24/09/2026):
// vòng 1 → 3 Đạt, vòng 2 → 6, vòng 3 → 20/22, vòng 4 (công thức này) → 22/22 Đạt.
// Mỗi luật dưới đây ứng với một lời chê cụ thể; gỡ luật nào là lỗi đó quay lại.
//
// AI HIỂU "VIẾT ĐÚNG" QUA 3 LỚP (prompt ghép theo đúng thứ tự ưu tiên này):
//   1. CONG_THUC            — khung 5 bước + luật tiêu đề/độ dài/giọng (mọi SP)
//   2. CONG_THUC_SAN_PHAM   — hướng riêng từng SP: câu mở bài mẫu, trọng tâm, điều tránh
//   3. ad-approved-examples — 22 bài chủ dự án chấm Đạt: AI NHÌN bài đúng trông ra sao
//
// MUỐN ĐỔI CÁCH VIẾT:
//   • Đổi khung bài / luật chung      → sửa CONG_THUC
//   • Đổi hướng viết của 1 sản phẩm   → sửa CONG_THUC_SAN_PHAM[<mã SP>]
//   • Thêm sản phẩm mới              → thêm 1 mục vào CONG_THUC_SAN_PHAM (mã trùng
//     key trong product-catalog.js); duyệt được bài đạt thì thêm vào
//     ad-approved-examples.js. Không có mục thì AI chỉ theo công thức chung.
//   • Đổi luật mà bài mẫu cũ không còn đúng → THAY bài mẫu, không thì AI học theo bài cũ.
// Không cần sửa ad-prompts.js hay ad-formats.js — hai file đó tự đọc từ đây.

export const CONG_THUC = {
  ten: "Công thức Doscom 5 bước",

  // Thân bài, theo đúng thứ tự.
  buoc: [
    {
      ma: "mo_bai",
      ten: "DÒNG MỞ BÀI",
      luat: [
        "1 dòng, tối đa ~100 ký tự, emoji đầu dòng — dòng quan trọng nhất bài.",
        "Chọn 1 trong 2 khuôn:",
        "  Khuôn A: [LOẠI SẢN PHẨM + TÊN SP] – [1 lợi ích / tính năng chính]",
        "     vd: \"Thiết bị ghi âm DR1 Doscom – ghi âm liên tục 30 giờ, lưu trữ đến 192 giờ ghi âm\"",
        "  Khuôn B: [VẤN ĐỀ cụ thể, có thật] – [Dùng/Xịt ngay + LOẠI SẢN PHẨM + TÊN SP]",
        "     vd: \"Rửa xe xong mà kính lái vẫn còn ố trắng – Sử dụng ngay dung dịch tẩy ố kính Noma 911\"",
        "Sản phẩm có \"Dòng mở bài mẫu (chủ dự án viết)\" → CHỈ bài được giao \"dùng gần nguyên văn\" (bài đầu lô) mới chép câu đó; các bài khác giữ cách gọi LOẠI SP nhưng đổi vấn đề/lợi ích theo GÓC BÀI được giao.",
        "BẮT BUỘC gọi tên LOẠI sản phẩm (dung dịch…, thiết bị…, máy dò…, camera…), không chỉ tên mã.",
        "CHỈ 1 ý chính. KHÔNG nhồi 3-4 thông số vào dòng này (pin, cân nặng… để xuống bullet).",
      ],
    },
    {
      ma: "van_de",
      ten: "VẤN ĐỀ",
      luat: [
        "1-2 câu ngắn, nói thẳng điều khách đang gặp bằng lời thường.",
        "KHÔNG bịa tình huống/cảnh (\"xe đỗ qua đêm bị gắn…\", \"đỗ nắng nhìn chéo capo…\"), KHÔNG phóng đại hậu quả.",
        "KHÔNG giảng cơ chế hoá học/kỹ thuật, KHÔNG mở bằng \"Tình huống quen thuộc:\", \"Bạn có bao giờ…\".",
      ],
    },
    {
      ma: "giai_phap",
      ten: "GIẢI PHÁP",
      luat: [
        "GIỚI THIỆU SP NGAY câu tiếp theo: tên SP + tính năng đặc biệt nhất giải quyết đúng vấn đề đó.",
        "KHÔNG dùng câu chuyển kiểu \"👉 Đó là lý do…\", \"…được thiết kế để…\", \"Giải pháp gọn nhẹ:\".",
      ],
    },
    {
      ma: "tinh_nang",
      ten: "TÍNH NĂNG",
      luat: [
        "3-5 bullet ✅, mỗi bullet 1 dòng = \"Tính năng – lợi ích cho khách\". Có số liệu thật.",
        "Các ý NỐI LIỀN MẠCH theo một mạch: công dụng chính → cách nó làm được → tiện ở chỗ nào.",
      ],
    },
    {
      ma: "chot",
      ten: "CHỐT",
      luat: [
        "1 dòng \"💼 Phù hợp cho: [3-4 nhóm cụ thể]\".",
        "Cam kết/bảo hành (chỉ khi SP có) + khuyến mãi (chỉ khi người dùng nhập).",
        "CTA bắt đầu 👉 kèm {{URL}}, rồi footer thương hiệu.",
      ],
    },
  ],

  // Hai trường ngắn đi kèm bài.
  tieuDe: "headline tối đa 40 ký tự, PHẢI có tên SP hoặc giải pháp (vd \"Cặn canxi bám kính? Dùng ngay Noma 911\"). Không nêu vấn đề suông, không giải thích nguyên nhân, không nêu số người đã mua.",
  moTa: "description tối đa 30 ký tự — 3-6 chữ.",
  doDai: "thân bài 700-950 ký tự (chưa tính footer) — đúng độ dài 22 bài mẫu đã duyệt.",

  // Luật giọng văn áp cho mọi bước.
  luatChung: [
    "Câu ngắn, lời thường như người bán hàng nói với khách. Mỗi câu một ý.",
    "Chỉ viết tiếng Việt — không video call, DIY, detailing, check, app…",
    "Gọi đúng tên thường ngày (vết xước, vết trầy, cặn canxi, bụi phanh) — không tự đặt thuật ngữ (\"xước xoáy\", \"mạng nhện\").",
    "Không bịa số liệu, số người mua, lời khách hàng, tình huống.",
  ],
};

// Hướng viết riêng từng sản phẩm — chủ dự án chốt qua 3 vòng duyệt.
//   dongMoBai : câu mở bài chủ dự án TỰ VIẾT (AI dùng gần nguyên văn)
//   trongTam  : phải nói gì, nói nhiều cái gì
//   tranh     : không được nói gì
//   batBuoc   : câu an toàn/giới hạn BẮT BUỘC có — code kiểm (ad-copy-validate.js),
//               thiếu là bài bị trả về viết lại. re = regex, msg = mô tả cho người/AI đọc.
export const CONG_THUC_SAN_PHAM = {
  "D1": {
    dongMoBai: ["D1 Doscom – Máy dò định vị GPS, nghe lén, quay lén chuyên nghiệp"],
    trongTam: [
      "Dò định vị GPS gắn lén trên xe và máy nghe lén trong phòng họp; quay lén chỉ nhắc lướt",
      "Pin 12 giờ, nặng 66g đưa xuống bullet",
    ],
    tranh: [
      "KHÔNG dựng tình huống ai gắn định vị, ai theo dõi ai (dễ sai sự thật và chạm chuyện gia đình) — chỉ nêu nhu cầu kiểm tra xe, phòng họp, phòng nghỉ",
    ],
  },
  "DR1": {
    dongMoBai: ["Thiết bị ghi âm DR1 Doscom – Ghi âm liên tục 30 giờ, lưu trữ đến 192 giờ ghi âm"],
  },
  "DA8.1": {
    dongMoBai: ["DA8.1 Doscom – Camera cần thiết cho gia đình có người già và trẻ nhỏ"],
    trongTam: [
      "Người già là chính (~90% nội dung): ông bà chỉ bấm 1 nút trên camera là gọi được cho con cháu, không cần smartphone",
      "Trẻ nhỏ tối đa ~10%: 1 câu hoặc 1 bullet",
    ],
    tranh: ["Không viết 'video call' — viết 'gọi điện, liên lạc với con cháu'"],
  },
  "DA1 Pro": {
    dongMoBai: [
      "Camera 4G DA1 Pro Doscom – Không cần Wifi, không cần điện, lắp sim là xem được qua điện thoại",
      "Chỗ không có Wifi vẫn trông được nhà – Dùng ngay camera mini 4G DA1 Pro Doscom",
    ],
    trongTam: [
      "Điểm khác biệt là chạy sim 4G + pin sạc: nơi chưa có Wifi, chưa có ổ điện vẫn lắp được",
      "Pin: chờ tới 15 ngày, quay liên tục ~10 giờ, cần quay cả ngày thì cắm sạc — nói đúng như vậy",
    ],
    tranh: [
      "Không ám chỉ quay lén, giấu camera, ẩn thân; camera để trông nhà, trông tài sản",
      "Không viết 'chống nước', không viết quay đêm có màu",
    ],
    batBuoc: [
      { re: "sóng 4G|sim 4G", msg: "chạy bằng sim 4G (chỗ lắp cần có sóng 4G)" },
    ],
  },
  "Noma 911": {
    dongMoBai: [
      "Rửa xe xong mà kính lái vẫn còn ố trắng – Sử dụng ngay dung dịch tẩy ố kính Noma 911",
      "Dung dịch tẩy ố kính Noma 911 – công thức hạt mài siêu nhỏ đánh bật cặn canxi mà không làm xước kính",
    ],
    trongTam: ["Nguyên nhân chỉ nói gọn: cặn canxi có trong nước mưa"],
    tranh: ["Không dùng cụm 'nước cứng' (khách không hiểu)", "Không viết 'gara/tiệm chăm xe tin dùng' — chưa có bằng chứng"],
  },
  "Noma 680": {
    dongMoBai: ["Dung dịch vệ sinh đa năng Noma 680 – 1 chai vệ sinh hết nội thất, ngoại thất xe hơi"],
    trongTam: [
      "Đánh mạnh: sạch bong vết bẩn chỉ sau 90 giây, có bàn chải tích hợp trên thân chai",
      "Mạch ý: một chai cho mọi bề mặt → bọt tự phá bẩn sau 90 giây → bàn chải cho khe hốc",
    ],
  },
  "Noma 350": {
    dongMoBai: ["Phanh kêu rít dù đã rửa xe sạch sẽ – Xịt ngay Noma 350"],
    trongTam: ["Nêu vấn đề xong thì câu kế tiếp giới thiệu ngay dung dịch vệ sinh phanh Noma 350"],
    tranh: ["Không nêu dung tích chai và số lần dùng (không có số xác minh)"],
    batBuoc: [
      { re: "nguội", msg: "chỉ xịt khi phanh đã nguội" },
      { re: "lửa", msg: "tránh xa nguồn lửa" },
    ],
  },
  "Noma 230": {
    dongMoBai: [
      "Noma 230 – Dung dịch làm mới nhựa nhám trên ốp, cản xe",
      "Ốp, cản nhựa bạc trắng – Xịt ngay Noma 230",
    ],
    trongTam: ["Bài NGẮN: 2 câu vấn đề/giải pháp + 3-4 bullet. Chuyện 'bù dầu cho nhựa' tối đa 1 bullet"],
    batBuoc: [{ re: "(tuỳ|tùy) tình trạng", msg: "mức độ phục hồi tuỳ tình trạng nhựa lúc bắt đầu" }],
  },
  "Noma 120": {
    dongMoBai: ["Noma 120 – Dung dịch súc rửa kim phun và buồng đốt ngay từ bên trong. Thao tác cực dễ, tự làm tại nhà trong 3 phút"],
    trongTam: ["Chuyện tia phun, piston, xu-páp tối đa 1 câu", "Cách dùng 'đổ vào bình xăng' chỉ nói 1 lần, trong bullet"],
    tranh: ["Không nhắc tên hoạt chất PEA ở đầu bài"],
    batBuoc: [{ re: "xe chạy xăng|động cơ xăng", msg: "chỉ dùng cho xe chạy xăng" }],
  },
  "Noma 880": {
    dongMoBai: ["Dung dịch phủ tinh thể Noma 880 – xoá vết xước, vết trầy nhẹ trên sơn xe, tự làm tại nhà"],
    trongTam: [
      "Vấn đề chỉ cần nói: xe bị xước, trầy trông xấu, mất thẩm mỹ",
      "Vẫn trung thực: xử lý xước/trầy NHẸ trên bề mặt; xước sâu tới lớp màu thì không (1 câu cuối bài)",
    ],
    tranh: [
      "Không nói xe phải nằm xưởng, chờ bảo hiểm — xước nhẹ không đến mức hỏng xe",
      "Không dùng 'xước xoáy', 'mạng nhện'",
    ],
    batBuoc: [
      { re: "12 giờ", msg: "để khô ráo 12 giờ sau khi phủ" },
      { re: "xước sâu|sâu tới lớp", msg: "không xử lý được xước sâu tới lớp màu" },
    ],
  },
  "Noma 130": {
    dongMoBai: ["Noma 130 – Dung dịch làm mềm ron cao su, công thức từ dầu silicone tinh khiết"],
    trongTam: [
      "Ghi rõ 'kính xe ô tô', 'ron cửa ô tô' — không viết chung chung",
      "Nêu triệu chứng (ron khô cứng, kính rít, cửa kêu) xong thì câu kế tiếp là giải pháp Noma 130",
    ],
    tranh: ["Không nói 'tạo ra từ dầu silicone' — nói 'công thức từ dầu silicone tinh khiết'"],
  },
  // Noma 998: 4/4 bài Đạt qua 3 vòng — chưa cần hướng viết riêng, chỉ khoá câu an toàn.
  "Noma 998": {
    batBuoc: [
      { re: "tạm thời", msg: "đây là giải pháp tạm thời, sau đó phải tới tiệm vá" },
      { re: "không săm", msg: "chỉ dùng cho lốp không săm" },
    ],
  },
  // 922 + 686 (22/10/2026): CHƯA qua vòng duyệt nào — câu mở bài viết theo khuôn chủ dự án
  // đã duyệt ("[Tên SP] – [LOẠI SP đầy đủ] + lợi ích" / "[vấn đề] – [dùng ngay LOẠI SP + tên]").
  // Duyệt được bài đạt thì thêm vào ad-approved-examples.js.
  "Noma 922": {
    dongMoBai: [
      "Trời mưa kính lái mờ, nước không trôi – Phủ ngay dung dịch phủ nano kính Noma 922",
      "Dung dịch phủ nano kính Noma 922 – nước mưa co thành giọt và tự trôi khi xe chạy, tự phủ tại nhà",
    ],
    trongTam: [
      "Vấn đề: trời mưa nước loang thành màng trên kính, gạt mưa không xuể, lái đêm bị chói đèn",
      "Cơ chế lá sen chỉ 1 câu; lợi ích chính là nhìn rõ đường khi mưa",
    ],
    tranh: [
      "Không lẫn với NOMA 911: 911 là TẨY Ố kính, 922 là PHỦ NANO kính",
      "Không viết 'bỏ được gạt mưa', 'khô trong 20 phút'",
    ],
    batBuoc: [
      { re: "4 tiếng|qua đêm", msg: "đợi tối thiểu 4 tiếng (nên để qua đêm) sau khi phủ" },
      { re: "lửa|dễ cháy", msg: "sản phẩm dễ cháy, tránh xa lửa" },
    ],
  },
  "Noma 686": {
    dongMoBai: [
      "Ghế da khô cứng, xỉn màu – Dùng ngay bộ vệ sinh & dưỡng ghế da Noma 686",
      "Bộ vệ sinh & dưỡng ghế da Noma 686 – làm sạch rồi dưỡng mềm da trong 2 bước, tự làm tại nhà",
    ],
    trongTam: [
      "Điểm khác biệt: có CẢ bước dưỡng (chai 2), không chỉ làm sạch",
      "Thứ tự 2 bước (làm sạch trước, dưỡng sau) nói gọn trong 1 bullet",
    ],
    tranh: [
      "Không hứa phục hồi da rách, bong tróc hay làm hết vết nứt — chỉ HẠN CHẾ nứt nẻ",
      "Không nhắc tên hoạt chất (Alkyl Glycoside, Polysorbate) trong bài",
    ],
    batBuoc: [
      { re: "da lộn|rách", msg: "không dùng cho da lộn, không phục hồi da đã rách" },
    ],
  },
  // 955 + 620 (09/11/2026): CHƯA qua vòng duyệt nào, câu mở bài theo khuôn đã duyệt.
  "Noma 955": {
    dongMoBai: [
      "Thân xe có vết trầy, vệt quẹt – Dùng ngay dung dịch xoá vết trầy sơn xe Noma 955",
      "Dung dịch xoá vết trầy sơn xe Noma 955 – chà tay 20-40 giây mỗi vết, bề mặt đều màu và bóng lại, tự làm tại nhà",
    ],
    trongTam: [
      "Vấn đề chỉ cần nói: thân xe có vệt trầy, vệt quẹt trông xấu, rửa xe không hết",
      "Phân biệt 1 câu: vết nằm trên bề mặt thì xử lý được, vết đã ăn vào sơn thì chỉ làm mờ được phần nào",
    ],
    tranh: [
      "Không dựng tình huống bãi đỗ, chung cư, bán xe cũ; đi thẳng vào công năng",
      "Không lẫn với NOMA 880: 955 là KEM MÀI xoá vết trầy, 880 là PHỦ TINH THỂ bảo vệ sơn",
      "Không nhắc tỉ lệ thành phần, không viết 'không silicone' (sản phẩm có silicone oil)",
    ],
    batBuoc: [
      { re: "xước sâu|ăn vào|ăn sâu", msg: "không xử lý được vết xước đã ăn vào lớp sơn" },
    ],
  },
  "Noma 620": {
    dongMoBai: [
      "Đèn pha ố vàng, mờ đục – Dùng ngay bộ phục hồi đèn pha Noma 620",
      "Bộ phục hồi đèn pha Noma 620 – xoá ố vàng, phủ bảo vệ chống tia UV trong 2 bước, tự làm tại nhà",
    ],
    trongTam: [
      "Điểm khác biệt: có CẢ bước phủ bảo vệ UV, không chỉ đánh cho trong",
      "Chỉ xử lý lớp ố ở MẶT NGOÀI đèn; nói gọn trong 1 câu",
    ],
    tranh: [
      "Không dựng tình huống bán xe, lên đời xe; đi thẳng vào công năng",
      "Không viết 'không axit', 'không ăn mòn', 'an toàn' — chai phục hồi là chất ăn mòn",
      "Không nhắc tên hoạt chất (sodium hydroxide, Etidronic acid) trong bài",
    ],
    batBuoc: [
      { re: "găng tay", msg: "đeo găng tay, tránh tiếp xúc da và mắt" },
      { re: "mặt ngoài|bên trong", msg: "chỉ xử lý ố ở mặt ngoài, không xử lý ố bên trong cụm đèn" },
    ],
  },
  // 692 (31/12/2026): CHƯA qua vòng duyệt nào.
  "Noma 692": {
    dongMoBai: ["Dung dịch vệ sinh nội thất Noma 692 dùng chung cho ghế nỉ, ghế da và trần xe"],
    trongTam: ["Xoáy vào ghế nỉ, ghế da, trần xe; mùi ẩm mốc và vệt loang là ý phụ"],
    tranh: [
      "Không lẫn với NOMA 686 (có bước dưỡng da) và NOMA 680 (bọt tuyết đa năng, có bàn chải)",
      "Không nhắc tên hoạt chất trong bài",
    ],
    batBuoc: [
      { re: "mắt", msg: "tránh xịt vào mắt" },
      { re: "lên khăn", msg: "trần xe phải xịt lên khăn trước rồi lau" },
    ],
  },
  // 250 (25/11/2026): CHƯA qua vòng duyệt nào, câu mở bài theo khuôn đã duyệt.
  "Noma 250": {
    dongMoBai: [
      "Taplo, ốp cửa, cản xe bạc trắng – Dùng ngay dung dịch phục hồi nhựa nhám Noma 250",
      "Dung dịch phục hồi nhựa nhám Noma 250 – trả lại màu đen nhám tự nhiên, không bóng dầu, tự làm tại nhà vài phút",
    ],
    trongTam: [
      "Điểm khác biệt: đen NHÁM tự nhiên, khô ráo, không phải lớp bóng dầu nhờn rít như xịt đa năng",
      "Có lớp phủ mỏng chống UV; hiệu quả khoảng 90 ngày tuỳ môi trường",
    ],
    tranh: [
      "Không dựng tình huống mua xe cũ, bán xe, chở khách; đi thẳng vào công năng",
      "Không lẫn với NOMA 230: 250 nhỏ giọt cho chi tiết nhựa nhám, 230 là xịt làm mới nhựa 450ml",
      "Không viết bóng loáng, không hứa vĩnh viễn, không viết 'chỉ 1 lần'",
    ],
    batBuoc: [
      { re: "nhựa nhám", msg: "chỉ dùng cho nhựa nhám, không dùng cho nhựa bóng, sơn, kính" },
    ],
  },
};

/** Khung bài (skeleton) dạng chữ, dùng cho dạng usp_bullet trong ad-formats.js. */
export function khungBai() {
  return CONG_THUC.buoc
    .map((b, i) => `${i + 1}. ${b.ten}:\n${b.luat.map((l) => `   ${l}`).join("\n")}`)
    .join("\n");
}

/** Khối luật chung (tiêu đề, mô tả, độ dài, giọng) để chèn vào system prompt. */
export function luatCongThuc() {
  return `📐 ${CONG_THUC.ten.toUpperCase()} (chủ dự án chốt qua 3 vòng duyệt, 24/09/2026)
- Tiêu đề: ${CONG_THUC.tieuDe}
- Mô tả: ${CONG_THUC.moTa}
- Độ dài: ${CONG_THUC.doDai}
${CONG_THUC.luatChung.map((l) => `- ${l}`).join("\n")}`;
}

/** Mục "TRỌNG TÂM NỘI DUNG" cho 1 sản phẩm; rỗng nếu SP chưa có hướng riêng. */
export function congThucSanPham(key) {
  const c = CONG_THUC_SAN_PHAM[key];
  if (!c) return "";
  const dong = [
    ...(c.dongMoBai || []).map((d) => `Dòng mở bài mẫu (chủ dự án viết): '${d}'`),
    ...(c.trongTam || []),
    ...(c.tranh || []).map((t) => `TRÁNH: ${t}`),
    ...(c.batBuoc || []).map((b) => `BẮT BUỘC CÓ (code sẽ kiểm, thiếu là bài bị trả lại): ${b.msg}`),
  ];
  return `\n🎯 TRỌNG TÂM NỘI DUNG (chủ dự án chốt — ưu tiên hơn thứ tự USP/pain point ở trên):
${dong.map((d) => `• ${d}`).join("\n")}`;
}
