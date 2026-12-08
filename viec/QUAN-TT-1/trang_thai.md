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
  Đăng xuất — soát vòng 1); thẻ thông báo / viên (`moTheHoi`), chuông, dải Cần duyệt, Trạm in (vòng 2–3). Từ vòng sửa 3 chỉ Layout vẽ MỘT HopHoi và đăng ký
  làm hộp chung (`dangKyHoi`); nút ←, đổi thẻ Cài đặt, thẻ, dải, chuông, Trạm in dùng hộp chung này.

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
- `components/Layout.jsx` nhập `HopHoi` từ `pages/Kho/` — ngược tầng (từ vòng sửa 3 NutLui.jsx không còn nhập — dùng hộp chung của Layout); dời `HopHoi` sang
  `components/` khi chạm tới (đổi 10+ chỗ nhập).
- Link Google Maps dạng `google.com.vn/maps` bị `BAN_DO_SAI` — đúng danh sách tên miền của phiếu (A1); chủ quán muốn nhận thêm thì ghi phiếu sau.
- `ThongTinQuan.jsx`: lưu được nhưng tải lại sau lưu lỗi mạng → hộp vẫn báo "chưa lưu" kèm lời "Chưa tải được" (an toàn: bấm Lưu lại ghi cùng giá trị).
- Lối rời màn TRONG trang (có từ trước): `Settings.jsx` thẻ Gói — `<Link to="/reports?…">` (tên gói); `Kho/CaiDatKho.jsx` `<Link to="/settings?the=…">`;
  `Kho/index.jsx` `veViec` (sau Kiểm kê xong). Không nằm cùng màn với hộp Thông tin quán / khối mô tả món → không làm mất thay đổi của phiếu này; F6c chỉ quét
  `components/`. Đổi sang `hoiTruoc` khi chạm tới.
- Email quán lưu đúng chữ như gõ (kiểm bằng `chuanEmail` nhưng không hạ chữ thường như email khách) — phiếu không đòi; App hiện đúng chữ quán gõ.
- Đơn giản để sau: gộp `KHOA_QUAN` / `TRAN_QUAN` / `TEN_O` (server/utils/thongTinQuan.js) thành một bảng; `ThanhLuu` dùng chung `useChuaLuu` (sẽ thêm
  hộp đóng trang cho mọi thẻ Cài đặt — đổi hành vi ngoài phiếu).
- Dữ liệu cũ trên production dài hơn trần mới (vd `store_address` > 200 ký tự) sẽ làm lần Lưu hộp đầu tiên báo `QUA_DAI` nêu đúng ô — máy không đọc được production.

## Chỗ vá → đột biến (dot_bien.py — 76 đột biến, sau soát vòng 4)

Lệnh: `python3 viec/QUAN-TT-1/dot_bien.py` (đối chứng: bản sao chưa đột biến xanh cả 3 bài; mỗi đột biến chạy được từng tên).
Kết quả ở HEAD a8c27868 (bản 41): BẮT 41/41. Sau vòng sửa 1, ở 80310fae: **TỔNG 58 đột biến · BẮT 58 · SỐNG 0 · HỎNG 0 · LẠC 0**.
Sau vòng sửa 2, ở e75b1561: **TỔNG 68 đột biến · BẮT 68 · SỐNG 0 · HỎNG 0 · LẠC 0** (đối chứng: thu_HOPDONG_KH 187/0 · thu_QUANTT1 135/0).
Sau vòng sửa 3, ở HEAD có dot_bien.py vòng 3: **TỔNG 75 đột biến · BẮT 75 · SỐNG 0 · HỎNG 0 · LẠC 0** (đối chứng: thu_HOPDONG_KH 187/0 · thu_QUANTT1 148/0).
Sau vòng sửa 4 (72fb7f4c): **TỔNG 76 đột biến · BẮT 76 · SỐNG 0 · HỎNG 0 · LẠC 0** (đối chứng thêm thu_TBXEP1 91/0).

| Chỗ vá | Đột biến |
|---|---|
| server/utils/thongTinQuan.js — kiểm email (A1) | BV-QUANTT1-EMAIL · VS-QUANTT1-EMAIL-BO-TRAN |
| server/utils/thongTinQuan.js — trần độ dài có tên, kiểm trên giá trị sẽ lưu, lời lỗi nêu ô (A1) | BV-QUANTT1-TRAN · VS-QUANTT1-TRAN-LECH-MOT · VS-QUANTT1-TRAN-TREN-CHU-GO · BV-QUANTT1-TEN-O |
| server/utils/thongTinQuan.js — ô phải là chữ; trần email một nguồn (A1) | BV-QUANTT1-KIEU-CHU · VS-QUANTT1-EMAIL-SO-CUNG |
| server/utils/thongTinQuan.js — chuanBanDo (A1, link Google Maps) | BV-QUANTT1-BAN-DO · VS-QUANTT1-BAN-DO-HTTP · VS-QUANTT1-BAN-DO-DUOI · VS-QUANTT1-BAN-DO-MAPSX · VS-QUANTT1-BAN-DO-USER |
| server/utils/thongTinQuan.js — cờ store_web_an_* hợp lệ (A2) | BV-QUANTT1-CO-WEB · VS-QUANTT1-CO-WEB-TRUONG-LA · VS-QUANTT1-CO-WEB-IN |
| server/routes/settings.js — gọi kiemCaiDat + ghi bản đã chuẩn (A1) | BV-QUANTT1-GOI-KIEM · BV-QUANTT1-SACH |
| server/utils/thongTinQuan.js — choWeb ẩn theo tích (A2) | BV-QUANTT1-AN-WEB · VS-QUANTT1-AN-WEB-MAC-DINH |
| server/utils/thongTinQuan.js — KHOA_QUAN một nguồn, có ban_do (A4) | BV-QUANTT1-KHOA-BAN-DO |
| server/routes/kh/index.js — /quan dùng choWeb (A2, A4) | VS-QUANTT1-QUAN-ROUTE |
| server/routes/settings.js — null xoá chữ riêng, chỉ 2 khoá (A3) | BV-QUANTT1-XOA-NULL · VS-QUANTT1-XOA-MOI-NULL |
| client/src/utils/thongTinQuan.js — tích hoá đơn = cờ bill (A2) | VS-QUANTT1-HD-CO-TEN · VS-QUANTT1-HD-CO-THU-HAI |
| client/src/utils/thongTinQuan.js — chuRiengHoaDon theo docChu (A3) | BV-QUANTT1-CHU-RIENG-DOCCHU · VS-QUANTT1-CHU-RIENG-THO |
| client/src/utils/thongTinQuan.js — napQuan đọc tích web (A2) | VS-QUANTT1-WEB-DAO |
| client/src/utils/chuaLuu.js — coThayDoi chưa có gốc (A5) | BV-QUANTT1-COTHAYDOI-GOC |
| client/src/utils/chuaLuu.js — diHoacHoi / chanLink: một vị từ cho mọi lối rời đi (A5) | VS-QUANTT1-HOI-VAN-DI · BV-QUANTT1-CHAN-LINK · VS-QUANTT1-CHAN-LINK-KHONG-CHAN · VS-QUANTT1-CHAN-LINK-LUON-CHAN |
| client/src/utils/chuaLuu.js — hộp hỏi chung (dangKyHoi) + hoiTruoc bọc navigate (A5, vòng 2) | VS-QUANTT1-HOI-CHUNG-MAC-DINH · BV-QUANTT1-HOI-TRUOC |
| client/src/components/ThongBao.jsx (chuông) · ThanhTramIn.jsx — lối rời màn qua hoiTruoc (A5, vòng 2) | BV-QUANTT1-THONG-BAO · BV-QUANTT1-TRAM-IN |
| client/src/components/ThongBao.jsx — thẻ góc + viên qua moTheHoi: hỏi TRƯỚC cả bỏ thẻ lẫn đi; thẻ không chỗ mở không hỏi (A5, vòng 3) | BV-QUANTT1-THE-HOI · VS-QUANTT1-THE-HOI-SAU · VS-QUANTT1-THE-HOI-KHONG-TOI · BV-QUANTT1-THE-GOC |
| client/src/components/ThongBao.jsx — nút × của viên bỏ thẻ (phép G17 của thu_TBXEP1 — bài cũ đổi, vòng sửa 4) | BV-QUANTT1-VIEN-AN |
| client/src/components/ViecNoi.jsx — dải Cần duyệt: hỏi TRƯỚC cả đã xem lẫn đi (A5, vòng 3) | BV-QUANTT1-DAI-VIEC · VS-QUANTT1-DAI-VIEC-XEM-TRUOC |
| client/src/pages/Kho/ThongTinKhach.jsx — thu gọn hỏi (A5) | BV-QUANTT1-THU-GON · VS-QUANTT1-THU-GON-KHONG-DONG |
| client/src/components/ThongTinMon.jsx — form ghi sổ chưa lưu, gốc sau Lưu, thứ tự tích không tính (A5) | BV-QUANTT1-FORM-SO · VS-QUANTT1-FORM-GOC-SAU-LUU · BV-QUANTT1-THU-TU-TICH |
| client/src/components/ThanhLuu.jsx useChuaLuu — beforeunload (A5 rời trang) | BV-QUANTT1-BEFOREUNLOAD |
| client/src/pages/Kho/SanPham.jsx — nút lui món đọc sổ (A5 chuyển món) | BV-QUANTT1-LUI-MON · VS-QUANTT1-LUI-MON-DI-LUON |
| client/src/components/NutLui.jsx — nút ← hỏi (A5 rời trang) | BV-QUANTT1-NUTLUI · VS-QUANTT1-NUTLUI-DI-LUON |
| client/src/pages/Settings.jsx — đổi thẻ hỏi bằng HopHoi (A5 hộp mới) | BV-QUANTT1-DOI-THE · VS-QUANTT1-DOI-THE-BO-ELSE · VS-QUANTT1-DOI-THE-KHONG-DOI |
| client/src/components/Layout.jsx — menu chính (thanh trái, thanh đáy), Màn khách, Đăng xuất hỏi (A5) | BV-QUANTT1-MENU-TRAI · BV-QUANTT1-MENU-DAY · BV-QUANTT1-MAN-KHACH · BV-QUANTT1-DANG-XUAT · BV-QUANTT1-HOP-MENU |
| client/src/components/Layout.jsx — mục màn đang đứng không hỏi; Đăng xuất đóng ngăn kéo; hộp đăng ký làm hộp chung (A5, vòng 2) | VS-QUANTT1-CUNG-MAN · BV-QUANTT1-THOAT-DONG-KEO · VS-QUANTT1-HOP-MENU-CAM · BV-QUANTT1-HOI-CHUNG |
| client/src/pages/Settings.jsx — hộp nằm ở thẻ Giờ mở cửa (A1) | BV-QUANTT1-HOP-O-WEB-CAI-DAT |
| client/src/pages/CaiDat/ThongTinQuan.jsx — tên luôn in, nút "Dùng theo", sổ chưa lưu (A1–A3, A5) | BV-QUANTT1-TEN-LUON-IN · VS-QUANTT1-DUNG-THEO-RONG · BV-QUANTT1-SO-THONG-TIN-QUAN · BV-QUANTT1-LUU-NAP-LAI (Lưu xong hết chưa lưu) · BV-QUANTT1-TICH-WEB (bấm tích web) |
| HOP_DONG_API_KH.md — v45 (A4) | BV-QUANTT1-HD-MAY-DOC · BV-QUANTT1-HD-PHIEN-BAN · BV-QUANTT1-HD-GHI-CHU |

Đủ 76 tên: BV-QUANTT1-EMAIL, VS-QUANTT1-EMAIL-BO-TRAN, BV-QUANTT1-TRAN, VS-QUANTT1-TRAN-LECH-MOT, BV-QUANTT1-BAN-DO, VS-QUANTT1-TRAN-TREN-CHU-GO, BV-QUANTT1-TEN-O, BV-QUANTT1-KIEU-CHU, VS-QUANTT1-EMAIL-SO-CUNG, VS-QUANTT1-BAN-DO-HTTP, VS-QUANTT1-BAN-DO-DUOI, VS-QUANTT1-BAN-DO-MAPSX, VS-QUANTT1-BAN-DO-USER, BV-QUANTT1-CO-WEB, VS-QUANTT1-CO-WEB-TRUONG-LA, VS-QUANTT1-CO-WEB-IN, BV-QUANTT1-GOI-KIEM, BV-QUANTT1-SACH, BV-QUANTT1-AN-WEB, VS-QUANTT1-AN-WEB-MAC-DINH, BV-QUANTT1-KHOA-BAN-DO, VS-QUANTT1-QUAN-ROUTE, BV-QUANTT1-XOA-NULL, VS-QUANTT1-XOA-MOI-NULL, VS-QUANTT1-HD-CO-TEN, VS-QUANTT1-HD-CO-THU-HAI, BV-QUANTT1-CHU-RIENG-DOCCHU, VS-QUANTT1-CHU-RIENG-THO, VS-QUANTT1-WEB-DAO, BV-QUANTT1-COTHAYDOI-GOC, VS-QUANTT1-HOI-VAN-DI, BV-QUANTT1-CHAN-LINK, VS-QUANTT1-CHAN-LINK-KHONG-CHAN, VS-QUANTT1-CHAN-LINK-LUON-CHAN, VS-QUANTT1-HOI-CHUNG-MAC-DINH, BV-QUANTT1-HOI-TRUOC, BV-QUANTT1-THU-GON, VS-QUANTT1-THU-GON-KHONG-DONG, BV-QUANTT1-THU-TU-TICH, BV-QUANTT1-FORM-SO, VS-QUANTT1-FORM-GOC-SAU-LUU, BV-QUANTT1-BEFOREUNLOAD, BV-QUANTT1-LUI-MON, VS-QUANTT1-LUI-MON-DI-LUON, BV-QUANTT1-NUTLUI, VS-QUANTT1-NUTLUI-DI-LUON, BV-QUANTT1-DOI-THE, VS-QUANTT1-DOI-THE-BO-ELSE, VS-QUANTT1-DOI-THE-KHONG-DOI, BV-QUANTT1-MENU-TRAI, BV-QUANTT1-MENU-DAY, BV-QUANTT1-MAN-KHACH, BV-QUANTT1-DANG-XUAT, VS-QUANTT1-CUNG-MAN, BV-QUANTT1-THOAT-DONG-KEO, VS-QUANTT1-HOP-MENU-CAM, BV-QUANTT1-HOI-CHUNG, BV-QUANTT1-THONG-BAO, BV-QUANTT1-THE-HOI, VS-QUANTT1-THE-HOI-SAU, VS-QUANTT1-THE-HOI-KHONG-TOI, BV-QUANTT1-THE-GOC, BV-QUANTT1-VIEN-AN, BV-QUANTT1-DAI-VIEC, VS-QUANTT1-DAI-VIEC-XEM-TRUOC, BV-QUANTT1-LUU-NAP-LAI, BV-QUANTT1-TICH-WEB, BV-QUANTT1-TRAM-IN, BV-QUANTT1-HOP-MENU, BV-QUANTT1-TEN-LUON-IN, VS-QUANTT1-DUNG-THEO-RONG, BV-QUANTT1-SO-THONG-TIN-QUAN, BV-QUANTT1-HOP-O-WEB-CAI-DAT, BV-QUANTT1-HD-MAY-DOC, BV-QUANTT1-HD-PHIEN-BAN, BV-QUANTT1-HD-GHI-CHU.

