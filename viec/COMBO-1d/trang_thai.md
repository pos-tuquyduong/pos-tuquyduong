# COMBO-1d — Trạng thái (chat POS bàn 54 tự làm, 27.12.2026)

Gốc: main `00d5a52b`. Phiếu: `phieu.md`. Chủ quán chốt hành vi 26.12, bảo làm 27.12 13:34.

## Chủ quán trả lời 27.12
- 17:35, xem ảnh lần một: "khi tạo món hoặc combo nên có lựa chọn cho bán ở sàn hay không, tick vào rồi có phần của từng sàn để chỉnh giá … thao tác tập trung càng ít chỗ càng tốt tránh man trải, tận dụng
  hạ tầng có sẵn". HDDT-SAN-1: H1 A, H2 A, H3 A. (Làm lại lần hai: đặt phần này trong form món và form combo.)
- 18:28: "Hay chúng ta có 1 phần quản lý riêng cho sàn vào mục đó rồi chọn món rồi set các giá cho sàn". → Bản hiện tại: mục **Bán trên sàn** là chỗ duy nhất; hai form trả về y nguyên như main.
- Lần ba (trang "Duyệt bán trên sàn 27.12"): C1 màn, C2 giữ / bỏ PIN — CHỜ TRẢ LỜI.

## Ảnh hưởng
ĐỔI:
- Đơn sàn nhận thêm dòng combo (`POST /api/kenh/don`), `GET /api/kenh` có thêm `bang_gia.combo[]` và `bang_gia.ngung[]`; cửa mới `POST /api/kenh/ban-san` (nhiều món / combo một lần lưu).
- Món có thể bỏ bán ở từng sàn (`MON_KHONG_BAN_KENH`). Thẻ Cài đặt "Kênh bán" đổi tên "Bán trên sàn", danh sách món lên đầu, % và phí vào khối gập.
- Hai bảng mới `pos_combo_kenh`, `pos_mon_ngung_kenh` (bước 132, chỉ thêm), có trong sao lưu.
- `utils/combo.js` có thêm `ghiSoCombo`: câu ghi sổ combo của `orders.js` dời về đây, hai đường gọi chung một hàm.
- Tờ in của ĐƠN SÀN bỏ dòng "không tích điểm" dưới combo.
PHẢI GIỮ NGUYÊN:
- Món chưa cài gì: vẫn bán mọi sàn đang bật, giá theo % hoặc giá riêng đã cài trước (ca H1, KENH1a 97 · 0). Combo ở quầy: COMBO1a 79 · 0, COMBO1b 88 · 0.
- `PUT /:id/gia-rieng` giữ nguyên cho máy quầy còn mở bản màn cũ. Form món, form combo: không đổi một dòng.
- `/api/kh`: không đụng file nào, `PHIEN_BAN` giữ nguyên. Két: đơn sàn không vào két.

## Chỗ vá → đột biến
60 đột biến, 60 BẮT; đối chứng (bản không đổi) xanh. Các lần từng SỐNG đều đã thêm ca: C1b, A3, F12c2, F12c3.
`BV-GIA-SAN` · `BV-CHENH-SAN` · `VS-GIA-RIENG-CONG-PT` · `BV-GIA-RIENG` · `VS-TOPPING-GIA-QUAY` · `BV-CONG-TAC` · `VS-CONG-TAC-SAN-KHAC` · `BV-DANG-CHAY` · `VS-XET-KENH-QUAY` · `BV-SUA-GIA` · `VS-SUA-GIA-SAI-COMBO` · `VS-SUA-CHIA-CONG-CHENH` · `BV-SUA-SAN-DUOI` · `BV-SUA-TRAN` · `BV-SUA-SO-COMBO` · `BV-COMBO-SO` · `BV-COMBO-SO-TOPPING` · `BV-SO-COMBO` · `VS-SO-TICH-DIEM` · `VS-SO-CHENH-DOI` · `BV-DEM-SUA` · `BV-KHOA-DONG` · `VS-KHOA-GIA` · `BV-CAI-QUYEN` · `BV-CAI-PIN` · `BV-CAI-SAN-DUOI` · `VS-CAI-SAN-DUOI` · `BV-CAI-TRAN` · `VS-QUAY-THAY-HET` · `BV-DONG-SUA-GOM` · `BV-KHONG-DIEM-SAN` · `BV-MAN-CHENH` · `BV-MAN-TOPPING` · `VS-MAN-GUI-GIA` · `BV-MAN-GUI-SUA` · `BV-MAN-TAT-KHOA` · `BV-MAN-GOP-SUA` · `BV-IN-BANG-GIA` · `VS-XEM-TIEN-LAP` · `BV-KHUNG-SAN` · `BV-LUOI-SAN` · `VS-CAI-AI-CUNG-SUA` · `BV-MON-NGUNG` · `VS-MON-NGUNG-CHAN-COMBO` · `BV-BANG-GIA-NGUNG` · `BV-BANG-GIA-NGUNG-CO` · `BV-TICK-LAI` · `BV-BO-GIA-RIENG` · `BV-SAN-TRUNG` · `BV-SAN-LA` · `BV-MON-TRUNG` · `BV-LOAI-LA` · `VS-LUU-MOT-MON` · `VS-NHAT-KY-MOT-MON` · `VS-DS-SAN-TAT` · `VS-DS-MON-NGUNG` · `VS-LUU-CA-KHONG-DOI` · `VS-LUU-BO-LOI` · `VS-O-GIA-LUC-TAT` · `VS-GIA-TU-TINH-MAN`

