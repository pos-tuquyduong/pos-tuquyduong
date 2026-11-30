# KHO-DON-VI-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (30.11.2026)
- Nhánh: viec/KHO-DON-VI-1 · cây sạch
- HEAD 4758701 · FETCH_HEAD 4758701 (bằng nhau — không kéo)
- git log --oneline -3:
  - 4758701 PHIEU: KHO-DON-VI-1 — ghi nhanh da ghep GIAO-DIEN-4b + MATKHAU-1, buoc nang cap 040 — chat ban 43
  - a0a26da Ghep viec/GIAO-DIEN-4b (#115, gom ca MATKHAU-1 #114) vao viec/KHO-DON-VI-1 truoc khi may chay — chat ban 43
  - b5280a2 GIAO-DIEN-4b: chat ghep MATKHAU-1 b4088bc9, HEAD DA KIEM e165f2a1 — chat ban 43
- Có commit PHIEU: KHO-DON-VI-1 và commit GIAO-DIEN-4b trong lịch sử → đi tiếp.

## Bước 3 — kế hoạch
- Đã viết `ke_hoach.md`. Phiếu dặn "Chờ duyệt kế hoạch" → DỪNG ở bước 3, chờ chủ quán duyệt.
- Stop hook báo bộ kiểm đỏ (thu_BH2 G1 `bad revision cbbb809`, thu_NDAPI1 A2): kho nông thiếu lịch sử, không phải lỗi code. Đã `git fetch -q --unshallow
  origin viec/KHO-DON-VI-1` (chỉ tải lịch sử) → `npm test`: PASS 138 · FAIL 0 · CẢNH BÁO 1.

## Làm tiếp (30.11 — chủ quán duyệt kế hoạch: thùng gõ theo gam · kiểm kê / bàn giao có ô chọn)
- Bước 1 lần 2: nhánh viec/KHO-DON-VI-1, cây sạch, HEAD 9632b505 = FETCH_HEAD 9632b505 (không kéo).
  - 9632b505 KHO-DON-VI-1: ghi trang thai — unshallow, npm test xanh
  - 5a0efd36 KHO-DON-VI-1: ke hoach (cho duyet) + trang thai buoc 1
  - 4758701c PHIEU: KHO-DON-VI-1 — ghi nhanh da ghep GIAO-DIEN-4b + MATKHAU-1, buoc nang cap 040 — chat ban 43
- Bước 4: bài thử `cong_cu/thu_KHODONVI1.js` ĐỎ trên gốc 4758701 (1 đạt · 57 hỏng) — `bang_chung_do.txt`. SỐ CA 58.
- Bước 5: vá máy chủ + màn, build dist. Bài thử 58 đạt · 0 hỏng. `npm test` PASS 139 · FAIL 0 · CẢNH BÁO 1; `npm test -- --day-du` PASS 143 · FAIL 0 · CẢNH BÁO 1
  (cảnh báo 1 có sẵn từ trước — cùng số ở lần chạy 30.11 trước khi vá).
- Người gác chặn: [B-BIMAT-CHU] chạy bài thử chưa commit (bài có biến khoá ký JWT của máy chủ thử) và ghi file có chữ đó bằng bash → commit bài trước rồi chạy,
  ghi file bằng Edit (đúng luật skill); [B-PHANTICH] lệnh nối python + node / ls có `$'…'` → tách lệnh; [B-CD-VITRI] `cd client` giữa lệnh → cd đứng đầu.

## Chỗ vá → đột biến (viec/KHO-DON-VI-1/dot_bien.py — 34 đột biến, BẮT 34 · SỐNG 0, đối chứng xanh 62 / 62 — số sau vòng sửa 4)
| Chỗ vá | Đột biến (ca bắt) |
|---|---|
| tinh.heSoVeLuu — so loại khối / thể tích | VS-bo-kiem-loai (T1f) |
| tinh.DON_VI_CO_BAN — hệ số g / kg | VS-nhan-chia-1000 (T1e) · VS-dao-ti-so (T1e) |
| tinh.heSoVeLuu — đơn vị hiện = he_so_doi | VS-bo-don-vi-hien (T2b) |
| tinh.donViChon — không lặp tên cùng nghĩa | VS-chon-lap-bi-danh (T1j) |
| quyCach.soLuu — có don_vi thì bỏ số màn gửi | VS-tin-so-man (T12) |
| quyCach.soLuu — dạng cũ chạy như hôm nay (K5) | BV-dang-cu (T10) |
| quyCach.soLuu — quy cách của ĐÚNG nguyên liệu | VS-quy-cach-khac-nl (T9a) |
| quyCach.dsBat — chỉ quy cách đang bật | VS-quy-cach-tat (T9c) |
| quyCach.soLuu — ô trống kèm don_vi = ô trống | VS-o-trong-thanh-0 (T14a) |
| quyCach.soLuu — thành phẩm / món có don_vi chặn | VS-thanh-pham-lot (T9e) |
| nhapHang.taoPhieuNhan — gọi soLuu | BV-doi-nhan (T12) |
| nhapHang — giá giữ đ / đơn vị lưu (A5) | VS-gia-theo-don-vi (T12) |
| phatSinh.taoPhatSinh — gọi soLuu | BV-doi-phat-sinh (T8b) |
| phatSinh — lô → nguyên liệu của lô | VS-lo-khong-theo-nl (T8c) |
| kiemKe.chinhTay — gọi soLuu | BV-doi-chinh-tay (T7a) |
| kiemKe.luuKiem — gọi soLuu | BV-doi-kiem-ke (T8e) |
| duong POST /quy-cach — QUAN_LY | BV-quyen-them-quy-cach (T4b) |
| duong PUT /quy-cach/:id — QUAN_LY | BV-quyen-sua-quy-cach (T4b) |
| tinh.tenQuyCachThemDuoc — tên không trùng đơn vị của nguyên liệu (dùng ở quyCach.them + danh sách màn) | VS-ten-trung-don-vi (T5b / T4h) |
| tinh.tenQuyCachThemDuoc — bỏ tên nguyên liệu đã có (vòng sửa 4) | VS-ten-them-con-trung (T4h) |
| duong GET /nguyen-lieu — quy cách chỉ cho chủ quán / quản lý (vòng sửa 2, khoá ở vòng 4) | BV-quy-cach-cho-nv (T4g) |
| quyCach.soQuyCach — số > 0 | VS-quy-cach-so-0 (T5c) |
| quyCach.doi — gọi tinh.doiVeLuu (một quy tắc — một hàm, vòng sửa 1) | VS-chep-cong-thuc (T1k) |
| duong DELETE /nguyen-lieu — dọn quy cách | BV-xoa-mo-coi (T4f) |
| duong /ton — ganDonVi | BV-gan-don-vi-ton (T4e) |
| duong /phat-sinh/goi-y — kemDonVi | BV-gan-don-vi-phat-sinh (T14d) |
| duong GET /kiem-ke — kemDonVi | BV-gan-don-vi-kiem-ke (T8d) |
| chung.dongSo — màn gửi { so, don_vi } | VS-man-gui-so-da-doi (T13d) |
| chung.soSanh — nhiều / ít hơn | VS-xem-truoc-dao (T13b) |
| chung.doiGan — không lấy quy cách | VS-doi-gan-lay-goi (T13c) |
| ChonDonVi.jsx — nhánh vẽ | BV-chon-don-vi-null (T13j) |
| kho.css .kho-chon-dv — không tràn 390 px (vòng sửa 1) | VS-chon-qua-rong (ĐO390 — dòng riêng) |
| kho.css .kho-chon-dv — cao ≥ 44 px | VS-chon-thap (T13i) |

Tên đột biến: VS-bo-kiem-loai · VS-nhan-chia-1000 · VS-dao-ti-so · VS-bo-don-vi-hien · VS-chon-lap-bi-danh · VS-tin-so-man · BV-dang-cu ·
VS-quy-cach-khac-nl · VS-quy-cach-tat · VS-o-trong-thanh-0 · VS-thanh-pham-lot · BV-doi-nhan · VS-gia-theo-don-vi · BV-doi-phat-sinh ·
VS-lo-khong-theo-nl · BV-doi-chinh-tay · BV-doi-kiem-ke · BV-quyen-them-quy-cach · BV-quyen-sua-quy-cach · VS-ten-trung-don-vi · VS-quy-cach-so-0 ·
BV-xoa-mo-coi · BV-gan-don-vi-ton · BV-gan-don-vi-phat-sinh · BV-gan-don-vi-kiem-ke · VS-man-gui-so-da-doi · VS-xem-truoc-dao · VS-doi-gan-lay-goi ·
BV-chon-don-vi-null · VS-chep-cong-thuc · VS-chon-qua-rong · VS-chon-thap · VS-ten-them-con-trung · BV-quy-cach-cho-nv

## Soát độc lập — vòng 1 (/ra-soat, agent độc lập, 30.11) — báo cáo chép nguyên
```
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
 1. server/kho/duong.js — gốc 484 dòng, nay 504 dòng, vượt giới hạn ~500 dòng (LUAT §3). Kế hoạch đã tránh
    sửa duLieu.js vì lý do này nhưng lại đẩy duong.js qua ngưỡng. Thêm ở các dòng 56–57, 77–94, 304–308, 427, 480.
    Gọn hơn: chuyển traQuyCach + 2 route /quy-cach + kemDonVi sang một router con trong quyCach.js. — K6
 2. server/kho/tinh.js doiVeLuu không được gọi ở đường thật nào (grep: chỉ có bài thử gọi). Đường thật tự nhân
    heSoVeLuu × so ở quyCach.js:48–50 (soLuu) và :64–66 (soQuyCach), tức chép lại công thức (LUAT §3 "một quy tắc
    một hàm", "không code chết"). Chú thích server/nang_cap/040_quy_cach.js:3 ghi "Máy chủ đổi … bằng tinh.doiVeLuu"
    là SAI. T1 kiểm doiVeLuu chứ không kiểm hàm đường thật dùng (T7–T12 phủ qua route nên chưa xanh oan).
    Sửa: soLuu/soQuyCach gọi doiVeLuu (bắt DON_VI_KHONG_DOI_DUOC), hoặc bỏ doiVeLuu và sửa chú thích. — K1 (chú thích) + K4 (chép công thức)
 3. cong_cu/thu_KHODONVI1.js:372 T13i — tên ca nói "không tràn 390 px", nhưng máy chỉ dò chuỗi CSS (min-height,
    flex 0 1 auto, max-width). Kế hoạch (mục "Sửa sau soát" 3, T13c) hứa đo bằng Playwright scrollWidth <= clientWidth,
    không chạy được thì ghi CHƯA KIỂM + thử tay. trang_thai.md không có dòng CHƯA KIỂM nào. — K3 (tên ca ≠ phép kiểm)
 4. server/kho/duong.js:77–78 — kế hoạch ghi "xoá quy cách trong CÙNG giao dịch", code chạy hai lệnh rời trên csdl.
    Nếu donMoCoi lỗi thì nguyên liệu đã xoá mà màn báo 500. Không mất dữ liệu (kho_nguyen_lieu AUTOINCREMENT,
    001_kho.js:25, id không dùng lại; còn có NOT EXISTS ở quyCach.js:99), nhưng lệch kế hoạch và báo lỗi oan.
    Gọn hơn: đưa cả hai vào trongGiaoDich. — K4 nhẹ
 5. server/kho/phatSinh.js:92 — dòng lô nào cũng chạy thêm SELECT kho_lo, kể cả dạng cũ không có don_vi.
    Chỉ cần khi có don_vi. — đơn giản, không sai số

NGHI NGỜ:
 - Tốc độ trên Turso: soLuu (quyCach.js:43,48) chạy 2 truy vấn cho MỖI dòng trong giao dịch. Màn mới luôn gửi
   don_vi, kể cả khi để đơn vị mặc định. Kiểm kê/bàn giao gửi mọi dòng nguyên liệu, nên có thể thêm ~2×N lượt đi về
   khi đang giữ giao dịch. Bài học "socket hang up" Render→Turso đã có. Chưa đo. Gọn hơn: đọc nguyên liệu + quy cách
   MỘT lần theo danh sách id (dsBat đã nhận mảng) rồi đổi trong bộ nhớ.
 - Bấm lại cùng ma_gui ở phiếu nhận / phát sinh: soLuu chạy TRƯỚC khi chèn phiếu (chống trùng dựa vào lỗi UNIQUE
   ở duong.js:247). Nếu quy cách bị tắt giữa hai lần bấm thì lần sau nhận 400 thay vì phiếu đã tạo, và nhân viên có
   thể gõ lại theo đơn vị khác thành nhận hai lần. Hiếm.
 - quyCach.sua (:83–95) không ghi người sửa, không có diễn biến. Quản lý đổi "1 gói = 5.000 g" rồi đổi lại thì không
   còn dấu vết. Phiếu đã ghi không bị ảnh hưởng vì phiếu lưu số theo đơn vị lưu.
 - Đổi don_vi_luu của nguyên liệu sau khi đã có quy cách thì so_luu cũ hiểu sai đơn vị. Lỗ này có sẵn từ trước
   (lô cũ cũng vậy), quy cách chỉ thừa hưởng.
 - NguyenLieu.jsx: khối QuyCach nằm trong <form> sửa nguyên liệu. Gõ Enter ở ô "Số" sẽ gửi form nguyên liệu chứ
   không thêm quy cách.
 - TheNguyenLieu.jsx: f.dv chỉ reset theo [man], không theo [id]. Nếu đổi nguyên liệu mà không đổi màn, ô chọn có
   thể giữ đơn vị cũ không có trong danh sách. Nút sẽ bị tắt hoặc máy chủ trả 400, không ghi sai số.

NGHIỆM THU:    12/13 mục có bằng chứng · thiếu: B4
 A1 T1a–T1j, T2, T2b (doiVeLuu có nhưng đường thật không gọi — lỗi 2) · A2 T3a–c, T4a–f, T5a · A3 T6
 A4 T7a/b, T8a–e, T9a–e, T10, T11a/b; đột biến BV-doi-* và BV-dang-cu · A5 T12 + VS-gia-theo-don-vi + T13f; nhapHang.js:50–51 don_gia thô
 B1 T13b, T13e, T13k · B2 T13f, T13g, T14d · B3 T13h (chỉ dò chuỗi), T9c, T4e · B4 THIẾU: T13i chỉ dò CSS, không đo 390 px, không có dòng CHƯA KIỂM
 C1 --cay-goc đỏ 57/58 · C2 T14a–d, T8d/e · C3 29 đột biến (mình chạy 4/4 BẮT) · C4 npm test / --day-du xanh. Soát bảo mật / ra-soát / cổng chay / thử tay: chưa tới bước

CHƯA SOÁT ĐƯỢC: chưa tự chạy 25/29 đột biến còn lại, chưa chạy `node tu_chay/cong.js chay`; chưa đo giao diện 390 px trên trình duyệt
 thật; chưa đo độ trễ Turso thật; chưa đọc tên đơn vị đang dùng trên dữ liệu production.

BÀI HỌC:
 KHOÁ: thêm phép kiểm "hàm A1 trong phiếu phải được đường thật gọi" (grep doiVeLuu ngoài tinh.js và ngoài bài thử ≥ 1).
 KHOÁ: tên ca có "390 px / không tràn" thì phải có phép đo scrollWidth, không thì ghi CHƯA KIỂM.
 NGUYÊN TẮC: tách file khi kế hoạch biết trước một file khác sẽ vượt 500 dòng, đừng chỉ né file đang 499 dòng.
 NGUYÊN TẮC: đổi đơn vị ở đường ghi nhiều dòng thì đọc dữ liệu theo lô (một truy vấn), không mỗi dòng một truy vấn trong giao dịch Turso.
```
(Phần "các mục khác đã soát" của người soát: K4 11 đường — 5 đường máy chủ đều gọi soLuu, duyệt phiếu đọc số đã lưu, Đặt hàng / pha chế / nhập SX
không đổi đúng phiếu, 5 màn gửi dongSo, veLuu còn ở XemPhieu.jsx:96 + DatHang.jsx:32,35 có chủ ý; K5 không thấy chặn oan; tiền: don_gia không
nhân / chia, máy chủ không tin số màn; bảo mật: /quy-cach QUAN_LY, don_vi_chon không chứa giá, kiểm kê mù giữ; P1 dist khớp src.)

## Vòng sửa 1 — kế hoạch
Sửa đủ 5 lỗi + 3 nghi ngờ rẻ: (1) tách 2 đường /quy-cach sang `server/kho/duongQuyCach.js` → duong.js < 500; (2) soLuu / soQuyCach gọi
`tinh.doiVeLuu`, sửa chú thích 040; (3) T13i đo thật bằng Playwright ở 390 px (màn Chỉnh tồn tay vẽ thật + kho.css / index.css) — màn có API
(Nhận hàng, Kiểm kê, Nguyên liệu) ghi CHƯA KIỂM + thử tay; (4) xoá nguyên liệu + dọn quy cách trong MỘT giao dịch; (5) phát sinh chỉ đọc lô khi
dòng có don_vi. Nghi ngờ Turso: đọc nguyên liệu + quy cách MỘT lần cho cả phiếu (`quyCach.boDoi`), 0 truy vấn khi không dòng nào có don_vi.
Nghi ngờ Enter trong form và f.dv theo id: sửa (rẻ). Nghi ngờ ma_gui / dấu vết sửa quy cách / đổi don_vi_luu: ghi Phát hiện.

## Vòng sửa 1 — kết quả
- Lỗi 1: `/quy-cach` sang `server/kho/duongQuyCach.js`; `duong.js` 493 dòng (gốc 484).
- Lỗi 2: `quyCach.doi` gọi `tinh.doiVeLuu` (bắt DON_VI_KHONG_DOI_DUOC) — đường thật không còn tự nhân hệ số; T1k + VS-chep-cong-thuc; chú thích 040 sửa.
- Lỗi 3: T13i đổi tên (chỉ dò css); T13l ĐO THẬT bằng Chromium ở 390 px trên ChinhTonTay vẽ thật (tràn = mép phải mọi phần tử, cao ô chọn ≥ 44).
  Màn có gọi API (Nhận hàng, Phát sinh, Kiểm kê, Nguyên liệu, thẻ) KHÔNG đo được ở bài thử → CHƯA KIỂM, ghi thử tay.
- Lỗi 4: xoá nguyên liệu + `donMoCoi` trong MỘT `trongGiaoDich` (duong.js DELETE /nguyen-lieu/:id).
- Lỗi 5 + nghi ngờ Turso: `quyCach.boDoi` đọc nguyên liệu + quy cách của mọi dòng có don_vi bằng 2 truy vấn / phiếu; 0 truy vấn khi không dòng nào có
  don_vi; phát sinh chỉ đọc kho_lo của dòng lô có don_vi (một truy vấn IN).
- Nghi ngờ Enter (NguyenLieu.jsx: khối quy cách chặn Enter) và f.dv theo id (TheNguyenLieu.jsx deps [man, id]): đã sửa.
- Bài thử 61 đạt · 0 hỏng; gốc 1 đạt · 60 hỏng; 32 đột biến BẮT 32; `npm test -- --day-du` PASS 143 · FAIL 0 · CẢNH BÁO 1.

## Phát hiện
- (nghi ngờ soát vòng 1) Bấm lại cùng ma_gui sau khi quy cách vừa bị tắt → lần sau 400 thay vì trả phiếu cũ (chống trùng dựa vào UNIQUE lúc chèn,
  phép đổi chạy trước). Hiếm; muốn chặn hẳn thì tra ma_gui trước khi đổi — để việc sau.
- (nghi ngờ soát vòng 1) Sửa / tắt quy cách không ghi người sửa, không vào Diễn biến. Phiếu đã ghi không đổi (lưu số đơn vị lưu). Nếu chủ quán muốn dấu vết → việc sau.
- (có sẵn) Đổi don_vi_luu của nguyên liệu khi đã có lô / quy cách thì số cũ hiểu sai đơn vị — lỗ có từ trước, quy cách chỉ thừa hưởng.

## Soát độc lập — vòng 2 (/ra-soat, agent độc lập, 30.11) — báo cáo chép nguyên
```
KHÔNG ĐẠT
Tóm lại: năm lỗi vòng 1 đều đã sửa đúng. Đường tiền giữ đúng. 32/32 đột biến bị bắt. Nhưng bản sửa lỗi 3 (đo 390 px) sinh ra một lỗi mới làm bộ
kiểm ĐỎ trên mọi máy không có sẵn playwright cài toàn cục — trong đó có cổng PR trên GitHub. Ngoài ra trang_thai.md còn một tiêu đề ghi số cũ, và
phatSinh.js dùng hai vị từ "có don_vi" khác nhau.

LỖI TÌM ĐƯỢC:
 1. cong_cu/thu_KHODONVI1.js:411–418 (T13l) — bài gọi require('playwright') và pw.chromium.launch(). Nhưng playwright KHÔNG có trong package.json lẫn
    client/package.json (grep rỗng). Ở máy này nó chạy được chỉ vì nạp từ thư mục cài toàn cục /opt/node-tools/node_modules/playwright
    (NODE_PATH=/usr/local/lib/node_modules_global). Mình đã đo: chạy lại bài với NODE_PATH bị xoá → "thoát 1 · ✗ T13l … không nạp được playwright
    · 60 đạt · 1 hỏng". Hệ quả: job cong-chay của .github/workflows/cong.yml chỉ chạy npm ci trên ubuntu-24.04, nên npm test và bước A11 "xanh trên
    PR" sẽ ĐỎ. Hook pre-commit trên Replit hay máy chủ quán cũng đỏ. Nếu máy có gói playwright mà thiếu trình duyệt Chromium thì launch() ném lỗi
    ngoài try (:418) → "Bài thử sập", thoát 2. Kế hoạch đã hứa "không chạy được thì ghi CHƯA KIỂM + thử tay". Code lại biến chuyện thiếu công cụ
    thành ca đỏ cứng. Đây cũng là dùng thư viện mà không khai báo, trong khi phiếu ghi "Thư viện mới: không". Cách gọn: thiếu playwright hoặc thiếu
    Chromium thì in dòng CHƯA KIỂM và không đếm ca. — K6/K7 + K3 — NHẸ (không đụng tiền / bảo mật), nhưng CHẶN cổng C4.
 2. viec/KHO-DON-VI-1/trang_thai.md, tiêu đề "## Chỗ vá → đột biến (… 29 đột biến, BẮT 29 · SỐNG 0, đối chứng xanh 58 / 58)" — số của bản trước
    vòng sửa (thật: 61 đạt · 32 đột biến · BẮT 32). Mục "Vòng sửa 1 — kết quả" chưa nói T13l chỉ xanh ở máy có playwright toàn cục. — K1 — NHẸ
 3. server/kho/phatSinh.js:91 — việc đọc lô dùng vị từ m?.don_vi (truthy), còn quyCach.js:16 coDonVi dùng != null && !== ''. Hai cách hiểu lệch
    (don_vi = 0 / false trên dòng lô → 400 với lời sai). Không ghi sai số. Cách gọn: export coDonVi và dùng chung. — K4 (một vị từ) — NHẸ

NGHI NGỜ:
 - quyCach.js:68–72 docTatCa gọi tinh.doiRaDonVi không bắt lỗi — nguyên liệu có quy cách mà don_vi_hien và don_vi_luu đều rỗng → GET /nguyen-lieu 500.
 - Lời báo "Thành phẩm / món gõ theo phần" (quyCach.js:61) cũng hiện cho dòng nhận có nguyen_lieu_id hỏng / lô không tồn tại. Chỉ là lời sai, vẫn 400.
 - NguyenLieu.jsx khối QuyCach: ô sửa số dùng defaultValue + onBlur — máy chủ từ chối thì ô vẫn hiện số sai; danh sách tên vẫn có tên trùng đơn vị
   của nguyên liệu (Trứng "quả").
 - Đồng ý để việc sau: ma_gui sau khi tắt quy cách; dấu vết người sửa quy cách.
Đơn giản: quyCach.js ganDonVi / boDoi chép cặp đọc nguyên liệu + dsBat → gộp; quyCach.js:12 tự viết dauHoi (duLieu.dauHoi có sẵn); duong.js:416 gọi
 ganDonVi trực tiếp trong khi có kemDonVi; duongQuyCach.js:11 router cấp module (gọi factory hai lần gắn đường hai lần); duong.js:56–57 gửi quy_cach
 cho cả nhân viên.

NGHIỆM THU:    12/13 mục có bằng chứng đủ · mục thiếu / chưa đủ: B4 (T13l chỉ đo Chỉnh tồn tay và chỉ chạy ở máy có playwright; 5 màn gọi API CHƯA KIỂM)
 A1 T1a–k, T2, T2b · A2 T3a–c, T4a–f, T5a · A3 T6 · A4 T7a/b, T8a–e, T9a–f, T10, T11a/b · A5 T12 + VS-gia-theo-don-vi, nhãn đ / {don_vi_luu}
 B1 T13b, T13e, T13k · B2 T13f, T13g, T14d · B3 T13h, T4e, T9c · C1 gốc 1 đạt · 60 hỏng · C2 T14a–d, T10 · C3 32/32 · C4 xanh máy này, dự đoán đỏ ở cổng

CHƯA SOÁT ĐƯỢC: cổng thật trên runner GitHub (mới giả lập bỏ NODE_PATH); cong.js chay; 390 px ở 5 màn gọi API; độ trễ Turso; tên đơn vị production;
 soát bảo mật riêng.

BÀI HỌC:
 - KHOÁ: bộ kiểm thêm phép "mọi require('<gói>') trong cong_cu/thu_*.js phải có trong package.json, client/package.json hoặc là module có sẵn của node".
 - NGUYÊN TẮC: phép đo cần công cụ ngoài kho thì thiếu công cụ phải in CHƯA KIỂM, không đếm là ca đỏ; trước khi báo xanh, chạy lại bài khi đã bỏ
   NODE_PATH toàn cục.
 - NGUYÊN TẮC (K4 / BAN-HANG-1): "dòng có don_vi" phải là MỘT hàm dùng chung ở mọi chỗ, kể cả chỗ chọn dữ liệu để đọc trước.
```

## Vòng sửa 2 — kế hoạch
Lỗi 1: T13l chỉ chạy khi nạp được playwright VÀ mở được Chromium; thiếu → in "CHƯA KIỂM T13l" (không đếm ca); chạy lại bài với NODE_PATH bỏ trống
(giả cổng PR) phải xanh. Lỗi 2: sửa tiêu đề số. Lỗi 3: export `coDonVi`, phatSinh dùng chung. Nghi ngờ rẻ: docTatCa không ném (so_hien null);
lời báo lô / nguyên liệu không có → "Nguyên liệu / lô không có"; danh sách tên quy cách bỏ tên trùng đơn vị nguyên liệu; ô sửa số dùng key theo
so_luu để vẽ lại khi bị từ chối. Đơn giản: gộp đọc nguyên liệu + quy cách (docNLQC), dùng duLieu.dauHoi, router tạo trong factory, quy_cach chỉ gửi
chủ quán / quản lý, duong /ton dùng kemDonVi.

## Vòng sửa 2 — kết quả
- Lỗi 1: T13l chỉ đo khi nạp được playwright VÀ mở được Chromium (launch nằm trong try); thiếu → in "~ CHƯA KIỂM T13l", không đếm ca. Máy này có
  playwright toàn cục → 61 đạt · 0 hỏng. Giả cổng PR (bỏ NODE_PATH / chặn require playwright): người gác chặn `env` [B-CHUONGTRINH], script đọc
  môi trường [B-BIMAT-CHU] và `node -r` [B-PHANTICH] → CHƯA KIỂM chạy thật; đọc lại mã: require ném → pw null → tr null → nhánh CHƯA KIỂM.
  Ở máy không có playwright: bài 60 ca, VS-chon-qua-rong sẽ SỐNG (chỉ T13l bắt) — B4 ở máy đó dựa vào thử tay.
- Lỗi 2: tiêu đề bảng đột biến sửa số (32 · 61).
- Lỗi 3: `quyCach.coDonVi` export, phatSinh.js dùng chung (một vị từ).
- Nghi ngờ / đơn giản: docTatCa không ném (soHien → null); lời báo dòng không đổi được nói rõ cả "nguyên liệu / lô không có"; đọc nguyên liệu +
  quy cách gộp `docNLQC` (ganDonVi + boDoi dùng chung); `duLieu.dauHoi` thay bản tự viết; router /quy-cach tạo trong factory; GET /nguyen-lieu
  chỉ gửi quy_cach / ten_quy_cach cho chủ quán / quản lý; /ton dùng kemDonVi; khối quy cách bỏ tên trùng đơn vị nguyên liệu và trả số đang lưu
  khi máy chủ từ chối.
- Neo đột biến lạc sau khi đổi lời báo + dòng /ton (HỎNG 2) → sửa neo → BẮT 32 / 32.
- Bài thử 61 đạt · 0 hỏng; gốc 1 đạt · 60 hỏng (chỉ T14b xanh — K5); `npm test -- --day-du` PASS 143 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có sẵn).

