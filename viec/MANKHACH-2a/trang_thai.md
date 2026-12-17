# Trạng thái MANKHACH-2a

## Bước 1 — đối chiếu bản chụp (16.12.2026)
- Lượt 1: nhánh `viec/MANKHACH-2a`; cây sạch; HEAD = FETCH_HEAD = `41264f2` (bằng nhau). Kho mở dạng nông.
- Lượt 2 (`/lam-viec MANKHACH-2a tiep`, sau khi chủ quán duyệt kế hoạch): HEAD = FETCH_HEAD = `cc55bce2`; sau đó `git fetch --unshallow` (chỉ tải lịch sử) để các bài thử cũ thấy được mốc cũ.
- `git log --oneline -3` lúc mở lượt 2:
  - `cc55bce2 PHIEU: MANKHACH-2a — chat duyệt kế hoạch`
  - `74947056 MANKHACH-2a: kế hoạch (chờ chủ quán duyệt)…`
  - `41264f24 PHIEU: MANKHACH-2a — màn khách lúc rảnh: danh sách phát ảnh / video tự cài`
- Chủ quán đã duyệt phương án A và 4 câu theo đề xuất (xem `phieu.md`, commit `cc55bce2`).

## Tình trạng: LÀM XONG — chờ chủ quán thử tay rồi Merge (máy KHÔNG gộp, không mở PR)

## Chỗ vá → đột biến (viec/MANKHACH-2a/dot_bien.py — 87 đột biến, BẮT 87 · SỐNG 0 · HỎNG 0 · LẠC 0; đối chứng bản chưa đột biến XANH 67 · 0)
| Chỗ vá | Đột biến (VS- = vá sai · BV- = bỏ vá) | Ca bắt |
|---|---|---|
| anhThe.js loại `mk`: `moi` cấp số kế tiếp, chỉ khi PUT | BV-MOI-CAP-SO · VS-MOI-DELETE · VS-MOI-KHONG-CONG-1 · VS-TIM-KHONG-KIEM-TON-TAI · BV-MA-TRA-VE | A1, A2, A5 |
| quyền chỉ chủ quán (PUT / DELETE ảnh) + gắn route | VS-QUYEN-QUAN-LY · VS-MO-CONG · BV-GAN-ANH | Q1, Q3, A1 |
| danhSachPhat.js: link YouTube → mã 11 ký tự | BV-LOAI-VIDEO · BV-MA-YT-WATCH · VS-MA-YT-YOUTU-BE · VS-MA-YT-SHORTS · VS-MA-YT-EMBED · VS-MA-YT-LIVE · VS-MA-DO-DAI · VS-MA-CHO-KY-TU-LA · VS-MA-GIU-CHO · VS-LINK-THO | L1, L3 |
| danhSachPhat.js: kiểm mục video / ảnh | BV-KIEM-VIDEO-BAT-RONG · VS-VIDEO-TAT-LINK-SAI-LOT · BV-KIEM-LINK-VIDEO · BV-KIEM-ANH-BAT · VS-MA-ANH-SO-LE · VS-MA-ANH-0 · VS-BO-NEO-DAU · VS-BO-NEO-CUOI · VS-DUONG-ANH-SO-KHAC | L3, L6, D6 |
| manKhach.js kiemCaiDat: trùng ảnh, hai trần đếm riêng, gọi kiemMuc | BV-TRUNG-ANH · VS-TRAN-GOP-32 · BV-TRAN-MUC · VS-TRAN-MUC-19 · VS-TRAN-CU-13 · VS-KIEM-MUC-BO-QUA-VIDEO · BV-KIEM-MUC | D3, D4, D7, L3 |
| manKhach.js noiDung: xen kẽ, bỏ mục thiếu, mã thay link, đường dẫn mới nhất | VS-MUC-VE-CUOI · VS-TAT-VAN-PHAT · BV-BO-QUA-ANH-MAT · BV-BO-QUA-VIDEO-HONG · VS-VIDEO-TRA-LINK · VS-SO-GIAY · VS-ANH-DUONG-CU | D1, D2, D2b, N1, N4, L1 |
| chiaTrang.js: nhánh ảnh / video, phòng thủ | BV-CHIA-ANH · BV-CHIA-VIDEO · VS-ANH-NGOAI · VS-VIDEO-LINK-THO · VS-MA-GIU-CHO-MAN | U1, U4 |
| TrangRanh.jsx + CSS: tắt tiếng, host cố định, hộp cát, ảnh trọn khung | BV-MUTE · VS-MUTE-0 · BV-AUTOPLAY · VS-HOST-YOUTUBE · VS-IFRAME-LINK-THO · BV-SANDBOX · VS-FULLSCREEN · BV-PHU-CLASS · BV-ANH-IMG · VS-ANH-OBJECT-FIT · BV-CSS-PHU · VS-16-9 | V1–V5, S2 |
| ManChay.jsx (KHÔNG sửa, chỉ canh): trang rảnh chỉ ở nhánh rảnh | VS-RANH-LUC-THU | T2 |
| manKhachDanhSach.js: lamSach · kiemMuc · maAnhBiXoa | BV-LAMSACH-ANH · BV-LAMSACH-VIDEO · VS-LAMSACH-KHONG-CAT · VS-KIEM-LINK-RONG · VS-KIEM-ANH · VS-XOA-ANH-CON-DUNG · BV-XOA-ANH · VS-MA-YT-CLIENT · VS-TEN-MIEN-CLIENT · VS-MA-GIU-CHO-CLIENT | C1, C3, C3b, C4 |
| ManKhach.jsx (thẻ Cài đặt) | BV-LUU-LAMSACH · VS-KIEM-MUC-QUAY · VS-KHONG-XOA-ANH · VS-NUOT-LOI · BV-NUT-ANH · VS-TAI-DUONG-KHAC · VS-DOI-ANH-KHONG-MOI · VS-NUT-XEP-KHONG-KHOA · VS-GHI-ANH-THEO-CHI-SO-CU · VS-QUAN-LY-THAY-NUT-ANH · VS-QUAN-LY-NUT-THEM-ANH · VS-QUAN-LY-XOA-ANH-KHO · BV-BO-LAC-CHU · BV-NAP-LAI-DA-LUU · VS-XOA-ANH-TRUOC-KHI-LUU · VS-XOA-ANH-BO-LOC-404 | C6–C8, C10, C11 |
| api.js: đường ảnh `mk`, cờ giữ khung | BV-DUONG-MK · VS-TAI-MAC-DINH | C9 |

