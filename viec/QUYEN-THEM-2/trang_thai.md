# QUYEN-THEM-2 — trạng thái

## Bước 1 — đối chiếu bản chụp (24.12.2026)
- Nhánh: `viec/QUYEN-THEM-2` · cây sạch (git status --short rỗng).
- HEAD = 2a58ef9 · FETCH_HEAD (origin/viec/QUYEN-THEM-2) = 2a58ef9 → bằng nhau, không kéo.
- `git log --oneline -3`:
  ```
  2a58ef9 PHIEU: QUYEN-THEM-2 — xin duyệt đích danh cho phiếu kho + huỷ đơn giao khách chưa tài khoản
  28c4dbf Merge pull request #261 from pos-tuquyduong/viec/QUYEN-THEM-1
  27dbb59 QUYEN-THEM-1: trang_thai — ghép main 7b90b33d6, HEAD ĐÃ KIỂM 9e50a7f23
  ```
- Có commit `PHIEU: QUYEN-THEM-2` (2a58ef9) — mốc của việc.

## Bước 2–3 — đọc + kế hoạch
- Phiếu dặn: lần chạy đầu đọc + `ke_hoach.md` rồi DỪNG (việc phân quyền / duyệt — CHỜ DUYỆT KẾ HOẠCH).
- Kế hoạch: `ke_hoach.md`. Ảnh mẫu màn: `anh_mau.png` (dựng từ `anh_mau.html`, không phải màn thật).
- Người gác chặn trong lượt đọc (đã làm theo, không lách): `git ls-remote` (GIT-LENH) · `grep -r` từ gốc kho đọc `.replit` (B-BIMAT-CHU → trỏ vào thư mục con)
  · `xargs` / `sh -c` (B-CHUONGTRINH) · `gh` (B-CHUONGTRINH). Hệ quả: CHƯA rà được nhánh `viec/*` đang mở (số bước nâng cấp) — ghi ở kế hoạch §8.

## Soát kế hoạch (agent chỉ đọc, 4 câu)
- Ngoài Phạm vi: không. Cách ngắn hơn: gắn người duyệt ở `kemDienBien` (`kho/duong.js:284`) — ĐÃ NHẬN vào kế hoạch §4b/§5 (bỏ sửa 3 hàm tạo + vòng require).
- Ca thiếu: đỏ trên gốc, DH vượt hạn mức lúc tạo, khoá quản lý cho huỷ đơn, PX thiếu kho + CHON, khôi phục sao lưu cũ — ĐÃ THÊM §6.
- Đường sót: quản lý không được chọn vẫn tự huỷ thẳng (`utils/giaoHang.js:451–452`) — ĐÃ ĐỌC LẠI, đúng → §9 câu 4 hỏi chủ quán.
  Lời lỗi `utils/giaoHang.js:485` còn "Gửi chủ quán duyệt" → §5 mục 8. `ghiNguyenLieu.js:54` tạo phiếu nhận (luôn tự duyệt) → bổ sung bảng §1.

## Câu hỏi
(không còn — 4 câu ở `ke_hoach.md` §9 chủ quán đã trả lời 24.12 21:09 theo đúng đề xuất của máy, ghi ở `phieu.md` mục "Chủ quán duyệt kế hoạch")

## Lượt 2 (`tiep`, 24.12.2026)
- Kéo `git pull --ff-only` tới a7d2607 (commit PHIEU ghi lời duyệt). Làm theo đúng 4 đề xuất đã duyệt:
  1. bản mẫu thêm nhánh B6 "Gửi duyệt" (7f03b83 — `bash ban_mau_pos/chay_thu.sh` 432 → 448 đạt · 0 hỏng);
  2. chữ "Gửi duyệt" (hộp Huỷ đơn + lời 403 của `utils/giaoHang.js`);
  3. đơn đặt hàng vượt hạn mức chỉ gửi chủ quán, chọn quản lý → 400 NGUOI_DUYET_SAI (ca N3b);
  4. quản lý không được chọn vẫn tự huỷ thẳng khi Cài đặt "Quản lý hoặc chủ quán" (giữ như cũ — HUYLIEN2 E6c/E6d, E7c vẫn xanh).
