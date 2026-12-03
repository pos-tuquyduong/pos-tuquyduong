# BAO-MAT-POS-2 — Hai lỗ BAO-MAT-POS-1 phát hiện: (1) máy chủ tự tạo lại admin / admin123 quyền chủ quán; (2) gửi object vào câu SQL làm SẬP máy chủ

<!-- Phiếu do chat POS soạn 03.12.2026 07:40 (bàn 45, main d5717a18). Máy: Claude Code · OPUS. Bảo mật → "Chờ duyệt kế hoạch". Chủ quán 03.12 07:22: "tiếp tục
     kết hợp triển khai các hạng mục còn đang chờ". NGUỒN: báo cáo BAO-MAT-POS-1 (viec/BAO-MAT-POS-1/trang_thai.md — Phát hiện GẤP + "gửi object vào câu SQL làm
     sập cả máy chủ — SIGABRT (A3.12)").
     CHAT ĐÃ ĐỌC (main d5717a18): server/database.js:1033–1046 seedDefaultData — `SELECT COUNT(*) FROM pos_users WHERE username = 'admin'` = 0 → INSERT admin /
     bcrypt('admin123') / role owner / is_active 1 — chạy MỖI lần khởi động (Render ngủ dậy) → xoá / đổi tên admin là mở cửa chủ quán cho ai biết admin123.
     server/database.js:1481–1488 sanitizeArgs — chỉ đổi undefined → null, boolean → 0/1; object / mảng đi thẳng xuống libsql (SIGABRT ở BAO-MAT-POS-1 A3.12).
     sanitizeArgs dùng ở database.js:1596, 1648, 1702 (query / run / giao dịch). -->

**Chờ duyệt kế hoạch:** viết `viec/BAO-MAT-POS-2/ke_hoach.md`, commit, push, rồi DỪNG ở bước 3 của `/lam-viec`.

## Nghiệm thu
- A1 **Không bao giờ tự tạo lại chủ quán trên kho đã có người dùng.** Chỉ gieo tài khoản đầu tiên khi `pos_users` RỖNG hoàn toàn (máy mới tinh). Kế hoạch đề xuất mật
  khẩu tài khoản đầu (vd ngẫu nhiên in ra log một lần, hoặc giữ admin123 + bắt đổi lần đầu) — chọn cách đơn giản, nêu lý do. Quầy thật (đã có người dùng, có thể
  đã đổi / xoá admin) khởi động lại → KHÔNG thêm dòng nào.
- A2 **Đối số SQL lạ không được làm sập máy chủ.** MỘT chỗ chặn ở sanitizeArgs (hoặc ngay cạnh): object thường / mảng / hàm / symbol / bigint ngoài tầm → ném lỗi
  có `code` (vd THAM_SO_SQL_SAI) TRƯỚC khi tới libsql → route bắt như lỗi thường (500 / lời chung, không lộ nội bộ). Giữ nguyên kiểu đang dùng hợp lệ: chuỗi, số,
  null, Buffer / Uint8Array / ArrayBuffer (ảnh, nếu có). K5: grep MỌI chỗ gọi query / queryOne / run / tx.* xem có truyền Date, Buffer, số lớn… — liệt kê trong kế
  hoạch, mỗi loại hợp lệ một ca "phải KHÔNG bị chặn".
- A3 Bài thử `cong_cu/thu_BAOMATPOS2.js` ĐỎ trên gốc: kho thử có chủ quán khác, xoá admin → khởi động lại (gọi seed) → không có admin mới · kho rỗng → đúng một tài
  khoản đầu · gửi `{}` / `[]` / `{a:1}` vào vài route thật trước đây làm sập (lấy từ A3.12 BAO-MAT-POS-1 + một route /api/kh công khai) → máy chủ SỐNG, trả lỗi chung,
  request sau vẫn 200 · chuỗi / số / null / ảnh vẫn ghi được.
- A4 Đột biến VS- + BV-: bỏ điều kiện "bảng rỗng" · so username thay vì đếm cả bảng · bỏ chặn object · chặn cả Buffer (K5).
- A5 `npm test`, `--day-du`, `/ra-soat`, `/soat-bao-mat`, `node tu_chay/cong.js chay` ĐẠT. Không giao diện → không thử tay; CHƯA KIỂM ghi rõ: Turso thật.

## Phạm vi
- viec/BAO-MAT-POS-2/**
- server/database.js
- server/index.js
- cong_cu/thu_BAOMATPOS2.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~30 dòng code + ~250 dòng thử. **Phương án đơn giản nhất:** đổi điều kiện gieo + một phép kiểm kiểu trong sanitizeArgs; không bảng mới, không đổi route.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG xoá / đổi tài khoản nào đang có; KHÔNG đổi biến môi trường Render; KHÔNG sửa route (lỗi lộ chữ nội bộ ở /login và PUT /permissions/:role là việc khác).
- KHÔNG gộp, KHÔNG đụng main.

## Chủ quán duyệt kế hoạch — 03.12.2026 08:10 (chat bàn 45 chép)
- Duyệt `ke_hoach.md` @16975c5f đúng như viết: A1 phương án A (chỉ gieo khi `pos_users` RỖNG cả bảng; máy mới tinh vẫn admin / admin123, log "đổi mật khẩu
  ngay"); A2 phương án A (một chỗ chặn trong sanitizeArgs, `THAM_SO_SQL_SAI` 400; cho qua chuỗi · số · bigint · Date · Buffer / TypedArray / ArrayBuffer).
- THÊM vào Phạm vi `server/index.js` (chủ quán đồng ý đề xuất Phát hiện): bỏ dòng in "admin / admin123" lúc khởi động (index.js:241) — lời gợi ý mật khẩu chỉ
  còn ở log của chính lần gieo trên kho rỗng. Một ca thử: khởi động kho đã có người dùng → log KHÔNG chứa "admin123". Một đột biến đưa dòng cũ trở lại → BẮT.
