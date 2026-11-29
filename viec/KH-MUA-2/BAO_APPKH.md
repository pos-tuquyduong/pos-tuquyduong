# Thư POS → App KH: giao tận nơi bằng Ahamove (KH-MUA-2, hợp đồng `/api/kh` v22)

Chủ quán chuyển thư này cho chat App KH. Nguồn duy nhất vẫn là `HOP_DONG_API_KH.md` mục "Ghi chú v22". Thư này chỉ tóm luồng màn hình
và lời nên hiện cho khách. Số v22 có thể đổi nếu chat ghép đổi số lúc gộp (xem dòng nhật ký v22 của hợp đồng).

## 1. Luồng màn (5 bước)

1. **Chọn cách nhận.** Mở giỏ → gọi `GET /giao/cai-dat` (không cần token).
   - `mo: false` → ẩn nút "Giao tận nơi" (chỉ còn "Nhận tại quán").
   - `mo: true`, `dang_nhan: false` → nút xám, ghi "Quán nhận giao trong giờ `gio_nhan`".
   - `km_toi_da` → ghi nhỏ "Giao trong bán kính `km_toi_da` km".
2. **Địa chỉ.**
   - `goi_y: true`: khách gõ, App chờ khách ngừng gõ ~0,4 giây rồi gọi `GET /giao/dia-chi?q=<chữ>` (từ 2 ký tự). Khách bấm một dòng → giữ `ma` của dòng đó.
   - `goi_y: false`: khách gõ đủ địa chỉ (số nhà, đường, phường / quận — 5 đến 200 ký tự).
   - Người nhận: App điền sẵn tên + SĐT của khách, cho sửa. Thêm ô "Ghi chú cho tài xế" (tối đa 300 ký tự).
3. **Tính phí.** Bấm "Tính phí" → `POST /giao/bao-phi` với `{ ma_goi_y }` (cách 1) hoặc `{ dia_chi }` (cách 2).
   - Hiện `phi` và `km`. Cách 2 (`can_xac_nhan: true`): hiện thêm "Ahamove hiểu là: `dia_chi_ahamove`" (có thể `null` thì bỏ dòng này) để khách xem lại.
   - Báo phí có hạn 30 phút (`het_han`). Quá hạn thì App tự bảo khách bấm "Tính phí" lại.
4. **Báo giá + trả tiền.** `POST /gio/bao-gia` với giỏ cũ + `cach_nhan: "giao"`, `giao { ma_bao_phi, ten, sdt, ghi_chu? }`.
   - Hiện tạm tính, các dòng giảm, phí giao (`phi_giao`) và tổng (`tong`). Có voucher ship thì dòng giảm `voucher_ship` nằm trong `giam[]`.
   - **Trước nút Đặt, App PHẢI hiện nguyên `chu_khong_hoan`** (lấy từ `/giao/cai-dat`) — luật chủ quán 02.11.
   - Cách trả chỉ có QR / ví / ví + QR, như đơn nhận tại quán. **Không có "trả khi nhận".**
   - `POST /don` như KH-MUA-1 (`khoa_gui`, `tong_da_xem`, `cach_tra`, `pin?`).
5. **Theo dõi.** `GET /don/:ma` (hoặc `GET /don`) có khối `giao`:

| `giao.trang_thai` | Lời gợi ý cho khách |
|---|---|
| `cho_tra` | Chờ bạn chuyển khoản |
| `cho_quan_nhan` | Quán đã nhận tiền, đang xác nhận đơn |
| `dang_pha` | Quán đang pha đồ uống |
| `tim_tai_xe` | Đang tìm tài xế |
| `co_tai_xe` | Tài xế `tai_xe.ten` (`tai_xe.bien_so`) đang tới quán — nút gọi `tai_xe.sdt` |
| `dang_giao` | Tài xế đang giao tới bạn — nút gọi `tai_xe.sdt` |
| `da_giao` | Đã giao xong |
| `giao_loi` | Giao không thành công — quán sẽ liên hệ (hiện lại `chu_khong_hoan`) |
| `da_huy` | Đơn đã huỷ (xem `hoan_vao_tai_khoan`, `ly_do_huy` — v14) |

`cap_nhat_luc` là giờ Việt Nam của bước mới nhất. App hỏi lại mỗi 15–30 giây khi màn theo dõi đang mở.

## 2. Lỗi và lời gợi ý

App vẫn hiện nguyên `error` của máy chủ. Cột phải là việc App nên làm thêm.

| `code` | Khi nào | App làm gì |
|---|---|---|
| `AHAMOVE_CHUA_CAI` 503 | quán chưa cài Ahamove | ẩn giao, mời nhận tại quán |
| `NGOAI_GIO_GIAO` 400 | ngoài giờ nhận giao | về bước 1 |
| `CHUA_CAI_DIEM_LAY` 409 | quán chưa cài điểm lấy hàng | mời nhận tại quán |
| `DIA_CHI_PHAI_CHON_GOI_Y` 400 | `goi_y` true mà gửi chữ | bắt khách chọn một dòng gợi ý |
| `GOI_Y_KHONG_CO` 400 | gợi ý vừa chọn không còn | cho khách gõ lại |
| `DIA_CHI_TRONG` 400 | địa chỉ chữ quá ngắn / dài | sửa ô địa chỉ |
| `QUA_KHOANG_CACH` 400 | quá `km_toi_da` | mời nhận tại quán |
| `AHAMOVE_PHI_0` 502 · `AHAMOVE_LOI` 502 | Ahamove lỗi | nút "Tính phí lại" |
| `QUA_NHIEU_LAN` 429 | gõ / tính phí dồn quá trần | chờ một lúc |
| `BAO_PHI_KHONG_HOP_LE` · `BAO_PHI_HET_HAN` · `BAO_PHI_DA_DUNG` 400 | báo phí sai / quá 30 phút / đã dùng | gọi `POST /giao/bao-phi` lại, rồi báo giá lại |
| `GIAO_THIEU_NGUOI_NHAN` 400 | thiếu tên / SĐT người nhận sai | sửa ô người nhận |
| `DA_TRA_GOI_QUAN` 400 | khách huỷ đơn đã trả | "Đơn đã trả tiền — muốn huỷ hãy gọi quán" |

`CHUA_GIAO` không còn trả từ v22.

## 3. Điều App phải giữ

- **Không tự tính phí, không gửi số phí.** Máy chủ bỏ qua mọi số phí App gửi và lấy phí từ báo phí của chính nó.
- **Mỗi lần đặt lại một đơn giao cần báo phí mới.** Một báo phí chỉ dùng cho một đơn, kể cả đơn chưa trả rồi hết hạn. Riêng bấm đúp (cùng giỏ,
  trong 10 giây, đơn trước còn `cho_tra`) → máy chủ trả lại đơn trước với `trung: true` như mọi đơn (hợp đồng v5).
  Lưới này chỉ chạy ở `POST /don`: App KHÔNG gọi lại `/gio/bao-gia` giữa hai lần gửi (báo giá với báo phí đang bị đơn trước giữ trả `BAO_PHI_DA_DUNG`).
- **Huỷ:** đơn chưa trả thì khách tự huỷ như cũ. Đơn đã trả thì chỉ quán huỷ, và quán hoàn TOÀN BỘ (món + phí giao) vào tài khoản khách.
- App cũ chỉ gửi `tai_quan` vẫn chạy nguyên; `giao` trong `/don` là `null` với đơn nhận tại quán.
