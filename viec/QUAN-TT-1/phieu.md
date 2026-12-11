# QUAN-TT-1 — Hộp "Thông tin quán" ở Cài đặt: một chỗ sửa tên / địa chỉ / SĐT / Zalo / email / link chỉ đường, tích chọn hiện trên web · in hoá đơn

<!-- Phiếu do chat POS bàn 48 soạn 08.12.2026 08:00 (main f17fa62e). Máy: Claude Code · OPUS. Việc giao diện / cài đặt, không đổi luật tiền → chạy thẳng.
     Chủ quán 08.12 06:23–07:54: "nên có hộp thông tin"; "có nút tích để chọn hiển thị"; đồng ý thêm ô link chỉ đường (phương án A); câu 2 "có" hộp hỏi chưa lưu.
     Code chat đã đọc (main f17fa62e):
     - server/routes/kh/index.js:204 KHOA_QUAN = { ten: store_name, dia_chi: store_address, dien_thoai: store_phone }; :205 GET /quan trả zalo/email luôn null.
     - client/src/utils/hoaDon.js:47 KHOA_CU ten_quan→store_name; :60 dòng bill `dia_chi` mặc định = store_address · store_phone (khi chưa có invoice_chu_dia_chi);
       :15 KHONG_AN có 'ten_quan' (tên quán không ẩn được trên bill); cờ ẩn dòng bill = `invoice_an_<k>`.
     - store_* hôm nay CHƯA có ô sửa trên màn POS (chỉ gián tiếp qua In bill & tem).
     - client/src/pages/Kho/ThongTinKhach.jsx + components/ThongTinMon.jsx (FormThongTinMon, :92 luu, :28 dong) — khối "Mô tả hiển thị trên web". -->

**Không chờ duyệt** — làm hết.

## Nghiệm thu
- A1 **Hộp "Thông tin quán"** ở Cài đặt (grep chỗ hợp lý trong `client/src/pages/Settings.jsx` / `CaiDat/` — một chỗ, chủ quán sửa; quyền như các khối Cài đặt cửa hàng khác,
  máy chủ kiểm quyền thật). 6 ô: Tên quán · Địa chỉ quán · Số điện thoại · Zalo · Email · Link chỉ đường Google Maps. Lưu vào `pos_settings`: giữ khoá cũ
  `store_name` / `store_address` / `store_phone` (KHÔNG đổi tên — hoá đơn và /quan đang đọc), khoá mới `store_zalo`, `store_email`, `store_ban_do`. Hằng số danh sách ô MỘT chỗ.
  Kiểm ở máy chủ: email dạng hợp lệ; link chỉ đường phải `https://` và tên miền Google Maps (`maps.app.goo.gl`, `goo.gl/maps`, `google.com/maps`, `maps.google.com`);
  trần độ dài có tên; lỗi trả `{ error, code }` theo luật mã lỗi chung.
- A2 **Hai nút tích mỗi dòng:** "☑ Hiện trên web" (mọi ô) và "☑ In trên hoá đơn" (Tên · Địa chỉ · SĐT; Zalo / Email / Link không in → không có tích, ghi "—").
  - Tích web lưu khoá `store_web_an_<truong>` (bỏ tích = ẩn). `GET /api/kh/quan` trả `null` cho trường bị ẩn hoặc trống. Mặc định khi chưa cài: mọi ô có giá trị đều HIỆN.
  - Tích hoá đơn dùng CHUNG cờ ẩn của bill (`invoice_an_<k>`, hoaDon.js) — KHÔNG tạo cờ thứ hai. Tên quán không ẩn được trên bill (KHONG_AN) → tích hoá đơn của Tên luôn bật,
    khoá, có chữ nhỏ "luôn in". Địa chỉ + SĐT trên bill hôm nay chung MỘT dòng `dia_chi` → đọc code rồi chọn cách đơn giản nhất cho hai tích không lệch nhau
    (vd tách hai cờ, hoặc một tích chung cho cả dòng ghi rõ "địa chỉ + SĐT in chung một dòng") — ghi lý do vào trang_thai.md.
