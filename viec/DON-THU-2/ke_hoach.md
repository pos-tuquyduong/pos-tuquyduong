# DON-THU-2 — kế hoạch (CHỜ CHỦ QUÁN DUYỆT)

## Tóm tắt bằng lời thường

Nút **"Đánh dấu đơn thử"** = **Huỷ đơn** chạy đúng con đường huỷ đã có (trả ví, điểm, voucher, gói, kho y như huỷ), cộng ba chỗ khác:
1. chỉ chủ quán, gõ **PIN chủ quán**;
2. **tiền mặt / chuyển khoản tay của đơn KHÔNG đẩy vào ví khách, không lấy tiền ra két** — đơn thử coi như **chưa từng bán** trong két và
   sổ chuyển khoản (Câu hỏi 1); chỉ phần khách trả bằng **ví** mới trả lại ví;
3. đơn vẫn nằm trong danh sách, mang nhãn **"Đơn thử"** + ai đánh dấu, lúc nào; không tính vào báo cáo, Đối soát; **phí Ahamove đã trả vẫn
   giữ** và hiện dòng riêng "Phí giao đơn thử".

Không đổi cấu trúc dữ liệu: đơn thử = đơn `cancelled` có `huy_ly_do_ma = 'don_thu'`; ai / lúc nào = `cancelled_by` / `cancelled_at` sẵn có
(nhatKyDon.js dòng 4–6: "giờ huỷ / lý do huỷ đã nằm sẵn trong pos_orders — không ghi lại").

## Code đã đọc (lượt này)

| Chỗ | Đọc thấy |
|---|---|
| `server/routes/orders.js:1795–1963` PUT `/:id/cancel` | giao dịch; cổng duy nhất `UPDATE … WHERE id = ? AND status = 'completed'` + `changes !== 1` → 400 `DON_KHONG_HUY_DUOC` (dòng 1847–1859); rồi giao (`chotHuyGiao`), kho (`huyPhieuBan`), `hoanVi`, `traLuotMa`, `truDiemDon`, gói mua / gói lấy, thẻ hội viên, yêu cầu hoàn chờ |
| `orders.js:1759–1779` `hoanVi` | `huy` có → hoàn TOÀN BỘ (ví + tiền mặt + CK) vào ví; khách lẻ → `pos_hoan_tien_mat` (tiền ra két) |
| `orders.js:1781–1789` `LY_DO_HUY` / `docLyDoHuy` | mã lạ → null → 400 `LY_DO_BAT_BUOC` (nên mã `don_thu` KHÔNG lọt qua nút Huỷ thường nếu không thêm vào `LY_DO_HUY`) |
| `orders.js:143` | GET `/orders` đếm `cancelled_count` |
| `server/utils/pinChuQuan.js:56–67` `kiemPinChuQuan` | trả `{ loi: [status, code, lời] }`; tự ghi bộ đếm — gọi NGOÀI giao dịch (khuôn `goi-nap.js:22–27`, `in.js:37–42`) |
| `server/utils/doiSoat.js:129–149` `tienTheoSo` | két / CK = bán (mọi đơn theo NGÀY TẠO, kể cả đơn đã huỷ) + thu nợ + nạp tay − trả ra (huỷ cũ `huy_ly_do_ma IS NULL` + `pos_hoan_tien_mat`) |
| `doiSoat.js:151–192` `tongHop` | "Huỷ đơn — hoàn vào tài khoản" = refund của đơn `huy_ly_do_ma IS NOT NULL`; số câu SQL bị khoá (thu_DOISOAT1 H2) |
| `server/utils/giaoHang.js:426–447` `kiemHuyDonGiao` | chặn chuyến đang sống / đã giao (`DANG_GIAO_KHONG_HUY`), đơn giao không tài khoản trả tiền mặt |
| `giaoHang.js:473–482` `donGiaoDangChay`, `dongChuyenKhiHoan` | chuyến còn ở Ahamove (`SONG`, dòng 49) / đóng chuyến chưa chạy (moi, dang_pha, chuyen_huy, giao_loi) + nhả mã |
| `giaoHang.js:873–896` `doiSoatGiao` | `phi_that` cộng mọi chuyến đã chạy BẤT KỂ trạng thái đơn → phí đơn thử tự được giữ |
| `server/routes/reports.js:34, 273` | đếm đơn huỷ `status = 'cancelled' OR 'refunded'` |
| `server/utils/giuCho.js:156–190`, `congQr.js:9` | phiên thanh toán ghi `nguon` ∈ payos · sepay · tingee · tay · tien_mat · tai_khoan; `TEN_CONG = { payos, sepay, tingee }` |
| `server/utils/donThu.js:82–92` (KH-SDT-1) | `tienMatTheoNgay` chép CÙNG công thức két của `tienTheoSo` — đường song song (xem K4) |
| `server/utils/donApp.js:533` | App thấy `ly_do_huy = LY_DO_HUY[ma] ?? null` → đơn thử hiện "Đã huỷ", không lý do |
| `client/src/pages/Orders.jsx:82, 718–740` | nút Xử lý sự cố + Huỷ đơn ở chi tiết đơn; `client/src/components/HoiPin.jsx` = ô PIN chung |

