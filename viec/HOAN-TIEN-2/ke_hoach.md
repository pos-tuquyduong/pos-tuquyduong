# HOAN-TIEN-2 (+ DIEMHOAN-1, MA-GIAM-2) — kế hoạch · CHỜ CHỦ QUÁN DUYỆT (việc tiền + điểm)

Máy đọc trên HEAD `6866111` (= main `f0a7bce` + phiếu). Mọi số dòng dưới đây đọc trong lượt này. Code chỉ viết SAU khi KENH-1a gộp
(chỗ đè ghi ở mục 9).

## Nói ngắn cho chủ quán
- Ở **chi tiết đơn** (Lịch sử đơn) có nút **"Hoàn tiền"**: nhân viên ghi số tiền (hoàn một phần hoặc hết), chọn **Tiền mặt** hay **Chuyển khoản**
  (CK thì ghi số tài khoản khách), ghi lý do và **chọn người duyệt**. Yêu cầu vào **Việc › Cần duyệt** — chỉ người được chọn và chủ quán thấy.
- Người duyệt bấm Duyệt + PIN → máy ghi sổ hoàn, **trừ két hôm nay** (tiền mặt), thu lại điểm theo tỉ lệ (không bao giờ âm), hoàn hết thì đơn
  thành "Đã hoàn tiền" và trả lại một lượt mã giảm đúng mã. Tiền mặt thì in **phiếu chi** cho khách ký. Đối soát ngày có dòng "Hoàn tiền mặt / CK".
- Mã giảm: từ nay huỷ / hoàn trả lượt theo **đúng mã đã dùng** (kể cả khi mã bị đổi tên sau đó).
- Có **13 câu cần bạn xác nhận** ở cuối file — mỗi câu mình ghi sẵn đề xuất, bạn chỉ cần trả lời "ok hết" hoặc chọn khác ở câu nào.

## 1. Code đã đọc (nguồn cho mọi khẳng định)
| Chỗ | Điều thấy |
|---|---|
| `server/routes/refunds.js:113–149` POST `/refunds` | chỉ đơn trả bằng ví (`balance_amount > 0`), hoàn NGUYÊN phần ví; chặn đơn nạp, đơn gói / thẻ (`DON_CO_GOI`), đơn giao đang chạy |
| `refunds.js:152–199` duyệt | quyền `approve_refund`, cổng `UPDATE pos_orders SET status='refunded' … AND status='completed'` + `changes` (:170); `soTienHoan` → `ghiVi` 'refund' → `traLuotMa` → `truDiemHoan` |
| `grep -rn "refunds" client/src` | màn quầy KHÔNG có chỗ TẠO yêu cầu hoàn (api.js:658–666 chỉ list / pending / approve / reject) — đường cũ coi như không ai dùng |
| `server/routes/orders.js:1841–1848` `chiaHoan` · `:1850–1863` `hoanVi` | huỷ hoàn TOÀN BỘ đã trả (`soTienHoan`); khách lẻ → MỘT dòng `pos_hoan_tien_mat` (UNIQUE order_id) |
| `orders.js:1896–2028` `huyDonTrongGiaoDich` | cổng `UPDATE … WHERE status='completed'` (:1939–1952); `hoanVi` → `traLuotMa` → `truDiemDon` (cho phép điểm âm, :2100–2109); từ chối yêu cầu hoàn cũ đang chờ (:2023–2027) + `dongYeuCauHuy` (:2028) |
| `orders.js:2116–2222` xoá đơn | `hoanVi` + `traLuotMa` + `truDiemDon` chỉ khi `completed`; KHÔNG xoá `pos_hoan_tien_mat` (sổ tiền ra két ở lại) |
| `orders.js:1297–1338` tạo đơn | `used_count + 1` theo `discountCodeId` (id) — nhưng đơn KHÔNG lưu id mã, chỉ lưu chữ `discount_code` |
| `server/utils/tienDaTra.js:44–58` `soTienHoan` | số hoàn = viDaTra (hoặc tổng − nợ − gói đã dùng) − đã đền; ví mẹ nhận trước |
| `tienDaTra.js:69–78` `traLuotMa` | trả lượt theo **CHỮ mã + loại + trị giá** (`UPPER(code) = UPPER(?) AND discount_type = ? AND discount_value = ?`); voucher theo grant `used_order_id` |
| `server/routes/discount-codes.js:261–330` PUT | mã tay ĐỔI ĐƯỢC chữ, loại, trị giá → `traLuotMa` trả nhầm mã / không trả (lỗi MA-GIAM-2) |
| `server/utils/diemThat.js:66–70` `diemTruKhiHoan` · `:83–116` `tienHoanTinhDiem` · `:128–150` `truDiemHoan` | trừ điểm theo tỉ lệ phần tiền vào TÀI KHOẢN (sổ ví 'refund' + 'compensation'); cộng dồn; "số dư điểm được âm" |
| `server/utils/diemKhach.js:10–14` | số dư điểm = Σ points còn hạn theo SĐT |
| `server/viec/tinh.js:7–19` `LOAI` · `:71` `duocDuyet` · `:75` `cachLam` | thêm loại = thêm một dòng; quản lý duyệt khi loại cài "Quản lý hoặc chủ quán" |
| `server/viec/duLieu.js:185–200` `kiemDuyet` · `:210–216` `chot` · `:220–238` `duyet` · `:322–340` `hop` · `:347–378` `tomTat` · `:285` `dongYeuCauHuy` | hộp Cần duyệt cho MỌI quản lý thấy mọi yêu cầu chờ — chưa có "người được chọn"; `chot` chặn đua bằng `trang_thai='cho' AND het_han > ? AND nguoi_xin <> ?` + `changes` |
| `server/utils/xacNhanDuyet.js:9–12` | chủ quán → PIN chủ quán; quản lý → gõ lại mật khẩu đăng nhập (CAN-DUYET-2, chủ quán chốt 10.12) |
| `server/nang_cap/067_viec_duyet.js` | `ux_yeu_cau_cho (loai, doi_tuong_id) WHERE trang_thai='cho'` — một đối tượng một yêu cầu chờ |
| `server/utils/doiSoat.js:133–157` `tienTheoSo` (trả ra :147) · `:159–205` `tongHop.huy_don` | két "trả ra" = đơn huỷ cũ + `pos_hoan_tien_mat` theo `cach`; DOI-SOAT-1 H2 khoá SỐ CÂU SQL → thêm vào câu sẵn có, không thêm câu |
| `server/utils/donThu.js:41, :92` | két theo ngày từng đơn trừ `pos_hoan_tien_mat` (đường song song của đối soát) |
| `server/routes/damages.js:212–226` | trần đền = đã trả các dòng cùng mã − đã đền; KHÔNG biết khoản hoàn ngoài ví |
| `cong_cu/gia_lap/bat_bien.js:426–433` I19 | "khách nhận lại ≤ đã trả" chỉ đọc sổ ví — Đối soát production chạy file này (`doiSoat.js:21`) |
| `server/routes/backup.js:155, 245` · `server/utils/xoaTaiKhoan.js:51, 68–71, 88, 251` | sổ tiền mới phải: xuất được, KHÔNG khôi phục đè; xoá tài khoản chặn khi còn yêu cầu hoàn chờ, ẩn chữ tự do |
| `server/utils/nhatKyDon.js:17–27` | `ghiNhatKy(orderId, loai, noiDung, nguoi, chiTiet, tx)` — truyền tx thì ghi trong giao dịch và ném lỗi |
| `client/src/pages/Viec/HopDuyet.jsx` (166 dòng) · `client/src/pages/Orders.jsx` (958) · `components/HopHuyDon.jsx` (220) | thẻ Cần duyệt theo loại; chi tiết đơn có nút Huỷ / Xử lý sự cố |

