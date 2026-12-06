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
- ~~`created_at` của món cũ là giờ UTC dạng có dấu cách~~ — SAI, người soát vòng 1 chỉ ra: bước 012 + khôi phục sao lưu đã chuẩn hoá cột này về giờ VN dạng T
  (server/utils/chuanHoaGio.js:31, server/utils/khoiPhuc.js:74), mọi INSERT dùng getNow. Vòng sửa 1 đã bỏ nhánh dạng cũ ở `choApp`.
- QUYET_DINH_CHU_QUAN.md:70 (31.10) còn ghi "Thêm mã → báo App trước"; nay chủ quán tự thêm nhu cầu trên màn (phiếu duyệt 06.12 + thư App KH đồng ý) —
  chat ghi lại vào sổ quyết định ở lần ghi sổ kế tiếp (máy không sửa sổ).
- PUT /thong-tin đọc danh sách mã NGOÀI giao dịch ghi: chủ quán xoá một nhu cầu đúng lúc người khác lưu form Nhập → món có thể giữ một mã vừa xoá. Hậu quả
  nhẹ: App lọc mã không còn, form lần sau tự bỏ. Không đụng tiền.
- Thẻ ⓘ ở quầy giữ danh sách nhu cầu trong trang (một yêu cầu); đổi ở Cài đặt cùng trang thì quên ngay (`quenNhuCau`), máy KHÁC thấy tên mới khi tải lại.
- (Soát vòng 2) `PUT /thong-tin` (form Nhập, `server/routes/products.js`) ghi `nhu_cau` của món KHÔNG có nhật ký và quản lý (manage_settings) ghi được —
  đường song song của bảng tick (chỉ chủ quán, có nhật ký). Kế hoạch L1 chủ ý giữ quyền form cũ; nếu chủ quán muốn "ai đổi gì" cho cả form Nhập → việc sau.
- (Soát vòng 2) Ca L2: món cũ của SX chỉ có dòng `pos_products` khi nhập thông tin → `created_at` = lúc nhập; đặt giá sau đó thì App gắn "Mới" dù món đã
  cũ. Ca hiếm, chưa đo, không đụng tiền.
- (Soát vòng 2) Gộp với XOA-MON-1 (bước 066, nhánh khác): nếu nó thêm cột "đã xoá" cho món, `docCaiDat` và `xoa` ở `server/utils/nhuCau.js` sẽ thấy cả
  món đã xoá — chat soát chỗ này lúc gộp.
- (Soát vòng 2) Khôi phục sao lưu MỚI mà trang "Ảnh nhu cầu" trống: `khoiPhuc.js` bỏ qua trang trống (luật cũ 31.10), ảnh hiện tại còn lại theo `ma`.
  Không do việc này gây ra; ghi để chat biết.
- (Soát vòng 2) Ảnh nhu cầu: máy quầy thu về cạnh ≤ 320 px, ảnh gốc nhỏ hơn GIỮ nguyên (`coDich`, client/src/pages/Kho/anh.js:27, không phóng). App KH
  cần ≥ 192 × 192 (duyệt kế hoạch mục 3) — ảnh gốc nhỏ hơn 192 px sẽ dưới mức đó. Đã sửa câu hợp đồng cho đúng; chặn ảnh nhỏ (nếu muốn) là việc của chủ quán.

## Soát độc lập — vòng 1 (`/ra-soat`, agent độc lập, HEAD 42686f61) — chép nguyên văn
KHÔNG ĐẠT

(Lời thường: máy chủ, hợp đồng, bộ kiểm chạy tốt — `npm test -- --day-du` PASS 179 · FAIL 0, bài mới 114/0, thu_HOPDONG_KH 156/0. Có 1 lỗi thật (bảng tick có thể kẹt cứng một món, kể cả tải lại trang), 2 lỗ bài thử (mình phá code mà bài vẫn xanh), phiếu nói ô tick 40 px nhưng code 32 px, và một câu sai trong trang_thai. Không đụng tiền.)

LỖI TÌM ĐƯỢC:
1. client/src/pages/CaiDat/NhuCau.jsx:85,87 + server/utils/nhuCau.js:51,112 — món đang mang mã nhu cầu KHÔNG còn trong bảng (xảy ra thật theo chính trang_thai.md:91 khôi phục sao lưu cũ, :94 đua PUT /thong-tin): `ncCua` giữ nguyên mã rác → bấm tick gửi cả mã rác → `luuBang` trả 400 MA_KHONG_HOP_LE "tải lại trang rồi tick lại" — nhưng tải lại KHÔNG gỡ được (docCaiDat trả mảng thô có mã rác) → món đó KHÔNG BAO GIỜ lưu được qua bảng tick nữa (chỉ còn đường form Nhập). Đã đo: luuBang với [{id:1, nhu_cau:['bo_khi','ma_rac','dep_da']}] → {"huy":true,"loi":[400,"MA_KHONG_HOP_LE",…]}. ke_hoach.md:219 hứa ca "lưu lưới món đó với mã hợp lệ → 200 (mã lạ bị thay)" — bài KHÔNG có ca này (`ma_rac` chỉ ở A6, thu_NHUCAU1.js:368). trang_thai.md:91 nói "an toàn" là sót đường này. Cách gọn: lọc `nhu_cau` của món theo tập mã có trong bảng ngay ở `docCaiDat` (nhuCau.js:51) — một chỗ, cả màn lẫn máy chủ đúng; thêm ca + đột biến. — K5 + K4
2. client/src/index.css:967 — Phiếu A3 ghi "ô 40 px bấm tick" (ke_hoach.md:165 cũng vậy) nhưng `.nc-o { height: 32px }`; điện thoại (:974) `height: auto` padding 4px. Không ca nào khoá. — K6 (lệch Nghiệm thu)
3. server/utils/nhuCau.js:101 (`DELETE FROM pos_anh_nhu_cau` trong `xoa`) — bài xanh oan: A2e chỉ xoá `dep_da` (không có ảnh); ảnh chỉ thử ở `am_bung`; `pos_anh_nhu_cau` chỉ xuất hiện ở thu_NHUCAU1.js:175 (DROP). Đã đo: bỏ dòng 101 trong bản sao → bài vẫn 114 đạt · 0 hỏng (đột biến SỐNG). ke_hoach.md:184 (A2e) hứa "dòng + ảnh mất". — K3
4. client/src/components/ThongTinMon.jsx:23-48 (NutThongTin — hành vi đổi: đọc tên nhu cầu từ máy chủ, lọc mã) — KHÔNG bài thử nào dựng NutThongTin, KHÔNG đột biến (grep NutThongTin trong cong_cu/ chỉ ra thu_BAO1a:51 đếm, không dựng). Đã đo: đổi `dsNc ? …` thành `null ? …` ở dòng 32 (quầy mất hẳn dòng "Nhu cầu") → bài vẫn 114/0, SỐNG. Đây là đường xem thông tin món duy nhất ở quầy (BanHangMoi.jsx). — K3 + K4
5. viec/NHU-CAU-1/trang_thai.md:92 (Phát hiện) — câu "created_at … CURRENT_TIMESTAMP là giờ UTC dạng có dấu cách → nhãn Mới lệch ≤ 7 giờ" SAI với code: bước 012 đã đổi `pos_products.created_at` UTC → giờ VN dạng T (server/utils/chuanHoaGio.js:31; khôi phục bản sao lưu cũ cũng gọi), và mọi INSERT hiện có ghi getNow (products.js:155,203,262; kho/mon.js:146; database.js:1142). Hệ quả: nhánh `.replace(' ', 'T')` (nhuCau.js:171) + ca A5d/A5d3 + đột biến VS-MOI-DANG-CU canh một dạng dữ liệu không còn tồn tại (vô hại), câu Phát hiện thì sai. — K1

NGHI NGỜ:
- trang_thai.md chưa có mục `/soat-bao-mat` lẫn `cong.js chay` (grep rỗng) — phiếu bắt buộc soát bảo mật (ảnh tải lên).
- Màn chưa có ca bấm "Tải ảnh của bạn" → gọi `nhuCauApi.guiAnh` (NhuCau.jsx:68-79); A2i chỉ kiểm có ô chọn tệp.
- GET /products/nhu-cau (products.js:476, nhuCau.js:48-52) trả cả danh sách món cho mọi người đăng nhập — thẻ ⓘ quầy (ThongTinMon.jsx:19) và form Nhập chỉ cần `nhu_cau` → tải thừa (không lộ gì nhạy cảm).
- Ca mốc "Mới" lệch ±60 s (thu_NHUCAU1.js:337,341) không phân biệt `>=` với `>` (chấp nhận được — thời gian không tất định).
- Hai cách kiểm "chỉ chủ quán" trong một việc: settings.js:148 `role !== 'owner'` vs products.js:469 `checkPermission('chi_chu_quan')` — mỗi bên khớp file láng giềng.
- QUYET_DINH_CHU_QUAN.md:70 (31.10) "Thêm mã → báo App trước" — nay chủ quán tự thêm mã trên màn; phiếu (duyệt 06.12) + thư App KH đã đồng ý, nhưng sổ quyết định chưa ghi lại — nên một dòng Phát hiện cho chat.
- Hằng số client chép không bài canh: TEN_TOI_DA (NhuCau.jsx:17); SO_NGAY_MAC_DINH (AppKhachHang.jsx:14) canh gián tiếp qua A5a/A5f cùng ghim 7.

