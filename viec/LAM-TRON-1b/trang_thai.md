# LAM-TRON-1b — trạng thái

## Bước 1 — bản chụp git (17.12.2026, phiên đầu)
- Nhánh `viec/LAM-TRON-1b`, cây sạch. `git fetch origin viec/LAM-TRON-1b` → HEAD `b088728` = FETCH_HEAD `b088728` (không kéo).
  ```
  b088728 PHIEU: LAM-TRON-1b — nhập mã 8 số trên bill vào App: điểm × hệ số + tiền thừa vào ví (chờ duyệt kế hoạch)
  62fefec Merge pull request #242 from pos-tuquyduong/viec/LAM-TRON-1
  cadedff LAM-TRON-1: chat ghi việc gộp main + HEAD ĐÃ KIỂM
  ```

## Bước 2–3
- Đã đọc phiếu, CLAUDE.md, KHUON_LOI.md, kế hoạch + trạng thái LAM-TRON-1 (1a), và code thật (bảng file:dòng ở `ke_hoach.md` mục 1).
- Phiếu "CHỜ DUYỆT KẾ HOẠCH" → viết `ke_hoach.md`, nhờ agent phụ chỉ đọc soát, commit, push, DỪNG. Chưa viết bài thử, chưa sửa code.

## Phiên `tiep` — bản chụp git (17.12.2026)
- Nhánh `viec/LAM-TRON-1b`, cây sạch. `git fetch origin viec/LAM-TRON-1b` → HEAD `87660cb` = FETCH_HEAD `87660cb` (không kéo).
  ```
  87660cb PHIEU: LAM-TRON-1b — chat duyệt kế hoạch (X1–X11 theo đề xuất, Customers.jsx vào Phạm vi, X9 sửa luôn)
  e48b26a LAM-TRON-1b: kế hoạch chờ duyệt — cửa nhập mã bill 8 số, điểm × hệ số + tiền thừa vào ví, soát vòng 1
  b088728 PHIEU: LAM-TRON-1b — nhập mã 8 số trên bill vào App: điểm × hệ số + tiền thừa vào ví (chờ duyệt kế hoạch)
  ```
- Phiên này bị nén ngữ cảnh một lần giữa bước 5–6 (máy tự tóm tắt rồi làm tiếp) — không đổi model.

## Bước 4–7 (phiên `tiep`)
- Bước 4: `cong_cu/thu_LAMTRON1b.js` viết trước, commit `dab7e34`, ĐỎ trên gốc (bằng chứng + `SỐ CA` ở `bang_chung_do.txt`).
- Bước 5 — code theo kế hoạch đã duyệt (phương án A + S1–S13, X1–X11):
  - `server/utils/maBill.js` (MỚI) — một chỗ cho mã 8 số: `crypto.randomInt`, chuẩn hoá, dạng mới + cũ, hạn (`conHanMa` — MỘT vị từ cho cửa nhận, bill, đối soát).
  - `server/routes/kh/nhapMaBill.js` (MỚI) — cửa `POST /api/kh/nhap-ma-bill`; gắn ở `server/routes/kh/index.js` qua `chanChuaDongY` + `nhanQuaToken`.
    Tách file riêng thay vì viết thêm vào `signup-codes.js` (file đã dài) — cùng hàm ghi điểm `ghiDiemMaBill` với cửa cũ.
  - `server/routes/signup-codes.js` — `ghiDiemMaBill` (một đường ghi điểm cho mọi mã), `heSoNhapMa`, `LY_DO_DIEM`, cửa cũ biết `nhap_luc` (S8).
  - `server/routes/orders.js` — mã sinh ở `maBill.js`; S7 (đơn có SĐT không trả `signup_code`); chữ tờ dự phòng "Nhập mã trong App trước HH:mm dd/mm";
    đơn thử thu hồi tiền thừa ĐÃ nhận (G1 — khách nhập trước, quầy đánh dấu thử sau); xoá đơn giữ dòng mã đã nhập qua App.
    (Sửa sau soát vòng 1: nhánh "đọc lại `'da_nhan'` sau khi thua đua" trong `huyTienLe` — `orders.js` ngay sau câu `UPDATE … 'huy'` — KHÔNG thể tới:
    `huyDonTrongGiaoDich` đọc đơn TRONG giao dịch ghi (`orders.js:1941`), `beginTransaction` là `db.transaction("write")` (`server/database.js:1759`).
    Giữ như phòng thủ, chú thích đã ghi đúng; câu "lỗi S5" trước đây là khẳng định chưa có căn cứ.)
  - `server/routes/hoaDon.js` (`het_han_luc`, hệ số S6), `server/utils/doiSoat.js` (ranh giới `>=` / `<` + `status = 'completed'` — X9),
    `server/utils/maKhach.js` (`giayChoNhanMa` — X1 `thu_lai_sau_giay`), `server/utils/lichSuVi.js` (câu "Tiền thừa đơn #…" / "Tiền lẻ đơn #…"),
    `server/utils/xoaTaiKhoan.js` + `server/utils/donThu.js` (cột `nhap_phone` — S2), `server/database.js` (chữ mặc định bill mới).
  - `server/nang_cap/095_nhap_ma_bill.js` (MỚI) — 3 cột `nhap_luc` / `nhap_phone` / `nhap_kq`, sao lưu `_sao_luu_095_pos_settings`, tắt ưu đãi khách mới
    (`signup_enabled = '0'`), QR → `https://tuquyduong.com/tai` khi ô trống hoặc còn `{ma}`, đổi hai chữ bill CHỈ khi còn đúng câu mặc định cũ.
  - Quầy: `client/src/utils/hoaDon.js` (ô mã 2 nhóm + giờ hết hạn, dòng tiền thừa, QR không mang mã), `client/src/components/InvoicePreview.jsx`
    (tờ dự phòng in 2 nhóm), `client/src/pages/Settings.jsx` (chỉ bỏ công tắc ưu đãi khách mới + đổi tiêu đề — giữ phần còn lại),
    `client/src/pages/Customers.jsx` (bỏ ô "mã trên bill" — X11). Build `client/dist` (commit `2a3d47c`).
  - `HOP_DONG_API_KH.md` v60 (cửa mới, `ma_bill` ở `/quan`, 2 mã lỗi mới, `thu_lai_sau_giay`, hai cửa cũ "SẮP BỎ", nhật ký).
  - `kiem_tra_truoc_khi_giao.js` — THÊM khối E9b (phép tĩnh cửa mới + `crypto.randomInt`), không sửa phép cũ.
  - Bản mẫu `ban_mau_pos/ban_mau_pos.html` + `ban_mau_pos/thu/thu_lamtron.js`: dòng tiền thừa + giờ hết hạn + "Quét để tải App" (xem Phát hiện về mã 8 số).
- Bài thử cũ đổi vì hành vi chủ quán ĐÃ duyệt (LUAT §6.8 — bài sửa thường, mỗi bài ĐỎ trên gốc, có `SỐ CA`): DIEMMON1, DIEMTHAT1, GIAODIEN2, HD1,
  HOPDONG_KH (+ ca v60 đỏ trên gốc), KH1, NAP1, P20 (+ H3l dựng mã dạng cũ có chữ), P2223, P24 (+ ca A1s S7), P26c, QUANTT1, VOUCHER2, LAMTRON1 (B5d / C1b).
  Danh sách trắng QUANTT1 B5 thêm `ma_bill` (§6.7). Không bài nào cần `## Bài thử cũ sửa` (bản mới của mọi bài đều đỏ trên gốc — đã chạy, §6.9).
  Giả lập: `cong_cu/gia_lap/kich_ban.js` `c.taoDon` đọc mã từ kho (S7); `cong_cu/gia_lap/bat_bien.js` I8 đọc hệ số đã dùng của mã nhập qua App (gộp câu dò để
  DOISOAT1 H2 — trần số câu SQL — vẫn đạt).
- Ca đua: `Promise.all` trên kho cục bộ chạy TUẦN TỰ (đã ghi ở `thu_P20.js`) — C13 / C13b / C13c / C14 / G2 đổi sang móc chen giữa đọc và ghi (khuôn P20;
  `chenGiua(chinh, chen)`: `chen` chạy TRỌN trong lúc `chinh` đã đọc xong, ngay trước khi `chinh` mở giao dịch — G2: đơn thử chen, lần nhập thua),
  tất định; đo được nhờ đột biến khoá đôi (dưới).

## Đột biến — chỗ vá → đột biến (`python3 viec/LAM-TRON-1b/dot_bien.py`, đối chứng 74 · 0 xanh)
| Chỗ vá | Đột biến |
|---|---|
| maBill.js sinh mã an toàn, đệm 0 | VS-MA-MATH-RANDOM · VS-MA-KHONG-DEM-0 |
| maBill.js chuẩn hoá / dạng cũ / hạn / trùng mã giảm | VS-CHUAN-MA-GIU-GACH · BV-DANG-MA-CU · VS-HAN-RANH-GIOI · BV-MA-TRUNG-MA-GIAM |
| nhapMaBill.js hạn · đơn · bill SĐT khác · đơn đã tích điểm · S4 | BV-HAN-NHAP-MA · BV-KIEM-DON-NHAP-MA · BV-BILL-SDT-KHAC · BV-DON-DA-TICH-DIEM · BV-S4-CUA-CU-NGUOI-KHAC |
| nhapMaBill.js chốt mã + cổng `'cho'` (khoá đôi) | BV-KHOA-DOI-CHOT-VA-CHO |
| nhapMaBill.js ghi ví · hệ số · S1 · lưu kết quả | BV-GHI-VI-TIEN-THUA · VS-HE-SO-THO · VS-GHI-SDT-MOI-LAN · BV-LUU-NHAP-KQ |
| nhapMaBill.js đơn không tiền thừa vẫn nhận điểm (K5, soát v1) | VS-CHI-NHAN-KHI-CO-TIEN-THUA |
| signup-codes.js cửa cũ biết `nhap_luc` (S8) | BV-CUA-CU-BIET-NHAP-LUC |
| signup-codes.js `heSoNhapMa` | BV-HE-SO-NHAN-TAT · BV-HE-SO-CHI-LAN-DAU · VS-LAN-X1-GHI-SDT |
| orders.js S7 · chữ bill · giờ hết hạn · đơn thử · xoá đơn | BV-S7-TRA-MA · VS-CAU-BILL-KHONG-GIO · BV-HET-HAN-POST-ORDERS · BV-DON-THU-THU-HOI-DA-NHAN · BV-XOA-DON-GIU-MA |
| hoaDon.js (máy chủ) | BV-HET-HAN-LUC-BILL · VS-BILL-HE-SO-THO |
| doiSoat.js | VS-DOI-SOAT-RANH-GIOI · BV-DOI-SOAT-CHI-COMPLETED |
| kh/index.js `/quan`, 429 · maKhach.js | BV-QUAN-MA-BILL · VS-THU-LAI-CO-DINH · VS-THU-LAI-BO-IP |
| lichSuVi.js · xoaTaiKhoan.js · donThu.js | BV-CHU-TIEN-THUA-VI · BV-XOA-TK-NHAP-PHONE · BV-DON-THU-NHAP-PHONE |
| 095_nhap_ma_bill.js | BV-095-TAT-UU-DAI · BV-095-SAO-LUU · VS-095-DE-CHU-DA-SUA · VS-095-URL-GIU-MA |
| gia_lap/bat_bien.js I8 · I1 / I2 biết `nhap_luc` (soát v1) | BV-I8-HE-SO-NHAP · BV-I2-NHAP-LUC · BV-I1-WHERE-NHAP-LUC · VS-I1-LUC-BO-NHAP |
| client hoaDon.js · InvoicePreview · Settings · Customers | BV-O-MA-NHOM · BV-O-MA-GIO-HET-HAN · VS-DONG-TIEN-THUA-KHONG-GIO · VS-QR-MANG-MA · VS-O-MA-TIEN-THUA-KHONG-GIO · BV-IN-DU-PHONG-NHOM · BV-CAI-DAT-THE-CU · BV-THEM-KHACH-CLAIM |
| client hoaDon.js + InvoicePreview dòng riêng "Nhập mã trong App trước …" (soát v1) | BV-O-MA-DONG-NHAP-MA · VS-O-MA-NHAP-MA-KHONG-GIO · BV-IP-DONG-NHAP-MA |
| orders.js `tienMatHoan` nhập mã rồi huỷ thật (soát v2) | BV-HOAN-TM-DA-NHAN |
| signup-codes.js `/nhan-diem` chuẩn hoá mã chữ in (soát v2) | BV-NHAN-DIEM-CHUAN-MA |
| doiSoat.js KHOA I1 biết `nhap_luc` (soát v2) | BV-DS-I1-NHAP-LUC · VS-DS-I1-MIN-NHAP |
| client hoaDon.js mẫu xem trước · InvoicePreview tờ dự phòng (soát v2) | VS-MAU-XEM-MA-CU · BV-MAU-XEM-HET-HAN · BV-IP-CAU-DU-PHONG-CU |
| maBill.js hạn đo bằng `Date.now` trần (kế hoạch §8, soát v3) | VS-HAN-DATE-NOW-TRAN |
| orders.js tờ dự phòng cùng vị từ ô mã với bill chính (soát v3) | VS-DU-PHONG-HUA-KHI-KHONG-CO · BV-DU-PHONG-MA-DON-HANG · VS-DU-PHONG-LUON-DIEM |
| Settings.jsx không công tắc bật lại (soát v3) | VS-CAI-DAT-CONG-TAC |
| InvoicePreview.jsx tờ dự phòng chỉ in ô khi có chữ ô (soát v3) | BV-IP-O-MA-KHI-KHONG-CHU |

Kết quả 17.12: TỔNG 48 đột biến · BẮT 48 · SỐNG 0 · HỎNG 0 · LẠC 0.
Sau vòng sửa 1 (17.12): TỔNG 55 đột biến · BẮT 55 · SỐNG 0 · HỎNG 0 · LẠC 0 (đối chứng 74 · 0). VS-O-MA-TIEN-THUA-KHONG-GIO nay neo dòng giờ của ô
  (`if (maDiem) maDiem.han` → chỉ khi có điểm — BẮT ở B10); BV-O-MA-GIO-HET-HAN nay BẮT ở B6b (chữ tự gõ có `{het_han}`).
