# KHOP-TIEN-1 — Kế hoạch (CHỜ DUYỆT)

## 0. Lời thường — việc này là gì, bạn cần làm gì

**Việc là gì.** Một bộ kiểm tự đặt đơn như nhân viên và như khách App (cả hai đường cho cùng một giỏ), rồi đi đọc con số của đơn ở **mọi nơi** nó
hiện ra — giỏ quầy, phiên thu tiền, màn khách, hoá đơn in và xem trước, màn xong, lịch sử đơn, các báo cáo, Đối soát, sổ ví, sổ điểm, nhật ký đơn,
menu / báo giá / đơn / bill trong App, hàng đơn App ở quầy — và so từng con số với một "trọng tài" tự tính tay theo sổ quyết định của bạn. Lệch một
đồng là đỏ, kèm một dòng dễ đọc: `Đơn HD0012 · Tổng phải trả · quầy 45.000đ · bill App 45.500đ · trọng tài 45.000đ`.

**Đã làm ở lượt này:** chỉ đọc code + viết `ban_do_so_tien.md` (bản đồ 31 đại lượng × 19 nơi hiện, 14 phát hiện) + kế hoạch này (đã cho một agent
chỉ đọc soát, sửa theo góp ý — mục 13). Chưa sửa code nào.

**Bạn cần làm:** đọc mục 0.1 và trả lời 6 câu ở mục 12. Mỗi câu mình đã có đề xuất — bạn chỉ cần "đồng ý" hoặc chọn khác.

### 0.1 Đề xuất chính (tóm tắt)
1. **Không đổi một dòng nào** trong `server/`, `client/src/`, `cong_cu/gia_lap/` — dùng lại nguyên khung giả lập (`main({ thuMuc })` và các hàm đặt
   đơn sẵn có của `dungDuLieu`), Ahamove giả và ngân hàng giả của bộ tự thử, hàm dựng bill thật. `git diff origin/main -- server/ client/src/` sẽ rỗng.
2. **Làm cả tầng nhanh (45 đơn cố định) lẫn tầng đầy đủ (500 đơn ngẫu nhiên) trong việc này** — nhờ dùng lại hàm của giả lập, ước lượng ~2.450 dòng,
   vừa ngân sách ~2.500. Luật dừng: làm xong tầng nhanh + đột biến thì đếm dòng thật; cộng tầng đầy đủ mà vượt 2.500 → tách tầng đầy đủ sang KHOP-TIEN-2
   (phiếu đã cho phép), báo bạn.
3. **Lệch thật thì dừng hỏi, không tự sửa, không nới phép kiểm** (K8). Đã thấy 4 chỗ nghi lệch thật khi đọc (P1–P4 ở bản đồ) — cách xử lý ở Q1–Q2.

## 1. Phạm vi file (đúng mục `## Phạm vi` của phiếu)

| File | Việc | Ước lượng dòng |
|---|---|---|
| `cong_cu/khop/trong_tai.js` | trọng tài — mỗi luật một hàm có tên, chú thích dẫn dòng sổ quyết định, số nguyên đồng, KHÔNG `require` gì trong `server/` | 340 |
| `cong_cu/khop/dung.js` | dữ liệu mẫu qua API chủ quán (cỡ, topping, hạng, Giờ vàng, đợt, mã, voucher, ví mẹ, quà, Ahamove, 2 hộ) trên nền `dungDuLieu`; thêm món thì gọi lại `dungMonThu(db)` như `gia_lap/chay.js:272` (KHO-3a: món không có kho thì quầy từ chối bán) | 190 |
| `cong_cu/khop/don_co_dinh.js` | 45 đơn tầng nhanh, khai báo (giỏ, khách, cách trả, thao tác sau bán, đường Q / A) — cùng khuôn cho bộ sinh ngẫu nhiên | 300 |
| `cong_cu/khop/dat.js` | đặt đơn: quầy dùng lại `c.taoDon` / `donQuay` (phiên → chốt / xác nhận tay), `c.huy`, `c.yeuCau`, `c.duyet`, `c.nap`, `c.claim`, `c.nhanDiem`, `c.doi` của `dungDuLieu` (`gia_lap/kich_ban.js:42-97`, xuất `:830`); chỉ viết mới: đường App (báo giá → `POST /don` → tiền về giả), đường tiền về giả của quầy, hoàn / đền / làm lại / đổi cách trả / xoá đơn | 140 |
| `cong_cu/khop/doc_noi.js` | đọc MỌI nơi ở mục 5 → một bảng số chuẩn hoá cho từng đơn | 330 |
| `cong_cu/khop/so.js` | so với trọng tài + so chéo; in dòng lệch dễ đọc | 110 |
| `cong_cu/khop/sinh.js` | tầng đầy đủ: sinh đơn ngẫu nhiên theo hạt (`--so`, `--hat`), rút gọn đơn hỏng về giỏ nhỏ nhất còn lệch | 210 |
| `cong_cu/khop/chay.js` | lệnh chạy: an toàn, dựng máy, tầng nhanh / đầy đủ, 21 bất biến `bat_bien.js`, dòng tổng, mã thoát | 180 |
| `cong_cu/khop/xuat_mau_app.js` | xuất câu trả lời `/api/kh` thật + số "phải hiện" cho chat App KH | 90 |
| `cong_cu/khop/thu_app_kh.md` | mô tả file mẫu cho chat App KH | (chữ, ~70) |
| `cong_cu/thu_KHOPTIEN1.js` | bài thử của bộ kiểm: trọng tài với số tính tay (≥ 1 ca / luật, có phân số lẻ) + khung | 300 |
| `kiem_tra_truoc_khi_giao.js` | CHỈ THÊM 2 dòng đăng ký (Q4) | 2 |
| `viec/KHOP-TIEN-1/dot_bien.py` | đột biến từng tên, đối chứng, mỗi đại lượng ≥ 1 | 260 |
| **Tổng dòng bài thử** | | **~2.450** |

