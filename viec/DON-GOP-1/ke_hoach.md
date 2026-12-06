# DON-GOP-1 — kế hoạch (máy Sonnet, 06.12.2026)

Đã đọc trong lượt này: `client/src/pages/Orders.jsx` (1304 dòng), `DonApp.jsx` (124), `QuanLy/menu.js`, `server/routes/orders.js:82-154` (GET /),
`server/utils/donApp.js` (88 tienTrinh · 573 dsQuay · 597 doiTienTrinh · 490 GIAO_APP), `server/utils/giaoHang.js:48-54, 413, 825`,
`server/routes/kh/quay.js`, `utils/hangDoiIn.js:141, 226` (tam_dung_app), `ban_mau_pos/DAC_TA.md` + `ban_mau_pos.html:797-870` (manLS / ngan).
**Chưa đọc được:** trang mẫu Artifact tab ⑦ (công cụ đọc artifact bị người gác chặn) — làm theo chữ của phiếu A1–A11.

## Quyết định thiết kế (phiếu chưa nói rõ — chọn cách ít dòng nhất, ghi để chủ quán soát)
1. **Bộ lọc nguồn chồng nhau, không cắt rời:** 🏪 Quầy = đơn tạo ở quầy (`nguon=quay`) · 📱 App = đơn có `ma_app` (đến lấy LẪN giao) · 🛵 Giao = đơn có thẻ giao (App lẫn quầy).
   Lý do: số đỏ ở "Đơn" = đơn App mới (gồm App giao) → bấm vào `?loc=app` phải thấy đúng chúng. Số trên mỗi nút là số đơn của chính nút đó.
2. **Đơn mang từ ngày trước** (App / giao chưa xong): máy chủ thêm vào khi client gửi `cho_cu=1` (client chỉ gửi khi khoảng ngày chứa hôm nay). Đánh `tu_truoc: true`.
   **Tổng tiền dưới bảng KHÔNG cộng đơn `tu_truoc`** (tiền của hôm trước không chạy vào doanh thu hôm nay) — dòng ghi "+ k đơn từ hôm trước".
3. **Đơn nạp / gift** (`khong_doanh_thu`) tính cờ ngay trong câu SELECT chính (`EXISTS … product_id <= ID_NAP_TU`, cùng hằng với `sqlDonNap`) — không thêm truy vấn.
4. **Nút "Nhận":** gọi ĐÚNG route cũ `POST /kh/don-app/:app_id/dang-lam` (hàm `doiTienTrinh`, đơn App giao đi nhánh `giaoHang.nhanDon`). Chữ nút do `GET /in/tom-tat`
   (`bat && !tam_dung_app` → "Nhận + In"; `tam_dung_app` → "Nhận" + dòng nhỏ; trạm tắt → "Nhận"). Nút KHÔNG tạo lệnh in.
5. **"Mở ở Bán hàng"** = về `/` (màn Bán hàng thật hiện KHÔNG có dãy bill chờ thu — grep `cho_thu|cho-thu` trong `client/src/pages/BanHang` rỗng). Dòng KHÔNG có nút thu.
   Nút "Xác nhận TT" (pay-debt, dữ liệu nợ cũ) ở khung chi tiết đơn **giữ nguyên như hôm nay** — không mở rộng, ghi Phát hiện (luật 6.6).
6. **Xoá `DonApp.jsx`** (không để code chết). `vao_vi` (tiền về vào ví khách, không có đơn thật), công tắc "Máy ở quán" + "Thử chuông" chuyển sang `Orders/ThanhDonApp.jsx`.

