# COMBO-1 — kế hoạch (CHỜ DUYỆT)

**Lời thường trước:** combo sẽ là một kiểu chương trình mới trong Cài đặt › Chương trình: chủ quán đặt giá combo, các ô (mỗi ô một món mặc định và các món
được đổi kèm tiền chênh), món mua kèm. Ở quầy và trên App, combo hiện như **một dòng** trong giỏ, trên bill và tem. Phía sau, máy chủ **tự chia tiền combo vào
từng món bên trong**. Nhờ vậy trừ kho, điểm, hoàn tiền và đền món đều chạy qua đường cũ, không cần viết đường riêng. Mọi con số do máy chủ tính. Màn hình chỉ gửi
"combo nào, ô nào chọn món gì, cỡ gì, topping gì".
**Bạn cần làm:** đọc mục 1 (chia việc làm 3 phiếu) và mục 4 (17 câu, mỗi câu mình đã đề xuất sẵn). Trả lời "đồng ý" hoặc sửa từng câu. Câu Q16 cần bạn lưu
hai file vào kho.

Đã đọc trong lượt này (K1), mình tự đọc: `server/utils/chuongTrinh.js` (cả file), `server/utils/giaHang.js` (cả file), `server/utils/uuDai.js` (cả file),
`server/utils/topping.js` (cả file), `server/routes/chuong-trinh.js` (cả file), `server/nang_cap/102_chuong_trinh_don.js`, `server/routes/orders.js` 230–760 (cửa
taoDonGoc, vòng món, topping, gói / thẻ / nạp / gift, CT-1b), 800–1060 (hạng, Giờ vàng, đợt, mã, voucher, tổng), 1138–1170 (báo giá trả về), 1330–1420 (ghi dòng
đơn, sổ lượt CT, trừ kho, gói), 1688–1700 (`xetMotVoucher` — danh sách dòng được voucher), 1767 (`TRUONG_TINH_THU`), 2140–2155 (huỷ đơn đếm dòng 0đ là món lấy từ
gói), `server/kho/banHang.js` 11–136 (`canCuaItems`, `truKhoDon`), `server/utils/giuCho.js` 36 / 139–145 / 215 (`ct_chup`), `client/src/pages/CaiDat/ChuongTrinh.jsx`
19–27 / 170–172 (nhãn công tắc "Cho dùng mã / voucher tiền (cả đơn)"), `QUYET_DINH_CHU_QUAN.md` 85–100 và 560–572, `viec/CT-1b/ke_hoach.md` 1–60 (khuôn).
Ba agent phụ đọc rộng (mình chỉ dùng kết luận, các dòng đánh dấu ✔ mình đã đọc lại): App KH (`server/routes/kh/index.js` menu :90–125 / :231–248, cửa báo giá / đặt đơn
:554 / :563; `server/utils/donApp.js` `bamGio` :80–88, `docGio` :129–164, `dungItems` :212–236, `chuanLoi` :239–248, `baoGia` :268–312 — ghép dòng App với dòng đơn
**theo thứ tự**, `chiTietDon` :558–575; `server/utils/dongHoaDon.js`; `HOP_DONG_API_KH.md` `PHIEN_BAN: 69`, khối máy đọc :1050–1136, nhật ký :1138; `cong_cu/thu_HOPDONG_KH.js`;
`cong_cu/khop/`); phía sau dòng đơn (`server/utils/tienDaTra.js`, `server/routes/damages.js` :185–244 đền theo từng ly, `server/utils/diemThat.js` `tienHoanTinhDiem`
gom theo `product_code`, `server/routes/hoaDon.js` `dungHoaDon` :122–195, `server/utils/doiSoat.js`, `server/routes/reports.js`, `server/utils/hangDoiIn.js` :89,
`server/kho/lamLai.js`, ✔ `orders.js:2146–2150`); màn quầy (`client/src/pages/BanHang/BanHangMoi.jsx` 705 dòng, `tinh.js` `dongGioMoi` :104, `khoaGop` :159,
`thanTinhThu` :279, `soDongMayChu` :164; `KhungChonMon.jsx`; `client/src/utils/hoaDon.js` `dungHoaDon` :228–350, `CHU_CT` :27; `utils/inPhieu.js` `dongLy` :141, `dungTem`
:175; `ban_mau_pos/` — 17 bài, **444 phép**, chưa có gì về combo / chương trình).
**Chưa đọc:** bản chạy thử 3.1 (artifact — người gác chặn công cụ đọc) và thư App `TRA_LOI_APPKH_…_KHUON_CT` (không có trong kho) — xem Q16.

---

## 1. Chia việc (ngân sách phiếu: > ~700 dòng code thì tách)

Ước lượng trọn gói: máy chủ ≈ 360 dòng code + ≈ 450 dòng bài thử; quầy (Cài đặt + Bán hàng + bill / tem + bản mẫu) ≈ 600 dòng code; cửa `/api/kh` + hợp đồng +
khớp ≈ 250 dòng code + ≈ 200 dòng bài thử. Code trọn gói ≈ **1.200 dòng** → **vượt**, đề xuất tách ba phiếu:

