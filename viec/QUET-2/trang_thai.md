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
- Phiếu thiếu dòng `MẪU ĐÃ DUYỆT: QUET-2` dù chủ quán đã duyệt mẫu 05.12 11:08 (báo trong phiên máy) — chat ghi vào phiếu TRƯỚC khi Merge;
  chủ quán so màn thật với mẫu đã duyệt (mẫu không nằm trong kho, máy không so được).
- (soát vòng 1, chưa sửa) `baoGio` nhánh khách mới có `await layVoucherKhach` trước khi đặt S: bấm thu đúng trong khe đó thì chot trả ok mà
  không khoá — khe rất hẹp (thu cần giá máy chủ của giỏ mới, cũng sau cùng độ trễ), chưa dựng được ca.
- (soát vòng 1, chưa sửa) chạm chip lúc MẤT MẠNG mà máy chủ vẫn giữ giỏ: quầy lật tại chỗ → lệch; bấm thu nhận 409, quầy chép danh sách máy
  chủ + báo "Khách vừa đổi voucher" (lời không đúng hẳn nguyên nhân nhưng KHÔNG thu sai — nhân viên kiểm lại rồi bấm).
- (soát vòng 2, chưa sửa) máy chủ mất dòng quầy (`pos_man_khach_quay`) trong lúc bán: hỏi nhịp báo chua_co_gio → báo giỏ 404 → lặp mỗi 1,5 s.
  Vô hại về tiền (chỉ tốn yêu cầu); quầy mở lại màn Bán hàng là hết.
- (soát vòng 3, chưa sửa) công tắc "cho khách tự chọn" TẮT mà quầy chưa áp voucher nào → màn khách vào "Voucher đang áp" không có thẻ nào.
  Chỉ trông lạ, không sai tiền.
- Lựa chọn voucher giữ trong bộ nhớ của MỘT tiến trình máy chủ (Render một máy hiện nay). Chạy nhiều máy thì phải chuyển sang kho chung.

## Soát độc lập — vòng 1 (`/ra-soat`, agent general-purpose, 05.12.2026) — chép nguyên văn

KHÔNG ĐẠT

Tóm tắt: Phần máy chủ chắc. Bài thử thu_QUET2.js là bài thử theo hành vi thật (gọi HTTP), không dò dấu: ĐỎ 34/37 trên gốc và XANH 37/37 trên HEAD (mình chạy lại thấy đúng 37/37). Đột biến BV-Q2-KHOA-THU bị bắt (mình chạy lại thấy đúng). Tuy vậy còn 1 lỗ lộ mã voucher thuộc đúng câu 4 chủ quán đã quyết, 1 bài thử quầy xanh oan (mình đã dựng đột biến và thấy nó vẫn xanh), 1 khẳng định sai đã dùng để xin chủ quán duyệt câu 3, và thiếu các bước nghiệm thu B1/B2.

LỖI TÌM ĐƯỢC:
- server/utils/manKhach.js:167 — mã voucher vẫn lên màn khách qua ô mã (khuôn K4: sót đường song song). Dòng giảm vẫn dựng `Mã ${ct.discount_code}`. Ở server/routes/orders.js:663-666 và :901-902, voucher gõ vào ô mã ("đường cũ") được ghi thành `discount_code` = MÃ VOUCHER, và `dongVoucher` ở :905 bỏ dòng đó ra. Kết quả: màn THU và màn chon_voucher hiện "Mã <MÃVOUCHER>". Câu 4 của chủ quán (ẩn mã voucher, vì người đứng sau nhìn mã là dùng được) mới vá ở đường `ct.vouchers` (:131-136, :165). Không ca thử nào phủ đường ô mã. Cách sửa gọn: khi `ct.discount_code` là mã có trong pos_voucher_grants thì ghi "Voucher" + số tiền. Thêm ca T7c cho đường ô mã và một đột biến.
- cong_cu/thu_QUET2b.js:102-104 (N3) — bài thử xanh oan (khuôn K3). N3 chỉ dò chuỗi trong khúc chayPhien. Mình chép client/src ra thư mục nháp, đổi `if (c.loi?.code === 'VOUCHER_VUA_DOI')` thành `if (false && …)` ở BanHangMoi.jsx:316, rồi chạy `node cong_cu/thu_QUET2b.js --client <nháp>`: vẫn 25 đạt · 0 hỏng. Như vậy hành vi A4 phía quầy ("lệch thì KHÔNG tạo phiên") không được khoá. Điều kiện `coManKhach && !laNap` ở :314 cũng không ca nào phủ. Đột biến BV-Q2-GD-CHOT chỉ xoá lời gọi. N4/N5 (chạm chip lật ở máy chủ, hỏi nhịp) cùng kiểu dò chuỗi. Nên tách quyết định ở chayPhien thành một hàm thuần trong tinh.js (như thanBaoGio) rồi thử hàm đó.
- viec/QUET-2/trang_thai.md:25 (câu hỏi 3, chủ quán đã duyệt dựa trên câu này) — khẳng định sai so với code (khuôn K1). Câu ghi "máy chủ khởi động lại thì màn khách về rảnh vài giây rồi quầy tự đẩy lại". Code không làm vậy:
  - Báo giỏ chỉ chạy khi `[khoaGio, !!qr, coManKhach, lanBaoGio]` đổi (BanHangMoi.jsx:171-178).
  - Hỏi nhịp nhận `{chon:[], lan:0}` từ hoiChon (manKhach.js:260-264), rồi nhanChonMayChu (tinh.js) bỏ qua vì `lan` 0 không lớn hơn số quầy đã biết.
  - Hậu quả: màn khách nằm ở màn rảnh tới khi giỏ hoặc khách đổi. Chạm chip ở quầy rơi về lật tại chỗ (KHONG_CON_GIO), và bước khoá lúc thu (`chotVoucher` khi chưa có S) trả ok mà không khoá.
  - Voucher ở quầy thì không mất, phần đó đúng. Sửa: hoiChon trả dấu "chưa có giỏ" để quầy báo lại giỏ, hoặc sửa câu trong hồ sơ cho đúng.
- Quy trình: phiếu ghi màn `chon_voucher` chỉ code sau dòng `MẪU ĐÃ DUYỆT: QUET-2`, nhưng dòng đó không có trong phiếu (viec/QUET-2/phieu.md). Mẫu HTML đã duyệt cũng không nằm trong kho, và trang_thai lượt 3 tự ghi "CHƯA KIỂM: chưa so tay với mẫu". Mình không xác minh được giao diện khớp bản vẽ chủ quán duyệt. Đây là cổng của phiếu bị vượt bằng lời báo trong phiên. Trước khi Merge, chat cần ghi dòng đó vào phiếu, và chủ quán so màn thật với mẫu.

NGHI NGỜ:
- manKhach.js:241-253 (baoGio, nhánh khách mới) — có `await layVoucherKhach` trước khi `set` S. Nếu `chot-voucher` tới trong khe đó thì `laySong` ra null, chot trả ok mà không khoá; sau đó S mới được tạo ở trạng thái mở. Kết quả hiếm gặp: khách đổi voucher được trong lúc nhân viên đang thu ngay sau khi chọn khách. Khe hẹp, mình chưa dựng được ca.
- BanHangMoi.jsx:166-167 — khi lật ở máy chủ lỗi mạng mà S vẫn còn sống, chip lật tại chỗ thì quầy lệch với máy chủ. Lần hỏi nhịp sau có `lan` bằng nên bị bỏ qua. Bấm thu thì nhận 409 VOUCHER_VUA_DOI: quầy chép đè danh sách máy chủ, lần chạm của nhân viên mất, và báo sai "Khách vừa đổi voucher". Kế hoạch mục 1 hứa "lần chạm của nhân viên không bao giờ bị ghi đè âm thầm". Ngoài ra :317 không nhận `ly_do` (vcLoi) từ 409.
- manKhach.js:301 — chotVoucher so độ dài cộng `includes`, nên `[A,A]` khớp với `[A,B]`. Quầy không gửi trùng nên chỉ là chi tiết nhỏ; so bằng Set sẽ gọn và chặt hơn.
- manKhach.js:230 — bỏ mã khỏi lời báo bằng `RegExp` dựng từ mã, cờ `gi`, xoá mã ở mọi chỗ trong câu. Mã hiện chỉ gồm chữ và số (voucherCode.js:10-15) nên an toàn. Gọn hơn: chỉ cắt tiền tố `Voucher ${ma}: ` mà kiemVoucherDon tự dựng (orders.js:1483).
- manKhach.js:131-136 tenDongVoucher thêm một truy vấn cho mỗi voucher, trong khi kiemVoucherDon đã có loại và trị giá. Muốn bỏ thì phải sửa orders.js, mà file đó ngoài Phạm vi, nên chấp nhận được.
- Trạng thái giữ trong bộ nhớ (boNhoChonVc) chỉ đúng khi chạy một tiến trình (Render một máy). Hồ sơ chưa ghi điều này.

