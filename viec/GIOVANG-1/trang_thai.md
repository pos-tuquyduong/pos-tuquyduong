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
| `giuCho.js` taoPhien — MỘT mốc `now` cho giá phiên và `tao_luc`, đọc TRƯỚC kiểm PIN (soát v1 lỗi 1) | BV-MOC-PHIEN (C30d) |
| `kh/index.js` uuDaiGvSap — món, cỡ, chưa tới giờ, qua nửa đêm, đợt | BV-SAP (C17) · BV-SAP-CO (C21) · VS-SAP-CA-NGAY (C20b) · VS-SAP-NUA-DEM (C20e) · VS-SAP-BO-DOT (C20d) |
| `kh/index.js` /gio-vang gia_mon · /quang-cao chữ "tới −X%" | BV-GIA-MON (C22) · VS-QC-CUNG (C28) |
| `manKhach.js` cung_muc · `TrangRanh.jsx` "giảm đến" · `luat/gioVang.js` {phan_tram} | BV-MAN-CUNG-MUC (C27) · VS-MAN-MON-THEO-KHOA (C27, soát v1) · BV-TRANG-RANH (C27b) · BV-TIN-PT (C29) |
| `BanHang/tinh.js` mucGioVang — quầy xem trước theo mức món | VS-QUAY-PT-CHUNG (C15) |
| `CaiDat/gioVangTinh.js` — "Áp cho các món đã chọn", thân lưu 6 khoá | BV-AP-PT (C5) · VS-LUU-THIEU-KHOA (C5) |

Tên đột biến (35; soát v1 thêm BV-TRAN-MUC, BV-GOC-KHI-BAT, VS-GOC-THU-TU, BV-MOC-PHIEN, VS-MAN-MON-THEO-KHOA): BV-MUC-RIENG, VS-NOI-PT, VS-NOI-GIA,
BV-TRAN-MUC, VS-GOC-THU-TU, BV-GOC-KHI-BAT, VS-HAI-KHOA, BV-CO-GIAM, VS-CO-GIAM-CO-MUC, VS-PT-THAP-NHAT, VS-DUNG-DUOC-RIENG,
BV-KIEM-LUU, VS-CO-GIA-CUNG, VS-GIA-BANG-GOC, VS-GIA-AM, VS-BO-SO-DOT, VS-CONG-HANG, VS-TONG-GOP, VS-TIN-MAN, BV-PHIEN-TAO, BV-SAP, BV-SAP-CO,
VS-SAP-CA-NGAY, VS-SAP-NUA-DEM, VS-SAP-BO-DOT, BV-GIA-MON, VS-QC-CUNG, BV-MAN-CUNG-MUC, VS-MAN-MON-THEO-KHOA, BV-TRANG-RANH, BV-TIN-PT,
BV-MOC-PHIEN, VS-QUAY-PT-CHUNG, BV-AP-PT,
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
