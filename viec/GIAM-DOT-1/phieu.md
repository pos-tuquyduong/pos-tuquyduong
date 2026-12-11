# GIAM-DOT-1 — Giảm giá theo đợt: bảng điều khiển đợt, % giảm từng món, tích "+ Hạng thẻ", lọc "Ưu đãi nhiều nhất" trên App

<!-- Phiếu chat POS bàn 50, 11.12.2026 12:40. Chủ quán đề nghị 11:57, trả lời demo 12:28 (https://claude.ai/artifact/5h54RfbWYb2SpTpVuJPo5t):
     Q5 món KHÔNG tích "+ Hạng thẻ" → khách có hạng được mức có lợi hơn (giá đợt HOẶC giá hạng, không cộng). Ý chủ quán: "Thường thì các hạng thẻ
        sẽ được áp chồng lên trên khuyến mãi trừ trường hợp khuyến mãi quá cao ví dụ như flash sale hoặc các sản phẩm đã sale 40/50%"
        → ô "+ Hạng thẻ" MẶC ĐỊNH TÍCH khi thêm món vào đợt; % ≥ 40 thì màn nhắc một dòng "giảm cao — cân nhắc bỏ tích + Hạng thẻ" (không tự bỏ).
     Q6 có tích → hạng giảm TIẾP trên giá đã giảm của đợt (35.000 −20 % = 28.000 → Kim Cương −10 % = 25.200).
     Q7 trùng Giờ vàng → lấy giá THẤP hơn, không cộng; mã giảm và voucher vẫn tính tiếp trên giá sau đợt (như với giá hạng hiện nay).
     Q8 chỉ giảm % (1–90).
     Q9 "Ưu đãi nhiều nhất": chỉ món đang giảm (đợt hoặc Giờ vàng đang chạy), xếp % giảm lớn → nhỏ; Ý chủ quán: "hiển thị đúng theo hạng của người
        đăng nhập để họ thấy được ưu đãi họ thật nhận".
     Q10 làm NGAY trước khai trương (T2 14.12; hết gộp tính năng 20:00 T7 12.12).
     Việc TIỀN → "Chờ duyệt kế hoạch": máy viết ke_hoach.md rồi DỪNG; CHAT duyệt (chủ quán đã chốt thiết kế) — chỉ chờ chủ quán ở câu MỚI. Hạn: cổng ĐẠT
     trước 15:00 T7 12.12. Chạy SONG SONG với CO-LY-1 (cỡ ly) — việc này tính trên ĐƠN GIÁ của dòng (đơn giá theo cỡ là việc của CO-LY-1). -->

**CHỜ DUYỆT KẾ HOẠCH** — máy đọc code, viết `ke_hoach.md` (liệt kê MỌI đường tạo đơn / in / kho / App bị đụng, mỗi chỗ một dòng file:dòng), push, DỪNG. Chat duyệt.

## Mục tiêu
Chủ quán tạo "đợt giảm giá" (vd Khai trương 14.12 → 21.12), chọn món và % giảm từng món, tích món nào được cộng thêm hạng thẻ. Quầy và App tự áp
đúng luật trong thời gian đợt; App có bộ lọc "Ưu đãi nhiều nhất" xếp theo ưu đãi THẬT của khách đang đăng nhập.

## Nghiệm thu
- **A · Bảng điều khiển** Cài đặt › Ưu đãi › Đợt giảm giá (theo demo phần 3): danh sách đợt (tên, từ ngày – đến ngày theo giờ VN cả ngày, chạy ở Quầy /
  App / cả hai, Bật/Tắt) + trạng thái tự tính Đang chạy / Sắp chạy / Đã hết + số món. Trong đợt: bảng món — % (số nguyên 1–90), ô "+ Hạng thẻ"
  (mặc định tích; % ≥ 40 → dòng nhắc). Quyền ghi: cùng quyền đang dùng cho Giờ vàng (đọc code, ghi trong kế hoạch). Dữ liệu ở bước nâng cấp mới
  (số TẠM — chat đánh lại lúc gộp; main có tới 078). Một món nằm trong HAI đợt cùng chạy → lấy đợt giảm nhiều hơn; màn cảnh báo khi lưu trùng.
- **B · MỘT hàm quyết giá** (mở rộng đúng chỗ đang quyết giá — `server/utils/uuDai.js` tinhUuDai / `server/utils/giaHang.js`; KHÔNG chép công thức):
  với đơn giá g của dòng (đã theo cỡ nếu có), % đợt d, % hạng h:
  - không đợt → như hôm nay;
  - có đợt, tích "+ Hạng thẻ" → round(round(g·(1−d)) · (1−h));
  - có đợt, không tích → min(round(g·(1−d)), giá hạng như hôm nay);
  - Giờ vàng cùng lúc → lấy giá THẤP hơn giữa (kết quả trên) và giá Giờ vàng, không cộng (Giờ vàng vẫn không cộng hạng như luật cũ);
  - rồi mã giảm / voucher tính tiếp như hiện nay trên giá còn lại. Dòng gói / thẻ / nạp (khong_giam) không giảm đợt.
  Số nguyên đồng; ca có phân số lẻ so SỐ TÍNH TAY (KHUON_LOI bổ sung 11.11). MỌI đường tạo đơn (quầy, tính thử, phiên chuyển khoản, đơn App) gọi
  cùng hàm; máy chủ tự xét đợt theo `getNow` và kênh (quầy / App) — không tin số màn hình gửi.
- **C · Ghi đơn & in:** dòng đơn ghi tiền giảm đợt + tên đợt (chụp lúc bán). Bill / hoá đơn: dòng "Ưu đãi <tên đợt>: −x" (dùng cơ chế chữ in cài đặt
  được nếu đã có — CHU-KHACH-1). Điểm tích theo tiền thật trả (hàm điểm đang có). Huỷ / hoàn trả đúng số đã thu (rà K4 đường huỷ).
- **D · Đối soát (LUAT §5):** màn Đối soát có tổng tiền giảm theo đợt theo ngày / tuần / tháng (tách theo đợt); tổng thu không lệch.
- **E · Quầy:** thẻ món đang giảm có chip "−d%" và giá sau đợt (bản mẫu TRƯỚC — CLAUDE.md §9; chủ quán đồng ý đổi bản mẫu cho việc này 11.12 12:28);
  `bash ban_mau_pos/chay_thu.sh` ĐẠT, số phép không giảm.
- **F · App / web:** `GET /api/kh/menu` mỗi món thêm `dot { ten, pt, cong_hang, den } | null` và giá sau đợt (cả `gia_hang[]` theo từng hạng TÍNH THEO
  LUẬT B — App lấy hạng của khách để hiện đúng giá họ nhận và xếp "Ưu đãi nhiều nhất" theo % giảm THẬT của khách, gồm cả Giờ vàng đang chạy). Đợt
  "chỉ Quầy" không hiện trên App. Hợp đồng `HOP_DONG_API_KH.md` (PHIEN_BAN TẠM, ghi chú có ví dụ số, khối máy đọc, nhật ký) + `thu_HOPDONG_KH.js`.
- **G · Bài thử** (đỏ trên gốc): 3 nhánh luật B × khách thường / có hạng · ca hạng giảm nhiều hơn đợt (không tích → giá hạng) · trùng Giờ vàng hai chiều ·
  mã % và voucher sau đợt · đợt chưa tới / đã hết / tắt / sai kênh → không giảm (biên đúng 00:00 ngày đầu và 23:59:59 ngày cuối) · hai đợt trùng ·
  client gửi giá thấp → bỏ qua · % 0 / 91 / số lẻ → 400 · nhân viên không quyền ghi → 403 · bill có dòng ưu đãi · đối soát cộng đúng. Đột biến VS-/BV-
  từng vế (K3). Ca K5: đơn không có món trong đợt tính y như hôm nay (đối chứng số cũ).
- **H · Thử tay cho chủ quán:** Cài đặt › Ưu đãi › Đợt giảm giá › tạo "Thử" hôm nay → thêm Trà 20 % (tích + Hạng) → Bán hàng thấy chip −20 % → bán cho
  khách Kim Cương → bill có "Ưu đãi Thử".

## KHÔNG làm
- Không cỡ ly (CO-LY-1). Không sửa App KH (chat gửi thư). Không đổi luật mã / voucher / Giờ vàng ngoài điểm Q7.

## Phạm vi
- viec/GIAM-DOT-1/**
- server/nang_cap/**
- server/utils/**
- server/routes/**
- server/database.js
- client/src/**
- client/dist/**
- ban_mau_pos/**
- ban_mau_pos/ban_mau_pos.html
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- cong_cu/gia_lap/**

## Ngân sách
~500 dòng code + ~500 dòng thử. **Phương án đơn giản nhất đã xét:** dùng mã giảm cho cả quán — không hiện giá giảm trên menu, không lọc được, không
chọn món → không đạt yêu cầu chủ quán.

## Đổi cấu trúc DB
có — THÊM bảng đợt + bảng món trong đợt + cột tiền giảm đợt / tên đợt ở dòng đơn. Không xoá, không đổi tên.

## Thư viện mới
không

## Soát bảo mật
có — đụng giá bán và đường tạo đơn. `/soat-bao-mat` trước khi báo xong.

## Model
Opus 5.5 · High

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không sửa phần cỡ ly của CO-LY-1.

## Chat duyệt kế hoạch (11.12.2026 13:20, chat POS bàn 50 — chủ quán đã chốt thiết kế qua demo 12:28)
**DUYỆT** `ke_hoach.md` (phương án A ở mọi phần, ngân sách ~650 dòng chấp nhận). Trả lời câu §0:
- Q1 ĐỒNG Ý đề xuất (dòng có đợt lấy Giờ vàng chỉ khi GV thấp hơn hẳn giá luật B; có dòng lấy GV → đơn dính Flash như luật cũ; hàm thuần `chonGioVang`).
- Q2 **CÓ** — topping vào đợt được, như Giờ vàng (sổ quyết định 26.11: topping vào được Flash). Thêm menu App topping + ca B16 như máy nêu.
- Q3, Q4, Q5 (nút "Đợt giảm giá" ngay sau "Giờ vàng" trong nhóm Khuyến mãi), Q6 (không xoá, chỉ Tắt), Q7 ĐỒNG Ý đề xuất.
- Số bước nâng cấp và `PHIEN_BAN` hợp đồng là TẠM — chat đánh lại lúc gộp (main hiện có tới 078; 079 SO-DIA-CHI-1, 080–082 HUY-LIEN-2 / NHATKY đang gộp).
- CO-LY-1 (cỡ ly) chạy song song: đợt tính trên `unit_price` của dòng (cỡ quyết số này). Đừng sửa chỗ tra giá theo cỡ.
Làm tiếp tới hết, cổng ĐẠT trước 15:00 T7 12.12.
