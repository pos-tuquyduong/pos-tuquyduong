# COMBO-1c — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh `viec/COMBO-1c`, cây sạch. HEAD = `ee35a16`, FETCH_HEAD = `ee35a16` (bằng nhau, không phải kéo).
- `git log --oneline -3`:
```
ee35a16 Merge branch 'viec/COMBO-1b' into viec/COMBO-1c
26189f2 Merge remote-tracking branch 'origin/main' into viec/COMBO-1b
4d8c9e7 Merge pull request #280 from pos-tuquyduong/viec/LICH-HO-2
```
- Commit phiếu: `225ad13 PHIEU: COMBO-1c`.

## Nhật ký
- Bước 1–3 xong; agent phụ soát kế hoạch → 9 điểm bổ sung (ke_hoach.md mục 7).
- Đo code CHƯA sửa: `node cong_cu/khop/chay.js` 45 đơn · 15962 phép · 228 chỗ hỏng (có TRƯỚC việc này — ke_hoach.md mục 1); `thu_KHOPTIEN1` 106 đạt · 0 hỏng.
- Người gác chặn: `[GIT-LENH]` ls-remote và `[GIT-KEO]` fetch nhánh khác → không đọc được nhánh song song KHACH-TQ-1 / DONVI-1b (ghi Phát hiện); `[CC-LA]` công cụ bộ nhớ → làm không cần.
- Bước 4–5: bài thử đỏ trên gốc (`bang_chung_do.txt`), code xanh; phá thử 48/48 BẮT.
- Người gác chặn thêm (đều làm theo hướng dẫn, không lách): `[B-MANOI]` lệnh heredoc nhắc tên file được bảo vệ · `[B-PHANTICH]` lệnh chạy script phải đứng một mình ·
  `[SED-I]` sed -i · `[B-BIMAT-CHU]` chạy bài thử chưa commit có cụm bí mật · `[B-CHUONGTRINH]` nproc / sh -c / xargs / env · `[B-CD-VITRI]` cd … ;
- Lộ thêm khi dựng danh sách trắng: câu trả lời chốt đơn ở quầy (`orders.js`) mang nguyên `combo_ct` (cấu hình combo: % hạng từng hạng, giá lẻ). Đã bỏ khỏi câu trả lời (ca B1a3).

## Phép tính đã so (C2) — số TÍNH TAY = trọng tài = máy chủ ở mọi nơi, 0 lệch
Mỗi dòng là một đơn cố định trong `cong_cu/khop/don_co_dinh.js`; cột "tay" viết sẵn trong file (`tay: [...]`), cột "máy chủ" là số ĐỌC LẠI từ đơn đã ghi (điểm: hoá đơn máy chủ). `chay.js` so thêm: giỏ, phiên thu, màn khách, đơn, từng
dòng hàng, hoá đơn, tờ in, sổ ví, sổ điểm, Báo cáo ngày + sản phẩm, thực thu (Đối soát), báo giá / đặt / danh sách / chi tiết đơn App. Lệnh: `node cong_cu/khop/chay.js --chi CB` → 21 đơn · 10265 phép · 0 hỏng.
Combo mẫu: K1 59.000 = 33.310 + 25.690 · K2 59.000 (35.000 / 25.000 / 10.000) = 29.501 + 21.071 + 8.428 · K3 61.000 = 34.440 + 26.560 · K4 75.001 (hai ô bằng giá) = 37.501 + 37.500.

