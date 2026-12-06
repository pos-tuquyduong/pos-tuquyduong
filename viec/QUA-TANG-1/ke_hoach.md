# QUA-TANG-1 — kế hoạch (chờ duyệt)

Đọc trong lượt này (K1): `server/routes/goi-nap.js:1-93` · `server/routes/orders.js:245-300, 575-605, 900-925, 1000-1040, 1140-1175` (+ grep
`goi_nap_id` 254/268/284/291/587/910/1155/1357/1397/1496, `laDonNap` 1728/1902) · `server/utils/viKhach.js:1-83` · `server/utils/lichSuVi.js:1-48` ·
`server/utils/quaChaoMung.js:1-50` · `server/routes/wallets.js:1-200, 296-297, 386` · `server/utils/doiSoat.js:1-60, 120-210` ·
`server/utils/diemThat.js:1-70` · `server/utils/donApp.js` (grep nạp: 42, 64, 74, 129-153, 231-272, 345-370, 512, 555) ·
`server/utils/giuCho.js:18-30, 73, 99` · `server/routes/thanh-toan.js:66-72, 242` · `server/routes/kh/index.js:80-125` + danh sách route ·
`server/routes/kh/loi.js:1-30` · `server/routes/backup.js:185-200` · `server/utils/gioiHanDangNhap.js:1-40` · `cong_cu/gia_lap/bat_bien.js:20-30, 140-175, 380, 410-423` ·
`server/nang_cap/chay.js:1-60` (056 còn trống: thư mục có 050, 059 — không có 051–058) · `client/src/pages/BanHang/BanHangMoi.jsx` (grep nạp) ·
`HOP_DONG_API_KH.md` (PHIEN_BAN 32, dòng 36/45/48/188-206).

## 0. Ý chính — một câu
Gift card = **đơn riêng đi đúng `taoDon`** (khuôn gói nạp) có thêm trường thân `gift_card: { menh_gia_id, so_luong }`; dòng hàng mang
`product_id = ID_GIFT_TU − mã mệnh giá` với **`ID_GIFT_TU = −3000000` nằm TRONG dải nạp (≤ −2000000)** → mọi khoá sẵn có của đơn nạp tự áp
(không huỷ / xoá / hoàn / sự cố, không tính doanh thu, không hiện nút huỷ ở Lịch sử đơn) mà không phải viết lại. Mã thẻ sinh **trong cùng giao dịch**
tạo đơn. Nhập mã = MỘT câu `UPDATE … WHERE chưa nhập AND chưa huỷ AND còn hạn` kiểm `changes` + `ghiVi` loại `gift_card` cùng giao dịch.

## 1. Phương án từng phần

### P1. Nhận diện đơn gift card
- **A (chọn)** — dải `product_id` con của dải nạp (`≤ −3000000`). Thừa hưởng 9 chỗ dùng `sqlDonNap` / `laDonNap` / `ID_NAP_TU` (orders.js 134/1728/1902,
  refunds.js 122, damages.js 183, reports.js 43/139/153/186/275, Orders.jsx 25, bat_bien.js 146 — điểm đơn nạp = 0) **không sửa dòng nào**.
  Phải tách ra ở 3 chỗ hiểu "dải nạp = nạp tiền": `donApp.js laDongNap` (42 — dòng gift bị gọi là "nap"), `doiSoat.js soSach trong_do_nap` (191),
  `bat_bien.js:380` (dải thẻ — không ảnh hưởng vì `> NAP_TU`). ~8 dòng.
- B — vị từ riêng `sqlDonGift` và thêm vào 9 chỗ kia: ~25 dòng, 4 file NGOÀI Phạm vi (refunds.js, damages.js, reports.js, Orders.jsx đã trong). Loại.
- Rủi ro A: lời báo chặn huỷ / xoá đơn gift sẽ là câu của đơn nạp ("Đơn nạp tiền không huỷ …"). Đề xuất đổi chữ `LOI_NAP_KHONG_HOAN` thành
  "Đơn nạp tiền / gift card …" (1 dòng viKhach.js, cùng `code`) — không đổi `code` nên không cần sửa bài thử cũ nào dò `code`.

