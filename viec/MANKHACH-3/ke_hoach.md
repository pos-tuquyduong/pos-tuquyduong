# MANKHACH-3 — kế hoạch (bản 1, 23.12.2026)

Phạm vi làm lúc này (chat 23.12): mục 1–4, 6–8 của phiếu. **Hoãn** tới khi chủ quán trả lời C2 / C3: mục 5 (QR nhận điểm ở màn cảm ơn + công tắc QR)
và phần "hiện điểm dự kiến" (công tắc + khối điểm) của mục 4.

## Ảnh hưởng (LUAT §9.1 — grep tên thật, lượt này)
| Thứ sắp đổi | Ai đang đọc / ghi | ĐỔI | PHẢI GIỮ NGUYÊN |
|---|---|---|---|
| `baoGio` (`server/utils/manKhach.js:338`) | `POST /man-khach/quay/gio` (`routes/man-khach.js:47`), `thu_QUET2.js`, `thu_QUET2b.js` (N-phép), `thu_VOUCHER2.js:1660`, `thu_MANKHACH2b.js:290` | khách lẻ / khách không voucher cũng giữ giỏ (S.phone = null, ds = []) | khách có voucher: chọn / lật / khoá như QUET-2 (`chon_voucher`, `lat`, `chotVoucher`); giỏ nạp / rỗng / null → xoá |
| `trangThai` (`manKhach.js:227`) | `GET /man-khach/trang-thai` (màn khách), `thu_MANKHACH1/2a/2b/2c`, `thu_QUET2` | chế độ MỚI `don` khi có giỏ mà không voucher | thứ tự ưu tiên: phiên QR → PIN → cảm ơn → bước thu → giỏ; `chon_voucher` giữ y trường cũ |
| `dungTuThan` (`manKhach.js:171`) | `baoPhien`, `baoThu`, `dungLai` | thêm `hien.hang` (= `customer_tier` máy chủ tính) | mọi trường cũ, cách tính (taoDon chiTinh) |
| `noiDung` (`manKhach.js:446`) | `GET /man-khach/noi-dung` (mỗi 60 s) | thêm `goi_y` [{ten, gia, anh}], `goi_y_tieu_de`, `thong_diep` | `trang`, `menu`, `flash`, `dia_chi_app` |
| `kiemCaiDat` (`manKhach.js:416`) | `PUT /settings` (`routes/settings.js:312`) | 3 khoá mới `man_khach_goi_y` (JSON ≤ 3 mã món), `man_khach_goi_y_tieu_de`, `man_khach_thong_diep` | 4 khoá cũ, luật "sai một khoá → không ghi khoá nào" |
| `thanBaoGio` (`client/src/pages/BanHang/tinh.js:307`) | `BanHangMoi.jsx:204` | bỏ điều kiện `!khach?.phone` | null khi QR / giỏ rỗng / giỏ nạp |
| `canHoiVc` (`BanHangMoi.jsx:209`) | hỏi nhịp `GET /quay/voucher` 1,5 s | bỏ `!!khach && viVoucher.length > 0` (giữ sống mọi giỏ có màn khách) | `!qr && !layDonRieng(gio)` (`thu_QUET2b` N5a) |
| Màn khách `client/src/pages/ManKhach/` | trang `/man-khach` | thêm `ManDon.jsx`, đầu màn (logo + chào), nền giấy dó + mây, giảm chuyển động | ghép, thu, PIN, cảm ơn, rảnh, chọn voucher: hành vi y cũ |
| Cài đặt `client/src/pages/CaiDat/ManKhach.jsx` | thẻ Cài đặt › Màn khách | một cột ≤ 720px, 5 phần, thanh nhảy, Lưu ở đáy, phần ① mới | các khoá cũ, ảnh / video, thu hồi máy |
- Mã lỗi: không thêm. Bảng / cột / bước nâng cấp: không (khoá mới nằm ở `pos_settings`). Chữ bill / sao lưu / Đối soát: không đụng.
- Không lộ: chế độ `don` chỉ mang tên + hạng khi bật "Chào tên + hạng" (khoá cũ `man_khach_hien_ten`) và đã chọn khách; không SĐT, không số dư.

## Phần 1 — giỏ hiện từ món đầu
- **A (chọn):** quầy báo giỏ mọi khách (`thanBaoGio` bỏ điều kiện SĐT) + giữ sống mọi giỏ (`canHoiVc`); máy chủ giữ S cho khách lẻ (không đọc ví voucher),
  `trangThai` trả `don` khi `S.ds` rỗng. 3 file, ~20 dòng. Rủi ro: thêm một nhịp 1,5 s/quầy lúc có giỏ — cửa `hoiChon` không truy vấn kho (`manKhach.js:361`).
