# DONVI-1c — trạng thái

## Đối chiếu bản chụp (bước 1)
```
259d5a6 PHIEU: DONVI-1c — báo cáo, Đơn theo hộ, tab Thuế, hai nút đếm két (chat POS bàn 54)
1f521f7 Merge pull request #286 from pos-tuquyduong/viec/DONVI-1b
11247fb DONVI-1b: HEAD ĐÃ KIỂM aa3e4dcc
```
HEAD = FETCH_HEAD = `259d5a6` (không phải kéo). Mốc = `259d5a6`, gốc so cho cổng = `259d5a6^`.

## Ghi chú phiên
- Hook mở phiên nhắc gọi bộ nhớ; người gác của kho chặn công cụ đó nên không dùng.
- Phiên bị tóm tắt giữa bước 2 và 3 (hết khung trí nhớ): đã đọc lại các file sắp sửa trước khi viết kế hoạch.
- Kho mở ở dạng nông: `thu_BH2`, `thu_SAOLUUDEM1`, `thu_NDAPI1` đỏ vì thiếu lịch sử → `git fetch -q --unshallow origin viec/DONVI-1c`, chạy lại xanh.

## Ảnh hưởng (luật 9)
**ĐỔI (chỉ khi quán có hộ thứ hai):** mọi cửa `/reports/*`, `/kenh/bao-cao`, `/packages` (danh sách), `/orders` (danh sách, số đếm), `/orders/cho-thu` (thêm nhãn). Câu trả lời thêm `ho`, `cac_ho`, `ten_ho_khac`.
**ĐỔI (mọi quán):** thêm tab Thuế + hai cửa `/reports/thue`, `/reports/thue/xuat`; cột `lan_dem` ở bảng đối soát (bước nâng cấp 122, chỉ THÊM); đầu trang Báo cáo cho phép xuống dòng.
**PHẢI GIỮ NGUYÊN (có ca khoá):** quán một hộ — câu trả lời báo cáo giống từng byte (S1, S2, K1); công thức tiền (kính lọc đặt trước câu cũ, không viết lại công thức nào — X1); `/api/kh`, hợp đồng Chi Mai (S8, `thu_NDAPI1`);
tạo / huỷ / thu đơn (`orders.js` chỉ đổi câu đọc danh sách); dòng đếm két cũ không có lựa chọn (Q9); lịch sử đơn của một khách và gói của một khách — đủ cả hai hộ (O9, S7); bất biến Đối soát vẫn chạy cả quán (D1).
**Song song:** KH-THEM-TT-2 chỉ chung `kiem_tra_truoc_khi_giao.js` (thêm hai dòng gọi bài thử). Số bước nâng cấp 122 do phiếu cấp.

## Chỗ vá → đột biến
144 đột biến, chạy từng nhóm theo tên, có đối chứng (kết quả ở mục Kết quả kiểm).
| Chỗ vá | Đột biến |
|---|---|
| Kính lọc, luật chia (`server/ho/loc.js`) | BV-LOC-DON BV-LOC-VI BV-LOC-NHAT-KY-DON BV-LOC-HOAN BV-LOC-HOAN-TIEN-MAT BV-LOC-GOI VS-VI-KHONG-DOC-HO-TREN-DONG BV-QUAN-MOT-HO VS-TAT-HO-LA-GOP-TIEN VS-LUON-XEM-HO-1 VS-KINH-BOC-CA-MOT-HO BV-KINH-HO-LA BV-KINH-CAU-WITH |
| Xem hộ khác ở màn Đơn, nhãn hộ (`loc.js`) | BV-XEM-HO-KHAC-QUYEN VS-LO-DANH-SACH-HO BV-HO-KHONG-CO BV-NHAN-HO-KHAC |
| Báo cáo ngày (`doanhThuNgay.js`, `reports.js`) | BV-NGAY-TONG-DON BV-NGAY-GOI BV-NGAY-VI BV-NGAY-MON-BAN-CHAY BV-NGAY-DANH-SACH BV-NGAY-HOAN BV-NGAY-THUC-THU |
| Báo cáo kỳ, sản phẩm, nhân viên, chiết khấu (`reports.js`) | BV-DOANH-THU-KY BV-SAN-PHAM BV-NHAN-VIEN BV-NHAN-VIEN-HOAN BV-CHIET-KHAU-TONG BV-CHIET-KHAU-MA BV-CHIET-KHAU-VOUCHER BV-CHIET-KHAU-NGAY |
| Đối soát (`doiSoat.js`) | BV-DOI-SOAT-HO BV-DS-TIEN-MAT BV-DS-CHUYEN-KHOAN BV-DS-NAP-VI BV-DS-CHI-VI BV-DS-GIAO VS-DS-GIFT-THEO-HO VS-DS-SAN-CHUYEN-THEO-HO BV-DS-LECH-GHI-HO VS-DS-LECH-GHI-HO-DANG-BAN VS-DS-HOI-HO-NGOAI-LUOT |
| Dòng lệch → hộ, mỗi kiểu mô tả (`doiSoat.js` ganHo) | BV-LECH-DON-SO BV-LECH-GOI-SO BV-LECH-SO-VI BV-LECH-PHIEN BV-LECH-MUA-GOI-THE BV-LECH-PAYOS BV-LECH-TINGEE VS-LECH-TINGEE-LUON-HO-1 VS-LECH-TINGEE-TIN-LA VS-LECH-SO-VI-XET-SAU VS-LECH-MA-DON-CUOI-CAU VS-LECH-MA-DON-KHONG-NEO VS-LECH-DON-SO-KHONG-NEO VS-LECH-DON-SO-CHI-DAU-CAU VS-LECH-GOI-KHONG-NEO BV-LECH-PHIEN-CUOI-CAU VS-LECH-PHIEN-KHONG-NEO VS-VI-THEO-HO-DANG-BAN |
| Sổ sách | BV-SO-SACH-HO BV-SS-NAP BV-SS-BAN BV-SS-THUONG |
| Kênh bán, Gói | BV-KENH-HO VS-KENH-LECH-THEO-HO BV-KENH-DONG-TRONG BV-GOI-HO VS-GOI-CUA-KHACH-BI-GIAU |
| Danh sách Đơn (`orders.js`, `don-mo-rong.js`, `donQuay.js`) | BV-DON-LOC-HO VS-DON-GIAU-BILL-CHUA-THU VS-DON-GIAU-DON-CHO-LAM VS-DON-CHON-HO-VAN-LAN BV-DON-SO-DEM VS-DON-LICH-SU-KHACH BV-CHO-THU-NHAN |
| Thuế + Excel (`server/ho/thue.js`) | BV-THUE-HO BV-THUE-NAP BV-THUE-GOI VS-THUE-TINH-CA-TIEN-THUA VS-THUE-KHONG-TRU-HOAN VS-NGUONG-TREN-80 VS-NGUONG-VUOT-KHI-BANG VS-NGUONG-LAM-TRON-LEN BV-EXCEL-HO VS-EXCEL-TOI-HET-THANG BV-THUE-QUYEN BV-EXCEL-QUYEN BV-EXCEL-THANG-SAI |
| Đếm két (`server/ho/ket.js`) | VS-KET-DEM-MOI-VAN-DOAN VS-KET-SUA-NHU-DEM-MOI BV-KET-SUA-CHOT-LAN-TRUOC BV-KET-SUA-TRUOC-KHI-RUT BV-KET-SUA-DUNG-LAN BV-KET-CHU-LA VS-KET-DIEN-DONG-CU |
| Màn: đổi hộ, két | BV-MAN-DOI-HO VS-MAN-TAI-MOI-NHIP VS-MAN-TAI-KHI-VE-MOT-HO BV-HAI-NUT-DEM VS-NUT-SUA-GUI-MOI BV-NUT-SUA-NOI-LAN-NAO VS-HAI-NUT-NGAY-MOT-KHAY |
| Màn: Đối soát, Sổ sách, Kênh, Báo cáo | BV-MAN-DS-CA-QUAN VS-MAN-CA-QUAN-KHI-MOT-HO BV-MAN-DS-LECH-HO BV-MAN-DS-DOI-HO BV-MAN-SO-SACH-CA-QUAN BV-MAN-KENH-CA-QUAN BV-MAN-BAO-CAO-HO BV-MAN-BAO-CAO-DOI-HO |
| Màn: trả lời cũ về muộn, giữ ô đang gõ | BV-MAN-DS-VE-MUON VS-MAN-DS-MO-NUT-SOM VS-MAN-DS-BAO-LOI-CU BV-MAN-DS-GIU-O VS-MAN-DS-GIU-O-KY-KHAC VS-MAN-DS-GIU-O-MOI-LUC VS-MAN-DS-GIU-O-THEO-DANG-CHAY VS-MAN-DS-GIU-O-QUEN-NHO-KY BV-MAN-KENH-VE-MUON VS-MAN-KENH-BAO-LOI-CU BV-MAN-BAO-CAO-VE-MUON VS-MAN-BAO-CAO-BAO-LOI-CU VS-MAN-BAO-CAO-HET-TAI-SOM BV-MAN-DON-VE-MUON VS-MAN-DON-BAO-LOI-CU VS-MAN-DON-HET-TAI-SOM VS-MAN-DON-DEM-LUOT VS-MAN-DON-TAI-THEO-LUC-BAM VS-MAN-DON-KHOA-THIEU-NGAY VS-MAN-DON-KHOA-THIEU-HO-CHON VS-MAN-DON-KHOA-THIEU-HO |
| Màn: Thuế | BV-TAB-THUE-LINK VS-THANH-DO-SAI-DAI BV-NHAC-NGUONG BV-XAC-NHAN-KE-TOAN VS-EXCEL-LUON-THANG-NAY |
| Màn: Đơn | BV-MAN-DON-NHAN-HO VS-MAN-DON-CONG-CA-HO-KIA VS-MAN-DON-CHON-HO-DEM-0 BV-MAN-DON-GUI-HO BV-MAN-DON-DOI-HO BV-MAN-DON-HO-KHAC-CAU |