## Phương án cho từng phần
| Phần | A (chọn) | B | Chọn vì |
|---|---|---|---|
| Máy chủ | `utils/donQuay.js` mới (~90 dòng): `ganThongTinDon(orders)` = 2 truy vấn cả trang (đơn App theo `order_id` · thẻ giao theo `order_id`), `donChoTuTruoc(tuNgay)` = 1 truy vấn; `orders.js` GET / gọi 2 hàm (≈ +12 dòng). Dùng lại `GIAO_APP` (export từ donApp.js). | Viết thẳng trong `orders.js` (+~70 dòng, file đã 2068 dòng) | A: `orders.js` quá lớn, hàm dùng lại được, bài thử gọi thẳng hàm |
| Phép tính màn | `client/src/pages/Orders/donGop.js` THUẦN (~110): `buocCua`, `hanhDong`, `locDon`, `demLoc`, `tongHien`, `chuNutNhan`; bài thử nạp bằng Node ESM như `donAppDai.js` | Để trong `.jsx` | A: bài thử không cần render React |
| Giao diện | `Orders/DanhSachDon.jsx` (bảng + thẻ điện thoại + thanh lọc) · `Orders/PhanBuoc.jsx` (thanh bước + giờ + 🛵 theo dõi) · `Orders/ThanhDonApp.jsx`; `Orders.jsx` chỉ thay khối bảng cũ (≈ −180 / +40 dòng) | Viết tất cả vào `Orders.jsx` | A: `Orders.jsx` đã 1304 dòng |
| Menu | `menu.js`: bỏ mục `/don-app` khỏi `MAY_TINH` + `THEM_DIEN_THOAI`, "Đơn hàng" → "Đơn"; `soDo('/orders', {donApp})`. `App.jsx`: `/don-app` → `<Navigate to="/orders?loc=app" replace />`. `Layout.jsx` KHÔNG sửa (nó gọi `soDo(item.to, …)` nên tự đúng). | — | Cấm đụng Layout |
| Bản mẫu | `ban_mau_pos.html`: menu "📦 Đơn" thay "📜 Lịch sử đơn", thanh lọc nguồn + "Chỉ đơn đang chờ", cột Bước + thanh bước, nút "Nhận", ngăn phải có giờ từng bước; thêm `thu/thu_dg.js` (≥ 18 phép); `DAC_TA.md` ghi mục mới | — | CLAUDE.md §9: sửa mẫu trước |

Ước lượng: máy chủ ~100 · phép tính ~110 · giao diện ~330 (đã bù −180 bảng cũ) · bản mẫu ~120 · bài thử mới ~260 + sửa ~12 bài cũ (xem rủi ro).
Vượt ngân sách "~300 dòng code" ở phần giao diện — lý do: hai màn (Đơn hàng + Đơn App) gộp một nên phải mang cả luồng Nhận/Xong/Huỷ/Cách pha/vào ví sang.

## Bài thử cũ phải sửa vì hành vi ĐÃ DUYỆT đổi (luật 8 — bản mới ĐỎ trên gốc, không vào "Bài thử cũ sửa")
Menu: `thu_BH2` (F1, F2) · `thu_GIAODIEN1` (A15, A16, B1–B5) · `thu_GIAODIEN5` (A2h, D1d, D4a, D4c, E1a). Màn `DonApp.jsx` bị xoá: `thu_AMTHANH1` G14 · `thu_BAO1a`
(2 bảng) · `thu_CKNOIDUNG1` L13 F6 · `thu_GIAODIEN4b` (FILE_C, C1c, C1d) · `thu_HUONGDANPHA1` A2o/A2s/A2n · `thu_KHNAP1` E1 · `thu_KHMUA1`/`thu_HUY1` nếu chúng đọc `DonApp.jsx`
(sẽ `grep` lại lúc làm). Mỗi bài sửa có dòng `SỐ CA` ở `bang_chung_do.txt`; trước khi chốt sẽ CHẠY bản gốc từng bài trên code mới.

## Ca thử (ánh xạ 1-1 với Nghiệm thu) — `cong_cu/thu_DONGOP1.js`
| Mục | Ca |
|---|---|
| A1 | menu máy tính 6 mục có "Đơn" `/orders`, KHÔNG có `/don-app`; điện thoại "Thêm" không có Đơn App; `soDo('/orders',{donApp:3})=3`, `soDo('/don-app',…)=0`; `App.jsx` có `/don-app`→`/orders?loc=app` |
| A2 | `locDon`/`demLoc`: Tất cả/Quầy/App/Giao đếm đúng, App-giao nằm cả ở App lẫn Giao; "Chỉ đơn đang chờ"; ô tìm (mã / SĐT / tên); `?loc=` hợp lệ/lạ → tất cả; máy chủ: đơn App + giao CHƯA XONG của ngày trước có mặt khi `cho_cu=1`, vắng khi không gửi, đơn đã xong/huỷ vắng |
| A3 | `buocCua`: App lấy 3 bước (`''`/dang_lam/xong); giao 6 bước đủ 6 trạng thái thẻ (+ `dang_goi`/`chuyen_huy` → Đang pha); `giao_loi`/`da_dong`/`huy` nhãn riêng; đơn quầy chỉ Đã thu/Chưa thu; huỷ = "Đã huỷ" xám |
| A4 | `chuNutNhan`: 3 trường hợp; server: bấm Nhận gọi route cũ → `tien_trinh_quay='dang_lam'`; bấm trùng → 409 như cũ (giả lập quầy `cong_cu/gia_lap` đã có cho KHMUA1) |
| A5 | khung chi tiết: mốc giờ từng bước, bước hiện tại tô cam; thẻ 🛵 3 trạng thái (chưa gọi xe / đang tìm / tài xế + `tel:`); nút "→ Xong" chỉ khi App lấy ở Đang làm |
| A6 | `hanhDong` đơn Chưa thu = `['mo_ban_hang']`, **KHÔNG** có 'thu' (ca "phải KHÔNG"); hoàn tác 5 giây không thêm; công tắc "Máy ở quán" nằm trong `ThanhDonApp.jsx` |
| A7 | `tongHien`: không cộng huỷ, nạp/gift, `tu_truoc`; theo bộ lọc đang xem |
| A8 | máy chủ `GET /orders`: có `nguon`, `ma_app`, `app_id`, `tien_trinh_quay`, mốc giờ, `giao{…}`; số truy vấn cho 30 đơn = cố định (đếm bằng bọc `query`) — không N+1; hợp đồng `/api/kh` không đổi (`thu_HOPDONG_KH.js`) |
| A9 | `index.css`: lớp thẻ điện thoại + bộ lọc cuộn ngang (dò file CSS như `thu_GIAODIEN5`) · GIAO-DIEN-5 nút ← giữ |
| A10 | khách A/B không lẫn: đơn App của khách B không hiện thông tin khách A; đột biến VS-/BV- (mục dưới) |

