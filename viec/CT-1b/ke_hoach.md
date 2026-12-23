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
  TRỐNG (NULL được phép — `chuong-trinh.js:146`) → nhánh riêng miễn hết (hàm kia với NULL trả 0 = không miễn gì — `itemScopeDiscount.js:49`); **Q1 (chủ quán ĐỔI 22.12):** topping của
  đơn vị miễn cũng MIỄN — món + topping của đơn vị đó cộng lại tính trong giá tối đa; phần vượt khách trả, không giảm (dòng ly trả `max(0, ly − tối đa)`,
  phần tối đa còn lại phủ tiếp các dòng topping của ly theo thứ tự). Phần còn lại (cả topping của món người đi cùng) giá `Math.round(g * (100 − pt) / 100)` (số nguyên). Trả `gia_ct[i]`, `ct_phan[i]`, `tien_mien`, `tien_giam`.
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
| Topping / cỡ lớn trên món miễn | Topping miễn, ly + topping tính chung trong giá tối đa, vượt thì trả phần vượt (Q1 đổi 22.12); cỡ lớn miễn tới giá tối đa (Q2) | B7–B8 | `VS-CT-TOPPING-NGOAI-TOI-DA` (topping miễn hết không tính vào tối đa), `VS-CT-TOPPING-GIAM-PT` (topping giảm X% như bản cũ), `VS-CT-CO-LON-MIEN-HET` |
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

---

## 9. Khuôn chung — phần thêm (CHỜ DUYỆT — chỉ mục này; mục 1–8 chủ quán đã duyệt 22.12, Q1 đổi đã ghi vào 3.2)

**Lời thường:** cùng một danh sách chương trình ở Cài đặt, mỗi chương trình thêm: kiểu (hôm nay chỉ "Ưu đãi theo người"; combo làm ở COMBO-1), ảnh (bắt buộc),
"không thời hạn", kênh bán, và ba công tắc (cộng giảm hạng · tích điểm · cho voucher tiền). Học sinh giỏi / Sinh nhật đang có: ba công tắc TẮT = đúng hành vi
đã duyệt. App được thấy thêm ảnh, kiểu, kênh, ngày bắt đầu / kết thúc — vẫn KHÔNG thấy mức ưu đãi.

Đã đọc trong lượt này (K1): `server/utils/anhThe.js` (cả file — bảng ảnh, `gan`, `kemAnh`, `xoaTheoMa`, ghi / xoá chỉ `chi_chu_quan`), `server/nang_cap/074_anh_the_them.js`
(bảng `pos_anh_the_them` không CHECK loại — thêm loại không đổi bảng), `server/routes/kh/index.js:261–266` (`GET /chuong-trinh` gọi `dsCongKhai`),
`HOP_DONG_API_KH.md:3` (`PHIEN_BAN: 64`), `:34`, `:844–847`, `:1018` (khối JSON trường trả), `cong_cu/thu_GIOVANG1.js:453`, `thu_TANGTAY1.js:419`, `thu_DIEMHESO2.js:378`
(ba bài khoá đúng `PHIEN_BAN: 64`), `server/index.js:137` (router chương trình không có cổng chung — GET ảnh công khai được).

### 9.1 Cột thêm (bước 102, chỉ THÊM) — phương án A (chọn) / B

| Mục phiếu | A — chọn | B — không chọn |
|---|---|---|
| `kieu` | `TEXT NOT NULL DEFAULT 'nguoi'` ∈ `nguoi` · `combo`; CT-1b1 nhận `combo` → 400 `CT_KIEU_CHUA_LAM` (COMBO-1 mở) | — |
| `anh` | **không cột** — ảnh ở bảng `pos_anh_the_them` loại mới `'ct'` (khuôn ANH-THE-1: `anhThe.LOAI.ct` + `anhThe.gan(router, 'ct', …)` một dòng; danh sách đọc qua `kemAnh`) | cột BLOB trên `pos_chuong_trinh` — chép lại luật ảnh, vào Excel sao lưu (vỡ ô 32.767 ký tự) |
| `khong_thoi_han` | **không cột** — "không thời hạn" = `ket_thuc IS NULL` (đúng nghĩa vị từ "đang chạy" hiện có, `dsCongKhai`); API trả `khong_thoi_han: ket_thuc == null`, form có công tắc | cột riêng — hai nguồn cho một ý (công tắc bật mà vẫn còn ngày kết thúc → lệch) |
| `kenh` | `TEXT NOT NULL DEFAULT 'quay'` ∈ `quay` · `app` · `ca_hai`; kiểu `nguoi` → máy chủ buộc `quay` (gửi khác → 400 `CT_SAI`) | — |
| `cong_hang` + % từng hạng | `cong_hang INTEGER DEFAULT 0` + `hang_pt TEXT` (JSON `{ "<id hạng>": % }`, 0–90 — cùng trần `tiLeHangMon`); hạng chưa có ô → 0 % (hạng do chủ quán thêm / xoá — LUAT ràng buộc 6) | bảng con `pos_chuong_trinh_hang` — thêm một bảng + câu JOIN cho một danh sách ≤ vài dòng |
| `tich_diem`, `cho_voucher` | `INTEGER NOT NULL DEFAULT 0` | — |

