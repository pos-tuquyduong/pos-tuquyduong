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

**Q4 (soát lần 1, 06.12 — ĐÃ TRẢ LỜI 15:43, xem "Trả lời chủ quán Q4" ở cuối file: GỠ nút "Xác nhận TT" — đã làm; đoạn dưới là câu hỏi GỐC):** màn Đơn vẫn còn MỘT đường thu thứ hai cho bill "Chưa thu".
- Sự thật đã đọc: `client/src/pages/Orders.jsx` — nút **"Xác nhận TT"** ở chân khung chi tiết (hiện khi `debt_amount > 0` và `payment_status !== 'paid'`, gọi `ordersApi.payDebt` → `POST /orders/:id/pay-debt`); nút này CÓ TỪ TRƯỚC việc này (giữ nguyên như luật LUAT_XAY_APP 6.6: dữ liệu cũ hiện đúng như có). Bản mẫu §9 luật 3 ghi: "Lịch sử đơn không có nút thu — hai nơi thu được một đơn là hai nơi thu hai lần".
- Nút "Mở ở Bán hàng" chỉ chuyển sang màn Bán hàng (`navigate('/')`); màn Bán hàng thật hiện KHÔNG có dãy bill "chờ thu" để mở (grep `cho_thu|cho-thu` trong `client/src/pages/BanHang` rỗng) — nên nếu gỡ "Xác nhận TT", bill Chưa thu cũ sẽ không còn chỗ nào để thu.
- **Đề xuất (chủ quán chỉ cần chọn):** (a) GIỮ "Xác nhận TT" chỉ cho đơn nợ CŨ (`payment_status = 'partial'` hoặc đơn tạo trước ngày khai trương), ẨN với bill `pending` mới; hoặc (b) GIỮ nguyên như hôm nay cho tới khi màn Bán hàng có dãy bill chờ thu (việc riêng), rồi gỡ. Máy nghiêng về (b) vì (a) cần chốt "ngày khai trương" cứng trong code.

## Phát hiện
- Màn Bán hàng thật KHÔNG có dãy bill "chờ thu" (grep `cho_thu|cho-thu` trong `client/src/pages/BanHang` rỗng), nên nút "Mở ở Bán hàng" chỉ đưa về màn Bán hàng. Đơn Chưa thu / nợ cũ vẫn còn trong dữ liệu; nút "Xác nhận TT" (pay-debt) ở khung chi tiết đơn ĐÃ GỠ theo Q4 (chủ quán 06.12: khách trả tiền rồi đơn mới hoàn thành); hàm `ordersApi.payDebt` ở `client/src/utils/api.js` còn nguyên (không còn nơi gọi ở màn Đơn) và máy chủ pay-debt giữ nguyên.
- `Layout.jsx` còn `{ to: '/don-app', icon: Bell }` (icon theo đường dẫn) — cấm sửa trong việc này; vô hại sau khi bỏ mục menu.
- `Orders.jsx` ô lọc theo sản phẩm (`filterProduct`) đọc `o.items` nhưng `GET /orders` không trả `items` → chọn sản phẩm là mất hết đơn (lỗi có từ trước). ĐÃ GỠ cùng lúc với việc thay danh sách bằng `DanhSachDon` (cũng gỡ: sắp xếp theo cột, lọc theo trạng thái thanh toán, 2 ô thống kê — thay bằng 4 nút nguồn + "Chỉ đơn đang chờ" + ô tìm theo phiếu A2). Câu cũ "không sửa" ở bản trước ĐÃ SAI (soát lần 1 chỉ ra).
- **Giao diện mới CHƯA có trong bản mẫu đã chốt** (CLAUDE.md §9 — đổi bản mẫu phải hỏi chủ quán, máy không tự sửa): dải vàng "Không tải được — đang xem dữ liệu lúc …" (theo CLAUDE §5.8), nhãn "Giao lỗi · đã đóng", khung 🛵 cho giao lỗi / chuyến huỷ, ghi chú món + ghi chú ly trên dòng (bản mẫu có cột "Món" nhưng chưa có ghi chú ly), cách trả bằng chữ (mẫu dùng 💵 / QR). Đề xuất: chủ quán duyệt rồi chat bàn sau thêm vào `ban_mau_pos` + `DAC_TA.md`.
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

## Bảng "chỗ vá → đột biến" (viec/DON-GOP-1/dot_bien.py — BẢNG GỐC lúc 41 đột biến (nay 73: thêm 22 ở vòng 1, 6 ở vòng 2, 4 ở Q4 / vòng 4 — xem các bảng bên dưới; cả bộ chạy cuối: BẮT 73 · SỐNG 0 · HỎNG 0 · LẠC 0; đối chứng XANH 80 ca)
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
Sau vòng 1 chạy cả bộ: 63 đột biến · BẮT 63 · SỐNG 0 · HỎNG 0 · LẠC 0 (đối chứng XANH 78). Đột biến cũ `VS-cho-giao-loi-het-cho` sửa neo cho khớp `&& !d.giao.dong`. Kết quả lúc đó: `npm test` PASS 174 · FAIL 0 · CẢNH BÁO 1; `--day-du` PASS 178 · FAIL 0 · CẢNH BÁO 1; `bash ban_mau_pos/chay_thu.sh` 224 đạt · 0 hỏng.

