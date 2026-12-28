# DONVI-1c — kế hoạch

Việc chỉ ĐỌC (thêm lọc hộ vào câu đọc) + một cột `pos_doi_soat_ghi.lan_dem` (bước 122). Không đổi công thức tiền nào.

## 1. Lọc theo hộ — "kính theo hộ" (`server/ho/loc.js`, mới)
**Phương án A (chọn).** `hoDangXem(q)` → `null` khi quán một hộ, ngược lại `{ id, ten }` của hộ đang bán (`hoLuc`). `kinhHo(doc, ho, bang)` → `ho === null` trả lại CHÍNH `doc`
(câu chữ y nguyên); ngược lại hàm đọc gắn vào đầu câu một CTE che tên bảng: `WITH pos_orders AS NOT MATERIALIZED (SELECT … FROM main.pos_orders … WHERE hộ = N), …`. Mọi câu báo cáo
đang có chạy nguyên văn trên phần dữ liệu của hộ. Đã thử trên libsql 3.44: vẫn dùng chỉ mục ngày và khoá chính.
Che: `pos_orders` (hộ của đơn), `pos_balance_transactions` (hộ đơn → hộ ghi trên dòng → 1), `pos_order_log`, `pos_hoan_tien`, `pos_hoan_tien_mat`, `pos_customer_packages` (hộ của
`order_id`). Bảng không che (điểm, voucher đã phát, gift card, xoá tài khoản, kho) và chỗ viết rõ `main.` = số CẢ QUÁN.
**Phương án B.** Chèn ` AND hộ = N` vào từng câu con: ~40 chỗ trong `doiSoat.js`, ~15 trong `reports.js`; dài gấp 3, dễ sót một chỗ (K4). Bỏ.

Biểu thức hộ gom về `loc.js`: `cotHo`, `COT_HO_VI`, `locHo`; `chimai/duLieu.js` (dòng 28, 29, 223) và `ho/ket.js` (`HO`) nhập từ đây. `nhieuHo` dời từ `ho/doi.js` sang `ho/duLieu.js`
(tránh vòng nạp), `doi.js` vẫn xuất.

| Nơi | Sửa | Dòng ước |
|---|---|---|
| `ho/loc.js` | mới | 60 |
| `utils/doiSoat.js` `tienTheoSo` 188, `tongHop` 195, `soSach` 354 | thêm đối số cuối `ho = null`, đọc qua kính; `xoa_so_du`, `giu`, `hetChuaGhi` viết `main.` (cả quán) | 25 |
| `utils/doiSoat.js` `chayLuot` | nhận `ho`; tuần: tiền sàn so với dự kiến về CẢ quán (`donBaoCao`, một câu chỉ khi hai hộ); dòng lệch gắn `ho` | 35 |
| `routes/reports.js` | daily, sales, products, staff, discounts, doi-soat, so-sach đọc qua kính; trả thêm `ho` chỉ khi hai hộ (products, staff là mảng trần → không thêm). `/balance`, hao hụt: cả quán | 30 |
| `kenh/duong.js`, `tinh.js` | đơn theo hộ; "sàn đã chuyển" và lệch so với CẢ quán (`donVe`), thêm `ve_ca_quan` | 12 |
| `routes/packages.js` 187, 199 | chỉ che `pos_customer_packages` (lượt lấy ở hộ kia vẫn đếm); mở thẳng một khách / một gói (`phone`, `goi`) → không lọc | 8 |

## 2. Màn Đơn
`GET /orders`: hai hộ → `(hộ = N OR đơn đang chờ)`; `SQL_DON_CHO` (bill chưa thu, thẻ giao chưa hết việc, đơn App chưa xong) tách từ `donChoTuTruoc` để dùng chung. Đơn hộ khác gắn
`ten_ho_khac`. `customer_phone` (lịch sử một khách) không lọc. `?ho=<id>`: chỉ người có `qt_don_ho_khac`, thiếu quyền → 403 `KHONG_DUOC_XEM_HO_KHAC`; hộ lạ → 400 `HO_KHONG_CO`. Danh sách hộ
để chọn (`cac_ho`) chỉ trả cho người có quyền. `/cho-thu`: thêm `ten_ho_khac`. Phương án B (lọc ở màn): máy chủ vẫn gửi đơn hộ kia cho mọi người, sai luật 7. Bỏ.
Màn: ô "Đơn của hộ", nhãn hộ trên dòng, dòng tổng không cộng đơn hộ khác.

