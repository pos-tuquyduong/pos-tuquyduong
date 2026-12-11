# TAM-DUNG-BH-1 — Nút "Tạm dừng in đơn App" ngay ở màn Bán hàng (không phải sang Trạm in)

<!-- Phiếu do chat POS bàn 49 soạn 08.12.2026 15:00 (main sau QUAN-TT-1). Việc THƯỜNG (giao diện) → chạy thẳng.
     Chủ quán muốn từ 07.12 (bàn 47 mục 3: "PHẢI sửa bản mẫu ban_mau_pos trước"); 08.12 14:42 chủ quán nhắn "ok tạm dừng" = đồng ý sửa bản mẫu.
     CHAT ĐÃ ĐỌC (main): nút hiện chỉ ở Trạm in — client/src/pages/TramIn/index.jsx:116–119 (vàng "Tạm dừng in đơn App" / xanh "In tiếp đơn App" + "n đơn App chờ in");
     API inTramApi.tamDungApp (client/src/utils/api.js:571) → POST /in/tam-dung-app (server/routes/in.js:108 — ai bán hàng cũng tạm dừng được, luật B4b, KHÔNG đổi);
     trạng thái tt.tam_dung_app / tt.so_app_cho (client/src/utils/tramIn.js:24 có sẵn câu chữ). Bản mẫu: ban_mau_pos.html:309 (S.tamDungApp), 816–852 (nút Nhận / Nhận + In, dòng
     "Đang tạm dừng in đơn App (Trạm in)" — đang là ô tích GIẢ LẬP dòng 844); DAC_TA.md:105. -->

**Không chờ duyệt** — làm hết, giữ đúng Nghiệm thu.

## Nghiệm thu
- A1 **Bản mẫu trước:** ban_mau_pos.html — thay ô tích "giả lập" (dòng ~844) bằng nút thật trên thanh trên của màn Bán hàng (gần chỗ báo trạm in / chuông, không che giỏ, không chen tab nhóm):
  đang in → nút nhỏ viền vàng "⏸ Tạm dừng in đơn App"; đang tạm dừng → dải vàng gọn "Đang tạm dừng in đơn App · n đơn chờ" + nút xanh "In tiếp". Hai trạng thái khớp màn Trạm in
  (cùng chữ). Bấm Tạm dừng → hỏi lại một câu ("Đơn App mới sẽ KHÔNG tự in cho tới khi bấm In tiếp") — bấm In tiếp không cần hỏi. `bash ban_mau_pos/chay_thu.sh` đạt, số phép KHÔNG giảm
  (thêm phép cho hai trạng thái + hỏi lại — bài MỚI `ban_mau_pos/thu/thu_td.js`, gắn vào chay_thu.sh; cổng A6 đòi tên tệp bản mẫu đúng từng tên); DAC_TA.md thêm một dòng `[CHẮC]` (chủ quán 08.12 14:42).
- A2 **Màn thật:** Bán hàng dùng CHUNG trạng thái và hàm với Trạm in (inTramApi.tamDungApp + tóm tắt trạm in đang có; không thêm vòng hỏi máy chủ mới nếu Bán hàng đã có tóm tắt trạm —
  máy đọc và dùng đúng nguồn đang có). Bấm ở Bán hàng → Trạm in đổi theo và ngược lại (lần làm mới kế tiếp). Lỗi mạng → báo lỗi chuẩn, trạng thái không đổi giả.
- A3 Trạm in chưa bật (chưa cài trạm) → không hiện nút ở Bán hàng. Điện thoại 390 px không tràn, ô bấm ≥ 40 px.
- A4 Bài thử ĐỎ trên gốc (dựng màn Bán hàng thật bằng bundle như các bài BanHang hiện có): hai trạng thái đúng chữ; bấm Tạm dừng → hỏi lại → gọi API true; In tiếp → gọi false không hỏi;
  trạm chưa bật → không có nút; lỗi API → trạng thái giữ nguyên. Đột biến từng vế. `npm test`, build dist, `--day-du`, `/ra-soat`, `cong.js chay` ĐẠT.
- A5 Thử tay (chủ quán): Bán hàng → "⏸ Tạm dừng in đơn App" → mở Trạm in thấy đang tạm dừng → quay lại Bán hàng bấm "In tiếp".

## KHÔNG làm
- Không đổi máy chủ, quyền (ai bán hàng cũng bấm được — luật B4b), cách in, nút Nhận / Nhận + In.

## Phạm vi
- viec/TAM-DUNG-BH-1/**
- ban_mau_pos/ban_mau_pos.html
- ban_mau_pos/DAC_TA.md
- ban_mau_pos/thu/thu_td.js
- ban_mau_pos/chay_thu.sh
- client/src/pages/BanHang/**
- client/src/utils/tramIn.js
- client/dist/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js
- client/src/components/ThanhTramIn.jsx

## Ngân sách
~60 dòng code + ~150 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main.

## Chủ quán trả lời kế hoạch (10.12.2026 16:10, trang duyệt 09.12 qua chat POS bàn 50) — ĐỒNG Ý TẤT CẢ ĐỀ XUẤT
- **Câu 1 — Dùng chung kết quả với thanh trạm in:** ĐỒNG Ý đề xuất: Cho máy sửa thêm thanh trạm in để hai bên dùng chung, không hỏi hai lần.
- **Câu 2 — Trên điện thoại hiện chữ gì?:** ĐỒNG Ý đề xuất: Điện thoại: nút gọn "⏸ Tạm dừng" / "In tiếp" có chấm số đơn chờ; máy tính hiện đủ chữ. Sửa bản mẫu giao diện trước (cần bạn đồng ý).
- Phạm vi thêm `client/src/components/ThanhTramIn.jsx` (câu 1). Câu 2 đụng bản mẫu: chủ quán ĐỒNG Ý sửa bản mẫu trước (`chay_thu.sh` không giảm phép).
- Hạn gộp: cổng ĐẠT trước 18:00 11.12 (khai trương 12.12); không kịp thì dừng ở phần đã xong và báo, chat quyết gộp hay để sau.
