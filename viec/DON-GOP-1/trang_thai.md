# DON-GOP-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (06.12.2026)
- Nhánh: `viec/DON-GOP-1` · `git rev-parse --short HEAD` = `392b4e8` · `FETCH_HEAD` = `392b4e8` (bằng nhau, không kéo gì) · kho nông (shallow) = true nhưng không lệch.
```
392b4e8 PHIEU: DON-GOP-1 — chat ban 47 (chu quan duyet mau tab 7 luc 06.12 11:27)
03362bc Merge pull request #157 from pos-tuquyduong/viec/PHA-CHE-GON-1
4814f7f PHA-CHE-GON-1: chat ban 46 soat lan cuoi, HEAD DA KIEM fcabcf6c
```
- Có commit `PHIEU: DON-GOP-1` (392b4e8).

## Ghi chú phiên
- Người gác chặn `mcp__claude-artifacts__read_artifact` → KHÔNG đọc được trang mẫu tab ⑦ trên Artifact; làm theo chữ của phiếu A1–A11. Chủ quán nên đối chiếu bản mẫu mới (`ban_mau_pos/ban_mau_pos.html`) với trang đó.
- Người gác chặn lệnh ghép nhiều lệnh một dòng (`a; b; c`) — dùng mỗi lệnh một lần gọi.

## Câu hỏi
**Q1 — CHẶN: không sửa được bản mẫu (phiếu bắt sửa bản mẫu TRƯỚC, CLAUDE.md §9). Cần chủ quán / chat bàn 47 làm MỘT trong hai cách:**
- Người gác báo `[G-LUAT] file luật chỉ sửa được khi mục Phạm vi ghi ĐÚNG TÊN file (glob chung không tính)` khi máy sửa `ban_mau_pos/ban_mau_pos.html`
  (`cau_hinh.json` → `file_luat` có `ban_mau_pos/**`; phiếu `## Phạm vi` chỉ ghi `ban_mau_pos/**`).
- **Cách 1 (đề xuất):** chat sửa phiếu, thay dòng `- ban_mau_pos/**` bằng đúng tên: `ban_mau_pos/ban_mau_pos.html`, `ban_mau_pos/DAC_TA.md`,
  `ban_mau_pos/thu/thu_dg.js` (file thử MỚI; `chay_thu.sh` đã tự nạp `thu/*.js` nên không phải sửa `chay_thu.sh`). Rồi gọi lại `/lam-viec DON-GOP-1 tiep`.
- **Cách 2:** chat tự sửa bản mẫu theo mục "Bản mẫu" trong `ke_hoach.md` (menu "📦 Đơn", thanh lọc nguồn + "Chỉ đơn đang chờ", cột Bước + thanh bước, nút Nhận, ngăn phải có giờ
  từng bước + 🛵 theo dõi giao, dòng tổng; thêm ≥ 18 phép; số phép phải ≥ 190 — hiện `bash ban_mau_pos/chay_thu.sh` = 190 đạt · 0 hỏng) rồi báo máy làm tiếp phần mã.
- Máy KHÔNG sửa mã thật khi bản mẫu chưa đổi (luật §9) nên dừng ở đây; chưa viết dòng mã nào của `server/` hay `client/`.

**Q2 — xin chủ quán xác nhận 2 chỗ phiếu chưa nói rõ (máy đã chọn cách ít dòng nhất, ghi trong `ke_hoach.md` mục "Quyết định thiết kế"):**
1. Bộ lọc nguồn chồng nhau: 📱 App gồm cả đơn App giao; 🛵 Giao gồm cả App giao lẫn quầy giao (để số đỏ ở "Đơn" bấm vào `?loc=app` thấy đúng đơn đang chờ). Có đúng ý mẫu tab ⑦ không?
2. Dòng tổng dưới bảng KHÔNG cộng đơn App / giao chưa xong còn sót từ HÔM TRƯỚC (để tiền hôm trước không chạy vào doanh thu hôm nay); chỉ ghi "+ k đơn từ hôm trước".

**Q3 — máy không đọc được trang mẫu Artifact tab ⑦** (người gác chặn công cụ `read_artifact`): kế hoạch bám chữ của phiếu A1–A11; xin chat đối chiếu bản mẫu mới với trang đó.

