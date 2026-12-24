# KHO-IN-2 — Phiếu kho in lại cho đẹp, gọn: đầu phiếu, bảng cột, ô ký có tên in sẵn; mỗi phiếu một tờ A5; phiếu nhận in đơn giá + thành tiền

<!-- Chat POS bàn 52 soạn 23.12.2026. Chủ quán in thử PN-261222-001 / PS-261223-001 (ảnh 23.12): "in ra form xấu, phí giấy và chưa tối ưu". Demo
     https://claude.ai/artifact/7QXCXDcgGcaZpnXhig8LW2 (bản chép trong kho: `viec/KHO-IN-2/demo_mau.html`, dữ liệu GIẢ — chép HÀNH VI / bố cục, không chép mã).
     Chủ quán 21:05 nguyên văn: "IN: 1B (Hình mẫu đang là A5) · 2A (Xuất có cần không nhỉ?) · 3A".
     Việc giao diện / in (không đổi sổ kho, không đổi tiền) → chạy thẳng tới hết, không dừng chờ duyệt (LUAT §7). Model: **Opus**. -->

## Đã chốt
1. **Khổ (1B):** mỗi liên một tờ **A5** (bố cục như MỘT nửa của mẫu "A4 chia đôi" trong demo). Số liên vẫn theo Cài đặt › In phiếu (`docInPhieuKho`, `KHO_PHIEU_KHO`)
   như hôm nay; khổ A4 vẫn chọn được (A4 thì bố cục giãn theo khổ, KHÔNG để nửa trang trống vô ích — phiếu ngắn: 2 liên chung một tờ A4 có đường cắt).
2. **Bố cục (3A) — mọi loại phiếu kho (DH, PN, PS, PX, KK):**
   - Đầu phiếu: tên quán (lấy từ Cài đặt thông tin quán — không viết cứng) · **TÊN PHIẾU in hoa to** (theo `TEN_LOAI` + PX "PHIẾU XUẤT PHA CHẾ") · Số phiếu · ngày giờ ·
     nhãn liên ("LIÊN 1 · GIAO", "LIÊN 2 · LƯU" khi in 2 liên; 1 liên thì không nhãn) · "IN LẠI · LẦN n" giữ như hôm nay.
   - Khối thông tin 2 cột: Người lập, Duyệt (người · giờ), Loại / sự cố (PS), Lý do / Ghi chú (nếu có).
   - **Bảng có cột**: # · Nguyên liệu · Lô · Hạn dùng · Số lượng (DH/PX có ô ☐ đầu dòng; PX giữ phần A tổng cần lấy, B định lượng từng công thức dạng bảng con, C "Thực ra: ____").
   - **Ô ký** 3 cột, chỗ ký cao, chữ "(ký, ghi rõ họ tên)", vai bên dưới, TÊN người lập / duyệt in sẵn khi đã biết; người chưa biết để trống.
     PN: Người giao · Người nhận · Quản lý / chủ quán. PS / DH / KK: Người lập · Người nhận / dùng · Quản lý / chủ quán. PX: Người lấy hàng · Người pha · Quản lý (như hôm nay).
   - Phiếu dài hơn một tờ tự sang trang, đầu bảng lặp lại, không cắt ngang dòng.
3. **Giá (2A):** CHỈ **phiếu nhận hàng (PN)** in **Đơn giá + Thành tiền + Tổng** (để đối chiếu hoá đơn nhà cung cấp) — số lấy từ máy chủ (`d.don_gia` đang có, hôm nay
   `kho-khong-in`). Các phiếu khác (DH, PS, PX, KK) **không in giá / giá vốn** — chủ quán hỏi "Xuất có cần không?", chat trả lời: KHÔNG (phiếu xuất cho người lấy hàng / pha,
   chỉ cần tên, lô, lượng; giá vốn chỉ ở màn quản lý — LUAT §4 "không trả ra ngoài giá vốn"). Ai được in PN có giá: người đang xem được giá trên màn đó (không mở thêm quyền).
4. Màn xem phiếu trên điện thoại / máy tính bảng KHÔNG đổi (chỉ khối `.kho-in` lúc in). "In thử" ở Cài đặt (IN-THU-1) dùng cùng mẫu.

## Phải làm
- Bài thử `cong_cu/thu_KHOIN2.js` (đỏ trên gốc): khối in có đầu phiếu + tên phiếu đúng loại; bảng có đủ cột; PN có đơn giá / thành tiền / tổng ĐÚNG số máy chủ; PS / PX / DH / KK
  KHÔNG có chữ giá; tên người lập / duyệt in dưới ô ký; 2 liên → 2 nhãn liên; "IN LẠI · LẦN n" còn; đột biến (bỏ cột / in giá ở PS / mất tên ô ký) BẮT.
- Bài cũ khoá bố cục in phiếu kho (KHOIN1, IN-THU-1…) phải đổi → bài sửa thường theo LUAT §6.8 (hành vi chủ quán duyệt đổi).
- `(cd client && npm run build)`; thử tay: in 1 phiếu nhận + 1 phiếu phát sinh trên máy in quầy (A5).

## Phạm vi
- viec/KHO-IN-2/**
- client/src/pages/Kho/XemPhieu.jsx
- client/src/pages/Kho/inPhieuKho.css
- client/src/pages/Kho/chung.js
- client/src/utils/inPhieu.js
- client/dist/**
- server/kho/**  (CHỈ nếu cần trả thêm trường để in — vd tên quán / tên người duyệt; không đổi sổ kho)
- cong_cu/thu_KHOIN2.js
- cong_cu/thu_*.js  (chỉ bài cũ khoá bố cục in phiếu kho — LUAT §6.8)
- kiem_tra_truoc_khi_giao.js  (CHỈ THÊM đăng ký bài mới)

## Ngân sách
~500 dòng (ước).

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
có — giá chỉ in ở phiếu nhận và chỉ cho người đang xem được giá; không lộ giá vốn ở phiếu xuất / phát sinh.

## Cấm
- KHÔNG đổi sổ kho, cách duyệt, cách đếm lần in. KHÔNG dùng `InPhieu.jsx` (Cấm từ KHO-2a).
- Chỉ push `git push -u origin viec/KHO-IN-2`. Không đụng `main`, không merge, không tạo PR.
