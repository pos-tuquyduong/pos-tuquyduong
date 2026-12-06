# AM-THANH-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
Nhánh `viec/AM-THANH-1`. HEAD = FETCH_HEAD = `8299817` (bằng nhau; kho nông `true`, không phải kéo).
```
8299817 PHIEU: AM-THANH-1 — tieng bao o quay: tai len, gan cho tung viec, quan ly mot cho (Sonnet, viec thuong, soat bao mat co) — chat ban 44
e0a7d96 Merge pull request #128 from pos-tuquyduong/viec/GON-MENU-2
0dfdf67 GON-MENU-2: chat ban 44 ghep lai sau #127, HEAD DA KIEM d1228c5d
```

## Nhật ký
- 02.12 ~01:15 UTC — đọc code, viết `ke_hoach.md`; agent soát kế hoạch báo sót 4 bài cũ + vài ca → bổ sung `ke_hoach.md` §7.
- ~01:25 — viết `thu_AMTHANH1.js` trước, chạy trên gốc: ĐỎ. Rồi máy chủ → quầy → build dist → sửa 9 bài cũ → `--day-du` xanh.
- ~01:50 — `dot_bien.py` lần 1: 78/79 (1 SỐNG, siết ca H4). Bằng chứng đỏ + `SỐ CA`.
- Giữa phiên container khởi động lại (agent soát vòng 1 dừng giữa chừng; `SendMessage` bị người gác chặn → khởi chạy lại agent mới, cùng nhiệm vụ). Không mất commit (đã push).
- Soát vòng 1 → vòng sửa 1; soát vòng 2 → vòng sửa 2; soát vòng 3 ĐẠT (còn lỗi nhẹ) + soát bảo mật ĐẠT → vòng sửa 4 (LUAT §6.5), `SOÁT LẦN CUỐI: chat soát thay`.
- Cuối: `--day-du` PASS 155 · FAIL 0; đột biến 114/114 BẮT; cổng `cong.js chay` ĐẠT.
- Model phiên: `claude-sonnet-5-5`; không thấy thông báo đổi model giữa phiên.

## Câu hỏi
(chưa có)

## Phát hiện
- (3) "máy in báo lỗi / lệnh in kẹt": hộp in của trình duyệt (`inQuaIframe`, components/InPhieu.jsx) không có tín hiệu lỗi máy in; chỗ bắt lỗi in nằm ở `GiaoHang/index.jsx` và `InvoicePrint.jsx` — ngoài Phạm vi. Chưa gán tiếng.
- (4) Ahamove "tài xế nhận / huỷ": màn Giao hàng chỉ có tín hiệu "tới giờ gọi tài xế / nhắc" (`GiaoHang/index.jsx:75`, đã kêu `keuChuong('ding'/'bip')` cứng, ngoài Phạm vi); không có tín hiệu chuyển trạng thái. Chưa gán tiếng.

## Bảng chỗ vá → đột biến (viec/AM-THANH-1/dot_bien.py — 114 đột biến; kết quả ở mục Đột biến)

