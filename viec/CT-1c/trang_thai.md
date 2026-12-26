# CT-1c — Trạng thái

## Bước 1 — đối chiếu bản chụp
Nhánh `viec/CT-1c`, cây sạch, HEAD = FETCH_HEAD = `4da9bb3`. Ba dòng log đầu phiên:
```
4da9bb3 PHIEU: CT-1c — nút chương trình ở Bán hàng, giỏ hai phần, bill (chat POS bàn 54)
1f521f7 Merge pull request #286 from pos-tuquyduong/viec/DONVI-1b
11247fb DONVI-1b: HEAD ĐÃ KIỂM aa3e4dcc
```
Bản mẫu trên gốc: `bash ban_mau_pos/chay_thu.sh` → 502 đạt · 0 hỏng.

## Ảnh hưởng
Xem `ke_hoach.md` mục 3.

## Sự cố trong phiên
- Người gác chặn công cụ bộ nhớ (`CC-LA`), `git ls-remote` (`GIT-LENH`), `cd` giữa lệnh (`B-CD-VITRI`), `ps -e` (`B-BIMAT-CHU`), `$(( ))` (`B-PHANTICH`) — không lách, làm cách khác hoặc bỏ.

## Bước 3 — agent soát kế hoạch

2 lỗi nặng (voucher ở màn khách; khoá giỏ không theo thứ tự món) + các chỗ thiếu — đã đưa hết vào mục 5 của `ke_hoach.md`.

## Bước 4a — bản mẫu

`bash ban_mau_pos/chay_thu.sh`: gốc 502 đạt · 0 hỏng → 554 đạt · 0 hỏng (thêm `thu_chuongtrinh` 48, `thu_hoquay` 4). Lần chạy đầu của bài mới 47/48: ca tiền thừa chọn sai số
(26.250đ làm tròn XUỐNG nên không có tiền thừa) → sửa số trong ca, không sửa bản mẫu.

## Chỗ vá → đột biến

`python3 viec/CT-1c/dot_bien.py` (có ĐỐI CHỨNG 4 bộ: thu_CT1c · thu_CT1b · khớp tiền 22 đơn CT · kịch bản trình duyệt): **71 đột biến — BẮT 71, SỐNG 0, HỎNG 0, LẠC 0.**
Lượt đầu 69/71: `VS-CT1C-GIA-0-THANH-GIA-GOC` sống vì kịch bản chưa đọc giá từng dòng giỏ → thêm phép đọc "38.250đ 0đ | 29.500đ 14.750đ"; `VS-CT1C-PHIEN-CHI-MON-KHONG-TOPPING` sống vì đột biến lọc sai trường (vô tác dụng) → sửa đột biến. Chạy lại hai cái: BẮT.

**mục 8: phiên chờ chốt theo bản chụp (routes/orders.js)**

| Đột biến | Ca bắt | Bài |
|---|---|---|
| `BV-CT1C-PHIEN-THEO-CONG-TAC-MOI` | D1 | thu_CT1c |
| `BV-CT1C-PHIEN-KHOP-TIEN` | CT20 | khớp tiền |
| `VS-CT1C-PHIEN-CHI-MON-KHONG-TOPPING` | D2 | thu_CT1c |
| `VS-CT1C-PHIEN-CHI-MOT-CHIEU` | D3 | thu_CT1c |
| `BV-CT1C-BAN-CHUP-KHONG-GHI-MON` | (D1/D4) | thu_CT1c |
| `VS-CT1C-PHIEN-CU-COI-NHU-RONG` | D5 | thu_CT1c |

**hoá đơn máy chủ (routes/hoaDon.js, utils/dongHoaDon.js)**

| Đột biến | Ca bắt | Bài |
|---|---|---|
| `BV-CT1C-VAN-MOI-KHACH-MOI` | E5 | thu_CT1c |
| `VS-CT1C-MOI-CT-KHONG-MOI-KHACH` | E5c | thu_CT1c |
| `BV-CT1C-AN-DUOC-DONG-TIEN` | E12 | thu_CT1c |
| `VS-CT1C-SO-MIEN-THEO-CAI-DAT` | E1 | thu_CT1c |
| `BV-CT1C-DONG-BILL-GIA-THUONG` | (E1/E3) | thu_CT1c |
| `VS-CT1C-DONG-BILL-BO-GIAM-HANG` | CT1[23] | khớp tiền |
| `VS-CT1C-LUON-GHI-DA-XEM` | E2 | thu_CT1c |
| `BV-CT1C-BILL-APP-DOI-BO-CUC` | E13 | thu_CT1c |

**nhãn đơn + màn khách (utils/donQuay.js, utils/manKhach.js)**

