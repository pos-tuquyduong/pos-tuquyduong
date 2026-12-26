# KHOA-KH-1 — Chủ quán khoá / đình chỉ / xoá tài khoản khách

<!-- Chat POS bàn 52 soạn 24.12.2026. Chủ quán 24.12 17:12: "Tôi là owner cần có full access có nghĩa là có quyền đình chỉ, khoá và xoá bất cứ tài khoản nào cả khách và nhân viên".
     Chốt 19:09 (nguyên văn): "TK khách: đồng ý khoá (có hạn = đình chỉ) + xoá, chỉ chủ quán; khách bị khoá đến quầy: bán như khách lẻ".
     Việc BẢO MẬT + TIỀN (xoá đụng ví / điểm / gói) → **CHỜ DUYỆT KẾ HOẠCH** + Bảng tình huống lỗi. Model: **Opus**. Lần chạy đầu: đọc + `ke_hoach.md` rồi DỪNG. -->

## Hiện trạng (chat đọc code main 28c4dbfb2)
- Nhân viên: chủ quán đã khoá (`is_active`, `PUT /users/:id`) và xoá (`DELETE /users/:id`) được — `server/routes/users.js`. Không đổi.
- Khách: KHÔNG có khoá / đình chỉ / xoá từ POS. Chỉ có khách tự xoá trong App (XOA-TK-1, `server/utils/xoaTaiKhoan.js`, nhật ký `pos_xoa_tai_khoan`).
  `server/middleware/khachAuth.js` không kiểm trạng thái khoá.

## Chủ quán đã chốt (LUẬT — không hỏi lại)
1. **Chỉ chủ quán** (`owner`) — không thuộc danh sách ★ Quyền thêm trao được (thêm vào mục 7 "luôn chỉ chủ quán" của QUYEN-THEM-1). Nhập PIN chủ quán khi khoá / xoá.
2. **Khoá** tài khoản khách, có ô **hạn** (bỏ trống = khoá tới khi mở; có ngày = **đình chỉ** tới ngày đó, tự hết) + **lý do** bắt buộc. Mở khoá được.
   Khi khoá: App của khách bị đăng xuất NGAY ở lần gọi kế tiếp (token cũ hết hiệu lực), không đăng nhập / xin mã / nhận mã bill / nhận điểm / đặt đơn App được — trả lỗi
   `{ error, code: 'TK_BI_KHOA' }` (một mã, mọi cửa `/api/kh` cần token khách; kế hoạch liệt kê đủ cửa, K4). Đổi `/api/kh` → `HOP_DONG_API_KH.md` + `PHIEN_BAN` + nháp thư App KH.
3. **Khách bị khoá đến quầy: bán như khách lẻ** — quầy không cộng điểm, không trừ ví / gói / voucher của tài khoản đó, không ghi đơn vào tài khoản; quầy hiện nhãn "Tài khoản đang khoá"
   khi tra SĐT (nhân viên không thấy lý do — chỉ chủ quán thấy). Tiền / điểm / gói của khách GIỮ NGUYÊN trong lúc khoá; mở khoá là dùng lại như cũ.
4. **Xoá** tài khoản khách: dùng lại ĐÚNG đường khách tự xoá (`xoaTaiKhoan.js`: ẩn danh, bỏ số dư / điểm / voucher / gói theo luật XOA-TK-1 chủ quán đã chốt 01.12) — không viết
   đường thứ hai. Thêm: người xoá = chủ quán + lý do; màn xác nhận hiện rõ số tiền ví / điểm / gói sẽ mất trước khi nhập PIN. Không hoàn tác được.
5. Mọi lần khoá / mở / xoá ghi nhật ký (ai, lúc nào, khách nào, hạn, lý do) — bảng riêng chỉ THÊM; màn xem gộp ở NHAT-KY-1. Sao lưu / khôi phục: kế hoạch đề xuất có giữ trạng thái khoá không.
6. Nhân viên: giữ y nguyên khoá / xoá hiện có; kế hoạch kiểm chủ quán khoá / xoá được MỌI tài khoản nhân viên kể cả quản lý (không tự xoá mình).