- `server/routes/am-thanh.js` — cửa tải lên (đếm 12 trong câu ghi) · quyền · phát công khai · xoá tiếng đang gán · danh sách việc gộp cài đặt · lỗi GET /: `BV-bo-kiem-byte-dau`, `VS-dem-12-dung-nho-hon-hoac-bang`, `BV-bo-dem-trong-cau-ghi`, `VS-dem-doc-roi-ghi-hai-buoc`, `VS-ten-khong-cat-dau-cach`, `VS-thoi-luong-bo-kiem-dang-so`, `VS-tao-luc-gio-UTC-co-hau-to`, `VS-duong-thieu-phien-ban`, `BV-bo-quyen-POST`, `BV-bo-quyen-DELETE`, `VS-GET-danh-sach-doi-quyen-quan-ly`, `BV-GET-danh-sach-bo-dang-nhap`, `VS-GET-cong-khai-doi-dang-nhap`, `VS-GET-bo-kiem-phien-ban`, `VS-GET-bo-nosniff`, `VS-GET-kieu-sai`, `BV-xoa-khong-doi-khoa-ve-ding`, `VS-xoa-chi-doi-viec-dau`, `VS-xoa-bo-gia-tri-bat-tat`, `VS-tieng-mat-tra-duong-chet`, `VS-GET-loi-dung-loiGhi`, `VS-GET-am-luong-hong-van-tra`, `VS-GET-am-luong-hong-khong-tran-100`, `VS-GET-bat-la-thanh-tat`
- `server/utils/amThanh.js` — kiểm byte đầu (mp3 · m4a · aac · wav · ogg, từng vế khung MPEG, nhãn ftyp) · giới hạn byte / số tiếng / tên / thời lượng · danh sách việc + mặc định · kiểm khoá cài đặt: `VS-wav-chi-nhin-RIFF`, `VS-mp3-khung-nhan-moi-0xFF`, `VS-mp3-khung-bo-bit-dong-bo`, `VS-mp3-khung-bo-kiem-phien-ban`, `VS-mp3-khung-bo-kiem-lop`, `VS-mp3-khung-bo-kiem-bitrate`, `VS-mp3-khung-bo-kiem-tan-so`, `VS-ftyp-nhan-moi-nhan-ISO-BMFF`, `VS-ftyp-bo-nhan-mp42`, `VS-ftyp-bo-nhan-iso-3-6`, `VS-ftyp-bo-ho-3gp-3g2`, `VS-ftyp-bo-nhan-3g2`, `VS-bo-nhan-aac-adts`, `VS-bo-nhan-m4a`, `VS-bo-nhan-ogg`, `BV-gioi-han-byte-ve-1MB`, `VS-gioi-han-byte-thap-mot`, `VS-gioi-han-byte-cao-mot`, `VS-so-tieng-13`, `VS-so-tieng-11`, `VS-ten-39`, `VS-ten-41`, `VS-thoi-luong-5999`, `VS-thoi-luong-6001`, `VS-GET-cache-ngan`, `BV-mat-khoa-cu-don_app`, `VS-ck_ve-mac-dinh-bat`, `VS-don_app-mac-dinh-tat`, `VS-settings-tai-nhan-moi-thu`, `VS-settings-am-luong-tran-1000`, `VS-settings-chi-kiem-khoa-cu`, `VS-ftyp-nhan-moi-mif1`, `VS-ftyp-nhan-moi-avis`
- `server/routes/settings.js` — kiểm khoá chuông dùng chung một chỗ: `BV-settings-bo-kiem-khoa-moi`, `BV-settings-ve-mang-tieng-rieng`
- `server/nang_cap/044_am_thanh.js` — bảng pos_am_thanh: `BV-bang-044-thieu-cot-thoi-luong`
- `server/routes/backup.js` — bảng miễn sao lưu: `BV-backup-bo-pos_am_thanh`
- `server/index.js` — gắn route: `BV-index-bo-gan-am-thanh`
- `client/src/pages/BanHang/ManQr.jsx` — kêu "tiền CK về" đúng một lần: `BV-bo-keuViec-ck_ve`, `VS-keu-ca-khi-xac-nhan-tay`, `VS-keu-ca-khi-huy`, `VS-keu-truoc-daXong-keu-lap`
- `client/src/components/DonAppNoi.jsx` — keuChuong / keuViec / bộ nhớ tải một lần / rơi về Ding / AudioContext tạo trong cú bấm + đóng / useDonApp / hằng số: `BV-keuChuong-khong-giu-trong-may`, `VS-loi-tai-nho-mai`, `BV-loi-tai-khong-ve-Ding`, `VS-am-luong-0-van-keu`, `VS-keuViec-bo-qua-tat`, `VS-nut-thu-khong-kep-khi-tat`, `VS-keuViec-nuot-loi-khi-thu`, `VS-keuViec-nem-loi-thuong`, `VS-iOS-AudioContext-tao-sau-await`, `VS-iOS-keuViec-thu-tao-am-sau-await`, `VS-iOS-keuViec-khong-chuyen-ac-san`, `VS-keuViec-doc-sai-viec`, `BV-useDonApp-bo-keuViec`, `VS-useDonApp-bo-mayOQuan`, `VS-AM_LUONG_MAC_DINH-may-lech`, `VS-roi-ve-Ding-tao-AudioContext-moi`, `BV-bo-dong-AudioContext-am-luong-0`, `BV-bo-dong-AudioContext-viec-khong-co`, `BV-bo-dong-AudioContext-loi-cau-hinh`
- `client/src/pages/DonApp.jsx` — nút thử chuông: `VS-DonApp-thu-khong-co-co-thu`
- `client/src/utils/api.js` — layByte qua goiFetch + hạn giờ: `VS-api-layByte-fetch-tran`, `VS-layByte-bo-han-gio`
- `client/src/pages/CaiDat/AmThanh.jsx` — màn Âm thanh + kiểm trước khi gửi + tronNhap (giữ nháp) + catTen + LoiO / Thử lại: `VS-kiem-tep-byte-lech`, `BV-kiem-tep-bo-byte`, `VS-kiem-tep-thoi-luong-lech`, `BV-kiem-tep-bo-thoi-luong`, `BV-kiem-tep-bo-NaN`, `VS-AmThanh-giu-nhap-chua-cham`, `VS-AmThanh-luon-lay-may-chu-mat-nhap-dang-sua`, `VS-AmThanh-nghe-so-70-cung`, `VS-AmThanh-xoa-khong-sua-nhap`, `VS-AmThanh-cat-ten-theo-UTF16`, `BV-AmThanh-bo-LoiO`, `BV-AmThanh-bo-nut-thu-lai`, `VS-AmThanh-chu-duoi-6-giay`, `VS-tronNhap-bo-qua-am-luong`, `VS-tronNhap-bo-qua-bat-tat`, `VS-tronNhap-bo-qua-tieng`, `VS-AmThanh-viet-cung-khoa`, `BV-AmThanh-khong-bao-ve-ding`, `VS-AmThanh-chep-danh-sach-viec`
- `client/src/pages/QuanLy/menu.js` — nút "Âm thanh" + từ khoá: `BV-menu-bo-Am-thanh`, `VS-menu-tuKhoa-chuong-don-app-o-Gio-mo-cua`, `VS-menu-Am-thanh-quyen-khac`
- `client/src/pages/CaiDat/theCaiDat.js` — quyền thẻ amThanh: `BV-theCaiDat-bo-amThanh`, `VS-theCaiDat-amThanh-quyen-khac`
- `client/src/pages/Settings.jsx` — nhánh amThanh + ghi chú sao lưu: `BV-Settings-bo-nhanh-amThanh`, `BV-Settings-bo-ghi-chu-sao-luu`