Theo từng mục được giao:
- K3: bài mới đỏ trên gốc (bang_chung_do.txt 12/78); kiểm VẮNG mặt mẫu nguy hiểm (A1d, A1d2, KHSP1 D1 "NHU_CAU === null/undefined") chứ không marker suông. Đã xét khung chayMan chỉ dựng cấp đầu: A2i2, A3e2, A5f soi props phần tử con (icon, tên kiểu) — không xanh oan; biểu tượng dựng thật ở A4b. Lỗ thật: mục 3, 4.
- K4: đọc/ghi `pos_products.nhu_cau` — 6 chỗ (PUT /thong-tin, luuBang, xoa, layMenuQuay, monKhach, khôi phục sao lưu); chỉ đường khôi phục → bảng tick chưa xử lý (mục 1). `NHU_CAU` cũ: 0 chỗ còn. Đường ra App KH: chỉ /api/kh/menu (đã lọc); manKhach.js:123 và /nhom/xem-truoc không trả nhu_cau. Đường ghi settings: chỉ PUT /settings đụng khoá mới; các màn khác gửi khoá riêng (đã đọc 12 chỗ gọi).
- K5: L7 (PUT /settings khoá khác), L1/L2 (PUT /thong-tin quản lý), mã ẩn (A1c2, L3), đọc nhân viên (A7d), /menu + ảnh không token (L4, A2g2) — không chặn oan; khôi phục bản sao lưu cũ không có trang nhu cầu → bỏ qua, không xoá bảng (khoiPhuc.js:47). Chặn oan duy nhất: mục 1.
- Tiền: không route tiền/giá/đơn nào đổi; giá 0 dòng mới ở /thong-tin là hành vi cũ.
- P1: `--day-du` ✓ "dist đã commit KHỚP với src hiện tại"; commit build a53cd4b6 sau mọi sửa src (không src đổi sau đó).
- Đơn giản (mục 8): products.js 494 dòng — nên tách sang routes/nhuCau.js khi Phạm vi cho (trang_thai đã ghi Phát hiện); nhánh dấu cách nhuCau.js:171 thừa (mục 5); GET /nhu-cau nên có bản nhẹ cho quầy.

NGHIỆM THU: 32/38 mục có bằng chứng · mục thiếu: A3 "ô 40 px" (code 32 px, không ca); A2 "Tải ảnh của bạn" ở màn (chỉ kiểm có ô chọn tệp, không ca bấm tải); A8 `/ra-soat` đạt (lần này KHÔNG ĐẠT); A8 `/soat-bao-mat` (chưa ghi); A8 `cong.js chay` ĐẠT (chưa ghi); A9 thử tay chủ quán. (Mục được tính "có" nhưng một phần chỉ trình duyệt mới kiểm — trang_thai ghi CHƯA KIỂM: thu nhỏ/cắt vuông ảnh, bố cục điện thoại, màu SVG.)

CHƯA SOÁT ĐƯỢC: không chạy lại toàn bộ 67 đột biến và `--cay-goc` (chỉ đọc danh sách + bang_chung_do.txt); không chạy `node tu_chay/cong.js chay` (sợ ghi trạng thái); không thử giao diện thật trên trình duyệt / điện thoại (CSS 40 px, canvas thu nhỏ ảnh); không xem App KH thật dùng nhu_cau_ds thế nào.

BÀI HỌC:
- KHOÁ: mọi đường "dữ liệu cũ mang mã đã xoá" phải có ca đi qua MỌI cửa ghi, không chỉ cửa đọc (ở đây: ca bảng tick với mã rác + đột biến bỏ lọc ở docCaiDat).
- KHOÁ: thành phần đổi hành vi mà khung chayMan không dựng (NutThongTin) phải có ca dựng riêng + đột biến "luôn rỗng".
- NGUYÊN TẮC (K1): Phát hiện về định dạng dữ liệu cũ phải tra bước nâng cấp chuẩn hoá (012 / chuanHoaGio) trước khi viết.
- NGUYÊN TẮC (K4): kế hoạch đã hứa ca nào ("dòng + ảnh mất", "mã lạ bị thay") thì đối chiếu từng ca với bài trước khi báo xong — ca đã hứa mà thiếu là thiếu nghiệm thu.
- NGUYÊN TẮC: số đo giao diện ghi trong phiếu (40 px) phải có ca đọc CSS hoặc ghi rõ CHƯA KIỂM.

## Vòng sửa 1
Sửa đúng các lỗi lần soát nêu (bài thử đỏ trước — c7fd5a94, 047288ae; code 6d3637ba, eaaeb1f9; build 96fc8dac; đột biến 5d35eddc):
1. Mã rác kẹt bảng tick (K5+K4) → `docCaiDat` lọc mảng mã của món theo bảng (server/utils/nhuCau.js, một chỗ: màn chỉ thấy mã còn trong bảng).
   Ca A3i (GET trả mảng sạch) + A3i2 (tick thêm → 200, mã rác bị thay) — đỏ trên code vòng 1: HTTP 400 MA_KHONG_HOP_LE. Đột biến BV-CAI-DAT-LOC-RAC.
2. Ô tick 32 px → 40 px (máy tính `height`, điện thoại `min-height`). Ca A3i3 đọc CSS — đỏ trên code vòng 1. Đột biến VS-O-TICK-32, BV-O-TICK-DIEN-THOAI.
3. Xoá nhu cầu có ảnh: A2e0 tải ảnh cho mã sắp xoá, A2f kiểm ảnh CÒN khi xoá hỏng, A2e4 kiểm ảnh MẤT khi xoá xong. Đột biến BV-XOA-ANH (người soát đo
   SỐNG trước đây) nay BẮT.
4. Thẻ ⓘ quầy: ca A3j (chưa bấm chưa gọi máy chủ), A3j2 (tên từ máy chủ, gồm mã ẩn, bỏ mã rác), A3j3 (bấm lần hai không đọc lại). Bài cần `document`
   giả cho createPortal. Đột biến BV-QUAY-NHU-CAU (người soát đo SỐNG) nay BẮT, + VS-QUAY-MA-THO, VS-QUAY-DOC-LAI.
5. Câu Phát hiện sai về created_at → gạch, ghi đúng; bỏ nhánh `.replace(' ', 'T')` ở `choApp` + ca A5d/A5d3 + đột biến VS-MOI-DANG-CU (canh dạng dữ liệu
   không còn tồn tại).
- Nghi ngờ "Tải ảnh của bạn": thêm ca A2i3 (thu nhỏ → gửi đúng một ảnh đúng mã → dòng đổi ảnh). Đột biến BV-UI-TAI-ANH, VS-UI-TAI-ANH-THO.
- Nghi ngờ GET /nhu-cau trả cả danh sách món cho quầy: GIỮ (một đường đọc cho ba màn, quầy đọc một lần mỗi trang khi bấm ⓘ lần đầu; không lộ gì nhạy cảm) —
  ghi để chat cân nhắc bản nhẹ nếu menu lớn.
- Bằng chứng: `bang_chung_do.txt` khối VÒNG SỬA 1 (gốc đỏ: thu_NHUCAU1 14 đạt · 81 hỏng; SỐ CA thu_NHUCAU1 121). `npm test -- --day-du`: PASS 179 ·
  FAIL 0 · CẢNH BÁO 1 (packages.js:196 cũ). Đột biến: ĐỐI CHỨNG xanh 121 · 0; TỔNG: 75 đột biến · BẮT 75 · SỐNG 0 · HỎNG 0 · LẠC 0.
- Bảng chỗ vá → đột biến bổ sung: xoá ảnh khi xoá nhu cầu → BV-XOA-ANH; docCaiDat lọc mã rác → BV-CAI-DAT-LOC-RAC; ô tick 40 px → VS-O-TICK-32,
  BV-O-TICK-DIEN-THOAI; tải ảnh ở màn → BV-UI-TAI-ANH, VS-UI-TAI-ANH-THO; thẻ ⓘ quầy → BV-QUAY-NHU-CAU, VS-QUAY-MA-THO, VS-QUAY-DOC-LAI.
  Bỏ: VS-MOI-DANG-CU (nhánh dạng cũ đã bỏ).

## Soát độc lập — vòng 2 (`/ra-soat`, agent độc lập, HEAD 008e5beb) — chép nguyên văn
KHÔNG ĐẠT — mọi lỗi đều NHẸ: không đụng tiền, điểm hay ví, không lộ thông tin, không ra ngoài Phạm vi.

(Lời thường: 5 lỗi của vòng 1 đã sửa đúng và đủ, code chạy đúng. Bộ kiểm đầy đủ xanh: PASS 179 · FAIL 0, dist khớp src. 75/75 đột biến BẮT (mình chạy lại toàn bộ). Nhưng mình tự phá thêm 14 chỗ chưa có đột biến thì **cả 14 chỗ bài thử vẫn xanh**. Đáng kể nhất là nhật ký ảnh và nhật ký "thêm nhu cầu" mà phiếu A7 bắt buộc, cùng câu "menu không chết vì nhu cầu". Ngoài ra kế hoạch hứa ca L6 nhưng không có ca, cũng không ghi CHƯA KIỂM; ngân sách vượt mà chưa nói lý do.)

**(a) Kiểm 5 lỗi cũ — cả 5 đã sửa đúng**
1. Mã rác kẹt bảng tick: đã sửa. `server/utils/nhuCau.js:51-56` lọc mã của món theo bảng ngay ở `docCaiDat` (một chỗ cho cả 3 màn). Ca A3i/A3i2 đỏ trên code vòng 1, BV-CAI-DAT-LOC-RAC BẮT. Rà K4: màn chỉ gửi mảng đã lọc. Mã bị xoá ở máy khác thì 400 → tải lại là sạch, không còn kẹt.
2. Ô tick 40 px: đã sửa. `client/src/index.css:967` (height 40px) và `:974` (min-height 40px). Ca A3i3, đột biến VS-O-TICK-32 và BV-O-TICK-DIEN-THOAI BẮT.
3. Xoá nhu cầu có ảnh: đã sửa. `cong_cu/thu_NHUCAU1.js` có A2e0 (tải ảnh), A2f (ảnh còn khi xoá hỏng), A2e4 (ảnh mất). BV-XOA-ANH BẮT.
4. Thẻ ⓘ ở quầy: đã sửa. A3j/A3j2/A3j3 dựng NutThongTin thật. BV-QUAY-NHU-CAU, VS-QUAY-MA-THO, VS-QUAY-DOC-LAI BẮT.
5. Câu sai về created_at: đã sửa. Mình đọc lại `server/utils/chuanHoaGio.js:31` và `server/utils/khoiPhuc.js:74`; mọi INSERT đều ghi getNow (`products.js:155,203,262`, `kho/mon.js:146`, `database.js:1142`). Nhánh dấu cách ở `nhuCau.js:176` đã bỏ.

