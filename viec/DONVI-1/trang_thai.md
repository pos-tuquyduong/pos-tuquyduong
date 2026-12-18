# DONVI-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/DONVI-1`; cây sạch (không dòng đã theo dõi đang sửa).
- `git fetch origin viec/DONVI-1` xong. HEAD = `4a3da5f` · FETCH_HEAD = `4a3da5f` (bằng nhau → không kéo).
- `git log --oneline -3`:
  ```
  4a3da5f PHIEU: DONVI-1 — nhiều hộ kinh doanh, tự đổi hộ theo khung giờ (chờ duyệt kế hoạch)
  2d4496a Merge pull request #246 from pos-tuquyduong/viec/KHOIPHUC-1
  2ba9e8c KHOIPHUC-1: Phát hiện — cổng GitHub A13 FAIL 1 không tái hiện (kho + cây mới kiểu CI: --day-du 243·0), khoanh vùng + đề xuất in dòng ✗
  ```
- Có commit `PHIEU: DONVI-1` (4a3da5f).

## Đối chiếu bản chụp — lượt `tiep` 1a (18.12.2026)
- Hook mở phiên đã kéo d566821 → e9d3878. `git fetch` xong: HEAD = `e9d3878` · FETCH_HEAD = `e9d3878` (bằng nhau → không kéo thêm).
- `git log --oneline -3`:
  ```
  e9d3878 PHIEU: DONVI-1 — chat duyệt kế hoạch (1a làm ngay; Q1–Q9 đồng ý; 1c chờ Q10)
  d566821 DONVI-1: kế hoạch (chia 1a · 1b · 1c) + 12 câu hỏi cho chủ quán — chờ duyệt
  4a3da5f PHIEU: DONVI-1 — nhiều hộ kinh doanh, tự đổi hộ theo khung giờ (chờ duyệt kế hoạch)
  ```

## Tiến độ
- 18.12.2026: bước 2 (đọc) + bước 3 (kế hoạch) xong → `ke_hoach.md`. Phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** → commit, push, DỪNG.
  Agent phụ chỉ đọc đã soát kế hoạch theo 4 câu; các điểm nó nêu đã sửa vào `ke_hoach.md` (mục 9).
  Chưa sửa code, chưa viết bài thử.
- 18.12.2026 (lượt `tiep` — phần **1a**): bước 4–7 xong.
  - Bài thử `cong_cu/thu_DONVI1a.js` (47 ca) viết TRƯỚC: trên code gốc e9d3878 **2 đạt · 45 hỏng** (2 ca xanh là ca K5 phải-không-bị-chặn E1b, E2);
    sau vá **47 đạt · 0 hỏng**. Bằng chứng + `SỐ CA` ở `bang_chung_do.txt`.
  - Bài cũ sửa đúng dòng danh sách trắng (LUAT §6.7): `thu_NDAPI1.js` A2 (index.js thêm 36 → 37 dòng, so BẰNG). Bản GỐC của bài trên code
    mới ĐỎ ở A2 → bài sửa thường (§6.9); bài mới trên code gốc đỏ đúng A2 (89/90), trên code vá 90/90.
  - `npm test -- --day-du`: **PASS 244 · FAIL 0 · CẢNH BÁO 2** (2 cảnh báo có sẵn từ trước, lượt chạy trước việc cũng 2).
    Lượt chạy đầu đỏ 4: (1) `thu_GIAODIEN5` E1a — HoKinhDoanh.jsx có mã màu `#f5f5f5` → đổi `var(--kem)` (lỗi của mình, K6);
    (2) `thu_QUANTT1` G5 khoá `<ThongTinQuan /><GioHoatDong />` liền nhau → hộp Hộ kinh doanh đặt SAU Giờ mở cửa; (3) `thu_NDAPI1` A2 như trên;
    (4) `thu_BH2` G1 + `thu_SAOLUUDEM1` B3 — kho nông (`git` không thấy commit cũ cbbb809) → `git fetch --unshallow origin viec/DONVI-1`
    (chỉ tải lịch sử, không đổi file) → hai bài xanh 100/100, 40/40 mà không sửa gì.
  - Đột biến `python3 viec/DONVI-1/dot_bien.py`: đối chứng xanh 47/47; **41 đột biến · BẮT 41 · SỐNG 0 · HỎNG 0 · LẠC 0** (lượt đầu LẠC 1:
    VS-KHUNG-TU bị bắt ở B2 chứ không ở B4 như mình ghi mẫu — B4 không bắt được vì hộ mặc định cũng là 1; sửa mẫu, chạy lại riêng → BẮT).
    (Commit 6eed782 ghi "40 đột biến" — sai số, đúng là 41 sau khi thêm BV-APP-QR-HO.)
  - Build client: `(cd client && npm run build)` sau mỗi lần sửa `client/src/`, `client/dist` đã commit.
- 18.12.2026 — sau **vòng sửa 2** (code 076c608f, bài bf4de8cf), lượt chạy thật, ghi nguyên số:
  - `node cong_cu/thu_DONVI1a.js` → **60 đạt · 0 hỏng**; gốc e9d3878 → 2 đạt · 58 hỏng (`bang_chung_do.txt`, `SỐ CA thu_DONVI1a.js: 60`).
  - `python3 viec/DONVI-1/dot_bien.py` → đối chứng xanh 60/60; **57 đột biến · BẮT 57 · SỐNG 0 · HỎNG 0 · LẠC 0**.
  - `npm test -- --day-du` → **PASS 244 · FAIL 0 · CẢNH BÁO 2**. `npm test` → **PASS 239 · FAIL 0 · CẢNH BÁO 2**. Hai cảnh báo (nguyên văn lượt `npm test`):
    `! route GET có lệnh ghi (1) — packages.js:201` và `! chú thích trỏ số dòng cứng ≤ 5 — đếm được 6 — … server/kho/tinh.js:246,
    cong_cu/thu_P20.js:496, cong_cu/thu_P26c.js:12, cong_cu/thu_P26c.js:388, cong_cu/thu_P26c.js:1034, cong_cu/thu_THONGBAOKM2.js:327` —
    cả hai ở file việc này không đụng, không file nào của DONVI-1 trong danh sách.
  - Vòng sửa 2 không đụng `client/src/` → không build lại.
- 18.12.2026 — sau **vòng sửa 3** (bài 4c279262 + 02c970c4, bộ kiểm b8131579; code chạy thật không đổi so với vòng 2), lượt chạy thật:
  - `node cong_cu/thu_DONVI1a.js` → **65 đạt · 0 hỏng**; gốc e9d3878 → 2 · 63. `node cong_cu/thu_NHATKYCAIDAT1.js` → **83 đạt · 0 hỏng**; gốc → 81 · 2.
  - `python3 viec/DONVI-1/dot_bien.py` → đối chứng xanh 65/65 và 83/83; **66 đột biến · BẮT 66 · SỐNG 0 · HỎNG 0 · LẠC 0**.
  - `npm test -- --day-du` → **PASS 245 · FAIL 0 · CẢNH BÁO 2** (thêm 1 phép: `bài chạy thật cong_cu/thu_NHATKYCAIDAT1.js xanh (2.8 s)`); hai cảnh
    báo y như vòng 2 (`packages.js:201`; chú thích số dòng cứng 6 chỗ ở file việc này không đụng).
- 18.12.2026 — sau **vòng sửa 4** (chat soát thay; code 7f4ab943 `khungLuc` + 5c00b5e2 mô tả quyền, bài ee092155 + 3bdfbea7, đột biến 339cdb79):
  - `node cong_cu/thu_DONVI1a.js` → **68 đạt · 0 hỏng**; gốc e9d3878 → 2 · 66. `node cong_cu/thu_NHATKYCAIDAT1.js` → **83 đạt · 0 hỏng**; gốc → 81 · 2.
  - `python3 viec/DONVI-1/dot_bien.py` → đối chứng xanh 68/68 và 83/83; **73 đột biến · BẮT 73 · SỐNG 0 · HỎNG 0 · LẠC 0**.
  - `npm test -- --day-du` → **PASS 245 · FAIL 0 · CẢNH BÁO 2**; hai cảnh báo y như vòng 2–3 (`packages.js:201`; chú thích số dòng cứng 6 chỗ
    ở file việc này không đụng). Vòng sửa 4 không đụng `client/src/` → không build lại.

### Chỗ vá → đột biến (cổng A17 / A18)
| Chỗ vá | Đột biến |
|---|---|
| `server/routes/orders.js` — đơn ghi `ho_id` (hộ của phiên nếu có, không thì theo giờ tạo đơn) | BV-HO-DON · VS-HO-GIO-CHOT · VS-DON-PHIEN-1 (vòng sửa 3, ca D10 phiên hộ 2) |
| `server/utils/giuCho.js` — phiên ghi `ho_id` lúc tạo; chốt phiên truyền `hoCuaPhien` (NULL = hộ 1) | BV-PHIEN-HO · VS-HO-PHIEN-NULL · VS-CHOT-HO-1 (vòng sửa 3, ca D10) |
| `server/utils/giuCho.js` — khoá QR khi hộ đang bán ≠ 1 (503 `PAYOS_CHUA_CAU_HINH` — cùng mã "cổng chưa cài", quầy lẫn App; vòng sửa 1 bỏ mã riêng `HO_CHUA_CAI_QR` và dòng đổi mã ở `donApp.js`) | BV-QR-HO · VS-QR-HO-MOI-CACH · VS-QR-HO-MA-RIENG · VS-QR-CHI-HO-2 (vòng sửa 3, ca G7c hộ 3) |
| `server/kenh/duLieu.js` — đơn sàn ghi `ho_id` theo giờ (Q6) | BV-SAN-HO |
| `server/routes/wallets.js` — `ghiVi` ghi `ho_id`; nạp tay theo giờ | BV-VI-HO-COT · VS-NAP-TAY-HO |
| `server/routes/thanh-toan.js` — tiền về muộn vào ví + hoàn khi hết hàng mang hộ của PHIÊN | BV-VAO-VI-HO · VS-VAO-VI-HO-GIO · BV-HOAN-TAY-HO · VS-HOAN-TAY-HO-1 (vòng sửa 2, ca D9b hộ 2) |
| `server/ho/tinh.js` `khungLuc` (MỘT vị từ "giờ thuộc khung" cho `hoTheoGio` và `hanDoiTay` — vòng sửa 4) — "Từ" tính, "Đến" không tính; ngoài khung → hộ mặc định | VS-KHUNG-BIEN · VS-KHUNG-TU (vòng sửa 4 neo lại vào `khungLuc`) · BV-MAC-DINH |
| `server/ho/tinh.js` `kiemLich` — giờ "Đến" đúng dạng, `MAU_GIO` 00–23 (không 24:00), trần `KHUNG_TOI_DA` 24 khung (vòng sửa 4: thêm ca B13) | BV-DEN-DANG · VS-MAU-GIO-24 · BV-KHUNG-TOI-DA · VS-KHUNG-TOI-DA-BANG |
| `server/ho/duong.js` `GET /` và `POST /doi-tay` — quyền Cài đặt (`manage_settings`), KHÔNG chỉ chủ quán: quản lý có quyền + PIN chủ quán đi qua (vòng sửa 4: ca G0b) | VS-GET-CHI-CHU · VS-DOI-TAY-CHI-CHU |
| `server/ho/tinh.js` `kiemLich` — hở / chồng / qua đêm / một hộ / hộ không dùng; xếp theo "Từ" trước khi so | BV-LICH-HO · BV-LICH-CHONG · BV-QUA-DEM · BV-MOT-HO · VS-MOT-HO-RONG · BV-HO-KHONG-DUNG · BV-LICH-XEP (vòng sửa 2, ca B12) |
| `server/ho/tinh.js` `doiTayConHan` / `hanDoiTay` — hạn đổi tay (hết khung · đầu khung kế · hết ngày) | VS-HAN-DOI-TAY · VS-HAN-HET-KHUNG · VS-HAN-KHUNG-KE · VS-HAN-HET-NGAY |
| `server/ho/duong.js` `POST /doi-tay` — PIN + nhật ký | BV-PIN-DOI-TAY · BV-NHAT-KY-DOI-TAY · BV-NK-DOI-TAY-DAU (bài nhật ký T1b) |
| `server/ho/duong.js` — nhật ký sửa hộ (`PUT /:id`) và hộ mặc định (`PUT /lich`); tên cột nhật ký hộ ở `TEN_COT` (vòng sửa 3) | BV-NK-SUA-HO · BV-NK-MAC-DINH · BV-NK-TEN-COT-HO (bài nhật ký T15a) |
| `server/ho/duong.js` — `GET /` cần quyền Cài đặt; bật lại hộ đang tắt không bị chặn (vòng sửa 3) | BV-GET-QUYEN · VS-BAT-LAI-HO |
| `server/ho/duong.js` — chỉ chủ quán, PIN trống = 403 không ăn lượt, PIN thêm hộ / lịch | VS-PIN-RONG · BV-CHI-CHU-QUAN · BV-PIN-THEM-HO · BV-PIN-LICH |
| `server/ho/duong.js` — kiểm ô (dùng lại `kiemCaiDat`), tên trống (thêm hộ; sửa hộ — vòng sửa 4 ca A5d), hộ đang dùng, hộ 1 sửa ở Thông tin quán | BV-TEN-HO-TRONG · VS-SUA-TEN-RONG · VS-KIEM-O-BO-QUA · BV-HO-DANG-DUNG · BV-HO-1-RIENG |
| `server/ho/duLieu.js` `dsHo` — hộ 1 = các ô Thông tin quán đang có | BV-HO-1-TU-QUAN |
| `server/routes/settings.js` — cửa Cài đặt chung không ghi khoá `ho_*` (403 `KHOA_RIENG`) — mỗi khoá một ca: A4 (`ho_lich`, `ho_doi_tay`), A4c (`ho_mac_dinh`) | BV-KHOA-RIENG · VS-KHOA-RIENG-BO-MAC-DINH (vòng sửa 2) |
| `server/routes/backup.js` — máy đang bán: khôi phục lọc + giữ khoá hộ; bảng `pos_ho_kd` không khôi phục | BV-SAO-LUU-LOC-HO · BV-SAO-LUU-GIU-HO · BV-SAO-LUU-BANG-HO |
| `server/routes/backup.js` — máy trống (sổ tiền): khoá hộ theo tệp, không chèn khoá cũ của máy (vòng sửa 1); bảng hộ chép theo tệp (G10 xoá bảng hộ trước — vòng sửa 2) | VS-SO-TIEN-LOC-HO · VS-SO-TIEN-GIU-HO · VS-SO-TIEN-BO-BANG-HO |
| `server/ho/duong.js` `PUT /:id` — sửa / tắt hộ chỉ chủ quán + PIN (vòng sửa 1: thêm ca) | BV-PIN-SUA-HO · BV-CHI-CHU-QUAN-SUA |
| `server/ho/duong.js` `hoDangDuocDung` — không tắt hộ đang là mặc định / đang được đổi tay | BV-TAT-HO-MAC-DINH · BV-TAT-HO-DOI-TAY |
| `server/ho/duong.js` `POST /doi-tay` — chỉ hộ có thật và đang dùng; kiểm NGOÀI giao dịch trước PIN (hộ lạ + PIN sai không tốn lượt — G6b); `hoDangDung` đọc `dang_dung = 1`. Phép kiểm LẠI trong giao dịch (`duong.js` POST /doi-tay, PUT /lich, PUT /:id) là chống đua — CHƯA KIỂM riêng (không dựng được ca đua tất định) | BV-DOI-TAY-HO-LA (gỡ cả hai vế) · BV-DOI-TAY-KIEM-NGOAI (gỡ vế ngoài) · VS-DANG-DUNG-TAT-CA |
| `server/ho/duong.js` `kiemLuuLich` — hộ mặc định phải đang dùng; không gửi thì giữ hộ mặc định đang dùng (vòng sửa 1) | BV-MAC-DINH-TAT · VS-LICH-MAC-DINH-1 |
| `server/index.js` — gắn `/api/pos/ho` (bài tự gắn đường → G9 đọc chỗ gắn thật) | BV-GAN-HO |
| `server/utils/danhSachQuyen.js` — chữ mô tả quyền `manage_settings` nêu hộp Hộ kinh doanh + Đổi hộ ngay (vòng sửa 4) | không đột biến — chữ hiển thị ở màn "Ai được làm gì", không phải phép chặn; bài `thu_QUYENRA1` 77/0, `thu_CHUKHACH1` 42/0, `thu_THONGBAOKM1` 176/0 chạy lại xanh |

Mọi tên đột biến: BV-HO-DON, VS-HO-GIO-CHOT, VS-HO-PHIEN-NULL, BV-PHIEN-HO, BV-SAN-HO, VS-NAP-TAY-HO, BV-VI-HO-COT, BV-VAO-VI-HO, VS-VAO-VI-HO-GIO,
BV-HOAN-TAY-HO, VS-KHUNG-BIEN, VS-KHUNG-TU, BV-MAC-DINH, BV-LICH-HO, BV-LICH-CHONG, BV-QUA-DEM, BV-MOT-HO, VS-MOT-HO-RONG, BV-HO-KHONG-DUNG,
VS-HAN-DOI-TAY, VS-HAN-HET-KHUNG, VS-HAN-KHUNG-KE, VS-HAN-HET-NGAY, BV-PIN-DOI-TAY, BV-NHAT-KY-DOI-TAY, VS-PIN-RONG, BV-CHI-CHU-QUAN,
BV-PIN-THEM-HO, BV-PIN-LICH, BV-TEN-HO-TRONG, VS-KIEM-O-BO-QUA, BV-HO-DANG-DUNG, BV-HO-1-RIENG, BV-HO-1-TU-QUAN, BV-KHOA-RIENG, BV-QR-HO,
VS-QR-HO-MA-RIENG, VS-QR-HO-MOI-CACH, BV-SAO-LUU-LOC-HO, VS-SO-TIEN-LOC-HO, BV-SAO-LUU-GIU-HO, VS-SO-TIEN-GIU-HO, BV-SAO-LUU-BANG-HO,
BV-PIN-SUA-HO, BV-CHI-CHU-QUAN-SUA, BV-TAT-HO-MAC-DINH, BV-TAT-HO-DOI-TAY, BV-DOI-TAY-HO-LA, VS-DANG-DUNG-TAT-CA, BV-MAC-DINH-TAT,
VS-LICH-MAC-DINH-1, BV-GAN-HO, VS-HOAN-TAY-HO-1, VS-KHOA-RIENG-BO-MAC-DINH, VS-SO-TIEN-BO-BANG-HO, BV-DOI-TAY-KIEM-NGOAI, BV-LICH-XEP,
VS-CHOT-HO-1, VS-DON-PHIEN-1, BV-NK-SUA-HO, BV-NK-MAC-DINH, VS-BAT-LAI-HO, BV-GET-QUYEN, VS-QR-CHI-HO-2, BV-NK-TEN-COT-HO, BV-NK-DOI-TAY-DAU,
VS-DOI-TAY-CHI-CHU, VS-GET-CHI-CHU, BV-DEN-DANG, VS-MAU-GIO-24, BV-KHUNG-TOI-DA, VS-KHUNG-TOI-DA-BANG, VS-SUA-TEN-RONG.
(73 — vòng sửa 1 bỏ BV-APP-QR-HO vì dòng đổi mã ở `donApp.js` không còn; vòng sửa 2 thêm 5, vòng sửa 3 thêm 9 (BV-NK-TEN-COT-HO, BV-NK-DOI-TAY-DAU
chạy bài `thu_NHATKYCAIDAT1.js`), vòng sửa 4 thêm 7 cái cuối — mọi cái khác chạy bài `thu_DONVI1a.js`.)

