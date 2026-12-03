# BAO-MAT-POS-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/BAO-MAT-POS-2 · cây sạch · HEAD 9c28a58 = FETCH_HEAD 9c28a58 → không kéo.
```
9c28a58 PHIEU: BAO-MAT-POS-2 — chu quan 03.12 07:22 (dong y / trien khai hang muc dang cho) — chat ban 45
d5717a1 Merge pull request #134 from pos-tuquyduong/viec/KHO-SUA-LOAT-1
b88fead KHO-SUA-LOAT-1: chat ban 45 soat lan cuoi, HEAD DA KIEM 1a5a288b
```

## Tiến độ
- Bước 2 đọc xong; bước 3 kế hoạch → `ke_hoach.md`. Phiếu "Chờ duyệt kế hoạch" → DỪNG sau khi push kế hoạch.

- Hook dừng báo npm test ĐỎ (3 bài: `bad revision cbbb809..HEAD`) — kho NÔNG. `git fetch --unshallow origin viec/BAO-MAT-POS-2` → npm test: PASS 155 · FAIL 0 · CẢNH BÁO 1.
- 03.12 chủ quán DUYỆT kế hoạch (phiếu @694cb27d): A1 + A2 phương án A; thêm `server/index.js` vào Phạm vi — bỏ dòng in "admin / admin123". Kéo nhánh
  16975c5f → 694cb27d (hook mở phiên). Làm tiếp từ bước 4.
- Bước 4: `cong_cu/thu_BAOMATPOS2.js` (19 ca). Dò trên gốc: route công khai `/api/kh/dang-nhap/mat-khau`, `/xac-minh`, `/api/pos/auth/login` và
  `POST /api/pos/customers`, `/v2/customers`, `/discount-codes/validate` gửi object → KHÔNG sập (đã kiểm kiểu sẵn). Route sập thật: `POST
  /api/pos/registrations` (notes / requested_product đi thẳng xuống tx.run) → T2d, T2e. Giữ T2a–c (công khai) làm ca "vẫn trả lỗi chung".
  K1 lần đầu đỏ vì đoán sai kiểu lưu (libsql ghi số JS thành REAL) — sửa kỳ vọng cho khớp hành vi hôm nay. K tách tiến trình con riêng với T1 (T1
  SIGABRT trên gốc kéo K đỏ theo). Bằng chứng: `bang_chung_do.txt` — gốc 11 đạt · 8 hỏng; sau vá 19 / 0.
- Bước 5: server/database.js:1037–1039 đếm CẢ bảng pos_users, :1045 lời log "đổi mật khẩu ngay"; :1483–1484 `thamSoHopLe`, :1490 ném
  THAM_SO_SQL_SAI (status 400); server/index.js:240 bỏ dòng `Default login: admin / admin123` (+ một dòng trống).

## Chỗ vá → đột biến (`viec/BAO-MAT-POS-2/dot_bien.py`)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| database.js:1039 điều kiện bảng rỗng | BV-BO-DIEU-KIEN-RONG | S2 |
| database.js:1038 đếm cả bảng | VS-SO-USERNAME · VS-DEM-THEO-OWNER | S2 · S4 |
| index.js:240 bỏ in mật khẩu | BV-IN-MAT-KHAU-KHOI-DONG | S2b |
| database.js:1490 ném lỗi kiểu lạ | BV-BO-CHAN-OBJECT · VS-CHI-CHAN-MANG · VS-NEM-KHONG-CODE | T1 |
| database.js:1483–1484 danh sách kiểu hợp lệ | VS-CHAN-CA-BUFFER · VS-CHAN-CA-ARRAYBUFFER · VS-CHAN-CA-DATE · VS-CHAN-CA-BIGINT · VS-CHAN-CA-NULL | K2 · K2 · K1b · K1 · K1 |

Chạy `python3 viec/BAO-MAT-POS-2/dot_bien.py`: ĐỐI CHỨNG XANH 19 đạt · 0 hỏng · TỔNG 12 đột biến · BẮT 12 · SỐNG 0 · HỎNG 0 · LẠC 0.

## Phát hiện
- ~~server/index.js:241 in `Default login: admin / admin123`~~ — chủ quán đưa vào Phạm vi 03.12, đã bỏ ở việc này.
- Máy mới tinh / khôi phục sao lưu vào kho TRỐNG vẫn có admin / admin123 (theo duyệt) — đổi mật khẩu ngay sau khi dựng; nên ghi vào hướng dẫn khôi phục.

## Câu hỏi
(chưa có)
