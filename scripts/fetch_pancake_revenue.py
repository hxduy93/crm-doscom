#!/usr/bin/env python3
"""
Fetch revenue data from Pancake POS API and aggregate by product × source group.

Output: data/product-revenue.json

Logic:
- Fetch 1 lần TẤT CẢ đơn của shop trong window, rồi gán vào 6 source group
- DUY + PHƯƠNG NAM: theo tiền tố tên nguồn ("DUY - ...", "PHƯƠNG NAM - ...")
- Website / Zalo OA / Hotline / Page Facebook: theo ID nguồn cố định
- Range: 90 ngày gần nhất
- Revenue per item: variation_info.retail_price × quantity (Pancake giá thật, đã tính discount)
- Breakdown theo status: delivered (3), returning (4), returned (5), canceled (6), other
- Aggregate per product × date × source cho 6 sản phẩm chính
"""

import os
import re
import json
import sys

# Console Windows mac dinh cp1252 -> print chuoi co "→", "↪", dau tieng Viet la
# UnicodeEncodeError, script chet giua chung. Ep stdout/stderr ve UTF-8 ngay tu dau.
# (22/08/2026: dung dung loi nay, ca duong ong du lieu dung o buoc 1/13.)
try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

import time
from datetime import datetime, timedelta, timezone
from urllib.parse import urlencode
import urllib.request
import urllib.error
import unicodedata
from collections import Counter
from concurrent.futures import ThreadPoolExecutor


# ── Phân loại sản phẩm Doscom vào 9 nhóm chuẩn (2026-04-23 v2) ───────────
# 1. MAY_DO            — D1-D9 (máy dò nghe lén / máy dò kim loại)
# 2. CAMERA_WIFI       — DA* có "wifi" / các mã DA wifi (DA3.x, DA4, DA5, DA7, DA9...)
# 3. CAMERA_4G         — DA* có "4g"/"sim"/"nlmt" / các mã DA 4G (DA1 4G, DA2.x, DA5.1, DA6.x...)
# 4. CAMERA_VIDEO_CALL — DA8.1 và DA8.1 Pro (camera gọi video 2 chiều)
# 5. GHI_AM            — DR* (máy ghi âm)
# 6. CHONG_GHI_AM      — DI* (thiết bị chống ghi âm)
# 7. DINH_VI           — DV*, DT*, Air Tag (gồm định vị có SIM + thẻ định vị)
# 8. NOMA              — Noma*, A002, combo Noma, khăn lau, chà kính, bảo vệ lốp
# 9. OTHER             — Các SP khác (sim, thẻ nhớ, pin, phụ kiện...)

CATEGORY_ORDER = [
    ("MAY_DO",            "Máy dò"),
    ("CAMERA_WIFI",       "Camera wifi"),
    ("CAMERA_4G",         "Camera 4G"),
    ("CAMERA_VIDEO_CALL", "Camera gọi video 2 chiều"),
    ("GHI_AM",            "Máy ghi âm"),
    ("CHONG_GHI_AM",      "Chống ghi âm"),
    ("DINH_VI",           "Định vị"),
    ("NOMA",              "NOMA"),
    ("OTHER",             "Khác"),
]
CATEGORY_LABELS = dict(CATEGORY_ORDER)

# Mã DA hardcoded theo CLAUDE.md (fallback khi tên variation không có keyword rõ)
DA_WIFI_CODES = {
    "da1 pro wifi", "da3.1", "da3.1 pro", "da3.2", "da3.3", "da4",
    "da3 pro zoom", "da5", "da6.1 wifi", "da7", "da7.1", "da9",
}
DA_4G_CODES = {
    "da1 pro 4g", "da1 pro zoom", "da2.1", "da2.4", "da3 pro 4g",
    "da5.1", "da5.1 pro", "da6", "da6 pro", "da6.1 4g", "da6.2",
}


def classify_sku(name):
    """Phân 1 tên variation sản phẩm POS vào 1 trong 9 nhóm.

    Quy tắc ưu tiên từ trên xuống:
      1. Noma / A002 / phụ kiện Noma (chà kính, bảo vệ lốp, khăn lau...)
      2. DA8.1 / DA8.1 Pro → Camera gọi video 2 chiều
      3. DA* có keyword "4G", "Sim", "NLMT" → Camera 4G
      4. DA* có keyword "Wifi", "không dây" → Camera wifi
      5. DA* còn lại → tra bảng cứng DA_WIFI_CODES / DA_4G_CODES
      6. DR* → Ghi âm
      7. DI* → Chống ghi âm
      8. DV*, DT*, Air Tag → Định vị
      9. D1-D9 (không thuộc DA/DR/DI/DV/DT/DE) → Máy dò
      10. Còn lại → OTHER
    """
    if not name:
        return "OTHER"
    n = name.lower().strip()

    # 1. Noma + phụ kiện chăm sóc xe
    if ("noma" in n or "a002" in n or "chà kính" in n or "chat kinh" in n
            or "bảo vệ lốp" in n or "bao ve lop" in n or "tẩy ố" in n or "tay o" in n
            or "microfiber" in n or "khăn lau" in n or "khan lau" in n):
        return "NOMA"

    # 2. Camera gọi video 2 chiều — DA8.1 ưu tiên trước DA chung
    if re.search(r"\bda\s*8\.1", n):
        return "CAMERA_VIDEO_CALL"

    # 3-5. Camera DA*
    if re.search(r"\bda\s*\d", n):
        # Tín hiệu 4G: từ "4g", "nlmt", hoặc "sim" (trừ "thẻ nhớ")
        name_no_storage = n.replace("thẻ nhớ", "").replace("the nho", "")
        if ("4g" in n or "nlmt" in n or "năng lượng mặt trời" in n
                or "sim" in name_no_storage or "vstarcam" in n):
            return "CAMERA_4G"
        if "wifi" in n or "không dây" in n or "khong day" in n:
            return "CAMERA_WIFI"
        # Fallback: tra bảng cứng
        for code in DA_4G_CODES:
            if code in n:
                return "CAMERA_4G"
        for code in DA_WIFI_CODES:
            if code in n:
                return "CAMERA_WIFI"
        return "CAMERA_WIFI"  # Default cho DA không rõ

    # 6. Máy ghi âm
    if re.search(r"\bdr\s*\d", n) or "máy ghi âm" in n or "may ghi am" in n:
        return "GHI_AM"

    # 7. Chống ghi âm
    if re.search(r"\bdi\s*\d", n):
        return "CHONG_GHI_AM"

    # 8. Định vị
    if (re.search(r"\bdv\s*\d", n) or re.search(r"\bdt\s*\d", n)
            or "air tag" in n or "định vị" in n or "dinh vi" in n or "doscom tag" in n):
        return "DINH_VI"

    # 9. Máy dò — D1-D9 (không phải các prefix ở trên)
    if re.match(r"^d\s*\d", n) or "máy dò" in n or "may do" in n:
        return "MAY_DO"

    return "OTHER"


def classify_campaign(name):
    """Phân 1 tên chiến dịch Google Ads vào 1 trong 9 nhóm.

    Tên chiến dịch Doscom đặt theo quy ước (22 chiến dịch hiện tại):
      - "Search - Cam WIFI" / "RMK - Camera wifi" / "Cam mini"  → Camera wifi
      - "Search - Cam NLMT" / "Search - Sim 4G" / "RMK - Camera 4G" / "RMK - NLMT" → Camera 4G
      - "RMK - Camera Gọi 2 chiều"  → Camera video call
      - "Search - TB Dò Nghe Lén" / "RMK - Máy dò" → Máy dò
      - "Search - TB Ghi Âm" / "RMK - thiết bị ghi âm" → Ghi âm
      - "Search - TB Chống Ghi Âm" / "RMK - chống ghi âm" → Chống ghi âm
      - "Search - TBĐV GPS" / "RMK - thiết bị định vị" / "Shopping - ĐV" → Định vị
      - Còn lại (Máy cạo râu, Máy massage, Shopping gia dụng...) → Khác
    """
    if not name:
        return "OTHER"
    n = name.lower()

    # Camera gọi 2 chiều (ưu tiên trước camera chung)
    if "gọi 2 chiều" in n or "goi 2 chieu" in n or "2 chiều" in n:
        return "CAMERA_VIDEO_CALL"

    # Camera 4G - NLMT / Sim 4G / Camera 4G
    if "4g" in n or "nlmt" in n or "năng lượng" in n:
        return "CAMERA_4G"

    # Camera wifi - bao gồm "cam mini", "camera wifi"
    if "wifi" in n or "cam mini" in n or "camera mini" in n:
        return "CAMERA_WIFI"

    # Chống ghi âm (check trước ghi âm)
    if "chống ghi âm" in n or "chong ghi am" in n:
        return "CHONG_GHI_AM"

    # Máy ghi âm
    if "ghi âm" in n or "ghi am" in n:
        return "GHI_AM"

    # Máy dò
    if "dò nghe lén" in n or "do nghe len" in n or "máy dò" in n or "may do" in n or "tb dò" in n:
        return "MAY_DO"

    # Định vị - GPS, TBĐV, thiết bị định vị, ĐV
    if ("định vị" in n or "dinh vi" in n or "tbđv" in n or "tbdv" in n
            or "gps" in n or "- đv" in n or "-đv" in n or " đv" in n.replace("máy", "")):
        return "DINH_VI"

    # Noma (nếu có)
    if "noma" in n:
        return "NOMA"

    return "OTHER"

# ── Config ─────────────────────────────────────────────
API_KEY = os.environ.get("PANCAKE_API_KEY", "").strip()
SHOP_ID = os.environ.get("PANCAKE_SHOP_ID", "").strip()
BASE_URL = "https://pos.pancake.vn/api/v1"
LOOKBACK_DAYS = 90

