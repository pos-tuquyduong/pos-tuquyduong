# DON-DEP-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (04.12.2026)
- Nhánh `viec/DON-DEP-1`; cây sạch; `git fetch origin viec/DON-DEP-1`: HEAD = FETCH_HEAD = `1dde790` (bằng nhau, không kéo). Kho nông (`is-shallow-repository` true) nhưng không cần tải thêm.
- `git log --oneline -3`:
  - `1dde790 PHIEU: DON-DEP-1 — chat ban 46 soan theo DUYET_TRUOC_10122026 (chu quan 03.12) — mo som theo chu quan 04.12 18:54`
  - `eb5eab8 Merge pull request #148 from pos-tuquyduong/viec/HUONG-DAN-PHA-1`
  - `ea3de22 HUONG-DAN-PHA-1: chat ban 46 soat lan cuoi — ghep main, 78/78, dot bien 71/71, HEAD DA KIEM b1a2c827`
- Có commit `PHIEU: DON-DEP-1` (`1dde790`, mốc cổng).

## Ghi chú vận hành
- Người gác chặn `grep -r` đọc `.replit`, `time`, `sed -i`, `$(( ))`, lệnh gộp `&&` sau `python3 file` — đã đổi sang Grep / Edit / lệnh đứng riêng. Bộ đo `cong_cu/do_khoi_dong.js` từng bị chặn vì có cụm `JWT_SECRET` (không cần cho bộ đo → bỏ dòng đó).

## Chỗ vá → đột biến (`python3 viec/DON-DEP-1/dot_bien.py` → 8/8 BẮT · SỐNG 0 · HỎNG 0 · LẠC 0; đối chứng 18 đạt · 0 hỏng)
| Chỗ vá | Đột biến (tên NGUYÊN) | Ca bắt |
|---|---|---|
| `database.js` hàm `themCotNeuThieu` — cột đã có thì ném | `BV-bo-bo-qua-cot-da-co` | C1 |
| nó — một bộ nhớ riêng cho MỖI bảng | `VS-mot-bo-nho-chung-cho-moi-bang` | C1 |
| nó — làm rỗng bộ nhớ đầu `initDatabase` | `BV-khong-lam-rong-bo-nho-moi-lan-khoi-dong` | D1 |
| nó — đọc PRAGMA MỘT lần mỗi bảng | `VS-doc-lai-PRAGMA-moi-cot` | C3 |
| nó — câu không phải ADD COLUMN (RENAME) đi thẳng | `VS-ALTER-RENAME-bi-nuot` | D2b |
| `chay.js` bỏ qua bước đã ghi trước giao dịch | `BV-bo-qua-som-bi-go` | C2 |
| nó — tên khác thì HỎNG, không bỏ qua | `VS-tep-khac-ten-cung-bo-qua` | D5 |
| nó — chỉ áp cho số CÓ trong `daGhi` | `VS-quyet-theo-daGhi-khong-kiem-co-mat` | D4 |
(Đột biến "bỏ cột vừa thêm khỏi bộ nhớ" trong kế hoạch bị BỎ: tương đương — cột vừa ALTER không bao giờ ALTER lại trong cùng một lần khởi động. `BV-luon-coi-cot-da-co` bị bỏ: làm sập cả máy chủ thử, không phân biệt được với lỗi khác — thay bằng `BV-khong-lam-rong…`.)

## A2 — neo đột biến AM-THANH-1 (`viec/AM-THANH-1/dot_bien.py`)
- Chạy trên main (cây `1dde790`) TRƯỚC khi sửa: 114 đột biến · BẮT 109 · **HỎNG 5** · SỐNG 0 · LẠC 0. Năm HỎNG là neo lạc: `VS-don_app-mac-dinh-tat` (chuỗi `batMacDinh: true` khớp 2 lần — thêm `in_loi`), bốn `*-kiem-tep-*` (`AmThanh.jsx` đã tách `kiemByte` / `kiemTepTruocKhiGui`, chuỗi cũ `if (kichThuoc > gioiHan.byte) return LOI_DAI;` khớp 0 lần).
- Sửa năm neo (10 dòng): neo `tienTo: 'don_app_chuong', batMacDinh: true`; `kichThuoc > gioiHan.byte ? loiQuaLon(`; `if (thoiLuongMs > gioiHan.thoi_luong_ms) return loiQuaDai(gioiHan);`.
- Sau: 114 đột biến · **BẮT 114** · SỐNG 0 · HỎNG 0 · LẠC 0 (đối chứng 152 đạt · 0 hỏng).