- Commit: 7f03b83 (bản mẫu) · d87d543 (máy chủ) · 83dc699 (màn + `client/dist`) · 770853b (bài thử + đột biến + bằng chứng) · e961e50 (ảnh).
- Người gác chặn trong lượt 2 (làm theo, không lách): chạy thẳng bài thử có chữ bí mật của JWT (B-BIMAT-CHU → chạy qua `npm test` / `dot_bien.py`) ·
  lệnh python nhiều phần (B-PHANTICH → tách script ra tệp nháp) · `git fetch --deepen` (GIT-KEO) · công cụ đọc bộ nhớ (CC-LA).

### Ảnh hưởng (LUAT §9.1) — khớp `ke_hoach.md` §2
**ĐỔI:**
- Bảng `kho_phieu` + cột `nguoi_duyet_chon TEXT` (bước `server/nang_cap/104_chon_duyet_phieu.js`, chỉ THÊM, `themCot`; NULL = như hôm nay). Số 104 là SỐ TẠM (phiếu mục 3).
- `server/viec/tinh.js`: `LOAI_CHON` + `phieu_kho`, `huy_hoan_ngoai_may`; vị từ `CHON` dời từ `viec/duLieu.js` về đây (thuần) để `kho/duLieu.js` dùng CÙNG câu.
- `server/kho/duong.js` `ganNguoiDuyet` (gọi trong `kemDienBien` — các cửa tạo phiếu PX / PS / ĐH đi qua đó) · `server/kho/duLieu.js` `duyetPhieu`
  (403 NGUOI_DUYET_KHAC trước phép thiếu kho), `tuChoiPhieu` (CHON trong câu ghi), `viSaoKhongDoi`, `dsChoDuyet` (hộp Cần duyệt + chuông lọc CHON).
- `server/viec/duLieu.js` `xinHuy` ghi người duyệt qua `chonNguoiDuyet` có sẵn (QUYEN-THEM-1) · `server/viec/duong.js` GET `/nguoi-duyet?loai=huy_hoan_ngoai_may`
  rỗng cho vai không có quyền Huỷ đơn.
- Mã lỗi MỚI `CAN_CHON_NGUOI_DUYET` (409 — màn tự mở hộp chọn, người dùng không thấy lời). Dùng lại: `NGUOI_DUYET_SAI` (400), `NGUOI_DUYET_KHAC` (403).
- Màn: `HopHuyDon.jsx` (ô "Gửi ai duyệt" + nút "Gửi duyệt"), `pages/Kho/guiPhieu.jsx` MỚI (`useGuiPhieu` gửi kèm `hoi_nguoi_duyet: 1`, 409 → hộp
  `HopGuiDuyet` có sẵn → gửi lại CÙNG `ma_gui` + `nguoi_duyet`; `duyetDuocPhieu`), 4 màn gửi phiếu (PhaChe, DatHang, PhatSinh, TheNguyenLieu), XemPhieu
  ("Chờ <người> duyệt", nút Duyệt / Từ chối chỉ cho người được gửi + chủ quán), số trên tab Phiếu (`index.jsx`). Đã dựng lại `client/dist` (`index-WScAGtyt.js`).

