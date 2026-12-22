# CT-1b — trạng thái

Mở phiên (21.12.2026): nhánh `viec/CT-1b`, HEAD = FETCH_HEAD = `9a7ff3a` (bằng nhau — không kéo).
```
9a7ff3a PHIEU: CT-1b — đơn chương trình đặc biệt ở quầy (chủ quán chốt 20–21.12: e=A, a b c d f đồng ý)
e4e5545 Merge pull request #255 from pos-tuquyduong/viec/DOISOAT-XULY-1
d59a0ce GOP-DOISOAT-XULY-1: trạng thái sau ghép main + HEAD ĐÃ KIỂM
```

Mở phiên lần 2 (22.12.2026, `tiep`): nhánh `viec/CT-1b`, HEAD = FETCH_HEAD = `651bfaf` (bằng nhau — không kéo; hook mở phiên đã kéo 03820f6 → 651bfaf).
```
651bfaf PHIEU: CT-1b — chủ quán chốt khuôn chương trình tuỳ chỉnh 22.12 (12 câu); CT-1b làm khuôn chung + kiểu người, combo sang COMBO-1
5b210f6 PHIEU: CT-1b — chủ quán duyệt kế hoạch (Q1 topping miễn trong giá tối đa), tạm dừng chờ khuôn chương trình mở rộng
03820f6 CT-1b: ke hoach (cho duyet) — chia CT-1b1 / CT-1b2, 15 cho chua chot co de xuat, bang tinh huong loi
```

## Đang ở bước
Bước 3 (lần 2) — phiếu 651bfaf dặn máy BỔ SUNG kế hoạch mục "Khuôn chung — phần thêm", **CHỈ phần thêm chờ duyệt**. Đã viết `ke_hoach.md` mục 9,
đổi Q1 theo bản duyệt (mục 3.2 + dòng bảng lỗi). Commit, push, DỪNG. Chưa viết bài thử, chưa sửa code.
Người gác chặn công cụ bộ nhớ (`mcp__memory__memory_list`, `[CC-LA]`) — không dùng, làm tiếp không cần.

## Câu hỏi
Chờ chủ quán duyệt PHẦN THÊM (`ke_hoach.md` mục 9; mục 1–8 đã duyệt, không hỏi lại). Năm đề xuất ở mục 9.6:
- P1 chương trình cũ đang bật chưa có ảnh → chạy tiếp tới lần sửa kế tiếp (lần lưu đó phải có ảnh);
- P2 "không thời hạn" = để trống ngày kết thúc (không thêm cột);
- P3 "cho voucher tiền" chỉ gồm mã / voucher tiền giảm CẢ ĐƠN (không theo món);
- P4 đơn chương trình bật cả hạng lẫn voucher thì luôn cộng dồn;
- P5 % hạng của chương trình: mỗi hạng một ô 0–90 %, hạng chưa điền = 0 %.
Ngân sách: CT-1b1 ≈ 1.200 dòng — chạm trần phiếu (mục 9.9).

## Câu hỏi lần 1 (đã trả lời 22.12 — 5b210f6)
Chủ quán duyệt kế hoạch 03820f6: chia CT-1b1 / CT-1b2, Q1 đổi (topping miễn trong giá tối đa), Q2–Q15 đồng ý.

Sổ việc: `python3 dong_tien_do.py` — CT-1b còn mở `[ ]`. Agent phụ chỉ đọc đã soát kế hoạch (4 câu) — kết quả gộp vào `ke_hoach.md` mục 8.

## Phát hiện (ngoài việc / không sửa)
- `CLAUDE.md` §3 và §9 ghi bản mẫu "186 phép"; thực tế `bash ban_mau_pos/chay_thu.sh` hôm nay ra **432 đạt · 0 hỏng** (khớp `ban_mau_pos/DAC_TA.md` §7).
  CLAUDE.md máy không sửa — chat cập nhật ở lần ghi sổ.
- `server/utils/tienDaTra.js:19`, `server/utils/diemThat.js:45,108`, `server/utils/donApp.js:572,574`, `cong_cu/gia_lap/bat_bien.js:191` đều đọc giá dòng
  bằng `flash || tier || unit` (`||`, `NULLIF(…, 0)`): giá dòng **0đ** (món miễn) sẽ rơi về giá gốc. Kế hoạch thêm cột riêng `gia_ct` và MỘT hàm đọc giá
  dòng (mục 3.4) — không ghi 0 vào `tier_unit_price`.
- `server/utils/uuDai.js` `banGia` tính giá theo % bằng số thực `Math.round(g * (1 - pt / 100))`; chương trình dùng phép số nguyên
  `Math.round(g * (100 - pt) / 100)` (KHUON_LOI bổ sung 11.11). Không đổi `banGia` (Cấm: không đổi luật giá đơn thường).