Mọi cột mới DEFAULT về hành vi đã duyệt (cả ba công tắc 0, `kenh 'quay'`, `kieu 'nguoi'`) → chương trình cũ không đổi gì. `pos_don_ct` và `ct_chup` của phiên chép thêm
`cong_hang`, `hang_pt` (chỉ % của hạng khách lúc bán), `tich_diem`, `cho_voucher` (bản chụp — Q9 đã duyệt).

### 9.2 Ba công tắc chạy với kiểu `nguoi` (thứ tự: chương trình → hạng → voucher tiền; Giờ vàng và đợt giảm giá luôn KHÔNG áp — luật a giữ)
- **Cách làm ngắn nhất (chọn):** sau `tinhChuongTrinh` (3.2), gọi `tinhUuDai` CÓ SẴN (`uuDai.js:26`, đầu vào `dong[] { unit_price, quantity, ti_le_hang }`, `ma`, `dungChung`, `vouchers`) với
  `unit_price = gia_ct[i]`, `ti_le_hang = cong_hang ? hang_pt[hạng khách] : 0`, `ma` / `vouchers` chỉ khi `cho_voucher` (đã lọc); khối Giờ vàng và đợt (`uuDai.js:74`) KHÔNG gọi. Hạng, mã, voucher, kẹp ≤ phần còn lại, voucher 0đ không tiêu (VOUCHER-3 6) — dùng lại
  nguyên đường đơn thường, không viết công thức hạng / voucher mới. (B: tự tính hạng + voucher trong `tinhChuongTrinh` — chép công thức, bỏ.)
