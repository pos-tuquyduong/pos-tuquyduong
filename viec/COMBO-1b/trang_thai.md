# COMBO-1b — trạng thái

## Bản chụp lúc mở phiên
```
5acd4b6 PHIEU: COMBO-1b — quầy bán combo (chat bàn 53)
7a2ecb6 Merge pull request #277 from pos-tuquyduong/viec/OTP-QUAY-2
cfbebc4 OTP-QUAY-2: trang_thai — HEAD DA KIEM f4e7c1b9
```
HEAD = `5acd4b6` · FETCH_HEAD = `5acd4b6` (bằng nhau, cây sạch, không kéo).

## Nhật ký
- Người gác chặn `[B-CD-VITRI]` (lệnh `cd … ;`) → bỏ `cd`.
- Người gác chặn `[CC-LA]` công cụ bộ nhớ của phiên → làm việc không dùng bộ nhớ.
- Người gác chặn `sed -i`, heredoc `python3 - <<`, lệnh có `;` sau script, `node --require … <file>` → dùng Edit / script nháp / `require` khoá mạng ngay trong script chụp ảnh.

## Ảnh hưởng (LUAT §9.1)
- **ĐỔI:** máy chủ `combo.js` (D1), `orders.js` (D1, D2, khoá `combo` ở GET chi tiết, đếm món), `donQuay.js`, `hangDoiIn.js`, `manKhach.js`, `reports.js`, `lamLai.js`, `hoaDon.js`; màn Cài đặt › Chương trình,
  Bán hàng, bill, tem, phiếu pha chế, màn khách, Đơn, Làm lại, đền, Báo cáo; bản mẫu 460 → 502 phép.
- **GIỮ NGUYÊN (có ca khoá):** `/api/kh` và hợp đồng — `dungHoaDon` mặc định KHÔNG gom (B4b, B4c); bill / tem / màn khách / Lịch sử đơn của đơn không combo (B1d, B4a, T2, T4, M4); Làm lại đơn thường (L2, L5);
  phiên QR tạo trước khi nâng cấp không có `le` (D1c); giỏ KHÔNG combo + mã % trong Giờ vàng vẫn bị từ chối như cũ (D2b, D2c); khoá hỏi giá của giỏ thường (G5c); luật chia tiền + luật voucher của 1a (79 ca bài 1a).
- **Không đụng:** `settings.js`, `giuCho.js` (CONG-HO-1), màu quầy + dòng hộ (DONVI-1b), đường đơn sàn (COMBO-1d), `app_kh/`. Không đổi DB.

## Chỗ vá → đột biến (`python3 viec/COMBO-1b/dot_bien.py`; đối chứng xanh; 78 / 78 BẮT)
| Chỗ vá | Đột biến |
|---|---|
| D1 bản chụp giá lẻ | BV-D1-CHUP · BV-D1-DOC · VS-D1-PHIEN-CU · VS-D1-LE-SAI-O |
| D2 báo giá mềm | BV-D2-MA · VS-D2-MOI-GIO · BV-D2-LOI-VC · VS-D2-CHI-FLASH |
| Giỏ: thân gửi, gộp, sửa, vị trí dòng, tồn, khoá hỏi giá, câu nền xanh | VS-THAN-GUI-GIA · VS-GOP-BO-TOPPING · VS-GOP-BO-GHI-CHU · VS-SUA-CONG-DON · BV-VI-TRI · BV-SO-DONG · BV-TON-TRONG-COMBO · BV-KHOA-TINH · VS-KHOA-CU · VS-CAU-HANG-LUON · VS-CAU-TOPPING-TRUOC · BV-KHUNG-CONG-THUC · VS-MUA-KEM-CHI-XET-TON · BV-THIEU-CONG-THUC · VS-THIEU-SAT-NGUONG |
| Tự gỡ voucher | VS-GO-MOI-LY-DO · VS-BAO-THIEU-LY-DO · VS-MAN-KHACH-BAO-OAN · BV-VI-COMBO · VS-VI-COMBO-MOI-LY-DO · BV-NOI-VI-COMBO |
| Bill, bill dự phòng, khoá `combo` của đơn | BV-BILL-GOM · VS-BILL-MAC-DINH-GOM · VS-BILL-CONG-TOPPING · BV-BILL-KHONG-DIEM · BV-BILL-CHENH · BV-BILL-VE-CON · BV-DU-PHONG · BV-DON-COMBO · VS-DON-THUONG-CO-KHOA |
| Tem, phiếu pha chế, trạm in | BV-TEM-TEN · BV-TEM-GHI-CHU · BV-PHA-CHE-TEN · BV-TEM-VE · BV-TRAM-IN |
| Màn khách, Lịch sử đơn | BV-MAN-KHACH · VS-MAN-KHACH-TIEN-CON · BV-MAN-THU-CON · VS-MON-TOM-MAT-TEN · BV-SO-MON · BV-VOUCHER-CON · BV-CHI-TIET-DON |
| Làm lại, đền, báo cáo | BV-LAM-LAI-NHAN · BV-DEN-LOC · VS-DEN-CHAN-OAN · VS-BAO-CAO-TOPPING · BV-LAM-LAI-GHI-CHU · BV-DEN-CAU-DANG-GIAO · BV-DEN-CAU-DANG-GOI-XE · VS-DEN-CAU-GIAO-LOI · BV-DEN-CAU-HUY · BV-SU-CO-TAI-LAI |
| Form Cài đặt | VS-FORM-PT-TREN-GIA · VS-FORM-THIEU-MON · VS-FORM-GUI-CACH · BV-FORM-LOI-O · VS-FORM-THEM-TRUNG · BV-FORM-GIAM-AM · BV-FORM-GIAM-QUA |
| Chỗ nối trên màn (kịch bản 19 bấm thật) | BV-MAN-BAO-GO · BV-MAN-GO-MA · BV-MAN-SUA-DONG · BV-MAN-HET-HANG · VS-MAN-NHOM-LUON · VS-MAN-MUA-KEM · BV-MAN-HANG · BV-MAN-LUU-COMBO · BV-MAN-LAM-LAI · BV-MAN-BAO-CAO · BV-MAN-DOI-CACH |

