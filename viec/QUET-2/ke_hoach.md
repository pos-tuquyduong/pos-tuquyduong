# QUET-2 — Kế hoạch (CHỜ DUYỆT)

**Lời thường:** Hôm nay màn khách chỉ có nội dung khi nhân viên đã mở mã QR thu tiền. Việc này thêm một màn mới TRƯỚC lúc thu: khách đã chọn
ở quầy + giỏ có món + khách có voucher → màn khách hiện giỏ, tạm tính và các thẻ voucher của khách. Khách chạm thẻ để chọn / bỏ; quầy thấy
ngay. Nhân viên chạm chip ở quầy thì màn khách cũng đổi theo. Máy chủ giữ MỘT danh sách "đang chọn" cho mỗi máy quầy; tiền vẫn do máy chủ tính
như hôm nay.

## Code đã đọc (lượt này)
- `server/utils/manKhach.js:124-145` `dungHien` (dựng món / tạm tính / dòng giảm bằng `taoDon` chiTinh+tinhThu), `:147` `baoPhien`,
  `:156-170` `trangThai` (thu > cam_on > ranh), `:177` `kiemCaiDat` (khoá `man_khach_*`, settings.js:191 gọi).
- `server/routes/man-khach.js:38-49` ba cổng: quầy JWT `/quay/*`, màn khách `canKhoaMan` (`/trang-thai`, `/noi-dung`), công khai `/ghep`.
- `server/routes/orders.js:978-985` chiTinh trả `vouchers` + `voucher_loi` (mềm ở tinhThu); `:1453` tối đa N = `voucher_toi_da` (mặc định 3).
- `server/utils/diemKhach.js:32` `layVoucherKhach(phone)` → mỗi voucher có `id` (grant), `code`, `mo_ta`; lọc bằng `xetVoucherConDung` (Q17).
- `client/src/pages/BanHang/BanHangMoi.jsx:71-74` (viVoucher / vcChon / vcLoi), `:123-126` nạp ví, `:145-150` boVoucher / latVoucher,
  `:153-173` hỏi giá theo `khoa` + `boVoucherLoi`, `:97-99` báo phiên cho màn khách, `:482` `<ChipVoucher>`.
- `client/src/pages/ManKhach/MaGhep.jsx:12-32` `useQuayManKhach` (giữ `quay_id`, lỗi nuốt im), `ManChay.jsx:84-128` vòng hỏi trạng thái
  1,5–2 s, `ManThu.jsx` (dòng món / giảm).
- `client/src/pages/CaiDat/ManKhach.jsx:34,55` — nơi lưu cài đặt màn khách (**ngoài Phạm vi** — xem Câu hỏi 1).

## Thiết kế

### Nguồn sự thật: trạng thái chọn theo máy quầy, giữ ở máy chủ
`server/utils/manKhach.js` thêm `Map` trong bộ nhớ `chonVc: quay_id → S`:
`S = { phone, than, ds: [{ id, code, mo_ta }], chon: [code], loi: { code: lời }, lan, luc, hien }`.
- `lan` (số lần đổi, chỉ tăng) chống ghi đè bản cũ; `luc` = lần cuối quầy còn sống (giây đơn điệu của máy chủ — chỉ để trừ nhau, không ghi kho).
- Không lưu kho (không bước 057, không SĐT trong bảng màn khách). Map giới hạn kích thước (xoá mục quá hạn khi ghi).

### Cửa mới (3)
| Cửa | Ai | Việc |
|---|---|---|
| `POST /man-khach/quay/gio` `{ quay_id, than, lan }` | quầy (JWT) | `than` = đúng thân `thanTinhThu` quầy đang dùng (có `customer_phone`, `vouchers`). Rỗng / không khách / không món → xoá S. Đổi SĐT hoặc chưa có S → S mới, `chon = than.vouchers`. Cùng khách: `lan ≥ S.lan` → nhận `chon` của quầy; `lan < S.lan` (khách vừa chạm) → GIỮ `S.chon`. Rồi dựng lại (mục dưới). Trả `{ chon, loi, lan }`. |
| `GET /man-khach/quay/voucher?quay_id=` | quầy (JWT) | nhịp sống 1,5 s (chỉ khi có màn khách đã ghép + khách có voucher + giỏ có món + chưa mở QR): cập nhật `luc`, trả `{ chon, loi, lan }` từ bộ nhớ — KHÔNG truy vấn kho. |
| `POST /man-khach/voucher` `{ id }` | màn khách (`canKhoaMan`) | lật voucher có `id` (grant) của quầy đã ghép. Kiểm theo thứ tự: công tắc bật (403 `TAT_CHON_VOUCHER`) · S còn sống (409 `KHONG_CON_GIO`) · quầy không đang thu (409 `DANG_THU`) · `id` thuộc `ds` của khách đang chọn (**403 `VOUCHER_KHONG_CUA_KHACH`**) · thêm mà đã đủ N (409 `QUA_SO_VOUCHER`). Đạt → đổi `chon`, `lan++`, dựng lại, trả trạng thái mới. |

