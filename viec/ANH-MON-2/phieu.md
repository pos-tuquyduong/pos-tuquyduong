# ANH-MON-2 — Ảnh món 1000 × 1000 (≤ 200 KB) + `co_pin` ở `GET /api/kh/toi` (thư App 30.11, cần trước khai trương)

<!-- Phiếu do chat POS soạn 30.11.2026 (bàn 43, main 7aabcfbb). Máy: Claude Code · SONNET. Việc thường → chạy thẳng tới hết (không chờ duyệt).
     Chủ quán chốt 29.11 13:22 (thư App `YEU_CAU_APPKH_GUI_POS_29112026.md` mục 4): MỘT ảnh / món, lưu MỘT lần ở POS, quầy + App dùng chung; POS đồng ý
     nâng cỡ (thư `TRA_LOI_POS_29112026.md` mục 2). Lý do: trang món App (khung ~708 × 440 điểm ảnh) phóng ảnh 400 lên ~1,8 lần → mềm.
     LÀM SAU TOPPING-2 (cùng sửa HOP_DONG_API_KH.md — chat đổi số PHIEN_BAN lúc gộp).

     CHAT ĐÃ ĐỌC (main 7aabcfbb): client/src/pages/Kho/anh.js:8 `CO_ANH = 400`, :9 `CHAT_LUONG_ANH = 0.7`, :13 `ANH_MON`, :19–35 `thuNhoAnh`
       (vuông: cắt giữa rồi vẽ `canh × canh` — ảnh gốc nhỏ hơn cũng bị PHÓNG lên; WebP, máy không ra WebP thì JPEG cùng chất lượng — Safari iPhone cũ ra JPEG).
       server/utils/anhMon.js:7 `GIOI_HAN_ANH = 120 * 1024` → products.js:438 `express.raw({ limit: GIOI_HAN_ANH })` → 413 ANH_QUA_LON (một chỗ chặn).
       cong_cu/thu_ANHMON1.js:48 `GIOI_HAN = 120 * KB` (cố ý số cứng), mục [C] ranh giới C1 / C2.
       HOP_DONG_API_KH.md "Ghi chú v21": "quầy thu về 400 × 400 … ≤ 120 KB". routes/backup.js:167 pos_anh_mon KHÔNG xuất Excel (sao lưu .db vẫn có). -->

## Mục tiêu
Ảnh món lưu ở 1000 × 1000 (vuông như nay), đủ nét cho trang món App; vẫn một tệp / món, cùng trường `anh`, cùng đường dẫn. Ảnh 400 cũ vẫn dùng được.

## Nghiệm thu
### A. Quầy thu nhỏ
- A1 `CO_ANH = 1000`. Ảnh gốc có cạnh ngắn < 1000 → KHÔNG phóng to: giữ cạnh ngắn gốc (vẫn cắt vuông giữa). Ảnh hoá đơn (ANH_HOA_DON) KHÔNG đổi.
- A2 Giữ trần dung lượng: thử WebP (rồi JPEG nếu máy không ra WebP) ở chất lượng 0,7; nếu bản ra > trần máy chủ → tự hạ chất lượng (0,6 → 0,5 → 0,4) rồi mới
  báo lỗi như hôm nay. Trần lấy MỘT chỗ (không chép số 200 KB vào màn nếu màn đã có cách đọc; không có thì hằng số có tên đặt cạnh CO_ANH kèm chú thích
  "cùng số máy chủ GIOI_HAN_ANH", như SO_ANH_HOA_DON).
### B. Máy chủ
- B1 `GIOI_HAN_ANH = 200 * 1024`. Không đổi gì khác (kiểu thật theo byte đầu, đường dẫn có phiên bản, cache).
### C. Hợp đồng App (chat đổi số PHIEN_BAN lúc gộp — dùng số KẾ TIẾP lúc làm)
- C1 `HOP_DONG_API_KH.md`: sửa câu "400 × 400 … ≤ 120 KB" ở Ghi chú v21 thành cỡ mới (ghi rõ ảnh tải trước đó vẫn là 400, vẫn hợp lệ); tăng PHIEN_BAN;
  thêm "Ghi chú v<N>" + dòng nhật ký: không trường mới, không cửa mới, không mã lỗi mới — chỉ cỡ ảnh. Viết `viec/ANH-MON-2/BAO_APPKH.md` (3–5 dòng).