Sau vòng sửa 2 (17.12): thêm 7, sửa 2 (VS-CHI-NHAN-KHI-CO-TIEN-THUA, BV-KIEM-DON-NHAP-MA bắt ở câu kết luận, không qua 500) — chạy riêng 9 tên: BẮT 9 (đối chứng 78 · 0). Đủ bộ: TỔNG 62 · BẮT 62 · SỐNG 0 · HỎNG 0 · LẠC 0.
- Khoá đôi: gỡ MỘT tầng (chỉ `AND nhap_luc IS NULL` hoặc chỉ `= 'cho'`; chỉ một trong hai chỗ cửa cũ biết `nhap_luc`) → bài vẫn xanh kể cả khi đua chen giữa —
  mỗi tầng một mình chặn đủ. Đột biến gỡ CẢ HAI tầng (BẮT ở C13c / C17b); từng chuỗi chốt vẫn bị phép tĩnh E9b khoá riêng.

## Soát độc lập — vòng 1 (`/ra-soat`, agent độc lập, chép nguyên văn)

KHÔNG ĐẠT

Nói ngắn: đường tiền của cửa mới `POST /api/kh/nhap-ma-bill` chắc. Chốt mã, cổng `'cho'`, ghi ví, ghi điểm và `nhap_kq` nằm trong MỘT giao dịch BEGIN IMMEDIATE và đều kiểm `changes`. Bài thử chính đỏ thật trên gốc. Nhưng còn 1 lỗi K4 làm Đối soát thật báo ĐỎ oan, 2 mục nghiệm thu chưa đủ (mục 4 và một phần mục 1), và 2 lỗ trong bài thử (K3, K5).

Đã chạy:
- `node cong_cu/thu_LAMTRON1b.js` trên HEAD → 68 đạt · 0 hỏng.
- Cùng bài đó với `--may-chu` trỏ vào cây `git archive b088728^` → 3 đạt · 65 hỏng. Ba ca xanh trên gốc là B2, C18, F3, khớp `bang_chung_do.txt`.
- `python3 viec/LAM-TRON-1b/dot_bien.py BV-KHOA-DOI-CHOT-VA-CHO VS-HAN-RANH-GIOI BV-GHI-VI-TIEN-THUA` → đối chứng xanh, BẮT 3/3.
- `node kiem_tra_truoc_khi_giao.js --day-du`: "dist đã commit KHỚP với src hiện tại" ✓. Còn 4 bài ✗: thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1, thu_INCHU1. Cả 4 cần lịch sử git, mà kho đang nông (`trang_thai.md` có ghi Phát hiện).

LỖI TÌM ĐƯỢC:
1. `/home/user/pos-tuquyduong/cong_cu/gia_lap/bat_bien.js:56-57` (bất biến I2) — vẫn chỉ coi mã "đã dùng" khi có `claimed_at` / `diem_nhan_luc`.
   - Việc này sửa `server/routes/orders.js:2256` để xoá đơn thì GIỮ dòng mã có `nhap_luc`.
   - Mã chỉ nhận tiền thừa (đơn Flash, đơn không đủ điểm, tích điểm tắt — khi đó `ghiDiemMaBill` không chạy, `diem_nhan_luc` NULL) mà đơn bị xoá → I2 báo "mã … mồ côi".
   - Đối soát thật chạy chính BAT_BIEN này (`server/utils/doiSoat.js:21`, khoá I2 ở `:312`) → ĐỎ oan trên production.
   - G3 dựng đúng tình huống này, nhưng F3 chỉ chạy I8 + I21 nên không thấy.
   - I1 (`bat_bien.js:42-48`) cũng chưa biết `nhap_luc`: không báo oan, chỉ hở, mã dùng qua cửa App không được canh.
   - Khuôn K4. Hệ quả kiểu K8: báo oan dạy người ta bỏ qua cảnh báo.
2. `/home/user/pos-tuquyduong/HOP_DONG_API_KH.md:91-98` — Nghiệm thu 4 yêu cầu "mọi code lỗi + mọi ly_do_diem kèm câu tiếng Việt máy chủ gửi". Hiện thiếu:
   - Danh sách `ly_do_diem` kết thúc bằng "…": không liệt kê `CAU_HINH_DIEM_SAI`, `KHONG_THEM_DIEM` (đều có thể ra từ `server/utils/nhanDiem.js`).
   - Không có câu của `NHANDIEM_DANG_TAT` / `SDT_DA_NHAN` / `MA_DA_NHAN_DIEM` (`LY_DO_DIEM`, `server/routes/signup-codes.js` khối mới ngay sau `docCauHinhNhanDiem`).
   - Không có câu của `MA_DA_DUNG` ("Mã này đã được sử dụng" / "Mã này vừa được sử dụng", `server/routes/kh/nhapMaBill.js:27,31,110`), `MA_KHONG_TON_TAI`, `BILL_SDT_KHAC`.
   - Grep chữ "Chương trình nhân điểm đang tắt" và "Mã này đã được sử dụng" trong hợp đồng → 0 chỗ.
   - Khuôn K4: tài liệu hứa "mọi" nhưng chỉ phủ một phần.
3. `/home/user/pos-tuquyduong/cong_cu/thu_LAMTRON1b.js` ca G2 (đặt tên "(S5) đua đánh dấu thử ↔ nhập mã") — bài không đi qua nhánh nó mang tên.
   - `chenGiua(chinh = nhập mã, chen = đơn thử)`: đơn thử chạy TRỌN trước (`'cho'→'huy'`, changes 1). Nhánh S5 — đọc lại rồi rơi xuống thu hồi, `server/routes/orders.js:1880-1882` — không bao giờ chạy.
   - `viec/LAM-TRON-1b/dot_bien.py` không có đột biến nào cho nhánh này. `BV-DON-THU-THU-HOI-DA-NHAN` ở dòng 69 chỉ đo G1.
   - Thêm nữa, nhánh này không thể tới: huỷ / đơn thử đọc đơn TRONG giao dịch (`orders.js:1941`), giao dịch là BEGIN IMMEDIATE (`server/database.js:1759`). Nên "lỗi S5" ở `ke_hoach.md` §12 và `trang_thai.md` là khẳng định chưa có căn cứ.
   - Khuôn K3 (tên ca một đằng, máy kiểm một nẻo) + K1.
4. `/home/user/pos-tuquyduong/cong_cu/thu_LAMTRON1b.js` — thiếu ca K5 cho luồng hợp lệ phổ biến nhất: đơn vãng lai KHÔNG có tiền thừa (tiền mặt chẵn 42.000 hoặc chuyển khoản) nhập mã chỉ để nhận điểm → 200.
   - Mọi ca C dùng đơn 42.501 (có tiền thừa); riêng `flash0` thì mong 400.
   - Một đột biến kiểu `if (!tienThua) return loi(...)` trong `nhapMaBill.js` sẽ SỐNG.
   - Ca "đơn CK không có tiền thừa" của phiếu cũng vắng (grep `transfer` trong bài → 0).
   - Khuôn K5 / K3.
5. Ô mã trên bill chính lệch Nghiệm thu 1 và `ke_hoach.md` §6.
   - Chữ mặc định `'MÃ NHẬN ĐIỂM +{diem} điểm · {het_han}'` (`client/src/utils/hoaDon.js:53`, `server/database.js:1239`, `server/nang_cap/095_nhap_ma_bill.js:16`) in ra "… · trước 10:05 18/12".
   - Không có "Nhập mã trong App trước HH:mm dd/mm" như phiếu ghi. Chỉ tờ dự phòng có câu đó.
   - B6 chỉ kiểm "trước 10:05 18/12". Có thể do giới hạn 42 ký tự, nhưng không ghi Phát hiện.
   - Khuôn K1 / K3.
6. S12 đã duyệt ("thêm trường `ma_bill_het_han` vào bản chép `InvoicePrint.jsx:314–316`") chưa làm: `client/src/components/InvoicePrint.jsx` không có trong diff.
   - `ma_bill_het_han` mà POST /orders trả về (`orders.js`, khối `signup_loi`) không màn nào dùng, chỉ bài B3 đọc.
   - Hoặc làm theo S12, hoặc bỏ trường và ghi lại.
7. `/home/user/pos-tuquyduong/viec/LAM-TRON-1b/trang_thai.md` chưa ghi kết quả `npm test` / `--day-du` / `node tu_chay/cong.js chay` (LUAT_XAY_APP §6.3). `--day-du` lúc này có 4 ✗ (do kho nông) → chưa nói "xanh" được. Khuôn K6.

NGHI NGỜ:
- `server/routes/orders.js:1842` `tienMatHoan` với `'da_nhan'` (code của 1a, tới 1b mới chạy tới được). Huỷ THẬT sau khi khách đã nhận tiền thừa: hoàn tiền mặt = `cash_amount`, khách giữ 499 trong ví, điểm nhận qua App bị trừ theo P24 — không có ca nào. C14 chỉ thử thứ tự huỷ trước, nhập sau.
  - Mình đọc code thấy hợp lý nhưng chưa chạy được: người gác chặn mọi script có chữ khoá môi trường nếu nằm ngoài kho.
- `nhapMaBill.js:79` (rongAm) rollback cả phần tiền thừa → đơn đã trả lại trọn vào tài khoản thì tiền thừa không bao giờ nhận được. S11 đã duyệt là "gần như không xảy ra"; hợp đồng có ghi.
- C18 xanh ngay trên gốc (bộ dữ liệu thử mặc định đã tắt ưu đãi) — tên ghi "(bước 095)" nhưng không chứng minh 095. Phần đó do H2 làm.
- Bất biến I8 nhận `hs_nhap` ∈ {1, k} mà không kiểm ×1 có đúng lý do (SĐT đã nhận trước / nhân điểm tắt) hay không.

NGHIỆM THU: 8/10 mục có đủ bằng chứng · mục thiếu: **4** (câu tiếng Việt + danh sách ly_do_diem đủ), **1** (một phần: câu "Nhập mã trong App trước…" trên bill chính).
- 1 (một phần): A1–A9, B1, B3, B6, C20 — mã 8 số, `crypto.randomInt`, mã cũ, tờ dự phòng có câu; bill chính thiếu chữ (lỗi 5).
- 2 ✓ B8, H2, H3.
- 3 ✓ C1–C14, C11, C12, C17.
- 4 ✗ — 429 + `thu_lai_sau_giay` có (D1–D3), hợp đồng thiếu câu (lỗi 2).
- 5 ✓ E1.
- 6 ✓ E2–E4.
- 7 ✓ C15–C18, C17b.
- 8 ✓ C3b, F1, F2, F3.
- 9 ✓ I1 + B3.
- 10 ✓ phần máy: v60 + nhật ký `HOP_DONG_API_KH.md:1215`, thu_HOPDONG_KH ca v60. Gửi thư App KH là việc của chat.

Năm mục soát còn lại:
- K3: bài kiểm sự VẮNG của mẫu nguy hiểm (đua C13/C13b/C13c với móc chen giữa đọc và ghi; đột biến khoá đôi BẮT). Marker suông không làm xanh được: E9b + bài chạy thật. Lỗ duy nhất là G2 (lỗi 3).
- K4: tiền thừa / ví nằm trong một giao dịch; 48/48 đột biến khớp danh sách ở `trang_thai.md`. Phần K4 còn hở là lỗi 1.
- K5: 095 chỉ đổi chữ khi chữ còn đúng câu mặc định cũ (H3). S7 đã sửa giả lập. Lỗ là lỗi 4.
- Đường tiền: không trường tiền nào lấy từ client — App chỉ gửi `ma`, `ghiVi` lấy `lam_tron` từ CSDL.
- P1 (dist): khớp với src.

ĐƠN GIẢN:
- `client/src/utils/hoaDon.js:167-170`: tham số `ma` của `duongQr` nay là code chết (chỉ thu_HD1 G45 còn gọi).
- Nhánh `uu_dai` / `ma_uu_dai` (`server/routes/hoaDon.js:75-83`, `client/src/utils/hoaDon.js:290`) chết sau bước 095.
- `client/src/pages/Settings.jsx` (khoảng dòng 1339): thẻ "Mã giảm giá khách mới (đã tắt)" vẫn cho sửa các ô không còn tác dụng → gọn hơn là bỏ hẳn thẻ.
- `huyTienLe` (`orders.js:1880-1882`): nhánh phòng thủ không thể tới (lỗi 3) → ghi rõ là phòng thủ, hoặc bỏ.
- Đối soát tiền mới có I21 + khối `lam_tron.da_nhan`: đủ.

CHƯA SOÁT ĐƯỢC:
- Không chạy được ca thử tự viết (huỷ thật sau khi đã nhận; I2 sau G3) — người gác chặn script ngoài kho có chữ khoá môi trường. Lỗi 1 kết luận từ đọc code: `bat_bien.js:56-57` + G3 + `orders.js:2256` + `doiSoat.js:21`.
- Chưa chạy `node tu_chay/cong.js chay`, `npm test` riêng, `bash ban_mau_pos/chay_thu.sh`, và 45 đột biến còn lại.
- Chưa đọc project doc `TRA_LOI_APPKH_GUI_POS_16122026.md` (không có trong kho).
- Hành vi Turso thật (BEGIN IMMEDIATE trên mây) chỉ suy từ `database.js:1744-1760`.

BÀI HỌC (đầu vào bước 11):
- KHOÁ: mỗi vị từ "mã đã dùng" (`claimed_at` / `diem_nhan_luc` / `nhap_luc`) phải có MỘT hàm / chuỗi chung, cho cả câu xoá đơn, bất biến I1/I2 và hoá đơn. Thêm phép tĩnh grep `cong_cu/gia_lap/bat_bien.js` khi `server/` thêm cột "đã dùng" mới.
- KHOÁ: bài thử có ca đua phải ghi rõ thứ tự chen. Nhánh "đọc lại sau khi thua đua" phải có đột biến riêng, không thì ghi "không thể tới (BEGIN IMMEDIATE + đọc trong giao dịch)".
- NGUYÊN TẮC (KHUON_LOI K5): cửa nhận nhiều phần (điểm + tiền) phải có ca cho TỪNG phần đi riêng, nhất là luồng phổ biến nhất (đơn không có tiền thừa).
- NGUYÊN TẮC (K4): nghiệm thu nói "mọi … kèm câu tiếng Việt" → bài HOPDONG phải so cả CÂU (lấy từ hằng số của code), không chỉ mã.
- Ghi chú môi trường (cho phiên chính, không phải về chủ quán): người gác chặn chạy script ngoài kho nếu nội dung có chữ khoá môi trường. Mình không tìm cách lách.
- Bản soát này không dùng gì từ bộ nhớ.

