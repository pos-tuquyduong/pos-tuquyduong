# KHOIPHUC-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/KHOIPHUC-1` · cây sạch lúc mở phiên.
- HEAD `40baf83` · FETCH_HEAD `40baf83` — bằng nhau, không kéo.
- `git log --oneline -3`:
  ```
  40baf83 PHIEU: KHOIPHUC-1 — bỏ bat_bien.js khỏi Phạm vi (chỉ gọi)
  5921e58 PHIEU: KHOIPHUC-1 — khôi phục sổ tiền từ file sao lưu vào máy trống (chờ duyệt kế hoạch)
  103cd90 Merge pull request #241 from pos-tuquyduong/viec/LAM-LAI-1
  ```
- Mốc phiếu (commit `PHIEU: KHOIPHUC-1` đầu tiên): `5921e58`.

## Đang ở
Phiên kế hoạch: bước 3 xong, dừng chờ duyệt. Chat duyệt `8139b05` (Q1 b, Q2–Q6 theo đề xuất). Phiên `tiep` (dưới): code + bài thử + diễn tập + đột biến
xong, soát độc lập vòng 1 KHÔNG ĐẠT → vòng sửa 1 xong → soát vòng 2 KHÔNG ĐẠT (chỉ lỗi nhẹ) → vòng sửa 2 xong → soát vòng 3.
Soát bảo mật: ĐẠT (0 lỗi). Gộp: SAU KENH-1b (Q2).

## Soát kế hoạch
Agent phụ chỉ đọc soát 4 câu (phạm vi · cách ngắn hơn · ca thiếu · đường song song): 10 điểm, đã đưa vào `ke_hoach.md` mục 11 (tệp phải là
sao lưu toàn bộ, việc đang chờ sống lại → Q6, khách đã xoá trên bảng tiền, 6 bài cũ đổi kết quả, chú thích cũ, PIN trước giao dịch).
Không theo một đề xuất: bỏ phép chỉ-đọc `kiemChiDoc` (lý do ở mục 11.9).

## Câu hỏi
Xem `ke_hoach.md` mục 9 (Q1–Q5) và cuối mục 11 (Q6) — mỗi câu có đề xuất của máy, chủ quán chỉ cần xác nhận hoặc chọn phương án khác.
→ ĐÃ TRẢ LỜI ở phiếu (chat duyệt `8139b05`). Phiên `tiep`: không có câu hỏi mới.

## Phát hiện
- Hai tên "I21" khác nghĩa: `viec/KENH-1/trang_thai.md` gọi I21 là quy tắc đối soát đơn sàn (chờ Q12); phiếu KHOIPHUC-1 gọi I21 là bất biến làm tròn
  (LAM-TRON-1). Trên nhánh này `cong_cu/gia_lap/bat_bien.js` chỉ có I1–I20 (không I10) — LAM-TRON-1 (bước 090) chưa vào main. Chat đặt tên khi ghép.
- `cong_cu/gia_lap/bat_bien.js:101-107` (I6) chưa cộng `pos_orders.san_tra` (đơn sàn) — đã biết ở KENH-1 Q12; với việc này nó thành điều kiện chặn (Q2).

## Phiên `tiep` 17.12 (sau khi chat duyệt kế hoạch)
### Bản chụp lúc mở phiên (bước 1)
- Nhánh `viec/KHOIPHUC-1` · cây sạch · kho NÔNG lúc mở (`--is-shallow-repository` = true) → bước 1.3 `git fetch -q --unshallow origin viec/KHOIPHUC-1`.
- HEAD `992d96f` · FETCH_HEAD `992d96f` — bằng nhau, không kéo.
- `git log --oneline -3`:
  ```
  992d96f GOP-KHOIPHUC-1: ghép origin/main (#241 LAM-LAI-1, #242 LAM-TRON-1a) cho máy làm tiếp
  8139b05 PHIEU: KHOIPHUC-1 — chat duyệt kế hoạch (Q1 b, Q2–Q6 theo đề xuất)
  62fefec Merge pull request #242 from pos-tuquyduong/viec/LAM-TRON-1
  ```
- Ghi chú: phiên dài, chạy qua một lần tóm tắt ngữ cảnh (không đổi model giữa phiên). Công cụ trí nhớ (`mcp__memory__*`) bị người gác chặn (CC-LA) — không dùng.

### Đã làm (theo bước)
1. **Bài thử trước** — `cong_cu/thu_KHOIPHUC1.js` (route sao lưu THẬT, kho tạm, máy A nhỏ đúng bất biến) chạy trên gốc: ĐỎ (bằng chứng ở `bang_chung_do.txt`).
2. **Máy chủ** — `server/utils/khoiPhuc.js` (vị từ `mayTrong`, `tomTat`, `khachXoaConSo`, `kiemSo`, `truocKhi`, `tenTrang`, `docMeta`), `server/utils/doiSoat.js`
   (`kiemChiDoc` tách khỏi `chiDoc`, `xepDong` dùng chung, `lechToanSo` — Đối soát và khôi phục cùng một hàm xếp nhóm), `server/routes/backup.js`
   (`trangTien`, `congSoTien`, `trangThieu`, `LUON_BO_SO_TIEN`, nhật ký `khoi_phuc_so_tien`, kết quả `so_sach`). Không bước nâng cấp (094 không cần).
3. **Bài cũ sửa** (hành vi chủ quán duyệt đổi — LUAT §6.8): `thu_SAOLUU2.js` C3/E1/E4 + ca mới C3b, `thu_KHO1.js` J2b + J2c, `thu_DONGY1.js` T6a + T6b — mỗi bài
   đặt máy "đang bán" (một đơn tạm) trước ca chặn cũ; ca mới (máy trống) ĐỎ trên gốc. `thu_P26b`, `thu_HANG1`, `thu_THONGBAOPOS1` (kế hoạch 11.4 dự đoán đổi)
   chạy trên code mới vẫn XANH — không sửa.
4. **Diễn tập** — `cong_cu/thu_KHOIPHUC1_dien_tap.js` (nghiệm thu 9): 4 lượt giả lập, mỗi lượt một cặp tiến trình A → tệp → B trống → khôi phục.
   Diễn tập lộ ra 2 lỗi thật (sửa, có ca ở bài nhanh): (a) trang mã Ahamove tên > 31 ký tự không được nhận ra lúc đọc lại → `tenTrang` (T11c, T1c);
   (b) máy mới luôn chạy bước 065 SAU ngày sao lưu → khôi phục đổi oan đơn vị hiện nguyên liệu mà chủ quán đã chọn → tệp tự mang bước 65 thì giữ y (T20, T20b).
5. **Màn Cài đặt › Sao lưu** — `Settings.jsx`: xem trước hiện khung "Tệp có sổ tiền" (ngày sao lưu, số đơn, đơn cuối, tổng ví, tổng điểm còn hạn, dặn PIN +
   xem lại việc đang chờ); nút "Khôi phục sổ tiền vào máy trống" mở ô PIN chủ quán (`HoiPin` dùng lại); xong thì báo số lệch cũ / cần xem. Build `client/dist`.
6. **Bộ kiểm** — `kiem_tra_truoc_khi_giao.js`: `thu_KHOIPHUC1.js` chạy mọi lần (MT_SACH), diễn tập chạy ở `--day-du` (MT_SACH, hạn mặc định 120 s;
   KHÔNG cờ cảnh báo gần hạn — phép C3f chỉ cho 3 bài, đã gỡ ở `9755d7b5`).

### Lệch so với kế hoạch
- Thêm `tenTrang` (lỗi Ahamove 31 ký tự) và sửa bước 65 — kế hoạch không có; cả hai do diễn tập lộ ra, đều trong `server/` (Phạm vi).
- Diễn tập: đơn App KH và chuyến giao Ahamove CHÈN SQL một dòng mỗi loại (giả lập chưa có khách App / Ahamove giả — kế hoạch §5); đường route thật
  của hai loại này → CHƯA KIỂM. Thêm gift card (route thật) + đòi có đơn trừ ví mẹ.
- Ba đột biến kế hoạch §8 hứa (BV-GIO-CU, VS-PIN-QUAN-LY, VS-KIEM-SO-SAU-COMMIT) và VS-K5-DOI-PIN thiếu tới vòng sửa 2 (người soát vòng 2 nêu) — đã thêm.
- Ca T5 "thiếu PIN" trả `PIN_CHU_QUAN_SAI` (đúng cổng `kiemPinChuQuan` hiện có), phiếu ghi "401/403 như cổng PIN" — giữ cổng có sẵn.

### Đột biến (`viec/KHOIPHUC-1/dot_bien.py`) — chỗ vá → đột biến
Bảng dưới là 44 tên tới vòng sửa 1; 15 tên thêm ở vòng sửa 2 ghi ở bảng "Vòng sửa 2" (tổng 59).
**Lần chạy sau vòng sửa 2 (HEAD 99d13d07): TỔNG 59 · BẮT 59 · SỐNG 0 · HỎNG 0 · LẠC 0**, có ĐỐI CHỨNG (bản chưa đột biến 58/0 và 25/0).
Tên thêm ở vòng 2: VS-TRONG-VI-AM, VS-PIN-QUAN-LY, VS-K5-DOI-PIN, VS-KIEM-SO-SAU-COMMIT, VS-K5-CAN-XEM-CHAN, VS-K5-TEP-CU-KE, BV-TONG-VI-QUA,
VS-TONG-VI-QUA-LUON-TRU, VS-XEM-TRUOC-KE-HOACH, BV-GIO-CU, VS-LUON-BO-MAY-NV, VS-LUON-BO-MAN-QUAY, VS-LUON-BO-MAN-MAY, VS-LUON-BO-TRAM-IN,
BV-XEM-TRUOC-KHACH-XOA (BV-KHACH-XOA đổi neo sang `traKhachLo`).
Lần chạy sau soát vòng 1 (HEAD afb8383f): **TỔNG 44 · BẮT 44 · SỐNG 0 · HỎNG 0 · LẠC 0**, có ĐỐI CHỨNG (bản chưa đột biến 50/0 và 25/0).
Lần trước (HEAD db37f2f6, 41 tên): BẮT 40 · SỐNG 1 (VS-TOM-TAT-DIEM-HET-HAN) — đã vá bài (điểm hết hạn trong A).