# ── 6 SOURCE GROUPS — phân loại đơn theo NGUỒN ĐƠN của Pancake ─────
#
# 2026-08-10 — ĐỔI CÁCH LẤY ĐƠN: fetch 1 lần TẤT CẢ đơn của shop trong window rồi
# gán từng đơn vào nhóm bằng rule bên dưới. Trước đây fetch riêng từng nhóm bằng
# `saved_filters_id` + danh sách `order_sources[]` HARDCODE, nên mỗi lần sale tạo
# nguồn đơn mới trên Pancake là đơn của nguồn đó BIẾN MẤT khỏi dashboard cho tới
# khi có người phát hiện và khai tay source ID (xem lịch sử: 2026-07-31 vá tay
# "PHƯƠNG NAM - DR1"). Tuần 03–09/08/2026 DUY mất 85 đơn / 12.526.000đ vì 3 nguồn
# mới "DUY - NOMA 680 / NOMA 230 / NOMA 350" — POS 221 đơn/88.645.000đ nhưng
# dashboard chỉ 136 đơn/76.119.000đ.
# Gán theo TÊN/ID nguồn thì nguồn mới tự vào đúng nhóm, không phải khai tay nữa.
#
# "name_prefix" = gán theo tiền tố `order_sources_name` (nguồn do nhân sự tự đặt tên,
#                 quy ước "<TÊN NHÂN SỰ> - <SẢN PHẨM>").
# "source_ids"  = gán theo ID nguồn cố định của Pancake (nguồn hệ thống, không đổi tên).
# Thứ tự trong list = thứ tự ưu tiên khi 1 đơn khớp nhiều rule.
# Đơn không khớp rule nào (Shopee, Tiktok, Woocommerce, RESELL, bán tại quầy...)
# nằm ngoài phạm vi dashboard — bỏ qua, y như trước. Log cuối bước fetch liệt kê
# các nguồn bị bỏ kèm số đơn, để soát khi nghi thiếu doanh số.

# Nguồn bị LOẠI THẲNG, xét TRƯỚC mọi rule nhóm bên dưới.
#
# "Cứu đơn hoàn" = đơn hoàn được gọi lại để bán lại. Chủ dự án chốt 24/08/2026:
# **không phải doanh số của team**, không tính cho Duy/Phương Nam cũng không tính cho
# Website. Trước đây nó nằm ngoài dashboard chỉ vì tên nguồn tình cờ không khớp rule
# nào — đổi tên thành "DUY - Cứu đơn hoàn" là lập tức bị cộng nhầm. Chặn ở đây thì
# quyết định đó không phụ thuộc vào cách ai đó đặt tên nguồn nữa.
#
# So khớp: bỏ dấu + thường hoá + khớp CHUỖI CON, nên "Cứu đơn hoàn", "CUU DON HOAN",
# "DUY - Cứu đơn hoàn tháng 8" đều bị loại như nhau.
EXCLUDE_SOURCE_PATTERNS = ["cuu don hoan"]


def _norm_source(name: str) -> str:
    """Bỏ dấu tiếng Việt + thường hoá + gom khoảng trắng, để so khớp không phụ thuộc dấu."""
    s = unicodedata.normalize("NFD", str(name or ""))
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    return " ".join(s.replace("đ", "d").replace("Đ", "D").lower().split())


def is_excluded_source(name: str) -> bool:
    """True nếu tên nguồn thuộc danh sách loại thẳng (xem EXCLUDE_SOURCE_PATTERNS)."""
    n = _norm_source(name)
    return any(p in n for p in EXCLUDE_SOURCE_PATTERNS)


SOURCE_GROUPS = [
    {
        "key": "DUY",
        "label": "DUY",
        "name_prefix": ["DUY -", "DUY-"],
    },
    {
        "key": "PHUONG_NAM",
        "label": "PHƯƠNG NAM",
        "name_prefix": ["PHƯƠNG NAM -", "PHUONG NAM -", "PHƯƠNG NAM-", "PHUONG NAM-"],
    },
    {
        "key": "WEBSITE",
        "label": "Website",
        "source_ids": ["921043352"],
    },
    {
        "key": "ZALO_OA",
        "label": "Zalo OA",
        "source_ids": ["37931"],
    },
    {
        "key": "HOTLINE",
        "label": "Hotline",
        "source_ids": ["614042808"],
    },
    {
        # Don nhan tin truc tiep qua page Facebook (organic Messenger, KHONG qua ad).
        # Source ID -1 = Pancake builtin "Facebook" generic source.
        "key": "FB_PAGE",
        "label": "Page Facebook",
        "source_ids": ["-1"],
    },
]

# Pancake status codes
# 0=mới, 1=đã duyệt, 2=đã shipped, 3=đã giao, 4=đang hoàn, 5=đã hoàn, 6=đã hủy, 8=đang đóng, 9=pending
STATUS_DELIVERED = 3
STATUS_RETURNING = 4
STATUS_RETURNED  = 5
STATUS_CANCELED  = 6

# Product mapping (case-insensitive key by `variation_info.id` từ Pancake).
# Mỗi mapping = list các (product, qty_per_unit). Giá lấy từ retail_price thật của Pancake,
# mapping chỉ cần biết 1 combo = mấy máy nào.
#
# Mở rộng từ 6 → 13 SP chính (2026-04-19) sau khi inspect Pancake thấy nhiều đơn Website
# bán máy dò D1 Pro/D2/D3/D4/D8 Pro, ghi âm DR4 Plus, định vị DV1 Pro — không match list cũ.
PRODUCT_MAPPING = {
    # ── Máy dò ──
    "d1":         [("D1",         1)],
    "d1 pro":     [("D1 Pro",     1)],
    "d2":         [("D2",         1)],
    "d3":         [("D3",         1)],
    "d4":         [("D4",         1)],
    "d8 pro":     [("D8 Pro",     1)],
    # ── Camera ──
    "da8.1":      [("DA8.1",      1)],
    "da8.1 pro":  [("DA8.1 Pro",  1)],
    # ── Ghi âm ──
    "dr1 new":    [("DR1",        1)],
    "dr1":        [("DR1",        1)],
    "dr4 plus":   [("DR4 Plus",   1)],
    # ── Định vị ──
    "dv1 pro":    [("DV1 Pro",    1)],
    # ── Noma ──
    "noma 911":   [("Noma 911",   1)],
    "noma 922":   [("Noma 922",   1)],
    "noma 250":   [("Noma 250",   1)],
    # ── Combo máy + thẻ nhớ ──
    "combo-058":  [("DA8.1",      1)],  # DA8.1 + 64GB
    "combo-059":  [("DA8.1",      1)],  # DA8.1 + 128GB
    "combo-060":  [("DA8.1 Pro",  1)],  # DA8.1 Pro + 64GB
    "combo-061":  [("DA8.1 Pro",  1)],  # DA8.1 Pro + 128GB
    # ── Combo Noma ──
    "combo-092":  [("Noma 911",   2)],                          # 2 chai Noma 911
    "combo-103":  [("Noma 911",   1), ("Noma 922", 1)],         # 911 + 922
    # ── Combo Định vị (DV2 + Sim) — đếm vào DV1 Pro để có đại diện nhóm Định vị ──
    # (Khi nào user muốn tách DV1/DV2 riêng thì split ra. Hiện chỉ có 1 cột "DV1 Pro")
    "combo-068":  [("DV1 Pro",    1)],
    "combo-096":  [("DV1 Pro",    1)],
}

# Thứ tự cột trong dashboard (từ trái → phải).
# Sắp theo nhóm: Máy dò → Ghi âm → Định vị → Camera → Noma.
PRODUCT_LIST_BASE = [
    "D1", "D1 Pro", "D2", "D3", "D4", "D8 Pro",         # Máy dò (6)
    "DR1", "DR4 Plus",                                    # Ghi âm (2)
    "DV1 Pro",                                            # Định vị (1)
    "DA8.1", "DA8.1 Pro",                                 # Camera (2)
    "Noma 911", "Noma 922", "Noma 250",                   # Noma (3)
]
# = 14 SP gốc · extended thêm từ data/cost-source/skus-extended.json (~33 SKU OTHER)

# Name-based fallback mapping: Pancake product name → list of (canonical_label, qty_per_unit).
# Áp dụng khi code lookup PRODUCT_MAPPING fail. Key đã normalize (lowercase, strip whitespace).
NAME_MAPPING_BASE = {}

def _normalize_pancake_name(name):
    """Lowercase, strip, collapse internal whitespace → 1 space."""
    if not name:
        return ""
    return " ".join(str(name).lower().strip().split())

def _load_extended_skus():
    """Đọc skus-extended.json và build extended PRODUCT_LIST + PRODUCT_MAPPING + NAME_MAPPING.
    Trả về (extended_labels, extended_code_mapping, name_mapping, combo_name_rules)."""
    path = os.path.abspath(os.path.join(
        os.path.dirname(__file__), "..", "data", "cost-source", "skus-extended.json"
    ))
    if not os.path.exists(path):
        return [], {}, {}, []
    try:
        with open(path, "r", encoding="utf-8") as f:
            ext = json.load(f)
    except Exception as e:
        print(f"[WARN] skus-extended.json load failed: {e}", file=sys.stderr)
        return [], {}, {}, []

    labels = []
    code_map = {}
    name_map = {}
    for sku in ext.get("extended_skus", []):
        label = sku["label"]
        labels.append(label)
        # Code-based mapping (xlsx key)
        code_key = sku.get("cost_key")
        if code_key:
            code_map[code_key.lower()] = [(label, 1)]
        # Name-based mapping (Pancake variation name)
        for pn in sku.get("pancake_names", []):
            norm = _normalize_pancake_name(pn)
            if norm:
                name_map[norm] = [(label, 1)]

    # Combo theo MÃ Pancake (17/09/2026): thành phần lấy từ composite_products của API Pancake,
    # mỗi dòng [label, số lượng, là_quà]. Khớp theo mã chắc hơn "tên chứa chuỗi" vì tên combo
    # NOMA đặt rất tuỳ hứng ("COMBO 2 CHAI 230", "NOMA (911+680)", "COPMBO-186"...).
    for code, parts in (ext.get("combo_codes") or {}).items():
        code_map[code.lower()] = [tuple(x) for x in parts]

    # Combo decompositions (theo Pancake name contains pattern)
    combos = ext.get("combos", [])

    # Name aliases — map old Pancake names to existing 14 SP labels
    for alias in ext.get("name_aliases", []):
        rule = alias.get("pancake_name_regex")
        target = alias.get("map_to", [])
        if rule and target:
            # Store as combo for runtime matching
            combos.append({
                "pancake_name_contains": rule,
                "decompose": target,
                "_is_alias": True,
            })

    return labels, code_map, name_map, combos

_EXT_LABELS, _EXT_CODE_MAP, NAME_MAPPING_FALLBACK, COMBO_NAME_RULES = _load_extended_skus()
PRODUCT_LIST = PRODUCT_LIST_BASE + _EXT_LABELS

# Merge extended code map vào PRODUCT_MAPPING gốc (đã định nghĩa ở trên)
for k, v in _EXT_CODE_MAP.items():
    # combo-* lấy thẳng từ Pancake nên được ghi đè bản cứng; mã SP lẻ thì giữ bản cứng.
    if k not in PRODUCT_MAPPING or k.startswith(("combo", "copmbo")):
        PRODUCT_MAPPING[k] = v

