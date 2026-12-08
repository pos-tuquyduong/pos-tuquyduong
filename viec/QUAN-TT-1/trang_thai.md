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
  Hook `useChuaLuu` (ở `components/ThanhLuu.jsx` — soát vòng 1 dời từ `HopChuaLuu.jsx`) ghi sổ `thayDoiKho` + `beforeunload`. MỘT vị từ cho mọi lối rời
  đi: `utils/chuaLuu.js diHoacHoi` (nút) / `chanLink` (Link của menu). Hỏi ở: thu gọn khối mô tả; nút lui món (`coDoi || coChuaLuu()`); đổi tab Kho
  (có sẵn, đọc sổ); nút ← `NutLui`; đổi thẻ Cài đặt (`doiThe` bỏ `window.confirm`); menu chính `Layout.jsx` (thanh trái + thanh đáy + Màn khách +
  Đăng xuất — soát vòng 1).

## Phát hiện (không sửa — ngoài Phạm vi / phiếu cấm / ngoài mục tiêu A5)
- `client/src/components/InvoicePrint.jsx:563-572`: khi cửa hoá đơn lỗi, quầy in bố cục CŨ (`InvoicePreview`, ẩn địa chỉ / SĐT theo `invoice_config.show`,
  không theo `invoice_an_dia_chi`) → tích "In trên hoá đơn" của hộp không tác dụng ở đường dự phòng này. Phiếu cấm đổi màn In → để việc sau.
- `client/src/pages/QuanLy/menu.js:73`: nút ở trang Quản lý vẫn ghi "Giờ mở cửa" (từ khoá tìm chưa có "thông tin quán") — đề xuất thêm `tuKhoa: ['thong tin quan']`
  và đổi nhãn ở việc sau (file ngoài Phạm vi).
- `server/utils/hangDoiIn.js:146` gửi mọi khoá `store_%` cho trạm in → khoá mới (Zalo / email / link / cờ web) cũng tới trạm; đều là thông tin công khai của quán.
- ~~Menu chính (`Layout.jsx`) đổi màn không hỏi~~ — ghi SAI "ngoài Phạm vi": `client/src/components/**/*.jsx` nằm trong Phạm vi; soát vòng 1 đã vá (K1).
- Nút Lùi / Tới của TRÌNH DUYỆT và đổi `?the=` bằng đường dẫn (`Settings.jsx` effect `[theUrl]` gọi `setTab`) không hỏi: router hiện dùng `BrowserRouter`,
  chặn được cần `useBlocker` của data router — đổi cách dựng router, ngoài mục tiêu phiếu. Đóng / tải lại trang thì đã có hộp của trình duyệt.
- `client/src/pages/CaiDat/HangThe.jsx:99` còn hỏi "Còn thay đổi chưa lưu" bằng `window.confirm` (có từ trước, không thuộc A5) — đổi sang `diHoacHoi` khi chạm tới.
- `components/NutLui.jsx` / `Layout.jsx` (components/) nhập `HopHoi` từ `pages/Kho/` — ngược tầng; dời `HopHoi` sang `components/` khi chạm tới (đổi 10+ chỗ nhập).
- Link Google Maps dạng `google.com.vn/maps` bị `BAN_DO_SAI` — đúng danh sách tên miền của phiếu (A1); chủ quán muốn nhận thêm thì ghi phiếu sau.
- `ThongTinQuan.jsx`: lưu được nhưng tải lại sau lưu lỗi mạng → hộp vẫn báo "chưa lưu" kèm lời "Chưa tải được" (an toàn: bấm Lưu lại ghi cùng giá trị).
- Dữ liệu cũ trên production dài hơn trần mới (vd `store_address` > 200 ký tự) sẽ làm lần Lưu hộp đầu tiên báo `QUA_DAI` nêu đúng ô — máy không đọc được production.

## Chỗ vá → đột biến (dot_bien.py — 41 đột biến)

Lệnh: `python3 viec/QUAN-TT-1/dot_bien.py` (đối chứng: bản sao chưa đột biến xanh cả 3 bài; mỗi đột biến chạy được từng tên).
Kết quả ở HEAD a8c27868: **TỔNG 41 đột biến · BẮT 41 · SỐNG 0 · HỎNG 0 · LẠC 0**.