| Chỗ vá | Đột biến |
|---|---|
| `khoiPhuc.js` `mayTrong` — một vị từ máy trống | BV-TRONG, VS-TRONG-BO-DON, VS-TRONG-BO-SO-VI, VS-TRONG-BO-DIEM, VS-TRONG-BO-VOUCHER, VS-TRONG-BO-GOI, VS-TRONG-BO-THE, VS-TRONG-BO-GIFT, VS-TRONG-BO-SO-DU, VS-K5-VI-RONG-LA-CO |
| `backup.js` đo trong giao dịch (`truocKhi`) | VS-TRONG-NGOAI-GD, VS-TRONG-KET-NOI-NGOAI |
| `backup.js` `congSoTien` (máy trống → tệp đủ → PIN) | VS-TRONG-HOI-PIN-TRUOC, BV-PIN, VS-K5-XEM-TRUOC-DOI-PIN, BV-TEP-DU |
| `backup.js` `trangThieu` | VS-TEP-DU-MOT-BANG, VS-TEP-DU-BO-TRANG |
| `khoiPhuc.js` `kiemSo` + `doiSoat.js` `lechToanSo` / `xepDong` | BV-KIEM-SO, VS-KIEM-SO-NGOAI-GD, VS-KIEM-SO-BO-I4, VS-K5-LECH-CU-CHAN, VS-XEP-NHOM-TOAN-DO |
| `khoiPhuc.js` `tomTat` + `backup.js` `tom_tat` | BV-TOM-TAT, VS-TOM-TAT-DIEM-HET-HAN, VS-TOM-TAT-VI |
| `backup.js` `LUON_BO_SO_TIEN` + tin ưu đãi | BV-LUON-BO, VS-LUON-BO-PIN, VS-LUON-BO-THIET-BI, VS-LUON-BO-LENH-IN, VS-TIN-KM-SO-TIEN, VS-DIEN-TAP-CHEP-TIN-KM, VS-DIEN-TAP-BO-TRANG-DIEM |
| `backup.js` chặn khách đã xoá (`khachXoaConSo`) | BV-KHACH-XOA |
| `backup.js` nhật ký `khoi_phuc_so_tien` | BV-NHAT-KY, VS-NHAT-KY-DONG-CU, VS-NHAT-KY-KHONG-LECH |
| `tenTrang` (31 ký tự) + `trangTien` | BV-TEN-TRANG-CHAN, BV-TEN-TRANG-DOC, VS-K5-DANH-MUC-THANH-TIEN |
| `backup.js` tệp mang bước 65 | BV-QUA-065, VS-QUA-065-LUON-BO, VS-QUA-065-MOI-BUOC, BV-QUA-065-DIEN-TAP |

## Hướng dẫn 5 bước cho chủ quán — dựng lại sổ tiền từ tệp sao lưu đêm (Cài đặt › Sao lưu)
Chỉ dùng khi kho dữ liệu chính (Turso) hỏng hẳn và quán đã có một máy chủ MỚI, TRỐNG (chưa bán đơn nào). Máy đang bán thì nút này luôn từ chối.
1. **Lấy tệp.** Mở Google Drive, thư mục `TQD-SAO-LUU/POS`, tải tệp đêm MỚI NHẤT (`POS-backup-<ngày>.xlsx`). Phải là tệp "Sao lưu toàn bộ" — tệp xuất
   một bảng sẽ bị từ chối ("tệp không đủ").
2. **Chuẩn bị máy mới.** Đăng nhập tài khoản chủ quán, vào Cài đặt › PIN chủ quán đặt PIN (máy mới chưa có PIN; PIN cũ KHÔNG đi theo tệp).
   Chưa bán, chưa nạp ví, chưa tạo đơn, CHƯA NHẬP KHO trên máy mới (máy đã có kho thì các trang kho của tệp bị bỏ qua — sổ làm lại / hao hụt không về).
3. **Xem trước.** Cài đặt › thẻ "Sao lưu & Khôi phục (Excel)" › ô "Khôi phục từ file Excel" → chọn tệp. Màn hiện khung "Tệp có sổ tiền": ngày sao lưu, số đơn, ngày đơn cuối, tổng tiền ví
   (số khách dùng được — không tính quà chào mừng đã hết hạn), tổng điểm còn hạn. Đối chiếu với điều bạn nhớ (đơn cuối có đúng hôm qua không). Sai tệp → bấm Huỷ, chưa có gì được ghi.
4. **Khôi phục.** Bấm "Khôi phục sổ tiền vào máy trống" → gõ PIN chủ quán → chờ. Thời gian trên Turso CHƯA ĐO (mỗi dòng tệp là một lệnh ghi; màn chờ
   tối đa 5 phút). Màn báo hết giờ / lỗi mạng → bấm khôi phục lại MỘT lần: lần trước đã xong thì máy báo "Máy đang có dữ liệu…" (không chép hai lần),
   chưa xong thì chạy lại từ đầu. Kết quả:
   - Thành công: báo số dòng từng trang; nếu có "chỗ lệch cũ / cần xem" thì ghi rõ số — xem ở Đối soát. Nhật ký Cài đặt có một dòng
     "Khôi phục sổ tiền từ tệp … (ngày đơn cuối …)".
   - Bị từ chối (máy đang có dữ liệu · tệp không đủ trang · dòng hỏng ở trang X dòng Y · sổ lệch ở bất biến Z): KHÔNG có gì được ghi, máy vẫn trống —
     chụp màn hình lời báo gửi chat.
5. **Sau khi xong (trước khi mở bán):** (a) mở **Cần duyệt** xem lại việc đang chờ trong tệp (yêu cầu hoàn, làm lại chờ duyệt…) — đó là việc của hôm qua,
   xem kỹ trước khi duyệt; (b) mở **Đối soát** nếu có lệch cũ / cần xem; (c) tạo lại tài khoản nhân viên (tệp không mang mật khẩu), ghép lại màn khách,
   trạm in, máy nhận thông báo (tệp không mang khoá máy cũ); App KH tự đăng ký nhận thông báo lại; khách App đăng nhập bằng mật khẩu phải đặt
   lại mật khẩu bằng mã (tệp không mang mật khẩu App) — báo trước cho khách quen; (d) sổ là sổ LÚC SAO LƯU: việc xảy ra sau giờ sao lưu
   (đơn bán, nạp ví, khách tự xoá tài khoản…) không có trong tệp — khách đã xoá tài khoản sau giờ đó sẽ thấy tài khoản cũ quay lại; khách đổi / xoá mật khẩu
   App sau giờ đó thì phiên App cũ (trước lần đổi) dùng lại được tới khi hết hạn; ghi tay rồi xử lý lại.
Gợi ý: diễn tập một lần trên Replit (kho thử) với tệp đêm thật trước khi cần đến.

