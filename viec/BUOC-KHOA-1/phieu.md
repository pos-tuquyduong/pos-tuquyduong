# BUOC-KHOA-1 — Khoá trùng số bước nâng cấp dữ liệu: bộ kiểm chặn trước khi gộp + bộ chạy dừng ồn ào thay vì bỏ qua im lặng

<!-- Phiếu do chat POS soạn 03.12.2026 07:20 (bàn 45, main e098d91a). Máy: Claude Code · OPUS (chạm đường khởi động máy chủ). Việc HẠ TẦNG → chạy thẳng,
     không chờ duyệt kế hoạch (LUAT §7). Chủ quán đồng ý 03.12 06:46: "hãy làm để đơn giản hoá và triệt để vấn đề".
     VÌ SAO: 02.12 lỗi trùng số bước lặp 4 lần — 044_am_thanh (main) với 044_phien_nhan_vien (BAO-MAT-POS-1), 044_sua_nguyen_lieu (KHO-SUA-LOAT-1),
     044_xoa_tai_khoan (XOA-TK-1), 044_thong_bao (THONG-BAO-1). Chỉ lộ nhờ chat soát; bài thử từng việc gọi `buoc.chay` trực tiếp nên KHÔNG bắt được.
     CHAT ĐÃ ĐỌC (main e098d91a): server/nang_cap/chay.js — khoá pos_nang_cap là SỐ (`so INTEGER PRIMARY KEY`, dòng 32); INSERT trùng khoá → `laTrungKhoa`
     → rollback + `continue` (dòng 44–48): bước trùng số bị BỎ QUA IM LẶNG. Bước hỏng → `{ hong }` → database.js:40–41 ghi `nangCapHong` → đường kho 503,
     quầy vẫn mở (database.js:21). MAU_BUOC dòng 20. Số đang dùng / dành: 044 am_thanh · 045 phien_nhan_vien (main) · 046 XOA-TK-1 · 047 THONG-BAO-1 ·
     048 DONG-Y-1 · 049 KHO-SUA-LOAT-1 (PR #134) — việc này KHÔNG thêm bước nâng cấp. -->

## Mục tiêu
Hai bước cùng số KHÔNG BAO GIỜ lên được quầy, và nếu lọt thì máy chủ báo to thay vì bỏ qua im lặng. Đơn giản: một hàm kiểm, dùng chung cho bộ kiểm và bộ chạy.

## Nghiệm thu
- A1 MỘT hàm thuần `kiemSoBuoc(danhSachTep)` (đặt trong chay.js, xuất ra) → danh sách lỗi: hai tệp khớp MAU_BUOC cùng 3 số đầu → "trùng số NNN: a.js, b.js".
  Tệp trong server/nang_cap/ trông như bước nhưng KHÔNG khớp MAU_BUOC (vd `44_x.js`, `044-x.js`, `044_X.js`) → cũng là lỗi (bước viết sai tên sẽ không bao giờ chạy).
  Trừ `chay.js` và tệp không đuôi .js.
- A2 **Bộ kiểm** (`kiem_tra_truoc_khi_giao.js`): THÊM một phép gọi `kiemSoBuoc` trên thư mục thật → đỏ, in đúng câu lỗi. Chạy ở `npm test` (cổng PR và commit đều chặn).
- A3 **Bộ chạy** `chayNangCap`: TRƯỚC vòng lặp gọi `kiemSoBuoc` → có lỗi thì trả `{ hong: '<câu lỗi>' }` và KHÔNG chạy bước nào (không ghi pos_nang_cap) — đúng
  đường hỏng sẵn có (kho 503, quầy vẫn mở, log ❌).
- A4 **Bộ chạy — số đã chạy với tên khác:** khi INSERT đụng trùng khoá, đọc `ten` đã ghi của số đó; khác tên tệp hiện tại → `{ hong: 'bước NNN đã chạy là <ten cũ>,
  tệp hiện là <ten mới> — đánh số lại' }` và dừng. Cùng tên → bỏ qua như hôm nay (khởi động lại / hai máy cùng lúc không đổi hành vi).
  **ĐIỀU KIỆN BẬT A4 (K1, bắt buộc làm trước):** chứng minh bằng lịch sử git rằng trên main CHƯA từng có tệp bước nào bị đổi tên / đổi số sau khi đã vào main
  (`git log --diff-filter=R --name-status origin/main -- server/nang_cap` + so tên tệp hiện tại với mọi lần thêm tệp). Có dù một trường hợp → với số đó A4 chỉ
  `console.error` (không hong), ghi Phát hiện; KHÔNG được để quầy thật báo hỏng oan. Ghi bằng chứng vào trang_thai.md. Kho thử data/pos_thu.db: chạy bộ chạy mới
  trên bản sao kho thử → không hong.
- A5 Dọn chú thích sai (K1): `server/middleware/auth.js` và `server/utils/gioiHanMatKhau.js` còn ghi "bước 044" cho cột phiên nhân viên — đúng là 045. grep cả
  `server/` tìm mọi câu "bước 0NN" trỏ sai tệp.
- A6 `cong_cu/thu_BUOCKHOA1.js` (thư mục bước GIẢ trong thư mục tạm + kho SQLite tạm, không đụng server/nang_cap thật) — ĐỎ trên gốc. Ca: hai tệp cùng số → hong,
  pos_nang_cap rỗng, bước số nhỏ hơn cũng KHÔNG chạy · tên sai mẫu → lỗi · không trùng → chạy đủ như cũ · chạy lại lần 2 → không hong, không chạy lại (K5) · số đã
  ghi tên khác → hong, bước sau không chạy · số đã ghi cùng tên → bỏ qua (K5) · hai bộ chạy song song cùng thư mục → mỗi bước một lần, không hong (K5, khuôn thu_KHO1)
  · bước có `truoc` hoãn vẫn hoãn như cũ (K5) · phép bộ kiểm đỏ trên thư mục giả có trùng, xanh trên thư mục thật.
- A7 Đột biến (VS- + BV-, đối chứng): bỏ gọi kiemSoBuoc trong chayNangCap · kiểm sau khi đã chạy bước đầu · so 2 số thay vì 3 · bỏ so tên ở trùng khoá · so tên
  bằng `includes` · bỏ phép bộ kiểm · bỏ kiểm tên sai mẫu.
- A8 `npm test`, `--day-du`, `/ra-soat`, `node tu_chay/cong.js chay` ĐẠT. Không giao diện → không thử tay.

## Phạm vi
- viec/BUOC-KHOA-1/**
- server/nang_cap/chay.js
- kiem_tra_truoc_khi_giao.js
- cong_cu/thu_BUOCKHOA1.js
- cong_cu/thu_*.js
- server/middleware/auth.js
- server/utils/gioiHanMatKhau.js
- server/**/*.js

## Ngân sách
~40 dòng code + ~250 dòng thử. `server/**/*.js` trong Phạm vi CHỈ để sửa chú thích "bước 0NN" sai (A5) — không đổi dòng code nào ngoài chay.js.
**Phương án đơn giản nhất đã xét:** một hàm thuần dùng chung bộ kiểm + bộ chạy; không đổi khoá bảng pos_nang_cap, không thêm bảng / cột, không đổi cách gọi ở database.js.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG thêm / đổi tên / đổi số bước nâng cấp nào; KHÔNG sửa tệp NNN_*.js (trừ chú thích nếu A5 chỉ ra).
- KHÔNG đổi database.js; KHÔNG làm máy chủ thoát (process.exit / throw ra ngoài) — chỉ trả `{ hong }`.
- KHÔNG gộp, KHÔNG đụng main. Gộp TRƯỚC tối CN 06.12 (để các nhánh gộp tối CN bị chặn nếu còn trùng số).
