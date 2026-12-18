# GIOVANG-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (18.12.2026)
- Nhánh: `viec/GIOVANG-1`; cây sạch; `git fetch origin viec/GIOVANG-1` được.
- HEAD `7cc0b74` · FETCH_HEAD `7cc0b74` — bằng nhau, không kéo.
- `git log --oneline -3`:
  ```
  7cc0b74 PHIEU: GIOVANG-1 — Giờ vàng % từng món + App hiện giá trước giờ (chờ duyệt kế hoạch)
  2d4496a Merge pull request #246 from pos-tuquyduong/viec/KHOIPHUC-1
  2ba9e8c KHOIPHUC-1: Phát hiện — cổng GitHub A13 FAIL 1 không tái hiện (kho + cây mới kiểu CI: --day-du 243·0), khoanh vùng + đề xuất in dòng ✗
  ```

## Bước 2–3 — đọc code, kế hoạch
- Đã đọc: phieu.md, CLAUDE.md, KHUON_LOI.md, CHECKLIST P4, QUYET_DINH_CHU_QUAN.md (30.10, 11.12 CO-LY-1 / GIAM-DOT-1, 13.12 GV-TRUOC-1, 16.12),
  `server/utils/flashState.js`, `server/utils/giaHang.js`, `server/utils/uuDai.js`, `server/utils/coLy.js`, `server/routes/orders.js` (dựng dòng 523–556,
  F2 812–842), `server/routes/kh/index.js` (68–110, 176–196, 207–226, 266–281), `server/utils/manKhach.js` 376–383, `server/thong_bao/luat/gioVang.js`,
  `server/routes/settings.js` PUT, `server/utils/nhatKyCaiDat.js`, `client/src/pages/Settings.jsx` (Giờ vàng 522–563, 1640–1712),
  `client/src/pages/BanHang/tinh.js` 114–139, `HOP_DONG_API_KH.md` (/gio-vang, /menu, v54–v61).
- Kế hoạch: `ke_hoach.md`. Phiếu ghi **CHỜ DUYỆT KẾ HOẠCH** → push rồi DỪNG.

## Câu hỏi
Xem `ke_hoach.md` mục "Câu hỏi cho chủ quán" (Q1–Q4, mỗi câu có đề xuất).

## Phát hiện
- Sẵn có trước việc này: chốt phiên thanh toán xét Giờ vàng theo giờ CHỐT (`server/routes/orders.js:818`), đợt giảm theo giờ TẠO phiên
  (`orders.js:809`, `server/utils/giuCho.js:196`) — phiên qua mốc Giờ vàng đổi giá lúc chốt. Đưa vào Q4 của kế hoạch.

---

# Phiên 2 — `/lam-viec GIOVANG-1 tiep` (18.12.2026, sau khi chat duyệt kế hoạch)

## Bước 1 — đối chiếu bản chụp
- Nhánh `viec/GIOVANG-1`; cây sạch. HEAD `b7c6e75` · FETCH_HEAD `9588a9a` — HEAD là tổ tiên → `git pull --no-rebase --ff-only` (tiến thẳng).
- `git log --oneline -3` sau khi kéo:
  ```
  9588a9a PHIEU: GIOVANG-1 — chat duyệt kế hoạch (Q1–Q4 đồng ý đề xuất, thêm TrangRanh.jsx vào Phạm vi)
  b7c6e75 GIOVANG-1: kế hoạch (chờ duyệt) — mức Giờ vàng từng món, một hàm giá, uu_dai_gv_sap; câu hỏi Q1–Q4
  7cc0b74 PHIEU: GIOVANG-1 — Giờ vàng % từng món + App hiện giá trước giờ (chờ duyệt kế hoạch)
  ```
- Kho của phiên là bản NÔNG (`git rev-parse --is-shallow-repository` = true): ba bài cũ cần lịch sử xa (BH2 · SAOLUUDEM1 · NDAPI1 — `cbbb809`
  không có) đỏ vì thiếu commit, không vì code. Đã `git fetch -q --unshallow origin viec/GIOVANG-1` (chỉ tải thêm lịch sử, không đổi file) → ba bài xanh.

## Bước 4–5 — bài thử, sửa
- Bài MỚI `cong_cu/thu_GIOVANG1.js` (58 ca, ánh xạ C1–C30 của kế hoạch + C13b, C13c thêm khi đột biến sống). Bằng chứng đỏ: `bang_chung_do.txt`.
- Bài CŨ đổi:
  - LUAT §6.7 (khoá ĐÚNG danh sách trường, thêm trường phiếu ghi, vẫn so BẰNG): `thu_KH1.js` E5, `thu_KHAPI2.js` E3, `thu_KHSP1.js` C3,
    `thu_ANHMON1.js` F2, `thu_THONGTINMON1.js` C3 (+ `uu_dai_gv_sap`); `thu_QCAPP1.js` D0 (+ `gia_mon` của `/gio-vang`).
  - LUAT §6.8 (hành vi đã duyệt đổi — Phần 4 B tách thẻ): `thu_GIAODIEN5.js` E2c — chữ thẻ Giờ vàng dời từ `Settings.jsx` sang `CaiDat/GioVang.jsx`.
  - Không bài cũ nào thuộc "## Bài thử cũ sửa" (mọi bản mới đều đỏ trên gốc — xem `bang_chung_do.txt`).
- `thu_HANCHO1.js` M4 đỏ ở lần chạy đầu trên code mới: thẻ Giờ vàng mới hiện lời lỗi riêng + nút "Tải lại" thay vì "Máy chủ chậm — bấm Thử lại"
  (HAN-CHO-1). Lỗi của MÃ mình (K8) → `GioVang.jsx` dùng `components/ThuLai.jsx`; bài cũ KHÔNG sửa.
- Đột biến làm lộ lỗ: `VS-CO-GIAM-CO-MUC` và `VS-GIA-BANG-GOC` SỐNG ở lượt đầu (27/29). Lượt sau: `dungDuoc` (flashState.js) đổi từ `pt > 0 || tru > 0`
  sang `giaGioVang(goc, m) != null` — MỘT vị từ với đơn (luật an toàn chủ quán duyệt: giá ≤ 0 đ / không thấp hơn → không giảm, không "dính");
  thêm C13b (chỉ còn mức không giảm thật → `/gio-vang` + màn khách không chạy) và C13c (món 40 đ giảm 1 % làm tròn vẫn 40 đ → không liệt kê,
  không `uu_dai`); thêm đột biến `VS-DUNG-DUOC-RIENG`.

## Bảng chỗ vá → đột biến (`viec/GIOVANG-1/dot_bien.py`, chạy được từng tên, có ĐỐI CHỨNG)
| Chỗ vá | Đột biến (ca bắt) |
|---|---|
| `flashState.js` readFlashState — mức riêng đè % chung | BV-MUC-RIENG (C1) |
| `flashState.js` chuanMuc — pt 1–90, gia nguyên ≥ 1, đúng MỘT khoá | VS-NOI-PT (C2 pt 91) · VS-NOI-GIA (C2 gia 0) · VS-HAI-KHOA (C2 cả pt lẫn gia) · BV-TRAN-MUC (C2c, ≤ 500 mục — soát v1) |
| `flashState.js` giaGocTheoKhoa — giá gốc chỉ đọc khi BẬT; bản đang bán đè bản đã tắt (soát v1) | BV-GOC-KHI-BAT (C1b) · VS-GOC-THU-TU (C1c) |
| `flashState.js` co_giam / dungDuoc — một vị từ | BV-CO-GIAM (C27) · VS-CO-GIAM-CO-MUC (C13b) · VS-DUNG-DUOC-RIENG (C13c) |
| `flashState.js` tomTatPt — % cao nhất (Q1) | VS-PT-THAP-NHAT (C22) |
| `settings.js` PUT — cổng lưu flash_mon_gia | BV-KIEM-LUU (C2) |
| `giaHang.js` giaGioVang — cỡ khác giữ chênh, < giá, > 0 đ | VS-CO-GIA-CUNG (C7) · VS-GIA-BANG-GOC (C13c) · VS-GIA-AM (C14) |
| `giaHang.js` chonGioVang — trùng đợt lấy giá thấp hơn | VS-BO-SO-DOT (C9) |
| `orders.js` F2 — không cộng hạng | VS-CONG-HANG (C8) |
| `orders.js` F2 — tổng giảm theo dòng (Q2) | VS-TONG-GOP (C10b) |
| `orders.js` — máy chủ tự tra giá | VS-TIN-MAN (C12) |
| `orders.js` — phiên xét giờ TẠO (Q4) | BV-PHIEN-TAO (C30) |
| `giuCho.js` taoPhien — MỘT mốc `now` cho giá phiên và `tao_luc`, đọc TRƯỚC kiểm PIN (soát v1 lỗi 1); hạn QR dựng từ chính `now` (soát v2) | BV-MOC-PHIEN (C30d) · VS-CHI-BO-TAOLUC (C30f) · BV-HET-GIAY (C30g) |
| `kh/index.js` uuDaiGvSap — món, cỡ, chưa tới giờ, qua nửa đêm, đợt | BV-SAP (C17) · BV-SAP-CO (C21) · VS-SAP-CA-NGAY (C20b) · VS-SAP-NUA-DEM (C20e) · VS-SAP-BO-DOT (C20d) |
| `kh/index.js` /gio-vang gia_mon · /quang-cao chữ "tới −X%" | BV-GIA-MON (C22) · VS-QC-CUNG (C28) |
| `manKhach.js` cung_muc · `TrangRanh.jsx` "giảm đến" · `luat/gioVang.js` {phan_tram} | BV-MAN-CUNG-MUC (C27) · VS-MAN-MON-THEO-KHOA (C27, soát v1) · BV-TRANG-RANH (C27b) · VS-TRANG-RANH-DAO (C27b vẽ thật, soát v2) · BV-TIN-PT (C29) |
| `BanHang/tinh.js` mucGioVang — quầy xem trước theo mức món | VS-QUAY-PT-CHUNG (C15) |
| `CaiDat/gioVangTinh.js` — "Áp cho các món đã chọn", thân lưu 6 khoá | BV-AP-PT (C5) · VS-LUU-THIEU-KHOA (C5) |

Tên đột biến (38; soát v1 thêm BV-TRAN-MUC, BV-GOC-KHI-BAT, VS-GOC-THU-TU, BV-MOC-PHIEN, VS-MAN-MON-THEO-KHOA; soát v2 thêm BV-HET-GIAY,
VS-CHI-BO-TAOLUC, VS-TRANG-RANH-DAO): BV-MUC-RIENG, VS-NOI-PT, VS-NOI-GIA,
BV-TRAN-MUC, VS-GOC-THU-TU, BV-GOC-KHI-BAT, VS-HAI-KHOA, BV-CO-GIAM, VS-CO-GIAM-CO-MUC, VS-PT-THAP-NHAT, VS-DUNG-DUOC-RIENG,
BV-KIEM-LUU, VS-CO-GIA-CUNG, VS-GIA-BANG-GOC, VS-GIA-AM, VS-BO-SO-DOT, VS-CONG-HANG, VS-TONG-GOP, VS-TIN-MAN, BV-PHIEN-TAO, BV-SAP, BV-SAP-CO,
VS-SAP-CA-NGAY, VS-SAP-NUA-DEM, VS-SAP-BO-DOT, BV-GIA-MON, VS-QC-CUNG, BV-MAN-CUNG-MUC, VS-MAN-MON-THEO-KHOA, BV-TRANG-RANH, BV-TIN-PT,
BV-MOC-PHIEN, BV-HET-GIAY, VS-CHI-BO-TAOLUC, VS-TRANG-RANH-DAO, VS-QUAY-PT-CHUNG, BV-AP-PT,
VS-LUU-THIEU-KHOA.