## Ảnh để chủ quán chốt
Trong `viec/DONVI-1c/anh/`, mỗi màn hai cỡ `_390` (điện thoại) và `_1024` (máy tính bảng), dữ liệu thử:
1. `1_hom_nay_hai_nut_dem_ket` — Hôm nay › Đối soát: "Số của …", khay chờ đếm, hai nút **Sửa số vừa đếm** / **Đếm lần mới**.
2. `2_bao_cao_hang_ngay` — Hàng ngày, ghi hộ ở đầu trang.
3. `3_don_cua_ho` — Đơn: ô **Đơn của hộ**, bill chưa thu của hộ kia có nhãn vàng. `3b_don_xem_ho_kia` — đã chọn xem hộ kia.
4. `4_thue` — tab Thuế. `4b_thue_tu_80_phan_tram` — khi đã qua 80 % ngưỡng.

## Soát lần 1 (agent độc lập, trên 1236e164) — KHÔNG ĐẠT
```
KHÔNG ĐẠT. Không thấy lỗi NẶNG do bản sửa này sinh ra. Còn 1 lỗi chia tiền sai hộ (gốc từ 1b, nay lan sang báo cáo) cần chủ quán hoặc chat quyết, và 6 lỗi NHẸ sửa được trong phạm vi.
LỖI TÌM ĐƯỢC
1. server/ho/loc.js:26-31 (hoCuaDon không tìm thấy đơn → hộ 1) + server/routes/orders.js:2373-2480 (DELETE /:id) — K4 — đụng tiền theo hộ: NẶNG nhưng hiếm. Xoá đơn thì dòng pos_orders mất thật, nhưng
   pos_hoan_tien, pos_hoan_tien_mat và pos_order_log ở lại → rơi về hộ 1. Đo bằng tongHop: đơn hộ 2 80.000 tiền mặt, đã hoàn 30.000; trước xoá hộ 1 rong 100.000 / hộ 2 rong 50.000; sau xoá hộ 1 rong 70.000,
   tra_ra 30.000 / hộ 2 rong 0. Khay hộ 1 báo thừa oan 30.000. Khay đã sai kiểu này từ 1b. Cột "Hoàn trả" và tab Thuế không dính. Sửa ở đường xoá là ngoài phạm vi phiếu. Hướng gọn nhất: chặn xoá đơn đã có khoản
   hoàn, giống server/utils/donThu.js:46-47. Giới hạn bằng chứng: giả lập câu DELETE cuối route, không gọi route.
2. server/utils/doiSoat.js:745-770 (ganHo) — K4 — NHẸ. Dòng Tingee "không thuộc phiên nào" của tài khoản hộ 2 (khoá tingee:ho2:…) biết chắc hộ nhưng không được gắn.
3. cong_cu/thu_DONVI1c.js ca D2 — K3 — NHẸ. HO_CUA_KHOA có 6 mẫu, D2 chỉ thử mẫu "đơn MÃ".
4. cong_cu/thu_DONVI1c.js:361-365 ca C5/C6 — K3 — NHẸ. Lệnh đền r2 không được kiểm mã trả về; không ca nào khẳng định khoản đền rơi vào hộ 1.
5. client/src/components/DoiSoat.jsx:80-81, 90 — K1 — NHẸ. Chú thích "giữ ô đang gõ" sai: chay() gọi setKet, setSaoKe → mất chữ khi quầy đổi hộ.
6. DoiSoat.jsx:74-87, Reports.jsx:90-119, BaoCaoKenh.jsx:35 — K4 — NHẸ. Không chặn câu trả lời cũ về muộn.
7. server/routes/don-mo-rong.js:25-37 + ca O10 — K1 — NHẸ. Không màn nào gọi /orders/cho-thu; tên ca nói sai.
NGHI NGỜ: cột "Trừ tài khoản khách" ở tab Thuế gồm cả tiền thưởng / quà · chữ hướng dẫn "Sửa số vừa đếm" chưa nói gõ số của lúc đó · hộ không có đơn sàn trong tuần có thể mất dòng ghi số sàn chuyển ·
  Gói SP mở theo một khách không ghi là cả hai hộ · thue.js chạy cả soSach chỉ để lấy giu_ho.tong.
ĐÃ SOÁT, THẤY ĐÚNG: két (dò tay các dãy), kính lọc, lệch kênh so cả quán, quán một hộ / đơn cũ / màn cũ không bị chặn.
NGHIỆM THU: 6/8 mục đủ bằng chứng; thiếu một phần: vế "đền"; phiên chính chạy: --day-du, chay_thu, cong.
CHƯA SOÁT ĐƯỢC: không chạy lại đột biến và lượt đỏ trên gốc; S1g cần --goc không chạy; ảnh xem 3/12; không đo trên Turso thật.
BÀI HỌC: KHOÁ — mọi lệnh ghi trong ca phải khẳng định mã trả về; bảng nhiều mẫu nhận dạng thì mỗi mẫu một ca + một đột biến. NGUYÊN TẮC — suy hộ qua bảng khác thì hỏi "dòng gốc bị xoá thì sao"; thêm tự tải lại
  thì mọi màn phải chặn câu trả lời cũ về muộn.
```
(Rút gọn chữ, giữ nguyên mọi lỗi, số và file:dòng.) **Vòng sửa 1** (`9c7c87ce`): sửa 2–7 và ba điểm nghi ngờ đầu (kênh: D6b). Điểm 1 → Phát hiện (đường xoá đơn ngoài phạm vi, phiếu cấm đụng).

