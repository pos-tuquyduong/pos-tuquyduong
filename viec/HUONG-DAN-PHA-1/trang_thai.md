# HUONG-DAN-PHA-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/HUONG-DAN-PHA-1`. HEAD = FETCH_HEAD = `854bb01` (bằng nhau, không kéo).
- `git log --oneline -3`:
  - 854bb01 PHIEU: HUONG-DAN-PHA-1 — chu quan 03.12 16:09 'lam ca 2' — chat ban 45
  - 883f237 Merge pull request #140 from pos-tuquyduong/viec/BAO-MAT-POS-2
  - e92ff18 Merge pull request #139 from pos-tuquyduong/viec/KHO-SUA-LOAT-2

## Câu hỏi
**1. Nút "Cách pha" ở quầy chỉ hiện cho món có tuỳ chọn — bạn muốn đặt nút ở đâu?** (chờ chủ quán quyết — CLAUDE.md mục 9: màn Bán hàng là bản vẽ đã chốt, máy không tự đổi)
- Chuyện gì: ở quầy, món KHÔNG có topping và KHÔNG có ghi chú nhanh thì chạm là vào giỏ ngay (`BanHangMoi.jsx:203`), không mở khung chọn món. Mình đặt nút "Cách pha" TRONG khung chọn món (đúng như phiếu ghi "khung chọn món ở quầy") nên với món thường nhân viên sẽ KHÔNG thấy nút ở quầy. Ở Đơn App và Kho › Pha chế nút vẫn hiện cho mọi món có cách pha.
- Đề xuất của mình: thêm một nút nhỏ "Cách pha" ngay trên thẻ món, cạnh dấu ⓘ, chỉ hiện khi món có cách pha — nhân viên xem được mà không phải chạm món vào giỏ. Cần bạn gật đầu vì đây là sửa bản vẽ đã chốt (`ban_mau_pos/` phải sửa trước, rồi mới sửa mã thật).
- Hôm nay bạn thử tay: chọn món CÓ topping hoặc ghi chú nhanh (xem A6 bên dưới).

## Phát hiện
- Phiếu A1 ghi "ghi nhật ký sửa như các ô món khác" nhưng hôm nay không ô nào của món có nhật ký sửa (`kho_nhat_ky_sua` chỉ cho nguyên liệu / nhà cung cấp). Chọn cách an toàn nhất: ghi vào chính bảng đó (đối tượng `mon`, lý do cố định "Sửa cách pha"); CHƯA có màn xem lịch sử cho đối tượng `mon` (`nhatKy()` đọc `DOI_TUONG[doiTuong]`).
- Đơn App khớp cách pha theo TÊN món (`/kh/don-app` không trả id món, file ngoài Phạm vi). `server/kho/mon.js` chú thích "dữ liệu cũ có thể đã trùng tên" → nếu hai món đang bán trùng tên, nút ở Đơn App lấy món đầu tiên. Món đã đổi tên sau khi khách đặt thì không có nút (êm, không lỗi). Nên cho `/kh/don-app` trả `product_id` ở một việc khác.
- Danh sách cách pha tải MỘT lần khi màn mở: màn Bán hàng / Đơn App mở cả ngày sẽ không thấy cách pha mới sửa cho tới khi tải lại trang.
- `docBuoc` (`server/kho/cachPha.js`) đổi JSON hỏng thành "không có bước" mà không ghi log: chủ ý (không sập quầy), có ca A1w; chủ quán chỉ thấy ô trống.
- Hộp "Cách pha" chưa có phím Esc / bẫy focus; lớp `btn-sm` không có CSS nào định nghĩa (Đối soát cũng vậy) nên nút có thể nhỏ trên cảm ứng — nhẹ, ghi để sau.
- `kiem_tra_truoc_khi_giao.js --day-du` có 1 cảnh báo cũ: `packages.js:196` route GET có lệnh ghi — ngoài Phạm vi, không đụng.
- Thử bài `thu_gia_lap.js` lần đầu trong `--day-du` từng đỏ ở phép "data/ không đổi" khi có tiến trình khác chạy cùng lúc trong container; chạy riêng và chạy lại đều xanh (179 ca). Không phải lỗi của việc này.

## Soát độc lập
**Lần 1 (2 agent soát, sau khi xong bản đầu).** Việc đã sửa theo đó (vòng sửa 1): tách hook `useCachPha` ra file riêng (`components/useCachPha.js`) để `KhungChonMon` không nhập `utils/api` (bài ANHMON1 H11) và màn cha `BanHangMoi` tải MỘT lần; đơn Đơn App chỉ hiện nút khi còn chờ pha (`da_tra` / `dang_lam`); `NutCachPha` ẩn cả khi có món nhưng 0 bước; thêm `aria-modal`; sửa chú thích sai; bỏ 1 đột biến tương đương; thêm ca bấm nút / mở / đóng / `stopPropagation`; sửa `thu_KHOTHE1.js` T16d từ 17 lên 18 trường (luật 6.7, vẫn so BẰNG). Phần máy chủ sau soát: quyền đọc `/kho/cach-pha` cho cả ba vai trò, nhật ký chỉ ghi khi có thay đổi.