## Soát độc lập — vòng 3 (/ra-soat, agent độc lập, 30.11 — vòng cuối) — báo cáo chép nguyên (rút gọn phần "đã soát" thành căn cứ)
```
KHÔNG ĐẠT (chỉ còn lỗi NHẸ, không có lỗi NẶNG. Theo LUAT §6.5, việc tiếp theo là vòng sửa 4 làm ngay trong phiếu.)
Tóm lại: ba lỗi vòng 2 đều đã sửa đúng. Đường tiền vẫn giữ đúng. Đột biến 32/32 BẮT. Còn một lỗi mới sinh ra từ bản sửa lỗi 1 của vòng 2:
số ca của bài thử thay đổi theo máy. Hậu quả là trên cổng PR GitHub, phép A16 sẽ ĐỎ.

LỖI TÌM ĐƯỢC:
 1. cong_cu/thu_KHODONVI1.js:413–415 (T13l) + bang_chung_do.txt "SỐ CA cong_cu/thu_KHODONVI1.js: 61" — K3 (số ca phải tất định) + K4 — NHẸ, CHẶN C4.
    Máy thiếu playwright → T13l không đếm → bài in "60 đạt · 0 hỏng"; tu_chay/cong.js:91–97 (soCa) + :346 so với SỐ CA 61 → [A16] đỏ trên runner
    GitHub (cong.yml:52–87 chỉ npm ci; playwright không trong package.json). Cách gọn: T13l KHÔNG nằm trong dòng tổng ở mọi máy — in dòng riêng
    ("ĐO 390: đạt / hỏng / CHƯA KIỂM"), đột biến neo vào dòng đó, bài thoát ≠ 0 khi đo hỏng.
 2. server/kho/duong.js:56–57 — "GET /nguyen-lieu chỉ gửi quy_cach / ten_quy_cach cho chủ quán / quản lý" không có ca thử, không đột biến, không có
    dòng trong bảng "chỗ vá → đột biến". — K3 — NHẸ
 3. client/src/pages/Kho/NguyenLieu.jsx (khối QuyCach): lọc tenChon + trả số cũ khi bị từ chối chưa có ca khoá nhánh vẽ; tenChon không bỏ tên quy
    cách nguyên liệu ĐÃ có (cả cái đã tắt) → Thêm ra 409 khó hiểu; trungDv chuẩn hoá trim + toLowerCase khác tinh.chuanDonVi (hai vị từ). — K3 / K4 — NHẸ

NGHI NGỜ:
 - quyCach.js:65–66 dòng có don_vi trỏ nguyên liệu không có → 400 KHONG_THAY; chinhTay dạng cũ cùng tình huống 404 KHONG_THAY. Rất hiếm.
 - T13l: launch được mà newPage / setContent ném → "Bài thử sập", thoát 2, không vào nhánh CHƯA KIỂM. Hiếm.
 - Đồng ý để việc sau: ma_gui sau khi tắt quy cách; dấu vết người sửa quy cách; đổi don_vi_luu khi đã có quy cách.
Căn cứ đã soát: bài 61 đạt (2 lần); --cay-goc 1 đạt · 60 hỏng chỉ T14b; dot_bien 32 BẮT 32 có đối chứng; 4 đường ghi gọi boDoi (nhapHang.js:46–53,
 phatSinh.js:88–101, kiemKe.js:166–172, :226–228), sửa phiếu qua TAO; dạng cũ quyCach.js:62; don_gia thô nhapHang.js:51; /quy-cach QUAN_LY
 duongQuyCach.js:23–24; kiểm kê mù T8d/e; dist khớp src (a5afb9d3); duong.js 493 dòng.

NGHIỆM THU:    12/13 mục có bằng chứng · mục thiếu: C4 (cổng chạy trên PR GitHub sẽ ĐỎ A16, lỗi 1)
 A1 T1a–k, T2, T2b · A2 T3a–c, T4a–f, T5a–c · A3 T6 · A4 T7a/b, T8a–e, T9a–f, T10, T11a/b · A5 T12 + VS-gia-theo-don-vi · B1 T13b, c, e, k
 B2 T13f, g, T14d · B3 T13h, T4e, T9c · B4 T13l (Chỉnh tồn tay, máy có playwright) + 5 màn API CHƯA KIỂM + thử tay (được phép) · C1 gốc 1/60
 C2 T14a–d, T10 · C3 32/32 · C4 npm test / --day-du xanh máy này; soát bảo mật, cổng chay, thử tay chưa tới bước.

CHƯA SOÁT ĐƯỢC: cong.js chay + runner GitHub thật (lỗi 1 suy từ cong.js:91–97, :337–346 + require.resolve); bài khi bỏ NODE_PATH (người gác chặn);
 390 px ở 5 màn API; độ trễ Turso; tên đơn vị production; soát bảo mật riêng.

BÀI HỌC:
 - KHOÁ: dòng tổng của bài thử phải ra cùng số ca ở mọi máy; ca phụ thuộc công cụ ngoài kho in dòng riêng. Có thể thêm phép ở bộ kiểm: chạy bài
   khi NODE_PATH rỗng phải ra đúng SỐ CA ghi trong bằng chứng.
 - NGUYÊN TẮC: mỗi vòng sửa thêm chỗ vá (kể cả "đơn giản / nghi ngờ rẻ") → một dòng trong bảng "chỗ vá → đột biến", hoặc ghi rõ lý do không cần.
 - NGUYÊN TẮC (K4): chuẩn hoá tên đơn vị ở màn phải dùng cùng quy tắc với tinh.chuanDonVi, nếu không thì để máy chủ gửi sẵn danh sách đã lọc.
```

