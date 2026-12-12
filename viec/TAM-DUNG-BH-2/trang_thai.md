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

## Bảng chỗ vá → đột biến (`python3 viec/TAM-DUNG-BH-2/dot_bien.py` — 53 đột biến (38 Bán hàng/bản mẫu + 15 Trạm in), ĐỐI CHỨNG xanh, BẮT 53 · SỐNG 0 · HỎNG 0 · LẠC 0)
| Chỗ vá | Đột biến |
|---|---|
| `NutTamDungApp.jsx` — hai dòng chữ to / nhỏ | BV-TDBH2-DONG-NHO · VS-TDBH2-DAO-DONG-TO · VS-TDBH2-DAO-DONG-NHO · VS-TDBH2-LOP-DUNG · VS-TDBH2-AN-DT |
| `NutTamDungApp.jsx` — title + aria-label | BV-TDBH2-TITLE · VS-TDBH2-ARIA-RIENG · VS-TDBH2-TITLE-KHONG-SO |
| `NutTamDungApp.jsx` — hành vi bấm (hỏi khi đang in, không hỏi khi đang tạm dừng, câu hỏi mới, khoá khi gửi) | VS-TDBH2-DAO-HUONG · BV-TDBH2-HOI · VS-TDBH2-HOI-CA-HAI · VS-TDBH2-CAU-HOI-CU · BV-TDBH2-KHOA |
| `NutTamDungApp.jsx` — chấm số chỉ lúc tạm dừng và > 0 | BV-TDBH2-CHAM · VS-TDBH2-CHAM-LUON · VS-TDBH2-CHAM-1 · VS-TDBH2-CHAM-0 |
| `banHang.css` — 46 px, không tràn, nền vàng, chữ đủ ở mọi cỡ, chấm hiện | VS-TDBH2-CAO · VS-TDBH2-DEM-RONG · VS-TDBH2-DEM-HOI-RONG · VS-TDBH2-CHU-NHO-TO · BV-TDBH2-NEN-VANG · VS-TDBH2-CHAM-AN · VS-TDBH2-DANG-GON |
| `ban_mau_pos.html` — nút, chữ, title, câu hỏi, thông báo, chấm số, nền, không dạng gọn | BV-TD2-BAN-MAU-DONG-NHO · VS-TD2-BAN-MAU-DAO-DONG-TO · BV-TD2-BAN-MAU-TITLE · VS-TD2-BAN-MAU-CAU-HOI-CU · VS-TD2-BAN-MAU-THONG-BAO-CU · BV-TD2-BAN-MAU-HOI · VS-TD2-BAN-MAU-HOI-CA-HAI · BV-TD2-BAN-MAU-CHAM · VS-TD2-BAN-MAU-CHAM-0 · VS-TD2-BAN-MAU-CHAM-AN · VS-TD2-BAN-MAU-DANG-GON · BV-TD2-BAN-MAU-NEN-VANG · VS-TD2-BAN-MAU-NEN-GIONG · VS-TD2-BAN-MAU-AN-DT-CU |

## Lượt 2 (`tiep`, 12.12 sau 19:56) — phiếu mở rộng: "Đổi luôn" nút trang Trạm in + sửa DAC_TA.md (chủ quán duyệt 19:56)
Đối chiếu: HEAD cũ `f8171717`, FETCH_HEAD `426b6a37` (chỉ `phieu.md` đổi, fast-forward) → đã `git pull --ff-only`. Ba dòng log sau khi kéo:
```
426b6a37 PHIEU: TAM-DUNG-BH-2 — thêm đổi chữ nút trang Trạm in + sửa DAC_TA.md (chủ quán duyệt 19:56)
f8171717 TAM-DUNG-BH-2: báo cáo 7 mục, soát vòng 1–2, cổng chạy ĐẠT, bài học
bc676daf TAM-DUNG-BH-2: sửa số đo cũ/mới của tên quán trong phát hiện (soát vòng 2)
```
Việc thêm: (1) `client/src/pages/TramIn/index.jsx` ~120–123 — MỘT nút hai dòng như Bán hàng; (2) `ban_mau_pos/DAC_TA.md` mục TAM-DUNG-BH-1 (~123–128). Hai Phát hiện ở dưới về
Trạm in / DAC_TA.md → ĐÃ LÀM ở lượt này (xem bảng dưới).

