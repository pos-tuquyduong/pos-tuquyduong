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

## Chỗ vá → đột biến (`python3 viec/COMBO-1b/dot_bien.py`; đối chứng xanh; 59 / 59 BẮT)
| Chỗ vá | Đột biến |
|---|---|
| D1 bản chụp giá lẻ | BV-D1-CHUP · BV-D1-DOC · VS-D1-PHIEN-CU · VS-D1-LE-SAI-O |
| D2 báo giá mềm | BV-D2-MA · VS-D2-MOI-GIO · BV-D2-LOI-VC · VS-D2-CHI-FLASH |
| Giỏ: thân gửi, gộp, sửa, vị trí dòng, tồn, khoá hỏi giá, câu nền xanh | VS-THAN-GUI-GIA · VS-GOP-BO-TOPPING · VS-GOP-BO-GHI-CHU · VS-SUA-CONG-DON · BV-VI-TRI · BV-SO-DONG · BV-TON-TRONG-COMBO · BV-KHOA-TINH · VS-KHOA-CU · VS-CAU-HANG-LUON · VS-CAU-TOPPING-TRUOC |
| Tự gỡ voucher | VS-GO-MOI-LY-DO · VS-BAO-THIEU-LY-DO · VS-MAN-KHACH-BAO-OAN |
| Bill, bill dự phòng, khoá `combo` của đơn | BV-BILL-GOM · VS-BILL-MAC-DINH-GOM · VS-BILL-CONG-TOPPING · BV-BILL-KHONG-DIEM · BV-BILL-CHENH · BV-BILL-VE-CON · BV-DU-PHONG · BV-DON-COMBO · VS-DON-THUONG-CO-KHOA |
| Tem, phiếu pha chế, trạm in | BV-TEM-TEN · BV-TEM-GHI-CHU · BV-PHA-CHE-TEN · BV-TEM-VE · BV-TRAM-IN |
| Màn khách, Lịch sử đơn | BV-MAN-KHACH · VS-MAN-KHACH-TIEN-CON · BV-MAN-THU-CON · VS-MON-TOM-MAT-TEN · BV-SO-MON |
| Làm lại, đền, báo cáo | BV-LAM-LAI-NHAN · BV-DEN-LOC · VS-DEN-CHAN-OAN · VS-BAO-CAO-TOPPING |
| Form Cài đặt | VS-FORM-PT-TREN-GIA · VS-FORM-THIEU-MON · VS-FORM-GUI-CACH · BV-FORM-LOI-O · VS-FORM-THEM-TRUNG |
| Chỗ nối trên màn (kịch bản 19 bấm thật) | BV-MAN-BAO-GO · BV-MAN-GO-MA · BV-MAN-SUA-DONG · BV-MAN-HET-HANG · VS-MAN-NHOM-LUON · VS-MAN-MUA-KEM · BV-MAN-HANG · BV-MAN-LUU-COMBO · BV-MAN-LAM-LAI |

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
- `reports.js` `item_count` đếm cả topping (cũ). `het_hang` của combo chỉ báo món NGỪNG BÁN, chưa xét tồn kho (1a). Đối soát chưa có quy tắc riêng cho combo (1a — tiền combo vẫn nằm trong đối soát đơn thường).
- Trọng tài `cong_cu/khop` chưa biết combo. Kho mẫu có hai hạng cùng tên "Vàng" nên form ô % hiện hai lần — dữ liệu mẫu, không phải lỗi màn.
- `CLAUDE.md` ghi bản mẫu 186 phép; nay 502.