| | **COMBO-1a — máy chủ** (phiếu này làm nếu duyệt) | COMBO-1b — quầy | COMBO-1c — App KH |
|---|---|---|---|
| Nội dung | bước nâng cấp; Cài đặt nhận `kieu: combo` (API); tính tiền combo trong đường tạo đơn có sẵn (quầy + mọi phiên); giữ hàng của phiên; chụp combo vào phiên; dữ liệu bill phía máy chủ (`hoaDon.js`) + Đối soát mỗi combo một dòng; `/dang-chay` trả combo | form combo ở `ChuongTrinh.jsx`; nút / nhóm Combo + khung chọn combo ở Bán hàng (dùng lại `KhungChonMon` cho topping); giỏ / bill / tem một dòng; `ban_mau_pos` sửa TRƯỚC + bài bản mẫu; ảnh 390 + 1024 | `GET /menu` nhóm combo; giỏ / báo giá / đặt đơn nhận `chon`; `mon[].thanh_phan`, `hoa_don[]`; mã lỗi `loi.js`; hợp đồng + `PHIEN_BAN` + `thu_HOPDONG_KH`; `cong_cu/khop`; thư App + trả lời (a)(b) |
| Nghiệm thu phủ | NT1 (tiền), NT2 (K5), NT3 phần kho + số máy chủ | NT3 phần bill / tem / in lại, NT5 (ảnh) | NT3 phần quầy = App (khớp), NT4 (hợp đồng, thư) |
| Ước lượng | code ~360 · bài thử ~450 | ~600 | code ~250 · bài thử ~200 |

Lý do chia đúng chỗ này: xong 1a là đường tiền đã khoá ở máy chủ, nhưng chưa màn nào bán được combo (chỉ tạo được qua API có quyền `manage_promotions`), nên
không có rủi ro tiền giữa các phiếu. 1b và 1c chỉ gọi vào cửa đã có, làm song song được. **Phương án B** (một phiếu như phiếu ghi) tạo một PR ~2.000 dòng gồm bài thử,
khó soát độc lập và vượt ngân sách, nên không chọn. **Phương án C** (theo đề xuất trong phiếu: 1a = máy chủ + quầy, 1b = App) có 1a ≈ 960 dòng code, vẫn vượt.

---

## 2. Dữ liệu và cách giữ tiền — hai phương án

**A. Một dòng cha mang hết tiền, các món bên trong là dòng con 0đ.** Không chọn, vì:
- Huỷ đơn đang đếm mọi dòng món **0đ** là món lấy từ gói (`orders.js:2146–2150` ✔). Đơn có combo + lấy từ gói sẽ trả lượt gói sai.
- Đền theo từng ly (`damages.js:191–218`) sẽ ra 0đ cho món trong combo. Điểm gom theo `product_code` (`diemThat.js:133–140`) cũng lệch.
- Mỗi hàm hoàn / đền / điểm / báo cáo phải biết "dòng cha combo". Đó là khoảng 8 chỗ vá, mỗi chỗ là một đường song song (K4).

**B. Mỗi món bên trong là dòng hàng thật, mang phần tiền của nó (chọn).** Khuôn này giống TOPPING-1: "nhờ là dòng hàng thật… đi qua đường sẵn có".
- `pos_chuong_trinh` thêm cột: `gia INTEGER` (giá combo; NULL ở kiểu người), `o TEXT '[]'` (JSON `[{ ten, mac_dinh: { mon, co }, doi: [{ mon, co, chenh }] }]`,
  `mon` = id món POS, `co` = mã cỡ hoặc null = cỡ Thường), `mua_kem TEXT '[]'` (JSON mảng id món).
- `pos_order_items` thêm `combo_so INTEGER`: số thứ tự combo trong đơn (1, 2, …), NULL = dòng thường. Cột này ghi trên mọi món bên trong VÀ topping của chúng.
  Topping vẫn nối món qua `dong_cha_id` như cũ.
- Bảng mới `pos_don_combo`: mỗi combo của một đơn một dòng, gồm `order_id, combo_so, chuong_trinh_id, ten, so_luong, gia, chenh, gia_le, tich_diem,
  thanh_phan (JSON [{ o, chenh }] — tên món / cỡ đọc ở dòng đơn, không chép hai nơi), luc`, UNIQUE(`order_id`, `combo_so`). Bảng giữ chữ lúc bán cho bill, in lại, App và Đối soát
  (cùng khuôn `pos_don_ct`).
- `pos_phien_thanh_toan` thêm `combo_chup TEXT`: bản chụp các combo của giỏ lúc TẠO phiên (cùng khuôn `ct_chup` ✔ `giuCho.js:139–145, 215`).
- Bước `server/nang_cap/130_combo.js` (số tạm 130+ theo phiếu), chỉ THÊM, dùng `themCot` (tự chép bảng sao lưu).

