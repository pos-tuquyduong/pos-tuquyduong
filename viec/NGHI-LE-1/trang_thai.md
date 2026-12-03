# NGHI-LE-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
HEAD = FETCH_HEAD = `bf1c327` (nhánh viec/NGHI-LE-1, không kéo thêm; kho nông → tải thêm lịch sử bằng `git fetch --unshallow` để phép kiểm đọc đủ mốc cũ).
```
bf1c327 PHIEU: NGHI-LE-1 — nghi tu ngay - den ngay, ngay gio dac biet, bao truoc N ngay (Sonnet, viec thuong) — chu quan duyet mau 03.12 14:40 — chat ban 45
883f237 Merge pull request #140 from pos-tuquyduong/viec/BAO-MAT-POS-2
e92ff18 Merge pull request #139 from pos-tuquyduong/viec/KHO-SUA-LOAT-2
```

## Chỗ vá → đột biến (bước 4; `python3 viec/NGHI-LE-1/dot_bien.py` — 47 đột biến, BẮT 47 · SỐNG 0 · HỎNG 0 · LẠC 0, đối chứng xanh 109 ca)
| Chỗ vá | Đột biến |
|---|---|
| gioHoatDong.js `caCuaNgay` — khoảng nghỉ tu ≤ ngày ≤ den | BV-NGHI-CHI-NGAY-DAU · VS-NGHI-BO-NGAY-CUOI · VS-NGHI-BO-NGAY-DAU |
| `chuanHoaNghi` / `dongNghiHopLe` — chuẩn hoá, tu ≤ den, 60 ngày, không pha hai dạng | VS-NGHI-NHAN-TU-LON-DEN · VS-NGHI-61-NGAY · VS-NGHI-CHAN-60-NGAY · VS-NGHI-NHAN-PHA-HAI-DANG · BV-NGHI-MAT-DONG-CU |
| `caCuaNgay` — ngày đặc biệt, nghỉ thắng, qua nửa đêm; `dangMo` hom_nay | BV-BO-NGAY-DAC-BIET · VS-DAC-BIET-THANG-NGHI · VS-DAC-BIET-KHONG-QUA-DEM · VS-DAC-BIET-KHONG-HOM-NAY |
| `kiemCaiDat` — ngày đặc biệt | VS-DAC-BIET-NHAN-GIO-HONG · VS-DAC-BIET-TRUNG-NGAY |
| `ngayNghiTuHomNay` — bung từng ngày dạng cũ | BV-BUNG-CA-NGAY-DA-QUA · VS-BUNG-KHONG-SAP-XEP |
| `baoNghi` — khoảng 1…N ngày, chọn kỳ sớm nhất, điền câu | BV-BO-BAO-NGHI · VS-BAO-CA-NGAY-BAT-DAU · VS-BAO-THIEU-MOT-NGAY · VS-BAO-THUA-MOT-NGAY · VS-BAO-KHONG-SAP-XEP · VS-CAU-KHONG-GON-KHOANG-TRANG · VS-CAU-CHI-DIEN-LY-DO-MOT-LAN · VS-CAU-DAO-TU-DEN |
| `docCaiDat` / `kiemCaiDat` — báo trước mặc định 3, tối đa 30, câu ≤ 300 | VS-BAO-MAC-DINH-0 · VS-BAO-NHAN-31 · VS-CAU-BAO-QUA-DAI · VS-BAO-TRUOC-NHAN-CHU |
| seed (database.js ← `CAI_DAT_MOI`) | VS-SEED-BAO-TRUOC-0 · BV-DATABASE-KHONG-SEED |
| HOP_DONG_API_KH.md v27 | BV-HOPDONG-KHONG-GHI-BAO-NGHI · VS-HOPDONG-KHONG-TANG-PHIEN-BAN |
| gioHoatDongDuLieu.js (nạp ↔ lưu, kiểm ô) | BV-UI-MAT-DONG-CU · VS-UI-LUU-CA-DONG-TRONG · BV-UI-KHONG-BAO-TU-LON-DEN · VS-UI-DAC-BIET-MO-BANG-DONG · VS-UI-DAC-BIET-TRUNG-NGAY · VS-UI-BAO-TRUOC-NGAT-29 · VS-UI-BAO-TRUOC-31 |
| GioHoatDong.jsx (lưu đủ khoá, gọi kiểm, nhãn, báo đỏ) | BV-MAN-KHONG-LUU-DAC-BIET · BV-MAN-KHONG-LUU-BAO-TRUOC · BV-MAN-KHONG-LUU-CAU-BAO · BV-MAN-KHONG-KIEM-TRUOC-KHI-LUU · BV-MAN-KHONG-BAO-DO · BV-MAN-BO-KHOI-DAC-BIET · BV-MAN-BO-O-BAO-TRUOC · BV-MAN-BO-NHAN-DEN-NGAY |

Lần chạy đầu: 1 đột biến SỐNG (VS-BAO-KHONG-SAP-XEP — ca "nhiều kỳ" chỉ có một kỳ trong khoảng nên sắp xếp không ảnh hưởng) → sửa ca (cả hai kỳ trong khoảng) → BẮT.

## Quyết định tự chọn (phiếu không nói — chủ quán đổi được)
- Báo trước = 0 nghĩa là TẮT; kỳ nghỉ bắt đầu hôm nay thì KHÔNG báo (quán đã nghỉ, câu ngoài giờ lo).
- Kỳ nghỉ = một dòng (không gộp các dòng liền kề). Chọn kỳ BẮT ĐẦU sớm nhất trong khoảng.
- Ngày đặc biệt thay lịch tuần kể cả ngày lịch tuần nghỉ; nghỉ thắng đặc biệt (phiếu A2).
- Câu báo mặc định "Quán nghỉ {ly_do} từ {tu} đến {den} — hẹn gặp lại!" (khoá `gio_hd_cau_bao_nghi`); câu trống = không báo.

## Phát hiện (ngoài phạm vi / để sau)
- Nghỉ đúng một ngày thì câu báo đọc "từ 09/11 đến 09/11" — chủ quán muốn câu riêng cho một ngày thì cần việc sau (một khoá câu nữa).
- `client/src/components/kiemCaiDat.js` (ngoài Phạm vi) giữ `ngungHopLe`; phần kiểm ô mới nằm ở `gioHoatDongDuLieu.js` trong Phạm vi — nếu chủ quán muốn gom về `components/` thì việc sau.
- App KH cần hiển thị `bao_nghi` — chat gửi thư cho chat App KH (phiếu A4).

## Nhật ký
- Phiếu "Soát kế hoạch" bằng agent phụ: không ra Phạm vi, không có đường song song bỏ sót; thêm: dựng lại `client/dist`, ghi `bao_nghi` vào khối máy đọc + PHIEN_BAN 27, kiểm ô báo đỏ nằm trong GioHoatDong.jsx (đã làm).
- Kho nông (`git rev-parse --is-shallow-repository` = true) làm 3 phép kiểm lịch sử đỏ oan (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2 — "bad revision cbbb809"); `git fetch --unshallow` → `npm test` PASS 161 · FAIL 0 · CẢNH BÁO 1.