## Phát hiện (phiên 2)
- **Bước nâng cấp 096 để TRỐNG** (chủ quán duyệt: không cần bước CSDL — mức từng món nằm ở khoá Cài đặt `flash_mon_gia`). Việc sau KHÔNG dùng lại số 096
  cho việc khác mà tưởng là của GIOVANG-1; số trống kế tiếp vẫn là 096 nếu chưa ai dùng.
- `/gio-vang` → `mon[]` vẫn là `flash_product_keys` (mọi món đã tích, kể cả món có mức không giảm thật) — giữ nguyên nghĩa cũ (Cấm đổi trường đang dùng).
  Danh sách món GIẢM THẬT là `gia_mon[]`. Đã ghi trong "Ghi chú v62".
- Kho của máy mây mở dạng NÔNG: ba bài cũ (BH2 · SAOLUUDEM1 · NDAPI1) đỏ vì thiếu commit xa (`cbbb809`), không vì code — `--unshallow` xong thì xanh.
  Đề xuất (ngoài Phạm vi, khung đóng băng): bộ kiểm in rõ "kho nông — chạy git fetch --unshallow" thay cho "git lỗi" / "không đo được".

## Soát độc lập — vòng 1 (`/ra-soat`, agent riêng, chỉ đọc; chép nguyên văn)

Tóm lại: mình chấm KHÔNG ĐẠT. Đường bán chính tính giá đúng: 58/58 ca xanh trên HEAD, 54 ca đỏ trên gốc, đột biến bắt đúng chỗ. Nhưng còn 1 lỗ nhỏ ở đường tiền khi chốt phiên, 1 ngưỡng chưa có ca thử, và vài câu trong thư App, hợp đồng, kế hoạch sai với code.

```
KHÔNG ĐẠT

LỖI TÌM ĐƯỢC:
1. server/utils/giuCho.js:91 + :100 (đường tiền; hiếm; không phải lỗi mới mà là chỗ Q4 còn hở) — K4
   - Giá phiên được tính lúc getNow() ở dòng 91, gọi taoDon mà KHÔNG truyền taoLuc.
   - tao_luc lại lấy getNow() ở dòng 100, SAU vòng kiểm PIN bcrypt ở dòng 94–99.
   - Q4 (orders.js:819) xét Giờ vàng lúc chốt theo tao_luc. Mốc mở hoặc đóng Giờ vàng rơi đúng giữa hai lần đọc giờ → phien.tong ≠ tổng lúc chốt → 400 ở orders.js:1102 → phiên 'loi' trong khi khách đã trả.
   - Cửa sổ chỉ cỡ thời gian kiểm PIN, nhỏ hơn hẳn trước Q4 (trước là cả 10 phút). Nhưng câu "giá khách thấy lúc đặt = giá chốt" chưa kín.
   - Cách vá: lấy now MỘT lần trước taoDon và truyền { chiTinh, kenh, taoLuc: now }. Lỗ này cũng có sẵn ở đợt giảm lúc nửa đêm (orders.js:809).
2. viec/GIOVANG-1/TRA_LOI_POS_GIOVANG1.md:36-37 + lập luận an toàn Q4 ở phiếu — K1 + K5
   - Câu "Phiên hết hạn (10 phút) không trả thì không có đơn nào mang giá Giờ vàng sau giờ" SAI với một đường.
   - Đường đó: quầy xác nhận tay muộn (thanh-toan.js:136-140, muon = true) → chotPhien → taoDon với taoLuc (giuCho.js:196). Kết quả: đơn mang giá Giờ vàng được tạo vài giờ sau.
   - Hành vi này hợp lý, vì tiền đã về đúng số đã báo; trước đây đường này còn kẹt ở chỗ lệch tổng orders.js:1102.
   - Nhưng chưa có ca nào: C30b chỉ thử chốt thường bị 409. Cần một ca chốt muộn, và sửa lại câu trong thư App.
3. server/utils/flashState.js:15,48 — K3
   - Trần MUC_TOI_DA = 500 (kế hoạch ghi "≤ 500 mục") không có ca ngay trên / ngay dưới ngưỡng.
   - Đột biến của mình bỏ hẳn dòng 48 → bài thử SỐNG (xanh trọn).
4. server/utils/flashState.js:100 so với ke_hoach.md Phần 2 — K1 + hiệu năng
   - Kế hoạch ghi "chỉ đọc bảng món khi có mục gia (dữ liệu cũ: không thêm truy vấn)".
   - Code đọc TOÀN BỘ pos_products mỗi lần readFlashState, hễ product_keys không rỗng, kể cả khi Giờ vàng đang TẮT. Hàm này chạy ở mọi POST /orders, tinh-thu, /menu, màn khách, /flash, tin tự báo — thêm một lượt gọi Turso mỗi lần.
   - Đọc hỏng thì F2 nuốt lỗi (orders.js:833-836) → đơn bán giá thường, không báo.
   - Đổi thiết kế này không ghi vào trang_thai.md.
5. Hợp đồng và thư App lệch code (lỗi nhẹ) — K1 / K4
   - HOP_DONG_API_KH.md Ghi chú v62 ghi "`mon[]` giữ nguyên (mã các món có mức)". Thật ra là flash_product_keys (kh/index.js:203), gồm cả món tích mà không giảm; trang_thai.md Phát hiện ghi đúng, hợp đồng thì không.
   - Câu "Đơn trả qua payOS: giá theo giờ TẠO phiên" thiếu: thật ra mọi phiên (tiền mặt, tài khoản, App) đều theo giờ tạo.
   - Dòng NGAY đầu file vẫn 2026-12-17, trong khi v62 ghi 18.12.2026.
6. cong_cu/thu_GIOVANG1.js ca C12 — K3 (lỗi nhẹ)
   - Điều kiện `bg12.body?.tong === 24000 || bg12.status === 400` nới phần App: tên ca nói "→ 24.000" mà 400 cũng qua.
   - Mình đã đo: bỏ vế `|| 400` thì bài vẫn xanh, nên hiện không che lỗi. Vẫn nên siết lại.

NGHI NGỜ:
- Nhánh đỏ "không thấp hơn giá bán" và nút "Áp" của GioVang.jsx không có bài thử vẽ (KHUON_LOI 11.11: phải khoá nhánh vẽ); chỉ gioVangTinh.js có ca thử.
- Danh sách màn khách (manKhach.js:385, lọc theo dungDuoc) không có ca: đột biến đổi sang f.product_keys → SỐNG. Chỉ ảnh hưởng chữ hiện.
- giaGocTheoKhoa ORDER BY is_active (flashState.js:66) không có ca: đột biến đảo thứ tự → SỐNG. Chỉ sai khi một mã món có cả bản đang bán lẫn bản đã tắt — khi đó `tru` của "giá còn lại" sai.
- Topping bán riêng có "giá còn lại": `tru` tính theo giá topping trong ly (pos_products.price) rồi trừ vào gia_ban_rieng (kh/index.js:117, orders).
  - Ví dụ: T 7.000, giá còn lại 3.000 → bán riêng 5.000 thành 1.000.
  - Quyết định cỡ ly 11.12 chỉ nói cỡ, không nói bán riêng; chỉ được duyệt ngầm qua ca C14 của kế hoạch. Màn Cài đặt chỉ hiện giá trong ly.
- GioVang.jsx:28 lọc price > 0 và chỉ món đang bán, nhưng st.chon vẫn giữ món đã tích mà không hiện. Với dữ liệu cũ có % chung = 0, ô của các món ẩn đó rỗng → Lưu báo "Mỗi món: % giảm từ 1 đến 90" cho món người dùng không thấy (gỡ được bằng nút "Áp"). Bộ đếm "· N món" cũng tính cả món ẩn.
- C30 / C30b đỏ trên gốc vì gốc không có Giờ vàng nào (thiếu flash_mon_gia, % chung 0), không phải bằng chứng riêng cho Q4. Bằng chứng Q4 chỉ dựa vào BV-PHIEN-TAO — mình đã chạy lại: BẮT.
- 3 luồng "phải KHÔNG bị chặn" ghi trong kế hoạch mục 4 chưa có ca riêng:
  - đơn lấy từ gói 0đ: đọc code đúng (giaHang.js:35 `!(gia > 0)`)
  - đơn thẻ / nạp / gift: đọc code đúng (orders.js:821, sx_product_type null → không có mức)
  - Khôi phục flash_mon_gia từ nhật ký: đọc code đúng (cổng settings.js:194; nhatKyCaiDat khoiPhucDuoc đòi cu !== null)

Đơn giản (mục 8):
- flashState.js:100: chỉ đọc giá gốc khi enabled (màn Cài đặt chỉ cần m.gia / m.pt, không cần tru), hoặc lọc `IN (khoá)` thay vì quét cả bảng.
- manKhach.js:384 gọi tomTatPt(f) hai lần → tách ra một lần.
- settings.js:194 vế `typeof !== 'string'` thừa, vì docMonGia đã trả null cho mọi giá trị không phải chuỗi JSON đối tượng.
- CaiDat/gioVangTinh.js:3 import từ pages/BanHang/tinh.js (màn này lấy hàm của màn kia) → nên đưa giaGioVangQuay vào utils/ (LUAT §3).
- Ngân sách: 854 dòng thêm (không tính dist và viec/) so với "Vừa ~700"; trang_thai chưa ghi phần vượt.
- Đối soát: phiếu NT4 chốt "không đổi đối soát", không thiếu quy tắc. Nhưng Q4 + chốt muộn (Lỗi 2) sinh đơn có flash_discount sau giờ Giờ vàng → nên ghi một dòng Phát hiện.

Đã kiểm, KHÔNG thấy lỗi:
- P1: client/src commit d105544e, sau đó build a540aebc; bundle index-BPtZ1bNt.js có "Áp cho các món đã chọn" và `cung_muc===!1?"đến "`.
- P3 / P4: máy chủ tự tra giá (VS-TIN-MAN BẮT). flash_unit_price và Σ dòng = flash_discount (orders.js:826-831) khớp mọi chỗ đọc: hoaDon.js:114, tienDaTra.js:19/28, diemThat.js:33/94, nhanDiem.js:30, uuDai.js:69, donApp.js:287/571/573.
- K4: 12 chỗ ở server đọc / tính Giờ vàng đều đã chuyển sang mức từng món:
  - orders.js F2
  - kh/index.js: uuDaiKhach, uuDaiGvSap, docGioVang, /gio-vang, /menu, /quang-cao
  - manKhach.js
  - thong_bao/luat/gioVang.js
  - flash.js chỉ chuyển tiếp
  - thong_bao/mo.js chỉ đọc giờ kết thúc
  - giuCho.js đi qua taoDon (trừ Lỗi 1)
- Client: tinh.js, GioVang, TrangRanh đã đổi; BanHangMoi, InvoicePrint, Orders dùng số máy chủ.
- 7 bài cũ đổi danh sách trường vẫn so BẰNG; GIAODIEN5 chuyển chữ sang GioVang.jsx.

NGHIỆM THU: 27/27 mục có bằng chứng · mục thiếu: không có.
- NT1 (C1–C5, C3b, C4b) · NT2 (C6–C16) · NT3 (C17–C24) · NT4 (C25; không file đối soát nào trong diff) · NT5 (C26).
- 9 ca số tay: C6 · C7 · C8 · C9 · C17 · C18 · C19 · C4 · C12.
- Đột biến mỗi vế: 30 cái. Mình chạy lại BV-PHIEN-TAO, VS-TIN-MAN, VS-TONG-GOP, BV-KIEM-LUU: 4/4 BẮT, đối chứng 58·0.
- Ca chat bắt buộc:
  - C4 (45.600 / 11.400) · C10b giá lẻ (10.533 tính tay, đúng) · C21 (Lớn 30.000 / 14 %) · C30 · BV-PHIEN-TAO · C30b (20:59 / 21:09) · C28 (X 2 chữ số, ≤ 32 ký tự)
  - luật an toàn: C13 / C13b / C13c / C14 + thư App dòng 33
  - PHIEN_BAN 62 (C24) · 096 để trống ghi Phát hiện
  - TrangRanh chỉ 1 dòng · tin tự báo không sửa mẫu (gioVang.js:16)
- Thiếu bên ngoài danh sách nghiệm thu: 3 luồng K5 của kế hoạch (xem NGHI NGỜ) và ca chốt muộn (Lỗi 2).

CHƯA SOÁT ĐƯỢC:
- Không chạy npm test toàn bộ, cũng không chạy --day-du / thu_HOPDONG_KH.js — dựa vào bang_chung_do (PASS 243 · FAIL 0).
- Chỉ chạy 4/30 đột biến của nhánh, cộng 4 đột biến tự viết (scratchpad, bản chép tạm): X-TRAN-500, X-MAN-MON, X-GOC-THU-TU SỐNG; X-C12-APP-CHAT SỐNG (nghĩa là C12 không che lỗi).
- Không đo được thời gian truy vấn thêm trên Turso, giao diện trên điện thoại, hay ca tranh mốc phút trên Turso thật.
- `node tu_chay/cong.js tinh` chỉ đỏ A19 / A20 — bình thường ở bước này (chưa soát bảo mật, chưa có HEAD ĐÃ KIỂM).
- Soát bảo mật (8b) chưa làm — việc riêng.

BÀI HỌC:
- KHOÁ (bài thử):
  - ca 500 / 501 mục cho cổng lưu flash_mon_gia
  - ca xác nhận tay muộn phiên quầy tạo trong Giờ vàng → đơn mang giá Giờ vàng
  - ca màn khách `mon` chỉ gồm món giảm thật
  - ca hai bản món cùng mã (đang bán / đã tắt) cho giá gốc của "giá còn lại"
  - siết C12 bỏ `|| 400`
- NGUYÊN TẮC (KHUON_LOI):
  - K4: "xét theo giờ TẠO X" → mốc dùng để TÍNH phải là CHÍNH mốc GHI (một biến now trước mọi phép tính); grep mọi getNow() trong hàm tạo phiên.
  - K1: lời an toàn kiểu "phiên chỉ sống N phút" phải grep mọi đường chốt kiểu muộn (muon / xác nhận tay / webhook muộn) trước khi viết vào thư App.
  - K1: code đổi thiết kế so với kế hoạch (vd truy vấn luôn chạy) phải ghi lại vào trang_thai.
```

