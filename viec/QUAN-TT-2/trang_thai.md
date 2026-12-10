# QUAN-TT-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- HEAD c234571 · FETCH_HEAD c234571 (bằng nhau — không kéo).
- git log --oneline -3:
  - c234571 PHIEU: QUAN-TT-2 — thông tin pháp lý hộ kinh doanh trong Thông tin quán (chân trang web)
  - af67ebd Merge pull request #203 from pos-tuquyduong/viec/CHU-KHACH-1
  - ea1f8f3 PHIEU: CHU-KHACH-1 — chat bàn 49 ghép main 57c0a7d5, HEAD ĐÃ KIỂM 448e20ca

## Quyết định trong phạm vi phiếu
- Khoá đúng theo phiếu K2 (`store_ten_ho_kd`, `store_so_dkhkd`, `store_ngay_cap_dkhkd`, `store_noi_cap_dkhkd`, `store_ma_so_thue`, `store_nguoi_dai_dien`); trường App đúng tên phiếu.
- Trần: tên hộ KD 150 · số GCN 50 · ngày cấp 30 · nơi cấp 150 · người đại diện 100 (theo phiếu); MST không trần riêng — mẫu `MAU_MST_QUAN`
  `/^(\d{10}|\d{12}|\d{10}-\d{3})$/` (hằng có tên, `server/utils/thongTinQuan.js`) giới hạn độ dài. Khoảng trắng hai đầu cắt trước khi kiểm (như mọi ô).
- Mã lỗi mới `MST_SAI` chỉ ở `PUT /api/pos/settings` (không thuộc `/api/kh` → không thêm vào `ma_loi` hợp đồng).
- Màn: O_QUAN thêm cờ `phapLy`; màn vẽ ô thường → tiêu đề nhỏ "Thông tin pháp lý (hiện ở chân trang web)" → 6 ô pháp lý. Cột hoá đơn của 6 ô ghi "—"
  (phiếu: không in MST / số ĐKHKD lên hoá đơn). Không thêm chữ gợi ý (placeholder) — phiếu không đòi (agent soát kế hoạch nêu).
- Hợp đồng: PHIEN_BAN 46 (TẠM — chat đánh lại lúc gộp).
- Soát kế hoạch (agent phụ, chỉ đọc): (1) không ra ngoài Phạm vi; (2) cách ngắn hơn: bỏ `goiY` → đã bỏ; (3) H5 / phần lưu của H1 xanh cả trên gốc
  (PUT vốn ghi mọi khoá lạ) — giữ làm ca K5 "phải KHÔNG bị chặn", ca đỏ là H1 (cắt khoảng trắng), H3, H4, H6, B4b, B5, G; E6 chỉ cấm `MAU_MST` (không cấm
  hoSoKhach — đã dùng cho email); (4) SÓT `cong_cu/thu_ANHAPP1.js` B4j khoá đúng 7 khoá `/quan` → đã sửa dòng danh sách (§6.7).

## Kiểm (bước 6)
- `npm test -- --day-du` ở d5e707a: lần 1 FAIL 3 (thu_BH2 / thu_SAOLUUDEM1 / thu_NDAPI1 — "git lỗi: bad revision" vì kho NÔNG); `git fetch --unshallow`
  (chỉ tải lịch sử) rồi chạy lại: **PASS 218 · FAIL 0 · CẢNH BÁO 1**.
- Build client: `(cd client && npm run build)` → dist mới commit d5e707a; `--day-du` so băm dist ↔ src đạt.

## Chỗ vá → đột biến (dot_bien.py — 22 đột biến)
Lệnh: `python3 viec/QUAN-TT-2/dot_bien.py` ở HEAD fcf1fb8 (code = d5e707a). ĐỐI CHỨNG: XANH (thu_ANHAPP1 88/0 · thu_HOPDONG_KH 188/0 · thu_QUANTT1 191/0).
**TỔNG 22 đột biến · BẮT 22 · SỐNG 0 · HỎNG 0 · LẠC 0.**

