# POS trả lời App KH — nút "Thêm vào Ví Apple": trường `khach.the_vi` (WALLET-2, 07.12.2026)

Trả lời thư `YEU_CAU_APPKH_GUI_POS_07122026g.md` (21:55). Chủ quán 21:50 chốt đưa thẻ Ví Apple vào bản App iPhone nộp đầu tiên.

## 1. Phiên bản hợp đồng
- `HOP_DONG_API_KH.md` **PHIEN_BAN 44** (v43 là ANH-APP-1, đang chờ gộp — v44 đứng sau). Đọc "Ghi chú v44" và dòng nhật ký v44.
- Không cửa mới, không mã lỗi mới, không xoá / đổi tên trường — App bản hiện tại chạy nguyên (bỏ qua trường lạ).

## 2. Trường mới trong `GET /api/kh/toi`
| Trường | Kiểu | Nghĩa |
|---|---|---|
| `khach.the_vi` | `true` \| `false` (LUÔN có) | `true` khi và chỉ khi công tắc "Thẻ hội viên trong Ví Apple" (POS: Cài đặt › App khách hàng) **BẬT** **và** quán đã cài chứng chỉ Apple dùng được. |

- `true` nghĩa là khi đó `GET /api/kh/the-vi` KHÔNG trả 404 / 503 (vẫn có thể 429 khi hết lượt — mục 3). POS dùng MỘT hàm cho cả hai nên không lệch nhau:
  - công tắc tắt → `false` (và `/the-vi` trả 404 `KHONG_TIM_THAY`);
  - bật mà chưa cài / chứng chỉ hỏng → `false` (và `/the-vi` trả 503 `THE_VI_CHUA_CAI`).
- POS đọc cài đặt bị lỗi → `false`; `/toi` vẫn trả bình thường.
- Đọc `/toi` KHÔNG tốn lượt tải thẻ (giới hạn 10 lần / khách / giờ chỉ tính lượt gọi `/the-vi`). POS nhớ kết quả kiểm chứng chỉ nên `/toi` không mở chứng chỉ mỗi lần; mỗi lần gọi `/toi` chỉ thêm một lần đọc cài đặt.

## 3. App nên làm
- `khach.the_vi === true` → hiện nút "Thêm vào Ví Apple"; `false` (hoặc thiếu trường — POS bản cũ) → ẩn nút. Không cần gọi thử `/the-vi` để biết.
- Bấm nút vẫn gọi `GET /api/kh/the-vi` như v41 và vẫn xử lý lỗi của cửa đó: `the_vi` không bảo đảm còn lượt trong giờ (lượt thứ 11 → 429 `QUA_NHIEU_LAN`),
  và chủ quán có thể tắt công tắc giữa lúc App đọc `/toi` và lúc khách bấm (→ 404: ẩn nút, đọc lại `/toi`).
- Chỉ `GET /toi` có trường này; xác minh / đăng nhập mật khẩu / `PUT /toi` không đổi.