## Soát độc lập — lần 2 (`/ra-soat`, HEAD 27e7d3e3) — báo cáo NGUYÊN VĂN của agent soát
```
KHÔNG ĐẠT (lỗi NHẸ, không chạm tiền / dữ liệu khách / bảo mật; mọi sửa của vòng 1 đều ĐÚNG; còn một nhóm khe K3 ngầm + hồ sơ thiếu)

ĐÃ ĐO TRONG LƯỢT NÀY (HEAD 27e7d3e3, mốc PHIEU = 392b4e88^):
- `node cong_cu/thu_DONGOP1.js` → 78 đạt · 0 hỏng. `bash ban_mau_pos/chay_thu.sh` → TỔNG 224 đạt · 0 hỏng.
- P1: `vite build` ra thư mục nháp cho đúng `index-BjssHKpk.js` + `index-X7zkQpfE.css`, `cmp` với client/dist/assets/index-BjssHKpk.js → GIỐNG. client/dist khớp src.
- `eslint` Orders.jsx + Orders/ → 0 lỗi (1 cảnh báo exhaustive-deps cũ ở Orders.jsx:98).
- Chạy riêng 22 đột biến mới của vòng 1: đối chứng XANH 78/0, BẮT 22 · SỐNG 0 · HỎNG 0 · LẠC 0. Chưa chạy đủ 63.
- Bằng chứng đỏ vòng 1: `dot_bien.py --goc 8411cbed` → 66 đạt · 12 hỏng đúng 12 ca (A7b A15 C9 C27 C28 C16b D5b D17 D17b D18 D19 D20). Khớp lời trang_thai.md.
- `dot_bien.py --goc c636ff0f` → 12 đạt · 42 hỏng, khớp bang_chung_do.txt.
- Bài thử cũ sửa (thu_BH2 / GIAODIEN1 / 4b / 5 / BAO1a / HUONGDANPHA1 / KHNAP1…): chỉ đổi đích (DonApp.jsx → Orders/*, 7 mục → 6 mục), không nới điều kiện. Thêm dòng `chayBaiThat` vào kiem_tra_truoc_khi_giao.js là THÊM, đúng K8.

KIỂM TỪNG SỬA CỦA VÒNG 1 (đọc code, không tin bảng):
1. Khung giao lỗi / chuyến huỷ: PhanBuoc.jsx:36 `if (!b.n && !d.giao) return null`, khung 🛵 luôn vẽ khi `d.giao`, khung 6 bước chỉ khi `b.n > 0`. Đúng; D17 / D17b dựng react thật; BV-ui-khung-giao-loi-roi bị bắt.
2. giao.dong: donQuay.js `dong: c.trang_thai === 'da_dong'`; donGop.js `dangCho` có `&& !d.giao.dong`. Khớp server TRANG_THAI_GIAO_XONG (donQuay.js:14) và giaoHang.js:9, :774, :845 (da_dong chỉ sinh từ giao_loi). Đúng. Khối `giao` vẫn là danh sách trắng (C9 so BẰNG), `dong` chỉ là boolean.
3. mon_tom (donQuay.js:16): tự dựng SQL trên libsql `:memory:`; chạy ĐƯỢC với nháy kép, nháy đơn, xuống dòng trong ghi chú; dòng topping con bị loại; thứ tự theo id giữ. Không ảnh hưởng Customers.jsx (không bài thử nào khoá tập cột GET /orders).
4. Cách trả: donGop.js `cachTra` chỉ cho đơn quầy đã thu; A15 / D5b khoá, có đột biến.
5. Dải loiTai: đặt `gioTaiOk` + `setLoiTai(null)` khi tải ổn, `setLoiTai({luc})` khi lỗi → KHÔNG kẹt mãi. `hienGio` 00:05 ra "00:05".
6. D4 đổi sang tập nút cho phép; D20 thêm. Xem lỗi 1.

LỖI TÌM ĐƯỢC (đều NHẸ):
1. cong_cu/thu_DONGOP1.js:121-125 (D20 / D16) — K3: vòng 1 chỉ thêm marker chuỗi cho Orders.jsx, còn nhiều nối dây ĐỘT BIẾN SỐNG (bài xanh trọn 78/78):
   - Orders.jsx:306 `setSelectedOrder({ ...order, ...data })` → `setSelectedOrder(data)`: SỐNG (chi tiết đơn mất nguon/giao/tien_trinh_quay/mốc giờ → khung bước, thẻ 🛵, nút Nhận / → Xong biến mất — lõi A5).
   - Orders.jsx:96 gỡ nhịp 15 giây: SỐNG. Orders.jsx:155 bỏ `loadOrders(true)` sau Nhận / Xong: SỐNG.
   - Orders.jsx:133 gỡ `params.limit = 500`: SỐNG (máy chủ mặc định 50 → dòng tổng sai).
   - Orders.jsx:105 gỡ tải `inTramApi.tomTat`: SỐNG. Dòng 137 (gioTaiOk) bỏ: SỐNG.
2. viec/DON-GOP-1/trang_thai.md (cuối file) — K1/K6: ghi "xem dòng TỔNG ở lần chạy cuối bên dưới" nhưng KHÔNG có dòng nào bên dưới; chưa ghi kết quả `npm test`, `--day-du`, `node tu_chay/cong.js chay`; chưa có báo cáo 7 mục / 1–3 thao tác thử tay (LUAT_XAY_APP 6.3, 6.4; A10, A11).
3. CLAUDE.md §9 — vòng 1 thêm giao diện chưa có trong bản mẫu đã chốt: dải vàng "Không tải được — đang xem dữ liệu lúc …", nhãn "Giao lỗi · đã đóng", khung 🛵 cho giao lỗi / chuyến huỷ, ghi chú món trên dòng. grep `Không tải được|Giao lỗi|đã đóng` trong ban_mau_pos.html và DAC_TA.md → rỗng. Phần lớn theo A3/A5 và CLAUDE §5.8 nên không chặn, nhưng phải ghi Phát hiện / hỏi chủ quán.

NGHI NGỜ:
- donQuay.js:16 `quantity || '× ' ...`: dòng có quantity NULL bị GROUP_CONCAT bỏ mất; dòng không tên + không mã → "1× " trống. Cột `quantity INTEGER DEFAULT 1` nên hiếm; nhẹ.
- Orders.jsx:96-141: đổi ngày rồi tải lỗi → vẫn hiện danh sách của khoảng NGÀY CŨ, dải chỉ ghi "dữ liệu lúc HH:MM"; chưa chống phản hồi cũ đè phản hồi mới; `today` đóng băng qua nửa đêm.
- index.css:978-988 (≤640px): lưới `1fr auto` với 5 con; ghi chú món dài có thể ép cột mã. CHƯA xem bằng mắt (A9 không bằng chứng tự động).
- Orders.jsx:105 poll `tomTat()` 60 giây: server `tomTat()` (hangDoiIn.js:206-210) có `themDonApp(t)` / `donHang()`; Orders thêm một người gọi nữa; idempotent như ThanhTramIn.
- `.catch(() => {})` Orders.jsx:105 và ThanhDonApp.jsx:17: có chú thích chủ ý, không giấu số tiền — chấp nhận.
- GET /orders (orders.js:130-134): `ganThongTinDon` ném lỗi thì cả danh sách + Customers.jsx 500; chưa bọc try/catch (K7 không cascade). Nhẹ.
- `/don-app` → `?loc=app` khi màn đã mở: ĐÃ XÁC MINH không xảy ra (Route khác → Orders unmount rồi mount lại).
- Q4 giữ như đã ghi, không tính lại.

K5 (luồng hợp lệ): đơn quầy thường, đơn xong / huỷ / thẻ đã đóng không kéo sang hôm sau, Nhận qua đúng route cũ (bấm trùng 409), khách A/B không lẫn, chưa đăng nhập 401 — đều có ca và xanh. Đường tiền: vòng 1 chỉ thêm cột SELECT + ghi chú đọc; không route ghi nào mới, không tin giá client.

NGHIỆM THU: 6/11 có bằng chứng đủ (A1, A2, A3, A4, A7, A8) · thiếu / chưa đủ: A5 (nối chi tiết đơn chỉ là marker) · A6 (Mở ở Bán hàng chỉ navigate('/'), Xác nhận TT còn — chờ Q4; hoàn tác 5 giây và tab Sự cố không có ca riêng) · A9 (không bằng chứng tự động, chưa xem bằng mắt) · A10 (thiếu ghi kết quả npm test / --day-du / cong.js chay + báo cáo 7 mục) · A11 (chưa ghi 1–3 thao tác thử tay).

CHƯA SOÁT ĐƯỢC: không chạy `npm test`, `--day-du`, `tu_chay/cong.js chay`; chưa chạy đủ 63 đột biến; chưa xem giao diện thật 3 khuôn máy, chưa thử Ahamove, chuông, trạm in thật; trang mẫu Artifact tab ⑦ không đọc được.

BÀI HỌC:
- KHOÁ: bài thử màn cha (Orders.jsx) phải dựng thật hoặc có đột biến cho TỪNG dây nối, không chỉ regex chuỗi — vòng 1 sửa đúng 3 chỗ lần 1 chỉ ra mà bỏ sót cùng khuôn ở 5 chỗ khác (K3).
- NGUYÊN TẮC: sau mỗi vòng sửa tự chạy một lượt đột biến "gỡ từng dòng nối" trên file cha; cập nhật mọi câu "xem dòng TỔNG bên dưới" (K1 bổ sung 11.11).
- BỎ: câu tham chiếu treo trong trang_thai.md; giao diện mới thêm mà chưa ghi vào bản mẫu / Phát hiện.
```