## Vòng sửa 1 (sau soát v1) — 18.12.2026
| Lỗi soát | Đã làm | Bằng chứng |
|---|---|---|
| 1 giuCho một mốc | `server/utils/giuCho.js` taoPhien: `const now = getNow()` đọc TRƯỚC `taoDon(chiTinh)` và TRƯỚC kiểm PIN, truyền `taoLuc: now`; `tao_luc` / số hoá đơn / kiểm hàng dùng cùng `now` | C30d (đỏ trên code phiên 1: 60·1 "không khớp tổng đơn hàng thật") · BV-MOC-PHIEN BẮT |
| 2 chốt tay muộn | ca C30e (phiên chuyển khoản 20:58, xác nhận tay muộn 23:00 → đơn 24.000, giảm 6.000); sửa thư App mục 4 + hợp đồng v62 ("mọi phiên trả", kể cả xác nhận tay muộn) | C30e |
| 3 trần 500 mục | ca C2c (500 → 200 · 501 → 400) | BV-TRAN-MUC BẮT |
| 4 truy vấn giá gốc | `flashState.js`: giá gốc CHỈ đọc khi `flash_enabled` = true (tắt → không thêm truy vấn ở đơn / menu / màn khách) | C1b · BV-GOC-KHI-BAT BẮT |
| 5 chữ hợp đồng / thư | v62: `mon[]` = mọi món đã tích (món giảm thật đọc `gia_mon`); "mọi phiên trả theo giờ tạo"; dòng NGAY 2026-12-18 | `thu_HOPDONG_KH.js` 225·0 |
| 6 C12 nới | bỏ vế `|| status 400` — ca chỉ qua khi App báo đúng 24.000 | C12 |
| Nghi ngờ: màn khách `mon` | ca C27 thêm món C "giá còn lại" 99.999 (không giảm thật) → không có trong `mon` | VS-MAN-MON-THEO-KHOA BẮT |
| Nghi ngờ: ORDER BY is_active | ca C1c (bản đã tắt cùng khoá, id sau, 50.000 không đè 30.000) | VS-GOC-THU-TU BẮT |
| Đơn giản | `manKhach.js` tính `tomTatPt(f)` một lần; `giaGioVangQuay` dời về `client/src/utils/gioVang.js` (quầy + Cài đặt cùng import, không màn nào lấy hàm của màn kia); build `dist` | C15 · C5 xanh |

**Đổi thiết kế so với kế hoạch (K1):** kế hoạch Phần 2 ghi "chỉ đọc bảng món khi có mục gia". Code phiên 1 đọc mỗi lần có món tích; nay đọc khi
Giờ vàng BẬT (và có món tích). Lý do không theo đúng câu kế hoạch: mục `pt` cũng cần giá gốc (dungDuoc / co_giam, luật an toàn món 40 đ — C13c),
nên "chỉ khi có mục gia" sẽ làm sai luật an toàn. Màn Cài đặt chỉ cần `pt` / `gia`, không cần `goc` / `tru`.

**Giữ, có lý do:** `settings.js` vế `typeof settings.flash_mon_gia !== 'string'` — không thừa: `docMonGia` gọi `JSON.parse(chu)`, mà
`JSON.parse(['{"a_1":{"pt":20}}'])` ép mảng một phần tử thành chuỗi và ĐỌC ĐƯỢC → mảng sẽ lọt cổng và ghi vào CSDL dạng không phải chuỗi.
(SỬA ở vòng sửa 4 — câu cuối SAI: mọi giá trị ghi qua `String(value)` (settings.js:339), nên mảng lọt cổng vẫn ghi ra chuỗi JSON đúng, không
hỏng CSDL. Vế typeof vẫn giữ: cổng chỉ nhận đúng kiểu hợp đồng (chuỗi), không nhận kiểu "tình cờ ép ra chuỗi đúng"; khoá bằng C2d + VS-BO-TYPEOF.)

**CHƯA KIỂM (vòng 1):** riêng vế `taoLuc: now` (bỏ nó, giữ `now` trước PIN) không bắt được tất định — hai lần đọc giờ chỉ cách nhau vài truy vấn
trong `taoDon`; BV-MOC-PHIEN đưa NGUYÊN bản gốc trở lại (mốc sau PIN) thì BẮT. Nhánh vẽ của GioVang.jsx (chữ đỏ "không thấp hơn giá bán", nút
"Áp") chưa có bài vẽ — chỉ phép tính ở gioVangTinh.js có ca (C5); cần chủ quán thử tay (mục báo cáo).

**Ngân sách:** phiếu "Vừa ~700 dòng gồm bài thử". Đo `git diff --shortstat 9588a9a HEAD` (bỏ `client/dist`, `viec/`): 24 file, +917 / −223.
Trong đó bài thử `cong_cu/` +524 (bài mới 63 ca + 7 bài cũ đổi danh sách trắng), code `server/` + `client/src/` +367 / −205 (≈ +160 ròng — tách
thẻ Giờ vàng khỏi Settings.jsx là dời, không thêm). Vượt chủ yếu ở bài thử (63 ca cho 27 mục nghiệm thu + ca soát v1); code chạy thật trong ngân sách.

## Phát hiện (vòng sửa 1)
- **Đối soát:** Q4 + xác nhận tay muộn (C30e) sinh đơn có `flash_discount` mà giờ tạo ĐƠN nằm ngoài khung Giờ vàng (giờ tạo PHIÊN trong khung).
  Đối soát / báo cáo nào lọc "đơn Giờ vàng theo giờ đơn" sẽ thấy lệch — đúng theo Q4 (giá theo giờ tạo phiên), không phải lỗi. NT4 chốt không
  đổi đối soát; ghi để chủ quán biết khi soát số.
- **Topping bán riêng có "giá còn lại":** mức tính theo giá topping TRONG LY (`price`), phần bớt áp sang giá bán riêng (`gia_ban_rieng`) — vd T 7.000,
  giá còn lại 3.000 (bớt 4.000) → bán riêng 5.000 còn 1.000. Luật an toàn chặn khi ≤ 0 (C14). Quyết định cỡ ly 11.12 chỉ nói cỡ; cần chủ quán
  xác nhận cách này cho topping bán riêng (không đụng tiền ngoài ý — giá luôn ≥ 1đ và ≤ giá bán). Màn Cài đặt chỉ hiện giá trong ly.
- **Màn Cài đặt › Giờ vàng:** danh sách món chỉ hiện món có giá > 0 (GioVang.jsx `tai`), nhưng món đã tích mà nay ẩn (giá 0 / ngừng bán) vẫn nằm
  trong `chon`. Dữ liệu cũ có % chung 0 → ô của món ẩn rỗng → bấm Lưu báo "Mỗi món: % giảm từ 1 đến 90" cho món không thấy; gỡ bằng "Áp cho
  các món đã chọn". Bộ đếm "· N món" tính cả món ẩn. Hiếm (dữ liệu cũ % 0 = Giờ vàng cũ không giảm gì); không sửa trong vòng này để không tự bỏ
  tích món của chủ quán khi lưu.