**Q4 (soát lần 1, 06.12 — CHỜ CHỦ QUÁN quyết, máy KHÔNG tự đổi; việc tiền / luật 3):** màn Đơn vẫn còn MỘT đường thu thứ hai cho bill "Chưa thu".
- Sự thật đã đọc: `client/src/pages/Orders.jsx` — nút **"Xác nhận TT"** ở chân khung chi tiết (hiện khi `debt_amount > 0` và `payment_status !== 'paid'`, gọi `ordersApi.payDebt` → `POST /orders/:id/pay-debt`); nút này CÓ TỪ TRƯỚC việc này (giữ nguyên như luật LUAT_XAY_APP 6.6: dữ liệu cũ hiện đúng như có). Bản mẫu §9 luật 3 ghi: "Lịch sử đơn không có nút thu — hai nơi thu được một đơn là hai nơi thu hai lần".
- Nút "Mở ở Bán hàng" chỉ chuyển sang màn Bán hàng (`navigate('/')`); màn Bán hàng thật hiện KHÔNG có dãy bill "chờ thu" để mở (grep `cho_thu|cho-thu` trong `client/src/pages/BanHang` rỗng) — nên nếu gỡ "Xác nhận TT", bill Chưa thu cũ sẽ không còn chỗ nào để thu.
- **Đề xuất (chủ quán chỉ cần chọn):** (a) GIỮ "Xác nhận TT" chỉ cho đơn nợ CŨ (`payment_status = 'partial'` hoặc đơn tạo trước ngày khai trương), ẨN với bill `pending` mới; hoặc (b) GIỮ nguyên như hôm nay cho tới khi màn Bán hàng có dãy bill chờ thu (việc riêng), rồi gỡ. Máy nghiêng về (b) vì (a) cần chốt "ngày khai trương" cứng trong code.

## Phát hiện
- Màn Bán hàng thật KHÔNG có dãy bill "chờ thu" (grep `cho_thu|cho-thu` trong `client/src/pages/BanHang` rỗng), nên nút "Mở ở Bán hàng" chỉ đưa về màn Bán hàng. Đơn Chưa thu / nợ cũ vẫn còn trong dữ liệu; nút "Xác nhận TT" (pay-debt) ở khung chi tiết đơn giữ nguyên như hôm nay (luật 6.6: hiện đúng như dữ liệu, không mở rộng) — chủ quán quyết sau có bỏ không.
- `Layout.jsx` còn `{ to: '/don-app', icon: Bell }` (icon theo đường dẫn) — cấm sửa trong việc này; vô hại sau khi bỏ mục menu.
- `Orders.jsx` ô lọc theo sản phẩm (`filterProduct`) đọc `o.items` nhưng `GET /orders` không trả `items` → chọn sản phẩm là mất hết đơn (lỗi có từ trước). ĐÃ GỠ cùng lúc với việc thay danh sách bằng `DanhSachDon` (cũng gỡ: sắp xếp theo cột, lọc theo trạng thái thanh toán, 2 ô thống kê — thay bằng 4 nút nguồn + "Chỉ đơn đang chờ" + ô tìm theo phiếu A2). Câu cũ "không sửa" ở bản trước ĐÃ SAI (soát lần 1 chỉ ra).
- Chữ cũ còn sót, ngoài Phạm vi: `BanHang/BanHangMoi.jsx:298` ("mở mục Đơn hàng"), `BanHang/tinh.js:411` ("mở Đơn hàng"), `Refunds.jsx:45` (nút lui "Đơn hàng"), `CaiDat/AmThanh.jsx:161` ("màn Đơn App"), `Kho/KhoiCachPha.jsx:19`, `QuanLy/QuanLy.jsx:38` — vô hại, đổi chữ khi chạm tới.
- Còn `.catch(() => {})` có chủ ý: `Orders.jsx` (nhịp 60 giây lấy tóm tắt trạm in — lỗi → nút "Nhận" thường, ca D3b) và `ThanhDonApp.jsx` (nhịp 15 giây báo "vào ví") — không giấu số liệu tiền; danh sách đơn thì đã có dải vàng "Không tải được" (D18).
- Chữ ghi chú đơn nạp ở dòng ("đã vào tài khoản, không pha") đúng cho nạp nhưng chưa riêng cho gift (mã gift nằm ở "Quà đã mua"); bài thử `thu_KHNAP1` E1 khoá đúng chữ này nên KHÔNG đổi trong việc này.
- Nhãn `co_the` ("đã lên hạng, không pha") của màn Đơn App cũ KHÔNG được chuyển sang dòng mới (dòng chỉ hiện món + bước). Chủ quán cho biết nếu cần.
- `GET /orders` giờ luôn kèm khối `giao` / `mon_tom` cho cả `Customers.jsx` (10 đơn gần nhất): danh sách trắng, cùng quyền `authenticate` như cũ — rộng hơn cần, không lộ thêm cho người chưa đăng nhập.

