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
- `ban_mau_pos/DAC_TA.md` §7 ghi 266 phép, `CLAUDE.md` §3/§9 ghi 186 phép — thực tế 273 (đo 13.12). Không sửa (CLAUDE.md ngoài Phạm vi; DAC_TA cập nhật khi làm bản mẫu).