## Đột biến (kết quả chạy `python3 viec/AM-THANH-1/dot_bien.py`, lần cuối 02.12 sau vòng sửa 4)
ĐỐI CHỨNG (bản chưa đột biến) XANH · 152 đạt · 0 hỏng. TỔNG: 114 đột biến · BẮT 114 · SỐNG 0 · HỎNG 0 · LẠC 0.
Lịch sử: lần 1 = 78/79 (SỐNG `BV-index-bo-gan-am-thanh` — ca H4 không neo đầu dòng, đã siết); sau vòng sửa 1 = 96/96 (2 ca bitrate / phiên bản chưa cô lập từng vế → sửa ca); sau vòng sửa 2 = 103/103; sau vòng sửa 4 = 114/114.
Không dùng "N/N lần sạch" làm bằng chứng: mọi đột biến đều đỏ TẤT ĐỊNH trên bản chưa vá (kể cả đua 12 tiếng — `VS-dem-doc-roi-ghi-hai-buoc` đỏ ở ca B2 mỗi lần chạy).

## Bài thử cũ sửa
Không có mục `## Bài thử cũ sửa` trong phiếu và KHÔNG cần: cả 9 bài cũ đổi (thu_SAOLUU2 · ANHMON1 · KHOGON2 · GIAODIEN1 · GIAODIEN2 · BAO1b · GONMENU1 · GONMENU2 · NDAPI1) đều ĐỎ trên cây gốc `8299817` (xem `bang_chung_do.txt`) — là bài sửa thường theo hành vi chủ quán đã duyệt (LUAT §6.8, §6.9), vẫn so BẰNG, không nới.

## Soát vòng 1 (agent độc lập, nhánh ở HEAD 4d7e20bf) — KHÔNG ĐẠT, toàn lỗi NHẸ
Báo cáo (giữ nguyên các mục LỖI / NGHI NGỜ / NGHIỆM THU, bỏ chữ dẫn):
- LỖI 1 `kiem_tra_truoc_khi_giao.js` — `cong_cu/thu_AMTHANH1.js` chưa nối `chayBaiThat` → `npm test` / cổng A13 không chạy bài mới — K3/K6. **Đã sửa** (vòng sửa 1, dòng `chayBaiThat` + ca H7).
- LỖI 2 `DonAppNoi.jsx` `phatTaiLen` — AudioContext tạo SAU khi chờ mạng → iPad / iPhone nút Nghe thử có thể câm — K3/K1. **Đã sửa** (F16).
- LỖI 3 `AmThanh.jsx` — `tai()` ghi đè nháp chưa Lưu. **Đã sửa** (vòng 1 giữ nháp; vòng 2 `tronNhap` chỉ giữ nháp ĐANG sửa dở).
- LỖI 4 `AmThanh.jsx` — `.slice(0, 40)` cắt theo UTF-16 → `encodeURIComponent` ném lỗi với emoji. **Đã sửa** (`catTen`, G25).
- LỖI 5 `amThanh.js` — `ftyp` nhận mọi ISO-BMFF (HEIC / MP4 video). **Đã sửa** (danh sách nhãn, A10 / A10b / A9b).
- LỖI 6 `amThanh.js` — khung MPEG chỉ kiểm 2 byte, đột biến không phân biệt từng vế. **Đã sửa** (kiểm thêm bitrate + tần số, ca và đột biến từng vế).
- LỖI 7 `VS-GET-am-luong-hong-van-tra` bị bắt nhầm lý do (không có ca âm lượng hỏng trong CSDL). **Đã sửa** (E15).
- LỖI 8 `GET /` dùng `loiGhi` — lời 500 sai nghĩa đường đọc. **Đã sửa** (E17).
- LỖI 9 thiếu `<LoiO>` + nút thử lại so với thẻ chuông cũ (BAO-1b). **Đã sửa** (G27).
- LỖI 10 chữ "dưới 6 giây" ≠ mã. **Đã sửa** (G28, "tối đa").
- NGHI NGỜ (ghi nhận, không sửa): `thoi_luong_ms` do máy khai (phiếu quy định "ở máy"; giới hạn thật = 100 KB) · ManQr "kêu một lần" chỉ có quét cấu trúc (G16), chưa chạy React · tiếng tải lên chỉ tải lúc kêu lần đầu (không tải trước) · `layByte` dùng đường dẫn tuyệt đối `/api/pos/...` (bỏ qua `VITE_API_URL`, cùng quy ước ảnh món) · bài thử mới ~600 dòng so với ngân sách phiếu ~300.
- NGHIỆM THU vòng 1: 4/7 đủ bằng chứng (A1 · A2 · A3 · A5); A4 thiếu dòng "định dạng đã thử"; A6 chưa nối cổng; A7 chưa làm.