## Soát độc lập — vòng 1 (`/ra-soat`, HEAD 9a5f3fef / db37f2f6, nguyên văn báo cáo agent)
```
KHÔNG ĐẠT

Tóm tắt: code đường khôi phục sổ tiền chạy đúng. Mình đã chạy lại `thu_KHOIPHUC1` được 48/48, diễn tập được 24/24, và năm bài cũ còn mong mã `KHOI_PHUC_TRANG_TIEN_BI_CHAN` vẫn xanh: P26b 104, HANG1 145, THONGBAOPOS1 92, THONGBAO1 138, XOATK1 111. Nhưng có 3 đột biến SỐNG (bài thử không bắt được), bằng chứng đỏ đã cũ so với bài thử ở HEAD, và nghiệm thu 9 còn thiếu (đơn App / giao, hướng dẫn 5 bước).

LỖI TÌM ĐƯỢC:
1. `server/routes/backup.js:616` · `cong_cu/thu_KHOIPHUC1.js:331-338` (T9, T10) — **NẶNG (khoá đường tiền thiếu)** — K3. Phiếu đòi đột biến "đo trống ngoài giao dịch". `dot_bien.py` VS-TRONG-NGOAI-GD chỉ gỡ hẳn `truocKhi` (`truocKhi: false ?`). Mình chạy thêm đột biến đổi `mayTrong(tx.query)` thành `mayTrong(query)` trong `truocKhi`, tức đo bằng kết nối ngoài, trước câu BEGIN lười: **SỐNG, bài xanh trọn**.
   - T10 không phân biệt được hai cách, vì đơn chen vào TRƯỚC `beginTransaction`, nên `query` ngoài vẫn thấy.
   - T9 chỉ bắt được khi thời gian khớp (đua).
   - Nghĩa là tính chất "đo dưới khoá ghi" của nghiệm thu 1 chưa được khoá. Cần một ca chen câu ghi GIỮA phép đo trong `truocKhi` và câu ghi đầu tiên, hoặc dựa vào khoá ghi.
2. `server/utils/khoiPhuc.js:45` · ca T12 (`thu_KHOIPHUC1.js:250-254`) — NHẸ (số hiển thị, không ghi tiền) — K3. Mình chạy `python3 viec/KHOIPHUC-1/dot_bien.py VS-TOM-TAT-DIEM-HET-HAN` → **SỐNG**. Lý do: máy A trong bài chỉ có một dòng điểm, `expires_at` NULL (`thu_KHOIPHUC1.js:107`), nên "tổng điểm còn hạn 3" không phân biệt được điểm hết hạn. Cần thêm một dòng điểm đã hết hạn vào A; số tính tay vẫn là 3.
3. `server/routes/backup.js:322-326` (BANG_TIN_KM trong chế độ sổ tiền) — NHẸ (code đúng, khoá thiếu) — K3/K4. Mình chạy đột biến `!soTien && BANG_TIN_KM...` (chế độ sổ tiền chép lại tin ưu đãi) → **SỐNG**.
   - Kế hoạch §11.5 hứa "T13 mở rộng: chế độ sổ tiền vẫn bỏ trang tin ưu đãi". T13 (`thu_KHOIPHUC1.js:285-287`) chỉ kiểm PIN, Máy nhận thông báo, Lệnh in.
   - Diễn tập để `TIN_KM_KHONG_KHOI_PHUC` trong `BO_DUOC` (`dien_tap.js:23`): chỉ cho phép bỏ, không đòi phải bỏ.
   - Vế "tin ưu đãi hẹn giờ" của nghiệm thu 6 chưa có bằng chứng.
4. `viec/KHOIPHUC-1/bang_chung_do.txt:7` — NHẸ (giao nhận) — K1/K7.
   - Bằng chứng ghi "SỐ CA thu_KHOIPHUC1.js: 47", nhưng HEAD có 48 ca (mình chạy: 48 đạt). Commit bằng chứng `6ac37612` (11:05) đứng TRƯỚC `e0783f60` (thêm T20b, 11:08).
   - Bài diễn tập cũng đổi sau bằng chứng ở 3 commit: `f4e4f168`, `0bb1780e`, `222fb571`.
   - Phải chạy lại trên gốc và ghi lại SỐ CA, nếu không cổng A16 sẽ đỏ.
5. `cong_cu/thu_KHOIPHUC1_dien_tap.js:114,159` — nghiệm thu 9 thiếu — K3/K5.
   - Phiếu đòi diễn tập có "đơn quầy / App / giao / sàn…". Chỉ đơn sàn được chủ quán miễn (Q2). Đơn App KH và đơn giao Ahamove lại bị tự ghi "CHƯA KIỂM", trong khi kế hoạch §5 hứa "route đòi dịch vụ ngoài thì chèn SQL và ghi rõ".
   - Phép chốt phủ (`dien_tap.js:114`) chỉ đòi đơn / sổ ví / điểm (+ làm tròn, làm lại, gift, ví mẹ ở lượt 1). Kế hoạch §5 hứa đòi thêm gói, voucher, ví, đơn App, giao: diễn tập có thể "đạt" khi các trang đó rỗng.
6. `viec/KHOIPHUC-1/trang_thai.md` — nghiệm thu 9 thiếu. Chưa có "hướng dẫn 5 bước cho chủ quán (Cài đặt › Sao lưu)", kể cả câu dặn Q6 "xem lại việc đang chờ trước khi duyệt". File vẫn ở trạng thái "chờ duyệt kế hoạch". Có thể phiên chính định ghi ở cuối, nhưng lúc soát thì chưa có.

NGHI NGỜ:
- **Kiểm sổ chưa phủ hết nhóm ĐỎ của màn Đối soát.** `server/utils/doiSoat.js:488-500` (`lechToanSo`) chỉ chạy `BAT_BIEN` I1–I21. Màn Đối soát (`doiSoat.js:522-530`) xếp ĐỎ thêm từ D1 (nhận mã / điểm hai lần), CK, XNT, DC, DEN. Q1 = b ghi "chỉ chặn nhóm ĐỎ NHƯ MÀN ĐỐI SOÁT": tệp mà màn Đối soát hiện ĐỎ ở D1 / CK vẫn khôi phục được, và kết quả trả `so_sach.do = 0`. Phiếu nghiệm thu 4 chỉ ghi "bất biến của giả lập" nên chưa kết luận là lỗi — chủ quán nên xác nhận. Các phép này đã nhận `q` (`phep(chiDoc)`), thêm vào được nếu chúng không chạy `Promise.all`.
- **Vị từ `mayTrong` (`khoiPhuc.js:25-30`) không đếm một số bảng tiền.** Không đếm sổ két `pos_doi_soat_ghi`, `pos_discount_codes`, `pos_payos_su_kien`, `pos_hoan_tien_mat`. Máy B có két đầu ca / mã chiết khấu mà chưa có đơn thì vẫn "trống", và các bảng đó bị xoá rồi chép đè bằng tệp. Đúng chữ phiếu + Q4, nhưng nên báo chủ quán.
- **Trang tiền bị làm rỗng vẫn lọt qua kiểm "tệp đủ".** Trang có nhưng rỗng (sửa tay) qua được `trangThieu` (`backup.js:278-283`), rồi `lapKeHoach` bỏ qua với `TRANG_TRONG` (`khoiPhuc.js:91`). Đây đúng là lỗ mà T18b nhắm (sổ thiếu nửa), chỉ là dạng "làm rỗng" thay vì "xoá trang". Chỉ chủ quán + PIN làm được nên rủi ro thấp.
- **Hai vị từ khác nguồn cho cùng một khái niệm "khách đã xoá".** `khachXoaConSo` đọc nhật ký xoá của TỆP, `thieuTrangKhach` đọc của MÁY (B trống nên trả null). Tệp sửa tay bỏ dòng khách đã xoá khỏi trang Khách hàng mà vẫn giữ SĐT thật ở bảng tiền thì không bị chặn, và `chayLaiAnDanh` không ẩn danh (`xoaTaiKhoan.js:302-305`: `kh` null). Dữ liệu khách, nhưng cần tệp sửa tay.
- **Khách xoá tài khoản SAU giờ sao lưu sẽ sống lại ở máy B** (`phien_so` cũ, token cũ hợp lệ lại). Đây là bản chất "máy mới = sổ lúc sao lưu", nhưng đụng dữ liệu khách — nên có câu trong hướng dẫn 5 bước / ghi Phát hiện.
- **Kho bị bỏ qua lặng lẽ nếu B đã có kho.** Ở chế độ sổ tiền, nếu B đã có dữ liệu kho thì mọi trang `kho_*`, kể cả `kho_lam_lai*` (sổ tiền), bị bỏ qua với `KHO_CO_DU_LIEU` (`khoiPhuc.js:81-85`), còn đơn vẫn chép. Không có ca nào cho tình huống này.
- **Tên tệp trong nhật ký có thể bị lỗi chữ.** `tenTep` (`backup.js:463`) dùng `originalname` của multer: tên tệp tiếng Việt có thể ra mojibake (latin1). Lỗi nhẹ.

NGHIỆM THU: 5/9 đủ bằng chứng (2, 3, 4, 7, 8) · thiếu một vế: 1 (đo dưới khoá ghi — lỗi 1), 5 (điểm còn hạn — lỗi 2), 6 (tin ưu đãi ở chế độ sổ tiền — lỗi 3) · thiếu: 9 (đơn App / giao, phép chốt phủ gói / voucher, hướng dẫn 5 bước — lỗi 5, 6). Bằng chứng từng mục:
- 1: T2, T3a–h, T8, T9, T10, T11b — `thu_KHOIPHUC1.js:176-226, 316-338`.
- 2: T4, T4b, T4c, T5, T5b; `thu_KHO1` J2c (chưa đặt PIN); SAOLUU2 E4 (nhân viên xem trước).
- 3: T6b, T6c.
- 4: T6, T6d, T1b, T1d.
- 5: T12 (vế điểm còn hạn chưa khoá).
- 6: T13, T13b, T13c, T14, T14b, T15, T19 (vế tin ưu đãi chưa có).
- 7: T16; diff `server/routes/kh/` rỗng.
- 8: T17, T6d.
- 9: diễn tập 24/24 nhưng thiếu như trên.

Đáp từng mục soát:
- 1 K3: bài nhanh đỏ trên gốc (12·35 — đỏ đúng chỗ, không do marker). Diễn tập trên gốc chỉ SẬP (`lechToanSo is not a function`), không phải đỏ thật. Ba đột biến SỐNG như trên.
- 2 K4: `tenTrang` đã đủ 6 chỗ — `khoiPhuc.js:78`, `backup.js:272, 281, 381, 502, 603`. Không còn `t.label ===` hay `label.substring(0,31)` trong `server/` / `cong_cu/`. `_Metadata` chỉ đọc qua `docMeta` (`khoiPhuc.js:16`, `backup.js:279, 588`). Cổng ghi từ tệp chỉ có `/preview-restore` + `/restore`; `nd/nhap-toan-bo` là bảng `nd_*`, `choKhoiPhuc` là cửa khác. Năm bài cũ chưa sửa (P26b, HANG1, THONGBAOPOS1, THONGBAO1, XOATK1) vẫn xanh.
- 3 K5: chạy lại xanh — tệp danh mục trên máy đang bán (T11), ví số dư 0 (T1), tệp GIO-VN-1 cũ (T7), tệp trước bước 065 (T20b), lệch cũ (T6d). Không thấy chặn oan.
- 5 đường tiền: kiểm sổ chạy trên `tx.query`. `database.js:1771` dùng closure nên `tx.query` tách rời vẫn chạy; VS-KIEM-SO-NGOAI-GD bị bắt. Không có trường tiền nào lấy từ client.
- 6 P1: `Settings.jsx` và `dist` cùng commit `4f5cace3`; chuỗi mới có trong `index-DjK4cNQs.js`.

ĐƠN GIẢN:
- `server/routes/backup.js` (653 dòng, kế hoạch §4 hứa "+20, chỉ nối") đang chứa quy tắc nghiệp vụ: `LUON_BO_SO_TIEN`, `trangThieu`, `congSoTien`, nhánh `sauKhi` sổ tiền, luật 065. Theo LUAT §3, route chỉ nhận / kiểm quyền / gọi hàm → nên dời vào `khoiPhuc.js`.
- Tính năng tiền mới không kèm quy tắc đối soát riêng. Màn Đối soát không ghi mốc "sổ dựng lại từ tệp ngày X"; mốc này chỉ nằm ở nhật ký Cài đặt.

CHƯA SOÁT ĐƯỢC:
- Thời gian thật trên Turso: chép cả sổ, mỗi dòng một câu, cộng ~20 bất biến, giữ khoá ghi trong MỘT giao dịch tương tác — có thể quá hạn giao dịch / hạn màn (`HAN_QUAY.SAO_LUU_MS`).
- Diễn tập dưới hạn 120 s của `--day-du` khi máy bận (mình chạy được, không đo giờ).
- Chưa chạy `npm test` và `--day-du` toàn bộ, chưa so băm `dist`.
- Giao diện ô PIN chồng lên modal khôi phục.
- Tệp đã qua Google Sheets / Excel lưu lại: mất số 0 đầu SĐT — có lẽ sẽ bị kiểm sổ chặn, chưa thử.
- Bộ đột biến đầy đủ của phiên chính: mình chỉ chạy 2 tên của `dot_bien.py` + 3 đột biến tự thêm (trong thư mục tạm `/tmp/claude-0/s/222519452565/scratchpad/dot_them.py`).

BÀI HỌC:
- KHOÁ: đột biến "đo bằng kết nối ngoài NGAY trong móc giao dịch" (không chỉ gỡ móc) cho mọi vị từ phải "đo dưới khoá ghi". Ca chặn phải chen câu ghi SAU phép đo nhưng TRƯỚC câu ghi đầu tiên, không chen trước BEGIN.
- KHOÁ: ca tóm tắt / tổng có điều kiện lọc phải có dữ liệu bị lọc ra (điểm hết hạn) — K3 "số chọn không che lỗi".
- KHOÁ: phép chốt phủ diễn tập phải đòi ĐỦ danh sách bảng kế hoạch đã hứa. "Cho phép bỏ" (BO_DUOC) khác "đòi phải bỏ" — trang luôn-bỏ cần ca đòi `skipped`.
- NGUYÊN TẮC (K1/K7): đổi bài thử sau commit bằng chứng → chạy lại gốc + sửa SỐ CA trong cùng đợt (A16), kể cả ca K5 thêm muộn.
- NGUYÊN TẮC (K4): "như màn X" trong câu trả lời của chủ quán → liệt kê MỌI nguồn của nhóm đó ở màn X (bất biến + phép phụ D1 / CK / DC), không chỉ hàm xếp nhóm.
```