File liên quan:
- /home/user/pos-tuquyduong/server/routes/kh/nhapMaBill.js
- /home/user/pos-tuquyduong/server/utils/maBill.js
- /home/user/pos-tuquyduong/server/routes/signup-codes.js
- /home/user/pos-tuquyduong/server/routes/orders.js
- /home/user/pos-tuquyduong/cong_cu/gia_lap/bat_bien.js
- /home/user/pos-tuquyduong/cong_cu/thu_LAMTRON1b.js
- /home/user/pos-tuquyduong/HOP_DONG_API_KH.md
- /home/user/pos-tuquyduong/viec/LAM-TRON-1b/trang_thai.md

## Vòng sửa 1 (sau soát độc lập vòng 1) — từng lỗi người soát nêu

1. `cong_cu/gia_lap/bat_bien.js` I1 / I2 biết `nhap_luc`: I1 `luc_dung` = sớm nhất của `claimed_at` / `diem_nhan_luc` / `nhap_luc` và WHERE thêm
   `OR s.nhap_luc IS NOT NULL`; I2 thêm `AND s.nhap_luc IS NULL`. Không thêm câu SQL (DOISOAT1 138 · 0). Ca G3b (I1 + I2 không báo mã chỉ nhận tiền thừa của
   đơn bị xoá) và G3c (I1: đơn huỷ TRƯỚC lúc nhập → báo; SAU → không báo). Trên `bat_bien.js` cũ: G3b ✗ "mã … mồ côi", G3c ✗ [false,false].
2. `HOP_DONG_API_KH.md` v60: đủ danh sách `ly_do_diem` (cả `CAU_HINH_DIEM_SAI`, `KHONG_THEM_DIEM`) kèm câu tiếng Việt; mọi mã lỗi của `/nhap-ma-bill` kèm câu
   (chép từ `nhapMaBill.js:23-107`, `signup-codes.js:50-75, :169-173, :295`, `server/utils/nhanDiem.js:31-43`). HOPDONG_KH 224 · 0.
3. G2 đổi tên đúng việc nó làm: đơn thử chen giữa lúc khách đọc mã và lúc ghi → lần nhập thua (thêm kiểm `nT.status !== 200`), ví 0, đơn `huy`.
   Nhánh S5 của `huyTienLe` ghi rõ "phòng thủ, không thể tới" (lý do ở Bước 5 phía trên); không đột biến cho nhánh không thể tới.
4. Ca K5 C1c (tiền mặt chẵn 42.000) + C1d (chuyển khoản 42.000, dựng bằng `cong_cu/gia_lap/donCu.js` — đường thẳng chặn CK, CK thật đi QR): 200 chỉ điểm 84,
   `tien_thua` 0, ví 0. Đột biến VS-CHI-NHAN-KHI-CO-TIEN-THUA BẮT ở C1c.
5. Ô mã bill: câu "Nhập mã trong App trước HH:mm dd/mm" là DÒNG RIÊNG dưới mã (`maDiem.han`, `client/src/utils/hoaDon.js` + `InvoicePreview.jsx`), như bản
   mẫu đã chốt (`ban_mau_pos/ban_mau_pos.html:724`). Lần đầu mình nhồi câu vào dòng tiêu đề → `thu_HD1` G44 ĐỎ (chữ mặc định 58 ký tự > 42 một dòng giấy —
   phép kiểm đúng, K8): tách dòng, tiêu đề mặc định "MÃ NHẬN ĐIỂM +{diem} điểm" (`hoaDon.js`, `server/database.js`, bước 095), ô chỉ tiền thừa
   "MÃ NHẬN TIỀN THỪA +499đ". Ca B6 / B10 / B6b / I1b (vẽ `HoaDonTo` thật) / HD1 G13. Build `client/dist`.
6. S12 — KHÔNG thêm `ma_bill_het_han` vào bản chép của `InvoicePrint.jsx`: không chỗ nào ở quầy đọc trường này (`grep -rn ma_bill_het_han client/src` → 0 dòng);
   giờ hết hạn của tờ dự phòng đã nằm trong `signup_loi` (`orders.js:1552`) và ca I1 khoá ("trước 10:05 18/12" trên tờ dự phòng). Thêm vào = trường chết
   (LUAT_XAY_APP §3). Kế hoạch §S12 ghi thừa — xem Phát hiện.
7. Kết quả kiểm ghi ở mục "Kiểm sau vòng sửa 1" dưới.

### Kiểm sau vòng sửa 1 (17.12.2026)
- `node cong_cu/thu_LAMTRON1b.js` 74 đạt · 0 hỏng; trên cây gốc `git archive b088728^` 3 · 71 (thoát 1).
- `thu_HD1` 159 · 0 · `thu_HOPDONG_KH` 224 · 0 · `thu_DOISOAT1` 138 · 0 · `thu_LAMTRON1` 82 · 0 · `thu_gia_lap` 190 · 0 (gốc 188 · 2).
- `python3 viec/LAM-TRON-1b/dot_bien.py` → đối chứng 74 · 0; TỔNG 55 · BẮT 55 · SỐNG 0 · HỎNG 0 · LẠC 0.
- `(cd client && npm run build)` → commit `b8c783f`.
- `npm test -- --day-du` (lần 1 sau sửa): FAIL 5 — thêm `thu_gia_lap.js` SẬP "no such column: s.nhap_luc" (bảng tay `thu_gia_lap.js:433` thiếu cột
  của bước 095 — K4 của chính bản sửa I1/I2): đã sửa bảng tay + mã DUNG3 (chỉ nhập qua App) trong bộ sạch I2; đỏ trên gốc 188 · 2.
- `npm test -- --day-du` (lần 2): **PASS 235 · FAIL 4 · CẢNH BÁO 2** — "dist đã commit KHỚP với src hiện tại" ✓. 4 FAIL: `thu_BH2` G1, `thu_SAOLUUDEM1` B3,
  `thu_NDAPI1` A2, `thu_INCHU1` S1 — cả 4 đọc lịch sử git (`git log cbbb809..HEAD`, so commit cũ) mà kho máy mây nông (commit sâu nhất `5f16d55`); việc
  này không đổi `server/index.js` và không đổi file của các phiếu đó. 2 CẢNH BÁO có từ trước (`packages.js:201`; chú thích số dòng cứng — việc này không thêm).
  → CHƯA nói "xanh" được ở máy mây; cổng PR (GitHub, kho đủ lịch sử) là chỗ đo thật.
- `node tu_chay/cong.js chay` — chạy ở bước 11.4 (sau soát bảo mật).

## Soát độc lập — vòng 2 (`/ra-soat`, agent độc lập, chép nguyên văn)

KHÔNG ĐẠT

Nói ngắn: cả 7 lỗi của vòng 1 đã được sửa hoặc trả lời có lý do, và mình đã đọc lại code thật cho từng lỗi. Đường tiền của cửa mới vẫn chắc. Nhưng soát lại từ đầu thì ra 1 lỗ trên đường tiền: vòng 1 đã nêu nó ở mục nghi ngờ mà chưa được trả lời. Mình đã chạy một đột biến cho đúng chỗ đó và đột biến SỐNG. Ngoài ra có 1 lỗi K5 ở cửa cũ `/nhan-diem` và 5 lỗi NHẸ. Code tiền hiện tại tính ĐÚNG, cái thiếu là khoá (bài thử).

Đã chạy (lượt này):
- `node cong_cu/thu_LAMTRON1b.js` trên HEAD: 74 đạt · 0 hỏng. Trên cây gốc `goc2` (đã kiểm bài thử ở đó giống hệt HEAD, `bat_bien.js` là bản gốc): 3 đạt · 71 hỏng. Ba ca xanh là B2, C18, F3, khớp `bang_chung_do.txt`.
- `python3 viec/LAM-TRON-1b/dot_bien.py` (chạy hết): đối chứng 74 · 0; TỔNG 55 · BẮT 55 · SỐNG 0 · HỎNG 0 · LẠC 0.
- `node kiem_tra_truoc_khi_giao.js`: PASS 231 · FAIL 4 · CẢNH BÁO 2.
  - E9b xanh cả 3 phép.
  - 4 FAIL là `thu_BH2` G1, `thu_SAOLUUDEM1` B3, `thu_NDAPI1` A2, `thu_INCHU1` S1. Cả 4 đọc lịch sử git, mà kho nông. Mình đã đọc G1 của `thu_BH2` (dòng 255–265): nó chỉ xét commit "BH-2:", nên việc này không làm nó đỏ.
- Build client ra thư mục nháp, so với `client/dist/assets`: cùng tên băm `index-BuaWAu0K.js` → dist KHỚP src (P1 đạt).
- `bash ban_mau_pos/chay_thu.sh`: 371 · 0.

LỖI TÌM ĐƯỢC:
1. NẶNG (đường tiền, thiếu khoá; code hiện ĐÚNG khi đọc) — `server/routes/orders.js` `tienMatHoan` (khoảng dòng 1838–1842): `['vao_vi', 'da_nhan'].includes(...)`.
   - Trước 1b, nhánh `'da_nhan'` không chạy tới được. Từ 1b khách vãng lai nhập mã là tới.
   - Không bài nào thử luồng "khách nhập mã nhận 499 vào ví, RỒI quầy huỷ THẬT đơn". C14 chỉ thử thứ tự huỷ trước, nhập sau.
   - Mình làm đột biến trong bản sao nháp: bỏ `'da_nhan'` khỏi `tienMatHoan`. `thu_LAMTRON1b` vẫn 74/74 xanh, `thu_LAMTRON1` vẫn 82/82 xanh → SỐNG. Với đột biến đó, khách được hoàn 43.000 tiền mặt mà ví vẫn giữ 499, tức thừa 499đ.
   - Vòng 1 đã nêu đúng chỗ này ở mục NGHI NGỜ; "Vòng sửa 1" không trả lời.
   - Khuôn K3 + K4. Sửa: thêm 1 ca (nhập mã → huỷ thật → hoàn tiền mặt 42.501 + ví 499 = 43.000, không phải 43.499) và đột biến tương ứng.
2. NẶNG theo định nghĩa (đường nhận điểm; hệ quả là từ chối oan, không cộng sai) — `server/routes/signup-codes.js:191`, cửa cũ `nhanDiemMaBill`: `maGoc = String(req.body.code || '').trim().toUpperCase()`.
   - Dòng này không bỏ dấu cách hay gạch nối. Bill nay in mã "4821 7730". App cũ gửi đúng chữ khách gõ thì nhận 404 `MA_KHONG_TON_TAI`, trong khi phiếu NT7 và hợp đồng v60 ghi "/nhan-diem vẫn chạy song song".
   - C15–C17 chỉ gửi chuỗi 8 số liền, nên không thấy.
   - Khuôn K5 (luồng App cũ) + K4: chuẩn hoá chỉ áp cho cửa mới. Sửa: dùng `chuanMa` của `utils/maBill.js` ở cả cửa cũ, thêm ca gửi "xxxx xxxx".
3. NHẸ — `server/utils/doiSoat.js:310-311`, bảng KHOA của I1 (tra ngày của dòng lệch): chỉ có `CASE claimed_at / diem_nhan_luc`, chưa biết `nhap_luc`.
   - I1 nay báo cả mã chỉ nhập qua App (`bat_bien.js:47`). Với mã như vậy, ngày tra ra NULL → `xep` (dòng 482) xếp nó thành "không rõ ngày: ĐỎ ở mọi kỳ", không lọc theo kỳ được.
   - G3c gọi thẳng `BAT_BIEN.I1`, không qua `chayDoiSoat`, nên không thấy.
   - Khuôn K4: thêm cột "đã dùng" thì phải sửa cả chỗ tra ngày ở Đối soát.
4. NHẸ — `client/src/utils/hoaDon.js:385, :392`, mẫu xem trước `HOA_DON_MAU_LE` / `HOA_DON_MAU_FLASH`.
   - Vẫn dùng mã dạng cũ `'TQD-XXXXXXXXXXXX'`, `uu_dai: true`, và thiếu `het_han_luc`.
   - Hậu quả: màn Cài đặt in hoá đơn xem trước vẫn ra ô "MÃ ƯU ĐÃI KHÁCH MỚI" (chương trình đã tắt) và câu "trong 24 giờ" thay cho giờ hết hạn.
   - Khuôn K4: lối in mã thứ 5 bị sót (kế hoạch §9 chỉ kể 4 lối).
5. NHẸ — `client/src/components/InvoicePreview.jsx:639`, tờ dự phòng.
   - Khi máy chủ trả `signup_loi: null` (`orders.js:1550`: đơn không điểm, không tiền thừa), tờ in câu "Tạo tài khoản app trong 24h để nhận ưu đãi".
   - Bước 095 của chính việc này tắt ưu đãi, nên câu này nay hứa sai. Bill chính trong trường hợp đó không có ô mã → lệch NT9 ("như bill chính").
   - `trang_thai.md` ghi là "có từ trước" và để việc sau, nhưng file nằm trong Phạm vi; cách sửa chỉ là in câu khi `signup_loi` có.
   - Khuôn K4 / K5.
6. NHẸ — NT4: kế hoạch §8 dòng NT4 hứa ca "so chữ" (mỗi `code` / `ly_do_diem` trong hợp đồng kèm đúng câu). Chưa làm: `thu_HOPDONG_KH.js` chỉ kiểm có cửa và 2 mã mới.
   - Mình đối chiếu tay: mọi câu ở `HOP_DONG_API_KH.md` (Ghi chú v60) khớp với `nhapMaBill.js:23-107`, `signup-codes.js` (`LY_DO_DIEM`, `kiemDonCuaMa`, `LOI_RONG_AM`) và `nhanDiem.js:31-43`.
   - Nhưng chưa có khoá nào giữ cho khớp về sau. Khuôn K3.