**Dựng lại** (một hàm `dungChonVc(S, nguoi)`): `ds` = `layVoucherKhach(phone)` (MỘT phép Q17, máy chủ tự tra — không nhận danh sách từ màn
hình); `hien` = `dungHien({ than: { ...than, vouchers: chon } })` (tách phần dựng của `dungHien` ra khỏi phép so `phien.tong`; `baoPhien`
gọi y cũ). `voucher_loi` của taoDon → bỏ khỏi `chon` + ghi `loi` (A3: bỏ chọn ở MÁY CHỦ, hai màn cùng đọc). Kết quả về muộn mà `S.lan` đã đổi
→ bỏ (hai lần chạm sát nhau không ghi đè bằng bản cũ).

### `trangThai` (màn khách) — thứ tự
`thu` (phiên chờ, y cũ) > `cam_on` (y cũ) > **`chon_voucher`** (S còn sống ≤ `SONG_GIAY` = 10 s, `ds` không rỗng) > `ranh`.
`chon_voucher: { mon, tam_tinh, giam, ten_khach (theo man_khach_hien_ten), the: [{ id, mo_ta, chon, loi }], so_chon, toi_da, cho_cham }` —
không trả mã voucher, không SĐT. `cho_cham` = công tắc `man_khach_chon_voucher` (thiếu dòng = BẬT; `kiemCaiDat` nhận '0'/'1').
A4: có phiên chờ → `thu` thắng, màn chỉ hiện dòng giảm như hôm nay; cửa lật trả `DANG_THU`.

### Quầy
- `MaGhep.jsx` `useQuayManKhach` thêm `baoGio(than, lan)` và `hoiVoucher()` (cùng kiểu lỗi nuốt im: màn khách hỏng không chặn bán).
- `BanHangMoi.jsx` (~15 dòng, KHÔNG đổi bố cục): effect theo `khoa` (đã có độ trễ) → `baoGio(qr ? null : thanTinhThu(...), lanRef)` → nhận
  `{ chon, loi, lan }`: `chon` khác `vcChon` → `setVcChon`, `setVcLoi`. Effect nhịp 1,5 s khi `manKhach.q?.may?.length && khach && viVoucher.length
  && gio.length && !qr` → `hoiVoucher()`; `lan` mới hơn → nhận như trên. Chạm chip vẫn `latVoucher` (đổi tại chỗ → `khoa` đổi → báo lên với
  `lan` đang biết). Mất mạng màn khách → quầy chạy như hôm nay (chip tại chỗ).
- Đổi / bỏ khách, đơn mới, thu xong: `boVoucher()` đã có + giỏ rỗng → báo `than = null` → máy chủ xoá S (A5).

## Màn mới (đủ để chat dựng mẫu HTML)
**Màn khách — chế độ `chon_voucher`** (máy tính bảng ngang, cùng khung `ManThu`):
- Trái (≈ 55%): tiêu đề "Voucher của bạn" · dòng phụ "Chạm để chọn — đã chọn n / N". Lưới thẻ lớn (≥ 64 px cao, chạm bằng ngón): mỗi thẻ
  "🎟 <mo_ta máy chủ dựng, hiện nguyên>". Thẻ đang chọn: nền đậm màu quán + dấu ✓ + viền dày. Đủ N: thẻ chưa chọn mờ, chạm không ăn.
  Thẻ máy chủ báo không dùng được: viền đỏ + lý do nhỏ bên dưới (như chip quầy). Đang chờ máy chủ trả lời sau một chạm: thẻ đó nhấp nháy nhẹ.
- Phải (≈ 45%): "Khách: <tên>" (nếu cài hiện tên) · danh sách "n × món  thành tiền" · Tạm tính · các dòng giảm ("Voucher <MÃ> −x" như
  màn thu) · **Tạm tính sau giảm** (= số máy chủ). Không nút thu, không QR.
