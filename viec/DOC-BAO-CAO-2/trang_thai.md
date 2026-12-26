# DOC-BAO-CAO-2 — trạng thái

## Bước 1 — đối chiếu bản chụp
Nhánh `viec/DOC-BAO-CAO-2`, cây sạch, HEAD = FETCH_HEAD = `f8d77c7` (không cần kéo).
```
f8d77c7 PHIEU: DOC-BAO-CAO-2 — cửa đọc Chi Mai bản 2 (chat bàn 53)
7a2ecb6 Merge pull request #277 from pos-tuquyduong/viec/OTP-QUAY-2
cfbebc4 OTP-QUAY-2: trang_thai — HEAD DA KIEM f4e7c1b9
```

## Ảnh hưởng (LUAT_XAY_APP mục 9)
ĐỔI:
- `server/chimai/tinh.js` (danh sách cửa + trường, bảng xếp loại dòng ví), `server/chimai/duLieu.js` (hai câu đọc mới, năm trường mới).
- `server/utils/tienDaTra.js`: tách phần chia tiền thuần của `tienDaTraTheoDong` thành hàm riêng để đọc theo lô — kết quả y cũ.
- `server/utils/giaoHang.js`: xuất thêm `daChay`.
- `HOP_DONG_CHI_MAI.md` lên bản 2; `cong_cu/thu_DOCBAOCAO1.js` đổi đúng các dòng danh sách trường / cửa / số phiên bản (LUAT 6.7).

PHẢI GIỮ NGUYÊN: mọi trường v1 (tên, nghĩa, số) của bảy cửa; mọi nơi gọi `tienDaTraTheoDong` (đền bù, huỷ, hoàn, điểm, đối soát, kết thúc gói); `doiSoatGiao`;
không câu ghi nào; `duong.js`, `khoa.js`, `caiDat.js` không đổi (router và thẻ đọc `tinh.CUA`); `client/src` không đổi nên không dựng lại `client/dist`.

Chưa rà được nhánh `viec/*` khác (người gác chặn `git ls-remote`) — theo phiếu: COMBO-1b, CONG-HO-1 không trùng file, trừ một dòng ở `kiem_tra_truoc_khi_giao.js`.

## Phát hiện
1. Phiếu mục 4 ghi "+ gift card đã bán chưa nhập"; đúng phải là TRỪ: tiền bán thẻ đã nằm trong `vao_that` từ ngày bán mà số dư ví chưa có. Bài thử và hợp đồng ghi theo dấu trừ.
2. Đơn đã XOÁ: dòng ví của nó không còn tìm được hộ của đơn → rơi về hộ ghi trên dòng ví, không có thì hộ 1 (y như `/vi` v1).
3. Huỷ đơn mua gói đã lấy một phần: quán giữ lại giá trị lượt đã lấy, nhưng số đó không nằm trong `doanh_thu` lẫn `/goi` (đơn mua rời doanh thu).
4. Huỷ MÃ gift card: tiền trả tay cho khách không ghi trong POS → `vao_that` vẫn tính tiền bán thẻ đó.
5. Lượt giao kiểu rất cũ (đường `/deliver`, đã bỏ) không có đơn → không suy được ngày giao, `/goi` không trả dòng `giao` cho lượt đó.
6. Quầy hiện đang tạm ngưng gói (`GOI_TAM_DUNG`): `tien_goi` và `/goi` chỉ có số của gói bán từ trước.
7. Neo đột biến của hai việc cũ không còn khớp vì đoạn code được tách / thêm trường (ngoài Phạm vi, không sửa): `viec/DOC-BAO-CAO-1/dot_bien.py` VS-TRUONG-THUA (dòng trường `/vi`),
   `viec/CO-LY-1/dot_bien.py` chuỗi `SELECT id, product_id, product_code, co_ma, quantity,` (nay là hằng `COT_DONG`).
8. Công cụ bộ nhớ của phiên bị người gác chặn ([CC-LA]) → không đọc / ghi ghi nhớ nào.

## Đột biến — chỗ vá → tên (46/46 bị bắt, đối chứng xanh 52 · 0)
| Chỗ vá | Đột biến |
|---|---|
| `duLieu.js` `phaChe` | BV-PC-CUA · VS-PC-CHUA-DUYET · VS-PC-NGAY-LAM · VS-PC-MOI-LO-MOT-DONG · VS-PC-SO-RA-CA-PHIEU · BV-PC-KET-QUA · VS-PC-CA-DONG-RA · VS-PC-BO-MON-LAM-SAN |
| `duLieu.js` `doanhThu` — phí giao | VS-PHI-CHUA-CHAY · BV-PHI-HUY · VS-PHI-BO-DON-THU · BV-NGAY-CHI-PHI-GIAO |
| `duLieu.js` `doanhThu` — giảm sàn | BV-GIAM-SAN · VS-GIAM-SAN-DON-HUY |
| `duLieu.js` `donMuaGoi` + `tienDaTra.js` `chiaDaTra` — `tien_goi` | VS-TIEN-GOI-CA-THE · VS-TIEN-GOI-GIA-NIEM-YET · VS-TIEN-GOI-DON-HUY |
| `tinh.js` `chiaGoi`, `duLieu.js` `goi` | BV-GOI-CUA · VS-GOI-LAM-TRON-XUONG · VS-GOI-TINH-TUNG-LAN · VS-GOI-HO-BAN · BV-GOI-TRA-LAI · VS-GOI-LUON-TRA-LAI · BV-GOI-LUOT-MAT · VS-GOI-DEM-DON-LAY-HUY · VS-GOI-CHIA-DEU-LAM-TRON · VS-GOI-LUY-KE-TU-DAU-KHOANG · BV-GOI-LOC-KHOANG |
| `duLieu.js` `vi` — tiền thật, gift, hộ | VS-VI-CA-THUONG · VS-VI-CA-QUA · BV-VI-GIFT-BAN · VS-VI-GIFT-DON-HUY · VS-VI-HO-GHI-TREN-DONG |
| `tinh.js` `XEP_LOAI_VI`, `HOAN_LA_VAO`, `tienThatVi` | VS-VI-GIFT-LUC-NHAP · BV-VI-HOAN-GOI · BV-VI-HUY-TIEN-MAT · BV-VI-HUY-CK · VS-VI-HOAN-LA-VAO · VS-VI-TRU-KHONG-DON · VS-VI-DIEU-CHINH · VS-VI-XOA-TAI-KHOAN · BV-VI-DEN-BU · BV-VI-TIEN-LE · BV-VI-TIEN-THUA · BV-VI-XEP-SOT-LOAI |
| `HOP_DONG_CHI_MAI.md` | BV-HOP-DONG-BU-TRU |
