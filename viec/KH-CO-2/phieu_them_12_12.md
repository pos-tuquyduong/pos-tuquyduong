# Bản soạn sẵn phần THÊM vào `viec/KH-CO-2/phieu.md` (thư App KH 12.12) — chat / chủ quán commit

Máy không sửa được `phieu.md` (người gác `G1-PHIEU`: "phiếu và biên bản soát không được sửa"). Chat POS bàn 50 dặn máy tự làm commit
`PHIEU: KH-CO-2 — thêm việc nhỏ thư App 12.12` — bị chặn, nên máy soạn nguyên văn dưới đây. Chat dán vào `phieu.md` rồi commit với đúng tiêu đề đó.

Ghi chú tên file: thư ghi `server/utils/dongY.js`, nhưng grep `CHUA_DONG_Y` → câu 403 nằm ở `server/routes/kh/loi.js:25` (`dongY.js` chỉ có hàm đọc /
kiểm đồng ý, không có câu). Phạm vi dưới ghi `loi.js`.

## Thêm vào cuối mục `## Nghiệm thu` (sau mục 4)
```
5. (thêm 12.12, thư App KH `YEU_CAU_APPKH_GUI_POS_12122026.md`) Nhãn ô `dong_y_bat_buoc` ở `client/src/pages/CaiDat/AppKhachHang.jsx` ghi rõ:
   "Số phiên bản App bắt buộc (Chính sách riêng tư bản 3 = số 2) — 0 là tắt". Chỉ đổi chữ, không đổi hành vi; build `client/dist`.
6. (thêm 12.12) Câu 403 `CHUA_DONG_Y` đổi thành "Để tiếp tục, bạn cần đọc và đồng ý Chính sách riêng tư và Điều kiện giao dịch chung của quán" — giữ
   `code: CHUA_DONG_Y`; sửa bài thử khoá câu (thu_DONGY2.js) + câu trong hợp đồng.
7. (thêm 12.12) Hợp đồng v56 GHI THÊM (không đổi hành vi — đọc code thật, ghi đúng tên trường): `GET /voucher` `data[]` (code, reward_name, discount_type,
   discount_value, expires_at, status, min_order, valid_to, giam_ship), `GET /diem` `history[]` (id, type, points, reason, created_at), `POST /nhan-ma-bill`
   `data` (voucher_code, discount_type, discount_value, mo_ta); khối máy đọc thêm `topping_toi_da_phan` (/menu) và `khach.hoa_don` (/toi); câu
   "`pos_kh_dong_y.phien_ban` là MỘT số chung cho Chính sách riêng tư + Điều kiện giao dịch chung (App hỏi đồng ý cả hai trong một ô)".
   `thu_HOPDONG_KH.js` xanh với các trường mới ghi.
```

## Thêm vào cuối mục `## Phạm vi`
```
- client/src/pages/CaiDat/AppKhachHang.jsx
- client/dist/**
- server/routes/kh/loi.js
```