## Kiểm (bước 6)

- `npm test -- --day-du` ở 0390e726: PASS 209 · FAIL 1 — `✗ cong_cu/thu_BAO1b.js C5 Settings.doiThe hỏi lại khi coChuaLuu()`: bài cũ khoá
  `window.confirm`, phiếu A5 đổi sang hộp HopHoi → bài SỬA theo LUAT §6.8 (ccf10348): đỏ trên gốc (128/1), xanh trên code mới (129/0),
  thêm `SỐ CA` + bằng chứng (81ec6611). Không nới bài. C5 hiện (sau vòng sửa 3, thu_BAO1b.js:102) đòi `import { diHoacHoi } from '../utils/chuaLuu'` +
  thân `doiThe` có đúng `if (t !== tab) diHoacHoi(di); else di();` (hộp hỏi chung của Layout — Settings.jsx đã bỏ `hoiThe` + HopHoi riêng).

## Soát độc lập (/ra-soat) — vòng 1 (agent soát, ở HEAD 3c2b0b58; lần chạy đầu bị khởi động lại máy cắt ngang → chạy lại)

```
KHÔNG ĐẠT

Tóm tắt: không có lỗi nào chạm tới tiền và cổng /api/kh không lộ dữ liệu. Phiếu vẫn chưa đạt vì hai chỗ. (1) Nghiệm thu A5 "rời trang thì hỏi" mới làm được một phần: bấm menu chính (thanh trái trên máy tính, thanh đáy trên điện thoại) vẫn rời màn mà không hỏi, nên thay đổi chưa lưu mất im lặng. Layout.jsx nằm TRONG Phạm vi. (2) Bài thử của chỗ "đổi thẻ Cài đặt" chỉ dò chuỗi, nên một đột biến "hỏi nhưng vẫn đổi thẻ ngay" vẫn qua: mình đã chạy thử, kết quả SỐNG.

LỖI TÌM ĐƯỢC:
- client/src/components/Layout.jsx:68-79 (NavLink thanh trái) và :262-270 (NavLink thanh đáy điện thoại) — không đọc `coChuaLuu()`. Đang sửa mô tả món hoặc hộp Thông tin quán mà bấm menu thì rời màn không hỏi, thay đổi mất. Nút ← của Kho có `chiDienThoai` (Kho/index.jsx:134) nên trên máy tính không hiện; khi đó menu là lối ra chính. Phiếu A5 ghi "rời trang → hộp", và thao tác thử tay A7 "sửa mô tả món rồi bấm ra" rất dễ là bấm thanh đáy. — K4 (đường song song của NutLui)
- viec/QUAN-TT-1/trang_thai.md:24+30 — dòng về Layout nằm dưới tiêu đề "Phát hiện (không sửa — ngoài Phạm vi / phiếu cấm)". Thật ra Layout.jsx nằm trong Phạm vi (`client/src/components/**/*.jsx`, phieu.md:51), và mục KHÔNG làm (phieu.md:41) không cấm nó. Lý do không sửa là sai. — K1
- cong_cu/thu_QUANTT1.js:377 (F5) và cong_cu/thu_BAO1b.js C5 chỉ dò chuỗi trong `doiThe`. Mình chạy đột biến ở thư mục nháp: client/src/pages/Settings.jsx:250 bỏ chữ `else` (hộp hiện ra nhưng thẻ vẫn đổi ngay). Kết quả thu_QUANTT1 108/0 xanh, thu_BAO1b C5 xanh, tức đột biến SỐNG. F3 (dòng 364, `lui` của SanPham) cùng khuôn: chỉ khớp tiền tố regex, phần sau đổi gì cũng không bắt. NutLui thì được thử bằng hành vi thật (F4 + VS-NUTLUI-DI-LUON); Settings và SanPham thì không. — K3
- server/utils/thongTinQuan.js:36+40 — trần 500 kiểm trên chữ GỐC, nhưng thứ được lưu là `u.href` đã mã hoá. Mình đo: `https://www.google.com/maps/place/Tứ+Quý` dài 40 ký tự khi gõ, lưu thành 53. Một link có dấu dài gần trần sẽ lưu thành hơn 500. Vì `thanLuuQuan` (client/src/utils/thongTinQuan.js:32) lần lưu nào cũng gửi lại cả 6 ô, sau đó bấm "Lưu thông tin quán" sẽ luôn bị 400 QUA_DAI, kể cả khi chỉ sửa SĐT (luồng hợp lệ bị chặn oan). Hợp đồng (HOP_DONG_API_KH.md:79 "≤ 500 ký tự") cũng sai với dữ liệu lưu. Nên kiểm độ dài trên giá trị đã chuẩn. — K5
- server/utils/thongTinQuan.js:36 — lời lỗi "Ô này tối đa N ký tự" không nói ô nào. Hộp lưu 6 ô cùng lúc và lỗi hiện ở cuối hộp (ThongTinQuan.jsx:34 → LoiO), nên chủ quán không biết phải sửa ô nào. Nên nêu tên ô (đã có nhãn ở O_QUAN, hoặc thêm tên vào TRAN_QUAN). — K5 (lỗi dùng nhẹ)
- server/utils/thongTinQuan.js:43 — `k.slice(...) in KHOA_QUAN` đi theo cả prototype: `store_web_an_toString` / `store_web_an_constructor` = '1' lọt qua phép kiểm cờ và ghi khoá rác vào pos_settings. Mình đã thử bằng node: `'toString' in {ten:1}` cho `true`. Nên dùng `Object.hasOwn`. Chỉ người có manage_settings mới gửi được, nên nhẹ. — K4 (cổng chép lỗ của `in`)
- server/utils/thongTinQuan.js:35 — số 120 viết cứng trong lời lỗi. Hằng `hoSoKhach.TOI_DA.EMAIL` đã có, routes/kh/loi.js:63 dùng nó. Trái luật "không viết số cứng" (CLAUDE.md §6). — K6
- client/src/utils/chuaLuu.js:7 + client/src/components/ThongTinMon.jsx:99 — `coThayDoi` so bằng JSON.stringify, trong khi `bat` thêm mã vào CUỐI mảng. Bỏ tích rồi tích lại một nhu cầu thì thứ tự đổi, nên báo "chưa lưu" dù nội dung y hệt, và hộp hỏi hiện oan. Nhẹ. — K5
- cong_cu/thu_QUANTT1.js:215 (A4b) — tên ca ghi "số / mảng" nhưng chỉ gửi mảng. Cả 41 đột biến không có cái nào cho phép chặn `typeof !== 'string'` (thongTinQuan.js:33). — K3 (tên ca nói một đằng, kiểm một nẻo)

NGHI NGỜ:
- Link Google Maps dạng `google.com.vn/maps` / `www.google.com.vn/maps` (Google hay chuyển sang khi ở Việt Nam) bị BAN_DO_SAI. Làm vậy là đúng danh sách tên miền của phiếu (phieu.md:18), nên mình không tính là lỗi. Đề nghị ghi Phát hiện để chủ quán quyết.
- Settings.jsx:98: đổi `?the=` qua URL (nút Lùi của trình duyệt, nút ở Quản lý) gọi `setTab` mà không hỏi. Đường này có từ trước, cùng khuôn với Layout.
- client/src/pages/CaiDat/HangThe.jsx:99 vẫn dùng `window.confirm` để hỏi "Còn thay đổi chưa lưu", và đang có trong dist. Ngoài A5 (phiếu chỉ nói khối mô tả và hộp Thông tin quán), nên chỉ nên ghi Phát hiện.
- ThongTinQuan.jsx:34: lưu thành công nhưng `tai()` sau đó lỗi thì goc/v không được đặt lại, hộp vẫn báo "chưa lưu" kèm lời "Chưa tải được". Ít gặp.
- trang_thai.md:35 ghi bảng đột biến chạy ở HEAD a8c27868. Sau đó code dưới thử không đổi (chỉ dot_bien.py thêm thu_BAO1b vào --cay-goc, và sửa thu_BAO1b), nhưng chưa chạy lại ở HEAD 3c2b0b58 (A19).

