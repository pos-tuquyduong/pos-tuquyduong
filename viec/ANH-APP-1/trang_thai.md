# ANH-APP-1 — trạng thái

## Bước 1 — đối chiếu bản chụp
- Nhánh: viec/ANH-APP-1 · cây sạch · HEAD 21301d1 · FETCH_HEAD 21301d1 (bằng nhau, không kéo)
```
21301d1 PHIEU: ANH-APP-1 — anh nhom / hang / goi nap / qua / o co dinh + thong tin quan sang App KH (hop dong v43), gop ANH-O-1
7842b1f Merge pull request #185 from pos-tuquyduong/viec/WALLET-1
9019678 WALLET-1: chat ban 48 — HEAD DA KIEM 7c1016ee
```

## Nguyên nhân A1 (file:dòng, đọc ở gốc 21301d1)
- `client/src/pages/BanHang/BanHangMoi.jsx`: tab Topping là nút chữ riêng (`NHOM_TOPPING = 'topping_rieng'`), không bọc ô ảnh như tab nhóm thường → màn Bán hàng
  không bao giờ vẽ ảnh Topping. Sửa: `NutTab` (AnhMon.jsx) với `anh={anhNhom[dsRieng[0].category]}` (mã nhóm thật, không mã cứng).
- `client/src/pages/Kho/DanhSachMon.jsx`: bấm ✎ nhóm CỐ ĐỊNH (Topping) chỉ mở khối "số phần tối đa" — không có ô ảnh (ô ảnh nhóm chỉ ở khối nhóm thường)
  → chủ quán không gắn được ảnh Topping. Sửa: một biến `oAnhNhom` dùng cho cả hai khối.

## Chỗ vá → đột biến (viec/ANH-APP-1/dot_bien.py, 59 đột biến)
| Chỗ vá | Đột biến |
|---|---|
| `server/nang_cap/074_anh_the_them.js` — bảng pos_anh_the_them | BV-074-BANG, VS-074-KHOA |
| `server/utils/anhThe.js` — loại `o` (O_CO_DINH, bảng mới) | VS-O-BANG-071, VS-O-KHOA-KE-THUA, VS-O-SAI-SO |
| `server/utils/anhThe.js` — loại `qua` | VS-QUA-BANG-071 |
| `server/utils/anhThe.js` — kemAnh / xoaTheoMa theo bảng của loại | VS-KEM-ANH-BANG-071, VS-XOA-THEO-MA-BANG-071 |
| `server/utils/anhThe.js` — anhOCoDinh | BV-ANH-O-CO-DINH |
| `server/routes/products.js` — gan 'o', GET /nhom o_co_dinh | BV-O-GAN, BV-NHOM-O-CO-DINH |
| `server/routes/rewards.js` — gan 'qua', GET / kèm anh, DELETE xoá ảnh cùng giao dịch | BV-QUA-GAN, BV-REWARDS-DS-ANH, BV-XOA-QUA-ANH, VS-XOA-QUA-NGOAI-GD, VS-TAT-QUA-CUNG-XOA-ANH |
| `server/routes/rewards.js` — DELETE mã không phải số → 404 (vòng sửa 1) | BV-XOA-QUA-MA-LA |
| `server/utils/anhThe.js` — đọc công khai: kiểu thật + nhớ lâu + nosniff (ca B2b/B3b nay kiểm header thật — vòng sửa 1) | VS-ANH-CACHE-NGAN |
| `client/src/pages/Settings.jsx` — hộp hỏi "Ẩn quà" báo ảnh cũng bị xoá; chỉ nhắc nút "Đang bật" khi quà đang bật (vòng sửa 1 + 2) | BV-HOI-AN-QUA-ANH, VS-HOI-AN-QUA-LUON-NUT |
| `server/routes/rewards.js` — GET / lỗi qua loiMayChu, không lộ lời máy (vòng sửa 2) | VS-REWARDS-DS-LO-LOI |
| Nhãn ô ảnh mới nói rõ ảnh hiện ở đâu (chủ quán 20:25): `AnhMon.jsx` OAnhCoDinh · `DanhSachMon.jsx` ô nhóm Topping · `Settings.jsx` dòng trên bảng quà (NGOÀI khung cuộn — vòng sửa 4) | BV-NHAN-O-CO-DINH, BV-NHAN-TOPPING, BV-NHAN-QUA, VS-NHAN-QUA-TRONG-KHUNG |
| `server/routes/backup.js` — BANG_KHONG_XUAT_EXCEL | BV-SAO-LUU-MIEN |
| `server/routes/kh/index.js` — /hang anh | BV-HANG-ANH, VS-HANG-LOAI-SAI |
| `server/routes/kh/index.js` — /goi-nap anh | BV-GOINAP-ANH |
| `server/routes/kh/index.js` — /menu nhom_ds | BV-NHOM-DS, VS-NHOM-DS-MOI-NHOM, VS-NHOM-DS-THU-TU, VS-NHOM-DS-LO-ID |
| `server/routes/kh/index.js` — /menu o_co_dinh | BV-MENU-O |
| `server/routes/kh/index.js` — GET /quan | BV-QUAN, VS-QUAN-RONG, VS-QUAN-KHONG-CAT, BV-QUAN-TRAN |
| `server/utils/doiQua.js` — /qua anh | BV-QUA-ANH |
| `client/src/pages/BanHang/AnhMon.jsx` — NutTab | VS-NUTTAB-LUON-NULL, VS-NUTTAB-LUON-O-ANH |
| `client/src/pages/BanHang/AnhMon.jsx` — OAnhCoDinh | VS-O-CO-DINH-MA-CUNG, VS-O-CO-DINH-LOI-TREO, VS-O-CO-DINH-LOAI |
| `client/src/pages/BanHang/AnhMon.jsx` — biểu tượng quà | BV-BIEU-TUONG-QUA |
| `client/src/pages/BanHang/BanHangMoi.jsx` — 4 ô (Topping, Tất cả, Nạp, Thẻ) + anhO | BV-TAB-TOPPING-ANH, VS-TAB-TOPPING-MA-CUNG, BV-TAB-NAP, BV-TAB-THE, BV-TAB-TAT-CA, BV-SET-ANH-O |
| `client/src/pages/CaiDat/GoiNap.jsx` — ô Nạp tiền (đúng mã + đúng tên ô — vòng sửa 4) | BV-GOINAP-O, VS-NHAN-O-SAI-TEN |
| `client/src/pages/CaiDat/HangThe.jsx` — ô Thẻ thành viên | BV-HANGTHE-O |
| `client/src/pages/Kho/DanhSachMon.jsx` — ô Tất cả + ô ảnh nhóm cố định Topping | VS-KHO-O-MOI-NGUOI-SUA, BV-KHO-TOPPING-ANH, VS-KHO-TOPPING-LOAI-O |
| `client/src/pages/Settings.jsx` — ô ảnh quà ở Kho quà | BV-SETTINGS-QUA |
| `client/src/utils/api.js` — đường ghi o / qua + oCoDinh | BV-API-O |

