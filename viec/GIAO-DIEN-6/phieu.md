# GIAO-DIEN-6 — Tab "Quản lý" → "Cài đặt" · nút "Thông tin quán & giờ mở cửa" · bảng nhu cầu đứng yên hàng tiêu đề khi kéo cả trang

<!-- Phiếu do chat POS bàn 51 soạn 13.12.2026 16:30 (main 961212f3). Việc THƯỜNG (giao diện) → chạy thẳng tới hết. Model: **Sonnet**.
     Chủ quán giao 13.12 15:33 · 15:39 (3 ảnh) · 15:44 (ảnh). Chi tiết + số dòng: Project `claude/ban_giao_ban51b_13122026.md` (chép dưới). -->

## Nghiệm thu
### A. Tab "Quản lý" → "Cài đặt"
- `client/src/pages/QuanLy/menu.js` (menu máy tính ~16, ngăn "Thêm" điện thoại ~32): chữ `/quan-ly` → "Cài đặt"; tiêu đề trang; chữ nút ← quay lại `<NutLui den="/quan-ly" ten="Quản lý" />`
  ở mọi màn (grep `ten="Quản lý"`) → "Cài đặt".
- GIỮ: đường dẫn `/quan-ly`; TÊN VAI TRÒ "Quản lý" (Layout.jsx TEN_VAI_TRO, Settings.jsx TEN_VAI, Kho ViecHomNay…) — chức danh, KHÔNG đổi.
- Tránh chữ lặp "Cài đặt › Cài đặt…" (vd Settings.jsx `TEN_THE[tab] || 'Cài đặt'`, "Cài đặt Hóa đơn") — đặt tên gọn, ghi lý do trong trang_thai.md.
### B. Nút "Giờ mở cửa" → "Thông tin quán & giờ mở cửa"
- menu.js ~76 đổi chữ + từ khoá tìm nhanh `thong tin quan`, `ten quan`, `ho kinh doanh`; tiêu đề trang (Settings.jsx ~90 `gioHoatDong`) đổi CÙNG chữ.
- Rà mọi nút trang Cài đặt: chữ nút khớp tiêu đề trang nó mở (luật chủ quán 07.12 — tên nói rõ mục đích); chỗ lệch chỉ là chữ → sửa, liệt kê.
### C. Bảng "Gắn nhu cầu cho món" (Cài đặt › App khách hàng) — hàng tiêu đề + cột tên món LUÔN đứng yên
- Hiện `client/src/index.css` `.nc-bang { overflow: auto; max-height: 65vh }` + `thead th { position: sticky; top: 0 }` → chỉ dính khi cuộn TRONG khung; kéo CẢ TRANG thì tiêu đề trôi mất (ảnh chủ quán 15:39).
- Như "cố định dòng / cột" của Excel: kéo trong bảng hay kéo cả trang đều thấy hàng nhu cầu (Ngủ ngon · Đẹp da · …) + cột tên món; máy tính, máy tính bảng, điện thoại. Chọn cách đơn giản nhất, ghi lý do.
- K4: grep mọi bảng khác có tiêu đề dính trong khung `overflow` (vd sửa hàng loạt Kho) — cùng lỗi thì sửa cùng cách, liệt kê.
- Kiểm bằng chụp màn hình thật (TU-THU-1 / Playwright) ở 390 · 820 · 1440 px: kéo trang xuống → tiêu đề vẫn hiện. Ghi 1–3 thao tác thử tay.
### Chung
- Bài thử khoá: menu hiện "Cài đặt", không còn mục "Quản lý"; vai trò "Quản lý" vẫn đúng; nút + tiêu đề "Thông tin quán & giờ mở cửa". `npm run build`, `--day-du`.
- Bản mẫu `ban_mau_pos/` không chứa chữ "Quản lý" → không sửa bản mẫu. Không đụng máy chủ.

## Phạm vi
- viec/GIAO-DIEN-6/**
- client/src/**
- client/dist/**
- cong_cu/thu_*.js
- tu_thu/**
- kiem_tra_truoc_khi_giao.js

## Bài thử đỏ
có

## Ngân sách
Nhỏ.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không đổi đường dẫn, không đổi tên vai trò. Không sửa `client/src/pages/CaiDat/AppKhachHang.jsx` ngoài bảng nhu cầu (việc DOI-QUA-TAT-1 đang sửa file đó).
