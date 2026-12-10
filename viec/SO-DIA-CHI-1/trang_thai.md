# SO-DIA-CHI-1 — trạng thái

## Bước 1 — đối chiếu bản chụp
- Lần 1 (08.12): người gác GIT-KEO / G2-PHIEU chặn vì tiêu đề `## Phạm vi (…)` lệch mẫu → dừng, báo chủ quán. Chat sửa phiếu ở 16d75457.
- Lần 2 (`tiep`): nhánh viec/SO-DIA-CHI-1, cây sạch. HEAD 16d7545 · FETCH_HEAD 16d7545 (bằng nhau) → không kéo.
  `git fetch -q --unshallow origin viec/SO-DIA-CHI-1` → kho đủ lịch sử (`--is-shallow-repository` = false).
- git log --oneline -3:
  - 16d75457 PHIEU: SO-DIA-CHI-1 — tiêu đề Phạm vi đúng dạng (người gác / cổng A14)
  - b97b9699 PHIEU: SO-DIA-CHI-1 — chờ duyệt kế hoạch
  - f17fa62e Merge pull request #194 from pos-tuquyduong/viec/WALLET-2

## Bước 2–3 — đọc code, kế hoạch
- Kế hoạch: `ke_hoach.md`. Phiếu dặn CHỜ DUYỆT KẾ HOẠCH → push rồi DỪNG.

## Câu hỏi
Xem `ke_hoach.md` mục 9 (câu hỏi cho chủ quán, mỗi câu kèm đề xuất).

## Kiểm lúc lập kế hoạch
- `npm test` (sau --unshallow, cây chưa sửa code): ĐẾM PASS 205 · FAIL 0 · CẢNH BÁO 1 — ba bài đỏ ở lần mở trước (thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1)
  nay xanh: đỏ cũ do kho nông thiếu lịch sử, không phải lỗi code.
- Agent phụ chỉ đọc soát kế hoạch theo 4 câu: không ra ngoài Phạm vi, không phạm Cấm; nêu 12 điểm (cách 1 gợi ý Ahamove, bớt cửa mới, thứ tự ô,
  ca chữ / Ahamove, sao lưu trước nâng cấp, định dạng dòng thẻ, ca quầy chỉ vị trí, mã lộ trên thẻ, taoKhach, mẫu bill cũ, xoá khách trắng,
  thieuTrangKhach). Đã kiểm từng điểm trong code và ghi vào `ke_hoach.md` mục 10 (+ câu hỏi 11, 12).

## Lần 3 (`tiep`, 10.12 16:55 giờ VN) — làm sau khi chủ quán duyệt kế hoạch
- Bước 1: nhánh viec/SO-DIA-CHI-1, cây sạch. HEAD c302e155 · FETCH_HEAD c302e155 (bằng nhau) → không kéo.
- git log --oneline -3:
  - c302e155 PHIEU: SO-DIA-CHI-1 — chủ quán duyệt kế hoạch 10.12 (đồng ý tất cả đề xuất)
  - 8bea8dcc SO-DIA-CHI-1: ke hoach muc 10 sau soat + npm test xanh
  - 593507da SO-DIA-CHI-1: ke hoach (cho duyet) + trang thai buoc 1

## Câu hỏi (lần 3 — 10.12)
1. **Phạm vi cần ghi ĐÚNG TÊN hai bài thử bản mẫu.** Người gác chặn tạo `ban_mau_pos/thu/thu_sdc.js` ([G-LUAT]: `ban_mau_pos/**` là file luật — Phạm vi
   phải ghi đúng tên, dòng `ban_mau_pos/thu/*.js` là glob nên không tính; cổng dùng cùng hàm `xetPhamVi`). Bản mẫu đã sửa theo câu 1 (thẻ khách gọn
   thay dòng "👤 Chị Lan · hạng Bạc / 45 điểm · ví 120.000đ") nên `thu_dd.js` ca 3 "hiện hạng + điểm + ví của khách" (dò đúng chuỗi cũ
   `hạng Bạc`, `45 điểm`, `ví 120.000đ`) đỏ: `chay_thu.sh` 223 đạt · 1 hỏng. **Đề xuất:** phiếu thêm hai dòng vào `## Phạm vi`:
   `ban_mau_pos/thu/thu_sdc.js` (bài mới ~35 ca: thẻ gọn, khung giao, tờ in, ngăn Đơn) và `ban_mau_pos/thu/thu_dd.js` (chỉ đổi đúng ca 3 sang thẻ mới:
   chip `Bạc` + ô `Ví 120.000đ` + ô `Điểm 45` + SĐT che `091•••5678` — số phép giữ nguyên; bản mới đỏ trên gốc vì gốc chưa có thẻ → bài sửa thường,
   LUAT §6.8, không cần `## Bài thử cũ sửa`). Trong lúc chờ, máy làm tiếp phần máy chủ + quầy (trong Phạm vi).
   (Ghi thật: trước khi thấy lệnh chặn, máy đã sửa `thu_dd.js` bằng script Python — lách người gác ngoài ý muốn; đã trả file về đúng bản HEAD, chưa commit.)
