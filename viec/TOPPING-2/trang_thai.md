# TOPPING-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/TOPPING-2`; cây sạch; `git fetch` xong.
- Hai SHA: HEAD `bfc57f3` = FETCH_HEAD `bfc57f3` (bằng nhau, không cần kéo).
- `git log --oneline -3`:
  - `bfc57f3 PHIEU: TOPPING-2 — so phan toi da moi topping vao Cai dat, mac dinh 10 (thu App KH 29.11, chu quan bo gioi han 3) — chat ban 42`
  - `d4f446a Merge pull request #113 from pos-tuquyduong/viec/KHO-GON-2`
  - `723fe5b KHO-GON-2: chat ghep main 47094277, HEAD DA KIEM 0ab0e51a — chat ban 42`
- Có commit `PHIEU: TOPPING-2` (bfc57f3).
- Kho mở ở dạng nông (`--is-shallow-repository` = true) nên `npm test` đỏ oan ở BH2 G1 + NDAPI1 A2 (không thấy commit cũ `cbbb809`). Đã chạy `git fetch -q --unshallow origin viec/TOPPING-2` (chỉ tải lịch sử) → xanh.

## Nhật ký
- 30.11.2026 · máy Sonnet 5.5 · bước 2–3 đọc code + kế hoạch (agent phụ soát kế hoạch: bổ sung đăng ký bài vào `kiem_tra_truoc_khi_giao.js`, build `dist`, ca T15f, ca K5 quản lý PUT 200 → đã làm).
- Bước 4–6: bài thử đỏ trên gốc → vá → xanh; `npm test` 137/137; `--day-du` 141/141.

## Chỗ vá → đột biến (viec/TOPPING-2/dot_bien.py — đối chứng xanh 85 ca; 17/17 BẮT)
| Chỗ vá | Đột biến |
|---|---|
| topping.js hằng mặc định 10 | BV-mac-dinh-ve-3 |
| topping.js `docToiDaPhan` đọc Cài đặt | BV-bo-doc-cai-dat |
| topping.js `chuanToiDaPhan` (trim / trần 20) | VS-doc-khong-trim · VS-tran-nhan-21 |
| topping.js `dongTopping` so `phan > toiDa` + lời lỗi | VS-nho-hon-bang-sai-nguong · VS-nuoi-qua-1 · VS-loi-ghi-so-mac-dinh |
| products.js menu quầy | BV-menu-quay-so-cu |
| kh/index.js `/menu` | BV-menu-app-so-cu |
| settings.js kiểm PUT | BV-bo-kiem-put · VS-put-chan-ca-rong |
| KhungChonMon.jsx `|| 10` | BV-quay-mac-dinh-1 |
| ToppingToiDa.jsx khoá ô khi chỉ xem / hằng khớp máy chủ | BV-o-cai-dat-khong-khoa · VS-o-mac-dinh-lech-may-chu |
| Settings.jsx gắn ô | BV-o-khong-gan-vao-cai-dat |
| HOP_DONG_API_KH.md v22 + dòng :54 | BV-hop-dong-khong-tang-ban · VS-hop-dong-con-hom-nay-3 |

Tên đột biến (đủ): BV-mac-dinh-ve-3, BV-bo-doc-cai-dat, VS-doc-khong-trim, VS-tran-nhan-21, VS-nho-hon-bang-sai-nguong, VS-nuoi-qua-1, VS-loi-ghi-so-mac-dinh,
BV-menu-quay-so-cu, BV-menu-app-so-cu, BV-bo-kiem-put, VS-put-chan-ca-rong, BV-quay-mac-dinh-1, BV-o-cai-dat-khong-khoa, BV-o-khong-gan-vao-cai-dat,
VS-o-mac-dinh-lech-may-chu, BV-hop-dong-khong-tang-ban, VS-hop-dong-con-hom-nay-3.

## Phát hiện (ngoài Phạm vi — không sửa)
- `viec/TOPPING-1/dot_bien.py:30` neo `phan > TOPPING_TOI_DA_PHAN ||` (đột biến VS-qua-3-phan-lot) không còn khớp sau khi bỏ hằng cũ → chạy lại bộ đó sẽ HỎNG; việc TOPPING-1 đã đóng, bài thay thế ở `viec/TOPPING-2/dot_bien.py`.
- `ban_mau_pos/ban_mau_pos.html:247,371,389` còn viết cứng `TOPPING_TOI_DA_PHAN=3` (bản vẽ đã chốt, CLAUDE.md §9 — đổi cần hỏi chủ quán): bản mẫu chưa khớp luật "tối đa 10 theo Cài đặt".
- App KH (kho riêng): phiếu dặn "không phải đổi code" nếu đọc `topping_toi_da_phan` mỗi lần tải menu; nếu App có chép cứng 3 ở màn chọn topping thì cần báo (hợp đồng v22 đã ghi dòng này).
- `kiem_tra_truoc_khi_giao.js` in dòng "đã dọn bớt 7 chỗ → HẠ NGUONG_ROUTE_GHI_KHONG_LOIGHI xuống 40" (CẢNH BÁO 1) — có từ trước, không liên quan việc này.

## Câu hỏi
(không có)
