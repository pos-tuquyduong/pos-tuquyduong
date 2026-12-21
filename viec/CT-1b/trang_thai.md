# CT-1b — trạng thái

Mở phiên (21.12.2026): nhánh `viec/CT-1b`, HEAD = FETCH_HEAD = `9a7ff3a` (bằng nhau — không kéo).
```
9a7ff3a PHIEU: CT-1b — đơn chương trình đặc biệt ở quầy (chủ quán chốt 20–21.12: e=A, a b c d f đồng ý)
e4e5545 Merge pull request #255 from pos-tuquyduong/viec/DOISOAT-XULY-1
d59a0ce GOP-DOISOAT-XULY-1: trạng thái sau ghép main + HEAD ĐÃ KIỂM
```

## Đang ở bước
Bước 3 — kế hoạch `ke_hoach.md` xong, phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** → commit, push, DỪNG. Chưa viết bài thử, chưa sửa code.

## Câu hỏi
Chờ chủ quán duyệt kế hoạch — 15 chỗ phiếu chưa chốt nằm ở `ke_hoach.md` mục 2 (mỗi chỗ có MỘT đề xuất; chủ quán chỉ cần "đồng ý" hoặc sửa
từng số). Câu lớn nhất: **chia việc** — đề xuất phiếu này làm CT-1b1 (máy chủ + Cài đặt chương trình), CT-1b2 (màn Bán hàng + bản mẫu + bill +
Cài đặt hoá đơn) là phiếu riêng (ke_hoach.md mục 1).

Sổ việc: `python3 dong_tien_do.py` — CT-1b còn mở `[ ]`. Agent phụ chỉ đọc đã soát kế hoạch (4 câu) — kết quả gộp vào `ke_hoach.md` mục 8.

## Phát hiện (ngoài việc / không sửa)
- `CLAUDE.md` §3 và §9 ghi bản mẫu "186 phép"; thực tế `bash ban_mau_pos/chay_thu.sh` hôm nay ra **432 đạt · 0 hỏng** (khớp `ban_mau_pos/DAC_TA.md` §7).
  CLAUDE.md máy không sửa — chat cập nhật ở lần ghi sổ.
- `server/utils/tienDaTra.js:19`, `server/utils/diemThat.js:45,108`, `server/utils/donApp.js:572,574`, `cong_cu/gia_lap/bat_bien.js:191` đều đọc giá dòng
  bằng `flash || tier || unit` (`||`, `NULLIF(…, 0)`): giá dòng **0đ** (món miễn) sẽ rơi về giá gốc. Kế hoạch thêm cột riêng `gia_ct` và MỘT hàm đọc giá
  dòng (mục 3.4) — không ghi 0 vào `tier_unit_price`.
- `server/utils/uuDai.js` `banGia` tính giá theo % bằng số thực `Math.round(g * (1 - pt / 100))`; chương trình dùng phép số nguyên
  `Math.round(g * (100 - pt) / 100)` (KHUON_LOI bổ sung 11.11). Không đổi `banGia` (Cấm: không đổi luật giá đơn thường).
