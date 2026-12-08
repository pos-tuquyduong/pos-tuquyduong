# SO-DIA-CHI-1 — Sổ địa chỉ giao hàng của khách (≤ 5 địa chỉ có tên, ghi chú cho shipper) + thẻ khách gọn có ▾ mở rộng + đồng nhất chữ App ↔ POS

<!-- Phiếu do chat POS bàn 49 soạn 08.12.2026 14:30 (main f17fa62e; QUAN-TT-1 v45 đang gộp → sổ địa chỉ là hợp đồng v46).
     Việc có DỮ LIỆU KHÁCH → **CHỜ DUYỆT KẾ HOẠCH**. Tư liệu đầy đủ (thư App KH + POS, quyết định chủ quán, bản mẫu đã duyệt): `viec/SO-DIA-CHI-1/tu_lieu.md` (cùng commit). -->

**CHỜ DUYỆT KẾ HOẠCH** — máy đọc code, viết `ke_hoach.md` (luồng, cấu trúc dữ liệu, bước nâng cấp, hợp đồng v46, bảng ca, đột biến, câu hỏi), push, DỪNG.

## Nghiệm thu (chi tiết + chữ chính xác: tu_lieu.md)
- **Đợt 1 — chữ (không đụng dữ liệu, làm TRƯỚC, có thể gộp riêng):** mọi màn quầy về giao hàng (tạo đơn giao ở Bán hàng, Đơn App, thẻ khách, bill, tin gửi Ahamove)
  dùng đúng bảng "Từ dùng chung" (tu_lieu mục 3) + thứ tự ô Vị trí → Số nhà, đường → (Phường / Xã chỉ khi không vị trí) → Ghi chú cho shipper; KHÔNG hiện Plus Code
  cho nhân viên ở bất cứ màn nào (mã vẫn lưu, vẫn gửi Ahamove ở đầu địa chỉ — GIAO-MA-DAU-1). Màn Bán hàng thuộc bản mẫu → SỬA BẢN MẪU TRƯỚC (`bash ban_mau_pos/chay_thu.sh`, số phép không giảm).
- **Đợt 2 — sổ địa chỉ:** mỗi khách ≤ 5 địa chỉ (tên Nhà / Cơ quan / Khác / tự gõ ≤ 30; vị trí khoá; chữ; Phường / Xã; ghi chú cho shipper ≤ 200; một mặc định).
  Có vị trí → chữ KHÔNG bắt buộc; không vị trí → chữ BẮT BUỘC — MỘT hàm kiểm ở máy chủ cho App và quầy. KHÔNG tự điền chữ từ vị trí, KHÔNG gọi dịch vụ bản đồ ngoài.
  Nâng cấp: chuỗi `dia_chi` cũ của khách → địa chỉ đầu "Nhà", mặc định (một lần, bước nâng cấp chỉ THÊM, sao lưu bảng trước). Giữ `khach.dia_chi` = địa chỉ mặc định (App cũ / bill / quầy chạy nguyên).
  Cửa App (hợp đồng v46, tên chốt trong kế hoạch, gốc là đề xuất App mục 2): `GET /toi` thêm `dia_chi_ds[]`; thêm / sửa / xoá / đặt mặc định theo token (khách A sửa của B → 403/404; quá 5 → mã riêng);
  cửa nhận ghi chú App đang giữ tạm (`kh_ghi_chu_giao`) gửi lên một lần. Đơn giao ghi kèm địa chỉ đã chọn → bill in "Giao về: <tên địa chỉ>" + ghi chú; chọn địa chỉ thì ghi chú địa chỉ tự điền vào
  `giao.ghi_chu` của đơn (sửa được cho riêng đơn). Ghi chú theo đơn đã có (`pos_giao_chuyen.ghi_chu`) giữ nguyên.
  Quầy: xem + chọn địa chỉ khi tạo đơn giao; thêm / sửa CHỮ + ghi chú; KHÔNG lấy / sửa vị trí. Không tạo khách ở quầy (luật bản mẫu 6).
- **Thẻ khách gọn (một thành phần dùng chung** ở Bán hàng, Đơn App, Khách hàng — bản mẫu đã duyệt, tu_lieu mục 4): luôn hiện tên · xưng hô · hạng · SĐT che · ví · điểm · địa chỉ mặc định MỘT dòng
  ("<tên>: <chữ>" hoặc "<tên>: Đã xác định được vị trí giao hàng"); "▾ Địa chỉ (n)" · "▾ Thông tin khách" · "▾ Lịch sử đơn" đóng sẵn.
- Bảo mật / dữ liệu khách: khách chỉ thấy / sửa của mình (token), có giới hạn lượt; xoá tài khoản (XOA-TK-1) xoá / ẩn danh cả sổ địa chỉ; sao lưu mang bảng mới; không lộ địa chỉ khách khác.
- Bài thử ĐỎ trên gốc + đột biến từng vế (giới hạn 5 — ca 5 và 6; có vị trí không chữ → qua, không vị trí không chữ → chặn, cả App lẫn quầy; khách A sửa B; mặc định duy nhất; nâng cấp chạy 2 lần;
  xoá tài khoản; bill in đúng; Plus Code không lộ ra màn quầy). `/soat-bao-mat`. Thư App KH v46 do chat gửi.

<!-- Phạm vi: kế hoạch được đề xuất thêm / bớt, chat duyệt cùng chủ quán. -->
## Phạm vi
- viec/SO-DIA-CHI-1/**
- server/**
- client/src/**
- client/dist/**
- ban_mau_pos/ban_mau_pos.html
- ban_mau_pos/DAC_TA.md
- ban_mau_pos/thu/*.js
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- cong_cu/gia_lap/**
- kiem_tra_truoc_khi_giao.js

## Ngân sách
Kế hoạch tự ước lượng (dự kiến ~400 dòng code + ~600 dòng thử; được chia 2 đợt / 2 PR).

## Đổi cấu trúc DB
có (chỉ THÊM — số bước kế tiếp còn trống lúc gộp)

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. KHÔNG gọi dịch vụ bản đồ ngoài.
