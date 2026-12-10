# HUY-LIEN-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/HUY-LIEN-2 · cây sạch
- HEAD 6483142 · FETCH_HEAD 6483142 (bằng nhau — không kéo)
- git log --oneline -3:
  - 6483142 PHIEU: HUY-LIEN-2 đợt B — hộp Huỷ đơn biết trước cách huỷ đơn giao + Huỷ đã hoàn tiền ngoài máy (chờ duyệt kế hoạch)
  - f17fa62 Merge pull request #194 from pos-tuquyduong/viec/WALLET-2
  - 5b43c06 WALLET-2: chat ban 48 — HEAD DA KIEM a92bcc6c
- Phiên `tiep` 10.12 (B6): mở với HEAD 300d6b61; hook mở phiên kéo tới 048d215c. Bước 1: nhánh viec/HUY-LIEN-2, cây sạch, HEAD 048d215c · FETCH_HEAD 048d215c
  (bằng nhau — không kéo thêm). git log --oneline -3:
  - 048d215c PHIEU: HUY-LIEN-2 — chủ quán duyệt kế hoạch 10.12 (đồng ý tất cả đề xuất)
  - 300d6b61 HUY-LIEN-2: trạng thái — kết quả --day-du và cổng tĩnh
  - bd5476c2 HUY-LIEN-2: bằng chứng đỏ, trạng thái B1–B5, kế hoạch phần B6 (chờ chủ quán duyệt)

## Tiến độ
- Bước 2: đọc phiếu, CLAUDE.md, KHUON_LOI.md, code giaoHang.js / orders.js (huỷ, hoanVi, GET /:id) / donQuay.js / doiSoat.js / donThu.js / pinChuQuan.js /
  HopHuyDon.jsx / Orders.jsx / DoiSoat.jsx / api.js (số dòng ghi trong ke_hoach.md).
- Bước 3: viết ke_hoach.md; agent phụ chỉ đọc soát 4 câu → 9 ý bổ sung, máy kiểm lại từng ý trên code rồi ghép vào mục "Bổ sung sau soát kế hoạch".
- Kho mở từ bản chụp NÔNG: 3 bài chạy thật (thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1) đỏ vì thiếu commit cũ (cbbb809). Đã `git fetch -q --unshallow origin viec/HUY-LIEN-2`
  (chỉ tải lịch sử, không đổi file) → `npm test`: PASS 205 · FAIL 0 · CẢNH BÁO 1.
- **DỪNG — việc TIỀN, chờ chủ quán duyệt kế hoạch + trả lời 4 câu hỏi (cuối ke_hoach.md).** Chưa sửa code, chưa viết bài thử.
- 08.12 15:14 chủ quán DUYỆT kế hoạch (phiếu mục "## Chủ quán trả lời kế hoạch", commit 53c24762): 4 câu OK; câu 4 mở rộng thành B6 (Cần duyệt) — B6 là
  việc tiền: bổ sung kế hoạch rồi dừng chờ duyệt lại.
- B1–B5 XONG (mã + bài thử + đột biến) — chi tiết dưới. B6: kế hoạch ở cuối `ke_hoach.md` ("## Phần B6"), **DỪNG chờ chủ quán duyệt phần B6.**

