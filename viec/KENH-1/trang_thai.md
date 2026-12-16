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
  + ca K28c chạy THẬT bước liệt kê của dọn dữ liệu thử (`/don-thu/liet-ke` — không xoá; đường xoá thật của đơn sàn CHƯA chạy — ghi ở mục CHƯA KIỂM của báo cáo 7 mục cuối file) (đỏ trên bản vá cũ 81/1). Kho nông → `git fetch -q --unshallow origin viec/KENH-1` (bước 1.3), NDAPI1 / SAOLUUDEM1 mới chạy được.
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
| vòng sửa 1 · `hangDoiIn.js` duLieuVe mang khối kenh (Trạm in) | BV-TRAM-KENH (K23d), VS-TRAM-KENH-THIEU-MA (K23d) |
| vòng sửa 1 · màn Đối soát `doiSoatSan.js` + `DoiSoat.jsx` | BV-DOI-SOAT-SAN-MAN (K26d), VS-DOI-SOAT-SAN-VE-LA-TONG (K26d) |
| vòng sửa 1 · màn Sổ sách `SoSach.jsx` | BV-SO-SACH-SAN-MAN (K26e) |
| vòng sửa 1 · `kenh/tinh.js` số nguyên AN TOÀN | VS-GIA-SUA-KHONG-TRAN (K8c 1e21) |
| vòng sửa 1 · `kenh/duong.js` kenh_id sai dạng → KENH_SAI | VS-KENH-ID-LA-TAT (K2d) |
| vòng sửa 1 · quầy `BanHang/kenh.js` bangGiaIn (In bảng giá A4) | VS-BANG-GIA-KHONG-THOAT (K6d), BV-BANG-GIA-LOC (K6d) |
| vòng sửa 1 · K5 đơn quầy giữ điểm / ví / hạng | VS-DON-QUAY-TAT-DIEM (K30) |
| vòng sửa 2 · `BanHangMoi.jsx` doiKenh: chốt màn kết thúc chưa In | BV-DOI-KENH-CHOT (K40), VS-DOI-KENH-CHOT-SAU (K40) |
| vòng sửa 2 · 089 UNIQUE mã sàn là chốt thật (không phải kiểm-trước) | VS-MA-TRUNG-CHI-KIEM-TRUOC (K17b) |
| vòng sửa 2 · nhánh vẽ màn Đối soát / Sổ sách (vẽ thật) | VS-DOI-SOAT-SAN-AN-THE (K26d), VS-DOI-SOAT-SAN-LUON-HIEN (K26d), VS-SO-SACH-SAN-AN (K26e), VS-SO-SACH-SAN-SAI-SO (K26e) |
| vòng sửa 4 · K40 chạy thật thân hàm (chốt chết phải bị bắt) | VS-DOI-KENH-CHOT-CHET (K40), VS-CHAM-MON-CHOT-CHET (K40) |

Tên đủ 68 đột biến (49 + 10 của vòng sửa 1 + 7 của vòng sửa 2 + 2 của vòng sửa 4): BV-MA-TRUNG · VS-MA-KHONG-CHUAN · BV-KENH-TAT · VS-KENH-TAT-CHI-KIEM-TON-TAI · VS-GIA-SUA-AM · BV-GIA-SUA-BO-NGUOI ·
VS-QUAY-NHAN-GIA-SUA · VS-KENH-TRANG-THEM-PHONE · BV-KENH-KHONG-NHAN · VS-GIAM-LON-HON-TONG · VS-GIAM-TONG-CONG-1 · BV-GIAM-QUAN ·
VS-PHI-TREN-TONG-SAU-GIAM · VS-LAM-TRON-XUONG · VS-SAN-TRA-0 · BV-TRU-KHO · VS-CHU-QUAN-CHO-QUAN-LY · BV-PIN · VS-NHAT-KY-SAI-CUA ·
VS-SAN-HUY-MOI-DON · VS-SAN-HUY-VAO-LY-DO-CHUNG · BV-SAN-HUY · BV-SAN-HUY-TRA-KHO · BV-XOA-DON-SAN · BV-DEN-DON-SAN ·
VS-MA-GUI-KHONG-BAT-BUOC · BV-MA-GUI · VS-HD-THEO-PAYMENT-METHOD · VS-HD-DON-TIEN-MAT · BV-KHOI-KENH · VS-DOI-SOAT-DEM-DON-HUY ·
BV-SO-SACH-SAN · BV-BAO-CAO-SAN · BV-SAO-LUU-KHONG-KHOI-PHUC · BV-DON-THU-KENH · BV-DON-KENH-KHONG-ID · BV-NGUON-SAN · BV-BILL-TUI-TIEN ·
VS-NOI-BO-CA-TO-KHACH · BV-NHAN-NOI-BO · VS-NHAN-NOI-BO-MOI-DON · BV-O-SO-TEM · VS-PHI-SAU-GIAM-QUAY · VS-THAN-GUI-GIA · VS-QUAY-GOM-SAN ·
BV-CACH-TRA-SAN · VS-HUY-SAN-KHONG-BAT-DO · VS-SAN-HUY-CA-DON-QUAY · BV-MENU-KENH ·
BV-TRAM-KENH · VS-TRAM-KENH-THIEU-MA · BV-DOI-SOAT-SAN-MAN · VS-DOI-SOAT-SAN-VE-LA-TONG · BV-SO-SACH-SAN-MAN · VS-GIA-SUA-KHONG-TRAN ·
VS-KENH-ID-LA-TAT · VS-BANG-GIA-KHONG-THOAT · BV-BANG-GIA-LOC · VS-DON-QUAY-TAT-DIEM · BV-DOI-KENH-CHOT · VS-DOI-KENH-CHOT-SAU ·
VS-MA-TRUNG-CHI-KIEM-TRUOC · VS-DOI-SOAT-SAN-AN-THE · VS-DOI-SOAT-SAN-LUON-HIEN · VS-SO-SACH-SAN-AN · VS-SO-SACH-SAN-SAI-SO ·
VS-DOI-KENH-CHOT-CHET · VS-CHAM-MON-CHOT-CHET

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

## Soát độc lập — vòng 1 (/ra-soat, 16.12, HEAD d8c5cd05) — chép nguyên văn