Kiểm sau vòng sửa 1 (HEAD 7624ccd7): `node kiem_tra_truoc_khi_giao.js --day-du` → ĐẾM PASS 243 · FAIL 0 · CẢNH BÁO 2; đột biến 35 · BẮT 35 (đối chứng 63·0).

## Soát độc lập — vòng 2 (`/ra-soat`, agent riêng, chỉ đọc; chép nguyên văn)

Tóm lại: mình chấm KHÔNG ĐẠT. Phần chính đã đúng. Cả 6 lỗi của vòng 1 đều đã sửa thật: mình chạy lại bài thử ở HEAD được 63/63 xanh, và 5 đột biến của vòng sửa 1 đều BẮT. Nhưng chính bản sửa lỗi 1 lại để lỡ một dòng trên đường thu tiền QR. Thêm nữa, thư App và hợp đồng v62 có một câu sai với đơn App, cùng loại với lỗi 2 vòng 1.

```
KHÔNG ĐẠT

LỖI TÌM ĐƯỢC:
1. server/utils/giuCho.js:92 + :103 + :160 — NẶNG theo định nghĩa (đường thu tiền QR → ví), xác suất thấp, sửa 1 dòng — K4 (+ K1 chú thích)
   - Vòng sửa 1 dời `const now = getNow()` lên dòng 92, trước taoDon và trước kiểm PIN.
   - Nhưng `hetGiay = Date.now()/1000 + 600` vẫn ở dòng 103, SAU lần kiểm PIN. hetGiay chính là hạn QR gửi payOS (giuCho.js:160 → payos.js:53 expiredAt).
   - Còn het_han của phiên tính từ `now` (câu INSERT ở giuCho.js:132–133, tham số `now, '+10 minutes'`).
   - Hệ quả: QR payOS sống lâu hơn phiên Δ = thời gian taoDon (chiTinh, nhiều lượt Turso) + bcrypt PIN. Ngay trong C30d, phiên hết 21:09:59 nhưng QR hết 21:10:01.
   - Trước nhánh này: `const now = getNow(), hetGiay = …` cùng một dòng → cùng mốc.
   - Tiền về trong Δ: phiên App vào nhánh vaoViDuoc (thanh-toan.js:212) → tiền vào VÍ, không có đơn. Phiên quầy → chua_khop "tiền về sau khi QR hết hạn" (thanh-toan.js:246).
   - Chú thích dòng 103 "QR (payOS) hết hạn cùng mốc với het_han của phiên" nay SAI.
   - Không bài nào canh: thu_P3.js:204–206 so mỗi bên với ±5 s, không so hai bên BẰNG nhau.
   - Cách vá: tính hetGiay cùng chỗ với now ở dòng 92 (cùng một lần đọc giờ).
2. viec/GIOVANG-1/TRA_LOI_POS_GIOVANG1.md:36–38 + HOP_DONG_API_KH.md "Ghi chú v62" gạch "Mọi phiên trả" — NHẸ (tài liệu gửi App) — K1
   - Thư gửi App viết: "Phiên hết hạn mà tiền đã về, quầy xác nhận tay muộn → đơn tạo ĐÚNG giá… App không cần làm gì thêm: số tiền đã báo là số tiền của đơn". Hợp đồng v62 cũng ghi "kể cả xác nhận tay muộn".
   - Với phiên App thì SAI:
     - xác nhận tay muộn phiên App bị chặn 409 PHIEN_APP_KHONG_TAO_LAI (thanh-toan.js:135–139);
     - tiền về sau hết hạn của phiên App → cộng vào ví, không tạo đơn (thanh-toan.js:212, 248), trừ đơn chỉ thẻ / chỉ nạp (không có Giờ vàng).
   - Vòng 1 lỗi 2 sửa quá tay: câu về phiên QUẦY bị viết như áp cho App. Cần ghi "chỉ phiên quầy; phiên App hết hạn thì tiền vào tài khoản khách".
3. cong_cu/thu_GIOVANG1.js:438–439 (C27b) — NHẸ — K3 (KHUON_LOI 11.11, khuôn BAO-1a)
   - Ca chỉ dò chuỗi: `/cung_muc/` + có "đến " sau "Giờ vàng — giảm". Marker suông qua được, ví dụ đảo điều kiện `cung_muc === true ? 'đến ' : ''` vẫn xanh.
   - Kho đã có khung vẽ (renderToStaticMarkup ở cong_cu/thu_KHODONVI1.js, thu_NHUCAU1.js…).
   - GioVang.jsx (chữ đỏ "không thấp hơn giá bán", nút "Áp") không có bài vẽ nào; trang_thai có ghi CHƯA KIỂM.
4. viec/GIOVANG-1/trang_thai.md mục "CHƯA KIỂM (vòng 1)" — NHẸ — K3
   - Lý do ghi là "vế `taoLuc: now` không bắt được tất định". Thật ra dựng được tất định:
     - móc dotGiam.docDotChay trước khi orders.js nạp, đúng khuôn móc kiemPin ở thu_GIOVANG1.js:66–69;
     - docDotChay chạy ở orders.js:809, nằm giữa giuCho.js:92 và readFlashState ở orders.js:819.
   - Mình đã chạy đột biến X-CHI-BO-TAOLUC (chỉ bỏ `taoLuc: now` ở giuCho.js:94, bản chép trong scratchpad) → SỐNG. Vế này hiện không có phép canh.
5. client/src/pages/BanHang/tinh.js:116–120 + :131 — NHẸ — đơn giản (LUAT §3 "không để code chết")
   - Nhánh "dạng /flash cũ không mon_gia" là code chết: máy chủ luôn trả mon_gia (flashState.js:122), và dist đi chung dịch vụ với server, nên không có cảnh bundle mới gặp server cũ.
   - Gọn hơn: chỉ đọc mon_gia, flashChay = is_flash_now && co_giam. Bỏ ca C15b theo.

NGHI NGỜ:
- flashState.js:105: giaGocTheoKhoa quét cả pos_products mỗi khi Giờ vàng BẬT. Quán bật Giờ vàng hằng ngày thì gần như cả ngày, ở mọi POST /orders, tinh-thu, /menu, màn khách, /flash. Vòng 1 lỗi 4 mới được thu hẹp, chưa hết. Gọn hơn: lọc `IN (khoá)`, hoặc chỉ đọc khi is_flash_now / cần "sắp". Chưa đo trên Turso.
- Δ của lỗi 1 thật cỡ bao nhiêu giây trên Render/Turso: chưa đo. Hạn QR có còn nghĩa khi đồng hồ ngân hàng (`t.luc`) vốn đã lệch máy chủ: chưa rõ.
- uuDaiGvSap (kh/index.js:85) so với đợt ĐANG chạy lúc gọi /menu, không phải đợt lúc Giờ vàng mở. Đợt đổi giữa chừng thì giá báo trước lệch. Thư App đã nói đây chỉ là giá báo trước.
- Hai Phát hiện đã ghi, chờ chủ quán: topping bán riêng với "giá còn lại" (trừ theo giá trong ly); món đã tích nhưng nay bị ẩn ở GioVang.jsx:28.

ĐÃ KIỂM LỖI VÒNG 1 (sửa đúng chưa):
- L1 một mốc: đúng phần giá. giuCho.js:92–94 truyền taoLuc: now; tao_luc, kiemDuHang, capSoHoaDon cùng now. Mình chạy BV-MOC-PHIEN → BẮT C30d. Còn sót hetGiay (lỗi 1 ở trên).
- K4 các chỗ gọi taoDon chiTinh: 4 chỗ + 1 câu INSERT phiên (grep: giuCho.js:94, donApp.js:260, manKhach.js:156, orders.js:1661; INSERT duy nhất ở giuCho.js:132).
  - donApp báo giá → phiên: so tong, lệch trả GIA_DA_DOI (donApp.js:377, 416).
  - manKhach và tinh-thu chỉ để hiện.
  - Đợt giảm lúc nửa đêm: nay theo taoLuc (orders.js:809).
  - Chỗ chưa xử lý: hetGiay (giuCho.js:103).
- L2 chốt muộn: C30e có, xanh. Câu chữ trong thư App và hợp đồng sai sang App (lỗi 2 ở trên).
- L3 trần 500: C2c có. Mình chạy BV-TRAN-MUC → BẮT.
- L4 giá gốc chỉ khi bật: flashState.js:103–105, C1b. Mình chạy BV-GOC-KHI-BAT → BẮT. Hiệu năng: xem NGHI NGỜ.
- L5 hợp đồng: NGAY 2026-12-18; câu mon[]; thu_HOPDONG_KH.js mình chạy ra 225 đạt · 0 hỏng.
- L6 C12: đã bỏ `|| 400` (thu_GIOVANG1.js:295).
- Nghi ngờ vòng 1:
  - ORDER BY: C1c + VS-GOC-THU-TU → BẮT.
  - màn khách mon: C27 + VS-MAN-MON-THEO-KHOA → BẮT.
  - manKhach tomTatPt một lần (manKhach.js:379).
  - giaGioVangQuay dời về client/src/utils/gioVang.js.
  - Lập luận giữ `typeof !== 'string'` ở settings.js:194 là đúng (JSON.parse ép mảng thành chuỗi).

K3: bài thử chạy server thật + libsql + giờ giả, kiểm HÀNH VI (tổng đơn, flash_discount, trường App), không dò marker — trừ C27b, C24 và C26 dò chuỗi tài liệu. Đỏ trên gốc 9588a9a: 4 đạt · 59 hỏng (bang_chung_do.txt:7); C30d còn đỏ cả trên bản phiên 1 (dòng 39).

K5: các luồng đi qua điều kiện mới, theo code đọc lượt này — không thấy luồng nào bị chặn oan:
- lưu 5 khoá kiểu cũ: C3b
- lưu mon_gia rỗng `{}`: docMonGia trả Map rỗng, vẫn qua
- khôi phục từ nhật ký: đi qua cùng cổng PUT /settings; gon() không cắt chữ (nhatKyCaiDat.js:40)
- đơn lấy từ gói 0đ và dòng thẻ / nạp / gift: giaGioVang trả null vì gia 0 hoặc không có khoá món
- đơn ngoài giờ: C19, C30c
- giá còn lại ≥ giá bán: C13, C13b — vẫn có hạng, vẫn có điểm
- phiên quầy chốt tay muộn: C30e
- "mua gói lấy ngay": không đụng (dòng from_package 0đ)

P3/P4: máy chủ tự tra unit_price, bỏ flash_unit_price và don_gia gửi lên (C12, VS-TIN-MAN). Không trường tiền nào tin client.
P1: client/src đổi ở d105544e và 4096a9b5; build ở a540aebc và 4096a9b5. Bundle index-yrVcEpSQ.js có "Áp cho các món đã chọn"; --day-du PASS theo người giao.

NGHIỆM THU: 32/32 mục có bằng chứng · mục thiếu: không có
(Mục NT5 có bằng chứng C26 nhưng nội dung thư sai một câu — lỗi 2. Mục NT1 phần vẽ giao diện mới chỉ khoá phép tính — lỗi 3.)
- NT1 mỗi món % / giá còn lại: C1, C5 · nút Áp: C5 + BV-AP-PT · dữ liệu cũ: C4, C4b, C15b
- NT2 giá món / cỡ ở quầy + App + đơn App: C6, C7, C10, C11, C11b · không cộng hạng: C8 · trùng đợt: C9, C20d · cỡ giữ chênh: C7, C21 · máy chủ tự tính: C12, VS-TIN-MAN
- NT3 uu_dai_gv_sap: C17, C20a–e · PHIEN_BAN: C24 + thu_HOPDONG 225·0 · /gio-vang gia_mon: C22 · hết hàng: C23
- NT4: C25 · NT5: C26
- 9 ca số tay: C6, C7, C8, C9, C17, C18, C19, C4, C12 · đột biến mỗi vế: 35 cái (mình chạy lại 5/5 BẮT, đối chứng 63·0)
- Chat: Q1 (C27, C27b, C28, C29) · Q2 (C4 + C10b giá lẻ tính tay 10.533) · Q3 (C21) · Q4 (C30 + BV-PHIEN-TAO) · ca 20:59/21:09 (C30b) · luật an toàn (C13/13b/13c/14 + thư App §3) · PHIEN_BAN 62 · 096 để trống (trang_thai.md:87)

CHƯA SOÁT ĐƯỢC:
- Không chạy npm test toàn bộ, --day-du, `tu_chay/cong.js`. Dựa vào PASS 243 người giao báo.
- Đột biến: chỉ chạy 5/35 của nhánh + 1 đột biến tự viết (X-CHI-BO-TAOLUC → SỐNG).
- Không đo Δ thật của lỗi 1 trên Render/Turso. Không biết payOS xử lý expiredAt chặt tới đâu.
- Không xem giao diện trên điện thoại. Không soát bảo mật — đó là việc riêng (8b).

BÀI HỌC:
- KHOÁ:
  - ca so expiredAt QR == het_han phiên BẰNG nhau (không ±5 s) cho mọi đường taoPhien
  - móc docDotChay để canh tất định vế `taoLuc: now`
  - bài VẼ (renderToStaticMarkup) cho TrangRanh "giảm đến" và GioVang.jsx (chữ đỏ, nút Áp) thay cho dò chuỗi
- NGUYÊN TẮC (KHUON_LOI):
  - K4: dời một câu đọc giờ / mốc → grep trong cùng hàm mọi biến và mọi chú thích hứa "cùng mốc với" (hetGiay, het_han, tao_luc) và dời CÙNG.
  - K1: thư / hợp đồng gửi App chỉ khẳng định luồng của App. Câu về luồng quầy phải ghi rõ "chỉ phiên quầy", và grep cổng chặn theo kênh (laPhienApp, PHIEN_APP_KHONG_TAO_LAI) trước khi viết.
  - K3: ghi "không dựng được tất định" chỉ sau khi đã thử móc mọi hàm module nằm giữa hai lần đọc giờ.
```

