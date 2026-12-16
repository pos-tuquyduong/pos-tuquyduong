# LAM-TRON-1 — Kế hoạch (ĐÃ DUYỆT 16.12 19:50 — làm phần 1a)

> **Chủ quán duyệt (phiếu `27111bc`, mục "Chủ quán DUYỆT kế hoạch") — thắng mọi chỗ khác trong file này:**
> - **Bỏ nút "Không cộng ví":** khách có SĐT trả tiền mặt LUÔN tròn lên, lẻ vào ví. `vaoVi` = đơn có SĐT (không cờ). Bỏ mọi ca / nhánh "Không cộng ví" ở mục
>   3, 4 (T1 `khong_cong_vi`), 6 (duyệt hoàn `refunds.js` đơn `cho` của khách có SĐT — không còn), 8 (nút ở ThuTien / BanHangMoi), 11 (ca "Không cộng ví",
>   ca `BILL_SDT_KHAC` của bill có SĐT chờ nhận). Trạng thái `cho` chỉ còn ở khách vãng lai.
> - X1–X14 theo đề xuất; X10: `cong_cu/gia_lap/**` đã vào Phạm vi + I21, đổi phép đếm loại ví 9 → 11 được phép.
> - **Phiếu này chỉ làm 1a** (mục 15): làm tròn + ví + bill + két + màn quầy / khách + huỷ / hoàn + đối soát + bỏ ô làm tròn giá hạng. Mục 5 (cửa
>   `nhap-ma-bill`, mã 8 số) và mục 9 (hợp đồng) là **LAM-TRON-1b**, phiếu riêng — 1a vẫn ghi `tien_le_trang_thai = 'cho'` cho vãng lai lẻ ≥ 501.
> - Bắt đầu code sau khi KENH-1a vào main và main đã được ghép vào nhánh (trang_thai.md Q1).

> Viết 16.12.2026 trên phiếu `7d38e2f` (gồm mục "Nhập mã voucher trong App — UI và logic chuẩn" của `024d808` + 7 điểm App KH). Số dòng đọc trong
> lượt này; sau khi KENH-1a gộp sẽ trôi — lúc làm `grep` lại. Đã qua MỘT vòng soát kế hoạch của agent phụ chỉ đọc (mục 14).

## 0. Nói ngắn cho chủ quán

**Việc này là gì:** khách trả tiền mặt thì quầy thu số tròn nghìn. Khách có tài khoản: luôn tròn LÊN, phần lẻ (1–999đ) vào ví ngay. Khách vãng lai:
lẻ 1–500đ quán bớt; lẻ 501–999đ tròn lên, phần dư là "tiền thừa chờ nhận". Bill có MỘT mã số (vd `4821 7730`) — khách nhập trong App › Nhập mã bill
trước giờ hết hạn in trên bill thì nhận cả điểm nhân lẫn tiền thừa. QR trên bill chỉ để tải App. Chuyển khoản / QR / ví: thu đúng số lẻ như cũ.

**Mình đề xuất làm thế nào (lời thường):**
1. Máy chủ có MỘT hàm làm tròn; quầy và màn khách chỉ hiện số, máy chủ tự tính lại lúc thu và lúc ghi đơn.
2. Đơn vẫn ghi "tổng tiền hàng" (42.750đ) như cũ; thêm 2 cột: số làm tròn (+250 / −250) và trạng thái phần tiền lẻ của khách
   (đã vào ví / chờ nhận / đã nhận / đã huỷ). Doanh thu, điểm, báo cáo bán hàng giữ y như cũ.
3. Két tiền mặt = số thật thu (43.000đ). Đối soát thêm dòng: làm tròn, tiền lẻ vào ví, tiền thừa chờ nhận / đã nhận / hết hạn.
4. Huỷ đơn: khách nhận lại đúng số đã trả — phần đã vào ví để nguyên trong ví, phần chờ nhận thì huỷ và trả bằng tiền mặt.
5. App có MỘT cửa mới "Nhập mã bill": nhận được gì thì cho cái đó (chỉ có tiền thừa mà không được điểm vẫn là thành công); bấm lại do mạng chập chờn
   không bao giờ cộng hai lần.

**Bạn cần làm gì:** đọc mục 12 (các câu X, mỗi câu mình đã ghi đề xuất) — đồng ý hết thì trả lời "duyệt theo đề xuất", khác thì ghi số câu + ý bạn.
Có 1 câu cần bạn THÊM vào Phạm vi phiếu (X10). Code chỉ bắt đầu sau khi KENH-1a gộp.

---

## 1. Chỗ code đã đọc (K1 — file:dòng)