`cong_cu/gia_lap/**` — **không sửa**: chỉ `require` `chay.js` (`main`, `gia_lap/chay.js:178`, xuất `:304`), `kich_ban.js` (`dungDuLieu`), `monThu.js`,
`bat_bien.js`, `donCu.js` (dạng đơn cũ cho ca K5 dữ liệu cũ).

## 2. Ảnh hưởng (LUAT §9.1–9.4)

- **ĐỔI:** chỉ thêm file mới dưới `cong_cu/khop/`, `cong_cu/thu_KHOPTIEN1.js`, `viec/KHOP-TIEN-1/`; thêm 2 dòng đăng ký ở `kiem_tra_truoc_khi_giao.js`.
- **PHẢI GIỮ NGUYÊN (khẳng định bằng lệnh, ghi vào báo cáo):** `git diff origin/main --stat -- server/ client/ cong_cu/gia_lap/ cong_cu/tu_thu/ tu_chay/` rỗng;
  số kịch bản / bất biến của giả lập không đổi (bánh cóc S2); `HOP_DONG_API_KH.md` và `PHIEN_BAN` không đổi (không đụng cửa `/api/kh` nào — chỉ GỌI).
- **Không chồng chéo:** dùng lại `gia_lap/chay.js main` (dựng máy), `dungDuLieu` (hàm đặt đơn quầy), `gia_lap/bat_bien.js` (21 bất biến),
  `tu_thu/ahamove_gia.js`, `tu_thu/ngan_hang_gia.js`, khoá mạng của `tu_thu/chay.js` (nạp file = khoá đã cài, `tu_thu/chay.js:257`). Trọng tài là bản tính
  ĐỘC LẬP có chủ đích (phiếu mục 2) — viết từ sổ quyết định, không phải chép công thức của code.
- **Song song (§9.3):** chưa kiểm được các nhánh `viec/*` khác — người gác chặn `git ls-remote` và `gh` trong phiên này. Việc chỉ thêm file mới; điểm đụng
  duy nhất có thể là `kiem_tra_truoc_khi_giao.js` (thêm dòng cuối nhóm S) → nếu trùng, chat ghép theo ý nghĩa.
- **Tương thích (§9.4):** không đổi dữ liệu, không đổi cửa nào. Bộ kiểm chỉ chạy trên kho tạm (§10).

## 3. Phương án từng phần (A / B) — chọn ít dòng nhất mà vẫn đạt nghiệm thu

| Phần | A | B | Chọn |
|---|---|---|---|
| Dựng máy chủ | sửa `gia_lap/chay.js` thêm chế độ "khớp tiền" (~40 dòng, đụng file luật — cổng A7/A8) | nạp `gia_lap/chay.js` lấy `main({ thuMuc })` như `tu_thu` (~10 dòng) | **B** |
| Đặt đơn quầy | viết mới (~250) | dùng lại hàm của `dungDuLieu` (~140, chỉ viết đường App + thao tác sau bán chưa có) | **B** |
| Hoá đơn | dựng lại bill trong bài (chép) | `GET /hoa-don/:id` (máy chủ `dungHoaDon`) rồi `import()` `client/src/utils/hoaDon.js` như `cong_cu/thu_HDKH1.js:171`: `dungHoaDon`, `danhSachTo`, `soLanInLai`, và `tienDuPhong` (bill dự phòng / xem trước — `InvoicePreview.jsx:7`) | **B** — đúng hàm thật |
| Giỏ quầy | chỉ đọc `tinh-thu` | `tinh-thu` + `import()` `client/src/pages/BanHang/tinh.js` (`tinhGio`, `giaLuatB`, `chiaTra`, `tienMatQuay`) | **B** (phủ H1–H3, bản chép P9) |
| Màn khách | gọi thẳng hàm | ghép máy qua route (`/man-khach/quay/mo` → `/ghep` → `/quay/gio` → `/trang-thai`) | **B** — đúng đường màn khách đọc |
| Tầng đầy đủ | làm luôn (~210) | tách KHOP-TIEN-2 | **A** — vừa ngân sách nhờ dùng lại; vượt thì B (mục 0.1) |
| Bài thử | gộp tầng nhanh vào `thu_KHOPTIEN1.js` | `thu_KHOPTIEN1.js` thuần (~3 s); tầng nhanh là lệnh riêng | **B** |

## 4. Trọng tài `cong_cu/khop/trong_tai.js`

Mỗi luật một hàm, tham số là số nguyên đồng, trả số nguyên đồng; chú thích dẫn dòng `QUYET_DINH_CHU_QUAN.md` (số dòng HEAD ed6177c).