Không có đột biến riêng: bước nâng cấp `099_ho_kinh_doanh.js` (không cột → D1–D9 đỏ "no such column", xem bằng chứng gốc), tên cột nhật ký
`nhatKyCaiDat.js` (bài T15a sẵn có quét — vòng sửa 2 đổi `nkHo` sang `${TRUONG_HO.join}` làm T15a mù, người soát vòng 3 bắt; vòng sửa 3 cho
T15a đọc hằng `TRUONG_HO` của `ho/duLieu.js` + đột biến BV-NK-TEN-COT-HO). (Câu cũ "không gắn /api/pos/ho → mọi ca A/B/C 404" SAI — bài tự gắn đường, không đọc index.js;
người soát vòng 1 bắt. Vòng sửa 1 thêm G9 đọc chỗ gắn thật + đột biến BV-GAN-HO.)

### Nghiệm thu phần 1a — đếm từng mục
| Mục phiếu | Phần | Bằng chứng |
|---|---|---|
| NT1 danh sách hộ, hộ 1 = dữ liệu cũ, không điền lại | 1a | A1, A1b, A2, A2a–f, A5, A5b, A5c (`thu_DONVI1a.js`) |
| NT1 tài khoản nhận tiền + cổng của hộ | **1c** (chờ Q10) | 1a chỉ khoá: bảng hộ KHÔNG có cột khoá / bí mật (A3); hộ ≠ 1 không ra QR (E1, E3) |
| NT2 khung giờ (chỉ hiện khi ≥ 2 hộ), kiểm liền / không hở / không chồng, ngoài khung → mặc định | 1a | B1–B12 (B12: gửi ngược thứ tự vẫn 200), B13 (giờ "Đến" sai dạng, 24:00, 25 khung → 400; 24 khung → 200), B9 (một hộ); màn: `HoKinhDoanh.jsx` chỉ vẽ ô lịch khi ≥ 2 hộ đang dùng — CHƯA KIỂM tay |
| NT2 đổi tay cần PIN, có hạn, ghi nhật ký; chỉ sang hộ có thật, đang dùng | 1a | C0–C5, G6, G6b (hộ lạ + PIN sai: không tốn lượt PIN), G0b (quản lý có quyền Cài đặt + PIN chủ quán đổi được — không chỉ chủ quán) |
| Q5 chỉ chủ quán + PIN thêm / sửa / tắt hộ và lịch | 1a | A2a, A2b (thêm) · B11 (lịch) · G1 (sửa) · A5, G3, G4, G5 (tắt) · G7, G8 (hộ mặc định) · A4, A4c (cửa Cài đặt chung không lách được — từng khoá `ho_lich`, `ho_doi_tay`, `ho_mac_dinh`) · G7b (bật lại) · G0 (xem cần quyền) · G0b (quản lý có quyền Cài đặt xem được) · A5d (sửa tên hộ thành trống → 400) · nhật ký: A2, A5c, B8, C3, G8a |
| NT3 mọi đơn gắn một hộ theo giờ máy chủ (quầy, App, sàn, nạp ví, gift, gói); phiên mang hộ lúc TẠO | 1a | D1–D9, D9b (hoàn hết hàng vào ví: phiên hộ 2 → dòng ví hộ 2), D10 (đơn chốt từ phiên hộ 2 lúc giờ đã về hộ 1 → đơn hộ 2) (gift / thẻ hạng đi cùng một câu INSERT của `taoDonGoc` như gói nạp D4) |
| NT3 đơn cũ = hộ 1 | 1a (ghi) / 1b (đọc) | D5 (phiên NULL → hộ 1), D8; đọc đơn cũ ra hộ 1 ở bill / báo cáo là 1b |
| NT4 QR đúng tài khoản hộ | 1a phần khoá / 1c phần TK | E1, E1b, E2, E3, G7c (hộ 3) |
| NT4 hoá đơn theo hộ · NT5 đối soát theo hộ · NT6 App KH | **1b** | ngoài phần 1a |
| Ca bắt buộc 11:59:59 / 12:00:00 / phiên 11:59:59 thu 12:00:01 | 1a | B1, B2, D1, D2, D2b, D3 |
| Sao lưu không làm đổi hộ đang bán; máy trống nhận lịch theo tệp | 1a | F1, F2 (máy đang bán) · G10 (máy trống, sổ tiền — bảng hộ xoá trước, hộ 2 về theo tệp) |

## Soát độc lập `/ra-soat` — vòng 1 (18.12.2026, agent general-purpose, báo cáo chép nguyên văn)

