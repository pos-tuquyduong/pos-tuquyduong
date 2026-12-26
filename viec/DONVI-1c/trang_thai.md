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
104 đột biến, chạy từng nhóm theo tên, có đối chứng: **104 BẮT · 0 SỐNG · 0 HỎNG · 0 LẠC**.
| Chỗ vá | Đột biến |
|---|---|
| Kính lọc, luật chia (`server/ho/loc.js`) | BV-LOC-DON BV-LOC-VI BV-LOC-NHAT-KY-DON BV-LOC-HOAN BV-LOC-HOAN-TIEN-MAT BV-LOC-GOI VS-VI-KHONG-DOC-HO-TREN-DONG BV-QUAN-MOT-HO VS-TAT-HO-LA-GOP-TIEN VS-LUON-XEM-HO-1 VS-KINH-BOC-CA-MOT-HO BV-KINH-HO-LA BV-KINH-CAU-WITH |
| Xem hộ khác ở màn Đơn, nhãn hộ (`loc.js`) | BV-XEM-HO-KHAC-QUYEN VS-LO-DANH-SACH-HO BV-HO-KHONG-CO BV-NHAN-HO-KHAC |
| Báo cáo ngày (`doanhThuNgay.js`, `reports.js`) | BV-NGAY-TONG-DON BV-NGAY-GOI BV-NGAY-VI BV-NGAY-MON-BAN-CHAY BV-NGAY-DANH-SACH BV-NGAY-HOAN BV-NGAY-THUC-THU |
| Báo cáo kỳ, sản phẩm, nhân viên, chiết khấu (`reports.js`) | BV-DOANH-THU-KY BV-SAN-PHAM BV-NHAN-VIEN BV-NHAN-VIEN-HOAN BV-CHIET-KHAU-TONG BV-CHIET-KHAU-MA BV-CHIET-KHAU-VOUCHER BV-CHIET-KHAU-NGAY |
| Đối soát (`doiSoat.js`) | BV-DOI-SOAT-HO BV-DS-TIEN-MAT BV-DS-CHUYEN-KHOAN BV-DS-NAP-VI BV-DS-CHI-VI BV-DS-GIAO VS-DS-GIFT-THEO-HO VS-DS-SAN-CHUYEN-THEO-HO BV-DS-LECH-GHI-HO VS-DS-LECH-GHI-HO-DANG-BAN VS-DS-HOI-HO-NGOAI-LUOT |
| Sổ sách | BV-SO-SACH-HO BV-SS-NAP BV-SS-BAN BV-SS-THUONG |
| Kênh bán, Gói | BV-KENH-HO VS-KENH-LECH-THEO-HO BV-GOI-HO VS-GOI-CUA-KHACH-BI-GIAU |
| Danh sách Đơn (`orders.js`, `don-mo-rong.js`, `donQuay.js`) | BV-DON-LOC-HO VS-DON-GIAU-BILL-CHUA-THU VS-DON-GIAU-DON-CHO-LAM VS-DON-CHON-HO-VAN-LAN BV-DON-SO-DEM VS-DON-LICH-SU-KHACH BV-CHO-THU-NHAN |
| Thuế + Excel (`server/ho/thue.js`) | BV-THUE-HO BV-THUE-NAP BV-THUE-GOI VS-THUE-TINH-CA-TIEN-THUA VS-THUE-KHONG-TRU-HOAN VS-NGUONG-TREN-80 VS-NGUONG-VUOT-KHI-BANG VS-NGUONG-LAM-TRON-LEN BV-EXCEL-HO VS-EXCEL-TOI-HET-THANG BV-THUE-QUYEN BV-EXCEL-QUYEN BV-EXCEL-THANG-SAI |
| Đếm két (`server/ho/ket.js`) | VS-KET-DEM-MOI-VAN-DOAN VS-KET-SUA-NHU-DEM-MOI BV-KET-SUA-CHOT-LAN-TRUOC BV-KET-SUA-TRUOC-KHI-RUT BV-KET-SUA-DUNG-LAN BV-KET-CHU-LA VS-KET-DIEN-DONG-CU |
| Màn: đổi hộ, két | BV-MAN-DOI-HO VS-MAN-TAI-MOI-NHIP VS-MAN-TAI-KHI-VE-MOT-HO BV-HAI-NUT-DEM VS-NUT-SUA-GUI-MOI BV-NUT-SUA-NOI-LAN-NAO VS-HAI-NUT-NGAY-MOT-KHAY |
| Màn: Đối soát, Sổ sách, Kênh, Báo cáo | BV-MAN-DS-CA-QUAN VS-MAN-CA-QUAN-KHI-MOT-HO BV-MAN-DS-LECH-HO BV-MAN-DS-DOI-HO BV-MAN-SO-SACH-CA-QUAN BV-MAN-KENH-CA-QUAN BV-MAN-BAO-CAO-HO BV-MAN-BAO-CAO-DOI-HO |
| Màn: Thuế | BV-TAB-THUE-LINK VS-THANH-DO-SAI-DAI BV-NHAC-NGUONG BV-XAC-NHAN-KE-TOAN VS-EXCEL-LUON-THANG-NAY |
| Màn: Đơn | BV-MAN-DON-NHAN-HO VS-MAN-DON-CONG-CA-HO-KIA VS-MAN-DON-CHON-HO-DEM-0 BV-MAN-DON-GUI-HO BV-MAN-DON-DOI-HO BV-MAN-DON-HO-KHAC-CAU |

## Ảnh để chủ quán chốt
Trong `viec/DONVI-1c/anh/`, mỗi màn hai cỡ `_390` (điện thoại) và `_1024` (máy tính bảng), dữ liệu thử:
1. `1_hom_nay_hai_nut_dem_ket` — Hôm nay › Đối soát: "Số của …", khay chờ đếm, hai nút **Sửa số vừa đếm** / **Đếm lần mới**.
2. `2_bao_cao_hang_ngay` — Hàng ngày, ghi hộ ở đầu trang.
3. `3_don_cua_ho` — Đơn: ô **Đơn của hộ**, bill chưa thu của hộ kia có nhãn vàng. `3b_don_xem_ho_kia` — đã chọn xem hộ kia.
4. `4_thue` — tab Thuế. `4b_thue_tu_80_phan_tram` — khi đã qua 80 % ngưỡng.