| Chỗ | Đọc thấy |
|---|---|
| `server/routes/orders.js:214` `taoDon`, `:235` `taoDonGoc` | cửa chặn mọi lối tạo đơn; đường thẳng POST /orders chỉ tiền mặt |
| `orders.js:1094–1105` | `paymentSum` (TM+CK+ví+ví mẹ+nợ) = `total` ±1 → **giữ `cash_amount` = số CHƯA tròn** thì phép này + bất biến I6 không đổi |
| `orders.js:1122`, `utils/diemThat.js:12` | điểm tính trên tiền hàng / `cash_amount` → điểm không đổi |
| `orders.js:1465–1500` | mã bill sinh **NGOÀI** giao dịch đơn, `generateVoucherCode` (6 ký tự, `utils/voucherCode.js:10`), bỏ qua khi SĐT đã từng claim / nạp / gift |
| `orders.js:1841` `chiaHoan`, `hoanVi`; `:1896` `huyDonTrongGiaoDich` | huỷ hoàn `ví + ví mẹ + cash_amount + transfer_amount`; khách lẻ → `pos_hoan_tien_mat` |
| `orders.js:2116` DELETE | chủ quán xoá cứng: hoàn phần ví (không hoàn tiền mặt), xoá luôn dòng mã bill chưa dùng (≈ :2208) |
| `server/utils/giuCho.js:65/:104/:167/:180` | `taoPhien` (`conLai`), `chotPhien` (`cash_amount = con_lai`, `khachDua` mặc định `con_lai`) |
| `server/routes/thanh-toan.js:109` | chốt tiền mặt: `khachDua ≥ con_lai` |
| `server/routes/signup-codes.js` `nhanDiemMaBill` | trả lỗi SỚM (tắt nhân điểm, SĐT đã nhận, `tinhDiemNhanMa`: `DON_FLASH_KHONG_DIEM` / `TICH_DIEM_DANG_TAT` / `CAU_HINH_DIEM_SAI` / `DON_KHONG_DU_DIEM` / `KHONG_THEM_DIEM` — `utils/nhanDiem.js:31–43`); ròng ≤ 0 sau `truDiemHoan` → rollback cả lần nhận |
| `server/routes/kh/index.js:556–565` | `/nhan-ma-bill`, `/nhan-diem` qua `chanChuaDongY` + `giuLuotNhanMa` (`utils/maKhach.js:136`: ≤ 10 lần / SĐT / giờ, ≤ 30 / IP / giờ, chung các cửa nhận mã) |
| `server/routes/kh/loi.js:14` | `QUA_NHIEU_LAN` 429 — chưa có `thu_lai_sau` |
| `server/routes/kh/index.js:233` `GET /quan`, `:496` `GET /vi`, `:449` `GET /diem` | chỗ thêm cấu hình mã / câu lịch sử |
| `server/utils/tienDaTra.js:23` | `tra = min(tổng dòng, total − phí)` — trần đền / hoàn gói |
| `server/utils/doiSoat.js:132` `tienTheoSo`, `:170` đơn thử, `:226` `soSach` | két, đơn thử, sổ nạp / gift đều đọc `cash_amount` |
| `server/utils/donThu.js:87` | két đơn thử theo ngày |
| `server/routes/don-mo-rong.js:≈137` | đổi cách trả: chỉ CK → TM |
| `server/routes/refunds.js:166` | duyệt hoàn: hoàn phần ví, đơn → `refunded` |
| `server/routes/hoaDon.js:35` `dungThanhToan`, `:67` `dungMaNhanDiem` | dòng thanh toán; khách có SĐT → không in ô mã; lấy mã đầu theo id |
| `client/src/utils/hoaDon.js:18` (`KHONG_AN`), `:147` `duongQr`, `:251–265` ô mã | ô mã chỉ hiện khi `diem > 0 \|\| uu_dai`; QR bỏ được `?ma=` |
| `client/src/components/InvoicePreview.jsx:486–495`, `InvoicePrint.jsx:307`, `pages/Orders.jsx:641` | bill dự phòng + Lịch sử đơn hiện `cash_amount` |
| `server/routes/wallets.js:302` `LOAI_TINH_VAO_VI`; `cong_cu/gia_lap/bat_bien.js:20` (bản chép); `kiem_tra_truoc_khi_giao.js:741–745, 1143–1151` | 9 loại ví; phép S3 đòi hai bản khớp, một phép đếm đúng 9 loại |
| `server/utils/manKhach.js:201, :210, :212` | màn khách chỉ hiện "Cần thanh toán" cho phiên CÓ QR; tiền mặt chốt ngay → chỉ thấy "cảm ơn" `so_tien = con_lai` |
| `server/routes/tiers.js:136–138` | PUT /tiers thiếu `round_to` → GHI ĐÈ `500` / `nearest` |
| `client/src/pages/BanHang/ThuTien.jsx`, `tinh.js`, `BanHangMoi.jsx:194, :341–371` | quầy hiện `phaiTra`; `baoGio` gửi giỏ cho màn khách; so `phien.con_lai !== phaiTra` |
| `QUYET_DINH_CHU_QUAN.md:130` | luật cũ 01.11 "600 lên / 500 xuống" — lệch phiếu (X1) |

## 2. Lưu đơn — A (chọn) / B

| | A — `cash_amount` giữ số chưa tròn + cột `lam_tron` | B — `cash_amount` = số thật thu |
|---|---|---|
| Đối chiếu tiền, I6, điểm, doanh thu, bill CK | **không đổi** | sửa `paymentSum`, `tienTinhDiem`, `dungThanhToan`, I6, `reports.js` ×3, `signup-codes` |
| Két | cộng `lam_tron` ở 3 chỗ (`tienTheoSo`, `donThu`, `doiSoat.js:170`) | tự đúng |
| Ước lượng | ~20 dòng sửa đường cũ | ~45 dòng, đụng luật điểm (Cấm) |

