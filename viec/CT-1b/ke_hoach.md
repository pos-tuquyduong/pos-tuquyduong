# CT-1b — kế hoạch (CHỜ DUYỆT)

**Lời thường trước:** quầy sẽ có nút riêng cho mỗi chương trình đang bật (Học sinh giỏi, Sinh nhật…). Mọi con số (miễn món nào, giảm bao nhiêu,
còn lượt không) do **máy chủ** tính lại — màn hình chỉ gửi "chương trình số mấy + giỏ + đã xem giấy tờ". Đơn chương trình không tích điểm, không cộng
thêm ưu đãi nào khác, hoàn tiền theo đúng số khách đã trả từng món (món miễn hoàn 0đ), Đối soát có một dòng mỗi chương trình.
**Bạn cần làm:** đọc mục 1 (chia việc) và mục 2 (15 chỗ phiếu chưa chốt — mỗi chỗ mình đã đề xuất sẵn), trả lời "đồng ý" hoặc sửa từng số.

Đã đọc trong lượt này (K1): `server/routes/orders.js` 219–1582 (taoDon / taoDonGoc), `server/utils/giuCho.js` (cả file), `server/utils/uuDai.js`
(cả file), `server/routes/chuong-trinh.js` (cả file), `server/nang_cap/017_chuong_trinh.js`, `server/utils/tienDaTra.js` 1–80, `server/utils/diemThat.js`
1–108, `server/routes/hoaDon.js` 72–112, `server/utils/doiSoat.js` 1–62 + 195–262, `cong_cu/gia_lap/bat_bien.js` 1–60 + 140–215, `server/routes/backup.js`
236–282, `server/hoan/tinh.js`, `server/utils/itemScopeDiscount.js`, `QUYET_DINH_CHU_QUAN.md` 140–191. Phía màn hình (agent phụ đọc, mình kiểm lại các dòng
đánh dấu ✔): `client/src/pages/BanHang/BanHangMoi.jsx` (705 dòng; giỏ `gio` :68, thu chỉ qua phiên :400–414, khoá nút thu theo `coSo` :244 / `nutThuSang`
tinh.js:392), `client/src/pages/BanHang/tinh.js` ✔ 104–106 (dòng giỏ có `nhom: s.category`), `client/src/utils/hoaDon.js` ✔ 18–23 (`KHONG_AN`), ✔ 46–67
(`CHU_MAC_DINH`, `NHOM_CHU`), `server/routes/hoaDon.js` ✔ 26–31 (`KHONG_AN_DUOC` — bản chép phía máy chủ), `ban_mau_pos/DAC_TA.md` ✔ 210–216 (432 phép).

---

## 1. Chia việc (Ngân sách phiếu: ~1.000–1.200 dòng gồm bài thử)

Ước lượng trọn gói: máy chủ + bài thử ≈ **900 dòng**, màn hình + bản mẫu + bill + Cài đặt hoá đơn ≈ **600 dòng** → ~1.500, **vượt** ngân sách.

| | CT-1b1 — **phiếu này làm** | CT-1b2 — phiếu riêng (chat soạn sau khi CT-1b1 gộp) |
|---|---|---|
| Nội dung | tính tiền ở máy chủ (đơn quầy + mọi phiên), thứ tự món đầu, lượt theo SĐT + kỳ, điểm 0, hoàn / đền theo số đã trả, Đối soát (dòng + bất biến), bước 102, Cài đặt › Chương trình (3 ô mới + gộp 2 ô %; form `ChuongTrinh.jsx` phải đổi CÙNG lúc vì máy chủ đổi trường), cửa đọc chương trình cho nhân viên, dữ liệu bill phía máy chủ | bản mẫu `ban_mau_pos/` + `DAC_TA.md` TRƯỚC, nút chương trình + giỏ 2 phần + khoá Thanh toán ở `BanHangMoi.jsx`, bill (`client/src/utils/hoaDon.js`, `InvoicePreview.jsx`), nhóm chữ "Chương trình đặc biệt" ở In bill & tem (`KHONG_AN` cả hai bản), ghi chú thử tay |
| Nghiệm thu phủ | 1, 2, 3, 4, 5, 6, 8 (phần Cài đặt chương trình), 9 | 7, 8 (phần hoá đơn), 10 |
| Ước lượng | ~900 (code ~430 · bài thử ~470) | ~600 |

Lý do chia đúng chỗ này: CT-1b1 xong là đường tiền đã khoá ở máy chủ (quầy chưa có nút nên **chưa ai bán được** đơn chương trình — không có rủi ro tiền
giữa hai phiếu); CT-1b2 chỉ là giao diện gọi vào cửa đã có. **Phương án B** (làm trọn trong một phiếu) — một PR ~1.500 dòng, soát độc lập khó, vượt ngân sách;
không chọn.

---

## 2. Chỗ phiếu chưa chốt — đề xuất để chủ quán duyệt cùng kế hoạch