## Soát lần 2 (agent độc lập, trên 5a4a9578) — KHÔNG ĐẠT
```
KHÔNG ĐẠT. Không có lỗi NẶNG, không thấy đồng nào tính sai. Còn 4 lỗi NHẸ, trong đó lỗi 1 do vòng sửa 1 sinh ra. Cả 4 sửa được trong Phạm vi.
LỖI TÌM ĐƯỢC
1. client/src/components/DoiSoat.jsx:83 + :94 — `giuO` giữ ô nhập của KỲ KHÁC — K5/K4 — NHẸ. Mở tuần 14–20.12 (đã so + ghi chú), đổi ô ngày sang 22.12 chưa bấm "Đối soát", quầy tự đổi hộ → màn tải tuần 21–27.12
   nhưng ô vẫn tích và mang ghi chú tuần 14; bấm Lưu thì tuần chưa so bị ghi là đã so. Chiều ngược: hộ đổi hai lần khi lượt trước chưa về thì chữ đang gõ vẫn mất. Đã chạy cả hai.
2. server/utils/doiSoat.js:752-753 (ganHo, nhánh Tingee) — gán nhầm hộ — K4 + K1 — NHẸ (chỉ sai nhãn). a) tin không có mã giao dịch: khoá tingee:tin-la:<băm> mất dấu ho2 → bị gán hộ 1. b) tiền vào tài khoản LẠ không
   thuộc phiên: thanh-toan.js:215 ghi khong_phien trước dòng gắn cụm "tiền vào tài khoản khác" → vẫn gán cho hộ ký khoá; chú thích "tài khoản lạ → không gán" sai.
3. cong_cu/thu_DONVI1c.js ca D2c + đột biến VS-LECH-TINGEE-TK-LA — K3 — NHẸ. Dữ liệu ca "tài khoản lạ" không đường thật nào sinh ra.
4. cong_cu/thu_DONVI1cUI.js D9 / D10 / B4 / B4b + dot_bien.py — K3 — NHẸ. 7 đột biến gỡ vế `luot` ở catch / finally và vế giữ ô đều SỐNG; VS-MAN-DS-MO-NUT-SOM không làm đúng tên.
7 ĐIỂM CỦA LẦN SOÁT 1: 1 ghi Phát hiện · 2 còn lỗi 2 · 3, 4, 7 đúng · 5 sai khi khác kỳ · 6 hành vi đúng, thiếu khoá · dòng kênh trống đúng.
NGHI NGỜ: ghi chú tay ở sổ ví nhắc mã đơn hộ kia → gán theo mã đơn · payOS / SePay không thuộc phiên hiện "cả quán" dù hai cổng chỉ có tài khoản hộ 1 · Orders.jsx tải ngầm 15 giây cũng tăng luotTai, máy chủ luôn chậm
  quá 15 giây thì mọi câu trả lời bị bỏ (chỉ suy từ code) · dòng kênh trống chưa hiện "dự kiến về cả quán".
NGHIỆM THU: 6/8; mục 7 ảnh 1 và 4 cần chụp lại; mục 8 phiên chính chạy. dist dựng lại không khác một byte.
CHƯA SOÁT ĐƯỢC: không chạy lại 121 đột biến, lượt đỏ trên gốc, S1g; xem 2/12 ảnh; không thử trình duyệt thật / Turso; lỗi 2 chứng minh ở mức hàm.
BÀI HỌC: KHOÁ — giữ ô đang gõ buộc vào KHOÁ dữ liệu (kỳ), không buộc vào trạng thái đang chạy; chặn trả lời muộn có ba vế, mỗi vế một đột biến, thử cả hai thứ tự về. NGUYÊN TẮC — dữ liệu ca thử phải là thứ đường ghi
  thật sinh ra được.
```
(Rút gọn chữ, giữ mọi lỗi và file:dòng.) **Vòng sửa 2** (`6938ac6f`): sửa cả 4 + nghi ngờ đầu (sổ ví xét trước mã đơn). Lỗi 2b: nhãn = hộ có khoá ký tin, chú thích sửa cho đúng (nơi ghi nằm ở `thanh-toan.js`, ngoài
Phạm vi). Kèm `Orders.jsx` cùng khuôn (K4): trước đó cũng chưa có ca khoá → O9, O9b.