**LỖI TÌM ĐƯỢC**
1. NHẸ — K3, lệch nghiệm thu A7. `server/utils/nhuCau.js:146` (nhật ký khi tải ảnh), `:154` (nhật ký khi bỏ ảnh), `:80` (nhật ký khi thêm nhu cầu) chưa có ca nào. Mình xoá từng dòng (đột biến tự chế M13, M12) → bài vẫn 121/0, SỐNG. grep `'them'` và `truong === 'anh'` trong thu_NHUCAU1.js: 0 chỗ. Bảng "Chỗ vá → đột biến" ở trang_thai.md chỉ canh nhật ký đổi tên/thứ tự (BV-NHAT-KY-DS), xoá và bảng tick. Phiếu A7 đòi "ghi có nhật ký ai đổi gì" cho mọi lần ghi.
2. NHẸ — K3, nhánh hỏng. `server/utils/nhuCau.js:169`: khối try/catch "menu KHÔNG chết vì nhu cầu (CLAUDE.md §5.3)" không có ca. Mình bỏ try (M4) → SỐNG. Đây là nhánh lỗi chạm vào `/api/kh/menu`, cửa App KH chạy thật hằng ngày.
3. NHẸ — K3 + K4. `client/src/pages/CaiDat/NhuCau.jsx:66` (dọn `doi` sau khi xoá) không có ca. Mình bỏ dòng này (M1) → SỐNG. Hậu quả nếu dòng này hỏng: đang tick dở mà xoá một nhu cầu thì bấm Lưu gửi mã vừa xoá → 400, mất hết tick dở. Cùng khuôn, cũng SỐNG:
   - `NhuCau.jsx:65` sửa lại `mon` sau khi xoá (M7);
   - `NhuCau.jsx:58` và `:51` gọi `quenNhuCau()` sau khi lưu danh sách / đổi ảnh (M2, M8) — Phát hiện ở trang_thai.md khẳng định hành vi này mà không có ca nào khoá;
   - `NhuCau.jsx:154` khoá nút Lưu khi còn dòng chưa có tên (M14);
   - `NhuCau.jsx:172` cột của nhu cầu ẩn hiện mờ (M9).
4. NHẸ — K3, kiểm đầu vào máy chủ. Mấy phép này không có ca chặn, đột biến SỐNG:
   - `server/utils/nhuCau.js:71`, phép kiểm `hien ∈ {0,1,true,false}` (M11): bỏ đi thì `hien: 5` sẽ lưu vào CSDL. Máy chủ coi là ẩn (`WHERE hien = 1`), màn lại coi là đang hiện → hai nơi lệch nhau.
   - `nhuCau.js:79`: dòng thêm mới nhận đúng `hien` gửi lên (M6 ép luôn bằng 1 → SỐNG).
   - `nhuCau.js:53`: lọc topping không giá bán riêng ra khỏi bảng tick (M3 → SỐNG).
   - `nhuCau.js:127`: bỏ qua món không đổi (M5 → SỐNG — sinh thừa dòng nhật ký, A3a2 không bắt vì cả 3 món đều đổi).
5. NHẸ — K4 (ca kế hoạch đã hứa nhưng thiếu — đúng bài học vòng 1). `viec/NHU-CAU-1/ke_hoach.md:113` L6 "khôi phục bản sao lưu CŨ → bảng nhu cầu còn nguyên — ca … hoặc ghi CHƯA KIỂM". grep `L6` trong thu_NHUCAU1.js: 0 chỗ. trang_thai.md cũng không ghi CHƯA KIỂM (trang_thai không có mục CHƯA KIỂM nào; câu "trang_thai ghi CHƯA KIỂM" ở :129 là lời người soát vòng 1, sai — các dòng CHƯA KIỂM thật nằm ở `ke_hoach.md:140-143`).
6. NHẸ — K6, lệch phiếu. Phiếu mục Ngân sách: "vượt 30% thì nói lý do".
   - Code thực tế: `git diff --shortstat e8ce3df3^ HEAD -- server client/src` = +605/−43 so với 450 (+25 đến 34%).
   - Bài thử: `cong_cu kiem_tra…` +597 so với 350 (+70%, so kế hoạch 400 là +47%).
   - trang_thai.md không có dòng ngân sách nào (grep "ngân sách" / "vượt": 0 chỗ liên quan).
7. NHẸ — K1. `HOP_DONG_API_KH.md` Ghi chú v36 ghi "máy quầy thu về 320 × 320". Nhưng `client/src/pages/Kho/anh.js:27` (`coDich`) không phóng ảnh nhỏ: ảnh gốc 150 px vẫn lưu 150 px, dưới mức "≥ 192×192" App cần (duyệt kế hoạch mục 3). Sửa câu thành "≤ 320 × 320, ảnh nhỏ hơn giữ nguyên", hoặc báo chủ quán.
8. NHẸ — K1, chú thích. `server/utils/nhuCau.js:48` ghi "cùng tập menuKhach", nhưng `docCaiDat` gồm cả món giá 0, món chưa có công thức, món thuộc nhóm tắt App, món tắt bán. menuKhach lọc `sellable` + `nhom_hien_app` (`products.js:55,61`, `kh/index.js:72`). Hành vi đúng ý (bảng tick cần thấy hết), chỉ câu chú thích sai.

**NGHI NGỜ**
- `PUT /thong-tin` (`products.js:242-270`, form Nhập) ghi `nhu_cau` không có nhật ký, và quản lý (manage_settings) ghi được. Đây là đường song song của bảng tick vốn chỉ chủ quán ghi và có nhật ký. Kế hoạch L1 chủ ý giữ, nhưng A7 "ai đổi gì" chỉ đúng cho đường mới — nên ghi Phát hiện.
- `products.js:262`: ca L2 tạo dòng `pos_products` với `created_at` = lúc nhập thông tin. Món cũ của SX chỉ có dòng POS khi nhập thông tin; sau đó đặt giá thì App gắn "Mới" dù món đã cũ. Ca hiếm, chưa đo.
- Khôi phục bản sao lưu MỚI mà trang "Ảnh nhu cầu" trống: `khoiPhuc.js` bỏ qua trang trống, không xoá bảng → ảnh hiện tại còn lại, gắn theo `ma` → có thể hiện lại ảnh cho mã đã khôi phục. Đây là luật cũ (chủ quán 31.10), không do việc này gây ra.
- Gộp nhánh: phiếu nói XOA-MON-1 (bước 066) đang ở nhánh khác. Nếu nó thêm cột "đã xoá", `docCaiDat` (`nhuCau.js:52`) và `xoa` (`:98`) sẽ thấy cả món đã xoá — chat cần soát lúc gộp.
- `BieuTuongNhuCau.jsx:23` vẽ bằng `stroke="currentColor"` — phiếu A4 nói "màu theo mẫu". ke_hoach.md:142 đã ghi CHƯA KIỂM.

**Trả lời theo 8 mục**
1. K3: đỏ trên gốc — chạy lại `--cay-goc 84eefd75` → cả 5 bài thoát 1, thu_NHUCAU1 14 đạt · 81 hỏng (khớp bang_chung_do.txt). Bài kiểm sự vắng mặt mẫu nguy hiểm (A1d, A1d2, KHSP1 D1). Khung chayMan: A2i2, A2i3, A3e2, A3j2, A5f soi props của phần tử con (`type.name`) — không thấy ca nào xanh oan; BieuTuongNhuCau dựng thật ở A4b. Chạy thu_NHUCAU1 4 lần: 121/0 cả 4. Lỗ còn lại: mục 1–4. Đột biến tự chế: 14 cái, SỐNG 14 (M1–M14).
2. K4: đọc/ghi `pos_products.nhu_cau` 6 chỗ (PUT /thong-tin, luuBang, xoa, layMenuQuay/docThongTin, monKhach, khôi phục sao lưu) — đã xử lý đủ. Cửa ghi `pos_settings` mang khoá mới: chỉ PUT /settings (settings.js:146). Gọi PUT /settings ở client: 17 chỗ, đều gửi khoá riêng. Chỗ còn hở: mục 3 và đường form Nhập không nhật ký (NGHI NGỜ).
3. K5: L1/L2 (A1c, L2), L3 (A1c2, L3), L4 (A6a, A2g2), L5 (A7d), L7, L8, mã rác (A3i2), ảnh đúng 23 KB (A2g5) — không chặn oan. L6 không có ca (mục 5).
4. K1: lỗi mục 7, 8. Các Phát hiện khác đối chiếu code là đúng (products.js:249; ThongTinMon.jsx:21).
5. Đường tiền: không trường tiền nào bị sửa; GET /menu vẫn lấy giá từ layMenuQuay. Bộ kiểm nhóm E xanh.
6. P1: `--day-du` ✓ dist khớp src; build cuối 96fc8dac.
7. Nghiệm thu: xem dưới.
8. Đơn giản: products.js 494 dòng — tách khi Phạm vi cho (đã ghi Phát hiện); GET /nhu-cau trả cả danh sách món cho ⓘ quầy — `?chi_ds=1` gọn hơn, không gấp. Ngoài ra không thấy phức tạp quá mức.

NGHIỆM THU: 37/42 mục có bằng chứng · thiếu: A7 nhật ký cho ảnh và thêm (code có, bài không canh — mục 1); 4 mục chưa tới bước: A8 `/ra-soat` đạt, A8 `/soat-bao-mat`, A8 `cong.js chay`, A9 chủ quán thử tay. Có bằng chứng: A1 5/5 · A2 9/9 · A3 10/10 (bố cục điện thoại chỉ CSS — kế hoạch ghi CHƯA KIỂM) · A4 1/1 (màu CHƯA KIỂM) · A5 2/2 · A6 5/5 · A7 quyền · A8 bài đỏ gốc, chayMan, đột biến 75/75, npm test + build + `--day-du`.

CHƯA SOÁT ĐƯỢC: không chạy `node tu_chay/cong.js chay`; không mở trình duyệt / điện thoại (CSS thẻ điện thoại, canvas thu nhỏ ảnh, màu SVG); không xem App KH thật; không kéo được main / nhánh XOA-MON-1 nên không soát xung đột số bước 065–067 / cột xoá món. Đã chạy: `npm test -- --day-du` PASS 179 · FAIL 0 · CẢNH BÁO 1 (packages.js:196 cũ); đột biến chính thức 75/75 BẮT; `--cay-goc 84eefd75`; 5 bài đổi xanh (ANHMON1 80, KH1 157, KHAPI2 101, KHSP1 43, NHUCAU1 121) + HOPDONG_KH 156, SAOLUU2 40.