| # | Câu | Đề xuất của mình |
|---|---|---|
| Q1 | Topping trên món miễn | **Tính tiền, giảm X% như món còn lại** — một luật: mọi dòng không phải phần miễn đều giảm X% (Sinh nhật: X = 50 → topping cũng 50%). |
| Q2 | Cỡ lớn trên món miễn | Món hợp lệ xét theo **giá cỡ Thường ≤ giá tối đa**; cỡ lớn vẫn được chọn, **miễn tới giá tối đa**, phần vượt khách trả đủ (không giảm). Chương trình không đặt giá tối đa → cỡ nào cũng miễn hết. |
| Q3 | Huỷ đơn có trả lượt không | **Huỷ cả đơn → trả lượt.** Hoàn tiền (một phần hay hết), đền món → **không** trả lượt. |
| Q4 | Dữ liệu cũ có CẢ hai ô % > 0 | Ô gộp lấy `giam_con_lai_pt` và **tắt chương trình đó** (`dang_bat = 0`) + ghi Phát hiện, để chủ quán xem lại rồi bật. Chỉ một ô > 0 → lấy ô đó, giữ trạng thái bật. Hai chương trình mẫu: Học sinh giỏi (0, 50) → 50; Sinh nhật (50, 0) → 50. |
| Q5 | Kỳ "năm học" | **01.09 → 31.08** năm sau (ngày trong tháng 1–8 thuộc năm học bắt đầu năm trước). Kỳ "mỗi khách" = một lần trọn đời mỗi chương trình; "ngày" = ngày VN; "năm" = năm dương lịch. |
| Q6 | Sinh nhật — "ĐÚNG ngày" (sổ quyết định 01–02.11, luật 29/02 ghi 06.11 cho CT-1b) | Chương trình loại `sinh_nhat`: đơn có SĐT **và** hồ sơ khách đã có ngày sinh → máy chủ kiểm hôm nay là sinh nhật (sinh 29/02, năm thường → 28/02), sai → từ chối `CT_KHONG_DUNG_NGAY_SINH`. Không SĐT / chưa có ngày sinh → dựa vào "Đã xem căn cước" của nhân viên. |
| Q7 | Chương trình không chọn nhóm / món được miễn | **Mọi món thường** đều hợp lệ (không gồm topping bán riêng). Nhóm = nhóm món của thực đơn (`pos_nhom_mon.ma` = `category` món — cùng nhóm với tab ở màn Bán hàng). |
| Q8 | Phiên chuyển khoản / màn khách đang chờ có giữ lượt không | **Có** (cùng khuôn voucher Q16): lượt đã dùng = đơn chưa huỷ + phiên đang chờ còn hạn. Hai quầy cùng lượt cuối → quầy sau không tạo được phiên. |
| Q9 | Chủ quán sửa / tắt chương trình lúc phiên đang chờ | Phiên **chụp** cài đặt chương trình lúc tạo; chốt phiên tính theo bản chụp (khách đã thấy giá đó, có thể đã chuyển tiền) — cùng khuôn Giờ vàng Q4. Lượt vẫn kiểm lúc chốt (đã giữ ở Q8 nên chỉ hỏng khi phiên quá hạn). |
| Q10 | Đơn chương trình mà màn hình vẫn gửi mã giảm / voucher | Từ chối `CT_MOT_UU_DAI` (màn hình CT-1b2 ẩn ô mã khi bật chương trình). Giá hạng, Giờ vàng, đợt giảm giá **tự bỏ** (không báo lỗi). |
| Q11 | Đơn chương trình gộp thẻ hạng / gói / nạp / gift / đơn giao | Từ chối `CT_KHONG_GOP` ("Đơn chương trình chỉ gồm món tại quán"). Đơn App (kênh App) → `CT_CHI_TAI_QUAN` (luật d). |
| Q12 | 8 dòng chữ bill (CT-1b2, ghi sẵn để duyệt một lần) | `ct_o` "CHƯƠNG TRÌNH: {ten_ct}" · `ct_da_xem` "Đã xem {giay_to} · NV {nv}" · `ct_tieu_de_mien` "{nguoi} — MIỄN {so} MÓN" · `ct_tieu_de_giam` "NGƯỜI ĐI CÙNG — GIẢM {pt}%" · `ct_tieu_de_ca_don` "GIẢM {pt}% CẢ ĐƠN" · `ct_dong_mien` "Miễn {so} món ({nguoi})" · `ct_dong_giam` "Giảm {pt}% các món còn lại" · `ct_khong_diem` "ĐƠN CHƯƠNG TRÌNH — KHÔNG TÍCH ĐIỂM". Ẩn được CHỈ `ct_da_xem`, `ct_khong_diem`; 6 dòng còn lại vào `KHONG_AN` (cả bản máy chủ `KHONG_AN_DUOC`). |
| Q13 | Đền khi CÙNG một món vừa có ly miễn vừa có ly giảm (vd 2 ly trà sữa) | **Giữ luật đền có sẵn** (`damages.js:223` trần mỗi lần theo giá ly CAO nhất cùng món; `:224` trần tổng = số đã trả các ly đó − đã đền): lần đền đầu trả giá đã giảm, lần sau còn 0đ — tổng không bao giờ vượt số khách đã trả. Món miễn đứng riêng (món khác) đền 0đ. Không sửa `damages.js`. |
| Q14 | Chốt muộn (xác nhận tay sau khi QR hết hạn — tiền khách ĐÃ về) mà lượt vừa hết | **Không chặn lượt ở chốt muộn**: khách đã trả theo giá chương trình, đơn vẫn ghi (dòng `pos_don_ct` ghi không điều kiện, nhật ký đơn ghi "vượt lượt — chốt muộn"). Chốt đúng hạn vẫn chặn đủ. |
| Q15 | Đơn chương trình là đơn ĐẦU của khách được giới thiệu — có thưởng người giới thiệu không (`gioiThieu.js:99`, đọc tiền thật, không đọc điểm) | **Có** (giữ nguyên: thưởng là của người giới thiệu, không phải ưu đãi thêm cho đơn này). Không sửa `gioiThieu.js`. |

