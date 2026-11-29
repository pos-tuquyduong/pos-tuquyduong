# MATKHAU-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (29.11.2026)
- Nhánh: `viec/MATKHAU-1`; cây sạch (không dòng sửa dở).
- `git rev-parse --short HEAD FETCH_HEAD`: HEAD `ce442e7` · FETCH_HEAD `ce442e7` — bằng nhau, không kéo.
- `git log --oneline -3`:
  ```
  ce442e7 PHIEU: MATKHAU-1 — App dang nhap bang mat khau, giu 90 ngay, quen PIN dat lai bang ma, quay xoa mat khau — chat ban 42
  d4f446a Merge pull request #113 from pos-tuquyduong/viec/KHO-GON-2
  723fe5b KHO-GON-2: chat ghep main 47094277, HEAD DA KIEM 0ab0e51a — chat ban 42
  ```

## Bước 2–3
- Đã đọc phiếu, CLAUDE.md, KHUON_LOI.md và code thật (danh sách file + dòng trong `ke_hoach.md` mục 1).
- Kế hoạch: `ke_hoach.md`. Phiếu dặn **Chờ duyệt kế hoạch** → dừng ở bước 3.

## Câu hỏi
Xem `ke_hoach.md` mục 7 (Q1–Q5) — cần chủ quán / chat trả lời khi duyệt kế hoạch.

## Phát hiện
- Bộ chạy nâng cấp (`server/nang_cap/chay.js`): hai bước TRÙNG SỐ (vd `038_mat_khau_khach.js` và `038_giao_app.js` của KH-MUA-2) → bước sau đụng khoá
  `pos_nang_cap.so`, bị coi là "đã chạy" và bỏ qua IM LẶNG — cột không được thêm. Chưa có phép kiểm số trùng (ngoài Phạm vi; xem Q3).
- `server/utils/donThu.js:31` `COT_BI_MAT` sẽ thiếu `mat_khau_bam` → băm mật khẩu lộ qua nhật ký dọn khách (GET /sync/logs). Ngoài Phạm vi → Q5.

## Soát kế hoạch (agent phụ chỉ đọc)
- Bắt: sót `donThu.js:31` (→ Q5), sót `thu_KH1.js:238`, thiếu ca D1 (PHIEN_BAN + nhật ký), D2, E1 đỏ, E4 thử tay, chữ ký `themCot` — đã bổ sung vào ke_hoach.md.

## Bộ kiểm
- Stop hook báo đỏ thu_BH2 G1 / thu_NDAPI1 A2: `fatal: bad revision 'cbbb809..HEAD'` — kho NÔNG (`is-shallow-repository` true), không phải lỗi code.
  `git fetch -q --unshallow origin viec/MATKHAU-1` (chỉ tải lịch sử) → `npm test`: PASS 136 · FAIL 0 · CẢNH BÁO 1.
