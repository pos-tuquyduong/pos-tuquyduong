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
| đấu dây hiển thị / nút chết (vòng sửa 1) | VS-dong-phi-hien-sai-truong · VS-dong-aha-hien-sai-truong · VS-dong-giam-ship-sai-dau · VS-dong-sai-nhan-dieu-kien · VS-nut-khung-xoa-onclick-undefined · VS-nut-khung-loi-onclick-undefined |
| phía GHI của đấu dây (vòng sửa 2) | VS-loi-doi-so-rong · VS-loi-khong-hien-trong-khung · BV-bo-reset-loi-khi-mo-hop · VS-nut-khung-xoa-bo-dieu-kien-loi · VS-nut-huy-chi-tiet-sai-vi-tu · VS-nut-huy-chi-tiet-sai-don · VS-phi-giao-ghi-sai-id · BV-bo-xoa-so-phi-cu · VS-lay-hoa-don-sai-don |
| nối bộ kiểm | BV-bo-chay-bai-khoi-bo-kiem |
| đối chứng NGƯỢC (đổi vô hại → bài phải XANH, K5) | K5-nav-47-giua-dai-gio-va-lop-phu · K5-luat-chet-z-cao-khong-lop-dung · K5-them-lop-phu-moi-1000 · K5-doi-ten-bien-trong-phi-giao |

Kết quả: `python3 viec/DON-HOP-1/dot_bien.py` → đối chứng bản chưa đột biến XANH (45 đạt · 0 hỏng), **71/71 ĐÚNG** (67 BẮT + 4 đối chứng ngược xanh; 6 đột biến thêm ở vòng sửa 1, 9 ở vòng sửa 2). Bài đột biến "trả nav về 1000" chat 47 đòi = **BV-nav-lai-1000** (BẮT bởi A1a).
Phần D (Chromium thật) KHÔNG nằm trong bộ đột biến (bản sao đột biến không dựng được máy chủ): D bắt cùng lỗi bằng đo thật — đo trên cây gốc `git archive 54f7fcb` (bằng chứng đỏ ở `bang_chung_do.txt`).

## Bằng chứng từng mục nghiệm thu
- **A1** — A1a–A1g (CSS đã build + `.jsx`), D1/D1b/D2/D10/D11 (Chromium ở 360 · 390 · 430 · 800 px: nút cuối của hộp chi tiết, nút Huỷ đơn, nút Xác nhận của Xử lý sự cố không bị thanh dưới che; `.kho-hop-nen` · `.gh-nen` · `.kho-anh-to` phủ cả vùng đáy; D9 K5: không hộp thì nút tròn Bán hàng bấm được); ảnh 20 tấm ở `viec/DON-HOP-1/anh/`. Đỏ trên gốc: A1a/A1c/A1d/A1e/A1f/A1g + D1/D2/D10/D11 (360/390/430).
- **A2** — B1/B1b (một vị từ, dùng ≥ 2 chỗ) · B3c (mỗi nút gắn `onClick={moHuyTuHopXoa}`) · B3d (khung đầu ẩn khi có lời lỗi) · B1c (nút Huỷ chi tiết đúng vị từ + đúng đơn) · B4b (lời lỗi: đối số, hiển thị, reset khi mở hộp) · B2a–B2i (9 ca ma trận vị từ chạy THẬT trên câu trích từ nguồn, gồm K5: chủ quán / quản lý có quyền phải thấy nút; đơn nạp, đơn huỷ, không quyền, hôm trước thì không) · B3/B3b/B4 · D6 (hộp Xoá hẳn có nút) · D7 (lời lỗi trong hộp, nút không bị che) · D8 (bấm nút mở đúng hộp Huỷ đơn của đơn đó).
- **A3** — C0–C1e (hàm: gốc 16.000; đơn mã Ahamove 24.000 = 16.000 + 5.000 + 3.000; không giao 0; miễn ship; số lạ) · C2a/b (cộng ra đúng Tổng: 19.000 + 16.000 = 35.000; 40.000 + 24.000 − 3.000 − 5.000 = 56.000) · C3/C3b/C3c (K5: tờ in cũ vẫn ra đúng) · C4 (một hàm) · C5/C5b/C5c · C5d (đúng trường + đúng dấu từng dòng) · C5e (điều kiện "> 0" bọc đúng dòng) · C5f (nạp phí giao đúng đơn: xoá số cũ, `lay(order.id)`, id ghi) · D3/D3b/D4/D5 (Chromium: dòng Phí giao 16.000đ, Tổng 35.000; đơn không giao không dòng mới; đơn mã Ahamove 24.000 / −3.000 / −5.000).
- **A4** — `cong_cu/thu_DONHOP1.js` (45 ca + phần D riêng 57 dòng Chromium) đỏ trên gốc (5 đạt · 40 hỏng) · 71/71 đột biến · `npm test` PASS 189 · FAIL 0 · CẢNH BÁO 1 · `--day-du` PASS 193 · FAIL 0 · dist khớp src · `/ra-soat` ở mục "Soát độc lập" và `cong.js chay` ở mục "Kiểm cuối" bên dưới.
- **A5** — thử tay trên iPhone: **chủ quán làm** (máy không có iPhone thật — xem CHƯA KIỂM).

