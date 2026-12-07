# DON-HOP-1 — kế hoạch (máy, 07.12.2026)

Việc thường (giao diện) — phiếu ghi "không chờ duyệt". Mọi dòng dưới đây đã đọc code thật trong lượt này (file:dòng ở cột "Đã đọc").

> **Cập nhật 07.12 (sau chat bàn 47 và soát vòng 1):** quyết định cuối của A1 là hạ `.bottom-nav` xuống **z-index 45** (không phải 999 như bản đầu) — các dòng bị thay thế đã sửa tại chỗ bên dưới.
> Số dòng ghi trong bảng "Đã đọc" là của lúc lập kế hoạch và đã trôi (Orders.jsx nay: ba hộp ở ~447 / 773 / 862, nút Huỷ chi tiết ~731, điều kiện "Xử lý sự cố" ~719) — luôn `grep` lại.
> Tên ca thật (A1a–A1g, B1–B4 + B3c, C0–C5e, D1–D11) và ánh xạ từng mục nghiệm thu nằm ở `trang_thai.md`, mục "Bằng chứng từng mục nghiệm thu"; các tên B5 / B6 / C6–C8 / A1f-Chromium trong bảng ca bên dưới là tên của kế hoạch, nay là D1–D11.

## Điều đã đọc (K1)

