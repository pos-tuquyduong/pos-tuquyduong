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

`python3 viec/CT-1c/dot_bien.py` (có ĐỐI CHỨNG 4 bộ: thu_CT1c · thu_CT1b · khớp tiền 22 đơn CT · kịch bản trình duyệt): **93 đột biến — BẮT 93, SỐNG 0, HỎNG 0, LẠC 0.**
Lượt đầu (71 cái) bắt 69: `VS-CT1C-GIA-0-THANH-GIA-GOC` sống vì kịch bản chưa đọc giá từng dòng giỏ → thêm phép đọc "38.250đ 0đ | 29.500đ 14.750đ"; `VS-CT1C-PHIEN-CHI-MON-KHONG-TOPPING` sống vì đột biến lọc sai trường (vô tác dụng) → sửa đột biến. Chạy lại hai cái: BẮT. Sau soát lần 1 thêm 12 cái: `BV-CT1C-BAT-KHONG-GO-VOUCHER`, `BV-CT1C-CAM-VOUCHER-GIUA-CHUNG` lúc đầu sống vì máy quầy đang ghép màn khách nên máy chủ gỡ voucher hộ → kịch bản bỏ ghép trước các bước đó, chạy lại: BẮT. Sau soát lần 2 thêm 7 cái (6 chỗ màn gọi hàm + phần tổng bill dự phòng): BẮT 7/7. Sau soát lần 3 thêm 3 cái (tab Nạp, Gift, Thẻ). Chạy lại TRỌN BỘ 93 cái trên code cuối: BẮT 93/93, đối chứng 4 bộ xanh.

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
| `BV-CT1C-BO-KHACH-GIU-CT` | khách lẻ bật chương trình | kịch bản trình duyệt |
| `VS-CT1C-CHON-KHACH-BO-CT` | khách lẻ bật chương trình | kịch bản trình duyệt |
| `BV-CT1C-DOI-KENH-GIU-CT` | đổi sang kênh sàn | kịch bản trình duyệt |
| `BV-CT1C-BAT-KHONG-GO-MA` | bật rồi bấm lại | kịch bản trình duyệt |
| `BV-CT1C-BAT-KHONG-GO-VOUCHER` | voucher đang chọn | kịch bản trình duyệt |
| `BV-CT1C-CAM-MA-GIUA-CHUNG` | chủ quán tắt "cho voucher" | kịch bản trình duyệt |
| `BV-CT1C-CAM-VOUCHER-GIUA-CHUNG` | chủ quán tắt "cho voucher" | kịch bản trình duyệt |
| `BV-CT1C-DON-0D-VAN-MOI-MA` | tổng 0đ | kịch bản trình duyệt |
| `BV-CT1C-DOAN-GIA-DONG` | N1: xoá món miễn | kịch bản trình duyệt |
| `BV-CT1C-VAN-MOI-GIAO` | N1: giỏ hai phần | kịch bản trình duyệt |
| `BV-CT1C-MO-NUT-QUEN-GIO` | giỏ có combo | kịch bản trình duyệt |
| `BV-CT1C-THUC-DON-QUEN-MON-TAT` | món chủ quán tắt | kịch bản trình duyệt |
| `BV-CT1C-MOI-VOUCHER-PHAN-TRAM` | voucher 10 % | kịch bản trình duyệt |
| `VS-CT1C-CHO-VOUCHER-GIU-PHAN-TRAM` | voucher 10 % | kịch bản trình duyệt |
| `BV-CT1C-DANG-BAT-CON-TAB-COMBO` | giỏ có combo | kịch bản trình duyệt |
| `BV-CT1C-DANG-BAT-CON-TAB-NAP` | giỏ có combo | kịch bản trình duyệt |
| `BV-CT1C-DANG-BAT-CON-TAB-GIFT` | giỏ có combo | kịch bản trình duyệt |
| `BV-CT1C-DANG-BAT-CON-TAB-THE` | giỏ có combo | kịch bản trình duyệt |
| `BV-CT1C-CHI-TIET-DON-THIEU-NHAN` | 📦 Đơn | kịch bản trình duyệt |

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
| `BV-CT1C-BILL-DU-PHONG-GIA-DONG` | E16 | thu_CT1c |
| `BV-CT1C-BILL-DU-PHONG-CHEP-THIEU` | E17 | thu_CT1c |
| `VS-CT1C-BILL-DU-PHONG-NHAN-HANG` | E16 | thu_CT1c |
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
- Kịch bản cũ `11_man_khach` đỏ 19 chỗ — chạy trên cây gốc cũng đỏ ĐÚNG 19 chỗ, cùng số tiền (lệch 1đ làm tròn hạng + thiếu số điểm hứa của trọng tài) → có sẵn, không do việc này. `19_combo` xanh.
- Điện thoại: nút chuông nổi ở mép phải che giá một dòng của giỏ (giỏ thường cũng vậy, có từ trước). Nhân viên kéo chuông sang chỗ khác được. CT-1c chỉ tránh cho nút "Đã xem".
- Phiên chuyển khoản đang chờ vẫn có thể chốt hỏng khi chủ quán đổi GIÁ / NHÓM món hoặc ngày sinh khách giữa chừng (có từ trước; mục 8 của phiếu chỉ nói công tắc "không cho vào chương trình"). Khách đã trả thì phiên vào danh sách lỗi để chủ quán xử lý, tiền không mất. Muốn chốt cả các trường hợp này theo bản chụp → việc riêng.
- Màn khách, giỏ 0đ: voucher mờ đúng, nhưng câu lý do là câu chung "chỉ áp cho món thường — không áp lên thẻ hạng…" (câu cũ của máy chủ khi tiền hàng = 0).
- Chủ quán sửa chữ `ct_tieu_de_giam` mà bỏ dấu "—" thì chương trình giảm 0% in cả chữ "GIẢM 0%".
- Món đầu không được miễn: giỏ có nhãn đỏ và câu của máy chủ, nhưng dòng "Phải trả" vẫn ghi "Đang tính…" (cách màn cũ xử lý mọi giỏ máy chủ từ chối). Không thu được nên không sai tiền.
- Đang hỏi "Đã xem giấy khen?" mà bấm Đơn mới thì câu hỏi còn mở; chưa bấm "Đã xem" thì chưa bật gì.
- Trọng tài khớp tiền chưa có đơn topping NHIỀU phần trên món miễn mà tiền phải làm tròn lẻ.
- Neo đột biến của việc cũ không còn khớp code sau việc này (ngoài 2 cái CT-1b ở trên): `BV-Q2-GD-CHOT` (`viec/QUET-2`), `VS-THAN-KHAC-PHIEN` (`viec/MANKHACH-2b`), `BV-GIO-GOI` (`viec/GIAM-DOT-1`) — chạy lại các bộ đó sẽ báo HỎNG, không phải code sai.
- `cong_cu/thu_GIAMDOT1.js` (chưa đăng ký trong bộ kiểm) đỏ sẵn 15 ca trên gốc (đơn thử trả thiếu tiền theo luật làm tròn mới); việc này làm đỏ thêm ca E4c vì nó dò chữ `const moi = dongGioMoi(s,`. Cần một việc riêng sửa cả bài.
- Khoảng 40 bài `cong_cu/thu_*.js` chưa đăng ký trong `kiem_tra_truoc_khi_giao.js`, nhiều bài đỏ sẵn (COLY1, QUATANG1, GIAOMA1, VIECDUYET1, HOANTIEN2b, ANHAPP1, THONGBAOKM1, GIAMDOT1).
- Danh sách đơn dùng chữ 🎓 (máy chủ ghép vào tên món), chi tiết đơn dùng icon quà vì kho cấm biểu tượng cảm xúc trong mã màn hình.
- `thu_gia_lap.js` chạy sát hạn 120 giây khi máy bận (đo 106 giây lúc chạy cùng việc khác).
- LUAT §9.3 (việc song song): không xem được nhánh khác vì người gác chặn `git ls-remote`; phiếu dặn DONVI-1c gộp TRƯỚC.

## Bước 8 — soát độc lập lần 1 (HEAD d1419df) — chép nguyên báo cáo

KHÔNG ĐẠT. Không thấy lỗi NẶNG nào. Còn 6 lỗi NHẸ (chủ yếu là bài thử thiếu ca hoặc nói quá), và nghiệm thu còn thiếu bằng chứng `--day-du` và `cong.js`.
Soát trên HEAD d1419df. Kho không bị sửa: `git status --short` rỗng ở cuối phiên.

