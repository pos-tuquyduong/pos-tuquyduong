# CHU-KHACH-1 đợt 1 — kế hoạch NGẮN (việc thường: viết rồi làm tiếp)

## K1 · Bảng kê chữ khách đọc mà POS viết cứng (đọc code 08.12, HEAD c26f944)

### Đã có ô sửa — không làm lại
| Chữ | Nguồn cài đặt | Sửa ở |
|---|---|---|
| ~45 chữ bill bố cục mới (tên quán, nhãn tờ, dòng tiền, thanh toán, điểm, ô mã, "Cảm ơn {ten_khach}!", chính sách, IN LẠI · LẦN {lan}…) | `invoice_chu_*` (`client/src/utils/hoaDon.js` CHU_MAC_DINH/NHOM_CHU) | In bill & tem (có xem trước + Reset) |
| Tem: dòng đầu / cuối / nhãn IN LẠI | `invoice_chu_tem_*` | In bill & tem |
| Tin "Đơn đã sẵn sàng" (tiêu đề + nội dung {ma}) | `tb_tieu_de`, `tb_noi_dung` (`server/utils/thongBao.js:25`) | App khách hàng › Thông báo |
| Lời mời đánh giá Google | `danh_gia_cau_moi` (`server/utils/danhGia.js:15`) | Đánh giá Google |
| Trang chữ màn khách (tiêu đề / nội dung) | `man_khach_trang` | Màn khách |
| Tên / địa chỉ / SĐT quán | `store_*` | Thông tin quán |

### Còn viết cứng — ĐỢT NÀY đưa vào Cài đặt (khoá `chu_khach_<khoá>`)
| Khoá | file:dòng | Chữ hôm nay (= mặc định) | Khách thấy ở |
|---|---|---|---|
| khach_le | client/src/utils/hoaDon.js:258 | `Khách lẻ` | dòng khách trên bill (khách không SĐT, không tên) |
| quy_khach | hoaDon.js:186, :284 | `quý khách` | `{ten_khach}` khi khách lẻ (lời cảm ơn bill, dòng đầu/cuối tem) |
| voucher | hoaDon.js:204 | `Voucher {ma}` | dòng giảm voucher trên bill |
| ma_ahamove | hoaDon.js:207 | `Mã Ahamove` | dòng giảm phí giao bằng mã Ahamove |
| giam_ship | hoaDon.js:208 | `Giảm phí giao` | dòng giảm phí giao của voucher ship |
| ma_gd | hoaDon.js:219 | `Mã GD` | dòng mã giao dịch ngân hàng |
| giao_hang | hoaDon.js:259 | `GIAO HÀNG: {dia_chi}` | đầu bill đơn giao |
| tem_lan | client/src/utils/inPhieu.js:161 | `LẦN {lan}` (sau "IN LẠI · ") | tem in lại |
| ck | server/utils/helpers.js:36 + giuCho.js:130/144 | `{ma}` (= `TQDDEC08 HD0016`) | nội dung chuyển khoản trong QR (SePay / Tingee) |
| mk_gio_vang | server/utils/manKhach.js:170 | `Giờ vàng` | dòng giảm màn khách |
| mk_hang / mk_hang_chung | manKhach.js:170 | `Hạng {hang}` / `Hạng thành viên` | dòng giảm màn khách |
| mk_uu_dai / mk_ma | manKhach.js:169 | `Ưu đãi` / `Mã {ma}` | dòng giảm màn khách |
| mk_voucher / mk_voucher_ship | manKhach.js:135 | `Voucher giảm {muc}` / `Voucher giảm phí giao {muc}` | dòng voucher màn khách |