## 2. Luồng sau khi vá
```
Chi tiết đơn (Lịch sử đơn) → nút "Hoàn tiền" (đơn completed, đã thu đủ, không nạp / gói / thẻ / gift, không chuyến Ahamove đang chạy)
  hộp: Còn hoàn được X (máy chủ tính) · Số tiền [≤ X] · Cách: Tiền mặt | Chuyển khoản (+ Số tài khoản, Ngân hàng, Tên chủ TK)
       · Lý do (bắt buộc) · Người duyệt [chọn: quản lý được duyệt + chủ quán]
  → POST /viec/yeu-cau { loai:'hoan_tien', order_id, so_tien, cach, tai_khoan?, ly_do, nguoi_duyet, ma_gui }
     máy chủ kiểm LẠI trần + trạng thái, ghi pos_yeu_cau (cho, nguoi_duyet = người chọn) — đơn đã có yêu cầu chờ → 409 DANG_CHO_DUYET
Cần duyệt: thẻ "Hoàn <cách> <số> · đơn <mã> · <khách> · lý do · xin: <người>" — CHỈ người được chọn + chủ quán thấy / nghe chuông
  Duyệt + PIN (chủ quán) / mật khẩu (quản lý) → MỘT giao dịch:
     chốt yêu cầu (câu có điều kiện) → kiểm lại đơn + trần LÚC DUYỆT → INSERT pos_hoan_tien → trừ điểm (không âm) →
     nếu còn hoàn được = 0: đơn → 'refunded' (câu có điều kiện) + traLuotMa + đóng chuyến giao → nhật ký đơn
     đơn đã đổi (huỷ / hoàn khác / vượt trần) → rollback, yêu cầu "hết hiệu lực"
  Từ chối (lý do) như mọi loại.
Người xin thấy kết quả trên máy mình (khuôn ket_qua của huỷ); tiền mặt → nút "In phiếu chi" (khách ký); in lại có "IN LẠI · LẦN n".
CK → nút "Gắn ảnh biên lai" ở khoản hoàn (không bắt buộc, gắn một lần).
Huỷ đơn sau khi đã hoàn một phần → chỉ hoàn PHẦN CÒN LẠI (đường huỷ cũ, số tính lại trong soTienHoan).
```

## 3. Các phần — phương án A / B

### Phần 1 · Sổ hoàn + nâng cấp dữ liệu (bước `089_hoan_tien.js` — chat có thể đánh lại số lúc gộp)
- **A (chọn, gọn sau soát):** một bảng mới chỉ-thêm `pos_hoan_tien` (id, order_id, yeu_cau_id UNIQUE, khach_sdt, so_tien INTEGER, cach
  'tien_mat'|'chuyen_khoan', tai_khoan TEXT (số TK · ngân hàng · tên), luc, diem_tru, lan_in DEFAULT 0, anh, anh_nguoi, anh_luc) — lý do / người xin /
  người duyệt đọc qua `yeu_cau_id` (đã nằm ở `pos_yeu_cau`, không chép). KHÔNG khoá ngoại tới `pos_orders` (khuôn `pos_hoan_tien_mat`: xoá đơn thì sổ tiền
  ra két vẫn còn). Ảnh biên lai = cột `anh`, gắn bằng `UPDATE … WHERE anh IS NULL` + `changes` (không bảng riêng).
  `pos_yeu_cau` thêm cột `nguoi_duyet TEXT` (NULL = như cũ). `pos_orders` thêm `discount_code_id INTEGER` (MA-GIAM-2). ~35 dòng, 1 file.
  Rủi ro thấp: chỉ THÊM, `themCot` tự sao lưu bảng.
- B: dùng lại `pos_hoan_tien_mat` — không được: `order_id UNIQUE` (một đơn một khoản) chặn hoàn nhiều lần; đổi ràng buộc = sửa bảng cũ. Không chọn.
- B': dồn khoản hoàn ngoài vào sổ ví (`pos_balance_transactions` cách mới) — sai bản chất (tiền không qua ví), phải sửa I11 / I18 / số dư ví. Không chọn.

### Phần 2 · Trần hoàn + chia — MỘT hàm (`server/utils/tienDaTra.js`)
- **A (chọn, sửa sau soát):** `hoanNgoaiDaGhi(tx, orderId)` (Σ `pos_hoan_tien`) + `tranHoanNgoai(tx, order)` = min( tiền mặt + CK đơn đã thu − đã hoàn
  ngoài ; me + con của `soTienHoan(tx, order, ví + ví mẹ + tiền mặt + CK)` ) — CHÍNH phép tính của huỷ (`chiaHoan`, orders.js:1844), nên tự trừ tiền đền
  theo `pos_damage_logs` (tienDaTra.js:56) — đúng cả với khách lẻ (đền khách lẻ không có dòng ví, damages.js:229). Bản trước đọc đền từ sổ ví → khách lẻ đã
  được đền vẫn hoàn đủ: đã bỏ. Hoàn hết ⇔ phần tổng (me + con) còn lại = 0 sau khoản này.
  `soTienHoan` (dùng chung huỷ / xoá / duyệt hoàn cũ) thêm MỘT vế: có khoản hoàn ngoài thì `tong = min(tong, (tổng − nợ) − hoàn ngoài)` trước khi trừ
  đền — đơn KHÔNG có khoản hoàn ngoài đi y đường cũ (K5). ~20 dòng.
- B: viết trần riêng trong route hoàn — hai công thức cho cùng "đã trả" sẽ lệch (LUAT §2 "một quy tắc — một hàm"). Không chọn.