**Chọn A.** Bước nâng cấp `089_lam_tron.js` (số tạm — KENH-1a lấy 089 thì đánh lại), `themCot` của `chay.js` (tự sao lưu bảng). Chỉ **2 cột** (soát vòng 1 rút từ 5):
- `pos_orders.lam_tron INTEGER` — tiền mặt thật thu − `cash_amount` (±; NULL = đơn cũ / không tiền mặt; 0 = tròn sẵn). Phần lẻ của khách = `max(0, lam_tron)`.
- `pos_orders.tien_le_trang_thai TEXT` — `vao_vi` (khách có TK, cộng ngay) · `cho` (chờ nhận qua mã) · `da_nhan` · `huy`. Ai nhận / lúc nào: dòng ví
  `tien_thua` (SĐT, `created_at`, `order_id`) — không cột riêng. "Hết hạn" KHÔNG ghi (Render ngủ, không cron): đối soát tính theo giờ in mã.

Phiên thanh toán KHÔNG thêm cột: `lam_tron` là hàm thuần của (`con_lai`, SĐT, `khong_cong_vi` trong thân phiên) → `tomPhien` tính.
Loại dòng ví mới (chỉ thêm, ghi `order_id`): `tien_le` (lúc bán, khách có TK) · `tien_thua` (lúc nhập mã).

## 3. Một hàm làm tròn — `server/utils/lamTron.js` (mới, ~25 dòng)

```
DON_VI_LAM_TRON = 1000, NGUONG_TRON_XUONG = 500     // hằng số có tên, một chỗ
lamTronTienMat(tienMat, { vaoVi }) → { lam_tron, trang_thai }
  le = tienMat mod 1000;  le = 0 → { 0, null }
  vaoVi        → { +(1000−le), 'vao_vi' }
  le ≤ 500     → { −le, null }          // quán bớt
  le ≥ 501     → { +(1000−le), 'cho' }  // chờ nhận qua mã
```
`vaoVi` = đơn có SĐT khách VÀ không bấm "Không cộng ví". Chỉ gọi khi phần tiền mặt > 0 và đơn KHÔNG phải nạp / gift (X9).

- **A (chọn):** quầy có BẢN SAO hiển thị trong `client/src/pages/BanHang/tinh.js` (như `giaLuatB` chép `uuDai.js`); bài thử chạy HAI bản trên cùng
  bộ số, đòi bằng nhau. Máy chủ tự tính lại ở phiên và ở `taoDonGoc`; lệch → quầy báo "giá vừa đổi" như hôm nay.
- B (bỏ): `tinh-thu` trả số làm tròn — phần tiền mặt phụ thuộc số dư ví quầy chọn trừ (tính ở quầy), phải gọi máy chủ mỗi lần bấm → dài, chậm hơn.

## 4. Đường tiền lúc bán

| # | Chỗ | Sửa (ước lượng dòng) |
|---|---|---|
| T1 | `giuCho.taoPhien` / `tomPhien` | `khong_cong_vi` vào `TRUONG_DON` (nằm trong `b.don`, đi theo thân phiên). `tomPhien` trả `lam_tron` + `tien_mat_thu` cho phiên `tien_mat`. (~6) |
| T2 | `thanh-toan.js:109` | khách đưa ≥ `con_lai + lam_tron`. (1) |
| T3 | `giuCho.chotPhien:180` | `khachDua` mặc định = `con_lai + lam_tron` (không phải `con_lai` — soát vòng 1); `change_amount = khachDua − (con_lai + lam_tron)`; `cash_amount` vẫn = `con_lai`. (2) |
| T4 | `taoDonGoc` sau `paymentSum` | tính lại bằng CÙNG hàm. Trong giao dịch: ghi 2 cột; `vao_vi` → `ghiVi(loai 'tien_le', +lẻ, orderId)`. (~15) |
| T5 | mã bill | sinh TRONG giao dịch đơn khi trạng thái `cho` (mã là chìa khoá nhận tiền — không để mất), bỏ qua luật "SĐT đã từng claim"; khối sinh mã ngoài giao dịch (`:1466`) BỎ QUA khi đơn đã có mã → **đúng một mã / đơn**. Mọi mã MỚI: 8 chữ số (`sinhMaBill`, hàm riêng — không đổi `generateVoucherCode` của voucher). (~15) |
| T6 | `taoDonGoc` trả về | `lam_tron`, `tien_le_trang_thai`, `so_du_vi_sau`, `ma_bill_het_han` (giờ VN). (3) |
| T7 | Không làm tròn | CK, QR, ví, đơn App (không tiền mặt), thu nợ cũ `pay-debt` (dữ liệu cũ), đơn nạp / gift (X9), đơn kênh KENH-1a (xem lại sau gộp). |

Đơn trả kết hợp ví + tiền mặt: `conLai` đã là phần SAU khi trừ ví → chỉ phần tiền mặt làm tròn. CK + TM không kết hợp được (`TRA_KET_HOP`, có sẵn).

## 5. Nhập mã bill trong App — MỘT cửa mới (phiếu mục "Nhập mã voucher trong App" + 7 điểm App KH)