---

## 3. Thiết kế CT-1b1 (phần phiếu này làm)

### 3.1 Dữ liệu — bước `server/nang_cap/102_chuong_trinh_don.js` (chỉ THÊM)
- `pos_chuong_trinh` thêm cột: `giam_pt INTEGER` (ô gộp, câu e = A), `mien_nhom TEXT` (JSON mảng mã nhóm), `mien_mon TEXT` (JSON mảng id món),
  `ten_nguoi TEXT` (vd "Học sinh"), `giay_to TEXT` (vd "giấy khen"). Chuyển dữ liệu cũ theo Q4 (sao lưu bảng trước — luật nâng cấp). Ô cũ giữ nguyên trong DB.
- Bảng mới `pos_don_ct` (MỘT dòng mỗi đơn chương trình — chỉ thêm): `order_id UNIQUE`, `chuong_trinh_id`, `ten_ct`, `ten_nguoi`, `giay_to`, `mien_so_mon`,
  `giam_pt`, `sdt` (NULL = không SĐT), `ky`, `da_xem_giay_to`, `nv`, `tien_mien`, `tien_giam`, `luc`. Ba việc một bảng: (1) sổ lượt (đếm + khoá đua),
  (2) chữ bill đúng lúc bán (in lại vẫn đúng dù chương trình đã đổi tên / xoá), (3) nguồn dòng Đối soát.
- `pos_orders` thêm `giam_ct INTEGER` (tổng tiền chương trình đã miễn + giảm của đơn; NULL = đơn thường) — `tinhGiam` (`hoaDon.js:112–117`) trừ riêng khoản này,
  không để nó rơi vào "giảm mã / quà" (bill, tóm tắt đơn App `donApp.js:493`, màn khách).
- `pos_order_items` thêm `gia_ct INTEGER` (giá một đơn vị khách trả sau chương trình; NULL = dòng không chương trình) + `ct_phan TEXT` ('mien' | 'giam').
- `pos_phien_thanh_toan` thêm `ct_chup TEXT` (JSON chụp cài đặt chương trình + kỳ lúc tạo phiên — Q8, Q9; SĐT KHÔNG để trong JSON — dùng cột `phone` có sẵn
  của phiên, cột này đã được ẩn danh khi khách xoá tài khoản `xoaTaiKhoan.js:56`). Chụp do MÁY CHỦ ghi, KHÔNG nằm trong `than`
  (thân phiên lấy từ màn hình — để trong đó thì `POST /orders` tự khai bản chụp được).
- `server/routes/backup.js`: `pos_don_ct` vào `BACKUP_TABLES` + `BANG_KHONG_KHOI_PHUC` (sổ lượt / tiền — file cũ không được xoá lượt đã dùng).
- `server/utils/xoaTaiKhoan.js` `BANG_AN_DANH` thêm `{ bang: 'pos_don_ct', sdt: ['sdt'] }` (LUAT §4 — SĐT không còn sau khi khách xoá tài khoản).
- `server/utils/nhatKyCaiDat.js` `TEN_COT` thêm nhãn 5 cột mới (bài T15a dò mọi cột bộ chụp đọc).

### 3.2 Quy tắc — `server/utils/chuongTrinh.js` (mới, ~120 dòng) + `server/utils/uuDai.js` (+~40)
- `docChuongTrinhChay(q, id, ngay)` — chương trình `dang_bat` và trong `bat_dau..ket_thuc` (CẢ ngày đầu / cuối, giờ VN — cùng vị từ `dsCongKhai`).
  `dsCongKhai` và `GET /chuong-trinh/dang-chay` (mới) gọi CHUNG vị từ này (K4: một vị từ "đang chạy").
- `kyCua(loaiKy, ngay)` — Q5. `laSinhNhat(ngaySinh, ngay)` — Q6 (29/02).
- `tinhChuongTrinh({ dong, ct })` trong **uuDai.js** (hàm thuần, chỗ gom mọi phép giảm): đi qua dòng món cha theo thứ tự giỏ, N đơn vị đầu là phần miễn —
  mỗi đơn vị phải hợp lệ (nhóm / món + giá cỡ Thường ≤ giá tối đa), không thì trả lỗi `CT_MON_DAU_KHONG_HOP_LE` kèm tên món; phần miễn trả
  `max(0, giá − giá tối đa)` dùng lại `computeItemDiscountAmount('fixed', giaToiDa, gia)` (itemScopeDiscount.js — hàm có sẵn của mã giảm 1 món); giá tối đa
  TRỐNG (NULL được phép — `chuong-trinh.js:146`) → nhánh riêng miễn hết (hàm kia với NULL trả 0 = không miễn gì — `itemScopeDiscount.js:49`); phần còn lại
  (kể cả topping — Q1) giá `Math.round(g * (100 − pt) / 100)` (số nguyên). Trả `gia_ct[i]`, `ct_phan[i]`, `tien_mien`, `tien_giam`.
- Dòng số lượng 2 mà chỉ miễn 1: **tách dòng ở máy chủ** trước vòng tra giá (1 đơn vị phần miễn + phần còn lại, topping đi theo từng nửa) — bill, hoàn, đền đọc
  từng dòng một giá, không phải chia giá trong một dòng.