```
KHÔNG ĐẠT

Nói gọn: phần lõi của 1a là đúng. Mọi đường ghi tiền đều gắn hộ từ máy chủ, quán một hộ chạy như cũ (`--day-du` PASS 244 · FAIL 0), và 41/41 đột biến đều bị bắt. Bản này vẫn không đạt vì 6 cổng PIN / quyền / kiểm hộ trong `server/ho/duong.js` không có ca thử nào khoá: mình gỡ từng cổng thì bài thử vẫn xanh 47/47. `trang_thai.md` cũng có 2 câu sai so với code.

Đã chạy lượt này:
- `node cong_cu/thu_DONVI1a.js` → 47 đạt · 0 hỏng.
- `python3 viec/DONVI-1/dot_bien.py` → đối chứng xanh 47/47; 41 đột biến · BẮT 41 · SỐNG 0.
- `node kiem_tra_truoc_khi_giao.js --day-du` → PASS 244 · FAIL 0 · CẢNH BÁO 2; mục D báo "dist đã commit KHỚP với src hiện tại".
- 6 đột biến tự thêm, chạy trên bản chép trong thư mục nháp, không đụng kho → cả 6 SỐNG (47/47 xanh).

LỖI TÌM ĐƯỢC:
1. `server/ho/duong.js:127-150` (PUT `/:id`: sửa / tắt hộ ≥ 2) — K3 + LUAT §6.2. Cổng PIN (`quaPin`, dòng 140) và cổng chỉ chủ quán (`chiChuQuan`, dòng 127) không có ca thử nào khoá.
   - Đột biến "bỏ quaPin ở PUT /:id" → 47/47 xanh. Đột biến "bỏ chiChuQuan ở PUT /:id" → 47/47 xanh.
   - Bài chỉ gọi PUT /pos/ho/:id có PIN, bằng tài khoản chủ quán (`thu_DONVI1a.js:243,245,247`).
   - Q5 đã duyệt ghi "chỉ chủ quán + PIN thêm / sửa hộ". Vế "sửa / tắt" đang không có bằng chứng; bỏ PIN đi thì không bài nào đỏ.

2. `server/ho/duong.js:161` và `:164` (POST `/doi-tay`: kiểm hộ có tồn tại và đang dùng) — K3, đụng tiền.
   - Đột biến bỏ cả hai dòng → 47/47 xanh. Không có ca "đổi tay sang hộ 99 / hộ đang tắt → 400".
   - Nếu lỗi này lọt: `hoTheoGio` (`tinh.js:44`) trả `ho: 99`. Từ đó mọi đơn / phiên / nạp tay ghi `ho_id = 99`, và lệnh chặn QR (`giuCho.js:105`) chặn mọi QR tới hết hạn đổi tay.

3. `server/ho/duong.js:63`, `:64` và `:74` — K3. Ba phép không có ca thử: chặn tắt hộ đang là hộ mặc định (63), chặn tắt hộ đang được đổi tay (64), chặn chọn hộ mặc định đang tắt (74). Gỡ từng phép → 47/47 xanh. A5 chỉ thử vế "hộ đang có trong lịch" (dòng 62).

4. `viec/DONVI-1/trang_thai.md:68` — K1 + K3 (đúng khuôn "bài thử tự gắn route rồi đo").
   - Câu sai: "dòng gắn /api/pos/ho ở server/index.js (không gắn → mọi ca A/B/C 404)".
   - Thực tế bài tự gắn đường: `cong_cu/thu_DONVI1a.js:93` gọi `app.use('/api/pos/ho', require(.../ho/duong.js))` và không đọc `server/index.js`.
   - Gỡ dòng ở `index.js:142` thì `thu_DONVI1a` vẫn xanh. Chỉ `thu_NDAPI1` A2 đếm số dòng (36 → 37) mới bắt được việc xoá dòng. Gõ sai đường (vd `/api/pos/hoo`) thì không bài nào bắt.

5. `server/routes/backup.js:343` cùng `:597-601` — K5, luồng hợp lệ bị lọc oan.
   - Khoá `ho_lich`, `ho_mac_dinh`, `ho_doi_tay` bị bỏ khỏi tệp ở MỌI chế độ khôi phục, kể cả chế độ sổ tiền lên máy trống (KHOIPHUC-1, `lapKeHoachBoKhoa` dòng 324).
   - Ở chế độ đó, bảng `pos_ho_kd` lại được chép về: nó nằm trong `BANG_TIEN_CHEP`, dòng 277, vì không có trong `LUON_BO_SO_TIEN`.
   - Kết quả: khôi phục máy mới cho quán có 2 hộ thì hộ 2 về đủ, nhưng lịch và hộ mặc định mất trong im lặng. Máy mới bán toàn bộ bằng hộ 1, tiền ghi sai hộ cho tới khi chủ quán nhập lại lịch.
   - Lý do của kế hoạch 3.7 ("đổi hộ đang bán ngầm") chỉ đúng với máy đang bán. F1 chỉ thử máy đang bán.
   - Hôm nay quán một hộ nên chưa ảnh hưởng.

6. `cong_cu/thu_DONVI1a.js:13` và `trang_thai.md:32` — K6 + K1.
   - `--day-du` báo "chú thích trỏ số dòng cứng ≤ 5 — đếm được 7 — MỌC THÊM", danh sách có `cong_cu/thu_DONVI1a.js:13`. Chuỗi "06:00–12:00" trong chú thích khớp mẫu ":N–M" của E15.
   - Cảnh báo này mọc từ 6 lên 7 do việc này, nhưng trang_thai ghi "2 cảnh báo có sẵn từ trước". Câu đó chỉ so số đếm, không so nội dung.
   - Sửa: viết "06:00 tới 12:00"; không nới phép kiểm (K8).

7. `client/src/utils/api.js:426-428` — nhẹ (chú thích sai chỗ). `hoApi` chen vào giữa chú thích "// NAP-1: gói nạp tiền…" và `goiNapApi`, nên chú thích NAP-1 giờ đứng trên `hoApi`.

8. `server/routes/wallets.js:218` — nhẹ. Hộ lấy từ `hoLuc(tx, getNow())`, còn `ghiVi` gọi `getNow()` lần nữa cho `luc` (mặc định, `wallets.js:116`). Hai lần gọi có thể rơi hai bên mốc 12:00:00, ra dòng ví ghi hộ 1 mà giờ là 12:00:00. Sửa: lấy `const luc = getNow()` một lần, truyền cho cả hai.

NGHI NGỜ:
- Nạp tay chuyển khoản (`wallets.js:218`, `payment_method` = 'transfer') và phiên `ck_tay` lúc hộ 2 đang bán đều được ghi hộ 2. Trước khi làm 1c, chỉ hộ 1 có tài khoản ngân hàng: nhân viên mà dùng tài khoản quán thì sổ ghi sai hộ. Khoá QR (`giuCho.js:105`) chỉ chặn `payos`. Cần chủ quán xác nhận "QR tĩnh của hộ" có thật không.
- `pos_kenh_chuyen` (tiền sàn chuyển về, `kenh/duLieu.js:151`) không gắn hộ. Có thể là việc của 1b / 1c (Q6), nhưng kế hoạch 3.10 không nhắc.
- PUT `/lich` không gửi `mac_dinh` thì hộ mặc định tự về 1 (`duong.js:73`). Màn quầy luôn gửi, nên hôm nay chưa ai bị.
- Hai lần tạo phiên QR cùng mã lượt bấm vắt qua mốc 12:00, khi lần đầu chưa ghi xong: lần sau nhận 503 `HO_CHUA_CAI_QR` (`giuCho.js:103-105`, kiểm trước `phienCuaMa` trong giao dịch). Phiên lần đầu bị bỏ lại, giữ hàng 10 phút. Rất hiếm, chưa dựng được ca.

Trả lời từng mục soát:
- K3: bài đỏ trên gốc (2 đạt · 45 hỏng; 2 ca xanh là ca K5 E1b, E2). Bài kiểm hành vi qua HTTP + CSDL, không dò marker. 41/41 đột biến bắt. Lỗ: lỗi 1–4 ở trên.
- K4, đã đếm:
  - `INSERT INTO pos_orders`: 2 chỗ (`orders.js:1211`, `kenh/duLieu.js:95`), cả 2 gắn hộ.
  - `INSERT INTO pos_phien_thanh_toan`: 1 chỗ (`giuCho.js:134`), gắn hộ.
  - `INSERT INTO pos_balance_transactions`: 2 chỗ. `wallets.js:143` đã gắn qua `ghiVi`. `orders.js:1794` (debt_payment) có `order_id` → theo hộ đơn gốc (Q9, 1b).
  - `ghiVi(`: 18 chỗ gọi. Ba dòng nạp không gắn đơn đã gắn hộ (`wallets.js:218`, `thanh-toan.js:48`, `:231`). `orders.js:1294` có `orderId`. Các loại còn lại không phải tiền thật vào (`adjust`, `refund`, `gift_card` nhập mã, quà…). `doiSoat.js:149` chỉ đếm `topup` với `order_id IS NULL`, khớp.
  - `taoDon(`: 4 chỗ gọi; chỉ `giuCho.js:198` ghi đơn (truyền `hoId`). Thẻ hạng ở `membership.js:81` ghi `price_paid` = 0, không có tiền.
- K5: quán một hộ chạy y như cũ (`--day-du` 244/0, E2, B9). Màn hộp Hộ kinh doanh cần `manage_settings`, khớp GET `/ho` (`theCaiDat.js:7`). Các chỗ client gọi PUT `/settings` đều gửi khoá cụ thể, không gửi cả đối tượng → chặn `KHOA_RIENG` không chặn oan. Luồng bị lọc oan: lỗi 5.
- Đường tiền: `ho_id` chỉ do máy chủ tính (`orders.js:1134`, `giuCho.js:103`), không đọc từ thân yêu cầu. Không đổi số tiền hay cách tính. Không có cột bí mật (`099_ho_kinh_doanh.js:9-20`, ca A3).
- P1: src commit cuối def6ddc8 → dist 8828e012 build sau đó; `--day-du` xác nhận dist khớp.
- Đơn giản:
  - `HO_CHUA_CAI_QR` cùng dòng đổi mã ở `donApp.js:244` có thể gộp: `taoPhien` trả thẳng `PAYOS_CHUA_CAU_HINH` kèm câu nói rõ hộ, đúng luật "cùng tình huống → cùng code". Bớt được 1 dòng đổi mã và 1 đột biến.
  - `hoDangDung` (`duong.js:57`) đọc cả 7 khoá `store_*` qua `dsHo` chỉ để lấy tập id. Một câu `SELECT id FROM pos_ho_kd WHERE dang_dung = 1` cộng thêm id 1 là đủ.
  - `backup.js:598` chép lại câu SELECT khoá hộ đã có ở `duLieu.docCauHinh`.

NGHIỆM THU: 16/17 mục thuộc 1a có bằng chứng · mục thiếu: Q5 vế "sửa / tắt hộ chỉ chủ quán + PIN" (lỗi 1).
- NT1 danh sách hộ, hộ 1 = dữ liệu cũ → 1a · A1, A1b, A2, A2a–f, A5b, A5c ✓
- NT1 tài khoản nhận + cổng từng hộ → 1c · 1a chỉ khoá: A3, E1, E3 ✓
- NT2 lịch (liền, không hở, không chồng; ngoài khung → mặc định) → 1a · B1–B11 ✓. Phần "màn chỉ hiện khi ≥ 2 hộ" chưa có bài thử, CHƯA KIỂM tay.
- NT2 đổi tay có PIN, có hạn, ghi nhật ký → 1a · C0–C5 ✓ (thiếu ca hộ không hợp lệ — lỗi 2)
- NT3 mọi tiền vào gắn hộ; phiên mang hộ lúc tạo; đơn cũ = hộ 1 → 1a · D1–D9 ✓
- NT4 khoá QR cho hộ chưa có cổng → 1a · E1, E1b, E2, E3 ✓ · QR ra đúng TK từng hộ → 1c · hoá đơn theo hộ → 1b
- NT5 đối soát theo hộ → 1b · NT6 App KH → 1b
- Ca 11:59:59 → 1 / 12:00:00 → 2 → B1, B2, D1 ✓
- Ca phiên tạo 11:59:59, thu 12:00:01 → hộ 1 → D2, D2b, D3 ✓
- Ca 19:00:01 → hộ mặc định → B3 ✓
- Ca hở / chồng / qua nửa đêm → B5, B6, B7 ✓
- Ca đổi tay không PIN → 403 → C1 ✓
- Ca đổi tay đúng PIN → đơn sau theo hộ mới tới hết khung → C3, C3b, C4 ✓
- Ca dữ liệu cũ một hộ chạy như cũ → `--day-du` 244/0 ✓
- Đột biến 4 vế của 1a (giờ tạo phiên vs giờ chốt · kiểm hở / chồng · PIN đổi tay · QR sai TK) → VS-HO-GIO-CHOT, BV-LICH-HO, BV-LICH-CHONG, BV-PIN-DOI-TAY, BV-QR-HO đều BẮT ✓. Vế "tổng theo hộ" → 1b.
- Ca "đối soát tổng theo hộ = tổng chung" và "in lại đơn cũ sau khi đổi thông tin hộ" → 1b.
- Q5 "chỉ chủ quán + PIN thêm / sửa hộ và lịch": thêm (A2a, A2b) ✓ · lịch (B11) ✓ · sửa / tắt ✗

CHƯA SOÁT ĐƯỢC:
- Thử tay trên điện thoại: hộp Hộ kinh doanh, ẩn / hiện khung giờ, màn Bán hàng khi gặp 503 `HO_CHUA_CAI_QR`.
- Bước 099 chạy trên dữ liệu Turso thật (thêm cột vào bảng lớn).
- Webhook cổng thật (Tingee / SePay); bài chỉ dùng SePay giả.
- `node tu_chay/cong.js chay` (chưa chạy); soát bảo mật (phiếu ghi "có").
- Đua ghi trên Turso so với libsql cục bộ.

BÀI HỌC:
- KHOÁ: mỗi chỗ gọi `quaPin(` hoặc `chiChuQuan` là một chỗ vá riêng, cần một đột biến riêng (K4: "mỗi CHỖ GỌI là chỗ vá riêng"). `dot_bien.py` chỉ có BV-PIN cho 3 trên 4 chỗ gọi `quaPin`; phép chặn trong thân hàm kiểu `hoDangDung` / `hoDangDuocDung` thiếu ca "phải ĐỎ". Đề xuất người gác so số chỗ gọi cổng PIN trong file vá với số đột biến BV-PIN.
- NGUYÊN TẮC (K3): bài thử tự gắn route thì phải có một ca đọc `server/index.js`, khớp ĐÚNG đường gắn. Câu "không gắn → 404" chỉ được ghi khi đã có đột biến chứng minh.
- NGUYÊN TẮC (K5): lọc khoá lúc khôi phục sao lưu phải tách hai luồng máy đang bán và máy trống (sổ tiền). Khoá cấu hình nghiệp vụ (lịch, hộ mặc định) khác khoá gắn với máy (khoá sao lưu, PIN).
- NGUYÊN TẮC (K1/K6): báo "N cảnh báo có sẵn" phải so NỘI DUNG từng cảnh báo với lượt trước, không chỉ số đếm. Chú thích có khung giờ dạng "HH:MM–HH:MM" làm E15 mọc thêm.

Nguồn: mọi số liệu trên lấy từ code và lệnh chạy trong lượt này; không dùng ghi nhớ (thư mục ghi nhớ trống). Không sửa, commit hay push gì trong kho. Script đột biến thêm: /tmp/claude-0/s/655750818528/scratchpad/dbthem.py (chép `server/` + `cong_cu/` ra thư mục nháp, đã tự xoá bản chép).
```

### Vòng sửa 1 — đã làm (mỗi lỗi một dòng)
1. Lỗi 1 → ca G1 (nhân viên 403 `CHI_CHU_QUAN`; chủ quán không PIN 403 `CAN_PIN_CHU_QUAN`; ô không đổi) + BV-PIN-SUA-HO, BV-CHI-CHU-QUAN-SUA.
2. Lỗi 2 → ca G6 (đổi tay hộ 99 / hộ đang tắt → 400 `HO_KHONG_DUNG`, không ghi) + BV-DOI-TAY-HO-LA (gỡ CẢ hai vế ngoài / trong giao dịch), VS-DANG-DUNG-TAT-CA.
3. Lỗi 3 → ca G3 (tắt hộ mặc định), G4 (tắt hộ đang đổi tay), G5 (hết dùng → tắt được, K5), G7 (mặc định đang tắt) + BV-TAT-HO-MAC-DINH, BV-TAT-HO-DOI-TAY, BV-MAC-DINH-TAT.
4. Lỗi 4 → ca G9 đọc `server/index.js`: đúng một dòng `app.use('/api/pos/ho', require('./ho/duong'));` TRƯỚC đường SPA + BV-GAN-HO (`/api/pos/hoo`); sửa câu sai ở bảng đột biến.
5. Lỗi 5 → `backup.js`: chế độ sổ tiền (máy trống) KHÔNG lọc khoá hộ của tệp và KHÔNG chèn khoá hộ cũ của máy; máy đang bán như cũ (F1). Ca G10 (tệp toàn bộ + PIN lên máy
   trống → lịch 2 khung + hộ mặc định 2 về theo tệp) ĐỎ trên code vòng 0 (`[] · mặc định 1`), xanh sau sửa + VS-SO-TIEN-LOC-HO, VS-SO-TIEN-GIU-HO.
6. Lỗi 6 → chú thích bài thử viết "06:00 tới 12:00" (không nới E15 — K8); câu cảnh báo ở Tiến độ sửa theo NỘI DUNG lượt `--day-du` mới.
7. Lỗi 7 → chú thích NAP-1 về trên `goiNapApi` (bản build không đổi — chỉ chú thích).
8. Lỗi 8 → nạp tay lấy `luc = getNow()` một lần, dùng cho cả `hoLuc` lẫn dòng ví. Ca tất định cho "hai lần getNow rơi hai bên mốc" không dựng được → CHƯA KIỂM; VS-NAP-TAY-HO vẫn canh vế hộ.
- Nghi ngờ 3 → sửa: `PUT /lich` không gửi `mac_dinh` thì giữ hộ mặc định đang dùng — ca G8 ĐỎ trên code vòng 0 (`mặc định 1`) + VS-LICH-MAC-DINH-1.
- Đơn giản 1 → `taoPhien` trả thẳng 503 `PAYOS_CHUA_CAU_HINH` (lời nêu hộ), bỏ mã `HO_CHUA_CAI_QR` + dòng đổi mã `donApp.js` (E1 ĐỎ trên code vòng 0, E3 giữ). VS-QR-HO-MA-RIENG thay BV-APP-QR-HO.
- Đơn giản 2 → `hoDangDung` = `SELECT id FROM pos_ho_kd WHERE dang_dung = 1` + hộ 1.
- Đơn giản 3 (`backup.js` chép câu SELECT khoá hộ) → giữ: cần dòng thô `key, value, updated_at` để chèn lại, `docCauHinh` trả giá trị đã đọc — không cùng dạng.
- Nghi ngờ 1, 2, 4 → mục Phát hiện (chủ quán / 1b–1c quyết, không đoán thay).
- Kết quả: `thu_DONVI1a.js` 56 đạt · 0 hỏng (gốc e9d3878: 2 · 54; code vòng 0: 53 · 3 — `bang_chung_do.txt`); đột biến 52 · BẮT 52 · SỐNG 0 · HỎNG 0 · LẠC 0.

## Soát độc lập `/ra-soat` — vòng 2 (18.12.2026, agent general-purpose, báo cáo chép nguyên văn)

```
KHÔNG ĐẠT

Nói gọn: 8 lỗi vòng 1 đều đã sửa đúng. Mình đã đọc code và chạy lại để kiểm, không dựa vào lời ghi. Phần logic của 1a đúng, và quán một hộ chạy y như cũ. Bản này vẫn không đạt vì còn 2 chỗ chạm ví / PIN mà code thì đúng nhưng bài thử chưa khoá: mình phá code ở hai chỗ đó thì bài thử vẫn xanh 56/56. Ngoài ra có 6 lỗi nhẹ. Việc cần làm chủ yếu là thêm ca thử và đột biến (khoảng 3 ca + 3 đột biến), sửa 1 chú thích và ghi lại kết quả kiểm sau vòng sửa vào trang_thai.md.

Đã chạy lượt này (không sửa, không commit gì trong kho):
- `node cong_cu/thu_DONVI1a.js` → 56 đạt · 0 hỏng.
- `python3 viec/DONVI-1/dot_bien.py` → đối chứng xanh 56/56; 52 đột biến · BẮT 52 · SỐNG 0 · HỎNG 0 · LẠC 0.
- `node kiem_tra_truoc_khi_giao.js --day-du` → PASS 244 · FAIL 0 · CẢNH BÁO 2. Mục D báo "dist đã commit KHỚP với src hiện tại". Cảnh báo E15 về lại 6 chỗ, `thu_DONVI1a.js` không còn trong danh sách.
- `node tu_chay/cong.js tinh . 4a3da5f8^ HEAD viec/DONVI-1` → chỉ đỏ A19 (thiếu dòng HEAD ĐÃ KIỂM) và A20 (thiếu dòng SOÁT BẢO MẬT). Hai dòng này ghi ở bước sau, đúng tiến trình.
- 9 đột biến tự thêm, chạy trên bản chép trong /tmp/claude-0/s/655750818528/scratchpad/them_db.py (dùng lại hàm `chay` của dot_bien.py, chép ra thư mục tạm): 1 BẮT, 8 SỐNG. Chi tiết ở các lỗi dưới.

(a) LỖI VÒNG 1 — KIỂM TỪNG LỖI
1. PUT `/:id` có PIN + chỉ chủ quán: ĐÚNG. Ca G1 ở `thu_DONVI1a.js:466`; BV-PIN-SUA-HO, BV-CHI-CHU-QUAN-SUA đều BẮT.
2. Đổi tay sang hộ lạ / hộ đang tắt: ĐÚNG. Ca G6; BV-DOI-TAY-HO-LA, VS-DANG-DUNG-TAT-CA BẮT. Còn lỗ nhỏ ở từng vế riêng — lỗi 4 dưới.
3. Không tắt được hộ đang là mặc định / đang được đổi tay; không chọn mặc định đang tắt (`duong.js:63,64,74`): ĐÚNG. Ca G3, G4, G7 bắt; G5 là ca phải-không-bị-chặn (K5).
4. Chỗ gắn route ở index.js: ĐÚNG. G9 đọc `server/index.js:142`; BV-GAN-HO BẮT. Câu sai trong trang_thai đã sửa.
5. Khôi phục sổ tiền lên máy trống: ĐÚNG. `backup.js:344` lọc khoá hộ có điều kiện `(soTien || !KHOA_HO.includes(d.key))`; `backup.js:111-112` dùng `soTien ? []`. G10 đỏ trên code vòng 0, xanh bây giờ; VS-SO-TIEN-LOC-HO, VS-SO-TIEN-GIU-HO BẮT. Một vế của G10 không thật — lỗi 3.
6. E15: ĐÚNG về code (về 6 chỗ). Nhưng hồ sơ chưa ghi lượt chạy mới — lỗi 7.
7. Chú thích NAP-1: ĐÚNG. Đã đứng trên `goiNapApi` (`api.js:435`); dist khớp.
8. Nạp tay: ĐÚNG. `wallets.js:218-219` lấy `luc = getNow()` một lần. CHƯA KIỂM đã khai; đột biến X-NAP-TAY-HAI-MOC của mình SỐNG đúng như khai.
- Nghi ngờ 3 vòng 1: ĐÚNG — G8 + VS-LICH-MAC-DINH-1.
- Đơn giản 1, 2 vòng 1: ĐÚNG. `giuCho.js:105` trả `PAYOS_CHUA_CAU_HINH`. Diff `donApp.js` và `HOP_DONG_API_KH.md` so với gốc là rỗng; grep `HO_CHUA_CAI_QR` ra 0 chỗ. `duong.js:57` đọc thẳng `dang_dung = 1`.

LỖI TÌM ĐƯỢC:

1. `server/routes/thanh-toan.js:48` (`hoanTayHetHang`, `ho: hoCuaPhien(p)`) cùng ca D9 ở `cong_cu/thu_DONVI1a.js:390-403` — K3.
   - Mức: NẶNG theo định nghĩa (dòng ví). Code hôm nay đúng: `docPhien` là `SELECT *` (`thanh-toan.js:65`). Chỉ thiếu khoá.
   - Đột biến X-HOAN-TAY-HO-1 (`ho: hoCuaPhien(p)` → `ho: 1`) SỐNG, 56/56 xanh.
   - Lý do: D9 chỉ dùng phiên hộ 1, mà 1 cũng là giá trị dự phòng khi `ho_id` NULL — đúng khuôn "giá trị mặc định là hành vi".
   - Phiên `ck_tay` của hộ 2 có thật ngay ở 1a: khoá QR `giuCho.js:105` chỉ chặn `payos`; E1b chứng minh phiên không QR của hộ 2 vẫn tạo được.
   - Chỗ vá này chỉ có BV, thiếu VS (LUAT §6.2).
   - Sửa: thêm ca D9b — phiên ck_tay tạo lúc 13:00 (hộ 2), hết hàng, xác nhận tay → dòng ví `ho_id = 2`. Thêm đột biến "hằng 1".
   - Ghi chú: X-VAO-VI-HO-1 (`thanh-toan.js:231`) cũng SỐNG, nhưng là đột biến tương đương ở 1a — `xuLyTienVe` chỉ đọc phiên `cach = 'payos'` (`thanh-toan.js:198-200`), mà phiên payos chỉ có ở hộ 1. Tới 1c thì cần ca.

2. `server/routes/settings.js:179` (chặn cả 3 khoá hộ qua `KHOA_HO.some`) cùng A4 ở `cong_cu/thu_DONVI1a.js:202-205` — K3/K4.
   - Mức: NẶNG theo định nghĩa (lách PIN). Code hôm nay đúng, chỉ thiếu khoá.
   - A4 chỉ gửi `ho_lich` và `ho_doi_tay`, không gửi `ho_mac_dinh`. Đột biến X-KHOA-RIENG-BO-MAC-DINH (bỏ `ho_mac_dinh` khỏi phép chặn) SỐNG.
   - Nếu lùi: quản lý không cần PIN sửa được hộ mặc định qua `PUT /settings`, trái Q5; còn đặt được hộ 99 / hộ đang tắt, vì cửa này không qua `kiemLuuLich`. Đơn ngoài khung giờ sẽ ghi `ho_id` lạ và QR bị khoá.
   - Sửa: thêm a4c gửi `ho_mac_dinh` → 403 KHOA_RIENG, khoá không đổi.

3. `cong_cu/thu_DONVI1a.js:502-521` (G10) — K3, NHẸ. Tên ca nói một đằng, máy kiểm một nẻo.
   - Ca hứa "hộ 2 có lại", nhưng máy trống giả chưa bao giờ xoá `pos_ho_kd`: hộ 2 vẫn còn từ mục A.
   - Đột biến X-SO-TIEN-BO-BANG-HO (thêm `'pos_ho_kd'` vào `LUON_BO_SO_TIEN`, `backup.js:280`) SỐNG.
   - Code đúng: `pos_ho_kd` có trong `BANG_TIEN_CHEP`. Chỉ cần thêm `DELETE FROM pos_ho_kd` vào phần dựng máy trống.

4. `server/ho/duong.js:161` — K3, NHẸ. Từng vế của cổng chưa có đột biến riêng (KHUON_LOI 11.11: "chặn ở máy chủ phải có đột biến cho TỪNG vế kiểm").
   - Kiểm hộ ở ngoài giao dịch không có khoá riêng: X-DOI-TAY-CHI-TRONG-TX SỐNG. Hành vi mà chú thích `duong.js:8` hứa ("gõ sai không tốn lượt PIN") không có ca: hộ 99 + PIN sai thì phải ra HO_KHONG_DUNG và không tăng bộ đếm `sai`.
   - Các phép kiểm lại trong giao dịch ở `duong.js:114-115`, `:142-143`, `:164` (X-LICH-BO-KIEM-LAI-TX SỐNG) là phép chống đua. Không dựng được ca thì phải ghi CHƯA KIỂM; trang_thai lại ghi "(ngoài + trong giao dịch)" như thể đã khoá.

5. `server/ho/tinh.js:27` (`sach.sort`) — K3/K5, NHẸ.
   - Đột biến X-LICH-KHONG-XEP SỐNG: không ca nào gửi khung lệch thứ tự.
   - Nếu lùi: lịch hợp lệ gửi ngược thứ tự (12:00–19:00 rồi 06:00–12:00) bị 400 LICH_HO_CHONG, tức chặn oan. Màn hôm nay luôn gửi theo thứ tự tăng dần.

6. `server/utils/giuCho.js:104` — K1, NHẸ.
   - Chú thích ghi "Chặn trước mọi lệnh ghi", nhưng `kiemPin` của khách chạy trước, ở `giuCho.js:96-99`, và có ghi (`pinKhach.js` UPDATE `pin_sai` / đặt lại).
   - Lúc hộ 2 đang bán, đơn QR có trừ tài khoản mà gõ sai PIN vẫn bị tính một lượt sai, dù lệnh đó đằng nào cũng bị 503.
   - Vị trí kiểm hộ cạnh `now` của `tao_luc` là đúng: dời lên đầu hàm thì hai mốc giờ lệch nhau qua 12:00. Chỉ cần sửa câu chú thích.

7. `viec/DONVI-1/trang_thai.md:32` cùng mục "Vòng sửa 1" ý 6 — K1 + LUAT §6.3, NHẸ.
   - Ý 6 ghi "câu cảnh báo ở Tiến độ sửa theo NỘI DUNG lượt `--day-du` mới". Thực tế dòng 32 không đổi: `git diff 4a381639 HEAD` không có dòng đó.
   - Sau vòng sửa 1 không có kết quả `npm test` / `--day-du` nào được ghi; `cong.js chay` chưa chạy lần nào.
   - Nội dung dòng 32 nay tình cờ lại đúng: lượt của mình ra CẢNH BÁO 2, cả hai có sẵn từ trước (packages.js:201 và E15 6 chỗ).

8. `cong_cu/thu_DONVI1a.js:477-480` (G4) — K3 thời gian, NHẸ, có thể đỏ oan.
   - Mục G không đặt đồng hồ giả; `chay` trả `datGio(null)` sau mỗi mục.
   - G4 đổi tay theo giờ thật rồi mới tắt hộ. Chạy trong vài mili-giây trước 06:00 / 12:00 / 19:00 / 00:00 giờ VN thì hạn đổi tay hết giữa hai lệnh → tắt được → G4 đỏ oan.
   - Sửa: `luc('09:00:00')` ở đầu mục G.

NGHI NGỜ:
- MAU_GIO (`tinh.js:10`) không nhận 24:00. Khung "tới hết ngày" phải ghi 23:59, nên phút 23:59 rơi về hộ mặc định. Lách được bằng cách đặt hộ mặc định; nên ghi một dòng ở màn hoặc Phát hiện.
- `kiemLich` (`tinh.js:19,24`) kiểm `String(k.tu)` nhưng lưu `k.tu` nguyên dạng: gửi `tu: ['06:00']` thì qua kiểm và lưu thành mảng. Chỉ chủ quán + PIN gửi được, rất nhẹ.
- Màn (`HoKinhDoanh.jsx:110`): chỉ ô "Từ" của dòng đầu sửa được, nên muốn thêm khung sáng TRƯỚC khung chiều đã có thì phải xoá đi nhập lại. Bất tiện, không sai.
- App KH (kho khác) xử lý 503 `PAYOS_CHUA_CAU_HINH` thế nào trong giờ hộ 2 — chưa đọc được (có thể ẩn nút QR luôn).

NGHIỆM THU: 14/17 mục thuộc 1a có đủ bằng chứng · mục thiếu một vế:
- (i) NT3 "tiền hoàn hết hàng vào ví mang hộ của PHIÊN": chỉ chứng được với hộ 1 = giá trị mặc định (lỗi 1).
- (ii) Q5 "lịch / hộ mặc định không lách được qua PUT /settings": vế `ho_mac_dinh` chưa có ca (lỗi 2).
- (iii) Sao lưu máy trống: vế "bảng hộ về theo tệp" không thật (lỗi 3).

Các mục còn lại:

| Mục | Bằng chứng |
|---|---|
| NT1 danh sách hộ, hộ 1 = dữ liệu cũ | A1, A1b, A2, A2a–f, A5b, A5c |
| NT1 tài khoản nhận / cổng từng hộ | thuộc 1c; 1a chỉ khoá: A3, E1, E3 |
| NT2 lịch | B1–B11. Màn chỉ vẽ khung giờ khi ≥ 2 hộ đang dùng (`HoKinhDoanh.jsx:102`) — CHƯA KIỂM tay |
| NT2 đổi tay | C0–C5, G6 |
| NT3 các vế còn lại | D1–D8 |
| NT4 khoá QR | E1, E1b, E2, E3 |
| Ca 11:59:59 / 12:00:00 | B1, B2, D1 |
| Ca phiên tạo 11:59:59, thu 12:00:01 | D2, D2b, D3 |
| Ca 19:00:01 | B3 |
| Ca hở / chồng / qua nửa đêm | B5, B6, B7 |
| Ca đổi tay không PIN → 403 | C1 |
| Ca đổi tay đúng PIN | C3, C3b, C4 |
| Dữ liệu cũ một hộ chạy như cũ | `--day-du` 244/0, E2, B9 |
| Đột biến các vế của 1a | 52/52 BẮT |
| Q5 thêm / sửa / tắt / lịch | A2a, A2b, G1, G3–G5, B11 |
| Sao lưu máy đang bán | F1, F2 |

Thuộc 1b, không tính cho 1a: NT4 hoá đơn, NT5, NT6, in lại đơn cũ, tổng theo hộ.

Các mục soát khác:
- K3: bài đỏ trên gốc (2 · 54, 2 ca xanh là ca K5 E1b, E2), đỏ trên code vòng 0 (53 · 3). Bài kiểm hành vi qua HTTP + CSDL, không dò marker. Lỗ: lỗi 1–5, 8.
- K4, đã đếm:
  - `INSERT INTO pos_orders`: 2 chỗ (`orders.js:1211`, `kenh/duLieu.js:95`), cả hai gắn hộ.
  - `INSERT INTO pos_phien_thanh_toan`: 1 chỗ (`giuCho.js:134`).
  - `INSERT INTO pos_balance_transactions`: 2 chỗ (`wallets.js:143` qua `ghiVi`; `orders.js:1794` gắn đơn).
  - `ghiVi(`: 18 chỗ gọi; 3 khoản nạp không gắn đơn đã gắn hộ.
  - Chỗ dựng QR: 1 (`giuCho.js:162`).
  - Cửa ghi khoá `pos_settings` tuỳ ý: chỉ `PUT /settings`. Mọi chỗ client gọi `PUT /settings` gửi khoá cụ thể (đã grep 23 chỗ) → KHOA_RIENG không chặn oan.
  - `taoDon` truyền `phien.id`: chỉ `giuCho.js:198` có ghi; `manKhach.js:156` là `chiTinh`, trả về ở `orders.js:1079`, trước khi đọc hộ.
- K5:
  - Quán một hộ: `hoLuc` → mặc định 1, QR như cũ (E2). Bảng `pos_ho_kd` rỗng không thành "trang tiền" (`backup.js:283`, cần `length > 0`).
  - Màn cần quyền `manage_settings` (`theCaiDat.js:7`), khớp với GET `/ho`.
  - Bật lại hộ, sửa ô của hộ đang tắt: không bị chặn.
  - Khôi phục: máy đang bán giữ khoá hộ (F1); máy trống theo tệp (G10); máy trống nhận tệp danh mục thì không có bảng hộ lẫn lịch, nhất quán.
  - Chặn oan tiềm ẩn: lỗi 5 (nếu lùi), lỗi 8 (bài).
- Đường tiền: `ho_id` chỉ do máy chủ tính (`orders.js:1134`, `giuCho.js:103`, `kenh/duLieu.js:94`, `wallets.js:219`). Số tiền và cách tính không đổi — diff `orders.js` chỉ thêm cột. Không có cột hay khoá bí mật (`099_ho_kinh_doanh.js:9-21`, A3).
- P1: dist khớp src (`--day-du` mục D). Commit src cuối `fd863241` chỉ dời chú thích.

Đơn giản:
- `duong.js:28` chép lại danh sách 7 cột của `TRUONG_HO` (`duLieu.js:10`) → dùng `${duLieu.TRUONG_HO.join(', ')}`, một chỗ.
- `orders.js:1133` và `giuCho.js:103` thêm 1 lượt đọc Turso cho mỗi đơn / phiên. Chấp nhận được; có thể gộp vào lượt đọc cấu hình sẵn có nếu đo thấy chậm.

CHƯA SOÁT ĐƯỢC:
- Thử tay trên điện thoại: hộp Hộ kinh doanh, ẩn / hiện khung giờ, thông báo 503 ở màn Bán hàng / ManQr.
- Bước 099 trên Turso thật: `themCot` chép nguyên `pos_orders`, `pos_balance_transactions`, `pos_phien_thanh_toan` sang bảng sao lưu trước khi ALTER (`nang_cap/chay.js:29`) — chưa đo thời gian / dung lượng.
- `node tu_chay/cong.js chay`: không chạy vì nó `npm ci` vào kho. Mới chạy `tinh`.
- Soát bảo mật (phiếu ghi "có").
- App KH thật.
- Đua ghi trên Turso (các phép kiểm lại trong giao dịch).
- Webhook cổng thật (bài dùng SePay giả, quán dùng Tingee).

BÀI HỌC:
- KHOÁ (K3): mỗi chỗ gắn hộ mà giá trị mong đợi trùng giá trị dự phòng (hộ 1 = NULL = mặc định) phải có ca với hộ ≠ 1, và đột biến "hằng = giá trị mặc định". BV một mình không đủ. Đề xuất người gác: đếm chỗ gọi `hoCuaPhien(` / `hoLuc(` so với số ca có `ho_id === 2`.
- NGUYÊN TẮC (K4/K3): cổng chặn theo một danh sách khoá (`KHOA_HO.some`) thì bài thử gửi TỪNG khoá của danh sách, đúng một khoá mỗi ca.
- NGUYÊN TẮC (K3): ca giả lập "máy trống" phải xoá MỌI bảng mà tên ca hứa "có lại". Ca dựa hạn theo giờ phải đặt đồng hồ giả, không chạy theo giờ thật.
- NGUYÊN TẮC (LUAT §6.3/K1): sau mỗi vòng sửa phải ghi lại kết quả `npm test --day-du` / cổng vào trang_thai. Không ghi "đã sửa câu X" khi diff không có dòng đó.

Nguồn: mọi số liệu trên lấy từ code đã đọc và lệnh đã chạy trong lượt này. Bộ nhớ trống (snapshot không có ghi chú), không dùng gì từ bộ nhớ. Không sửa, commit hay push gì trong kho. Đột biến thêm ở /tmp/claude-0/s/655750818528/scratchpad/them_db.py; kết quả 52 đột biến ở /tmp/claude-0/s/655750818528/scratchpad/dotbien_all.txt; kết quả `--day-du` ở /tmp/claude-0/s/655750818528/scratchpad/dayDu.txt.
```

### Vòng sửa 2 — đã làm (mỗi lỗi một dòng; code chỉ đổi 1 chú thích + 1 danh sách cột, còn lại là ca thử + đột biến)
1. Lỗi 1 → ca D9b: phiên `ck_tay` tạo 13:00 (hộ 2), hàng mất, xác nhận tay → 400 `HET_HANG`, hoàn đúng số tiền vào ví, dòng ví `ho_id = 2`
   + VS-HOAN-TAY-HO-1 (`ho: 1`). `thanh-toan.js:231` (`vaoVi`): đột biến hằng 1 tương đương ở 1a (phiên payos chỉ có ở hộ 1) — ghi Phát hiện cho 1c.
2. Lỗi 2 → ca A4c: `PUT /settings` gửi riêng `ho_mac_dinh` → 403 `KHOA_RIENG`, giá trị không đổi + VS-KHOA-RIENG-BO-MAC-DINH.
3. Lỗi 3 → G10 xoá cả `pos_ho_kd` khi dựng máy trống và kiểm "bảng hộ trống trước khôi phục" (`hộ trước 0`) + VS-SO-TIEN-BO-BANG-HO
   (thêm `pos_ho_kd` vào `LUON_BO_SO_TIEN` → G10 đỏ).
4. Lỗi 4 → ca G6b: đổi tay hộ 99 + PIN SAI → 400 `HO_KHONG_DUNG`, bộ đếm `sai` của `pos_pin_chu_quan` không tăng + BV-DOI-TAY-KIEM-NGOAI
   (gỡ riêng vế ngoài → `PIN_CHU_QUAN_SAI`). Bảng đột biến bỏ chữ "(ngoài + trong giao dịch)"; phép kiểm lại trong giao dịch ghi CHƯA KIỂM (chống đua).
5. Lỗi 5 → ca B12: lịch gửi ngược thứ tự → 200, đọc lại xếp theo "Từ" + BV-LICH-XEP (bỏ `sach.sort` → 400 `LICH_HO_CHONG`).
6. Lỗi 6 → chú thích `giuCho.js` (khoá QR hộ khác): "chặn trước mọi lệnh ghi của phiên / giữ hàng (kiemPin ở trên đã có thể ghi bộ đếm PIN sai
   của khách — đúng như mọi lỗi sau PIN)". Không dời chỗ kiểm (giữ cùng mốc `now` với `tao_luc`).
7. Lỗi 7 → kết quả `npm test` / `--day-du` sau vòng sửa 2 ghi ở mục Tiến độ (dòng "Vòng sửa 2") — số và nội dung cảnh báo lấy từ lượt chạy thật.
8. Lỗi 8 → `luc('09:00:00')` ở đầu mục G (G4 không còn phụ thuộc giờ thật).
- Đơn giản 1 → `duong.js` `nkHo` dùng `${duLieu.TRUONG_HO.join(', ')}` (một danh sách cột). Đơn giản 2 (gộp lượt đọc hộ) → giữ, chưa đo thấy chậm.
- Nghi ngờ 1–4 → mục Phát hiện.
- Kết quả: `thu_DONVI1a.js` 60 đạt · 0 hỏng (gốc e9d3878: 2 · 58 — `bang_chung_do.txt`); đột biến 57 · BẮT 57 · SỐNG 0 · HỎNG 0 · LẠC 0
  (5 đột biến mới chạy riêng trên code vòng 1 đều SỐNG theo người soát — X-HOAN-TAY-HO-1, X-KHOA-RIENG-BO-MAC-DINH, X-SO-TIEN-BO-BANG-HO,
  X-DOI-TAY-CHI-TRONG-TX, X-LICH-KHONG-XEP — nay bị D9b, A4c, G10, G6b, B12 bắt).

## Soát độc lập `/ra-soat` — vòng 3 (18.12.2026, agent general-purpose, báo cáo chép nguyên văn)

```
KHÔNG ĐẠT

Nói gọn: cả 8 lỗi vòng 2 đã được sửa đúng. Mình đã đọc lại code, chạy lại bài thử và đột biến để kiểm, không dựa vào lời ghi. Quán một hộ (production hôm nay) vẫn chạy y như cũ: `--day-du` ra PASS 244 · FAIL 0, dist khớp src. Còn một lỗ cùng khuôn với lỗi 1 vòng 2 nhưng nằm ở chỗ khác. Đơn chốt từ phiên phải mang hộ của phiên, đây là lời hứa chính của NT3, nhưng bài thử chỉ thử với phiên hộ 1. Hộ 1 lại trùng giá trị dự phòng, nên sửa code thành "luôn hộ 1" thì bài vẫn xanh. Code hiện đúng; chỉ cần thêm 1 ca và 2 đột biến. Ngoài ra còn vài lỗi nhẹ.

Đã chạy lượt này (không sửa, không commit, không push gì trong kho):
- `node cong_cu/thu_DONVI1a.js` → 60 đạt · 0 hỏng.
- Bài HEAD chạy trên code gốc e9d3878 (git archive ra thư mục nháp) → 2 đạt · 58 hỏng. Hai ca xanh là E1b, E2 (ca K5). Khớp `bang_chung_do.txt`.
- `python3 viec/DONVI-1/dot_bien.py` → đối chứng xanh 60/60; 57 đột biến · BẮT 57 · SỐNG 0 · HỎNG 0 · LẠC 0.
- `node kiem_tra_truoc_khi_giao.js --day-du` → PASS 244 · FAIL 0 · CẢNH BÁO 2. Hai cảnh báo là `packages.js:201` và E15 6 chỗ, không file nào của DONVI-1. Mục D báo "dist đã commit KHỚP với src hiện tại".
- `node tu_chay/cong.js tinh . 4a3da5f8^ HEAD viec/DONVI-1` → chỉ đỏ A19 và A20. Hai dòng này ghi ở bước sau.
- 14 đột biến tự thêm, dùng lại hàm `chay` của dot_bien.py và chép ra thư mục tạm. Script ở /tmp/claude-0/s/655750818528/scratchpad/them_v3.py, them_v3b.py, them_v3c.py.

(a) KIỂM TỪNG LỖI VÒNG 2 — cả 8 đã sửa đúng
1. Ca D9b (`thu_DONVI1a.js:417-437`) khoá phiên `ho_id === 2` và dòng ví hộ 2. VS-HOAN-TAY-HO-1 BẮT.
2. Ca A4c (`:208-212`) gửi riêng `ho_mac_dinh` → 403, giá trị không đổi. VS-KHOA-RIENG-BO-MAC-DINH BẮT.
3. G10 xoá cả `pos_ho_kd` và kiểm số hộ trước khôi phục bằng 0 (`hoTruoc === 0`, `:535-544`). VS-SO-TIEN-BO-BANG-HO BẮT.
4. Ca G6b (`:519-524`): bộ đếm `sai` không tăng. BV-DOI-TAY-KIEM-NGOAI BẮT. Phép kiểm lại trong giao dịch được ghi CHƯA KIỂM, đúng sự thật: đột biến X-LICH-TX và X-TAT-TX của mình SỐNG đúng như khai.
5. Ca B12 + BV-LICH-XEP BẮT.
6. Chú thích `giuCho.js:104` nay đúng thứ tự kiểm.
7. Kết quả sau vòng sửa 2 đã ghi ở Tiến độ. Lượt `--day-du` của mình ra đúng PASS 244 · FAIL 0 · CẢNH BÁO 2, đúng hai cảnh báo đã ghi.
8. Mục G đặt `luc('09:00:00')` (`:491`).

LỖI TÌM ĐƯỢC:

1. `server/utils/giuCho.js:202` (`hoId: hoCuaPhien(phien)`) và `server/routes/orders.js:1134` (`phien?.id ? phien.hoId : …`) — K3/K4.
   - Mức: NẶNG theo định nghĩa (gắn hộ cho tiền của đơn). Code hiện ĐÚNG, chỉ thiếu khoá.
   - Đột biến X-CHOT-HO-1 (`hoId: 1,`) SỐNG, bài xanh 60/60. Đột biến X-DON-PHIEN-1 (`phien?.id ? 1 : …`) cũng SỐNG.
   - Lý do: mọi ca chốt phiên ra đơn đều dùng phiên hộ 1 — D2, D2b, D3, D6; D5 là phiên NULL, rơi về hộ 1. Mà hộ 1 cũng là giá trị dự phòng của `hoCuaPhien` (`tinh.js:60`).
   - D9b là ca duy nhất có phiên hộ 2, nhưng đi nhánh hết hàng, không tạo đơn.
   - Đây là chỗ cùng khuôn với lỗi 1 vòng 2, nhưng vòng sửa chỉ vá đúng `thanh-toan.js:48`. Đếm lại chỗ gắn hộ: `hoLuc` ở 4 chỗ đều có ca hộ 2 (D1/D4, D9b/E1, D7, D4). `hoCuaPhien` ở 3 chỗ: `thanh-toan.js:48` có D9b; `thanh-toan.js:231` tương đương ở 1a, đã khai Phát hiện; còn `giuCho.js:202` cùng `orders.js:1134` thì không có ca nào.
   - Luồng thật bị đe doạ nếu lùi: phiên tiền mặt / CK tay / trả đủ tài khoản / App trả bằng ví tạo trong khung hộ 2 sẽ thành đơn ghi hộ 1, im lặng.
   - Sửa: thêm ca phiên tiền mặt (và CK tay) tạo 18:55 (hộ 2), chốt lúc 19:00:01 (giờ đó là hộ mặc định 1) → đơn phải là hộ 2. Cùng một ca phân biệt được cả "luôn 1" lẫn "theo giờ chốt". Thêm 2 đột biến VS cho hai dòng trên.
   - SỬA MỨC so với bản nộp đầu: lỗi này NẶNG theo định nghĩa của luật, nên luật "vòng sửa 4" không áp dụng cho nó — theo LUAT §6.5, còn lỗi đụng tiền thì phải dừng, ghi `## Câu hỏi` cho chủ quán. Câu "vòng sửa 4 tự làm được" ở bản nộp trước của mình là sai; bỏ câu đó. Chỉ các lỗi NHẸ dưới đây mới gom được vào vòng sửa 4.

2. `cong_cu/thu_NHATKYCAIDAT1.js` T1o — K4/K6, NHẸ (nhật ký, không phải tiền).
   - Bài nhật ký Cài đặt có sẵn bị việc này làm đỏ thêm một ca: "mọi file cửa TỰ ghi pos_settings đều có trong bảng cửa — ho/duong.js".
   - Chạy trong kho thật: 81 đạt · 2 hỏng. Trên gốc e9d3878, T1o xanh.
   - Không ai thấy vì bài này không nằm trong `npm test` (`grep NHATKYCAIDAT1 kiem_tra_truoc_khi_giao.js` → 0 dòng).
   - Sửa: thêm `'ho/duong.js': { ghi: ['POST /', 'PUT /lich', 'PUT /:id', 'POST /doi-tay'] }` vào bảng `CUA` (`thu_NHATKYCAIDAT1.js:53`). Bài này thuộc Phạm vi `cong_cu/thu_*.js`. Thêm vào bảng thì T1a/T1j cũng kiểm được mỗi cửa gọi nhật ký đúng một lần.
   - Ca kia, T1j (`routes/backup.js POST /restore: 2`), đã đỏ sẵn trên gốc, không do việc này. Nên ghi Phát hiện.

3. `server/ho/duong.js:28` — K4/K1, NHẸ.
   - Vòng sửa 2 đổi `nkHo` sang `${duLieu.TRUONG_HO.join(', ')}`. Phép quét T15a bỏ qua `${…}` (`thu_NHATKYCAIDAT1.js:205`).
   - Vì vậy câu trong `trang_thai.md` "tên cột nhật ký `nhatKyCaiDat.js` (bài T15a sẵn có quét)" nay sai.
   - Đã đo: xoá 7 tên cột hộ khỏi `TEN_COT` (`nhatKyCaiDat.js:93-94`) thì T15a vẫn ✓.
   - Sửa: bỏ câu đó trong trang_thai, hoặc thêm một ca đọc tên cột hộ trong nhật ký.

4. `server/ho/duong.js:141` và `:113` — K3, NHẸ. Nhật ký sửa / tắt hộ và nhật ký hộ mặc định không có ca nào khoá.
   - X-NK-SUA-HO (PUT `/:id` chụp rỗng) SỐNG. X-NK-MAC-DINH (`nkKhoa([KHOA_LICH])`) SỐNG.
   - Chú thích `duong.js:9` hứa "Mọi lần ghi qua nhật ký Cài đặt".
   - Thêm hai ca: A5c đếm dòng nhật ký `doi_tuong = 'ho:2'`; G8 đếm dòng `ho_mac_dinh`.

5. `server/ho/duong.js:137` (bật lại hộ đang tắt) — K5, NHẸ.
   - X-BAT-LAI-HO (`const bat = false`) SỐNG. Luồng hợp lệ "Bật" (nút ở `HoKinhDoanh.jsx:87`) không có ca "phải KHÔNG bị chặn".
   - Sửa: sau G5, bật lại hộ 3 → 200 và đọc lại thấy đang dùng.

6. `server/ho/duong.js:78` (GET `/` cần quyền `manage_settings`) — K3, NHẸ.
   - X-GET-BO-QUYEN SỐNG: không ca nào gọi GET bằng nhân viên thiếu quyền.
   - Thêm một vế vào C0 hoặc A2a.

7. `server/utils/giuCho.js:105` (`ho !== 1`) — K3, NHẸ.
   - X-QR-CHI-HO-2 (`ho === 2`) SỐNG: mọi ca chỉ dùng hộ 2.
   - Code đúng. Ca E1 nên thêm hộ 3 (đã có ở mục G) để khoá chữ "mọi hộ ≠ 1".

8. `viec/DONVI-1/trang_thai.md` — LUAT §6.4, NHẸ.
   - Chưa có 1–3 thao tác để chủ quán thử tay trên điện thoại (hộp Hộ kinh doanh, ẩn / hiện khung giờ, 503 ở màn Bán hàng). `grep "thử tay\|thao tác"` → 0 dòng.

NGHI NGỜ:
- `HoKinhDoanh.jsx:19,68`: quán một hộ, không có lịch, luôn hiện "Đang bán: Hộ 1 · … (ngoài khung giờ — hộ mặc định)". Câu "ngoài khung giờ" dễ làm chủ quán hiểu nhầm khi chưa có khung nào. Đây là chữ trên màn, không sai logic.
- `duong.js:37` (`CAN_PIN_CHU_QUAN` 403) khác mọi cửa PIN khác. Mười mấy chỗ gọi `kiemPinChuQuan` thiếu PIN → 400 `PIN_CHU_QUAN_SAI`. Lệch luật "cùng tình huống → cùng code" (LUAT §2), nhưng kế hoạch 3.3 đã nêu rõ và chủ quán đã duyệt — nên không xếp là lỗi.
- X-PIN-DAU-CACH (bỏ vế `trim()`) SỐNG. PIN toàn dấu cách sẽ ăn một lượt thử. Rất nhẹ.
- `tinh.js:55` sắp xếp lại lịch dù lịch đã được xếp lúc lưu (`kiemLich:27`). Thừa nhưng vô hại.

K1: số liệu trong trang_thai / bang_chung_do khớp lượt chạy thật của mình — 60/0, gốc 2·58, 57/57 BẮT, `--day-du` 244/0/2. Câu sai duy nhất là lỗi 3 ở trên.

K5 — liệt kê luồng hợp lệ, không thấy luồng nào bị chặn oan:
- Khoá QR (`giuCho.js:105`): chỉ áp với `cach === 'payos'` và hộ ≠ 1. Quán một hộ luôn có `hoLuc` = 1, vì không có khoá `ho_mac_dinh` thì mặc định 1 (`duLieu.js:84`). Tiền mặt / CK tay / tài khoản ở hộ 2 vẫn tạo phiên được (E1b).
- KHOA_RIENG: mọi chỗ client gọi PUT `/settings` đều gửi khoá cụ thể, không ai gửi `ho_*`. Các cửa khác ghi `pos_settings` đều dùng khoá cố định. Nhật ký cửa `ho_kd` không khôi phục được (`KHOI_PHUC_DUOC`, `nhatKyCaiDat.js:24`).
- Khôi phục máy đang bán: không có khoá hộ thì `dongGiu` chỉ còn khoá sao lưu, y như cũ. Tệp cũ không có khoá hộ: giữ của máy. Có trang "Hộ kinh doanh" có dòng thì chặn như trang PIN chủ quán (tiền lệ). Máy trống: theo tệp (G10).
- PIN / hộ đang dùng: hộ 1 luôn dùng được; lịch rỗng ở quán một hộ lưu được (B9).

Đường tiền:
- `ho_id` chỉ do máy chủ tính: `orders.js:1134`, `giuCho.js:103`, `kenh/duLieu.js:94`, `wallets.js:218-219`, `thanh-toan.js:48,231`. Không đọc từ thân yêu cầu.
- Diff `orders.js` chỉ thêm cột và một biến — không đổi số tiền hay cách tính.
- Không có cột bí mật (`099_ho_kinh_doanh.js`, A3).

K4 — đếm từng khuôn:
- `INSERT INTO pos_orders`: 2 chỗ, cả hai gắn hộ.
- `INSERT INTO pos_phien_thanh_toan`: 1 chỗ.
- `ghiVi` loại topup không gắn đơn: 3 chỗ, cả ba gắn hộ.
- `chotPhien(`: 4 chỗ gọi. Cả 4 đọc phiên bằng `SELECT *` nên có `ho_id`.
- Các khoản vào ví khác (`tien_thua`, `tien_le`, `compensation`, `gift_card`) đều gắn đơn hoặc không phải tiền thật.

P1: dist khớp src. Commit src cuối `fd863241` chỉ dời chú thích; `--day-du` mục D xanh.

NGHIỆM THU: 16/17 mục thuộc 1a có bằng chứng · mục thiếu: NT3 vế "đơn chốt từ phiên đi theo hộ của phiên" — chỉ chứng được với hộ 1, trùng giá trị dự phòng (lỗi 1).
- NT1 danh sách hộ / hộ 1 = dữ liệu cũ: A1, A1b, A2, A2a–f, A5b, A5c ✓. Tài khoản nhận / cổng → 1c; 1a chỉ khoá: A3, E1, E3 ✓.
- NT2 lịch: B1–B12 ✓. "Chỉ hiện khi ≥ 2 hộ" (`HoKinhDoanh.jsx:102`) — CHƯA KIỂM tay.
- NT2 đổi tay: C0–C5, G6, G6b ✓.
- Q5 thêm / sửa / tắt / lịch / mặc định: A2a, A2b, G1, G3–G5, B11, A4, A4c ✓.
- NT3 quầy D1, gói nạp + nạp tay D4, App D3, sàn D7, tiền về muộn vào ví D4b, hoàn hết hàng D9 / D9b, phiên ghi hộ lúc tạo D2 ✓. Gift card: không có ca riêng, đi cùng câu INSERT của đơn — chấp nhận.
- NT3 đơn chốt từ phiên: ✗ một nửa (lỗi 1).
- NT3 đơn / phiên cũ = hộ 1: D5 ✓.
- NT4 khoá QR: E1, E1b, E2, E3 ✓.
- Ca 11:59:59 / 12:00:00: B1, B2, D1 ✓. Phiên tạo 11:59:59 thu 12:00:01: D2b, D3 ✓. 19:00:01: B3 ✓. Hở / chồng / qua đêm: B5–B7 ✓. Đổi tay không PIN: C1 ✓. Đổi tay đúng PIN: C3, C3b, C4 ✓.
- Dữ liệu cũ một hộ chạy như cũ: `--day-du` 244/0 ✓.
- Đột biến các vế của 1a: 57/57 BẮT ✓.
- Sao lưu: F1, F2, G10 ✓.
- Thuộc 1b, không tính cho 1a: hoá đơn theo hộ, NT5, NT6, in lại đơn cũ, tổng theo hộ.

Đơn giản:
- `tinh.js:55`: bỏ `.sort` — lịch đã xếp lúc lưu.
- `duong.js:35-45` `quaPin` và `backup.js:483` `quaPin` là hai bản gần giống nhau. Có thể gom một hàm vào `pinChuQuan.js` — không bắt buộc ở 1a.
- Phần còn lại gọn rồi.

CHƯA SOÁT ĐƯỢC:
- Thử tay trên điện thoại (hộp Hộ kinh doanh, ẩn / hiện khung giờ, thông báo 503 ở màn Bán hàng / App).
- Bước 099 trên Turso thật (bảng lớn).
- Đua ghi trên Turso cho các phép kiểm lại trong giao dịch.
- Webhook Tingee thật (bài dùng SePay giả).
- App KH xử lý 503 thế nào.
- `node tu_chay/cong.js chay` (sẽ `npm ci` vào kho nên không chạy).
- Soát bảo mật (phiếu ghi "có").

BÀI HỌC:
- KHOÁ (K3/K4): đếm MỌI chỗ gọi hàm gắn hộ (`hoLuc(`, `hoCuaPhien(`, `.hoId`), mỗi chỗ một ca có hộ ≠ giá trị dự phòng và một đột biến "hằng = dự phòng". Vòng 2 đề xuất phép đếm này nhưng chỉ vá đúng chỗ được nêu; chỗ cùng khuôn ở `giuCho.js:202` sót lại.
- NGUYÊN TẮC (K6): thêm cửa ghi Cài đặt mới thì chạy cả bài nhật ký `thu_NHATKYCAIDAT1.js`. Bài này không nằm trong `npm test`, nên `--day-du` xanh không chứng minh nó xanh. Nên đưa bài vào bộ kiểm — đó là thêm phép kiểm (được phép), nhưng T1j đang đỏ sẵn trên main, cần một việc riêng.
- NGUYÊN TẮC (K4): đổi câu SQL sang `${…}` thì kiểm lại các phép quét nguồn (T15a bỏ qua `${…}`) và mọi câu hồ sơ nói "phép X canh chỗ này".

Nguồn: mọi số liệu trên lấy từ code đã đọc và lệnh đã chạy trong lượt này. Bộ nhớ trống, không dùng gì từ bộ nhớ.
```

### Vòng sửa 3 — đã làm (vòng sửa thứ 3 / tối đa 3; code chạy thật KHÔNG đổi — chỉ ca thử, bài nhật ký, đột biến, hồ sơ)
Lỗi 1 người soát xếp NẶNG theo định nghĩa (gắn hộ cho tiền) nhưng code ĐÚNG, chỉ thiếu khoá; đây là vòng sửa 3 (LUAT §6.5 cho tối đa 3 vòng sửa —
chưa tới "hết 3 vòng"), nên sửa luôn trong vòng này, không dừng hỏi.
1. Lỗi 1 → ca D10: phiên tiền mặt + CK tay tạo 18:55 (hộ 2), chốt 19:00:01 (giờ hộ mặc định 1) → phiên hộ 2, hai đơn hộ 2. Đột biến
   VS-CHOT-HO-1 (`hoId: 1`) và VS-DON-PHIEN-1 (`phien?.id ? 1 :`) đều BẮT ở D10. Đếm lại MỌI chỗ gắn hộ (K4): `hoLuc(` ở orders / giuCho /
   kenh / wallets — có ca hộ 2 (D1, E1/D9b, D7, D4); `hoCuaPhien(` ở giuCho chốt (D10), thanh-toan hoàn tay (D9b), thanh-toan vaoVi (tương
   đương ở 1a — Phát hiện cho 1c); `.hoId` ở orders (D10).
2. Lỗi 2 → `thu_NHATKYCAIDAT1.js`: bảng `CUA` thêm `ho/duong.js` (4 cửa ghi) → T1o xanh, T1a/T1b/T1j nay canh cửa hộ (BV-NK-DOI-TAY-DAU → ✗ T1b).
   T1j đỏ sẵn trên gốc (`routes/backup.js POST /restore: 2`): hai lời gọi nhật ký ở hai nhánh loại trừ nhau (sổ tiền `return` / danh mục) →
   `SO_DAU` ghi 2 như `packages DELETE /:id`. Bài 83/83; gốc 81 · 2 (`bang_chung_do.txt`, `SỐ CA thu_NHATKYCAIDAT1.js: 83`).
3. Lỗi 3 → T15a đọc thêm hằng `TRUONG_HO` (`ho/duLieu.js`) — cùng cách các hằng cột khác; BV-NK-TEN-COT-HO (bỏ tên `ten_ho_kd`) → ✗ T15a.
   Câu ở bảng đột biến sửa theo.
4. Lỗi 4 → A5c đếm đúng một dòng nhật ký `ho:2 · dia_chi`; ca G8a đổi hộ mặc định 1 → 2 đếm đúng một dòng `ho_mac_dinh` + BV-NK-SUA-HO, BV-NK-MAC-DINH.
5. Lỗi 5 → ca G7b bật lại hộ 3 → 200, đang dùng + VS-BAT-LAI-HO.
6. Lỗi 6 → ca G0 nhân viên không quyền Cài đặt GET `/pos/ho` → 403 + BV-GET-QUYEN.
7. Lỗi 7 → ca G7c đổi tay sang hộ 3 rồi tạo phiên QR → 503 `PAYOS_CHUA_CAU_HINH`, không ghi phiên + VS-QR-CHI-HO-2 (`ho === 2`).
8. Lỗi 8 → mục `## Thử tay trên điện thoại` dưới đây.
- `dot_bien.py`: bản sao chép thêm `client/src` (bài nhật ký đọc màn Nhật ký) — đối chứng hai bài xanh 65/65, 83/83.
- Nghi ngờ 1–4, Đơn giản 1–2 → Phát hiện (chữ màn, mã PIN thiếu đã được duyệt ở kế hoạch, `trim` PIN, sort thừa, gom `quaPin`).

## Soát độc lập `/ra-soat` — lần soát cuối (sau vòng sửa 3; 18.12.2026, agent general-purpose, báo cáo chép nguyên văn)

```
KHÔNG ĐẠT — nhưng chỉ còn lỗi NHẸ, không có lỗi NẶNG. Theo LUAT §6.5, lỗi loại này được sửa luôn bằng "vòng sửa 4" ngay trong phiếu, không cần dừng hỏi chủ quán.

Nói gọn: cả 8 lỗi vòng 3 đã được sửa đúng. Mình đọc lại code, chạy lại bài thử, đột biến và bộ kiểm, không dựa vào lời ghi. Quán một hộ (production hôm nay) vẫn chạy y như cũ. Không có đường tiền nào sai. Mình tự dựng thêm 14 đột biến: 7 bị bắt, 7 SỐNG. Cả 7 cái SỐNG đều là chỗ code ĐÚNG nhưng chưa có ca khoá. Kèm vài câu hồ sơ / chú thích chưa chính xác.

Đã chạy trong lượt này (không sửa / commit / push gì trong kho; `git status` sạch):
- `node cong_cu/thu_DONVI1a.js` → 65 đạt · 0 hỏng. `node cong_cu/thu_NHATKYCAIDAT1.js` → 83 · 0.
- Bài mới chạy trên code gốc. Cây gốc lấy bằng `git archive 4a3da5f` vào /tmp/claude-0/s/655750818528/scratchpad/r4/goc.
  - DONVI1a → 2 · 63. Hai ca xanh trên gốc là E1b, E2 (hai ca "phải không bị chặn" — K5).
  - NHATKYCAIDAT1 mới → 81 · 2 (✗ T1c, T15a).
  - Bản CŨ của NHATKYCAIDAT1 trên gốc → 82 · 1 (✗ T1j `routes/backup.js POST /restore: 2`). Vậy T1j đúng là đã đỏ sẵn trên main.
  - Khớp `bang_chung_do.txt`.
- `python3 viec/DONVI-1/dot_bien.py` → đối chứng xanh 65/65 và 83/83; 66 đột biến · BẮT 66 · SỐNG 0 · HỎNG 0 · LẠC 0.
- `npm test` → PASS 240 · FAIL 0 · CẢNH BÁO 2. Có dòng "bài chạy thật cong_cu/thu_NHATKYCAIDAT1.js xanh". 240 = 239 của vòng 2 + 1 phép mới, khớp với 245 `--day-du` đã ghi.
- Build client ra thư mục nháp /tmp/claude-0/s/655750818528/scratchpad/r4/dist → `index-Dc0W_LmY.js`, `index-BiKnV3fR.css`, trùng tên băm với `client/dist/assets`.
- `node tu_chay/cong.js tinh . 4a3da5f^ HEAD viec/DONVI-1` → chỉ đỏ A19 và A20, đều là bước sau.
- 14 đột biến tự dựng: /tmp/claude-0/s/655750818528/scratchpad/r4/them_v4.py (dùng lại `chay` của dot_bien.py, chép ra thư mục tạm).

(a) KIỂM TỪNG LỖI VÒNG 3 — cả 8 đã sửa đúng
1. Ca D10 (`thu_DONVI1a.js:322-332`): phiên tạo 18:55 (hộ 2), chốt 19:00:01, ra đơn hộ 2. VS-CHOT-HO-1 và VS-DON-PHIEN-1 đều BẮT ở D10.
2. Bảng `CUA` thêm `ho/duong.js` 4 cửa ghi (`thu_NHATKYCAIDAT1.js:76`) — đúng sự thật code, `ho/duong.js` có đúng 4 `router.post/put`. BV-NK-DOI-TAY-DAU → ✗ T1b.
3. T15 đọc hằng `TRUONG_HO` (`thu_NHATKYCAIDAT1.js:724`). BV-NK-TEN-COT-HO → ✗ T15a.
4. A5c đếm dòng nhật ký `ho:2 · dia_chi` (`:278-282`); G8a đếm `ho_mac_dinh` (`:556-559`). BV-NK-SUA-HO, BV-NK-MAC-DINH đều BẮT.
5. G7b bật lại hộ 3 (`:545-546`). VS-BAT-LAI-HO BẮT.
6. G0 (`:504-505`). BV-GET-QUYEN BẮT.
7. G7c hộ 3 (`:547-554`). VS-QR-CHI-HO-2 BẮT.
8. Mục "Thử tay trên điện thoại" có ở `trang_thai.md:553-558`.

K8 — hai thay đổi ngoài bài DONVI1a: KHÔNG nới phép kiểm.
- `SO_DAU` thêm `'routes/backup.js POST /restore': 2` (`thu_NHATKYCAIDAT1.js:195`) đúng sự thật code. Mình đọc `backup.js:637-643`: nhánh sổ tiền gọi `nk.boc(... NK_KHOI_PHUC_SO ...)` rồi `return`; nhánh danh mục gọi `nk.boc(... NK_KHOI_PHUC ...)`. Hai nhánh loại trừ nhau, không có lỗ ghi đôi. Phép vẫn so BẰNG, gỡ một nhánh thì đỏ.
- Bảng `CUA` và T15 chỉ thêm phép.
- `kiem_tra_truoc_khi_giao.js` đúng 1 dòng thêm (`:1140`, `chayBaiThat(... thu_NHATKYCAIDAT1.js ...)`), không đổi dòng nào khác (`git diff ae377811 HEAD`).

LỖI TÌM ĐƯỢC (tất cả NHẸ):

1. `server/ho/duong.js:158` (`POST /doi-tay` dùng `checkPermission('manage_settings')`) và `:78` (`GET /`) — K5 · NHẸ · code đúng, chỉ thiếu khoá.
   - Đường hợp lệ "quản lý có quyền Cài đặt (không phải chủ quán) + PIN chủ quán → Đổi hộ ngay / xem hộp Hộ kinh doanh" (kế hoạch 3.3, Q4) không có ca "phải KHÔNG bị chặn".
   - Màn `HoKinhDoanh.jsx:69-77` hiện nút "Đổi hộ ngay" cho người không phải chủ quán.
   - Đột biến Y-DOI-TAY-CHI-CHU (`checkPermission` → `chiChuQuan`) SỐNG; Y-GET-CHI-CHU SỐNG. Mọi ca hiện có chỉ dùng chủ quán hoặc nhân viên không quyền (C0, G0).
   - Sửa: thêm một người dùng `manager` có quyền `manage_settings`: GET → 200, đổi tay + PIN chủ quán → 200.

2. `server/ho/tinh.js:19` (kiểm dạng giờ "Đến"), `:10` (`MAU_GIO` 00–23), `:16` (`KHUNG_TOI_DA`) — K3 · NHẸ · code đúng, thiếu ca.
   - Y-DEN-DANG (bỏ kiểm `MAU_GIO` của `den`), Y-MAU-GIO-24 (nhận 24:00–29:59), Y-KHUNG-TOI-DA (bỏ trần 24 khung) đều SỐNG.
   - B7d chỉ thử "Từ" sai dạng (`6:00`). Bỏ kiểm "Đến" thì `den: 'zz'` lọt; khi đó `hanDoiTay` ghi `het_luc` = `…Tzz:00`.
   - Chỉ chủ quán + PIN gửi được. Sửa: thêm ca "Đến" sai dạng, `24:00`, 25 khung → 400.

3. `server/ho/duong.js:134` (`kiemO(b, b.ten_ho_kd !== undefined)` — sửa hộ với tên trống) — K3 · NHẸ · code đúng, thiếu ca.
   - Y-SUA-TEN-RONG SỐNG: hộ 2 có thể bị đổi tên thành chuỗi rỗng. Ca A2d chỉ thử ở `POST`.
   - Sửa: `PUT /ho/2 { ten_ho_kd: '  ', pin }` → 400 `TEN_HO_TRONG`.

4. `cong_cu/thu_NHATKYCAIDAT1.js:258` — K4 · NHẸ (tài liệu).
   - Tên ca T1j vẫn ghi "packages DELETE /:id = 2 nhánh …; cửa khác đúng 1", trong khi `SO_DAU` nay có thêm `backup.js POST /restore: 2`.
   - Câu sai sự thật; sửa câu cùng dòng vá.

5. `viec/DONVI-1/trang_thai.md:599` — K1 · NHẸ.
   - Câu ghi "`tinh.js` `hoTheoGio` xếp lại lịch". Thật ra `hoTheoGio` (`tinh.js:43-48`) không sắp xếp; chỗ sắp xếp là `hanDoiTay` (`tinh.js:55`).
   - Lý do "phòng lịch khôi phục từ tệp chưa qua kiemLich" chỉ đúng cho `hanDoiTay` (tìm khung kế tiếp).

6. `server/ho/tinh.js:46` và `:53` — Đơn giản / K4 ("MỘT vị từ", BAN-HANG-1) · NHẸ.
   - Câu "giờ thuộc khung" `lich.find((x) => x.tu <= gio && gio < x.den)` viết hai lần: chọn hộ và tính hạn đổi tay.
   - Sửa một chỗ mà quên chỗ kia thì hộ đang bán và hạn đổi tay lệch nhau.
   - Gọn hơn: `const khungLuc = (lich, gio) => lich.find(...)` dùng cho cả hai.

7. `server/utils/danhSachQuyen.js:45` — K4 · NHẸ (tài liệu).
   - Mô tả quyền "Cài đặt quán" (`manage_settings`) không nói quyền này nay cho xem Hộ kinh doanh và bấm "Đổi hộ ngay" (cần PIN chủ quán).
   - Màn "Ai được làm gì" không báo cho chủ quán biết.

NGHI NGỜ:
- `server/ho/duLieu.js:78-84` + `tinh.js:46`: chú thích hứa "Khoá vắng / hỏng → quán một hộ", nhưng chỉ đúng khi JSON hỏng.
  - Mình chạy thử: `hoTheoGio({ lich: [null] }, …)` ném "Cannot read properties of null". Khi đó mọi đơn, phiên, đơn sàn, nạp tay đều lỗi 500.
  - Lối duy nhất đưa dữ liệu như vậy vào: khôi phục sổ tiền lên máy trống từ tệp sửa tay (cần tệp toàn bộ + PIN chủ quán). Vì vậy rất khó xảy ra.
  - Đề xuất lọc phần tử hỏng ở `docCauHinh`, hoặc sửa chú thích.
- Mỗi đơn quầy / phiên thêm 1 lượt đọc Turso ngoài giao dịch (`orders.js:1134`, `giuCho.js:103`). Có thể gộp với lượt đọc cấu hình sẵn có. Chưa đo nên không xếp lỗi.
- X-PIN-DAU-CACH (Y-PIN-TRIM trong bộ của mình) vẫn SỐNG — đã ghi Phát hiện.

K4 — đã rà:
- `INSERT INTO pos_orders`: 2 chỗ (`orders.js:1211`, `kenh/duLieu.js:95`), cả hai gắn hộ.
- `INSERT INTO pos_phien_thanh_toan`: 1 chỗ (`giuCho.js:134`).
- `hoLuc(`: 4 chỗ; `hoCuaPhien(`: 3 chỗ; `.hoId`: 1 chỗ — mỗi chỗ có ca hộ ≠ 1, trừ `thanh-toan.js:231` (tương đương ở 1a, đã ghi Phát hiện cho 1c).
- `ghiVi` loại `topup` không gắn đơn: 3 chỗ, đều gắn hộ. Các loại khác (`tien_le`, `tien_thua`, `gift_card`, `adjust`, `refund`, `debt_payment` `orders.js:1794`) gắn đơn hoặc không phải tiền thật vào.
- `INSERT pos_membership_purchases` ở `membership.js:81` là cấp / thu hồi giá 0, không phải tiền vào.
- Mọi lời gọi `chotPhien` đọc phiên bằng `SELECT *` (`thanh-toan.js:65,199-200`, `donApp.js:338`).
- Đột biến Y-DON-THANG-1, Y-DOC-DOI-TAY, Y-DOC-MAC-DINH, Y-THEM-HO-ID, Y-HO1-LUON-DUNG, Y-LOC-BO-DOI-TAY, Y-KHUNG-KE-LOC đều BẮT.

K5 — quán một hộ:
- Không có khoá `ho_*` thì `docCauHinh` cho lịch rỗng, mặc định 1, nên `hoLuc` = 1 (`duLieu.js:79-88`). Khoá QR `cach === 'payos' && ho !== 1` không kích hoạt.
- `KHOA_RIENG` chỉ chặn khoá `ho_*`. Mọi chỗ client gọi `PUT /settings` mình đã grep: đều gửi khoá cụ thể, không ai gửi `ho_*`.
- Khôi phục máy đang bán, khi chưa có khoá hộ: `dongGiu` chỉ còn khoá sao lưu, y như cũ.
- `npm test` 240/0 xanh.

Đường tiền:
- `ho_id` chỉ do máy chủ tính, không đọc từ thân yêu cầu.
- Diff `orders.js` chỉ thêm 1 cột + 1 biến; không đổi số tiền hay cách tính.
- `pos_ho_kd` không có cột bí mật (`099_ho_kinh_doanh.js:9-21`, ca A3). Không ghi khoá vào log.

P1: `client/dist` khớp `client/src` (build lại ra cùng tên băm).

NGHIỆM THU: 17/17 mục thuộc 1a có bằng chứng · mục thiếu: không có.
- NT1 danh sách hộ, hộ 1 = dữ liệu cũ: A1, A1b, A2, A2a–f, A5b, A5c.
- NT1 tài khoản nhận / cổng: thuộc 1c. Phần 1a chỉ khoá: A3.
- NT2 kiểm liền / hở / chồng / ngoài khung → mặc định: B1–B12.
- NT2 "khung giờ chỉ hiện khi ≥ 2 hộ": code `HoKinhDoanh.jsx:102` (chỉ đọc code, chưa thử tay).
- NT2 đổi tay: PIN / hạn / nhật ký: C0–C5, G6, G6b.
- Q5: A2a/b, B11, G1, G3–G5, G7, G7b, A4, A4c.
- NT3 mọi đơn gắn hộ: D1, D4, D7, D9, D9b.
- NT3 phiên mang hộ lúc tạo: D2, D2b, D3, D6, D10.
- NT3 đơn / phiên cũ = hộ 1: D5.
- NT4 khoá QR: E1, E1b, E2, E3, G7c.
- Ca bắt buộc 11:59:59 / 12:00:00 / phiên 11:59:59 thu 12:00:01: B1, B2, D1, D2b, D3.
- 19:00:01 → mặc định: B3.
- Hở / chồng / qua đêm: B5–B7, B10.
- Đổi tay không PIN → 403: C1. Đổi tay đúng PIN: C3, C3b, C4.
- Dữ liệu cũ một hộ chạy như cũ: `npm test` 240/0.
- Đột biến mỗi vế: 66/66.
- Sao lưu: F1, F2, G10.
- Q1 câu "12:00 đúng là hộ của khung sau" trên màn: `HoKinhDoanh.jsx:106` (chỉ đọc code).
- Thuộc 1b, không tính cho 1a: hoá đơn theo hộ, in lại đơn cũ, NT5 đối soát / tổng theo hộ, NT6 App KH.

CHƯA SOÁT ĐƯỢC:
- Thử tay trên điện thoại: hộp Hộ kinh doanh, ẩn / hiện khung giờ, lời báo 503 ở màn Bán hàng và App.
- Bước 099 trên Turso thật. Bước này chép `pos_orders`, `pos_phien_thanh_toan`, `pos_balance_transactions` sang `_sao_luu_099_*` (`nang_cap/chay.js:29`) — có tiền lệ ở bước 061, 093.
- Đua ghi trên Turso cho các phép kiểm lại trong giao dịch (đã khai CHƯA KIỂM).
- Webhook Tingee thật (bài dùng SePay giả).
- App KH xử lý 503 ra sao.
- Lượt mới của `npm test -- --day-du`: không chạy lại — `npm test` 240/0 cùng bước build dist so tay thay cho phép kiểm dist; phần giả lập quầy chỉ có số 245 đã ghi.
- `node tu_chay/cong.js chay` (sẽ `npm ci` vào kho).
- Soát bảo mật (phiếu ghi "có"): A20 vẫn đỏ, cần chạy ở bước sau.

BÀI HỌC:
- KHOÁ (K5): mỗi cổng quyền có hơn một vai trò hợp lệ (ở đây: quản lý có quyền Cài đặt + PIN chủ quán) thì cần một ca "vai trò hẹp nhất được phép → 200", kèm đột biến "siết quyền thành chỉ chủ quán". Mọi vòng soát trước chỉ thử chủ quán và nhân viên không quyền.
- KHOÁ (K3): phép kiểm dạng cho cặp trường (Từ / Đến) thì mỗi trường một ca sai dạng; trần có tên (`KHUNG_TOI_DA`, `MAU_GIO` giờ 23) thì có ca ngay trên trần.
- NGUYÊN TẮC (K4): đổi bảng ngoại lệ của một phép kiểm (`SO_DAU`) thì sửa luôn tên ca đang kể ngoại lệ (T1j). Ghi Phát hiện về một hàm thì trích đúng hàm + dòng (hoTheoGio ≠ hanDoiTay).

Nguồn: mọi số liệu lấy từ code đã đọc và lệnh đã chạy trong lượt này. Bộ nhớ của kho trống, không dùng gì từ bộ nhớ; không có gì mới cần lưu vào bộ nhớ.
```

### Vòng sửa 4 — đã làm (LUAT §6.5: hết 3 vòng, lần soát cuối chỉ còn lỗi NHẸ → sửa đúng các lỗi đó trong phiếu, không gọi agent soát nữa)
1. Lỗi 1 → ca G0b (`thu_DONVI1a.js`): tạo người dùng `ql_dv1a` vai trò manager, cấp `manage_settings` trong `pos_permissions`; GET `/pos/ho` → 200,
   Đổi hộ ngay + PIN chủ quán → 200 (`doi_tay.ho = 2`), dọn khoá `ho_doi_tay`. Đột biến VS-DOI-TAY-CHI-CHU, VS-GET-CHI-CHU (hai đột biến
   người soát báo SỐNG) → BẮT ở G0b.
2. Lỗi 2 → ca B13: "Đến" `12:0` → 400 `LICH_HO_SAI`; "Đến" `24:00` → 400; 25 khung một phút → 400; 24 khung liền nhau → 200 (ngay dưới trần).
   Đột biến BV-DEN-DANG, VS-MAU-GIO-24, BV-KHUNG-TOI-DA, VS-KHUNG-TOI-DA-BANG (`>` → `>=`, ca ngay dưới trần) → BẮT ở B13.
3. Lỗi 3 → ca A5d: `PUT /pos/ho/2 { ten_ho_kd: '   ' }` → 400 `TEN_HO_TRONG`, tên giữ nguyên. VS-SUA-TEN-RONG → BẮT ở A5d.
4. Lỗi 4 → tên ca T1j (`thu_NHATKYCAIDAT1.js`) nêu cả `backup POST /restore = 2 nhánh sổ tiền / danh mục`. Chạy lại: gốc 81 · 2 (T1c, T15a),
   code đã vá 83 · 0 — `bang_chung_do.txt`.
5. Lỗi 5 → câu Phát hiện sửa: chỗ xếp lịch là `hanDoiTay` (tìm khung kế), không phải `hoTheoGio`.
6. Lỗi 6 → `server/ho/tinh.js`: hàm `khungLuc` là MỘT vị từ "giờ thuộc khung", `hoTheoGio` và `hanDoiTay` cùng gọi. Đột biến VS-KHUNG-BIEN,
   VS-KHUNG-TU neo lại vào dòng `khungLuc` (sửa một chỗ đổi cả hai đường) → BẮT ở B2.
7. Lỗi 7 → `server/utils/danhSachQuyen.js`: mô tả `manage_settings` mở đầu "Giờ mở cửa, xem hộp Hộ kinh doanh + nút Đổi hộ ngay (cần PIN chủ quán), …".
   Ba bài đọc danh sách quyền chạy lại xanh: `thu_QUYENRA1` 77/0, `thu_CHUKHACH1` 42/0, `thu_THONGBAOKM1` 176/0.
- Nghi ngờ 1–3 → Phát hiện (`lich: [null]`, thêm một lượt đọc Turso, `trim` PIN).
- Bài `thu_DONVI1a.js` 68 · 0; gốc e9d3878 2 · 66 (ba dòng đỏ mới B13, A5d, G0b) — `SỐ CA thu_DONVI1a.js: 68`.
- `python3 viec/DONVI-1/dot_bien.py` → đối chứng 68/68, 83/83; **73 đột biến · BẮT 73 · SỐNG 0 · HỎNG 0 · LẠC 0**.

SOÁT LẦN CUỐI: chat soát thay

## Thử tay trên điện thoại (chủ quán — LUAT §6.4)
1. Cài đặt › Thông tin quán: kéo xuống hộp **Hộ kinh doanh** — thấy "Hộ 1" đúng tên / MST quán, KHÔNG thấy ô khung giờ (quán mới một hộ).
2. Bấm **Thêm hộ**, điền tên hộ 2, gõ PIN chủ quán → hộ 2 hiện ra và ô **Khung giờ** xuất hiện; đặt 06:00–12:00 hộ 1, 12:00–19:00 hộ 2,
   lưu (PIN) — dòng "Đang bán" đổi đúng theo giờ hiện tại. (Thử xong mà chưa làm 1c thì xoá lịch / tắt hộ 2, đừng để chạy thật.)
3. Lúc hộ 2 đang bán, ở màn Bán hàng chọn trả **QR** → thấy báo "Hộ kinh doanh đang bán chưa cài tài khoản nhận chuyển khoản…", không ra mã QR;
   trả tiền mặt vẫn bình thường.

## Câu hỏi
- (đã trả lời) Q1–Q9: chat duyệt ở cuối phiếu (e9d3878). Q10–Q12 (1c) còn chờ chủ quán — phiếu này không làm 1c.

## Phát hiện
- Hai chỗ đọc `store_name` NGOÀI đường hoá đơn đơn hàng: `server/utils/hangDoiIn.js` hàm `duLieuGift` (tên quán trên tờ in gift card) và
  `server/utils/giaoHang.js:645` (tên điểm lấy hàng gửi Ahamove). Kế hoạch giữ tên thương hiệu chung ở hai chỗ này (không theo hộ) — ghi để
  người soát khỏi tưởng sót (K4).
- (1a) **Neo đột biến của việc cũ bị lệch** do bản vá 1a (file `viec/<việc khác>/` ngoài Phạm vi — không sửa; chạy
  `python3 /tmp/…/neo_rong.py`, so chuỗi của mọi `viec/*/dot_bien.py` trên file đổi giữa e9d3878 và HEAD):
  KENH-1 `VS-SAN-TRA-0` (mảng INSERT đơn sàn có thêm `ho`) · QUAN-TT-1 `BV-QUANTT1-HOP-O-WEB-CAI-DAT` (Settings.jsx có thêm `<HoKinhDoanh />`) ·
  SAOLUU-DEM-1 ba neo ở khôi phục `backup.js` (`dongKhoa` → `dongGiu`, lọc khoá thêm `KHOA_HO`). Bài thử của ba việc vẫn xanh
  (`--day-du` 244/0) — chỉ bộ đột biến cũ chạy lại sẽ HỎNG neo. `kiem_neo.py` (HOC-2b) báo 49 neo hỏng ở 5 bộ (AUDIT-1 11, P26b 32,
  HOC-2 1, TU-CHAY-4 2, HOC-2b 3) — chạy trên cây gốc e9d3878 (git archive) ra Y HỆT các số đó → có sẵn, không do việc này.
- (1a) QR lúc hộ 2 đang bán: `taoPhien` trả 503 `PAYOS_CHUA_CAU_HINH` (mã đã có — "cổng QR chưa cài", lời nêu hộ) cho cả quầy lẫn App (App
  nhận nguyên mã nhờ `GIU_MA`, không thành 500 `LOI_MAY_CHU`). Không mã mới ở `/api/kh` → không đổi `HOP_DONG_API_KH.md` / `PHIEN_BAN`.
  Kế hoạch 3.6 ghi mã riêng `HO_CHUA_CAI_QR` — vòng sửa 1 gộp theo LUAT §2 "cùng tình huống → cùng code" (người soát đề xuất).
- (1a) Kế hoạch 3.1 liệt kê `chu_bill_ten`, `chu_bill_dia_chi` cho bảng hộ — để sang 1b (đầu bill) cho đúng phần dùng; bảng 1a chỉ 7 ô pháp lý.
- (1a) Kế hoạch 3.3 ghi "hết ngày = 23:59:59"; code dùng `00:00:00 ngày mai` (so `now < het_luc`) để giây cuối ngày vẫn trong hạn — cùng ý.
- (1a) Thứ tự hộp ở thẻ Thông tin quán: Thông tin quán · Giờ mở cửa · Hộ kinh doanh (bài `thu_QUANTT1` G5 khoá hai hộp đầu liền nhau).
- (1a, người soát vòng 1 — CHỦ QUÁN XÁC NHẬN ở 1c) Lúc hộ 2 đang bán, nạp tay chuyển khoản (`wallets.js` `/topup`, `payment_method` transfer) và phiên
  `ck_tay` (QR tĩnh, xác nhận tay) đều ghi hộ 2 — khoá QR chỉ chặn cổng `payos`. Tới 1c chỉ hộ 1 có tài khoản: nếu nhân viên đưa QR tĩnh của
  tài khoản QUÁN (hộ 1) thì sổ ghi hộ 2 mà tiền vào tài khoản hộ 1. Lời báo khoá QR đã nói "QR tĩnh của hộ" — chủ quán cần có QR tĩnh của hộ 2
  hoặc chưa bật lịch hộ 2 tới 1c (kế hoạch mục 2: "Chưa xong 1c thì chưa bật hộ 2 thật").
- (1a) `pos_kenh_chuyen` (tiền sàn chuyển về) chưa gắn hộ — đơn sàn đã gắn hộ (Q6); khoản chuyển về theo hộ là việc 1b (đối soát) / 1c (tài khoản).
- (1a) Hai lần tạo phiên QR cùng mã lượt bấm vắt qua mốc khung khi lần đầu chưa ghi xong: lần sau nhận 503 (kiểm hộ trước `phienCuaMa`), phiên lần
  đầu vẫn giữ hàng 10 phút như mọi phiên bỏ dở. Rất hiếm, chưa dựng được ca — ghi lại, không sửa.
- (1a, người soát vòng 2) `MAU_GIO` không nhận `24:00`: khung "tới hết ngày" ghi tối đa `23:59`, phút 23:59–24:00 rơi về hộ mặc định. Đặt hộ mặc
  định = hộ của khung cuối thì không lệch. Chưa sửa (đổi luật nhập giờ là việc của chủ quán) — ghi để 1b/1c cân nhắc cho màn.
- (1a, người soát vòng 2) `kiemLich` kiểm `String(k.tu)` nhưng lưu `k.tu` nguyên dạng (gửi mảng `['06:00']` lọt qua). Chỉ chủ quán + PIN gửi được;
  màn luôn gửi chuỗi. Rất nhẹ, chưa sửa.
- (1a, người soát vòng 2) Màn Hộ kinh doanh: chỉ ô "Từ" của dòng đầu sửa được — thêm khung sáng TRƯỚC khung đã có phải xoá đi nhập lại. Bất tiện, không sai.
- (1a) App KH (kho khác) nhận 503 `PAYOS_CHUA_CAU_HINH` lúc hộ 2 bán — chưa đọc được App xử lý thế nào (CHƯA KIỂM; chat App KH xem ở 1b/1c).
- (1a → 1c) `thanh-toan.js` `vaoVi` (tiền QR về muộn vào ví) lấy hộ của phiên; ở 1a phiên payos chỉ có ở hộ 1 nên đột biến "hằng 1" tương đương.
  Tới 1c (hộ 2 có cổng QR) cần ca tiền về muộn của phiên hộ 2.
- (1a, người soát vòng 3) Màn Hộ kinh doanh: quán một hộ, chưa có lịch vẫn ghi "(ngoài khung giờ — hộ mặc định)" — chữ dễ hiểu nhầm khi chưa có
  khung nào. Không sai logic; đổi chữ khi làm 1b (màn có thêm đầu bill theo hộ).
- (1a, người soát vòng 3) `quaPin` trả 403 `CAN_PIN_CHU_QUAN` khi thiếu PIN, khác các cửa PIN cũ (400 `PIN_CHU_QUAN_SAI`) — kế hoạch 3.3 đã nêu,
  chủ quán duyệt. PIN toàn dấu cách (`trim`) chưa có ca — rất nhẹ. `quaPin` ở `ho/duong.js` và `routes/backup.js` gần giống nhau — gom vào
  `pinChuQuan.js` là việc dọn sau, không ở 1a.
- (1a, người soát vòng 3; câu sửa ở vòng sửa 4) `tinh.js` `hanDoiTay` xếp lại lịch khi tìm khung kế tiếp dù lúc lưu đã xếp — giữ (rẻ; phòng lịch
  khôi phục từ tệp chưa qua `kiemLich`). `hoTheoGio` không xếp — chỉ tìm khung chứa giờ (`khungLuc`), không phụ thuộc thứ tự.
- (1a) `cong_cu/thu_NHATKYCAIDAT1.js` KHÔNG nằm trong `npm test`: T1j đỏ sẵn trên nhánh chính (`routes/backup.js POST /restore`) mà không ai thấy, và
  việc này làm T1o đỏ thêm mà `--day-du` vẫn xanh. Vòng sửa 3 sửa cả hai (bài 83/83). Đưa bài vào `kiem_tra_truoc_khi_giao.js` — xem `## Bài học`.
- (1a, lần soát cuối) `hoTheoGio({ lich: [null] })` ném lỗi → mọi đơn / phiên / nạp tay thành 500. Chỉ vào được khi khôi phục sổ tiền lên máy trống từ
  tệp SỬA TAY (cần tệp toàn bộ + PIN chủ quán) — `kiemLich` chặn mọi đường lưu lịch khác. Chú thích `ho/duLieu.js` "khoá vắng / hỏng → quán một hộ"
  chỉ đúng với JSON hỏng. Đề xuất (việc sau): `docCauHinh` lọc phần tử không phải khung. Chưa sửa (ngoài 7 lỗi lần soát cuối nêu).
- (1a, lần soát cuối) Mỗi đơn quầy / phiên thêm một lượt đọc Turso ngoài giao dịch (`hoLuc` ở `orders.js` và `giuCho.js`). Chưa đo — gộp với lượt
  đọc cấu hình sẵn có là việc tối ưu sau, khi có số đo.
- (1a, lần soát cuối nhắc lại) PIN chủ quán toàn dấu cách (`trim`) vẫn chưa có ca riêng — rất nhẹ, như dòng vòng 3 ở trên.

## Soát bảo mật (bước 8b — `/soat-bao-mat`, agent general-purpose, báo cáo chép nguyên văn)
Chạy sau vòng sửa 1 (trước vòng sửa 2). **0 lỗi trước lọc ≥ 0.8 · 0 lỗi sau lọc** (không cần bước 3 lọc).

```
# Soát bảo mật — nhánh `viec/DONVI-1` (mốc `4a3da5f^..HEAD`, bỏ `client/dist`)

**Kết luận: không có lỗ hổng nào đạt độ tin cậy ≥ 0.8.**

Cây làm việc sạch: `git status --short` không in gì. Mình chỉ đọc, không sửa hay commit gì. Đã làm theo `.claude/commands/soat-bao-mat.md`: mục "Tiền lệ của kho này" và lời nhắc tiếng Anh, ở vai bước 2, không chạy sub-task con.

## Các chỗ đã soát (file:dòng, đọc trong lượt này)

**Cửa mới `/api/pos/ho` — `server/ho/duong.js`**
- Phân quyền của từng đường:
  - `GET /` cần `checkPermission('manage_settings')`.
  - `POST /`, `PUT /lich`, `PUT /:id` dùng `chiChuQuan`, tức `req.user.role === 'owner'`, rồi qua `quaPin`.
  - `POST /doi-tay` cần `manage_settings` cộng PIN chủ quán.
  - Không đường nào mở mà thiếu `authenticate`. Mount ở `server/index.js:142`.
- `quaPin`: thiếu PIN thì trả 403 `CAN_PIN_CHU_QUAN` mà không tốn lượt thử. Có PIN thì gọi `kiemPinChuQuan`. Hàm này (`server/utils/pinChuQuan.js`, dòng gần `kiemPinChuQuan`) giữ chỗ lượt thử bằng một câu UPDATE nguyên tử: sai 5 lần thì khoá 15 phút, trả 423. Vậy PIN chủ quán không dò được: không phạm tiền lệ "mã ngắn không giới hạn sai".
- SQL động:
  - Câu `UPDATE pos_ho_kd SET ${...}` lấy tên cột từ `k.sach`. `k.sach` chỉ chứa các tên lọc từ danh sách cố định `TRUONG_HO` (`kiemO`), cộng `dang_dung` do máy chủ đặt.
  - Mọi giá trị đều đi qua tham số `?`.
  - `id` của `PUT /:id` qua `Number` và `Number.isSafeInteger`, hộ 1 bị từ chối.
  - Kết luận: không có lỗ SQL injection.
- Đổi tay: `ho` qua `Number` rồi kiểm có trong tập hộ đang dùng, trước khi kiểm PIN và kiểm lại trong giao dịch. `het_luc` do máy chủ tính (`hanDoiTay`), không lấy từ máy khách.
- Nhật ký (`nkHo`, `nkKhoa`) chụp dòng hoặc khoá trong CSDL, không chụp `req.body`, nên PIN không vào nhật ký. Lỗi đi qua `loiGhi` (`server/routes/wallets.js`, hàm `loiGhi`), chỉ trả `code` và `error` chung, không lộ câu lỗi nội bộ.
- Cửa `ho_kd` không có trong `KHOI_PHUC_DUOC` (`server/utils/nhatKyCaiDat.js:24-28`), nên không dùng đường "khôi phục từ nhật ký" để lách PIN được.

**Chặn ghi khoá `ho_*` qua `PUT /settings` — `server/routes/settings.js:183-186`**
- `KHOA_HO.some((key) => key in settings)` trả 403 `KHOA_RIENG` trước mọi lệnh ghi.
- Khoá so khớp đúng từng chữ. Bảng `pos_settings` có `key TEXT PRIMARY KEY` (`server/database.js:582-586`), so sánh BINARY, nên không lách bằng biến thể chữ hoa / chữ thường.
- Đã grep mọi chỗ khác ghi `pos_settings` (`grep -rn "INTO pos_settings" server`): `chu-khach.js` (tiền tố `chu_khach_`), `chuong-trinh.js` (khoá tuổi cố định), `quang-cao.js`, `giaoHang.js`, `kho/*`. Không chỗ nào nhận khoá tự do do người gọi đặt, nên không có đường song song ghi được `ho_*`.

**Sao lưu / khôi phục — `server/routes/backup.js`**
- Dòng 129: `pos_ho_kd` được xuất ra tệp. Bảng này không có cột bí mật (xem bước 099).
- Dòng 266-267: bảng nằm trong `BANG_KHONG_KHOI_PHUC`.
- Dòng 344, khôi phục vào máy đang bán: lọc bỏ các khoá `KHOA_HO` có trong tệp.
- Dòng 597-602: chèn lại giá trị khoá hộ đang dùng trong cùng giao dịch.
- Chế độ "sổ tiền" (máy trống) nhận khoá hộ theo tệp. Chế độ này vẫn qua `congSoTien` (PIN chủ quán, kiểm máy trống) và `/restore` chỉ cho `owner` (dòng ~579). Vậy khôi phục bằng tệp không lách được PIN để đổi hộ nhận tiền.

**Gắn `ho_id` vào đường tiền**
- `server/routes/orders.js:1133-1134`: `hoDon` lấy từ `phien.hoId` hoặc `hoLuc` phía máy chủ. `phien` chỉ do máy chủ truyền vào: `router.post("/")` gọi `taoDon(req, res)` không kèm `phien` (dòng 1569); `giuCho.js:198` truyền `hoCuaPhien(phien)` đọc từ CSDL. Máy khách không chọn được hộ.
- `server/utils/giuCho.js:103-105`: phiên QR (`cach === 'payos'`) bị chặn khi hộ đang bán khác hộ 1, trước mọi lệnh ghi. Đã grep `congQr()` và `taoPhien(`: đường QR duy nhất là `taoPhien`, được gọi từ `thanh-toan.js:78` và `donApp.js:410`. Cả hai đều đi qua cổng chặn này, không có đường QR song song.
- `server/routes/wallets.js:217-219`: nạp tay lấy `ho` qua `hoLuc(tx, luc)` phía máy chủ.
- `server/routes/thanh-toan.js:48, 231`: tiền vào ví (hết hàng, tiền về muộn) lấy `hoCuaPhien` của dòng phiên.
- `server/kenh/duLieu.js:94`: đơn sàn lấy hộ theo giờ phía máy chủ.

**Phần còn lại**
- `server/nang_cap/099_ho_kinh_doanh.js`: chỉ thêm bảng / cột, không có cột khoá hay bí mật.
- `server/ho/tinh.js`, `server/ho/duLieu.js`: hàm thuần hoặc chỉ đọc; câu SQL dùng placeholder sinh từ hằng số.
- `client/src/pages/CaiDat/HoKinhDoanh.jsx`: không có `dangerouslySetInnerHTML`, không lưu PIN vào `localStorage` / `sessionStorage` (đã grep). PIN chỉ gửi trong thân yêu cầu qua `hoApi` (`client/src/utils/api.js:426-433`), không có `fetch` trần.

## Ghi chú dưới ngưỡng (không tính là lỗ)
- Hộ 1 dùng chung các khoá `store_*`, nên quyền `manage_settings` sửa được qua `PUT /settings` mà không cần PIN. Hộ 2 trở đi thì cần chủ quán cộng PIN. Đây là hành vi có sẵn trước nhánh, và phiếu ghi rõ "hộ 1 sửa ở hộp Thông tin quán". Mình không xếp đây là lỗ mới do nhánh này đưa vào. Nếu chủ quán muốn mọi hộ cùng một mức khoá thì đó là việc khác.
- `POST /doi-tay` cho quản lý (không phải chủ quán) thử PIN chủ quán. Bộ đếm 5 lần / 15 phút dùng chung, nên người đó chỉ làm khoá PIN tạm thời. Đó là dạng từ chối dịch vụ, thuộc loại trừ, không báo.

## Để phiên chính cân nhắc lưu vào bộ nhớ
Không có gì mới. Bộ nhớ của kho trống, mình không dùng thông tin nào từ bộ nhớ.
```

Từ lần soát bảo mật tới HEAD, code chạy thật chỉ đổi: một chú thích ở `giuCho.js` (vòng 2), danh sách cột `nkHo` nối từ hằng `TRUONG_HO`
(vòng 2 — tên cột từ hằng cố định, giá trị vẫn qua `?`), hàm `khungLuc` (vòng 4 — gom một vị từ, cùng phép so), chữ mô tả quyền ở
`danhSachQuyen.js` (vòng 4). Không đổi phân quyền, không SQL mới nhận dữ liệu người gọi, không đường tiền mới → không soát bảo mật lại.
Ca G0b (vòng 4) khoá đúng điều báo cáo ghi ở mục dưới ngưỡng: quản lý có `manage_settings` thử được PIN chủ quán ở Đổi hộ ngay (bộ đếm 5 lần / 15 phút dùng chung).

SOÁT BẢO MẬT: ĐẠT

## Báo cáo (CLAUDE.md §7)
```
VIỆC:        DONVI-1 — phần 1a: nhiều hộ kinh doanh, hộ đang bán đổi theo khung giờ; mọi đơn / phiên / tiền vào ví gắn ho_id
ĐÃ SỬA:      server/nang_cap/099_ho_kinh_doanh.js — bảng pos_ho_kd + cột ho_id ở pos_orders, pos_phien_thanh_toan, pos_balance_transactions
             server/ho/{tinh,duLieu,duong}.js — lịch khung giờ (kiemLich, khungLuc, hoTheoGio, hanDoiTay), đọc cấu hình, cửa /api/pos/ho
             server/routes/orders.js — đơn ghi ho_id (hộ của phiên, không phiên thì theo giờ máy chủ)
             server/utils/giuCho.js — phiên ghi ho_id; khoá QR khi hộ đang bán ≠ 1 (503 PAYOS_CHUA_CAU_HINH); chotPhien theo hộ của phiên
             server/routes/wallets.js, thanh-toan.js, server/kenh/duLieu.js — tiền vào ví / hoàn / đơn sàn gắn ho_id
             server/routes/settings.js — cửa Cài đặt chung không ghi khoá ho_* (403 KHOA_RIENG)
             server/routes/backup.js — khôi phục máy đang bán giữ khoá hộ; máy trống nhận theo tệp
             server/utils/nhatKyCaiDat.js (tên cột), danhSachQuyen.js (mô tả quyền), server/index.js (gắn /api/pos/ho)
             client/src/pages/CaiDat/HoKinhDoanh.jsx, Settings.jsx, utils/api.js + client/dist — hộp Hộ kinh doanh ở Cài đặt › Thông tin quán
BÀI THỬ:     cong_cu/thu_DONVI1a.js — gốc e9d3878 ĐỎ 2 · 66 (xanh chỉ E1b, E2 — ca phải-không-bị-chặn); HEAD XANH 68 · 0
             cong_cu/thu_NHATKYCAIDAT1.js — gốc ĐỎ 81 · 2 (T1c, T15a); HEAD 83 · 0 · cong_cu/thu_NDAPI1.js — gốc ĐỎ ở A2 (89 · 1); HEAD 90 · 0
             đột biến 73 · BẮT 73 · npm test --day-du PASS 245 · FAIL 0 · CẢNH BÁO 2 (2 cảnh báo có sẵn, không ở file việc này)
ĐÃ RÀ K4:    grep "INSERT INTO pos_orders" server → 2 chỗ (orders.js, kenh/duLieu.js), cả hai gắn hộ
             grep "INSERT INTO pos_phien_thanh_toan" → 1 chỗ (giuCho.js); grep "hoLuc(" → 4 chỗ, "hoCuaPhien(" → 3 chỗ, mỗi chỗ có ca hộ ≠ 1
             (trừ thanh-toan.js vaoVi — tương đương ở 1a, ghi Phát hiện cho 1c); grep "congQr()\|taoPhien(" → mọi đường QR qua một cổng khoá
             grep "lich.find(" server → 1 chỗ (khungLuc), hoTheoGio + hanDoiTay cùng gọi; grep "kiemO(" → 2 chỗ (thêm / sửa hộ), mỗi chỗ ca tên trống
             grep "router.(get|post|put|delete)(" ho/duong.js → 5 cửa: 3 chỉ chủ quán + PIN, GET và doi-tay quyền Cài đặt — mỗi vai trò một ca
CHƯA KIỂM:   - thử tay trên điện thoại (3 thao tác ở mục "Thử tay") — hộp Hộ kinh doanh, ẩn / hiện khung giờ, lời báo QR ở Bán hàng
             - bước nâng cấp 099 trên Turso thật (chỉ chạy trên kho thử SQLite); đua ghi trên Turso cho phép kiểm lại trong giao dịch
             - webhook Tingee thật (bài dùng SePay giả); App KH (kho khác) xử lý 503 PAYOS_CHUA_CAU_HINH thế nào
             - lich [null] từ tệp sao lưu sửa tay làm hoTheoGio ném lỗi — chưa chặn (Phát hiện); PIN toàn dấu cách chưa có ca
             - lần soát cuối do chat soát thay (LUAT §6.5) — vòng sửa 4 KHÔNG có agent soát độc lập soát lại
             - phần 1b (hoá đơn / đối soát theo hộ, App KH) và 1c (tài khoản nhận tiền mỗi hộ, chờ Q10) chưa làm — đừng bật hộ 2 thật trước 1c
             - cổng `cong.js chay` ở máy mây này ĐỎ đúng một lý do A13: `--day-du` vượt giới hạn 900 s của cổng (xem ## Cổng) — chạy riêng
               245 · 0 nhưng mất ~26 phút. Cổng PR (máy GitHub) là lần kiểm thật của A13.
GIT:         fd1f0839 DONVI-1: dòng SỐ CA ghi đủ đường dẫn cong_cu/ (cổng A16 so theo đường dẫn)
             31f52f1f DONVI-1: báo cáo 7 mục, nghiệm thu 17/17, bài học; kết quả vòng sửa 4 (--day-du 245/0)
BÀI HỌC:     KHOÁ 4 · NGUYÊN TẮC 3 · BỎ 2 — chi tiết ở ## Bài học
```

### Nghiệm thu 1a — đếm từng mục (17 / 17 có bằng chứng; bảng "Nghiệm thu phần 1a" ở trên + ca vòng sửa 4)
1. NT1 danh sách hộ, hộ 1 = dữ liệu cũ — A1, A1b, A2, A2a–f, A5, A5b, A5c, A5d.
2. NT1 tài khoản / cổng (phần 1a chỉ khoá) — A3, E1, E3.
3. NT2 khung giờ liền / không hở / không chồng / không qua đêm — B5–B7, B10, B12, B13.
4. NT2 ngoài khung → hộ mặc định; 19:00:01 → mặc định — B3, B4.
5. NT2 khung giờ chỉ hiện khi ≥ 2 hộ — `HoKinhDoanh.jsx` (đọc code; thử tay bước 1–2).
6. NT2 đổi tay cần PIN, có hạn, ghi nhật ký — C0–C5, G6, G6b, G0b.
7. Q5 chỉ chủ quán + PIN thêm / sửa / tắt hộ và lịch — A2a, A2b, B11, G1, A5, G3–G5, G7, G7b, G8, A4, A4c, A5d.
8. Q5 xem hộ cần quyền Cài đặt — G0 (không quyền 403), G0b (quản lý có quyền 200).
9. NT3 mọi đơn gắn hộ (quầy, App, sàn, nạp ví, gói) — D1, D4, D7, D9, D9b.
10. NT3 phiên mang hộ lúc TẠO — D2, D2b, D3, D6, D10.
11. NT3 đơn / phiên cũ = hộ 1 — D5, D8.
12. NT4 khoá QR hộ ≠ 1 (mọi hộ, quầy lẫn App) — E1, E1b, E2, E3, G7c.
13. Ca bắt buộc 11:59:59 / 12:00:00 / phiên 11:59:59 thu 12:00:01 — B1, B2, D1, D2b, D3.
14. Nhật ký Cài đặt cho mọi cửa ghi hộ — A2, A5c, B8, C3, G8a + `thu_NHATKYCAIDAT1` T1a/T1b/T1o, T15a.
15. Sao lưu không làm đổi hộ đang bán; máy trống nhận theo tệp — F1, F2, G10.
16. Quán một hộ (dữ liệu cũ) chạy như cũ — `npm test --day-du` PASS 245 · FAIL 0 · CẢNH BÁO 2, E1b, E2.
17. Đột biến mỗi vế chặn — 73 · BẮT 73.
Thuộc 1b / 1c, không tính cho 1a: hoá đơn theo hộ, NT5 đối soát theo hộ, NT6 App KH, tài khoản nhận tiền mỗi hộ.

## Bài học
Sự cố gom từ việc này: 3 vòng soát KHÔNG ĐẠT + lần soát cuối (đều thiếu ca, code chạy thật đúng trừ vòng 1); bộ kiểm bỏ sót bài nhật ký
(T1j đỏ sẵn trên nhánh chính); người gác chặn 44 lệnh (B-PHANTICH 13, B-CD-VITRI 10, CC-LA 5, B-CHUONGTRINH 5, B-BIMAT-CHU 5, B-DICHCHU 2,
GIT-TUYCHON 1, GIT-LENH 1, B-MANOI 2 — theo nhật ký người gác); kho nông làm 2 bài cũ đỏ oan.

KHOÁ
1. (đã làm, trong Phạm vi) `kiem_tra_truoc_khi_giao.js` chạy `cong_cu/thu_NHATKYCAIDAT1.js` (b8131579): bài canh nhật ký Cài đặt nằm ngoài
   `npm test` nên T1j đỏ trên nhánh chính mà không ai thấy, và cửa `ho/duong.js` chưa vào bảng cũng không ai thấy. Đỏ trước: bài trên gốc 81 · 2.
2. (đề xuất, ngoài Phạm vi — `tu_chay/`) Phép cổng: cửa có `checkPermission(X)` mà không có ca nào dùng người KHÔNG phải chủ quán có quyền X →
   cảnh báo. Ca đỏ: DONVI-1 trước vòng sửa 4 (đột biến `checkPermission` → `chiChuQuan` SỐNG ở `GET /`, `POST /doi-tay`).
3. (đề xuất, ngoài Phạm vi — `tu_chay/`) `dot_bien.py` chạy theo tên báo HỎNG khi neo khớp 0 lần đã có; thêm phép "mọi neo đột biến của việc
   đang mở khớp đúng số lần trên HEAD" vào cổng — đổi `tinh.js` sang `khungLuc` làm 2 neo cũ chết, chỉ bắt được vì mình chạy lại.

4. (đề xuất, ngoài Phạm vi — `tu_chay/skill_lam_viec.md` + `cong.js tinh`) Dòng `SỐ CA` phải là đường dẫn đủ (`SỐ CA cong_cu/thu_X.js: N`,
   `cong.js:337,344` so theo đường dẫn) — skill ghi `SỐ CA <bài thử>` nên việc này ghi tên trần suốt 4 vòng, chỉ `chay` bắt (3 dòng ✗ A16).
   Ca đỏ: `bang_chung_do.txt` ở 31f52f1f. Đề xuất: `cong.js tinh` báo dòng `SỐ CA` không khớp tên bài thử nào của PR.

NGUYÊN TẮC (đề xuất cho `KHUON_LOI.md`, chat soát duyệt)
1. K5 — Đã gây: DONVI-1 bốn vòng soát chỉ thử chủ quán và nhân viên không quyền; quản lý có quyền Cài đặt (đường hợp lệ Q4) không có ca.
   Dấu hiệu: cổng quyền nhận hơn một vai trò. Chặn: ca "vai trò hẹp nhất được phép → 200" + đột biến siết quyền.
2. K3 — Đã gây: kiểm dạng giờ "Từ" có ca, "Đến" không; trần `KHUNG_TOI_DA` 24 và giờ 23 không ca ngay trên. Chặn: cặp trường thì mỗi trường một
   ca sai dạng; trần có tên thì ca ngay trên + ngay dưới.
3. K4 — Đã gây: đổi bảng ngoại lệ `SO_DAU` mà tên ca T1j còn kể ngoại lệ cũ; Phát hiện ghi `hoTheoGio` trong khi hàm xếp là `hanDoiTay`.
   Chặn: đổi bảng ngoại lệ thì sửa tên ca kể ngoại lệ; Phát hiện về một hàm thì trích hàm + dòng vừa đọc.

BỎ
1. Người gác chặn lệnh ghép / `cd` giữa lệnh / `until` / công cụ bộ nhớ — đều do mình viết lệnh sai khuôn luật đã ghi, làm lại đúng khuôn là qua; không cần luật mới.
2. Kho nông (`git` không thấy commit cũ) làm `thu_BH2` G1, `thu_SAOLUUDEM1` B3 đỏ oan — bước 1.3 của `/lam-viec` đã có `--unshallow`; một lần.

## Cổng (`node tu_chay/cong.js chay . 4a3da5f^ HEAD viec/DONVI-1`, đứng ở HEAD, cây sạch)
Lần 1 (HEAD 31f52f1f) — chép nguyên các dòng ✗:
```
✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:
✗ [A16] viec/DONVI-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_DONVI1a.js: <N>"
✗ [A16] viec/DONVI-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_NDAPI1.js: <N>"
✗ [A16] viec/DONVI-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_NHATKYCAIDAT1.js: <N>"
✗ CỔNG ĐỎ (CHẠY) — 4 lý do
```
A16 là lỗi của mình: cổng so theo ĐƯỜNG DẪN (`tu_chay/cong.js:337` đọc `^SỐ CA (\S+): (\d+)$`, `:344` tra bằng `cong_cu/thu_….js`), mình ghi tên trần.
Sửa fd1f0839 (ba dòng ghi `cong_cu/…`, số ca giữ 68 / 90 / 83).

Lần 2 (HEAD fd1f0839) — chép nguyên:
```
✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:

✗ CỔNG ĐỎ (CHẠY) — 1 lý do
```
A13 — truy nguyên (K2, K8 — không nói bộ kiểm bắt oan khi chưa có số đo):
- Cổng chạy lệnh qua `spawnSync(…, { timeout: 900000 })` (`tu_chay/cong.js:24`, `:322`); quá giờ thì tiến trình bị giết, `status` null ≠ 0 → "đỏ",
  phần đuôi đầu ra RỖNG (bộ kiểm in dòng tổng ở cuối) — đúng như hai lần chạy trên.
- `ps` lúc cổng chạy: `node kiem_tra_truoc_khi_giao.js --day-du` bắt đầu 13:04 (lần 1) và 13:34 (lần 2); mỗi lần cổng xong ~15 phút sau.
- Cùng lệnh chạy riêng ở máy này (12:36 → ~13:02, ~26 phút): **PASS 245 · FAIL 0 · CẢNH BÁO 2**. Riêng các phép có đo giờ trong đầu ra
  `--day-du` lượt trước đã cộng 906 s (> 900 s).
- Cùng cổng, `npm test` (lệnh A13 thứ nhất) XANH; A11 (3 bài mới / sửa — DONVI1a, NDAPI1, NHATKYCAIDAT1 — đỏ trên gốc, xanh trên HEAD), A12, A16 (sau sửa), A17–A20 không báo đỏ.
Kết luận: đỏ A13 ở đây là `--day-du` chạy quá 900 s trên máy mây này, không phải phép kiểm hỏng. Không sửa `cong.js` (ngoài Phạm vi, khung đóng
băng — LUAT §7). Ghi CHƯA KIỂM; cổng PR trên GitHub là lần kiểm A13 thật.
- Phát hiện (khung, làm sau): `--day-du` ở máy mây ~26 phút, sát / quá giới hạn 900 s của `cong.js chay` — mọi việc tự chạy cổng ở máy mây sẽ đỏ
  A13 giống vậy. Đề xuất cho chủ quán / chat khung: đo lại thời gian `--day-du` ở máy PR, nâng giới hạn hoặc chạy A13 riêng (không nới phép).

HEAD ĐÃ KIỂM: fd1f0839

## Chat ghép main (19.12.2026 04:15, chat POS bàn 51)
Ghép main 257240eb (#247 HOAN-TIEN-2b, #248 MANKHACH-2b, #249 GIOVANG-1, #250 TANG-TAY-1, #251 DIEM-HESO-2): xung đột `server/utils/giuCho.js` (giữ MỘT mốc `now` + `hetGiay` của GIOVANG-1 ở đầu, bỏ dòng `now` trùng của 1a; `hoLuc(now)` + chặn QR hộ chưa cài cổng giữ nguyên sau PIN), `kiem_tra_truoc_khi_giao.js` (giữ cả bài DONVI1a / NHATKYCAIDAT1 và TANGTAY1), `client/dist/` (build lại). Bài sửa: `thu_NHATKYCAIDAT1.js` xếp loại 2 cửa mới của main (`man-khach POST /quay/thu`, `viec POST /yeu-cau#3`) vào nhóm L — 83·0. Chạy lại: DONVI1a 68·0, GIOVANG1 67·0, TANGTAY1 57·0, DIEMHESO2 43·0, HOPDONG_KH 225·0, MANKHACH2b 82·0, MANKHACH1 53·0, LAMTRON1b 81·0, gia_lap 210·0, DOISOAT1 140·0, QUANTT1 191·0, VIECDUYET1 94·0, CANDUYET2 90·0, BH2 100·0, KENH1b 109·0, SAOLUUDEM1 40·0, KHOIPHUC1 61·0. Hợp đồng /api/kh không đổi (v64).
HEAD ĐÃ KIỂM: 63b06279565afb16e906b3e818ef1cee7b826081
