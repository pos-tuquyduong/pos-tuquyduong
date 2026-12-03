# BUOC-KHOA-1 — kế hoạch

## Phần 1 · hàm kiểm `kiemSoBuoc` (A1)
- **A (chọn):** hàm thuần trong `server/nang_cap/chay.js`, nhận mảng tên tệp → mảng câu lỗi. Bỏ tệp không đuôi `.js` và `chay.js`; tệp `.js` không khớp
  `MAU_BUOC` → `tên sai mẫu NNN_<chữ thường, số, _>.js: <tệp>`; nhóm theo 3 số đầu, nhóm ≥ 2 tệp → `trùng số NNN: a.js, b.js`. ~12 dòng.
- B: tệp riêng `server/nang_cap/kiemSoBuoc.js` — thêm một tệp, bộ chạy phải loại thêm tên tệp đó khỏi phép kiểm. Dài hơn, bỏ.

## Phần 2 · bộ chạy (A3, A4) — `chayNangCap` (đã khớp code sau vòng sửa 1 — vòng sửa 4 viết lại mục này)
- **A (chọn):** đọc thư mục MỘT lần → `kiemSoBuoc` → có lỗi trả `{ hong: lỗi.join(' · ') }` TRƯỚC mọi câu ghi (trước cả CREATE pos_nang_cap).
  Sau CREATE: đọc `SELECT so, ten FROM pos_nang_cap` MỘT lần vào Map `daGhi`; hàm trong `soDaChay(so, ten)`: lấy tên đã ghi từ Map, số chưa có
  trong Map (máy kia vừa ghi) thì đọc lại đúng số đó; cùng tên (so BẰNG `===`) → `'bo_qua'`, tên khác → câu lỗi
  `bước NNN đã chạy là <cũ>, tệp hiện là <mới> — đánh số lại`, chưa có → null. Gọi ở HAI chỗ "số đã chạy" (K4 — đường song song):
  (1) INSERT đụng trùng khoá (sau rollback), (2) nhánh `truoc` (thay `SELECT 1 … continue` cũ). Cùng tên → bỏ qua như cũ.
  (Bản kế hoạch đầu: hàm `daChayTenKhac(query, so, ten)` đọc từng số — đổi ở vòng sửa 1 theo gợi ý soát lần 1: bỏ ~40 câu đọc mỗi lần khởi động.)
- B: chỉ vá chỗ (1) — để nguyên đường (2) bỏ qua im lặng (K4). Bỏ.
- B': đổi khoá bảng sang (so, ten) — phiếu cấm đổi cấu trúc. Bỏ.

## Phần 3 · bộ kiểm (A2)
- **A (chọn):** một khối trong `kiem_tra_truoc_khi_giao.js` có hai dấu `// BUOC-KHOA-1 khối bước nâng cấp — đầu` / `— hết`: require `chay.js` theo
  `__dirname`, `kiemSoBuoc(readdirSync(GOC/server/nang_cap))`, `chac(...)` in nguyên câu lỗi. + một dòng `chayBaiThat('cong_cu/thu_BUOCKHOA1.js')`
  để bài thử chạy ở mọi `npm test`. ~8 dòng. Bài thử cắt đúng khối giữa hai dấu chạy với GOC giả (khuôn thu_TOCDO1 cắt khối).
- B: bộ kiểm tự viết lại phép trùng số — hai quy tắc ở hai chỗ (LUAT §2 "một quy tắc một hàm"). Bỏ.

## Phần 4 · chú thích (A5)
`server/middleware/auth.js:50`, `server/utils/gioiHanMatKhau.js:21`: "bước 044" → "bước 045". 2 dòng, chỉ chú thích.

