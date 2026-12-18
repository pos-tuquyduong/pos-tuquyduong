# KHOIPHUC-1 — kế hoạch (CHỜ DUYỆT)

## 0. Nói gọn cho chủ quán
Hôm nay tệp sao lưu đêm khôi phục được danh mục và cài đặt, nhưng các trang tiền (đơn, ví, điểm, gói…) bị chặn. Việc này mở thêm MỘT đường:
**máy hoàn toàn trống + chủ quán gõ PIN** thì khôi phục được cả sổ tiền, trong một lần ghi duy nhất; ghi xong máy tự kiểm sổ (như màn Đối soát),
lệch một chỗ là huỷ cả lượt, máy vẫn trống. Máy đang bán thì vẫn chặn như hôm nay. Bạn cần trả lời 6 câu (Q1–Q5 ở mục 9, Q6 cuối mục 11 — mỗi câu đã có đề xuất).

## 1. Code đã đọc (lượt này)
| Chỗ | Điều rút ra |
|---|---|
| `server/routes/backup.js:234-259` | `BANG_KHONG_KHOI_PHUC` — 53 bảng chặn bằng file (tiền + vài bảng máy / bí mật) |
| `server/routes/backup.js:270-278` | `chanTrangTien` — trang tiền có dòng → 400 `KHOI_PHUC_TRANG_TIEN_BI_CHAN`, gọi ở xem trước (505) và khôi phục (537) |
| `server/routes/backup.js:286-305` | `lapKeHoachBoKhoa` — luôn bỏ `pos_users`, `BANG_TIN_KM`, dòng khoá sao lưu tự động |
| `server/routes/backup.js:523-588` | `/restore`: chỉ owner (403) · không PIN · `thieuTrangKhach` (XOA-TK-1) · KHO-DON-VI-2 · `thucHien(..., { banCu, sauKhi })` |
| `server/routes/backup.js:432-439` | `NK_KHOI_PHUC` (một dòng nhật ký, "không tên tệp") · `quaPin` = cổng PIN chủ quán (dùng ở khoá tự động) |
| `server/utils/khoiPhuc.js:28-56` | `lapKeHoach` — vị từ `khoTrong` của KHO-1 đo NGOÀI giao dịch (đủ cho kho; việc này phải đo TRONG) |
| `server/utils/khoiPhuc.js:61-78` | `thucHien` — MỘT `trongGiaoDich`: xoá (con trước) → chèn → `chuanHoaGio` nếu bản cũ → `sauKhi(tx, bang)` |
| `server/database.js:1752-1780` | `beginTransaction` mở LƯỜI ở câu đầu, `db.transaction("write")` = khoá ghi độc quyền; bận → chờ tối đa 1,55 s rồi 409 |
| `server/utils/pinChuQuan.js` | `kiemPinChuQuan` → lỗi 400 `PIN_CHU_QUAN_SAI` / `CHUA_CO_PIN_CHU_QUAN`, 423 khi khoá — KHÔNG phải 401/403 |
| `server/utils/doiSoat.js:21-33, 76-90, 456-479` | Đối soát gọi `BAT_BIEN[ten](chiDoc, { thuc: true })`, bỏ `BO_QUA` (I7); `chiDoc` = soi chỉ-đọc rồi `db.query` (ngoài giao dịch) |
| `cong_cu/gia_lap/bat_bien.js` | I1–I20 (không I10); I6 (101-107) chưa cộng `san_tra`; chưa có I21 (LAM-TRON-1 chưa vào main) |
| `server/database.js:397` | điểm KHÔNG có số dư rời — số dư = Σ `pos_point_transactions` còn hạn ⇒ "điểm = Σ sổ điểm" đúng theo cấu trúc; I8 kiểm điểm từng đơn |
| `server/utils/xoaTaiKhoan.js:278-305` | `thieuTrangKhach` đọc nhật ký xoá của MÁY (trống → không chặn); `chayLaiAnDanh(tx, bang)` ẩn danh trên bảng vừa chép |
| `client/src/pages/Settings.jsx:772-840, 1912-1970` | xem trước → modal bảng "hiện tại → từ file" → `confirmRestore` gửi `file` (không PIN) |
| `cong_cu/gia_lap/chay.js:177-273` | `main({ thuMuc })` (TU-THU-1) dựng máy thật + dữ liệu mẫu rồi TRẢ `{ goc, ctx, db }` — dùng lại cho diễn tập |
| `cong_cu/gia_lap/kich_ban.js` | 33 KB: quầy, ví, ví mẹ, điểm, gói, thẻ, voucher, mã bill, hoàn, huỷ, kho… — KHÔNG có đơn App, giao, sàn, gift, làm lại |
| `cong_cu/thu_SAOLUU2.js:37-70` | khuôn `dungMay`: nhiều máy trên kho tạm trong một tiến trình (xoá cache `server/`) |
| FK trong schema | chỉ 4 đích (`pos_orders`, `pos_promotions`, `pos_product_groups`, `pos_packages`) — bỏ bảng máy / PIN không vỡ khoá ngoại |