## Ngân sách
Code ~86 dòng đổi (index.css 6 · Orders.jsx 62 · hoaDon.js 17 · kiem_tra_truoc_khi_giao.js 1) so với ~80 — sát ngân sách. Bài thử `thu_DONHOP1.js` 367 dòng so với ~200: vượt vì (1) bốn phép CSS / `.jsx` quét TOÀN BỘ lớp phủ theo yêu cầu thêm của chat 47, (2) phần D Chromium thật ở 4 bề rộng (K3: bài chỉ đọc chuỗi từng báo xanh oan — D1 xanh trên gốc ở lần viết đầu vì chỉ đo giữa nút).

## Soát độc lập (/ra-soat) — vòng 1
**Kết luận của agent: ĐẠT (có điều kiện)** — không có lỗi chạm tiền hay hiển thị sai số trong code đã vá (đối chiếu hoaDon.js:119,144 · giaoHang.js:861 · orders.js:920-966: Tạm tính − Giảm giá + (gốc − mã Ahamove − giảm ship) = Tổng cộng cho mọi loại đơn; không có trường tiền nào server tin client; dist khớp src, bundle +1,7 kB; mọi số trong hồ sơ — 38 ca / 56 đột biến / 86 dòng / 346 dòng bài / 20 ảnh / z-index — khớp khi tự grep; điều kiện nút "Xử lý sự cố" không nằm trong diff; thanh dưới z 45: không còn luật z-index sống nào trong dải 45–999). Nghiệm thu 4/5 (A5 chủ quán thử tay); mục thiếu: `cong.js chay` ĐẠT chưa ghi.
Lỗi agent tìm được và cách xử lý (vòng sửa 1):
1. **K3/K4 — nhóm ca A–C và 56 đột biến mù với lỗi đấu dây phần hiển thị**: agent đổi `+{formatPrice(phiGiao.goc)}` thành `phiGiao.giamAha`, và đổi cả hai `onClick={moHuyTuHopXoa}` thành `onClick={undefined}` — bài vẫn xanh (chỉ phần D Chromium bắt, mà D không nằm trong bộ đột biến). → **đã sửa:** ca B3c (mỗi nút "Mở Huỷ đơn" gắn `onClick={moHuyTuHopXoa}`), C5d (mỗi dòng đúng trường + đúng dấu), C5e (điều kiện "> 0" bọc đúng dòng của nó) + 6 đột biến (`VS-dong-phi-hien-sai-truong` · `VS-dong-aha-hien-sai-truong` · `VS-dong-giam-ship-sai-dau` · `VS-dong-sai-nhan-dieu-kien` · `VS-nut-khung-xoa-onclick-undefined` · `VS-nut-khung-loi-onclick-undefined`), đều BẮT; ba ca mới đỏ trên gốc.
2. **K3 — phần D không chạy trong `npm test`**: `chayBaiThat(…, MT_SACH)` lọc mất `PLAYWRIGHT_BROWSERS_PATH` nên D in "CHƯA KIỂM — Executable doesn't exist" mà cổng vẫn xanh (chỉ thấy A–C). → **đã sửa trong bài thử** (không đụng `MT_SACH` — bộ kiểm chỉ được THÊM phép): thiếu biến thì D tự dùng `/opt/pw-browsers` nếu có. Đo lại trong bộ kiểm: dòng `bài chạy thật cong_cu/thu_DONHOP1.js xanh` 1,6 s → **9,4 s** (D chạy thật). Hạn 120 s của `chayBaiThat` không bị chạm (D ~10 s).
3. **K1 — ke_hoach.md lỗi thời** (nav 999, lớp phủ z 50/60 "ngoài Phạm vi", số dòng trôi, tên ca B6/C7/C8) → **đã sửa tại chỗ** + ghi chú đầu file.
4. trang_thai.md A4 trỏ tới mục chưa có → mục này và "Kiểm cuối" bên dưới.
5. (nit) A1b vế `zNav > Math.max(...trongTrang)` luôn đúng → **đã bỏ** vế đó và nhãn gây hiểu lầm; phép thật là `song.length === 0`.
6. (nit) `Orders.jsx:787` câu hướng dẫn khi đang có lời lỗi — không sửa (xem Phát hiện).
Nghi ngờ agent nêu: 6 hộp `90vh` chưa `dvh`, ca `quan_giu`, thông báo lỗi mạng ồn, hạn 120 s — đã ghi ở Phát hiện / đo ở lỗi 2.
BÀI HỌC của agent: KHOÁ (K3) — bài thử giao diện phải kèm đột biến cho đấu dây hiển thị trong phần tĩnh, không chỉ dò chuỗi có mặt · KHOÁ — `MT_SACH` lọc mất `PLAYWRIGHT_BROWSERS_PATH` khiến mọi phần Chromium qua `chayBaiThat` im lặng thành CHƯA KIỂM (đề xuất ngoài Phạm vi, xem Bài học) · NGUYÊN TẮC (K3) — "xanh vì Chromium vắng" phải là cảnh báo có tên; đo trình duyệt không thay đột biến tất định · NGUYÊN TẮC (K1) — đổi quyết định giữa phiên (999 → 45) thì cập nhật ke_hoach.md cùng lúc.