## B1–B5 — đã làm
| Nghiệm thu | Chỗ vá | Ca thử | Đột biến |
|---|---|---|---|
| B1 một hàm `cachHuyDon` (màn + cổng) | `server/utils/giaoHang.js` (`cachHuyDon`, `kiemHuyDonGiao` gọi nó, nhóm trạng thái dùng chung) · `donQuay.ganThongTinDon` gắn `giao.cach_huy` theo người xem · `orders.js` GET danh sách / chi tiết truyền `req.user` | A0–A1z, A12–A16c | VS-CACH-BO-DOI-TAI-XE · VS-CACH-DA-DONG-CON-HUY · VS-DUOC-QUAN-LY · BV-KIEM-CHEP-DIEU-KIEN · BV-KIEM-HUY-CHUYEN · BV-CACH-HUY-THAN-LOI · BV-KIEM-KHAC-NHANH · VS-KIEM-QUAN-LY-HOAN · VS-KIEM-HOAN-LA · BV-CACH-HUY-DANH-SACH · VS-CACH-HUY-KHONG-VAI-TRO · BV-HUY-CHUYEN-DA-DONG |
| B2 hoàn ngoài máy — chỉ chủ quán + PIN, máy chủ tính số | `giaoHang.kiemHoanNgoaiMay` (trước giao dịch: quyền → cách → đơn đúng nhánh → PIN) · `orders.js` route huỷ + `hoanVi` ghi cột `cach` · bước `075_hoan_ngoai_may.js` | C1–C1c, C2, C3–C3d, C4–C7c, C9, C10 | BV-CHI-CHU-QUAN · BV-PIN · VS-PIN-TRUOC-QUYEN · VS-PIN-TRUOC-NHANH · BV-KIEM-TRUOC-GIAO-DICH · BV-CACH-CK · VS-SO-TIEN-CHI-TIEN-MAT · BV-HOAN-NGOAI-TRUYEN · VS-MAC-DINH-CACH |
| B2 hộp Huỷ đơn theo cách huỷ (chuỗi huỷ chuyến + huỷ đơn, chọn đồ đã pha, đổi nhánh giữ chữ) | `HopHuyDon.jsx` (viết lại) · `api.js` `buildApiError` chép `cach_huy` · `Orders.jsx` truyền `giao` + `moSuCo` | B0–B10, B2h, B3b, B7b | VS-CHUOI-GOI-LAI · VS-CHUOI-QUEN-BUOC-1 · VS-DOI-NHANH-XOA-CHU · BV-DOI-NHANH · BV-HOP-KHONG-DUOC · VS-HOP-PIN-LUON-TIEN-MAT · BV-API-CACH-HUY |
| B3 chữ "Xử lý sự cố" (hết "Báo sự cố") + nút "Xử lý sự cố →" mang lý do | `giaoHang.js` hai câu lỗi · `HopHuyDon.jsx` nhánh xu_ly_su_co · `Orders.jsx` `moSuCoTuHuy`, `openDamageModal(order, ghiChu)`, biến `coQuyenSuCo` | B5, B11–B11c, D1, A15 | BV-SU-CO-CON-NUT-HUY · BV-NUT-SU-CO · VS-SU-CO-MAT-GHI-CHU · BV-CHU-BAO-SU-CO |
| B4 Đối soát + két tách theo cách | `doiSoat.js` (`tienTheoSo` trừ đúng sổ, `tongHop` thêm `hoan_chuyen_khoan`) · `donThu.js` (két chỉ tính `cach = 'tien_mat'`) · `DoiSoat.jsx` dòng hoàn CK | C2b (ngày / tuần / tháng — tiền mặt 150.000 ≠ CK 75.000), C2c, D2 | VS-DOISOAT-CK-KHONG-TRU · BV-DOISOAT-LOC-CACH · BV-DOISOAT-CK · BV-DONTHU-LOC-CACH · BV-DOISOAT-MAN |
| B5 bài thử + đột biến | `cong_cu/thu_HUYLIEN2.js` (83 ca, trong bộ kiểm) · `viec/HUY-LIEN-2/dot_bien.py` (37 đột biến, có đối chứng, `--cay-goc`) | — | — |

