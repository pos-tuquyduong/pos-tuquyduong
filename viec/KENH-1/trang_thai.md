# KENH-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (13.12.2026)
- Nhánh: viec/KENH-1
- HEAD 27f4da7 · FETCH_HEAD 27f4da7 — bằng nhau, không kéo.
- git log --oneline -3:
  - 27f4da7 PHIEU: KENH-1 — ghi đúng mã main
  - 91bd550 PHIEU: KENH-1 — bán theo kênh (Grab · ShopeeFood · Be · Xanh SM), chủ quán trả lời demo 13.12 14:38
  - 961212f Merge pull request #227 from pos-tuquyduong/viec/TAM-DUNG-BH-2

## Bước 2–3 — đọc + kế hoạch (13.12.2026)
- Đã đọc: phieu.md, CLAUDE.md, KHUON_LOI.md, QUYET_DINH_CHU_QUAN.md (01–02.11 "Bán trên nền tảng"), thiet_ke/THIET_KE_DOT2.md M5–M6,
  thiet_ke/demo_dot2.html tab 3, ban_mau_pos/DAC_TA.md, code orders.js (taoDon, huỷ), hoaDon.js, doiSoat.js, bat_bien.js, backup.js, helpers.js,
  chongTrung.js, banHang.js, donQuay.js, refunds.js, damages.js, don-mo-rong.js, goi-nap.js, nhatKyCaiDat.js, hangDoiIn.js, client hoaDon.js.
- Bản mẫu nền: `bash ban_mau_pos/chay_thu.sh` → TỔNG: 273 đạt · 0 hỏng.
- Kế hoạch: `viec/KENH-1/ke_hoach.md`. Agent phụ chỉ đọc soát theo 4 câu → 6 lỗi kế hoạch + gợi ý, đã sửa vào kế hoạch (mục 12).
- Người gác chặn 2 lệnh (luật B-CD-VITRI: lệnh có `cd` phải đứng đầu, không heredoc / chuyển hướng) — viết file bằng công cụ Write thay vì heredoc.
- Phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** → commit, push, DỪNG.

## Bước 1 (làm tiếp — 16.12.2026)
- Nhánh: viec/KENH-1 · HEAD df599d7 · FETCH_HEAD df599d7 — bằng nhau (hook mở phiên đã kéo a58726d → df599d7).
- git log --oneline -3:
  - df599d7 PHIEU: KENH-1 — chat duyệt kế hoạch (Q1 theo demo 01.11 + bản mẫu trước, Q2–Q11 theo đề xuất, làm 1a)
  - a58726d KENH-1: kế hoạch (chờ duyệt) — đơn sàn đi đường riêng server/kenh/, đề xuất chia 1a / 1b, 11 câu hỏi kèm đề xuất
  - 27f4da7 PHIEU: KENH-1 — ghi đúng mã main
