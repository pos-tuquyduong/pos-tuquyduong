# QUET-2 — trạng thái

## Bước 1 — đối chiếu bản chụp (04.12.2026)
- Nhánh: `viec/QUET-2`; cây sạch.
- HEAD `2149a78` · FETCH_HEAD `2149a78` — bằng nhau, không kéo.
- `git log --oneline -3`:
```
2149a78 PHIEU: QUET-2 — chat ban 46 soan theo DUYET_TRUOC_10122026 (chu quan 03.12) — mo som theo chu quan 04.12 18:54
eb5eab8 Merge pull request #148 from pos-tuquyduong/viec/HUONG-DAN-PHA-1
ea3de22 HUONG-DAN-PHA-1: chat ban 46 soat lan cuoi — ghep main, 78/78, dot bien 71/71, HEAD DA KIEM b1a2c827
```

## Bước 2–3
- Đã đọc phiếu, code vùng sửa (xem "Code đã đọc" trong `ke_hoach.md`), viết `ke_hoach.md`.
- Phiếu dặn **Chờ duyệt kế hoạch** → dừng sau bước 3.

## Câu hỏi
1. **Phạm vi thiếu file công tắc (A6).** Màn Cài đặt › Màn khách nằm ở `client/src/pages/CaiDat/ManKhach.jsx` (dòng 34, 55 — nơi đang lưu
   `man_khach_hien_ten`), KHÔNG nằm trong `client/src/pages/ManKhach/**`. Đề xuất: thêm `client/src/pages/CaiDat/ManKhach.jsx` vào `## Phạm vi`
   (~6 dòng: một ô bật / tắt "Cho khách tự chọn voucher", lưu cùng nút Lưu hiện có).
2. **Hai bên bấm gần như cùng lúc** (khách chạm trên màn khách, nhân viên chạm chip ở quầy): đề xuất "mỗi lần chạm đều lật trên máy chủ theo
   thứ tự tới; hai màn luôn hiện cùng một kết quả". Lúc nhân viên bấm thu mà khách vừa đổi voucher → quầy KHÔNG thu, báo "Khách vừa đổi voucher —
   kiểm lại rồi thu"; từ lúc bấm thu màn khách khoá, không đổi được nữa. Bạn chỉ cần xác nhận.
3. **Lưu lựa chọn trong bộ nhớ máy chủ, không ghi kho dữ liệu** (không cần bước 057, không lưu SĐT khách vào bảng màn khách). Máy chủ khởi
   động lại thì màn khách quay về màn rảnh vài giây rồi quầy tự đẩy lại — voucher đã chọn ở quầy KHÔNG mất. Đề xuất: đồng ý.
4. **Mã voucher đang hiện trên màn THU** (hôm nay, `server/utils/manKhach.js:142` "Voucher <MÃ>"): voucher không chính chủ thì người đứng sau
   nhìn mã là dùng được. Đề xuất: màn chọn voucher mới KHÔNG hiện mã; màn thu cũng đổi thành "Voucher" + số tiền (1 dòng, cùng file, cùng phiếu).
   Bạn xác nhận cho làm luôn, hoặc để việc sau.

## Soát kế hoạch (agent phụ chỉ đọc)
Bắt 4 nhóm: file ngoài Phạm vi (đã hỏi 1) · luật `lan` làm mất lần chạm của nhân viên → đổi sang lật trên máy chủ · đơn ghi khác voucher khách
thấy + A4 chỉ khoá khi QR → thêm `chot-voucher` khoá mọi cách trả · giỏ nạp, lộ mã, quay_id lạ, chạy đua, nhịp lật, thiếu ca A2/A5/A6. Đã sửa
trong `ke_hoach.md` mục "Sửa sau soát kế hoạch".

## Môi trường
- Kho nông (`git rev-parse --is-shallow-repository` = true): `npm test` đỏ 3 bài (thu_BH2 G1 `bad revision 'cbbb809..HEAD'`, thu_SAOLUUDEM1 B3,
  thu_NDAPI1 A2) vì thiếu lịch sử cũ — không do việc này (chưa đổi code). Lúc làm code sẽ tải đủ lịch sử rồi chạy lại.