```
KHÔNG ĐẠT

Nói ngắn gọn: phần máy chủ (đường tiền, chặn trùng mã, danh sách trắng, huỷ "Sàn huỷ", một giao dịch) chắc chắn và bài thử có giá trị thật. Còn 2 lỗi chặn gộp. Một là màn Đối soát chưa hiện dòng "Đơn sàn": máy chủ đã trả dữ liệu nhưng không màn nào đọc. Hai là tem và phiếu pha chế in qua Trạm in thiếu ô mã sàn. Ngoài ra còn 2 mục nghiệm thu chưa có bằng chứng: ca đơn quầy giữ nguyên điểm / ví / hạng (ca K30 kế hoạch hứa), và soát bảo mật.

Mình đã chạy ở HEAD d8c5cd05:
- `node cong_cu/thu_KENH1a.js` → 88 đạt · 0 hỏng.
- `node thu/thu_kenh.js` (bản mẫu) → 53 · 0.
- `python3 viec/KENH-1/dot_bien.py BV-MA-TRUNG BV-O-SO-TEM VS-GIA-SUA-AM` → đối chứng xanh, BẮT 3/3.
- Build client ra thư mục nháp → `index-C5K37-Q2.js`, TRÙNG tên băm với `client/dist/assets/` (P1 đạt).

LỖI TÌM ĐƯỢC:
1. `client/src/components/DoiSoat.jsx` (không có chỗ nào đọc `don_san`) + `client/src/components/SoSach.jsx:47-50` (không đọc `trong_do_san`) — máy chủ đã thêm hai trường này:
   - `don_san` ở `server/utils/doiSoat.js:201-206,241`;
   - `trong_do_san` ở `server/utils/doiSoat.js:253`.
   Grep cả `client/src` tìm `don_san|trong_do_san|san_revenue` → 0 chỗ.
   Hậu quả: phiếu đòi "Đối soát ngày tách dòng Đơn sàn (sàn trả sau)" (và LUAT §5: tính năng tiền mới phải đưa vào màn Đối soát), nhưng chủ quán KHÔNG nhìn thấy dòng này. Sổ sách cũng chỉ hiện "Tổng bán" gồm cả tiền sàn mà không có dòng tách. Trước khi KENH-1b có đối soát tuần, tiền sàn không có chỗ đối soát nào trên màn hình. Kế hoạch mục 1a ghi rõ phần này thuộc 1a.
   Khuôn: K4 (dữ liệu làm một nửa, không ai đọc) + K6 (LUAT §5).
2. Tem và phiếu pha chế in qua Trạm in thiếu ô mã sàn.
   - `server/utils/hangDoiIn.js:228-235` (`duLieuVe`) gửi cho trạm `order: { ...o, items }` là dòng `pos_orders` thô — không gọi `ganThongTinDon`, nên đơn không có khoá `kenh`.
   - `client/src/pages/TramIn/VeTrang.jsx:58` gọi `dungBoIn(d.order, …)` → `client/src/utils/inPhieu.js:125` `oSoDon` trả null → tem in "GF0012" (dòng 180), phiếu pha chế in "ORD-…-GF0012" (dòng 199), thay vì "GF <mã sàn>" như Q6 đã duyệt.
   - Trạm in là đường in CHÍNH khi trạm bật (`InvoicePrint.jsx:28,199` gửi POST /in/lenh). Riêng đường in qua trình duyệt thì đúng, nên hai đường cho kết quả khác nhau.
   - Ca K23c chỉ dựng dữ liệu từ GET /orders (`thu_KENH1a.js:423-427`), nên không bắt được.
   - Bill gửi trạm vẫn đúng, vì `hoa_don.kenh` có ô số.
   Khuôn: K4 (đường in song song).
3. Thiếu ca K5 "đơn quầy y nguyên (giá, điểm, ví, hạng)" mà phiếu ghi ở mục Nghiệm thu, kế hoạch hứa là K30 (`ke_hoach.md:204`). Grep `K30` trong `cong_cu/thu_KENH1a.js` → 0 chỗ. Hiện chỉ có K9 (giá đơn quầy trả tiền mặt), K24c / K24f (tờ in), K12, K36b; điểm, ví, hạng chỉ dựa vào bài cũ.
   Khuôn: K5.
4. Chưa có dòng `SOÁT BẢO MẬT` và chưa có kết quả `node tu_chay/cong.js chay` trong `trang_thai.md` (phiếu "/soat-bao-mat"; LUAT §6.3). Có thể là bước sau — nhưng chưa có thì chưa xong.
   Khuôn: K6.
5. K3 — ca K8c gia_sua −1 dùng đơn MỘT dòng (`thu_KENH1a.js:211-214`), nên vi phạm HAI phép cùng lúc (giá sửa < 0, và tổng −1 < giảm 0).
   - Đã đo: đột biến VS-GIA-SUA-AM bị bắt nhờ lỗi `GIAM_QUAN_SAI` chứ không phải phép giá sửa.
   - Cách sửa: thêm một dòng giá dương vào ca để chỉ còn đúng phép giá sửa bị vi phạm.
   - K17 cũng không phân biệt được UNIQUE trong câu ghi với "SELECT kiểm trước", vì giao dịch đã xếp hàng nên kiểu nào cũng xanh. Kế hoạch có đột biến VS-MA-TRUNG-CHI-KIEM-TRUOC nhưng đã bỏ.
   - K23c thử một đường in, bỏ đường trạm (xem lỗi 2).
6. K1 — chú thích sai:
   - `client/src/pages/BanHang/BanHangMoi.jsx:24` mang chú thích "TAM-DUNG-BH-1: tạm dừng…" (bị dời từ dòng 21).
   - `client/src/pages/Settings.jsx:22` mang "// NAP-1: thẻ Gói nạp tiền" (bị dời từ dòng 21).
   - `trang_thai.md:43` ghi "ca K28c chạy dọn thật", nhưng ca chỉ gọi `/don-thu/liet-ke` (`thu_KENH1a.js:432`) — đường xoá thật của đơn sàn chưa chạy.
   - `server/routes/hoaDon.js:164` ghi "số đã chụp lúc bán", nhưng `ten`, `tien_to`, `mau`, `o_so` đọc từ `pos_kenh` HIỆN TẠI (JOIN ở `server/kenh/duLieu.js:17-18`): đổi tiền tố / tên kênh thì in lại bill cũ ra tiền tố mới, lệch với mã đơn.
7. Nhỏ:
   - `server/kenh/duong.js:148` — `gia_sua` không có trần (`Number.isInteger(1e21)` vẫn qua) → `total_price` vượt số nguyên an toàn.
   - `server/kenh/duong.js:156` — `kenh_id` không phải số nguyên trả mã `KENH_TAT` (sai nghĩa).
   - `CaiDatKenh.jsx:17` — "4,55" bị làm tròn im lặng thành 4,6%.

NGHI NGỜ:
- Bill nội bộ chỉ in khi cài đặt `invoice_so_to = 2`: `ManKetThuc.jsx:29` lấy số tờ theo cài đặt, `hangDoiIn.js:154` cũng vậy. Quán đặt 1 tờ thì đơn sàn chỉ ra bill túi, mất bill "KHÔNG ĐƯA KHÁCH" mà phiếu bắt buộc. Mặc định là 2 nên chưa kết luận là lỗi — cần biết cài đặt thật của quán.
- Q12 / bất biến I6: `cong_cu/gia_lap/bat_bien.js:102-107` chạy trên MỌI đơn, nên từ đơn sàn đầu tiên Đối soát sẽ đỏ vĩnh viễn. `trang_thai.md` đã ghi rõ ở Q12 — chờ chủ quán, KHÔNG tính là máy bỏ sót, nhưng đây là điều kiện chặn gộp.
- Trước khi có 1b (đối soát tuần), đơn sàn với mã tự bịa là lối "thu tiền mặt rồi ghi như đơn sàn". Lối này chỉ hở khi chủ quán đã bật kênh (mặc định tắt). Kế hoạch mục 11 đã nêu, nhưng lỗi 1 làm mất luôn chỗ nhìn thấy.
- `client/src/components/InvoicePreview.jsx:459-473` (mẫu in cũ) sẽ in chữ thô "san" nếu đường in cũ còn được dùng.

NGHIỆM THU: 21/25 mục có bằng chứng (không tính ý 6 và ý 9 — chủ quán duyệt chuyển sang KENH-1b; không tính I6/I21/K26c — chờ chủ quán Q12).

Mục có bằng chứng:

| Mục | Bằng chứng |
|---|---|
| Ý 1 | K1, K1b, K2, K2b, K2c, K3 |
| Ý 2 | K4, K5, K6, K6a–c; nút In bảng giá chỉ có ở bản mẫu K18b — mã thật là `window.print()` in cả trang |
| Ý 3 | K7 |
| Ý 4 | K8, K8b, K8c, K8g, K9 |
| Ý 5 | K10, K11, K12, K12b, K12c, K13b |
| Ý 7 | thu_kenh; HangKenh đặt trên ThanhKhach (`BanHangMoi.jsx` diff) |
| Ý 8 | 326 phép ≥ 273, bản mẫu commit trước |
| Mã sàn bắt buộc / không trùng | K14–K17 |
| Tên khách tuỳ chọn, giảm quán chịu | K7c, K8d, K8e |
| Không điểm / ví / voucher / khách | K19, K19b, K19c, K20 |
| Trừ kho | K21, K21b, K22 |
| Không Ahamove | K20 |
| Không nút thu, In mới ghi | bản mẫu + GioKenh |
| Bill túi | K24, K24a, K24d |
| Bill nội bộ | K24e |
| Lỗi máy in không rollback | K25 |
| Không vào két | K26a, K26 (phía máy chủ) |
| Bước 089, sao lưu, khôi phục | K27, K27b, K28, K28a, K28c, SAOLUU2 F1b, KHO1 J2b |
| Một giao dịch, chống bấm hai lần, getNow | K15, K18, K18b, K18c, K29 |
| Đột biến | 49 tên, kiểm lại 3/3 BẮT |
| Không đổi /api/kh | diff không chạm `server/routes/kh/` |
| Thử tay | `trang_thai.md` mục Thử tay |

Mục thiếu:
- (a) Dòng "Đơn sàn" ở MÀN Đối soát — lỗi 1.
- (b) Tem và phiếu pha chế "như đơn thường" khi in qua Trạm in — lỗi 2.
- (c) Ca K5 đơn quầy giữ nguyên điểm / ví / hạng (K30) — lỗi 3.
- (d) /soat-bao-mat (+ cổng cong.js) — lỗi 4.

CHƯA SOÁT ĐƯỢC:
- Chưa chạy đủ 49 đột biến (chỉ kiểm lại 3).
- Chưa chạy `npm test --day-du` toàn bộ và `bash ban_mau_pos/chay_thu.sh` — người gác chặn `bash` / `for`; mình chỉ chạy riêng thu_kenh.js.
- Chưa thử Turso thật (K17 / K18b chạy trên libsql tệp cục bộ; chongTrung.js tự ghi "Turso CHƯA KIỂM").
- Chưa xem giao diện thật trên iPhone.
- Chưa soát chi tiết từng dòng của `ban_mau_pos/ban_mau_pos.html` (269 dòng đổi) so với demo 13.12 — máy cũng không đọc được demo này.
- Chưa chạy bản GỐC của 9 bài cũ đã sửa — đối chiếu bằng `bang_chung_do.txt`.

ĐƠN GIẢN (mục 8):
- Ô số được tính ở HAI nơi: `server/routes/hoaDon.js` (khoiKenh `o_so`) và `client/src/utils/inPhieu.js:125` (`oSoDon`). Lỗi 2 sinh ra chính từ đó. Gọn hơn: tem / phiếu đọc `hoa_don.kenh.o_so` (trạm đã có `d.hoa_don`), hoặc `duLieuVe` gọi `ganThongTinDon([o])` — một nguồn.
- `client/src/utils/hoaDon.js` hàm `phanNghin(pn)` chép lại `phanTram` ở `client/src/pages/BanHang/kenh.js:13`, lại TRÙNG TÊN với `phanNghin(tien, pn)` ở `server/kenh/tinh.js` nhưng khác nghĩa → dùng lại `phanTram`.
- `server/kenh/duong.js:64-80` — GET / và GET /tat-ca có thân giống hệt nhau → một hàm `traKenh(chiBat)`.
- Nút "In bảng giá" (`CaiDatKenh.jsx:110`) gọi `window.print()`, in cả trang Cài đặt (form, ô nhập) chứ không phải bảng giá A4 như kế hoạch.
- Hai trường `don_san` / `trong_do_san` hiện là dữ liệu không ai đọc (code chết) cho tới khi có màn hiển thị.

Ngoài việc này (có từ trước): `server/routes/orders.js:143-148` todayStats `SUM(total)` cộng cả đơn đã huỷ.

BÀI HỌC:
- KHOÁ (đề xuất):
  - (1) Bài thử đường TRẠM: dựng `duLieuVe(orderId)` của đơn sàn rồi gọi `dungBoIn` → tem / phiếu phải mang "GF <mã sàn>". Đột biến: bỏ `kenh` khỏi `d.order`.
  - (2) Bài thử màn: `DoiSoat.jsx` vẽ khối `don_san` (đột biến "không vẽ") — trường máy chủ thêm cho một màn phải có ca dò chính màn đó.
  - (3) K8c thêm dòng giá dương để ca chỉ vi phạm đúng phép giá sửa.
- NGUYÊN TẮC (KHUON_LOI K4): "Dữ liệu in có ≥ 2 đường dựng đơn (GET /orders gắn `ganThongTinDon` · `duLieuVe` của trạm đọc thẳng pos_orders) — thêm khoá vào đơn cho tờ in thì grep MỌI nơi dựng `order` cho `dungBoIn` / `danhSachTo`."
- NGUYÊN TẮC (K4 / LUAT §5): "Thêm trường cho Đối soát / Sổ sách ở máy chủ → cùng phiếu sửa màn đọc trường đó; grep `client/src` theo tên trường phải ≥ 1 chỗ."
- BỎ: không có.
```