## Vòng sửa 2 (sau soát v2) — 18.12.2026
| Lỗi soát v2 | Đã làm | Bằng chứng |
|---|---|---|
| 1 hạn QR lệch phiên (NẶNG theo định nghĩa) | `server/utils/giuCho.js` taoPhien: `hetGiay` dựng TỪ CHÍNH `now` (`Date.parse(now + '+07:00')` + 10 phút) ngay dòng sau `const now = getNow()` — MỘT lần đọc giờ cho giá phiên, `tao_luc`, `het_han` và hạn QR; chú thích sai cũ đã xoá | C30g (so BẰNG, không ±) · BV-HET-GIAY BẮT |
| 2 thư App / hợp đồng nói quá sang App | v62 + thư mục 4: tiền về TRONG HẠN phiên giữ giá đã báo; phiên App hết hạn → tiền vào tài khoản, không đơn (thanh-toan.js `PHIEN_APP_KHONG_TAO_LAI`, `vaoViDuoc`); chỉ phiên QUẦY xác nhận tay muộn | `thu_HOPDONG_KH.js` 225·0 · C26 |
| 3 C27b dò chuỗi | C27b VẼ THẬT TrangRanh.jsx (esbuild + renderToStaticMarkup, khuôn thu_KHODONVI1.js T13j): khác mức → "giảm đến 50%", cùng mức → "giảm 20%" | BV-TRANG-RANH · VS-TRANG-RANH-DAO (đảo điều kiện) BẮT |
| 4 `taoLuc: now` chưa có phép canh | móc `dotGiam.docDotChay` (chạy trong taoDon, giữa lúc đọc `now` và readFlashState) đổi đồng hồ → C30f tất định; xoá câu CHƯA KIỂM sai của vòng 1 | VS-CHI-BO-TAOLUC BẮT |
| 5 code chết tinh.js (NHẸ) | **KHÔNG áp.** Đã thử xoá nhánh /flash cũ → `--day-du` đỏ ở bài cũ `thu_BH1.js` D11 (tinhGio với `{ is_flash_now, percent, product_keys }`, không mon_gia). Bài cũ của chủ quán khoá dạng đó; đổi bài cũ chỉ để dọn code không thuộc §6.7 / §6.8 (hành vi chưa được duyệt đổi) → trả `tinh.js` về đúng bản vòng 1 (bundle lại ra đúng `index-yrVcEpSQ.js` như vòng 1), giữ C15b | `thu_BH1.js` 74·0 · C15 · C15b · VS-QUAY-PT-CHUNG BẮT |

**Sửa câu cũ (K1):** dòng "CHƯA KIỂM (vòng 1) … `taoLuc: now` không bắt được tất định" ở mục Vòng sửa 1 là SAI — đã dựng được (C30f). Giữ dòng cũ
để đối chiếu, dòng này thay nó.

**Nghi ngờ soát v2 — không sửa trong vòng này, có lý do:**
- Quét cả `pos_products` khi Giờ vàng BẬT: một câu SELECT ba cột, không lọc — chưa đo trên Turso. Lọc `IN (khoá)` thêm code dựng tham số; để chủ
  quán quyết nếu thấy chậm (Phát hiện).
- `uu_dai_gv_sap` so với đợt đang chạy lúc gọi /menu — thư App đã ghi đây chỉ là giá báo trước; đặt đơn luôn tính lại ở máy chủ.

## Phát hiện (vòng sửa 2)
- **Hiệu năng (chưa đo):** khi Giờ vàng bật, `readFlashState` đọc giá gốc mọi món (`flashState.js` giaGocTheoKhoa) ở mỗi đơn / tính thử / menu /
  màn khách. Nếu Render → Turso thấy chậm: đổi sang `WHERE … IN (khoá đã tích)` hoặc chỉ đọc khi đang chạy / sắp chạy.
- **Bài thử khung giờ QR:** `thu_P3.js` A1 so hạn phiên ±5 s, không so hạn QR = hạn phiên; nay C30g của GIOVANG-1 khoá điều này cho đường `taoPhien`.

Kiểm sau vòng sửa 2: `thu_GIOVANG1.js` 65 đạt · 0 hỏng; GỐC 9588a9a 4 đạt · 61 hỏng; đột biến 38/38 BẮT (chạy đủ khi bài 64 ca; sau khi trả
tinh.js + thêm lại C15b chạy lại VS-QUAY-PT-CHUNG → BẮT, đối chứng 65·0 — các đột biến khác không đụng tinh.js / C15b); `thu_HOPDONG_KH.js` 225·0;
`thu_BH1.js` 74·0. Lần `--day-du` đầu của vòng 2 (khi đã xoá nhánh cũ): PASS 242 · FAIL 1 (thu_BH1 D11) → dẫn tới quyết định không áp lỗi 5.
`node kiem_tra_truoc_khi_giao.js --day-du` ở HEAD 485fe94b (sau khi trả tinh.js): ĐẾM PASS 243 · FAIL 0 · CẢNH BÁO 2.

## Soát độc lập — vòng 3 (`/ra-soat`, agent riêng, chỉ đọc; chép nguyên văn)

Tóm lại: mình chấm KHÔNG ĐẠT, nhưng chỉ còn lỗi NHẸ. Không lỗi nào đụng tiền, điểm, ví, bảo mật, không có file ngoài Phạm vi. Vì vậy theo LUAT §6.5, việc này đi tiếp bằng vòng sửa 4 do chat làm, không cần hỏi chủ quán.

Bốn lỗi vòng 2 đã sửa đúng, mình đã chạy lại và kiểm cả 4. Lý do không áp lỗi 5 mình thấy chấp nhận được. Mình tự viết 10 đột biến thì 3 cái SỐNG. Cái đầu lộ một bài thử còn thiếu, cái thứ hai lộ một vế của cổng lưu chưa có ca thử kèm một câu giải thích sai với code. Cái thứ ba (X-TRU-NOCHECK) chỉ là đột biến tương đương, không phải lỗ.