| Hàm | Luật | Sổ QĐ |
|---|---|---|
| `giaCo(mon, co)` | giá riêng từng cỡ; Giờ vàng "giá còn lại" → cỡ Thường = giá GV, cỡ khác giữ chênh lệch; % đợt áp mọi cỡ; lấy từ gói chỉ cỡ Thường | 485-487, 508 |
| `giaGioVang(gia, muc)` | % hoặc giá còn lại; không cộng giảm hạng; topping chỉ giảm khi có trong GV | 57-58, 363 |
| `giaLuatB(gia, ptHang, dot)` | có tích "+ Hạng": hạng trên giá đợt; không tích: mức lợi hơn; trùng GV: giá thấp hơn; hai đợt: đợt giảm nhiều hơn | 488-493, 508 |
| `giaHang(gia, pt)` | hạng có TRƯỚC mới được giá (thẻ mua cùng đơn áp từ đơn sau) | 92, 133-135, 200-203 |
| `chonMaHayHang(…)` | mã giảm và giá hạng: cách lợi hơn theo cài đặt mã; mã sai → bỏ mã, vẫn giá hạng | 95-96 |
| `chietKhauTay(…)` | không có giảm tay: số giảm màn gửi lên KHÔNG được vào tiền | 105, 110-111 |
| `apVoucher(…)` | tiền trước, % trên phần còn lại; tổng giảm ≤ tiền món; GV không voucher %; ≤ N; ≤ 1 voucher %; ≤ 1 mã chung; không áp thẻ / nạp / gói / gift; hai voucher theo món cùng món → phần còn lại | 216-219, 239, 268-270, 280, 302, 472 |
| `phiGiao(…)` | mã Ahamove trừ trước, rồi voucher ship (tiền / % có trần), chỉ dòng phí giao | 145, 219-222 |
| `tongDon(…)` | tạm tính (Σ dòng) − các giảm + phí khách trả | (định nghĩa) |
| `chiaTra(…)` | trừ tài khoản TRƯỚC rồi tiền mặt / QR; quà chào mừng trừ trước; thẻ / nạp / gift không trừ số dư | 131, 136-138, 241, 295-297 |
| `lamTron(tienMat, coTk)` | chỉ tiền mặt; một lần trên số cuối; TK: luôn lên, lẻ vào ví; vãng lai 1–500 xuống, 501–999 lên → tiền thừa chờ mã bill | 540-544 |
| `diemDon(…)` | trên tiền khách trả thật trước làm tròn — TIÊU tiền tài khoản có tích (QĐ 136), không tính phần quà / phí giao; theo món bật; hệ số món, đợt nhân điểm lấy số lớn; làm tròn xuống MỘT lần cuối đơn | 92, 136, 204, 290, 543, 561-564 |
| `diemMaBill(…)` | mã 8 số, 24 giờ, điểm × hệ số đơn đầu + tiền thừa vào ví — cùng số cho cả `/nhap-ma-bill` và `/nhan-diem` | 545-546 |
| `hoan(…)` | 3 cách; phần ví chỉ về ví; điểm thu theo tỉ lệ, không âm; trả lượt mã khi hoàn hết / huỷ; doanh thu trừ ngày hoàn | 518, 548-551 |
| `hoanViCu(…)` | yêu cầu hoàn → duyệt (đường cũ `refunds.js`) | 169-172, 548-551 |
| `denBu(…)` | đền theo ly gồm topping; điểm trừ theo phần dòng bật điểm | 225-227, 363 |
| `huyDon(…)` | khách TK: toàn bộ đã trả vào TK; vãng lai: tiền mặt; lẻ đã vào ví để nguyên; trả mọi voucher | 169-172, 218, 544 |
| `lamLai(…)` / `doiCachTra(…)` | làm lại: tiền / điểm không đổi; đổi cách trả: tổng không đổi, chỉ chia lại cách trả | 552-554, (DAC_TA luật 2) |
| `napVi(…)` / `giftCard(…)` | nạp: vào TK theo gói, thưởng tách, không điểm, không làm tròn; gift: mua 0 điểm, nhập → TK, tiêu tích điểm | 136-139, 241-247 |
| `theHang(…)` | thẻ chỉ tiền mặt / CK; lên hạng ngay sau mua | 200-203, 295-297 |
| `donKenh(…)` | giá kênh % cộng; phí / thuế / dự kiến về | 140-141 |
| `hoCuaDon(…)` | đơn theo hộ lúc TẠO phiên | 526-527 |
| `tongNgay(…)` | báo cáo / Đối soát: doanh thu trên tiền hàng trước làm tròn; nạp chưa là doanh thu; két = tiền mặt thực thu | 139, 543, 550 |

**Quy ước làm tròn sổ QĐ chưa chốt** (Q2): mỗi phép % làm tròn tới 1đ, nửa lên; giảm hạng theo DÒNG. Bài thử trọng tài có bộ số qua phân số lẻ (vd
38.250đ × 7 % = 2.677,5đ; 3 ly 29.500đ hạng 7 % = 6.195đ; điểm 4,5 → 4) so với SỐ TÍNH TAY ghi trong bài (K3 bổ sung 11.11).

**Phiếu ↔ sổ QĐ:** dòng bảng lỗi "Điểm tính cả phần trừ ví" (phiếu dòng 60) trái QĐ 136 ("TIÊU tiền tài khoản THÌ tích điểm"). Sổ QĐ thắng (LUAT §2):
trọng tài cho tiêu ví CÓ tích điểm; phần quà chào mừng / phí giao KHÔNG tích. Ghi Phát hiện, không hỏi.

## 5. Nơi đọc sau mỗi đơn (`doc_noi.js`) — mã H theo bản đồ