Đã làm (lượt 2): `client/src/pages/TramIn/NutTamDungTram.jsx` (MỚI — nút một `<button>` hai dòng, nền vàng khi tạm dừng, giữ dòng "n đơn App chờ in", cùng `inTramApi.tamDungApp(!dung)`
và cùng chữ báo xong, không thêm câu hỏi) + `TramIn/index.jsx` gọi thành phần đó; `ban_mau_pos/DAC_TA.md` mục TAM-DUNG-BH-1 viết lại cho khớp bản mẫu mới;
`cong_cu/thu_TAMDUNGBH1.js` thêm phần [D] (D0…D8c: bundle thật của `NutTamDungTram.jsx`, hai trạng thái chữ, nền, không hỏi, báo xong, lỗi, chữ GIỐNG Bán hàng) — trên cây gốc ĐỎ (D0 "chưa có tệp", B4), sau vá 57 đạt · 0 hỏng; `client/dist` build lại.

| Chỗ vá (lượt 2) | Đột biến |
|---|---|
| `NutTamDungTram.jsx` — hai dòng chữ to / nhỏ, chữ giống Bán hàng | BV-TDBH2-TRAM-DONG-NHO · VS-TDBH2-TRAM-DAO-DONG-TO · VS-TDBH2-TRAM-DAO-DONG-NHO · VS-TDBH2-TRAM-CHU-KHAC-BAN-HANG |
| `NutTamDungTram.jsx` — title + aria-label | BV-TDBH2-TRAM-TITLE |
| `NutTamDungTram.jsx` — hành vi bấm (đúng chiều, báo xong đúng chữ, không hỏi, khoá khi gửi) | VS-TDBH2-TRAM-DAO-HUONG · VS-TDBH2-TRAM-XONG-DAO · VS-TDBH2-TRAM-HOI · BV-TDBH2-TRAM-KHOA |
| `NutTamDungTram.jsx` — dòng "n đơn App chờ in" chỉ lúc tạm dừng, đúng số | BV-TDBH2-TRAM-SO-CHO · VS-TDBH2-TRAM-SO-CHO-LUON |
| `NutTamDungTram.jsx` — nền vàng khi tạm dừng | VS-TDBH2-TRAM-NEN-GIONG |
| `TramIn/index.jsx` — gắn thành phần, truyền `lam` | BV-TDBH2-TRAM-GAN · VS-TDBH2-TRAM-GAN-THIEU-LAM · VS-TDBH2-TRAM-NUT-CU |

## Phát hiện
- (ĐÃ LÀM ở lượt 2 — phiếu mở rộng 19:56, DAC_TA.md đã viết lại) `ban_mau_pos/DAC_TA.md` dòng 123–128 (mục TAM-DUNG-BH-1) còn tả nút cũ ("⏸ Tạm dừng in đơn App" / dải "Đang tạm dừng…" + nút "In tiếp" / câu hỏi
  "…bấm In tiếp"). File NGOÀI Phạm vi phiếu này → không sửa; đề xuất chat soát sửa đặc tả cho khớp bản mẫu mới (hai dòng chữ, một nút).