7. NHẸ — `client/src/pages/Settings.jsx:1340`: chữ khách thấy trên màn có mã việc "LAM-TRON-1b: …" (LUAT §8 "dễ hiểu"). Cả thẻ vẫn cho sửa và lưu các ô `signup_*` không còn tác dụng (vòng 1 đã nêu, chưa trả lời) — xem mục Đơn giản.

Kiểm lỗi vòng 1 (đọc code thật):
1. I1/I2 biết `nhap_luc`: `bat_bien.js:44, :47, :56`; ca G3b/G3c; đột biến BV-I2-NHAP-LUC, BV-I1-WHERE-NHAP-LUC, VS-I1-LUC-BO-NHAP đều BẮT → đã sửa. Còn sót đường song song ở `doiSoat.js:310` (lỗi 3).
2. Hợp đồng đủ câu: đã sửa (đối chiếu tay ở trên); thiếu khoá (lỗi 6).
3. G2 đã đổi tên đúng việc nó làm. Nhánh S5 ghi rõ là phòng thủ. Căn cứ mình đã kiểm:
   - `orders.js:1942` đọc đơn TRONG giao dịch.
   - `database.js:1744-1760`: giao dịch mở lười, BEGIN IMMEDIATE ngay ở câu đầu.
   - Khẳng định đúng.
4. C1c/C1d: đã thêm. VS-CHI-NHAN-KHI-CO-TIEN-THUA BẮT, nhưng bắt qua HTTP 500 (`lyDo.code` của null ném lỗi), không phải qua lời 400 dự kiến. Vẫn đỏ đúng ca, nhưng chưa chứng minh câu kết luận (ghi chú K3).
5. Dòng riêng "Nhập mã trong App trước …": `client/src/utils/hoaDon.js:294`, `InvoicePreview.jsx:754`; ca B6, B6b, B10, I1b → đã sửa.
6. S12 không làm, có lý do và có ghi Phát hiện → chấp nhận.
7. Kết quả `npm test` đã ghi. `tu_chay/cong.js` để ở bước 11.4.

NGHI NGỜ:
- App cũ có cho gõ 8 số không? (Nếu ô nhập bị giới hạn 6 ký tự thì `/nhan-diem` thực tế chết với mã mới.) Không kiểm được ở kho này.
- `nhapMaBill.js:76` (`rongAm`) rollback luôn cả tiền thừa: vòng 1 đã nêu; S11 đã duyệt, hợp đồng có ghi.
- I8 nhận `hs_nhap` ∈ {1, k} mà không kiểm lý do ×1 (`bat_bien.js` khối LAM-TRON-1b trong I8).
- Đột biến BV-KIEM-DON-NHAP-MA cũng bắt qua 500 (`don` undefined), không qua câu kết luận. Hàng chặn thật thứ hai là `EXISTS (... status='completed')` trong câu chốt, không có đột biến riêng. Lớp đôi này chặn đủ khi đọc code.

NGHIỆM THU: 10/10 mục có bằng chứng · mục thiếu: không (có 2 mục kèm ghi chú).
1 ✓ A1–A9, B1, B3, B6, I1b, C20 · 2 ✓ B8, H2, H3 · 3 ✓ C1–C14, C1c, C1d · 4 ✓ D1–D3 + hợp đồng (chỉ đối chiếu tay — lỗi 6) · 5 ✓ E1 · 6 ✓ E2–E4 · 7 ✓ C15–C18, C17b (lỗi 2 về dạng mã in) · 8 ✓ C3b, F1, F2, F3 · 9 ✓ I1, B3 (lỗi 5) · 10 ✓ phần máy: v60 + nhật ký + ca v60 trong `thu_HOPDONG_KH`; thư App KH là việc của chat.
KHÔNG ĐẠT vì lỗi 1 (đường tiền thiếu khoá, đột biến sống) và lỗi 2.

Năm mục soát còn lại:
- K3: bài kiểm sự VẮNG của mẫu nguy hiểm thật: đua chen giữa đọc và ghi, khoá đôi. Marker suông không làm xanh được, vì E9b chỉ là phép phụ, bài chạy máy chủ thật. Lỗ là lỗi 1 và lỗi 6.
- K4: phần nhận mã đã sửa cả cửa mới, cửa cũ, bill, đối soát, xoá đơn, đơn thử, ẩn danh SĐT. Còn sót: lỗi 2, 3, 4.
- K5: luồng hợp lệ đi qua điều kiện mới — đơn không tiền thừa (C1c/C1d), đơn Flash chỉ có tiền thừa (C9), gửi lại cùng khách (C2), cửa cũ chiều ngược (C16), quầy bán mọi cách trả (B1). Chặn oan: lỗi 2.
- Đường tiền: không trường tiền nào lấy từ client; App chỉ gửi `ma`. Chốt mã, cổng `'cho'`, `ghiVi`, ghi điểm và `nhap_kq` nằm trong MỘT giao dịch và đều kiểm `changes` (`nhapMaBill.js:59-81`). Lỗ còn lại là lỗi 1.
- P1: dist khớp src (đã build so băm).

ĐƠN GIẢN:
- `nhapMaBill.js:22` (và cửa cũ) tra `UPPER(code) = ?`: không dùng được chỉ mục UNIQUE nên quét cả bảng, mà bảng có mỗi đơn một dòng. `chuanMa` đã đổi chữ hoa và mã lưu sẵn chữ hoa → viết `code = ?` là đủ.
- Trường chết, bỏ được ngay:
  - `ma_bill_het_han` (`orders.js:1550-1551`): quầy không đọc.
  - Tham số `ma` của `duongQr` (`client/src/utils/hoaDon.js:171`).
  - Nhánh `uu_dai` / `han_gio_uu_dai` / `ma_uu_dai` (`server/routes/hoaDon.js:75-77`, client `hoaDon.js:291`): chết sau bước 095.
- `Settings.jsx:1338-1420`: thẻ chương trình đã tắt vẫn cho sửa và lưu. Gọn hơn là bỏ hẳn thẻ, hoặc để chỉ xem.
- `ghiMaBill` (`maBill.js:37-38`): 2 câu kiểm trùng gộp được thành 1 câu `UNION ALL`, bớt một lượt gọi Turso trong giao dịch đơn.
- Tính năng tiền mới đã có quy tắc đối soát (I21 + khối `lam_tron.da_nhan`, `doiSoat.js:216-233`).

CHƯA SOÁT ĐƯỢC:
- `node tu_chay/cong.js chay`: chưa chạy (phiên chính để ở bước 11.4).
- `--day-du` trọn bộ: chỉ thay bằng build so băm; chưa chạy giả lập `cong_cu/gia_lap/chay.js`.
- 4 bài đọc lịch sử git không đo được vì kho nông; cổng PR mới đo thật.
- Hành vi App KH cũ (ô nhập mã, có bỏ dấu cách không).
- Project doc `TRA_LOI_APPKH_GUI_POS_16122026.md` không có trong kho.
- BEGIN IMMEDIATE trên Turso thật: chỉ suy từ `database.js`.

BÀI HỌC (đầu vào bước 11):
- KHOÁ: việc làm cho một trạng thái tiền chạy tới được lần đầu (ở đây `'da_nhan'`) → grep MỌI chỗ đọc trạng thái đó (`tienMatHoan`, `huyTienLe`, `doiSoat`, I21). Mỗi chỗ một ca + một đột biến. Mục NGHI NGỜ của người soát trên đường tiền phải được trả lời bằng ca, không được bỏ im.
- KHOÁ: thêm cột "đã dùng" → grep cả bảng KHOA của `server/utils/doiSoat.js`, không chỉ `bat_bien.js`.
- NGUYÊN TẮC (K5): cửa cũ giữ lại cho App cũ phải nhận được DẠNG MÃ MỚI như in trên giấy (dùng chung hàm chuẩn hoá). Ca thử gửi đúng chữ in thật ("4821 7730"), không chỉ chuỗi liền.
- NGUYÊN TẮC (K4): mẫu xem trước trong Cài đặt (`HOA_DON_MAU_*`) cũng là một lối in.
- NGUYÊN TẮC (K3): đột biến bị bắt qua HTTP 500 (`TypeError`) không chứng minh câu kết luận. Mẫu bắt nên khớp đúng mã hoặc câu mong đợi.
- Không dùng gì từ bộ nhớ. Không sửa file nào trong kho (`git status` sạch). Bản sao đột biến nằm ở `/tmp/claude-0/s/127430408483/scratchpad/dbx`; kết quả đột biến ở `/tmp/claude-0/s/127430408483/scratchpad/dotbien_v2.txt`; kết quả bộ kiểm ở `/tmp/claude-0/s/127430408483/scratchpad/kiemtra_v2.txt`.

File liên quan:
- /home/user/pos-tuquyduong/server/routes/orders.js
- /home/user/pos-tuquyduong/server/routes/signup-codes.js
- /home/user/pos-tuquyduong/server/routes/kh/nhapMaBill.js
- /home/user/pos-tuquyduong/server/utils/doiSoat.js
- /home/user/pos-tuquyduong/client/src/utils/hoaDon.js
- /home/user/pos-tuquyduong/client/src/components/InvoicePreview.jsx
- /home/user/pos-tuquyduong/client/src/pages/Settings.jsx
- /home/user/pos-tuquyduong/cong_cu/thu_LAMTRON1b.js
- /home/user/pos-tuquyduong/HOP_DONG_API_KH.md

## Vòng sửa 2 (sau soát độc lập vòng 2) — từng lỗi người soát nêu

1. NẶNG — nhập mã RỒI quầy huỷ thật: thêm ca C14b (`thu_LAMTRON1b.js`, đơn `huySau` 42.501 tiền mặt): khách nhập mã (499 vào ví, đơn `'da_nhan'`) → quầy huỷ
   thật → `pos_hoan_tien_mat` tiền mặt 42.501, ví giữ 499 (khách có lại đúng 43.000). Code `orders.js` `tienMatHoan` ĐÃ đúng (`['vao_vi', 'da_nhan']`) — C14b
   xanh trên code trước vá v2; khoá bằng đột biến BV-HOAN-TM-DA-NHAN (bỏ `'da_nhan'`) → BẮT ở C14b. Đã grep mọi chỗ đọc `'da_nhan'` của cột
   `tien_le_trang_thai`: `orders.js` `tienMatHoan` (C14b) + `huyTienLe` (C14, G2; nhánh đơn thử thu hồi — G1), `doiSoat.js` khối `lam_tron.da_nhan` (F1/F2).
   [sửa ở vòng sửa 4 — soát v3 lỗi 3: bản trước ghi nhầm `donThu.js` (G1); `donThu.js` không đọc cột này.] Lệnh: `grep -rn "'da_nhan'" server/` →
   `orders.js:1843` (tienMatHoan), `:1886` + `:1889` (huyTienLe, đơn thử), `doiSoat.js:218`, `kh/nhapMaBill.js:65` (chỗ ghi), `nang_cap/090_lam_tron.js:6`
   (chú thích); `doiQua.js:103, :183` là cột khác (`pos_doi_qua.trang_thai`).
2. NẶNG — `/nhan-diem` cũ nhận mã đúng chữ in: `signup-codes.js` `nhanDiemMaBill` dùng `chuanMa` của `utils/maBill.js` (MỘT hàm chuẩn hoá cho cả hai cửa).
   Ca C15 nay gửi "xxxx xxxx" (đúng chữ in) — trước vá ✗ C15 404. Đột biến BV-NHAN-DIEM-CHUAN-MA → BẮT. `/claim` (ưu đãi khách mới) để nguyên: nó trả
   `UU_DAI_DANG_TAT` trước khi tra mã. Hợp đồng dòng `/nhan-diem` ghi thêm "gửi nguyên chữ in — máy chủ bỏ khoảng trắng / gạch nối" (chỉ THÊM câu, không đổi
   trường; vẫn v60 vì v60 chưa phát hành ra App KH — đổi trong cùng nhánh).
3. NHẸ — Đối soát tra ngày dòng I1 theo `nhap_luc`: `doiSoat.js` bảng `KHOA.I1` lấy lần dùng MỚI NHẤT của `claimed_at` / `diem_nhan_luc` / `nhap_luc` (khối CASE
   cũ giữ nguyên chữ — neo đột biến VS-DS-I1-MIN của `viec/DOI-SOAT-1`, đã chạy lại: BẮT ở C7e). Ca G3d qua `chayDoiSoat` thật: kỳ chứa ngày nhập có dòng,
   kỳ 01.12 không (trước vá: dòng "trôi" sang mọi kỳ). Đột biến BV-DS-I1-NHAP-LUC + VS-DS-I1-MIN-NHAP → BẮT ở G3d.
4. NHẸ — mẫu xem trước ở Cài đặt (lối in thứ 5): `client/src/utils/hoaDon.js` `HOA_DON_MAU_LE` mã 8 số `48217730` + `het_han_luc`, bỏ `uu_dai`;
   `HOA_DON_MAU_FLASH` N = 0, không tiền thừa → không ô mã. Ca B6c (in "4821 7730" + "Nhập mã trong App trước 09:30 02/01"; Flash `ma_diem` null) và
   HD1 G75. Đột biến VS-MAU-XEM-MA-CU, BV-MAU-XEM-HET-HAN → BẮT ở B6c.
5. NHẸ — tờ dự phòng không hứa ưu đãi: `InvoicePreview.jsx` chỉ in dòng phụ khi `signup_loi` có. Ca I1c. Đột biến BV-IP-CAU-DU-PHONG-CU (đưa câu cũ trở lại)
   → BẮT. Phát hiện cùng nội dung ở dưới đã đánh dấu "đã sửa ở vòng sửa 2".
6. NHẸ — NT4 có khoá so câu: `thu_HOPDONG_KH.js` ca v60b lấy MỌI cặp (mã, câu) bằng regex từ `nhapMaBill.js`, `nhanDiem.js`, `kiemDonCuaMa`, `LY_DO_DIEM`,
   `LOI_RONG_AM` (22 cặp, phải ≥ 20 — không đọc được thì đỏ, không xanh oan) và đòi cả mã lẫn câu nằm trong "### Ghi chú v60". Phá tay một câu
   ("Mã không tồn tại") → ✗ v60b; trên gốc ✗ v60b (11 cặp). HOPDONG_KH 225 · 0.