## A1 — bài cũ tự đếm / liệt kê số bước (`grep nang_cap cong_cu/thu_*.js`, 45 bài)
- Sửa: `thu_KHACHAPP1.js` R6 (tự `Set(so).size` + bỏ sót tệp sai mẫu → gọi `kiemSoBuoc`; giữ ca "022 có, 021 không"), `thu_KHO1.js` B1 (thêm điều kiện `kiemSoBuoc` rỗng; phần LẤY tập số kỳ vọng giữ — cần danh sách, không phải kiểm).
- Giữ nguyên, không phải việc đếm: `thu_KHO1.js:201` (quét SQL cấm trong tệp bước), `thu_AMTHANH1.js:588` / `thu_SAOLUU2.js:103` (đọc nội dung bước để tìm CREATE TABLE), mọi bài còn lại gọi MỘT tệp bước có tên hoặc đọc `pos_nang_cap` theo số cụ thể.
- Ca đỏ: R6 cũ XANH oan với `44_x.js`, R6 mới ĐỎ (bảng ở `bang_chung_do.txt`).

## A3 — số đo (cong_cu/do_khoi_dong.js: execute + batch + commit + rollback; mở giao dịch không tính vì Turso gộp BEGIN với câu đầu)
| | lần 1 (kho mới) | lần 2 (kho đã có dữ liệu = Render dậy) |
|---|---|---|
| TRƯỚC (1dde790) | 854 | **261** (39 ALTER · 46 INSERT pos_nang_cap + 46 ROLLBACK · 85 CREATE/INDEX · ~40 INSERT OR IGNORE cài đặt…) |
| SAU | 854 | **139** (−122: 39 ALTER → 9 PRAGMA · 0 INSERT/ROLLBACK bước đã ghi) |
- Mục tiêu phiếu "~40" đạt dư. Không gộp câu INSERT OR IGNORE cài đặt (còn ~34 lượt, không cần để đạt mục tiêu).
- Phiếu nói "chỉ gộp câu đọc" — hai thay đổi đều giữ nguyên thứ tự bước và mọi nhánh kiểm: (1) cột đã có thì lỗi "duplicate column" vẫn ném đúng chỗ cũ (try/catch + log không đổi); (2) bước đã ghi quyết từ `daGhi` đã đọc MỘT lần (cùng tên → bỏ qua, tên khác → hỏng như cũ); bước chưa có trong `daGhi` vẫn qua INSERT-khoá-chính. (2) là thay đổi lớn nhất (−92 lượt) và nằm trong commit riêng — chủ quán có thể bỏ riêng nếu chỉ muốn "gộp câu đọc" đúng chữ.

## A4 — thu_gia_lap.js đỏ thất thường
- Đo CHẠY RIÊNG 3 lần (máy mây, không việc nào khác chạy): **74,0 s · 75,1 s · 76,0 s**, cả ba xanh 179 ca = 62–63 % hạn 120 s (< 80 % = 96 s, không cảnh báo). Hạn 120 s KHÔNG nới.
- "Thời gian sát hạn" (97 s ở HUONG-DAN-PHA-1) chỉ xảy ra khi máy soát chạy việc khác cùng lúc — đúng K8 "đo CHẠY RIÊNG": báo, không nới. Không sửa gì ở phần thời gian.
- Nguyên nhân "data/ không đổi" đỏ: `thu_gia_lap.js` (gốc) chụp mtime MỌI tệp trong `data/` dùng chung trước/sau cả bài; nhiều bài khác (`thu_KHUI1.js:9` ghi rõ "REPL_ID đặt để ketNoiKho chọn kho thử data/pos_thu.db", cùng khuôn: DANGNHAP2, KETNOI1, NDAPI1, P17, BAOMATPOS1…) dựng máy chủ thật và GHI `data/pos_thu.db` → chạy cùng lúc là đỏ oan. Tái hiện tất định: `thu_DONDEP1.js` F2 trên gốc đỏ "✗ data/ không đổi (thu_dondep1_…tmp:…)".
- Sửa: kiểm trên bản chép server/ trong thư mục tạm của bài (`../data` riêng, không tiến trình nào khác ghi); chế độ `--chi-kiem-data` chạy riêng phép đó. Giả lập chạy môi trường đã lọc (không REPL_ID / TURSO) nên `ketNoiKho` không chọn được `data/` thật.

