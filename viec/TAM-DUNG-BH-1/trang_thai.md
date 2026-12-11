# TAM-DUNG-BH-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/TAM-DUNG-BH-1 · cây sạch · HEAD fda3eaa = FETCH_HEAD fda3eaa (không kéo — đã đủ)
- git log --oneline -3:
  - fda3eaa PHIEU: TAM-DUNG-BH-1 — Phạm vi ghi đúng tên tệp bản mẫu
  - bbd7d6f PHIEU: TAM-DUNG-BH-1 — nút Tạm dừng in đơn App ở màn Bán hàng (chủ quán ok 14:42)
  - b2fb2e3 Merge pull request #195 from pos-tuquyduong/viec/QUAN-TT-1
- Bản mẫu trước khi sửa: `bash ban_mau_pos/chay_thu.sh` → TỔNG: 224 đạt · 0 hỏng.
- Kho mở ở dạng NÔNG (shallow) — `--day-du` lần đầu đỏ 3 bài vì thiếu lịch sử (`bad revision cbbb809`: thu_BH2 G1, thu_SAOLUUDEM1 B3,
  thu_NDAPI1 A2). Đã `git fetch -q --unshallow origin viec/TAM-DUNG-BH-1` (chỉ tải thêm lịch sử) → ba bài xanh (100 · 40 · 90 đạt).

## Đối chiếu bản chụp — lượt 2 (`/lam-viec TAM-DUNG-BH-1 tiep`, 10.12)
- Nhánh: viec/TAM-DUNG-BH-1 · cây sạch · hook mở phiên đã kéo c5297fc5 → 486f1dec · `git fetch`: HEAD 486f1dec = FETCH_HEAD 486f1dec (đã đủ)
- git log --oneline -3:
  - 486f1dec PHIEU: TAM-DUNG-BH-1 — chủ quán duyệt kế hoạch 10.12 (đồng ý tất cả đề xuất)
  - c5297fc5 TAM-DUNG-BH-1: soát vòng 1 (KHÔNG ĐẠT) chép nguyên văn, sửa vòng 1, Câu hỏi Q1 (vòng hỏi trùng — cần ThanhTramIn vào Phạm vi) + Q2 (chữ điện thoại)
  - 010bd917 TAM-DUNG-BH-1: soát vòng 1 — B2 khoá nút là con trực tiếp sau tên quán, ca A2c trạm tắt vẫn hiện nút, số bản mẫu 244
- Phiếu 486f1dec: Q1 + Q2 ĐỒNG Ý; Phạm vi thêm `client/src/components/ThanhTramIn.jsx`; bản mẫu sửa trước; hạn cổng ĐẠT trước 18:00 11.12.

## Tiến độ
- [x] 1 đối chiếu · [x] 2 đọc · [x] 3 kế hoạch (ke_hoach.md + soát bằng agent phụ chỉ đọc — đổi cách làm, xem "Sau soát kế hoạch")
- [x] 4 bài thử trước: `ban_mau_pos/thu/thu_td.js` (gốc 5 đạt · 14 hỏng), `cong_cu/thu_TAMDUNGBH1.js` (gốc 9 đạt · 23 hỏng) — bang_chung_do.txt
- [x] 5 sửa: bản mẫu trước (244 đạt · 0 hỏng — số 243 ghi lúc đầu là trước ca T10, soát vòng 1 bắt), rồi màn thật; build client/dist
- [x] 6 kiểm: `npm test -- --day-du` trên ad621c78 → PASS 211 · FAIL 0 · CẢNH BÁO 1 (có sẵn: `packages.js:196` route GET có lệnh ghi — không thuộc việc này)
- [x] 7 commit · [x] 8 /ra-soat vòng 1 → KHÔNG ĐẠT (báo cáo nguyên văn ở dưới) → sửa vòng 1 → **DỪNG ở `## Câu hỏi`** (ngoài Phạm vi + thiết kế điện thoại)
- [x] chủ quán trả lời 10.12 (phiếu 486f1dec): Q1 + Q2 đồng ý → lượt 2 (dưới)
- [x] lượt 2 · 4 bài thử trước: thu_td.js +T4c/T11/T11b/T11c/T11d (cây c5297fc5: 21 đạt · 4 hỏng); thu_TAMDUNGBH1.js dựng thanh + nút cùng gói,
  A2b một vòng, +A2d/A4d/A4e/C5 (cây c5297fc5: 25 đạt · 3 hỏng) — bang_chung_do.txt "LƯỢT 2"
- [x] lượt 2 · 5 sửa: bản mẫu trước (c15bc6ed, 249 đạt · 0 hỏng), rồi tramIn.js + ThanhTramIn.jsx + NutTamDungApp.jsx + banHang.css + dist (28f0199e)
- [x] lượt 2 · đột biến 37/37 BẮT (2215187b)
- [x] lượt 2 · 8 /ra-soat vòng 2 (HEAD c841c51e) → KHÔNG ĐẠT, 8 lỗi nhẹ → sửa vòng 2 (a864d32a · 83f9b6d8 · fc5074be, đột biến 44/44; kết quả 256d64ae)
- [x] lượt 2 · 8 /ra-soat vòng 3 (HEAD 256d64ae) → KHÔNG ĐẠT, 5 lỗi nhẹ → **vòng sửa 4** theo LUAT §6.5 (1df38f88 bài thử · 0f3bcf66 CSS + chú thích + dist ·
  3e0ad16e đột biến 47/47) — không gọi agent soát nữa, `SOÁT LẦN CUỐI: chat soát thay`
- [x] 10 báo cáo 7 mục · [x] 11 bài học + cổng — cuối tệp

## Kết quả kiểm — sau vòng sửa 4 (code ở 0f3bcf66 · đột biến 3e0ad16e)
- `node cong_cu/thu_TAMDUNGBH1.js` → 37 đạt · 0 hỏng · [C] Chromium (ngoài dòng tổng): 48/48 phép qua (thêm C6/C6b máy tính bảng 769 · 820 · 1024 px)
- `bash ban_mau_pos/chay_thu.sh` → TỔNG: 249 đạt · 0 hỏng (bản mẫu không đổi ở vòng 4)
- `python3 viec/TAM-DUNG-BH-1/dot_bien.py` → ĐỐI CHỨNG XANH · TỔNG 47 đột biến · BẮT 47 · SỐNG 0 · HỎNG 0 · LẠC 0
- `--cay-goc 256d64ae` (cây trước vòng 4, bài HEAD) → thoát 1: C6 ✗ ×4 (tràn 156 / 105 px, tên quán co còn 2 / 53 px); A11, A12 xanh (code đúng,
  thiếu ca — khoá bằng đột biến). `--cay-goc b2fb2e33` → thu_TAMDUNGBH1 1 đạt · 5 hỏng, thu_td 6 đạt · 19 hỏng (bang_chung_do.txt "VÒNG SỬA 4")
- Đột biến riêng của người soát vòng 3 (`db_soat3.py`, chạy lại sau vá): S1 · S2 · S3 · S6 · S7 · S9 · S10 BẮT; S4 · S5 SỐNG (tiếng kêu — có từ trước,
  Phát hiện); S8 tương đương hành vi
- `npm test -- --day-du` (chạy trên 3e0ad16e) → ✓ dist đã commit KHỚP với src hiện tại · ĐẾM: PASS 211 · FAIL 0 · CẢNH BÁO 1 (có sẵn: packages.js:196)
- `node tu_chay/cong.js chay` → cuối tệp

## Kết quả kiểm — sau sửa vòng 2 (code ở 83f9b6d8 · đột biến fc5074be)
- `node cong_cu/thu_TAMDUNGBH1.js` → 35 đạt · 0 hỏng · [C] Chromium (ngoài dòng tổng): 30/30 phép qua
- `bash ban_mau_pos/chay_thu.sh` → TỔNG: 249 đạt · 0 hỏng (bản mẫu không đổi ở vòng 2)
- `python3 viec/TAM-DUNG-BH-1/dot_bien.py` → ĐỐI CHỨNG XANH · TỔNG 44 đột biến · BẮT 44 · SỐNG 0 · HỎNG 0 · LẠC 0
- `npm test -- --day-du` (chạy trên fc5074be) → `✓ dist đã commit KHỚP với src hiện tại` · ĐẾM: PASS 211 · FAIL 0 · CẢNH BÁO 1 (có sẵn: `packages.js:196`)
- `node tu_chay/cong.js chay` → chạy ở bước 11.4, sau lần soát cuối (ghi ở cuối tệp)

## Kết quả kiểm — lượt 2 (HEAD 2215187b)
- `node cong_cu/thu_TAMDUNGBH1.js` → 28 đạt · 0 hỏng · [C] Chromium (ngoài dòng tổng): 30/30 phép qua
- `bash ban_mau_pos/chay_thu.sh` → TỔNG: 249 đạt · 0 hỏng (thu_td 25 đạt; trước việc 224)
- `python3 viec/TAM-DUNG-BH-1/dot_bien.py` → ĐỐI CHỨNG XANH · TỔNG 37 đột biến · BẮT 37 · SỐNG 0 · HỎNG 0 · LẠC 0
  (lần chạy đủ: 36 BẮT + 1 HỎNG — VS-TDBH1-O-BAM neo dòng CSS vừa thêm `position: relative`; neo lại, chạy riêng → BẮT)
- Bài cũ đọc thanh trạm in / tramIn.js: thu_P17 108 đạt · thu_QUANTT1 148 đạt · thu_TBXEP1 91 đạt — 0 hỏng
- `npm test -- --day-du` trên 2215187b → ĐẾM: PASS 211 · FAIL 0 · CẢNH BÁO 1 (có sẵn: `packages.js:196`) — kết quả sau soát vòng 2: mục "Kết quả kiểm — sau sửa vòng 2"

## Kết quả kiểm (CŨ — lượt 1, HEAD 010bd917, sau sửa vòng 1)
- `node cong_cu/thu_TAMDUNGBH1.js` → 25 đạt · 0 hỏng · [C] Chromium (ngoài dòng tổng): 26/26 phép qua
- `bash ban_mau_pos/chay_thu.sh` → TỔNG: 244 đạt · 0 hỏng (thu_td 20 đạt)
- `python3 viec/TAM-DUNG-BH-1/dot_bien.py` → ĐỐI CHỨNG XANH · TỔNG 25 đột biến · BẮT 25 · SỐNG 0 · HỎNG 0 · LẠC 0
- `npm test -- --day-du` → PASS 211 · FAIL 0 (chạy trên ad621c78; sửa vòng 1 chỉ đổi bài thử + DAC_TA + hồ sơ, chưa chạy lại)
- `node tu_chay/cong.js chay` → CHƯA chạy (dừng hỏi trước bước 11)

