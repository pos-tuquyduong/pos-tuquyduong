# HUY-LIEN-2 (đợt B) — Hộp Huỷ đơn biết trước cách huỷ đơn giao + chủ quán "Huỷ — đã hoàn tiền ngoài máy"

<!-- Phiếu do chat POS bàn 49 soạn 08.12.2026 11:15 (main f17fa62e). Việc TIỀN (huỷ / hoàn tiền / két / đối soát) → **CHỜ DUYỆT KẾ HOẠCH**.
     Chủ quán 08.12 10:06 (ảnh: hộp Huỷ đơn ORD-20261129-HD0001 điền lý do xong mới báo "Tài xế đã lấy hàng — không huỷ trên máy, dùng 'Báo sự cố'"): "nên để thao tác
     thành 1 dòng liên tục cho dễ. Đề xuất phương án đơn giản, thông minh, toàn diện và bền vững". Chat đề xuất bảng B; chủ quán 11:08 "3 ok" (B + nút Huỷ đã hoàn ngoài máy).
     Đợt A (gõ lý do → tự chọn Khác) là HUY-LIEN-1, đang chạy trên HopHuyDon.jsx → việc này GỘP SAU HUY-LIEN-1 (chat ghép main).
     CHAT ĐÃ ĐỌC (main f17fa62e):
     - server/utils/giaoHang.js:426–447 `kiemHuyDonGiao(tx, order, user, body)` — chặn theo trạng thái pos_giao_chuyen: dang_goi/tim_xe/doi_tai_xe → HUY_CHUYEN_TRUOC;
       dang_giao/xong/giao_loi/da_dong → DANG_GIAO_KHONG_HUY ("dùng 'Báo sự cố'"); khách không SĐT + tiền mặt / CK > 0 → GIAO_KHONG_TAI_KHOAN ("báo chủ quán") — KHÔNG ngoại lệ vai trò:
       chủ quán cũng kẹt, không có đường nào xử lý; dang_pha/chuyen_huy cần do_da_pha → CHON_DO_DA_PHA. Gọi ở server/routes/orders.js:1827 (PUT huỷ).
     - giaoHang.js ~636 `huyChuyenGiao(orderId, lyDo, user)` (huỷ chuyến Ahamove, phí huỷ quán chịu, chuyen_huy); câu chữ "dùng 'Báo sự cố'" cũng ở ~640.
     - Trên POS KHÔNG có nút tên "Báo sự cố" — nút thật là "Xử lý sự cố" (client/src/pages/Orders.jsx ~718–727, openDamageModal; hộp ~860).
     - Danh sách đơn: server/utils/donQuay.js:30–42 dựng `o.giao` (buoc, dong, moc…) — chưa có trạng thái thô / cách huỷ.
     - Hộp: client/src/components/HopHuyDon.jsx (đơn giao đang pha → chỉ báo lỗi dẫn sang màn Giao hàng, dòng 40–41).
     - Tiền mặt ra két khi huỷ: bảng pos_hoan_tien_mat (bước 025) — doiSoat.js:141–161 trừ vào két; donThu.js:41/92 biết bảng này. -->

**CHỜ DUYỆT KẾ HOẠCH** (việc tiền). Máy đọc code, viết `ke_hoach.md` (luồng, bảng ca, đột biến, câu hỏi nếu có), push, DỪNG. Chat chuyển chủ quán duyệt.

## Nghiệm thu
- B1 **Một hàm** `cachHuyDon(order, chuyen, user)` (server/utils/, dùng lại đúng điều kiện của `kiemHuyDonGiao` — kiemHuyDonGiao gọi CHÍNH hàm này, không chép điều kiện) trả:
  `huy` · `huy_chuyen_truoc` · `chon_do_da_pha` · `xu_ly_su_co` (tài xế đã lấy hàng / đã giao / giao lỗi / đã đóng) · `hoan_ngoai_may` (giao, không tài khoản, đã trả tiền mặt / CK) — kèm cờ
  quyền (`duoc` theo vai trò). Danh sách + chi tiết đơn trả kèm `giao.cach_huy`. Máy chủ VẪN kiểm lại lúc huỷ (màn chỉ hiển thị).
