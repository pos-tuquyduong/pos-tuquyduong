# LAM-TRON-1 — trạng thái

## Bản chụp lúc mở phiên (bước 1)
- Nhánh: `viec/LAM-TRON-1` · cây sạch · kho nông (`--is-shallow-repository` = true)
- HEAD `7b5369b` · FETCH_HEAD `7b5369b` (bằng nhau — không kéo)
- `git log --oneline -3`:
  ```
  7b5369b PHIEU: LAM-TRON-1 — làm tròn tiền mặt 1.000đ + tiền thừa vào ví / mã voucher bill
  f0a7bce Merge pull request #234 from pos-tuquyduong/viec/GIO-O-1
  038b350 Merge pull request #233 from pos-tuquyduong/viec/SO-QUYET-DINH-8
  ```

## Kéo thêm giữa phiên (chat POS dặn)
- Trước kéo: HEAD `7b5369b` · FETCH_HEAD `7d38e2f` · HEAD là tổ tiên → `git pull --no-rebase --ff-only origin viec/LAM-TRON-1`.
- Sau kéo, `git log --oneline -3`:
  ```
  7d38e2f PHIEU: LAM-TRON-1 — chép 7 điểm App KH trả lời 16.12 (dạng mã, QR không ?ma, thu_lai_sau, ly_do_diem, giờ VN, câu lịch sử)
  024d808 PHIEU: LAM-TRON-1 — thêm chuẩn nhập mã voucher trong App (một cửa, thành công một phần, gửi lại an toàn)
  7b5369b PHIEU: LAM-TRON-1 — làm tròn tiền mặt 1.000đ + tiền thừa vào ví / mã voucher bill
  ```

## Tiến độ
- 16.12 — bước 1–3: đọc code, viết `ke_hoach.md`. Phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** → push rồi DỪNG. Chưa sửa code, chưa viết bài thử.
- 16.12 — agent phụ chỉ đọc soát kế hoạch vòng 1 (4 câu: phạm vi / cách ngắn hơn / ca thiếu / đường song song) → sửa hết vào `ke_hoach.md` (mục 14).
- 16.12 — kéo phiếu mới (`024d808`, `7d38e2f`): đưa mục "Nhập mã voucher trong App" + 7 điểm App KH vào `ke_hoach.md` mục 5, 8, 9, 11, 12.
- Code chỉ bắt đầu SAU khi KENH-1a gộp (phiếu). Kho này chưa có `viec/KENH-1a/` — chưa đọc được KENH-1a đổi gì.

## Phát hiện
- **Lệch sổ quyết định:** `QUYET_DINH_CHU_QUAN.md` dòng 130 (01.11): "phần lẻ TỪ 600 trở lên tròn lên, 500 trở xuống tròn xuống".
  Phiếu (chủ quán 16.12): "1–500 xuống, 501–999 lên" + khách có tài khoản luôn lên. Luật §2: sổ thắng khi lệch — nhưng phiếu là lời chủ quán MỚI hơn.
  Kế hoạch theo phiếu; xin chủ quán xác nhận khi duyệt (câu X1 trong `ke_hoach.md`), chat ghi lại sổ.
- `cong_cu/gia_lap/bat_bien.js` (ngoài Phạm vi) nên có bất biến mới cho làm tròn (đề xuất I21 ở `ke_hoach.md` mục 9) — máy không sửa.
- `server/routes/hoaDon.js` `dungMaNhanDiem` (đọc lượt này): khách có SĐT → không in ô mã. Đơn "Không cộng ví" có tiền thừa chờ nhận phải in mã
  (phiếu mục 5) → kế hoạch đổi chỗ này.

- Phiếu ghi lịch sử ví ở `GET /vi/lich-su`; cửa thật là `GET /vi` (`server/routes/kh/index.js:496`) — kế hoạch dùng `GET /vi`.
- `cong_cu/gia_lap/bat_bien.js:20` giữ BẢN CHÉP `LOAI_TINH_VAO_VI` (phép S3 đòi khớp) — thêm loại ví mới buộc sửa file ngoài Phạm vi → câu X10.

## Phiên `tiep` 16.12 (sau duyệt)
- Hook mở phiên kéo `dc2e73a → 27111bc`. Bước 1: nhánh `viec/LAM-TRON-1`, cây sạch, HEAD `27111bc` = FETCH_HEAD `27111bc`.
  ```
  27111bc PHIEU: LAM-TRON-1 — chủ quán duyệt kế hoạch (bỏ nút Không cộng ví, X1–X14, làm 1a)
  dc2e73a LAM-TRON-1: trạng thái — bản chụp git, phát hiện, câu hỏi chờ duyệt
  0aced33 LAM-TRON-1: kế hoạch chờ duyệt — làm tròn tiền mặt, ví, cửa nhập mã bill App, huỷ/hoàn, đối soát
  ```
- Phiếu (mục duyệt): "khi bắt đầu, ghép `origin/main` vào nhánh trước". Máy thử:
  - `git fetch origin main` → người gác `[GIT-KEO]`: chỉ được `git fetch origin viec/LAM-TRON-1`.
  - `gh api …/commits?sha=main` (chỉ để xem KENH-1a đã gộp chưa) → người gác `[B-CHUONGTRINH]`: "cần thì ghi mục Câu hỏi".
  - `git merge` bị cấm (CLAUDE.md §6, người gác). → Không ghép được, không kiểm được KENH-1a đã gộp chưa. Chưa sửa code, chưa viết bài thử.

## Phiên `tiep` 17.12 (sau khi chat ghép main)
- Bước 1: nhánh `viec/LAM-TRON-1`, cây sạch, HEAD `7df80bf` = FETCH_HEAD `7df80bf`.
  ```
  7df80bf GOP-LAM-TRON-1: ghép origin/main (KENH-1a #236, BH-3 #237) cho máy làm tiếp
  06653ca Merge pull request #237 from pos-tuquyduong/viec/BH-3
  db42164 LAM-TRON-1: kế hoạch — ghi phần chủ quán duyệt (bỏ Không cộng ví, chỉ làm 1a)
  ```
- Q1 đã được chat giải (ghép `7df80bf`). Bước nâng cấp dữ liệu của mình là `090_lam_tron.js` (089 là `089_ban_kenh.js` của KENH-1a).

## Câu hỏi
- **Q1 (16.12, phiên `tiep`) — cần chat / chủ quán ghép main vào nhánh.** Máy không được ghép `origin/main` vào `viec/LAM-TRON-1` (người gác `[GIT-KEO]` + cấm
  `git merge`) và không xem được main (`[B-CHUONGTRINH]` chặn `gh`). Đề xuất: sau khi KENH-1a đã gộp vào main, chủ quán bấm **"Update branch"** trên GitHub cho
  nhánh `viec/LAM-TRON-1` (hoặc chat ghép giúp), rồi gửi lại `/lam-viec LAM-TRON-1 tiep`. Hook mở phiên sẽ tự kéo bản đã ghép; máy bắt đầu từ bước 4
  (bài thử đỏ trước) theo kế hoạch 1a.
- (Các câu X1–X14 đã được chủ quán trả lời ở mục duyệt của phiếu `27111bc`.)