## Phần 1 — máy chủ: đường đánh dấu

**A (chọn).** Dùng LẠI chính thân route huỷ: đổi `async (req, res) => {…}` của PUT `/:id/cancel` thành hàm có tên `huyDon(req, res, thu)`
(thân KHÔNG dời chỗ — để chồng ít nhất với HUY-LIEN-2), route mới:
```
PUT /api/pos/orders/:id/don-thu  { pin }   — authenticate → owner (403 CHI_CHU_QUAN) → kiemPinChuQuan (lỗi PIN chung) → huyDon(req, res, true)
```
Trong thân huỷ chỉ thêm các vế `thu`:
- lý do = `LY_DO_THU` cố định `{ ma: 'don_thu', chu: 'Đơn thử', thu: true }` (KHÔNG thêm vào `LY_DO_HUY` → nút Huỷ thường không gửi được mã này);
- sau cổng `laDonNap`: `chanDanhDauThu(tx, order)` → 409 nếu
  - có phiên thanh toán của đơn là **QR cổng** (`cach = 'payos'` — QR động payOS / SePay / Tingee) HOẶC `nguon` thuộc `TEN_CONG`:
    `DON_THU_TIEN_CONG` "Đơn có tiền khách chuyển qua cổng thanh toán — dùng Huỷ đơn". Vế `cach` cần vì "xác nhận tay" chạy được trên phiên QR
    cổng (`thanh-toan.js:133` nhận `cach === 'payos'`, `:140` chốt với `nguon = 'tay'`) — webhook trễ / mất mà tiền thật đã về qua cổng (soát
    kế hoạch bắt). Chỉ phiên `cach = 'ck_tay'` (QR tĩnh / CK tay) và tiền mặt mới cho đánh dấu;
  - chuyến còn ở Ahamove (`donGiaoDangChay`): `HUY_CHUYEN_TRUOC` (cùng mã với xoá đơn);
- giao: KHÔNG gọi `kiemHuyDonGiao` (nó chặn chuyến đã giao xong — đơn thử đã giao thật vẫn phải đánh dấu được); thay bằng
  `dongChuyenKhiHoan(tx, id, now, 'Đơn thử')` sau cổng trạng thái (thêm tham số lý do có mặc định cũ). Chuyến đã chạy (xong / đã đóng) giữ
  nguyên → phí Ahamove giữ trong sổ phí giao;
- `hoanVi`: `huy.thu` → chỉ phần VÍ (ví khách + ví mẹ) trả lại ví; tiền mặt / CK KHÔNG vào ví, KHÔNG ghi `pos_hoan_tien_mat` (2 dòng trong `hoanVi`);
- `truDiemDon(…, 'Đơn thử')`, `traLuotMa`, gói, thẻ, yêu cầu hoàn chờ, kho: GIỮ NGUYÊN lời gọi của huỷ (cùng hàm, không chép).
- trả `{ success, message: 'Đã đánh dấu đơn thử', hoan }`.

Hàm chung mới `server/utils/danhDauThu.js` (~30 dòng): `LY_DO_THU`, `chanDanhDauThu(tx, order)`, `sqlKhongThu(bi_danh)` = MỘT vị từ
`COALESCE(<o>.huy_ly_do_ma, '') <> 'don_thu'` cho mọi câu đếm (Đối soát, báo cáo, danh sách).