### Vòng sửa 1 (theo báo cáo soát vòng 1)
| Lỗi soát | Xử lý | Bằng chứng |
|---|---|---|
| 1 NẶNG — đo "máy trống" qua kết nối ngoài sau BEGIN lười không bị bắt | Ca T10b: móc chen một đơn ngay sau MỌI lần đo máy trống qua kết nối ngoài kể từ lúc mở giao dịch ghi; đòi 200 + đúng 3 đơn + không có lần đo ngoài nào. Code giữ nguyên (đúng: `mayTrong(tx.query)` là câu đầu giao dịch) | đột biến VS-TRONG-KET-NOI-NGOAI (đúng đột biến người soát dựng) |
| 2 — điểm hết hạn không có trong A | A thêm một dòng điểm 5 đã hết hạn (không đơn); T12 vẫn đòi 3 (tính tay) | VS-TOM-TAT-DIEM-HET-HAN (vòng trước SỐNG) |
| 3 — chế độ sổ tiền bỏ tin ưu đãi chưa khoá | Ca T13d (bài nhanh) + diễn tập đòi trang luôn bỏ (gắn máy, `tb_km_*`, nhân viên) KHÔNG được chép (chiều "đòi phải bỏ") | VS-TIN-KM-SO-TIEN, VS-DIEN-TAP-CHEP-TIN-KM |
| 4 — bằng chứng cũ so với bài ở HEAD | Chạy lại cả hai bài trên gốc 992d96f + trên HEAD, ghi lại SỐ CA (50 · 25) | `bang_chung_do.txt` |
| 5 — diễn tập thiếu đơn App / giao, phép phủ lỏng | Lượt 1 chèn SQL một đơn App (`pos_don_app`) + một chuyến giao (`pos_giao_chuyen`) — kế hoạch §5; ca mới "4 lượt gộp phủ đủ loại" đòi 13 loại > 0 (đơn, sổ ví, ví, ví mẹ, điểm, gói, thẻ, voucher, gift, làm tròn, làm lại, App, giao) | diễn tập 25 ca |
| 6 — thiếu hướng dẫn 5 bước | Ghi ở mục "Hướng dẫn 5 bước" (kèm Q6 + khách xoá sau giờ sao lưu + chưa nhập kho) | trang_thai |
| NGHI NGỜ | Ghi Phát hiện (dưới) — không sửa: ngoài chữ phiếu / Q4, hoặc cần chủ quán quyết | — |
| ĐƠN GIẢN — dời luật ra khỏi `backup.js` | KHÔNG dời: `trangTien` / `trangThieu` / `LUON_BO_SO_TIEN` cần `BACKUP_TABLES` + `BANG_KHONG_KHOI_PHUC` (định nghĩa trong `backup.js`, `khoiPhuc.js` đã được `backup.js` nạp → dời là vòng nạp); `congSoTien` trả `res` (việc của route). Ghi Phát hiện cho đợt tách sau khai trương. **SỬA ở vòng 2:** lý do "vòng nạp" SAI — `lapKeHoach(wb, bangSaoLuu)` đã nhận danh sách qua tham số, dời được (xem vòng sửa 2) | — |
| (bộ kiểm --day-du) C3f đỏ | Diễn tập đăng ký với cờ gần hạn — chỉ 3 bài được bật. Bỏ cờ (K8: lỗi ở mã của mình, phép kiểm đúng) | `9755d7b5` |