BÀI HỌC:
- KHOÁ: phiếu ghi "nhật ký mọi lần ghi" thì mỗi lời gọi `nk(`/`moNhatKy(` phải có một ca + một đột biến xoá dòng đó (có thể thêm phép tĩnh đếm lời gọi nhật ký so với số đột biến BV-*-NHAT-KY).
- KHOÁ: nhánh "degraded" viện dẫn CLAUDE.md §5.3 phải có ca làm hỏng nguồn phụ (DROP bảng) mà route chính vẫn 200.
- NGUYÊN TẮC (K4, lặp lại vòng 1): trước khi báo xong, đối chiếu TỪNG dòng L1…Ln và từng "Ca:" của ke_hoach.md với bài thử; ca nào thiếu ghi CHƯA KIỂM, không để im (L6).
- NGUYÊN TẮC (K3): sau vòng sửa, người làm tự chạy 3–5 đột biến TỰ CHẾ ngoài danh sách (mỗi setState / mỗi phép kiểm đầu vào) — ở đây 14/14 ngoài danh sách SỐNG.
- NGUYÊN TẮC (K1): con số kích thước trong hợp đồng phải đọc từ hàm thu nhỏ thật (`coDich` không phóng ảnh nhỏ), không chép từ kế hoạch.

Đột biến tự chế của người soát ở thư mục nháp ngoài kho, không sửa file nào trong kho.

## Vòng sửa 2
Mọi lỗi vòng 2 là bài thử chưa canh code ĐÃ ĐÚNG (không lỗi hành vi) → thêm ca + đột biến; code chỉ sửa câu chữ (mục 7, 8). Bài thử 7a2430b2, đột biến 91accadb.
1. Nhật ký (A7): A7f dòng "them" mang mã mới + người; A7g tải ảnh → "anh" mang phiên bản; A7h bỏ ảnh → "anh" cũ "có ảnh"; A7h2 bỏ ảnh khi không có
   ảnh → không thêm dòng. Đột biến BV-NHAT-KY-THEM, BV-NHAT-KY-ANH, BV-NHAT-KY-BO-ANH, VS-NHAT-KY-BO-ANH-LUON.
2. Menu sống khi bảng nhu cầu hỏng: A6g đổi tên bảng `pos_nhu_cau` tạm → `/api/kh/menu` vẫn 200, món còn, `nhu_cau_ds` [] (CLAUDE.md §5.3). Đột biến BV-MENU-SONG.
3. Màn Cài đặt: A2j5 tick dở 2 món rồi xoá "Ngủ ngon" → Lưu gửi đúng [1: dep_da], [3: rỗng] (dọn tick dở + sửa món); A2h10 / A2i4 / A2j4 bỏ bản nhớ
   (`quenNhuCau`) sau lưu / tải ảnh / xoá; A2h8–A2h9 nút Lưu khoá khi còn dòng chưa tên; A3e5 cột nhu cầu ẩn có lớp `nc-an`. Khung `chayMan` thêm module
   giả `/components/ThongTinMon`. Đột biến BV-UI-DON-DOI, BV-UI-SUA-MON-SAU-XOA, BV-UI-QUEN-LUU, BV-UI-QUEN-ANH, BV-UI-QUEN-XOA, BV-UI-KHOA-LUU-TEN-TRONG, BV-UI-COT-AN.
4. Máy chủ: A2a2 `hien: 5` → 400 (VS-HIEN-BAT-KY); A2a4 dòng mới gửi `hien: 0` lưu đúng ẩn (VS-MOI-HIEN-1); A3e3 topping không giá riêng bị loại, có giá
   riêng giữ (BV-LOC-TOPPING, VS-LOC-TOPPING-HET); A3a4 món không đổi bị bỏ qua: `so_mon` 1, một dòng nhật ký (VS-BANG-GHI-KHONG-DOI).
5. L6 → CHƯA KIỂM (ghi dưới).
6. Ngân sách → dòng dưới.
7. `HOP_DONG_API_KH.md` ghi chú v36: "máy quầy thu về 320 × 320" → "cạnh ≤ 320 px, ảnh nhỏ hơn giữ nguyên" + Phát hiện mức 192 px của App.
8. Chú thích `docCaiDat` (server/utils/nhuCau.js): bỏ "cùng tập menuKhach" — bảng tick thấy MỌI món (kể cả giá 0, tắt bán, nhóm tắt App), chỉ loại topping
   không giá bán riêng.

Bằng chứng vòng sửa 2: `npm test -- --day-du` PASS 179 · FAIL 0 · CẢNH BÁO 1 (packages.js:196 cũ), dist khớp src (không đổi client/src ở vòng này).
Đột biến: ĐỐI CHỨNG xanh 137 · 0; TỔNG: 92 đột biến · BẮT 92 · SỐNG 0 · HỎNG 0 · LẠC 0. Gốc 84eefd75: thu_NHUCAU1 13 đạt · 88 hỏng; SỐ CA thu_NHUCAU1 137.
Bảng chỗ vá → đột biến bổ sung: nhật ký thêm → BV-NHAT-KY-THEM; nhật ký ảnh → BV-NHAT-KY-ANH, BV-NHAT-KY-BO-ANH, VS-NHAT-KY-BO-ANH-LUON; menu sống →
BV-MENU-SONG; kiểm hien → VS-HIEN-BAT-KY, VS-MOI-HIEN-1; lọc topping → BV-LOC-TOPPING, VS-LOC-TOPPING-HET; bỏ món không đổi → VS-BANG-GHI-KHONG-DOI;
màn xoá → BV-UI-DON-DOI, BV-UI-SUA-MON-SAU-XOA, BV-UI-QUEN-XOA; quên bản nhớ → BV-UI-QUEN-LUU, BV-UI-QUEN-ANH; khoá Lưu → BV-UI-KHOA-LUU-TEN-TRONG; cột ẩn → BV-UI-COT-AN.

CHƯA KIỂM — L6 (khôi phục sao lưu CŨ không có trang nhu cầu): không dựng ca. Đọc code: `server/utils/khoiPhuc.js` chỉ duyệt các trang CÓ trong file — bản cũ
không có trang "nhu cầu" thì vòng lặp không chạm `pos_nhu_cau`; trang có mà trống thì `:48` bỏ qua (`TRANG_TRONG`, không xoá bảng). Món khôi phục mang mã đã
xoá → an toàn nhờ A3i / A6b (lọc mã rác). Chủ quán thử tay nếu cần.

NGÂN SÁCH (phiếu: ~450 code + ~350 thử, vượt 30% nói lý do): code `git diff --shortstat e8ce3df3^ HEAD -- server client/src` = +605 / −43 (+34%);
bài thử `-- cong_cu kiem_tra_truoc_khi_giao.js` = +638 / −7 (+82% so 350). Lý do: (a) code — 7 cửa riêng (danh sách, bảng tick, xoá, ảnh tải / bỏ / đọc công khai)
+ màn Cài đặt có cả danh sách lẫn bảng tick và bố cục điện thoại; 9 hình SVG vẽ tay (~40 dòng); (b) bài thử — khung dựng màn React thật (`chayMan`) cho 4 màn,
và hai vòng soát đòi thêm ca nhật ký / nhánh hỏng / giao diện (≈ +170 dòng sau vòng 1–2). Không có phần nào trùng lặp để cắt mà không mất ca nghiệm thu.


## Soát độc lập — vòng 3 (`/ra-soat`, agent độc lập, HEAD 6d4f6ddc) — chép nguyên văn
Mình đã soát vòng 3. Cả 8 lỗi của vòng 2 đã được sửa đúng và đủ. Phía máy chủ, hợp đồng và đường tiền không có lỗi. Bộ kiểm đầy đủ xanh, và 92/92 đột biến đều bị bắt (mình chạy lại toàn bộ). Nhưng mình tìm ra một lỗi hành vi thật ở màn Cài đặt: chủ quán tick thêm ô trong lúc máy đang lưu thì tick đó mất im lặng. Thêm vào đó là 6 lỗ bài thử, mình tự phá thử code ở các chỗ này mà bài vẫn xanh. Mọi lỗi đều NHẸ: không đụng tiền, điểm hay ví, không lộ thông tin, không ra ngoài Phạm vi. Theo LUAT §6.5, phiên chính tự làm luôn vòng sửa 4, không cần hỏi chủ quán.

```
KHÔNG ĐẠT — mọi lỗi đều NHẸ (không tiền / điểm / ví, không lộ thông tin, không ngoài Phạm vi, không file Cấm) → LUAT §6.5: vòng sửa 4 do máy tự làm.
```

**(a) Kiểm 8 lỗi vòng 2: cả 8 đã sửa đúng và đủ**
1. **Nhật ký thêm và ảnh:** đã có ca A7f (thu_NHUCAU1.js:234), A7g (:302), A7h, A7h2 (:316-321). Bốn đột biến BV-NHAT-KY-THEM, BV-NHAT-KY-ANH, BV-NHAT-KY-BO-ANH, VS-NHAT-KY-BO-ANH-LUON đều BẮT.
2. **Menu không chết khi bảng nhu cầu hỏng:** có ca A6g (:420-424). Ca này đổi tên bảng `pos_nhu_cau`, `/api/kh/menu` vẫn 200. Code ở server/utils/nhuCau.js:169. BV-MENU-SONG BẮT.
3. **Màn Cài đặt:**
   - A2j5 khoá việc dọn tick dở và sửa `mon` sau khi xoá (NhuCau.jsx:65-66).
   - A2h8, A2h9 khoá nút Lưu khi còn dòng chưa có tên (:154).
   - A3e5 khoá cột của nhu cầu ẩn (:172).
   - A2h10, A2i4, A2j4 kiểm có gọi `quenNhuCau`.
   - Bảy đột biến tương ứng đều BẮT.