## Phát hiện (ngoài phạm vi / chờ chủ quán — KHÔNG sửa trong việc này)
1. **Thông tin quán của `/quan` chưa có chỗ sửa trên màn POS.** `store_name` / `store_address` / `store_phone` chỉ được gieo một lần (`server/database.js:1173-1175`,
   khi pos_settings rỗng); không màn nào ghi lại ba khoá này (grep `store_name` trong `client/src`: chỉ đọc). "In bill & tem" lưu chữ tên quán / địa chỉ vào
   `invoice_chu_ten_quan` / `invoice_chu_dia_chi` (`client/src/pages/InvoiceSettings.jsx` `chuHdThanhCaiDat`, `client/src/utils/hoaDon.js:47,60`) — bản riêng của
   tờ in, địa chỉ + SĐT gộp một dòng. Theo phiếu, `/quan` đọc đúng store_* (đã ghi rõ trong hợp đồng v43 + thư App). Đề xuất việc sau: ô "Thông tin quán" ở
   Quản lý › Cài đặt quán (tên, địa chỉ, SĐT, Zalo, email) ghi store_* — `/quan` tự có, không đổi hợp đồng.
2. **Giá trị gieo `store_name` = "TÚ QUÝ ĐƯỜNG"** (thiếu dấu móc: "TÚ" thay vì "TỨ") ở `server/database.js:1173`. Nếu production còn giá trị gieo này, App sẽ hiện
   sai tên quán từ `/quan`. Chủ quán kiểm trên production; sửa giá trị là việc của ô sửa ở mục 1 (máy không sửa dữ liệu thật).
3. Zalo / email quán: POS chưa có ô nhập — `/quan` trả `null` (phiếu: để việc sau).
4. Thêm bảng `pos_anh_the_them` vào `BANG_KHONG_XUAT_EXCEL` (`server/routes/backup.js`): cùng lý do và cùng khuôn chủ quán đã duyệt cho `pos_anh_the` (ANH-THE-1,
   07.12 cách 1) — ảnh vượt ô Excel; mất thì tải lại. Chú thích backup.js ghi bảng mới phải nêu lý do — đã ghi. Chủ quán xác nhận lại khi duyệt.