**PHẢI GIỮ NGUYÊN (có ca):**
- In lại gift / Chỉnh ví / Huỷ gift (QUYEN-THEM-1 147 ca xanh; G8 danh sách trắng so BẰNG 5 loại).
- Phiếu tự duyệt (quản lý, chủ quán, ô "xuất không cần duyệt", phiếu nhận): không hỏi, không gắn người — QUYENTHEM2 K5-2a…K5-2d.
- Phiếu CŨ (không gửi ai) → mọi người đủ quyền vẫn thấy + duyệt được — K5-3; yêu cầu huỷ CŨ → HUYLIEN2 E5a (dữ liệu cũ dựng bằng `nguoi_duyet_chon = NULL`).
- DH vượt hạn mức chỉ chủ quán · `TU_DUYET` (KHO2a D3/D12) · phiếu đã duyệt → 409 (K5-7) · PX thiếu kho lúc duyệt → 409 cho đúng người (K5-4b, KHOGON2 A3d3).
- Hộp Huỷ đơn: lý do, PIN chủ quán, PIN duyệt quản lý, đồ đã pha, "Đã gửi, chờ duyệt (còn n phút)" — HUYLIEN2 156 ca xanh.
- Phần IN phiếu kho: không đụng (`git diff 2a58ef9^ HEAD -- client/src/utils/inPhieu.js` rỗng; XemPhieu chỉ đổi khối nút duyệt).
- `/api/kh`: không đụng (`git diff --stat 2a58ef9^ HEAD -- server/routes/kh server/middleware/khachAuth.js HOP_DONG_API_KH.md` rỗng).
- Sao lưu / khôi phục: `kho_phieu` xuất nguyên bảng; tệp sao lưu cũ thiếu cột → `cot_bo_qua` → NULL = như hôm nay (đọc `routes/backup.js`, CHƯA có ca).
- Tin đẩy: câu quét `SQL_PHIEU_CHO` không đổi; người nhận đi theo `tomTat` (đã lọc CHON).

### Bài thử — bằng chứng đỏ (`bang_chung_do.txt`, cây `git archive 2a58ef9^` + bài bản HEAD, như cổng A11)
| Bài | Gốc | HEAD | SỐ CA |
|---|---|---|---|
| `cong_cu/thu_QUYENTHEM2.js` (MỚI) | 12 đạt · 49 hỏng | 68 · 0 | 68 |
| `thu_QUYENTHEM1.js` (G8 — LUAT §6.7) | 146 · 1 | 147 · 0 | 147 |
| `thu_HUYLIEN2.js` (B6, E10*, E5a0 — §6.8) | 148 · 8 | 156 · 0 | 156 |
| `thu_KHO2a.js` (D5b) | 86 · 1 | 87 · 0 | 87 |
| `thu_KHO2b.js` (A6c) | 80 · 1 | 81 · 0 | 81 |
| `thu_KHOGON1.js` (C0) | 145 · 1 | 146 · 0 | 146 |
| `thu_KHOGON2.js` (A3d0, D2a2) | 95 · 2 | 97 · 0 | 97 |
| `thu_PHACHEGON1.js` (B0b) | 77 · 1 | 78 · 0 | 78 |
| `thu_HUONGDANPHA1.js` (B0b) | 80 · 1 | 81 · 0 | 81 |
| `thu_KHODONVI2.js` (P0) | 128 · 1 | 129 · 0 | 129 |

Không mục `## Bài thử cũ sửa`: cả 9 bài cũ đều có ca ĐỎ trên gốc (LUAT §6.8–6.9).

### Đột biến (`python3 viec/QUYEN-THEM-2/dot_bien.py`) — 33/33 BẮT, đối chứng hai bài xanh (QUYENTHEM2 68 · 0, HUYLIEN2 156 · 0)
| Chỗ vá | Đột biến |
|---|---|
| `viec/tinh.js` LOAI_CHON + CHON | BV-LOAI-CHON · VS-CHON-CHU · VS-CHON-NULL |
| bước nâng cấp 104 | BV-NANG-CAP |
| `kho/duong.js` ganNguoiDuyet + từ chối truyền vai | BV-PK-GAN · BV-PK-MACDINH · BV-PK-KIEM · BV-PK-TRANG-THAI · BV-PK-HOI · VS-PK-HOI-LUON · VS-PK-DH-CHU · BV-PK-TUCHOI-VAI |
| `kho/duLieu.js` duyệt / từ chối / hộp | BV-PK-DUYET-CHON · VS-PK-DUYET-SAU-KHO · VS-PK-CHU-BI-CHAN · BV-PK-TUCHOI-CHON · VS-PK-VISAO-409 · BV-PK-HOP |
| `viec/duLieu.js` xinHuy | BV-HUY-CHON · BV-HUY-KIEM · VS-HUY-BO-NGUOI |
| `viec/duong.js` GET /nguoi-duyet | BV-NGUOIDUYET-QUYEN |
| `pages/Kho/guiPhieu.jsx` | BV-UI-HOI · VS-UI-GUI-LAI-HOI · BV-UI-HUY-NULL · BV-UI-HOP · BV-UI-DUYET-DUOC |
| 4 màn gửi phiếu / XemPhieu / tab | BV-UI-PHA-CHE · BV-UI-XEM-NUT · BV-UI-SO-TAB |
| `components/HopHuyDon.jsx` | BV-UI-HUY-NGUOI · BV-UI-HUY-O · VS-UI-HUY-TAI-LUON |