## Soát vòng 2 (agent độc lập, HEAD đã gồm vòng sửa 1) — KHÔNG ĐẠT, chỉ lỗi NHẸ (không đụng tiền / dữ liệu khách / lộ thông tin)
Đã kiểm 10 sửa của vòng 1: đều CÓ THẬT. `dot_bien.py` 96/96 BẮT, `thu_AMTHANH1` 134 ca khớp SỐ CA. Khung MPEG KHÔNG chặn oan (810/810 tổ hợp header hợp lệ; mp3 sinh bằng ffmpeg CBR / VBR / 8–22 kHz / mono / bóc ID3 đều qua).
- LỖI 1 `amThanh.js:16` nhãn `ftyp` chặn oan tệp thật: `iso3`–`iso6`, `3g2a`, `3gp1/2`, … (thử bằng ffmpeg) — K5. **Đã sửa** (vòng sửa 2: nhãn + ca K5 từng nhãn A9b + đột biến).
- LỖI 2 `AmThanh.jsx:53` giữ nháp không phân biệt "đang sửa" với "bản chép lúc mở màn" — K4. **Đã sửa** (`tronNhap`, G26a–d).
- LỖI 3 `am-thanh.js` catch của `GET /` không có ca và không có đột biến; G26 chỉ dò regex — K3. **Đã sửa** (ca E17 chạy hành vi thật, đột biến `VS-GET-loi-dung-loiGhi`; G26 đổi thành ca hành vi).
- LỖI 4 `DonAppNoi.jsx` sửa iOS chỉ phủ nút ▶ ở màn Âm thanh; nút "Thử chuông" ở `DonApp.jsx` đi qua `keuViec` (`await` trước khi tạo AudioContext) — K4. **Đã sửa** (`keuViec` với `thu` tạo AudioContext trước `await`, truyền xuống; F17 / F18).
- LỖI 5 `AmThanh.jsx` viết cứng `70` — K4. **Đã sửa** (dùng `AM_LUONG_MAC_DINH`, G26f).
- NGHI NGỜ: PUT /settings nhận `tai:<id>` kể cả id không tồn tại (GET / rơi về ding — không hậu quả) · việc "Tiền CK về" mặc định TẮT (báo chủ quán phải bật) · ManQr không kêu ở "Xác nhận tay" (hợp lý).
- NGHIỆM THU vòng 2: 5/6 (A1–A3, A5, A6 đủ); A4 thiếu ghi "định dạng đã thử" (đã ghi ở mục A4 bên dưới).

## Soát vòng 3 (agent độc lập, HEAD đã gồm vòng sửa 2) — ĐẠT (không còn lỗi NẶNG; còn lỗi NHẸ)
- LỖI 1 `DonAppNoi.jsx` đường rơi về Ding tạo AudioContext MỚI sau `await` — K3/K7 iOS. **Đã sửa** (vòng sửa 4: một AudioContext của cú bấm dùng cho cả hai đường; F6 / F7 đòi `tao === 1`).
- LỖI 2 AudioContext giả không đếm `close` → đột biến bỏ `dongAm` không bị bắt — K3. **Đã sửa** (đếm `dong`; ca F19–F21 + 3 đột biến).
- LỖI 3 `tronNhap` thiếu ca từng trường (bat / tieng / am_luong) — K3. **Đã sửa** (G26g–i + 3 đột biến).
- LỖI 4 ca từ chối nhãn ftyp chỉ có `heic` / `avif` — K3. **Đã sửa** (A10b 14 nhãn + 2 đột biến nới `mif1` / `avis`).
- LỖI 5 `AM_LUONG_MAC_DINH` 70 nằm ở hai phía, chỉ có chú thích — K4. **Đã sửa** (ca F0b so bằng nhau + đột biến).
- LỖI 6 `trang_thai.md` thiếu mục đột biến / nhật ký / định dạng đã thử — hồ sơ. **Đã sửa** (file này).
- NGHI NGỜ: `luu()` ghi cả khoá việc chưa chạm theo giá trị lần tải trước (hai người quản lý cùng sửa — một cửa hàng một chủ) · `layByte` không có hạn giờ → **đã sửa** (HAN_TAI_BYTE_MS 10 giây, G29) · mp4 video nhãn `isom` / `mp42` lọt (≤ 100 KB, `audio/mp4` + `nosniff`, chỉ giải mã ở máy quầy — chấp nhận, ghi chú).
- NGHIỆM THU vòng 3: A1 – A6 = 6/6 có bằng chứng code.
Lần soát cuối chỉ còn lỗi NHẸ (không đụng tiền / điểm / ví / lộ thông tin / ngoài Phạm vi / file Cấm) → LUAT §6.5: làm vòng sửa 4 ngay trong phiếu (chỉ đúng các lỗi lần soát nêu + ca thử + đột biến), chạy bài thử, `--day-du`, cổng.
SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật
Soát bước 2 (agent độc lập, HEAD e9bb71bb, trước vòng sửa 4) — báo cáo NGUYÊN VĂN (rút phần dẫn):