**Đã tự chạy**
- `thu_CT1c.js`: HEAD 63 đạt · 0 hỏng. Trên cây `goc`: 9 đạt · 33 hỏng · 42 ca, khớp `bang_chung_do.txt`.
- `khop --chi CT`: 22 đơn · 5194 phép · 0 hỏng.
- Khớp tiền cả bộ: HEAD 88 đơn · 228 chỗ hỏng; `goc` 66 đơn · 228 chỗ hỏng. Khẳng định "228 chỗ lệch có sẵn, bằng gốc" đúng về SỐ LƯỢNG. Mình không so từng dòng.
- `ban_mau_pos/chay_thu.sh`: 554 đạt · 0 hỏng.
- 6 đột biến của tác giả, chọn theo tên: BẮT 6/6, đối chứng xanh. 65 cái còn lại mình không chạy lại.
- Bill mẫu KHÔNG chương trình: dựng bằng `hoaDon.js` của `goc` và của HEAD, 42 tờ, 0 tờ khác (so chuỗi JSON).
- Đột biến của mình, kịch bản ở `/tmp/claude-0/s/441161896672/scratchpad/dbsoat.py` và `dbsoat2.py`. Khung `dot_bien.py`, chạy trong bản sao tạm. Lượt này mình không chạy đối chứng riêng.

**LỖI TÌM ĐƯỢC**

1. `cong_cu/ban_sao/kich_ban/20_chuong_trinh.js:177` — K3 — NHẸ
   - Tên bước ghi "…; bỏ khách → chương trình tự bỏ", nhưng thân bước chỉ bấm lại nút chương trình, không hề bỏ khách.
   - Đầu file (dòng 3) nói thử nút mờ cho kênh / giao / combo, nhưng chỉ bấm giao hàng.
   - Đột biến gỡ `setCtBat(null)` khỏi `boKhach`: kịch bản trình duyệt vẫn XANH (SỐNG).
2. `cong_cu/thu_CT1c.js` C7 (khoảng dòng 270–272) — K3, E13 — NHẸ
   - Ca này chỉ dò xem chuỗi `setCtBat(null)` CÓ MẶT trong 4 hàm.
   - Đổi điều kiện ở `BanHangMoi.jsx:168` thành `if (false) setCtBat(null)`: thu_CT1c XANH. Nghĩa là đổi sang khách khác mà vẫn giữ giấy tờ của khách trước thì bài không biết.
   - Chiều ngược, `chonKhach` luôn bỏ chương trình (chặn nhầm luồng khách lẻ rồi mới chọn khách): SỐNG ở cả thu_CT1c lẫn trình duyệt.
   - Code thật hiện ĐÚNG, chỉ thiếu ca khoá hành vi. Phiếu mục 2 đòi rõ "bỏ khách / đơn mới / đổi kênh → bỏ chương trình"; mới có "đơn mới" được bấm thật.
3. Các vế khác ở màn quầy không ca nào giữ (đột biến SỐNG) — K3 — NHẸ

   | Vế bị phá | Chỗ | Bài đã chạy mà vẫn xanh |
   |---|---|---|
   | Tổng 0đ thì ẩn ô voucher (phiếu mục 4) | `BanHangMoi.jsx:715` | thu_CT1c + trình duyệt |
   | `batCt` xoá mã đã gõ | `BanHangMoi.jsx:347` | thu_CT1c + trình duyệt |
   | `batCt` lọc voucher đang chọn | `BanHangMoi.jsx:348–349` | thu_CT1c |
   | `vcGui` không gửi voucher khi chương trình cấm | `BanHangMoi.jsx:243` | thu_CT1c |
   | Giá dòng hiện "…" khi máy chủ chưa trả | `BanHangMoi.jsx`, `coGiaDong` | trình duyệt |
   | Ẩn khung Giao hàng khi đang bật chương trình | `BanHangMoi.jsx:788` | trình duyệt |
4. `client/src/components/InvoicePrint.jsx:309` — K3 — NHẸ
   - Bill dự phòng: bỏ `item.gia_ct` khỏi giá dòng thì thu_CT1c vẫn xanh.
   - E15 chỉ khoá phần tổng. Dòng món có thể in giá gốc trong khi tổng là giá chương trình mà không bài nào đỏ.
5. `BanHangMoi.jsx:243`, `:715`, `:782` — K4 — NHẸ (đọc code, CHƯA dựng lại trên trình duyệt)
   - Kịch bản: đang bật chương trình CÓ cho voucher, đã gõ mã khuyến mãi; chủ quán tắt "cho voucher"; màn nạp lại danh sách (`ct` lấy theo bản mới, dòng 80).
   - `vcGui` bỏ voucher, nhưng `ma` vẫn được gửi ở các dòng 250, 275, 315, 469. Ô mã lại bị `anVoucher` ẩn.
   - Máy chủ trả `CT_MOT_UU_DAI` (`chuongTrinh.js:85`), nhân viên không có ô để xoá mã.
   - Không sai tiền. Gỡ bằng cách bấm bỏ rồi bật lại chương trình.
   - Cách sửa: gom một biến "mã gửi đi" cạnh `vcGui`, cùng điều kiện.
6. Ảnh `viec/CT-1c/anh/2_gio_hai_phan_390.png` — giao diện — NHẸ
   - Trên điện thoại, chuông nổi che số tiền của dòng món miễn ("3.25…").
   - Commit f0fc61a chỉ tránh cho chuông khỏi che nút "Đã xem". Mình không kiểm trên gốc xem chuông đã che giỏ từ trước chưa.

**NGHI NGỜ**
- Phiên chuyển khoản đang chờ vẫn có thể rơi vào `loi` vì lý do KHÁC công tắc ở mục 8: đổi nhóm món, tăng giá món miễn vượt giá tối đa, hoặc nhập ngày sinh khách giữa chừng. Có từ trước CT-1c và ngoài câu chữ mục 8, nhưng là đường "khách đã trả mà kẹt". Nên ghi Phát hiện để chủ quán quyết. Chỉ đọc code, chưa dựng ca.
- Màn khách vẽ món miễn theo giá gốc cộng một dòng giảm mang tên chương trình; giỏ quầy vẽ 0đ. Tổng và tên khớp.
- Tổng 0đ và chương trình cho voucher: quầy ẩn voucher, còn màn khách vẫn liệt kê (`manKhach.js:413–416`). Chưa kiểm voucher có được làm mờ không.
- Món tắt chương trình in giá đủ dưới tiêu đề "NGƯỜI ĐI CÙNG — GIẢM 50%", khách dễ thắc mắc.
- `monHaiPhan` bỏ chữ "GIẢM 0%" bằng cách cắt ở `' — '`. Chủ quán sửa chữ mà bỏ gạch ngang thì "GIẢM 0%" in ra.
- Món bị mờ vì chưa đủ món miễn không ghi lý do trên trang thực đơn.
- `trang_thai.md` không có mục báo cáo 7 điểm, không có "CHƯA KIỂM".

**Trả lời từng mục**
- K4 — giá dòng: các chỗ đọc giá dòng tìm bằng grep đều có `gia_ct` (`giaHang.js`, `Orders.jsx:239`, `combo.js`, `BanHangMoi.jsx` `giaDong`, `hoaDon.js`, `InvoicePrint.jsx:309`). Phần combo ở `InvoicePrint.jsx:79–81` không có, nhưng combo không đi cùng chương trình.
- K4 — thân gửi: 4 lệnh gửi ở `BanHangMoi.jsx` (250, 275, 315, 469) và 2 khoá đều mang `ct`. Chỗ sót là biến `ma` (lỗi 5).
- K4 — bỏ chương trình: đủ 4 hàm (`batDauDonMoi`, `boKhach`, `chonKhach`, `hoanTat`) cộng nút bấm lại. Giao hàng thì làm mờ nút hoặc ẩn khung.
- K4 — in bill: màn kết thúc, InvoicePrint, trạm in, xem trước và Cài đặt đều dựng qua `dungHoaDon`. App dùng `ctGon`.
- K5 — luồng hợp lệ: không chương trình: thân gửi y byte (ca C3), 42 tờ bill mẫu y gốc, nút không vẽ (A3) · phiên tạo trước nâng cấp chốt được (D5) · đơn thường, combo, sàn: số chỗ lệch khớp tiền không đổi so với gốc.
- Đường tiền: màn không tự tính tiền chương trình. Máy chủ chỉ nhận `chuong_trinh_id` và `da_xem_giay_to`, tự tra giá. Hai người cùng lấy lượt cuối: đếm trong giao dịch và ghi có điều kiện (đọc code, chưa chạy ca đua).
- P1: commit mới nhất của `client/src` và `client/dist` cùng là f0fc61a; dist có chữ "Đã xem". Mình CHƯA dựng lại để so.
- Phạm vi: không file nào nằm ngoài. Chỗ đổi máy chủ thứ hai (`manKhach.js`, luật voucher) đã tự khai và phục vụ phiếu mục 5.
- Đơn giản: `orders.js:720`: `it.ct_mon ?? it.product_id` thừa, vì `ct_mon` chính là `product.id` (`orders.js:594`). Đột biến dùng riêng `product_id` vẫn xanh. · `hoaDon.js`, `ctTatDiem`: hỏi `pos_don_ct` thêm lần nữa dù `dungHoaDon` đã đọc. Chấp nhận được vì hàm còn được gọi từ nơi khác.