Các mục soát:
1. K3: bài đỏ trên gốc (bang_chung_do.txt: 19 đạt · 53 hỏng; HOPDONG_KH 186/1; ANHAPP1 87/1; BAO1b 128/1). Ở HEAD mình chạy được 108/0. Phần máy chủ và hàm thuần đều kiểm hành vi thật qua HTTP + docChu, kiểm mẫu nguy hiểm vắng mặt (E1: thongTinQuan có mặt và `zalo: null` vắng mặt), nên marker suông không làm xanh được. Điểm yếu là F3, F5, G5 chỉ dò chuỗi; F5 đã có đột biến SỐNG như trên.
2. K4: grep `coChuaLuu|datChuaLuu|useChuaLuu` thấy 7 file đọc/ghi sổ. Chưa xử lý: Layout NavLink (2 chỗ), Settings.jsx:98, HangThe.jsx:99. grep `store_name|store_address|store_phone`: mọi đường in đều đi qua docChu (dongHoaDon.js:13 import client hoaDon.js); InvoicePrint.jsx:244 đọc `store_email` vào invoice_config nhưng InvoicePreview không vẽ email (đã grep).
3. K5: các PUT /settings khác (Settings.jsx:370/410/445/548, 17 thẻ CaiDat/*) không gửi khoá store_* hay store_web_an_*, nên không đi qua phép kiểm mới. InvoiceSettings.jsx:366-372 ghi `invoice_an_*` dạng "true"/"false", khớp thanLuuQuan. null chỉ xoá đúng 2 khoá (có ca D2c). Quản lý có quyền thì lưu được (A5b). Luồng bị chặn oan: lưu lại hộp khi link đã chuẩn hoá dài hơn 500 (ở trên). Dữ liệu cũ trên production dài hơn trần (vd store_address > 200) cũng sẽ chặn lần lưu đầu: mình không đọc được production.
4. K1: chú thích settings.js ("docChu coi khoá có mặt, kể cả rỗng, là chữ riêng") đúng với hoaDon.js:59. Sai: tiêu đề Phát hiện về Layout; hợp đồng "≤ 500" cho ban_do.
5. Đường tiền: không trường tiền nào. Cờ `invoice_an_dia_chi` chỉ ảnh hưởng chữ in. PUT /settings giữ `checkPermission('manage_settings')` + chỉ owner/manager (settings.js:144, 153).
6. P1: src và dist đổi cùng commit 2a6615c1. index.html trỏ tới index-oxO1X64H.js / index-Dh6npHA2.css, và bundle có các chuỗi mới ("Chưa lưu — bỏ thay đổi?", "Dùng theo Thông tin quán", var(--vang-nhat)). Phép so băm dist (kiem_tra_truoc_khi_giao.js:319-323, --day-du) do phiên chính chạy.
8. Đơn giản:
   (a) Khái niệm "chưa lưu" nằm ở 3 file: thayDoiKho.js + utils/chuaLuu.js + components/HopChuaLuu.jsx. HopChuaLuu.jsx tên là "hộp" và có đuôi .jsx nhưng chỉ chứa một hook không có JSX. Nên gộp `useChuaLuu` vào thayDoiKho.js hoặc ThanhLuu.jsx (đã có đúng effect datChuaLuu ở ThanhLuu.jsx:10-13).
   (b) NutLui.jsx:12 (components/) import HopHoi từ pages/Kho, tức ngược tầng. Nên dời HopHoi sang components/ khi chạm tới.
   (c) ThongTinKhach giữ thêm state coDoi qua onDoi song song với sổ chung. Chấp nhận được (cần tách khỏi 'kho-mon'), nhưng có thể đọc thẳng sổ theo id 'thong-tin-mon'.

NGHIỆM THU: tính trên A1–A5: 4/5 có bằng chứng.
- A1 có: thu_QUANTT1 A1–A7, G1, G1b, E0, H1.
- A2 có: B1–B5, C0–C3, G1c–G1g.
- A3 có: D1–D2d, G3–G3c.
- A4 có: thu_HOPDONG_KH ca v45 + I2, E1, B5, thu_ANHAPP1 B4j.
- A5 THIẾU: còn thiếu "rời trang" qua menu chính Layout. Thu gọn (F1), nút ←, đóng trang (F2b, F4) đã có. Đổi thẻ (F5) và chuyển món (F3) chỉ dò chuỗi.
- A6: bài đỏ trên gốc + 41 đột biến đã có. `npm test` / `--day-du` ở HEAD chưa có kết quả trong hồ sơ (phiên chính đang chạy). /ra-soat và cong.js chay chờ bước sau.
- A7 chờ bước sau.
Mục thiếu: A5.

CHƯA SOÁT ĐƯỢC:
- Kết quả `npm test -- --day-du` và phép so băm dist ở HEAD (không chạy theo yêu cầu).
- Dữ liệu store_* thật trên production (độ dài hiện có so với trần mới).
- Hành vi CSS và hộp HopHoi trên trình duyệt thật (bài thử dựng màn bằng hook giả).
- Chưa chạy lại bộ 41 đột biến ở HEAD; chỉ chạy 1 đột biến tự dựng ở thư mục nháp.

BÀI HỌC:
- KHOÁ: mỗi chỗ chặn ở giao diện có đột biến "hỏi nhưng vẫn làm" (VS-...-DI-LUON) cho TỪNG đường hỏi, không chỉ cho NutLui. Bài thử Settings `doiThe` và SanPham `lui` phải dựng màn chạy hành vi thật như F4, không dò regex.
- KHOÁ: phép trần độ dài kiểm trên giá trị SẼ LƯU (sau chuẩn hoá), kèm ca "lưu lại giá trị đã lưu → 200".
- NGUYÊN TẮC (K4): sổ "chưa lưu" hứa theo ĐỐI TƯỢNG ("rời trang"), nên phải liệt kê mọi lối rời màn (NutLui, NavLink thanh trái, thanh đáy, đổi ?the=, beforeunload) trước khi chọn chỗ vá. Ghi "ngoài Phạm vi" thì phải dò lại đúng glob của phiếu.
- NGUYÊN TẮC (K4): kiểm khoá thuộc danh sách thì dùng `Object.hasOwn`, không dùng `in`.
```

### Vòng sửa 1 (đã làm)
| Lỗi vòng 1 | Sửa | Ca thử (đỏ trước vá — bang_chung_do.txt) | Đột biến |
|---|---|---|---|
| Menu chính không hỏi (A5) | `utils/chuaLuu.js` `chanLink` / `diHoacHoi`; `Layout.jsx` 2 NavLink + Màn khách + Đăng xuất + `<HopHoi>` | E5d–E5f, F6, F6b | BV-QUANTT1-CHAN-LINK · VS-QUANTT1-CHAN-LINK-KHONG-CHAN · VS-QUANTT1-CHAN-LINK-LUON-CHAN · BV-QUANTT1-MENU-TRAI · BV-QUANTT1-MENU-DAY · BV-QUANTT1-MAN-KHACH · BV-QUANTT1-DANG-XUAT · BV-QUANTT1-HOP-MENU |
| Phát hiện ghi sai "ngoài Phạm vi" | gạch dòng cũ, ghi lý do (K1) | — | — |
| doiThe / lui chỉ dò chuỗi | logic hỏi dồn vào `diHoacHoi` (thử HÀNH VI ở E5–E5c); doiThe một dòng `if (t !== tab) diHoacHoi(di, setHoiThe); else di();` (vòng sửa 3 đổi thành `diHoacHoi(di)` — hộp chung) khoá đủ câu; F3 khoá cả câu `lui` | E5, E5b, E5c, F5, F3 | VS-QUANTT1-HOI-VAN-DI · VS-QUANTT1-DOI-THE-BO-ELSE · VS-QUANTT1-LUI-MON-DI-LUON · VS-QUANTT1-NUTLUI-DI-LUON |
| Trần link kiểm trên chữ gõ | chuẩn hoá trước, kiểm trần trên giá trị sẽ lưu | A4c (đỏ), A4d (K5 lưu lại) | VS-QUANTT1-TRAN-TREN-CHU-GO |
| Lời lỗi không nêu ô | `TEN_O` → "Địa chỉ quán tối đa 200 ký tự" | A4e | BV-QUANTT1-TEN-O |
| `in` lọt toString | `Object.hasOwn` | A6 (toString) | VS-QUANTT1-CO-WEB-IN |
| Số 120 viết cứng | `TOI_DA.EMAIL` | E4 | VS-QUANTT1-EMAIL-SO-CUNG |
| Thứ tự tích báo chưa lưu oan | so bản đã sắp (`giaTriForm` + `coDoi`) | F2d | BV-QUANTT1-THU-TU-TICH |
| A4b chỉ thử mảng | thêm số 123 + mã `CAI_DAT_KHONG_HOP_LE` | A4b | BV-QUANTT1-KIEU-CHU |
| Đơn giản (a) HopChuaLuu.jsx | `useChuaLuu` dời vào `ThanhLuu.jsx`, xoá file | F2b (beforeunload) | BV-QUANTT1-BEFOREUNLOAD |
| Nghi ngờ (Settings `?the=`, HangThe confirm, google.com.vn, tai() lỗi, HopHoi ngược tầng) | ghi `## Phát hiện` | — | — |

Kiểm sau vòng 1: `npm test -- --day-du` ở 4c74a173 → **PASS 210 · FAIL 0 · CẢNH BÁO 1** (`packages.js:196` route GET có lệnh ghi — có từ trước, không thuộc việc này).
Đột biến ở 80310fae: **TỔNG 58 đột biến · BẮT 58 · SỐNG 0 · HỎNG 0 · LẠC 0** (đối chứng xanh: thu_HOPDONG_KH 187/0 · thu_QUANTT1 122/0).

## Soát độc lập (/ra-soat) — vòng 2 (agent soát mới, ở HEAD sau vòng sửa 1)

```
KHÔNG ĐẠT

Tóm tắt: 9 lỗi vòng 1 đều đã được vá, và phần máy chủ (trần link tính trên dạng sẽ lưu, lời lỗi nêu tên ô, `Object.hasOwn`, `TOI_DA.EMAIL`) đúng và có ca thử hành vi. Phiếu vẫn chưa đạt vì 5 lỗi NHẸ, không lỗi nào đụng tiền / điểm / ví hay lộ thông tin. Ba lỗi nằm ở phần mới thêm của vòng 1 (A5 — các lối rời màn):
- vẫn còn 3 lối rời màn không hỏi;
- trên điện thoại, hộp hỏi khi bấm Đăng xuất bị ngăn kéo menu che mất;
- bấm lại mục menu của chính màn đang đứng thì hỏi oan.
Bài thử Settings / Layout vẫn chỉ dò chuỗi: mình dựng 2 đột biến hành vi ở thư mục nháp và cả hai SỐNG.

LỖI TÌM ĐƯỢC:
- NHẸ · K4 (A5 vá nửa vời — cùng khuôn với lỗi 1 vòng 1). Ba lối rời màn trong Layout vẫn đi thẳng, không đọc `coChuaLuu()`:
  (a) client/src/components/ViecNoi.jsx:68 — dải "Cần duyệt…" gọi `navigate('/viec')`.
  (b) client/src/components/ThanhTramIn.jsx:46 — nút "Trạm in" gọi `navigate('/tram-in')`.
  (c) client/src/components/ThongBao.jsx:44, :66 (thẻ nổi / viên) và :142 (danh sách chuông) gọi `moThe` / `moToi(x, navigate)`. Hai hàm này ở thongBaoKho.js:156-158, đích là `toi` = '/don-app' (utils/donAppDai.js:29) hoặc DUONG_MO của chuyến giao (utils/shipBao.js:27).
  Hệ quả: chủ quán đang sửa hộp Thông tin quán hoặc mô tả món, có đơn App mới tới, chạm vào thẻ thông báo là mất thay đổi, không hỏi. Cả 3 file nằm trong Phạm vi (`client/src/components/**/*.jsx`). Mục Phát hiện trong trang_thai.md cũng không liệt kê 3 lối này — chưa làm đúng bài học vòng 1 "liệt kê mọi lối rời màn".
- NHẸ · K7/K5 (lỗi mới của vòng 1). client/src/components/Layout.jsx:90 — nút Đăng xuất trong ngăn kéo điện thoại gọi `dangXuat` mà không đóng ngăn kéo (các mục khác gọi `chon?.()` ở :63 / :75). Hộp HopHoi (Layout.jsx:292) dùng lớp `.kho-hop-nen` có z-index 60 (client/src/pages/Kho/kho.css:78), còn `.mobile-menu-overlay` có z-index 2000 (client/src/index.css:856). Vì vậy trên điện thoại, khi còn thay đổi chưa lưu mà bấm Đăng xuất, hộp hỏi nằm KHUẤT dưới ngăn kéo: bấm mà như không có gì xảy ra. Cách sửa gọn: `onClick={() => { chon?.(); dangXuat(); }}`.
- NHẸ · K5 (hỏi oan luồng hợp lệ — lỗi mới). Layout.jsx:184 `chanRoi` chặn cả NavLink trỏ tới đúng màn đang đứng. Ví dụ: đang ở /kho, món đang sửa dở, bấm "Kho". Hộp nói "Đi tiếp thì các thay đổi sẽ mất". Bấm [Bỏ thay đổi] thì `navigate('/kho')` chỉ đẩy thêm một mục lịch sử: Kho không dựng lại (Kho/index.jsx:76 chỉ đọc `?muc` lúc đầu; ErrorBoundary đặt key theo pathname ở Layout.jsx:254), thay đổi vẫn còn, sổ vẫn bật. Trước bản vá, Link cùng đường thì replace và không làm gì (react-router 7.11 useLinkClickHandler: `replace = createPath(location) === createPath(path)`). Cách sửa: chỉ chặn khi `to !== location.pathname`.
- NHẸ · K3 (lỗi 3 vòng 1 mới vá một phần). F5 (cong_cu/thu_QUANTT1.js:376-378), F6 / F6b (:381-390), F3 (:364) và thu_BAO1b C5 vẫn chỉ dò regex đúng câu chữ. Các đột biến BV-/VS-…DOI-THE, MENU-*, DANG-XUAT, HOP-MENU (dot_bien.py:83-89) sửa ĐÚNG chuỗi mà regex neo, nên tất nhiên bị bắt. Mình dựng 2 đột biến đổi hành vi nhưng giữ nguyên chuỗi neo, trong bản chép ở thư mục nháp (không đụng kho), chạy `thu_QUANTT1.js` → 122 đạt · 0 hỏng, tức SỐNG:
  (1) Settings.jsx:248 `const di = () => { sau(); };` — bấm [Bỏ thay đổi] mà không đổi thẻ;
  (2) Layout.jsx:183 `setHoiRoi` thành hàm rỗng — khi còn chưa lưu, menu bị chặn im lặng, không có hộp, người dùng kẹt.
  Nên dựng Layout bằng `chayMan` (khuôn F4 NutLui) để thử bấm NavLink / Đăng xuất / Màn khách bằng hành vi thật.
- NHẸ · K1. Layout.jsx:29-31: chú thích "GIAO-DIEN-5: nút ← của màn con biết màn đứng ngay trước" bị dời khỏi dòng import `useGhiDuongTruoc` (:29), sang dòng `import HopHoi` (:31). Chú thích hiện nói sai về dòng nó đứng.
- NHẸ · K4 (đồng bộ hợp đồng). HOP_DONG_API_KH.md:5 — dòng DOC_TU_CODE không thêm `QUAN-TT-1 (utils/thongTinQuan.js)`, trong khi `/quan` nay đọc từ file đó; các việc trước (WALLET-2, ANH-APP-1…) đều có ghi. Grep `thongTinQuan` trong hợp đồng chỉ ra 1 chỗ, ở nhật ký v45.

NGHI NGỜ:
- server/utils/thongTinQuan.js:37 kiểm email bằng `chuanEmail` (hàm này đổi sang chữ thường — hoSoKhach.js:20) nhưng lại lưu `v` nguyên chữ hoa / thường như gõ. Chú thích dòng 7 ghi "cùng luật với email khách", mà email khách thì lưu chữ thường. Phiếu không đòi, nên chưa tính là lỗi.
- Bảng trang_thai.md ghi "58 đột biến · BẮT 58" ở 80310fae. Phiên chính đang chạy lại, nên mình không chạy và không xác nhận được.
- Đơn giản (mục 8):
  (a) server/utils/thongTinQuan.js:9-11 có 3 bảng song song cùng khoá theo trường (KHOA_QUAN, TRAN_QUAN, TEN_O). Gộp thành một bảng `{ khoa, tran, ten }` mỗi trường thì đúng "một nguồn" hơn.
  (b) ThanhLuu.jsx:25-28 lặp lại effect của `useChuaLuu` (:15-21) mà bỏ beforeunload. Dùng chung được, nhưng sẽ thêm beforeunload cho mọi thẻ dùng ThanhLuu (đổi hành vi ngoài phiếu) → chỉ ghi lại.
  (c) ThongTinKhach.jsx:19 giữ state `coDoi` song song với sổ chung (vòng 1 đã nêu, vẫn để).
  (d) Layout / NutLui / Settings nhập HopHoi từ pages/Kho, tức ngược tầng (đã ghi Phát hiện).

NGHIỆM THU: 4/5 mục A1–A5 có bằng chứng đủ · mục thiếu: A5 (một phần)
- A1 có: thu_QUANTT1 A1–A7 (gồm A4c, A4d, A4e, A6 toString), G1, G1b, G5, E0, H1. Máy chủ: settings.js:269-272 gọi kiemCaiDat trước vòng ghi.
- A2 có: B1–B5 (choWeb ở thongTinQuan.js:54-58), C0–C3, G1c–G1g.
- A3 có: D1–D2d (null chỉ xoá 2 khoá — settings.js:280), G3–G3c.
- A4 có: thu_HOPDONG_KH ca v45 + I2, E1, B5, thu_ANHAPP1 B4j (danh sách trắng thêm ban_do, vẫn so bằng). Thiếu nhỏ: DOC_TU_CODE (xem trên).
- A5 thiếu một phần. Đã có: thu gọn (F1), form ghi sổ + beforeunload (F2–F2d), nút ← (F4, hành vi thật), hàm diHoacHoi / chanLink (E5–E5f, hành vi thật), menu chính / Màn khách / Đăng xuất (F6, F6b, chỉ dò chuỗi). Còn thiếu: 3 lối thông báo / dải / Trạm in; hộp Đăng xuất bị che trên điện thoại; hỏi oan khi bấm lại mục menu đang đứng.
- A6: bằng chứng đỏ trên gốc có (bang_chung_do.txt: chạy lại cây gốc ad36e89 → 19 đạt · 60 hỏng; HOPDONG 186/1; ANHAPP1 87/1; BAO1b 128/1). SỐ CA 122/187/88/129. `npm test --day-du` PASS 210 theo phiên chính. Đột biến: 58 theo hồ sơ, nhưng F3/F5/F6/C5 dò chuỗi (2 đột biến hành vi SỐNG, xem trên). Phần "cong.js chay ĐẠT": chờ bước sau.
- A7: chờ bước sau.
- Từng lỗi vòng 1:
  (1) menu chính — vá rồi, nhưng có lỗi mới và còn sót lối (xem trên);
  (2) trang_thai — đã gạch, sửa đúng;
  (3) dò chuỗi — vá một phần;
  (4) trần trên dạng lưu — đúng: thongTinQuan.js:39-43 + A4c/A4d;
  (5) TEN_O — đúng: :11, :43, A4e;
  (6) hasOwn — đúng: :47-48, A6 toString;
  (7) TOI_DA.EMAIL — đúng: :37, E4;
  (8) sắp xếp trước khi so — đúng: ThongTinMon.jsx:76, :85, F2d;
  (9) A4b thử cả số 123 lẫn mảng — đúng: thu_QUANTT1.js:213-215.
- Đường tiền (mục 5): không có trường tiền nào. PUT /settings giữ `checkPermission('manage_settings')` + chỉ owner/manager (settings.js:144, :153). /api/kh/quan chỉ trả 6 trường, cờ web không lộ ra ngoài.
- K5 (mục 3), các luồng mình đã liệt kê:
  - mọi chỗ khác gọi PUT /settings (grep 25 chỗ; InvoiceSettings.jsx:353 chỉ gửi `invoice_config` / `invoice_chu_*` / `invoice_an_*`) đều không gửi `store_*` → không đi qua phép kiểm mới;
  - ô trống: lưu được (A2c);
  - lưu lại link đã chuẩn hoá: 200 (A4d);
  - quản lý có quyền: 200 (A5b);
  - null cho khoá khác: không xoá (D2c).
  Luồng bị hỏi oan duy nhất: NavLink tới màn đang đứng.
- P1 (mục 6): commit cuối đụng client/src (c5f27710) cũng là commit cuối đụng client/dist. index.html trỏ tới index-Dit1xEMv.js. Bundle có "Chưa lưu — bỏ thay đổi?", "Thông tin quán · Giờ mở cửa", "địa chỉ + SĐT in chung một dòng", "thong-tin-quan", "thong-tin-mon". Phép so băm (`--day-du`) do phiên chính chạy.

CHƯA SOÁT ĐƯỢC:
- Chưa chạy bộ 58 đột biến, chưa chạy `npm test --day-du` (theo yêu cầu). Chỉ chạy bài thử một lần trên bản chép có 2 đột biến tự dựng, ở /tmp/claude-0/s/581996986677/scratchpad/sb (ngoài kho).
- Hiển thị thật trên trình duyệt / điện thoại: lớp chồng z-index và hộp HopHoi. Lỗi bị che chỉ suy ra từ CSS (kho.css:78 so với index.css:856), chưa nhìn tận mắt.
- Dữ liệu store_* thật trên production (độ dài so với trần mới).
- Các dòng `toi` của thẻ thông báo khác ngoài đơn App và chuyến giao (thongBaoKho.js:171 nhận `toi` tự do từ nơi gọi): chưa liệt kê hết nơi gọi.

BÀI HỌC:
- KHOÁ: một phép tự động (người gác hoặc bài thử) liệt kê mọi lời gọi `navigate(` / `<NavLink` / `<Link` / `moToi(` trong client/src/components, và đòi mỗi chỗ đi qua `diHoacHoi` / `chanLink` (hoặc nằm trong danh sách miễn có ghi lý do). Đây là cách bịt khuôn "liệt kê lối rời màn" bằng máy, thay cho lời dặn.
- KHOÁ: chỗ chặn giao diện dựng màn chạy hành vi (chayMan) thay cho regex câu chữ. Đột biến phải sửa NGOÀI chuỗi mà bài thử neo (ví dụ bỏ `setTab` trong `di`, vô hiệu hoá `setHoiRoi`). Đột biến chỉ sửa đúng chuỗi bị neo thì luôn "BẮT" — xanh oan kiểu K3.
- NGUYÊN TẮC (K5): chặn Link / NavLink để hỏi thì loại trừ trường hợp trỏ tới màn đang đứng — navigate cùng đường không dựng lại màn, nên lời "thay đổi sẽ mất" là sai.
- NGUYÊN TẮC (K7): hộp hỏi mở ra từ bên trong một lớp phủ (ngăn kéo menu) thì phải đóng lớp phủ trước, hoặc hộp phải có z-index cao hơn nó. Kiểm z-index của hộp so với mọi lớp phủ đang mở.
- NGUYÊN TẮC (K1): dời hay thêm một dòng import thì kiểm chú thích cuối dòng có đi theo đúng dòng không.
```

### Vòng sửa 2 (đã làm)
| Lỗi vòng 2 | Sửa | Ca thử (đỏ trước vá — bang_chung_do.txt) | Đột biến |
|---|---|---|---|
| 3 lối rời màn còn sót (thẻ thông báo / chuông, dải Cần duyệt, Trạm in) | `utils/chuaLuu.js` hộp DÙNG CHUNG (`dangKyHoi`, Layout đăng ký) + `hoiTruoc(navigate)`; ThongBao.jsx (3 chỗ), ViecNoi.jsx, ThanhTramIn.jsx: `const navigate = hoiTruoc(useNavigate());` — tên `navigate` giữ nguyên nên bài cũ TBXEP1 / P17 không đổi | E5g–E5i (hành vi), F6c (KHOÁ K4: mọi `useNavigate()` trong components/*.jsx qua hoiTruoc trừ Layout / NutLui có lý do; không `<Link`), F6b | VS-QUANTT1-HOI-CHUNG-MAC-DINH · BV-QUANTT1-HOI-TRUOC · BV-QUANTT1-HOI-CHUNG · BV-QUANTT1-THONG-BAO · BV-QUANTT1-DAI-VIEC · BV-QUANTT1-TRAM-IN |
| Hộp Đăng xuất bị ngăn kéo che | nút Đăng xuất gọi `chon?.()` (đóng ngăn kéo) rồi mới `dangXuat()` | F7f, F7g (Layout dựng thật) | BV-QUANTT1-THOAT-DONG-KEO |
| Hỏi oan mục của màn đang đứng | `chanRoi` chỉ chặn khi `to !== location.pathname` | F7d | VS-QUANTT1-CUNG-MAN |
| Bài Settings / Layout chỉ dò chuỗi; 2 đột biến hành vi SỐNG | F7a–F7i: dựng `Layout.jsx` thật bằng `chayMan` (giả thêm AuthContext, ThongBao, ViecNoi…), bấm NavLink trái / đáy, Đăng xuất, Màn khách; F5 khoá NGUYÊN thân `doiThe` (3 dòng) | F7a–F7i, F5 | VS-QUANTT1-HOP-MENU-CAM (đột biến (2) của người soát) · VS-QUANTT1-DOI-THE-KHONG-DOI (đột biến (1)) |
| Chú thích import lệch dòng (K1) | chú thích GIAO-DIEN-5 về lại dòng `useGhiDuongTruoc` | — | — |
| DOC_TU_CODE hợp đồng thiếu | thêm `QUAN-TT-1 (utils/thongTinQuan.js — GET /quan)` (không đổi cửa → không tăng PHIEN_BAN) | thu_HOPDONG_KH 187/0 | — |
| Nghi ngờ email chữ hoa / gộp 3 bảng / ThanhLuu dùng chung effect | không sửa: phiếu không đòi; gộp bảng đổi 4 chỗ gọi + bài thử E0; ThanhLuu đổi hành vi mọi thẻ — ghi `## Phát hiện` | — | — |

Giới hạn còn lại của F5: `Settings.jsx` (~2000 dòng, 17 thẻ) không dựng được bằng khung giả trong bài này → khoá NGUYÊN thân 3 dòng của `doiThe` + logic hỏi nằm trong `diHoacHoi` (E5–E5c thử hành vi). Đột biến hành vi (1) của người soát (`const di = () => { sau(); }`) nay BẮT.

### Kết quả sau vòng sửa 2

- `npm test -- --day-du` ở 96df127f: PASS 210 · FAIL 0 · CẢNH BÁO 1 (cảnh báo cũ `packages.js:196`, có từ trước). Bài riêng: thu_QUANTT1 135/0,
  thu_HOPDONG_KH 187/0, thu_TBXEP1 91/0, thu_CHUONGKEO1 40/0 (bài canh ThongBao / chuông — vẫn xanh sau khi bọc hoiTruoc).
- Đột biến ở e75b1561: TỔNG 68 · BẮT 68 · SỐNG 0 · HỎNG 0 · LẠC 0. Cây gốc chạy lại: cả 4 bài thoát 1 (bang_chung_do.txt).

## Soát độc lập (/ra-soat) — vòng 3 (agent soát mới, ở HEAD 2a95ca97 sau vòng sửa 2) — báo cáo nguyên văn

KHÔNG ĐẠT — cả 4 lỗi đều NHẸ, không có lỗi NẶNG. Không lỗi nào đụng tiền, điểm, ví, không lộ thông tin, không ngoài Phạm vi, không chạm file Cấm. Như vậy đủ điều kiện làm vòng sửa 4 ngay trong phiếu theo LUAT_XAY_APP §6.5.

Tóm tắt: mình kiểm lại trong code thì 15 lỗi của vòng 1 và vòng 2 đều đã sửa thật. Bộ kiểm đầy đủ ở HEAD 2a95ca97 (`node kiem_tra_truoc_khi_giao.js --day-du`) cho PASS 210 · FAIL 0 · CẢNH BÁO 1. Mình chạy 8/68 đột biến của `dot_bien.py`, BẮT cả 8. Còn lại 1 lỗi hành vi mới sinh ra từ vòng sửa 2: bấm thẻ thông báo hay dải "Cần duyệt" rồi chọn [Ở lại] thì thẻ / dải đó bị tắt luôn. Và 2 chỗ bài thử chưa khoá: mình dựng 2 đột biến hành vi trong thư mục nháp, cả 2 SỐNG.

LỖI TÌM ĐƯỢC:
- client/src/components/ThongBao.jsx:45 (TheGoc `mo = (t) => moThe(t, navigate)`) và :67 (Vien), kèm client/src/components/thongBaoKho.js:158 `moThe(t, dieuHuong) { boThe(t.id); moToi(t, dieuHuong); }` — `boThe` chạy NGAY, trước cổng hỏi của `hoiTruoc`. Thẻ đơn App và thẻ "duyệt" vốn đứng tới khi bấm (thongBaoKho.js:17 `LOAI_GIU = ['app', 'duyet']`). Vậy khi còn thay đổi chưa lưu, bấm thẻ → hộp hỏi hiện → chọn [Ở lại] thì thẻ vẫn mất mà không đi đâu.
  Cùng khuôn ở client/src/components/ViecNoi.jsx:69 `onClick={() => { viec.xemMoi(); navigate('/viec'); }}`: `xemMoi` đặt `moi = 0` trước khi hỏi, nên [Ở lại] làm dải "Cần duyệt: n yêu cầu mới" biến mất (ViecNoi.jsx:65 `if (!viec.moi && ...) return null`).
  Cách sửa: gói việc phụ vào cùng hàm `di`, ví dụ `diHoacHoi(() => { boThe(t.id); dieuHuongTran(t.toi); })` và `diHoacHoi(() => { viec.xemMoi(); dieuHuongTran('/viec'); })`. Thêm ca thử: [Ở lại] thì thẻ / dải vẫn còn.
  Khuôn K4/K5: một vị từ cho cả "có làm" và "làm" (BAN-HANG-1); luồng [Ở lại] mất thông báo. NHẸ.
- client/src/pages/CaiDat/ThongTinQuan.jsx:34 — chưa có ca nào khoá "Lưu xong thì hết chưa lưu" cho hộp Thông tin quán. Mình xoá `await tai();` ở :34 (bản sao nháp) → thu_QUANTT1 vẫn 135 đạt · 0 hỏng, tức SỐNG. Hậu quả nếu lỗi này xảy ra thật: Lưu xong vẫn báo "chưa lưu", rời đi bị hỏi oan. G2b/G2c (cong_cu/thu_QUANTT1.js:577–583) chỉ kiểm thân PUT. Đường song song FormThongTinMon thì đã có F2c + VS-QUANTT1-FORM-GOC-SAU-LUU, riêng hộp mới chưa có. A5 "đã Lưu → không hỏi" của hộp Thông tin quán vì vậy chưa có bằng chứng.
  Cần thêm: ca "Lưu → sổ 'thong-tin-quan' rỗng, nút Lưu mờ" + đột biến. Khuôn K3/K4. NHẸ.
- client/src/pages/CaiDat/ThongTinQuan.jsx:67 — tích "Hiện trên web" chưa được bấm thật trong bài nào. Mình đổi `onChange` thành `() => {}` → 135/0, SỐNG. G1c (thu_QUANTT1.js:563) chỉ đọc trạng thái lúc nạp. Giá trị `store_web_an_email: '1'` mà G2c thấy là lấy từ dữ liệu nạp vào, không phải do bấm. Đây là chức năng cốt lõi của A2 (bỏ tích = ẩn).
  Cần thêm: ca bấm tích ô Zalo → thân Lưu có `store_web_an_zalo: '1'`. Khuôn K3. NHẸ.
- client/src/components/NutLui.jsx:29,33–37 và client/src/pages/Settings.jsx:246–249,2040 — phức tạp hơn cần thiết. Mỗi chỗ tự giữ state + HopHoi riêng, trong khi Layout đã đăng ký hộp chung (Layout.jsx:184) và `diHoacHoi(di)` dùng hộp chung làm mặc định (chuaLuu.js:20). Hai màn này luôn nằm trong Layout, nên chỉ cần `diHoacHoi(ve)` / `diHoacHoi(di)`. Bỏ được 2 state, 2 HopHoi, và cả chỗ nhập HopHoi ngược tầng từ pages/Kho đã ghi ở Phát hiện. Bài F4 khi đó cần gọi `dangKyHoi` giả. Mục 8 (đơn giản). NHẸ.

NGHI NGỜ:
- Lời hỏi chưa đồng nhất cho cùng một tình huống. Phiếu A5 ghi "Chưa lưu — bỏ thay đổi?" [Ở lại] [Bỏ thay đổi]. Nhưng nút lui món (SanPham.jsx:180) vẫn dùng lời cũ "Chưa lưu thay đổi / Bỏ thay đổi, quay lại", và lời nói "Bạn đã sửa món này" kể cả khi chỗ sửa dở nằm ở khối mô tả web. Đổi tab Kho (Kho/index.jsx:121) cũng dùng lời cũ. Đây là hộp có sẵn được dùng lại nên mình không tính là lỗi. Đề nghị dùng `hoiBo` cho đồng bộ.
- client/src/components/ThanhLuu.jsx:11 — chú thích liệt kê các lối hỏi "qua utils/chuaLuu.js" gồm cả đổi tab Kho và nút lui món. Thật ra hai chỗ đó đọc `coChuaLuu` trực tiếp, và chú thích thiếu thẻ thông báo / Trạm in (K1, rất nhẹ).
- Hồ sơ trang_thai.md:262 ghi `--day-du` chạy ở 96df127f. Sau đó e75b1561 còn sửa thu_QUANTT1.js (A19). Mình chạy lại ở HEAD và vẫn PASS 210 · FAIL 0 · CẢNH BÁO 1, nên chỉ cần cập nhật số và mã commit trong báo cáo cuối.
- Lớp `.thong-bao-khung` (z 10000, index.css:914) và `.chuong-noi` (9990, :946) nằm TRÊN nền hộp hỏi `.kho-hop-nen` (z 60, kho.css:78). Khi hộp đang mở vẫn bấm được thẻ / chuông khác, và hộp mới sẽ thay hộp cũ. Không làm mất dữ liệu nên chỉ ghi lại.

Từng mục soát:
1. K3:
   - bang_chung_do.txt: chạy lại cây gốc ad36e89 → thu_QUANTT1 23 đạt · 66 hỏng; HOPDONG 186/1; ANHAPP1 87/1; BAO1b 128/1 — đều ĐỎ trên gốc.
   - Ở HEAD mình chạy: thu_QUANTT1 135/0, thu_HOPDONG_KH 187/0, thu_BAO1b 129/0, thu_ANHAPP1 88/0.
   - Phần máy chủ kiểm hành vi thật qua HTTP + mã lỗi. E1 kiểm mẫu nguy hiểm vắng mặt (`zalo: null`, khoá store_* viết tay). Layout được dựng thật (F7). Marker suông không làm xanh được.
   - Đột biến từ `dot_bien.py`, BẮT 8/8: CUNG-MAN, THOAT-DONG-KEO, HOI-CHUNG-MAC-DINH, THONG-BAO, HOP-MENU-CAM, DOI-THE-KHONG-DOI, SO-THONG-TIN-QUAN, TRAN-TREN-CHU-GO.
   - Đột biến mình tự dựng trong thư mục nháp: 4 BẮT, 2 SỐNG (xem 2 lỗi K3 ở trên).
   - Phần còn dò chuỗi: F3, F5, F6, F6b. F6c là phép khoá tĩnh (lint), chấp nhận được.
2. K4:
   - grep `useNavigate()` trong components: chỉ còn Layout.jsx:101 và NutLui.jsx:28 dùng trần, cả hai đi qua diHoacHoi.
   - grep `window.location` và `<Link` trong components: 0 chỗ.
   - Layout có 3 lời gọi `navigate`: :180 handleLogout (đã sau diHoacHoi), :185 chanRoi, :206 Màn khách.
   - Ghi qua `store_*`: client chỉ có thanLuuQuan; phía máy chủ chỉ có PUT /settings.
   - Chưa xử lý: 2 việc phụ chạy trước khi hỏi (ThongBao / ViecNoi — lỗi 1). Các lối ở pages/ (`?the=` của Settings, Link ở Gói / CaiDatKho, veViec, HangThe.jsx:99) đã ghi ở Phát hiện.
3. K5 — các luồng hợp lệ:
   - sổ chưa lưu rỗng → đi ngay (E5, E5f, E5i, F4c, F7e);
   - bấm mục của màn đang đứng → không hỏi (F7d);
   - lưu lại link đã ở dạng chuẩn → 200 (A4d);
   - quản lý có quyền → 200 (A5b);
   - PUT khoá khác → như cũ (A7);
   - null cho khoá khác → không xoá (D2c).
   Luồng bị ảnh hưởng: [Ở lại] từ thẻ thông báo / dải Cần duyệt làm mất thông báo (lỗi 1).
4. K1: mình kiểm thật các dẫn chứng trong trang_thai — hangDoiIn.js:146, InvoicePrint.jsx:563-572, menu.js:73, HangThe.jsx:99, Settings.jsx:97 `[theUrl]`, Settings.jsx:875-876 và CaiDatKho.jsx:71 `<Link`, Kho/index.jsx:78 veViec — tất cả đúng. Số TBXEP1 91/0 và CHUONGKEO1 40/0 cũng đúng.
5. Đường tiền: không có trường tiền nào. PUT /settings giữ `checkPermission('manage_settings')` + chỉ owner / manager (settings.js:144, :153). /api/kh/quan chỉ trả 6 trường, cờ web không lộ ra ngoài.
6. P1: commit cuối đụng client/src (6af1f1a9) cũng là commit cuối đụng client/dist. index.html trỏ index-joSzcJ1i.js, bundle có "Chưa lưu — bỏ thay đổi?" và "Thông tin quán · Giờ mở cửa". `--day-du` (có so băm dist) chạy ở HEAD: FAIL 0.
8. Đơn giản: xem lỗi 4. Còn gộp 3 bảng KHOA_QUAN / TRAN_QUAN / TEN_O và state `coDoi` song song ở ThongTinKhach đã ghi ở Phát hiện, không báo lại.

NGHIỆM THU: 3/7 mục có đủ bằng chứng (A1, A3, A4) · mục thiếu: A2 (một phần), A5 (một phần), A6 (chờ báo cáo cuối), A7 (chờ báo cáo cuối)
- A1 có: thu_QUANTT1 A1–A7 (gồm A4c / A4d / A4e, A6 toString), E0, H1, G1, G1b, G5; máy chủ settings.js:269-272.
- A2 THIẾU một phần: B1–B5, C0–C3, G1c–G1g đã có. Nhưng chưa có ca bấm tích "Hiện trên web" (đột biến M6 SỐNG).
- A3 có: D1–D2d, G3–G3c.
- A4 có: thu_HOPDONG_KH (ca v45, 187/0), B5, E1, thu_ANHAPP1 B4j.
- A5 THIẾU một phần: thu gọn F1, form F2–F2d, nút ← F4, menu / Đăng xuất / Màn khách F7, đổi thẻ F5 + E5, hộp chung E5g–i, quét lối rời màn F6c đã có. Chưa có ca "hộp Thông tin quán đã Lưu → không hỏi" (đột biến M1 SỐNG).
- A6: phần bài thử ĐỎ trên gốc, đột biến (hồ sơ ghi 68/68; mình chạy lại 8/8), `--day-du` (mình chạy ở HEAD: PASS 210 · FAIL 0) đã có. Phần /ra-soat + `cong.js chay`: chờ báo cáo cuối, không tính là lỗi code.
- A7: chờ báo cáo cuối (thao tác thử tay), không tính là lỗi code.

CHƯA SOÁT ĐƯỢC:
- Chưa chạy lại đủ 68 đột biến ở HEAD (chỉ 8 cái); chưa chạy `tu_chay/cong.js chay`.
- Hiển thị thật trên trình duyệt / điện thoại: chồng lớp z-index giữa hộp hỏi, thẻ góc và chuông, chỉ suy từ CSS.
- Dữ liệu store_* thật trên production (độ dài so với trần mới).
- Lỗi 1 chỉ kết luận từ đọc code (thongBaoKho.js:158, ViecNoi.jsx:69), chưa dựng ca chạy thật.

BÀI HỌC:
- KHOÁ: mỗi lối rời màn bọc `hoiTruoc` / `diHoacHoi` phải có ca "[Ở lại] → không có việc phụ nào xảy ra" (thẻ còn, dải còn, không ghi gì). Đột biến: dời việc phụ ra ngoài hàm `di`.
- KHOÁ: mọi hộp có nút Lưu riêng ghi sổ chưa lưu (FormThongTinMon, ThongTinQuan, …) đều cần một ca chung "Lưu xong → sổ rỗng" + đột biến bỏ bước nạp lại / đặt lại gốc. Hiện mới có cho FormThongTinMon.
- KHOÁ: ô tích / ô nhập của màn mới phải có ca BẤM thật rồi xem thân gửi lên. Ca chỉ đọc trạng thái lúc nạp không khoá được `onChange`.
- NGUYÊN TẮC (K4): khi đặt cổng hỏi trước một hành động có việc phụ (bỏ thẻ, đánh dấu đã xem), cả việc phụ lẫn việc đi đều phải nằm TRONG nhánh "đồng ý". Bọc riêng `navigate` là vá nửa vời.
- NGUYÊN TẮC (đơn giản): khi đã có hộp dùng chung đăng ký ở Layout, màn con không dựng hộp riêng cho cùng câu hỏi.

### Vòng sửa 3 (máy — đủ 4 lỗi NHẸ của lần soát vòng 3; đây là vòng sửa thứ 3/3)

| Lỗi soát vòng 3 | Sửa | Bài thử (đỏ trước vá → xanh) | Đột biến |
|---|---|---|---|
| 1 · Thẻ thông báo / viên / dải "Cần duyệt": việc phụ (bỏ thẻ, đánh dấu đã xem) chạy TRƯỚC hộp hỏi → [Ở lại] mất thẻ / dải (K4) | `ThongBao.jsx`: `moTheHoi` — có chỗ mở → `diHoacHoi(() => moThe(t, navigate))` (bỏ thẻ + đi cùng nằm trong nhánh đồng ý); thẻ không chỗ mở → chỉ bỏ thẻ, không hỏi. TheGoc + Vien cùng gọi. `ViecNoi.jsx`: `diHoacHoi(() => { viec.xemMoi(); navigate('/viec'); })` | F8–F8j (dựng thật Vien + DaiViec): 7 đỏ trước vá; F6c đỏ | BV-QUANTT1-THE-HOI · VS-QUANTT1-THE-HOI-SAU · VS-QUANTT1-THE-HOI-KHONG-TOI · BV-QUANTT1-THE-GOC · BV-QUANTT1-DAI-VIEC (neo mới) · VS-QUANTT1-DAI-VIEC-XEM-TRUOC |
| 2 · Hộp Thông tin quán: không ca "Lưu xong → hết chưa lưu" (K3) | Bài: máy chủ giả nhớ bản đã PUT, GET trả bản mới; G2d: sổ `thong-tin-quan` = false + nút Lưu mờ | G2d (ca lấp lỗ — code vốn đúng) | BV-QUANTT1-LUU-NAP-LAI (bỏ `await tai();`) |
| 3 · Tích "Hiện trên web" chưa được bấm thật (K3) | Bài: G2e bấm tích Zalo → ô bỏ tích; G2f thân PUT có `store_web_an_zalo: '1'` (dữ liệu nạp vào không có cờ) | G2e, G2f (ca lấp lỗ) | BV-QUANTT1-TICH-WEB (`onChange={() => {}}`) |
| 4 · NutLui + Settings tự giữ hộp riêng trong khi đã có hộp chung (đơn giản) | `NutLui.jsx`: `diHoacHoi(ve)` — bỏ state, HopHoi, import `pages/Kho/HopHoi` (hết nhập ngược tầng ở components); `Settings.jsx`: `diHoacHoi(di)` — bỏ `hoiThe` + HopHoi. Khung `chayMan` đăng ký hộp chung ghi ra `__TT.hoiChung` | F4 (hộp chung), F5 (thân doiThe + không hộp riêng) đỏ trước vá; thu_BAO1b C5 (bài sửa) đỏ | BV-/VS-QUANTT1-NUTLUI*, BV-QUANTT1-DOI-THE, VS-QUANTT1-DOI-THE-BO-ELSE (neo mới) |
| Nghi ngờ · chú thích ThanhLuu.jsx liệt kê sai lối hỏi (K1) | Sửa chú thích: đổi tab Kho + nút lui món đọc `coChuaLuu`; liệt kê thêm thẻ thông báo, chuông, dải, Trạm in | — | — |

Không sửa (ghi lý do):
- Chuông 🔔 (`ThongBao.jsx` NutChuong): bấm một dòng → `dong()` (đóng sổ + đánh dấu đã xem) rồi `moToi` qua `hoiTruoc` — [Ở lại] vẫn đóng sổ + đánh dấu
  đã xem. Giữ: đóng sổ chuông LÀ "đã xem" ở mọi lối đóng (bấm lại 🔔 cũng `dong()`), và sổ chuông (z 9990) phải đóng thì hộp hỏi (z 60) mới không
  bị che. Không mất thông báo (dòng vẫn ở sổ hôm nay).
- Nghi ngờ lời hỏi cũ ở nút lui món (`SanPham.jsx`) + đổi tab Kho (`Kho/index.jsx`): hộp có từ trước, phiếu không đòi đổi lời → Phát hiện.
- Nghi ngờ z-index thẻ góc / chuông trên nền hộp hỏi: không mất dữ liệu → Phát hiện (CHƯA KIỂM trên máy thật).

Bài cũ đổi trong vòng này (LUAT §6.8 — hành vi đổi theo phiếu A5, bản mới đỏ trên code trước vá + trên gốc):
`cong_cu/thu_TBXEP1.js` G17 (viên → `moTheHoi`), `cong_cu/thu_BAO1b.js` C5 (đổi thẻ → hộp chung). `SỐ CA` ghi ở bang_chung_do.txt; BAI_DOI của dot_bien.py thêm thu_TBXEP1.js
(cây gốc chạy lại cả 5 bài).

### Kết quả sau vòng sửa 3

- `npm test -- --day-du` (HEAD sau build 44c705c3 + dot_bien.py): PASS 210 · FAIL 0 · CẢNH BÁO 1 (cảnh báo cũ `packages.js:196`).
- Bài riêng: thu_QUANTT1 148/0 · thu_BAO1b 129/0 · thu_TBXEP1 91/0 · thu_HOPDONG_KH 187/0.
- Đột biến: TỔNG 75 · BẮT 75 · SỐNG 0 · HỎNG 0 · LẠC 0. Cây gốc ad36e89: cả 5 bài thoát 1 (bang_chung_do.txt).
## Soát độc lập (/ra-soat) — vòng 4, LẦN SOÁT CUỐI (agent soát mới, ở HEAD 7addf136 sau vòng sửa 3) — báo cáo nguyên văn

KHÔNG ĐẠT — vẫn còn 3 lỗi, cả ba đều NHẸ, không có lỗi NẶNG. Không lỗi nào đụng tiền / điểm / ví, không lộ thông tin, không ra ngoài Phạm vi, không chạm file Cấm. Theo LUAT_XAY_APP §6.5, đủ điều kiện làm "vòng sửa 4" ngay trong phiếu (chat soát thay).

Tóm tắt dễ hiểu:
- Phần mã của phiếu chạy đúng. 4 lỗi của vòng 3 đã được sửa thật trong code, mình kiểm từng chỗ.
- Lỗi còn lại không nằm ở tính năng. Trong lúc sửa bài thử cũ `thu_TBXEP1.js`, một dòng chú thích `//` đã vô tình nuốt mất một phép kiểm (phép này giờ không còn chạy). Hồ sơ không ghi lại việc này.
- Thêm 2 câu trong `trang_thai.md` đã cũ, không còn đúng với code sau vòng sửa 3.

LỖI TÌM ĐƯỢC:
- cong_cu/thu_TBXEP1.js:448 — vòng sửa 3 chèn chú thích `// QUAN-TT-1: viên đi qua moTheHoi …` vào GIỮA biểu thức của G17. Phép `&& /onClick=\{\(\) => boThe\(the\.id\)\}>×/.test(tb)` (bản gốc ở dòng 448 của ad36e898^) bị đẩy ra sau `//` nên thành chú thích, không còn chạy. Hệ quả: phép kiểm nút × của viên chết mà không báo gì. Bảng "Vòng sửa 3" trong trang_thai.md chỉ ghi "G17 (viên → moTheHoi)", bang_chung_do.txt cũng không nhắc việc bỏ phép này.
  Mình đo trong thư mục nháp: bỏ `boThe(the.id)` khỏi nút × của Vien (ThongBao.jsx:72) → G17 vẫn xanh, chỉ H8 (bài bấm thật) đỏ, kết quả 90/1. Vậy hành vi vẫn có H8 giữ, nhưng phép tĩnh thì đã mất.
  Sửa: đưa phép boThe về trước dấu `//`, không đổi số ca.
  Khuôn K3/K4 (TU-CHAY-5: phép chết im lặng; bài cũ đổi mà hồ sơ không ghi). NHẸ.
- viec/QUAN-TT-1/trang_thai.md:93 (mục "Kiểm (bước 6)") — câu "ca mới đòi đúng `setHoiThe(hoiBo(` sau `coChuaLuu()` + `<HopHoi hoi={hoiThe}`" đã cũ. C5 hiện đòi `import { diHoacHoi }` + `if (t !== tab) diHoacHoi(di); else di();` (thu_BAO1b.js:100–102), còn Settings.jsx đã bỏ hẳn `hoiThe` (F5: `!/HopHoi|hoiThe/`). Khuôn K1 (sau mỗi vòng sửa phải cập nhật MỌI câu trong báo cáo). NHẸ.
- viec/QUAN-TT-1/trang_thai.md:36 (Phát hiện) — câu "`components/NutLui.jsx` / `Layout.jsx` nhập `HopHoi` từ `pages/Kho/`" đã cũ: sau vòng sửa 3, NutLui.jsx chỉ còn `import { diHoacHoi } from '../utils/chuaLuu'` (NutLui.jsx:10). Chỉ còn Layout.jsx:31 nhập ngược tầng. Khuôn K1. NHẸ.

NGHI NGỜ:
- Mắt xích "Layout đăng ký hộp chung" chỉ được khoá bằng dò chuỗi. `useEffect(() => { dangKyHoi(setHoiRoi); … })` ở Layout.jsx:184 chỉ có F6b dò chuỗi giữ (mình chạy BV-QUANTT1-HOI-CHUNG → chỉ ✗ F6b). Khung `chayMan` tự đăng ký sẵn hộp giả (thu_QUANTT1.js:110–111), nên F4 / F8 / F8g không thử được việc Layout có đăng ký thật hay không. `diHoacHoi` có thiết kế "chưa hộp nào đăng ký → đi ngay" (chuaLuu.js:20). Nghĩa là nếu Layout mất dòng đăng ký thì nút ←, đổi thẻ Cài đặt, thẻ thông báo, dải Cần duyệt, Trạm in sẽ cùng thôi hỏi mà không ai biết. Có thể thêm một ca F7 dựng Layout thật, xoá đăng ký giả, rồi gọi `diHoacHoi` → hộp hiện trong HopHoi của Layout.
- Đổi thẻ Cài đặt (`Settings.doiThe`) vẫn chỉ được giữ bằng F5 (khoá nguyên thân hàm), không có ca bấm thật. Các vòng trước đã chấp nhận điều này, mình chỉ ghi lại.
- Ngân sách: phiếu ghi ~250 dòng code + ~300 dòng thử. Thực tế `git diff --shortstat` cho server + client/src là +306/−37, cong_cu là +671 (thu_QUANTT1.js 658 dòng). Phần vượt phần lớn đến từ ca 3 vòng soát yêu cầu thêm, nên mình không tính là lỗi.

Từng mục soát:
1. K3:
   - Ở HEAD 7addf136 mình chạy: thu_QUANTT1 148/0 · thu_TBXEP1 91/0 · thu_BAO1b 129/0 · thu_HOPDONG_KH 187/0 · thu_ANHAPP1 88/0.
   - bang_chung_do.txt:104–110: cây gốc ad36e89 → cả 5 bài thoát 1 (QUANTT1 26/73, HOPDONG 186/1, ANHAPP1 87/1, BAO1b 128/1, TBXEP1 90/1).
   - Phần máy chủ thử qua HTTP + `code`. Hộp hỏi thử bằng cách dựng màn thật và bấm thật (F4, F7, F8, G2d/G2e). E1 kiểm mẫu nguy hiểm vắng mặt. Marker suông không làm xanh được.
   - Đột biến của dot_bien.py mình chạy lại 27/75, BẮT 27/27, đối chứng xanh: THE-HOI-SAU, THE-GOC, THE-HOI-KHONG-TOI, DAI-VIEC-XEM-TRUOC, TICH-WEB, LUU-NAP-LAI, NUTLUI, DOI-THE, SACH, XOA-MOI-NULL, AN-WEB, BAN-DO, THU-GON, HOI-CHUNG, MENU-DAY, TRAM-IN, CO-WEB-IN, CHU-RIENG-THO, HD-MAY-DOC, FORM-GOC-SAU-LUU, BEFOREUNLOAD, TRAN-TREN-CHU-GO, CUNG-MAN, TEN-LUON-IN, DUNG-THEO-RONG, HD-CO-THU-HAI, CHAN-LINK-KHONG-CHAN.
   - Đột biến mình tự dựng trong thư mục nháp: (a) ThongTinQuan.jsx tích hoá đơn `onChange={() => {}}` → ✗ G1g, G2c (BẮT); (b) bỏ boThe ở nút × của viên → chỉ H8 bắt, G17 không (lỗi 1).
2. K4:
   - `grep useNavigate()|<Link|window.location` trong components/: còn useNavigate trần ở ViecNoi:64, Layout:101, NutLui:27, ThongBao:44/82; tất cả đi qua diHoacHoi / moTheHoi. ThongBao:133 và ThanhTramIn:18 dùng hoiTruoc. Không có `<Link`.
   - `moThe(` chỉ còn trong moTheHoi (ThongBao.jsx:20).
   - Chỗ gọi PUT /settings ở client: 25 chỗ. Không chỗ nào khác gửi store_* hay store_web_an_*; InvoiceSettings.jsx:366–372 ghi cùng cờ `invoice_an_*`, cùng dạng "true"/"false".
   - Chỗ đọc store_* (hangDoiIn.js:146/166, hoaDon.js:60/75, dongHoaDon.js:20, routes/hoaDon.js:101) không đổi tên khoá.
   - Chưa xử lý: các lối rời màn ở pages/ (đã ghi ở Phát hiện).
3. K5 — các luồng hợp lệ qua điều kiện mới:
   - sổ chưa lưu rỗng → đi ngay (E5, E5f, E5i, F4c, F7e, F8d, F8j);
   - bấm lại mục của màn đang đứng (F7d);
   - thẻ không có chỗ mở (F8e);
   - quản lý có quyền (A5b);
   - PUT khoá khác (A7);
   - null cho khoá khác (D2c);
   - lưu lại link đã ở dạng chuẩn (A4d).
   Không màn nào PUT nguyên bộ settings (grep ở trên), nên phép trần mới không chặn oan các thẻ Cài đặt khác. Không thấy luồng nào bị chặn oan.
4. K1: mình kiểm thật các dẫn chứng trong Phát hiện — hangDoiIn.js:146, menu.js:73, HangThe.jsx:99, Settings.jsx:873–874, CaiDatKho.jsx:71, Kho/index.jsx:78 — đều đúng. Sai: trang_thai.md:36 và :93 (lỗi 2, 3).
5. Đường tiền: không có trường tiền nào.
   - PUT /settings vẫn có `checkPermission('manage_settings')` + chỉ owner / manager (settings.js:144, 153); kiemCaiDat chạy trước vòng ghi (settings.js:269–272).
   - `null` = xoá, chỉ áp cho 2 khoá KHOA_CHU_RIENG (settings.js:280).
   - /api/kh/quan chỉ trả 6 trường qua choWeb (thongTinQuan.js:53–57); cờ web không lộ ra ngoài.
6. P1:
   - Commit cuối đụng client/src là 8aeba84b; build dist ở 44c705c3, đứng sau.
   - index.html trỏ index-CUqORjFK.js. Bundle có "Hoá đơn đang in chữ riêng" và không còn "Còn thay đổi chưa lưu ở thẻ này".
   - Không build lại được trong nháp (người gác chặn npx).
7. Đơn giản: không thấy chỗ mới phức tạp thừa. Gộp KHOA_QUAN / TRAN_QUAN / TEN_O và state `coDoi` song song ở ThongTinKhach đã ghi ở Phát hiện, mình không báo lại.

NGHIỆM THU: 5/7 mục có bằng chứng · không mục nào thiếu do lỗi code; A6 (phần /ra-soat + cổng) và A7 chờ báo cáo cuối.
- A1 có: thu_QUANTT1 A1–A7 (A4c / A4d / A4e, A6 toString), E0, H1, G1, G1b, G5; settings.js:269–272.
- A2 có: B1–B5, C0–C3, G1c–G1g, G2e/G2f (bấm tích web thật — đột biến TICH-WEB BẮT).
- A3 có: D1–D2d, G3–G3c.
- A4 có: thu_HOPDONG_KH ca v45 (187/0), B5, E1, thu_ANHAPP1 B4j; DOC_TU_CODE có "QUAN-TT-1 (utils/thongTinQuan".
- A5 có: F1–F1f, F2–F2d, F3, F4–F4c, F5, F6/F6b/F6c, F7a–i, F8–F8j, G2/G2d (LUU-NAP-LAI BẮT), G4.
- A6: phần bài đỏ trên gốc + đột biến có (hồ sơ 75/75, mình chạy lại 27/27); /ra-soat + `cong.js chay` chờ báo cáo cuối.
- A7: chờ báo cáo cuối (thao tác thử tay).

CHƯA SOÁT ĐƯỢC:
- `node kiem_tra_truoc_khi_giao.js --day-du` mình chạy lại ở HEAD nhưng phải dừng giữa chừng: tới khoảng bài 950/127 (thu_TRAMMAC1, ngoài việc này) thì chạy rất chậm vì máy đang bận các đột biến của mình. Chưa có dòng tổng. Kết quả dùng được là của máy chính: PASS 210 · FAIL 0 · CẢNH BÁO 1.
- Chưa chạy 48/75 đột biến còn lại; chưa chạy `tu_chay/cong.js chay`.
- Chưa tự build dist để so băm (người gác chặn npx).
- Chưa xem hiển thị thật trên trình duyệt / điện thoại (chồng lớp hộp hỏi, thẻ góc, chuông). Chưa xem dữ liệu store_* thật trên production so với trần mới.

BÀI HỌC:
- KHOÁ: thêm phép người gác / bài tự kiểm cho cong_cu/*.js — một dòng có `.test(` hoặc `&&` NẰM SAU dấu `//` trong biểu thức `k(...)` thì báo đỏ (phép bị chú thích nuốt). Đột biến đối chứng: chép lại đúng dòng 448 của vòng 3.
- KHOÁ: dot_bien.py khi gộp bài cũ (BAI_DOI) nên kèm đột biến cho ĐÚNG mỗi phép của bài cũ bị đổi (vd bỏ boThe ở nút × → phải ✗ G17), để bài cũ sửa không lặng lẽ mất phép.
- KHOÁ: ca F7 dựng Layout thật, KHÔNG đăng ký hộp giả trước → `diHoacHoi` phải mở HopHoi của Layout. Hiện mắt xích fail-open này chỉ có dò chuỗi (F6b) giữ.
- NGUYÊN TẮC (K4 / TU-CHAY-5): đổi một phép trong bài cũ thì chú thích đặt ở dòng RIÊNG, không chèn giữa chuỗi `&&`. Ghi vào hồ sơ từng phép bị bỏ / thay, kèm lý do.
- NGUYÊN TẮC (K1): sau mỗi vòng sửa, grep trang_thai.md tìm tên biến / hàm vừa xoá (`setHoiThe`, `HopHoi` ở NutLui) để sửa mọi câu đã cũ.
### Vòng sửa 4 — trong phiếu (LUAT_XAY_APP §6.5: đã hết 3 vòng sửa, lần soát cuối chỉ còn lỗi NHẸ — không tiền / điểm / ví / lộ thông tin / ngoài Phạm vi / file Cấm)

Chỉ sửa đúng 3 lỗi lần soát vòng 4 nêu (+ ca thử + đột biến). Không gọi agent soát nữa.

| Lỗi soát vòng 4 | Sửa | Bằng chứng | Đột biến |
|---|---|---|---|
| 1 · `cong_cu/thu_TBXEP1.js:448` — chú thích vòng 3 chèn giữa chuỗi `&&` của G17, nuốt phép `onClick={() => boThe(the.id)}>×` (K3/K4) | Chú thích sang dòng riêng; phép × chạy lại. `git diff ad36e898^ -- cong_cu/thu_TBXEP1.js` nay chỉ đổi `moThe` → `moTheHoi` (không mất phép nào). Số ca giữ 91 | Đột biến mới BV-QUANTT1-VIEN-AN (bỏ `boThe(the.id)` ở nút × của viên, chạy thu_TBXEP1): trên bài CHƯA vá → **LẠC** (chỉ ✗ H8, G17 xanh — đúng lỗ người soát đo); sau vá → **BẮT** ✗ G17. thu_TBXEP1 91/0 | BV-QUANTT1-VIEN-AN |
| 2 · trang_thai.md mục "Kiểm (bước 6)" — câu C5 đòi `setHoiThe(hoiBo(` + `<HopHoi hoi={hoiThe}` đã cũ (K1) | Viết lại theo C5 hiện tại (thu_BAO1b.js:102): `import { diHoacHoi }` + `if (t !== tab) diHoacHoi(di); else di();` | grep `setHoiThe\|hoiThe` trong trang_thai.md: chỉ còn ở báo cáo soát nguyên văn + bảng vòng sửa 1 (ghi kèm "vòng sửa 3 đổi thành `diHoacHoi(di)`") | — (hồ sơ) |
| 3 · trang_thai.md Phát hiện — "NutLui.jsx / Layout.jsx nhập HopHoi từ pages/Kho" đã cũ (K1) | Chỉ còn Layout.jsx nhập ngược tầng; ghi rõ NutLui hết nhập từ vòng sửa 3. Sửa luôn mục "Quyết định" (hộp chung do Layout đăng ký) | grep `HopHoi` trong NutLui.jsx: 0 | — (hồ sơ) |

Kèm theo (để đột biến mới chạy được, không đổi hành vi): `dot_bien.py` chép thêm `kiem_tra_truoc_khi_giao.js` vào bản sao — thu_TBXEP1 G16 đọc file
này; thiếu thì ĐỐI CHỨNG đỏ oan (90/1, K2 — truy nguyên: `DOC('kiem_tra_truoc_khi_giao.js')` trả rỗng ngoài cây chép).

K4 của lỗi 1: `grep -nE "//.*(\.test\(|&& )"` trên cong_cu/thu_TBXEP1.js, thu_BAO1b.js, thu_QUANTT1.js → 2 dòng: TBXEP1:448 (lỗi, đã sửa) và
QUANTT1:228 (`https://` trong chuỗi — không phải chú thích). thu_BAO1b.js C5: chú thích đứng SAU `);` — không nuốt phép.

Không làm (nghi ngờ của lần soát cuối — không phải lỗi được nêu, luật vòng sửa 4 chỉ cho sửa lỗi đã nêu): ca F7 dựng Layout thật KHÔNG có hộp giả
để khoá mắt xích "Layout đăng ký hộp chung" (hiện chỉ F6b dò chuỗi + đột biến BV-QUANTT1-HOI-CHUNG bắt ✗ F6b) → ghi ở Bài học (KHOÁ đề xuất) + CHƯA KIỂM.
### Kết quả sau vòng sửa 4

- Đột biến (HEAD 72fb7f4c + dot_bien.py vòng 4): **TỔNG 76 · BẮT 76 · SỐNG 0 · HỎNG 0 · LẠC 0** (đối chứng: thu_HOPDONG_KH 187/0 · thu_QUANTT1 148/0 · thu_TBXEP1 91/0).
- `npm test -- --day-du` ở 72fb7f4c: PASS 210 · FAIL 0 · CẢNH BÁO 1 (cảnh báo cũ `packages.js:196`). Sau KHOÁ bước 11 (phép mới trong kiem_tra_truoc_khi_giao.js, 423a7284): **PASS 211 · FAIL 0 · CẢNH BÁO 1** (phép mới xanh; cảnh báo cũ `packages.js:196`).
- Cây gốc ad36e89 chạy lại (5 bài): thu_QUANTT1 26/73 · thu_HOPDONG_KH 186/1 · thu_ANHAPP1 87/1 · thu_BAO1b 128/1 · thu_TBXEP1 90/1 — cả 5 thoát 1.

SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật

`/soat-bao-mat` (bước 8b — phiếu `## Soát bảo mật`: có). Subagent độc lập, chỉ đọc, ở HEAD 72fb7f4c (code không đổi sau đó — các commit sau chỉ đụng
`viec/QUAN-TT-1/`). Số lỗ hổng: trước lọc **0** · sau lọc **0** (bước 2 không tìm được gì → không cần bước 3 lọc báo nhầm). Báo cáo nguyên văn (chỉ hạ cấp
tiêu đề `#`/`##` của báo cáo thành `####` để nằm trong mục này):

#### Không có lỗ hổng

Mình soát bảo mật nhánh `viec/QUAN-TT-1` (từ `ad36e898^` tới HEAD `72fb7f4c`), chỉ đọc. Phần đã soát gồm `server/`, `client/src/` và `HOP_DONG_API_KH.md`. Không thấy lỗ hổng nào đạt ngưỡng tin cậy ≥ 0.7.

#### Những gì đã kiểm (file:dòng đọc trong lượt này)

**1. `GET /api/kh/quan` — `server/routes/kh/index.js:204-213`, `server/utils/thongTinQuan.js:52-56` (`choWeb`)**
- Cửa này không cần token và chỉ đọc một danh sách khoá cố định lấy từ `KHOA_QUAN`: 6 khoá `store_*` cùng 6 cờ `store_web_an_*`. Câu SQL chỉ dùng tham số `?`. Người gọi không điều khiển được khoá nào, nên không lộ được cài đặt khác như khoá Apple, `danh_gia_*` hay sao lưu.
- Ô nào chủ quán bỏ tích "Hiện trên web" thì trả `null`. Dữ liệu trả ra là thông tin công khai do chủ quán nhập (tên, địa chỉ, SĐT, Zalo, email quán, link bản đồ), không có dữ liệu khách.
- Trần lượt `giuLuotMenu` vẫn giữ như trước (dòng 208).

**2. `PUT /api/pos/settings` — `server/routes/settings.js:144` (cần `authenticate` + `checkPermission('manage_settings')`), phần mới ở dòng 269-286**
- `kiemCaiDat` (`thongTinQuan.js:30-49`):
  - Bắt mỗi ô phải là chuỗi, cắt khoảng trắng, áp trần độ dài.
  - Email kiểm bằng `chuanEmail` dùng chung.
  - Kiểm toàn bộ trước rồi mới ghi khoá nào.
  - Cờ `store_web_an_*` chỉ nhận `0`/`1` và tên trường phải thuộc `KHOA_QUAN`; dòng 46 dùng `Object.hasOwn` nên tên như `toString` không lọt.
- `chuanBanDo` (`thongTinQuan.js:20-27`):
  - Chỉ nhận link bắt đầu `https://`, không có khoảng trắng.
  - Tên miền phải khớp đúng nguyên tên (không so theo đuôi) trong danh sách Google Maps; `goo.gl` và `google.com` còn phải có đường dẫn `/maps…`.
  - Từ chối link có tài khoản, mật khẩu hoặc cổng, rồi lưu dạng chuẩn `u.href`.
  - Vì vậy không chèn được `javascript:` hay link sang tên miền lạ.
- Nhánh mới `value === null` chỉ chạy `DELETE` có tham số cho đúng 2 khoá trong `KHOA_CHU_RIENG` (dòng 280-284). Khoá khác không xoá được.
- Ai sửa được `store_*`: vẫn là người có quyền `manage_settings`, như trước phiếu. Phiếu không mở thêm quyền.

**3. Phía quầy (`client/src/`)**
- Grep phần diff không thấy `dangerouslySetInnerHTML`, `innerHTML`, `href`, `window.open`, `eval` hay `fetch(` trần.
- `ThongTinQuan.jsx` (dòng 25, 34, 40) gọi máy chủ qua `api.get` / `api.put` của `utils/api.js`.
- Các thay đổi hộp "Chưa lưu — bỏ thay đổi?" (`chuaLuu.js`, `Layout.jsx`, `ThongBao.jsx`, `ViecNoi.jsx`, `NutLui.jsx`, `Settings.jsx`, `ThanhLuu.jsx`) chỉ là điều hướng giao diện, không đụng xác thực hay dữ liệu.

**4. Hợp đồng `HOP_DONG_API_KH.md` v45** chỉ thêm trường `ban_do` và tích hiện web; không mở cửa mới, không thêm mã lỗi mới.

#### Ghi chú (không phải lỗ hổng, không báo)
- `store_*` hiện ở trên `/api/kh/quan` và trên hoá đơn. Nhân viên có quyền `manage_settings` nhưng không phải chủ quán vẫn sửa được các khoá này. Cách này có từ trước phiếu; khác với `danh_gia_*` và `gioi_thieu_*` vốn chỉ chủ quán sửa. Link `ban_do` đã khoá trong tên miền Google Maps, nên không dùng được để dẫn khách sang trang lạ. Đây là chuyện chủ quán quyết ai được sửa, không phải lỗ khai thác được.

SOÁT BẢO MẬT: ĐẠT

## Báo cáo 7 mục

Lời thường: mình đã làm xong hộp "Thông tin quán" ở Cài đặt (6 ô + tích "Hiện trên web" / "In trên hoá đơn"), máy chủ tự kiểm từng ô, App khách đọc được
Zalo / email / link chỉ đường, và hộp hỏi "Chưa lưu — bỏ thay đổi?" khi rời màn lúc còn sửa dở. Bài thử, đột biến, bộ kiểm đầy đủ và soát bảo mật đều đạt; lần
soát cuối chỉ còn lỗi nhẹ nên mình sửa luôn (vòng sửa 4). Bạn cần thử tay 3 thao tác ở mục A7 trên điện thoại rồi Merge.

```
VIỆC:        QUAN-TT-1 — Hộp "Thông tin quán" (6 ô, tích web / hoá đơn, một nguồn chữ bill), /api/kh v45 (ban_do), hộp hỏi chưa lưu
ĐÃ SỬA:      server/utils/thongTinQuan.js:9-10 — KHOA_QUAN (6 ô, một nguồn) + TRAN_QUAN (trần có tên); :19 chuanBanDo (https + tên miền Google Maps đúng
               nguyên tên, chuẩn dạng); :30 kiemCaiDat (chữ · trần trên giá trị sẽ lưu · email qua chuanEmail · cờ store_web_an_* '0'/'1'); :54 choWeb (ẩn → null)
             server/routes/settings.js:270 — kiểm TẤT CẢ trước khi ghi, ghi bản đã chuẩn; :280 null xoá đúng 2 khoá chữ riêng bill (KHOA_CHU_RIENG)
             server/routes/kh/index.js:206-209 — GET /quan trả từ choWeb (thêm ban_do; zalo/email có giá trị)
             HOP_DONG_API_KH.md — PHIEN_BAN 45, khối máy đọc, Ghi chú v45, nhật ký, DOC_TU_CODE
             client/src/pages/CaiDat/ThongTinQuan.jsx (mới) — hộp 6 ô + 2 tích + dòng vàng "Dùng theo Thông tin quán"; Settings.jsx — đặt ở thẻ "Thông tin quán
               · Giờ mở cửa", đổi thẻ hỏi bằng hộp chung; client/src/utils/thongTinQuan.js — napQuan / thanLuuQuan / chuRiengHoaDon (thuần)
             client/src/utils/chuaLuu.js (mới) — coThayDoi, hoiBo, dangKyHoi, diHoacHoi, hoiTruoc, chanLink; components/ThanhLuu.jsx — useChuaLuu
             ThongTinMon.jsx, Kho/ThongTinKhach.jsx, Kho/SanPham.jsx — khối mô tả web ghi sổ chưa lưu, thu gọn / lui món hỏi
             Layout.jsx (menu trái + đáy, Màn khách, Đăng xuất, hộp chung), NutLui.jsx, ThongBao.jsx (moTheHoi, chuông), ViecNoi.jsx, ThanhTramIn.jsx — lối rời
               màn hỏi trước; client/dist — build lại
             Bài: cong_cu/thu_QUANTT1.js (mới, 148 ca); sửa thu_HOPDONG_KH.js (v45), thu_ANHAPP1.js (B4j danh sách trắng + ban_do), thu_BAO1b.js (C5),
               thu_TBXEP1.js (G17); kiem_tra_truoc_khi_giao.js — chạy thu_QUANTT1 + phép mới "chú thích không nuốt phép .test(" (bước 11)
BÀI THỬ:     chạy trên bản chưa vá (cây gốc ad36e89, dot_bien.py --cay-goc) → ĐỎ: thu_QUANTT1 26 đạt · 73 hỏng; thu_HOPDONG_KH 186/1 (✗ v45);
               thu_ANHAPP1 87/1 (✗ B4j); thu_BAO1b 128/1 (✗ C5); thu_TBXEP1 90/1 (✗ G17). Mỗi vòng sửa có ca đỏ trên code trước vá (bang_chung_do.txt).
             sau khi vá → XANH: thu_QUANTT1 148/0 · thu_HOPDONG_KH 187/0 · thu_ANHAPP1 88/0 · thu_BAO1b 129/0 · thu_TBXEP1 91/0;
               đột biến 76/76 BẮT; npm test --day-du PASS 211 · FAIL 0.
ĐÃ RÀ K4:    grep "useNavigate()" trong client/src/components → 7 chỗ: 2 hoiTruoc (chuông ThongBao:133, ThanhTramIn:18), 5 trần đi qua diHoacHoi /
               moTheHoi (Layout:101, NutLui:27, ThongBao:44/82, ViecNoi:64) — F6c khoá đúng số theo file; grep "<Link\|window.location" components → 0. grep "moThe(" ThongBao.jsx → 2, đều trong moTheHoi.
             grep "store_" chỗ ghi: client chỉ thanLuuQuan, máy chủ chỉ PUT /settings; chỗ đọc (hangDoiIn.js, hoaDon.js, dongHoaDon.js, routes/hoaDon.js) không đổi tên khoá.
             grep "invoice_an_" → InvoiceSettings.jsx cùng cờ, cùng dạng "true"/"false" (tích hoá đơn dùng CHUNG, không cờ thứ hai).
             grep "\s//\s.*\.test\(" cong_cu → 0 (sau vá G17). Lối rời màn ở pages/ (Settings Link gói, CaiDatKho Link, Kho veViec, HangThe confirm, ?the=, nút
               Back trình duyệt) → ghi Phát hiện, không cùng màn với hộp của phiếu.
CHƯA KIỂM:   - Chưa chạy trên trình duyệt / điện thoại thật: bài dựng màn bằng khung giả (chayMan), không vẽ CSS — chồng lớp hộp hỏi (z 60) với thẻ góc
               (z 10000) / sổ chuông (z 9990) chỉ suy từ CSS; ngăn kéo điện thoại đóng trước khi hỏi là thử trên cây giả.
             - App KH (kho riêng) chưa hiện ban_do / zalo / email — chỉ cửa /api/kh/quan đã trả; tuquyduong.com thấy hay không tuỳ App KH (A7 bước 1).
             - Nút Back của trình duyệt và đổi ?the= bằng đường dẫn KHÔNG hỏi (cần useBlocker + data router — ngoài Phạm vi, ghi Phát hiện).
             - Mắt xích "Layout đăng ký hộp chung" chỉ khoá bằng dò chuỗi F6b (+ đột biến BV-QUANTT1-HOI-CHUNG bắt ✗ F6b); khung thử tự đăng ký hộp giả nên
               F4/F8 không thử được Layout thật đăng ký — nếu mất dòng đó, các nút ←, đổi thẻ, thẻ thông báo… sẽ đi luôn không hỏi (fail-open).
             - Dữ liệu store_* thật trên production dài hơn trần mới → lần Lưu kế tiếp sẽ báo QUA_DAI (chưa xem DB thật).
             - Bill in thật (máy in) với tích "In trên hoá đơn" bỏ: chỉ thử qua docChu của hoaDon.js, chưa in giấy.
             - Ngân sách vượt: code +306/−37 (phiếu ~250), bài thử +672 (phiếu ~300) — phần vượt do 3 vòng soát đòi thêm ca hành vi.
GIT:         git log --oneline -2 ghi ở cuối file (sau commit cuối)
BÀI HỌC:     KHOÁ 4 · NGUYÊN TẮC 3 · BỎ 2 — chi tiết ở ## Bài học
```

Nghiệm thu — đếm đủ 7 mục:
- A1 ✓ — thu_QUANTT1 [A] (A1–A7: lưu + đọc lại 6 ô, email sai EMAIL_SAI, link sai BAN_DO_SAI, trần ngay trên / dưới QUA_DAI, không quyền 403, A4b kiểu sai,
  A4c–A4e), [E] E0/E4, [G] G1/G1b/G5 (hộp ở thẻ Giờ mở cửa), H1; đột biến BV-/VS-QUANTT1-EMAIL*, TRAN*, BAN-DO*, KIEU-CHU, GOI-KIEM, SACH.
- A2 ✓ — [B] B1–B5 (ẩn · hiện · trống → null, mặc định hiện), [C] C0–C3 (tích hoá đơn = invoice_an_*, docChu thấy ẩn, tên không ẩn được), [G] G1c–G1g,
  G2e/G2f (bấm tích web thật); lựa chọn địa chỉ + SĐT một tích chung ghi ở "Quyết định"; đột biến CO-WEB*, AN-WEB*, HD-CO-*, WEB-DAO, TICH-WEB.
- A3 ✓ — [D] D1–D2d (null xoá đúng khoá, không tự xoá, khoá khác không xoá), [G] G3–G3c (dòng vàng + nút); đột biến XOA-NULL, XOA-MOI-NULL, CHU-RIENG-*, DUNG-THEO-RONG.
- A4 ✓ — thu_HOPDONG_KH ca v45 (187/0), thu_ANHAPP1 B4j, [B] B5 (ban_do), [E] E1 (không viết tay zalo: null, KHOA_QUAN một nguồn); đột biến KHOA-BAN-DO,
  QUAN-ROUTE, HD-MAY-DOC, HD-PHIEN-BAN, HD-GHI-CHU.
- A5 ✓ — [E] E2/E3 (coThayDoi 3 ca), E5–E5i; [F] F1–F1f (thu gọn), F2–F2d (form, sau Lưu không hỏi), F3 (lui món), F4–F4c (←), F5 (đổi thẻ), F6–F6c;
  [F7] menu / Đăng xuất / Màn khách bấm thật; [F8] thẻ / viên / dải; [G] G2/G2d (hộp Thông tin quán sau Lưu không hỏi), G4 (không window.confirm).
- A6 ✓ — bài đỏ trên gốc (5 bài, bang_chung_do.txt); đột biến VS + BV mỗi chỗ chặn 76/76; npm test + --day-du xanh; /ra-soat: 4 vòng soát, lần cuối chỉ lỗi
  NHẸ → vòng sửa 4 + "SOÁT LẦN CUỐI: chat soát thay" (LUAT §6.5); cong.js chay: kết quả ghi ở dòng CỔNG cuối file (chạy ở HEAD sạch sau commit báo cáo).
- A7 — thao tác chủ quán thử tay trên điện thoại (máy không làm được):
  1. Quản lý › Cài đặt › thẻ "Thông tin quán · Giờ mở cửa": gõ Zalo + dán link chỉ đường Google Maps → bấm "Lưu thông tin quán" → mở tuquyduong.com (trang
     quán) xem có Zalo + nút chỉ đường (cần App KH đã hiện các trường này).
  2. Bỏ tích "Hiện trên web" ở dòng Email → Lưu → tải lại tuquyduong.com: email không còn.
  3. Kho › một món › khối "Mô tả hiển thị trên web": sửa một chữ, KHÔNG bấm Lưu → bấm nút ← hoặc mục menu khác → phải hiện hộp "Chưa lưu — bỏ thay đổi?";
     bấm [Ở lại] thì vẫn ở đó, chữ vừa sửa còn nguyên.

## Bài học

Nguồn: 4 lần soát (vòng 1: 9 lỗi nhẹ, vòng 2: 6, vòng 3: 4, vòng 4: 3), lệnh bị người gác chặn, bài đỏ bất ngờ, vượt ngân sách.

KHOÁ (4):
1. Chú thích cuối dòng nuốt phép `.test(` trong bài thử (soát vòng 4, thu_TBXEP1 G17) — ĐÃ LÀM (trong Phạm vi): phép mới trong kiem_tra_truoc_khi_giao.js
   `quetChuThichNuotPhep` quét cong_cu/*.js, ca tự kiểm lấy đúng dòng lỗi vòng 3 (đỏ trên b7db40eb:448, sạch ở HEAD; scratch thu_khoa.js), tha `https://`
   và chú thích sau `);`.
2. Lối rời màn có VIỆC PHỤ (bỏ thẻ, đánh dấu đã xem) phải có ca "[Ở lại] → không việc nào xảy ra" (soát vòng 3) — ĐÃ LÀM trong bài: [F8] F8b/F8h + đột biến
   VS-QUANTT1-THE-HOI-SAU, VS-QUANTT1-DAI-VIEC-XEM-TRUOC (dời việc phụ ra ngoài `di`).
3. Ô tích / nút Lưu của màn mới phải có ca BẤM thật + ca "Lưu xong → hết chưa lưu" (soát vòng 3: 2 đột biến của người soát SỐNG) — ĐÃ LÀM: G2d/G2e/G2f +
   BV-QUANTT1-LUU-NAP-LAI, BV-QUANTT1-TICH-WEB. Đề xuất chung (ngoài việc này): mẫu bài thử màn mới trong tu_chay/ có sẵn khung "bấm mọi onChange".
4. Đề xuất (CHƯA làm — vòng sửa 4 chỉ cho sửa lỗi đã nêu): ca F7 dựng Layout thật KHÔNG có hộp giả → `diHoacHoi` phải mở HopHoi của Layout (khoá mắt xích
   fail-open đang chỉ có dò chuỗi F6b). File: cong_cu/thu_QUANTT1.js; ca đỏ: xoá `useEffect(() => { dangKyHoi(setHoiRoi) … })`.

NGUYÊN TẮC (3) — đề xuất cho KHUON_LOI.md (ngoài Phạm vi, máy không sửa):
1. K4: đặt cổng hỏi trước một hành động có việc phụ → cả việc phụ lẫn việc đi nằm TRONG nhánh đồng ý; bọc riêng `navigate` là vá nửa vời. Đã gây: vòng sửa 2
   bọc `hoiTruoc(useNavigate())` cho thẻ thông báo / dải Cần duyệt mà `boThe` / `xemMoi` chạy trước → [Ở lại] mất thẻ.
2. K4: thêm một lối hỏi mới thì grep MỌI lối rời màn cùng lớp (Link, NavLink, navigate, nút Đăng xuất, thẻ thông báo) — đã cần 3 vòng soát mới phủ đủ
   (vòng 1 menu, vòng 2 thẻ / chuông / Trạm in, vòng 3 việc phụ). Dùng phép quét tĩnh đếm `useNavigate()` theo file (F6c) ngay từ đầu.
3. K1: sau mỗi vòng sửa, grep trang_thai.md tìm tên biến / hàm vừa xoá hoặc đổi (`setHoiThe`, HopHoi ở NutLui) để sửa mọi câu đã cũ (soát vòng 4).

BỎ (2):
1. Người gác chặn `git stash`, vòng `for`, `$(..)` trong lệnh, chuyển hướng khi chạy script, cd không ở đầu — đổi cách theo hướng dẫn (chép bản vá ra nháp +
   `git show HEAD:file > file`); đúng luật, không phải lỗi việc.
2. Đối chứng đột biến đỏ oan khi thêm thu_TBXEP1 vào bộ chạy (G16 đọc kiem_tra_truoc_khi_giao.js ngoài bản chép) — sửa dot_bien.py chép thêm file; khung
   đột biến là của riêng việc này, khung tu_chay đang đóng băng.
Dọn: không đề xuất xoá lời dặn nào (phép mới chỉ phủ bài thử, lời dặn K3 về "phép chết im lặng" vẫn cần cho chỗ khác).

## Cổng (bước 11.4)

`node tu_chay/cong.js chay . ad36e898^ HEAD viec/QUAN-TT-1` ở HEAD 5ddd666b, cây sạch:
· CẢNH BÁO A16: `cong_cu/thu_QUANTT1.js` chạy trên gốc in 99 ca ≠ 148 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
✓ CỔNG CHẠY ĐẠT
(Cảnh báo A16 đúng trường hợp "dừng sớm trên gốc": trên ad36e89 chưa có utils/chuaLuu.js, utils/thongTinQuan.js, CaiDat/ThongTinQuan.jsx → các khối [E]–[G]
dựng màn ném lỗi, mỗi khối tính 1 ca "bài chạy hết mục" — ghi ở bang_chung_do.txt.)

GIT (git log --oneline -2 trước commit ghi dòng này):
5ddd666b QUAN-TT-1: trang_thai — soát vòng 4 nguyên văn, vòng sửa 4 (chat soát thay), soát bảo mật ĐẠT, báo cáo 7 mục, bài học
f6532fa1 QUAN-TT-1: bằng chứng vòng sửa 4 (VIEN-AN LẠC → BẮT, cây gốc 5 bài, phép mới)

HEAD ĐÃ KIỂM: 5ddd666b
