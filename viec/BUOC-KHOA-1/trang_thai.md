# BUOC-KHOA-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- nhánh: viec/BUOC-KHOA-1 · cây sạch
- HEAD ae1a346 · FETCH_HEAD ae1a346 (bằng nhau, không kéo)
- git log --oneline -3:
  - ae1a346 PHIEU: BUOC-KHOA-1 — khoa trung so buoc nang cap (bo kiem chan + bo chay dung on ao thay vi bo qua im lang) (Opus, viec ha tang chay thang) — chu quan dong y 03.12 06:46 — chat ban 45
  - e098d91 Merge pull request #133 from pos-tuquyduong/viec/AM-THANH-SUA-1
  - b834488 Merge pull request #132 from pos-tuquyduong/viec/BAO-MAT-POS-1
- Kho nông → `git fetch -q --unshallow origin viec/BUOC-KHOA-1` để có đủ lịch sử cho bằng chứng A4 (không đổi file).
- 03.12: máy chủ phiên khởi động lại giữa lúc agent soát lần 1 đang chạy — báo cáo mất, đã khởi chạy lại agent soát (không tính là một vòng).

## Bằng chứng điều kiện bật A4 (K1) — sửa ở vòng 1 (bản đầu ghi SAI "đổi tên → RỖNG": lệnh chạy lúc kho còn NÔNG)
`origin/main` không có trong kho cục bộ (người gác chỉ cho fetch nhánh việc); HEAD = main e098d91 + commit phiếu, lịch sử đầy đủ sau unshallow.
1. MỌI commit KỂ CẢ commit ghép (vòng sửa 2 — bản vòng 1 thiếu `-m` nên bỏ sót đổi tên trong commit ghép):
   `git log -m --diff-filter=RD --name-status HEAD -- server/nang_cap` → 5 lần đổi tên, KHÔNG lần xoá nào (dòng R, bỏ trùng):
   ```
   @21529572 Ghep viec/GIAO-DIEN-4b (#115, gom MATKHAU-1 #114) vao viec/KH-MUA-2 — chat ban 43: buoc nang cap 0
   @44cfb86b Ghep main 9d63f722 (#130 AM-THANH-1, #131 GIAO-DIEN-5) vao viec/BAO-MAT-POS-1 — doi buoc nang cap
   @58940277 KHO-3a: doi so buoc 031/032 (GIAO-3 da dung 030); monThu.js + 1 dong dungMonThu o 46 bai cu (Cau 1)
   @ada0b639 KHACH-APP-1: doi buoc 021 -> 022 (021 thuoc GIAO-1); ...
   R080	server/nang_cap/038_giao_app.js	server/nang_cap/039_giao_app.js
   R081	server/nang_cap/044_phien_nhan_vien.js	server/nang_cap/045_phien_nhan_vien.js
   R083	server/nang_cap/030_ban_theo_kho.js	server/nang_cap/031_ban_theo_kho.js
   R088	server/nang_cap/021_chep_dang_ky_qr.js	server/nang_cap/022_chep_dang_ky_qr.js
   R094	server/nang_cap/031_ten_mon_sx.js	server/nang_cap/032_ten_mon_sx.js
   ```
   Cả năm nằm trên NHÁNH việc, trước khi gộp vào main. Ngoài ra các nhánh đang mở từng dùng 044 (044_sua_nguyen_lieu / 044_xoa_tai_khoan /
   044_thong_bao — nay dành 046–049, theo phiếu).
