# KHACH-TQ-1 — Tab Khách làm lại: tìm nhanh, tổng quan một dòng, sáu ô nhóm, nhắn tin gọi đúng tên

<!-- Chat POS bàn 53, 26.12.2026. Chủ quán duyệt: màn danh sách + nhắn tin 17:15 ("KH1: Được, làm đi"), màn một khách 13:17 ("KH2: Được"). Model: **Opus**. CHẠY THẲNG tới hết. -->

**Đọc trước:** `client/src/pages/Customers.jsx`, `client/src/pages/QuanLy/locKhach.js`, `server/utils/docKhach.js`, `server/routes/customers-v2.js`, `server/thong_bao/` (cả thư mục), `server/utils/membershipStatus.js`.
**Bản đã duyệt:** `viec/KHACH-TQ-1/ban_duyet.html` (kèm `pos.css`; `postMessage('nv')` = máy nhân viên, `'chu'` = máy chủ quán). Chép hành vi, bố cục, câu chữ; không chép mã, không chép dữ liệu giả.

## Chủ quán đã chốt
- Đơn giản, tổng quát, dễ làm việc hằng ngày; không bỏ chức năng nào đang có (gom vào "Việc khác"), quyền + PIN như cũ.
- **Tiền của khách:** nhân viên KHÔNG thấy số tiền ở danh sách, chỉ thấy khi mở từng khách. Chủ quán + người được xem báo cáo thấy tiền từng khách, ô "Có tiền ví", và tổng tiền trong dòng tổng quan khi mở ra.
- **Sinh nhật** gồm hôm nay + 7 ngày tới, có ngày cụ thể.
- **Không gửi tin hàng loạt kiểu giống nhau:** mỗi khách nhận tin mang đúng tên mình; bấm vào khách thì nhắn riêng.
- **Zalo:** chủ quán hỏi tin đi từ Zalo nào → đi từ Zalo đang đăng nhập trên máy đang bấm. Màn phải ghi rõ câu này (mục C4).

## A. Danh sách
1. Ô tìm trên cùng (tên không dấu hoặc số). Số đủ 9–11 chữ số chưa có → "Thêm khách này" / "Cấp mã đăng nhập App" (đường đang có, giữ quyền và giới hạn của OTP-QUAY-2).
2. MỘT dòng tổng quan tuần này so tuần trước (khách ghé, thêm / bớt bao nhiêu; câu chữ đúng chiều tăng, giảm, bằng). Bấm mở: cột 6 tuần chia khách mới / quay lại · % khách mới có quay lại · % đơn có số điện thoại · (người được xem) tổng tiền khách gửi quán.
   "Ghé" = có đơn không huỷ, không đơn thử, đếm một lần mỗi khách mỗi ngày. Định nghĩa từng số ghi ở một chỗ trong máy chủ; chưa đủ dữ liệu thì ghi "chưa đủ số", không hiện 0%.
3. Sáu ô vừa là số vừa là bộ lọc: Sinh nhật · Lâu chưa ghé (30 ngày, luật `lau_chua_ghe`) · Thẻ sắp hết (`expiring_soon`) · Khách ruột (≥ 4 ngày ghé trong 60 ngày) · Khách mới (`moi_30`) · Có tiền ví. Người không được xem tiền: ô thứ sáu là "Tất cả".
   Số trên ô và danh sách mở ra dùng CHUNG một điều kiện; nhóm đã có trong `nhomKhach.js` thì gọi lại, nhóm mới (khách ruột, sinh nhật theo ngày) thêm vào đó. Sinh nhật vắt qua cuối năm, 29/02 ở năm không nhuận (tính 28/02).
4. Danh sách tải từng trang từ máy chủ. Mặc định "Vừa ghé quán".

## B. Màn một khách
Ví · điểm · voucher; ghi chú bấm là sửa; bốn nút Bán hàng · Nạp tiền (sang màn Bán hàng, chọn sẵn khách) · Tặng · Đổi quà; đơn gần đây; "Việc khác" gom phần còn lại. Máy tính bảng ngang / máy tính: hai cột. Khách bị khoá: giữ nhãn và chặn như hôm nay.