## Vòng sửa 2 (sau soát lần 2) — 06.12.2026
Lần soát cuối chỉ còn lỗi NHẸ (không tiền / điểm / ví, không lộ thông tin, không ngoài Phạm vi, không file Cấm) → LUAT_XAY_APP 6.5: sửa đúng các lỗi nêu, KHÔNG hỏi chủ quán.
| Lỗi soát lần 2 | Xử lý |
|---|---|
| 1 dây nối `Orders.jsx` đột biến SỐNG | Ca **D21** khoá 6 dây (`{ ...order, ...data }` · nhịp 15 giây · `limit = 500` · tải lại sau Nhận / Xong · `inTramApi.tomTat` · `gioTaiOk`); 6 đột biến mới BẮT: VS-orders-chi-tiet-mat-nguon · BV-orders-bo-nhip-15-giay · BV-orders-bo-limit-500 · BV-orders-bo-tai-lai-sau-nhan · BV-orders-bo-tom-tat-tram-in · BV-orders-bo-gio-tai-ok. Cả bộ: **69 đột biến · BẮT 69 · SỐNG 0 · HỎNG 0 · LẠC 0** (đối chứng XANH 79 ca). |
| 2 hồ sơ thiếu / tham chiếu treo | Đã sửa câu treo; kết quả lệnh + báo cáo 7 mục + thao tác thử tay ghi ở cuối file. |
| 3 giao diện mới chưa có trong bản mẫu | Ghi Phát hiện bên dưới (máy KHÔNG sửa bản mẫu — phải hỏi chủ quán, §9). |
Ghi nhận, KHÔNG sửa (nhẹ, hiếm): `quantity` NULL → món biến khỏi dòng tóm tắt (cột `DEFAULT 1`); đổi ngày rồi tải lỗi vẫn hiện danh sách khoảng cũ; `today` đóng băng qua nửa đêm; `ganThongTinDon` ném lỗi thì GET /orders 500 (bọc try/catch = đổi đường đang chạy, để việc riêng); CSS ≤ 640px chưa xem bằng mắt.

## Bài học (bước 11)
- **KHOÁ 1** — ca D21 + 6 đột biến: mỗi dây nối của màn cha `Orders.jsx` (gộp chi tiết, nhịp 15 giây, limit, tải lại sau Nhận / Xong, trạm in, giờ tải ổn) có đột biến riêng. Lý do: lần 1 chỉ ra 3 chỗ SỐNG, vòng 1 chỉ vá đúng 3 chỗ đó, lần 2 lại thấy 5 chỗ cùng khuôn (K3). Đã làm trong Phạm vi (`cong_cu/thu_DONGOP1.js`, `dot_bien.py`).
- **KHOÁ 2** — ca D4 đổi từ danh sách đen chuỗi nút thu sang TẬP nút cho phép (mọi nút trên danh sách phải nằm trong tập); có đột biến `VS-ui-dong-nut-xac-nhan-tt` (nút "Xác nhận TT" lọt qua danh sách đen cũ). Đã làm.
- **KHOÁ 3 (đề xuất, ngoài Phạm vi)** — một vị từ chung "đơn đang chờ" giữa SQL `donChoTuTruoc` và `dangCho` của quầy: server trả sẵn cờ (`giao.dong` đã làm) thay vì quầy đoán từ nhãn đã dịch; cổng đề xuất: ca "mọi nhãn thẻ giao dịch sang chữ chung phải giữ cờ đóng". `da_dong` và `giao_loi` cùng chữ `giao_loi` ở `GIAO_APP` (donApp.js:491) là cái bẫy.
- **NGUYÊN TẮC 1 (đề xuất K9, ngoài Phạm vi — `KHUON_LOI.md`)** — *Gộp hai màn thành một*: lập bảng "việc của màn cũ" (món + ghi chú ly, nhãn thẻ, dải báo lỗi mạng, thẻ tài xế khi giao lỗi, nhãn đã lên hạng) rồi mới được bỏ. Đã gây: mục Đơn gộp làm mất ghi chú ly + dải lỗi + khung giao lỗi (soát lần 1). Dấu hiệu: xoá file màn cũ trong cùng commit. Chặn: bảng tính năng cũ → ca mới.
- **NGUYÊN TẮC 2 (đề xuất)** — mỗi vòng sửa, ngoài đột biến cho đúng lỗi người soát nêu, chạy một lượt "gỡ từng dòng nối" trên file cha; cập nhật mọi câu tham chiếu "xem bên dưới" và mọi số (K1 bổ sung 11.11).
- **NGUYÊN TẮC 3** — bài thử cũ khoá gốc cứng (CKNOIDUNG1, AMTHANH1, KHNAP1, HUONGDANPHA1 lấy gốc = thư mục chứa nó, không nhận `--goc`) → muốn bằng chứng đỏ phải chép vào cây gốc rồi chạy tại đó (đã làm, ghi ở `bang_chung_do.txt`). Đề xuất: cho 4 bài nhận `--goc` (ngoài Phạm vi).
- **BỎ** — người gác chặn chạy bài thử có cụm bí mật khi chưa commit (commit trước rồi chạy — đúng luật skill); `git worktree` bị chặn → dùng `git archive`; cả hai chỉ là ma sát môi trường, không thành khoá.
- **KHOÁ 4** (soát lần 3, đã làm) — ca "khung chi tiết không còn nút thu" khoá theo hành vi, không chỉ vài nhãn: D22 cấm cả `payDebt` lẫn `pay-debt`; đột biến `VS-orders-nut-thu-no-api-post` từng SỐNG rồi BẮT sau khi siết. **NGUYÊN TẮC 4** (đề xuất): gỡ một khối code thì grep neo `viec/*/dot_bien.py` của mọi việc cũ (TIEN-KHOA-2 còn hai neo mồ côi — Phát hiện) và grep mọi con số / câu hồ sơ nhắc khối đó; thêm đột biến vào `dot_bien.py` thì ghi tên vào `trang_thai.md` NGAY (cổng A17).
- Dọn: chưa đề xuất xoá lời dặn nào của `KHUON_LOI.md` (chưa có phép máy thay đủ).

