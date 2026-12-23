# QUYEN-THEM-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (22.12.2026)
- Nhánh: `viec/QUYEN-THEM-1` · cây sạch (không dòng sửa dở).
- `git fetch origin viec/QUYEN-THEM-1` → HEAD `3685edc` = FETCH_HEAD `3685edc` (bằng nhau — không kéo).
- `git log --oneline -3`:
  ```
  3685edc PHIEU: QUYEN-THEM-1 — trao quyền đích danh (chỉ chủ quán thấy) + PIN duyệt quản lý (chủ quán chốt QLCC 1–3, 22.12)
  d290823 Merge pull request #258 from pos-tuquyduong/viec/LOI-NHO-1
  af4450f GOP-LOI-NHO-1: ghép main 533e9cd7 (#257, chỉ .md) + HEAD ĐÃ KIỂM
  ```
- Có commit `PHIEU: QUYEN-THEM-1` → đi tiếp.

## Bước 2–3 — đọc + kế hoạch
- Phiếu ghi "CHỜ DUYỆT KẾ HOẠCH · Lần chạy đầu: đọc + `ke_hoach.md` rồi DỪNG" → lần chạy này DỪNG sau kế hoạch, chưa viết bài thử / code.
- Kế hoạch: `viec/QUYEN-THEM-1/ke_hoach.md` (bảng gán từng chỗ "chỉ chủ quán" → quyền thêm, phương án A/B, ca thử, Ảnh hưởng, Câu hỏi).
- Người gác chặn (ghi cho bước 11): `read_artifact` (không đọc được bản chạy thử chủ quán đã duyệt), `git ls-remote` và `gh` (không rà được nhánh `viec/*` / PR đang mở — LUAT §9.3).

## Câu hỏi
Xem `ke_hoach.md` mục **"## Câu hỏi cho chủ quán"** (Q1–Q9). Tóm tắt điều bắt buộc trước khi làm:
- **Q1 — Phạm vi thiếu file** (máy không được sửa ngoài Phạm vi): `server/routes/auth.js`, `server/routes/backup.js`, `client/src/contexts/AuthContext.jsx` (nếu chọn cách khác), và các màn ngoài Phạm vi có chỗ "chỉ chủ quán" được trao: `client/src/pages/Kho/**`, `client/src/pages/TramIn/**`, `client/src/pages/Viec/**`, `client/src/pages/Kenh/**`, `client/src/pages/NhatKyCaiDat/**`, `client/src/pages/Orders.jsx` + `Orders/**`, `client/src/pages/ThongBaoKhach/**`, `client/src/pages/Customers.jsx`, `client/src/utils/hoanTien.js`, `server/viec/duong.js`, `server/hoan/duong.js` (chi tiết ke_hoach.md Q1).
- **Q2 — phiếu lỗi cổng A20**: mục `## Soát bảo mật` dòng đầu là "Bắt buộc `/soat-bao-mat`…" — cổng A20 chỉ nhận dòng mở đầu `có` / `không` → cổng sẽ đỏ. Cần chủ quán sửa thành `có — bắt buộc /soat-bao-mat…` trong commit `PHIEU: QUYEN-THEM-1`.

## Soát kế hoạch (agent phụ chỉ đọc, 4 câu)
Tìm thêm: file ngoài Phạm vi chưa liệt kê (hoanTien.js, Customers.jsx, ThongBaoKhach/SoanTin.jsx, viec/duong.js, hoan/duong.js) · cách ngắn hơn (giữ nhãn
`'mat_khau'`, bỏ cửa GET riêng + khung nhật ký) · 8 ca thử thiếu · chỗ màn sót (theCaiDat.js, menu.js:85,87, AppKhachHang.jsx, xinDuyet.js, HoiPin.jsx, loiPin.js)
và 5 chỗ chưa phân loại. Mình đã đọc lại từng chỗ, nhận hết và ghi vào ke_hoach.md (mục 1.3, 1.4, 4, 7, Q1).

## DỪNG — chờ chủ quán duyệt kế hoạch + trả lời Q1–Q9

---
## Lượt 2 (`tiep`, 23.12.2026)
### Bước 1 — đối chiếu
- Hook mở phiên đã kéo 7c00950 → ec30579. `git fetch` → HEAD `ec30579` = FETCH_HEAD `ec30579` (bằng nhau).
- `git log --oneline -3`:
  ```
  ec30579 PHIEU: QUYEN-THEM-1 — chủ quán duyệt Q1–Q9 (Q6 bỏ dòng kho) + luật 12 xin duyệt đích danh (23.12)
  c07cd1a GOP-MAIN: QUYEN-THEM-1 ghép main bc43ad4f (KHOP-TIEN-1 đã gộp)
  bc43ad4 Merge pull request #259 from pos-tuquyduong/viec/KHOP-TIEN-1
  ```
