# GIAM-CHO-1 — kế hoạch

Việc thường (không ghi tiền, chỉ số hiển thị) — phiếu: KHÔNG chờ duyệt.

## Phần 1 — code `server/utils/donApp.js`
- **A (chọn):** thêm hàm `giamCuaThan(than)` ngay trên `tomTat` (~12 dòng) + `giam: giamCuaThan(than)` thay `giam: 0` (1 dòng). 1 file, ~13 dòng thêm / 1 dòng đổi. Rủi ro thấp: nhánh `!r.loai` là nhánh duy nhất đổi; đơn thật không đụng.
- B: viết thẳng trong `tomTat`. ~9 dòng nhưng nhét vào một dòng object dài, khó đọc, không gọi riêng được từ bài thử. Không chọn.
- Công thức: `max(0, Σ (thanh_tien + Σ topping.thanh_tien) + (giao?.phi ?? 0) − tong)`; số nào không phải số nguyên → `null`.

## Phần 2 — `HOP_DONG_API_KH.md`
Một câu vào "Ghi chú v12" (đúng câu phiếu A3) + một dòng "Bổ sung 07.12.2026 · GIAM-CHO-1" ngay dưới dòng v39 (dòng phiên bản hiện hành), KHÔNG tăng PHIEN_BAN. `thu_HOPDONG_KH.js` phải xanh.

## Phần 3 — bài thử `cong_cu/thu_GIAMCHO1.js` (+ dòng đăng ký trong `kiem_tra_truoc_khi_giao.js`, thêm sau KHTOMTAT1; phiếu cho phép)
Khuôn thu_KHTOMTAT1 (payOS giả, đơn App trả `qr` để CHƯA trả) + Ahamove giả của thu_GIAOMA1 (mã Ahamove). Số TAY (K3): món 30.000, phí gốc 25.000, mã % 10, hạng 10 %, Giờ vàng 20 %, mã Ahamove 5.000, voucher ship 10.000.
Mỗi ca đọc ở CẢ `GET /don` và `GET /don/:ma`; kiểm bất biến `Σ mon[].thanh_tien (+ topping) + giao.phi − giam = tong`.

| Ca | Nghiệm thu | Số tay |
|---|---|---|
| G1 | A2 không giảm | tong 30.000, giam 0 |
| G2 | A2 mã giảm % | 30.000 − 3.000 → tong 27.000, giam 3.000 |
| G3 | A2 hạng | tong 27.000, giam 3.000 |
| G4 | A2 giờ vàng | 20 % = 6.000 → tong 24.000, giam 6.000 |
| G5 | A2 giao + mã % + voucher ship (K5: voucher ship KHÔNG nằm trong giam) | tong 30.000−3.000+15.000 = 42.000; giao.phi 15.000; giam 3.000 |
| G6 | A2 giao + mã % + mã Ahamove 5.000 "cho khách" (K5) | tong 30.000−3.000+20.000 = 47.000; giao.phi 20.000; giam 3.000 |
| G7 | A1 đơn App huỷ trước khi trả: cùng công thức | như G2 sau huỷ: giam 3.000 |
| G8 | A1 topping lồng (than dựng tay trên dòng thật) | ly 30.000 + topping 8.000, tong 35.000 → giam 3.000 |
| G9 | A1/A2 than thiếu `tong` → null; `giao` có mà thiếu `phi` → null; `thanh_tien` hỏng → null | null |
| G10 | A1 than đơn tại quán cũ KHÔNG có `giao` (luồng hợp lệ, K5) → KHÔNG null | giam đúng |
| G11 | A1 không âm: than có tong > Σ + phi (dữ liệu lệch) → 0 | 0 |
| G12 | A1 đơn đã trả / đơn quầy KHÔNG đổi (giam của đơn thật vẫn = tinhGiam) | đơn quầy mã 5.000 → giam 5.000; đơn App đã trả (ví) giam theo hạng |
| G13 | A3 hợp đồng có câu mới + PHIEN_BAN không đổi | đọc file |

Đường song song (K4): `grep` "giam" trong `donApp.js` — `tomTat` là NƠI DUY NHẤT dựng `giam` cho App (`tomDon` → `tomTat`; `dsDon` và `chiTietDon` đều qua `tomDon`). `dsQuay` không có `giam`.

## Đột biến (`viec/GIAM-CHO-1/dot_bien.py`, khuôn DON-GOP-1)
VS: trả 0 cứng · bỏ phí giao · cộng mã Ahamove (phí giao cộng thêm 5.000) · cộng voucher ship (phí giao cộng thêm 10.000) · bỏ topping · không chặn âm · null → 0 (không "không đoán").
BV: gỡ cả hàm (trả 0 cứng) = VS-tra-0; bỏ `giam:` mới (trả `null`). Đối chứng (bản chưa đột biến) xanh trước.

## Rà ngoài phạm vi
Không đụng tiền / báo giá / ghi đơn (KHÔNG làm). Không thêm trường. Không tăng PHIEN_BAN.