## Soát lần 3 (agent độc lập, trên bd5b96e1) — KHÔNG ĐẠT
```
KHÔNG ĐẠT. Không có lỗi tiền: không thấy đồng nào tính sai. Còn 2 lỗi NHẸ (không đụng tiền / điểm / ví, không lộ thông tin), cả hai trong Phạm vi. Lỗi 1 đáng sửa trước vì nó đụng cả quán MỘT hộ đang chạy.
LỖI TÌM ĐƯỢC
1. client/src/pages/Orders.jsx:144 + :158, :165, :169 (kèm nhịp 15 giây ở :116) — K5 + K4 — NHẸ. Mỗi lần tải ngầm 15 giây cũng tăng luotTai; hạn chờ là 20 giây (utils/api.js:98). Máy chủ không trả lời thì lượt nào
   hết hạn cũng đã là "lượt cũ" → bỏ cả ba vế: mở màn lúc máy chủ treo thì "Đang tải…" mãi, không báo; đang mở thì không dải vàng, danh sách cũ đứng im (trái CLAUDE §5.8, đúng tình huống HAN-CHO-1 đã vá). Đã chạy so với
   bản gốc. Có từ 6911bd67. Hướng: chặn theo KHOÁ dữ liệu (hộ + ngày đang xem) thay vì số lượt.
2. server/utils/doiSoat.js:744-755 (HO_CUA_KHOA / ganHo) — K4 — NHẸ (chỉ sai nhãn). Vòng sửa 2 chỉ vá "sổ ví #"; ba dòng khác có chữ người gõ vẫn gán sai hộ: báo tiền "Mở lại" có ghi chú nhắc đơn hộ kia; xác nhận tay (lý do
   nhắc đơn hộ kia); nhật ký đổi cách trả (lý do gõ). Hướng: dòng có su_kien tra su_kien trước; mã đơn chỉ lấy ở vị trí máy ghi.
BỐN ĐIỂM VÒNG SỬA 2: đúng cả bốn; riêng cách chặn ở Orders.jsx gây lỗi 1.
THỨ TỰ SOÁT: K3 110/0, 50/0, 15 đột biến lẻ BẮT 15/15 · đường tiền không đổi công thức · /api/kh, hợp đồng Chi Mai không đổi · két Q1–Q12 xanh · Σ hai hộ = cả quán xanh · dist dựng lại không khác một byte · không code chết.
NGHI NGỜ: đổi ô ngày chưa bấm "Đối soát" rồi quầy đổi hộ → màn sang kỳ mới, ghi chú đang gõ của kỳ cũ mất (không ghi nhầm sổ) · doiBuoc tải lại theo hộ / ngày lúc bấm (sửa lỗi 1 theo khoá là hết).
NGHIỆM THU: 7/8; thiếu mục 8 (phiên chính chạy).
CHƯA SOÁT ĐƯỢC: 119 đột biến còn lại, lượt đỏ trên gốc, S1 với --goc, 9/12 ảnh, trình duyệt thật, Turso thật.
BÀI HỌC: KHOÁ — màn có nhịp tự tải mà chặn trả lời muộn thì phải có ca "máy chủ treo, nhịp ngắn hơn hạn chờ". NGUYÊN TẮC — "lượt mới nhất" không phải "đúng dữ liệu đang xem"; nhận dạng khoá từ câu mô tả thì neo ở vị trí máy
  sinh ra, không quét cả câu có chữ người gõ.
```
(Rút gọn chữ, giữ mọi lỗi và file:dòng.) **Vòng sửa 3** (`5f9f9d23`): sửa cả hai theo đúng hướng trên.

## Soát lần 4 (agent độc lập, trên 1857c00c) — KHÔNG ĐẠT, chỉ còn lỗi nhẹ
```
KHÔNG ĐẠT. Không có lỗi tiền: không thấy đồng nào tính sai, không lộ dữ liệu. Còn 3 lỗi NHẸ, đều trong Phạm vi. Lỗi 1 do vòng sửa 3 sinh ra và chạm cả quán MỘT hộ. Đã hết 3 vòng và chỉ còn lỗi nhẹ, nên theo LUAT §6.5
đây là trường hợp "vòng sửa 4", chat soát thay.
LỖI TÌM ĐƯỢC
1. client/src/pages/Orders.jsx:147-148, 161, 169, 172; nơi gọi :231, :817, :921, :929, :940 — K4/K5 — NHẸ. "Đang tải…" kẹt tới nhịp 15 giây kế tiếp: loadOrders() gọi sau một lệnh chờ lâu (xoá hẳn, huỷ, hoàn) là hàm của
   lần vẽ CŨ; ngày hoặc hộ đã đổi trong lúc chờ thì bật "Đang tải" mà không tắt, danh sách bị che. Đã chạy cả hai trường hợp (quầy đổi hộ; quán một hộ bấm "Hôm qua"). Hướng: gọi hàm tải MỚI NHẤT qua ref.
2. cong_cu/thu_DONVI1cUI.js (nhóm O) + dot_bien.py — K3 — NHẸ. Bỏ ngày hoặc bỏ xemHo.ho khỏi khoaXem → hai đột biến SỐNG. Mỗi phần của khoá cần một ca + một đột biến.
3. server/utils/doiSoat.js:751 — K4 — NHẸ, chỉ sai nhãn, hiếm. Dòng của đơn ĐÃ XOÁ HẲN ("đơn null: …") trượt tới mã đơn trong lý do người gõ → có thể gán nhầm hộ. Hướng: neo mẫu ở đầu câu.
HAI ĐIỂM VÒNG SỬA 3: đúng lỗi được báo; mọi câu mô tả của đơn còn tồn tại ra đúng khoá máy ghi.
THỨ TỰ SOÁT: 110/0, 53/0, 10 đột biến lẻ BẮT 10/10 · quán một hộ ở máy chủ không đổi · đường tiền dời nguyên câu, orders.js chỉ đổi GET · /api/kh, hợp đồng không đổi dòng nào · dist giống hoàn toàn · không code chết.
NGHI NGỜ: doiBuoc cùng gốc lỗi 1 · xoá hẳn đơn đã hoàn: ngoài phạm vi, ghi Phát hiện.
NGHIỆM THU: 7/8; thiếu mục 8 (phiên chính chạy).
CHƯA SOÁT ĐƯỢC: đột biến còn lại, lượt đỏ trên gốc, S1 với --goc, 10/12 ảnh, trình duyệt thật, Turso thật.
BÀI HỌC: KHOÁ — khoá nhiều phần thì mỗi phần một ca + một đột biến; bật và tắt "Đang tải" cùng một điều kiện, thử lệnh ghi về sau khi đã đổi thứ đang xem. NGUYÊN TẮC — hàm tải gọi sau lệnh chờ là hàm của lần vẽ cũ; nhận
  khoá từ mô tả thì neo ở đầu câu và thử cả dòng gốc đã bị xoá.
```
(Rút gọn chữ, giữ mọi lỗi và file:dòng.) **Vòng sửa 4** (`aabcdcf1`, theo LUAT_XAY_APP mục 6.5): sửa đúng cả ba, theo hướng trên. Không gọi agent soát code nữa.

