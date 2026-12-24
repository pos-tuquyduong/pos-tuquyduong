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

## Soát độc lập — vòng 1 (`/ra-soat`, agent độc lập, 23.12.2026) — chép nguyên văn
```
KHÔNG ĐẠT

Tóm tắt: Phần máy chủ cốt lõi làm chắc tay. `duocLam` là một hàm chung, mục 7 vẫn chỉ chủ quán, PIN duyệt có băm, có bộ đếm sai, đặt lần đầu bằng câu ghi có điều kiện. Bài mới 104 ca đỏ trên gốc (17 đạt · 87 hỏng) và xanh trên HEAD; mình chạy lại `node cong_cu/thu_QUYENTHEM1.js` ra 104 đạt · 0 hỏng. Còn 3 lỗi chặn:
- Quản lý được trao 3 quyền "mở ô" không thấy màn của quyền đó.
- Khôi phục Hạng thành viên làm tốn lượt gõ của PIN chủ quán.
- Huỷ gift card bị mở ngoài chữ phiếu.
Thêm vài chỗ luật 8, luật 12 làm thiếu và hồ sơ chưa đủ.

LỖI TÌM ĐƯỢC:
1. server/routes/auth.js:16-20 (`quyenCua`) và server/middleware/auth.js:116 (MO_O). Máy chủ cho quản lý có `qt_tai_khoan` / `qt_thong_bao` / `qt_khoi_phuc` đi qua ô `manage_users` / `gui_thong_bao_khach` / `xem_nhat_ky_cai_dat` (Q4). Nhưng `permissions` trả về quầy chỉ cộng thêm mã `qt_*`, KHÔNG cộng ô MO_O. Mặc định quản lý không có 3 ô này (danhSachQuyen.js q(...,0,0)), nên `hasPermission('manage_users')` ra false. Hệ quả: nút ở client/src/pages/QuanLy/menu.js:68,71,73, thẻ `users` ở CaiDat/theCaiDat.js:5 và route CanQuyen ở App.jsx:100,104 đều ẩn hoặc chặn. Ba quyền này trao rồi mà không dùng được trên màn hình. Sai nghiệm thu "menu hiện ô người đó làm được" và ảnh 5 của bản demo. Bài thử chỉ canh máy chủ: D-Q4 thu_QUYENTHEM1.js:378; B4 :201-204 chỉ đếm `qt_*`. Không ca nào dựng menu từ `permissions` thật. — K4 (vá đường máy chủ, quên đường màn hình) + K3 (không ca cho luồng màn). Cách gọn: `quyenCua` cộng luôn `MO_O[o] = true` khi có mã. Sửa ở server/** nằm trong Phạm vi; App.jsx thì ngoài Phạm vi.

2. server/utils/nhatKyCaiDat.js:158-160 cộng server/routes/tiers.js:100,116. Quản lý có `qt_khoi_phuc` (mặc định có `manage_promotions` — danhSachQuyen.js:29 `1, 0`) bấm Khôi phục một dòng Hạng thành viên. `choKhoiPhuc` kiểm PIN DUYỆT và cho qua, rồi tiers.js:116 lại gọi `kiemPinChuQuan(req.body.pin)` với cùng số đó, nên luôn ra PIN_CHU_QUAN_SAI. Bộ đếm sai của PIN chủ quán là MỘT dòng chung (pinChuQuan.js `pos_pin_chu_quan id=1`, `sai+1`, 5 lần thì khoá 15 phút). Vậy quản lý bấm 5 lần là khoá PIN chủ quán của cả quán (cấp Kim Cương, nạp tay, hộ, tiền về…). Trái bảng lỗi "PIN chủ quán không bị ảnh hưởng". Nút khôi phục vẫn hiện vì `khoi_phuc_duoc = duocLam(...)` (nhat-ky-cai-dat.js:33). Không có ca thử. — K4 (mở cửa chung `choKhoiPhuc` mà không rà từng cửa đích: tiers tự kiểm PIN chủ quán) + K5.

3. server/routes/gift-card.js:147 `POST /:id/huy`. Cửa dùng `chiChuQuan = chiChuHoac('qt_goi_nap')` (dòng 22), nên quản lý được trao "Gói nạp tiền, gift card (cài + in lại phiếu)" huỷ thẳng được thẻ khách đã trả tiền, chỉ cần PIN duyệt. Chữ phiếu luật 6 không có "huỷ". Kế hoạch chỉ ghi số dòng ":148" (ke_hoach.md bảng 2.1), không gọi tên việc, nên chủ quán khó thấy để duyệt. Còn chồng chéo: Cài đặt việc `huy_gift` = "Chỉ chủ quán" (viec/tinh.js) nhưng cửa thẳng này lách qua. Màn GiftCardKhach.jsx:83 lại đi đường `huy_gift`, tức một việc có hai luật. Bài thử còn khoá hành vi này (thu_QUYENTHEM1.js:299 "huỷ gift card (PIN)"). — đường tiền, ngoài chữ phiếu, LUAT §9.2 (hai nơi một việc).

4. Luật 12 / Q11, phiếu dòng "luật 12 áp cả In lại gift card, Phiếu kho … làm trong việc này". Mới làm `in_gift`: server/viec/duong.js:142 `LOAI_CHON = ['in_gift']`, duLieu.js:118. Phiếu kho chưa làm, `nguoi_duyet_chon` vẫn NULL nên vẫn gửi mọi quản lý (duLieu.js:27 CHON). Kế hoạch 8.6 còn hứa chinh_vi / huy_gift / huy_hoan_ngoai_may, cũng chưa làm. trang_thai.md không ghi Phát hiện, không ghi Câu hỏi (màn phiếu kho ở `client/src/pages/Kho/**`, ngoài Phạm vi, đáng lẽ phải dừng hỏi). — thiếu Phạm vi, bỏ lặng (K1/K4).

5. Luật 8 "tự đặt PIN ở lần đầu bấm Duyệt (… Hoàn tiền …)". Ô PIN nội tuyến không qua HoiPin nên không có đường đặt PIN lần đầu:
   - client/src/pages/Orders/HopHoan.jsx:47-49: quản lý có `qt_hoan_tien` chưa có PIN thì máy chủ trả 403 CAN_DAT_PIN_DUYET, hộp chỉ báo lỗi, không mở chế độ đặt.
   - client/src/pages/TramIn/index.jsx:250 (CaiTram): cùng lỗi.
   `grep CAN_DAT_PIN_DUYET client/src` chỉ thấy HoiPin.jsx và loiPin.js. — K4 (đổi cách xác nhận, quên các ô không dùng hộp chung).

6. Nhật ký trao quyền không đủ "mọi lần bật / tắt" (luật 1):
   - users.js:175: đổi vai từ quản lý sang vai khác thì xoá `quyen_them` mà không ghi `pos_quyen_them_nk`.
   - DELETE /:id: xoá quản lý cũng mất quyền mà không ghi dòng nào.
   - users.js:397-398: POST /toi/pin-duyet ghi nhật ký ngoài giao dịch của câu UPDATE (quyenThem.js:73), lại viết tay câu INSERT thay vì gọi `ghiNkQuyenThem` (users.js:345). — K4.

7. server/routes/backup.js:111: `pos_quyen_them_nk` chú thích "chỉ thêm dòng" nhưng KHÔNG nằm trong `BANG_KHONG_KHOI_PHUC`, cũng không bị bỏ qua ở `lapKeHoachBoKhoa` (backup.js:335-356). Khôi phục bằng tệp chạy `DELETE FROM ${m.table}` (utils/khoiPhuc.js:119), nên tệp cũ hoặc tệp sửa tay xoá hay giả được nhật ký trao quyền. Các sổ chỉ-thêm khác (pos_nhat_ky_pin, pos_xoa_tai_khoan, pos_kh_dong_y) đều đã được chặn. Nhỏ thêm: `/backup/info` (export_data, quản lý mặc định có) hiện nhãn "Nhật ký trao quyền thêm" kèm số dòng, tức nhân viên biết có việc trao quyền (luật 2). — K4 / K1 (chú thích sai).

8. Chú thích sai với code (K1, theo TU-CHAY-6):
   - server/utils/giaoHang.js:21, :442-443, :478: vẫn ghi "quản lý mật khẩu".
   - server/viec/duong.js:93: vẫn ghi "quản lý làm thẳng (mật khẩu) … kiểm TRƯỚC mật khẩu".
   Thực tế đã là PIN duyệt.

9. Lệch kế hoạch đã duyệt mà không ghi lại:
   - users.js:341 có cửa riêng `GET /users/quyen-themm` dù ke_hoach.md:43 ghi "Sau soát: bỏ cửa GET riêng". trang_thai.md còn ghi "nhận hết" — K1.
   - ke_hoach.md:45 "đích phải đang là manager VÀ đang bật", nhưng users.js:355 không kiểm `is_active`.

NGHI NGỜ:
- client/src/pages/CaiDat/DanhGiaGoogle.jsx (diff): ô "sau giờ" / "cách ngày" để trống thì nay KHÔNG gửi. Với chủ quán, xoá trống rồi Lưu sẽ báo "đã lưu" mà giá trị cũ còn nguyên. Hôm nay có thể máy chủ báo lỗi hoặc đặt mặc định; chưa đọc phía máy chủ. Có thể đổi hành vi chủ quán (Cấm).
- Chủ quán "Đặt lại PIN duyệt" không xoá bộ đếm `nv#<id>|pin_duyet` (quyenThem.js:53, gioiHanDangNhap.js). Quản lý vừa bị khoá thì sau khi đặt lại vẫn có thể bị 429 tới 15 phút.
- Hạ vai quản lý thì xoá `quyen_them` nhưng giữ `pin_duyet_bam` (users.js:175). Lên lại quản lý thì PIN cũ sống lại. Chưa có luật nói rõ.
- Nhóm I của bài mới (thu_QUYENTHEM1.js:557-579) chỉ dò chuỗi mã nguồn của màn hình (khuôn BAO-1a: phải khoá nhánh vẽ). Không ca nào dựng QuanLy / menu từ `/auth/me` thật, nên lỗi 1 lọt.
- Đột biến: thiếu đột biến cho vế owner của `duocLam` (bỏ `user?.role === 'owner' ||`), dù phiếu đòi đột biến cho "TỪNG vế kiểm (owner / có quyền / không quyền / mục 7)". Ca K5 "chủ quán qua" có lẽ bắt được nhưng không có đột biến có tên.
- HopHoan `laChu` thành ba trạng thái (false / 'pin' / 'pin_duyet'); HoiPin prop `matKhau`, `lamBangMatKhau`, `hoiMatKhau` nay đều có nghĩa là PIN duyệt; QuaChaoMung / GioiThieu có biến `isAdmin` = `qt_qua` cùng phần thừa `{''}`. Không sai hành vi nhưng tên nói dối, người sau dễ sửa nhầm.
- GET /users lọc luôn cả quản lý KHÔNG được trao nhưng có ô `manage_users` (F6). Kế hoạch 8.2 đã giải thích và chủ quán đã duyệt làm tiếp, nhưng vẫn là đổi hành vi của "quản lý không được trao" (Cấm ghi ngoài mục 4–5). Nên nêu rõ trong báo cáo.

22 bài cũ: đã đọc diff của ANHO2, BAOMATPOS1/3, DANGNHAP2, DANHGIA1, GONMENU2, KHOSUALOAT1, NDAPI1, NHATKYCAIDAT1, QUYENRA1, CANDUYET2, HOANTIEN2, HUYLIEN2 (phần lệnh đổi), TANGTAY1, BAO1b, BANTHU1, GIAODIEN2, LAMMOI1, NHUCAU1, TRAMGON1, TRAMHOC2. Không thấy phép nào bị NỚI: đều là đổi `mat_khau` thành `pin_duyet`, danh sách trắng thêm `quyen_them` (vẫn so BẰNG), luật 4 / 5 / 9, mỗi bài có ca đỏ trên gốc và dòng SỐ CA trong bang_chung_do.txt. NHATKYCAIDAT1 thêm 3 cửa mới vào danh sách miễn `L` (có lý do: nhật ký riêng, được A2 và C10 canh). Phần đổi kiem_tra_truoc_khi_giao.js của QUYEN-THEM-1 (commit 74828c62) chỉ THÊM dòng `chayBaiThat('cong_cu/thu_QUYENTHEM1.js', MT_SACH)`.

K5 đã rà:
- Chủ quán: ổn ở mọi cửa D. Riêng DanhGia thì xem phần nghi ngờ.
- Nhân viên: `docQuyenThem` trả [] cho vai khác manager; `xacNhanNguoiDuyet` không có đường cho nhân viên.
- Sao lưu cũ: trang pos_users vẫn bị bỏ qua; tệp thiếu trang nhật ký thì không chặn.
- App KH: không file `server/routes/kh/**` nào trong diff; `/api/kh` dùng khachAuth, không đi qua `authenticate`.
- Quầy mở tab cũ còn gửi `mat_khau`: nay bị từ chối. Đây là đổi đã duyệt.

Bảo mật (mục 5):
- Không thấy lộ băm PIN: GET /users chỉ trả `co_pin_duyet`; sao lưu bỏ cột `pin_duyet_bam`.
- `quyen_them` của người khác chỉ trả cho owner (users.js:84). /auth/me chỉ trả của chính mình.
- Không có đường để quản lý tự trao quyền hay đặt lại PIN người khác: cửa trao / đặt lại dùng `chiChu` (users.js:61); đổi vai vẫn qua `chanQuanTri` / `chanChamChuQuan`.
- Đường tiền (P3/P4): không thấy trường tiền mới nào máy chủ tin số do màn hình gửi.

P1: commit fbd94f65 sửa client/src và dựng lại client/dist cùng lúc; không còn commit nào sau đó đụng client/src. Mình không chạy lại `--day-du`, lấy theo lời phiên chính (PASS 253).

NGHIỆM THU: 4/7 mục có bằng chứng.
- (1) Máy chủ qua owner hoặc người có quyền thêm, mục 7 chỉ owner, một hàm chung — có: các ca D, E, `duocLam`. Trừ lỗi 3.
- (2) Trao / thu có hiệu lực ngay, phien_so như cũ — có: D-N2, F7.
- (4) PIN duyệt — có: C1–C10 phía máy chủ. Phía màn còn lỗi 5.
- (6) K5 — có: các ca D (chủ quán / quản lý mọi mã trừ mã này / nhân viên), F3, F5.

Mục thiếu:
- (3) Giao diện "menu chỉ hiện ô người đó làm được": SAI với 3 quyền MO_O (lỗi 1).
- (5) "Đột biến cho từng vế bắt được": trang_thai.md chỉ có bảng tên 75 đột biến, chưa có kết quả BẮT / SỐNG / LẠC (bộ đột biến đang chạy nền); thiếu đột biến vế owner.
- (7) "Ghi 1–3 thao tác chủ quán thử tay": không có trong trang_thai.md.

Ngoài danh sách nghiệm thu: Q11 phiếu kho chưa làm (lỗi 4); chưa có kết quả `node tu_chay/cong.js chay`, `/soat-bao-mat`, báo cáo 7 mục.

CHƯA SOÁT ĐƯỢC:
- Chưa chạy `--day-du`, `node tu_chay/cong.js chay`, `bash ban_mau_pos/chay_thu.sh`; chưa chạy `dot_bien.py` (tiến trình nền đang chạy).
- Chưa dựng thử lỗi 2 bằng kho giả: kết luận rút từ việc đọc nhatKyCaiDat.js:158-160, tiers.js:116, pinChuQuan.js bộ đếm id=1.
- Chưa đọc kỹ toàn bộ diff của CaiDat/GiftCard.jsx, Kenh/CaiDatKenh.jsx, phần còn lại của HUYLIEN2 / HOANTIEN2.
- Chưa đọc được bản demo artifact (ảnh 1–5).
- Không rà được nhánh `viec/*` song song (§9.3), số bước 103 có thể trùng việc khác.
- Không mở client/dist.

BÀI HỌC:
- KHOÁ: mỗi lần thêm cổng máy chủ cho một quyền mở ô (MO_O), bài thử phải có ca "permissions của /auth/me có ô đó" và ca dựng `menu.luoiQuanLy(hasPermission)` từ đúng `permissions` máy chủ trả. Đột biến bỏ phần cộng ô ở `quyenCua` phải BẮT.
- KHOÁ: phép tĩnh cho mọi cửa có `nk.choKhoiPhuc(...)` mà thân cửa lại gọi `kiemPinChuQuan(req.body.pin)` (tiers.js) — chỉ ĐỎ khi `choKhoiPhuc` cho vai khác owner qua.
- KHOÁ: bảng sao lưu có chú thích "chỉ thêm" phải nằm trong `BANG_KHONG_KHOI_PHUC` hoặc bị bỏ qua ở `lapKeHoachBoKhoa` (phép trong bộ kiểm).
- NGUYÊN TẮC (K4): kế hoạch mở cổng "chỉ chủ quán" phải GỌI TÊN từng hành động, không chỉ số dòng (":148" thực ra là huỷ gift card — chủ quán không thấy để duyệt).
- NGUYÊN TẮC (K4): đổi cách xác nhận (mật khẩu → PIN duyệt) thì liệt kê MỌI ô nhập, kể cả ô nội tuyến không qua hộp chung (HopHoan, TramIn). Mỗi ô phải có đường "chưa đặt → đặt ngay".
- NGUYÊN TẮC (K1): phần phiếu ghi "làm trong việc này" mà không làm được vì Phạm vi (phiếu kho, Q11) thì ghi `## Câu hỏi` hoặc Phát hiện, không bỏ lặng.
- NGUYÊN TẮC: thu quyền ngầm (đổi vai, xoá tài khoản) cũng là "tắt", phải ghi nhật ký như bật / tắt tay.
```
- Bộ đột biến (chạy song song lúc soát, HEAD 10ef343): ĐỐI CHỨNG xanh 104/0 · **74/75 BẮT** · `BV-BUOC-103-TAT` LẠC (bài sập, không in dòng tổng) → sửa trong vòng 1.

## Vòng sửa 1 (sau soát độc lập vòng 1, 23.12.2026)
| Lỗi soát | Sửa | Ca thử (đỏ trên gốc 11ec74a) | Đột biến |
|---|---|---|---|
| 1 ô MO_O không tới quầy | `server/routes/auth.js` `quyenCua` cộng ô của MO_O khi có mã (CÙNG bảng với cổng middleware/auth.js) | B4b (permissions + menu dựng từ `luoiQuanLy` thật) · B4c | BV-ME-MO-O · VS-ME-MO-O-MOI-O |
| 2 khôi phục Hạng tốn lượt PIN chủ quán | `server/utils/nhatKyCaiDat.js` một vị từ `nguoiKhoiPhucDuoc(user, cua)` — cửa tự đòi PIN chủ quán / chỉ chủ quán (`tiers`, `quyen`) chỉ owner; dùng ở `choKhoiPhuc` (chặn TRƯỚC khi đọc PIN), cờ `khoi_phuc_duoc` và `GET /:id/khoi-phuc` (K4: đường thứ ba cùng khuôn) | D-KP (403 cả hai cửa, bộ đếm `pos_pin_chu_quan.sai` không tăng, cờ quản lý false · chủ quán true) | BV-KP-CHI-CHU · VS-KP-CO-BO-CUA · BV-KP-DUNG-YC |
| 3 huỷ thẳng gift card mở ngoài chữ phiếu | `server/routes/gift-card.js` `POST /:id/huy` về chỉ chủ quán như gốc (`chiChuHoac('chi_chu_quan')`); quản lý xin qua việc `huy_gift` như cũ | E "huỷ thẳng gift card (PIN duyệt) → 403" (bỏ dòng D cũ khoá hành vi sai) | BV-HUY-GIFT-CHI-CHU |
| 4 luật 12 / Q11 chưa đủ | KHÔNG tự làm — ghi `## Câu hỏi (vòng sửa 1)` dưới | — | — |
| 5 ô PIN trên màn không có đường đặt PIN lần đầu | `HoiPin` thêm `datNgay` (mở thẳng bước đặt PIN) · `Orders/HopHoan.jsx` (bắt CAN_DAT_PIN_DUYET qua `lyDoLoi` của bamGui, HoiPin NGOÀI nền hộp) · `TramIn/index.jsx` CaiTram. Rà K4: `grep 'PIN duyệt\|pin_duyet' client/src` — mọi chỗ khác đã qua HoiPin (GoiNap, GiftCard, HoKinhDoanh, CaiDatKenh, CaiDatViec, HopDuyet, NhatKyCaiDat, ViKhach, TangKhach, GiftCardKhach, HopHuyDon) | I10 · I11 · I12 · I13 | BV-HOIPIN-DAT-NGAY · BV-HOAN-DAT-PIN · VS-HOAN-HOIPIN-TRONG-NEN · BV-TRAM-DAT-PIN |
| 6 nhật ký thu ngầm | `ghiNkQuyenThem` về `server/utils/quyenThem.js` (một chỗ) · đổi vai khỏi quản lý + xoá tài khoản ghi mỗi mã một dòng bat 0 trong CÙNG giao dịch (`nk.ghi`) · tự đặt PIN: UPDATE + nhật ký một giao dịch | F7b · F7c · F7d (K5 sửa tên không ghi) · C10 | BV-NK-DOI-VAI · VS-NK-DOI-VAI-BAT · BV-NK-XOA-TK · BV-NK-TU-DAT-PIN (đổi theo chỗ mới) |
| 7 sao lưu | `pos_quyen_them_nk` vào `BANG_KHONG_KHOI_PHUC` (như `pos_xoa_tai_khoan`) · `/backup/info` bỏ bảng này với người khác owner (`BANG_CHI_CHU_XEM`) | H5 · H6 | BV-BK-KHONG-KP · BV-BK-INFO-AN · VS-BK-INFO-AN-CA-CHU |
| 8 chú thích cũ | `server/utils/giaoHang.js` (3 chỗ) · `server/viec/duong.js` "mật khẩu" → "PIN duyệt" | — | — |
| 9 lệch kế hoạch | `PUT /:id/quyen-them`: trao cho quản lý đang TẮT → 400 `CHI_TRAO_QUAN_LY`; THU vẫn được (K5). GET `/users/quyen-them` GIỮ — ghi lệch dưới | A4b | BV-TRAO-TAT · VS-TRAO-TAT-CHAN-THU |
| nghi ngờ: đặt lại PIN không xoá đếm sai | `DELETE /:id/pin-duyet` gọi `dangNhapDung('nv#<id>', 'pin_duyet')` sau commit | C8b | BV-DAT-LAI-XOA-DEM |
| nghi ngờ: Đánh giá Google đổi hành vi chủ quán | `CaiDat/DanhGiaGoogle.jsx`: chủ quán gửi đủ hai ô như gốc; chỉ quản lý bỏ ô trống | I14 | — |
| nghi ngờ: thiếu đột biến vế owner | — | (các ca D) | BV-DUOC-LAM-CHU |
| đột biến LẠC vòng trước | `BV-BUOC-103-TAT` xoá trọn dòng `if (...) await tx.run(...)` (bản cũ để lại `if` thiếu thân → bài sập) | H2 | BV-BUOC-103-TAT |

- **Lệch kế hoạch ghi lại (lỗi 9):** kế hoạch 1.3 ghi "bỏ cửa GET riêng", code GIỮ `GET /users/quyen-them` (chỉ chủ quán — A3 · A6 khoá; quản lý / nhân viên 403). Lý do: màn ★ của chủ quán
  cần tên 14 quyền khi GET `/users` chưa trả; gộp vào GET `/users` phải đổi màn Cài đặt + bài cũ mà không thêm an toàn. Câu "nhận hết" ở lượt 3 là SAI — sửa lại ở đây.
- **F6 (nêu rõ theo soát):** luật 9 lọc GET `/users` theo CÙNG vị từ cho MỌI người khác owner có ô `manage_users` — cả quản lý KHÔNG được trao (không thấy chủ quán / quản lý khác).
  Kế hoạch 8.2 đã nêu, chủ quán duyệt; đây là đổi hành vi của "quản lý không được trao" — báo lại cho rõ.
- **Hạ vai giữ `pin_duyet_bam`** (nghi ngờ soát): chưa có luật — để nguyên (PIN chỉ dùng khi là quản lý; lên lại quản lý thì PIN cũ dùng lại được, chủ quán đặt lại được). Phát hiện.
- Bài thử: `thu_QUYENTHEM1.js` trên gốc **18 đạt · 101 hỏng** (mọi ca mới đỏ, trừ ca E huỷ thẳng gift card — gốc vốn chỉ chủ quán, ca khoá); trên HEAD **119 đạt · 0 hỏng**.

## Câu hỏi (vòng sửa 1, VIẾT LẠI ở vòng sửa 2) — luật 12 / Q11: còn hai chỗ máy KHÔNG tự làm
**Q12.** Bạn trả Q11 "CÓ — áp cả In lại gift card, Phiếu kho". Máy đã làm luật 12 (người xin chọn ĐÚNG MỘT người duyệt, mặc định chủ quán; chỉ người đó +
chủ quán duyệt được) cho **In lại gift card** (vòng 1) và — sửa ở vòng 2 theo soát độc lập: bản Q12 cũ ghi sai rằng màn Ví / Gift card là màn bản mẫu; thật ra
`client/src/components/ViKhach.jsx`, `GiftCardKhach.jsx` nằm trong Phạm vi `components/**` — **Chỉnh ví tay** và **Huỷ gift card** (hộp `HopGuiDuyet`). Còn lại:
1. **Phiếu kho** — hộp gửi phiếu nằm ở `client/src/pages/Kho/**`, NGOÀI Phạm vi (Q10 không thêm). Chỉ sửa máy chủ thì phiếu gửi từ màn kho (không gửi người
   duyệt) sẽ tự về chủ quán — đổi cách quán đang làm mà không có nút chọn.
2. **Huỷ đơn giao khách chưa tài khoản** (`huy_hoan_ngoai_may`) — hộp ở `client/src/pages/Orders/HopHuyDon.jsx` thuộc màn Lịch sử đơn của bản mẫu ĐÃ CHỐT
   (P18; CLAUDE.md §9: đổi thiết kế phải sửa bản mẫu trước và hỏi chủ quán).
Hôm nay hai việc này vẫn chạy như cũ (mặc định Cài đặt việc "Chỉ chủ quán" nên đã chỉ một người duyệt). → **Đề xuất:** làm một phiếu riêng (thêm
`client/src/pages/Kho/**` + sửa bản mẫu P18), sau khai trương việc này. Bạn chỉ cần trả lời: "đồng ý làm phiếu riêng".

## Phát hiện (vòng sửa 1)
- `client/src/pages/Kho/index.jsx:159` vẫn truyền prop `chuQuan={vaiTro === 'owner'}` cho thẻ BanKhongKiemKho — thẻ đã tự đọc `hasPermission('qt_ban_khong_kiem')`
  (`CaiDat/BanKhongKiemKho.jsx:40`), prop bị bỏ qua; ngoài Phạm vi, dọn khi phiếu kho chạm tới.
- Hạ vai quản lý giữ `pin_duyet_bam` (xem trên) — chưa có luật, để nguyên.

## Soát độc lập — vòng 2 (`/ra-soat`, agent độc lập, 23.12.2026) — chép nguyên văn
```
KHÔNG ĐẠT

Tóm tắt bằng lời thường: cả 9 lỗi vòng 1 đã được sửa đúng ở phần mã chạy. Mình chạy `node cong_cu/thu_QUYENTHEM1.js` ra 119 đạt · 0 hỏng, và dựng thử client vào thư mục nháp thì ra đúng tên băm `index-B0tSM4Ww.js` như `client/dist` đang có. Phần sửa không gây lỗi tiền hay bảo mật mới. Vẫn KHÔNG ĐẠT vì hai lý do: (1) còn thiếu 2 mục nghiệm thu (kết quả đột biến vòng này, thao tác thử tay); (2) còn 7 lỗi NHẸ, trong đó Câu hỏi Q12 đưa cho chủ quán một lý do sai với bản mẫu.

LỖI TÌM ĐƯỢC:
1. `viec/QUYEN-THEM-1/trang_thai.md` (## Câu hỏi vòng sửa 1, Q12 ý 2) — Q12 nói Chỉnh ví tay và Huỷ gift card nằm ở "các màn của bản mẫu ĐÃ CHỐT (CLAUDE.md §9)". Sai với thực tế:
   - `ban_mau_pos/ban_mau_pos.html` có 0 chỗ "gift" và 0 chỗ "ngoài máy".
   - Bảng phạm vi bản mẫu `ban_mau_pos/DAC_TA.md:15-31` không có Ví khách hay Gift card khách.
   - Hai màn đó là `client/src/components/ViKhach.jsx:41,73` và `client/src/components/GiftCardKhach.jsx:78-93`, đều nằm trong Phạm vi (`client/src/components/**`). Cả hai gửi qua `guiXin` chung (`components/xinDuyet.js:34`). Máy chủ chỉ cần mở rộng `LOAI_CHON` (`server/viec/duong.js:142`).
   - Phiếu Q11 ghi "làm trong việc này". Vậy chinh_vi và huy_gift lẽ ra làm được trong Phạm vi. Trong vòng 1, phiên chính còn sửa chính GiftCardKhach (nút in thẳng, hộp xin in chọn người), nên lập luận "màn đã chốt" cũng không nhất quán.
   - Phần đúng: Phiếu kho (`client/src/pages/Kho/**` ngoài Phạm vi; chỉ sửa máy chủ sẽ đổi luồng mà không có nút) thì dừng hỏi là đúng luật. huy_hoan_ngoai_may (HopHuyDon ở ngăn Đơn, thuộc phạm vi bản mẫu DON-GOP-1/P18) thì hỏi cũng có lý.
   - Khuôn K1. Mức NHẸ về mã (không mở lỗ tiền, vì mặc định `ai_duyet:'chu'` ở `server/viec/tinh.js:12,15,17`), nhưng PHẢI sửa trước khi gửi chủ quán: chủ quán sẽ quyết dựa trên một lý do sai.
2. Chú thích "mật khẩu" cũ còn sót. Vòng 1 (lỗi 8) chỉ sửa đúng 2 chỗ người soát chỉ ra, không grep cả khuôn. Còn lại:
   - `server/viec/duong.js:117` và `:120` ("quyền trước mật khẩu / PIN", "báo trước mật khẩu"), cùng file với dòng :93 vừa sửa;
   - `server/routes/wallets.js:231` ("quản lý làm thẳng bằng mật khẩu");
   - `server/viec/tinh.js:23` ("quản lý có ô làm thẳng bằng mật khẩu");
   - `server/viec/duLieu.js:134, 206, 273`.
   Thực tế quản lý đã duyệt bằng PIN duyệt (`server/utils/xacNhanDuyet.js:10-13`). Khuôn K4 + K1 (TU-CHAY-6). NHẸ.
3. `server/routes/backup.js:236-237` — chú thích cũ của `BANG_KHOI_PHUC` ("một chỗ lọc cho xem trước + khôi phục: trang mang nhãn bảng nd_*…") bị dời sang cuối dòng `BANG_CHI_CHU_XEM`. Dòng đó giờ mang hai chú thích, cái thứ hai sai nghĩa. Khuôn K1 (chú thích là khẳng định). NHẸ.
4. Cờ `khoi_phuc_duoc` chỉ trừ hai cửa đòi PIN chủ quán (`server/routes/nhat-ky-cai-dat.js:35`, `server/utils/nhatKyCaiDat.js:348-349`, bộ `CUA_CHI_CHU_KHOI_PHUC = {tiers, quyen}`). Cờ không xét quyền của cửa đích. Hệ quả: quản lý có qt_khoi_phuc nhưng thiếu qt_goi_nap vẫn thấy nút "Khôi phục" ở dòng Gói nạp / Mệnh giá (`client/src/pages/NhatKyCaiDat/index.jsx:51`), bấm thì 403 ở `chiChuQuan` (`goi-nap.js:77`, `gift-card.js:72`). Dòng Cài đặt mang khoá chỉ chủ quán (kho, Q6) hoặc khoá của quyền thêm khác cũng vậy: gõ PIN duyệt xong mới bị 403. Kế hoạch `ke_hoach.md:87` chấp nhận ("cửa đích tự kiểm"), nhưng luật 5 của phiếu là "không có quyền thì KHÔNG HIỆN". Máy chủ vẫn chặn nên không lộ tiền. Khuôn K4 / luật 5. NHẸ.
5. Bài thử nhóm I của vòng sửa 1 chỉ dò chuỗi mã nguồn:
   - I10, I11, I12 và các đột biến BV-HOIPIN-DAT-NGAY, BV-HOAN-DAT-PIN, BV-TRAM-DAT-PIN (`dot_bien.py:144,146`) chỉ xoá đúng chuỗi mà regex tìm, nên bắt là đương nhiên. Một đột biến như `doi('pin', '')` trong `chay` của HopHoan (`client/src/pages/Orders/HopHoan.jsx:101`) hay hỏng nhánh vẽ `{dat && …}` của HoiPin sẽ SỐNG. Bài học BAO-1a: khoá nhánh vẽ.
   - I13 (`cong_cu/thu_QUYENTHEM1.js:650-651`): chú thích ghi "K4: MỌI ô type=password ở màn có PIN duyệt", nhưng bài lọc từ danh sách cứng 2 file. Tên ca nói một đằng, máy kiểm một nẻo. Mình grep lại thì đúng là chỉ 2 file đó có ô PIN duyệt trên màn; các ô password còn lại thuộc chủ quán, đăng nhập hoặc đổi mật khẩu. Vậy hôm nay không thiếu chỗ, nhưng không có khoá cho chỗ mới.
   - I14 (`:649`) là ca K5 "như gốc" mà lại ĐỎ trên gốc (`bang_chung_do.txt:108`), vì regex khoá hình dạng `chu ||`. Trong khi đó `bang_chung_do.txt:9` ghi "18 ca xanh trên gốc là ca K5".
   Khuôn K3. NHẸ.
6. `client/src/pages/Orders/HopHoan.jsx:93` — object truyền vào `bamGui` có hai khoá `lyDoLoi` (`lyDoLoi, …, lyDoLoi: lyDo`). Hàm định dạng lỗi `lyDo` lại kèm việc phụ `setCanDat(true)` (`:90`). Ca I11 còn khoá đúng hình dạng này. Cách gọn: một khoá `lyDoLoi: lyDo`, hoặc bắt CAN_DAT_PIN_DUYET ở nhánh `loi` của `bamGui`. Đơn giản / K7. NHẸ.
7. `server/routes/users.js:384` — trao cho quản lý đang tắt trả lại mã `CHI_TRAO_QUAN_LY` (dùng chung với "không phải quản lý"). Màn ★ (`client/src/pages/Settings.jsx:104`) vẫn hiện công tắc cho tài khoản tắt; bấm thì chỉ hiện toast lỗi. Một quy tắc máy chủ mới mà màn không theo (K4, nhẹ). LUAT §2 muốn mỗi tình huống một `code`. NHẸ.

Các lỗi vòng 1, kiểm từng cái:
- Lỗi 1 (ô MO_O): ĐÚNG. `server/routes/auth.js:18-22` dùng chung bảng `MO_O` với `middleware/auth.js:116`; cả đăng nhập (`:100`) lẫn `/me` (`:123`) đi qua `quyenCua`. Ca B4b dựng menu thật từ `luoiQuanLy`.
- Lỗi 2: ĐÚNG. Chặn trước khi đọc PIN (`nhatKyCaiDat.js:360`); đủ ba đường (choKhoiPhuc, cờ, `GET /:id/khoi-phuc` ở `nhat-ky-cai-dat.js:51`). Mình rà mọi cửa `choKhoiPhuc` (kho `mon`, `quyen`, `goi_nap`, `mau_voucher`, `cai_dat`, `gia_loat`, `tiers`, `menh_gia`): chỉ `tiers.js` gọi `kiemPinChuQuan` trong thân (đối chiếu danh sách file có `kiemPinChuQuan`), nên bộ hai cửa là đủ.
- Lỗi 3: ĐÚNG (`gift-card.js:150`). Màn không có đường huỷ thẳng cho quản lý (`GiftCardKhach.jsx:81-93`).
- Lỗi 5: ĐÚNG; lớp z của HoiPin (9500, `index.css:975`) nằm trên NenHoan (1100).
- Lỗi 6: ĐÚNG (`users.js:171-182, 334-337`, `quyenThem.js:80-88`). grep `quyen_them =` / `DELETE FROM pos_users` cho thấy không còn đường thu ngầm nào khác.
- Lỗi 7: ĐÚNG.
- Lỗi 9: ĐÚNG.
- Lỗi 4: xem lỗi 1 ở trên. Lỗi 8: xem lỗi 2 ở trên.

NGHI NGỜ:
- `server/routes/users.js:391` — `dangNhapDung('nv#id','pin_duyet')` còn trừ đi 1 lượt ở bộ đếm chung theo `nv#id` (`gioiHanDangNhap.js:47-51`, "trả lại lượt vừa giữ"), dù lần đặt lại không giữ lượt nào. Bấm đặt lại nhiều lần sẽ rút dần bộ đếm chung của mật khẩu + PIN. Chỉ chủ quán bấm được nên không thành lỗ, nhưng sai ý hàm. Gọn hơn: một hàm "xoá đếm cặp" riêng.
- `users.js:154` vs `:171-182` — PUT `/users/:id` đọc `user` ngoài giao dịch, rồi xoá `quyen_them` vô điều kiện và ghi nhật ký theo bản đã đọc. Nếu chủ quán trao một mã từ tab khác đúng lúc đó, mã ấy bị xoá mà không có dòng nhật ký. Hiếm, chưa dựng thử.
- `pos_quyen_them_nk` trong `BANG_KHONG_KHOI_PHUC` cũng vào `BANG_TIEN_CHEP` (`backup.js:282`). Khôi phục sổ tiền vào máy trống sẽ xoá nhật ký của máy mới rồi chép nhật ký cũ (`pos_users` thì bị bỏ qua), nên nhật ký và cột lệch nhau. Chưa có luật nói rõ.
- HoiPin `datNgay`: nếu PIN vừa được đặt ở tab khác, máy chủ trả 409 PIN_DUYET_DA_CO, báo dưới ô (`loiPin.js:4`), và hộp kẹt ở chế độ đặt PIN, không chuyển sang hỏi PIN.
- `gift-card.js:148-150`: `chiChuHoac('chi_chu_quan', …)` dựa vào việc `duocLam` trả false cho mã không phải qt_* — tối nghĩa (chú thích còn gõ sai "Duocam"). Vòng 1 thêm ba cách viết "chỉ chủ quán" khác nhau (gift-card, `nhatKyCaiDat.js:349`, `backup.js:378`), trái tinh thần nghiệm thu 1 "một hàm, không rải so sánh vai".
- `CUA_CHI_CHU_KHOI_PHUC` giữ bằng tay. Chưa có phép tĩnh "cửa có choKhoiPhuc mà thân gọi kiemPinChuQuan thì phải nằm trong bộ" (bài học KHOÁ của vòng 1 chưa làm), nên cửa mới sau này sẽ lặp lại lỗi 2. Vế 'quyen' của cờ chưa có ca.
- Bằng chứng đỏ chạy trên gốc 11ec74a. Các lỗi do chính nhánh gây ra (lỗi 1, 2, 3, 6, 7) có bằng chứng thật nhờ đột biến đưa đúng lỗi cũ trở lại (BV-ME-MO-O, BV-KP-CHI-CHU, BV-HUY-GIFT-CHI-CHU, BV-NK-DOI-VAI/XOA-TK, BV-BK-KHONG-KP), đúng luật TACH-GL. Kết quả chạy của các đột biến này chưa có.

NGHIỆM THU: 5/7 mục có bằng chứng · mục thiếu: (5) kết quả đột biến của bộ sau vòng sửa 1 (`trang_thai.md` mới có bảng tên, chưa có BẮT/SỐNG/LẠC); (7) 1–3 thao tác chủ quán thử tay.
- (1) Máy chủ owner hoặc quyền thêm, mục 7 chỉ owner: ca D, E (`thu_QUYENTHEM1.js:445-466`), D-KP `:426`.
- (2) Trao / thu có hiệu lực ngay: D-N2, F7.
- (3) Giao diện: B4b dựng menu thật + I1–I4. Phần I chỉ là phép tĩnh, và bản demo artifact chưa đối chiếu được.
- (4) PIN duyệt: C1–C10, C8b, I10–I13.
- (6) K5: các ca D (owner / quản lý mọi mã trừ mã này / nhân viên), F3, F7d, I14.
- Ngoài danh sách nghiệm thu, chưa có: `/soat-bao-mat` (phiếu bắt buộc), `node tu_chay/cong.js chay`, `--day-du` sau vòng 1, báo cáo 7 mục.

CHƯA SOÁT ĐƯỢC:
- Không chạy `node kiem_tra_truoc_khi_giao.js --day-du`, `node tu_chay/cong.js chay`, `bash ban_mau_pos/chay_thu.sh`, `dot_bien.py`.
- P1: kiểm bằng cách dựng `client` vào `/tmp/claude-0/s/814755620973/scratchpad/distthu`: ra cả 3 tên tệp trùng `client/dist/assets`. Commit 36a55951 sửa HoiPin SAU lần dựng 2f1dac69, nhưng chỉ đổi hình dạng mã, kết quả dựng không đổi, cây kho sạch.
- Chưa dựng thử bằng kho giả các nghi ngờ (chen nhau PUT /:id, khôi phục sổ tiền có `pos_quyen_them_nk`, HoiPin kẹt 409).
- Không đọc được bản demo artifact; không rà được nhánh `viec/*` song song (LUAT §9.3, số bước 103).
- Không đọc lại toàn bộ 109 file của nhánh. Phần vòng 1 đã soát được đọc lướt theo diff, tập trung vào `git diff 10ef343f HEAD`.

BÀI HỌC:
- KHOÁ: phép tĩnh "mọi cửa có `nk.choKhoiPhuc(cua)` mà thân (hoặc hàm phụ) gọi `kiemPinChuQuan` thì `cua` phải nằm trong `CUA_CHI_CHU_KHOI_PHUC`". Đột biến thêm một cửa như vậy phải ĐỎ.
- KHOÁ: cờ `khoi_phuc_duoc` lấy CÙNG vị từ với cổng cửa đích (luật 5), có ca "quản lý có qt_khoi_phuc, không có qt_goi_nap → cờ false ở dòng Gói nạp".
- KHOÁ: thay I13 bằng phép quét MỌI file `client/src` có ô PIN gửi `pin`/`pin_duyet` tới cửa dùng `xacNhanPin`/`xacNhanNguoiDuyet`: phải là HoiPin hoặc có nhánh CAN_DAT_PIN_DUYET. Các ca màn (I10–I12) dựng thật bằng bản giả useAuth như BANTHU1/NHUCAU1, không dò chuỗi.
- NGUYÊN TẮC (K4): sửa lỗi "chú thích cũ" người soát chỉ ra thì grep CẢ khuôn trong mọi file (`mật khẩu` + duyệt/làm thẳng), không chỉ sửa đúng dòng được nêu. Vòng này `viec/duong.js:117,120` sót ngay cùng file.
- NGUYÊN TẮC (K1): viện dẫn "màn bản mẫu đã chốt" để không làm phải kèm dòng trong bảng phạm vi `ban_mau_pos/DAC_TA.md` hoặc grep `ban_mau_pos.html`. Q12 viện dẫn cho Ví và Gift card trong khi bản mẫu không có hai màn đó.
- NGUYÊN TẮC (K3): ca gắn nhãn K5 "như gốc" phải XANH trên gốc. Ca K5 đỏ trên gốc là đang khoá hình dạng mã, không khoá hành vi.
```
- Bộ đột biến sau vòng sửa 1 (HEAD 36a5595, chạy riêng lúc soát): ĐỐI CHỨNG xanh 119/0 · **94/95 BẮT** · `BV-NK-KHOI-PHUC` HỎNG (neo còn chuỗi cũ trước khi đổi sang
  vị từ `nguoiKhoiPhucDuoc`) → sửa neo ở 2293e9a, chạy lại riêng: BẮT → **95/95**.

## Vòng sửa 2 (sau soát độc lập vòng 2, 23.12.2026)
| Lỗi / nghi ngờ soát | Sửa | Ca thử (đỏ trên gốc 11ec74a, xanh trên HEAD) | Đột biến |
|---|---|---|---|
| 1 Q12 viện dẫn sai "màn bản mẫu" cho Ví / Gift card | Luật 12 cho **Chỉnh ví tay** + **Huỷ gift card**: `server/viec/tinh.js` `LOAI_CHON` (một chỗ, `duong.js` dùng lại) · `duLieu.js` `chonNguoiDuyet` dùng chung cho `xinIn` và `xinViec` (chỉ khi XIN, không khi làm thẳng) · màn `components/HopGuiDuyet.jsx` (chọn MỘT người, mặc định chủ quán) nối vào `ViKhach.jsx`, `GiftCardKhach.jsx`; `xinDuyet.js` câu báo không nói "chủ quán" khi đã chọn người. Q12 viết lại: chỉ còn Phiếu kho + Huỷ đơn giao khách chưa tài khoản | G8 · G9 · G10 · G11 · G12 · G13 · G14 (K5 làm thẳng) · I15 · I15b (hộp dựng THẬT) · I16 | BV-CHON-XIN-VIEC · VS-LOAI-CHON-THIEU · BV-LOAI-CHON-ROUTE · VS-CHON-XIN-LAM-THANG · BV-GD-MAC-DINH · VS-GD-RONG-VAN-GUI · VS-GD-GUI-SAI-NGUOI · BV-VI-GUI-NGUOI · BV-GIFT-GUI-NGUOI |
| 2 chú thích "mật khẩu" còn sót | grep CẢ khuôn (`mật khẩu` + duyệt / làm thẳng / PIN) trong `server/`: `viec/duong.js`, `viec/tinh.js`, `viec/duLieu.js`, `routes/wallets.js` → "PIN duyệt"; grep lại sau sửa: không còn dòng nào nói mật khẩu cho việc duyệt | — | — |
| 3 chú thích `backup.js` lạc chỗ | dời về `BANG_KHOI_PHUC` | — | — |
| 4 cờ `khoi_phuc_duoc` bỏ qua cổng cửa đích (luật 5) | `nhatKyCaiDat.js` `CONG_CUA` (8 cửa → ô / mã của cửa) + `QT_KHOA` (khoá trong thân: `cai_dat.doi_qua_bat` → `qt_ban_khong_kiem`) + `nguoiKhoiPhucDong`; ô theo vai đọc qua `quaO` CHUNG với `checkPermission` (`middleware/auth.js`). Danh sách nhật ký và `GET /:id/khoi-phuc` dùng cùng vị từ (403 PERMISSION_DENIED) | D-Q4 · D-KP2 (+ K5 có quyền → cờ true) · D-KP4 (phép tĩnh: quét MỌI cửa `nk.choKhoiPhuc` trong `server/` → cổng phải BẰNG `CONG_CUA`; cửa gọi `kiemPinChuQuan` phải nằm trong `CUA_CHI_CHU_KHOI_PHUC`; `QT_KHOA` khớp `settings.js`) | BV-KP-CONG-CUA · VS-KP-QT-KHOA · VS-KP-CONG-LECH · VS-KP-CO-BO-CONG · BV-KP-DUNG-CONG · BV-QUA-O-VAI · BV-MO-O · VS-MO-O-MOI-QUYEN |
| 5 nhóm I chỉ dò chuỗi; I13 danh sách cứng; I14 nhãn K5 mà đỏ trên gốc | Khung dựng màn THẬT bằng esbuild (hook giả tối thiểu): I10 / I10b / I10c (HoiPin), I14a / I14b (Đánh giá Google — I14a XANH trên gốc), I15 / I15b (HopGuiDuyet). I13 quét MỌI `.jsx` có ô PIN duyệt (không danh sách cứng) | I10–I10c · I13 · I14a · I14b · I15 · I15b | BV-HOIPIN-409 · BV-HOIPIN-DAT-NGAY · BV-DG-QL-GUI-TRONG · VS-DG-CHU-BO-TRONG · BV-DG-QL-DOC-NHAT-KY |
| 6 `HopHoan` hai khoá `lyDoLoi` | còn một `lyDoLoi: lyDo` | I11 | BV-HOAN-DAT-PIN · VS-HOAN-PIN-RONG |
| 7 trao cho tài khoản tắt dùng lại `CHI_TRAO_QUAN_LY`; màn không khoá | mã riêng `TK_DANG_TAT`; màn ★ khoá ô CHƯA bật khi tài khoản tắt (thu lại vẫn được — K5) + câu nhắc | A4b · I17 | BV-TRAO-TAT · VS-TRAO-TAT-MA-CU · BV-SAO-TAT-KHOA |
| nghi ngờ: đặt lại PIN trừ cả đếm IP | `gioiHanDangNhap.js` `xoaDemCap` chỉ xoá đếm của cặp (`dangNhapDung` trừ cả đếm IP) | C8c | BV-DAT-LAI-XOA-DEM · VS-DAT-LAI-TRA-IP · BV-XOA-DEM-CAP |
| nghi ngờ: HoiPin kẹt khi 409 | `PIN_DUYET_DA_CO` → về bước hỏi PIN, câu dưới ô, không chạy việc, không đóng | I10c | BV-HOIPIN-409 |
| nghi ngờ: ba cách viết "chỉ chủ quán" | một hằng `CHI_CHU` (`quyenThem.js`) dùng ở `gift-card.js`, `nhatKyCaiDat.js`, `backup.js` | E huỷ thẳng gift card · D-KP · H6 | BV-HUY-GIFT-CHI-CHU · BV-KP-CHI-CHU · BV-BK-INFO-AN · VS-BK-INFO-AN-CA-CHU |

- Bài thử `thu_QUYENTHEM1.js`: trên gốc **19 đạt · 118 hỏng** (19 ca xanh là K5 "như gốc", gồm I14a); trên HEAD **137 đạt · 0 hỏng**. Bản trước khi vá vòng 2 (ff0b8886): 119 đạt · 17 hỏng — đúng 17 ca mới.
- Bộ đột biến (119 tên, ĐỐI CHỨNG xanh 136/0, chạy ở ce6bb80f): **118/119 BẮT**, `VS-CHON-XIN-LAM-THANG` SỐNG (thiếu ca làm thẳng) → thêm ca G14 (6aa22373), chạy lại riêng `VS-CHON-XIN-LAM-THANG BV-CHON-XIN-VIEC`: 2/2 BẮT → **119/119**.
- Không sửa (ghi lại): `PUT /users/:id` đọc vai ngoài giao dịch (chen nhau hiếm, chỉ chủ quán gọi được) · `pos_quyen_them_nk` nằm trong bảng chép khi khôi phục sổ tiền (nhật ký chỉ thêm, chép lại không đổi quyền) · hạ vai giữ PIN duyệt (vòng 1 đã ghi).
- **Bài cũ đổi theo hành vi chủ quán đã duyệt (LUAT §6.8):** `npm test -- --day-du` lần 1 sau vá đỏ `thu_CANDUYET2.js` — luật 12 làm yêu cầu Chỉnh ví / Huỷ gift card KHÔNG chọn người
  duyệt (tab quầy cũ, gọi API thẳng) gửi chủ quán, nên quản lý bị chặn ở cổng người duyệt (`NGUOI_DUYET_KHAC`, thứ tự kiểm có sẵn từ LAM-LAI-1, không đổi) thay vì
  `CAN_CHU_QUAN`; ca chen nhau "quản lý + chủ quán cùng duyệt" nay nhân viên chọn quản lý `ql_cd2`. Sửa 2 ca C4 (chỉnh ví + huỷ gift — K4 cùng khuôn) + 1 dòng xin của C3.
  Bản sửa trên gốc: 67 đạt · 23 hỏng (đỏ thêm đúng 2 ca C4 so với 21 trước) · trên HEAD 90/90 · `SỐ CA cong_cu/thu_CANDUYET2.js: 90`. Không phải `## Bài thử cũ sửa` (bản gốc của bài đỏ trên code mới — §6.9).

## Soát độc lập — vòng 3 (`/ra-soat`, agent độc lập, 23.12.2026, vòng CUỐI) — chép nguyên văn
```
KHÔNG ĐẠT — vòng 3 chỉ còn lỗi NHẸ. Theo LUAT §6.5 thì máy làm luôn vòng sửa 4 trong phiếu, không cần hỏi chủ quán.

Tóm tắt bằng lời thường: 7 lỗi của vòng 2 đều đã sửa đúng ở phần mã chạy. Mình chạy lại thì `thu_QUYENTHEM1.js` ra 137 đạt · 0 hỏng. Bản HEAD của bài chạy trên gốc 11ec74a ra 19 đạt · 118 hỏng, khớp `bang_chung_do.txt`. Dựng thử client ra đúng tên băm như `client/dist`. Hai đột biến chạy riêng đều BẮT. Không có lỗi tiền hay lộ thông tin mới. Vẫn chưa đạt vì 4 lỗi nhẹ. Lỗi đáng chú ý nhất: mình tự cài một đột biến làm nút "Gửi chủ quán duyệt" của nhân viên (Chỉnh ví, Huỷ gift card) không làm gì cả, mà cả `thu_QUYENTHEM1` lẫn `thu_CANDUYET2` vẫn XANH. Nghĩa là luồng nhân viên đang dùng hằng ngày không có bài thử khoá.

LỖI TÌM ĐƯỢC:
1. `client/src/components/HopGuiDuyet.jsx:72-74,81-95` — hộp chọn người duyệt LUÔN hiện, kể cả khi danh sách chỉ có một người. Phiếu luật 12 ghi: "Chỉ một người còn quyền thì chọn sẵn, không hỏi". Kế hoạch Q11 (`ke_hoach.md:329`, chủ quán đã duyệt "CÓ") cũng ghi "một người thì chọn sẵn". Mặc định của `chinh_vi` và `huy_gift` là `ai_duyet:'chu'` (`server/viec/tinh.js:12,15`), nên `nguoiDuyetChon` (`server/viec/duLieu.js:41-48`) thường chỉ trả chủ quán. Hôm nay, mỗi lần nhân viên xin Chỉnh ví hay Huỷ gift card đều thêm một hộp chỉ có một lựa chọn "Chủ (chủ quán)"; trước vòng 2 là gửi ngay. Đây là đổi hành vi của nhân viên ngoài chữ phiếu. Ca I15 (`cong_cu/thu_QUYENTHEM1.js:825`) chỉ thử danh sách 2 người, không có ca 1 người. Cách gọn: `ds.length === 1` thì gửi luôn `gui(ds[0].username)`, không vẽ hộp; thêm ca dựng thật cho trường hợp này. Khuôn K5 (luật phiếu). NHẸ.
2. `cong_cu/thu_QUYENTHEM1.js:829` (I16) và `:833` (I17) — hai ca màn này vẫn chỉ dò chuỗi (`/<HopGuiDuyet loai="chinh_vi"/`, `guiXin('chinh_vi', { ...duVi(), nguoi_duyet: n }`…). Mình ĐÃ CHẠY một đột biến tay trên bản sao HEAD (`/tmp/claude-0/s/814755620973/scratchpad/head3`, kịch bản `/tmp/claude-0/s/814755620973/scratchpad/dotbien_thu.py`), gồm hai chỗ:
   - `ViKhach.jsx:73` đổi `const xinVi = () => setGuiDuyet(true);` thành `() => {}`;
   - `GiftCardKhach.jsx:84` đổi nhánh `cachHuy === 'xin'` thành `return;`.
   Kết quả: `thu_QUYENTHEM1.js` **137 đạt · 0 hỏng**, `thu_CANDUYET2.js` **90 đạt · 0 hỏng** — đột biến SỐNG. Nhân viên mất hẳn đường xin hai việc này mà không bài nào đỏ. T3/T5 của CANDUYET2 (`thu_CANDUYET2.js:56-62`) cũng chỉ dò chuỗi. Cùng khuôn: I11, I12 (`:785,:788`) vẫn khoá hình dạng mã. Đột biến VS-HOAN-PIN-RONG thay đúng chuỗi mà regex tìm, nên bắt là đương nhiên. Cách sửa: dựng thật `ViKhach` / `GiftCardKhach` bằng khung `dungMan` sẵn có. Chạy luồng `cach='xin'` → bấm nút → thấy `HopGuiDuyet` trong cây → gọi `gui('qa')` → `viecApi.xin` nhận `nguoi_duyet:'qa'`. Thêm hai đột biến trên vào `dot_bien.py`. Khuôn K3 (bài học BAO-1a "khoá nhánh vẽ"). NHẸ.
3. Chú thích và chữ "chủ quán" / "mật khẩu" cũ còn sót ở client — vòng sửa 2 chỉ grep `server/` (trang_thai bảng vòng sửa 2, dòng lỗi 2). Còn lại:
   - `client/src/components/ViKhach.jsx:5`: "… → mật khẩu." — file này vừa sửa ở vòng 2;
   - `client/src/components/TangKhach.jsx:44`: "PIN / mật khẩu sai";
   - nút `ViKhach.jsx:107` và `:110` vẫn ghi "Gửi chủ quán duyệt", trong khi hộp mới cho gửi một quản lý (luật 12);
   - lời máy chủ `server/viec/duong.js:118` cũng còn 'bấm "Gửi chủ quán duyệt"'.
   Khuôn K4 + K1 — lặp đúng bài học vòng 2: "grep CẢ khuôn trong mọi file". NHẸ.
4. `client/src/components/HopGuiDuyet.jsx:68-89` chép gần nguyên phần chọn người của `client/src/components/HopXinIn.jsx:18-22,26,46-50`: cùng useEffect tải `viecApi.nguoiDuyet`, cùng `<select aria-label="Người duyệt">`, cùng câu "Chưa có người duyệt được — báo chủ quán". Hai chỗ cùng làm một việc, trái LUAT §2 và §9.2. Cách gọn: tách một thành phần `ChonNguoiDuyet({ loai, nguoi, setNguoi })` dùng cho cả hai hộp. Lỗi 1 (một người thì gửi luôn) cũng chỉ cần sửa một chỗ. Đơn giản / K4. NHẸ.

NGHI NGỜ:
- `cong_cu/thu_CANDUYET2.js` C4 (2 ca, chỉnh ví + huỷ gift) đổi kỳ vọng `CAN_CHU_QUAN` thành `NGUOI_DUYET_KHAC`. Nay cổng người duyệt (`duLieu.js:264`) che cổng Cài đặt việc (`duLieu.js:267`) với hai loại này. Cổng Cài đặt là chung mọi loại và còn được khoá ở `thu_VIECDUYET1.js:205` (in_gift), nên chưa thành lỗ. Nhưng với `chinh_vi` / `huy_gift`, nhánh "người được chọn bị gỡ quyền trong lúc chờ → thẻ về chủ quán" (phiếu luật 12; kế hoạch 8.5 `ke_hoach.md:251` có hứa ca "A bị khoá khi đang chờ") KHÔNG có ca nào, ở cả in_gift lẫn hai loại mới. Kịch bản: Cài đặt "ql", nhân viên chọn qa, chủ quán đổi sang "chu", qa duyệt → phải 403 `CAN_CHU_QUAN`, chủ quán duyệt → 200. Thêm nữa, `hop()` (`duLieu.js:426-431`) vẫn đưa thẻ đó cho qa với `duoc_duyet:false` — thẻ có hiện ở Cần duyệt của qa hay không là tuỳ màn (luật 5). Mình chưa đọc màn Cần duyệt.
- `server/utils/nhatKyCaiDat.js:168` nạp lười `require('../middleware/auth')` trong thân hàm để tránh vòng nạp. Chạy được, nhưng gọn hơn là route truyền `quaO` vào. Bài D-KP4 (`thu_QUYENTHEM1.js:~512-527`) đặt cứng tên `chiChu` của users.js. Hướng sai là ĐỎ (an toàn), chỉ là kém tổng quát.
- `QT_KHOA` chỉ có `doi_qua_bat`. Mình đối chiếu thì đủ cho hôm nay: khoá `cai_dat` khôi phục được chỉ gồm `flash_*` và `doi_qua_bat` (`nhatKyCaiDat.js:25`), và `flash_*` ở gốc vốn chỉ cần `manage_settings` (`git show 11ec74a:server/routes/settings.js` không có khoá flash). Nhưng D-KP4 chỉ so riêng `doi_qua_bat`. Nếu sau này thêm khoá vào `KHOI_PHUC_DUOC.cai_dat` mà khoá đó có cổng `duocLam` trong thân `settings.js` (danh_gia_*, qua_chao_mung_*…), sẽ không có phép nào ĐỎ.
- Nhánh có 2 commit của việc khác trên `kiem_tra_truoc_khi_giao.js` (`6b7ddf0a KHOP-TIEN-1`), nằm trong `git diff 3685edc1^ HEAD`. Mốc `3685edc1^` có thể không phải điểm rẽ nhánh. Mình không soát phần KHOP-TIEN-1.

NGHIỆM THU: 6/7 mục có bằng chứng · mục thiếu: (7) 1–3 thao tác chủ quán thử tay — **chưa tới bước**, không tính là lỗi code.
- (1) Máy chủ: owner HOẶC quyền thêm, mục 7 chỉ owner, một hàm `duocLam` (`server/utils/quyenThem.js:44`). Bằng chứng: các ca D, E, D-KP, D-KP2 (`thu_QUYENTHEM1.js:445-527`); `CHI_CHU` gom ba chỗ (`gift-card.js:149`, `nhatKyCaiDat.js:155`, `backup.js:379`).
- (2) Trao / thu có hiệu lực ngay, đổi vai tăng `phien_so`: D-N2 (`:515`), F7.
- (3) Giao diện: B4b dựng menu thật; I1–I4, I17 tĩnh. Có bằng chứng nhưng yếu (lỗi 2). Bản demo artifact chưa đối chiếu được.
- (4) PIN duyệt: C1–C10, C8b, C8c (`:298-330`), I10–I10c dựng thật (`:779-783`).
- (5) Đỏ trên gốc → xanh, đột biến từng vế: mình tự chạy gốc ra 19/118 (khớp `bang_chung_do.txt`), HEAD 137/0. `dot_bien.py` có 119 tên (đếm grep). Chạy riêng VS-CHON-XIN-LAM-THANG và BV-KP-CONG-CUA: đối chứng 137/0, 2/2 BẮT.
- (6) K5: ca D vế chủ quán / không mã / nhân viên, F5, F7d, G14, I14a (xanh trên gốc — mình đã kiểm), D-KP2 K5. Thiếu ca K5 cho luồng nhân viên xin qua màn (lỗi 2) và ca "một người duyệt" (lỗi 1).
- Bảng tình huống lỗi của phiếu: A3, F2, D qt_hoan_tien "thu lại" (`:424`), A4, E, C4/C5, H5, cấm `server/routes/kh/**` — `git diff --stat 3685edc1^ HEAD -- server/routes/kh` rỗng. Đủ.

Trả lời từng mục soát:
1. K3: bài đỏ trên gốc là đỏ thật (mình chạy lại). Khung esbuild dựng đúng file thật (`dungMan` bung từ `path.join(GOC, tep)`; `dot_bien.py` nối `client/node_modules` vào bản sao). Hook giả tối giản không che lỗi ở HoiPin, HopGuiDuyet, Đánh giá Google: đột biến BV-HOIPIN-409, VS-GD-* có trong bộ. Lỗ còn lại là các ca NỐI tĩnh (lỗi 2).
2. K4: grep `guiXin(` / `viecApi.xin(` / `xinIn(` trong `client/src` ra 5 chỗ: chinh_vi, huy_gift, in_gift đã chọn người; kim_cuong, tang_tay khoá "chu" nên đúng là không cần chọn. grep `mật khẩu` (duyệt / làm thẳng) ở server: 0 chỗ sót; ở client: 2 chỗ sót (lỗi 3). `choKhoiPhuc(` có 8 cửa, khớp `CONG_CUA`.
3. K5: luật 12 mặc định chủ quán khi không gửi `nguoi_duyet` là đúng phiếu. Chủ quán luôn qua `CHON` (`duLieu.js:27`). Chủ quán xin thì 409 `TU_LAM_DUOC` trước khi chọn người. Quản lý làm thẳng không bị chọn người (G14). Cờ khôi phục và 403 `PERMISSION_DENIED` ở GET khôi phục: chủ quán luôn qua (`coQuyen` owner true, `auth.js:103`); quản lý có quyền thì qua (D-KP2 K5). Màn ★ khoá ô trao khi tài khoản tắt: thu lại vẫn được (`Settings.jsx:115`); `editingUser` lấy từ GET /users có `is_active` (`users.js:83`). Chặn oan duy nhất là thêm một bước hỏi ở lỗi 1.
4. K1: Q12 viết lại đã đúng — Ví / Gift card nay làm trong phiếu; Kho nằm ngoài Phạm vi (`client/src/pages/Kho/index.jsx:88-91`). Câu "grep lại sau sửa: không còn dòng nào nói mật khẩu" chỉ đúng cho `server/` (lỗi 3). Các con số 137, 19/118, 119 tên, 90 khớp lệnh mình chạy.
5. Đường tiền: không trường tiền nào lấy từ client. `nguoi_duyet` được kiểm lại bằng `nguoiDuyetChon` trong giao dịch (`duLieu.js:53-57,228`); số tiền chỉnh ví vẫn qua `kiemViec` / `V.kiemChinhVi` như cũ.
6. P1: dựng `node client/node_modules/vite/bin/vite.js build --outDir /tmp/claude-0/s/814755620973/scratchpad/distthu3` ra `index-Bp3Jwm9-.js` và `index-BG51JpTU.css`, trùng `client/dist/assets`. `git status` sạch.
7. Nghiệm thu: như trên.
8. Đơn giản: lỗi 4 (hộp chọn người chép đôi) và nghi ngờ nạp lười. Bộ nhớ đệm `nho` ở `nhat-ky-cai-dat.js:33-34` hợp lý (Turso, mỗi cặp cửa / khoá hỏi quyền một lần).

CHƯA SOÁT ĐƯỢC:
- Không chạy `npm test -- --day-du`, `node tu_chay/cong.js chay`, `bash ban_mau_pos/chay_thu.sh`, `/soat-bao-mat` — chưa tới bước / theo lệnh không chạy cả bộ. Chỉ chạy 2/119 đột biến.
- Không đọc được bản demo artifact. Không rà nhánh `viec/*` song song (LUAT §9.3: số bước 103, `PHIEN_BAN`). Chưa đọc màn Cần duyệt xem thẻ `duoc_duyet:false` có hiện hay không.
- Không soát các commit KHOP-TIEN-1 lẫn trong khoảng diff.
- Đột biến tay của lỗi 2 chạy trên bản sao `git archive HEAD` (thiếu file export-ignore). Bài vẫn đối chứng xanh 137/0 trên cây đó, nên kết luận SỐNG là đúng.

BÀI HỌC:
- KHOÁ: mỗi lối vào hộp xin của nhân viên (ViKhach Chỉnh ví, GiftCardKhach Huỷ mã, HopXinIn) có một ca DỰNG THẬT: bấm nút → hộp hiện → `viecApi.xin` nhận `nguoi_duyet`. Đột biến "nút không làm gì" (`xinVi = () => {}`) phải BẮT. Hôm nay SỐNG ở cả hai bộ.
- KHOÁ: ca "danh sách người duyệt có 1 người → gửi luôn, không vẽ hộp" (luật 12), kèm đột biến "luôn vẽ hộp".
- KHOÁ: ca luật 12 "người được chọn bị gỡ quyền / khoá trong lúc chờ → người đó 403, chủ quán duyệt được" cho mọi loại trong `LOAI_CHON`.
- NGUYÊN TẮC (K4): grep "chú thích / chữ cũ" phải chạy trên `server/` VÀ `client/src/` — vòng 2 dặn rồi mà vòng sửa vẫn giới hạn `server/`. Đổi người nhận (chủ quán → người được chọn) thì grep luôn chữ trên nút và lời máy chủ ("Gửi chủ quán duyệt").
- NGUYÊN TẮC (K3): ca "nối" (tĩnh) không thay được ca hành vi cho luồng K5 nhân viên đang dùng. Khi thêm khung dựng thật, phủ luôn các màn gọi tới thành phần mới, không chỉ thành phần mới.
- NGUYÊN TẮC (LUAT §2): thêm hộp có phần giống hộp sẵn có (chọn người duyệt) thì tách thành phần dùng chung trước, không chép.

Không sửa file nào trong kho. File nháp: `/tmp/claude-0/s/814755620973/scratchpad/goc3` (gốc 11ec74a + bài HEAD), `/tmp/claude-0/s/814755620973/scratchpad/head3` (HEAD + đột biến tay), `/tmp/claude-0/s/814755620973/scratchpad/dotbien_thu.py`, `/tmp/claude-0/s/814755620973/scratchpad/distthu3` (bản dựng client).
```

## Vòng sửa 4 (LUAT §6.5 — soát vòng 3 chỉ còn lỗi NHẸ: máy sửa trong phiếu, không gọi agent soát nữa)
| Lỗi soát vòng 3 | Sửa | Ca thử | Đột biến |
|---|---|---|---|
| 1 hộp chọn người hiện cả khi chỉ một người (phiếu luật 12 dòng 132 "chọn sẵn, không hỏi") | `HopGuiDuyet.jsx`: danh sách đúng một người → gửi thẳng người đó, không vẽ hộp; gửi lỗi thì hiện hộp (bấm lại / Huỷ). `HopXinIn` (cần hộp cho lý do): một người → một dòng "Gửi … duyệt", không ô chọn | I15c · I18 (dựng THẬT) | BV-GD-MOT-NGUOI-HOI · VS-GD-MOT-NGUOI-KHONG-GUI · BV-CHON-MOT-NGUOI-O |
| 2 nối Ví / Gift card chỉ dò chuỗi — đột biến "nút xin không làm gì" SỐNG | I16 tĩnh → I16a `ViKhach` + I16b `GiftCardKhach` dựng THẬT: nhân viên cách 'xin' bấm Điều chỉnh / Huỷ mã → hộp chọn người (đúng loại) → chọn qa → `guiXin` nhận `nguoi_duyet: 'qa'` + dữ liệu ví / thẻ | I16a · I16b | BV-VI-NUT-XIN · BV-GIFT-NUT-XIN (đúng hai đột biến tay của người soát) · BV-VI-GUI-NGUOI · BV-GIFT-GUI-NGUOI |
| 3 chữ / chú thích cũ ở client + lời máy chủ | grep `server/` VÀ `client/src/`: `ViKhach.jsx` chú thích + hai nút "Gửi chủ quán duyệt" → "Gửi duyệt" (người duyệt chọn ở hộp; CapHang giữ chữ cũ vì Kim Cương khoá chỉ chủ quán — tinh.js; HopHuyDon thuộc bản mẫu P18, để Q12) · `TangKhach.jsx` · `server/viec/duong.js` + `duLieu.js` (K4 cùng câu) lời 403 KHONG_CO_QUYEN "gửi yêu cầu duyệt" · `server/utils/doiSoat.js` chú thích | CANDUYET2 T3 (đổi theo — LUAT §6.8) | — |
| 4 phần chọn người chép đôi (HopXinIn / HopGuiDuyet) | `components/chonNguoiDuyet.jsx`: `useNguoiDuyet(loai)` + `oChonNguoiDuyet(nd)` + `CHUA_CO_NGUOI` — hai hộp dùng chung (một luật "một người không hỏi" ở một chỗ) | I7 (đổi theo) · I15 · I15b · I18 | BV-GD-MAC-DINH (neo dời sang phần chung) · BV-XIN-IN-CHON · VS-XIN-IN-BO-NGUOI |
| nghi ngờ: người được chọn mất quyền khi chờ — kế hoạch 8.5 hứa ca | thêm ca (hành vi đã đúng: cổng Cài đặt việc chặn qa, chủ quán duyệt được) | G15 (XANH trên gốc — K5) | — |

- Bài thử `thu_QUYENTHEM1.js`: trước khi vá vòng 4 (ee07c372) 138 đạt · 3 hỏng (I7, I15c, I18 — đúng ca mới; I16a / I16b / G15 khoá luồng đang đúng, đột biến chứng minh bắt); trên gốc **20 đạt · 121 hỏng**; trên HEAD **141 đạt · 0 hỏng**.
- `thu_CANDUYET2.js` T3: chữ nút Chỉnh ví "Gửi duyệt" (không còn "Gửi chủ quán duyệt") — trên gốc 66 đạt · 24 hỏng (thêm T3) · HEAD 90/90.
- Bộ đột biến 125 tên, ĐỐI CHỨNG xanh 141/0: **125/125 BẮT**.
- Không sửa (nghi ngờ vòng 3, ghi lại): nạp lười `require('../middleware/auth')` trong `nguoiKhoiPhucDong` (chạy đúng; truyền `quaO` từ route phải đổi 2 chỗ gọi, không thêm an toàn) · `QT_KHOA` chỉ `doi_qua_bat` (đủ cho khoá `cai_dat` khôi phục được hôm nay; thêm khoá vào `KHOI_PHUC_DUOC.cai_dat` thì phải thêm vào `QT_KHOA` — ghi ở Phát hiện) · hộp Cần duyệt của quản lý vẫn nhận thẻ `duoc_duyet:false` của yêu cầu gửi người khác (`duLieu.js hop()` — màn đã có từ LAM-LAI-1, chưa đọc màn, ghi CHƯA KIỂM).

SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật — lần 1 (`/soat-bao-mat`, subagent độc lập, 23.12.2026)
Mốc `3685edc1^..HEAD` (HEAD lúc soát: 7a82f2f9). Diff cả nhánh quá lớn để dán vào lời nhắc → đưa cho subagent danh sách file đổi + danh sách commit + lệnh
`git diff 3685edc1^ HEAD -- <file>` để nó tự đọc từng file (cùng nội dung, khác cách đưa). Bước 2 tìm được **1** lỗ · bước 3 lọc (một subagent riêng, chỉ đọc):
**8/10 → GIỮ** · sau lọc **1** lỗ. Báo cáo sau lọc, chép nguyên văn:

# Soát bảo mật QUYEN-THEM-1 (`3685edc1^..HEAD`): tìm thấy 1 lỗ hổng

Mình chỉ đọc code, không sửa file nào và không commit gì. Tìm thấy **một** lỗ hổng mức Medium: quản lý được trao quyền "Cài đặt giao việc" tự mở được cho mình quyền chỉnh số dư ví khách và huỷ gift card, dù phiếu mục 7 ghi rõ hai việc này chỉ chủ quán làm.

---

# Vuln 1: Leo thang quyền — "Cài đặt giao việc" mở đường chỉnh ví tay: `server/viec/duong.js:187`

* **Severity:** Medium (đụng tiền thật; điều kiện cần là chủ quán đã trao `qt_giao_viec` cho ít nhất một quản lý)
* **Category:** `privilege_escalation` / `authorization_bypass`
* **Confidence:** 8/10

**Description**

1. **Cửa sửa Cài đặt việc đã mở cho quản lý.** Commit đổi `PUT /viec/cai-dat` từ `checkRole('owner')` sang `chiChuHoac('qt_giao_viec', …)` (`server/viec/duong.js:187`). Quản lý được trao xác nhận bằng PIN duyệt của chính mình qua `xacNhanPin`.

2. **Ba loại việc tiền không bị khoá.** `tinh.kiemCaiDat` (`server/viec/tinh.js:56-75`) chỉ chặn đổi `ai_duyet` của loại có `khoaAiDuyet`. Hiện chỉ có `kim_cuong` và `tang_tay` mang khoá này (`tinh.js:13`, `:24`). Ba loại sau không có khoá, nên quản lý có `qt_giao_viec` đặt được `ai_duyet: 'ql'` cho:
   - `chinh_vi` — chỉnh số dư ví bằng tay (`tinh.js:11`)
   - `huy_gift` — huỷ gift card khách đã trả tiền (`tinh.js:14`)
   - `huy_hoan_ngoai_may` — huỷ đơn giao "đã hoàn tiền ngoài máy" (`tinh.js:16`)

3. **Từ đó mọi quản lý đều làm thẳng được.** Khi `ai_duyet = 'ql'`, `tinh.cachLam('manager', cd)` trả `'mat_khau'` (`tinh.js:82-83`). Nhánh làm thẳng của `POST /viec/yeu-cau` (`server/viec/duong.js:108-131`) khi đó chỉ kiểm:
   - `cachLamLoai === tuLam`
   - PIN duyệt (`xacNhanNguoiDuyet` → `kiemPinDuyet`)

   Sau đó `duLieu.xinViec` → `lamViec` gọi thẳng `V.chinhVi(...)` (`server/viec/duLieu.js:184-188`) hoặc `G.huyThe(...)` (`:196`). Không chỗ nào kiểm `adjust_balance`, `duocLam` hay `role === 'owner'`.

4. **Trái luật đã chốt.** Phiếu mục 7 ghi "nạp tiền tay / chỉnh số dư ví tay" luôn chỉ chủ quán, không trao được. Chính commit này cũng giữ `POST /gift-card/:id/huy` chỉ chủ quán, với ghi chú "huỷ thẳng thẻ khách đã trả tiền KHÔNG nằm trong quyền thêm" (`server/routes/gift-card.js:147-149`). `qt_giao_viec` cũng không mang cờ `tien` (`server/utils/quyenThem.js:19`).

5. **Kế hoạch chưa xét chuyện này.** `ke_hoach.md:86` chỉ gán `viec/duong.js` PUT /cai-dat cho `qt_giao_viec`, không nói tới việc quyền này mở khoá ba loại tiền kia.

6. **Lỗ do commit này mở.** Trước commit, chỉ chủ quán (PIN chủ quán) đổi được Cài đặt việc. Muốn chỉnh ví tay thì phải có chủ quán.

**Exploit Scenario**

Chủ quán trao cho quản lý A đúng một quyền thêm không đụng tiền: "Cài đặt giao việc". Quản lý A:

1. Gọi `PUT /api/pos/viec/cai-dat` với `{ cai_dat: { chinh_vi: { ai_duyet: 'ql' }, huy_gift: { ai_duyet: 'ql' } }, pin: '<PIN duyệt của A>' }` → 200.
2. Gọi `POST /api/pos/viec/yeu-cau` với `{ loai: 'chinh_vi', phone: '<SĐT của người quen hoặc của mình>', so_tien: 5000000, ly_do: '…', pin_duyet: '<PIN duyệt của A>', ma_gui: '<uuid>' }`.
   → Ví khách được cộng 5.000.000đ ngay, không cần chủ quán duyệt, rồi tiêu được như tiền thật.
3. Tương tự, `loai: 'huy_gift'` huỷ thẳng gift card khách đã mua.
4. Cài đặt này áp cho **mọi** quản lý, kể cả người không được trao quyền thêm nào.
5. Cài lại `ai_duyet: 'chu'` để xoá dấu.

Đối soát (phép DC) vẫn ghi các dòng 'adjust', nhưng đó là phát hiện sau khi tiền đã ra, không phải chặn trước.

**Recommendation**

Chọn một trong hai cách:

- **(a) Khoá loại tiền trong cài đặt việc.** Với người không phải chủ quán, máy chủ từ chối mọi thay đổi `ai_duyet` của các loại tiền thuộc mục 7 (`chinh_vi`, `huy_gift`, `huy_hoan_ngoai_may` — tức các loại có `am: 'duyet_tien'` / `duyet_huy` mà chưa có `khoaAiDuyet`). Ví dụ: `kiemCaiDat(than, { chuQuan })` trả lỗi 403 `CHI_CHU_QUAN` khi `!duocLam(user, CHI_CHU)` và thân đổi `ai_duyet` của các loại đó. Thêm ca thử: quản lý có `qt_giao_viec` → 403; đột biến bỏ vế này phải bị BẮT.
- **(b) Thu hẹp bản thân quyền.** Giới hạn `qt_giao_viec` chỉ còn các trường không đụng tiền (`de_biet`, `het_han_phut`, `im_ngoai_gio`, hoặc chỉ loại `giao_viec` / `lam_lai` / `phieu_kho`), rồi xin chủ quán xác nhận phạm vi.

---

## Vùng đã soát, không thấy lỗ khác

- **Không lộ băm PIN duyệt.**
  - `authenticate` chỉ dựng 5 trường + `quyen_them` (`middleware/auth.js:54-56`).
  - `GET /users` chọn trường tường minh; chủ quán chỉ thấy `co_pin_duyet` dạng đúng/sai.
  - `boCot: ['password', 'pin_duyet_bam']` khi sao lưu (`backup.js:111`).
  - `nkNv` không chụp `pin_duyet_bam`.
- **Không lộ quyền thêm cho vai khác owner.**
  - `/auth/me` và đăng nhập chỉ trả tên quyền của chính người gọi.
  - `GET /users` chỉ thêm `quyen_them` khi người gọi là owner.
  - `/backup/info` ẩn bảng `pos_quyen_them_nk` với người không phải chủ quán.
  - Các cửa `GET /users/quyen-them`, `PUT /users/:id/quyen-them`, `DELETE /users/:id/pin-duyet`, `GET/PUT /users/permissions*` đều qua `chiChu`.
- **Luật 9 (đủ 4 cửa ghi `/users*`).**
  - `chanQuanTri` + `chanChamChuQuan` có ở POST, PUT `/:id`, PUT `/:id/password`, DELETE.
  - GET lọc bằng cùng vị từ `vaiTroQuanTri`.
  - Không nâng ai lên manager/owner được; không trao quyền cho staff được (400 `CHI_TRAO_QUAN_LY`).
- **PIN duyệt.**
  - Đếm sai theo khoá `nv#<id>|pin_duyet`, 5 lần / 15 phút, trần IP 20.
  - Chưa đặt → 403, không tốn lượt.
  - Đặt lần đầu phải gõ mật khẩu (`soMatKhauNhanVien` có bộ đếm); `UPDATE … WHERE pin_duyet_bam IS NULL` chống ghi đè.
  - Chủ quán đặt lại → xoá đếm.
- **Mọi chỗ `quaPin` → `xacNhanPin`** (in.js, gift-card.js, goi-nap.js, kenh/duong.js, ho/duong.js, viec PUT /cai-dat): đều đứng sau cổng `chiChuHoac(<mã>)`. Quản lý không được trao không dùng PIN duyệt thay PIN chủ quán ở đâu được. `ho/doi-tay` và `gift-card/:id/huy` vẫn PIN chủ quán / chỉ chủ quán.
- **Khôi phục từ Nhật ký Cài đặt** (`choKhoiPhuc` / `nguoiKhoiPhucDong`): cửa đích vẫn tự kiểm quyền; phép kiểm từng khoá trong `settings.js` (vd `kho_*` vẫn chỉ owner) vẫn chạy với thân khôi phục; `tiers` / `quyen` chặn quản lý.
- **Luật 12.** `chonNguoiDuyet` kiểm người được chọn nằm trong `nguoiDuyetChon`; cổng duyệt có vị từ `CHON` (`duLieu.js:264`).
- **Các ánh xạ khác** `duocLam` trong settings.js / hoan / lamLai / dotGiam / thong_bao / customers-v2: khớp bảng quyền đã duyệt. Bước nâng cấp 103 chỉ THÊM.
- **Client:** không có `dangerouslySetInnerHTML` mới; `vanTay` bỏ `pin_duyet` khỏi khoá lưu sessionStorage.

## Ghi chú cho phiên chính (ngoài phạm vi báo, không tính là lỗ)

- `GET /viec/nguoi-duyet` cho mọi nhân viên thấy tên đăng nhập + vai của các quản lý duyệt được: đúng thiết kế luật 12, mức lộ thấp.
- Quản lý được trao `qt_goi_nap` in lại được phiếu gift card có mã đầy đủ: đúng bảng chủ quán duyệt ("cài + in lại phiếu"). Chủ quán nên biết quyền này tương đương việc cầm mã thẻ còn giá trị.

SOÁT BẢO MẬT: KHÔNG ĐẠT — 1

## Vòng sửa 5 (lỗ soát bảo mật lần 1 — lỗi thật, bước 4–8 như mọi lỗi)
Chọn cách (a) của người soát, mở rộng theo K4: KHÔNG chỉ 3 loại người soát nêu mà MỌI loại việc mà duyệt / làm thẳng là việc tiền (phiếu mục 6 "— tiền",
mục 7 chỉ chủ quán) — thêm cờ `tien: true` cho 7 loại trong `server/viec/tinh.js` `LOAI` (in_gift, chinh_vi, kim_cuong, huy_gift, huy_hoan_ngoai_may,
hoan_tien, tang_tay); `PUT /viec/cai-dat` (`server/viec/duong.js`): thân có BẤT KỲ ô nào (ai duyệt, để biết, im ngoài giờ, hết hạn) của loại có tiền mà
người gọi không phải chủ quán (`duocLam(user, CHI_CHU)` — cùng vị từ "chỉ chủ quán" của nhánh) → **403 `CHI_CHU_QUAN`**, trước khi hỏi PIN, không ghi gì
(cả loại không tiền gửi kèm). Quản lý được trao vẫn sửa `giao_viec`, `lam_lai`, `phieu_kho`. Màn `Viec/CaiDatViec.jsx`: với quản lý (PIN duyệt) ô của loại
có tiền bị khoá + chữ "việc có tiền — chỉ chủ quán sửa" (luật 5: thấy nhưng không bấm được thứ không có quyền).

| Chỗ vá | Ca thử (đỏ trên bản chưa vá 1f654e06) | Đột biến |
|---|---|---|
| `tinh.js` cờ `tien` đúng 7 loại | S1 | BV-LOAI-TIEN-CHINH-VI · VS-LOAI-TIEN-LAM-LAI |
| `duong.js` PUT /cai-dat chặn quản lý sửa loại có tiền | S2 (chinh_vi ai_duyet ql → 403, CSDL vẫn 'chu') · S3 (mọi ô, mọi loại tiền khác, kể cả gửi kèm loại không tiền) | BV-VIEC-TIEN · VS-VIEC-TIEN-CHI-AI-DUYET · VS-VIEC-TIEN-VI-TU-QUYEN |
| K5 luồng hợp lệ | S4 quản lý sửa giao_viec / lam_lai / phieu_kho → 200 · S5 chủ quán sửa chinh_vi → 200 (XANH trên bản chưa vá — khoá luồng đúng) | VS-VIEC-TIEN-CHAN-HET |
| màn Cài đặt việc khoá ô | S6 (tĩnh) | BV-CDV-KHOA-TIEN · VS-CDV-KHOA-THIEU-O |
| ca D `qt_giao_viec` (vòng 1) | dùng `giao_viec` thay `in_gift` (in lại gift card nay là loại tiền — ca cũ sẽ đỏ đúng) | — |

- Bài thử `thu_QUYENTHEM1.js` 147 ca: trên bản chưa vá vòng 5 **143 đạt · 4 hỏng** (S1, S2, S3, S6); trên gốc 11ec74a **22 đạt · 125 hỏng**; trên HEAD **147 đạt · 0 hỏng**.
- 8 đột biến mới: **8/8 BẮT** (đối chứng xanh 147/0).
- Cả bộ 133 đột biến (đối chứng 147/0): lần chạy đầu 132/133 — `BV-DA-XOA` HỎNG "khớp 0 lần" vì tên biến `CV` mình thêm cho CaiDatViec.jsx đè tên `CV` có sẵn (customers-v2.js); đổi tên thành `CDV`, chạy lại 3 đột biến dính tên đó → 3/3 BẮT ⇒ **133/133 BẮT**.
- K4: đường ghi `pos_viec_cai_dat` — grep `pos_viec_cai_dat\|luuCaiDat(` trong `server/`: duy nhất `server/viec/duong.js` PUT /cai-dat (`server/kho/viec.js` là cài đặt khác của kho; sao lưu / khôi phục chỉ chủ quán). Khôi phục từ Nhật ký Cài đặt không có cửa `viec` (`CONG_CUA` không có khoá viec).

## Soát bảo mật — lần 2 (`/soat-bao-mat`, subagent độc lập, sau vòng sửa 5, 23.12.2026)
Mốc `3685edc1^..d9762a08`. Diff đưa bằng danh sách file + lệnh `git diff 3685edc1^ HEAD -- <file>` (quá lớn để dán). Bước 2 tìm được **0** lỗ → không cần
bước 3 lọc · sau lọc **0**. Báo cáo, chép nguyên văn:

Mình soát lại cả nhánh `viec/QUYEN-THEM-1` (`3685edc1^..d9762a08`) lần thứ 2 và **không tìm thấy lỗ hổng bảo mật nào** đạt ngưỡng báo (≥ 0,8 tin cậy, mức Cao hoặc Trung bình). Bản vá cho lỗ của lần 1 đủ, mình không tìm được đường nào khác để lách nó. Mình chỉ đọc code, không sửa file và không chạy lệnh ghi. Lệnh duy nhất đã chạy là `git log` / `git diff` / `grep` / `sed`.

### 1. Bản vá lỗ lần 1 (commit 1982499d) — đủ

- **Cờ `tien`:** `server/viec/tinh.js` gắn `tien: true` cho đủ 7 loại việc có tiền: `in_gift`, `chinh_vi`, `kim_cuong`, `huy_gift`, `huy_hoan_ngoai_may`, `hoan_tien`, `tang_tay`.
- **Chặn ở cửa sửa:** `server/viec/duong.js` PUT `/cai-dat` lọc trên `k.thay`, tức là đúng những ô sẽ được ghi. Lý do: `kiemCaiDat` trả lỗi nếu gặp loại lạ, và `luuCaiDat` chỉ ghi các ô trong `thay`. Bất kỳ ô nào của loại có tiền (kể cả `de_biet` hay `het_han_phut`) gửi bởi người không phải chủ quán đều bị 403 `CHI_CHU_QUAN`, và chặn **trước** khi hỏi PIN.
- **Không còn đường ghi song song vào `pos_viec_cai_dat`:** `grep` cả `server/` chỉ thấy MỘT chỗ ghi (`server/viec/duLieu.js` `luuCaiDat`).
  - Khôi phục từ Nhật ký Cài đặt: cửa `cai_dat_viec_duyet` không có trong `KHOI_PHUC_DUOC` (`server/utils/nhatKyCaiDat.js`) và cũng không có trong `CONG_CUA`.
  - Khôi phục từ sao lưu: `pos_viec_cai_dat` nằm trong danh sách không khôi phục (`server/routes/backup.js`), và việc khôi phục chỉ chủ quán làm được.
- **Không lách qua người duyệt hay cách làm:** `kiemDuyet`, `cachLamLoai`, `nguoiDuyetChon` đều đọc Cài đặt việc theo vai, không theo quyền thêm. Kim Cương và tặng tay vẫn bị khoá cứng `khoaAiDuyet: 'chu'` trong `gopCaiDat`.

### 2. Soát lại toàn bộ thay đổi phía máy chủ — không có lỗ

- **Vị từ chung:** `server/utils/quyenThem.js` `duocLam` chỉ cho qua chủ quán, hoặc quản lý có mã nằm trong danh sách trao được. Mã `chi_chu_quan` và mọi việc mục 7 không có trong danh sách, nên chỉ chủ quán qua.
- **Đọc quyền mỗi lần gọi:** `middleware/auth.js` đọc lại dòng người dùng ở mỗi yêu cầu, nên thu quyền có hiệu lực ngay lần gọi sau. `req.user` không mang băm PIN.
- **Cửa chỉ chủ quán ở `server/routes/users.js`:** trao/thu quyền (`PUT /:id/quyen-them`), đặt lại PIN (`DELETE /:id/pin-duyet`), xem danh sách quyền (`GET /quyen-them`) và "Ai được làm gì" (`/permissions*`) đều dùng `chiChu` (chỉ chủ quán).
  - Trao chỉ cho tài khoản `manager` đang bật, và câu ghi có điều kiện `role = 'manager'`.
  - Cửa phụ `/api/pos/permissions` (gắn cùng router) cũng đi qua đúng các cổng này.
- **Luật 9:** `GET /users` của người không phải chủ quán bị lọc theo `vaiTroQuanTri`, là cùng vị từ với `chanQuanTri` của 4 cửa ghi (POST, PUT, đặt lại mật khẩu, xoá). Quản lý không tạo được quản lý, không nâng vai ai lên `manager`/`owner`, không sửa quản lý khác hay chủ quán. Hai trường `quyen_them` và `co_pin_duyet` chỉ trả cho chủ quán.
- **PIN duyệt:**
  - Lưu băm bcrypt và không xuất ra sao lưu (`boCot`).
  - Gõ sai bị giới hạn: 5 lần / 15 phút theo từng người, trần chung 20 lần, khoá `nv#<id>`, riêng với bộ đếm PIN chủ quán.
  - Mỗi người chỉ thử được PIN của chính tài khoản đang đăng nhập.
  - Đặt lần đầu phải gõ lại mật khẩu đăng nhập (cũng có giới hạn số lần), nên người cầm máy đang mở phiên mà không biết mật khẩu thì không đặt được.
  - `theoLam` bỏ `pin_duyet` khỏi thân được lưu để chống gửi trùng.
- **Lộ dữ liệu:** `/auth/me` và đăng nhập chỉ trả quyền thêm của chính người đó. Nhật ký trao quyền nằm ở bảng riêng, không khôi phục bằng tệp được, và `/backup/info` ẩn bảng này với người không phải chủ quán.
- **Các cửa đổi sang `chiChuHoac(...)` + `xacNhanPin`:** hộ kinh doanh, kênh bán, trạm in, gói nạp, gift card, đợt giảm giá, cài đặt (settings), hoàn tiền làm thẳng, làm lại ly, thông báo, danh sách khách đã xoá. Mỗi cửa gắn đúng một mã của bảng luật 6.
  - Các việc mục 7 vẫn chỉ chủ quán: huỷ thẳng gift card, nạp / chỉnh ví tay, Kim Cương, PIN chủ quán, sao lưu, Đơn thử.
  - Khoá `kho_*` vẫn chỉ chủ quán (đúng Q6).
- **Khôi phục từ Nhật ký Cài đặt:** cần `qt_khoi_phuc` **và** qua cổng của chính cửa đích (`nguoiKhoiPhucDong`). Cửa `tiers` và `quyen` loại trừ người không phải chủ quán. Riêng `doi_qua_bat` còn cần thêm `qt_ban_khong_kiem`.
- **Phía quầy (`client/src`):** không có `dangerouslySetInnerHTML`, `innerHTML` hay `eval` mới. Phân quyền ở quầy không phải ranh giới tin cậy (tiền lệ 8 của lời nhắc soát).

### 3. Ghi chú nhỏ — không phải lỗ, không cần sửa trong phiếu này

- **Phiếu kho và làm lại ly:** `phieu_kho` và `lam_lai` không gắn cờ `tien`. Quản lý được trao "Cài đặt giao việc" đặt được hai loại này về "Quản lý hoặc chủ quán", nhưng đó chính là mặc định sẵn có. Chỉ khác khi chủ quán từng siết về "Chỉ chủ quán" thì quản lý mở lại được. Mức ảnh hưởng thấp (kho, không phải tiền theo bảng của phiếu). Nếu bạn muốn khoá luôn thì cần chủ quán quyết.
- **Dòng rác trong Cài đặt việc:** `kiemCaiDat` nhận các khoá có sẵn trên mọi object JavaScript như `constructor` hay `toString` (vì `LOAI[ma]` trả về giá trị có thật), và sẽ ghi một dòng rác vào `pos_viec_cai_dat`. `gopCaiDat` bỏ qua các dòng này nên vô hại. Lỗi có từ trước, chỉ là nay quản lý được trao `qt_giao_viec` cũng gọi tới được.

**Kết luận: không tìm thấy lỗ hổng.** Vùng đã soát gồm 28 file server trong danh sách (cùng các file `nang_cap`, `utils` và route liên quan) và lướt phần client mới để tìm các chỗ chèn HTML/JS nguy hiểm.

Về bộ nhớ (memory): mình không dùng ghi chú nào, và cũng không có gì mới cần lưu.

(Tiêu đề `##` của báo cáo hạ xuống `###` để không lẫn với mục của trang_thai; chữ giữ nguyên.)

SOÁT BẢO MẬT: ĐẠT

## Phát hiện (soát bảo mật lần 2 — không sửa trong phiếu)
- Phiếu kho / Làm lại ly không phải loại tiền theo bảng phiếu: quản lý được trao "Cài đặt giao việc" đặt lại được "Quản lý hoặc chủ quán" (mặc định sẵn có) kể cả khi chủ quán
  từng siết "Chỉ chủ quán". Đúng phiếu (quyền này là "Cài đặt giao việc"); bạn muốn khoá luôn hai loại này thì nói "khoá phiếu kho, làm lại ly" — một dòng `tien: true` mỗi loại.
- `tinh.kiemCaiDat` nhận khoá kiểu `constructor` / `toString` (LOAI là object thường) → ghi dòng rác vô hại (gopCaiDat bỏ qua). Có từ trước (VIEC-DUYET-1), dọn khi chạm tới
  (`Object.hasOwn(LOAI, ma)`).
- `QT_KHOA` (`server/utils/nhatKyCaiDat.js`) chỉ có `doi_qua_bat`: thêm khoá Cài đặt có quyền thêm riêng vào `KHOI_PHUC_DUOC.cai_dat` thì phải thêm vào `QT_KHOA` cùng lúc.

## Vòng sửa 5b — bài cũ CANDUYET2 T8 đỏ ở `npm test -- --day-du` (truy nguyên trước — K2)
- `npm test -- --day-du` trên HEAD f4d38cd7: **PASS 252 · FAIL 1 · CẢNH BÁO 3** — FAIL = `thu_CANDUYET2.js` T8: phép tĩnh tìm đúng chuỗi `disabled={!laChu || !!l.khoaAiDuyet}`
  (ô "Ai duyệt" khoá theo khoaAiDuyet); vòng 5 chèn `|| khoaTien` vào giữa. Hành vi đúng, chữ khác (K2) — KHÔNG sửa bài cũ: đổi `CaiDatViec.jsx` thành MỘT biến
  `laChu` của từng dòng (`const laChu = laChuTong && !khoaTien`), bốn ô giữ nguyên dạng cũ `disabled={!laChu…}`; ô âm thanh + nút Lưu đọc `laChuTong` như trước.
  Gọn hơn (một biến thay bốn chỗ). CANDUYET2 → 90/90.
- S6 (bài của phiếu) đổi theo: khoá `const laChu = laChuTong && !khoaTien;` + đúng 4 ô `disabled={!laChu`. Đột biến màn: BV-CDV-KHOA-TIEN · VS-CDV-KHOA-THIEU-O (một ô
  đọc `laChuTong`) · **VS-CDV-KHOA-SUONG** (mới: chữ "chỉ chủ quán sửa" hiện mà ô không khoá) → 3/3 BẮT. Bộ đột biến **134 tên: 134/134 BẮT** (131 tên không đổi đã BẮT
  ở lần chạy cả bộ trên 8099f322 + 3 tên màn chạy lại trên 73778416).
- Bằng chứng đỏ chạy lại sau khi đổi S6 (cổng A16): trên gốc 11ec74a **22 đạt · 125 hỏng**, trên HEAD **147/0** — `SỐ CA cong_cu/thu_QUYENTHEM1.js: 147`.

## npm test (HEAD cuối, 73778416 + bằng chứng)
`npm test -- --day-du`: **PASS 253 · FAIL 0 · CẢNH BÁO 3** — hai cảnh báo có từ trước, không thuộc file của nhánh (`packages.js:201` GET có lệnh ghi; chú thích số dòng
cứng ở server/kho/tinh.js, thu_P20, thu_P26c, thu_THONGBAOKM2) · `thu_gia_lap.js` gần hạn 105.1 s > 96 s (80 % của 120 s) — báo bạn, không nới.

## Bạn thử tay trên điện thoại (3 thao tác)
1. Đăng nhập chủ quán → Quản lý → Tài khoản nhân viên → mở một **quản lý** → khối **★ Quyền thêm** → bật "Cài đặt giao việc" → danh sách có nhãn ★ +1.
2. Đăng nhập quản lý đó → Việc → Cài đặt → đổi "Nhắc trước hạn" của **Việc được giao** → Lưu → lần đầu máy hỏi **đặt PIN duyệt** (mật khẩu đăng nhập + PIN 6 số hai lần)
   → lưu được. Các dòng tiền (Chỉnh ví, Huỷ gift card, Hoàn tiền…) có chữ "việc có tiền — chỉ chủ quán sửa", ô bị khoá.
3. Đăng nhập nhân viên → mở một khách → Ví → **Điều chỉnh** → nhập số + lý do → **Gửi duyệt** → chọn người duyệt (chỉ có bạn thì gửi thẳng cho bạn, không hỏi) → yêu cầu
   hiện ở Cần duyệt của đúng người đó + của bạn.

## Báo cáo 7 mục
```
VIỆC:        QUYEN-THEM-1 — Quyền thêm chủ quán trao từng quản lý + PIN duyệt + luật 9 / 12
ĐÃ SỬA:      server/utils/quyenThem.js (mới) — duocLam / chiChuHoac / CHI_CHU / MO_O / PIN duyệt (kiemPinDuyet, xacNhanPin, datPinDuyet) / nhật ký riêng
             server/middleware/auth.js — quaO(): ô vai HOẶC mã quyền thêm; req.user mang quyen_them, không mang băm PIN
             server/nang_cap/103_quyen_them.js — cột quyen_them, pin_duyet_bam, bảng pos_quyen_them_nk; bỏ manage_permissions của vai khác owner (chỉ THÊM)
             server/routes/users.js — trao / thu (chỉ chủ quán, chỉ manager đang bật), đặt / đặt lại PIN duyệt, luật 9 (thấy mình + cấp dưới, chặn 4 cửa ghi)
             server/routes/{settings,gift-card,goi-nap,in,dotGiam,customers-v2,wallets,auth,backup,nhat-ky-cai-dat}.js · server/{ho,kenh,hoan,thong_bao,viec}/duong.js
             · server/kho/lamLai.js · server/utils/{nhatKyCaiDat,xacNhanDuyet,gioiHanDangNhap,danhSachQuyen,giaoHang,doiSoat}.js — mỗi chỗ "chỉ chủ quán" của mục 6
             gọi chiChuHoac / duocLam đúng một mã; mục 7 giữ chỉ chủ quán
             server/viec/{tinh,duLieu,duong}.js — luật 12 (LOAI_CHON, chonNguoiDuyet, nguoi_duyet_chon), cờ `tien` + PUT /cai-dat: loại việc có tiền chỉ chủ quán sửa (vòng 5)
             client/src — Settings ★ Quyền thêm + nhãn ★ +N + Đặt lại PIN duyệt; menu theo quyền; HoiPin đặt PIN; chonNguoiDuyet / HopGuiDuyet / HopXinIn; ViKhach,
             GiftCardKhach "Gửi duyệt"; CaiDatViec khoá dòng tiền với quản lý; client/dist dựng lại
BÀI THỬ:     cong_cu/thu_QUYENTHEM1.js 147 ca — gốc 11ec74a ĐỎ 22 đạt · 125 hỏng; HEAD 147/0 · CANDUYET2 sửa theo LUAT §6.8 (gốc 66/24, HEAD 90/90)
             · đột biến 134/134 BẮT (đối chứng xanh) · npm test -- --day-du: xem dòng "npm test (HEAD cuối)" dưới
ĐÃ RÀ K4:    mỗi chỗ "chỉ chủ quán" — grep checkRole('owner') / role === 'owner' / kiemPinChuQuan trong server/ (bảng ke_hoach.md mục 2); ô PIN — I13 quét client/src;
             đường ghi pos_viec_cai_dat — duy nhất viec/duong.js PUT /cai-dat; chữ cũ "Gửi chủ quán duyệt" / "mật khẩu" — grep server/ + client/src.
             KHÔNG đổi: owner, quản lý không được trao, nhân viên (ca K5 từng luồng — nhóm D / E / F3 / F5 / G14 / S4 / S5 / I14); PIN chủ quán; hợp đồng /api/kh; App KH
CHƯA KIỂM:   xem mục "## CHƯA KIỂM" ngay dưới
GIT:         02eb97cb QUYEN-THEM-1: bằng chứng — thêm SỐ CA thu_KHOPTIEN1.js · beedbf11 QUYEN-THEM-1: trang_thai — báo cáo (sau đó chỉ một commit ghi trang_thai)
BÀI HỌC:     KHOÁ 7 · NGUYÊN TẮC 7 · BỎ 2 — chi tiết ở ## Bài học
```

## CHƯA KIỂM
- Màn Cần duyệt của quản lý vẫn nhận thẻ `duoc_duyet:false` của yêu cầu gửi người khác (`server/viec/duLieu.js` `hop()` — có từ LAM-LAI-1); chưa đọc màn.
- Thông báo đẩy "có yêu cầu duyệt" vẫn gửi mọi quản lý duyệt được, chưa lọc theo người được chọn (luật 12 chỉ chặn ở cổng duyệt).
- Nối màn HopHoan / TramIn / Settings ★ chỉ kiểm tĩnh (I1–I2, I11–I12, I17); ViKhach / GiftCardKhach / HopXinIn / HoiPin / Đánh giá Google dựng thật.
- S6 (màn Cài đặt việc khoá dòng tiền) chỉ kiểm tĩnh; máy chủ chặn bằng ca chạy thật S2–S5.
- `CaiDatViec.jsx` đổi lần cuối SAU soát bảo mật lần 2 (vòng 5b — chỉ đổi cách viết, cùng hành vi, phía quầy, không phải ranh giới tin cậy); không soát bảo mật lần 3
  (luật tối đa 2 lần). Máy chủ không đổi sau lần 2.
- Giả lập quầy `thu_gia_lap.js` cảnh báo **gần hạn**: 98–101 s > 80 % hạn 120 s (lượt cuối 105.1 s). Không so được với gốc (cây gốc thiếu file, đỏ sẵn). Theo K8: báo bạn,
  KHÔNG nới hạn.
- Không thử trên điện thoại / máy in thật; không so với bản chạy thử bản 3 (artifact) bằng mắt — bám chữ trong phiếu.
- Chưa đọc các nhánh `viec/*` đang mở xem có đụng cùng file / bước nâng cấp 103 không (LUAT §9.3) — chat xếp thứ tự gộp.

## Nghiệm thu — đếm đủ 7 mục
1. Máy chủ một hàm chung `duocLam`, mục 6 qua owner HOẶC mã, mục 7 chỉ owner → nhóm D (mỗi cửa: chủ quán qua · quản lý có mã qua · quản lý mọi mã TRỪ mã này 403 ·
   nhân viên 403), E (mục 7 → 403), D-KP, S2–S3 (Cài đặt việc loại tiền) · ĐỦ.
2. Trao / thu hiệu lực ngay lần gọi kế; khoá / đổi vai như cũ → D qt_hoan_tien "thu lại → CÙNG vé không còn làm thẳng", F7 (đổi vai tăng phien_so) · ĐỦ.
3. Giao diện ★ / nhãn ★ +N / dòng nhỏ luật 10 / menu theo quyền / ẩn hẳn → I1, I3, I4, B1–B4c, I17 · ĐỦ (tĩnh + permissions máy chủ).
4. PIN duyệt: đặt lần đầu, duyệt, sai → khoá tạm, chủ quán đặt lại, mật khẩu không còn dùng → C1–C10, C8b, C8c, I5, I10–I13 · ĐỦ.
5. Bài thử đỏ trên gốc → xanh; đột biến từng vế → bang_chung_do.txt (22/125 → 147/0) · dot_bien.py 134/134 · ĐỦ.
6. K5 owner / quản lý không được trao / nhân viên → D (chủ quán + nhân viên mỗi cửa), D qt_hoan_tien K5, D-Q4 K5, F3, F5, G14, S4, S5, I14a–b · ĐỦ.
7. 1–3 thao tác thử tay → mục "Bạn thử tay trên điện thoại" · ĐỦ.

## Bài học
- KHOÁ — quyền "Cài đặt X" mà X chứa ô quyết định việc tiền (ai duyệt, làm thẳng) phải có ca "người được trao sửa ô của loại tiền → 403" (S2–S3). Đã làm trong phiếu
  (bài trong Phạm vi). Lý do: soát độc lập 3 vòng không thấy; chỉ soát bảo mật bắt (leo quyền GIÁN TIẾP qua cài đặt).
- KHOÁ — đề xuất (ngoài Phạm vi `tu_chay/`): `dot_bien.py` tự báo tên biến đường dẫn bị gán hai lần (vụ `CV` đè `CV`: đột biến cũ HỎNG "khớp 0 lần"). Phép: dò `^NAME =`
  trùng ở đầu file trước khi chạy; ca đỏ: thêm `CV = '…'` lần hai → thoát ≠ 0.
- KHOÁ — đề xuất: phép tĩnh chống "chữ khoá suông" ở màn — nhãn "chỉ chủ quán sửa" phải đi cùng biến khoá dùng ở mọi ô của dòng (VS-CDV-KHOA-SUONG đã làm cho Cài đặt việc).
- KHOÁ — (từ soát vòng 1) mỗi cổng mở ô MO_O có ca permissions /auth/me + menu dựng từ permissions máy chủ (B4b, B4c — đã làm).
- KHOÁ — (vòng 2) cờ `khoi_phuc_duoc` cùng vị từ cổng cửa đích (D-Q4 — đã làm); phép tĩnh `choKhoiPhuc` + `kiemPinChuQuan` → `CUA_CHI_CHU_KHOI_PHUC` (đề xuất bộ kiểm).
- KHOÁ — (vòng 3) mỗi lối vào hộp xin của nhân viên một ca DỰNG THẬT (I16a, I16b, I18 — đã làm); "một người → không hỏi" (I15c — đã làm).
- KHOÁ — (vòng 3) người được chọn bị gỡ quyền khi chờ → 403, chủ quán duyệt được (G15 — đã làm cho in_gift; chinh_vi / huy_gift dùng cùng cổng kiemDuyet).
- NGUYÊN TẮC (K4, mới — đề xuất KHUON_LOI): **mở một cửa CÀI ĐẶT cho vai thấp hơn = mở mọi quyết định cài đặt đó điều khiển.** Đã gây: QUYEN-THEM-1 trao "Cài đặt giao
  việc" → quản lý đặt Chỉnh ví "Quản lý hoặc chủ quán" rồi tự chỉnh ví. Dấu hiệu: cài đặt có ô "ai duyệt / ai làm được". Chặn: liệt kê mọi ô của cửa và việc mỗi ô mở;
  ô mở việc mục "chỉ chủ quán" thì khoá theo loại ở máy chủ.
- NGUYÊN TẮC (K2): bài cũ đỏ sau khi chèn điều kiện vào giữa một biểu thức mà phép tĩnh đang khoá → đổi CÁCH VIẾT (biến trung gian) trước khi nghĩ tới sửa bài cũ (T8).
- NGUYÊN TẮC (K4) — grep chữ / chú thích cũ trên `server/` VÀ `client/src/` (vòng 2 + 3 lặp lại).
- NGUYÊN TẮC (K3) — ca "nối" tĩnh không thay ca hành vi cho luồng K5 nhân viên đang dùng (vòng 3).
- NGUYÊN TẮC (K1) — viện dẫn "màn bản mẫu đã chốt" phải kèm dòng DAC_TA.md / grep ban_mau_pos.html (Q12 bản đầu sai).
- NGUYÊN TẮC (LUAT §2) — hộp có phần giống hộp sẵn có thì tách phần chung trước (chonNguoiDuyet).
- NGUYÊN TẮC — thu quyền ngầm (đổi vai, xoá tài khoản) cũng là "tắt", ghi nhật ký (F7b, F7c — đã làm).
- BỎ — `memory_list` bị người gác chặn (CC-LA): đúng luật kho, không lặp lại.
- BỎ — đo giờ giả lập khi chạy song song đột biến: một lần, đã tách chạy riêng.
- Người gác chặn lượt này (làm theo hướng dẫn, không lách): B-CD-VITRI (`cd` giữa lệnh → tách lệnh), B-PHANTICH (nối hai `python3` → tách), GIT-TUYCHON (`git -C`),
  B-CHUONGTRINH (`time`), CC-LA (memory).

## Cổng chạy (`node tu_chay/cong.js chay . 3685edc^ HEAD viec/QUYEN-THEM-1`, cây sạch)
Lần 1 (HEAD beedbf11) — 3 lý do: `✗ [A13] npm test đỏ` · `✗ [A13] node kiem_tra_truoc_khi_giao.js --day-du đỏ` · `✗ [A16] viec/QUYEN-THEM-1/bang_chung_do.txt thiếu dòng
"SỐ CA cong_cu/thu_KHOPTIEN1.js: <N>"`. A16: bài của KHOP-TIEN-1 vào nhánh qua GOP-MAIN c07cd1a0 (chat ghép main), mốc 3685edc^ có trước lần ghép → thêm bằng
chứng chạy lại (gốc 102 đạt · 4 hỏng, HEAD 106/0) ở 02eb97cb.
Lần 2 (HEAD 02eb97cb), nguyên văn các dòng ✗:
```
✗ [A13] `npm test` đỏ:
> pos-system-turso@2.3.0 test
> node kiem_tra_truoc_khi_giao.js
✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:

✗ CỔNG ĐỎ (CHẠY) — 2 lý do
```
- Truy nguyên A13 (K2/K8 — không sửa, không nới): cổng chạy mỗi lệnh với hạn 900 s (`tu_chay/cong.js` khối A13, `timeout: 900000`); bộ kiểm chỉ in khi chạy xong nên bị cắt
  thì chỉ còn dòng tiêu đề npm (đúng như trên). Trên máy mây này `npm test -- --day-du` chạy riêng mất ~21,5 phút (npm_v6: 13:03 → 13:24 UTC) và XANH **PASS 253 · FAIL 0**;
  cả cổng mất 36 phút ≈ hai lần cắt 15 phút. Kết luận: A13 đỏ vì QUÁ GIỜ trên máy này, không phải phép nào hỏng. Bài của phiếu chỉ thêm ~8 s (`thu_QUYENTHEM1.js` 8.3 s).
  Cổng `cong-chay` của GitHub chạy trên máy khác — chat xem kết quả ở PR. Đề xuất (ngoài Phạm vi, máy không làm): cổng báo riêng "quá giờ" thay vì "đỏ".
- Các phép khác của cổng (A11, A12, A16, A17, A18, A19, A20, Phạm vi): không dòng ✗.

HEAD ĐÃ KIỂM: 02eb97cb


## Chat gộp main + HEAD ĐÃ KIỂM: fce8eb3a8 (24.12.2026)
Chat POS bàn 52 ghép main 5193260a8 (KHUNG-GIO-2: chỉ đổi `tu_chay/` + `kiem_tra_truoc_khi_giao.js`) vào nhánh, không xung đột.
`npm test` trên fce8eb3a8: PASS 246 · FAIL 1 · CẢNH BÁO 2. FAIL duy nhất `cong_cu/thu_NDAPI1.js` — môi trường máy chat (đã biết, xanh ở cổng GitHub), không do việc này.
Q12 (Phiếu kho + Huỷ đơn giao khách chưa tài khoản): chủ quán chưa trả lời — đề xuất phiếu riêng sau khai trương, không chặn gộp.
HEAD ĐÃ KIỂM: fce8eb3a8


## Chat ghép main lần 2 + HEAD ĐÃ KIỂM: 9e50a7f23 (24.12.2026)
Main 7b90b33d6 (KHOP-TIEN-2 vừa gộp) — xung đột 1 chỗ ở `kiem_tra_truoc_khi_giao.js`: giữ CẢ hai dòng bài thử (thu_QUYENTHEM1 + thu_KHOPTIEN2).
`npm test` trên 9e50a7f23: PASS 247 · FAIL 1 (thu_NDAPI1 — môi trường máy chat) · CẢNH BÁO 2.
HEAD ĐÃ KIỂM: 9e50a7f23
