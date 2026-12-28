# THUE-MAU-1 — Thuế: số gõ vào eTax, sổ doanh thu S1a-HKD, chọn loại hình kinh doanh

<!-- Chat POS bàn 54 soạn 28.12.2026. Chủ quán duyệt 28.12 08:38: S1 Được (thêm phần chọn loại hình), S2 A, S3 đồng ý cả bốn, S4 hai hộ khác chủ. 28.12 12:21: S5 "Đúng ý". Dựng trên DONVI-1c
     (PR #290) → gộp SAU việc đó. Bản bấm thử: trang "Sổ doanh thu và số eTax". -->

## Hành vi
Báo cáo › Thuế, theo hộ ĐANG bán (kính lọc của DONVI-1c). Hai hộ khác chủ: mỗi hộ một mốc, một sổ, một tờ khai; không cộng, không bù trừ.
1. **Gõ vào eTax:** từng số theo (tại chỗ / trên sàn) × nhóm nghề, nút Chép, đánh dấu đã gõ (số đổi thì dấu tự mất), gõ tổng eTax để máy so khớp / lệch, "Đánh dấu đã nộp" chỉ mở khi năm đã hết, đủ dấu, tổng
   khớp. Nộp rồi thì máy giữ đúng các số đã khai. Tờ khai không in (nộp online).
2. **Sổ doanh thu:** 12 tháng, tìm theo ngày / tháng, xem từng ngày, tờ S1a-HKD một trang A4: In, Lưu PDF, Excel. Máy chốt sổ tháng trước lúc đầu tháng mới (máy chủ ngủ thì chốt bù khi thức); chốt rồi số không
   đổi, có mã đối chiếu. Mỗi tháng gửi PDF vào Google Drive (S2 = A): cửa `/api/pos/thue/tu-dong` đọc bằng khoá sao lưu đang có; mã Google do chat App KH giữ, nhờ bằng thư.
3. **Loại hình (S5 "Đúng ý"):** mặc định MỌI món, kể cả món thêm sau, là đồ uống, món làm tại quán; thêm loại hình mới được, mỗi hộ cài riêng; nhóm món / món khác loại; mốc và tỷ lệ theo năm áp dụng. Chủ quán + PIN, vào Nhật ký Cài đặt. Đổi loại hình chỉ chia lại kỳ CHƯA nộp, tổng và sổ không đổi.

## Phép tính (một chỗ: `server/thue/`)
- Doanh thu tính thuế một ngày = doanh thu thuần của Báo cáo (`doanhThuKy`) − tiền bán gói trong ngày + giá trị lượt gói đã giao + phần gói hết quyền khi kết thúc không hoàn (phép chia `chiaGoi` của cửa Chi Mai — dùng lại).
- Đơn mua gói đã huỷ mà khách lấy một phần: quán giữ tiền phần đã lấy → vẫn tính phần đó ở ngày lấy ("khách lấy tới đâu tính tới đó"). Báo cáo Doanh thu không có số này; đây là chỗ DUY NHẤT hai số lệch ngoài gói.
- Trả bằng tiền thưởng nạp, quà tặng vẫn là doanh thu. Nạp ví, gift card: tiền nhận trước, chưa tính. App / web = tại chỗ; chỉ đơn có dòng ở `pos_don_kenh` là trên sàn.
- Chia theo món bằng số khách trả của từng dòng (`chiaDaTra`); phí giao, thẻ hạng, đồng lẻ → loại hình chính. Khoản hoàn trừ vào đúng các món của đơn đó, ở ngày hoàn. Σ các phần = doanh thu tính thuế, từng đồng.
- Sổ đã chốt không đổi: đơn cũ bị huỷ / xoá / sửa sau khi chốt → phần chênh vào dòng "Điều chỉnh tháng …" của tháng đang mở. Σ các sổ = Σ doanh thu hiện hành, từng đồng.

- Tab Thuế cũ của DONVI-1c (`server/ho/thue.js`, `/reports/thue`, `BaoCaoThue.jsx`) BỎ: một con số doanh thu tính thuế, một chỗ tính.

## Nghiệm thu
- Bài thử đỏ trên gốc → xanh; đột biến từng vế có đối chứng; so với phép viết riêng trên nhiều đơn ngẫu nhiên; ca số tính tay (K3).
- Phải KHÔNG đổi: cửa Chi Mai `/goi`, `/doanh-thu` từng byte; báo cáo ngày / doanh thu; đường tạo, huỷ, thu đơn; quán một hộ.
- Tờ A4 một trang kể cả tháng 31 ngày; PDF mở được chữ tiếng Việt; Excel mở lại đúng tổng. Ảnh 390 + 1024.

## Phạm vi
- viec/THUE-MAU-1/**
- server/thue/**
- server/ho/thue.js
- server/ho/loc.js
- server/chimai/duLieu.js
- server/chimai/tinh.js
- server/routes/reports.js
- server/utils/doanhThuNgay.js
- client/src/pages/Reports.jsx
- server/routes/backup.js
- server/utils/nhatKyCaiDat.js
- server/utils/khoaSaoLuuPos.js
- server/nang_cap/134_so_thue.js
- server/index.js
- client/src/components/BaoCaoThue.jsx
- client/src/pages/Thue/**
- client/src/index.css
- client/src/utils/api.js
- client/dist/**
- cong_cu/**
- kiem_tra_truoc_khi_giao.js
- package.json
- package-lock.json

## Ngân sách
~600 dòng mã + ~600 dòng thử.
**Phương án đơn giản nhất đã xét:** không viết công thức tiền mới — doanh thu lấy từ `doanhThuKy`, gói từ `chiaGoi`, chia dòng từ `chiaDaTra`; phần mới chỉ là gom theo loại hình và chốt sổ.

## Đổi cấu trúc DB
Bước 134, chỉ thêm: `pos_thue_nghe` (loại hình theo hộ / nhóm / món), `pos_thue_luat` (mốc, danh sách loại hình + tỷ lệ theo năm áp dụng; rỗng = luật ban đầu trong mã), `pos_thue_so` (sổ đã chốt), `pos_thue_so_dc` (điều chỉnh kèm sổ), `pos_thue_nop` (số đã khai).

## Thư viện mới
`pdfkit` (dựng PDF phía máy chủ; tự viết PDF có chữ tiếng Việt dài hơn nhiều).
