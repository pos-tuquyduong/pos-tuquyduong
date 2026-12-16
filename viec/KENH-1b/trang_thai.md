# KENH-1b — trạng thái

## Bước 1 — đối chiếu bản chụp (16.12.2026)
- Nhánh: `viec/KENH-1b`, cây sạch.
- `git fetch origin viec/KENH-1b` → HEAD `e87108b` · FETCH_HEAD `e87108b` (bằng nhau, không kéo).
- `git log --oneline -3`:
  ```
  e87108b PHIEU: KENH-1b — thêm mục sửa trước: I6/I21 đơn sàn, ô giá 28.000, tem số nội bộ, in 2 tờ, nhãn Sàn
  2c1f2df PHIEU: KENH-1b — báo cáo từng sàn + đối soát tiền sàn chuyển theo tuần
  2ed8ddb Merge pull request #235 from pos-tuquyduong/viec/ANH-O-2
  ```

## Câu hỏi
1. **Nhánh `viec/KENH-1b` chưa có code KENH-1a (PR #236).** Nhánh được tách từ `2ed8ddb` (gộp #235), tức là TRƯỚC #236. Mình kiểm trong lượt này:
   - `ls server/kenh` → không có thư mục; `ls viec/KENH-1` → không có (phiếu bảo đọc `viec/KENH-1/ke_hoach.md` mục 3 + 9);
   - `ls server/nang_cap` → bước cuối là `088_co_ly.js`, không có `089_ban_kenh.js`;
   - `grep -rln "san_tra\|GioKenh\|pos_kenh" server client/src cong_cu` → 0 file.
   
   Mọi mục "SỬA TRƯỚC" (I6 `san_tra`, `kenh.js`, `inPhieu.js` đơn sàn, `GioKenh.jsx`, `ManKetThuc.jsx`, `089_ban_kenh.js`) và cả phần báo cáo (`server/kenh/`, `san_revenue`)
   đều nằm trong code 1a mà máy không thấy. Phiếu dặn "ghép main trước", nhưng máy KHÔNG được ghép: người gác chặn `git fetch origin main` ([GIT-KEO]) và `gh` ([B-CHUONGTRINH]);
   CLAUDE.md §6 cũng cấm `git merge`. Viết kế hoạch khi chưa đọc được code 1a là vi phạm K1 (khẳng định khi chưa đọc code), nên mình dừng ở đây, chưa viết `ke_hoach.md`.

   **Đề xuất:** bạn (hoặc chat) đưa `main` (đã có #236) vào nhánh `viec/KENH-1b` — trên GitHub mở so sánh `main...viec/KENH-1b` rồi bấm "Update branch" nếu có PR,
   hoặc chat đẩy một commit ghép `main` vào nhánh này. Xong thì gõ lại `/lam-viec KENH-1b tiep`; máy sẽ kéo bằng `git pull --ff-only` rồi viết kế hoạch.
