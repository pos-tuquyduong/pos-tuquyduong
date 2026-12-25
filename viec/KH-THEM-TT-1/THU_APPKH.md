# Thư POS → App KH — hợp đồng `/api/kh` v67 (KH-THEM-TT-1) — BẢN NHÁP, chat chuyển qua chủ quán

Chào bên App KH, POS vừa thêm các trường dưới đây theo thư App KH 24.12 (HD66 + chi tiết đơn). **Chỉ THÊM** — không đổi / xoá trường nào,
không cửa mới, không mã lỗi mới: App bản đang chạy không cần sửa gì vẫn chạy như cũ. Chi tiết đầy đủ: `HOP_DONG_API_KH.md` mục "Ghi chú v67".
Số `v67` là số tạm — khi gộp chat có thể đánh lại số (cùng nội dung).

1. **`GET /menu` → `uu_dai_dot`** (món và từng `co[]`): giá ĐỢT (+ giá từng hạng), dạng y như `uu_dai` (`{ gia, pt, hang[] }`).
   KHÔNG BAO GIỜ là giá Giờ vàng — lúc Giờ vàng đang chạy, `uu_dai` có thể là Giờ vàng còn `uu_dai_dot` vẫn là giá đợt, App hiện được hai nhãn
   riêng. Món không trong đợt → `null`.
2. **`GET /voucher` → `data[].nguon`**: trường đã có từ v15, nay ghi vào phần máy đọc của hợp đồng. Giá trị không đổi.
3. **`GET /don`, `GET /don/:ma` → `giao.nguoi_nhan`, `giao.sdt_nhan_che`**: tên + SĐT người nhận, SĐT đã che sẵn ở máy chủ dạng `096****555`.
   POS không bao giờ gửi SĐT người nhận đầy đủ — App hiện nguyên, không tự che. Chưa có chuyến giao / không có tên → `null`.
4. **`GET /don/:ma` → `da_tra_sau_hoan`**: số khách đã trả còn lại sau MỌI khoản hoàn có duyệt — tiền mặt, chuyển khoản VÀ vào tài khoản
   (khác `hoan_ngoai[]` chỉ liệt kê tiền mặt / chuyển khoản; phần vào tài khoản nằm trong `hoan_vao_tai_khoan`); không âm;
   chưa có khoản hoàn → bằng `da_tra`. Đơn ĐÃ HUỶ: đọc `hoan_vao_tai_khoan` + `hoan_ngoai[]` như cũ (số này không trừ tiền hoàn lúc huỷ).
5. **`hoa_don[]` dòng mới `loai: "diem_thu_hoi"`** — "Điểm quán thu lại · -N", ghi chú "Đã trừ sẵn trong số Cộng đơn này" (chủ quán chốt 25.12 theo đề xuất App KH), đứng ngay trước
   "Điểm hiện có". Chỉ GIẢI THÍCH — số "Cộng đơn này" đã là số sau khi trừ, App đừng trừ thêm. App cũ vẽ như một dòng chữ thường —
   nghĩa là ngay khi POS lên bản này, bill trong App ĐANG chạy sẽ hiện thêm dòng đó (đơn có thu lại điểm): nhờ App KH chụp màn bill 390 px của một đơn
   như vậy để chủ quán chốt.
6. **`hoa_don[]` dòng `mon` → `nhan_uu_dai`** (chỉ có khi dòng có giảm): "Giờ vàng −50%" · "Ưu đãi <tên đợt> −20%" ·
   "Ưu đãi <tên đợt> + hạng <tên hạng> −28%" · "Giá hạng <tên hạng> −10%". Tính từ giá lưu trong đơn lúc bán — đổi tên đợt / đổi giá sau đó
   không làm đổi nhãn. Dòng không giảm → không có khoá (App kiểm khoá có mặt).

Các trường App KH xin thêm trong thư PHIEU_CT **chưa làm ở bản này** — POS mở phiếu riêng.