## 2. Thiết kế (phương án chọn)
**Hai chế độ, chọn tự động theo tệp:**
- Tệp KHÔNG có trang tiền có dòng → **y như hôm nay** (không PIN, không đo máy trống) — K5.
- Tệp CÓ trang tiền có dòng → **chế độ sổ tiền**: (1) owner, khác → 403 (có sẵn); (1b) đo `mayTrong` NGOÀI giao dịch chỉ để báo sớm — không trống →
  400 như hôm nay (không hỏi PIN trước, K5 mục 6); (2) PIN chủ quán qua `quaPin` (cùng cổng, lỗi 400/423 như cổng); (3) kế hoạch như cũ nhưng trang tiền được chép, trừ nhóm LUÔN BỎ (mục 3); (4) `thucHien` thêm móc `truocKhi(tx)` chạy **câu đầu tiên của giao
  dịch** = vị từ `mayTrong(tx)`; không trống → ném → 400 cùng mã `KHOI_PHUC_TRANG_TIEN_BI_CHAN`, lời "Máy đang có dữ liệu bán hàng — chỉ khôi phục
  sổ tiền vào máy trống"; (5) `sauKhi`: ẩn danh lại (có sẵn) → **kiểm sổ** → nhật ký; kiểm sổ lệch → ném → rollback → 400 `KHOI_PHUC_SO_LECH` kèm
  danh sách `{ bat_bien, mo_ta }` (tối đa 20 dòng + tổng số).
- Vì giao dịch giữ khoá ghi độc quyền từ câu đầu (đo trống) tới commit, hai lần bấm cùng lúc: lần sau chờ (≤ 1,55 s) rồi 409 `KHO_BAN`, hoặc
  vào sau commit và thấy máy đã có dữ liệu → 400. Đúng một 200.

**Vị từ máy trống — MỘT hàm `mayTrong(q)`** (khoiPhuc.js), `q` là `tx.query` (khôi phục — quyết định) hoặc `query` (xem trước — chỉ để báo sớm,
không quyết định gì). Trống khi = 0: số đơn + số dòng sổ ví + số ví có `balance <> 0` + số dòng điểm (đúng 4 vế phiếu) **+ đề xuất Q4**.

**Kiểm sổ — gọi lại hàm có sẵn, không chép công thức:** `kiemSo(tx)` lặp `Object.keys(BAT_BIEN)` trừ `BO_QUA` (I7 — cùng danh sách bỏ của Đối soát),
gọi `BAT_BIEN[ten](q, { thuc: true })` với `q` = soi chỉ-đọc của Đối soát rồi `tx.query` (đọc được dữ liệu CHƯA commit). Lặp theo khoá ⇒ bất biến mới
(I21 làm tròn sau khi ghép LAM-TRON-1) tự vào, không sửa code việc này. Đổi nhỏ ở `doiSoat.js`: tách phần soi của `chiDoc` thành `kiemChiDoc(sql)`
(chiDoc gọi lại nó) và xuất `BO_QUA`, `kiemChiDoc` — một luật chỉ-đọc, một danh sách bỏ.

