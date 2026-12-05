# GIOI-THIEU-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (04.12.2026)
- Nhánh: `viec/GIOI-THIEU-1`; `git status --short` rỗng (cây sạch).
- HEAD `530cc74` · FETCH_HEAD `530cc74` — bằng nhau (`merge-base --is-ancestor FETCH_HEAD HEAD` = 0), không kéo.
- `git log --oneline -3`:
  - 530cc74 PHIEU: GIOI-THIEU-1 — chat ban 46 soan theo DUYET_TRUOC_10122026 (chu quan 03.12) — mo som theo chu quan 04.12 18:54
  - eb5eab8 Merge pull request #148 from pos-tuquyduong/viec/HUONG-DAN-PHA-1
  - ea3de22 HUONG-DAN-PHA-1: chat ban 46 soat lan cuoi — ghep main, 78/78, dot bien 71/71, HEAD DA KIEM b1a2c827

## Bước 2 — đã đọc
Phiếu; CLAUDE.md; KHUON_LOI.md; LUAT_XAY_APP.md; QUYET_DINH_CHU_QUAN.md (10.11, 11.11 c, 12–14.11 VOUCHER-2); code thật — file:dòng ghi ở
`ke_hoach.md` mục 0. Phiếu nhắc `claude/DUYET_TRUOC_10122026.md` — file này KHÔNG có trong kho (`find . -name "DUYET_TRUOC*"` rỗng); khung lấy từ phiếu +
QUYET_DINH 10.11.

## Bước 3 — kế hoạch
- `ke_hoach.md` viết xong; agent phụ soát 4 câu (kết quả ở `ke_hoach.md` mục 9).
- Phiếu "Chờ duyệt kế hoạch" → commit, push, DỪNG ở bước 3. Câu hỏi cho chủ quán ở `ke_hoach.md` mục 8 (chép xuống dưới).

## Câu hỏi
Xem `ke_hoach.md` mục 8 (Q1–Q4) — mỗi câu đã có đề xuất của máy; chat / chủ quán chỉ cần xác nhận hoặc đổi.

## Sự cố sau bước 3 — bộ kiểm đỏ vì kho nông (04.12)
- Stop hook báo `npm test` đỏ 3 phép (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2) — nguyên nhân: kho mở dạng nông (`git rev-parse --is-shallow-repository` = true),
  thiếu commit cũ (`fatal: bad revision 'cbbb809..HEAD'`). Không do việc này (chỉ đổi `viec/GIOI-THIEU-1/`).
- Xử lý theo bước 1.3: `git fetch -q --unshallow origin viec/GIOI-THIEU-1` → kho đủ lịch sử → `npm test`: PASS 165 · FAIL 0 · CẢNH BÁO 1.

## Phiên 05.12 — lệnh "GIOI-THIEU-1 tiep" (máy chủ trước, giao diện chờ mẫu)
### Bước 1 (phiên tiếp)
- Hook mở phiên kéo `ccd113b2 → ea3f0db1`; HEAD `ea3f0db1` · FETCH_HEAD `ea3f0db1` — bằng nhau; kho không nông.
- `git log --oneline -3`: ea3f0db1 PHIEU (chat bàn 46 duyệt kế hoạch) · ccd113b2 sự cố kho nông · ac65d591 kế hoạch.
- Duyệt (phieu.md cuối): Q1 đơn đầu = có tiền thật > 0, đơn chỉ nạp / chỉ thẻ không tính → máy dùng vị từ "có ít nhất một dòng món `product_id > 0`"
  thay cho "không phải đơn nạp" (phủ cả chỉ nạp lẫn chỉ thẻ). Q2–Q4 như đề xuất. Giao diện 4a/4b/4c CHỜ dòng `MẪU ĐÃ DUYỆT: GIOI-THIEU-1`.

### Bước 4–7 — máy chủ + bài thử + /api/kh (05.12)
- Bài thử `cong_cu/thu_GIOITHIEU1.js` viết TRƯỚC, chạy trên gốc: 2 đạt · 23 hỏng (`bang_chung_do.txt`). Sau vá: 43 đạt · 0 hỏng.
- Bài cũ sửa danh sách trắng `/toi` (LUAT §6.7): `thu_KH1.js` E1 (thêm `gioi_thieu`, 15 trường) — gốc 156·1 hỏng, vá 157·0;
  `thu_ANHMON2.js` E6 — gốc 25·1 hỏng, vá 26·0 (chạy bằng `viec/GIOI-THIEU-1/chay_goc.py`).