def _resolve_pancake_item(code, name):
    """Lookup product label cho 1 line item Pancake.
    Thứ tự ưu tiên: 1) PRODUCT_MAPPING[code], 2) NAME_MAPPING_FALLBACK[name],
    3) COMBO_NAME_RULES (substring match name) → for combos & aliases."""
    if code:
        m = PRODUCT_MAPPING.get(code.lower())
        if m:
            return m
    norm = _normalize_pancake_name(name)
    if norm:
        m = NAME_MAPPING_FALLBACK.get(norm)
        if m:
            return m
        # Combo / alias substring matching
        for rule in COMBO_NAME_RULES:
            pattern = rule.get("pancake_name_contains", "")
            if pattern and _normalize_pancake_name(pattern) in norm:
                return rule.get("decompose")
    return None


def _load_retail_prices():
    """Đọc gia_ban_vnd của 13 SP chính từ data/product-costs.json.

    Dùng để phân bổ doanh thu combo nhiều SP theo retail-price weight
    (vd: combo-103 = Noma 911 + Noma 922 → chia line_rev theo tỉ lệ 199k/199k).
    Fallback {} nếu file thiếu — khi đó aggregate() sẽ chia đều cho mọi entry.
    """
    path = os.path.abspath(os.path.join(
        os.path.dirname(__file__), "..", "data", "product-costs.json"
    ))
    try:
        with open(path, "r", encoding="utf-8") as f:
            costs = json.load(f).get("products", {})
    except Exception as e:
        print(f"[WARN] Khong doc duoc product-costs.json: {e} -> fallback chia deu combo", file=sys.stderr)
        return {}
    out = {}
    for entry in costs.values():
        name  = (entry.get("ma_ten_goi") or "").strip()
        price = entry.get("gia_ban_vnd")
        if name in PRODUCT_LIST and price:
            out[name] = float(price)
    # Giá niêm yết user chốt (sale_price_overrides_vnd) THẮNG xlsx: xlsx Kho tổng cũ và thiếu
    # hẳn 13 mã NOMA mới → không có dòng này thì combo NOMA bị chia đều doanh thu.
    try:
        ext_path = os.path.abspath(os.path.join(
            os.path.dirname(__file__), "..", "data", "cost-source", "skus-extended.json"))
        with open(ext_path, "r", encoding="utf-8") as f:
            sale = json.load(f).get("sale_price_overrides_vnd", {})
        for k, v in sale.items():
            if not k.startswith("_") and isinstance(v, (int, float)) and v > 0:
                out[k] = float(v)
    except Exception as e:
        print(f"[WARN] Khong doc duoc sale_price_overrides_vnd: {e}", file=sys.stderr)
    return out


RETAIL_PRICES = _load_retail_prices()

def _load_cost_prices():
    """{label: giá vốn 1 đơn vị} — để tính GIÁ VỐN THẬT của từng đơn Pancake.

    Nguồn: data/product-costs.json (rút từ xlsx Kho tổng) rồi ĐÈ bằng
    price_overrides_vnd trong data/cost-source/skus-extended.json (giá chủ dự án chốt).
    Thiếu giá thì KHÔNG đoán — dòng đó được đếm vào cogs_missing để báo ra ngoài.
    """
    out = {}
    base = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    try:
        with open(os.path.join(base, "data", "product-costs.json"), "r", encoding="utf-8") as f:
            for entry in json.load(f).get("products", {}).values():
                name = (entry.get("ma_ten_goi") or "").strip()
                gia = entry.get("gia_nhap_vnd")
                if name in PRODUCT_LIST and gia:
                    out[name] = float(gia)
    except Exception as e:
        print(f"[WARN] Khong doc duoc product-costs.json: {e}", file=sys.stderr)
    try:
        with open(os.path.join(base, "data", "cost-source", "skus-extended.json"), "r", encoding="utf-8") as f:
            for k, v in (json.load(f).get("price_overrides_vnd") or {}).items():
                if not k.startswith("_") and isinstance(v, (int, float)) and v > 0:
                    out[k] = float(v)
    except Exception as e:
        print(f"[WARN] Khong doc duoc price_overrides_vnd: {e}", file=sys.stderr)
    return out


COST_PRICES = _load_cost_prices()


def order_cogs(order):
    """(giá vốn đơn, số dòng thiếu giá, số món KHÁCH TRẢ TIỀN) — giá vốn MỌI mặt hàng trong đơn.

    Combo được bung ra thành phần (kể cả chai TẶNG: không thu tiền nhưng vẫn mất hàng),
    đúng bảng combo_codes lấy từ API Pancake. Dòng không tra được giá thì KHÔNG tính 0 im
    lặng mà đếm riêng để dashboard còn cảnh báo.
    """
    tong = 0.0
    thieu = 0
    mon_ban = 0          # đếm món khách TRẢ TIỀN (không tính chai tặng) → phân loại lẻ/combo
    for code, qty, line_rev, name in extract_items(order):
        mapping = _resolve_pancake_item(code, name)
        if not mapping:
            thieu += 1
            continue
        for e in mapping:
            label, per = e[0], e[1]
            la_qua = bool(e[2]) if len(e) > 2 else False
            if not la_qua:
                mon_ban += per * qty
            gia = COST_PRICES.get(label)
            if gia is None:
                thieu += 1
                continue
            tong += gia * per * qty
    return tong, thieu, mon_ban



PAGE_SIZE = 500          # Pancake cho tối đa 500 đơn/page — ít request hơn
MAX_PAGES = 60           # trần page MỖI LÁT thời gian (60 × 500 = 30k đơn/lát)
# Cắt window thành từng lát 7 ngày rồi mới phân trang. Lý do: Pancake phân trang
# sâu rất chậm (đo 2026-08-10: 90 ngày = 92 page, page 1 ~3s nhưng page 80 ~42s
# → cả run >15 phút). Mỗi lát 7 ngày chỉ ~7 page nên page nào cũng ~3s.
CHUNK_DAYS = 7
FETCH_WORKERS = 4        # số lát quét song song (xem fetch_orders_by_group)


def fetch_orders(page=1, page_size=PAGE_SIZE, start_date=None, end_date=None, max_retries=4):
    """Fetch 1 page đơn của shop trong date range (KHÔNG lọc nguồn).

    Lọc nguồn làm ở phía mình (`group_of_order`) thay vì nhờ Pancake, để nguồn
    đơn mới do sale tự tạo không bị rơi ra ngoài dashboard.
    """
    params = [
        ("api_key", API_KEY),
        ("page", page),
        ("page_size", page_size),
        ("status", -1),
        ("updateStatus", "inserted_at"),
        ("option_sort", "inserted_at_desc"),
        ("es_only", "true"),
    ]
    if start_date:
        params.append(("startDateTime", int(start_date.timestamp())))
    if end_date:
        params.append(("endDateTime", int(end_date.timestamp())))

    url = f"{BASE_URL}/shops/{SHOP_ID}/orders/get_orders?{urlencode(params)}"

    for attempt in range(1, max_retries + 1):
        req = urllib.request.Request(url, headers={"Accept": "application/json"}, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=120) as resp:
                raw = resp.read().decode("utf-8")
                return json.loads(raw)
        except urllib.error.HTTPError as e:
            body = e.read().decode("utf-8", errors="ignore")[:200]
            print(f"[WARN] HTTP {e.code} page={page} attempt={attempt}: {body}", file=sys.stderr)
            if e.code in (429, 500, 502, 503, 504) and attempt < max_retries:
                time.sleep(2 ** attempt)
                continue
            return None
        except Exception as e:
            print(f"[WARN] {type(e).__name__} page={page} attempt={attempt}: {e}", file=sys.stderr)
            if attempt < max_retries:
                time.sleep(2 ** attempt)
                continue
            return None
    return None


def group_of_order(order):
    """Trả về key nhóm nguồn của 1 đơn, hoặc None nếu đơn ngoài phạm vi dashboard.

    Ưu tiên theo thứ tự SOURCE_GROUPS: tên nguồn khớp prefix trước, rồi ID nguồn.
    """
    name = (order.get("order_sources_name") or "").strip()
    if is_excluded_source(name):
        return None
    sid = str(order.get("order_sources") if order.get("order_sources") is not None else "").strip()
    for group in SOURCE_GROUPS:
        for p in group.get("name_prefix", []):
            if name.startswith(p):
                return group["key"]
        if sid and sid in group.get("source_ids", []):
            return group["key"]
    return None


def _fetch_one_chunk(args):
    """Quét 1 lát thời gian → (ci, danh sách đơn thô của lát).

    Chạy trong thread (xem FETCH_WORKERS). Không đụng state chung — gộp/dedup
    để phần gọi làm, cho dễ suy luận.
    """
    ci, n_chunks, c_start, c_end = args
    out = []
    failed = False
    page = 1
    consecutive_fails = 0
    while page <= MAX_PAGES:
        data = fetch_orders(page=page, start_date=c_start, end_date=c_end)
        if data is None:
            consecutive_fails += 1
            if consecutive_fails >= 3:
                print(f"[WARN] lát {ci}: 3 page fail liên tiếp, bỏ qua phần còn lại của lát",
                      file=sys.stderr)
                failed = True
                break
            page += 1
            time.sleep(3)
            continue
        consecutive_fails = 0
        batch = data.get("data") or data.get("orders") or []
        if not batch:
            break
        out.extend(batch)
        if len(batch) < PAGE_SIZE:
            break
        page += 1
        time.sleep(0.3)
    else:
        print(f"[WARN] lát {ci}: chạm trần {MAX_PAGES} page", file=sys.stderr)

    print(f"[INFO] lát {ci}/{n_chunks} {c_start.date()} → {c_end.date()}: {len(out)} đơn"
          + (" [LỖI FETCH]" if failed else ""), flush=True)
    return ci, out, failed


