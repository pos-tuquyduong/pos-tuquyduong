# KH-THEM-TT-1 — kế hoạch (CHỜ DUYỆT)

**Nói ngắn:** thêm 6 thứ cho App KH, CHỈ THÊM trường, không đổi tờ in / màn quầy / Đối soát. Không đụng `client/src/` (không cần build lại `dist`),
không đổi cấu trúc CSDL, không thư viện mới. Ước lượng ~420 dòng (code chạy thật ~45 dòng, phần còn lại là bài thử + hợp đồng + thư).
Có **5 câu hỏi** (Q1–Q5) — mỗi câu đã kèm đề xuất của mình, bạn chỉ cần xác nhận hoặc chọn khác.

Số dòng code dẫn dưới đây đọc trong lượt này (HEAD `82434ae`).

## Phần 1 — `uu_dai_dot` ở `GET /menu` (món + `co[]`)
- **Hàm dùng lại:** `uuDaiKhach(p, dsHang, gv)` (`server/routes/kh/index.js:74-81`). Gọi KHÔNG truyền `gv` → mức Giờ vàng `muc = null` →
  `chonGioVang` trả null (`server/utils/giaHang.js:45-52`, `giaGioVang(…, null)` = null dòng 35) → giá = `giaHangMon(price, tiLe, dot)` = giá luật B
  (đợt + hạng). Món không đợt → hàm trả null ngay ở dòng 76. Đúng nghĩa "cùng dạng `uu_dai`, KHÔNG BAO GIỜ chọn Giờ vàng".
- **Chỗ thêm:** `monKhach` dòng 94 thêm `uu_dai_dot: uuDaiKhach(p, dsHang)`; `co[]` dòng 102 thêm `uu_dai_dot: uuDaiKhach({ ...p, price: c.gia }, dsHang)`.
  Topping bán riêng đi qua `monKhach` (dòng 122) → tự có. `topping[]` lồng trong món (`tp`, dòng 119) KHÔNG có `uu_dai` → cũng không thêm (phiếu chỉ nói món + `co[]`).
- Hạng 0: `uu_dai_dot.gia` = `giaHangMon(price, 0, dot)` = đúng công thức `gia_dot` (`dotKhach`, dòng 70) → bằng từng đồng.
- A (chọn): 2 dòng. B: hàm mới `uuDaiDot` — thêm hàm thứ hai làm cùng việc (LUAT §9.2) → bỏ.

## Phần 2 — hợp đồng `GET /voucher` ghi `data[].nguon` vào khối máy đọc
- Code đã trả: `server/utils/diemKhach.js:38` (`g.nguon`). Chỉ thêm `"data[].nguon"` vào `tra` của `/voucher` trong khối `HOP_DONG_MAY_DOC`.
- Bài `cong_cu/thu_HOPDONG_KH.js` gọi cửa thật → nếu mẫu thử có dòng voucher thiếu `nguon` thì đỏ; mình sẽ chạy để xác nhận, mẫu thiếu thì thêm nguồn vào dòng mẫu.

## Phần 3 — `giao.nguoi_nhan`, `giao.sdt_nhan_che` (`GET /don/:ma`)
- **Nguồn:** cột `ten_nhan`, `sdt_nhan` của `pos_giao_chuyen` (`server/nang_cap/021_giao_hang.js:28-29`; ghi ở `server/utils/giaoHang.js:424`). Đơn đã
  xoá tài khoản: hai cột bị ghi `''` (`server/utils/xoaTaiKhoan.js:190`) → coi như không có → `null`.
- **Chỗ thêm:** `giaoChoApp` (`server/utils/donApp.js:525-535`) — nhánh đơn thật thêm hai khoá; nhánh đơn App CHƯA có đơn thật (thân lưu chỉ có
  `dia_chi`, `phi` — `donApp.js:392`) → cả hai `null` (không có dữ liệu → không đoán).
- `giaoChoApp` dùng CHUNG cho `GET /don` và `GET /don/:ma` (`tomDon`, dòng 552) → hai khoá có ở CẢ HAI cửa (một khối `giao`, một hàm — K4 "một vị từ").
  Chỉ đơn của chính khách (CAU_DON lọc `o.customer_phone = ?` SĐT token, dòng 451). Ghi rõ ở hợp đồng.