- (ĐÃ LÀM ở lượt 2 — chủ quán duyệt "Đổi luôn" 19:56) `client/src/pages/TramIn/index.jsx:121–122` (phiếu gốc dặn KHÔNG đổi): nút của Trạm in vẫn "In tiếp đơn App" / "Tạm dừng in đơn App" — lệch chữ nhẹ với nút Bán hàng mới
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
- `cong_cu/thu_CHONGTRUNG1.js` ca X12 (dòng 248) đỏ NGẪU NHIÊN một lần trong `npm test -- --day-du` lần cuối (bảng mã chứa chuỗi "090200" / PIN khớp ngẫu nhiên trong mã băm hex); chạy lại 3 lần: 57 đạt · 0 hỏng
  cả ba. Không liên quan nút tạm dừng, ngoài Phạm vi — ghi để chat soát xem xét (bài thử dò chuỗi số trong dữ liệu ngẫu nhiên là bài thất thường, K3).

- (Soát lượt 2) `ban_mau_pos/DAC_TA.md:157` — câu "bash chay_thu.sh # phải: TỔNG: 266 đạt" đã cũ: bản mẫu nay 273 phép (lượt 1 thêm 7). Nằm NGOÀI mục TAM-DUNG-BH-1 → phiếu không cho sửa; chủ quán / chat soát sửa số.
- (Lượt 2) `npm test -- --day-du` bắt `cong_cu/thu_TRAMMAC1.js` ca C4 ("màn Trạm in có đúng 12 <button") đỏ vì hai nút tạm dừng / in tiếp chuyển sang `NutTamDungTram.jsx` → đổi đúng số đếm 12 → 10 (bài trong Phạm vi, hành vi do chủ quán duyệt; ghi chú trong tên ca; SỐ CA 64).
- (Soát lượt 2, nghi ngờ) trên cây gốc phần [D] chỉ đỏ ở D0 (chưa có tệp, thoát sớm) + B4 + B6; D8 / D8b (kiểm tĩnh `index.jsx`) chưa chạy trên gốc — chắc chắn đỏ vì index.jsx gốc còn hai nút cũ; các ca D1–D7 được khoá bằng 15 đột biến TRAM. Nếu muốn chặt hơn: cho D8 / D8b chạy cả khi thiếu tệp.
- (Soát lượt 2, nghi ngờ) cỡ chữ 14 / 11 và viền / màu chữ của nút Trạm in không có đột biến riêng (phiếu không đòi); hai class `tt-to` / `tt-nho` chỉ là móc cho bài thử.

## Soát độc lập vòng 1 (agent, báo cáo chép lại) — KHÔNG ĐẠT (nhẹ–vừa; tiền / server không đụng)
- LỖI 1 (K5+K3) `cong_cu/thu_TAMDUNGBH1.js:308` — viên thông báo "Đơn App chờ nhận" bị bóp gần hết chỗ lúc nút "Đang tạm dừng" ở điện thoại; bài không đo viên, nhãn "như bản trước, không đo" che chuyện này.
  Đo: viên 50 → 16 px (360 px), 80 → 46 px (390 px); chữ trong viên 26 → 0 ở 390 px. → ĐÃ XỬ LÝ vòng sửa 1 (commit 5177b6de): bài đo độ rộng viên (≥ 14 px ở 360, ≥ 40 px ở 390) + ghi Phát hiện; không tự đổi chữ nút (bản vẽ đã chốt).
- LỖI 2 (K3) cùng dòng — ngưỡng tên quán ≥ 10 px quá lỏng (đo 22 px lúc tạm dừng ở 360 px). → ĐÃ nâng ≥ 20 px + đột biến VS-TDBH2-DEM-HOI-RONG.
- NGHI NGỜ: `thu_HIENTHI1.js` không đo hàng trên (→ ghi Phát hiện); `thu_TAMDUNGBH1.js` không nằm trong `npm test`; chấm số lệch tâm ≤ 1 px; không có đột biến riêng cho vị trí chấm.
- Đơn giản: `bh-so-td` chỉ là móc cho bài thử; `text-align:left` nên đặt ở `.bh-td-chu` → ĐÃ chuyển.
- K4/K5/K1/P1/đường tiền/phạm vi: không thấy lỗi (dist build lại trùng từng byte; diff server/ TramIn / DAC_TA.md / kiem_tra rỗng; mọi con số khớp). NGHIỆM THU 10/11 (thiếu: thao tác thử iPhone — ghi dưới đây; "thu_HIENTHI1 xanh" chỉ xanh suông; --day-du lúc đó chưa chạy lại).
- CHƯA SOÁT ĐƯỢC: iPhone Safari thật; đơn App tới lúc tạm dừng có thật sự hiện viên ngoài đời.
- BÀI HỌC (agent): KHOÁ ca [C] đo độ rộng viên ở 360 / 390 px + ngưỡng tên quán theo số đo; NGUYÊN TẮC: đổi chiều rộng phần tử trong hàng flex dùng chung thì đo CẢ HAI phần tử giãn (viên + tên), không chỉ "không tràn"; "đã có bài X xanh" phải kiểm bài X có đo đúng vùng.