- Vòng đầu 31/33: BV-PK-TUCHOI-VAI đỏ ở đúng ca ([K5] N4f2 — chủ quán từ chối phiếu gửi người khác) nhưng mẫu ghi N4f/N4b → sửa mẫu; BV-UI-HOP làm bài
  SẬP (lời hứa bị từ chối không ai bắt) → bài bắt lỗi ngay lúc tạo lời hứa (UI2, UI4), chạy lại → BẮT.

### Kiểm
- `bash ban_mau_pos/chay_thu.sh` → 448 đạt · 0 hỏng (gốc 432, không giảm).
- `npm test` (trước commit): PASS 246 · FAIL 5 → sửa HUYLIEN2 (E5a/E5b/E5d/E5e/E9l: yêu cầu nay mặc định gửi chủ quán → ca gửi đích danh quản lý; E5a dựng
  dữ liệu cũ) và QUYENTHEM2 (H: món chưa có giá; UI2: so kiểu thành phần). Còn đỏ ba bài cần lịch sử git (xem Phát hiện).
- `npm test -- --day-du` trên HEAD e961e50: **PASS 254 · FAIL 3 · CẢNH BÁO 2**. FAIL = đúng ba bài cần lịch sử git (BH2 G1, SAOLUUDEM1 B3, NDAPI1 A2 — Phát hiện).
  "dist đã commit KHỚP với src hiện tại" ✓, "index.html trỏ tới bundle CÓ THẬT" ✓. Hai cảnh báo ở tệp ngoài việc (`routes/packages.js` GET có lệnh ghi;
  chú thích số dòng cứng ở `kho/tinh.js`, `thu_P20.js`, `thu_P26c.js`) — có từ trước, không do việc này.

### Phát hiện
- Bản mẫu thiếu nhánh B6 của HUY-LIEN-2 (lượt 1) — ĐÃ THÊM theo duyệt (7f03b83).
- Ba bài cần lịch sử git ĐỎ do bản sao NÔNG của máy mây, không do việc này: `thu_BH2.js` G1 (`bad revision 'cbbb809..HEAD'`), `thu_SAOLUUDEM1.js` B3,
  `thu_NDAPI1.js` A2. `git fetch --deepen` bị người gác chặn (GIT-KEO). Trên máy đủ lịch sử / cổng PR sẽ chạy đúng.
- Neo đột biến của HUY-LIEN-2 (`viec/HUY-LIEN-2/dot_bien.py` `KIEM_QUYEN`, chuỗi "Gửi chủ quán duyệt" trong lời 403 `utils/giaoHang.js`) chết vì chữ đổi theo
  đề xuất 2 đã duyệt. Tệp ngoài Phạm vi → không sửa; chat cập nhật neo khi cần chạy lại bộ đó.
- Số bước nâng cấp 104 là số tạm — 4 nhánh song song (KH-THEM-TT-1 · OTP-QUAY-2 · KHOA-KH-1 · NHAT-KY-1) có thể trùng; chat đổi khi gộp. `git ls-remote` bị chặn
  nên máy KHÔNG rà được nhánh nào đang giữ số nào.
- KHO-IN-2 cũng sửa `XemPhieu.jsx` (phần in) — việc này chỉ đổi khối nút duyệt; khi gộp xem chữ ghép.
- Hộp chọn chỉ mở khi có HƠN MỘT người duyệt được (một người → gửi thẳng người đó, không hỏi) — đúng ke_hoach §4.
- Xem phiếu hiện tên ĐĂNG NHẬP người được gửi ("Chờ ha duyệt"), không phải tên hiển thị — máy chủ chỉ lưu username; đổi sang tên hiển thị cần thêm câu tra, để sau.
- Hộp chọn của phiếu kho dùng lại `HopGuiDuyet` (QUYEN-THEM-1) nên nút là "Gửi yêu cầu"; hộp Huỷ đơn là "Gửi duyệt" — hai chữ khác nhau cho cùng hành động.
  Đổi chữ `HopGuiDuyet` chạm In gift / Chỉnh ví / Huỷ gift của QUYEN-THEM-1 → nếu chủ quán muốn đồng bộ thì làm việc riêng.