## 3. Tab Thuế (`server/ho/thue.js`, `components/BaoCaoThue.jsx`)
Phần gom kỳ của `/sales` rút thành `doanhThuKy(doc, { tu, den, dang })` trong `utils/doanhThuNgay.js`: `/sales`, tab Thuế (tháng), Excel (ngày) gọi MỘT hàm. Tiền nạp: hai câu `napDon`, `napTay`
của `soSach` rút thành `tienNap(doc, tu, den, theo)`. Cách trả: tiền mặt = cột cash − làm tròn − tiền khách để lại (= `cash_amount`), để các cột cộng đúng bằng doanh thu. Tính thuế = doanh thu −
hoàn trả (theo ngày hoàn). Hằng `NGUONG_DOANH_THU_NAM`, `NHAC_TU_PHAN_TRAM`, `CAN_CU_NGUONG` ở một chỗ. Cửa: `GET /reports/thue?nam=`, `GET /reports/thue/xuat?thang=` (`view_reports`). Gói trả trước tính như Báo
cáo (ngày bán gói) — không tự đổi luật doanh thu; ghi rõ trên màn. Phương án B: gọi `/sales` từ màn rồi cộng ở màn — tiền tính ở màn, bỏ.

## 4. Hai nút đếm két
Bước 122: `lan_dem TEXT`. `ghiMoi` nhận `lan_dem` ∈ `sua | moi` (giá trị khác → 400 `LAN_DEM_SAI`), chỉ lưu khi quán hai khay. `ketHo`:
- `moi` → nối từ lần đếm gần nhất, luôn. Dòng lệch trước đó còn nguyên.
- `sua` → thay số lần vừa đếm: cùng mốc, và **chốt đúng lúc của lần đếm được sửa** (tiền bán sau lần đó không bị coi là lệch).
- Không có lựa chọn (dòng cũ) → phép đoán 1b y nguyên. Dòng không lựa chọn nằm SAU một dòng có lựa chọn trong cùng ngày (máy còn mở bản cũ) → coi như `moi`: đoán không được xoá dòng lệch.
Màn: khay đã có lần đếm trong ngày → hai nút; chưa → "Lưu số két".

## 5. Màn báo cáo
Dòng "Số của: HỘ KINH DOANH …" từ `ho` của câu trả lời. Chữ "cả quán": Điểm, Gift card, Voucher giới thiệu đã phát, Số dư bỏ khi xoá tài khoản, Quán tặng, Hao hụt, Số hoá đơn, đánh dấu sao kê, Sàn đã
chuyển / Lệch, Quán giữ hộ khách. Hộ đổi (nhịp quầy) → tải lại; Đối soát không dựng lại màn (đang gõ số đếm không mất).

## 6. Ca thử ↔ nghiệm thu (`thu_DONVI1c.js` = M, `thu_DONVI1cUI.js` = U)
| Nghiệm thu | Ca |
|---|---|
| Σ hai hộ = cả quán từng đồng, mọi lá số tiền của daily / sales / products / staff / discounts / doi-soat (ngày, tuần, tháng) / so-sach / kênh / Thuế | M nhóm S: dữ liệu ngẫu nhiên có hạt + dữ liệu chèn tay đủ loại (mặt, CK, ví, ví người thân, sàn, nợ, làm tròn, tiền thừa, ship, combo, gói, gift, hoàn 3 cách, huỷ, thu nợ, nạp tay, đơn thử); cả quán = tắt hộ 2 |
| Khớp Chi Mai `/tien`, `/doanh-thu` cùng ngày | M nhóm C |
| Một hộ: từng byte; đơn chưa ghi hộ → hộ 1 | M nhóm A (so với bản gốc bằng chuỗi câu trả lời chụp từ code gốc: kính trả đúng `doc`, không thêm khoá), N1 |
| Đơn hộ B không thấy ở A, đổi về B thấy; bill chưa thu / App / giao của B vẫn hiện có nhãn; hoàn sau khi đổi hộ trừ đúng hộ bill gốc | M nhóm D, H |
| Quyền ô "Đơn của hộ" | M nhóm Q: nhân viên 403, quản lý thường 403, quản lý được trao 200 |
| Ngưỡng 80 %: −1 đồng, đúng, +1; Excel mở lại đúng tổng | M nhóm T |
| Két hai nút; "thừa rồi mất đúng bằng số thừa" phải lệch | M nhóm K |
| Dòng lệch hộ kia vẫn hiện, ghi hộ | M nhóm L |
| Màn | U; ảnh `chup.js` |
Hai người cùng bấm: việc không ghi tiền; ghi két là sổ chỉ thêm (hai dòng, dòng sau `moi` giữ dòng trước) — ca K.