**Cửa:** `POST /api/kh/nhap-ma-bill` `{ ma }` — SĐT từ token; `chanChuaDongY` (có sẵn) → `giuLuotNhanMa(sdt, ip, 'nhap_ma_bill')` (chung trần 10 / SĐT / giờ,
30 / IP / giờ với hai cửa cũ) → hàm `nhapMaBill` đặt NGAY dưới dòng gắn route trong `signup-codes.js` (khuôn E9 / E14). Cửa cũ `/nhan-diem`,
`/nhan-ma-bill` giữ NGUYÊN hành vi (K5), hợp đồng ghi "sắp bỏ"; App bỏ nút "Nhận ưu đãi khách mới" cùng lúc gộp. Cửa mới KHÔNG phát voucher khách mới
(chủ quán 17:31: quà khách mới = nhân điểm đơn đầu).

**Mã:** bỏ dấu cách / gạch, chữ hoa; chấp nhận mã mới 8 số VÀ mã cũ 6 ký tự (bill đã in — chuyển tiếp). Mã đúng dạng mà không có → 404 `MA_KHONG_TON_TAI`.

**Độ khó đoán (phiếu đòi tính):** 8 số = 10⁸ tổ hợp. Mã còn sống = bill trong 24 giờ; giả sử 600 bill / ngày → mỗi lần đoán trúng ≤ 600 / 10⁸ = 6·10⁻⁶.
Một SĐT tối đa 240 lần / ngày → ≤ 1,4·10⁻³ / ngày; một IP 720 lần / ngày → ≤ 4,3·10⁻³ / ngày; trúng được ≤ 999đ + điểm, và bill có SĐT thì chỉ SĐT đó
nhận. Mã cũ (31⁶ ≈ 8,9·10⁸) khó đoán hơn 8,9 lần. 10 số (2 nhóm 5) → 10¹⁰ nếu bạn muốn chặt hơn (X11).

**Hai phần, MỘT giao dịch:**
- **Tiền thừa:** đơn `tien_le_trang_thai = 'cho'`, còn hạn (`nhandiem_han_gio` từ `issued_at`, cùng phép giờ đang có), đơn `completed`, SĐT bill khớp
  (`billSdtKhac`). Câu ghi: `UPDATE pos_orders SET tien_le_trang_thai = 'da_nhan' WHERE id = ? AND tien_le_trang_thai = 'cho' AND status = 'completed'`
  + kiểm `changes === 1` → `ghiVi(loai 'tien_thua', +lẻ, orderId)`.
- **Điểm:** luật hiện nay của `nhanDiemMaBill` (hệ số, chỉ lần đầu, Flash / Giờ vàng 0 điểm, `truDiemHoan`) — không đổi một phép. Phần ròng ≤ 0 hiện làm
  rollback CẢ lần nhận (`KHONG_THEM_DIEM`); ở cửa mới: tính trước số trừ bằng các hàm thuần sẵn có (`tienHoanTinhDiem` + `diemTruKhiHoan`, `diemThat.js`)
  → ròng ≤ 0 thì KHÔNG ghi phần điểm, phần tiền vẫn commit. (Không dựa SAVEPOINT — Turso CHƯA KIỂM.)
- **Thành công một phần = 200:** điểm bị chặn mà có tiền → `diem_cong: 0`, `ly_do_diem { code, error }`. Chỉ lỗi khi KHÔNG có gì để nhận (trả lỗi của phần
  điểm như hôm nay; đơn có tiền thừa hết hạn → `MA_HET_HAN`).
- **Gửi lại an toàn:** mã đã nhận bởi CHÍNH SĐT này (dòng ví `tien_thua` / `diem_nhan_phone` của mã) → 200 với đúng số lần trước, `da_nhan_truoc: true`,
  không ghi gì. SĐT KHÁC → 409 `MA_DA_DUNG` (mã có sẵn trong `loi.js`). Hai lần cùng lúc → cổng `= 'cho'` + `diem_nhan_luc IS NULL` → một lần ghi.
- **Trả:** `diem_cong`, `he_so` (`1` khi không nhân), `ly_do_diem?`, `tien_thua` (số nguyên, `0` khi không có — không null), `so_du_vi`, `diem_hien_co`,
  `ma_don`, `da_nhan_truoc`, `het_han_luc` (giờ VN `YYYY-MM-DDTHH:mm:ss`, `getNow`).
- **Lỗi có `code` + câu dễ hiểu:** `MA_KHONG_TON_TAI` · `MA_HET_HAN` ("Mã đã hết hạn lúc HH:MM DD/MM") · `MA_DA_DUNG` · `DON_DA_HUY` / `DON_DA_HOAN` ·
  `QUA_NHIEU_LAN` 429 + `thu_lai_sau` (giây, số nguyên — từ lượt cũ nhất trong cửa sổ 1 giờ) · `CHUA_DONG_Y` (có sẵn) · `BILL_SDT_KHAC`.
- **`ly_do_diem` — đủ mã:** `NHANDIEM_DANG_TAT`, `SDT_DA_NHAN`, `MA_DA_NHAN_DIEM`, `DON_FLASH_KHONG_DIEM`, `TICH_DIEM_DANG_TAT`, `CAU_HINH_DIEM_SAI`,
  `DON_KHONG_DU_DIEM`, `KHONG_THEM_DIEM` (+ đơn Giờ vàng: mã máy chủ đang dùng — đọc lại lúc làm), mỗi mã một câu tiếng Việt trong hợp đồng.
