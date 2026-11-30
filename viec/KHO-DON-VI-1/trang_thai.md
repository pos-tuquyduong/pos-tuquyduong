# KHO-DON-VI-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (30.11.2026)
- Nhánh: viec/KHO-DON-VI-1 · cây sạch
- HEAD 4758701 · FETCH_HEAD 4758701 (bằng nhau — không kéo)
- git log --oneline -3:
  - 4758701 PHIEU: KHO-DON-VI-1 — ghi nhanh da ghep GIAO-DIEN-4b + MATKHAU-1, buoc nang cap 040 — chat ban 43
  - a0a26da Ghep viec/GIAO-DIEN-4b (#115, gom ca MATKHAU-1 #114) vao viec/KHO-DON-VI-1 truoc khi may chay — chat ban 43
  - b5280a2 GIAO-DIEN-4b: chat ghep MATKHAU-1 b4088bc9, HEAD DA KIEM e165f2a1 — chat ban 43
- Có commit PHIEU: KHO-DON-VI-1 và commit GIAO-DIEN-4b trong lịch sử → đi tiếp.

## Bước 3 — kế hoạch
- Đã viết `ke_hoach.md`. Phiếu dặn "Chờ duyệt kế hoạch" → DỪNG ở bước 3, chờ chủ quán duyệt.
- Stop hook báo bộ kiểm đỏ (thu_BH2 G1 `bad revision cbbb809`, thu_NDAPI1 A2): kho nông thiếu lịch sử, không phải lỗi code. Đã `git fetch -q --unshallow
  origin viec/KHO-DON-VI-1` (chỉ tải lịch sử) → `npm test`: PASS 138 · FAIL 0 · CẢNH BÁO 1.

## Làm tiếp (30.11 — chủ quán duyệt kế hoạch: thùng gõ theo gam · kiểm kê / bàn giao có ô chọn)
- Bước 1 lần 2: nhánh viec/KHO-DON-VI-1, cây sạch, HEAD 9632b505 = FETCH_HEAD 9632b505 (không kéo).
  - 9632b505 KHO-DON-VI-1: ghi trang thai — unshallow, npm test xanh
  - 5a0efd36 KHO-DON-VI-1: ke hoach (cho duyet) + trang thai buoc 1
  - 4758701c PHIEU: KHO-DON-VI-1 — ghi nhanh da ghep GIAO-DIEN-4b + MATKHAU-1, buoc nang cap 040 — chat ban 43
- Bước 4: bài thử `cong_cu/thu_KHODONVI1.js` ĐỎ trên gốc 4758701 (1 đạt · 57 hỏng) — `bang_chung_do.txt`. SỐ CA 58.
- Bước 5: vá máy chủ + màn, build dist. Bài thử 58 đạt · 0 hỏng. `npm test` PASS 139 · FAIL 0 · CẢNH BÁO 1; `npm test -- --day-du` PASS 143 · FAIL 0 · CẢNH BÁO 1
  (cảnh báo 1 có sẵn từ trước — cùng số ở lần chạy 30.11 trước khi vá).
- Người gác chặn: [B-BIMAT-CHU] chạy bài thử chưa commit (bài có biến khoá ký JWT của máy chủ thử) và ghi file có chữ đó bằng bash → commit bài trước rồi chạy,
  ghi file bằng Edit (đúng luật skill); [B-PHANTICH] lệnh nối python + node / ls có `$'…'` → tách lệnh; [B-CD-VITRI] `cd client` giữa lệnh → cd đứng đầu.

## Chỗ vá → đột biến (viec/KHO-DON-VI-1/dot_bien.py — 29 đột biến, BẮT 29 · SỐNG 0, đối chứng xanh 58 / 58)
| Chỗ vá | Đột biến (ca bắt) |
|---|---|
| tinh.heSoVeLuu — so loại khối / thể tích | VS-bo-kiem-loai (T1f) |
| tinh.DON_VI_CO_BAN — hệ số g / kg | VS-nhan-chia-1000 (T1e) · VS-dao-ti-so (T1e) |
| tinh.heSoVeLuu — đơn vị hiện = he_so_doi | VS-bo-don-vi-hien (T2b) |
| tinh.donViChon — không lặp tên cùng nghĩa | VS-chon-lap-bi-danh (T1j) |
| quyCach.soLuu — có don_vi thì bỏ số màn gửi | VS-tin-so-man (T12) |
| quyCach.soLuu — dạng cũ chạy như hôm nay (K5) | BV-dang-cu (T10) |
| quyCach.soLuu — quy cách của ĐÚNG nguyên liệu | VS-quy-cach-khac-nl (T9a) |
| quyCach.dsBat — chỉ quy cách đang bật | VS-quy-cach-tat (T9c) |
| quyCach.soLuu — ô trống kèm don_vi = ô trống | VS-o-trong-thanh-0 (T14a) |
| quyCach.soLuu — thành phẩm / món có don_vi chặn | VS-thanh-pham-lot (T9e) |
| nhapHang.taoPhieuNhan — gọi soLuu | BV-doi-nhan (T12) |
| nhapHang — giá giữ đ / đơn vị lưu (A5) | VS-gia-theo-don-vi (T12) |
| phatSinh.taoPhatSinh — gọi soLuu | BV-doi-phat-sinh (T8b) |
| phatSinh — lô → nguyên liệu của lô | VS-lo-khong-theo-nl (T8c) |
| kiemKe.chinhTay — gọi soLuu | BV-doi-chinh-tay (T7a) |
| kiemKe.luuKiem — gọi soLuu | BV-doi-kiem-ke (T8e) |
| duong POST /quy-cach — QUAN_LY | BV-quyen-them-quy-cach (T4b) |
| duong PUT /quy-cach/:id — QUAN_LY | BV-quyen-sua-quy-cach (T4b) |
| quyCach.them — tên không trùng đơn vị của nguyên liệu | VS-ten-trung-don-vi (T5b) |
| quyCach.soQuyCach — số > 0 | VS-quy-cach-so-0 (T5c) |
| duong DELETE /nguyen-lieu — dọn quy cách | BV-xoa-mo-coi (T4f) |
| duong /ton — ganDonVi | BV-gan-don-vi-ton (T4e) |
| duong /phat-sinh/goi-y — kemDonVi | BV-gan-don-vi-phat-sinh (T14d) |
| duong GET /kiem-ke — kemDonVi | BV-gan-don-vi-kiem-ke (T8d) |
| chung.dongSo — màn gửi { so, don_vi } | VS-man-gui-so-da-doi (T13d) |
| chung.soSanh — nhiều / ít hơn | VS-xem-truoc-dao (T13b) |
| chung.doiGan — không lấy quy cách | VS-doi-gan-lay-goi (T13c) |
| ChonDonVi.jsx — nhánh vẽ | BV-chon-don-vi-null (T13j) |

Tên đột biến: VS-bo-kiem-loai · VS-nhan-chia-1000 · VS-dao-ti-so · VS-bo-don-vi-hien · VS-chon-lap-bi-danh · VS-tin-so-man · BV-dang-cu ·
VS-quy-cach-khac-nl · VS-quy-cach-tat · VS-o-trong-thanh-0 · VS-thanh-pham-lot · BV-doi-nhan · VS-gia-theo-don-vi · BV-doi-phat-sinh ·
VS-lo-khong-theo-nl · BV-doi-chinh-tay · BV-doi-kiem-ke · BV-quyen-them-quy-cach · BV-quyen-sua-quy-cach · VS-ten-trung-don-vi · VS-quy-cach-so-0 ·
BV-xoa-mo-coi · BV-gan-don-vi-ton · BV-gan-don-vi-phat-sinh · BV-gan-don-vi-kiem-ke · VS-man-gui-so-da-doi · VS-xem-truoc-dao · VS-doi-gan-lay-goi ·
BV-chon-don-vi-null