**NGHIỆM THU:** 4/7 mục đủ bằng chứng, 3 mục thiếu một phần
1. Đỏ → xanh, đột biến từng vế: THIẾU MỘT PHẦN. Đỏ/xanh đã xác nhận; còn các vế SỐNG ở lỗi 2, 3, 4.
2. Số tính tay = máy chủ = giỏ = màn khách = bill = Đối soát: CÓ (CT01–CT21, đủ các ca phiếu liệt kê).
3. Hoàn, đền, huỷ, hai hộ: CÓ (CT15, CT16, G7; đền ở `thu_CT1b.js` P10. Bài thu_CT1b mình không tự chạy).
4. "Phải KHÔNG đổi": CÓ cho thân gửi và bill mẫu. Màn hình chỉ có ca A3, không so cả màn.
5. Kịch bản bấm thật 390 và 1024: THIẾU MỘT PHẦN (lỗi 1). Mình chỉ chạy gián tiếp qua đột biến.
6. Màu và ảnh: CÓ. Đủ 7 ảnh × 2 cỡ, mình mở xem 3 ảnh.
7. `--day-du`, bản mẫu, `cong.js`: bản mẫu 554/0 CÓ. Kết quả `--day-du` và `node tu_chay/cong.js chay` THIẾU trong `trang_thai.md`; phiên chính cần chạy và ghi vào.

**CHƯA SOÁT ĐƯỢC**
- Dựng lại dist để so với src: lệnh `npx vite build` ra thư mục nháp bị người gác chặn, mình dừng ở đó. Phép "dist KHỚP src" trong `--day-du` ở phiên chính sẽ trả lời.
- Chưa đọc: `VeTrang.jsx` và `hangDoiIn.js` (chỉ biết qua grep), `chup_anh.js`, bài thử bản mẫu mới (chỉ chạy). Diff `ban_mau_pos.html` mới đọc một phần. CHECKLIST mới xem các mục E11–E13, P4 qua tiêu đề.
- In giấy thật, điện thoại thật, và ca đua hai máy cùng lấy lượt cuối.

**BÀI HỌC**
- K3: tên bước kịch bản nói gì thì thân bước phải bấm đúng điều đó.
- K3 / E13: phép dò `setCtBat(null)` có mặt chỉ là marker. "Bỏ X khi Y" cần bấm thật Y và xem X mất, kèm ca "phải giữ" (khách lẻ rồi chọn khách).
- K4: khi lọc voucher theo chương trình thì lọc luôn mã gõ tay, vì hai ô cùng một luật.

### Vòng sửa 1 (đáp từng lỗi)

1 + 2. Kịch bản trình duyệt thêm: khách lẻ bật rồi chọn khách → GIỮ, bấm "Đổi" → bỏ; đổi kênh sàn → bỏ + nút mờ. Dòng `setCtBat(null)` trong `chonKhach` là code KHÔNG BAO GIỜ CHẠY TỚI (ô tìm khách chỉ hiện khi chưa có khách, "Đổi" đi qua `boKhach`) → xoá.
3. Thêm bước bấm thật cho từng vế trong bảng (0đ, mã, voucher, giá "…", khung Giao hàng) + 10 đột biến.
4. Ca E16: cả 5 dòng của bill dự phòng + 2 đột biến.
5. `ma` gửi đi suy ra từ MỘT chỗ, cùng luật với `vcGui`: chương trình không cho → rỗng. Bước "chủ quán tắt cho voucher giữa chừng" bấm thật.
6. Chuông nổi có từ trước, nằm ở mép phải và che cả giá dòng của giỏ thường; nhân viên kéo được sang chỗ khác (CHUONG-KEO-1). Không sửa ở đây → Phát hiện.
Đơn giản: bỏ `ct_mon ??`, dùng `product_id`.

## Bước 8 — soát độc lập lần 2 (HEAD 5f55993) — chép nguyên báo cáo

**KHÔNG ĐẠT: chỉ còn lỗi NHẸ, đều là bài thử thiếu ca.** Không tìm thấy lỗi nào trong code chạy thật. Không có lỗi tiền, điểm, ví, chặn nhầm hay ngoài Phạm vi.
Soát trên HEAD 5f55993. `git status --short` rỗng lúc nộp.

**Tự chạy lần này**
- `thu_CT1c.js`: 65 đạt · 0 hỏng. `thu_CT1b.js`: 132/0.
- `khop --chi CT`: 22 đơn · 5194 phép · 0 hỏng.
- Kịch bản `20_chuong_trinh` với `--day-du`: 1024 đạt 20/20, 390 đạt 20/20.
- 9 đột biến của tác giả (7 cái thuộc vòng sửa 1): BẮT 9/9, đối chứng xanh.
- Đột biến của mình ở `/tmp/claude-0/s/441161896672/scratchpad/dbsoat3.py` và `dbsoat4.py`, mỗi bộ có đối chứng xanh.

**A. Sáu lỗi của lần 1**

| Lỗi | Kết quả |
|---|---|
| 1 + 2 | HẾT. Kịch bản bấm thật bỏ khách, đổi kênh, và ca "khách lẻ chọn khách → giữ". Đột biến cả hai chiều đều BẮT. |
| 3 | HẾT 6 vế đã nêu; mình chạy lại 3, đều BẮT. Còn vế khác cùng dạng, xem lỗi 1 bên dưới. |
| 4 | HẾT phần giá dòng (E16 BẮT). Còn phần tổng, xem lỗi 2 bên dưới. |
| 5 | HẾT. `ma` suy ra một chỗ (`BanHangMoi.jsx:95`), 4 lệnh gửi và 2 khoá đều dùng nó. Đột biến BẮT. |
| 6 | Không sửa, đã ghi Phát hiện. Chấp nhận được. |

Vòng sửa 1 không thấy đẻ lỗi mới:
- `maNhap` còn giữ, nên chủ quán bật lại "cho voucher" thì mã trở lại nhất quán.
- Dòng bỏ ở `chonKhach` đúng là không chạy tới trong luồng bấm.
- `product_id` chính là `ct_mon`, và dòng topping cũng có trường này.

**LỖI TÌM ĐƯỢC**

1. `client/src/pages/BanHang/BanHangMoi.jsx` và `Orders.jsx:573` — K3 — NHẸ. `thu_CT1c` chỉ thử hàm thuần, không thử chỗ màn GỌI hàm. Phá từng vế dưới đây thì bài vẫn xanh. Phiếu đòi đột biến từng vế.

| Vế bị phá (code hiện đúng) | Chỗ | Vẫn xanh ở |
|---|---|---|
| Giỏ có combo / nạp / thẻ / gift → nút chương trình mờ (truyền `gio: []`) | `:343` | trình duyệt |
| Thực đơn khoá món "không cho vào chương trình" (truyền `[]` thay `monKhongCt`) | `:352` | thu_CT1c + trình duyệt |
| Chỉ hiện voucher TIỀN (`vi={viVoucher}`) | `:786` | thu_CT1c + trình duyệt |
| Bật chương trình CÓ cho voucher → gỡ voucher % đang chọn | `:348–349` | trình duyệt |
| Đang bật → ẩn tab Combo và Nạp tiền | `:563–564` | thu_CT1c + trình duyệt |
| Nhãn chương trình ở chi tiết đơn (việc 9) | `Orders.jsx:573` | thu_CT1c + trình duyệt |

   Ví dụ: ai đó làm rơi `gio` ở dòng 343 thì nhân viên bật được chương trình trên giỏ có combo, chỉ biết sai khi máy chủ từ chối, và không bài nào đỏ.
   Cách sửa: thêm vài bước vào `20_chuong_trinh.js`: giỏ combo → nút mờ; món tắt → ô khoá; voucher % ẩn và bị gỡ; tab ẩn; mở chi tiết đơn thấy nhãn.

2. `client/src/components/InvoicePrint.jsx:317` — K3 — NHẸ. Xoá dòng `giam_ct: order.giam_ct || 0` thì thu_CT1c, thu_CT1b và khớp tiền đều xanh.
   - Khi đó bill dự phòng in các dòng đã giảm, nhưng "Tiền hàng" là giá gốc và có thêm dòng "Chiết khấu" bằng cả tiền chương trình.
   - E15 gọi thẳng `tienDuPhong(dp)` trên đơn, bỏ qua chỗ chép trường. E16 chỉ đọc dòng món.
   - Trường song sinh `giam_dot` đã có ca khoá (`thu_GIAMDOT1.js` C12b).
   - Cách sửa: E16 đọc thêm hai dòng tổng trong tờ vừa vẽ.