## Báo cáo 7 mục
```
VIỆC:        DON-GOP-1 — gộp "Đơn hàng" + "Đơn App" thành MỘT mục "📦 Đơn"
ĐÃ SỬA:      client/src/pages/Orders/donGop.js (mới — bước · lọc · tổng · nút · cách trả) · Orders/DanhSachDon.jsx (mới — danh sách một, nút lọc, tổng, dải lỗi tải) ·
             Orders/PhanBuoc.jsx (mới — thanh bước, khung bước + 🛵 Theo dõi giao) · Orders/ThanhDonApp.jsx (mới — Máy ở quán · Thử chuông · báo vào ví) · Orders/NutCachPhaDon.jsx (mới) ·
             Orders.jsx (nối; bỏ sắp xếp / lọc thanh toán / lọc sản phẩm cũ) · QuanLy/menu.js (6 mục, số đỏ ở /orders) · App.jsx (/don-app → /orders?loc=app) ·
             pages/DonApp.jsx (XOÁ) · index.css (.dg-*) · client/dist (build lại) · server/utils/donQuay.js (mới — nguon/bước/mốc/giao/mon_tom/giao.dong, 2 truy vấn cả trang;
             đơn App / giao chưa xong từ hôm trước) · server/routes/orders.js (cho_cu, COT_DON_NAP, COT_MON) · server/utils/donApp.js (xuất GIAO_APP, CO_TAI_XE) ·
             kiem_tra_truoc_khi_giao.js (THÊM một dòng chayBaiThat) · ban_mau_pos (tab ⑦, 224 đạt) · 9 bài thử cũ trỏ lại đích mới (luật 8).
             Tổng: 456 dòng thêm · 458 xoá (net −2; kế hoạch ước ~300 dòng mới — vượt vì thêm vòng sửa 1: mon_tom, cách trả, dải lỗi, khung giao lỗi).
BÀI THỬ:     cong_cu/thu_DONGOP1.js — chạy trên bản CHƯA vá → ĐỎ 42/54 ca (A0–A15, B1–B4, C1–C10, C12–C13, C16, C20–C24, D0, C27–C28, C16b; D1–D21 không dựng được); sau khi vá → XANH 80/80 (D1–D22).
             9 bài cũ đổi đích (BH2 · GIAODIEN1 · 4b · 5 · BAO1a · CKNOIDUNG1 · AMTHANH1 · KHNAP1 · HUONGDANPHA1) ĐỎ trên gốc → XANH. Đột biến: 73 (VS- + BV- mỗi chỗ vá) → BẮT 73 · SỐNG 0 · HỎNG 0 · LẠC 0.
ĐÃ RÀ K4:    grep "DonApp\|/don-app" trong client/src (bỏ kh/don-app, DonAppNoi, ThanhDonApp, NutCachPhaDon) → 5 dòng, không dòng nào nạp màn cũ: Layout.jsx:151 (dòng icon theo đường dẫn — file CẤM, vô hại), Layout.jsx:95/199 (hook + dải chuông), donAppDai.js:8 (tên hàm), 2 chú thích (Orders.jsx:100, menu.js:12); chuyển hướng ở App.jsx; grep `.catch(() => {})` trong Orders.jsx + Orders/ → 2 chỗ có chủ ý (tóm tắt trạm in, báo vào ví);
             grep "da_dong\|giao_loi" trong server/utils → GIAO_APP gộp 2 trạng thái → xử bằng giao.dong; mọi chỗ cùng khuôn "đang chờ" (donChoTuTruoc · dangCho) đã khớp.
CHƯA KIỂM:   (1) trang mẫu Artifact tab ⑦ — người gác chặn công cụ đọc, so theo chữ phiếu + chat bàn 47; (2) giao diện 3 khuôn máy (điện thoại / bảng / máy tính) chưa xem bằng mắt — CSS ≤ 640px chưa kiểm; (3) chuông / âm thanh / trạm in thật,
             Ahamove thật; (4) hoàn tác 5 giây và tab "Sự cố" không có ca riêng (giữ code cũ); (5) Q4 đã làm (gỡ nút "Xác nhận TT"): đơn nợ / Chưa thu CŨ trên Turso nếu còn thì giờ không còn nút thu nào ở giao diện (chỉ API pay-debt / dòng thu_no ở Đối soát) — chưa đối chiếu số công nợ cũ thật; "Mở ở Bán hàng" chỉ chuyển sang màn Bán hàng;
             (6) trần 200 đơn chờ từ hôm trước không có ca; (7) nhãn `co_the` (đã lên hạng) của màn Đơn App cũ KHÔNG chuyển sang; (8) giao diện mới chưa có trong bản mẫu (xem Phát hiện);
             (9) cảnh báo bánh cóc có sẵn "route ghi không qua loiGhi → hạ xuống 38" (không do việc này); (10) `quantity` NULL, đổi ngày + tải lỗi, `today` qua nửa đêm — nhẹ, ghi nhận.
GIT:         xem dòng `git log --oneline -2` ở cuối file (ghi sau lần commit cuối).
BÀI HỌC:     KHOÁ 3 (D21 + 6 đột biến; D4 tập nút; đề xuất cờ đóng chung) · NGUYÊN TẮC 3 (bảng "việc của màn cũ"; vòng sửa gỡ từng dòng nối; 4 bài khoá gốc cứng) · BỎ 1 (ma sát môi trường) — chi tiết ở "## Bài học" phía trên.
```

## Thử tay cho chủ quán (1–3 thao tác, trên điện thoại)
1. Mở **Đơn** (một mục duy nhất) → bấm **📱 App** → đơn App đang chờ tô đỏ → bấm **Nhận + In** → dòng chuyển "Đang làm" (có nút → Xong).
2. Bấm **🛵 Giao** → chạm một đơn giao → ngăn chi tiết có giờ từng bước và thẻ **🛵 Theo dõi giao** (tên tài xế · biển số · nút 📞 Gọi).
3. Bấm một đơn "Chưa thu" → nút **Mở ở Bán hàng** (không có nút thu ở dòng). Tắt wifi 20 giây → dải vàng "Không tải được — đang xem dữ liệu lúc …"; bật lại → dải tự mất.

