# HAO-HUT-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (30.11.2026)
- Nhánh: `viec/HAO-HUT-1`; cây sạch; `git fetch origin viec/HAO-HUT-1` được.
- HEAD `e2101b5` · FETCH_HEAD `e2101b5` — bằng nhau, không kéo.
- `git log --oneline -3`:
  ```
  e2101b5 PHIEU: HAO-HUT-1 — ghi nhanh da ghep KHO-DON-VI-1, buoc 042 — chat ban 43
  2a97df3 Ghep viec/KHO-DON-VI-1 (#118, gom main 10fa29c5) vao viec/HAO-HUT-1 truoc khi may chay — chat ban 43
  6570a0c KHO-DON-VI-1: chat soat lan cuoi + ghep main, HEAD DA KIEM 5b38173a — chat ban 43
  ```
- Có commit `PHIEU: HAO-HUT-1` (e2101b5).

## Bước 3 — kế hoạch
- `ke_hoach.md` đã viết. Phiếu "Chờ duyệt kế hoạch" → commit, push, DỪNG. Chờ chủ quán duyệt + trả lời `## Câu hỏi`.
- Agent phụ (chỉ đọc) soát 4 câu — đã sửa kế hoạch theo: bỏ cột thứ ba `kho_chot.moc` (ghi mốc vào ảnh chốt); thêm đường sửa / huỷ phiếu kỳ trước
  (`duLieu.js:304-308`); hai đột biến D3 tương đương → thay ba đột biến giết được; thêm ca H12c, H12g, H18 (đơn vị hiện, quản lý 200, 7/30 ngày),
  H23, H24, H25; tồn đầu ≠ 800.
- Lệnh bị người gác chặn: `[SED-I]` (lệnh python sửa kế hoạch kèm `sed -i` ở cuối — cả lệnh không chạy) → viết lại file bằng Write.
- Stop hook báo `npm test` đỏ ở thu_BH2.js (G1) và thu_NDAPI1.js (A2): `fatal: bad revision 'cbbb809..HEAD'` — kho NÔNG (phiên mở từ bản chụp),
  không phải do code (việc này chưa đổi file nào ngoài `viec/HAO-HUT-1/`). `git fetch -q --unshallow origin viec/HAO-HUT-1` → `npm test`:
  `ĐẾM: PASS 141 · FAIL 0 · CẢNH BÁO 1`.

## Câu hỏi
Xem `ke_hoach.md` mục 9 (4 câu, mỗi câu có đề xuất của máy — bạn chỉ cần xác nhận hoặc sửa).

## Phát hiện
- (ngoài phạm vi, không sửa) Hai lần kiểm kê tối cùng mốc mà lần đầu KHÔNG lệch dòng nào → không có phiếu KK → `kiemMoc` (`server/kho/kiemKe.js:71`)
  không chặn lần hai; có hai bản chốt cùng tối. Có từ KHO-GON-1, không đổi tiền. Với việc này: lần chốt thứ hai có "đã dùng" ≈ 0 → dòng lệch
  nào cũng bị báo (an toàn — báo thừa, không giấu).