**NGHI NGỜ**
- Món đầu sai: khung thu ghi "Phải trả: Đang tính…" mãi, dù máy chủ đã từ chối (ảnh `3_nhan_do_390.png`). Nút "Tiền mặt" vẫn đỏ sáng, nhưng nút thu thật không vẽ ra. Không thu nhầm được, chỉ dễ gây hiểu lầm.
- Câu "Đã xem giấy khen?" đang mở mà bấm Đơn mới thì câu hỏi không tự đóng (đọc code, chưa dựng lại). Tự nó không ghi gì.
- Phiếu ghi "Soát bảo mật: có" nhưng `trang_thai.md` chưa có mục nào về việc này.
- `trang_thai.md` vẫn chưa có báo cáo 7 mục và "CHƯA KIỂM".

**B. Điểm còn lại**
- **K4:** trạm in (`hangDoiIn.js`, `TramIn/VeTrang.jsx`) dùng chung `danhSachTo` + `HoaDonTo` với quầy. Không thấy đường bill thứ hai.
- **Trọng tài khớp tiền:** viết độc lập, không chép `uuDai.js`, có số tính tay cho CT01–CT16, CT20, CT21. Lỗ nhỏ: chưa có ca topping nhiều phần được miễn một phần mà lẻ phải làm tròn.
- **K5:** đơn không chương trình gửi thân y từng byte (C3). Phiên tạo trước nâng cấp chốt được (D5). Phiên chờ khi chủ quán đổi công tắc chốt theo bản chụp (D1–D3).
- **Tiền:** máy chủ chỉ nhận `chuong_trinh_id` và `da_xem_giay_to`, tự tra giá. Màn không tự tính.
- **P1:** commit cuối của `client/src` và `client/dist` cùng là fad8af7. So băm: chờ phiên chính.
- **Phạm vi:** 39 file đều nằm trong danh sách. `kiem_tra_truoc_khi_giao.js` chỉ thêm 2 dòng đăng ký. Không có mã đỏ viết cứng.
- **`chup_anh.js`, diff bản mẫu, `DAC_TA.md`:** đã đọc, không thấy lỗi.

**NGHIỆM THU: 13/16 mục có bằng chứng** (9 việc + 7 nghiệm thu)
- Việc 1, 3, 4, 5, 6, 7, 8: CÓ. Ở việc 3 và 4, code đúng nhưng còn vế chưa khoá (lỗi 1).
- Mục thiếu một phần:
  - Việc 2: lý do mờ do giỏ chỉ thử ở hàm, chưa thử trên màn.
  - Nghiệm thu 1: đột biến chưa đủ từng vế (lỗi 1, 2).
  - Nghiệm thu 7: `--day-du` và `cong.js chay` chờ phiên chính.
- Việc 9: nhãn ở màn Đơn và thẻ khách, giá dòng đã trả: CÓ (F1–F5). Nhãn chi tiết đơn chỉ xác nhận bằng đọc code.
- Nghiệm thu 2–6: CÓ. Mình mở 3 ảnh. Bản mẫu 554/0, 42 tờ bill y gốc và "đỏ trên gốc" lấy từ lần 1, không chạy lại.

**CHƯA SOÁT ĐƯỢC**
- Chưa dựng lại dist.
- Chưa chạy lại 74 đột biến còn lại của tác giả, và chưa chạy khớp tiền cả bộ.
- Chưa thử in giấy thật, điện thoại thật, và ca hai máy cùng lấy lượt cuối (chỉ đọc code).
- CHECKLIST P4, H.1 chỉ xem tiêu đề.

**BÀI HỌC**
- K3: thử hàm thuần xanh chưa đủ. Mỗi chỗ màn GỌI hàm cần một ca hoặc đột biến riêng, thử bằng cách truyền rỗng hoặc bỏ đối số ở chỗ gọi.
- K3 / K4: thêm trường vào đường chép dữ liệu (InvoicePrint) thì ca phải đi qua chính đường chép đó, không gọi thẳng hàm cuối.
- K3 (mình tự bỏ): hai đột biến `SOMIEN-DEM-DONG` và `DA-XEM-LAY-GIAY` SỐNG vì tương đương. Dòng miễn luôn có số lượng 1; máy chủ đã chặn đơn chưa xem giấy. Không tính là lỗi.

### Vòng sửa 2 (đáp từng lỗi) — chỉ đổi bài thử, KHÔNG đổi code chạy thật

1. Kịch bản `20_chuong_trinh` thêm 3 bước bấm thật (món chủ quán tắt → ô mờ; voucher 10 % đang chọn + bật chương trình cho voucher → gỡ, chỉ mời voucher tiền; giỏ có combo → nút mờ kèm lý do, đang bật → tab Combo ẩn) và bước màn Đơn đòi nhãn 🎓 trong chi tiết đơn. 6 đột biến, đúng 6 vế trong bảng. Tab Nạp tiền / Gift / Thẻ dùng cùng điều kiện `!kenh && !ct` ngay cạnh, chưa có bước bấm riêng.
2. Ca E17: đọc phần tổng trong tờ dự phòng VẼ RA. 1 đột biến.
Chạy riêng 7 đột biến mới: BẮT 7/7, đối chứng xanh.

## Bước 8 — soát độc lập lần 3 (HEAD 4a3aa77) — chép nguyên báo cáo

KHÔNG ĐẠT. Không có lỗi tiền, điểm, ví, bảo mật hay chặn nhầm. Nhưng nhánh làm ĐỎ 5 bài thử cũ, cổng sẽ chặn. Hai lần soát trước không báo vì `--day-du` khi đó chưa chạy xong.

**LỖI TÌM ĐƯỢC** (đều NHẸ, nhưng chặn gộp)

Mình chạy tay từng bài trên cả hai cây. Cây gốc: cả 5 bài xanh. HEAD 4a3aa77: cả 5 bài đỏ.

1. `client/src/pages/Orders.jsx:573`: thêm emoji `🎓` viết thẳng vào tiêu đề "Sản phẩm". Luật giao diện đã khoá: các màn này không có emoji, dùng icon lucide. K6/K8, NHẸ.
   - Đỏ `thu_GIAODIEN4b` C1a (60 đạt, 1 hỏng) và `thu_GIAODIEN5` E1b (80 đạt, 1 hỏng).
   - Lỗi nằm ở code, KHÔNG nới bài thử. Thay bằng icon lucide hoặc bỏ emoji, rồi dựng lại `client/dist`.
   - Kịch bản 20 (bước 📦 Đơn đòi nhãn h3) và neo đột biến `BV-CT1C-CHI-TIET-DON-THIEU-NHAN` có thể phải sửa theo.
2. `client/src/pages/Orders.jsx:573`: `thu_DONHOP1` C5c đỏ (46 đạt, 1 hỏng). Ca này đếm `phiGiao?.id === selectedOrder.id` phải đúng 3 lần, nay là 4. K2, NHẸ.
   - Code đúng: nhãn mới cũng so id. Sửa số đếm 3 → 4 có chủ ý và ghi lý do.
3. `client/src/pages/BanHang/BanHangMoi.jsx:268, 315` và `tinh.js` (hàm `thanPhien`): đổi `vcChon` → `vcGui` và thêm tham số `ct`. Hai bài dò nguyên văn code cũ bị đỏ. K2/K4, NHẸ.
   - Đỏ `thu_UUDAI1` S2, S7 (87 đạt, 2 hỏng) và `thu_MANKHACH2b` E4 (81 đạt, 1 hỏng).
   - Mình đọc code: hành vi các ca này canh vẫn đúng (chung một `thanTinhThu`, khoá có đủ voucher + chương trình). Sửa đúng mẫu dò cho có `vcGui, ct`, không nới lỏng.

Ba bài ở lỗi 2 và 3 có bản GỐC đỏ trên code mới. Theo LUAT §6.8–6.9 đó là bài sửa thường: ghi `SỐ CA` + bằng chứng đỏ, KHÔNG đưa vào `## Bài thử cũ sửa`. `cong_cu/thu_*.js` nằm trong Phạm vi.

**Nguồn:** `/tmp/claude-0/s/441161896672/scratchpad/npm_dd.txt` (270 đạt, 8 hỏng). 5 lỗi là các bài trên. 3 lỗi còn lại (`thu_BH2` G1, `thu_SAOLUUDEM1` B3, `thu_NDAPI1` A2) cũng đỏ trên cây gốc (`npm_goc.txt`). `thu_BH2` báo lỗi lệnh git, hai bài kia không đo được bản gốc. Kho đang là bản tải cạn (shallow), nên nhiều khả năng do thiếu lịch sử; mình chưa tải thêm để xác nhận.

