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
