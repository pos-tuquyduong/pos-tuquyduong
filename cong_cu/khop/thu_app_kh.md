# Gói mẫu "một số tiền mọi nơi" cho App KH (KHOP-TIEN-1)

**Gói này để làm gì:** bên POS đã có bộ kiểm so mọi con số tiền của một đơn (giỏ quầy, phiên thu, màn khách đang thu / cảm ơn, đơn đã ghi, hoá đơn,
tờ in gồm điểm và ô mã bill, sổ ví, sổ điểm, báo cáo ngày gồm thực thu Đối soát, báo giá App, đặt đơn App, danh sách đơn App, bill trong App, món trong
App) với một **trọng tài** tự tính tay theo sổ quyết định của chủ quán. Phía App có hàm vẽ
riêng (màn giỏ, màn đơn, bill), máy POS không chạy được. Gói mẫu cho phép chat App KH viết bài kiểm phía App: **nạp câu trả lời thật của POS vào hàm vẽ
của App, rồi so số hiện ra với số "phải hiện"**.

## Cách lấy gói

Chạy ở gốc kho POS (máy chủ tạm, kho tạm, không nối máy thật):

```bash
node cong_cu/khop/chay.js --xuat /tmp/mau_app_kh
```

Thư mục phải mới hoặc rỗng. Mỗi lần đặt đơn App của tầng nhanh ra một file `<mã đơn>_App.json`, 26 file lúc viết. Chủ quán chuyển cả thư mục cho chat
App KH như mọi thư giữa hai chat. Chạy riêng vài đơn thì thêm `--chi D05,D34`.

## Một file mẫu gồm gì

| Trường | Nghĩa |
|---|---|
| `don` | `ma` (D05…), `mo_ta` (đơn thử điều gì: hạng, Giờ vàng, voucher, giao hàng…), `ma_don_app` (mã đơn App máy chủ cấp) |
| `yeu_cau.bao_gia` | thân `POST /api/kh/gio/bao-gia` đã gửi |
| `yeu_cau.dat` | thân `POST /api/kh/don` đã gửi. Không có `khoa_gui` (lần nào cũng khác) và không có `pin` thử |
| `tra_loi.bao_gia` | câu trả lời thật của `POST /api/kh/gio/bao-gia` |
| `tra_loi.dat` | câu trả lời thật của `POST /api/kh/don` |
| `tra_loi.danh_sach_don` | phần tử của đơn này trong `GET /api/kh/don` |
| `tra_loi.chi_tiet_don` | câu trả lời thật của `GET /api/kh/don/<mã>` (`don.mon[]`, `don.hoa_don[]`, …) |
| `phai_hien.<đại lượng>` | `{ ten, so }`: số trọng tài tính tay, ví dụ `tong` = "Tổng phải trả", `giam_hang` = "Giảm hạng", `phi_goc` = "Phí giao gốc", `diem` = "Điểm cộng", `tien_mon` = "Tiền món (sau giảm từng dòng)" |
| `phai_hien.dong[]` | từng dòng món theo thứ tự giỏ: `goc` (giá × số lượng), `gia_gio_vang` / `gia_dot` (giá một ly nếu có), `giam_hang` (theo DÒNG), `cuoi` (tiền dòng sau giảm) |
| `lech_that` | dòng lệch máy chủ ↔ trọng tài của chính đơn này, có sẵn từ phía POS (xem bên dưới) |

Mỗi câu trả lời có thêm `status` (mã HTTP), do bộ kiểm gắn vào, không phải trường của hợp đồng `/api/kh`.

Số là **số nguyên đồng**. Mọi phép % làm tròn tới 1đ, nửa lên. Giảm hạng làm tròn theo dòng. Chủ quán chốt 22.12.

## Bài kiểm phía App nên làm

1. Nạp `tra_loi.bao_gia` vào hàm vẽ màn giỏ. Tổng, từng khoản giảm, phí giao, điểm dự kiến hiện ra phải bằng `phai_hien` cùng tên.
2. Nạp `tra_loi.chi_tiet_don` vào hàm vẽ màn đơn / bill. Từng dòng tiền phải bằng `phai_hien`, tiền món phải bằng `phai_hien.tien_mon`.
3. Nạp `tra_loi.danh_sach_don` vào hàm vẽ danh sách đơn. Tổng, phần trừ ví, còn phải trả phải bằng `phai_hien.tong` / `tru_vi` / `con_lai`.
4. `lech_that` = MỌI dòng lệch của đơn đó phía POS, không chỉ nơi App. Đọc theo mục "Lệch đã thấy" dưới:
   - dòng ở nơi App thuộc P3 / P4 (có căn cứ): máy chủ POS trả số khác trọng tài, việc sửa bên POS (SUA-TIEN-1) → bài phía App ghi "chờ POS sửa";
   - dòng thuộc P15 / P16 / P17: CHỜ chủ quán chốt nghĩa (C1 / C4 / C5) — chưa biết bên nào đúng, bài phía App ghi "chờ chốt";
   - dòng chỉ ở nơi POS (báo cáo ngày — P2, "Thiếu nơi", "Chưa khai báo"): không phải việc của App.
   Không sửa App cho khớp trọng tài khi máy chủ chưa đổi.
5. Gói hiện CHƯA có `menu` / `toi` / `vi` / `diem` / dòng bill dạng chữ + số như kế hoạch mục 9 — chờ chủ quán trả lời câu C2 (KHOP-TIEN-2).

## Lệch đã thấy lúc xuất gói (22.12)

- **P3:** `chi_tiet_don.don.mon[].thanh_tien` là giá GỐC (chưa giảm hạng / Giờ vàng / đợt). Tiền món sau giảm chỉ có ở `hoa_don[]`.
- **P4:** tiền món của dòng có hạng lệch 1–2đ, vì máy chủ làm tròn giá từng LY, trọng tài làm tròn theo DÒNG.
- **P15 (CHỜ chủ quán chốt, câu C1 — chưa phải lỗi chắc):** đợt % lệch 1–2đ, vì máy chủ làm tròn GIÁ ly, trọng tài làm tròn số GIẢM.
- **P16 (CHỜ chốt, câu C4):** dòng món trên bill trong Giờ vàng in giá GỐC (106.000đ thay vì 90.700đ), kèm một dòng "Giảm Giờ vàng" riêng; tổng đúng.
- **P17 (CHỜ chốt, câu C5):** `bao_gia.diem_du_kien` tính lúc chưa biết khách trả bằng gì, nên gồm cả phần quà chào mừng (10 điểm, cộng thật 8).

Chi tiết từng lệch: `viec/KHOP-TIEN-1/trang_thai.md`, mục Phát hiện.