- Bằng chứng đỏ: `bang_chung_do.txt` — cây gốc 53c24762 + bài của HEAD: thu_HUYLIEN2 3 đạt · 76 hỏng; DONGOP1 C9 đỏ; QUYENRA1 T3g đỏ. Sau vá: 83 · 80 · 77 đạt, 0 hỏng.
- Đột biến: `python3 viec/HUY-LIEN-2/dot_bien.py` → ĐỐI CHỨNG XANH (83 đạt · 0 hỏng) · TỔNG 37 · BẮT 37 · SỐNG 0 · HỎNG 0 · LẠC 0.
  Lần chạy đầu: 34/37 — lọt VS-DOISOAT-CK-KHONG-TRU (C2b hai khoản cùng 75.000 che lỗi trừ nhầm sổ → thêm khoản tiền mặt thứ hai, C1c), lọt BV-NUT-SU-CO (B11c chỉ
  soi `moSuCo={` → soi đúng biểu thức), lạc VS-PIN-TRUOC-QUYEN (C3 quản lý gửi PIN ĐÚNG nên kiểm PIN trước quyền không tốn lượt → gửi PIN sai).
- Bài cũ sửa (bài sửa thường, ĐỎ trên gốc — LUAT §6.7 / §6.8): `thu_DONGOP1.js` C9 thêm `cach_huy` vào danh sách trắng khối giao (trường phiếu thêm);
  `thu_QUYENRA1.js` T3g soi biến `coQuyenSuCo` (cùng biểu thức vai quản lý VÀ `manage_orders`) + nút dùng biến — điều kiện gom một chỗ cho nút ở chi tiết và lối
  "Xử lý sự cố →" của hộp Huỷ đơn (K4 một vị từ).
- `node kiem_tra_truoc_khi_giao.js --day-du` (trên mã commit 7a9304e5; sau đó chỉ đổi tài liệu viec/): PASS 210 · FAIL 0 · CẢNH BÁO 1 (cảnh báo cũ
  `packages.js:196` route GET có lệnh ghi — ngoài Phạm vi).
- Cổng `node tu_chay/cong.js tinh . f17fa62e HEAD viec/HUY-LIEN-2`: chỉ đỏ A20 (chưa soát bảo mật) + A19 (chưa ghi HEAD ĐÃ KIỂM) — hai bước cuối phiếu, làm sau
  B6 (soát bảo mật + /ra-soat cả nhánh một lần). `cong.js chay` chạy cùng lúc đó.
- Sửa ngoài kế hoạch (vòng tự rà): ô PIN của hộp nằm NGOÀI khung có `stopPropagation` → bấm vào ô PIN lan ra lớp nền đóng cả hộp; đã dời vào trong khung.

## Câu hỏi
- 4 câu của kế hoạch B1–B5: chủ quán đã trả lời (OK cả 4).
- **Phần B6 chờ duyệt** — 3 câu cuối `ke_hoach.md` ("### Câu hỏi B6", có đề xuất sẵn): (1) ai được "Gửi chủ quán duyệt" = người có quyền Huỷ đơn
  (`cancel_order`) · (2) duyệt mà đơn đã đổi → yêu cầu "Hết hiệu lực", đơn giữ nguyên · (3) ngân sách vượt ~220 dòng code cho B6.

## Chưa kiểm (máy không kiểm được — nói thẳng)
- Cổng trong giao dịch của route huỷ `hoan_ngoai_may` mà đơn KHÔNG giao (`orders.js`, nhánh `!huyGiao` → 409): chỉ tới được khi thẻ giao bị xoá giữa bước kiểm
  trước giao dịch và giao dịch (đua) — chưa dựng được ca tất định, không có đột biến. Vế cùng loại của `kiemHuyDonGiao` (đơn đổi nhánh) có ca A16–A16c.
- Ô PIN nằm trong khung hộp (bấm ô PIN không đóng hộp): bài dựng hộp bằng bộ hook tối giản, không có sự kiện DOM lan ra lớp nền — cần thử tay.
- Giao diện trên điện thoại thật (3 thao tác cho chủ quán thử, mục báo cáo).

## Phát hiện
- `server/routes/backup.js:147` nhãn bảng "Hoàn tiền mặt khách lẻ" và chú thích `server/nang_cap/025_huy_don.js:3` sẽ nói thiếu khi sổ có khoản chuyển khoản — ngoài Phạm vi, không sửa.
