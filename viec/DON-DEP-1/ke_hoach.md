# DON-DEP-1 — kế hoạch (bàn 04.12.2026, nhánh `viec/DON-DEP-1`, cây gốc `1dde790`)

Việc DỌN, không đổi hành vi quầy → chạy thẳng (phiếu: "Không chờ duyệt"). Mọi khẳng định dưới đây đã đọc code trong lượt này.

## A1 — bài thử cũ tự liệt kê / đếm số bước nâng cấp
Đã `grep nang_cap cong_cu/thu_*.js` (≈70 dòng, 45 bài). Chỉ HAI bài tự đếm / liệt kê số bước (còn lại gọi đúng một tệp có tên, hoặc đọc `pos_nang_cap` theo số cụ thể — không phải việc đếm):
- `thu_KHACHAPP1.js:325-328` (R6): tự `readdirSync` + `Set(so).size === so.length` = chép lại nửa phép của `kiemSoBuoc`, lại BỎ SÓT tệp sai mẫu (`44_x.js`, `044_X.js` không khớp `/^\d{3}_/`).
- `thu_KHO1.js:158` (B1): liệt kê tệp bằng bản chép của `MAU_BUOC` để lấy tập số kỳ vọng. Đây là LẤY TẬP (cần danh sách), không kiểm trùng → chuyển phần kiểm sang `kiemSoBuoc`, giữ phần lấy tập.
- PA-A (chọn): R6 gọi `kiemSoBuoc` (giữ ca "022 có, 021 không"); B1 thêm một điều kiện `kiemSoBuoc` rỗng. ~6 dòng, 2 bài. PA-B: xuất `MAU_BUOC` từ chay.js cho cả hai — thêm bề mặt xuất, không cần.
- Ca đỏ: thư mục server chép có thêm tệp sai mẫu → R6 cũ XANH oan, R6 mới ĐỎ (§6.8/§6.9: chạy BẢN GỐC của bài trên code mới trước khi ghi).

## A2 — neo đột biến AM-THANH-1
Đã chạy `viec/AM-THANH-1/dot_bien.py` trên main: 114 đột biến · BẮT 109 · HỎNG 5 · SỐNG 0 · LẠC 0. Năm HỎNG là neo lạc (khớp 2 lần / 0 lần): `VS-don_app-mac-dinh-tat`, bốn `*-kiem-tep-*` (code `AmThanh.jsx` đã tách `kiemByte` / `kiemTepTruocKhiGui`). Sửa năm neo, chạy lại: 114/114 BẮT.

## A3 — khởi động bớt lượt gọi kho
Đo bằng `cong_cu/do_khoi_dong.js` (mới): kho tạm, khởi động 2 lần, đếm execute / batch / commit / rollback. **Trước: lần 1 = 854, lần 2 (kho đã có dữ liệu — hình dạng thật trên Render) = 261.** Lần 2 gồm: 85 CREATE, **40 ALTER ADD COLUMN** (cột đã có → lỗi nuốt), **46 INSERT pos_nang_cap + 46 ROLLBACK** (bước đã chạy, bị khoá chính từ chối), 18+ INSERT OR IGNORE cài đặt.
- PA-A (chọn): (1) `database.js` một hàm `themCotNeuThieu` đọc `PRAGMA table_info` MỘT lần mỗi bảng mỗi lần khởi động; cột đã có thì NÉM NGAY lỗi "duplicate column" (giữ nguyên try/catch + log ở 40 chỗ gọi, không gọi kho) → 40 → ~10. (2) `chay.js`: bước đã có trong `daGhi` (đã đọc một lần) cùng tên → `continue` TRƯỚC khi mở giao dịch; tên khác → hỏng như cũ → bỏ 92 chuyến. Thứ tự bước, mọi nhánh kiểm (trùng số, tên khác, hoãn, hai máy cùng lúc) giữ nguyên.
- PA-B: viết lại 40 khối ALTER thành danh sách cột (−150 dòng) — đổi nhiều dòng quầy đang chạy, không chọn. PA-C: gộp 18 INSERT cài đặt thành batch — chỉ làm nếu (1)+(2) chưa tới mục tiêu ~40 lượt.
- Mục tiêu phiếu "bớt ~40": (1) + (2) dự kiến bớt > 120.

## A4 — thu_gia_lap.js đỏ thất thường
Nguyên nhân (đã đọc `thu_gia_lap.js:200-204, 399`): phép "data/ không đổi" chụp mtime MỌI tệp trong `data/` dùng chung trước và sau cả bài (~40–90 s). Nhiều bài khác (`thu_KHUI1.js:9`, DANGNHAP2, KETNOI1, NDAPI1, P17… dựng máy chủ thật với REPL_ID) GHI `data/pos_thu.db` → chạy cùng lúc là đỏ oan. Thời gian: đo chạy riêng 3 lần (ghi ở trang_thai.md), KHÔNG nới hạn 120 s.
- PA-A (chọn): kiểm RIÊNG — chạy giả lập trên bản chép server/ trong thư mục tạm của bài (`../data` của bản chép là thư mục riêng, không tiến trình nào khác ghi) rồi so đúng thư mục đó; bỏ phép chụp `data/` dùng chung. Thêm chế độ `--chi-kiem-data` (vài giây, như `--chi-du-lieu-tay`) để bài thử mới chạy được.
- PA-B: khoá tệp giữa các bài — đụng ~40 bài, không chọn.
- Giới hạn nói thẳng: mất khả năng bắt "giả lập ghi vào `data/` THẬT" — nhưng giả lập chạy với môi trường đã lọc (không REPL_ID / TURSO) nên `ketNoiKho` không chọn `data/` được; sẽ ghi ở CHƯA KIỂM.

## Ca thử ↔ Nghiệm thu (bài mới `cong_cu/thu_DONDEP1.js`)
| Nghiệm thu | Ca |
|---|---|
| A1 | bản chép có tệp sai mẫu → R6 đỏ; R6 gọi `kiemSoBuoc` |
| A2 | đối chứng: 114/114 BẮT (chạy `dot_bien.py`, không nằm trong bài mới) |
| A3 | lần 2: 0 ALTER ADD COLUMN gửi xuống kho · 0 INSERT pos_nang_cap · 0 ROLLBACK · tổng ≤ trần; K5: cột bị xoá ở hai bảng khác nhau → khởi động lại ĐỦ cột; bước chưa ghi vẫn chạy; bước ghi tên khác vẫn hỏng |
| A4 | `--chi-kiem-data`: tiến trình khác ghi `data/` giữa chừng → bài vẫn XANH; giả lập ghi vào kho riêng → ĐỎ |
| A5 | `npm test`, `--day-du`, `cong.js chay` |

Đột biến (`dot_bien.py`): VS- hàm đọc một lần cho mọi bảng · VS- bỏ cột vừa thêm khỏi bộ nhớ · BV- luôn coi cột đã có · BV- bỏ kiểm tên khác ở bước đã ghi · VS- `continue` cả khi tên khác.