## Vòng sửa 1 (16.12 — sau soát độc lập vòng 1 KHÔNG ĐẠT)
Từng lỗi người soát nêu → đã làm gì → ca thử (đỏ trên gốc / đột biến đưa lỗi cũ trở lại):
1. Màn Đối soát / Sổ sách không hiện phần sàn → thẻ "Đơn sàn (sàn trả sau — không vào két)" ở `DoiSoat.jsx` (hàm thuần `components/doiSoatSan.js`),
   dòng "Trong đó sàn thu hộ (trả sau)" ở `SoSach.jsx`. Ca K26d, K26e · BV-DOI-SOAT-SAN-MAN, VS-DOI-SOAT-SAN-VE-LA-TONG, BV-SO-SACH-SAN-MAN.
2. Trạm in: tem / phiếu pha chế đơn sàn in mã đơn thường → `hangDoiIn.js` `duLieuVe` gắn khối `kenh` của hoá đơn vào `order`. Ca K23d (gọi
   `tramNhan` thật, dựng tem + phiếu bằng `client/src/utils/inPhieu.js` trên `du_lieu.order`) · BV-TRAM-KENH, VS-TRAM-KENH-THIEU-MA.
3. Thiếu ca K5 đơn quầy giữ điểm / ví / hạng → K30: khách Vàng (20 %) trả ví qua thân `taoDonGoc` (đường phiên PIN, như thu_HUY1) — số tay:
   giá dòng 25.000, giảm hạng 5.000, tổng 20.000, ví 100.000 → 80.000, +20 điểm, vẫn 1 thẻ. Xanh trên gốc (ca K5). VS-DON-QUAY-TAT-DIEM BẮT.
4. /soat-bao-mat + cổng → bước 8b / 11 (chưa tới).
5. K8c một dòng → nay hai dòng (Trà giá sai + Cà phê đúng) + ca 1e21; `soNguyenKhongAm` dùng `Number.isSafeInteger`. VS-GIA-SUA-KHONG-TRAN.
6. Chú thích lệch: trả chú thích NutTamDungApp (`BanHangMoi.jsx`) và GoiNap NAP-1 (`Settings.jsx`) về chỗ cũ; `khoiKenh` (`hoaDon.js`) nói đúng
   số chụp lúc bán / tên-tiền tố hiện tại; dòng K28c ở mục Bước 4–7 và chú thích bài nay nói đúng "chỉ liệt kê, không xoá".
7. Nhỏ: kenh_id sai dạng → `KENH_SAI` (ca K2d, VS-KENH-ID-LA-TAT); % "4,55" ở Cài đặt kênh báo lỗi thay vì làm tròn im lặng (`CaiDatKenh.jsx` raPn —
   CHƯA có ca máy: hàm nằm trong file JSX, thử tay).
- Gọn hơn (mục "Đơn giản" của người soát): GET / và /tat-ca → một hàm `traKenh(chiBat)`; một hàm `phanTram` (quầy `utils/hoaDon.js`, `BanHang/kenh.js`
  xuất lại); "In bảng giá" in tờ A4 riêng (`bangGiaIn` + `taiLieuIn(…, 'a4')`) thay `window.print()` cả trang — ca K6d · VS-BANG-GIA-KHONG-THOAT, BV-BANG-GIA-LOC.
- Chưa làm theo gợi ý "một nguồn ô số" (tem đọc `hoa_don.kenh.o_so`): giữ `oSoDon` của quầy vì đường in trình duyệt (GET /orders) không có `hoa_don`;
  hai đường nay cùng mang `order.kenh` (K23c + K23d khoá cả hai).
- Bài thử: `thu_KENH1a.js` gốc 9 đạt · 86 hỏng → vá 95 · 0 (`bang_chung_do.txt`).
- Kiểm: `npm test -- --day-du` → PASS 227 · FAIL 0 · CẢNH BÁO 3 (3 cảnh báo cũ, mục Phát hiện). Đột biến đủ bộ: đối chứng XANH cả 4 bài (DONGOP1 81 · GONMENU1 79 · HUYLIEN1 20 · KENH1a 95) → **TỔNG 59 đột biến · BẮT 59 · SỐNG 0 · HỎNG 0 · LẠC 0**.

## Soát độc lập — vòng 2 (/ra-soat, 16.12, HEAD 174aafde) — chép nguyên văn