## Soát độc lập vòng 2 (agent, delta của commit 5177b6de) — ĐẠT (một lỗi chữ hồ sơ, đã sửa ở bc676daf)
- LỖI (K1) `trang_thai.md` mục Phát hiện — số đo tên quán đặt cạnh "cũ" của viên nên đọc như cũ → mới; đo lại bản gốc: tên quán cũ 31 / 61 px lúc đang in, 56 / 86 px lúc tạm dừng. → ĐÃ sửa chữ (cũ → mới nói rõ từng trạng thái).
- NGHI NGỜ (không tính lỗi): ngưỡng sát số đo (tên 22 → ngưỡng 20; viên 16 → 14 ở 360, 46 → 40 ở 390), có thể đỏ oan trên máy phông rộng hơn Chromium mặc định; ngưỡng viên ≥ 14 ở 360 px không tự bắt riêng (hàng tràn `hTran` bắt trước), chỉ ngưỡng 40 ở 390 px bắt riêng viên; chấm số 1 chữ số lệch ≤ 1 px sau khi chuyển `text-align`.
- Đã chạy lại: thu_TAMDUNGBH1 41 đạt + [C] 63/63; thu_td 32; chay_thu.sh 273; dist trùng từng byte; DEM-RONG / DEM-HOI-RONG BẮT; mọi số khớp; không sửa ngoài Phạm vi.
- CHƯA SOÁT ĐƯỢC: iPhone thật (phông Be Vietnam Pro không tải trong Chromium thử).

## Cổng chạy (`node tu_chay/cong.js chay . 521dbd0^ HEAD viec/TAM-DUNG-BH-2`, HEAD 5177b6de, cây sạch)
· CẢNH BÁO A16: `cong_cu/thu_TAMDUNGBH1.js` chạy trên gốc in 36 ca ≠ 41 ca ở head — (bài dừng sớm trên gốc: phần [A] ném TypeError vì cây gốc không có nút mới → đúng chủ ý, bằng chứng đỏ đã ghi ở `bang_chung_do.txt`)
✓ CỔNG CHẠY ĐẠT

## Soát độc lập lượt 2 (agent, delta 426b6a37..HEAD) — ĐẠT (lỗi hồ sơ chưa cập nhật báo cáo lượt 2 → đã cập nhật bên dưới)
- LỖI 1 (K1/K4) `trang_thai.md` báo cáo 7 mục / HEAD ĐÃ KIỂM còn của lượt 1 → ĐÃ viết lại (lượt 2) ở dưới. LỖI 2 (K4) DAC_TA.md:157 còn "266" → ngoài mục được sửa, ghi Phát hiện.
- Kiểm lại độc lập: 5 đột biến TRAM BẮT 5/5 đúng ca; thu_TAMDUNGBH1 57 đạt + [C] 63/63; chay_thu.sh 273; `--cay-goc de4fdb2` 7 đạt · 30 hỏng; dist trùng từng byte với bản dựng mới (P1); chỉ đổi 10 tệp, đều trong Phạm vi; server/, /api/kh, kiem_tra không đụng; hành vi Trạm in cũ (tamDungApp qua `lam`, báo xong, dòng chờ, không hỏi) giữ đủ; DAC_TA.md chỉ đổi mục TAM-DUNG-BH-1, khớp bản mẫu + mã. NGHIỆM THU 7/8 (thiếu hồ sơ lượt 2 — đã bù).
- CHƯA SOÁT ĐƯỢC: hiển thị thật iPhone / Safari; 53 đột biến chạy đủ cùng lúc (người soát chỉ chạy 5; phiên chính chạy đủ 53/53 BẮT).