- Công tắc tắt (`cho_cham = false`): cùng bố cục, thẻ không chạm được, tiêu đề đổi "Voucher đang áp" và chỉ liệt kê thẻ đang chọn.
- Chạm bị từ chối (quá N, đang thu…) → dải vàng 3 giây với lời máy chủ.

**Quầy — hàng chip** (bản vẽ VOUCHER-2 giữ nguyên): không thêm nút. Khi khách chạm trên màn khách, chip đổi sáng / tối trong ≤ 2 giây, đếm
"n/N voucher" đổi theo, dòng giảm trên giỏ tính lại như khi nhân viên bấm. `ban_mau_pos` KHÔNG cần sửa (không đổi bố cục quầy).

## Phương án
| Phần | A (chọn) | B | Vì sao A |
|---|---|---|---|
| Giữ trạng thái chọn | Map trong bộ nhớ máy chủ (~25 dòng) | Bước 057 thêm cột `vc_*` vào `pos_man_khach_quay` (+ bước nâng cấp ~25 dòng, mỗi lần chạm ghi Turso) | Ít dòng, không lưu SĐT khách lên đĩa (009 cam kết "không dữ liệu khách"), không thêm truy vấn Turso mỗi nhịp. Rủi ro: chạy >1 máy chủ thì lệch — Render hiện 1 máy (ghi CHƯA KIỂM). |
| Quầy biết khách chạm | Nhịp hỏi 1,5 s chỉ khi đủ điều kiện | Đẩy (SSE / websocket) | Không có hạ tầng đẩy; nhịp hỏi cùng khuôn màn khách. |
| Danh sách món trên màn khách | Dùng lại phần dựng của `dungHien` | Màn khách tự tính từ giỏ | Màn khách không tính tiền (MANKHACH-1). |
| Đồng bộ quầy → máy chủ | Báo cả `than` theo `khoa` (đã trễ sẵn) | Cửa riêng cho chip | Một cửa cho cả giỏ, khách, voucher; xoá khi đổi khách tự nhiên. |

**Ước lượng:** máy chủ ~120 dòng (manKhach.js ~100 → ~312 dòng, dưới 500; routes +6; kiemCaiDat +1) · quầy ~25 (MaGhep +12, BanHangMoi +15) ·
màn khách ~70 (ManChonVoucher.jsx mới ~50, ManChay +3, css ~15) · api.js +4 · Cài đặt +6 (nếu duyệt Câu hỏi 1). Tổng ≈ 230 dòng code.
Bài thử `cong_cu/thu_QUET2.js` ≈ 300 dòng (khuôn `thu_MANKHACH1.js`: libsql thật trên kho tạm, payOS giả). Không thư viện mới. Không bước 057.

## Ca thử (`cong_cu/thu_QUET2.js`) ↔ Nghiệm thu
| Ca | Nghiệm thu | Nội dung |
|---|---|---|
| T1 | A1 | quầy báo giỏ (khách 2 voucher + 1 món) → `trang-thai` = `chon_voucher`, `the` 2 thẻ, `mo_ta` khớp `layVoucherKhach`, có `mon`/`tam_tinh`, `so_chon/toi_da`. Không có mã voucher / SĐT trong JSON. |
| T1b | A1 (K5) | khách KHÔNG có voucher → `ranh`; không khách → `ranh`; giỏ rỗng → `ranh`. |
| T2 | A2 | màn khách lật `id` → `quay/voucher` trả `chon` có mã đó, `lan` tăng; quầy báo lại với `lan` cũ + chon khác → máy chủ GIỮ lựa chọn của khách. |
| T3 | A2 | quầy báo `chon=[X]` với `lan` hiện tại → `trang-thai` thẻ X `chon:true`. |
| T4 | A2 (hai người cùng bấm) | hai lần lật đồng thời (`Promise.all`) từ màn khách + một báo của quầy → `lan` tăng đúng, `chon` cuối khớp `trang-thai`, `hien.giam` khớp `chon` cuối (không bản cũ ghi đè). |
| T5 | A3 | chọn 2 voucher % → `voucher_loi` → máy chủ bỏ một, `loi` có lời, `the[].loi`; `giam` = số `tinh-thu` với cùng voucher (so bằng). |
| T6 | A3 | đủ N rồi lật thêm → 409 `QUA_SO_VOUCHER`; ca ngay dưới (N−1 → thêm được). |
| T7 | A4 | mở phiên payOS cho quầy → `trang-thai` = `thu`; lật → 409 `DANG_THU`; huỷ phiên → lại `chon_voucher`. |
| T8 | A5 | `id` voucher của khách KHÁC → 403 `VOUCHER_KHONG_CUA_KHACH`; khoá màn khách gọi `/loyalty/vouchers/:phone` → 401. Quầy đổi SĐT → `chon` rỗng; `than=null` → `ranh`. Màn khách quầy B không thấy / lật được của quầy A. |
| T9 | A6 | `man_khach_chon_voucher='0'` → `cho_cham:false`, lật → 403 `TAT_CHON_VOUCHER`; thiếu dòng → bật; PUT `/settings` giá trị '2' → 400. |
| T10 | A2 (sống) | quá `SONG_GIAY` không nhịp → `ranh` (lùi `luc` qua hàm thử, không ngủ); có nhịp → vẫn `chon_voucher`. |
| T11 | B1 | lật không khoá → 401; khoá thu hồi → 401; `quay/gio` không JWT → 401. |
| — | B1 | `npm test`, `--day-du`, `bash ban_mau_pos/chay_thu.sh` (186, không giảm), `/ra-soat`, `/soat-bao-mat`, `cong.js chay`. |
| — | B2 | thử tay — ghi 3 thao tác cho chủ quán (máy không bấm được màn thật). |

