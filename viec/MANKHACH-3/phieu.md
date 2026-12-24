# MANKHACH-3 — Màn khách mới (giỏ hiện từ món đầu, gợi ý ăn kèm, chào tên + hạng, QR nhận điểm ở màn cảm ơn) + Cài đặt › Màn khách một cột

<!-- Chat POS bàn 52 soạn 23.12.2026. Chủ quán chốt qua 4 bản demo 22–23.12: MK 1B 2A 3A 4B · MK2 1A 2B · MK4 1A 2A 3A (nguyên văn 13:07 "Còn lại đồng ý hết").
     Bản demo ĐÃ CHỐT: https://claude.ai/artifact/WtwrHMpHTSu78t5GyCNjxT (bản 4) — bản chép trong kho: `viec/MANKHACH-3/demo_ban4.html` (dữ liệu GIẢ, chép HÀNH VI không chép mã).
     Việc giao diện (không đổi cách tính tiền) → chạy thẳng, không dừng chờ duyệt (LUAT §7). Model: **Opus**. Đổi bản mẫu `ban_mau_pos/` — chủ quán đã duyệt (CLAUDE.md §9). -->

## Mục tiêu (lời thường)
Máy tính bảng quay về phía khách đẹp hơn và có ích hơn: khách thấy đơn của mình ngay khi nhân viên chọn món đầu tiên (không đợi tới lúc thu), được chào tên + hạng,
thấy điểm dự kiến và vài món ăn kèm gợi ý; trả xong (khách lẻ) có mã QR to để quét nhận điểm. Chủ quán sửa được chữ và món gợi ý trong Cài đặt.

## Đã chốt — làm đúng như demo bản 4
1. **Giỏ hiện từ món đầu** (MK 1B): cả khách lẻ lẫn khách có tài khoản — hôm nay `server/utils/manKhach.js` để màn rảnh cho tới bước thu (khách lẻ không voucher).
   Đổi: có món trong giỏ là màn khách chuyển sang màn đơn (ngang — MK 3A). Bố cục ngang: trái danh sách món (tên, cỡ, topping, số lượng, tiền dòng), phải tổng,
   điểm dự kiến, khối gợi ý, thông điệp. Số tiền / điểm LẤY TỪ MÁY CHỦ như hôm nay (không tính ở màn khách).
2. **Chào tên + hạng** (MK 2A): chỉ khi nhân viên đã chọn khách; KHÔNG bao giờ hiện SĐT, số dư (luật cũ giữ). Chữ ô cài đặt đổi như demo ("Chào tên + hạng…").
3. **Gợi ý ăn kèm** (MK2 1A): MỘT danh sách chung trong Cài đặt — tối đa 3 món, thêm (bảng chọn có ô tìm, lấy từ món đang bán) / bỏ / đổi thứ tự; món tắt bán / hết hàng
   tự ẩn. Giỏ có combo thì hiện món "mua kèm" của combo đó (khi COMBO-1 có; trước đó luôn danh sách chung). Gợi ý chỉ để XEM — màn khách không có nút mua.
4. **Thông điệp** dưới gợi ý (để trống = không hiện) + công tắc **"Hiện điểm dự kiến"** cho khách thành viên. Điểm dự kiến theo luật C5 (trừ sẵn quà chào mừng —
   SUA-TIEN-1 làm phần tính; phiếu này chỉ HIỆN số máy chủ trả).
5. **Màn cảm ơn khách lẻ** (MK4 2A): có mã nhận điểm của đơn → hiện **QR to** chứa `<địa chỉ App>/?ma=<mã 8 số>` + mã số + hạn; App đã đọc `?ma=` (kho App KH
   `src/maBill.js:12` `docMaTuDiaChi`, `src/App.jsx:103`) — App không cần sửa. Công tắc tắt QR (còn mã số). Khách thành viên: như hôm nay (điểm đã cộng).
6. **Nền** (MK 4B + MK2 2B + MK4 1A): phong cách App KH (màu mận / hồng / kem, chữ Georgia cho tiêu đề), nền giấy dó + hoa văn mây vàng rất mờ; tôn trọng
   "giảm chuyển động" của máy.
7. **Cài đặt › Màn khách** (MK4 3A): MỘT cột rộng (tối đa ~720px, giữa màn) trên máy tính bảng, 5 phần theo thứ tự: ① Lúc chọn món (MỚI) · ② Lúc thu xong (MỚI: QR +
   ô "Địa chỉ App" dời vào đây) · ③ Lúc rảnh (danh sách trang như hôm nay) · ④ Chung · ⑤ Máy màn khách đã ghép; thanh nhảy nhanh tới từng phần; nút **Lưu luôn ở đáy**.
   Nút bấm ≥ 44px trên máy tính bảng.
8. Cài đặt mới lưu ở chỗ đang lưu cài đặt màn khách (không thêm bảng nếu không cần). Danh sách món gợi ý lưu MÃ món, đọc tên / giá / ảnh / còn bán từ thực đơn lúc vẽ.