### Còn viết cứng — KHÔNG làm đợt này (lý do, ghi Phát hiện)
| Chữ | file | Vì sao |
|---|---|---|
| Chữ cố định màn khách: "Cảm ơn quý khách", "Đã nhận", "Xin chào quý khách", "Cần thanh toán", "Voucher của bạn"… | client/src/pages/ManKhach/*.jsx | ngoài Phạm vi + phiếu "không đổi giao diện màn khách" |
| Thẻ QR: "Tứ Quý Đường", "Quét mã để thanh toán" | components/TheQr.jsx (gọi từ BanHang/ManQr, ManKhach/ManThu — ngoài Phạm vi) | thẻ không nhận cài đặt; nơi gọi ngoài Phạm vi |
| Mô tả voucher "Giảm … · HSD …" | server/utils/voucherCode.js:27 moTaVoucher | MỘT hàm cho quầy + App (`mo_ta` qua /api/kh) = "câu POS trả App đọc nguyên văn" → đợt 2 |
| Lời báo lỗi dải vàng màn khách | manKhach.js:277-308 | là lỗi (đợt 2 đổi thành mã) |
| Bill bố cục DỰ PHÒNG (chỉ khi cửa /hoa-don lỗi) + `signup_nhan/signup_loi` không dấu | InvoicePreview.jsx (mặc định), orders.js:1506-1517 | đường dự phòng, chữ chính đã ở bố cục mới |
| Phiếu gift card ("GIFT CARD", "Trị giá…", "Hạn nhập", "Mã dùng một lần…") | components/phieuGiftCard.js | đường trạm in `pages/TramIn/VeTrang.jsx` ngoài Phạm vi (K4: sửa một đường = lệch) |
| Thẻ Ví Apple "Tứ Quý Đường" / "HỘI VIÊN" | server/utils/theVi.js:20,72,76 | thẻ đã phát nằm trong Ví khách — đổi tên cần quyết riêng |
| Nhãn số tiền "đ", "−" | hoaDon.js:129 | định dạng số, không phải câu |

## Phương án
- **A (chọn):** MỘT danh mục `client/src/utils/chuKhach.js` (ESM thuần: khoá · nhóm · nhãn · mặc định · thẻ cho phép · thẻ bắt buộc · trần · luật CK;
  `chuKhach`, `dienThe`, `kiemChuKhach`). Máy chủ nạp CHÍNH file đó bằng `import()` (khuôn `server/utils/dongHoaDon.js`, `hangDoiIn.js`) trong
  `server/utils/chuKhach.js` (+ đọc kho, + phép CK "đọc ngược bằng `docNoiDung` thật"). Lưu ở `pos_settings` (không đổi cấu trúc DB, không bước nâng cấp).
  ~260 dòng code. Rủi ro: máy chủ phụ thuộc file client (đã có tiền lệ 2 chỗ).
- B: hai bản danh mục (máy chủ CJS + quầy ESM) + bài so hai bên (khuôn QUAN-TT-1). Nhiều dòng hơn, hai nguồn → bỏ.
- Bill/tem: thêm vào CHU_MAC_DINH của In bill (khoá `invoice_chu_*`) → B, bỏ: bài cũ thu_HD1 G80 khoá danh sách chữ + màn In bill ngoài Phạm vi.

## Đường đi
- Máy chủ `server/routes/chu-khach.js` (gắn trong `settings.js` TRƯỚC `GET /:key`): `PUT /settings/chu-khach` (ô rỗng / bằng mặc định = xoá khoá → về mặc định;
  một giao dịch), `POST /settings/chu-khach/xem-truoc` (kiểm + dựng mẫu bằng hàm thật, không ghi). Hai cửa `checkPermission('sua_chu_khach')`. Đọc qua `GET /settings`.
  `PUT /settings` có khoá `chu_khach_*` → 400 `DUNG_MAN_CHU_KHACH` (đường song song, K4). Lỗi: `THE_LA`, `THIEU_THE`, `QUA_DAI`, `CK_SAI_LUAT`, `KHOA_LA` (400).
  Nhật ký đổi: NHATKY-CAIDAT-1 chưa gộp (TIEN_DO "dang_mo") → chú thích hẹn tại cửa PUT.
- Quyền `sua_chu_khach` (danhSachQuyen.js, nhóm "Nhân viên & cài đặt", mặc định quản lý 0 · nhân viên 0 — không gieo dòng nào); chủ quán luôn qua.
- Đọc chữ: quầy `hoaDon.js` / `inPhieu.js` qua `chuKhach(settings, khoá)`; trạm in `hangDoiIn.docCaiDatIn` thêm khoá `chu_khach_%` (đường song song —
  không thêm thì trạm in vẫn in chữ cũ). Bill App `dongHoaDon.docCaiDat` KHÔNG thêm (ra /api/kh — phiếu: không đổi; vòng sửa 2). Màn khách
  `manKhach.dungTuThan` + `tenDongVoucher`; CK `giuCho.js` (QR QUẦY = mẫu đã điền, phiên App giữ chuỗi chuẩn; `noi_dung` LƯU vẫn là chuỗi chuẩn →
  đối soát webhook `WHERE noi_dung = ?` không đổi; payOS giữ `TQD<id>`).
- Luật CK — HAI lớp, mỗi lớp một chỗ (không trùng, đột biến từng lớp đều bị bắt):
  (1) LUẬT NGÂN HÀNG (`dungLuatCk` trong danh mục, quầy + máy chủ cùng chạy): bắt buộc `{ma}`; ngoài `{ma}` chỉ `A–Z 0–9` và dấu cách; dài ≤ 25 sau khi
  điền mã DÀI NHẤT 16 ký tự (App `APP<4 số>`; quầy HD 15 — soát vòng 1) (hai `{ma}` → 33 > 25 tự bị chặn). (2) LUẬT ĐỐI SOÁT (máy chủ `server/utils/chuKhach.js` `docNguocDung`): `docNoiDung(chuỗi điền)` —
  bản nguyên, bản bỏ dấu cách, bản chữ thường — phải ra ĐÚNG chuỗi chuẩn (bắt mẫu làm webhook đọc ra mã KHÁC — vd chữ số dính sau `{ma}`; chữ `TQD` đứng riêng thì
  `docNoiDung` vẫn đọc đúng mã nên không bị chặn — đã chạy thử 08.12). Lúc DÙNG (`noiDungQr`) kiểm lại cả hai:
  mẫu trong kho sai (ghi lách cửa) → QR mang chuỗi chuẩn.
- Màn `client/src/pages/CaiDat/ChuKhach.jsx` (thẻ `chuKhach`, quyền `sua_chu_khach`): nhóm Hoá đơn · Tem ly · Chuyển khoản · Màn khách · Thông báo · Đánh giá Google;
  ô + đếm ký tự + nút "Về chữ mặc định" từng ô; xem trước: Hoá đơn = `HoaDonTo` + `dungHoaDon` thật (mẫu giả), Tem = `dungTem` thật, CK + màn khách =
  `POST xem-truoc` (hàm thật của máy chủ). Nhóm "đã có" hiện dòng trỏ tới màn đang sửa. Lối vào: Settings.jsx (dòng trỏ ở các thẻ Giờ mở cửa / Màn khách /
  App KH / Đánh giá) — nút ở trang Quản lý (`QuanLy/menu.js`) ngoài Phạm vi → Phát hiện.

## Ca thử ↔ nghiệm thu (`cong_cu/thu_CHUKHACH1.js`, SỐ CA tất định, không Chromium)
- K1: bảng trên (file ke_hoach.md) — không ca máy.
- K2/A: TĨNH (đỏ trên gốc): mỗi chỗ dựng trong bảng kê không còn chuỗi cứng (hoaDon.js, inPhieu.js, manKhach.js, giuCho.js); màn có đủ 6 nhóm; theCaiDat có thẻ.
- K2/B: máy chủ thật (kho tạm): GET/PUT/xem-trước; thẻ lạ → 400 THE_LA; thiếu thẻ bắt buộc → 400; khoá lạ → 400; PUT /settings với chu_khach_* → 400.
- K3/C: mặc định = chữ cũ (so BẰNG, viết TAY): dungHoaDon / dungTem / tên dòng màn khách / nội dung QR với cài đặt rỗng ra đúng chữ hôm nay; có cài đặt → chữ mới.
  Trần: đúng trần qua, trần + 1 → 400. CK lớp ngân hàng (B10): dấu, chữ thường, ký tự lạ, thiếu {ma}, 2 {ma}, thẻ lạ, dài 26 → chặn; 25 qua. Lớp đối soát (C4b):
  `{ma}1`, `{ma} 9A`, `{ma}0` → 400; `{ma} A9` → 200. Lúc dùng (C8): mẫu ghi lách cửa → QR chuỗi chuẩn; mẫu hợp lệ (C7) → webhook đọc ra chuỗi chuẩn.
- K4/D: quản lý không quyền → 403; quản lý có quyền → 200; chủ quán → 200; nhân viên → 403. danhSachQuyen có `sua_chu_khach` mặc định 0/0.
- K5/E: xem trước dùng hàm thật: kết quả `xem-truoc` = gọi thẳng hàm dựng; đột biến làm hàm dựng khác → ca đỏ.
- K5 cổng: `npm test`, build client, `--day-du`, `/ra-soat`, `cong.js chay`; `dot_bien.py` VS-/BV- cho TỪNG chỗ vá (bill · tem · màn khách · CK · cửa · quyền · song song).
- K6: thử tay (chủ quán).
- Soát kế hoạch (agent phụ 08.12): bỏ `GET /settings/chu-khach` (GET /settings đã trả mọi khoá; danh mục nằm ở file quầy). "Khách lẻ": tên lưu trong đơn LÀ
  chữ "Khách lẻ" (orders.js ghi, routes/hoaDon.js:127) → quầy so với mốc này rồi mới thay bằng chữ cài đặt (ca B1/B2/B4 dùng ten 'Khách lẻ').
  Nội dung CK: dòng chữ dưới QR (`tomPhien` → ManQr / ManThu) vẫn hiện chuỗi CHUẨN — khách gõ tay chuỗi chuẩn vẫn khớp; QR mang mẫu đầy đủ.
  Sửa cho khớp cần đổi `tomPhien` (đồng bộ, dùng chung cả đường App /api/kh) → không làm đợt này, ghi Phát hiện.
- Luồng hợp lệ KHÔNG bị chặn (K5): PUT /settings không có khoá chu_khach_* (In bill, Thông tin quán) vẫn 200; QR payOS vẫn `TQD<id>`; webhook SePay với nội dung chuẩn
  của phiên tạo TRƯỚC khi đổi mẫu vẫn khớp (noi_dung lưu không đổi); ô trống = mặc định.