**Chia tiền combo vào từng món** (máy chủ, hàm thuần `chiaGiaCombo` trong `server/utils/combo.js` — có bài thử số tính tay):
- `le_k` = giá cỡ của **món mặc định** ô k, tra DB lúc bán. `phan_k = floor(gia × le_k / Σ le)`. Phần lẻ cộng vào ô có `le` lớn nhất (bằng nhau thì ô đứng trước).
- Giá một đơn vị của dòng món ô k = `phan_k + chenh` của lựa chọn (mặc định: chênh 0). Số lượng = số combo.
- Tổng các dòng = `(gia + Σ chenh) × số combo`, **đúng từng đồng**. Đổi món chỉ thêm chênh vào đúng dòng đó, không làm phần của ô khác đổi.
- Mỗi `phan_k ≥ 1` đồng: kiểm **lúc bán** (giá món có thể đổi sau lúc lưu). Có phần 0 thì chặn `COMBO_KHONG_HOP_LE` và ghi log. Nhờ vậy không bao giờ có dòng món
  0đ (tránh luật đếm gói ở `orders.js:2146`). Q11 chỉ chặn sớm lúc lưu.
- Topping của món trong combo là dòng topping thường (giá topping thường, phiếu luật 3), có `combo_so`.
- Mua kèm = dòng món thường (không có `combo_so`), giá lẻ như món lẻ (phiếu luật 1).

---

## 3. Đường tiền — chen vào ĐÚNG đường tạo đơn có sẵn (không đường riêng)

Thân đơn quầy, một dòng combo trong `items`:
`{ combo_id, quantity, note, chon: [{ o, product_id | sx_product_type + sx_product_id, co, topping: [{ product_id, so_phan }] }] }`.
App gửi `{ ma, so_luong, ghi_chu, chon: [{ o, ma, co, topping: [{ ma, so_phan }] }] }`; `donApp.dungItems` dịch sang dạng quầy (COMBO-1c).
**`chon` phải đủ mọi ô**, mỗi ô đúng một lần. Nhờ vậy phần giữ hàng đọc được món từ thân thô mà không cần cấu hình combo.

1. `taoDonGoc`, ngay trước vòng món (`orders.js:480`): hàm `moCombo` (`utils/combo.js`) thay mỗi dòng combo bằng N dòng món thường lồng topping, đánh dấu
   `combo_so` / `combo_id`. Combo lấy từ **bản chụp của phiên** (`phien.comboChup`) nếu có, không thì đọc combo đang chạy. Hàm kiểm: combo có, đang bật, trong hạn,
   đúng kênh; `chon` đủ ô, không thừa; món / cỡ nằm trong `mac_dinh` hoặc `doi` của ô; món còn bán. Lỗi thì trả mã ở mục 5. Đơn mang `chuong_trinh_id` mà có combo
   → `COMBO_KHONG_GOP`.
2. Vòng món có sẵn tra sản phẩm, cỡ và topping như món lẻ: kiểm `topping_cho_mon`, `topping_toi_da_phan` (Q2) và `coLy.traCo`. Sau vòng, với dòng có `combo_so`,
   máy chủ ghi đè `unit_price` / `total_price` bằng giá chia ở mục 2 và **tính lại `subtotal`** (vòng đã cộng giá lẻ, `:549`, `:579`). `moCombo` dựng dòng
   chỉ từ trường trong danh sách trắng (`product_id` / khoá SX, `co`, `topping`); `from_package`, giá… trong `chon` bị bỏ. **Số màn hình gửi (giá, chênh) không đọc** — dòng combo không có trường giá nào được đọc.
3. Giờ vàng / đợt: dòng combo không vào (`dotCua`, `mucCua` → null cho dòng `combo_so`) (Q5).
4. Hạng: trong vòng `orders.js:889–891` (nhánh `!flashApplied && tier`), dòng món combo lấy `chuongTrinh.ptHangCt(comboChup, idHangKhach)` (0 khi công tắc
   tắt), dòng khác giữ `tiLeKhach` — sửa NGAY trong vòng đó, không đặt trước rồi để vòng ghi đè (soát kế hoạch 4b). Topping theo hạng thường. Đơn dính Giờ vàng
   thì tắt hạng cả đơn như luật cũ (Q4, Q5). `tinhUuDai` **không sửa**.
5. Mã / voucher (Q6, cùng khuôn CT-1b P11/P12 `orders.js:936–942`): đơn có combo chỉ nhận mã / voucher **tiền cả đơn**, và chỉ khi MỌI combo trong đơn bật công tắc.
   Ngược lại trả 400 `COMBO_CHI_VOUCHER_TIEN`, hoặc ở báo giá trả mềm vào `ma_loi` / `voucher_loi` như mọi mã không áp. Dòng combo **không bao giờ** là
   `khong_giam`, nên nền mã / voucher, mức tối thiểu, `tienDaTra` và `tienHangDiem` vẫn chia như món thường, đúng tiền. `khongGiam` **không sửa**.
   `xetMotVoucher` (`:1695`) và `findEligibleItemForGroup` (`:951`) không cần lọc thêm, vì mã / voucher theo món đã bị chặn trên đơn có combo.
6. Điểm (luật 4 "như CT-1b"): bật → `tich_diem` của món như bán lẻ (`batDiem(product) ? heSoMon(product) : 0`, `:564`), đợt nhân điểm áp như thường; tắt → 0 trên
   mọi dòng món combo. Topping và món khác tích như thường (Q7).
