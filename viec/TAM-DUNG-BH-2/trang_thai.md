# TAM-DUNG-BH-2 — trạng thái

## Bước 1 — đối chiếu bản chụp (12.12.2026)
Nhánh `viec/TAM-DUNG-BH-2`; HEAD = FETCH_HEAD = `de4fdb2` (cây sạch, không cần kéo).
```
de4fdb2 PHIEU: TAM-DUNG-BH-2 — Phạm vi ghi đúng tên tệp bản mẫu (G-LUAT)
521dbd0 PHIEU: TAM-DUNG-BH-2 — nút tạm dừng in đơn App ghi rõ trạng thái + bấm để làm gì (chủ quán 18:46)
d07ab23 Merge pull request #225 from pos-tuquyduong/viec/HIEN-THI-1
```
Mốc phiếu: `521dbd0` (commit `PHIEU: TAM-DUNG-BH-2` đầu tiên).

Số đo trước khi sửa (gốc): `bash ban_mau_pos/chay_thu.sh` → 266 đạt · 0 hỏng (thu_td 25 ca); `cong_cu/thu_TAMDUNGBH1.js` → 37 đạt · 0 hỏng + [C] 48/48;
`cong_cu/thu_HIENTHI1.js` phần D → 72/72.

## Bảng chỗ vá → đột biến (`python3 viec/TAM-DUNG-BH-2/dot_bien.py` — 38 đột biến, ĐỐI CHỨNG xanh, BẮT 38 · SỐNG 0 · HỎNG 0 · LẠC 0)
| Chỗ vá | Đột biến |
|---|---|
| `NutTamDungApp.jsx` — hai dòng chữ to / nhỏ | BV-TDBH2-DONG-NHO · VS-TDBH2-DAO-DONG-TO · VS-TDBH2-DAO-DONG-NHO · VS-TDBH2-LOP-DUNG · VS-TDBH2-AN-DT |
| `NutTamDungApp.jsx` — title + aria-label | BV-TDBH2-TITLE · VS-TDBH2-ARIA-RIENG · VS-TDBH2-TITLE-KHONG-SO |
| `NutTamDungApp.jsx` — hành vi bấm (hỏi khi đang in, không hỏi khi đang tạm dừng, câu hỏi mới, khoá khi gửi) | VS-TDBH2-DAO-HUONG · BV-TDBH2-HOI · VS-TDBH2-HOI-CA-HAI · VS-TDBH2-CAU-HOI-CU · BV-TDBH2-KHOA |
| `NutTamDungApp.jsx` — chấm số chỉ lúc tạm dừng và > 0 | BV-TDBH2-CHAM · VS-TDBH2-CHAM-LUON · VS-TDBH2-CHAM-1 · VS-TDBH2-CHAM-0 |
| `banHang.css` — 46 px, không tràn, nền vàng, chữ đủ ở mọi cỡ, chấm hiện | VS-TDBH2-CAO · VS-TDBH2-DEM-RONG · VS-TDBH2-DEM-HOI-RONG · VS-TDBH2-CHU-NHO-TO · BV-TDBH2-NEN-VANG · VS-TDBH2-CHAM-AN · VS-TDBH2-DANG-GON |
| `ban_mau_pos.html` — nút, chữ, title, câu hỏi, thông báo, chấm số, nền, không dạng gọn | BV-TD2-BAN-MAU-DONG-NHO · VS-TD2-BAN-MAU-DAO-DONG-TO · BV-TD2-BAN-MAU-TITLE · VS-TD2-BAN-MAU-CAU-HOI-CU · VS-TD2-BAN-MAU-THONG-BAO-CU · BV-TD2-BAN-MAU-HOI · VS-TD2-BAN-MAU-HOI-CA-HAI · BV-TD2-BAN-MAU-CHAM · VS-TD2-BAN-MAU-CHAM-0 · VS-TD2-BAN-MAU-CHAM-AN · VS-TD2-BAN-MAU-DANG-GON · BV-TD2-BAN-MAU-NEN-VANG · VS-TD2-BAN-MAU-NEN-GIONG · VS-TD2-BAN-MAU-AN-DT-CU |

## Phát hiện
- `ban_mau_pos/DAC_TA.md` dòng 123–128 (mục TAM-DUNG-BH-1) còn tả nút cũ ("⏸ Tạm dừng in đơn App" / dải "Đang tạm dừng…" + nút "In tiếp" / câu hỏi
  "…bấm In tiếp"). File NGOÀI Phạm vi phiếu này → không sửa; đề xuất chat soát sửa đặc tả cho khớp bản mẫu mới (hai dòng chữ, một nút).
- `client/src/pages/TramIn/index.jsx:121–122` (phiếu dặn KHÔNG đổi): nút của Trạm in vẫn "In tiếp đơn App" / "Tạm dừng in đơn App" — lệch chữ nhẹ với nút Bán hàng mới
  ("Đang tạm dừng · bấm để in"). Chưa sửa; chủ quán quyết có đồng bộ chữ không.
- `viec/TAM-DUNG-BH-1/dot_bien.py` (bảng đột biến của việc trước) nay lỗi thời — nhiều chuỗi neo (`⏸ Tạm dừng`, `doi(false)`, `bh-tam-dung`…) không còn trong code; việc này
  thay bằng `viec/TAM-DUNG-BH-2/dot_bien.py`. Không nằm trong `viec/HOC-2b/kiem_neo.py` (đã chạy: không liệt kê TAM-DUNG-BH-1).
- (Soát vòng 1, R1/R2) **Hàng trên hẹp hơn lúc đang tạm dừng ở điện thoại** — nút mới rộng hơn dải "In tiếp" gọn cũ. Đo Chromium (phông rộng hơn iPhone), CSS thật:
  tên quán (cũ → mới, đo bản gốc 521dbd0^ và bản mới): lúc đang in 31 → 28 px (360 px) / 61 → 58 px (390 px); lúc tạm dừng 56 → 22 px (360 px) / 86 → 52 px (390 px); viên thông báo "Đơn App chờ nhận" lúc tạm dừng còn 16 px (cũ 50) ở 360 px và 46 px (cũ 80) ở 390 px,
  chữ trong viên không còn đọc được (chỉ còn biểu tượng và nút ×). Đã khoá ngưỡng đúng số đo (bài thử C1) + đột biến VS-TDBH2-DEM-HOI-RONG. Đòn bẩy nếu chủ quán thấy
  khó chịu trên iPhone: bớt chữ dòng nhỏ ("bấm để tạm dừng" → "bấm tạm dừng") hoặc cho viên nhường — việc này KHÔNG tự quyết (đổi chữ là bản vẽ đã chốt).
- (Soát vòng 1) `cong_cu/thu_HIENTHI1.js` KHÔNG đo hàng trên (grep `bh-hang-quan` rỗng) — mục Nghiệm thu "thu_HIENTHI1 vẫn xanh" chỉ có nghĩa thanh dưới / giỏ không hỏng;
  hàng trên do `thu_TAMDUNGBH1.js` [C] canh. `thu_TAMDUNGBH1.js` không nằm trong `npm test` (chạy qua cổng PR A11 / tay) và [C] Chromium nằm ngoài dòng tổng.
- Kho git trong máy mây là kho nông: 3 phép của `npm test -- --day-du` (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2) đỏ vì thiếu lịch sử; sau `git fetch --unshallow` cả ba xanh (100 · 40 · 90 ca).