| Đơn | Nơi đặt | Tình huống | Tạm tính: tay | máy chủ | Tổng: tay | máy chủ | Điểm: tay | máy chủ | |
|---|---|---|---|---|---|---|---|---|---|
| CB01 | quầy | combo trơn, mọi ô mặc định, khách không hạng | 59.000 | 59.000 | 59.000 | 59.000 | 5 | 5 | khớp |
| CB01 | App | combo trơn, mọi ô mặc định, khách không hạng | 59.000 | 59.000 | 59.000 | 59.000 | 5 | 5 | khớp |
| CB02 | quầy | combo số lượng 3, vãng lai ở quầy | 177.000 | 177.000 | 177.000 | 177.000 | 17 | 0 ghi ngay · hứa 51 ở mã bill (17 × hệ số 3 đơn đầu) | khớp |
| CB03 | quầy | món đổi có chênh (cỡ L, bánh khác) + topping trong combo × 2, hạng Vàng 5 % riêng | 181.500 | 181.500 | 172.024 | 172.024 | 17 | 17 | khớp |
| CB03 | App | món đổi có chênh (cỡ L, bánh khác) + topping trong combo × 2, hạng Vàng 5 % riêng | 181.500 | 181.500 | 172.024 | 172.024 | 17 | 17 | khớp |
| CB04 | quầy | hai combo khác nhau + món lẻ có topping, hạng Kim Cương | 267.500 | 267.500 | 249.204 | 249.204 | 24 | 24 | khớp |
| CB04 | App | hai combo khác nhau + món lẻ có topping, hạng Kim Cương | 267.500 | 267.500 | 249.204 | 249.204 | 24 | 24 | khớp |
| CB05 | quầy | hai dòng CÙNG combo khác lựa chọn | 220.500 | 220.500 | 209.473 | 209.473 | 20 | 20 | khớp |
| CB05 | App | hai dòng CÙNG combo khác lựa chọn | 220.500 | 220.500 | 209.473 | 209.473 | 20 | 20 | khớp |
| CB06 | quầy | % riêng của combo (Kim Cương 8 %) cạnh món lẻ 15 %, làm tròn từng ly | 291.750 | 291.750 | 260.376 | 260.376 | 26 | 26 | khớp |
| CB06 | App | % riêng của combo (Kim Cương 8 %) cạnh món lẻ 15 %, làm tròn từng ly | 291.750 | 291.750 | 260.376 | 260.376 | 26 | 26 | khớp |
| CB07 | quầy | combo TẮT cộng hạng: khách Vàng trả đủ giá combo, topping bên trong vẫn 7 % | 93.500 | 93.500 | 91.085 | 91.085 | 9 | 9 | khớp |
| CB07 | App | combo TẮT cộng hạng: khách Vàng trả đủ giá combo, topping bên trong vẫn 7 % | 93.500 | 93.500 | 91.085 | 91.085 | 9 | 9 | khớp |
| CB08 | quầy | combo tắt điểm lẫn món lẻ có điểm (A × 2) | 151.500 | 151.500 | 151.500 | 151.500 | 16 | 16 | khớp |
| CB08 | App | combo tắt điểm lẫn món lẻ có điểm (A × 2) | 151.500 | 151.500 | 151.500 | 151.500 | 16 | 16 | khớp |
| CB09 | quầy | voucher tiền 10.000đ trên combo + món lẻ | 88.500 | 88.500 | 73.484 | 73.484 | 7 | 7 | khớp |
| CB09 | App | voucher tiền 10.000đ trên combo + món lẻ | 88.500 | 88.500 | 73.484 | 73.484 | 7 | 7 | khớp |
| CB10 | App | mã 10 % với combo: quầy CHẶN, App tự gỡ mã và tính đúng tổng | 97.250 | 97.250 | 97.250 | 97.250 | 9 | 9 | khớp |
| CB11 | quầy | trong Giờ vàng: món lẻ giảm 20 %, combo giữ giá, hạng cả đơn tắt | 156.250 | 156.250 | 148.600 | 148.600 | 0 | 0 | khớp |
| CB11 | App | trong Giờ vàng: món lẻ giảm 20 %, combo giữ giá, hạng cả đơn tắt | 156.250 | 156.250 | 148.600 | 148.600 | 0 | 0 | khớp |
| CB11b | quầy | món của combo đang Giờ vàng nhưng giỏ CHỈ có combo: không Giờ vàng, hạng riêng vẫn áp | 59.000 | 59.000 | 56.049 | 56.049 | 5 | 5 | khớp |
| CB11b | App | món của combo đang Giờ vàng nhưng giỏ CHỈ có combo: không Giờ vàng, hạng riêng vẫn áp | 59.000 | 59.000 | 56.049 | 56.049 | 5 | 5 | khớp |
| CB12 | quầy | trả hết bằng tài khoản | 142.500 | 142.500 | 135.374 | 135.374 | 13 | 13 | khớp |
| CB12 | App | trả hết bằng tài khoản | 142.500 | 142.500 | 135.374 | 135.374 | 13 | 13 | khớp |
| CB13 | quầy | tài khoản một phần + QR phần còn | 118.000 | 118.000 | 118.000 | 118.000 | 11 | 11 | khớp |
| CB13 | App | tài khoản một phần + QR phần còn | 118.000 | 118.000 | 118.000 | 118.000 | 11 | 11 | khớp |
| CB14 | App | App giao hàng có phí 23.000đ | 64.000 | 64.000 | 81.530 | 81.530 | 5 | 5 | khớp |
| CB15 | quầy | giá chia KHÔNG hết: 59.000 cho 35.000 / 25.000 / 10.000, đổi món +4.000 | 122.000 | 122.000 | 122.000 | 122.000 | 12 | 12 | khớp |
| CB15 | App | giá chia KHÔNG hết: 59.000 cho 35.000 / 25.000 / 10.000, đổi món +4.000 | 122.000 | 122.000 | 122.000 | 122.000 | 12 | 12 | khớp |
| CB16 | quầy | hai ô bằng giá lẻ (75.001 cho 45.000 + 45.000): đồng lẻ vào ô đứng trước | 225.003 | 225.003 | 209.253 | 209.253 | 20 | 20 | khớp |
| CB16 | App | hai ô bằng giá lẻ (75.001 cho 45.000 + 45.000): đồng lẻ vào ô đứng trước | 225.003 | 225.003 | 209.253 | 209.253 | 20 | 20 | khớp |
| CB17 | quầy | đợt 15 % "+ Hạng" món C: món lẻ vào đợt, món C trong combo KHÔNG | 147.500 | 147.500 | 126.009 | 126.009 | 12 | 12 | khớp |
| CB17 | App | đợt 15 % "+ Hạng" món C: món lẻ vào đợt, món C trong combo KHÔNG | 147.500 | 147.500 | 126.009 | 126.009 | 12 | 12 | khớp |
| CB18 | App | combo tắt voucher (K4) + voucher tiền: quầy CHẶN, App tự gỡ | 104.501 | 104.501 | 104.501 | 104.501 | 10 | 10 | khớp |
| CB19 | quầy | bán combo rồi HUỶ (ví + tiền mặt): tiền về tài khoản, điểm thu lại | 147.500 | 147.500 | 147.500 | 147.500 | 14 | 14 | khớp |
| CB20 | quầy | bán combo rồi HOÀN 60.000đ vào tài khoản | 118.000 | 118.000 | 118.000 | 118.000 | 11 | 11 | khớp |
Đơn chỉ có dòng App (CB10, CB18): ở quầy máy chủ CHẶN đúng luật (mã / voucher không dùng được với combo), nên không có đơn quầy để so.

