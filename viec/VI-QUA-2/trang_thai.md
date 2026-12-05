# VI-QUA-2 — trạng thái

## Bước 1 — đối chiếu bản chụp (04.12.2026)
- `git branch --show-current` → viec/VI-QUA-2; `git status --short` sạch.
- HEAD `7086f19` · FETCH_HEAD `7086f19` (bằng nhau — không kéo).
- `git log --oneline -3`:
  - 7086f19 PHIEU: VI-QUA-2 — tra_qua_chao_mung cho App (thu App KH 04.12 muc 1.1) — chat ban 46
  - eb5eab8 Merge pull request #148 from pos-tuquyduong/viec/HUONG-DAN-PHA-1
  - ea3de22 HUONG-DAN-PHA-1: chat ban 46 soat lan cuoi — ghep main, 78/78, dot bien 71/71, HEAD DA KIEM b1a2c827

## Bước 3 — kế hoạch
`ke_hoach.md` xong, đã qua agent phụ chỉ đọc (4 câu) — các điểm nó nêu đã bổ sung ở mục 5b.
Phiếu dặn **Chờ duyệt kế hoạch** → DỪNG ở đây, chưa viết bài thử, chưa sửa code.

## Sự cố
- Stop hook báo `npm test` đỏ 3 bài (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2): kho nông, thiếu commit cũ (`cbbb809` không có). Đã
  `git fetch -q --unshallow origin viec/VI-QUA-2` (chỉ tải lịch sử) → `npm test`: PASS 165 · FAIL 0 · CẢNH BÁO 1 (có từ trước: packages.js:196 route GET
  có lệnh ghi — ngoài Phạm vi, không đụng). Bài học ứng viên: bộ kiểm đỏ vì kho nông nên báo "kho nông — unshallow" thay vì lỗi git trần.

## Phiên tiếp (05.12.2026) — bước 1
- Hook mở phiên kéo 4f4adc25 → 52d63a8b. HEAD `52d63a8b` · FETCH_HEAD `52d63a8b` (bằng nhau).
- `git log --oneline -3`:
  - 52d63a8b PHIEU: VI-QUA-2 — chat ban 46 tra loi cau hoi / duyet ke hoach theo DUYET_TRUOC_10122026
  - 4f4adc25 VI-QUA-2: ghi su co kho nong, npm test xanh 165/0
  - ccea1009 VI-QUA-2: ke hoach cho duyet (Q1-Q4)
- Chat duyệt: Q1 CÓ (wallets.js vào Phạm vi — phương án A), Q2 giữ 404, Q3 như đề xuất, Q4 trả đúng cột + Phát hiện.

## Bước 4–6
- Bài thử `cong_cu/thu_VIQUA2.js`: gốc 2 đạt · 32 hỏng; đã vá 34 · 0 (`bang_chung_do.txt`, `SỐ CA cong_cu/thu_VIQUA2.js: 34`).
- Hai lần sửa bài thử trước khi vá xong (đều do bài, không do code): B11c "đơn cũ qua_amount NULL" không dựng được — cột NOT NULL DEFAULT 0
  (nang_cap/061:20) → đổi thành xem theo mã bill; B9f `vi_qr` khi ví đủ tiền bị `CACH_KHONG_KHOP` (giuCho.js) → giữ hết rồi nạp thêm.
- `npm test -- --day-du`: PASS 170 · FAIL 0 · CẢNH BÁO 1 (cũ: packages.js:196). `thu_HOPDONG_KH.js` 146 · 0 (sau khi khối máy đọc `phien_ban` = 35).

### Chỗ vá → đột biến (`viec/VI-QUA-2/dot_bien.py`, đối chứng thu_VIQUA1 60·0, thu_VIQUA2 34·0 — 13/13 BẮT)
| Chỗ vá | Đột biến |
|---|---|
| donApp.js `bao.qua_chao_mung_dung_duoc` | BV-BAO-GIA |
| donApp.js quaDungDuoc — min với phần tài khoản giữ | VS-BAO-GIA-CA-QUA · VS-BAO-GIA-BO-TONG · VS-BAO-GIA-BO-KHA-DUNG |
| donApp.js quaDungDuoc — đơn thẻ / nạp | VS-BAO-GIA-THE-NAP |
| donApp.js quaDungDuoc — chỉ quà còn hạn | VS-BAO-GIA-HET-HAN |
| viKhach.js quaKhiTru (dùng chung ghiVi + báo giá) | VS-QUA-KHI-TRU (bài VIQUA2) · VS-QUA-KHI-TRU-GHIVI (bài VIQUA1 — chứng minh ghiVi gọi đúng hàm) |
| donApp.js traDon `tra_qua_chao_mung` | BV-TRA-DON · BV-TRA-DON-DOC · VS-TRA-DON-GIU-VI |
| donApp.js chiTietDon `tra_qua_chao_mung` | BV-CHI-TIET · VS-CHI-TIET-GIU-VI |

Tên đột biến: BV-BAO-GIA, VS-BAO-GIA-CA-QUA, VS-BAO-GIA-BO-TONG, VS-BAO-GIA-BO-KHA-DUNG, VS-BAO-GIA-THE-NAP, VS-BAO-GIA-HET-HAN, VS-QUA-KHI-TRU,
VS-QUA-KHI-TRU-GHIVI, BV-TRA-DON, BV-TRA-DON-DOC, VS-TRA-DON-GIU-VI, BV-CHI-TIET, VS-CHI-TIET-GIU-VI.
Không có đột biến cho `Math.max(0, khaDungVi)` trong quaDungDuoc: khả dụng âm chỉ xảy ra khi quà đã hết hạn (khongAm của ghiVi giữ số dư ≥ phần giữ),
lúc đó quaCuaKhach đã trả null → nhánh không với tới. Giữ để cùng hình với giuCho.taoPhien:99 (CHƯA KIỂM được bằng dữ liệu thật).

## Phát hiện
- Q4 (chat duyệt): `GET /don/:ma` của đơn QUẦY có trừ tài khoản mẹ → `tra_qua_chao_mung` gồm cả quà ví mẹ (cột `qua_amount` gộp — orders.js quaDon).
  Đã ghi ở "Ghi chú v35". Đơn App không có ví mẹ.
- Cảnh báo bộ kiểm có từ trước: packages.js:196 route GET có lệnh ghi — ngoài Phạm vi.

## Câu hỏi (đã được chat duyệt 05.12 — chi tiết ở ke_hoach.md mục 5 / 5b — chi tiết ở ke_hoach.md mục 5 / 5b)
- Q1 Thêm `server/routes/wallets.js` vào Phạm vi (1 dòng: `ghiVi` gọi `quaKhiTru` chung với báo giá)? Đề xuất: có. Không → phương án B (trong Phạm vi).
- Q2 A4 ghi "403" nhưng code trả 404 `KHONG_THAY_DON` có chủ ý (routes/kh/index.js:364). Đề xuất: giữ 404.
- Q3 Ví không đủ trả cả đơn → báo phần quà `vi_qr` sẽ giữ. Đề xuất: đúng vậy.
- Q4 Đơn quầy có ví mẹ: `qua_amount` gộp quà ví mẹ. Đề xuất: trả đúng cột như phiếu, ghi Phát hiện.