7. Ghi đơn (`:1342`): thêm cột `combo_so`; ghi `pos_don_combo` trong CÙNG giao dịch. Trừ kho (`truKhoDon`): dòng món combo là dòng thật `product_id > 0`, nên
   **không sửa**.
8. Báo giá (`chiTiet`, `:1156`): mỗi dòng thêm `combo_so`; thêm mảng `combo: [{ so, id, ten, so_luong, gia, chenh, gia_le, thanh_phan }]`. Trả `comboChup` cho
   `giuCho.taoPhien` ghi `combo_chup` (cùng chỗ `ctChup`).
9. Giữ hàng của phiên: `canCuaItems` (`banHang.js:64`) mở thêm `i.chon` (mỗi lựa chọn × `quantity`, kèm topping) — 3–5 dòng.

Cài đặt (`chuong-trinh.js`): bỏ `CT_KIEU_CHUA_LAM` khỏi đường lưu (mã giữ trong `LOI_QUAY`). Với kiểu combo: bỏ điều kiện "ít nhất một ưu đãi người" và các ô
người; kiểm `gia`, `o`, `mua_kem` (mục 5). `dangApi` trả thêm `gia, o, mua_kem, gia_le`. `/dang-chay` trả thêm combo kênh `quay` / `ca_hai` (đã kèm tên món, cỡ, ảnh để
quầy vẽ). Đối soát (`doiSoat.js`): mỗi combo một dòng (số combo, tiền) đọc `pos_don_combo`, cùng khuôn dòng CT-1b `:243–248`. App `GET /chuong-trinh` (`dsCongKhai`):
**bỏ kiểu combo** trong 1a để dữ liệu App không đổi trước khi có hợp đồng — `HOP_DONG_API_KH.md:888` ghi "`combo` để dành cho việc sau"; 1c mở lại kèm hợp đồng.
Sao lưu: thêm `pos_don_combo` vào `BACKUP_TABLES` (`backup.js:63–73`) và `BANG_KHONG_KHOI_PHUC` (cùng lý do `pos_don_ct` `:273`). Màn khách (`manKhach.js`
`dungHien` :162) truyền `comboChup` như `ctChup`.

---

## 4. Chỗ phiếu chưa chốt — đề xuất để chủ quán duyệt cùng kế hoạch