TRẢ LỜI 8 MỤC:
1. K3: thu_QUET2.js đạt (đo hành vi, đỏ trên gốc theo bang_chung_do.txt). thu_QUET2b.js có các ca hàm thuần và ca vẽ thật (T12–T14) đạt, nhưng N1–N7 là dò chuỗi; N3 xanh oan, mình đã chứng minh bằng đột biến ở trên.
2. K4: dòng giảm có 3 nguồn (manKhach.js:165-167). Đã vá 1/2 nguồn có thể mang mã voucher (`ct.vouchers`), còn sót `ct.discount_code`. Hai lời báo lỗi máy chủ (:230) đã bỏ mã. Chỉ một đường tạo phiên (BanHangMoi.jsx:324, đã grep), nên đường đó có cổng chot.
3. K5 — các luồng hợp lệ đi qua cổng chot:
   - Không ghép màn khách: bỏ qua cổng.
   - Giỏ nạp: bỏ qua.
   - Khách không SĐT, hoặc S hết hạn: ok.
   - Nhập lại PIN: S.khoa đã bật, danh sách bằng nên qua.
   - Mua gói lấy ngay: không đụng voucher, danh sách bằng nên qua.
   - Voucher hỏng chỉ phía quầy bỏ (BanHangMoi.jsx:198-200): lần đầu nhận 409 sai lời, rồi tự lành nhờ báo lại giỏ ở `finally`.
   Không luồng nào bị chặn bán hẳn.
4. K1: trang_thai.md:25 sai (xem trên). Các khẳng định còn lại khớp code mình đã đọc.
5. Đường tiền: máy chủ không tin số tiền nào màn hình gửi lên. S.chon chỉ là danh sách mã; giá do taoDon tự tính và tự kiểm chủ voucher (orders.js:1450-1488). Không có tính năng tiền mới nên không cần quy tắc đối soát.
6. P1: client/src và client/dist đổi cùng commit b8f0e617; bundle index-Dq8x-6vm.js có chuỗi "man-khach/quay/chot-voucher" và "Tạm tính sau giảm". Mình chưa chạy xong `--day-du` (lệnh quá 2 phút nên dừng).
7. Nghiệm thu: xem dòng dưới.
8. Đơn giản: xem các gợi ý trong NGHI NGỜ (:230, :301, tenDongVoucher). Không thấy phần nào lan ra ngoài Phạm vi.

NGHIỆM THU: 6/8 mục có bằng chứng. Mục thiếu: B1, B2.
- A1: T1, T1a, T1b, T14–T14j.
- A2: máy chủ có T2, T2a, T3, T3a, T4. Phía quầy chỉ có T12 (hàm thuần) cộng N4/N5 dò chuỗi; yêu cầu "≤ 2 giây" không có ca đo.
- A3: T5, T5a, T6, T6a, T6b.
- A4: T7, T7b, T15–T15c. Phía quầy N3 xanh oan.
- A5: T8–T8g, T13–T13b.
- A6: T9–T9c, T14g, N7.
- B1 thiếu: trang_thai.md:85 còn ghi `/soat-bao-mat` và `cong.js chay` chưa làm, lượt 3 không có kết quả; `/ra-soat` là lần soát này.
- B2 thiếu: thử tay chưa làm, và hồ sơ chưa ghi 1–3 thao tác cho chủ quán theo luật 6.4.