SOÁT LẦN CUỐI: chat soát thay

## Phát hiện
1. **Xoá hẳn một đơn đã hoàn tiền** (`DELETE /orders/:id`, chỉ chủ quán): dòng đơn mất nhưng dòng hoàn tiền ở lại, không còn biết của hộ nào → rơi về hộ 1, khay hộ 1 báo thừa oan đúng số đã hoàn. Có từ DONVI-1b, đường
   xoá ngoài Phạm vi. Đề xuất: chặn xoá hẳn đơn đã có khoản hoàn (giống `server/utils/donThu.js`), hoặc ghi hộ lên dòng hoàn trước khi xoá. Đo trên dữ liệu dựng, chưa chạy qua cửa thật.
2. Tab **Sự cố** (`damages.js`) và **Yêu cầu hoàn** (`refunds.js`) chưa lọc theo hộ — ngoài Phạm vi, vẫn hiện cả quán.
3. Cửa `/orders/cho-thu` hiện không màn nào gọi (bill chờ thu ở màn Bán hàng đi đường khác). Giữ nhãn hộ ở máy chủ, chưa xoá.
4. Luật 8 của phiếu 1b coi gói trả trước như tiền nhận trước, phiếu 1c lại cấm đổi luật doanh thu → tab Thuế tính gói vào ngày bán như Báo cáo, tách riêng một cột trong Excel. Chủ quán hỏi kế toán.
5. Lọc hộ ở màn Đơn là cách trình bày, không phải bức tường bí mật: xem lịch sử của một khách vẫn thấy đơn cả hai hộ (cố ý).
6. Tiền Tingee vào tài khoản lạ, không thuộc phiên nào: nhãn hộ = hộ có khoá ký tin (`thanh-toan.js` chưa ghi số tài khoản lạ vào lý do ở nhánh này).
7. Đổi ô ngày ở Đối soát mà chưa bấm "Đối soát", rồi quầy đổi hộ → màn sang kỳ mới, ghi chú đang gõ dở của kỳ cũ mất (không ghi nhầm sổ).

## Soát bảo mật
**Lần 1** (trên `bd5b96e1`): 0 lỗ hổng HIGH / MEDIUM trước lọc, 0 sau lọc. Còn treo: chưa kiểm hai bài thử có khoá thật không → lần 2 đọc trọn. Sau lần 1 code đổi (vòng sửa 3, 4) nên soát lại cả nhánh.
**Lần 2** (trên `ff57fe2e`; sau đó chỉ bỏ một vế thừa của `khoaHo` ở `2c35ffc4`): 0 trước lọc, 0 sau lọc. Báo cáo nguyên văn:

> **Kết luận: KHÔNG tìm được lỗ hổng HIGH hay MEDIUM nào do nhánh này thêm vào.** Số lỗ hổng trước lọc: 0, nên không cần bước 3.
> - Bản đã soát: `259d5a6^..ff57fe2e`. Cách làm: chỉ đọc code, không chạy bài thử hay máy chủ. Các bảng "đạt / hỏng" trong hồ sơ là số của phiên chính, tôi không kiểm lại.
>
> **Hai bài thử có khoá thật không?** Đã đọc trọn hai file. Không thấy bí mật thật nào.
> - `cong_cu/thu_DONVI1c.js`: mọi giá trị là giả. Hai khoá ký phiên sinh ngẫu nhiên mỗi lần chạy; PIN là số mẫu, chỉ băm vào kho tạm; các biến Tingee là chuỗi giữ chỗ; mật khẩu người dùng thử là một ký tự; tên khách, mã số
>   thuế, số điện thoại đều là dữ liệu dựng. Kho là file tạm, địa chỉ SX rỗng, không nối ra kho thật.
> - `cong_cu/thu_DONVI1cUI.js`: không có khoá, token hay PIN nào. `viec/DONVI-1c/chup.js`: khoá phiên ngẫu nhiên; khoá dịch vụ, mật khẩu, PIN là chữ mẫu, dùng với kho tạm.
>
> **Phần mới sau lần 1**
> - `server/utils/doiSoat.js:742-768`: câu mô tả có chữ người gõ, nhưng khoá rút ra luôn đi vào câu đọc qua tham số `?`; phần SQL ghép chuỗi chỉ là hằng. Mọi câu đi qua `chiDoc`. Kết quả chỉ là nhãn hộ, không dùng để phân quyền hay tính tiền.
> - `client/src/pages/Orders.jsx`: chỉ đổi lúc nào thì vẽ câu trả lời, không đổi quyền. Máy chủ vẫn kiểm `?ho=`. `DoiSoat.jsx:187`: chữ do React tự thoát ký tự.
>
> **Phần máy chủ của cả nhánh (đọc lại)**
> - `server/ho/loc.js`: `kinhHo` ghép số hộ vào SQL nhưng bắt buộc là số nguyên ≥ 1, lấy từ máy chủ, không từ người gọi; tên bảng là hằng; câu mở đầu bằng `WITH` thì báo lỗi, không âm thầm bỏ lọc. `hoXemDon`: `?ho=` phải khớp
>   danh sách hộ có thật; hộ khác cần quyền `qt_don_ho_khac`, không có thì 403.
> - `server/routes/orders.js` (GET `/`): hộ là tham số `?`; vế `OR` nằm trong ngoặc. Đường tạo / huỷ / thu đơn không đổi. `don-mo-rong.js` (`/cho-thu`): vẫn cần đăng nhập; chỉ thêm nhãn hộ.
> - `server/routes/reports.js`: các cửa cũ và hai cửa mới đều có `authenticate` + `checkPermission('view_reports')`; mẫu ngày chọn từ ba hằng; lỗi lạ ở cửa thuế trả câu chung.
> - `server/ho/thue.js`: năm, tháng kiểm bằng mẫu + khoảng; tên tệp không chèn được header; tên hộ vào Excel dạng chữ, không phải công thức.
> - `ghiMoi`: `lan_dem` chỉ nhận `sua` / `moi`; số tiền nguyên trong trần; khay có thật; điều kiện "còn là lần đếm mới nhất" nằm ngay trong câu ghi và có kiểm `changes`; tên người ghi lấy từ phiên đăng nhập.
> - Các file khác: phần đổi chỉ ghép hằng vào SQL, giá trị người dùng đi qua tham số, không bỏ cổng quyền nào. `server/routes/kh`, `server/middleware`, `HOP_DONG_API_KH.md` không đổi dòng nào. Không `dangerouslySetInnerHTML`.
>   `kiem_tra_truoc_khi_giao.js` chỉ thêm hai dòng gọi bài thử.
>
> **Ghi chú (không phải lỗ hổng):** lọc hộ ở màn Đơn là cách trình bày, không phải tường bí mật (Phát hiện 5); trước nhánh này họ đã thấy hết, nên không phải quyền mới bị lộ.
> **Chưa soát được:** chưa chạy gì (máy chủ, trình duyệt, Turso thật); `client/dist` bỏ qua; ảnh không mở.