- **Che SĐT (Q1):** kho đã có HAI hàm che (xem Phát hiện):
  - `server/routes/thanh-toan.js:21` `cheSdt` → "096****555" — giữ **3 số đầu + 3 số cuối** (đúng quy tắc ví dụ phiếu "096•••555", chỉ khác ký tự che);
    chuỗi không đúng dạng → "****" + 3 số cuối; chú thích dòng 20 hứa "không bao giờ trả SĐT đủ". Đang dùng cho SĐT trên màn QR quầy.
  - `server/routes/hoaDon.js:34` `cheSdt` → "0912 ••• 123" (4 + 3) — nhưng chuỗi < 7 chữ số trả NGUYÊN (không che) → phải bọc thêm.
  - A (đề xuất — sau soát kế hoạch): xuất `cheSdt` của `thanh-toan.js` (thêm `module.exports.cheSdt`, KHÔNG đổi thân → màn QR không đổi), `donApp.js` gọi:
    `sdt_nhan_che: c.sdt_nhan ? cheSdt(c.sdt_nhan) : null`. ~2 dòng, không bọc thêm luật.
  - B: hàm của `hoaDon.js` + luật "< 7 chữ số → null" (~4 dòng, dạng 4 + 3). C: dạng "096•••555" đúng ký tự — phải viết hàm che THỨ BA → bỏ.
- Đột biến: trả `sdt_nhan` thô (SĐT không che); bỏ `****` ở nhánh không đúng dạng (lộ số).

## Phần 4 — `da_tra_sau_hoan` (`GET /don/:ma`)
- **Hàm dùng lại:** `daTraSauHoan(tx, order)` (`server/utils/tienDaTra.js:60-64`) — trả `null` khi đơn CHƯA có khoản hoàn có duyệt (`pos_hoan_tien`),
  có thì trả "đã trả thật − Σ hoàn". Gọi với `{ queryOne }` (hàm chỉ dùng `tx.queryOne`, dòng 55).
- **Chỗ thêm:** `chiTietDon` (`server/utils/donApp.js:564-580`), cạnh `tra_qua_chao_mung`:
  `da_tra_sau_hoan: Math.max(0, (await daTraSauHoan({ queryOne }, o)) ?? da_tra)` — `o` = dòng `pos_orders` đã đọc trong `tomTatDonThat` (`ext.o`),
  `da_tra` = trường đang có của `tomDon` (dòng 541: tổng − nợ). Đơn App chưa có đơn thật → `da_tra` = 0 → 0.
- Phiếu nói "đơn không hoàn → bằng số đã trả" → dùng đúng trường `da_tra` (không tự dựng công thức thứ hai).
- **Q4 (đơn đã HUỶ):** `daTraSauHoan` không tính tiền hoàn lúc huỷ (sổ ví `refund` + `pos_hoan_tien_mat` — `orders.js:1875`), nên đơn huỷ đã hoàn hết vào
  ví vẫn ra `da_tra_sau_hoan` = `da_tra`. Đề xuất: làm đúng phiếu (KHÔNG thêm công thức tiền mới) và ghi rõ ở hợp đồng "đơn `tien_trinh: da_huy` → App
  đọc `hoan_vao_tai_khoan` + `hoan_ngoai[]` như hiện nay, không dùng `da_tra_sau_hoan`". Chọn khác (vd đơn huỷ → trừ thêm tiền hoàn lúc huỷ) là
  quy tắc tiền mới → cần bạn quyết.
- Một lệch nhỏ đã biết: đơn tiền mặt LÀM TRÒN XUỐNG (quán bớt lẻ) có khoản hoàn có duyệt → hàm trừ cả phần lẻ quán bớt (đúng tiền thật khách đưa),
  nên trước/sau hoàn có thể lệch thêm ≤ 999đ so với `da_tra`. Đó là hành vi của hàm có sẵn (cùng trần hoàn ở quầy) — không sửa.
- Đột biến: lấy `tong` thay vì sau hoàn; bỏ `Math.max(0, …)`.