**Đột biến** (`viec/QUET-2/dot_bien.py`, có đối chứng): `VS-bo-kiem-chu-voucher` (nhận mọi grant id → T8), `VS-cho-doi-khi-thu` (bỏ kiểm phiên
→ T7), `VS-tran-N-lech` (`>` thay `>=` → T6), `VS-bo-cong-tac` (→ T9), `VS-quay-luon-de` (bỏ phép `lan` → T2), `VS-tra-ma-voucher` (thẻ kèm
`code` → T1), `VS-bo-voucher-loi` (không bỏ chọn hỏng → T5), `BV-khong-che-do` (trangThai không trả `chon_voucher` → T1), `BV-khong-xoa-doi-khach`
(→ T8), `BV-bo-song` (→ T10).

## Đường song song phải canh (K4)
- `baoPhien` dùng `dungHien` — tách phần dựng phải giữ phép so `phien.tong` cho đường thu (bài `thu_MANKHACH1.js` canh, chạy lại).
- Mọi chỗ quầy xoá voucher (`boVoucher` ở chonKhach :123, boKhach :141, batDauDonMoi :194, hoanTat :258) → cùng đi qua `khoa` → báo `than`.
- Mọi cửa màn khách đều sau `canKhoaMan`; cửa quầy đều `authenticate`.
- `trangThai` thứ tự `thu` > `cam_on` > `chon_voucher` — phiên `cho` luôn thắng.

## Luồng hợp lệ phải KHÔNG bị chặn (K5)
- Quầy không ghép màn khách / màn khách mất mạng / cửa mới lỗi → chip quầy chạy y VOUCHER-2 (lỗi nuốt im).
- Khách không voucher / không khách → màn khách rảnh như hôm nay; đường thu QR → `thu` y cũ (T7, `thu_MANKHACH1.js`).
- Giỏ nạp tiền (`laNap`, vouchers rỗng) / thẻ hạng → báo với vouchers rỗng, không lỗi.
- Công tắc tắt → quầy vẫn chọn được (chỉ màn khách không chạm).
- `thu_VOUCHER2.js`, `thu_MANKHACH1.js`, `thu_MANKHACHMENU1.js` chạy lại phải xanh.

## Sửa sau soát kế hoạch (agent phụ chỉ đọc, 04.12) — các điều dưới THẮNG phần trên khi lệch
1. **Bỏ luật `lan` cho chip quầy — một bên ghi.** Khi quầy có màn khách đã ghép (`manKhach.q.may.length`), chạm chip gọi
   `POST /man-khach/quay/voucher-lat { quay_id, ma }` → máy chủ lật đúng như cửa của màn khách, quầy CHÉP lại `S.chon`. `POST /quay/gio` chỉ báo
   giỏ + khách; `than.vouchers` chỉ dùng để GIEO `chon` khi S mới (đổi khách). Không ghép màn khách hoặc cửa lỗi → chip lật tại chỗ như
   VOUCHER-2 (lỗi nuốt im). Lần chạm của nhân viên không bao giờ bị ghi đè âm thầm. `lan` chỉ còn để quầy biết có bản mới khi hỏi nhịp.