Lưu ý trung thực: các ca C6–C10 (thẻ Cài đặt) và T2/T3 (ManChay) là dò mã nguồn bằng regex, KHÔNG chạy giao diện thật. Kế hoạch mục 5 hứa dựng ManChay thật với `che_do` thu / cảm ơn / chọn voucher — mình đổi sang dò mã nguồn vì ManChay kéo theo hẹn giờ + gọi mạng khó dựng trong bài thử; điểm này ghi ở CHƯA KIỂM.

## Soát độc lập `/ra-soat` — vòng 1 (KHÔNG ĐẠT, chỉ lỗi NHẸ, 0 lỗi nặng) → đã sửa ở vòng sửa 1
Lỗi và cách xử lý:
1. `maYoutube` nhận `embed/videoseries?list=…` (mã giữ chỗ danh sách phát, đủ 11 ký tự) → khung đen. **Đã sửa**: `MA_VIDEO` loại `videoseries` ở cả ba chỗ (danhSachPhat.js, manKhachDanhSach.js, chiaTrang.js); ca L3/C3b/U4 mới + đột biến VS-MA-GIU-CHO(-CLIENT/-MAN).
2. `chonAnh` ghi theo chỉ số dòng cũ trong lúc tải → **Đã sửa**: nút ↑ ↓ 🗑 khoá lúc tải; ca C10 + VS-NUT-XEP-KHONG-KHOA, VS-GHI-ANH-THEO-CHI-SO-CU.
3. Dòng ảnh cũ chưa có `ma` bấm Đổi ảnh gửi `/undefined/` → **Đã sửa**: dùng `moi` khi chưa có `ma`; VS-DOI-ANH-KHONG-MOI.
4. Quản lý thấy nút ảnh (bấm 403) và báo lỗi xoá oan → **Đã sửa**: nút ảnh chỉ hiện cho chủ quán (`user.role === 'owner'`), quản lý không gọi xoá ảnh kho; VS-QUAN-LY-*, BV-BO-LAC-CHU.
5. Ảnh mồ côi trong kho (tải rồi xoá dòng trước khi Lưu, hoặc Bỏ thay đổi) — **KHÔNG sửa, ghi Phát hiện** (xem dưới).
6. Lời "chưa có hiệu lực tới khi Lưu" sai cho Đổi ảnh → **Đã sửa lời**: dưới nút hiện "Ảnh mới thay ngay khi chọn (màn khách thấy luôn, không chờ bấm Lưu)". Hành vi (đè ảnh ngay) giữ nguyên, ghi CHƯA KIỂM.
7. Comment dính ở api.js → đã tách dòng. Không sửa: `kemAnh` chạy 1 câu SELECT mỗi nhịp, link video không có trần độ dài ở máy chủ (client có maxLength 300), trùng tên `kiemMuc` server / client — nhẹ, ghi Phát hiện.
- Hai lỗ "xanh oan" người soát nêu: (A) thẻ Cài đặt chỉ dò regex → thêm ca C10 + 9 đột biến cho bước nối; (B) ManChay chỉ dò regex → ghi rõ ở trên và ở CHƯA KIỂM.
- Ba đột biến người soát nêu mà bài chưa bắt (xoá `daLuu.current = trangMoi`, dời bước xoá ảnh lên trước `api.put`, bỏ lọc 404) đã có ca C11 + BV-NAP-LAI-DA-LUU, VS-XOA-ANH-TRUOC-KHI-LUU, VS-XOA-ANH-BO-LOC-404 (đều BẮT).
- Bộ kiểm đầy đủ lần 1 sau vòng sửa 1: 229 đạt · 1 đỏ — `thu_BAO1b` E1 (thẻ Màn khách: sau `api.put('/settings'` phải có `await tai()` trong 600 ký tự; mã xoá ảnh cũ chen vào giữa làm quá khoảng). Đã sửa bằng cách tính `bo` trước lệnh Lưu và dời bước xoá ảnh ra SAU `await tai()` (không sửa bài BAO-1b); BAO-1b 130 đạt · 0 hỏng. 2 cảnh báo của bộ kiểm chưa đọc kỹ (xem CHƯA KIỂM).

