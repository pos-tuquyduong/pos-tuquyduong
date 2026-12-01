# THONG-BAO-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (01.12.2026)
- Nhánh: viec/THONG-BAO-1 · cây sạch · fetch được.
- HEAD 095cfb3 · FETCH_HEAD 095cfb3 → bằng nhau, không kéo.
- `git log --oneline -3`:
  - 095cfb3 PHIEU: THONG-BAO-1 — phieu (chat ban 44, 01.12)
  - 00ce143 Merge pull request #124 from pos-tuquyduong/viec/GON-MENU-1
  - d11f633 GON-MENU-1: chat ban 44 soat lan cuoi, HEAD DA KIEM 974b29d7

## Bước 2–3 — đọc + kế hoạch
- Phiếu ghi "Chờ duyệt kế hoạch" → viết `ke_hoach.md`, commit, push, DỪNG.
- Kế hoạch: `viec/THONG-BAO-1/ke_hoach.md` (có mục Câu hỏi cho chủ quán / chat).

## Bước 1 (lượt 2, `tiep`) — đối chiếu bản chụp (01.12.2026)
- Nhánh viec/THONG-BAO-1 · cây sạch · HEAD da56a39 · FETCH_HEAD da56a39 → bằng nhau, không kéo.
- `git log --oneline -3`:
  - da56a39 PHIEU: THONG-BAO-1 — chu quan duyet ke hoach + ngoai le LUAT 2 (01.12 19:10), theo hop dong chot, them Pham vi ThongBaoKhach.jsx + AppKhachHang.jsx — chat ban 44
  - f22530e THONG-BAO-1: chat them web-push ^4.0.0 (MPL-2.0; node >= 16) vao package.json + package-lock.json — phieu cho phep, nguoi gac chan may cai — chat ban 44
  - cf79c39 Ghep main 159e8aed (#125 hop dong Da hen iPhone, #126 KHO-THE-1) vao viec/THONG-BAO-1 khi may dang dung — chat ban 44
- Hook mở phiên đã chạy `npm ci` → node_modules/web-push 4.0.0 có mặt.

## Câu hỏi
Q1–Q4 của `ke_hoach.md`: chủ quán đã trả lời 01.12 19:10 (phiếu mục "Chủ quán duyệt kế hoạch"). Không còn câu hỏi mở.

## Đổi so với kế hoạch (theo trả lời chủ quán + code mới ghép)
- Bước nâng cấp: `043` đã bị KHO-THE-1 dùng (`043_the_nguyen_lieu.js`) → bước mới là `044_thong_bao.js`.
- Tên theo hợp đồng chốt: `loai` 'apns' | 'webpush'; `token`; `subscription { endpoint, keys { p256dh, auth } }`; `ten_may` ≤ 40; `cho_phep { don_san_sang }`;
  POST → `{ id }`; DELETE → `{ da_xoa: true }`; `khoa-web` → `{ khoa_cong_khai }`; loại tin `don_san_sang`.
- Giao diện: `CaiDat/ThongBaoKhach.jsx` gắn vào `CaiDat/AppKhachHang.jsx` (thẻ chỉ chủ quán) — Settings.jsx KHÔNG đổi.
- Route khai thẳng ở `kh/index.js` (bài thử hợp đồng quét file đó), xử lý ở `kh/thietBi.js`.
- `web-push` là gói ESM → nạp bằng `import()` lúc gửi (chạy được cả Node không hỗ trợ require ESM).

## Phát hiện
- PH1: Hợp đồng "Đã hẹn" bản chốt của THONG-BAO-1 (phiếu ghi PR #125) KHÔNG có trong nhánh này — `HOP_DONG_API_KH.md` mục "Đã hẹn"
  (dòng 424–437) chưa có `thiet-bi`; thư mục `claude/` (thư iOS, thư POS, cầu nối hàm 9–10) cũng không có trong kho. Máy không đọc được
  PR #125 (người gác chặn `gh`, `git ls-remote`). → Q1.
- PH2: Thẻ Cài đặt "📱 App khách hàng" vẽ ở `client/src/pages/CaiDat/AppKhachHang.jsx` (Settings.jsx:1846–1847 chỉ gọi nó) — file đó
  KHÔNG trong Phạm vi. → Q2.
- PH3: Giỏ không cần pha chế (chỉ thẻ / nạp) tự `xong` lúc đã thu (INSERT donApp.js:358-359 với giá trị chọn ở :390, không qua doiTienTrinh) → không có tin "sẵn sàng".
  Đúng ý (không có gì để lấy), ghi lại để chat biết.
- PH4: Đường xoá khách của quầy `server/routes/registrations.js:36` (ngoài Phạm vi) sẽ để lại dòng `tb_thiet_bi` mồ côi — chat nối cùng XOA-TK-1 lúc gộp.
