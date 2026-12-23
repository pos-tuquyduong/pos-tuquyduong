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
