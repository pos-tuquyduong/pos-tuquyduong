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

## Chỗ vá → đột biến (dot_bien.py — 58 đột biến, sau soát vòng 1)

Lệnh: `python3 viec/QUAN-TT-1/dot_bien.py` (đối chứng: bản sao chưa đột biến xanh cả 3 bài; mỗi đột biến chạy được từng tên).
Kết quả ở HEAD a8c27868 (bản 41): BẮT 41/41. Sau vòng sửa 1, ở 80310fae: **TỔNG 58 đột biến · BẮT 58 · SỐNG 0 · HỎNG 0 · LẠC 0**.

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
| client/src/pages/Kho/ThongTinKhach.jsx — thu gọn hỏi (A5) | BV-QUANTT1-THU-GON · VS-QUANTT1-THU-GON-KHONG-DONG |
| client/src/components/ThongTinMon.jsx — form ghi sổ chưa lưu, gốc sau Lưu, thứ tự tích không tính (A5) | BV-QUANTT1-FORM-SO · VS-QUANTT1-FORM-GOC-SAU-LUU · BV-QUANTT1-THU-TU-TICH |
| client/src/components/ThanhLuu.jsx useChuaLuu — beforeunload (A5 rời trang) | BV-QUANTT1-BEFOREUNLOAD |
| client/src/pages/Kho/SanPham.jsx — nút lui món đọc sổ (A5 chuyển món) | BV-QUANTT1-LUI-MON · VS-QUANTT1-LUI-MON-DI-LUON |
| client/src/components/NutLui.jsx — nút ← hỏi (A5 rời trang) | BV-QUANTT1-NUTLUI · VS-QUANTT1-NUTLUI-DI-LUON |
| client/src/pages/Settings.jsx — đổi thẻ hỏi bằng HopHoi (A5 hộp mới) | BV-QUANTT1-DOI-THE · VS-QUANTT1-DOI-THE-BO-ELSE |
| client/src/components/Layout.jsx — menu chính (thanh trái, thanh đáy), Màn khách, Đăng xuất hỏi (A5) | BV-QUANTT1-MENU-TRAI · BV-QUANTT1-MENU-DAY · BV-QUANTT1-MAN-KHACH · BV-QUANTT1-DANG-XUAT · BV-QUANTT1-HOP-MENU |
| client/src/pages/Settings.jsx — hộp nằm ở thẻ Giờ mở cửa (A1) | BV-QUANTT1-HOP-O-WEB-CAI-DAT |
| client/src/pages/CaiDat/ThongTinQuan.jsx — tên luôn in, nút "Dùng theo", sổ chưa lưu (A1–A3, A5) | BV-QUANTT1-TEN-LUON-IN · VS-QUANTT1-DUNG-THEO-RONG · BV-QUANTT1-SO-THONG-TIN-QUAN |
| HOP_DONG_API_KH.md — v45 (A4) | BV-QUANTT1-HD-MAY-DOC · BV-QUANTT1-HD-PHIEN-BAN · BV-QUANTT1-HD-GHI-CHU |

Đủ 58 tên: BV-QUANTT1-EMAIL, VS-QUANTT1-EMAIL-BO-TRAN, BV-QUANTT1-TRAN, VS-QUANTT1-TRAN-LECH-MOT, BV-QUANTT1-BAN-DO, VS-QUANTT1-TRAN-TREN-CHU-GO, BV-QUANTT1-TEN-O, BV-QUANTT1-KIEU-CHU, VS-QUANTT1-EMAIL-SO-CUNG, VS-QUANTT1-BAN-DO-HTTP, VS-QUANTT1-BAN-DO-DUOI, VS-QUANTT1-BAN-DO-MAPSX, VS-QUANTT1-BAN-DO-USER, BV-QUANTT1-CO-WEB, VS-QUANTT1-CO-WEB-TRUONG-LA, VS-QUANTT1-CO-WEB-IN, BV-QUANTT1-GOI-KIEM, BV-QUANTT1-SACH, BV-QUANTT1-AN-WEB, VS-QUANTT1-AN-WEB-MAC-DINH, BV-QUANTT1-KHOA-BAN-DO, VS-QUANTT1-QUAN-ROUTE, BV-QUANTT1-XOA-NULL, VS-QUANTT1-XOA-MOI-NULL, VS-QUANTT1-HD-CO-TEN, VS-QUANTT1-HD-CO-THU-HAI, BV-QUANTT1-CHU-RIENG-DOCCHU, VS-QUANTT1-CHU-RIENG-THO, VS-QUANTT1-WEB-DAO, BV-QUANTT1-COTHAYDOI-GOC, VS-QUANTT1-HOI-VAN-DI, BV-QUANTT1-CHAN-LINK, VS-QUANTT1-CHAN-LINK-KHONG-CHAN, VS-QUANTT1-CHAN-LINK-LUON-CHAN, BV-QUANTT1-THU-GON, VS-QUANTT1-THU-GON-KHONG-DONG, BV-QUANTT1-THU-TU-TICH, BV-QUANTT1-FORM-SO, VS-QUANTT1-FORM-GOC-SAU-LUU, BV-QUANTT1-BEFOREUNLOAD, BV-QUANTT1-LUI-MON, VS-QUANTT1-LUI-MON-DI-LUON, BV-QUANTT1-NUTLUI, VS-QUANTT1-NUTLUI-DI-LUON, BV-QUANTT1-DOI-THE, VS-QUANTT1-DOI-THE-BO-ELSE, BV-QUANTT1-MENU-TRAI, BV-QUANTT1-MENU-DAY, BV-QUANTT1-MAN-KHACH, BV-QUANTT1-DANG-XUAT, BV-QUANTT1-HOP-MENU, BV-QUANTT1-TEN-LUON-IN, VS-QUANTT1-DUNG-THEO-RONG, BV-QUANTT1-SO-THONG-TIN-QUAN, BV-QUANTT1-HOP-O-WEB-CAI-DAT, BV-QUANTT1-HD-MAY-DOC, BV-QUANTT1-HD-PHIEN-BAN, BV-QUANTT1-HD-GHI-CHU.

## Kiểm (bước 6)

- `npm test -- --day-du` ở 0390e726: PASS 209 · FAIL 1 — `✗ cong_cu/thu_BAO1b.js C5 Settings.doiThe hỏi lại khi coChuaLuu()`: bài cũ khoá
  `window.confirm`, phiếu A5 đổi sang hộp HopHoi → bài SỬA theo LUAT §6.8 (ccf10348): đỏ trên gốc (128/1), xanh trên code mới (129/0),
  thêm `SỐ CA` + bằng chứng (81ec6611). Không nới bài: ca mới đòi đúng `setHoiThe(hoiBo(` sau `coChuaLuu()` + `<HopHoi hoi={hoiThe}`.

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
| doiThe / lui chỉ dò chuỗi | logic hỏi dồn vào `diHoacHoi` (thử HÀNH VI ở E5–E5c); doiThe một dòng `if (t !== tab) diHoacHoi(di, setHoiThe); else di();` khoá đủ câu; F3 khoá cả câu `lui` | E5, E5b, E5c, F5, F3 | VS-QUANTT1-HOI-VAN-DI · VS-QUANTT1-DOI-THE-BO-ELSE · VS-QUANTT1-LUI-MON-DI-LUON · VS-QUANTT1-NUTLUI-DI-LUON |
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