4. **Kiểm đầu vào máy chủ:** A2a2 với `hien: 5`, A2a4, A3e3 (topping), A3a4 (món không đổi) đã có. VS-HIEN-BAT-KY, VS-MOI-HIEN-1, BV-LOC-TOPPING, VS-LOC-TOPPING-HET, VS-BANG-GHI-KHONG-DOI đều BẮT.
5. **L6 → CHƯA KIỂM:** đã ghi (trang_thai.md:255-257). Mình đọc lại server/utils/khoiPhuc.js:48: trang trống thì bỏ qua (`TRANG_TRONG`), không xoá bảng. Đúng như trang_thai.md viết.
6. **Ngân sách:** đã ghi, có lý do (trang_thai.md:259-262). Mình chạy lại `git diff --shortstat`: code +605/−43, bài thử +638/−7, khớp số đã ghi.
7. **Câu hợp đồng về cỡ ảnh:** đã sửa thành "cạnh ≤ 320 px, ảnh nhỏ hơn giữ nguyên". Khớp `coDich` ở client/src/pages/Kho/anh.js:27.
8. **Chú thích `docCaiDat`:** đã sửa (nhuCau.js:48), khớp câu truy vấn ở :52-53.

**Đã chạy lại trong lượt này**
- `npm test -- --day-du`: PASS 179 · FAIL 0 · CẢNH BÁO 1 (cảnh báo cũ `packages.js:196`). Dòng "dist đã commit KHỚP với src hiện tại" có ✓.
- `dot_bien.py` chạy hết: ĐỐI CHỨNG xanh 137 · 0; 92 đột biến, BẮT 92, SỐNG 0, HỎNG 0, LẠC 0.
- `--cay-goc 84eefd75`:

| Bài | Thoát | Kết quả |
|---|---|---|
| thu_NHUCAU1 | 1 | 13 đạt · 88 hỏng |
| thu_ANHMON1 | 1 | 79 đạt · 1 hỏng |
| thu_KH1 | 1 | 156 đạt · 1 hỏng |
| thu_KHAPI2 | 1 | 100 đạt · 1 hỏng |
| thu_KHSP1 | 1 | 41 đạt · 2 hỏng |

Cả năm bài khớp `bang_chung_do.txt`.

---

**LỖI TÌM ĐƯỢC**

1. **client/src/pages/CaiDat/NhuCau.jsx:88-92 (`luuBang`) + :183-184 (ô tick) — NHẸ — K4 + K7**
   - **Lỗi:** tick bấm trong lúc "Lưu" đang chờ máy chủ bị mất im lặng. Ô tick không có `disabled={dang}`. Sau khi máy chủ trả lời, `luuBang` gọi `setDoi({})` (:91) và `setMon(mon.map(...doi...))` (:90) bằng `doi` và `mon` của lúc bấm, nên tick mới bị xoá. Tick đó không được gửi, chấm vàng biến mất, mà màn vẫn báo "Đã lưu".
   - **Đã đo** bằng kịch bản nháp dùng chính khung `chayMan` của bài (/tmp/claude-0/s/830115395395/scratchpad/thu_cu.js). Bấm Lưu, trong lúc chờ tick món 2 / ngu_ngon, rồi cho máy chủ trả lời. Kết quả:
     - chấm vàng món 2 = 0;
     - `aria-pressed` = false;
     - `luuBang` chỉ gửi 1 lần: `[{"id":1,"nhu_cau":["dep_da"]}]`.
   - **Cùng khuôn (K4):**
     - `luuDs` :55-58 — ô tên (:109) không khoá. Gõ "Đẹp da mới" trong lúc chờ, sau khi lưu ô quay về "Đẹp da" (đã đo).
     - `xacNhanXoa` :64 — `setDs(bo(ds))` dùng `ds` cũ.
     - `doiAnh` :51 — gọi sau `await` ở `taiAnh` và `boAnh`.
   - **Cách gọn:** khoá ô tick, ô tên, nút Ẩn/Hiện và ↑↓ bằng `disabled={dang}`, hoặc dùng `setX((cu) => …)`. Thêm ca "lưu treo → ô khoá / tick còn" và một đột biến bỏ phần khoá.

2. **client/src/components/ThongTinMon.jsx:22 (`quenNhuCau` thật) + :20 (`hua = null` khi lỗi) — NHẸ — K3**
   - Khung `chayMan` thay ThongTinMon bằng module giả (thu_NHUCAU1.js:78). A2h10, A2i4, A2j4 chỉ đếm số lần gọi module giả, không kiểm tác dụng thật.
   - Đột biến tự chế, cả hai SỐNG (bài xanh trọn):
     - S1: `quenNhuCau = () => {}`.
     - S5: bỏ `hua = null` trong `.catch`.
   - trang_thai.md:98 khẳng định "đổi ở Cài đặt cùng trang thì quên ngay (`quenNhuCau`)". Code đúng, nhưng không ca nào khoá hành vi này.
   - **Ca gọn:** dựng `NutThongTin`, bấm ⓘ (1 lần đọc), gọi `quenNhuCau()`, bấm lại → phải có 2 lần đọc.

3. **NhuCau.jsx:121 — nút "Ẩn thay vì xoá" — NHẸ — K3**
   - A2j chỉ kiểm nút có mặt.
   - Đột biến S12 (bấm chỉ đóng hộp hỏi, không ẩn) SỐNG.
   - Phiếu A2 hứa gợi ý "Ẩn" để giữ tick, nên nút phải thật sự ẩn.

4. **NhuCau.jsx:81, :145 — "Bỏ ảnh riêng" — NHẸ — K3**
   - Không ca nào bấm nút này.
   - Đột biến S11 (không gọi `nhuCauApi.xoaAnh`, chỉ đổi trên màn) SỐNG.
   - Hậu quả nếu hỏng: màn hiện biểu tượng, nhưng App vẫn hiện ảnh cũ.

5. **NhuCau.jsx:114 — Xoá dòng MỚI chưa lưu (chỉ bỏ ở màn) — NHẸ — K3**
   - Đột biến S13 (mở hộp hỏi rồi gọi DELETE với mã `null`) SỐNG.

6. **server/utils/nhuCau.js:25 (`chuanTen` trả chuỗi đã trim) — NHẸ — K3**
   - Đột biến S3 (trả chuỗi thô `t`) SỐNG.
   - Hậu quả: gọi API thẳng thì tên có dấu cách đầu/cuối được lưu. Tên hơn 24 ký tự cũng lọt qua trần nếu phần thừa là dấu cách, rồi ra `/api/kh/menu`.
   - Màn quầy tự trim nên ít gặp.
   - **Ca:** gửi `"  Ngủ ngon  "` → CSDL lưu `"Ngủ ngon"`.

7. **cong_cu/thu_NHUCAU1.js:344 và :531 (hai ca cùng mã A3e2), :349 và :536 (hai ca cùng mã A3e3) — NHẸ — K3 (neo đột biến phải ngắn và riêng)**
   - Mẫu `✗ A3e3 ` của BV-LOC-TOPPING và VS-LOC-TOPPING-HET khớp được cả ca "không có cột thể chất".
   - Hiện tại đột biến bắt đúng ca (mình đã xem dòng ✗), nhưng neo không riêng.
   - **Cách sửa:** đổi tên hai ca đứng sau thành A3e6 / A3e7, và đổi mẫu tương ứng.

Đột biến tự chế khác cũng SỐNG, nhưng chỉ là tiện ích giao diện, không đáng thành lỗi:
- S2: nút "Lưu danh sách" mở cả khi không có gì đổi.
- S4: nút Lưu số ngày mở cả khi ô sai.
- S6: `updated_at` của bảng tick không được ghi.
- S8: số ngày nhận chuỗi `0007`.
- S10: bỏ cờ `song` ở form Nhập.

Hai đột biến tự chế BẮT: S7 (413 → 400), S9 (bỏ nút Ẩn trong hộp hỏi), S14 (`so_mon` = 0). Mọi đột biến tự chế chạy bằng hàm `chay()` của `dot_bien.py` (bản chép ra thư mục tạm, có đối chứng). Script ở /tmp/claude-0/s/830115395395/scratchpad/dot_bien_soat3.py và /tmp/claude-0/s/830115395395/scratchpad/dot_bien_soat3b.py. Không sửa file nào trong kho.

---

**NGHI NGỜ**
- **Hộp hỏi xoá có thể nói thiếu số món.** NhuCau.jsx:50 đếm "N món đang gắn" trên danh sách của `docCaiDat`, mà danh sách này loại topping không có giá bán riêng (nhuCau.js:53). Còn `xoa` gỡ mã khỏi MỌI món (:98), kể cả topping gắn qua form Nhập. Chưa đo xem topping có thật sự gắn được nhu cầu ở quầy không.
- **068 không gieo lại mã đã xoá — trừ khi chạy lại bước.** server/nang_cap/068_nhu_cau.js:4 ghi "chạy lại không đổi gì". Đúng khi bảng còn nguyên. Nếu chủ quán đã xoá một mã gieo sẵn mà bước 068 bị chạy lại (mất dấu `pos_nang_cap`), mã đó quay lại. Thực tế sổ nâng cấp không khôi phục từ file (khoiPhuc.js:41), nên khó xảy ra.
- **Thẻ ⓘ ở quầy tải thừa.** `GET /nhu-cau` trả cả danh sách món cho ⓘ quầy (đã ghi ở vòng 1 và 2, chủ ý giữ).
- **Phát hiện cũ, chỉ ghi lại để chat soát lúc gộp:** đua giữa `PUT /thong-tin` và xoá nhu cầu; form Nhập không có nhật ký; gộp với XOA-MON-1.

---

**Trả lời theo 8 mục**

1. **K3:**
   - Bài đỏ trên gốc: `--cay-goc 84eefd75` cho thu_NHUCAU1 thoát 1, 13 đạt · 88 hỏng.
   - Bài kiểm VẮNG mặt mẫu nguy hiểm (A1d, A1d2, KHSP1 D1), không dựa vào marker suông.
   - Đột biến chính thức 92/92 BẮT, có đối chứng.
   - Lỗ còn lại: mục 2–7 ở trên.
2. **K4:**
   - Ghi `pos_products.nhu_cau`: 4 đường (`PUT /thong-tin` products.js:249, `luuBang` nhuCau.js:128, `xoa` :102, khôi phục sao lưu). `grep nhu_cau server/` không thấy chỗ ghi nào khác; `kho/` không có.
   - `monKhach` / `menuKhach`: chỉ có 1 chỗ gọi (kh/index.js:180), đã truyền `nc`.
   - `chuanThongTin`: chỉ có 1 chỗ gọi (products.js:249), đã truyền mã.
   - Khuôn "dùng state cũ sau await" ở NhuCau.jsx: 4 chỗ (:51, :58, :64-66, :90-91). Chưa chỗ nào được xử lý (mục 1).
