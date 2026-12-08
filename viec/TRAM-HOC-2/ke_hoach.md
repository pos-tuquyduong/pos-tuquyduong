# TRAM-HOC-2 — kế hoạch

## Chỗ giữ "cách" của một lệnh — KHÔNG đổi DB
Lệnh học khổ là lệnh THỬ (order_id 0, nguon 'thu'); cột `to_so` của lệnh thử luôn 0 (themThu). Dùng `to_so` làm SỐ CÁCH:
0 = nút chính (cách MẶC ĐỊNH tại lúc trạm nhận — `CACH_HOC_KHO_MAC_DINH`), n ≥ 1 = `CACH_HOC_KHO[n − 1]` = đúng "Cách n" trên màn.
UNIQUE (order_id, loai, to_so, lan) vẫn đúng (lan tính theo to_so); điều kiện "một lệnh học khổ đang chờ" vẫn theo loai (mọi to_so).
Lệnh cũ (TRAM-GON-1, to_so 0) = mặc định — không đổi dữ liệu.

- Phương án A (chọn): `to_so` — ~0 dòng lược đồ, 4 chỗ đụng (themThu, quayGuiThu, inLaiLenh, tramNhan).
- Phương án B: cột mới / JSON trong `ma_loi` — đổi DB (phiếu: không) hoặc lạm dụng cột lỗi. Loại.

## Phần
1. **Trạm** `tram_in/may_in.js`: `CACH_HOC_KHO = ['gapdetect_so', 'gapdetect', 'autodetect']`, `tsplHocKho(kho, cach)` — danh sách trắng
   (Object.hasOwn — `toString` / `__proto__` không lọt), lạ / thiếu → `gapdetect_so` = `GAPDETECT x,y` (x = cao × 8, y = khe × 8, Math.round).
   `tram_in/tram_in.js`: HO_TRO thêm `hoc_kho_cach`; gửi `lenh.du_lieu.cach`. ~12 dòng.
   Cách 4 (HOME / FORMFEED): KHÔNG làm — sổ TSPL không tải được (xem Phát hiện), phiếu cấm đoán lệnh.
2. **Máy chủ** `server/utils/hangDoiIn.js`: `HOC_KHO_CACH`, `CACH_HOC_KHO` (cùng danh sách trạm — bài thử so bằng), `CACH_HOC_KHO_MAC_DINH`;
   `quayGuiThu(loai, nguoi, cach)` — cach có mà ngoài danh sách / loại khác hoc_kho → 400 `CACH_HOC_KHO_SAI`; có cach mà trạm chưa báo
   `hoc_kho_cach` → 409 `TRAM_CHUA_HO_TRO` (MỘT vị từ `tramHieu(loai, toSo)` cho nút và In lại); `themThu(…, toSo)`; In lại giữ to_so;
   `tramNhan`: lệnh to_so > 0 chỉ giao trạm báo `hoc_kho_cach`; du_lieu.cach CHỈ gửi trạm báo `hoc_kho_cach`; tomTat `hoc_kho_cach`.
   `server/routes/in.js`: chuyển `req.body.cach`. ~25 dòng.
3. **Màn** `client/src/pages/TramIn/HocKhoCach.jsx` (thành phần không trạng thái — index giữ `mo`, như DaXong để vẽ được ở Node) + index.jsx
   (gắn, hiện "· cách n" ở hàng lệnh học khổ) + `utils/tramIn.js` (`CACH_HOC_KHO` tên nút) + `utils/api.js` (`thu(loai, cach)`). ~45 dòng.

## Ca thử ↔ Nghiệm thu (bài mới cong_cu/thu_TRAMHOC2.js, bài sửa thu_TRAMGON1.js)
- A1 → T1–T6 (byte từng cách 50×30 khe 4 → `GAPDETECT 240,32`; 40×25 khe 3 → 200,24; số lẻ làm tròn; cách lạ / thiếu / `toString` / chuỗi lệnh
  thô → mặc định), R1–R3 (trạm THẬT: báo ho_tro có `hoc_kho_cach`, gửi đúng byte theo du_lieu.cach, thiếu cach → mặc định).
- A2 → S1–S8 (máy chủ THẬT: trạm cũ + cach → 409, trạm cũ không cach → 200 và du_lieu đúng {kho}; cach sai / chuỗi thô / loại khác → 400 không
  thêm lệnh; cach đúng → du_lieu.cach; nút chính → mặc định; lệnh cách n không giao trạm cũ; In lại giữ cách; ba danh sách bằng nhau; hằng số một chỗ).
- A3 → V1–V4 (thành phần vẽ ở Node: ẩn khi không hoc_kho_cach; dòng gập thu mặc định; mở: 3 nút đúng tên + câu hướng dẫn + nhắc FEED) +
  D1–D3 Chromium ngoài dòng tổng (bấm mở, bấm Cách 3 → thu('hoc_kho','autodetect'), nút chính vẫn thu('hoc_kho')).
- A4 → bài TRAM-GON-1 M1 / M2 / M3 đổi chuỗi mong đợi (mặc định mới) — bài sửa thường, đỏ trên gốc. Đột biến VS/BV mỗi vế.

## Đường song song (K4)
- themThu gọi từ quayGuiThu VÀ inLaiLenh → cả hai mang to_so.
- tramHieu gọi từ quayGuiThu VÀ inLaiLenh → cùng vị từ có to_so.
- Ba danh sách cách (trạm, máy chủ, màn) — bài thử so bằng.

## Luồng hợp lệ phải KHÔNG bị chặn (K5)
- In thử bill / tem / pha chế không gửi cach → như cũ (S-K5a).
- Nút chính "Học lại khổ tem" trên trạm CŨ (chỉ `hoc_kho`) → vẫn 200 và trạm nhận (H của TRAM-GON-1 giữ nguyên + S2).
- Trạm cũ vẫn nhận lệnh học khổ to_so 0 (S2); bill thật vẫn giao như thường.
