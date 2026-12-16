# KHO-2c — Sửa phiếu nhận hàng khi lô đã bị dùng bớt

<!-- Chat POS bàn 51 soạn 16.12.2026 17:55. Việc KHO (số lượng / giá vốn) → **CHỜ DUYỆT KẾ HOẠCH**. Model: **Opus**.
     Luật = QUYET_DINH_CHU_QUAN.md mục Kho, dòng 31.10 "Sửa phiếu nhận khi lô đã bị dùng bớt" — không hỏi lại.
     Đọc trước: server/kho/duong.js (/phieu/:id/sua), server/kho/duLieu.js (chặn LO_DA_BI_TRU), server/kho/tinh.js, màn phiếu nhận ở client/src/pages/Kho/. -->

**CHỜ DUYỆT KẾ HOẠCH** — máy viết `ke_hoach.md`, push, DỪNG.

## Nghiệm thu — luật chủ quán 31.10
1. Phiếu nhận mà lô đã bị dùng bớt: **VẪN cho sửa** số lượng, giá, hạn dùng, ghi chú.
2. Sửa xong số liệu phải KHỚP thực tế: **còn lại = số mới − phần đã dùng**; không cho số mới nhỏ hơn phần đã dùng (báo "đã dùng X").
3. Lô đã dùng thì **KHÔNG huỷ** được phiếu nhận.
4. Áp cho cả **nguyên liệu và thành phẩm**.
5. Chủ quán sửa phiếu đã duyệt → phiếu mới tự duyệt (luật 31.10 KHO-2b). Giá nhập: không tự đổi giá nhập ở màn Nguyên liệu (luật 31.10).
6. Giá vốn các lần xuất đã ghi: kế hoạch nêu rõ giữ nguyên hay tính lại — đề xuất giữ nguyên lịch sử (chỉ thêm), chủ quán duyệt.

## Ca thử
Số mới = đã dùng (ranh giới) · nhỏ hơn 1 đơn vị → chặn · lớn hơn · huỷ phiếu lô đã dùng → chặn · thành phẩm · đua sửa + xuất cùng lúc. Đột biến mỗi vế.

## Phạm vi
- viec/KHO-2c/**
- server/kho/**
- server/nang_cap/**
- client/src/pages/Kho/**
- client/dist/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
Nhỏ–vừa (~500 dòng).

## Đổi cấu trúc DB
có thể (chỉ THÊM)

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không sửa sổ kho cũ (chỉ thêm dòng).

## Chat POS bàn 51 duyệt kế hoạch (16.12.2026 19:05) — theo luật chủ quán, chủ quán bảo "triển khai nốt tất cả" (17:46)
- Kế hoạch 801537b9: ĐỒNG Ý toàn bộ, theo đề xuất của máy:
  Q1 một luật chung "lô đã dùng thì không huỷ" cho mọi phiếu có lô · Q2 giữ KHO-THE-1 1A (sổ quyết định 01.12 thắng phiếu) · Q3 giá vốn lịch sử giữ nguyên · Q4 chấp nhận, ghi Phát hiện.
- Làm tới hết (bài thử đỏ → vá → đột biến → soát → báo cáo 7 mục), push, KHÔNG gộp.