**Xem trước (nghiệm thu 5):** chế độ sổ tiền thêm `tom_tat`: số dòng từng trang (có sẵn `fileRows`), tổng số dư ví (Σ `balance` trang Số dư), tổng
điểm CÒN HẠN (Σ `points` các dòng `expires_at` trống hoặc sau bây giờ — cùng điều kiện `BALANCE_SQL`, diemKhach.js:10-13), số đơn, ngày đơn cuối (max `created_at` trang Đơn hàng), ngày sao lưu (`_Metadata.backup_date`), (màn biết cần PIN khi có `tom_tat`).
Máy không trống → 400 như trên ngay ở xem trước. Một hàm `tomTat(keHoach, wb)` cho cả xem trước và dòng nhật ký.

**Nhật ký (nghiệm thu 8):** `NK_KHOI_PHUC_SO` — một dòng "Khôi phục sổ tiền từ tệp <tên> (ngày đơn cuối …)", ai / lúc do `nk.boc` ghi. Tên tệp do
người dùng đặt: cắt 80 ký tự, bỏ ký tự điều khiển. Ghi CUỐI giao dịch, sau kiểm sổ (rollback thì không có dòng).

**Màn Cài đặt › Sao lưu:** khi xem trước có `tom_tat` — hộp tóm tắt (ngày sao lưu, ngày đơn cuối, số đơn, tổng ví, tổng điểm) + ô PIN + nút
"Khôi phục sổ tiền vào máy trống"; gửi `pin` trong form. Lỗi hiện bằng `baoLoiTu` có sẵn. Không đổi luồng danh mục. Build `client/dist`.

### Phương án đã cân nhắc
| Phần | A (chọn) | B | Vì sao A |
|---|---|---|---|
| Đo máy trống | móc `truocKhi(tx)` trong `thucHien`, câu đầu giao dịch | đo trong `lapKeHoach` (như `khoTrong`) | B đo NGOÀI giao dịch — trái nghiệm thu 1 |
| Kiểm sổ | `kiemSo(tx)` lặp `BAT_BIEN` qua `tx.query` | tách `chayLuot` của Đối soát nhận `q` | B đụng nhiều dòng màn Đối soát (tiền); chỉ cần khi chọn Q1-b |
| Chọn chế độ | tự theo tệp (có trang tiền có dòng) | nút / cờ riêng | A ít dòng, máy đang bán vẫn bị chặn y hôm nay |
| Diễn tập | dùng `gia_lap/chay.js main()` + KB thật làm máy A | tự chèn dữ liệu bằng SQL | B dễ chọn số "đẹp" che lỗi (K3); A là luồng bán thật |
| Bài thử | 2 tệp: nhanh (npm test) + diễn tập (`--day-du`) | 1 tệp | diễn tập chạy KB ~ vài chục giây — không đưa vào npm test thường |

## 3. Bảng nào chép khi máy trống (đề xuất — Q3)
Tệp chế độ sổ tiền chép MỌI trang như hôm nay **cộng** các trang trong `BANG_KHONG_KHOI_PHUC`, TRỪ nhóm LUÔN BỎ (bỏ trang, không chặn cả tệp — khuôn
`pos_users`):
| LUÔN BỎ | Vì sao |
|---|---|
| `pos_users` (có sẵn), `pos_pin_chu_quan` | tệp không mang băm mật khẩu / PIN; máy mới giữ tài khoản + PIN vừa đặt |
| `tb_thiet_bi`, `nv_tb_may` | tệp không mang khoá máy — App / máy nhân viên tự đăng ký lại (nghiệm thu 7) |
| `pos_man_khach_quay`, `pos_man_khach_may` | ghép màn khách theo máy — ghép lại ở máy mới |
| `pos_tram_in`, `pos_lenh_in` | khoá trạm không có trong tệp; lệnh "chờ" cũ không được tự in lại ở máy mới (luật 5) |
| `BANG_TIN_KM` (có sẵn), dòng khoá sao lưu tự động (có sẵn), `pos_nang_cap` (có sẵn) | giữ luật hiện có (nghiệm thu 6) |
Còn lại đều chép (đơn, chi tiết, ví, sổ ví, điểm, gói, thẻ, hạng, voucher, đổi quà, mã bill, mã giảm, yêu cầu hoàn, phiên thanh toán, payOS, sổ số
hoá đơn, sổ két, giao hàng, mã Ahamove, gift card + mệnh giá, kênh + giá kênh + đơn sàn, gói nạp, yêu cầu duyệt, cài đặt việc, làm lại ly, nhật ký
xoá tài khoản, sổ đồng ý, sổ sửa ngày sinh…) — chép y tệp nên mã bill / mã nhận điểm đã dùng vẫn đã dùng, mốc giờ hết hạn giữ nguyên (nghiệm thu 6).
Danh mục cần PIN (hạng, gói nạp, mệnh giá, kênh) chép được vì lượt này đã qua PIN chủ quán. `tb_da_gui`, `nv_tb_da_gui`: xem Q3.