### 3.3 Đường tạo đơn — `server/routes/orders.js` (+~60) + `server/utils/giuCho.js` (+~15) + `server/utils/manKhach.js` (+~2)
- Thân nhận thêm `chuong_trinh_id`, `da_xem_giay_to`; `giuCho.js` `TRUONG_DON` thêm hai trường (thân phiên = danh sách trắng).
- Chuỗi kiểm (trước vòng món): chương trình chạy (hoặc bản chụp của phiên) → `CT_KHONG_HOP_LE`; `can_xem_giay_to` mà `da_xem_giay_to !== true` →
  `CT_CHUA_XEM_GIAY_TO`; kênh App → `CT_CHI_TAI_QUAN`; gộp thẻ / gói / nạp / gift / giao → `CT_KHONG_GOP`; có mã / voucher → `CT_MOT_UU_DAI`; sinh nhật
  (Q6) → `CT_KHONG_DUNG_NGAY_SINH`. Mọi số tiền màn hình gửi (unit_price, %, số món miễn) **không đọc** — như mọi đơn.
- Đơn chương trình: `tier = null`, bỏ khối Giờ vàng, `dotMon` rỗng (luật a); tổng = Σ `gia_ct × số lượng`; `discount = discount_amount = tien_mien + tien_giam`;
  `tien_hang_diem = 0`, `donCoDiem = false` (→ mọi lối điểm 0 qua `tienTinhDiem` — đơn quầy, phiên, nhập mã bill `/nhan-diem`, ô mã trên bill; `diem_du_kien` = 0).
  Làm tròn tiền mặt, tiền thừa vào ví, ví + tiền mặt: KHÔNG đổi (chạy sau tổng như đơn thường).
- Trong giao dịch ghi đơn: `INSERT INTO pos_don_ct … SELECT … WHERE sdt IS NULL OR (đơn chương trình cùng id + sdt + kỳ, đơn chưa 'cancelled') + (phiên 'cho'
  còn hạn khác phiên này, cùng ct_chup id + sdt + kỳ) < gioi_han_so`, kiểm `changes === 1`, không thì rollback `CT_HET_LUOT` (luật §5: điều kiện chặn đua
  ngay trong câu ghi). Huỷ đơn (`status = 'cancelled'`) tự trả lượt — không thêm câu ghi nào ở đường huỷ (Q3). Xoá đơn (`DELETE /:id`, `orders.js:2169`) xoá luôn dòng
  `pos_don_ct` cùng khuôn các bảng con (`orders.js:2256–2266`) → lượt trả. Chốt muộn (`muon`): ghi `pos_don_ct` không điều kiện (Q14).
  Ghi `gia_ct` bằng `?? null` — KHÔNG theo khuôn `item.tier_unit_price || null` (`orders.js:1290`, 0 thành NULL).
  Đơn chương trình lấy từ gói: đã chặn sẵn ở cửa `taoDon` (`orders.js:221–223`, `GOI_TAM_DUNG`).
- `taoPhien`: trong giao dịch tạo phiên đếm lượt (cùng biểu thức — một hàm `sqlLuotDaDung`) → `CT_HET_LUOT`; ghi `ct_chup`. `chotPhien` và màn khách
  (`manKhach.js:176`) truyền `ctChup` của phiên vào `taoDon` (tham số phiên, như `taoLuc`).
- `tinh-thu` trả thêm `chuong_trinh: { id, ten, ten_nguoi, so_mien, pt, tien_mien, tien_giam }` và `items[].gia_ct`, `items[].ct_phan` (cho CT-1b2); `discount_amount`
  KHÔNG gồm tiền chương trình. Màn khách (`manKhach.js:202–203`) thêm MỘT dòng giảm mang tên chương trình (không gắn nhãn mã).

### 3.4 Hoàn / đền / điểm / App — đường song song đọc giá dòng (K4)
MỘT hàm `giaDongDaTra(d)` (`server/utils/tienDaTra.js`): `d.gia_ct != null ? gia_ct : (flash || tier || unit)`. Phía máy chủ thay ở **5 chỗ đọc** (grep
`flash_unit_price ||` ra 7 chỗ: 5 dưới đây + chỗ GHI `orders.js:1290` ở 3.3 + `client/src/pages/Orders.jsx:237` — gợi ý số đền ở màn Lịch sử, CT-1b2 dùng
`gia_ct` trả từ máy chủ):
`tienDaTra.js:19` (hoàn, huỷ có gói, đền — `damages.js:216` qua hàm này), `diemThat.js:45` + `:108` (đơn chương trình 0 điểm nên chỉ phòng hờ, vẫn thay để
hết đường lệch), `donApp.js:572` + `:574` (tóm tắt đơn trên App: món miễn hiện 0đ — chỉ đổi GIÁ TRỊ, không đổi trường → không tăng `PHIEN_BAN`).
Bill: `hoaDon.js:132, :160` đọc `tier_unit_price` cho giá hạng — đơn chương trình trả `gia_ct` + `ct_phan` riêng (không đi nhánh giá hạng); `dungHoaDon`
còn được gọi ở `hangDoiIn.js:240` và `dongHoaDon.js:61` (bill App) — cùng hàm nên tự có. Trọng tài `bat_bien.js:191` (`NULLIF`) chép riêng: I23 đọc `gia_ct` thẳng.
Hoàn có duyệt (`server/hoan/`) giữ trần = tổng khách đã trả (không theo dòng) — đơn chương trình tự đúng vì `total` đã là số khách trả.

