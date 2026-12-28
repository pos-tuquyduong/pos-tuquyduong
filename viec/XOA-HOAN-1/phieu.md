# XOA-HOAN-1 — đơn đã hoàn tiền: chỉ huỷ, không xoá hẳn

<!-- Chat POS bàn 54, 28.12.2026. Chủ quán đồng ý câu T10 (28.12 11:56). Dựng trên DONVI-1c (PR #290) → gộp SAU việc đó. -->

## Hành vi
Xoá hẳn một đơn đã hoàn tiền là xoá khoản thu mà dòng tiền ra (hoặc tiền đã vào ví khách) còn nguyên → két, đối soát, sổ thuế lệch oan.
- `DELETE /orders/:id`: đơn đã có khoản hoàn (sổ `pos_hoan_tien`, sổ `pos_hoan_tien_mat`, hoặc dòng ví 'refund' > 0 của đơn) → 409 `DON_DA_HOAN_TIEN`, KHÔNG đổi gì. Kiểm trong giao dịch ghi.
- T12 (chủ quán đồng ý 28.12 17:05): đơn MUA GÓI mà khách đã lấy một phần (`pos_customer_packages.delivered_qty > 0`) → 409 `DON_GOI_DA_LAY`, KHÔNG đổi gì; dùng Huỷ thì khách vẫn được trả đúng phần chưa lấy. Chưa lấy lượt nào thì xoá như cũ.
- Hộp Xoá hẳn hiện lời đó ngay trong hộp; còn huỷ được thì có nút "Mở Huỷ đơn" (khung DON-HOP-1 đang có).
- Phải KHÔNG đổi: đơn chưa hoàn đồng nào xoá như cũ; đơn huỷ không có khoản hoàn (bill chưa thu) xoá như cũ; đơn đánh dấu THỬ (không tính vào két) xoá như cũ; người không phải chủ quán vẫn 403.

## Nghiệm thu
Bài thử đỏ trên gốc → xanh; đột biến từng vế có đối chứng; mọi bài cũ có gọi xoá đơn chạy lại, không sửa bài nào nếu không nêu lý do.

## Phạm vi
- viec/XOA-HOAN-1/**
- server/routes/orders.js
- server/hoan/duLieu.js
- client/src/pages/Orders.jsx
- client/dist/**
- cong_cu/**
- cong_cu/gia_lap/kich_ban.js
- cong_cu/thu_P26b.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~25 dòng mã + ~150 dòng thử. **Phương án đơn giản nhất đã xét:** một câu đọc + một lời chặn; không thêm bảng, không thêm màn.

## Đổi cấu trúc DB
không

## Thư viện mới
không