## Vòng sửa 4 (LUAT §6.5 — hết 3 vòng, lần soát cuối chỉ còn lỗi NHẸ: không tiền / điểm / ví, không lộ thông tin, không ngoài Phạm vi)
Chỉ đúng 3 lỗi lần soát nêu + 2 nghi ngờ của chính lỗi đó:
1. T13l ra KHỎI dòng tổng ở mọi máy: in dòng riêng `✓ / ✗ ĐO390 …` hoặc `~ CHƯA KIỂM ĐO390`; đo hỏng → bài thoát 1. Lỗi trình duyệt giữa chừng
   (newPage / setContent) → CHƯA KIỂM, không sập. SỐ CA = 60 ở mọi máy; đột biến VS-chon-qua-rong neo `✗ ĐO390`.
2. Ca T4g: nhân viên GET /nguyen-lieu không nhận quy_cach / tên; quản lý nhận. Đột biến BV-quy-cach-cho-nv.
3. Tên quy cách chọn được = MỘT hàm máy chủ `tinh.tenQuyCachThemDuoc(nl, daCo)` (bỏ tên trùng đơn vị theo chuanDonVi + tên nguyên liệu đã có, cả cái
   đã tắt); `quyCach.them` dùng chính hàm đó để chặn (đã có → 409 TEN_TRUNG, sai tên → 400 DON_VI_SAI); GET /nguyen-lieu gửi sẵn danh sách theo
   từng nguyên liệu; màn bỏ trungDv. Ca T4h + đột biến VS-ten-them-con-trung. Trả số cũ khi bị từ chối (onBlur): cần thao tác trên trình duyệt có
   máy chủ — CHƯA KIỂM bằng máy, ghi thử tay.