### 3.5 Cài đặt chương trình — `server/routes/chuong-trinh.js` (+~40) + `client/src/pages/CaiDat/ChuongTrinh.jsx` (+~40) + `client/dist`
- Thêm 5 trường vào `kiemChuongTrinh` / `CAC_COT` (nhật ký Cài đặt chụp theo `CAC_COT` nên tự có); "ít nhất một ưu đãi" = `mien_so_mon > 0 || giam_pt > 0`.
  Giữ nhận `giam_ca_don_pt` / `giam_con_lai_pt` cũ? **Không** — form đổi cùng PR; máy chủ chỉ ghi ô gộp, ô cũ để nguyên.
- `GET /chuong-trinh/dang-chay` — chỉ `authenticate` (nhân viên bán được, không sửa được), trả cấu hình đủ cho màn hình (CT-1b2). Sửa / thêm / xoá vẫn
  `manage_promotions` → nhân viên 403.
- `GET /api/kh/chuong-trinh` **không đổi** (5 trường như cũ) → `HOP_DONG_API_KH.md` không đổi (nghiệm thu 9).

### 3.6 Đối soát + bất biến
- `doiSoat.js`: thêm một ô `ct` vào CÙNG câu với voucher / đợt (H2 khoá số câu): mỗi chương trình một dòng `{ id, ten, so_don, tien_mien, tien_giam }` của đơn
  còn tính doanh thu trong kỳ (ngày / tuần / tháng — màn chọn kỳ như các ô khác).
- `bat_bien.js`: **I8** — đơn có dòng `pos_don_ct` đúng luật = 0 điểm (như đơn nạp). **I23 (mới)** — mỗi đơn chương trình: Σ `gia_ct × số lượng` = `total` (± làm
  tròn: không — làm tròn nằm ở `lam_tron`), `tien_mien + tien_giam = subtotal − total`, `tien_hang_diem = 0`; dòng có `gia_ct` mà đơn không có `pos_don_ct` →
  lệch. `doiSoat.js` thêm `KHOA.I23` + `AP_DUNG_TU.I23 = null` (bảng mới, không dữ liệu cũ).

---

## 4. Ca thử ↔ Nghiệm thu (bài `cong_cu/thu_CT1b.js`, kho tạm; giả lập: `cong_cu/gia_lap/kich_ban.js` thêm một kịch bản đơn chương trình)

| Nghiệm thu | Ca | Nội dung |
|---|---|---|
| 1 | A1–A6 | màn hình gửi `unit_price` / `giam_pt` / `mien_so_mon` giả → tổng vẫn theo cài đặt; cùng giỏ: `POST /orders` tiền mặt = phiên tiền mặt = phiên QR = phiên trả tài khoản = màn khách = `tinh-thu` (một hàm) |
| 1 | A7–A9 | chương trình tắt / hết hạn (ngày cuối còn được, ngày sau thì không — ca ngay trên + ngay dưới) / đã xoá / id rác → `CT_KHONG_HOP_LE`; thiếu "đã xem" → `CT_CHUA_XEM_GIAY_TO`; chương trình không cần giấy tờ → qua (K5) |
| 2 | B1–B10 | món đầu sai nhóm; món đầu giá = tối đa (qua) / tối đa + 1 (chặn); giỏ 1 món miễn 1 (tổng 0đ, ghi được); 1 dòng SL 2 miễn 1 (tách 2 dòng, giá đúng); miễn 2 mà món thứ 2 sai → chặn; miễn 2 giỏ chỉ 1 món → qua; món hợp lệ đứng SAU món sai → vẫn chặn (thứ tự giỏ); topping trên món miễn (Q1); cỡ L trên món miễn (Q2); giá tối đa trống → cỡ L miễn hết (B9); luật (f): miễn 1, một người gọi 2 món → món 1 = 0đ, món 2 giảm X% (B10); giá 0 ghi `gia_ct = 0` chứ không NULL (đọc lại từ DB) |
| 3 | C1–C7 | hết lượt theo SĐT + kỳ; SĐT có khoảng trắng / dạng +84 cùng một lượt; không SĐT không giới hạn; hai đơn song song lượt cuối → một đơn (đột biến bỏ điều kiện → cả hai qua); huỷ đơn → lượt trả lại; hoàn một phần → không trả; phiên đang chờ giữ lượt (Q8); kỳ năm học 31.08 / 01.09 (Q5) |
| 4 | D1–D6 | đơn chương trình có SĐT: 0 điểm lúc bán, phiên, `diem_du_kien` 0; đơn vãng lai: nhập mã bill `/nhan-diem` 0 điểm, cửa App nhập mã bill (`server/routes/kh/nhapMaBill.js:48`) 0 điểm (thu nợ `pay-debt` không tới được — đơn quầy không ghi nợ, `orders.js:233–235`; phiên không mang nợ — `giuCho.js:196`), bill không ô mã điểm (ô tiền thừa vẫn có khi tròn lên); I8 đỏ khi cài tay điểm cho đơn chương trình |
| 5 | E1–E6 | đền món người đi cùng = giá đã giảm; đền món miễn (món khác) = 0đ; cùng món vừa miễn vừa giảm → lần 1 giá giảm, lần 2 = 0 (Q13); huỷ cả đơn hoàn đúng tiền đã trả (ví + tiền mặt); hoàn có duyệt trần = tổng đã trả; xoá đơn → dòng `pos_don_ct` mất, lượt trả |
| 6 | F1–F3 | Đối soát: một dòng mỗi chương trình đúng số đơn / tiền miễn / tiền giảm theo kỳ; đơn huỷ không tính; I23 đỏ khi sửa tay `gia_ct` hoặc thiếu `pos_don_ct`; số câu SQL đối soát không tăng (H2) |
| 8 | G1–G5 | Cài đặt: 3 ô mới + ô gộp lưu / đọc, nhật ký Cài đặt ghi đủ cột mới; nhân viên 403 khi sửa, 200 ở `/dang-chay`; bước 102: (0,50) → 50, (50,0) → 50, (30,50) → 50 + tắt; chạy 102 hai lần không đổi |
| 9 | H1 | `GET /api/kh/chuong-trinh` đúng 5 trường như CT-1a; bài `thu_HOPDONG_KH.js` xanh không sửa |
| (a) | I1–I5 | khách hạng Vàng → không giá hạng; Giờ vàng đang chạy → không áp; đợt giảm giá → không áp; có mã / voucher → `CT_MOT_UU_DAI`; gộp thẻ / giao → `CT_KHONG_GOP` |
| tiền mặt | J1–J3 | giảm 50% giá lẻ (12.345 → 6.173, so số TÍNH TAY), làm tròn tiền mặt + tiền thừa vào ví, ví một phần + tiền mặt — số tay |
| Q9 / Q14 | K1–K4 | tạo phiên → chủ quán đổi % / tắt / XOÁ chương trình → chốt theo bản chụp (tổng như lúc tạo); chốt muộn khi lượt đã hết → đơn vẫn ghi (Q14); `POST /orders` tự gửi `ct_chup` → bị bỏ qua |
| Q6 | L1–L3 | sinh nhật đúng ngày qua / sai ngày chặn / sinh 29.02 năm thường → 28.02 qua |
| sao lưu | M1–M2 | `pos_don_ct` trong `BACKUP_TABLES` + chặn khôi phục; chế độ sổ tiền (máy trống) chép `pos_don_ct` + cột mới, đơn chương trình đúng số tiền / 0 điểm |
| in lại | M3 | đổi tên / xoá chương trình sau khi bán → dữ liệu bill (`GET /hoa-don/:id`) vẫn mang tên, người, giấy tờ, NV lúc bán |
| bảo mật | N1–N3 | `chuong_trinh_id` kênh App bị từ chối ngay cả khi thân App mang trường đó; đơn chương trình không đi đường `POST /orders` trừ ví (cổng PIN cũ vẫn chạy); khách xoá tài khoản → `pos_don_ct.sdt` ẩn danh (N3) |
| tóm tắt / nhãn | O1–O2 | bill + tóm tắt App + màn khách: tiền chương trình KHÔNG nằm trong "giảm mã / quà" (`tinhGiam` trừ `giam_ct`); nhật ký Cài đặt có nhãn 5 cột mới (T15a xanh) |