- **Cấu hình mã cho App:** `GET /api/kh/quan` thêm `ma_bill { do_dai: 8, nhom: [4, 4] }`.
- **Câu lịch sử do máy chủ ghi:** `GET /vi` (phiếu ghi `/vi/lich-su` — cửa thật là `GET /vi`, `kh/index.js:496`) — `lichSuVi.js`: `tien_le` →
  "Tiền lẻ đơn #…", `tien_thua` → "Tiền thừa đơn #…"; lịch sử điểm `GET /diem`: dòng nhập mã → "Điểm đơn #… (×2)".

## 6. Huỷ / hoàn / xoá — tổng khách nhận lại = đúng số đã trả (phiếu mục 10, K4)

Đề xuất (X4): **phần đã vào ví để nguyên trong ví**; chỉ hoàn phần còn lại. `chiaHoan`: TM thật = `cash_amount + lam_tron − (vao_vi / da_nhan ? lẻ : 0)`.

| Ca (tổng 42.750) | Khách trả | Hoàn khi huỷ | Khách có lại |
|---|---|---|---|
| Có TK, +250 vào ví | 43.000 TM | 42.750 vào ví | 42.750 + 250 (đã ở ví) = 43.000 |
| Vãng lai 42.250, −250 | 42.000 TM | 42.000 TM | 42.000 |
| Vãng lai +250 `cho` (kể cả đã quá hạn) | 43.000 TM | 43.000 TM, `cho → huy` cùng giao dịch | 43.000 |
| Vãng lai +250 đã nhận qua mã | 43.000 TM | 42.750 TM | 42.750 + 250 (ví) |

- `huyDonTrongGiaoDich` (huỷ quầy + duyệt ở mục Việc — cùng hàm): như bảng. Đơn thử (`thu = true`): `vao_vi` thu hồi bằng dòng `tien_le` âm (X6), `cho → huy`.
- **Duyệt hoàn `refunds.js:166`** (đơn → `refunded`, chỉ hoàn phần ví): đơn `cho` (chỉ có ở khách có SĐT bấm "Không cộng ví") → cộng phần lẻ vào ví khách
  cùng giao dịch, `cho → vao_vi` (soát vòng 1: không thì tiền khách lặng lẽ thành của quán).
- **DELETE** (chủ quán xoá cứng): dòng mã chưa dùng bị xoá sẵn (`≈ :2208`) → không ai nhận được; phần đã vào ví để nguyên. Đường này hôm nay KHÔNG hoàn tiền
  mặt (chỉ ví) — giữ nguyên, ngoài luật "tổng trả lại = đã trả" (X12).
- `tienDaTraTheoDong` (`tienDaTra.js:23`): `tra = min(tổng dòng, total − phí + min(0, lam_tron))` → đền bù, kết thúc gói, HOAN-TIEN-2 không trả quá. (1 dòng)
- `don-mo-rong.js` CK → TM: không làm tròn (X7). TM → CK đã chặn sẵn.
- Điểm khi huỷ: `truDiemDon` không đổi.

## 7. Đối soát · Báo cáo

- Két: `tienTheoSo('cash')` cộng `COALESCE(lam_tron, 0)`; `donThu.tienMatTheoNgay` và dòng đơn thử `doiSoat.js:170` cùng cách. `soSach` (`:226`) và
  `giftCard.js:260` không đổi vì đơn nạp / gift không làm tròn (X9).
- `tongHop`: nhóm `lam_tron` thêm vào câu SQL gộp đang có (H2 khoá số câu): Σ làm tròn, quán bớt (−), tiền lẻ vào ví, chờ nhận (còn hạn), đã nhận, hết hạn
  (= làm tròn của quán). Màn `client/src/components/DoiSoat.jsx` thêm khối dòng.
- Báo cáo doanh thu (`reports.js`): không đổi — doanh thu = tổng tiền hàng.

## 8. Quầy · màn khách · bill

| Chỗ | Sửa |
|---|---|
| `BanHang/tinh.js` | bản sao `lamTronTienMat`; `danhSachTo` / `duDuoc` / `traLai` nhận số ĐÃ tròn |
| `BanHang/ThuTien.jsx` | chọn Tiền mặt → "Tiền mặt: 43.000đ (làm tròn +250đ)"; khách có TK + có lẻ → nút "Không cộng ví" |
| `BanHang/BanHangMoi.jsx` | giữ "Không cộng ví" (đặt lại ở `datLaiCach`), gửi trong thân phiên; so thêm `phien.lam_tron`; `baoGio` gửi cách trả + cờ cho màn khách |
| `BanHang/ManKetThuc.jsx` | trả lại theo số thật thu |
| màn khách (`server/utils/manKhach.js` + `ManKhach/*.jsx`) | phiên tiền mặt KHÔNG qua màn "Cần thanh toán" (`manKhach.js:201` đòi QR — soát vòng 1) → số tròn hiện ở màn GIỎ khi quầy chọn Tiền mặt (máy chủ tính bằng cùng hàm từ `baoGio`) + màn cảm ơn `so_tien = con_lai + lam_tron` (`:212`) |
| `server/routes/hoaDon.js` + `client/src/utils/hoaDon.js` | "Làm tròn (tiền mặt) ±x" + "THANH TOÁN 43.000" (chỉ khi `lam_tron ≠ 0`); có TK: "Tiền lẻ cộng vào ví +250" + "Số dư ví sau đơn" (`balance_after` dòng ví của đơn); chờ nhận: "Tiền thừa +250đ"; ô mã: mã in nhóm `4821 7730` + "Nhập mã trong App › Nhập mã bill — trước HH:MM DD/MM" (giờ hết hạn THẬT = `issued_at` + `nhandiem_han_gio`) + dòng tiền thừa / điểm chờ nhận; ô mã LUÔN in khi có tiền thừa (bỏ điều kiện `diem > 0 \|\| uu_dai` cho ca này; kể cả đơn có SĐT). QR = `duongQr(mau, null)` (KHÔNG `?ma=`) + chữ "Quét để tải App". Dòng mới vào `KHONG_AN_DUOC` + bản chép `KHONG_AN` (client `:18`). `dongHoaDon.js` (bill App) tự có dòng mới |
| `InvoicePreview.jsx` / `InvoicePrint.jsx` (bill dự phòng), `pages/Orders.jsx:641` | hiện làm tròn + tiền mặt thật thu |
| `CaiDat/HangThe.jsx` + `server/routes/tiers.js:136–138` | bỏ ô "Làm tròn giá", xem trước không làm tròn; PUT /tiers KHÔNG ghi `tier_round_*` nữa (khoá cũ giữ đúng giá trị cũ) |
| `client/dist/` | `npm run build` |

