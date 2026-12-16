# BH-3 — Trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh `viec/BH-3`, cây sạch lúc mở. Hai SHA: HEAD `e94d7d1` = FETCH_HEAD `e94d7d1` (bằng nhau — không kéo).
- `git log --oneline -3` lúc mở:
  - `e94d7d1 PHIEU: BH-3 — màn món hiện giá từng hạng thẻ`
  - `f0a7bce Merge pull request #234 from pos-tuquyduong/viec/GIO-O-1`
  - `038b350 Merge pull request #233 from pos-tuquyduong/viec/SO-QUYET-DINH-8`
- Kho mở ở dạng nông (shallow): đã `git fetch --unshallow origin viec/BH-3` (chỉ tải lịch sử) để bài `thu_INCHU1.js` S1 (đọc `git log --grep=^IN-CHU-1:`) không thấy commit rìa liệt kê cả 1906 file.

## Bảng chỗ vá → đột biến (cổng A17 / A18 — `python3 viec/BH-3/dot_bien.py`)
| Chỗ vá | Đột biến |
|---|---|
| `server/routes/products.js` route `GET /:id/gia-hang` — gọi `giaCacHang` | VS-CHEP-CONG-THUC-SV (chép công thức ở máy chủ) |
| — lấy hạng đang bật | VS-QUEN-HANG-AN |
| — xếp theo thứ bậc | VS-THU-TU-THEO-ID |
| — truyền nhóm đặc biệt | BV-NHOM-DAC-BIET |
| — cỡ ly | BV-CO-LY-SV · VS-GIA-CO-GOC |
| — đăng nhập / quyền | BV-DANG-NHAP · VS-QUYEN-QUA-HEP |
| — món chưa giá | VS-GIA-NULL-THANH-0 |
| — danh sách trắng | VS-LO-TRUONG |
| — 404 món lạ | BV-KHONG-THAY-MON |
| `client/src/pages/Kho/GiaTheoHang.jsx` | VS-KHONG-HOI-LAI-SAU-LUU · VS-TU-TINH-UI · VS-CHEP-CONG-THUC-UI · BV-LOI-IM-LANG · BV-NHAC-LUU · BV-CO-UI · VS-HANG-RONG-VAN-VE |
| `client/src/pages/Kho/SanPham.jsx` gắn dòng dưới ô giá | BV-DONG-GIA-HANG-UI · VS-DONG-SAI-CHO |
| Màn Bán hàng (chỉ kiểm, không đổi mã): `tinh.js` · `BanHangMoi.jsx` | BV-TINH-DOT-CONG-HANG · VS-TINH-DAC-BIET · BV-TINH-HANG-KHONG-DUNG · VS-NUT-CO-BO-DOT · BV-GACH-GIA-GOC |

Tên đột biến (25): VS-CHEP-CONG-THUC-SV, VS-QUEN-HANG-AN, VS-THU-TU-THEO-ID, BV-NHOM-DAC-BIET, BV-CO-LY-SV, VS-GIA-CO-GOC, BV-DANG-NHAP, VS-QUYEN-QUA-HEP,
VS-GIA-NULL-THANH-0, VS-LO-TRUONG, BV-KHONG-THAY-MON, BV-DONG-GIA-HANG-UI, VS-KHONG-HOI-LAI-SAU-LUU, VS-TU-TINH-UI, VS-CHEP-CONG-THUC-UI, BV-LOI-IM-LANG,
BV-NHAC-LUU, BV-CO-UI, VS-HANG-RONG-VAN-VE, VS-DONG-SAI-CHO, BV-TINH-DOT-CONG-HANG, VS-TINH-DAC-BIET, BV-TINH-HANG-KHONG-DUNG, VS-NUT-CO-BO-DOT, BV-GACH-GIA-GOC.
Kết quả: 25/25 BẮT (lần đầu 24 BẮT + 1 SỐNG `VS-DONG-SAI-CHO` — phép U7b quá lỏng, đã siết thành `{sp && <GiaTheoHang spId={sp.id} dl={dl}`, chạy lại BẮT).