- Phiếu dặn "ghép `origin/main` vào nhánh trước khi code": KHÔNG làm được — người gác chặn `git fetch origin main` ([GIT-KEO]: "kéo nhánh chỉ đúng
  hai dạng … merge, rebase vẫn cấm") và `gh` ([B-CHUONGTRINH]). Theo luật không lách → code trên nền 961212f, chat ghép main lúc gộp
  (bước nâng cấp đặt số 089 như phiếu ghi "bước nâng cấp kế tiếp 089").

## Bước 4a — bản mẫu TRƯỚC (16.12.2026)
- Sửa `ban_mau_pos/ban_mau_pos.html` (hàng chip kênh trên ô khách, khung đơn sàn, ✎ giá, xem trước 4 tờ, chống trùng mã, 📦 Đơn lọc 🛍 Sàn,
  huỷ "Sàn huỷ" + đã pha chưa, mục 🛍 Kênh bán) + bài mới `ban_mau_pos/thu/thu_kenh.js` (53 phép) + `DAC_TA.md` (mục Bán theo kênh, số phép).
- Đỏ trên bản mẫu gốc: `ReferenceError: KENH is not defined` (sập). `bash ban_mau_pos/chay_thu.sh` → **TỔNG: 326 đạt · 0 hỏng** (trước 273; 12 bài cũ giữ nguyên số).
- Chọn khi phiếu / kế hoạch chưa nói (ghi để chủ quán xem bản mẫu): giá kênh tính từ giá NIÊM YẾT (đợt giảm của quầy không áp vào kênh); in xong đơn sàn
  thì màn về "Tại quầy"; phiếu pha chế của đơn sàn theo tick Cài đặt in như đơn quầy (mặc định tắt); huỷ đơn sàn được dùng cả 5 lý do cũ + "Sàn huỷ".
- **Chờ chủ quán xem bản mẫu** (mở `ban_mau_pos/ban_mau_pos.html`, chip GrabFood trên ô khách) — không dừng chờ (phiếu 16.12), lệch thì sửa ở vòng sau.

## Bước 4–7 — bài thử, máy chủ, quầy (16.12.2026)
- Bài thử ĐỎ trước: `viec/KENH-1/bang_chung_do.txt` — thu_KENH1a (gốc 8 đạt · 80 hỏng → vá 88 · 0; 8 ca xanh trên gốc đều là ca K5), bản mẫu
  thu_kenh (gốc sập ReferenceError → 326 · 0), bài cũ đổi vì hành vi đã duyệt: thu_KHO1 (J2b), thu_KHO2b (H4a), thu_NDAPI1 (A2 34 → 35),
  thu_DONGOP1 (A9 + A9b). Mỗi bài một dòng `SỐ CA`.
- `npm test` lần đầu sau máy chủ lộ "no such column: id" (dọn dữ liệu thử gom bảng theo đơn bằng `SELECT id`) → `pos_don_kenh` thêm cột `id`
  + ca K28c chạy dọn thật (đỏ trên bản vá cũ 81/1). Kho nông → `git fetch -q --unshallow origin viec/KENH-1` (bước 1.3), NDAPI1 / SAOLUUDEM1 mới chạy được.
- Máy chủ: `server/nang_cap/089_ban_kenh.js`, `server/kenh/{tinh,duLieu,duong}.js`, gắn `/api/pos/kenh` ở `server/index.js`; nhánh đơn sàn trong
  `orders.js` (huỷ "Sàn huỷ", xoá → 409), `damages.js` (đền → 400), `hoaDon.js` (khối kenh, thanh toán "san"), `donQuay.js` (nguồn san), `doiSoat.js`
  + `reports.js` (dòng Đơn sàn, san_revenue), `backup.js` (3 trang, không khôi phục), `donThu.js`, `nhatKyCaiDat.js`.
- Quầy (`client/src/`): `BanHang/{kenh.js,HangKenh.jsx,GioKenh.jsx}` + nối `BanHangMoi.jsx`, `ManKetThuc.jsx`; in `utils/hoaDon.js`, `InvoicePreview.jsx`,
  `utils/inPhieu.js`; `utils/api.js` (`kenhApi`); huỷ `HopHuyDon.jsx` + `Orders.jsx`; lọc 🛍 Sàn `Orders/{donGop.js,DanhSachDon.jsx}`; Cài đặt ›
  `Kenh/CaiDatKenh.jsx` + `CaiDat/theCaiDat.js`, `Settings.jsx`, `QuanLy/menu.js`. `(cd client && npm run build)` → dist đã commit.
- Lệch nhỏ so với bản mẫu (chủ quán xem khi thử tay): (1) màn "Xem trước & In" ở quầy hiện 2 tờ bill (túi + nội bộ); tem + phiếu pha chế in
  theo Cài đặt in như đơn quầy ở màn kết thúc, không hiện trong xem trước. (2) Nút 🛍 Sàn ở Lịch sử đơn hiện khi có đơn sàn trong danh sách
  (bản mẫu hiện khi có kênh bật).
- Người gác chặn: `bash <script>` ([B-CHUONGTRINH]) → commit từng file bằng lệnh git nối `&&`; `grep` có chữ bí mật ([B-BIMAT-CHU]) → dùng Grep.

## Đột biến — chỗ vá → đột biến (`python3 viec/KENH-1/dot_bien.py`, có đối chứng trước mỗi bài)
| Chỗ vá | Đột biến (ca phải bắt) |
|---|---|
| `089` UNIQUE (kenh_id, ma_san_chuan) — chặn trùng trong câu ghi | BV-MA-TRUNG (K15) |
| `kenh/duLieu.js` ghi mã sàn CHUẨN | VS-MA-KHONG-CHUAN (K15) |
| `kenh/duong.js` kênh tắt → 400 | BV-KENH-TAT, VS-KENH-TAT-CHI-KIEM-TON-TAI (K2b) |
| giá sửa số nguyên ≥ 0, ghi người sửa | VS-GIA-SUA-AM (K8c), BV-GIA-SUA-BO-NGUOI (K8) |
| `orders.js` đường quầy KHÔNG nhận gia_sua | VS-QUAY-NHAN-GIA-SUA (K9) |
| danh sách trắng khoá thân đơn sàn | VS-KENH-TRANG-THEM-PHONE (K19), BV-KENH-KHONG-NHAN (K19) |
| giảm quán chịu ≤ tổng giá kênh | VS-GIAM-LON-HON-TONG (K8d), VS-GIAM-TONG-CONG-1 (K8e), BV-GIAM-QUAN (K8e) |
| `kenh/tinh.js` phí / thuế trên tổng TRƯỚC giảm, làm tròn 1.000 | VS-PHI-TREN-TONG-SAU-GIAM (K7c), VS-LAM-TRON-XUONG (K6) |
| san_tra = khách trả sàn; trừ kho | VS-SAN-TRA-0 (K7b), BV-TRU-KHO (K21) |
| chỉ chủ quán + PIN + nhật ký cửa "kenh" | VS-CHU-QUAN-CHO-QUAN-LY (K4), BV-PIN (K4), VS-NHAT-KY-SAI-CUA (K5) |
| `orders.js` "Sàn huỷ" chỉ đơn sàn, trả kho khi chưa pha, xoá → 409 | VS-SAN-HUY-MOI-DON (K12), VS-SAN-HUY-VAO-LY-DO-CHUNG (K12b), BV-SAN-HUY (K10), BV-SAN-HUY-TRA-KHO (K11), BV-XOA-DON-SAN (K36) |
| `damages.js` không đền đơn sàn | BV-DEN-DON-SAN (K33) |
| chống bấm hai lần (ma_gui bắt buộc + motLan) | VS-MA-GUI-KHONG-BAT-BUOC (K18c), BV-MA-GUI (K18) |
| `hoaDon.js` máy chủ: khối kenh theo dòng pos_don_kenh, thanh toán "san" | VS-HD-THEO-PAYMENT-METHOD (K24b), VS-HD-DON-TIEN-MAT (K24a), BV-KHOI-KENH (K24) |
| `doiSoat.js` / `reports.js` dòng Đơn sàn, sổ sách, san_revenue | VS-DOI-SOAT-DEM-DON-HUY (K13b), BV-SO-SACH-SAN (K26b), BV-BAO-CAO-SAN (K13) |
| `backup.js` / `donThu.js` / 089 cột id | BV-SAO-LUU-KHONG-KHOI-PHUC (K28a), BV-DON-THU-KENH (K28b), BV-DON-KENH-KHONG-ID (K28c) |
| `donQuay.js` nguồn "san" | BV-NGUON-SAN (K38) |
| quầy `utils/hoaDon.js` bill túi + bill nội bộ | BV-BILL-TUI-TIEN (K24d), VS-NOI-BO-CA-TO-KHACH (K24d), BV-NHAN-NOI-BO (K24e), VS-NHAN-NOI-BO-MOI-DON (K24f) |
| quầy `utils/inPhieu.js` ô số tem | BV-O-SO-TEM (K23c) |
| quầy `BanHang/kenh.js` số hiển thị + thân gửi | VS-PHI-SAU-GIAM-QUAY (K7e), VS-THAN-GUI-GIA (K19c) |
| quầy `Orders/donGop.js` lọc Sàn, cách trả | VS-QUAY-GOM-SAN (DONGOP1 A9), BV-CACH-TRA-SAN (DONGOP1 A9b) |
| quầy `HopHuyDon.jsx` Sàn huỷ + đồ đã pha | VS-HUY-SAN-KHONG-BAT-DO (HUYLIEN1 H9a), VS-SAN-HUY-CA-DON-QUAY (HUYLIEN1 H9c) |
| quầy `QuanLy/menu.js` mục Kênh bán | BV-MENU-KENH (GONMENU1 A3c) |

Tên đủ 49 đột biến: BV-MA-TRUNG · VS-MA-KHONG-CHUAN · BV-KENH-TAT · VS-KENH-TAT-CHI-KIEM-TON-TAI · VS-GIA-SUA-AM · BV-GIA-SUA-BO-NGUOI ·
VS-QUAY-NHAN-GIA-SUA · VS-KENH-TRANG-THEM-PHONE · BV-KENH-KHONG-NHAN · VS-GIAM-LON-HON-TONG · VS-GIAM-TONG-CONG-1 · BV-GIAM-QUAN ·
VS-PHI-TREN-TONG-SAU-GIAM · VS-LAM-TRON-XUONG · VS-SAN-TRA-0 · BV-TRU-KHO · VS-CHU-QUAN-CHO-QUAN-LY · BV-PIN · VS-NHAT-KY-SAI-CUA ·
VS-SAN-HUY-MOI-DON · VS-SAN-HUY-VAO-LY-DO-CHUNG · BV-SAN-HUY · BV-SAN-HUY-TRA-KHO · BV-XOA-DON-SAN · BV-DEN-DON-SAN ·
VS-MA-GUI-KHONG-BAT-BUOC · BV-MA-GUI · VS-HD-THEO-PAYMENT-METHOD · VS-HD-DON-TIEN-MAT · BV-KHOI-KENH · VS-DOI-SOAT-DEM-DON-HUY ·
BV-SO-SACH-SAN · BV-BAO-CAO-SAN · BV-SAO-LUU-KHONG-KHOI-PHUC · BV-DON-THU-KENH · BV-DON-KENH-KHONG-ID · BV-NGUON-SAN · BV-BILL-TUI-TIEN ·
VS-NOI-BO-CA-TO-KHACH · BV-NHAN-NOI-BO · VS-NHAN-NOI-BO-MOI-DON · BV-O-SO-TEM · VS-PHI-SAU-GIAM-QUAY · VS-THAN-GUI-GIA · VS-QUAY-GOM-SAN ·
BV-CACH-TRA-SAN · VS-HUY-SAN-KHONG-BAT-DO · VS-SAN-HUY-CA-DON-QUAY · BV-MENU-KENH

Kết quả (16.12): đối chứng XANH cả 4 bài (DONGOP1 81 · GONMENU1 79 · HUYLIEN1 20 · KENH1a 88) → **TỔNG 49 đột biến · BẮT 49 · SỐNG 0 · HỎNG 0 · LẠC 0**.

## Kiểm (bước 6, 16.12)
- `npm test -- --day-du` (lần 1 sau quầy): PASS 220 · FAIL 7 → 2 lỗi của MÃ (QUAYUI1 B4b, GIAODIEN4 D1f — sửa mã, bài giữ) + 5 bài khoá danh sách
  (sửa thường, đỏ trên gốc — `bang_chung_do.txt` mục 4). Lần 2: **PASS 227 · FAIL 0 · CẢNH BÁO 3** (3 cảnh báo không thuộc file việc này — Phát hiện).
- `bash ban_mau_pos/chay_thu.sh` → TỔNG: 326 đạt · 0 hỏng.

## Thử tay (chủ quán — iPhone + máy tính)
1. **Máy tính:** Quản lý › Cài đặt quán › **Kênh bán** → bật GrabFood (nhập PIN) → bảng giá hiện giá kênh làm tròn nghìn → bấm "In bảng giá".
2. **iPhone:** Bán hàng → chạm chip **GrabFood** (ngay trên ô Tìm khách) → thêm 2 món → gõ mã đơn Grab → "Xem trước & In": tờ 1 "Đã thanh toán qua
   GrabFood", không phí; tờ 2 "BILL NỘI BỘ", có DỰ KIẾN VỀ → "In · ghi đơn". Nhập lại đúng mã đó lần nữa → báo trùng, không ra đơn.
3. **Máy tính:** 📦 Đơn → nút 🛍 Sàn → mở đơn vừa ghi → Huỷ → "Sàn huỷ" + "Chưa pha" → Huỷ đơn. Hôm nay › Đối soát: tiền mặt két KHÔNG đổi vì đơn sàn.

## Câu hỏi
- **Q12 (16.12 — Phạm vi, cần trước khi gộp):** kế hoạch đã duyệt (mục 2d, ca K26c, đột biến `VS-I6-BO-SAN-TRA` / `BV-I21`) sửa
  `cong_cu/gia_lap/bat_bien.js` (I6 cộng tiền sàn thu hộ + bất biến mới I21 cho đơn sàn). File này là **file luật** (`cau_hinh.json` `file_luat`
  có `cong_cu/gia_lap/**`) → phải ghi **ĐÚNG TÊN** trong Phạm vi; phiếu chỉ ghi chung `cong_cu/gia_lap/**` nên người gác chặn (G-LUAT) và cổng
  báo A6. Không sửa file này thì Đối soát (chạy I6 trên dữ liệu thật) báo ĐỎ mọi đơn sàn. **Đề xuất:** chat thêm dòng
  `- cong_cu/gia_lap/bat_bien.js` vào `## Phạm vi` của phiếu (lúc máy đã dừng, để không lệch nhánh). Máy làm hết phần trong Phạm vi trước, để phần
  `bat_bien.js` (+ khoá ngày I21 ở `doiSoat.js`, ca K26/K26c) tới khi phiếu có dòng này.
- (đã trả lời ở phiếu 16.12 — xem "Chat POS bàn 51 duyệt kế hoạch") Q1–Q11 ở `ke_hoach.md` mục 9 (mỗi câu có đề xuất). Q1 cần trước khi làm: demo 13.12 (artifact) máy không đọc được — người gác chặn
  `mcp__claude-artifacts__read_artifact` ("công cụ không có trong danh sách cho phép"); đề xuất chat chép demo vào `thiet_ke/demo_kenh.html`.

## Phát hiện
- `npm test` có 3 cảnh báo không thuộc việc này: `packages.js:201` route GET có lệnh ghi; 6 chú thích trỏ số dòng cứng (server/kho/tinh.js,
  thu_P20, thu_P26c ×3, thu_THONGBAOKM2); `thu_gia_lap.js` chạy 97,3 s > 80 % hạn 120 s (không nới hạn — báo chủ quán).
- `ban_mau_pos/DAC_TA.md` §7 ghi 266 phép, `CLAUDE.md` §3/§9 ghi 186 phép — thực tế 273 (đo 13.12). Không sửa (CLAUDE.md ngoài Phạm vi; DAC_TA cập nhật khi làm bản mẫu).