## 9. Hợp đồng `HOP_DONG_API_KH.md` (PHIEN_BAN tạm 59 — ANH-O-2 là 58; chat đánh lại lúc gộp)

Thêm `POST /nhap-ma-bill` (thân, trả, mọi `code`, `ly_do_diem` đủ mã + câu, 429 `thu_lai_sau`), `GET /quan` `ma_bill`, `GET /vi` hai loại mới + câu,
`GET /diem` câu "Điểm đơn #… (×2)", bill App có dòng mới + QR không `?ma=`; `/nhan-diem`, `/nhan-ma-bill` ghi "sắp bỏ" (vẫn chạy). Bảng JSON cuối file +
`cong_cu/thu_HOPDONG_KH.js` khớp. Chỉ THÊM.

## 10. Bản mẫu `ban_mau_pos/` — CHỈ sửa sau khi bạn duyệt

Màn Thu tiền: số tròn + dòng làm tròn + nút "Không cộng ví". Tờ bill: 3 kiểu dòng mới, mã 8 số 2 nhóm + giờ hết hạn, QR "Quét để tải App".
`chay_thu.sh` thêm phép cho các dòng đó (số phép chỉ tăng).

## 11. Ca thử — ánh xạ 1-1 với Nghiệm thu (số mong đợi viết TAY)

Bài thử mới `cong_cu/thu_LAMTRON1.js` (máy chủ thật trên kho tạm, khuôn `thu_HUYLIEN2.js`). Mỗi chỗ vá có ≥ 1 `VS-` + 1 `BV-` trong `dot_bien.py`.