## Vòng sửa 4 — kết quả
- Lỗi 1: ĐO390 in dòng riêng (✓ / ✗ / ~ CHƯA KIỂM), KHÔNG nằm trong dòng tổng; đo hỏng → bài thoát 1; trình duyệt hỏng giữa chừng → CHƯA KIỂM (không
  sập). SỐ CA 62 ở mọi máy (cong.js soCa đọc dòng tổng). VS-chon-qua-rong neo `✗ ĐO390` → BẮT (máy này có Chromium).
- Lỗi 2: T4g (nhân viên GET /nguyen-lieu không có quy_cach / ten_quy_cach_them) + BV-quy-cach-cho-nv → BẮT.
- Lỗi 3: `tinh.tenQuyCachThemDuoc(nl, daCo)` — MỘT hàm (chuanDonVi) cho danh sách màn (GET /nguyen-lieu → ten_quy_cach_them theo nguyên liệu) và phép chặn
  `quyCach.them` (đã có → 409 TEN_TRUNG, sai → 400 DON_VI_SAI); màn bỏ trungDv, hết tên thì ẩn dòng Thêm. T4h + VS-ten-them-con-trung → BẮT.
  Trả số cũ khi máy chủ từ chối (onBlur NguyenLieu.jsx): CHƯA KIỂM bằng máy (cần trình duyệt + máy chủ thật) → thử tay.