- `thu_DOISOAT1.js` H2 (trần 68 câu SQL) đỏ khi thêm câu mới → KHÔNG nới (K8): gộp ba số giới thiệu vào câu voucher có sẵn.
- `thu_HOPDONG_KH.js` 146·0 (hợp đồng v34 tạm).

### Đột biến — `python3 viec/GIOI-THIEU-1/dot_bien.py` → 30/30 bị bắt, đối chứng xanh (43 đạt · 0 hỏng)
| Chỗ vá | Đột biến → ca bắt |
|---|---|
| maKhach.js gọi ghiKhiDangKy (cùng giao dịch đăng ký) | BV-dang-ky-khong-goi → B1a · VS-dang-ky-nuot-loi → B1j · BV-xac-minh-khong-truyen-ma → B1a |
| gioiThieu.js ghiKhiDangKy | VS-bo-khach-moi-that → B1f · VS-tu-moi → B1h · VS-bo-kiem-changes-dang-ky → B1i · VS-ma-phan-biet-hoa → B1b |
| gioiThieu.js layMa | VS-ma-la-sdt → A2a |
| gioiThieu.js chotDonDau | VS-bo-kiem-changes-chot → B2b · VS-kiem-roi-ghi → B2g · VS-tien-that-tinh-qua → B2c · VS-bo-dieu-kien-co-mon → B2c · VS-tran-lon-hon-bang → B2e · VS-tran-khong-theo-thang → B2f · VS-cong-tac-tat-van-phat → B2k · VS-chot-nem-ra-don → B2m |
| orders.js gọi chotDonDau (tạo đơn, pay-debt) | BV-don-khong-chot → B2a · BV-pay-debt-khong-chot → B2l |
| settings.js cổng chủ quán + kiemCaiDat | VS-settings-khong-chi-chu → A1d · BV-settings-khong-kiem → A1b · VS-mau-tat-van-dung → A1b · VS-tran-4-chu-so → A1c · VS-tran-mac-dinh → A1a |
| kh/index.js /toi | BV-toi-khong-gioi-thieu → C1a · VS-toi-them-truong → C1a · VS-toi-tat-van-ma → C1c |
| customers-v2.js hồ sơ | BV-quay-khong-hien → B3a |
| backup.js | BV-backup-khong-khoa → M3 |
| doiSoat.js | BV-doisoat-tien-giam → D1a · VS-doisoat-tinh-don-huy → D1c |
- VS-doisoat-tinh-don-huy lúc đầu SỐNG (D1b không bắt: mọi lối huỷ đều trả voucher qua `traLuotMa`, nên lọc `status` chỉ còn tác dụng với dữ liệu cũ) →
  thêm ca D1c (đơn huỷ thẳng trong CSDL, voucher còn gắn đơn) → BẮT.

### Giao diện 4a–4c (05.12 11:08 — chủ quán duyệt mẫu, báo qua lệnh "Chủ quán đã duyệt mẫu 4a–4c … làm tiếp")
- Phiếu chưa có dòng `MẪU ĐÃ DUYỆT: GIOI-THIEU-1` (máy không sửa phiếu); lời duyệt nhận trực tiếp trong lệnh phiên — chat ghi dòng đó vào phiếu khi ghi sổ.
- 4a `client/src/pages/CaiDat/GioiThieu.jsx` (MỚI) gắn dưới `<MauVoucher />` trong `Settings.jsx`: công tắc · 2 ô chọn mẫu (chỉ mẫu đang bật, giữ mẫu đã chọn nếu
  bị tắt và ghi "(đang tắt)") · trần / tháng (trống = 10) · một lệnh `PUT /settings` 4 khoá · không phải chủ quán: ô khoá, không nút Lưu, dòng "Chỉ chủ quán đổi".
- 4b `HoSoKhach.jsx`: dòng 🤝 chỉ xem (mã khi công tắc bật · được giới thiệu bởi tên (SĐT che giữa) · đã giới thiệu n người); không có gì thì ẩn dòng.
- 4c `DoiSoat.jsx` khối voucher: "Voucher giới thiệu: đã phát · đã dùng (giảm …)".
- `(cd client && npm run build)` → dist mới.