def fetch_orders_by_group(start_dt, end_dt):
    """Fetch TẤT CẢ đơn của shop trong date range → dict {group_key: [orders]}.

    Quét theo từng lát CHUNK_DAYS ngày (tránh phân trang sâu, xem CHUNK_DAYS),
    FETCH_WORKERS lát chạy song song — runner GitHub gọi Pancake chậm hơn máy
    local ~4 lần, chạy tuần tự thì quá 25 phút và bị hủy giữa chừng (đo
    2026-08-10: run #31353785425 chết ở lát 12/13).
    Đơn ngoài 6 nhóm bị bỏ ngay khi gộp — window 90 ngày có ~46k đơn nhưng chỉ
    ~10k thuộc nhóm nào đó. Dedup theo order.id để phòng trùng ở ranh giới lát.
    Đơn không thuộc nhóm nào được in ra cuối log theo tên nguồn — để phát hiện
    sớm nguồn mới đặt tên sai quy ước.
    """
    by_group = {g["key"]: [] for g in SOURCE_GROUPS}
    skipped = {}
    seen_ids = set()
    total_seen = 0

    chunks = []
    cur = start_dt
    while cur < end_dt:
        nxt = min(cur + timedelta(days=CHUNK_DAYS), end_dt)
        chunks.append((cur, nxt))
        cur = nxt

    jobs = [(ci, len(chunks), c_start, c_end)
            for ci, (c_start, c_end) in enumerate(chunks, 1)]
    with ThreadPoolExecutor(max_workers=FETCH_WORKERS) as pool:
        results = list(pool.map(_fetch_one_chunk, jobs))

    # Gộp theo đúng thứ tự lát để kết quả không phụ thuộc thread nào xong trước
    failed_chunks = sorted(ci for ci, _o, f in results if f)
    for _ci, orders, _f in sorted(results, key=lambda r: r[0]):
        for o in orders:
            oid = o.get("id")
            if oid is not None:
                if oid in seen_ids:
                    continue
                seen_ids.add(oid)
            total_seen += 1
            key = group_of_order(o)
            if key:
                by_group[key].append(o)
            else:
                nm = (o.get("order_sources_name") or "(none)").strip()
                skipped[nm] = skipped.get(nm, 0) + 1

    print(f"\n[INFO] Tổng quét {total_seen} đơn → giữ "
          f"{sum(len(v) for v in by_group.values())} đơn thuộc {len(SOURCE_GROUPS)} nhóm")
    if skipped:
        print("[INFO] Nguồn NGOÀI dashboard (bỏ qua):")
        for nm, c in sorted(skipped.items(), key=lambda kv: -kv[1]):
            print(f"    {nm:40s} {c:6d} đơn")
    return by_group, failed_chunks


# Landing gửi đơn THẲNG vào Pancake, không qua D1 của CRM như 680/350/230/120 — nên
# bảng "Đơn đăng ký landing" đọc gói của nó từ đơn POS (nguồn "DUY - NOMA 922",
# "PHƯƠNG NAM - NOMA 922"). Gói suy từ SẢN PHẨM trong đơn (combo Pancake đã bung ra
# thành phần qua PRODUCT_MAPPING), không suy từ giá: 911+922 và 2×922 cùng 438K.
#   combos — {(số chai main, số chai partner): (mã gói landing, nhãn)}; khớp bảng
#            PRICING của landing (noma922-landing/functions/api/order.js).
#   gifts  — chai tặng, bỏ ra khi xét gói. Luật 11/11/2026: gói từ 2 chai dưới 400K tặng 1 chai
#            NOMA 230, gói từ 400K tặng 1 chai NOMA 680 (trước đó 110/955 theo luật 24/09/2026 — giữ để đơn cũ vẫn xếp đúng).
# Đơn có thêm sản phẩm khác (sale bán kèm) → gói "khac", vẫn tính đơn + doanh thu.
LANDING_POS = {
    "noma922": {
        "source_re": r"noma\s*922",
        "main": "Noma 922",
        "partner": "Noma 911",
        "gifts": ["Noma 680", "Noma 230", "Noma 955", "Noma 110"],
        "combos": {
            (1, 0): ("le-922",        "1 chai NOMA 922 phủ nano kính"),
            (2, 0): ("combo-2x922",   "2 chai NOMA 922 phủ nano kính"),
            (1, 1): ("combo-911-922", "NOMA 911 tẩy ố kính + NOMA 922 phủ nano kính"),
            (0, 1): ("le-911",        "1 chai NOMA 911 tẩy ố kính"),
        },
        # 30/12/2026: landing thay gói 2 chai 922 bằng 922 + bộ 686 (giá mua kèm 199K).
        # Đúng 1 chai main + 1 đơn vị sản phẩm này, không kèm gì khác.
        "with_one": {
            "Noma 686": ("combo-922-686", "NOMA 922 phủ nano kính + NOMA 686 vệ sinh & dưỡng ghế da"),
        },
    },
    # NOMA 880 (26/10/2026): landing chỉ bán theo SỐ HỘP 880, không ghép SP khác. Quà đổi
    # qua các đợt 250 → 692 → 120 → 955 (luật 24/09/2026) — đều là quà, không tính vào gói.
    # Gói 3 hộp đã bỏ từ 29/08/2026, giữ để đơn cũ vẫn xếp đúng.
    "noma880": {
        "source_re": r"noma\s*880",
        "main": "Noma 880",
        "partner": None,
        "gifts": ["Noma 680", "Noma 230", "Noma 955", "Noma 110", "Noma 250", "Noma 692", "Noma 120"],
        "combos": {
            (1, 0): ("le-880",      "1 hộp NOMA 880 phủ tinh thể bảo vệ sơn xe"),
            (2, 0): ("combo-2x880", "2 hộp NOMA 880 phủ tinh thể bảo vệ sơn xe"),
            (3, 0): ("combo-3x880", "3 hộp NOMA 880 (gói cũ, bỏ 29/08)"),
        },
    },
}


def landing_combo_of_order(order, cfg):
    """→ (mã gói, nhãn gói, có quà) của 1 đơn POS theo bảng gói của landing."""
    units, gift = Counter(), False
    for code, qty, _rev, name in extract_items(order):
        for label, per, *rest in (_resolve_pancake_item(code, name) or [("?" + (name or code), 1)]):
            if (rest and rest[0]) or label in cfg["gifts"]:
                gift = True
                continue
            units[label] += qty * per
    m, p = units.pop(cfg["main"], 0), units.pop(cfg["partner"], 0)
    if not units and (m, p) in cfg["combos"]:
        k, lbl = cfg["combos"][(m, p)]
        return k, lbl, gift
    if (m, p) == (1, 0) and len(units) == 1:
        extra, n = next(iter(units.items()))
        if n == 1 and extra in cfg.get("with_one", {}):
            k, lbl = cfg["with_one"][extra]
            return k, lbl, gift
    return "khac", "Gói khác (sale bán kèm / sửa đơn)", gift


def build_landing_pos_orders(orders, cfg):
    """Đơn POS của landing (lọc theo tên nguồn) → list gọn {d, s, st, cod, combo, label, gift, c}.

    c = số thứ tự khách theo SĐT (để đếm khách duy nhất), KHÔNG ghi SĐT ra file web.
    """
    rx = re.compile(cfg["source_re"], re.I)
    out, khach = [], {}
    for o in orders:
        src = o.get("order_sources_name") or ""
        if not rx.search(src):
            continue
        try:
            dt = datetime.fromisoformat((o.get("inserted_at") or "")[:26]).replace(tzinfo=timezone.utc)
        except ValueError:
            continue
        combo, label, gift = landing_combo_of_order(o, cfg)
        p9 = extract_order_phone(o) or ("#" + str(o.get("id")))
        out.append({
            "c": khach.setdefault(p9, len(khach) + 1),
            "d": (dt + timedelta(hours=7)).date().isoformat(),
            "s": "pn" if _norm_source(src).startswith("phuong nam") else "duy",
            "st": o.get("status"),
            "cod": order_revenue(o),
            "combo": combo,
            "label": label,
            "gift": gift,
        })
    out.sort(key=lambda r: r["d"])
    return out


def phone_last9(s):
    """Lấy 9 số cuối của phone — dùng làm key join với CRM contact.
    Trùng logic với scripts/fetch_pancake_crm_contacts.py."""
    if not s or not isinstance(s, str):
        return None
    digits = "".join(ch for ch in s if ch.isdigit())
    if len(digits) < 9:
        return None
    return digits[-9:]


def extract_order_phone(o):
    """Bóc phone của khách từ 1 order Pancake POS.
    Pancake trả phone ở nhiều chỗ tùy origin đơn — thử fallback chain.
    Return phone_last9 (9 số) hoặc None nếu không tìm thấy."""
    candidates = []
    # 1. Field flat trên order
    for k in ("bill_phone_number", "phone_number", "phone"):
        v = o.get(k)
        if v:
            candidates.append(v)
    # 2. customer object
    cust = o.get("customer") or {}
    for k in ("phone_number", "phone"):
        v = cust.get(k)
        if v:
            candidates.append(v)
    # phone_numbers (list)
    pn = cust.get("phone_numbers")
    if isinstance(pn, list):
        for v in pn:
            if v:
                candidates.append(v if isinstance(v, str) else v.get("phone_number") or v.get("number"))
    # 3. shipping_address
    sa = o.get("shipping_address") or {}
    for k in ("phone_number", "phone"):
        v = sa.get(k)
        if v:
            candidates.append(v)
    for c in candidates:
        p9 = phone_last9(c)
        if p9:
            return p9
    return None


def _num(v, default=0.0):
    """Parse float an toàn — giữ số lẻ (KHÔNG int-truncate). Dùng để khớp Pancake POS."""
    if v is None or v == "":
        return default
    try:
        return float(v)
    except (TypeError, ValueError):
        return default


def order_revenue(order):
    """
    Doanh thu per order = SỐ TIỀN COD của đơn (đúng cột "doanh số" trên Pancake POS).
    (QUYẾT 2026-07-15, đã kiểm chứng trên data thật cả 3 nguồn Duy/Phương Nam/Website:
     sum(cod) khớp Pancake TUYỆT ĐỐI.)
    Dùng THẲNG trường cod — kể cả cod=0 (đơn trả trước / giá trị 0) thì tính 0,
    KHÔNG fallback sang total_price/after_sub (fallback sẽ thổi các đơn cod=0 lên,
    làm Website lệch +497k so Pancake). Trả về float (giữ số lẻ).
    """
    # 20/11/2026 — CỘNG THÊM TIỀN TRẢ TRƯỚC (`prepaid`). Đơn khách chuyển khoản trước có
    # cod=0 (hoặc cod = phần còn lại sau khi cọc) nên chỉ lấy cod là MẤT phần đã trả: đơn
    # Hotline #198228 trả trước 8.000.000đ bị tính 0đ, đơn Page #193013 trả trước 416.000đ
    # cũng 0đ. POS hiện riêng "COD" và "Trả trước" ở chân danh sách; doanh số = tổng hai số.
    # Chỉ dùng `prepaid` — `transfer_money` là CÙNG khoản đó (đo: hai trường luôn bằng nhau),
    # cộng cả hai là đếm đôi. Vẫn KHÔNG fallback sang total_price: đơn cod=0 và không trả
    # trước (đơn 0đ/quà) vẫn là 0đ — giữ nguyên bài học +497k Website.
    cod = 0.0
    for key in ("cod", "cod_amount", "total_cod"):
        v = order.get(key)
        if v is not None:
            cod = _num(v)
            break
    return cod + _num(order.get("prepaid"), 0)