- Bài thử 62 đạt · 0 hỏng + ✓ ĐO390; gốc 1 đạt · 61 hỏng (chỉ T14b — K5); 34 đột biến BẮT 34; `npm test -- --day-du` PASS 143 · FAIL 0 · CẢNH BÁO 1.
SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật
/soat-bao-mat (30.11, subagent độc lập chỉ đọc, trên 4758701^..4f632ce7). Lỗ hổng trước lọc: 0 · sau lọc: 0 (không có gì để lọc — bỏ bước 3).
Báo cáo chép nguyên văn:

### Soát bảo mật KHO-DON-VI-1 (4758701^..HEAD): Không tìm thấy lỗ hổng

Mình không tìm thấy lỗ hổng nào đạt mức tin cậy ≥ 8. Mình đã đọc diff thật của `server/kho/{duong.js, duongQuyCach.js, quyCach.js, tinh.js, nhapHang.js, phatSinh.js, kiemKe.js}`, `server/nang_cap/040_quy_cach.js` và `server/routes/backup.js`.

### Kiểm phân quyền
- **Mount đúng thứ tự.** `router.use(require('./duongQuyCach')(loiGhiKho))` nằm ở `server/kho/duong.js:85`. Dòng này đứng SAU `router.use(authenticate, …)` (`duong.js:42`) và TRƯỚC đường "đường lạ → 403" (`duong.js:493`). Hai đường `POST /quy-cach` và `PUT /quy-cach/:id` đều có `QUAN_LY = checkRole('owner','manager')` (`duongQuyCach.js:23-24`), nên nhân viên nhận 403.
- **`GET /nguyen-lieu` (`duong.js:56-59`).** Danh sách quy cách và tên quy cách còn thêm được chỉ gộp vào câu trả lời khi `!anGia(req)`, tức chỉ chủ quán / quản lý thấy. Nhân viên vẫn nhận bản đã bỏ giá như trước.
- **`don_vi_chon` gắn vào `/goi-y-nhap`, `/phat-sinh/goi-y`, `/ton`, `/kiem-ke`.** Trường này chỉ có tên đơn vị và `so_luu` (hệ số đổi). Không có giá vốn. Trên các đường có giá, `tinh.boGia` vẫn chạy sau bước gắn.
- **Đường ghi (nhận, phát sinh, chỉnh tay, kiểm kê).** Vẫn giữ cổng cũ. Ví dụ: `chinhTay` vẫn kiểm `duocChinhTay` (`duong.js:481`). Phản hồi kiểm kê của nhân viên vẫn bị cắt như trước. Bước đổi đơn vị không làm lộ thêm số.

