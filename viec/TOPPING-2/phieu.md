# TOPPING-2 — Bỏ giới hạn "tối đa 3 phần mỗi topping": số phần tối đa nằm trong Cài đặt, mặc định 10 (coi như không giới hạn)

<!-- Phiếu do chat POS soạn 29.11.2026 (bàn 42, main d4f446a9). Máy: Claude Code · SONNET. Việc nhỏ, chạy thẳng (không chờ duyệt kế hoạch):
     công thức tiền KHÔNG đổi (giá topping × phần × ly vẫn tra ở DB), chỉ đổi con số giới hạn và nơi đặt nó.
     Nguồn: thư App KH 29.11 (claude/YEU_CAU_APPKH_GUI_POS_29112026.md) — chủ quán chốt 29.11 "không nên giới hạn khách hàng".

     CHAT ĐÃ ĐỌC (main d4f446a9):
       - server/utils/topping.js:10 `TOPPING_TOI_DA_PHAN = 3` (viết cứng); :46–47 chặn `phan > TOPPING_TOI_DA_PHAN` → TOPPING_SO_PHAN (lời "từ 1 tới 3 phần");
         :92 xuất hằng số. `dongTopping(queryOne, …)` :34 — orders.js:505 gọi trong đường tạo đơn (App KH đi cùng đường qua donApp).
       - server/routes/products.js:17, :78 menu QUẦY trả `topping_toi_da_phan: TOPPING_TOI_DA_PHAN`.
       - server/routes/kh/index.js:26, :160 `GET /api/kh/menu` trả cấp ngoài `topping_toi_da_phan`.
       - client/src/pages/BanHang/KhungChonMon.jsx:15 `const toiDa = Number(sp.topping_toi_da_phan) || 1`; :18 báo "Tối đa n phần mỗi topping".
       - server/routes/settings.js:121–124 owner/manager sửa cài đặt; :170–173 mẫu kiểm `voucher_toi_da` (số nguyên 1–10, CAI_DAT_KHONG_HOP_LE) — CHÉP mẫu này.
         client/src/pages/CaiDat/MauVoucher.jsx:29/66/85 mẫu ô số + lưu qua api.put('/settings').
       - HOP_DONG_API_KH.md:54 "topping_toi_da_phan (hôm nay 3)"; :58, :61 TOPPING_SO_PHAN; nhật ký v20 :497. Hợp đồng đang PHIEN_BAN 21.
       - cong_cu/thu_TOPPING1.js: T15b (4 phần → lỗi), T48b (= 3), T50 (= 3), T33b (App 4 phần → 400) — khoá số 3 cũ.

     CHAT QUYẾT (đơn giản nhất, App KH KHÔNG phải đổi code): trường `topping_toi_da_phan` GIỮ NGHĨA CŨ "mỗi topping tối đa bấy nhiêu phần một ly" và
     LUÔN là số nguyên — chỉ đổi giá trị: theo Cài đặt, chưa đặt = 10. KHÔNG trả null (App xin null = không giới hạn; trả số thì App làm đúng sẵn,
     quầy KhungChonMon.jsx:15 cũng không vấp `null || 1`). 10 phần một topping / ly = thực tế không giới hạn, vẫn chặn gõ nhầm 999. -->

## Mục tiêu
Khách và quầy chọn bao nhiêu phần topping cũng được trong mức hợp lý: giới hạn "3 phần" viết cứng trong code được thay bằng một ô trong **Cài đặt**,
mặc định **10** (coi như không giới hạn, chỉ để chặn gõ nhầm). Chủ quán đổi được từ 1 tới 20.

## Nghiệm thu
### A. Máy chủ — MỘT chỗ đọc
- A1 `server/utils/topping.js`: bỏ hằng số 3; thêm hằng số có tên `TOPPING_PHAN_MAC_DINH = 10`, `TOPPING_PHAN_TRAN = 20` và MỘT hàm `docToiDaPhan(queryOne)`
  đọc khoá `topping_toi_da_phan` trong `pos_settings`: trống / thiếu / hỏng → 10; số nguyên 1–20 → số đó.
- A2 `dongTopping` dùng `docToiDaPhan` (đọc MỘT lần mỗi lần gọi, cùng `queryOne` đang truyền — chạy được trong giao dịch của orders.js; KHÔNG sửa orders.js).
  Lời lỗi TOPPING_SO_PHAN ghi đúng số đang áp ("từ 1 tới 10 phần một ly…"). Mã lỗi, các chặn khác (số nguyên ≥ 1, mỗi topping một lần, ≤ 10 phần tử
  topping / ly theo danh sách cho phép) GIỮ NGUYÊN.
- A3 Menu quầy (products.js:78) và `GET /api/kh/menu` (kh/index.js:160) trả `topping_toi_da_phan` = `docToiDaPhan` (luôn số nguyên).
- A4 `PUT /settings` (settings.js, chép mẫu `voucher_toi_da` :170): khoá `topping_toi_da_phan` nhận chuỗi rỗng (= về mặc định 10) hoặc số nguyên 1–20; sai →
  400 `CAI_DAT_KHONG_HOP_LE`, không ghi khoá nào. Quyền: như mọi cài đặt bán hàng (owner / manager).