- Stop hook đòi commit file chưa theo dõi → commit `viec/QUET-2/*` (đúng bước 3).

## Lượt 2 — 05.12.2026 (`/lam-viec QUET-2 tiep` — chủ quán: "máy làm phần máy chủ trước, giao diện chờ bạn duyệt mẫu")
- Bước 1: nhánh `viec/QUET-2`, cây sạch. HEAD `5ea216f` · FETCH_HEAD `5ea216f` — bằng nhau (hook mở phiên đã kéo `ca606fa → 5ea216f`).
```
5ea216f PHIEU: QUET-2 — chat ban 46 tra loi cau hoi / duyet ke hoach theo DUYET_TRUOC_10122026
ca606fa QUET-2: ke hoach cho duyet + cau hoi (Pham vi CaiDat/ManKhach.jsx, cham cung luc, bo nho, an ma voucher)
2149a78 PHIEU: QUET-2 — chat ban 46 soan theo DUYET_TRUOC_10122026 (chu quan 03.12) — mo som theo chu quan 04.12 18:54
```
- Phiếu `5ea216f`: duyệt cả 4 câu (thêm `CaiDat/ManKhach.jsx` vào Phạm vi · chạm theo thứ tự tới máy chủ, bấm thu khi vừa đổi → không thu ·
  giữ trong bộ nhớ · ẩn mã voucher trên màn thu). **Màn `chon_voucher` chỉ code sau dòng `MẪU ĐÃ DUYỆT: QUET-2`** — chưa có → lượt này CHỈ máy chủ.
- Kho nông → `git fetch -q --unshallow origin viec/QUET-2` (chỉ tải lịch sử). Sau đó `npm test` trên gốc: PASS 165 · FAIL 0 (3 bài đỏ lượt 1 là do kho nông).

### Đã làm (máy chủ)
- `server/utils/manKhach.js`: nguồn chung `boNhoChonVc` (bộ nhớ, theo quay_id) + `baoGio` · `hoiChon` · `latTuQuay` · `latTuMan` · `chotVoucher`;
  `trangThai` thêm chế độ `chon_voucher` (thu > cảm ơn > chọn voucher > rảnh); `dungHien` tách `dungTuThan`; dòng voucher trên màn khách
  "Voucher giảm 5.000đ / 10%" KHÔNG mã (câu 4); `kiemCaiDat` nhận `man_khach_chon_voucher` (0/1, thiếu = bật).
- `server/routes/man-khach.js`: 4 cửa quầy (JWT) `/quay/gio` · `/quay/voucher` · `/quay/voucher-lat` · `/quay/chot-voucher`; 1 cửa màn khách (khoá) `POST /voucher`.
- Bài thử `cong_cu/thu_QUET2.js` — đỏ trên gốc 3/37, xanh 37/37 (3 lần liền). Bằng chứng: `bang_chung_do.txt`.
- Chạy lại bài cũ cùng vùng: `thu_MANKHACH1.js` 53 đạt · 0 hỏng; `thu_VOUCHER2.js` 146 đạt · 0 hỏng.