## Trả lời chủ quán Q4 (chat POS bàn 47 chuyển, 06.12.2026 15:43)
- Chủ quán: "vấn đề thu và chưa thu sẽ không có nữa vì bây giờ khách phải trả tiền rồi mới hoàn thành đơn hàng".
- → **GỠ nút "Xác nhận TT"** khỏi khung chi tiết màn Đơn (đúng luật 3). Đơn nợ / chưa thu CŨ vẫn hiện đúng dữ liệu ("Còn …đ", nhãn Chưa thu), không nút thu, không hứa gì (luật 6.6).
  KHÔNG đổi máy chủ (`POST /orders/:id/pay-debt` giữ nguyên, vẫn 409 `DA_THU_ROI`). Ca thử: đơn `debt_amount > 0` → khung chi tiết KHÔNG có nút thu nào (đỏ trước khi gỡ) + đột biến đưa nút lại.
- Ghi chú ghép nhánh: remote từng có commit `1ce0efb4` (chat ghi câu trả lời); chat đã gỡ commit đó khỏi nhánh để 3 commit vòng 2 đẩy được bằng fast-forward (06.12). Nội dung câu trả lời chép lại ở đây.

## Bảng đột biến bổ sung — Q4 và vòng sửa 4 (viec/DON-GOP-1/dot_bien.py)
| Chỗ vá | VS- (vá sai cách) | BV- (bỏ vá) | Ca bắt |
|---|---|---|---|
| gỡ nút thu ở chi tiết đơn (`Orders.jsx`) | VS-orders-nut-xac-nhan-tt-tro-lai · VS-orders-goi-pay-debt-tro-lai · VS-orders-nut-thu-no-api-post (SỐNG trước khi D22 chặn `pay-debt` — vòng 4) | BV-orders-bo-hien-con-no (số "Còn nợ" của đơn cũ vẫn phải hiện) | D22 |
Cả bộ sau vòng 4: **73 đột biến · BẮT 73 · SỐNG 0 · HỎNG 0 · LẠC 0** (đối chứng XANH 80 ca).