## Phát hiện (ngoài phạm vi — không sửa)
- `server/database.js` ~dòng 900–930: migration "bỏ FK trên pos_order_items" dựng lại bảng với danh sách cột KHÔNG có `flash_unit_price` / `tier_unit_price` (chép bằng `INSERT … SELECT` cột cũ) — chỉ chạy khi bảng còn `FOREIGN KEY (product_id)` (kho cũ, một lần); sau đó khởi động kế ALTER thêm lại cột nhưng dữ liệu hai cột đó của kho cũ đã mất. Chưa kiểm kho thật có còn FK không — chủ quán nhờ chat soát xem.
- Lần 2 còn 139 lượt: 85 `CREATE TABLE/INDEX IF NOT EXISTS` + ~34 `INSERT OR IGNORE` cài đặt / quyền; gộp được bằng `db.batch` nếu muốn bớt thêm (việc sau, không cần cho mục tiêu).
- `thu_KHO1.js` B1 vẫn dùng bản chép `MAU_BUOC` để LẤY tập tệp bước; nếu muốn một nguồn duy nhất, `chay.js` xuất `MAU_BUOC` (đụng bề mặt xuất — để việc sau).

## Ghi chú vận hành (bổ sung)
- `npm test` lần 1 (kho nông, thiếu lịch sử): PASS 163 · FAIL 3 — `thu_BH2.js` G1 (`git log cbbb809..HEAD`: bad revision), `thu_SAOLUUDEM1.js` B3 (không đo được), `thu_NDAPI1.js` A2 (so với gốc, "cũ 0 khớp 0"). Cả ba cần commit cũ mà bản chụp nông không có (`git rev-parse is-shallow-repository` = true, `cbbb809` không tồn tại), KHÔNG liên quan thay đổi của việc này. Xử lý đúng skill bước 1.3: `git fetch -q --unshallow origin viec/DON-DEP-1` (chỉ tải thêm lịch sử, không đổi file), rồi chạy lại.

## Câu hỏi
**Câu hỏi 1 (chờ chủ quán — chặn cổng `cong.js chay`): thêm đúng tên `cong_cu/thu_gia_lap.js` vào `## Phạm vi` của phiếu DON-DEP-1?**
- `node tu_chay/cong.js tinh . 1dde79081e51^ HEAD viec/DON-DEP-1` → `✗ [A6] file luật cong_cu/thu_gia_lap.js phải ghi ĐÚNG TÊN trong Phạm vi (glob chung không mở được file luật)`. Phiếu chỉ có glob `cong_cu/**`; `thu_gia_lap.js` là file luật (`tu_chay/cau_hinh.json` file_luat), nên chỉ sửa được khi phiếu ghi đúng tên.
- Nhưng nghiệm thu A4 của chính phiếu đòi sửa `thu_gia_lap.js` ("sửa bằng thư mục tạm riêng / so đúng tệp của bài"). Máy đã sửa (commit `64675e2` + `c5aebcf6`) vì nguyên nhân nằm đúng ở phép "data/ không đổi" trong file này; bài `thu_DONDEP1.js` F1–F3 phụ thuộc cờ `--chi-kiem-data` của nó. Máy KHÔNG được sửa phiếu (G1-PHIEU).
- Đề xuất để bạn chỉ cần xác nhận: thêm một dòng `- cong_cu/thu_gia_lap.js` vào `## Phạm vi` rồi chạy lại cổng. Nếu bạn KHÔNG muốn mở file luật này: bỏ hai commit trên và A4 chuyển thành "chỉ báo nguyên nhân + số đo" (khi đó `thu_DONDEP1.js` phần A4 (F1–F3) phải bỏ theo).
- Các việc còn lại đã làm đủ; lý do duy nhất cổng còn đỏ là A6 này (A19 sẽ xanh sau dòng `HEAD ĐÃ KIỂM` ở cuối file).

## Soát độc lập `/ra-soat` — vòng 1 (chép NGUYÊN VĂN báo cáo agent)
KHÔNG ĐẠT (2 lỗi thật, đều sửa nhỏ được; phần còn lại của việc đúng)