- `CapHang` / `TangKhach` vẫn chữ "Gửi chủ quán duyệt" — loại kim_cuong / tang_tay không nằm trong LOAI_CHON (QUYEN-THEM-1 G8), đúng là chỉ chủ quán duyệt.
- Quản lý không còn từ chối được ĐH vượt hạn mức do quản lý khác tạo (phiếu nay gửi chủ quán) — trước đây quản lý từ chối được nhưng không duyệt được. Theo đề xuất 3.
- Ngân sách: mã chạy thật 177 + / 54 − (kế hoạch ước ~115 dòng), bài thử + đột biến ≈ 730 (ước ~470). Vượt vì 9 bài cũ phải đổi theo luồng mới + ca K5.

## Ảnh để chủ quán chốt
Màn THẬT (bản dựng `client/dist` của nhánh này) chạy với dữ liệu giả, chụp bằng `viec/QUYEN-THEM-2/chup.js` (Playwright), khung 390 px (điện thoại) và 1024 px
(máy tính bảng), không tràn ngang.
- `anh/kho_gui_ai_duyet_390.png` · `anh/kho_gui_ai_duyet_1024.png` — **Kho → Phát sinh** (nhân viên Lan): Hỏng → Mật ong rừng → 150 g → Xem phiếu → **Gửi phiếu** →
  MỚI: hộp "Phiếu phát sinh cần duyệt — gửi ai duyệt?" với ô chọn (chủ quán đứng đầu, rồi các quản lý). Trước đây phiếu gửi chung cho mọi quản lý. Cùng hộp này
  hiện ở Pha chế, Đặt hàng, thẻ nguyên liệu "− Xuất / hao hụt".
- `anh/huy_don_gui_duyet_390.png` · `anh/huy_don_gui_duyet_1024.png` — **Đơn → mở đơn giao khách chưa có tài khoản → Huỷ đơn** (nhân viên Lan): chọn lý do + cách đã
  hoàn → MỚI: ô "Gửi ai duyệt" (mặc định chủ quán) + nút đổi tên "Gửi duyệt" (trước: "Gửi chủ quán duyệt", không chọn được người).
- `anh/xem_phieu_nguoi_khac_390.png` · `anh/xem_phieu_nguoi_khac_1024.png` — **Kho → Phiếu → mở phiếu PS-0041** (quản lý Minh, phiếu Lan gửi quản lý Hà): MỚI: không
  có nút Duyệt / Từ chối, dòng "Chờ ha duyệt — màn tự làm mới". Hà và chủ quán mở cùng phiếu thì vẫn thấy nút như cũ.

## Thử tay trên điện thoại (1–3 thao tác)
1. Đăng nhập nhân viên → Kho → Phát sinh → tạo một phiếu Hỏng → Gửi phiếu → hộp hỏi "gửi ai duyệt" → chọn một quản lý → Gửi. Đăng nhập quản lý KHÁC: phiếu
   không có trong chuông / hộp Cần duyệt, mở phiếu thấy "Chờ <tên> duyệt", không có nút Duyệt. Quản lý được chọn (hoặc chủ quán) duyệt được.
2. Đăng nhập nhân viên có quyền Huỷ đơn → mở một đơn giao khách chưa có tài khoản → Huỷ đơn → chọn lý do + cách hoàn → thấy ô "Gửi ai duyệt" → chọn quản lý →
   "Gửi duyệt". Chỉ quản lý đó (và chủ quán) thấy yêu cầu trong Việc → Cần duyệt.
3. Đăng nhập chủ quán → Việc → Cần duyệt: vẫn thấy và duyệt được MỌI phiếu / yêu cầu, kể cả cái gửi quản lý.