- B: máy chủ giữ giỏ lâu hơn 10 giây không cần nhịp — chủ quán / chat đã loại (C1).

## Phần 2 — chào tên + hạng
- **A (chọn):** `chao: { ten, hang }` trong `don` và `chon_voucher` khi `man_khach_hien_ten = '1'` và giỏ có SĐT; đổi chữ ô cài đặt như demo. ~8 dòng máy chủ.
- B: trường riêng cho hạng với công tắc riêng — phiếu nói MỘT ô "Chào tên + hạng" → không.

## Phần 3 — gợi ý ăn kèm + thông điệp
- **A (chọn):** đi qua `noiDung` (đã đọc cài đặt + menu, nhịp 60 s): lọc mã món còn trong `layMenu()` và không hết → ≤ 3 món. ~15 dòng. Món tắt / hết ẩn trong ≤ 60 s.
- B: tính trong `trangThai` (nhịp 1,5–2 s) → thêm một lượt đọc menu mỗi nhịp mỗi màn — tải cao, không cần.
- Combo "mua kèm": COMBO-1 chưa có → luôn danh sách chung (ghi chú code, không code chết).

## Phần 4 — màn khách (giao diện)
- `ManDon.jsx` (mới, ~70 dòng): trái danh sách món (tên — đã gồm cỡ, topping là dòng "+ …" như hôm nay —, số lượng, tiền dòng); phải tạm tính / giảm / tổng,
  khối gợi ý (chỉ xem, không nút), thông điệp. Số lấy nguyên từ máy chủ.
- Đầu màn (logo chữ "Tứ Quý Đường" + chào) trong `ManChay.jsx`; nền + màu App KH trong `manKhach.css`; `@media (prefers-reduced-motion: reduce)`.
- Không ảnh logo riêng (`client/public` chỉ có biểu tượng app) → dùng `icons/icon-192x192.png`.

## Phần 5 — Cài đặt › Màn khách
- **A (chọn):** sửa tại chỗ `CaiDat/ManKhach.jsx`: bọc một cột `maxWidth 720`, thanh nhảy 5 nút, 5 thẻ theo thứ tự ① Chọn món (mới) · ② Thu xong (ô Địa chỉ App dời vào;
  công tắc QR thêm khi C2 chốt) · ③ Lúc rảnh · ④ Chung · ⑤ Máy đã ghép; nút Lưu dính đáy. Bảng chọn món: lấy `productsApi.list()` lọc như `layMenu`
  (đang bán, topping chỉ khi bán riêng), có ô tìm; thêm / bỏ / ↑ ↓; > 3 tắt nút thêm. Phép kiểm thuần thêm vào `manKhachDanhSach.js`. ~150 dòng.
- B: tách file mới cho phần ① — Phạm vi chỉ có hai file cài đặt → không.

## Bài thử (ánh xạ mục "Phải làm" của phiếu)
`cong_cu/thu_MANKHACH3.js` (kho thử riêng như `thu_MANKHACH2b`, gọi cửa thật qua express + gọi hàm):
| Ca | Mục phiếu | Đỏ trên gốc? |
|---|---|---|
| G1 khách lẻ báo giỏ có món → `che_do: 'don'`, đúng món / tạm tính / tổng máy chủ | 1 (ca chính) | ĐỎ (gốc: rảnh) |
| G2 khách có SĐT, không voucher → `don`; khách có voucher → vẫn `chon_voucher` (K5) | 1 | ĐỎ (G2a) / xanh (G2b) |
| G3 giỏ rỗng / null / giỏ nạp → rảnh; quá 10 s không nhịp → rảnh; hỏi nhịp → sống lại | 1 (K5, đường song song) | xanh — khoá giữ |
| G4 phiên QR / bước thu / PIN vẫn thắng `don` | 1 (thứ tự) | ĐỎ (gốc không có `don`) |
| C1 bật hiện tên + có khách → `chao.ten`, `chao.hang`; tắt / khách lẻ → không `chao` | 2 | ĐỎ |
| C2 thân giỏ có SĐT + tên → bản trả màn khách KHÔNG chứa SĐT, số dư (mọi chế độ `don`, `chon_voucher`) | 2, soát bảo mật | xanh-khoá + ĐỎ phần `don` |
| Y1 `noiDung.goi_y` theo thứ tự cài, đúng tên / giá máy chủ; món tắt bán / hết hàng bị ẩn | 3 | ĐỎ |
| Y2 PUT /settings `man_khach_goi_y` 4 món → 400, không ghi khoá nào; 3 món → 200; trùng mã / không phải danh sách → 400 | 3 | ĐỎ |
| Y3 thông điệp rỗng → `thong_diep: ''`; quá dài → 400 | 4 | ĐỎ |
| V1 nhánh vẽ: dựng `ManDon` bằng esbuild + react-dom/server → có món, tổng, gợi ý, thông điệp; đột biến "luôn trả null" BẮT (K3 BAO-1a) | 1, 3, 4 | ĐỎ (chưa có file) |
| V2 `thanBaoGio` khách lẻ → thân; `canHoiVc` không còn điều kiện khách / voucher (phép tĩnh) | 1 | ĐỎ |
| Q1 QR cảm ơn chỉ khi có mã còn hạn / công tắc QR | 5 | HOÃN (C2) |
| Đ1 công tắc tắt điểm | 4 | HOÃN (C3) |
- Bài cũ sửa theo LUAT §6.8 (hành vi chủ quán duyệt đổi): `thu_QUET2b.js` T13a / T13b (khách lẻ → thân, không còn null); `thu_QUET2.js` T1b — **xem Câu hỏi C4**.
- Bản mẫu: `ban_mau_pos/thu/thu_mankhach.js` thêm ca (chào tên + hạng khi bật, không SĐT / số dư; gợi ý ẩn món hết; thông điệp rỗng không hiện) — số phép tăng.
- Đột biến `viec/MANKHACH-3/dot_bien.py`: BV- gỡ `don` khỏi `trangThai`; BV- `thanBaoGio` lại đòi SĐT; VS- `don` lộ `customer_phone`; VS- gợi ý không lọc món hết;
  VS- `kiemCaiDat` cho 4 món; VS- `chao` không xét công tắc; VS- `ManDon` trả null.