**PHẦN A: hai lỗi của lần 2 đã hết**
- 7 đột biến mới: BẮT 7/7, đối chứng xanh.
- `thu_CT1c`: 66 đạt, 0 hỏng. Khớp tiền CT: 22 đơn, 5194 phép, 0 hỏng. Kịch bản 20: máy tính 23/23, chưa chạy khổ 390.
- 8 đột biến riêng của mình (đối chứng xanh):
  - BẮT 5: chốt không theo bản chụp (D1–D3); màn khách nhận voucher theo món (G4); đổi chương trình mà không lập lại danh sách voucher (G2, G4); topping quên trừ phần tối đa (CT05b); bỏ giảm hạng ở thành tiền, chạy khớp tiền (CT12, CT13).
  - SỐNG 3: cũng đột biến "bỏ giảm hạng" nhưng chạy bằng `thu_CT1c` (khớp tiền đã bắt); mở lại tab Nạp; mở lại tab Thẻ.

**PHẦN B: code thật, không thấy lỗi tiền**
- Giá món miễn, topping nhiều phần, làm tròn: đúng phiếu. Tính tay CT05b: 57.250 − 40.000 = 17.250. Theo công thức, A + 3 phần topping vượt 10.000 ra 9.999, đúng câu 3 chủ quán duyệt.
- Phiên chốt theo bản chụp; phiên cũ chưa có `mon_khong` theo công tắc hiện tại (D5).
- Lượt cuối: câu ghi có điều kiện nằm trong giao dịch, hết lượt thì rollback. Chốt muộn vẫn ghi đơn + nhật ký. Huỷ trả lượt (CT15).
- Đơn 0đ thu được (`ThuTien.jsx` gửi `tai_khoan`; ca E10, CT01).
- Bill dự phòng không in ô mã nhận điểm cho đơn tắt điểm: dùng chung `dungMaNhanDiem` với bill chính.
- Đơn thường: các ca "không đổi" (E6, F2, F5, G1) xanh.
- `CaiDat/` không có file nào đổi; phần chữ nằm ở `hoaDon.js`, danh sách không cho ẩn ở máy chủ khớp (E12).
- Đã đọc nội dung CHECKLIST P4 và H.1: máy chủ vẫn tự tra giá, không vi phạm.

**NGHI NGỜ / GỢI Ý** (không tính lỗi)
- Tab Nạp / Gift / Thẻ khi bật chương trình: code đúng (`BanHangMoi.jsx:564–566`) nhưng chưa bài nào canh; hồ sơ đã tự khai. Đang sửa thì thêm một câu kiểm vào bước combo sẵn có.
- `thu_gia_lap.js` chạy 106 giây / hạn 120 giây, bộ kiểm cảnh báo gần hạn. Báo chủ quán, không nới hạn. Lúc đo có việc khác chạy song song.
- `npm_dd.txt` có cảnh báo "chú thích trỏ số dòng cứng 8 > 5". Chưa kiểm nhánh này góp bao nhiêu.

**NGHIỆM THU:** 6/7 mục có bằng chứng.
- Mục thiếu: mục 7. `--day-du` ĐỎ (5 bài do nhánh này); `cong.js chay` chờ phiên chính.
- `dist` khớp `src`: ĐẠT theo `npm_dd.txt`; sửa `Orders.jsx` xong phải dựng và kiểm lại.

**CHƯA SOÁT ĐƯỢC**
- `cong.js chay`, soát bảo mật: chờ phiên chính.
- Kịch bản 20 ở khổ 390, và 83 đột biến cũ: không chạy lại.
- Phần `trong_tai.js`, `so.js`, `bang_noi.js` của khớp tiền: chỉ xem một phần diff, dựa vào kết quả chạy và đột biến.
- In giấy thật.

Mình không sửa file nào trong kho; `git status` rỗng.

**BÀI HỌC**
- K2/K4: đổi tên biến hay thêm tham số ở màn đang có bài dò chữ thì `grep` tên cũ trong `cong_cu/thu_*.js` trước khi commit.
- K6: chạy trọn `--day-du` TRƯỚC khi gọi soát. Để "chờ phiên chính" qua hai lần soát đã che 5 bài đỏ từ vòng đầu.
- K8: bài "không emoji" đỏ là đúng luật. Sửa code, không sửa bài.

### Vòng sửa 3 (đáp từng lỗi)

1. Tiêu đề "Sản phẩm" ở chi tiết đơn: bỏ emoji, dùng icon `Gift` (đúng biểu tượng nút chương trình, đã nạp sẵn trong file); dựng lại dist. `thu_GIAODIEN4b` 61/0, `thu_GIAODIEN5` 81/0 — không đụng hai bài này.
2. `thu_DONHOP1` C5c: vẫn so BẰNG, nay 4 chỗ so id, và đòi đúng chỗ thứ 4 là nhãn chương trình.
3. `thu_UUDAI1` S2, S7 và `thu_MANKHACH2b` E4: mẫu dò đổi theo `vcGui, ct`, vẫn nguyên văn cả câu. Ba bài này đỏ trên gốc (`bang_chung_do.txt`), là bài sửa thường (LUAT §6.8).
4. Gợi ý tab Nạp / Gift / Thẻ: kịch bản tạo gói nạp, mệnh giá gift, hạng chỉ cấp rồi đòi đủ 4 tab hiện khi chưa bật và ẩn hết khi bật; +3 đột biến.
5. Ba bài đỏ do kho tải cạn (`thu_BH2` G1, `thu_SAOLUUDEM1` B3, `thu_NDAPI1` A2): tải đủ lịch sử (`git fetch -q --unshallow origin viec/CT-1c`) rồi chạy lại thì xanh cả ba.

## Soát bảo mật

Lần 1 (HEAD 4a3aa77, agent độc lập, chỉ đọc): 0 lỗi trước lọc · 0 lỗi sau lọc. Chép nguyên báo cáo:

# Soát bảo mật CT-1c: No findings

Không có lỗ hổng HIGH hay MEDIUM nào đạt độ tin cậy ≥ 0,8 do nhánh này thêm vào. Phạm vi: `4da9bb3^` → HEAD 4a3aa77. Mình chỉ đọc code, không chạy bộ kiểm hay thử thật.

### Những đường đã lần theo và vì sao an toàn

1. **Route, xác thực, quyền**
   - Nhánh không thêm route nào. Phần máy chủ chỉ đổi 6 file: `routes/hoaDon.js`, `routes/orders.js`, `utils/chuongTrinh.js`, `utils/donQuay.js`, `utils/dongHoaDon.js`, `utils/manKhach.js`.
   - Các cửa dùng tới code đổi đều đã có xác thực đúng loại:
     - `GET /hoa-don/:id`: `server/routes/hoaDon.js:246`, `authenticate`.
     - `POST /orders` và `/tinh-thu`: `orders.js:1743` và `:1861`, `authenticate`.
     - `/thanh-toan/phien`: `thanh-toan.js:77`, `authenticate`.
     - `/man-khach/quay/*`: `man-khach.js:44-57`, `authenticate`.
     - `GET /chuong-trinh/dang-chay`: `chuong-trinh.js:288`, `authenticate`.
     - Sửa chương trình: cần thêm quyền `manage_promotions`.
     - Ghi cài đặt chữ bill: cần quyền `manage_settings` (`settings.js:170`).

2. **Bản chụp `ct_chup` / `mon_khong`** (`orders.js:717-726`, `giuCho.js:150-156`, `:224`)
   - Máy chủ tự dựng bản chụp từ `pos_chuong_trinh` và `pos_products.khong_vao_ct`, rồi ghi vào cột riêng của phiên.
   - `TRUONG_DON` (`giuCho.js:34-36`) là danh sách trắng và không có `ct_chup` hay `mon_khong`.
   - `POST /` gọi `taoDon(req, res)` không kèm `phien` (`orders.js:1743`), nên màn hình không chèn được `ctChup`.
   - Lúc chốt, `kiemDonCt` bắt `ctChup.id` trùng `chuong_trinh_id` (`chuongTrinh.js:75`). Món lấy từ `than` đã lưu, nên không ghép được bản chụp rẻ với giỏ khác.
   - Bản chụp chỉ giữ đúng luật lúc báo giá. Người dùng không điều khiển được nó để trả ít hơn.

3. **`chuong_trinh_id`, `da_xem_giay_to` từ thân yêu cầu**
   - `chuong_trinh_id` bị ép về số nguyên dương và truy vấn bằng tham số (`chuongTrinh.js:28-32`). Mức miễn, %, trần giá đọc từ DB, giá gốc cũng tra từ DB.
   - Số tiền, `gia_ct`, `ct_khong` do máy khách gửi không được đọc.
   - Đơn App bị chặn (`CT_CHI_TAI_QUAN`, `chuongTrinh.js:74`).
   - `da_xem_giay_to` là lời xác nhận của nhân viên đã đăng nhập, phải đúng `=== true`, và được ghi kèm tên nhân viên vào `pos_don_ct` (`orders.js:1437-1441`). Đây là thiết kế nghiệp vụ, không phải chỗ vượt quyền.
   - Mã giảm / voucher vẫn bị máy chủ chặn độc lập với màn hình: `chuongTrinh.js:86-87` và `orders.js:958-963`.