def extract_items(order):
    """Return list of (code, quantity, line_revenue) from line items.

    SKU code priority (theo phát hiện 2026-04-19):
      1. variation_info.id          ← thật sự chứa SKU code (vd: "D1 Pro", "DR1 New", "COMBO-092")
                                       cho các đơn manual / website / hotline
      2. variation_info.display_id  ← rỗng cho đa số đơn manual, có cho 1 số đơn sàn
      3. product.display_id         ← fallback nếu line không có variation
      4. line.display_id            ← rất rare, fallback cuối

    line_revenue priority (để khớp COD đến số lẻ, KHÔNG int-truncate):
      1. li.total_price_after_sub_discount   — line net revenue (sau chiết khấu dòng)
      2. li.total_price                      — line gross
      3. variation_info.retail_price × qty   — fallback list-price
    """
    items = []
    for li in (order.get("items") or order.get("order_items") or []):
        vi = li.get("variation_info") or {}
        prod = li.get("product") or {}
        code = (
            vi.get("id")
            or vi.get("display_id")
            or prod.get("display_id")
            or li.get("display_id")
        )
        qty = int(_num(li.get("quantity", 1), 1) or 1)

        line_rev = None
        for key in ("total_price_after_sub_discount", "total_price", "price_after_discount"):
            v = li.get(key)
            if v is not None and _num(v, 0) > 0:
                line_rev = _num(v)
                break
        if line_rev is None:
            retail = _num(vi.get("retail_price") or li.get("price") or 0)
            line_rev = retail * qty

        # Lấy thêm name để log unmapped variations (audit SP ngoài PRODUCT_MAPPING)
        name = (vi.get("name") or prod.get("name") or "").strip()
        if code:
            items.append((str(code).strip(), qty, line_rev, name))
    return items


# Dict tích lũy các variation codes KHÔNG có trong PRODUCT_MAPPING (audit mode)
# Format: {code_lower: {"name": str, "count_orders": int, "total_units": int, "total_revenue": float}}
UNMAPPED_VARIATIONS = {}


def empty_bucket():
    return {
        p: {
            "total": 0.0,           # doanh thu FLOAT (giữ số lẻ)
            "orders": 0,
            "units": 0,
            "by_date": {},          # {date: revenue}
            "orders_by_date": {},   # {date: orders_count}
            "units_by_date": {},    # {date: units_count}  ← MỚI cho tính Giá nhập × SL theo range
        }
        for p in PRODUCT_LIST
    }


def merge_buckets(*bucket_dicts):
    """Gộp nhiều per-product bucket dict thành 1 (cộng dồn total/orders/units/by_date/orders_by_date/units_by_date)."""
    result = empty_bucket()
    for bucket in bucket_dicts:
        for p in PRODUCT_LIST:
            src = bucket[p]
            dst = result[p]
            dst["total"]  += src["total"]
            dst["orders"] += src["orders"]
            dst["units"]  += src["units"]
            for date, amount in src["by_date"].items():
                dst["by_date"][date] = dst["by_date"].get(date, 0) + amount
            for date, cnt in (src.get("orders_by_date") or {}).items():
                dst["orders_by_date"][date] = dst["orders_by_date"].get(date, 0) + cnt
            for date, u in (src.get("units_by_date") or {}).items():
                dst["units_by_date"][date] = dst["units_by_date"].get(date, 0) + u
    return result


def aggregate_by_source(orders):
    """{tên nguồn: {orders_by_date, revenue_by_status_by_date}} — doanh thu tách theo NGUỒN ĐƠN.

    Vì sao cần (chủ dự án chốt 19/08/2026): nguồn đơn Pancake đặt theo quy ước
    "<NHÂN SỰ> - <SẢN PHẨM>" — "DUY - NOMA 230", "PHƯƠNG NAM - DR1", "DUY - NOMA 911
    MESSENGER". Đây là cách duy nhất biết doanh thu của MỘT SẢN PHẨM thuộc về AI:
      · Cộng dòng sản phẩm trong đơn thì dòng lấy giá niêm yết → tổng cao hơn tiền khách
        trả thật ~3,6% (chiết khấu cấp đơn không phản ánh xuống dòng).
      · Và SKU ngoài danh mục POS (dòng NOMA chăm xe 120/230/350/680) không có dòng nào
        để cộng, nên nhìn như "chi quảng cáo mà không ra doanh thu".
    Số ở đây dùng CÙNG order_revenue() với mọi chỗ khác, nên cộng lại khớp cột doanh thu
    của nhóm.

    KHÔNG diễn giải tên nguồn ở đây — chỉ trả về tên thô. Việc suy ra sản phẩm để phía
    dashboard làm, để mỗi khi sale đặt tên nguồn kiểu mới thì chỉ sửa một chỗ.
    """
    out = {}
    for o in orders:
        name = (o.get("order_sources_name") or "").strip() or "(không tên)"
        status = o.get("status")
        if status == STATUS_DELIVERED:
            bucket_key = "delivered"
        elif status == STATUS_RETURNING:
            bucket_key = "returning"
        elif status == STATUS_RETURNED:
            bucket_key = "returned"
        elif status == STATUS_CANCELED:
            bucket_key = "canceled"
        else:
            bucket_key = "other"

        inserted_at = o.get("inserted_at") or o.get("created_at") or ""
        date = "unknown"
        if inserted_at:
            try:
                _dt = datetime.fromisoformat(inserted_at[:26]).replace(tzinfo=timezone.utc)
                date = (_dt + timedelta(hours=7)).date().isoformat()
            except Exception:
                date = inserted_at[:10]

        e = out.setdefault(name, {
            "orders_by_date": {},
            "revenue_by_status_by_date": {},
            # Số ĐƠN theo trạng thái (thêm 19/08/2026) — để tính TỈ LỆ HOÀN theo số đơn,
            # song song với tỉ lệ hoàn theo tiền. Hai con số này lệch nhau là chuyện thường
            # (đơn hoàn thường là đơn giá trị cao/thấp bất thường), nên phải có cả hai mới
            # nói được câu "hoàn nhiều" là hoàn nhiều tiền hay hoàn nhiều đơn.
            "orders_by_status_by_date": {},
            # GIÁ VỐN THẬT của đơn Pancake (18/09/2026) — cộng mọi mặt hàng trong đơn, combo
            # bung ra thành phần, chai tặng cũng tính. Để công cụ "ROAS mục tiêu" dùng số
            # thống kê thật thay vì suy từ gói mua trên landing.
            "cogs_by_status_by_date": {},
            "cogs_missing_lines": 0,
            # Tách ĐƠN LẺ (1 món khách trả tiền) và ĐƠN COMBO (từ 2 món trở lên) — chai tặng
            # KHÔNG tính là món. Cần vì trung bình gộp che mất chuyện đơn lẻ và đơn combo có
            # kinh tế khác hẳn nhau: cùng một mức ROAS, đơn lẻ tiền quảng cáo thấp hơn nhưng
            # lãi tuyệt đối cũng thấp hơn.
            "mix": {
                "le":    {"orders_by_date": {}, "revenue_by_status_by_date": {}, "cogs_by_status_by_date": {}},
                "combo": {"orders_by_date": {}, "revenue_by_status_by_date": {}, "cogs_by_status_by_date": {}},
            },
        })
        e["orders_by_date"][date] = e["orders_by_date"].get(date, 0) + 1
        rv = e["revenue_by_status_by_date"].setdefault(bucket_key, {})
        rv[date] = rv.get(date, 0.0) + order_revenue(o)
        oc = e["orders_by_status_by_date"].setdefault(bucket_key, {})
        oc[date] = oc.get(date, 0) + 1
        cogs, thieu, mon_ban = order_cogs(o)
        cg = e["cogs_by_status_by_date"].setdefault(bucket_key, {})
        cg[date] = cg.get(date, 0.0) + cogs
        e["cogs_missing_lines"] += thieu

        loai = "combo" if mon_ban >= 2 else "le"
        mx = e["mix"][loai]
        mx["orders_by_date"][date] = mx["orders_by_date"].get(date, 0) + 1
        mr = mx["revenue_by_status_by_date"].setdefault(bucket_key, {})
        mr[date] = mr.get(date, 0.0) + order_revenue(o)
        mc = mx["cogs_by_status_by_date"].setdefault(bucket_key, {})
        mc[date] = mc.get(date, 0.0) + cogs
    return out


