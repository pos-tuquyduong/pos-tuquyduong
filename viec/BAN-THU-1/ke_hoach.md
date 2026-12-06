# BAN-THU-1 — kế hoạch

## Đã đọc (HEAD 911541f)
- `server/kho/banHang.js` (166 dòng): `docKhaNang` :27, `chuaSan` :47, `xetDu` :73, `kiemDuHang` :97, `truKhoDon` :106, `huyPhieuBan` :129, `tonMenu` :140, `monChuaSan` :158.
- Người gọi (grep `tonMenu\|kiemDuHang\|truKhoDon\|huyPhieuBan` trong server/):
  - `routes/products.js:50` `tonMenu` trong `layMenuQuay` — MỌI menu (quầy, `/api/kh/menu`, màn khách `utils/manKhach.js:123`, đơn App `utils/donApp.js:213–223`,
    quảng cáo, `kho/mon.js:336` trangThaiBan) đều qua hàm này.
  - `utils/giuCho.js:119` `kiemDuHang` (tạo phiên chờ trả — quầy QR / tiền mặt, App).
  - `routes/orders.js:1213` `truKhoDon` — mọi lối tạo đơn (quầy, chốt phiên, App) qua taoDonGoc.
  - `routes/orders.js:1853, 2009` `huyPhieuBan` (huỷ / xoá đơn) — đi theo phiếu của đơn (dữ liệu), KHÔNG theo công tắc.
  - `kho/viec.js:202–207` `monChuaSan`, `tonMenu`, `kiemDuHang` — Việc hôm nay (Cấm sửa, phải GIỮ NGUYÊN theo A2).
- `routes/settings.js:139–265` PUT /settings: cổng `CHI_CHU_QUAN` theo khoá (kho_*, hoá đơn, danh_gia_*, qua_chao_mung_*), khối `khoaSai` 0/1 → 400 `CAI_DAT_KHONG_HOP_LE`.
  Khoá `ban_khong_kiem_kho` KHÔNG bắt đầu `kho_` → phải thêm cổng riêng.

## Phần 1 — máy chủ
- **A (chọn):** `banHang.js` thêm `KHOA_BAN_KHONG_KIEM` + `dangBanKhongKiem(csdl)` (MỘT chỗ đọc: `value === '1'`, không có / khác = tắt).
  `tonMenu(csdl, bayGio, { theoCongTac = false } = {})` và `kiemDuHang(csdl, items, { bayGio, theoCongTac = false })`: tham số MẶC ĐỊNH tắt → lời gọi cũ
  (kho/viec.js — Việc hôm nay, Cấm sửa) giữ nguyên hành vi; `products.js` và `giuCho.js` truyền `theoCongTac: true` (1 dòng mỗi file).
  `truKhoDon` (chỉ một người gọi — đơn bán) tự đọc công tắc: bật → `{ bo_qua_kho: true }`, không phiếu, không trừ. `orders.js` không đổi.
  `huyPhieuBan` không đổi (theo phiếu của đơn). ~15 dòng.
- **B:** đặt kiểm công tắc ở từng người gọi (products / giuCho / orders) — 3 chỗ lặp vị từ "bật thì bỏ kho", sai luật "một quy tắc một chỗ"; ~15 dòng. Loại.
- **C:** đọc công tắc bên trong `tonMenu` / `kiemDuHang` mặc định — đổi luôn Việc hôm nay (kho/viec.js gọi không tham số), trái A2 "giữ nguyên". Loại.
- `settings.js`: thêm cổng `CHI_CHU_QUAN` cho khoá này (403 với quản lý; nhân viên đã 403 ở cổng `manage_settings` / vai trò) + thêm vào khối `khoaSai` 0/1. ~5 dòng.
- **Dấu của đơn bán lúc bật:** chọn cách ít đổi cấu trúc nhất phiếu cho phép — `truKhoDon` trả `{ bo_qua_kho: true }`; dữ liệu lưu lại = đơn có món thật mà KHÔNG có phiếu
  `ban_hang`. Không thêm cột (đổi cấu trúc DB = dừng hỏi), không ghi `notes` (in lên bill). Ghi Phát hiện: đơn trước KHO-3a cũng không có phiếu.