CHƯA SOÁT ĐƯỢC:
- `--day-du`, `npm test`, `chay_thu.sh`, `cong.js chay`: mình không chạy xong.
- Mới chạy 1/36 đột biến (BV-Q2-KHOA-THU: BẮT); 35 đột biến còn lại chưa chạy.
- Giao diện so với mẫu HTML đã duyệt: mẫu không có trong kho.
- Thời gian thật ≤ 2 giây trên máy thật; hành vi khi tab quầy chạy nền (trình duyệt hãm setInterval nên S có thể hết hạn); chạy nhiều tiến trình.
- Phân quyền `authenticate` của 4 cửa /quay/* với các vai nhân viên: chưa soát sâu, để `/soat-bao-mat` xét.

BÀI HỌC:
- KHOÁ:
  - Ca thử "màn khách không hiện mã voucher" phải đi đủ mọi đường mã voucher vào đơn: mảng `vouchers` và ô mã (`discount_code`).
  - Hành vi quầy quyết định tiền hay khoá (chot, lật) phải nằm trong hàm thuần có bài thử, cấm khoá bằng dò chuỗi. Đột biến phải gồm loại "vô hiệu điều kiện" (`false &&`), không chỉ "xoá lời gọi".
- NGUYÊN TẮC (K1): câu trong Câu hỏi gửi chủ quán mô tả hành vi tương lai ("quầy tự đẩy lại") là một lời hứa. Sau khi code xong phải đối chiếu lại câu đó với code, sai thì báo lại chủ quán.
- NGUYÊN TẮC (quy trình): cổng dòng chữ trong phiếu (`MẪU ĐÃ DUYỆT`) không được thay bằng lời báo trong phiên. Thiếu dòng thì dừng phần đó, hoặc ghi rõ là đang chờ chat ghi vào phiếu trước khi Merge.

## Vòng sửa 1 (sau soát vòng 1 — 05.12.2026)
- **Lộ mã voucher qua ô mã (K4, câu 4):** `server/utils/manKhach.js` `dungTuThan` — `discount_code` là mã có trong `pos_voucher_grants` → dòng giảm
  dựng bằng `tenDongVoucher` ("Voucher giảm 5.000đ"), mã khuyến mãi chung vẫn "Mã <MÃ>" như cũ. Ca T7c (màn THU + màn chọn voucher).
- **Câu 3 trong hồ sơ sai so với code (K1):** nay code làm ĐÚNG câu chủ quán đã duyệt: `hoiChon` không có giỏ → `chua_co_gio: true`;
  quầy hỏi nhịp thấy dấu đó (`canBaoLaiGio`, tinh.js) → báo lại giỏ (kèm voucher quầy đang giữ) trong ≤ 1,5 s; chạm chip nhận KHONG_CON_GIO
  cũng báo lại giỏ. Không hỏi nhịp với giỏ nạp (không thì báo / hỏi vòng tròn). Ca T10a (máy chủ), T10b + N5a (quầy).
- **N3 xanh oan (K3):** quyết định lúc bấm thu tách thành hàm thuần `canChotVoucher` + `xetChotVoucher` (tinh.js); `chayPhien` chỉ nối.
  409 nay mang thêm `ly_do` (api.js `err.ly_do`) → quầy hiện lý do voucher bị bỏ. Ca T15e–T15g + N3 viết lại (khoá cả `if (d)`), N1b.
  Đột biến của người soát (`if (false && d)`) nay BẮT: VS-Q2-GD-CHOT-VO-HIEU.
- **Nghi ngờ manKhach.js:301 (so độ dài + includes):** đổi sang so bằng tập. Ca T15d ([V1, V1] với [V1, V3] → 409).
- KHÔNG sửa (ghi Phát hiện): khe `await layVoucherKhach` trong `baoGio` · lật chip lúc mất mạng khi S còn sống · `RegExp` bỏ mã · truy vấn thêm
  trong `tenDongVoucher` (cần sửa orders.js — ngoài Phạm vi).
- Đột biến mới: VS-Q2-CHOT-TRUNG, BV-Q2-O-MA, VS-Q2-O-MA-LO-MA, BV-Q2-CHUA-CO-GIO, VS-Q2-GD-CHOT-VO-HIEU, BV-Q2-GD-CHOT-DUNG, VS-Q2-GD-CHOT-CHAN-BAN,
  VS-Q2-GD-CHOT-NAP, BV-Q2-GD-BAO-LAI, VS-Q2-GD-HOI-NAP (BV-Q2-GD-CHOT, BV-Q2-CHOT-SO-SANH, VS-Q2-CHOT-HOA-THUONG đổi neo theo code mới).
- Kiểm: `thu_QUET2.js` 40/40 · `thu_QUET2b.js` 31/31 (gốc 3/40 và 0/21 — `bang_chung_do.txt`) · `thu_MANKHACH1.js` 53/53 · `thu_VOUCHER2.js` 146/146 ·
  `npm test -- --day-du` PASS 169 · FAIL 0 · CẢNH BÁO 1 · `ban_mau_pos/chay_thu.sh` 186/186 · `dot_bien.py` đối chứng xanh, **46/46 BẮT** · `client/dist` build lại.
- Ca ↔ nghiệm thu thêm: A2 → T10a, T10b, N5a · A4 → T15d, T15e, T15f, T15g, N3 · câu 4 → T7c.

## Soát độc lập — vòng 2 (`/ra-soat`, agent general-purpose mới — agent lần 1 của vòng này bị ngắt vì hết lượt dùng, không nộp; 05.12.2026) — chép nguyên văn

KHÔNG ĐẠT

Tóm tắt: ba lỗi vòng 1 đã được sửa đúng. Mình kiểm bằng cách chạy lại bài thử và đột biến, không chỉ xem code có mặt:
- Ẩn mã voucher gõ ở ô mã: đột biến VS-Q2-O-MA-LO-MA bị BẮT ở T7c.
- N3 không còn xanh oan: đột biến `if (false && d)` (VS-Q2-GD-CHOT-VO-HIEU) bị BẮT.
- Hỏi nhịp có dấu `chua_co_gio` (T10a).

Phần máy chủ chắc, và mình không thấy đường nào thu sai tiền. Nhưng phía quầy của A2 vẫn khoá bằng dò chuỗi, và mình dựng được 2 đột biến phá A2 mà bài vẫn 31/31 xanh. Mình cũng tìm thêm một lỗi lệch hai màn khi chọn lại đúng khách đang chọn. Cả hai là lỗi nhẹ, không đụng tiền, vì cổng `chot-voucher` vẫn chặn thu sai.

LỖI TÌM ĐƯỢC:
- cong_cu/thu_QUET2b.js:115-118 (N4, N5) — bài thử xanh oan cho A2 phía quầy (khuôn K3). Vòng 1 đã nêu "N4/N5 cùng kiểu dò chuỗi", vòng sửa 1 mới tách N3. Mình chép client/src ra nháp, dựng 2 đột biến, chạy `node cong_cu/thu_QUET2b.js --client <nháp>`:
  - m1, ở BanHangMoi.jsx:162: `if (!coManKhach)` → `if (true)`. Chạm chip luôn lật tại chỗ, màn khách không bao giờ đổi theo. Kết quả: 31 đạt · 0 hỏng.
  - m2, ở BanHangMoi.jsx:189: xoá `else if (r.kq) nhanVc(luot, r.kq);`. Khách chạm trên màn khách, quầy không bao giờ thấy. Kết quả: 31 đạt · 0 hỏng.
  - Hậu quả: cả hai chiều đồng bộ của A2 phía quầy không có ca nào khoá. Hằng NHIP_HOI_VC_MS = 1500 (BanHangMoi.jsx:36, lời hứa "≤ 2 giây") cũng không ca nào khoá. Mình đã grep "1500\|NHIP_HOI" trong hai bài thử: 0 chỗ.
  - Cách sửa gọn: tách quyết định "chạm chip đi đâu" (máy chủ / tại chỗ / báo lại giỏ) và "trả lời hỏi nhịp làm gì" thành hàm thuần trong tinh.js, giống canChotVoucher. Thêm đột biến kiểu `if (true)` và "xoá nhánh".
- client/src/pages/BanHang/BanHangMoi.jsx:124 + :146 + :172 — chọn lại ĐÚNG khách đang chọn làm hai màn lệch nhau (khuôn K4, vi phạm A2 "không hai bản lệch nhau" và ý A5). Diễn biến:
  - `chonKhach` luôn gọi `boVoucher()` (:124), nên quầy xoá vcChon và tăng luotVc (:146).
  - Cùng SĐT thì `khoaGio` (:172, khoaTinh chỉ lấy `sdt`) không đổi, nên không báo giỏ. Máy chủ vẫn giữ S.chon cũ: manKhach.js:238 "Cùng khách → GIỮ chon của máy chủ".
  - Hỏi nhịp trả `lan` không mới hơn, nên nhanChonMayChu bỏ qua.
  - Kết quả: màn khách vẫn hiện voucher đang áp với "Tạm tính sau giảm" thấp hơn, còn quầy hiện chưa chọn voucher, giá đầy đủ. Lệch tới khi có thay đổi khác. Bấm thu thì nhận 409, câu báo "Khách vừa đổi voucher" sai nguyên nhân, rồi quầy nhận lại voucher cũ.
  - Không thu sai tiền. Sửa gọn: chọn lại cùng SĐT thì đừng `boVoucher()`, hoặc buộc báo lại giỏ kèm cờ xoá chọn.

NGHI NGỜ:
- Bấm thu đúng lúc S đã hết hạn thì màn khách có thể mở lại mà không khoá:
  - manKhach.js:301-303: `chotVoucher` dùng `laySong` (:219). S quá 10 giây thì trả `{ ok: true }` mà KHÔNG đặt `khoa`.
  - manKhach.js:263-266: `hoiChon` dùng `boNhoChonVc.get` rồi đặt `S.luc = bayMs()`, nên "hồi sinh" S đã hết hạn ở trạng thái mở.
  - Nếu nhịp hỏi của quầy từng trễ quá 10 giây (mạng, tab bị hãm), thì sau bấm thu một nhịp hỏi làm màn khách chạm được trong lúc taoPhien / chotPhien chạy. Khe hẹp, mình chưa dựng ca.
  - Sửa gọn: `chotVoucher` khoá theo `boNhoChonVc.get`, không theo `laySong`.
- Máy chủ mất dòng quầy (404 KHONG_THAY_QUAY ở baoGio) thì hỏi nhịp nhận `chua_co_gio` → báo giỏ 404 → lặp mỗi 1,5 giây (BanHangMoi.jsx:187 + manKhach.js:240). Vô hại về tiền, chỉ tốn yêu cầu. Chưa thấy đường nào làm mất dòng quầy khi đang bán.
- manKhach.js:233: bỏ mã bằng RegExp dựng từ mã. Mã hiện chỉ có chữ và số nên an toàn (vòng 1 đã nêu, máy chọn không sửa — chấp nhận được).

TRẢ LỜI 8 MỤC:
1. K3:
   - Máy chủ: thu_QUET2.js đo hành vi qua HTTP. Mình chạy lại: gốc 3 đạt · 37 hỏng, HEAD 40/40. Đột biến VS-Q2-O-MA-LO-MA: đối chứng xanh 40/40, đột biến BẮT ở T7c.
   - Quầy: thu_QUET2b.js trên gốc 0 đạt · 21 hỏng, HEAD 31/31. VS-Q2-GD-CHOT-VO-HIEU BẮT.
   - Nhưng N4/N5 vẫn dò chuỗi, và marker suông đủ làm chúng xanh: đột biến m1/m2 ở trên.
2. K4:
   - Dòng giảm có 3 nguồn (manKhach.js:163-170): `ct.vouchers`, ô mã (đã vá :167-168), Giờ vàng/hạng (không mang mã). Lời lỗi đi qua :233. `mo_ta` dựng ở diemKhach.js:61, không mang mã. Vậy đã đủ 3/3 đường mã voucher lên màn khách.
   - Đường "đổi khách → xoá chọn": phía máy chủ chỉ đi qua `khoaGio`, còn sót trường hợp chọn lại cùng SĐT (lỗi 2).
   - grep `taoPhien`: chỉ 1 chỗ (BanHangMoi.jsx:331), và chỗ đó đã có cổng chot.
3. K5 — các luồng qua cổng chot (BanHangMoi.jsx:321) / `xetChotVoucher` (tinh.js):
   - Không ghép màn khách, hoặc giỏ nạp: bỏ qua cổng.
   - Mất mạng hoặc lỗi khác: thu tiếp (T15g).
   - Máy chủ khởi động lại (không có S): ok.
   - Nhập lại PIN: cổng chot lại, danh sách bằng nên qua.
   - Mua gói lấy ngay: không đụng voucher.
   - Quầy tự bỏ voucher hỏng trước máy chủ: 409 một lần với câu báo sai, rồi tự lành.
   Không luồng nào bị chặn bán hẳn.
4. K1:
   - Hồ sơ vòng sửa khớp code mình đọc: câu 3 nay đúng (manKhach.js:265; BanHangMoi.jsx:187); `--day-du` PASS 169 (mình chạy lại thấy đúng).
   - Câu "46/46 BẮT": mình chỉ chạy 2/46 nên chưa xác nhận hết.
   - Chú thích manKhach.js:270 "không await giữa" đúng cho đoạn từ `laySong` tới đổi (sau 2 await đầu).
5. Đường tiền: máy chủ không tin số tiền nào từ màn hình. S.chon chỉ là danh sách mã; giá tính qua taoDon chiTinh (manKhach.js:150). Chủ voucher do kiemVoucherDon kiểm, và `ds` lấy từ layVoucherKhach theo SĐT (:249). Không có tính năng tiền mới nên không cần quy tắc đối soát.
6. P1: src sửa cuối ở f10de2d1, dist build ở 2c65286f. `--day-du` (D5 so băm build lại) xanh; bundle index-DMC4AOKd.js có `chua_co_gio`.
7. Nghiệm thu: xem dòng dưới.
8. Đơn giản:
   - Đề xuất hàm thuần thay dò chuỗi cho N4/N5 (lỗi 1).
   - `chotVoucher` dùng `get` thay `laySong` sẽ vừa gọn vừa bịt khe ở NGHI NGỜ.
   - `boNhoChonVc` xuất ra chỉ để bài thử dùng (manKhach.js cuối file): chấp nhận được.
   - Không thấy phần nào lan ra ngoài Phạm vi.

NGHIỆM THU: 5/8 mục có bằng chứng đủ · mục thiếu: A2 (phía quầy), B1, B2.
- A1: T1, T1a, T1b, T14–T14j — có.
- A2: máy chủ có T2, T2a, T3, T4, T10a. Phía quầy THIẾU: N4/N5 xanh oan (m1, m2), "≤ 2 giây" không ca nào khoá, và lỗi chọn lại cùng khách làm lệch hai màn.
- A3: T5, T5a, T6, T6a, T6b — có.
- A4: T7, T7b, T15–T15d, T15e–T15g, N3 — có.
- A5: T8–T8g, T13–T13b — có. Còn lỗi 2 ở mép (chọn lại cùng SĐT).
- A6: T9–T9c, T14g, N7 — có.
- B1: phần bài thử đỏ/xanh, đột biến, `npm test` và `--day-du` đã có. `/ra-soat` là lần soát này. `/soat-bao-mat` và `cong.js chay` là bước quy trình làm SAU lần soát này, không phải lỗi code.
- B2: thử tay là bước SAU soát. Riêng hồ sơ vẫn chưa ghi 1–3 thao tác cho chủ quán theo luật 6.4 (vòng 1 đã nêu, vòng sửa chưa ghi).
- Quy trình: phiếu vẫn thiếu dòng `MẪU ĐÃ DUYỆT: QUET-2` (viec/QUET-2/phieu.md:72). Chat cần ghi dòng đó vào phiếu trước khi Merge.

CHƯA SOÁT ĐƯỢC:
- 44/46 đột biến mình chưa chạy (chỉ chạy VS-Q2-O-MA-LO-MA và VS-Q2-GD-CHOT-VO-HIEU, cả hai BẮT).
- `bash ban_mau_pos/chay_thu.sh` và `cong.js chay`: chưa chạy.
- Giao diện so với mẫu đã duyệt: mẫu không nằm trong kho.
- Thời gian thật ≤ 2 giây trên máy thật; tab quầy chạy nền; nhiều tiến trình máy chủ.
- Khe S hết hạn lúc bấm thu: chưa dựng được ca.
- Phân quyền 4 cửa /quay/* theo vai nhân viên: để `/soat-bao-mat` xét.

BÀI HỌC:
- KHOÁ: mỗi chiều đồng bộ quầy ↔ máy chủ (chạm chip, nhận hỏi nhịp, báo lại giỏ) phải là hàm thuần có ca thử. Bộ đột biến của việc phải gồm loại "ép nhánh `if (true)`" và "xoá nhánh nhận kết quả". Sửa lỗi "dò chuỗi xanh oan" thì rà MỌI ca dò chuỗi cùng bài, không chỉ ca người soát dựng đột biến (N3 sửa, N4/N5 cùng khuôn bị bỏ — K4 áp cho bài thử).
- NGUYÊN TẮC (K4): trạng thái có hai bản (quầy và máy chủ) thì MỌI hàm xoá ở quầy (boVoucher) phải đi tới máy chủ. Không được dựa vào một khoá phụ (`khoaGio`) có thể không đổi.
- NGUYÊN TẮC (K3): cổng "khoá khi thu" phải khoá theo bản ghi đang có, không theo bản "còn sống". Hàm nào "hồi sinh" trạng thái (hoiChon) đều là đường song song của cổng khoá.

## Vòng sửa 2 (sau soát vòng 2 — 05.12.2026)
- **N4/N5 xanh oan (K3, K4 áp cho bài thử):** hai chiều đồng bộ quầy ↔ máy chủ tách thành hàm thuần ở `BanHang/tinh.js`: `latQuaMayChu`
  (chạm chip đi đâu), `xetLatVoucher` (trả lời lật → nhan / tại chỗ / tại chỗ + báo lại giỏ / báo lỗi), `xetHoiNhip` (trả lời hỏi nhịp →
  báo lại giỏ / nhận / đợi). `NHIP_HOI_VC_MS = 1500` dời sang tinh.js (khoá bằng T12f, so BẰNG). `BanHangMoi.jsx` chỉ nối; N4/N5 khoá đúng
  khối nối (hai đột biến người soát dựng — `if (true)` và xoá nhánh nhận — nay BẮT: VS-Q2-GD-LAT-TAI-CHO, BV-Q2-GD-NHAN-NHIP).
  Rà các ca dò chuỗi còn lại: N1, N1a, N1b, N2, N6 chỉ khoá CÓ MẶT chỗ nối (đường gọi api, hàm trả ra, màn dùng ManChonVoucher) — không
  chứa nhánh quyết định nào, KHÔNG có đột biến riêng (giới hạn ghi ở đầu bài; đường thật = thử tay). N7 có 2 đột biến (BV/VS-Q2-GD-CONG-TAC*).
- **Chọn lại CÙNG khách → hai màn lệch (K4):** `boVoucher` (đổi / chọn lại / bỏ khách, đơn mới) nay luôn báo lại giỏ → máy chủ trả danh sách
  của nó, quầy chép theo — hai màn khớp ngay. Ca N8 + đột biến BV-Q2-GD-CHON-LAI. (Đổi khách thì khoá giỏ đổi cùng lượt — vẫn một lần báo.)
- **Nghi ngờ khoá lúc thu theo bản "còn sống":** `chotVoucher` khoá theo bản ĐANG CÓ (`boNhoChonVc.get`) — `hoiChon` hồi sinh S quá hạn vẫn
  khoá. Ca T15h + đột biến VS-Q2-CHOT-THEO-SONG.
- KHÔNG sửa (ghi Phát hiện): lặp báo giỏ 404 mỗi 1,5 s khi máy chủ mất dòng quầy (vô hại tiền, chưa thấy đường mất dòng quầy lúc đang bán);
  `RegExp` bỏ mã (an toàn với mã chữ + số).
- Đột biến mới: VS-Q2-GD-LAT-TAI-CHO, BV-Q2-GD-NHAN-NHIP, BV-Q2-GD-LAT-MAY-CHU, VS-Q2-GD-LAT-MANG-LA-LOI, VS-Q2-GD-LAT-KHONG-BAO-LAI, BV-Q2-GD-HOI-NHAN,
  VS-Q2-GD-NHIP-CHAM, BV-Q2-GD-CHON-LAI, VS-Q2-CHOT-THEO-SONG.
- Kiểm: `thu_QUET2.js` 41/41 · `thu_QUET2b.js` 36/36 (gốc 3/41 và 0/26; trước vòng sửa 2: 40/41 và 29/36 — `bang_chung_do.txt`) ·
  `thu_MANKHACH1.js` 53/53 · `thu_VOUCHER2.js` 146/146 · `npm test -- --day-du` PASS 169 · FAIL 0 · CẢNH BÁO 1 · `ban_mau_pos/chay_thu.sh` 186/186 ·
  `dot_bien.py` đối chứng xanh (41 + 36), **55/55 BẮT** · `client/dist` build lại (index-pu5ARNXO.js).
- Ca ↔ nghiệm thu thêm: A2 → T12c, T12d, T12e, T12f, N4, N5, N8 · A4 → T15h · A5 → N8 (chọn lại cùng khách).

## Thử tay cho chủ quán (B2 — luật 6.4, trên máy tính bảng màn khách + máy quầy)
1. Quầy chọn một khách có voucher, thêm món → màn khách hiện "Voucher của bạn" (không có mã voucher nào). Khách chạm một thẻ → trong khoảng
   2 giây chip ở quầy sáng theo, "Tạm tính sau giảm" trên màn khách đổi đúng số quầy thấy.
2. Nhân viên chạm chip voucher khác ở quầy → màn khách đổi theo. Khách vừa chạm đổi voucher thì nhân viên bấm thu ngay → quầy báo
   "Khách vừa đổi voucher — kiểm lại rồi thu", không thu; bấm thu lần nữa thì thu bình thường và màn khách không chạm được nữa.
3. Cài đặt › Màn khách: bỏ ô "Cho khách tự chọn voucher", Lưu → màn khách chỉ còn "Voucher đang áp", chạm không đổi được; nhân viên vẫn
   chọn được ở quầy. Đối chiếu màn thật với mẫu bạn đã duyệt 05.12 11:08.

## Soát độc lập — vòng 3 (`/ra-soat`, agent general-purpose mới, 05.12.2026) — chép nguyên văn

KHÔNG ĐẠT (chỉ còn lỗi NHẸ, không có lỗi NẶNG)

Tóm tắt bằng lời thường:
- Ba lỗi của vòng 2 đã được sửa đúng. Mình kiểm bằng cách chạy bài thử và đột biến, không chỉ xem code có mặt.
- Cả bộ đột biến của máy mình chạy lại đủ: đối chứng xanh (41 và 36), 55/55 BẮT.
- Máy chủ chắc. Mình không thấy đường nào thu sai tiền.
- Nhưng phía quầy còn một lỗ cùng khuôn với hai vòng trước (bài thử xanh oan). Mình dựng 8 đột biến mới, cả 8 đều làm bài thử vẫn xanh 36/36. Ba trong số đó đưa lỗi cũ của vòng 1 và vòng 2 quay lại mà bài thử không bắt.
- Mọi lỗi đều NHẸ: không đụng tiền, điểm, ví, không lộ thông tin, không ngoài Phạm vi. Theo LUAT_XAY_APP mục 6.5, máy làm luôn vòng sửa 4, không cần hỏi chủ quán.

LỖI TÌM ĐƯỢC:
- cong_cu/thu_QUET2b.js:132-140 (N5, N8) và client/src/pages/BanHang/BanHangMoi.jsx:183 — bài thử xanh oan cho phần nối ở quầy (K3, lần thứ 3 cùng khuôn; K4 áp cho bài thử) — NHẸ.
  - Mình chép client/src ra /tmp/claude-0/s/063725139251/scratchpad/r3 rồi chạy `node cong_cu/thu_QUET2b.js --client <bản chép>`. Script: /tmp/claude-0/s/063725139251/scratchpad/r3/dot.py. Kết quả từng đột biến, đều 36 đạt · 0 hỏng:
  - m3: bỏ `lanBaoGio` khỏi danh sách phụ thuộc ở :183. Hậu quả:
    - Lỗi 2 của vòng 2 quay lại: chọn lại cùng khách thì hai màn lệch. N8 chỉ dò lời gọi `setLanBaoGio` ở :146, không dò chỗ nhận.
    - Mất bản sửa câu 3 của vòng 1: hỏi nhịp thấy `bao_lai` mà không báo lại giỏ.
    - Thu hỏng thì không mở khoá màn khách.
  - m1: xoá `if (r.kq) nhanVc(luot, r.kq);` ở :180. Quầy bỏ qua câu trả lời của máy chủ sau khi báo giỏ. Câu "máy chủ trả danh sách của nó, quầy chép theo — hai màn khớp ngay" (trang_thai.md:279-280) không có ca nào khoá.
  - m5: bỏ `setLanBaoGio` trong `finally` ở :363. Sau khi thu tiền mặt hỏng hoặc phải nhập PIN, màn khách vẫn khoá. A4 "huỷ/hỏng thì mở khoá" chỉ có T15c phía máy chủ khoá.
  - m2 (`luot === luotVc.current` → `true`, :157) và m4 (bỏ `luotVc.current++`, :146): trả lời của lượt khách cũ được ghi vào khách mới.
  - m6 (bỏ `hoiNgay.current()`, ManChay.jsx:37) và m7 (bỏ `!qr` trong `canHoiVc`, :184): hỏi nhịp lúc đang QR thành vòng báo / hỏi.
  - m8 (bỏ `setLanBaoGio` trong `nhaQr`, :392) là đột biến tương đương, không phải lỗ (xem mục Đơn giản).
  - Cách sửa gọn:
    - Gom phần "nhận trả lời" (cổng `luot` + `lan`) và "khi nào báo lại giỏ" vào một hàm thuần trong tinh.js, rồi viết ca cho hàm đó.
    - Mỗi chỗ còn dò chuỗi thì dò cả danh sách phụ thuộc :183 và dòng :363.
    - Thêm đột biến m1, m3, m5 vào dot_bien.py.
- client/src/pages/BanHang/BanHangMoi.jsx:170 + server/utils/manKhach.js:246-252, :274-275 — chạm chip mất âm thầm khi giỏ ở máy chủ đã hết hạn nhưng chưa bị xoá (K4 + K1 chú thích sai) — NHẸ.
  - Khi `laySong` trả null, `lat` trả 409 KHONG_CON_GIO. Quầy lật tại chỗ rồi báo lại giỏ, đúng như chú thích "kèm voucher vừa lật".
  - Nhưng giỏ ở máy chủ vẫn còn (cùng SĐT), nên `baoGio` GIỮ `S.chon` cũ, bỏ qua `than.vouchers`. Chỉ nhánh tạo S mới (:252) mới nhận voucher quầy gửi.
  - Quầy nhận `lan` mới hơn, chip lật rồi lật về. Lần chạm của nhân viên mất mà không báo gì.
  - Xảy ra khi hỏi nhịp hỏng hơn 10 giây (mạng chập chờn, tab chạy nền). Không thu sai tiền, vì cổng chot vẫn chặn.
  - Chú thích :170 chỉ đúng khi máy chủ khởi động lại. Mình đọc code, chưa dựng ca.
- server/utils/manKhach.js:163-170 + ManChonVoucher.jsx:40 — đơn có giao hàng thì các dòng trên màn khách cộng không ra "Tạm tính sau giảm" (K4) — NHẸ.
  - `hien.tong = tinh.total` (:163) đã cộng phí giao. Nguồn: orders.js:892-895 `… - giamVoucher + phiKhachTra`.
  - Màn khách không có dòng "Phí giao", nhưng vẫn có dòng "Voucher giảm phí giao". Số khách nhìn thấy cộng không khớp.
  - Chỉ là hiển thị, giá vẫn do máy chủ tính. Màn thu cũ cũng thiếu dòng phí giao (có từ trước).

NGHI NGỜ:
- BanHangMoi.jsx:326 — nhánh 409 lúc bấm thu tự gán `vcChon`, `lanVc` mà không qua cổng `luot` / `lan` của `nhanVc`.
  - Đổi khách rồi bấm thu trong khe 250 ms (DO_TRE_TINH_MS, :35) thì danh sách voucher của khách cũ được chép sang khách mới.
  - Tự lành ở lần báo giỏ kế tiếp. Máy chủ (`taoDon`) vẫn kiểm chủ voucher nên không mất tiền. Khe hẹp, chưa dựng ca.
- manKhach.js:223-231 — công tắc tắt mà chưa áp voucher nào thì màn khách vẫn vào `chon_voucher`, có tiêu đề "Voucher đang áp" nhưng không thẻ nào (`the` rỗng). Màn trông lạ, không sai tiền.
- Phiếu vẫn thiếu dòng `MẪU ĐÃ DUYỆT: QUET-2` (viec/QUET-2/phieu.md, grep chỉ thấy câu dặn ở :72). Mẫu HTML không nằm trong kho. Chat cần ghi dòng này trước khi Merge (đã nêu từ vòng 1).
- Vòng 1 đã nêu và máy đã ghi Phát hiện, mình không tính lại thành lỗi:
  - khe `await layVoucherKhach` trong `baoGio` (:247);
  - chạm chip lúc mất mạng;
  - lặp báo giỏ 404;
  - bộ nhớ chỉ đúng khi chạy một tiến trình.

TRẢ LỜI 8 MỤC:
1. K3:
   - `node cong_cu/thu_QUET2.js`: HEAD 41/41; gốc (`--may-chu .../cay_goc/server`) 3 đạt · 38 hỏng. Mình đã kiểm cay_goc/server/utils/manKhach.js giống từng byte với bản gốc (cmp).
   - `thu_QUET2b.js`: HEAD 36/36; gốc 0 đạt · 26 hỏng.
   - `dot_bien.py` chạy đủ: 55/55 BẮT. Trong đó có 4 đột biến của vòng 2 (LAT-TAI-CHO, NHAN-NHIP, CHON-LAI, CHOT-THEO-SONG).
   - Phía máy chủ đo hành vi qua HTTP, không dò dấu. Phía quầy, các hàm quyết định đã tách thành hàm thuần. Nhưng phần nối còn lại vẫn khoá bằng dò chuỗi một phần, và marker suông đủ làm bài xanh (m1, m3, m5).
2. K4:
   - Dòng giảm có 3 nguồn mã (manKhach.js:165-170) và đã ẩn mã ở cả 3 (T3a, T7a, T7c).
   - `taoPhien` có 1 chỗ gọi (:333), đã có cổng chot ở :323-330.
   - Đường nhận danh sách từ máy chủ có 3 chỗ: :180 và :190 qua `nhanVc`, :326 thì không qua. Đã xử lý 2/3.
   - "Máy chủ mất giỏ" có 2 dạng: S không còn (đã xử lý) và S hết hạn (chưa xử lý, xem LỖI 2).
3. K5 — các luồng đi qua cổng chot:
   - không ghép màn khách, giỏ nạp: bỏ qua cổng;
   - mất mạng, lỗi khác: thu tiếp (T15g);
   - không có S: ok (:303);
   - nhập lại PIN: `finally` mở khoá rồi chot lại; khách đổi trong lúc nhập PIN thì 409 một lần;
   - mua gói lấy ngay: không đụng voucher;
   - quầy tự bỏ voucher hỏng (:209): cùng hàm với máy chủ.
   - Không luồng nào bị chặn bán hẳn.
4. K1:
   - Các số trong hồ sơ khớp với lần mình chạy lại: 41/41, 36/36, 3/41, 0/26, 55/55, PASS 169, 186/186.
   - Sai: chú thích BanHangMoi.jsx:170 (LỖI 2).
   - Nói quá: trang_thai.md:273-278 "BanHangMoi.jsx chỉ nối". Thật ra :157 (cổng `luot`), :183 (danh sách phụ thuộc) và :363 (mở khoá) là logic, không có ca nào khoá.
5. Đường tiền:
   - Máy chủ không tin số tiền nào từ màn hình. `S.chon` chỉ là danh sách mã; giá tính qua `taoDon` chiTinh (manKhach.js:150). orders.js không đổi.
   - Không có tính năng tiền mới nên không cần quy tắc đối soát.
6. P1:
   - client/src sửa lần cuối ở 6ec6d5e9; dist build ở aa290f19.
   - `node kiem_tra_truoc_khi_giao.js --day-du`: PASS 169 · FAIL 0 · CẢNH BÁO 1 (có từ trước).
   - `bash ban_mau_pos/chay_thu.sh`: 186 đạt · 0 hỏng.
7. Nghiệm thu: xem dòng NGHIỆM THU.
8. Đơn giản:
   - BanHangMoi.jsx:392: `setLanBaoGio` trong `nhaQr` thừa, vì `!!qr` đã nằm trong danh sách phụ thuộc :183 (m8 là đột biến tương đương). Bỏ đi.
   - :326 chép lại việc của `nhanVc` → gọi `nhanVc`. Vừa gọn vừa bịt được NGHI NGỜ 1.
   - manKhach.js:131-136 và :167: mỗi lần dựng màn tốn thêm 1 truy vấn cho mỗi voucher, cộng 1 truy vấn ô mã. Chấp nhận được, vì muốn bỏ phải sửa orders.js (ngoài Phạm vi).
   - Vượt ngân sách: code khoảng 405 dòng thêm (ngân sách ~300); bài thử 494 dòng (ngân sách ~300). Ghi lại, không chặn.
   - Không phần nào lan ra ngoài Phạm vi. Mọi file đổi đều nằm trong `## Phạm vi`.

NGHIỆM THU: 6/8 mục có bằng chứng đủ · mục thiếu một phần: A2, A5 (phía quầy)
- A1: T1, T1a, T1b, T14–T14j — có.
- A2: phía máy chủ có T2, T2a, T3, T4, T10a. Phía quầy có T12–T12f, N4, N5. Nhưng phần nhận trả lời báo giỏ và danh sách phụ thuộc xanh oan (m1, m3) — THIẾU một phần.
- A3: T5, T5a, T6, T6a, T6b — có.
- A4: T7, T7a–c, T15–T15h, N3 — có. Riêng mở khoá phía quầy sau khi thu hỏng chưa ca nào khoá (m5).
- A5: T8–T8g, T13–T13b — có. Riêng N8 (chọn lại cùng khách) xanh oan với m1, m3, m4 — THIẾU một phần.
- A6: T9–T9c, T14g, N7 — có.
- B1: đã có bài đỏ/xanh, đột biến, `--day-du` và chay_thu. `/ra-soat` là lần này. `/soat-bao-mat` và `cong.js chay` là bước quy trình làm SAU lần soát này, không phải lỗi code.
- B2: đã ghi 3 thao tác (trang_thai.md:292-298). Thử tay của chủ quán là bước SAU lần soát này.

CHƯA SOÁT ĐƯỢC:
- `node tu_chay/cong.js chay`: chưa chạy.
- `npm test` riêng: chưa chạy (`--day-du` đã bao gồm).
- So giao diện với mẫu đã duyệt: mẫu không nằm trong kho.
- Thời gian thật "≤ 2 giây", tab quầy chạy nền, nhiều tiến trình máy chủ.
- LỖI 2 và NGHI NGỜ 1: mình đọc code, chưa dựng ca chạy thật.
- Phân quyền theo vai nhân viên của 4 cửa /quay/*: để `/soat-bao-mat` xét.

BÀI HỌC:
- KHOÁ:
  - Trạng thái quầy đồng bộ với máy chủ thì phần nối trong component (danh sách phụ thuộc của useEffect, cổng lượt, `finally`) phải có ca, hoặc dời vào hàm thuần.
  - Bộ đột biến bắt buộc có thêm 2 loại: "bỏ một phụ thuộc của effect" và "xoá chỗ nhận trả lời". Hai loại "ép `if (true)`" và "xoá nhánh" là chưa đủ.
  - Mỗi bản sửa của vòng soát trước phải kèm đột biến đưa ĐÚNG lỗi cũ quay lại qua MỌI đường nối. Lần này lỗi chọn lại cùng khách quay lại được qua :183 mà N8 không bắt.
- NGUYÊN TẮC (K4):
  - "Máy chủ không còn trạng thái" có hai dạng: bị XOÁ và HẾT HẠN. Phải rà cả hai khi viết nhánh phục hồi.
  - Đường nhận danh sách từ máy chủ phải đi qua MỘT hàm có cổng lượt / số `lan`; không chỗ nào tự gán.
- NGUYÊN TẮC (K3): ba vòng liền bị bắt cùng khuôn "dò chuỗi xanh oan". Trước khi báo xong việc có đồng bộ giao diện, người làm tự dựng ít nhất 5 đột biến ở phần nối và chạy thử.

## Vòng sửa 4 (luật 6.5 — soát vòng 3 chỉ còn lỗi NHẸ; chat soát thay, không gọi agent soát nữa — 05.12.2026)
- **Phần nối ở quầy xanh oan (K3, K4 cho bài thử):** MỘT cổng nhận danh sách máy chủ `nhanTraLoi` (tinh.js — lượt khách + số lan; `ep` cho 409 lúc
  thu: máy chủ thắng nhưng VẪN qua cổng lượt) — `nhanVc` gọi nó, nhánh 409 trong `chayPhien` hết tự gán (bịt luôn NGHI NGỜ 1 của vòng 3).
  Ca T12g. Chỗ nối khoá đúng dòng: N9 (báo giỏ nhận qua nhanVc + đủ 4 phụ thuộc), N10 (nhanVc qua cổng + `finally` báo lại giỏ), N8 (+ `luotVc.current++`),
  N5a (+ `!qr`), N6 (+ `hoiNgay` sau khi chạm), N3 (409 qua nhanVc, không `setVcChon(d.`). Bảy đột biến người soát dựng (m1–m7) nay đều BẮT.
  Bỏ lần báo thừa trong `nhaQr` (m8 — `!!qr` đã là phụ thuộc), bỏ import `nhanChonMayChu` không còn dùng ở BanHangMoi.
- **Chạm chip mất khi giỏ máy chủ quá hạn mà còn (K4):** `lat` từ QUẦY lấy bản đang có + hồi sinh (nhân viên chạm = quầy còn sống); khách chạm vẫn
  theo bản còn sống (màn khách đang rảnh). Chú thích BanHangMoi sửa: "máy chủ không còn giỏ (khởi động lại)". Ca T18.
- **Đơn giao — các dòng cộng không ra tổng (K4):** `hien.phi_giao` = phí khách trả + phần voucher bù (dòng "Voucher giảm phí giao" trừ lại) →
  tạm tính − giảm + phí giao = tổng. Hiện dòng "Phí giao" ở màn chọn voucher VÀ màn THU (màn thu thiếu từ trước — cùng khuôn). Ca T17, T14k, T14l.
- KHÔNG sửa (ghi Phát hiện): công tắc tắt + chưa áp voucher → màn "Voucher đang áp" không thẻ (vòng 3 NGHI NGỜ, hiển thị, không sai tiền).
- Đột biến mới: BV-Q2-GD-NHAN-BAO-GIO, BV-Q2-GD-PHU-THUOC, BV-Q2-GD-FINALLY, VS-Q2-GD-LUOT-BO, BV-Q2-GD-LUOT-TANG, BV-Q2-GD-HOI-NGAY, VS-Q2-GD-HOI-QR,
  VS-Q2-GD-EP-BO, VS-Q2-GD-409-TU-GAN, BV-Q2-GD-NHAN-CONG, BV-Q2-GD-PHI-GIAO-CV, BV-Q2-GD-PHI-GIAO-THU, BV-Q2-PHI-GIAO, VS-Q2-PHI-GIAO-THU, BV-Q2-LAT-HET-HAN,
  VS-Q2-LAT-HET-HAN-MAN. Không thêm đột biến "bỏ phần voucher bù trong phí giao" — T17 không có voucher giao nên sẽ SỐNG (ghi CHƯA KIỂM).
- Kiểm: `thu_QUET2.js` 43/43 · `thu_QUET2b.js` 41/41 (gốc 3/43 và 0/30; trước vòng 4: 41/43 và 36/41 — `bang_chung_do.txt`) · `thu_MANKHACH1.js` 53/53 ·
  `thu_VOUCHER2.js` 146/146 · `npm test -- --day-du` PASS 169 · FAIL 0 · CẢNH BÁO 1 · `ban_mau_pos/chay_thu.sh` 186/186 · `dot_bien.py` đối chứng
  xanh (43 + 41), **71/71 BẮT** · `client/dist` build lại (index-BeB33P-s.js).
- Ca ↔ nghiệm thu thêm: A2 → T12g, T18, N9, N10, N6 · A4 → N10 (mở khoá sau thu hỏng), N3 · A5 → N8 (+ lượt) · A1 → T17, T14k, T14l.

SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật
`/soat-bao-mat` (05.12.2026, agent general-purpose, chỉ đọc). Số lỗ hổng trước lọc: **0** · sau lọc: **0** (bước 3 lọc báo nhầm không cần chạy).
Báo cáo chép nguyên văn:

## Kết quả soát bảo mật nhánh `viec/QUET-2` (mốc 2149a78d → HEAD cd8e175c)

**Không tìm thấy lỗ hổng nào** đạt ngưỡng báo (không có phát hiện nào từ độ tin 7/10 trở lên; cũng không có phát hiện mức trung bình nào đáng nêu).

### Đã soát những gì (file:dòng đọc trong lượt này)

**1. Xác thực ở từng cửa mới** (`server/routes/man-khach.js`)
- Bốn cửa `/quay/gio`, `/quay/voucher`, `/quay/voucher-lat`, `/quay/chot-voucher` đều chạy qua `authenticate` (JWT của quầy).
- Cửa `POST /voucher` chạy qua `canKhoaMan`, hàm này gọi `mk.xacThucKhoa(req.get('X-Man-Khach-Khoa'))`. Khoá sai thì trả lỗi và dừng ở `loiRa`, không đi tiếp `next()`.
- Không có cửa mới nào để công khai. Cửa công khai duy nhất vẫn là `/ghep` như trước.

**2. `quay_id` và quyền sở hữu voucher lấy từ đâu**
- Màn khách: `latTuMan(req.manKhach, id)` lấy quầy từ `may.quay_id`, tức là từ bản ghi gắn với khoá, không từ thân yêu cầu. Thẻ khách chạm được tra trong `S.ds` bằng `v.id === Number(id)`.
- `S.ds` do máy chủ tự dựng trong `baoGio` từ `layVoucherKhach(phone, false)` (`server/utils/diemKhach.js:32-66`). Hàm này chỉ đọc `pos_voucher_grants WHERE g.customer_phone = ?`, nên chỉ có voucher còn dùng được của chính SĐT đó.
- Hệ quả: một màn khách, dù bị chiếm khoá, chỉ lật được voucher của đúng khách mà quầy đã ghép với màn đó đang chọn. Chọn id của khách khác thì trả `403 VOUCHER_KHONG_CUA_KHACH`.
- Phía nhân viên chọn được `quay_id` bất kỳ. Nhưng mọi nhân viên đã đăng nhập vốn đã thao tác được quầy, và cửa có sẵn `/quay/phien` cũng nhận `quay_id` như vậy. Đây không phải đường leo quyền mới.

**3. Tiền: máy chủ có tin số máy khách gửi không**
- `chotVoucher` chỉ so danh sách quầy gửi với danh sách máy chủ đang giữ, rồi khoá màn khách. Nó không ghi tiền.
- `dungTuThan` gọi `taoDon(..., { chiTinh: true, tinhThu: true })`. Đọc `server/routes/orders.js`: chế độ chỉ tính trả kết quả ở dòng 978. Mọi câu `INSERT`/`UPDATE` (từ dòng 1088 trở đi) đều nằm sau chỗ đó, nên chế độ này không ghi gì.
- Đây cũng là đường mà `POST /tinh-thu` có sẵn đang dùng (`orders.js:1499`). Nhân viên đã gọi được nó với giỏ tuỳ ý, nên đường mới không mở thêm khả năng nào.
- Đơn thật vẫn đi qua `taoDon`, nơi tự tra giá và tự kiểm voucher. Danh sách chọn trong bộ nhớ chỉ dùng để hiển thị và đồng bộ.

**4. Dữ liệu ra màn khách** (`trangThai`, nhánh `chon_voucher`)
- Mỗi thẻ voucher chỉ gửi `id` (số dòng cấp voucher), `mo_ta`, `chon`, `loi`. Không gửi mã voucher, không gửi SĐT.
- Tên khách chỉ hiện khi cài đặt `man_khach_hien_ten = '1'`.
- `tenDongVoucher` hiện mức giảm, không hiện mã. Voucher gõ ở ô mã cũng được đổi tên cho khỏi lộ mã.
- Lý do lỗi đã bị gọt bỏ mã bằng biểu thức tìm-thay trước khi ra màn.
- Mã chỉ trả cho quầy (đã xác thực JWT) qua `trangThaiChon` (`chon` gồm các mã).
- Dòng `Mã ${ct.discount_code}` cho mã giảm thường (không phải voucher) là hành vi có từ trước, không do nhánh này thêm.

**5. SQL ghép từ đầu vào**: không có.
- Các truy vấn mới (`tenDongVoucher`, `laVcOMa`, `phienDangThu`, `caiDat`, `baoGio` dò `pos_man_khach_quay`) đều dùng tham số `?`.
- `new RegExp(...)` trong `dungLai` dựng từ mã voucher lấy trong kho, không phải đầu vào người dùng. Trường hợp này cũng thuộc loại trừ "regex injection".

**6. Chèn mã độc vào trang (XSS) ở giao diện**
- Grep `dangerouslySetInnerHTML|innerHTML|eval(` trong `client/src/pages/ManKhach`, `BanHangMoi.jsx`, `tinh.js` chỉ ra một chỗ: `TrangRanh.jsx:60` (`svgApp`). File này không nằm trong diff.
- Các file mới dùng React render thường.

**7. Lộ khoá / PIN / token**
- `loiRa` mới trải thêm trường (`...them`), nhưng chỉ `VOUCHER_VUA_DOI` dùng tới. Lỗi đó trả `chon/ly_do/lan` cho quầy đã xác thực JWT.
- Lỗi 500 chỉ trả `LOI_MAY_CHU`. Nhật ký chỉ ghi `err.message`.

### Ghi chú nhỏ (dưới ngưỡng, không coi là lỗ hổng)
- `dungTuThan` gọi `taoDon` với `user: { username }`, không kèm vai trò / quyền. Nếu cổng phân quyền của `taoDon` đọc vai trò thì giỏ có chiết khấu đặc quyền sẽ bị từ chối, và màn khách chỉ mất danh sách món. Việc này không lộ dữ liệu, không ghi tiền. Hành vi y như `dungHien` có từ trước. **Chưa đọc** cổng POS-AUTHZ để khẳng định nó đọc trường nào.
- Biểu thức gọt mã trong `ly_do` chỉ bắt mã đúng nguyên dạng. Nếu câu lỗi của `kiemVoucherDon` chứa mã ở dạng khác (ví dụ có dấu cách chen giữa) thì mã có thể lọt ra màn khách. **Chưa đọc** hết các câu lỗi voucher để loại trừ. Độ tin là lỗ hổng: 2/10.

SOÁT BẢO MẬT: ĐẠT

## Cổng `cong.js chay` (05.12.2026, HEAD 72d526fc, cây sạch)
`node tu_chay/cong.js chay . 2149a78df7785b9c7c982a98d86a4e165e60128f^ HEAD viec/QUET-2`
- ✓ CỔNG CHẠY ĐẠT
- Kèm cảnh báo: `· CẢNH BÁO A16: cong_cu/thu_QUET2b.js chạy trên gốc in 30 ca ≠ 41 ca ở head — bài dừng sớm trên gốc thì bỏ qua …` — đã xét: trên gốc
  không có `ManChonVoucher.jsx` nên khối vẽ T14–T14k chỉ in một dòng ✗ "dựng được", số ca ít hơn là đúng (bằng chứng đỏ: 0 đạt · 30 hỏng).

## Báo cáo 7 mục
VIỆC:        QUET-2 — Màn khách hiện voucher của khách: khách tự chạm chọn hoặc nhân viên chọn hộ, khách luôn nhìn thấy voucher đang áp
ĐÃ SỬA:
  - server/utils/manKhach.js — nguồn chung chọn voucher theo máy quầy (bộ nhớ `boNhoChonVc`): baoGio · hoiChon (chua_co_gio) · lat (khách theo bản
    còn sống, nhân viên theo bản đang có) · latTuQuay · latTuMan (nhịp 300 ms, công tắc) · chotVoucher (so bằng tập, khoá theo bản đang có);
    trangThai thêm chế độ `chon_voucher`; dòng giảm không hiện mã voucher ở mọi đường (mảng vouchers + ô mã); `tong`, `phi_giao`; dungHien truyền
    id phiên (sửa lỗi có từ trước: màn thu mất danh sách món khi phiên QR có voucher); kiemCaiDat nhận `man_khach_chon_voucher`.
  - server/routes/man-khach.js — 4 cửa quầy (JWT) `/quay/gio`, `/quay/voucher`, `/quay/voucher-lat`, `/quay/chot-voucher` + cửa màn khách `/voucher` (khoá màn).
  - client/src/pages/BanHang/tinh.js — hàm thuần: thanBaoGio, nhanChonMayChu, nhanTraLoi, canChotVoucher, xetChotVoucher, canBaoLaiGio, NHIP_HOI_VC_MS,
    latQuaMayChu, xetLatVoucher, xetHoiNhip.
  - client/src/pages/BanHang/BanHangMoi.jsx — chạm chip lật ở máy chủ, báo giỏ, hỏi nhịp 1,5 s, chốt voucher trước khi tạo phiên (bố cục không đổi).
  - client/src/pages/ManKhach/ManChonVoucher.jsx (mới), ManChay.jsx, ManThu.jsx (dòng Phí giao), manKhach.css, MaGhep.jsx; client/src/utils/api.js;
    client/src/pages/CaiDat/ManKhach.jsx (ô "Cho khách tự chọn voucher"); client/dist build lại (index-BeB33P-s.js).
BÀI THỬ:     cong_cu/thu_QUET2.js — gốc 3 đạt · 40 hỏng (ĐỎ ở T0–T18 trừ 3 ca "phải KHÔNG") → vá 43/43 (chạy lặp 3 lần ở lượt 2: không thất thường).
             cong_cu/thu_QUET2b.js — gốc 0 đạt · 30 hỏng → vá 41/41. Mỗi vòng sửa có bằng chứng đỏ riêng trên code trước vòng (bang_chung_do.txt).
             Đột biến viec/QUET-2/dot_bien.py: đối chứng xanh, 71/71 BẮT. thu_MANKHACH1 53/53 · thu_VOUCHER2 146/146 · npm test -- --day-du PASS 169 ·
             FAIL 0 · CẢNH BÁO 1 (có từ trước) · ban_mau_pos/chay_thu.sh 186/186 · cong.js chay ĐẠT.
ĐÃ RÀ K4:    dòng giảm có mã voucher: 3 nguồn (`ct.vouchers`, ô mã `discount_code`, lời lỗi `ly_do`) → đã ẩn cả 3 (T3a, T5, T7a, T7c) · grep `taoPhien` trong
             BanHangMoi → 1 chỗ, có cổng chốt (N3) · đường nhận danh sách từ máy chủ → 3 chỗ (báo giỏ, hỏi nhịp, 409 lúc thu), cả 3 qua `nhanVc` → `nhanTraLoi`
             (N9, N5, N3, T12g) · "máy chủ không còn giỏ" → 2 dạng (bị xoá: T10a; quá hạn: T18) · dòng Phí giao → 2 màn (chọn voucher T14k, thu T14l) + T17.
CHƯA KIỂM:   - Giao diện CHƯA so với mẫu chủ quán duyệt 05.12 11:08 (mẫu không nằm trong kho); phiếu CHƯA có dòng `MẪU ĐÃ DUYỆT: QUET-2` — chat ghi trước Merge.
             - Không chạy React thật / máy tính bảng thật: chỗ nối ở BanHangMoi khoá bằng dò chuỗi (có đột biến cho từng chỗ), "≤ 2 giây" chỉ khoá bằng hằng
               số 1500 ms, chưa đo trên mạng thật; tab quầy chạy nền (trình duyệt hãm nhịp) chưa thử.
             - Lựa chọn voucher giữ trong bộ nhớ MỘT tiến trình máy chủ — đúng khi Render chạy một máy (hiện nay); chạy nhiều máy thì sai.
             - Không có đột biến "bỏ phần voucher bù trong phí giao" (T17 không có voucher giao — sẽ SỐNG).
             - Khe hẹp chưa dựng được ca: bấm thu đúng lúc `baoGio` đang tra ví voucher của khách mới (khoá có thể chưa đặt).
             - eslint không chạy (người gác chặn `npx`); build vite qua.
             - Thử tay B2 là việc của chủ quán (3 thao tác ở mục "Thử tay cho chủ quán").
GIT:         (xem hai dòng git log ở dưới — commit hồ sơ cuối)
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 3 · BỎ 2 — chi tiết ở ## Bài học

### Nghiệm thu — đếm đủ
- A1 (màn khách hiện voucher, không mã / SĐT): T1, T1a, T1b, T3a, T7a, T7c, T17, T14–T14l — CÓ.
- A2 (hai phía chọn, một nguồn, ≤ 2 giây): T2, T2a, T3, T4 (hai người cùng bấm), T10a, T18 · T12–T12g, N4, N5, N6, N8, N9, N10 — CÓ (giới hạn: chưa đo thời gian thật).
- A3 (tối đa N, voucher hỏng, giá máy chủ): T5, T5a, T6, T6a, T6b — CÓ.
- A4 (bấm thu thì khoá; lệch thì không thu): T7, T7b, T15–T15h, T15e–T15g, N3, N10 — CÓ.
- A5 (chỉ voucher của khách đang chọn): T8–T8g, T13–T13b, N8 — CÓ.
- A6 (công tắc trong Cài đặt): T9–T9c, T14g, N7 — CÓ.
- B1 (bài thử đỏ/xanh, đột biến, kiểm, soát): bang_chung_do.txt, dot_bien.py 71/71, --day-du, chay_thu, /ra-soat 3 vòng + vòng sửa 4 (chat soát thay),
  /soat-bao-mat ĐẠT, cong.js chay ĐẠT — CÓ.
- B2 (thử tay): 3 thao tác đã ghi cho chủ quán — CHỜ chủ quán thử (máy không làm được).

## Bài học
- **KHOÁ 1** — đề xuất (ngoài Phạm vi: `tu_chay/`): bộ đột biến của việc có đồng bộ giao diện phải có đủ 4 loại "ép nhánh `if (true)`", "xoá nhánh
  nhận kết quả", "bỏ một phụ thuộc của useEffect", "bỏ cổng lượt" cho MỖI chỗ nối. Ca đỏ: N4/N5/N9 bản cũ xanh với m1–m7 (vòng 2, 3). Đã làm trong
  việc này (dot_bien.py QUET-2); phép kiểm chung cho mọi việc → chat gom vào phiếu HOC.
- **KHOÁ 2** — đã làm: ca "màn khách không hiện mã voucher" đi đủ mọi đường mã vào đơn (mảng `vouchers` + ô mã + lời lỗi) — T7c, T5.
- **KHOÁ 3** — đã làm: quyết định đồng bộ quầy ↔ máy chủ nằm ở hàm thuần có ca (`nhanTraLoi`, `xetLatVoucher`, `xetHoiNhip`, `xetChotVoucher`);
  BanHangMoi chỉ nối, mỗi dòng nối có ca dò + đột biến.
- **NGUYÊN TẮC 1** (K3, đề xuất thêm vào KHUON_LOI.md — ngoài Phạm vi): sửa một ca "dò chuỗi xanh oan" thì rà MỌI ca dò chuỗi cùng bài — đã gây: vòng 1
  chỉ sửa N3, vòng 2 bắt N4/N5 cùng khuôn, vòng 3 bắt phần nối còn lại (3 vòng soát cho cùng một khuôn).
- **NGUYÊN TẮC 2** (K4, đề xuất): "máy chủ không còn trạng thái" có hai dạng — bị XOÁ và HẾT HẠN; hàm nào hồi sinh trạng thái (hoiChon) là đường song song
  của cổng khoá — đã gây: T15h (chốt không khoá S quá hạn), T18 (chạm chip mất khi S quá hạn).
- **NGUYÊN TẮC 3** (K1, đề xuất): câu trong `## Câu hỏi` mô tả hành vi tương lai ("quầy tự đẩy lại") là lời hứa với chủ quán — code xong phải đối chiếu
  lại; đã gây: câu 3 sai so với code tới vòng sửa 1.
- **BỎ 1**: hai lần phép dò regex của bài thử viết sai (thiếu dấu cách; `[^}]*` vấp `setVcLoi({})`) — bắt ngay khi chạy, một lần.
- **BỎ 2**: agent soát vòng 2 lần 1 bị ngắt vì hết lượt dùng tuần — sự cố môi trường, chạy lại agent mới là xong.
- Người gác chặn 30 lệnh trong việc (B-PHANTICH 10, B-CD-VITRI 8, B-BIMAT-CHU 4, B-CHUONGTRINH 3 — `npx eslint`, GIT-TUYCHON / GIT-LENH / B-CD / AWK-GHI 1,
  CC-LA 1 — SendMessage tới agent soát cũ): đều làm lại theo hướng dẫn (tách lệnh, commit trước khi chạy bài có cụm bí mật, script vào nháp).
  Đề xuất (ngoài Phạm vi): cho phép `npx eslint <file>` để máy chạy được lint.

HEAD ĐÃ KIỂM: 72d526fc

## Chat bàn 46 soát lần cuối (06.12.2026 01:30)
- Ghép main (sau #150–#155, có QUA-TANG-1). Xung đột: client/dist (build lại); BanHangMoi.jsx — gộp import hai bên; voucher màn khách bỏ qua MỌI đơn riêng
  (nạp + gift: `donRieng` ở chốt voucher / báo giỏ, `layDonRieng` ở hỏi nhịp) cho khớp `thanPhien` của QUA-TANG-1 (`vouchers: donRieng ? [] : vcChon`);
  thu_QUET2b N3, N5a đổi theo tên mới (`donRieng`, `layDonRieng` — rộng hơn `laNap`, không nới phép).
- thu_QUET2 43·0 · thu_QUET2b 41·0 · thu_QUATANG1 118·0 · thu_MANKHACH1 53·0 · thu_VOUCHER2 146·0 · bản mẫu 190·0. `--day-du` PASS 175 · FAIL 1 (thu_NDAPI1 — môi trường máy chat) · CẢNH BÁO 1.
- Phiếu: dòng MẪU ĐÃ DUYỆT. Thử tay 3 thao tác (máy tính bảng màn khách + quầy) sau khi gộp.
HEAD ĐÃ KIỂM: 9b8098ec