## Soát bảo mật
Điều phối: một subagent độc lập đọc diff `41264f24^..HEAD` (server + client/src), 0 lỗi trước lọc → không cần bước lọc (bước 3).

> **Không tìm thấy lỗ hổng đáng tin (không có lỗi nào đạt độ tin cậy ≥ 7).**
> Đã đọc toàn bộ diff của `server/` và các file client đổi. Chưa đọc diff `ManKhach.jsx` và `manKhachDanhSach.js` đầy đủ, chỉ dò dòng `href`, `dangerously`, `src=`, `window.open` trong thư mục `CaiDat`. Không chạy test.
> Các hướng đã kiểm: (1) PUT/DELETE ảnh chỉ qua `authenticate` + `checkPermission('chi_chu_quan')`; quản lý, nhân viên, màn khách (khoá không phải JWT) không gọi được. (2) Kiểu ảnh theo byte đầu (PNG/JPEG/WebP, SVG/HTML bị từ chối), `express.raw` 200 KB, GET công khai `nosniff`. (3) SQL: `:ma` khớp `^\d{1,9}$`, truyền bằng `?`, tên bảng là hằng. (4) GET công khai chỉ trả byte ảnh loại `mk`. (5) iframe: máy chủ chỉ trả mã 11 ký tự (`videoseries` bị loại), host cố định youtube-nocookie, client kiểm lại cùng regex; sandbox áp lên origin YouTube, không phá cách ly origin POS. (6) Mục ảnh trong `man_khach_trang`: màn khách không nhận đường dẫn thô, máy chủ dựng lại từ kho, regex neo hai đầu. (7) Quyền ghi khoá `man_khach_trang` đi qua route cài đặt + `kiemCaiDat` (người soát không đọc `routes/settings.js` để xác nhận quyền). (8) Xoá / thay ảnh luôn có `loai='mk'`, không chạm ảnh loại khác. (9) Không thêm route "tạm mở"; lỗi trả `error` + `code`. (10) Không `dangerouslySetInnerHTML` trong file đổi.
> Dưới ngưỡng báo: `moi = MAX(ma)+1` có thể đua khi hai chủ quán tải cùng lúc (chỉ chủ quán tải được, ảnh sau đè ảnh trước; kế hoạch mục 8 đã chấp nhận).

