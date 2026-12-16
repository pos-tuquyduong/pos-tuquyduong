# BH-3 — Kế hoạch (đọc code thật ngày 16.12.2026, nhánh viec/BH-3, HEAD e94d7d1)

## Đã đọc (file:dòng)
- `server/utils/giaHang.js:24-27` — `giaCacHang(gia, laNhomDacBiet, dsHang, dot)` là MỘT hàm giá hạng; `/api/kh/menu` gọi ở `server/routes/kh/index.js:82,86,104`.
- `server/routes/products.js:60-106` — `layMenuQuay` (món + cỡ `co[]` + đợt) nặng: nạp kho, ảnh, nhãn… Không dùng cho một dòng chữ.
- `server/routes/products.js:487-493` — mẫu một route đọc theo id (`/:id/thong-tin`, `soMon` + `authenticate`).
- `server/utils/coLy.js:34` — `docCoMon(csdl, dsMon, spId)` → cỡ của một món (gốc đứng đầu).
- `server/routes/tiers.js:42-45` — hạng đang bật = `is_active = 1 ORDER BY sort_order ASC, id ASC` (cùng thứ tự `hangDangBat` ở `kh/index.js:111`). Hạng ẩn / đã xoá = `is_active = 0` (xoá mềm, `tiers.js:161`).
- `client/src/pages/Kho/SanPham.jsx:273-274` — ô giá (`id="kho-o-gia"`); `:39-59` `DongTrangThai` đã có khuôn "hỏi lại khi `dl` đổi sau Lưu".
- `client/src/pages/BanHang/BanHangMoi.jsx:248-251, 496-525` — thẻ món ĐÃ hiện giá hạng + gạch giá gốc (`g < s.price`), nút cỡ gọi `giaLuatB(c.gia, phanTramHang(hang, dacBiet), s.dot)`; `tinh.js:55-79` là bản XEM TRƯỚC của luật B (máy chủ `uuDai.js:80-96` quyết).

## Phần 1 — Trang món (nghiệm thu 1, 3, 4)
**Phương án A (chọn):** thêm MỘT route đọc `GET /api/pos/products/:id/gia-hang` (`products.js`, ngay sau `/:id/thong-tin`) — đọc món ĐÃ LƯU + cỡ (`docCoMon`) + hạng đang bật, tính bằng `giaCacHang` (không đợt, không Giờ vàng: đây là giá niêm yết theo hạng), trả `{ success, hang:[{hang_id,ten,gia}], co:[{ma,ten_ngan,gia,hang:[…]}]|null }`. Client: `Kho/GiaTheoHang.jsx` (~45 dòng) dựng dòng chữ từ số máy chủ trả, hỏi lại khi `dl` đổi (sau Lưu), gắn dưới ô giá trong `SanPham.jsx` (1 dòng). ~25 dòng server + ~50 dòng client.
**Phương án B:** trả kèm `gia_hang` vào `/kho/san-pham` — nhưng `server/kho/duong.js` NGOÀI Phạm vi; loại.
**Phương án C:** gọi `/api/kh/menu` từ quầy — không có món tắt bán, phụ thuộc cửa khách, và phiếu cấm đụng /api/kh; loại.
Rủi ro: không đụng đường tiền; route chỉ đọc, chỉ đăng nhập (như `/thong-tin`), không trả giá vốn.

## Phần 2 — Màn Bán hàng (nghiệm thu 2, 3)
ĐÃ CÓ gạch giá gốc + giá hạng từng thẻ + giá hạng từng nút cỡ (BanHangMoi.jsx:496-525). Chỉ KIỂM: bản xem trước client (`tinh.js giaLuatB` + `phanTramHang`) phải ra ĐÚNG số của hàm máy chủ (`giaHangMon` + `tiLeHangMon`) trên lưới (giá × % hạng × nhóm đặc biệt × đợt có/không cộng hạng × cỡ). Lệch → vá `tinh.js` (trong Phạm vi); khớp → không đổi mã Bán hàng. Không đổi bố cục (cấm `ban_mau_pos/`).

## Ca thử (bài mới `cong_cu/thu_BH3.js`) ↔ nghiệm thu
| Nghiệm thu | Ca |
|---|---|
| 1 | S1 35.000 Vàng 5 % = 33.250, 45.000 Kim Cương 10 % = 40.500 (tính tay) · S2 món 2 cỡ: mỗi cỡ đúng · S3 = `giaCacHang` trực tiếp (lưới) · S4 món nhóm đặc biệt dùng % riêng · S5 đổi giá bằng PUT thật → gọi lại ra số mới · S6 giá không hợp lệ → rỗng · S7 401 / id lạ 404 / không thấy món 404 · S8 danh sách trắng khoá (không giá vốn) · U1–U5 dòng chữ dựng thật từ số máy chủ (API giả trả số KHÔNG khớp công thức nào → chữ hiện đúng số đó) · U6 hai cỡ → hai dòng · U7 sau Lưu (`dl` đổi) hỏi lại · U8 `SanPham.jsx` gắn dòng dưới ô giá · U9 client Kho không chép công thức |
| 2 | B1 lưới client = server (giá × hạng × đặc biệt × đợt) · B2 số tay (đợt 20 % không cộng + hạng 10 %…) · B3 cỡ = hàm cùng giá · B4 hạng hết hạn / không dùng được → giá gốc |
| 3 | S9 hạng ẩn (`is_active = 0`) và hạng đã xoá qua DELETE thật không có trong kết quả · S10 món nhóm đặc biệt theo `special_discount_percent` |
| 4 | K1 `/api/kh/menu` giá hạng món = route mới (cùng hàm), khoá trường menu không đổi · K2 `server/routes/kh/**` và `HOP_DONG_API_KH.md` không đổi (git diff trong ca kiểm cấu trúc) |

Luồng hợp lệ phải KHÔNG bị chặn / đổi (K5): món một cỡ vẫn một dòng; món chưa giá → không dòng; nhân viên chỉ xem (không `sua_mon_gia`) vẫn thấy dòng; món topping hiện theo giá thêm vào ly; /api/kh/menu giữ nguyên.
Đường song song (K4): mọi chỗ gọi `giaCacHang` (kh/index.js ×3) giữ nguyên; `grep` các chỗ client tự tính giá hạng (`tinh.js` + `BanHangMoi.jsx` + `KhungChonMon.jsx`) cùng một khuôn `giaLuatB`.
Đột biến (`dot_bien.py`): VS-CHEP-CONG-THUC-CLIENT · VS-QUEN-HANG-AN · VS-THU-TU-HANG · BV-GOI-GIACACHANG · BV-CO-LY · BV-DONG-GIA-HANG-UI · VS-DAC-BIET-LAN-LON · VS-KHONG-HOI-LAI-SAU-LUU · BV-TINH-DOT-CONG-HANG.
Ngân sách: ≈ 75 dòng mã + bài thử riêng (đột biến đòi ca từng vế).
