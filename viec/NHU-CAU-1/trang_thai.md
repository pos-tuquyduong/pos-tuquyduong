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