| Đột biến | Ca bắt | Bài |
|---|---|---|
| `BV-CT1C-NHAN-MAN-DON` | F3 | thu_CT1c |
| `BV-CT1C-NHAN-THE-KHACH` | F4 | thu_CT1c |
| `VS-CT1C-NHAN-LAM-DON-THUONG-NULL` | F3 | thu_CT1c |
| `BV-CT1C-MAN-KHACH-VAN-CHAM-VOUCHER` | G2 | thu_CT1c |
| `VS-CT1C-MAN-KHACH-MOI-LOAI-VOUCHER` | G4 | thu_CT1c |
| `VS-CT1C-MAN-KHACH-GIU-DANH-SACH-CU` | G2 | thu_CT1c |

**phép thuần của giỏ (BanHang/chuongTrinh.js)**

| Đột biến | Ca bắt | Bài |
|---|---|---|
| `VS-CT1C-VI-TRI-LY-MIEN` | (B2/B6b) | thu_CT1c |
| `VS-CT1C-DONG-KHONG-CAT-NGANG` | (B2/B3) | thu_CT1c |
| `VS-CT1C-SO-DONG-KHONG-TACH` | (B2/B6b) | thu_CT1c |
| `BV-CT1C-MIEN-BO-CONG-TAC` | B7 | thu_CT1c |
| `VS-CT1C-MIEN-GIA-SIET` | B7b | thu_CT1c |
| `BV-CT1C-MIEN-BO-GIA-TOI-DA` | B7 | thu_CT1c |
| `BV-CT1C-MIEN-BO-DANH-SACH` | B7 | thu_CT1c |
| `BV-CT1C-MIEN-CA-TOPPING` | B7 | thu_CT1c |
| `VS-CT1C-LEN-DAU-XUONG-CUOI` | B8 | thu_CT1c |
| `BV-CT1C-GOP-VAO-DONG-MIEN` | B10 | thu_CT1c |
| `VS-CT1C-CON-THIEU-DEM-DONG` | B6c | thu_CT1c |
| `BV-CT1C-DON-SAN-VAN-BAT` | A1 | thu_CT1c |
| `BV-CT1C-DON-GIAO-VAN-BAT` | A1 | thu_CT1c |
| `BV-CT1C-DON-NAP-VAN-BAT` | A1 | thu_CT1c |
| `BV-CT1C-DON-GIFT-VAN-BAT` | A1 | thu_CT1c |
| `BV-CT1C-DON-THE-VAN-BAT` | A1 | thu_CT1c |
| `BV-CT1C-DON-COMBO-VAN-BAT` | A1 | thu_CT1c |
| `BV-CT1C-VOUCHER-KHONG-LOC` | C5 | thu_CT1c |
| `VS-CT1C-VOUCHER-PT-VAN-HIEN` | C5 | thu_CT1c |
| `VS-CT1C-VOUCHER-THEO-MON-VAN-HIEN` | C5 | thu_CT1c |

**nút chương trình (BanHang/NutChuongTrinh.jsx)**

| Đột biến | Ca bắt | Bài |
|---|---|---|
| `BV-CT1C-KHONG-CT-VAN-VE-HANG` | A3 | thu_CT1c |
| `BV-CT1C-NUT-KHONG-MO` | A5 | thu_CT1c |
| `BV-CT1C-CT-VUA-TAT-MAT-NUT` | A6 | thu_CT1c |
| `BV-CT1C-NUT-BO-HOI-GIAY-TO` | N1: nút | kịch bản trình duyệt |

**thân gửi máy chủ (BanHang/tinh.js, BanHangMoi.jsx)**

| Đột biến | Ca bắt | Bài |
|---|---|---|
| `BV-CT1C-THAN-KHONG-GUI-CT` | C1 | thu_CT1c |
| `VS-CT1C-LUON-KHAI-DA-XEM` | C2 | thu_CT1c |
| `BV-CT1C-PHIEN-THIEU-CT` | C1 | thu_CT1c |
| `BV-CT1C-MAN-KHACH-THIEU-CT` | C1 | thu_CT1c |
| `BV-CT1C-DAO-MON-KHONG-HOI-LAI` | C4 | thu_CT1c |
| `VS-CT1C-DOI-MUC-KHONG-HOI-LAI` | C4 | thu_CT1c |
| `BV-CT1C-HOI-GIA-THIEU-CT` | C6 | thu_CT1c |
| `BV-CT1C-DON-MOI-GIU-CT` | C7 | thu_CT1c |
| `BV-CT1C-GIO-BO-GIA-CT` | L4b | thu_CT1b |
| `VS-CT1C-GIA-0-THANH-GIA-GOC` | N1: giỏ hai phần | kịch bản trình duyệt |
| `BV-CT1C-THUC-DON-KHONG-MO` | N1: chưa đủ món miễn | kịch bản trình duyệt |
| `BV-CT1C-VAN-MOI-O-MA` | N1: giỏ hai phần | kịch bản trình duyệt |
| `BV-CT1C-BO-NHAN-DO` | N1: xoá món miễn | kịch bản trình duyệt |
| `BV-CT1C-BAM-LAI-KHONG-BO` | bật rồi bấm lại | kịch bản trình duyệt |

