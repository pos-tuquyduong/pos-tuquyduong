# Báo App iPhone — WALLET-1: cửa `GET /api/kh/the-vi` (thẻ hội viên trong Ví Apple)

Từ: chat POS (máy làm WALLET-1) · Ngày: 01.12.2026 (số hợp đồng cập nhật 06.12 khi ghép main) · Hợp đồng: `HOP_DONG_API_KH.md` **v37 tạm** (viết v27 ngày 01.12 — số v27 nay là của NGHI-LE-1; chat POS đánh lại số lúc gộp theo lô XOA-TK-1 → THONG-BAO-1 → WALLET-1 → DONG-Y-1; nhánh `viec/WALLET-1`).
Chủ quán chép file này cho chat App iPhone (trao đổi hai chat chỉ bằng file).

## Việc này là gì
Khách bấm "Thêm vào Ví Apple" → App gọi cửa dưới đây, tải về một tệp `.pkpass` rồi mở bảng "Thêm vào Ví" của iPhone (hàm 11 của cầu nối). Thẻ trong Ví chỉ có **tên khách + mã QR thành viên**
(đúng mã `khach.qr` của `GET /toi` — quầy quét như màn "Mã thành viên" hôm nay). Không điểm, không hạng, không số dư, không SĐT.

## Cửa
`GET /api/kh/the-vi` — có token khách (như mọi cửa dưới `/api/kh`), không gửi thân.

| Kết quả | Khi nào | App làm gì |
|---|---|---|
| **200** — tệp, `Content-Type: application/vnd.apple.pkpass`, `Content-Disposition: attachment; filename="tuquyduong.pkpass"` | công tắc BẬT + quán đã cài chứng chỉ | tải về **dạng nhị phân** (đừng đọc JSON), mở bảng "Thêm vào Ví" |
| 404 `KHONG_TIM_THAY` | công tắc "Thẻ hội viên trong Ví Apple" đang TẮT (mặc định TẮT) | **ẩn** nút |
| 503 `THE_VI_CHUA_CAI` (mã mới) | quán chưa cài chứng chỉ Apple (hoặc chứng chỉ không dùng được) | **ẩn** nút |
| 429 `QUA_NHIEU_LAN` | quá 10 lần / khách / giờ | báo "thử lại sau" |
| 401 `KH_TOKEN_SAI` | token hết hạn | đăng nhập lại như mọi cửa |

Lỗi luôn là JSON `{ error, code }`; chỉ khi **200** mới là tệp. Cửa này là cửa DUY NHẤT của `/api/kh` trả tệp.

## Nội dung thẻ (để App biết, không cần xử lý)
Thẻ kiểu `storeCard`, TĨNH (không `webServiceURL` — Ví không tự cập nhật; đổi tên khách thì khách tải thẻ mới). `serialNumber` = id khách (không SĐT). Màu: đỏ / kem / vàng của quán.
Khách chưa có mã QR thì cửa này tự sinh bằng đúng hàm của `/toi` (khách mở `/toi` hay `/the-vi` trước đều ra cùng một mã).

## Còn thiếu (chủ quán làm, không phải App)
Chứng chỉ Apple Pass Type ID chưa có → cho tới khi chủ quán cài 5 biến ở Render (`PASS_CHUNG_CHI_P12`, `PASS_MAT_KHAU`, `PASS_TYPE_ID`, `PASS_TEAM_ID`, `PASS_WWDR_PEM`) rồi bật công tắc ở
Quản lý › Cài đặt › "App khách hàng", cửa trả 404 / 503 → App cứ ẨN nút. **Chưa thử được thẻ thật trong Ví iPhone** (chưa có chứng chỉ) — chỉ thử được cấu trúc, băm và chữ ký bằng chứng chỉ giả.