# Soát bảo mật AM-THANH-1: không tìm thấy lỗ hổng
Đã đọc `server/routes/am-thanh.js`, `server/utils/amThanh.js`, `server/nang_cap/044_am_thanh.js`, diff `server/index.js` / `settings.js` / `backup.js`, và phía quầy (`DonAppNoi.jsx`, `AmThanh.jsx`, `api.js`, `DonApp.jsx`, `ManQr.jsx`). Không có lỗ hổng nào đạt ngưỡng 80% chắc chắn.
- (a) GET công khai `/api/pos/am-thanh/:id/:phienBan`: `id` `^\d+$`, `phienBan` `^[0-9a-f]+$`, SQL tham số hoá, byte lấy từ cột CSDL (không đọc tệp → không path traversal); Content-Type do MÁY CHỦ gán qua `loaiAmThanh()` trong tập cố định, không lấy từ lời khai; `X-Content-Type-Options: nosniff` + `audio/*` → mp3 giả chèn HTML không chạy script; nhãn ảnh heic / avif / mif1 bị loại; không lộ gì ngoài byte tiếng.
- (b) POST: `authenticate` → `checkPermission('manage_settings')` → bộ đọc thân (không quyền thì không đọc byte); >100 KB → 413; kiểu theo byte đầu; `ten` ≤ 40 ký tự, `thoi_luong_ms` `^\d{1,9}$` ≤ 6000 (chỉ siêu dữ liệu); INSERT tham số; đếm 12 tiếng trong câu ghi.
- (c) DELETE: `id` số; UPDATE + DELETE tham số hoá trong một giao dịch; cần `manage_settings`; lỗi chỉ `error` + `code`.
- (d) PUT /settings: `tai:<id>` phải khớp `^tai:[1-9]\d{0,8}$`; tiếng có sẵn trong danh sách; bật 0/1; âm lượng 0–100; vẫn `authenticate` + `manage_settings`; phép kiểm cũ được thay bằng phép chặt hơn, không hồi quy.
- (e) GET `/`: cần đăng nhập; chỉ trả id, tên, loại, kích thước, thời lượng, phiên bản, đường dẫn, giờ tạo + 6 khoá cài đặt các việc; không trả `du_lieu`, không có dữ liệu khách / giá vốn; `IN (...)` chỉ ghép dấu `?`.
- (f) Quầy: `layByte(duong)` nhận đường dẫn tương đối cùng origin do máy chủ dựng (id số + phiên bản hex) → không SSRF / chuyển hướng; tên tiếng vẽ bằng React (`{t.ten}`, `<option>`), không `dangerouslySetInnerHTML`; byte tải về chỉ vào `decodeAudioData`; `encodeURIComponent` cho `ten`.
- (g) Lỗi trả ra luôn `{error, code}` lời tiếng Việt cố định; `err.message` chỉ vào `console.error`.
- Khác: `pos_am_thanh` nằm trong `BANG_KHONG_XUAT_EXCEL` (tiếng không ra file sao lưu — thu hẹp bề mặt); bước 044 chỉ `CREATE TABLE IF NOT EXISTS`.
Kết luận của agent: không có lỗ hổng mức HIGH hay MEDIUM mới trong diff này. Bước 3 (lọc báo nhầm): không cần chạy — bước 2 không tìm được lỗ hổng nào (số lỗi trước lọc 0 · sau lọc 0).
Vòng sửa 4 (sau bản soát này) chỉ đổi phía quầy: `DonAppNoi.jsx` (dùng lại một AudioContext, đóng đúng chỗ) và `utils/api.js` (`layByte` có hạn giờ, AbortController) — không đổi quyền, đường dẫn, SQL, tệp nhận vào; không phải bề mặt mới cho soát bảo mật.
SOÁT BẢO MẬT: ĐẠT

## A4 — định dạng đã thử
- Đã thử trên máy chủ mây (kiểm byte đầu + giải mã không có): mp3 (ID3 và khung trần, MPEG-1 / 2 / 2.5, bitrate tự do), m4a (nhãn M4A · mp42 · isom · iso2–iso6), 3gp / 3g2, aac ADTS, wav, ogg / opus — ĐỀU được máy chủ nhận (bài thử A9 / A9b, agent soát cũng sinh tệp thật bằng ffmpeg: m4a faststart + phân mảnh, ogg vorbis + opus, 3gp). flac, w64, caf, aiff, webm bị từ chối (ngoài phiếu).
- **CHƯA thử** giải mã / phát thật trên Chrome, Safari (iPad / iPhone), loa thật: máy mây không có trình duyệt có tiếng và không có thiết bị Apple. Khuyến nghị cho quầy: mp3 hoặc m4a (cả Chrome lẫn Safari đọc được); ogg / opus Safari cũ KHÔNG đọc được → máy sẽ báo "Máy này không đọc được tiếng đó" ngay lúc chọn tệp (docThoiLuong) — không lưu tiếng mà quầy không phát được.