## Phần 5 — dòng `hoa_don[]` `loai: "diem_thu_hoi"`
- **Nguồn (sổ điểm thật):** dòng `pos_point_transactions` `type = 'adjust'`, `order_id = đơn`, `points < 0`, `customer_phone = SĐT đơn`. Loại dòng này
  dành RIÊNG cho trừ điểm theo đơn (`server/routes/orders.js:2154` — huỷ / xoá; `server/utils/diemThat.js:166-191` `truDiemHoan` — duyệt hoàn, hoàn có
  duyệt, đền bù, kết thúc gói). N = −Σ points. N = 0 → KHÔNG có dòng. Đơn cũ không có dòng sổ → không có dòng.
- **Chỗ thêm:** `dongHoaDonKhach` (`server/utils/dongHoaDon.js:60-64`) — một câu đọc, rồi chèn dòng vào danh sách đã dẹt. KHÔNG đụng `detTo` phần cũ,
  KHÔNG đụng hàm quầy `client/src/utils/hoaDon.js` → tờ in không đổi.
- **Q2 (chữ + chỗ đặt):** dòng "Cộng đơn này" (`diem_cong`) của tờ đã là số RÒNG (đã trừ phần thu lại — `server/routes/hoaDon.js:49-70` `dungDiem`), và
  "Điểm hiện có" cũng đã tính. Nên dòng mới chỉ GIẢI THÍCH, không được làm khách tưởng bị trừ thêm. Đề xuất:
  `{ loai: 'diem_thu_hoi', trai: 'Điểm quán thu lại', phai: '-N', ghi_chu: 'Đã trừ trong điểm của đơn này' }` (chữ chung — sổ điểm thu lại do huỷ / xoá,
  duyệt hoàn, hoàn có duyệt, đền bù, kết thúc gói, nhận điểm mã bill của đơn đã hoàn; "khi hoàn / huỷ" sẽ sai với đền bù / kết thúc gói — soát kế hoạch),
  đặt NGAY TRƯỚC dòng `diem_co`. Quán ẩn mục ĐIỂM THƯỞNG trên bill (tờ không có dòng `diem_*`) → KHÔNG thêm dòng (theo đúng cài đặt ẩn của quán).
  Số theo cách viết điểm của bill (`-` và dấu chấm hàng nghìn — gọi lại `dinhDangSo` của hàm quầy đã nạp, không viết hàm số thứ hai).
- A (chọn): chèn trong `dongHoaDonKhach` (~10 dòng). B: thêm khoá vào `dungDiem` của quầy → đổi dữ liệu bill quầy (`/hoa-don/:id`) → bỏ.
- Đột biến: bỏ lọc `order_id` (lấy điểm trừ của đơn khác); bỏ `points < 0`; luôn thêm dòng khi N = 0.

## Phần 6 — `hoa_don[]` dòng `mon` thêm `nhan_uu_dai`
- **Nguồn = giá LƯU trong đơn**, không tính lại theo hôm nay: cột `pos_order_items` `unit_price` (gốc), `flash_unit_price` (giá Giờ vàng — ghi ở
  `server/routes/orders.js:829-834`), `dot_unit_price` + `ten_dot` (đợt, tên LÚC bán — `orders.js:951-956`, `server/nang_cap/087_dot_giam.js:5`),
  `tier_unit_price` (giá CUỐI sau đợt + hạng — `orders.js:954`), `pos_orders.customer_tier` (tên hạng lúc bán — đã dùng ở `routes/hoaDon.js:160`).
  Dòng hàng của tờ đi đúng thứ tự `ORDER BY id` (cùng cách `dongTheCua`, `dongHoaDon.js:30-38`) → ghép theo vị trí, như dòng thẻ.
- **Các loại có nhãn (Q3 — chữ mẫu, bạn duyệt chữ):** X = làm tròn (gốc − giá cuối) × 100 ÷ gốc.
  | Dữ liệu của dòng | Nhãn đề xuất |
  |---|---|
  | `flash_unit_price` < gốc (Giờ vàng — khi Giờ vàng thì đơn không có hạng, `orders.js:844`) | `Giờ vàng −X%` |
  | có `dot_unit_price` + `ten_dot`, không giảm hạng thêm | `Ưu đãi <tên đợt> −X%` (cùng chữ "Ưu đãi {ten}" của dòng đợt trên bill — `client/src/utils/chuKhach.js:19`) |
  | có đợt VÀ hạng giảm thêm (`tier_unit_price` < `dot_unit_price`) | `Ưu đãi <tên đợt> + hạng <tên hạng> −X%` (X tổng so với giá gốc) |
  | chỉ hạng (`tier_unit_price` < gốc, không đợt) | `Giá hạng <tên hạng> −X%` |
  | không giảm / dòng 0đ (lấy từ gói) / thẻ · gói · nạp · gift / đơn cũ thiếu cột | KHÔNG có khoá `nhan_uu_dai` |