Điểm mình lưu ý thêm: người soát nói chưa đọc đủ diff hai file giao diện của thẻ Cài đặt; hai file này không có đường ghi dữ liệu nhạy cảm (chỉ gọi `/settings` và `anhTheApi` đã kiểm quyền ở máy chủ), và `routes/settings.js` không đổi trong nhánh này (`git diff --name-only 41264f24^ HEAD` không có file đó).

SOÁT BẢO MẬT: ĐẠT

## Phát hiện (ngoài mục tiêu — không sửa)
- Ảnh mồ côi: tải ảnh rồi xoá dòng / "Bỏ thay đổi" / tải lại trang thì ảnh `moi` ở lại trong kho Turso (≤ 200 KB mỗi ảnh, chỉ chủ quán tải). Chưa có việc dọn ảnh không dòng nào dùng.
- Đua `moi` từ hai trình duyệt cùng lúc có thể cấp trùng số (ảnh sau đè ảnh trước im lặng); cách rẻ nếu muốn đóng: nhánh `moi` dùng INSERT không upsert và thử số kế tiếp khi trùng.
- `link` video không có trần độ dài ở máy chủ; `kemAnh` truy vấn mỗi nhịp `/noi-dung` dù không có dòng ảnh; hai hàm cùng tên `kiemMuc` ở máy chủ / quầy nghĩa khác nhau.
- `trang_thai.md` trước lượt này còn nguyên trạng thái "chờ duyệt" — đã cập nhật.

## Câu hỏi
Không có. (4 câu nghiệp vụ đã được chủ quán duyệt theo đề xuất.)

## Ghi chú
- Người gác chặn `sed -i` (SED-I), ghép lệnh sau script (B-PHANTICH) và đọc bí mật: mình đổi sang Edit / Write và tách lệnh. Không phải sự cố.
- Không thấy thông báo đổi model giữa phiên.
- `npm test` lượt 1 (chỉ thêm file .md): 221 đạt · 4 đỏ do kho nông (thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1, thu_INCHU1) — sau `--unshallow` chạy riêng từng bài đều xanh.

## Kiểm cuối (sau vòng sửa 1)
- Bài mới `thu_MANKHACH2a.js`: **67 đạt · 0 hỏng** (cây gốc `cc55bce2`: 18 đạt · 49 hỏng). Bộ đột biến: **87 đột biến · BẮT 87 · SỐNG 0 · HỎNG 0 · LẠC 0**.
- `node kiem_tra_truoc_khi_giao.js --day-du` (chạy nền, không giới hạn giờ): **PASS 230 · FAIL 0 · CẢNH BÁO 2** (`dist` khớp `src`). Hai cảnh báo đều ở file mình KHÔNG đụng: `packages.js:201` route GET có lệnh ghi; 6 chú thích trỏ số dòng cứng (`server/kho/tinh.js:232`, `thu_P20.js`, `thu_P26c.js`, `thu_THONGBAOKM2.js`).
- `--day-du` lần đầu (trước khi sửa) FAIL 1: `thu_BAO1b` E1 — đã sửa mã thẻ (không sửa bài BAO-1b), nay 130 đạt · 0 hỏng.
- Bài cũ chạy riêng sau khi vá: `thu_MANKHACH1` 53·0, `thu_MANKHACHMENU1` 43·0, `thu_QUET2b` 41·0, `thu_ANHTHE1` 187·0 (trước vòng sửa 1; vòng sửa 1 chỉ đổi thẻ Cài đặt + `videoseries`, cả bốn nằm trong `--day-du` xanh ở trên).