## Phải làm
- Sửa bản mẫu `ban_mau_pos/` trước (giỏ từ món đầu + màn cảm ơn QR) và các phép `bash ban_mau_pos/chay_thu.sh` (số phép KHÔNG được giảm) — rồi mới mã thật.
- Bài thử `cong_cu/thu_MANKHACH3.js`: giỏ có món → màn khách nhận trạng thái đơn (ca khách lẻ không voucher — đỏ trên gốc); không lộ SĐT / số dư; món gợi ý tắt bán bị ẩn;
  >3 món bị chặn ở máy chủ; QR cảm ơn chỉ khi có mã còn hạn, đúng địa chỉ cài đặt; công tắc tắt QR / tắt điểm; đột biến "luôn trả null" cho nhánh vẽ (K3 BAO-1a).
- Sửa đúng các bài cũ khoá hành vi "khách lẻ rảnh tới bước thu" (thu_MANKHACH2b…) theo LUAT §6.8 (hành vi đã được chủ quán duyệt đổi).
- `(cd client && npm run build)`; thử tay ghi 3 thao tác cho chủ quán trên máy tính bảng thật.

## Phạm vi
- viec/MANKHACH-3/**
- ban_mau_pos/**
- ban_mau_pos/DAC_TA.md
- ban_mau_pos/ban_mau_pos.html
- ban_mau_pos/thu/thu_mankhach.js
- server/utils/manKhach.js
- server/routes/**  (chỉ đường màn khách / cài đặt màn khách)
- client/src/pages/ManKhach/**
- client/src/pages/CaiDat/ManKhach.jsx
- client/src/pages/CaiDat/manKhachDanhSach.js
- client/src/pages/BanHang/tinh.js  (C1 — chỉ hàm thanBaoGio)
- client/src/pages/BanHang/BanHangMoi.jsx  (C1 — chỉ điều kiện canHoiVc / giữ sống giỏ)
- client/dist/**
- cong_cu/thu_MANKHACH*.js
- cong_cu/thu_QUET2b.js  (C1 — chỉ T13a, T13b theo LUAT §6.8)
- cong_cu/thu_QUET2.js  (C4 — T1b; C7 — T5, T6, T6a theo LUAT §6.8)
- cong_cu/tu_thu/kich_ban/09_man_khach.js
- kiem_tra_truoc_khi_giao.js  (CHỈ THÊM đăng ký bài mới)
- cong_cu/khop/bang_noi.js  (chat ghép main 24.12 — CHỈ xếp trường mới của màn cảm ơn, LUAT §6.7)

## Ngân sách
~900 dòng (ước); vượt ~1.200 thì đề xuất tách (vd 3a màn khách, 3b cài đặt).

## Đổi cấu trúc DB
không (nếu thật sự cần một bước nâng cấp: chỉ THÊM, lấy số kế tiếp của main lúc gộp, ghi lý do)

## Thư viện mới
không (QR: dùng lại cách vẽ QR màn khách / bill đang có)

## Soát bảo mật
có — màn khách là thiết bị khách nhìn: soát không lộ SĐT, số dư, dữ liệu khách khác; mã ghép / token màn khách giữ như cũ.

## Cấm
- KHÔNG đổi cách tính tiền / điểm (chỉ hiện số máy chủ trả). KHÔNG thêm nút mua / thu tiền ở màn khách (luật 3 bản mẫu: mỗi việc một chỗ).
- Chỉ push `git push -u origin viec/MANKHACH-3`. Không đụng `main`, không merge, không tạo PR.

## Chat trả lời C1 (23.12)
- **C1: đồng ý** — thêm đúng 3 file vào Phạm vi như đề xuất (giỏ khách lẻ / khách không voucher phải lên màn khách mới làm được mục 1 chủ quán đã chốt).
  Không chọn cách "máy chủ giữ giỏ lâu hơn".
- **C2, C3:** chờ chủ quán (chat đã chuyển câu hỏi). Trong lúc chờ: làm mục 1–4, 6–8; mục 5 (QR cảm ơn) và phần "hiện điểm dự kiến" để sau câu trả lời.

## Chủ quán trả lời C2 — 23.12.2026 (C3 còn chờ)
Nguyên văn 20:48: "MK3: C2 a (Tôi thấy mã QR lúc cuối là quét để nhận app có sẵn mã đơn tự điền là như thế nào? Hệ thống có đúng như thế không?) · C3 ? (Tại sao lại được
“khoảng” nên có con số chính xác)". Chủ quán đã xem demo bản 5 (https://claude.ai/artifact/WtwrHMpHTSu78t5GyCNjxT — 4 kịch bản chạy giả lập).
- **C2 = a:** màn cảm ơn khách lẻ — đơn KHÔNG còn tiền thừa chờ nhận (làm tròn lên / quầy không đủ tiền thối — TIEN-THUA-2) → QR to `<địa chỉ App>/?ma=<mã>`; đơn CÒN tiền
  thừa chờ nhận → KHÔNG hiện mã, không QR, chỉ câu "Tiền thừa Xđ đang chờ bạn — nhập mã in trên bill trong App trước <hạn>". Chat đã kiểm App: `src/maBill.js:12-13`
  `docMaTuDiaChi` đọc `?ma=`, `src/App.jsx:103-107` chuyển sang trang Nhập mã hoá đơn với mã điền sẵn — App không cần sửa. (Bill in hiện nay CỐ Ý không đưa mã vào QR —
  `client/src/utils/hoaDon.js:321` LAM-TRON-1b — giữ nguyên, phiếu này không đổi bill.)
- **C3: CHƯA CHỐT** — chủ quán muốn số điểm CHÍNH XÁC, không "khoảng". Chat đề xuất (chờ chủ quán xác nhận): hiện "Đơn này chị được **N điểm**" — N do máy chủ tính
  đúng như lúc ghi đơn với giỏ hiện tại (hệ số món, đợt nhân điểm, trừ quà chào mừng theo C5), tự cập nhật khi giỏ / cách trả đổi; màn cảm ơn hiện số đã cộng thật.
  Trong lúc chờ: làm mọi phần khác; phần hiện điểm để sau dòng PHIEU kế tiếp.

## Chủ quán chốt C3 — 23.12.2026, nguyên văn 20:56: "C3: số chính xác"
- Màn khách hiện tên + hạng + **"Đơn này chị được N điểm"** — số CHÍNH XÁC, KHÔNG chữ "khoảng": N do máy chủ tính đúng như lúc ghi đơn với giỏ + khách + cách trả hiện tại
  (hệ số món, đợt nhân điểm, trừ phần trả bằng quà chào mừng — C5), tự cập nhật khi giỏ / khách / cách trả đổi. Màn cảm ơn hiện số ĐÃ cộng thật. Có công tắc tắt trong Cài đặt.
- KHÔNG BAO GIỜ hiện số điện thoại, số dư. Quyết định này thay dòng `QUYET_DINH_CHU_QUAN.md:127` (01.11 "không bao giờ SĐT / số dư / điểm") phần "điểm" — chat ghi sổ ở lần
  ghi sổ kế tiếp. Bài thử: số điểm màn khách = số điểm đơn ghi thật (cùng giỏ), ca có quà chào mừng, ca đợt nhân điểm; đột biến "hiện số làm tròn / không trừ quà" BẮT.
- Máy làm tiếp phần hiện điểm ngay (không dừng chờ duyệt).

## Chat trả lời C4 (23.12)
- **C4: đồng ý** — thêm `cong_cu/thu_QUET2.js` (chỉ T1b, hành vi đã được chủ quán duyệt đổi — LUAT §6.8) vào Phạm vi. C2 = a, C3 = số chính xác: xem hai mục trên. Làm tiếp hết, kể cả mục 5 + phần hiện điểm.

## Chủ quán trả lời C5 — 24.12.2026
Nguyên văn chủ quán 24.12 08:11 (trả lời khối chat gửi 07:58): "1. Không có qr nào chờ … 7. Đồng ý cho lùi nhánh … Các ý còn lại đồng ý hết". (khối: "MK3: C5 B")
- **C5 = B:** giữ bản hiện tại — số điểm hiện CHÍNH XÁC khi máy chắc; khách / ví mẹ còn quà chào mừng → không hiện số ở bước chọn món; màn cảm ơn hiện số đã cộng thật.
  Không đụng `orders.js`. Phần "điểm theo cách trả" để phiếu riêng sau Tết. Máy làm tiếp: soát vòng 2, soát bảo mật, cổng, báo cáo.

## Chat trả lời C6, C7 — 24.12.2026
- **C6:** đã thêm đúng 3 tên file bản mẫu vào Phạm vi (`ban_mau_pos/DAC_TA.md`, `ban_mau_pos/ban_mau_pos.html`, `ban_mau_pos/thu/thu_mankhach.js`).
  Bản mẫu màn khách là bản chủ quán đã duyệt qua demo bản 5 (23.12) — sửa đúng phần đó.
- **C7 = A:** sửa 3 ca T5 / T6 / T6a của `cong_cu/thu_QUET2.js` theo hành vi HIỆN TẠI (luật voucher đã đổi ở VOUCHER-3, chủ quán duyệt), KHÔNG đổi mã máy chủ.
  Theo LUAT §6.9: chạy bản GỐC bài trên code mới — đỏ → đây là bài sửa thường (§6.8), ghi `SỐ CA`, không ghi vào `## Bài thử cũ sửa`. Ghi Phát hiện:
  `thu_QUET2.js` chưa được đăng ký trong `npm test` (vì vậy 3 ca lỗi thời không ai thấy) — đề xuất đăng ký ở việc sau, không làm trong phiếu này.