```
KHÔNG ĐẠT  (chỉ còn lỗi NHẸ → đủ điều kiện vòng sửa 4 theo LUAT §6.5)

LỖI TÌM ĐƯỢC:
1. client/src/pages/CaiDat/GioVang.jsx (cả file; nhánh chữ đỏ dòng 108, nút "Áp" dòng 80) — NHẸ — K3 (KHUÔN_LỖI 11.11 / BAO-1a)
   - Thành phần giao diện MỚI nhưng không có bài vẽ nào. Mình chạy đột biến X-GV-NULL (thêm `return null;` đầu hàm GioVang, bản chép thật,
     dùng ban_sao của dot_bien.py) → SỐNG, thu_GIOVANG1.js xanh trọn 65/65.
   - Chỉ có hai bài dò chuỗi: thu_GIAODIEN5.js:232 E2c và thu_HANCHO1 M4.
   - Soát v2 lỗi 3 nêu đích danh cả TrangRanh lẫn GioVang.jsx. Bảng "Vòng sửa 2" (trang_thai.md:347) chỉ sửa TrangRanh. Phần GioVang không sửa,
     cũng không ghi lý do mới; chỉ còn câu CHƯA KIỂM cũ ở trang_thai.md:218–219.
   - Khung vẽ đã có ngay trong bài: veTrang ở thu_GIOVANG1.js:451–462. Cách vá: ca vẽ GioVang.jsx (giả api.get) kiểm hai điều — giá còn lại ≥ giá bán
     thì hiện chữ "không thấp hơn giá bán"; bấm Áp thì giá sau đổi — kèm đột biến "luôn trả null".
2. server/routes/settings.js:194 vế `typeof settings.flash_mon_gia !== 'string'` + trang_thai.md:214–215 — NHẸ — K3 + K1
   - Vế này không có ca nào: đột biến X-TYPEOF (xoá riêng vế này) → SỐNG. C2b "mảng" ở thu_GIOVANG1.js:205 gửi CHUỖI '[]', không phải mảng thật.
     KHUÔN_LỖI 11.11 (VI-ME-1): chặn ở máy chủ phải có đột biến cho từng vế. BV-KIEM-LUU xoá cả điều kiện nên không đếm cho vế này.
   - Lý do "giữ" ghi ở trang_thai.md:215 sai với code. Câu đó viết: "mảng sẽ lọt cổng và ghi vào CSDL dạng không phải chuỗi". Thật ra mọi giá trị đều
     ghi qua `String(value)` (settings.js:339). Mảng một phần tử `['{"a_1":{"pt":20}}']` sẽ ghi ra đúng chuỗi JSON hợp lệ, không phải "dạng không
     phải chuỗi". Soát v2 cũng chấp nhận nhầm câu này (trang_thai.md:299).
   - Cách vá: sửa câu lý do, rồi hoặc bỏ vế (nó thừa), hoặc giữ vế và thêm ca gửi mảng thật → 400.
3. viec/GIOVANG-1/bang_chung_do.txt:65–67 mục "Bộ kiểm" — NHẸ — K1 (KHUÔN_LỖI 11.11 "sau mỗi vòng sửa cập nhật lại MỌI số")
   - Còn số cũ: "--day-du HEAD 953fe4d", "TỔNG 30 đột biến · BẮT 30", đối chứng 58·0.
   - Số hiện tại: 38 đột biến, đối chứng 65·0, --day-du ở 485fe94b. trang_thai.md:364–367 đã ghi đúng số này, bằng chứng thì chưa.

KIỂM LỖI VÒNG 2 (đã sửa đúng chưa):
- Lỗi 1 (hạn QR): ĐÚNG.
  - Code: giuCho.js:93–94 dựng hetGiay từ chính `now`, cùng mốc với het_han (INSERT giuCho.js:132–133, `now, '+10 minutes'`); hetGiay đưa vào
    taoQr ở giuCho.js:161 → payos.js:53 expiredAt.
  - grep `hetGiay|Date.now()` ở giuCho, thanh-toan, payos, congQr, donApp: chỉ còn một chỗ dựng hạn QR. donApp.js:119 là hạn lượt đặt, không liên quan.
  - Mình chạy BV-HET-GIAY → BẮT C30g. Đột biến riêng X-QR-Z (đổi '+07:00' thành 'Z') → BẮT C30g.
- Lỗi 2 (thư App / hợp đồng): ĐÚNG.
  - HOP_DONG v62 và thư mục 4 nay ghi: phiên App hết hạn thì tiền vào tài khoản; chỉ phiên quầy được xác nhận tay muộn.
  - Khớp code: thanh-toan.js:136–138 (PHIEN_APP_KHONG_TAO_LAI), :212 (vaoViDuoc), :242–244.
- Lỗi 3 (C27b vẽ thật): ĐÚNG cho TrangRanh (thu_GIOVANG1.js:451–466). VS-TRANG-RANH-DAO → BẮT. Phần GioVang.jsx thì chưa: xem lỗi 1 ở trên.
- Lỗi 4 (vế taoLuc): ĐÚNG. C30f móc docDotChay. VS-CHI-BO-TAOLUC → BẮT.
- Lỗi 5 (không áp): lý do CHẤP NHẬN ĐƯỢC.
  - Đúng: thu_BH1.js:118–122 D11 dựng /flash dạng cũ `{ is_flash_now, percent, product_keys }`, không có mon_gia. Bỏ nhánh cũ ở tinh.js:119 thì D11
    đỏ thật (cờ flashChay ở tinh.js:131 thành false).
  - Lập luận "không thuộc §6.8" chưa chặt: dạng /flash đổi là theo kế hoạch đã duyệt (Phần 2). Nhưng nếu dựng lại D11 theo đúng /flash thật hôm nay
    (vẫn còn percent + product_keys), bài vẫn XANH trên gốc — rơi vào "## Bài thử cũ sửa" (LUAT §6.9), phải nêu tên. Nên giữ nguyên là lựa chọn
    an toàn. Nhánh cũ vô hại.
  - Đã xác nhận client không đổi gì từ a33e3ba6 (`git diff --stat` rỗng phần client), dist vẫn là index-yrVcEpSQ.js.
  - Đề xuất ghi Phát hiện: nhánh dạng cũ ở tinh.js:116–120 và C15b (thu_GIOVANG1.js:342) đang khoá một đường mà máy chủ không còn trả
    (flash.js:18 luôn trả mon_gia). Dọn cùng D11 ở một việc sau.

NGHI NGỜ:
- Q4 + đổi cấu hình giữa chừng. Chủ quán đổi mức / tắt Giờ vàng trong 10 phút phiên đang chờ: lúc chốt, orders.js:819 đọc cấu hình HIỆN TẠI theo giờ
  tạo phiên → tổng lệch → 400 ở orders.js:1102 → phiên lỗi dù khách đã trả. Đây là khuôn có sẵn với mọi lần đổi giá / đổi đợt, không do việc này sinh
  ra. Nhưng câu trong thư App "vẫn giữ giá đã báo" (TRA_LOI_POS_GIOVANG1.md:37–38) chỉ đúng khi cấu hình không đổi. Nên ghi một dòng Phát hiện.
- giaGocTheoKhoa (flashState.js:62–66) quét cả pos_products mỗi lần Giờ vàng BẬT, ở mọi đơn / tinh-thu / menu / màn khách. Chưa đo trên Turso;
  đã ghi Phát hiện.
- X-TRU-NOCHECK SỐNG: đổi `tru: g > r.gia ? …` thành `g != null ? …` (flashState.js:109) xanh vì giaGioVang / giaGioVangQuay / ptMuc đều chặn
  tru > 0. Đây là đột biến tương đương, không phải lỗ; chỉ khác ở GET /flash, sẽ hiện `tru` âm.

K1 (khẳng định không căn cứ): ngoài lỗi 2 và 3 ở trên, các câu của vòng 2 mình đối chiếu đều đúng code:
- C30g so BẰNG thật (thu_GIOVANG1.js:541–543).
- "bundle lại ra đúng index-yrVcEpSQ.js" — xác nhận qua `git log -- client/dist` và ls.
- Hợp đồng v62 khớp kh/index.js:195–206 (gia_mon, phan_tram = cao nhất, mon[] = product_keys) và :229–231 (sap). Ví dụ số trong thư (B Lớn
  35.000 → 25.000, pt 29) tính tay đúng.

K4: grep `.percent|product_keys|flash_percent|readFlashState|is_flash_now` trên server/ + client/src → 22 chỗ, đã xem hết:
- Cổng "có Giờ vàng" đều đã sang co_giam: orders.js:820, kh/index.js:191, manKhach.js:378.
- Các chỗ hiện %: tomTatPt ở kh/index.js:203 và :288, luat/gioVang.js:16, manKhach.js:379.
- thong_bao/mo.js:29 chỉ đọc enabled / end, không cần đổi. database.js:1299 là giá trị mặc định.
- tinh.js:119 là nhánh cũ (lỗi 5). gioVangTinh.js đọc percent làm "% chung" — đúng ý.
- Chỗ đọc flash_unit_price / flash_discount chỉ đọc số đã ghi: orders.js:914, :1270, :1513; donApp.js:287, :571, :573.
- Mình chạy thêm 5 đột biến lên các cổng song song này, cả 5 BẮT: X-BAT-SOMUC, X-MAN-DANGCHAY, X-UUDAI-NOGATE, X-GV-PHANTRAM, X-TINH-FLASHCHAY.
- Không còn chỗ nào chưa xử lý, trừ lỗi 2 (vế typeof).

K5 — luồng hợp lệ đi qua điều kiện mới, không thấy luồng nào bị chặn oan:
- lưu kiểu cũ 5 khoá (C3b)
- lưu `{}`
- khôi phục từ nhật ký (đi qua cùng cổng settings.js:194)
- đơn ngoài giờ (C19, C30c)
- giá còn lại ≥ giá bán → vẫn được hạng và điểm (C13, C25)
- phiên quầy chốt tay muộn (C30e)
- dòng thẻ / nạp / gift: không có khoá món nên giaGioVang trả null. Gói thì quầy đang tạm ngưng (orders.js:220–221).
- X-APPLIED-TRUE → BẮT C13: chứng tỏ luồng "không dính Giờ vàng thì vẫn có hạng" có ca canh.

Đường tiền (P3/P4): không trường tiền nào tin client.
- unit_price máy chủ tự tra (VS-TIN-MAN BẮT C12). flash_unit_price chỉ gán ở orders.js:828.
- flash_discount = Σ dòng (orders.js:829), khớp các chỗ đọc. Mức Giờ vàng đọc từ pos_settings, không từ thân yêu cầu.

P1: client/src không đổi từ a33e3ba6. dist index-yrVcEpSQ.js là bản build từ tinh.js vòng 1; --day-du (so băm) PASS 243 ở 485fe94b, và
485fe94b..HEAD chỉ đổi 2 file trong viec/.

Đơn giản (mục 8):
- tinh.js:116–120 + C15b: nhánh dạng cũ là code chết, giữ vì D11 (xem lỗi 5) → ghi Phát hiện để dọn chung.
- settings.js:194: vế typeof hoặc bỏ, hoặc khoá bằng ca (lỗi 2).
- flashState.js:62–66: nên lọc theo khoá đã tích thay vì quét cả bảng — chờ đo.
- Ngân sách vượt (+917 / −223 so với "Vừa ~700"); đã giải trình ở trang_thai.md:221–223 (phần lớn là bài thử).
- Đối soát: NT4 chủ quán chốt "không đổi đối soát"; Phát hiện về đơn chốt muộn mang flash_discount đã ghi (trang_thai.md:226–228). Không thiếu quy tắc.

NGHIỆM THU: 35/35 mục có bằng chứng · mục thiếu: không có
- NT1 (4 mục): mức từng món C1 · topping C5 / C10 · nút Áp C5 + BV-AP-PT (chỉ phép tính; phần vẽ chưa có — lỗi 1) · dữ liệu cũ C4, C4b
- NT2 (5 mục): giá món / cỡ quầy + App + đơn App C6, C7, C11, C11b, C15 · không cộng hạng C8 · trùng đợt C9, C20d · cỡ giữ chênh C7, C21 ·
  máy chủ tự tính, một hàm C12 + VS-TIN-MAN
- NT3 (4 mục): uu_dai_gv_sap C17, C20a–e · PHIEN_BAN 62 C24 · /gio-vang gia_mon C22 · hết hàng C23
- NT4 C25 · NT5 C26
- 9 ca số tay: C6 · C7 · C8 · C9 · C17 · C18 · C19 · C4 · C12
- Đột biến mỗi vế: 38 (mình chạy lại 4 cái của vòng 2: BẮT 4/4, đối chứng 65·0)
- Chat (10 mục): Q1 (C22 / C27 / C27b / C28 X hai chữ số ≤ 32 ký tự / C29) · Q2 (C4 giá chẵn trăm + C10b giá lẻ, tính tay 10.533) · Q3 C21 ·
  Q4 C30 + BV-PHIEN-TAO · ca 20:59 / 21:09 C30b · luật an toàn C13 / C13b / C13c / C14 + thư §3 · PHIEN_BAN 62 · 096 để trống (trang_thai.md:88) ·
  TrangRanh chỉ đổi 1 dòng (diff) · tin tự báo không sửa mẫu (luat/gioVang.js:16)
- Mình tự chạy: thu_GIOVANG1.js ở HEAD → 65 đạt · 0 hỏng; `--goc 9588a9a` → 4 đạt · 61 hỏng (khớp bang_chung_do).

CHƯA SOÁT ĐƯỢC:
- Không chạy lại --day-du, npm test toàn bộ, thu_HOPDONG_KH.js, thu_BH1.js — dựa vào số người giao báo (PASS 243 ở 485fe94b).
- Đột biến: chỉ chạy lại 4/38 của nhánh, cộng 10 đột biến tự viết (scratchpad, bản chép thật qua ban_sao): 7 BẮT · 3 SỐNG (X-TYPEOF, X-GV-NULL,
  X-TRU-NOCHECK tương đương).
- `node tu_chay/cong.js tinh . 7cc0b74^ HEAD viec/GIOVANG-1` đỏ đúng ở A19 / A20: chưa có HEAD ĐÃ KIỂM, chưa soát bảo mật (bước 8b) — bình thường ở
  bước này. Chưa chạy `cong.js chay`.
- Không đo được: thời gian truy vấn quét bảng trên Turso, payOS xử lý expiredAt chặt tới đâu, giao diện trên điện thoại.
- Không soát bảo mật (việc riêng 8b, phiếu ghi "có").

BÀI HỌC:
- KHOÁ:
  - ca VẼ GioVang.jsx (chữ đỏ "không thấp hơn giá bán", nút Áp) + đột biến "luôn trả null"
  - ca gửi flash_mon_gia là MẢNG THẬT (không phải chuỗi '[]') nếu giữ vế typeof
- NGUYÊN TẮC (KHUÔN_LỖI):
  - K4 / K3: soát nêu N chỗ trong một lỗi (TrangRanh + GioVang) → bảng vòng sửa phải có MỘT dòng cho mỗi chỗ: sửa, hoặc lý do không sửa. Sửa một
    chỗ rồi im lặng chỗ kia là sửa nửa vời.
  - K1: lý do "giữ code" phải dẫn dòng code đã đọc. "Ghi vào CSDL dạng không phải chuỗi" sai vì settings.js:339 ép String(); grep đường ghi trước
    khi viết lý do. Người soát vòng sau cũng phải đọc lại, không chép lập luận của vòng trước.
  - K1: sau mỗi vòng sửa, cập nhật cả mục "Bộ kiểm" của bang_chung_do.txt, không chỉ trang_thai.md.
```

