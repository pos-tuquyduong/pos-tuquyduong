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
