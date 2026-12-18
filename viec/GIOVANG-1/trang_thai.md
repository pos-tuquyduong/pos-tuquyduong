# GIOVANG-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (18.12.2026)
- Nhánh: `viec/GIOVANG-1`; cây sạch; `git fetch origin viec/GIOVANG-1` được.
- HEAD `7cc0b74` · FETCH_HEAD `7cc0b74` — bằng nhau, không kéo.
- `git log --oneline -3`:
  ```
  7cc0b74 PHIEU: GIOVANG-1 — Giờ vàng % từng món + App hiện giá trước giờ (chờ duyệt kế hoạch)
  2d4496a Merge pull request #246 from pos-tuquyduong/viec/KHOIPHUC-1
  2ba9e8c KHOIPHUC-1: Phát hiện — cổng GitHub A13 FAIL 1 không tái hiện (kho + cây mới kiểu CI: --day-du 243·0), khoanh vùng + đề xuất in dòng ✗
  ```

## Bước 2–3 — đọc code, kế hoạch
- Đã đọc: phieu.md, CLAUDE.md, KHUON_LOI.md, CHECKLIST P4, QUYET_DINH_CHU_QUAN.md (30.10, 11.12 CO-LY-1 / GIAM-DOT-1, 13.12 GV-TRUOC-1, 16.12),
  `server/utils/flashState.js`, `server/utils/giaHang.js`, `server/utils/uuDai.js`, `server/utils/coLy.js`, `server/routes/orders.js` (dựng dòng 523–556,
  F2 812–842), `server/routes/kh/index.js` (68–110, 176–196, 207–226, 266–281), `server/utils/manKhach.js` 376–383, `server/thong_bao/luat/gioVang.js`,
  `server/routes/settings.js` PUT, `server/utils/nhatKyCaiDat.js`, `client/src/pages/Settings.jsx` (Giờ vàng 522–563, 1640–1712),
  `client/src/pages/BanHang/tinh.js` 114–139, `HOP_DONG_API_KH.md` (/gio-vang, /menu, v54–v61).
- Kế hoạch: `ke_hoach.md`. Phiếu ghi **CHỜ DUYỆT KẾ HOẠCH** → push rồi DỪNG.

## Câu hỏi
Xem `ke_hoach.md` mục "Câu hỏi cho chủ quán" (Q1–Q4, mỗi câu có đề xuất).

## Phát hiện
- Sẵn có trước việc này: chốt phiên thanh toán xét Giờ vàng theo giờ CHỐT (`server/routes/orders.js:818`), đợt giảm theo giờ TẠO phiên
  (`orders.js:809`, `server/utils/giuCho.js:196`) — phiên qua mốc Giờ vàng đổi giá lúc chốt. Đưa vào Q4 của kế hoạch.