### Phần 3 · Xin / duyệt — loại `hoan_tien` trong Cần duyệt
- **A (chọn, gọn sau soát):** DÙNG LẠI khung CAN-DUYET-2 có sẵn — `kiemViec` (viec/duLieu.js:97–122), `xinViec` (:152–178, INSERT … ON CONFLICT trên
  `ux_yeu_cau_cho`, `du_lieu` JSON, đường tự làm), `lamViec` (:128–145): thêm `'hoan_tien'` vào `LOAI_LAM` + `LOAI` (viec/tinh.js:7–20; am 'duyet_tien', mặc
  định ai_duyet 'ql', để biết 1, hết hạn 240 phút), một nhánh `hoan_tien` trong `kiemViec` (đối tượng = id đơn; `du_lieu` = số tiền, cách, tài khoản) và
  trong `lamViec`. Luật riêng của hoàn (kiểm thân thuần; kiểm đơn + trần; ghi sổ + điểm + hoàn hết; gắn ảnh; dữ liệu phiếu chi) ở MỘT file mới
  `server/viec/hoanTien.js` (~110 dòng) để `viec/duLieu.js` (402 dòng) không vượt 500. `xinViec` thêm cột `nguoi_duyet` (người gửi chọn; kiểm người đó được
  duyệt loại này và ≠ người gửi). Chủ quán làm thẳng (Q2): khuôn `tuLam` nhưng xác nhận bằng PIN (`xacNhanNguoiDuyet` đã chọn PIN cho chủ quán).
  Danh sách người để chọn: dùng lại `giaoViec.nguoiNhan` (viec/giaoViec.js:60) lọc vai trò ở máy chủ — không route mới. `viec/duong.js`: hai route nhỏ
  POST `/hoan-tien/:id/anh`, POST `/hoan-tien/:id/in` (đếm lần in, trả dữ liệu phiếu chi). Mọi lần gửi bắt buộc `ma_gui` (chống gửi trùng). ~150 dòng máy chủ.
  Vị từ "thấy / duyệt được" MỘT chỗ: `duocDuyetYc(vaiTro, nguoi, y, cd)` = chủ quán · hoặc (`y.nguoi_duyet` NULL ? luật cũ : `y.nguoi_duyet === nguoi` VÀ
  duocDuyet theo Cài đặt việc) — dùng cho thẻ, chuông, kiemDuyet (thẻ, `cho_ids`, cổng 403 cùng một hàm — K4).
- B: làm lại `refunds.js` (pos_refund_requests + màn Refunds.jsx) — thêm cột, thêm hộp duyệt thứ hai, không có PIN / chọn người / hết hạn / chuông. Hai
  hộp duyệt = hai chỗ làm một việc. Không chọn. Đường cũ để nguyên (K5) — nó tự đúng nhờ Phần 2 (`soTienHoan` biết khoản hoàn ngoài).

### Phần 4 · Điểm khi hoàn (DIEMHOAN-1) — `server/utils/diemThat.js`
- **A (chọn, gọn sau soát):** `tienHoanTinhDiem` cộng Σ `pos_hoan_tien` của đơn vào phần "không gắn dòng" (theo tỉ lệ toàn đơn — cùng nhánh duyệt hoàn cũ,
  Q4 = a 09.11); `truDiemHoan(tx, don, nguoi, luc, lyDo, { khongAm, duoi })`: tham số MẶC ĐỊNH như cũ (đền / kết thúc gói / duyệt hoàn cũ / nhận điểm mã bill
  y như cũ — KHUON_LOI bổ sung 11.11). `khongAm`: tổng trừ ở nhóm còn hạn ≤ số dư điểm còn hạn của khách lúc trừ (dừng ở 0). KHÔNG thêm cột "điểm không
  thu": lần hoàn / huỷ sau của CÙNG đơn tính lại cộng dồn (hoàn sau vẫn dừng ở 0; huỷ đơn thì `truDiemDon` trừ nốt và có thể âm — như hôm nay, Q8).
  `duoi`: đuôi lý do — hôm nay cứng "— trừ điểm phần trả vào tài khoản" (diemThat.js:145), sai với tiền mặt / CK; App đọc nguyên lý do (/api/kh/diem).
  Lịch sử điểm: `truDiemHoan` ghi một dòng 'adjust' mỗi nhóm (SĐT, hạn) — thường là MỘT dòng; đơn có điểm ở hai nhóm hạn thì hai dòng (Q11).
  Gọi `diemTruKhiHoan` có sẵn, không chép công thức. ~15 dòng.
- B: hàm trừ điểm riêng cho hoàn tiền — chép công thức. Không chọn.

### Phần 5 · Mã giảm (MA-GIAM-2) — `tienDaTra.js traLuotMa` + `orders.js`
- **A (chọn):** tạo đơn ghi thêm `discount_code_id` (cùng biến `discountCodeId` đang dùng để tăng lượt, orders.js:1297–1331 — 2 dòng ở câu INSERT đơn).
  `traLuotMa`: đơn có `discount_code_id` → `UPDATE … WHERE id = ?`; đơn cũ (NULL) → giữ câu so chữ + loại + trị giá như hôm nay. "Một lần" đã khoá bằng
  cổng trạng thái sẵn có (huỷ / xoá / duyệt hoàn đều chỉ chạy khi đơn còn 'completed'; hoàn tiền mới gọi `traLuotMa` chỉ khi chuyển đơn 'completed' →
  'refunded' bằng câu có điều kiện) — không thêm cột đánh dấu. ~8 dòng.