**B (loại).** Trạng thái mới `'test'` hoặc cột mới qua bước nâng cấp: mọi chỗ đang so `status` (grep `'cancelled'` ra 20 chỗ ở server:
hàng đợi in, đơn App, gói, xoá đơn, mã bill, bất biến Đối soát…) phải sửa theo → K4 rất rộng, thêm một bước DB. Đơn thử = đơn đã huỷ
nên mọi luật "đơn huỷ" (không in, không thu nợ, không nhận mã bill — `signup-codes.js:64`, bất biến `bat_bien.js`) tự áp dụng.

Ước lượng: `orders.js` ~25 dòng đổi, `danhDauThu.js` ~30 dòng mới, `giaoHang.js` ~8 dòng.

## Phần 2 — không tính doanh thu / báo cáo / Đối soát

Doanh thu, báo cáo ngày, sổ sách, điểm, ví "chi" đều lọc `status = 'completed'` (reports.js 33–41, 133–151, doiSoat.js 155, 213) → đơn thử
(đã `cancelled`) tự ra khỏi. Còn phải sửa những câu tính CẢ đơn huỷ:

| Chỗ | Sửa | Vì sao |
|---|---|---|
| `doiSoat.js tienTheoSo` — "bán" (theo ngày tạo) và "thu nợ" | `AND sqlKhongThu('o')` / bỏ dòng thu của đơn thử | đơn thử không có tiền mặt / CK vào két (Câu hỏi 1) |
| `doiSoat.js tongHop` — "Huỷ đơn — hoàn vào tài khoản" | bỏ đơn thử | đơn thử không phải huỷ; ví "chi" đã không tính nó nên trả ví cũng không tính — hai vế cân |
| `giaoHang.js doiSoatGiao` | thêm `don_thu: { so_don, phi }` = phí Ahamove đã chạy + phí huỷ của đơn thử (vẫn nằm trong `phi_that`, tiền thật đã chi) | nghiệm thu "dòng riêng Phí giao đơn thử" |
| `reports.js` 32, 34 (tổng quan: tổng đơn, đơn huỷ), 132 (bán theo kỳ: số đơn), 147 (tổng: số đơn), 271, 273 (nhân viên: số đơn, đơn huỷ), 350 (mã giảm theo ngày: số đơn) | thêm `sqlKhongThu` vào các `COUNT(*)` / đếm huỷ | "không tính báo cáo" — `COUNT(*)` chỉ lọc ngày nên đếm cả đơn thử (soát kế hoạch bắt; Reports.jsx 199, 375 hiện các số này) |
| `doiSoat.js soSach` (Báo cáo sổ sách) | không sửa riêng — `tien_vao` dùng `tienTheoSo` nên tự theo | ca D9 khoá |
| `giaoHang.js doiSoatGiao` `don_huy` | bỏ đơn thử khỏi danh sách "đơn huỷ" (đã có dòng `don_thu` riêng) | khỏi hiện hai lần |
| `client/src/components/DoiSoat.jsx` | dòng "Phí giao đơn thử" | |

Không thêm câu SQL mới vào Đối soát (H2 khoá số câu) — chỉ thêm điều kiện vào câu có sẵn, `doiSoatGiao` đọc thêm cột `o.huy_ly_do_ma`.

`orders.js:142–143` (`todayStats` của GET `/orders`) KHÔNG sửa: không màn nào đọc (grep `todayStats` / `cancelled_count` trong
`client/src/` không ra) — soát kế hoạch đề nghị bỏ.

Đường song song KHÔNG sửa (ghi rõ): `donThu.js:86–92` (màn Dọn dữ liệu thử, phiếu Cấm đụng) vẫn tính tiền mặt đơn thử vào két → khi dọn
nó coi xoá đơn thử là "đổi két đã đếm" và GIỮ đơn lại — an toàn (giữ thừa, không xoá nhầm). Ghi Phát hiện.
`doiSoat.js phepXacNhanTay` vẫn liệt kê CK xác nhận tay của đơn thử ở CẦN XEM (vàng, không đỏ) — vô hại, ghi Phát hiện.