4. **Màn khách** (`manKhach.js:402-428`)
   - Danh sách voucher lấy từ DB theo SĐT quầy báo. Chương trình đọc lại từ DB, và luật mới chỉ thu hẹp danh sách: rỗng, hoặc chỉ voucher tiền cả đơn.
   - Chương trình lạ hoặc đã tắt thì luật là `khong`, tức đóng an toàn.
   - `latTuMan` vẫn lấy quầy từ khoá màn (`man-khach.js:70`) và chỉ lật được voucher trong `S.ds`, ngoài ra trả 403.
   - `khoa: false` khi báo lại giỏ là hành vi có sẵn và chỉ nhân viên gọi được.
   - `trangThai` không trả thêm trường nào; `luatVc` không ra ngoài. Mã voucher và SĐT vẫn không lộ.

5. **Chi tiết đơn, thẻ khách, hoá đơn quầy**
   - Trường thêm ở `hoaDon.js:202` và `:220-222` là `thanh_tien_ct`, `da_xem`, và `so_mien` đếm từ món thật. Tất cả nằm sau `authenticate`, không có giá vốn hay khoá.
   - Nhãn chương trình trong `COT_MON` / `COT_MON_THE` chỉ dùng ở `GET /orders`, `donChoTuTruoc` và `/v2/customers/:phone/full` (`customers-v2.js:289`), đều là cửa nhân viên.

6. **Hoá đơn App `/api/kh`** (`dongHoaDon.js:94-110`, gọi từ `donApp.js:656-663`)
   - App chỉ nhận mảng dòng đã dẹt qua `detTo`, không nhận đối tượng `hd` thô.
   - `ctGon: true` bỏ qua `ct_o`, `ct_da_xem`, `tieu_de` và bố cục hai phần. `detTo` cũng không đọc các khoá đó, nên `da_xem`, `giay_to`, `thanh_tien_ct` không ra App.
   - `{nv}` / `{giay_to}` chỉ hiện trong App nếu chính chủ quán gõ biến đó vào một dòng chữ chung. Đơn App (loại cần ẩn tên nhân viên) thì không thể mang chương trình.

7. **XSS / HTML thô**
   - Mọi chữ mới (`ct_o`, `ct_da_xem`, `tieu_de`, tên chương trình, `ten_nguoi`, `giay_to`) đều là nút chữ JSX: `InvoicePreview.jsx:716-721`, `NutChuongTrinh.jsx`, `BanHangMoi.jsx`, `Orders.jsx:573`.
   - Bản in lấy `innerHTML` của DOM React đã render (`InvoicePrint.jsx:392`, `:428`), nên chữ đã được thoát ký tự trước khi vào iframe.
   - Nhánh không thêm `dangerouslySetInnerHTML` hay `document.write`. Các chỗ `dangerouslySetInnerHTML` sẵn có trong `client/src` vẽ SVG mã QR, và không nhận chữ mới nào.
   - Ảnh chương trình chỉ vào `src` của `<img>` (`AnhMon.jsx:64-66`).

8. **SQL**
   - `NHAN_CT(bi)` (`donQuay.js:22`) chỉ nội suy bí danh bảng cố định `'o'` do code truyền. `ten_ct` là dữ liệu cột, không ghép vào câu lệnh.
   - Câu mới ở `hoaDon.js:83` và `:158` dùng tham số `?`.

9. **Mã nhận điểm** (`hoaDon.js:82-84`): thay đổi chỉ làm giảm lời mời ưu đãi, không mở thêm quyền.

### Quan sát ngoài phạm vi (không tính là lỗ hổng)

`dungMaNhanDiem` thôi **in** lời mời "ưu đãi khách mới" cho đơn chương trình tắt điểm. Grep `pos_don_ct` trong `server/routes/signup-codes.js` không ra dòng nào, tức cửa `/claim` không có phép chặn riêng cho loại đơn này. Mã vẫn in khi còn tiền thừa / tiền trả lại, nên về lý thuyết vẫn nhập được ở `/claim`. Đây là câu hỏi nghiệp vụ, `/claim` không đổi trong nhánh này, và mình chưa đọc thân hàm `/claim`.

### Phần chưa đọc

- **Đã đọc:** toàn bộ diff `server/` và `client/src/`, kèm code quanh đó ở các chỗ dẫn trên.
- **Đọc một phần:** `cong_cu/ban_sao/dung.js` và `kiem_tra_truoc_khi_giao.js`. Đoạn diff của bộ kiểm chỉ thêm hai dòng đăng ký bài thử.
- **Chưa đọc:** `ban_mau_pos/`, `viec/CT-1c/`, phần còn lại của `cong_cu/` (tài liệu, bản mẫu, bài thử — loại trừ 11 và 16) · `client/dist/` (bản build, không có trong diff được giao; chưa kiểm khớp `src`) · thân các route `/claim` và khôi phục sao lưu (không đổi trong nhánh).

### Soát bảo mật lần 2 (HEAD c7b7642a — sau vòng sửa 3)

0 lỗi trước lọc · 0 lỗi sau lọc. Chép nguyên báo cáo:

Soát bảo mật CT-1c lần 2 (HEAD c7b7642a, mốc `4da9bb3^`): No findings

Không có lỗ hổng HIGH / MEDIUM nào đạt độ tin cậy ≥ 0,8. Chỉ đọc code, không chạy bộ kiểm, không thử thật.

1. Vòng sửa 3 (`4a3aa77..HEAD`)
- `server/`: không đổi dòng nào.
- `client/src`: đúng MỘT dòng, `pages/Orders.jsx:573`. Emoji được thay bằng icon `<Gift>`. `{phiGiao.ct.ten}` vẫn là nút chữ JSX (React tự thoát ký tự), không mở XSS.
- 10 file đổi. Ngoài `Orders.jsx` chỉ có: dist (`index.html` đổi tên bundle, và 1 file bundle JS) · 4 file bài thử / kịch bản trong `cong_cu/` · 3 file hồ sơ `viec/CT-1c/`.

2. Đọc lại độc lập phần rủi ro của cả nhánh
- **Bản chụp `ct_chup` / `mon_khong`:** Máy chủ tự dựng từ cờ món trong DB (`orders.js:594-595`, `717-726`) và ghi cột riêng (`giuCho.js:150-154`). Danh sách trắng `TRUONG_DON` (`giuCho.js:34-36`) không nhận hai khoá này. `POST /orders` gọi `taoDon` không kèm `phien` (`orders.js:1743`), nên thân yêu cầu không chèn được. Lúc chốt dùng `than` đã lưu, và id bản chụp phải trùng (`chuongTrinh.js:75`), nên không ghép được bản chụp với giỏ khác.
- **`chuong_trinh_id`, `da_xem_giay_to`:** Id kiểm số nguyên dương, truy vấn có tham số (`chuongTrinh.js:28-32`). Mức miễn, %, giá đều từ DB. Đơn App bị chặn (`:74`). `da_xem_giay_to` phải `=== true` (`:78`), là lời xác nhận của nhân viên đã đăng nhập và lưu kèm tên (`orders.js:1437-1440`). Lượt được kiểm lại ngay trong câu ghi.
- **Voucher màn khách** (`manKhach.js:403-466`): Luật mới chỉ thu hẹp danh sách. Chương trình lạ / tắt → danh sách rỗng. Khách chỉ lật được voucher có trong danh sách; quầy lấy từ khoá màn (`man-khach.js:70`). `trangThai` (`:271-295`) không lộ mã, SĐT hay `luatVc`. Máy chủ vẫn chặn riêng mã % và mã theo món (`orders.js:958-963`).
- **Hoá đơn quầy / App:** Trường mới ở `hoaDon.js:202`, `220-222` nằm sau `authenticate` (`:246`). App chỉ nhận dòng đã dẹt qua `detTo` (`dongHoaDon.js:68-91`, `111`) với `ctGon`. `da_xem`, `giay_to`, `thanh_tien_ct` không ra App thành trường.
- **SQL nhãn** (`donQuay.js:87-99`): `bi` là bí danh viết cứng ở chỗ gọi (`'o'`), không nối dữ liệu người dùng.
- **HTML thô:** quét dòng thêm trong `client/src`: không có `innerHTML`, `dangerouslySetInnerHTML`, `document.write`, `eval`, `fetch`, `localStorage`. Chữ mới ở `InvoicePreview.jsx:716-721` là nút chữ JSX.

Chưa đọc / chưa kiểm
- Bundle dist đã nén: không đọc nội dung, chưa so băm với `src`.
- `BanHangMoi.jsx`, `NutChuongTrinh.jsx`, `BanHang/chuongTrinh.js`: chỉ quét mẫu nguy hiểm, không đọc từng dòng.
- `tinhChuongTrinh` (`uuDai.js`), `dongTopping`: nhánh không sửa, không đọc lại thân hàm.
- Nội dung bài thử và hồ sơ: chỉ xem danh sách file.