def aggregate(orders):
    """Aggregate orders vào 5 bucket theo status Pancake.

    Returns:
        buckets                         — {status_key: per_product_bucket}
        summary                         — {status_key: {orders, total}}
        total_orders                    — int tổng số đơn raw
        total_orders_by_date            — {date: orders_count} cấp nhóm (tất cả status)
        order_revenue_by_status_by_date — {status_key: {date: revenue}} cấp nhóm.
            MỚI: tổng `total_price_after_sub_discount` của đơn — KHÔNG phụ thuộc 6 SP chính.
            Dùng để tính "doanh thu tổng thực thu" khớp với Pancake aggs (cod+prepaid).
    """
    buckets = {
        "delivered": empty_bucket(),   # 3 — Đã giao
        "returning": empty_bucket(),   # 4 — Đang hoàn
        "returned":  empty_bucket(),   # 5 — Đã hoàn
        "canceled":  empty_bucket(),   # 6 — Đã hủy
        "other":     empty_bucket(),   # 0/1/2/8/9 — Đang xử lý
    }
    summary = {k: {"orders": 0, "total": 0.0} for k in buckets.keys()}
    total_orders = 0
    total_orders_by_date = {}  # date → số đơn bất kể status, để UI lọc theo dateRange
    # MỚI: {status: {date: doanh thu}} — dùng COD của đơn (float). Khớp Pancake POS cột COD.
    order_revenue_by_status_by_date = {k: {} for k in buckets.keys()}
    # MỚI: {status: {date: orders_count}} — số đơn THEO STATUS theo ngày.
    order_count_by_status_by_date = {k: {} for k in buckets.keys()}

    for o in orders:
        total_orders += 1
        status = o.get("status")
        if status == STATUS_DELIVERED:
            bucket_key = "delivered"
        elif status == STATUS_RETURNING:
            bucket_key = "returning"
        elif status == STATUS_RETURNED:
            bucket_key = "returned"
        elif status == STATUS_CANCELED:
            bucket_key = "canceled"
        else:
            bucket_key = "other"

        bucket = buckets[bucket_key]
        # Order total — ưu tiên cột COD Pancake (float, không làm tròn)
        order_total = order_revenue(o)
        summary[bucket_key]["orders"] += 1
        summary[bucket_key]["total"] += order_total

        inserted_at = o.get("inserted_at") or o.get("created_at") or ""
        # Bucket theo VN date (UTC+7) — Pancake tra inserted_at o UTC.
        # Truoc 2026-05-20 buckets theo inserted_at[:10] (UTC date) → lech ±1 ngay
        # cho don dat sau 17:00 UTC. Fix: parse ISO va shift +7h sang VN.
        date = "unknown"
        if inserted_at:
            try:
                _dt = datetime.fromisoformat(inserted_at[:26]).replace(tzinfo=timezone.utc)
                date = (_dt + timedelta(hours=7)).date().isoformat()
            except Exception:
                date = inserted_at[:10]
        total_orders_by_date[date] = total_orders_by_date.get(date, 0) + 1
        # Gộp doanh thu + số đơn vào status+date map
        order_revenue_by_status_by_date[bucket_key][date] = \
            order_revenue_by_status_by_date[bucket_key].get(date, 0.0) + order_total
        order_count_by_status_by_date[bucket_key][date] = \
            order_count_by_status_by_date[bucket_key].get(date, 0) + 1

        products_in_order = set()
        for code, qty, line_rev, name in extract_items(o):
            # Fallback chain: PRODUCT_MAPPING (code) → NAME_MAPPING_FALLBACK (name) → COMBO_NAME_RULES.
            # Giúp cover các SKU ngoài xlsx (user cung cấp giá qua skus-extended.json).
            mapping = _resolve_pancake_item(code, name)
            if not mapping:
                # AUDIT: log SP ngoài PRODUCT_MAPPING để sau bổ sung
                key = code.lower()
                if key not in UNMAPPED_VARIATIONS:
                    UNMAPPED_VARIATIONS[key] = {
                        "code": code,
                        "name": name,
                        "count_line_items": 0,
                        "total_units": 0,
                        "total_revenue": 0.0,
                    }
                UNMAPPED_VARIATIONS[key]["count_line_items"] += 1
                UNMAPPED_VARIATIONS[key]["total_units"] += qty
                UNMAPPED_VARIATIONS[key]["total_revenue"] += float(line_rev)
                # Cập nhật name nếu entry trước đó chưa có
                if not UNMAPPED_VARIATIONS[key]["name"] and name:
                    UNMAPPED_VARIATIONS[key]["name"] = name
                continue
            # Phân bổ line_rev của combo theo retail_price × qty_per_unit của từng SP component.
            # Combo 1 SP (vd combo-058 DA8.1+thẻ nhớ, combo-092 2 chai 911) → full line_rev về SP đó.
            # Combo nhiều SP (vd combo-103 = 911+922) → chia theo retail price (911=199k, 922=199k → 50/50).
            # Fallback chia đều nếu thiếu retail price. Đổi từ logic cũ "idx 0 nhận full, idx sau = 0"
            # vì logic cũ làm doanh thu Noma 922 bị 0 trong combo-103, không khớp units × giá_bán.
            # Dòng thứ 3 (tuỳ chọn) = là_quà: món tặng trong combo "... TẶNG 230" vẫn cộng số
            # lượng để trừ giá vốn, nhưng KHÔNG được ăn phần doanh thu — khách không trả tiền nó.
            mapping = [(e[0], e[1], bool(e[2]) if len(e) > 2 else False) for e in mapping]
            weights = [
                0.0 if is_gift else RETAIL_PRICES.get(product, 0.0) * qty_per_unit
                for product, qty_per_unit, is_gift in mapping
            ]
            total_weight = sum(weights)
            paid = [i for i, e in enumerate(mapping) if not e[2]] or list(range(len(mapping)))
            n_entries = len(mapping)
            for idx, (product, qty_per_unit, is_gift) in enumerate(mapping):
                total_units = qty_per_unit * qty
                if n_entries == 1:
                    revenue = float(line_rev)
                elif total_weight > 0:
                    revenue = float(line_rev) * (weights[idx] / total_weight)
                else:
                    revenue = float(line_rev) / len(paid) if idx in paid else 0.0
                bucket[product]["total"] += revenue
                bucket[product]["units"] += total_units
                bucket[product]["by_date"][date] = bucket[product]["by_date"].get(date, 0.0) + revenue
                bucket[product]["units_by_date"][date] = (
                    bucket[product]["units_by_date"].get(date, 0) + total_units
                )
                if not is_gift:          # quà tặng không tính là 1 đơn của SP đó
                    products_in_order.add(product)

        # Đếm orders per product (tổng) + orders per product PER DATE
        for p in products_in_order:
            bucket[p]["orders"] += 1
            bucket[p]["orders_by_date"][date] = bucket[p]["orders_by_date"].get(date, 0) + 1

    return (buckets, summary, total_orders, total_orders_by_date,
            order_revenue_by_status_by_date, order_count_by_status_by_date)


# ── 9 period chuẩn khớp UI (today/yesterday/this_week/last_week/this_month/last_month/last_7d/last_30d/last_90d) ──
PERIOD_LABELS_9 = {
    "today":      "Hôm nay",
    "yesterday":  "Hôm qua",
    "this_week":  "Tuần này",
    "last_week":  "Tuần trước",
    "this_month": "Tháng này",
    "last_month": "Tháng trước",
    "last_7d":    "7 ngày qua",
    "last_30d":   "30 ngày qua",
    "last_90d":   "90 ngày qua",
}


def _compute_period_dates_9(today_vn):
    """Tính date_range cho 9 period, theo ngày VN."""
    y = today_vn - timedelta(days=1)
    # Tuần này: Monday → today_vn (Mon=0, Sun=6)
    wd = today_vn.weekday()
    mon_this = today_vn - timedelta(days=wd)
    # Tuần trước: Monday tuần trước → Sunday tuần trước
    mon_last = mon_this - timedelta(days=7)
    sun_last = mon_this - timedelta(days=1)
    # Tháng này + tháng trước
    first_this_month = today_vn.replace(day=1)
    last_prev_month_day = first_this_month - timedelta(days=1)
    first_prev_month = last_prev_month_day.replace(day=1)
    return {
        "today":      (today_vn.isoformat(),        today_vn.isoformat()),
        "yesterday":  (y.isoformat(),                y.isoformat()),
        "this_week":  (mon_this.isoformat(),         today_vn.isoformat()),
        "last_week":  (mon_last.isoformat(),         sun_last.isoformat()),
        "this_month": (first_this_month.isoformat(), today_vn.isoformat()),
        "last_month": (first_prev_month.isoformat(), last_prev_month_day.isoformat()),
        "last_7d":    ((y - timedelta(days=6)).isoformat(),  y.isoformat()),
        "last_30d":   ((y - timedelta(days=29)).isoformat(), y.isoformat()),
        "last_90d":   ((y - timedelta(days=89)).isoformat(), y.isoformat()),
    }


# ── Build top products from raw orders (3 nguồn Website+Zalo+Hotline, tất cả SKU) ──
# Khác với `products` aggregate bị giới hạn bởi PRODUCT_MAPPING (13 SP) — function này
# gom TẤT CẢ variation.name xuất hiện trong đơn, cho 5 period chuẩn (yesterday/7d/tháng
# này/30d/90d) tính theo ngày VN. Dùng để hiển thị bảng "Top sản phẩm trong kỳ" chính
# xác 100% với POS, không silent-drop SP như DT2/DV1 mini/DR8/A002/...
def build_top_products_website_by_period(orders_list, today_vn, top_n=10):
    """Aggregate top products cho 3 nguồn Web+Zalo+Hotline theo 5 period (ngày VN).

    Logic (2026-04-24 update): LẤY TẤT CẢ ĐƠN (không loại trừ hoàn/huỷ/đang gửi).
    User request: "Lấy doanh thu của toàn bộ các đơn hàng, cột trạng thái không cần đắn đo.
    Bộ lọc website trên trình duyệt có bao nhiêu đơn thì lấy hết. Hoàn huỷ là của bộ phận khác."

    orders_list: list of orders đã fetch từ 3 nguồn Website+ZaloOA+Hotline
    today_vn: date object giờ VN
    top_n: số SP tối đa trả về mỗi period (default 10)
    """
    INCLUDE_ST = None   # None = không filter, lấy tất cả status
    EXCLUDE_ST = set()  # Không exclude gì

    periods = _compute_period_dates_9(today_vn)
    labels = PERIOD_LABELS_9

    # Pre-compute VN date cho mỗi đơn (parse 1 lần, reuse cho 9 period)
    orders_with_vn_date = []
    for o in orders_list:
        # 2026-04-24: KHÔNG filter status — lấy tất cả đơn
        ins_str = (o.get("inserted_at") or "")[:26]
        if not ins_str:
            continue
        try:
            dt_utc = datetime.fromisoformat(ins_str).replace(tzinfo=timezone.utc)
        except Exception:
            continue
        vn_date = (dt_utc + timedelta(hours=7)).date().isoformat()
        orders_with_vn_date.append((vn_date, o))

    result = {}
    for pk, (pstart, pend) in periods.items():
        prod_agg = {}   # name -> {revenue, units, order_ids(set)}
        order_ids_in_period = set()
        total_rev = 0.0

        for vn_date, o in orders_with_vn_date:
            if not (pstart <= vn_date <= pend):
                continue
            order_id = o.get("id")
            order_ids_in_period.add(order_id)
            total_rev += order_revenue(o)

            for li in (o.get("items") or []):
                vi = li.get("variation_info") or {}
                prod = li.get("product") or {}
                # Ưu tiên name (dễ đọc), fallback id/display_id nếu name rỗng
                name = (vi.get("name") or prod.get("name") or "").strip()
                if not name:
                    code = vi.get("id") or li.get("display_id") or ""
                    name = str(code).strip()
                if not name:
                    continue
                qty = int(_num(li.get("quantity", 1), 1) or 1)

                line_rev = 0.0
                for key in ("total_price_after_sub_discount", "total_price"):
                    v = li.get(key)
                    if v is not None and _num(v, 0) > 0:
                        line_rev = _num(v)
                        break
                if line_rev == 0.0:
                    retail = _num(vi.get("retail_price") or li.get("price") or 0)
                    line_rev = retail * qty

                if name not in prod_agg:
                    prod_agg[name] = {"revenue": 0.0, "units": 0, "order_ids": set()}
                prod_agg[name]["revenue"] += line_rev
                prod_agg[name]["units"] += qty
                prod_agg[name]["order_ids"].add(order_id)

        items = [
            {
                "product": n,
                "revenue": round(a["revenue"]),
                "orders":  len(a["order_ids"]),
                "units":   a["units"],
            }
            for n, a in prod_agg.items()
        ]
        items.sort(key=lambda x: x["revenue"], reverse=True)

        result[pk] = {
            "label":        labels[pk],
            "date_range":   {"start": pstart, "end": pend},
            "total_revenue": round(total_rev),
            "total_orders":  len(order_ids_in_period),
            "top_products":  items[:top_n],
        }
    return result