### Bộ kiểm sau giao diện
- `node kiem_tra_truoc_khi_giao.js --day-du` lần 1: PASS 168 · FAIL 1 — `thu_GIAODIEN5.js` E1b: emoji trong tiêu đề `GioiThieu.jsx` (luật kho: tiêu đề dùng
  icon lucide) → đổi sang `<Handshake className="ic" />`, build lại. Lần 2: **PASS 169 · FAIL 0 · CẢNH BÁO 1**.
- Dựng thử 4a + 4b bằng Playwright (dữ liệu giả, thư mục nháp — không vào kho): chủ quán thấy nút Lưu; quản lý: ô khoá, không nút Lưu, dòng "Chỉ chủ quán đổi";
  dòng hồ sơ hiện "Mã giới thiệu: K7QM2XPA · Được giới thiệu bởi: Chị Lan (0901…234) · Đã giới thiệu: 3 người". 4c chưa dựng thử.

## Soát bảo mật
Subagent độc lập (lời nhắc lệnh soat-bao-mat của kho), diff `530cc746^..932b4b0e`. **Trước lọc 5 · sau lọc 0.**
- Dò / liệt kê mã giới thiệu 8 ký tự — 2/10: `crypto.randomInt`, 31^8 tổ hợp; cửa xác minh trả GIỐNG NHAU dù mã đúng hay sai; mã chỉ đọc khi hồ sơ vừa tạo
  sau OTP → mỗi lần thử tốn một SĐT mới + một OTP thật.
- Tự mời / vòng mời ăn voucher — 2/10: chặn `nguoi.phone === sdt`; khách mới thật (`!t.trung` + `coDonChuaHuy`); thưởng cần đơn tiền thật > 0 trừ quà + có món;
  trần / tháng. Lạm dụng cần SIM + tiền thật — rủi ro nghiệp vụ đã thiết kế.
- Đua phát hai lần — 1/10: `ON CONFLICT(duoc_moi) DO NOTHING` + `changes`; `UPDATE … AND don_id IS NULL` + `changes === 1`, đếm trần sau, cùng giao dịch ghi.
- Khách A đọc của B qua `/toi` — 1/10: `/toi` sau `xacThucKhach`, dùng `req.khach.phone` từ token.
- Lộ SĐT người giới thiệu ở hồ sơ quầy — 2/10: route nhân viên (`authenticate`), nhân viên vốn tra được SĐT khách; App KH không có đường đọc SĐT người khác.
- Đã xét thêm, không thấy vấn đề: cổng chủ quán trong settings trước mọi ghi; SQL tham số hoá; giá trị voucher từ mẫu máy chủ; `pos_gioi_thieu` trong
  `BANG_KHONG_KHOI_PHUC`.
- Người soát CHƯA KIỂM: chỉ đọc code; chưa đọc thân `phatVoucher` (có sẵn, không đổi); không xét `client/src` (kiểm quyền phía máy khách không tính).

SOÁT BẢO MẬT: ĐẠT

## Soát lần 1 (/ra-soat, subagent độc lập, diff `530cc746^..932b4b0e`) — KHÔNG ĐẠT
Báo cáo (chép ý chính, đủ từng mục):
- LỖI 1 `gioiThieu.js` DON_DAU — K3/K5 đột biến SỐNG: bỏ vế tài khoản (`balance_amount` + `parent_balance_amount`) → bài vẫn 43·0 (thiếu ca đơn đầu trả bằng tiền
  nạp thật).
- LỖI 2 `gioiThieu.js` DON_DAU — K3 đột biến SỐNG: bỏ `payment_status = 'paid'` → 43·0 (B2l dùng tiền mặt 0 nên vế tiền thật đã chặn — che vế "thu đủ").
- LỖI 3 `gioiThieu.js` DON_DAU — LUAT §2 "một quy tắc một hàm": chép công thức `tienTraDon` sang SQL và chép LỆCH (không trừ phí giao, không trần total) →
  món trả trọn bằng voucher / quà, tiền mặt chỉ bằng phí giao vẫn được tính "tiền thật > 0".
