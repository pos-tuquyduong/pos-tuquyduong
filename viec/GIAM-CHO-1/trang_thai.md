# GIAM-CHO-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh `viec/GIAM-CHO-1`, cây sạch. HEAD = FETCH_HEAD = `c15c08c` (kho nông `true` nhưng hai SHA bằng nhau → không cần kéo).
- `git log --oneline -3`:
  - `c15c08c PHIEU: GIAM-CHO-1 — /api/kh don App chua tra: giam dung so da giam (chat ban 47)`
  - `d9f39df Merge pull request #176 from pos-tuquyduong/viec/DON-GOP-1`
  - `a19d0f9 DON-GOP-1: chat ban 47 soat lan cuoi, ghep main, HEAD DA KIEM b5cb3ad3`

## Đọc code thật (bước 2) — file + dòng đọc trong lượt này
- `server/utils/donApp.js:456-461` — nhánh `!r.loai` của `tomTat` trả `giam: 0` CỨNG (đúng như phiếu mô tả).
- `donApp.js:381-382` (`than`) — `than = { dong[], tong: kq.bao.tong, giao?: { dia_chi, phi: kq.phiKhach } }`; `than.giao` chỉ có khi đơn giao.
- `donApp.js:303` (`baoGia`) — `tong = tam_tinh − Σ giam + phi_giao gốc`; `phi_giao` gốc = `shipping_fee + giam_ship + giam_aha`; `than.giao.phi` = `phiKhach` = phần khách trả SAU mã Ahamove + voucher ship.
- `donApp.js:299-301` — `dong[].thanh_tien` = giá GỐC của ly; **topping nằm LỒNG trong `dong[i].topping[]` với `thanh_tien` riêng** (comment dòng 299: "Σ (gồm topping) = subtotal").
- `donApp.js:536-544` (`chiTietDon`) — App đọc `mon[]` ra từ `than.dong` nguyên dạng (kể cả `topping`).
- `HOP_DONG_API_KH.md:407-419` ("Ghi chú v12"), `:780` (mẫu dòng "Bổ sung 30.11.2026 · KHO-MON-1" — nằm NGAY dưới dòng v24) và `:810` (dòng v39 = phiên bản hiện hành, cuối file).
- `cong_cu/thu_KHTOMTAT1.js:255-258` — AP3 / AP4 khoá `giam: 0` cho đơn App chờ trả / huỷ KHÔNG giảm → vẫn đúng sau sửa (công thức ra 0).

## Quyết định đọc phiếu (ghi để chủ quán đối chiếu — không dừng hỏi, theo LUAT_XAY_APP mục 6.6)
1. **Topping:** phiếu viết Σ `than.dong[].thanh_tien`, nhưng topping nằm lồng và KHÔNG nằm trong `thanh_tien` của ly (dòng 299) → bỏ topping thì đơn có topping + giảm cho ra `giam` thiếu / bằng 0 (sai).
   Cách an toàn: cộng cả `topping[].thanh_tien` vào tạm tính (= `tam_tinh` của báo giá). Ca thử riêng.
2. **"than thiếu `giao` → null" (A2):** đơn nhận TẠI QUÁN không có `giao` (dòng 382) và là luồng hợp lệ → `giao` vắng = phí 0 (đúng công thức A1 `than.giao?.phi || 0`),
   KHÔNG null. `null` khi `giao` CÓ nhưng `phi` không phải số nguyên, hoặc thiếu `tong`, hoặc `thanh_tien` không phải số nguyên.
3. **Đơn App huỷ trước khi trả (A1):** cùng nhánh `!r.loai` → cùng công thức (số đã giảm của báo giá — khoản giảm đã tính trong báo giá, dù chưa trả / đã huỷ). Lý do: giữ một quy tắc một chỗ; App hiện "Đã giảm" nhất quán với `tong` của chính dòng đó.

## Bảng chỗ vá → đột biến (`python3 viec/GIAM-CHO-1/dot_bien.py` — đối chứng XANH 34 ca; 13/13 BẮT · 0 SỐNG · 0 HỎNG · 0 LẠC)
| Chỗ vá (`server/utils/donApp.js`, hàm `giamCuaThan` + chỗ gọi trong `tomTat`) | Đột biến | Ca bắt |
|---|---|---|
| công thức `max(0, Σ + phi − tong)` | `VS-tra-0-cung-trong-ham` | G2 |
| chỗ gọi `giam: giamCuaThan(than)` | `BV-bo-goi-ham-tra-0` | G2 |
| cộng phí giao khách trả | `VS-bo-phi-giao` | G5 |
| phí giao = phần SAU mã Ahamove | `VS-cong-ma-aha-vao-giam` | G6 |
| phí giao = phần SAU voucher ship | `VS-cong-voucher-ship-vao-giam` | G5 |
| chặn âm `Math.max(0, …)` | `VS-khong-chan-am` | B "tong lớn hơn" |
| cộng topping lồng | `VS-bo-topping` | G8 (đơn topping THẬT) |
| `tong` phải là số nguyên | `VS-tong-chuoi-van-tinh` | B tong là chuỗi |
| `giao.phi` phải có (đơn giao) | `VS-giao-thieu-phi-tinh-0` | B giao thiếu phi |
| số nguyên, không số lẻ | `VS-so-le-van-nhan` | B giao.phi lẻ |
| kiểm `thanh_tien` của topping | `BV-bo-kiem-topping-hong` | B thanh_tien của topping hỏng |
| kiểm `thanh_tien` của ly | `BV-bo-kiem-thanh-tien-ly` | B thanh_tien hỏng |
| đơn tại quán không có `giao` → phí 0 | `VS-thieu-giao-thanh-null` | B0 |

Tên đột biến (đủ 13): VS-tra-0-cung-trong-ham · BV-bo-goi-ham-tra-0 · VS-bo-phi-giao · VS-cong-ma-aha-vao-giam · VS-cong-voucher-ship-vao-giam · VS-khong-chan-am · VS-bo-topping · VS-tong-chuoi-van-tinh · VS-giao-thieu-phi-tinh-0 · VS-so-le-van-nhan · BV-bo-kiem-topping-hong · BV-bo-kiem-thanh-tien-ly · VS-thieu-giao-thanh-null.
Vế kiểm `thanh_tien` của ly có đột biến riêng `BV-bo-kiem-thanh-tien-ly` (thêm sau soát lần 2: từ khi `giamCuaThan` gọi `tinhGiam`, `so()` đổi NaN thành 0 nên bỏ kiểm này cho ra số 0 thay vì null — bài bắt được ở ca "B thanh_tien hỏng").

## Câu hỏi
(chưa có)

## Phát hiện
(chưa có)