| # | Câu | Đề xuất của mình |
|---|---|---|
| Q1 | (a) App hỏi: ô combo có cho đổi CỠ ly không? | **Đồng ý đề xuất của chat:** có, qua danh sách đổi. Mỗi lựa chọn là cặp (món, cỡ) kèm tiền chênh (vd "Trà Lục Bảo cỡ L +5.000"). Không có nút đổi cỡ riêng. |
| Q2 | (b) App hỏi: topping trong combo giới hạn thế nào? | **Đồng ý đề xuất của chat:** dùng chung `topping_toi_da_phan` và danh sách topping của từng món, như bán lẻ — đi đúng `dongTopping` có sẵn. |
| Q3 | Cách chia tiền combo vào từng món (bill vẫn một dòng) | Chia theo tỉ lệ giá lẻ của **món mặc định** từng ô; phần lẻ vào ô đắt nhất; chênh cộng vào đúng món đã đổi (mục 2). Nhờ vậy: đền một ly trong combo = phần của ly đó; hoàn và điểm đúng từng món. Ví dụ: combo 55.000 = Trà M (30.000) + Bánh (25.000) → Trà 30.000, Bánh 25.000; combo 50.000 → Trà 27.272 + 1 = 27.273, Bánh 22.727. |
| Q4 | Giảm hạng khi bật "Cộng giảm hạng" | % riêng của combo theo hạng (`hang_pt`) áp lên giá combo + chênh, **tính theo từng món** (cùng luật "theo từng ly" SUA-TIEN-1 Q4). So với lấy % trên tổng, có thể lệch vài đồng, số do máy chủ tính, quầy và App cùng số. Topping trong combo: giảm hạng thường của topping. |
| Q5 | Giờ vàng, đợt giảm giá | Món trong combo **không** vào Giờ vàng / đợt (giá combo đã là giá ưu đãi). Đơn có món khác dính Giờ vàng thì tắt hạng **cả đơn**, gồm cả combo (luật F2 cũ, một luật). |
| Q6 | Mã / voucher (nhãn công tắc: "Cho dùng mã / voucher tiền (cả đơn)") | **Cùng khuôn CT-1b:** đơn có combo chỉ nhận mã / voucher **tiền cả đơn**, và chỉ khi mọi combo trong đơn bật công tắc. Mã / voucher % hoặc theo món, hoặc công tắc tắt → quầy / App báo "Đơn có combo chỉ dùng mã / voucher tiền" (`COMBO_CHI_VOUCHER_TIEN`); khách muốn dùng voucher % cho món khác thì tách đơn. Lý do: nếu loại riêng combo ra khỏi voucher, phải sửa ba hàm lõi tiền (`uuDai.tinhUuDai` nền sau hạng, `tienDaTra.js:38` và `diemThat.js:64` chia giảm theo tỉ lệ mọi món) — rủi ro cho mọi đơn thường. Muốn cách "loại riêng combo" thì báo mình, mình làm thêm ~40 dòng lõi + đột biến. |
| Q7 | Điểm | **Theo luật 4 đã chốt:** tắt → món trong combo 0 điểm, bill in dòng `ct_khong_diem` (dùng lại khoá có sẵn). Topping và món khác vẫn tích như thường. Bật → như bán lẻ: hệ số riêng của từng món, món đang tắt điểm vẫn 0, đợt nhân điểm áp. **Lưu ý (không đổi luật):** chữ mặc định của `ct_khong_diem` là "ĐƠN CHƯƠNG TRÌNH — KHÔNG TÍCH ĐIỂM" (`client/src/utils/hoaDon.js:26`), sẽ đọc sai khi món khác trong đơn vẫn tích. Đề xuất in dòng này ngay dưới dòng combo; chữ thì bạn sửa được ở Cài đặt hoá đơn. Muốn thêm khoá chữ riêng cho combo thì báo mình (việc 1b). |
| Q8 | Gộp với thứ khác | Combo + đơn chương trình kiểu người (CT-1b) → chặn `COMBO_KHONG_GOP`. Combo + món thường, mua kèm, gói, thẻ hạng, giao Ahamove → **được**. Nhiều combo trong một đơn → được. Nạp / gift card đã tự chặn (đơn riêng). |
| Q9 | Giới hạn lượt | Combo **không** giới hạn lượt mỗi khách, không cần SĐT. |
| Q10 | Chủ quán sửa / tắt combo khi phiên chuyển khoản đang chờ | Phiên **chụp** combo lúc tạo. Chốt tính theo bản chụp, vì khách đã thấy giá đó và có thể đã trả (cùng khuôn CT-1b Q9 và Giờ vàng Q4). |
| Q11 | Ràng buộc giá khi lưu | Giá combo ≥ số ô (mỗi món ít nhất 1đ) — chặn khi lưu. Món mặc định phải có giá. **Không chặn** khi giá combo ≥ giá lẻ; chỉ không hiện giá gạch ngang. |
| Q12 | Chênh âm (đổi sang món rẻ hơn được bớt tiền) | **Không** — chênh từ 0 trở lên, 0 = đổi miễn phí (phiếu luật 1). |
| Q13 | Món trong combo bị ngừng bán / hết hàng | Ô đổi tự bỏ món ngừng bán. Món **mặc định** ngừng bán → combo hiện "hết hàng", đơn gửi lên bị chặn `COMBO_MON_NGUNG`. Hết hàng trong kho → `HET_HANG` sẵn có (kho trừ đúng món đã chọn). |
| Q14 | Kênh sàn (đơn GrabFood… ở `GioKenh`, đường ghi riêng `kenh/duLieu.js`) | Không bán combo trên kênh sàn (không hiện, không nhận). |
| Q15 | Hoàn / huỷ / đền | Huỷ đơn như cũ (trả kho cả phiếu). Hoàn một phần và đền **theo từng món bên trong**, bằng số khách đã trả cho món đó (phần chia ở Q3 sau giảm) — đường có sẵn. Đúng tiền vì theo Q6 dòng combo luôn nhận phần giảm cả đơn như món thường (`tienDaTra.js:38` chia theo tỉ lệ); không sửa `damages.js`, `tienDaTra.js`. |
| Q16 | Bản chạy thử 3.1 và thư App KHUON_CT | Không có trong kho; người gác chặn máy đọc artifact. Nhờ bạn lưu HTML bản chạy thử vào `viec/COMBO-1/ban_chay_thu_3_1.html` và thư App vào `viec/COMBO-1/` trước khi chạy COMBO-1b / 1c. Phần máy chủ (1a) không cần. |
| Q17 | Chia phiếu | Ba phiếu như mục 1. Phiếu này làm **COMBO-1a**. |

---

## 5. Mã lỗi mới (chỉ thêm; lời tiếng Việt + `code`, LUAT §2)

| code | Khi nào | Nơi |
|---|---|---|
| `COMBO_KHONG_HOP_LE` | combo không có / đang tắt / ngoài thời gian / sai kênh | đơn (quầy + App) |
| `COMBO_THIEU_O` | `chon` thiếu ô, thừa ô, hoặc một ô chọn hai lần | đơn |
| `COMBO_MON_KHONG_DOI` | món / cỡ không nằm trong danh sách của ô | đơn |
| `COMBO_MON_NGUNG` | món trong combo đã ngừng bán | đơn |
| `COMBO_KHONG_GOP` | combo trong đơn chương trình kiểu người | đơn |
| `COMBO_CHI_VOUCHER_TIEN` | đơn có combo mà dùng mã / voucher %, theo món, hoặc combo tắt công tắc voucher (Q6) | đơn |
| `CHUONG_TRINH_SAI` (có sẵn, lời cụ thể) | cấu hình combo sai: giá, ô, món, cỡ, chênh, mua kèm, giới hạn | Cài đặt |

Hết hàng trong kho dùng `HET_HANG` / `THIEU_NGUYEN_LIEU` sẵn có. Giới hạn cấu hình (hằng số có tên trong `GIOI_HAN`): tối đa 8 ô, 20 món đổi mỗi ô, 10 món mua kèm,
chênh 0–1.000.000đ, giá 1–10.000.000đ.