## Đường song song (K4)
- `trangThai` có 3 chỗ trả `ten_khach` (thu phiên, bước thu, chọn voucher) — `chao` chỉ thêm ở `don` + `chon_voucher`, phép kiểm không lộ quét mọi chế độ.
- `baoGio` xoá S ở 2 chỗ (`thanBaoGio` null và máy chủ thấy giỏ nạp) — cả hai giữ.
- `kiemCaiDat` ↔ `CaiDat/ManKhach.jsx` (kiểm phía màn) dùng CÙNG trần 3 món: hằng `TOI_DA_GOI_Y` máy chủ, phép màn trong `manKhachDanhSach.js` ghi rõ khớp.

## Luồng hợp lệ phải KHÔNG bị chặn (K5)
- Khách có voucher chọn / lật trên màn khách (QUET-2) · bước thu tiền mặt / tài khoản (2b) · PIN (2c) · phiên QR · gift card / thẻ hạng (đơn riêng) ·
  quầy không ghép màn khách (không báo gì) · lưu Cài đặt chỉ khoá cũ (không gửi khoá mới) · dữ liệu cũ thiếu khoá mới → không gợi ý, không thông điệp.

## Ngân sách
~800 dòng (dưới ~900 của phiếu).

## Soát kế hoạch (agent phụ chỉ đọc, 23.12) — đã kiểm lại từng điểm trong code
1. **Ngoài Phạm vi:** không, ngoài C4. `routes/settings.js:311-313` đã gọi `kiemCaiDat`, khoá mới không cần sửa settings.js. Sửa bảng Ảnh hưởng: `thu_VOUCHER2.js:1660`,
   `thu_MANKHACH2b.js:290` gửi khách CÓ SĐT → chỉ cần chạy lại, không sửa.
2. **Cách ngắn hơn — NHẬN:** không thêm chế độ `don` / `ManDon.jsx`. `chon_voucher` đã mang món, tổng, dòng giảm (`manKhach.js:245-249`) và
   `ManChonVoucher.jsx` đã vẽ chúng → `trangThai` đổi điều kiện `if (!S || !S.ds.length)` thành `if (!S || S.hien.tong == null)`; `ManChonVoucher` vẽ
   bố cục ngang (món trái · tổng / gợi ý / thông điệp phải) khi `the` rỗng, giữ khối voucher khi có thẻ. Tiết kiệm ~70 dòng. Ca G1 / G2 / G4 đổi kỳ vọng
   `don` → `chon_voucher` với `the: []`; đột biến BV- "gỡ `don`" thành BV- "trả lại điều kiện `!S.ds.length`".