## Soát độc lập — vòng 2 (`/ra-soat`, HEAD 9d5edae4, nguyên văn báo cáo agent)
```
KHÔNG ĐẠT — chỉ còn lỗi NHẸ, theo LUAT §6.5 làm được vòng sửa ngay

Tóm tắt: 6 lỗi của vòng 1 đã sửa thật. Mình chạy lại 3 đột biến người soát vòng 1 dựng: cả 3 đều BẮT (đối chứng 50/0). Bài nhanh 50/50, diễn tập 25/25, `npm test` PASS 232 · FAIL 0 · CẢNH BÁO 2. Mình không thấy lỗi nào trong code đường tiền / bảo mật. Nhưng mình tự dựng 9 đột biến mới thì **8 SỐNG**: vài vế đã hứa trong nghiệm thu 6 và Q1 = b chưa có khoá, và trong hồ sơ còn mấy câu sai so với code.

**Kiểm từng lỗi vòng 1**
- Lỗi 1 (T10b): đã sửa. `python3 viec/KHOIPHUC-1/dot_bien.py VS-TRONG-KET-NOI-NGOAI` → BẮT ở T10b.
  - Code đúng: `khoiPhuc.js:108` gọi `truocKhi` làm câu đầu. Giao dịch là BEGIN IMMEDIATE lười (`database.js:1752-1767`).
  - T10b (`thu_KHOIPHUC1.js:349-362`) chen câu ghi sau phép đo ngoài và sau lúc mở giao dịch — đúng chỗ cần chen.
- Lỗi 2: đã sửa. A có thêm dòng điểm hết hạn (`thu_KHOIPHUC1.js:128-129`). VS-TOM-TAT-DIEM-HET-HAN → BẮT.
- Lỗi 3: đã sửa. Có T13d (`:304-306`) và chiều "trang luôn bỏ không được chép" (`dien_tap.js:119-121`). VS-TIN-KM-SO-TIEN → BẮT.
- Lỗi 4: đã sửa. `bang_chung_do.txt` ghi SỐ CA 50 / 25 khớp HEAD. Sau afb8383f không còn commit nào đổi code hay bài thử.
- Lỗi 5: đã sửa. Đơn App và chuyến giao được chèn SQL (`dien_tap.js:59-61`); ca phủ 13 loại (`:165-171`) mình chạy ra ✓.
- Lỗi 6: đã sửa. Hướng dẫn 5 bước ở `trang_thai.md:82-97`.
- Mục "ĐƠN GIẢN — quy tắc đối soát cho tính năng tiền mới" của vòng 1: **chưa xử lý, cũng chưa ghi Phát hiện** (xem lỗi 9).

**LỖI TÌM ĐƯỢC**

1. `server/routes/backup.js:268` (`LUON_BO_SO_TIEN`) — NHẸ: code đúng, chỉ thiếu khoá — K3.
   - Ba ca T13 / T13b / diễn tập chỉ khoá 3 trong 7 bảng luôn bỏ: PIN, `tb_thiet_bi`, `pos_lenh_in`.
   - Mình gỡ từng bảng `nv_tb_may`, `pos_man_khach_quay`, `pos_man_khach_may`, `pos_tram_in` khỏi danh sách → **SỐNG cả 4, ở cả bài nhanh (50/0) lẫn diễn tập (25/0)**.
   - Lý do: máy A không có dòng nào ở các bảng đó (`thu_KHOIPHUC1.js:131-139`; giả lập cũng không có), nên trang bị bỏ vì TRANG_TRONG.
   - Cần lưu ý `pos_man_khach_may` xuất CẢ khoá băm ghép màn (`backup.js:141` không có `boCot`). Mất mục này khỏi danh sách = màn khách đã ghép / đã thu hồi của máy cũ sống lại ở máy mới. Đây là vế "thiết bị" của nghiệm thu 6.
   - Sửa: thêm vào A một dòng ở mỗi bảng, ca đòi `skipped GAN_VOI_MAY_CU` + B giữ y của mình, kèm 4 đột biến VS-LUON-BO-*.

2. `server/utils/khoiPhuc.js:55` · `thu_KHOIPHUC1.js:391-403` — NHẸ (nếu hỏng là chặn oan đường cứu hộ, không ghi sai tiền) — K3/K5.
   - Q1 = b hứa hai luồng không bị chặn: LỆCH CŨ **và** CẦN XEM. Chỉ LỆCH CŨ có ca (T6d).
   - Đột biến `if (so.do.length || so.can_xem.length) throw` → **SỐNG** ở cả hai bài.
   - Cần một ca CẦN XEM (I12–I14 có ngày, sau mốc) → 200, so_sach.can_xem > 0, nhật ký ghi "cần xem 1".

3. `server/routes/backup.js:540` (kế hoạch của xem trước) — NHẸ — K3/K4.
   - Đột biến `lapKeHoachBoKhoa(wb, { soTien: false })` ở xem trước → **SỐNG**.
   - T12 chỉ so `tom_tat`, không so `preview[].status`. Xem trước có thể báo "PIN chủ quán / Lệnh in sẽ khôi phục" trong khi khôi phục bỏ.
   - Cùng khuôn: xem trước không chạy `khachXoaConSo` (`backup.js:572`). Tệp sửa tay vẫn xem trước 200, đến lúc khôi phục mới 400.

4. `server/routes/backup.js:281` (`ke.includes(t.name)`) — NHẸ — K3/K5.
   - Luồng hợp lệ "tệp ghi bằng code cũ, chưa kê bảng tiền mới" không có ca. Đột biến bỏ vế `ke.includes` → **SỐNG**.
   - Thêm một ca: `_Metadata` không kê một bảng tiền, trang đó vắng → không bị KHOI_PHUC_TEP_KHONG_DU.

5. `server/utils/khoiPhuc.js:26` (`balance <> 0`) — NHẸ — K3 (ngưỡng chỉ có ca phía trên).
   - T3b chỉ thử số dư +1000. Đột biến `balance > 0` → **SỐNG**.
   - Thực tế ví âm thì đã có dòng sổ ví nên vế sổ ví chặn thay, rủi ro thấp. Thêm ca số dư −1000 là đủ.

6. `server/utils/khoiPhuc.js:40` (`tong_vi` = Σ balance) — NHẸ (chỉ là số hiển thị) — K4, cùng khuôn lỗi 2 vòng 1 (lọc theo hạn).
   - Ví có quà chào mừng đã hết hạn nhưng chưa chốt vẫn tính vào "Tổng ví".
   - Số dư khách thấy thì trừ phần này (`wallets.js:78-80`, `viKhach.js:52` `quaConHan`).
   - Sửa: dùng lại `quaConHan`, kèm ca có quà hết hạn.

7. `server/utils/khoiPhuc.js:73-74` (`khoTrong` đo ngoài giao dịch, trước lúc khôi phục) — NHẸ, khuôn có từ KHO-1 — K4.
   - Đây đúng là khuôn lỗi 1 (đo trước, ghi sau). Nay nó quyết định cả `kho_lam_lai` / `kho_lam_lai_dong`, là sổ tiền thuộc `BANG_TIEN_CHEP`.
   - Có phiếu kho chen vào giữa lúc lập kế hoạch và lúc ghi → khôi phục xoá mất phiếu đó.
   - Ít nhất ghi Phát hiện. Phát hiện hiện tại chỉ ghi "máy đã có kho".

8. Hồ sơ / chú thích sai với code — NHẸ — K1 (TU-CHAY-6) / K4:
   - `trang_thai.md:57` ghi diễn tập "hạn 120 s, cảnh báo gần hạn". Nhưng `kiem_tra_truoc_khi_giao.js:1148` gọi `chayBaiThat(..., MT_SACH)` với `canhGan` mặc định false, và cờ đã bị gỡ ở 9755d7b5. Chính bảng vòng sửa (`trang_thai.md:184`) cũng ghi đã bỏ cờ.
   - `trang_thai.md:61` "đơn App KH và đơn giao Ahamove không có" — đã cũ, nay có chèn SQL (`dien_tap.js:59-61`).
   - `trang_thai.md:90` "tệp lớn có thể mất vài chục giây" — không ai đo. Mỗi dòng là một câu (`khoiPhuc.js:118`), mỗi câu có hạn 15 s (`database.js:1613`), màn chờ 300 s (`api.js:96`).
   - Bảng vòng sửa ghi "dời là vòng nạp". Không đúng: `lapKeHoach(wb, bangSaoLuu)` (`khoiPhuc.js:71`) đã nhận danh sách bảng qua tham số, nên `trangThieu` / `LUON_BO` dời được theo cùng cách.
   - Chú thích "KHÔNG khôi phục" nay sai ở chế độ sổ tiền: `backup.js:78, 83, 84, 87, 90, 145, 146, 187`, đầu danh sách `backup.js:231` ("KHÔNG khôi phục bằng file (chặn 400)"), và `nang_cap/046_xoa_tai_khoan.js:4`. Kế hoạch §11.6 chỉ sửa 3 chỗ.
   - `dien_tap.js:57-58` ghi "gắn đơn vãng lai vừa bán", nhưng dòng `pos_don_app` (`:59`) có `phien_id` NULL, không gắn đơn nào.
   - Đột biến kế hoạch §8 hứa (BV-GIO-CU, VS-PIN-QUAN-LY, VS-KIEM-SO-SAU-COMMIT) không có trong `dot_bien.py`, và mục "Lệch so với kế hoạch" không nhắc.

9. LUAT §5 "Tính năng tiền mới phải kèm quy tắc đối soát" — NHẸ (thuộc định hướng, không phải lỗi chạy).
   - Vòng 1 đã nêu, nhưng vòng sửa không xử lý và không ghi Phát hiện.
   - Màn Đối soát không có mốc "sổ dựng lại từ tệp ngày X"; mốc này chỉ nằm ở nhật ký Cài đặt.

10. Hướng dẫn 5 bước (`trang_thai.md:82-97`) thiếu một ý — NHẸ.
    - Tệp không mang mật khẩu App của khách (`backup.js:62` `boCot: ['mat_khau_bam']`). Sau khôi phục, mọi khách App phải đặt lại mật khẩu bằng mã.
    - Bước 5c chỉ nhắc tài khoản nhân viên. Nghiệm thu 7 hứa "App đọc như thường", nên cần một câu dặn.

**NGHI NGỜ**
- `khachXoaConSo` (đọc tệp) và `thieuTrangKhach` (đọc máy) là hai vị từ "khách đã xoá". Tệp bị xoá trang Khách hàng mà vẫn giữ SĐT ở bảng tiền thì lọt. Đã có ở Phát hiện; cần tệp sửa tay + PIN.
- Trang tiền bị làm rỗng, hoặc `_Metadata.tables` bị sửa tay bỏ tên bảng → qua được "tệp đủ" (`backup.js:278-283`). Kiểm sổ chỉ bắt được nếu có bất biến liên quan.
- `tomTat.ngay_don_cuoi` lấy từ dòng tệp chưa đổi giờ. Với tệp cũ trước GIO-VN-1, nhật ký sẽ ghi giờ UTC có đuôi Z (`khoiPhuc.js:39`, nhật ký ở `backup.js:621`).
- Khách đăng xuất hay đổi phiên sau giờ sao lưu: `phien_so` quay về số trong tệp, token cũ có thể sống lại. Cùng bản chất "sổ lúc sao lưu"; hướng dẫn mới nói tới khách xoá tài khoản.
- Q2: việc này phải gộp SAU KENH-1b (I6 + san_tra). Chưa thấy ghi rõ ràng buộc thứ tự gộp trong trang_thai cho chat.

**NGHIỆM THU: 8/9 mục có bằng chứng · thiếu một vế ở mục 6**
1. Có: T2, T3a–h, T8, T9, T10, T10b, T11b, T12b; lời báo `LOI_MAY_CO` (`khoiPhuc.js:29`).
2. Có: T4, T4b, T4c, T5, T5b; `thu_KHO1` J2c.
3. Có: T6b, T6c.
4. Có: T6 (nêu I4), T6d, VS-KIEM-SO-NGOAI-GD. Vế "CẦN XEM không chặn" thiếu khoá (lỗi 2).
5. Có: T12 (số tính tay). Tổng ví lệch khi có quà hết hạn (lỗi 6); trạng thái từng trang ở xem trước chưa khoá (lỗi 3).
6. **Thiếu một vế:**
   - Có ca: tin ưu đãi (T13d), máy App nhận thông báo (T13b), khoá sao lưu tự động (T13c), khách đã xoá (T14, T14b), mã bill (T15), tiền thừa quá hạn (T19), nhân viên (diễn tập `chepLa`).
   - **Không có ca:** máy nhân viên nhận thông báo `nv_tb_may`, ghép màn khách, trạm in (lỗi 1). Vế "phiên đăng nhập" của phiếu mình không ghép được với ca nào.
7. Có: T16; diff không đụng `server/routes/kh/` hay `khachAuth.js`.
8. Có: T17, T6d.
9. Có: diễn tập 25/25 (mình chạy lại). Đơn sàn CHƯA KIỂM — chat đã duyệt (Q2). Đơn App / giao chèn SQL đúng kế hoạch §5. Hướng dẫn 5 bước có (thiếu ý ở lỗi 10).

**Đáp từng mục soát**
- **K3:** cả hai bài đỏ trên gốc (12·38; diễn tập SẬP 0·9 đã ghi thật). Bài kiểm hành vi qua route thật và băm kho, không kiểm marker — marker suông không làm xanh được. Khoá còn thiếu: lỗi 1–5.
- **K4:** `grep "label.substring\|.label ==="` trong `server`, `cong_cu`, `client/src` → còn đúng 1 chỗ (`khoiPhuc.js:18`, chính là `tenTrang`); `_Metadata` chỉ đọc qua `docMeta`. Còn chưa xử lý: lỗi 6, 7, 8 (chú thích) và phần xem trước ở lỗi 3.
- **K5:** liệt kê đủ — danh mục vào máy đang bán (T11), ví số dư 0 (T1), không gửi PIN ở máy đang bán (T11b), xem trước không PIN, tệp GIO-VN-1 cũ (T7), tệp trước bước 065 (T20b), lệch cũ (T6d). Chưa khoá: CẦN XEM (lỗi 2), tệp code cũ (lỗi 4), máy trống đã có khách hoặc kho mẫu. Không thấy chặn oan nào trên code hiện tại.
- **Đường tiền:** không trường tiền nào lấy từ client; tóm tắt do server tính từ tệp; PIN qua `kiemPinChuQuan`; kiểm sổ chạy bằng `tx.query`.
- **P1:** `Settings.jsx` và dist cùng commit 4f5cace3; chuỗi mới có trong bundle (`grep -c` = 1). Chưa chạy `--day-du` so băm.

**ĐƠN GIẢN**
- `backup.js` (653 dòng) chứa quy tắc nghiệp vụ: `LUON_BO_SO_TIEN`, `trangThieu`, `congSoTien`, luật bước 065. Cách gọn: dời sang `khoiPhuc.js` theo khuôn `lapKeHoach(wb, bangSaoLuu)`, truyền `BACKUP_TABLES` / `BANG_KHONG_KHOI_PHUC` qua tham số — không vướng vòng nạp.
- Hàm phụ `dong = (b) => keHoach.find(...)` chép hai lần (`khoiPhuc.js:33`, `:47`) → gộp thành một hàm cấp module.
- `docTrang` đọc cùng trang 3 lần (`trangTien`, `lapKeHoach`, `tepQua065`) — nhẹ, chưa cần đổi.
- Thiếu quy tắc đối soát cho tính năng tiền mới (lỗi 9).

**CHƯA SOÁT ĐƯỢC**
- Thời gian thật trên Turso: mỗi dòng một câu, mỗi câu hạn 15 s, bất biến chạy toàn sổ trong một giao dịch ghi (`database.js:979` ghi 20.000 đơn → 35 s), màn chờ 300 s. Máy mây không đo được.
- `--day-du` toàn bộ (so băm dist) và `node tu_chay/cong.js chay` — mình không chạy. Trong trang_thai cũng chưa có kết quả cổng (LUAT §6.3).
- Nội dung 2 CẢNH BÁO của `npm test`: mình chỉ giữ 40 dòng cuối nên không thấy.
- Ô PIN nổi chồng lên khung khôi phục trên điện thoại (giao diện).
- Diễn tập có giữ được dưới hạn 120 s khi máy bận hay không — mình không đo giờ.

**BÀI HỌC (đầu vào bước 11)**
- KHOÁ: danh sách "luôn bỏ / không được chép" phải có MỘT dòng dữ liệu cho TỪNG phần tử ở máy nguồn, kèm đột biến gỡ từng phần tử. Bảng rỗng → TRANG_TRONG che mất phép bỏ (lỗi 1: 4/7 SỐNG).
- KHOÁ: mỗi nhóm mà chủ quán nói "không chặn" (Q1 = b: LỆCH CŨ **và** CẦN XEM) một ca + đột biến "nhóm đó thành chặn" (lỗi 2).
- KHOÁ: xem trước và khôi phục dùng chung kế hoạch thì bài phải so cả `preview[].status`, không chỉ phần tóm tắt (lỗi 3).
- NGUYÊN TẮC (K4): vá "lọc theo hạn" cho một tổng (điểm) → rà mọi tổng cùng màn có hạn (quà ví) (lỗi 6). Vá "đo trong giao dịch" cho một vị từ → rà mọi vị từ đo trước rồi quyết định ghi trong cùng route (`khoTrong`) (lỗi 7).
- NGUYÊN TẮC (K1): sửa bộ kiểm (gỡ cờ) thì grep trang_thai tìm câu mô tả cờ đó. Mở khoá một nhóm bảng thì grep mọi chú thích "KHÔNG khôi phục" của nhóm (lỗi 8).

Bản sao, đột biến và bài thử mình đều chạy ngoài kho: script đột biến thêm ở `/tmp/claude-0/s/222519452565/scratchpad/dot_soat2.py` (chép server/ + cong_cu/ ra thư mục tạm). Mình không sửa file nào, không commit trong kho. Không dùng trí nhớ.
```