7. NHẸ — `Settings.jsx`: bỏ tiền tố mã việc khỏi chữ chủ quán thấy. Thẻ không có nút bật lại chương trình (`grep -n signup_enabled client/src/pages/Settings.jsx`
   → 0 dòng; bước 095 đặt `signup_enabled = '0'`); các ô cũ còn lưu được nhưng không có tác dụng. Bỏ hẳn thẻ / để chỉ xem là việc dọn — ghi Phát hiện,
   không làm trong vòng sửa (tối giản thay đổi).
8. NGHI NGỜ "đột biến bắt qua HTTP 500": sửa cả hai.
   - VS-CHI-NHAN-KHI-CO-TIEN-THUA nay trả 400 rõ (`lyDo?.code || 'KHONG_CO_GI'`) → BẮT ở C1c với "HTTP 400 · KHONG_CO_GI" (câu kết luận: ca đòi 200 chỉ điểm).
   - BV-KIEM-DON-NHAP-MA nay bỏ kiểm đơn mà KHÔNG sập (đọc thẳng đơn) → chỉ còn câu chốt `EXISTS (... status = 'completed')` chặn → BẮT ở C12 với
     "HTTP 409 · MA_DA_DUNG" (ca đòi 400 DON_DA_HUY). Hai tầng chặn: tầng sau giữ tiền, tầng trước giữ đúng lời báo.
   - App cũ có cho gõ 8 số không: không kiểm được ở kho này (CHƯA KIỂM). `rongAm` rollback cả tiền thừa: S11 đã duyệt. I8 không kiểm lý do ×1: ghi Phát hiện.
9. ĐƠN GIẢN (người soát nêu) — KHÔNG làm trong vòng sửa, ghi Phát hiện: `UPPER(code) = ?` → `code = ?`; trường chết `ma_bill_het_han`, tham số `ma` của
   `duongQr`, nhánh `uu_dai` / `ma_uu_dai`; gộp 2 câu kiểm trùng `ghiMaBill`. Lý do: mỗi chỗ đổi đều kéo theo bài thử / đột biến đang khoá chúng (B3,
   BV-HET-HAN-POST-ORDERS, VS-QR-MANG-MA…) — làm riêng một việc dọn cho gọn và có soát riêng.

### Kiểm sau vòng sửa 2 (17.12.2026)
- `thu_LAMTRON1b` 78 · 0 (trước vá v2 73 · 5; gốc 3 · 75) · `thu_HD1` 159 · 0 (gốc 152 · 7) · `thu_HOPDONG_KH` 225 · 0 (gốc 220 · 2) · `thu_DOISOAT1` 138 · 0 ·
  `thu_TRAMMAC1` 64 · 0 · `thu_LAMTRON1` 82 · 0 · `thu_gia_lap` 190 · 0 · `bash ban_mau_pos/chay_thu.sh` 371 · 0.
- Đột biến mới / sửa: 9 · BẮT 9; đủ bộ `python3 viec/LAM-TRON-1b/dot_bien.py`: TỔNG 62 · BẮT 62 · SỐNG 0 · HỎNG 0 · LẠC 0. `viec/DOI-SOAT-1/dot_bien.py VS-DS-I1-MIN` BẮT (đối chứng 138 · 0).
- `(cd client && npm run build)` → commit `90fc366`.
- `npm test -- --day-du`: "dist đã commit KHỚP với src hiện tại" ✓; đúng 4 dòng ✗ — cùng 4 bài đọc lịch sử git (`thu_BH2` G1, `thu_SAOLUUDEM1` B3,
  `thu_NDAPI1` A2, `thu_INCHU1` S1) đỏ vì kho máy mây nông, như vòng 1; không bài nào khác đỏ. Cổng PR (kho đủ lịch sử) là chỗ đo thật.

## Soát độc lập — vòng 3, vòng cuối (`/ra-soat`, agent độc lập, chép nguyên văn)

KHÔNG ĐẠT — nhưng chỉ còn lỗi NHẸ. Không lỗi nào đụng tiền, điểm, ví, bảo mật, ngoài Phạm vi hay file Cấm. Theo LUAT_XAY_APP §6.5 thì phiên chính tự làm vòng sửa 4 trong phiếu, không cần hỏi chủ quán.

Nói ngắn: cả 7 lỗi của vòng 2 (và mục nghi ngờ "đột biến bắt qua 500") đã sửa thật. Mình đọc lại code, chạy lại bài thử và đột biến cho từng lỗi. Đường tiền của cửa mới và của huỷ đơn chắc. Soát lại toàn nhánh ra 5 lỗi nhẹ và 2 chỗ nên làm gọn.

**Đã chạy trong lượt này**
- `node cong_cu/thu_LAMTRON1b.js` trên HEAD: 78 đạt · 0 hỏng.
- Cùng bài trên cây gốc `goc2` (bài thử giống hệt HEAD, `cmp` cho kết quả SAME): 3 đạt · 75 hỏng. Ba ca xanh là B2, C18, F3.
- `python3 viec/LAM-TRON-1b/dot_bien.py` chạy riêng 9 đột biến của vòng sửa 2: đối chứng 78 · 0, BẮT 9/9.
  - BV-HOAN-TM-DA-NHAN bắt ở C14b; BV-NHAN-DIEM-CHUAN-MA ở C15; BV-DS-I1-NHAP-LUC và VS-DS-I1-MIN-NHAP ở G3d; VS-MAU-XEM-MA-CU và BV-MAU-XEM-HET-HAN ở B6c; BV-IP-CAU-DU-PHONG-CU ở I1c.
  - VS-CHI-NHAN-KHI-CO-TIEN-THUA bắt ở C1c với HTTP 400; BV-KIEM-DON-NHAP-MA bắt ở C12 với 409 MA_DA_DUNG. Cả hai nay bắt đúng câu kết luận, không còn qua 500.
- `python3 viec/DOI-SOAT-1/dot_bien.py VS-DS-I1-MIN`: BẮT ở C7e (đối chứng 138 · 0). Neo của việc cũ còn sống.
- `node cong_cu/thu_HOPDONG_KH.js`: 225 · 0, ca v60b có 22 cặp.
- `node kiem_tra_truoc_khi_giao.js --day-du`: "dist đã commit KHỚP với src hiện tại" ✓. Đúng 4 ✗: thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2, thu_INCHU1 S1. Cả 4 đọc lịch sử git, mà kho máy mây nông.

**Kiểm 7 lỗi vòng 2 (đọc code thật)**
1. Hoàn tiền mặt khi đơn đã ở `'da_nhan'`: `server/routes/orders.js:1842` có `['vao_vi','da_nhan']`, ca C14b khoá, đột biến BẮT → đã sửa.
2. `/nhan-diem` cũ chuẩn hoá mã: `server/routes/signup-codes.js:191` dùng `chuanMa`, C15 gửi "xxxx xxxx" → đã sửa. `/claim` trả `UU_DAI_DANG_TAT` trước khi tra mã (`signup-codes.js:352-355`) → để nguyên là đúng.
3. Đối soát tra ngày dòng I1: `server/utils/doiSoat.js:310-313` lấy lần dùng mới nhất của CASE cũ và `nhap_luc`, G3d chạy qua `chayDoiSoat` thật → đã sửa.
4. Mẫu xem trước ở Cài đặt: `client/src/utils/hoaDon.js:385,392` dùng mã 8 số + `het_han_luc`, bỏ `uu_dai` → đã sửa.
5. Tờ dự phòng không hứa ưu đãi: `client/src/components/InvoicePreview.jsx:638` → đã sửa. Còn lệch nhỏ khác, xem lỗi 5 dưới.
6. Khoá so câu NT4: có ca v60b, nhưng regex bỏ sót một câu (lỗi 1 dưới).
7. `client/src/pages/Settings.jsx:1341` đã bỏ mã việc khỏi chữ chủ quán thấy.

LỖI TÌM ĐƯỢC:
1. `cong_cu/thu_HOPDONG_KH.js:120-121` — ca v60b chỉ bắt câu viết trong dấu nháy đơn. Câu của `MA_HET_HAN` (`server/routes/kh/nhapMaBill.js:32`) viết bằng template literal nên không được khoá. Đếm tay đúng 22 cặp, thiếu MA_HET_HAN. Hôm nay hợp đồng `HOP_DONG_API_KH.md:103` vẫn đúng câu, nhưng sửa câu này trong code thì bài vẫn xanh. — K3 (khoá hở) — NHẸ.
2. `viec/LAM-TRON-1b/dot_bien.py` — kế hoạch đã duyệt (`ke_hoach.md:192`) hứa đột biến "hạn đo bằng `Date.now` trần", nhưng 62 đột biến không có cái nào như vậy (`--liet-ke`). Hành vi đã được đồng hồ giả của bài thử che (`thu_LAMTRON1b.js:19`). Thêm đột biến, hoặc ghi lý do bỏ. — K3 / lệch kế hoạch — NHẸ.
3. `viec/LAM-TRON-1b/trang_thai.md:339` ghi "đã grep mọi chỗ đọc 'da_nhan' … `donThu.js` (G1)". Nhưng `grep -c "da_nhan\|tien_le_trang_thai" server/utils/donThu.js` ra 0. Đường đơn thử nằm ở `orders.js:1885` (`huyTienLe`). — K1 — NHẸ.
4. Hai câu khẳng định sai về Cài đặt:
   - `server/nang_cap/095_nhap_ma_bill.js:5` ghi "thẻ ở Cài đặt đã bỏ". Thật ra thẻ vẫn còn, chỉ đổi tên (`Settings.jsx:1339`); chỉ công tắc bật bị bỏ.
   - Tên ca I2 (`cong_cu/thu_LAMTRON1b.js:599`) "Cài đặt không còn thẻ" cũng sai cùng kiểu: ca chỉ kiểm chữ "Ưu đãi khách mới" vắng mặt.
   - Chú thích code cũng là khẳng định (KHUON_LOI K1, TU-CHAY-6). — K1 — NHẸ.
5. `server/routes/orders.js:1548-1551` — chữ ô mã của tờ dự phòng hứa điểm khi bill chính không hứa.
   - `coDiem` chỉ xét `loyalty_enabled && !flashApplied`.
   - Bill chính (`server/routes/hoaDon.js:82-86` → `tinhDiemNhanMa`) còn xét đơn không đủ điểm (DON_KHONG_DU_DIEM) và đơn chưa thu.
   - Hệ quả: đơn nhỏ hơn mức tích điểm thì tờ dự phòng in "MÃ NHẬN ĐIỂM · Nhập mã trong App trước …", còn bill chính không có ô mã. Lệch NT9 ("như bill chính").
   - Ngoài ra, khi `signup_loi` null, tờ dự phòng vẫn in ô "MÃ ĐƠN HÀNG" kèm mã (`orders.js:1550`, `InvoicePreview.jsx:626-633`), trong khi bill chính không có ô.
   - Không mất tiền: App trả 400, mã không bị tiêu. — K4 (hai biểu thức cho cùng một vị từ "có gì để nhận") — NHẸ.

NGHI NGỜ:
- Chốt mã của cửa mới (`nhapMaBill.js:61-62`, phần `EXISTS … status='completed'`) không có đột biến riêng. Mình đọc code thì thấy hai lớp sau vẫn chặn đủ khi đua huỷ: cổng `= 'cho' AND status='completed'` ở `:65`, và EXISTS trong `ghiDiemMaBill` (`signup-codes.js:318`). Chưa đo bằng đột biến.
- `rongAm` rollback luôn phần tiền thừa (`nhapMaBill.js:76`): S11 đã duyệt, hợp đồng có ghi.
- I8 nhận `hs_nhap` ∈ {1, k} mà không kiểm vì sao ×1: đã ghi Phát hiện.

NGHIỆM THU: 10/10 mục có bằng chứng · mục thiếu: không.
1. A1–A9, B1, B3, B5, B6, B6c, I1b, C20.
2. B8, H2, H3.
3. C1–C14b, C1c, C1d, C11, C12, C13–C13c.
4. D1–D3 + v60b. Câu MA_HET_HAN chưa khoá (lỗi 1).
5. E1.
6. E2–E4.
7. C15–C17b. Một đường ghi điểm `ghiDiemMaBill` (`signup-codes.js:313`); C18 cho phần ưu đãi khách mới tắt an toàn.
8. C3b, F1, F2, F3, G3d.
9. I1, I1c, B3. Lệch nhỏ ở lỗi 5.
10. Phần máy: v60 + nhật ký + thu_HOPDONG_KH. Thư gửi App KH là việc của chat.

Năm câu soát khác:
- **K3:** bài kiểm việc mẫu nguy hiểm VẮNG MẶT. Đua chen đúng giữa đọc và ghi, đột biến khoá đôi bắt được. Marker suông không làm xanh được, vì bài chạy máy chủ thật trên kho tạm.
- **K4:** đã grep mọi chỗ đọc `'da_nhan'` (`orders.js:1842,1885`, `doiSoat.js:218`). Đã grep mọi chỗ đọc `nhap_luc`: `hoaDon.js:72,82`, `orders.js:2257`, `signup-codes.js:212,320`, `bat_bien.js` I1/I2/I8, `doiSoat.js:311`, `donThu.js:50,57`, `xoaTaiKhoan.js:55`. Chỉ một chỗ sinh mã (`maBill.js:39`). Không sót gì ngoài lỗi 5.
- **K5 — các luồng hợp lệ qua điều kiện mới:** đơn tiền mặt chẵn và đơn chuyển khoản (C1c/C1d); đơn Flash có tiền thừa (C9); gửi lại cùng khách (C2, C13); cửa cũ rồi cửa mới cùng khách (C16); mã cũ 6 ký tự (C20); mã gõ có cách hoặc gạch (C4, C15); quầy bán mọi cách trả (B1); huỷ thật sau khi khách đã nhận (C14b). Không thấy luồng nào bị chặn oan.
- **Đường tiền:** App chỉ gửi `ma`. Tiền thừa lấy từ CSDL (`nhapMaBill.js:40-41`), điểm tính bằng `tinhDiemNhanMa`. Mọi lệnh ghi nằm trong MỘT giao dịch và đều kiểm `changes` (`:59-81`).
- **P1:** dist khớp src.

