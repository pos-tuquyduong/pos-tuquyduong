# ANH-THE-1 — kế hoạch (cách 1 của chủ quán: ảnh lớn 200 KB, `pos_anh_the` ở BANG_KHONG_XUAT_EXCEL)

## Phần 1 — Cửa máy chủ (A2): ở đâu?
- **A. Một route nhỏ mới `/api/pos/anh-the`** — cần gắn ở `server/index.js` → NGOÀI Phạm vi. Loại.
- **B (chọn). Một hàm `gan(router, loai, …)` trong `server/utils/anhThe.js`, gọi MỘT dòng ở mỗi route sẵn có** (`goi-nap.js`, `gift-card.js`, `tiers.js`,
  `products.js`). Luật (cổng chủ quán `chi_chu_quan`, kiểu thật theo byte, trần `GIOI_HAN_ANH`, phiên bản băm) nằm MỘT chỗ; mỗi route chỉ 1 dòng gọi.
  ~75 dòng utils + ~10 dòng gắn. Không chép số: `GIOI_HAN_ANH`, `DO_DAI_PHIEN_BAN`, `CACHE_ANH`, `loaiAnh` lấy từ `utils/anhMon.js`.
- Cổng ghi: `authenticate` + `checkPermission('chi_chu_quan')` (khuôn ảnh nhu cầu NHU-CAU-1) — không PIN (ảnh không đổi tiền / giá / luật bán; PIN của ba màn
  bảo vệ lối "trả ít → vào nhiều", ảnh không đụng).
- Danh sách có `anh`: hàm `kemAnh(csdl, loai, ds)` MỘT câu `SELECT ma, phien_ban FROM pos_anh_the WHERE loai = ?` (không du_lieu); gắn ở HANDLER của route
  quầy, KHÔNG sửa `dsGoiBat` / `menhGiaBat` (App KH dùng — luật "không đưa ảnh ra App KH").
- `nhom`: URL mang MÃ nhóm (`/nhom/:ma/anh`, như mọi route nhóm), bảng lưu `pos_nhom_mon.id`. Xoá nhóm → xoá ảnh CÙNG giao dịch (lý do: nhóm là xoá cứng,
  để ảnh mồ côi thì ảnh nằm mãi trong kho mà không màn nào xoá được; `id` AUTOINCREMENT nên không bị nhóm khác thừa kế).
## Phần 2 — Sao lưu (A1, chủ quán duyệt cách 1)
- `pos_anh_the` vào `BANG_KHONG_XUAT_EXCEL` (lý do ghi cạnh) → danh sách 3 → 4 bảng; sửa ĐÚNG dòng danh sách ở `thu_SAOLUU2.js` (D2e/D2f/D2g/D2h),
  `thu_NHUCAU1.js` (SL2), `thu_KHOGON2.js` (B5a) — vẫn so BẰNG. Bài sửa thường §6.8 (đỏ trên gốc, xanh trên mới), KHÔNG vào `## Bài thử cũ sửa`.
## Phần 3 — Giao diện (A3, A4, A7)
- **A. Component riêng ở `components/`** → NGOÀI Phạm vi. **B (chọn):** `AnhMon.jsx` (trong Phạm vi) thêm `OAnhThe` (ô tròn `.nc-anh-tron` dùng lại; chủ quán bấm → chọn
  ảnh → `thuNhoAnh(…, ANH_MON)` có sẵn ở `Kho/anh.js` → PUT; nút Xoá; không phải chủ quán chỉ xem) + `AnhTab` (ảnh nhỏ cho tab nhóm, lỗi → hình ly) + prop `bieuTuong`
  cho `AnhMon` (chưa ảnh → biểu tượng ví / quà / thẻ thay hình ly). `api.js`: `anhTheApi` một khuôn. Ba màn Cài đặt: mỗi dòng 1 `<OAnhThe>`. `BanHangMoi`:
  3 loại thẻ dùng `<AnhMon bieuTuong>` trong `bh-hinh` như thẻ món; tab nhóm đọc `GET /products/nhom` (anh).