- LỖI 4 `ke_hoach.md` Phát hiện sai: E8 không canh `nang_cap/` — thật ra `thu_SAOLUU2.js` D2c đã canh.
- LỖI 5 kế hoạch hứa ca "mã ≥ 17 ký tự" và "App A không thấy số của B" (LUAT §4) — bài thử chưa có.
- LỖI 6 (nhẹ) voucher cảm ơn phát từ đơn QUẦY ghi `nguoi: 'app_kh'`.
- NGHI NGỜ: đơn nạp + món giá 0; "chỉ gift card" (grep gift trong server/ = 0); trần tháng khi hai bạn của cùng người chốt cùng lúc sát trần chưa có ca;
  4a công tắc hiện bật khi mẫu đã tắt.
- NGHIỆM THU 7/9 — thiếu E1 (npm test sau vá, --day-du, cong.js, soát bảo mật chưa ghi), E2 (thử tay chưa có mục).
- ĐƠN GIẢN: docCaiDat 6 câu đọc; câu đếm thưởng tháng viết hai lần; GET sinh mã (ghi trong lệnh đọc) nên ghi rõ chủ ý; chưa có quy tắc đối soát CẦN XEM.

### Vòng sửa 1
| Lỗi | Sửa | Ca · đột biến |
|---|---|---|
| 1 | — (code đúng, thiếu ca) | B2o đơn đầu trả trọn bằng tiền nạp thật → thưởng 1 · VS-bo-tai-khoan-khoi-tien-that |
| 2 | — (code đúng, thiếu ca) | B2p đơn partial (tài khoản 10.000 + nợ 11.000) → chưa chốt · VS-bo-da-thu-du |
| 3 | `gioiThieu.js` laDonDau: đọc đơn (completed + paid + co_mon) rồi gọi hàm chung `tienTinhDiem({ ...o, tien_hang_diem: null })` = ĐÚNG `tienTraDon` (diemThat.js — `tien_hang_diem == null` trả thẳng tienTraDon). `diemThat.js` ngoài Phạm vi (người gác chặn xuất thêm `tienTraDon`) nên dùng hàm đã xuất. Chốt = UPDATE `don_id IS NULL` + changes, cùng giao dịch ghi (khoá từ câu đầu) | B2q món trả trọn bằng quà, tiền mặt chỉ bằng phí giao → chưa chốt · VS-tinh-phi-giao (đưa đúng lỗi cũ trở lại); VS-tien-that-tinh-qua, VS-bo-dieu-kien-co-mon dời neo |
| 4 | `ke_hoach.md` Phát hiện gạch + ghi đúng | — (hồ sơ) |
| 5 | — | B1k mã 17 ký tự (CSDL có đúng chuỗi đó) → bỏ qua; 16 → khớp · VS-ma-dai-khong-chan, VS-ma-dai-chan-16; C1d khách B gọi /toi kèm SĐT A → số của B · VS-toi-theo-tham-so |
| 6 | voucher cảm ơn không ghi người phát (như ưu đãi khách mới signup-codes.js) | — (nhẹ) |
| nghi 4a | `GioiThieu.jsx`: bật mà mẫu đã chọn tắt / xoá → dòng đỏ "Đang KHÔNG chạy…" (dựng thử Playwright: hiện đúng) | CHƯA KIỂM tự động (giao diện) |
| đơn giản | `demThuongThang` — MỘT câu đếm cho chốt thưởng + /toi; chú thích "GET sinh mã là chủ ý". docCaiDat 6 câu đọc nhỏ GIỮ — chưa đo, không tối ưu sớm (LUAT §1.3) | VS-tran-khong-theo-thang dời neo vào hàm chung |
- Bài: `thu_GIOITHIEU1.js` 48 đạt · 0 hỏng (43 → 48: B1k, B2o, B2p, B2q, C1d).
- Đột biến sau vòng 1: `python3 viec/GIOI-THIEU-1/dot_bien.py` → đối chứng 48·0, **36/36 bị bắt** (30 cũ, 5 dời neo + 6 mới: VS-bo-tai-khoan-khoi-tien-that, VS-tinh-phi-giao, VS-bo-da-thu-du, VS-ma-dai-khong-chan, VS-ma-dai-chan-16, VS-toi-theo-tham-so).