## Vòng sửa 4 (sau soát v3 — chỉ lỗi NHẸ, LUAT §6.5: chat soát thay, không gọi agent soát nữa) — 18.12.2026
| Lỗi soát v3 | Đã làm | Bằng chứng |
|---|---|---|
| 1 GioVang.jsx không có bài vẽ | Tách phần vẽ thành `BangGioVang` (export có tên, nhận `st, setSt, mon, trangThai, loi, dangLuu, luu`) khỏi phần tải / lưu của `GioVang` — hành vi không đổi; build `dist`. Ca C5c VẼ THẬT (khung `veJsx` chung, gom từ C27b): chữ đỏ "không thấp hơn giá bán 30.000đ", B 24.000đ, sau Áp 50 % → hai món 15.000đ, hết chữ đỏ, có nút Áp | C5c (đỏ trên code vòng 2: "Element type is invalid") · BV-VE-THE-GV ("luôn trả null") · VS-CHU-DO-GV (`>=` → `>`) BẮT |
| 2 vế typeof không có ca + lý do sai | Giữ vế; sửa câu lý do ở mục Vòng sửa 1 (ghi rõ chỗ sai: settings.js:339 ép `String()`); ca C2d gửi MẢNG thật → 400 | C2d · VS-BO-TYPEOF BẮT |
| 3 bang_chung_do.txt "Bộ kiểm" số cũ | Cập nhật mục Bộ kiểm: --day-du + đột biến ở HEAD vòng 4, kèm dãy số các lần trước | bang_chung_do.txt |

Soát v3 lỗi 1 nói "bấm Áp thì giá sau đổi": vẽ tĩnh (renderToStaticMarkup) không bấm được — C5c vẽ trạng thái SAU phép `apPtChung` (phép nút Áp gọi,
GioVang.jsx `onClick={() => setSt(apPtChung(st, st.ptChung))}`); dây nối nút → phép tính chưa có ca → **CHƯA KIỂM**, chủ quán thử tay (mục báo cáo).

**Phát hiện (vòng sửa 4, từ soát v3):**
- Nhánh dạng /flash cũ ở `client/src/pages/BanHang/tinh.js` (mucGioVang, flashChay) + ca C15b khoá đường máy chủ không còn trả (`/flash` luôn có
  `mon_gia`). Dọn chung với bài cũ `thu_BH1.js` D11 / D12 ở một việc sau (cần `## Bài thử cũ sửa`, LUAT §6.9).
- Q4 + đổi cấu hình GIỮA phiên: chủ quán đổi mức / tắt Giờ vàng trong 10 phút phiên chờ → lúc chốt `orders.js` đọc cấu hình HIỆN TẠI theo giờ tạo
  phiên → tổng lệch → 400 (orders.js "không khớp tổng đơn hàng thật") → phiên lỗi dù khách đã trả. Khuôn có sẵn với mọi lần đổi giá / đổi đợt, không do
  việc này sinh; câu "vẫn giữ giá đã báo" trong thư App đúng khi cấu hình không đổi giữa phiên. Đề xuất việc sau: lưu giá phiên / so theo bản chụp.

SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật

`/soat-bao-mat GIOVANG-1` — 18.12.2026, HEAD fae0cfe4, mốc 7cc0b74^ (cả nhánh). Bước 2: một subagent độc lập, chỉ đọc. Số lỗ hổng trước lọc: 0 ·
sau lọc: 0 (bước 2 không tìm được gì → không cần bước 3 lọc báo nhầm). Báo cáo chép nguyên văn:

Không tìm thấy lỗ hổng.

Mình đã soát cả nhánh `viec/GIOVANG-1` (`git diff 7cc0b74^ HEAD`, HEAD fae0cfe4, 33 commit) và không thấy lỗ hổng bảo mật nào mới mà mình tin trên 80%. Mình chỉ đọc, không sửa file, không chạy script.

### Đã soát (mỗi file mã chạy thật một dòng)

- **server/routes/settings.js:161-196** — `PUT /settings`: cổng quyền của `flash_mon_gia` giống mọi khoá `flash_*` khác: `authenticate` + `checkPermission('manage_settings')` + chỉ role owner/manager (dòng 170). Khoá mới được kiểm `typeof === 'string'` và `docMonGia(..., true)`; có một mục sai thì trả 400 `CAI_DAT_KHONG_HOP_LE` và không ghi gì. Không mở đường ghi mới cho người ít quyền hơn.
- **server/utils/flashState.js:31-72, 98-110** — `docMonGia` gọi `JSON.parse` rồi chuyển sang `Map` (qua `Object.entries`). `mon_gia` đọc ra được dựng bằng `Object.create(null)`, khoá lấy từ `productKeys`. Vì vậy khoá `__proto__` hay `constructor` không chạm được `Object.prototype`, nên không có prototype pollution. `chuanMuc` nhận đúng một trường: `pt` nguyên 1–90, hoặc `gia` nguyên ≥ 1. Đường đọc (`chat=false`) bỏ qua mục hỏng. `giaGocTheoKhoa` là câu SQL cố định, không ghép chuỗi.
- **server/utils/giaHang.js:29-52** — `giaGioVang` chỉ trả giá khi giá lớn hơn 0 và nhỏ hơn giá dòng, nên không ra giá âm hay 0đ. `chonGioVang` vẫn giữ luật đợt / hạng như cũ.
- **server/routes/orders.js:809-834** (đường giá đơn F2) — mọi đầu vào của giá Giờ vàng đều do máy chủ tự lấy:
  - `unit_price` tra từ CSDL qua `coLy.traCo` / `giaBanRieng` (dòng 527-547).
  - `sx_product_type` / `sx_product_id` lấy từ dòng `product` (dòng 548-549).
  - `mucCua` tra trên `mon_gia` không có prototype.
  - Khách không gửi được số nào vào phép tính. Lỗi đọc flash thì bỏ giảm (đơn vẫn chạy), như cũ.
- **Mốc giờ phiên `phien?.taoLuc`** (orders.js:819) — chỉ do máy chủ truyền:
  - `giuCho.js:96` dùng `taoLuc: now = getNow()`.
  - `giuCho.js:200` dùng `phien.tao_luc` từ CSDL.
  - `manKhach.js:146/156` dùng `phien.tao_luc` từ CSDL.
  - Không có đường nào lấy mốc này từ thân hay tham số yêu cầu. Khách không lùi hay đẩy giờ để ăn Giờ vàng được.
- **server/utils/giuCho.js:90-105** — chỉ dời `now` / `hetGiay` lên trước lần kiểm PIN. `hetGiay` giờ tính từ `Date.parse(now + '+07:00')`. Kiểm PIN, khoá giao dịch và chống gửi trùng không đổi.
- **server/routes/kh/index.js** — `/menu` (`uu_dai_gv_sap`), `/gio-vang` (`gia_mon`), `/quang-cao`:
  - Dữ liệu trả ra chỉ gồm giá bán, % giảm, mã món (đã công khai sẵn qua `mon` và `ma`) và giờ mở. Không có giá vốn, không có dữ liệu khách.
  - `uu_dai_gv_sap` chỉ tính cho khách thường (`tiLe: 0`), không đọc gì của khách khác.
  - Chuỗi `chu_dai` chỉ ghép số (`tomTatPt`) với giờ.
  - Giá App hiện chỉ để xem; đơn App vẫn đi đường `taoDon`, máy chủ tự tính lại.