- B: thêm cột `tra_luot_ma_luc` + câu chiếm — thừa vì cổng trạng thái đã là khoá trong câu ghi. Không chọn (ca thử "huỷ rồi hoàn" / "hoàn một phần rồi
  huỷ" khoá điều này).

### Phần 6 · Đường song song phải vá (K4)
| Đường | Vá |
|---|---|
| Huỷ đơn / xoá đơn / duyệt hoàn cũ sau khi đã hoàn một phần | `soTienHoan` trừ khoản hoàn ngoài (Phần 2) — một chỗ cho cả ba |
| Đền bù sau hoàn ngoài (`damages.js:212–226`) | thêm trần cả đơn: tiền đền ≤ `tranHoanNgoai`-vế-tổng (khách nhận lại ≤ đã trả) — mã `VUOT_GIA` sẵn có |
| Đánh dấu đơn thử (`danhDauThu.js`) | `chanDaHoan` cùng khuôn `chanDaDen` (đơn đã hoàn ngoài → dùng Huỷ) |
| Huỷ / xoá khi còn yêu cầu hoàn chờ | `dongYeuCauHuy` đóng cả loại `hoan_tien` (một câu, hai loại) |
| Két / Đối soát | `doiSoat.js:147` thêm Σ `pos_hoan_tien` theo `cach` + ngày `luc` vào câu "trả ra" sẵn có; `tongHop.huy_don` thêm `hoan_tien_mat_don`, `hoan_ck_don` trong câu sẵn có (H2); `donThu.js:92` thêm UNION tiền mặt |
| Sao lưu | `backup.js`: hai bảng mới xuất được, nằm trong danh sách KHÔNG khôi phục đè (khuôn :155, :245); ảnh thu nhỏ vừa ô Excel (khuôn `pos_anh_nhu_cau` :94) |
| Xoá tài khoản | `xoaTaiKhoan.js:88` đếm cả yêu cầu `hoan_tien` chờ; :251 tự từ chối yêu cầu chờ; `pos_hoan_tien` vào danh sách ẩn chữ (`tai_khoan`, `ly_do`) |
| Dọn đơn thử | `donThu.js:41` — `pos_hoan_tien` cùng nhóm `pos_hoan_tien_mat` (sổ tiền két đã đếm, giữ) |
| Bất biến I19, I8, I1 | `bat_bien.js` — I19 cộng Σ `pos_hoan_tien` vào "khách nhận lại"; I8 (điểm từng đơn, :139–212, tiền hoàn chỉ đọc sổ ví :165–168) cộng khoản hoàn ngoài — không thì Đối soát production ĐỎ OAN mọi đơn hoàn; I1 đọc giờ hoàn từ `pos_refund_requests` (:45, :50) — đơn hoàn hết đường mới có giờ NULL. **Ngoài Phạm vi → Q9** |
| Ngày của dòng lệch Đối soát | `doiSoat.js` `donMoiNhat` (:278–282) đọc thêm `pos_hoan_tien.luc` |
| In lại hoá đơn | `server/routes/hoaDon.js:51–52` `dungDiem`: đơn còn 'completed' chỉ tính dòng 'adjust' khi có sổ ví refund / compensation → thêm vế "có `pos_hoan_tien`" (không thì bill in lại hứa đủ điểm đã bị trừ) |
| App KH | `server/utils/donApp.js:60, :541`: đơn 'refunded' → App hiện "Đã huỷ", `hoan_vao_tai_khoan` chỉ đếm sổ ví → "hoàn 0đ"; đơn hoàn một phần App không thấy gì → **Q12** (thêm trường mới = sửa `HOP_DONG_API_KH.md` + PHIEN_BAN) |
| Dọn đơn thử | `donThu.js:305–313` chụp `pos_discount_codes` theo CHỮ mã trước `traLuotMa` → chụp thêm theo `discount_code_id` (MA-GIAM-2 đổi đường trả) |
| Duyệt hoàn cũ hoàn hết | `refunds.js:170` đổi 'refunded' → đóng luôn yêu cầu `hoan_tien` đang chờ của đơn (cùng hàm đóng của huỷ) |
| Nhận điểm mã bill | `signup-codes.js:293` gọi `truDiemHoan` — tự đúng khi `tienHoanTinhDiem` cộng `pos_hoan_tien`; thêm ca thử |
| Ẩn danh khi xoá TK | `xoaTaiKhoan.js:45–64` `BANG_AN_DANH` thêm `pos_hoan_tien.khach_sdt` (ngoài chữ tự do `tai_khoan` ở :66–72) |

### Phần 7 · Giao diện (sau khi sửa bản mẫu — CLAUDE.md §9)
- **A (chọn):** `ban_mau_pos/` thêm hộp "Hoàn tiền" ở chi tiết đơn Lịch sử + thẻ Cần duyệt + tờ phiếu chi, kèm phép thử (số phép chỉ tăng, 186 → ≥ 196).
  Mã thật: `components/HopHoanTien.jsx` (mới, ~130), `components/PhieuChi.jsx` (in trình duyệt, ~50 — khuôn `InPhieu.jsx`), `Orders.jsx` (nút + hiện khoản
  đã hoàn, ~25), `Viec/HopDuyet.jsx` (thẻ loại `hoan_tien`, ~20), `DoiSoat.jsx` (2 dòng), `utils/api.js` (~6, qua `api.ghiTien`, không `fetch` trần). Build `dist`.
- B: đặt nút Hoàn tiền ở màn Bán hàng — trái quyết định 01.12 "Hoàn tiền chỉ ở Đơn hàng". Không chọn.

### Ngân sách
| Phần | Dòng |
|---|---|
| Máy chủ (bước 089, tienDaTra, diemThat, viec/hoanTien + viec/*, damages, danhDauThu, doiSoat, donThu, backup, xoaTaiKhoan, orders, hoaDon, refunds) | ~300 |
| Giao diện (`client/src`) | ~240 |
| Bản mẫu `ban_mau_pos/` + phép thử | ~150 |
| Bài thử `cong_cu/thu_HOANTIEN2.js` + `dot_bien.py` | ~520 |
| bat_bien.js (nếu Q9 ok) · donApp + hợp đồng (nếu Q12 ok) | ~40 |
| **Tổng** | **~1.250** (> 1.000 "Vừa", < 1.500) |
Đề xuất: MỘT việc, commit theo phần (máy chủ + bài thử trước, giao diện sau). Nếu vượt 1.500 lúc làm → dừng, đề xuất chia HOAN-TIEN-2a (máy chủ) /
2b (giao diện + bản mẫu).

## 4. Ca thử ↔ nghiệm thu (bài mới `cong_cu/thu_HOANTIEN2.js`, kho thật tạm — khuôn `thu_HUYLIEN2.js`; số mong đợi viết TAY)
| # | Nghiệm thu | Ca | Trên gốc |
|---|---|---|---|
| H1 | NT1 hoàn một phần | đơn 100.000 tiền mặt; xin 30.000 tiền mặt → duyệt → sổ 30.000, két ngày −30.000, đơn vẫn completed, còn hoàn được 70.000 | ĐỎ (không có loại) |
| H2 | NT1 hoàn hết | tiếp H1: xin 70.000 → duyệt → đơn 'refunded', còn 0 | ĐỎ |
| H3 | NT1 hoàn hai lần | sau H2 xin thêm 1.000 → 409 `DON_DA_HOAN_HET`; đơn mới: xin 100.001 → 400 `VUOT_TRAN` (ngay trên trần) · xin 100.000 → 200 (ngay bằng trần) | ĐỎ |
| H4 | NT1 chọn người | A xin, chọn QL1: QL2 không thấy thẻ, không có id trong chuông, duyệt → 403 `KHONG_DUOC_CHON`; QL1 duyệt được; chủ quán thấy + duyệt được yêu cầu chọn QL1 | ĐỎ |
| H5 | NT1 PIN | QL1 sai mật khẩu → 400/423 như cũ, sổ không đổi; chủ quán sai PIN → 400 `PIN_CHU_QUAN_SAI`, sổ không đổi | ĐỎ |
| H6 | NT1 tự duyệt | người xin tự duyệt → 403 `TU_DUYET` (kể cả QL tự chọn mình → 400 `CHON_NGUOI_KHAC` lúc xin) | ĐỎ |
| H7 | NT1 CK | xin CK có số TK → sổ `cach='chuyen_khoan'` + tai_khoan; két tiền mặt KHÔNG đổi; Đối soát CK "trả ra" +số; CK thiếu số TK → 400 `THIEU_TAI_KHOAN` | ĐỎ |
| H8 | NT1 ảnh | gắn ảnh JPEG thật → 200; gắn lần 2 → 409 `DA_CO_ANH`; byte giả → 400 `ANH_KHONG_HOP_LE` | ĐỎ |
| H9 | NT1 phiếu chi / nhật ký | `/hoan-tien/:id/in` lần 1 → `lan_in` 1 không "IN LẠI"; lần 2 → `lan_in` 2 "IN LẠI · LẦN 2"; nhật ký đơn có dòng xin · duyệt · từ chối | ĐỎ |
| H10 | NT2 điểm tỉ lệ | đơn 100.000 được 10 điểm; hoàn 30.000 → trừ 3 (tính tay); hoàn tiếp 70.000 → trừ thêm 7 (tổng 10) | ĐỎ |
| H11 | NT2 không âm | CÙNG đơn: 10 điểm, khách đã đổi quà còn 4; hoàn 50% → cần 5, trừ 4, số dư 0 (không âm); hoàn tiếp 50% → trừ 0 (số dư 0), vẫn không âm; khách có 3 điểm đơn khác rồi hoàn → chỉ trừ ≤ số dư | ĐỎ |
| H11b | NT2 lịch sử | mỗi lần hoàn có điểm: đúng MỘT dòng 'adjust' gắn đơn (đơn một nhóm hạn), lý do ghi "hoàn tiền mặt" / "hoàn chuyển khoản", không chữ "tài khoản" | ĐỎ |
| H11c | NT2 song song | in lại hoá đơn đơn đã hoàn một phần → điểm ròng (hoaDon.js); nhận điểm mã bill sau khi hoàn ngoài → trừ theo phần đã hoàn | ĐỎ |
| H12 | NT2 bộ số lẻ | đơn 13.500 / 13 điểm, hoàn 2.077 → trừ ⌈13 × 2.077 / 13.500⌉ = 2 (tính tay), không 3 | ĐỎ |
| H13 | NT3 trả lượt đúng mã | đơn dùng mã A (id 5); đổi chữ A → A2, tạo mã mới tên A; hoàn hết → used_count của id 5 giảm 1, mã mới KHÔNG đổi | ĐỎ (gốc trả theo chữ) |
| H14 | NT3 một lần | hoàn một phần → used_count KHÔNG đổi; rồi huỷ đơn → giảm đúng 1; đơn khác: hoàn hết → giảm 1, huỷ → 400, vẫn giảm 1 | ĐỎ |
| H14b | NT3 huỷ RỒI hoàn | huỷ đơn (giảm 1) → xin hoàn → 409 `DON_KHONG_HOAN_DUOC`, used_count không đổi; huỷ chen giữa xin và duyệt (H18) → used_count chỉ giảm 1 | ĐỎ |
| H15 | NT3 huỷ dùng id | huỷ đơn có mã đã đổi tên → trả đúng id (MA-GIAM-2 ở đường huỷ) | ĐỎ |
| H16 | NT4 đua xin | hai người xin cùng đơn cùng lúc (móc tất định giữa kiểm và INSERT) → một 200, một 409 `DANG_CHO_DUYET`; một dòng chờ | ĐỎ |
| H17 | NT4 đua duyệt | QL1 + chủ quán duyệt cùng yêu cầu → một lần ghi sổ, lần kia 409 `DA_XU_LY` | ĐỎ |
| H18 | NT4 đua duyệt ↔ huỷ | móc: huỷ đơn chen giữa xin và duyệt → duyệt ra 409 `HET_HIEU_LUC`, sổ hoàn trống, yêu cầu 'het_hieu_luc' | ĐỎ |
| H19 | NT4 một giao dịch | đột biến làm `truDiemHoan` ném lỗi → sổ hoàn, điểm, trạng thái đơn, used_count, yêu cầu đều KHÔNG đổi | ĐỎ |
| H20 | NT4 Đối soát | tongHop ngày duyệt: `hoan_tien_mat_don` / `hoan_ck_don` đúng; két rong giảm đúng số tiền mặt; donThu két theo ngày khớp | ĐỎ |
| H21 | NT5 LAM-TRON | đơn tổng 47.500, `cash_amount` 47.500 + 2.500 tiền thừa vào ví (dòng ví riêng) → trần 47.500; hoàn hết → tiền mặt 47.500 + ví 2.500 = 50.000 khách đưa | ĐỎ |
| H22 | K4 huỷ sau hoàn một phần | đơn 50.000 tiền mặt + 50.000 ví (có SĐT); hoàn 50.000 tiền mặt; huỷ → ví nhận 50.000 (không 100.000) | ĐỎ (gốc hoàn 100.000) |
| H23 | K4 khách lẻ huỷ sau hoàn một phần | đơn 100.000 tiền mặt không SĐT; hoàn 30.000; huỷ → `pos_hoan_tien_mat` 70.000 | ĐỎ |
| H24 | K4 đền sau hoàn | hoàn 90.000 (đơn 100.000) rồi đền 20.000 → 400 `VUOT_GIA` (tối đa 10.000) | ĐỎ |
| H24b | K4 hoàn sau đền, khách lẻ | đơn 100.000 không SĐT, đền 20.000 (chỉ sổ sự cố) → trần hoàn 80.000; xin 80.001 → 400 | ĐỎ |
| H25 | K4 đơn thử | đơn đã hoàn ngoài → đánh dấu thử 409 (khuôn chanDaDen) | ĐỎ |
| H26 | K4 xoá TK | khách còn yêu cầu hoàn chờ → xoá tài khoản bị chặn `CON_DON_DANG_LAM` | ĐỎ |
| H27 | chặn loại đơn | đơn nạp → 400 `NAP_KHONG_HOAN`; đơn gói / thẻ → 400 `DON_CO_GOI`; đơn chưa thu đủ → 400 `DON_CHUA_THU`; đơn giao còn chuyến → 409 | ĐỎ |
| H28 | chống gửi trùng | gửi lại cùng `ma_gui` → trả kết quả lần đầu, một dòng yêu cầu | ĐỎ |
| H29 | nhật ký đủ bước | gắn ảnh · in phiếu chi · hết hiệu lực đều có dòng nhật ký đơn | ĐỎ |
| H30 | Đối soát không đỏ oan | sau hoàn một phần + hoàn hết: bất biến I8, I19, I1 không có dòng lệch của đơn đó; vượt trần chèn tay → I19 lệch (nếu Q9 ok) | ĐỎ |
| K5a | huỷ hôm nay y cũ | `thu_HUY1.js`, `thu_HUYLIEN2.js`, `thu_P26c.js`, `thu_P24.js` xanh nguyên (không sửa) | xanh |
| K5f | file sửa khác | `thu_DONTHU2.js`, `thu_DOISOAT1.js` (khoá số câu SQL), `thu_XOATK1.js`, `thu_SAOLUU2.js`, `thu_DONDEP1.js`, `thu_VOUCHER2.js` xanh nguyên | xanh |
| K5b | đền / kết thúc gói / duyệt hoàn cũ | `thu_DIEMMON1.js`, `thu_NAP1.js`, `thu_GOI1.js`, `thu_P26b.js` xanh nguyên | xanh |
| K5c | mã đơn cũ (id NULL) | đơn cũ không có `discount_code_id` → trả theo chữ như trước | xanh |
| K5d | Cần duyệt cũ | yêu cầu loại cũ (`nguoi_duyet` NULL) mọi quản lý vẫn thấy / duyệt như trước — `thu_VIECDUYET1.js`, `thu_CANDUYET2.js` xanh | xanh |
| K5e | đơn không hoàn ngoài | `soTienHoan` / `tienHoanTinhDiem` cho kết quả BẰNG bản cũ trên bộ đơn mẫu (so trước–sau) | xanh |
| G1 | giao diện | hộp HopHoanTien dựng bằng esbuild: hiện trần máy chủ, chặn gửi khi thiếu lý do / người duyệt; thẻ HopDuyet loại `hoan_tien` vẽ (đột biến "trả null" BẮT) | ĐỎ |

Đột biến (`viec/HOAN-TIEN-2/dot_bien.py`) — MỖI vế chặn đủ cặp VS- (vá sai) + BV- (bỏ vá), tên cố định, chạy được từng tên, có đối chứng (bản chưa đột biến
xanh; bài sập ≠ BẮT). Tên chốt khi viết bài (bảng "chỗ vá → đột biến" ghi ở `trang_thai.md`). Các vế: trần tiền mặt + CK · trần tổng (đền khách lẻ) · chọn
người (thẻ · chuông · cổng) · PIN / mật khẩu · tự duyệt / tự chọn mình · một yêu cầu chờ · chốt có điều kiện · hết hiệu lực khi đơn đổi · hoàn hết →
'refunded' có điều kiện · điểm theo tỉ lệ (gồm khoản ngoài) · không âm (gồm mặc định tắt — K5 đền phải BẮT) · đuôi lý do điểm · mã theo id · không trả lượt
khi hoàn một phần · huỷ sau hoàn (`soTienHoan`) · đền sau hoàn · đơn thử · xoá TK (chặn + ẩn SĐT) · két / đối soát · in lại hoá đơn · CK thiếu số TK ·
đếm lần in · nhật ký · ảnh một lần · `ma_gui` · dọn đơn thử chụp theo id. Mỗi đột biến neo chuỗi NGẮN, RIÊNG (kiểm neo khớp đúng một lần).

## 5. Luồng hợp lệ phải KHÔNG bị chặn (K5)
1. Huỷ đơn chưa hoàn gì → y hôm nay (K5a). 2. Xoá đơn (chủ quán) → y hôm nay. 3. Đền bù đơn chưa hoàn ngoài → y hôm nay (K5b). 4. Kết thúc gói → y hôm nay.
5. Duyệt yêu cầu hoàn CŨ (refunds.js) → y hôm nay khi không có hoàn ngoài. 6. Yêu cầu Cần duyệt loại cũ (in gift, chỉnh ví, Kim Cương, huỷ gift, huỷ ngoài máy)
→ mọi quản lý vẫn thấy. 7. Đơn tạo SAU việc này có mã giảm → huỷ trả đúng 1. 8. Khách lẻ (không SĐT) hoàn tiền mặt → được (không cần tài khoản).
9. Đơn tiền mặt + CK lẫn → hoàn bằng một cách bất kỳ trong trần. 10. Đơn có giảm ship / voucher → trần theo số khách trả thật.

## 6. Chặn đua (LUAT §5)
- Xin: `INSERT … ON CONFLICT DO NOTHING` trên `ux_yeu_cau_cho` (đã có) → một đơn một yêu cầu chờ; gửi lại cùng `ma_gui` trả kết quả lần đầu.
- Duyệt: `chot` có điều kiện (đã có) + trong CÙNG giao dịch: đọc lại đơn, `tranHoanNgoai` ≥ số tiền, INSERT `pos_hoan_tien` (UNIQUE yeu_cau_id),
  `UPDATE pos_orders SET status='refunded' … AND status='completed'` + `changes` khi hoàn hết. Mọi ghi (sổ hoàn, điểm, trạng thái, lượt mã, nhật ký) trong một
  giao dịch; lỗi bất kỳ → rollback.
- Ảnh: `UPDATE pos_hoan_tien SET anh = ? … WHERE id = ? AND anh IS NULL` + `changes` → lần hai thua. In: `UPDATE pos_hoan_tien SET lan_in = lan_in + 1 … RETURNING`/đọc lại trong giao dịch.

## 7. Phối hợp LAM-TRON-1 (nghiệm thu 5)
Hợp đồng hai việc (chat đối chiếu khi duyệt): trần hoàn dựa trên cột tiền của đơn — `cash_amount` = tiền mặt TÍNH CHO ĐƠN sau làm tròn (không gồm tiền thừa);
tiền thừa vào ví là dòng sổ ví riêng, KHÔNG gắn là "khách trả cho đơn" → không nằm trong trần, khách giữ trong ví. Khi đó hoàn hết: tiền mặt (cash_amount) +
tiền thừa đã ở ví = đúng số khách đưa (ca H21). LAM-TRON-1 mà ghi khác (vd `cash_amount` = số khách đưa) thì trần sẽ lệch → chat báo để một bên đổi.

## 8. Rủi ro (đã soát kế hoạch độc lập một vòng — agent chỉ đọc: Phạm vi · cách ngắn hơn · ca thiếu · đường song song; mọi điểm đã kiểm lại trong code và đưa vào trên)
- `soTienHoan` dùng chung 3 đường: vế mới chỉ bật khi có khoản hoàn ngoài (K5e so trước–sau).
- `truDiemHoan` dùng chung 4 đường: `khongAm` mặc định tắt (đột biến `VS-khong-am-mac-dinh-bat` phải bị bài K5 bắt).
- Lọc thẻ theo người được chọn ở 3 chỗ (thẻ, chuông, cổng) — một vị từ `duocDuyetYc`.
- Đối soát H2 khoá số câu SQL — chỉ thêm vế vào câu có sẵn.
- `viec/duLieu.js` 402 dòng: luật hoàn để ở `server/viec/hoanTien.js`, file này chỉ thêm nhánh gọi (< 500).

## 9. Chỗ đè với KENH-1a (cùng `orders.js`)
Việc này sửa `orders.js` ÍT: (a) câu INSERT đơn (:1192–1215) thêm cột `discount_code_id`; (b) không đổi thân `huyDonTrongGiaoDich` / `hoanVi` (đổi nằm ở
`tienDaTra.soTienHoan`). Gộp sau KENH-1a: đọc lại câu INSERT đơn và thêm cột vào bản mới. Không đụng vùng giá kênh.

## 10. Câu hỏi cho chủ quán (đề xuất của mình in đậm — "ok hết" là theo đề xuất)
- **Q1 · Cách hoàn trong hộp mới:** **chỉ Tiền mặt / Chuyển khoản. Phần khách trả bằng TÀI KHOẢN chỉ hoàn về tài khoản** (qua Huỷ đơn / Xử lý sự cố như hôm
  nay) — để tiền nạp không đổi ra tiền mặt (luật "nạp không hoàn" 01.11, 10.11). Trần tiền mặt / CK = phần khách trả tiền mặt + CK (trừ đã hoàn / đã đền).
- **Q2 · Ai phải gửi xin:** **chủ quán tự làm thẳng bằng PIN (vẫn ghi sổ + nhật ký); quản lý và nhân viên đều phải gửi và chọn người duyệt** (không tự duyệt
  kể cả khi Cài đặt việc là "Quản lý hoặc chủ quán" — tiền ra khỏi két cần hai người). Khác: quản lý tự làm bằng mật khẩu như Chỉnh ví (CAN-DUYET-2).
- **Q3 · "PIN" của quản lý:** **như Cần duyệt hiện nay — chủ quán gõ PIN chủ quán, quản lý gõ lại mật khẩu đăng nhập** (chủ quán chốt 10.12). Phiếu ghi
  "PIN"; quản lý chưa có PIN riêng.
- **Q4 · Danh sách người để chọn:** **mọi quản lý đang hoạt động + chủ quán, bỏ chính người gửi**; Cài đặt việc loại "Hoàn tiền" đặt "Chỉ chủ quán" thì chỉ
  còn chủ quán. Chủ quán thấy và duyệt được mọi yêu cầu (kể cả yêu cầu chọn quản lý).
- **Q5 · Hoàn MỘT PHẦN có trả lượt mã giảm không:** **không — chỉ khi hoàn HẾT (đơn thành "Đã hoàn tiền") hoặc huỷ đơn mới trả một lượt.**
- **Q6 · Phiếu chi in ở đâu:** **in bằng trình duyệt của máy đang dùng (như in tay khi trạm tắt), khổ 80 mm**: "PHIẾU CHI", tên quán, mã đơn, số tiền, cách
  (tiền mặt), lý do, người duyệt, giờ, hai dòng ký (khách nhận · nhân viên chi); in lại có "IN LẠI · LẦN n". In qua Trạm in phải sửa chương trình trạm
  (`tram_in/` — ngoài Phạm vi) → việc sau nếu cần.
- **Q7 · Tiền mặt trừ két lúc nào:** **lúc DUYỆT** (Đối soát của ngày duyệt). Nhân viên đưa tiền + đưa khách ký phiếu chi ngay sau đó.
- **Q8 · "Không âm" áp cho đâu:** **chỉ khoản hoàn tiền mới này** (đúng phiếu). Lưu ý: hoàn một phần (dừng ở 0) rồi sau đó HUỶ đơn → đường huỷ trừ nốt phần điểm
  còn lại của đơn và có thể âm (như hôm nay). Huỷ đơn / đền bù / kết thúc gói giữ như hôm nay (điểm có thể âm) — phiếu dặn "huỷ
  đơn vẫn chạy như cũ". Muốn đồng bộ cả các đường đó → một việc nhỏ sau.
- **Q9 · Thêm vào Phạm vi `cong_cu/gia_lap/bat_bien.js`:** **có** — màn Đối soát chạy file này. Sửa đúng ba phép: I19 "khách nhận lại ≤ đã trả" cộng khoản
  hoàn tiền mặt / CK; I8 "điểm từng đơn đúng luật" tính cả khoản hoàn đó (không thì MỌI đơn hoàn sẽ hiện đỏ oan ở Đối soát); I1 lấy giờ hoàn của đường mới.
  Không thêm thì Đối soát báo đỏ oan sau mỗi lần hoàn.
- **Q10 · Ảnh biên lai CK:** **gắn SAU khi chuyển khoản, ở khoản hoàn trong chi tiết đơn (người duyệt hoặc quản lý / chủ quán), không bắt buộc, gắn một lần
  không thay** (ảnh là bằng chứng). Ảnh tự thu nhỏ như ảnh hoá đơn nhận hàng.
- **Q11 · "Ghi MỘT dòng lịch sử điểm":** **hiểu là "mỗi lần hoàn có ghi lịch sử điểm"** — máy ghi một dòng cho mỗi nhóm hạn điểm của đơn (gần như luôn một
  dòng). Ép đúng một dòng phải đổi cách trừ điểm theo hạn ở các đường đền / kết thúc gói — không đề xuất.
- **Q12 · App KH thấy khoản hoàn tiền mặt / CK:** **thêm một trường mới `hoan_ngoai` (số tiền) vào đơn trên App, không đổi trường cũ; sửa
  `HOP_DONG_API_KH.md` + tăng PHIEN_BAN, báo chat App KH bằng file.** Hôm nay đơn hoàn hết hiện "Đã huỷ · hoàn 0đ" trên App (donApp.js:60, :541). Khác: không
  làm trong việc này (App hiện như hôm nay) → việc sau.
- **Q13 · Báo cáo doanh thu:** **giữ như hôm nay trong việc này** (hoàn một phần không trừ doanh thu ngày bán — như đền bù; hoàn hết thì đơn rời doanh thu như
  duyệt hoàn cũ); Đối soát ngày có dòng hoàn riêng. Muốn doanh thu trừ khoản hoàn → việc sau (reports.js `/daily` · `/sales` · `/staff`, doiSoat `soSach`).

## 11. Cập nhật sau duyệt (17.12, máy làm tiếp trên `eae3188` — main đã có KENH-1a, LAM-LAI-1, LAM-TRON-1a)
Chủ quán đã duyệt (mục "Chủ quán DUYỆT" của phiếu) — đây là các chỗ kế hoạch ĐỔI theo lời duyệt và theo code mới gộp. Mục 1–10 giữ làm nền; chỗ nào lệch thì mục này thắng.

### 11.1 Dùng lại cái đã có (không dựng cái thứ hai)
| Việc | Dùng lại | Chỗ đọc |
|---|---|---|
| Người gửi chọn người duyệt | cột `pos_yeu_cau.nguoi_duyet_chon` + `nguoiDuyetChon` / `timNguoiDuyetChon` + vị từ `CHON` (thẻ · chuông · cổng) | `server/viec/duLieu.js:23, :32–38, :212, :231–232, :348, :386–387` |
| Duyệt / từ chối / hết hiệu lực | `duLieu.duyet` → `lamViec` thêm MỘT nhánh `hoan_tien` (khuôn `lam_lai` :156–160) | `server/viec/duLieu.js:140–162, :240–257` |
| Chủ quán PIN · quản lý mật khẩu | `xacNhanNguoiDuyet` | `server/utils/xacNhanDuyet.js` |
| Chống gửi trùng | `motLan` + `MAU_MA_GUI` (khuôn `kho/duongLamLai.js:45–55`) | `server/utils/chongTrung.js` |
| Tiền mặt trả lại theo làm tròn | `tienMatHoan` (DỜI từ `orders.js:1866` sang `tienDaTra.js`, `orders.js` gọi lại — không chép) · `huyTienLe` (cho → huy) | `server/routes/orders.js:1866–1870, :1900–1918` |
| Ghi ví "Vào tài khoản" | `ghiHoan` (cách `huy_tien_mat` / `huy_ck` — tiền chưa từng chi từ ví, không giảm `total_spent`, I11 đã hiểu) | `server/routes/wallets.js:156–167` |
| Mã việc | bước nâng cấp **093** (phiếu) · bất biến mới (nếu cần) **I23** | phiếu |

### 11.2 Ba cách hoàn (Q1 đổi) — một trần
- `tien_mat` · `chuyen_khoan` · `vao_vi` (CHỈ khi đơn có `customer_phone` — cùng vị từ "khách lẻ" của `hoanVi`, `orders.js:1883`). Dòng ví do máy chủ ghi: `Hoàn tiền đơn <mã>`.
- Đã trả của đơn: `daTra = total − debt_amount + (tienMatHoan(order) − cash_amount)` (gồm phần làm tròn khách thật đưa, trừ phần lẻ đã vào ví / đã nhận).
- `soTienHoan` thêm MỘT vế: có khoản hoàn ngoài (Σ `pos_hoan_tien`, mọi cách) → `tong = min(tong, daTra − hoàn ngoài)` trước khi trừ đền. Đơn không có khoản
  hoàn ngoài đi y đường cũ (K5e). Huỷ / xoá / duyệt hoàn cũ / sau đó đều tự đúng (refunds.js truyền chỉ phần ví → `min` giữ nguyên phần ví khi hoàn ngoài là tiền mặt).
- Trần của hộp (cả 3 cách) = `min(me + con của chiaHoan(huỷ), tienMatHoan + transfer_amount − hoàn ngoài)` — một hàm `tranHoan` ở `server/hoan/duLieu.js`, gọi `chiaHoan`
  có sẵn. Hoàn hết ⇔ `me + con − số này = 0`.
- LAM-TRON: lúc DUYỆT, đơn có tiền thừa `cho` → `huyTienLe` (cho → huy, câu có điều kiện) TRƯỚC khi tính trần — như huỷ: tiền thừa nằm trong trần, không còn
  nhận qua mã bill nữa (không hoàn hai lần). Phần lẻ `vao_vi` / `da_nhan` không vào trần (để ở ví).

### 11.3 Bố trí code (LUAT §3 "mục nghiệp vụ mới")
- `server/nang_cap/093_hoan_tien.js` — bảng `pos_hoan_tien` (id, order_id, yeu_cau_id UNIQUE, ma_don, ngay_ban, khach_sdt, so_tien, cach, tai_khoan, nguoi, luc, diem_tru,
  het, lan_in, anh, anh_kieu, anh_nguoi, anh_luc) + `pos_orders.discount_code_id`.
- `server/hoan/tinh.js` (kiểm thân thuần), `server/hoan/duLieu.js` (trần, xin, làm thẳng PIN, thucHien lúc duyệt, đọc khoản của đơn, in phiếu chi, gắn ảnh,
  doanh thu theo ngày hoàn), `server/hoan/duong.js` (mount `/api/pos/hoan`). `viec/tinh.js` thêm loại `hoan_tien` (`am: 'duyet_tien'`, ai_duyet `ql`, để biết 1,
  hết hạn 240'); `viec/duLieu.js` chỉ thêm nhánh gọi.
- Q2: chủ quán làm thẳng bằng PIN (một giao dịch: dòng yêu cầu 'duyet' + thucHien); quản lý / nhân viên BẮT BUỘC chọn người duyệt (`timNguoiDuyetChon` — không có
  chính mình). Chủ quán gửi đường xin → 409 `TU_LAM_DUOC`.

### 11.4 Q13 cách B — doanh thu theo NGÀY HOÀN
- MỘT nguồn: `server/hoan/duLieu.js` xuất `DON_TINH_DOANH_THU` (đơn `completed` HOẶC `refunded` có khoản `pos_hoan_tien` — đơn hoàn theo đường mới KHÔNG rút khỏi ngày bán)
  và `hoanTheoNgay(csdl, tu, den[, nguoi])` (Σ `pos_hoan_tien` theo `DATE(luc)`, kèm danh sách đơn #, ngày bán).
- `reports.js` `/daily` · `/sales` · `/staff` và `doiSoat.soSach`: thay `status = 'completed'` của các cột doanh thu bằng vị từ trên + thêm `hoan_tra`, `doanh_thu_thuan`.
  Đơn `refunded` CŨ (duyệt hoàn ví trước bản này, không có dòng `pos_hoan_tien`) giữ như cũ: rời doanh thu ngày bán — ghi Phát hiện.

### 11.5 Ngân sách lại — VƯỢT 1.500 → đề xuất chia (phiếu "Vượt 1.500 → đề xuất chia"; mục 3 "dừng, đề xuất chia 2a / 2b")
| Phần | Dòng |
|---|---|
| Máy chủ (093, hoan/*, tienDaTra, diemThat, viec/*, orders, refunds, damages, danhDauThu, doiSoat, donThu, backup, xoaTaiKhoan, hoaDon, donApp) | ~520 |
| Q13 máy chủ (reports, soSach) | ~70 |
| bat_bien.js I19 · I8 · I1 + HOP_DONG_API_KH.md | ~45 |
| Bài thử `cong_cu/thu_HOANTIEN2.js` + `dot_bien.py` | ~650 |
| Bản mẫu `ban_mau_pos/` + phép thử | ~200 |
| Giao diện (`HopHoanTien`, `PhieuChi`, `Orders`, `HopDuyet`, `DoiSoat`, Báo cáo / Hôm nay, `api.js`) + dist | ~320 |
| **Tổng** | **~1.800** |
**Đề xuất:** HOAN-TIEN-2a = máy chủ + bài thử + Q13 máy chủ + bất biến + hợp đồng App KH (~1.285) — máy làm NGAY trên nhánh này (phần này cần cho cả hai cách chia);
HOAN-TIEN-2b = bản mẫu + giao diện + dist (~520). Hết 2a máy DỪNG, hỏi chủ quán: làm 2b tiếp trên nhánh này hay phiếu mới.
