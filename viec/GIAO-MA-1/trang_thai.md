# GIAO-MA-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (04.12.2026)
- Nhánh: `viec/GIAO-MA-1`. Cây sạch lúc đầu. `git fetch origin viec/GIAO-MA-1` xong; HEAD và FETCH_HEAD cùng `9efbd48` → không cần kéo.
- Hai SHA: `9efbd48` · `9efbd48`
- `git log --oneline -3`:
  - `9efbd48 PHIEU: GIAO-MA-1 — kho ma giam phi Ahamove, tu gan khi tien mon >= nguong, cho khach / quan giu (Opus, cho duyet ke hoach, sau GIAO-MA-TAI-1) — chu quan duyet mau 03.12 14:40 — chat ban 45`
  - `883f237 Merge pull request #140 from pos-tuquyduong/viec/BAO-MAT-POS-2`
  - `e92ff18 Merge pull request #139 from pos-tuquyduong/viec/KHO-SUA-LOAT-2`
- Thấy commit `PHIEU: GIAO-MA-1` (đầu tiên, `9efbd48`).
- Phiên chạy model cấu hình `claude-sonnet-5-5` (phiếu soạn cho Opus): ghi để chat soát biết nếu kết quả khác tay.

## Tiến độ
- Bước 2 (đọc) xong · Bước 3 (kế hoạch) `ke_hoach.md` viết xong → **DỪNG ở bước 3** (phiếu: "Chờ duyệt kế hoạch"). Chưa sửa code, chưa viết bài thử.
- Kế hoạch có câu hỏi MỚI (dưới) → theo mục "Cách duyệt kế hoạch" của phiếu, chat POS KHÔNG duyệt thay mà hỏi chủ quán.

## Câu hỏi
1. **Tài liệu Ahamove về mã khuyến mãi chưa đọc được (phiếu B2 → "không đọc được → `## Câu hỏi`").** Máy mây không mở được `developers.ahamove.com`
   (DNS `ENOTFOUND` — host ngoài danh sách mạng của phiên). Chỉ có bản tóm tắt tìm kiếm: `promo_code` (chuỗi, tùy chọn, cấp cao nhất) ở cả
   `POST /v3/orders/estimates` lẫn `POST /v3/orders`. **Chưa biết:** (a) `total_price` ở phản hồi estimates / tạo chuyến đã trừ mã chưa, `total_fee` có phải phí
   trước mã; (b) mã sai / hết hạn → Ahamove báo 4xx hay lặng lẽ bỏ qua; (c) estimates có áp mã không. Kế hoạch (phương án A) cần (a) + (c) đúng; (b) quyết cách phát hiện
   "mã hỏng". **Đề xuất:** chat thử Ahamove (khuôn `claude/LUAT_THU_AHAMOVE.md`, bản thử, không sửa code) chạy MỘT lần estimates không mã / có mã thật trên khoá thử rồi dán
   hai thân trả lời (đã che SĐT / địa chỉ) vào đây; hoặc mở host `developers.ahamove.com` cho phiên máy để máy đọc trang. Nếu estimates BỎ QUA mã → dùng phương án B của kế hoạch 3.1
   (chủ quán nhập "giảm X đồng" cho từng lô mã) — cần chủ quán xác nhận vì số khách thấy khi đó là số chủ quán khai, không phải số Ahamove báo.
2. **Phiếu dặn chạy SAU `GIAO-MA-TAI-1` (cùng `giaoHang.js` / `ahamove.js`) và "ghép main mới nhất trước khi làm" — nhưng máy không thấy việc đó:** `viec/` không có thư mục
   `GIAO-MA-TAI-1`, `grep GIAO-MA-TAI` toàn kho chỉ khớp phiếu này, `TIEN_DO_POS.json` không có, nhánh `origin` chỉ có `viec/GIAO-MA-1`; gốc là main `883f237`. Luật máy không
   được `git merge`. **Đề xuất:** nếu `GIAO-MA-TAI-1` còn đang làm → chủ quán / chat gộp xong rồi mới mở lại phiếu này từ main mới (số dòng trong kế hoạch sẽ trôi — đã ghi bằng tên hàm
   ngoài các chỗ trích dòng); nếu việc đó bị bỏ / đổi tên → báo máy để làm tiếp từ `883f237`.
