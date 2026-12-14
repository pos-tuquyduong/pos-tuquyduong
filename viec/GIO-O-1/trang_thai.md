# GIO-O-1 — trạng thái

Chat bàn 51 (14.12.2026). Chủ quán gửi ảnh: Cài đặt › Thông tin quán & giờ mở cửa › Giờ hoạt động — ô giờ hiện "07:00 S" / "06:00 C".
Nguyên nhân: `input type=time` theo kiểu giờ của máy (12 giờ: SA / CH); ô viết tay `width: 110` hẹp hơn chữ "07:00 SA" + biểu tượng đồng hồ.
Dữ liệu lưu KHÔNG sai ("06:00 C…" = 06:00 CH = 18:00).

## Đã sửa
- client/src/index.css — thêm `input[type=time] { min-width: 9.5em; }` ngay dưới luật accent-color của ô tick. min-width thắng width viết tay,
  nên phủ mọi ô giờ của quầy (K4 — grep `type="time"` client/src: GioHoatDong 4 · Settings.jsx 2 · ThongBaoKhach 2 · QuangCao 2 · CaiDatKho 1 · GiaoViec 1).
- client/dist — build lại.
- cong_cu/thu_GIOO1.js — 4 ca (G1 src, G2 dist, G3–G4 tự kiểm hàm đo).

## Đột biến (viec/GIO-O-1/dot_bien.py — đối chứng xanh · tổng 5 · BẮT 5 · SỐNG 0)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| luật CSS ở src | BV-LUAT-SRC · VS-MIN-NHO · VS-WIDTH-THAY-MIN · VS-SAI-O-DATE | G1 |
| dist đã build | BV-QUEN-BUILD | G2 |

## Thử tay (chủ quán)
1. Tải lại trang POS → Cài đặt › Cài đặt quán › Thông tin quán & giờ mở cửa → Giờ hoạt động: ô giờ hiện đủ "07:00 SA" và "06:00 CH".

VIỆC:        GIO-O-1 — ô chọn giờ không bị cắt chữ SA / CH
ĐÃ SỬA:      client/src/index.css — luật input[type=time] { min-width: 9.5em } (một chỗ cho 12 ô giờ); client/dist build lại
BÀI THỬ:     cong_cu/thu_GIOO1.js trên gốc → ĐỎ G1, G2; sau vá → XANH 4/4
ĐÃ RÀ K4:    grep 'type="time"' client/src → 12 chỗ ở 6 file, một luật CSS phủ hết
CHƯA KIỂM:   chưa xem trên trình duyệt thật (máy chat không mở được POS); màn hẹp: hàng giờ tự xuống dòng (flexWrap sẵn có) — chủ quán thử tay
GIT:         ba716de8 GIO-O-1: ô chọn giờ rộng tối thiểu 9.5em
BÀI HỌC:     KHOÁ 0 · NGUYÊN TẮC 1 (ô giờ / ngày theo kiểu của máy — đừng đặt độ rộng cứng theo kiểu 24 giờ) · BỎ 0

HEAD ĐÃ KIỂM: ba716de8
