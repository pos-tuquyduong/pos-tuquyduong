# BUOC-KHOA-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- nhánh: viec/BUOC-KHOA-1 · cây sạch
- HEAD ae1a346 · FETCH_HEAD ae1a346 (bằng nhau, không kéo)
- git log --oneline -3:
  - ae1a346 PHIEU: BUOC-KHOA-1 — khoa trung so buoc nang cap (bo kiem chan + bo chay dung on ao thay vi bo qua im lang) (Opus, viec ha tang chay thang) — chu quan dong y 03.12 06:46 — chat ban 45
  - e098d91 Merge pull request #133 from pos-tuquyduong/viec/AM-THANH-SUA-1
  - b834488 Merge pull request #132 from pos-tuquyduong/viec/BAO-MAT-POS-1
- Kho nông → `git fetch -q --unshallow origin viec/BUOC-KHOA-1` để có đủ lịch sử cho bằng chứng A4 (không đổi file).

## Bằng chứng điều kiện bật A4 (K1)
Lệnh (lịch sử đầy đủ sau unshallow; HEAD = main e098d91 + commit phiếu, `origin/main` không có trong kho cục bộ — người gác chỉ cho fetch nhánh việc):
- `git log --diff-filter=R --name-status HEAD -- server/nang_cap` → RỖNG (không lần đổi tên nào).
- `git log --diff-filter=D --name-status HEAD -- server/nang_cap` → RỖNG (không lần xoá nào).
- `git log -m --first-parent --name-status HEAD -- server/nang_cap` (đường main, mỗi PR một commit gộp), bỏ dòng `M` → chỉ có dòng `A`, mỗi tệp
  ĐÚNG MỘT lần, từ `001_kho.js` + `chay.js` (#49 KHO-1, 29.10) tới `045_phien_nhan_vien.js` (#132, 02.12): 44 tệp bước được thêm = 44 tệp bước hiện có, cùng tên.
- `044_phien_nhan_vien.js` chỉ từng tồn tại trên NHÁNH viec/BAO-MAT-POS-1, đổi thành 045 ở commit 44cfb86 TRƯỚC khi gộp (#132) — chưa bao giờ lên main.
→ Không số nào trên main từng mang hai tên → A4 bật `hong` cho mọi số (không cần ngoại lệ console.error).
- Kho thử `data/pos_thu.db`: KHÔNG có trong máy mây này (`ls data/` → không có thư mục) — thay bằng: bài thử chạy bộ chạy mới trên kho tạm đã chạy đủ
  45 bước bằng bộ chạy CŨ (giống quầy thật đang có) → không hong (ca C11 trong thu_BUOCKHOA1).

## Rà A5 (chú thích "bước 0NN")
`grep -rnE "(bước|Bước) ?0[0-9]{2}" server --include=*.js` (trừ chính tệp bước) → 29 dòng; đối chiếu bảng / cột nêu trong câu với tệp bước
(grep tên bảng trong tệp bước tương ứng): sai đúng 2 — `server/middleware/auth.js:50` và `server/utils/gioiHanMatKhau.js:21` ghi "bước 044" cho cột
`phien_so` của pos_users, thật là `045_phien_nhan_vien.js:9`. Dạng "nâng cấp 0NN" / "nang_cap/0NN" (8 dòng) đều khớp. Các chỗ "bước 044" ở
`utils/amThanh.js:3`, `routes/am-thanh.js:3` nói về pos_am_thanh = đúng 044.

## Góp ý của agent soát kế hoạch (bước 3) — đã xử lý
- Chú thích đầu chay.js còn ghi "đụng khoá … bỏ qua bước" → đã sửa cho khớp hành vi mới (cùng commit vá).
- Đọc `ten` sau rollback mà rỗng (máy kia chưa ghi xong) → coi là bỏ qua, KHÔNG phải "tên khác" — `soDaChay` trả null → continue; C10 khoá.
- Không có ca đi qua database.js khi kiemSoBuoc hỏng (database.js không đổi, hong → nangCapHong → 503 đã có thu_KHO1 B3/B9) → ghi CHƯA KIỂM.
- Ý gộp ca (C3b vào C2, C14 vào C13): giữ tách để mỗi đột biến có đúng một ca bắt (K3).

## Chỗ vá → đột biến (A7) — `python3 viec/BUOC-KHOA-1/dot_bien.py`: ĐỐI CHỨNG XANH 23/0 · TỔNG 9 · BẮT 9 · SỐNG 0 · HỎNG 0 · LẠC 0
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| chay.js gọi kiemSoBuoc trước mọi câu ghi | BV-GOI-KIEM | C4 |
| (như trên — thứ tự) | VS-KIEM-SAU-BUOC-DAU | C4b |
| kiemSoBuoc nhóm theo 3 số | VS-SO-2-SO | C3b |
| kiemSoBuoc bắt tên sai mẫu | BV-TEN-SAI-MAU | C3 |
| soDaChay ở nhánh trùng khoá | BV-SO-TEN | C8 |
| soDaChay so tên BẰNG | VS-INCLUDES | C8b |
| soDaChay ở nhánh truoc (K4) | BV-SO-TEN-TRUOC | C9b |
| phép bộ kiểm | BV-PHEP-BO-KIEM | C13 |
| bộ kiểm chạy bài thử | BV-NOI-BO-KIEM | C14 |

Tên đột biến: BV-GOI-KIEM, VS-KIEM-SAU-BUOC-DAU, VS-SO-2-SO, BV-SO-TEN, VS-INCLUDES, BV-SO-TEN-TRUOC, BV-TEN-SAI-MAU, BV-PHEP-BO-KIEM, BV-NOI-BO-KIEM

## Kiểm (bước 6)
- `npm test`: PASS 156 · FAIL 0 · CẢNH BÁO 1 (packages.js:196 route GET có lệnh ghi — có từ trước, không thuộc việc này)
- `node kiem_tra_truoc_khi_giao.js --day-du`: PASS 160 · FAIL 0 · CẢNH BÁO 1
- Ngân sách: chay.js +30 dòng (gồm 6 dòng chú thích), bộ kiểm +9, chú thích 2 → ~41 dòng code; bài thử 190 dòng.

## Phát hiện
- `cong_cu/thu_KHACHAPP1.js` (ca R6), `thu_KHO1.js:158`, `thu_AMTHANH1.js` tự chép regex bước (`/^\d{3}_/`, MAU_BUOC) — quy tắc ở nhiều chỗ; nay đã có
  `kiemSoBuoc` xuất ra. Đổi bài cũ cần mục `## Bài thử cũ sửa` → không làm trong việc này, đề xuất việc sau.
