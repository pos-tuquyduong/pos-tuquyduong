# DOC-BAO-CAO-2 — kế hoạch

Phiếu: chạy thẳng tới hết, không chờ duyệt. Chỉ đọc; không câu ghi, không đổi cấu trúc CSDL.

## 1. Phương án từng phần
| Phần | A (chọn) | B (bỏ) |
|---|---|---|
| `/pha-che` | một câu GROUP BY trên `kho_phieu` + `kho_phieu_dong` dùng `DA_DUYET`; `so_ra` = câu con `thanh_pham` + `ket_qua`. ~20 dòng | gọi `docPhieu` từng phiếu: N truy vấn, trả thừa giá vốn |
| phí giao | đọc chuyến theo ngày × hộ, cộng bằng `daChay` của `giaoHang.js` (xuất thêm). ~10 dòng | viết lại vị từ bằng SQL: hai bản của một luật |
| `giam_san` | một câu SUM `pos_don_kenh.giam_quan` với `DK_TONG_DON` + `sqlTinhDoanhThu`. ~5 dòng | thêm cột vào `COT_TONG_DON`: Báo cáo quầy đọc thừa cột |
| `tien_goi` | tách `chiaDaTra(order, dong, ma)` (thuần) khỏi `tienDaTraTheoDong`; đọc đơn + dòng theo lô rồi gọi hàm đó. ~20 dòng | gọi `tienDaTraTheoDong` từng đơn: 366 ngày = hàng nghìn truy vấn qua Turso |
| `/goi` | đọc gói có lượt lấy / kết thúc trong khoảng, rồi mọi lần lấy của các gói đó; luỹ kế theo thứ tự lấy. ~55 dòng | chia đều mỗi lượt rồi làm tròn: không khớp từng đồng |
| `/vi` | một câu GROUP BY (ngày, hộ, loại, cách, có đơn) + bảng xếp loại thuần ở `tinh.js`. ~25 dòng | CASE trong SQL: danh sách nằm hai chỗ, bài thử không so được với `LOAI_TINH_VAO_VI` |

File đổi: 4 file `server/`, hợp đồng, 1 bài mới + 1 bài sửa, 1 dòng bộ kiểm. Ước ~150 dòng code.

## 2. Luật tính (viết một lần)
- **Lượt gói:** gói thứ i của dòng mua nhiều gói có tiền P = phần nguyên chia đều, phần dư vào gói sau. Luỹ kế k lượt = làm tròn LÊN (P × k ÷ N) — cùng chiều `soTienHoan` — nên phần
  còn lại = làm tròn XUỐNG (P × còn ÷ N) = đúng số `soTienHoanGoi` trả (dòng mua một gói; mua nhiều gói không chia hết thì lệch tới 1 đồng — ghi hợp đồng). `giao` = hiệu hai mốc luỹ kế; đủ N lượt = P.
- **Kết thúc:** gói `cancelled` mà đơn mua còn tính doanh thu. Có dòng sổ ví `refund` của đơn mua ghi cùng lúc kết thúc → `tra_lai`, không có → `het_quyen`. Lượt đã trừ mà đơn lấy
  không còn (huỷ sau khi gói kết thúc: gói không nhận lại lượt) → `het_quyen` ngày kết thúc, để tổng luôn đủ `tien_goi`.
- **Tiền thật một dòng ví** = amount − thuong − qua. `vao`: topup, tien_le, tien_thua, compensation, refund cách `hoan_goi` / `huy_tien_mat` / `huy_ck`; cộng tiền đơn bán gift card.
  `ra` (đổi dấu): purchase gắn đơn, refund cách khác. Còn lại không tính.
- **Khớp:** Σ (vao − ra) + phần thật của các loại không tính (trong danh sách sổ) − gift card đã bán chưa nhập = `giu_ho.tien_nap`.

