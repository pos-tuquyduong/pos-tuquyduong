# KHO-2c — trạng thái

## Bước 1 — đối chiếu bản chụp (16.12.2026)
- Nhánh: `viec/KHO-2c`; cây sạch.
- `git fetch origin viec/KHO-2c` → HEAD `0bbbfc7` · FETCH_HEAD `0bbbfc7` (bằng nhau → không kéo).
- `git log --oneline -3`:
  ```
  0bbbfc7 PHIEU: KHO-2c — sửa phiếu nhận hàng khi lô đã dùng một phần
  f0a7bce Merge pull request #234 from pos-tuquyduong/viec/GIO-O-1
  038b350 Merge pull request #233 from pos-tuquyduong/viec/SO-QUYET-DINH-8
  ```
- Có commit `PHIEU: KHO-2c` → đi tiếp.

## Bước 2–3
- Đã đọc phiếu, `QUYET_DINH_CHU_QUAN.md` mục Kho (dòng 31.10 KHO-2c, KHO-2b; dòng KHO-THE-1 1A), code `server/kho/duong.js`
  (`/phieu/:id/huy`, `/phieu/:id/sua`), `duLieu.js` (`huyPhieu`, `suaPhieu`, `loThanhPhamDaBiTru`, `conLaiTheoLo`, `ghiKho`, `docPhieu`),
  `nhapHang.js`, `kiemKe.js`, `loNguyenLieu.js`, `theNguyenLieu.js`, `client/src/pages/Kho/XemPhieu.jsx`, bài thử `thu_KHO2b.js` (E6, F6), `thu_KHOTHE1.js` (A5).
- Kế hoạch: `viec/KHO-2c/ke_hoach.md`. Phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** → commit, push, DỪNG.

## Phát hiện
- Phiếu nghiệm thu 5 ghi "không tự đổi giá nhập ở màn Nguyên liệu (luật 31.10)" — luật này đã được chủ quán ĐỔI ngày 01.12 (KHO-THE-1 1A: giá nhập + hạn
  của nguyên liệu theo lô nhận mới nhất — `QUYET_DINH_CHU_QUAN.md` dòng "Kho · KHO-THE-1 1A (đổi 31.10)", `server/kho/nhapHang.js` đầu file,
  `server/kho/loNguyenLieu.js` `capNhatGiaHan`). Sổ quyết định thắng → kế hoạch GIỮ hành vi KHO-THE-1 1A, không đụng. Ghi ở ke_hoach.md mục Q2.

## Soát kế hoạch (agent độc lập, chỉ đọc)
- 1 LỖI: thiếu ca huỷ phiếu ĐÃ sửa khi phần đã dùng nằm ở lô cũ (nghiệm thu 3) → thêm C9b + đột biến `VS-HUY-KHONG-CHUOI`, `phanDaDung` theo chuỗi ở cả huỷ lẫn sửa.
- NHẸ (đã đưa vào ke_hoach.md §9): chuỗi dùng `chuoiDon`; lô của phiếu = `kho_lo.phieu_id`; phiếu chờ giữ lô (phát sinh hết hạn) tính vào "đã dùng"; Q4 nói đủ
  mọi đường trả hàng về lô cũ; `tru_cuoi` lọc dòng chuyển; đăng ký bài mới trong `kiem_tra_truoc_khi_giao.js`; đột biến ranh giới theo biểu thức có sai số;
  ranh giới thành phẩm; thêm đột biến chia khác loại / `da_dung`.
- Không ra ngoài Phạm vi, không phạm Cấm (agent rà).

## Đang chờ
**CHỜ CHỦ QUÁN DUYỆT KẾ HOẠCH** (phiếu dặn). Câu cần xác nhận: Q1–Q4 trong `ke_hoach.md` §1 (Q4 nói đủ ở §9 mục 6).

## Làm tiếp (tiep) — 16.12.2026
- Bước 1: nhánh `viec/KHO-2c`, cây sạch; HEAD `4bdf455` · FETCH_HEAD `4bdf455` (bằng nhau). `git log --oneline -3`:
  ```
  4bdf455 PHIEU: KHO-2c — chat duyệt kế hoạch
  801537b KHO-2c: kế hoạch (chờ duyệt) + trạng thái
  0bbbfc7 PHIEU: KHO-2c — sửa phiếu nhận hàng khi lô đã dùng một phần
  ```
- Kế hoạch đã duyệt (phiếu, mục "Chat POS bàn 51 duyệt kế hoạch"): Q1 luật chung mọi phiếu có lô · Q2 giữ KHO-THE-1 1A · Q3 giữ giá vốn lịch sử · Q4 chấp nhận + Phát hiện.