- **server/thong_bao/luat/gioVang.js:16** — chỉ đổi `{phan_tram}` thành % cao nhất (một con số).
- **server/utils/manKhach.js:378-386** — màn khách nhận `phan_tram`, `cung_muc` và tên món đang giảm. Không có dữ liệu khách.
- **server/utils/nhatKyCaiDat.js:88** — chỉ thêm nhãn tiếng Việt cho khoá. Giá trị `flash_mon_gia` không phải bí mật.
- **client/src/** (`BanHang/tinh.js`, `CaiDat/GioVang.jsx`, `CaiDat/gioVangTinh.js`, `ManKhach/TrangRanh.jsx`, `Settings.jsx`, `utils/gioVang.js`):
  - Không có `dangerouslySetInnerHTML`, `innerHTML`, `eval` hay `fetch` trần (đã grep trên diff).
  - Phép tính ở quầy chỉ để hiện. `thanLuu` dựng thân yêu cầu, máy chủ kiểm lại.
  - Đối tượng `chon` / `monGia` phía client có khoá từ dữ liệu do quản lý cài. Không có đường nào để người ngoài đưa khoá vào.

### Ghi chú (không phải lỗ hổng)

- Mức `{ gia }` (giá còn lại) không có trần dưới ngoài ≥ 1đ. Một quản lý có quyền `manage_settings` vẫn đặt được giá Giờ vàng rất thấp. Đây là chủ ý nghiệp vụ, đúng quyền đã có, không phải leo thang quyền.

### Chưa kiểm

- Không chạy bài thử hay script nào; kết luận dựa trên đọc code.
- Không đọc `routes/flash.js` ngoài dòng khai báo route: GET `/api/pos/flash` có `authenticate` (flash.js:16). Phần thân không nằm trong diff.
- Không soát `HOP_DONG_API_KH.md` (tài liệu, bị loại trừ).

SOÁT BẢO MẬT: ĐẠT

## Báo cáo 7 mục (CLAUDE.md §7) — 18.12.2026

```
VIỆC:        GIOVANG-1 — Giờ vàng mức RIÊNG từng món (% hoặc giá còn lại) + App thấy giá Giờ vàng TRƯỚC giờ (uu_dai_gv_sap)
ĐÃ SỬA:      server/utils/giaHang.js:34 giaGioVang (MỘT hàm giá: % / giá còn lại, cỡ giữ chênh, luật an toàn 0 < g < giá) · :45 chonGioVang (trùng đợt lấy giá thấp hơn)
             server/utils/flashState.js:42 docMonGia (kiểm khoá flash_mon_gia, ≤ 500 mục) · :59 dungDuoc · :123 co_giam (MỘT vị từ) · :130 tomTatPt (Q1 % cao nhất);
               giá gốc chỉ đọc khi Giờ vàng bật, bản đang bán đè bản đã tắt
             server/routes/orders.js:819 readFlashState theo phien.taoLuc (Q4) · :829 giảm cộng THEO DÒNG (Q2), không cộng hạng
             server/utils/giuCho.js:92–96 MỘT mốc now cho giá phiên, tao_luc, het_han, hạn QR (:94), truyền taoLuc
             server/routes/settings.js:194 cổng lưu flash_mon_gia → 400 CAI_DAT_KHONG_HOP_LE
             server/routes/kh/index.js:83 uuDaiGvSap · :93/:97 uu_dai_gv_sap (món + co[], Q3) · :204 gia_mon · :289 dải quảng cáo "tới −X%"
             server/utils/manKhach.js:379 (màn khách % cao nhất, cung_muc, chỉ món giảm thật) · server/thong_bao/luat/gioVang.js · nhatKyCaiDat.js nhãn
             client/src/pages/CaiDat/GioVang.jsx (thẻ mới, tách khỏi Settings.jsx; :47 BangGioVang) · gioVangTinh.js · utils/gioVang.js ·
               BanHang/tinh.js mucGioVang · ManKhach/TrangRanh.jsx "giảm đến" · client/dist build lại
             HOP_DONG_API_KH.md PHIEN_BAN 62 + Ghi chú v62 · viec/GIOVANG-1/TRA_LOI_POS_GIOVANG1.md (thư App)
BÀI THỬ:     cong_cu/thu_GIOVANG1.js 67 ca. GỐC 9588a9a → 4 đạt · 63 hỏng (đỏ ở mọi nhóm NT1–NT5, Q1–Q4, luật an toàn); HEAD → 67 đạt · 0 hỏng.
             Đột biến viec/GIOVANG-1/dot_bien.py: 41/41 BẮT, đối chứng 67·0. 7 bài cũ đổi danh sách trắng (§6.7/§6.8) đỏ trên gốc đúng 1 ca, xanh HEAD.
             node kiem_tra_truoc_khi_giao.js --day-du (a36f3487): PASS 243 · FAIL 0 · CẢNH BÁO 2. thu_HOPDONG_KH.js 225·0.
ĐÃ RÀ K4:    grep ".percent|product_keys|flash_percent|readFlashState|is_flash_now" server/ + client/src → 22 chỗ, mọi cổng "có Giờ vàng" sang co_giam,
             mọi chỗ hiện % sang tomTatPt; grep "taoDon(…chiTinh" → 4 chỗ + 1 INSERT phiên (giuCho) — mốc phiên ở một chỗ; grep "hetGiay|Date.now()" → 1 chỗ hạn QR.
CHƯA KIỂM:   - Giao diện trên điện thoại / máy quầy thật: dây nối nút "Áp cho các món đã chọn" → phép tính (vẽ tĩnh không bấm được; phép tính có ca C5).
             - Thời gian truy vấn giá gốc (quét pos_products khi Giờ vàng bật) trên Render → Turso: chưa đo.
             - payOS xử lý expiredAt chặt tới đâu; Δ thật giữa hai lần đọc giờ trên Render: không đo được (đã bỏ hẳn Δ bằng một mốc).
             - Q4 khi chủ quán đổi mức GIỮA phiên đang chờ: chốt sẽ lệch tổng → 400 (khuôn có sẵn, ghi Phát hiện, không vá ở việc này).
             - App KH thật (kho khác) chưa đọc trường mới — thư TRA_LOI_POS_GIOVANG1.md gửi qua chủ quán.
GIT:         fae0cfe4 GIOVANG-1: vòng sửa 4 — ghi hồ sơ, bằng chứng 67 ca, đột biến 41/41
             a36f3487 GIOVANG-1: soát v3 — tách BangGioVang (phần vẽ) khỏi phần tải / lưu của GioVang.jsx để vẽ thật được; build dist; đột biến BV-VE-THE-GV, VS-CHU-DO-GV, VS-BO-TYPEOF
BÀI HỌC:     KHOÁ 4 · NGUYÊN TẮC 3 · BỎ 2 — chi tiết ở ## Bài học
```

Chủ quán thử tay (1–3 thao tác):
1. Cài đặt › Khuyến mãi › Giờ vàng: tích 2 món, món 1 "% giảm" 20, món 2 "Giá còn lại" thấp hơn giá bán → Lưu → mở lại thấy đúng mức.
2. Trong khung giờ, bán ở quầy 1 ly mỗi món: giá trên bill đúng mức từng món; khách hạng Vàng không bị trừ thêm.
3. Gõ "Giá còn lại" bằng đúng giá bán → thấy chữ đỏ "không thấp hơn giá bán"; bấm "Áp cho các món đã chọn" → mọi món về cùng %.

## Bài học
Sự cố gom (11.1): agent soát bắt 6 + 5 + 3 lỗi qua 3 vòng (vòng 4 chat soát thay); người gác chặn 17 lệnh (B-PHANTICH 5, B-BIMAT-CHU 4, B-CD-VITRI 3,
CC-LA 2, B-CHUONGTRINH 1, SED-I 1, GIT-CHECKOUT 1) — đều do cú pháp lệnh, làm lại đúng dạng; một lần "dọn code chết" làm đỏ bài cũ thu_BH1 D11 →
hoàn lại; vượt ngân sách (bài thử); kho nông lúc đầu (đã ghi Phát hiện phiên 2).

**KHOÁ** (đã làm trong Phạm vi, đều có ca đỏ + đột biến):
1. Mốc tính giá phiên = mốc ghi phiên = hạn QR — C30d, C30f (móc docDotChay giữa hai lần đọc giờ, tất định), C30g (so BẰNG, không ±). Lý do: lỗi lặp
   hai vòng (vòng 1 sửa giá, sót hạn QR) — chỉ phép so bằng tất định mới giữ được.
2. Vẽ thật thành phần giao diện mới (C27b TrangRanh, C5c BangGioVang qua `veJsx`) thay cho dò chuỗi mã nguồn — đột biến "luôn trả null" / đảo điều kiện BẮT.
3. Mỗi vế của cổng lưu một ca (C2c trần 500/501, C2d mảng thật) — VI-ME-1.
4. Đề xuất ngoài Phạm vi (máy không làm): `cong_cu/thu_P3.js` A1 thêm phép "expiredAt gửi cổng == het_han phiên" (hiện ±5 s mỗi bên) — ca đỏ: dời
   hetGiay xuống sau kiểm PIN.

**NGUYÊN TẮC** (đề xuất cho KHUON_LOI.md — ngoài Phạm vi, chat soát duyệt):
1. K4 — "xét theo giờ TẠO X": một biến `now` đọc MỘT lần, mọi thứ suy từ nó (giá, tao_luc, het_han, hạn QR). Dời một câu đọc giờ → grep trong cùng
   hàm mọi biến và chú thích hứa "cùng mốc với", dời CÙNG. Đã gây: vòng sửa 1 dời `now` mà để `hetGiay` lại (soát v2 lỗi 1).
2. K1 — thư / hợp đồng gửi App chỉ khẳng định luồng của App; câu về luồng quầy ghi rõ "chỉ phiên quầy", grep cổng theo kênh (laPhienApp,
   PHIEN_APP_KHONG_TAO_LAI) trước khi viết. Đã gây: hai vòng liền câu "phiên hết hạn…" sai (soát v1 lỗi 2, soát v2 lỗi 2).
3. K3/K4 — soát nêu N chỗ trong một lỗi → bảng vòng sửa có MỘT dòng cho mỗi chỗ (sửa hoặc lý do không sửa); lý do "giữ code" / "không dựng được tất
   định" phải dẫn dòng code đã đọc và đã thử. Đã gây: soát v2 lỗi 3 chỉ sửa TrangRanh, im GioVang; lý do giữ typeof sai (settings.js:339 ép String).

**BỎ:**
1. Kho nông làm 3 bài cũ đỏ — chỉ một lần, bước 1.3 của /lam-viec đã có `--unshallow` (đề xuất in rõ "kho nông" đã ghi Phát hiện phiên 2).
2. Xoá nhánh /flash cũ làm đỏ thu_BH1 D11 — đã có luật §6.9 (bài cũ sửa); hoàn lại ngay, ghi Phát hiện để dọn chung ở việc sau.

Dọn (11.3): không đề xuất xoá lời dặn nào — các NGUYÊN TẮC trên chưa có phép máy làm thay.

## Cổng (bước 11.4)
`node tu_chay/cong.js chay . 7cc0b74^ HEAD viec/GIOVANG-1` ở HEAD bbd9bc03 (cây sạch):
✓ CỔNG CHẠY ĐẠT

HEAD ĐÃ KIỂM: bbd9bc03

## Chat ghép main (18.12.2026 18:30, chat POS bàn 51)
Ghép main f1cbe64f (#247 HOAN-TIEN-2b, #248 MANKHACH-2b): xung đột `server/utils/manKhach.js` (import — giữ `tienMatThu` của MANKHACH-2b và `dungDuoc, tomTatPt` của GIOVANG-1) + `client/dist/` (build lại). `giuCho.js` tự ghép (MỘT mốc `now` của GIOVANG-1 giữ nguyên). Chạy lại: thu_GIOVANG1 67·0, thu_MANKHACH2b 82·0, thu_MANKHACH1 53·0, thu_HOPDONG_KH 225·0, thu_BH2 100·0, thu_LAMTRON1 82·0, thu_HOANTIEN2b 41·0, bản mẫu 421·0.
HEAD ĐÃ KIỂM: 77ce1f96f85b7d3dfc031c44c7f5d21d1bf1a3bb