## Soát độc lập (/ra-soat) — vòng 2
**Kết luận của agent: ĐẠT (có điều kiện nhẹ)** — không có lỗi chạm tiền hay hành vi sai ở code đã vá. Sáu điểm đối chiếu: (1) ca B3c / C5d / C5e và 6 đột biến vòng 1 đúng bản chất (đột biến thật đổi hành vi; các đột biến tự dựng `>= 0`, đổi dấu, đổi nhãn, bỏ `formatPrice`, `setHuyDon(selectedOrder)` ở hộp Xoá, `huyDuoc(selectedOrder)` ở hai nút khung Xoá, `onClick` sang hàm khác đều bị bắt); (2) phần D tự dò `/opt/pw-browsers` an toàn — thiếu thư mục thì in CHƯA KIỂM, biến môi trường lọc không lộ gì, `MT_SACH` không đụng, diff `kiem_tra_truoc_khi_giao.js` đúng +1 dòng 0 xoá; (3) A1b sau khi bỏ vế luôn đúng vẫn bắt `VS-nav-tut-duoi-the-20`, `VS-noi-dung-song-z-100`, `.thanh-luu` z 100, `LOP_NOI` không có lỗ đáng kể; (4) ke_hoach.md còn lệch 3 chỗ; (5) số liệu hồ sơ khớp, tập tên đột biến hai chiều đủ (cổng A17/A18); (6) vị từ `huyDuoc` vs điều kiện cũ cùng ba vế, `hienNutHuy(` gọi một lần (Orders.jsx:82), điều kiện nút "Xử lý sự cố" (Orders.jsx:719) không nằm trong diff.
Lỗi agent tìm được và cách xử lý (vòng sửa 2):
1. **K3 — phía GHI của đấu dây còn lỗ**: agent dựng 25 đột biến, 11 vẫn xanh trọn (A–C): `setLoiXoa('')` thay `setLoiXoa(lyDoLoi(err))`; `{''}` thay `{loiXoa}`; bỏ `setLoiXoa('')` khi mở hộp (lời lỗi cũ hiện lại ở đơn khác — lỗi thật, cả D lẫn A–C không bắt); `setPhiGiao({ id: 0, …})`; bỏ `setPhiGiao(null)`; `hoaDonApi.lay(selectedOrder?.id)`; `huyDuoc(deleteOrder)` / `setHuyDon(deleteOrder)` ở nút Huỷ của chi tiết đơn; bỏ `!loiXoa` ở khung đầu; bỏ màu đỏ ở dòng Mã Ahamove. → **đã sửa:** ca B4b · B3d · B1c · C5f + 9 đột biến (bảng trên), đều BẮT; bốn ca mới đỏ trên gốc. Riêng "bỏ màu đỏ" (chỉ là màu) **không khoá** — ghi ở Phát hiện.
2. **K1 — ke_hoach.md**: ca A1b ghi "z > giỏ" (trái dòng 30/66), bảng ca đánh số A1d/e/f lệch, tên đột biến không có thật trong dot_bien.py, "7 chỗ" lớp phủ (thật 6) → **đã sửa tại chỗ**.
3. (nit) chú thích đầu bài ghi "SỐ CA = A + B + C" thiếu E → **đã sửa**.
4. (nit) hạn trong phần D (240 s) lớn hơn hạn 120 s của `chayBaiThat` → **đã hạ còn 100 s**, và quá hạn thì in "CHƯA KIỂM phần D (quá hạn …)" thay vì báo "D sập" (đỏ) khi chưa có ca nào đỏ.
Nghi ngờ agent nêu: khẳng định "D bắt" cho các đột biến Orders.jsx là suy từ đọc D3/D5/D6–D8, chưa build lại dist cho từng đột biến (đúng — D không nằm trong bộ đột biến, đã ghi) · `.bottom-nav` z 41 / 44 sống — đúng thiết kế (giữa 40 và 50) · `z-index: var(--x)` không được A1b đếm (hiện không có luật nào như vậy).
BÀI HỌC của agent: KHOÁ (K3) — phía GHI của đấu dây (setter, id truyền vào, reset state đầu hộp, vị từ ở nút thứ hai) cũng cần ca tĩnh + đột biến, không chỉ phía vẽ · NGUYÊN TẮC (K1) — đổi tên ca / đổi quyết định giữa phiên thì grep lại CẢ bảng ca ở ke_hoach.md · NGUYÊN TẮC (K3) — bài tĩnh dò chuỗi `setX\(` chung chung thì ca phải khoá ĐỐI SỐ của lời gọi.
Quyết định về vòng soát: vòng 2 kết luận ĐẠT, lỗi còn lại chỉ ở bài thử / hồ sơ (không đụng tiền, không lộ thông tin, không ngoài Phạm vi) và đã sửa; **không mở vòng soát 3** (luật 6.5: dành cho khi còn lỗi sau 3 vòng); kiểm lại bằng chính bài thử + 71 đột biến + `npm test --day-du` + cổng PR.