| Nghiệm thu | Ca | Mong đợi (tay) |
|---|---|---|
| 1 chỉ TM, sau mọi giảm | đơn hạng + mã TM; CK; QR; trả đủ ví | TM tròn trên số SAU giảm; CK/QR/ví: `lam_tron` NULL, ví không đổi. Đột biến "làm tròn mọi cách trả" BẮT |
| 1 kết hợp | ví 30.000 + TM 12.750 (có TK) | +250 trên 12.750 |
| 2 | 42.000 · 1.000 | `lam_tron` 0, không dòng làm tròn |
| 3 có TK | 42.750 · 42.250 · 42.500 · 42.501 · 999 | +250 · +750 · +500 · +499 · +1 vào ví, cùng giao dịch, dòng `tien_le` có `order_id` |
| 3 "Không cộng ví" | 42.250 + cờ; 42.750 + cờ | −250 ví không đổi; +250 `cho` + in mã |
| 4 vãng lai | 42.750 · 42.250 · 42.500 · 42.501 · 42.499 · 999 | +250 chờ · −250 · −500 · +499 chờ · −499 · +1 chờ (ngưỡng ngay trên / dưới) |
| 4 thu | chốt phiên không gửi `cash_received` | khách đưa = 43.000, trả lại 0 (không âm) |
| 5 / nhập mã | lần 1 | điểm (luật cũ) + 250 vào ví, một giao dịch |
| 5 | thành công một phần: chỉ-lần-đầu đã dùng / nhân điểm tắt / đơn Flash-Giờ vàng / ròng điểm ≤ 0 | 200, `diem_cong 0`, đúng `ly_do_diem.code`, tiền 250 VẪN vào |
| 5 | gửi lại CÙNG khách | 200 cùng số, `da_nhan_truoc true`, ví / điểm không đổi |
| 5 | khách KHÁC nhập mã đã nhận | 409 `MA_DA_DUNG` |
| 5 | bill có SĐT ("Không cộng ví") nhập từ SĐT khác | `BILL_SDT_KHAC`, ví không đổi |
| 5 | quá hạn (đẩy giờ trên kho tạm) | `MA_HET_HAN` có giờ hết hạn, ví không đổi; đối soát đếm "hết hạn" |
| 5 | hai lần cùng lúc (Promise.all) | đúng MỘT lần +250 |
| 5 | 11 lần trong giờ | lần 11 → 429 + `thu_lai_sau` số nguyên > 0 |
| 5 | mã 8 số đúng dạng không có · mã cũ 6 ký tự còn hạn · mã có dấu cách | 404 · nhận được · nhận được |
| 5 | mỗi đơn đúng MỘT mã (đơn `cho`, khách có SĐT đã từng claim) | 1 dòng `pos_signup_codes` |
| 5 | đơn không tiền thừa qua cửa mới / cửa cũ `/nhan-diem` | y như hôm nay (mọi mã lỗi cũ) |
| 6 bill | vãng lai +250 / có TK / 42.250 / 42.000 / CK | đúng chữ phiếu; mã nhóm 4–4 + "trước HH:MM DD/MM" đúng giờ; QR không `?ma=`; tròn sẵn và CK không có dòng làm tròn |
| 7 quầy + màn khách | hàm quầy = hàm máy chủ trên MỌI số bộ trên; màn giỏ khi chọn TM; màn cảm ơn | bằng nhau; "43.000" |
| 8 lưu đơn + báo cáo | đọc lại đơn; báo cáo ngày | `total` 42.750, `cash_amount` 42.750, `lam_tron` +250, trạng thái; doanh thu báo cáo 42.750 |
| 9 đối soát | ngày, tuần, tháng có: TM +vào ví, + chờ, + đã nhận, + hết hạn, −, CK, huỷ một đơn làm tròn, đơn thử | két = Σ tiền thật thu − trả ra (số tay); từng dòng làm tròn đúng |
| 10 huỷ | 4 dòng bảng mục 6 + đơn thử + duyệt hoàn đơn `cho` + xoá | đúng cột "Hoàn" / "Khách có lại" |
| 10 đua | huỷ và nhập mã cùng lúc | khách luôn có lại 43.000 (hoặc 250 ví + 42.750, hoặc 43.000 TM) |
| 10 đền | đền hết đơn vãng lai −250 | tổng đền ≤ 42.000 |
| 11 hạng | PUT /tiers không gửi `round_to` khi khoá đang `1000` / `down` | khoá vẫn `1000` / `down` (đỏ trên gốc: gốc ghi 500); màn không còn ô |
| 12 hợp đồng | `thu_HOPDONG_KH.js` + `/vi`, `/diem`, `/quan`, `/nhap-ma-bill` | khớp |
| K5 | đơn TM tròn sẵn · không TM · đơn cũ (NULL — `donCu.js`) · CK→TM · cửa `/nhan-ma-bill` · chốt gửi lại (`lapLai`) · xác nhận tay CK · webhook QR · đơn App · đơn 0đ · nạp / gift TM | y như hôm nay |

Bài thử cũ có thể phải sửa (luật §6.7–6.9, chạy bản GỐC trên code mới trước khi xếp mục): `thu_DOISOAT1.js` (H2), `ban_mau_pos/chay_thu.sh`,
bài canh chữ bill / mã bill 6 ký tự (grep lúc làm).

## 12. Câu cần chủ quán xác nhận (mỗi câu có đề xuất)

- **X1.** Ngưỡng: sổ 01.11 "600 lên / 500 xuống"; phiếu 16.12 "501 lên". **Đề xuất: theo phiếu (501)**, chat ghi lại sổ.
- **X2.** Nút "Không cộng ví": **có**, mặc định TẮT (tức là cộng ví), đặt lại mỗi đơn.
- **X3.** Điểm tính trên tổng tiền hàng (42.750), không trên số tròn. **Đề xuất: đúng vậy.**
- **X4.** Huỷ đơn: phần đã vào ví **để nguyên**, hoàn phần còn lại (bảng mục 6). **Đề xuất: duyệt.**
- **X5.** (đã có câu trả lời trong phiếu) tiền thừa chỉ nhận qua cửa mới `nhap-ma-bill`; cửa cũ giữ y như cũ tới khi App bỏ.
- **X6.** Đơn thử có tiền lẻ đã vào ví: **thu hồi** (dòng âm — đơn thử coi như chưa từng thu), dù ví có thể âm vài trăm đồng.
- **X7.** Đổi cách trả CK → TM: **không làm tròn** (sửa nhầm — ghi đúng số lẻ).
- **X8.** Đơn tiền mặt dưới 500đ khách vãng lai → 0đ. **Theo luật** (gần như không xảy ra).
- **X9.** Đơn **nạp / gift card KHÔNG làm tròn** (đơn riêng, giá do bạn đặt, thường tròn nghìn) — đổi từ bản trước: làm tròn thì sổ nạp / gift
  (`doiSoat.js:226`, `giftCard.js:260`) lệch két, phải sửa thêm 3 chỗ. **Đề xuất: không làm tròn.**
- **X10. CẦN BẠN THÊM VÀO PHẠM VI:** `cong_cu/gia_lap/bat_bien.js` — giữ BẢN CHÉP danh sách loại ví (dòng 20, phép S3 `kiem_tra_truoc_khi_giao.js:1143–1151`
  đòi khớp `wallets.js`) và nên có bất biến I21 (mỗi đơn: `|lam_tron| ≤ 999`; `vao_vi` / `da_nhan` ⇔ đúng một dòng ví `tien_le` / `tien_thua` = `lam_tron`).
  Đồng thời cho phép đổi phép đếm "đúng 9 loại ví" (`kiem_tra_truoc_khi_giao.js:741–745`) thành 11 — đổi phép kiểm có sẵn cần bạn đồng ý (CLAUDE.md §6).
  Phiếu đòi "loại riêng" nên không tránh được. **Đề xuất: thêm `cong_cu/gia_lap/bat_bien.js` vào Phạm vi + đồng ý đổi 9 → 11.**
