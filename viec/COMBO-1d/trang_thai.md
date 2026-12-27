# COMBO-1d — Trạng thái (chat POS bàn 54 tự làm, 27.12.2026)

Gốc: main `00d5a52b`. Phiếu: `phieu.md`. Chủ quán chốt hành vi 26.12, bảo làm 27.12 13:34.

## Ảnh hưởng
ĐỔI:
- Đơn sàn nhận thêm dòng combo (`POST /api/kenh/don`), `GET /api/kenh` có thêm `bang_gia.combo[]`, cửa mới `PUT /api/kenh/:id/combo`.
- Bảng mới `pos_combo_kenh` (bước 132, chỉ thêm), có trong sao lưu và khôi phục.
- `utils/combo.js` có thêm `ghiSoCombo`: câu ghi sổ combo của `orders.js` dời về đây, hai đường gọi chung một hàm.
- Tờ in của ĐƠN SÀN bỏ dòng "không tích điểm" dưới combo.
PHẢI GIỮ NGUYÊN (đã chạy lại bài cũ, không sửa bài nào của máy chủ):
- Đơn sàn món lẻ: KENH1a 97 · 0, KENH1b 109 · 0. Combo ở quầy: COMBO1a 79 · 0, COMBO1b 88 · 0.
- `/api/kh`: không đụng file nào, `PHIEN_BAN` giữ nguyên. Két: đơn sàn không vào két.
- Combo chưa bật ở sàn: không hiện, máy chủ từ chối. Mặc định KHÔNG bán, nên gộp xong chưa có gì đổi trên quầy cho tới khi bật.

## Chỗ vá → đột biến
42 đột biến, 42 BẮT; đối chứng (bản không đổi) xanh. Lượt đầu 38 BẮT, 3 SỐNG, 1 neo khớp hai lần: thêm ca C1b (combo chỉ bật ở Shopee, bán ở Grab phải bị từ chối), siết A3, sửa neo rồi chạy lại.
`BV-CAI-PIN` · `BV-CAI-QUYEN` · `BV-CAI-SAN-DUOI` · `BV-CAI-TRAN` · `BV-CHENH-SAN` · `BV-COMBO-SO` · `BV-COMBO-SO-TOPPING` · `BV-CONG-TAC` · `BV-DANG-CHAY` · `BV-DEM-SUA` · `BV-DONG-SUA-GOM` · `BV-GIA-RIENG` · `BV-GIA-SAN` · `BV-IN-BANG-GIA` · `BV-KHOA-DONG` · `BV-KHONG-DIEM-SAN` · `BV-KHUNG-SAN` · `BV-LUOI-SAN` · `BV-MAN-CHENH` · `BV-MAN-GOP-SUA` · `BV-MAN-GUI-SUA` · `BV-MAN-TAT-KHOA` · `BV-MAN-TOPPING` · `BV-SO-COMBO` · `BV-SUA-GIA` · `BV-SUA-SAN-DUOI` · `BV-SUA-SO-COMBO` · `BV-SUA-TRAN` · `VS-CAI-AI-CUNG-SUA` · `VS-CAI-SAN-DUOI` · `VS-CONG-TAC-SAN-KHAC` · `VS-GIA-RIENG-CONG-PT` · `VS-KHOA-GIA` · `VS-MAN-GUI-GIA` · `VS-QUAY-THAY-HET` · `VS-SO-CHENH-DOI` · `VS-SO-TICH-DIEM` · `VS-SUA-CHIA-CONG-CHENH` · `VS-SUA-GIA-SAI-COMBO` · `VS-TOPPING-GIA-QUAY` · `VS-XEM-TIEN-LAP` · `VS-XET-KENH-QUAY`

## Kiểm phép tính
- 200.000 bộ số ngẫu nhiên so với công thức viết riêng bằng số nguyên lớn (không dùng lại hàm của máy chủ): sai 0.
- Mỗi đơn: Σ dòng món = tổng giá sàn; `pos_don_combo.gia + chenh` = Σ dòng món chính của combo; kho trừ bằng bán lẻ cùng món.
- Bấm thật trên trình duyệt (390 và 1024): bật combo có PIN → bán → sửa giá 87.000 → 80.000 → In. Đơn ghi 80.000, phí 20.000, thuế 3.600, về 56.400.
- Trọng tài riêng của vòng khớp tiền (việc KHOP-TIEN-2b, viết sau) chạy 5 đơn sàn trên đúng mã này, so ở 9 nơi: 0 lệch.

## Ảnh để chủ quán chốt
`anh/1_kenh_ban_combo` · `2_nhom_combo` · `3_khung_chon` · `4_gio` · `5_hai_bill` (mỗi ảnh 390 và 1024).

## Phát hiện
- Giá combo sàn = giá quầy + % rồi tròn nghìn (59.000 + 25 % = 73.750 → 74.000), trong khi từng món lẻ tròn riêng. Hai cách cộng có thể lệch nhau vài trăm đồng — đúng luật kênh có sẵn, không phải lỗi.

SOÁT LẦN CUỐI: chat soát thay

## Kiểm cuối
- `node kiem_tra_truoc_khi_giao.js --day-du` trên `b73620b2`: PASS 279 · FAIL 1 · CẢNH BÁO 2. FAIL duy nhất là `cong_cu/thu_gia_lap.js` quá giờ 120 s (máy hai nhân đang chạy việc khác cùng lúc); chạy riêng: 210 đạt · 0 hỏng, 115 s. Cổng GitHub chạy lại từ đầu.
- Bản mẫu 570 đạt · 0 hỏng (trước 554).

## Báo cáo
```
VIỆC:        COMBO-1d — Combo bán trên sàn
ĐÃ SỬA:      server/kenh/tinh.js comboGiaKenh, server/kenh/duLieu.js dungDong + ghiDonSan, server/kenh/duong.js PUT /:id/combo, bước 132; màn Kenh/ComboKenh.jsx, BanHang/kenh.js, GioKenh.jsx, KhungCombo.jsx
BÀI THỬ:     thu_COMBO1d.js trên bản chưa vá → 0 đạt · 13 hỏng; sau khi vá → 80 · 0
ĐÃ RÀ K4:    mọi nơi đọc / ghi sổ combo (orders.js, hoaDon.js, backup.js, báo cáo kênh, tờ in, tem), mọi nơi dựng giỏ sàn; vùng không đổi ghi ở "Ảnh hưởng"
CHƯA KIỂM:   máy in thật, iPhone thật, Turso thật với câu đọc mới (mở Cài đặt › Kênh bán và bán thử một đơn sau khi gộp)
GIT:         xem `git log --oneline -3` của nhánh
BÀI HỌC:     KHOÁ 1 · NGUYÊN TẮC 0 · BỎ 0
```

## Bài học
- KHOÁ: combo bật ở sàn A phải bị từ chối ở sàn B — ca C1b (đột biến VS-CONG-TAC-SAN-KHAC từng sống).

HEAD ĐÃ KIỂM: b73620b2