ĐƠN GIẢN:
- `server/routes/kh/nhapMaBill.js:40` đọc lại `lam_tron, tien_le_trang_thai` ngay sau khi `kiemDonCuaMa` vừa đọc đơn (`signup-codes.js:55`). Thêm 2 cột vào câu đó thì bớt một lượt gọi Turso.
- `server/routes/orders.js:1492-1502` vẫn sinh mã bill cho đơn có SĐT. Nhưng S7 đã ẩn mã ở mọi lối in (`orders.js:1536`, `hoaDon.js:71`), và cửa mới từ chối loại đơn này (DON_DA_TICH_DIEM). Mỗi đơn có tài khoản sinh ra một dòng chết và 2–3 câu SQL thừa → nên thêm vào việc dọn đã ghi ở Phát hiện.
- Các mục đã có trong Phát hiện (UPPER(code), `ma_bill_het_han`, nhánh `uu_dai`, gộp câu kiểm trùng): đồng ý để một việc dọn riêng.
- Đối soát cho tính năng tiền mới đã có: I21 + khối `lam_tron.da_nhan` / `cho` / `het_han` (`doiSoat.js:214-223`).

CHƯA SOÁT ĐƯỢC:
- Chưa chạy `node tu_chay/cong.js chay` và `bash ban_mau_pos/chay_thu.sh` trong lượt này.
- 53 đột biến còn lại: không chạy lại (lượt này chỉ chạy 9 đột biến của vòng sửa 2). Code của chúng không đổi kể từ vòng 2 (vòng 2 đã chạy đủ, 55/55 BẮT).
- 4 bài đọc lịch sử git không đo được vì kho nông.
- BEGIN IMMEDIATE trên Turso thật: chỉ suy từ `database.js`.
- Hành vi App KH cũ (ô nhập 8 số, có bỏ dấu cách không): không có ở kho này.
- Project doc `TRA_LOI_APPKH_GUI_POS_16122026.md`: không có trong kho.

BÀI HỌC:
- **KHOÁ:** ca so câu hợp đồng phải bắt cả câu viết bằng template literal (`` `…${}` ``). Tốt hơn là đếm số `loi(`/`code:` trong file và đòi bằng số cặp bắt được, để câu viết khác kiểu không lọt.
- **KHOÁ:** mỗi đột biến kế hoạch đã duyệt hứa phải có trong `dot_bien.py`, hoặc có một dòng lý do bỏ. Người gác có thể so danh sách ở §8 với `--liet-ke`.
- **NGUYÊN TẮC (K4):** chữ hứa trên tờ dự phòng và ô mã của bill chính phải gọi CÙNG một vị từ "có gì để nhận" (`tinhDiemNhanMa` + tiền thừa), không dựng biểu thức riêng.
- **NGUYÊN TẮC (K1):** câu "đã grep mọi chỗ" trong trạng thái phải dán kèm đúng lệnh grep và kết quả.
- Không dùng gì từ bộ nhớ. Không sửa file nào trong kho.

File liên quan:
- /home/user/pos-tuquyduong/cong_cu/thu_HOPDONG_KH.js
- /home/user/pos-tuquyduong/viec/LAM-TRON-1b/dot_bien.py
- /home/user/pos-tuquyduong/viec/LAM-TRON-1b/trang_thai.md
- /home/user/pos-tuquyduong/server/nang_cap/095_nhap_ma_bill.js
- /home/user/pos-tuquyduong/server/routes/orders.js
- /home/user/pos-tuquyduong/server/routes/kh/nhapMaBill.js
- /home/user/pos-tuquyduong/server/routes/signup-codes.js

## Vòng sửa 4 (LUAT_XAY_APP §6.5 — lần soát cuối chỉ còn lỗi NHẸ: sửa ngay trong phiếu, không gọi soát nữa)

1. Lỗi 1 (K3 — khoá so câu hở): `cong_cu/thu_HOPDONG_KH.js` ca v60b bắt thêm câu viết bằng template literal (so phần chữ trước `${`, vd MA_HET_HAN
   "Mã đã hết hạn lúc") và ĐẾM mọi lời gọi `loi(<số>, '<MÃ>', …)` của `nhapMaBill.js` + `nhanDiem.js`: số gọi phải BẰNG số bắt được (câu viết kiểu khác
   không lọt). HEAD 225 · 0 (23 cặp, gọi 11 · bắt 11). Phá tay (rồi trả lại bằng `git show HEAD:… >`): đổi câu MA_HET_HAN → ✗ v60b "MA_HET_HAN "Mã quá hạn
   từ""; đổi một câu sang `String('…')` → ✗ v60b "gọi 11 · bắt 10". Gốc 220 · 2 (v60, v60b). Không có đột biến tự động: `dot_bien.py` không chép
   `HOP_DONG_API_KH.md` vào bản sao (ghi ở CHƯA KIỂM).
2. Lỗi 2 (kế hoạch §8 hứa "hạn đo bằng `Date.now` trần"): thêm VS-HAN-DATE-NOW-TRAN (`conHanMa` so `Date.now()` với giờ VN không hậu tố → mã sống thêm
   7 giờ) → BẮT ở A7 `[true,true,true]` (24:00:01 vẫn "còn").
3. Lỗi 3 (K1): câu "`donThu.js` (G1)" ở Vòng sửa 2 mục 1 sửa tại chỗ, kèm đúng lệnh grep và kết quả.
4. Lỗi 4 (K1): chú thích `server/nang_cap/095_nhap_ma_bill.js:5` nay ghi đúng — Cài đặt bỏ công tắc bật, thẻ cũ còn và đổi tên. Ca I2 đổi tên đúng việc nó
   kiểm và kiểm THÊM đúng lời hứa "không chỗ bật lại": Cài đặt không có `signup_enabled` (`grep -c signup_enabled client/src/pages/Settings.jsx` → 0).
   Đột biến VS-CAI-DAT-CONG-TAC (đưa `signupCfg.signup_enabled` vào thẻ) → BẮT ở I2. Gốc ✗ I2.
5. Lỗi 5 (K4 — hai biểu thức cho một vị từ): tờ dự phòng (`server/routes/orders.js`, lời `POST /orders`) nay gọi CÙNG hàm với bill chính —
   `dungMaNhanDiem` của `server/routes/hoaDon.js` (đã xuất thêm) trên dòng đơn vừa tạo: có điểm → "MÃ NHẬN ĐIỂM"; chỉ tiền thừa → "MÃ NHẬN TIỀN THỪA";
   không có gì để nhận → KHÔNG gửi chữ ô (`signup_nhan` / `signup_loi`), `signup_code` VẪN trả (trường đang dùng); `InvoicePreview.jsx` chỉ in ô mã khi có
   CẢ mã lẫn chữ ô → không ô (như bill chính, cả ô "MÃ ĐƠN HÀNG" cũ). Bỏ biểu thức riêng `coDiem` + import `hetHanMa`, `docCauHinhNhanDiem` không còn dùng ở
   `orders.js`. Ca B3c (đơn 500đ: dưới mức tích điểm, không tiền thừa — bill chính không ô; lời POST có mã, không chữ ô), B3d (đơn 501đ: không điểm, tiền
   thừa 499 — cả hai "MÃ NHẬN TIỀN THỪA") và I1d (vẽ tờ dự phòng thật: có mã, không chữ ô → không in mã). Trước vá ✗ B3c "MÃ NHẬN ĐIỂM", ✗ B3d; gốc ✗ B3c,
   B3d, I1d. Đột biến VS-DU-PHONG-HUA-KHI-KHONG-CO, BV-DU-PHONG-MA-DON-HANG (đưa ô "MÃ ĐƠN HÀNG" cũ trở lại) → BẮT ở B3c; VS-DU-PHONG-LUON-DIEM → BẮT ở
   B3d; BV-IP-O-MA-KHI-KHONG-CHU (tờ in ô khi chỉ có mã) → BẮT ở I1d. Neo của VS-CAU-BILL-KHONG-GIO, BV-HET-HAN-POST-ORDERS dời theo code mới — vẫn BẮT ở B3.
   - Lần vá đầu xoá luôn `signup_code` (`signup_code: null`) → `npm test` ĐỎ `thu_HD1` A12 / A13 (bài lấy mã đơn Flash từ lời POST /orders). Phép kiểm đúng
     (K8): bản vá đã bỏ một trường đang dùng. Sửa: giữ trường, tờ dự phòng quyết định ô theo chữ ô. HD1 159 · 0, P2223 45 · 0.
   - K5 — luồng hợp lệ qua chỗ đổi: vãng lai có điểm + tiền thừa (B3 "MÃ NHẬN ĐIỂM", câu "· Tiền thừa +499đ"); vãng lai thường (`thu_P2223` E1d); Flash có
     SĐT (E1c) và đơn có tài khoản (B4) — không mã như cũ (nhánh `phone` đứng trước); chỉ tiền thừa (B3d); đơn nạp / gift không mã (nhánh `signupCode`
     trống, không đổi). Đơn chưa thu (nợ) nay không ô mã — đúng như bill chính (`hoaDon.js` `donHopLe`).
   - Đổi thêm: `POST /orders` của đơn vãng lai đọc thêm dòng đơn + các câu của `dungMaNhanDiem` (mã, cấu hình, dữ liệu điểm) — SAU khi đơn đã ghi, trong
     `try/catch` trả `{}` (lỗi không làm hỏng đơn — luật cũ giữ nguyên).
6. NGHI NGỜ của người soát (EXISTS trong câu chốt `nhapMaBill.js` không có đột biến riêng): chưa đo — ghi Phát hiện. `rongAm`, I8: đã có ở Phát hiện.
7. ĐƠN GIẢN (2 gợi ý mới: gộp câu đọc `lam_tron` vào `kiemDonCuaMa`; không sinh mã bill cho đơn có SĐT) — ghi vào việc dọn ở Phát hiện, không làm ở
   vòng sửa (mỗi chỗ kéo theo bài / đột biến đang khoá nó).

### Kiểm sau vòng sửa 4 (17.12.2026)
- `thu_LAMTRON1b` 81 · 0 (trước vá v4 78 · 2: ✗ B3c, ✗ B3d; gốc 3 · 78) · `thu_HOPDONG_KH` 225 · 0 (gốc 220 · 2).
- `thu_HD1` 159 · 0 · `thu_P2223` 45 · 0 · `bash ban_mau_pos/chay_thu.sh` 371 · 0.
- Đột biến vòng 4 chạy riêng: 8 · BẮT 8 (hai đợt); đủ bộ `python3 viec/LAM-TRON-1b/dot_bien.py`: đối chứng 81 · 0, TỔNG 68 · BẮT 68 · SỐNG 0 · HỎNG 0 · LẠC 0.
- `(cd client && npm run build)` → commit `1956649`.
- `npm test -- --day-du`: PASS 235 · FAIL 4 · CẢNH BÁO 2 — "dist đã commit KHỚP với src hiện tại" ✓; 4 FAIL là cùng 4 bài đọc lịch sử git (kho máy mây
  nông: `thu_BH2` G1, `thu_SAOLUUDEM1` B3, `thu_NDAPI1` A2, `thu_INCHU1` S1). Lần chạy trước đó (bản vá đầu, `signup_code: null`) FAIL 5 — thêm `thu_HD1` A12.

SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật (`/soat-bao-mat`, bước 8b — agent độc lập chỉ đọc, chép nguyên văn)

Số lỗi bước 2 (tìm): 0 · sau lọc (bước 3): 0 — bước 2 không tìm được lỗ hổng nên không có bước lọc.

# Soát bảo mật nhánh `viec/LAM-TRON-1b` (b088728^..HEAD, bỏ qua client/dist)

**Kết luận: Không tìm thấy lỗ hổng** nào đạt ngưỡng tin cậy ≥ 0,8 (mức HIGH hoặc MEDIUM).

Tôi chỉ đọc code (git diff, grep, đọc file). Không sửa file, không commit, không chạy bài thử.

## Các đường đã soát (file:dòng đọc trong lượt này)

### 1. Xác thực, phân quyền, nguồn SĐT
- `server/routes/kh/index.js:571`: `POST /nhap-ma-bill` gắn sau `router.use(xacThucKhach)` (dòng 304), rồi tới `chanChuaDongY`, rồi `nhanQuaToken` (giữ lượt trước khi vào hàm).
- `nhapMaBill.js:100`: SĐT lấy từ `req.khach.phone` (token). Thân yêu cầu chỉ mang `code`. Ví và điểm đều ghi cho SĐT trong token (dòng 67, 73).
- Lời trả `traLoi` (`nhapMaBill.js:90-96`) chỉ đọc ví và điểm của chính SĐT trong token. Không lộ SĐT người khác.
- Gửi lại mã đã dùng: SĐT khác nhận 409 `MA_DA_DUNG` (dòng 27). Chỉ đúng người đã nhập mới được 200 kèm kết quả lưu trong `nhap_kq`. `nhap_kq` không chứa SĐT.

### 2. Đoán mã 8 số (theo tiền lệ của kho, đây là lỗi xác thực)
- Mã sinh bằng `crypto.randomInt` (`server/utils/maBill.js:13`), không đoán được.
- Mỗi lần thử, kể cả lần sai, đều qua `giuLuotNhanMa`. Hàm này chèn lượt và kiểm trần trong một câu SQL: tối đa 10 lần / SĐT / giờ và 30 lần / IP / giờ (`server/utils/maKhach.js:26-27, 136-146`). Trần dùng chung với `/nhan-diem` và `/nhan-ma-bill`.
- Không gian mã là 10⁸, mỗi mã hạn 24 giờ. Muốn trúng phải cần số tài khoản (mỗi tài khoản cần SĐT có xác minh mã) cỡ hàng chục nghìn. Vì vậy không có đường dò mã khả thi.
- Cửa cũ `/api/pos/signup-codes/nhan-diem` và `/claim` đều cần JWT nhân viên hoặc khoá dịch vụ (`signup-codes.js:188, 339`). Không có cửa công khai nào dò được mã.
- QR trên bill không còn mang mã (`client/src/utils/hoaDon.js`: `duongQr` không còn tham số mã).
- `giayChoNhanMa` (`maKhach.js:150-158`): tên cột `${cot}` là hằng viết sẵn trong code, không phải chuỗi người dùng gửi. Không có SQL injection.