2. Đường MAIN (first-parent, mỗi PR một commit gộp): `git log -m --first-parent --diff-filter=RD --name-status HEAD -- server/nang_cap | grep -c .` → `0`.
   `git log -m --first-parent --name-status HEAD -- server/nang_cap` bỏ dòng `M` → chỉ dòng `A`, mỗi tệp đúng một lần: 40 tệp bước + `chay.js`
   (từ `001_kho.js` #49 KHO-1 29.10 tới `045_phien_nhan_vien.js` #132 02.12). `ls server/nang_cap | grep -c '^[0-9]'` → `40` (không có 008, 010, 011, 015, 016).
→ Trên main, không số nào từng mang hai tên → A4 bật `hong` cho mọi số (không ngoại lệ console.error). Quầy thật (Render + Turso) chỉ an toàn
  theo kết luận này NẾU Render chỉ triển khai main — máy chưa đọc được cấu hình triển khai (CHƯA KIỂM).
- Kho thử Replit `data/pos_thu.db`: KHÔNG có trong máy mây (`ls data/` → không có thư mục) → phép phiếu đòi (chạy bộ chạy mới trên bản sao kho thử)
  **CHƯA KIỂM**. Rủi ro cụ thể: kho thử từng chạy một nhánh TRƯỚC khi nhánh đó đổi số thì còn dòng tên cũ — 21='021_chep_dang_ky_qr',
  30='030_ban_theo_kho', 31='031_ten_mon_sx', 38='038_giao_app', 44='044_phien_nhan_vien' / '044_sua_nguyen_lieu' / '044_xoa_tai_khoan' /
  '044_thong_bao' — → bộ chạy mới báo hỏng "đánh số lại" → đường kho trên Replit trả 503 (quầy vẫn mở). Kiểm trước khi gộp, trên Replit:
  `SELECT so, ten FROM pos_nang_cap ORDER BY so` rồi so từng dòng với tên tệp `server/nang_cap/<ten>.js` của main (mọi dòng phải trùng tên tệp
  cùng số; nhất là 21, 30, 31, 38, 44). Ca C11 thay thế MỘT PHẦN: kho tạm dựng bằng `initDatabase()` (bộ chạy MỚI)
  chạy đủ 40 tệp bước thật, rồi chạy lại → không hỏng — chứng minh tên ghi = tên tệp hiện tại, KHÔNG chứng minh dữ liệu cũ của kho thử.

## Rà A5 (chú thích "bước 0NN")
`grep -rnE "(bước|Bước) ?0[0-9]{2}" server --include=*.js` (trừ chính tệp bước) → 29 dòng; đối chiếu bảng / cột nêu trong câu với tệp bước
(grep tên bảng trong tệp bước tương ứng): sai đúng 2 — `server/middleware/auth.js:50` và `server/utils/gioiHanMatKhau.js:21` ghi "bước 044" cho cột
`phien_so` của pos_users, thật là `045_phien_nhan_vien.js:9`. Dạng "nâng cấp 0NN" / "nang_cap/0NN" (8 dòng) đều khớp. Các chỗ "bước 044" ở
`utils/amThanh.js:3`, `routes/am-thanh.js:3` nói về pos_am_thanh = đúng 044.

## Góp ý của agent soát kế hoạch (bước 3) — đã xử lý
- Chú thích đầu chay.js còn ghi "đụng khoá … bỏ qua bước" → đã sửa cho khớp hành vi mới.
- Không có ca đi qua database.js khi kiemSoBuoc hỏng (database.js không đổi, hong → nangCapHong → 503 đã có thu_KHO1 B3/B9) → CHƯA KIỂM.
- Ý gộp ca (C3b vào C2, C14 vào C13): giữ tách để mỗi đột biến có đúng một ca bắt (K3).

## Chỗ vá → đột biến (A7) — `python3 viec/BUOC-KHOA-1/dot_bien.py` (commit bba83f61): ĐỐI CHỨNG XANH 24/0 · TỔNG 11 · BẮT 11 · SỐNG 0 · HỎNG 0 · LẠC 0
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| chay.js gọi kiemSoBuoc trước mọi câu ghi | BV-GOI-KIEM | C4 |
| (như trên — thứ tự) | VS-KIEM-SAU-BUOC-DAU | C4b |
| kiemSoBuoc nhóm theo 3 số | VS-SO-2-SO | C3b |
| kiemSoBuoc bắt tên sai mẫu | BV-TEN-SAI-MAU | C3 |
| kiemSoBuoc nhận đuôi .JS hoa | VS-DUOI-CHI-THUONG | C3 |
| soDaChay ở nhánh trùng khoá | BV-SO-TEN | C8 |
| soDaChay so tên BẰNG | VS-INCLUDES | C8b |
| soDaChay đọc lại số chưa có trong bản đọc đầu | VS-BO-DOC-LAI | C8c |
| soDaChay ở nhánh truoc (K4) | BV-SO-TEN-TRUOC | C9b |
| phép bộ kiểm | BV-PHEP-BO-KIEM | C13 |
| bộ kiểm chạy bài thử | BV-NOI-BO-KIEM | C14 |

Tên đột biến: BV-GOI-KIEM, VS-KIEM-SAU-BUOC-DAU, VS-SO-2-SO, BV-SO-TEN, VS-INCLUDES, VS-BO-DOC-LAI, VS-DUOI-CHI-THUONG, BV-SO-TEN-TRUOC, BV-TEN-SAI-MAU, BV-PHEP-BO-KIEM, BV-NOI-BO-KIEM

## Soát lần 1 (/ra-soat, agent độc lập) — KHÔNG ĐẠT (lỗi nhẹ, hồ sơ) — tóm tắt báo cáo
- LỖI 1: trang_thai ghi `--diff-filter=R … → RỖNG` — sai (2 commit đổi tên trên nhánh: 58940277, ada0b639); kết luận main vẫn đúng — K1.
- LỖI 2: "44 tệp bước" — sai, là 40 — K1.
- LỖI 3: "45 bước bằng bộ chạy CŨ (C11)" — sai: 40 bước, C11 dựng bằng bộ chạy MỚI — K1.
- LỖI 4: phép kho thử data/pos_thu.db không làm được mà không ghi CHƯA KIỂM kèm rủi ro — K1/K5.
- NGHI NGỜ: kho thử Replit có thể còn dòng 021/030/031 tên cũ (→ 503 kho Replit) · +40 SELECT mỗi lần khởi động (soDaChay) · nhánh null của
  soDaChay không có ca · C14 chỉ dò chuỗi (chú thích hoá vẫn xanh) · `044_x.JS` lọt kiemSoBuoc · dòng pos_nang_cap mồ côi (ngoài phạm vi).
- NGHIỆM THU: 7/8 — thiếu A4 (phần chứng minh trong hồ sơ).
- ĐƠN GIẢN: đọc pos_nang_cap MỘT lần vào Map thay vì SELECT mỗi bước.
- BÀI HỌC: KHOÁ — dòng "Bằng chứng" phải dán đầu ra lệnh nguyên văn; NGUYÊN TẮC K1 — bằng chứng "trên main" nói rõ phạm vi (first-parent hay mọi
  commit) và liệt kê thứ bị loại; ca thay thế cho phép thử phiếu đòi phải ghi CHƯA KIỂM kèm rủi ro.

## Vòng sửa 1 (commit bba83f61 + hồ sơ)
- Hồ sơ: mục "Bằng chứng điều kiện bật A4" viết lại với đầu ra lệnh nguyên văn, đủ hai phạm vi (mọi commit / first-parent), 40 tệp; kho thử → CHƯA KIỂM + rủi ro + câu SQL.
- chay.js: đọc `SELECT so, ten FROM pos_nang_cap` MỘT lần đầu bộ chạy vào Map; số chưa có trong Map (máy kia vừa ghi) mới đọc lại đúng số đó → bỏ ~40 câu
  đọc mỗi lần khởi động mà A4 vẫn kiểm đúng lúc INSERT đụng khoá như phiếu viết (ca mới C8c + đột biến VS-BO-DOC-LAI).
- kiemSoBuoc nhận đuôi `.js` không phân biệt hoa thường → `045_x.JS` thành lỗi "tên sai mẫu" (C3 + VS-DUOI-CHI-THUONG).
- C14 so dòng đứng đầu dòng (`/^chayBaiThat\('cong_cu\/thu_BUOCKHOA1\.js'\);/m`) — chú thích hoá không qua mặt được.
- Nhánh null của soDaChay (số không có trong Map, đọc lại vẫn không có) — trên SQLite / Turso dòng của máy kia đã commit trước khi INSERT báo trùng khoá
  nên nhánh này nhiều khả năng không bao giờ tới → **CHƯA KIỂM** (không có ca, không đột biến).
- Không làm: dời cả phép A4 lên trước vòng lặp (đổi hành vi phiếu ghi "khi INSERT đụng trùng khoá … bước sau không chạy" — C8 khoá bước 921 vẫn chạy).

## Kiểm (bước 6) — sau vòng sửa 1
- `node cong_cu/thu_BUOCKHOA1.js`: 24/24
- `node kiem_tra_truoc_khi_giao.js --day-du`: PASS 160 · FAIL 0 · CẢNH BÁO 1 (packages.js:196 route GET có lệnh ghi — có từ trước, không thuộc việc này)
- Ngân sách: chay.js ~+33 dòng (gồm 6 dòng chú thích), bộ kiểm +9, chú thích 2 → ~44 dòng code (phiếu ~40); bài thử ~200 dòng.

## Phát hiện
- Khởi động: mỗi bước đã chạy vẫn tốn BEGIN + INSERT hỏng + ROLLBACK (như trước việc này, ~40 lượt gọi Turso mỗi lần Render thức). Có thể bỏ bằng
  Map đã đọc (soDaChay trước khi mở giao dịch) — đổi đường khởi động, chưa đo thời gian thật trên Turso → đề xuất việc sau, chủ quán quyết.
- `cong_cu/thu_KHACHAPP1.js` (ca R6), `thu_KHO1.js:158`, `thu_KHODONVI1.js:152`, `thu_AMTHANH1.js` tự chép regex bước (`/^\d{3}_/`, MAU_BUOC) — quy tắc ở
  nhiều chỗ; nay đã có `kiemSoBuoc` xuất ra. Đổi bài cũ cần mục `## Bài thử cũ sửa` → không làm trong việc này, đề xuất việc sau.
- Dòng pos_nang_cap MỒ CÔI (số cũ không còn tệp vì bước đã dời sang số mới chưa dùng) → bước dời chạy lại lần hai mà không báo. Ngoài phạm vi phiếu
  (phiếu chỉ khoá "số đã chạy với tên khác"); đề xuất việc sau: bộ chạy so `ten` đã ghi với tệp có cùng TÊN (bỏ 3 số) ở số khác.

## Soát lần 2 (/ra-soat, agent độc lập) — KHÔNG ĐẠT, chỉ lỗi NHẸ trong hồ sơ — tóm tắt báo cáo
- Code, bài thử, đột biến đúng; vòng sửa 1 không gây lỗi mới. Người soát tự chạy lại: bài 24/24, gốc 15/23 hỏng (thoát 1), đột biến 11/11 BẮT
  (đối chứng 24/0), `--day-du` PASS 160 · FAIL 0 · CẢNH BÁO 1.
- LỖI 1 (NHẸ, K1/K4): câu SQL kho thử bỏ sót số 044 (044_phien_nhan_vien và các nhánh 044_* đang mở).
- LỖI 2 (NHẸ, K1): "MỌI commit" mà lệnh không có `-m` → bỏ sót đổi tên trong commit ghép (44cfb86).
- LỖI 3 (NHẸ, K1): ke_hoach.md — C11 hứa "=" mà bài so ">="; danh sách đột biến cũ (8 tên, VS-kiem-sau-buoc-dau ghi C4 thay vì C4b) lệch dot_bien.py (11 tên).
- NGHI NGỜ: C14 không bắt dòng nằm trong `/* */` hay `if (0) {}` (chấp nhận, C13 chạy thật khối) · nhánh `cu === undefined` CHƯA KIỂM (đã ghi) ·
  Render chỉ triển khai main? CHƯA KIỂM (đã ghi).
- NGHIỆM THU: 8/8 có bằng chứng (phần kho thử của A4 CHƯA KIỂM, ghi đúng luật).
- ĐƠN GIẢN (không bắt buộc): gọi soDaChay một lần trước `if (buoc.truoc)` cho mọi bước → bỏ ~40 lần mở giao dịch + INSERT hỏng mỗi lần khởi động.
- BÀI HỌC: NGUYÊN TẮC K4 — câu kiểm dữ liệu cũ phải liệt kê MỌI số từng mang hai tên, kể cả đổi trong commit ghép (`git log -m`); KHOÁ (đề xuất) —
  hồ sơ ghi "MỌI commit" phải dán lệnh có `-m`; ke_hoach bị trang_thai thay thì sửa ke_hoach cùng commit.

## Vòng sửa 2 (chỉ hồ sơ — không đổi code)
- Mục bằng chứng A4: lệnh có `-m`, dán nguyên 5 lần đổi tên; mục rủi ro kho thử liệt kê 21, 30, 31, 38, 44 (+ các nhánh 044_* đang mở), câu kiểm
  đọc CẢ bảng và so với tên tệp main.
- ke_hoach.md: C11 ghi đúng phép ">=" của bài; danh sách đột biến trỏ sang bảng ở trang_thai.md (11 tên, ca bắt thật).
- Không làm gợi ý "gọi soDaChay trước `if (buoc.truoc)` cho mọi bước": bỏ BEGIN + INSERT cho bước đã chạy là đổi đường khởi động mà phiếu ghi
  "Cùng tên → bỏ qua như hôm nay" — để chủ quán quyết ở việc sau (ghi Phát hiện).

## Soát lần 3 (/ra-soat, agent độc lập) — KHÔNG ĐẠT, chỉ lỗi NHẸ trong hồ sơ — tóm tắt báo cáo
- Code, bài thử, đột biến, bằng chứng git đúng (người soát tự chạy lại: bài 24/24; `--goc` 15/23 hỏng thoát 1; đột biến 11/11 đối chứng 24/0;
  `git log -m` 5 đổi tên / 4 commit, first-parent 0; 41 dòng A = 40 bước + chay.js; A5 29 dòng, chỉ 2 chỗ sai đã sửa; `--day-du` 160/0/1).
- LỖI (NHẸ, K4/K1): ke_hoach.md:9-12 còn tả `daChayTenKhac(query, so, ten)` đọc từng số (code là `soDaChay` + Map); :26 ghi "không nạp database.js"
  (C10, C11 nạp thật); bảng ca thiếu C2b, C3c, C8c, C9c, C13b, C3 thiếu `x_044.js`/`045_x.JS`, C4/C8 ghi số 001/002 thay vì 901/902/922.
- NGHI NGỜ (không tính lỗi): rollback hai lần nếu soDaChay ném sau rollback — vô hại (database.js rollback nuốt lỗi) · SELECT đầu bộ chạy nằm ngoài
  try như CREATE / `SELECT 1` cũ (không mới) · câu kiểm kho thử "mọi dòng trùng tên tệp main" khắt khe hơn cần với số của nhánh đang mở (an toàn).
- NGHIỆM THU: 8/8.
- BÀI HỌC: NGUYÊN TẮC K4 — lần soát chỉ ra hồ sơ "lệch bài thử" thì so TOÀN BỘ bảng ca + mô tả hàm với code thật; KHOÁ (đề xuất) — sau mỗi vòng sửa
  đổi code, grep ke_hoach.md tìm mọi tên hàm / ca đã đổi.

## Vòng sửa 4 (LUAT §6.5 — lần soát cuối chỉ còn lỗi NHẸ, không tiền / điểm / ví / bảo mật / ngoài Phạm vi) — chỉ hồ sơ
(Vòng 3 không có: lần soát 3 là lần soát cuối của 3 vòng; vòng sửa đánh số theo luật.)
- ke_hoach.md: viết lại Phần 2 theo code thật (`soDaChay` + Map đọc một lần, đọc lại số chưa có); bảng ca viết lại đủ 24 ca đúng tên, đúng số 9xx,
  đúng cách dựng (database.js thật, C10 hai bản database.js), C3 đủ 6 tệp.
- Không đổi code / bài thử / đột biến → bài thử, đột biến không cần chạy lại; vẫn chạy lại `--day-du` và cổng ở bước 11.4.
SOÁT LẦN CUỐI: chat soát thay