# ── Build category breakdown per period (3 nguồn Web+Zalo+Hotline, 9 nhóm chuẩn) ─
def build_category_breakdown_by_period(orders_list, today_vn):
    """Aggregate doanh thu theo 9 nhóm sản phẩm cho 5 period.

    Logic (2026-04-24 update): LẤY TẤT CẢ ĐƠN (không loại trừ hoàn/huỷ/đang gửi).
    User request: bộ phận khác xử lý hoàn huỷ, phân tích quảng cáo cần doanh thu tổng.

    Return:
      {period_key: {
         "label", "date_range", "total_revenue", "total_orders",
         "categories": { "MAY_DO": {revenue, orders, units, top_products}, ... }
      }}
    """
    # 2026-04-24: KHÔNG filter status
    INCLUDE_ST = None
    EXCLUDE_ST = set()

    periods = _compute_period_dates_9(today_vn)
    labels = PERIOD_LABELS_9

    # Pre-compute VN date + classify cho mỗi order/item
    processed = []  # list of (vn_date, order_id, order_items_with_category)
    for o in orders_list:
        # 2026-04-24: KHÔNG filter status — lấy tất cả đơn
        ins_str = (o.get("inserted_at") or "")[:26]
        if not ins_str:
            continue
        try:
            dt_utc = datetime.fromisoformat(ins_str).replace(tzinfo=timezone.utc)
        except Exception:
            continue
        vn_date = (dt_utc + timedelta(hours=7)).date().isoformat()
        order_id = o.get("id")

        items_classified = []
        for li in (o.get("items") or []):
            vi = li.get("variation_info") or {}
            prod = li.get("product") or {}
            name = (vi.get("name") or prod.get("name") or "").strip()
            if not name:
                code = vi.get("id") or li.get("display_id") or ""
                name = str(code).strip()
            if not name:
                continue

            qty = int(_num(li.get("quantity", 1), 1) or 1)
            line_rev = 0.0
            for key in ("total_price_after_sub_discount", "total_price"):
                v = li.get(key)
                if v is not None and _num(v, 0) > 0:
                    line_rev = _num(v)
                    break
            if line_rev == 0.0:
                retail = _num(vi.get("retail_price") or li.get("price") or 0)
                line_rev = retail * qty

            cat = classify_sku(name)
            items_classified.append({
                "name": name, "qty": qty, "revenue": line_rev, "category": cat,
            })

        processed.append((vn_date, order_id, items_classified))

    result = {}
    for pk, (pstart, pend) in periods.items():
        # Init all 9 categories
        cats = {ck: {"revenue": 0.0, "order_ids": set(), "units": 0, "products": {}}
                for ck, _ in CATEGORY_ORDER}
        all_order_ids = set()
        total_rev = 0.0

        for vn_date, order_id, items in processed:
            if not (pstart <= vn_date <= pend):
                continue
            all_order_ids.add(order_id)
            for it in items:
                cat = it["category"]
                c = cats[cat]
                c["revenue"] += it["revenue"]
                c["order_ids"].add(order_id)
                c["units"] += it["qty"]
                total_rev += it["revenue"]
                # aggregate top SP trong category
                pname = it["name"]
                if pname not in c["products"]:
                    c["products"][pname] = {"revenue": 0.0, "orders": set(), "units": 0}
                c["products"][pname]["revenue"] += it["revenue"]
                c["products"][pname]["orders"].add(order_id)
                c["products"][pname]["units"] += it["qty"]

        # Finalize
        out_cats = {}
        for ck, label in CATEGORY_ORDER:
            c = cats[ck]
            top_list = sorted(
                ({"product": n, "revenue": round(d["revenue"]), "orders": len(d["orders"]), "units": d["units"]}
                 for n, d in c["products"].items()),
                key=lambda x: -x["revenue"]
            )[:5]
            out_cats[ck] = {
                "label": label,
                "revenue": round(c["revenue"]),
                "orders": len(c["order_ids"]),
                "units": c["units"],
                "top_products": top_list,
            }

        result[pk] = {
            "label": labels[pk],
            "date_range": {"start": pstart, "end": pend},
            "total_revenue": round(total_rev),
            "total_orders": len(all_order_ids),
            "categories": out_cats,
        }
    return result