## 4. Ước lượng
| File | Dòng (±) |
|---|---|
| `server/routes/backup.js` | +20 (chỉ nối; backup.js đã 590 dòng — LUAT §3) |
| `server/utils/khoiPhuc.js` | +80 (chế độ sổ tiền ở đây) |
| `server/utils/doiSoat.js` | +4 / −2 |
| `client/src/pages/Settings.jsx` | +45 |
| `client/dist/**` | build (sinh ra) |
| `cong_cu/thu_KHOIPHUC1.js` (nhanh) | ~380 |
| bài cũ sửa (mục 11.4) | ~25 |
| `cong_cu/thu_KHOIPHUC1_dien_tap.js` | ~170 |
| `kiem_tra_truoc_khi_giao.js` | +3 (chỉ THÊM dòng chạy bài) |
| `viec/KHOIPHUC-1/dot_bien.py` | ~60 |
| **Tổng** | **~800** (ngân sách ~700, trần 1.200 — vượt ~100 vì thêm ca của mục 11) |
Không bước nâng cấp CSDL, không thư viện mới, không đụng `/api/kh`, không sửa `bat_bien.js`.

## 5. Ca thử ↔ nghiệm thu (bài nhanh `thu_KHOIPHUC1.js`, khuôn `thu_SAOLUU2.js`: route backup thật, kho tạm, máy A nhỏ dựng bằng SQL khớp bất biến)
| Ca | Nghiệm thu | Mong |
|---|---|---|
| T1 máy trống + tệp đủ (có PIN); máy B có sẵn ví số dư 0 | 1, 3, 4, K5 | 200; mọi bảng chép BẰNG nguồn (băm từng bảng); `kiemSo` 0 lệch |
| T2 máy có 1 đơn | 1 | 400 `KHOI_PHUC_TRANG_TIEN_BI_CHAN` + lời "Máy đang có dữ liệu bán hàng…"; băm kho không đổi |
| T3a 0 đơn, 1 dòng sổ ví · T3b 0 đơn 0 sổ, 1 ví số dư ≠ 0 · T3c chỉ 1 dòng điểm | 1 | mỗi vế một ca → 400, kho không đổi (K3: mỗi ca chỉ vi phạm một vế) |
| T4 quản lý · nhân viên | 2 | 403 ở xem trước và khôi phục |
| T5 thiếu PIN · sai PIN · chưa đặt PIN | 2 | 400 `PIN_CHU_QUAN_SAI` / `CHUA_CO_PIN_CHU_QUAN` (đúng cổng PIN — không phải 401/403, xem Q-ghi chú); kho không đổi |
| T6 tệp có 1 dòng sổ ví sửa tay lệch số dư | 4 | 400 `KHOI_PHUC_SO_LECH`, có `I4` trong danh sách; máy vẫn trống (băm) |
| T6b một dòng hỏng (khoá trùng) ở trang tiền | 3 | 400 `KHOI_PHUC_DONG_HONG` nêu trang + dòng + lý do; kho không đổi |
| T7 tệp cũ trước GIO-VN-1 (giờ đuôi Z ở đơn + sổ ví) | 4, 6 | giờ thành `YYYY-MM-DDTHH:mm:ss` +7 như bước 012; kiểm sổ đạt |
| T8 khôi phục 2 lần liên tiếp | 1 | lần 1 200, lần 2 400 |
| T9 đua: 2 lần bấm cùng lúc | 1, 3 | đúng một 200 (lần kia 400 hoặc 409), số dòng = tệp (không nhân đôi) |
| T10 móc trước giao dịch chèn 1 đơn (sau xem trước, trước câu đầu giao dịch) | 1 | 400 — chứng minh đo TRONG giao dịch |
| T11 K5: tệp chỉ danh mục, máy đang bán, không PIN | K5 | 200 như hôm nay; đơn / ví giữ nguyên |
| T11b K5: tệp có trang tiền, máy đang bán, không PIN | K5 | 400 `KHOI_PHUC_TRANG_TIEN_BI_CHAN` như hôm nay (không hỏi PIN trước) — xem mục 6 |
| T12 xem trước máy trống | 5 | `tom_tat` = số TÍNH TAY: số dòng, tổng ví, tổng điểm, số đơn, ngày đơn cuối, ngày sao lưu |
| T12b xem trước máy có dữ liệu | 5, 1 | 400 cùng lời |
| T13 trang LUÔN BỎ có dòng trong tệp | 6 | `skipped` + mã; PIN của máy B vẫn đúng PIN cũ; không chặn cả tệp |
| T14 khách đã xoá (nhật ký XOA + dòng khách `XOA-`) | 6 | chép xong vẫn ẩn danh; nhật ký xoá chép theo |
| T15 mã bill đã dùng trong tệp | 6 | sau khôi phục vẫn `claimed_at` / `diem_nhan_luc` như tệp |
| T16 đọc ví / điểm bằng hàm của `/api/kh` (`soDuVi`, `layDiemKhach`) sau khôi phục | 7 | bằng máy A; `git diff` `server/routes/kh/` rỗng |
| T17 nhật ký | 8 | đúng một dòng `pos_nhat_ky_cai_dat` có tên tệp + ngày đơn cuối, người = chủ quán; ca T6 (rollback) 0 dòng |

