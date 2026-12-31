// Catalog 5 sản phẩm Doscom - dùng cho prompt AI generate ad copy
// Đồng bộ với skill doscom-products

export const PRODUCTS = {
  "D1": {
    name: "Máy dò D1",
    brand: "DOSCOM",
    fullName: "Thiết bị dò D1 Doscom — dò thiết bị ghi âm, máy nghe lén, camera ẩn",
    priceRange: "2.500.000đ",
    category: "An ninh - bảo mật",
    source: "https://doscom.vn/product/thiet-bi-do-d1-do-thiet-bi-dinh-vi-nghe-len-camera-giau-kin (đối chiếu 2026-07-22)",
    // Số liệu lấy NGUYÊN từ trang bán. AI chỉ được dùng số trong danh sách này.
    // Bản cũ ghi "pin 8 tiếng" (thật: 12 giờ) và "quét từ trường" (trang không có).
    specs: [
      "Dải tần quét: 30 MHz – 1.5 GHz",
      "Tần số quét: 1500 lần/phút",
      "Dò được: GSM (2G/3G/4G/5G), GPS, WiFi",
      "Phạm vi dò: 0 – 30 cm",
      "Chế độ báo động: rung và chuông",
      "Pin 300 mAh – hoạt động 12 giờ liên tục",
      "Kích thước: 135 × 22 × 12 mm, nặng 66 g",
      "Màn hình LCD 1 inch, sạc Type-C",
      "Nhiệt độ hoạt động: -10 ~ 50°C",
    ],
    usps: [
      "Phát hiện máy nghe lén, định vị GPS, camera ẩn",
      "2 chế độ dò: sóng RF + đèn hồng ngoại tìm camera siêu nhỏ",
      "Quét 360 độ không bỏ sót",
      "Pin 300mAh dùng 12 giờ liên tục, nặng 66g bỏ túi được",
      "Dùng được ở khách sạn, homestay, xe hơi, văn phòng",
    ],
    painPoints: [
      "Sợ bị gắn thiết bị định vị GPS lén trên xe",
      "Doanh nhân lo bị nghe lén, rò rỉ thông tin trong phòng họp",
      "Lo lắng bị quay lén khi đi công tác, du lịch",
    ],
    targetAudience: "Doanh nhân, người hay công tác, du lịch, gia đình thành thị",
    tonePreferred: "Nghiêm túc, tạo cảm giác an toàn, không hù dọa thái quá",
    avoidWords: [
      "theo dõi vợ", "theo dõi chồng", "rình", "gián điệp",
      "bí mật cá nhân của người khác",
    ],
    fbPolicyNotes: "Không được ám chỉ xâm phạm quyền riêng tư người khác. Tập trung vào 'bảo vệ bản thân'.",
  },

  "DR1": {
    name: "Máy ghi âm DR1",
    brand: "DOSCOM",
    fullName: "Thiết bị ghi âm DR1 Doscom — bộ nhớ 16GB, lưu file đến 192 giờ",
    priceRange: "1.300.000đ",
    category: "Thiết bị ghi âm chuyên dụng",
    source: "https://doscom.vn/product/thiet-bi-ghi-am-dr1-doscom (đối chiếu 2026-07-22)",
    // Bản cũ ghi "16-32GB" (chỉ có 16GB) và "nhỏ như chiếc USB" (thật: 41g,
    // 77×22.6×13.3mm). Ví dụ mẫu trong prompt còn ghi "8g" và "280 giờ" — đều bịa.
    specs: [
      "Bộ nhớ 16GB — lưu file đến 192 giờ",
      "Ghi âm liên tục 30 giờ",
      "Pin 230 mAh, sạc Type-C",
      "Kích thước: 77 × 22.6 × 13.3 mm, nặng 41 g",
      "Định dạng MP3, WAV — bitrate 32/64/128/192/512 kbps",
      "Có loa ngoài, phát được nhạc MP3",
      "Kết nối OTG với điện thoại và máy tính",
    ],
    usps: [
      "Bộ nhớ 16GB lưu file đến 192 giờ, ghi liên tục 30 giờ",
      "Ghi âm chỉ trong 1 chạm",
      "Tự động kích hoạt theo giọng nói",
      "Lọc tạp âm, micro siêu nhạy",
      "Cắm OTG là lấy file, không cần cài app",
    ],
    painPoints: [
      "Cần lưu lại cuộc họp quan trọng",
      "Phóng viên, nhà báo cần tác nghiệp",
      "Sinh viên cần ghi lại bài giảng dài",
      "Ghi âm bằng điện thoại thì hết pin, hết bộ nhớ giữa chừng",
    ],
    targetAudience: "Nhà sáng tạo nội dung, nhà báo, phóng viên, học sinh, sinh viên; dùng cho họp, phỏng vấn, giảng dạy",
    tonePreferred: "Chuyên nghiệp, nhấn mạnh tính tiện dụng và bảo mật",
    avoidWords: [
      "ghi âm lén", "nghe lén", "rình",
    ],
    fbPolicyNotes: "Phải nêu mục đích hợp pháp (tác nghiệp, ghi nhớ). Không được ám chỉ ghi âm bí mật người khác.",
  },

  // NOMA là thương hiệu RIÊNG (NOMA Technologies LLC), không phải dòng sản phẩm của
  // Doscom → brand:"NOMA" để endpoint nạp thêm Brand Core v3 ở
  // functions/api/geo/_utils/noma-brandcore.js. Số liệu dưới đây do chủ dự án xác
  // nhận 2026-07-22 (bản cũ ghi sai: 200ml, 4-5 xe, "mưa axit", "không hạt mài").
  "Noma 911": {
    name: "Noma 911",
    brand: "NOMA",
    fullName: "Dung dịch tẩy ố kính Noma 911",
    priceRange: "219.000đ / chai 100ml (1 chai không kèm quà); gói 911+686 (vệ sinh & dưỡng ghế da) 418.000đ, 911+922 458.000đ, 2 chai 438.000đ — mọi gói từ 2 chai tặng 1 chai NOMA 230 làm mới nhựa xe (luật quà 19/12/2026)",
    category: "Chăm sóc ô tô",
    // Hàng tiêu dùng → KHÔNG có bảo hành. null = bỏ hẳn dòng cam kết bảo hành,
    // khác với để trống (undefined) là dùng chính sách bảo hành mặc định của Doscom.
    guarantee: null,
    usps: [
      "Tẩy ố kính do cặn canxi trong nước mưa và màng dầu bám lâu ngày",
      "Công thức đậm đặc có hạt mài siêu nhỏ — đánh bật cặn bám mà không gây xước kính",
      "An toàn với viền cao su, không ăn mòn",
      "1 chai 100ml dùng được cho 2-3 xe",
    ],
    painPoints: [
      "Nước mưa chứa cặn canxi — rửa xe không kỹ là cặn trắng bám chặt trên kính",
      "Cặn bám lâu ngày làm mờ kính, giảm tầm nhìn khi trời mưa, trời tối",
      "Dùng nước lau kính mà không vệ sinh kỹ lại sẽ để lại màng dầu, gây lóa khi chạy đêm",
      "Rửa xe thông thường và nước lau kính không xử lý được lớp cặn này",
      "Mang ra gara thì tốn tiền, mà vài tháng lại phải đi lần nữa",
    ],
    // Quy trình CHÍNH THỨC (đồng bộ functions/api/geo/_utils/noma-sku-specs.js).
    // Có sẵn để AI khỏi tự bịa thao tác khi viết dạng bài "hướng dẫn dùng".
    usage: [
      "Lắc đều chai",
      "Bóp dung dịch lên bề mặt kính",
      "Chà bằng pad theo chuyển động tròn",
      "Đợi 1-2 phút",
      "Rửa lại bằng nước sạch và lau khô",
    ],
    targetAudience: "Chủ xe ô tô tự chăm xe tại nhà, nam 25-45 thành thị; thêm tệp chủ gara/tiệm rửa xe",
    tonePreferred: "Giọng 'người anh biết xe' — thẳng thắn, minh bạch, dám nói cả giới hạn sản phẩm, thực dụng, gần gũi",
    // Lấy từ danh sách cấm của Brand Core NOMA v3 (mục ⛔ TỪ / CLAIM CẤM).
    avoidWords: [
      "rẻ", "siêu rẻ", "hàng xịn", "số 1", "tốt nhất", "đỉnh", "vượt trội", "đột phá",
      "100%", "tuyệt đối", "hoàn toàn", "xoá hoàn toàn",
      "Made in USA", "chính hãng Mỹ", "công nghệ Mỹ", "sản xuất tại Mỹ", "nhập khẩu từ Mỹ",
    ],
    fbPolicyNotes: "Tránh khẳng định tuyệt đối ('tẩy sạch 100%') — dùng 'hiệu quả lên đến', 'thấy rõ ngay lần đầu'. Nói 'ố do cặn canxi', KHÔNG nói 'mưa axit'. Tuân thủ Brand Core NOMA v3 kèm bên dưới.",
  },

  // ── Ba SKU Noma có landing riêng (thêm 06/08/2026) ─────────────────────────
  // NGUỒN: công dụng + HDSD + thời gian lấy NGUYÊN từ functions/api/geo/_utils/
  // noma-sku-specs.js (tài liệu 17 SKU — nguồn duy nhất theo Brand Core v3);
  // giá + combo lấy từ PRICING trong <landing>/functions/api/order.js; painPoints
  // và usps diễn lại theo đúng nội dung landing đang chạy. KHÔNG thêm số nào
  // ngoài các nguồn đó — luật "không bịa số liệu" ở openspec/config.yaml.

  "Noma 680": {
    name: "Noma 680",
    brand: "NOMA",
    fullName: "Bọt tuyết vệ sinh đa năng Noma 680 — chai 650ml, có bàn chải trên nắp",
    priceRange: "99.000đ / chai 650ml (1 chai không kèm quà); 2 chai 198.000đ, gói 680+130 278.000đ, 680+911 318.000đ, 680+922 338.000đ — mỗi gói từ 2 chai tặng 1 chai NOMA 230 làm mới nhựa xe",
    category: "Chăm sóc ô tô — vệ sinh nội thất & ngoại thất",
    source: "noma-sku-specs.js mã 680 + PRICING landing noma680 (đối chiếu 2026-08-06)",
    guarantee: null,
    usps: [
      "Một chai dùng cho nhiều bề mặt: nhựa nội thất, nỉ, thảm sàn, kính, la-zăng, ốp nhựa ngoại thất",
      "Dạng bọt tuyết bám được cả trên bề mặt dựng đứng nên có thời gian phá vết bẩn",
      "Bàn chải tích hợp ngay trên nắp — chà được khe hốc gió, chân ghế mà không cần mua thêm",
      "Chờ 60-90 giây là bọt tự phá liên kết bẩn, không phải chà mạnh",
      "Chai 650ml đủ nhiều lượt vệ sinh toàn xe",
    ],
    painPoints: [
      "Mỗi bề mặt một loại hoá chất riêng — mua đủ bộ thì tốn, dùng không hết thì để mốc góc nhà",
      "Ngại bắt đầu vì phải nhớ mỗi chai một cách dùng khác nhau",
      "Vết bẩn ở khe hốc gió, chân ghế, kẽ nhựa mà khăn không luồn vào được",
    ],
    usage: [
      "Lắc kỹ trước khi dùng",
      "Xịt đều lên bề mặt bẩn, cách 10-15cm",
      "Chờ 60-90 giây cho bọt phá vỡ liên kết bẩn",
      "Dùng bàn chải trên nắp chà nhẹ vết cứng đầu",
      "Lau sạch bọt bằng khăn",
      "Vết cứng đầu: lặp lại 1-2 lần",
    ],
    effectDuration: "Làm sạch tức thì sau 60-90 giây; bề mặt sạch 2-4 tuần",
    targetAudience: "Chủ xe tự chăm xe tại nhà, người mới bắt đầu chưa muốn sắm cả bộ hoá chất",
    tonePreferred: "Giọng 'người anh biết xe' — thẳng thắn, thực dụng, nói cả giới hạn sản phẩm",
    avoidWords: [
      "rẻ", "siêu rẻ", "hàng xịn", "số 1", "tốt nhất", "đỉnh", "vượt trội", "đột phá",
      "100%", "tuyệt đối", "hoàn toàn",
      "Made in USA", "chính hãng Mỹ", "công nghệ Mỹ", "sản xuất tại Mỹ", "nhập khẩu từ Mỹ",
    ],
    fbPolicyNotes: "KHÔNG hứa 'sạch mọi vết bẩn'. Nói rõ vết cứng đầu có thể phải lặp lại 1-2 lần. Tuân thủ Brand Core NOMA v3.",
  },

  "Noma 350": {
    name: "Noma 350",
    brand: "NOMA",
    fullName: "Dung dịch vệ sinh phanh đĩa Noma 350 — dạng xịt áp suất cao, không chứa clo",
    priceRange: "119.000đ / chai (1 chai không kèm quà); 2 chai 238.000đ, gói 350+911 338.000đ, 350+922 358.000đ — mỗi gói từ 2 chai tặng 1 chai NOMA 230 làm mới nhựa xe",
    category: "Chăm sóc ô tô — vệ sinh hệ thống phanh",
    source: "noma-sku-specs.js mã 350 + PRICING landing noma350 (đối chiếu 2026-08-22)",
    guarantee: null,
    usps: [
      "Xịt thẳng qua khe vành, không phải kích xe hay tháo bánh",
      "Áp suất cao đẩy sạch khe hẹp giữa má phanh và đĩa — chỗ khăn và bàn chải không vào được",
      "Bay hơi trong 30-60 giây, không cần lau lại, không cần rửa nước",
      "Công thức không chứa clo — theo nhà sản xuất, an toàn với cao su, nhựa và cảm biến quanh cụm phanh",
      "Làm tại sân nhà trong khoảng mười phút, không cần dụng cụ gì thêm",
    ],
    painPoints: [
      "Phanh kêu rít mỗi lần đạp, rửa xe xong vẫn kêu",
      "Bụi phanh bám trên đĩa, cùm phanh và mặt trong vành, xe càng chạy càng dày",
      "Vòi nước chỉ xịt được mặt ngoài vành, không đẩy được bụi trong khe",
      "Bụi kim loại gặp nước giữ ẩm qua đêm là sáng ra đĩa có lớp rỉ mỏng",
      "Dùng nhầm dung dịch có dầu để lại màng trơn ngay trên bề mặt ma sát",
    ],
    usage: [
      "Xác định khu vực (đĩa phanh, cụm phanh, chi tiết bám bụi/dầu)",
      "Đảm bảo bề mặt đã nguội, không xịt gần nguồn lửa",
      "Lắc bình trước khi dùng",
      "Xoay vô-lăng để lộ đĩa phanh, xịt trực tiếp cách 10-15cm",
      "Chờ 30-60 giây cho dung dịch tự bay hơi",
      "Bẩn nặng: lặp lại 1-2 lần",
    ],
    effectDuration: "Làm sạch tức thì, tự bay hơi",
    targetAudience: "Chủ xe ô tô tự chăm xe tại nhà, người bị phanh kêu rít sau khi rửa xe",
    tonePreferred: "Giọng 'người anh biết xe' — nêu vấn đề rồi giới thiệu Noma 350 ngay câu sau; không hù dọa, không giảng dài",
    // Hai cảnh báo an toàn trước chỉ nằm ở fbPolicyNotes và AI bỏ qua ở cả 2 bài
    // (24/09/2026) → đưa vào limits để prompt in thành mục BẮT BUỘC.
    limits: [
      "Chỉ xịt khi đĩa phanh đã NGUỘI, tránh xa nguồn lửa — bài nào cũng phải có câu này",
      "Không sửa được lỗi cơ khí của phanh",
    ],
    avoidWords: [
      "rẻ", "siêu rẻ", "số 1", "tốt nhất", "đỉnh", "vượt trội", "đột phá",
      "100%", "tuyệt đối", "hoàn toàn",
      "Made in USA", "chính hãng Mỹ", "công nghệ Mỹ", "sản xuất tại Mỹ", "nhập khẩu từ Mỹ",
    ],
    fbPolicyNotes: "Đây là hoá chất bình xịt — nhắc bề mặt phải nguội, tránh nguồn lửa. KHÔNG khẳng định 'hết kêu phanh vĩnh viễn' hay sửa được lỗi cơ khí. Câu an toàn với cao su/nhựa/cảm biến phải ghi rõ 'theo nhà sản xuất'.",
  },

  "Noma 230": {
    name: "Noma 230",
    brand: "NOMA",
    fullName: "Xịt dưỡng & đánh bóng nhựa nhám Noma 230 — chai 450ml",
    priceRange: "99.000đ / chai 450ml (1 chai không kèm quà) — giá gói cộng thẳng giá lẻ, ưu đãi nằm ở quà: 2 chai 198.000đ, gói ghép 230+350 218.000đ, 230+110 268.000đ, 230+130 278.000đ, 230+120 248.000đ — mỗi gói từ 2 chai tặng 1 chai NOMA 230 làm mới nhựa xe",
    category: "Chăm sóc ô tô — phục hồi nhựa nhám nội & ngoại thất",
    source: "noma-sku-specs.js mã 230 + PRICING landing noma230 (đối chiếu 2026-09-11)",
    guarantee: null,
    usps: [
      "Bù lại lớp dầu đã mất trong nhựa — thứ quyết định màu, chứ không chỉ rửa sạch bụi",
      "Một lần xịt, một lần lau; không cần máy đánh bóng, không phải tháo chi tiết",
      "Dùng được cho mọi mảng nhựa nhám trong và ngoài xe: cản trước/sau, ốp hông, viền cửa, ốp gương, taplo",
      "Taplo thì xịt lên khăn rồi lau, tránh dung dịch bắn vào kính",
      "Chống bạc màu và bảo vệ bề mặt sau khi phục hồi",
    ],
    painPoints: [
      "Xe mới chạy hai năm mà yếm, cản đã bạc trắng như xe cũ mười năm",
      "Rửa sạch rồi nhìn vẫn cũ — vì bụi nằm dưới đáy rãnh nhựa nhám, vòi nước không với tới",
      "Nắng rút hết dầu giữ dẻo và giữ màu trong nhựa, để lại bề mặt khô xốp",
      "Hoá chất tẩy rửa mạnh cuốn nốt phần dầu còn lại, càng rửa kỹ nhựa càng bạc nhanh",
      "Bạc rồi thì không tự hồi — không có cách nào rửa cho đen trở lại",
    ],
    usage: [
      "Làm sạch bụi và lau khô bề mặt nhựa (bề mặt PHẢI khô hẳn trước khi xịt)",
      "Lắc kỹ bình trước khi dùng",
      "Xịt cách bề mặt 20-25cm, lượng vừa đủ",
      "Dùng khăn sạch lau và dàn đều",
      "Vùng bẩn/bạc màu: lau kỹ hơn với lực vừa phải",
      "Để khô tự nhiên",
    ],
    effectDuration: "60-90 ngày (đỗ có mái che), 45-60 ngày (đỗ nắng), 30-45 ngày (khắc nghiệt)",
    targetAudience: "Chủ xe ô tô và xe máy có mảng nhựa nhám bạc màu, tự chăm xe tại nhà",
    tonePreferred: "Giọng 'người anh biết xe' — nêu vấn đề nhựa bạc rồi đưa Noma 230 ngay, không giảng giải khô khan",
    limits: [
      "Mức độ phục hồi tuỳ tình trạng nhựa lúc bắt đầu — bài nào cũng phải có câu này",
    ],
    avoidWords: [
      "rẻ", "siêu rẻ", "số 1", "tốt nhất", "đỉnh", "vượt trội", "đột phá",
      "100%", "tuyệt đối", "hoàn toàn", "như mới 100%",
      "Made in USA", "chính hãng Mỹ", "công nghệ Mỹ", "sản xuất tại Mỹ", "nhập khẩu từ Mỹ",
    ],
    fbPolicyNotes: "Ảnh trước/sau phải kèm câu 'mức độ phục hồi tuỳ tình trạng nhựa lúc bắt đầu' như trên landing. Nêu thời gian hiệu lực theo điều kiện đỗ xe, KHÔNG hứa vĩnh viễn.",
  },

  // Thêm 15/08/2026 cùng lúc landing noma120.asia lên sóng. Mọi con số dưới đây lấy
  // NGUYÊN từ landing đang chạy (public/index.html repo noma120-landing), không suy diễn.
  "Noma 120": {
    name: "Noma 120",
    brand: "NOMA",
    fullName: "Dung dịch vệ sinh súc rửa kim phun & buồng đốt Noma 120 — chai 300ml",
    priceRange: "189.000đ / chai 300ml (1 chai không kèm quà) — combo cộng thẳng giá lẻ, không giảm giá: 2 chai 378.000đ, gói 120+350 348.000đ, 120+130 368.000đ; ưu đãi là mỗi gói từ 2 chai tặng 1 chai NOMA 230 làm mới nhựa xe trị giá 199.000đ",
    category: "Chăm sóc ô tô & xe máy — vệ sinh hệ thống nhiên liệu",
    source: "noma-sku-specs.js mã 120 + PRICING landing noma120 (đối chiếu 2026-08-15)",
    guarantee: null,
    usps: [
      "Đổ thẳng vào bình xăng rồi chạy hết bình — không tháo một con ốc nào, không phải gửi xe",
      "Hoạt chất PEA đi cùng xăng tới đúng đầu kim phun và buồng đốt, chỗ mà súc rửa bên ngoài không với tới",
      "Giảm tới 90% cặn carbon và tiết kiệm tới 7% nhiên liệu (số trên landing, luôn dùng chữ 'tới')",
      "Thấy rõ sau 1-2 bình xăng, không phải chờ hàng tháng",
      "Một chai 300ml đủ một lần súc rửa cho ô tô, hoặc sáu lượt cho xe máy",
    ],
    painPoints: [
      "Xe ì, đạp ga không bốc như trước dù máy chưa hỏng gì",
      "Hao xăng dần lên mà không rõ lý do",
      "Giật cục, rung lúc tăng ga",
      "Cặn carbon đóng dày làm tia phun tõe lệch thành giọt — xăng vào nhiều hơn mà cháy được ít hơn",
      "Muội bám đỉnh piston và tán xu-páp giữ nhiệt, làm hoà khí cháy sớm, máy rung và nổ có tiếng lạ",
    ],
    usage: [
      "Dùng khi vừa đổ đầy bình xăng",
      "Lắc nhẹ chai, gắn vòi rót",
      "Rót toàn bộ 1 chai 300ml vào bình xăng",
      "Đóng nắp bình, lau sạch nếu rớt ra ngoài",
      "Chạy hết bình xăng để dung dịch đi qua hệ thống nhiên liệu",
      "Theo dõi sau 1-2 bình; ô tô dùng lại mỗi 10.000km, xe máy mỗi 2.000-3.000km",
    ],
    effectDuration: "Rõ sau 1-2 bình xăng; dùng lại mỗi 10.000km (ô tô) hoặc 2.000-3.000km (xe máy)",
    targetAudience: "Chủ ô tô và xe máy CHẠY XĂNG, xe đã đi nhiều thấy ì máy hoặc hao xăng",
    // Bản cũ "giải thích cơ chế trước rồi mới bán" → chủ dự án chê bài lê thê, mùi AI (24/09/2026).
    tonePreferred: "Nói ngay tính năng đặc biệt: súc rửa kim phun và buồng đốt từ bên trong, không tháo máy. Cơ chế cặn carbon chỉ 1 câu ngắn",
    avoidWords: [
      "rẻ", "siêu rẻ", "số 1", "tốt nhất", "đỉnh", "vượt trội", "đột phá",
      "100%", "tuyệt đối", "hoàn toàn", "như mới 100%",
      "Made in USA", "chính hãng Mỹ", "công nghệ Mỹ", "sản xuất tại Mỹ", "nhập khẩu từ Mỹ",
    ],
    // Cảnh báo nhiên liệu là điều kiện dùng được hay không, KHÔNG phải chi tiết phụ:
    // đổ nhầm vào xe máy dầu là khách mất tiền mà không được gì, và là nguồn khiếu nại.
    fbPolicyNotes:
      "BẮT BUỘC nêu 'chỉ dùng cho xe chạy xăng' trong mọi bài — NOMA 120 là phụ gia cho động cơ xăng, " +
      "không đổ vào ô tô/xe máy chạy dầu (diesel). Hai con số 90% cặn carbon và 7% tiết kiệm xăng phải " +
      "giữ chữ 'tới', không viết thành cam kết. Không hứa chữa được lỗi cơ khí.",
  },

  // ── Ba SKU Noma landing mới (thêm 29/08/2026) ──────────────────────────────
  // NGUỒN: công dụng + HDSD + thời gian lấy NGUYÊN từ noma-sku-specs.js (tài liệu 17
  // SKU); giá + quà lấy từ PRICING trong <landing>/functions/api/order.js; usps và
  // painPoints diễn lại theo đúng nội dung landing đang chạy. KHÔNG thêm số nào ngoài
  // ba nguồn đó — luật "không bịa số liệu" ở openspec/config.yaml.

  "Noma 880": {
    name: "Noma 880",
    brand: "NOMA",
    fullName: "Dung dịch phủ tinh thể bảo vệ sơn xe Noma 880 — hộp 50ml kèm pad chà",
    priceRange: "390.000đ / hộp 50ml (1 hộp không kèm quà) — combo cộng thẳng giá lẻ: 2 hộp 780.000đ tặng 1 chai NOMA 230 làm mới nhựa xe trị giá 199.000đ",
    category: "Chăm sóc ô tô — bảo vệ sơn (phủ tinh thể)",
    source: "noma-sku-specs.js mã 880 + PRICING landing noma880 (đối chiếu 2026-08-29)",
    guarantee: null,
    usps: [
      "Phủ lên sơn gốc một lớp tinh thể cứng — thứ hứng nắng, hứng nước và hứng bụi là lớp phủ chứ không còn là nước sơn của xe",
      "Bề mặt kỵ nước: giọt nước co tròn và lăn đi kéo theo bụi, ít đọng thành vệt ố cặn khoáng",
      "Lấp vào vết xước, vết trầy nhẹ trên bề mặt nên vết xước mờ đi — sơn bóng, đều màu trở lại",
      "Thành phần theo chuẩn chăm sóc xe chuyên nghiệp: nhựa silicone hữu cơ 95-98%, isopropyl titanate 1-2%, perfluorodecyltriethoxysilane 1-3% — không phải xi đánh bóng dạng sáp",
      "Hộp có sẵn pad chà chuyên dụng, tự làm tại nhà, không cần máy đánh bóng hay phòng kín",
      "Một hộp 50ml dùng được 2-3 lần cho toàn xe",
    ],
    painPoints: [
      "Xe dùng một thời gian là sơn có vết xước, vết trầy nhẹ — nhìn rõ nhất lúc ra nắng",
      "Xe bị xước, trầy nhìn xấu, mất thẩm mỹ",
      "Sơn bị tia UV và bụi mài nhám dần nên màu trông bạc và phẳng lì, mất độ sâu",
      "Nước mưa bám thành giọt, phơi nắng bay hơi để lại cặn khoáng — vệt ố lâu ngày ăn vào lớp sơn bóng",
      "Phủ ceramic ngoài tiệm tính bằng tiền triệu và mất cả ngày gửi xe nên cứ hoãn mãi",
    ],
    // Bốn bước lấy NGUYÊN văn tài liệu 17 SKU — chi tiết riêng của landing (vùng
    // 30x30cm, giữ xe khô ráo trong 12 giờ đó) nằm ở `limits` bên dưới.
    usage: [
      "Rửa sạch xe, xử lý vết bẩn trên sơn và lau khô hẳn",
      "Nhỏ lượng NOMA 880 vừa đủ lên miếng bọt biển phủ chuyên dụng",
      "Phủ từng khu vực nhỏ, thao tác ngang rồi dọc để lớp phủ dàn đều",
      "Để bề mặt ổn định trong 12 GIỜ (1 chai 50ml dùng 2-3 lần cho toàn xe)",
    ],
    effectDuration: "Cần để bề mặt ổn định 12 giờ sau khi phủ",
    // Điều kiện dùng KHÔNG phải chi tiết phụ: phủ sai điều kiện là lớp phủ khô thành
    // vệt loang ngay trên chỗ dễ nhìn nhất của xe, và đó là khiếu nại thật.
    limits: [
      "KHÔNG phủ khi sơn còn bẩn hoặc còn ướt (khoá vết bẩn lại bên dưới lớp phủ)",
      "KHÔNG phủ lúc nắng gắt / bề mặt nóng (dung dịch se lại trước khi kịp dàn đều)",
      "KHÔNG phủ khi sắp mưa hoặc phải chạy xe ngay — chưa đủ 12 giờ mà gặp nước là phải làm lại",
      "Chỉ xử lý vết xước, vết trầy NHẸ trên bề mặt sơn; KHÔNG xử lý được xước sâu tới lớp màu",
      "Chỉ dùng cho bề mặt SƠN BÓNG của thân vỏ. Nhựa nhám là việc của NOMA 250, ron cao su là việc của NOMA 130",
      "Landing hướng dẫn phủ từng vùng 30x30cm và không đổ nhiều cho nhanh — dư dung dịch chỉ làm lớp phủ loang",
    ],
    targetAudience: "Chủ ô tô tự chăm xe tại nhà đã quen các bước chăm xe cơ bản, người ngại chi tiền triệu phủ ceramic ngoài tiệm; thêm tệp gara/tiệm chăm xe",
    tonePreferred: "Giọng 'người anh biết xe' — giải thích cơ chế trước rồi mới bán, nói thẳng cả giới hạn và điều kiện dùng",
    avoidWords: [
      "rẻ", "siêu rẻ", "hàng xịn", "số 1", "tốt nhất", "đỉnh", "vượt trội", "đột phá",
      "100%", "tuyệt đối", "hoàn toàn", "xoá hoàn toàn", "như mới 100%",
      "Made in USA", "chính hãng Mỹ", "công nghệ Mỹ", "sản xuất tại Mỹ", "nhập khẩu từ Mỹ",
    ],
    fbPolicyNotes:
      "BẮT BUỘC nêu phải chờ 12 giờ khô ráo sau khi phủ — bỏ qua là khách làm hỏng và khiếu nại. " +
      "Được nói xoá vết xước/trầy NHẸ trên bề mặt (chủ dự án chốt 24/09/2026), KHÔNG hứa xử lý xước sâu tới lớp màu; không gọi là 'phủ ceramic 9H' hay so sánh " +
      "với gói phủ ở tiệm bằng con số. Không khẳng định độ bền theo tháng vì tài liệu hãng không nêu.",
  },

  "Noma 998": {
    name: "Noma 998",
    brand: "NOMA",
    fullName: "Dung dịch vá và bơm lốp khẩn cấp Noma 998 — chai 500ml, dùng cho lốp không săm",
    priceRange: "119.000đ / chai 500ml (1 chai không kèm quà) — combo cộng thẳng giá lẻ (2 chai 238.000đ, 3 chai 357.000đ, 4 chai 476.000đ); ưu đãi là quà: mọi gói từ 2 chai tặng 1 chai NOMA 230 làm mới nhựa xe",
    category: "Chăm sóc ô tô & xe máy — cứu hộ khẩn cấp",
    source: "noma-sku-specs.js mã 998 + PRICING landing noma998 (đối chiếu 2026-08-29)",
    guarantee: null,
    usps: [
      "Vá và bơm trong cùng một lần xịt: hạt latex trám kín vết thủng, khí đẩy trong chai làm lốp căng trở lại",
      "Không tháo bánh, không kích xe, không cần dụng cụ gì ngoài chính cái chai",
      "Khoảng năm phút là đi tiếp được, không phải chờ cứu hộ",
      "Người chưa từng thay lốp bao giờ vẫn tự xử lý được theo hướng dẫn trên chai",
      "Một chai 500ml nằm gọn trong cốp ô tô hay cốp xe tay ga, không cần bảo dưỡng, không cần sạc",
      "Có bảng dữ liệu an toàn hoá chất (MSDS)",
    ],
    painPoints: [
      "Xì lốp ban đêm, tiệm sửa xe đóng cửa hết",
      "Xì lốp trên cao tốc — dừng ở làn khẩn cấp là tình huống nguy hiểm thật sự",
      "Đường vắng, sóng yếu, xe cứu hộ cách hàng chục cây số mà phí kéo xe lại cao",
      "Có lốp dự phòng trong cốp cũng vô ích nếu chưa từng kích xe và tháo bánh bao giờ",
      "Bánh ô tô nặng, ốc siết chặt — biết cách vẫn có thể không đủ sức làm một mình",
      "Xe máy không mang theo bánh dự phòng nào cả, lốp xẹp là dắt bộ tới khi gặp tiệm vá",
    ],
    // Bảy bước lấy NGUYÊN văn tài liệu 17 SKU. Nhắc "để nguyên cái đinh" (sai lầm hay
    // gặp nhất theo landing) nằm ở `limits`, không chèn vào giữa các bước chuẩn.
    usage: [
      "Dừng xe an toàn, kiểm tra lỗ thủng ≤6mm trên mặt lốp",
      "Xoay bánh để lỗ thủng hướng xuống dưới",
      "Xả hết hơi còn lại trong lốp",
      "Lắc kỹ chai",
      "Kết nối vòi chai vào van lốp",
      "Bấm xịt toàn bộ dung dịch vào lốp",
      "Chạy 10-15 km/h để dung dịch phân bố đều",
    ],
    effectDuration: "GIẢI PHÁP TẠM THỜI — phải tới tiệm vá lốp chuyên nghiệp sau đó",
    limits: [
      "Chỉ dùng cho LỐP KHÔNG SĂM (tubeless)",
      "Lỗ thủng phải nằm trên MẶT LỐP (phần tiếp xúc mặt đường) và không quá 6mm, do đinh hoặc vật nhọn",
      "KHÔNG dùng khi thủng ở thành lốp, khi lốp rách, khi vành cong/biến dạng, hoặc khi lốp đã bung khỏi vành",
      "Một chai chỉ đủ cho MỘT lốp — bốn bánh là bốn chai",
      "ĐỂ NGUYÊN cái đinh trong lốp trước khi xịt — rút ra là lỗ mở rộng thêm và hơi thoát nhanh hơn (sai lầm hay gặp nhất)",
      "Sau khi xịt phải chạy chậm 10-15 km/h; landing nhắc kiểm tra lại áp suất sau 2km đầu",
    ],
    targetAudience: "Chủ ô tô, xe máy và xe điện dùng lốp không săm; người hay chạy đêm, chạy cao tốc hoặc đường vắng; người không biết/không đủ sức tự thay lốp",
    tonePreferred: "Giọng bình tĩnh xử lý tình huống — mô tả đúng cảnh kẹt giữa đường rồi đưa cách xử lý, KHÔNG hù dọa tai nạn",
    avoidWords: [
      "rẻ", "siêu rẻ", "số 1", "tốt nhất", "đỉnh", "vượt trội", "đột phá",
      "100%", "tuyệt đối", "hoàn toàn", "vá vĩnh viễn", "thay thế tiệm vá",
      "Made in USA", "chính hãng Mỹ", "công nghệ Mỹ", "sản xuất tại Mỹ", "nhập khẩu từ Mỹ",
    ],
    fbPolicyNotes:
      "BẮT BUỘC nói rõ đây là GIẢI PHÁP TẠM THỜI, sau đó vẫn phải tới tiệm vá lốp — hứa 'vá vĩnh viễn' " +
      "là sai sự thật và là rủi ro an toàn. Phải nêu điều kiện dùng được (lốp không săm, lỗ ≤6mm trên mặt lốp). " +
      "KHÔNG dựng nội dung hù dọa tai nạn/thương tật để bán hàng.",
  },

  "Noma 130": {
    name: "Noma 130",
    brand: "NOMA",
    fullName: "Dung dịch bôi trơn kính và làm mềm ron cao su Noma 130 — dầu silicone tinh khiết",
    priceRange: "179.000đ / chai (1 chai không kèm quà) — giá gói cộng thẳng giá lẻ, ưu đãi nằm ở quà: 2 chai 358.000đ, gói ghép 130+680 278.000đ, 130+350 298.000đ, 130+110 348.000đ, 130+120 328.000đ — mỗi gói từ 2 chai tặng 1 chai NOMA 230 làm mới nhựa xe",
    category: "Chăm sóc ô tô — dưỡng cao su, gioăng và khe kính",
    source: "noma-sku-specs.js mã 130 + PRICING landing noma130 (đối chiếu 2026-09-11)",
    guarantee: null,
    usps: [
      "Dầu silicone phân tử nhỏ, thấm VÀO TRONG cao su bù lại phần dầu tự nhiên đã bay hơi — không chỉ phủ bóng bên ngoài",
      "Tạo màng trơn ở khe dẫn hướng kính: kính lên xuống êm, giảm tải cho mô-tơ nâng kính",
      "Lớp màng kỵ nước giúp gioăng chống thấm và hạn chế dính cứng khi trời lạnh",
      "Không pha dung môi bay hơi nhanh nên dầu nằm lại trong cao su — theo hãng, hiệu quả gấp 2-3 lần dầu bôi ron thông thường",
      "Một chai cho mọi loại ron: ron cửa, ron kính, ron cốp, ron nóc, ron cabin",
      "Xịt lớp mỏng rồi lau lại thì bề mặt khô ráo, không dính nhớp và không hút bụi",
    ],
    painPoints: [
      "Kính lên xuống rít, đi chậm dần, có lúc khựng lại giữa chừng rồi mới bò tiếp",
      "Ma sát tăng làm mô-tơ nâng kính phải gồng mỗi lần bấm — thay mô-tơ thì tốn kém",
      "Ron cửa khô cứng, co ngót, nứt chân chim",
      "Đi mưa nước rịn vào cabin vì ron không còn ép khít vào khung cửa, lâu ngày ẩm mốc thảm sàn",
      "Cửa đóng kêu cạch, đóng nhẹ thì không khít mà đóng mạnh thì kêu",
      "Mùa lạnh miền Bắc, ẩm đọng trên gioăng khô có thể đóng băng làm cửa kẹt cứng",
    ],
    usage: [
      "Xác định khu vực xử lý (ron cửa/cốp/kính, cao su, nhựa, rãnh trượt)",
      "Làm sạch bụi và lau khô bề mặt",
      "Lắc kỹ bình, gắn vòi dẫn nếu xịt khe hẹp",
      "Xịt lớp mỏng đều, cách 10-15cm",
      "Chờ 2-3 phút cho thẩm thấu",
      "Lau lại bằng khăn sạch",
      "Để khô tự nhiên",
    ],
    effectDuration: "Ron mềm ngay sau 2-3 phút; theo landing hiệu quả duy trì 3-6 tháng",
    limits: [
      "Ron đã NỨT chân chim là quá giai đoạn dưỡng lại được",
      "Không sửa được mô-tơ nâng kính hay hỏng hóc cơ khí",
    ],
    targetAudience: "Chủ ô tô tự chăm xe tại nhà, xe đã dùng vài năm bắt đầu rít kính / kêu cửa / rịn nước; đặc biệt xe ở miền Bắc mùa lạnh",
    tonePreferred: "Giọng 'người anh biết xe' — chỉ ra triệu chứng quen thuộc rồi đưa giải pháp Noma 130 ngay câu sau",
    avoidWords: [
      "rẻ", "siêu rẻ", "số 1", "tốt nhất", "đỉnh", "vượt trội", "đột phá",
      "100%", "tuyệt đối", "hoàn toàn", "như mới 100%",
      "Made in USA", "chính hãng Mỹ", "công nghệ Mỹ", "sản xuất tại Mỹ", "nhập khẩu từ Mỹ",
    ],
    fbPolicyNotes:
      "Ron đã NỨT chân chim là quá giai đoạn dưỡng lại được — không hứa phục hồi ron đã nứt. " +
      "Con số 3-6 tháng và 'gấp 2-3 lần dầu thông thường' phải ghi theo hãng, không viết thành cam kết. " +
      "Không hứa sửa được mô-tơ nâng kính hay lỗi cơ khí.",
  },

  // ── Hai SKU landing tháng 10 (thêm 22/10/2026) ─────────────────────────────
  // NGUỒN: công dụng + HDSD lấy từ noma-sku-specs.js (mã 922, 686); giá + quà lấy từ
  // PRICING trong noma922-landing / noma686-landing (functions/api/order.js); cảnh báo,
  // thành phần, chỗ được/không được dùng lấy NGUYÊN từ landing đang chạy (n922d, n686d).

  "Noma 922": {
    name: "Noma 922",
    brand: "NOMA",
    fullName: "Dung dịch phủ nano kính ô tô Noma 922 — chai 100ml có pad chà gắn sẵn",
    priceRange: "239.000đ / chai (giá mới từ 14/12/2026; 1 chai không kèm quà) — combo NOMA 911 tẩy ố kính + NOMA 922 458.000đ hoặc combo NOMA 922 + NOMA 686 vệ sinh & dưỡng ghế da 438.000đ, cả hai tặng 1 chai NOMA 230 làm mới nhựa xe",
    category: "Chăm sóc ô tô — kính (phủ nano chống bám nước)",
    source: "noma-sku-specs.js mã 922 + PRICING + nội dung landing noma922 n922d (đối chiếu 2026-10-22)",
    guarantee: null,
    usps: [
      "Tạo lớp phủ nano trong suốt trên mặt ngoài kính: nước mưa co lại thành giọt và trôi nhanh khi xe chạy (hiệu ứng lá sen)",
      "Đỡ phụ thuộc gạt mưa — nước tự trôi nên gạt mưa không phải chạy liên tục, lớp phủ còn giảm ma sát khi gạt",
      "Hạn chế bám bụi, cặn nước và màng dầu nên kính sạch lâu hơn, lau rửa nhanh hơn",
      "Hiệu quả 2-5 tháng một lần phủ, tuỳ điều kiện sử dụng",
      "Pad chà gắn sẵn trên chai, tự phủ tại nhà, không cần mua thêm mút hay máy",
      "Chai 100ml phủ được kính lái 6-8 lần, hoặc toàn bộ kính ô tô 2-3 lần",
      "Trong suốt sau khi khô, không để lại vệt mờ nếu lau sạch phần dư",
    ],
    painPoints: [
      "Trời mưa nước không trôi mà loang thành màng trên kính lái, nhìn đường như qua tấm kính mờ",
      "Mưa to, gạt mưa chạy tốc độ cao nhất mà kính vẫn không rõ",
      "Lái đêm dưới mưa, nước đọng làm ánh đèn xe ngược chiều loe thành vệt sáng, phải căng mắt",
      "Chạy cao tốc, đường dài gặp mưa là lúc khó quan sát nhất",
      "Mưa tạnh để lại đốm cặn nước trên kính, rửa xe vài hôm lại như cũ",
    ],
    usage: [
      "Làm sạch kính, tẩy ố và lớp nano cũ (dùng NOMA 911), lau thật khô",
      "Kiểm tra quanh chỗ làm không có lửa, nguồn nhiệt; mở cửa xe cho thoáng rồi lắc kỹ chai",
      "Bóp lượng vừa đủ trực tiếp lên kính",
      "Chà bằng pad trên đầu chai theo vòng tròn nhỏ, phủ một lớp mỏng",
      "Đợi TỐI THIỂU 4 TIẾNG cho dung dịch khô và thẩm thấu — nên để qua đêm, tránh nước trong thời gian này",
      "Lau phần dư bằng khăn mềm sạch, té nước thử: nước vón thành giọt là lớp phủ đã bám",
    ],
    effectDuration: "Hiệu quả 2-5 tháng; cần đợi tối thiểu 4 tiếng (nên để qua đêm) sau khi phủ",
    // Hai điều kiện dưới là AN TOÀN, không phải chi tiết phụ: 922 chứa 92-97% cồn
    // isopropyl (dễ cháy mạnh, H225), và ảnh hãng in "khô 20 phút" — sai so với hồ sơ.
    limits: [
      "Sản phẩm DỄ CHÁY (92-97% cồn isopropyl): tránh xa lửa, tia lửa, không hút thuốc khi dùng, làm nơi thông thoáng",
      "Bảo quản dưới 37°C, không để trong xe hay cốp xe khi đỗ ngoài nắng",
      "KHÔNG phủ mặt trong kính có dán film — cồn có thể làm bong keo film",
      "KHÔNG phủ khi kính đang nóng hoặc dưới nắng gắt",
      "Phải đợi tối thiểu 4 tiếng — KHÔNG viết 'khô trong 20 phút' hay 'xong ngay' (ảnh hãng in sai)",
      "Phủ dày không chống nước tốt hơn, chỉ để lại vệt mờ",
      "Đeo kính bảo hộ và găng tay khi phủ (dung dịch gây kích ứng mắt)",
    ],
    targetAudience: "Chủ ô tô hay chạy đường dài, cao tốc, đi đêm, sống ở vùng mưa nhiều; người tự chăm xe tại nhà",
    tonePreferred: "Đi thẳng vào chuyện mưa là kính mờ, nước không trôi — rồi giới thiệu lớp phủ nano làm nước co giọt và trôi. Nói rõ phải đợi 4 tiếng",
    avoidWords: [
      "rẻ", "siêu rẻ", "số 1", "tốt nhất", "đỉnh", "vượt trội", "đột phá",
      "100%", "tuyệt đối", "hoàn toàn", "vĩnh viễn", "không cần gạt mưa",
      "khô trong 20 phút", "xong trong 5 phút",
      "Made in USA", "chính hãng Mỹ", "công nghệ Mỹ", "sản xuất tại Mỹ", "nhập khẩu từ Mỹ",
    ],
    fbPolicyNotes:
      "BẮT BUỘC nêu phải đợi tối thiểu 4 tiếng (nên để qua đêm) sau khi phủ, và nhắc tránh xa lửa vì sản phẩm dễ cháy. " +
      "Con số 2-5 tháng phải kèm 'tuỳ điều kiện sử dụng', không viết thành cam kết. " +
      "Không nói 'bỏ được gạt mưa' — lớp phủ chỉ giúp nước trôi nhanh, gạt mưa vẫn cần. NOMA 911 là TẨY Ố kính, NOMA 922 là PHỦ NANO kính — đừng lẫn.",
  },

  "Noma 686": {
    name: "Noma 686",
    brand: "NOMA",
    fullName: "Bộ vệ sinh & dưỡng ghế da ô tô Noma 686 — 2 chai × 200ml (làm sạch + dưỡng), kèm khăn microfiber và mút chà",
    priceRange: "399.000đ / bộ 2 chai (1 bộ không kèm quà) — combo cộng thẳng giá lẻ: NOMA 686 + NOMA 911 618.000đ, NOMA 686 + NOMA 922 638.000đ, NOMA 686 + NOMA 310 598.000đ, 2 bộ 798.000đ — mọi combo tặng 1 chai NOMA 230 làm mới nhựa xe",
    category: "Chăm sóc ô tô — nội thất (ghế da)",
    source: "noma-sku-specs.js mã 686 + PRICING + nội dung landing noma686 n686d (đối chiếu 2026-10-22)",
    guarantee: null,
    usps: [
      "Bộ 2 bước đúng quy trình detailing: chai 1 làm sạch, chai 2 dưỡng — không gộp chung một chai",
      "Chai 1 làm sạch bụi, dầu, mồ hôi với công thức pH trung tính, không làm khô da",
      "Chai 2 phục hồi độ ẩm, làm mềm da và tạo lớp bảo vệ chống UV giúp giữ màu, hạn chế nứt nẻ",
      "Lớp bảo vệ 1-3 tháng, tuỳ điều kiện sử dụng",
      "Không nhờn rít, thơm nhẹ — dùng vừa đủ và lau phần dư là mặt da khô ráo",
      "Mở hộp là làm được: có sẵn khăn microfiber và mút chà",
      "Dùng cho da thật nhẵn (kể cả da cao cấp) và da simili chất lượng cao",
    ],
    painPoints: [
      "Ghế da dùng lâu khô, cứng dần, sờ vào thấy khô ráp",
      "Nứt chân chim ở chỗ ngồi nhiều nhất — mép đệm, chỗ lên xuống xe",
      "Chỗ hay ngồi bạc màu hơn phần còn lại, ghế không còn đều màu",
      "Mồ hôi, dầu, bụi bám vào nếp da và đường may, lau khăn thường không sạch",
      "Nhiều sản phẩm chỉ làm sạch mà không dưỡng nên da ngày càng khô",
    ],
    usage: [
      "Hút bụi mặt ghế và khe ghế",
      "Lắc đều chai 1, cho vừa đủ lên mút/khăn (không đổ trực tiếp lên ghế), chà nhẹ vòng tròn nhỏ tới khi sạch",
      "Lau lại bằng khăn mềm, chờ ghế khô hẳn 5-10 phút",
      "Lắc đều chai 2, cho lên mút/khăn sạch khác, thoa đều khắp mặt da",
      "Chờ khoảng 1 phút rồi lau nhẹ phần dư; tránh ngồi lên ghế 30-60 phút đầu",
    ],
    effectDuration: "Lớp bảo vệ 1-3 tháng; xe dùng thường xuyên dưỡng 1-2 tháng/lần, xe ít dùng 2-3 tháng/lần",
    limits: [
      "Luôn đúng thứ tự: chai 1 làm sạch TRƯỚC, chai 2 dưỡng SAU — dưỡng trước là khoá bẩn vào da",
      "KHÔNG dùng cho da lộn, da nhung, vải nỉ",
      "KHÔNG phục hồi được da đã rách, bong tróc nặng — việc đó cần thợ",
      "Da thật cao cấp, da màu sáng: thử trước ở vùng nhỏ khuất",
      "Không đổ trực tiếp lên ghế, không chà mạnh",
    ],
    targetAudience: "Chủ ô tô có ghế da, người tự chăm nội thất tại nhà thay vì ra tiệm detailing định kỳ",
    tonePreferred: "Nói thẳng vấn đề ghế da khô, xỉn, bẩn rồi giới thiệu ngay bộ 2 bước làm sạch + dưỡng. Nhấn điểm khác biệt: có cả bước dưỡng, không chỉ làm sạch",
    avoidWords: [
      "rẻ", "siêu rẻ", "số 1", "tốt nhất", "đỉnh", "vượt trội", "đột phá",
      "100%", "tuyệt đối", "hoàn toàn", "như mới 100%", "phục hồi da rách", "hết nứt",
      "Made in USA", "chính hãng Mỹ", "công nghệ Mỹ", "sản xuất tại Mỹ", "nhập khẩu từ Mỹ",
    ],
    fbPolicyNotes:
      "Không hứa phục hồi da đã rách, bong tróc hay làm biến mất vết nứt — 686 chỉ làm sạch và dưỡng da còn nguyên vẹn, " +
      "dưỡng giúp HẠN CHẾ nứt nẻ. Con số 1-3 tháng phải kèm 'tuỳ điều kiện sử dụng'. Không dùng cho da lộn, da nhung, vải nỉ. Không chèn tên tiếng Anh của loại da.",
  },

  // ── NOMA 955 + 620 (thêm 09/11/2026) ───────────────────────────────────────
  // NGUỒN: công dụng + HDSD từ noma-sku-specs.js; giá + quà từ PRICING trong
  // noma955-landing / noma620-landing (functions/api/order.js); giới hạn + cảnh báo từ
  // landing đang chạy (n955d, n620d). Ảnh hãng của cả hai có claim sai, xem avoidWords.

  "Noma 955": {
    name: "Noma 955",
    brand: "NOMA",
    fullName: "Dung dịch xoá vết trầy sơn xe Noma 955 — kem mài mịn chai 120ml, đầu bóp nhọn",
    priceRange: "200.000đ / chai 120ml (1 chai không kèm quà) — 2 chai 400.000đ, NOMA 955 + NOMA 911 419.000đ, NOMA 955 + NOMA 686 490.000đ, NOMA 955 + NOMA 880 590.000đ, các gói này tặng 1 chai NOMA 230 làm mới nhựa xe",
    category: "Chăm sóc ô tô — sơn xe (xoá vết trầy)",
    source: "noma-sku-specs.js mã 955 + PRICING + nội dung landing noma955 n955d (đối chiếu 2026-11-09)",
    guarantee: null,
    usps: [
      "Kem mài mịn xử lý lớp vật chất bám trên sơn: vệt sơn xe khác quẹt sang, vệt cọ tường, cọ cột",
      "Chà xong bề mặt đều màu và bóng lại, chỗ vừa xử lý không còn loang so với phần sơn xung quanh",
      "Chà tay 20-40 giây mỗi vết, không cần máy đánh bóng; vết dày thì chà thêm lượt",
      "Xử lý thêm nhựa cây, keo dán, phân chim khô, hắc ín mà rửa xe thường không trôi",
      "Để lại lớp bảo vệ khoảng 2-4 tuần, tuỳ điều kiện sử dụng",
      "Dạng kem sệt, bám đúng chỗ bóp lên, không chảy dọc thân xe; mỗi vết chỉ tốn một chút",
    ],
    painPoints: [
      "Thân xe có vệt trầy, vệt quẹt nhìn rõ, xe mất thẩm mỹ",
      "Vệt sơn lạ, vệt tường bám trên sơn, rửa xe không trôi",
      "Nhựa cây, keo, phân chim bám cứng, cạy ra thì sợ xước thêm",
      "Vết nhỏ mà mang ra gara thì mất công hẹn lịch, gửi xe",
    ],
    usage: [
      "Rửa hoặc lau sạch vùng có vết trầy rồi lau khô (cát bụi còn sót mà chà cùng kem sẽ tạo thêm vết mới)",
      "Mở nắp, lắc kỹ chai",
      "Bóp lượng vừa đủ trực tiếp lên vết",
      "Dùng mút chà theo chuyển động tròn 20-40 giây tuỳ độ dày của vết",
      "Lau sạch bằng khăn microfiber, nhìn nghiêng dưới ánh sáng; vết còn thì lặp lại",
    ],
    effectDuration: "Vết mỏng thường thấy khác sau 1-2 lượt chà; lớp bảo vệ khoảng 2-4 tuần, tuỳ điều kiện sử dụng",
    limits: [
      "Xử lý vết trầy NẰM TRÊN bề mặt. Vết xước đã ăn vào lớp sơn chỉ làm mờ được phần nào, không thay được sơn sửa chuyên nghiệp",
      "KHÔNG xử lý được vết lộ lớp lót, lộ kim loại, sơn bong tróc, phồng rộp",
      "KHÔNG dùng trên kính, nhựa nhám, cao su, da, nỉ",
      "KHÔNG chà khi bề mặt sơn đang nóng hoặc dưới nắng; làm chỗ râm",
      "Vết dày thì chà thêm lượt, không chà thật mạnh",
      "Sơn có lớp phủ đặc biệt (PPF, ceramic, sơn mờ): thử trước ở một vùng nhỏ",
    ],
    targetAudience: "Chủ ô tô có vết trầy, vệt quẹt nhẹ trên thân xe, muốn tự xử lý tại nhà",
    tonePreferred: "Đi thẳng vào vết trầy, vệt quẹt trên thân xe rồi giới thiệu ngay NOMA 955. Trung thực về giới hạn: vết đã ăn vào sơn chỉ làm mờ được phần nào",
    avoidWords: [
      "rẻ", "siêu rẻ", "số 1", "tốt nhất", "đỉnh", "vượt trội", "đột phá",
      "100%", "tuyệt đối", "hoàn toàn", "xoá sạch mọi vết xước", "như mới", "không silicone",
      "Made in USA", "chính hãng Mỹ", "công nghệ Mỹ", "sản xuất tại Mỹ", "nhập khẩu từ Mỹ",
    ],
    fbPolicyNotes:
      "Không hứa xoá mọi vết xước: nói rõ vết đã ăn vào lớp sơn chỉ làm mờ được phần nào. Con số 2-4 tuần phải kèm 'tuỳ điều kiện sử dụng'. " +
      "Ảnh hãng ghi 'an toàn tuyệt đối', 'không silicone', '200.000 khách hàng': đều không được dùng (sản phẩm có silicone oil, số khách chưa kiểm chứng). " +
      "NOMA 955 là kem mài xoá vết trầy, NOMA 880 là phủ tinh thể bảo vệ sơn — đừng lẫn.",
  },

  "Noma 620": {
    name: "Noma 620",
    brand: "NOMA",
    fullName: "Bộ phục hồi đèn pha ô tô Noma 620 — chai phục hồi 120ml + chai bảo vệ UV 10ml, kèm mút và khăn microfiber",
    priceRange: "179.000đ / bộ (1 bộ không kèm quà) — 2 bộ 358.000đ hoặc NOMA 620 + NOMA 911 tẩy ố kính 398.000đ, cả hai tặng 1 chai NOMA 230 làm mới nhựa xe",
    category: "Chăm sóc ô tô — đèn pha (phục hồi độ trong)",
    source: "noma-sku-specs.js mã 620 + PRICING + nội dung landing noma620 n620d (đối chiếu 2026-11-09)",
    guarantee: null,
    usps: [
      "Bộ 2 bước: chai lớn xoá ố vàng, mờ đục; chai nhỏ phủ lớp bảo vệ chống tia UV giúp đèn lâu ố lại",
      "Làm sạch lớp oxy hoá trên mặt nhựa đèn, khôi phục độ trong",
      "Mặt đèn trong thì ánh sáng truyền qua tốt hơn, hỗ trợ quan sát khi đi đêm hoặc trời xấu",
      "Hiệu quả 3-6 tháng, tuỳ điều kiện sử dụng",
      "Tự làm tại nhà, không cần máy; có sẵn mút và khăn microfiber trong bộ",
      "Một bộ làm được đôi đèn",
    ],
    painPoints: [
      "Đèn pha ố vàng, mờ đục làm đầu xe trông cũ kỹ",
      "Đi đêm thấy đèn yếu vì lớp ố chặn bớt ánh sáng",
      "Rửa xe không hết ố vì đó là mặt nhựa đã oxy hoá",
      "Đèn chỉ ố bên ngoài mà thay cả cụm thì tốn kém",
      "Mang xe đi đánh đèn phải hẹn lịch, chờ đợi",
    ],
    usage: [
      "Đeo găng tay kháng hoá chất, kính bảo hộ; dán băng dính giấy che sơn quanh đèn, lau khô mặt đèn",
      "Lắc chai lớn, xịt lên mặt đèn cách 15-20cm, tránh xịt ra sơn xe",
      "Chà đều bằng mút đen theo chuyển động tròn",
      "Rửa lại bằng nước sạch, lau khô",
      "Nhỏ vài giọt chai bảo vệ 10ml lên mặt đèn đã khô, lau bằng mút xanh theo một chiều",
      "Để khô tự nhiên 5-10 phút, tránh nước trong thời gian này",
    ],
    effectDuration: "Hiệu quả 3-6 tháng, tuỳ điều kiện sử dụng",
    // AN TOÀN, không phải chi tiết phụ: chai phục hồi ăn mòn da cấp 1A (H314), ảnh hãng lại
    // in "Không axit · Không ăn mòn" và "An toàn cho người sử dụng" — cả hai đều sai.
    limits: [
      "Chai phục hồi là chất ĂN MÒN (H314): BẮT BUỘC đeo găng tay kháng hoá chất và kính bảo hộ, tránh tiếp xúc da và mắt",
      "Trẻ em và phụ nữ mang thai KHÔNG sử dụng",
      "Chỉ xử lý lớp ố ở MẶT NGOÀI đèn; KHÔNG xử lý được ố, hơi nước bên trong cụm đèn",
      "KHÔNG dùng cho đèn nứt, vỡ, hư hỏng",
      "KHÔNG làm khi đèn đang nóng hoặc đứng dưới nắng; làm nơi thoáng",
      "Che sơn quanh đèn, không để dung dịch dính lên sơn xe",
    ],
    targetAudience: "Chủ ô tô có đèn pha nhựa bị ố vàng, mờ đục ở mặt ngoài, muốn tự xử lý tại nhà",
    tonePreferred: "Đi thẳng vào đèn pha ố vàng, mờ đục rồi giới thiệu ngay bộ 2 bước làm trong + phủ bảo vệ UV. Nói rõ cần đeo găng tay",
    avoidWords: [
      "rẻ", "siêu rẻ", "số 1", "tốt nhất", "đỉnh", "vượt trội", "đột phá",
      "100%", "tuyệt đối", "hoàn toàn", "như mới", "không axit", "không ăn mòn", "an toàn cho người sử dụng",
      "Made in USA", "chính hãng Mỹ", "công nghệ Mỹ", "sản xuất tại Mỹ", "nhập khẩu từ Mỹ",
    ],
    fbPolicyNotes:
      "BẮT BUỘC nhắc đeo găng tay, tránh tiếp xúc da và mắt vì chai phục hồi là chất ăn mòn. Mọi mô tả thao tác phải có găng tay. " +
      "Con số 3-6 tháng phải kèm 'tuỳ điều kiện sử dụng'. Chỉ xử lý ố mặt ngoài, không hứa với đèn ố bên trong hay đèn nứt. " +
      "Ảnh hãng ghi 'Không axit, không ăn mòn', 'An toàn cho người sử dụng', '86.000 khách', 'tặng NOMA 250': đều không được dùng; quà hiện hành là NOMA 110.",
  },

  "DA8.1": {
    name: "Camera DA8.1",
    brand: "DOSCOM",
    fullName: "Camera gọi video 2 chiều DA8.1 Doscom — màn hình 2,8 inch",
    priceRange: "1.250.000đ – 1.940.000đ (tùy dung lượng thẻ nhớ chọn kèm)",
    category: "Camera an ninh gia đình kiêm gọi điện 2 chiều",
    source: "https://doscom.vn/product/camera-da8-goi-video-2-chieu (đối chiếu 2026-07-22)",
    // Bản cũ sai: góc dọc 60° (thật 90°), thẻ nhớ 128GB (thật tối đa 256GB),
    // hồng ngoại "10m" (thật 5-10m), và claim "camera đầu tiên" không có nguồn.
    specs: [
      "Màn hình 2,8 inch trên thân camera",
      "Hình ảnh FullHD, góc nhìn 140°",
      "Xoay ngang 350°, xoay dọc 90°",
      "Hồng ngoại ban đêm 5 – 10 mét",
      "Hỗ trợ thẻ nhớ tối đa 256GB",
      "Kết nối WiFi, app Im Cam cho iOS và Android",
    ],
    usps: [
      "Gọi video 2 chiều chỉ bằng 1 nút bấm trên thân camera – người ở nhà không cần smartphone",
      "Màn hình 2,8 inch ngay trên camera – ông bà/trẻ nhỏ thấy mặt người gọi",
      "Hình FullHD, góc nhìn 140°, hồng ngoại ban đêm 5-10m",
      "Xoay ngang 350° + dọc 90° – bao quát cả phòng",
      "Phát hiện và theo dõi chuyển động người, cảnh báo về điện thoại qua app Im Cam",
      "Hỗ trợ thẻ nhớ tối đa 256GB, tự ghi đè khi đầy",
      "Hỗ trợ lắp đặt miễn phí tại nội thành Hà Nội và TP.HCM",
    ],
    painPoints: [
      "Ông bà lớn tuổi ở nhà không dùng smartphone, khó gọi điện, liên lạc với con cháu",
      "Ba mẹ đi làm lo con nhỏ ở nhà một mình, con cần nhưng không gọi được",
      "Gia đình có thú cưng, muốn xem chúng ở nhà khi đi vắng",
      "Camera an ninh thông thường chỉ xem một chiều, không liên lạc 2 chiều được",
    ],
    targetAudience: "Ba mẹ đi làm có con nhỏ ở nhà, gia đình có ông bà lớn tuổi, người thuê nhà có thú cưng, gia đình nhiều thế hệ sống cách xa",
    tonePreferred: "Ấm áp, gần gũi, tập trung vào kết nối gia đình và yên tâm hàng ngày",
    avoidWords: [
      "giám sát lén", "theo dõi bí mật", "rình",
    ],
    fbPolicyNotes: "Tập trung vào kết nối gia đình + an toàn cho người thân. KHÔNG ám chỉ theo dõi/giám sát lén người khác.",
    provenAngles: [
      "CAMERA CẦN THIẾT CHO GIA ĐÌNH CÓ NGƯỜI GIÀ VÀ TRẺ NHỎ — camera vừa là thiết bị an ninh vừa là 'đường dây nóng' để ông bà/trẻ nhỏ ở nhà liên lạc với con cháu đi làm xa, chỉ bằng 1 nút bấm không cần smartphone. (Angle đã thành công 2025)",
      // Angle "CON Ở NHÀ MỘT MÌNH" gỡ 24/09/2026: chủ dự án chốt lấy người già làm
      // chính, trẻ nhỏ chỉ nhắc ngắn — để trong provenAngles thì AI dựng cả bài quanh nó.
    ],
  },

  // Thêm 16/11/2026. Số liệu lấy NGUYÊN từ landing da1pro-landing (đã đối chiếu thông số
  // hãng): KHÔNG chống nước, đêm đen trắng, pin chờ 15 ngày nhưng quay liên tục ~10 giờ.
  // NOMA 250 (25/11/2026): giá + quà lấy từ PRICING landing noma250 (n250d), cách dùng và
  // giới hạn lấy nguyên từ landing đang chạy. Ảnh hãng có claim sai, xem avoidWords.
  // 692 (thêm 31/12/2026 cho menu Đăng bài tự động; chưa có landing/pixel nên KHÔNG khai ở ads-creator.html).
  "Noma 692": {
    name: "Noma 692",
    brand: "NOMA",
    fullName: "Dung dịch vệ sinh nội thất và trần xe Noma 692 — chai xịt 300ml, dùng cho nỉ, da và trần xe",
    priceRange: "209.000đ / chai 300ml",
    category: "Chăm sóc ô tô — nội thất (ghế nỉ, ghế da, trần xe)",
    source: "noma-sku-specs.js mã 692 + Hồ sơ sản phẩm NOMA (CAR-011) + noma.vn SP 32465 (đối chiếu 2026-12-31)",
    guarantee: null,
    usps: [
      "Một chai dùng cho cả ghế nỉ, ghế da và trần xe",
      "Ngấm vào sợi vải và vân da, tạo bọt kéo chất bẩn lên bề mặt để lau đi",
      "Tính dàn trải cao: dung dịch lan đều, sạch đều màu, hạn chế vệt loang",
      "Khử mùi ẩm mốc bám trên nỉ và trần xe, để lại mùi thơm nhẹ",
      "Lau xong khô trong khoảng 1-5 phút, không cần xả nước",
    ],
    painPoints: [
      "Ghế nỉ, ghế da bám mồ hôi, dầu và bụi, lau khăn ướt không ra",
      "Trần xe ố bẩn nhưng ngại dọn vì sợ làm ướt quá thì bong keo",
      "Lau xong để lại vệt loang, chỗ đậm chỗ nhạt",
      "Khoang xe có mùi ẩm mốc bám trong ghế và trần nỉ",
    ],
    usage: [
      "Lắc đều chai, chuẩn bị khăn microfiber sạch khô, hút bụi sơ bề mặt",
      "Xịt dung dịch lên KHĂN rồi lau (bắt buộc với trần xe); với ghế có thể xịt trực tiếp cách 40cm",
      "Lau nhẹ theo vòng tròn hoặc một chiều; vết bẩn cứng đầu chờ khoảng 1 phút rồi lặp lại 1-2 lần",
      "Lau lại bằng khăn sạch khô",
    ],
    effectDuration: "Sạch ngay sau khi lau khô; giữ bề mặt sạch 2-4 tuần tuỳ cách sử dụng xe; nên làm lại 1-2 tháng/lần",
    limits: [
      "Trần xe: xịt lên KHĂN trước rồi lau, KHÔNG xịt trực tiếp, không làm ướt đẫm",
      "KHÔNG dùng cho da lộn, da nubuck, gỗ tự nhiên, gương, kính; không xịt lên màn hình, cổng USB, thiết bị điện",
      "Tổn thương mắt nghiêm trọng nếu dính vào mắt: tránh xịt vào mắt; có chất bảo quản dễ gây dị ứng nên đeo găng tay, mở cửa xe cho thoáng",
      "Da thật cao cấp, da màu sáng: thử trước ở vùng nhỏ khuất",
      "Chỉ làm sạch, không dưỡng da — muốn dưỡng ghế da thì dùng NOMA 686",
    ],
    targetAudience: "Chủ ô tô tự dọn nội thất tại nhà, xe gia đình, xe chạy dịch vụ",
    tonePreferred: "Nói thẳng vết bẩn trên ghế, trần xe rồi giới thiệu ngay dung dịch. Nhấn một chai dùng cho nỉ, da và trần xe",
    avoidWords: [
      "rẻ", "siêu rẻ", "số 1", "tốt nhất", "đỉnh", "vượt trội", "đột phá", "tiên tiến",
      "100%", "tuyệt đối", "hoàn toàn", "triệt để", "như mới", "an toàn", "độc quyền", "diệt khuẩn", "vĩnh viễn",
      "Made in USA", "chính hãng Mỹ", "công nghệ Mỹ", "sản xuất tại Mỹ", "nhập khẩu từ Mỹ",
    ],
    fbPolicyNotes:
      "Không viết 'an toàn cho trẻ em' hay 'không hoá chất': tài liệu MSDS ghi tổn thương mắt và dị ứng. " +
      "Nhắc trần xe thì phải nói xịt lên khăn trước. Không lẫn với NOMA 686 (bộ vệ sinh + dưỡng ghế da) và NOMA 680 (bọt tuyết đa năng).",
  },

  "Noma 250": {
    name: "Noma 250",
    brand: "NOMA",
    fullName: "Dung dịch phục hồi nhựa nhám Noma 250 — chai 30ml dạng nhỏ giọt, kèm 1 mút chà",
    priceRange: "99.000đ / chai (giá niêm yết 140.000đ; 1 chai không kèm quà) — 2 chai 198.000đ hoặc 3 chai 297.000đ, cả hai tặng 1 chai NOMA 230 làm mới nhựa xe",
    category: "Chăm sóc ô tô — nhựa nhám (taplo, ốp cửa, cản, viền đen)",
    source: "noma-sku-specs.js mã 250 (CAR-005) + PRICING + nội dung landing noma250 n250d (đối chiếu 2026-11-25)",
    guarantee: null,
    usps: [
      "Phục hồi nhựa nhám bạc màu, trả lại màu đen tự nhiên",
      "Đen nhám (lì), KHÔNG tạo bóng dầu, bề mặt khô ráo, không nhờn rít",
      "Để lại lớp màng mỏng chống tia UV, chống oxy hoá, giúp nhựa giữ màu lâu hơn",
      "Hiệu quả khoảng 90 ngày, tuỳ môi trường sử dụng",
      "Dạng nhỏ giọt, kiểm soát lượng dùng, thoa đều từng chi tiết; có sẵn mút chà",
      "Tự làm tại nhà vài phút mỗi chi tiết, để khô 5-10 phút",
    ],
    painPoints: [
      "Taplo, ốp cửa, cản xe, viền đen bạc trắng làm xe trông cũ hơn tuổi thật",
      "Dùng xịt đa năng thì bóng giả, sờ nhờn rít, vài hôm bám bụi",
      "Rửa xe không làm nhựa đen lại vì nhựa đã khô và oxy hoá",
      "Taplo bạc dưới nắng là chỗ người ngồi ghế trước nhìn thấy đầu tiên",
    ],
    usage: [
      "Làm sạch bụi bẩn trên nhựa, lau thật khô",
      "Lắc kỹ chai, bóc seal, nhỏ lượng vừa đủ lên mặt đen của mút chà",
      "Chà theo một đường thẳng, cùng một hướng (không chà qua lại) để màu lên đều",
      "Để khô tự nhiên 5-10 phút, tránh nước trong 2-4 giờ đầu; đóng kín nắp sau khi dùng",
    ],
    effectDuration: "Hiệu quả khoảng 90 ngày, tuỳ môi trường sử dụng",
    limits: [
      "CHỈ dùng cho nhựa NHÁM (nhựa sần, không sơn); KHÔNG dùng cho nhựa bóng, mặt sơn, kính",
      "KHÔNG phục hồi nhựa nứt, gãy, hư hỏng",
      "Hiệu quả có thời hạn (khoảng 90 ngày tuỳ môi trường), sau đó làm lại; nhựa bạc nặng có thể cần hai lượt",
      "Phải làm sạch và lau khô bề mặt trước, nhựa còn bẩn hoặc ướt thì màu không đều",
      "Có thể gây kích ứng da nhẹ (H315): nên đeo găng tay, tránh dính vào mắt; không đổ phần thừa ra cống, ao hồ (H412)",
    ],
    targetAudience: "Chủ ô tô (và xe máy) có taplo, ốp cửa, cản, viền nhựa nhám bị bạc màu, muốn tự làm đen lại tại nhà",
    tonePreferred: "Đi thẳng vào nhựa nhám bạc màu rồi giới thiệu ngay Noma 250 trả lại màu đen nhám tự nhiên, không bóng dầu, có lớp chống UV",
    avoidWords: [
      "rẻ", "siêu rẻ", "số 1", "tốt nhất", "đỉnh", "vượt trội", "đột phá",
      "100%", "tuyệt đối", "hoàn toàn", "như mới", "vĩnh viễn", "an toàn tuyệt đối", "chỉ 01 lần", "chỉ 1 lần",
      "an toàn cho người dùng", "bóng loáng", "dọc ngang",
      "Made in USA", "chính hãng Mỹ", "công nghệ Mỹ", "sản xuất tại Mỹ", "nhập khẩu từ Mỹ",
    ],
    fbPolicyNotes:
      "Con số 90 ngày phải kèm 'tuỳ môi trường sử dụng'. Chỉ nói nhựa NHÁM, không hứa với nhựa bóng, sơn, kính hay nhựa nứt gãy. " +
      "Kết quả là đen NHÁM tự nhiên, không viết bóng loáng/bóng dầu. Cách chà là MỘT CHIỀU (ảnh hãng ghi 'lau dọc – ngang' là sai). " +
      "Ảnh hãng ghi 'an toàn tuyệt đối', 'chỉ 01 lần', '100K+ khách', 'an toàn cho người dùng', bảng so '3-5 ngày': đều không được dùng.",
  },
  "DA1 Pro": {
    name: "Camera 4G DA1 Pro",
    brand: "DOSCOM",
    fullName: "Camera mini 4G DA1 Pro Doscom — chạy sim 4G + pin sạc, không cần Wifi, không cần điện",
    priceRange: "1.100.000đ (giảm 50% từ giá gốc 2.200.000đ), KHÔNG kèm sim 4G, chưa gồm thẻ nhớ",
    category: "Camera an ninh mini dùng sim 4G",
    source: "https://www.doscomholding.click/da1prolad (landing, đối chiếu 2026-11-16)",
    specs: [
      "Kết nối bằng sim 4G, KHÔNG có Wifi",
      "Pin sạc 3000mAh: chờ tới 15 ngày, quay khi có chuyển động ~3 ngày, quay liên tục ~10 giờ",
      "Sạc 5V-2A cổng Type-C, vừa sạc vừa chạy",
      "Độ phân giải 3MP Full HD, góc nhìn 140°",
      "Quay đêm hồng ngoại đen trắng 5 – 10m, đèn không phát ánh đỏ",
      "Đàm thoại 2 chiều",
      "Cảnh báo chuyển động, con người, âm thanh bất thường về điện thoại",
      "Lưu thẻ MicroSD tối đa 256GB hoặc lưu đám mây",
      "App O-KAM Pro tiếng Việt, 6 điện thoại xem cùng lúc",
      "Kích thước 56 × 43 × 44 mm, nặng 240g; có chân đế xoay",
      "Trong hộp: camera, chân đế, dây sạc Type-C, ốc vít (KHÔNG kèm sim 4G)",
    ],
    usps: [
      "Không cần Wifi, không cần kéo điện – lắp sim 4G là xem được qua điện thoại",
      "Pin 3000mAh chờ tới 15 ngày, cần quay cả ngày thì cắm sạc Type-C",
      "Hình 3MP Full HD, góc rộng 140°, ban đêm hồng ngoại 5-10m",
      "Có chuyển động, người hay âm thanh lạ là báo về điện thoại; nói chuyện 2 chiều qua camera",
      "Nhỏ gọn trong lòng bàn tay, treo trần, treo tường hay để bàn đều được",
    ],
    painPoints: [
      "Nhà mới, nhà đang sửa chưa kéo mạng Wifi nên không lắp được camera thường",
      "Kho, ki-ốt, quầy hàng đóng cửa về không trông được hàng",
      "Nhà vườn, công trường không có ổ điện, không có Wifi",
      "Đi làm muốn xem ông bà, con nhỏ ở nhà mà nhà không có Wifi",
    ],
    limits: [
      "Chỉ chạy sim 4G, chỗ lắp cần có sóng 4G ổn định",
      "KHÔNG chống nước — lắp ngoài trời phải có mái che",
      "Ban đêm quay hình đen trắng",
      "Giá chưa gồm thẻ nhớ (thẻ nhớ là tuỳ chọn trả thêm)",
      "KHÔNG tặng kèm sim 4G — khách tự lắp sim 4G của mình",
    ],
    targetAudience: "Chủ nhà mới/nhà đang sửa, chủ kho, ki-ốt, quầy hàng, nhà vườn, công trường; gia đình có ông bà, con nhỏ ở nhà mà không có Wifi",
    tonePreferred: "Đi thẳng vào điểm khác biệt: không cần Wifi, không cần điện, lắp sim là xem. Trung thực về pin và quay đêm",
    avoidWords: [
      "ẩn thân", "không bị phát hiện", "quay lén", "giám sát lén", "theo dõi bí mật", "rình",
      "chống nước", "quay đêm có màu", "pin 15 ngày quay liên tục", "tặng sim", "tặng kèm sim",
    ],
    fbPolicyNotes:
      "Camera dùng để trông nhà, trông tài sản của mình. KHÔNG ám chỉ quay lén, giấu camera, theo dõi người khác. " +
      "Con số pin 15 ngày là thời gian CHỜ, không được viết như thời gian quay. Không hứa chống nước, không hứa quay đêm có màu.",
  },

  // DA8.1 Pro đã NGỪNG BÁN (chủ dự án xác nhận 2026-07-22) → gỡ khỏi catalog để
  // không sinh được content quảng cáo mới. Pixel "DA8.1 Pro" và dữ liệu doanh thu
  // lịch sử vẫn giữ nguyên ở ads-creator.html và index.html — campaign cũ còn tham
  // chiếu, xoá đi là hỏng báo cáo cũ.
};

export function getProduct(key) {
  return PRODUCTS[key] || null;
}