Sau lần này chỉ đổi thêm một dòng bài thử (`cong_cu/thu_QUET2b.js`), không đổi code chạy thật.

SOÁT BẢO MẬT: ĐẠT

## Bước 8 — soát độc lập lần 4 (HEAD c7b7642a) — chép nguyên báo cáo

**KHÔNG ĐẠT: chỉ còn 1 lỗi NHẸ trong bài thử và 1 chỗ thiếu trong hồ sơ. Code chạy thật không thấy lỗi.** Không có lỗi tiền, điểm, ví, bảo mật, chặn nhầm hay ngoài Phạm vi. Soát trên HEAD c7b7642a, `git status` rỗng.

**LỖI TÌM ĐƯỢC**

1. **NHẸ, K2/K4: còn 2 bài cũ bị nhánh này làm đỏ thêm.** Cùng dạng lỗi 3 của lần 3. Cả hai KHÔNG đăng ký trong `kiem_tra_truoc_khi_giao.js` nên `--day-du` không báo.
   - `cong_cu/thu_QUET2b.js:153`, ca N3: dò nguyên văn `manKhach.chotVoucher(vcChon)`. Code nay là `vcGui` (`BanHangMoi.jsx:462`). Gốc 41/0, HEAD 40 đạt · 1 hỏng.
   - `cong_cu/thu_GIAMDOT1.js:585`, ca E4c: dò `const moi = dongGioMoi(s,`. Code nay là `gopVaoGio(g, dongGioMoi(s, …), ct)` (`BanHangMoi.jsx:376`). Gốc 76/15, HEAD 75/16. 15 ca đỏ kia có sẵn, chỉ E4c là mới.
   - Đọc code: hành vi vẫn đúng (chốt đúng danh sách voucher sẽ gửi; dòng giỏ vẫn dựng bằng `dongGioMoi`).
   - Cách sửa: đổi mẫu dò theo chữ mới, giữ nguyên cả câu, ghi `SỐ CA` + bằng chứng đỏ (LUAT §6.8). Hai file nằm trong Phạm vi `cong_cu/thu_*.js`.

2. **NHẸ, hồ sơ: `trang_thai.md:173` kể thiếu đột biến cũ bị hỏng neo.** Mới ghi 2 cái của CT-1b. Đọc mẫu neo thấy thêm 3 cái không còn khớp code (không chạy các bộ đó):
   - `viec/QUET-2/dot_bien.py:70` `BV-Q2-GD-CHOT`
   - `viec/MANKHACH-2b/dot_bien.py:36, 69` `VS-THAN-KHAC-PHIEN`
   - `viec/GIAM-DOT-1/dot_bien.py:127` `BV-GIO-GOI`
   - Chỉ cần thêm một dòng Phát hiện.

**A. Lỗi lần 3: ĐÃ HẾT**
- **`Orders.jsx:573`:** `Gift` đã nạp ở dòng 20, trùng biểu tượng nút chương trình (`AnhMon.jsx:56`). Vẫn so id. Đơn thường không vẽ gì thêm. GIAODIEN4b 61/0, GIAODIEN5 81/0.
- **C5c, S2, S7, E4:** so từng câu cũ / mới, KHÔNG nới. C5c vẫn so BẰNG (3 → 4) và thêm vế đòi nhãn chương trình. S2, S7, E4 vẫn dò trọn câu, chỉ thay `vcGui, ct`.
- Tự chạy ba bài này (giống hệt nhau ở hai cây): HEAD 47/0, 89/0, 82/0. Gốc 46/1, 87/2, 81/1, khớp `bang_chung_do.txt`.
- **Kịch bản 20, bước combo / tab:** đọc code, đúng. Mẫu `^…$` không dính nút chương trình; đòi đủ 4 tab trước, rồi 0 tab sau khi bật. Log `dotbien3.txt` của phiên chính ghi 3 đột biến tab mới BẮT, đối chứng xanh. Mình không tự chạy.

**B. Đường song song**
- Mình grep `vcChon`, `vcGui` và chữ ký ba hàm trong `cong_cu`, rồi chạy trên HEAD mọi bài chưa đăng ký có nhắc tới file bị đổi.
- Ngoài lỗi 1, các bài đỏ khác (COLY1, QUATANG1, GIAOMA1, VIECDUYET1, HOANTIEN2b, ANHAPP1, THONGBAOKM1) đỏ cùng số ca trên gốc, tức có sẵn.
- Không thấy bài nào XANH OAN vì chữ cũ.

**C. dist, Phạm vi, code chết**
- Bản dist có đúng đoạn icon mới, không còn chuỗi emoji cũ. Commit cuối của `src` và `dist` cùng là 7ecabf16. So băm: chờ phiên chính.
- Mọi file đổi đều nằm trong Phạm vi. Bộ kiểm chỉ thêm 2 dòng đăng ký.
- Không thấy code chết trong phần đổi từ lần 3.

**D. Hồ sơ**
- 93 tên đột biến trong `dot_bien.py` và trong bảng `trang_thai.md` trùng khít. 71 + 12 + 7 + 3 = 93.
- `SỐ CA` của CT1c 66, DONHOP1 47, UUDAI1 89, MANKHACH2b 82 đúng với số mình chạy. HD1, CT1b, KHOPTIEN2 không chạy lại.
- Ngoài lỗi 2, không thấy câu sai.

**NGHI NGỜ / GỢI Ý** (không tính lỗi)
- Danh sách đơn vẫn hiện 🎓 (`donQuay.js:22`), còn chi tiết đơn dùng icon. `DAC_TA.md:233` có ghi 🎓 nên không sai bản vẽ, chỉ hơi lệch nhau.
- 40 bài `thu_*` chưa đăng ký bộ kiểm, nhiều bài đang đỏ sẵn. Nên ghi Phát hiện để chủ quán quyết.

**NGHIỆM THU: 6/7** · mục thiếu: mục 7 (`--day-du`, `cong.js chay`) chờ phiên chính. Mục 2–6 dựa vào bằng chứng lần 1–3, lần này không chạy lại.

**CHƯA SOÁT ĐƯỢC**
- Kịch bản 20 sau vòng sửa 3 (kể cả khổ 390), đột biến, khớp tiền, bản mẫu: tránh làm nhiễu phiên chính.
- Dựng lại dist. In giấy thật, điện thoại thật.

**BÀI HỌC**
- K4: đổi tên biến thì grep tên cũ trong TẤT CẢ `cong_cu/thu_*.js` và `viec/*/dot_bien.py`, rồi chạy cả bài chưa đăng ký. `--day-du` xanh không có nghĩa là mọi bài xanh.

### Vòng sửa 4 (LUAT §6.5 — chỉ còn lỗi nhẹ, không gọi agent soát nữa)

1. `thu_QUET2b` N3: đổi `vcChon` → `vcGui` trong mẫu dò, vẫn nguyên cả câu. Vá 41/0, gốc 40 đạt · 1 hỏng (`bang_chung_do.txt`).
   `thu_GIAMDOT1` E4c: KHÔNG sửa. Bài này đã đỏ 15 ca từ trước (đơn thử trả thiếu tiền theo luật làm tròn mới); sửa một mẫu dò thì cổng A11 bắt cả bài phải xanh → thành việc sửa 15 ca của việc khác. Ghi Phát hiện.
2. Thêm dòng Phát hiện về neo đột biến cũ và các bài chưa đăng ký.

SOÁT LẦN CUỐI: chat soát thay

## Kiểm cuối (đứng ở cây đã commit)

- `npm test -- --day-du`: PASS 278 · FAIL 0 · CẢNH BÁO 3 (có sẵn: GET có lệnh ghi ở packages.js, 8 chú thích trỏ số dòng, `thu_gia_lap.js` 102 giây gần hạn 120 giây). "dist đã commit KHỚP với src hiện tại".
- `bash ban_mau_pos/chay_thu.sh`: 554 đạt · 0 hỏng.
- `node cong_cu/khop/chay.js --chi CT`: 22 đơn · 5194 phép · 0 chỗ hỏng.
- `node cong_cu/ban_sao/chay.js --chi 20_chuong_trinh --day-du`: 2 tình huống (1024 + 390) · 0 đỏ · ĐẠT.
- `node tu_chay/cong.js chay . 4da9bb3^ HEAD viec/CT-1c` tại 1271cc85, cây sạch:

✓ CỔNG CHẠY ĐẠT

(Cảnh báo A16: thu_CT1c trên gốc in 45 ca ≠ 66 — bài dừng sớm trên gốc vì màn chưa có hàm của giỏ hai phần, đã ghi ở `bang_chung_do.txt`.)

## Báo cáo

VIỆC:        CT-1c — Nút chương trình đặc biệt ở màn Bán hàng, giỏ hai phần, bill chương trình