**Luồng hợp lệ phải KHÔNG bị chặn (K5):** đơn thường không gửi `chuong_trinh_id` (mọi bài cũ xanh không sửa — giá hạng, Giờ vàng, đợt, mã, voucher, làm tròn y
nguyên); chương trình chỉ giảm % (Sinh nhật, miễn 0); chương trình không cần giấy tờ; không SĐT; giỏ ít món hơn số miễn; huỷ đơn chương trình; đền / hoàn đơn
chương trình; đơn chương trình tổng 0đ; đơn cũ (không `gia_ct`) hoàn / đền / điểm y như trước (ca hồi quy trên kho có đơn cũ).

**Đường song song phải canh:** 5 chỗ đọc giá dòng (3.4); 4 chỗ gọi `taoDon` chế độ tính (`giuCho.js:98`, `manKhach.js:176`, `donApp.js:260`, `orders.js:1681`) +
chốt (`giuCho.js:202`); vị từ "đang chạy" (`dsCongKhai` — cả `server/thong_bao/mo.js:22` — + `/dang-chay` + đơn); đếm lượt (đơn + phiên, một hàm); `KHONG_AN` hai bản (CT-1b2).

---

## 5. Bảng tình huống lỗi (luật chủ quán 19.12)

| Chuyện gì xảy ra | Máy xử lý thế nào | Ca khoá | Đột biến bắt |
|---|---|---|---|
| Màn hình gửi giá / % / số món miễn tự tính | Không đọc; giá tra DB, % và số món từ cài đặt (hoặc bản chụp phiên) | A1–A3 | `BV-CT-DOC-PT-MAN-HINH` (đọc `b.giam_pt`) |
| Gửi `chuong_trinh_id` của chương trình tắt / hết hạn / đã xoá | 400 `CT_KHONG_HOP_LE`, không ghi gì | A7–A8 | `BV-CT-BO-KIEM-DANG-BAT`, `VS-CT-KET-THUC-LECH-NGAY` (`<=` → `<`) |
| Thiếu "Đã xem giấy tờ" | 400 `CT_CHUA_XEM_GIAY_TO` | A9 | `BV-CT-BO-GIAY-TO` |
| Chủ quán sửa / tắt chương trình lúc phiên đang chờ | Chốt theo bản chụp lúc tạo phiên (Q9) | K1 | `BV-CT-CHOT-DOC-CAI-DAT-MOI` |
| `POST /orders` tự khai bản chụp | Bỏ qua (chụp chỉ đi qua tham số phiên) | K2 | `VS-CT-CHUP-TU-THAN` |
| Món đầu sai nhóm / quá giá tối đa | 400 `CT_MON_DAU_KHONG_HOP_LE` + tên món | B1–B2 | `BV-CT-BO-KIEM-MON-DAU`, `VS-CT-GIA-TOI-DA-SIET` (`≤` → `<`) |
| Giỏ chỉ 1 món (miễn 1) | Tổng 0đ, đơn ghi được, bill in | B3 | (luồng hợp lệ — `VS-CT-CHAN-TONG-0`) |
| 1 dòng số lượng 2, miễn 1 | Tách 2 dòng: 0đ + giảm X% | B4 | `VS-CT-DEM-DONG-KHONG-DEM-DON-VI` |
| Miễn 2 món mà chỉ 1 món hợp lệ | Chặn khi giỏ có món thứ 2 sai; giỏ chỉ 1 món thì qua | B5–B6 | `VS-CT-CHI-KIEM-MON-DAU-TIEN` |
| Topping / cỡ lớn trên món miễn | Topping giảm X% (Q1); cỡ lớn miễn tới giá tối đa (Q2) | B7–B8 | `VS-CT-TOPPING-MIEN-LUON`, `VS-CT-CO-LON-MIEN-HET` |
| Đơn chương trình + mã / voucher | 400 `CT_MOT_UU_DAI` | I4 | `BV-CT-BO-CHAN-MA` |
| … + khách hạng Vàng / Giờ vàng / đợt giảm giá | Tự bỏ, chỉ chương trình | I1–I3 | `BV-CT-BO-TAT-HANG`, `BV-CT-BO-TAT-GIO-VANG`, `BV-CT-BO-TAT-DOT` |
| Gộp thẻ / gói / nạp / gift / đơn giao | 400 `CT_KHONG_GOP` | I5 | `BV-CT-BO-CHAN-GOP` |
| Đơn App mang `chuong_trinh_id` | 400 `CT_CHI_TAI_QUAN` | N1 | `BV-CT-BO-CHAN-APP` |
| Giảm 50% giá lẻ, làm tròn tiền mặt, tiền thừa vào ví, ví + tiền mặt | Số nguyên đồng, làm tròn đơn vị trước khi nhân số lượng; làm tròn tiền mặt như cũ | J1–J3 | `VS-CT-PT-LAM-TRON-XUONG` (`floor`) |
| Hết lượt theo SĐT | 400 `CT_HET_LUOT` | C1 | `BV-CT-BO-DEM-LUOT` |
| Hai quầy cùng dùng lượt cuối một SĐT | Điều kiện trong câu ghi `pos_don_ct`, `changes`; một đơn qua, đơn kia rollback cả ví | C4 | `VS-CT-LUOT-KIEM-NGOAI-GIAO-DICH` |
| SĐT có khoảng trắng / +84 / không SĐT | `normalizePhone` một chỗ; không SĐT không đếm | C2–C3 | `VS-CT-SDT-THO` |
| Phiên chờ giữ lượt | Đếm cả phiên 'cho' còn hạn | C7 | `BV-CT-PHIEN-KHONG-GIU-LUOT` |
| Huỷ cả đơn | Lượt trả lại (đơn 'cancelled' không đếm) | C5 | `VS-CT-DEM-CA-DON-HUY` |
| Hoàn một phần / hoàn hết | Không trả lượt | C6 | `VS-CT-HOAN-TRA-LUOT` (loại cả 'refunded') |
| Đền món người đi cùng / món miễn | Trần = `gia_ct × SL` (món miễn 0đ) | E1–E2 | `BV-CT-GIA-DONG-BO-GIA-CT` |
| Huỷ cả đơn có ví + tiền mặt | Hoàn đúng tiền đã trả theo đường huỷ có sẵn | E3 | (hồi quy) |
| Điểm ở mọi đường | 0 (`tien_hang_diem = 0`, `donCoDiem = false`); I8 đỏ khi có điểm | D1–D5 | `BV-CT-DIEM-VAN-TINH`, `BV-CT-I8-BO-LUAT` |
| Sổ đơn chương trình lệch (sửa tay giá dòng, thiếu dòng sổ) | Đối soát đỏ (I23) | F2 | `BV-CT-I23-BO-PHEP` |
| Đối soát mỗi chương trình | Một dòng, đơn huỷ không tính, cùng câu SQL | F1, F3 | `VS-CT-DOI-SOAT-TINH-DON-HUY` |
| Nhân viên không quyền | Bán được (cửa `/dang-chay`), sửa 403 | G2 | `BV-CT-QUYEN-SUA`, `VS-CT-DANG-CHAY-CAN-QUYEN` |
| Chủ quán xoá hẳn chương trình lúc phiên đang chờ | Chốt theo bản chụp; bill đọc `pos_don_ct` | K3 | `BV-CT-CHOT-DOC-CAI-DAT-MOI` |
| Chốt muộn khi lượt đã hết | Đơn vẫn ghi, nhật ký đơn ghi vượt lượt (Q14) | K4 | `VS-CT-CHOT-MUON-VAN-CHAN` |
| Món miễn giá 0 ghi thành NULL (khuôn `|| null`) | Ghi `?? null`; đọc lại DB thấy 0 | B10 | `VS-CT-GHI-GIA-0-THANH-NULL` |
| Giá tối đa trống | Miễn hết | B9 | `VS-CT-TOI-DA-TRONG-KHONG-MIEN` |
| Xoá đơn chương trình | Xoá dòng `pos_don_ct`, lượt trả; I23 không thấy dòng mồ côi | E6 | `BV-CT-XOA-DON-SOT-SO-LUOT` |
| Khách xoá tài khoản | `pos_don_ct.sdt` ẩn danh | N3 | `BV-CT-XOA-TK-SOT-SDT` |
| Tiền chương trình hiện thành "giảm mã" trên bill / App / màn khách | `tinhGiam` tách `giam_ct` | O1 | `BV-CT-GIAM-LAN-VAO-MA` |
| Bấm In hai lần / mất mạng giữa chừng | Mã lượt bấm `ma_gui` của phiên + chốt lặp lại trả đơn cũ (đã có, KET-NOI-1); `pos_don_ct.order_id UNIQUE`, lượt ghi cùng giao dịch đơn | C4, A4 (gửi lại cùng mã) | `VS-CT-LUOT-SAU-COMMIT` (ghi lượt sau commit) |
| In lại bill | Dữ liệu chương trình đọc từ `pos_don_ct` (chữ lúc bán); dòng "IN LẠI · LẦN n" như cũ — phần vẽ ở CT-1b2 | M3 (dữ liệu bill sau khi đổi tên chương trình) | `BV-CT-BILL-DOC-CAI-DAT-MOI` |
| Dữ liệu cũ (0,50) / (50,0) / cả hai > 0 | Q4 | G3 | `BV-102-BO-GOP-PT`, `VS-102-HAI-PT-VAN-BAT` |
| Sao lưu → khôi phục | `pos_don_ct` chặn khôi phục vào máy đang bán, chép ở chế độ sổ tiền | M1–M2 | `BV-CT-SAO-LUU-KHOI-PHUC-DUOC` |
| Sinh nhật sai ngày / 29.02 | Q6 | L1–L3 | `BV-CT-BO-KIEM-NGAY-SINH`, `VS-CT-29-02-KHONG-LUI` |

