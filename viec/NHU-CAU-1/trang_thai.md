# NHU-CAU-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (06.12.2026)
- Nhánh: `viec/NHU-CAU-1`; cây sạch; `git fetch origin viec/NHU-CAU-1` được.
- HEAD = `e8ce3df`, FETCH_HEAD = `e8ce3df` (bằng nhau → không kéo).
- `git log --oneline -3`:
  - e8ce3df PHIEU: NHU-CAU-1 — chat ban 47 (chu quan duyet mau nhu cau 06.12 12:35)
  - 174d132 Merge pull request #159 from pos-tuquyduong/viec/TRAM-KHOA-1
  - 1f20a6b TRAM-KHOA-1: chat ban 47 soat lan cuoi, HEAD DA KIEM 46d2fa6b

## Bước 2–3
- Phiếu dặn **Chờ duyệt kế hoạch** → làm bước 1–3, commit, push, DỪNG. Kế hoạch ở `ke_hoach.md`.
- Kho mở NÔNG → `npm test` đỏ 3 bài so lịch sử git (thu_BH2 G1 "bad revision cbbb809", thu_SAOLUUDEM1 B3, thu_NDAPI1 A2), chưa sửa code nào.
  Đã `git fetch -q --unshallow origin viec/NHU-CAU-1` (chỉ tải lịch sử, không đổi file) → `npm test`: PASS 174 · FAIL 0 · CẢNH BÁO 1.
- Agent phụ (chỉ đọc) soát kế hoạch theo 4 câu. Đã sửa theo soát:
  - ảnh nhu cầu ≤ 23 KB theo khuôn `kho_anh_nguyen_lieu` (CẢ HAI bảng trong BACKUP_TABLES) thay vì đưa bảng ảnh vào BANG_KHONG_XUAT_EXCEL (backup.js:178 bắt hỏi chủ quán;
    ảnh 200 KB base64 vượt ô Excel);
  - router con có bộ đọc thân riêng, không require products.js (nhanAnh riêng tư → vòng nạp);
  - gộp thêm / sửa / thứ tự thành MỘT `PUT /nhu-cau` (bớt ~45 dòng);
  - thêm ca: A2h–A2j (màn danh sách, hộp chọn biểu tượng, hỏi xoá), A3d–A3h (tìm, báo lưu / lỗi, đầu cột, thẻ điện thoại, không thể chất, form Nhập thấy nhu cầu mới,
    hai người), A5f (ô số ngày);
  - thêm bài cũ phải đổi: thu_KHSP1 C3 + E1; ghi đường `GET /api/pos/products` (khoá dịch vụ) và khôi phục mang mã đã xoá vào K4.
- Commit + push kế hoạch, DỪNG chờ chủ quán duyệt (phiếu: "Chờ duyệt kế hoạch").

## Câu hỏi
- Q1 (Phạm vi): thêm `server/routes/nhuCau.js` (router con gắn trong products.js, products.js đang 462 dòng). Đề xuất: đồng ý. Chi tiết ở `ke_hoach.md` mục cuối.

## Duyệt kế hoạch (06.12.2026 14:15 — chat POS bàn 47, theo thư App KH `TRA_LOI_APPKH_GUI_POS_06122026.md` mục 2)
Kế hoạch ĐẠT, làm theo, với 4 chỉnh để khớp App KH (App đọc đúng các tên này):
1. **Mã biểu tượng = bộ của App** (App đã vẽ sẵn 6, sẽ vẽ thêm 3): `moon` · `blossom` · `flame` · `sun` · `swirl` · `drop` · `leaf` · `heart` · `tea` (9 mã, `BIEU_TUONG`).
   Gieo: ngu_ngon→moon · dep_da→blossom · am_bung→flame · tinh_tao→sun · bo_khi→swirl · giai_nhiet→drop. POS tự vẽ SVG cho 9 mã đó (màn POS), tên mã giữ đúng như trên.
2. **Hợp đồng:** `GET /menu` cấp ngoài `nhu_cau_ds[] { id, ten, anh, icon, thu_tu }` — trường tên là **`id`** (= mã chữ, vd `ngu_ngon`; KHÔNG lộ id số của bảng), CHỈ nhu cầu
   `hien`, đã xếp `thu_tu`. `anh` = đường ảnh như ảnh món (v21) hoặc null; `icon` = mã hoặc null. `data[].nhu_cau[]` = các `id` đang hiện. `data[].moi: bool`.
   Rỗng → `[]` (App ẩn khối). Số phiên bản: ghi 36 trong nhánh, chat đánh lại lúc gộp (tối nay lô iPhone lấy các số kế tiếp trước).
3. **Ảnh nhu cầu:** App vẽ tròn 64×64, cần lưu vuông ≥ 192×192 → giữ 320×320 ≤ 23 KB của kế hoạch (đạt).
4. **Q1 = đồng ý** thêm `server/routes/nhuCau.js` vào Phạm vi (chat ghi ở đây thay chủ quán — đúng tinh thần luật §3). Các mục "chỉ xác nhận" đồng ý (món tắt bán = `is_active = 0`,
   "Mới" theo giây, N ≤ 365).
