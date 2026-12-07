# HAN-CHO-1 — Không có lời gọi nào chờ mãi: hạn chờ cho MỌI câu kho (Turso) và MỌI lời gọi của quầy + phép kiểm khoá lại

<!-- Phiếu do chat POS bàn 46 soạn 05.12.2026 18:05 (main 493e22a0). Máy: Claude Code · OPUS. Đụng đường kho chung (mọi đường tiền đi qua) → CHỜ DUYỆT KẾ HOẠCH.
     Sự cố thật 05.12: logo ~74 KB lưu lúc 15:39 → từ đó MỌI lần đọc dòng `pos_settings.store_logo` trên production treo > 45 s (chat đo trên Edge máy trạm in:
     file 1 MB tải 0,4 s; khoá cài đặt khác 0,3 s; xoá logo (UPDATE value='') 0,3 s, đọc lại sau xoá 0,26 s). Hậu quả: POST /logo không trả lời (treo ở câu đọc lại kiểm)
     → chủ quán thấy "tải không được"; Cài đặt hoá đơn quay mãi; trạm in (TramIn/index.jsx:61 Promise.all có getLogo) sẽ đứng mọi lệnh in.
     Gốc kép: (1) server/database.js `query()` — libsql 0.4.3 không có hạn (chú thích database.js:1512 "libsql không đặt hạn giờ cho fetch"); chỉ Đối soát truyền `han`
     (DOISOAT-NHANH B1). (2) quầy: utils/api.js chỉ có hạn khi truyền `han`; logoCache.js fetch trần không hạn. LOGO-CHO-1 vá riêng logo; phiếu này vá CẢ KHUÔN.
     Chủ quán 05.12 17:56: "làm thế nào để lỗi này và những lỗi tương tự không bao giờ lặp lại". -->

**CHỜ DUYỆT KẾ HOẠCH** — đọc code, viết `ke_hoach.md` (liệt kê mọi chỗ gọi, con số hạn đề xuất, luồng hợp lệ dài nhất), dừng.

## Nghiệm thu
- A1 **Máy chủ → kho:** mọi câu qua `query` / `queryOne` / `run` / giao dịch có hạn chờ MẶC ĐỊNH (hằng số có tên, đề xuất đọc 10 s · ghi 15 s — kế hoạch đo luồng hợp lệ dài
  nhất: sao lưu, đối soát tháng, nâng cấp dữ liệu lúc khởi động; luồng nào cần dài hơn thì truyền hạn riêng có tên). Quá hạn: câu ĐỌC → như lỗi mạng (đọc lại theo
  CHO_DOC_MS rồi 503 `KHO_MAT_KET_NOI` / `KHO_QUA_HAN`); câu GHI → KHÔNG tự gửi lại (luật K7: đường ghi tiền không tự gửi lại khi không có mã chống trùng), trả lỗi rõ
  và ghi `[CHAM]`. Kế hoạch phải nói rõ: ghi quá hạn mà kho thật ra đã ghi thì sao (giao dịch tiền — đọc lại kiểm trước khi báo lỗi, hoặc lý do không cần).
- A2 **Quầy → máy chủ:** `utils/api.js` có hạn MẶC ĐỊNH cho mọi lời gọi (đề xuất 20 s; tải tệp / sao lưu truyền hạn riêng). Mọi `fetch` trần còn lại trong client/src
  (logoCache.js, InvoiceSettings.jsx, Orders.jsx, InvoicePrint.jsx…) đi qua api.js hoặc có hạn — bánh cóc `NGUONG_FETCH` HẠ theo số đã dọn.
- A3 **Không vòng quay vô hạn:** màn đang "Đang tải…" quá hạn → hiện lời "Máy chủ chậm — bấm Thử lại" (một thành phần dùng chung), không quay mãi. Kế hoạch liệt kê
  các màn có vòng quay toàn màn.
- A4 **Không để dữ liệu nặng trong một ô cài đặt:** logo tải lên được máy chủ thu nhỏ (≤ 400 px cạnh dài, JPEG/PNG ≤ ~30 KB) trước khi lưu; câu kiểm sau khi lưu
  không đọc lại cả ô (đọc độ dài). Kế hoạch tìm nguyên nhân thật vì sao đọc ô ~100 KB treo trên Turso (thử với kho thật bản sao / bản thử), ghi kết quả.
- A5 **Phép kiểm khoá vĩnh viễn** (thêm vào `kiem_tra_truoc_khi_giao.js`, chỉ THÊM): (a) `server/database.js` gọi `db.execute` / `db.batch` / `transaction` chỉ qua lối có hạn;
  (b) không còn `fetch(` trần ngoài `client/src/utils/api.js` và các chỗ đã ghi ngoại lệ có hạn; (c) bài thử: kho giả KHÔNG BAO GIỜ trả lời → route trả lỗi trong ≤ hạn
  (đồng hồ giả, không chờ thật), quầy giả máy chủ treo → màn hiện "Thử lại". Đột biến bỏ từng hạn → BẮT.
- A6 Đọc lại ca K5: mọi luồng hợp lệ dài (sao lưu đêm `/tu-dong`, xuất / nhập dữ liệu, đối soát tháng, nâng cấp lúc khởi động, tải ảnh món / ảnh App) vẫn chạy — mỗi luồng
  một ca "phải KHÔNG bị chặn". `npm test`, `--day-du`, `/ra-soat`, `/soat-bao-mat`, `cong.js chay` ĐẠT. Build dist.
- A7 Đề xuất (không tự sửa) một dòng khuôn lỗi mới cho `KHUON_LOI.md`: "lời gọi không có hạn chờ" — chat ghi khi soát.

## KHÔNG làm
- Không đổi luật tiền, không đổi cấu trúc bảng, không đổi giao diện ngoài thành phần "Thử lại". Không nâng phiên bản libsql trong phiếu này (nếu kế hoạch thấy cần → hỏi).

## Dừng hỏi khi
- Hạn mặc định làm một luồng hợp lệ đang có bị chặn mà không có cách truyền hạn riêng gọn.
- Ghi quá hạn ở đường tiền không có cách biết đã ghi hay chưa.

## Phạm vi
- viec/HAN-CHO-1/**
- server/database.js
- server/routes/settings.js
- server/index.js
- client/src/utils/api.js
- client/src/utils/logoCache.js
- client/src/components/**
- client/src/pages/**
- client/dist/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~200 dòng code + ~300 dòng thử. Vượt → ghi lý do trong kế hoạch.

## Đổi cấu trúc DB
không

## Thư viện mới
không (thu nhỏ ảnh: dùng thứ đã có trong kho; không có → hỏi)

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Chạy SAU khi LOGO-CHO-1 gộp (ghép main trước khi bắt đầu sửa).