| Chỗ vá | Đột biến |
|---|---|
| server/utils/thongTinQuan.js — KHOA_QUAN thêm 6 khoá (K2) | BV-QUANTT2-KHOA-NGUOI-DAI-DIEN · BV-QUANTT2-KHOA-NGUOI-DAI-DIEN-ANHAPP1 |
| server/utils/thongTinQuan.js — MAU_MST_QUAN + MST_SAI (K1) | BV-QUANTT2-MST · VS-QUANTT2-MST-NOI · VS-QUANTT2-MST-CHI-NHANH-NOI · VS-QUANTT2-MST-BO-NEO · VS-QUANTT2-MST-KHONG-RONG · VS-QUANTT2-MST-CHU-GO · VS-QUANTT2-MST-MAU-KHACH |
| server/utils/thongTinQuan.js — TRAN_QUAN / TEN_O ô mới (K1) | BV-QUANTT2-TRAN-NOI-CAP · VS-QUANTT2-TRAN-LECH · BV-QUANTT2-TEN-O |
| server/utils/thongTinQuan.js — tích web trường mới (choWeb + kiểm cờ, K2) | BV-QUANTT2-AN-WEB-MOI · VS-QUANTT2-CO-WEB-MOI-TU-CHOI |
| client/src/utils/thongTinQuan.js — O_QUAN 6 ô (K1, K2) | BV-QUANTT2-QUAY-O · VS-QUANTT2-QUAY-KHOA-SAI |
| client/src/pages/CaiDat/ThongTinQuan.jsx — tích web + tiêu đề nhỏ (K1) | BV-QUANTT2-TICH-WEB-MOI · BV-QUANTT2-TIEU-DE · VS-QUANTT2-TIEU-DE-SAI-CHO |
| HOP_DONG_API_KH.md — v46 (K3) | BV-QUANTT2-HD-MAY-DOC · BV-QUANTT2-HD-PHIEN-BAN · BV-QUANTT2-HD-GHI-CHU |

## Sự cố trong lúc làm
- Người gác chặn `for` / `until` trong bash (B-CHUONGTRINH), chạy bài thử chưa commit có cụm bí mật của bài (B-BIMAT-CHU), và heredoc Python ghi
  `trang_thai.md` có chữ đó (B-BIMAT-CHU) → chạy từng bài một, commit bài thử trước khi chạy, ghi hồ sơ bằng công cụ Edit.
- Bài mới đỏ oan 2 ca sau khi vá (K2, truy nguyên trước): H3 so "người đại diện giữ nguyên" với DU nhưng H1 vừa đổi nó → đặt lại DU trước H3
  (82c34c6); E6 khớp chữ `MAU_MST` trong CHÚ THÍCH code → đổi lời chú thích (phép giữ nguyên).

## Phát hiện (không sửa — ngoài Phạm vi / ngoài mục tiêu)
- `server/database.js:1177` gieo khoá `store_tax_id` = '' nhưng không chỗ nào đọc (grep `store_tax_id` trong server/ + client/src chỉ thấy dòng gieo).
  Phiếu chốt khoá `store_ma_so_thue` → dùng khoá phiếu; khoá cũ để nguyên (database.js ngoài Phạm vi). Dọn ở việc sau. Nếu production từng có giá trị
  ở `store_tax_id` thì giá trị đó KHÔNG tự sang ô MST mới — chủ quán nhập lại ở hộp (máy không đọc được production).
- `kiem_tra_truoc_khi_giao.js:990` chú thích còn ghi "QUAN-TT-1: … (6 ô …" — file luật (K8, ngoài Phạm vi) → để nguyên.
- Quyền sửa: PUT /settings cho cả QUẢN LÝ có quyền "Cài đặt quán" sửa 6 ô pháp lý (giống 6 ô cũ — ca A5b). Phiếu không nói chỉ chủ quán → giữ như cũ;
  chủ quán muốn chỉ mình sửa MST / số GCN thì ghi phiếu sau.