## Ảnh để chủ quán chốt
Màn THẬT (bản sao toàn hệ, `node viec/COMBO-1b/chup_anh.js`), mỗi ảnh hai cỡ `_390` (điện thoại) và `_1024` (máy tính bảng), ở `viec/COMBO-1b/anh/`:
1. `1_danh_sach` — Cài đặt › Chương trình: danh sách chung, nhãn kiểu / kênh / thời hạn.
2. `2_form_combo` — form Combo: ô món, món được đổi + tiền chênh, cách giảm, mua kèm.
3. `3_nhom_combo` — Bán hàng: nhóm Combo.
4. `4_khung_chon` — khung chọn từng ô, topping, dòng nền xanh, mua kèm (chụp ở khung cao hơn thường để thấy hết; trên máy thật thì cuộn).
5. `5_gio` — giỏ: combo một dòng.
6. `6_bao_go_voucher` — báo tự gỡ mã giảm %.
7. `7_bill` — bill khách. 8. `8_tem` — tem ly.

## Phát hiện (ngoài Phạm vi — không sửa)
- `server/routes/damages.js`: máy chủ vẫn NHẬN lệnh đền một món trong combo nếu ai gọi thẳng cửa; màn quầy đã không mời. Đề xuất: chặn ở máy chủ trong việc sau.
- Nơi còn ghi từng món thay vì tên combo: thẻ khách › lịch sử (`customers-v2.js` `mon_tom_tat`), bill chờ thu (`don-mo-rong.js`), đơn giao (`giaoHang.js`), đơn App (`donApp.js`), chị Mai (`chimai/duLieu.js`).
- Món khách ĐÃ CHỌN bị ngừng bán / xoá giá trong lúc QR đang chờ vẫn chặn chốt đơn khách đã trả (`COMBO_MON_NGUNG` / "chưa có giá bán") — luật cũ của mọi món, không riêng combo. D1 chỉ gỡ phần đổi giá và món mặc định mất giá.
- `reports.js` `item_count` đếm cả topping (cũ). `het_hang` của combo chỉ báo món NGỪNG BÁN, chưa xét tồn kho (1a). Đối soát đã có khối thông tin combo từ 1a (`doiSoat.js`), chưa có luật báo LỆCH riêng cho combo; việc này không thêm loại tiền mới.
- Đơn giao CHỈ có combo, trả bằng ví, tài xế đã lấy hàng: quầy không đền riêng món (luật C5), Hoàn tiền không áp cho tiền ví, Huỷ đơn bị chặn → chỉ còn Làm lại; màn bảo "báo chủ quán". Muốn trả ví cho ca này cần chủ quán quyết thêm luật.
- Thẻ giao đúng lúc `dang_goi` (đang gửi lệnh gọi xe, thoáng qua): hộp Huỷ đơn bảo huỷ chuyến trước nhưng `huyChuyenGiao` chỉ nhận `tim_xe` / `doi_tai_xe` — luật cũ HUY-LIEN-2.
- `/chuong-trinh/dang-chay` tra tên từng món bằng truy vấn riêng, quầy nay gọi theo nhịp làm mới — nhiều combo thì nên gom một truy vấn.
- Trọng tài `cong_cu/khop` chưa biết combo. Kho mẫu có hai hạng cùng tên "Vàng" nên form ô % hiện hai lần — dữ liệu mẫu, không phải lỗi màn.
- `CLAUDE.md` ghi bản mẫu 186 phép; nay 502.