3. **K5:**
   - Các luồng đều có ca và đều xanh: L1 và L2 (A1c, L2), L3 (A3g/L3), L4 (A6a, A2g2), L5 (A7d), L7, L8, mã ẩn (A1c2), mã rác (A3i2), ảnh đúng 23 KB (A2g5), PUT /settings cho số ngày 0 và 365 (A5e3).
   - L6: đọc code, khoiPhuc.js:48 bỏ qua trang trống, không xoá bảng.
   - Không thấy luồng hợp lệ nào bị chặn oan.
4. **K1:**
   - trang_thai.md:98 khẳng định hành vi `quenNhuCau` mà không ca nào khoá (mục 2).
   - ke_hoach.md còn ghi "8 mã biểu tượng" và khoá `ma`. Đây là hồ sơ cũ, bản duyệt (trang_thai.md:30-33) đã đổi thành 9 mã và `id`; code theo bản duyệt.
   - Các câu khác mình đối chiếu đều đúng code: hợp đồng v36 khớp CACHE_ANH (anhMon.js:12), 23 KB (anhMon.js:9), `coDich` (anh.js:27); khoiPhuc.js:48; số ngân sách.
5. **Đường tiền:** không route tiền, giá hay đơn nào đổi. `/menu` vẫn lấy giá từ `layMenuQuay`. Nhóm E của bộ kiểm xanh.
6. **P1:** `--day-du` có ✓ "dist đã commit KHỚP với src hiện tại".
7. **Nghiệm thu:** xem dòng dưới.
8. **Đơn giản:**
   - products.js 494 dòng, sát ngưỡng ~500 — đã ghi Phát hiện; tách khi phiếu cho thêm `server/routes/nhuCau.js`.
   - Sửa mục 1 cách gọn nhất là một cờ `disabled={dang}` cho các ô sửa, không cần thêm logic gộp trạng thái.
   - Ngoài ra không thấy chỗ nào rườm rà. Gom `guiAnh` (products.js:428) dùng lại cho cả ảnh món là đơn giản hơn trước.

---

```
NGHIỆM THU:    38/42 mục có bằng chứng · mục thiếu: không có
               · 4 mục chưa tới bước: A8 /ra-soat ĐẠT, A8 /soat-bao-mat, A8 cong.js chay ĐẠT, A9 chủ quán thử tay
```
- A1 5/5: A1a, A1b/A1b2/A1b3, A1c/A1c3, A1d/A1d2/KHSP1 D1, A2g4 / A2i3 (thu nhỏ bằng canvas: CHƯA KIỂM, ghi ở kế hoạch).
- A2 9/9: A2h2, A2i/A2i2/A2i3, A2h, A2h3/A2h4, A2j/A2j2, A2e/A2f, A2h5/A2h6, A2b. Nút "Ẩn thay vì xoá" có mặt nhưng chưa kiểm tác dụng (lỗi 3).
- A3 10/10: A3e, A3e2, A3i3, A3e4, A3d2/A3d3, A3d4/A3a/A3b2, A3d6, A3d5/A3d7, A3f (bố cục điện thoại: CSS, CHƯA KIỂM), A3e3 thể chất, A3g.
- A4 1/1: A4a/A4b2/A4b3/A4c. Màu SVG: CHƯA KIỂM.
- A5 2/2: A5a–A5c, A5f.
- A6 5/5: A6a, A6a2, A6b, A6c, A2g2, A6e/A6f, thu_HOPDONG_KH và các danh sách trắng KH1/KHAPI2.
- A7 2/2: A7a/A7a2, A7e/A7f/A7g/A7h/A2e2/A3a2.
- A8 4/7: bài đỏ trên gốc, `chayMan`, đột biến 92/92, npm test + build + `--day-du`.

```
CHƯA SOÁT ĐƯỢC: không chạy node tu_chay/cong.js chay (sợ ghi trạng thái); chưa có /soat-bao-mat (ảnh tải lên)
                · không mở trình duyệt / điện thoại (CSS 40 px, thẻ điện thoại, canvas thu nhỏ ảnh, màu SVG)
                · không xem App KH thật · không kéo được main / XOA-MON-1 để soát xung đột số bước và cột xoá món
                · lỗi 1 đo trên khung chayMan (hook tối giản), chưa đo trên React thật — nhưng cơ chế (setDoi({}) sau await, ô không khoá) đọc thẳng từ code
```

```
BÀI HỌC:
```
- **KHOÁ:** mọi màn có nút "Lưu" bất đồng bộ cần một ca "máy chủ treo, người dùng sửa tiếp" — sửa đó phải bị khoá hoặc được giữ, không được mất im lặng. Có thể thêm phép tĩnh: trong hàm `async` có `await`, `setX(<giá trị dựng từ biến state>)` đứng sau `await` thì cảnh báo.
- **KHOÁ:** module giả trong khung `chayMan` (`/components/ThongTinMon`) phải đi kèm ca dựng hàm THẬT ở chỗ khác. Đếm lời gọi stub không chứng minh tác dụng (lỗi 2).
- **KHOÁ:** người gác hoặc bộ kiểm chặn hai lời gọi `k('<mã>` trùng mã ca trong một bài thử (lỗi 7) — neo đột biến cần mã riêng.
- **NGUYÊN TẮC (K3, lặp lần 3):** mỗi nút có `onClick` mà phiếu nhắc tới ("Ẩn thay vì xoá", "Bỏ ảnh riêng", xoá dòng mới) phải có một ca BẤM nó và kiểm tác dụng, không chỉ kiểm nút có mặt. Trước khi báo xong, liệt kê `onClick` của màn và đối chiếu từng cái với ca thử.
- **NGUYÊN TẮC (K4):** hàm chuẩn hoá đầu vào (trim, `Number`) là hành vi — cần ca gửi giá trị chưa chuẩn hoá và kiểm giá trị đã lưu (lỗi 6).

## Vòng sửa 4 (LUAT §6.5 — hết 3 vòng soát, lần cuối chỉ còn lỗi NHẸ: làm ngay trong phiếu, không gọi agent soát nữa)
Sửa đúng 7 lỗi lần soát 3 nêu. Bài thử trước (cc36aff1, fe96ca14), code sau (5b02dd9e, build 1ec43241), đột biến d064f9f9.
1. Sửa lúc đang lưu bị mất im lặng (K4 + K7) → `NhuCau.jsx`: MỌI ô sửa khoá bằng `disabled={dang}` (ô tick, ô tên, Ẩn/Hiện, ↑↓, Xoá, Thêm, ảnh tròn,
   hộp chọn biểu tượng, "Ẩn thay vì xoá"; nút Lưu / Xoá hẳn / tải ảnh / bỏ ảnh đã khoá từ trước). Trong lúc chờ không gì đổi được → bốn chỗ "state cũ sau
   await" (:51, :58, :64-66, :90-91) không còn ghi đè được gì. Ca A3d8 (Lưu bảng tick treo → mọi ô khoá), A3d9 (xong → mở), A2h11 (Lưu danh sách treo →
   khoá cả hộp chọn ảnh + "Ẩn thay vì xoá") — A3d8, A2h11 ĐỎ trên code vòng 3. Đột biến BV-UI-KHOA-O-TICK, BV-UI-KHOA-O-TEN, BV-UI-KHOA-CHON-BIEU-TUONG,
   BV-UI-KHOA-AN-THAY-XOA.
2. `quenNhuCau` / `hua = null` THẬT: khung `chayMan` nay lộ export có tên của CHÍNH bản dựng (`.xuat`). A3j4 gọi `quenNhuCau()` thật → bấm ⓘ đọc lại;
   A3j5 lần đọc đầu hỏng mạng → bấm lại đọc lại, hiện đúng tên. Đột biến BV-QUEN-NHU-CAU-THAT, BV-NHO-LOI (S1, S5 của người soát).
3. "Ẩn thay vì xoá": A2j6 bấm → dòng thành ẩn, hộp đóng, không DELETE. Đột biến BV-UI-AN-THAY-XOA (S12).
4. "Bỏ ảnh riêng": nút thêm `data-viec="bo-anh"`; A2i5 bấm → gọi xoá ảnh đúng mã, dòng về biểu tượng, bỏ bản nhớ (ĐỎ trên code vòng 3 — nút chưa có nhãn
   thao tác). Đột biến BV-UI-BO-ANH (S11).
5. Xoá dòng MỚI chưa lưu: A2j7 → dòng biến mất, không hộp hỏi, không DELETE. Đột biến VS-UI-XOA-DONG-MOI (S13).
6. Cắt tên: A2a5 gửi "  Tỉnh táo  " → lưu "Tỉnh táo", không thêm nhật ký. Đột biến VS-TEN-KHONG-CAT (S3).
7. Mã ca trùng: hai ca màn đổi thành A3e6 (đầu cột) / A3e7 (không cột thể chất) — `✗ A3e3 ` của BV-LOC-TOPPING / VS-LOC-TOPPING-HET nay chỉ khớp một ca.
- S2, S4, S6, S8, S10 (người soát xếp "tiện ích, không đáng thành lỗi") — không sửa.
- Nghi ngờ "hộp hỏi xoá đếm thiếu topping": ghi Phát hiện (dưới), không sửa — chưa đo topping gắn được nhu cầu ở quầy.
- Phát hiện (vòng 3): `NhuCau.jsx` đếm "N món đang gắn" trên danh sách món của bảng tick (loại topping không giá bán riêng), còn xoá gỡ mã khỏi MỌI món.
  Nếu form Nhập gắn được nhu cầu cho topping thì hộp hỏi nói thiếu số món; hậu quả chỉ là con số trong câu hỏi, không đụng tiền.
- Bằng chứng vòng sửa 4: `npm test -- --day-du` PASS 179 · FAIL 0 · CẢNH BÁO 1 (packages.js:196 cũ), ✓ dist khớp src (build 1ec43241).
  Đột biến: TỔNG 102 · BẮT 102 · SỐNG 0 · HỎNG 0 · LẠC 0 (bài xanh 146 · 0 trên code vá). Gốc 84eefd75: thu_NHUCAU1 13 đạt · 90 hỏng; SỐ CA thu_NHUCAU1 146.