### Vòng sửa 2 (theo báo cáo soát vòng 2 — mọi lỗi NHẸ, LUAT §6.5)
Bài thử đổi trước (commit `e78909bf`), chạy trên code CHƯA vá vòng 2 (`9d5edae4` + bài mới): **56 đạt · 2 hỏng** — đỏ đúng hai chỗ đổi hành vi
(T14c HTTP 200 thay vì 400; T12d Tổng ví 70000 thay vì 65000). Sáu ca còn lại là khoá cho code vốn đúng (xanh trên code cũ; đột biến chứng minh
chúng bắt). Sau vá (`41a0a4cf`): **58 đạt · 0 hỏng**.

| Lỗi soát vòng 2 | Xử lý | Ca / đột biến |
|---|---|---|
| 1 — 4/7 bảng gắn máy không có dòng ở A (TRANG_TRONG che phép bỏ) | A có một dòng ở MỖI bảng (máy NV, màn khách quầy + máy ghép, trạm in); B có đồ của mình ở máy NV / màn khách / trạm in; T13 đòi cả 7 bảng `skipped GAN_VOI_MAY_CU`, T13e đòi đồ của B y nguyên | VS-LUON-BO-MAY-NV, VS-LUON-BO-MAN-QUAY, VS-LUON-BO-MAN-MAY, VS-LUON-BO-TRAM-IN |
| 2 — nhóm CẦN XEM không có ca không chặn (Q1 = b) | T6e (máy J): mã chiết khấu ngày 10.12 dùng 2/1 lượt → I13 CẦN XEM → 200, `so_can_xem` 1, nhật ký "lệch cũ 0, cần xem 1" (tính tay) | VS-K5-CAN-XEM-CHAN |
| 3 — xem trước chưa khoá trạng thái từng trang; xem trước không chạy cổng khách đã xoá | T12f (7 trang gắn máy ở xem trước = `skipped GAN_VOI_MAY_CU`); code: một hàm `traKhachLo` cho CẢ xem trước + khôi phục (`backup.js`), T14c | VS-XEM-TRUOC-KE-HOACH, BV-XEM-TRUOC-KHACH-XOA, BV-KHACH-XOA (neo mới) |
| 4 — tệp code cũ (chưa kê bảng tiền mới) không có ca | T18c: `_Metadata` không kê `tb_da_gui`, trang không có → xem trước 200 | VS-K5-TEP-CU-KE |
| 5 — ngưỡng "số dư ≠ 0" chỉ có ca phía trên | T3b2: ví số dư −1000 → máy KHÔNG trống | VS-TRONG-VI-AM |
| 6 — "Tổng ví" tính cả quà chào mừng đã hết hạn | `tomTat` bớt quà hết hạn bằng CÙNG vị từ `quaConHan` (`viKhach.js`, dùng ở `wallets.js khaDungVi`); T12d (hết hạn → 65.000) + T12e (còn hạn → 70.000), số tính tay | BV-TONG-VI-QUA, VS-TONG-VI-QUA-LUON-TRU |
| 7 — `khoTrong` đo ngoài giao dịch (khuôn KHO-1) | KHÔNG sửa — khuôn có từ KHO-1, đổi nó là đổi cổng kho của cả chế độ danh mục; ghi Phát hiện (dưới) | — |
| 8 — hồ sơ / chú thích sai | trang_thai: diễn tập không cờ gần hạn; đơn App / giao là CHÈN SQL; hướng dẫn bước 4 bỏ "vài chục giây" (chưa đo) + cách bấm lại an toàn; bảng vòng 1 ghi rõ lý do "vòng nạp" SAI. Chú thích "KHÔNG khôi phục" trong `backup.js` (8 chỗ + đầu danh sách) và `nang_cap/046_xoa_tai_khoan.js` nói rõ "vào máy đang bán (máy trống: KHOIPHUC-1)"; chú thích diễn tập đơn App (`phien_id` NULL). Ba đột biến kế hoạch §8 còn thiếu + VS-K5-DOI-PIN: thêm, ghi ở "Lệch so với kế hoạch" | BV-GIO-CU, VS-PIN-QUAN-LY, VS-KIEM-SO-SAU-COMMIT, VS-K5-DOI-PIN |
| 9 — LUAT §5 quy tắc đối soát cho tính năng tiền mới | Ghi Phát hiện + đề xuất (dưới) — đổi màn Đối soát ngoài mục tiêu phiếu | — |
| 10 — hướng dẫn thiếu ý mật khẩu App | Bước 5c: khách App đặt lại mật khẩu bằng mã | — |
| ĐƠN GIẢN — hàm `dong` chép hai lần | Một hàm `dongSeChep` cấp module (`khoiPhuc.js`) | (đột biến tomTat / khách xoá vẫn neo được) |
| ĐƠN GIẢN — dời luật ra `khoiPhuc.js` | KHÔNG dời ở việc này (lý do đúng, thay lý do sai của vòng 1): các DANH SÁCH luật (`BACKUP_TABLES`, `BANG_KHONG_KHOI_PHUC`, `BANG_TIN_KM`, `BANG_KHOI_PHUC`) và luật cũ (`lapKeHoachBoKhoa`, khoá tự động, bước 065) đều ở `backup.js` từ trước; dời riêng luật MỚI tách luật khỏi danh sách của nó. Dời CẢ cụm sang một mục `server/saoLuu/` (LUAT §3 "phần cũ chuyển dần theo mục sau khai trương") → Phát hiện | — |
| NGHI NGỜ — Q2 thứ tự gộp | Ghi ở "Đang ở" + báo cáo: gộp SAU KENH-1b | — |
| NGHI NGỜ — phiên App sau giờ sao lưu | Ghi Phát hiện + hướng dẫn 5d | — |

## Phát hiện (phiên `tiep`)
- **Ahamove 31 ký tự (lỗi cũ, đã sửa trong việc này):** hai trang "Giao hàng - Kho mã giảm phí Ahamove" / "… Lượt dùng mã Ahamove" xuất ra tên bị Excel
  cắt 31 ký tự; khôi phục so nguyên nhãn → không nhận ra (BANG_LA) — trước KHOIPHUC-1 tệp danh mục có trang này lọt qua phép chặn trang tiền. Một hàm `tenTrang`.
- **KHO-DON-VI-2 so ngày trên máy mới (lỗi cũ, đã sửa):** máy mới luôn chạy bước 065 sau ngày sao lưu → mọi tệp "cũ hơn mốc 065 của máy nhận" bị đổi đơn vị
  hiện. Giờ tệp tự mang sổ nâng cấp có bước 65 thì giữ y; tệp không có trang đó vẫn so ngày như cũ (T20, T20b).
- **Kiểm sổ chỉ gồm bất biến giả lập (I1–I21):** màn Đối soát còn xếp ĐỎ từ phép phụ D1 (nhận mã / điểm hai lần), CK, XNT, DC, DEN — khôi phục không chạy
  chúng (phiếu nghiệm thu 4 ghi "bất biến của giả lập"). Muốn chặn theo đúng mọi nguồn ĐỎ của màn Đối soát → việc sau (chủ quán quyết; cần kiểm các phép
  đó chạy được tuần tự trên `tx.query`).
- **`mayTrong` không đếm** sổ két `pos_doi_soat_ghi`, `pos_discount_codes`, `pos_payos_su_kien`, `pos_hoan_tien_mat` (đúng phiếu + Q4). Máy mới mà đã ghi két
  đầu ca / tạo mã chiết khấu vẫn "trống" và các bảng đó bị thay bằng tệp — hướng dẫn bước 2 dặn chưa làm gì trên máy mới.