## Phần 2 — giao diện
- **A (chọn):** MỘT file mới `client/src/pages/CaiDat/BanKhongKiemKho.jsx`: hook đọc `GET /settings` (utils/api.js), `DaiBanKhongKiem` (dải vàng một dòng) và thẻ
  bật / tắt (chỉ chủ quán có nút; bật hỏi lại đúng câu phiếu). Gắn: `BanHang/BanHangMoi.jsx` (đầu cột món) + `Kho/index.jsx` (đầu trang + thẻ trong tab
  Thiết lập › Cài đặt kho — "cạnh các cài đặt kho"). CSS một lớp trong `index.css`. ~50 dòng.
- **B:** nhúng thẻ vào `Settings.jsx` (một tab mới) — thêm tab trong `theCaiDat.js` (ngoài Phạm vi) và xa cài đặt kho. Loại.
- Chữ dải: "Đang bán không kiểm kho — tắt ở Kho › Thiết lập › Cài đặt kho".

## Ca thử (cong_cu/thu_BANTHU1.js) ↔ Nghiệm thu
| Ca | Nghiệm thu |
|---|---|
| T01 không có khoá → tắt: menu món chưa công thức `chua_cong_thuc`, POST /orders 400 CHUA_CO_CONG_THUC | A1 mặc định, A3 |
| T02 PUT nhân viên 403 · quản lý 403 CHI_CHU_QUAN · chủ '2' / 'true' 400 CAI_DAT_KHONG_HOP_LE (khoá không ghi) · chủ '1' 200 | A1 |
| T03 bật: menu quầy mọi món `{null, true, false}` + sellable; /api/kh/menu món chưa công thức `con_hang` true | A2 tonMenu |
| T04 bật: POST /orders món chưa công thức + làm sẵn vượt tồn → 200; tồn mọi lô / số dòng phiếu KHÔNG đổi; không phiếu bán | A2 truKhoDon, A5 |
| T05 bật: phiên quầy (giuCho) món chưa công thức → 200, chốt → đơn, kho không đổi | A2 kiemDuHang |
| T06 bật: App báo giá + đặt đơn món chưa công thức → 200 | A2 (đơn App) |
| T07 bật: huỷ đơn bán lúc bật → 200, kho không đổi | A2 huỷ |
| T08 bật: Việc hôm nay giữ nguyên — `/kho/mon-chua-san` còn món, `tonMenu`/`kiemDuHang` không tham số vẫn chặn | A2 cuối |
| T09 đơn tạo lúc TẮT, huỷ lúc BẬT → trả kho đúng lô | A2 |
| T10 đơn tạo lúc BẬT, huỷ lúc TẮT → không trả gì, không lỗi | A2 |
| T11 tắt ('0'): món chưa công thức lại 400; món làm sẵn trừ đúng 1 (K5); vượt tồn → HET_HANG | A3, A5 |
| T20–T24 giao diện: dải hiện / ẩn theo '1' / '0' / thiếu; bật hỏi lại (huỷ → không PUT); PUT đúng khoá + giá trị; nút chỉ chủ quán; gắn ở Bán hàng + Kho | A4 |
| — thử tay chủ quán | A6 (máy không kiểm) |

Ca hai người cùng bấm: công tắc không ghi tiền; đơn đua đã có lưới KHO-3a. Không thêm ca đua (ghi CHƯA KIỂM).

## Luồng hợp lệ phải KHÔNG bị chặn (K5)
- Tắt: mọi bài KHO-3a / TOPPING-1 / KHO-TOPPING-HIEN-1 xanh nguyên (npm test).
- Quản lý / chủ đổi khoá khác cùng lúc (không gửi khoá này) → không dính cổng mới.
- Chủ gửi '0' → 200 (T11).
- Huỷ đơn bán lúc tắt (có phiếu) → trả kho (T09).

## Đường song song cần canh (K4)
- Mọi menu qua `layMenuQuay` (một chỗ). Mọi đơn qua `truKhoDon` (một chỗ). Phiên qua `giuCho.taoPhien` (một chỗ gọi kiemDuHang ngoài viec.js).
- `huyPhieuBan` hai chỗ gọi (huỷ, xoá) — không đổi, đi theo dữ liệu.
- `kho/mon.js` trangThaiBan đọc menuQuay → khi bật nói "bán được" (đúng thực tế) — ngoài Phạm vi, ghi Phát hiện.