### Kiểm nhập liệu và tiêm SQL
- **Câu SQL đều có tham số.** Mọi câu SQL mới dùng tham số `?`. Riêng `IN (${dauHoi(ids)})` chỉ sinh dấu `?`, và id đã qua `Number()` cùng lọc `> 0`.
- **Không có tên bảng / cột động** lấy từ dữ liệu người dùng.
- **Không có `eval`, lệnh hệ thống hay đường dẫn file mới.**
- **Đổi đơn vị chỉ ở máy chủ.** Hệ số do máy chủ tra từ `kho_nguyen_lieu` và `kho_quy_cach` (`quyCach.boDoi`). Máy chủ không tin hệ số hay lượng đã đổi do màn hình gửi. Kết quả đổi vẫn đi qua phép kiểm cũ: `luong > 0` và `Number.isFinite` ở nhận hàng / phát sinh, `thuc ≥ 0` ở chỉnh tay. Bảng có `CHECK (so_luu > 0)` và quy cách không lồng quy cách.
- **Phát sinh theo lô (`phatSinh.js`).** Nguyên liệu để đổi đơn vị lấy từ CSDL (`kho_lo.nguyen_lieu_id`), không lấy từ thân yêu cầu. Lô thành phẩm cho id rỗng nên bị chặn bằng `DON_VI_KHONG_DOI_DUOC`.
- **Giá nhập (`don_gia`).** Vẫn tính theo đồng / đơn vị lưu và không nhân với hệ số. Đây là giá vốn nội bộ do quản lý / nhân viên nhập, không phải tiền khách trả.

### Phần khác
- **Thông báo lỗi.** Có chèn `nl.ten` và `don_vi`, nhưng không có bí mật, token hay lỗi nội bộ. Màn hình là React và không dùng `dangerouslySetInnerHTML`, nên không có XSS.
- **`backup.js` thêm bảng `kho_quy_cach`.** Bảng này không chứa dữ liệu nhạy cảm, và vẫn dùng cơ chế sao lưu / quyền có sẵn.
- **Ngoài phạm vi soát.** Bài thử và hồ sơ (`cong_cu/thu_KHODONVI1.js`, `viec/KHO-DON-VI-1/*`) bị loại trừ theo luật soát.

