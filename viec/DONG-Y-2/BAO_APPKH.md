# Thư POS → App KH — DONG-Y-2: bắt buộc đồng ý Chính sách riêng tư (`CHUA_DONG_Y`, hợp đồng v45)

Gửi chat App KH (qua chủ quán). POS 10–11.12.2026, nhánh `viec/DONG-Y-2` (chờ gộp — số hợp đồng lấy số kế tiếp lúc gộp, hiện ghi v45).
Bản 11.12 thay bản 10.12: chủ quán duyệt (10.12 18:52) chặn thêm 4 cửa cho khớp Chính sách bản 3 Điều 3, và đổi lời thành MỘT câu giải thích.

## Tóm tắt
- POS thêm ô Cài đặt "Bắt buộc đồng ý Chính sách riêng tư từ bản số" (khoá `dong_y_bat_buoc`). **Mặc định 0 = TẮT** → gộp xong App hiện tại chạy y như cũ.
- Chủ quán CHỈ gõ số (vd 3) SAU KHI App KH báo lại "App đã xử lý `CHUA_DONG_Y`" (xem mục cuối). Số chủ quán gõ = đúng số bản chính sách App đang hiện.
- Mã mới: **403 `CHUA_DONG_Y`**. Lời (`error`) — MỘT câu cho mọi cửa: **"Để tiếp tục, bạn cần đọc và đồng ý Chính sách của quán"**.

## App xử lý một cách cho MỌI cửa
Nhận `CHUA_DONG_Y` ở BẤT KỲ cửa nào → hiện câu trên + mở màn đồng ý bản App đang hiện → `POST /toi/dong-y { phien_ban }` → làm lại ĐÚNG thao tác khách vừa bấm
(cùng thân; đặt đơn cùng `khoa_gui`, đổi quà cùng `ma_bam`). Khách không đồng ý thì thôi — POS chưa ghi gì.
Gợi ý: khi mở App, nếu `/toi` → `khach.dong_y_phien_ban` < bản App đang hiện thì hỏi luôn — khách không bị bất ngờ lúc bấm.

## Các cửa trả `CHUA_DONG_Y` (khi chủ quán đã bật số N > 0)
1. `POST /dang-nhap/xac-minh` — CHỈ khách MỚI (mã đúng + SĐT chưa là khách), đã đủ `ten` + `xung_ho` (thiếu tên vẫn `CAN_TEN` trước), mà
   `dong_y_chinh_sach` thiếu hoặc < N.
   - Chưa tạo tài khoản, chưa phát quà, mã 6 số CHƯA bị dùng, không tốn lượt thử → App gửi lại CÙNG mã kèm `dong_y_chinh_sach` ≥ N là qua.
   - Mã KHÔNG được kéo dài (khác `CAN_TEN`); mã sống 5 phút → App nên hỏi đồng ý ngay trên form đăng ký (ô tích đã có từ 07.12) và gửi kèm ở lần đầu.
   - Mã sai vẫn `MA_SAI`. Khách CŨ đăng nhập (mã hay mật khẩu) KHÔNG bao giờ nhận `CHUA_DONG_Y`.
2. Khách đã đăng nhập mà bản lớn nhất đã đồng ý (`/toi` → `khach.dong_y_phien_ban`) < N hoặc `null` — 5 cửa:
   - `POST /don` — MỌI loại đơn: đồ uống, mua thẻ, nạp ví, mua gift card.
   - `POST /nhan-diem` (nhận điểm theo mã bill) · `POST /nhan-ma-bill` (nhận ưu đãi khách mới) · `POST /qua/:id/doi` (đổi điểm lấy quà) ·
     `POST /gift-card/nhap` (nạp gift card vào ví).
   - Trả 403 trước mọi bước của cửa: không ghi gì (không đơn, không giữ ví, không trừ điểm), không tính lượt thử của cửa.
   - LƯU Ý riêng `POST /don`: `CHUA_DONG_Y` trả TRƯỚC khi POS xét `khoa_gui`. Nếu đây là lần GỬI LẠI của một đơn đã tạo (vd mạng chập chờn đúng lúc chủ quán bật
     công tắc hoặc NÂNG số, vd 2 → 3), đơn đó CÓ THỂ đã có và ví đã trừ — App ĐỪNG báo "đơn chưa tạo". Hợp đồng v45 đã thêm 403 `CHUA_DONG_Y` vào ngoại lệ của
     "Luật 4xx". Đồng ý xong gửi lại CÙNG khoá → nhận đúng đơn cũ (không đơn thứ hai, không trừ ví hai lần); khách bỏ ngang thì mời xem Lịch sử đơn.

## Không đổi
Xem menu, `/toi`, xem điểm / quà / số dư ví / đơn / gift card đã mua, báo giá, huỷ đơn, sửa hồ sơ / PIN / mật khẩu, xoá tài khoản — không trả `CHUA_DONG_Y`.
Quầy không đổi (khách mua / nhận điểm / đổi quà / nhập gift card tại quầy). Không cửa mới, không xoá / đổi tên trường. Khi công tắc 0: mọi thứ như v44.

## Xin App KH báo lại
Một dòng qua chủ quán: "App đã xử lý `CHUA_DONG_Y` ở đăng ký và 5 cửa (Đặt đơn, nhận điểm, nhận mã bill, đổi quà, nhập gift card) — bản chính sách App đang
hiện là số …". Có dòng này chủ quán mới gõ số vào Cài đặt.