### Chỗ vá → đột biến (`viec/QUET-2/dot_bien.py`, đối chứng 37/37 xanh — 25/25 BẮT)
| Chỗ vá | Đột biến |
|---|---|
| trangThai chế độ chon_voucher | BV-Q2-CHE-DO |
| thẻ không mang mã | VS-Q2-TRA-MA-THE |
| dòng giảm không mã (câu 4) | VS-Q2-HIEN-MA |
| cùng khách giữ chọn của máy chủ | VS-Q2-QUAY-DE |
| tối đa N | VS-Q2-TRAN-N |
| voucher hỏng bỏ ở nguồn chung | BV-Q2-BO-VOUCHER-LOI |
| lý do không mang mã | VS-Q2-LOI-LO-MA |
| đang thu (QR) không đổi | VS-Q2-DOI-KHI-THU, VS-Q2-THU-SAU-CHON |
| bấm thu → khoá | BV-Q2-KHOA-THU |
| bấm thu so danh sách | BV-Q2-CHOT-SO-SANH, VS-Q2-CHOT-HOA-THUONG |
| phiên giữ voucher của chính nó (màn thu) | BV-Q2-PHIEN-GIU |
| chỉ voucher của khách đang chọn | BV-Q2-KIEM-CHU |
| đổi khách xoá chọn | BV-Q2-XOA-DOI-KHACH, VS-Q2-GIEO-NGOAI |
| quay_id lạ | VS-Q2-TAO-S-QUAY-LA |
| công tắc | BV-Q2-CONG-TAC, VS-Q2-CONG-TAC-MAC-DINH, VS-Q2-TAT-HIEN-HET, BV-Q2-KIEM-CAI-DAT |
| quầy hết sống | BV-Q2-SONG |
| nhịp chạm | VS-Q2-NHIP-CHAM |
| cổng JWT / khoá màn | BV-Q2-CONG-QUAY, BV-Q2-CONG-MAN |

### Ca thử ↔ nghiệm thu (phần máy chủ)
- A1 → T1, T1a, T1b · A2 → T2, T2a, T3, T3a, T4 (hai người cùng bấm) · A3 → T5, T5a, T6, T6a, T6b · A4 → T7, T7b, T15, T15a, T15b, T15c ·
  A5 → T8, T8a–T8g · A6 → T9, T9a, T9b, T9c (máy chủ) · sống / nhịp / cổng → T10, T16, T11, T11a · câu 4 → T3a, T7a.
- CHƯA làm (chờ mẫu): quầy (`BanHangMoi.jsx`, `MaGhep.jsx`, `api.js` — báo giỏ, hỏi nhịp, chip gọi máy chủ, gọi `chot-voucher` trước khi thu),
  màn khách `chon_voucher`, công tắc ở `CaiDat/ManKhach.jsx`, ca T12–T14 (hàm thuần quầy), build `dist`, B2 thử tay, `/ra-soat`, `/soat-bao-mat`, `cong.js chay`.

## Lượt 3 — 05.12.2026 (giao diện — chủ quán báo trong phiên: "đã duyệt mẫu màn khách chọn voucher (05.12 11:08) — làm phần giao diện theo mục Màn mới")
- Bước 1: HEAD `9c5ed779` · FETCH_HEAD `9c5ed779` — bằng nhau, cây sạch.
- Phiếu CHƯA có dòng `MẪU ĐÃ DUYỆT: QUET-2` (máy không sửa phiếu) — làm theo lời chủ quán trong phiên; chat ghi dòng đó vào phiếu ở lần ghi sổ kế.
  Mẫu HTML đã duyệt KHÔNG nằm trong kho — máy dựng theo mục "Màn mới" của `ke_hoach.md` (ghi CHƯA KIỂM: chưa so tay với mẫu).

### Đã làm (giao diện)
- `client/src/utils/api.js`: `manKhachApi.baoGio · hoiVoucher · latVoucher · chotVoucher` (quầy, JWT) + `chonVoucher` (màn khách, khoá ở header);
  lỗi máy chủ mang `chon` + `lan` (409 VOUCHER_VUA_DOI).
- `ManKhach/MaGhep.jsx` `useQuayManKhach`: 4 hàm mới trả `{ kq } | { loi } | { mang }` (mất mạng / chưa có quầy → quầy làm tại chỗ).
- `BanHang/tinh.js`: `thanBaoGio` (null khi không khách / giỏ rỗng / giỏ nạp / đang QR) · `nhanChonMayChu` (bỏ bản về muộn theo `lan`).
- `BanHang/BanHangMoi.jsx` (bố cục KHÔNG đổi): có màn khách đã ghép → chạm chip lật ở máy chủ, quầy chép lại; báo giỏ theo khoá giỏ (không gồm
  voucher); hỏi nhịp 1,5 s khi khách có voucher + giỏ có món + chưa QR; `chayPhien` gọi `chotVoucher` TRƯỚC `taoPhien` — lệch → "Khách vừa đổi
  voucher — kiểm lại rồi thu", không tạo phiên; xong / hỏng / huỷ QR → báo lại giỏ (mở khoá). Không ghép màn khách / mất mạng → chip như VOUCHER-2.