## Chỗ vá → đột biến (viec/TAM-DUNG-BH-1/dot_bien.py — 47 đột biến, chạy được từng tên, có ĐỐI CHỨNG)
| Chỗ vá | Đột biến |
|---|---|
| NutTamDungApp.jsx — hỏi lại CHỈ khi Tạm dừng | BV-TDBH1-HOI · VS-TDBH1-HOI-CA-HAI · VS-TDBH1-IN-TIEP-DAO |
| NutTamDungApp.jsx — trạm chưa bật → không vẽ; trạm tắt vẫn vẽ | BV-TDBH1-BAT · VS-TDBH1-TRAM-TAT |
| NutTamDungApp.jsx — lỗi: báo chuẩn, không đổi giả, khoá khi gửi (cả In tiếp lẫn Tạm dừng) | BV-TDBH1-BAO-LOI · VS-TDBH1-DAT-GIA · BV-TDBH1-KHOA · BV-TDBH1-KHOA-TD |
| ThanhTramIn.jsx — mất mạng: giữ tóm tắt đã biết | VS-TDBH1-MAT-MANG-XOA |
| NutTamDungApp.jsx — bấm xong đọc lại máy chủ (hỏng thì nuốt, không báo lỗi giả), số đơn App chờ | BV-TDBH1-DOC-LAI · VS-TDBH1-DOC-LAI-NEM · VS-TDBH1-SO-CHO |
| ThanhTramIn.jsx + tramIn.js + NutTamDungApp.jsx — MỘT vòng hỏi, nút nghe tóm tắt chung (Q1) | BV-TDBH1-THANH-GHI · VS-TDBH1-VONG-RIENG · VS-TDBH1-NGHE-TRE |
| ThanhTramIn.jsx + tramIn.js — một NGUỒN (thanh cũng nghe), thôi nghe, gỡ Layout xoá tóm tắt (soát vòng 2) | BV-TDBH1-THANH-NGHE · VS-TDBH1-HAI-NGUON · BV-TDBH1-THOI-NGHE · BV-TDBH1-GO-XOA |
| NutTamDungApp.jsx + banHang.css — chấm số đơn chờ trên In tiếp, chỉ điện thoại (Q2) | BV-TDBH1-CHAM · VS-TDBH1-CHAM-0 · VS-TDBH1-CHAM-1 · VS-TDBH1-CHAM-MAY-TINH · BV-TDBH1-CHAM-DT · VS-TDBH1-CHAM-NHO-RA |
| ThanhTramIn.jsx — thanh thôi nghe khi gỡ; lần hỏi đang bay lúc gỡ không gán lại (soát vòng 3) | BV-TDBH1-THANH-THOI-NGHE · VS-TDBH1-GAN-SAU-GO |
| banHang.css — dạng gọn (ẩn chữ, hiện chấm) tới 1024 px: máy tính bảng không tràn (soát vòng 3) | VS-TDBH1-BANG-MOC |
| BanHangMoi.jsx — gắn trong hàng trên | BV-TDBH1-GAN · VS-TDBH1-GAN-SAI-CHO · VS-TDBH1-GAN-TRONG-CAI-DAT |
| NutTamDungApp.jsx + banHang.css — điện thoại / ô bấm / chữ máy tính | BV-TDBH1-AN-DT · VS-TDBH1-CAO · VS-TDBH1-O-BAM · VS-TDBH1-AN-CA-MAY-TINH |
| ban_mau_pos.html — hỏi lại, giữ đơn App, In tiếp, quầy giao, làm lại | BV-TD-BAN-MAU-HOI · VS-TD-BAN-MAU-HOI-IN-TIEP · BV-TD-BAN-MAU-GIU · BV-TD-BAN-MAU-IN-TIEP · VS-TD-BAN-MAU-QUAY-GIAO · BV-TD-BAN-MAU-LAM-LAI |
| ban_mau_pos.html — điện thoại: chữ gọn + chấm số (Q2) | BV-TD-BAN-MAU-CHAM · VS-TD-BAN-MAU-CHAM-0 · VS-TD-BAN-MAU-AN-MAY-TINH · BV-TD-BAN-MAU-AN-DT · BV-TD-BAN-MAU-NUT-GON |

## Thử tay (A5 — chủ quán, trên điện thoại / máy quầy, trạm in đã bật)
1. Bán hàng → hàng trên bấm "⏸ Tạm dừng in đơn App" (điện thoại: "⏸ Tạm dừng") → hiện câu hỏi → OK → thấy dải vàng + nút xanh "In tiếp".
2. Mở Trạm in → thấy "In tiếp đơn App" + "n đơn App chờ in" (tức đang tạm dừng).
3. Quay lại Bán hàng → bấm "In tiếp" (không có câu hỏi) → về nút "⏸ Tạm dừng…"; đơn App đang chờ ra giấy.
   Trên điện thoại (lượt 2): lúc đang tạm dừng mà có đơn App chờ, nút xanh "In tiếp" có chấm đỏ ghi số đơn chờ; máy tính không có chấm (đã có chữ).
   Trên máy tính bảng / iPad (màn ≤ 1024 px, vòng 4): giống điện thoại — nút gọn "⏸ Tạm dừng", "In tiếp" có chấm số; hàng trên vẫn một hàng,
   tên quán không bị che, kể cả khi đang có viên thông báo "Đơn App … chờ nhận".