## Nghiệm thu
- Bài thử đỏ trên gốc → xanh; đột biến từng vế: không phải owner; khoá hết hạn tự mở; token cũ sau khoá; quầy bán cho khách khoá không cộng điểm / không trừ ví.
- K5: khách không khoá dùng App như cũ; quầy bán khách thường như cũ; khách tự xoá trong App như cũ; Đối soát không lệch.
- Tiền: xoá dùng chung hàm XOA-TK-1 → đối soát như khách tự xoá. Ghi 1–3 thao tác chủ quán thử tay.

## Bảng tình huống lỗi phải giả lập (tối thiểu)
| Tình huống | Phải đúng |
|---|---|
| Quản lý có mọi ★ quyền gọi thẳng API khoá / xoá khách | 403 |
| Khách đang mở App giữa chừng đặt đơn thì bị khoá | đơn bị chặn `TK_BI_KHOA`, không trừ tiền |
| Đình chỉ tới hôm qua | tự mở, không cần thao tác |
| Khoá ví mẹ có ví con / thẻ gia đình | kế hoạch nêu cách xử lý, chủ quán duyệt |
| Khách bị khoá nạp tiền / mua gói ở quầy | không ghi vào tài khoản — bán như khách lẻ (nạp / gói: chặn hay không — kế hoạch hỏi) |

## Phạm vi
- viec/KHOA-KH-1/**
- server/**
- client/src/pages/Customers.jsx
- client/src/pages/KhachHang/**
- client/src/components/**
- client/src/pages/BanHang/**
- client/dist/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

- cong_cu/thu_DIEMHESO2.js  (chat ghép main 25.12 — CHỈ số phiên bản hợp đồng 68, LUAT §6.7)
- cong_cu/thu_DIEMHESO3.js  (chat ghép main 25.12 — CHỈ số phiên bản hợp đồng 68, LUAT §6.7)
- cong_cu/thu_GIOVANG1.js  (chat ghép main 25.12 — CHỈ số phiên bản hợp đồng 68, LUAT §6.7)
- cong_cu/thu_LOINHO1.js  (chat ghép main 25.12 — CHỈ số phiên bản hợp đồng 68, LUAT §6.7)
- cong_cu/thu_TANGTAY1.js  (chat ghép main 25.12 — CHỈ số phiên bản hợp đồng 68, LUAT §6.7)
## Việc song song
- OTP-QUAY-2 (cấp mã), TIEN-THUA-2, CT-1b, MANKHACH-3 sửa màn Bán hàng / `/api/kh`. Ghi Phát hiện, chat xếp thứ tự gộp.

## Ngân sách
Kế hoạch tự ước lượng; > ~600 dòng thì đề xuất tách.

## Đổi cấu trúc DB
có — bước `server/nang_cap/NNN_*.js`, chỉ THÊM.

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- Không đổi luật XOA-TK-1 (khách tự xoá). Không xoá cứng dòng tiền / sổ (append-only, CLAUDE.md §5.4).
- Chỉ push `git push -u origin viec/KHOA-KH-1`. Không đụng `main`, không merge, không tạo PR.

## Chủ quán duyệt kế hoạch (24.12.2026 21:09, qua chat POS bàn 52)
Lời chủ quán: "Phần tôi đã chốt thì triển khai · Các phần mới cần demo hình ảnh thực tế để chốt".
1. **Kế hoạch `viec/KHOA-KH-1/ke_hoach.md` ĐƯỢC DUYỆT, mọi câu hỏi theo ĐÚNG đề xuất của máy.** Làm tiếp tới hết phiếu.
2. **Màn mới / chỗ nhìn thấy được thay đổi:** dựng màn thật (bản dựng thử, dữ liệu giả) và chụp ảnh khung điện thoại 390 px + máy tính bảng 1024 px,
   lưu `viec/KHOA-KH-1/anh/`, liệt kê trong `trang_thai.md` mục `## Ảnh để chủ quán chốt` (mỗi ảnh một dòng: màn nào, bấm từ đâu, thay đổi gì).
   Chat gom ảnh thành trang demo cho chủ quán; **chưa chốt ảnh thì chat không gộp**.
3. Số bước nâng cấp CSDL: các nhánh QUYEN-THEM-2 · KH-THEM-TT-1 · OTP-QUAY-2 · KHOA-KH-1 · NHAT-KY-1 chạy song song — giữ số tạm như kế hoạch,
   chat đổi số khi gộp nếu trùng (LUAT §9.3). Không chờ hỏi.
