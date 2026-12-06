# DON-GOP-1 — Một mục "📦 Đơn": đơn quầy + đơn App + đơn giao trong MỘT danh sách theo giờ nhận

<!-- Phiếu do chat POS bàn 47 soạn 06.12.2026 12:00 (main 03362bc). Máy: Claude Code · SONNET. Việc thường (giao diện) → chạy thẳng.
     Chủ quán DUYỆT mẫu trang Artifact "Mẫu: xin duyệt in lại gift card · giao việc" tab ⑦ "Ý 3" (https://claude.ai/artifact/1XBnDNVqQf5N2Ga5qRCHpq)
     lúc 06.12 11:27 ("đồng ý"). Mẫu đó là bản vẽ — chép HÀNH VI, không chép mã.
     CHAT ĐÃ ĐỌC (main 03362bc): client/src/pages/QuanLy/menu.js MAY_TINH có 2 mục '/orders' Đơn hàng + '/don-app' Đơn App, THEM_DIEN_THOAI có '/don-app',
     soDo chỉ cho '/don-app'; client/src/pages/DonApp.jsx (124 dòng, GET /kh/don-app mỗi 15 s, nút Đang làm → Xong, Huỷ qua HopHuyDon, Cách pha, công tắc "Máy ở quán");
     client/src/pages/Orders.jsx (1304 dòng, tab 'orders' | 'damages'); server/routes/orders.js:82 GET / (chỉ pos_orders, không biết đơn nào là App / giao);
     bước có sẵn: pos_don_app.tien_trinh_quay '' → dang_lam → xong (+ luc_lam, luc_xong — nang_cap/006), server/utils/donApp.js:88 tienTrinh, :598 doiTienTrinh;
     giao: pos_giao_chuyen trang_thai moi → dang_pha (dang_goi / chuyen_huy) → tim_xe → doi_tai_xe → dang_giao → xong (+ giao_loi, huy), donApp.js:490 GIAO_APP,
     mốc nhan_luc · goi_luc · co_xe_luc · lay_hang_luc · xong_luc · huy_luc, tai_xe_ten / _sdt / _bien_so (nang_cap/021). Đơn App nối đơn thật qua
     pos_phien_thanh_toan.order_id ↔ pos_don_app.phien_id (donApp.js:437-439). Đơn App CHƯA trả không có pos_orders → không hiện ở quầy (giữ như hôm nay).
     In đơn App: trạm tự in khi tiền về (hangDoiIn.js:134 themDonApp), có công tắc tam_dung_app (hangDoiIn.js:141, :199). -->

**Không chờ duyệt** — làm hết, giữ đúng Nghiệm thu. Bản mẫu `ban_mau_pos/` (màn Lịch sử đơn) ĐÃ được chủ quán duyệt đổi qua trang mẫu tab ⑦ → sửa bản mẫu TRƯỚC (CLAUDE.md §9).

## Nghiệm thu
- A1 **Menu:** máy tính còn MỘT mục "Đơn" (`/orders`) thay cho "Đơn hàng" + "Đơn App"; số đỏ cạnh "Đơn" = số đơn App đang chờ quầy nhận (cùng số `soMoi` hôm nay đang
  gắn cho "Đơn App"). Điện thoại: thanh dưới giữ "Đơn"; ngăn "Thêm" BỎ "Đơn App". `/don-app` (link cũ, nút cũ, thông báo cũ) → chuyển về `/orders?loc=app` — không gãy.
- A2 **Một danh sách:** đơn quầy + đơn App (đã trả) + đơn giao xếp theo giờ nhận, mới nhất trên. Thanh lọc: **Tất cả · 🏪 Quầy · 📱 App · 🛵 Giao** (mỗi nút có số đơn),
  ô ngày (Hôm nay / Hôm qua / 7 ngày / Chọn ngày — dùng bộ chọn ngày đang có), ô tick **"Chỉ đơn đang chờ"**, ô tìm (mã đơn / SĐT / tên). `?loc=app|quay|giao` mở sẵn bộ lọc.
  Đơn App / giao CHƯA XONG của ngày trước vẫn hiện khi xem "Hôm nay" (như màn Đơn App hôm nay đang làm) — không đơn nào chờ mà bị khuất.
- A3 **Cột "Bước"** ĐÚNG như POS đang ghi (không thêm trạng thái mới):
  - App đến lấy: 3 bước Chờ quầy làm → Đang làm → Xong (`tien_trinh_quay`).
  - Giao (App lẫn quầy): 6 bước Chờ quán nhận → Đang pha → Tìm tài xế → Có tài xế → Đang giao → Đã giao (`pos_giao_chuyen.trang_thai`; giao_loi / huy hiện nhãn riêng).
  - Đơn quầy: KHÔNG có bước pha — chỉ nhãn Đã thu / Chưa thu (+ cách trả). Đơn huỷ: chữ xám "Đã huỷ".
  Thanh bước nhỏ (đoạn màu) + chữ bước hiện tại, như mẫu.
- A4 **Đơn App chờ quầy nhận** (bước 1): dòng tô đỏ nhạt + nút trên dòng. Bấm = đúng route "Đang làm" hiện có (donApp doiTienTrinh — bấm trùng 409 như cũ).
  Chữ nút: **"Nhận + In"** khi trạm in đang tự in đơn App (đơn đã vào hàng in lúc tiền về — nút KHÔNG tạo lệnh in mới); **"Nhận"** + một dòng nhỏ
  "Đang tạm dừng in đơn App (Trạm in)" khi `tam_dung_app` bật. Không đổi luật in.
- A5 **Bấm một dòng** → khung chi tiết (khung chi tiết đơn đang có, thêm phần mới): từng bước kèm GIỜ (luc_lam / luc_xong; nhan_luc / goi_luc / co_xe_luc / lay_hang_luc /
  xong_luc / huy_luc), bước đang ở tô cam. Đơn giao có thẻ **🛵 Theo dõi giao**: chưa gọi xe / đang tìm tài xế / tài xế (tên · biển số · SĐT · nút 📞 Gọi `tel:`).
  Đơn App lấy tại quầy ở bước Đang làm có nút "→ Xong" (route Xong hiện có). Nút Huỷ đơn, In lại, Cách pha: giữ đúng như màn Đơn hàng / Đơn App hôm nay (HopHuyDon, hienNutHuy).
- A6 **Luật bản mẫu giữ nguyên:** dòng "Chưa thu" có nút **"Mở ở Bán hàng"**, KHÔNG nút thu (luật 3). Hoàn tác 5 giây chỉ cho thao tác không in (luật 2). Tab "Sự cố" giữ.
  Công tắc "Máy ở quán" (chuông đơn App, lưu riêng máy) dời sang màn Đơn (khi lọc 📱 App hoặc đầu trang) — không mất.
- A7 **Tổng dưới bảng:** "N đơn · tổng tiền (không tính đơn huỷ)" theo bộ lọc đang xem; đơn nạp / gift không tính doanh thu (như stats hiện nay — sqlDonNap).
- A8 **Máy chủ:** dữ liệu để nhận ra App / giao / bước lấy từ MỘT chỗ (vd `GET /orders` trả thêm `nguon`, `ma_app`, `tien_trinh_quay`, mốc giờ, `giao{…}` bằng ≤ 2 truy vấn
  cho cả trang — không N+1, dùng lại hàm đọc của donApp.js nếu có). Không đổi cửa `/api/kh` (không đổi hợp đồng). Không đổi đường tiền, không đổi quyền.
- A9 **Điện thoại / máy tính bảng / máy tính** đều vừa: điện thoại bảng → thẻ (mã · giờ · khách · tiền · bước · nút), bộ lọc cuộn ngang. GIAO-DIEN-5 nút ← giữ.
- A10 Bài thử ĐỎ trên gốc (`cong_cu/thu_DONGOP1.js`): menu một mục + `/don-app` chuyển hướng; số đỏ ở "Đơn"; máy chủ trả đúng `nguon`/bước cho đơn quầy, App lấy, App giao,
  quầy giao, đơn App ngày trước chưa xong; lọc + "Chỉ đơn đang chờ"; dòng Chưa thu không có nút thu (ca phải KHÔNG có); nút Nhận gọi đúng route; khách A/B không lẫn.
  Đột biến ≥ 1 VS + 1 BV mỗi chỗ vá. `bash ban_mau_pos/chay_thu.sh` (số phép ≥ 186, thêm phép cho màn mới), `npm test`, `--day-du`, `/ra-soat`, `cong.js chay` ĐẠT.
- A11 Thử tay (chủ quán, điện thoại): mở Đơn → bấm 📱 App → thấy đơn App chờ tô đỏ, bấm "Nhận + In" → bước thành Đang làm; bấm 🛵 Giao → bấm một đơn giao xem thẻ tài xế.

## KHÔNG làm
- Không thêm bước pha cho đơn quầy, không thêm trạng thái mới, không đổi cách in, không đổi tiền / quyền / hợp đồng `/api/kh`.
- Không sửa thông báo / chuông / dải đơn App ở đầu trang (`DonAppNoi.jsx`, `Layout.jsx`, `ThongBao.jsx`, `thongBaoKho.js`) — việc TB-XEP-1 chạy song song.

## Phạm vi
- viec/DON-GOP-1/**
- ban_mau_pos/ban_mau_pos.html
- ban_mau_pos/DAC_TA.md
- ban_mau_pos/thu/thu_dg.js
- client/src/pages/Orders.jsx
- client/src/pages/Orders/**
- client/src/pages/DonApp.jsx
- client/src/pages/QuanLy/menu.js
- client/src/App.jsx
- client/src/utils/**
- client/src/index.css
- client/dist/**
- server/routes/orders.js
- server/utils/donApp.js
- server/utils/donQuay.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~300 dòng code (đa số giao diện) + ~250 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main. KHÔNG sửa `client/src/components/DonAppNoi.jsx`, `Layout.jsx`, `ThongBao.jsx`, `thongBaoKho.js` (TB-XEP-1).
