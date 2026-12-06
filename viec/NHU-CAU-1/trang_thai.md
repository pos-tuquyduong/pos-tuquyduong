# NHU-CAU-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (06.12.2026)
- Nhánh: `viec/NHU-CAU-1`; cây sạch; `git fetch origin viec/NHU-CAU-1` được.
- HEAD = `e8ce3df`, FETCH_HEAD = `e8ce3df` (bằng nhau → không kéo).
- `git log --oneline -3`:
  - e8ce3df PHIEU: NHU-CAU-1 — chat ban 47 (chu quan duyet mau nhu cau 06.12 12:35)
  - 174d132 Merge pull request #159 from pos-tuquyduong/viec/TRAM-KHOA-1
  - 1f20a6b TRAM-KHOA-1: chat ban 47 soat lan cuoi, HEAD DA KIEM 46d2fa6b

## Bước 2–3
- Phiếu dặn **Chờ duyệt kế hoạch** → làm bước 1–3, commit, push, DỪNG. Kế hoạch ở `ke_hoach.md`.
- Kho mở NÔNG → `npm test` đỏ 3 bài so lịch sử git (thu_BH2 G1 "bad revision cbbb809", thu_SAOLUUDEM1 B3, thu_NDAPI1 A2), chưa sửa code nào.
  Đã `git fetch -q --unshallow origin viec/NHU-CAU-1` (chỉ tải lịch sử, không đổi file) → `npm test`: PASS 174 · FAIL 0 · CẢNH BÁO 1.
- Agent phụ (chỉ đọc) soát kế hoạch theo 4 câu. Đã sửa theo soát:
  - ảnh nhu cầu ≤ 23 KB theo khuôn `kho_anh_nguyen_lieu` (CẢ HAI bảng trong BACKUP_TABLES) thay vì đưa bảng ảnh vào BANG_KHONG_XUAT_EXCEL (backup.js:178 bắt hỏi chủ quán;
    ảnh 200 KB base64 vượt ô Excel);
  - router con có bộ đọc thân riêng, không require products.js (nhanAnh riêng tư → vòng nạp);
  - gộp thêm / sửa / thứ tự thành MỘT `PUT /nhu-cau` (bớt ~45 dòng);
  - thêm ca: A2h–A2j (màn danh sách, hộp chọn biểu tượng, hỏi xoá), A3d–A3h (tìm, báo lưu / lỗi, đầu cột, thẻ điện thoại, không thể chất, form Nhập thấy nhu cầu mới,
    hai người), A5f (ô số ngày);
  - thêm bài cũ phải đổi: thu_KHSP1 C3 + E1; ghi đường `GET /api/pos/products` (khoá dịch vụ) và khôi phục mang mã đã xoá vào K4.
- Commit + push kế hoạch, DỪNG chờ chủ quán duyệt (phiếu: "Chờ duyệt kế hoạch").

## Câu hỏi
- Q1 (Phạm vi): thêm `server/routes/nhuCau.js` (router con gắn trong products.js, products.js đang 462 dòng). Đề xuất: đồng ý. Chi tiết ở `ke_hoach.md` mục cuối.

## Duyệt kế hoạch (06.12.2026 14:15 — chat POS bàn 47, theo thư App KH `TRA_LOI_APPKH_GUI_POS_06122026.md` mục 2)
Kế hoạch ĐẠT, làm theo, với 4 chỉnh để khớp App KH (App đọc đúng các tên này):
1. **Mã biểu tượng = bộ của App** (App đã vẽ sẵn 6, sẽ vẽ thêm 3): `moon` · `blossom` · `flame` · `sun` · `swirl` · `drop` · `leaf` · `heart` · `tea` (9 mã, `BIEU_TUONG`).
   Gieo: ngu_ngon→moon · dep_da→blossom · am_bung→flame · tinh_tao→sun · bo_khi→swirl · giai_nhiet→drop. POS tự vẽ SVG cho 9 mã đó (màn POS), tên mã giữ đúng như trên.
2. **Hợp đồng:** `GET /menu` cấp ngoài `nhu_cau_ds[] { id, ten, anh, icon, thu_tu }` — trường tên là **`id`** (= mã chữ, vd `ngu_ngon`; KHÔNG lộ id số của bảng), CHỈ nhu cầu
   `hien`, đã xếp `thu_tu`. `anh` = đường ảnh như ảnh món (v21) hoặc null; `icon` = mã hoặc null. `data[].nhu_cau[]` = các `id` đang hiện. `data[].moi: bool`.
   Rỗng → `[]` (App ẩn khối). Số phiên bản: ghi 36 trong nhánh, chat đánh lại lúc gộp (tối nay lô iPhone lấy các số kế tiếp trước).
3. **Ảnh nhu cầu:** App vẽ tròn 64×64, cần lưu vuông ≥ 192×192 → giữ 320×320 ≤ 23 KB của kế hoạch (đạt).
4. **Q1 = đồng ý** thêm `server/routes/nhuCau.js` vào Phạm vi (chat ghi ở đây thay chủ quán — đúng tinh thần luật §3). Các mục "chỉ xác nhận" đồng ý (món tắt bán = `is_active = 0`,
   "Mới" theo giây, N ≤ 365).
Song song: QUYEN-RA-1 sẽ rà mọi `checkPermission` — quyền `chi_chu_quan` của việc này giữ nguyên tên. Xung đột `settings.js` / `AppKhachHang.jsx` chat ghép lúc gộp.
→ `/lam-viec NHU-CAU-1 tiep` (Opus).