### P2. Bán (quầy + App) — `orders.js taoDon`
- **A (chọn)** — nhánh `gift_card` đặt cạnh nhánh `goi_nap_id`: (1) cổng đầu hàm: đơn riêng (không món / gói / thẻ / nạp / giao / nợ / phí ship),
  không mã / voucher (trừ bước tính thử — cùng luật nạp), không trả bằng tài khoản → mở rộng `loiTienThat` + `donKhongDungQua` (viKhach.js) thêm
  `gift_card` — cả `giuCho.taoPhien` lẫn `taoDon` tự áp (cùng vị từ, K4); (2) tra mệnh giá đang bật, `so_luong` nguyên 1..`SO_THE_TOI_DA` (hằng số
  10, đặt ở giftCard.js), MỘT dòng hàng quantity = so_luong; (3) kiểm trần khuyến mãi TRƯỚC giao dịch (để tính thử / báo giá App báo sớm) và
  **lặp lại trong giao dịch** (chặn hai đơn cùng lúc — beginTransaction là khoá ghi độc quyền); (4) trong giao dịch, sau trừ kho:
  `giftCard.taoThe(tx, …)` chèn N dòng `pos_gift_card`; (5) `coDiem` và phát mã bill: thêm `&& !giftCard` (1357, 1026); (6) trả về
  `gift_card: [{ ma, vao_tk, het_han_nhap }]` trong kết quả để quầy hiện / in.
  ~45 dòng orders.js + `TRUONG_TINH_THU` thêm `gift_card`.
- B — route riêng `POST /gift-card/ban` tự ghi đơn: viết đường tắt — **phiếu Cấm**. Loại.
- App: `donApp.js` thêm dòng `{ loai: 'gift', ma_menh_gia, so_luong? }` theo đúng khuôn dòng nạp (danh sách trắng trường, băm giỏ, ghép báo giá,
  tên dòng, `thanDon` → `gift_card`) ~25 dòng. `giuCho.js TRUONG_DON` thêm `'gift_card'` (1 dòng — **NGOÀI Phạm vi, xem Câu hỏi Q1**);
  `thanh-toan.js chiTheNap` thêm `|| d.gift_card` (1 dòng — tiền QR về muộn của đơn App chỉ-gift thì máy tự chốt đơn như đơn chỉ-nạp; **NGOÀI
  Phạm vi, Q1**).

### P3. Bảng (bước `056_gift_card.js`, chỉ THÊM)
- `pos_gift_card_menh_gia (id, ten, khach_tra, vao_tk, is_active, thu_tu, created_at, updated_at, updated_by)` — khuôn `pos_goi_nap`.
- `pos_gift_card_cai_dat (id = 1, km_toi_da_thang, han_thang, updated_at, updated_by)` — **bảng riêng thay vì pos_settings** (A): PUT /settings
  chung và khôi phục file sao lưu bảng Cài đặt KHÔNG vượt được PIN chủ quán (B — khoá `gift_card_*` trong pos_settings phải chặn thêm ở settings.js
  + backup.js pos_settings: 2 lỗ, nhiều dòng hơn). Không có dòng → mặc định `han_thang = 12`, `km_toi_da_thang = 0`? — xem **Q3**.
- `pos_gift_card (id, ma UNIQUE, menh_gia_id, ten, khach_tra, vao_tk, khuyen_mai 0/1, order_id, mua_sdt NULL = khách lẻ, mua_luc, het_han_nhap,
  nhap_sdt, nhap_luc, nhap_boi, huy_luc, huy_boi, huy_ly_do)` + chỉ mục `(mua_sdt, mua_luc)`, `(order_id)`. Chụp `khach_tra / vao_tk / ten` lúc bán
  (sửa mệnh giá sau không đổi thẻ đã bán). Trạng thái SUY RA, không lưu: `da_huy` (huy_luc) > `da_nhap` (nhap_luc) > `het_han` (het_han_nhap ≤ bây
  giờ VN) > `chua_nhap` — MỘT hàm `trangThai(the, luc)` + MỘT mẩu SQL cùng nghĩa cho Đối soát.
- backup.js: 3 bảng vào `BACKUP_TABLES` (xuất được) + `BANG_KHONG_KHOI_PHUC` (sổ tiền / chỉ chủ quán + PIN sửa) ~6 dòng.

### P4. Cài đặt (A1) — `server/routes/gift-card.js` (route mới, mount `/api/pos/gift-card` ở index.js)
- **A (chọn)** — chép khuôn goi-nap.js: `GET /menh-gia` (đang bật — quầy), `GET /menh-gia/tat-ca` (manage_products), `POST/PUT /menh-gia[/:id]`
  (owner + PIN, gọi PIN SAU kiểm dữ liệu), `GET/PUT /cai-dat` (PUT: owner + PIN). Không xoá cứng. `kiemMenhGia` = cùng luật `kiemGoi`
  (vao_tk ≥ khach_tra > 0). ~70 dòng. Dùng lại `kiemPinChuQuan`, `loiGhi`.
- B — gộp vào goi-nap.js (thêm tham số bảng): đụng file ngoài Phạm vi + phiếu Cấm "không đổi gói nạp". Loại.

