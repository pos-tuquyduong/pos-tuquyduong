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
- ban_mau_pos/thu/thu_dd.js   (chat bàn 50 ghép 11.12: ca "hiện hạng + điểm + ví" theo thẻ khách gọn đã duyệt)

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

## Chủ quán trả lời kế hoạch (10.12.2026 16:10, trang duyệt 09.12 qua chat POS bàn 50) — ĐỒNG Ý TẤT CẢ ĐỀ XUẤT
- **Câu 1 — Sửa bản mẫu giao diện:** ĐỒNG Ý đề xuất: Đồng ý thêm vào bản mẫu: thẻ khách gọn, khung giao rút gọn (chọn địa chỉ → ghi chú cho tài xế), tờ in đơn giao.
- **Câu 2 — Bill / tem túi có in mã vị trí không?:** ĐỒNG Ý đề xuất: Không in (tài xế đã có trong app Ahamove).
- **Câu 3 — Dòng gợi ý "dán mã vị trí" ở ô địa chỉ quầy:** ĐỒNG Ý đề xuất: Bỏ dòng gợi ý; nhân viên dán vẫn được.
- **Câu 4 — Khách xoá địa chỉ mặc định:** ĐỒNG Ý đề xuất: Địa chỉ cũ nhất còn lại tự thành mặc định.
- **Câu 5 — App bản cũ gửi địa chỉ một ô:** ĐỒNG Ý đề xuất: Có chữ thì sửa địa chỉ mặc định (chưa có thì tạo "Nhà"); gửi rỗng thì xoá địa chỉ mặc định.
- **Câu 6 — Phường / Xã có bắt buộc không?:** ĐỒNG Ý đề xuất: Máy chủ không bắt buộc (chỉ cần số nhà, đường từ 5 ký tự); App tự nhắc.
- **Câu 7 — Ở quầy có xoá / đổi địa chỉ mặc định không?:** ĐỒNG Ý đề xuất: Không; quầy chỉ thêm, sửa chữ, ghi chú. Khách tự làm trên App.
- **Câu 8 — Mục "▾ Thông tin khách":** ĐỒNG Ý đề xuất: Hiện ngày sinh, email, giới tính; thể trạng thêm khi có dữ liệu thật. Không bịa số.
- **Câu 9 — Chia đợt:** ĐỒNG Ý đề xuất: Làm cả hai đợt trên một nhánh, đợt 1 xong trước.
- **Câu 10 — Dài hơn dự tính (khoảng 610 dòng, dự kiến 400):** ĐỒNG Ý đề xuất: Giữ đủ như mẫu đã duyệt.
- **Câu 11 — Sao lưu bảng khách trước khi nâng cấp:** ĐỒNG Ý đề xuất: Không cần chép.
- **Câu 12 — Dòng địa chỉ trên thẻ khách:** ĐỒNG Ý đề xuất: "🏠 Nhà: <địa chỉ>" (dấu hai chấm).
- Câu 1 đụng bản mẫu: chủ quán ĐỒNG Ý sửa bản mẫu trước (`chay_thu.sh` không giảm phép).
- Hạn gộp: cổng ĐẠT trước 18:00 11.12 (khai trương 12.12); không kịp thì dừng ở phần đã xong và báo, chat quyết gộp hay để sau.