```
Lời thường: Mình đã soát vòng 2 cả nhánh viec/KENH-1 trên code thật (57 file, gốc 91bd550). Hầu hết lỗi vòng 1 đã được vá đúng trong code, và tiền đơn sàn vẫn do máy chủ tự tính. Nhưng vẫn còn 1 lỗi giao diện thật ở màn Bán hàng, cùng 2 bài thử vẫn xanh khi phần cần khoá bị gỡ khỏi màn. Phiếu cần thêm một vòng sửa ngắn trước khi chuyển sang /soat-bao-mat.

KHÔNG ĐẠT

LỖI TÌM ĐƯỢC:
1. client/src/pages/BanHang/BanHangMoi.jsx:267 (doiKenh) — handler này thiếu chốt `if (xong) { if (!daIn) return; … }`. Mọi handler khác cùng màn đều có chốt đó (dòng 283, 305, 312, 318). HangKenh nằm ngoài vùng khoá (dòng 463, `onDoi={doiKenh}`). Hậu quả: ở màn kết thúc, CHƯA bấm In, chạm một chip kênh thì `batDauDonMoi()` bỏ luôn màn kết thúc. Đơn đã được ghi, nhưng bill, tem và phiếu pha chế không in, và không có thông báo nào. Luật thiết kế 5 bị vi phạm ("lệnh in không bao giờ mất"). Khuôn K4 (đường song song quên chốt). Không có bài thử hay đột biến nào phủ chỗ này.
2. cong_cu/thu_KENH1a.js:462-466 (K26d, K26e) — lỗi vòng 1 số 1 (màn Đối soát / Sổ sách không vẽ dữ liệu sàn) đã được vá trong code (DoiSoat.jsx:270-275, SoSach.jsx:48). Nhưng hai ca này chỉ dò chuỗi trong mã nguồn JSX bằng regex. Mình đã thử hai đột biến bằng dot_bien.chay và cả hai SỐNG (bài vẫn 95/0):
   - R1: đổi thành `{false && dongDonSan(t?.don_san).length > 0 && (` trong DoiSoat.jsx.
   - R2: bọc dòng "Trong đó sàn thu hộ" ở SoSach.jsx trong `{false && …}`.
   Như vậy là trái luật KHUON_LOI bổ sung 11.11 (BAO-1a): bài thử giao diện phải khoá nhánh vẽ, không được chỉ dò chuỗi. trang_thai "Vòng sửa 1" ghi K26d/K26e khoá chỗ vá — sai. Khuôn K3 (xanh oan).
3. cong_cu/thu_KENH1a.js:272 (K17) — lỗi vòng 1 số 5 có hai phần; phần K17 (đột biến VS-MA-TRUNG-CHI-KIEM-TRUOC đã có trong kế hoạch nhưng bị bỏ) không được xử lý và không được nhắc trong "Vòng sửa 1". Mình thử đột biến R3: gỡ UNIQUE(kenh_id, ma_san_chuan) và thay bằng SELECT-trước-INSERT. Kết quả SỐNG, nghĩa là K17 không phân biệt được khoá UNIQUE thật với kiểm-trước (có kẽ đua). Khuôn K3 + K4 (một lỗi vòng 1 sửa nửa).
4. server/nang_cap/089_ban_kenh.js:8 — chú thích ghi "pos_orders.san_tra … — bất biến I6 cộng cột này". Sai: I6 ở cong_cu/gia_lap/bat_bien.js:102-107 không cộng san_tra (việc này chờ Q12). Khuôn K1 (chú thích là khẳng định, TU-CHAY-6).
5. viec/KENH-1/trang_thai.md:43 (nhẹ) — câu "đường xoá thật của đơn sàn CHƯA chạy, xem CHƯA KIỂM" trỏ tới một mục không có (các tiêu đề ở dòng 1-259 không có "CHƯA KIỂM"; dòng 203 thuộc bản chép báo cáo vòng 1). Khuôn K1.

NGHI NGỜ:
- Ô số trên tem và phiếu pha chế: client/src/utils/inPhieu.js:180, 199 chỉ in `oSoDon(don)`, không in số nội bộ GF0007. Kế hoạch Q6 (ke_hoach.md:267-268, đã duyệt "theo đề xuất") ghi rõ "bill / tem / phiếu pha chế … số nội bộ GF0007 in nhỏ bên dưới". Còn bản mẫu (ban_mau_pos.html:500) và DAC_TA.md:154-156 chỉ có số nội bộ trên bill. Code khớp bản mẫu nên mình không coi là lỗi chắc chắn. Chủ quán cần xác nhận một lần, rồi chat ghi vào QUYET_DINH.
- Khi invoice_so_to = 1: xem trước ở GioKenh.jsx:147 ép `{ soTo: 2 }` nên hiện cả tờ nội bộ, nhưng ManKetThuc.jsx:29 in theo cài đặt nên chỉ ra 1 tờ. Xem trước và in thật lệch nhau, tờ nội bộ (phí, thuế, dự kiến về) mất. Mặc định là 2 (hangDoiIn.js:154, database.js:1215) nên hôm nay chưa lộ.
- Q12 / I6: Đối soát chạy I6 trên dữ liệu thật (doiSoat.js:21), nên từ đơn sàn đầu tiên sẽ đỏ vĩnh viễn. Đây là điều kiện chặn gộp; đã ghi ở Câu hỏi, chờ chủ quán. Hiện chưa có quy tắc đối soát riêng cho đơn sàn (I21), trái LUAT_XAY_APP §5 "tính năng tiền mới phải kèm quy tắc đối soát" cho tới khi Q12 xong.
- duLieu.js:60-61: số lượng chỉ kiểm `Number.isInteger(sl) && sl>=1`, không có trần an toàn (1e21 vẫn qua). Đường quầy cũ cũng vậy, nên không phải lỗi mới.
- client/src/pages/BanHang/kenh.js:11 soDong dùng Number(), nên gõ "28.000" ra 28đ. Bản mẫu cũng vậy. Có nguy cơ nhân viên gõ dấu chấm ngàn khi sửa giá.
- Đổi tiền tố kênh thì in lại bill cũ sẽ ra tiền tố mới (hoaDon.js đọc pos_kenh HIỆN TẠI; chú thích đã nói đúng như vậy). Chấp nhận được nếu chủ quán biết.
- Kế hoạch 2c.4 ghi "nhật ký đơn tao" nhưng không làm (nhatKyDon chủ ý không ghi lúc tạo). Hồ sơ cũ, chưa sửa.

Theo đủ 8 mục soát:
- K3: 11/11 đột biến của vòng sửa 1 BẮT, có đối chứng 95/0. R1, R2, R3 do mình tự cài thì SỐNG (lỗi 2, 3).
- K4: lỗi 1. laDonKenh là một vị từ dùng đủ ở huỷ / xoá (orders.js:1914, 2149), hoàn hỏng (damages.js:212) và hoaDon. Trạm in đã gắn kenh (hangDoiIn.js:235-237). Đối soát / Sổ sách / báo cáo / donQuay / donThu / sao lưu đều có chỗ cho đơn sàn.
- K5: không thấy chặn oan. Đã xem: đơn quầy không đổi (K30), huỷ đơn sàn bằng lý do cũ, hàng hỏng loại "none", cùng mã sàn ở hai kênh khác nhau, bán không kiểm kho, kênh tắt thì quay về quầy.
- K1: lỗi 4, 5.
- Đường tiền: máy chủ tự tra giá kênh, tự tính phí / thuế theo phần nghìn số nguyên và san_tra = tổng. Từ client chỉ nhận gia_sua (soNguyenKhongAm, tinh.js:45, có ghi sua_gia_boi) và giam_quan (≤ tong_gia_kenh, trong giao dịch). Đơn quầy gửi payment_method 'san' thì không đường nào đọc là đơn sàn (K24b). Đạt.
- P1: build lại vào thư mục nháp ra index-DnL0-KpR.js và index-D3-E-KVn.css, cmp trùng khít client/dist. Đạt.
- Đơn giản: reports.js:40/140/156 trả san_revenue / san / total_san nhưng không màn nào đọc (Reports.jsx chỉ đọc total / cash / transfer). Hoặc bỏ, hoặc dùng. Ô số vẫn tính ở hai nơi (khoiKenh phía máy chủ, oSoDon ở inPhieu.js:125). Tạm chấp nhận vì công thức giống nhau và có K23d.

NGHIỆM THU: 21/24 mục có bằng chứng (không tính ý 6 và ý 9, đã chuyển KENH-1b; không tính I6/I21/K26c, chờ Q12; /soat-bao-mat (bước 8b) và cong.js (bước 11): chưa tới bước) · mục thiếu:
(a) dòng "Đơn sàn" ở màn Đối soát và dòng "Trong đó sàn thu hộ" ở Sổ sách chưa được khoá bằng bài thử thật (lỗi 2);
(b) chống trùng mã sàn chưa khoá ở tầng UNIQUE (lỗi 3);
(c) màn kết thúc không mất lệnh in khi chạm chip kênh (lỗi 1).

CHƯA SOÁT ĐƯỢC:
- Chưa chạy đủ 59 đột biến, chỉ 11 của vòng sửa 1 và 3 của mình.
- Chưa chạy `--day-du` và `bash ban_mau_pos/chay_thu.sh` (người gác chặn bash). Đã chạy: kiem_tra_truoc_khi_giao.js thường (PASS 223 · FAIL 0 · 2 cảnh báo), thu_KENH1a.js 95/0, thu/thu_kenh.js 53/0.
- Chưa thử Turso thật (UNIQUE trong giao dịch, chongTrung).
- Chưa xem giao diện thật trên iPhone.
- Chưa soát từng dòng ban_mau_pos.html so với demo 13.12 (máy không đọc được demo).
- Chưa chạy bản GỐC của các bài cũ đã sửa; đối chiếu bằng bang_chung_do.txt.

BÀI HỌC:
- KHOÁ: (1) Bài thử màn Đối soát / Sổ sách phải dựng thành phần (hoặc giả lập vẽ) và có đột biến "luôn trả null / {false && …}" BẮT, không dò regex mã nguồn. (2) Đột biến "gỡ chốt xong && !daIn" cho mỗi handler của màn Bán hàng, kể cả doiKenh. (3) Đột biến VS-MA-TRUNG-CHI-KIEM-TRUOC (gỡ UNIQUE, kiểm-trước) phải BẮT ở K17.
- NGUYÊN TẮC (KHUON_LOI): K4: thêm một handler / nút mới vào màn Bán hàng thì chép đúng chốt `xong && !daIn` như mọi handler cùng màn, và grep `if (xong)` trước khi viết. K1: chú thích nhắc một bất biến (I6, I21…) phải khớp cong_cu/gia_lap/bat_bien.js tại commit đó; bất biến còn chờ chủ quán thì ghi "chờ Q…", không ghi như đã có. K3: "vòng sửa" phải trả lời TỪNG phần của mỗi lỗi vòng trước; lỗi có hai phần mà chỉ sửa một là sửa nửa.
```

## Vòng sửa 2 (16.12 — sau soát độc lập vòng 2 KHÔNG ĐẠT)
1. Chip kênh ở màn kết thúc chưa In bỏ màn kết thúc (mất lệnh in) → `BanHangMoi.jsx` doiKenh thêm `if (xong && !daIn) return;` trước `batDauDonMoi()`
   (cùng chốt với chamMon / chamNap / chamGiftQuay / chamThe). Ca K40 quét MỌI hàm của màn gọi `batDauDonMoi()` (theo đối tượng, K4): đủ 5 hàm, mỗi hàm có
   chốt TRƯỚC lời gọi · BV-DOI-KENH-CHOT, VS-DOI-KENH-CHOT-SAU.
2. K26d / K26e chỉ dò chuỗi (vòng sửa 1 ghi "khoá chỗ vá" là SAI — người soát cài R1 / R2 thì sống) → nay VẼ THẬT `DoiSoat.jsx` / `SoSach.jsx` (hàm `veMan`
   trong bài: esbuild + React thật + react-dom/server; chỉ thay `utils/api` và `contexts/AuthContext`, và bọc useState để lời gọi useState(null) đầu
   tiên nhận kq — sửa ở vòng sửa 4; kq = câu trả THẬT của GET /reports/doi-soat,
   /reports/so-sach). K26d còn khoá chiều ngược (kỳ không đơn sàn → không thẻ). R1 = VS-DOI-SOAT-SAN-AN-THE, R2 = VS-SO-SACH-SAN-AN, thêm
   VS-DOI-SOAT-SAN-LUON-HIEN, VS-SO-SACH-SAN-SAI-SO — đều BẮT.
3. K17 không phân biệt UNIQUE thật với kiểm-trước (lỗi vòng 1 số 5 phần K17 bị sót ở vòng sửa 1) → K17b: câu ghi THẲNG một mã chuẩn đã có ở cùng kênh vào
   `pos_don_kenh` → CSDL từ chối UNIQUE (đối chứng: cùng câu, mã mới → ghi được). R3 = VS-MA-TRUNG-CHI-KIEM-TRUOC (gỡ UNIQUE + thêm SELECT kiểm-trước) BẮT.
4. Chú thích `089_ban_kenh.js` "I6 cộng cột này" sai → nay ghi I6 CHƯA cộng, chờ Q12.
5. `trang_thai.md` dòng K28c trỏ "xem CHƯA KIỂM" (mục không có) → trỏ mục CHƯA KIỂM của báo cáo 7 mục cuối file.
- NGHI NGỜ của người soát → mục Phát hiện (không đổi code: bản mẫu đã chốt hoặc có từ trước).
- Bài thử: `thu_KENH1a.js` gốc 9 đạt · 88 hỏng → vá 97 · 0 (`bang_chung_do.txt`).
- Kiểm: `npm test -- --day-du` → PASS 227 · FAIL 0 · CẢNH BÁO 3 (3 cảnh báo cũ). Đột biến đủ bộ: đối chứng XANH cả 4 bài (DONGOP1 81 · GONMENU1 79 · HUYLIEN1 20 · KENH1a 97) → **TỔNG 66 đột biến · BẮT 66 · SỐNG 0 · HỎNG 0 · LẠC 0**.

## Soát độc lập — vòng 3 (/ra-soat, 16.12, HEAD 81cf6895) — chép nguyên văn

````
Lời thường: Mình đã soát vòng 3 trên code thật ở HEAD 81cf6895. Cả 3 lỗi vòng 2 và các lỗi vòng 1 đều đã được sửa thật trong code. Đường tiền đơn sàn vẫn do máy chủ tự tính, và bộ kiểm đầy đủ xanh. Còn 2 lỗi NHẸ, không đụng tiền, điểm, ví hay bảo mật: một bài thử còn dò chữ trong mã nên để lọt một kiểu vá suông, và một câu chú thích tả khung thử chưa đúng. Theo LUAT_XAY_APP §6.5, máy tự làm vòng sửa 4 cho đúng 2 lỗi này rồi đi tiếp, không cần hỏi chủ quán.

```
KHÔNG ĐẠT (chỉ còn lỗi NHẸ → vòng sửa 4 theo LUAT_XAY_APP §6.5, không hỏi chủ quán)

LỖI TÌM ĐƯỢC:
1. cong_cu/thu_KENH1a.js:421-426 (K40) — bài vẫn chỉ dò chữ trong mã nguồn BanHangMoi.jsx. Hàm coChot (dòng 423) chỉ xem chuỗi
   `if (xong && !daIn) return;` có đứng trước `batDauDonMoi()` hay không.
   - Mình tự cài đột biến R3-K40-CHOT-CHET: đổi thành `if (false) { if (xong && !daIn) return; }` → bài XANH trọn (SỐNG), trong khi
     chip kênh lại bỏ được màn kết thúc chưa In.
   - Đây đúng là nhánh "marker suông" mà K3 bắt phải phá thử. Hai đột biến BV-/VS-DOI-KENH-CHOT của máy có BẮT, nhưng chỉ phủ hai kiểu gỡ.
   Khuôn K3 — NHẸ (giao diện; code thật ở BanHangMoi.jsx:268-272 đã đúng).
2. cong_cu/thu_KENH1a.js:506 — chú thích ghi "(api, đăng nhập, biểu tượng thay bằng khối giả; React thật)". Sai hai chỗ:
   - Không có biểu tượng nào bị thay: plugin chỉ đổi `react`, `utils/api`, `contexts/AuthContext` (dòng 65-66).
   - React không "thật" trọn: useState bị bọc để nhét kq (dòng 68).
   Cùng lỗi ở viec/KENH-1/trang_thai.md:310-311: "chỉ thay `utils/api` và `contexts/AuthContext`" mà không nhắc lớp bọc useState
   (dòng 51-52 của bài thì có nói đúng).
   Khuôn K1 (TU-CHAY-6: chú thích là khẳng định) — NHẸ.

Đã kiểm lại từng lỗi của hai vòng trước (đọc code + chạy):
- V2-1 · chip kênh ở màn kết thúc chưa In: BanHangMoi.jsx:269 `if (xong && !daIn) return;` đứng trước batDauDonMoi() → ĐÃ SỬA.
  Trong BanHangMoi.jsx, mọi lời gọi batDauDonMoi() trong hàm (285, 307, 314, 320, 270) đều có chốt.
- V2-2 · K26d/K26e: nay vẽ thật bằng esbuild + react-dom/server. Chạy lại VS-DOI-SOAT-SAN-AN-THE (= R1), VS-SO-SACH-SAN-AN (= R2),
  VS-DOI-SOAT-SAN-LUON-HIEN, VS-SO-SACH-SAN-SAI-SO → BẮT cả 4 → ĐÃ SỬA.
- V2-3 · K17b: VS-MA-TRUNG-CHI-KIEM-TRUOC (= R3) BẮT. Mình cài thêm hai đột biến, đều BẮT:
  - UNIQUE chỉ theo ma_san_chuan → bị K16 bắt (K5: cùng mã ở kênh khác phải 200);
  - bỏ dòng bắt lỗi UNIQUE ở duLieu.js:113 → bị K15 bắt.
  → ĐÃ SỬA.
- V2-4 · 089_ban_kenh.js:8-9 nay ghi "I6 CHƯA cộng — chờ Q12". Khớp bat_bien.js:102-107: I6 không cộng san_tra → ĐÃ SỬA.
- V2-5 · trang_thai.md:43 trỏ "mục CHƯA KIỂM của báo cáo 7 mục cuối file". Báo cáo cuối chưa viết; chấp nhận như lời hẹn → ĐÃ SỬA.
- Lỗi vòng 1:
  - Màn Đối soát: DoiSoat.jsx:270-275. Màn Sổ sách: SoSach.jsx:48.
  - Trạm in: hangDoiIn.js:235-237.
  - K30: xanh khi chạy.
  - K8c: dùng hai dòng + ca 1e21; tinh.js:45 dùng isSafeInteger.
  - Kênh sai dạng trả KENH_SAI: duong.js:150.
  - Chú thích hoaDon.js:164-166 nói đúng.
  - In bảng giá: dùng bangGiaIn ở kenh.js:21-24.
  - Mã ô số vẫn tính ở 2 nơi (máy đã giải thích; K23c và K23d khoá cả hai đường).

NGHI NGỜ:
- Nút "Đơn mới" (client/src/pages/BanHang/ManKetThuc.jsx:76, `onClick={onDonMoi}` = batDauDonMoi) bỏ được màn kết thúc khi CHƯA In, không có chốt.
  - Nút này có từ trước (không nằm trong diff) và là thao tác chủ ý, nên mình không tính là lỗi của nhánh.
  - Nhưng tên ca K40 ("mọi lối chạm gọi batDauDonMoi") và chú thích BanHangMoi.jsx:267 ("lệnh in không bao giờ mất") hứa rộng hơn thực tế.
- Q12 / I6: Đối soát chạy I6 trên dữ liệu thật (doiSoat.js:21; bat_bien.js:103-104 không cộng san_tra), nên mỗi đơn sàn sẽ báo đỏ.
  Đây là CHỜ CHỦ QUÁN (thêm `cong_cu/gia_lap/bat_bien.js` vào Phạm vi), và chặn gộp. Chưa có quy tắc đối soát I21 cho đơn sàn
  (LUAT §5) cho tới khi Q12 xong.
- duong.js:160 lưu `ma_san` thô (chỉ trim), không giới hạn độ dài trước khi bỏ khoảng trắng (mẫu ≤ 30 chỉ áp sau khi chuẩn hoá).
  Chỉ nhân viên đã đăng nhập gửi được, không ra tiền — rất nhẹ.
- trang_thai ghi "CẢNH BÁO 3"; lần mình chạy --day-du ra 2. Cảnh báo thứ ba là thời gian thu_gia_lap (lần này 91,3 s), tuỳ lúc chạy, không phải lỗi.
- Vẫn như vòng 2 (đã ghi Phát hiện): đặt số tờ = 1 thì mất bill nội bộ, xem trước (GioKenh.jsx:81 ép 2 tờ) lệch với in thật;
  gõ "28.000" ra 28đ (kenh.js:11 soDong).

Theo 8 mục:
1. K3 — bài thử:
   - Chạy thu_KENH1a.js mới trên code gốc 91bd550^ (bản tách từ git archive) → 9 đạt · 88 hỏng. ĐỎ ở K17b ("no such table"),
     K40, K26d, K26e, khớp bang_chung_do.txt:61-65. Trên HEAD: 97 · 0.
   - Đột biến: 7/7 của vòng sửa 2 BẮT, có đối chứng XANH 97/0.
   - 4 đột biến của mình: 3 BẮT, 1 SỐNG (lỗi 1).
   - Các ca chính kiểm SỰ VẮNG mặt của mẫu nguy hiểm (K9 đơn quầy kèm gia_sua mà giá không đổi; K19 thân lạ → 400; K24b đơn quầy
     gửi "san" thì không có khối kenh) — đạt. Riêng K40 vẫn kiểm sự có mặt của marker.
2. K4 — đường song song:
   - `grep batDauDonMoi` trong BanHangMoi.jsx → 7 chỗ: định nghĩa 262, 5 hàm có chốt, onDonMoi 570 (nút cũ, xem NGHI NGỜ).
   - `setXong(` → 3 chỗ (93, 279, 342), không chỗ nào thoát màn kết thúc.
   - Các đường tiền song song với đơn sàn đều chặn được:
     - huỷ đơn: hoanVi ra 0 vì mọi cột tiền = 0;
     - xoá đơn: 409 (orders.js:2149);
     - đền tiền: 400 (damages.js:212);
     - đổi cách trả: chặn TRA_KET_HOP vì tm = ck = 0 (don-mo-rong.js:139-141);
     - yêu cầu hoàn: chặn vì balance_amount = 0 (refunds.js:123).
3. K5 — các luồng hợp lệ đi qua chốt `xong && !daIn` ở doiKenh:
   - đang chọn món (xong = null): chip chạy bình thường;
   - màn kết thúc ĐÃ In: chip mở đơn mới ở kênh đó;
   - đơn sàn vừa ghi (tuIn tự mở In): in xong là chip mở;
   - máy in lỗi, không In được: chip im, còn lối "Đơn mới" (ManKetThuc:76) nên không kẹt;
   - hộp hỏi "Đổi" của HangKenh khi giỏ có món: lúc ở màn kết thúc thì giỏ trống, chốt giữ đúng.
   Không có luồng nào bị chặn oan. Phía máy chủ thì K16 (cùng mã ở kênh khác → 200), K30 và K36b (đơn quầy y cũ) đều xanh.
4. K1: lỗi 2. Các câu khác của vòng sửa 2 đối chiếu đúng code (BanHangMoi.jsx:268-270, 089:8-9, dot_bien.py:117-126).
5. Đường tiền:
   - Máy chủ tự tra giá kênh: duLieu.js:62-73 → tinh.giaKenhDong.
   - Phí và thuế máy chủ tự tính: tinh.js:23-29.
   - Từ client chỉ nhận gia_sua (soNguyenKhongAm, có ghi sua_gia_boi ở duLieu.js:53) và giam_quan (≤ tổng giá kênh, kiểm trong
     giao dịch ở duong.js:171).
   - Thân đơn và từng dòng theo danh sách trắng: duong.js:23-24, 133-151.
   Không có trường tiền nào máy chủ tin client. Đạt.
6. P1: build `client` ra thư mục nháp (node vite.js build --outDir) → index-om1uDb8R.js; cmp TRÙNG KHÍT client/dist/assets/index-om1uDb8R.js
   và index.html. Đạt.
7. Nghiệm thu: bên dưới.
8. Đơn giản:
   (a) Chốt "kết thúc chưa In" đang chép tay ở 5 hàm (BanHangMoi.jsx:269, 285, 307, 314, 320). Gọn hơn: MỘT hàm
       `const moDonMoi = () => { if (xong && !daIn) return false; if (xong) batDauDonMoi(); return true; }` cho mọi lối chạm (K4 "một vị từ").
       Khi đó K40 kiểm một hàm thay vì quét chuỗi, và đóng luôn lỗi 1.
   (b) reports.js:40, 140, 156 trả san_revenue / san / total_san nhưng chưa màn nào đọc (Reports.jsx) — dữ liệu chết tới KENH-1b
       (đã ghi Phát hiện).
   (c) Ô số vẫn tính ở hai nơi: hoaDon.js khoiKenh và inPhieu.js:125 oSoDon. Chấp nhận (có K23c/K23d).
   (d) Quy tắc đối soát tiền mới: có dòng "Đơn sàn" ở Đối soát ngày; I21 và đối soát tuần chờ Q12 / KENH-1b.

NGHIỆM THU: 24/24 mục có bằng chứng · không còn mục thiếu.
(Không tính: ý 6 và ý 9 → KENH-1b theo Q11; I6 / I21 / K26c → CHỜ CHỦ QUÁN Q12; /soat-bao-mat bước 8b và cong.js bước 11 → chưa tới bước.)
 1. Ý1 bốn kênh gieo TẮT, kênh tắt không hiện — 089:13-18, K1–K3, K2b/K2d
 2. Ý2 % kênh, giá riêng, chỉ chủ quán + PIN, nhật ký, In bảng giá A4 — K4, K5, K6, K6d
 3. Ý3 mọi nhân viên nhập — K7
 4. Ý4 sửa giá chỉ đơn sàn, ghi người sửa — K8, K8c, K9
 5. Ý5 Sàn huỷ, không hoàn, trả kho khi chưa pha — K10–K12b, orders.js:1914-1966
 6. Ý7 chip kênh trên ô Tìm khách — BanHangMoi.jsx:465-466; thu_kenh.js 53/0
 7. Ý8 bản mẫu sửa trước — commit 04e94eb / 593b2eb đứng trước mã quầy; 326 ≥ 273 (bang_chung)
 8. Mã sàn bắt buộc, không trùng (UNIQUE trong câu ghi) — K14–K17b
 9. Tên khách tuỳ chọn, giảm quán chịu — K7c, K8d, K8e
10. Không điểm / ví / voucher / khách — K19, K19b, K19c
11. Trừ kho — K21
12. Không Ahamove — K20
13. Không nút thu, In mới ghi đơn — GioKenh.jsx:65-74, 151
14. Bill túi — K24, K24d
15. Bill nội bộ — K24e
16. Tem + phiếu pha chế (trình duyệt + Trạm in) — K23c, K23d
17. Lỗi máy in không rollback — K25
18. Không vào két; Đối soát / Sổ sách tách dòng sàn — K26, K26a, K26b, K26d, K26e
19. Bước 089 chỉ THÊM, sao lưu, không khôi phục — K27, K27b, K28, K28a, K28c, SAOLUU2 F1b
20. Một giao dịch, chống bấm hai lần, getNow — K15, K18, K18c, K29
21. Đột biến VS-/BV- + ca K5 đơn quầy — 66 tên (mình chạy lại 7) + K30
22. Không đổi /api/kh — diff không chạm server/routes/kh, khachAuth
23. Thử tay 1–3 thao tác — trang_thai.md:111-115
24. Màn kết thúc không mất lệnh in khi chạm chip (mục c vòng 2) — BanHangMoi.jsx:269

Đã chạy:
- `node kiem_tra_truoc_khi_giao.js --day-du` → PASS 227 · FAIL 0 · CẢNH BÁO 2.
- thu_KENH1a 97/0; thu_kenh 53/0.

CHƯA SOÁT ĐƯỢC:
- Chưa chạy lại đủ 66 đột biến (chỉ 7 của vòng sửa 2 + 4 của mình).
- Chưa chạy `bash ban_mau_pos/chay_thu.sh` (người gác chặn bash) — chỉ chạy thu_kenh.js.
- Chưa thử Turso thật (UNIQUE trong giao dịch, motLan).
- Chưa xem giao diện thật trên iPhone.
- Chưa so ban_mau_pos.html với demo 13.12 (máy không đọc được demo).
- Chưa chạy bản GỐC của các bài cũ đã sửa (dựa vào bang_chung_do.txt mục 4).
- /soat-bao-mat và cong.js: chưa tới bước.

BÀI HỌC:
- KHOÁ:
  (1) Chốt "màn kết thúc chưa In" gom về MỘT hàm; bài thử gọi hàm đó với (xong, daIn) × 4 tổ hợp, và có đột biến "chốt trong nhánh chết"
      (`if (false) {…}`) phải BẮT.
  (2) Đột biến marker suông cho mọi bài dò chữ còn lại trong thu_KENH1a.js.
- NGUYÊN TẮC (KHUON_LOI K1, TU-CHAY-6): chú thích tả khung thử ("thay gì bằng khối giả") phải liệt kê ĐÚNG mọi thứ bị thay, kể cả lớp bọc
  hook. Sai thì người sau tin rằng màn được vẽ "thật trọn".
- NGUYÊN TẮC (K3): ca tên "MỌI lối …" phải đếm cả lối truyền tham chiếu (onDonMoi={batDauDonMoi}), không chỉ hàm `const x = () => {`;
  bỏ một lối thì ghi rõ lý do ngay trong tên ca.
```
````

## Vòng sửa 4 (16.12 — LUAT_XAY_APP §6.5: hết 3 vòng soát, lần soát cuối chỉ còn lỗi NHẸ → sửa luôn, không gọi agent soát nữa)
Chỉ sửa đúng hai lỗi soát vòng 3 nêu (không đụng server/ hay client/src/):
1. K40 dò chữ — chốt chết `if (false) { if (xong && !daIn) return; }` vẫn xanh (R3-K40-CHOT-CHET) → `cong_cu/thu_KENH1a.js` K40 nay CHẠY THẬT thân từng
   hàm nhiều dòng của `BanHangMoi.jsx` có gọi `batDauDonMoi(` (`new Function` + `with` trên môi trường giả: xong / daIn theo ca; batDauDonMoi, setKenhId là
   gián điệp đếm; tên khác là khối giả gọi được). Mỗi hàm: kết thúc chưa In → 0 lời gọi; đã In → ≥ 1 (đối chứng: khung chạy tới lời gọi). doiKenh ngoài màn
   kết thúc → đơn mới đúng 1 lần + setKenhId(7); trong màn kết thúc chưa In → không đặt kênh. Tổng số lời gọi `batDauDonMoi(` của file phải bằng số lời gọi
   nằm trong các hàm đã chạy (không lối gọi nào lọt ngoài phép). Tên ca ghi rõ nút "Đơn mới" của màn kết thúc (ManKetThuc onDonMoi={batDauDonMoi}) là lối
   thoát CHỦ Ý, ngoài ca. Đột biến mới: VS-DOI-KENH-CHOT-CHET (= R3 của người soát), VS-CHAM-MON-CHOT-CHET — đều BẮT; BV-DOI-KENH-CHOT, VS-DOI-KENH-CHOT-SAU
   vẫn BẮT. Trên gốc goc2/: K40 đỏ (doiKenh chưa có), 9 đạt · 88 hỏng như cũ; code đã vá 97 đạt · 0 hỏng (bang_chung_do.txt, khối "Vòng sửa 4").
2. Chú thích khung vẽ màn (`thu_KENH1a.js` gần K26d) và trang_thai "Vòng sửa 2" mục 2 tả sai thứ bị thay → nay ghi đúng: chỉ `utils/api` và
   `contexts/AuthContext` thay bằng khối giả; React thật nhưng useState bọc để lời gọi useState(null) đầu tiên nhận kq; biểu tượng là mã thật.
- Kiểm: `npm test -- --day-du` → ĐẾM PASS 227 · FAIL 0 · CẢNH BÁO 3 (3 cảnh báo cũ, mục Phát hiện). Đột biến đủ bộ `python3 viec/KENH-1/dot_bien.py`:
  đối chứng XANH cả 4 bài (DONGOP1 81 · GONMENU1 79 · HUYLIEN1 20 · KENH1a 97) → **TỔNG 68 đột biến · BẮT 68 · SỐNG 0 · HỎNG 0 · LẠC 0**.
- Commit: 4953cc14 (bài thử), 59fba5ff (đột biến + hồ sơ).

SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật

`/soat-bao-mat` (16.12, HEAD 59fba5ff, mốc 91bd550^ → HEAD; diff 4.710 dòng, trừ client/dist là bản dựng của client/src). Subagent độc lập, chỉ đọc,
nộp bằng SubagentHandback. Số lỗi trước lọc: 0 · sau lọc: 0 (bước 2 không tìm được lỗ hổng nào → không cần bước 3 lọc báo nhầm).
Báo cáo chép nguyên văn:

````
# Security review: viec/KENH-1 (base 91bd550^ → HEAD)

**I found no vulnerabilities.** Nothing in this PR reaches the 0.8 confidence bar for a new, exploitable issue.

## What I checked

**New endpoints in `server/kenh/duong.js`, mounted at `/api/pos/kenh` (`server/index.js`)**
- **Who can call them:**
  - `GET /` requires a staff JWT (`authenticate`), which re-reads `pos_users` on every request. Customer tokens do not reach it.
  - `GET /tat-ca` also needs `checkPermission('manage_products')`.
  - `POST /`, `PUT /:id` and `PUT /:id/gia-rieng` need `role === 'owner'` (`chiChuQuan`) plus `kiemPinChuQuan`, the existing owner-PIN check. The PIN is checked after the input is validated.
  - The settings log (`nk.ghi`) stores row snapshots, not `req.body`, so the PIN is never logged.
- **`POST /don` has the same permission as `POST /orders`:** both use `authenticate` only (orders.js:1568).
- **Request body allowlist:** `KHOA_THAN` and `KHOA_DONG` reject any key not on the list, including a `__proto__` key that `JSON.parse` creates. Platform orders therefore cannot carry a phone number, wallet, points, voucher, code, package, gift card or delivery fields.
- **Server looks up prices itself:** `dungDong` reads `pos_products` with `is_active = 1` and uses `traCo`, `giaBanRieng` and `dongTopping`. The channel price is computed on the server from `cong_pn`. The only staff-entered money is `gia_sua` (per-line price override) and `giam_quan` (discount the shop absorbs). Both are validated as safe integers ≥ 0, and `giam_quan` must not exceed the channel total.
  - Any staff member can override prices on platform orders. That is the owner's recorded decision (phieu.md:17; ke_hoach.md:293-294), each override is logged with who made it, and it is not allowed on counter orders. It is design, not a vulnerability.
- **One transaction:** all writes go through `chongTrung.motLan` with a mandatory `ma_gui` (format checked against `MAU_MA_GUI`). The UNIQUE key `(kenh_id, ma_san_chuan)` blocks duplicate platform order codes inside the insert itself. `pos_so_hoa_don.order_id` is bound with a `changes` check.
- **SQL:** every query is parameterized. The only interpolations are constants (`COT_KENH`, the `chiBat` WHERE clause).

**Money exit paths for platform orders** (these orders have no phone, all cash/transfer/wallet columns at 0, `san_tra` = total)
- **Cancel** (`huyDonTrongGiaoDich` → `hoanVi` / `chiaHoan`, orders.js:1842-1866): the refund base is wallet + parent + cash + transfer = 0, so `ngoaiVi` = 0. No `pos_hoan_tien_mat` row is written, so no cash leaves the drawer.
- **Damages "refund":** explicitly blocked for platform orders (`DON_SAN_KHONG_HOAN`, damages.js:212).
- **Refund approval** (refunds.js:160): requires `customer_phone`, so it cannot run on platform orders.
- **Delete:** blocked with 409 `DON_SAN_DUNG_HUY`.
- **Points / signup codes:** only created in `POST /orders` (orders.js:1486), never for platform orders. `tien_hang_diem` = 0 and `tich_diem` = 0.
- **Backup restore:** `pos_kenh`, `pos_gia_kenh` and `pos_don_kenh` are in `BANG_KHONG_KHOI_PHUC`, so an old backup file cannot bypass the PIN.
- **Reports and reconciliation:** they read `san_tra` and `pos_don_kenh`, not the client-supplied `payment_method`, so a counter order sent with `payment_method: 'san'` cannot pose as a platform order.

**XSS in printing and rendering**
- `bangGiaIn` (client/src/pages/BanHang/kenh.js) escapes the channel name and product names with `thoat()`; prices go through number formatting.
- `hoaDon.js` and `inPhieu.js` return data structures, which React renders (`InvoicePreview` `HoaDonTo`, `InPhieu`). The print iframe and print station read `innerHTML` that React has already escaped.
- No new `dangerouslySetInnerHTML` except the existing QR SVG.
- The channel colour (`mau`) is checked against `#RRGGBB` on the server and only used in React style objects.
- `ma_san` is limited to `[A-Z0-9#-]{1,30}`; `ten_khach` (customer name) is capped at 60 characters and rendered by React.

**Data exposure**
- The channel list and price table returned to staff contain no cost prices, keys or tokens.
- The 409 for a duplicate platform order code exposes only an order code and time, to staff.
- `hoa_don.kenh` is only returned for platform orders, which have no phone, so they are not linked to any customer account in App KH.

No findings to report.
````

SOÁT BẢO MẬT: ĐẠT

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
- (16.12, cổng bước 11.4) `node kiem_tra_truoc_khi_giao.js --day-du` chạy riêng trên máy mây này mất ~18 phút (12:19:11 → xong trước 12:37:13,
  XANH: Tổng phép kiểm 227, "✓ Qua hết") — vượt hạn 900 s mà `tu_chay/cong.js:322` đặt cho lệnh A13 → cổng báo `✗ [A13] … đỏ:` với phần đuôi
  RỖNG (bị cắt giờ, không phải lỗi mã). Nhánh này không đổi `kiem_tra_truoc_khi_giao.js` (diff rỗng; 141 bài chạy thật có sẵn); bài của việc này
  `thu_KENH1a.js` chạy 4 s. Không nới hạn, không sửa `tu_chay/` (đóng băng, ngoài Phạm vi) — chủ quán xem cổng trên GitHub Actions (cong.yml).
- (soát vòng 2) Ô số trên tem / phiếu pha chế chỉ có "GF <mã sàn>", không kèm số nội bộ GF0007 (`client/src/utils/inPhieu.js` oSoDon). Kế hoạch Q6
  (`ke_hoach.md`) viết "bill / tem / phiếu … số nội bộ in nhỏ bên dưới", còn bản mẫu đã chốt (`ban_mau_pos.html`, `DAC_TA.md`) chỉ in số nội bộ trên bill —
  code theo bản mẫu (CLAUDE.md §9). Chủ quán xác nhận một lần khi thử tay; muốn thêm thì sửa bản mẫu trước.
- (soát vòng 2) Cài đặt số tờ bill = 1: màn xem trước đơn sàn (`GioKenh.jsx:81` ép soTo 2) hiện 2 tờ nhưng in thật theo cài đặt ra 1 tờ — lệch xem trước / in.
  Mặc định 2 nên hôm nay không lộ; gộp với dòng "bill nội bộ chỉ in khi số tờ = 2" ở dưới — một việc sau.
- (soát vòng 2) Ô sửa giá / giảm quán (`BanHang/kenh.js` soDong) gõ "28.000" (dấu chấm ngàn) ra 28đ — bản mẫu cũng vậy. Máy chủ nhận số nhỏ đó là hợp lệ
  (có người sửa ghi lại). Đề xuất: ô gõ bỏ dấu chấm / phẩy ngàn — sửa bản mẫu trước, chủ quán quyết.
- (soát vòng 2) `reports.js` trả `san_revenue` / `san` / `total_san` nhưng màn Báo cáo (`Reports.jsx`) chưa đọc — doanh thu tổng đã cộng phần sàn (K13);
  hiện riêng dòng sàn ở màn Báo cáo để việc sau (KENH-1b đối soát sàn).
- (soát vòng 2) Số lượng món ở đơn sàn (`kenh/duLieu.js`) như đường quầy: số nguyên ≥ 1, không trần số nguyên an toàn — khuôn có từ trước, không sửa ở đây.
- (soát vòng 2) Kế hoạch 2c.4 ghi "nhật ký đơn tao" — không làm: nhật ký đơn chủ ý không ghi lúc tạo đơn (`server/utils/nhatKyDon.js:4-6`, giống đơn quầy). Hồ sơ kế hoạch lệch, không phải lỗi code.
- (soát vòng 1) Bill nội bộ đơn sàn chỉ in khi cài đặt số tờ bill = 2 (`invoice_so_to`, mặc định 2); quán đặt 1 tờ thì đơn sàn chỉ ra bill túi.
  Chưa đổi (đụng cài đặt in chung) — chủ quán xem khi thử tay; muốn đơn sàn luôn 2 tờ thì mở việc sau.
- (soát vòng 1) `client/src/components/InvoicePreview.jsx:468-473` mẫu in cũ: cách trả lạ rơi về chữ thô `data.payment_method` → đơn sàn in "san"
  nếu đường in cũ còn dùng (màn mới in qua `utils/hoaDon.js` — K24a/K24d).
- (soát vòng 1) `GET /orders` `todayStats` (`server/routes/orders.js:144-150`) cộng `SUM(total)` cả đơn huỷ — có từ trước việc này, không sửa.
- `npm test` có 3 cảnh báo không thuộc việc này: `packages.js:201` route GET có lệnh ghi; 6 chú thích trỏ số dòng cứng (server/kho/tinh.js,
  thu_P20, thu_P26c ×3, thu_THONGBAOKM2); `thu_gia_lap.js` chạy 97,3 s > 80 % hạn 120 s (không nới hạn — báo chủ quán).
- `ban_mau_pos/DAC_TA.md` §7 ghi 266 phép, `CLAUDE.md` §3/§9 ghi 186 phép — thực tế 273 (đo 13.12). Không sửa (CLAUDE.md ngoài Phạm vi; DAC_TA cập nhật khi làm bản mẫu).

## Báo cáo 7 mục (16.12 — sau vòng sửa 4)

```
VIỆC:        KENH-1 — KENH-1a: bán qua sàn (GrabFood · ShopeeFood · beFood · Xanh SM Ngon) — bảng giá kênh, nhập đơn sàn ở quầy, in, huỷ, đối soát
ĐÃ SỬA:      server/nang_cap/089_ban_kenh.js — bước 089 chỉ THÊM 3 bảng pos_kenh · pos_gia_kenh · pos_don_kenh (UNIQUE kenh_id + ma_san_chuan), sao lưu trước
             server/kenh/{tinh,duLieu,duong}.js — phép tính giá kênh / phí / thuế / về (số nguyên), đọc-ghi CSDL, đường /api/pos/kenh (GET, PIN chủ quán
               khi sửa, POST /don một giao dịch chongTrung.motLan + ma_gui, thân danh sách trắng, máy chủ tự tra giá); server/index.js gắn đường
             server/routes/{orders,damages,hoaDon,reports,backup}.js + server/utils/{donQuay,doiSoat,donThu,hangDoiIn,nhatKyCaiDat}.js — nhánh đơn sàn:
               huỷ "Sàn huỷ", xoá → 409, đền → 400, khối kenh ở hoá đơn, Đối soát / Sổ sách tách dòng sàn (không vào két), 3 bảng không khôi phục,
               Trạm in mang ô số kênh
             client/src/pages/BanHang/{kenh.js,HangKenh.jsx,GioKenh.jsx,BanHangMoi.jsx,ManKetThuc.jsx}, utils/{hoaDon,inPhieu,api}.js,
               components/{InvoicePreview,HopHuyDon,DoiSoat,SoSach}.jsx + doiSoatSan.js, pages/Orders*, pages/Kenh/CaiDatKenh.jsx, Cài đặt / menu;
               client/dist dựng lại (index-om1uDb8R.js)
             ban_mau_pos/ban_mau_pos.html + DAC_TA.md + thu/thu_kenh.js — bản mẫu sửa TRƯỚC (Q1)
             (chi tiết: mục "Bước 4–7", "Vòng sửa 1", "Vòng sửa 2", "Vòng sửa 4" ở trên)
BÀI THỬ:     cong_cu/thu_KENH1a.js chạy trên cây gốc goc2/ → ĐỎ 9 đạt · 88 hỏng (9 ca xanh đều là ca K5 "đơn quầy không đổi"); sau vá → XANH 97 đạt · 0 hỏng.
             Bài cũ đổi vì hành vi đã duyệt (KHO1, KHO2b, NDAPI1, DONGOP1, GIAODIEN2, GIAODIEN4, GONMENU1, GONMENU2, HUYLIEN1, SAOLUU2): đỏ trên gốc,
             xanh sau vá, mỗi bài một dòng SỐ CA (bang_chung_do.txt). Bản mẫu thu_kenh: gốc sập → 53 · 0.
             Đột biến: TỔNG 68 · BẮT 68 · SỐNG 0 · HỎNG 0 · LẠC 0 (đối chứng XANH cả 4 bài). npm test --day-du: PASS 227 · FAIL 0 · CẢNH BÁO 3 (cũ).
ĐÃ RÀ K4:    grep "batDauDonMoi(" trong BanHangMoi.jsx → 5 lời gọi trong 5 hàm (doiKenh, chamMon, chamNap, chamGiftQuay, chamThe), cả 5 có chốt —
               K40 chạy thật từng hàm + so tổng lời gọi; lối thứ 6 onDonMoi={batDauDonMoi} (ManKetThuc nút "Đơn mới") là lối thoát chủ ý.
             Lối tiền ra của đơn sàn: huỷ (hoanVi / chiaHoan = 0), đền (DON_SAN_KHONG_HOAN), xoá (409 DON_SAN_DUNG_HUY), hoàn tiền (cần SĐT), điểm /
               mã đăng ký (chỉ ở POST /orders) — đủ 5 đường, mỗi đường một ca: K10 / K11 (huỷ), K33 (đền), K36 (xoá), K32 (hoàn), K20 (điểm / mã)
               — kèm đột biến trong bảng Đột biến.
             Nơi đọc tiền ngày: Đối soát, Sổ sách, báo cáo, Trạm in, hoá đơn — cùng đọc san_tra / pos_don_kenh, không tin payment_method client.
CHƯA KIỂM:   - Đường XOÁ THẬT của dọn dữ liệu thử với đơn sàn chưa chạy (K28c chỉ chạy bước liệt kê, không xoá).
             - Chưa chạy trên Turso thật (UNIQUE trong giao dịch, chongTrung.motLan) — chỉ SQLite kho thử.
             - Chưa xem giao diện thật trên iPhone (3 thao tác thử tay ở mục "Thử tay").
             - raPn (ô nhập phần nghìn ở CaiDatKenh.jsx, chặn > 1 chữ số thập phân) không có ca tự động.
             - Chưa so ban_mau_pos.html với demo 13.12 (artifact — máy không đọc được).
             - Q12 chưa có trả lời: bất biến I6 / I21 ở cong_cu/gia_lap/bat_bien.js chưa sửa → giả lập Đối soát trên dữ liệu thật có đơn sàn sẽ báo
               ĐỎ I6 tới khi phiếu thêm đúng tên file đó vào Phạm vi.
             - K40 chạy thân hàm trong môi trường giả: mọi tên ngoài xong / daIn / batDauDonMoi / setKenhId là khối giả — không phải React thật.
GIT:         59fba5ff KENH-1: vòng sửa 4 — đột biến chốt chết K40, bằng chứng đỏ, chú thích veMan trong hồ sơ
             4953cc14 KENH-1: vòng sửa 4 — K40 chạy thật thân từng hàm chạm (không dò chữ); sửa chú thích veMan
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 2 · BỎ 1 — chi tiết ở ## Bài học
```

Nghiệm thu (đếm đủ, phiếu `## Nghiệm thu`):
1. Bước 089 chỉ THÊM, sao lưu, bảng mới trong BACKUP_TABLES + khôi phục an toàn — K27, K27b, K28, K28a, K28c, thu_SAOLUU2 F1b · có.
2. Mọi lệnh ghi tiền / kho trong MỘT giao dịch, chống bấm hai lần, getNow — K15, K18, K18c, K29, K17b (UNIQUE thật) · có.
3. Đột biến VS-/BV- cho mọi điều kiện chặn — 68 tên, BẮT 68 (mục Đột biến + Vòng sửa 4) · có.
4. Ca K5 đơn quầy không đổi — K30 (khách Vàng: giá / giảm hạng / ví / điểm / thẻ y cũ) + 8 ca K5 xanh trên gốc · có.
5. /soat-bao-mat chạy; /api/kh không đổi — mục "Soát bảo mật" (ĐẠT, 0 lỗi); diff không chạm server/routes/kh, khachAuth · có.
6. 1–3 thao tác thử tay — mục "Thử tay" · có.

## Bài học
- KHOÁ (đã làm, trong Phạm vi): K40 thôi dò chữ — chạy thật thân từng hàm chạm của màn Bán hàng trong môi trường giả + so tổng lời gọi
  `batDauDonMoi(` của file; đột biến "chốt trong nhánh chết" VS-DOI-KENH-CHOT-CHET, VS-CHAM-MON-CHOT-CHET BẮT. Lý do: lỗi chỉ lộ khi người soát cài
  đột biến R3 — bài dò chữ cho chốt chết đi qua.
- KHOÁ (đề xuất, làm sau — ngoài lượt sửa 4): gom chốt "màn kết thúc chưa In → bỏ qua" về MỘT hàm trong `BanHangMoi.jsx` (vd `boQuaKhiChuaIn()`),
  5 lối chạm gọi hàm đó; bài thử gọi hàm với (xong, daIn) × 4 tổ hợp. Lý do: một quy tắc — một hàm (LUAT §2); hiện 5 bản chép.
- NGUYÊN TẮC (đề xuất KHUON_LOI K3, ngoài Phạm vi): bài thử khoá một CHỐT trong hàm giao diện phải CHẠY thân hàm (hoặc vẽ thật), không dò chuỗi
  `if (…) return;` — đột biến bắt buộc: "chốt trong nhánh chết" (`if (false) { … }`). Ví dụ thật: KENH-1 K40 vòng 2 xanh với R3-K40-CHOT-CHET.
- NGUYÊN TẮC (đề xuất KHUON_LOI K1, ngoài Phạm vi): chú thích tả khung thử ("thay gì bằng khối giả") liệt kê ĐÚNG mọi thứ bị thay, kể cả lớp bọc
  hook. Ví dụ thật: KENH-1 vòng 2 ghi "biểu tượng thay bằng khối giả" trong khi chỉ api + AuthContext bị thay và useState bị bọc.
- BỎ: người gác chặn `node --check` trên file có cụm bí mật của bài thử ([B-BIMAT-CHU]) và lệnh nối `node --check … && git diff` ([B-PHANTICH]) — luật đã có
  trong skill (commit trước rồi chạy), lỡ tay một lần.

## Cổng (bước 11.4) — `node tu_chay/cong.js chay . 91bd550^ HEAD viec/KENH-1`
Chạy ở HEAD 6c8a8b08, cây sạch. Kết quả chép nguyên văn:

```
✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:

✗ CỔNG ĐỎ (CHẠY) — 1 lý do
```

- Truy nguyên (K2 — đỏ thì truy trước): phần đuôi lỗi RỖNG. Cùng lệnh chạy riêng ngay sau đó ở cùng HEAD → XANH ("Tổng phép kiểm: 227 · ✓ Qua hết"),
  mất ~18 phút (12:19:11 → 12:37:13), vượt hạn 900 s của cổng (`tu_chay/cong.js:322`) → A13 đỏ vì quá giờ, không phải vì mã. `npm test` (cũng A13) qua;
  A11 / A12 / A16 / A17 / A18 / A19 / A20 không có dòng ✗.
- Nhánh không đổi bộ kiểm; bài của việc chạy 4 s. Không nới hạn, không sửa `tu_chay/` (đóng băng tới khai trương, ngoài Phạm vi) — ghi ở Phát hiện.
  Chủ quán xem kết quả cổng trên GitHub Actions (cong.yml) khi mở PR; đỏ ở đó vì quá giờ thì cần quyết về hạn A13.
- Thêm vào CHƯA KIỂM của báo cáo 7 mục: cổng `chay` trên máy mây này chưa ĐẠT trọn — chỉ còn A13 quá giờ (đo được), chưa có lần cổng XANH.

Chat POS bàn 51 (16.12 20:25): gộp origin/main (#235 ANH-O-2) — xung đột 4 file chữ / bài thử menu (theCaiDat.js, Settings.jsx TEN_THE, thu_GONMENU1 A3c, thu_GONMENU2 B2c / B3a) ghép CẢ HAI bên (Kênh bán + Nhãn món + Nhu cầu món: Cài đặt quán 13 nút, 21 nút /settings?the=); client/dist build lại. thu_GONMENU2 63/0; thu_GONMENU1 phần client đạt (phần máy chủ cần node_modules gốc — giao cổng cong-chay).

HEAD ĐÃ KIỂM: f80435a1
