# NHAT-KY-1 — Nhật ký hoạt động: một màn xem "ai làm gì" (chỉ chủ quán)

<!-- Chat POS bàn 52 soạn 24.12.2026. Chủ quán 24.12 17:12: "phải có log (hiện nay chưa có 1 phần nhật ký các hoạt động…)". Chốt 19:09: "Nhật ký: đồng ý".
     Việc BẢO MẬT (xem dữ liệu nhạy cảm) → **CHỜ DUYỆT KẾ HOẠCH**. Model: **Opus**. Lần chạy đầu: đọc + `ke_hoach.md` rồi DỪNG. -->

## Chủ quán đã chốt (LUẬT — không hỏi lại)
1. **Một màn duy nhất** "Nhật ký hoạt động" (ở Quản lý), **chỉ chủ quán** mở được (thêm vào mục 7 QUYEN-THEM-1 — không trao). Mỗi dòng: lúc nào · ai · làm gì · với khách / đơn / phiếu nào
   (bấm mở được) · chi tiết ngắn. Lọc theo người · loại việc · ngày. Mới nhất ở trên, tải dần.
2. **Gom, không làm bản thứ hai** (LUAT §9.2): đọc từ các nguồn ĐÃ CÓ (kế hoạch liệt kê đủ bằng grep: nhật ký cài đặt, việc / duyệt, hoàn tiền, huỷ đơn, chỉnh ví, trao quyền,
   cấp mã `pos_kh_ma_dang_nhap`, xoá tài khoản `pos_xoa_tai_khoan`, đăng nhập nhân viên…). Chỉ việc nhạy cảm CHƯA có chỗ ghi mới thêm ghi — qua MỘT hàm chung.
3. **Bắt buộc có trong màn:** cấp mã đăng nhập App · khoá / đình chỉ / xoá tài khoản (khách và nhân viên) · sửa thông tin khách · hoàn tiền · huỷ đơn · chỉnh ví / điểm tay ·
   đổi quyền / ★ quyền thêm · đổi cài đặt. Nguồn nào sinh ra từ OTP-QUAY-2 / KHOA-KH-1 thì nối khi các việc đó gộp (kế hoạch để chỗ nối rõ ràng).
4. Chỉ đọc — nhật ký không sửa / xoá được từ màn (append-only). Không hiện mã, mật khẩu, PIN, khoá (chỉ "đã cấp mã", "đã đổi PIN").
5. Đơn giản, ít bấm: mặc định "Hôm nay"; một ô tìm (tên người / SĐT / số đơn).

## Nghiệm thu
- Bài thử đỏ trên gốc → xanh; quản lý / nhân viên gọi thẳng API → 403; mỗi nguồn một ca có dòng hiện đúng.
- K5: các màn nhật ký cũ (nhật ký cài đặt…) vẫn chạy như cũ. Truy vấn có giới hạn trang (không đọc cả bảng). Ghi 1–3 thao tác thử tay.

## Phạm vi
- viec/NHAT-KY-1/**
- server/**
- client/src/pages/QuanLy/**
- client/src/App.jsx
- client/src/components/**
- client/dist/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Việc song song
- OTP-QUAY-2, KHOA-KH-1 thêm nguồn ghi; QUYEN-THEM-2 đổi luồng duyệt. Gộp sau hai việc kia nếu cần nối nguồn của chúng.

## Ngân sách
Kế hoạch tự ước lượng; > ~600 dòng thì đề xuất tách.

## Đổi cấu trúc DB
có thể (chỉ cho việc chưa có chỗ ghi) — bước `server/nang_cap/NNN_*.js`, chỉ THÊM.

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- Không đổi / xoá dữ liệu nhật ký cũ. Chỉ push `git push -u origin viec/NHAT-KY-1`. Không đụng `main`, không merge, không tạo PR.

## Chủ quán duyệt kế hoạch (24.12.2026 21:09, qua chat POS bàn 52)
Lời chủ quán: "Phần tôi đã chốt thì triển khai · Các phần mới cần demo hình ảnh thực tế để chốt".
1. **Kế hoạch `viec/NHAT-KY-1/ke_hoach.md` ĐƯỢC DUYỆT, mọi câu hỏi theo ĐÚNG đề xuất của máy.** Làm tiếp tới hết phiếu.
2. **Màn mới / chỗ nhìn thấy được thay đổi:** dựng màn thật (bản dựng thử, dữ liệu giả) và chụp ảnh khung điện thoại 390 px + máy tính bảng 1024 px,
   lưu `viec/NHAT-KY-1/anh/`, liệt kê trong `trang_thai.md` mục `## Ảnh để chủ quán chốt` (mỗi ảnh một dòng: màn nào, bấm từ đâu, thay đổi gì).
   Chat gom ảnh thành trang demo cho chủ quán; **chưa chốt ảnh thì chat không gộp**.
3. Số bước nâng cấp CSDL: các nhánh QUYEN-THEM-2 · KH-THEM-TT-1 · OTP-QUAY-2 · KHOA-KH-1 · NHAT-KY-1 chạy song song — giữ số tạm như kế hoạch,
   chat đổi số khi gộp nếu trùng (LUAT §9.3). Không chờ hỏi.

## Chat 25.12.2026 — chủ quán chốt ảnh "I: được"; KHOA-KH-1 đã gộp → nối nguồn rồi chat gộp
Chat đã ghép main 032a62e17 (KHOA-KH-1 vừa gộp; trước đó MANKHACH-3, KHO-IN-2, SUA-TIEN-1, BAN-SAO-1). Xung đột chỉ ở dist + `thu_NDAPI1.js` (đếm dòng gắn cửa = 39, giữ cả hai).
**Việc còn lại theo phiếu mục 3** ("nguồn nào sinh ra từ OTP-QUAY-2 / KHOA-KH-1 thì nối khi các việc đó gộp"): nối nguồn **khoá / đình chỉ / mở / xoá tài khoản khách** của
KHOA-KH-1 (bảng `pos_khoa_khach`, đường `server/khoa_khach/`) vào màn Nhật ký hoạt động — đọc nguồn có sẵn, KHÔNG ghi bản thứ hai; một ca có dòng hiện đúng + đột biến;
truy vấn có giới hạn trang. OTP-QUAY-2 chưa gộp — để chỗ nối như kế hoạch. Rồi `npm test --day-du`, cổng, HEAD ĐÃ KIỂM, push, dừng.