- B2 Hộp Huỷ đơn mở ra đúng nhánh, lý do ghi MỘT lần dùng cho cả chuỗi:
  - `huy`: như hôm nay.
  - `huy_chuyen_truoc`: một nút **"Huỷ chuyến Ahamove + huỷ đơn"** — gọi huỷ chuyến (phí huỷ quán chịu như nay, dòng chữ nói rõ) rồi huỷ đơn. Bước 1 xong mà bước 2 lỗi → hộp ở lại, báo
    "Chuyến đã huỷ — bấm Huỷ đơn", không gọi lại huỷ chuyến.
  - `chon_do_da_pha`: hai nút trong hộp "Dùng đồ đã pha cho đơn khác" / "Bỏ đi" (đúng `do_da_pha` máy chủ nhận), không dẫn sang màn Giao hàng.
  - `xu_ly_su_co`: KHÔNG có nút Huỷ; lời "Tài xế đã lấy hàng — đơn không huỷ được. Món có vấn đề → **Xử lý sự cố →**" mở hộp Xử lý sự cố của CHÍNH đơn đó, ghi chú điền sẵn lý do đã gõ.
  - `hoan_ngoai_may`: nhân viên / quản lý → "Đơn giao khách chưa có tài khoản — báo chủ quán". **Chủ quán** → nút **"Huỷ — đã hoàn tiền ngoài máy"**: chọn đã hoàn bằng Tiền mặt (từ két)
    hay Chuyển khoản (từ tài khoản quán), nhập PIN chủ quán, số tiền = máy chủ tự tính (toàn bộ khách đã trả — không nhập số), → huỷ đơn, trả hàng về kho, ghi khoản hoàn vào sổ
    (tiền mặt: pos_hoan_tien_mat như HUY-1 → két trừ đúng; chuyển khoản: sổ riêng hoặc cột phân biệt — máy đề xuất cách ít đổi cấu trúc nhất) và hiện ở phần Đối soát (server/utils/doiSoat.js, màn Reports.jsx) ngày / tuần / tháng.
    Một giao dịch, chống bấm hai lần (dùng khuôn CHONG-TRUNG-1 nếu đã gộp, không thì điều kiện trong câu ghi + changes).
  - Đơn vừa đổi bước giữa lúc mở hộp và bấm → máy chủ trả mã chặn → hộp tự chuyển sang nhánh đúng, GIỮ chữ đã gõ.
- B3 Sửa chữ "Báo sự cố" → **"Xử lý sự cố"** ở mọi chỗ (giaoHang.js ×2, màn Giao hàng, chỗ khác grep thấy) — K4.
- B4 Bài thử ĐỎ trên gốc: mỗi trạng thái chuyến → đúng `cach_huy`; kiemHuyDonGiao và cachHuyDon không lệch (đột biến đổi một điều kiện trong hàm → cả hai đỏ); chuỗi huỷ chuyến + huỷ đơn
  (bước 2 lỗi không gọi lại bước 1); `xu_ly_su_co` không gửi huỷ; hoàn ngoài máy: chỉ chủ quán + PIN đúng (sai PIN / quản lý → 403), số hoàn = máy chủ tính, két / đối soát đúng
  số tính tay, bấm hai lần → một khoản, đơn có tài khoản / đơn không giao / đơn 0đ → không vào nhánh này (K5); đơn huỷ thường như cũ (K5). Đột biến VS- + BV- từng vế.
  `npm test`, build dist, `--day-du`, `/ra-soat`, `/soat-bao-mat`, `cong.js chay` ĐẠT.
- B5 Thử tay (chủ quán): mở Huỷ đơn HD0001 → hộp nói ngay "Tài xế đã lấy hàng" + nút Xử lý sự cố (không phải điền xong mới báo).

## KHÔNG làm
- Không đổi luật hoàn tiền của đơn có tài khoản (vào ví), luật khách lẻ tại quầy, danh sách lý do, đợt A (HUY-LIEN-1), nút "Đánh dấu đơn thử" (DON-THU-2, sau khai trương).

## Phạm vi
- viec/HUY-LIEN-2/**
- server/utils/**
- server/routes/orders.js
- server/routes/giao-hang.js
- server/routes/reports.js
- server/nang_cap/07*_*.js
- server/nang_cap/chay.js
- client/src/components/HopHuyDon.jsx
- client/src/pages/Orders.jsx
- client/src/pages/Orders/**
- client/src/pages/GiaoHang/**
- client/src/pages/Reports.jsx
- client/src/pages/Reports/**
- client/src/utils/api.js
- client/dist/**
- cong_cu/thu_*.js
- cong_cu/gia_lap/**
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~250 dòng code + ~400 dòng thử.

## Đổi cấu trúc DB
có thể (chỉ THÊM — số bước kế tiếp còn trống lúc gộp; ghi lý do).

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không tự gửi lại lệnh ghi tiền (K7).
