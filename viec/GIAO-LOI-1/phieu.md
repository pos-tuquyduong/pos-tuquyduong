# GIAO-LOI-1 — Lời báo lỗi Ahamove đúng nguyên nhân ("Máy chủ Ahamove đang bận…" ≠ "kiểm tra địa chỉ") + dòng "Ahamove hiểu" → "Cách quán X km"

<!-- Phiếu do chat POS soạn 01.12.2026 18:10 (bàn 44, main 00ce1438). Máy: Claude Code · OPUS (làn Opus 2 — rảnh trong lúc chờ gộp KHO-THE-1 #126). Việc THƯỜNG (chữ +
     phân loại lỗi, không tiền) → chạy thẳng tới hết, KHÔNG chờ duyệt kế hoạch. TRƯỚC khai trương.
     NGUỒN: `claude/BAO_CAO_THU_GEOCODE.md` lượt 3 (11:45: 3 lần báo phí liên tiếp ra "Ahamove từ chối — kiểm tra địa chỉ rồi thử lại", chờ 1 phút bấm lại thì đúng — lời
     báo khiến nhân viên sửa địa chỉ ĐÚNG thành SAI) + lượt 4 (dòng "Ahamove hiểu:" hiện TRỐNG; các lượt khác chỉ lặp chữ đã gõ).
     LỜI CHỦ QUÁN 01.12 17:32: "phiếu sửa lời báo lỗi thêm chữ thành 'Máy chủ Ahamove đang bận — đợi 1 phút rồi bấm lại'".
     CHAT ĐÃ ĐỌC (main 00ce1438): ahamove.js:20–32 `goiTho` — mọi HTTP không ok → AHAMOVE_TU_CHOI (kèm status); đứt mạng / hết giờ / thân hỏng → AHAMOVE_MAT_MANG.
       giaoHang.js:98–99 `loiAhamove`: MAT_MANG → "Không kết nối được Ahamove — thử lại"; còn lại → "Ahamove từ chối — kiểm tra địa chỉ rồi thử lại" (mọi nơi dùng loiAhamove).
       giaoHang.js:369 gọi xe: "Ahamove từ chối gọi xe — thử lại". ahamove.js:76 `dia_chi: den.address || null` = chữ Ahamove trả ở path[1] (thử thật: lặp đúng chữ gửi hoặc
       trống). Màn quầy client/src/pages/BanHang/KhungGiao.jsx:81 "Ahamove hiểu: <b>{cho.dia_chi_ahamove || cho.dia_chi}</b> · {km} km · {phí}". Bản mẫu ban_mau_pos
       KHÔNG có dòng này (grep "Ahamove hiểu" ban_mau_pos/ = 0) → sửa chữ không đụng bản vẽ đã chốt; chủ quán đã đồng ý. -->

## Mục tiêu
Nhân viên đọc lời báo là biết làm gì: Ahamove bận thì đợi rồi bấm lại (không sửa địa chỉ đúng thành sai); Ahamove không nhận địa chỉ thì mới sửa địa chỉ. Màn xác nhận
chỉ hiện thứ có nghĩa — khoảng cách — thay cho dòng lặp chữ.

## Nghiệm thu
- A1 Phân loại lỗi ở MỘT chỗ (ahamove.js): HTTP 5xx, 429, 408, hết giờ / đứt mạng → mã `AHAMOVE_BAN`; HTTP 4xx còn lại → `AHAMOVE_TU_CHOI` (như nay). Đọc tài liệu
  Ahamove (developers.ahamove.com, mã lỗi estimate / create order) — mã lỗi nào trong thân 4xx thực chất là "hệ thống bận / thử lại" thì xếp vào BAN (ghi nguồn trong
  ke_hoach / trang_thai). Đọc được mã lỗi Ahamove trong thân → ghi log `[GIAO] ahamove_loi status=<n> ma=<mã Ahamove>` (KHÔNG in địa chỉ, SĐT, khoá, thân đầy đủ).
- A2 Chữ (hằng số có tên, MỘT chỗ — giaoHang.js `loiAhamove` + gọi xe :369):
  `AHAMOVE_BAN` → **"Máy chủ Ahamove đang bận — đợi 1 phút rồi bấm lại"** (đúng chữ chủ quán) · `AHAMOVE_TU_CHOI` khi báo phí → "Ahamove không nhận địa chỉ này — ghi rõ số
  nhà, phường rồi bấm lại" · khi gọi xe → "Ahamove từ chối gọi xe — thử lại". Giữ `code: 'AHAMOVE_LOI'` + HTTP 502 ở trả lời (App KH / quầy không đổi cách đọc); thêm
  trường `ly_do: 'ban' | 'tu_choi' | 'mat_mang'` CHỈ cho quầy (routes/giao-hang.js) — /api/kh KHÔNG đổi (đóng băng tuần khai trương; App hiện nguyên `error`).
  Kiểm: /api/kh trả `error` chữ mới — chữ là hiển thị, không phải trường hợp đồng; nếu hợp đồng ghi nguyên văn chữ cũ thì sửa ghi chú (không tăng PHIEN_BAN) và ghi Phát hiện.
- A3 KhungGiao.jsx:81: thay "Ahamove hiểu: … · X km · phí" bằng **"Cách quán X km · <phí>"** (bỏ phần chữ lặp); giữ nút "Đúng địa chỉ" / "Sửa" như cũ. Build dist.
- A4 `cong_cu/thu_GIAOLOI1.js` ĐỎ trên gốc, Ahamove GIẢ trả 500 / 503 / 429 / 408 / hết giờ → chữ "Máy chủ Ahamove đang bận — đợi 1 phút rồi bấm lại"; 400 / 422 → chữ
  "không nhận địa chỉ"; gọi xe 500 → chữ bận; log có status + mã, KHÔNG có địa chỉ / SĐT; KhungGiao không còn "Ahamove hiểu" và có "Cách quán". Ngưỡng: 499 → từ chối,
  500 → bận (ca ngay trên / dưới). Đột biến (đối chứng): xếp 5xx vào TU_CHOI · in địa chỉ vào log · đổi chữ chủ quán. Bài cũ khoá chữ cũ (thu_GIAO*, thu_KHMUA2…) → sửa
  thường (đỏ trên gốc, SỐ CA).
- A5 `/ra-soat`, `npm test`, `--day-du`, `node tu_chay/cong.js chay` ĐẠT. Thử tay (báo cáo): Bán hàng › Giao hàng › gõ địa chỉ › Tính phí → thấy "Cách quán X km".

## Phạm vi
- viec/GIAO-LOI-1/**
- server/utils/ahamove.js
- server/utils/giaoHang.js
- server/routes/giao-hang.js
- client/src/pages/BanHang/KhungGiao.jsx
- client/dist/**
- HOP_DONG_API_KH.md
- cong_cu/thu_GIAOLOI1.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~60 dòng code + ~150 dòng thử. **Phương án đơn giản nhất đã xét:** phân loại theo HTTP status ở MỘT hàm có sẵn; chữ là hằng số; không đổi luồng.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG đổi km, phí, chặn quá km, cách gọi xe, thử lại tự động (KHÔNG tự gửi lại yêu cầu gọi xe — KET-NOI-1); KHÔNG đổi trường / mã trả cho /api/kh.
- KHÔNG sửa phần khác của màn Bán hàng, ban_mau_pos/**.
