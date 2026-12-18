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