| Mã | Nơi | Gọi | Số lấy |
|---|---|---|---|
| H1 | lưới món quầy | `import` `BanHang/tinh.js` `giaLuatB` với số của menu | giá ly hiện |
| H2 | giỏ quầy | `POST /orders/tinh-thu`; `tinhGio` | tạm tính, từng dòng giảm, tổng |
| H3 | thu tiền quầy | `POST /thanh-toan/phien` + `chiaTra`, `tienMatQuay` | tong, giu_vi, giu_vi_me, con_lai, lam_tron, trả lại |
| H4 | màn xong | `GET /orders/:id` | total, change_amount |
| H5 | màn khách | ghép máy → `/man-khach/quay/gio` → `/man-khach/trang-thai` | tạm tính, giảm, tổng, cần thanh toán, làm tròn, trả lại |
| H6 | hoá đơn (2 liên, in lại) | `GET /hoa-don/:id` → `dungHoaDon` + `danhSachTo` + `soLanInLai` | từng dòng tiền, THANH TOÁN, cách trả, điểm, "IN LẠI · LẦN n" |
| H7 | xem trước / bill dự phòng | `tienDuPhong` (`utils/hoaDon.js`, dùng ở `InvoicePreview.jsx:7`) | tiền hàng, chiết khấu |
| H9–H11 | lịch sử / chi tiết / nhật ký | `GET /orders`, `/orders/:id`, `/orders/:id/nhat-ky`; `Orders/donGop.js` `tongHien` | tổng, tiền mặt + lam_tron, câu nhật ký |
| H12 | báo cáo | `GET /reports/daily`, `/sales`, `/products`, `/balance`, `/staff`, `/discounts`, `/so-sach` | doanh thu, cách trả, giảm, hoàn / thuần, theo món / nhân viên, tổng ví |
| H13 | Đối soát | `GET /reports/doi-soat` | tiền theo sổ, tổng hợp, luật đỏ |
| H14 | két đơn thử | `PUT /orders/:id/don-thu` rồi đọc lại két (`utils/donThu.js`) | tiền mặt trừ khỏi két (nơi P1 lộ ra) |
| H15–H16 | sổ ví / sổ điểm | `GET /wallets/:phone`, `/:phone/transactions`, `/loyalty/points/:phone` | số dư, dòng của đơn, điểm |
| H17–H18 | App | `/menu` (giá hạng / Giờ vàng — lưới món phía App), `/gio/bao-gia`, `POST /don`, `GET /don`, `/don/:ma` (`mon[]`, `hoa_don[]`), `/toi`, `/vi`, `/diem`, `/nhap-ma-bill`, `/nhan-diem`, `/gift-card/da-mua`, `/the-vi` | mọi trường tiền ở bản đồ |
| H19 | thông báo tiền về | hàng thông báo `thong_bao_tien_ve` (`utils/donApp.js`) | số tiền trong lời báo |
| H20 | hàng đơn App ở quầy | `GET /kh/don-app` | giu_vi, con_lai, tiền vào ví |
| DB | cột đơn | `pos_orders`, `pos_order_items`, sổ ví, sổ điểm, `pos_phien_thanh_toan` | thêm 4 phép chưa có bất biến (bản đồ mục 4) |

Cuối lượt: chạy 21 bất biến `BAT_BIEN` (`gia_lap/bat_bien.js`) trên cùng kho.

**So** (`so.js`): (1) mỗi nơi = trọng tài; (2) so chéo: quầy ↔ App cùng giỏ, nơi hiện ↔ sổ (bill / App / màn khách ↔ cột đơn ↔ sổ ví / điểm), Σ đơn ↔
báo cáo / Đối soát. Dòng lệch: `Đơn HD0012 · Tổng phải trả · quầy 45.000đ · bill App 45.500đ · trọng tài 45.000đ`. Dòng tổng:
`Khớp tiền: 45 đơn · N phép · K chỗ hỏng` (dạng `\d+ phép · \d+ chỗ hỏng` mà `chayBaiThat` nhận — `kiem_tra_truoc_khi_giao.js:542`).

## 6. Tầng nhanh — 45 đơn cố định (Q = quầy, A = App, QA = cả hai đường cho cùng giỏ)

Số "xấu" để làm tròn lộ ra: giá 38.900 / 45.000 / 29.500đ, hạng Vàng 7 %, Kim Cương 15 %, đợt 15 % (tích) / 30 % (không tích), Giờ vàng 20 % và "giá còn
lại 25.000đ", topping 5.000 (có GV) / 7.000đ, voucher 10.000đ / 15 % trần 9.000đ / ship 50 % trần 15.000đ, N = 3, Ahamove giả phí 23.000đ + mã 5.000đ.