Kết luận: **Không có lỗ hổng.**

SOÁT BẢO MẬT: ĐẠT

## Cổng
`node tu_chay/cong.js chay . 4758701^ HEAD viec/KHO-DON-VI-1` ở HEAD 7e8d8858, cây sạch:
✓ CỔNG CHẠY ĐẠT

## Nghiệm thu — đếm đủ (16 mục)
- A1 hàm thuần doiVeLuu / doiRaDonVi, bảng hằng số một chỗ, khác loại → DON_VI_KHONG_DOI_DUOC, số như veLuu: T1a–T1k, T2, T2b · đột biến VS-bo-kiem-loai,
  VS-nhan-chia-1000, VS-dao-ti-so, VS-bo-don-vi-hien, VS-chep-cong-thuc
- A2 bảng kho_quy_cach (040, chỉ THÊM), nhiều quy cách, sửa / thêm / tắt chủ quán / quản lý: T3a–c, T4a–h, T5a–c · BV-quyen-*, VS-quy-cach-so-0, BV-xoa-mo-coi
- A3 danh sách tên một chỗ (tinh.TEN_QUY_CACH, 9 tên): T6, T4h · VS-ten-trung-don-vi, VS-ten-them-con-trung
- A4 { so, don_vi } ở nhận · phát sinh · chỉnh tay · kiểm kê (+ sửa phiếu), không tin số màn, dạng cũ vẫn chạy: T7a/b, T8a–e, T9a–f, T10, T11a/b, T15 ·
  VS-tin-so-man, BV-dang-cu, BV-doi-*, VS-quy-cach-khac-nl, VS-quy-cach-tat, VS-lo-khong-theo-nl, VS-thanh-pham-lot, VS-o-trong-thanh-0
- A5 giá nhập giữ đ / đơn vị lưu, không nhân / chia: T12, T8a (giá 80.000 giữ), T13f (nhãn "đ / {don_vi_luu}", giá thô) · VS-gia-theo-don-vi
- B1 Chỉnh tồn tay giữ tên, ô chọn, "→ máy sẽ ghi … (nhiều / ít hơn / không đổi)", "Máy ghi 1.000 g = 1 kg": T13b, T13c, T13e, T13k (vẽ thật) ·
  VS-xem-truoc-dao, VS-doi-gan-lay-goi
- B2 Nhận hàng · Phát sinh · Kiểm kê (+ thẻ nguyên liệu) có ô chọn, gửi { so, don_vi }: T13f, T13g, T14d, T8d · VS-man-gui-so-da-doi, BV-gan-don-vi-*
- B3 Kho › Nguyên liệu khối "Quy cách đóng gói"; ô chọn chỉ quy cách đang bật của đúng nguyên liệu: T13h, T4d, T4e, T4g, T4h, T9c · BV-quy-cach-cho-nv
- B4 390 px không tràn, ô chọn ≥ 44 px, không thêm nút ngoài ô chọn + khối quy cách: ĐO390 (Chromium, Chỉnh tồn tay vẽ thật) + T13i, T13j ·
  VS-chon-qua-rong, VS-chon-thap, BV-chon-don-vi-null. Năm màn gọi API: CHƯA KIỂM bằng máy → thử tay.
- C1 bài thử máy chủ thật + CSDL thử, ĐỎ trên gốc: `dot_bien.py --cay-goc 4758701` → 1 đạt · 61 hỏng (chỉ T14b — K5); đủ ca bắt buộc (T1a/T1c/T1d,
  T9a, T9c, T9d, T12, T10, T4b)
- C2 K5 không chặn: T10 (dạng cũ 4 đường), T14b (Đặt hàng), T14c (bán trừ kho), T8e (kiểm kê mù), T14a (bàn giao ô trống), T7b (về 0), T2 / T2b (đơn vị lạ)
- C3 đột biến có đối chứng: 34 đột biến · BẮT 34 · đối chứng 62 / 62
- C4 /soat-bao-mat: SOÁT BẢO MẬT: ĐẠT · /ra-soat: 3 vòng + vòng sửa 4 (SOÁT LẦN CUỐI: chat soát thay) · `npm test -- --day-du` PASS 143 · FAIL 0 ·
  CẢNH BÁO 1 · cổng chay ✓ ĐẠT · thử tay: 3 thao tác ở báo cáo (chủ quán làm)

## Bài học
1. **NGUYÊN TẮC (K3, mới — đề xuất cho KHUON_LOI.md, ngoài Phạm vi):** số ca ở dòng tổng phải như nhau ở MỌI máy. Đã gây: T13l đo 390 px bằng playwright
   chỉ có ở máy mây (cài toàn cục), cổng PR chỉ `npm ci` → bài 61 ca ở máy này, 60 ở cổng → A16 đỏ (soát vòng 2–3). Dấu hiệu: `require` một gói không
   có trong package.json; phép kiểm cần trình duyệt / công cụ ngoài kho. Chặn: phép đo cần công cụ ngoài kho in DÒNG RIÊNG (✓ / ✗ / ~ CHƯA KIỂM), không
   nằm trong "x đạt · y hỏng"; đo hỏng thì vẫn thoát 1.
2. **KHOÁ (đề xuất, ngoài việc này):** bộ kiểm `kiem_tra_truoc_khi_giao.js` thêm phép: mọi `require('<gói>')` trong `cong_cu/thu_*.js` phải có trong
   package.json / client/package.json / module có sẵn của node, TRỪ khi nằm trong `try` (ca đỏ: bản sao thu_KHODONVI1 bỏ try quanh require('playwright')).
   Không tự làm: bộ kiểm dùng chung mọi việc, chat soát duyệt.
3. **NGUYÊN TẮC (K4 — nhắc lại BAN-HANG-1, ví dụ mới):** "dòng có don_vi" và "tên quy cách hợp lệ" từng có hai vị từ (phatSinh `m?.don_vi` vs
   `coDonVi`; màn `trim + toLowerCase` vs `tinh.chuanDonVi`). Chặn: máy chủ gửi sẵn danh sách đã lọc (ten_quy_cach_them), một hàm cho cả lọc và chặn.
4. **NGUYÊN TẮC (K4, ví dụ mới cho mục "dời code → grep neo"):** đổi lời báo / dòng code làm 2 neo đột biến lạc (HỎNG) và một biến trùng tên (`doi` đã có
   trong luuKiem) làm duong.js không nạp → mọi ca 404. Chặn: sau mỗi vòng sửa chạy `dot_bien.py` đủ bộ + `node -e require(...)` file vừa sửa trước bài thử.
5. **NGUYÊN TẮC (K3, ví dụ):** đột biến css "quá rộng" SỐNG vì css chung đè min-width — đột biến phải được đo là CÓ tác dụng (đo thật: min-width tính ra 160px)
   trước khi kết luận bài thử yếu hay mạnh.
6. **BỎ:** đồng hồ giả đứng yên làm T8e đỏ (huỷ phiếu và mở màn cùng một giây) — lỗi riêng của bài thử, sửa bằng cách cho đồng hồ chạy; một lần.
7. **BỎ:** người gác chặn chạy bài thử chưa commit (có tên biến khoá ký của máy chủ thử), lệnh nối nhiều script, `cd` giữa lệnh, `env` / `node -r` —
   đều đúng luật đã ghi trong skill; làm theo, không lách.
