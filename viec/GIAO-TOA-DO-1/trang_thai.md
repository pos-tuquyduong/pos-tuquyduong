# GIAO-TOA-DO-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (01.12.2026)
- Nhánh: viec/GIAO-TOA-DO-1 · cây sạch · HEAD 169b686 = FETCH_HEAD 169b686 (không kéo)
- git log --oneline -3:
  - 169b686 PHIEU: GIAO-TOA-DO-1 — bao phi giao tra them toa_do ghim (thu App 01.12 cau 2; Opus, viec thuong) — chat ban 44
  - 7e14544 Merge pull request #120 from pos-tuquyduong/viec/HAO-HUT-1
  - e760add HAO-HUT-1: chat soat lan cuoi + ghep main, HEAD DA KIEM 6b395858 — chat ban 43

## Bước 2–3 — đọc + kế hoạch
- Đã đọc giaoHang.js taoBaoPhi, ahamove.js baoPhi / so / chiTietDiaChi, routes/kh/giao.js, routes/giao-hang.js, thu_HOPDONG_KH.js — xem ke_hoach.md mục 0.
- Agent phụ soát kế hoạch: ke_hoach.md mục 6 (thêm A6 vào danh sách kiểm; đường `danhSach` → Phát hiện).

## Bước 4–5 — bài thử + vá
- `cong_cu/thu_GIAOTOADO1.js`: gốc 2 đạt · 35 hỏng (bang_chung_do.txt) → sau vá 37 đạt · 0 hỏng.
- Người gác chặn 4 lệnh (đều làm lại đúng cách, không lách): [B-BIMAT-CHU] grep khachAuth có chữ SECRET → đọc bằng Read; [B-CD-VITRI] heredoc nhiều
  lệnh → dùng Write; [B-BIMAT-CHU] chạy bài thử chưa commit (có KH_JWT_SECRET) → commit e1b15b1 trước; [GIT-LENH] worktree / [GIT-TUYCHON] git -C để
  dựng bản gốc → chép server/ vào nháp rồi `git show 169b686:<file>` cho 3 file đã đổi.

### Chỗ vá → đột biến (viec/GIAO-TOA-DO-1/dot_bien.py — 10/10 BẮT, đối chứng XANH 37 đạt)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| giaoHang.js taoBaoPhi `toa_do: toaDo` (cùng biến lat/lng đã lưu) | VS-tra-bp-lat · VS-luu-bp-lat | T8 gợi ý |
| giaoHang.js `toaDoXem` khung VN | BV-khung · VS-khung-mot-phia · VS-khung-mo-can · VS-chi-kiem-lat | T7 lat 7.99 · T7 lat 24.01 · T7 sát khung dưới · T7 lng 101.99 |
| giaoHang.js trả `toa_do` cho quầy | BV-quay-truong | T1 quầy |
| routes/kh/giao.js danh sách trắng `toa_do` | BV-kh-truong | T10 App |
| giaoHang.js log `[GIAO] toa_do co|khong` | BV-log · VS-log-lo-toa-do | T11 log |

Tên đột biến: VS-tra-bp-lat, VS-luu-bp-lat, BV-khung, VS-khung-mot-phia, VS-khung-mo-can, VS-chi-kiem-lat, BV-kh-truong, BV-quay-truong, BV-log, VS-log-lo-toa-do.

## Bước 6 — kiểm
- Lần 1 `npm test` (Stop hook) ĐỎ 3 bài: thu_KHMUA2 A2a (khoá ĐÚNG danh sách trường báo phí App — LUAT §6.7: thêm `toa_do`, vẫn so bằng; ĐỎ trên gốc,
  `SỐ CA` trong bang_chung_do.txt; file ngoài Phạm vi phiếu — luật §6.7 cho sửa đúng dòng danh sách, không hỏi); thu_BH2 G1 + thu_NDAPI1 A2: kho NÔNG
  (`fatal: bad revision 'cbbb809..HEAD'`) → `git fetch -q --unshallow origin viec/GIAO-TOA-DO-1` (chỉ thêm lịch sử) → xanh.
- `npm test`: PASS 144 · FAIL 0 · CẢNH BÁO 1. `--day-du`: PASS 148 · FAIL 0 · CẢNH BÁO 1 (ở b0fb8ab1). Cảnh báo: `route GET có lệnh ghi (1) — packages.js:196`
  — file không đụng (xem Phát hiện).
- Không đụng client/src → không build.

## Phát hiện
- Bộ kiểm cảnh báo sẵn `route GET có lệnh ghi (1) — packages.js:196` (file ngoài Phạm vi, việc này không đụng).
- `danhSach` (server/utils/giaoHang.js, `SELECT c.*` pos_giao_chuyen) trả lat / lng thô (không kiểm khung VN) cho màn Giao hàng quầy từ GIAO-1 — không phải
  trả lời báo phí, ngoài mục tiêu việc này; để nguyên.
- Ahamove giả của bài thử: lat chữ số ("10.5") được `so()` (ahamove.js:53) đổi thành số trước khi lưu → `toa_do` có (khớp dòng đã lưu). Phiếu ghi "chuỗi →
  null" — bài khoá: chuỗi KHÔNG phải số ("abc", "", "NaN") → null; chuỗi số thì đã thành số ở tầng Ahamove (không sửa ahamove.js — Cấm).