Sau lần 2 còn đổi: `2c35ffc4` (bỏ một vế thừa ở nhận hộ của dòng lệch) và `9ac45f2f` (Reports.jsx: cách truyền lời báo lỗi). Không đụng cửa, quyền, câu ghi hay SQL nên không soát lần 3 (tối đa 2 lần) — nói rõ để chat soát xem.

SOÁT BẢO MẬT: ĐẠT

## CHƯA KIỂM
- **Turso thật:** kính lọc (`WITH … AS NOT MATERIALIZED`, `main.<bảng>`) mới chạy trên libsql cục bộ; tốc độ và cú pháp trên Turso chưa thử. Quán một hộ KHÔNG đi qua kính lọc nên không ảnh hưởng; khi bật hộ thứ hai thì mở
  từng báo cáo một lần.
- **Điện thoại / máy quầy thật:** màn hình thử bằng Chromium máy mây (ảnh) và khung React giả (bài thử).
- **Mở tệp Excel bằng Excel / Google Trang tính:** mới đọc lại bằng thư viện `xlsx`.
- **Cách tính thuế:** ngưỡng, gói trả trước, phần trả bằng thưởng nạp — chủ quán xác nhận với kế toán.
- Lỗi xoá đơn đã hoàn (Phát hiện 1) đo trên dữ liệu dựng, chưa chạy qua cửa thật.

## Bài học
**KHOÁ (đã thành ca + đột biến trong việc này)**
- Mọi lệnh ghi trong một ca phải khẳng định mã trả về (C5: lệnh đền không tạo ra tiền đền mà ca vẫn xanh).
- Bảng nhiều mẫu nhận dạng → mỗi mẫu một ca + một đột biến (D2b, D2c); khoá nhiều phần → mỗi phần một ca "bỏ phần đó" (O9b, O13, O13b).
- Màn có nhịp tự tải mà chặn trả lời muộn → phải có ca "máy chủ treo, nhịp ngắn hơn hạn chờ" (O12) và ca "lệnh ghi về sau khi đã đổi thứ đang xem" (O14).
- Giữ ô đang gõ thì buộc theo khoá dữ liệu (kỳ), không theo "đang chạy" (D11, D12).
- Ca đọc màn: thứ hiện ra sau một lần gọi máy chủ thì phải chờ nó; ca "KHÔNG có dòng X" phải chờ tải xong rồi mới đếm 0 (thu_DONHOP1 D3–D5; `lap_donhop.js` dựng lại).
**NGUYÊN TẮC (đề xuất thêm vào KHUON_LOI.md — ngoài Phạm vi, chưa làm)**
- K4 · "Lượt mới nhất" không phải "đúng dữ liệu đang xem": chặn trả lời muộn theo KHOÁ dữ liệu (ngày + hộ + kỳ). Đã gây: vòng sửa đếm lượt làm mất dải vàng khi máy chủ treo, cả quán một hộ.
- K1 · Nhận khoá từ câu mô tả thì neo ở đúng chỗ máy ghi; câu có chữ người gõ, và cả dòng gốc đã bị xoá ("đơn null"), đều phải thử.
- K3 · Dữ liệu ca thử phải là thứ đường ghi thật sinh ra được — đọc hàm ghi trước khi INSERT tay.
- K4 · Suy hộ của một dòng qua bảng khác → hỏi "dòng gốc bị xoá thì sao" (Phát hiện 1).
- K3 · "N lần sạch lúc máy bận" chưa là bằng chứng nếu bài CŨ cũng sạch trong cùng khung — phải làm chậm đúng chỗ đua cho bài cũ đỏ trước (đã có trong luật; ở đây suýt báo 6/6 mà bài cũ cũng 6/6).
**BỎ:** `sed -i`, `cd` ghép `;` bị người gác chặn — đã có câu hướng dẫn trong lời chặn. Bài cũ `thu_DOISOATNHANH` đỏ vì canh nguyên chuỗi mã, hành vi không đổi → viết lại phía code cho đúng khuôn, không sửa bài.

## Bài thử cũ thu_DONHOP1.js (chat POS nhờ trong phiên, 27.12)
D3, D5: chờ dòng "Phí giao:" hiện rồi mới đọc, hết hạn thì vẫn đọc như cũ và đỏ. D4: chờ hoá đơn của đúng đơn đó về và trang vẽ lại rồi mới đếm 0; hoá đơn không về = đỏ. Không đổi số mong, không bớt ca. Màn không sửa gì.
Đo bằng `viec/DONVI-1c/lap_donhop.js` (số đầy đủ ở `bang_chung_do.txt`): cùng khung máy bận + hoá đơn trễ ngẫu nhiên, bài cũ đỏ 5/5 lần, bài mới sạch 10/10.
Thấy thêm: D4 cũ xanh oan — màn hiện dòng phí thừa ở đơn không giao thì bài cũ không bắt, bài mới bắt.