Đã rà, KHÔNG cần sửa (đơn thử = `cancelled` nên tự đúng): hàng đợi in `hangDoiIn.js:25`, `donApp.js:58–59`, `donQuay.js:50`, `products.js:317`,
nợ `customers.js:179`, `refunds.js:121`, mã bill `signup-codes.js:64`. Bất biến `bat_bien.js` (I1, I6, I7, I8, I11, I13–I15, I18, I19) không
có vế nào đòi huỷ HUY-1 phải hoàn hết tiền mặt / CK — đơn thử không làm đỏ (soát kế hoạch đọc từng bất biến; bài thử khoá bằng D6).
`khachMoi.coDonChuaHuy` (khachMoi.js:39–41) bỏ đơn huỷ → SĐT chỉ có đơn thử lại là "khách mới" (ưu đãi đơn đầu, quà chào mừng) — giống huỷ
thường, đúng ý "coi như chưa bán".

## Phần 3 — màn quầy

- `client/src/utils/api.js`: `ordersApi.danhDauThu(id, pin)`.
- `Orders.jsx` chi tiết đơn: nút **"Đánh dấu đơn thử"** chỉ hiện cho chủ quán, đơn `completed`, không phải đơn nạp; bấm → `HoiPin` (ô PIN chung)
  với lời báo trước: "Đơn không tính doanh thu; ví / điểm / voucher / gói trả lại, hàng về kho; tiền mặt / CK không trả ai — đơn coi như
  chưa bán. Không hoàn tác." Đơn thử: nhãn trạng thái **"Đơn thử"** (thay "Đã hủy") + dòng "Đánh dấu bởi … lúc …".
- `Orders/DanhSachDon.jsx`: nhãn "Đơn thử" trong danh sách.
- `(cd client && npm run build)` → `client/dist/`.
- Bản mẫu `ban_mau_pos/` ngoài Phạm vi → không sửa; ghi Phát hiện để chat thêm mục vào `DAC_TA.md` (như HUY-1).

Ước lượng client ~35 dòng.

## Phần 4 — App KH (đề xuất, Câu hỏi 2)

Không đổi `/api/kh`: đơn thử hiện "Đã huỷ", `ly_do_huy = null` (`donApp.js:533` — mã `don_thu` không có trong `LY_DO_HUY`). Khách thấy dòng
hoàn ví "Hoàn tiền đánh dấu thử đơn …" nếu đơn trả bằng ví. Không cần hợp đồng mới, không thư App KH.

## Câu hỏi cho chủ quán (cần trả lời khi duyệt)

**Câu 1 — két với đơn thử trả tiền mặt / chuyển khoản tay.**
Đề xuất của mình: đơn thử **coi như chưa từng bán**: bỏ khỏi két và sổ chuyển khoản **của ngày tạo đơn**; không ghi tiền ra két, không đẩy
tiền vào ví khách. Lý do: đơn thử thường không có tiền thật — ngày đó đếm két sẽ thiếu đúng số đó; đánh dấu xong ngày đó khớp lại, các ngày
sau không đổi **nếu ngày tạo đơn đã đếm két** (két ngày sau tính từ "để lại" đã đếm, `doiSoat.js soKet`); ngày tạo chưa đếm thì
số theo sổ của lần đếm KẾ TIẾP đổi theo (đúng: tiền thử không có trong két). Nếu khách thật đã đưa tiền thật thì đó không phải đơn thử → dùng **Huỷ đơn** (hoàn
khách). "Xác nhận tay" chuyển khoản (không qua cổng) cũng coi là CK tay → cho đánh dấu; bạn tự đối chiếu sao kê.
Cách khác (mình không chọn): ghi "tiền ra két" vào ngày đánh dấu — nếu tiền thử không có thật thì cả ngày tạo lẫn ngày đánh dấu đều lệch.
→ Bạn chỉ cần trả lời: **"Câu 1 đồng ý"** hoặc chọn cách khác.

**Câu 2 — App KH.** Đề xuất không đổi App: đơn thử hiện "Đã huỷ" trong lịch sử đơn của khách. → **"Câu 2 đồng ý"** hoặc muốn ghi "Đơn thử".

**Câu 4 — giới thiệu bạn.** Nếu đơn thử là đơn đầu của khách được giới thiệu, máy đã phát voucher cho người giới thiệu và ghi đơn đó là
"đơn đầu" (`gioiThieu.js:113–115` chỉ chốt khi `don_id IS NULL`) → đơn thật đầu tiên sau đó KHÔNG phát nữa. Huỷ thường cũng vậy
(`gioiThieu.js:8`). Đề xuất: **không xử lý trong việc này** (giữ như huỷ), ghi Phát hiện — chuyện hiếm, đổi luật giới thiệu là việc riêng.
→ **"Câu 4 đồng ý"** hoặc muốn gỡ.