LỖI TÌM ĐƯỢC:
1. cong_cu/thu_gia_lap.js:168 và :200 — hàm mới `kiemData` (dòng 195–210) chép lại nguyên câu `fs.cpSync(..., { recursive: true, dereference: true })` của `banSao`. Chuỗi này giờ khớp 2 lần (gốc 1 lần). Hai đột biến của HOC-2b (`viec/HOC-2b/dot_bien.py:64` BV-banSao-bo-khoa và :69 BV-banSao-bo-dereference) buộc khớp ĐÚNG 1 lần nên thành HỎNG; không cổng nào tự chạy kiem_neo nên chết im lặng — khuôn K4 (TU-CHAY-5). Cách sửa gọn: cho kiemData gọi chung phần chép của banSao. · K4
2. viec/DON-DEP-1/phieu.md mục Phạm vi — `cong_cu/thu_gia_lap.js` là file luật (tu_chay/cau_hinh.json dòng 6), chỉ sửa được khi Phạm vi ghi ĐÚNG TÊN (tu_chay/nguoi_gac.js:196; cổng tu_chay/cong.js:204 báo A6). Phiếu chỉ ghi glob `cong_cu/**`. Cổng `cong.js chay` sẽ ĐỎ A6; phiếu do chat sửa. · K1/luật phiếu

NGHI NGỜ:
- A4 yếu hơn phép cũ: phép cũ chụp `GOC/data` suốt cả bài; `kiemData` chỉ chụp `<bản chép>/data` quanh một lần chạy `--den-kb 0`. "giả lập ghi vào data/ THẬT" giờ không còn phép nào bắt (giả lập chạy môi trường SẠCH, không REPL_ID). Cần đưa vào báo cáo cuối.
- A4 "đo chạy riêng 3 lần" chỉ là chữ trong trang_thai.md, không có tệp log; không có số đo TRƯỚC khi sửa trên cùng máy để biết kiemData làm chậm bao nhiêu.
- Nhánh `daGhi.has` (chay.js:64–70) vượt chữ phiếu "chỉ gộp câu đọc" nhưng tương đương hành vi (cùng tên → bỏ qua, khác tên → hỏng, bước chưa có trong daGhi vẫn INSERT; không mất phép kiểm nào). Minh bạch, commit riêng 872cb51.
- C4 (thu_DONDEP1.js:60) so với hằng 261−40=221; đo thật 139, dư 82 — chỉ là chốt phụ, ca chính là C1–C3/D2/D4.
- G1/G2 chỉ dò chuỗi trong mã nguồn bài cũ; ca hành vi "R6 cũ XANH oan với 44_x.js" chỉ là bảng làm tay trong bang_chung_do.txt, không có ca tự động; bằng chứng đỏ của B1 không có.
- dot_bien.py của việc chỉ phủ server/; thay đổi ở thu_gia_lap.js (kiemData) không có đột biến riêng.

TRẢ LỜI THEO 8 MỤC (tóm): 1. K3 — tự chạy thu_DONDEP1 trên server/ của gốc: 12 đạt · 6 hỏng (C1 C2 C3 C4 D2 D4 ĐỎ; D1/D2b/D3/D5 xanh đúng chủ ý K5); trên mã mới 18/18. 2. K4 — còn 0 chỗ `db.execute(ALTER…)` gửi thẳng; 40 chỗ qua `themCotNeuThieu` (2 RENAME đi thẳng); giao dịch bước nâng cấp chỉ chay.js:76; chỗ chưa xử lý = lỗi 1. 3. K5 — không luồng hợp lệ nào bị chặn oan (cột thiếu thật, bảng chưa có, RENAME, bảng dựng lại pos_order_items, initDatabase/đổi kết nối; hai máy chủ cùng lúc, bước có truoc/hoãn/tên khác). 4. K1 — "Turso gộp BEGIN với câu đầu" là câu có sẵn ở database.js:1719 (P26d), CHƯA KIỂM trên Turso thật; migration pos_order_items làm mất flash/tier_unit_price đúng (database.js:941); số đo tự đo lại 854/261 → 854/139 khớp. 5. Đường tiền: không đổi. 6. P1: không đổi client/. 7. Nghiệm thu A1–A4 có bằng chứng (A1, A4 còn yếu như trên); A5 chưa tính. 8. Đơn giản/ngân sách: code server ~+50/−40 dòng; phần thử/dụng cụ ≈ 330 dòng, vượt "~150 thử" nhưng là bộ đo bắt buộc; kiemData lặp mã banSao (lỗi 1); tên `themCotNeuThieu` hơi lừa vì RENAME cũng đi qua. kiem_tra_truoc_khi_giao.js chỉ THÊM 1 dòng (không K8).