## Nghiệm thu — từng mục một dòng bằng chứng
1. **Trang món hiện "Giá theo hạng: Vàng … · Kim Cương …" (mỗi cỡ một dòng), dùng ĐÚNG `giaCacHang`, sửa giá → lưu → cập nhật** — ca S1–S7, S4 (số trả = `giaCacHang` gọi trực tiếp), S6 (2 cỡ), S7 (đổi giá bằng PUT thật), U1–U2, U5 (hỏi lại khi `dl` đổi), U7/U7b (gắn dưới ô giá); số tay 35.000 Vàng 5 % = 33.250, 45.000 Kim Cương 10 % = 40.500, 33.333 → 31.666 / 30.000. `node cong_cu/thu_BH3.js` 37 đạt · 0 hỏng.
2. **Màn Bán hàng: thẻ món hiện giá hạng (gạch giá gốc), đúng mọi cỡ ly + đợt giảm** — ĐÃ CÓ sẵn (`BanHangMoi.jsx:496-525`); chỉ kiểm: B1 lưới 864 bộ client = máy chủ, B2/B2b/B2c số tay luật B, B3 cỡ ly, B4 hạng không dùng được, B5 gạch giá gốc + nút cỡ; khớp 100 % → KHÔNG đổi mã Bán hàng.
3. **Hạng ẩn / hạng đã xoá không hiện; món nhóm đặc biệt theo `tiLeHangMon`** — S8/S8b/S8d (hạng `is_active = 0` biến mất; xoá mềm đúng thứ `DELETE /tiers/:id` ghi), S3/S6c (% riêng nhóm đặc biệt), B4 + B1 phía Bán hàng.
4. **Không đổi cách tính tiền, không đổi /api/kh** — chỉ THÊM một route đọc ở `products.js`; `git diff e94d7d1 HEAD -- server/routes/kh server/utils HOP_DONG_API_KH.md` rỗng (xem mục GIT); S11 `/api/kh/menu` cho cùng giá hạng với route mới.