## Soát lần 2 (/ra-soat, subagent độc lập) — KHÔNG ĐẠT, chỉ lỗi NHẸ
- NGHIỆM THU 9/9 có bằng chứng code. Vòng sửa 1 sửa đúng cả 6 lỗi; laDonDau an toàn đua; tienTinhDiem với tien_hang_diem null = tienTraDon (diemThat.js:48-50).
- LỖI 1 (NHẸ, K3): vế `tien_hang_diem: null` không có ca khoá — đột biến `tienTinhDiem(o) > 0` SỐNG (đơn đầu chỉ món tắt điểm → tien_hang_diem 0 → bỏ oan).
- LỖI 2 (NHẸ, tối ưu): dò sớm không lọc `g.don_id IS NULL` → mọi đơn sau của khách đã chốt mở thêm một giao dịch ghi (khoá ghi) trên đường bán hàng.
- LỖI 3 (NHẸ, K1/K4): ba NGHI NGỜ của soát lần 1 chưa có dòng xử lý.
- NGHI NGỜ: đọc đơn trong giao dịch không có ca chứng minh cần (P3 sống); trần tháng khi hai bạn của cùng người chốt cùng lúc chưa có ca; đơn mua gói kèm
  món 0đ; soát bảo mật làm trước vòng sửa 1.
- Đột biến người soát tự thêm: P2 bỏ `status = 'completed'` SỐNG (vế phòng thủ, không đường tới); P4 bỏ trần total, P5 bỏ riêng parent_balance SỐNG (thuộc hàm
  chung diemThat.js, ngoài việc này); P6 vượt trần vẫn phát BẮT (B2e).

### Vòng sửa 2
| Lỗi | Sửa | Ca · đột biến |
|---|---|---|
| 1 | — (code đúng, thiếu khoá) | B2r đơn đầu chỉ món tắt điểm (tien_hang_diem 0), tiền mặt → chốt, thưởng 1 · VS-quen-null-tien-hang-diem |
| 2 | `gioiThieu.js` chotDonDau: dò sớm thêm `AND g.don_id IS NULL` — khách đã chốt không mở giao dịch; chốt thật vẫn do UPDATE `don_id IS NULL` + changes | B2s đơn sau của khách đã chốt mở đúng số giao dịch như đơn khách không được mời (bài đếm beginTransaction) · VS-do-som-khong-loc. Dời: VS-kiem-roi-ghi = bỏ `don_id IS NULL` trong UPDATE → B2g; VS-bo-kiem-changes-chot = bỏ kiểm `changes` → B2g |
| 3 | xử lý từng nghi ngờ — dưới đây | — |
- Nghi ngờ soát lần 1 / 2, từng mục:
  - Đơn nạp kèm món giá 0: KHÔNG xảy ra — đường thẳng chặn nạp gộp món (`orders.js` NAP_KHONG_GOP "Nạp tiền làm đơn riêng — không gộp với món, gói hay thẻ").
  - "Chỉ gift card" (Q1): kho không có thẻ quà tặng (grep gift trong server/ = 0); "chỉ thẻ" = thẻ hạng (dòng product_id âm) → vế có món product_id > 0 phủ.
  - Đơn mua gói kèm món 0đ lấy ngay: mua gói ở đường thẳng đang chặn (`orders.js` GOI_TAM_DUNG) → không đi tới chốt; nếu mở lại mua gói thì xem lại — ghi Phát hiện.
  - Trần tháng khi hai bạn của CÙNG người chốt cùng lúc sát trần: lập luận — giao dịch ghi khoá từ câu đầu (database.js beginTransaction `transaction("write")`),
    đếm sau UPDATE trong cùng giao dịch. **CHƯA KIỂM** bằng ca tất định (B2g chỉ phủ hai đơn của CÙNG người được mời).
  - Đọc đơn TRONG giao dịch (P3 sống): chỉ có tác dụng khi một lệnh huỷ chen giữa đọc và chốt; phiếu B2 không thu hồi → rủi ro thấp. **CHƯA KIỂM**.
  - Soát bảo mật trước vòng sửa 1: vòng 1–2 chỉ đổi vị từ đơn đầu (máy chủ tự đọc đơn từ CSDL) + dò sớm + thêm ca; người soát lần 2 đọc lại, không thấy lỗ mới.
- Bài: `thu_GIOITHIEU1.js` **50 đạt · 0 hỏng**. Đột biến: đối chứng 50·0, **38/38 bị bắt** (thêm VS-do-som-khong-loc, VS-quen-null-tien-hang-diem).