## Cổng `node tu_chay/cong.js chay . 41264f24^ HEAD viec/MANKHACH-2a`
Chạy ở HEAD `caf86715`, cây sạch. Kết quả NGUYÊN VĂN:
```
✗ [A20] phiếu ghi Soát bảo mật: có mà dòng "SOÁT BẢO MẬT: …" cuối của viec/MANKHACH-2a/trang_thai.md chưa có — cần "SOÁT BẢO MẬT: ĐẠT" (skill bước 8b)
✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:
✗ CỔNG ĐỎ (CHẠY) — 2 lý do
```
- `[A20]`: lúc chạy cổng mình chưa ghi dòng kết luận; nay đã ghi `SOÁT BẢO MẬT: ĐẠT` (mục Soát bảo mật ở trên), kiểm lại bằng `node tu_chay/cong.js tinh`.
- `[A13]`: phần lỗi RỖNG (không dòng ✗ nào) — dấu hiệu cổng bị **quá giờ 900 s** của một lệnh (máy mây chậm: cùng bộ kiểm chạy nền không giới hạn thì tự chạy hết trong khoảng 20–25 phút, kết quả 230 đạt · 0 đỏ như trên). Mình KHÔNG khẳng định đây là nguyên nhân chắc chắn — chưa chứng minh được bằng số đo thời gian của chính cổng. Cổng A13 trên máy chủ GitHub (nhanh hơn) mới là phép đo cuối.

## Báo cáo 7 mục
```
VIỆC:        MANKHACH-2a — Màn khách lúc rảnh: danh sách phát ảnh / video do quán tự cài
ĐÃ SỬA:      server/utils/danhSachPhat.js (mới: kiemMuc, maYoutube, hằng số) · server/utils/manKhach.js (kiemCaiDat: hai trần đếm riêng, kiểm mục ảnh / video, chặn hai mục chung ảnh; noiDung: dựng mục ảnh từ kho, video → mã) · server/utils/anhThe.js (loại 'mk': `moi` cấp số, chỉ chủ quán) · server/utils/thongTinMon.js (xuất linkYoutube) · server/routes/man-khach.js (gắn route ảnh) · client/src/pages/CaiDat/ManKhach.jsx + manKhachDanhSach.js (thẻ: thêm ảnh / video, làm sạch, xoá ảnh bỏ sau khi Lưu) · client/src/pages/ManKhach/{chiaTrang.js,TrangRanh.jsx,manKhach.css} (trang ảnh trọn khung, khung video tắt tiếng) · client/src/utils/api.js (đường ảnh mk, giữ khung) · client/dist (build lại)
BÀI THỬ:     cong_cu/thu_MANKHACH2a.js — chạy trên cây gốc cc55bce2 → ĐỎ (18 đạt · 49 hỏng; A1 HTTP 404 vì chưa có route ảnh, L1/L3, D1–D8, U1–U4, V1–V7, C0–C11…); sau khi vá → XANH 67 đạt · 0 hỏng. Đột biến 87/87 BẮT (viec/MANKHACH-2a/dot_bien.py). Đăng ký trong kiem_tra_truoc_khi_giao.js (chayBaiThat).
ĐÃ RÀ K4:    grep man_khach_trang → manKhach.js (kiemCaiDat + noiDung), ManKhach.jsx, 2 bài thử (4 chỗ, đã xử lý; settings.js chỉ gọi kiemManKhach) · grep anhThe.gan / tim( → 1 chỗ gọi mới, các loại cũ bỏ qua tham số pt · grep "loai = 'mk'" → mọi câu SQL của mk đều có điều kiện loại · maYoutube có 2 bản (máy chủ / quầy) — bài C3b canh khớp, lỗi videoseries vá cả hai + chiaTrang.js
CHƯA KIỂM:   (1) video YouTube THẬT trên máy tính bảng thật: bài chỉ dựng khung iframe và kiểm địa chỉ, không phát; chưa biết video bị chủ tắt nhúng, bị chặn theo vùng, có quảng cáo chen, hay máy tính bảng yếu có giật không. (2) Playwright chỉ chụp được khung video trống — không thấy hình thật. (3) ManChay: bài chỉ dò mã nguồn (T2/T3), không dựng ManChay thật với che_do thu / cảm ơn / chọn voucher như kế hoạch mục 5 đã hứa — đổi vì ManChay kéo theo hẹn giờ + gọi mạng. (4) Thẻ Cài đặt (C6–C11) cũng chỉ dò mã nguồn bằng regex, chưa chạy giao diện thật; chưa thử chọn ảnh thật từ điện thoại (ảnh nhiều chi tiết có thể vẫn > 200 KB sau khi thu nhỏ → báo "ảnh vẫn lớn"). (5) Đua `moi` từ hai trình duyệt cùng lúc có thể cấp trùng số (ghi ở Phát hiện). (6) "Đổi ảnh" trên dòng đã lưu đè ảnh trong kho NGAY, kể cả khi chưa bấm Lưu và "Bỏ thay đổi" không khôi phục (đã ghi chú trên giao diện). (7) Ảnh mồ côi trong kho khi bỏ dở trước lúc Lưu. (8) Cổng PR `cong.js chay` ở máy này đỏ [A13] rỗng (nghi quá giờ) — chưa có kết quả cổng xanh. (9) Hai cảnh báo của bộ kiểm là cũ, không thuộc việc này. (10) Người soát bảo mật không đọc đủ hai file thẻ Cài đặt và không mở routes/settings.js.
GIT:         git log --oneline -2 → `8c5eb689 MANKHACH-2a: trang_thai — báo cáo 7 mục, bài học, kết quả cổng…` · `caf86715 MANKHACH-2a: bằng chứng + trang_thai sau sửa BAO-1b E1 (67 ca, 87 đột biến)` (đã push `git push -u origin viec/MANKHACH-2a`; `git log origin/viec/MANKHACH-2a..HEAD` rỗng — kiểm lần cuối ở lượt trả lời)
BÀI HỌC:     KHOÁ 4 · NGUYÊN TẮC 2 · BỎ 2 — chi tiết ở ## Bài học
```