## Câu hỏi
1. **Cần thêm một mục vào phiếu** của việc này, bằng commit có tên bắt đầu `PHIEU: DONVI-1c`. Bài mới xanh trên code gốc nên cổng `cong-chay` sẽ đỏ A11 cho tới khi có mục này. Máy đã thử ghi theo lời nhờ nhưng người gác giữ
   file phiếu nên không ghi được. Nguyên văn cần dán, đặt ngay trên dòng `## Việc song song`:
```
## Bài thử cũ sửa
- cong_cu/thu_DONHOP1.js — D3, D5 chờ dòng "Phí giao:" hiện rồi mới đọc, D4 chờ hoá đơn về rồi mới đếm 0: hết đỏ oan khi máy chậm (cổng PR 287); không đổi số mong, không bớt ca
```
   Lưu ý: có mục này thì cổng chạy thêm BẢN CŨ của bài trên code mới, mà bản cũ vẫn thất thường → máy của cổng chậm thì còn có thể đỏ oan một lần nữa; chạy lại job là được. Gộp xong thì hết hẳn.

## Kết quả kiểm
- `thu_DONVI1c.js` 110/0 · `thu_DONVI1cUI.js` 57/0 · trên code gốc: 12 đạt 92 hỏng · 4 đạt 30 hỏng. Bài cũ `thu_DOISOATNHANH` 39/0, `thu_BAO1a` 110/0, `thu_DONHOP1` 47/0.
- Đột biến: lượt trọn ở `2c35ffc4` 144/144 BẮT, đối chứng xanh cả ba bài. Sau đó `9ac45f2f` chỉ đổi Reports.jsx → chạy lại đúng 5 đột biến của file đó: 5/5 BẮT.
- `bash ban_mau_pos/chay_thu.sh`: 502 đạt · 0 hỏng.
- `--day-du` chạy trọn lần đầu ra 1 lỗi: `thu_BAO1a` D2 đếm lời báo lỗi ở Reports.jsx (mình đã gom về một hàm; hành vi không đổi) → sửa code về đúng khuôn, không sửa bài. Một lượt trước đó `thu_gia_lap` quá 120 giây vì mình đang bơm tải cho phép chạy lặp; lượt máy rảnh xanh.
- Cổng `node tu_chay/cong.js chay . 259d5a6^ HEAD viec/DONVI-1c` (ở `9ac45f2f`):
```
· A13 bỏ chạy trùng `npm test` — bản --day-du của nó (lenh_kiem_day_du) chạy lại toàn bộ
· A13 `node kiem_tra_truoc_khi_giao.js --day-du`: 1336 s / trần 1800 s
· CẢNH BÁO A16: `cong_cu/thu_DONVI1c.js` chạy trên gốc in 104 ca ≠ 110 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
· CẢNH BÁO A16: `cong_cu/thu_DONVI1cUI.js` chạy trên gốc in 34 ca ≠ 57 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
✗ [A11] bài thử `cong_cu/thu_DONHOP1.js` XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá
✗ CỔNG ĐỎ (CHẠY) — 1 lý do
```

## Đếm nghiệm thu
| # | Mục của phiếu | Bằng chứng |
|---|---|---|
| 1 | Đỏ trên gốc → xanh; đột biến từng cửa, có đối chứng | `bang_chung_do.txt`; `dot_bien.py` 144/144 |
| 2 | Tổng hai hộ = cả quán từng đồng; so với Chi Mai | S3 (từng cửa báo cáo), T6, T14; so với Chi Mai: S8 (8 ngày × 2 hộ) |
| 3 | Quán một hộ giống từng byte; đơn cũ → hộ 1 | S1, S1g, S2, K1, Q0, T16 |
| 4 | Đơn hộ kia không lẫn; bill chờ có nhãn; hoàn / đền trừ ở hộ của bill gốc | O1–O11; C5, C5b |
| 5 | Ngưỡng dưới / đúng / trên 80 %; Excel mở lại đúng tổng | T8, T8b; T12–T15; mở bằng thư viện `xlsx`, chưa mở bằng Excel thật |
| 6 | Két hai nút; "thừa rồi mất đúng số thừa" phải báo lệch khi đếm lần mới | Q1–Q12 (Q1 = dãy thừa rồi mất) |
| 7 | Ảnh 390 + 1024 | `anh/`, mục Ảnh để chủ quán chốt |
| 8 | `--day-du`, bản mẫu, cổng | bản mẫu và `--day-du` xanh; cổng CHƯA đạt — còn đúng một lý do A11 của `thu_DONHOP1.js`, hết khi phiếu có mục ở `## Câu hỏi` |

## Báo cáo
```
VIỆC:        DONVI-1c — báo cáo, màn Đơn theo hộ đang bán, tab Thuế, hai nút đếm két
ĐÃ SỬA:      server/ho/{loc,thue,ket}.js, server/routes/{reports,orders,packages,don-mo-rong}.js, server/kenh/{duong,tinh}.js, server/chimai/duLieu.js, server/utils/{doanhThuNgay,doiSoat,donQuay}.js, server/nang_cap/122_ket_lan_dem.js;
             client: BaoCaoThue, NhanHo, KetHo, DoiSoat, SoSach, BaoCaoKenh, Orders, DanhSachDon, Reports + dựng lại client/dist; bài cũ cong_cu/thu_DONHOP1.js (D3, D4, D5 chờ hoá đơn về)
BÀI THỬ:     chạy trên bản chưa vá → ĐỎ (92 ca máy chủ, 30 ca màn); sau khi vá → XANH 110 + 57. Đột biến 144/144 bị bắt. thu_DONHOP1: cùng khung máy bận, bài cũ đỏ 5/5 lần, bài mới sạch 10/10
ĐÃ RÀ K4:    mọi câu đọc tiền ở báo cáo / đối soát / sổ sách / kênh / gói qua một kính lọc (server/ho/loc.js); mọi chỗ gọi loadOrders sau lệnh ghi (6 chỗ); mọi kiểu mô tả dòng lệch.
             KHÔNG đổi: quán một hộ, công thức tiền, đường tạo / huỷ / thu đơn, /api/kh, hợp đồng Chi Mai, dòng đếm két cũ (mục "Ảnh hưởng")
CHƯA KIỂM:   xem mục "CHƯA KIỂM" — Turso thật khi bật hộ thứ hai, điện thoại thật, Excel thật, cách tính thuế với kế toán
GIT:         xem dòng HEAD ĐÃ KIỂM ở cuối file
BÀI HỌC:     KHOÁ 5 · NGUYÊN TẮC 5 · BỎ 2 — mục "Bài học"
```
Thử tay trên điện thoại: (1) Báo cáo › Thuế: xem số tháng này, bấm Xuất sổ doanh thu, mở tệp Excel. (2) Hôm nay › Đối soát › khay đã đếm một lần: thấy hai nút "Sửa số vừa đếm" / "Đếm lần mới". (3) Đơn: đổi ô "Đơn của hộ" (khi quán có hai hộ), danh sách đổi theo.

