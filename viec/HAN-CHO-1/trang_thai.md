# HAN-CHO-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (05.12.2026)
- Nhánh: viec/HAN-CHO-1 · cây sạch
- HEAD 2c01789 · FETCH_HEAD 2c01789 — bằng nhau, không kéo
- git log --oneline -3:
  - 2c01789 PHIEU: HAN-CHO-1 — han cho cho moi cau kho + moi loi goi quay, khong vong quay vo han, phep kiem khoa (chat ban 46)
  - 493e22a Merge pull request #149 from pos-tuquyduong/viec/TRAM-IN-TEM-1
  - aa11738 TRAM-IN-TEM-1: ket qua cong, bai hoc, bao cao 7 muc, HEAD da kiem

## Bước 2–3
- Phiếu dặn CHỜ DUYỆT KẾ HOẠCH → đọc code, viết `ke_hoach.md`, commit, push, DỪNG (chưa viết bài thử, chưa sửa code).
- Người gác chặn (đúng luật, ghi lại): `git fetch origin main` [GIT-KEO], `git ls-remote` [GIT-LENH] — không kiểm được LOGO-CHO-1 đã gộp
  main chưa; công cụ Render (đọc nhật ký [CHAM] để đo luồng dài) [CC-LA]; `xargs` [B-CHUONGTRINH]; một lệnh có `'…'` lồng [B-PHANTICH].
- Máy không có biến kết nối Turso → không thử được nguyên nhân treo ô logo trên kho thật (A4) — xem ke_hoach.md mục A4.

- Stop hook báo `npm test` ĐỎ ở thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2 — gốc: kho NÔNG (`bad revision 'cbbb809..HEAD'`), không phải
  lỗi code (việc này chưa đổi code). Chạy `git fetch -q --unshallow origin viec/HAN-CHO-1` (lệnh skill bước 1.3) → `npm test`:
  PASS 166 · FAIL 0 · CẢNH BÁO 1 (`packages.js:196` route GET có lệnh ghi — có từ trước, ngoài Phạm vi). Bài học: máy mở từ bản chụp nông
  thì bộ kiểm đọc lịch sử đỏ oan → nên unshallow ngay ở bước 1 kể cả khi hai SHA bằng nhau (đề xuất cho skill — chat duyệt).

## Phát hiện (ngoài Phạm vi — không sửa)
- `server/routes/backup.js:30-49` sao lưu đọc `pos_settings` cả dòng `store_logo` → sao lưu đêm chạm đúng ô đã treo 05.12.
- 12 màn "tắt quay nhưng hiện trống không lời" (ke_hoach.md 4a nhóm c) — chờ Q5.
- `pages/Kho/TheNguyenLieu.jsx:165` lỗi cũ không xoá khi đổi id → có thể hiện lỗi của món trước (agent phụ báo, mình chưa đọc dòng này).
- `client/src/AuthContext.jsx:30-34` lỗi `authApi.me` âm thầm xoá token, đá về /login không lời (agent phụ báo, mình chưa đọc).

## Câu hỏi
Xem `ke_hoach.md` mục "Cần chủ quán quyết" (Q1–Q5) — phiếu dặn CHỜ DUYỆT KẾ HOẠCH, máy dừng ở đây.

## Duyệt kế hoạch (chủ quán duyệt tab ⑥ câu 3 lúc 06.12.2026 13:32 — chat POS bàn 47 ghi)
- **Q1 = đồng ý nhưng KHÔNG làm trong việc này:** phần logo (A4: quầy thu nhỏ bằng canvas + máy chủ chặn > 40 KB) đã do **LOGO-TAI-1** làm xong (nhánh viec/LOGO-TAI-1,
  cổng ĐẠT, chat gộp trước). Bỏ A4 khỏi kế hoạch — chỉ còn "không lời gọi nào chờ mãi". Nếu kế hoạch có chỗ đụng `InvoiceSettings.jsx` / `logoCache.js` / `settings.js`
  vì logo: để nguyên, chat ghép LOGO-TAI-1 lúc gộp.
- **Q2 = đồng ý** (commit quá hạn xử như mất mạng hôm nay, không đọc lại kiểm; không đổi luật tiền).
- **Q3 = đồng ý** con số: đọc 10 s/lần, 18 s cả câu · ghi 15 s · khởi động 120 s · quầy 20 s · tải lên 60 s · sao lưu 5 phút. Mỗi số một hằng có tên.
- **Q4 = đã xử lý:** chat đã ghép main (174d1320, có LOGO-CHO-1 #153 và TRAM-KHOA-1 #159) vào nhánh — commit 806925d. Máy `git pull --ff-only` lúc mở phiên.
- **Q5 = đồng ý để sau:** chỉ chữa nhóm d + màn vụ 05.12; 12 màn nhóm c ghi Phát hiện.
→ `/lam-viec HAN-CHO-1 tiep` (Opus). Hạn gộp 20:00 T2 07.

