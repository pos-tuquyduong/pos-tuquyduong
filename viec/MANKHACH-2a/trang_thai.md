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