- **Trang tiền bị làm rỗng (sửa tay) vẫn qua "tệp đủ"** (`trangThieu` chỉ đòi trang CÓ MẶT, trang rỗng → TRANG_TRONG). Chỉ chủ quán + PIN làm được.
- **Hai nguồn "khách đã xoá":** `khachXoaConSo` đọc nhật ký xoá của TỆP, `thieuTrangKhach` đọc của MÁY (máy trống → không gì). Tệp sửa tay bỏ dòng khách đã
  xoá khỏi trang Khách hàng mà giữ SĐT ở bảng tiền thì lọt. Cần tệp sửa tay.
- **Máy đã có kho:** chế độ sổ tiền vẫn bỏ trang `kho_*` (KHO_CO_DU_LIEU, khoiPhuc.js:85) kể cả `kho_lam_lai*` — hướng dẫn bước 2 dặn chưa nhập kho; chưa có ca.
- **Tên tệp tiếng Việt trong nhật ký** (`tenTep`, multer `originalname`) có thể lỗi chữ (latin1). Tệp đêm tên ASCII — không ảnh hưởng đường chính.
- **`backup.js` chứa luật nghiệp vụ** (LUAT §3): tách theo mục sau khai trương (cần dời `BACKUP_TABLES` ra một tệp riêng trước, tránh vòng nạp).
- **Kho nông làm đỏ 4 bài lịch sử git** (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2, thu_INCHU1 S1) — `--unshallow` xong thì xanh. Khung: mở phiên từ bản chụp
  nông thì `npm test` đỏ oan.
- **Người gác chặn công cụ trí nhớ** (`mcp__memory__*`, CC-LA) trong khi hook mở phiên đòi gọi `memory_list` — ghi cho chat khung.
- **KB10 của giả lập** cần trễ kho chỉ vòng `chay.js` bật — chạy KB10 ngoài vòng đó luôn ra "ghi chú" (diễn tập in dòng `·`, không tính hỏng).
- **Phát hiện cũ (đầu phiên kế hoạch) đã cũ:** "bat_bien.js chỉ có I1–I20" — main đã ghép LAM-TRON-1, nay có I21.
- **(soát vòng 2) `khoTrong` đo ngoài giao dịch** (`khoiPhuc.js` `lapKeHoach`, khuôn KHO-1): kho trống lúc lập kế hoạch → bảng `kho_*` (kể cả
  `kho_lam_lai*` — sổ tiền) vào kế hoạch; một phiếu kho chen vào giữa lúc lập kế hoạch và lúc ghi sẽ bị lệnh xoá của khôi phục xoá mất. Cùng khuôn
  lỗi 1 vòng 1. Sửa đúng = đo lại kho TRONG giao dịch (như `mayTrong`) cho cả chế độ danh mục — đổi cổng của KHO-1, việc sau.
- **(soát vòng 2) LUAT §5 — quy tắc đối soát cho tính năng tiền mới:** màn Đối soát không có mốc "sổ dựng lại từ tệp ngày X" (mốc chỉ nằm ở nhật ký
  Cài đặt). Đề xuất: màn Đối soát đọc dòng nhật ký `khoi_phuc_so_tien` mới nhất, hiện một dòng "Sổ dựng lại từ tệp … lúc …" và coi mọi lệch có ngày
  TRƯỚC mốc đó như lệch cũ của máy cũ. Đổi màn Đối soát → ngoài mục tiêu phiếu; chủ quán quyết.
- **(soát vòng 2) Phiên App sau giờ sao lưu:** khách đổi / xoá mật khẩu (tăng `phien_so`) SAU giờ sao lưu → tệp mang `phien_so` cũ → token App cũ
  (trước lần đổi) dùng lại được trên máy mới tới khi hết hạn (cùng `KH_JWT_SECRET`). Hẹp (vài giờ giữa sao lưu và sự cố) và không đụng tiền. Cách bịt
  đơn giản: chế độ sổ tiền tăng `phien_so` mọi khách thêm 1 trong cùng giao dịch (mọi khách App đăng nhập lại) — đổi bảng Khách hàng khác tệp (diễn
  tập phải bỏ cột này khi so). Chủ quán quyết.
- **(soát vòng 2) Ngày đơn cuối của tệp cũ** (trước GIO-VN-1): `tomTat` đọc giờ đơn CHƯA đổi → dòng nhật ký ghi giờ UTC đuôi Z. Tệp đêm hiện nay
  đều sau GIO-VN-1 — không ảnh hưởng đường chính.
- **(soát bảo mật, ghi chú dưới ngưỡng)** `mayTrong` không xét `pos_xoa_tai_khoan` của máy NHẬN (bảng bị tệp ghi đè). Máy trống thật không có dòng xoá.
- **Thứ tự gộp (Q2):** việc này gộp SAU KENH-1b (I6 cộng `san_tra` đơn sàn) — trước đó, tệp có đơn sàn sẽ bị kiểm sổ chặn oan (I6 đỏ).
- **`backup.js` (≈660 dòng) chứa cả danh sách lẫn luật sao lưu / khôi phục** — tách CẢ cụm sang `server/saoLuu/` (duong / tinh / duLieu, LUAT §3) sau
  khai trương. Lý do "vòng nạp" ghi ở vòng sửa 1 là SAI (người soát vòng 2 chỉ ra).

## Soát bảo mật
`/soat-bao-mat` lần 1 (HEAD 9d5edae4, diff `992d96ff..HEAD`). Số lỗi trước lọc: **0** · sau lọc: **0** (bước 2 không tìm được gì nên không cần bước 3 lọc).
Nguyên văn báo cáo của agent:

```
# Soát bảo mật KHOIPHUC-1 (`git diff 992d96ff HEAD`, nhánh `viec/KHOIPHUC-1`)

**Kết luận: Không tìm thấy lỗ hổng mức HIGH hoặc MEDIUM.**

Cách soát: chỉ đọc. Mình đã đọc toàn bộ lời nhắc trong `/tmp/claude-0/s/222519452565/scratchpad/loi_nhac_bao_mat.md`, gồm cả mục "Tiền lệ của kho này", và phần code của diff `/tmp/claude-0/s/222519452565/scratchpad/diff_v2.txt`. Mình cũng đọc code thật ở HEAD quanh mọi chỗ bị sửa. Không sửa file, không commit. Mấy lệnh Bash chỉ để đọc: grep, sed, `git diff --stat`, và một đoạn `node -e` đếm nhãn trang trùng nhau.

## Các chỗ đã soát (file:dòng ở HEAD)

### 1. Cổng phân quyền và PIN của POST /restore — `server/routes/backup.js`
- **:555–558:** `authenticate`, sau đó `req.user.role !== 'owner'` thì trả 403. Kiểm tra này chạy trước khi đọc tệp.
- **:290–298 (`congSoTien`):** thứ tự kiểm là máy trống (đo ngoài giao dịch, chỉ để báo sớm) → tệp có đủ trang (`trangThieu`, :278) → PIN (`quaPin`, :464).
  - PIN lấy từ `req.body.pin`. Multer đã điền trường văn bản vào thân yêu cầu trước khi handler chạy.
  - `kiemPinChuQuan` (`server/utils/pinChuQuan.js`) giữ chỗ lượt thử bằng một câu UPDATE nguyên tử trước khi so bcrypt. Sai 5 lần thì khoá 15 phút. Máy chưa đặt PIN thì trả `CHUA_CO_PIN_CHU_QUAN` (400), không cho đi qua.
  - Vì vậy PIN không dò được, kể cả khi gửi song song. Có token chủ quán mà không có PIN thì không vào được chế độ sổ tiền.
  - Kiểm "máy trống" đứng trước PIN chỉ cho biết máy có dữ liệu bán hay không. Mà muốn biết điều đó cũng phải có token chủ quán, nên không đáng kể.
- **:616:** phép đo quyết định `mayTrong(tx.query)` là câu đầu tiên trong giao dịch (`khoiPhuc.js:108`). `beginTransaction` mở `db.transaction("write")` (`server/database.js:1759`), nên giữ khoá ghi tới lúc commit. Hai lần bấm, hoặc một đơn chen vào giữa chừng, không lọt được. Không có chỗ hở giữa lúc kiểm và lúc ghi.
- **Preview (:521–545):** cũng chỉ chủ quán (:526). Không hỏi PIN nhưng không ghi gì; `tom_tat` chỉ tóm tắt tệp do chính chủ quán gửi lên.

### 2. Tệp Excel là đầu vào không tin được — có lọt vào SQL không?
- **Tên bảng:** chỉ lấy từ danh sách cứng `BACKUP_TABLES` / `BANG_KHOI_PHUC`, ghép theo `tenTrang(t) === sheet` (`khoiPhuc.js`; `trangTien` ở `backup.js:272`). Tên trang của tệp không bao giờ đi vào SQL.
- **Tên cột:** là giao của cột trong trang với `PRAGMA table_info` của bảng thật (`khoiPhuc.js:90`). Câu INSERT ở :117 chỉ dùng tên cột lấy từ schema; giá trị truyền bằng tham số `?`. Không có SQL injection.
- **`tenTrang` cắt 31 ký tự (thay đổi mới):** mình đã đếm 117 nhãn trong `BACKUP_TABLES`, không có hai nhãn nào trùng nhau sau khi cắt. Hai trang Ahamove trước đây không nhận ra (bị bỏ qua với mã `BANG_LA`), nay được nhận ra là trang tiền, tức là chặt hơn chứ không lỏng hơn.
- **Một vị từ duy nhất:** `trangTien` (đếm trang tiền có dòng) và `lapKeHoach` (bỏ qua trang rỗng) cùng dùng `docTrang(...).length`. Vì vậy ở chế độ danh mục, trang tiền không thể lọt vào kế hoạch ghi.
- **Kiểm sổ bất biến:** `lechToanSo` (`doiSoat.js:489`) chạy câu SQL do code định nghĩa, có cổng `kiemChiDoc` (:78). Tệp không điều khiển được câu SQL nào ở đây.

### 3. Có làm sống lại khoá, phiên, thiết bị, mật khẩu, khách đã xoá không?
- **`LUON_BO_SO_TIEN` (`backup.js:268`, áp dụng ở :310):** ở chế độ sổ tiền luôn bỏ qua các trang PIN chủ quán, máy nhận thông báo của khách và của nhân viên, ghép màn khách, trạm in và lệnh in.
- Trang `pos_users` (nhân viên) vẫn luôn bị bỏ qua. Dòng khoá sao lưu tự động vẫn giữ khoá hiện tại.
- Băm mật khẩu nhân viên, mật khẩu App, PIN và khoá trạm in không có trong tệp (cấu hình `boCot` có sẵn từ trước).
- **Khách đã xoá:** `khachXoaConSo` (`khoiPhuc.js:46`, gọi ở `backup.js:574`) chặn tệp nào có khách nằm trong nhật ký xoá mà vẫn còn số điện thoại thật. `chayLaiAnDanh` chạy trong cùng giao dịch.
- Các bảng như mã đăng nhập App, lần thử, phân quyền khôi phục được từ trước KHOIPHUC-1 (chế độ danh mục), nên không phải bề mặt mới.

### 4. Câu trả lời và nhật ký có lộ gì không?
- `quaPin` (:464) chỉ trả `{ error, code }`. PIN không đi vào câu trả lời hay nhật ký: `nk.boc` (`server/utils/nhatKyCaiDat.js:128`) không ghi `req.body`.
- Dòng nhật ký chỉ có tên tệp (đã lọc ký tự điều khiển, cắt 80 ký tự — `tenTep` :463) và ngày đơn cuối.
- `KHOI_PHUC_SO_LECH` / `so_sach` (:631–647) trả `bat_bien` / `mo_ta`, và `KHOI_PHUC_KHACH_DA_XOA` trả mã khách. Tất cả chỉ tới tay chủ quán; không có khoá, token hay lỗi nội bộ (lỗi khác đi qua `loiGhi`).

### 5. `client/src/pages/Settings.jsx`
- Diff không thêm `dangerouslySetInnerHTML`. Các chỗ `dangerouslySetInnerHTML` có sẵn trong `client/src` đều là SVG mã QR ở file khác.
- `tomTatSo.*` (:1936–1938) và `s.so_cu` / `s.so_can_xem` được React hiển thị như chữ thường.
- PIN gửi qua `formData.append('pin', ...)` (:819), cùng yêu cầu HTTPS; không lưu vào `localStorage`.

### 6. Khác
- `kiem_tra_truoc_khi_giao.js` chỉ thêm hai lệnh `chayBaiThat` (bài thử `thu_KHOIPHUC1` và bài diễn tập). Không nới hay tắt phép kiểm nào (K8).
- Các file `cong_cu/thu_*.js` và `viec/KHOIPHUC-1/*` là bài thử và hồ sơ, nằm ngoài phạm vi theo loại trừ 11 và 16.

## Ghi chú dưới ngưỡng báo (không phải lỗ hổng, chỉ để tham khảo)
- **Bảng `pos_yeu_cau` (việc chờ duyệt):** ở chế độ sổ tiền bảng này được chép lại, nên yêu cầu còn ở trạng thái `'cho'` trong tệp sẽ sống lại. Nếu yêu cầu đó thực ra đã được duyệt trên máy cũ sau giờ sao lưu, duyệt lại có thể in mã gift card lần nữa. Việc này cần chủ quán có PIN và màn đã nhắc "xem lại việc đang chờ duyệt", nên là chuyện vận hành, không phải lỗi bảo mật.
- **Nhật ký xoá trên máy nhận:** điều kiện "máy trống" không xét `pos_xoa_tai_khoan` của máy nhận, và bảng này bị tệp ghi đè. Thực tế máy trống (dựng lại sau khi Turso hỏng) không có dòng xoá nào, nên không khai thác được.

Không có ghi chú nào ở trên đạt mức tin cậy ≥ 0.8 cho một lỗ hổng khai thác được.

Về bộ nhớ: không có ghi chú nào cho kho này, không dùng gì từ bộ nhớ.
```

Ghi chú của phiên chính: ghi chú dưới ngưỡng thứ nhất (`pos_yeu_cau`) là đúng điều chat đã quyết ở Q6 = a (chép y; hướng dẫn bước 5a dặn xem lại việc đang chờ trước khi duyệt). Ghi chú thứ hai → mục Phát hiện.

SOÁT BẢO MẬT: ĐẠT

## Nghiệm thu — đếm đủ 9 mục (mỗi mục một dòng, bằng chứng — sau vòng sửa 2)
1. Chỉ máy TRỐNG, MỘT vị từ đo trong giao dịch — `khoiPhuc.js` `mayTrong` (câu đầu giao dịch qua `truocKhi`); ca T2, T11b, T12b, T3a–T3h + T3b2 (ví âm),
   T3, T8, T9 (đua), T10 (đơn chen sau phép đo sớm → 400), T10b (không đo qua kết nối ngoài sau khi mở giao dịch); K5: T11 (danh mục trên máy đang bán 200),
   T1 (ví số dư 0 + đồ gắn máy của B vẫn là máy trống). Đột biến BV-TRONG, VS-TRONG-*, VS-K5-VI-RONG-LA-CO.
2. Chỉ chủ quán + PIN — ca T4/T4b/T4c (403), T5/T5b (thiếu / sai PIN → 400 PIN_CHU_QUAN_SAI, bộ đếm sai tăng đúng 1, bảng khác y nguyên); K5 T12 (xem trước
   không đòi PIN), T11 (danh mục không đòi PIN). Đột biến BV-PIN, VS-PIN-QUAN-LY, VS-K5-XEM-TRUOC-DOI-PIN, VS-K5-DOI-PIN.
3. Tất cả hoặc không — ca T6b (dòng hỏng trang Đơn hàng → trang + dòng + lý do, không ghi gì), T6c (dòng hỏng ở trang SAU trang tiền → không còn dòng tiền nào),
   T18/T18b (tệp không đủ), K5 T18c (tệp code cũ không bị "không đủ"). Đột biến BV-TEP-DU, VS-TEP-DU-*, VS-K5-TEP-CU-KE.
4. Kiểm sổ trong giao dịch, rollback, nêu bất biến — ca T6 (sổ ví sửa tay → 400 KHOI_PHUC_SO_LECH nêu I4, máy vẫn trống), T6d (Q1 = b: LỆCH CŨ vẫn 200,
   liệt kê), T6e (Q1 = b: CẦN XEM vẫn 200, liệt kê), T1b, T1d. Gọi `lechToanSo` (doiSoat.js — cùng `phanLoai` + `xepDong` của màn Đối soát, không chép).
   Đột biến BV-KIEM-SO, VS-KIEM-SO-NGOAI-GD, VS-KIEM-SO-SAU-COMMIT, VS-KIEM-SO-BO-I4, VS-K5-LECH-CU-CHAN, VS-K5-CAN-XEM-CHAN, VS-XEP-NHOM-TOAN-DO.
5. Xem trước: số dòng từng trang + tổng ví + tổng điểm + số đơn + ngày đơn cuối — ca T12 (số TÍNH TAY: 3 đơn · 70.000 · 3 điểm còn hạn · đơn cuối 10.12 11:00),
   T12d/T12e (quà hết hạn / còn hạn), T12f (trạng thái 7 trang gắn máy ở xem trước), T12c (không ghi gì); màn `Settings.jsx` khung "Tệp có sổ tiền".
   Đột biến BV-TOM-TAT, VS-TOM-TAT-*, BV-TONG-VI-QUA, VS-TONG-VI-QUA-LUON-TRU, VS-XEM-TRUOC-KE-HOACH.
6. Không làm sống lại thứ đã đóng — tin ưu đãi hẹn giờ: T13d + diễn tập "trang luôn bỏ không được chép"; thiết bị: T13 (7 trang gắn máy — PIN, máy App,
   máy NV, màn khách ×2, trạm in, lệnh in — đều `skipped GAN_VOI_MAY_CU`, A có dòng ở mỗi bảng), T13b (PIN của B, máy App / lệnh in của A không sang),
   T13e (máy NV / màn khách / trạm in của B y nguyên); khoá sao lưu: T13c; khách đã xoá: T14, T14b, T14c (xem trước chặn cùng cổng); mã bill đã dùng: T15;
   tiền thừa "chờ" quá hạn vẫn quá hạn: T19. Phiên đăng nhập: nhân viên — trang Tài khoản nhân viên luôn bỏ (diễn tập `chepLa`), JWT quầy không nằm trong
   kho; khách App — token kiểm `pv = phien_so` (`khachAuth.js`), tệp mang `phien_so` LÚC SAO LƯU: phiên đã đóng TRƯỚC giờ sao lưu vẫn đóng (T14
   `phien_so` = tệp), phiên đóng SAU giờ sao lưu sống lại tới hạn token → Phát hiện + hướng dẫn 5d (chủ quán quyết có tăng `phien_so` không).
   Đột biến BV-LUON-BO, VS-LUON-BO-* (7), VS-TIN-KM-SO-TIEN, BV-KHACH-XOA, BV-XEM-TRUOC-KHACH-XOA.
7. /api/kh không đổi — `git diff 992d96ff HEAD -- server/routes/kh server/middleware/khachAuth.js HOP_DONG_API_KH.md` rỗng; ca T16 (điểm đọc bằng `layDiemKhach`
   của /api/kh trên B = A).
8. Nhật ký Cài đặt một dòng — ca T17 (đúng MỘT dòng "Khôi phục sổ tiền từ tệp POS-backup-2026-12-10.xlsx (ngày đơn cuối …)", người = chủ quán), T6d / T6e
   (đuôi "lệch cũ 2, cần xem 0" / "lệch cũ 0, cần xem 1"). Đột biến BV-NHAT-KY, VS-NHAT-KY-*.
9. Diễn tập A → tệp → B trống → bất biến đạt + bảng bằng A — `thu_KHOIPHUC1_dien_tap.js` 25 ca (4 lượt giả lập; ca gộp đòi đủ 13 loại: đơn, sổ ví, ví, ví mẹ,
   điểm, gói, thẻ, voucher, gift, làm tròn, làm lại, App, giao); hướng dẫn 5 bước ở trên. CHƯA KIỂM: đơn sàn (Q2 — chat duyệt), đơn App / chuyến giao
   qua route thật (chèn SQL). Đột biến BV-QUA-065-DIEN-TAP, VS-DIEN-TAP-CHEP-TIN-KM, VS-DIEN-TAP-BO-TRANG-DIEM.
