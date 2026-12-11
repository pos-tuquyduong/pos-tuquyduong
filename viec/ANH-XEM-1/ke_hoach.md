# ANH-XEM-1 — kế hoạch

## Phần 1 — chỗ dùng chung (A1)
- **A (chọn):** `client/src/utils/anh.js` MỚI (thuần, không nhập utils/api): `TRE_THU_HOI_MS`, `tenTepAnh`, `luuAnhVe` (dời nguyên từ Kho/chung.js,
  chung.js `export … from` lại — mọi chỗ nhập cũ không đổi), `khoiTuDataUrl` (data:…;base64 → Blob đúng byte), `taiAnhVe(anh, ten, layTep)`.
  `client/src/components/XemAnh.jsx` MỚI: `XemAnh` (hộp xem: nền tối, ảnh ≤ 96vw × 85vh giữ tỉ lệ, tên ảnh, ✕ / bấm nền / Esc đóng, nút Tải ảnh về) ·
  `BamXemAnh` (bọc ảnh nhỏ thành nút; chưa có ảnh → trả nguyên con, không bấm được) · `NutTaiAnh` (nút "Tải ảnh về" dùng ở hộp xem và cạnh ảnh).
  CSS `.xem-anh-*` ở index.css, z-index 9995 (trên hộp thoại ≤ 2000, thanh lưu 9000, hỏi PIN 9500 và nút chuông nổi 9990; dưới thông báo 10000).
  (Kế hoạch đầu ghi 9200, dưới hỏi PIN — vòng sửa 1 đổi 9995 vì chuông nổi 9990 đè; vòng sửa 2 hộp vẽ vào document.body bằng createPortal.)
  ~70 dòng. Rủi ro: XemAnh bị AnhMon.jsx nhập → KHÔNG được nhập utils/api (api.js đọc `import.meta.env` lúc nạp → bài thử dựng riêng AnhMon vỡ âm thầm;
  ANHTHE1 A3z canh). Vì vậy byte ảnh máy chủ lấy qua `layTep` do màn đưa vào (`api.taiTep`, có sẵn, không sửa api.js); ảnh data URL (nguyên liệu,
  hoá đơn, logo) tải được không cần `layTep`; ảnh blob ở máy (chưa lưu) → chỉ xem, không tải.
- **B:** XemAnh tự nhập utils/api. Ít dòng hơn (khỏi truyền `layTep` qua 8 chỗ gọi) nhưng phá luật A3z + vỡ bài dựng AnhMon → loại.
- Tên ở Kho/chung.js: `boDau` đang ở chung.js; utils/anh.js nhập ngược chung.js là vòng nhập → viết một dòng bỏ dấu riêng trong utils/anh.js (Phát hiện: `boDau` đã có 3 bản).

## Phần 2 — OAnhThe (A3) + 5 màn
- **A (chọn):** OAnhThe: ảnh bọc `BamXemAnh`; chủ quán có `<label>` "Đổi ảnh" / "Chọn ảnh" (ô file nằm trong nút, không trong ảnh) · "Xoá ảnh" như cũ ·
  `NutTaiAnh` khi có ảnh (mọi vai trò). Thêm prop `layTep`, OAnhCoDinh chuyển tiếp. 5 màn (HangThe, GoiNap, GiftCard, Settings quà, DanhSachMon nhóm)
  thêm `layTep={api.taiTep}` (3 màn CaiDat thêm `api` vào dòng nhập). ~20 dòng.
- **B:** đổi `anhTheApi` thêm `taiTep` — cấm sửa api.js → loại.

## Phần 3 — các chỗ khác (A2, A4)
- SanPham.jsx: bọc ô 72 px của AnhMonSua + ô 64 px của AnhMonMoi bằng `BamXemAnh` (2 dòng + 1 dòng nhập). Nút Tải ảnh về cũ GIỮ (ANH-TAI-1).
- AnhNguyenLieu.jsx: `AnhNho` thêm prop `xem` (tên) → bọc BamXemAnh; `KhoiAnh` bọc ảnh + `NutTaiAnh` khi ảnh đã lưu (id). TheNguyenLieu: đầu thẻ `xem`.
- XemPhieu.jsx: bỏ state `to` + `.kho-anh-to`; mỗi ảnh hoá đơn `BamXemAnh` + `NutTaiAnh` nhỏ. kho.css bỏ 2 dòng `.kho-anh-to`.
- NhuCau.jsx: trong bảng ảnh (đang có ảnh riêng) thêm ảnh 48 px `BamXemAnh` + `NutTaiAnh` (layTep = nhuCauApi? — không có; dùng `api.taiTep`, thêm nhập `api`).
- InvoiceSettings.jsx: logo bọc `BamXemAnh` (data URL) + `NutTaiAnh`.
- Lưới Kho › Món / Nguyên liệu / Tồn kho: GIỮ bấm thẻ = mở thẻ (xem to ở trong thẻ) — K5. (Vòng sửa 4: trong màn món, người KHÔNG có quyền "Sửa món, giá" trước đó không có ảnh nào → thêm AnhMonXem chỉ xem + tải.)
Ngân sách ~150 dòng code: ước 70 (chung) + 20 (OAnhThe + 5 màn) + ~35 (các chỗ khác) ≈ 125.

