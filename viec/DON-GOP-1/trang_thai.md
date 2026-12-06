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

## Phát hiện
- Màn Bán hàng thật KHÔNG có dãy bill "chờ thu" (grep `cho_thu|cho-thu` trong `client/src/pages/BanHang` rỗng), nên nút "Mở ở Bán hàng" chỉ đưa về màn Bán hàng. Đơn Chưa thu / nợ cũ vẫn còn trong dữ liệu; nút "Xác nhận TT" (pay-debt) ở khung chi tiết đơn giữ nguyên như hôm nay (luật 6.6: hiện đúng như dữ liệu, không mở rộng) — chủ quán quyết sau có bỏ không.
- `Layout.jsx` còn `{ to: '/don-app', icon: Bell }` (icon theo đường dẫn) — cấm sửa trong việc này; vô hại sau khi bỏ mục menu.
- `Orders.jsx` ô lọc theo sản phẩm (`filterProduct`) đọc `o.items` nhưng `GET /orders` không trả `items` → chọn sản phẩm là mất hết đơn (lỗi có từ trước, ngoài phạm vi).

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

