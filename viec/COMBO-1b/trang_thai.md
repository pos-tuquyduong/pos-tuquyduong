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

`--day-du` lần 1 đỏ 6 mục, cả 6 do code việc này, phép kiểm đúng, không nới: KHOPTIEN1 + KHOPTIEN2 (trường mới `so_ly_combo` chưa khai → khai ở `cong_cu/khop/bang_noi.js`, loại "đếm"); GIAODIEN5 E1b (ký hiệu ✕ → icon);
ANHTHE1 A4g/A4h (đổi cách viết điều kiện nhóm món → trả lại); UUDAI1 S10 (khoá giỏ nhắc tới ghi chú → tách `khoaChonCombo`); GIAODIEN4 D5d (danh sách API → thêm `chuongTrinhApi`, vẫn so BẰNG).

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

## Nghiệm thu — đếm từng mục
| Mục | Bằng chứng |
|---|---|
| A1 danh sách chung, nhãn | F10 · ảnh `1_danh_sach` |
| A2 chọn Kiểu | F10 · kịch bản 19 bước 1 |
| A3 ô món, món đổi, chênh | F8, F9 · kịch bản 19 bước 1 |
| A4 ba cách giảm → một giá | F2, F2b, F3, F4, F8 · BV-FORM-GIAM-AM, BV-FORM-GIAM-QUA, BV-MAN-DOI-CACH |
| A5 mua kèm ≤ 10, công tắc | F8 |
| A6 lỗi máy chủ đúng chỗ | F6, F7 |
| B1 nhóm Combo | kịch bản 19 (bán, hết hàng, tắt combo) · BV-MAN-HET-HANG, VS-MAN-NHOM-LUON |
| B2 khung chọn | G6d, G7a–c · ảnh `4_khung_chon` |
| B3 dòng nền xanh từ máy chủ | G6a–c · kịch bản 19 (66.500đ) |
| B4 mua kèm = món lẻ | G7a, G7b · kịch bản 19 bước "Mua kèm" |
| B5 giỏ một dòng, sửa, gộp | G2a–d, G4a–d · kịch bản 19 bước mở lại dòng |
| B6 tự gỡ voucher, báo rõ | V1–V6 (V4b–V4d) · kịch bản 19 bước X1 |
| B7 `COMBO_KHONG_GOP` | B7 — chỉ ở máy chủ (quầy chưa có chỗ mở đơn chương trình theo người) |
| C1 bill một dòng | B1a–e, B3a–b, B5 · ảnh `7_bill` |
| C2 in lại | B2 · kịch bản 19 bước "IN LẠI · LẦN 2" |
| C3 tem | T1–T4 · ảnh `8_tem` |
| C4 màn khách, Lịch sử đơn, sau thu | M1–M4, M2b, L6 (màn sau thu dùng đúng tờ `HoaDonTo` của C1) |
| C5 Làm lại, đền | L1–L5, L1b, L1c, L4b, L4c · kịch bản 19 |
| C6 Báo cáo | R1, R2 · kịch bản 19 bước Báo cáo |
| D1 chụp giá lẻ | D1a–d |
| D2 báo giá mềm | D2a–e |
| Bản mẫu trước, không giảm phép | commit 35d96f9c trước mã thật · 460 → 502 đạt · 0 hỏng |
| Bài thử, đột biến, ca bắt buộc | `bang_chung_do.txt` · 88 / 88 · 78 / 78 BẮT · thân giỏ G1, gỡ voucher V1–V6, bill B1, tem T1, K5: B1d, B4a–c, T2, T4, M4, L2, L5, L6b |
| Kịch bản trình duyệt | kịch bản 19: 14 / 14 |
| Ảnh 390 + 1024 | 16 file ở `viec/COMBO-1b/anh/` |
| `--day-du`, `cong.js chay` | mục "Kết quả kiểm cuối" bên dưới |

## Báo cáo
VIỆC:        COMBO-1b — quầy bán combo
ĐÃ SỬA:      Cài đặt › Chương trình (`ChuongTrinh.jsx`, `FormCombo.jsx`, `comboForm.js`) — form combo · Bán hàng (`BanHangMoi.jsx`, `KhungCombo.jsx`, `combo.js`, `tinh.js`) — nhóm Combo, khung chọn, giỏ một dòng, tự gỡ voucher ·
             bill / tem / phiếu pha chế / màn khách / Đơn / Làm lại / Báo cáo (`hoaDon.js`, `inPhieu.js`, `Orders.jsx`, `HopLamLai.jsx`, `Reports.jsx`, `ManKhach/*`) ·
             máy chủ: `combo.js` + `orders.js` (D1 chụp giá lẻ, D2 báo giá mềm), `manKhach.js` (`vi_combo`), `hangDoiIn.js`, `donQuay.js`, `lamLai.js`, `reports.js`, `hoaDon.js`.
BÀI THỬ:     `thu_COMBO1b` bản chưa vá → ĐỎ 39 / 52 ca (bill in từng món có tiền chia, đổi giá món lúc khách quét làm lệch tiền chia, tem không tên combo…); sau vá → XANH 88 / 88.
             `thu_COMBO1a` 78 / 79 → 79 / 79 (C32) · `thu_GIAODIEN4` 109 / 110 → 110 / 110 (D5d) · đột biến 78 / 78 BẮT, hai đối chứng xanh · kịch bản trình duyệt 14 / 14 · bản mẫu 502 / 502.
