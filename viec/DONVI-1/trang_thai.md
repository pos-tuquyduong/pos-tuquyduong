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

### Chỗ vá → đột biến (cổng A17 / A18)
| Chỗ vá | Đột biến |
|---|---|
| `server/routes/orders.js` — đơn ghi `ho_id` (hộ của phiên nếu có, không thì theo giờ tạo đơn) | BV-HO-DON · VS-HO-GIO-CHOT |
| `server/utils/giuCho.js` — phiên ghi `ho_id` lúc tạo; chốt phiên truyền `hoCuaPhien` (NULL = hộ 1) | BV-PHIEN-HO · VS-HO-PHIEN-NULL |
| `server/utils/giuCho.js` — khoá QR khi hộ đang bán ≠ 1 (503 `HO_CHUA_CAI_QR`) | BV-QR-HO · VS-QR-HO-MOI-CACH |
| `server/utils/donApp.js` — `HO_CHUA_CAI_QR` → App nhận `PAYOS_CHUA_CAU_HINH` (mã hợp đồng sẵn có) | BV-APP-QR-HO |
| `server/kenh/duLieu.js` — đơn sàn ghi `ho_id` theo giờ (Q6) | BV-SAN-HO |
| `server/routes/wallets.js` — `ghiVi` ghi `ho_id`; nạp tay theo giờ | BV-VI-HO-COT · VS-NAP-TAY-HO |
| `server/routes/thanh-toan.js` — tiền về muộn vào ví + hoàn khi hết hàng mang hộ của PHIÊN | BV-VAO-VI-HO · VS-VAO-VI-HO-GIO · BV-HOAN-TAY-HO |
| `server/ho/tinh.js` `hoTheoGio` — "Từ" tính, "Đến" không tính; ngoài khung → hộ mặc định | VS-KHUNG-BIEN · VS-KHUNG-TU · BV-MAC-DINH |
| `server/ho/tinh.js` `kiemLich` — hở / chồng / qua đêm / một hộ / hộ không dùng | BV-LICH-HO · BV-LICH-CHONG · BV-QUA-DEM · BV-MOT-HO · VS-MOT-HO-RONG · BV-HO-KHONG-DUNG |
| `server/ho/tinh.js` `doiTayConHan` / `hanDoiTay` — hạn đổi tay (hết khung · đầu khung kế · hết ngày) | VS-HAN-DOI-TAY · VS-HAN-HET-KHUNG · VS-HAN-KHUNG-KE · VS-HAN-HET-NGAY |
| `server/ho/duong.js` `POST /doi-tay` — PIN + nhật ký | BV-PIN-DOI-TAY · BV-NHAT-KY-DOI-TAY |
| `server/ho/duong.js` — chỉ chủ quán, PIN trống = 403 không ăn lượt, PIN thêm hộ / lịch | VS-PIN-RONG · BV-CHI-CHU-QUAN · BV-PIN-THEM-HO · BV-PIN-LICH |
| `server/ho/duong.js` — kiểm ô (dùng lại `kiemCaiDat`), tên trống, hộ đang dùng, hộ 1 sửa ở Thông tin quán | BV-TEN-HO-TRONG · VS-KIEM-O-BO-QUA · BV-HO-DANG-DUNG · BV-HO-1-RIENG |
| `server/ho/duLieu.js` `dsHo` — hộ 1 = các ô Thông tin quán đang có | BV-HO-1-TU-QUAN |
| `server/routes/settings.js` — cửa Cài đặt chung không ghi khoá `ho_*` (403 `KHOA_RIENG`) | BV-KHOA-RIENG |
| `server/routes/backup.js` — khôi phục lọc + giữ khoá hộ; bảng `pos_ho_kd` không khôi phục | BV-SAO-LUU-LOC-HO · BV-SAO-LUU-GIU-HO · BV-SAO-LUU-BANG-HO |