- Hộp sửa nhóm của Kho (`DanhSachMon.jsx`) NGOÀI Phạm vi → Câu hỏi 2 (đã ghi); phần còn lại của A7 vẫn làm.
## Ca thử ↔ Nghiệm thu (cong_cu/thu_ANHTHE1.js)
A1 bảng+khoá+CHECK 4 loại, 071 chạy lặp · 4 bảng ở danh sách không xuất Excel, không ở BACKUP_TABLES · A2 × 4 loại: ghi/thay/xoá, 404 mã lạ, 403 quản lý+nhân viên, 401,
400 ảnh giả (đuôi .jpg / PDF / WAV / thân rỗng), 413 (200 KB+1) + 200 (đúng 200 KB), GET công khai 200 + Content-Type thật + nosniff + immutable, sai phiên bản 404,
bản cũ 404 sau khi thay, danh sách có `anh` (null → đường dẫn) · SQL của danh sách không chứa du_lieu · kho lỗi → 503 · A3/A4 render (esbuild + renderToStaticMarkup):
OAnhThe chủ quán có input+Xoá, người khác không; thẻ chưa ảnh có biểu tượng, có ảnh có `<img>`; nguồn BanHangMoi dùng ảnh cho 3 loại · A7 nhóm: GET /nhom có `anh`,
xoá nhóm có ảnh → hết dòng ảnh; xoá nhóm còn món → 409 và ảnh còn nguyên · K5 (luồng hợp lệ KHÔNG bị chặn): ảnh món PUT/GET cũ, PUT /goi-nap/:id, PUT /menh-gia/:id,
DELETE /tiers/:id, PUT/DELETE /nhom/:ma, GET /nhom/ban-chay vẫn chạy; App KH `/api/kh/goi-nap` không có `anh` · đường song song (K4): 4 loại cùng khuôn — vòng lặp
trên cả 4, đột biến phá từng vế.
## Ngân sách
Code ~190 dòng (máy chủ ~95, giao diện ~95) — đúng ~180 của phiếu; thử >250 (4 loại × 3 vế + render): ghi lý do ở báo cáo.
## Phần 4 — Ô ảnh nhóm ở Kho (A7, Câu hỏi 2 đã trả: phương án 2 — chat bàn 47, 07.12 14:45)
- **A (chọn). Chỉ `Kho/DanhSachMon.jsx`:** màn đọc thêm `GET /products/nhom` (đã có `anh`), dựng bản đồ mã nhóm → ảnh bằng ĐÚNG biểu thức của `BanHangMoi.jsx`
  (khoá = mã, chỉ nhóm có ảnh); tải lại mỗi khi `dl` đổi. Hộp sửa nhóm (nhóm ĐÃ có — `nhomSua`) có MỘT `<OAnhThe api={anhTheApi} loai="nhom" ma={mã}>` (dùng lại
  ô ảnh của 3 màn Cài đặt), `laChu = user?.role === 'owner'` (cùng khuôn HangThe), đổi xong cập nhật bản đồ. Nhóm mới (chưa có mã) → không ô ảnh. ~8 dòng.
- **B. Thêm `anh` vào `/kho` (`server/kho/duLieu.js:69`)** — ngoài Phạm vi, và nguồn nhóm thứ hai sẽ phải kèm ảnh mãi. Loại.
- Ca thử (thu_ANHTHE1, dựng thật bằng bộ hook giả `chayMan`): A7i chủ quán mở ✎ nhóm có ảnh → đúng một ô ảnh `nhom`, mã nhóm, đúng ảnh, `laChu` · A7j nhóm không ảnh
  → ảnh null · A7k đổi / xoá ảnh → ô đổi theo, nhóm khác giữ · A7l quản lý → chỉ xem · A7m "+ Nhóm mới" → không ô ảnh · A7n màn gọi `GET /products/nhom`.
  K5: các bài cũ dựng `DanhSachMon` (thu_KHOMON1, GONMENU1/2, QUYENRA1, XOAMON1, TOPPING2, KHOTOPPINGHIEN1) phải vẫn xanh — lời gọi mới có `.catch`.