Song song: QUYEN-RA-1 sẽ rà mọi `checkPermission` — quyền `chi_chu_quan` của việc này giữ nguyên tên. Xung đột `settings.js` / `AppKhachHang.jsx` chat ghép lúc gộp.
→ `/lam-viec NHU-CAU-1 tiep` (Opus).


## Làm tiếp (`/lam-viec NHU-CAU-1 tiep`, 06.12.2026)
- Bước 1: nhánh `viec/NHU-CAU-1`, cây sạch; HEAD `ad18655c`, FETCH_HEAD `84eefd75` (HEAD là tổ tiên → `git pull --ff-only`).
- `git log --oneline -3`:
  - 84eefd75 NHU-CAU-1: chat ban 47 duyet ke hoach (ma bieu tuong + ten truong theo App KH, Q1 dong y)
  - ad18655c NHU-CAU-1: ke hoach (cho chu quan duyet) + trang thai buoc 1-3
  - e8ce3df3 PHIEU: NHU-CAU-1 — chat ban 47 (chu quan duyet mau nhu cau 06.12 12:35)
- Q1 được đồng ý ở `trang_thai.md`, nhưng `## Phạm vi` của `phieu.md` CHƯA có `server/routes/nhuCau.js` — người gác (`tu_chay/nguoi_gac.js` xetPhamVi) và cổng A6
  đọc Phạm vi từ phiếu, máy không được sửa phiếu. → Dùng phương án dự phòng đã ghi sẵn trong kế hoạch (Q1 "không đồng ý thì thêm thẳng vào products.js"): cửa
  nhu cầu đặt trong `products.js`, luật nằm ở `utils/nhuCau.js`. Ghi Phát hiện: tách sang `routes/nhuCau.js` khi phiếu thêm file đó (việc dời thuần cơ học).

## Bước 4–6 (06.12.2026)
- Bài thử viết trước (b5387640, a57467da, d58a43a2, 805518a7, ef7b90ce), đỏ trên gốc 84eefd75 — `bang_chung_do.txt` (chạy lại sau lần đổi bài cuối, có `SỐ CA`).
- Sửa bài trong lúc làm (đều trước lần chạy bằng chứng cuối): A2e xoá mã ở món 977 của ca L2 trước khi đếm; A2h6 kiểm đúng dòng đã Ẩn (bản đầu trỏ
  nhầm dòng 2); A2i2 kiểm biểu tượng TRONG dòng (bản đầu: hộp chọn cũng vẽ biểu tượng "tea" → xanh oan, K3); A2a2 thêm ca "trùng mã đủ số dòng"
  và A5d3 "ngày dạng cũ cùng ngày với mốc" — hai ca này thêm vì đột biến BV-DS-TRUNG-MA, VS-MOI-DANG-CU SỐNG ở lần chạy đầu (65/67).
- Bài cũ đổi thêm trong lượt này: KHÔNG. Ba bài cũ đỏ giữa chừng được sửa ở CODE, không sửa bài (K8):
  thu_ANHMON1 C2c (dòng báo 413 phải nêu GIOI_HAN_ANH — mình đã gộp hai bộ đọc thân thành hàm có tham số → trả lại nguyên `nhanAnh`, thêm
  `nhanAnhNhuCau` riêng cùng khuôn `kho/duongThe.js`); thu_GIAODIEN5 E1b (ký hiệu ✓ trong NhuCau.jsx → icon lucide `Check`);
  thu_HUONGDANPHA1 A3e (chú thích trong utils/nhuCau.js nhắc tên file cách pha → bỏ tên).
- `npm test`: PASS 175 · FAIL 0 · CẢNH BÁO 1 (cảnh báo cũ `packages.js:196` GET có lệnh ghi — không phải file của việc này).
  `npm test -- --day-du`: PASS 179 · FAIL 0 · CẢNH BÁO 1 (cùng cảnh báo). Bundle 1.117.383 → 1.129.46x byte (+12 kB: màn mới + 9 hình vẽ), chế độ production.
- Số dòng: server/routes/products.js 462 → 494 (sát ngưỡng ~500 của LUAT 3 — xem Phát hiện); utils/nhuCau.js 175; NhuCau.jsx 195.