**Câu 3 — thứ tự gộp với HUY-LIEN-2.** Người gác không cho máy đọc nhánh khác (`ls-remote`, `gh` bị chặn) nên mình CHƯA đọc HUY-LIEN-2.
Chỗ đè chắc chắn: thân PUT `/:id/cancel` (`orders.js` 1795–1963) và `hoanVi` (1759–1779). Mình giữ thân huỷ tại chỗ, chỉ thêm ~8 dòng vế
`thu` để chồng ít nhất. Đề xuất: **gộp HUY-LIEN-2 trước**; máy làm DON-THU-2 trên code main SAU khi gộp (máy không tự merge được — bạn /
chat cho máy bản main mới: tạo lại nhánh `viec/DON-THU-2` từ main mới, hoặc chat gộp main vào nhánh). Nếu muốn làm song song: máy làm trên
f17fa62e, ai gộp sau sửa chỗ đè. → **"Câu 3: chờ HUY-LIEN-2"** hoặc **"làm song song"**.

## Bài thử — `cong_cu/thu_DONTHU2.js` (khuôn thu_HUY1.js: database.js thật trên kho tạm, app Express với `orders` + `reports`, số mong đợi viết TAY)

Chạy thêm vào `kiem_tra_truoc_khi_giao.js` (một dòng `chayBaiThat`). Ánh xạ nghiệm thu:

| Nghiệm thu | Ca |
|---|---|
| Chỉ chủ quán + PIN chung | A6 PIN bị khoá → 423 `PIN_CHU_QUAN_KHOA` · A1 quản lý → 403 `CHI_CHU_QUAN`, đơn còn completed · A2 chủ quán sai PIN → 400 `PIN_CHU_QUAN_SAI`, không gì đổi · A3 chưa đặt PIN → 400 `CHUA_CO_PIN_CHU_QUAN` · A4 PIN đúng → 200 · A5 PUT `/cancel` với `ly_do_ma: 'don_thu'` → 400 `LY_DO_BAT_BUOC` (không lách qua nút Huỷ) |
| Trả ví / điểm / voucher / gói như huỷ | B1 đơn trả ví 25.000 → ví +25.000 đúng một dòng refund · B2 đơn ví mẹ trả → ví mẹ hoàn đúng · B3 điểm earn của đơn bị trừ (tổng điểm đơn = 0) · B4 voucher về `available`, mã `used_count` −1 · B5 đơn lấy từ gói → `delivered_qty` trả lại · B6 đơn mua gói → gói cancelled / xoá như huỷ · B7 đơn mua thẻ → dòng thẻ xoá |
| Hàng trả về kho | C1 phiếu bán của đơn → huy, tồn lô trở lại đúng số |
| Không tính doanh thu / báo cáo / Đối soát | D1 báo cáo ngày: doanh thu, số đơn huỷ không có đơn thử · D2 két ngày (`tienTheoSo` cash): đơn thử tiền mặt 50.000 không vào "bán" · D3 sổ CK: đơn thử CK tay 20.000 không vào · D4 "Huỷ đơn — hoàn vào tài khoản" không có phần ví của đơn thử · D5 tuần / tháng như ngày · D6 `chayDoiSoat` sau khi đánh dấu: nhóm `do` rỗng (bất biến xanh) · D7 báo cáo tổng quan / bán theo kỳ / nhân viên / mã giảm: số đơn không gồm đơn thử (reports.js 32, 132, 147, 271, 350) · D8 đơn thử
còn nợ, đã thu nợ tiền mặt rồi mới đánh dấu → khoản thu nợ cũng ra khỏi két · D9 Báo cáo sổ sách `tien_vao` không gồm đơn thử |
| Tiền mặt / CK không vào ví, không ra két | E1 khách có TK trả tiền mặt → ví KHÔNG đổi · E2 khách lẻ tiền mặt → KHÔNG có dòng `pos_hoan_tien_mat` |
| Không xoá đơn, nhãn + ai / lúc nào (sổ chỉ thêm dòng) | F2 sổ ví / sổ điểm của đơn chỉ THÊM dòng (đếm trước / sau, không dòng nào mất), đơn còn nguyên dòng món · F3 đánh dấu lần hai không ghi đè `cancelled_by` / `cancelled_at` · F1 đơn còn trong GET `/orders` với `huy_ly_do_ma = 'don_thu'`, `cancelled_by` = chủ quán, `cancelled_at` = giờ VN |
| Phí Ahamove giữ + dòng riêng | G1 đơn giao chuyến đã xong phí 30.000 → đánh dấu được, `giao.phi_that` vẫn 30.000, `giao.don_thu.phi` = 30.000 · G2 chuyến đang ở Ahamove → 409 `HUY_CHUYEN_TRUOC` · G3 chuyến chưa gọi xe → đóng `huy`, lý do "Đơn thử", mã Ahamove nhả · G4 chuyến đã huỷ có phí huỷ 10.000 → `don_thu.phi` gồm phí huỷ · G5 đơn thử không nằm trong `giao.don_huy` |
| Chặn tiền qua cổng | H1 đơn có phiên `nguon = 'payos'` / `'sepay'` / `'tingee'` → 409 `DON_THU_TIEN_CONG` (3 ca) · H3 phiên QR cổng (`cach = 'payos'`) xác nhận tay (`nguon = 'tay'`) → 409 · H2 phiên `cach = 'ck_tay'` xác nhận tay → cho |
| App KH (đề xuất Câu 2) | J1 GET lịch sử đơn `/api/kh` của đơn thử: `trang_thai = 'da_huy'`, `ly_do_huy = null`, số hoàn = phần ví (hợp đồng không đổi) |
| Chống bấm hai lần | I1 hai lệnh đánh dấu cùng lúc → đúng một 200, một 400 `DON_KHONG_HUY_DUOC`; ví +đúng một lần, kho trả một lần · I2 đánh dấu + huỷ cùng lúc → một thắng, ví / kho một lần |
| K5 — không chặn oan / không vào nhánh này | K1 Huỷ thường khách có TK vẫn hoàn TOÀN BỘ (tiền mặt vào ví, như HUY-1) · K2 Huỷ thường khách lẻ vẫn ghi `pos_hoan_tien_mat` · K3 đơn đã huỷ → đánh dấu 400, ví không đổi · K4 đơn nạp → 400 `NAP_KHONG_HOAN` · K5 đơn thường (không đánh dấu) vẫn tính doanh thu / két · K6 xoá đơn (owner) y cũ · K7 đơn giao chưa có TK trả tiền mặt → đánh dấu ĐƯỢC (Huỷ thì bị chặn — khác chủ ý) |

Bài thử cũ có thể phải đổi: `thu_HUY1.js`, `thu_DOISOAT1.js` (nếu khoá danh sách trường `giao`) — chạy bản gốc trên code mới trước khi kết
luận (LUAT_XAY_APP §6.7–6.9).

Giao diện (nút chỉ chủ quán, nhãn "Đơn thử", dòng "Phí giao đơn thử"): không có bài thử máy cho màn React của Lịch sử đơn → ghi CHƯA KIỂM
và 3 thao tác chủ quán thử tay trên điện thoại (LUAT_XAY_APP §6.4). `npm run build` + `--day-du` canh dist khớp src.

Soát: `/ra-soat` (bước 8) + **`/soat-bao-mat`** (phiếu "Soát bảo mật: có", bước 8b — route mới có PIN, chỉ chủ quán, đường tiền).

## Đột biến — `viec/DON-THU-2/dot_bien.py` (khuôn viec/HUY-1/dot_bien.py, có đối chứng)