**Lần 2 (vòng soát 2, agent `a25f937c346c7f158`) — KHÔNG ĐẠT, mã chạy đúng nhưng bài thử xanh oan ở 3 chỗ + 1 số sai:**
1. K3 — hook giả bỏ qua `deps` của `useEffect`, nên ca "tải ĐÚNG 1 lần" (A2s) luôn xanh; đổi `}, []);` thành `});` ở `useCachPha.js` vẫn SỐNG (lỗi thật là vòng yêu cầu liên tục lên Turso). Bỏ `if (con)` cũng SỐNG. → **Đã sửa**: hook giả so `deps` như React thật và gỡ hiệu ứng cũ; thêm ca A2z1 (theoId / theoTen), A2z2 (vẽ lại không tải lại), A2z3 (gỡ màn trước khi tải xong → không setState sau gỡ); đột biến `VS-HOOK-DEPS-BO`, `BV-HOOK-CON`, `BV-HOOK-DON-DEP` đều BẮT.
2. K3 — A2r chỉ dò chuỗi, xoá dòng `import { useCachPha }` của `BanHangMoi.jsx` vẫn xanh (thật ra trắng màn Bán hàng). → **Đã sửa**: A2r thêm vế kiểm dòng import; đột biến `BV-IMPORT-MAN-CHA` BẮT.
3. K3 — điều kiện `dangCho` là danh sách trắng nhưng dữ liệu thử không có đơn `da_huy` (đơn huỷ hôm nay vẫn hiện trên Đơn App, `server/utils/donApp.js`). → **Đã sửa**: thêm đơn `da_huy` vào dữ liệu thử; đột biến `VS-DON-APP-DANH-SACH-DEN` (đổi sang `!== 'xong'`) BẮT.
4. K1 — bằng chứng ghi "67 đột biến" nhưng thật là 66. → **Đã sửa**: chạy lại, ghi 71 (66 + 5 mới), cập nhật `bang_chung_do.txt` đủ con số mới (78 ca, bài gốc 55 ca · 15 đạt · 40 hỏng).

Người soát cũng nêu (không phải lỗi mã, đã ghi ở Câu hỏi / Phát hiện ở trên): nút quầy chỉ hiện cho món có tuỳ chọn (→ Câu hỏi 1), khớp theo tên ở Đơn App, không tải lại danh sách, JSON hỏng im lặng, thiếu Esc / bẫy focus, `btn-sm` không có CSS. Người soát đối chiếu: K4 (không còn chỗ nuốt lỗi nào khác), K5 (lỗi tải / không quyền / món không có cách pha / đơn xong → bán hàng không bị chặn), đường tiền · giá · trừ kho không bị đụng, không lộ ra App khách / bill / tem (A3d–g), `client/dist` giống từng byte bản dựng lại, mọi file nằm trong Phạm vi. Nghiệm thu người soát đếm: A1 · A3 · A4 đủ bằng chứng; A2 · A5 một phần (ba lỗ trên + số sai) — nay đã sửa; A6 viết ở dưới.

Sau vòng sửa 2 chưa gọi lần soát thứ 3 (luật 6.5: tối đa 3 vòng; lỗi còn lại là NHẸ, không đụng tiền / điểm / ví / bảo mật). **Chat soát thay** đọc lại diff `e4635121` so với `37974d2a` nếu muốn một lượt độc lập nữa.

## Kết quả đo (trên HEAD code `e4635121`)
- `node cong_cu/thu_HUONGDANPHA1.js`: 78 ca · 78 đạt · 0 hỏng (trên cây gốc `854bb01`: 55 ca · 15 đạt · 40 hỏng — `bang_chung_do.txt`).
- `python3 viec/HUONG-DAN-PHA-1/dot_bien.py`: đối chứng xanh 78 · **71 đột biến · BẮT 71 · SỐNG 0 · HỎNG 0 · LẠC 0**.
- `node cong_cu/thu_KHOTHE1.js`: 104 đạt · 0 hỏng (bài cũ sửa theo 6.7: T16d 17 → 18 trường, so BẰNG; trên gốc 103 · 1 hỏng).
- `node kiem_tra_truoc_khi_giao.js --day-du`: PASS 165 · FAIL 0 · CẢNH BÁO 1 (cảnh báo cũ `packages.js:196`).
- `cong.js chay`: xem dòng cuối.