### B. Màn
- B1 Cài đặt: một ô "Số phần tối đa mỗi topping / ly" (trống = 10), đặt cạnh chỗ cài bán hàng phù hợp nhất trong `client/src/pages/CaiDat/**` hoặc
  `Settings.jsx` (máy chọn, ghi lý do một dòng). Nhân viên chỉ xem.
- B2 Quầy `KhungChonMon.jsx`: không đổi hành vi ngoài số mới (vẫn đọc `topping_toi_da_phan` máy chủ trả). Sửa phòng thủ `|| 1` thành mặc định 10 nếu
  trường thiếu (máy chủ cũ) — khớp A1.
### C. Hợp đồng `/api/kh` (LUAT §2)
- C1 `HOP_DONG_API_KH.md`: dòng :54 đổi "(hôm nay 3)" → "theo Cài đặt POS, chưa đặt = 10, trần 20; luôn là số nguyên"; ghi chú TOPPING_SO_PHAN theo số này.
  Tăng `PHIEN_BAN` lên số KẾ TIẾP lúc gộp (hôm nay 21 → 22; MATKHAU-1 / KH-MUA-2 đang chạy song song cũng đổi hợp đồng — chat đánh lại số khi ghép) + dòng
  nhật ký cuối file. `cong_cu/thu_HOPDONG_KH.js` xanh.
### D. Kiểm
- D1 `cong_cu/thu_TOPPING2.js` (giả lập máy chủ thật + CSDL thử) ĐỎ trên gốc. Ca bắt buộc: chưa cài → 10 phần ĐẠT, 11 phần → TOPPING_SO_PHAN (ngay trên / ngay dưới
  ngưỡng); cài 4 → 4 ĐẠT, 5 lỗi; cài 1 → 2 lỗi; cài 20 → 20 ĐẠT, 21 lỗi; khoá hỏng ("abc", "0", "21", "2.5") trong DB → coi như 10; PUT /settings 0 / 21 / 2.5 / chữ →
  400 CAI_DAT_KHONG_HOP_LE, "" → về 10; menu quầy + `/api/kh/menu` trả đúng số đang áp (trống → 10, cài 4 → 4); App đặt đơn 5 phần khi chưa cài → ĐẠT, tiền =
  giá topping × 5 × số ly (số tính tay); nhân viên PUT → 403.
- D2 `thu_TOPPING1.js` T15b / T48b / T50 / T33b khoá số 3 cũ → bài SỬA thường (LUAT §6.8, ghi `SỐ CA`): đổi về số mới, mỗi bài có ca ĐỎ trên gốc.
- D3 K5 phải KHÔNG bị chặn: đơn quầy topping 1–3 phần như cũ · đơn App có topping · món không topping · gói / Flash / voucher có topping (bài TOPPING-1 còn lại xanh).
- D4 Đột biến (có đối chứng): mặc định về 3 · bỏ đọc Cài đặt (luôn 10) · nới `>` thành `>=` sai ngưỡng · bỏ kiểm PUT (nhận 0 / 21) · menu App trả hằng số cũ.
- D5 `/ra-soat`, `npm test`, `--day-du`, `node tu_chay/cong.js chay` ĐẠT. Thử tay (báo cáo): (1) quầy chọn món có topping, bấm topping 5 lần → giỏ ghi 5 phần, tiền
  đúng; (2) Cài đặt đặt 2 → bấm lần 3 báo "Tối đa 2 phần"; (3) xoá ô về trống → lại được tới 10.

## Phạm vi
- viec/TOPPING-2/**
- server/utils/topping.js
- server/routes/products.js
- server/routes/kh/index.js
- server/routes/settings.js
- client/src/pages/BanHang/KhungChonMon.jsx
- client/src/pages/CaiDat/**
- client/src/pages/Settings.jsx
- client/dist/**
- HOP_DONG_API_KH.md
- cong_cu/thu_TOPPING2.js
- cong_cu/thu_TOPPING1.js
- cong_cu/thu_HOPDONG_KH.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~60 dòng code + ~200 dòng thử. **Phương án đơn giản nhất đã xét:** giữ trường cũ, luôn trả số (không thêm nghĩa `null`) → App KH không sửa code;
một hàm đọc Cài đặt dùng chung cho chặn + hai menu.

## Đổi cấu trúc DB
không (một khoá mới trong `pos_settings`, không cần bước nâng cấp).

## Thư viện mới
không

## Soát bảo mật
không (không đổi quyền, không đổi đường tiền ngoài con số giới hạn)

## Cấm
- KHÔNG sửa server/routes/orders.js, server/utils/donApp.js, server/routes/kh/** ngoài index.js, client/src/pages/Kho/**, index.css, Layout.jsx.
- KHÔNG đổi tên / kiểu trường `topping_toi_da_phan`, KHÔNG trả null.