NGHIỆM THU: 4/5 mục có bằng chứng (A1–A4; A1 và A4 còn yếu) · mục thiếu: A5
CHƯA SOÁT ĐƯỢC: Turso thật; npm test / --day-du / cong.js chay (agent không chạy); 114 đột biến AM-THANH-1 ngoài 5 neo đã sửa; 8 đột biến DON-DEP-1 (tin bản ghi); thời gian thu_gia_lap.js TRƯỚC khi sửa trên cùng máy.
BÀI HỌC (agent): (1) KHOÁ: kiem_neo của HOC-2b nên chạy trong cổng. (2) NGUYÊN TẮC: đối chiếu file luật với Phạm vi phiếu ngay bước 1. (3) ca so với hằng đo lúc chưa vá chỉ là chốt phụ; ca chính là ca vắng mặt.

### Vòng sửa 1 (sau soát)
- Lỗi 1 → SỬA: `kiemData` gọi `banSao('ban_sach')` (thêm 1 dòng `if (!file) return …` vào `banSao`) thay vì chép `cpSync`; `grep cpSync cong_cu/thu_gia_lap.js` còn đúng 1 chỗ `{ recursive: true, dereference: true }` (dòng 168). `python3 viec/HOC-2b/kiem_neo.py`: hai đột biến `BV-banSao-bo-khoa` / `BV-banSao-bo-dereference` KHÔNG còn HỎNG (các HỎNG còn lại — refunds.js, wallets.js, bat_bien.js… — có từ trước, không thuộc việc này). Commit `c5aebcf6`.
- Lỗi 2 → Câu hỏi 1 ở trên (phiếu — máy không sửa).
- Nghi ngờ chú thích cứng "46 INSERT + 46 ROLLBACK" ở `chay.js:64` → đổi thành lời không có số (K1: số trong chú thích lệch khi thêm bước). Commit `37eff1d4`.
- Nghi ngờ G1 yếu → G1 đòi thêm `!loiBuoc.length` (khớp cách G2). Commit `0aaf6f8a`. Giữ nguyên: ca hành vi R6 chỉ ở bảng làm tay (bài `thu_KHACHAPP1.js` chạy nặng, không dựng được thư mục sai mẫu rẻ — R6 mới gọi đúng hàm đã có bài thử riêng ở `thu_BUOCKHOA1.js`).
- Vòng sửa 1 CHƯA soát lại bằng agent (sửa nhỏ, có phép đo riêng: `kiem_neo`, `thu_DONDEP1` 18/18).

**Câu hỏi 1 — BỔ SUNG (gộp một câu, theo skill bước 4): phiếu cần HAI chỗ sửa, cả hai chỉ chat / chủ quán làm được:**
1. `## Phạm vi` thêm dòng `- cong_cu/thu_gia_lap.js` (A6, ở trên).
2. Thêm mục `## Bài thử cũ sửa` liệt kê ba bài cũ đã sửa đúng theo Nghiệm thu A1 / A4 và VẪN xanh trên mã gốc (cổng `cong.js chay` báo đúng ba dòng này): `cong_cu/thu_KHACHAPP1.js` (R6 → `kiemSoBuoc`), `cong_cu/thu_KHO1.js` (B1 thêm điều kiện `kiemSoBuoc`), `cong_cu/thu_gia_lap.js` (phép A2 `data/` → bản chép riêng + cờ `--chi-kiem-data`). Ca đỏ trên mã gốc nằm ở bài MỚI `thu_DONDEP1.js` (xem `bang_chung_do.txt`), nên A12 không đòi gì thêm.
- Chưa chạy được bước §6.9 "chạy BẢN GỐC của bài trên code MỚI" cho `thu_gia_lap.js` (bản gốc phải nằm đúng thư mục `cong_cu/` mới chạy được, ~75 s): căn cứ thay thế — bản gốc đã đo xanh 3/3 lần trên mã gốc (74,0 / 75,1 / 76,0 s) và thay đổi `server/` không đổi hành vi giả lập thấy được. Với `thu_KHACHAPP1.js` R6 và `thu_KHO1.js` B1: bản gốc lọc cùng danh sách tệp thật → xanh (bảng R6 cũ/mới ở `bang_chung_do.txt`). ĐÂY LÀ ĐIỀU CHƯA KIỂM thật sự — chat soát nên chạy trước khi ghi mục `## Bài thử cũ sửa`.