## Phát hiện (không sửa — ngoài Phạm vi hoặc ngoài mục tiêu)
- Màu đỏ (`color: 'var(--do)'`) của hai dòng giảm phí giao không được khoá bằng ca nào (đột biến bỏ màu vẫn xanh) — chỉ là màu, cố ý không khoá; nút Huỷ của chi tiết đơn (`onClick`) cũng chưa được D bấm thử (D2 chỉ đo vị trí).
- `A1b` không đếm luật `z-index: var(--x)` / `calc()` (zNum = NaN): hiện không có luật sống nào dùng, nhưng nếu sau này có thì bài không thấy.
- `Settings.jsx:1946-1962` khai LẠI `.modal-overlay` và `.modal` trong thẻ `<style>` của trang (`.modal { max-height: 90vh }`) — trên trang Cài đặt hộp vẫn dùng `vh`, không có `dvh` (file ngoài Phạm vi). Z-index 1000 vẫn nằm trên thanh dưới 45 nên không bị che; chỉ chưa hưởng `dvh`.
- `BanHangMoi.jsx:561-563` là bản chép thứ ba của công thức phí giao gốc (`shipping_fee + giam_ship + giam_aha`) — ngoài Phạm vi; việc sau nên dùng `phiGiaoCuaHoaDon` hoặc hàm tương đương chung.
- `InvoicePrint.jsx:303` và `InvoicePreview.jsx:422` hiện phí giao theo `order.shipping_fee` (phần khách trả, không cộng lại voucher / mã Ahamove) — khác dòng "Phí giao" gốc của `dungHoaDon`; ngoài Phạm vi.
- `.sales-layout>div.cart-panel` z-index 100 trong CSS là luật chết (không lớp nào dùng) — dọn ở việc riêng.
- `cong_cu/tu_thu/kich_ban/05_don_hang.js` là chỗ giữ chỗ cũ (đến bước điền thì lỗi); đề xuất kịch bản tự thử `10_don_hop.js` (mở chi tiết đơn giao ở 390 px, đo nút không bị che, đo dòng Phí giao) — phiếu ngoài Phạm vi (`tu_chay/`).
- Phạm vi ghi `client/src/pages/Don/**` nhưng thư mục thật là `client/src/pages/Orders/**` (Orders.jsx nằm cạnh); không ảnh hưởng việc này.
- Bánh cóc `route ghi không qua loiGhi = 37` báo "đã dọn bớt 10 chỗ → HẠ NGUONG_ROUTE_GHI_KHONG_LOIGHI xuống 37" (CẢNH BÁO 1 của `npm test`) — chuyện của `server/`, có sẵn trước việc này; chủ quán / chat quyết có hạ ngưỡng không.
- Còn 5 chỗ dùng `90vh` chưa có `dvh` (agent soát vòng 1, ngoài Phạm vi): `components/InvoicePrint.jsx:448` (hộp "In lại" mở từ chính màn Đơn, z 1100 — trên iPhone vẫn có thể bị thanh địa chỉ Safari cắt đáy: đáng làm việc riêng), `Kho/kho.css:144` (`.kho-hop-ly-do`), `GiaoHang/giaoHang.css:32` (`.gh-chi-tiet`), `BanHang/banHang.css:97` (`.bh-khung`), `components/ThongTinMon.jsx:44` (80vh) và `kho.css:74` (ảnh 92vh) — cùng với `Settings.jsx` ở trên.
- `Orders.jsx:787` (nit, không sửa): khi hộp đang hiện lời lỗi (`loiXoa`), nút ở khung trên ẩn nhưng câu hướng dẫn vẫn viết `bấm "Mở Huỷ đơn"` — nút nằm ở khung lỗi ngay bên dưới nên vẫn đọc được. Không ảnh hưởng chức năng.
- `Orders.jsx:316` (nit): lỗi mạng khi tải hoá đơn (`hoaDonApi.lay`) hiện thông báo đỏ "Chưa tải phí giao của đơn được" mỗi lần mở chi tiết và chi tiết không có dòng phí — chấp nhận (không nuốt lỗi), hơi ồn.
- D5 chỉ có đơn chế độ Ahamove "cho_khach"; chế độ "quan_giu" cho `giam_aha = 0` (server/utils/giaoHang.js:861) — logic đúng nhưng chưa có ca riêng khoá.
- Gợi ý gọn (agent soát, không bắt buộc): gộp ba khối dòng Phí giao ở `Orders.jsx:583-600` thành một mảng `.map` (một chỗ so id thay vì ba). Không làm: ba dòng đang đọc rõ, C5c/C5d/C5e khoá từng dòng.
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