## Trả lời chat (chat POS bàn 47 · 06.12.2026 13:05)
- **Q1 = cách 1:** chat đã sửa `## Phạm vi` của phiếu — thay `ban_mau_pos/**` bằng đúng tên `ban_mau_pos/ban_mau_pos.html`, `ban_mau_pos/DAC_TA.md`,
  `ban_mau_pos/thu/thu_dg.js` (commit `PHIEU: DON-GOP-1 — Pham vi ban mau ghi dung ten`). Máy sửa bản mẫu theo mục "Bản mẫu" của `ke_hoach.md` rồi mã thật.
- **Q2.1 = đúng ý mẫu tab ⑦:** 📱 App gồm cả đơn App giao; 🛵 Giao gồm App giao lẫn quầy giao (bộ lọc chồng nhau là chủ ý — trong mẫu đơn HD0110 quầy giao hiện ở 🛵).
- **Q2.2 = đồng ý:** dòng tổng chỉ cộng đơn của ngày đang xem; đơn chờ từ hôm trước ghi riêng "+ k đơn từ hôm trước".
- **Q3:** chat đã đối chiếu `ke_hoach.md` với trang mẫu tab ⑦ — khớp (thanh lọc 4 nút + chọn ngày + "Chỉ đơn đang chờ" + tìm; đơn App chờ tô đỏ + nút "Nhận + In";
  cột Bước 3 / 6 bước; khung chi tiết có giờ từng bước + thẻ 🛵 tài xế (tên · biển số · SĐT · Gọi); dòng tổng "N đơn · tiền (không tính đơn huỷ)").
- Phát hiện `Orders.jsx` lọc theo sản phẩm hỏng từ trước: KHÔNG sửa trong việc này (ghi Phát hiện là đủ).
→ `/lam-viec DON-GOP-1 tiep` (Sonnet).

## Bước 1 lần 2 — mở lại phiên (06.12.2026)
- Kho nông → `git fetch -q --unshallow origin viec/DON-GOP-1` (chỉ tải lịch sử), rồi `git pull --ff-only`: `ef7d667b` → `d3a19d1d`. Log lúc mở lại: `d3a19d1d chat ban 47 tra loi Q1-Q3` · `5cb5d5ed PHIEU Pham vi` · `ef7d667b`.
- Người gác chặn chạy trực tiếp `node cong_cu/thu_*.js` khi file bài thử còn sửa dở mà có cụm bí mật (`JWT_SECRET`) — commit bài thử trước rồi mới chạy (đã làm theo hướng dẫn của skill).
- Stop hook môi trường không đòi `git config` / amend / rebase lần này.

