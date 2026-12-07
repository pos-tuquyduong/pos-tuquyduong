# POS trả lời App KH — thông tin món: giới thiệu dài + video YouTube (THONG-TIN-MON-1, 07.12.2026)

Trả lời thư `YEU_CAU_APPKH_GUI_POS_07122026c.md` (bản sửa 15:55). Chủ quán 15:51: "làm luôn mô tả ở POS quản lý luôn cho tiện" → mọi thông tin món cho
khách nhập ở MỘT chỗ trong POS.

## 1. Phiên bản hợp đồng
- `HOP_DONG_API_KH.md` **PHIEN_BAN 42** (v41 là WALLET-1, đang chờ gộp — v42 đứng sau). Đọc "Ghi chú v42" và dòng nhật ký v42.
- Không cửa mới dưới `/api/kh`, không mã lỗi mới của `/api/kh`, không xoá / đổi tên trường nào — App bản hiện tại chạy nguyên.

## 2. Hai trường mới trong `GET /api/kh/menu` (mỗi món trong `data[]`)
| Trường | Kiểu | Ghi chú |
|---|---|---|
| `gioi_thieu` | chữ hoặc `null` | ≤ 2000 ký tự, CÓ xuống dòng (`\n`; POS đổi `\r\n` → `\n`, cắt khoảng trắng hai đầu). Chữ thường — không HTML, không markdown. App hiện giữ xuống dòng. |
| `youtube` | chữ hoặc `null` | ≤ 300 ký tự. Luôn là link `https://` có tên máy ĐÚNG BẰNG `youtube.com`, `www.youtube.com`, `m.youtube.com` hoặc `youtu.be` (không cổng, không tên người dùng, không khoảng trắng) — POS kiểm lúc ghi và lưu dạng chuẩn `URL.href` (tên máy chữ thường, `"` `<` `>` thành `%22` `%3C` `%3E`; dấu nháy đơn `'` trong đường dẫn KHÔNG mã hoá — App PHẢI tự thoát ký tự khi đưa vào HTML / thuộc tính). |

- Chưa nhập → `null` (khoá luôn có mặt).
- POS **không** đọc mã video. App tự lấy mã từ `youtu.be/<mã>`, `/watch?v=<mã>`, `/shorts/<mã>`, `/live/<mã>`; dạng App không đọc được → ẩn nút xem
  video, đừng báo lỗi.
- Các trường cũ (`mo_ta`, `cong_dung`, `thanh_phan`, `nhu_cau[]`, `the_chat[]`, `anh`…) giữ nguyên tên, nguyên nghĩa.

## 3. Chỗ chủ quán nhập trên POS (chữ đúng như hiện trên màn)
**Kho › Thiết lập › Món & công thức › <tên món> › khối "Thông tin cho khách (App)"** — khối gập, nằm ngay dưới thẻ "Thông tin bán". Bấm tiêu đề để mở; trong khối,
theo thứ tự: **Mô tả ngắn · Thành phần · Công dụng · Nhu cầu · Hợp thể chất · Giới thiệu dài · Link video YouTube**, rồi nút **"Lưu thông tin món"**.
- Món đang "Thêm món" (chưa lưu) → khối báo "Lưu món trước".
- Người không có quyền "Sửa món, giá, nhóm món" chỉ xem được.
- Trang Kho › Thiết lập › Giá bán KHÔNG còn chỗ nhập thông tin món (chỉ còn một dòng chỉ đường) — không còn hai chỗ sửa.

Vì vậy trang `/admin` của App không cần (và không nên) giữ ô nhập mô tả / giới thiệu / video nữa — App chỉ đọc từ `/menu`.