Mỗi đột biến một dòng `('<tên>', …)` trong `viec/CT-1b/dot_bien.py`, chạy từng tên có đối chứng (bản chưa đột biến xanh) — luật K3.

---

## 6. Phạm vi file CT-1b1 (đều trong `## Phạm vi` của phiếu)
`server/nang_cap/102_chuong_trinh_don.js` (mới), `server/utils/chuongTrinh.js` (mới), `server/utils/uuDai.js`, `server/routes/orders.js`, `server/utils/giuCho.js`,
`server/utils/manKhach.js`, `server/utils/tienDaTra.js`, `server/utils/diemThat.js`, `server/utils/donApp.js`, `server/routes/chuong-trinh.js`, `server/routes/hoaDon.js`
(trả khối `chuong_trinh` + `gia_ct` dòng cho bill), `server/utils/doiSoat.js`, `server/routes/backup.js`, `server/utils/xoaTaiKhoan.js`, `server/utils/nhatKyCaiDat.js`, `server/routes/orders.js` (xoá đơn), `client/src/pages/CaiDat/ChuongTrinh.jsx` + `client/dist/`,
`cong_cu/thu_CT1b.js` (mới), `cong_cu/gia_lap/bat_bien.js`, `cong_cu/gia_lap/kich_ban.js`, bài cũ khoá danh sách trường của chương trình (`cong_cu/thu_CT1a.js` —
LUAT §6.7 nếu đỏ do thêm cột), `viec/CT-1b/**`. Không đụng `/api/kh`, `HOP_DONG_API_KH.md`, `kiem_tra_truoc_khi_giao.js` (trừ khi cần THÊM phép).