- KHÔNG có nhãn: **chương trình** (CT-1a chỉ hiển thị, không giảm giá dòng — `orders.js` không đọc chương trình); **mã giảm 1 món / voucher** (giảm
  không ghi xuống dòng — `tienDaTra.js:9-11` đã ghi giới hạn này; nằm ở dòng "Giảm mã / quà" của tờ).
- Dòng topping (`+ tên x2`): đề xuất dùng CÙNG một vị từ cho mọi dòng `mon` (topping có giá giảm thì cũng có nhãn) — một luật, không ngoại lệ.
- Chữ dài nhất ~40 ký tự (tên đợt ≤ 60 ký tự — `dotGiam.js` `TEN_TOI_DA`) — App tự xuống dòng; không cắt.
- **Chỗ thêm:** `dongHoaDon.js` — mở rộng câu đọc của `dongTheCua` thành một câu đọc dòng hàng chung (product_id + các cột giá), sinh `nhan[i]`, `detTo`
  nhận thêm mảng nhãn và chỉ GẮN khoá khi có (dòng cũ giữ nguyên 6 khoá). ~20 dòng.
- A (chọn): tính ở máy chủ trong `dongHoaDon.js` (App-only). B: thêm vào `client/src/utils/hoaDon.js` (hàm quầy) → đổi dữ liệu tờ quầy + phải build
  `dist` + đụng file TIEN-THUA-2 đang sửa → bỏ. (Phạm vi có `client/src/utils/hoaDon.js` nhưng kế hoạch KHÔNG cần đụng.)
- Phép tính % chỉ để HIỂN THỊ, cùng cách làm tròn `pt` ở `routes/kh/index.js:78` (`Math.round((gốc − giá) × 100 ÷ gốc)`). Không gom thành hàm chung
  (hàm kia là closure trong `uuDaiKhach`; gom sẽ đụng thêm `/menu`) — ghi Phát hiện nếu chat muốn gom sau.
- Đơn sàn (KENH-1a): dòng hàng không ghi cột Giờ vàng / hạng / đợt (`server/kenh/duLieu.js:105` — soát kế hoạch xác nhận) → tự không có nhãn; có ca thử.
- `mon[].don_gia` của `chiTietDon` (`donApp.js:569-571`) đã đọc giá Giờ vàng / hạng của dòng — KHÔNG đổi.
- Đột biến: nhãn lấy giá hôm nay (đọc `pos_products.price` thay cột đơn); bỏ điều kiện "< gốc" (nhãn cho dòng không giảm); tên đợt đọc từ đợt hiện tại.

## Phần 7 — hợp đồng + thư App KH
- `HOP_DONG_API_KH.md`: `PHIEN_BAN` 66 → **67 (số tạm — chat chốt khi gộp; CT-1b, TIEN-THUA-2 cũng tăng)**, `NGAY`, dòng bảng `/menu`, `/voucher`, `/don`,
  `/don/:ma`; khối máy đọc (`data[].uu_dai_dot` /menu, `data[].nguon` /voucher, `don.da_tra_sau_hoan`); mục "Ghi chú v67" (6 thứ + chữ nhãn + che SĐT +
  Q4 đơn huỷ); nhật ký v67 cuối file. `data[].co` của `/menu` để `null` ở món một cỡ → `co[].uu_dai_dot` chỉ ghi bằng chữ (như v56 `co[].uu_dai`).
  `don.giao.nguoi_nhan` / `sdt_nhan_che`: `giao` có thể `null` → ghi bằng chữ + bài thử riêng (khối máy đọc chỉ ghi đường luôn có mặt).
- `cong_cu/thu_HOPDONG_KH.js`: thêm một phép v67 (khối máy đọc có 3 đường mới, "Ghi chú v67" đủ ý, nhật ký v67, PHIEN_BAN ≥ 67) — ĐỎ trên hợp đồng gốc.
- `viec/KH-THEM-TT-1/THU_APPKH.md`: thư nháp cho App KH (chat chuyển khi gộp).