## 3. Ca thử ↔ nghiệm thu (`cong_cu/thu_DOCBAOCAO2.js`)
Máy chủ thật trong tiến trình, kho tạm, giờ giả; hộ đổi theo lịch giờ (sáng hộ 1, chiều hộ 2); tạo đơn / huỷ / đền / hoàn / gift / kết thúc gói qua cửa thật; số viết TAY.
| Nghiệm thu | Ca |
|---|---|
| `/pha-che`: dòng, `so_ra`, đúng một mã thành phần, gộp lô, chỉ đã duyệt, ngày duyệt, không giá vốn, khớp `/tieu-hao` | P1–P8 |
| phí giao = Đối soát; chuyến chưa chạy không tính; đơn thử tính; ngày chỉ có phí giao vẫn có dòng | G1–G4 |
| Σ ban − giam − giam_san + phi_ship = doanh_thu: thường, combo, chương trình, gói, thẻ, sàn giảm, hoàn; ca lệch đã biết | D1, D2 |
| `tien_goi` sau giảm, không gồm thẻ hạng, không đơn huỷ | D3–D5, D4b |
| `/goi`: giao (kể cả ngay lúc mua), hộ lấy ≠ hộ bán, tra_lai = tiền hoàn thật, het_quyen (kết thúc không hoàn, xoá tài khoản), phần dư, mua nhiều gói, huỷ đơn mua, huỷ đơn lấy trước / sau khi kết thúc | L0–L12, L6b, L7b |
| `/vi`: nạp có thưởng, gift bán / nhập / huỷ, tiền lẻ, tiền thừa, thu hồi âm, hoàn ba cách, đền, ví người thân, các loại không tính, hộ NULL | V0–V13, V4b, V7b, V12b |
| danh sách trắng = `LOAI_TINH_VAO_VI` | V14 |
| khớp `giu_ho.tien_nap` | V15, V16, V16b |
| kịch bản hai hộ: H1 nạp có thưởng → V1–V3 · H2 gift → V4, V5 · H3 đền → V6 · H4 gói → L1, L2 · cộng dồn → V17 | (như cột trái) |
| kéo hẹp = phần của kéo rộng (từng ngày), đơn cũ chưa có hộ → hộ 1, số của hộ 2, phiếu pha chế rất cũ | U1–U8 |
| không dữ liệu cá nhân, chín cửa, không câu ghi, hợp đồng | C1–C3 |
| khoá, trần / trang / 366 ngày / nhật ký, cỡ kéo 9 cửa | A–H của `thu_DOCBAOCAO1.js` (chạy đủ 9 cửa) |
| K5: bảy cửa v1 không đổi số | `--v1 <server gốc>`: 7 ca so từng dòng trên cùng dữ liệu (chạy tay — cần cây gốc); trong `npm test`: V13 + mọi số tay cũ của `thu_DOCBAOCAO1.js` |
| đột biến VS- / BV- có đối chứng | `viec/DOC-BAO-CAO-2/dot_bien.py` |

Không có cửa ghi nên không có ca "hai người cùng bấm".

## 4. Đường song song (K4)
- Chỗ gọi `tienDaTraTheoDong` (grep): `soTienHoan`, `soTienHoanGoi` trong `tienDaTra.js` (huỷ, hoàn, kết thúc gói đi qua hai hàm này) và `damages.js` — chỉ tách phần thuần, chữ ký giữ nguyên.
- `daChay`: `doiSoatGiao` và cửa mới dùng cùng một hàm.
- Hoàn ví: huỷ, xoá đơn, hoàn có duyệt vào tài khoản, duyệt hoàn cũ, kết thúc gói — đều qua `ghiHoan` / loại `refund`, xếp theo cách trả.
- Danh sách trường: `tinh.CUA`, hợp đồng (bảng + khối máy đọc), bài thử 1, bài thử 2, thẻ Kết nối Chi Mai (tự theo `CUA`).

## 5. Luồng hợp lệ phải không đổi (K5)
Chi Mai bản cũ đọc bảy cửa v1: thêm trường không đổi trường cũ, `ma` cũ không đổi. `/doanh-thu` và `/vi` có thể có THÊM dòng (ngày × hộ chỉ có phí giao / chỉ có vào–ra), mọi số v1 của dòng đó = 0.

## 6. Soát kế hoạch (agent chỉ đọc, 26.12)
Không ra ngoài phạm vi. Đã làm theo: ca huỷ đơn lấy sau khi kết thúc (L6, L6b), gift huỷ (V12b), ca hoàn làm giảm `ra_that` (V3), lệch 1 đồng khi mua nhiều gói, `so_ra` = 0, `/vi` có thêm dòng → hợp đồng.
Không theo: nhận `tra_lai` bằng lời ghi chú dòng ví. So theo giờ ghi (`created_at` = `updated_at`, cùng một lệnh) không phụ thuộc câu chữ; chỉ lẫn khi hai gói của cùng một đơn
kết thúc trong cùng một giây, một có hoàn một không.