- **X11.** Mã bill 8 số (App KH đề xuất) — khó đoán kém mã cũ 8,9 lần nhưng vẫn ≤ 0,5 % / ngày / IP trúng một bill ≤ 999đ (mục 5). **Đề xuất: 8 số.**
- **X12.** Xoá đơn (chỉ bạn): hôm nay không hoàn tiền mặt — giữ nguyên, phần đã vào ví để nguyên. **Đề xuất: giữ.**
- **X13.** Bill vẫn in mã cho MỌI đơn như hôm nay (trừ nạp / gift), bỏ luật "SĐT đã từng nhận ưu đãi thì không in" vì "một mã cho mọi thứ"? **Đề xuất: in cho
  mọi đơn** (mã còn dùng nhận điểm nhân); nếu bạn muốn giữ luật cũ thì chỉ đơn có tiền thừa mới bắt buộc in.
- **X14.** Chia việc ngay thành LAM-TRON-1a (làm tròn + ví + bill + két + huỷ) và LAM-TRON-1b (cửa nhập mã mới + mã 8 số + hợp đồng) — mục 15.
  **Đề xuất: chia ngay** (ước ~1.230 dòng, sát trần 1.500; 1b đụng hợp đồng App).

## 13. Đường song song (K4) + luồng hợp lệ không được chặn (K5)

- Chỗ đọc `cash_amount` (grep lượt này): `orders.js`, `giuCho.js`, `doiSoat.js` ×4, `donThu.js` ×3, `reports.js` ×3, `hoaDon.js`, `signup-codes.js`,
  `diemThat.js`, `don-mo-rong.js`, `giaoHang.js`, `giftCard.js`, `danhDauThu.js`, `hangDoiIn.js`, client 5 file. Theo A chỉ ĐỔI: `tienTheoSo`, `donThu`,
  `doiSoat.js:170`, `chiaHoan`, `hoaDon.js`, `Orders.jsx`, bill dự phòng. Còn lại cần số chưa tròn (điểm, doanh thu, CK, gift / nạp, giao) — lúc làm đọc lại
  từng chỗ, ghi lý do vào `trang_thai.md`.
- Lối tạo đơn: mọi lối qua `taoDon` → làm tròn MỘT chỗ ở `taoDonGoc`. Lối sinh mã: một (T5). Lối nhận mã: cửa mới + 2 cửa cũ (cũ không chạm tiền thừa).
- Lối hoàn: huỷ (quầy + mục Việc), xoá, đơn thử, duyệt hoàn, đền, kết thúc gói, HOAN-TIEN-2 (qua `tienDaTraTheoDong`).
- Bill: `hoaDon.js` (máy chủ + client), `dongHoaDon.js` (App), `InvoicePreview` / `InvoicePrint` (dự phòng), màn kết thúc, Lịch sử đơn.

## 14. Soát kế hoạch (agent phụ chỉ đọc, vòng 1) — đã sửa vào bản này

Rút cột 5 → 2 và bỏ cột phiên · `chotPhien` mặc định `khachDua` · mã bill thứ hai ngoài giao dịch · màn khách tiền mặt không qua "Cần thanh toán" ·
duyệt hoàn để `cho` thành của quán · DELETE xoá sẵn dòng mã (bỏ bước thừa, sửa câu sai) · `KHONG_THEM_DIEM` rollback cả lần nhận · bản chép loại ví ở
`bat_bien.js` + phép đếm 9 loại (→ X10) · đơn thử / sổ nạp-gift đọc `cash_amount` (→ X9) · ca hạng phải đỏ trên gốc (gốc ghi đè 500) · thêm ca báo cáo,
tuần / tháng, `cash_received` thiếu, SĐT khác, một mã / đơn.

## 15. Ngân sách

Máy chủ ~260 (cửa nhập mã ~90) · quầy + màn khách + bill + đối soát + Lịch sử đơn ~150 · bản mẫu ~60 · hợp đồng ~60 · bài thử + đột biến ~700 →
**~1.230 dòng** (trần 1.500 — sát). Nếu KENH-1a làm dày `orders.js` / màn Bán hàng, hoặc lúc làm vượt 1.400, mình dừng và đề xuất chia:
**LAM-TRON-1a** (làm tròn + ví + bill + két + huỷ) và **LAM-TRON-1b** (cửa nhập mã mới + mã 8 số + đối soát chờ nhận / hết hạn + hợp đồng).
Chia ngay từ đầu cũng được (X14 — đề xuất: **chia ngay**, vì hai phần độc lập và 1b đụng hợp đồng App).

## 16. Chỗ đè với KENH-1a (chưa đọc được — kho chưa có KENH-1a)

`orders.js` `taoDonGoc` (khối thanh toán, INSERT pos_orders), `giuCho.js`, `BanHangMoi.jsx` / `ThuTien.jsx`, số bước nâng cấp (089), PHIEN_BAN.
Sau gộp: đọc lại; đơn kênh đề xuất KHÔNG làm tròn (tiền qua sàn).