### Bước 2–3 — bổ sung kế hoạch
- Đọc phiếu mới: trả lời Q1–Q9 (Q6 bỏ `qt_kho`), luật 9 (quản lý chỉ thấy mình + cấp dưới), luật 10 (chữ dòng nhỏ), luật 11 (bản demo), luật 12 (xin duyệt đích danh).
  Q2 đã sửa (dòng `có —` ở `## Soát bảo mật`, commit 4d61d93).
- Ghi `ke_hoach.md` mục **8** (8.1–8.6) + câu hỏi **Q10**, **Q11**.
### Bước 4 — BỊ CHẶN
- Ghi `cong_cu/thu_QUYENTHEM1.js` → người gác `[G5-NGOAIPV] ngoài phạm vi phiếu`. Nguyên nhân: mục `## Phạm vi` viết nhiều đường dẫn trên một dòng cách dấu phẩy; người gác
  / cổng lấy MỘT đường dẫn đầu mỗi dòng (tu_chay/nguoi_gac.js:982-991) → bài thử, mọi file `client/src/` trừ… không file nào (token còn dính dấu phẩy), `client/dist`,
  bài cũ `cong_cu/thu_*.js`, và các file Q1 đã duyệt đều chưa ghi được. `server/**` thì ghi được, nhưng luật bài-thử-trước (K3) không cho viết code trước bài thử → DỪNG.
- Người gác chặn lượt này (cho bước 11): `G5-NGOAIPV` (Write bài thử); `B-MANOI` (`node -e` đọc người gác để kiểm cách đọc Phạm vi — đọc bằng grep thay).

## Câu hỏi (lượt 2) — chủ quán cần làm trước khi máy chạy tiếp
- **Q10 (CHẶN):** sửa mục `## Phạm vi` của phiếu — mỗi dòng MỘT đường dẫn. Khối đề xuất chép sẵn ở `ke_hoach.md` câu Q10 (gồm các file Q1 đã duyệt + `kiem_tra_truoc_khi_giao.js`
  để đăng ký bài thử mới).
- **Q11:** luật 12 có áp cho các loại hôm nay đã gửi cho mọi quản lý (In lại gift card, Phiếu kho — Cài đặt việc "Quản lý hoặc chủ quán") không? Đề xuất: có, làm trong việc này (~60 dòng).

## DỪNG (lượt 2) — chờ chủ quán sửa Phạm vi (Q10) + trả lời Q11

---
## Lượt 3 (`tiep`, 23.12.2026)
### Bước 1 — đối chiếu
- `git fetch origin viec/QUYEN-THEM-1` → HEAD `11ec74a` = FETCH_HEAD `11ec74a` (bằng nhau — không kéo).
- `git log --oneline -3`:
  ```
  11ec74a PHIEU: QUYEN-THEM-1 — Phạm vi mỗi đường dẫn một dòng + trả lời câu hỏi máy (chat 23.12)
  2b8d3a4 QUYEN-THEM-1: kế hoạch bổ sung luật 9–12 + Q6; dừng hỏi Q10 (Phạm vi không đọc được) và Q11
  ec30579 PHIEU: QUYEN-THEM-1 — chủ quán duyệt Q1–Q9 (Q6 bỏ dòng kho) + luật 12 xin duyệt đích danh (23.12)
  ```
### Bước 4 — bài thử trước
- `cong_cu/thu_QUYENTHEM1.js` (99 ca, nhóm A–J) — trên gốc 11ec74a: **17 đạt · 82 hỏng**; trên code đã vá: **99 đạt · 0 hỏng**. Chi tiết `bang_chung_do.txt`.
- Bài sửa sau khi ghi bằng chứng lần đầu (A16 — đã chạy lại cả hai phía): C4/C5 thứ tự gửi (PIN đúng đặt lại bộ đếm), I6 soi khoá `mat_khau:` trong thân gửi
  (không soi chú thích), J1 nhận `, MT_SACH`, thêm I8 (khoá chống trùng `vanTay` bỏ `pin_duyet` — PIN không được lưu sessionStorage).
