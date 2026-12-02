# AM-THANH-SUA-1 — kế hoạch

Việc thường (không tiền, không quyền, không /api/kh) → chạy thẳng, không chờ duyệt.

## 1. Đọc code thật (đã đọc trong lượt này)
- `client/src/pages/CaiDat/AmThanh.jsx:12` `LOI_DAI` (câu thời lượng); `:16` byte → `LOI_DAI`; `:18` thời lượng → `LOI_DAI`; `:87` `chonTep` kiểm byte lần hai → `LOI_DAI`.
- `server/routes/am-thanh.js:23` `LOI_QUA_DAI`; `:32` 413 `AM_THANH_QUA_LON` dùng `LOI_QUA_DAI`; `:78` 400 `AM_THANH_QUA_DAI` dùng `LOI_QUA_DAI`.
- `server/utils/amThanh.js:7-9` `GIOI_HAN_AM_THANH` 100 KB, `THOI_LUONG_TOI_DA_MS` 6000.
- Bài cũ nói "5 giây": `thu_AMTHANH1.js` A7 (:196), A17 (:247), G3 (:507), G4 (:508), G28 (:543).

## 2. Hai chỗ cần chốt
- **Số giây trong câu dài-quá.** Phiếu A1 ghi "{giây} lấy từ THOI_LUONG_TOI_DA_MS", A3 ghi "5 giây trong câu" giữ nguyên, G28 cũ ghi rõ "mã nhận đến 6 giây, lời lỗi nói 5". Hai ý chỉ khớp nếu câu = `THOI_LUONG_TOI_DA_MS/1000 − 1` = 5 (dưới 5 giây là chừa biên). → hằng số có tên `GIAY_DE_CAT`, KHÔNG đổi chữ người dùng đang thấy. Ghi Phát hiện để chat xác nhận.
- **Quầy không `require` được server** → quầy dựng câu bằng hàm riêng từ `gioi_han` máy chủ trả (không số cứng); bài thử so câu quầy = câu máy chủ ở phần dài-quá (một cách dựng, hai nơi, có ca khoá).

## 3. Phương án
| | A (chọn) | B |
|---|---|---|
| Máy chủ | `utils/amThanh.js` thêm `loiQuaLon()` · `loiQuaDai()`; route dùng, bỏ `LOI_QUA_DAI` | thêm trường câu vào GET `/am-thanh` cho quầy chép |
| Quầy | `AmThanh.jsx`: `loiQuaLon(kichThuoc, gh)` · `loiQuaDai(gh)` · `kiemByte(kichThuoc, gh)`; `kiemTepTruocKhiGui` gọi `kiemByte`; `chonTep` gọi `kiemByte` (đọc byte trước khi đọc cả tệp) rồi `kiemTepTruocKhiGui` | quầy lấy câu từ máy chủ |
| Dòng | ~25 mã + ~60 thử, 3 file mã | đổi hình dạng GET → ngoài ý phiếu, rủi ro hợp đồng |
Chọn A (ít dòng, không đổi hình dạng dữ liệu).

## 4. Ca thử ↔ nghiệm thu (bài mới `cong_cu/thu_AMTHANHSUA1.js` + sửa `thu_AMTHANH1.js`)
- A1 quầy nặng quá: 175.632 B → đúng câu có "172 KB", "100 KB", ".mp3", ".m4a", KHÔNG "giây"; 102.401 B → "101 KB" (làm tròn LÊN); 102.400+1 → báo; không bao giờ in số ≤ 100 cho tệp > 100 KB.
- A1 quầy dài quá: 6.001 ms → đúng câu, KHÔNG "KB"; thứ tự byte trước thời lượng (cả hai vượt → nặng-quá); NaN giữ câu cũ.
- A1 máy chủ: 413 (thu_AMTHANH1 A7) nhắc "KB" + ".mp3", KHÔNG "giây", code `AM_THANH_QUA_LON`; 400 (A17) câu dài-quá, `AM_THANH_QUA_DAI`; câu dài-quá quầy = máy chủ.
- A2 `chonTep` không còn đường dựng câu riêng: quét cấu trúc — đúng MỘT chỗ chứa chữ "dài quá" ở quầy và ở máy chủ; thân `chonTep` không có chuỗi câu.
- A3 K5 (phải KHÔNG bị chặn): đúng 100 KB + 6.000 ms → ''; 24.809 B + 1.990 ms → '' (luồng chủ quán sau khi đổi mp3); 1 KB/100 ms → ''.
- A3 không đổi giới hạn: ca cũ A3/A16/G2 của `thu_AMTHANH1.js` vẫn xanh nguyên.
- Đường song song (K4): mọi chỗ `LOI_DAI` / `LOI_QUA_DAI` (7 chỗ ở §1); dot_bien.py cũ của AM-THANH-1 neo `return LOI_DAI;` sẽ chết → Phát hiện.

## 5. Đột biến (viec/AM-THANH-SUA-1/dot_bien.py)
VS: nặng-quá dùng câu dài-quá · làm tròn XUỐNG · 413 dùng câu dài-quá · biên byte `>=` · biên thời lượng `>=` · chonTep dựng câu riêng. BV: bỏ số KB · bỏ kiểm byte · bỏ kiểm thời lượng.