---

## 6. Ca thử COMBO-1a — ánh xạ nghiệm thu (bài `cong_cu/thu_COMBO1a.js`, kho thử tạm, server thật qua HTTP như `thu_CT1b`)

**NT1 — tiền (số tính tay, không chép công thức):**
- C1 chia giá: combo 50.000, ô Trà M 30.000 + Bánh 25.000 → dòng 27.273 + 22.727 (phần lẻ vào ô đắt nhất); tổng = 50.000. Bộ số đi qua phân số lẻ: 3 ô
  10.000 / 10.000 / 10.000, giá 20.000 → mỗi ô floor 6.666, dư 2 vào ô đứng trước (bằng nhau) → 6.668 / 6.666 / 6.666, tổng 20.000.
- C2 đổi món + chênh: ô Trà đổi Trà L +5.000 → dòng Trà = phần + 5.000; dòng Bánh không đổi; tổng = 55.000.
- C3 topping trong combo: +1 Trân châu 5.000 ×2 phần → dòng topping 10.000 giá thường; tổng = giá combo + chênh + topping.
- C4 mua kèm: món mua kèm giá lẻ; Giờ vàng đang chạy cho món đó → mua kèm lấy Giờ vàng như món lẻ (món combo không), và hạng cả đơn tắt (Q5).
- C5 hạng: công tắc bật, `hang_pt` Vàng 10 % → giảm theo từng món (số tay); tắt → 0; khách hạng thường giảm 5 % → món mua kèm 5 %, món combo 0 % khi tắt.
- C6 voucher: thay bằng C21–C22 (đổi theo Q6 sau soát kế hoạch).
- C7 điểm: công tắc tắt → `tien_hang_diem` không gồm món combo, gồm mua kèm; bật → gồm.
- C8 **máy chủ không tin số màn hình**: thân gửi `unit_price`, `chenh`, `gia` sai trong dòng combo / `chon` → tổng đúng số máy chủ.
- C9 **hai quầy cùng bấm**: hai phiên cùng lấy combo khi món làm sẵn chỉ còn đủ cho một → phiên thứ hai `HET_HANG` (giữ hàng qua `canCuaItems` mở `chon`).
- C10 phiên chụp: tạo phiên → chủ quán đổi giá / tắt combo → chốt theo bản chụp, tổng bằng tổng phiên.
- Đột biến (`viec/COMBO-1/dot_bien.py`), có đối chứng (bản chưa đột biến xanh): VS-CHIA (phần lẻ cho ô cuối) · VS-CHENH (cộng chênh vào mọi ô) · BV-GIA (bỏ ghi đè
  giá, dùng giá lẻ) · VS-HANG (lấy % hạng thường cho món combo) · BV-HANG (bỏ công tắc `cong_hang`) · BV-VOUCHER-TAT (bỏ chặn khi combo tắt công tắc voucher) ·
  BV-DIEM (bỏ công tắc `tich_diem`) · BV-GIO-VANG (cho món combo vào Giờ vàng) · BV-GIU (bỏ mở `chon` trong `canCuaItems`) · BV-CHUP (chốt đọc combo sống) ·
  VS-TIN-GIA (đọc `unit_price` màn gửi).

**Chặn (mỗi ca chỉ vi phạm đúng một phép, so đúng `code`):** C11 combo tắt / hết hạn / sai kênh (quầy gửi combo kênh `app`; App gửi combo kênh `quay`) →
`COMBO_KHONG_HOP_LE` · C12 thiếu ô / thừa ô / ô lặp → `COMBO_THIEU_O` · C13 món không trong ô, cỡ không trong ô → `COMBO_MON_KHONG_DOI` · C14 món ngừng bán →
`COMBO_MON_NGUNG` · C15 combo + `chuong_trinh_id` → `COMBO_KHONG_GOP` · C16 Cài đặt: giá < số ô, chênh âm, món không có, cỡ không có, ô rỗng → `CHUONG_TRINH_SAI`;
bật khi chưa ảnh → `CT_THIEU_ANH` (có sẵn).

**NT2 — K5 "phải KHÔNG đổi"** (mỗi luồng một ca, so tổng / dòng với số tay; bài cũ chạy lại nguyên): K1 đơn thường (món + topping + cỡ) · K2 đơn chương trình kiểu
người (CT-1b) — `thu_CT1b.js` chạy nguyên · K3 đơn App cũ không gửi `chon` (`thu_KHMUA1.js`, `thu_TOPPING2.js` nguyên) · K4 Giờ vàng (`thu_GIOVANG1.js`) · K5 gói
lấy + combo cùng đơn → huỷ đơn trả đúng số lượt gói (dòng combo không phải 0đ) · K6 ví (`thu_VIQUA*`, `thu_WALLET*` nguyên) · K7 cấu hình kiểu người lưu như cũ (thân
không có `gia` / `o`) · K8 `/dang-chay` vẫn trả chương trình kiểu người như cũ.