### Ảnh hưởng (LUAT §9.1) — đã rà bằng grep, khớp ke_hoach.md mục 4
- **ĐỔI:** 14 chỗ "chỉ chủ quán" bảng 2.1 (trừ dòng kho — Q6) đi qua `duocLam` (server/utils/quyenThem.js) · quản lý duyệt bằng PIN duyệt (trường `pin_duyet`),
  không còn mật khẩu · `GET/PUT /users/permissions` chỉ chủ quán, ô `manage_permissions` rời danh sách ô (bước 103 tắt cho vai khác owner) · `GET /users`: người
  không phải chủ quán chỉ thấy mình + vai không quản trị (luật 9), chủ quán thấy `quyen_them` + `co_pin_duyet` của quản lý · `/auth/me` + đăng nhập: `user.quyen_them`
  (chỉ của chính mình) + mã `qt_*` trong `permissions` · sao lưu: `pos_users` bỏ thêm cột `pin_duyet_bam`, thêm bảng `pos_quyen_them_nk` · xin in lại gift card
  chọn MỘT người duyệt (`nguoi_duyet`, cửa `GET /viec/nguoi-duyet?loai=in_gift`).
- **GIỮ NGUYÊN (ca K5 trong bài):** chủ quán mọi cửa như cũ, PIN chủ quán (17 ca xanh trên gốc lẫn mới) · quản lý không được trao vẫn 403 ở 14 chỗ (ca "mọi mã trừ mã
  này") · nhân viên 403 (cột ghi tay cho staff không có tác dụng) · mã lỗi `CHI_CHU_QUAN`, `PIN_CHU_QUAN_*` · `phien_so` · `/api/kh` không đụng (không file
  `server/routes/kh/**` trong diff) · Hộ kinh doanh "đổi tay" vẫn PIN chủ quán · khoá sao lưu, đồng ý App, cài đặt kho vẫn chỉ chủ quán (mục 7 / Q6).
- Luật 12 "người được chọn bị gỡ quyền → thẻ về chủ quán": `CHON` (server/viec/duLieu.js:27) có vế `? = 'owner'` → chủ quán luôn thấy mọi thẻ (giữ như hoàn tiền).
- Nhánh song song (§9.3): người gác chặn `git ls-remote` / `gh` → CHƯA rà. Bước 103 (102 để dành CT-1b theo kế hoạch) có thể trùng việc khác → chat xếp số khi gộp.
### Bước 5–6 — sửa code + kiểm
- Code: 8daca52 (lõi máy chủ) · cb6f3a7 (15 cổng) · 8a9815e (34 file màn hình) · 0418ea6 (dist) · fbd94f6 (sửa sau bộ kiểm: chú thích nuốt
  `duoc_sua`/`sdt_quan` ở thong_bao/duong.js — lỗi THẬT do mình gây, bộ kiểm bắt; bước 103 chịu kho chưa có bảng; ★ → icon Star; lời TU_LAM_DUOC) ·
  980425a (nhật ký riêng ghi cả đặt / đặt lại PIN duyệt — `ghiNkQuyenThem`, KHÔNG ghi Nhật ký Cài đặt vì quản lý có `xem_nhat_ky_cai_dat` đọc được sổ đó).
- Bài cũ đổi theo hành vi chủ quán ĐÃ DUYỆT (LUAT §6.7–6.9 — bản gốc mỗi bài chạy trên code mới ĐỎ → bài sửa thường, có dòng `SỐ CA` trong `bang_chung_do.txt`):
  NHATKYCAIDAT1, GIAODIEN2, GONMENU2, DANHGIA1, ANHO2, NDAPI1, QUYENRA1, KHOSUALOAT1, BAOMATPOS1 (A4.7 danh sách trắng + `quyen_them`), BAOMATPOS3
  (M1 đọc bằng chủ quán + M1b luật 9), DANGNHAP2 (H1 danh sách trắng), HOANTIEN2, LAMLAI1, HUYLIEN2 (+E9g2), CANDUYET2, TANGTAY1, BAO1b (PIN duyệt thay mật
  khẩu — luật 8), BANTHU1 (T24 ẩn hẳn + T24c), LAMMOI1 (B0b), NHUCAU1 (U5), TRAMGON1 / TRAMHOC2 (Q1) — năm bài sau sập vì bản giả `useAuth` / `utils/api`
  thiếu hàm mới, thêm một ca đỏ trên gốc mỗi bài.
- Kho nông (BH2, SAOLUUDEM1, NDAPI1 A2 đỏ vì thiếu lịch sử) → `git fetch -q --unshallow origin viec/QUYEN-THEM-1` (bước 1.3 cho phép), hết đỏ — không phải lỗi mã.