### P5. Nhập mã (C1) + huỷ (C3) + xem — `server/utils/giftCard.js` (quy tắc) + route
- `chuanMa(s)` (bỏ khoảng / gạch, chữ hoa), `sinhMa()` 12 ký tự từ bảng 31 ký tự `ABCDEFGHJKMNPQRSTUVWXYZ23456789` (bỏ 0 O 1 I L) bằng
  `crypto.randomInt` → 31¹² ≈ 7,9·10¹⁷; đụng UNIQUE thì sinh lại (tối đa 5 lần, `laTrungKhoa`). Hiện dạng `XXXX-XXXX-XXXX`.
- `nhapMa(tx, { ma, sdt, nguoi, luc })`: đọc thẻ (→ 404 `GIFT_KHONG_CO` / 400 `GIFT_HET_HAN` / 409 `GIFT_DA_NHAP` / 409 `GIFT_DA_HUY` — mã thứ tư
  phiếu chưa đặt tên: xem **Q5**), rồi `UPDATE pos_gift_card SET nhap_sdt, nhap_luc, nhap_boi WHERE id = ? AND nhap_luc IS NULL AND huy_luc IS NULL
  AND het_han_nhap > ?` → `changes !== 1` ⇒ 409 `GIFT_DA_NHAP` (người kia vừa nhập) → `ghiVi(tx, { loai: 'gift_card', soTien: vao_tk, thuong: vao_tk −
  khach_tra, cachTra: 'gift_card', orderId: null, ghiChu: 'Gift card <4 ký tự cuối>' })` — **không cộng total_topup** (bất biến I18: total_topup =
  nạp + điều chỉnh dương; người nhận không nạp). Ngăn thưởng: xem **Q2**.
- Giới hạn thử: dùng lại `giuLuot / dangNhapDung` (gioiHanDangNhap.js — 5 lần / cặp, 20 / "IP", 15 phút, trong bộ nhớ) với khoá `gift#<ip thật>`
  + SĐT (App: SĐT token, IP qua `ipKhach.js`) và `giftq#<id nhân viên>` + SĐT khách (quầy). Chỉ lần SAI (404) tốn lượt; nhập đúng trả lượt.
- `huyThe(tx, { id, ly_do, nguoi, luc })`: owner + PIN + lý do (1–200 ký tự); `UPDATE … SET huy_* WHERE id = ? AND nhap_luc IS NULL AND huy_luc IS NULL`
  kiểm changes → đã nhập 409 `GIFT_DA_NHAP`, đã huỷ 409 `GIFT_DA_HUY`. KHÔNG đụng ví, không đụng đơn (đơn vẫn completed — tiền hoàn tay).
- Đọc: `theCuaKhach(sdt)` (mua_sdt = sdt — App "Quà đã mua" + quầy hồ sơ khách), `MenhGiaBat()`.
- Route quầy (gift-card.js): `POST /nhap { ma, phone }` (quyền `topup_balance` — cùng quyền nạp tay, vì cộng tiền vào ví), `GET /khach/:phone`,
  `POST /:id/huy { pin, ly_do }`. ~45 dòng.
- Route App: file mới `server/routes/kh/giftCard.js` (giữ kh/index.js < 500 dòng, đang 443), gắn 3 dòng ở index.js: `GET /gift-card` (TRƯỚC
  xacThucKhach), `GET /gift-card/da-mua`, `POST /gift-card/nhap` (SAU). Mã lỗi mới vào `kh/loi.js`. `khach` lấy từ token, KHÔNG từ thân / tham số.
- `wallets.js LOAI_TINH_VAO_VI` + `bat_bien.js LOAI_TINH_VAO_VI` thêm `'gift_card'` (sổ khớp số dư, I17); `lichSuVi.js phanLoai` thêm
  `gift_card → { loai: 'gift_card', ghi_chu: 'Nhập gift card' }`. Màn ví quầy (ViKhach.jsx) hiện tên loại mới.

