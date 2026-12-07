# POS báo App KH — đổi tên chỗ nhập mô tả món (NHAN-RO-1, 07.12.2026)

Chủ quán 07.12: "Thông tin cho khách = chỉnh thành mô tả hiển thị trên web". POS chỉ đổi CHỮ trên màn quầy — **không đổi hợp đồng `/api/kh`**
(không trường mới, không đổi tên trường, `PHIEN_BAN` giữ 42).

## Chỗ nhập trên POS — tên mới
**Kho › Thiết lập › Món & công thức › <món> › "Mô tả hiển thị trên web"** (trước là "Thông tin cho khách (App)").
Trong khối, mỗi ô có thêm một dòng nhỏ nói chữ hiện ở đâu: mô tả ngắn · thành phần · công dụng · hợp thể chất → "Hiện trên web + thẻ ⓘ ở quầy";
nhu cầu → "Khách lọc món theo nhu cầu trên web + thẻ ⓘ ở quầy"; giới thiệu dài → "Chỉ trên web — đoạn giới thiệu, giữ xuống dòng";
link YouTube → "Chỉ trên web — nút xem video". Nhu cầu đang ẩn ghi "(đang ẩn trên web)".

## Nhờ App KH
1. Chữ 🔒 ở `/admin` của App (chỗ báo "mô tả món nhập ở POS") sửa cho khớp tên mới ở trên.
2. Nếu App KH KHÔNG vẽ một trong các trường `mo_ta`, `thanh_phan`, `cong_dung`, `the_chat` trên trang món, hoặc nhu cầu KHÔNG dùng để lọc món — báo POS
   để sửa dòng gợi ý (POS ghi theo hợp đồng, chưa xem được trang web thật).