### Chỗ vá → đột biến (`python3 viec/NHU-CAU-1/dot_bien.py` — ĐỐI CHỨNG xanh 114 · 0; TỔNG: 67 đột biến · BẮT 67 · SỐNG 0 · HỎNG 0 · LẠC 0)
| Chỗ vá | Đột biến |
|---|---|
| 068 gieo 6 mã + biểu tượng | BV-068-GIEO, VS-068-SAI-BIEU-TUONG |
| luuDs: tên 1–24, đủ mã, không trùng, biểu tượng ∈ bộ, thứ tự, nhật ký | VS-TEN-NOI-LONG, VS-TEN-SIET, BV-DS-DU-MA, BV-DS-TRUNG-MA, VS-ICON-BAT-KY, VS-THU-TU-GOC, BV-NHAT-KY-DS |
| BIEU_TUONG máy chủ | VS-BIEU-TUONG-MAY-CHU |
| xoa: gỡ mã khỏi món, nhật ký, một giao dịch | BV-XOA-GO-MON, BV-XOA-NHAT-KY, VS-NGOAI-GIAO-DICH |
| luuBang: kiểm HẾT rồi ghi, mã ∈ bảng, món có thật, không trùng, nhật ký | BV-BANG-MA-CO, BV-BANG-MON-CO, BV-BANG-TRUNG-MA, BV-BANG-TRUNG-MON, VS-BANG-GHI-TRUOC-KIEM, BV-BANG-NHAT-KY |
| ảnh: kiểu thật, trần 23 KB, đọc công khai, phiên bản, mã có thật | BV-ANH-KIEU, BV-ANH-TRAN, VS-ANH-DOC-CAN-DANG-NHAP, VS-ANH-PHIEN-BAN-CU, BV-ANH-MA-CO |
| quyền chỉ chủ quán / đọc mọi người đăng nhập | BV-QUYEN-CHU, VS-QUYEN-QUAN-LY, VS-DOC-CAN-QUYEN |
| PUT /thong-tin kiểm mã theo bảng | VS-THONG-TIN-MA-CU |
| /api/kh/menu: lọc mã ẩn, chỉ nhu cầu hiện, đúng 5 khoá, moi | BV-MENU-LOC-AN, BV-MENU-CHI-HIEN, VS-MENU-KHOA-THUA, BV-MENU-MOI |
| nhãn "Mới": mốc N ngày, mặc định 7, 0 = tắt, dạng ngày cũ, không ngày | VS-MOI-LECH-MOC, VS-MOI-MAC-DINH, VS-MOI-KHONG-TAT, VS-MOI-DANG-CU, BV-MOI-NULL |
| PUT /settings so_ngay_mon_moi: chỉ chủ quán, 0–365 | BV-CAI-DAT-CHU, BV-CAI-DAT-KIEM, BV-SO-NGAY-TRAN |
| sao lưu hai bảng | BV-SAO-LUU-ANH |
| màn danh sách | VS-UI-DOI-CHO-SAI, VS-UI-AN-NGUOC, BV-UI-SO-MON, VS-UI-LUU-THIEU-DONG-MOI, BV-UI-CHON-BIEU-TUONG, VS-UI-HOI-XOA, BV-UI-XOA-KHOI-MAN |
| màn bảng tick | VS-UI-GUI-TUNG-MON, VS-UI-GUI-CA-MON-KHONG-DOI, VS-UI-CHAM-SAI, VS-UI-LOI-MAT-THAY-DOI, BV-UI-BO-THAY-DOI, BV-UI-MO-CUOI, VS-UI-TIM-CO-DAU, BV-UI-NHAN-O-TICK |
| thẻ App khách hàng | VS-UI-SO-NGAY-MAC-DINH, BV-UI-GAN-MAN, VS-UI-SO-NGAY-SO |
| form Nhập (giữ mã ẩn, bỏ mã rác, chưa tải thì không gửi) | VS-FORM-GUI-KHI-LOI, VS-FORM-BO-MA-AN, VS-FORM-GIU-MA-RAC, BV-FORM-DS-BANG |
| giao diện không chép mã | VS-CLIENT-CHEP-MA |
| biểu tượng vẽ sẵn | BV-BIEU-TUONG-NULL, VS-BIEU-TUONG-TRUNG, VS-BIEU-TUONG-ANH-SAU |

## Phát hiện
- Cửa `/products/nhu-cau*` nằm trong `products.js` (494 dòng, sát ngưỡng ~500 của LUAT 3) vì Phạm vi phiếu chưa có `server/routes/nhuCau.js`. Khi phiếu
  thêm file đó: dời 7 cửa + `ghiNhuCau` + `nhanAnhNhuCau` sang (thuần cơ học, luật đã ở `utils/nhuCau.js`).
- `GET /api/pos/products` (quầy + khoá dịch vụ) trả mảng mã THÔ (gồm mã ẩn) — đúng ý (quầy thấy tick đã gắn); App KH chỉ đọc `/api/kh/menu` đã lọc.
- Khôi phục sao lưu cũ (trước 068) có thể đưa lại mã đã xoá vào món — an toàn: App lọc mã không có trong bảng, form Nhập bỏ mã rác khi lưu.
- `created_at` của món tạo khi còn `CURRENT_TIMESTAMP` là giờ UTC dạng có dấu cách → nhãn "Mới" của món cũ có thể lệch ≤ 7 giờ ở mốc. Không sửa dữ liệu
  cũ (ngoài phạm vi).
- PUT /thong-tin đọc danh sách mã NGOÀI giao dịch ghi: chủ quán xoá một nhu cầu đúng lúc người khác lưu form Nhập → món có thể giữ một mã vừa xoá. Hậu quả
  nhẹ: App lọc mã không còn, form lần sau tự bỏ. Không đụng tiền.
- Thẻ ⓘ ở quầy giữ danh sách nhu cầu trong trang (một yêu cầu); đổi ở Cài đặt cùng trang thì quên ngay (`quenNhuCau`), máy KHÁC thấy tên mới khi tải lại.