Ngẫu nhiên (C3), cần `--combo` để sinh combo; chạy lại bằng đúng hạt giống:
- `node cong_cu/khop/chay.js --combo --so 250 --hat 7` → 73970 phép · 4 hỏng; `--hat 8` → 74226 phép · 8 hỏng (tổng 500 đơn). Đã truy từng dòng, 0 dòng do combo: 11 dòng "điểm hiện ở giỏ thấp hơn điểm ghi
  sổ khi khách đang có quà chưa dùng" (báo giá trừ sẵn quà — thiết kế v67, đơn không combo cũng vậy), 1 dòng bất biến I20 của giả lập không trừ đợt ưu đãi (Phát hiện 3).
- `node cong_cu/khop/chay.js` trọn 66 đơn cố định → 26211 phép · 228 hỏng = ĐÚNG 228 dòng đo trước khi làm, đều ở đơn không combo (Phát hiện 2).

## Ảnh hưởng (LUẬT §9) — đã rà bằng grep `combo_so`, `mon_tom`, `gomTopping`, `dungHoaDon`, `pos_order_items`
**ĐỔI (chỉ khi đơn / quán có combo):** `/menu` thêm khoá `combo` · báo giá, đặt, danh sách, chi tiết đơn và bill App · đơn App chờ ở quầy · đơn giao · bill chờ thu · lịch sử đơn ở thẻ khách · báo sự cố (món
trong combo bị chặn) · hàng hỏng khi huỷ đơn giao (không gộp món combo với món lẻ cùng mã) · câu trả lời `POST /orders` bỏ `combo_ct`.
**GIỮ NGUYÊN, có ca khoá:** `/menu` bỏ `combo` ra giống từng byte (A2a) · `/chuong-trinh` (A2b) · báo giá, chi tiết đơn không combo (C5b, C5b2) · băm giỏ App cũ — khoá gửi đang sống (C5b3) · thẻ khách đơn không combo (B7c2) ·
phép cộng của App cũ (B5d) · thẻ hạng, ví, trả một phần + QR (B4c–B4c3) · đền món lẻ (B8b).
**KHÔNG đụng:** cách chia giá, hạng, điểm, voucher, mã của COMBO-1a; `giuCho.js`; đường đơn sàn; cấu trúc CSDL.
Lệch so với phiếu: `customers-v2.js` có sửa 2 dòng (một câu SELECT + một require) — đường `lich su don` của thẻ khách, ngoài phần tab Khách. Không đọc được nhánh KHACH-TQ-1 để đối chiếu → chat xem khi ghép.

