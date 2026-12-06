# TRAM-2MAY-1 — kế hoạch

Code đã đọc trong lượt này (HEAD d5d25e0):
- `server/utils/hangDoiIn.js:13` `MAY_CUA` (pha_che → 'pc'); `:37` `loaiCuaCheDo` (2 máy → bill, tem); `:58` `quayGuiIn` chặn 400 `KHONG_CO_MAY_PHA_CHE`;
  `:85` `themDonApp` lọc loại theo chế độ; `:137` `tramNhan` — `loaiSan` + `may: MAY_CUA[l.loai]`; `:221` `tomTat` — `may_chan`.
- `tram_in/tram_in.js:61` `cacMay` (2 máy = bill, tem) — trạm chỉ hỏi máy và in vào `lenh.may` do máy chủ gửi → KHÔNG cần đổi (lệnh pha_che
  ở 2 máy sẽ mang `may: 'bill'`, trạm in vào IP bill).
- `client/src/pages/TramIn/index.jsx:213` — ô IP 'pc' chỉ hiện ở 3 máy; nhãn radio "2 máy (bill + tem)".
- `server/routes/in.js` — không đổi (không có số cứng loại/máy ngoài `H.MAY_CUA`, `H.CHE_DO`).
- Bài thử cũ: `cong_cu/thu_P17.js` B1 (:206) kỳ vọng 400 `KHONG_CO_MAY_PHA_CHE`, B6 (:244) kỳ vọng đơn App 2 máy chỉ `bill,tem` → hành vi này
  chủ quán ĐÃ duyệt đổi (phiếu A1) → sửa bình thường (luật 6.8): đỏ trên gốc, xanh trên code mới; KHÔNG ghi vào "Bài thử cũ sửa".

## Phương án
- **A (chọn):** MỘT hàm `mayCuaTo(loai, cheDo)` trong `hangDoiIn.js` — 3 máy: `MAY_CUA[loai]`; 2 máy: phiếu pha chế → 'bill'. Xoá `loaiCuaCheDo` (mọi chế độ
  đều nhận cả ba loại tờ → dùng `LOAI`), xoá nhánh chặn 400. Sửa 3 chỗ gọi: `tramNhan` (loaiSan + `may`), `tomTat` (gộp `may_chan` theo MÁY, không theo loại,
  để bill + phiếu pha chế cùng chờ máy bill ra MỘT dòng), `themDonApp`. Màn Trạm in: một dòng ở khối cài đặt khi chọn 2 máy. ~25 dòng code, 1 file client.
- **B:** thêm `MAY_CUA_2` bảng thứ hai. Dài hơn, hai bảng dễ lệch → bỏ.

## Ca thử (ánh xạ Nghiệm thu) — `cong_cu/thu_TRAM2MAY1.js` (máy chủ thật, kho tạm)
- A1: 2 máy + bill+tem+pha_che → 200, 3 lệnh; trạm báo chỉ bill sẵn sàng → nhận bill rồi pha_che, `may = 'bill'` cả hai, tem KHÔNG đi máy bill; đơn App 2 máy → bill,tem,pha_che;
  máy bill hết giấy → cả bill lẫn pha_che chờ, `may_chan` = MỘT mục bill so = 2; lệnh không mất; máy bill báo lỗi khi in pha_che → lệnh `loi`, KHÔNG tự in lại.
- A2: 3 máy: pha_che `may = 'pc'`, bill sẵn sàng không nhận pha_che; cấu hình "3 máy, IP pc = IP bill" lưu + trạm nhận đúng cấu hình, mỗi tờ MỘT lệnh (không trùng);
  chuyển 3 → 2 máy khi còn lệnh pha_che chờ → lệnh đi máy bill (không mất).
- A3: client — dòng chữ có mặt khi chọn 2 máy, không khi 3 máy (đột biến "luôn hiện" / "bỏ dòng").
- A4: đột biến VS-/BV- (xem `dot_bien.py`); K5 luồng hợp lệ: 2 máy bill-only / tem-only vẫn 200; loại lạ vẫn 400.
- Sửa `thu_P17.js` B1, B6 theo hành vi mới.

## Soát kế hoạch (4 câu)
Ngoài phạm vi? Không (hangDoiIn.js, client/src/pages/TramIn/**, client/dist/**, cong_cu/thu_*.js, viec/**). Cách ngắn hơn? Một hàm là ngắn nhất.
Ca nghiệm thu chưa có bài? A5 là thử tay (CHƯA KIỂM bằng máy). Đường song song? `themDonApp`, `tomTat`, `tramNhan`, `quayGuiIn`, `cacMay` (trạm, đã đọc: không đổi).

## Sau soát kế hoạch (agent phụ, 05.12)
- Xoá `loaiCuaCheDo` thì xoá cả khỏi `module.exports` (làm rồi: thay bằng `mayCuaTo`). `in.js` giữ `H.MAY_CUA` (kiểm IP) — không đổi.
- `thu_tram.js` giữ nguyên: thêm ca vào nó sẽ xanh cả trên bản gốc → cần mục "Bài thử cũ sửa" trong phiếu, máy không tự thêm. Trạm không đổi (in vào `ip[lenh.may]` do máy chủ gửi) → KHÔNG phải chạy lại bộ cài trạm.
- A3 phía client: ca C1/C2 của `thu_TRAM2MAY1.js` + đột biến BV-DONG-CHU-BO / VS-DONG-CHU-LUON-HIEN / VS-DONG-CHU-CHI-O-3-MAY.
- `may_chan` gộp theo MÁY (ca A5), vì `soBao` đếm `may_chan.length` (tiếng kêu).
