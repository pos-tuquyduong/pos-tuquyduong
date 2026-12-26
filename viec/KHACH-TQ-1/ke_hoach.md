# KHACH-TQ-1 — kế hoạch

Phiếu ghi CHẠY THẲNG: kế hoạch này không chờ duyệt. Dữ kiện dưới đây đọc từ code ở commit `26175ca`.

## 1. Chọn phương án

| Phần | A (chọn) | B | Vì sao chọn A |
|---|---|---|---|
| Danh sách, tổng quan | Mục mới `server/khach/` (`duong.js` · `tinh.js` · `duLieu.js`), mount `/api/pos/khach`; máy chủ lọc, đếm, chia trang. ~300 dòng | Giữ `GET /v2/customers` trả hết khách, màn tự lọc (`locKhach.js`) | B tải hết khách mỗi lần mở tab, trái mục A4, và số trên ô tính ở màn khác với nhóm gửi tin |
| Nhóm khách | Thêm nhóm vào `server/thong_bao/nhomKhach.js`; ô đếm, danh sách mở ra và danh sách gửi gọi CÙNG `dieuKienNhom` | Viết điều kiện riêng trong `server/khach/` | B có hai nơi định nghĩa một nhóm (K4) |
| Gửi tin | Dùng lại cửa `POST /thong-bao/tin`; tin mang tên mở đầu bằng dấu chỗ `Tên từng khách ơi,`, một hàm thay bằng tên lúc gửi (`server/thong_bao/loiGoi.js`). Thêm một cửa đọc `GET /thong-bao/tin-ten` cho ngăn soạn. ~120 dòng | Cửa gửi thứ hai trong `/khach` | B là hai đường gửi song song (LUAT §9.2) |
| Bỏ tiền | Một hàm `boTien` (`server/khach/tien.js`), gọi ở mọi cửa danh sách | Bỏ cột ở từng câu SQL | B dễ sót khi thêm cửa |
| Đọc một khách | `docKhach({ sdt: [...] })` đọc đúng khách cần (kèm mẹ) | Giữ đọc toàn bộ rồi `find` | Bán hàng nay đọc một khách khi chọn, B sẽ chậm dần theo số khách |
| Màn | `Customers.jsx` giữ trạng thái, chi tiết một khách, hộp Thêm khách; phần mới ở `pages/Khach/` (`DanhSach.jsx`, `TongQuan.jsx`, `SoanTin.jsx`, `tinh.js`, `khach.css`) | Dời hết sang `pages/Khach/` | Hơn 40 phép kiểm cũ canh `Customers.jsx`; dời hết là sửa hơn 20 bài thử mà không thêm lợi |

Ước lượng: máy chủ ~450 dòng, màn ~650 dòng, bài thử ~600 dòng.

## 2. Quy tắc từng phần

**Định nghĩa số** (ở đầu `server/khach/tinh.js`, một chỗ):
- Ghé = có đơn không huỷ. Đơn thử luôn là đơn `cancelled` có `huy_ly_do_ma='don_thu'` (`server/utils/danhDauThu.js`) nên đã nằm ngoài. Mỗi khách một ngày đếm một lần.
- Tuần bắt đầu thứ Hai. Khách của tuần = số khách khác nhau có ghé. Khách mới của tuần = lần ghé đầu tiên trong đời nằm trong tuần đó.
- So sánh: tuần này tới bây giờ, với tuần trước tới CÙNG LÚC. So với cả tuần trước thì sáng thứ Hai nào cũng báo giảm.
- Khách mới có quay lại: khách có lần ghé đầu cách đây 30–90 ngày; quay lại = ghé thêm ở một ngày khác trong 30 ngày sau lần đầu. Dưới 10 khách → "chưa đủ số".
- Đơn có số điện thoại: đơn không huỷ trong 6 tuần đang vẽ. Dưới 10 đơn → "chưa đủ số".
- Tuần trước không có đủ dữ liệu (đơn đầu tiên của quán sau đầu tuần trước) → "chưa đủ số để so".

**Nhóm mới** trong `nhomKhach.js`: `sinh_nhat_nay`, `sinh_nhat_7` (hôm nay + 7 ngày, chỉ để xem), `the_sap_het`, `khach_ruot` (≥ 4 ngày ghé trong 60 ngày), `co_tien_vi` (cần `view_reports`), `khach:<id>` (một khách).
Màn Thông báo thấy thêm `sinh_nhat_nay`, `the_sap_het`, `khach_ruot` trong ô "Gửi cho". `sinh_nhat_7`, `co_tien_vi`, `khach` không hiện ở đó; tin đã gửi cho hai nhóm cuối hiện bằng tên đọc được.

**Tin mang tên:**
- Lời gọi: `<Xưng hô> <tên> ơi,`; không xưng hô → `<tên> ơi,`; không tên → `Bạn ơi,`. Tên đã mở đầu bằng xưng hô ("Chị Hà") thì không lặp. Quá 30 ký tự → chỉ giữ chữ cuối của tên; vẫn quá → `Bạn ơi,`.
- Giới hạn chung của một tin là 120 ký tự, nên lời người viết tối đa 120 − 30 − 1 = 89 ký tự.
- Thay tên ở ba chỗ: tin đẩy (`gui.js`), hộp tin của khách (`hopKhach`), hộp tin chung khi chưa đăng nhập (`hopChung` → "Bạn ơi,").
- Danh sách nhận của tin mang tên chỉ gồm khách có máy đang bật Ưu đãi. Tin thường giữ nguyên cách cũ.
- Bấm hai lần: câu INSERT có điều kiện "chưa có tin cùng nhóm, cùng lời, trong ngày, chưa huỷ / lỡ giờ"; có rồi thì trả lại tin cũ, `trung: true`.
- Trần ngày, giờ yên lặng, công tắc, nhật ký, báo cáo: dùng nguyên đường cũ.

