# MANKHACH-2a — Màn khách lúc rảnh: danh sách phát ảnh / video do quán tự cài

<!-- Chat POS bàn 51 soạn 16.12.2026 17:55. Việc GIAO DIỆN → **CHỜ DUYỆT KẾ HOẠCH** (để chủ quán xem bố cục trước). Model: **Sonnet**.
     Đọc trước: client/src/pages/ManKhach/ (TrangRanh.jsx — thực đơn có ảnh 8 món / trang MAN-KHACH-MENU-1, Giờ vàng, chữ quán, QR App, số giây / trang), hàm dựng nội dung màn
     khách ở máy chủ (grep noiDung server/), Cài đặt màn khách, đường ảnh có sẵn (ANH-MON-1 / anhThe.js), QuangCao.jsx (CaiDat). QUYET_DINH_CHU_QUAN.md mục màn khách. -->

**CHỜ DUYỆT KẾ HOẠCH** — máy đọc code, viết `ke_hoach.md` kèm hình vẽ chữ (ASCII) bố cục + câu hỏi kèm đề xuất, push, DỪNG.

## Mục tiêu (chủ quán: "Màn khách lúc rảnh: danh sách phát ảnh / video tự cài")
1. Cài đặt màn khách: quán tự thêm / xoá / xếp thứ tự **danh sách phát** gồm ảnh (tải lên) và video (link YouTube hoặc tệp nhỏ — kế hoạch đề xuất cách nhẹ nhất,
   không làm chậm máy chủ Render), mỗi mục số giây hiện (ảnh), bật / tắt từng mục.
2. Lúc rảnh, màn khách xoay vòng: các trang thực đơn hiện có + các mục danh sách phát (kế hoạch đề xuất xen kẽ thế nào).
3. Lúc đang thu tiền: màn khách KHÔNG đổi (MANKHACH-2b làm sau).
4. Không phát tiếng tự động (trừ khi chủ quán bật).

## Phạm vi
- viec/MANKHACH-2a/**
- server/**
- client/src/pages/ManKhach/**
- client/src/pages/CaiDat/**
- client/src/pages/Settings.jsx
- client/src/components/**
- client/src/utils/api.js
- client/dist/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
Vừa (~500 dòng).

## Đổi cấu trúc DB
có thể (chỉ THÊM)

## Thư viện mới
không

## Soát bảo mật
có (tải tệp lên)

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không sửa màn khách lúc thu tiền. Không sửa `ban_mau_pos/`.

## Chat POS bàn 51 duyệt kế hoạch (16.12.2026 19:05) — chủ quán bảo "triển khai nốt tất cả" (17:46)
- Kế hoạch 74947056: ĐỒNG Ý, phương án A, 4 câu theo đề xuất: (1) mỗi ảnh / video là một dòng trong cùng danh sách, chủ quán xếp ↑↓;
  (2) YouTube luôn tắt tiếng, số giây chủ quán đặt 3–120; (3) ảnh hiện trọn trên nền tối; (4) tải / xoá ảnh chỉ chủ quán, quản lý bật / tắt · xếp · đổi giây · đổi link; tối đa 20 mục.
- Làm tới hết, push, KHÔNG gộp. Ghi 1–3 thao tác thử tay cho chủ quán.