- Bảng chỗ vá → đột biến bổ sung: khoá ô khi đang lưu → BV-UI-KHOA-O-TICK, BV-UI-KHOA-O-TEN, BV-UI-KHOA-CHON-BIEU-TUONG, BV-UI-KHOA-AN-THAY-XOA;
  quenNhuCau thật → BV-QUEN-NHU-CAU-THAT; không nhớ lỗi đọc → BV-NHO-LOI; Ẩn thay vì xoá → BV-UI-AN-THAY-XOA; Bỏ ảnh riêng → BV-UI-BO-ANH;
  xoá dòng mới → VS-UI-XOA-DONG-MOI; cắt tên → VS-TEN-KHONG-CAT.

SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật
`/soat-bao-mat` (subagent độc lập, chỉ đọc; diff `e8ce3df3^..HEAD`, HEAD 46c40671). Lỗ hổng trước lọc: 0 · sau lọc: 0 (không có mục nào → không cần bước lọc).
Báo cáo chép nguyên văn:

Mình đã soát bảo mật toàn bộ nhánh `viec/NHU-CAU-1` (diff `e8ce3df3^..HEAD`) và không tìm thấy lỗ hổng nào: không có mục mức HIGH hay MEDIUM với độ tin ≥ 0,8. Mình chỉ đọc, không sửa file nào.

# Không tìm thấy lỗ hổng

## Những gì đã soát

**Phân quyền ở 7 cửa `/api/pos/products/nhu-cau` (`server/routes/products.js:466-489`)**
- 5 cửa ghi (PUT `/nhu-cau`, PUT `/nhu-cau/bang`, DELETE `/nhu-cau/:ma`, PUT và DELETE `/nhu-cau/:ma/anh`) đều đi qua `CHI_CHU = [authenticate, checkPermission('chi_chu_quan')]`.
  - `checkPermission` (`server/middleware/auth.js:101-131`) chỉ cho chủ quán đi thẳng. Vai trò khác phải có dòng `pos_permissions` với quyền `chi_chu_quan`, và không vai trò nào có sẵn.
  - Chỉ chủ quán ghi được bảng quyền: `server/routes/users.js:231` trả 403 `CHI_CHU_QUAN` cho người khác, kể cả người có `manage_permissions`. Cách gác này đã dùng từ trước ở `kh/quay.js:49`.
- GET `/nhu-cau` cần nhân viên đăng nhập. Nó chỉ trả id, tên, nhóm, cờ bán, mảng mã nhu cầu của món: không có giá vốn, không có tồn kho.
- Thứ tự đường dẫn không bị nuốt nhầm:
  - `PUT /:id` (dòng 100) và `POST /:id/chep-nhom` (dòng 117) có bộ chặn chỉ nhận số (`/^\d+$/`), nên `/nhu-cau` rơi sang route đúng.
  - `/:id/anh` có 2 đoạn, còn `/nhu-cau/:ma/anh` có 3 đoạn, nên không đè nhau.

**Đường đọc ảnh công khai GET `/nhu-cau/anh/:ma/:phienBan`**
- Mã bị kiểm bằng `MAU_MA = /^[a-z0-9_]{1,40}$/`, phiên bản bằng `/^[0-9a-f]+$/`. Câu truy vấn có tham số.
- Ảnh chỉ trả ra khi phiên bản khớp bản hiện tại.
- Kiểu ảnh do `loaiAnh` xác định theo byte đầu (chỉ JPEG / PNG / WebP), bỏ qua Content-Type người gửi khai. Có `nosniff`, nên không đưa được SVG hay HTML vào.
- Khi lỗi, `loiGhi` (`wallets.js:173-180`) chỉ trả mã chung, không lộ `err.message`.

**Chèn SQL trong `server/utils/nhuCau.js`**
- Mọi giá trị đều đi qua tham số.
- `luuDs` ghép tên cột, nhưng tên cột lấy từ danh sách cố định `ten, icon, thu_tu, hien`, không lấy từ người gửi.
- `xoa` dùng `LIKE '%"ma"%'`, nhưng mã đã qua `MAU_MA`. Dấu `_` trong mã có thể khớp rộng hơn, song kết quả được lọc lại bằng `docMang(...).includes(ma)` trước khi ghi.
- `luuBang` ghép chuỗi `?` theo số id, id được kiểm là số nguyên dương và không trùng.

**Kiểm đầu vào**
- `luuDs`: tên dài 1–24 ký tự; biểu tượng phải thuộc `BIEU_TUONG`; `hien` chỉ nhận 0/1/true/false; mã gửi lên phải khớp đúng tập mã đang có; mã mới do máy chủ sinh bằng `crypto.randomBytes`.
- `luuBang`: mã nhu cầu phải có trong bảng, món phải có thật.
- `chuanThongTin`: giá trị mặc định `[]` làm nó từ chối mọi mã khi chỗ gọi không truyền danh sách. Cửa PUT `/thong-tin` truyền `dsMa` lấy từ bảng.
- Mọi lần ghi nằm trong `trongGiaoDich`; lỗi thì hoàn tác.

**Cài đặt `so_ngay_mon_moi`** (`server/routes/settings.js:147-152`): chỉ chủ quán đổi được; giá trị phải là số nguyên 0–365, kiểm trước khi ghi. Không có cửa ghi cài đặt nào khác trong `settings.js` (đã liệt kê route ở dòng 66-499).

**`/api/kh/menu`** (`server/routes/kh/index.js:83-122`)
- `nhu_cau_ds` chỉ có `id, ten, anh, icon, thu_tu` của nhu cầu đang hiện.
- `moi` là kiểu đúng/sai.
- `nhu_cau[]` của món được lọc chỉ còn mã đang hiện.
- Danh sách trường món vẫn là danh sách trắng như cũ: không giá vốn, không dữ liệu khách. Cửa này vẫn công khai như trước, không mở thêm cửa nào dưới `/api/kh`.

**Giao diện (`client/src`)**
- Không có `dangerouslySetInnerHTML`, `innerHTML` hay `eval`.
- Chỗ duy nhất có `<img src={anh}>` (`BieuTuongNhuCau.jsx`) dùng đường dẫn do máy chủ dựng bằng `duongAnh(ma, phienBan)`; mã và phiên bản đều đã bị ràng buộc khuôn. React tự thoát ký tự cho tên nhu cầu.

**Các phần còn lại**
- `backup.js` chỉ thêm 2 bảng vào danh sách sao lưu.
- `068_nhu_cau.js` chỉ tạo bảng và gieo dữ liệu, có `ON CONFLICT DO NOTHING`.
- Không có bí mật, khoá hay token nào trong diff; không có thông tin nhạy cảm nào bị ghi vào log.

**Ngoài phạm vi soát:** bài thử (`cong_cu/thu_*.js`), hồ sơ (`viec/*`, `*.md`) và `client/dist`, theo đúng hướng dẫn.

SOÁT BẢO MẬT: ĐẠT
- Vòng sửa 4 (bổ sung, cùng khuôn lỗi 1 vòng 2 — nhật ký): dòng nhật ký "gỡ mã khỏi món khi xoá" (server/utils/nhuCau.js:103) chưa có đột biến; ca A2e2 cũ có thể
  xanh nhờ dòng nhật ký của A3a3 (cùng cũ/mới — chưa đo bằng ca cũ). Siết A2e2: đếm ĐÚNG 3 dòng của lần xoá này (d1ba3eb8) + đột biến BV-XOA-NHAT-KY-MON (BẮT).
  Chạy lại: --cay-goc 84eefd75 ra đúng số cũ (NHUCAU1 13 · 90), SỐ CA 146; toàn bộ đột biến TỔNG 103 · BẮT 103 · SỐNG 0 · HỎNG 0 · LẠC 0.

## Báo cáo 7 mục
Lời thường: việc NHU-CAU-1 đã làm xong phần máy. Nhu cầu món nay là dữ liệu chủ quán tự sửa ở Cài đặt quán › App khách hàng: thêm, đổi tên, đổi ảnh, ẩn, xoá và tick nhanh nhiều món
một lần. App khách hàng nhận danh sách nhu cầu và nhãn "Mới" qua `/api/kh/menu` (hợp đồng v36). Bạn cần thử tay 3 thao tác ở mục CHƯA KIỂM cuối báo cáo.