### D. Kiểm
- D1 `thu_ANHMON1.js` [C]: ranh giới thành 200 KB (C1 đúng 200 KB → 200; C2 200 KB + 1 → 413) — bài SỬA thường (chủ quán đã duyệt đổi; LUAT §6.8):
  ĐỎ trên gốc, ghi SỐ CA. Thêm ca (bài mới `cong_cu/thu_ANHMON2.js` hoặc mục mới trong thu_ANHMON1 — chọn một) cho A1 / A2: hằng số 1000; hàm tính cỡ
  đích (tách hàm thuần, vd `coDich(rong, cao, canh)`) với ảnh 3000 × 2000 → 1000, 640 × 480 → 480 (không phóng); vòng hạ chất lượng dừng ở bản đầu tiên
  ≤ trần và báo lỗi khi cả 4 mức đều vượt (giả lập `toBlob` trả kích thước định sẵn). Đột biến + đối chứng: CO_ANH về 400; bỏ "không phóng"; bỏ vòng hạ
  chất lượng; trần máy chủ về 120 KB.
- D2 `cd client && npm run build`; `npm test`; `--day-du`; `node tu_chay/cong.js chay` ĐẠT.
- D3 Thử tay (báo cáo): (1) Kho › món › tải một ảnh chụp điện thoại → lưu được, ảnh hiện ở Bán hàng; (2) mở `/api/pos/products/anh/...` của món đó trên
  máy tính → ảnh 1000 × 1000; (3) iPhone (Safari) tải ảnh → vẫn lưu được (JPEG ≤ 200 KB nhờ hạ chất lượng).

### E. `co_pin` ở `GET /api/kh/toi` (thư App `YEU_CAU_APPKH_GUI_POS_30112026.md` mục 3 — chủ quán chốt PIN bắt buộc đặt sau lần nạp đầu)
- E1 `GET /toi` thêm `khach.co_pin` (true / false) cạnh `co_mat_khau` (routes/kh/index.js ~dòng 235), dùng hàm có sẵn `laBam` (utils/pinKhach.js — `boMat`
  đã tính `co_pin` cùng cách) trên PIN của CHÍNH khách token. KHÔNG trả `pin_code` / băm; không đổi trường cũ. Nếu `req.khach` không mang cột PIN thì đọc
  thêm đúng một cột theo `req.khach.id` (không theo tham số).
- E2 Hợp đồng: cùng PHIEN_BAN với mục C (MỘT lần tăng cho cả việc) — "Ghi chú v<N>": `co_pin` mới ở `/toi`; App cũ bỏ qua được. BAO_APPKH.md nêu cả hai.
- E3 Thử: khách chưa PIN → `co_pin: false`; đặt PIN qua `PUT /pin` → `true`; quầy xoá PIN → `false`; câu trả không chứa `pin_code` / chuỗi băm;
  `thu_HOPDONG_KH.js` khớp (sửa danh sách trường `/toi` nếu bài khoá danh sách trắng — LUAT §6.7, so BẰNG). Đột biến: luôn `true`; đọc PIN theo khách khác.

## Phạm vi
- viec/ANH-MON-2/**
- client/src/pages/Kho/anh.js
- client/src/pages/Kho/**
- client/dist/**
- server/utils/anhMon.js
- HOP_DONG_API_KH.md
- server/routes/kh/index.js
- cong_cu/thu_HOPDONG_KH.js
- cong_cu/thu_KH1.js
- cong_cu/thu_KHOGON2.js
- server/routes/products.js
- cong_cu/thu_ANHMON1.js
- cong_cu/thu_ANHMON2.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~50 dòng code + ~110 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- Trong client/src/pages/Kho/** chỉ sửa chỗ gọi thuNhoAnh / báo lỗi cỡ ảnh; kiem_tra_truoc_khi_giao.js chỉ THÊM dòng chạy bài mới.
- KHÔNG đổi đường dẫn ảnh, tên trường `anh`, cách đặt phiên bản, cache, kiểu ảnh nhận; KHÔNG đụng ảnh hoá đơn phiếu nhận (GIOI_HAN_ANH_PHIEU, ANH_HOA_DON).
- Chat bàn 43 (30.11 17:30) trả lời ## Câu hỏi của máy: thêm cong_cu/thu_KH1.js (E1: đúng 11 trường /toi, thêm co_pin — vẫn so BẰNG) và cong_cu/thu_KHOGON2.js
  (B2b: CO_ANH = 1000) vào Phạm vi — bài SỬA thường, ghi SỐ CA; server/routes/products.js CHỈ sửa lời báo ảnh quá lớn (~dòng 441) cho đúng 200 KB, lấy số từ
  GIOI_HAN_ANH (không viết số cứng). Chat đã ghép main 10fa29c5 (TOPPING-2 = v24) → việc này là **v25** (đã đổi HOP_DONG, thu_HOPDONG_KH, BAO_APPKH).
- KHÔNG sửa server/routes/** ngoài routes/kh/index.js (chỉ mục E) và products.js (chỉ lời báo ảnh), server/kho/**, routes/backup.js, server/utils/pinKhach.js. KHÔNG tự tải lại / đổi cỡ ảnh đã lưu.