## Kiểm cuối
- `npm test`: PASS 189 · FAIL 0 · CẢNH BÁO 1 (cũ, không thuộc việc này: `route ghi không qua loiGhi = 37` ở server).
- `node kiem_tra_truoc_khi_giao.js --day-du`: PASS 193 · FAIL 0, băm `dist` khớp `src`. Gói JS tăng ~1,7 kB.
- `cong_cu/thu_DONHOP1.js`: SỐ CA 45 · ✓ 45 đạt · 0 hỏng; phần D (Chromium) 57 ca xanh; đột biến 71/71 (67 BẮT + 4 K5).
- `node tu_chay/cong.js chay . 54f7fcb7^ HEAD viec/DON-HOP-1` trên HEAD dbb5beb4:
  - lần đầu: ✗ [A16] (dòng `SỐ CA` thiếu đường dẫn đầy đủ), sửa; lần hai: ✗ [A16] (đuôi giải thích + byte UTF-8 hỏng do `cut -c`), sửa ở dbb5beb4;
  - lần ba: ✗ [A11] "bài thử ĐỎ trên code PR (thoát 1)" — chạy riêng 4 lần (có một lần ngay sau `npm test`) đều xanh 45/45, KHÔNG tái hiện được; nghi phần D (Chromium) chập chờn khi máy bận;
  - lần bốn (cùng HEAD, cây sạch): `✓ CỔNG CHẠY ĐẠT`.