**NT3 phần máy chủ:** C17 kho trừ đúng món đã chọn (đổi Trà → Trà L: phiếu bán trừ công thức Trà × hệ số cỡ L, không trừ món mặc định) · C18 `hoaDon.js` trả combo
một mục (tên, số lượng, giá, thành phần, topping) từ `pos_don_combo`; in lại dùng chữ lúc bán · C19 Đối soát có dòng combo (số, tiền) · C20 hoàn một món / đền một
ly trong combo = phần đã trả của món đó.

**Thêm sau soát kế hoạch (agent phụ, 4 câu):**
- C21 mã chung (`discount_code`): mã tiền cả đơn + combo bật → giảm trên cả combo (số tay); mã % / mã theo món / combo tắt công tắc → POST 400
  `COMBO_CHI_VOUCHER_TIEN`, `tinh-thu` mềm (`ma_loi_code`); mức tối thiểu tính cả combo. C22 cùng ba ca với voucher ví (thay C6).
- C23 tổ hợp công tắc: hạng bật + voucher tiền bật, đơn combo + mua kèm — số tay từng dòng; hạng khách thường trên mua kèm, % combo trên món combo (bắt lỗi ghi đè
  vòng `:889–891`).
- C24 đợt giảm giá đang chạy cho món mặc định → món trong combo không lấy giá đợt; mua kèm cùng món lấy giá đợt.
- C25 điểm: đợt nhân điểm ×2 trên món combo (bật) → điểm ×2; món tắt điểm trong combo → 0; combo tắt + voucher tiền → `tien_hang_diem` đúng số tay.
- C26 `chon` mang `from_package: true`, `unit_price`, `chenh` → bị bỏ; lượt gói không đổi.
- C27 cùng giỏ combo: tổng `tinh-thu` = tổng phiên = tổng đơn đã ghi = `pos_orders.total`.
- C28 phần chia ra 0 lúc bán (giá món mặc định tăng sau lúc lưu) → `COMBO_KHONG_HOP_LE`, không ghi đơn.
- C29 App `GET /chuong-trinh` không trả combo (K5: danh sách y như trước). C30 sao lưu có `pos_don_combo`; khôi phục không chép đè bảng đó.
- Đột biến thêm: BV-DOT (cho món combo vào đợt) · VS-TOPPING (topping trong combo lấy giá chia) · VS-MUA-KEM (mua kèm vào chia giá combo) · BV-KENH (bỏ kiểm kênh) ·
  BV-GOP (bỏ `COMBO_KHONG_GOP`) · BV-PHAN-1 (bỏ kiểm phần ≥ 1) · BV-VOUCHER-PT (bỏ chặn mã / voucher %) · VS-HANG-DE (đặt % combo trước vòng hạng) ·
  VS-TU-GOI (chép `from_package` từ `chon`). (Bộ đột biến cuối cùng ghi trong `trang_thai.md` lúc làm, tên = nguyên chuỗi đầu.)
- Bài cũ chạy lại cho "gói như cũ": `thu_GOI1.js`, `thu_GOI2.js`, `thu_P26c.js`. Giả lập quầy: thêm một kịch bản combo (`cong_cu/gia_lap/`, ngoài Phạm vi → nếu cần
  sửa thì ghi Câu hỏi); `node tu_chay/cong.js chay` ghi vào `trang_thai.md` (LUAT §6.3).

Phần NT3 còn lại (bill / tem trên màn, quầy = App), NT4 (hợp đồng, thư), NT5 (ảnh) thuộc 1b / 1c — ghi rõ trong báo cáo 1a ở mục CHƯA KIỂM.

---

## 7. Đường song song phải canh (K4)

- Thân thô của phiên được đọc ở nơi khác ngoài `taoDonGoc`: `canCuaItems` (giữ hàng của phiên khác, `banHang.js:45–50`), `giuCho.kiemDuHang` (`giuCho.js:143`).
  Cả hai đi qua `canCuaItems` → một chỗ vá. Danh sách trường của phiên (`giuCho.js:36`): combo nằm trong `items`, không thêm trường trên cùng — kiểm lại lúc làm.
- `khongGiam` (`:722`) dùng ở `:723`, `:844`, `:890`, `:970`, `:1695` và `tienMonThuong` ở `:775`, `:778`, `:1033`, `:1721–1722`. Theo Q6, dòng combo **không**
  vào `khongGiam` → không chỗ nào trong số này đổi. Hạng của dòng combo đặt TRONG vòng `:889–891` (không đặt trước rồi bị ghi đè — soát 4b).
- Phần giảm cả đơn chia theo tỉ lệ mọi dòng `product_id > 0`: `tienDaTra.js:38`, `diemThat.js:64–75`, `uuDai.tinhUuDai` nền sau hạng (`:39`, `:66`). Theo Q6 dòng
  combo luôn nằm trong nền giảm → ba hàm đúng tiền, không sửa (soát 4a, 4d).
- Chặn mã / voucher trên đơn có combo đặt CÙNG chỗ chặn của CT-1b (`:936–942`) — một khuôn; báo giá / tinh-thu mềm như mọi mã không áp.
- Đường tính: tạo đơn, `tinh-thu`, tạo phiên, chốt phiên, chốt muộn, màn khách, App báo giá / đặt đơn — đều qua `taoDonGoc` → một chỗ chen. Kênh sàn ghi riêng
  (`kenh/duLieu.js:105`) → Q14 chặn.