### Chỗ vá → đột biến (`viec/QUYEN-THEM-1/dot_bien.py`, 75 đột biến, mỗi cái một dòng tên)
| Chỗ vá | Đột biến |
|---|---|
| `server/utils/quyenThem.js` duocLam / xacNhanPin / PIN duyệt | VS-DUOC-LAM-MOI-MA · BV-DUOC-LAM · VS-PIN-CHU-CHO-QUAN-LY · BV-PIN-DUYET-DEM · BV-PIN-DUYET-CHUA-DAT · VS-DAT-PIN-GHI-DE · BV-MAU-PIN · VS-DAT-PIN-BO-MAT-KHAU |
| `server/middleware/auth.js` + `server/routes/auth.js` | BV-MO-O · VS-MO-O-MOI-QUYEN · BV-REQ-USER-QT · BV-ME-QT · BV-ME-QUYEN-MA |
| `server/routes/users.js` (luật 9, trao, PIN, permissions, nhật ký) | BV-LOC-USERS · VS-LOC-BO-MINH · BV-QT-CHI-CHU · BV-TRAO-CHI-CHU · VS-TRAO-CHO-NHAN-VIEN · VS-TRAO-GHI-DE · BV-NHAT-KY-TRAO · BV-NK-DAT-LAI-PIN · BV-NK-TU-DAT-PIN · BV-PERM-CHI-CHU · BV-DAT-LAI-CHI-CHU · BV-ROI-VAI-XOA-QT |
| `server/utils/xacNhanDuyet.js` | BV-XN-PIN-DUYET |
| cổng settings (14 khoá) | BV-ST-TBKM · BV-ST-TANG · VS-ST-XOA-TK-NHAM · BV-ST-BKK · VS-ST-HOA-DON-NHAM · BV-ST-DOI-QUA · BV-ST-THE-VI · BV-ST-SO-NGAY · BV-ST-DANH-GIA · BV-ST-QUA-CHAO · BV-ST-GIOI-THIEU |
| in / gói nạp / gift / hộ / kênh / việc | BV-IN · VS-IN-NHAM-MA · VS-IN-PIN-CHU · BV-GOI-NAP · BV-GIFT · BV-GIFT-IN · BV-HO · VS-HO-PIN-CHU · BV-KENH · VS-KENH-PIN-CHU · BV-CAI-DAT-VIEC · VS-CAI-DAT-VIEC-PIN-CHU |
| nhật ký / đợt giảm / xoá TK / thông báo / hoàn / làm lại | BV-NK-KHOI-PHUC · BV-NK-DUNG · BV-DOT-GIAM · BV-DA-XOA · BV-TB-GUI-THU · VS-TB-CO-VAI · BV-KHOI-TAO-TRUONG · BV-HOAN · BV-LOI-TU-LAM · BV-LAM-LAI |
| luật 12 xin duyệt đích danh | BV-CHON-NGUOI-DUYET · VS-CHON-SAI-KHONG-CHAN · BV-NGUOI-DUYET-CUA · BV-XIN-IN-CHON |
| sao lưu + bước 103 + danh sách quyền | BV-BACKUP-PIN · BV-BACKUP-NHAT-KY · BV-BUOC-103-TAT · BV-BUOC-103-THIEU-BANG · BV-DS-QUYEN |
| màn hình (Settings / QuanLy / menu / HoiPin / xinDuyet / api) | BV-KHOI-CHU · BV-NHAN-SO-QUYEN · BV-DONG-NHO · BV-MENU-PERM · BV-LOI-PIN-DUYET · BV-XIN-GUI-PIN · BV-VAN-TAY-PIN |

### Người gác chặn (đọc `.tu_chay_nhat_ky.jsonl` — làm theo hướng dẫn, không lách)
- CC-LA: công cụ trí nhớ (memory_list) — bỏ qua, làm tiếp không cần trí nhớ.
- B-BIMAT-CHU: chạy bài thử có cụm SECRET khi chưa commit → commit trước rồi chạy (đúng luật skill).
- B-PHANTICH: lệnh ghép (`for`, `{…}`, `$()`, `$(( ))`, script + `&&` sau) → tách lệnh; script đứng một mình.
- SED-I: `sed -i` → sửa bằng Edit / script Python trong nháp.
- B-DICHCHU, B-CHUONGTRINH, B-CD-VITRI, B-TENCHU: lệnh sai dạng lúc đầu lượt → viết lại đúng dạng.
- `git ls-remote` / `gh` bị chặn → mục §9.3 (nhánh song song) CHƯA rà.