def main():
    if not API_KEY or not SHOP_ID:
        print("[FATAL] Missing PANCAKE_API_KEY or PANCAKE_SHOP_ID", file=sys.stderr)
        sys.exit(1)

    end_dt = datetime.now(timezone.utc)
    start_dt = end_dt - timedelta(days=LOOKBACK_DAYS)

    print(f"[INFO] Fetching Pancake orders {start_dt.date()} → {end_dt.date()} ({LOOKBACK_DAYS}d)")
    print(f"[INFO] Source groups: {[g['label'] for g in SOURCE_GROUPS]}\n")

    # ── Fetch 1 lần toàn bộ đơn của shop, gán nhóm ngay khi nhận ──
    # (2026-08-10: thay cho 6 lần fetch riêng theo saved filter + source ID hardcode.
    #  Mỗi đơn chỉ vào đúng 1 nhóm nên không còn cần dedup chéo giữa các nhóm.)
    print("─── [FETCH TOÀN BỘ ĐƠN] ─────────────────────────")
    orders_by_group, failed_chunks = fetch_orders_by_group(start_dt, end_dt)
    print()

    # ── Guard: KHÔNG ghi đè snapshot cũ bằng dữ liệu thiếu ────────────────────
    # 2026-08-10 (sự cố thật): API key sai → Pancake trả 403 ở mọi trang → script
    # vẫn ghi snapshot 0 đơn, workflow vẫn xanh, file 0 đơn được commit + deploy.
    # Nay: có lát nào fetch lỗi, hoặc tổng đơn = 0, hoặc số đơn tụt quá nửa so với
    # snapshot cũ → DỪNG, giữ nguyên file cũ, exit 1 để Actions báo đỏ.
    kept_total = sum(len(v) for v in orders_by_group.values())
    if failed_chunks:
        raise SystemExit(
            f"[FATAL] {len(failed_chunks)} lát thời gian fetch lỗi (lát {failed_chunks}) — "
            "snapshot sẽ khuyết đơn. GIỮ NGUYÊN product-revenue.json cũ. "
            "Xem [WARN] phía trên: 403 = api_key sai/hết hạn."
        )
    if kept_total == 0:
        raise SystemExit(
            "[FATAL] Không lấy được đơn nào thuộc 6 nhóm nguồn. GIỮ NGUYÊN file cũ. "
            "Kiểm PANCAKE_API_KEY / PANCAKE_SHOP_ID."
        )
    _old_path = os.path.abspath(os.path.join(
        os.path.dirname(__file__), "..", "data", "product-revenue.json"))
    if os.path.exists(_old_path):
        try:
            with open(_old_path, "r", encoding="utf-8") as _f:
                _old_total = int(json.load(_f).get("total_orders") or 0)
        except Exception:
            _old_total = 0
        if _old_total > 100 and kept_total < _old_total * 0.5:
            raise SystemExit(
                f"[FATAL] Snapshot mới chỉ {kept_total} đơn, tụt quá nửa so với bản cũ "
                f"({_old_total} đơn) — nghi fetch hỏng. GIỮ NGUYÊN file cũ. "
                "Nếu đúng là giảm thật thì xoá file cũ rồi chạy lại."
            )

    # Per-group aggregates
    per_group = {}
    per_group_orders = {}   # NEW: cache raw orders để build top_products_website_by_period
    grand_total_orders = 0
    all_orders_combined = []

    for group in SOURCE_GROUPS:
        key = group["key"]
        label = group["label"]
        print(f"─── [{label}] ───────────────────────────────────")
        orders = orders_by_group.get(key, [])
        print(f"[INFO] group={key}: {len(orders)} đơn")

        status_counter = Counter(o.get("status") for o in orders)
        print(f"[DEBUG] {key} status: {dict(status_counter.most_common())}")

        (buckets, summary, group_total, group_orders_by_date,
         group_order_rev_by_status, group_order_count_by_status) = aggregate(orders)
        products_all = merge_buckets(*buckets.values())

        print(f"[RESULT] {label}: {group_total} đơn")
        for st in ("delivered", "returning", "returned", "canceled", "other"):
            s = summary[st]
            print(f"  {st:10s}: {s['orders']:>5} đơn · {s['total']:>15,.0f}đ")
        print(f"  Doanh thu / sản phẩm ({label}):")
        for p in PRODUCT_LIST:
            d = products_all[p]
            print(f"    {p:12s} | {d['total']:>15,.2f}đ | {d['orders']:>4} đơn | {d['units']:>4} sp")
        print()

        per_group[key] = {
            "label": label,
            "total_orders": group_total,
            # MỚI: đơn theo ngày ở cấp nhóm, để UI lọc "tổng đơn của nhân sự" theo dateRange.
            "total_orders_by_date": group_orders_by_date,
            # MỚI: tổng doanh thu THỰC THU (total_price_after_sub_discount) per status per date.
            # Dùng cho box Staff/Source "doanh thu tổng" (khớp Pancake aggs), KHÔNG bó 6 SP chính.
            "order_revenue_by_status_by_date": group_order_rev_by_status,
            # MỚI: số đơn per status per date — để UI tính "số đơn chưa tính hoàn hủy"
            "order_count_by_status_by_date": group_order_count_by_status,
            "summary": summary,
            "products": products_all,
            "products_by_status": buckets,
            # MỚI 19/08/2026: doanh thu tách theo TÊN NGUỒN ĐƠN ("DUY - NOMA 230"…) —
            # để dashboard ghép doanh thu về đúng SẢN PHẨM của đúng nhân sự.
            "sources": aggregate_by_source(orders),
        }
        grand_total_orders += group_total
        all_orders_combined.extend(orders)
        per_group_orders[key] = orders  # NEW: cache cho build_top_products_website_by_period

    # ── Aggregate tổng hợp (all 5 groups combined) — giữ backward-compat với dashboard cũ ──
    print("─── [TỔNG HỢP 5 NHÓM] ───────────────────────────")
    (total_buckets, total_summary, total_count, total_orders_by_date,
     total_order_rev_by_status, total_order_count_by_status) = aggregate(all_orders_combined)
    total_products = merge_buckets(*total_buckets.values())
    print(f"[RESULT] Tổng 5 nhóm: {total_count} đơn")
    for st in ("delivered", "returning", "returned", "canceled", "other"):
        s = total_summary[st]
        print(f"  {st:10s}: {s['orders']:>5} đơn · {s['total']:>15,.0f}đ")
    print("  Doanh thu / sản phẩm (tổng):")
    for p in PRODUCT_LIST:
        d = total_products[p]
        print(f"    {p:12s} | {d['total']:>15,.2f}đ | {d['orders']:>4} đơn | {d['units']:>4} sp")


    # ── Build top_products_website_by_period (3 nguồn Web+Zalo+Hotline, TẤT CẢ SKU) ──
    web_sources_orders = (
        per_group_orders.get("WEBSITE", []) +
        per_group_orders.get("ZALO_OA", []) +
        per_group_orders.get("HOTLINE", [])
    )
    today_vn = (end_dt + timedelta(hours=7)).date()
    top_products_website_by_period = build_top_products_website_by_period(
        web_sources_orders, today_vn, top_n=10
    )
    print("\n─── [TOP PRODUCTS WEBSITE (3 nguồn, all SKU) theo 5 period] ───")
    for pk, pdata in top_products_website_by_period.items():
        print(f"  {pk:12s} ({pdata['date_range']['start']} → {pdata['date_range']['end']}): "
              f"{pdata['total_revenue']:>15,.0f}đ / {pdata['total_orders']:>4} đơn / "
              f"{len(pdata['top_products'])} SP")

    # ── Build flat items list (cho JS compute dynamic theo mọi date range) ──
    # Mỗi item 1 row: date VN, order_id, name, quantity, revenue, category
    # Dùng key ngắn (d/oid/n/q/r/c) để giảm size JSON
    web_items_flat = []
    for _o in web_sources_orders:
        _ins = (_o.get("inserted_at") or "")[:26]
        if not _ins:
            continue
        try:
            _dt = datetime.fromisoformat(_ins).replace(tzinfo=timezone.utc)
        except Exception:
            continue
        _vd = (_dt + timedelta(hours=7)).date().isoformat()
        _oid = _o.get("id")
        for _li in (_o.get("items") or []):
            _vi = _li.get("variation_info") or {}
            _prod = _li.get("product") or {}
            _name = (_vi.get("name") or _prod.get("name") or "").strip()
            if not _name:
                _code = _vi.get("id") or _li.get("display_id") or ""
                _name = str(_code).strip()
            if not _name:
                continue
            _qty = int(_num(_li.get("quantity", 1), 1) or 1)
            _rev = 0.0
            for _key in ("total_price_after_sub_discount", "total_price"):
                _v = _li.get(_key)
                if _v is not None and _num(_v, 0) > 0:
                    _rev = _num(_v)
                    break
            if _rev == 0.0:
                _retail = _num(_vi.get("retail_price") or _li.get("price") or 0)
                _rev = _retail * _qty
            web_items_flat.append({
                "d":   _vd,
                "oid": _oid,
                "n":   _name,
                "q":   _qty,
                "r":   round(_rev),
                "c":   classify_sku(_name),
            })
    print(f"\n[INFO] web_items_flat: {len(web_items_flat)} items exported cho JS dynamic compute")

    # ── Đơn POS theo GÓI cho landing không ghi đơn về D1 của CRM (NOMA 922) ──
    landing_pos_orders = {
        key: build_landing_pos_orders(
            per_group_orders.get("DUY", []) + per_group_orders.get("PHUONG_NAM", []), cfg)
        for key, cfg in LANDING_POS.items()
    }
    for key, rows in landing_pos_orders.items():
        print(f"\n[INFO] landing_pos_orders[{key}]: {len(rows)} đơn, "
              f"{sum(r['cod'] for r in rows):,.0f}đ, gói: "
              f"{dict(Counter(r['combo'] for r in rows))}")

    # ── Build orders_minimal — phục vụ join lead→order trong build_lead_to_order.py ──
    # Mỗi đơn 1 entry: phone9 + status + cod + sources_name + inserted_at (VN date).
    # KHÔNG dump tên khách / địa chỉ — chỉ phone_last9 đủ để join.
    orders_minimal = []
    phone_hit = 0
    for _o in all_orders_combined:
        p9 = extract_order_phone(_o)
        if p9:
            phone_hit += 1
        _ins = (_o.get("inserted_at") or "")[:26]
        vn_date = None
        if _ins:
            try:
                _dt = datetime.fromisoformat(_ins).replace(tzinfo=timezone.utc)
                vn_date = (_dt + timedelta(hours=7)).date().isoformat()
            except Exception:
                pass
        orders_minimal.append({
            "order_id": _o.get("id"),
            "phone9": p9,
            "status": _o.get("status"),
            "inserted_at": _o.get("inserted_at"),
            "vn_date": vn_date,
            "cod": order_revenue(_o),
            "source_name": _o.get("order_sources_name"),
        })
    print(f"\n[INFO] orders_minimal: {len(orders_minimal)} đơn, {phone_hit} đơn có phone9 "
          f"({phone_hit*100/max(1,len(orders_minimal)):.1f}%)")

    # ── Build category_breakdown_by_period — 9 nhóm chuẩn Doscom ──
    category_breakdown_by_period = build_category_breakdown_by_period(
        web_sources_orders, today_vn
    )
    print("\n─── [CATEGORY BREAKDOWN (9 nhóm) theo 5 period] ───")
    for pk, pdata in category_breakdown_by_period.items():
        print(f"  [{pk}] {pdata['total_revenue']:,}đ / {pdata['total_orders']} đơn")
        for ck, _lbl in CATEGORY_ORDER:
            c = pdata["categories"][ck]
            if c["revenue"] > 0 or c["orders"] > 0:
                print(f"    {ck:20s} | {c['revenue']:>13,}đ | {c['orders']:>3} đơn | {c['units']:>3} SP")

    output = {
        "generated_at": end_dt.strftime("%Y-%m-%d %H:%M UTC"),
        "window_days": LOOKBACK_DAYS,
        "total_orders": total_count,
        # MỚI: top SP tổng cho 3 nguồn Web+Zalo+Hotline, TẤT CẢ SKU (không filter MAPPING),
        # 5 period chuẩn (yesterday / last_7d / this_month / last_30d / last_90d) tính theo VN.
        "top_products_website_by_period": top_products_website_by_period,
        # MỚI (2026-04-23 v2): breakdown theo 9 nhóm chuẩn Doscom, cho cả 9 period.
        # Thay thế logic PRODUCT_MAPPING cũ (13 SP) bằng classify_sku() cover TẤT CẢ SKU.
        "category_breakdown_by_period": category_breakdown_by_period,
        # MỚI (2026-04-24): flat items từ 3 nguồn Web+Zalo+Hotline — cho JS compute
        # dynamic theo BẤT KỲ date range nào (kể cả custom). Không giới hạn 9 period.
        "web_items_flat": web_items_flat,
        # MỚI: thứ tự + label 9 nhóm để UI đọc và render đúng thứ tự
        "category_order": [{"key": k, "label": l} for k, l in CATEGORY_ORDER],
        # MỚI: tổng đơn theo ngày (tất cả 5 nhóm)
        "total_orders_by_date": total_orders_by_date,
        # MỚI: doanh thu THỰC THU per status per date (top-level, gộp 5 nguồn)
        "order_revenue_by_status_by_date": total_order_rev_by_status,
        # MỚI: số đơn per status per date (top-level, gộp 5 nguồn)
        "order_count_by_status_by_date": total_order_count_by_status,
        # Giữ format cũ cho các chỗ dashboard đang dùng (`summary`, `products`, `products_by_status`)
        "summary": total_summary,
        "products": total_products,
        "products_by_status": total_buckets,
        # MỚI: per-source breakdown
        "source_groups_order": [g["key"] for g in SOURCE_GROUPS],
        "source_groups": per_group,
        # MỚI (2026-05-12): orders_minimal — phone9 + status + cod per đơn,
        # để build_lead_to_order.py join với CRM contacts theo phone_last9.
        "orders_minimal": orders_minimal,
        # MỚI (2026-10-20): đơn POS kèm gói của landing chỉ đẩy đơn vào Pancake (NOMA 922),
        # cho bảng "Đơn đăng ký landing". Không có tên/SĐT khách.
        "landing_pos_orders": landing_pos_orders,
    }

    out_path = os.path.join(os.path.dirname(__file__), "..", "data", "product-revenue.json")
    out_path = os.path.abspath(out_path)
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(output, f, ensure_ascii=False, indent=2)
    print(f"\n[INFO] Wrote {out_path}")

    # AUDIT: Dump UNMAPPED_VARIATIONS ra file để biết SP nào đang bán mà PRODUCT_MAPPING
    # chưa cover. Dashboard bảng Xếp hạng SP chỉ hiển thị đúng khi PRODUCT_MAPPING đủ.
    unmapped_out = os.path.abspath(os.path.join(
        os.path.dirname(__file__), "..", "data", "pancake-unmapped.json"
    ))
    unmapped_list = sorted(
        UNMAPPED_VARIATIONS.values(),
        key=lambda x: -x.get("total_revenue", 0),
    )
    with open(unmapped_out, "w", encoding="utf-8") as f:
        json.dump({
            "generated_at": end_dt.strftime("%Y-%m-%d %H:%M UTC"),
            "window_days": LOOKBACK_DAYS,
            "note": (
                "Danh sach variation codes xuat hien trong don Pancake nhung KHONG "
                "co trong PRODUCT_MAPPING (scripts/fetch_pancake_revenue.py). Can bo "
                "sung vao PRODUCT_MAPPING + PRODUCT_LIST de dashboard bang Xep hang "
                "SP hien du revenue per-product."
            ),
            "unmapped_count": len(unmapped_list),
            "total_unmapped_revenue": round(sum(x["total_revenue"] for x in unmapped_list), 0),
            "unmapped_variations": unmapped_list,
        }, f, ensure_ascii=False, indent=2)
    print(f"[INFO] Wrote {unmapped_out}")
    print(f"       {len(unmapped_list)} unmapped variations · "
          f"total revenue {sum(x['total_revenue'] for x in unmapped_list)/1e6:.1f}tr")
    if unmapped_list:
        print(f"       Top 10 unmapped by revenue:")
        for u in unmapped_list[:10]:
            print(f"         [{u['total_revenue']/1e6:>6.1f}tr · {u['total_units']:>3} units] "
                  f"{u['code'][:40]:40s}  {u['name'][:50]}")


if __name__ == "__main__":
    main()