## Phát hiện (thêm sau soát)
- `GiaoHang/index.jsx:75` (ngoài Phạm vi) còn `keuChuong('ding' | 'bip')` cứng cho "tới giờ gọi tài xế / nhắc": không gán được cho việc nào ở màn Âm thanh. Đề xuất việc sau: thêm việc `giao_toi_gio` / `giao_nhac` vào `VIEC` (utils/amThanh.js) và đổi hai lời gọi thành `keuViec('giao_toi_gio')`.
- (3) máy in báo lỗi và (4) Ahamove nhận / huỷ: xem Phát hiện trên.
- Tiếng tự kêu khi có đơn App (polling, không có cú bấm) vẫn dính chính sách tự phát của trình duyệt (Chrome / Safari chặn âm thanh khi người dùng chưa từng chạm trang) — có từ trước việc này, không phải lùi; máy ở quán nên được chạm màn một lần sau khi mở.
- Việc "Tiền chuyển khoản đã về" MẶC ĐỊNH TẮT (hôm nay không kêu → "chưa tải gì thì như hôm nay"): chủ quán phải bật ở Quản lý › Âm thanh.
- Số bước nâng cấp `044` có thể trùng nhánh khác khi gộp (phiếu đã ghi: chat đổi lúc gộp). `AM_LUONG_MAC_DINH` và tên 3 tiếng có sẵn (`ding`/`chuong`/`bip`) còn có bản chép ở máy (`DonAppNoi.jsx` — tần số Web Audio cần ở máy); `AM_LUONG_MAC_DINH` đã có ca so bằng (F0b), tên tiếng thì không.
- `tu_chay` không ép "mọi `cong_cu/thu_*.js` do một phiếu thêm phải có `chayBaiThat`": phát hiện lỗi này nhờ agent soát grep tên bài (và `thu_ANHMON2.js` hiện cũng chưa nối). Xem đề xuất KHOÁ ở Bài học.

## Bài học (bước 11)
Sự cố của việc này: bài mới quên nối cổng (agent soát bắt); iOS tạo AudioContext sau `await` (2 chỗ, bắt ở vòng 1 và 2); nháp màn hình bị ghi đè (2 vòng); nhãn `ftyp` rộng quá rồi hẹp quá (chặn oan iso6 / 3g2a); ca "xanh oan" (đột biến thay cả dòng, ca đạt vì lý do khác, AudioContext giả không đếm đóng); 3 lần người gác chặn lệnh do cú pháp (ghép `node` với `python3` / `cd` sai vị trí, ghi vào `/tmp`); container khởi động lại giữa phiên.
- **KHOÁ 1 (đã làm, trong Phạm vi)** — ca H7 của `thu_AMTHANH1.js`: bài mới PHẢI có dòng `chayBaiThat` trong `kiem_tra_truoc_khi_giao.js` (đỏ trên bản chưa nối). Lý do: lỗi này chỉ lộ khi agent soát grep tên bài.
- **KHOÁ 2 (đã làm)** — AudioContext giả của bài thử đếm tạo / resume / đóng (F16, F19–F21, F6–F7 đòi `tao === 1`) + 6 đột biến: khoá "tạo trong cú bấm", "dùng lại cho đường rơi về Ding", "đóng khi không phát".
- **KHOÁ 3 (đã làm)** — ca K5 cho MỌI nhãn `ftyp` hợp lệ (A9b, 21 nhãn) và ca từ chối cho MỌI nhãn ảnh / mov / video họ hàng (A10b, 14 nhãn), mỗi vế khung MPEG một ca chỉ sai đúng vế đó.
- **KHOÁ 4 (đề xuất, NGOÀI Phạm vi — `tu_chay/cong.js`)** — cổng A13: mọi file `cong_cu/thu_*.js` do phiếu thêm mà không có `chayBaiThat('cong_cu/<file>')` trong `kiem_tra_truoc_khi_giao.js` → ĐỎ. Ca đỏ: thêm một `thu_X.js` mới không nối → cổng báo `✗`. (Ghi chú: `thu_ANHMON2.js` hiện cũng chưa nối — hỏi chủ quán trước khi nối.)
- **NGUYÊN TẮC 1 (đề xuất cho `KHUON_LOI.md`, K3)** — phép kiểm kiểu tệp theo byte đầu / danh sách trắng nhãn: danh sách chốt từ tệp THẬT nhiều nguồn (ffmpeg: iso6, 3g2a bị chặn oan lần đầu); mỗi vế điều kiện một ca chỉ sai đúng vế đó; mỗi họ cùng khung (ISO-BMFF: m4a / heic / avif) có ca từ chối; đột biến "nới phép" cho từng nhãn. Đã gây: VS-mp3-khung bỏ vế phiên bản vẫn SỐNG vì ca sai hai vế cùng lúc.
- **NGUYÊN TẮC 2 (đề xuất, K4/K7)** — mọi `AudioContext` do nút bấm gọi: tạo + `resume()` đồng bộ trong cú bấm, trước mọi `await`; đường rơi-về dùng LẠI chính nó; quét MỌI chỗ gọi (`keuChuong` / `keuViec`) khi viết "đã phủ iOS". Đã gây: vòng 1 (phatTaiLen), vòng 2 (keuViec của nút thử), vòng 3 (đường rơi về Ding).
- **NGUYÊN TẮC 3 (đề xuất, K4)** — "giữ nháp khi tải lại" phải trả lời "nháp là gì so với giá trị máy chủ": nháp chưa chạm không phải nháp (so với bản chụp lần tải trước, từng trường). Hàm trộn là hàm thuần có ca từng trường.
- **NGUYÊN TẮC 4 (đề xuất, K3)** — sửa theo lời người soát phải có ca HÀNH VI + đột biến đưa đúng lỗi cũ trở lại; ca "regex trên nguồn" chỉ là phép tĩnh (ghi rõ). Đã gây: catch của `GET /` và G26 lần đầu không có gì giữ.
- **BỎ 1** — container khởi động lại giữa phiên (lần này không mất việc nhờ commit + push thường xuyên; nhắc lại luật đã có).
- **BỎ 2** — 3 lần người gác chặn lệnh (`B-PHANTICH` ghép `node` + `python3`, `B-CD-VITRI`, `G0-NGOAI` ghi `/tmp`): luật người gác đã rõ trong skill, chỉ xảy ra do thói quen lệnh dài; viết lại thành lệnh đơn.
- **BỎ 3** — `SendMessage` bị chặn khi muốn tiếp tục agent soát: đã có cách (khởi chạy agent mới); không đáng thành luật.
Dọn: không có lời dặn trong `KHUON_LOI.md` / `CLAUDE.md` mà phép kiểm mới đã làm thay hoàn toàn → không đề xuất xoá. `KHUON_LOI.md` không đổi (ngoài Phạm vi).