## Bài học
- **KHOÁ (đã làm trong Phạm vi):** bài thử phủ cả phía HIỂN THỊ lẫn phía GHI/ĐẶT LẠI (setter, id, reset khi mở hộp) — vòng soát 2 bắt thiếu BV-bo-reset-loi-khi-mo-hop, VS-phi-giao-ghi-sai-id…; đã thêm ca B3c/C5d/C5e/B4b/B3d/B1c/C5f + đột biến tương ứng.
- **KHOÁ (đề xuất, ngoài Phạm vi):** `kiem_tra_truoc_khi_giao.js` `MT_SACH` lọc mất `PLAYWRIGHT_BROWSERS_PATH` nên phần D tự in CHƯA KIỂM khi chạy qua `npm test` — đề xuất thêm biến này vào danh sách cho qua, hoặc phép kiểm "bài có phần Chromium phải in ≥1 ca D hoặc dòng CHƯA KIỂM có tên"; ca đỏ: chạy với `/opt/pw-browsers` mất → phải thấy cảnh báo có tên.
- **KHOÁ (đề xuất, ngoài Phạm vi):** phần D chập chờn khi cổng chạy (A11 đỏ 1 lần, không tái hiện) — đề xuất bài Chromium in rõ TÊN ca đỏ trong 5 dòng cuối và đặt hạn chờ từng bước dài hơn; chưa làm vì chưa có ca đỏ tất định.
- **NGUYÊN TẮC (K3):** đo bố cục trước khi giao diện dựng xong cho xanh oan (D11 đo khi `.bottom-nav` chưa có) — phải `waitFor` phần tử rồi mới đo; "Chromium vắng" phải là cảnh báo có tên, không phải xanh.
- **NGUYÊN TẮC (K1):** đổi quyết định giữa chừng (nav z 1000→45 theo bàn 47) thì sửa `ke_hoach.md`, tên đột biến, số ca cùng lượt — nếu không hồ sơ lệch code.
- **NGUYÊN TẮC (K7):** dòng `SỐ CA` phải đúng khuôn `^SỐ CA <đường dẫn đầy đủ>: <N>$`; không cắt chuỗi UTF-8 bằng `cut -c` (sinh byte hỏng) — dùng `python3 -I`.
- **BỎ:** kho nông làm 3 bài cũ đỏ (đã `git fetch --unshallow`, đã có sẵn trong skill); hook chặn `git worktree`/`cp -r` (đã có hướng dẫn trong skill).

HEAD ĐÃ KIỂM: dbb5beb4

## Chat POS bàn 48 — ghép main + gộp
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: c17eb819