## Soát độc lập — lần 3 (`/ra-soat`, HEAD 095aa907, chỉ phần Q4) — báo cáo của agent soát (chép nguyên ý, nguyên số liệu)
```
KẾT LUẬN: KHÔNG ĐẠT (nhẹ). Code client sạch. Không có lỗi runtime, không chạm tiền, dữ liệu khách hay bảo mật. Nhưng cổng PR A17 sẽ ĐỎ vì hồ sơ thiếu tên 2 đột biến mới. Thêm một lỗ ở D22.

LỖI TÌM ĐƯỢC
1. NHẸ nhưng chặn cổng PR — hồ sơ thiếu tên 2 đột biến mới (K6, cổng A17): dot_bien.py:107-109 có VS-orders-nut-xac-nhan-tt-tro-lai và VS-orders-goi-pay-debt-tro-lai, không có trong trang_thai.md (luật A17 ở khung cổng, regex `^\s*\('tên',`). Cách sửa: ghi hai tên vào hồ sơ.
2. NHẸ — D22 là phép dò chuỗi, một nút thu viết kiểu khác lọt qua (K3): thu_DONGOP1.js:127-128 chỉ cấm 4 chuỗi ("Xác nhận TT", payDebt, PayDebt, "Xác nhận đã thanh toán"). Chèn nút "Thu nợ" gọi api.post(`/orders/${selectedOrder.id}/pay-debt`) → thu_DONGOP1 vẫn 80/80 XANH và thu_TIENKHOA2 29/29 XANH. Đề xuất: thêm !/pay-debt/ vào D22 và một đột biến thứ ba.
3. NHẸ — đột biến cũ của việc khác bị mồ côi (K4): viec/TIEN-KHOA-2/dot_bien.py:64-66 BV-ORDERS-FETCH (neo GOI_NO, dòng 27) và VS-ORDERS-NUT-CK (neo "/> Thu tiền mặt") khớp 0 lần trong Orders.jsx → LẠC; viec/HOC-2b/kiem_neo.py không liệt kê TIEN-KHOA-2 nên cổng không bắt. Nên gỡ hai dòng hoặc ghi chú đã lỗi thời.
4. NHẸ — trang_thai.md còn số cũ và câu cũ (K1/K4): báo cáo 7 mục "XANH 79/79" và "69 đột biến → BẮT 69" (thật: 80 ca, 71 đột biến lúc đó); CHƯA KIỂM (5) còn nói nút "Xác nhận TT" chờ Q4; mục "Q4 … CHỜ CHỦ QUÁN quyết" và Phát hiện đầu vẫn viết "giữ nguyên như hôm nay"; dòng 63 còn "41 đột biến".
5. RẤT NHẸ — client/src/utils/api.js:447 ordersApi.payDebt không còn nơi gọi (trong Phạm vi, để lại chấp nhận được vì máy chủ giữ route); Orders.jsx:51 còn chú thích mồ côi "// State cho xác nhận thanh toán nợ".

NGHI NGỜ (chỉ báo, không bắt sửa)
- Điều kiện nút cũ là debt_amount > 0 && payment_status !== 'paid' (gồm cả 'partial'); hanhDong (donGop.js:74-79) chỉ cho "Mở ở Bán hàng" với 'pending', nút này chỉ navigate('/') và màn Bán hàng không có dãy bill chờ thu → đơn nợ 'partial' / 'pending' CŨ nay không còn đường nào ở giao diện để thu; chỉ gọi API pay-debt trực tiếp, DoiSoat.jsx vẫn có dòng thu_no. Chủ quán nói "thu và chưa thu sẽ không có nữa", luật 6.6 cho phép hiện đúng dữ liệu; chỉ cần báo chủ quán nếu còn công nợ cũ trên Turso (chưa kiểm số liệu thật).
- Vế "Còn …đ vẫn hiện" của D22 không có đột biến riêng (tự thử đổi {selectedOrder.debt_amount > 0 && ( thành {false && ( thì D22 ĐỎ 79/1); phép chỉ là dò chuỗi.

NGHIỆM THU
1. Tham chiếu mồ côi trong Orders.jsx: SẠCH (grep không còn setSubmitting, submitting, showPayDebtModal, openPayDebtModal, handleConfirmPayDebt, <Check, payDebt; eslint no-undef + no-unused-vars không báo gì mới; mọi thẻ <Xxx> viết hoa có import).
2. Đường song song ở chỗ khác trong client: không có (chỉ còn định nghĩa api.js:447, nhãn in InvoicePreview.jsx:524 là ô tick trên bill in, và hiển thị debt_amount ở InvoicePrint / InvoicePreview).
3. Ba bài cũ sửa theo luật 8: ĐÚNG, không nới — bản trước commit a0c6049d chạy trên code mới ĐỎ (thu_BAO1a "chỉ 9 lời gọi" 109/1; thu_GIAODIEN4b C1c 60/1; thu_TIENKHOA2 đỏ trên gốc, A4e chặt hơn); ngưỡng BAO1a 12→9 đúng bằng 3 lời gọi đã gỡ; SỐ CA đủ ở bang_chung_do.txt.
4. D22: có đột biến thật cho vế "không nút", phép dò còn lỗ (lỗi 2).
5. client/dist khớp src: ĐẠT (build nháp index-Dy4gmJwC.js + index-X7zkQpfE.css, cmp GIỐNG, dist không còn chuỗi "Xác nhận TT").
6. Phạm vi: các file đổi đều nằm trong phieu.md:47-65; server không đổi.

CHƯA SOÁT ĐƯỢC: không chạy cổng `chay` (A17 suy ra từ tái hiện luật); không chạy cả bộ đột biến; không xem giao diện bằng mắt; không đối chiếu số công nợ cũ thật trên Turso; không rà lại phần nhánh cũ ngoài 4 commit này.

BÀI HỌC
- K3: ca "không còn nút thu" phải khoá theo hành vi, không theo vài chuỗi nhãn: chặn mọi đường gọi pay-debt (cả api.post) trong màn, hoặc kiểm tập nút như D4. Mỗi vế của ca có tên đột biến riêng.
- K4: gỡ một khối code thì grep neo viec/*/dot_bien.py của mọi việc cũ, rồi grep mọi con số và câu hồ sơ nhắc khối đó.
- K6/A17: thêm đột biến vào dot_bien.py thì ghi tên vào trang_thai.md ngay.
```

## Vòng sửa 4 (sau soát lần 3) — 06.12.2026
Đã 3 lần soát độc lập; lần cuối chỉ còn lỗi NHẸ (không tiền / điểm / ví, không lộ thông tin, không ngoài Phạm vi, không file Cấm) → LUAT_XAY_APP 6.5: vòng sửa 4 ngay trong phiếu, KHÔNG gọi agent soát lần 4. **SOÁT LẦN CUỐI: chat soát thay.**
| Lỗi soát lần 3 | Xử lý |
|---|---|
| 1 hồ sơ thiếu tên 2 đột biến (A17) | Đã ghi tên ở bảng "Bảng đột biến bổ sung — Q4 và vòng sửa 4" phía trên (cả 4 tên). |
| 2 D22 là dò chuỗi, lọt nút gọi `pay-debt` kiểu khác | Dựng đột biến `VS-orders-nut-thu-no-api-post` → SỐNG (xác nhận lỗ thật) → thêm `!/pay-debt/` vào D22 → BẮT. Thêm `BV-orders-bo-hien-con-no` cho vế "Còn nợ vẫn hiện" (BẮT). |
| 3 đột biến cũ mồ côi của việc khác | KHÔNG sửa (`viec/TIEN-KHOA-2/` ngoài Phạm vi) → ghi Phát hiện bên dưới. |
| 4 số cũ / câu cũ trong hồ sơ | Đã sửa: Q4 gốc ghi ĐÃ TRẢ LỜI, Phát hiện "giữ nguyên" → "đã gỡ", bảng gốc ghi "41 → 73", báo cáo 7 mục 80 ca / 73 đột biến, CHƯA KIỂM (5). (Số cũ trong báo cáo soát chép ở trên giữ nguyên như đã nhận.) |
| 5 chú thích mồ côi + `payDebt` không dùng | Đã bỏ chú thích ở `Orders.jsx`; `ordersApi.payDebt` giữ (máy chủ giữ route; dọn sau). |

## Phát hiện bổ sung (Q4 / soát lần 3)
- `viec/TIEN-KHOA-2/dot_bien.py:64-66`: hai đột biến `BV-ORDERS-FETCH` và `VS-ORDERS-NUT-CK` nay khớp 0 lần ở `Orders.jsx` (nút thu nợ đã gỡ) → LẠC; `viec/HOC-2b/kiem_neo.py` không liệt kê TIEN-KHOA-2 nên cổng không bắt. Ngoài Phạm vi — đề xuất gỡ hai dòng hoặc ghi "đã lỗi thời" khi chạm tới việc đó.
- `client/src/utils/api.js:447` `ordersApi.payDebt` không còn nơi gọi ở client (còn trong bản build) — dọn khi chạm tới.
- Đơn nợ 'partial' / 'pending' CŨ (nếu còn trên Turso) nay không có nút thu ở giao diện; chủ quán đã duyệt (Q4) — nên đối chiếu số công nợ cũ thật một lần.

## Kết quả kiểm cuối (06.12.2026, HEAD sạch `d27c391e`, mốc `392b4e88^`)
- `npm test`: PASS 174 · FAIL 0 · CẢNH BÁO 1 (bánh cóc có sẵn "route ghi không qua loiGhi → hạ xuống 38", không do việc này).
- `node kiem_tra_truoc_khi_giao.js --day-du`: PASS 178 · FAIL 0 · CẢNH BÁO 1 (dist khớp src).
- `bash ban_mau_pos/chay_thu.sh`: 224 đạt · 0 hỏng (số phép không giảm; ≥ 186).
- `python3 viec/DON-GOP-1/dot_bien.py`: 73 đột biến · BẮT 73 · SỐNG 0 · HỎNG 0 · LẠC 0 (đối chứng XANH 80 ca).
- `node cong_cu/thu_DONGOP1.js`: 80 đạt · 0 hỏng.
- `node tu_chay/cong.js chay . 392b4e88^ HEAD viec/DON-GOP-1`:
  · CẢNH BÁO A16: `cong_cu/thu_BH2.js` chạy trên gốc in 99 ca ≠ 100 ca ở head (bài dừng sớm trên gốc — bằng chứng đỏ đã ghi ở `bang_chung_do.txt`).
  · CẢNH BÁO A16: `cong_cu/thu_DONGOP1.js` chạy trên gốc in 54 ca ≠ 80 ca ở head (D0 không dựng được trên gốc nên D1–D22 không chạy — đã ghi).
  · CẢNH BÁO A16: `cong_cu/thu_HUONGDANPHA1.js` chạy trên gốc in 79 ca ≠ 80 ca ở head (bài dừng sớm trên gốc — đã ghi).
  ✓ CỔNG CHẠY ĐẠT
- SOÁT LẦN CUỐI: chat soát thay (3 lần soát độc lập + vòng sửa 4 theo LUAT_XAY_APP 6.5; không gọi agent soát lần 4).
- Phiếu `## Soát bảo mật` (phieu.md:77-78) ghi "không" → bỏ bước 8b; việc không đổi quyền, tiền, hợp đồng `/api/kh`.

HEAD ĐÃ KIỂM: d27c391e

## Làm tiếp 07.12.2026 — gỡ xung đột ghép main 872e600e (chat bàn 47 ghép = 4be7bb84)
Bước 1.3–1.4 (đối chiếu bản chụp): HEAD `4be7bb8` = FETCH_HEAD `4be7bb84` (bằng nhau). `git log --oneline -3` lúc mở:
```
4be7bb8 Ghep main 872e600e vao viec/DON-GOP-1 — con xung dot, may go: client/src/index.css client/src/pages/DonApp.jsx cong_cu/thu_GIAODIEN1.js cong_cu/thu_HUONGDANPHA1.js kiem_tra_truoc_khi_giao.js  (+ client/dist: build lai)
872e600 Merge pull request #171 from pos-tuquyduong/viec/TB-XEP-1
ffcea10 Merge pull request #173 from pos-tuquyduong/viec/KHO-CHAM-1
```
Kho mở ở dạng NÔNG (`.git/shallow`) → ba bài cần lịch sử git (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2) báo ĐỎ "không đo được"; `git fetch -q --unshallow origin viec/DON-GOP-1` (chỉ tải lịch sử) → cả ba XANH (100 · 40 · 90 ca), không sửa file nào.

### Cách gỡ (mỗi file) — giữ cả hai phía
| File | Xử lý |
|---|---|
| `client/src/index.css` | giữ khối `.dg-*` (DON-GOP-1) + `.nc-*` (NHU-CAU-1) + `@media (pointer: coarse)` (DT-LUI-1) + `.dai-ban-khong-kiem` (BAN-THU-1) |
| `kiem_tra_truoc_khi_giao.js` | giữ `chayBaiThat('cong_cu/thu_DONGOP1.js')` + 4 dòng của main (KHODONVI2 · KHOTOPPINGHIEN1 · BANTHU1 · NHUCAU1) |
| `cong_cu/thu_GIAODIEN1.js` | A15 của DON-GOP-1 (ThanhDonApp.jsx thay DonApp.jsx) + A16 của TB-XEP-1 (thẻ góc phải `baoGoc`; A16 cũ "nút Xem" đã lỗi thời vì dải bị gỡ) |
| `cong_cu/thu_HUONGDANPHA1.js` | giữ phía DON-GOP-1 (nút Cách pha ở `Orders/NutCachPhaDon.jsx`); A2o2 của DT-LUI-1 (nút ← trên DonApp) không còn đối tượng |
| `client/src/pages/DonApp.jsx` | xoá (main sửa nó thêm nút ←, DON-GOP-1 đã xoá — `thu_DONGOP1` B4 đòi không còn file) |
| `cong_cu/thu_DTLUI1.js` | bài của DT-LUI-1 đòi ← ở màn Đơn App → ĐỎ 5 ca trên cây đã ghép (46 đạt · 5 hỏng / 51 ca). Sửa: `/don-app` xếp `chuyen`, bỏ dòng Đơn App ở MAN_MOI + A2c, A1c đòi ngăn "Thêm" không còn /don-app, A1e "6 + 4". Sau sửa 47 đạt · 0 hỏng. LUAT 6.8: bài sửa thường (đỏ trên cây ghép, xanh sau) — ghi `SỐ CA cong_cu/thu_DTLUI1.js: 47` ở `bang_chung_do.txt` |
| `client/dist/` | `(cd client && npm run build)` — `index.html` hết dấu xung đột, bản build mới `index--PV15SqN.js` + `index-BoYJG2Yl.css` |
`grep -nE '^(<<<<<<<|=======|>>>>>>>)'` toàn kho (trừ dist) → 0; dist → 0.

### SỐ CA đổi sau ghép
| Bài | Trước | Sau |
|---|---|---|
| thu_DTLUI1.js | 51 (5 hỏng trên cây ghép) | 47 · 0 hỏng (bớt 3 ca A2 Đơn App + A2c; A1c / A1e sửa tại chỗ) |
| thu_GIAODIEN1.js | 68 | 68 · 0 hỏng (không đổi) |
| thu_HUONGDANPHA1.js | 80 | 80 · 0 hỏng (không đổi) |
| thu_DONGOP1.js | 80 | 80 · 0 hỏng |
| thu_GIAODIEN5.js | 81 | 81 · 0 hỏng |
| thu_BH2 · SAOLUUDEM1 · NDAPI1 | — | 100 · 40 · 90 · 0 hỏng (sau unshallow) |

### Kết quả kiểm (07.12.2026, HEAD sạch `f1d6e549`, mốc `872e600e`)
- `npm test`: PASS 187 · FAIL 0 · CẢNH BÁO 1 (bánh cóc có sẵn).
- `node kiem_tra_truoc_khi_giao.js --day-du`: PASS 191 · FAIL 0 · CẢNH BÁO 1.
- `bash ban_mau_pos/chay_thu.sh`: 224 đạt · 0 hỏng.
- `python3 viec/DON-GOP-1/dot_bien.py`: 73 đột biến · BẮT 73 · SỐNG 0 · HỎNG 0 · LẠC 0.
- `node tu_chay/cong.js chay . 872e600e HEAD viec/DON-GOP-1`: CẢNH BÁO A16 ×3 (thu_BH2 99 ≠ 100, thu_DONGOP1 54 ≠ 80, thu_HUONGDANPHA1 79 ≠ 80 — bài dừng sớm trên gốc, bằng chứng đỏ đã ghi như trước) ✓ CỔNG CHẠY ĐẠT
- Phiếu `## Soát bảo mật`: không → bỏ bước 8b. Soát độc lập: giữ nguyên "SOÁT LẦN CUỐI: chat soát thay" (việc này chỉ gỡ xung đột ghép, không thêm hành vi).

## Phát hiện (07.12.2026, ngoài Phạm vi — không sửa)
- `python3 viec/HOC-2b/kiem_neo.py` có neo HỎNG KHÔNG do việc này (các file nhánh này không đổi so với main 872e600e): `server/routes/wallets.js` (K1-bo-409-* khớp 4, cần 5), `server/routes/refunds.js` (HOC-2b VS-q9-* / BV-q9-*), `tu_chay/PHIEN_BAN` (VS-E3-phien-ban-cu), `cong_cu/gia_lap/bat_bien.js` (TU-CHAY-4 E4a · S3), `kiem_tra_truoc_khi_giao.js` neo `chayBaiThat('tu_chay/thu_cong.js');` (HOC-2b VS-C3). Đề xuất: chat soát xem main đã lệch neo từ việc nào.
- Bảy bộ đột biến của việc khác còn neo `pages/DonApp.jsx` (nay xoá, khớp 0 lần → LẠC): `viec/DT-LUI-1`, `AM-THANH-1`, `CK-NOIDUNG-1`, `GIAO-DIEN-5`, `HUONG-DAN-PHA-1`, `KH-NAP-1`, `GIAO-DIEN-4b` `/dot_bien.py`. Không bộ nào nằm trong `kiem_neo.py` nên cổng không bắt. Đề xuất: gỡ / ghi "đã lỗi thời" khi chạm tới từng việc.
- `cong_cu/thu_HUONGDANPHA1.js:81` còn stub `'/NutLui'` do DT-LUI-1 thêm cho DonApp.jsx — nay không ai nhập NutLui trong các màn bài này dựng; vô hại, dọn khi chạm tới.

## Báo cáo 7 mục (gỡ xung đột ghép main — 07.12.2026)
```
VIỆC:        DON-GOP-1 — Một mục "📦 Đơn": đơn quầy + đơn App + đơn giao (làm tiếp: gỡ xung đột ghép main 872e600e)
ĐÃ SỬA:      client/src/index.css (giữ 4 khối) · kiem_tra_truoc_khi_giao.js:917-922 (giữ 5 dòng chayBaiThat) · cong_cu/thu_GIAODIEN1.js:97-99 (A15 + A16) ·
             cong_cu/thu_HUONGDANPHA1.js:374 (phía DON-GOP-1) · cong_cu/thu_DTLUI1.js (Đơn App gộp vào Đơn: 51 → 47 ca) · xoá client/src/pages/DonApp.jsx · build lại client/dist
BÀI THỬ:     chạy trên cây ghép CHƯA sửa → ĐỎ: thu_DTLUI1 5/51 hỏng (A1c, A2 ×3, A2c); thu_BH2 · SAOLUUDEM1 · NDAPI1 đỏ vì kho nông (xanh sau unshallow, không sửa file);
             sau khi sửa → XANH: npm test 187/0 · --day-du 191/0 · bản mẫu 224/0 · đột biến 73 BẮT/73 · cong.js chay ĐẠT
ĐÃ RÀ K4:    grep "pages/DonApp.jsx" trong viec/*/dot_bien.py → 7 bộ (ghi Phát hiện); grep trong cong_cu/thu_*.js → thu_DTLUI1 (đã sửa), thu_GIAODIEN5 FILE_E
             (đọc file thiếu → chuỗi rỗng, vẫn xanh 81 ca), thu_HUONGDANPHA1 (phía DON-GOP-1 giữ); dấu xung đột toàn kho → 0
CHƯA KIỂM:   (1) không thử tay trên điện thoại (A11 chủ quán thử); (2) 7 bộ đột biến việc khác lạc neo DonApp.jsx — cổng không bắt, chưa chạy lại chúng;
             (3) neo HỎNG ở wallets.js / refunds.js / PHIEN_BAN / bat_bien.js có sẵn trên main — chưa tìm nguyên nhân; (4) bước "Máy ở quán" / chuông thật ở trình duyệt chưa chạy lại sau ghép
             (chỉ bài tĩnh + dựng giả); (5) thu_DTLUI1 sửa theo ý chủ quán đã duyệt gộp Đơn App — nếu muốn giữ nút ← ở /orders?loc=app thì cần quyết thêm
GIT:         f1d6e549 DON-GOP-1: bang_chung_do — bai thu_DTLUI1 sua ... · 03d59064 DON-GOP-1: go xung dot ghep main 872e600e ...  (đã push; HEAD ĐÃ KIỂM bên dưới)
BÀI HỌC:     KHOÁ 1 (đề xuất, ngoài Phạm vi) · NGUYÊN TẮC 1 (đề xuất) · BỎ 1
```

## Bài học (gỡ xung đột ghép, 07.12.2026)
1. **KHOÁ (đề xuất, ngoài Phạm vi `tu_chay/`, hook mở phiên):** phiên mở từ bản chụp NÔNG làm 3 bài đo lịch sử git đỏ oan ("không đo được"), người chạy mất thời gian truy nguyên. Đề xuất: hook mở phiên / `skill_lam_viec.md` bước 1.3 chạy `git fetch -q --unshallow` khi `git rev-parse --is-shallow-repository` = `true`, và bộ kiểm in "kho nông" thay vì ✗ từng bài. Ca đỏ trước: mở bản nông → `npm test` 184/3 FAIL (đã thấy ở lượt này).
2. **NGUYÊN TẮC (đề xuất K4, ngoài Phạm vi `KHUON_LOI.md`):** ghép main vào nhánh đã XOÁ/ĐỔI TÊN một màn → trước khi báo xong, grep tên file đó khắp `cong_cu/thu_*.js` VÀ `viec/*/dot_bien.py` — việc khác của main bám vào màn cũ (DT-LUI-1 đòi nút ← trên DonApp.jsx; 7 bộ đột biến lạc neo). Đã gây: `thu_DTLUI1` đỏ 5 ca sau ghép, git không báo xung đột vì 2 bên không sửa cùng dòng.
3. **BỎ:** dấu xung đột còn nằm trong `client/dist/index.html` sau ghép — chỉ một lần, build lại là hết.

HEAD ĐÃ KIỂM: f1d6e549

## Chat soát thay + gộp (07.12.2026 09:10 — chat POS bàn 47)
- Đọc bản gỡ xung đột của máy (index.css giữ 4 khối, kiem_tra 5 dòng chayBaiThat, DTLUI1 51 → 47 vì Đơn App gộp vào Đơn, xoá DonApp.jsx): đúng ý phiếu, không thêm hành vi. ĐẠT.
- Ghép main 2706a628 (DT-DINH-1) — chỉ client/dist, build lại. Máy chat: DONGOP1 80/80 · BH2 100/100 · DTLUI1 47/47 · BAO1a 110/110 · AMTHANH1 152/152 · CKNOIDUNG1 113/113.

## Chat POS bàn 47 — ghép main + gộp (06.12.2026)
- Soát diff (chat): đạt. Ghép main 2706a628 không xung đột.
- Cổng GitHub chạy trên commit này + commit ghép (cong + cong-chay).
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 07f3fc0d

## Chat POS bàn 47 — ghép main + gộp (06.12.2026)
- Soát diff (chat): đạt. Ghép main 2706a628 không xung đột.
- Cổng GitHub chạy trên commit này + commit ghép (cong + cong-chay).
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: b5cb3ad3
