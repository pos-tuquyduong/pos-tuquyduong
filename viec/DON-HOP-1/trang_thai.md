# DON-HOP-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
Nhánh `viec/DON-HOP-1`; cây sạch lúc mở phiên; `git fetch origin viec/DON-HOP-1` → HEAD = FETCH_HEAD = `54f7fcb` (không cần kéo). Kho mở dạng nông (shallow) nên
`npm test` đỏ 3 phép "bad revision" (thu_BH2 · thu_SAOLUUDEM1 · thu_NDAPI1) — `git fetch -q --unshallow origin viec/DON-HOP-1` (chỉ tải lịch sử, không đổi file) rồi xanh.
```
54f7fcb7 PHIEU: DON-HOP-1 — hop noi tren thanh duoi, nut Mo Huy don, dong phi giao (chat ban 47)
d9f39df2 Merge pull request #176 from pos-tuquyduong/viec/DON-GOP-1
a19d0f9b DON-GOP-1: chat ban 47 soat lan cuoi, ghep main, HEAD DA KIEM b5cb3ad3
```
Dặn của chủ quán lúc mở việc: QUYEN-RA-1 (PR #175) sắp gộp, sửa Orders.jsx dòng điều kiện nút "Xử lý sự cố" → **máy không sửa dòng điều kiện đó** (đã giữ nguyên). Trong `Orders.jsx` máy chỉ đổi: khung hộp Xử lý sự cố (style `maxHeight` → lớp `hop-vua-man`, cùng hai hộp kia), nút Huỷ / hộp Xoá hẳn / chi tiết đơn. Chat ghép main sau.
Chat bàn 47 gửi thêm giữa phiên (A1): hạ `.bottom-nav` xuống DƯỚI mọi lớp phủ (vd 45) thay vì nâng từng hộp — đã làm đúng theo đó (xem A1).

## A1 — thứ tự lớp: một chỗ chung, số z-index và lý do
- `client/src/index.css`: `.bottom-nav` (trong `@media (max-width: 768px)`) **z-index 1000 → 45**. 45 nằm giữa dải `body::before` (40) và lớp phủ toàn màn thấp nhất (50: `.gh-nen`, `.kho-anh-to`; 60:
  `.kho-hop-nen`; 1000: `.modal-overlay` và các hộp style trực tiếp). Mọi hộp — kể cả hộp Kho và Giao hàng (z 50 / 60, chưa từng nằm trên thanh dưới) — nay nằm TRÊN thanh dưới bằng một sửa duy nhất.
- Thanh dưới vẫn nằm TRÊN nội dung thường của trang: nội dung cao nhất 40 (`body::before`), phần còn lại ≤ 30. Luật `.sales-layout>div.cart-panel` z 100 là **luật chết** (không còn lớp nào dùng trong `.jsx`, bài thử A1b in ra) nên không có gì đè lên thanh dưới.
  Các luật z ≥ 9000 còn lại (`.thong-bao-khung` · `.thong-bao-giua` 10000, `.chuong-ds` 10002, `.chuong-noi` 9990, `.thanh-luu` 9000) là **lớp nổi cố ý**, đã khai tên trong bài thử A1b (`LOP_NOI`) — thứ tự lớp của thông báo (TB-XEP-1, 10000) và hộp PIN (`.hoi-pin-nen` 9500) giữ nguyên (A1g: 40 < 45 < 1000 < 9500 < 10000).
- `.modal`: `max-height: 90vh` rồi `90dvh` ngay sau (trình duyệt cũ giữ `vh`, iPhone dùng `dvh` — thanh địa chỉ Safari không cắt đáy hộp). Lớp mới `.hop-vua-man` (cùng hai dòng) cho ba hộp style trực tiếp của `Orders.jsx` (chi tiết · Xoá hẳn · Xử lý sự cố).
- Các lớp phủ toàn màn có sẵn bị che trước đây và nay hết bị che nhờ cùng một sửa (theo thư chat 47, bài thử A1a quét lại CSS đã build — đòi ≥ 6 lớp — và A1c quét mọi `style={{ position: 'fixed' … zIndex }}` trong `client/src/**/*.jsx` — đòi ≥ 8 lớp, mỗi lớp z > thanh dưới):
  `.modal-overlay` (mọi hộp `.modal`) · ba hộp của Orders.jsx · hộp trong Settings.jsx · QrScanModal · TramIn · `.kho-hop-nen` · `.kho-anh-to` · `.gh-nen`. Không bị che trước đây và không đổi: HopHuyDon 1100 · InvoicePrint 1100 · `.bh-lop` 1100 · ThongTinMon 1200 · `.mobile-menu-overlay` 2000 · `.thanh-luu` 9000 · `.hoi-pin-nen` 9500 · thông báo 10000+.
- Ảnh chụp Chromium thật (kho tạm, dữ liệu thử): `viec/DON-HOP-1/anh/` — `chi_tiet_<w>.png` · `xu_ly_su_co_<w>.png` · `xoa_han_loi_<w>.png` · `kho_<w>.png` · `giao_hang_<w>.png` cho w = 360 / 390 / 430 / 800 (20 ảnh).
  Ảnh `kho_*` và `giao_hang_*` là lớp `.kho-hop-nen` / `.gh-nen` THẬT (CSS thật của kho.css / giaoHang.css) được chèn vào trang Đơn — không mở hộp Kho / chuyến thật (cần luồng sống). Đo điểm ảnh ở 390 px: màu nền thanh dưới (147,149,155) = màu vùng đầu trang (146,146,149) tức thanh dưới bị lớp phủ làm tối (mắt nhìn ảnh Kho / Giao hàng thấy thanh dưới "sáng" là ảo giác; số đo là chuẩn).

## A2 — nút "Mở Huỷ đơn"
`Orders.jsx`: một vị từ `huyDuoc(o)` = đơn hoàn tất · không phải đơn nạp (`laDonNap`: theo `items` HOẶC dòng danh sách `la_don_nap` > 0) · `hienNutHuy(user, hasPermission, o.created_at)` (đúng vị từ nút Huỷ cũ, không chép — K4). Dùng ở nút Huỷ của chi tiết, ở khung "Xoá hẳn" và ở khung lời lỗi DON_GIAO_DA_GOI_XE
(`setLoiXoa(lyDoLoi(err))` — lời lỗi nằm TRONG hộp, không còn thông báo nổi bị hộp tối che). Nút bấm → `setShowDeleteModal(false); setHuyDon(deleteOrder)` (cùng `HopHuyDon` với nút Huỷ chi tiết). Lỗi khác vẫn qua `baoLoiTu`. Không đổi máy chủ, luật huỷ, hoàn tiền.

## A3 — dòng Phí giao
`client/src/utils/hoaDon.js`: hàm MỚI `phiGiaoCuaHoaDon(hd)` = phí gốc (khách trả `tien.phi_giao` + `tien.giam_ship` + `giao.giam_aha`) kèm hai khoản giảm; `dungHoaDon` (tờ in) **gọi hàm đó** thay vì tự tính; chi tiết đơn lấy dữ liệu bằng `hoaDonApi.lay(id)` (GET /hoa-don/:id — cùng nguồn với bill in) rồi gọi cùng hàm → ba dòng "Phí giao" (+) · "Mã Ahamove" (−) · "Giảm phí giao" (−) chỉ hiện khi > 0, kèm kiểm id (kết quả của đơn khác bỏ). Đơn không giao: không dòng mới. `pos_orders` không có cột giam_aha (chỉ giam_ship) nên không đọc được từ dòng danh sách — phải qua hoá đơn.

## Bảng chỗ vá → đột biến (cổng A17, A18)
| Chỗ vá | Đột biến |
|---|---|
| `index.css` `.bottom-nav` z 45 (thanh dưới dưới mọi lớp phủ) | BV-nav-lai-1000 · VS-nav-1001-tren-hop · VS-nav-9600-tren-hop-pin · VS-nav-55-tren-hop-gh-kho · VS-nav-50-bang-gh-nen · VS-nav-tut-bang-dai-gio-40 · VS-nav-tut-duoi-the-20 · VS-lop-phu-ha-44-duoi-nav · VS-hop-pin-tut-duoi-hop |
| `index.css` `.modal` 90dvh + `.hop-vua-man` | BV-bo-dvh-modal · VS-dvh-dung-truoc-vh · VS-modal-chi-dvh-khong-du-phong · BV-bo-lop-hop-vua-man · VS-hop-vua-man-thieu-dvh · VS-hop-vua-man-dvh-truoc |
| lớp nổi / nội dung sống không được ≥ thanh dưới | VS-lop-noi-thanh-luu-ha-100 · VS-noi-dung-song-z-100 |
| `Orders.jsx` hộp phủ + lớp `hop-vua-man` | VS-hop-xoa-z-44-duoi-nav · BV-bo-lop-hop-chi-tiet · VS-them-lai-maxheight-90vh |
| `Orders.jsx` vị từ `huyDuoc` | BV-vi-tu-chep-bieu-thuc · VS-vi-tu-bo-don-nap · VS-vi-tu-bo-hoan-tat · VS-vi-tu-bo-luat-ngay · VS-don-nap-chi-theo-items · VS-la-don-nap-chuoi-0-la-dung · VS-vi-tu-chan-oan-don-thuong |
| `Orders.jsx` nút Mở Huỷ đơn | BV-bo-nut-mo-huy-khung-xoa · BV-bo-nut-mo-huy-khung-loi · VS-nut-khung-xoa-khong-dieu-kien · VS-nut-khung-loi-khong-dieu-kien · BV-nut-khong-mo-huy-don · VS-nut-mo-huy-sai-don |
| `Orders.jsx` lời lỗi DON_GIAO_DA_GOI_XE | BV-bo-loi-trong-hop · VS-loi-khac-bi-nuot · VS-loi-bat-sai-ma |
| `hoaDon.js` `phiGiaoCuaHoaDon` | VS-phi-goc-thieu-giam-aha · VS-phi-goc-thieu-giam-ship · VS-phi-goc-chi-phan-khach-tra · VS-phi-goc-cong-doi · VS-giam-aha-khong-chan-am · VS-giam-ship-khong-ep-so |
| `hoaDon.js` `dungHoaDon` gọi hàm chung | BV-dung-hoa-don-tu-tinh-lai · VS-to-in-bo-dong-phi-khi-khach-tra-0 · VS-to-in-bo-dong-ma-ahamove |
| `Orders.jsx` dòng Phí giao ở chi tiết đơn | BV-bo-goi-hoa-don-api · VS-tu-cong-shipping-fee · BV-dong-phi-luon-hien · VS-dong-phi-khong-so-id · VS-dong-giam-aha-khong-so-id · VS-dong-giam-ship-khong-dieu-kien |
| nối bộ kiểm | BV-bo-chay-bai-khoi-bo-kiem |
| đối chứng NGƯỢC (đổi vô hại → bài phải XANH, K5) | K5-nav-47-giua-dai-gio-va-lop-phu · K5-luat-chet-z-cao-khong-lop-dung · K5-them-lop-phu-moi-1000 · K5-doi-ten-bien-trong-phi-giao |

Kết quả: `python3 viec/DON-HOP-1/dot_bien.py` → đối chứng bản chưa đột biến XANH (38 đạt · 0 hỏng), **56/56 ĐÚNG** (52 BẮT + 4 đối chứng ngược xanh). Bài đột biến "trả nav về 1000" chat 47 đòi = **BV-nav-lai-1000** (BẮT bởi A1a).
Phần D (Chromium thật) KHÔNG nằm trong bộ đột biến (bản sao đột biến không dựng được máy chủ): D bắt cùng lỗi bằng đo thật — đo trên cây gốc `git archive 54f7fcb` (bằng chứng đỏ ở `bang_chung_do.txt`).

## Bằng chứng từng mục nghiệm thu
- **A1** — A1a–A1g (CSS đã build + `.jsx`), D1/D1b/D2/D10/D11 (Chromium ở 360 · 390 · 430 · 800 px: nút cuối của hộp chi tiết, nút Huỷ đơn, nút Xác nhận của Xử lý sự cố không bị thanh dưới che; `.kho-hop-nen` · `.gh-nen` · `.kho-anh-to` phủ cả vùng đáy; D9 K5: không hộp thì nút tròn Bán hàng bấm được); ảnh 20 tấm ở `viec/DON-HOP-1/anh/`. Đỏ trên gốc: A1a/A1c/A1d/A1e/A1f/A1g + D1/D2/D10/D11 (360/390/430).
- **A2** — B1/B1b (một vị từ, dùng ≥ 2 chỗ) · B2a–B2i (9 ca ma trận vị từ chạy THẬT trên câu trích từ nguồn, gồm K5: chủ quán / quản lý có quyền phải thấy nút; đơn nạp, đơn huỷ, không quyền, hôm trước thì không) · B3/B3b/B4 · D6 (hộp Xoá hẳn có nút) · D7 (lời lỗi trong hộp, nút không bị che) · D8 (bấm nút mở đúng hộp Huỷ đơn của đơn đó).
- **A3** — C0–C1e (hàm: gốc 16.000; đơn mã Ahamove 24.000 = 16.000 + 5.000 + 3.000; không giao 0; miễn ship; số lạ) · C2a/b (cộng ra đúng Tổng: 19.000 + 16.000 = 35.000; 40.000 + 24.000 − 3.000 − 5.000 = 56.000) · C3/C3b/C3c (K5: tờ in cũ vẫn ra đúng) · C4 (một hàm) · C5/C5b/C5c · D3/D3b/D4/D5 (Chromium: dòng Phí giao 16.000đ, Tổng 35.000; đơn không giao không dòng mới; đơn mã Ahamove 24.000 / −3.000 / −5.000).
- **A4** — `cong_cu/thu_DONHOP1.js` (38 ca + phần D riêng 57 dòng Chromium) đỏ trên gốc (5 đạt · 33 hỏng) · 56/56 đột biến · `npm test` PASS 189 · FAIL 0 · CẢNH BÁO 1 · `--day-du` PASS 193 · FAIL 0 · dist khớp src · `/ra-soat` và `cong.js chay` ở mục dưới.
- **A5** — thử tay trên iPhone: **chủ quán làm** (máy không có iPhone thật — xem CHƯA KIỂM).

## Ngân sách
Code ~86 dòng đổi (index.css 6 · Orders.jsx 62 · hoaDon.js 17 · kiem_tra_truoc_khi_giao.js 1) so với ~80 — sát ngân sách. Bài thử `thu_DONHOP1.js` 346 dòng so với ~200: vượt vì (1) bốn phép CSS / `.jsx` quét TOÀN BỘ lớp phủ theo yêu cầu thêm của chat 47, (2) phần D Chromium thật ở 4 bề rộng (K3: bài chỉ đọc chuỗi từng báo xanh oan — D1 xanh trên gốc ở lần viết đầu vì chỉ đo giữa nút).

## Phát hiện (không sửa — ngoài Phạm vi hoặc ngoài mục tiêu)
- `Settings.jsx:1946-1962` khai LẠI `.modal-overlay` và `.modal` trong thẻ `<style>` của trang (`.modal { max-height: 90vh }`) — trên trang Cài đặt hộp vẫn dùng `vh`, không có `dvh` (file ngoài Phạm vi). Z-index 1000 vẫn nằm trên thanh dưới 45 nên không bị che; chỉ chưa hưởng `dvh`.
- `BanHangMoi.jsx:561-563` là bản chép thứ ba của công thức phí giao gốc (`shipping_fee + giam_ship + giam_aha`) — ngoài Phạm vi; việc sau nên dùng `phiGiaoCuaHoaDon` hoặc hàm tương đương chung.
- `InvoicePrint.jsx:303` và `InvoicePreview.jsx:422` hiện phí giao theo `order.shipping_fee` (phần khách trả, không cộng lại voucher / mã Ahamove) — khác dòng "Phí giao" gốc của `dungHoaDon`; ngoài Phạm vi.
- `.sales-layout>div.cart-panel` z-index 100 trong CSS là luật chết (không lớp nào dùng) — dọn ở việc riêng.
- `cong_cu/tu_thu/kich_ban/05_don_hang.js` là chỗ giữ chỗ cũ (đến bước điền thì lỗi); đề xuất kịch bản tự thử `10_don_hop.js` (mở chi tiết đơn giao ở 390 px, đo nút không bị che, đo dòng Phí giao) — phiếu ngoài Phạm vi (`tu_chay/`).
- Phạm vi ghi `client/src/pages/Don/**` nhưng thư mục thật là `client/src/pages/Orders/**` (Orders.jsx nằm cạnh); không ảnh hưởng việc này.
- Bánh cóc `route ghi không qua loiGhi = 37` báo "đã dọn bớt 10 chỗ → HẠ NGUONG_ROUTE_GHI_KHONG_LOIGHI xuống 37" (CẢNH BÁO 1 của `npm test`) — chuyện của `server/`, có sẵn trước việc này; chủ quán / chat quyết có hạ ngưỡng không.
- Hook môi trường chặn `git worktree` (dùng `git archive` + chép bài thử để chạy trên cây gốc), chặn `cp -r` thư mục từ nháp (chép từng file), và chặn chạy bài thử chứa `process.env` khi đang sửa dở (commit trước khi chạy).

## CHƯA KIỂM — nói thẳng
- **iPhone Safari thật**: máy chỉ có Chromium (Playwright). `dvh`, thanh địa chỉ co giãn, vùng an toàn `env(safe-area-inset-bottom)` của iPhone KHÔNG đo được — A5 chủ quán thử tay.
- Hộp Kho và hộp Giao hàng **thật** không mở được (cần luồng Kho / chuyến sống): D11 chèn đúng lớp `.kho-hop-nen` / `.gh-nen` / `.kho-anh-to` (CSS thật) vào trang Đơn rồi đo; hộp thật dùng đúng các lớp đó nhưng có thể có thêm style riêng.
- Vai nhân viên thường: chỉ qua ma trận vị từ B2 (chạy trên nguồn), chưa dựng trình duyệt đăng nhập bằng tài khoản nhân viên.
- Luồng Ahamove thật (gọi xe, hoàn phí) chưa chạy — D5/D7 dùng đơn dữ liệu thử có `pos_giao_chuyen.ma_ahamove`.
- Xung đột ghép với QUYEN-RA-1 (sửa dòng điều kiện nút "Xử lý sự cố" trong `Orders.jsx`): chưa ghép thật — máy không đụng dòng đó nên rủi ro thấp, nhưng chat nên xem diff quanh khối nút của chi tiết đơn khi ghép.
- Lỗi thất thường (K3): phần D (Chromium) xanh ở 3 lần chạy riêng trên code đã vá, nhưng không có đột biến tất định cho phần D (bản sao đột biến không dựng được máy chủ) — "xanh 3/3" chỉ là bằng chứng đi kèm đỏ trên gốc (33 ca A–E đỏ + 34 ca D đỏ, 19 ca D xanh), không tính là phép đột biến.

## Câu hỏi
Không có.