| Điều | Đã đọc |
|---|---|
| `.modal-overlay` z-index 1000 · `.modal` `max-height: 90vh` | `client/src/index.css:569-587` |
| `.bottom-nav` (≤ 768 px) `position: fixed; z-index: 1000`, đứng SAU trong DOM → thắng lớp phủ cùng z-index | `index.css:792-808` |
| Giỏ hàng thu gọn `.cart-panel` z-index 100, `bottom: 70px` → phải vẫn nằm DƯỚI thanh dưới (nút tròn Bán hàng nhô 26 px) | `index.css:759-768` |
| Lớp phủ riêng z-index 1000 KHÔNG dùng `.modal-overlay` (style trực tiếp): `Orders.jsx` 440 · 742 · 821, `Settings.jsx:874`, `TramIn/index.jsx:152`, `QrScanModal.jsx:101` | grep `zIndex` |
| Lớp phủ z-index 50 / 60 (`.gh-nen` `.kho-anh-to` `.kho-hop-nen`) từng nằm DƯỚI thanh dưới (z 1000) — không sửa file `giaoHang.css` / `kho.css` (ngoài Phạm vi); chat bàn 47 đề nghị hạ thanh dưới xuống 45 nên chúng nằm TRÊN thanh dưới bằng cùng một sửa | `giaoHang.css:31`, `kho.css:73,78` |
| Bài cũ khoá thứ tự lớp: `thu_DTDINH1.js` A2a-c (dải giờ z 40 < lớp phủ ≥ 50 < thanh dưới) | `cong_cu/thu_DTDINH1.js:106-126` |
| Chi tiết đơn nạp bằng `fetch` + `GET /orders/:id` = `SELECT * FROM pos_orders` + items (CÓ `shipping_fee` = phần khách trả, `giam_ship`, `giam_aha`) | `Orders.jsx:295-308`, `server/routes/orders.js:175-191` |
| Bill in lấy từ `GET /hoa-don/:id` → `tien.phi_giao` (khách trả) + `tien.giam_ship` + `giao.giam_aha`; tờ in vẽ phí GỐC = khách trả + giam_ship + giam_aha | `server/routes/hoaDon.js:98-152`, `client/src/utils/hoaDon.js:188-197` |
| `giam_aha` ở bill chỉ khác 0 khi chế độ "cho khách" | `server/utils/giaoHang.js:858-862` |
| `hienNutHuy(user, hasPermission, ngayTao)` + nút Huỷ chi tiết đang chép thêm `status === 'completed' && !laDonNap(...)` | `HopHuyDon.jsx:13-14`, `Orders.jsx:699` |
| Hộp "Xoá hẳn" (owner) mở từ dòng danh sách (`xoa` prop) — dòng danh sách KHÔNG có `items` nhưng có `la_don_nap` | `Orders.jsx:173-198, 738-795`, `Orders/DanhSachDon.jsx:49-52`, `server/utils/donQuay.js:13` |
| Máy chủ trả `DON_GIAO_DA_GOI_XE` (400/409…) có `code`; `api.js` gắn `err.code` | `server/utils/giaoHang.js:465`, `client/src/utils/api.js:101-109` |
| `QUYEN-RA-1` (PR #175) sửa dòng điều kiện nút "Xử lý sự cố" (`Orders.jsx:687`): **KHÔNG đụng dòng đó**; sửa của mình ở dòng 699 (nút Huỷ) cách ≥ 10 dòng | lưu ý chủ quán |

## Phương án

### A1 — hộp nổi nằm TRÊN thanh dưới (index.css + Orders.jsx)
- **A (chọn):** hạ `.bottom-nav` z-index 1000 → **45** (MỘT chỗ; bản đầu ghi 999 — đổi theo chat bàn 47 vì 999 vẫn đè hộp Kho / Giao hàng z 50 / 60). Mọi lớp phủ z ≥ 50 (`.modal-overlay` + hộp riêng + Kho + Giao hàng) tự nằm trên; `.cart-panel` z 100 là luật chết (không lớp nào dùng nó trong `.jsx`) nên không còn gì đè lên thanh dưới. +`.modal` thêm `max-height: 90dvh` sau dòng `90vh` (dự phòng); thêm lớp `.hop-vua-man { max-height: 90vh; max-height: 90dvh }` cho 3 hộp của Orders.jsx (style trực tiếp không lặp khoá được) — bỏ `maxHeight: '90vh'` trực tiếp. ~8 dòng. Rủi ro: nhỏ (thanh dưới vẫn trên giỏ + mọi nội dung ≤ 100).
- B: nâng z-index từng lớp phủ lên 1050 — sửa 6 chỗ, có chỗ ngoài Phạm vi (Settings, TramIn, QrScan). Nhiều dòng hơn, bỏ.
- B': chừa đáy `calc(var(--cao-thanh-duoi)+…)` cho `.modal-overlay` — hộp bị cắt và vẫn thấy thanh dưới giữa màn; không chữa 6 hộp riêng. Bỏ.

### A2 — nút "Mở Huỷ đơn" (Orders.jsx)
- **A (chọn):** `huyDuoc(o)` MỘT vị từ trong component (`status completed` · `!laDonNap` · `hienNutHuy`) dùng cho nút Huỷ của chi tiết (đổi dòng 699, bỏ biểu thức chép) và cho hộp "Xoá hẳn". `laDonNap` đọc thêm `la_don_nap` của dòng danh sách (dòng danh sách không có `items` → nếu không, đơn nạp lọt qua vị từ). Hộp "Xoá hẳn": câu hướng dẫn kèm nút **Mở Huỷ đơn** (khi `huyDuoc(deleteOrder)`) → đóng hộp xoá, `setHuyDon(deleteOrder)` (cùng hộp `HopHuyDon` như nút Huỷ chi tiết). Lỗi `DON_GIAO_DA_GOI_XE` khi bấm Xoá hẳn → lời lỗi hiện NGAY TRONG hộp (khung đỏ) cùng nút; lỗi khác vẫn báo thông báo như cũ. ~22 dòng.
- B: chỉ thêm nút ở hộp, không sửa lỗi trong hộp — lời lỗi (thông báo nổi dưới cùng) vẫn không có nút → trượt A2. Bỏ.

### A3 — dòng Phí giao (utils/hoaDon.js + Orders.jsx)
- **A (chọn):** `phiGiaoCuaHoaDon(hd)` (hoaDon.js) trả `{ goc, giamAha, giamShip }` = đúng 3 số mà tờ in dùng; `dungHoaDon` gọi CHÍNH hàm này (bỏ biểu thức chép ở 189 + 194 — một quy tắc một hàm). Orders.jsx: sau khi mở chi tiết gọi `hoaDonApi.lay(id)` (cùng nguồn bill, qua `api.js` — không thêm `fetch` trần), vẽ "Phí giao" (+goc) · "Mã Ahamove" (−) · "Giảm phí giao" (−) giữa "Giảm giá" và "Tổng cộng", chỉ dòng > 0; lỗi tải → `baoLoiTu` (không nuốt). Bỏ kết quả của đơn khác nếu người dùng mở đơn mới (so `id`). ~25 dòng.
- B: tự tính từ cột `shipping_fee`/`giam_ship`/`giam_aha` của `selectedOrder` (không thêm cuộc gọi) — là chép công thức lần hai và `giam_aha` trên cột ≠ `giao.giam_aha` của bill ở chế độ "quán giữ" → phiếu cấm ("KHÔNG tự tính lại"). Bỏ.

Tổng ước: ~55 dòng code (ngân sách ~80) + bài thử ~200 dòng.

## Ca thử ↔ Nghiệm thu (`cong_cu/thu_DONHOP1.js`)

| Nghiệm thu | Ca |
|---|---|
| A1 | (tên ca THẬT trong bài thử cuối) A1a thanh dưới z < MỌI lớp phủ toàn màn trong CSS đã build · A1b (K5) thanh dưới vẫn trên nội dung thường: không luật z-index sống nào ≥ thanh dưới trừ lớp nổi khai tên (thông báo / chuông / thanh lưu ≥ 9000); `.cart-panel` z 100 là luật chết · A1c thanh dưới z < mọi lớp phủ style trực tiếp trong mọi `.jsx` · A1d `.modal` khai `90vh` rồi `90dvh` SAU · A1e `.hop-vua-man` khai `90vh` rồi `90dvh` SAU · A1f Orders.jsx không còn `maxHeight: '90vh'` trực tiếp, ba hộp dùng `hop-vua-man` · A1g thứ tự lớp 40 < nav < 1000 < 9500 < 10000 · (Chromium, kho tạm, 360/390/430/800 px) D1/D1b/D2/D10 nút cuối các hộp KHÔNG bị `.bottom-nav` che (`elementFromPoint`), D11 lớp Kho / Giao hàng phủ cả đáy, D9 K5 nút tròn bấm được; ảnh chụp |
| A2 | B1 đúng MỘT chỗ gọi `hienNutHuy(` ở thân màn (không chép) · B2 vị từ `huyDuoc` chạy thật (trích từ nguồn, nạp bằng `Function`): người huỷ được → true (K5: quản lý cùng ngày, chủ quán đơn cũ, dòng danh sách đơn thường) · không được → false (không quyền, quản lý đơn hôm trước, đơn đã huỷ, đơn nạp theo `items` VÀ theo `la_don_nap`) · B3 hộp Xoá hẳn có nút "Mở Huỷ đơn" bọc `huyDuoc(deleteOrder)`, bấm → `setHuyDon(deleteOrder)` + đóng hộp · B4 lỗi `DON_GIAO_DA_GOI_XE` → `setLoiXoa`, khung lỗi trong hộp có nút cùng bọc · B5 (Chromium) mở hộp "Xoá hẳn" của đơn (chủ quán) → thấy nút → bấm → thấy hộp "Huỷ đơn <mã> — lý do" |
| A3 | C1 `phiGiaoCuaHoaDon` số TÍNH TAY: hd {phi_giao 16.000} → goc 16.000, 0, 0 · hd {phi_giao 16.000, giam_ship 5.000, giao.giam_aha 3.000} → goc 24.000, aha 3.000, ship 5.000 · không giao → 0 · C2 các dòng + Tổng: 19.000 + 16.000 = 35.000; đơn mã Ahamove 40.000 + 24.000 − 3.000 − 5.000 = 56.000 (cộng đúng `tien.tong`) · C3 `dungHoaDon` vẫn ra y dòng cũ (đối chiếu số tính tay: dòng Phí giao gốc, Mã Ahamove, Giảm phí giao) · C4 `dungHoaDon` gọi `phiGiaoCuaHoaDon` (một hàm — không còn `giam_aha` đọc ở chỗ khác trong hoaDon.js) · C5 Orders.jsx dựng dòng từ `phiGiaoCuaHoaDon` + `hoaDonApi.lay` · C6 (Chromium) đơn 19.000 + phí giao 16.000 trên kho tạm → hộp chi tiết có dòng "Phí giao" 16.000đ, Tổng 35.000đ; đơn không giao → không dòng "Phí giao" |
| Bài cũ | `thu_DTDINH1` (A2a-c), `thu_DONGOP1`, `thu_HUY1`… chạy lại, phải xanh |

Đột biến (`dot_bien.py`): mỗi chỗ vá một `VS-` và một `BV-` (tên thật, đủ danh sách ở `dot_bien.py` và bảng ở `trang_thai.md`: vd BV-nav-lai-1000, VS-nav-1001-tren-hop, BV-bo-dvh-modal, BV-bo-nut-mo-huy-khung-xoa, VS-vi-tu-bo-don-nap, BV-dong-phi-luon-hien, VS-phi-goc-thieu-giam-aha, BV-dung-hoa-don-tu-tinh-lai…). Đối chứng xanh trước.

## Đường song song cần canh (K4)

- Mọi lớp phủ z-index 1000 (6 chỗ ở bảng trên) — hạ thanh dưới sửa tất cả cùng lúc, không vá từng hộp.
- Lớp phủ z 50 / 60 (giao hàng, kho) — hết bị che nhờ nav 45; ca D11 chèn đúng lớp thật rồi đo.
- Hai nơi mở `HopHuyDon`: nút chi tiết (699) + nút trong hộp xoá — cùng `huyDuoc`.
- Hai nơi dựng dòng phí giao: tờ in (`dungHoaDon`) + chi tiết đơn — cùng `phiGiaoCuaHoaDon`.
- Đường GHI tiền: KHÔNG đụng (chỉ đọc + hiển thị) — không cần ca hai người cùng bấm.

## Luồng hợp lệ phải KHÔNG bị chặn (K5)

1. Thanh dưới vẫn bấm được khi KHÔNG có hộp (ca Chromium: điểm giữa nút tròn là `.bottom-nav`).
2. Thanh dưới vẫn trên nội dung thường của trang (A1b: không luật z-index sống nào ≥ thanh dưới trừ lớp nổi khai tên; giỏ z 100 là luật chết).
3. Hộp thông báo (`.thong-bao-giua` 10000) và hộp PIN (`.hoi-pin-nen` 9500) vẫn trên hộp thường (A1g: 40 < 45 < 1000 < 9500 < 10000).
4. Quản lý huỷ đơn hôm nay / chủ quán huỷ đơn cũ vẫn thấy nút Huỷ chi tiết như trước.
5. Đơn không giao: không thêm dòng; đơn có phí cũ nhập tay (`shipping_fee` > 0, không voucher): dòng "Phí giao" = số đó.
6. Tờ in dùng `dungHoaDon` ra y số cũ (C3).

## Sau soát kế hoạch (agent phụ chỉ đọc, 07.12) — đã nhận
- Thêm ca A1g: thứ tự lớp trong CSS đã build — thanh dưới 45 < `.modal-overlay` 1000 < `.hoi-pin-nen` 9500 < `.thong-bao-giua` 10000 (luồng hợp lệ 3 có ca riêng).
- Ca Chromium 800 px: khẳng định `.bottom-nav` là `display: none` ở đó (hộp vẫn vừa khung nhìn).
- Thêm ca B6: đường "bấm Xoá hẳn → máy chủ trả `DON_GIAO_DA_GOI_XE` → khung lỗi + nút trong hộp" chạy ở Chromium (đơn đã gọi xe dựng trong kho tạm bằng dòng `pos_giao_chuyen` có `ma_ahamove`), không chỉ dò chuỗi.
- Thêm ca C7: đơn có phí giao cũ nhập tay (không voucher) → dòng "Phí giao" = số đó; C8: đơn có mã Ahamove + giảm ship ở chi tiết đơn (Chromium: ghi `giam_ship` vào cột đơn + dựng `pos_giao_chuyen` cho_khach để bill trả `giao.giam_aha`).
- Phát hiện (ghi, không sửa): `Settings.jsx:1947-1962` tự khai lại `.modal-overlay` / `.modal` (đè dvh); `BanHangMoi.jsx:561-563` chép công thức phí giao gốc lần ba; `InvoicePrint.jsx:303` + `InvoicePreview.jsx:422` hiện phí giao theo cột `shipping_fee`; `.gh-nen` / `.kho-anh-to` / `.kho-hop-nen` z 50/60 từng nằm dưới thanh dưới (nay hết nhờ nav 45).
- Dòng danh sách có đủ `status`, `created_at` (`SELECT o.*`, orders.js:~100) → vị từ `huyDuoc` dùng được cho dòng danh sách.