## Báo cáo 7 mục (CLAUDE.md §7)
```
VIỆC:        AM-THANH-1 — Tiếng báo ở quầy: chủ quán tải tiếng riêng lên, gán cho từng việc, quản lý một chỗ (Quản lý › Âm thanh)
ĐÃ SỬA:      server/utils/amThanh.js (mới) — hằng số, danh sách việc, kiểm kiểu theo byte đầu, kiểm khoá cài đặt · server/routes/am-thanh.js (mới) — GET danh sách, POST tải lên, DELETE (xoá thì việc về Ding trong 1 giao dịch), GET công khai :id/:phienBan · server/nang_cap/044_am_thanh.js (mới) — bảng pos_am_thanh · server/index.js — gắn route · server/routes/settings.js — kiểm khoá chuông dùng chung một chỗ (khoá cũ don_app_chuong_* giữ nguyên) · server/routes/backup.js — pos_am_thanh vào danh sách miễn sao lưu
             client/src/pages/CaiDat/AmThanh.jsx (mới) · components/DonAppNoi.jsx — keuChuong một hàm + keuViec · components/CaiDatChuong.jsx (xoá, dời vào AmThanh) · pages/BanHang/ManQr.jsx — kêu "tiền CK về" một lần · pages/DonApp.jsx · pages/Settings.jsx · pages/QuanLy/menu.js · pages/CaiDat/theCaiDat.js · utils/api.js — layByte · client/dist (build)
             kiem_tra_truoc_khi_giao.js — nối thu_AMTHANH1 · cong_cu/thu_AMTHANH1.js (mới, 152 ca) + 9 bài cũ sửa theo hành vi đã duyệt
BÀI THỬ:     chạy trên bản chưa vá → ĐỎ (4 đạt · 109 hỏng: không có route / bảng, DonAppNoi chưa có keuViec, AmThanh.jsx chưa có…; 9 bài cũ sửa đều ĐỎ trên gốc); sau khi vá → XANH (152 ca; `--day-du` PASS 155 · FAIL 0; đột biến 114/114 BẮT; cổng `cong.js chay` ĐẠT)
ĐÃ RÀ K4:    grep "keuChuong|TIENG_CHUONG|don_app_chuong|CaiDatChuong" toàn client/src + server + cong_cu → keuChuong 4 nơi gọi (DonAppNoi, DonApp→keuViec, AmThanh, GiaoHang một đối số — ngoài Phạm vi, vẫn đúng), TIENG_CHUONG / CaiDatChuong hết, don_app_chuong_* chỉ còn ở utils/amThanh.js (một chỗ) · grep "BANG_KHONG_XUAT_EXCEL" → backup.js + 3 bài cũ (đã sửa) · grep `catch {}` / `.catch(() => {})` trong phần mới → chỉ chỗ có lý do + console.warn
CHƯA KIỂM:   (1) Phát / giải mã tiếng THẬT trên Chrome, Safari, iPad / iPhone, loa thật — máy mây không có (AudioContext + giải mã được GIẢ trong bài thử; cú bấm iOS chỉ suy từ luật Safari + ca thứ tự tạo-trước-await) (2) "Kêu đúng một lần" ở ManQr.jsx chỉ có quét CẤU TRÚC (G16), chưa chạy React; "kêu mỗi đơn App một lần" dựa vào mã đã có (tập id đã thấy), chưa chạy lại (3) Thử tay trên điện thoại (xem 3 thao tác bên dưới) (4) `thoi_luong_ms` do máy khai, máy chủ không giải mã — giới hạn thật là 100 KB (đúng phiếu) (5) Việc (3) máy in lỗi và (4) Ahamove nhận / huỷ KHÔNG có tín hiệu trong Phạm vi → chưa gán tiếng (ghi Phát hiện) (6) Đụng số bước nâng cấp 044 với nhánh khác chưa kiểm (không fetch được main) (7) Bài thử mới ~620 dòng, vượt ngân sách phiếu (~300) — vì 114 đột biến đòi ca cho từng vế
GIT:         git log --oneline -2 (tại HEAD đã kiểm): 0df9093c AM-THANH-1: trang_thai — báo cáo 3 vòng soát, soát bảo mật, đột biến, định dạng đã thử, phát hiện · 7566dd9d AM-THANH-1: chép lại bằng chứng đỏ + SỐ CA 152 sau vòng sửa 4 (A16) — nhánh viec/AM-THANH-1 đã push
BÀI HỌC:     KHOÁ 4 · NGUYÊN TẮC 4 · BỎ 3 — chi tiết ở ## Bài học của trang_thai.md
```
**3 thao tác để chủ quán thử tay trên điện thoại / iPad (LUAT §6.4):** (1) Quản lý › Âm thanh › "+ Tải tiếng lên" → chọn một file mp3 hoặc m4a ngắn (dưới 6 giây) → thấy tiếng hiện trong danh sách → bấm "Nghe thử" (phải kêu). (2) Ở bảng "Việc nào kêu tiếng nào": bật "Tiền chuyển khoản đã về", chọn tiếng vừa tải, kéo âm lượng, bấm "Thử" rồi "Lưu"; sang màn Bán hàng, thu một bill bằng chuyển khoản (QR) → khi tiền về máy phải kêu đúng tiếng đó MỘT lần. (3) Xoá tiếng vừa tải → màn báo "các việc về Ding"; bảng việc phải hiện Ding.