## Ảnh hưởng (LUAT §9) — rà bằng grep trong lượt này
- **ĐỔI:** `server/routes/kh/index.js` (monKhach, co[]), `server/utils/donApp.js` (giaoChoApp, chiTietDon), `server/utils/dongHoaDon.js`
  (dongHoaDonKhach, detTo), `server/routes/thanh-toan.js` (CHỈ thêm `cheSdt` vào `module.exports`), `HOP_DONG_API_KH.md`, `cong_cu/thu_HOPDONG_KH.js`, bài thử mới.
- **PHẢI GIỮ NGUYÊN:**
  - Tờ in quầy + in lại: `client/src/utils/hoaDon.js` KHÔNG sửa; `routes/hoaDon.js` `dungHoaDon` KHÔNG sửa thân → `GET /api/pos/hoa-don/:id` y nguyên.
  - `dongHoaDonKhach` chỉ có MỘT nơi gọi: `server/utils/donApp.js:585` (grep `dongHoaDonKhach` trong `server/`) → đổi chỉ chạm App.
  - `giaoChoApp` chỉ ở `donApp.js` (tomDon). Màn quầy đọc giao từ `server/utils/donQuay.js:45-59` (câu riêng) → không đổi.
  - `uuDaiKhach` chỉ trong `routes/kh/index.js`; `uu_dai`, `gia_dot`, `gia_hang`, `uu_dai_gv_sap` không đổi giá trị.
  - `daTraSauHoan` KHÔNG sửa (chỉ gọi) → trần hoàn / đền (`tienDaTra.js:86`, `damages.js:226`) y nguyên.
  - Đối soát, sao lưu – khôi phục, giả lập quầy: không đụng bảng / cột / khoá Cài đặt nào; không mã lỗi mới; không cửa mới.
  - `hoa_don[]` cũ: mọi dòng giữ nguyên 6 khoá + thứ tự; chỉ THÊM khoá `nhan_uu_dai` (dòng mon có giảm) và chèn dòng `diem_thu_hoi` (đơn có thu lại).
  - App bản cũ: hợp đồng "Ghi chú v6" (`HOP_DONG_API_KH.md:840-847`) ghi "App bỏ qua `loai` lạ nhưng vẫn vẽ `trai` / `phai`" → App cũ sẽ VẼ dòng
    `diem_thu_hoi` như một dòng chữ thường ("Điểm thu lại khi hoàn / huỷ đơn  -N") — chữ tự đứng được, không vỡ. Khoá `nhan_uu_dai` lạ → App cũ không đọc.
    Hợp đồng v6 cũng hứa `hoa_don[]` "KHÔNG có … SĐT" — giữ đúng: SĐT người nhận (đã che) nằm ở khối `giao`, không vào `hoa_don[]`.