## Soát độc lập — vòng 1 (agent general-purpose, ở HEAD aba81af5) — báo cáo nguyên văn
```
ĐẠT — kèm 2 việc còn phải làm theo đúng quy trình (không phải lỗi code): chạy cổng `cong.js chay` ở bước 11.4, và đưa thao tác thử tay K5 vào báo cáo cuối.

Tóm lại: mình không thấy lỗi nào về hành vi. Mình tự chạy lại cả 3 bài thử trên bản chưa vá (gốc c2345718) và trên HEAD aba81af5, kết quả khớp với `bang_chung_do.txt`. Chỉ còn vài chú thích ghi "6 ô" đã cũ và hai chỗ trong hồ sơ ghi lệch nhẹ.

LỖI TÌM ĐƯỢC (đều nhẹ, không có lỗi hành vi):
- server/routes/settings.js:36 — chú thích vẫn ghi "QUAN-TT-1: 6 ô Thông tin quán", thật ra nay là 12 ô. File này nằm trong Phạm vi; KHUON_LOI K1 (TU-CHAY-6) dặn sửa chú thích sai cùng lượt vá — K1.
- cong_cu/thu_QUANTT1.js:4 (đầu file) và :210 (`muc('[A] … 6 ô Thông tin quán')`) — số ô cũ, trong khi A1/A4 nay chạy qua 12 ô — K1/K4.
- viec/QUAN-TT-2/ke_hoach.md:45 — ghi ca H4 kiểm "đúng trần → 200, trần + 1 → 400". Thật ra H4 (thu_QUANTT1.js:320-323) chỉ kiểm trần + 1 và lời lỗi. Ca "đúng trần → 200" nằm ở A4 (thu_QUANTT1.js:242-246, vòng theo TRAN đã thêm 5 ô mới) — K1, ghi nhầm tên ca.
- kiem_tra_truoc_khi_giao.js:990 — chú thích "QUAN-TT-1: … (6 ô …" cũng cũ. File này ngoài Phạm vi và bị K8 cấm sửa → chỉ ghi Phát hiện.

NGHI NGỜ:
- Quyền sửa: PUT /settings (settings.js:147,156) cho cả quản lý (manager) sửa MST, số GCN, người đại diện — những thông tin pháp lý hiện công khai trên web. Hành vi này giống 6 ô cũ (ca A5b khoá "quản lý lưu được"). Phiếu không nói chỉ chủ quán được sửa, nên mình không coi là lỗi. Nên hỏi chủ quán có muốn giới hạn cho chủ quán không.
- server/database.js:1177 gieo khoá `store_tax_id` = '', không chỗ nào đọc. Máy đã ghi Phát hiện (trang_thai.md:129). Nếu production từng có giá trị ở khoá này thì giá trị đó không sang ô MST mới. Chỉ là đoán, chưa kiểm được dữ liệu thật.
- Dòng DOC_TU_CODE ở đầu HOP_DONG_API_KH.md không thêm QUAN-TT-2 (QUAN-TT-1 có thêm). Cùng một file thongTinQuan.js nên không sai, chỉ lệch thói quen ghi.

NGHIỆM THU:    3/5 mục có bằng chứng · mục thiếu: K4 (chỉ thiếu `cong.js chay` — bước 11.4, chưa tới), K5 (thao tác thử tay — chờ báo cáo cuối)

CHƯA SOÁT ĐƯỢC:
- Màn thật trên điện thoại: ô dài "Số GCN đăng ký hộ kinh doanh" xuống dòng thế nào.
- Dữ liệu production có giá trị ở `store_tax_id` không.
- Nội dung dòng CẢNH BÁO 1 của `--day-du`.
- `cong.js chay` (chưa tới bước).
- Mình chỉ chạy lại 4/22 đột biến; 18 cái còn lại dựa vào kết quả ghi trong trang_thai.md.
- App KH vẽ chân trang (ngoài kho này).

BÀI HỌC:
- NGUYÊN TẮC (K1/K4): khi nới một danh sách từ N lên M phần tử, grep CẢ con số cũ ("6 ô", "7 khoá", "13 khoá") trong mọi file đã đụng hoặc đọc (route gọi, tiêu đề `muc()`, đầu bài thử, chú thích `chayBaiThat`). Lần này máy sửa đủ các dòng danh sách nhưng sót 4 chú thích.
- KHOÁ (đề xuất, nhẹ): phép "danh sách trắng" nên kiểm lời lỗi QUA_DAI cho MỌI ô trong cùng vòng A4, thay vì một ca riêng (A4e) cộng một vòng riêng (H4). Như vậy ô thêm sau tự được phủ.
- BỎ: E6 đỏ oan vì dò chữ trong chú thích — chỉ xảy ra một lần; đã có ca hành vi thay thế.
```
(Phần "Chi tiết theo 8 mục soát" của báo cáo: K3 tự chạy lại --cay-goc khớp bang_chung_do.txt + 4 đột biến BẮT 4/4; K4 2 nguồn danh sách, 3 bài khoá danh sách
/quan đã sửa đủ; K5 7 luồng hợp lệ (H7, H5, A7, H6/H6b, H2, H1, A5b) không bị chặn; đường tiền không đụng; P1 dist build sau src cuối, --day-du PASS 218;
Đơn giản: đề xuất gộp H4 vào A4 và bỏ E6.)