## A6 — bạn thử tay trên điện thoại (2 thao tác)
1. Vào **Kho › Món & công thức**, chọn một món **có topping hoặc ghi chú nhanh**, kéo xuống ô **Cách pha** (ngay dưới công thức), gõ 2–3 dòng (mỗi dòng một bước) rồi bấm **Lưu** → thấy thông báo xanh.
2. Sang **màn Bán hàng**, chạm đúng món đó (khung chọn món mở ra) → bấm nút **Cách pha** → thấy các bước đánh số và lượng nguyên liệu của công thức. Món không có cách pha thì không có nút. (Món thường không có topping / ghi chú nhanh sẽ vào giỏ luôn nên chưa thấy nút ở quầy — xem Câu hỏi 1; ở **Đơn App** và **Kho › Pha chế** nút vẫn hiện.)

## SOÁT LẦN CUỐI: chat bàn 46 (04.12.2026 17:30)
- Chủ quán 16:51 duyệt đề xuất A: giữ nút như máy làm (Kho › Pha chế · Đơn App · khung chọn món); KHÔNG thêm nút lên thẻ món Bán hàng. Bố cục Pha chế mới → việc riêng PHA-CHE-GON-1. Câu hỏi 1 đã trả lời.
- Ghép origin/main fb36fcf (b1a2c82): xung đột `client/dist/index.html` (dựng lại) + `kiem_tra_truoc_khi_giao.js` (giữ cả dòng P17 / thu_tram / DANHGIA1 lẫn HUONGDANPHA1). Bước nâng cấp 064 không trùng (main tới 063).
- `node cong_cu/thu_HUONGDANPHA1.js` trên b1a2c82: 78 ca · 78 đạt · 0 hỏng.
- `python3 viec/HUONG-DAN-PHA-1/dot_bien.py` trên b1a2c82: đối chứng xanh · 71 đột biến · BẮT 71 · SỐNG 0 · HỎNG 0 · LẠC 0. Tên: BV-KIEM-MANG, VS-KIEM-PHAN-TU, VS-BO-TRIM, VS-GIU-DONG-TRONG, VS-NHIEU-NOI-LONG, VS-NHIEU-SIET-CHAT, VS-DAI-NOI-LONG, VS-DAI-SIET-CHAT, VS-DAI-DEM-BYTE, VS-GIOI-HAN-5, BV-KIEM-TRONG-LUU, VS-BO-LOI-KIEM, BV-GHI-CACH-PHA, VS-GHI-CHI-KHI-CT, VS-CACH-PHA-CHI-CHU, VS-KHONG-LUON-NGUOI, VS-QUYEN-XEM-QUAN-LY, BV-ROUTE-XEM, BV-NHAT-KY, VS-NHAT-KY-LUON, BV-TAO-DONG, VS-GHI-DE-KIEU, VS-DOC-HONG, VS-DOC-KHONG-LOC, VS-KHONG-DOI-DON-VI, VS-LOC-TAT-BAN, VS-BO-DONG-CONG-THUC, BV-COT-SAN-PHAM, VS-SAN-PHAM-THO, BV-GIOI-HAN-TRA, BV-BUOC-064, VS-BUOC-064-THO, BV-O-CACH-PHA, BV-TACH-DONG, VS-GUI-LUON, VS-O-TRONG-KHOI-CHU, BV-VE-O-CACH-PHA, VS-DEM-BUOC, BV-TEXTAREA, BV-NUT-AN, VS-NUT-DAO, VS-NUT-BUOC-RONG, VS-HOP-KHONG-DANH-SO, BV-HOP-NGUYEN-LIEU, VS-HOP-RONG-HIEN-TIEU-DE, BV-BAM-NUT-MO, BV-NUT-CHAN-LAN, BV-NEN-CHAN-LAN, BV-NEN-KHONG-DONG, BV-KHUNG-CHAN, BV-ARIA-MODAL, BV-NUT-DONG-HOP, VS-HOOK-DEPS-BO, BV-HOOK-CON, BV-HOOK-DON-DEP, BV-IMPORT-MAN-CHA, VS-DON-APP-DANH-SACH-DEN, BV-TAI-DANH-SACH, VS-TIM-DAU-TIEN, VS-TIM-TEN-DAU-TIEN, BV-NUT-QUAY, VS-KHUNG-TU-TAI, BV-TAI-O-MAN-CHA, VS-MAN-CHA-SAI-ID, BV-NUT-DON-APP, VS-NUT-DON-APP-SAI-TEN, VS-DON-APP-MOI-DON, VS-DON-APP-CHI-DA-TRA, VS-DON-APP-NUOT-LOI-BO, BV-NUT-PHA-CHE, VS-NUT-PHA-CHE-SAI-ID.
- `node kiem_tra_truoc_khi_giao.js --day-du` trên b1a2c82: PASS 168 · FAIL 1 · CẢNH BÁO 1. FAIL = `thu_NDAPI1.js` (8 ca QUA_LON / nhập xuất) — môi trường máy soát của chat (gói xlsx thay thế, cdn.sheetjs bị chặn), y hệt main; file không bị việc này đụng. CẢNH BÁO = packages.js:196 (cũ).
- CHƯA KIỂM thêm: soát độc lập vòng 3 không chạy (chat soát thay); thử tay A6 trên điện thoại.