## Kiểm phép tính
- 200.000 bộ số ngẫu nhiên so với công thức viết riêng bằng số nguyên lớn (không dùng lại hàm của máy chủ): sai 0.
- Mỗi đơn: Σ dòng món = tổng giá sàn; `pos_don_combo.gia + chenh` = Σ dòng món chính của combo; kho trừ bằng bán lẻ cùng món.
- Bấm thật trên trình duyệt (390 và 1024): mục Bán trên sàn, sửa một combo + một món, lưu một lần, PIN một lần → bán → sửa giá 87.000 → 80.000 → In. Đơn ghi 80.000, phí 20.000, thuế 3.600, về 56.400.
- `node viec/COMBO-1d/thu_pin_sai.js`: sửa hai món, gõ giá sai → chưa hỏi PIN; sai PIN → chưa ghi gì; đúng PIN → ghi đủ cả hai. 7 phép đạt.
- Trọng tài riêng của vòng khớp tiền (việc KHOP-TIEN-2b, viết sau) chạy 5 đơn sàn trên đúng mã này, so ở 9 nơi: 0 lệch.

## Ảnh để chủ quán chốt
`anh/1_danh_sach` · `2_cham_combo` · `3_cham_mon` · `4_mot_pin` · `5_da_luu` · `6_san_va_phi` · `7_nhom_combo` · `8_khung_chon` · `9_gio` · `10_hai_bill` (390, một số có 1024).

## Phát hiện
1. Giá combo sàn = giá quầy + % rồi tròn nghìn (59.000 + 25 % = 73.750 → 74.000), trong khi từng món lẻ tròn riêng. Hai cách cộng có thể lệch nhau vài trăm đồng — đúng luật kênh có sẵn, không phải lỗi.

2. Bài KENH1b Q15 / Q15b khoá chữ hàm `luuRieng` ở trang Kênh bán; ô đó dời sang `BanTrenSan.jsx` theo quyết định 27.12 nên hai ca đổi theo (đỏ trên gốc, cùng luật khoá). GIAODIEN2, GONMENU1: đổi đúng chữ tên nút.
3. `cong_cu/thu_XOAMON1.js` đỏ 1 ca từ TRƯỚC việc này (bộ giả thiếu `anhTheApi`, `OAnhThe`) và không có trong bộ kiểm chung. Không sửa ở đây.
4. `thu_CHONGTRUNG1` X12 đỏ một lần rồi xanh khi chạy lại: ca đó tìm chữ PIN trong chuỗi băm ngẫu nhiên nên lâu lâu trùng số. Có thể là một phần của chuyện cổng GitHub đỏ thất thường.

SOÁT LẦN CUỐI: chat soát thay

## Kiểm cuối
- `node kiem_tra_truoc_khi_giao.js --day-du` trên `821979b4`: PASS 280 · FAIL 0 · CẢNH BÁO 3. Commit sau đó chỉ thêm hồ sơ này.
- Bản mẫu 574 đạt · 0 hỏng (trước 554).

## Báo cáo
```
VIỆC:        COMBO-1d — Combo bán trên sàn
ĐÃ SỬA:      server/kenh/tinh.js comboGiaKenh, server/kenh/duLieu.js dungDong + ghiDonSan, server/kenh/duong.js POST /ban-san, bước 132; màn Kenh/BanTrenSan.jsx, Kenh/CaiDatKenh.jsx, BanHang/kenh.js, GioKenh.jsx, KhungCombo.jsx
BÀI THỬ:     thu_COMBO1d.js trên bản chưa vá → 0 đạt · 14 hỏng; sau khi vá → 115 · 0
ĐÃ RÀ K4:    mọi nơi đọc / ghi sổ combo (orders.js, hoaDon.js, backup.js, báo cáo kênh, tờ in, tem), mọi nơi dựng giỏ sàn; vùng không đổi ghi ở "Ảnh hưởng"
CHƯA KIỂM:   máy in thật, iPhone thật, Turso thật với câu đọc mới (mở Cài đặt › Kênh bán và bán thử một đơn sau khi gộp)
GIT:         xem `git log --oneline -3` của nhánh
BÀI HỌC:     KHOÁ 1 · NGUYÊN TẮC 0 · BỎ 0
```

## Bài học
- KHOÁ: combo bật ở sàn A phải bị từ chối ở sàn B — ca C1b (đột biến VS-CONG-TAC-SAN-KHAC từng sống).

HEAD ĐÃ KIỂM: 821979b4