## Cổng chạy lượt 2 (`node tu_chay/cong.js chay . 521dbd0^ HEAD viec/TAM-DUNG-BH-2`, HEAD 8befcca1, cây sạch)
· CẢNH BÁO A16: `cong_cu/thu_TAMDUNGBH1.js` chạy trên gốc in 37 ca ≠ 57 ca ở head — (bài dừng sớm trên gốc: D0 "chưa có tệp" và phần [A] thoát sớm → đúng chủ ý, bằng chứng đỏ ở `bang_chung_do.txt`)
✓ CỔNG CHẠY ĐẠT

## Bài học
- KHOÁ (làm rồi, trong Phạm vi): ca [C] của `cong_cu/thu_TAMDUNGBH1.js` đo độ rộng viên thông báo (≥ 14 / ≥ 40 px) + tên quán (≥ 20 px); đột biến VS-TDBH2-DEM-HOI-RONG; bài hàng trên dựng ĐÚNG thứ tự phần tử của `BanHangMoi.jsx`
  (bản cũ đặt nút cuối hàng nên chấm số ở góc bị tính tràn oan). Bài đỏ trước, 38/38 đột biến bắt.
- NGUYÊN TẮC (ĐỀ XUẤT, ngoài Phạm vi — chat soát duyệt, gom vào `KHUON_LOI.md`): (K3) đổi chiều rộng một phần tử trong hàng flex dùng chung (nút + tên quán + viên thông báo) → đo CẢ các phần tử giãn
  trước và sau, không chỉ "không tràn ngang"; ngưỡng đặt đúng số đo, ghi rõ chừa bao nhiêu px và ngưỡng nào chưa có đột biến riêng. (K1) mục Nghiệm thu "bài X vẫn xanh" phải kiểm bài X có đo đúng vùng
  (`thu_HIENTHI1.js` không đo hàng trên); ghi "A → B" thì nói rõ A là số của bản nào (đo bản gốc, không suy).
- KHOÁ (lượt 2, làm rồi): phần [D] của `cong_cu/thu_TAMDUNGBH1.js` (bundle thật của `NutTamDungTram.jsx`, đỏ trên gốc) + 15 đột biến TRAM (53/53 BẮT); `thu_TRAMMAC1.js` C4 đếm lại số nút (12 → 10) có ghi lý do ngay trong tên ca.
- NGUYÊN TẮC (ĐỀ XUẤT lượt 2, ngoài Phạm vi): (K4) chuyển / tách một phần giao diện sang tệp khác → grep mọi bài thử đếm hoặc dò chuỗi trong tệp CŨ (`<button` ở `TramIn/index.jsx` — chỉ `npm test -- --day-du` mới bắt, chạy tay từng bài thì sót); đổi con số của bản mẫu (266 → 273) → grep mọi chỗ trích số đó, kể cả ngoài mục đang sửa (DAC_TA.md:157). (K3) bài thử cho thành phần MỚI nên để ca kiểm tĩnh trên tệp cũ chạy cả khi thiếu tệp mới, để bằng chứng đỏ trên gốc phủ nhiều ca hơn D0.
- BỎ (một lần): kho nông làm 3 phép `--day-du` đỏ (`git fetch --unshallow` rồi xanh — môi trường, không phải mã); X12 của `thu_CHONGTRUNG1.js` đỏ ngẫu nhiên một lần (ghi Phát hiện); người gác chặn hai lệnh vì cú pháp
  (grep đệ quy chạm `.replit`; heredoc nối lệnh) — viết lại lệnh đơn giản hơn, không lách.