| Chỗ vá | Đột biến |
|---|---|
| server/utils/thongTinQuan.js — kiểm email (A1) | BV-QUANTT1-EMAIL · VS-QUANTT1-EMAIL-BO-TRAN |
| server/utils/thongTinQuan.js — trần độ dài có tên (A1) | BV-QUANTT1-TRAN · VS-QUANTT1-TRAN-LECH-MOT |
| server/utils/thongTinQuan.js — chuanBanDo (A1, link Google Maps) | BV-QUANTT1-BAN-DO · VS-QUANTT1-BAN-DO-HTTP · VS-QUANTT1-BAN-DO-DUOI · VS-QUANTT1-BAN-DO-MAPSX · VS-QUANTT1-BAN-DO-USER |
| server/utils/thongTinQuan.js — cờ store_web_an_* hợp lệ (A2) | BV-QUANTT1-CO-WEB · VS-QUANTT1-CO-WEB-TRUONG-LA |
| server/routes/settings.js — gọi kiemCaiDat + ghi bản đã chuẩn (A1) | BV-QUANTT1-GOI-KIEM · BV-QUANTT1-SACH |
| server/utils/thongTinQuan.js — choWeb ẩn theo tích (A2) | BV-QUANTT1-AN-WEB · VS-QUANTT1-AN-WEB-MAC-DINH |
| server/utils/thongTinQuan.js — KHOA_QUAN một nguồn, có ban_do (A4) | BV-QUANTT1-KHOA-BAN-DO |
| server/routes/kh/index.js — /quan dùng choWeb (A2, A4) | VS-QUANTT1-QUAN-ROUTE |
| server/routes/settings.js — null xoá chữ riêng, chỉ 2 khoá (A3) | BV-QUANTT1-XOA-NULL · VS-QUANTT1-XOA-MOI-NULL |
| client/src/utils/thongTinQuan.js — tích hoá đơn = cờ bill (A2) | VS-QUANTT1-HD-CO-TEN · VS-QUANTT1-HD-CO-THU-HAI |
| client/src/utils/thongTinQuan.js — chuRiengHoaDon theo docChu (A3) | BV-QUANTT1-CHU-RIENG-DOCCHU · VS-QUANTT1-CHU-RIENG-THO |
| client/src/utils/thongTinQuan.js — napQuan đọc tích web (A2) | VS-QUANTT1-WEB-DAO |
| client/src/utils/chuaLuu.js — coThayDoi chưa có gốc (A5) | BV-QUANTT1-COTHAYDOI-GOC |
| client/src/pages/Kho/ThongTinKhach.jsx — thu gọn hỏi (A5) | BV-QUANTT1-THU-GON · VS-QUANTT1-THU-GON-KHONG-DONG |
| client/src/components/ThongTinMon.jsx — form ghi sổ chưa lưu, gốc sau Lưu (A5) | BV-QUANTT1-FORM-SO · VS-QUANTT1-FORM-GOC-SAU-LUU |
| client/src/components/HopChuaLuu.jsx — beforeunload (A5 rời trang) | BV-QUANTT1-BEFOREUNLOAD |
| client/src/pages/Kho/SanPham.jsx — nút lui món đọc sổ (A5 chuyển món) | BV-QUANTT1-LUI-MON |
| client/src/components/NutLui.jsx — nút ← hỏi (A5 rời trang) | BV-QUANTT1-NUTLUI · VS-QUANTT1-NUTLUI-DI-LUON |
| client/src/pages/Settings.jsx — đổi thẻ hỏi bằng HopHoi (A5 hộp mới) | BV-QUANTT1-DOI-THE |
| client/src/pages/Settings.jsx — hộp nằm ở thẻ Giờ mở cửa (A1) | BV-QUANTT1-HOP-O-WEB-CAI-DAT |
| client/src/pages/CaiDat/ThongTinQuan.jsx — tên luôn in, nút "Dùng theo", sổ chưa lưu (A1–A3, A5) | BV-QUANTT1-TEN-LUON-IN · VS-QUANTT1-DUNG-THEO-RONG · BV-QUANTT1-SO-THONG-TIN-QUAN |
| HOP_DONG_API_KH.md — v45 (A4) | BV-QUANTT1-HD-MAY-DOC · BV-QUANTT1-HD-PHIEN-BAN · BV-QUANTT1-HD-GHI-CHU |

Đủ 41 tên: BV-QUANTT1-EMAIL, VS-QUANTT1-EMAIL-BO-TRAN, BV-QUANTT1-TRAN, VS-QUANTT1-TRAN-LECH-MOT, BV-QUANTT1-BAN-DO, VS-QUANTT1-BAN-DO-HTTP,
VS-QUANTT1-BAN-DO-DUOI, VS-QUANTT1-BAN-DO-MAPSX, VS-QUANTT1-BAN-DO-USER, BV-QUANTT1-CO-WEB, VS-QUANTT1-CO-WEB-TRUONG-LA, BV-QUANTT1-GOI-KIEM,
BV-QUANTT1-SACH, BV-QUANTT1-AN-WEB, VS-QUANTT1-AN-WEB-MAC-DINH, BV-QUANTT1-KHOA-BAN-DO, VS-QUANTT1-QUAN-ROUTE, BV-QUANTT1-XOA-NULL,
VS-QUANTT1-XOA-MOI-NULL, VS-QUANTT1-HD-CO-TEN, VS-QUANTT1-HD-CO-THU-HAI, BV-QUANTT1-CHU-RIENG-DOCCHU, VS-QUANTT1-CHU-RIENG-THO, VS-QUANTT1-WEB-DAO,
BV-QUANTT1-COTHAYDOI-GOC, BV-QUANTT1-THU-GON, VS-QUANTT1-THU-GON-KHONG-DONG, BV-QUANTT1-FORM-SO, VS-QUANTT1-FORM-GOC-SAU-LUU, BV-QUANTT1-BEFOREUNLOAD,
BV-QUANTT1-LUI-MON, BV-QUANTT1-NUTLUI, VS-QUANTT1-NUTLUI-DI-LUON, BV-QUANTT1-DOI-THE, BV-QUANTT1-TEN-LUON-IN, VS-QUANTT1-DUNG-THEO-RONG,
BV-QUANTT1-SO-THONG-TIN-QUAN, BV-QUANTT1-HOP-O-WEB-CAI-DAT, BV-QUANTT1-HD-MAY-DOC, BV-QUANTT1-HD-PHIEN-BAN, BV-QUANTT1-HD-GHI-CHU.

## Kiểm (bước 6)

- `npm test -- --day-du` ở 0390e726: PASS 209 · FAIL 1 — `✗ cong_cu/thu_BAO1b.js C5 Settings.doiThe hỏi lại khi coChuaLuu()`: bài cũ khoá
  `window.confirm`, phiếu A5 đổi sang hộp HopHoi → bài SỬA theo LUAT §6.8 (ccf10348): đỏ trên gốc (128/1), xanh trên code mới (129/0),
  thêm `SỐ CA` + bằng chứng (81ec6611). Không nới bài: ca mới đòi đúng `setHoiThe(hoiBo(` sau `coChuaLuu()` + `<HopHoi hoi={hoiThe}`.