- **Cộng giảm hạng** bật: giá dòng cuối = giá hạng trên `gia_ct` (món miễn 0đ vẫn 0đ; phần vượt giá tối đa của món miễn cũng được giảm hạng — "tính trên giá chương trình +
  tiền chênh", 10A). Khách không hạng / hạng hết hạn / hạng chưa có ô % → 0 %. Cột `tier_discount` của đơn ghi phần hạng (bill in dòng giảm hạng như đơn thường),
  `giam_ct` ghi phần chương trình — hai khoản tách. Đọc giá dòng: `giaDongDaTra` = `gia_ct != null ? (tier_unit_price ?? gia_ct) : (flash || tier || unit)`.
- **Tích điểm** bật: `donCoDiem` như đơn thường (có SĐT, đã thu); `tien_hang_diem` tính bằng `tienHangDiem` trên giá thật (`giaDongDaTra` — vì thế sửa `diemThat.js:45,108`
  nay là BẮT BUỘC, không còn chỉ phòng hờ); vãng lai: ô mã điểm trên bill + nhập mã bill có điểm. Tắt: như 3.3 (`tien_hang_diem = 0`). I8: đơn có `pos_don_ct.tich_diem = 0`
  đúng luật = 0 điểm; `= 1` theo luật điểm hiện tại.
- **Cho voucher tiền** bật: nhận mã / voucher loại TIỀN giảm CẢ ĐƠN. Loại % → 400 `CT_KHONG_VOUCHER_PT` (4A — không bao giờ); mã / voucher theo món (`discount_scope =
  'item'`, voucher có `dong`) → 400 `CT_MOT_UU_DAI` (đề xuất P3); voucher ship không thể có (đơn chương trình không giao — Q11). Tắt: mọi mã / voucher → `CT_MOT_UU_DAI`
  (Q10 đã duyệt). "Dùng chung với giá hạng": đơn chương trình luôn dùng chung (công tắc là ý chủ quán — đề xuất P4).

### 9.3 Ảnh bắt buộc
- Ghi / xoá ảnh: `PUT|DELETE /api/pos/chuong-trinh/:id/anh` (chỉ chủ quán — `chi_chu_quan`, như mọi ảnh thẻ); đọc công khai `GET /api/pos/chuong-trinh/anh/:id/:phienBan`.
  Danh sách Cài đặt, `/dang-chay` (nút quầy CT-1b2) và `/api/kh/chuong-trinh` trả `anh` (đường dẫn | null) qua `kemAnh`. Xoá chương trình → `xoaTheoMa` CÙNG giao dịch.
- Ảnh tải sau khi tạo (cần id) nên "bắt buộc" chặn ở chỗ BẬT: tạo / sửa mà kết quả `dang_bat = 1` khi chưa có ảnh → 400 `CT_THIEU_ANH`; xoá ảnh của chương trình
  đang bật → 400 `CT_THIEU_ANH` (tắt trước rồi xoá).
- **Đề xuất P1 — chương trình cũ đang bật mà chưa có ảnh:** chạy tiếp (quầy vẫn bán, App nhận `anh: null`) tới lần sửa kế tiếp — lần lưu đó phải có ảnh mới qua. Lý do: không
  tự tắt một chương trình khách đang dùng vì một ảnh; hai chương trình mẫu đang TẮT sẵn nên thực tế chỉ chạm chương trình chủ quán đã tự bật.
- Quản lý (`manage_promotions`, không `chi_chu_quan`) sửa được chương trình nhưng KHÔNG tải ảnh → không bật được chương trình chưa ảnh (chủ quán tải ảnh trước). Ghi rõ
  trên form.

### 9.4 Không thời hạn · kênh
- Form: công tắc "Không thời hạn" bật → gửi `ket_thuc: null` (ngày bắt đầu vẫn tuỳ chọn); tắt → bắt buộc có `ket_thuc` (400 `CT_SAI` nếu thiếu). Vị từ "đang chạy" không đổi.
- Kênh: kiểu `nguoi` luôn `quay` (máy chủ buộc); đơn App mang `chuong_trinh_id` vẫn `CT_CHI_TAI_QUAN` (3.3). App HIỆN mọi chương trình đang chạy kể cả `quay` — App tự
  in nhãn "Áp dụng tại quầy" theo `kenh`.

### 9.5 `/api/kh/chuong-trinh` — thêm trường (chỉ THÊM, không xoá / đổi tên)
`data[] { ma, ten, mo_ta, loai, dang_bat, kieu, kenh, anh, bat_dau, ket_thuc }` — `ket_thuc: null` = không thời hạn; `anh` đường dẫn tương đối như `/menu` (v21) hoặc `null`.
KHÔNG trả: miễn mấy món, %, giá tối đa, ba công tắc, % hạng, giới hạn lượt (giữ luật "không lộ mức ưu đãi" của v9). `HOP_DONG_API_KH.md`: bảng cửa `:34`, ghi chú
`:844`, khối JSON `:1018`, nhật ký cuối file, **`PHIEN_BAN: 65`**; sửa đúng dòng khoá `PHIEN_BAN` của `thu_GIOVANG1.js:453`, `thu_TANGTAY1.js:419`, `thu_DIEMHESO2.js:378`
(64 → 65, vẫn so BẰNG — LUAT §6.7) + `cong_cu/thu_HOPDONG_KH.js` nếu nó khoá danh sách trường. Thư cho App KH: chat viết (phiếu: App theo POS, chỉ dựng giao diện).
`server/thong_bao/mo.js:22` cũng gọi `dsCongKhai` — thêm trường không đổi cách nó dùng (đọc `ma`).

### 9.6 Đề xuất chờ duyệt (chỉ phần thêm)
| # | Câu | Đề xuất |
|---|---|---|
| P1 | Chương trình cũ đang bật chưa có ảnh | Chạy tiếp tới lần sửa kế tiếp (lần lưu đó phải có ảnh); không tự tắt (9.3) |
| P2 | Lưu "không thời hạn" | Không thêm cột — `ket_thuc` trống = không thời hạn (9.1) |
| P3 | "Cho voucher tiền" gồm mã / voucher theo MÓN không | **Không** — chỉ mã / voucher tiền giảm CẢ ĐƠN (theo món dễ rơi vào món miễn 0đ, mã bị tiêu mà không giảm) |
| P4 | Mã tiền có cài "không dùng chung với giá hạng" mà chương trình bật cả hạng lẫn voucher | Đơn chương trình luôn cộng dồn (hai công tắc là ý chủ quán cho chương trình này) |
| P5 | % hạng của chương trình | Mỗi hạng một ô 0–90 %; hạng thêm sau / chưa điền → 0 %; hạng bị xoá → ô bị bỏ qua |

### 9.7 Ca thử thêm (bài `cong_cu/thu_CT1b.js`)
| Ca | Nội dung |
|---|---|
| P1–P4 | công tắc hạng: tắt + khách Vàng → không hạng; bật, Vàng 5 % → giá cuối = round(`gia_ct` × 95 %) mỗi dòng, món miễn 0đ vẫn 0, phần vượt tối đa được giảm; hạng hết hạn → 0; hạng chưa có ô → 0; bill tách dòng hạng / dòng chương trình (`tier_discount`, `giam_ct`) |
| P5–P8 | tích điểm: tắt → 0 mọi đường (đã có ở D1–D6); bật → điểm = luật hiện tại trên tiền thật sau chương trình + hạng + voucher (số TÍNH TAY); vãng lai bật → ô mã điểm + nhập mã có điểm; I8 đúng cả hai nhánh (cài tay điểm cho đơn tắt → đỏ) |
| P9–P13 | voucher: tắt → `CT_MOT_UU_DAI`; bật + voucher tiền cả đơn → giảm trên phần sau hạng, voucher tiêu đúng số; voucher % → `CT_KHONG_VOUCHER_PT`; mã theo món → `CT_MOT_UU_DAI`; voucher lớn hơn phần còn lại (đơn 0đ sau miễn) → kẹp, voucher 0đ KHÔNG tiêu |
| P14 | màn hình tự gửi `cong_hang` / `hang_pt` / `tich_diem` / `cho_voucher` trong thân đơn → bỏ qua (theo cài đặt / bản chụp) |
| P15 | đổi công tắc / % hạng lúc phiên đang chờ → chốt theo bản chụp |
| P16–P20 | ảnh: bật chưa ảnh → `CT_THIEU_ANH`; tải ảnh rồi bật → qua; xoá ảnh khi đang bật → `CT_THIEU_ANH`; quản lý / nhân viên tải ảnh → 403; ảnh giả / quá 200 KB → 400 / 413 (khuôn sẵn); xoá chương trình → ảnh mất; chương trình cũ đang bật chưa ảnh vẫn bán được (P1), lần sửa kế tiếp đòi ảnh |
| P21–P23 | không thời hạn: `ket_thuc` null chạy cả ngày rất xa (2099); tắt công tắc mà thiếu `ket_thuc` → `CT_SAI`; `bat_dau` tương lai + không thời hạn → chưa chạy |
| P24–P25 | kênh: kiểu `nguoi` gửi `app` / `ca_hai` → `CT_SAI`; `combo` → `CT_KIEU_CHUA_LAM` |
| P26–P27 | `/api/kh/chuong-trinh`: đủ 10 trường (danh sách trắng, so BẰNG), không có trường mức ưu đãi / công tắc / % hạng; `PHIEN_BAN 65` + ba bài khoá 64 → 65 xanh; `thu_HOPDONG_KH.js` xanh |
| P28 | bước 102 trên kho có chương trình cũ: ba công tắc 0, `kenh 'quay'`, `kieu 'nguoi'`, hành vi đơn không đổi (chạy lại ca A/B/C trên kho nâng cấp) |

### 9.8 Bảng tình huống lỗi — phần thêm
| Chuyện gì xảy ra | Máy xử lý | Ca | Đột biến |
|---|---|---|---|
| Khách Vàng, công tắc hạng TẮT | Không hạng (như đã duyệt) | P1 | `BV-CT-HANG-BO-CONG-TAC` (áp hạng bất kể công tắc) |
| Công tắc hạng BẬT, % lấy nhầm `discount_percent` của hạng thay vì ô % của chương trình | Dùng `hang_pt` của chương trình | P2 | `VS-CT-HANG-LAY-PT-THE` |
| Hạng hết hạn / chưa có ô % | 0 % | P3–P4 | `VS-CT-HANG-HET-HAN-VAN-GIAM` |
| Tích điểm TẮT mà vẫn có điểm / BẬT mà 0 điểm | Theo công tắc; I8 đỏ khi lệch | P5–P8 | `BV-CT-DIEM-BO-CONG-TAC`, `VS-CT-DIEM-TREN-GIA-GOC` (điểm trên `unit_price` thay vì giá thật) |
| Voucher % lọt khi công tắc voucher bật | 400 `CT_KHONG_VOUCHER_PT` | P11 | `BV-CT-VOUCHER-PT-LOT` |
| Voucher tiền khi công tắc TẮT | 400 `CT_MOT_UU_DAI` | P9 | `BV-CT-VOUCHER-BO-CONG-TAC` |
| Voucher lớn hơn phần còn lại / đơn 0đ | Kẹp; voucher 0đ không tiêu | P13 | `VS-CT-VOUCHER-KHONG-KEP` |
| Màn hình tự khai công tắc / % hạng | Bỏ qua | P14 | `BV-CT-DOC-CONG-TAC-MAN-HINH` |
| Đổi công tắc lúc phiên chờ | Bản chụp | P15 | `BV-CT-CHUP-THIEU-CONG-TAC` |
| Bật chương trình chưa ảnh / xoá ảnh khi đang bật | 400 `CT_THIEU_ANH` | P16, P18 | `BV-CT-BO-KIEM-ANH`, `VS-CT-XOA-ANH-KHI-BAT` |
| Người không phải chủ quán tải ảnh | 403 | P19 | `BV-CT-ANH-QUYEN` |
| Không thời hạn | `ket_thuc` null = chạy tới khi tắt; tắt công tắc phải có ngày | P21–P23 | `VS-CT-KHONG-HAN-VAN-HET`, `BV-CT-THIEU-NGAY-KET-THUC` |
| Kiểu `nguoi` khai bán trên App | 400 `CT_SAI`; đơn App vẫn `CT_CHI_TAI_QUAN` | P24, N1 | `BV-CT-NGUOI-CHO-APP` |
| `/api/kh` lộ mức ưu đãi / công tắc | Danh sách trắng 10 trường | P26 | `VS-CT-KH-LO-UU-DAI` |
| Hợp đồng không tăng `PHIEN_BAN` | Bài hợp đồng + ba bài khoá đỏ | P27 | (cổng — không đột biến code) |

### 9.9 Ngân sách sau phần thêm
CT-1b1 ≈ **1.200 dòng** (code ~520 · bài thử ~620 · hợp đồng ~40 · form `ChuongTrinh.jsx` +80 trong đó) — chạm trần phiếu (1.000–1.200). Phương án giảm nếu chủ quán muốn:
dời phần ảnh của form (nút tải ảnh) sang CT-1b2 — KHÔNG chọn, vì "bắt buộc có ảnh mới bật" thì form phải tải được ảnh, không thì chủ quán không bật được chương trình nào.
Phạm vi file thêm (đều trong Phạm vi phiếu): `server/utils/anhThe.js`, `server/routes/kh/index.js`, `HOP_DONG_API_KH.md`, `cong_cu/thu_HOPDONG_KH.js`,
`cong_cu/thu_GIOVANG1.js`, `cong_cu/thu_TANGTAY1.js`, `cong_cu/thu_DIEMHESO2.js`.

---

## 10. Công tắc món "Không cho vào các chương trình khuyến mãi khác" (P6 A — chủ quán duyệt 23.12, làm luôn trong CT-1b1, không chờ duyệt lại)

Đã đọc trong lượt này (K1): `client/src/pages/Kho/SanPham.jsx:296–300` (công tắc "Đang bán" `kho-cong-tac`, `doi({ is_active })`), `server/kho/mon.js:71`
(đọc `is_active` từ thân — `[0,1].includes(Number(..))`), `:116–120` (`ghiMon` — chỗ duy nhất ghi món đã có), `:163–165` (INSERT món mới), `:249` (danh sách
trường của sửa loạt — KHÔNG thêm: công tắc chỉ ở form món, đúng Phạm vi "chỉ đúng chỗ công tắc").

- **Cột:** `pos_products.khong_vao_ct INTEGER NOT NULL DEFAULT 0` — cùng bước 102 (một bước cho cả việc, chỉ THÊM). Mặc định 0 = mọi món như hôm nay.
- **Máy chủ ghi:** `server/kho/mon.js` `kiemMon` — cạnh dòng 71: `if ('khong_vao_ct' in b) doi.khong_vao_ct = [0,1].includes(Number(b.khong_vao_ct)) ? Number(..) : null`
  (null → `LOI_YEU_CAU` 400 qua dòng 72, như `is_active`); INSERT món mới (`:163`) nhận cột (thiếu = 0). Nhật ký sửa món: CHƯA ĐỌC cách `ghiMon` ghi nhật ký từng cột
  (`:15` nạp `nhatKyCaiDat`, `:371` ghi nhật ký xoá) — đọc khi làm, cột mới đi cùng đường ghi nhật ký của `is_active`. Quyền: đúng quyền sửa món hiện có.
- **Form:** `SanPham.jsx` — công tắc ngay DƯỚI "Đang bán", chữ đúng nguyên văn chủ quán: **"Không cho vào các chương trình khuyến mãi khác"** (dòng nhỏ: "Bật = món luôn
  tính giá thường trong mọi chương trình"). ~6 dòng.
- **Chương trình:** `tinhChuongTrinh` đọc `khong_vao_ct` từ món MÁY CHỦ tra (không từ thân đơn): món bật → giá dòng = giá thường (không miễn, không giảm X%; `gia_ct = unit`,
  `ct_phan = 'thuong'`), không được làm "món đầu hợp lệ" (chọn món đó làm phần miễn → 400 `CT_MON_DAU_KHONG_HOP_LE` "Món này không áp dụng chương trình"). Topping
  của món bật: theo món cha (giá thường). Giảm hạng nếu chương trình bật "Cộng giảm hạng" vẫn áp (phiếu: "giảm theo hạng vẫn áp như cũ"); Giờ vàng / đợt không đổi
  (đơn chương trình vốn không áp — mục 3).
- **Danh sách món được miễn** (form Cài đặt › Chương trình, chọn nhóm / món) và nút chọn món miễn ở quầy (CT-1b2): bỏ món bật. `/chuong-trinh/dang-chay` trả danh sách
  mã món bị loại để màn quầy làm mờ (máy chủ vẫn chặn — màn hình chỉ hiển thị).
- **Ca thử thêm** (`thu_CT1b.js`): Q1 món bật trong giỏ chương trình → giá thường, phần còn lại vẫn giảm X%; Q2 chọn món bật làm món miễn → `CT_MON_DAU_KHONG_HOP_LE`;
  Q3 thân đơn tự khai `khong_vao_ct: 0` cho món bật → vẫn giá thường; Q4 bước 102 → mọi món cũ 0; Q5 lưu món: bật / tắt qua `/kho/mon` ghi đúng, giá trị lạ → 400;
  Q6 đơn THƯỜNG có món bật: giá hạng / Giờ vàng / đợt không đổi (đối chứng — K5); Q7 món bật được nhóm được miễn liệt kê → vẫn không miễn.
- **Đột biến:** `BV-CT-BO-KIEM-KHONG-VAO-CT` (tinhChuongTrinh bỏ kiểm cột) · `VS-CT-KHONG-VAO-CT-CHI-CHAN-MIEN` (chỉ chặn làm món miễn, vẫn giảm X%) ·
  `VS-CT-KHONG-VAO-CT-DOC-THAN` (đọc cột từ thân đơn) · `BV-KHO-BO-GHI-KHONG-VAO-CT` (mon.js không ghi cột).
- **Đơn thường không đổi:** cột chỉ đọc trong `tinhChuongTrinh`; không đụng `banGia`, Giờ vàng, đợt, hạng (Q6 khoá).
- **Ngân sách:** +~110 dòng (code ~30 · ca thử ~80) → CT-1b1 ≈ 1.310 dòng, trong trần chủ quán cho phép ~1.350.