## Chat POS bàn 54 soát thay + ghép (27.12.2026)
- Đọc `server/ho/{loc,thue,ket}.js`, `doanhThuNgay`, `orders.js`, `chimai/duLieu.js`: lọc hộ đặt trước công thức cũ, không viết lại công thức; hai hộ không bù trừ; không thấy lỗi. Cộng tay 12 tháng trong ảnh tab Thuế = 458.885.000đ, khớp.
- Ghép CT-1c + main 00d5a52b: chỉ vướng `client/dist` → dựng lại. `thu_DONHOP1.js` nay giống main (CT-1c đã mang bản sửa) → câu hỏi "Bài thử cũ sửa" hết hiệu lực.
- Trên bản ghép: DONVI1c 110, DONVI1cUI 57, DONVI1b 132, DONVI1a 70, DONHOP1 47, CT1c 66, CT1b 132, HD1 161, DOCBAOCAO1 101, DOCBAOCAO3 48, LICHHO2 67, NDAPI1 90, DOISOATNHANH 39, KHACHTQ1 124, KENH1b 109,
  HOPDONG_KH 247, COMBO1c 156, 0 hỏng; khớp tiền chương trình 5194 phép · 0 hỏng. `--day-du` trên bản ghép: để cổng `cong-chay` của PR chạy.
- Phát hiện 1 (xoá hẳn đơn đã hoàn tiền) → mở việc riêng, hỏi chủ quán.

## Ghép lại với main 3fe99aea (chat POS bàn 54, 28.12.2026)
- Main có thêm BAOCAO-KHOANG-1 (báo cáo cả khoảng ngày), COMBO-1d (bảng điều khiển sàn), KHOP-TIEN-2b. Ghép theo Ý NGHĨA: `/reports/daily` cả khoảng cũng đọc qua kính lọc hộ, Thực thu theo hộ;
  `Reports.jsx` giữ chọn kỳ + tự tải lại khi đổi hộ; tải hỏng ở tab Gói SP không làm sập màn.
- K4: `BaoCaoSan.jsx` (mới ở COMBO-1d) đọc cùng cửa với Kênh bán mà chưa biết hộ → thêm "Số của …", tải lại khi đổi hộ, dự kiến về cả quán. Quán một hộ như cũ (D16).
- Ca mới: S3 / X1 `ngay_khoang`, D15, D16, B6 (+B6r). Bằng chứng đỏ ở cuối `bang_chung_do.txt`; Đột biến chỗ ghép (BẮT hết): BV-KHOANG-THUC-THU BV-KHOANG-TONG-DON BV-KHOANG-HOAN BV-SAN-GHI-HO BV-SAN-DOI-HO
  BV-SAN-CA-QUAN VS-SAN-CA-QUAN-MOT-HO BV-GOI-HONG-SAP, và VS-MAN-BAO-CAO-BAO-LOI-CU đổi neo theo code mới.
  Lượt trọn 28.12: 152/152 BẮT (BV-NGAY-DANH-SACH, BV-NGAY-THUC-THU đổi neo rồi chạy lại riêng), đối chứng xanh cả ba bài.
- Trên bản ghép: DONVI1c 112, DONVI1cUI 60, DONVI1b 132, BAOCAOKHOANG1 24, COMBO1d 141, COMBO1b 88, KENH1a 97, KENH1b 109, DOISOATNHANH 39, DOCBAOCAO1 101, DOCBAOCAO3 48, SUATIEN1 58, HOANTIEN2 142, BAO1a 110,
  GIAO3 58, NAP1 91, LOINHO1 46, TIENTHUA2 76, DONTHU2 144, TRAMGON1 43, INTHU1 53: 0 hỏng.
- Phát hiện: `cong_cu/thu_COLY1.js` H1b ĐỎ SẴN trên main (danh sách trắng thiếu `uu_dai_gv_sap` của GIOVANG-1, `uu_dai_dot`); bài không nằm trong bộ kiểm. Không do việc này, chưa sửa.
- Phát hiện: `cong_cu/thu_KHACHTQ1.js` N1, S1 đỏ đúng NGÀY 28/12 (bài gieo khách sinh 28/12 ở ca cuối năm), đỏ cả trên main 3fe99aea → `--day-du` và cổng `cong-chay` ngày 28.12 đỏ vì nó,
  283/284 phép còn lại xanh. Sửa ở việc THU-NGAY-1; cổng của việc này chạy lại từ 29.12.

## T8, T9 (chủ quán 28.12 11:56)
- T8 hai nút đếm két: Được. T9: hỏi vì sao có đơn hộ Tứ Quý Đường khi đang bán Sami 15 → bill chưa thu của hộ kia trước đứng LẪN trong danh sách, chỉ có nhãn. Sửa `DanhSachDon.jsx`: khu riêng phía trên, ghi tên hộ, số đơn
  chưa xong, "Thu tiền thì vẫn tính cho hộ này". Máy chủ, tiền, quyền không đổi. Quán một hộ như cũ (O8).
- Đột biến: BV-MAN-DON-NHAN-HO, BV-MAN-DON-HO-KHAC-CAU đổi neo; mới BV-MAN-DON-TACH-KHU, BV-MAN-DON-TIEN-HO-NAO, VS-MAN-DON-NOI-THUA. Nhóm MAN-DON 17/17 BẮT.
- CHỜ chủ quán duyệt lại T9.

- 12:21 chủ quán hỏi "bấm lại hiện ra màn Tứ Quý Đường hay sao": đo trên màn thật (chup.js, ảnh `3c_bam_xem_don_ho_kia`): bấm xem / Xong đơn hộ kia → vẫn hộ Sami 15, đơn vẫn của hộ 1. Thêm câu "Bấm vào không làm đổi hộ".
- Ảnh cũ gieo "bill chưa thu" là SAI thực tế (quyết định 29.10: không có bill chưa trả tiền) → đổi sang đơn App làm dở. Phát hiện: nút "Mở ở Bán hàng" (bill nợ cũ) chỉ mở màn Bán hàng, ở đó không có chỗ thu
  (`grep payDebt client/src` → chỉ định nghĩa); chỉ dính dữ liệu cũ nếu còn, chưa sửa.

HEAD ĐÃ KIỂM: 62ef3b61