## Bảng "chỗ vá → đột biến" (viec/DON-GOP-1/dot_bien.py — 41 đột biến, chạy cả bộ: BẮT 41 · SỐNG 0 · HỎNG 0 · LẠC 0; đối chứng bản chưa đột biến XANH 67 đạt · 0 hỏng)
Chạy: `python3 viec/DON-GOP-1/dot_bien.py` (từng tên: `… <tên>`; ca bắt = dòng `✗` ghi sau tên).
| Chỗ vá | VS- (vá sai cách) | BV- (bỏ vá) |
|---|---|---|
| `donGop.js` bước App / giao | VS-buoc-app-doi-thu-tu (A1) · VS-buoc-giao-bo-tim-tai-xe (A2) · VS-nhan-giao-theo-tien-trinh (A11) · VS-cho-giao-loi-het-cho (A7) | BV-buoc-giao-tu-the (A3) |
| `donGop.js` lọc · tổng · nút | VS-loc-app-bo-giao · VS-loc-quay-gom-app (A8) · VS-tong-cong-don-huy · VS-tong-cong-don-nap (A14) · VS-chu-nut-tam-dung-bo (A12) · VS-hanh-dong-co-nut-thu (A13) | BV-loc-bo-chi-cho (A10) · BV-tong-tu-truoc (A14) · BV-chu-nut-nhan-in (A12) |
| `DanhSachDon.jsx` | VS-ui-dong-co-nut-thu (D4 — luật 3) · VS-ui-tong-cong-don-huy (D5) · VS-ui-chu-nut-nhan-cung (D3) | BV-ui-ghi-chu-tam-dung (D3) · BV-ui-bo-do-hang-cho (D2) · BV-ui-nut-nhan (D2) |
| `PhanBuoc.jsx` | VS-ui-goi-tai-xe-sai-so · VS-ui-gio-buoc-lech (D10) | BV-ui-theo-doi-giao (D10) |
| `Orders.jsx` nối việc | VS-orders-xong-goi-nham-buoc (D16) | BV-orders-xin-don-cho-cu (D16) |
| `server/routes/orders.js` | VS-orders-cho-cu-luon-bat (C11) | BV-orders-bo-gan-thong-tin (C1) · BV-orders-bo-cho-cu (C12) |
| `server/utils/donQuay.js` | VS-gan-cot-nap-luon-0 (C10) · VS-gan-tai-xe-som (C8) · VS-gan-lo-cot-the-giao (C9) · VS-cho-cu-lay-ca-xong (C14) · VS-cho-cu-giao-theo-tien-trinh (C15) · VS-cho-cu-the-da-dong-van-cho (C14) | BV-gan-bo-nguon-app (C2) · BV-gan-n-cong-1-truy-van (C20 — N+1) |
| `menu.js` · `App.jsx` | VS-menu-ten-don-hang (B1) · VS-menu-them-con-don-app (B2) · VS-app-chuyen-huong-mat-loc (B4) | BV-so-do-van-o-don-app (B3) · BV-app-bo-chuyen-huong (B4) |
Luồng hợp lệ phải KHÔNG bị chặn (K5) và ca giữ chúng: đơn quầy thường vẫn hiện (C1, K5a) · đơn đã xong / huỷ / thẻ đã đóng KHÔNG kéo sang hôm sau (C14, C15) · Nhận qua ĐÚNG route cũ, bấm trùng vẫn 409 (C21–C23) · khách A không lẫn B (C24, C25) · không đăng nhập vẫn 401 (C26) · gửi / không gửi `cho_cu` (C11, C17–C19).
Hai đột biến đầu tiên chạy từng bị LẠC / SỐNG vì ca vá lỏng (C11 đo trước khi hôm qua có đơn chưa xong — vô hiệu; C9 chỉ chặn danh sách đen cột) → đã siết bài (C11 đo SAU khi có đơn cũ; C9 so BẰNG danh sách trắng), chạy lại BẮT.