| Đơn | Đường | Nội dung | Phủ đại lượng (bản đồ #) | Phủ tình huống phiếu |
|---|---|---|---|---|
| D01 | QA | vãng lai, 1 món, tiền mặt (Q) / QR (A) | 1, 4, 14, 19 | tổng hai đường |
| D02 | Q | vãng lai, món + topping, lẻ ≤ 500 → tròn xuống | 3, 17 | mốc 500 (ngay dưới) |
| D03 | Q | vãng lai, lẻ 501 → tiền thừa chờ; tạo TK, nhập mã bill App `/nhap-ma-bill` | 17, 18, 22 | mốc 500 (ngay trên) |
| D04 | QA | KH Vàng, 2 ly cỡ Lớn + topping, CK | 2, 3, 6 | — |
| D05 | QA | Giờ vàng: món % + món "giá còn lại" cỡ Lớn + topping trong / ngoài GV | 2, 3, 5 | — |
| D06 | QA | đợt có tích + hạng; đợt không tích (hạng lợi hơn và ngược lại) | 6, 7 | — |
| D07 | QA | đợt trùng Giờ vàng → giá thấp hơn | 5, 7 | — |
| D08 | QA | mã % vượt trần / dưới trần + hạng | 6, 8 | — |
| D09 | QA | mã sai → bỏ mã, vẫn giá hạng | 8 | K5 |
| D10 | QA | voucher tiền + voucher % + mã chung cùng đơn | 8, 9 | voucher % + tiền + mã chung |
| D11 | QA | Giờ vàng + voucher % → chặn; voucher tiền trong GV → qua | 5, 9 | K5 + chặn đúng |
| D12 | QA | hai voucher theo món cùng một món; voucher thứ N+1 bị từ chối | 9 | tối đa N |
| D13 | QA | giao Ahamove + mã Ahamove + voucher ship % chạm trần; điểm KHÔNG tính phí giao | 10, 11, 20 | điểm tính phí giao |
| D14 | QA | KH trả ví đủ: quà chào mừng trước, thưởng theo tỉ lệ; điểm tính phần tiền TK, không tính phần quà | 12, 15, 16, 20 | điểm và phần trừ ví (mục 4) |
| D15 | QA | ví một phần + tiền mặt (Q) → tròn lên vào ví / ví + QR (A) | 15, 16, 17, 18 | lẻ vào ví |
| D16 | Q | ví con + ví mẹ + tiền mặt | 15, 16 | — |
| D17 | Q | KH có TK trả tiền mặt lẻ 300 → vẫn tròn LÊN vào ví | 17, 18 | — |
| D18 | QA | món tắt điểm + món hệ số ×2 + đợt nhân điểm ×1,5 → làm tròn xuống một lần | 20, 21 | sai hệ số |
| D19 | Q | vãng lai đơn đầu → tạo TK → nhận điểm qua `/nhan-diem` (cửa thứ hai) → điểm × hệ số đơn đầu | 22 | nhân đơn đầu |
| D20 | QA | thẻ Vàng + đồ uống (đồ uống theo hạng cũ); thử trả ví → chặn; App đọc `/the-vi` | 30, 6 | K5 |
| D21 | QA | gói nạp: không tròn, 0 điểm, thưởng tách; thử trả ví → chặn | 29 | — |
| D22 | QA | mua gift card → nhập mã (App) → tiêu bằng ví; App đọc `/gift-card/da-mua` | 28 | — |
| D23 | Q | đơn sàn: giá kênh, phí, thuế, giảm quán | 31 | — |
| D24 | Q | hoàn một phần tiền mặt (có duyệt) rồi huỷ | 23, 26 | hoàn một phần rồi huỷ |
| D25 | Q | hoàn vào TK phần ví → điểm thu theo tỉ lệ, không âm | 23 | — |
| D26 | Q | đền một ly rồi hoàn phần còn | 25, 23 | — |
| D27 | Q | huỷ đơn có lẻ đã vào ví + voucher + mã → trả lại đủ | 26, 9, 8 | — |
| D28 | Q | làm lại → tiền / điểm không đổi | 27 | — |
| D29 | A | Giờ vàng hết giữa báo giá và đặt → 409 `GIA_DA_DOI`, đặt lại theo giá mới; hết SAU khi tạo phiên QR → chốt giá lúc tạo phiên | 5 | GV hết giữa chừng (App) |
| D30 | Q | hai người cùng bấm chốt một phiên → một đơn, ví trừ một lần | 15, 16 | **hai người cùng bấm** |
| D31 | A | gửi lại cùng khoá gửi (song song) → một đơn | 15 | **hai người cùng bấm** (App) |
| D32 | QA | phiên tạo lúc hộ 1, chốt sau khi đổi sang hộ 2 → đơn của hộ 1 | DONVI | đơn hai hộ |
| D33 | Q | Kim Cương 15 % + món tắt giảm | 6, 4 | — |
| D34 | QA | mã một món | 8 | — |
| D35 | A | huỷ đơn App ví + QR → toàn bộ về TK | 26 | — |
| D36 | Q | Giờ vàng hết giữa `tinh-thu` và tạo phiên (→ giá mới), và giữa tạo phiên QR và tiền về (→ giá lúc tạo phiên) | 5 | GV hết giữa chừng (quầy) |
| D37 | Q | hoàn ví kiểu cũ: yêu cầu → duyệt (`c.yeuCau` / `c.duyet`) | 24 | — |
| D38 | QA | màn gửi kèm chiết khấu tay (`discount_type` / `discount_value`) → không vào tiền (hoặc bị chặn) | 13 | K5 / chặn đúng |
| D39 | Q | gói nạp trả tiền mặt rồi đánh dấu đơn thử → két (nơi P1 lộ) | 29, H14 | báo cáo / Đối soát |
| D40 | Q | đổi cách trả trong 5 giây (tiền mặt ↔ CK) → tổng không đổi, cột tiền mặt / trả lại đúng | 14, 19 | — |
| D41 | Q | xoá đơn (`DELETE /orders/:id`) có ví + điểm → trả đúng, báo cáo trừ | 26, 23 | — |
| D42 | Q | huỷ gói thời hạn có hoàn tiền | 23 | — |
| D43 | — | dữ liệu CŨ: đơn dạng cũ của `gia_lap/donCu.js` (ví một phần, ví mẹ, nợ, chờ thu) → mọi nơi đọc vẫn khớp; thu nợ cũ (`pay-debt`) một lần | 4, 14, 15 | K5 dữ liệu cũ |
| D44 | QA | Giờ vàng + hạng + đợt + topping + voucher tiền + ví + tiền mặt lẻ cùng một đơn (tổ hợp dày) | nhiều | — |
| D45 | — | cuối ngày: báo cáo, Đối soát, lịch sử = Σ đơn (trọng tài) | H9, H12, H13 | báo cáo / Đối soát lệch tổng |

Bảng tình huống lỗi của phiếu: 10 / 10 dòng có đơn phủ. "Bill / App ghi số khác số đã thu" và "màn khách khác quầy" phủ ở MỌI đơn qua H5 / H6 / H18.
Nạp / chỉnh ví tay của chủ quán (`wallets.js` topup / adjust) không phải tiền đơn — chỉ đọc qua `/reports/balance`.

**Tầng đầy đủ** `node cong_cu/khop/chay.js --so 500 --hat <n>`: `sinh.js` rải giỏ từ cùng khuôn (món, cỡ, topping, khách, hạng, GV bật / tắt, đợt, mã,
voucher, ví, cách trả, thao tác sau bán), cùng hạt ra cùng đơn; đơn lệch được rút gọn (bỏ dần từng phần, còn lệch thì giữ) và in giỏ nhỏ nhất. Ghi thời
gian chạy 500 đơn với hạt cố định vào `trang_thai.md`. Đột biến tổ hợp hiếm: `VS-HIEM-GV-DOT-VOUCHER-VI` (chỉ sai khi GV + đợt + voucher tiền + ví cùng đơn)
— tầng nhanh KHÔNG bắt (neo chọn sao cho D44 không đủ điều kiện), tầng đầy đủ hạt cố định PHẢI bắt.

## 7. Đột biến `viec/KHOP-TIEN-1/dot_bien.py` (K3 — khuôn `viec/LAM-TRON-1/dot_bien.py`)

Chép `server/` + `cong_cu/` + `client/src/` ra thư mục tạm (bản chép thật), thay chuỗi (khớp đúng số lần ghi sẵn, không khớp = HỎNG), chạy
`node <tạm>/cong_cu/khop/chay.js`. BẮT = thoát ≠ 0 VÀ dòng `✗` khớp mẫu (đơn + đại lượng + nơi). Có ĐỐI CHỨNG; chạy được từng tên; `--liet-ke`.

| # bản đồ | Đột biến | Đơn bắt |
|---|---|---|
| 1 giá gốc | `VS-GIA-GOC` (giá món trả cho khách lấy nhầm cỡ mặc định) | D01 |
| 2 giá cỡ | `VS-GIA-CO-LON` | D04 |
| 3 topping | `VS-HANG-TREN-TOPPING` | D04 |
| 4 tạm tính | `VS-TAM-TINH` (bỏ SL khi cộng dòng vào tạm tính) | D04 |
| 5 Giờ vàng | `VS-GV-TOPPING-NGOAI` | D05 |
| 6 hạng | `VS-QUAY-LUAT-B` (bản chép quầy) | D06 |
| 7 đợt | `VS-DOT-BO-CONG-HANG` | D06 |
| 8 mã | `VS-MA-BO-TRAN` | D08 |
| 9 voucher | `VS-VOUCHER-PHAN-TRAM-TRUOC` | D10 |
| 10–11 phí / voucher ship | `VS-SHIP-TREN-PHI-SAU`, `VS-PHI-APP-BO-AHA` | D13 |
| 12 quà | `VS-QUA-SAU` | D14 |
| 13 chiết khấu tay | `VS-NHAN-GIAM-TAY` (gỡ chỗ bỏ qua `discount_value` của màn) | D38 |
| 14 tổng | `VS-TONG-BO-DOT` | D06 |
| 15–16 ví / ví mẹ | `VS-VI-ME-TRU-TONG`, `VS-CON-LAI-PHIEN` | D16, D15 |
| 17–18 làm tròn / lẻ vào ví | `VS-LAM-TRON-501`, `BV-LE-VAO-VI` | D03, D17 |
| 19 trả lại | `VS-TRA-LAI-THO` | D02 |
| 20 điểm | `VS-DIEM-TINH-SHIP` | D13 |
| 21 hệ số món | `VS-DIEM-HE-SO-MON` (nhân hệ số rồi làm tròn từng dòng) | D18 |
| 22 mã bill | `VS-DIEM-MA-BILL-HE-SO` | D19 |
| 23 hoàn | `VS-HOAN-DIEM-AM` | D25 |
| 24 hoàn ví cũ | `VS-HOAN-VI-CU` | D37 |
| 25 đền | `VS-DEN-TRAN` | D26 |
| 26 huỷ | `VS-HUY-LE-THU-HOI` | D27 |
| 27 làm lại | `VS-LAM-LAI-TRU-TIEN` | D28 |
| 28 gift | `VS-GIFT-THUONG` | D22 |
| 29 nạp | `VS-NAP-LAM-TRON` | D21 |
| 30 thẻ | `VS-THE-GIA` | D20 |
| 31 kênh | `VS-KENH-PHI` | D23 |
| nơi hiện | `VS-BILL-GIAM-MA` (H6), `VS-BILL-APP-BO-GV` (H18), `VS-MAN-KHACH-PHI` (H5), `VS-BAO-CAO-TONG` (H12), `VS-DOI-SOAT-KET` (H13) | D08, D05, D13, D45, D45 |
| DONVI | `VS-HO-THEO-GIO-CHOT` | D32 |
| tổ hợp hiếm | `VS-HIEM-GV-DOT-VOUCHER-VI` | tầng đầy đủ |

38 đột biến. Neo chuỗi cụ thể (file + chuỗi + số lần khớp) chốt khi viết, ghi bảng "đột biến → đơn → câu kết luận" vào `trang_thai.md`.

## 8. Ca thử ↔ nghiệm thu (đếm 1–1)

| Nghiệm thu | Bằng chứng |
|---|---|
| Bản đồ phủ đủ đại lượng, file:dòng, tên hàm, tóm tắt lời thường | `ban_do_so_tien.md` — 31 đại lượng, 19 nơi; kiểm máy 331 trích dẫn (0 lỗi) |
| Trọng tài: ≥ 1 ca / luật, có phân số lẻ, số tính tay | `thu_KHOPTIEN1.js` nhóm T: 24 hàm × ≥ 1 ca |
| Tầng nhanh xanh trên main HOẶC đỏ đúng chỗ lệch thật | `node cong_cu/khop/chay.js`; lệch thật → Phát hiện + `## Câu hỏi` |
| Đột biến mỗi đại lượng, đúng câu, đối chứng, từng tên | `python3 viec/KHOP-TIEN-1/dot_bien.py` (38 tên; bảng mục 7) |
| Tầng đầy đủ 500 đơn hạt cố định, có thời gian, đột biến tổ hợp hiếm bắt được | `node cong_cu/khop/chay.js --so 500 --hat 1`; `VS-HIEM-GV-DOT-VOUCHER-VI` (sống ở tầng nhanh, bắt ở tầng đầy đủ) |
| K5: tổ hợp hợp lệ không bị báo lệch, kể cả dữ liệu cũ | D09, D11, D17, D20, D21, D33, D38, D43 + mọi đơn xanh trên main |
| Không đổi hành vi tiền | `git diff origin/main -- server/ client/src/` rỗng |

**Ca bài thử `thu_KHOPTIEN1.js`** (đỏ trên gốc vì `cong_cu/khop/` chưa có — như tiền lệ TU-THU-1; mỗi ca còn được khoá bằng đột biến riêng trên code mới):
T1–T24 trọng tài; K1 an toàn (biến máy thật → TỪ CHỐI thoát 3, không dựng máy); K2 dòng lệch đúng dạng; K3 dòng tổng + mã thoát (lệch → 1, sập → 2);
K4 so chéo bắt lệch giữa hai nơi; K5 cùng hạt → cùng đơn (bộ sinh tất định); K6 rút gọn trả giỏ nhỏ hơn mà vẫn lệch.

**Luồng hợp lệ phải KHÔNG bị báo lệch (K5):** luồng chặn đúng luật (voucher % trong GV, trả ví cho thẻ / nạp, mã sai, giảm tay) kiểm là CHẶN / BỎ bằng
`status` + `code` — không tính là lệch tiền; đơn giảm 0đ; đơn hoàn hết (điểm về 0 chứ không âm); đơn dạng cũ (D43).

**Đường song song phải canh:** quầy có 3 lối chốt (chốt tay, xác nhận tay, tiền về) + `POST /orders` thẳng → D01 / D04 / D15 / D02 dùng đủ bốn; App có 3 cách
trả (ví, QR, ví + QR); điểm mã bill có 2 cửa (`/nhap-ma-bill` D03, `/nhan-diem` D19); màn khách đi `dungTuThan` riêng (`server/utils/manKhach.js:171`);
bill dùng ở 3 nơi cùng một hàm + bill dự phòng (`tienDuPhong`); thay đổi tiền sau bán: hoàn, hoàn cũ, đền, huỷ, xoá, làm lại, đổi cách trả, thu nợ cũ, huỷ gói.

## 9. Gói dữ liệu cho App KH (`xuat_mau_app.js`, `thu_app_kh.md`)

Chạy tầng nhanh với `--xuat <thư mục>`: mỗi đơn App một file JSON `{ don, yeu_cau, tra_loi: { menu, bao_gia, dat, don, don_chi_tiet, toi, vi, diem },
phai_hien: { tong, giam[], dong_bill[] (chữ + số), thanh_toan[], diem } }`. Thư mục phải mới / rỗng. `thu_app_kh.md` mô tả trường và cách chat App KH dùng:
đưa `tra_loi` vào hàm vẽ của App → số hiện ra phải bằng `phai_hien`. Không gửi đi đâu; chủ quán chuyển file như mọi thư hai chat.

## 10. An toàn (Soát bảo mật của phiếu)

Nạp `cong_cu/tu_thu/chay.js` đầu tiên: A1 của `gia_lap` từ chối khi thấy biến máy thật (thoát 3), khoá `fetch` / DNS chỉ `127.0.0.1`. Kho tạm trong thư mục
tạm, xoá khi xong. Ahamove / ngân hàng giả cục bộ. Khoá App KH giả ngẫu nhiên đặt SAU A1. Không đọc `.env`, không nối Turso, không mở route mới. Đăng ký
trong bộ kiểm với `MT_SACH` (phép `thieuMtSach`, `kiem_tra_truoc_khi_giao.js:1154`).

## 11. Thời gian

Tầng nhanh: một máy chủ, 45 đơn × ~25 lời gọi nội bộ → ước 30–55 s; trần phiếu 90 s, bài tự cảnh báo > 80 %. `thu_KHOPTIEN1.js` ~3 s. Tầng đầy đủ 500 đơn
~6–10 phút (ngoài `npm test`). Đo thật CHẠY RIÊNG, ghi `trang_thai.md` (K8).

## 12. Câu hỏi cho chủ quán (đã có đề xuất — bạn chỉ cần xác nhận)

- **Q1 — Lệch thật đã thấy khi đọc** (bản đồ P1 két đơn thử, P2 báo cáo ngày cột tiền mặt / ví mẹ, P3 dòng món trong App, P10 hạng / mã hết hạn giữa lúc
  tạo QR và tiền về). Tầng nhanh sẽ chạm một số chỗ này và ĐỎ; đã đăng ký vào bộ kiểm thì đỏ là chặn mọi việc.
  **Đề xuất (A):** mỗi lệch thật một dòng trong `cong_cu/khop/da_biet.js` (mã phát hiện + đơn + đại lượng + số đang ra), bộ kiểm in `ĐÃ BIẾT` thay vì đỏ, và
  **đỏ nếu dòng ĐÃ BIẾT không còn tái hiện đúng số** (sửa xong phải xoá dòng); mỗi dòng chỉ thêm khi bạn duyệt; mặc định rỗng; mở việc sửa riêng cho từng
  lệch. Lưu ý: đây gần với "nới phép" (K8) — nên chỉ làm khi bạn đồng ý rõ.
  **(B):** không có danh sách — tầng nhanh chưa đăng ký vào bộ kiểm cho tới khi các lệch được sửa; việc này giao lệnh chạy tay + báo cáo lệch.
- **Q2 — Làm tròn khi sổ chưa chốt** (P4): giảm hạng làm tròn theo DÒNG hay theo LY? Hai cách lệch 1đ ở giá lẻ (38.250đ × 7 %). **Đề xuất:** theo DÒNG (đúng số
  khách trả), mọi phép % làm tròn nửa lên tới 1đ; nơi đọc giá ly lệch 1đ → xử lý theo Q1.
- **Q3 — Tầng đầy đủ:** **Đề xuất:** làm trong việc này (ước ~2.450 dòng nhờ dùng lại hàm giả lập); đếm lại sau tầng nhanh, vượt 2.500 thì tách KHOP-TIEN-2 và báo.
- **Q4 — Đăng ký vào bộ kiểm ở đâu.** Cổng A13 chạy `npm test` và `--day-du` với trần 900 s mỗi lệnh (`tu_chay/cong.js:322`). Đo lượt này trên máy mây (HEAD
  ed6177c, kho nông): `npm test` ~990 s (06:07:49 → 06:24:19) — đã vượt trần; LOI-NHO-1 đo `--day-du` 1003 s. Kết quả 242 đạt · 3 hỏng — cả 3 hỏng do kho nông
  thiếu lịch sử git (`thu_BH2`, `thu_SAOLUUDEM1`, `thu_NDAPI1`), không phải lỗi code. **Đề xuất:** `thu_KHOPTIEN1.js` (~3 s) vào phần thường; tầng nhanh (~45 s)
  CHỈ ở `--day-du` (cạnh giả lập). Phiếu ghi "đăng ký vào `kiem_tra_truoc_khi_giao.js`" — chỗ đặt trong file là bạn quyết. Nâng trần A13 / tách bộ kiểm là
  việc của khung, không thuộc việc này.
- **Q5 — So "lưới món" của quầy (bản chép).** Lưới món tính theo LY, giỏ máy chủ theo DÒNG — khác nhau khi SL > 1 (P9). **Đề xuất:** so lưới món với trọng tài
  theo LY (đúng cái quầy hiện cho một ly), không so với tổng dòng — tránh đỏ oan cho thứ chỉ để xem.
- **Q6 — Đơn chương trình đặc biệt (CT-1b)** đang chờ bạn duyệt: **Đề xuất:** chưa đưa vào lượt này; thêm khi CT-1b gộp.

## 13. Soát kế hoạch (agent chỉ đọc) — đã sửa gì

Agent soát theo 4 câu. Đã sửa: (1) dùng lại hàm đặt đơn của `dungDuLieu` + gọi `dungMonThu` (~−150 dòng) → tầng đầy đủ quay lại việc này (Q3);
(2) thêm đơn cho #13 chiết khấu tay (D38), #24 hoàn ví cũ (D37), điểm không tính phí giao (D13), Giờ vàng hết giữa chừng phía quầy (D36), két đơn thử / P1
(D39), cửa `/nhan-diem` (D19), đổi cách trả (D40), xoá đơn (D41), huỷ gói (D42), dữ liệu cũ + thu nợ cũ (D43); (3) thêm đột biến cho #1, #4, #13, #24, đổi tên
#21 cho khỏi lẫn #22, thêm đột biến tổ hợp hiếm; (4) thêm nơi đọc: các báo cáo `/sales` `/products` `/balance` `/staff`, bill dự phòng `tienDuPhong`, két
đơn thử, thông báo tiền về, menu App, hàng đơn App ở quầy, `/gift-card/da-mua`, `/the-vi`; (5) ghi rõ dòng phiếu "điểm tính phần trừ ví" trái QĐ 136 → theo
sổ QĐ; (6) Q1 thêm phương án B và lưu ý K8; Q4 nói rõ là chỗ bạn quyết.