## Báo cáo 7 mục
VIỆC:        BH-3 — Màn món hiện giá từng hạng thẻ
ĐÃ SỬA:      server/routes/products.js (import `giaCacHang` ở dòng 23; route `GET /:id/gia-hang` ngay trước `PUT /:id/anh`) — trả giá từng hạng đang bật + từng cỡ ly bằng `giaCacHang` · client/src/pages/Kho/GiaTheoHang.jsx (mới, 31 dòng) — dòng chữ chỉ đọc, số do máy chủ trả · client/src/pages/Kho/SanPham.jsx (import + 1 dòng dưới ô giá) · client/dist/** (build) · kiem_tra_truoc_khi_giao.js (THÊM một dòng nối `thu_BH3.js`) · cong_cu/thu_BH3.js (mới, 37 ca) · viec/BH-3/dot_bien.py (25 đột biến). Màn Bán hàng: không đổi mã (đã đúng).
BÀI THỬ:     chạy trên bản chưa vá (cây f0a7bce) → ĐỎ ở S1–S10 (route 404) + U0 (chưa có GiaTheoHang.jsx): 7 đạt · 19 hỏng; sau khi vá → XANH 37 đạt · 0 hỏng (SỐ CA 37). `--day-du`: PASS 230 · FAIL 0 · CẢNH BÁO 2. Đột biến 25/25 BẮT.
ĐÃ RÀ K4:    grep "giaCacHang" trong server/ → giaHang.js:24 (định nghĩa), kh/index.js:82,86,104 (App — giữ nguyên), products.js (route mới) · grep "giaLuatB|phanTramHang|discount_percent" trong client/src → tinh.js, BanHangMoi.jsx:250,521 (Bán hàng — đã kiểm B1), HangThe.jsx:108 (ngoài Phạm vi — ghi Phát hiện) · grep `catch(() => {})` trong phần mới → 0 (lỗi tải hiện chữ "Chưa tải được giá theo hạng", ca U6)
CHƯA KIỂM:   (1) Thử tay trên trình duyệt thật: dòng chữ có vừa khung ở điện thoại / máy tính bảng không (bài thử dựng cây React giả, không vẽ pixel) (2) `SuaMon` trong SanPham.jsx không dựng được trong bài — vị trí dòng chỉ kiểm bằng quét cấu trúc U7/U7b (đột biến bắt cả bỏ dòng lẫn `{false && …}`), chưa chạy React thật (3) "Sửa giá → bấm Lưu → dòng cập nhật" ở trình duyệt: ca U5 chứng minh thành phần hỏi lại khi `dl` đổi, ca S7 chứng minh máy chủ trả số mới; chưa chạy cả chuỗi bấm thật (4) Giá trong Kho là giá NIÊM YẾT theo hạng (không đợt, không Giờ vàng) — phiếu ghi "món có đợt giảm" chỉ ở phần Bán hàng; nếu chủ quán muốn dòng ở Kho cũng hiện giá đợt thì cần quyết (5) Thẻ Bán hàng ở cỡ ly: nút cỡ chỉ hiện giá hạng, KHÔNG gạch giá gốc (bố cục bản mẫu — cấm sửa `ban_mau_pos/`) (6) Cổng `node tu_chay/cong.js chay` — xem dòng cổng bên dưới (7) CẢNH BÁO 2 của bộ kiểm không do việc này (xem mục Phát hiện)
GIT:         xem `git log --oneline -2` ở cuối mục này (cập nhật sau commit cuối)
BÀI HỌC:     KHOÁ 1 · NGUYÊN TẮC 0 · BỎ 2 — chi tiết ở mục `## Bài học`

## Phát hiện (không sửa — ngoài Phạm vi hoặc chờ chủ quán)
- `client/src/pages/CaiDat/HangThe.jsx:108` tự tính giá hạng xem trước bằng số cứng `50500 * (1 - discount_percent / 100)` — một chỗ chép công thức nữa (chỉ để xem trước ở Cài đặt hạng). Đề xuất việc sau: cho trang này gọi cùng nguồn máy chủ.
- Trang Kho hiện giá niêm yết theo hạng, không cộng đợt giảm / Giờ vàng (quyết định mặc định của máy; ghi ở CHƯA KIỂM 4).
- Nút cỡ ly ở Bán hàng chỉ hiện giá hạng, không gạch giá gốc — muốn gạch thì sửa bản mẫu trước (cần chủ quán).
- `kiem_tra_truoc_khi_giao.js` báo CẢNH BÁO 2 — không thuộc phạm vi BH-3 (đếm từ chính bộ kiểm, không thay đổi nào của việc này đụng tới phép đó).
- Kho môi trường mây mở dạng nông: bài `thu_INCHU1.js` S1 đỏ oan cho tới khi `--unshallow` (đã làm, chạy lại xanh).

## Bài học
- **KHOÁ** (đã làm trong Phạm vi): `cong_cu/thu_BH3.js` khoá "client xem trước giá hạng (tinh.js) = hàm máy chủ" trên lưới 864 bộ — trước đây chỉ rải rác ở thu_KHAPI2; có 5 đột biến riêng. Lý do: giá hạng ở quầy là bản sao công thức luật B, lệch một đồng là khách thấy giá khác bill.
- **BỎ**: phép U7b quá lỏng lần đầu (SỐNG) — chỉ một lần, đã siết ngay trong việc. **BỎ**: `thu_INCHU1.js` đỏ oan do kho nông — lỗi môi trường mây, chỉ cần `--unshallow`.
- Chưa có điều gì cần mở khuôn K9.