### Đếm từng mục nghiệm thu (phiếu không có mục Nghiệm thu riêng — tách theo Mục tiêu 1–4 + 4 câu đã duyệt)
1. **Mục tiêu 1 — cài đặt thêm / xoá / xếp / giây / bật tắt ảnh (tải lên) và video:** A1–A9 (tải / thay / đọc / xoá), L1–L6 (link), D1–D8 (danh sách, trần, giây 3–120), Q2, C0–C11 (thẻ) — CÓ.
2. **Mục tiêu 2 — lúc rảnh xoay vòng trang thực đơn + mục phát:** D1, U1, U2, V1–V3, S1 — CÓ.
3. **Mục tiêu 3 — lúc thu tiền màn khách KHÔNG đổi:** T1 (đếm bảng đơn / phiên / ví trước = sau), T2 (TrangRanh chỉ ở nhánh rảnh của ManChay), T3 (ManThu / ManChonVoucher / MaGhep không nhắc ảnh / video) — CÓ nhưng chỉ dò mã nguồn, xem CHƯA KIỂM (3).
4. **Mục tiêu 4 — không phát tiếng tự động:** V4 (mute=1, autoplay, controls=0…), V5 (không toàn màn hình), N8 (máy chủ không có trường tiếng) — CÓ.
5. **Câu 1 (mỗi ảnh / video một dòng, xếp ↑↓ chung danh sách):** U2 + D1 — CÓ.
6. **Câu 2 (YouTube luôn tắt tiếng, giây 3–120):** V4, D5 — CÓ.
7. **Câu 3 (ảnh hiện trọn nền tối):** V2 + S2 (object-fit: contain, regex CSS) — CÓ.
8. **Câu 4 (tải / xoá ảnh CHỈ chủ quán; quản lý bật tắt · xếp · giây · link; tối đa 20 mục + 12 trang cũ):** Q1, Q2, Q3, D3, D4, C10 — CÓ.
9. **Phạm vi / Cấm:** `git diff --name-only 41264f24^ HEAD` — mọi file trong Phạm vi, không đụng `ban_mau_pos/`, ManThu / ManChonVoucher / MaGhep, `main` — CÓ.
10. **Soát bảo mật + soát độc lập:** có (xem hai mục trên) — CÓ.