## Báo cáo 7 mục
```
VIỆC:        HUONG-DAN-PHA-1 — Cách pha cho từng món
ĐÃ SỬA:      server/nang_cap/064_cach_pha.js:1 — thêm cột kho_san_pham.cach_pha (themCot, tự sao lưu)
             server/kho/cachPha.js (mới) — hằng số 20 bước × 200 ký tự, kiểm, ghi + nhật ký, đọc, GET xem nhanh
             server/kho/mon.js (kiemLuuMon / ghiLuuMon) — nhận cach_pha cùng cổng manage_settings; duong.js — GET /kho/cach-pha; duLieu.js — trả cach_pha + giới hạn
             client: components/CachPha.jsx + useCachPha.js (nút + hộp), Kho/KhoiCachPha.jsx + chung.js + SanPham.jsx (ô nhập), KhungChonMon · BanHangMoi · DonApp · PhaChe (3 chỗ hiện nút); client/dist đã build lại
             cong_cu/thu_KHOTHE1.js T16d 17→18 trường (luật 6.7); kiem_tra_truoc_khi_giao.js — thêm 1 dòng chayBaiThat
BÀI THỬ:     cong_cu/thu_HUONGDANPHA1.js chạy trên cây gốc 854bb01 → ĐỎ ở A4a/A4b/A4f, A1b–A1e, A2a–A2e, A2l/A2o/A2p… (55 ca · 15 đạt · 40 hỏng); sau khi vá → XANH 78 ca · 0 hỏng; 71 đột biến BẮT 71
ĐÃ RÀ K4:    grep "kho_san_pham" ngoài server/kho · nang_cap · backup.js → 0 chỗ khác ghi cột; grep "NutCachPha|useCachPha|theoId|theoTen" → 4 màn, đã xử lý hết; chỗ nuốt lỗi mới: 1 (useCachPha.js, chủ ý, có chú thích)
CHƯA KIỂM:   giao diện thật trên điện thoại (hộp thoại, z-index, bố cục, nút bấm bằng ngón tay — bài thử chỉ dùng bộ hook giả + vẽ tĩnh); lưu từ màn Sửa món qua than() chỉ kiểm bằng dò chuỗi + ca máy chủ, chưa bấm thật; nút quầy cho món KHÔNG có tuỳ chọn (Câu hỏi 1); khớp tên trùng ở Đơn App; mức tải Turso thật của GET /kho/cach-pha; màn xem nhật ký đối tượng `mon` chưa có
GIT:         e4635121 HUONG-DAN-PHA-1: vòng sửa 2 …  ·  37974d2a bằng chứng đỏ trên cây gốc + SỐ CA
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 2 · BỎ 0 — chi tiết ở ## Bài học
```

## Bài học
- **KHOÁ 1:** hook giả trong bài thử phải mô phỏng đúng `deps` của `useEffect` (chạy lại khi đổi, gỡ cái cũ) — nếu không, ca "chỉ tải một lần" xanh oan. Mỗi ca "một lần" cần đột biến gỡ `[]`.
- **KHOÁ 2:** bài thử màn cha phải bắt được `import` thiếu (xoá import → trắng màn), không chỉ dò chuỗi `useX()`.
- **KHOÁ 3:** điều kiện danh sách trắng theo trạng thái cần ca cho TẤT CẢ trạng thái (kể cả `da_huy`) + đột biến kiểu danh sách đen.
- **NGUYÊN TẮC 1 (K1):** sau mỗi vòng sửa cập nhật lại MỌI con số trong bằng chứng (đã sai: 67 so với thật 66).
- **NGUYÊN TẮC 2 (K3):** khi tách file để "dễ thử" bằng bộ hook giả, ghi rõ điều bộ giả không kiểm được (deps, hiệu ứng `stopPropagation` qua cây React thật, CSS / lớp phủ) và dựng thêm phép riêng cho phần đó.

CỔNG CHẠY: ✓ CỔNG CHẠY ĐẠT (`node tu_chay/cong.js chay . 854bb01^ HEAD viec/HUONG-DAN-PHA-1`, chạy trên HEAD sau vòng sửa 2; không có dòng ✗)
HEAD ĐÃ KIỂM: b1a2c827