## Soát độc lập — lần 1 (`/ra-soat`, HEAD 8411cbed) — báo cáo NGUYÊN VĂN của agent soát
```
KHÔNG ĐẠT

(Soát độc lập nhánh viec/DON-GOP-1, HEAD 8411cbed. Chỉ đọc + chạy lệnh đọc, không sửa file trong kho.)

Số đã đo trong lượt này:
- `node cong_cu/thu_DONGOP1.js` → 67 đạt · 0 hỏng.
- `bash ban_mau_pos/chay_thu.sh` → TỔNG 224 đạt · 0 hỏng (khớp DAC_TA, không giảm).
- Build lại client ra thư mục nháp cho `index-BgPYmhYk.js`, trùng tên với `client/dist/assets` đã commit → P1 đạt.
- Bằng chứng đỏ: `python3 viec/DON-GOP-1/dot_bien.py --goc c636ff0f` → "12 đạt · 37 hỏng", thoát 1. Khớp lời trong `bang_chung_do.txt`.
- `dot_bien.py --liet-ke` → 41 đột biến, đúng con số trong trang_thai.md. Mình chưa chạy cả bộ 41 để kiểm "BẮT 41".

LỖI TÌM ĐƯỢC:
1. client/src/pages/Orders/PhanBuoc.jsx:35 — `if (!b.n) return …` làm khung chi tiết RỖNG với đơn giao `giao_loi` hoặc chuyến huỷ.
   - Đã dựng thật bằng react và esbuild: `KhungBuoc` với `giao.buoc='giao_loi'` trả `""`.
   - Hậu quả: đúng ca khẩn nhất (giao lỗi) lại mất thẻ 🛵 Theo dõi giao — không địa chỉ, không tên/SĐT tài xế, không nút 📞 Gọi. Trái A5. Không ca thử nào phủ.
   - Khuôn: K5 + K3.
2. client/src/pages/Orders/donGop.js:33-38 (`dangCho`) so với server/utils/donApp.js:491 + server/utils/donQuay.js:14 — hai nơi cùng quyết "đang chờ" mà lệch nhau.
   - `GIAO_APP` gộp `da_dong` (thẻ đã đóng) và `giao_loi` thành cùng chữ `'giao_loi'`.
   - Server `donChoTuTruoc` coi `da_dong` là xong. Client chỉ nhận `buoc` đã dịch nên coi `giao_loi` là chờ.
   - Hậu quả: đơn thẻ đã đóng cùng ngày vẫn hiện nhãn "Giao lỗi" và nằm trong "Chỉ đơn đang chờ" cả ngày.
   - Khuôn: K4 (bài học "MỘT vị từ cho cả hai"). Test A7 và C14 khoá từng nửa nên không bắt.
3. client/src/pages/Orders/DanhSachDon.jsx (dòng đơn) — lệch bản mẫu đã chốt, mất việc của người pha.
   - Bản mẫu `ban_mau_pos.html` manLS có cột "Món" trên mỗi dòng. Màn thật không có, vì `GET /orders` không trả `items`.
   - Màn Đơn App cũ (`git show 392b4e88:client/src/pages/DonApp.jsx`) hiện từng món, topping và ghi chú ly ngay trên thẻ.
   - Hiện tại ghi chú ly của đơn App không còn ở đâu trên màn Đơn. Chi tiết `Orders.jsx` chỉ in `product_code`, `product_name`, topping; `pos_order_items.notes` không được vẽ.
   - Cũng mất: nhãn `co_the` ("đã lên hạng, không pha") và nhãn gift riêng. Nay đơn gift hiện chung câu "đã vào tài khoản, không pha" (DanhSachDon.jsx:51), sai nghĩa với gift (mã nằm ở "Quà đã mua").
   - Khuôn: K5 (luồng hợp lệ của người pha bị mất) + K1 (trang_thai.md không ghi điều này).
4. A3 thiếu "(+ cách trả)" cho đơn quầy. `buocCua` (donGop.js:30 trở đi) và DanhSachDon chỉ hiện Đã thu / Chưa thu / Nợ. Bản mẫu có 💵 / QR. thu_GIAODIEN4b C1e còn được sửa để chấp nhận việc bỏ cột icon cách trả. Khuôn: K4/K5.
5. Orders.jsx:137-139 — `loadOrders(true)` (poll 15 giây) nuốt lỗi, chỉ `console.error`; ThanhDonApp.jsx:17 và Orders.jsx:105 dùng `.catch(() => {})` rỗng.
   - Màn Đơn App cũ có dải "Lỗi: …" khi tải hỏng. Nay mất mạng thì danh sách đứng yên, không giờ, không màu vàng, nhân viên không biết đang xem dữ liệu cũ.
   - Khuôn: K4 (bổ sung 12–14.11: grep `.catch(() => {})`) + CLAUDE.md §5.8 (không giấu mất kết nối).
6. Luật 3 / A6 chưa trọn.
   - Orders.jsx:713-733: chi tiết đơn vẫn có nút "Xác nhận TT" (pay-debt) khi `debt_amount > 0 && payment_status !== 'paid'`. Theo orders.js:1032-1034, đơn `pending` (Chưa thu) CHÍNH LÀ `debt_amount > 0`. Vậy bill "Chưa thu" ở màn Đơn có đường thu thứ hai. Test D4 chỉ kiểm dòng danh sách, không kiểm khung chi tiết.
   - Nút "Mở ở Bán hàng" (Orders.jsx:418, :707) chỉ `navigate('/')`, không mở bill nào (bản mẫu `moThe(so)` thì mở). Nó hứa một việc mà không làm.
   - Mình biết trang_thai.md ghi Phát hiện việc giữ "Xác nhận TT". Nhưng nó chưa được đưa thành câu hỏi cho chủ quán, trong khi nó phá vỡ luật 3 và A6.
   - Khuôn: K1/K5.
7. Phát hiện đột biến SỐNG ngầm (K3). Mình dựng thêm 3 đột biến bằng `dot_bien.chay`; thu_DONGOP1 vẫn "bài xanh trọn":
   - gỡ `<KhungBuoc d={selectedOrder} />` khỏi Orders.jsx (lõi A5): SỐNG;
   - gỡ `{hanhDong(selectedOrder).map(…)}` ở chân chi tiết (nút Nhận / → Xong / Mở ở Bán hàng trong khung): SỐNG;
   - `params.cho_cu = 1` luôn gửi (bỏ điều kiện chứa hôm nay): SỐNG. Khi xem "Hôm qua" sẽ kéo thêm đơn cũ gắn `tu_truoc`.
   - Lỗ hổng: D16 chỉ là marker chuỗi trên mã nguồn Orders.jsx; không có ca dựng Orders.jsx hay đột biến cho ba chỗ này. Cũng không có ca nào cho `?loc=` thật (chỉ dò chuỗi). Ngoài ra regex D4 có nhánh `>Thu<` không bao giờ khớp được (đứng sau `<button[^>]*>[^<]*`), và nó là danh sách đen chuỗi chứ không phải "tập nút đúng như mong đợi".
8. Stale / K4, ngoài hoặc trong Phạm vi:
   - Orders.jsx:1-12 comment đầu file còn hứa "Sort theo các cột", "Filter theo trạng thái thanh toán" (đã bỏ).
   - Orders.jsx:29 import thừa `docGioVN`, `hienGio` (chỉ xuất hiện ở dòng import).
   - Chữ cũ còn sót, ngoài Phạm vi nên chỉ báo Phát hiện: BanHang/BanHangMoi.jsx:298 ("mở mục Đơn hàng"), BanHang/tinh.js:411 ("mở Đơn hàng"), Refunds.jsx:45 (NutLui "Đơn hàng"), CaiDat/AmThanh.jsx:161 ("màn Đơn App"), Kho/KhoiCachPha.jsx:19, QuanLy/QuanLy.jsx:38.
   - trang_thai.md:35 vẫn ghi ô lọc theo sản phẩm "hỏng từ trước, không sửa", nhưng thực tế đã bị gỡ hẳn cùng sort, lọc theo trạng thái thanh toán và 2 ô thống kê, ngoài lời phiếu. Phát hiện này đã cũ (K1).
   - `bang_chung_do.txt` ghi "37 hỏng" nhưng chỉ liệt kê 23 dòng ✗, thiếu A2–A7, A9–A12, C3, C4, C6, C8; câu "cột chi tiết dài bị cắt" không đúng với việc này.

NGHI NGỜ:
- Giao diện ba khuôn (CSS index.css:949-985): không ca thử nào phủ (ke_hoach hứa "dò file CSS" cho A9 nhưng thu_DONGOP1 không có). Ở ≤640px lưới `1fr auto` có 5 con (mã, khách, tiền, bước, nút) nên tiền rơi xuống dòng riêng — chưa xem bằng mắt.
- Chuyển hướng `/don-app` → `/orders?loc=app`: nếu URL đã là `?loc=app` và người dùng đã đổi lọc bằng nút, bấm chuông vẫn không đưa lại về App, vì `searchParams` không đổi nên effect Orders.jsx:100 không chạy lại (suy từ cách React Router memo; chưa chạy thật).
- Poll 15 giây không có chống "phản hồi cũ đè phản hồi mới" khi vừa đổi ngày; `today` bị đóng băng sau nửa đêm (cho_cu và preset).
- Số đỏ ở menu (từ `/kh/don-app`, `dsQuay` đếm mọi ngày) với danh sách ở `donChoTuTruoc` (App giao lấy theo thẻ, trần 200 đơn, không báo khi bị cắt): có thể lệch ở ca hiếm (thẻ `huy` mà `tien_trinh_quay=''`).
- `GET /orders` bây giờ luôn gắn khối `giao` (tên/SĐT/địa chỉ người nhận, tài xế), kể cả cho Customers.jsx:203 chỉ cần 10 đơn gần nhất; quyền vẫn là `authenticate` (mọi nhân viên, như cũ). Danh sách trắng đúng (C9) nên không phải lỗ, chỉ là rộng hơn cần. `todayStats` còn tính mỗi lần poll dù client đã bỏ (thu_NAP1 / thu_GIOVN1 còn đọc).
- Hiệu năng `DATE(o.created_at) < ?` quét bảng mỗi 15 giây — chưa đo.
- Chữ nút "Nhận + In" dựa vào `tt.bat` (trạm đã ghép), không dựa vào `tram_song`; trạm ghép nhưng tắt máy vẫn hiện "+ In" (lệnh vẫn nằm hàng đợi nên chấp nhận được, nhưng đây là hiểu của mình chứ chưa có chỉ dẫn).
- Cổng quyền: không thấy lỗ. SQL dùng tham số `?` cho `tuNgay` nên không có injection. `Nhận` đi cùng route cũ `POST /kh/don-app/:id/dang-lam`, câu ghi có điều kiện `tien_trinh_quay = ''` và `giaoHang.nhanDon` chặn `trang_thai='moi'` → hai lần bấm = 409, không ghi hai lần (C22, C23 xanh). `donChoTuTruoc` không nối trùng (`order_id` UNIQUE NOT NULL ở pos_giao_chuyen, `tien_trinh_quay` NOT NULL DEFAULT '').

NGHIỆM THU: 5/11 mục đủ bằng chứng (A1, A4, A7, A8, A2) · mục thiếu hoặc chưa đủ:
- A3: thiếu "(+ cách trả)".
- A5: khung chi tiết không có ca dựng thật cho nút / mount trong Orders.jsx (SỐNG); thẻ 🛵 mất ở giao_loi / chuyến huỷ.
- A6: còn "Xác nhận TT" ở chi tiết bill Chưa thu; "Mở ở Bán hàng" không mở bill; chưa kiểm hoàn tác 5 giây.
- A9: không có bằng chứng tự động, chưa xem bằng mắt.
- A10: trang_thai.md chưa ghi kết quả `npm test`, `--day-du`, `cong.js chay`, báo cáo 7 mục.
- A11: chưa có 1–3 thao tác cho chủ quán thử tay (LUAT_XAY_APP 6.4).

CHƯA SOÁT ĐƯỢC:
- `npm test` chạy nền ~15 phút vẫn chưa ra dòng tổng khi dừng. `node kiem_tra_truoc_khi_giao.js --day-du` và `node tu_chay/cong.js chay` không chạy; chỉ tự build lại dist so tên băm (khớp).
- Chưa chạy cả bộ 41 đột biến; chỉ chạy lại bằng chứng đỏ và 4 đột biến mới của người soát.
- Chưa xem giao diện thật (3 khuôn máy), chưa thử Ahamove, chuông, trạm in, `/api/kh` hợp đồng.
- Chưa đối chiếu trang mẫu Artifact tab ⑦; chỉ so với `ban_mau_pos.html`.

BÀI HỌC:
- KHOÁ: mọi chỗ cùng quyết "đơn đang chờ / đã xong" (server SQL `donChoTuTruoc`, client `dangCho`, `dsQuay`, `tomDonApp`) phải đi qua MỘT vị từ, hoặc server trả sẵn cờ `dang_cho` để client không tự đoán từ nhãn đã dịch (da_dong vs giao_loi).
- NGUYÊN TẮC: khi gộp hai màn thành một, lập bảng "việc của màn cũ" (món + ghi chú ly, nhãn thẻ / nạp / gift, dải báo lỗi mạng, thẻ tài xế khi giao lỗi) rồi mới được bỏ; bài thử phải dựng màn cha (Orders.jsx) hoặc có đột biến gỡ từng phần mount, không chỉ regex chuỗi trong mã nguồn.
- BỎ: ca D4 dạng danh sách đen chuỗi nút thu; thay bằng tập nút mong đợi bằng nhau cho mọi loại dòng (cả khung chi tiết).
```