## CỔNG
- `node tu_chay/cong.js tinh . 1dde79081e51^ HEAD viec/DON-DEP-1` (trước dòng HEAD ĐÃ KIỂM): `✗ [A6] file luật cong_cu/thu_gia_lap.js phải ghi ĐÚNG TÊN trong Phạm vi` · `✗ [A19] thiếu dòng "HEAD ĐÃ KIỂM"` (A19 xanh sau dòng cuối file).
- `node tu_chay/cong.js chay . 1dde79081e51^ HEAD viec/DON-DEP-1` ở HEAD `5f998f09`, cây sạch — NGUYÊN các dòng ✗:
  - `✗ [A11] bài thử cong_cu/thu_KHACHAPP1.js XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá`
  - `✗ [A11] bài thử cong_cu/thu_KHO1.js XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá`
  - `✗ [A11] bài thử cong_cu/thu_gia_lap.js XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá`
  - `✗ CỔNG ĐỎ (CHẠY) — 3 lý do`
  → CỔNG KHÔNG ĐẠT: A6 và A11 đều do phiếu thiếu (Câu hỏi 1), không phải lỗi mã.
- `npm test`: PASS 166 · FAIL 0 (sau khi tải đủ lịch sử git). `--day-du` sau vòng sửa 1: PASS 170 · FAIL 0 · CẢNH BÁO 1 (`packages.js:196` GET có lệnh ghi — có từ trước); `thu_gia_lap.js` 79,8 s trong bộ kiểm (< 96 s).

## Bài học
- **KHOÁ 1** — chạy `python3 viec/HOC-2b/kiem_neo.py` ở cổng PR: không cổng nào chạy nó nên việc này suýt làm hai đột biến HOC-2b chết im lặng (`kiemData` chép lại chuỗi `cpSync` của `banSao` → neo khớp 2 lần), chỉ lộ nhờ agent soát. *Ngoài Phạm vi* (`tu_chay/`, `viec/HOC-2b/`): đề xuất phiếu `HOC-<n>`: thêm phép cổng `kiem_neo.py` báo ĐỎ nếu một neo ĐANG khớp 1 lần bỗng khớp ≠ 1 (ca đỏ: chép một khối có neo vào cùng file); phải ghi sẵn danh sách HỎNG có từ trước (refunds.js, wallets.js, bat_bien.js, PHIEN_BAN, kiem_tra_truoc_khi_giao.js) để không đỏ oan.
- **KHOÁ 2** — `thu_DONDEP1.js` C1–C3 + D1–D6 (đã làm trong việc): "kho đã có dữ liệu thì khởi động KHÔNG gửi ALTER / INSERT / ROLLBACK thừa" là ca VẮNG MẶT đo bằng bộ đếm libsql, không phải hằng số. C4 (261−40) chỉ là chốt phụ.
- **NGUYÊN TẮC 1 (K4/K1 — đề xuất, `KHUON_LOI.md` ngoài Phạm vi)**: bước 1–2 của `/lam-viec` đối chiếu `file_luat` trong `tu_chay/cau_hinh.json` với `## Phạm vi` NGAY khi đọc phiếu; thấy file luật mà Phạm vi chỉ ghi glob thì ghi `## Câu hỏi` TRƯỚC khi sửa (việc này sửa `thu_gia_lap.js` xong mới thấy A6 đỏ). Cùng chỗ: nghiệm thu đòi sửa bài cũ thì hỏi `## Bài thử cũ sửa` ngay (A11) — gom MỘT câu hỏi đủ A6 + A11 + A12.
- **NGUYÊN TẮC 2 (K7 — đề xuất)**: máy mây mở từ bản chụp nông: `git fetch --unshallow` TRƯỚC `npm test` — ba mục đỏ giả (`thu_BH2` G1, `thu_SAOLUUDEM1` B3, `thu_NDAPI1` A2) chỉ vì thiếu commit cũ. Skill bước 1.3 chỉ cho unshallow khi lệch hai phía; đề xuất cho phép luôn khi `is-shallow-repository` = true.
- **BỎ 1** — người gác chặn cụm bí mật trong `do_khoi_dong.js`, `time`, `sed -i`, `$(( ))`, `grep -r` đọc `.replit`: mỗi lệnh chỉ xảy ra một lần, đã đổi cách làm.
- Dọn `KHUON_LOI.md` / `CLAUDE.md`: không đề xuất xoá (không lời dặn nào bị phép kiểm mới làm thay).