## Ca thử (`cong_cu/thu_ANHXEM1.js`) ↔ Nghiệm thu
Dựng thật bằng esbuild + bộ vẽ nhỏ có hook THEO TỪNG component (bung cả component con, giữ state theo vị trí) — bấm đi qua onClick thật.
- A1: X1 hộp xem: ảnh đúng src, tên, ✕ đóng, bấm nền đóng, bấm trong hộp KHÔNG đóng, Esc đóng (phím khác không), gỡ lắng nghe phím khi đóng;
  X2 CSS hộp: fixed + inset 0, ảnh max-width 96vw / max-height 85vh (vòng sửa 2: + min(85vh, 100dvh − 120px)), object-fit contain,
  z-index số nguyên > max(9500, chuông nổi) và < 10000 (vòng sửa 1; kế hoạch đầu ghi < 9500); cỡ thật đo bằng Chromium ở mục D (vòng sửa 1–3);
  X3 Tải ảnh về: đường máy chủ → gọi `layTep(đường)` đúng MỘT lần, lưu đúng blob trả về, tên `hang-kim-cuong.webp`, không canvas;
  data URL → không gọi layTep, byte giải mã = byte gốc, đúng loại; blob: (chưa lưu) → không có nút; lỗi → báo lỗi, không lưu.
  X4 chung.js vẫn xuất tenTepAnh / luuAnhVe / TRE_THU_HOI_MS = đúng hàm của utils/anh.js (cùng tham chiếu).
- A2: mỗi chỗ trong bảng (OAnhThe 5 loại qua 5 màn, OAnhCoDinh, AnhMonSua, AnhMonMoi, AnhNho đầu thẻ, KhoiAnh, AnhHoaDon, NhuCau, logo) bấm ảnh → hộp
  mở đúng ảnh; chưa ảnh → không có nút bấm (OAnhThe biểu tượng, AnhMonSua "Chưa có", KhoiAnh "Chưa có ảnh"); XemPhieu không còn `.kho-anh-to` (kho.css).
- A3: OAnhThe chủ quán: bấm ảnh KHÔNG đụng ô file (ô file nằm trong nút "Đổi ảnh"); chưa ảnh → "Chọn ảnh"; người khác: không Đổi / Xoá / ô file,
  vẫn có Tải ảnh về; chọn tệp qua nút → api.tai như cũ.
- A4: Tải ảnh về cạnh ảnh: OAnhThe, KhoiAnh, AnhHoaDon, NhuCau, logo; byte lưu đúng; ai xem được thì có nút.
- A5 (K5): BanHangMoi.jsx không nhập XemAnh / BamXemAnh (thẻ món giữ `onClick` thêm giỏ — ANHTHE1 A4h canh); AnhMon default + AnhTab không đổi
  (không nút); lưới Kho › Món / Nguyên liệu / Tồn kho: AnhNho không `xem` → không nút (bấm thẻ vẫn mở thẻ).
Đường song song: OAnhCoDinh → OAnhThe (chuyển `layTep`); 3 chỗ dùng AnhNho; hai ô ảnh món (sửa / thêm). Đột biến VS-/BV- từng vế trong `dot_bien.py`.
Bài cũ dính: ANHTHE1 (OAnhThe — dò `type="file"` vẫn còn trong nút), ANHAPP1, ANHTAI1 (chung.js re-export), DONHOP1 (D11 chèn `.kho-anh-to` → đổi sang
`.xem-anh-nen`: bản mới ĐỎ trên gốc vì lớp chưa có — bài sửa thường, có `SỐ CA`), DTDINH1 (đếm lớp phủ ≥ 6: bỏ một, thêm một — giữ nguyên).