**Bỏ tiền:** `balance`, `total_topup`, `total_spent`, `parent_balance` (và `total_balance`, `total_debt` ở cửa cũ) bị bỏ hẳn khỏi câu trả khi người gọi không có `view_reports`.

| Cửa | Hôm nay | Sau việc này |
|---|---|---|
| `GET /v2/customers`, `/v2/customers/search/:q` | mọi nhân viên thấy tiền | bỏ tiền |
| `GET /customers`, `/customers/search`, `/customers/stats`, `/customers/:id/children` | thấy tiền | bỏ tiền |
| `GET /wallets` | mọi ví của quán | cần `view_reports` (gắn ở `server/index.js`; `wallets.js` ngoài Phạm vi) |
| `GET /khach/*` (mới) | — | bỏ tiền; nhóm `co_tien_vi` → 403 |
| một khách: `/v2/customers/:phone`, `/full`, `/customers/:id`, `/phone/:p`, `/qr/:c`, `/wallets/:phone` | có tiền | GIỮ NGUYÊN |
| `GET /refunds`, `/packages/customer-packages/*`, `/registrations` | không có số dư ví | không đổi |

**Bán hàng:** chọn khách (gõ hoặc quét) → `customersV2Api.get(sđt)` rồi mới gắn vào đơn; `lamMoiSoDu` cũng đọc `get`. Từ tab Khách: `navigate('/', { state: { chonKhach, napTien } })`, dùng một lần như `moManKhach`.

## 3. Ca thử ↔ Nghiệm thu

Bài chính `cong_cu/thu_KHACHTQ1.js`.

| Nghiệm thu | Ca |
|---|---|
| Nhân viên không thấy tiền ở mọi cửa danh sách | D1–D7: gọi từng cửa bằng nhân viên, dò cả thân trả lời không có khoá tiền và không có con số ví; D8: chủ quán vẫn thấy; D9: một khách vẫn có số dư |
| Số trên ô = số dòng mở ra | O1–O7: từng nhóm, đếm so với số tính tay, đi hết các trang; O8 vắt năm; O9 29/02 |
| Tổng quan | T1–T7: tăng, giảm, bằng, chưa đủ số, đơn huỷ / đơn thử / hai đơn một ngày |
| Tin đúng tên | N1–N6: dấu nháy, thiếu tên, thiếu xưng hô, tên dài, tên có sẵn xưng hô; đọc từ APNs giả + hộp tin |
| Tắt Ưu đãi không nhận; đếm nhận / chưa có App | N7, N8 |
| Trần ngày, giờ yên lặng, công tắc, bấm đôi (cả song song) | N9–N12 |
| Quyền | N13 không có quyền → 403; N14 `co_tien_vi` cần `view_reports` |
| Bán bằng ví bằng tài khoản nhân viên | B1 vẽ `ThanhKhach` thật; kịch bản bản sao `19_khach_ban_vi.js` |
| Nhắn nhóm sinh nhật | kịch bản `20_khach_nhan_tin.js` |
| < 1 giây với 2.000 khách, 20.000 đơn | `viec/KHACH-TQ-1/do_toc_do.js`, ghi số vào `trang_thai.md` |
| Zalo | Z1–Z3: chép đúng lời, mở đúng số, không gọi máy chủ, chép hỏng thì hiện chữ |

**Đường hợp lệ phải KHÔNG bị chặn (K5):** tin "Tất cả khách" không tên gửi y như cũ (kể cả khách không máy vẫn vào hộp tin); sửa / huỷ tin hẹn; gửi lại tin cũ cùng lời trong ngày ở màn Thông báo (chỉ tin mang tên mới chặn trùng); nhân viên bán bằng ví và ví người thân; `?phone=` và `?khach=` mở đúng khách; tìm số chưa có → Thêm khách; đăng ký chờ vẫn tìm thấy.

## 4. Đường song song phải canh (K4)
- Ba chỗ hiện lời tin: tin đẩy, `hopKhach`, `hopChung`. Gửi thử cũng qua `thanTin`.
- Hai chỗ chọn khách ở Bán hàng: gõ tìm và quét thẻ. Thêm `lamMoiSoDu`.
- Hai họ cửa khách (`/customers` cũ và `/v2/customers`), và `/wallets`.
- Tin tự động (`luat/`) và gợi ý không mang tên: không đổi.

## 5. Ảnh hưởng (LUAT §9)
- **Đổi:** câu trả của các cửa trong bảng trên với người không có `view_reports`; ô "Gửi cho" ở màn Thông báo thêm ba nhóm; tab Khách; cách đọc số dư khi chọn khách ở Bán hàng.
- **Giữ nguyên:** cấu trúc CSDL; `/api/kh` (dạng câu trả); trần tin, giờ yên lặng; luật tiền, điểm, ví; quyền và PIN; hộp Thêm khách; câu trả một khách.
- **Chạm việc song song COMBO-1b:** `BanHangMoi.jsx`, `utils/api.js` — chỉ sửa đúng dòng cần, liệt kê ở Phát hiện. Không sửa `KhungChonMon.jsx`, `banHang.css`.
