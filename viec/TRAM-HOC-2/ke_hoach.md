# TRAM-HOC-2 — kế hoạch

## Chỗ giữ "cách" của một lệnh — KHÔNG đổi DB (đã đổi sau soát kế hoạch)
Lệnh học khổ là lệnh THỬ (order_id 0, nguon 'thu'); cột `so_lan_in` của lệnh thử luôn NULL (themThu không ghi; chỉ dùng cho lệnh in lại đơn thật).
Dùng `so_lan_in` làm SỐ CÁCH: NULL = nút chính (cách MẶC ĐỊNH lúc trạm nhận — `CACH_HOC_KHO_MAC_DINH`), n ≥ 1 = `CACH_HOC_KHO[n − 1]` = "Cách n".
Lệnh cũ (TRAM-GON-1, NULL) = mặc định — không đổi dữ liệu.

- Phương án A ban đầu: cột `to_so` — LOẠI sau soát kế hoạch: `lenhSauCungTo` so `to_so` (lệnh "Cách 2" lỗi sẽ không bao giờ được coi là đã thay khi
  bấm "Cách 3" → thanh đỏ + kêu mãi).
- Phương án chọn: `so_lan_in` — không nằm trong UNIQUE / lenhSauCungTo / danhSach; lệnh thử in_lai = 0 nên quầy không đọc nó như "lần in".
- Phương án B: cột mới — đổi DB (phiếu: không). Loại.

## Phần
1. **Trạm** `tram_in/may_in.js`: `CACH_HOC_KHO = ['gapdetect_so', 'gapdetect', 'autodetect']`, `tsplHocKho(kho, cach)` — danh sách trắng
   (`CACH_HOC_KHO = Object.keys(LENH_HOC_KHO)` + `.includes(cach)` — `toString` / `__proto__` không lọt), lạ / thiếu → `gapdetect_so` = `GAPDETECT x,y` (x = cao × 8, y = khe × 8, Math.round).
   `tram_in/tram_in.js`: HO_TRO thêm `hoc_kho_cach`; gửi `lenh.du_lieu.cach`. ~12 dòng.
   Cách 4 (HOME / FORMFEED): KHÔNG làm — sổ TSPL không tải được (xem Phát hiện), phiếu cấm đoán lệnh.
2. **Máy chủ** `server/utils/hangDoiIn.js`: `HOC_KHO_CACH`, `CACH_HOC_KHO` (cùng danh sách trạm — bài thử so bằng), `CACH_HOC_KHO_MAC_DINH`;
   `quayGuiThu(loai, nguoi, cach)` — cach có mà ngoài danh sách / loại khác hoc_kho → 400 `CACH_HOC_KHO_SAI`; có cach mà trạm chưa báo
   `hoc_kho_cach` → 409 `TRAM_CHUA_HO_TRO` (MỘT vị từ `tramHieu(loai, soCach)` cho nút và In lại); `themThu(…, soCach)`; In lại giữ số cách;
   `tramNhan`: lệnh học khổ có so_lan_in chỉ giao trạm báo `hoc_kho_cach` (lệnh loại khác KHÔNG lọc — S9); du_lieu.cach CHỈ gửi trạm báo `hoc_kho_cach`; tomTat `hoc_kho_cach`.
   `server/routes/in.js`: chuyển `req.body.cach`. ~25 dòng.
3. **Màn** `client/src/pages/TramIn/HocKhoCach.jsx` (thành phần không trạng thái — index giữ `mo`, như DaXong để vẽ được ở Node) + index.jsx
   (gắn) + `utils/tramIn.js` (`CACH_HOC_KHO` tên nút) + `utils/api.js` (hàm RIÊNG `hocKho(cach)` — giữ nguyên `thu(loai)` mà thu_INTHU1 C1 khoá).
   Bỏ nhãn "· cách n" ở hàng lệnh (ngoài Nghiệm thu). ~45 dòng.

## Ca thử ↔ Nghiệm thu (bài mới cong_cu/thu_TRAMHOC2.js, bài sửa thu_TRAMGON1.js)
- A1 → T1–T7 + T3b (byte từng cách 50×30 khe 4 → `GAPDETECT 240,32`; 40×25 khe 3 → 200,24; số lẻ làm tròn; cách lạ / thiếu / `toString` / chuỗi lệnh
  thô → mặc định), R1–R3 (trạm THẬT: báo ho_tro có `hoc_kho_cach`, gửi đúng byte theo du_lieu.cach, thiếu cach → mặc định).
- A2 → S1–S9 (máy chủ THẬT: trạm cũ + cach → 409, trạm cũ không cach → 200 và du_lieu đúng {kho}; cach sai / chuỗi thô / loại khác → 400 không
  thêm lệnh; cach đúng → du_lieu.cach; nút chính → mặc định; lệnh cách n không giao trạm cũ; In lại giữ cách; ba danh sách bằng nhau; hằng số một chỗ).
- A3 → V1–V6 (thành phần vẽ ở Node: ẩn khi không hoc_kho_cach; dòng gập thu mặc định; mở: 3 nút đúng tên + câu hướng dẫn + nhắc FEED; bận → nút cách khoá; tên nút
  tramIn.js viết tay (V5); gọi onClick ở Node (V6)) + C3 (tĩnh: api.js hocKho + index gắn), D1–D2 Chromium ngoài dòng tổng (bấm mở, Cách 3 → hocKho('autodetect'), nút chính thu('hoc_kho')).
- A4 → bài TRAM-GON-1 M1 / M2 / M3 đổi chuỗi mong đợi (mặc định mới) — bài sửa thường, đỏ trên gốc. Đột biến VS/BV mỗi vế.

## Đường song song (K4)
- themThu gọi từ quayGuiThu VÀ inLaiLenh → cả hai mang số cách.
- tramHieu gọi từ quayGuiThu VÀ inLaiLenh → cùng vị từ có số cách.
- Ba danh sách cách (trạm, máy chủ, màn) — bài thử so bằng.

## Luồng hợp lệ phải KHÔNG bị chặn (K5)
- In thử bill / tem / pha chế không gửi cach → như cũ (S8: in thử tem không cach trên trạm mới).
- Nút chính "Học lại khổ tem" trên trạm CŨ (chỉ `hoc_kho`) → vẫn 200 và trạm nhận (H của TRAM-GON-1 giữ nguyên + S2).
- Trạm cũ vẫn nhận lệnh học khổ nút chính (S2); bill đơn THẬT (so_lan_in khác NULL) vẫn giao trạm cũ (S9 + đột biến VS-32).