## Chỗ vá → đột biến (`python3 viec/COMBO-1c/dot_bien.py`, đối chứng XANH) — 48 đột biến · BẮT 48 · SỐNG 0 · HỎNG 0 · LẠC 0
| Chỗ vá | Đột biến |
|---|---|
| `chuong-trinh.js` dsComboApp + `/menu` | BV-A-MENU · BV-A-KENH · VS-A-LO-CAU-HINH · VS-A-MAT-CHENH · VS-A-GIA-HANG-GOP · BV-A-HET-HANG · VS-A-NGUNG-GIU · VS-A-DATA-LAN |
| `donApp.js` đọc giỏ, kho, mã, khoá gửi | VS-B-MON-NHOM-AN · VS-B-LE-NHOM-AN · VS-B-TRANG · VS-B-KHO-MON · VS-B-KHO-TOPPING · VS-B-KHO-SUAT · BV-B-MA-GO · BV-B-BAM · VS-B-BAM-LUON · BV-B-LY-DO · VS-B-GIU-MA |
| `donApp.js` báo giá một dòng | VS-B-THIEU-TOPPING · VS-B-GHEP-DAU · BV-B-LE-LAN |
| `orders.js` bỏ `combo_ct` | BV-B-LO-COMBO-CT |
| `donApp.js` đọc lại đơn, danh sách | BV-B5-DOC-DON · VS-B5-SO-MON · VS-B5-MON-DAU · VS-B5-CHENH-NAY · BV-B7-NGUOI-PHA |
| `dongHoaDon.js` bill App | BV-B5-GOM · VS-B5-NHAN-LECH · BV-B5-NHAN-COMBO |
| `giaoHang.js` + `combo.js` gomDongCombo | BV-B7-GIAO · VS-B7-SO-LY · VS-B7-TEN-CHUNG · BV-B7-BO-DI |
| `customers-v2.js` + `donQuay.js` | BV-B7-THE · VS-B7-THE-LAP |
| `don-mo-rong.js` | BV-B7-CHO-THU · VS-B7-LO-KHOA |
| `damages.js` | BV-B8-CHAN · BV-B8-MON · BV-B8-TRAN |
| Lưới tính tiền (code 1a không đổi + trọng tài) | VS-C-TIEN-DU-O-DAU · VS-C-TIEN-LAM-TRON · VS-C-HANG-CHUNG · VS-C-DIEM-TAT · VS-C-TRONG-TAI-CUOI · VS-C-TRONG-TAI-DONG |

## Phát hiện (ngoài phạm vi — không sửa)
1. `server/utils/diemThat.js` `tienHoanTinhDiem` gom theo `product_code`, không tách `combo_so`: đơn có món X trong combo TẮT điểm và X bán lẻ thì phần điểm khi đền có thể lấy nhầm dòng. Hiện món trong combo không đền riêng được.
2. 228 dòng lệch có sẵn của bộ khớp tiền ở đơn KHÔNG combo: trọng tài còn làm tròn hạng theo dòng (luật mới: từng ly — SUA-TIEN-1 Q4), món App còn chờ giá sau giảm (v67 trả giá gốc), bill Giờ vàng (P16). Đơn combo đã theo luật mới;
   đề xuất một việc nhỏ bật luật mới cho mọi đơn của trọng tài.
3. Bất biến I20 (`cong_cu/gia_lap/bat_bien.js`) không trừ giảm của đợt ưu đãi → báo oan khi đơn có đợt + voucher.
4. Điểm hiện ở giỏ thấp hơn điểm ghi sổ khi khách đang có quà mà không dùng (báo giá trừ sẵn quà, v67) — có từ trước, ở mọi đơn.
5. Không đọc được nhánh KHACH-TQ-1 / DONVI-1b (người gác chặn) → chat rà xung đột khi ghép.
6. `thu_COMBO1a.js`, `thu_COMBO1b.js` chưa từng nằm trong `npm test` → đã đưa vào cùng `thu_COMBO1c.js`.
