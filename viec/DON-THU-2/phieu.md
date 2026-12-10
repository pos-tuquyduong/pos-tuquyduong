# DON-THU-2 — Nút "Đánh dấu đơn thử" (chỉ chủ quán + PIN): đơn không tính doanh thu, trả ví / điểm / gói / kho như huỷ, giữ dấu vết

<!-- Phiếu do chat POS bàn 49 soạn 08.12.2026 14:30 (main f17fa62e). Việc TIỀN → **CHỜ DUYỆT KẾ HOẠCH**.
     Chủ quán 08.12 11:03 "thêm nút đánh dấu đơn thử để xử lý kiểu đơn thử"; 11:08 "2b" = làm sau khai trương theo luật chat nêu. Dọn đơn thử TRƯỚC khai trương dùng màn có sẵn
     Quản lý › Dọn dữ liệu thử (KH-SDT-1, server/utils/donThu.js) — việc này là cho đơn thử lỡ bán SAU khai trương.
     Đọc trước: server/routes/orders.js PUT /:id/cancel (~1796–1960, hoàn ví / kho / điểm / gói, cổng status + changes), server/utils/doiSoat.js, server/utils/donThu.js,
     server/utils/pinChuQuan.js, server/routes/reports.js; giaoHang.js (phí Ahamove). HUY-LIEN-2 (đang chờ duyệt) sửa cùng vùng huỷ đơn → kế hoạch ghi rõ chỗ đè và thứ tự gộp. -->

**CHỜ DUYỆT KẾ HOẠCH** — máy đọc code, viết `ke_hoach.md`, push, DỪNG.

## Nghiệm thu — LUẬT CHỦ QUÁN ĐÃ DUYỆT 08.12 (không đổi)
- Nút "Đánh dấu đơn thử" trong chi tiết đơn; **chỉ chủ quán**, nhập **PIN chủ quán** (hàm chung `kiemPinChuQuan`, mã lỗi chung).
- Đơn đánh dấu **không tính** doanh thu, báo cáo, Đối soát (ngày / tuần / tháng), điểm khách. Ví, điểm, voucher, gói đã dùng **trả lại như huỷ**; hàng **trả về kho** — dùng LẠI đúng hàm của đường huỷ, không chép công thức.
- **Không xoá đơn**: đơn vẫn thấy trong danh sách với nhãn "Đơn thử" + ai đánh dấu, lúc nào (sổ chỉ thêm dòng).
- **Phí Ahamove đã trả thật VẪN GIỮ** trong sổ phí giao, hiện dòng riêng "Phí giao đơn thử" ở Đối soát (tiền thật đã chi).
- **Không cho đánh dấu** đơn có tiền khách thật vào tài khoản ngân hàng qua cổng thanh toán (payOS / SePay… — đơn đó phải dùng Huỷ). Tiền mặt / chuyển khoản tay: kế hoạch nêu cách xử lý két (đề xuất + hỏi).
- Đơn App: App KH có cần ẩn / ghi "Đơn thử" ở lịch sử đơn khách không → kế hoạch đề xuất (nếu đổi `/api/kh` → hợp đồng số kế tiếp + thư App KH).
- Chống bấm hai lần (điều kiện trong câu ghi + changes / khuôn CHONG-TRUNG-1 nếu đã gộp); đột biến VS- + BV- từng vế; ca K5: huỷ thường, đơn không phải thử, đơn đã huỷ → không vào nhánh này. `/soat-bao-mat`.

## Phạm vi
- viec/DON-THU-2/**
- server/**
- client/src/pages/Orders.jsx
- client/src/pages/Orders/**
- client/src/components/**
- client/src/utils/api.js
- client/dist/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- cong_cu/gia_lap/**
- kiem_tra_truoc_khi_giao.js

## Ngân sách
Kế hoạch tự ước lượng.

## Đổi cấu trúc DB
có thể (chỉ THÊM — số bước kế tiếp lúc gộp)

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không đổi màn Dọn dữ liệu thử (KH-SDT-1).

## Chủ quán trả lời kế hoạch (10.12.2026 16:10, trang duyệt 09.12 qua chat POS bàn 50) — ĐỒNG Ý TẤT CẢ ĐỀ XUẤT
- **Câu 1 — Tiền mặt / chuyển khoản tay của đơn thử:** ĐỒNG Ý đề xuất: Coi như chưa từng bán: bỏ khỏi két và sổ chuyển khoản của ngày tạo đơn, không đưa tiền vào ví khách. Nếu khách thật đã trả tiền thật thì dùng Huỷ đơn.
- **Câu 2 — Trên App khách thấy gì?:** ĐỒNG Ý đề xuất: "Đã huỷ" như đơn huỷ thường (không sửa App).
- **Câu 3 — Thứ tự làm với việc HUY-LIEN-2:** ĐỒNG Ý đề xuất: Đợi HUY-LIEN-2 gộp xong rồi làm.
- **Câu 4 — Đơn thử là đơn đầu của khách được giới thiệu:** ĐỒNG Ý đề xuất: Giữ như huỷ thường, không xử lý ở việc này (rất hiếm).
- Câu 3: chờ HUY-LIEN-2 gộp vào main rồi mới làm (ghép main trước khi sửa chỗ huỷ đơn).
- Hạn gộp: cổng ĐẠT trước 18:00 11.12 (khai trương 12.12); không kịp thì dừng ở phần đã xong và báo, chat quyết gộp hay để sau.