## 7. Rủi ro
- `orders.js` đã 2.289 dòng — phần chương trình đặt ở `utils/chuongTrinh.js` + `uuDai.js`, `orders.js` chỉ gọi (~60 dòng nối).
- Bài cũ khoá danh sách cột / số câu SQL (H2 đối soát, `thu_CT1a.js` 0f…) có thể đỏ vì thêm cột / bảng → sửa đúng danh sách theo LUAT §6.7, ghi `SỐ CA`.
- Turso: điều kiện đếm lượt nằm TRONG câu ghi (không dựa vào khoá ghi độc quyền của giao dịch) nên đúng cả khi kho không xếp hàng giao dịch.

## 8. Soát kế hoạch (agent phụ chỉ đọc, 21.12) — đã đưa vào kế hoạch
1. Phạm vi / Cấm: không ra ngoài. Thêm hai file trong `server/**`: `xoaTaiKhoan.js`, `nhatKyCaiDat.js`.
2. Cách ngắn hơn: không thấy; `gia_ct` là cần (giá 0 rơi về giá gốc qua `||`). Bắt được: giá tối đa trống với `computeItemDiscountAmount` = không miễn → nhánh riêng (B9).
3. Ca thiếu → đã thêm: luật (f) B10, giá tối đa trống B9, cửa App nhập mã bill D6, xoá đơn E6, xoá chương trình lúc phiên chờ K3, chốt muộn hết lượt K4 (Q14),
   đền cùng món miễn + giảm E3 (Q13). Đơn lấy từ gói: đã chặn sẵn ở cửa taoDon.
4. Đường song song → đã thêm: ghi `|| null` (`orders.js:1290`), `tinhGiam` lẫn tiền chương trình vào "mã" (bill / App / màn khách → cột `giam_ct`), xoá tài khoản
   (`pos_don_ct.sdt`; SĐT không để trong `ct_chup`), nhãn nhật ký Cài đặt, xoá đơn, `thong_bao/mo.js` gọi `dsCongKhai`, `gioiThieu.js` (Q15), `Orders.jsx:237` (CT-1b2).
   Báo cáo `/discounts` (`reports.js:333–382`) gộp tiền chương trình vào tổng giảm, không tách dòng — để CT-1b2 / việc sau (Đối soát đã có dòng riêng).