2. **Khoá lúc thu, mọi cách trả (A4 + đơn = cái khách thấy).** Trước `taoPhien` (`chayPhien`, BanHangMoi.jsx:279 — tiền mặt, tài khoản, PIN,
   chuyển khoản), quầy gọi `POST /man-khach/quay/chot-voucher { quay_id, chon: vcChon }`: `S.chon` ≠ `chon` → 409 `VOUCHER_VUA_DOI` kèm `chon`
   mới (quầy nhận, tính lại giá, báo "Khách vừa đổi voucher — kiểm lại rồi thu", KHÔNG tạo phiên); bằng → `S.khoa = true`: màn khách lật bị 409
   `DANG_THU` (đóng cả khe giữa `taoPhien` và `baoPhien`). Mở khoá: quầy gọi lại `quay/gio` sau khi thu hỏng / huỷ QR / đơn xong (giỏ rỗng → xoá S).
   Cửa này lỗi mạng → quầy vẫn thu (CLAUDE.md §5.3), ghi CHƯA KIỂM. Kiểm + đổi + khoá chạy ĐỒNG BỘ trước mọi `await`.
3. **Giỏ nạp:** quầy báo `than = null` khi `laNap` (không voucher). Giỏ chỉ có thẻ hạng: voucher_loi máy chủ báo lý do như quầy.
4. **Không mã voucher trên màn chọn:** dòng giảm ở chế độ `chon_voucher` ghi "Voucher" + `mo_ta` rút gọn, không `MÃ`; thẻ chỉ `id` + `mo_ta`.
   Màn THU hôm nay hiện "Voucher <MÃ>" (manKhach.js:142) — voucher không chính chủ thì người đứng sau nhìn mã dùng được → Câu hỏi 4.
5. **quay_id:** S chỉ tạo khi `quay_id` có trong `pos_man_khach_quay` (như `baoPhien` :148); Map tối đa 50 mục, xoá mục quá `SONG_GIAY`.
   `quay_id` là chuỗi ngẫu nhiên 16 hex chỉ nằm ở máy quầy (cùng mức tin cậy `baoPhien` hôm nay) — ghi CHƯA KIỂM / soát bảo mật xét.
6. **Chạy đua:** kết quả dựng về muộn chỉ ghi khi `chonVc.get(quay) === S` (cùng đối tượng) và `S.lan` không đổi. `layVoucherKhach` chỉ gọi khi
   S mới (đổi khách); lật kiểm trong `ds` đó, voucher_loi của taoDon bắt phần đổi sau.
7. **Giới hạn nhịp cửa lật:** mỗi màn khách tối đa 1 lần / 300 ms → 429 `CHAM_QUA_NHANH` (hằng số có tên).
8. **Ca thử thêm:** T12 (A2 quầy) — hàm thuần `nhanChonMayChu(vcChon, kq)` trong `BanHang/tinh.js`, thử như `thu_BH1.js` import tinh.js:
   `lan` mới → nhận `chon`/`loi`; cũ → giữ. T13 (A5) — đơn mới / thu xong: hàm thuần `thanBaoGio({ gio, khach, laNap, qr, ... })` trả `null` khi
   giỏ rỗng / nạp / đang QR. T14 (A6) — tắt công tắc: `the` chỉ còn thẻ đang chọn. T15 (A4) — `chot-voucher` lệch → 409 + `chon`; bằng → lật
   409 `DANG_THU`; báo `quay/gio` mới → mở. T16 — lật 2 lần trong 300 ms → 429. Đột biến thêm: `VS-chot-bo-so-sanh` (→ T15), `BV-bo-khoa-thu`
   (→ T15), `VS-hien-ma-giam` (→ T1), `VS-tao-S-quay-la` (→ T8), `VS-bo-gioi-han-nhip` (→ T16).
9. Ước lượng sau sửa: ≈ 280 dòng code (thêm `chot-voucher`, lật từ quầy, hai hàm thuần) · bài thử ≈ 350 dòng. Còn trong ngân sách ~300 + ~300
   (bài thử vượt ~50 dòng vì thêm 5 ca soát bắt).

## Ngoài phạm vi / chưa chốt → Câu hỏi (trang_thai.md)
1. `client/src/pages/CaiDat/ManKhach.jsx` (công tắc A6) ngoài Phạm vi. 2. Luật khi hai bên chạm cùng lúc. 3. Giữ trong bộ nhớ, không 057.
4. Ẩn mã voucher ở màn THU (đổi hành vi MANKHACH-1).