## Vòng sửa 1 (sau soát độc lập lần 1) — 06.12.2026
Bài thử viết TRƯỚC (commit `ceeba8ec`, chạy trên code chưa sửa → 12 ca ĐỎ: A7b · A15 · C9 · C27 · C28 · C16b · D5b · D17 · D17b · D18 · D19 · D20), rồi mới sửa (commit `c834366f`) → 78 đạt · 0 hỏng.
| Lỗi soát | Sửa | Ca khoá | Đột biến |
|---|---|---|---|
| 1 khung giao lỗi / chuyến huỷ rỗng | `PhanBuoc.jsx` `KhungBuoc`: khung bước chỉ khi `b.n > 0`, khung 🛵 luôn có khi `d.giao` | D17 · D17b | BV-ui-khung-giao-loi-roi · VS-ui-khung-buoc-luon-ve |
| 2 "đang chờ" lệch server / quầy (da_dong ↔ giao_loi) | server trả `giao.dong` (`donQuay.js`); `donGop.js` `dangCho` + nhãn "Giao lỗi · đã đóng" | A7b · C28 · C9 | VS-cho-giao-dong-van-cho · VS-buoc-dong-bo-nhan · BV-giao-bo-co-dong · VS-giao-dong-luon-true |
| 3 mất món + ghi chú ly | `GET /orders` trả `mon_tom` (`COT_MON` trong `donQuay.js`, dùng cả cho đơn từ hôm trước); dòng đơn hiện dưới tên khách | C27 · C16b · D19 | BV-mon-tom-route · BV-mon-tom-cho-cu · VS-mon-tom-lay-ca-topping · VS-mon-tom-bo-ghi-chu · BV-ui-mon |
| 4 thiếu "(+ cách trả)" | `donGop.js` `cachTra` + `PhanBuoc.jsx` `ThanhBuoc` | A15 · D5b | BV-cach-tra · VS-cach-tra-ca-chua-thu · VS-cach-tra-ca-app · BV-ui-cach-tra |
| 5 tải ngầm hỏng bị nuốt | `Orders.jsx` `loiTai` → `DanhSachDon.jsx` dải vàng "Không tải được — đang xem dữ liệu lúc HH:MM" | D18 · D20 | BV-ui-dai-loi-tai · BV-orders-bo-bao-loi-tai · VS-orders-loi-tai-khong-xoa |
| 6 luật 3 / A6 | KHÔNG đổi — là câu hỏi nghiệp vụ → **Q4** ở trên | — | — |
| 7 đột biến SỐNG ngầm + D4 danh sách đen | D4 đổi sang TẬP nút cho phép; D20 khoá 3 chỗ nối của `Orders.jsx` | D4 · D20 | VS-ui-dong-nut-xac-nhan-tt · BV-orders-bo-khung-buoc · BV-orders-bo-nut-chi-tiet · VS-orders-cho-cu-luon-gui |
| 8 chữ cũ / import thừa | `Orders.jsx`: bỏ `docGioVN`, sửa chú thích đầu file; Phát hiện cập nhật | — | — |
Chạy cả bộ: `python3 viec/DON-GOP-1/dot_bien.py` → 63 đột biến (41 cũ + 22 mới), xem dòng TỔNG ở lần chạy cuối bên dưới. Đột biến cũ `VS-cho-giao-loi-het-cho` sửa neo cho khớp `&& !d.giao.dong`.