### 3. Tiền và điểm: nhận hai lần, nhận chéo, đua
- Phần tiền thừa: số tiền lấy từ `pos_orders.lam_tron` do máy chủ tính (`nhapMaBill.js:40-41`). Câu ghi có cổng `tien_le_trang_thai = 'cho' AND status='completed'` và kiểm `changes === 1` (dòng 65-66).
- Chốt mã: `nhap_luc IS NULL` cùng điều kiện đơn còn `completed`, kiểm `changes` (dòng 61-63). Thua đua thì rollback và đọc lại.
- Phần điểm đi qua `ghiDiemMaBill` (`signup-codes.js:~313-335`): chiếm `diem_nhan_luc IS NULL`, có chốt "lần đầu" ngay trong câu, đơn còn `completed`, và `(cuaMoi OR nhap_luc IS NULL)`. Nhờ vậy cửa cũ không chiếm được mã đã nhập qua App. Thêm vào đó, `nhanDiemMaBill` chặn sớm `diem_nhan_luc || nhap_luc` (dòng ~212).
- Khi `chiemHong` hoặc `rongAm`, hàm đã rollback, nên khoản tiền thừa đã ghi trong cùng giao dịch cũng bị huỷ. Không có lần ghi ví mồ côi.
- Đi chéo giữa cửa cũ và cửa mới với hai SĐT khác nhau đều bị chặn: dòng 26-31 ở cửa mới, cột `nhap_luc` ở cửa cũ.
- Hệ số nhân điểm do máy chủ tự tính (`heSoNhapMa`, `signup-codes.js:~175-180`). Khách không gửi được hệ số, điểm hay tiền.
- Đơn có SĐT (`order_customer_phone`) bị từ chối (`DON_DA_TICH_DIEM` / `BILL_SDT_KHAC`, dòng 35-36). Đơn huỷ, hoàn hoặc chưa thu bị chặn qua `kiemDonCuaMa`.
- Huỷ đơn: `tienMatHoan` trừ phần `da_nhan` (`orders.js:1841-1845`), nên không hoàn tiền mặt hai lần. Đơn thử thu hồi tiền thừa từ đúng SĐT đã nhận qua dòng ví âm (`orders.js:1886-1895`), có cổng `= 'da_nhan'` và kiểm `changes`.
- Xoá đơn giữ lại mã đã nhập qua App (`orders.js:~2258`).

### 4. Dữ liệu cá nhân và xoá tài khoản
- Cột `nhap_phone` đã thêm vào danh sách ẩn danh (`server/utils/xoaTaiKhoan.js:55`) và danh sách dọn đơn thử (`server/utils/donThu.js:50, 57`).

### 5. Injection và XSS
- Mọi câu SQL mới đều dùng tham số `?`: `nhapMaBill.js`, `maBill.js:37-39`, `doiSoat.js` (I1), bước `095_nhap_ma_bill.js`.
- Phía client (`InvoicePreview.jsx`, `hoaDon.js`) hiển thị bằng React. Chuỗi mới (`het_han_luc`, `nhomMa`) do máy chủ dựng từ số và giờ. Không có chỗ mới đưa thẳng HTML ra màn hình hay giấy in.

## Ghi nhận nhỏ (dưới ngưỡng, không xếp là lỗ hổng)
- **`/claim` không kiểm `nhap_luc`** (`signup-codes.js:366`). Mã đã nhập qua App vẫn có thể bị người khác dùng để nhận voucher khách mới nếu `signup_enabled` được bật lại. Hiện bước 095 đã tắt công tắc này và màn Cài đặt đã bỏ nút bật, nên chưa khai thác được. Tin cậy 3/10.
- **Lời báo `MA_HET_HAN` để lộ giờ in của một mã tồn tại** (`nhapMaBill.js:32`). Mỗi lần dò vẫn bị giới hạn lượt, nên tác động rất thấp. Tin cậy 2/10.

## Ghi chú cho phiên chính
- Bộ nhớ của kho không có ghi chú nào. Không dùng dữ liệu bộ nhớ trong báo cáo này.
- Không có điều gì mới cần lưu vào bộ nhớ.

SOÁT BẢO MẬT: ĐẠT

## Câu hỏi
- (Phiên đầu) X1–X11 ở `ke_hoach.md` mục 10 — ĐÃ TRẢ LỜI ở `87660cb` (duyệt theo đề xuất, X11 thêm `Customers.jsx`, X9 sửa luôn). Không còn câu mở.

## Phát hiện
- (soát v1) Tờ dự phòng, đơn KHÔNG điểm và KHÔNG tiền thừa: máy chủ trả `signup_nhan: 'MÃ ĐƠN HÀNG', signup_loi: null` (`server/routes/orders.js:1550`),
  tờ in câu dự phòng "Tạo tài khoản app trong 24h để nhận ưu đãi" (`client/src/components/InvoicePreview.jsx:639`) — hứa ưu đãi đúng lúc không có ưu đãi.
  Có từ trước việc này (gốc `orders.js:1578` `'Ma don hang', signup_loi: null`). Không sửa — đề xuất việc sau: chỉ in câu khi `signup_loi` có.
  → ĐÃ SỬA ở vòng sửa 2 (người soát v2: file trong Phạm vi, lệch NT9) — ca I1c.
- (soát v1) `ma_bill_het_han` trong lời `POST /orders` (`orders.js:1550-1551`) quầy không đọc ở đâu (grep `client/src` → 0); ca B3 khoá nó. Kế hoạch §S12
  định chép sang `InvoicePrint.jsx` nhưng tờ dự phòng đã lấy giờ từ `signup_loi`. Có thể bỏ trường ở việc sau (đổi B3 + đột biến BV-HET-HAN-POST-ORDERS).
- Project doc `claude/TRA_LOI_APPKH_GUI_POS_16122026.md` (7 đề nghị App KH, phiếu dẫn) KHÔNG có trong kho — máy chưa đọc được; kế hoạch theo chữ phiếu.
  Tên trường 429: phiếu ghi `thu_lai_sau`; hợp đồng đang có `thu_lai_sau_giay` (`POST /don`, `server/utils/donApp.js:365`) → câu X1.
- `server/utils/doiSoat.js:219–222`: tiền thừa `cho` đếm "còn hạn" khi `created_at + hạn > bây giờ`, còn cửa nhận mã (`signup-codes.js` `daQua > hanGio`) và bill
  (`hoaDon.js` `gioDaQua <= hanGio`) cho nhận ĐÚNG giây hết hạn → ở đúng giây đó Đối soát báo "hết hạn" mà khách vẫn nhận được. Kế hoạch gom về MỘT vị từ (mục 6).
- `server/utils/doiSoat.js:219–222`: khối làm tròn không lọc `status` cho `cho` / hết hạn — đơn vãng lai `cho` bị DUYỆT HOÀN (`refunds.js`, đơn → `refunded`) vẫn đếm
  "chờ nhận" rồi "hết hạn" (cửa nhận mã từ chối đơn hoàn). Thuộc 1a (duyệt hoàn); ghi lại, kế hoạch hỏi chủ quán ở X9 có sửa luôn trong 1b không.
- `client/src/pages/Customers.jsx:185` (ngoài Phạm vi): ô "mã bill" khi quầy thêm khách gọi `/signup-codes/claim` — sau khi tắt ưu đãi khách mới (X4) gõ mã
  luôn báo `UU_DAI_DANG_TAT` (khách vẫn lưu) → câu X11.
- Soát kế hoạch (agent phụ chỉ đọc): 2 NẶNG (phép D1 Đối soát báo oan; cột SĐT mới thiếu ở ẩn danh xoá tài khoản) + 8 VỪA / NHẸ — đã sửa vào `ke_hoach.md` mục 12.
- `server/utils/voucherCode.js` `generateVoucherCode` dùng `Math.random` (không an toàn để làm mã nhận tiền) — 1b không dùng nó cho mã bill nữa (mã mới qua
  `crypto.randomInt`); voucher giữ nguyên (ngoài việc).
- (phiên `tiep`) X10 — hạn mã theo cài đặt `nhandiem_han_gio` HIỆN TẠI (không chốt hạn lúc in): chủ quán đổi hạn thì mọi mã đang chờ đổi theo (bill đã in vẫn
  ghi giờ cũ). Giữ theo đề xuất đã duyệt; ghi lại để chat biết.
- (phiên `tiep`) `ban_mau_pos/thu/thu_kh.js` (NGOÀI Phạm vi) dòng 30 / 34 khoá dạng mã cũ `XXXX-XXXX` và nhãn "QR nhận điểm" của bản mẫu → bản mẫu giữ dạng mã
  cũ + nhãn cũ, chỉ đổi dòng tiền thừa + giờ hết hạn + "Quét để tải App". Đề xuất việc sau: thêm `thu_kh.js` vào Phạm vi để bản mẫu in mã 8 số 2 nhóm
  (quầy thật ĐÃ in 2 nhóm — `client/src/utils/hoaDon.js`, `InvoicePreview.jsx`).
- (phiên `tiep`) Bài dựa lịch sử git đỏ vì kho nông (`git rev-parse --is-shallow-repository` = true, commit sâu nhất `5f16d55`), không do việc này:
  `thu_BH2.js` (cần `cbbb809`), `thu_INCHU1.js` S1 (đọc commit `IN-CHU-1:` → cả cây), `thu_NDAPI1.js` A2, `thu_SAOLUUDEM1.js` B3. Việc này không đổi
  `server/index.js` (`git diff b088728 HEAD -- server/index.js` rỗng) và không có commit `IN-CHU-1:`.
- (phiên `tiep`) Ca đua viết bằng `Promise.all` ở bài khác (grep `Promise\.all\(\[.*(nhan|claim|nhap|cancel|don-thu)` trong `cong_cu/`: P3, P17, KHMUA2, XOATK1,
  CKNOIDUNG1, KHO3a, KHOGON2, KHOSUALOAT1, KHOTHE1, NDAPI1) có thể cũng chạy tuần tự trên kho cục bộ như C13 cũ — chưa rà từng bài,
  ngoài việc. Khuôn đúng: móc trước `beginTransaction` (`thu_P20.js`, `thu_LAMTRON1b.js` `chenGiua`).
- (soát v2, việc dọn sau — không làm trong vòng sửa) `nhapMaBill.js` và cửa cũ tra `UPPER(code) = ?` (không dùng chỉ mục UNIQUE; mã đã lưu chữ hoa, `chuanMa`
  đã đổi hoa) → `code = ?`; trường chết `ma_bill_het_han` (`orders.js`), tham số `ma` của `duongQr` (`client/src/utils/hoaDon.js`), nhánh `uu_dai` /
  `han_gio_uu_dai` / `ma_uu_dai` (`server/routes/hoaDon.js`, client `hoaDon.js`) chết sau bước 095; `ghiMaBill` (`maBill.js`) gộp 2 câu kiểm trùng thành 1
  câu `UNION ALL`; thẻ "Mã giảm giá khách mới" ở Cài đặt nên bỏ hẳn hoặc chỉ xem (các ô còn lưu được nhưng không tác dụng). Mỗi chỗ kéo theo bài / đột biến
  đang khoá nó → đề xuất MỘT việc dọn riêng.
- (soát v2) Bất biến I8 (`cong_cu/gia_lap/bat_bien.js`) nhận `hs_nhap` ∈ {1, k} mà không kiểm vì sao ×1 (lần đầu / tắt hệ số) — đủ để chặn số lạ, chưa đủ để
  bắt nhầm nhánh. Đề xuất việc sau nếu cần.
- (soát v3, việc dọn — thêm vào mục dọn ở trên) `server/routes/kh/nhapMaBill.js` đọc lại `lam_tron, tien_le_trang_thai` ngay sau `kiemDonCuaMa` (thêm 2 cột vào
  câu đó thì bớt một lượt gọi Turso); `orders.js` vẫn sinh mã bill cho đơn có SĐT dù S7 ẩn mã ở mọi lối in và cửa mới từ chối (DON_DA_TICH_DIEM) — mỗi đơn
  có tài khoản một dòng chết + 2–3 câu SQL.
- (soát v3, NGHI NGỜ chưa đo) Câu chốt mã của cửa mới (`nhapMaBill.js`, phần `EXISTS (… status = 'completed')`) không có đột biến riêng; đọc code thì hai lớp
  sau (cổng `= 'cho' AND status = 'completed'` của đơn và EXISTS trong `ghiDiemMaBill`) vẫn chặn khi đua huỷ. Đề xuất việc sau: đột biến gỡ cả ba lớp.
- (vòng sửa 4, K4 — ngoài Phạm vi, KHÔNG sửa) Neo đột biến của các việc ĐÃ XONG khớp trên gốc `b088728^` mà nay không còn, vì việc này (đã được duyệt)
  đổi / bỏ đúng đoạn code chúng neo. Đo bằng `ast` lấy mọi chuỗi ≥ 12 ký tự của `viec/*/dot_bien.py`, đếm trên gốc và HEAD ở các file nhánh này đổi
  (bỏ chuỗi chung như `return null;`, khoảng trắng): AUDIT-1, AUDIT-4, P20b, LUOI-5, GIAO-DIEN-2, VOUCHER-2 (ô mã bill ở Thêm khách — X11 bỏ);
  HD-1 (`gioDaQua <= ch.hanGio`, nhánh `uu_dai` — nay `conHanMa`); P22-23 (khối chữ tờ dự phòng cũ `docCauHinhNhanDiem` / `nhandiem_enabled`); P26c (xoá
  mã khi xoá đơn — nay giữ mã đã nhập); NAP-1, KH-API-2, GIO-VN-1, BH-2 (`/nhan-diem` cũ — `conHanMa`, `chuanMa`); KH-API-1, QUAN-TT-1 (`kh/index.js`);
  LAM-TRON-1 (`doiSoat.js` `> ?) AS lt_cho`); P20c (`orders.js` `WHERE code = ?'`). Các bộ đó chạy lại sẽ báo HỎNG / LẠC ở những tên này — không phải
  lỗi code mà neo cũ. `viec/<việc khác>/dot_bien.py` ngoài Phạm vi (phiếu ghi rõ). Đề xuất: một việc dọn neo (hoặc đánh dấu "đã thay bởi LAM-TRON-1b").
- (soát bảo mật, dưới ngưỡng 3/10) `/api/pos/signup-codes/claim` (`server/routes/signup-codes.js`) không kiểm `nhap_luc`: nếu sau này BẬT LẠI ưu đãi khách mới,
  mã đã nhập qua App vẫn đổi được voucher. Hôm nay không khai thác được (bước 095 tắt `signup_enabled`, Cài đặt không còn công tắc — ca I2). Bật lại thì
  phải thêm `nhap_luc IS NULL` vào cổng `/claim` cùng lúc.

