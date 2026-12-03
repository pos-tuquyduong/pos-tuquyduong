# BUOC-KHOA-1 — kế hoạch

## Phần 1 · hàm kiểm `kiemSoBuoc` (A1)
- **A (chọn):** hàm thuần trong `server/nang_cap/chay.js`, nhận mảng tên tệp → mảng câu lỗi. Bỏ tệp không đuôi `.js` và `chay.js`; tệp `.js` không khớp
  `MAU_BUOC` → `tên sai mẫu NNN_<chữ thường, số, _>.js: <tệp>`; nhóm theo 3 số đầu, nhóm ≥ 2 tệp → `trùng số NNN: a.js, b.js`. ~12 dòng.
- B: tệp riêng `server/nang_cap/kiemSoBuoc.js` — thêm một tệp, bộ chạy phải loại thêm tên tệp đó khỏi phép kiểm. Dài hơn, bỏ.

## Phần 2 · bộ chạy (A3, A4) — `chayNangCap`
- **A (chọn):** đọc thư mục MỘT lần → `kiemSoBuoc` → có lỗi trả `{ hong: lỗi.join(' · ') }` TRƯỚC mọi câu ghi (trước cả CREATE pos_nang_cap). Thêm một
  hàm nhỏ `daChayTenKhac(query, so, ten)`: đọc `ten` đã ghi của số đó, khác tên tệp (so BẰNG `!==`) → câu lỗi
  `bước NNN đã chạy là <cũ>, tệp hiện là <mới> — đánh số lại`. Gọi ở HAI chỗ "số đã chạy" (K4 — đường song song):
  (1) INSERT đụng trùng khoá (sau rollback), (2) nhánh `truoc` (`SELECT 1 … continue` hiện tại) — bước có `truoc` mà số đã chạy với tên khác cũng phải
  hong, không bỏ qua im lặng. Cùng tên → bỏ qua như cũ. ~15 dòng đổi.
- B: chỉ vá chỗ (1) — ít hơn 3 dòng nhưng để nguyên đường (2) bỏ qua im lặng (K4). Bỏ.
- B': đổi khoá bảng sang (so, ten) — phiếu cấm đổi cấu trúc. Bỏ.

## Phần 3 · bộ kiểm (A2)
- **A (chọn):** một khối trong `kiem_tra_truoc_khi_giao.js` có hai dấu `// BUOC-KHOA-1 khối bước nâng cấp — đầu` / `— hết`: require `chay.js` theo
  `__dirname`, `kiemSoBuoc(readdirSync(GOC/server/nang_cap))`, `chac(...)` in nguyên câu lỗi. + một dòng `chayBaiThat('cong_cu/thu_BUOCKHOA1.js')`
  để bài thử chạy ở mọi `npm test`. ~8 dòng. Bài thử cắt đúng khối giữa hai dấu chạy với GOC giả (khuôn thu_TOCDO1 cắt khối).
- B: bộ kiểm tự viết lại phép trùng số — hai quy tắc ở hai chỗ (LUAT §2 "một quy tắc một hàm"). Bỏ.

## Phần 4 · chú thích (A5)
`server/middleware/auth.js:50`, `server/utils/gioiHanMatKhau.js:21`: "bước 044" → "bước 045". 2 dòng, chỉ chú thích.