**tờ bill (utils/hoaDon.js)**

| Đột biến | Ca bắt | Bài |
|---|---|---|
| `BV-CT1C-BILL-MOT-PHAN` | E1 | thu_CT1c |
| `VS-CT1C-TOPPING-RA-PHAN-KHAC` | E1 | thu_CT1c |
| `VS-CT1C-BILL-GIAM-0-PT` | E9 | thu_CT1c |
| `BV-CT1C-BILL-DONG-TIEN-0D` | E9 | thu_CT1c |
| `BV-CT1C-BILL-BO-DONG-MIEN` | E3 | thu_CT1c |
| `VS-CT1C-BILL-SN-SAI-CHU` | E7 | thu_CT1c |
| `BV-CT1C-BILL-BO-O-CT` | E2 | thu_CT1c |
| `VS-CT1C-BILL-DA-XEM-KHONG-GIAY` | E7 | thu_CT1c |
| `BV-CT1C-BILL-KHONG-AN-DUOC-DA-XEM` | E11 | thu_CT1c |
| `BV-CT1C-BILL-KHONG-AN-DUOC-DIEM` | E11 | thu_CT1c |
| `BV-CT1C-CHI-TIET-DON-GIA-GOC` | F1 | thu_CT1c |
| `VS-CT1C-CHI-TIET-BO-GIAM-HANG` | F1b | thu_CT1c |
| `BV-CT1C-BILL-DU-PHONG` | E15 | thu_CT1c |

## Ảnh để chủ quán chốt

`viec/CT-1c/anh/` (chụp màn THẬT bằng `node viec/CT-1c/chup_anh.js`), mỗi ảnh hai cỡ `_390` (điện thoại) và `_1024` (máy tính bảng):

1. `1_nut_hoi_giay_to` — hai nút Học sinh giỏi / Sinh nhật, đang hỏi "Đã xem giấy khen?"
2. `2_gio_hai_phan` — giỏ hai phần: Học sinh miễn 1 món · Người đi cùng giảm 50%
3. `3_nhan_do` — món đầu không được miễn: nhãn đỏ, nút "↑ Món học sinh", chưa có giá nên không thu được
4. `4_bill_hoc_sinh_gioi` · 5. `5_bill_sinh_nhat` — tờ bill
6. `6_cai_dat_hoa_don` — 8 dòng chữ sửa được · 7. `7_cai_dat_xem_truoc` — xem trước bill chương trình

## Phát hiện

(ngoài Phạm vi hoặc không phải việc của phiếu — KHÔNG sửa)
- `viec/CT-1b/dot_bien.py`: hai đột biến cũ `BV-CT-BILL-DOC-CAI-DAT-MOI`, `BV-CT-BILL-BO-GIA-DONG` neo vào câu trong `server/routes/hoaDon.js` mà việc này đã đổi → chạy lại sẽ báo HỎNG (không khớp chuỗi). Đột biến mới của CT-1c đã phủ hai chỗ đó.
- Màn khách từng cho chạm voucher khi giỏ có chương trình không cho voucher (`server/utils/manKhach.js baoGio`) — ĐÃ vá trong việc này vì phiếu mục 5 đòi màn khách = giỏ. Phiếu ghi mục 8 là chỗ máy chủ duy nhất đổi cách chạy → đây là chỗ thứ hai, chỉ có tác dụng khi giỏ có chương trình.
- `khoaTinh` (client `BanHang/tinh.js`): giỏ KHÔNG chương trình không đưa cỡ ly của dòng không topping vào khoá hỏi lại giá — có sẵn.
- Bill trong App của đơn chương trình vẫn hiện giá gốc từng dòng + một dòng giảm gộp (giữ nguyên hợp đồng /api/kh). Muốn App hiện hai phần như bill giấy thì mở việc sửa hợp đồng.
- `client/src/pages/InvoiceSettings.jsx` (ngoài Phạm vi): dòng gợi ý "Chữ tự điền" chưa kể 6 chữ mới; nhãn từng dòng đã ghi chữ dùng được.
- `xetVoucherVi` (`orders.js`) và cửa nhận điểm bằng mã bill `/claim`: không xét riêng đơn chương trình tắt điểm; tiền không lệch vì đơn đó 0 điểm.
- Khớp tiền cả bộ (`node cong_cu/khop/chay.js`): 228 chỗ lệch có sẵn ở các đơn cũ, bằng đúng số trên code gốc; 22 đơn chương trình mới 0 lệch.
- `thu_CT1b.js` trước đây chưa nằm trong bộ kiểm tự động → đã đăng ký cùng `thu_CT1c.js`.
- LUAT §9.3 (việc song song): không xem được nhánh khác vì người gác chặn `git ls-remote`; phiếu dặn DONVI-1c gộp TRƯỚC.