## Ca thử ↔ nghiệm thu (`cong_cu/thu_KHTHEMTT1.js` mới, khuôn `thu_HDKH1.js`: kho tạm libsql thật, route thật, `--goc` cho đột biến)
| # | Nghiệm thu | Ca |
|---|---|---|
| 1 | `uu_dai_dot` | (1a) món có đợt + Giờ vàng rẻ hơn đang chạy → `uu_dai` = giá Giờ vàng, `uu_dai_dot.gia` = `gia_dot` từng đồng, `hang[]` = `gia_hang` (luật B); (1b) món chỉ Giờ vàng → `uu_dai_dot` null, `uu_dai` ≠ null; (1c) món không đợt không Giờ vàng → null; (1d) `co[]` mỗi cỡ có `uu_dai_dot` theo giá cỡ; (1e) KHÔNG token và CÓ token hạng → cùng đúng |
| 2 | `/voucher` `nguon` | phép trong `thu_HOPDONG_KH.js` (khối máy đọc có `data[].nguon`; cửa thật trả) |
| 3 | `nguoi_nhan`, `sdt_nhan_che` | (3a) đơn giao có chuyến → tên đúng, SĐT "096****555", KHÔNG chứa chuỗi SĐT đầy đủ ở BẤT KỲ đâu trong JSON của `/don/:ma`; (3b) `ten_nhan`/`sdt_nhan` rỗng → null, 200 (cột NOT NULL — `021_giao_hang.js:28-29` — nên "không có" chỉ có dạng chuỗi rỗng); (3c) SĐT sai dạng (dữ liệu cũ) → chỉ "****" + 3 số cuối; (3d) đơn App chưa trả (giao từ thân) → null, null; (3e) `GET /don` danh sách có cùng giá trị; (3f) đơn không giao → `giao` null như cũ |
| 4 | `da_tra_sau_hoan` | (4a) đơn không hoàn → = `da_tra`; (4b) một khoản hoàn ngoài máy (tiền mặt) → = da_tra − khoản (số tính tay); (4c) hoàn hai lần → trừ cả hai; (4d) hoàn vượt (dữ liệu lệch) → 0, không âm; (4e) đơn App chưa trả → 0 |
| 5 | `diem_thu_hoi` | (5a) đơn có khoản hoàn có duyệt (đi `truDiemHoan` thật) → đúng một dòng `-N`, đứng trước `diem_co`; (5b) đơn HUỶ (đường huỷ thật — `truDiemDon`) → có dòng; (5c) đền bù vào tài khoản (`damages.js` → `truDiemHoan`) → có dòng; (5d) đơn không thu lại điểm → không có dòng; (5e) điểm trừ gắn ĐƠN KHÁC của cùng khách không lọt vào; (5f) đơn cũ không sổ → không có; (5g) quán ẩn mục điểm → không có dòng |
| 6 | `nhan_uu_dai` | (6a) dòng Giờ vàng → "Giờ vàng −50%"; (6b) dòng đợt → "Ưu đãi <tên LÚC bán> −X%" — sau khi ĐỔI tên đợt + đổi giá món trong `pos_products` nhãn KHÔNG đổi; (6c) đợt + hạng; (6d) chỉ hạng; (6e) dòng không giảm / thẻ / đơn cũ (cột null) → KHÔNG có khoá; (6f) dòng topping có giảm → có nhãn; (6g) đơn sàn → không nhãn. Đơn mẫu tạo qua `POST /orders` thật (không chèn tay giá dòng) để dữ liệu đúng như quầy ghi |
| K5 | tờ in + `hoa_don[]` cũ giữ nguyên | (K5-in lại) tờ in lại vẽ từ CÙNG `GET /api/pos/hoa-don/:id` + hàm quầy không sửa → K5b khoá cả bản in lại; thêm ca: hàm quầy `dungHoaDon(…, { inLai: true })` trên đơn mẫu vẫn có dòng `IN LẠI · LẦN n` và không có khoá mới; (K5a) với mọi đơn mẫu: `hoa_don[]` bỏ khoá `nhan_uu_dai` + bỏ dòng `diem_thu_hoi` = bản dẹt độc lập từ HÀM QUẦY (`client/src/utils/hoaDon.js` qua `GET /api/pos/hoa-don/:id`, khuôn HDKH1); (K5b) `GET /api/pos/hoa-don/:id` không có khoá mới nào (danh sách TRẮNG khoá `mon[]`); (K5c) mọi trường cũ của `/menu` món + `/don/:ma` giữ nguyên giá trị (so danh sách trắng khoá cũ ⊂ khoá mới, giá trị bằng) |
| Bảo mật | khách A đọc đơn khách B | (S1) token khách B gọi `/don/<mã đơn A>` → 404 `KHONG_THAY_DON` (hành vi đang có — "như không có", hợp đồng "Chung"; phiếu ghi 403 theo LUAT §4 nhưng KHÔNG đổi mã đang chạy — Q5); (S2) JSON `/don/:ma` không chứa `sdt_nhan` thô, không giá vốn (`cost`), không SĐT khách khác |

Không có ca "hai người cùng bấm": việc chỉ ĐỌC (không ghi tiền / ví / điểm).