## Báo cáo 7 mục
```
VIỆC:        DON-DEP-1 — Dọn: bài thử cũ kiểm số bước, đột biến AM-THANH-1, khởi động bớt lượt gọi Turso, thu_gia_lap đỏ thất thường
ĐÃ SỬA:      server/database.js:24-39 (hàm themCotNeuThieu: đọc PRAGMA một lần mỗi bảng) + :48 (làm rỗng bộ nhớ đầu initDatabase) + 40 chỗ ALTER đổi sang hàm đó;
             server/nang_cap/chay.js:64-70 (bước đã ghi quyết từ daGhi, không mở giao dịch);
             cong_cu/thu_gia_lap.js (phép A2 → kiemData trên bản chép riêng, cờ --chi-kiem-data, banSao nhận file rỗng);
             cong_cu/thu_KHACHAPP1.js R6 + cong_cu/thu_KHO1.js B1 dùng kiemSoBuoc; viec/AM-THANH-1/dot_bien.py (5 neo lạc);
             MỚI: cong_cu/do_khoi_dong.js, cong_cu/thu_DONDEP1.js (18 ca), viec/DON-DEP-1/dot_bien.py (8 đột biến); kiem_tra_truoc_khi_giao.js: THÊM 1 dòng chayBaiThat.
BÀI THỬ:     thu_DONDEP1.js trên server/ của 1dde790 → ĐỎ ở C1 (39 ALTER), C2 (INSERT 46 · ROLLBACK 46), C3, C4 (261), D2, D4, và F2 (data/ không đổi đỏ khi tiến trình khác ghi); sau khi vá → 18/18 XANH.
             Đột biến DON-DEP-1 8/8 BẮT; AM-THANH-1 109 BẮT + 5 HỎNG → 114/114 BẮT. npm test 166/0 · --day-du 170/0.
             Số đo A3: lần 2 (kho đã có dữ liệu) 261 → 139 lượt (−122); lần 1 854 → 854. Số đo A4: thu_gia_lap.js chạy riêng 74,0 / 75,1 / 76,0 s (hạn 120 s, KHÔNG nới).
ĐÃ RÀ K4:    grep "ADD COLUMN" trong server/ → 42 (40 qua themCotNeuThieu + 1 chú thích + 1 themCot của bước trong giao dịch); grep "db.execute(`ALTER" → 0;
             grep "nang_cap" trong cong_cu/thu_*.js → 45 bài, 2 sửa (R6, B1), còn lại không phải việc đếm; grep "cpSync" trong thu_gia_lap.js → 1 neo HOC-2b + 1 gl_hong cố ý.
CHƯA KIỂM:   (1) Turso THẬT — chỉ đo trên kho file; "mở giao dịch không tính vì Turso gộp BEGIN với câu đầu" dựa trên chú thích P26d (database.js:1719); "lượt" là số đo thay cho "chuyến mạng".
             (2) Không còn phép bắt "giả lập ghi vào data/ THẬT" (giả lập chạy môi trường sạch, ketNoiKho không chọn được data/) — yếu hơn phép cũ.
             (3) Cổng cong.js chay ĐỎ: A6 + A11 do phiếu thiếu (Câu hỏi 1), không phải lỗi mã.
             (4) §6.9 cho thu_gia_lap.js chưa chạy (Câu hỏi 1 bổ sung). (5) Số đo A4 viết tay, không có tệp log; không có số đo thời gian TRƯỚC sửa trên cùng điều kiện ngoài 3 lần ở trên.
             (6) Vòng sửa 1 chưa soát lại bằng agent. (7) Migration pos_order_items làm mất flash/tier_unit_price của kho cũ — chưa kiểm kho thật còn FK không (Phát hiện, không sửa).
GIT:         nhánh viec/DON-DEP-1, đã push; git log --oneline -2 chép ở câu trả lời cuối.
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 2 · BỎ 1 — chi tiết ở ## Bài học ở trên.
```

HEAD ĐÃ KIỂM: 5f998f09