- `ManKhach/ManChonVoucher.jsx` (mới) + `ManChay.jsx` + `manKhach.css`: màn "chọn voucher" theo mục Màn mới (thẻ ≥ 64 px, ✓ + viền vàng nền đỏ
  khi chọn, đủ N thì thẻ chưa chọn mờ, lý do đỏ, nhấp nháy khi chờ, dải vàng 3 s khi bị từ chối; phải: món · tạm tính · giảm · "Tạm tính sau giảm"
  = số máy chủ). Công tắc tắt → "Voucher đang áp", chỉ thẻ đang áp, không nút.
- `CaiDat/ManKhach.jsx`: ô "Cho khách tự chọn voucher trên màn khách" (thiếu dòng = bật).
- Máy chủ thêm: `hien.tong` (tạm tính sau giảm) + số `lan` chung tăng đều (`Date.now()` lúc mở máy → khởi động lại vẫn lớn hơn số cũ).
- `client/dist` build lại.

### Kiểm (lượt 3)
- `thu_QUET2b.js` gốc 0/15 → vá 25/25 · `thu_QUET2.js` 37/37 · `npm test -- --day-du`: PASS 169 · FAIL 0 · CẢNH BÁO 1 (có từ trước) ·
  `bash ban_mau_pos/chay_thu.sh`: 186 đạt · 0 hỏng · `python3 viec/QUET-2/dot_bien.py`: đối chứng 2 bài xanh, **36/36 BẮT**.
- Đột biến giao diện (thêm vào bảng): BV-Q2-GD-BAO-GIO-NAP, VS-Q2-GD-BAO-GIO-QR (thanBaoGio) · VS-Q2-GD-LAN-BANG, BV-Q2-GD-LAN (nhanChonMayChu) ·
  BV-Q2-GD-VE-NULL, VS-Q2-GD-DAY-TAT-HET, VS-Q2-GD-TAT-VAN-CHAM, VS-Q2-GD-TU-TRU (ManChonVoucher vẽ thật) · BV-Q2-GD-CHOT (chayPhien) ·
  BV-Q2-GD-CONG-TAC, VS-Q2-GD-CONG-TAC-MAC-DINH (Cài đặt).
- Ca ↔ nghiệm thu thêm: A1 → T14, T14a–T14e, T14j · A2 → T12, T12a, T12b, N4, N5 · A4 → N3 · A5 → T13, T13a, T13b · A6 → T14g, N7.
- `npx eslint` bị người gác chặn (B-CHUONGTRINH) — không chạy lint; build vite qua.

## Phát hiện
- **Màn thu hôm nay mất danh sách món khi phiên QR có voucher** (`server/utils/manKhach.js` `dungHien` gốc :129 gọi `taoDon` không truyền id
  phiên → phiên chuyển khoản GIỮ voucher của chính nó (Q16, `voucherDangGiu`) → tính lại thấy "voucher đang bị giữ" → tổng lệch → bỏ danh sách,
  màn khách chỉ còn tổng). Đã sửa trong việc này (cùng file, cần cho câu 4): truyền `id` + `taoLuc` như lúc chốt (`giuCho.js:172`). Bài: T7a;
  đột biến BV-Q2-PHIEN-GIU.
- Phiếu thiếu dòng `MẪU ĐÃ DUYỆT: QUET-2` dù chủ quán đã duyệt mẫu 05.12 11:08 (báo trong phiên máy) — chat ghi vào phiếu.