**Diễn tập `thu_KHOIPHUC1_dien_tap.js` (nghiệm thu 9)** — mỗi lượt `LUOT[k]` một tiến trình con (khuôn TACH-GL, A1 an toàn của `chay.js` chạy trước):
`main({ thuMuc })` → chạy các KB thật của lượt (máy A) → thêm dữ liệu giả lập chưa phủ qua route thật khi làm được (đơn App, giao, sàn, gift, làm lại —
cái nào route đòi dịch vụ ngoài thì chèn SQL và ghi rõ trong CHƯA KIỂM) → `kiemSo` trên A phải 0 lệch (gốc sạch; bẩn thì bài báo SẬP, không đổ cho
khôi phục) → `GET /export-all` → máy B trống (khuôn `dungMay`), đặt PIN → xem trước + khôi phục → `kiemSo` trên B 0 lệch + từng bảng được chép BẰNG A
(băm theo khoá) + bảng LUÔN BỎ giữ của B. Phép chốt phủ: mỗi bảng sổ tiền chính (đơn, sổ ví, ví, điểm, gói, voucher, đơn App, đơn sàn, gift, làm lại,
giao) phải có ≥ 1 dòng ở A — thiếu là ĐỎ (K3: không để diễn tập "đạt" trên bảng rỗng). Chạy ở `--day-du` cạnh giả lập.

**Hướng dẫn 5 bước** cho chủ quán (Cài đặt › Sao lưu) ghi vào `trang_thai.md` khi xong.

## 6. Luồng hợp lệ phải KHÔNG bị chặn (K5)
1. Khôi phục danh mục / cài đặt trên máy đang bán (tệp không trang tiền) — T11.
2. Tệp cũ có trang tiền mà chủ quán xoá các trang đó rồi khôi phục — đúng luồng 1 (T11).
3. Máy trống có ví số dư 0 (khách đăng ký trước, chưa nạp) — gộp vào T1.
4. Máy trống có danh mục / khách / kho mẫu — vẫn là máy trống (vị từ chỉ đếm sổ tiền) — T1 (máy B sau `initDatabase` có hạng, kênh, cài đặt gieo sẵn).
5. Tệp không có `_Metadata` / tệp GIO-VN-1 cũ — T7.
6. Thứ tự kiểm ở chế độ sổ tiền: owner → tệp → PIN → (máy trống trong giao dịch). Máy đang bán + tệp có trang tiền + KHÔNG gửi PIN → vẫn ra 400 "máy
   đang có dữ liệu" như hôm nay (đo xem trước, báo sớm) chứ không đòi PIN trước — để màn cũ không đổi lời với người đang bán (T11b).