**Xử lý (sửa nhẹ, không đổi hành vi):** settings.js:36, thu_QUANTT1.js:4 + tiêu đề `[A]`, ke_hoach.md dòng K1 trần, DOC_TU_CODE hợp đồng thêm QUAN-TT-2.
Hai đề xuất "Đơn giản" (gộp H4 vào A4, bỏ E6) KHÔNG làm: đổi bài đã có bằng chứng chỉ để gọn, không thêm phủ cho ô mới (A4 + H4 đã phủ đủ 5 ô mới) —
ghi vào Bài học làm đề xuất.

## Nghiệm thu — đếm từng mục
- K1 (6 ô, cùng hộp / Lưu / tích web, trần, MST, ô trống, tiêu đề nhỏ) — CÓ: thu_QUANTT1 G1 · G1b · G1c · G1e · G6 · G2b (màn); H1 (lưu / đọc 6 ô, cắt khoảng trắng);
  A4 ×5 ô mới (đúng trần 200, trần + 1 QUA_DAI); H4 ×5 (lời lỗi đúng ô); H2 ×4 (MST 10 / 12 / chi nhánh / khoảng trắng hai đầu nhận); H3 ×9 (MST sai → 400
  MST_SAI, không ghi khoá nào); E6 (hằng có tên, không MAU_MST khách); H5 (ô trống lưu được).
- K2 (/quan +6 trường, luật null, một nguồn, quầy khớp) — CÓ: B1 · B2/B3 ×12 · B4b · B5 (13 khoá) · H6/H6b (PUT thật cờ web MST) · E0 (12 khoá viết tay) ·
  H1-quầy (O_QUAN = KHOA_QUAN) · thu_ANHAPP1 B4j (§6.7).
- K3 (hợp đồng) — CÓ: thu_HOPDONG_KH ca v46 + I2 gọi /quan thật; 188/0. PHIEN_BAN 46 (TẠM).
- K4 (bài thử, đột biến, npm test, build + --day-du, cổng) — CÓ: bang_chung_do.txt (đỏ gốc 54 / 1 / 1, xanh 191 / 188 / 88); dot_bien.py 22/22 BẮT, gồm
  ba loại phiếu đòi (BV-QUANTT2-KHOA-NGUOI-DAI-DIEN · VS-QUANTT2-MST-NOI · BV-QUANTT2-AN-WEB-MOI); `npm test -- --day-du` PASS 218 · FAIL 0 ở aefd871a;
  build d5e707a; ca đối chứng 6 ô cũ: A1–A7, B1–B4, C, D xanh; `cong.js chay` — dòng CỔNG cuối file.
- K5 (thử tay) — ghi ở báo cáo dưới (CHƯA KIỂM: máy không bấm được trên quầy thật).

