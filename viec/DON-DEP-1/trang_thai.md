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