Mọi tên đột biến: BV-HO-DON, VS-HO-GIO-CHOT, VS-HO-PHIEN-NULL, BV-PHIEN-HO, BV-SAN-HO, VS-NAP-TAY-HO, BV-VI-HO-COT, BV-VAO-VI-HO, VS-VAO-VI-HO-GIO,
BV-HOAN-TAY-HO, VS-KHUNG-BIEN, VS-KHUNG-TU, BV-MAC-DINH, BV-LICH-HO, BV-LICH-CHONG, BV-QUA-DEM, BV-MOT-HO, VS-MOT-HO-RONG, BV-HO-KHONG-DUNG,
VS-HAN-DOI-TAY, VS-HAN-HET-KHUNG, VS-HAN-KHUNG-KE, VS-HAN-HET-NGAY, BV-PIN-DOI-TAY, BV-NHAT-KY-DOI-TAY, VS-PIN-RONG, BV-CHI-CHU-QUAN,
BV-PIN-THEM-HO, BV-PIN-LICH, BV-TEN-HO-TRONG, VS-KIEM-O-BO-QUA, BV-HO-DANG-DUNG, BV-HO-1-RIENG, BV-HO-1-TU-QUAN, BV-KHOA-RIENG, BV-QR-HO,
BV-APP-QR-HO, VS-QR-HO-MOI-CACH, BV-SAO-LUU-LOC-HO, BV-SAO-LUU-GIU-HO, BV-SAO-LUU-BANG-HO.

Không có đột biến riêng (mọi ca của phần đó đỏ khi bỏ): bước nâng cấp `099_ho_kinh_doanh.js` (không cột → D1–D9 đỏ "no such column", xem
bằng chứng gốc), dòng gắn `/api/pos/ho` ở `server/index.js` (không gắn → mọi ca A/B/C 404), tên cột nhật ký `nhatKyCaiDat.js` (bài T15a sẵn có quét).

### Nghiệm thu phần 1a — đếm từng mục
| Mục phiếu | Phần | Bằng chứng |
|---|---|---|
| NT1 danh sách hộ, hộ 1 = dữ liệu cũ, không điền lại | 1a | A1, A1b, A2, A2a–f, A5, A5b, A5c (`thu_DONVI1a.js`) |
| NT1 tài khoản nhận tiền + cổng của hộ | **1c** (chờ Q10) | 1a chỉ khoá: bảng hộ KHÔNG có cột khoá / bí mật (A3); hộ ≠ 1 không ra QR (E1, E3) |
| NT2 khung giờ (chỉ hiện khi ≥ 2 hộ), kiểm liền / không hở / không chồng, ngoài khung → mặc định | 1a | B1–B11, B9 (một hộ); màn: `HoKinhDoanh.jsx` chỉ vẽ ô lịch khi ≥ 2 hộ đang dùng — CHƯA KIỂM tay |
| NT2 đổi tay cần PIN, có hạn, ghi nhật ký | 1a | C0–C5 |
| NT3 mọi đơn gắn một hộ theo giờ máy chủ (quầy, App, sàn, nạp ví, gift, gói); phiên mang hộ lúc TẠO | 1a | D1–D9 (gift / thẻ hạng đi cùng một câu INSERT của `taoDonGoc` như gói nạp D4) |
| NT3 đơn cũ = hộ 1 | 1a (ghi) / 1b (đọc) | D5 (phiên NULL → hộ 1), D8; đọc đơn cũ ra hộ 1 ở bill / báo cáo là 1b |
| NT4 QR đúng tài khoản hộ | 1a phần khoá / 1c phần TK | E1, E1b, E2, E3 |
| NT4 hoá đơn theo hộ · NT5 đối soát theo hộ · NT6 App KH | **1b** | ngoài phần 1a |
| Ca bắt buộc 11:59:59 / 12:00:00 / phiên 11:59:59 thu 12:00:01 | 1a | B1, B2, D1, D2, D2b, D3 |
| Sao lưu không làm đổi hộ đang bán | 1a | F1, F2 |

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
- (1a) Đơn App QR lúc hộ 2 đang bán: `taoPhien` trả 503 `HO_CHUA_CAI_QR`; `donApp.chuanLoi` đổi thành `PAYOS_CHUA_CAU_HINH` (503, mã đã có
  trong hợp đồng — "cổng QR chưa cài") thay vì 500 `LOI_MAY_CHU`. Không mã mới ở `/api/kh` → không đổi `HOP_DONG_API_KH.md` / `PHIEN_BAN`.
- (1a) Kế hoạch 3.1 liệt kê `chu_bill_ten`, `chu_bill_dia_chi` cho bảng hộ — để sang 1b (đầu bill) cho đúng phần dùng; bảng 1a chỉ 7 ô pháp lý.
- (1a) Kế hoạch 3.3 ghi "hết ngày = 23:59:59"; code dùng `00:00:00 ngày mai` (so `now < het_luc`) để giây cuối ngày vẫn trong hạn — cùng ý.
- (1a) Thứ tự hộp ở thẻ Thông tin quán: Thông tin quán · Giờ mở cửa · Hộ kinh doanh (bài `thu_QUANTT1` G5 khoá hai hộp đầu liền nhau).