## Kết quả cổng
CỔNG CHẠY (node tu_chay/cong.js chay . 8299817d42b20fdf3f2846ebefdfac8018509cf0^ HEAD viec/AM-THANH-1, tại 0df9093c):
✓ CỔNG CHẠY ĐẠT
(kèm 1 CẢNH BÁO A16 không chặn: `thu_AMTHANH1.js` trên gốc in 113 ca ≠ 152 ở head — bài dừng sớm trên gốc vì chưa có route / bảng, đúng như ghi trong `bang_chung_do.txt`.)
`✗ [A8]` không có (việc này không sửa `tu_chay/`); `SOÁT BẢO MẬT: ĐẠT` đã ghi ở mục trên.
HEAD ĐÃ KIỂM: 0df9093c

## Chat bàn 44 soát lần cuối (02.12.2026 12:20)
- Đọc diff máy chủ: routes/am-thanh.js — bộ đọc thân thô đứng SAU xác thực + quyền, kiểm loại theo byte đầu (utils/amThanh.js), 100 KB / 12 tiếng đếm trong CÂU GHI,
  xoá tiếng đưa việc về "ding" trong MỘT giao dịch, GET công khai chỉ trả byte (nosniff, phiên bản = băm); bước 044 chỉ THÊM. Không đụng /api/kh, tiền, đơn.
- Ghép main d8212c2d (#129, chỉ tài liệu) — không xung đột. Trên head: AMTHANH1 152/0 · GONMENU2 63/0 · GIAOLOI1 35/0 · KHMUA1 122/0.
  `--day-du` PASS 154 · FAIL 1 (thu_NDAPI1 — môi trường hộp cát chat, y trên main); dist KHỚP src.
- Bước nâng cấp 044: việc này gộp TRƯỚC → giữ 044; XOA-TK-1 / THONG-BAO-1 / KHO-SUA-LOAT-1 / BAO-MAT-POS-1 đổi số lúc gộp.
- Phát hiện máy (máy in báo lỗi, Ahamove tài xế nhận / huỷ chưa có tín hiệu ở màn) → việc sau. "Tiền chuyển khoản đã về" mặc định TẮT — chủ quán bật ở màn Âm thanh.

HEAD ĐÃ KIỂM: 6919af01
