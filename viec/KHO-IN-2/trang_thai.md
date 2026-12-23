# KHO-IN-2 — trạng thái

## Bước 1 · đối chiếu bản chụp (23.12.2026)
- Nhánh: `viec/KHO-IN-2`, cây sạch. `git fetch origin viec/KHO-IN-2` → HEAD `6f0f522` · FETCH_HEAD `6f0f522` (bằng nhau, không kéo).
- `git log --oneline -3`:
  - `6f0f522 PHIEU: KHO-IN-2 — phiếu kho in đẹp, gọn (chủ quán 23.12: IN 1B A5, 2A giá chỉ phiếu nhận, 3A bố cục)`
  - `5193260 Merge pull request #260 from pos-tuquyduong/viec/KHUNG-GIO-2`
  - `5eaf080 GOP-KHUNG-GIO-2: chủ quán cài khung 8c03d717 + ghép main bc43ad4f + HEAD ĐÃ KIỂM`

## Ảnh hưởng (LUAT §9.1 — rà bằng grep tên thật)
- ĐỔI: khối in của `client/src/pages/Kho/XemPhieu.jsx` (tờ in mới `ToInPhieu`, vẽ qua portal vào `body` chỉ lúc in) · `inPhieuKho.css` (kiểu tờ in mới) ·
  `server/kho/duLieu.js` docPhieuNhap: phiếu nhận trả thêm `thanh_tien` từng dòng + `tong_tien` + `don_vi_gia` · `server/kho/tinh.js` KHOA_GIA thêm `thanh_tien`, `tong_tien`
  (nhân viên bị gỡ như mọi khoá giá — boGia).
- PHẢI GIỮ NGUYÊN: màn xem phiếu (khối `noiDung`), nút In / In thử, `POST /kho/phieu/:id/in` (đếm lần in), `docInPhieuKho` / `KHO_PHIEU_KHO` / số bản,
  bảng chốt kiểm kê `KiemKe.jsx` (dùng chung lớp `.kho-in` / `.kho-ban` cũ — các luật CSS cũ giữ nguyên), sổ kho, cách duyệt, giá vốn không ra phiếu xuất / phát sinh.
- Không kiểm được nhánh song song: `git ls-remote` và `gh` bị người gác chặn ([GIT-LENH], [B-CHUONGTRINH]) — ghi Phát hiện.