## 7. Đường song song (K4) và luồng phải KHÔNG bị chặn (K5)
- Mọi câu của `reports.js` đi qua `doc` (ca quét: không còn `query(` / `queryOne(` trần trong thân cửa đã lọc). `giuKhach` của Chi Mai gọi `soSach(nay, nay)` không hộ → số không đổi. `POST /kenh/doi-soat` giữ cả quán.
- K5: máy còn mở bản màn cũ (không gửi `lan_dem`) vẫn ghi được; quán một hộ; `Customers.jsx` xem 10 đơn cuối của khách ở mọi hộ; người không có quyền vẫn thấy bill chưa thu của hộ kia.

## 8. Ảnh hưởng (LUAT §9.1)
**ĐỔI (chỉ khi có hai hộ):** số trong Báo cáo, danh sách Đơn, cách chọn mốc két khi có lựa chọn. **GIỮ:** công thức tiền, bất biến Đối soát (cả quán), `/api/kh`, hợp đồng Chi Mai, sao lưu (đọc cột tự động), bill, cổng PIN đơn hộ
khác. Song song: KH-THEM-TT-2 chỉ chung `kiem_tra_truoc_khi_giao.js`. Bước 122 còn trống.

Ước: máy chủ ~330 dòng, màn ~260, bài thử ~900.


## 9. Sửa sau lượt soát kế hoạch (thắng các mục trên khi khác nhau)
1. **Tắt hộ 2 giữa năm:** nếu "quán hai hộ" chỉ xét hộ đang dùng thì tắt hộ 2 là số của hộ 2 nhập vào hộ 1 (sai luỹ kế thuế). → `hoDangXem` lọc khi quán ĐÃ TỪNG có hộ thứ hai (có dòng
   ở `pos_ho_kd`). `nhieuHo` giữ nguyên ở `ho/doi.js`, không dời.
2. **Gift card:** `giftCard.soLieu` nhận hàm đọc GỐC (không qua kính), không thì đối chiếu thẻ báo lệch giả. Tiền bán gift theo hộ vẫn có ở Sổ sách (`trong_do_gift`) và tab Thuế.
3. **`donChoTuTruoc` giữ đúng hai nhánh cũ** (App, giao). Bill chưa thu chỉ thêm vào điều kiện "không được giấu" của danh sách.
4. **"Sửa số vừa đếm" gửi kèm `sua_lan`** = id lần đang sửa; không phải lần đếm mới nhất của khay trong ngày (người khác vừa đếm, hoặc chưa đếm lần nào) → 409 `LAN_DEM_DA_KHAC`, không ghi.
5. **Chốt của dòng `sua` tính ở `xepChot`** (dùng chung ketHo, khayLuc, docChot); khay đã rút so bằng chốt đó. Ngày của thời một khay vẫn nối từ mốc đầu ngày, màn giữ một nút.
6. `?goi=` (mở từ Cài đặt) có lọc hộ; chỉ `?phone=` (xem một khách) không lọc.
7. Thuế: thêm "Trong đó: bán gói trả trước" và "Đang giữ trong ví khách (cả quán)". Luật 8 phiếu 1b nói gói như tiền nhận trước, còn Báo cáo đang tính gói vào ngày bán; phiếu 1c cấm đổi luật doanh thu và
   phiếu 1b đòi tab Thuế KHỚP Báo cáo → giữ số của Báo cáo, tách số gói ra cho kế toán thấy, ghi Phát hiện.
8. `todayStats` theo hộ. Link mở một đơn của hộ kia từ Gói SP / Nhật ký → màn Đơn nói rõ đơn có thể của hộ khác.
9. Ngoài phạm vi, ghi Phát hiện: tab Sự cố (`damages.js`), Yêu cầu hoàn (`refunds.js`) chưa lọc hộ.
Thêm bằng chứng mạnh cho Σ: XOÁ hẳn dữ liệu hộ 1 khỏi kho thử rồi đọc cả quán → phải bằng đúng những gì hộ 2 đã thấy qua kính.