Đếm: KHOÁ 1 (đề xuất) · NGUYÊN TẮC 4 (đề xuất — KHUON_LOI.md ngoài Phạm vi) · BỎ 2.

## Báo cáo 7 mục
```
VIỆC:        KHO-DON-VI-1 — Chọn đơn vị khi gõ số kho (g / kg · ml / lít · gói / chai…) + quy cách đóng gói từng nguyên liệu
ĐÃ SỬA:      server/kho/tinh.js — DON_VI_CO_BAN, TEN_QUY_CACH, tenQuyCachThemDuoc, heSoVeLuu, doiVeLuu, doiRaDonVi, donViChon
             server/kho/quyCach.js (mới) — boDoi (đổi { so, don_vi } cho cả phiếu, 2 truy vấn), ganDonVi, choManNguyenLieu, them / sua, donMoCoi
             server/kho/duongQuyCach.js (mới) — POST / PUT /quy-cach (QUAN_LY)
             server/kho/duong.js — mount /quy-cach, GET /nguyen-lieu kèm quy cách (chỉ chủ / quản lý), don_vi_chon ở /ton · /goi-y-nhap ·
               /phat-sinh/goi-y · /kiem-ke, xoá nguyên liệu + quy cách một giao dịch (gốc 484 → 495 dòng)
             server/kho/nhapHang.js · phatSinh.js · kiemKe.js — gọi quyCach.boDoi (nhận, phát sinh + lô, chỉnh tay, kiểm kê / bàn giao; sửa phiếu qua cùng hàm)
             server/nang_cap/040_quy_cach.js (mới) — bảng kho_quy_cach (chỉ THÊM) · server/routes/backup.js — sao lưu kho_quy_cach
             client/src/pages/Kho/ChonDonVi.jsx (mới), chung.js (dvMacDinh, luuTheo, luuCua, dongSo, soSanh, doiGan), kho.css, ChinhTonTay, NhanHang,
               PhatSinh, KiemKe, TheNguyenLieu, NguyenLieu (khối Quy cách đóng gói) · client/dist build lại
             kiem_tra_truoc_khi_giao.js — +1 dòng chạy bài thu_KHODONVI1
BÀI THỬ:     cong_cu/thu_KHODONVI1.js chạy trên gốc 4758701 → ĐỎ 1 đạt · 61 hỏng (T1a doiVeLuu chưa có, T4a 403 DUONG_LA, T12 lô 77 kg — tin số màn, T7a tồn 999…);
             sau vá → XANH 62 đạt · 0 hỏng + ✓ ĐO390. SỐ CA 62. Đột biến 34 · BẮT 34 (đối chứng 62/62).
ĐÃ RÀ K4:    grep "veLuu(" client/src/pages/Kho → 5 chỗ gửi số chuyển sang dongSo (ChinhTonTay, NhanHang, PhatSinh, KiemKe, TheNguyenLieu); còn XemPhieu.jsx:96
             + DatHang.jsx:32,35 giữ dạng cũ có chủ ý (máy chủ vẫn nhận). grep đường ghi số kho trong server/kho → 4 hàm (taoPhieuNhan, taoPhatSinh, chinhTay,
             luuKiem) gọi boDoi; /phieu/:id/sua qua cùng TAO; duyệt phiếu cũ (ghiKhoNhan / ghiKhoPhatSinh) đọc số đã lưu — không cần đổi; Đặt hàng / pha chế /
             nhập SX / bán trừ kho không đụng (phiếu).
CHƯA KIỂM:   - Đo 390 px ở 5 màn gọi API (Nhận hàng, Phát sinh, Kiểm kê, Nguyên liệu, thẻ nguyên liệu) — chỉ đo được Chỉnh tồn tay vẽ thật → thử tay.
             - ĐO390 chạy được vì máy mây có playwright cài toàn cục; ở cổng PR / máy không có, dòng ĐO390 in "~ CHƯA KIỂM" (số ca vẫn 62). Chưa chạy thật
               được bài ở môi trường bỏ NODE_PATH (người gác chặn env / node -r) — chỉ đọc mã nhánh bỏ qua.
             - Khối quy cách trả lại số cũ khi máy chủ từ chối (onBlur) — cần trình duyệt + máy chủ → thử tay.
             - Tên đơn vị đang dùng trên dữ liệu thật (Turso): "lít" / "l" / "L"… — bảng nhận g, kg, ml, lít, l, lit; tên lạ chỉ còn đơn vị hiện / lưu / quy cách.
             - Độ trễ Turso thật của boDoi (2 truy vấn / phiếu) — chưa đo.
             - CẢNH BÁO 1 của bộ kiểm có từ trước việc này — chưa xem.
             Thử tay (chủ quán, điện thoại): (1) Kho › Nguyên liệu › Cà phê › Sửa: thêm quy cách 1 gói = 500 g; (2) Tồn kho › Chỉnh tồn tay Cà phê: chọn
             "gói", gõ 3 → thấy "→ máy sẽ ghi 1.500 g", lưu → Tồn kho 1.500 g; (3) Nhận hàng Cà phê: 2 gói, ô giá (ghi "đ / kg") gõ 240.000 → phiếu
             1 kg · 240.000 đ / kg.
GIT:         7e8d8858 KHO-DON-VI-1: soat bao mat — khong co lo hong, SOAT BAO MAT: DAT
             4f632ce7 KHO-DON-VI-1: ghi ket qua vong sua 4, SO CA 62, 34 dot bien
BÀI HỌC:     KHOÁ 1 · NGUYÊN TẮC 4 · BỎ 2 — chi tiết ở ## Bài học của trang_thai.md (bước 11 /lam-viec)
```
HEAD ĐÃ KIỂM: 7e8d8858

## Chat bàn 43 (30.11) — soát lần cuối + ghép main
- Soát thay vòng sửa 4 (034d7477, 69f5f25f): `tinh.tenQuyCachThemDuoc` MỘT vị từ cho danh sách màn chọn (GET /nguyen-lieu → `ten_quy_cach_them`
  theo từng nguyên liệu) VÀ phép chặn POST /quy-cach (409 TEN_TRUNG khi tên đã có, kể cả đã tắt); màn ẩn dòng "Thêm" khi hết tên; nhân viên không nhận
  quy cách (anGia). T13l đo 390 px thành dòng riêng ĐO390 (số ca tất định). ĐẠT.
- Ghép main 10fa29c5 (#116 KH-MUA-2, #117 TOPPING-2) → 5b38173a: chỉ xung đột client/dist (build lại). Bước nâng cấp 040 nối đúng sau 038, 039.
- Máy chat ở 5b38173a: thu_KHODONVI1 62/0; `--day-du` PASS 144 · FAIL 1 (thu_NDAPI1 — đỏ y hệt trên main, môi trường hộp cát) · CẢNH BÁO 1 (có từ trước).
- Đề xuất của máy (phép kiểm "bài thử không require gói ngoài package.json", 4 nguyên tắc KHUON_LOI) + 3 Phát hiện → chat ghi việc sau.

HEAD ĐÃ KIỂM: 5b38173a