K5 — luồng hợp lệ phải KHÔNG bị chặn/mất: đơn quầy thường · đơn App đã xong · đơn nạp/gift (vẫn hiện, không vào tổng) · đơn App giao · đơn quầy giao (bắt đầu ở `dang_pha`, không có "Nhận") · dữ liệu cũ `payment_status='partial'` (hiện "Nợ", giữ "Xác nhận TT" ở chi tiết).
Đường song song (K4): mọi chỗ gọi `/kh/don-app` ở client (`DonAppNoi.jsx` — cấm sửa, chạy qua redirect) · mọi `to: '/don-app'` (menu.js 2 chỗ) · `soDo` · `loiThem.orders` ('Hoàn tiền') giữ · `?code=&ngay=` của GOI-2 phải còn chạy.

## Đột biến dự kiến (`dot_bien.py`)
VS-: `buocCua` đếm `dang_goi` thành bước 3 · `chuNutNhan` chữ "Nhận + In" khi `tam_dung_app` · lọc App bỏ App-giao · `tongHien` cộng đơn huỷ · cho_cu lấy cả đơn đã xong.
BV-: gỡ `ganThongTinDon` khỏi GET / · gỡ `cho_cu` · gỡ `soDo('/orders')` · gỡ redirect `/don-app` · hàng "Chưa thu" thêm lại nút thu · hai truy vấn → vòng lặp N+1.

## Rủi ro
- Ripple ~12 bài cũ pin chữ trong `DonApp.jsx` / menu — làm từng bài, chạy gốc trước.
- `Layout.jsx` còn dòng `{ to: '/don-app', icon: Bell }` (cấm sửa) — vô hại, ghi Phát hiện.
- `client/dist` phải build + `--day-du`.
- CHƯA KIỂM: chuông, tiếng, bấm tay trên điện thoại, giao Ahamove thật.

## Bổ sung sau khi agent phụ soát (đã grep lại ở bước làm; chỉ là danh sách "chạy trên gốc trước")
- Ngoài phạm vi: KHÔNG. `cong_cu/gia_lap/**` chỉ DÙNG, không sửa.
- Bài đọc `Orders.jsx` cần chạy lại sau khi bỏ khối bảng: `thu_GIAODIEN2` C2 · `thu_GIAODIEN4` (TRANG_B1) · `thu_GIOVN1`:185 · `thu_GOI1` B6e (`?code=` / `?ngay=`) ·
  `thu_KHACHCK1`:277 · `thu_LOGOCHO1`:198 · `thu_QUAYUI1` D4 · `thu_TIENKHOA2` A4e (payDebt). Bài đọc `menu.js` (`luoiQuanLy`/`loiThem`): `thu_GIAODIEN4`:265 · `thu_GONMENU1/2` · `thu_DANHGIA1`:393.
- Bản mẫu: giữ `S.man='ls'` làm tên nội bộ để `thu_dd.js` / `thu_hd.js` không phải sửa; chỉ đổi nhãn menu + nội dung màn.
- Thêm ca: nút ngày (Hôm nay / Hôm qua / 7 ngày / Chọn ngày) · nút Huỷ / In lại / Cách pha còn mặt ở chi tiết · tab "Sự cố" còn · đơn App giao bấm Nhận đi nhánh `giaoHang.nhanDon` (thẻ giao `moi` → `dang_pha`).
- A10 còn phải chạy: `/ra-soat`, `node tu_chay/cong.js chay`, `--day-du`.