### P6. Điểm khi tiêu (C2)
- **Không viết code**: tiền gift card vào ví với `qua = 0` → `tienTraDon` (diemThat.js:10-15) đã tính điểm cho phần trả bằng tài khoản (cả ngăn nạp lẫn
  thưởng), chỉ trừ phần quà chào mừng. Chỉ có ca thử (E1-9). **Phát hiện:** phiếu C2 viết "thứ tự trừ ví: quà → thưởng → tiền nạp" — code thật
  (wallets.js ghiVi ~123-127) trừ quà TRƯỚC rồi chia nạp / thưởng **theo tỷ lệ**, không trừ thưởng trước. Kế hoạch giữ nguyên code (phiếu "KHÔNG đổi
  thứ tự trừ ví đang có").

### P7. Đối soát (D1) — `giftCard.soLieu(tu, den)` gọi từ `doiSoat.js tongHop`
- MỘT hàm, 1 câu SQL gộp `SUM(CASE …)` trên `pos_gift_card`: **Bán** (số thẻ + Σ khach_tra, theo `mua_luc` trong kỳ — tiền thật), **Đã nhập** (Σ vao_tk,
  `nhap_luc` trong kỳ), **Chưa nhập** (tại cuối kỳ: mua ≤ den, chưa nhập / chưa huỷ tới den, hạn > mốc — Σ vao_tk và Σ khach_tra), **Hết hạn không nhập**
  (hạn rơi vào kỳ, chưa nhập, chưa huỷ — Σ vao_tk), **Huỷ** (`huy_luc` trong kỳ — Σ khach_tra = tiền phải hoàn tay). ~30 dòng + 10 dòng gắn vào
  `tongHop` / `soSach` (tách `trong_do_nap` khỏi tiền bán gift: `trong_do_gift`). Màn `DoiSoat.jsx` thêm khối 5 dòng.
- Quy tắc đối soát (LUAT §5): Bán = Σ tiền mặt + CK các đơn gift trong kỳ (so được với két); Chưa nhập(đầu) + Bán(vao_tk) − Đã nhập − Hết hạn − Huỷ(vao_tk)
  = Chưa nhập(cuối) — ca E1-11 khoá phương trình này bằng số tính tay.

### P8. Hợp đồng /api/kh (D2) — `HOP_DONG_API_KH.md` PHIEN_BAN 33 (tạm) + 3 dòng bảng cửa + dòng `{ loai: "gift" … }` của `/gio/bao-gia` + "Ghi chú v33"
  + nhật ký; `GET /vi` loai `gift_card`. `cong_cu/thu_HOPDONG_KH.js` phải xanh.

## 2. Ngân sách
| Phần | Dòng code (ước) |
|---|---|
| 056 bước bảng | 35 |
| giftCard.js (sinh mã, trạng thái, nhập, huỷ, đọc, đối soát, trần KM) | 150 |
| gift-card.js route quầy + cài đặt | 110 |
| kh/giftCard.js + index.js + loi.js | 45 |
| orders.js | 45 |
| donApp.js | 25 |
| viKhach / wallets / lichSuVi / doiSoat / backup / index.js / giuCho / thanh-toan | 30 |
| **Máy chủ** | **~440** |
| client: CaiDat/GiftCard.jsx (khuôn GoiNap.jsx 98 dòng) + gắn Settings | 120 |
| client: tab Bán (tách `BanHang/TabGift.jsx` — BanHangMoi.jsx đã 532 dòng) + tinh.js | 60 |
| client: phiếu in gift + màn kết thúc hiện mã | 60 |
| client: hồ sơ khách "Quà đã mua" + ô nhập mã | 70 |
| client: Đối soát + ví + api.js | 30 |
| **Giao diện** | **~340** |
| Bài thử `thu_QUATANG1.js` | ~450 |

**Vượt ngân sách** (~780 dòng code / 450): phiếu gồm cả 4 màn quầy + 3 cửa App + Đối soát. Không tìm được cách ngắn hơn mà vẫn đủ A1–D2 — xem
**Q6** (đề xuất: giữ một phiếu, chấp nhận ~780; hoặc tách giao diện quầy sang QUA-TANG-2).

## 3. Màn mới (để chat dựng mẫu HTML)

### M1. Cài đặt › Gift card (chủ quán)
- Tiêu đề "Gift card". Dòng chữ nhỏ: "Khách trả X → người nhận được Y vào tài khoản. Y > X là thẻ khuyến mãi."
- Khối **Luật chung**: ô số "Tối đa thẻ khuyến mãi / khách / tháng" (0 = không bán thẻ khuyến mãi), ô số "Hạn nhận mã (tháng)" mặc định 12.
  Nút "Lưu" → hộp PIN chủ quán.
- Bảng **Mệnh giá**: cột Tên · Khách trả · Vào tài khoản · Loại (nhãn "Khuyến mãi" khi Y > X) · Bật/Tắt · Thứ tự · nút "Sửa".
  Nút "+ Thêm mệnh giá" mở hàng nhập (Tên, Khách trả, Vào tài khoản, Thứ tự) → "Lưu" → PIN. Không có nút Xoá (chỉ Tắt).
- Nhân viên không phải chủ quán: thấy bảng, mọi ô khoá, dòng chữ "Chỉ chủ quán sửa".

### M2. Bán hàng › tab "Gift card" (cạnh tab "Nạp tiền"; chỉ hiện khi có mệnh giá bật)
- Lưới nút như tab Nạp: mỗi nút "🎁 <Tên>" · "Trả 95.000đ" · "Nhận 100.000đ" (+ nhãn "KM" nếu khuyến mãi).
- Chạm nút → giỏ thành MỘT dòng "🎁 Gift card 100.000đ" với nút − / + số lượng (1–10). Giỏ đang có món → báo "Giỏ đang có món — thu xong hoặc xoá
  giỏ rồi bán gift card" (khuôn nạp). Không cần chọn khách; có khách thì dòng chữ "Mã sẽ vào 'Quà đã mua' của <tên>".
- Khối thu: chỉ "Tiền mặt" / "QR chuyển khoản" — ẩn ô mã giảm, voucher, giao hàng, trừ tài khoản (như giỏ nạp).
- Sau khi thu (màn Kết thúc): danh sách mã `XXXX-XXXX-XXXX` · "Nhận 100.000đ" · "Hạn nhập: 04/12/2027", nút "In phiếu gift card" (mẫu: **Q4**).
  Khách lẻ → nút In bật sẵn và dòng đỏ "Khách lẻ: phải in phiếu — mã chỉ có trên tờ này" (vẫn xem lại được ở Đối soát? — không: xem Q4).

### M3. Hồ sơ khách (quầy) › "Gift card"
- Ô "Nhập mã gift card" (gõ hoặc quét QR) + nút "Nhập" → thành công: "Đã cộng 100.000đ vào tài khoản" (số dư mới); lỗi: đúng câu máy chủ
  (Sai mã / Đã nhập / Hết hạn / Đã huỷ / Thử quá nhiều lần).
- Danh sách "Quà đã mua": mã (đầy đủ khi chưa nhập, che giữa khi đã nhập / hết hạn / huỷ), mệnh giá, ngày mua, trạng thái (chip màu), hạn nhập,
  nút "In phiếu" (chỉ thẻ chưa nhập), nút "Huỷ mã" (chỉ chủ quán, thẻ chưa nhập) → hộp: ô lý do + PIN, chữ "Tiền KHÔNG tự hoàn — hoàn tay cho
  khách và ghi Đối soát".

### M4. Đối soát › khối "Gift card"
- 5 dòng: Bán gift card (n thẻ · tiền thu) · Đã nhập (tiền vào ví) · Chưa nhập — quán còn nợ (n thẻ · Σ vào tài khoản) · Hết hạn không nhập · Đã huỷ
  (tiền phải hoàn tay). Một dòng chữ nhỏ dưới: phương trình đối chiếu.

### M5. Phiếu in gift card (khổ 80 mm) — nội dung đề xuất, chờ Q4
- Tên quán · "GIFT CARD" · "Trị giá 100.000đ vào tài khoản" · mã chữ to `XXXX-XXXX-XXXX` · QR (nội dung = mã) · "Nhập mã trong App Tứ Quý Đường
  hoặc đưa mã cho quầy" · "Hạn nhập: dd/mm/yyyy" · "Mã dùng một lần — giữ kín như tiền mặt".

## 4. Ca thử `cong_cu/thu_QUATANG1.js` — ánh xạ 1-1 nghiệm thu (chạy trên kho thử, đường HTTP thật như thu_NAP1.js)
| Mục | Ca |
|---|---|
| A1 | C1 nhân viên (không owner) POST/PUT mệnh giá / cài đặt → 403 CHI_CHU_QUAN · C2 owner sai PIN → 4xx, không ghi · C3 vao_tk < khach_tra → 400 · C4 owner + PIN thêm 95k→100k → GET quầy thấy, tắt → quầy không thấy, đơn cũ vẫn đọc · C5 không có route xoá (DELETE → 404) · C6 mặc định hạn 12 tháng (không dòng cài đặt, KHÔNG truyền — K3 giá trị mặc định) |
| B1 | C7 quầy bán 2 thẻ tiền mặt cho khách có SĐT → đơn total = 2×khach_tra, cash đúng, 2 mã thuộc mua_sdt · C8 khách lẻ → mua_sdt NULL, trả mã trong kết quả · C9 trả bằng tài khoản / payment_method balance / balance_amount > 0 → 400 (một ca mỗi vế) · C10 có discount_code / vouchers → 400 · C11 điểm của đơn mua = 0, không mã bill · C12 gộp món / nạp → 400 · C13 giá client gửi lệch (unit_price) bị bỏ qua — server tra giá |
| B2 | C14 App `/gio/bao-gia` dòng `{ loai: "gift" }` → tong đúng; `/don` + chốt phiên (giả lập tiền về) → mã vào `GET /gift-card/da-mua` của người mua · C15 trường lạ trong dòng gift → YEU_CAU_KHONG_HOP_LE |
| B3 | C16 mã 12 ký tự, chỉ bảng 31 ký tự, 200 mã không trùng · C17 trần KM N=2: đã 1 + mua 1 (= ngay dưới) qua; đã 2 + mua 1 (bằng→vượt) 400 `GIFT_VUOT_TRAN_KM`; mua 2 khi đã 1 (ngay trên) 400; thẻ không KM không tính; tháng trước không tính · C18 hai đơn KM cùng lúc khi còn 1 suất → đúng một đơn thành công |
| C1 | C19 App nhập → ví + vao_tk, sổ ví loại gift_card, `{ success, vao_tk, so_du_vi }` · C20 quầy nhập ở hồ sơ khách → cùng kết quả · C21 hai người cùng nhập một mã (Promise.all) → đúng 1 thành công, 1 × 409 GIFT_DA_NHAP, ví chỉ cộng một lần · C22 hết hạn (đúng mốc = hết) → 400 GIFT_HET_HAN; ngay trước mốc → nhập được · C23 sai mã → 404 GIFT_KHONG_CO; 5 lần sai → 429 QUA_NHIEU_LAN; mã đúng ở lần 5 vẫn qua (giữ lượt TRƯỚC khi so) · C24 mã gõ thường / có gạch / khoảng trắng vẫn nhận |
| C2 | C25 khách nhập 100k rồi mua đơn 50k trả bằng tài khoản → điểm = điểm của 50k tiền mặt (so số tính tay) |
| C3 | C26 owner + PIN + lý do huỷ thẻ chưa nhập → trạng thái da_huy, ví KHÔNG đổi, đơn vẫn completed · C27 huỷ thẻ đã nhập → 409 · C28 nhập thẻ đã huỷ → 409 GIFT_DA_HUY · C29 nhân viên huỷ → 403 · C30 huỷ / xoá / hoàn / sự cố ĐƠN mua gift → 400 NAP_KHONG_HOAN (thừa hưởng dải nạp — khoá bằng ca, không tin) |
| D1 | C31 kịch bản: bán 3 (1 KM) · nhập 1 · huỷ 1 · 1 quá hạn (đổi giờ thử) → 5 số Đối soát = số tính tay + phương trình đầu/cuối kỳ khớp · C32 `soSach.trong_do_nap` không gồm tiền gift (tách `trong_do_gift`) |
| D2 | C33 `GET /gift-card` không token → menh_gia[] đúng 4 trường · C34 `da-mua` mã đầy đủ khi chưa nhập, che giữa khi đã nhập / hết hạn / huỷ · C35 **khách A gửi `?sdt=`/thân `phone` của B → vẫn chỉ thấy thẻ của A** (không có cửa theo id thẻ nên không có 403 thật — xem Q7) · C36 `GET /vi` có dòng `loai: "gift_card"` · thu_HOPDONG_KH.js xanh |
| E1 | toàn bộ trên; đột biến ở 5. |
| K5 — luồng phải KHÔNG bị chặn | C37 đơn nạp (goi_nap_id) vẫn bán / chặn như cũ (thu_NAP1.js xanh) · C38 đơn món thường trả tài khoản vẫn qua · C39 App đặt đơn món + thẻ hạng vẫn qua (thu_KHMUA*, thu_KHNAP1 xanh) · C40 người nhận nhập mã do người KHÁC mua (bản chất quà tặng) → qua · C41 khách lẻ mua thẻ KHÔNG KM → qua |

Đường song song phải canh (K4): `loiTienThat` + `donKhongDungQua` (giuCho.taoPhien VÀ taoDon) · `coDiem` VÀ phát mã bill · trần KM trước giao
dịch VÀ trong giao dịch · donApp: `laDongNap` ở 261/263/512/555 · `LOAI_TINH_VAO_VI` hai bản (wallets.js, bat_bien.js) · hai đường nhập mã (App, quầy)
cùng MỘT hàm `nhapMa` · hai đường đọc mệnh giá (quầy, App) cùng MỘT câu.

## 5. Đột biến dự kiến (`viec/QUA-TANG-1/dot_bien.py`)
VS-dieu-kien-nhap (bỏ `AND nhap_luc IS NULL` khỏi UPDATE → C21 đỏ) · BV-changes-nhap (bỏ kiểm changes) · VS-het-han-be (`>` → `>=` ở mốc hạn → C22) ·
VS-tran-km (`<=` → `<` / bỏ kiểm trong giao dịch → C17/C18) · BV-tien-that-gift (bỏ `gift_card` khỏi loiTienThat → C9) · BV-ma-giam-gift (C10) ·
BV-diem-gift (bỏ `&& !giftCard` ở coDiem → C11) · VS-dai-gift (ID_GIFT_TU ngoài dải nạp → C30) · BV-huy-da-nhap (C27) · VS-che-ma (C34) ·
VS-sdt-than (lấy sdt từ thân → C35) · VS-doi-soat-chua-nhap (C31) · BV-gioi-han-thu (C23) · BV-loai-vi (bỏ gift_card khỏi LOAI_TINH_VAO_VI → bất biến đỏ).
Mỗi đột biến có đối chứng (bản chưa đột biến xanh).

## 6. Câu hỏi cho chủ quán (chép sang trang_thai.md ## Câu hỏi)
- **Q1 — Phạm vi:** thêm `server/utils/giuCho.js` (1 dòng: cho trường `gift_card` đi qua phiên thanh toán — thiếu thì bán gift trả QR ở quầy và
  mọi đơn gift App HỎNG) và `server/routes/thanh-toan.js` (1 dòng: tiền QR về muộn của đơn App chỉ-gift thì máy tự chốt đơn như đơn chỉ-nạp;
  thiếu thì tiền vào tài khoản người mua, không ra thẻ). **Đề xuất: thêm cả hai.**
- **Q2 — Tiền:** thẻ khuyến mãi (trả 95k → nhận 100k): khi nhập, 5k chênh vào ngăn **thưởng nạp** (như gói nạp — Báo cáo "doanh thu thật" trừ đúng
  5k khi tiêu) hay toàn bộ 100k là **tiền nạp** (phiếu C2 viết "tính như tiền nạp" — doanh thu thật sẽ cao hơn tiền thu 5k)? Cả hai đều có điểm khi tiêu.
  **Đề xuất: chia như gói nạp (5k vào thưởng).**
- **Q3 — Trần khuyến mãi:** (a) khách lẻ (không SĐT) mua thẻ khuyến mãi được không? Không có SĐT thì không đếm được trần → **đề xuất: thẻ KM bắt
  buộc chọn khách; thẻ thường khách lẻ mua được.** (b) "tháng" = tháng lịch giờ VN (1–hết tháng), đếm theo NGƯỜI MUA, thẻ đã huỷ KHÔNG tính —
  **đề xuất vậy.** (c) mặc định khi chưa cài: 0 = không bán thẻ KM — **đề xuất vậy** (an toàn: chưa cài thì không ai mua được thẻ "trả ít vào nhiều").
- **Q4 — In (phiếu ghi "Dừng hỏi khi … in phiếu mẫu nào"):** phiếu gift card in qua **hộp in của trình duyệt** (khổ 80 mm, mẫu M5 — không đụng trạm in;
  nhưng không có "lệnh in không bao giờ mất" của trạm) hay qua **trạm in** như bill (phải sửa `server/utils/hangDoiIn.js` + `routes/in.js` — ngoài
  Phạm vi, thêm ~60 dòng)? Và in lại được không (mã khách lẻ mất phiếu thì không ai biết mã)? **Đề xuất: hộp in trình duyệt; in lại được ở Hồ sơ khách
  (khách có tài khoản) và ở Lịch sử đơn của đơn gift khi CHƯA nhập (cho khách lẻ), tờ in lại có "IN LẠI · LẦN n".** — chờ chủ quán chọn.
- **Q5 — Mã lỗi thứ tư:** nhập thẻ ĐÃ HUỶ trả gì? **Đề xuất 409 `GIFT_DA_HUY` "Mã này đã bị huỷ".**
- **Q6 — Ngân sách:** ước ~780 dòng code (phiếu ~450). **Đề xuất: giữ một phiếu.** (Hoặc tách màn quầy M1–M4 sang QUA-TANG-2.)
- **Q7 — Ca 403 của phiếu E1:** D2 không có cửa đọc theo mã thẻ (danh sách lấy SĐT từ token) nên "A xem mã của B" không có đường để trả 403.
  **Đề xuất: ca thay = A gửi SĐT của B trong tham số / thân → vẫn chỉ thấy thẻ của A** (C35). Nếu chủ quán muốn có cửa `GET /gift-card/da-mua/:id`
  thì thêm ca 403 thật.
- **Q8 — Đơn mua gift card:** không huỷ / xoá / hoàn / báo sự cố được (giống đơn nạp — muốn trả lại thì huỷ MÃ ở C3 + hoàn tay). **Đề xuất vậy** (phiếu
  ghi đây là chỗ "Dừng hỏi khi … gift card trả lại khi huỷ đơn mua").

## 7. Ngoài kế hoạch (Phát hiện)
- Phiếu C2 "thứ tự trừ ví: quà → thưởng → tiền nạp" lệch code (quà trước, nạp / thưởng theo tỷ lệ) — không sửa.
- Phạm vi có `server/routes/settings.js`, `server/utils/donThu.js` — kế hoạch không cần đụng (bảng cài đặt riêng).

## 8. Bổ sung sau soát kế hoạch (agent chỉ đọc, 04.12)
Soát 4 câu: (1) không có file ngoài Phạm vi ngoài hai file đã hỏi ở Q1; (2) không có cách ngắn hơn đáng kể; (3)(4) các chỗ hở dưới đây — đã nhận vào kế hoạch.

**Rút gọn:**
- Trạng thái thẻ: MỘT biểu thức SQL `CASE` (`sqlTrangThai(luc)`) dùng cho cả `theCuaKhach` lẫn `soLieu` — bỏ bản JS `trangThai` (không thể lệch nhau).
- Tab bán quầy: tham số hoá lưới nút Nạp sẵn có trong `BanHangMoi.jsx` thay vì chép sang `TabGift.jsx` nếu đo ra ít dòng hơn (quyết lúc code, ghi lý do).

**Đường song song thêm vào (K4):**
- `orders.js:291` cổng "đơn phải có ít nhất 1 sản phẩm" thêm `&& !gift_card` (ghi rõ, không ngầm).
- `doiSoat.js:209` `giu_ho.tien_nap` — tiền gift đã nhập (phần không thưởng) sẽ nằm trong "Tiền nạp" của mục Giữ hộ: tách `giu_ho.gift_card`
  (Σ amount − thuong của dòng `gift_card`) và nhãn ở `SoSach.jsx`; `tong_ban` (doiSoat.js:194) đúng ý (gift không là doanh thu) — chỉ sửa nhãn "không gồm nạp / gift card".
- `donApp.js:555` `co_nap` — đơn App chỉ-gift hiện ở màn pha quầy không nhãn: thêm `co_gift` theo cùng khuôn (hoặc gộp nhãn) — **chú ý: `co_nap` nằm trong
  dữ liệu trả quầy, không phải /api/kh** (kiểm lại lúc code).
- `client/src/pages/BanHang/tinh.js:82` `giaHangMon` (dòng gift phải KHÔNG nhận giảm hạng khi tính thử — máy chủ vẫn tự tra giá), `:155 layGoiNap`,
  `:159` câu chặn đơn riêng, `:197` dựng thân `gift_card`; `BanHangMoi.jsx:33/224` hằng `ID_GIFT_TU` riêng phía máy khách.
- `cong_cu/gia_lap/kich_ban.js:386` — bản chép thứ ba của `LOAI_TINH_VAO_VI`: thêm `gift_card` (trong Phạm vi `cong_cu/gia_lap/**`). `kich_ban.js:20 TRUONG_DON`
  không đổi (giả lập chưa bán gift — ghi CHƯA KIỂM).
- `damages.js:18 LOI_DON_NAP` — đơn gift báo sự cố nhận câu "Đơn nạp tiền…" (vẫn chặn đúng, chỉ chữ lệch). damages.js NGOÀI Phạm vi → **Phát hiện**, không sửa.

**Ca thử thêm (mục 4):**
- A1 · C6b: owner + PIN đổi `han_thang` 12 → 6 → thẻ bán SAU có `het_han_nhap` = mua + 6 tháng; thẻ bán trước giữ hạn cũ.
- B1 · C7b: quầy bán gift trả **QR** (đi `giuCho.taoPhien` → chốt phiên) → đơn + mã đúng (ĐỎ cho tới khi Q1 được duyệt và `TRUONG_DON` có `gift_card`).
- B2 · C14b: đơn App chỉ-gift, tiền QR về **muộn** (phiên hết hạn) → máy tự chốt đơn, ra mã (thanh-toan.js `chiTheNap`, Q1) — + đột biến `BV-chiTheNap-gift`.
- C1 · C23b: giới hạn theo IP — 20 lần sai rải 20 SĐT cùng IP → lần 21 là 429; C23c: quầy (`giftq#<id nhân viên>`) 5 lần sai → 429, nhân viên khác vẫn nhập được.
- E1: ca 403 đúng chữ phiếu phụ thuộc Q7.
- D1 "một hàm chung": kiểm tĩnh — `doiSoat.js` gọi `giftCard.soLieu`, không có câu SQL nào khác trên `pos_gift_card` ngoài `giftCard.js` (grep trong bài thử).
- Đột biến thêm: `BV-chiTheNap-gift`, `BV-giu-ho-gift` (tiền gift lẫn vào tiền nạp ở Giữ hộ), `VS-han-thang` (bỏ qua cài đặt, luôn 12).