## Soát độc lập
### Lần 1 (HEAD 8b85903b) — KHÔNG ĐẠT · đường tiền không lỗi · 23 / 24 mục nghiệm thu
Báo cáo của người soát (rút gọn, giữ đủ 7 lỗi) → việc đã làm ở vòng sửa 1:
1. `inPhieu.js` / `hangDoiIn.js`: làm lại món KHÔNG đứng đầu combo → tem, phiếu pha chế mất ghi chú combo (K4, K3 — L1b chỉ thử món đầu) → `duLieuLamLai` gắn ghi chú combo; ca L1c, BV-LAM-LAI-GHI-CHU.
2. `Orders.jsx`: đơn giao chỉ có combo, tài xế đã lấy hàng → "Xử lý sự cố" lại chỉ về "Huỷ đơn" (K5) → câu báo chỉ sang Hoàn tiền / Làm lại; ca L4.
3. `combo.js` đường màn khách: voucher bị bỏ vì lý do khác vẫn báo "chưa bị tính là đã dùng" (K4) → máy chủ trả `vi_combo`; ca V4b, V4c, BV-VI-COMBO, VS-VI-COMBO-MOI-LY-DO.
4. `KhungCombo.jsx`: món chưa có công thức không khoá (K4) → khoá + "Chưa bán được"; ca G7a–c, BV-KHUNG-CONG-THUC, BV-THIEU-CONG-THUC.
5. Nút Mua kèm: lời lỗi nằm dưới lớp phủ → khoá nút bằng đúng phép `kiemTraThem`; ca G7a, VS-MUA-KEM-CHI-XET-TON.
6. Form nhận giảm số âm; đổi cách giảm giữ số cũ → chặn, xoá số khi đổi cách; ca F2b, BV-FORM-GIAM-AM.
7. Thiếu ca cho bảng chi tiết đơn, dòng báo cáo, màn khách lúc chưa thu → L6, L6b, M2b, một bước ở kịch bản 19 + 3 đột biến.
Người soát thêm: "thông báo sau thu" vẽ bằng đúng tờ bill (`HoaDonTo`) nên theo ca B1; quầy chưa có chỗ mở đơn chương trình theo người nên B7 chỉ thử được ở máy chủ.

Cùng lúc `--day-du` lần 1 đỏ 6 mục: báo cáo có trường mới `so_ly_combo` mà bộ khớp tiền chưa khai → khai ở `cong_cu/khop/bang_noi.js` (loại "đếm", không so tiền). Phép kiểm đúng, không nới.

### Lần 2 (HEAD d7ab95bc) — KHÔNG ĐẠT · 3 lỗi NHẸ, không tiền / điểm / ví / bảo mật · 25 / 25 mục nghiệm thu
1. `Orders.jsx`: câu báo đơn chỉ có combo bảo "bấm Hoàn tiền" cả khi nút đó không hiện (đang giao; trả bằng tài khoản) — K5, K3.
2. `BanHangMoi.jsx`: chỗ truyền `vi_combo` không ca nào khoá — K3 → ca V4d, BV-NOI-VI-COMBO.
3. `FormCombo.jsx`: xoá số khi đổi cách giảm không có ca — K3 → bước ở kịch bản 19, BV-MAN-DOI-CACH.
Kèm: form giảm quá giá gốc hiện giá âm ở dòng xem trước → `giaCombo` trả trống; F2b, BV-FORM-GIAM-QUA.
### Lần 3 (sau vòng sửa 2) — KHÔNG ĐẠT · 1 lỗi NHẸ · 25 / 26 mục (thiếu: `--day-du`, `cong.js chay` — phiên chính chạy)
Câu báo ở mục 1 còn sai ở `dang_goi` / `tim_xe` / `doi_tai_xe` (nút đúng là Huỷ đơn) và `giao_loi` / `da_dong` (hoàn được ngay, không phải đợi) → vòng sửa 3 rẽ theo đúng điều kiện hiện nút; L4b quét ĐỦ 10 trạng thái, so với trần thật của `/hoan/don/:id`; 4 đột biến.
### Lần 4 (HEAD 510f3c21) — KHÔNG ĐẠT · 1 lỗi NHẸ, trong Phạm vi · 21 / 21 mục hành vi có trong code
`moSuCoTuHuy`: từ chi tiết đơn đang mở, tài xế vừa lấy hàng → câu báo dùng bản đơn CŨ, bảo bấm lại Huỷ đơn vừa bị từ chối (K4). Quét lại D1, D2, tiền từ màn hình, đơn không combo, màn khách, trạm in: không thấy lỗi.
**Vòng sửa 4** (LUAT §6.5 — chỉ đúng lỗi này): luôn tải lại đơn; ca L4c, BV-SU-CO-TAI-LAI; `thu_HUYLIEN2` 156 / 156 vẫn xanh.
SOÁT LẦN CUỐI: chat soát thay