- Dọn `KHUON_LOI.md` / `CLAUDE.md`: không có lời dặn nào mới đã có phép máy thay; không đề xuất xoá.

## Thao tác thử tay trên iPhone (cho chủ quán — 3 bước)
1. Mở màn Bán hàng: nút ở hàng trên phải hiện **"Đang in"** (to) và **"bấm để tạm dừng"** (nhỏ) — cùng chữ, không bị cắt. Nếu tên quán chỉ còn "T…" mà bạn thấy khó chịu, báo để mình cân chữ dòng nhỏ.
2. Bấm nút → hiện một câu hỏi, câu nói "…cho tới khi bấm lại nút này"; bấm đồng ý → nút đổi nền vàng, **"Đang tạm dừng"** / **"bấm để in"**. Tạo một đơn từ App (hoặc nhờ ai đặt thử): nút hiện chấm số đỏ = số lệnh in đang chờ; viên thông báo "Đơn App chờ nhận" nếu hiện thì xem còn đọc được không.
3. Bấm nút lúc vàng → in tiếp NGAY (không hỏi), nút về "Đang in". Mở trang Trạm in cùng lúc: trạng thái hai nơi phải khớp (Trạm in cũng ghi "Đang in" / "bấm để tạm dừng" ↔ "Đang tạm dừng" / "bấm để in" — cùng chữ với Bán hàng, nền vàng khi tạm dừng, vẫn hiện "n đơn App chờ in"; bấm ở Trạm in KHÔNG hỏi lại như trước).

