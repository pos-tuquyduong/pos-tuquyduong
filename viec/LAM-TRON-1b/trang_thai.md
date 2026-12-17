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
    đơn thử thu hồi tiền thừa ĐÃ nhận (S5); xoá đơn giữ dòng mã đã nhập qua App.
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
- Ca đua: `Promise.all` trên kho cục bộ chạy TUẦN TỰ (đã ghi ở `thu_P20.js`) — C13 / C13b / C13c / C14 / G2 đổi sang móc chen giữa đọc và ghi (khuôn P20),
  tất định; đo được nhờ đột biến khoá đôi (dưới).

## Đột biến — chỗ vá → đột biến (`python3 viec/LAM-TRON-1b/dot_bien.py`, đối chứng 68 · 0 xanh)
| Chỗ vá | Đột biến |
|---|---|
| maBill.js sinh mã an toàn, đệm 0 | VS-MA-MATH-RANDOM · VS-MA-KHONG-DEM-0 |
| maBill.js chuẩn hoá / dạng cũ / hạn / trùng mã giảm | VS-CHUAN-MA-GIU-GACH · BV-DANG-MA-CU · VS-HAN-RANH-GIOI · BV-MA-TRUNG-MA-GIAM |
| nhapMaBill.js hạn · đơn · bill SĐT khác · đơn đã tích điểm · S4 | BV-HAN-NHAP-MA · BV-KIEM-DON-NHAP-MA · BV-BILL-SDT-KHAC · BV-DON-DA-TICH-DIEM · BV-S4-CUA-CU-NGUOI-KHAC |
| nhapMaBill.js chốt mã + cổng `'cho'` (khoá đôi) | BV-KHOA-DOI-CHOT-VA-CHO |
| nhapMaBill.js ghi ví · hệ số · S1 · lưu kết quả | BV-GHI-VI-TIEN-THUA · VS-HE-SO-THO · VS-GHI-SDT-MOI-LAN · BV-LUU-NHAP-KQ |
| signup-codes.js cửa cũ biết `nhap_luc` (S8) | BV-CUA-CU-BIET-NHAP-LUC |
| signup-codes.js `heSoNhapMa` | BV-HE-SO-NHAN-TAT · BV-HE-SO-CHI-LAN-DAU · VS-LAN-X1-GHI-SDT |
| orders.js S7 · chữ bill · giờ hết hạn · đơn thử · xoá đơn | BV-S7-TRA-MA · VS-CAU-BILL-KHONG-GIO · BV-HET-HAN-POST-ORDERS · BV-DON-THU-THU-HOI-DA-NHAN · BV-XOA-DON-GIU-MA |
| hoaDon.js (máy chủ) | BV-HET-HAN-LUC-BILL · VS-BILL-HE-SO-THO |
| doiSoat.js | VS-DOI-SOAT-RANH-GIOI · BV-DOI-SOAT-CHI-COMPLETED |
| kh/index.js `/quan`, 429 · maKhach.js | BV-QUAN-MA-BILL · VS-THU-LAI-CO-DINH · VS-THU-LAI-BO-IP |
| lichSuVi.js · xoaTaiKhoan.js · donThu.js | BV-CHU-TIEN-THUA-VI · BV-XOA-TK-NHAP-PHONE · BV-DON-THU-NHAP-PHONE |
| 095_nhap_ma_bill.js | BV-095-TAT-UU-DAI · BV-095-SAO-LUU · VS-095-DE-CHU-DA-SUA · VS-095-URL-GIU-MA |
| gia_lap/bat_bien.js I8 | BV-I8-HE-SO-NHAP |
| client hoaDon.js · InvoicePreview · Settings · Customers | BV-O-MA-NHOM · BV-O-MA-GIO-HET-HAN · VS-DONG-TIEN-THUA-KHONG-GIO · VS-QR-MANG-MA · VS-O-MA-TIEN-THUA-KHONG-GIO · BV-IN-DU-PHONG-NHOM · BV-CAI-DAT-THE-CU · BV-THEM-KHACH-CLAIM |

Kết quả 17.12: TỔNG 48 đột biến · BẮT 48 · SỐNG 0 · HỎNG 0 · LẠC 0.
- Khoá đôi: gỡ MỘT tầng (chỉ `AND nhap_luc IS NULL` hoặc chỉ `= 'cho'`; chỉ một trong hai chỗ cửa cũ biết `nhap_luc`) → bài vẫn xanh kể cả khi đua chen giữa —
  mỗi tầng một mình chặn đủ. Đột biến gỡ CẢ HAI tầng (BẮT ở C13c / C17b); từng chuỗi chốt vẫn bị phép tĩnh E9b khoá riêng.

## Câu hỏi
- (Phiên đầu) X1–X11 ở `ke_hoach.md` mục 10 — ĐÃ TRẢ LỜI ở `87660cb` (duyệt theo đề xuất, X11 thêm `Customers.jsx`, X9 sửa luôn). Không còn câu mở.

## Phát hiện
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