- A3 **Một nguồn chữ:** hoá đơn tiếp tục lấy Tên / Địa chỉ / SĐT từ `store_*` khi chủ quán CHƯA gõ chữ riêng ở Cài đặt in bill. Nếu bill đang có chữ riêng
  (`invoice_chu_ten_quan` / `invoice_chu_dia_chi`) khác với hộp → hộp hiện một dòng vàng "Hoá đơn đang in chữ riêng: «…» · [Dùng theo Thông tin quán]"; bấm nút = xoá chữ riêng
  đó (bill về theo store_*). Không tự xoá khi không bấm.
- A4 **Hợp đồng /api/kh → bản 45:** `GET /quan` thêm `ban_do` (chuỗi hoặc null); `zalo`, `email` nay có giá trị thật. Không xoá / đổi tên trường. Sửa `HOP_DONG_API_KH.md`:
  PHIEN_BAN 45 + khối máy đọc + "Ghi chú v45" + nhật ký; `KHOA_QUAN` thành nguồn danh sách duy nhất (route đọc từ đó, không viết tay `zalo: null`).
- A5 **Hộp hỏi chưa lưu** ở khối "Mô tả hiển thị trên web" (ThongTinKhach.jsx / FormThongTinMon): đã sửa mà chưa Lưu, bấm thu gọn / chuyển món / rời trang → hộp
  "Chưa lưu — bỏ thay đổi?" [Ở lại] [Bỏ thay đổi]. Không sửa gì / đã Lưu → không hỏi. Dùng hộp hỏi có sẵn của dự án (grep, không dùng `window.confirm`).
  Áp luôn cho hộp Thông tin quán mới (A1).
- A6 Bài thử ĐỎ trên gốc `cong_cu/thu_QUANTT1.js`: lưu + đọc lại 6 ô; email / link sai → mã lỗi (ca ngay trên / dưới trần độ dài); không quyền → 403; /quan ẩn theo tích
  (ẩn · hiện · trống → null; mặc định không cài = hiện); /quan có `ban_do`; tích hoá đơn ghi đúng cờ `invoice_an_*` của bill (đổi tích → `docChu` thấy ẩn) và tên quán
  không ẩn được; chữ riêng bill → nút "Dùng theo Thông tin quán" xoá đúng khoá; hàm "có thay đổi chưa lưu" (thuần) đúng 3 ca. Hợp đồng khớp code (`thu_HOPDONG_KH.js`).
  Đột biến VS + BV mỗi chỗ chặn. `npm test`, `--day-du`, `/ra-soat`, `cong.js chay` ĐẠT.
- A7 1–3 thao tác chủ quán thử tay trên điện thoại: nhập Zalo + link chỉ đường → mở tuquyduong.com thấy; bỏ tích "Hiện trên web" Email → web không còn; sửa mô tả món rồi
  bấm ra → có hộp hỏi.

## KHÔNG làm
- Không đổi bố cục / chữ in ra giấy ngoài việc đọc đúng cờ ẩn. Không đổi màn Bán hàng / Lịch sử đơn / In (ban_mau_pos). Không đổi Cài đặt in bill ngoài chỗ A3 cần.

## Phạm vi
- viec/QUAN-TT-1/**
- server/routes/kh/index.js
- server/routes/settings.js
- server/routes/*.js
- server/utils/*.js
- HOP_DONG_API_KH.md
- client/src/pages/**/*.jsx
- client/src/components/**/*.jsx
- client/src/utils/*.js
- client/dist/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~250 dòng code + ~300 dòng thử.

## Đổi cấu trúc DB
không (khoá mới trong pos_settings)

## Thư viện mới
không

## Soát bảo mật
có (cửa /api/kh không token — chỉ trả trường chủ quán cho hiện)

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không sửa ban_mau_pos/.
