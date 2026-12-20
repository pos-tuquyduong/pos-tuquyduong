# Thư POS → App KH (DIEM-HESO-3) — chat sửa / gửi, máy không gửi

Chủ quán duyệt 20.12:

- Hệ số điểm của món nay từ **×1 tới ×10, bước 0,5** — có thể lẻ, vd ×1,5.
- Có thêm **đợt nhân điểm**: chủ quán chọn ngày, kênh và danh sách món; món trong đợt được điểm ×k.
- Món đã có hệ số cao hơn ×k thì giữ hệ số của món. Hai hệ số không nhân dồn vào nhau.
- Đợt nhân điểm không đổi giá.

POS đã làm (hợp đồng `HOP_DONG_API_KH.md`, PHIEN_BAN 65, "Ghi chú v65"):

1. `GET /menu` → `data[].he_so_diem`: trường cũ, không đổi tên. Nay là số từ 1 tới 10, bước 0.5, nên **có thể lẻ** (vd `1.5`). Món tắt tích điểm vẫn trả `1`.
2. `GET /menu` → `data[].nhan_diem_dot` (**MỚI**): `{ he_so, den }` hoặc `null`.
   - Món đang nằm trong một đợt nhân điểm chạy hôm nay ở kênh App.
   - `he_so` là hệ số của đợt (1,5 – 10). `den` là ngày cuối của đợt (`YYYY-MM-DD`, giờ Việt Nam); đợt chạy hết ngày đó.
   - Chỉ có khi hệ số đợt LỚN hơn `he_so_diem` của món. Món tắt tích điểm, hết đợt, đợt tắt → `null`.
3. `POST /gio/bao-gia` → `diem_du_kien`: đã tính cả hệ số đợt của kênh App (máy chủ tự tính, như cũ).
4. `GET /don/:ma` → `hoa_don[]`: dòng món có hệ số > 1 nay có nhãn nối sau tên trong `trai`, vd "1 x Nước ép cam ×1,5". Đây là cùng tờ giao khách
   của quầy. Chỉ in khi đơn có tích điểm (không Giờ vàng / Flash) và dòng có giá (không lấy từ gói). App hiện nguyên `trai`, không cần tách nhãn.
5. Không thêm cửa mới, không thêm mã lỗi mới, không xoá hay đổi tên trường nào. App cũ vẫn chạy được: với hệ số nguyên nó hiện đúng như trước.

App cần làm (đề xuất):

- Thẻ món: hiện hệ số kiểu Việt, dùng dấu phẩy: `1.5` → "×1,5 điểm". Hệ số = 1 thì không vẽ gì.
- Có `nhan_diem_dot` → hiện nhãn "×{he_so} điểm tới {dd/mm}", vd "×3 điểm tới 25/12". Nhãn này thay nhãn hệ số món, không vẽ cả hai.
- KHÔNG tự cộng hay nhân điểm ở App: chỉ hiện số máy chủ trả (`diem_du_kien` của lần báo giá mới nhất).