## 7. Đường song song (K4)
- Hai cửa đọc tệp: `/preview-restore` và `/restore` — cùng `trangTien(wb)`, cùng `lapKeHoachBoKhoa(wb, { soTien })`, cùng `mayTrong`, cùng `tomTat`.
- Hai chỗ trả lời "máy có dữ liệu": xem trước (đo ngoài, báo sớm) và trong giao dịch — MỘT hàm dựng câu trả lời 400.
- `chanTrangTien` hôm nay được gọi ở 2 chỗ (505, 537) — đổi cả hai.
- Luật chỉ-đọc: `chiDoc` (Đối soát) và `kiemSo` (khôi phục) dùng chung `kiemChiDoc`.
- `/export/:table` (một bảng) cũng ra tệp có trang tiền — đi cùng luật, không đường riêng.
- `chayLaiAnDanh` giờ nhận cả bảng tiền trong danh sách vừa chép — rà `anDanh` (xoaTaiKhoan.js:155-) với bảng tiền; T14 canh.
- `sauKhi` cũ (ẩn danh + nhật ký) giữ nguyên thứ tự cho chế độ danh mục.

## 8. Đột biến dự kiến (`dot_bien.py`)
BV-TRONG (vị từ luôn trống) · VS-TRONG-NGOAI (đo trống bằng `query` ngoài giao dịch) · VS-TRONG-DON / VS-TRONG-SO-VI / VS-TRONG-SO-DU / VS-TRONG-DIEM (bỏ
từng vế) · BV-PIN · VS-PIN-QUAN-LY (cho quản lý) · BV-KIEM-SO · VS-KIEM-SO-SAU-COMMIT · VS-KIEM-SO-BO-I4 (lọc bỏ một bất biến) · BV-LUON-BO (chép
`pos_pin_chu_quan`) · VS-K5-DOI-PIN (đòi PIN cả khi tệp không trang tiền) · BV-NHAT-KY · VS-TOM-TAT (cộng sai) · BV-GIO-CU (`banCu` luôn false) ·
BV-DIEN-TAP-TIEN (bỏ trang tiền ở chế độ trống → diễn tập đỏ) · BV-TEP-DU (bỏ luật tệp toàn bộ → T18) · BV-KHACH-XOA (bỏ chặn khách đã xoá còn SĐT → T14b). Mỗi tên một dòng, có đối chứng.

## 9. Câu hỏi cho chủ quán (chờ duyệt)
**Q1 — Kiểm sổ chặt tới đâu?** Phiếu ghi "lệch một cái → huỷ". Nhưng nếu sổ thật hôm nay đã có dòng lệch cũ (màn Đối soát hiện "LỆCH CŨ" hay "CẦN XEM"),
thì tệp đêm mang y những dòng đó → khôi phục sẽ luôn bị huỷ, lúc Turso hỏng sẽ không dựng lại được.
- a) Chặn MỌI lệch (đúng chữ phiếu) — bạn mở Đối soát › Tháng (toàn sổ) hôm nay, nếu cả ba nhóm trống thì a là an toàn.
- b) Chỉ chặn nhóm ĐỎ như màn Đối soát; "LỆCH CŨ" / "CẦN XEM" vẫn khôi phục và liệt kê cho bạn xem (+~30 dòng, tách phần xếp nhóm của Đối soát).
- **Đề xuất: a** nếu Đối soát toàn sổ hôm nay trống; còn không thì b.

**Q2 — Đơn sàn và bất biến I6.** I6 chưa tính tiền sàn thu hộ (`san_tra`) — câu Q12 của KENH-1 đang chờ. Máy nào có một đơn sàn thì I6 lệch ⇒ khôi
phục sổ tiền luôn bị huỷ, và diễn tập "có đơn sàn, mọi bất biến đạt" không thể đạt trên nhánh này (việc này bị cấm sửa `bat_bien.js`).
**Đề xuất:** KHOIPHUC-1 gộp SAU khi I6 được sửa (Q12 / KENH-1b); trên nhánh này diễn tập để đơn sàn ở danh sách CHƯA KIỂM, chat thêm vào lúc ghép.