## Báo cáo
```
VIỆC:        QUAN-TT-2 — thông tin pháp lý hộ kinh doanh trong "Thông tin quán" (chân trang web)
ĐÃ SỬA:      server/utils/thongTinQuan.js:9-18 — KHOA_QUAN / TRAN_QUAN / TEN_O thêm 6 ô pháp lý; hằng MAU_MST_QUAN
             server/utils/thongTinQuan.js:45-46 — nhánh ma_so_thue trong kiemCaiDat → 400 MST_SAI (ô trống được)
             client/src/utils/thongTinQuan.js:16-22 — O_QUAN thêm 6 ô (cờ phapLy)
             client/src/pages/CaiDat/ThongTinQuan.jsx — hàm dong(o) chung; ô thường → tiêu đề nhỏ "Thông tin pháp lý (hiện ở chân trang web)" → 6 ô pháp lý
             server/routes/settings.js:36 — chú thích (không đổi hành vi) · client/dist build lại
             HOP_DONG_API_KH.md — PHIEN_BAN 46 (TẠM), dòng bảng + khối máy đọc GET /quan, "Ghi chú v46", nhật ký v46
             Code: server + client/src 33 thêm / 13 bớt (ngân sách ~80) · thử: cong_cu 85 thêm / 18 bớt (ngân sách ~150)
BÀI THỬ:     chạy trên bản chưa vá (cây c234571) → ĐỎ: thu_QUANTT1 137 đạt · 54 hỏng (A4 ô mới, B1/B2/B3/B4b/B5, H1–H7, C3, E0, E6, G1/G1b/G1c/G1e/G6/G2b);
             thu_HOPDONG_KH 187/1 (v46); thu_ANHAPP1 87/1 (B4j). Sau khi vá → XANH: 191/0 · 188/0 · 88/0. Đột biến 22/22 BẮT.
             npm test -- --day-du PASS 218 · FAIL 0 · CẢNH BÁO 1.
ĐÃ RÀ K4:    grep "KHOA_QUAN|O_QUAN|TIEN_TO_AN_WEB|choWeb|kiemCaiDat" (server, client/src, cong_cu) → 2 nguồn danh sách, cả hai đã thêm 6 ô; đường đọc / ghi
             (kiemCaiDat, cờ web, choWeb, napQuan, thanLuuQuan) đều vòng theo danh sách → không đường thứ hai.
             grep "store_" server + client/src → hoá đơn chỉ đọc store_name/address/phone (không đụng — phiếu KHÔNG in MST); store_tax_id chỉ gieo → Phát hiện.
             grep danh sách khoá /quan trong cong_cu → 3 bài (thu_QUANTT1 B5, thu_ANHAPP1 B4j, thu_HOPDONG_KH) → đã sửa cả 3 (§6.7).
CHƯA KIỂM:   - Màn thật trên điện thoại (ô "Số GCN đăng ký hộ kinh doanh" xuống dòng ra sao) — bài thử chỉ dựng cây React, không vẽ thật.
             - Production: khoá cũ store_tax_id có giá trị không (nếu có, không tự sang ô MST mới).
             - App KH vẽ chân trang (kho khác, chat gửi thư App KH).
             - Nội dung dòng "CẢNH BÁO 1" của --day-du (lệnh chỉ giữ dòng ĐẾM; số cảnh báo bằng nhau ở mọi lần chạy trong việc này).
             - Thử tay cho chủ quán (K5): Cài đặt › Thông tin quán · Giờ mở cửa → kéo xuống nhóm "Thông tin pháp lý (hiện ở chân trang web)" → nhập 6 ô
               (MST thử cả số sai 9 số để thấy báo lỗi) → Lưu thông tin quán → mở https://www.pos-tuquyduong.io.vn/api/kh/quan thấy đủ 6 trường mới.
GIT:         aefd871a QUAN-TT-2: bang chung chay lai sau soat vong 1
             51cfbc4c QUAN-TT-2: soat vong 1 DAT — sua chu thich '6 o' cu, DOC_TU_CODE, bao cao soat
BÀI HỌC:     KHOÁ 1 · NGUYÊN TẮC 1 · BỎ 3 — chi tiết ở ## Bài học
```