3. **Ca còn thiếu — THÊM:**
   - M6 (mục 6): `manKhach.css` có `@media (prefers-reduced-motion: reduce)` tắt animation / transition, lớp nền giấy dó + mây (phép tĩnh).
   - M7 (mục 7): `CaiDat/ManKhach.jsx` dựng bằng esbuild + react-dom/server: một cột `max-width: 720px`, 5 phần đúng thứ tự + 5 nút nhảy, nút Lưu trong khối dính đáy,
     nút ≥ 44px (min-height). Đột biến: đảo thứ tự phần / bỏ Lưu dính đáy.
   - M3b (mục 3, phía cài đặt): hàm thuần `manKhachDanhSach.js` — lọc món bán được cho bảng chọn (đang bán, topping chỉ khi bán riêng, tìm theo tên không dấu),
     thêm (chặn > 3, chặn trùng) / bỏ / ↑ ↓; V1 kiểm màn khách KHÔNG có `<button>` trong khối gợi ý.
   - M8 (mục 8): `goi_y[].anh` lấy từ menu; dữ liệu cũ thiếu khoá mới → `goi_y: []`, `goi_y_tieu_de` mặc định, `thong_diep: ''` (K5).
   - M2 (mục 2): chữ ô cài đặt "Chào tên + hạng khách thành viên…" (phép dựng màn).
4. **Đường song song bị sót — SỬA kế hoạch:**
   - Vòng hỏi nhịp: chỉ bỏ điều kiện khách / voucher ở `canHoiVc` thì đơn kênh sàn (`BanHangMoi.jsx:204` gửi `gio: kenhId ? [] : gio` → null) và giỏ CHỈ có thẻ hội viên
     (`thanTinhThu` lọc `m.the` → `items` rỗng → máy chủ xoá S, `manKhach.js:341`) làm `hoiChon` trả `chua_co_gio` → `xetHoiNhip` (`tinh.js:346-348`) báo lại giỏ → lại null:
     báo lại mỗi 1,5 s mãi mãi. **Sửa:** MỘT vị từ (K4 BAN-HANG-1) — `thanBaoGio` trả null cả khi `items` rỗng sau lọc; `canHoiVc` = `coManKhach && !kenhId &&
     !!thanBaoGio({ gio, khach, ma, qr }) && !qr && !layDonRieng(gio)` (giữ đuôi N5a của `thu_QUET2b`). Ca mới H1 (phép thuần `thanBaoGio`: giỏ chỉ thẻ → null) + H2
     (phép tĩnh `canHoiVc` có `!kenhId` và gọi `thanBaoGio`).
   - Tổng rỗng: giỏ đang tính dở / `taoDon` hỏng (món tắt, giao chưa phí) thì `S.hien.tong == null` → màn KHÔNG ở giỏ (cùng chốt `laySongThu` `manKhach.js:267`).
     Ca mới G5 (món tắt bán → rảnh, như `thu_MANKHACH2b` C17 / C21 cho bước thu).
   - Không luồng hợp lệ nào bị chặn: `chotVoucher` với khách lẻ (S.chon = [] = vcChon) khớp và khoá (`manKhach.js:400-409`); `nhanVc` nhận `chon: []` vô hại.

## Phiên 3 — sau câu trả lời C2 = a · C3 (số chính xác) · C4 (23.12)
- **Điểm (C3):** A = máy chủ tính thêm nhánh quà theo cách trả quầy gửi trước (đụng orders.js + gói tin quầy — ngoài Phạm vi, ~120 dòng); B = hiện
  `diem_du_kien` (cùng hàm lúc ghi đơn) khi CHẮC đúng, ẩn khi khách / mẹ còn quà chào mừng (chỉ phần quà làm điểm thật khác N) — ~25 dòng. **Chọn B.**
  Chỉ ở giỏ (bản mẫu: lúc thu không có điểm); cảm ơn hiện điểm ĐÃ cộng (tổng dòng earn của đơn). Công tắc `man_khach_hien_diem` (thiếu = bật).
  Ca: C6 (màn = điểm thật = cảm ơn), C7 (đợt ×2 → 8), C8 (0 → không dòng), C9 (công tắc), C10 / C14 (quà ví mình / ví mẹ → ẩn), C12 (trả bằng quà → cảm ơn 2),
  C13 (quà hết hạn → hiện), C15; đột biến "làm tròn" (VS-DIEM-LAM-TRON) và "không trừ quà" (VS-DIEM-KHONG-TRU-QUA) đều BẮT.
- **Cảm ơn khách lẻ (C2 a):** dùng lại `dungMaNhanDiem` (hoaDon.js — cùng mã in trên bill). Còn tiền thừa → chỉ câu tiền thừa, KHÔNG mã; không tiền thừa và bill
  có ô mã (điểm > 0 hoặc ưu đãi) → `nhan_diem { ma, het_han_chu, url? }`, url = `<địa chỉ App>/?ma=<mã>` khi có địa chỉ và công tắc `man_khach_qr_cam_on` bật.
  QR vẽ bằng `qrThuongHieuSvg` (cùng phần vẽ TheQr). Ca C16–C20, D6–D9.
- **Bài cũ:** QUET2 T1b + QUET2b T13a / T13b theo §6.8 (đỏ trên gốc). MANKHACH-1 B7 (màn thu không chữ "diem") giữ nguyên — vì thế điểm không ra ở màn thu.
