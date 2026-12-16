# ANH-O-2 — Ảnh cho 5 nhóm đặc biệt ở Menu App + 2 nút Nhãn món / Nhu cầu món ở Cài đặt

<!-- Phiếu do chat POS bàn 51 soạn 16.12.2026 13:50 (main f0a7bce, hợp đồng v57). Việc GIAO DIỆN + thêm trường /api/kh (không tiền) → chạy thẳng tới hết.
     Model: **Sonnet**. Nguồn: thư App KH `claude/YEU_CAU_APPKH_GUI_POS_13122026.md` mục A1 + A2 (Project) — chủ quán: "các tag có thể có ảnh và App KH
     hiển thị như vậy (giống như các nhóm đã có ảnh)".
     Đọc trước: server/utils/anhThe.js (O_CO_DINH, LOAI.o — ANH-APP-1), nơi dựng `o_co_dinh` của GET /api/kh/menu (grep o_co_dinh server/),
     client/src/pages/BanHang/AnhMon.jsx (khối "Ảnh ô …", thành phần OAnhThe), client/src/pages/CaiDat/NhanMon.jsx, NhuCau.jsx, AppKhachHang.jsx,
     client/src/pages/QuanLy/menu.js (nút + tuKhoa), HOP_DONG_API_KH.md (o_co_dinh). -->

## Nghiệm thu
1. **Ảnh 5 nhóm (A2):** thêm 5 mã vào `O_CO_DINH` — `ban_chay`, `moi`, `hot`, `dac_biet` (trùng `ma` nhãn cố định v52) và `uu_dai` (nhóm "Nhiều ưu đãi nhất").
   Số lưu MỚI, không đổi 1–3 đã dùng. Dùng lại đường ảnh ANH-APP-1 (không bảng mới, không cửa mới, không bước nâng cấp nếu bảng đã nhận số mới).
2. `GET /api/kh/menu` → `o_co_dinh` thêm 5 khoá (đường dẫn ảnh công khai | null), cùng luật như `tat_ca`, `nap`, `the`. Chỉ THÊM khoá.
3. **Chỗ tải ảnh:** trong khối Nhãn món, mỗi nhãn có `ma` cố định có ô ảnh (cùng thành phần OAnhThe loai="o" như "Ảnh ô …" ở màn món) + một dòng
   **"Ảnh nhóm Nhiều ưu đãi nhất"**. Nhãn chủ quán tự thêm (`ma: null`) không có ô ảnh. Ảnh bấm vào xem to + "Tải ảnh về" như mọi ảnh quản lý (ANH-XEM-1).
4. **Hai nút riêng (A1)** ở tab Cài đặt (nhóm "Cài đặt quán"): **"Nhãn món (Mới · Hot · Bán chạy · Đặc biệt)"** và **"Nhu cầu món"**, mở THẲNG tới khối tương ứng
   (cùng thành phần NhanMon.jsx / NhuCau.jsx — không chép code). Ô "số ngày Mới" đứng trong khối Nhãn món. Tiêu đề trang = chữ nút (khuôn GIAO-DIEN-6).
   `tuKhoa` của nút Thông tin quán thêm `dang ky kinh doanh`, `ma so thue`.
5. Hợp đồng `HOP_DONG_API_KH.md`: ghi 5 khoá mới của `o_co_dinh`; tăng `PHIEN_BAN` (số tạm 58 — chat đánh lại lúc gộp) + nhật ký cuối file.
6. Không đổi ảnh / số cũ; ảnh 3 ô cũ vẫn chạy (K5).

## Ca thử bắt buộc
- GET /api/kh/menu: `o_co_dinh` có đủ 8 khoá; chưa tải → null; tải ảnh `hot` → khoá `hot` có đường dẫn, khoá khác vẫn null; 3 khoá cũ không đổi.
- Tải ảnh cho mã lạ (vd `abc`) → bị từ chối như hôm nay.
- Quyền tải ảnh như ANH-APP-1 (nhân viên không có quyền → 403).
- Bài thử cũ ANH-APP-1 / ANH-THE-1 / NHAN-MON-1 / NHU-CAU-1 xanh.
- Giao diện: nút mới mở đúng khối (tĩnh hoặc Chromium như GIAO-DIEN-6); đột biến cho mỗi chỗ vá.

## Phạm vi
- viec/ANH-O-2/**
- server/**
- client/src/pages/CaiDat/**
- client/src/pages/QuanLy/**
- client/src/pages/BanHang/AnhMon.jsx
- client/src/pages/Settings.jsx
- client/src/components/**
- client/dist/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
Nhỏ (ước ~300 dòng gồm bài thử).

## Đổi cấu trúc DB
không (dùng bảng ảnh có sẵn; nếu bảng ràng buộc số id thì dừng, ghi Câu hỏi)

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không xoá / đổi tên khoá `o_co_dinh` cũ. Không sửa `ban_mau_pos/`. Không tự làm phía App KH.