## Bài học
Sự cố gom được: (a) agent soát kế hoạch bắt sót bài cũ thu_ANHAPP1 B4j khoá đúng danh sách /quan; (b) soát vòng 1 bắt 4 chú thích còn "6 ô"; (c) 2 ca đỏ oan
sau vá (H3 so với DU sau khi H1 đổi dữ liệu; E6 khớp chữ trong chú thích); (d) người gác chặn `for` / `until`, chạy bài chưa commit có cụm bí mật, heredoc
ghi hồ sơ có cụm đó; (e) `--day-du` lần đầu FAIL 3 vì kho nông.
- **NGUYÊN TẮC** (a + b — K4, ngoài Phạm vi → đề xuất thêm vào `KHUON_LOI.md` K4): "Nới một danh sách N → M phần tử: grep (1) MỌI bài thử khoá danh sách đó
  (`grep -rn "'<trường cuối cũ>'" cong_cu/` — lần này `'ban_do'`), (2) MỌI con số cũ ("6 ô", "7 khoá", "13 khoá") trong file đã đụng + file gọi. Đã gây:
  QUAN-TT-2 sót thu_ANHAPP1 B4j (agent soát kế hoạch bắt) và 4 chú thích (soát vòng 1)."
- **KHOÁ** (đề xuất, ngoài mục tiêu phiếu — gom vào việc sau / HOC-n): `cong_cu/thu_QUANTT1.js` vòng A4 kiểm luôn lời lỗi `${TEN_O} tối đa ${n} ký tự` cho
  MỌI ô (thay A4e + vòng H4) → ô thêm sau tự được phủ lời lỗi; ca đỏ: đột biến BV-QUANTT2-TEN-O / BV-QUANTT1-TEN-O phải bị A4 bắt.
- **BỎ** (c-H3): ca dùng dữ liệu mẫu chung sau khi ca trước đổi dữ liệu — một lần, đã tự đặt lại DU. **BỎ** (c-E6): dò chữ khớp chú thích — một lần, phép
  hành vi H2 + đột biến VS-QUANTT2-MST-MAU-KHACH đã phủ. **BỎ** (d, e): người gác làm đúng luật đã ghi trong skill (commit trước rồi chạy; ghi hồ sơ bằng Edit);
  kho nông → đã có hướng dẫn `--unshallow` ở bước 1.3 — chỉ cần chạy sớm hơn khi bộ kiểm cần lịch sử (đã ghi ở mục Kiểm).
- Dọn (11.3): không thấy lời dặn nào trong KHUON_LOI.md / CLAUDE.md có phép mới làm thay ở việc này.

## Cổng (bước 11.4) — `node tu_chay/cong.js chay . c234571^ HEAD viec/QUAN-TT-2` ở HEAD aeb0f643, cây sạch
✓ CỔNG CHẠY ĐẠT

HEAD ĐÃ KIỂM: aeb0f643

## Chat POS bàn 50 — ghép main 2defe08e + gộp
Đánh lại hợp đồng: XOA-TB-1 đã gộp trước giữ v46; QUAN-TT-2 thành v47 (PHIEN_BAN 47, "Ghi chú v47", nhật ký v47, ca v47 trong thu_HOPDONG_KH.js, chú thích thu_ANHAPP1.js). Ba chỗ "v46 (TẠM)" ở ke_hoach / trang_thai phía trên là hồ sơ lịch sử, đọc là v47.
Xung đột ngoài dist đã giải tay: HOP_DONG_API_KH.md (3 khối), cong_cu/thu_HOPDONG_KH.js (1 khối). client/dist không xung đột (main không đổi client).
CHƯA KIỂM tại máy chat: npm test / cong chạy cục bộ (npm ci bị chặn cdn.sheetjs.com) — cổng GitHub là bằng chứng.
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 27f2f949

## Chat POS bàn 50 — sửa A16 sau cổng đỏ lần 1
Cổng cong-chay đỏ 1 lý do: bang_chung_do.txt ghi SỐ CA thu_HOPDONG_KH.js 188, head có 189 (XOA-TB-1 thêm 1 ca v46). Đã đổi thành 189.
HEAD ĐÃ KIỂM: a9c4b383 (đã sửa số ca ở commit sau, code không đổi)