## Báo cáo 7 mục (CLAUDE.md §7) — cập nhật lượt 2 (12.12, phiếu mở rộng 19:56)
```
VIỆC:        TAM-DUNG-BH-2 — nút tạm dừng in đơn App (Bán hàng + trang Trạm in): ghi rõ ĐANG ở trạng thái nào + bấm để làm gì
ĐÃ SỬA:      client/src/pages/BanHang/NutTamDungApp.jsx — một <button> hai dòng (Đang in / bấm để tạm dừng ↔ Đang tạm dừng / bấm để in), title + aria-label đủ câu, chấm số chỉ lúc tạm dừng và > 0, câu hỏi "…bấm lại nút này";
             client/src/pages/BanHang/banHang.css — bỏ .bh-tam-dung / @media 1024 / bh-an-dt của nút, thêm .bh-td-chu / .bh-td1 / .bh-td2 / .bh-td-dung (nền vàng);
             client/src/pages/TramIn/NutTamDungTram.jsx (MỚI) + TramIn/index.jsx — nút Trạm in cùng kiểu một nút hai dòng, nền vàng khi tạm dừng, giữ dòng "n đơn App chờ in", hành vi y nguyên, không hỏi lại;
             ban_mau_pos/ban_mau_pos.html (+ thu/thu_td.js) — sửa bản mẫu TRƯỚC; ban_mau_pos/DAC_TA.md — mục TAM-DUNG-BH-1 viết lại (chỉ mục đó);
             cong_cu/thu_TAMDUNGBH1.js — bài mã thật (+ phần [D] Trạm in); cong_cu/thu_TRAMMAC1.js — ca C4 số nút Trạm in 12 → 10; client/dist — build lại (index-CvgJNaPZ.js); viec/TAM-DUNG-BH-2/dot_bien.py — 53 đột biến (38 + 15 Trạm in)
BÀI THỬ:     chạy trên bản chưa vá (cây de4fdb2) → ĐỎ: thu_TAMDUNGBH1 7 đạt · 30 hỏng (A2…A7b, B4, B6, D0), thu_td 9 đạt · 23 hỏng; thu_TRAMMAC1 C4 đỏ trên gốc (gốc 12 nút ≠ 10); sau khi vá → XANH: thu_TAMDUNGBH1 57 đạt · 0 hỏng + [C] Chromium 63/63,
             thu_td 32 đạt, chay_thu.sh TỔNG 273 đạt · 0 hỏng (trước 266), thu_TRAMMAC1 64 đạt · 0 hỏng, thu_HIENTHI1 xanh; đột biến 53/53 BẮT · 0 SỐNG · 0 HỎNG · 0 LẠC (ĐỐI CHỨNG xanh); cổng `cong.js chay` ĐẠT; `npm test -- --day-du` PASS 227 · FAIL 0 · CẢNH BÁO 2 (có sẵn) — lần đầu của lượt 2 đỏ ở thu_TRAMMAC1 C4 (đã sửa), chạy lại xanh hết
ĐÃ RÀ K4:    grep "In tiếp|Tạm dừng in đơn App|bh-tam-dung|bh-an-dt" trong client/src → chỉ còn câu hỏi "Tạm dừng in đơn App?" của NutTamDungApp.jsx:12 (chủ ý); ban_mau_pos → DAC_TA.md:130 (câu "đã bỏ dạng gọn …") + nhật ký 'In tiếp đơn App' trong bản mẫu (lịch sử đơn, giữ);
             ThanhKhach.jsx:66 + banHang.css (bh-an-dt của nút Quét thẻ, không liên quan); thu_P17.js / hangDoiIn.js chỉ nhắc tên tính năng (không phải chữ giao diện). Số nút `<button` của Trạm in được thu_TRAMMAC1 C4 đếm → đã sửa 12 → 10; các bài khác đọc TramIn/index.jsx (TRAM2MAY1, TRAMGON1, TRAMHOC2, TRAMINTEM1, LOGOCHO1, INTHU1, DTLUI1) xanh trong --day-du; đã xử lý hết
CHƯA KIỂM:   hiển thị trên iPhone Safari thật, Bán hàng lẫn Trạm in (phông Be Vietnam Pro / SF khác Chromium thử — chủ quán thử 3 bước ở trên); đơn App tới lúc đang tạm dừng ngoài đời có hiện viên thông báo và còn đọc được chữ không
             (đo Chromium: viên còn 16 px ở 360 px, 46 px ở 390 px — chữ trong viên không đọc được ở 360 / 390 px lúc tạm dừng; tên quán còn 22 / 52 px); ngưỡng C1 sát số đo, có thể đỏ oan trên máy phông rộng hơn;
             `thu_TAMDUNGBH1.js` không nằm trong `npm test`; D8 / D8b chưa chạy trên cây gốc (D0 thoát sớm); DAC_TA.md:157 còn "266" (ngoài mục được sửa); ba phép --day-du (thu_BH2 G1, SAOLUUDEM1 B3, NDAPI1 A2) chỉ xanh sau `git fetch --unshallow` (kho nông của máy mây)
GIT:         git log --oneline -2 → xem ngay dưới (8befcca1 bằng chứng TRAMMAC1; b5032c38 sửa C4; lượt 2: 79d8a183 DAC_TA, 56385ea0 bài [D], aadce491 Trạm in, 97faff73 dist, 20df1e24 hồ sơ)
BÀI HỌC:     KHOÁ 2 (lượt 1: đo viên + tên quán, đột biến DEM-HOI-RONG; lượt 2: phần [D] + 15 đột biến Trạm in, sửa C4 TRAMMAC1) · NGUYÊN TẮC 3 đề xuất (K3 hàng flex dùng chung; K1 "bài X xanh" phải đo đúng vùng; K4 chuyển nút sang tệp khác → grep mọi bài đếm `<button` của tệp cũ + mọi chỗ trích số của bản mẫu như DAC_TA.md:157) · BỎ 3 — chi tiết ở ## Bài học
```
- Ghép nối đuôi sau SO-QUYET-DINH-7 (#226): ngoài viec/ chỉ thêm QUYET_DINH_CHU_QUAN.md (tài liệu, không code) so với 8befcca1 đã kiểm.
HEAD ĐÃ KIỂM: e8120e93