| Chỗ vá | Đột biến |
|---|---|
| owner | BV-CHU-QUAN (bỏ kiểm role) → A1 |
| PIN | BV-PIN (bỏ kiemPinChuQuan) → A2 · VS-PIN-SAU (kiểm PIN sau khi ghi) → A2 |
| lý do không vào LY_DO_HUY | VS-MA-HUY-THUONG (thêm `don_thu` vào LY_DO_HUY) → A5 |
| hoanVi chỉ phần ví | BV-THU-VI (bỏ vế `thu` ở tổng) → E1 · VS-THU-TIEN-MAT (bỏ vế ở `ngoaiVi`) → E2 |
| cổng tiền qua cổng | BV-CONG (bỏ chặn) → H1 · VS-CONG-TAY (chặn cả 'tay') → H2 |
| giao | BV-GIAO-SONG (bỏ donGiaoDangChay) → G2 · VS-GIAO-KIEM-HUY (gọi kiemHuyDonGiao) → G1 · BV-DONG-CHUYEN → G3 |
| Đối soát két | BV-KET-BAN → D2 · BV-CK-BAN → D3 (nếu chung một câu thì một đột biến hai ca) · BV-HOAN-TK → D4 |
| phí giao đơn thử | BV-PHI-THU → G1 |
| báo cáo đơn huỷ | BV-BAO-CAO-34 → D1 · BV-BAO-CAO-273 → D1b |
| mã đơn thử | VS-MA-THU-KHAC (ghi `huy_ly_do_ma = 'khac'`) → F1, D2 |
| thu nợ của đơn thử | BV-THU-NO → D8 |
| cổng QR + xác nhận tay | BV-CONG-QR (bỏ vế `cach = 'payos'`) → H3 |
| báo cáo số đơn | BV-DEM-DON-32 → D7 (mỗi câu một đột biến: 32, 132, 147, 271, 350) |
| lý do đóng chuyến | BV-LY-DO-CHUYEN (bỏ tham số) → G3 |
| don_huy giao | BV-DON-HUY-GIAO → G5 |
| chống trùng | VS-BO-CONG-TRANG-THAI (bỏ `AND status = 'completed'` — chung đường huỷ) → I1 |

## Rủi ro

- Thân route huỷ được dùng cho hai việc: một vế `thu` sai là ảnh hưởng huỷ thường → ca K1–K7 + đột biến chạy trên cả `thu_HUY1.js`.
- Két ngày cũ được tính lại khi đánh dấu đơn của ngày cũ (chủ ý — Câu hỏi 1).
- Chưa đọc HUY-LIEN-2 (Câu hỏi 3).

## Ngân sách ước lượng

Máy chủ ~70 dòng (orders.js, danhDauThu.js mới, giaoHang.js, doiSoat.js, reports.js) · client ~35 dòng + dist · bài thử ~400 dòng ·
đột biến ~90 dòng. Không đổi DB, không thư viện mới, không đổi `/api/kh`.

## Soát kế hoạch (agent phụ chỉ đọc)

Agent phụ chỉ đọc soát 4 câu (08.12):
1. **Ngoài Phạm vi / Cấm:** không — mọi file trong Phạm vi; không đụng `donThu.js`, `ban_mau_pos`, main. Số dòng doiSoat.js lệch vài dòng
   (tienTheoSo 129–149, tongHop 151–192).
2. **Ngắn hơn:** bỏ sửa `orders.js:143` (không màn nào đọc) → ĐÃ BỎ. Gộp `danhDauThu.js` vào orders.js: KHÔNG làm — orders.js 2080 dòng
   (luật §3 tách theo việc), và vị từ dùng ở 4 file. Coi tiền mặt / CK như huỷ thường: KHÔNG — đẩy tiền thử vào ví / lấy ra két (Câu 1).
3. **Nghiệm thu thiếu ca:** PIN khoá → THÊM A6; số đơn báo cáo, thu nợ, sổ sách → THÊM D7–D9; "sổ chỉ thêm dòng" → THÊM F2, F3; phí huỷ →
   THÊM G4; App → THÊM J1; giao diện → CHƯA KIỂM + thử tay; `/soat-bao-mat` → ghi vào kế hoạch; đột biến thiếu → THÊM VS-MA-THU-KHAC, BV-THU-NO,
   BV-LY-DO-CHUYEN.
4. **Đường song song sót:** báo cáo `COUNT(*)` (reports.js 32, 132, 147, 271, 350) → THÊM; **lỗ cổng**: xác nhận tay trên phiên QR cổng ra
   `nguon = 'tay'` → chặn thêm theo `cach = 'payos'` (H3), H2 đổi thành `ck_tay`; `soKet` → sửa câu Câu 1; `don_huy` giao trùng → bỏ đơn thử
   (G5); giới thiệu bạn → Câu 4; khách mới, phepXacNhanTay, bat_bien → ghi ở Phần 2 (không sửa).