## Ca thử `cong_cu/thu_BUOCKHOA1.js` (A6) — 24 ca, khớp bài thật (vòng sửa 4)
Ca A1 gọi thẳng `kiemSoBuoc`. Ca bộ chạy: thư mục bước GIẢ (số 9xx) trong mkdtemp + `database.js` thật trên kho SQLite tạm (khuôn thu_KHO1; C10 nạp
bản database.js thứ hai = máy thứ hai). Bước giả ghi vào bảng đếm `thu_dem`.
| Ca | Nghiệm thu | Nội dung |
|---|---|---|
| C1 | A1 | `['001_a.js','002_b.js','chay.js','ghi.txt','003_c.js']` → `[]` |
| C2 | A1 | `001_a, 002_c, 002_b` → đúng `['trùng số 002: 002_b.js, 002_c.js']` |
| C2b| A1 | ba tệp số 007 + `008_d` → một câu đủ 3 tên |
| C3 | A1 | `44_x.js`, `044-x.js`, `044_X.js`, `0440_x.js`, `x_044.js`, `045_x.JS` → mỗi tệp đúng một câu `tên sai mẫu NNN_ten.js: <tệp>` |
| C3c| A1 | `chay.js`, `044_x.txt`, `README`, `044_x.js.truoc_X`, `ghichu.md` → không lỗi |
| C3b| A1 | `010_a, 011_b, 012_c` (chung 2 số đầu) → KHÔNG trùng |
| C11| K5 | `initDatabase()` trên kho mới (đủ thư mục THẬT): `layNangCapHong()` null, số dòng ≥ số tệp không `truoc`, số tệp ≥ 40, mỗi dòng đúng tên tệp cùng số, mọi tệp không `truoc` có dòng |
| C11b| K5 | chạy lại bộ chạy trên thư mục thật → hong null |
| C4 | A3 | `901_a, 902_b, 902_c` → hong đúng `trùng số 902: 902_b.js, 902_c.js` |
| C4b| A3 | không dòng pos_nang_cap 901–902, bảng `thu_901` không có, `thu_dem` rỗng (bước số nhỏ hơn cũng không chạy) |
| C5 | A3 | `903_a` + `04_x.js` → hong đúng `tên sai mẫu NNN_ten.js: 04_x.js`, không bước nào chạy |
| C6 | A3/K5 | `911..913` + `ghichu.txt` → hong null, ghi đúng tên, đếm `[911,912,913]` |
| C7 | K5 | chạy lại → hong null, không chạy lại |
| C8 | A4 | đã ghi 922=`922_cu`; `921_a, 922_moi, 923_c` → hong đúng câu, chỉ 921 chạy |
| C8b| A4 | 932: ghi `932_moi`, tệp `932_moi_hon`; 933: ghi `933_moi_hon`, tệp `933_moi` → cả hai hong đúng câu (bắt `includes`) |
| C8c| A4 | bước 981 tự ghi dòng 982=`982_khac` SAU lúc bộ chạy đọc bảng; `982_moi` đụng khoá → đọc lại → hong đúng câu, 982 + 983 không chạy |
| C9 | A4/K5 | đã ghi 942=`942_b` cùng tên → bỏ qua, đếm `[941,943]`, hong null |
| C9b| A4/K4 | bước có `truoc`, 952 đã ghi `952_cu` → hong đúng câu, `truoc` không gọi, 953 không chạy |
| C9c| A4/K5 | bước có `truoc`, 955 đã ghi cùng tên → bỏ qua, `truoc` không gọi, 956 chạy |
| C10| K5 | hai bộ chạy song song (hai database.js) cùng thư mục bước chậm 961–962 → mỗi bước đúng 1 lần, không bên nào hong |
| C12| K5 | bước `truoc` trả `{hoan}` → không ghi, không hong, bước sau chạy |
| C13| A2 | khối bộ kiểm cắt giữa hai dấu, GOC giả có `007_b, 007_c` → một phép SAI, ghi chú đúng `trùng số 007: 007_b.js, 007_c.js` (không có khối → ca đỏ) |
| C13b| A2 | khối bộ kiểm trên GOC thật → một phép ĐÚNG |
| C14| A2 | dòng `chayBaiThat('cong_cu/thu_BUOCKHOA1.js');` đứng đầu dòng (không bị chú thích `//`) |

Ca C11 thay MỘT PHẦN phép kho thử data/pos_thu.db (không có ở máy mây) — phần dữ liệu cũ CHƯA KIỂM, xem trang_thai.md.

## Đột biến (A7)
Danh sách THẬT (11 tên, ca bắt) ở `trang_thai.md` mục "Chỗ vá → đột biến" và `dot_bien.py` — danh sách nháp 8 tên ở bản kế hoạch đầu đã thay (vòng sửa 2).

## Luồng hợp lệ phải KHÔNG bị chặn (K5)
khởi động lại (C7) · hai máy cùng khởi động (C10) · bước hoãn (C12) · kho đã chạy đủ 40 tệp bước thật (C11 — dựng bằng bộ chạy mới; dữ liệu cũ của kho thử Replit CHƯA KIỂM, xem trang_thai.md) · thư mục có tệp không phải .js / chay.js (C1)
· mọi bài thử cũ gọi chayNangCap với thư mục giả (KHO1 B3–B8, KHACHAPP1 B7, KHO2a, KHAPI3 C4) — chạy lại qua `npm test`.

## Ngoài phạm vi / không làm
Không đổi database.js, không đổi khoá bảng, không thêm bước.