## Cổng (`node tu_chay/cong.js chay . b088728^ HEAD viec/LAM-TRON-1b`, 17.12.2026, HEAD c856c5d — cây sạch)
    · CẢNH BÁO A16: `cong_cu/thu_HOPDONG_KH.js` chạy trên gốc in 222 ca ≠ 225 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
    ✗ [A13] `npm test` đỏ:
    ✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:
    ✗ CỔNG ĐỎ (CHẠY) — 2 lý do
- Đọc kết quả: các dòng ✗ [A13] là `npm test` / `--day-du` đỏ vì đúng 4 bài đọc lịch sử git (`thu_BH2` G1, `thu_SAOLUUDEM1` B3, `thu_NDAPI1` A2,
  `thu_INCHU1` S1) — kho máy mây nông (`git rev-parse --is-shallow-repository` = true). Không do việc này (ghi ở Phát hiện từ phiên `tiep`). Cổng PR trên
  GitHub (kho đủ lịch sử) là chỗ đo thật. Cảnh báo A16 `thu_HOPDONG_KH`: gốc 222 ca (220 đạt · 2 hỏng — khớp `bang_chung_do.txt`) ≠ 225 ở head: bản head có 3
  ca chỉ chạy khi cửa v60 có (bài dừng nhánh đó trên gốc v59), không phải đổi bài sau khi ghi bằng chứng.

## Báo cáo

Lời thường: mình đã làm xong việc "khách vãng lai nhập mã 8 số trên bill vào App để nhận điểm và tiền thừa". Ba vòng soát độc lập, vòng cuối chỉ còn 5 lỗi
nhẹ nên mình sửa luôn (vòng 4, theo luật §6.5); soát bảo mật không thấy lỗ hổng. Bạn cần: xem cổng PR trên GitHub (máy mây không đo được 4 bài cần lịch sử
git), rồi thử tay 3 thao tác ở cuối báo cáo trên điện thoại / máy in quầy trước khi gộp.

VIỆC:        LAM-TRON-1b — khách vãng lai nhập mã 8 số in trên bill vào App, nhận cùng lúc điểm × hệ số + tiền thừa làm tròn vào ví (mã hạn 24 giờ)
ĐÃ SỬA:      server/utils/maBill.js — mã 8 chữ số `crypto.randomInt`, chuẩn hoá, hạn `conHanMa` (MỘT vị từ), `ghiMaBill` chống trùng
             server/routes/kh/nhapMaBill.js (mới) + kh/index.js — cửa `POST /api/kh/nhap-ma-bill`: token khách, đồng ý, giữ lượt SĐT + IP; MỘT giao dịch:
               chốt mã `nhap_luc IS NULL` + đơn completed, tiền thừa cổng `= 'cho'` → ví `tien_thua`, điểm qua `ghiDiemMaBill`, kiểm `changes`
             server/routes/signup-codes.js — cửa cũ `/nhan-diem` biết `nhap_luc`, dùng `chuanMa` + `conHanMa`; `heSoNhapMa`; `/claim` tắt an toàn
             server/routes/orders.js — S7 ẩn mã đơn có tài khoản; tờ dự phòng dùng CÙNG `dungMaNhanDiem` với bill chính; huỷ thật trừ phần đã vào ví
               (`'vao_vi','da_nhan'`); đơn thử thu hồi tiền thừa đã nhận; xoá đơn giữ mã đã nhập
             server/routes/hoaDon.js — ô mã: hạn `conHanMa`, `het_han_luc`, tiền thừa, `nhap_luc`; xuất `dungMaNhanDiem`
             server/utils/doiSoat.js — khối làm tròn `da_nhan` / ranh giới hạn; KHOA I1 tra ngày theo `nhap_luc`
             server/utils/{donThu,xoaTaiKhoan,lichSuVi,maKhach}.js — cột `nhap_phone` (dọn / ẩn danh), câu ví "Tiền thừa đơn #…", 429 `thu_lai_sau_giay`
             server/nang_cap/095_nhap_ma_bill.js — cột `nhap_luc/nhap_phone/nhap_kq`, tắt ưu đãi khách mới, QR không mã (sao lưu trước)
             client/src/utils/hoaDon.js, components/InvoicePreview.jsx — mã 2 nhóm "4821 7730" + dòng "Nhập mã trong App trước HH:mm dd/mm"; QR không mã;
               mẫu xem trước mã 8 số; tờ dự phòng chỉ in ô khi có chữ ô; Settings.jsx bỏ công tắc; Customers.jsx bỏ ô mã bill; client/dist build
             HOP_DONG_API_KH.md v60 (+ nhật ký, đủ câu lỗi); ban_mau_pos (dòng mã 8 số + giờ hết hạn + QR tải App); cong_cu/gia_lap bất biến I1/I2/I8
             Cỡ: mã chạy thật + hợp đồng + bản mẫu +483 / −216 dòng (ngân sách ~800); bài thử +768 / −62.
BÀI THỬ:     cong_cu/thu_LAMTRON1b.js: gốc (git archive b088728^) 3 đạt · 78 hỏng → HEAD 81 · 0 (3 ca xanh trên gốc B2, C18, F3 là luồng phải giữ).
             15 bài cũ sửa vì hành vi đã duyệt (§6.8) đều đỏ trên gốc, xanh trên HEAD — bảng ở bang_chung_do.txt (SỐ CA từng bài).
             Đột biến `python3 viec/LAM-TRON-1b/dot_bien.py`: 68 · BẮT 68 · SỐNG 0 · HỎNG 0 · LẠC 0 (đối chứng 81 · 0).
             `npm test -- --day-du` PASS 235 · FAIL 4 (4 bài lịch sử git, kho nông) · dist KHỚP src; `bash ban_mau_pos/chay_thu.sh` 371 · 0.
ĐÃ RÀ K4:    grep "'da_nhan'" server/ → orders.js:1843, :1886, :1889, doiSoat.js:218, kh/nhapMaBill.js:65 (+ chú thích 090) — mỗi chỗ có ca (C14b, C14, G1, F1/F2);
             grep "nhap_luc" → hoaDon.js, orders.js (xoá đơn), signup-codes.js (cửa cũ, ghiDiemMaBill), doiSoat.js KHOA I1, bat_bien.js I1/I2/I8, donThu.js,
             xoaTaiKhoan.js — đã xử lý hết (ca G3b–G3d, G3–G5, C15–C17b); lối in mã: bill chính, tờ dự phòng, mẫu xem trước, bản mẫu — đủ 4 (+ HD1 G75)
CHƯA KIỂM:   - 4 bài đọc lịch sử git (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2, thu_INCHU1 S1) — kho máy mây nông; cổng PR mới đo thật.
             - BEGIN IMMEDIATE trên Turso thật (ca đua chạy trên kho cục bộ bằng móc chen giữa) — chỉ suy từ database.js.
             - App KH cũ: ô nhập có nhận 8 số / dấu cách không — không có ở kho này. Thư gửi App KH + ảnh bill mẫu là việc của chat.
             - Ca v60b không có đột biến tự động (dot_bien.py không chép HOP_DONG_API_KH.md) — chỉ phá tay 2 kiểu (đều đỏ).
             - Câu chốt mã `EXISTS (… status='completed')` của cửa mới không có đột biến riêng (hai lớp sau chặn khi đọc code).
             - Neo đột biến của 17 việc cũ khớp trên gốc mà nay không còn (Phát hiện) — các bộ đó chạy lại sẽ báo HỎNG / LẠC; ngoài Phạm vi, chưa chạy.
             - In giấy thật trên máy in quầy và nhìn tờ trên điện thoại: máy không làm được — 3 thao tác thử tay dưới.
GIT:         c856c5d LAM-TRON-1b: vòng sửa 4 (chat soát thay) + soát bảo mật ĐẠT — trạng thái, bằng chứng (81 · 0, đột biến 68/68)
             1956649 LAM-TRON-1b: vòng sửa 4 — POST /orders GIỮ signup_code (trường đang dùng), bỏ chữ ô khi không gì để nhận; tờ dự phòng chỉ in ô khi có chữ ô; build dist
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 5 · BỎ 2 — chi tiết ở ## Bài học

Thử tay (chủ quán, sau khi gộp và Render chạy bản mới):
1. Bán một ly cho khách lẻ (không SĐT), tiền mặt lẻ (vd 42.501 → khách đưa 50.000): bill có ô "MÃ NHẬN ĐIỂM +… điểm", mã 2 nhóm "xxxx xxxx", dòng
   "Nhập mã trong App trước HH:mm dd/mm", dòng tiền thừa; QR mở trang tải App (không có mã trong đường dẫn).
2. Màn Cài đặt, phần xem trước hoá đơn: khách lẻ in mã 8 số + "Nhập mã trong App trước 09:30 02/01"; đơn Flash không có ô mã. Thẻ "Mã giảm giá khách mới (chương
   trình cũ — đã tắt)" không có nút bật.
3. Trong App (tài khoản thử), nhập mã của bill ở bước 1: ví +499đ "Tiền thừa đơn #…", điểm "Điểm đơn #… (×2)"; nhập lại lần hai báo đã nhận (không cộng thêm).

## Bài học
Nguồn: lỗi agent soát bắt (3 vòng), bài đỏ bất ngờ, lệnh người gác chặn (nhật ký `.tu_chay_nhat_ky.jsonl` cả phiên: B-PHANTICH 16, B-BIMAT-CHU 8,
B-CHUONGTRINH 3, B-CD-VITRI 3, CC-LA 3, GIT-LENH 2).

KHOÁ (đã làm trong Phạm vi):
1. Trạng thái tiền lần đầu chạy tới được (`'da_nhan'`) → mỗi chỗ đọc nó một ca + một đột biến (C14b + BV-HOAN-TM-DA-NHAN). Vòng 1 người soát nêu ở NGHI NGỜ,
   mình không trả lời — vòng 2 bắt thành lỗi NẶNG.
2. Ca so câu hợp đồng (v60b) lấy (mã, câu) từ code, bắt cả template literal và ĐẾM lời gọi `loi(` (gọi = bắt) — câu viết kiểu khác không lọt.
3. Tờ dự phòng gọi CÙNG `dungMaNhanDiem` với bill chính (B3c/B3d/I1d + 4 đột biến) — một vị từ "có gì để nhận" cho mọi lối in.

NGUYÊN TẮC (đề xuất cho KHUON_LOI.md — ngoài Phạm vi, chat duyệt):
1. K4 — thêm cột "đã dùng" (`nhap_luc`) → grep cả bảng KHOA của `server/utils/doiSoat.js`, không chỉ `bat_bien.js` (lỗi 3 vòng 2).
2. K5 — cửa cũ giữ cho App cũ phải nhận DẠNG MÃ MỚI đúng chữ in ("4821 7730"); ca thử gửi chữ in thật, không chỉ chuỗi liền (lỗi 2 vòng 2).
3. K4 — mẫu xem trước trong Cài đặt (`HOA_DON_MAU_*`) là một lối in; đếm đủ lối in khi đổi ô mã (lỗi 4 vòng 2).
4. K3 — đột biến bị bắt qua HTTP 500 (TypeError) không chứng minh câu kết luận: vá sai phải trả lời rõ, ca bắt ở mã / câu mong đợi (nghi ngờ vòng 2).
5. K1 / K7 — "bỏ chữ trên tờ" ≠ "xoá trường trong lời API": lần vá đầu đặt `signup_code: null` làm đỏ `thu_HD1` A12 (bài đúng — K8). Muốn đổi cái in ra thì
   đổi chỗ vẽ, giữ trường đang dùng. Câu "đã grep mọi chỗ" trong trạng thái phải dán lệnh + kết quả (lỗi 3 vòng 3).
Đề xuất KHOÁ ngoài Phạm vi: (a) người gác / cổng so danh sách đột biến kế hoạch §8 hứa với `dot_bien.py --liet-ke` (lỗi 2 vòng 3 — kế hoạch hứa `Date.now`
trần mà thiếu); (b) phép kiểm neo đột biến mọi `viec/*/dot_bien.py` trên HEAD (như `viec/HOC-2b/kiem_neo.py` nhưng đủ bộ) chạy ở cổng — vụ 17 việc cũ lạc neo
chỉ lộ khi mình tự viết công cụ đo.

BỎ:
1. Bảng tay `thu_gia_lap.js` thiếu cột `nhap_luc` → bài sập (chỉ một lần, đã sửa trong vòng 1).
2. Lệnh bị người gác chặn (chạy bài có chữ bí mật trước khi commit; nối lệnh sau script; heredoc) — luật đã có, chỉ cần commit trước / tách lệnh.

Dọn: không đề xuất xoá lời dặn nào (chưa có phép máy làm thay cho NGUYÊN TẮC 1–5).

HEAD ĐÃ KIỂM: c856c5d

Chat ghép main (#244 HOAN-TIEN-2) 18.12 sáng: xung đột HOP_DONG (HOAN-TIEN-2 đã lấy v60 → LAM-TRON-1b đánh lại **v61**: PHIEN_BAN, khối máy đọc, Ghi chú v61, nhật ký,
thu_HOPDONG_KH đọc "Ghi chú v61"), bat_bien.js I1 (luc_dung gồm nhap_luc + luc_hoan có sổ hoàn) và I8 (giữ hs_nhap + tiền hoàn ngoài; biến cục bộ `cauTruc` đổi tên
`ctMon` vì che hàm `cauTruc` của HOAN-TIEN-2 — bản ghép đầu làm Đối soát 500), orders.js (coQuyen + bỏ generateVoucherCode), client/dist build lại, bản mẫu 382.
Chạy lại trên bản ghép: LAMTRON1b 81·0 · LAMTRON1 82·0 · HOANTIEN2 134·0 · HOPDONG_KH 225·0 · DOISOAT1 140·0 · gia_lap 210·0 · XOATK1 111·0 · KENH1b 109·0 · LAMLAI1 79·0 ·
SAOLUU2 41·0 · TOPPING1 106·0 · HD1 159·0 · chay_thu.sh 382·0; so_ca.py chạy đủ 16 bài SỐ CA.
HEAD ĐÃ KIỂM: 369f4a6d