## Soát độc lập — vòng 1 (agent general-purpose, chép nguyên văn)
```
KHÔNG ĐẠT

Tóm tắt: nút chạy đúng với mọi ca thử đang có. Cả hai bài thử đều xanh (thu_TAMDUNGBH1 24 đạt + [C] Chromium 26/26; thu_td 20 đạt). `--day-du` ra PASS 211 · FAIL 0, nghĩa là dist khớp src. Vẫn không đạt vì ba lẽ: hồ sơ thiếu 2 phần mà nghiệm thu đòi (A4 chưa ghi kết quả cổng, A5 chưa ghi thao tác thử tay); một số đếm sai ở 4 chỗ; bài thử để lọt một đột biến (tôi tự dựng). Ngoài ra có hai chỗ máy tự quyết thiết kế, cần chủ quán xác nhận.

LỖI TÌM ĐƯỢC:
- ban_mau_pos/DAC_TA.md:131 · viec/TAM-DUNG-BH-1/bang_chung_do.txt:39 · trang_thai.md:14 · trang_thai.md:35 — cả 4 chỗ ghi tổng bản mẫu là "243 đạt". Chạy `bash ban_mau_pos/chay_thu.sh` thật ra **TỔNG: 244 đạt · 0 hỏng** (224 cũ + thu_td 20). Số 243 là từ lúc thu_td còn 19 phép, trước khi thêm ca T10; thêm ca mà không cập nhật lại mọi số. DAC_TA §7 là dòng "phải: TỔNG: …", tức chuẩn đối chiếu sau này → sai từ hôm nay. — K1 + K4 (bổ sung 11.11: "sau mỗi vòng sửa cập nhật lại MỌI số").
- cong_cu/thu_TAMDUNGBH1.js:179–181 (B2) — phép "nút nằm TRONG hàng trên" chỉ so vị trí chuỗi: `<NutTamDungApp` nằm giữa `className="bh-hang-quan"` và `{loi &&`. Tôi dựng đột biến R1: dời `<NutTamDungApp />` vào trong khối `{moCaiDat && (<div className="bh-cai-dat">…` (BanHangMoi.jsx:600–609). Khi đó nút chỉ hiện lúc mở "Kiểu màn", vậy mà kết quả là **SỐNG — bài xanh trọn**. Cách làm: chép cây ra thư mục tạm bằng hàm `ban_sao`/`chay` của dot_bien.py; script ở /tmp/claude-0/s/184996252144/scratchpad/dot_bien_rieng.py. Cách vá: B2 kiểm `<NutTamDungApp />` đứng trước `{moCaiDat &&`, hoặc là con trực tiếp ngay sau `bh-ten-quan`. — K3.
- viec/TAM-DUNG-BH-1/trang_thai.md — không ghi kết quả `npm test`, `--day-du`, `node tu_chay/cong.js chay`; dòng 15 còn "[ ] 6 kiểm". Phiếu A4 đòi các lệnh này ĐẠT, LUAT §6.3 đòi ghi vào trang_thai.md. — K6.
- viec/TAM-DUNG-BH-1/trang_thai.md — thiếu 1–3 thao tác thử tay A5, dù ke_hoach.md ("A5 | thử tay chủ quán — ghi 3 thao tác trong trang_thai.md") có hứa. `grep -i "thử tay\|A5"` → 0 dòng. — K6.

LỆCH CẦN CHỦ QUÁN XÁC NHẬN (máy tự chọn; CLAUDE.md §9: "Gặp chỗ chưa chốt thì dừng lại hỏi"):
- **A2 — có thêm một vòng hỏi máy chủ.** Phiếu ghi: "không thêm vòng hỏi máy chủ mới nếu Bán hàng đã có tóm tắt trạm — máy đọc và dùng đúng nguồn đang có". Thực tế màn Bán hàng ĐÃ có: Layout.jsx:247 gắn `<ThanhTramIn />` ở mọi màn, và ThanhTramIn.jsx:15/32 hỏi `inTramApi.tomTat()` mỗi 10 s. NutTamDungApp.jsx:16–21 thêm vòng thứ hai cùng nhịp. Kế hoạch lý giải bằng câu "Bán hàng không có tóm tắt riêng" và ghi Phát hiện thay vì hỏi. Điều đáng lưu ý: `GET /in/tom-tat` không chỉ đọc. Hàm `tomTat()` ở server/utils/hangDoiIn.js:336–339 chạy `donHang()` (4 câu UPDATE, dòng 132–141) và `themDonApp()` (thêm lệnh in đơn App, dòng 108–123) mỗi lần gọi. Vòng thứ hai vì thế nhân đôi số lần ghi lên Turso cho mỗi máy đang mở Bán hàng. Phát hiện trong trang_thai.md chỉ coi đây là "hai vòng hỏi", chưa nêu tác dụng phụ này.
- **A1/A3 — điện thoại ẩn chữ.** Bản mẫu (ban_mau_pos.html:196 `.dai-td{…flex-wrap:wrap}`, 491–493) không có luật cho điện thoại: ở mọi bề rộng đều hiện đủ "Đang tạm dừng in đơn App · n đơn chờ". Màn thật thì ở ≤ 768 px ẩn cả câu đó (NutTamDungApp.jsx:39 `bh-an-dt`); dải chỉ còn nút xanh "In tiếp" trên viền vàng 3 px. Như vậy hành vi trên điện thoại lệch bản vẽ. DAC_TA.md (dòng mới mục 4) lại ghi điều này là `[CHẮC]`, trong khi bản mẫu không thể hiện và thu_td.js không kiểm. Lý do kỹ thuật thì có thật: thu_GIAODIEN5.js:160 (D2c) khoá hàng trên không xuống dòng, và index.css:951 canh chuông theo hàng 46 px. Nhưng đây là quyết định thiết kế, phải hỏi chủ quán. Theo tôi đây là lệch so với phiếu, cần hỏi chủ quán chứ không phải lỗi mã. Đề xuất để chủ quán chỉ việc xác nhận: giữ cách ẩn chữ, đồng thời thêm luật điện thoại vào bản mẫu kèm phép trong thu_td.js; hoặc hiện bản gọn "⏸ n chờ" bên cạnh "In tiếp".

NGHI NGỜ:
- Chú thích NutTamDungApp.jsx:3–4 và DAC_TA viết "số đơn chờ đọc ở dải vàng trạm in đầu trang". Câu này chỉ đúng có điều kiện:
  - tramIn.js:21–27: khi có lệnh lỗi hay máy bị chặn, nhánh đỏ bỏ hẳn phần đơn App.
  - ThongBao.jsx:99–110 (DaiTren): chỉ hiện thanh nặng nhất. "Mất kết nối" (nặng 4) và Ahamove đỏ (nặng 3) che dải vàng trạm in (nặng 2).
  - Hệ quả: trên điện thoại có lúc không thấy số đơn chờ ở đâu cả. (K1)
- Đột biến R2 `if (!tt?.bat || !tt.tram_song) return null;` → SỐNG. Không ca nào khoá luồng hợp lệ "trạm đã cài nhưng máy trạm đang tắt" → nút vẫn phải hiện (Trạm in hiện nút theo `tt.bat`, TramIn/index.jsx:107–119). (K5: thiếu ca "phải KHÔNG bị chặn")
- Đua dữ liệu ở `themDonApp` (hangDoiIn.js:116–121 + `themMot`:50–53). Hai lần gọi chồng nhau có thể đẻ lệnh `lan=2 in_lai=1` cho cùng một đơn App, tức in trùng. Lỗi này có sẵn từ trước (nhiều máy cùng hỏi, trạm cũng gọi ở dòng 256). Vòng hỏi mới chạy cùng pha với ThanhTramIn trên cùng máy → thêm người gọi đồng thời. Chưa đo được, không kết luận.
- Bài [C] dựng trang không có `.main-content`. Trên điện thoại thật, index.css:738 (`.main-content button:not([class]) { min-height: 44px }`, trong khối @media ≤ 768 px từ dòng 693) áp vào nút "In tiếp" vốn không có class → nút cao 44 px chứ không phải 40 px như bài đo. Vẫn lọt trong hàng 46 px nên không hỏng, nhưng bài thử không đo đúng môi trường thật.
- Đột biến R4 (`{tt.so_app_cho} đơn chờ`, bỏ `|| 0`) → SỐNG. Vô hại vì máy chủ luôn gửi số qua `so()` (hangDoiIn.js:342).

K3 (giá trị bài thử): thu_TAMDUNGBH1.js dựng NutTamDungApp.jsx THẬT bằng esbuild, có máy chủ giả giữ cờ. Bài kiểm hành vi, không dò marker → marker suông không làm nó xanh. Trên gốc ĐỎ (bang_chung_do.txt: 1 đạt · 5 hỏng, phần A dừng ở A0 vì chưa có tệp). 23/23 đột biến của máy bị BẮT. Tôi chạy thêm 5 đột biến riêng: R1 SỐNG, R2 SỐNG, R4 SỐNG, R3 và R5 BẮT. thu_td.js bấm bằng đúng chuỗi onclick, trên gốc 6 đạt · 14 hỏng.
K4: các đường cùng làm việc này — Trạm in (TramIn/index.jsx:116–119), ThanhTramIn, nút Nhận (Orders/donGop.js) — chỉ đọc cùng cờ, không cần sửa; ca A7 khoá việc đồng bộ. Đường song song chưa xử lý là số đếm 243, sót ở 4 chỗ như trên.
Đường tiền: không đụng. Máy chủ không đổi; POST /in/tam-dung-app ở server/routes/in.js:108–112 kiểm `typeof tam_dung === 'boolean'`.
P1: client/dist/index.html trỏ index-BvIH2KHR.js + index-Cx_LVhPb.css, đúng hai tệp có trong assets; dist và src đổi chung commit 0759e035; bundle có chuỗi mới. `node kiem_tra_truoc_khi_giao.js --day-du` → PASS 211 · FAIL 0 · CẢNH BÁO 1 (log chỉ còn phần đuôi nên tôi không đọc được cảnh báo đó là gì).
Đơn giản: NutTamDungApp.jsx 42 dòng, gọn, đặt đúng chỗ (pages/BanHang). Riêng phần bản mẫu, việc dời `donGiao` (ban_mau_pos.html:848–850 — đơn quầy giao bị giữ rồi gỡ ra) là vá hệ quả của việc `donGiao` gọi `donApp()`. Cách gọn hơn: truyền cờ `donApp(nguonApp)` thay vì push rồi filter lại.

NGHIỆM THU:    3/5 mục có đủ bằng chứng · mục thiếu:
- A1 có bằng chứng: thu_td.js T1–T10, chay_thu 244 · 0 hỏng (số không giảm), DAC_TA có dòng [CHẮC]. Còn số 243 sai và điện thoại lệch bản vẽ.
- A2 có bằng chứng phần chức năng: A4c/A6/A6b/A6c/A7/A7b, B3/B4/B5. Vế "không thêm vòng hỏi" thì LỆCH, chờ chủ quán.
- A3 có bằng chứng: A1/A1b + [C] 360/390 px — riêng [C] đếm ngoài dòng tổng và chỉ chạy được khi máy có Chromium.
- A4 THIẾU: không có kết quả `npm test` / `--day-du` / `cong.js chay` trong trang_thai.md.
- A5 THIẾU: chưa ghi thao tác thử tay.

CHƯA SOÁT ĐƯỢC:
- Không chạy được `npm run build` / `npx vite build` vào thư mục nháp (người gác chặn npx). P1 chỉ dựa vào `--day-du` FAIL 0 và việc so tên tệp.
- Chưa chạy `node tu_chay/cong.js chay`.
- Chưa chạy lại cả 23 đột biến của máy; chỉ chạy 5 đột biến riêng và đối chiếu bảng.
- Không đo được đua dữ liệu themDonApp trên Turso.
- Không thử được trên điện thoại thật: window.confirm trong PWA iOS, và chiều cao 44 px thật.
- Không đọc được dòng CẢNH BÁO 1 của --day-du.

BÀI HỌC:
- KHOÁ: phép "gắn trong hàng X" phải kiểm nút có hiện khi dựng màn mặc định, không so vị trí chuỗi (R1 sống). Mọi phép "ẩn khi …" cần một ca đối chứng "phải hiện" cho mỗi trạng thái hợp lệ còn lại (R2: trạm bật nhưng máy tắt).
- KHOÁ: cổng nên so dòng "phải: TỔNG: N" trong DAC_TA §7 với kết quả thật của chay_thu.sh, để số đếm sai như 243/244 không lọt.
- NGUYÊN TẮC (K1/K4): trước khi thêm một vòng hỏi một cửa GET, đọc thân hàm máy chủ xem cửa đó có GHI không (tomTat chạy donHang + themDonApp). "Hỏi thêm cho chắc" với cửa có tác dụng phụ là nhân đôi lần ghi và mở thêm chỗ đua.
- NGUYÊN TẮC (§9): khi Nghiệm thu đụng một bài cũ đang khoá (chữ dài vs hàng 46 px), dừng hỏi chủ quán kèm đề xuất, rồi sửa BẢN MẪU trước. Không ghi luật điện thoại vào DAC_TA dạng [CHẮC] khi bản mẫu không thể hiện luật đó.
```

## Sửa vòng 1 (010bd917 + commit hồ sơ này)
- Số bản mẫu 243 → 244 ở DAC_TA.md §7, bang_chung_do.txt, trang_thai.md (đã grep "243" cả thư mục việc + DAC_TA — hết).
- B2 siết: `<NutTamDungApp />` phải là con trực tiếp ngay sau `<b className="bh-ten-quan">` → đột biến R1 thành `VS-TDBH1-GAN-TRONG-CAI-DAT` — BẮT.
- Ca mới A2c (K5): trạm đã cài mà máy trạm tắt → nút vẫn hiện → đột biến R2 thành `VS-TDBH1-TRAM-TAT` — BẮT.
- Ghi kết quả kiểm + 3 thao tác thử tay A5 (ở trên). `cong.js chay` chưa chạy vì dừng hỏi.
- CHƯA làm (chờ câu hỏi): vòng hỏi thứ hai; luật điện thoại trong bản mẫu; chú thích NutTamDungApp.jsx:3–4 + dòng DAC_TA "số đơn chờ đọc ở dải vàng" (đúng CÓ ĐIỀU KIỆN — soát nêu: dải đỏ / mất kết nối che dải vàng) — sửa cùng lúc theo câu trả lời Q2.

## Soát độc lập — vòng 2 (agent general-purpose, HEAD c841c51e, chép nguyên văn)
KHÔNG ĐẠT (mọi lỗi đều NHẸ: không đụng tiền, điểm hay ví, không lộ thông tin, không ra ngoài Phạm vi)

Tóm tắt: code lượt 2 chạy đúng. Mình tự chạy lại cả bốn bộ kiểm và đều xanh:
- `node cong_cu/thu_TAMDUNGBH1.js`: 28 đạt · 0 hỏng, phần [C] Chromium 30/30.
- `bash ban_mau_pos/chay_thu.sh`: TỔNG 249 đạt · 0 hỏng.
- `dot_bien.py`: ĐỐI CHỨNG xanh, 37/37 BẮT.
- `node kiem_tra_truoc_khi_giao.js --day-du`: PASS 211 · FAIL 0 · CẢNH BÁO 1 (là `packages.js:196`, có từ trước, không thuộc việc này), có dòng "dist đã commit KHỚP với src hiện tại".

Vẫn chưa đạt vì hai lẽ:
- Hồ sơ lặp lại đúng lỗ vòng 1 đã nêu. Nghiệm thu A4 đòi `cong.js chay` ĐẠT, nhưng lệnh này chưa chạy. Kết quả `--day-du` của lượt 2 cũng không được ghi.
- Mình dựng 6 đột biến riêng, cả 6 đều SỐNG. Ngoài ra có một chỗ số "n đơn chờ" thật ra là số lệnh in, không phải số đơn.

LỖI TÌM ĐƯỢC:
1. viec/TAM-DUNG-BH-1/trang_thai.md:39 và :46 — [NHẸ] — K6/K1
   - Dòng 39 ghi "`npm test -- --day-du` → (điền dưới, mục "Kiểm lượt 2")", nhưng mục "Kiểm lượt 2" không có trong tệp (grep: 0 dòng).
   - Dòng 46 vẫn ghi "`node tu_chay/cong.js chay` → CHƯA chạy".
   - Phiếu A4 đòi `npm test`, `--day-du`, `cong.js chay` đều ĐẠT; LUAT §6.3 đòi ghi vào trang_thai.md. Vòng 1 đã nêu đúng lỗ này.
   - Mình chạy `--day-du` trên HEAD c841c51e ra PASS 211 · FAIL 0. Riêng `cong.js chay` thì mình không chạy.
2. client/src/pages/BanHang/NutTamDungApp.jsx:35 `{n > 0 && <i …bh-so-td>}` — [NHẸ] — K3 (ngưỡng phải có ca ngay trên và ngay dưới)
   - Đột biến R1 `n > 0` → `n > 1` SỐNG, bài xanh trọn.
   - Lý do: các ca chỉ dùng n = 0 (A4e), 5 (A4d) và 12 (C5), thiếu ca n = 1. Hậu quả nếu lỗi xảy ra: trên điện thoại, có 1 đơn chờ mà không có chấm nào.
   - Bản mẫu thì có ca này (thu_td.js:46, T11 với "1"), nhưng bài màn thật thiếu.
3. client/src/utils/tramIn.js:93 `return () => { nguoiNghe.delete(f); }` — [NHẸ] — K3
   - Đột biến R2 bỏ việc thôi nghe (`return () => {}`) SỐNG.
   - Hậu quả nếu lỗi xảy ra: mỗi lần mở lại màn Bán hàng thêm một người nghe không bao giờ gỡ, và setState chạy trên thành phần đã gỡ. Không ca nào khoá chỗ này.
4. NutTamDungApp.jsx:31 `disabled={ban}` trên nút "⏸ Tạm dừng" — [NHẸ] — K3/K4
   - Đột biến R3 bỏ `disabled` ở nút này SỐNG. A8 và BV-TDBH1-KHOA chỉ khoá nút "In tiếp" (dot_bien.py:38), nút song song không được khoá.
5. NutTamDungApp.jsx:24 `.then(ganTomTat, () => {})` — [NHẸ] — K3 (thiếu ca cho nhánh lỗi)
   - Đột biến R6 bỏ `() => {}` SỐNG.
   - Hậu quả nếu lỗi xảy ra: POST thành công nhưng lần đọc lại hỏng → lỗi ném vào catch → quầy thấy CẢ "Đã tạm dừng in đơn App" LẪN "Chưa làm được". Không ca nào thử "POST được, đọc lại hỏng".
   - R4 (`.then(setTt…)` chỉ đặt trạng thái riêng) và R5 (bỏ `await`) cũng SỐNG, nhưng hai cái này gần như vô hại.
6. Số "n đơn chờ" và chấm số thật ra là SỐ LỆNH IN của đơn App, không phải số đơn — [NHẸ; gốc có từ trước ở Trạm in, việc này đưa nó ra màn Bán hàng] — K1
   - server/utils/hangDoiIn.js:340–342: `so_app_cho = SUM(l.trang_thai='cho' AND l.nguon='app')` đếm trên bảng `pos_lenh_in`.
   - Cùng tệp, dòng 121–122: `themDonApp` thêm MỘT lệnh cho mỗi loại tờ đang bật, với `LOAI = ['bill','tem','pha_che']` (dòng 13). Vậy một đơn App với mặc định ra 3 lệnh, và quầy thấy "3 đơn chờ" kèm chấm "3".
   - Bản mẫu đếm theo đơn (`S.giuApp.length`, ban_mau_pos.html:494–496), nên màn thật lệch bản vẽ đã chốt.
   - DAC_TA.md:114 ghi `[CHẮC]` "chấm số đỏ = số đơn chờ". Tên ca A4c (thu_TAMDUNGBH1.js:150) ghi "(số đơn App chờ in, không phải mọi lệnh chờ)" — cả hai đều sai so với code máy chủ.
   - Sửa cần đổi máy chủ, mà phiếu cấm ("KHÔNG đổi máy chủ"). Vì vậy ít nhất phải ghi Phát hiện và hỏi chủ quán, đồng thời sửa câu `[CHẮC]` và tên ca cho đúng. Hiện trang_thai.md không nhắc chuyện này.
   - Trạm in cũng đang mắc y như vậy: TramIn/index.jsx:119 "n đơn App chờ in", tramIn.js:25.
7. viec/TAM-DUNG-BH-1/ke_hoach.md:25–27, :35, :47–49 — [NHẸ] — K1 (hồ sơ cũ)
   - Kế hoạch vẫn tả cách làm của lượt 1: nút tự hỏi mỗi 10 s, "ThanhTramIn NGOÀI Phạm vi", "số đơn chờ ở điện thoại đọc trên dải vàng trạm in". Không có dòng nào ghi lượt 2 đã đổi cách.
8. Chỗ phức tạp hơn cần thiết: client/src/components/ThanhTramIn.jsx:29–30 — [NHẸ] — đơn giản / đồng bộ
   - Thanh giữ trạng thái riêng (`setTt(r)`) VÀ phát vào tóm tắt chung (`ganTomTat(r)`), nên trong một tab có hai nguồn cho cùng một dữ liệu.
   - Hậu quả: bấm Tạm dừng ở Bán hàng → nút đổi ngay (NutTamDungApp.jsx:24 gán vào tóm tắt chung), nhưng dải vàng đầu trang chỉ đổi ở nhịp kế, chậm tới 10 s. Trong lúc đó hai chỗ trên cùng màn nói khác nhau.
   - Cách gọn hơn: thanh cũng chỉ NGHE, `useEffect(() => ngheTomTat(setTt), [])`, còn vòng hỏi chỉ `ganTomTat(r)`. Khi đó còn một nguồn và hai bên đổi cùng lúc. Tệp này đã trong Phạm vi.

NGHI NGỜ:
- Kết quả cũ có thể đè kết quả mới. Nếu một lần hỏi theo nhịp của thanh (ThanhTramIn.jsx:26) bắt đầu TRƯỚC khi POST xong mà về SAU lần đọc lại của nút (NutTamDungApp.jsx:24), thì `ganTomTat` gán trạng thái cũ và nút lật về trạng thái trước tới 10 s. Lượt 1 cũng có đua này với vòng hỏi riêng, nên không phải lỗi mới. Mình chưa dựng được ca tất định.
- `tomTatChung` (tramIn.js:89) là biến cấp module, không được xoá khi Layout gỡ (đăng xuất rồi đăng nhập lại trong cùng tab). Giá trị cũ chỉ sống tới lần hỏi đầu, ảnh hưởng nhỏ.
- Mốc điện thoại lệch nhau: bản mẫu dùng `max-width:760px` (ban_mau_pos.html:200), màn thật dùng khối ≤ 768 px. Chỉ khác ở bề rộng 761–768 px, không đáng kể.
- Bài [C] dựng trang không có `.main-content`, trong khi trên máy thật index.css:738 nâng nút "In tiếp" (không có class) lên 44 px. Vòng 1 đã nêu, vẫn lọt trong hàng 46 px.

Trả lời theo từng mục soát:
- K3:
  - Cả hai bài thử đỏ trên gốc b2fb2e33 và trên cây c5297fc5 (bang_chung_do.txt: A2b, A2d, A4d, C5; T11, T11b, T11c, T11d).
  - Bài màn thật dựng NutTamDungApp + ThanhTramIn + tramIn.js THẬT bằng esbuild (thu_TAMDUNGBH1.js:64–70) và kiểm hành vi, không dò dấu nên dấu suông không làm nó xanh được. Riêng phần [B] (B1–B5) có dò chuỗi nguồn.
  - 37 đột biến đều bị bắt. Lỗ còn lại là các mục 2–5 ở trên.
- K4: `grep -rn "inTramApi.tomTat\|tomTat()" client/src` ra 4 chỗ gọi:
  - ThanhTramIn.jsx:26: nguồn duy nhất, vòng 10 s.
  - NutTamDungApp.jsx:24: đọc lại một lần sau khi bấm.
  - InvoicePrint.jsx:205: hỏi một lần khi mở hộp in, không phải vòng.
  - Orders.jsx:105: vòng 60 s, ngoài Phạm vi, đã ghi Phát hiện.
  - Còn `so_app_cho` được đọc ở 3 chỗ (tramIn.js:25, TramIn/index.jsx:119, NutTamDungApp.jsx:28), cả ba cùng hiểu nhầm ở mục 6.
- K5: các luồng hợp lệ qua điều kiện mới (`!tt?.bat`, `n > 0`) đều có ca, không luồng nào bị chặn oan:
  - Trạm chưa bật (A1).
  - Chưa tải được tóm tắt (A1b).
  - Trạm đã cài mà máy trạm tắt (A2c).
  - Đang in (A2).
  - Đang tạm dừng với 0 hoặc n đơn (A4e, A4c).
  - Mất mạng (A6d).
  - POST lỗi (A6, A6c).
  - Trạm in đổi cờ (A7, A7b).
  - Sang màn khi thanh đã có dữ liệu (A2d).
  - Quyền: máy chủ chỉ `authenticate` cho cả `GET /tom-tat` (server/routes/in.js:77) lẫn `POST /tam-dung-app` (:108), nên ai bán hàng cũng bấm được (B4b).
- Đường tiền: `git diff bbd7d6fb^ HEAD --stat` không có tệp nào trong server/. Không có trường tiền nào.
- P1:
  - Commit 28f0199e đổi src và dist cùng lúc; các commit sau chỉ đụng viec/.
  - client/dist/index.html trỏ tới index-CKP6bNJy.js và index-Bgp3ME_0.css, cả hai đều chứa `bh-so-td`.
  - `--day-du` dòng 38: "dist đã commit KHỚP với src hiện tại".

NGHIỆM THU:    4/5 mục có bằng chứng · mục thiếu: A4
- A1: CÓ.
  - thu_td.js có các ca T1–T11d (25 ca).
  - chay_thu 249/0, mình chạy lại; số phép tăng từ 224.
  - DAC_TA.md:109–115 có dòng `[CHẮC]`. Riêng câu "số đơn chờ" sai, xem mục 6.
- A2: CÓ.
  - Các ca A2b (một vòng hỏi), A2d, A4c, A6–A6d, A7/A7b, B3–B5.
  - ThanhTramIn.jsx:30 gán `ganTomTat(r)`.
- A3: CÓ. Ca A1/A1b, cộng [C] C1–C3/C5 ở 360/390 px và C4 ở 1280 px: 30/30 khi mình chạy.
- A4: THIẾU.
  - Đã có: bài thử đỏ trên gốc, đột biến 37/37, dist đã build.
  - Còn thiếu: chưa ghi `--day-du` của lượt 2 (trang_thai.md:39 trỏ tới một mục không có), và `cong.js chay` CHƯA chạy (trang_thai.md:46).
- A5: CÓ. Ba thao tác thử tay ở mục "Thử tay" của trang_thai.md, kèm ghi chú điện thoại cho lượt 2.

CHƯA SOÁT ĐƯỢC:
- Không chạy `node tu_chay/cong.js chay`.
- Không tự build client vào bản sao. P1 chỉ dựa vào phép so băm của `--day-du` và việc so tên tệp.
- Không dựng được ca tất định cho đua thanh với nút (phần NGHI NGỜ).
- Không thử trên điện thoại thật (window.confirm trong PWA iOS, chiều cao 44 px thật).
- Không đo trên dữ liệu thật xem một đơn App ra mấy lệnh khi Cài đặt in tắt bớt loại tờ. Mục 6 suy từ code hangDoiIn.js:13, 108–123, 336–342.
- Không chạy `npm test` riêng: `--day-du` đã bao gồm phần đó.
- Đột biến riêng của mình (R1–R6): script ở /tmp/claude-0/s/184996252144/scratchpad/db_soat2.py, dùng lại `ban_sao` và `chay` của dot_bien.py, không đụng cây thật.

BÀI HỌC:
- KHOÁ: cổng hoặc người gác nên đối chiếu mục ghi kết quả trong trang_thai.md. Gặp chỗ "→ (điền dưới, …)" mà mục đó không có, hoặc "`cong.js chay` → CHƯA chạy" lúc báo xong, thì ĐỎ. Lỗ này lặp lại hai vòng liên tiếp.
- KHOÁ (K3): mỗi `disabled={ban}` hay khoá tương tự trên N nút phải có N ca, không chỉ một (R3). Mỗi `.then(f, () => {})` nuốt lỗi có chủ ý phải có ca cho nhánh lỗi (R6). Hàm nghe/thôi nghe phải có ca "gỡ thành phần rồi phát → người nghe cũ không được gọi" (R2).
- NGUYÊN TẮC (K1): trước khi đặt chữ "n đơn …" cho một con số từ máy chủ, đọc câu SQL sinh ra nó: đếm theo bảng nào, theo đơn hay theo lệnh. Chép chữ của màn cũ ("cùng chữ Trạm in") là chép luôn cái hiểu sai của nó (K4: "chép cổng có sẵn thì chép luôn lỗ của nó").
- NGUYÊN TẮC (đơn giản): khi gom về một nguồn dùng chung, người PHÁT cũng phải đọc từ nguồn đó. Đừng để nó giữ thêm một bản trạng thái riêng, vì hai bản sẽ lệch nhau ngay lúc có người ghi từ ngoài vòng hỏi.

## Sửa vòng 2 (a864d32a bài thử · 83f9b6d8 code + dist · fc5074be đột biến · commit hồ sơ này)
- Lỗi 1 (kết quả kiểm / cổng chưa ghi): ghi `--day-du` thật vào "Kết quả kiểm" (bỏ dòng trỏ tới mục không có); `cong.js chay` chạy ở bước 11.4 SAU soát cuối — ghi ở đó.
- Lỗi 2 (ngưỡng chấm): ca A4g (1 → chấm "1") + đột biến VS-TDBH1-CHAM-1 (= R1) — BẮT.
- Lỗi 3 (thôi nghe): ca A9 (dỡ nút rồi gán → nút đã dỡ không nhận) — React giả nay giữ hàm dọn dẹp của effect; đột biến BV-TDBH1-THOI-NGHE (= R2) — BẮT.
- Lỗi 4 (khoá nút Tạm dừng): ca A8c + đột biến BV-TDBH1-KHOA-TD (= R3) — BẮT.
- Lỗi 5 (đọc lại hỏng): ca A6e (POST được, đọc lại hỏng → chỉ "Đã in tiếp đơn App") + A6f (nhịp kế đưa về đúng) + đột biến VS-TDBH1-DOC-LAI-NEM (= R6) — BẮT.
  R5 (bỏ `await` ở lần đọc lại) vẫn SỐNG: chỉ làm nút mở khoá sớm hơn lúc đọc lại đang chạy — người soát ghi "gần như vô hại"; không thêm ca.
  R4 (đọc lại chỉ đặt trạng thái riêng của nút) nay BẮT ở A4f.
- Lỗi 6 (số "n đơn chờ" là số LỆNH in): đúng — đã đọc `server/utils/hangDoiIn.js:13` (LOAI bill · tem · pha_che), `:121–122` (một lệnh cho mỗi loại tờ
  bật), `:340–342` (`so_app_cho = SUM(... l.nguon = 'app')` trên `pos_lenh_in`). Sửa cần đổi máy chủ — phiếu cấm → **Q3** dưới. Trong Phạm vi: tên ca
  A4c nay nói đúng ("số = so_app_cho của tóm tắt … máy chủ đếm LỆNH in"). Câu `[CHẮC]` ở DAC_TA ("chấm số đỏ = số đơn chờ") GIỮ — đó là bản vẽ chủ quán
  chốt (bản mẫu đếm theo đơn); màn thật lệch bản vẽ cho tới khi có câu trả lời Q3.
- Lỗi 7 (kế hoạch cũ): ke_hoach.md thêm đầu tệp lời ghi "Phần 1–2 là lượt 1" + mục "Lượt 2" cuối tệp.
- Lỗi 8 (hai nguồn): thanh trạm in nay vẽ từ CHÍNH tóm tắt chung (`useEffect(() => ngheTomTat(setTt), [])`, vòng hỏi chỉ `ganTomTat(r)`) → bấm ở Bán
  hàng thì dải đầu trang đổi cùng lúc: ca A4f (đỏ trên c841c51e) + đột biến BV-TDBH1-THANH-NGHE, VS-TDBH1-HAI-NGUON (đưa đúng lỗi cũ trở lại) — BẮT.
- NGHI NGỜ "tóm tắt cũ sống qua đăng xuất": gỡ Layout → `ganTomTat(null)` trong dọn dẹp của thanh; ca A10 (đỏ trên c841c51e) + đột biến BV-TDBH1-GO-XOA — BẮT.
- NGHI NGỜ "kết quả cũ đè kết quả mới" (lần hỏi theo nhịp bắt đầu trước POST, về sau lần đọc lại): không sửa — có sẵn từ lượt 1 và ở mọi màn đọc tóm tắt;
  tự lành ở nhịp kế (≤ 10 s). Ghi CHƯA KIỂM.
- Chạy lại 6 đột biến riêng của người soát (`db_soat2.py`): R1 · R2 · R3 · R4 · R6 BẮT, R5 SỐNG (như trên).

## Soát độc lập — vòng 3 (agent general-purpose, HEAD 256d64ae, chép nguyên văn)
KHÔNG ĐẠT (mọi lỗi đều NHẸ: không đụng tiền, điểm hay ví, không lộ thông tin, không ra ngoài Phạm vi, không chạm file Cấm. Theo LUAT §6.5 máy tự làm vòng sửa 4, không cần hỏi chủ quán.)

Tóm tắt: các lỗi vòng 2 đã sửa thật. Mình chạy lại và đều xanh:
- `thu_TAMDUNGBH1` 35 đạt · 0 hỏng, phần [C] 30/30.
- `chay_thu.sh` TỔNG 249 đạt · 0 hỏng.
- `dot_bien.py` 44/44 BẮT, có ĐỐI CHỨNG.
- `--day-du` PASS 211 · FAIL 0 · CẢNH BÁO 1, có dòng "dist đã commit KHỚP với src hiện tại".
- `--cay-goc c841c51e`: đỏ đúng ở A4f và A10.
- 6 đột biến R1–R6 của người soát vòng 2: R5 vẫn SỐNG như hồ sơ ghi, 5 cái còn lại BẮT.
- Các bài cũ đọc thanh trạm in: thu_P17 108 · thu_QUANTT1 148 · thu_TBXEP1 91 · thu_TRAMINTEM1 70, tất cả 0 hỏng.

Lỗi MỚI tìm được có hai loại: một chỗ hàng trên bị tràn khi màn rộng cỡ máy tính bảng (đo bằng Chromium, có số liệu), và hai đột biến của mình SỐNG.

LỖI TÌM ĐƯỢC:

1. client/src/pages/BanHang/banHang.css:35–37, 121–129 cùng NutTamDungApp.jsx:34 — hàng trên TRÀN NGANG ở bề rộng 769–~950 px, tức máy tính bảng có thanh menu trái 240 px (index.css:108, 170). Lỗi lộ ra khi đang tạm dừng VÀ có viên thông báo, ví dụ "Đơn App #… chờ nhận". Đây là lúc rất hay gặp: đã tạm dừng thì đơn App cứ nằm chờ.
   - Lý do: ở > 768 px dải hiện đủ chữ "Đang tạm dừng in đơn App · 12 đơn chờ" + nút In tiếp, mà khi có viên thì tên quán bị đặt `flex: 0 0 auto` (index.css:936), không co lại được.
   - Số đo: dựng hàng giống bài [C] nhưng bọc trong `.app-layout > .sidebar + .main-content > .bh` với CSS thật, có `data-co-vien`. Kết quả tràn (hTran = tràn trang): 769 px → 156 px · 800 → 125 · 820 (iPad Air dọc) → 105 · 900 → 25 · từ 1024 trở lên → 0.
   - Đối chứng: cùng hàng đó nhưng KHÔNG có nút của việc này thì tràn 0 ở mọi bề rộng. Vậy lỗi do việc này đưa vào.
   - Không có viên mà màn 769 px: chữ "Tứ Quý Đường" co còn 2 px, tức biến mất.
   - Bài [C] chỉ đo 360 / 390 px (luật điện thoại) và 1280 px (chỉ soát chữ, không soát tràn), nên lọt.
   - Script đo: /tmp/claude-0/s/184996252144/scratchpad/do3/do_rong.js
   - Cách vá gọn, đều trong Phạm vi: khi hàng có viên thì dùng dạng gọn. Cụ thể `.bh-hang-quan[data-co-vien] .bh-tam-dung .bh-an-dt{display:none}` và hiện `.bh-so-td`, hoặc nới mốc dạng gọn của riêng `.bh-tam-dung` lên ≤ 1024 px. Kèm thêm ca [C] ở 769 / 820 px có thanh menu và viên. Bản mẫu không vẽ màn máy tính bảng có thanh menu (chỉ có mốc 760 px), nên đây là mở rộng luật điện thoại đã duyệt ở Q2 chứ không phải thiết kế mới. Nếu máy thấy đó là đổi bản vẽ thì ghi Phát hiện.
   - Khuôn: K5/K3 (bài đo chưa phủ luồng hợp lệ "máy tính bảng + viên"). NHẸ.

2. client/src/components/ThanhTramIn.jsx:23 `useEffect(() => ngheTomTat(setTt), [])` — đột biến S1 `useEffect(() => { ngheTomTat(setTt); }, [])` (thanh không trả hàm thôi nghe) SỐNG.
   - Đây là đường song song của lỗi 3 vòng 2. A9 chỉ khoá chỗ gọi ở NutTamDungApp; còn BV-TDBH1-THOI-NGHE đột biến tramIn.js nên A9 bắt nhờ nút, chứ không phải nhờ thanh.
   - Chỗ gọi mới ở thanh (thêm ở vòng 2) không có ca nào khoá. Hậu quả nếu lỗi xảy ra: mỗi lần đăng xuất / đăng nhập lại để sót một người nghe.
   - Khuôn: K4 ("gom về hàm chung thì mỗi CHỖ GỌI là chỗ vá riêng") + K3. NHẸ.
   - Cách vá: ca "goThanh() rồi ganTomTat(x) → xemThanh() không đổi", kèm đột biến tương ứng.

3. ThanhTramIn.jsx:29–31 — thứ tự `if (tat) return;` đứng TRƯỚC `ganTomTat(r)` chưa được khoá. Đột biến S3 (gán trước rồi mới kiểm `tat`) SỐNG.
   - A10 chỉ thử trường hợp gỡ thanh khi không còn lần hỏi nào đang chạy.
   - Ca thật: đăng xuất đúng lúc một lần hỏi đang bay. Lần hỏi đó về sau phần dọn dẹp và gán lại tóm tắt cũ, phá đúng điều A10 hứa.
   - Code hiện tại đúng; chỉ thiếu ca: treo `tomTat`, gỡ thanh, rồi nhả.
   - Khuôn: K3. NHẸ.

4. Chú thích và tên ca còn gọi con số này là "đơn" sau khi hồ sơ đã xác nhận nó là số LỆNH in (Q3). Vòng 2 chỉ sửa tên ca A4c. Còn sót:
   - NutTamDungApp.jsx:4 "chấm số đơn chờ"
   - banHang.css:37 "chấm số đơn chờ"
   - banHang.css:128 "mang chấm số đơn chờ"
   - thu_TAMDUNGBH1.js:159 A4d "chấm số đơn App chờ"
   - :161 A4e "0 đơn chờ"
   Chữ HIỆN trên màn ("n đơn chờ") là bản vẽ đã chốt nên giữ được; nhưng chú thích là một khẳng định về code (K1, TU-CHAY-6). Khuôn: K1/K4 ("phủ định một câu thì grep CẢ FILE tìm câu cùng nghĩa"). NHẸ.

5. viec/TAM-DUNG-BH-1/trang_thai.md:21–31 — mục "Tiến độ" dừng ở "lượt 2 · đột biến 37/37". Không có dòng nào cho soát vòng 2, sửa vòng 2 (44 đột biến) hay soát vòng 3. Kết quả có ghi đúng ở :33–38, chỉ bảng tiến độ là lệch. Khuôn: K1 (hồ sơ). NHẸ.

NGHI NGỜ:
- Cùng loại với lỗi 8 vòng 2 nhưng nằm ở màn Trạm in (ngoài Phạm vi). TramIn/index.jsx:32 và :41 giữ tóm tắt riêng (`setTt(r.tom_tat)`); bấm Tạm dừng ở đó (:117–118, `lam` gọi `tai()`) thì nội dung màn đổi ngay, còn dải trạm in đầu trang trên CÙNG màn ấy chậm tới 10 s. Phát hiện ở trang_thai.md:299–300 chỉ nói "hỏi song song", chưa nói hai chỗ trên một màn lệch nhau. Đề xuất thêm một câu vào Phát hiện: việc sau cho `tai()` gọi thêm `ganTomTat(r.tom_tat)`.
- Nút đọc lại tóm tắt thành công (NutTamDungApp.jsx:24) nhưng không xoá cờ `datMang('loi_hoi', true)` do thanh đặt. Vừa có mạng lại mà dải "mất kết nối" (nặng 4) vẫn che dải trạm in thêm ≤ 10 s. Vô hại, tự lành.
- Kiểm hành vi tiếng kêu "máy in lỗi" (ThanhTramIn.jsx:32–34): đột biến S4 (bỏ tiếng kêu) và S5 (bỏ `loiTruoc.current = soLoi`, kêu mỗi nhịp) đều SỐNG. Chỗ hở này có từ trước: thu_P17 chỉ thử hàm thuần `canKeu` / `soBao`, bài TAMDUNGBH1 thay `keuViec` bằng hàm rỗng. Đọc code thì hành vi không đổi: trước và sau đều tính từ `r` của chính lần hỏi. Lần đọc lại của nút không kêu, nhịp kế mới kêu (chậm ≤ 10 s, không kêu sai). Nên ghi Phát hiện, không phải lỗi của việc này.
- R5 (bỏ `await` ở lần đọc lại) vẫn SỐNG. Mình đồng ý là gần như vô hại.

Trả lời theo từng mục soát:

- K3:
  - Bài thử dựng thành phần THẬT bằng esbuild (thu_TAMDUNGBH1.js:64–70) và kiểm hành vi, nên dấu suông không làm xanh được. Riêng [B] là dò chuỗi.
  - Đỏ trên c841c51e đúng ở A4f và A10, khớp bang_chung_do.txt. Hồ sơ ghi đỏ trên gốc b2fb2e33 (A0, B1–B5); mình không chạy lại gốc này.
  - Mình dựng thêm 10 đột biến (/tmp/claude-0/s/184996252144/scratchpad/db_soat3.py):
    - BẮT 5: S2 nút không thôi nghe, S6 không mở khoá, S7 gửi đảo, S9 chữ dùng so_cho, S10 coi là tạm dừng theo số.
    - SỐNG 5:
      - S1, S3: lỗi 2 và 3 ở trên.
      - S4, S5: hở từ trước (xem NGHI NGỜ).
      - S8 (`ganTomTat({})`): tương đương hành vi, không tính.
- K4:
  - `grep ngheTomTat|ganTomTat` ra 2 chỗ nghe (ThanhTramIn:23, NutTamDungApp:15) và 3 chỗ gán (ThanhTramIn:31, :39 và NutTamDungApp:24). Chỗ nghe ở thanh chưa có ca (lỗi 2).
  - `grep inTramApi.tomTat|tom_tat` ra thêm Orders.jsx:105 (đã ghi Phát hiện), InvoicePrint.jsx:205 (gọi một lần) và TramIn/index.jsx:41 (NGHI NGỜ 1).
  - `grep "đơn chờ"`: 4 chỗ sót (lỗi 4).
- K5, các luồng qua điều kiện mới:
  - Thanh vẽ từ tóm tắt chung:
    - Thanh đỏ/vàng chỉ bị xoá khi Layout gỡ (Layout.jsx:247 gắn vô điều kiện, App.jsx:80–84).
    - Đọc lại hỏng thì giữ giá trị cũ (A6e/A6f).
    - Mất mạng thì giữ giá trị và dải mất kết nối vẫn đặt / xoá đúng (ThanhTramIn.jsx:30, 35, 39).
    - Tiếng kêu không kêu sai, chỉ có thể chậm ≤ 10 s.
  - Nút ẩn khi `!tt?.bat`: có ca A1, A1b, A2c.
  - Ngưỡng chấm số: ca 0 / 1 / 5.
  - Luồng hợp lệ CHƯA phủ: máy tính bảng 769–950 px khi có viên (lỗi 1).
- K1: các số dòng trích của máy chủ trong hồ sơ đều đúng: hangDoiIn.js:13, :121, :336–342 và routes/in.js:76–79. Sai là phần chú thích (lỗi 4) và mục Tiến độ (lỗi 5).
- Đường tiền (P3/P4): không đụng. `git diff --stat bbd7d6fb^ HEAD -- server` rỗng. Mọi tệp đổi đều nằm trong Phạm vi.
- P1: src và dist đổi chung commit 83f9b6d8. index.html trỏ index-s6m6vYM3.js, bundle có ThanhTramIn mới (`xb(o)` nghe, `tm(p)` gán). `--day-du` báo "dist đã commit KHỚP với src hiện tại".
- Q3 (đếm lệnh in thay vì đếm đơn):
  - Cách ghi ĐÚNG và ĐỦ. Câu SQL đếm (hangDoiIn.js:341) tính SUM trên `pos_lenh_in`, và mỗi loại tờ đang bật là một lệnh (:121, LOAI ở :13, mặc định bật cả 3), nên 1 đơn hiện thành "3 đơn chờ".
  - Q3 nói rõ lỗi có từ trước, nêu chỗ sửa (một dòng ở :340–341) và đề xuất sẵn để chủ quán chỉ cần trả lời "ok Q3 việc riêng". Lời lẽ dễ hiểu, đúng LUAT §8.1.
  - `## Câu hỏi` không chặn cổng: tu_chay không đọc mục này.
  - Góp ý nhỏ: nên thêm một câu rằng chấm số trên điện thoại là chỗ MỚI hiện con số này (không chỉ chép từ Trạm in).

NGHIỆM THU:    5/5 mục có bằng chứng · mục thiếu: không có
- A1: CÓ. thu_td.js 25 ca, chay_thu 249/0 (tăng từ 224), DAC_TA.md:109–115 có dòng [CHẮC].
- A2: CÓ. Có các ca A2b, A2d, A4c, A4f, A6–A6f, A7/A7b, B3–B5; một nguồn tóm tắt (ThanhTramIn.jsx:23, 31).
- A3: CÓ cho điện thoại 390 px: phần [C] 360/390 px chạy 30/30, kèm ca A1/A1b/A2c. Ngoài chữ phiếu thì hở dải máy tính bảng (lỗi 1).
- A4: CÓ.
  - Bài thử đỏ: c841c51e mình chạy lại; b2fb2e33 theo hồ sơ.
  - Đột biến 44/44, dist đã build.
  - `--day-du` đã ghi ở trang_thai.md:37; mình chạy lại ra PASS 211 · FAIL 0.
  - `cong.js chay` hồ sơ ghi rõ chạy ở bước 11.4 (:38), theo dặn thì không tính là thiếu.
- A5: CÓ. trang_thai.md:71–75 ghi ba thao tác thử tay, kèm ghi chú cho điện thoại.

CHƯA SOÁT ĐƯỢC:
- Không chạy `node tu_chay/cong.js chay` (để bước 11.4).
- Không tự build client vào thư mục nháp; P1 dựa vào phép so băm của `--day-du` và việc so tên tệp.
- Phép đo máy tính bảng dùng hàng dựng tay (đúng lớp CSS, thanh menu giả 240 px), font của Chromium trong máy ảo, chưa thử trên iPad thật. Độ tràn 100+ px thì đủ lớn để không phải do font.
- Chưa dựng ca tất định cho đua "lần hỏi theo nhịp về sau lần đọc lại" (có từ lượt 1, tự lành ≤ 10 s).
- Không thử window.confirm trong PWA iOS thật.
- Không chạy lại `--cay-goc b2fb2e33`.

BÀI HỌC:
- KHOÁ: bài [C] cho mọi phần tử thêm vào hàng `.bh-hang-quan` phải đo cả bề rộng ngay trên mốc điện thoại (769 px, kèm thanh menu 240 px) VÀ trạng thái có viên (`data-co-vien`), không chỉ 360 / 390 / 1280 px. Giữa hai mốc luật CSS là chỗ dễ tràn nhất.
- KHOÁ (K4): mỗi CHỖ GỌI `ngheTomTat` / hàm nghe chung phải có một ca "gỡ rồi phát → không nhận". Đột biến ở hàm chung bị bắt nhờ một chỗ gọi không chứng minh được các chỗ gọi khác.
- NGUYÊN TẮC (K3): phép "gỡ thì xoá" phải có ca có lần hỏi ĐANG BAY lúc gỡ, vì thứ tự giữa `if (tat) return` và lệnh gán mới là thứ giữ lời hứa.
- NGUYÊN TẮC (K1/K4): khi hồ sơ xác nhận một con số mang nghĩa khác chữ trên màn (lệnh ≠ đơn), grep mọi chú thích và tên ca nói về con số đó trong cùng lượt sửa, không chỉ sửa ca người soát chỉ ra.

## Sửa vòng 4 (LUAT §6.5 — chỉ đúng các lỗi soát vòng 3 nêu · 1df38f88 bài thử · 0f3bcf66 code + dist · 3e0ad16e đột biến · commit hồ sơ này)
- Lỗi 1 (tràn ở máy tính bảng 769–~950 px): chọn cách thứ hai người soát nêu — nới mốc dạng gọn của riêng `.bh-tam-dung` lên ≤ 1024 px
  (`banHang.css`, khối `@media (max-width: 1024px)`: ẩn `.bh-an-dt`, hiện `.bh-so-td`, bỏ hai dòng tương ứng ở khối ≤ 768). Một luật thay vì
  hai (theo bề rộng + theo viên): ở 769 px KHÔNG có viên tên quán cũng co mất (2 px) nên luật theo viên không đủ. Ca [C] C6 (769 · 820 · 1024 px,
  menu trái 240 px, ± viên: không tràn, một hàng, tên quán ≥ 100 px) + C6b (chữ đủ ⇔ không chấm) — ĐỎ trên 256d64ae (tràn 156 / 105, tên 2 / 53 px),
  XANH sau vá; C4 1280 px vẫn chữ đủ. Đột biến VS-TDBH1-BANG-MOC (đưa mốc về 768) — BẮT. Bản mẫu chỉ có mốc 760 px, không vẽ máy tính bảng có menu
  → KHÔNG sửa bản mẫu, ghi Phát hiện (DAC_TA chưa ghi mốc 1024).
- Lỗi 2 (thanh không thôi nghe = S1): ca A11 (gỡ thanh rồi `ganTomTat(x)` → thanh đã gỡ không nhận) + đột biến BV-TDBH1-THANH-THOI-NGHE (= S1) — BẮT.
- Lỗi 3 (gán sau khi gỡ = S3): ca A12 (treo `tomTat`, gỡ thanh, nhả → nguồn chung vẫn null) + đột biến VS-TDBH1-GAN-SAU-GO (= S3) — BẮT.
- Lỗi 4 (chú thích gọi là "đơn"): NutTamDungApp.jsx:1–4, banHang.css (hai chú thích), tên ca A4d/A4e nay nói `so_app_cho` (máy chủ đếm LỆNH in,
  Q3). `grep "đơn chờ"` còn lại chỉ là chữ HIỆN trên màn (bản vẽ chốt) và chữ các ca kiểm đúng chữ đó.
- Lỗi 5 (mục Tiến độ lệch): cập nhật đủ soát vòng 2, sửa vòng 2, soát vòng 3, vòng sửa 4.
- NGHI NGỜ 1 (Trạm in giữ tóm tắt riêng), NGHI NGỜ 3 (tiếng kêu S4/S5): ngoài Phạm vi / có từ trước → Phát hiện. NGHI NGỜ 2 (cờ mất mạng chưa xoá
  khi nút đọc lại được), R5: vô hại, tự lành ≤ 10 s — không sửa, ghi CHƯA KIỂM. Góp ý Q3 (chấm số là chỗ MỚI hiện con số) → thêm vào Q3.

SOÁT LẦN CUỐI: chat soát thay

## Câu hỏi
**Q3 — con số "n đơn chờ" thật ra đếm LỆNH in, không phải ĐƠN (không chặn gộp việc này).**
Chuyện là gì: máy chủ đếm số tờ còn chờ in của đơn App, không đếm số đơn. Một đơn App in đủ 3 loại tờ (bill, tem, phiếu pha chế) nên 1 đơn hiện thành
"3 đơn chờ". Lỗi này CÓ TỪ TRƯỚC ở màn Trạm in ("n đơn App chờ in") và dải vàng đầu trang; việc này chỉ đưa cùng con số ra màn Bán hàng — và chấm số đỏ trên nút "In tiếp" (điện thoại, máy tính bảng) là chỗ MỚI hiện con số này. Sửa đúng thì
phải đổi một dòng đếm ở máy chủ (`server/utils/hangDoiIn.js:340–341`: đếm số đơn khác nhau thay vì số lệnh) — phiếu dặn "KHÔNG đổi máy chủ".
**Đề xuất của mình:** gộp việc này như hiện tại (con số giống hệt Trạm in đang hiện), và mở một việc nhỏ riêng sửa dòng đếm ở máy chủ — một lần đúng cho
cả 3 chỗ (Bán hàng, Trạm in, dải đầu trang). Đồng ý thì bạn trả lời **"ok Q3 việc riêng"**. Muốn sửa luôn trong việc này thì trả lời **"Q3 sửa luôn"**
(mình cần thêm `server/utils/hangDoiIn.js` vào Phạm vi và một bài thử máy chủ).

## Câu hỏi cũ (ĐÃ TRẢ LỜI 10.12 — phiếu 486f1dec: Q1 + Q2 đồng ý; làm ở lượt 2)
**Q1 — nút ở Bán hàng hỏi máy chủ thêm một vòng (cần thêm một tệp vào Phạm vi).**
Chuyện là gì: để biết "đang tạm dừng hay không", nút mới tự hỏi máy chủ mỗi 10 giây. Nhưng thanh trạm in (dải vàng / đỏ đầu trang, có ở mọi màn) ĐÃ hỏi
đúng câu đó mỗi 10 giây rồi. Phiếu dặn "không thêm vòng hỏi nếu Bán hàng đã có" — nhưng muốn dùng chung thì phải sửa tệp của thanh trạm in
(`client/src/components/ThanhTramIn.jsx`), tệp này NGOÀI Phạm vi. Thêm nữa: mỗi lần hỏi, máy chủ còn GHI (dọn hàng in + xếp lệnh in đơn App —
`server/utils/hangDoiIn.js:336–339`), nên hỏi hai vòng = ghi gấp đôi trên Turso và thêm cơ hội (nhỏ, có sẵn từ trước) in trùng một đơn App.
**Đề xuất của mình (bạn chỉ cần trả lời "ok Q1"):** thêm `client/src/components/ThanhTramIn.jsx` vào Phạm vi. Thanh trạm in cất kết quả vào một chỗ
dùng chung trong `utils/tramIn.js` (đã trong Phạm vi); nút Bán hàng chỉ ĐỌC chỗ đó, bỏ vòng hỏi riêng (~10 dòng, có bài thử). Bấm Tạm dừng / In tiếp
xong thì đọc lại một lần như Trạm in.

**Q2 — trên điện thoại, nút / dải nên hiện chữ gì?**
Chuyện là gì: hàng trên màn Bán hàng (tên quán + Giao · Màn khách · Kiểu màn) bị khoá "một hàng, không xuống dòng" (bài GIAODIEN5) và chuông nổi được canh theo
chiều cao hàng đó. Chữ đầy đủ "Đang tạm dừng in đơn App · 12 đơn chờ + In tiếp" không vừa ở điện thoại 360–390 px (đo thật: tràn 7–47 px). Hiện mình
làm: máy tính hiện đủ chữ như phiếu; điện thoại chỉ "⏸ Tạm dừng" và, khi đang tạm dừng, chỉ nút xanh "In tiếp" — số đơn chờ trông vào dải vàng trạm in
đầu trang, nhưng dải đó có lúc bị dải nặng hơn (mất mạng, máy in lỗi) che.
**Đề xuất của mình (bạn chỉ cần trả lời "ok Q2"):** điện thoại giữ gọn như trên, THÊM một chấm số nhỏ trên nút "In tiếp" (giống số đỏ trên nút Màn khách)
để luôn thấy số đơn chờ; mình sửa bản mẫu trước (thêm luật điện thoại + phép trong thu_td.js), rồi mới sửa màn thật.

## Phát hiện (không sửa — ngoài Phạm vi)
- `so_app_cho` của `GET /in/tom-tat` đếm LỆNH in nguồn App, không đếm ĐƠN (`server/utils/hangDoiIn.js:340–342`; một đơn = một lệnh mỗi loại tờ bật,
  `:13`, `:121–122`) — Trạm in (`pages/TramIn/index.jsx:119`), dải đầu trang (`utils/tramIn.js:25`) và nút Bán hàng cùng ghi "đơn". Xem Q3.
- Vòng hỏi trùng `GET /in/tom-tat` ở Bán hàng: ĐÃ BỎ ở lượt 2 (Q1). Cửa GET này GHI: `server/routes/in.js:76–78` (`// GET-ghi`), `server/utils/hangDoiIn.js:336–339`.
  Còn MỘT vòng riêng ngoài Phạm vi, cùng khuôn: `client/src/pages/Orders.jsx:105–107` (Lịch sử đơn tự hỏi `inTramApi.tomTat` mỗi 60 s) — mở màn đó thì
  tab hỏi hai vòng. Có thể đổi sang `ngheTomTat` (utils/tramIn.js) ở việc sau. (Màn Trạm in hỏi `GET /in/lenh` mỗi 5 s — cửa này CŨNG chạy `H.tomTat()` ở máy chủ, `server/routes/in.js:79`,
  nhưng màn đó cần danh sách lệnh nên không gộp được bằng tóm tắt chung; thanh trạm in vẫn hỏi song song khi đang mở màn Trạm in.)
- Đua có sẵn từ trước ở `themDonApp` (`hangDoiIn.js:116–121`): nhiều người gọi `tomTat` cùng lúc (mọi máy quầy, Trạm in mỗi 5 s, trạm) có thể xếp
  lệnh in cùng một đơn App hai lần. Chưa đo — nên có việc riêng (khoá trong câu ghi + kiểm `changes`, LUAT §5).
- `CLAUDE.md` §3 và §9 còn ghi "186 phép" cho bản mẫu — thực tế trước việc này đã 224, nay 249 (DAC_TA.md mục 7 đã cập nhật). CLAUDE.md máy không sửa.
- Bản mẫu chưa mô phỏng "Trạm in chưa bật" (không có khái niệm trạm) — ca "trạm chưa bật → không có nút" chỉ khoá ở màn thật (A1).
- Màn Trạm in giữ tóm tắt riêng (`pages/TramIn/index.jsx:32`, `:41` `setTt(r.tom_tat)`): bấm Tạm dừng ở đó thì nội dung màn đổi ngay, còn dải trạm in
  đầu trang trên CÙNG màn chậm tới 10 s. Việc sau: `tai()` gọi thêm `ganTomTat(r.tom_tat)` (utils/tramIn.js) — soát vòng 3 nêu.
- Tiếng kêu "máy in lỗi" (`ThanhTramIn.jsx`, `keuViec` + `loiTruoc.current`) chưa có bài thử HÀNH VI: thu_P17 chỉ thử hàm thuần `canKeu` / `soBao`,
  bài này thay `keuViec` bằng hàm rỗng — đột biến S4 (bỏ tiếng kêu), S5 (kêu mỗi nhịp) SỐNG. Có từ trước việc này; nên có ca riêng ở việc sau.
- Dải tạm dừng dùng dạng gọn ở mọi màn ≤ 1024 px (máy tính bảng / iPad), không chỉ điện thoại — mở rộng luật điện thoại chủ quán duyệt ở Q2 để
  hàng trên không tràn khi có menu trái. Bản mẫu (mốc 760 px) và DAC_TA chưa ghi mốc 1024 — báo chủ quán; muốn ghi vào bản vẽ thì sửa ở việc sau.
- Trên điện thoại thật nút "In tiếp" (không class) bị `index.css:738` nâng lên 44 px — vẫn trong hàng 46 px; bài [C] đo không có `.main-content` (soát nêu).

## Báo cáo 7 mục (sau vòng sửa 4)
```
VIỆC:        TAM-DUNG-BH-1 — nút "⏸ Tạm dừng in đơn App" / "In tiếp" ở hàng trên màn Bán hàng
ĐÃ SỬA:      ban_mau_pos/ban_mau_pos.html — bản mẫu TRƯỚC: nút + dải tạm dừng, giữ đơn App, In tiếp; điện thoại chữ gọn + chấm số (Q2)
             ban_mau_pos/DAC_TA.md — dòng [CHẮC] tạm dừng ở Bán hàng + điện thoại; mục 7 TỔNG 249 · ban_mau_pos/thu/thu_td.js — 25 phép mới
             client/src/utils/tramIn.js:85–93 — tóm tắt trạm dùng chung (ganTomTat / ngheTomTat), không vòng hỏi mới (Q1)
             client/src/components/ThanhTramIn.jsx:23, :31, :39 — thanh nghe + gán nguồn chung; gỡ Layout → ganTomTat(null), lần hỏi về sau khi gỡ thì bỏ
             client/src/pages/BanHang/NutTamDungApp.jsx (mới, 39 dòng) — nút / dải, hỏi lại chỉ khi Tạm dừng, lỗi báo chuẩn, khoá khi gửi, đọc lại 1 lần
             client/src/pages/BanHang/BanHangMoi.jsx:21, :597 — gắn nút trong hàng trên
             client/src/pages/BanHang/banHang.css:33–44 — cao 46 px, ô bấm 40 px, dạng gọn + chấm số ở ≤ 1024 px (vòng 4) · client/dist build lại
BÀI THỬ:     cong_cu/thu_TAMDUNGBH1.js — gốc b2fb2e33: 1 đạt · 5 hỏng (A0 · B1 · B2 · B3 · B5); c5297fc5: A2b · A2d · A4d + C5; c841c51e: A4f · A10;
             256d64ae: C6 ✗ ×4 (tràn 156 / 105 px) → sau vá 37 đạt · 0 hỏng · [C] 48/48
             ban_mau_pos/thu/thu_td.js — gốc 6 đạt · 19 hỏng; c5297fc5 21 · 4 → sau vá 25 · 0; chay_thu.sh 249 đạt · 0 hỏng (224 → 249)
             Đột biến 47/47 BẮT, ĐỐI CHỨNG XANH; bài cũ thu_P17 108 · thu_QUANTT1 148 · thu_TBXEP1 91 — 0 hỏng
             npm test -- --day-du: xem "Kết quả kiểm — sau vòng sửa 4"
ĐÃ RÀ K4:    grep "ngheTomTat|ganTomTat" client/src → 2 chỗ nghe (ThanhTramIn:23, NutTamDungApp:16 — ca A9, A11) + 3 chỗ gán (ThanhTramIn:31, :39,
             NutTamDungApp:25 — A4f, A10, A12) — đã khoá hết
             grep "inTramApi.tomTat|tom_tat" → còn Orders.jsx:105–107 (hỏi 60 s) và TramIn/index.jsx:32, :41 (tóm tắt riêng) — ngoài Phạm vi, Phát hiện
             grep "đơn chờ" → chú thích / tên ca đã nói so_app_cho; còn lại là chữ hiện trên màn (bản vẽ chốt)
CHƯA KIỂM:   Chưa thử trên điện thoại / iPad thật (đo bằng Chromium với hàng dựng tay, font máy ảo) và window.confirm trong PWA iOS — chờ thử tay A5.
             Con số "n đơn chờ" thật ra là số LỆNH in (Q3, có từ trước, cần đổi máy chủ — phiếu cấm).
             Đua "lần hỏi theo nhịp về sau lần đọc lại" (có từ lượt 1, tự lành ≤ 10 s) không dựng được ca tất định.
             Cờ "mất kết nối" không xoá khi nút đọc lại được (tự lành ≤ 10 s); R5 (bỏ await lần đọc lại) SỐNG — vô hại.
             Tiếng kêu "máy in lỗi" chưa có bài thử hành vi (S4 / S5 SỐNG — có từ trước, Phát hiện). Không đụng máy chủ, tiền, quyền.
GIT:         xem cuối tệp (HEAD ĐÃ KIỂM) — nhánh viec/TAM-DUNG-BH-1 đã push
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 3 · BỎ 2 — chi tiết ở ## Bài học
```

## Bài học (bước 11)
- KHOÁ (đã làm, trong Phạm vi): bài [C] đo hàng trên ở bề rộng máy tính bảng 769 · 820 · 1024 px có menu trái 240 px, có và không có viên
  (C6/C6b) — ĐỎ trên 256d64ae (tràn 156 px). Lý do: giữa hai mốc luật CSS (768 điện thoại / máy tính) là chỗ dễ tràn nhất, bài cũ chỉ đo 360 / 390 / 1280.
- KHOÁ (đã làm, trong Phạm vi): mỗi CHỖ GỌI hàm nghe chung có ca "gỡ rồi phát → không nhận" riêng (A9 nút, A11 thanh) + ca lần hỏi ĐANG BAY lúc gỡ
  (A12). Lý do: đột biến ở hàm chung bị bắt nhờ MỘT chỗ gọi không chứng minh các chỗ gọi khác (S1, S3 sống ở vòng 3).
- KHOÁ (đề xuất, ngoài mục tiêu phiếu): bài thử hành vi tiếng kêu "máy in lỗi" của ThanhTramIn — ca "hai nhịp liền cùng số lỗi → kêu MỘT lần" và
  "số lỗi tăng → kêu", đỏ khi bỏ `loiTruoc.current = soLoi` (S5) hoặc bỏ `keuViec` (S4). Đặt ở `cong_cu/thu_P17.js` hoặc bài riêng, việc sau.
- NGUYÊN TẮC (K4, đề xuất `KHUON_LOI.md`): gom về một nguồn dùng chung thì người PHÁT cũng đọc từ nguồn đó — đã gây: vòng 2, thanh trạm in giữ bản
  riêng nên bấm ở Bán hàng mà dải đầu trang chậm 10 s (lỗi 8).
- NGUYÊN TẮC (K3, đề xuất `KHUON_LOI.md`): phép "gỡ thì xoá / thôi nghe" phải có ca có lần hỏi ĐANG BAY lúc gỡ — thứ tự `if (tat) return` trước
  lệnh gán mới là thứ giữ lời hứa (S3 sống ở vòng 3).
- NGUYÊN TẮC (K1/K4, đề xuất `KHUON_LOI.md`): hồ sơ xác nhận một con số mang nghĩa khác chữ trên màn (LỆNH ≠ ĐƠN) → grep MỌI chú thích + tên ca nói
  về con số đó trong cùng lượt sửa — đã gây: vòng 2 chỉ sửa tên ca A4c, sót 5 chỗ (lỗi 4 vòng 3).
- BỎ: lệnh bị người gác chặn — B-CD-VITRI (`cat …; cd …`), B-PHANTICH (`python3 … && sed … && git diff`), B-CHUONGTRINH (Monitor `while` / `until`,
  `pgrep`, vòng `for`), B-BIMAT-CHU (`ps -eo args`). Luật người gác và lời dặn trong skill đã có; lỗi là của mình, khoá đang chạy đúng.
- BỎ: VS-TDBH1-O-BAM HỎNG vì neo đúng dòng CSS vừa sửa (thêm `position: relative`) — một lần, dot_bien.py báo HỎNG rõ, neo lại là xong.

## Cổng (bước 11.4 — `node tu_chay/cong.js chay . bbd7d6fb^ HEAD viec/TAM-DUNG-BH-1`, cây sạch ở f6566b41)
✓ CỔNG CHẠY ĐẠT
- Kèm một CẢNH BÁO (không phải ✗): `A16: cong_cu/thu_TAMDUNGBH1.js chạy trên gốc in 6 ca ≠ 37 ca ở head — bài dừng sớm trên gốc thì bỏ qua`.
  Đúng trường hợp bỏ qua: trên gốc b2fb2e33 bài dừng ở A0 (chưa có NutTamDungApp.jsx để gói) nên chỉ in 1 đạt · 5 hỏng (bang_chung_do.txt).

HEAD ĐÃ KIỂM: f6566b41

## Chat POS bàn 50 — ghép main 1ea7b8cb + gộp (11.12)
- Xung đột: tramIn.js giữ cả hai bên; DAC_TA.md số phép bản mẫu = 260 (chạy chay_thu.sh thật: 260 đạt · 0 hỏng). Q1–Q3: chủ quán đồng ý đề xuất (Q3 làm việc riêng sau).
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 5544f028