**Q3 — Danh sách bảng ở mục 3** (chép khi máy trống / luôn bỏ). Riêng hai chỗ cần bạn chốt:
- `tb_da_gui`, `nv_tb_da_gui` (sổ "tin đã gửi" — khoá chống gửi trùng): **đề xuất CHÉP** khi máy trống, để máy mới không gửi lại thông báo cũ cho khách.
- `pos_lenh_in` (hàng chờ in): **đề xuất BỎ** — lệnh in đang chờ trong tệp không tự in lại ở máy mới.

**Q4 — "Máy trống" chặt hơn phiếu một chút.** Phiếu đếm: đơn, dòng sổ ví, ví có số dư, dòng điểm. Một máy có thể đã phát voucher giới thiệu / bán gói /
gift mà chưa có đơn nào ghi tiền (hiếm). **Đề xuất:** thêm vào vị từ: voucher đã phát, gói khách, thẻ đã mua, gift card đã bán — có dòng nào là "máy có
dữ liệu". Không thêm thì giữ đúng 4 vế phiếu.

**Q5 — Làm tròn / tiền thừa chờ nhận (LAM-TRON-1) chưa có trên nhánh này** (bước 090 chưa vào main; nhánh không được kéo main). Code kiểm sổ lặp mọi bất
biến đang có nên I21 tự vào khi ghép. Nhưng ca "tiền thừa chờ nhận quá hạn trong tệp vẫn quá hạn" và "diễn tập có làm tròn" không viết được ở đây.
**Đề xuất:** máy viết đủ phần còn lại; hai ca đó ghi CHƯA KIỂM + bài thử mẫu để chat thêm lúc ghép main (hoặc phiếu nhỏ KHOIPHUC-1b sau LAM-TRON-1).

*Ghi chú (không cần trả lời):* "sai PIN → 401/403 như cổng PIN" — cổng PIN chủ quán hiện trả **400** `PIN_CHU_QUAN_SAI` (khoá → 423). Máy theo đúng
cổng có sẵn (phiếu ghi "như cổng PIN"), không đổi mã lỗi.

## 10. Rủi ro / chưa kiểm được trước
- Thời gian trên Turso: chép cả sổ (mỗi dòng một câu) + chạy ~19 bất biến trong MỘT giao dịch — Đối soát toàn sổ trên Render đã có lúc tới hàng chục giây.
  Máy mây không đo được Turso thật → ghi CHƯA KIỂM; diễn tập thật trên Replit (kho thử) là bước 5 của hướng dẫn.
- Bất biến chạy trong giao dịch ghi dùng `tx.query` không có hạn giờ từng câu như Đối soát — một câu treo giữ khoá ghi; chỉ chạy khi quán đóng cửa (chủ quán 31.10).

## 11. Sau soát kế hoạch (agent phụ chỉ đọc, 17.12) — đã sửa / thêm
1. **Chỉ nhận tệp "Sao lưu toàn bộ" ở chế độ sổ tiền** (lỗ agent bắt: tệp một bảng của `/export/:table` hay tệp bị xoá bớt trang làm sổ thiếu nửa —
   vd voucher / gift không có đơn — mà bất biến không thấy, và máy vẫn "trống" để khôi phục lần nữa). Luật: `_Metadata.tables` phải kê nhiều bảng (tệp
   một bảng kê đúng 1) và MỌI bảng tiền mà `_Metadata` kê và máy có thì trang của nó phải CÓ trong tệp (được trống). Sai → 400 `KHOI_PHUC_TEP_KHONG_DU`
   nêu trang thiếu. Ca T18 (tệp một bảng Đơn hàng) + T18b (tệp toàn bộ bị xoá trang "Voucher đã phát") → 400, kho không đổi.
2. **Nghiệm thu 6 — dòng "đang chờ" sống lại** (`backup.js:250, 257-258` chặn chính vì lý do này): `pos_yeu_cau` (yêu cầu chờ duyệt), `kho_lam_lai`
   (`cho_duyet`), `pos_phien_thanh_toan` (phiên QR chờ), `pos_ma_ahamove*`, `pos_viec_cai_dat` → đưa vào **Q6** dưới.