## C. Nhắn tin
1. Một ngăn soạn cho cả nhóm lẫn một khách. Người viết chỉ gõ lời; máy tự đặt "<xưng hô> <tên> ơi," (không xưng hô → "<tên> ơi,"; không tên → "Bạn ơi,"). Câu mẫu theo nhóm; "Xem khách khác" để thấy tin thật của từng người.
2. Nhóm: chỉ người có App và đang nhận Ưu đãi mới nhận; ghi rõ bao nhiêu người nhận, bao nhiêu chưa có App. Hỏi lại một lần rồi gửi. Đi ĐÚNG đường gửi `server/thong_bao/` (trần tin mỗi ngày, giờ yên lặng, công tắc, nhật ký, báo cáo tin); gửi lại do bấm hai lần không thành hai tin.
3. Một khách: "Gửi trong App" (một chiều; cùng luật trần và giờ yên lặng) và "Nhắn Zalo". Sinh nhật: chỉ mời gửi cho nhóm hôm nay.
4. **Nhắn Zalo:** chép lời nhắn (có tên) vào bộ nhớ tạm rồi mở `https://zalo.me/<số>`; báo "Đã chép lời nhắn, dán vào Zalo". Ngay dưới nút ghi: **"Tin đi từ Zalo đang đăng nhập trên máy này."** Chép không được thì hiện chữ để tự chép. POS không gửi gì tới Zalo, không giữ tài khoản Zalo nào, không ghi "đã gửi".
5. Quyền `gui_thong_bao_khach`; không có quyền thì không thấy nút Nhắn tin.

## D. Không lộ tiền (máy chủ, không chỉ ẩn trên màn)
Hôm nay `GET /v2/customers` trả `balance`, `total_topup`, `total_spent` của MỌI khách cho mọi nhân viên. Sửa: người không có quyền xem báo cáo thì danh sách và tìm kiếm KHÔNG có các trường này; mở một khách thì có `balance` như cũ.
Rà mọi cửa khác trả danh sách khách và mọi màn đọc các trường đó (ô tìm khách ở Bán hàng, chọn người thân, Quản lý khách…): thứ tự đúng là chọn khách → mới đọc ví của khách đó. Bán hàng, thu tiền bằng ví, ví người thân phải chạy y như cũ, không thêm thao tác,
không chậm thấy được. Ghi bảng rà ở `trang_thai.md`.

## Nghiệm thu
- Đỏ trên gốc → xanh, đột biến VS- + BV- có đối chứng. Ca bắt buộc: nhân viên gọi thẳng mọi cửa danh sách không thấy tiền; số trên ô = số dòng mở ra; tin mang đúng tên từng người (tên có dấu nháy, thiếu tên, thiếu xưng hô); người tắt Ưu đãi không nhận; bán hàng bằng ví qua tài khoản nhân viên.
- Kịch bản trên bản sao toàn hệ: nhân viên tìm khách → bán bằng ví; chủ quán nhắn nhóm sinh nhật.
- 2.000 khách, 20.000 đơn: mở tab và bấm ô dưới 1 giây ở kho thử; ghi số đo.
- `npm test -- --day-du`, `node tu_chay/cong.js chay` ĐẠT.
- Ảnh màn thật 390 + 1024, cả hai vai → `viec/KHACH-TQ-1/anh/` + mục `## Ảnh để chủ quán chốt`. Chỗ nào khác bản đã duyệt thì ghi rõ khác gì, vì sao.

## Phạm vi
- viec/KHACH-TQ-1/**
- client/src/pages/Customers.jsx
- client/src/pages/Khach/**
- client/src/pages/QuanLy/locKhach.js
- client/src/pages/BanHang/**
- client/src/components/**
- client/src/utils/**
- client/src/App.jsx
- client/src/index.css
- client/dist/**
- server/khach/**
- server/routes/customers-v2.js
- server/routes/customers.js
- server/index.js
- server/utils/docKhach.js
- server/thong_bao/**
- cong_cu/thu_*.js
- cong_cu/ban_sao/**
- kiem_tra_truoc_khi_giao.js

## Việc song song
**COMBO-1b** đang sửa `BanHangMoi.jsx`, `KhungChonMon.jsx`, `banHang.css`, `utils/api.js` và có thể gộp trước: ở các tệp này chỉ sửa đúng dòng cần cho mục D, ghi Phát hiện từng dòng. **LICH-HO-2** (Cài đặt) không trùng.

## Đổi cấu trúc DB
không (thiếu chỉ mục cho tốc độ thì ghi `## Câu hỏi` kèm số đo)

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- Không gửi tin thật ra ngoài khi thử. Không ghi số điện thoại khách thật vào kho, log, báo cáo. Không đổi luật tiền, điểm, ví, trần tin. Không đổi `/api/kh`.
- Chỉ push `git push -u origin viec/KHACH-TQ-1`. Không đụng `main`, không merge, không tạo PR.
