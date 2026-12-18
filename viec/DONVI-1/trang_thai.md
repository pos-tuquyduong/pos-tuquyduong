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
| `server/utils/giuCho.js` — khoá QR khi hộ đang bán ≠ 1 (503 `PAYOS_CHUA_CAU_HINH` — cùng mã "cổng chưa cài", quầy lẫn App; vòng sửa 1 bỏ mã riêng `HO_CHUA_CAI_QR` và dòng đổi mã ở `donApp.js`) | BV-QR-HO · VS-QR-HO-MOI-CACH · VS-QR-HO-MA-RIENG |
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
| `server/routes/backup.js` — máy đang bán: khôi phục lọc + giữ khoá hộ; bảng `pos_ho_kd` không khôi phục | BV-SAO-LUU-LOC-HO · BV-SAO-LUU-GIU-HO · BV-SAO-LUU-BANG-HO |
| `server/routes/backup.js` — máy trống (sổ tiền): khoá hộ theo tệp, không chèn khoá cũ của máy (vòng sửa 1) | VS-SO-TIEN-LOC-HO · VS-SO-TIEN-GIU-HO |
| `server/ho/duong.js` `PUT /:id` — sửa / tắt hộ chỉ chủ quán + PIN (vòng sửa 1: thêm ca) | BV-PIN-SUA-HO · BV-CHI-CHU-QUAN-SUA |
| `server/ho/duong.js` `hoDangDuocDung` — không tắt hộ đang là mặc định / đang được đổi tay | BV-TAT-HO-MAC-DINH · BV-TAT-HO-DOI-TAY |
| `server/ho/duong.js` `POST /doi-tay` — chỉ hộ có thật và đang dùng (ngoài + trong giao dịch); `hoDangDung` đọc `dang_dung = 1` | BV-DOI-TAY-HO-LA · VS-DANG-DUNG-TAT-CA |
| `server/ho/duong.js` `kiemLuuLich` — hộ mặc định phải đang dùng; không gửi thì giữ hộ mặc định đang dùng (vòng sửa 1) | BV-MAC-DINH-TAT · VS-LICH-MAC-DINH-1 |
| `server/index.js` — gắn `/api/pos/ho` (bài tự gắn đường → G9 đọc chỗ gắn thật) | BV-GAN-HO |

Mọi tên đột biến: BV-HO-DON, VS-HO-GIO-CHOT, VS-HO-PHIEN-NULL, BV-PHIEN-HO, BV-SAN-HO, VS-NAP-TAY-HO, BV-VI-HO-COT, BV-VAO-VI-HO, VS-VAO-VI-HO-GIO,
BV-HOAN-TAY-HO, VS-KHUNG-BIEN, VS-KHUNG-TU, BV-MAC-DINH, BV-LICH-HO, BV-LICH-CHONG, BV-QUA-DEM, BV-MOT-HO, VS-MOT-HO-RONG, BV-HO-KHONG-DUNG,
VS-HAN-DOI-TAY, VS-HAN-HET-KHUNG, VS-HAN-KHUNG-KE, VS-HAN-HET-NGAY, BV-PIN-DOI-TAY, BV-NHAT-KY-DOI-TAY, VS-PIN-RONG, BV-CHI-CHU-QUAN,
BV-PIN-THEM-HO, BV-PIN-LICH, BV-TEN-HO-TRONG, VS-KIEM-O-BO-QUA, BV-HO-DANG-DUNG, BV-HO-1-RIENG, BV-HO-1-TU-QUAN, BV-KHOA-RIENG, BV-QR-HO,
VS-QR-HO-MA-RIENG, VS-QR-HO-MOI-CACH, BV-SAO-LUU-LOC-HO, VS-SO-TIEN-LOC-HO, BV-SAO-LUU-GIU-HO, VS-SO-TIEN-GIU-HO, BV-SAO-LUU-BANG-HO,
BV-PIN-SUA-HO, BV-CHI-CHU-QUAN-SUA, BV-TAT-HO-MAC-DINH, BV-TAT-HO-DOI-TAY, BV-DOI-TAY-HO-LA, VS-DANG-DUNG-TAT-CA, BV-MAC-DINH-TAT,
VS-LICH-MAC-DINH-1, BV-GAN-HO. (52 — vòng sửa 1 bỏ BV-APP-QR-HO vì dòng đổi mã ở `donApp.js` không còn.)

Không có đột biến riêng: bước nâng cấp `099_ho_kinh_doanh.js` (không cột → D1–D9 đỏ "no such column", xem bằng chứng gốc), tên cột nhật ký
`nhatKyCaiDat.js` (bài T15a sẵn có quét). (Câu cũ "không gắn /api/pos/ho → mọi ca A/B/C 404" SAI — bài tự gắn đường, không đọc index.js;
người soát vòng 1 bắt. Vòng sửa 1 thêm G9 đọc chỗ gắn thật + đột biến BV-GAN-HO.)

### Nghiệm thu phần 1a — đếm từng mục
| Mục phiếu | Phần | Bằng chứng |
|---|---|---|
| NT1 danh sách hộ, hộ 1 = dữ liệu cũ, không điền lại | 1a | A1, A1b, A2, A2a–f, A5, A5b, A5c (`thu_DONVI1a.js`) |
| NT1 tài khoản nhận tiền + cổng của hộ | **1c** (chờ Q10) | 1a chỉ khoá: bảng hộ KHÔNG có cột khoá / bí mật (A3); hộ ≠ 1 không ra QR (E1, E3) |
| NT2 khung giờ (chỉ hiện khi ≥ 2 hộ), kiểm liền / không hở / không chồng, ngoài khung → mặc định | 1a | B1–B11, B9 (một hộ); màn: `HoKinhDoanh.jsx` chỉ vẽ ô lịch khi ≥ 2 hộ đang dùng — CHƯA KIỂM tay |
| NT2 đổi tay cần PIN, có hạn, ghi nhật ký; chỉ sang hộ có thật, đang dùng | 1a | C0–C5, G6 |
| Q5 chỉ chủ quán + PIN thêm / sửa / tắt hộ và lịch | 1a | A2a, A2b (thêm) · B11 (lịch) · G1 (sửa) · A5, G3, G4, G5 (tắt) · G7, G8 (hộ mặc định) |
| NT3 mọi đơn gắn một hộ theo giờ máy chủ (quầy, App, sàn, nạp ví, gift, gói); phiên mang hộ lúc TẠO | 1a | D1–D9 (gift / thẻ hạng đi cùng một câu INSERT của `taoDonGoc` như gói nạp D4) |
| NT3 đơn cũ = hộ 1 | 1a (ghi) / 1b (đọc) | D5 (phiên NULL → hộ 1), D8; đọc đơn cũ ra hộ 1 ở bill / báo cáo là 1b |
| NT4 QR đúng tài khoản hộ | 1a phần khoá / 1c phần TK | E1, E1b, E2, E3 |
| NT4 hoá đơn theo hộ · NT5 đối soát theo hộ · NT6 App KH | **1b** | ngoài phần 1a |
| Ca bắt buộc 11:59:59 / 12:00:00 / phiên 11:59:59 thu 12:00:01 | 1a | B1, B2, D1, D2, D2b, D3 |
| Sao lưu không làm đổi hộ đang bán; máy trống nhận lịch theo tệp | 1a | F1, F2 (máy đang bán) · G10 (máy trống, sổ tiền) |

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
