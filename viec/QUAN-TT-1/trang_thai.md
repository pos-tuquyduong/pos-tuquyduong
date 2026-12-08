# QUAN-TT-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- HEAD ad36e89 · FETCH_HEAD ad36e89 (bằng nhau). Kho nông → đã `git fetch --unshallow`.
- git log --oneline -3:
  - ad36e89 PHIEU: QUAN-TT-1 — hộp Thông tin quán + tích web/hoá đơn + hộp hỏi chưa lưu
  - f17fa62 Merge pull request #194 from pos-tuquyduong/viec/WALLET-2
  - 5b43c06 WALLET-2: chat ban 48 — HEAD DA KIEM a92bcc6c

## Quyết định trong phạm vi phiếu
- **Chỗ đặt hộp:** đầu thẻ Cài đặt "Giờ mở cửa" (`gioHoatDong`, quyền `manage_settings` = đúng cổng của PUT /settings), tiêu đề thẻ đổi thành
  "Thông tin quán · Giờ mở cửa" (`Settings.jsx` TEN_THE). Thẻ riêng cần sửa `pages/CaiDat/theCaiDat.js` + `pages/QuanLy/menu.js` — ngoài Phạm vi.
- **Tích hoá đơn Địa chỉ + SĐT = MỘT tích chung** (cả hai dòng cùng đọc / ghi `invoice_an_dia_chi`, chữ nhỏ "địa chỉ + SĐT in chung một dòng").
  Lý do: `client/src/utils/hoaDon.js` `docChu` dựng MỘT dòng bill `dia_chi` = `store_address · store_phone` với MỘT cờ ẩn; tách hai cờ phải đổi `docChu`
  và chữ in ra giấy (phiếu cấm đổi bố cục) và tạo cờ thứ hai (A2 cấm). Tên quán: tích bật + khoá + "luôn in" (theo `KHONG_AN`). Zalo / Email / Link: "—".
- **Chữ riêng bill (A3):** so bằng `docChu` (bill thật in gì) với bản bỏ khoá chữ riêng — bắt cả ca chữ riêng RỖNG (bill in "TỨ QUÝ ĐƯỜNG").
  Nút "Dùng theo Thông tin quán" gửi `{ invoice_chu_<k>: null }`; PUT /settings chỉ nhận `null` = XOÁ cho đúng 2 khoá này (khoá khác giữ hành vi cũ).
- **Mã lỗi:** email sai → `EMAIL_SAI` (dùng lại `hoSoKhach.chuanEmail`, cùng mã với email khách); link → `BAN_DO_SAI` (mới, chỉ ở /api/pos/settings);
  quá trần → `QUA_DAI` (mã đã có); cờ web sai / ô không phải chữ → `CAI_DAT_KHONG_HOP_LE`. Trần: tên 100 · địa chỉ 200 · SĐT 50 · Zalo 100 · email 120 · link 500.
- **Hộp hỏi (A5):** `HopHoi` có sẵn (`pages/Kho/HopHoi.jsx`), lời chung `utils/chuaLuu.js hoiBo` ("Chưa lưu — bỏ thay đổi?" · [Ở lại] [Bỏ thay đổi]).
  Hook `components/HopChuaLuu.jsx useChuaLuu` ghi sổ `thayDoiKho` + `beforeunload`. Hỏi ở: thu gọn khối mô tả; nút lui món (`coDoi || coChuaLuu()`);
  đổi tab Kho (có sẵn, đọc sổ); nút ← `NutLui` (mới — mọi màn dùng NutLui khi sổ có mục); đổi thẻ Cài đặt (`doiThe` bỏ `window.confirm`).

## Phát hiện (không sửa — ngoài Phạm vi / phiếu cấm)
- `client/src/components/InvoicePrint.jsx:563-572`: khi cửa hoá đơn lỗi, quầy in bố cục CŨ (`InvoicePreview`, ẩn địa chỉ / SĐT theo `invoice_config.show`,
  không theo `invoice_an_dia_chi`) → tích "In trên hoá đơn" của hộp không tác dụng ở đường dự phòng này. Phiếu cấm đổi màn In → để việc sau.
- `client/src/pages/QuanLy/menu.js:73`: nút ở trang Quản lý vẫn ghi "Giờ mở cửa" (từ khoá tìm chưa có "thông tin quán") — đề xuất thêm `tuKhoa: ['thong tin quan']`
  và đổi nhãn ở việc sau (file ngoài Phạm vi).
- `server/utils/hangDoiIn.js:146` gửi mọi khoá `store_%` cho trạm in → khoá mới (Zalo / email / link / cờ web) cũng tới trạm; đều là thông tin công khai của quán.
- Menu chính (`Layout.jsx`) đổi màn không hỏi khi còn thay đổi chưa lưu (cả trước việc này) — chỉ nút ←, tab Kho, thẻ Cài đặt, đóng trang hỏi.