## Đột biến (`viec/KH-THEM-TT-1/dot_bien.py`, mỗi đột biến một dòng, tên viết thẳng)
- `VS-UUDAIDOT-GV` — truyền `gv` vào `uu_dai_dot` (lỡ chọn Giờ vàng) → 1a đỏ.
- `BV-UUDAIDOT` — bỏ khoá `uu_dai_dot` → 1a–1d đỏ.
- `VS-SDT-THO` — `sdt_nhan_che` = SĐT thô → 3a đỏ. `VS-SDT-NGAN` — bỏ luật `< 7 → null` → 3c đỏ.
- `VS-DATRA-TONG` — `da_tra_sau_hoan` = `tong` → 4b đỏ. `VS-DATRA-AM` — bỏ `Math.max(0, …)` → 4d đỏ.
- `VS-THUHOI-DONKHAC` — bỏ lọc `order_id` → 5e đỏ. `VS-THUHOI-0` — thêm dòng cả khi N = 0 → 5d đỏ. `VS-THUHOI-AN` — thêm dòng cả khi quán ẩn mục điểm → 5g đỏ.
- `VS-NHAN-GIAHOMNAY` — nhãn tính từ `pos_products.price` → 6b đỏ. `VS-NHAN-KHONGGIAM` — bỏ điều kiện "< gốc" → 6e đỏ. `VS-NHAN-TENMOI` — tên đợt đọc từ
  `pos_dot_giam` hiện tại → 6b đỏ. (Bỏ `VS-NHAN-THUTU` của bản nháp: dòng Giờ vàng thật không bao giờ có `tier_unit_price` — `orders.js:843`, `uuDai.js:85-93`.)
- `BV-NHAN` — bỏ khoá `nhan_uu_dai` → 6a–6d đỏ. `VS-K5-DOIDONG` — đổi `ghi_chu` của dòng mon thành nhãn (đè dữ liệu cũ) → K5a đỏ.
- Đối chứng: bản chưa đột biến XANH; luật sập: bài sập / không in dòng tổng ≠ BẮT.

## Luồng hợp lệ phải KHÔNG bị chặn / KHÔNG đổi (K5)
- `/menu` khách chưa đăng nhập (không token) và có token — vẫn 200, đủ trường cũ.
- Đơn quầy (không giao, không hoàn) — `/don/:ma` vẫn 200, `hoa_don[]` y nguyên.
- Đơn App chưa trả, đơn huỷ trước khi trả — `/don/:ma` 200 (không đơn thật: `hoa_don: []` như cũ).
- Đơn sàn (KENH-1a) qua `/don/:ma` nếu có SĐT — tờ y nguyên.
- Dựng hoá đơn lỗi → vẫn `[]` (try/catch `hoaDonCua`, `donApp.js:583-590`) — câu đọc mới nằm TRONG `dongHoaDonKhach` nên lỗi của nó cũng rơi vào catch đó.

## Bài thử cũ cần chạy lại (gọi `dongHoaDonKhach` trực tiếp — soát kế hoạch)
- `cong_cu/thu_CHUKHACH1.js:314`, `thu_GIAMDOT1.js:497`, `thu_GIAOMA1.js:389`, `thu_LOINHO1.js:469` (so `JSON.stringify` cả đầu ra). Đơn mẫu của chúng có
  dòng giảm (đợt / Giờ vàng) → khoá `nhan_uu_dai` mới có thể làm bài so NGUYÊN đầu ra đỏ. Đỏ thì là "bài cũ khoá đúng danh sách" (LUAT §6.7) hoặc bài
  sửa thường (§6.8) — chạy bản GỐC trên code mới trước khi xếp (§6.9); nếu cần `## Bài thử cũ sửa` thì hỏi một lần.

## Đường song song (K4)
- `giaoChoApp` có hai nhánh (đơn thật / đơn chưa có đơn thật) → cả hai thêm khoá.
- `uuDaiKhach` gọi ở 2 chỗ (món, cỡ) → cả hai thêm `uu_dai_dot`. `uuDaiGvSap` không liên quan.
- Dòng `the` và `mon` đều từ `to.mon` trong `detTo` → nhãn CHỈ gắn dòng `mon` (thẻ không có giá đợt / hạng).
- `GET /don` (danh sách) dùng chung `tomDon` → `giao` mới có ở cả danh sách; `da_tra_sau_hoan` CHỈ ở chi tiết (đặt trong `chiTietDon`, như `tra_qua_chao_mung`).

## Ngân sách (ước lượng)
| File | Dòng |
|---|---|
| `server/routes/kh/index.js` | +2 |
| `server/utils/donApp.js` | +8 |
| `server/utils/dongHoaDon.js` | +30 |
| `server/routes/thanh-toan.js` | +1 (export) |
| `HOP_DONG_API_KH.md` | +35 |
| `cong_cu/thu_HOPDONG_KH.js` | +10 |
| `cong_cu/thu_KHTHEMTT1.js` | ~260 |
| `viec/KH-THEM-TT-1/dot_bien.py`, `THU_APPKH.md` | ~80 |
| **Tổng** | **~425** (< 600, không cần tách) |