- Hiển thị gom dòng: `gomTopping` (máy chủ), `dongLy` (tem), `hoaDon.js` client, `donApp.baoGia` (ghép theo thứ tự). 1a sửa phía máy chủ `hoaDon.js` **chỉ THÊM khoá**
  (`combo[]`, `combo_so` từng mục) — `mon[]` giữ nguyên vì nó đi vào `hoa_don[]` của App qua `dongHoaDon.js` (ghép dòng thẻ theo vị trí, `:27–36`, `:69`).
  Giữa 1a và 1b/1c chưa màn nào gửi `chon`, nên chưa có đơn combo thật. **Thứ tự gộp 1b / 1c:** 1b (quầy bán được combo) KHÔNG gộp trước 1c, hoặc gộp cùng đợt.
  Nếu không, đơn combo sẽ hiện trong App (`donApp.chiTietDon` :558–575) thành từng món với giá chia lẻ (vd 27.273đ). Chat xếp thứ tự.
- Luật 5 "đơn / tem ly: combo là MỘT dòng": các chỗ đếm / tóm tắt dòng `dong_cha_id IS NULL` (`hangDoiIn.js:89` chọn số tem, `donQuay.js:18/70` `mon_tom` /
  `item_count`, `donApp.js:498–499`, `inPhieu.dungTem`, `manKhach.js` `dungTuThan` :194–197) đều coi món trong combo là dòng riêng → giao **1b** (quầy, tem, màn
  khách) và **1c** (`donApp`). 1a không sửa các chỗ này, ghi CHƯA KIỂM.

---

## 8. Ảnh hưởng (LUAT §9.1) — grep tên thật, cái ĐỔI / cái GIỮ NGUYÊN

- **ĐỔI:** bảng `pos_chuong_trinh` (+3 cột), `pos_order_items` (+`combo_so`), `pos_phien_thanh_toan` (+`combo_chup`), bảng mới `pos_don_combo`; `chuong-trinh.js`
  (kiểm + trả ra + `/dang-chay`); `orders.js` (cửa combo, chặn mã / voucher Q6, `dotCua` / `mucCua`, vòng hạng `:889–891`, tính lại `subtotal`, INSERT, `pos_don_combo`, `chiTiet`;
  `TRUONG_TINH_THU` không cần thêm vì combo nằm trong `items`); `banHang.canCuaItems`; `giuCho.js` (ghi / đọc `combo_chup`); `manKhach.js` (truyền `comboChup`);
  `hoaDon.js` (thêm khoá combo); `doiSoat.js` (dòng combo); `backup.js` (`BACKUP_TABLES` + `BANG_KHONG_KHOI_PHUC`); `chuong-trinh.js` `dsCongKhai` (bỏ kiểu combo);
  `utils/combo.js` (mới). Báo cáo theo món (`reports.js:91`, `:231`): doanh thu món trong combo = phần chia — đổi theo dữ liệu, không sửa code (ghi Phát hiện để
  chủ quán biết).
- **GIỮ NGUYÊN (mỗi thứ một ca K5 hoặc bài cũ chạy lại):** `uuDai.tinhUuDai`, `tinhChuongTrinh`, `giaHang.giaDong` / `tienDong`, `topping.dongTopping`,
  `truKhoDon`, `tienDaTra.js`, `damages.js`, `diemThat.js`, `khongGiam`, cửa `/api/kh` (1a không đổi hợp đồng: `GET /chuong-trinh` bỏ kiểu combo nên trả y như
  v69; `mon[]` của hoá đơn không đổi), App bản cũ, Đối soát CT-1b, `thu_CT1b*.js`, `thu_SAOLUU2` (bảng mới có trong danh sách).
- Mã lỗi: chỉ thêm. Chữ bill: dùng lại `ct_khong_diem` (luật 4); 1a chỉ trả dữ liệu (`tich_diem` của combo).
- Việc song song (phiếu): TIEN-THUA-2 / KH-THEM-TT-1 / DONVI-1b cùng đụng bill / hợp đồng → 1a không đổi hợp đồng; số bước nâng cấp tạm **130**. Không đọc được
  nhánh song song (người gác chặn `git ls-remote`) — chat xếp thứ tự gộp.

---

## 9. Rủi ro và giới hạn đã biết

- Lệch vài đồng giữa "% hạng trên tổng combo" và "theo từng món" (Q4) — chủ quán chọn. Nếu muốn khớp tổng, phải chia lại tiền giảm (thêm ~20 dòng và một đột biến).
- Q6 (đề xuất) chặn voucher % / theo món trên đơn có combo — khách phải tách đơn. Đổi lại, ba hàm lõi tiền không sửa. Cách "loại riêng combo" có sẵn phương án,
  tốn thêm ~40 dòng lõi.
- Bản chạy thử 3.1 chưa đọc (Q16): thiết kế dữ liệu theo khung App đề nghị trong phiếu (`o[]`, `mac_dinh`, `doi[{ma,co,chenh}]`, `mua_kem`, `chon[]`,
  `thanh_phan`). Nếu bản chạy thử khác thì sửa ở 1b / 1c, phần tiền 1a không đổi.