3. **Xin thêm vào Phạm vi 4 file** (agent soát độc lập chỉ ra, đã đối chiếu `phieu.md:37-54`): `server/routes/orders.js` (tiền món chỉ tính được sau `tinhUuDai`,
   `orders.js:833-855`; mã phải giành trước khi tính `total`), `server/utils/donApp.js` (báo giá `:278`, `cach_nhan` `:437`), `server/utils/giuCho.js` (phiên giữ / chốt mã),
   `server/utils/donThu.js` (dọn dữ liệu thử phân loại MỌI bảng, `donThu.js:36,52-57` — bảng mới của bước 051 phải có chỗ ở đó). Phiếu không liệt kê bốn file này; thiếu `orders.js`,
   `donApp.js`, `giuCho.js` thì không làm được nghiệm thu B1 / B3 / C1. (Bước 051 đã chia sẵn; chỉ xin thêm file, không đổi bước.) Cũng cần xác nhận: màn thẻ "Giao hàng" (nơi hiện dải "sắp hết") nằm trong `client/src/pages/**`? (`QuanLy/menu.js:30` trỏ `/giao-hang`.)

## Soát kế hoạch (agent phụ chỉ đọc)
1. Ra ngoài Phạm vi: CÓ — thiếu `orders.js`, `donApp.js`, `giuCho.js`, `donThu.js` → câu hỏi 3. `routes/hoaDon.js` ngoài Phạm vi: đi qua `giaoTrenHoaDon` (trong Phạm vi).
2. Cách ngắn hơn: không đáng kể; hai chỗ rút được (bỏ bảng lượt dùng; một lời gọi estimates nếu `total_fee` / `total_price` phân biệt) ghi ở `ke_hoach.md` mục 9, chờ chat chọn.
3. Ca thiếu (A2, A3, B1–B4, C1, D3 / D4): đã bổ sung ở `ke_hoach.md` mục 9.
4. Đường song song sót: nhả mã phải kiểm `ma_ahamove IS NULL` + trước `DELETE`; `danhSach` hiện `chenh` thô; `cach_nhan` ở `donApp.js:437`; chốt muộn phiên hết hạn; ba đường `taoChuyenMoi`. Đã đưa vào kế hoạch.
5. **Lỗi thiết kế bắt được (đã sửa ở `ke_hoach.md` 3.3):** "giành mã thua → chạy không mã trong giao dịch" không làm được vì `total` + kiểm tiền tính trước `beginTransaction`
   (`orders.js:883-1033`) → đổi thành rollback + 409 `MA_AHA_DA_HET`.
6. **Lỗi hiển thị (đã sửa ở 3.6):** dòng "Phí giao Ahamove" ở quầy / bill đang là `shipping_fee + giam_ship` → phải là phí gốc, nếu không khách bị trừ hai lần; `phi_giao` của App giữ
   nghĩa "phí gốc" (hợp đồng :91), mã Ahamove vào `giam[]` loại mới + `giam_aha`.
Số dòng trích trong kế hoạch: agent kiểm khớp (chỉ `orders.js:835-856` thực là 833-855).

## Phát hiện
- Các bài `cong_cu/thu_GIAO1.js` (:149) … đặt `AHAMOVE_BASE_URL` trỏ về một máy Ahamove giả dựng trong bài. CHƯA đọc kỹ máy giả nằm ở đâu (riêng từng bài hay dùng chung) — lúc làm thật phải đọc rồi mới quyết thêm `promo_code` vào đâu (K1).

## Bộ kiểm
- Stop hook báo đỏ 3 bài (thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1) với `fatal: bad revision cbbb809..HEAD`: kho máy mây là bản NÔNG (`git rev-parse --is-shallow-repository` = true), thiếu commit gốc. Nhánh này CHỈ thêm file dưới viec/GIAO-MA-1/, không đụng code. Đã chạy `git fetch -q --unshallow origin viec/GIAO-MA-1` (chỉ tải lịch sử, không đổi file — bước 1.3 cho phép), kho hết nông; chạy lại `npm test` — kết quả ghi ngay bên dưới.
- `npm test` sau khi kho hết nông: PASS 160 · FAIL 0 · CẢNH BÁO 1 (thoát 0) — ba bài đỏ ban đầu là do kho nông, không phải do nhánh này. CHƯA chạy `--day-du` (chưa sửa code / client).