5. **Cần chủ quán xem lại (người soát vòng 1 nêu):** "Xoá quà" (thùng rác) ở Kho quà thật ra chỉ ẨN mềm (`is_active = 0`, `server/routes/rewards.js` DELETE) —
   quà vẫn nằm trong danh sách với chữ "Đã tắt" và bật lại được, giống hệt nút bật / tắt. Phiếu A3 ghi "xoá quà → xoá ảnh cùng giao dịch như nhóm" nên máy làm
   đúng phiếu: ẩn quà thì ảnh mất, bật lại thì phải tải ảnh lại (không đụng tiền / điểm). Máy thêm câu báo trong hộp hỏi (`Settings.jsx` deleteReward: "Ảnh
   của quà cũng bị xoá — muốn giữ ảnh thì bấm nút "Đang bật" (tắt tạm)") + ca B5p2. Nút bật / tắt (PUT is_active) GIỮ ảnh — ca B3f + VS-TAT-QUA-CUNG-XOA-ANH.
   **Đề xuất của máy:** nếu bạn muốn ẩn quà mà vẫn giữ ảnh, việc sau chỉ cần bỏ một dòng `xoaTheoMa(tx, 'qua', id)` (+ sửa ca B3g) — vì quà không bao giờ bị
   xoá cứng nên không có ảnh "mồ côi" cần dọn.
6. Chưa có `anh` (phiếu không đòi): mệnh giá gift card trên App (`/gift-card`), `/qua-da-doi`, `hang` trong `/toi`; tab Gift card ở màn Bán hàng vẫn chữ trần.
7. Neo đột biến của `viec/ANH-THE-1/dot_bien.py` trỏ câu SQL cũ của anhThe.js (nay viết bằng `${B}`) — bộ đột biến của việc cũ, không chạy trong cổng việc này.
8. `server/routes/rewards.js` GET /mau (VOUCHER-2), POST / và PUT /:id còn trả `500 { error: err.message }` (grep `err.message` cả file: đúng 3 chỗ — vòng sửa 4 bổ sung GET /mau) (lộ lời máy, không `code`) — việc này không chạm ba route đó
   (chỉ sửa GET / và DELETE /:id vừa chạm). Đề xuất: chuyển sang `loiGhi` ở việc sau.
9. `/menu` `nhom_ds` chỉ gồm nhóm có trong bảng pos_nhom_mon (đúng phiếu). Món có category không thuộc bảng (dữ liệu cũ) vẫn ở `data[]` nhưng không có tab —
   App chỉ thấy ở "Tất cả". Hiếm (Kho chặn đổi sang nhóm không có); chưa đo dữ liệu production.

## A7 — chủ quán thử tay trên điện thoại (đăng nhập tài khoản chủ quán)
1. Kho › Thiết lập › Món & công thức → bấm ✎ cạnh nhóm **Topping** → bấm ô ảnh, chọn một ảnh → mở màn Bán hàng: tab **Topping** có ảnh nhỏ trước chữ.
2. Quản lý › Khách & thẻ › Gói nạp tiền → ô "Ảnh ô Nạp tiền — hiện ở thanh nhóm màn Bán hàng và trên web" → chọn ảnh → màn Bán hàng: tab **Nạp tiền** có ảnh. (Làm tương tự ô Tất cả ở
   Món & công thức, ô Thẻ thành viên ở Hạng thành viên.)
3. Quản lý › Khách & thẻ › Điểm & quà › thẻ Kho quà → bấm ô ảnh trước tên một quà → chọn ảnh → ảnh hiện ở dòng quà. Mở trên trình duyệt
   `https://www.pos-tuquyduong.io.vn/api/kh/quan` → thấy tên / địa chỉ / SĐT quán (Zalo, email = null).

## Soát độc lập (/ra-soat) — vòng 1: KHÔNG ĐẠT (gần đạt — không lỗi tiền / bảo mật)
Báo cáo của agent soát (chép nguyên văn phần kết luận và lỗi):
```
KHÔNG ĐẠT (nghiêng về gần đạt: chưa thấy lỗi tiền hay bảo mật. Còn một chỗ hành vi chủ quán cần quyết, một ca thử có tên nói sai so với cái nó thật sự kiểm, A5 chưa đủ bằng chứng, và vài chỗ có thể làm gọn/nhanh hơn)
LỖI TÌM ĐƯỢC:
- server/routes/rewards.js:150-162 cùng client/src/pages/Settings.jsx:505-512 và 1606-1610 — "Xoá quà" thật ra chỉ là ẩn mềm; DELETE giờ xoá luôn ảnh, luồng "ẩn rồi bật lại" mất ảnh âm thầm. K5 + K1 (giả định của phiếu sai). Đề xuất cho chủ quán: không xoá ảnh khi ẩn quà. Chỗ cần chủ quán quyết, không tự sửa.
- cong_cu/thu_ANHAPP1.js:234 (ca B2b) — tên ca nói "đúng byte, đúng kiểu, nhớ lâu" nhưng `/max-age/.test(String(g1.j.code || '') + '') === false` luôn đúng. K3.
- server/routes/rewards.js:155 qua server/utils/anhThe.js:96 — DELETE /rewards/abc giờ trả 500 (NaN vào libsql), trước là 200 không làm gì. K5 (nhẹ).
NGHI NGỜ: hồ sơ ghi nhom_ds "cùng thứ tự tab ở quầy" — ở quầy Topping luôn đứng sau (K1 nhẹ) · /menu thêm 3 lượt hỏi nối tiếp sau Promise.all · CẢNH BÁO 1 của npm test chưa rõ · 4 ca thu_ANHAPP1 xanh trên gốc chưa rõ là ca nào.
NGHIỆM THU: 6/7 mục có bằng chứng · mục thiếu: A5 (một phần — chưa ghi kết quả bộ 49 đột biến, npm test / --day-du vào trang_thai.md)
ĐƠN GIẢN: /menu đưa câu đọc nhóm + anhOCoDinh vào Promise.all · rewards.js dùng trongGiaoDich của wallets.js · DanhSachMon gọi GET /products/nhom hai lần · /quan SQL thẳng · bài thử 481 dòng vượt ngân sách ~300.
BÀI HỌC: KHOÁ ca có tên hứa "kiểu / nhớ lâu" mà không đọc headers · NGUYÊN TẮC: phiếu chép khuôn "xoá đối tượng → xoá dữ liệu phụ" phải đọc xoá CỨNG hay MỀM · NGUYÊN TẮC: thêm trường vào /menu thì câu đọc nằm trong Promise.all sẵn có.
```
### Vòng sửa 1 — đã làm
- Ẩn quà xoá ảnh: GIỮ đúng phiếu A3 (không tự quyết thay chủ quán); hộp hỏi báo rõ ảnh mất + cách giữ ảnh (B5p2, BV-HOI-AN-QUA-ANH); đề xuất ở Phát hiện 5.
- B2b / B3b: hàm `goi` trả header; ca so BẰNG `Content-Type` thật, `Cache-Control` = `public, max-age=31536000, immutable`, `nosniff` (đột biến VS-ANH-CACHE-NGAN BẮT).
- DELETE /rewards/<mã không phải số> → 404 `KHONG_TIM_THAY` (B3h2, BV-XOA-QUA-MA-LA); giao dịch dùng `trongGiaoDich` của wallets.js (B3i sửa theo).
- /menu: câu đọc nhóm + ảnh (`dsNhomAnh`) và `anhOCoDinh` vào CÙNG Promise.all; lọc nhóm có món sau. /quan: SQL viết thẳng ba khoá.
- Hợp đồng v43 + thư App: bỏ câu "cùng thứ tự tab ở quầy", ghi đúng: xếp `thu_tu` (thứ tự chủ quán sắp ở Kho › Món & công thức; ở quầy Topping luôn đứng sau).
- Không làm: DanhSachMon gọi GET /products/nhom hai lần (OAnhCoDinh tự đọc để dùng chung ở 3 màn — đổi thì phải truyền ảnh qua 3 màn, nhiều dòng hơn; lời gọi
  chỉ khi mở màn Kho, không phải đường nóng). Bài thử vượt ngân sách dòng: ghi lại, không cắt ca.

## Soát độc lập (/ra-soat) — vòng 2: KHÔNG ĐẠT (gần đạt — chỉ còn lỗi NHẸ, không tiền / điểm / ví / bảo mật)
```
KHÔNG ĐẠT (gần đạt: chỉ còn lỗi NHẸ. Không có lỗi tiền, điểm, ví hay bảo mật. Bốn chỗ vòng 1 nêu đã sửa đúng và mình đã kiểm lại.)
LỖI TÌM ĐƯỢC:
- viec/ANH-APP-1/trang_thai.md:17 — tiêu đề bảng ghi "49 đột biến", dot_bien.py có 52 tên. — K1
- server/routes/rewards.js:160 — chú thích "loiGhi: kho bận / mất kết nối → 503" sai (kho bận → 409 KHO_BAN, wallets.js:174-176). — K1
- server/routes/rewards.js:76 — GET / (vừa chạm) vẫn trả 500 { error: err.message }: lộ lời máy, không code (LUAT §2, §4). POST / PUT cùng khuôn nhưng không chạm → Phát hiện. — K4 nhẹ
- client/src/pages/Settings.jsx:505 — hộp hỏi "Ẩn quà" chỉ tới nút "Đang bật" cả khi quà ĐÃ tắt (nút hiện "Đã tắt"). Điều kiện đúng: r.anh && r.is_active. — K5 nhẹ
NGHI NGỜ: B3i chỉ khoá giao dịch bằng regex (chưa có ca hành vi) · trên gốc khối UI sập ở B5b nên 25 ca B5 chưa thấy ĐỎ đúng câu trên gốc · 4 ca xanh trên gốc
(suy luận: B1d, B3h, B4e, B4p) · kh/index.js ba khoá store_* viết hai lần · nhom_ds bỏ món có category ngoài pos_nhom_mon · products.js /nhom đọc anhOCoDinh nối tiếp.
NGHIỆM THU: 6/7 mục đủ bằng chứng · mục thiếu: A5 (một phần — kết quả bộ 52 đột biến, npm test / --day-du, tên dòng CẢNH BÁO chưa ghi trong trang_thai.md)
BÀI HỌC: KHOÁ — lời hứa "CÙNG giao dịch" phải có ca hành vi; chia khối UI để thành phần chưa có không làm sập ca độc lập trên gốc · NGUYÊN TẮC — câu báo trong
hộp hỏi dùng CÙNG điều kiện với nút nó nhắc; chuyển route sang loiGhi thì grep err.message cả file; sau mỗi vòng sửa grep hồ sơ tìm mọi số cũ (49 → 52).
```
### Vòng sửa 2 — đã làm
- Số đột biến trong hồ sơ: 54 (52 + 2 mới vòng 2).
- rewards.js: chú thích loiGhi đúng (409 KHO_BAN / 503 KHO_MAT_KET_NOI); GET / lỗi qua `loiMayChu` → 500 LOI_MAY_CHU không lộ lời máy (ca B3d2, VS-REWARDS-DS-LO-LOI).
  POST / PUT chưa chạm → Phát hiện 8.
- Hộp hỏi ẩn quà: có ảnh + đang bật → báo mất ảnh + chỉ nút "Đang bật"; có ảnh + đã tắt → chỉ báo mất ảnh; không ảnh → như cũ. Ca B5p2 nay CHẠY thật biểu
  thức hộp hỏi với 3 trạng thái (không dò chuỗi) — BV-HOI-AN-QUA-ANH, VS-HOI-AN-QUA-LUON-NUT BẮT.
- /quan: MỘT nguồn khoá (`KHOA_QUAN` dựng chỗ `?` của SQL). GET /products/nhom: câu đọc nhóm + `anhOCoDinh` trong Promise.all (BV-NHOM-O-CO-DINH BẮT).
- 4 ca xanh trên gốc xem TẬN MẮT (`dot_bien.py --cay-goc 21301d1 --bai cong_cu/thu_ANHAPP1.js --in-het`): B1d, B3h, B4e, B4p — cả bốn là ca "phải KHÔNG đổi".
  Khối B5 trên gốc dừng sau B5a (NutTab chưa có) — ghi trong bang_chung_do.txt; ca B5 khoá bằng đột biến trên HEAD.
- Không làm: ca hành vi cho "cùng giao dịch" của xoá quà (cần chèn lỗi vào câu xoá ảnh trong tx thật — khung bài chỉ móc db.query / queryOne, không móc tx.run;
  hệ quả nếu lệch chỉ là ảnh thừa, không tiền) → ghi CHƯA KIỂM, B3i + VS-XOA-QUA-NGOAI-GD giữ vai khoá.

### Nhãn ô ảnh — chủ quán quyết 20:25 (chat bàn 48, làm cùng vòng sửa 2, không mở vòng soát riêng)
Nguyên tắc: mọi nhãn chỗ gắn ảnh MỚI của việc này nói rõ ảnh HIỆN Ở ĐÂU, lời thường, ngắn. Đã đổi đúng 3 chỗ máy thêm:
- `AnhMon.jsx` OAnhCoDinh (dùng ở Gói nạp tiền / Hạng thành viên / Món & công thức): "Ảnh ô Nạp tiền — hiện ở thanh nhóm màn Bán hàng và trên web" (tương tự
  "Ảnh ô Tất cả …", "Ảnh ô Thẻ thành viên …"). Ca B5t (chữ thật của cây vẽ), BV-NHAN-O-CO-DINH.
- `DanhSachMon.jsx` ✎ nhóm cố định: "Ảnh nhóm Topping — hiện ở thanh nhóm màn Bán hàng và trên web" đứng cùng ô ảnh. Ca B5u (owner + manager), BV-NHAN-TOPPING.
  (Ô ảnh nhóm THƯỜNG ở hộp sửa nhóm là của ANH-THE-1 — không đổi chữ.)
- `Settings.jsx` Kho quà: dòng "Ảnh quà (ô tròn trước tên) — khách thấy trong mục Đổi quà trên web" ngay trên bảng quà. Ca B5v, BV-NHAN-QUA.
- Bài thử cũ không khoá chuỗi nhãn nào (grep "Ảnh ô" / "ở màn Bán hàng:" trong cong_cu → 0) → không bài cũ nào phải sửa. Thư App (TRA_LOI_APPKH.md) và A7
  dùng chữ mới. thu_ANHAPP1 nay 88 ca (SỐ CA trong bang_chung_do.txt; trên gốc vẫn đỏ 4 đạt · 56 hỏng).

## Soát độc lập (/ra-soat) — vòng 3 (vòng cuối): KHÔNG ĐẠT (chỉ còn lỗi NHẸ — không tiền / điểm / ví / bảo mật / ngoài Phạm vi / file Cấm)
Báo cáo người soát, chép nguyên văn:

```
KHÔNG ĐẠT (chỉ còn lỗi NHẸ — không tiền / điểm / ví / bảo mật / ngoài Phạm vi / file Cấm)

LỖI TÌM ĐƯỢC:
- cong_cu/thu_ANHAPP1.js:451 (B5o) — ca này kiểm `ma`, `laChu`, `api.oCoDinh` của OAnhCoDinh ở GoiNap / HangThe / DanhSachMon nhưng KHÔNG kiểm `ten`. Chữ nhãn thật ("Ảnh ô {ten} — …", AnhMon.jsx:117) lấy `ten` từ màn cha (GoiNap.jsx:69 "Nạp tiền", HangThe.jsx:126 "Thẻ thành viên", DanhSachMon.jsx:118 "Tất cả"). B5t (dòng 437) chỉ chạy với `ten` do chính bài thử đưa vào ('Nạp tiền'). Đổi `ten` ở một màn (vd GoiNap ten="Thẻ thành viên") → nhãn sai sự thật mà không ca nào đỏ. Nên thêm `oc[0].props.ten === <tên ô>` vào B5o + một đột biến. — K3 — NHẸ
- viec/ANH-APP-1/bang_chung_do.txt:17 — "60 ca chạy / 84 ca ở HEAD — các ca B5b…B5s": số cũ. HEAD nay 88 ca (chính file này ở dòng SỐ CA ghi 88; mình chạy lại: 88 đạt · 0 hỏng), và các ca B5t / B5u / B5v cũng chỉ được khoá bằng đột biến → "B5b…B5v". — K1 (sau vòng sửa phải cập nhật mọi số) — NHẸ
- viec/ANH-APP-1/trang_thai.md:68 (Phát hiện 8) — ghi rewards.js "POST / và PUT /:id còn trả 500 { error: err.message }". Grep `err.message` trong server/routes/rewards.js ra 3 chỗ: :28 (GET /mau, VOUCHER-2), :111, :145. Phát hiện thiếu GET /mau:28. Bài học vòng 2 đã dặn "grep err.message cả file". — K4 / K1 — NHẸ (chỉ là hồ sơ; route không chạm, không sửa code)
- viec/ANH-APP-1/TRA_LOI_APPKH.md:21 — "quà bị xoá ở POS thì ảnh cũng xoá theo". Trên POS thao tác này là "Ẩn quà" (Settings.jsx:505; rewards.js:149 xoá MỀM is_active = 0, bật lại được). Nên ghi "quà bị ẩn (thùng rác) ở POS thì ảnh cũng xoá theo; tắt bằng nút bật / tắt thì giữ ảnh", để người App ghi 🔒 không hiểu sai. — K1 — NHẸ

NGHI NGỜ:
- Nhãn "… và trên web" ở 3 ô cố định + nhóm Topping, và nhãn quà "khách thấy trong mục Đổi quà trên web": POS đã trả đủ dữ liệu (kh/index.js:190 nhom_ds + o_co_dinh, doiQua.js:80 anh, kh/index.js:396 /qua), nhưng ảnh có hiện thật trên web hay không còn tuỳ App KH làm v43. Tên mục "Đổi quà" của App mình không kiểm được từ kho này. Chữ nhãn khớp nguyên văn ví dụ của chủ quán, nên mình không xếp là lỗi.
- Nhãn nhóm Topping: ảnh chỉ hiện khi có topping bán riêng (BanHangMoi.jsx:416 dsRieng `gia_ban_rieng > 0`; kh/index.js:79 menuKhach cùng điều kiện). Ảnh quà: chỉ quà đang bật và hiện vật còn hàng mới ra web (doiQua.js:75). Nhãn nói chung chung, không sai.
- Settings.jsx:1568 — dòng nhãn quà nằm TRONG khung `.table-responsive`, nên trên điện thoại cuộn ngang cùng bảng (chỉ là hình thức).
- B5v (thu_ANHAPP1.js:487) và B4n (:374) khoá bằng mẫu nguồn (dò chuỗi). B5v không bắt được trường hợp khối nhãn bị bọc `{false && …}`. Bên cạnh đó BV-NHAN-QUA đã BẮT.
- Ẩn quà xoá ảnh cần quyền `manage_promotions` (rewards.js:150), trong khi ghi ảnh chỉ chủ quán. Quản lý ẩn quà là mất ảnh của chủ quán. Khuôn này giống xoá nhóm của ANH-THE-1 và đúng chữ phiếu A3; đã nằm trong Phát hiện 5.

NGHIỆM THU: 6/7 mục có bằng chứng · mục thiếu: A5 (một phần)
- A1: BanHangMoi.jsx:437 NutTab anh={anhNhom[dsRieng[0].category]}; DanhSachMon.jsx:120-122 ô ảnh nhóm cố định; ca B5f / B5s, đột biến BV-TAB-TOPPING-ANH / BV-KHO-TOPPING-ANH.
- A2: anhThe.js:18 O_CO_DINH + LOAI.o (bảng pos_anh_the_them, 074_anh_the_them.js); GoiNap.jsx:69, HangThe.jsx:126, DanhSachMon.jsx:118 OAnhCoDinh; BanHangMoi.jsx:434/438/440 + :119 setAnhO.
- A3: anhThe.js LOAI.qua; Settings.jsx:1587 OAnhThe loai="qua"; rewards.js:154-157 trongGiaoDich + xoaTheoMa.
- A4: kh/index.js:137-142 /hang anh, :183-190 nhom_ds + o_co_dinh, :204 /quan (đứng trước router.use(xacThucKhach) :261), /goi-nap anh; doiQua.js:80 /qua anh; HOP_DONG_API_KH.md PHIEN_BAN 43 + Ghi chú v43 + khối máy đọc + nhật ký; thu_HOPDONG_KH.js:153-158.
- A5 (một phần): thu_ANHAPP1 88 đạt · 0 hỏng (mình chạy lại); trên gốc 4 đạt · 56 hỏng (bang_chung_do.txt). Mình chạy lẻ BV-NHAN-TOPPING, BV-NHAN-O-CO-DINH, BV-NHAN-QUA → cả 3 BẮT, đối chứng XANH 88·0. dot_bien.py có đúng 57 tên, khớp bảng trang_thai.md:17. CHƯA ghi vào trang_thai.md: kết quả cả bộ 57 đột biến, npm test, --day-du (phiên chính đang chạy). cong.js chạy: chưa tới.
- A6: viec/ANH-APP-1/TRA_LOI_APPKH.md có v43, trường mới, /quan, bảng chỉ đường kèm chữ nhãn mới (trừ lỗi chữ "xoá" ở dòng 21).
- A7: trang_thai.md, mục A7, 3 thao tác.

P1: client/dist ĐÃ build đúng. Mình build vào thư mục nháp /tmp/claude-0/s/146594344876/scratchpad/dist (npm run build -- --outDir) ra index-nNwN2_ci.js + index-Cjp79GkH.css, trùng tên băm trong client/dist/index.html. Cây git sạch.

Đường tiền: không trường tiền nào mới. Chỗ ghi mới chỉ là ảnh (thân byte, quyền chi_chu_quan, anhThe.js) và ẩn quà (chỉ is_active). Không có số client gửi lên được tin.

K4 (nhãn): mọi ô ảnh MỚI của việc này = OAnhCoDinh ×3 + ô nhóm cố định Topping + ô quà → 5/5 có nhãn nói rõ ảnh hiện ở đâu, chữ khớp code (Nạp / Thẻ / Tất cả: BanHangMoi.jsx:438 / 440 / 434; Topping: :437 + /menu nhom_ds; quà: /qua anh, quầy DoiQua.jsx không vẽ ảnh). Ô của việc cũ ANH-THE-1 (nhóm thường DanhSachMon.jsx:144 {oAnhNhom}, ảnh từng gói GoiNap.jsx:74, ảnh từng hạng HangThe.jsx:115) không bị đổi chữ — đúng.
K5: nhãn chỉ thêm chữ; `nhomSua && …` (DanhSachMon.jsx:121) cùng điều kiện với oAnhNhom (:65), không chặn luồng nào. /quan dùng req.ip = IP thật (index.js:61 ipKhach), nên trần lượt không chặn oan sau Cloudflare.
Đơn giản: không thấy phần nào phức tạp quá mức cần.

CHƯA SOÁT ĐƯỢC:
- Web App KH có thật vẽ ảnh o_co_dinh / nhom_ds / quà, và mục có tên "Đổi quà" không (kho riêng tuquyduong/APP-KH).
- Kết quả cả bộ 57 đột biến, npm test, --day-du (không chạy để khỏi chồng lên phiên chính).
- cong.js chạy.
- Hiển thị thật trên điện thoại (vị trí dòng nhãn quà trong khung cuộn).

BÀI HỌC:
- KHOÁ: nhãn ghép từ prop (`Ảnh ô {ten} …`) thì ca ở MÀN CHA phải so luôn prop chữ (`ten`) theo mã ô, kèm đột biến đổi `ten`. Ca dựng thành phần với `ten` tự đưa vào chưa khoá sự thật của từng màn.
- NGUYÊN TẮC: sau mỗi vòng thêm ca, grep hồ sơ tìm mọi số ca cũ (84 → 88) và mọi dải tên ca (B5b…B5s → B5v).
- NGUYÊN TẮC: một Phát hiện liệt kê "còn lại N chỗ" phải chép ĐÚNG kết quả grep cả file, không chỉ các chỗ người soát nêu.
```

### Vòng sửa 4 — LUAT §6.5 (vòng soát cuối chỉ còn lỗi NHẸ → làm luôn trong phiếu, không gọi agent soát nữa)
- B5o (`cong_cu/thu_ANHAPP1.js`) so thêm `ten` của OAnhCoDinh ở từng màn (GoiNap "Nạp tiền", HangThe "Thẻ thành viên", DanhSachMon "Tất cả") + đột biến
  VS-NHAN-O-SAI-TEN (GoiNap đổi ten thành "Thẻ thành viên") → BẮT ở "✗ B5o GoiNap.jsx (owner) … [["nap","Thẻ thành viên",true]]", đối chứng XANH · 88 · 0.
  Số ca không đổi (88 — thêm vế vào ca có sẵn). Chạy lại trên gốc 21301d1: vẫn 4 đạt · 56 hỏng.
- `bang_chung_do.txt`: "84 ca ở HEAD — B5b…B5s" → "88 ca ở HEAD — B5b…B5v".
- Phát hiện 8: đủ 3 chỗ `err.message` của rewards.js (GET /mau, POST /, PUT /:id) theo grep cả file.
- `TRA_LOI_APPKH.md`: quà bị ẨN bằng nút thùng rác thì ảnh xoá theo; tắt tạm bằng nút bật / tắt thì giữ ảnh.
- Lỗi do chính máy gây (lộ ra ở `--day-du` sau vòng sửa 4, không do người soát nêu): commit nhãn 0e00e3fd đặt dòng nhãn quà BÊN TRONG
  `<div className="table-responsive">`, phá khuôn GIAODIEN5 B2c (`✗ B2c bảng rộng của Cài đặt … cuộn ngang TRONG khung .table-responsive` — PASS 200 · FAIL 1).
  Lượt `--day-du` trước đó cũng ra FAIL 1 mà máy cho là "chạy trùng lúc sửa bài" mà không đọc dòng ✗ (K8 / K2: truy nguyên trước).
  Sửa: `Settings.jsx` bọc `<>…</>`, dòng nhãn đứng TRÊN khung cuộn (cũng giải nghi ngờ vòng 3 "nhãn cuộn ngang cùng bảng"); B5v khoá vị trí mới;
  đột biến VS-NHAN-QUA-TRONG-KHUNG (đưa nhãn lại vào khung) → BẮT. GIAODIEN5 81 đạt · 0 hỏng. Build lại dist (index-BkZKrZWs.js).
  Sửa này chỉ dời một thẻ chữ tĩnh trong JSX (không dữ liệu người dùng, không route) — không mở lại soát bảo mật.
SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật
Bước 8b /soat-bao-mat (phiếu: `## Soát bảo mật: có`). Một subagent độc lập, chỉ đọc, soát diff 21301d1^..HEAD (lúc soát HEAD = 0bbe23ea).
Số lỗi trước lọc: 0 · sau lọc: 0 (bước 2 không tìm ra lỗ hổng nào nên không cần bước 3 lọc báo nhầm).
Báo cáo chép nguyên văn:

Không có lỗ hổng nào đủ tin cậy (≥ 0.8) trong nhánh viec/ANH-APP-1 (từ 21301d1^ tới HEAD, 14 file code, +154/−45). Mình chỉ đọc, không ghi file và không chạy lệnh git nào làm thay đổi kho.

**Các bề mặt mới đã soát và vì sao an toàn**

1. **Ghi ảnh loại 'o' (ba ô cố định) và 'qua' (ảnh quà)**, `server/utils/anhThe.js` hàm `gan` (dòng ~44–67 trong HEAD):
   - PUT và DELETE `/:ma/anh` dùng chung `chuQuan = [authenticate, checkPermission('chi_chu_quan')]`. Chỉ chủ quán ghi hoặc xoá được.
   - Kiểu ảnh lấy theo byte đầu của tệp (`loaiAnh`), không theo Content-Type người gửi khai. Kích thước bị chặn bởi `GIOI_HAN_ANH`.
   - Mã ô 'o' kiểm bằng `Object.hasOwn(O_CO_DINH, p)`, nên không lọt mã lạ hay `__proto__`.
   - Mã quà 'qua' phải là số (`/^\d+$/`) và phải có dòng thật trong `pos_reward_catalog`.

2. **Tên bảng ghép vào câu SQL** (`${B}`, `${bang(loai)}` ở anhThe.js): tên bảng chỉ lấy từ hằng số trong code (`BANG_071` hoặc `BANG_THEM`, qua `LOAI[loai].bang`). `loai` cũng chỉ do code truyền vào. Mọi giá trị người dùng đều đi qua tham số `?`, nên không có đường chèn SQL.

3. **Đọc ảnh công khai** `GET <tien>/anh/:id/:phienBan`:
   - `id` phải là số, phiên bản phải là chuỗi hex.
   - Trả ra kèm `X-Content-Type-Options: nosniff`, và kiểu ảnh là kiểu máy chủ đã tự xác định lúc tải lên.
   - Đường dẫn cũ đã có từ ANH-THE-1, chỉ áp thêm cho hai loại mới.
   - Kiểm thứ tự route: trong `server/routes/products.js` và `server/routes/rewards.js` không có route nào đứng trước chặn mất `/o/...` hay `/anh/...`. `rewards.js` không có `router.use` gắn kiểm tra chung.

4. **`DELETE /api/pos/rewards/:id`** (`server/routes/rewards.js` dòng ~150): vẫn giữ `authenticate` và `checkPermission('manage_promotions')`. Có thêm kiểm `id` là số, và giao dịch `trongGiaoDich` (đã export ở `wallets.js:382`). Lỗi trả qua `loiGhi`, không còn lộ nguyên câu lỗi của máy (`err.message`) như trước. Phần đọc `GET /` cũng chuyển sang `loiMayChu`, kín hơn trước.

5. **`GET /api/kh/quan`** (`server/routes/kh/index.js` dòng ~363, không cần đăng nhập): chỉ đọc ba khoá cố định trong `KHOA_QUAN` (store_name, store_address, store_phone). Đây là thông tin công khai của quán. Câu SQL dùng tham số, có chung trần số lượt theo IP với `/menu`. Không lộ thêm khoá cài đặt nào khác.

6. **`/api/kh/menu`, `/hang`, `/goi-nap`**: chỉ thêm đường dẫn ảnh (`anh`), danh sách nhóm (`nhom_ds`: mã, tên, ảnh, thứ tự) và `o_co_dinh`. Không lộ id nội bộ, không lộ dữ liệu khách. `nhom_ds` chỉ gồm nhóm có món đang trả cho App.

7. **`dsQua` trong `server/utils/doiQua.js`**: chỉ gắn thêm `anh` theo id quà. Không đổi số điểm, phép kiểm `du_diem` hay luồng đổi quà.

8. **Phía quầy** (`client/src/*`): toàn bộ là React vẽ `src={anh}` và chữ thường, không dùng `dangerouslySetInnerHTML`. Phân quyền được giữ ở máy chủ.

9. **Bước nâng cấp `074_anh_the_them.js` và `backup.js`**: chỉ tạo bảng `pos_anh_the_them` và loại bảng này khỏi tệp xuất Excel. Không có bề mặt tấn công mới.

**Ngoài phạm vi bảo mật:** ảnh của quà bị tắt tạm (tắt `is_active` bằng PUT) vẫn mở được qua đường dẫn công khai có phiên bản. Đây là chủ ý ghi trong phiếu (A3) và chỉ là ảnh trang trí, nên mình không xếp là lỗi.

SOÁT BẢO MẬT: ĐẠT

## Kiểm cuối (A5)
- `npm test -- --day-du` (sau vòng sửa 4, HEAD 7e27872a): `ĐẾM (không đoán):  PASS 201  ·  FAIL 0  ·  CẢNH BÁO 1` — cảnh báo duy nhất
  `! route GET có lệnh ghi (1)  — packages.js:196` có từ trước (nhánh không đổi `packages.js`: `git diff --stat 21301d1^ HEAD` không có file này).
- Bộ đột biến đầy đủ: `ĐỐI CHỨNG cong_cu/thu_ANHAPP1.js (bản chưa đột biến): XANH · 88 · 0` / `TỔNG: 59 đột biến · BẮT 59 · SỐNG 0 · HỎNG 0 · LẠC 0`
- Bằng chứng gốc chạy lại sau vòng sửa 4: `--cay-goc 21301d1 --bai cong_cu/thu_ANHAPP1.js` → `4 đạt · 56 hỏng`; SỐ CA HEAD 88 (không đổi — thêm vế vào ca có sẵn).

## Nghiệm thu — đếm đủ 7/7
- A1 ✓ nguyên nhân ghi ở mục "Nguyên nhân A1"; `BanHangMoi.jsx:437` NutTab Topping `anh={anhNhom[dsRieng[0].category]}`; `DanhSachMon.jsx:65,122` ô ảnh nhóm cố định;
  ca B5f, B5s, B5u; đột biến BV-TAB-TOPPING-ANH, VS-TAB-TOPPING-MA-CUNG, BV-KHO-TOPPING-ANH, VS-KHO-TOPPING-LOAI-O, BV-NHAN-TOPPING.
- A2 ✓ `server/utils/anhThe.js:18` O_CO_DINH (hằng MỘT chỗ), `:27` LOAI.o (bảng mới `pos_anh_the_them`, bước `074_anh_the_them.js`), `:90` anhOCoDinh;
  `products.js:513` gan 'o'; ô gắn ảnh `GoiNap.jsx:69`, `HangThe.jsx:126`, `DanhSachMon.jsx:118`; màn Bán hàng `BanHangMoi.jsx:434/438/440`;
  ca B1*, B2*, B5o (mã + tên ô + quyền), B5t; đột biến VS-O-*, BV-O-GAN, BV-TAB-NAP/THE/TAT-CA, BV-GOINAP-O, BV-HANGTHE-O, VS-NHAN-O-SAI-TEN…
- A3 ✓ `anhThe.js:28` LOAI.qua; `rewards.js:164` gan 'qua', `:154` DELETE xoá ảnh trong `trongGiaoDich`; `Settings.jsx` OAnhThe loai="qua" + hộp hỏi báo ảnh bị xoá;
  ca B3a–B3i, B5p, B5p2, B5v; đột biến BV-XOA-QUA-ANH, VS-XOA-QUA-NGOAI-GD, VS-TAT-QUA-CUNG-XOA-ANH, BV-SETTINGS-QUA, BV-HOI-AN-QUA-ANH…
- A4 ✓ `kh/index.js:142` /hang anh, `:184-190` /menu nhom_ds + o_co_dinh, `:204` GET /quan, `:230` /goi-nap anh; `doiQua.js:80` /qua anh; HOP_DONG_API_KH.md PHIEN_BAN 43
  + Ghi chú v43 + khối máy đọc + nhật ký; `thu_HOPDONG_KH.js` ca v43 (186 ca); ca B4a–B4p; đột biến BV-NHOM-DS, VS-NHOM-DS-*, BV-MENU-O, BV-QUAN*, VS-QUAN-*, BV-HANG-ANH, BV-GOINAP-ANH, BV-QUA-ANH.
- A5 ✓ 11 bài đỏ trên gốc 21301d1, xanh trên HEAD (bang_chung_do.txt, đủ 11 dòng SỐ CA); 59 đột biến VS + BV đều BẮT; `--day-du` PASS 201 · FAIL 0;
  /ra-soat 3 vòng + vòng sửa 4 (SOÁT LẦN CUỐI: chat soát thay); soát bảo mật ĐẠT; dist build lại (index-BkZKrZWs.js); `cong.js chay` — dòng ở mục "Cổng" dưới.
- A6 ✓ `viec/ANH-APP-1/TRA_LOI_APPKH.md` — v43, trường mới, /quan, bảng chữ chỉ đường từng chỗ sửa ảnh (chữ nhãn mới theo quyết định 20:25).
- A7 ✓ mục "A7 — chủ quán thử tay trên điện thoại", 3 thao tác.

## Báo cáo 7 mục
```
VIỆC:        ANH-APP-1 — ảnh nhóm Topping / 3 ô cố định / quà + thông tin quán sang App KH (hợp đồng /api/kh v43), gộp ANH-O-1
ĐÃ SỬA:      server/utils/anhThe.js:18,27-28,90 — loại 'o' (O_CO_DINH tat_ca/nap/the) + 'qua' trên bảng mới pos_anh_the_them; anhOCoDinh
             server/nang_cap/074_anh_the_them.js — bảng pos_anh_the_them (chỉ THÊM); server/routes/backup.js:196 — miễn xuất Excel
             server/routes/products.js:513 — gắn route ảnh 'o'; GET /nhom trả o_co_dinh
             server/routes/rewards.js:76,154,164 — GET / kèm anh + loiMayChu; DELETE ẩn quà xoá ảnh cùng giao dịch, mã lạ 404, lỗi qua loiGhi; gắn route ảnh 'qua'
             server/routes/kh/index.js:142,184-190,204,230 — anh ở /hang /goi-nap, nhom_ds + o_co_dinh ở /menu, GET /quan mới
             server/utils/doiQua.js:80 — anh của quà (quầy + App cùng hàm)
             client/src: AnhMon.jsx (NutTab, OAnhCoDinh, nhãn "hiện ở đâu"), BanHangMoi.jsx:434-440 (4 ô vẽ ảnh), DanhSachMon.jsx:65,118,122,
             GoiNap.jsx:69, HangThe.jsx:126, Settings.jsx (ô ảnh quà, nhãn quà ngoài khung cuộn, hộp hỏi ẩn quà), utils/api.js:417,428; client/dist build lại
             HOP_DONG_API_KH.md — v43
BÀI THỬ:     cong_cu/thu_ANHAPP1.js chạy trên gốc 21301d1 → ĐỎ 4 đạt · 56 hỏng (B1a…; khối B5 sập sau B5a — khoá bằng đột biến); sau vá → XANH 88/88.
             10 bài cũ sửa (ANHMON1, ANHTHE1, HANG1, HOPDONG_KH, KHAPI2, KHNAP1, KHOGON2, NHUCAU1, QUAYUI1, SAOLUU2) đều đỏ trên gốc, xanh trên HEAD (SỐ CA ở bang_chung_do.txt).
             59 đột biến VS-/BV-: BẮT 59 · SỐNG 0 · HỎNG 0 · LẠC 0. npm test --day-du: PASS 201 · FAIL 0 · CẢNH BÁO 1 (packages.js:196, có từ trước).
ĐÃ RÀ K4:    grep "BANG_KHONG_XUAT_EXCEL\|pos_anh_the" trong cong_cu → 5 bài khoá danh sách bảng, đã sửa hết; grep "err.message" rewards.js → 3 chỗ
             (GET /mau, POST /, PUT /:id — không chạm, Phát hiện 8), GET / và DELETE đã chuyển loiMayChu / loiGhi; grep "<OAnhCoDinh" → 3 màn, cả 3 khoá mã + tên + quyền (B5o);
             grep "table-responsive\">" Settings.jsx → nhãn quà đứng ngoài khung (GIAODIEN5 B2c xanh); ô ảnh của ANH-THE-1 không đổi chữ.
CHƯA KIỂM:   - "xoá ảnh CÙNG giao dịch" khi ẩn quà: chỉ khoá bằng mẫu nguồn (B3i) + đột biến VS-XOA-QUA-NGOAI-GD — chưa có ca hành vi chèn lỗi giữa giao dịch
               (khung bài không móc tx.run); lệch thì chỉ thừa ảnh, không tiền.
             - Trên bản gốc khối UI B5 sập ngay sau B5a (NutTab chưa có) → các ca B5b…B5v không đếm là "đỏ đúng câu" trên gốc; khoá bằng đột biến trên HEAD.
             - Điện thoại thật / màn hình thật (vị trí nhãn, ảnh hiện trên tab) — chủ quán thử theo mục A7.
             - Turso production: bước 074 chạy trên kho thử của bài thử, chưa chạy trên Turso thật (chạy khi deploy).
             - Dữ liệu store_name / store_address / store_phone thật trên production (POS chưa có ô sửa — Phát hiện 1); /quan có thể trả null.
             - Web App KH có vẽ ảnh mới hay không — kho riêng APP-KH.
GIT:         98e35d40 ANH-APP-1: trang_thai — kiểm cuối (day-du 201·0, 59/59 đột biến), nghiệm thu 7/7, báo cáo 7 mục, bài học
             7e27872a ANH-APP-1: vòng sửa 4 — nhãn quà ra NGOÀI khung cuộn .table-responsive (GIAODIEN5 B2c đỏ), B5v khoá vị trí, + đột biến VS-NHAN-QUA-TRONG-KHUNG, build dist
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 4 · BỎ 2 — chi tiết ở ## Bài học dưới
```

## Bài học
Sự cố của việc: người soát 3 vòng bắt 4 + 4 + 4 lỗi (đều NHẸ); bài tự gây đỏ GIAODIEN5 B2c; lượt --day-du FAIL 1 bị gán nhầm "chạy trùng";
nhật ký người gác (cả file, theo lệnh grep "ma") có 22 lần chặn (B-PHANTICH 8, B-CHUONGTRINH 6, B-BIMAT-CHU 3, B-CD-VITRI 2, GIT-TUYCHON / GIT-RM / GIT-LENH mỗi thứ 1 — tách lệnh, commit trước khi chạy);
kho nông làm BH2 / SAOLUUDEM1 / NDAPI1 "bad revision" (fetch --unshallow, không sửa gì); neo đột biến hỏng 4 lần sau khi đổi code.

KHOÁ
1. Nhãn ghép từ prop (`Ảnh ô {ten} …`) → ca ở MÀN CHA so luôn prop chữ theo mã + đột biến đổi prop. ĐÃ LÀM: B5o so `ten`, VS-NHAN-O-SAI-TEN BẮT.
2. Chèn phần tử vào khuôn giao diện có phép kiểm cấu trúc (`.table-responsive` > `<table>`) → ca vị trí + đột biến đưa phần tử vào trong khung.
   ĐÃ LÀM: B5v khoá nhãn NGOÀI khung, VS-NHAN-QUA-TRONG-KHUNG BẮT (GIAODIEN5 B2c canh khuôn chung).
3. Ca có tên hứa "đúng kiểu / nhớ lâu" phải đọc header thật. ĐÃ LÀM (vòng sửa 1): `goi` trả headers, B2b/B3b so content-type + cache-control + nosniff, VS-ANH-CACHE-NGAN BẮT.

NGUYÊN TẮC (đề xuất cho KHUON_LOI.md — ngoài Phạm vi, máy không tự sửa; chat soát duyệt)
1. K2/K8 — `--day-du` ra FAIL thì đọc NGUYÊN dòng ✗ trước khi gán "chạy trùng / thất thường". Đã gây: ANH-APP-1 lượt FAIL 1 (GIAODIEN5 B2c) bị bỏ qua một lần,
   lộ ra ở lượt sau. Chặn: mọi FAIL ghi tên phép vào trang_thai trước khi chạy lại.
2. K4 — chuyển một route sang loiGhi / loiMayChu → grep `err.message` CẢ FILE và chép ĐÚNG kết quả grep vào Phát hiện (vòng 2 + 3: Phát hiện 8 thiếu GET /mau).
3. K1 — sau mỗi vòng sửa grep hồ sơ (bang_chung_do, trang_thai, thư) tìm mọi số ca cũ và dải tên ca cũ (84 → 88, B5b…B5s → B5v).
4. K1 — thư cho chat khác dùng ĐÚNG tên thao tác trên màn (Ẩn quà = xoá mềm, khác tắt tạm), không gọi chung là "xoá" (TRA_LOI_APPKH vòng 3).

BỎ
1. Biến tên có dấu (`lạ`) trong bài thử — một lần, đã đổi `maLa`.
2. Kho nông làm 3 bài cũ "bad revision" — skill bước 1.3 đã có cách (`fetch --unshallow`), không cần khoá mới.

Dọn: không có lời dặn nào trong KHUON_LOI.md / CLAUDE.md mà việc này thay bằng phép máy.
Stop hook: chỉ đòi push — đã push; không có yêu cầu git config / amend / rebase.

## Cổng — node tu_chay/cong.js chay . 21301d1^ HEAD viec/ANH-APP-1 (HEAD 98e35d40, cây sạch)
- Lần 1: ✗ CỔNG ĐỎ (CHẠY) — 1 lý do. Nguyên dòng:
  `✗ [A13] npm test đỏ:` … `✗ bài chạy thật cong_cu/thu_DONHOP1.js xanh (13.6 s)  → ✗ D5 [390px] đơn mã Ahamove: Phí giao 24.000 · Mã Ahamove −3.000 · Giảm phí giao −5.000 · cộng đúng Tổng 35.000  — -1 3000 5000 35000`
  Truy nguyên: D5 không thấy dòng "Phí giao:" (−1) trong khi ba dòng khác của CÙNG hộp chi tiết có đủ → hộp chưa vẽ xong lúc đo. Màn Lịch sử đơn và
  `thu_DONHOP1.js` không nằm trong nhánh (`git diff --stat 21301d1^ HEAD -- client/src` chỉ 7 file: BanHang, CaiDat, Kho, Settings, api.js).
  Chạy riêng `node cong_cu/thu_DONHOP1.js` 3 lần: 45 đạt · 0 hỏng ×3; `--day-du` ngay trước (HEAD 7e27872a) cũng PASS 201 · FAIL 0.
  Không sửa bài thử (K8). CHƯA KIỂM: chưa dựng được đỏ tất định cho D5 — ghi Phát hiện 10 dưới.
- Lần 2 (cùng HEAD, không đổi gì): ✓ CỔNG CHẠY ĐẠT. Kèm 2 dòng cảnh báo (không phải ✗):
  `· CẢNH BÁO A16: cong_cu/thu_ANHAPP1.js chạy trên gốc in 60 ca ≠ 88 ca ở head — bài dừng sớm trên gốc thì bỏ qua` → đúng trường hợp "dừng sớm": khối B5 sập sau B5a trên gốc (bang_chung_do.txt).
  `· CẢNH BÁO A16: cong_cu/thu_HOPDONG_KH.js chạy trên gốc in 183 ca ≠ 186 ca ở head` → trên gốc bài in 182 đạt · 1 hỏng (đỏ đúng ca v43, bang_chung_do.txt); ca phụ chỉ
  sinh khi khối v43 có mặt — không phải bằng chứng cũ (SỐ CA HEAD 186 trong bang_chung_do.txt khớp số cổng đếm ở head).
- Phát hiện 10: `cong_cu/thu_DONHOP1.js` D5 [390px] đo dòng "Phí giao:" ngay sau `moDon(dAha)` mà không chờ dòng đó hiện — đỏ thất thường 1 lần dưới tải (cổng chạy song song).
  Đề xuất (ngoài Phạm vi): `gia3` chờ `hop.locator(...).first().waitFor()` trước khi đếm. Không sửa trong việc này.
✓ CỔNG CHẠY ĐẠT
HEAD ĐÃ KIỂM: 98e35d40

## Chat POS bàn 48 — ghép main + gộp
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 20e2093b