ĐÃ SỬA:
- `ban_mau_pos/` (bản mẫu, `DAC_TA.md`, 2 bài thử) — vẽ hành vi mới trước khi viết mã.
- `client/src/pages/BanHang/NutChuongTrinh.jsx`, `chuongTrinh.js` (mới), `BanHangMoi.jsx`, `tinh.js`, `banHang.css` — nút chương trình, câu hỏi giấy tờ, giỏ hai phần, món miễn / nhãn đỏ / "↑ Món …", gửi `chuong_trinh_id` + `da_xem_giay_to` ở mọi thân gửi; mã và voucher theo cài đặt chương trình. Mọi số tiền lấy từ máy chủ.
- `client/src/utils/hoaDon.js`, `components/InvoicePreview.jsx`, `InvoicePrint.jsx` — bill 8 dòng chữ Q12, hai phần, bill dự phòng đúng giá đã trả.
- `client/src/pages/Orders.jsx` — nhãn chương trình + giá đã trả ở chi tiết đơn.
- `server/routes/orders.js` — phiên thu lưu cả danh sách món tắt chương trình (`mon_khong` trong `ct_chup`), chốt theo bản chụp (mục 8).
- `server/utils/manKhach.js` — voucher trên màn khách theo luật chương trình (chỗ máy chủ thứ hai, cần cho mục 5). `server/routes/hoaDon.js`, `utils/{dongHoaDon,donQuay,chuongTrinh}.js` — dữ liệu và nhãn cho bill, màn Đơn, thẻ khách.
- `client/dist/` dựng lại.

BÀI THỬ:     8 bài đổi, chạy trên bản chưa vá → ĐỎ cả 8; sau khi vá → XANH cả 8 (`bang_chung_do.txt`): thu_CT1c 66 · thu_HD1 161 · thu_CT1b 132 · thu_KHOPTIEN2 109 · thu_DONHOP1 47 · thu_UUDAI1 89 · thu_MANKHACH2b 82 · thu_QUET2b 41. Đột biến 93, BẮT 93, đối chứng 4 bộ xanh. Kịch bản bấm thật `20_chuong_trinh`: 390 và 1024 đạt.

ĐÃ RÀ K4:
- Giá từng dòng: grep `tier_unit_price ??` / `gia_ct` trong `client/src`, `server` — mọi chỗ đọc giá dòng đều có `gia_ct` (phần combo của `InvoicePrint.jsx` không cần: combo không đi cùng chương trình).
- Thân gửi: 4 lệnh gửi + 2 khoá ở `BanHangMoi.jsx` đều mang chương trình. Bỏ chương trình: `batDauDonMoi`, `boKhach`, `hoanTat`, bấm lại nút.
- Bill: quầy, trạm in, xem trước, Cài đặt đi chung `dungHoaDon`; App truyền `ctGon` nên giữ hình cũ.
- KHÔNG đổi (có ca khoá): không chương trình → thân gửi y từng byte (C3), 42 tờ bill mẫu y gốc, không có hàng nút (A3); phiên tạo trước nâng cấp vẫn chốt được (D5); đơn thường, combo, sàn: khớp tiền lệch bằng đúng số trên gốc.

NGHIỆM THU (đếm đủ 7/7):
1. Đỏ → xanh, đột biến từng vế có đối chứng: 8 bài ở `bang_chung_do.txt`; 93 đột biến.
2. Số tính tay = máy chủ = giỏ = màn khách = bill = Đối soát: `node cong_cu/khop/chay.js --chi CT` — CT01–CT21, 22 đơn, 5194 phép, 0 hỏng; kịch bản 20 so số trên màn và màn khách.
3. Hoàn / đền / huỷ, trả lượt, hai hộ: CT15, CT16, thu_CT1b P10, thu_CT1c G7, kịch bản 20 bước "huỷ N1".
4. Phải KHÔNG đổi: C3, A3, E6, F2, F5, G1, D5 + 42 tờ bill so gốc.
5. Bấm thật 390 và 1024: `node cong_cu/ban_sao/chay.js --chi 20_chuong_trinh --day-du` — bật, chọn, đảo món, thu, in, bỏ.
6. Màu từ biến tông + ảnh: 14 ảnh ở `viec/CT-1c/anh/`, mục "Ảnh để chủ quán chốt".
7. `--day-du`, bản mẫu, cổng: mục "Kiểm cuối".

CHƯA KIỂM:
- In ra giấy thật (K80 và in nhiệt); bấm trên điện thoại / máy tính bảng thật của quán.
- Hai máy quầy cùng lấy lượt CUỐI của một chương trình trong cùng giây: phép chặn nằm trong giao dịch (đọc code), chưa chạy ca đua thật.
- Bill dự phòng chỉ thử bằng cách vẽ ra, chưa in thật.
- `thu_GIAMDOT1` (không nằm trong bộ kiểm, đỏ sẵn 15 ca) có thêm ca E4c đỏ vì dò chữ cũ — xem Phát hiện.
- 14 ảnh chụp trước vòng sửa 1, không chụp lại: các vòng sửa sau chỉ đổi cách gửi mã giảm và biểu tượng ở chi tiết đơn (không nằm trong ảnh).

GIT:         nhánh `viec/CT-1c`, commit cuối ghi ở dòng HEAD ĐÃ KIỂM; không PR, không gộp. DONVI-1c gộp TRƯỚC (cùng đụng `Orders.jsx`, `orders.js`).

BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 2 · BỎ 3 — chi tiết dưới đây

CHỦ QUÁN THỬ TAY (điện thoại, sau khi gộp):
1. Bán hàng → bấm "Học sinh giỏi" → "Đã xem" → chọn 2 ly: ly đầu 0đ, ly sau giảm theo %.
2. Bấm In → bill có "CHƯƠNG TRÌNH: …" và hai phần.
3. Cài đặt › In bill & tem › Hoá đơn → nhóm "Chương trình đặc biệt": sửa một dòng chữ, xem trước đổi theo.

## Bài học

**KHOÁ**
- Tên bước kịch bản nói gì thì thân bước bấm đúng điều đó; mỗi chỗ màn GỌI hàm có một đột biến "truyền rỗng" → đã làm trong việc này (`20_chuong_trinh.js`, 22 đột biến thêm ở 3 vòng sửa).
- Đề xuất (ngoài Phạm vi): bộ kiểm báo các bài `cong_cu/thu_*.js` CHƯA đăng ký (khoảng 40 bài, nhiều bài đỏ sẵn) — đếm và khoá số lượng không được tăng. Ca đỏ: thêm một bài mà quên đăng ký. File `kiem_tra_truoc_khi_giao.js`.

**NGUYÊN TẮC** (đề xuất cho `KHUON_LOI.md`)
- K6 · Chạy trọn `--day-du` TRƯỚC khi gọi soát. Đã gây: CT-1c để "chờ phiên chính" qua hai lần soát, che 5 bài cũ đỏ từ vòng đầu.
- K4 · Đổi tên biến / thêm tham số ở màn có bài dò chữ → grep tên cũ trong TẤT CẢ `cong_cu/thu_*.js` và `viec/*/dot_bien.py`, chạy cả bài chưa đăng ký. Đã gây: `vcChon` → `vcGui` làm đỏ 3 bài, hỏng neo đột biến của việc cũ.

**BỎ**
- Kịch bản quên bấm "Đã xem", gõ sai câu lý do: lỗi gõ một lần, bài tự đỏ ngay.
- Kho tải cạn làm 3 bài đo `git log` đỏ: đã có lệnh tải đủ lịch sử, ghi ở Vòng sửa 3.
- Người gác chặn các lệnh gộp: nối lệnh chạy script, `$(( ))`, `cd` giữa lệnh — viết tách là qua.

## Chat POS bàn 54 soát thay + ghép (27.12.2026)
- Đọc trọn phần đổi ở `server/`, `utils/hoaDon.js`, `BanHang/`: máy chủ tự tính, màn chỉ gửi mã chương trình + đã xem giấy tờ; bill App giữ một dòng (ctGon); không thấy lỗi. Cộng tay giỏ và hai bill trong ảnh: khớp.
- Thứ tự gộp đổi: CT-1c TRƯỚC DONVI-1c (DONVI-1c còn chờ chủ quán duyệt ảnh).
- Ghép main 61fa8a9d (KH-THEM-TT-2, DT-DINH-3): chỉ vướng `client/dist` → dựng lại. `thu_DONHOP1.js` lấy thêm bản sửa của DONVI-1c (chờ hoá đơn về rồi mới đọc): trước đó D5 đỏ oan ở máy chat, sau đó 10/10 xanh khi máy bận.
- Trên bản ghép: `--day-du` 279 · 0; khớp tiền chương trình 22 đơn · 5194 phép · 0 hỏng; CT1c 66, CT1b 132, HD1 161, COMBO1c 156, HOPDONG_KH 247, DTDINH1 32, 0 hỏng.

HEAD ĐÃ KIỂM: 46fb4961
