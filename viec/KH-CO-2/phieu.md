# KH-CO-2 — `/api/kh` v56: `co[].uu_dai` (giá ưu đãi từng cỡ: đợt + Giờ vàng) và `mon[].co` ở `GET /don/:ma` (Đặt lại đúng cỡ)

<!-- Phiếu do chat POS bàn 50 soạn 12.12.2026 08:15 (main d03494df). Nguồn: thư App KH `TRA_LOI_APPKH_GUI_POS_11122026d.md` mục 3 câu 1–2.
     Chỉ THÊM trường hiển thị (máy chủ vẫn tự tính tiền đơn — CLAUDE.md §5.1), dùng LẠI hàm có sẵn, không quy tắc tiền mới → chat duyệt kế hoạch
     thay: LÀM THẲNG TỚI HẾT. HẠN CỨNG: cổng ĐẠT + push trước 15:00 T7 12.12 (giờ chốt gộp 20:00; App cần ~4 giờ để đọc). -->

## Nghiệm thu
1. `GET /menu` — mỗi phần tử `co[]` (món nhiều cỡ) thêm `uu_dai`: GỌI ĐÚNG `uuDaiKhach` có sẵn (`server/routes/kh/index.js`) với giá của cỡ
   (`{ ...p, price: c.gia }`), cùng `dsHang`, cùng `gv` (Giờ vàng đang chạy) → `{ gia, pt, hang[] { hang_id, gia, pt } } | null`, cùng dạng `uu_dai`
   của món. `pt` = % giảm SO VỚI GIÁ GỐC CỦA CỠ (`c.gia`). Không chép công thức (LUAT §2 "một quy tắc — một hàm").
   - Cỡ Thường: `co[0].uu_dai` PHẢI bằng `uu_dai` của món (cùng giá gốc) — ca thử khoá.
   - Đối chiếu với đơn thật: tạo đơn App 1 ly cỡ L của món đang có đợt (có / không "+ Hạng thẻ") và trong Giờ vàng → đơn giá dòng máy chủ tính
     = `co[L].uu_dai.hang[hạng khách].gia` (hoặc `.gia` khách không hạng). Ca đối chiếu cho: chỉ đợt · chỉ Giờ vàng · cả hai (luật chọn
     chonGioVang) · không gì (null). Đây là bài bắt lệch giữa App hiện và quầy thu.
2. `GET /don/:ma` — `mon[]` thêm `co`: mã cỡ của dòng (`pos_order_items.co_ma`), `null` với món một cỡ và đơn cũ trước CO-LY-1. Topping con KHÔNG có `co`.
   Khách A không đọc được đơn của khách B (ca 403/404 giữ nguyên).
3. Hợp đồng `HOP_DONG_API_KH.md` → **v56** (CHỈ THÊM): bảng cửa `/menu` + `/don/:ma`, khối máy đọc (`tra`), "Ghi chú v56" ghi rõ:
   `co[].gia_hang` = giá theo hạng + đợt, KHÔNG gồm Giờ vàng (giá ưu đãi thật khi Giờ vàng chạy đọc `co[].uu_dai`);
   `uu_dai.pt` / `uu_dai.hang[].pt` (món và cỡ) = % so với giá gốc `gia` (món) / `co[].gia` (cỡ). Nhật ký cuối file. `thu_HOPDONG_KH.js` thêm ca v56.
4. Bài thử: thêm vào bài của CO-LY-1 / GIAM-DOT-1 hoặc bài mới `cong_cu/thu_KHCO2.js`; đỏ trên main hiện tại, xanh sau vá. Đột biến: tính `co[].uu_dai`
   bằng giá MÓN thay giá CỠ → ĐỎ; bỏ `gv` → ĐỎ (ca Giờ vàng); `mon[].co` luôn null → ĐỎ.
5. (thêm 12.12, thư App KH `YEU_CAU_APPKH_GUI_POS_12122026.md`) Nhãn ô `dong_y_bat_buoc` ở `client/src/pages/CaiDat/AppKhachHang.jsx` ghi rõ:
   "Số phiên bản App bắt buộc (Chính sách riêng tư bản 3 = số 2) — 0 là tắt". Chỉ đổi chữ, không đổi hành vi; build `client/dist`.
6. (thêm 12.12) Câu 403 `CHUA_DONG_Y` đổi thành "Để tiếp tục, bạn cần đọc và đồng ý Chính sách riêng tư và Điều kiện giao dịch chung của quán" — giữ
   `code: CHUA_DONG_Y`; sửa bài thử khoá câu (thu_DONGY2.js) + câu trong hợp đồng.
7. (thêm 12.12) Hợp đồng v56 GHI THÊM (không đổi hành vi — đọc code thật, ghi đúng tên trường): `GET /voucher` `data[]` (code, reward_name, discount_type,
   discount_value, expires_at, status, min_order, valid_to, giam_ship), `GET /diem` `history[]` (id, type, points, reason, created_at), `POST /nhan-ma-bill`
   `data` (voucher_code, discount_type, discount_value, mo_ta); khối máy đọc thêm `topping_toi_da_phan` (/menu) và `khach.hoa_don` (/toi); câu
   "`pos_kh_dong_y.phien_ban` là MỘT số chung cho Chính sách riêng tư + Điều kiện giao dịch chung (App hỏi đồng ý cả hai trong một ô)".
   `thu_HOPDONG_KH.js` xanh với các trường mới ghi.

## Phạm vi
- viec/KH-CO-2/**
- server/routes/kh/index.js
- server/utils/donApp.js
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- cong_cu/gia_lap/**
- kiem_tra_truoc_khi_giao.js
- client/src/pages/CaiDat/AppKhachHang.jsx
- client/dist/**
- server/routes/kh/loi.js

## Ngân sách
~15 dòng code + ~150 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
có (dữ liệu khách — /don/:ma)

## Cấm
- KHÔNG đổi cách máy chủ tính tiền đơn, KHÔNG đổi trường đang có, KHÔNG đụng client/, KHÔNG gộp, KHÔNG đụng main.