## Soát kế hoạch (agent phụ chỉ đọc, 4 câu) — đã sửa theo
- (1) Phạm vi: mọi file trong Phạm vi; ba điểm căng đã đưa vào Q2 (App cũ vẽ dòng lạ), Q5 (403/404), Phần 6 (% hiển thị).
- (2) Ngắn hơn: dùng `cheSdt` của `thanh-toan.js` (3 + 3, không bao giờ trả số đủ) → bỏ luật bọc "< 7 → null". Đã đổi Q1 + Phần 3.
  Gợi ý gộp bài thử vào `thu_HDKH1.js`: KHÔNG theo — bài mới riêng để có `SỐ CA` riêng và đột biến chạy từng tên (`--goc`), không làm đổi số ca bài cũ.
- (3) Ca thiếu: thêm in lại (K5), đường huỷ / đền bù của `diem_thu_hoi` (5b, 5c), quán ẩn mục điểm (5g), topping (6f), đơn sàn (6g); `nguon` null của
  voucher cũ: bài hợp đồng chỉ kiểm khoá CÓ MẶT (giá trị null vẫn đạt) — sẽ xác nhận khi chạy.
- (4) Đường song song: hàm che 3 + 3 ở `thanh-toan.js:21`; chữ "khi hoàn / huỷ" sai với đền bù / kết thúc gói → đổi chữ chung; đơn sàn không ghi cột giá.
  4 bài cũ gọi `dongHoaDonKhach` trực tiếp → chạy lại (mục riêng ở trên).
- Khẳng định (a)(b)(c)(d) đúng; (b) kéo theo bỏ đột biến `VS-NHAN-THUTU` (dựa trên dữ liệu không thể có).

## Câu hỏi cần chủ quán duyệt (mỗi câu kèm đề xuất)
- **Q1 — dạng che SĐT người nhận.** Đề xuất: dùng lại hàm che của màn QR quầy → "096****555" (3 số đầu + 3 số cuối như ví dụ phiếu, ký tự che là `****`;
  không bao giờ ra số đủ). Muốn đúng ký tự "•••" thì phải viết hàm che thứ ba — mình không đề xuất.
- **Q2 — chữ dòng thu lại điểm.** Đề xuất: "Điểm quán thu lại   -N", dòng nhỏ dưới "Đã trừ trong điểm của đơn này", đặt ngay trước "Điểm hiện có".
  Lý do: số "Cộng đơn này" trên bill đã là số sau khi trừ — dòng mới chỉ giải thích, không được trông như bị trừ thêm. Có ở MỌI lần quán thu lại điểm của đơn
  (huỷ, hoàn, đền bù, kết thúc gói). Quán ẩn mục điểm trên bill → không hiện dòng này. Lưu ý: App bản cũ (theo hợp đồng v6) vẫn VẼ dòng này như một dòng
  chữ thường — đọc vẫn hiểu, không vỡ.
- **Q3 — chữ nhãn ưu đãi từng món** (bảng ở Phần 6): "Giờ vàng −50%" · "Ưu đãi <tên đợt> −20%" · "Ưu đãi <tên đợt> + hạng Vàng −28%" · "Giá hạng Vàng −10%".
  Mã giảm / voucher / chương trình KHÔNG có nhãn món (không ghi xuống dòng). Topping có giảm cũng có nhãn.
- **Q4 — `da_tra_sau_hoan` của đơn ĐÃ HUỶ.** Đề xuất: làm đúng phiếu (dùng hàm có sẵn — chỉ trừ khoản hoàn có duyệt), hợp đồng ghi App đọc
  `hoan_vao_tai_khoan` + `hoan_ngoai[]` cho đơn huỷ như hiện nay. Không thêm quy tắc tiền mới.
- **Q5 — khách A đọc đơn khách B.** Phiếu ghi 403; cửa đang trả **404 `KHONG_THAY_DON`** ("như không có" — không lộ đơn tồn tại, hợp đồng mục Chung, phiếu F3
  của KH-MUA-1). Đề xuất: GIỮ 404 (đổi thành 403 vừa lộ "đơn này có thật" vừa đổi mã App đang dùng); bài thử khoá ca này = 404.