## Ca thử `cong_cu/thu_BUOCKHOA1.js` (A6) — thư mục bước GIẢ trong mkdtemp + kho SQLite tạm (libsql, `beginTransaction`/`query` tự bọc — không nạp database.js)
| Ca | Nghiệm thu | Nội dung |
|---|---|---|
| C1 | A1 | `kiemSoBuoc(['001_a.js','002_b.js','chay.js','ghi.txt'])` → `[]` |
| C2 | A1 | hai tệp cùng số → đúng một câu `trùng số 002: 002_b.js, 002_c.js` (so BẰNG) ; ba tệp cùng số → một câu đủ 3 tên |
| C3 | A1 | `44_x.js`, `044-x.js`, `044_X.js`, `0440_x.js` → mỗi tệp một câu `tên sai mẫu` ; `chay.js`, `044_x.txt`, `README` → không lỗi |
| C3b| A1 | số chung 2 số đầu nhưng khác số thứ 3 (`010_a.js`,`011_b.js`) → KHÔNG trùng (bắt đột biến so 2 số) |
| C4 | A3 | thư mục `001_a`,`002_b`,`002_c` → hong chứa `trùng số 002`; pos_nang_cap KHÔNG tồn tại/rỗng; bảng của 001 KHÔNG tạo (bước nhỏ hơn cũng không chạy) |
| C5 | A3 | thư mục có `01_x.js` (tên sai) + bước hợp lệ → hong `tên sai mẫu`, không bước nào chạy |
| C6 | A3/K5 | thư mục hợp lệ 001..003 → hong null, đủ 3 dòng pos_nang_cap đúng tên, 3 bảng |
| C7 | K5 | chạy lại lần 2 → hong null, không chạy lại (bảng đếm không tăng) |
| C8 | A4 | kho đã ghi `002` = `002_cu`; thư mục `001_a`,`002_moi`,`003_c` → hong ĐÚNG câu `bước 002 đã chạy là 002_cu, tệp hiện là 002_moi — đánh số lại`; 003 không chạy |
| C8b| A4 | tên cũ là TIỀN TỐ của tên mới (`002_moi` đã ghi, tệp `002_moi_hon`) và ngược lại → vẫn hong (bắt đột biến `includes`) |
| C9 | A4/K5 | số đã ghi CÙNG tên → bỏ qua, hong null, bước sau chạy |
| C9b| A4/K4 | bước có `truoc` mà số đã ghi tên KHÁC → hong, `truoc` không được gọi; cùng tên → bỏ qua, `truoc` không gọi |
| C10| K5 | hai bộ chạy song song (hai kết nối riêng) cùng thư mục bước chậm → mỗi bước đúng 1 lần, không bên nào hong |
| C11| K5 | `database.js` thật `initDatabase()` trên kho tạm (chạy đủ thư mục THẬT `server/nang_cap`, khuôn thu_KHO1) → `layNangCapHong()` null, pos_nang_cap = số tệp bước thật, mỗi dòng đúng tên tệp; gọi `chayNangCap` lần nữa → hong null — đại diện quầy thật đang có pos_nang_cap đủ |
| C12| K5 | bước có `truoc` trả `{hoan}` vẫn hoãn: không ghi, không hong, bước sau chạy |
| C13| A2 | khối bộ kiểm cắt từ kiem_tra_truoc_khi_giao.js: GOC giả có trùng số → `chac` sai + ghi chú chứa đúng câu `trùng số 007`; GOC thật → `chac` đúng; không tìm thấy hai dấu → ca đỏ |
| C14| A2 | bộ kiểm có dòng `chayBaiThat('cong_cu/thu_BUOCKHOA1.js')` |

Ca C11 dùng kho thật đầy đủ (database.js thật trên kho tạm, khuôn thu_KHO1) thay cho data/pos_thu.db (không có ở máy mây).

## Đột biến (A7) `viec/BUOC-KHOA-1/dot_bien.py` — mỗi cái phải bị ≥ 1 ca bắt, đối chứng bản gốc xanh
- BV-goi-kiem: bỏ gọi kiemSoBuoc trong chayNangCap → C4/C5
- VS-kiem-sau-buoc-dau: kiểm sau khi đã chạy bước đầu → C4 (bảng 001 có)
- VS-so-2-so: nhóm theo 2 số đầu → C3b
- BV-so-ten: bỏ so tên ở trùng khoá → C8
- VS-includes: so tên bằng includes → C8b
- BV-phep-bo-kiem: xoá khối bộ kiểm → C13
- BV-ten-sai-mau: bỏ kiểm tên sai mẫu → C3/C5
- BV-so-ten-truoc: bỏ so tên ở nhánh truoc → C9b

## Luồng hợp lệ phải KHÔNG bị chặn (K5)
khởi động lại (C7) · hai máy cùng khởi động (C10) · bước hoãn (C12) · kho đã chạy đủ 40 tệp bước thật (C11 — dựng bằng bộ chạy mới; dữ liệu cũ của kho thử Replit CHƯA KIỂM, xem trang_thai.md) · thư mục có tệp không phải .js / chay.js (C1)
· mọi bài thử cũ gọi chayNangCap với thư mục giả (KHO1 B3–B8, KHACHAPP1 B7, KHO2a, KHAPI3 C4) — chạy lại qua `npm test`.

## Ngoài phạm vi / không làm
Không đổi database.js, không đổi khoá bảng, không thêm bước.