### 1–3 thao tác thử tay cho chủ quán (trên điện thoại / máy tính bảng)
1. Đăng nhập tài khoản **chủ quán** → Cài đặt › Màn khách → bấm **+ Ảnh**, chọn một ảnh quảng cáo; bấm **+ Video**, dán một link YouTube (vd: `https://youtu.be/…`); bấm **Lưu**.
2. Mở trang `/man-khach` trên máy tính bảng đã ghép (lúc quầy rảnh): đợi các trang xoay vòng — ảnh hiện **trọn khung** (không cắt), video tự chạy và **không có tiếng**.
3. Ở quầy tạo một đơn và bấm thu bằng mã QR: màn khách phải đổi sang mã QR + món + tổng, **khung video biến mất** (không phát phía sau).

## Bài học
- **KHOÁ 1** — `thu_MANKHACH2a` ca L3/C3b/U4: link `embed/videoseries?list=…` (đủ 11 ký tự) bị từ chối ở máy chủ, quầy và màn khách; đột biến VS-MA-GIU-CHO / -CLIENT / -MAN (BẮT).
- **KHOÁ 2** — ca C10: bước nối thẻ Cài đặt (đổi ảnh dòng cũ bằng `moi`, khoá nút lúc tải, quản lý không thấy nút ảnh) + 9 đột biến.
- **KHOÁ 3** — ca C11: danh sách "đã lưu" nạp lại sau mỗi lần tải, xoá ảnh cũ chỉ SAU lệnh Lưu, lọc 404; BV-NAP-LAI-DA-LUU, VS-XOA-ANH-TRUOC-KHI-LUU, VS-XOA-ANH-BO-LOC-404.
- **KHOÁ 4** — ca D2b: ảnh trong kho đổi phiên bản mà danh sách không lưu lại → màn khách nhận ngay đường dẫn mới (VS-ANH-DUONG-CU từng SỐNG vì bài chưa có ca đó); cùng đợt: mã ảnh sai KHÔNG kèm đường dẫn (VS-MA-ANH-SO-LE / -0 từng SỐNG vì luật đường dẫn che luật mã), mục TẮT có link đúng (VS-TAT-VAN-PHAT), fullscreen trong `allow=` (VS-FULLSCREEN).
- **NGUYÊN TẮC 1 (đề xuất, ngoài Phạm vi — chat soát duyệt)** — K4: bộ rút mã bằng regex "11 ký tự" phải có ca cho TỪNG dạng đường dẫn đặc biệt của chính dịch vụ (`videoseries`, mã giữ chỗ), cùng loại với `youtube.com.evil.com` đã chặn.
- **NGUYÊN TẮC 2 (đề xuất, ngoài Phạm vi)** — K3 / K6: bài cũ dò mã nguồn bằng KHOẢNG CÁCH ký tự (`thu_BAO1b` E1: `api.put … await tai()` trong 600 ký tự) sẽ đỏ khi mã mới chen vào giữa; sửa thẻ giao diện thì chạy `--day-du` SỚM, không đợi cuối; và khi kế hoạch hứa một ca dựng thật (ManChay) mà bài chuyển sang dò chuỗi thì báo cáo phải ghi chỗ đổi.
- **BỎ 1** — Người gác chặn `sed -i`, ghép lệnh sau script: chỉ lệnh lẻ, đã đổi sang Edit / Write.
- **BỎ 2** — Bộ kiểm lần đầu 4 đỏ do kho nông (đã xử lý bằng `--unshallow` từ lượt 1).

## Ghi chú cuối
- Cảnh báo cổng [A13] ở trên: xem mục Cổng.
- Chưa dọn việc "ảnh mồ côi trong kho" — ghi ở Phát hiện, chủ quán quyết có mở việc dọn không.

SOÁT BẢO MẬT: ĐẠT
Chat POS bàn 51 (17.12): gộp origin/main (#235 ANH-O-2, #236 KENH-1a, #237 BH-3, #238 KHO-2c) — xung đột client/dist + `server/utils/anhThe.js` MAN_ANH (ghép chữ ô cố định của ANH-O-2 + loại mk). Chạy lại: thu_MANKHACH2a 67/0, thu_ANHAPP1 88/0, thu_ANHO2 53/0.

HEAD ĐÃ KIỂM: 6da6bc8b