```
VIỆC:        NHU-CAU-1 — Nhu cầu món là dữ liệu (bảng pos_nhu_cau, màn Cài đặt › App khách hàng, bảng tick nhanh, nhãn "Mới", /api/kh/menu v36)
ĐÃ SỬA:      server/nang_cap/068_nhu_cau.js — bảng pos_nhu_cau + pos_anh_nhu_cau, gieo 6 mã cũ (đúng mã, ON CONFLICT DO NOTHING)
             server/utils/nhuCau.js:59 luuDs · :93 xoa (gỡ mã khỏi mọi món + ảnh, một giao dịch) · :112 luuBang · :136 ghiAnh · :150 xoaAnh · :51 docCaiDat · :167 choApp
               — mỗi lần ghi có nhật ký kho_nhat_ky_sua (:80, :87, :103, :107, :129, :146, :154)
             server/routes/products.js:476-484 — 7 cửa /nhu-cau (ghi: chi_chu_quan; đọc: đăng nhập; ảnh: công khai, phiên bản + immutable)
             server/routes/kh/index.js:41,54-63,177-180 — nhu_cau_ds[], data[].moi, nhu_cau[] chỉ mã đang hiện; bảng hỏng → menu vẫn 200
             server/routes/settings.js:31,147-152 — so_ngay_mon_moi chỉ chủ quán, 0–365
             server/routes/backup.js:82-83 — hai bảng mới trong sao lưu · server/utils/thongTinMon.js — kiểm mã theo bảng (bỏ mảng cứng)
             client/src/pages/CaiDat/NhuCau.jsx (mới) · AppKhachHang.jsx (ô số ngày "Mới") · components/BieuTuongNhuCau.jsx (9 SVG) · components/ThongTinMon.jsx
               (form Nhập + ⓘ quầy đọc bảng) · utils/api.js nhuCauApi · utils/thongTinMon.js (bỏ mã chép tay) · index.css .nc-* · client/dist build
             HOP_DONG_API_KH.md — PHIEN_BAN 36 + nhật ký
BÀI THỬ:     cong_cu/thu_NHUCAU1.js trên gốc 84eefd75 → ĐỎ 13 đạt · 90 hỏng (thoát 1); sau vá → XANH 146 · 0. Bài cũ sửa (danh sách trắng + moi, D1/E1):
             thu_ANHMON1 79/1 → 80, thu_KH1 156/1 → 157, thu_KHAPI2 100/1 → 101, thu_KHSP1 41/2 → 43 (đỏ trên gốc → xanh). bang_chung_do.txt đủ SỐ CA.
             Đột biến viec/NHU-CAU-1/dot_bien.py: 103 · BẮT 103 · SỐNG 0 (có đối chứng). npm test -- --day-du: PASS 179 · FAIL 0 · CẢNH BÁO 1 (packages.js:196 cũ).
ĐÃ RÀ K4:    grep "await nk(\|moNhatKy(tx" server/utils/nhuCau.js → 7 chỗ ghi nhật ký, mỗi chỗ một ca + một đột biến
             grep "nhu_cau" chỗ GHI pos_products: 4 đường (PUT /thong-tin, luuBang, xoa, khôi phục sao lưu) — đã xử lý / ghi Phát hiện
             grep "disabled={dang" client/src/pages/CaiDat/NhuCau.jsx → 16 chỗ: MỌI ô sửa khoá khi đang lưu (4 chỗ "state cũ sau await" hết bị ghi đè)
             grep onClick/onChange data-viec NhuCau.jsx → 13 thao tác, mỗi thao tác có ca bấm + kiểm tác dụng
CHƯA KIỂM:   - Hiển thị thật trên App tuquyduong.com (A9) — App KH làm phần hiển thị theo hợp đồng v36.
             - Màu SVG đúng mẫu artifact; bố cục thẻ điện thoại (CSS theo cỡ màn); thu nhỏ ảnh bằng canvas — chỉ chạy trong trình duyệt.
             - L6 khôi phục bản sao lưu CŨ (không có trang nhu cầu) — đọc code khoiPhuc.js:48, không có ca.
             - Khung dựng màn (chayMan) dùng hook tối giản, không phải React thật.
             - Ảnh gốc < 192 px giữ nguyên cỡ (App cần ≥ 192) — Phát hiện, chủ quán quyết.
             - Gộp với nhánh XOA-MON-1 (bước 066, cột "đã xoá" món) — chat soát lúc gộp.
             Thử tay (chủ quán, trên điện thoại): ① Cài đặt quán › App khách hàng → đổi "Bổ khí" thành "Bồi bổ", bấm ảnh tròn chọn biểu tượng khác, Lưu danh sách;
             ② ở bảng tick bên dưới tick 3 món, bấm Lưu; ③ mở App tuquyduong.com thấy hàng nhu cầu mới + món mới có nhãn "Mới".
GIT:         (xem dòng git log ngay dưới khối này)
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 4 · BỎ 3 — chi tiết ở ## Bài học
```

### Đếm nghiệm thu (mỗi mục một dòng)
- A1 bảng dữ liệu + gieo 6 mã cũ + chuanThongTin theo bảng + không chép tay: A1a, A4c, A1b/A1b2/A1b3, A1c/A1c2/A1c3, A1d/A1d2, thu_KHSP1 D1 — CÓ.
- A2 màn danh sách: A2h–A2h11, A2i–A2i5, A2j–A2j7 (hỏi trong màn, không confirm, Ẩn thay vì xoá, xoá dòng mới), máy chủ A2a–A2a5, A2b–A2d, A2e–A2e4, A2f, A2g–A2g9 — CÓ.
- A3 bảng tick: A3a–A3a4, A3b/A3b2, A3d–A3d9, A3e–A3e7, A3f, A3g/L3/L3b, A3h, A3i–A3i3 (ô 40 px) — CÓ (bố cục điện thoại: CHƯA KIỂM, CSS).
- A4 biểu tượng: A4a, A4b2–A4b4, A4c (9 mã theo duyệt kế hoạch) — CÓ (màu: CHƯA KIỂM).
- A5 nhãn "Mới": A5a–A5c (ca kề mốc), A5d2, A5e–A5e3, L7, A5f/A5f2 — CÓ.
- A6 hợp đồng /api/kh: A6a–A6g, A2g7, thu_HOPDONG_KH (trong npm test), danh sách trắng KH1/KHAPI2/ANHMON1/KHSP1 — CÓ.
- A7 quyền + nhật ký: A7a/A7a2, A7d/A7d2, A7e–A7h2, A2e2, A3a2 — CÓ.
- A8 bài đỏ gốc + chayMan + đột biến + npm test + build + --day-du + /ra-soat (3 vòng + vòng 4 chat soát thay) + /soat-bao-mat ĐẠT + cong.js chay — CÓ (cổng: dòng dưới).
- A9 thử tay chủ quán — CHƯA (việc của chủ quán, 3 thao tác ở trên).

## Bài học
Sự cố của việc: soát 3 vòng đều KHÔNG ĐẠT vì lỗ bài thử (vòng 1: 5 lỗi; vòng 2: 14 đột biến tự chế SỐNG; vòng 3: 1 lỗi hành vi + 6 lỗ); bài cũ đỏ bất ngờ
(ANHMON1 C2c, GIAODIEN5 E1b, HUONGDANPHA1 A3e — sửa ở code, K8); người gác chặn 33 lệnh (B-PHANTICH 12 · B-BIMAT-CHU 11 · B-CHUONGTRINH 7 · GIT 3); vượt
ngân sách (code +34%, bài thử +82%).
- KHOÁ 1 — "mỗi lời gọi ghi nhật ký có ca + đột biến xoá dòng đó": ĐÃ LÀM trong phiếu (7/7 chỗ, BV-NHAT-KY-*, BV-XOA-NHAT-KY-MON). Đề xuất toàn kho (phiếu HOC):
  phép kiểm trong `kiem_tra_truoc_khi_giao.js` đếm `nk(`/`ghiNhatKy(` trong file `server/` đổi so với đột biến `*NHAT-KY*` của `viec/<MÃ>/dot_bien.py`; ca đỏ: thêm
  một lời gọi nhật ký không đột biến.
- KHOÁ 2 — "bài thử không có hai `k('<mã>` trùng mã": đề xuất phép kiểm toàn kho (`kiem_tra_truoc_khi_giao.js`, quét `cong_cu/thu_*.js` ĐỔI trong nhánh); ca đỏ: hai ca
  cùng mã A3e3 như vòng 3. Không làm trong phiếu vì phép quét mọi bài thử vượt mục tiêu phiếu (LUAT §1.5) — trong phiếu đã đổi mã A3e6/A3e7.
- KHOÁ 3 — "màn có nút Lưu bất đồng bộ phải có ca máy chủ treo": ĐÃ LÀM cho NhuCau.jsx (A3d8/A3d9/A2h11 + 4 đột biến). Đề xuất: khung `chayMan` dùng chung
  (tách khỏi thu_NHUCAU1.js) có sẵn hàm "bấm không chờ" để bài sau dùng lại.
- NGUYÊN TẮC 1 (K3, lặp 3 vòng) — đề xuất thêm vào KHUON_LOI.md K3: "Đã gây: NHU-CAU-1 — 3 vòng soát, mỗi vòng người soát tự phá 5–14 chỗ mà bài vẫn xanh.
  Chặn: trước khi báo xong, liệt kê MỌI onClick / onChange của màn và MỌI lời gọi ghi (nhật ký, bảng) của hàm máy chủ; mỗi cái một ca BẤM / GỌI + kiểm tác dụng
  + một đột biến gỡ nó." (KHUON_LOI.md ngoài Phạm vi — chat soát duyệt.)
- NGUYÊN TẮC 2 (K3) — module giả trong khung dựng màn phải kèm ca dựng hàm THẬT (A3j4/A3j5 dựng `quenNhuCau` thật qua `.xuat`): đếm lời gọi stub không
  chứng minh tác dụng. Đề xuất gộp vào K3 mục "bài thử một thành phần giao diện" (bổ sung 11.11).
- NGUYÊN TẮC 3 (K4/K7) — giao diện: thao tác ghi có `await` rồi set state dựng từ biến state cũ → mọi ô sửa phải khoá trong lúc chờ (hoặc set theo hàm). Đề xuất
  thêm vào K7 (lỗi kỹ thuật thường), ví dụ NhuCau.jsx luuBang vòng 3.
- NGUYÊN TẮC 4 (K1) — số trong hợp đồng / chú thích đọc từ code thật (coDich không phóng ảnh nhỏ; "cùng tập menuKhach" sai): đã có trong K1 (TU-CHAY-6
  "chú thích cũng là khẳng định") → không thêm mục, chỉ đề xuất ghi ví dụ NHU-CAU-1 vào dòng đó.
- BỎ 1 — người gác chặn chữ TOKEN trong tên đột biến (đổi tên VS-ANH-DOC-CAN-DANG-NHAP): một lần, luật đã rõ.
- BỎ 2 — bài cũ đỏ vì code (K8): đã sửa ở code đúng luật, không lặp.
- BỎ 3 — vượt ngân sách: đã ghi lý do (vòng sửa 2), do soát đòi thêm ca — không phải lỗi quy trình.
Dọn: lời dặn KHUON_LOI.md "bài thử một thành phần giao diện phải khoá nhánh vẽ" (bổ sung 11.11) nên gộp với NGUYÊN TẮC 1–2 thành một dòng (không vượt
khuon_loi_toi_da).

## Cổng
`node tu_chay/cong.js chay . e8ce3df3^ HEAD viec/NHU-CAU-1` (cây sạch, HEAD d97962ac):
✓ CỔNG CHẠY ĐẠT

HEAD ĐÃ KIỂM: d97962ac

## Chat POS bàn 47 — ghép main + gộp (06.12.2026)
- Soát diff (chat): đạt. Ghép main 62f70768 không xung đột.
- Cổng GitHub chạy trên commit này + commit ghép (cong + cong-chay).
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 73248bb9