3. **Khách đã xoá trên bảng tiền** (`anDanh` ghi `pos_wallets.phone` UNIQUE, không chạy lại phần bỏ số dư — xoaTaiKhoan.js:44-52, 155-): ở chế độ sổ tiền
   tệp máy xuất đã ẩn danh sẵn nên `chayLaiAnDanh` không có gì làm. Tệp sửa tay đưa SĐT thật trở lại cho khách có trong nhật ký xoá của TỆP → **chặn**
   400 `KHOI_PHUC_KHACH_DA_XOA` (khoá, không sửa hộ) thay vì để `anDanh` viết lại sổ tiền. Ca T14b.
4. **Bài cũ đổi kết quả** (máy thử của các bài này không có đơn → xem trước thành 200 / khôi phục đòi PIN). Hành vi đổi theo phiếu ⇒ là bài SỬA thường
   (LUAT §6.8): mỗi bài đặt máy "có dữ liệu" (một đơn) trước ca chặn để ca giữ đúng nghĩa cũ; câu 400 mới GIỮ trường `bang` + mã cũ. Danh sách (máy chạy
   lại từng bài trên code mới để xác nhận trước khi sửa — §6.9): `thu_SAOLUU2.js` C3 (:244), E1 (:269) · `thu_P26b.js` F1–F4 (:616-634) · `thu_HANG1.js` S1
   · `thu_KHO1.js` J2b (:394) · `thu_THONGBAOPOS1.js` (:634).
5. **Thêm ca:** T6c dòng hỏng ở trang DANH MỤC đứng SAU các trang tiền đã chèn → không còn dòng tiền nào (tất cả hoặc không) · T13 mở rộng: chế độ sổ tiền
   vẫn bỏ trang tin ưu đãi + giữ khoá sao lưu tự động của máy B · T14 mở rộng: `phien_so` khách = tệp (token cũ của khách đã xoá không sống lại).
6. **Chú thích cũ phải sửa cùng code (K1):** `xoaTaiKhoan.js:294-295` ("bảng tiền không khôi phục bằng file"), `khoiPhuc.js:7`, `backup.js:430` ("không tên tệp").
7. **PIN kiểm TRƯỚC giao dịch** (bắt buộc: `kiemPinChuQuan` ghi bộ đếm bằng `run` ngoài — trong giao dịch sẽ tự chặn khoá ghi). Ghi rõ trong code.
8. **Trong giao dịch chỉ gọi bất biến** (bat_bien.js không `Promise.all` — đã grep); KHÔNG dùng lại hàm phụ của Đối soát (doiSoat.js 135, 157, 231, 425
   chạy song song).
9. **Giữ** phép chỉ-đọc `kiemChiDoc` dù agent đề xuất bỏ: bất biến chạy trong giao dịch GHI — một câu ghi lọt vào là sửa sổ ngay trong lượt khôi phục;
   khoá này rẻ (≈ 4 dòng) — "bịt bằng khoá" (C16). Bỏ `can_pin` (theo agent).
10. Không ảnh hưởng: cửa "Khôi phục" từng mục của Nhật ký Cài đặt (`nhatKyCaiDat.js` `choKhoiPhuc`) là đường khác, không đụng.

**Q6 — Việc "đang chờ" trong tệp** (yêu cầu chờ duyệt, lượt làm lại chờ duyệt, phiên QR chờ tiền). Ở máy mới, đó là việc đang dở lúc sao lưu; nhưng nếu
máy cũ đã duyệt sau giờ sao lưu thì duyệt lại ở máy mới = in / trừ kho lần hai.
- a) Chép y tệp (phiên QR và yêu cầu có hạn giờ nên tự hết hạn); hướng dẫn 5 bước dặn "xem lại việc đang chờ trước khi duyệt". 
- b) Chép, nhưng trang nào có dòng đang chờ thì chặn cả lượt (bạn xử lý tay trong tệp trước).
- **Đề xuất: a** — đơn giản, đúng "máy mới = sổ lúc sao lưu"; rủi ro chỉ ở việc làm SAU giờ sao lưu, mà phần đó đằng nào cũng mất cùng các đơn sau giờ đó.