ĐÃ RÀ K4:    `openDamageModal` 3 lối vào (chi tiết, danh sách, hộp Huỷ đơn); `gomCombo` mọi chỗ vẽ dòng món (bill, bill dự phòng, in lại, màn khách ×2, bảng chi tiết, tem, pha chế); `goVoucher…` 2 đường (tinh-thu, màn khách); `kiemTraThem` 2 chỗ (chạm món, mua kèm).
             Vùng ảnh hưởng và những gì KHÔNG đổi: mục "Ảnh hưởng" ở trên. `/api/kh`, hợp đồng, luật chia tiền, luật voucher, DB, đơn không combo: không đổi.
CHƯA KIỂM:   máy in bill / tem thật; điện thoại, máy tính bảng thật; Turso thật; hai máy thật ghép màn khách cùng lúc có combo (chỉ thử ở máy chủ + hàm); `COMBO_KHONG_GOP` trên màn quầy; đơn sàn có combo (COMBO-1d).
             Vòng sửa 4 và lần dọn 4 mục của bộ kiểm chưa có người soát độc lập — chat soát thay (LUAT §6.5).
GIT:         xem `git log --oneline -2` ở câu trả lời cuối phiên.
BÀI HỌC:     KHOÁ 4 · NGUYÊN TẮC 3 · BỎ 2 — mục dưới.

**Chủ quán thử tay (điện thoại):**
1. Cài đặt › Chương trình → Thêm → Kiểu Combo: 2 ô, giá cố định → Lưu, chọn ảnh, Bật.
2. Bán hàng → nhóm Combo → đổi một món, thêm topping → Thêm vào giỏ → thu tiền mặt → xem bill một dòng combo, tem mỗi ly có tên combo.
3. Gõ mã giảm % trước rồi thêm combo → màn báo rõ mã nào bị gỡ, vì sao.

## Bài học
**KHOÁ (đã làm trong việc này)**
1. Dữ liệu cả nhóm chỉ ghi ở dòng ĐẦU (ghi chú combo) → ca phải chọn dòng KHÔNG đầu: L1c.
2. Câu báo "bấm nút X" → ca quét đủ trạng thái, hỏi chính cửa quyết định nút: L4b (10 trạng thái × `/hoan/don/:id`).
3. Màn giữ bản đơn cũ trong khi máy chủ đã đổi bước: L4c.
4. Hàm thuần đúng mà chỗ nối trên màn bỏ tham số → ca chạy chính đoạn mã nối: V4d.
**NGUYÊN TẮC (đề xuất cho `KHUON_LOI.md`, ngoài Phạm vi — chat duyệt)**
1. K5 — Câu chỉ người dùng sang nút khác phải rẽ theo ĐÚNG điều kiện hiện nút đó, và rà mọi lối vào câu báo. Đã gây: soát lần 1, 2, 3, 4 cùng một câu báo, mỗi lần vá một trạng thái.
2. K7 — Trước lần soát đầu phải chạy XONG `--day-du` và đọc đủ mọi dòng ✗. Đã gây: chỉ đọc 40 dòng cuối, 4 / 6 mục đỏ lộ ra sau vòng sửa 4.
3. K6 — Đổi cách viết một điều kiện sẵn có trong `BanHangMoi.jsx` (dù cùng nghĩa) làm mất mốc của bài thử cũ → thêm vế vào biểu thức cũ, đừng viết lại.
**BỎ**
- Người gác chặn vì lệnh ghép / heredoc / `sed -i` (khoảng 20 lần): đã có hướng dẫn trong skill.
- Cột ghi chú tên `notes` chứ không phải `note`: bài thử bắt ngay lần chạy đầu.

## Kết quả kiểm cuối
- `npm test -- --day-du`: PASS 265 · FAIL 0 · CẢNH BÁO 3 — `packages.js` route GET có lệnh ghi và 6 chú thích số dòng cứng (đều ở file việc này không sửa); `thu_gia_lap.js` chạy 97,7 s, gần hạn 120 s → báo chủ quán, không nới hạn.
- `node tu_chay/cong.js chay . 5acd4b6^ HEAD viec/COMBO-1b` ở c680d274:
✓ CỔNG CHẠY ĐẠT

## Chat POS bàn 54 soát và ghép main (27.12)
Đọc toàn bộ mã: không thấy lỗi. Ghép main 40742e9a (tab Khách, hẹn giờ đăng App): vướng `client/dist`, đã dựng lại; `BanHangMoi.jsx` ghép tự động, đã đọc lại (đọc ví khách, bắt đầu đơn mới, số máy chủ).
Chạy lại trên bản ghép 9bdf6b5c: COMBO1a 79, COMBO1b 88, KHACHTQ1 124, HOPDONG_KH 245, bản mẫu 502; 0 hỏng. Bộ kiểm đầy đủ do cổng GitHub chạy ở PR.

HEAD ĐÃ KIỂM: 9bdf6b5c
