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
xong, soát độc lập vòng 1 KHÔNG ĐẠT → vòng sửa 1 xong → soát vòng 2 KHÔNG ĐẠT (chỉ lỗi nhẹ) → vòng sửa 2 xong → soát vòng 3 KHÔNG ĐẠT (chỉ lỗi
NHẸ) → vòng sửa 4 trong phiếu (LUAT §6.5, chat soát thay) → soát bảo mật lần 2 (phủ HEAD sau vòng sửa 4) → bước 11. Gộp: SAU KENH-1b (Q2).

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
Bảng dưới là 44 tên tới vòng sửa 1; 15 tên thêm ở vòng sửa 2 ghi ở bảng "Vòng sửa 2" (tổng 59); 4 tên thêm ở vòng sửa 4 (tổng 63):
VS-TEN-TEP-KHONG-CAT, VS-TEN-TEP-KHONG-LOC, BV-META-DANH-SACH-CO-DINH, VS-NGAY-SAO-LUU-SAI — chạy riêng 4 tên (có đối chứng 61/0): BẮT 4 · SỐNG 0.
Lần chạy cả bộ sau vòng sửa 4: ghi ở mục "Vòng sửa 4".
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
   tối đa 5 phút, nhưng lớp mạng đứng trước Render có thể cắt sớm hơn — khoảng 100 giây — dù máy chủ vẫn đang chép). Màn báo hết giờ / lỗi mạng →
   ĐỢI vài phút rồi mới bấm khôi phục lại MỘT lần: lần trước đã xong thì máy báo "Máy đang có dữ liệu…" (không chép hai lần); lần trước còn đang chạy
   thì máy báo bận — đợi thêm rồi bấm lại; lần trước hỏng thì chạy lại từ đầu (máy vẫn trống). Kết quả:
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

## Nghiệm thu — đếm đủ 9 mục (mỗi mục một dòng, bằng chứng — sau vòng sửa 4)
1. Chỉ máy TRỐNG, MỘT vị từ đo trong giao dịch — `khoiPhuc.js` `mayTrong` (câu đầu giao dịch qua `truocKhi`); ca T2, T11b, T12b, T3a–T3h + T3b2 (ví âm),
   T3, T8, T9 (đua), T10 (đơn chen sau phép đo sớm → 400), T10b (không đo qua kết nối ngoài sau khi mở giao dịch); K5: T11 (danh mục trên máy đang bán 200),
   T1 (ví số dư 0 + đồ gắn máy của B vẫn là máy trống). Đột biến BV-TRONG, VS-TRONG-*, VS-K5-VI-RONG-LA-CO.
2. Chỉ chủ quán + PIN — ca T4/T4b/T4c (403), T5/T5b (thiếu / sai PIN → 400 PIN_CHU_QUAN_SAI, bộ đếm sai tăng đúng 1, bảng khác y nguyên); K5 T12 (xem trước
   không đòi PIN), T11 (danh mục không đòi PIN). Đột biến BV-PIN, VS-PIN-QUAN-LY, VS-K5-XEM-TRUOC-DOI-PIN, VS-K5-DOI-PIN.
3. Tất cả hoặc không — ca T6b (dòng hỏng trang Đơn hàng → trang + dòng + lý do, không ghi gì), T6c (dòng hỏng ở trang SAU trang tiền → không còn dòng tiền nào),
   T18/T18b (tệp không đủ), K5 T18c (tệp code cũ không bị "không đủ"), K5 T18d (máy nguồn thiếu bảng tiền — `_Metadata` kê bảng ĐÃ XUẤT).
   Đột biến BV-TEP-DU, VS-TEP-DU-*, VS-K5-TEP-CU-KE, BV-META-DANH-SACH-CO-DINH.
4. Kiểm sổ trong giao dịch, rollback, nêu bất biến — ca T6 (sổ ví sửa tay → 400 KHOI_PHUC_SO_LECH nêu I4, máy vẫn trống), T6d (Q1 = b: LỆCH CŨ vẫn 200,
   liệt kê), T6e (Q1 = b: CẦN XEM vẫn 200, liệt kê), T1b, T1d. Gọi `lechToanSo` (doiSoat.js — cùng `phanLoai` + `xepDong` của màn Đối soát, không chép).
   Đột biến BV-KIEM-SO, VS-KIEM-SO-NGOAI-GD, VS-KIEM-SO-SAU-COMMIT, VS-KIEM-SO-BO-I4, VS-K5-LECH-CU-CHAN, VS-K5-CAN-XEM-CHAN, VS-XEP-NHOM-TOAN-DO.
5. Xem trước: số dòng từng trang + tổng ví + tổng điểm + số đơn + ngày đơn cuối — ca T12 (số TÍNH TAY: 3 đơn · 70.000 · 3 điểm còn hạn · đơn cuối 10.12 11:00
   · ngày sao lưu = `backup_date` của tệp), T12g (tệp ghi 2026-12-09T23:30:00 → đúng chuỗi đó), T12d/T12e (quà hết hạn / còn hạn), T12f (trạng thái 7 trang
   gắn máy ở xem trước), T12c (không ghi gì); màn `Settings.jsx` khung "Tệp có sổ tiền".
   Đột biến BV-TOM-TAT, VS-TOM-TAT-*, BV-TONG-VI-QUA, VS-TONG-VI-QUA-LUON-TRU, VS-XEM-TRUOC-KE-HOACH, VS-NGAY-SAO-LUU-SAI.
6. Không làm sống lại thứ đã đóng — tin ưu đãi hẹn giờ: T13d + diễn tập "trang luôn bỏ không được chép"; thiết bị: T13 (7 trang gắn máy — PIN, máy App,
   máy NV, màn khách ×2, trạm in, lệnh in — đều `skipped GAN_VOI_MAY_CU`, A có dòng ở mỗi bảng), T13b (PIN của B, máy App / lệnh in của A không sang),
   T13e (máy NV / màn khách / trạm in của B y nguyên); khoá sao lưu: T13c; khách đã xoá: T14, T14b, T14c (xem trước chặn cùng cổng); mã bill đã dùng: T15
   (cột `claimed_*`; cột đã nhận điểm `diem_nhan_*` cùng trang "Mã ưu đãi khách mới" chỉ phủ GIÁN TIẾP — diễn tập so trang đó từng ô, máy A bài nhanh không có dòng `diem_nhan_*`);
   tiền thừa "chờ" quá hạn vẫn quá hạn: T19. Phiên đăng nhập: nhân viên — trang Tài khoản nhân viên luôn bỏ (diễn tập `chepLa`), JWT quầy không nằm trong
   kho; khách App — token kiểm `pv = phien_so` (`khachAuth.js`), tệp mang `phien_so` LÚC SAO LƯU: phiên đã đóng TRƯỚC giờ sao lưu vẫn đóng (T14
   `phien_so` = tệp), phiên đóng SAU giờ sao lưu sống lại tới hạn token → Phát hiện + hướng dẫn 5d (chủ quán quyết có tăng `phien_so` không).
   Đột biến BV-LUON-BO, VS-LUON-BO-* (7), VS-TIN-KM-SO-TIEN, BV-KHACH-XOA, BV-XEM-TRUOC-KHACH-XOA.
7. /api/kh không đổi — `git diff 992d96ff HEAD -- server/routes/kh server/middleware/khachAuth.js HOP_DONG_API_KH.md` rỗng; ca T16 (điểm đọc bằng `layDiemKhach`
   của /api/kh trên B = A).
8. Nhật ký Cài đặt một dòng — ca T17 (đúng MỘT dòng "Khôi phục sổ tiền từ tệp POS-backup-2026-12-10.xlsx (ngày đơn cuối …)", người = chủ quán), T6d / T6e
   (đuôi "lệch cũ 2, cần xem 0" / "lệch cũ 0, cần xem 1"), T17b (tên tệp có TAB + dài 128 → "POS-" + 76 chữ x). Đột biến BV-NHAT-KY, VS-NHAT-KY-*,
   VS-TEN-TEP-KHONG-CAT, VS-TEN-TEP-KHONG-LOC.
9. Diễn tập A → tệp → B trống → bất biến đạt + bảng bằng A — `thu_KHOIPHUC1_dien_tap.js` 25 ca (4 lượt giả lập; ca gộp đòi đủ 13 loại: đơn, sổ ví, ví, ví mẹ,
   điểm, gói, thẻ, voucher, gift, làm tròn, làm lại, App, giao); "mọi bất biến ĐẠT" đo bằng trọng tài ĐỘC LẬP (`lechMoiNhom` lặp thẳng BAT_BIEN trừ I7,
   không qua `lechToanSo` đang thử) = 0 lệch MỌI nhóm trên A và B, và kết quả khôi phục 0 đỏ · 0 lệch cũ · 0 cần xem (vòng sửa 4);
   hướng dẫn 5 bước ở trên. CHƯA KIỂM: đơn sàn (Q2 — chat duyệt), đơn App / chuyến giao
   qua route thật (chèn SQL). Đột biến BV-QUA-065-DIEN-TAP, VS-DIEN-TAP-CHEP-TIN-KM, VS-DIEN-TAP-BO-TRANG-DIEM.

## Soát độc lập — vòng 3 (`/ra-soat`, HEAD 3e713e8e, nguyên văn báo cáo agent)

**KHÔNG ĐẠT. Chỉ còn lỗi NHẸ. Theo LUAT §6.5 được làm vòng sửa 4 ngay trong phiếu.**

Tóm tắt: mọi lỗi của vòng 2 đã được sửa thật, chỗ nào không sửa đều có lý do chấp nhận được. Đường tiền và bảo mật không có lỗi mới. Mình tự chạy lại: bài nhanh 58 đạt / 0 hỏng, diễn tập 25 đạt / 0 hỏng (khoảng 11 giây). Mình tự dựng 4 đột biến mới thì **3 SỐNG** (1 trong 3 là đột biến "gài chết" ngày, không tính là lỗ thật). Soát lại từ đầu còn ra một lỗ chặn oan K5 hiếm gặp, một chú thích cũ bị sót, và vài khoá hoặc ghi chép thiếu so với luật.

---

### Kiểm từng lỗi vòng 2

| Lỗi vòng 2 | Kết quả kiểm |
|---|---|
| 1 | Đã sửa. A có dòng ở cả 4 bảng (`thu_KHOIPHUC1.js:142-146`), B có đồ của mình (`:215-222`). Có T13, T13e và 4 đột biến VS-LUON-BO-* (`dot_bien.py:77-80`). |
| 2 | Đã sửa. Có T6e (`:441-453`) và VS-K5-CAN-XEM-CHAN. |
| 3 | Đã sửa. Một hàm `traKhachLo` (`backup.js:302-309`) được gọi ở xem trước (`:549`) và ở khôi phục (`:585`). Có T12f, T14c. |
| 4 | Đã sửa. Có T18c và VS-K5-TEP-CU-KE. |
| 5 | Đã sửa. Có T3b2 và VS-TRONG-VI-AM. |
| 6 | Đã sửa. `khoiPhuc.js:45` dùng `quaConHan`, cùng vị từ với `wallets.js:79`. Có T12d/T12e. |
| 7 | Không sửa, đã ghi Phát hiện. Lý do chấp nhận được: máy đang được khôi phục thì thực tế không có ai ghi kho chen vào. |
| 8 | Đã sửa phần được nêu, nhưng **sót một chỗ cùng khuôn** (xem lỗi 3 bên dưới). |
| 9, 10 | Đã xử lý (Phát hiện; bước 5c của hướng dẫn). |
| Gộp `dongSeChep` | Đã làm (`khoiPhuc.js:33`). |

---

### LỖI TÌM ĐƯỢC (tất cả NHẸ)

1. **`server/routes/backup.js:281-282` (`trangThieu`) đặt cạnh `:407` (`themTrangMeta(wb, BACKUP_TABLES.map(...))`) — NHẸ — khuôn K5.**
   - Trang `_Metadata.tables` luôn kê **danh sách bảng cố định**, không kê bảng thật đã xuất. Các trang thì chỉ lấy từ `bangDangCo()` (`:344-347`).
   - Máy nguồn có bước nâng cấp hỏng thì vẫn chạy tiếp (`database.js:58-59`, `nangCapHong`) và thiếu các bảng sau bước đó. Khi ấy tệp đêm thiếu trang tiền tương ứng, trong khi `_Metadata` vẫn kê bảng đó.
   - Hậu quả: máy mới có đủ bảng sẽ báo `KHOI_PHUC_TEP_KHONG_DU` → đường cứu hộ bị chặn oan, dù tệp đúng với máy nguồn.
   - Không ghi sai tiền, hiếm gặp.
   - Cách gọn: `themTrangMeta` kê `co.map(t => t.name)`. Thêm một ca K5 "nguồn thiếu bảng tiền → không bị không đủ" và một đột biến tương ứng.

2. **`backup.js:473` (`tenTep`) — NHẸ — khuôn K3.**
   - Kế hoạch §2 hứa "cắt 80 ký tự, bỏ ký tự điều khiển", nhưng không có ca nào khoá việc này.
   - Đột biến tự dựng D1 gỡ `.replace(...).slice(0, 80)` → **SỐNG** (58/0). T17 chỉ dùng một tên tệp ASCII ngắn.

3. **`server/nang_cap/048_dong_y_chinh_sach.js:5` — NHẸ — khuôn K4 / K1 (chú thích là khẳng định).**
   - Câu "khôi phục bằng file bị chặn (BANG_KHONG_KHOI_PHUC…)" nay sai ở chế độ sổ tiền: `pos_kh_dong_y` được chép vào máy trống.
   - Vòng sửa 2 đã sửa `046` cùng khuôn mà sót `048`. Lệnh `grep -rn "BANG_KHONG_KHOI_PHUC" server/nang_cap` ra đúng 2 chỗ, mới xử lý 1.

4. **`khoiPhuc.js:42` · `thu_KHOIPHUC1.js:299` — NHẸ — khuôn K3.**
   - Kế hoạch §5 T12 hứa `tom_tat` có "ngày sao lưu" là số tính tay, nhưng ca chỉ kiểm `!!t.ngay_sao_luu`.
   - Đột biến D16 `ngay_sao_luu: docMeta(wb).system` → **SỐNG**.
   - Đây là con số chủ quán dùng để nhận ra "tệp của ngày nào". Nên so bằng `backup_date` của tệp A.

5. **`cong_cu/thu_KHOIPHUC1_dien_tap.js:64, 123-124` — NHẸ — khuôn K3 (trọng tài chép cùng công thức).**
   - Nghiệm thu 9 ghi "mọi bất biến ĐẠT". Diễn tập chỉ đòi `so.do.length === 0`, và đo bằng chính `lechToanSo` là hàm đang thử.
   - Lệch CẦN XEM hoặc LỆCH CŨ mới phát sinh trên B sẽ lọt qua diễn tập. Bài nhanh T1d có `lechCua` độc lập nhưng chỉ trên máy nhỏ.
   - Mình chạy bản chép có in thêm số lệch: cả 4 lượt, trên A và B đều ra `cu/can_xem = 0/0`. Vậy siết thành "0 lệch mọi nhóm" hoặc "B có đúng tập lệch như A" là an toàn.

6. **`viec/KHOIPHUC-1/trang_thai.md:358` đối với `:378` — NHẸ — khuôn K1 / K4 (hồ sơ).**
   - Hai gạch Phát hiện cùng nói về `backup.js` và mâu thuẫn nhau: gạch 358 vẫn ghi "tránh vòng nạp", gạch 378 nói lý do vòng nạp là SAI.
   - Đây đúng khuôn "sửa một câu thì grep cả file". Nên xoá gạch 358.

7. **`trang_thai.md` thiếu hai thứ luật đòi — NHẸ — khuôn K6 (vi phạm luật có sẵn).**
   - LUAT §6.3: chưa ghi kết quả `--day-du` và `node tu_chay/cong.js chay`. Vòng 2 đã nêu, bảng vòng sửa 2 chưa đáp.
   - LUAT §6.4: màn Cài đặt có đổi nhưng chưa có mục "1–3 thao tác để chủ quán thử tay trên điện thoại".
   - Mình chạy `node tu_chay/cong.js tinh . 62fefec9 3e713e8e viec/KHOIPHUC-1` → chỉ đỏ A19 (thiếu dòng "HEAD ĐÃ KIỂM"). Đây là việc của bước 11.

---

### NGHI NGỜ

- **Hướng dẫn bước 4 (`trang_thai.md:99-101`) có thể không đúng ngoài đời:**
  - Câu "màn chờ tối đa 5 phút" chỉ dựa vào `api.js:96` (300 s). KHUON_LOI ghi Render luôn có Cloudflare đứng trước, và Cloudflare thường cắt yêu cầu ở khoảng 100 s.
  - Phần "bấm lại một lần" chỉ kể hai kết quả. Nếu lần đầu còn đang chạy (đang giữ khoá ghi), lần bấm lại sẽ chờ BEGIN tối đa khoảng 1,55 s (`database.js:1755-1767`), rồi ra lỗi bận (`loiGhi` → 409) chứ không phải "Máy đang có dữ liệu". Trên Turso thật thì chưa rõ.
  - Đi kèm rủi ro lớn hơn: chép cả sổ, mỗi dòng một câu, trong một giao dịch tương tác trên Turso. Chưa ai đo, có thể không chạy nổi trong 100 s.
- **Soát bảo mật chạy ở HEAD 9d5edae4**, trước vòng sửa 2. Commit 41a0a4cf sau đó đã đổi đường xem trước (`backup.js:549`, trả mã khách) và `khoiPhuc.js`. Rủi ro thấp, nhưng lần soát không phủ HEAD.
- **Q1 = b "như màn Đối soát":** kiểm sổ chỉ chạy BAT_BIEN, không chạy các phép phụ D1 / CK / DC / DEN / XNT. Đã ghi Phát hiện; chủ quán nên xác nhận (ba vòng đều nêu).
- **`thieuTrangKhach` (`xoaTaiKhoan.js:277-292`)** đọc nhật ký xoá của MÁY, mà máy trống thì không có gì. Phần khách đã xoá ở chế độ sổ tiền chỉ còn `khachXoaConSo` canh. Đã ghi Phát hiện.
- **"Mã nhận điểm đã dùng" (nghiệm thu 6)** chỉ được phủ gián tiếp qua diễn tập: trang "Mã ưu đãi khách mới" được so từng ô, và giả lập có gọi nhận điểm. Máy A của bài nhanh không có dòng `diem_nhan_*` nào. T15 chỉ kiểm `claimed_*`.
- **Mục `## Nghiệm thu`, dòng 6:** không nhắc mã nhận điểm.

---

### NGHIỆM THU: 9/9 mục có bằng chứng

1. **Máy trống:** `khoiPhuc.js:24-29` (một vị từ), câu đầu giao dịch tại `backup.js:621` và `khoiPhuc.js:112`. Ca T2, T3a–h, T3b2, T8, T9, T10, T10b, T11b, T12b — mình chạy, đều xanh.
2. **Chủ quán + PIN:** T4 / T4b / T4c trả 403; T5 / T5b trả 400 `PIN_CHU_QUAN_SAI`, đúng cổng PIN hiện có (không phải 401/403 như chữ phiếu — đã ghi Lệch). Có thêm J2c.
3. **Tất cả hoặc không:** T6b, T6c, T18, T18b.
4. **Kiểm sổ trong giao dịch:** T6 (nêu I4), T6d, T6e, T1b, T1d; `lechToanSo(tx.query)` tại `khoiPhuc.js:58`.
5. **Xem trước:** T12, T12d / e / f, khung giao diện `Settings.jsx`. Vế "ngày sao lưu" thì khoá yếu (lỗi 4).
6. **Không làm sống lại thứ đã đóng:** T13, T13b–e, T14, T14b, T14c, T15, T19; diễn tập `chepLa`. Phiên App sau giờ sao lưu: đã ghi Phát hiện.
7. **Không đổi cửa `/api/kh`:** `git diff 992d96ff HEAD -- server/routes/kh server/middleware/khachAuth.js HOP_DONG_API_KH.md` rỗng; có T16.
8. **Nhật ký:** T17; T6d / T6e có phần đuôi lệch.
9. **Diễn tập:** 25/25, phủ đủ 13 loại dữ liệu; có hướng dẫn 5 bước. Đơn sàn ghi CHƯA KIỂM (Q2 đã duyệt); đơn App và chuyến giao là chèn SQL (kế hoạch §5).

**Mục thiếu:** không có (lỗi 4 và 5 là khoá yếu bên trong mục 5 và 9).

---

### Đáp từng mục soát

- **K3:**
  - Bài nhanh đỏ trên gốc (13 đạt · 45 hỏng, `bang_chung_do.txt`). Diễn tập trên gốc thì sập chứ không đỏ thật; đã ghi nhận, phần đỏ thật nằm ở bài nhanh.
  - Bài kiểm hành vi qua route thật và băm kho, không có marker nào — marker suông không làm bài xanh được.
  - Đột biến tự dựng: D2 (đơn cuối thành đơn đầu) bị BẮT ở T12; D1, D16 SỐNG; D18 SỐNG nhưng là đột biến gài chết ngày nên không tính.
- **K4:**
  - `grep "substring(0, 31)\|label ===" server` chỉ còn 1 chỗ, chính là `tenTrang` (`khoiPhuc.js:19`).
  - Chú thích "không khôi phục": `grep -rn BANG_KHONG_KHOI_PHUC server/nang_cap` ra 2 chỗ, còn 1 chỗ chưa sửa (lỗi 3).
  - Cùng khuôn "lặp số / chép hàm": `backup.js:640` và `:652` (xem mục Đơn giản).
- **K5 — các luồng hợp lệ đã có ca:**

  | Luồng hợp lệ | Ca |
  |---|---|
  | Tệp danh mục vào máy đang bán | T11 |
  | Máy đang bán, không gửi PIN | T11b |
  | Ví số dư 0 trên máy trống | T1 |
  | Đồ gắn máy của B | T1 / T13e |
  | Xem trước không hỏi PIN | T12 |
  | Tệp GIO-VN-1 cũ | T7 |
  | Tệp trước bước 065 | T20b |
  | Tệp code cũ | T18c |
  | LỆCH CŨ | T6d |
  | CẦN XEM | T6e |

  Còn chặn oan đúng một chỗ: tệp từ máy nguồn có bước nâng cấp hỏng (lỗi 1).
- **Đường tiền:** không có trường tiền nào tin từ client. Tóm tắt do máy chủ tính từ tệp, PIN qua `kiemPinChuQuan`, kiểm sổ dưới khoá ghi.
- **P1:** `client/src` và `client/dist` cùng ở commit 4f5cace3, sau đó không commit nào đụng `client/src`. Chuỗi "Khôi phục sổ tiền vào máy trống" có trong `client/dist/assets/index-DjK4cNQs.js`.

---

### ĐƠN GIẢN

- `backup.js:640` chép lại nguyên logic `gon20` của `:652` (`slice(0, 20).map(({ bat_bien, mo_ta }))`). Số 20 còn rải ở `:306`. Nên làm một hàm cấp module và một hằng có tên (LUAT §3 "không rải số"; `doiSoat.js:24` đã có `TRAN_DONG` làm mẫu).
- `backup.js` 660 dòng, chứa cả danh sách lẫn luật. Đã có Phát hiện tách sang `server/saoLuu/` sau khai trương — đồng ý. Chỉ cần xoá gạch trùng (lỗi 6).

---

### CHƯA SOÁT ĐƯỢC

- Thời gian thật trên Turso và giới hạn khoảng 100 s của Cloudflare.
- Ô PIN nổi chồng lên khung khôi phục trên điện thoại.
- Chưa chạy lại cả bộ `dot_bien.py` (khoảng 20 phút; chỉ tin số 59/59 của phiên chính), `npm test --day-du`, và `cong.js chay` (bước npm ci).
- Tên tệp tiếng Việt qua multer có thể ra mojibake (latin1) — đã có trong Phát hiện, chưa thử.

---

### BÀI HỌC

- **KHOÁ:**
  - Chuỗi người dùng đặt mà đi vào nhật ký (tên tệp) phải có ca ký tự điều khiển và ca dài hơn trần, kèm đột biến gỡ phần lọc (D1).
  - Ô "ngày" trong tóm tắt phải so bằng số tính tay, không dùng `!!` (D16).
  - Diễn tập "mọi bất biến ĐẠT" phải dùng trọng tài độc lập (lặp BAT_BIEN trực tiếp như `lechCua`) và đòi 0 lệch ở MỌI nhóm.
- **NGUYÊN TẮC (K5):** điều kiện chặn đọc siêu dữ liệu thì trước hết kiểm siêu dữ liệu ghi điều THẬT (bảng đã xuất) hay chỉ là danh sách cố định (lỗi 1).
- **NGUYÊN TẮC (K4):** người soát đưa danh sách chỗ cần sửa thì vẫn grep lại cả kho (sót 048). Sửa một câu hồ sơ thì grep tìm câu cùng nghĩa (lỗi 6).
- **NGUYÊN TẮC:** vòng sửa có đổi `server/` sau lần soát bảo mật thì chạy lại soát bảo mật, hoặc ghi rõ HEAD mà lần soát đã phủ.

---

Không dùng trí nhớ (không có ghi chú nào). Không sửa file nào trong kho, không commit. File nháp mình để ở `/tmp/claude-0/s/222519452565/scratchpad/v3/` (bản chép diễn tập có in thêm số lệch) và `/tmp/claude-0/s/222519452565/scratchpad/dot3.py` (đột biến D0, D1, D2, D16, D18; đối chứng D0 xanh 58/0).

## Vòng sửa 4 (LUAT §6.5 — lần soát cuối chỉ còn lỗi NHẸ: không tiền / điểm / ví, không lộ thông tin, không ngoài Phạm vi, không file Cấm)

SOÁT LẦN CUỐI: chat soát thay

| Lỗi vòng 3 | Sửa | Ca (đỏ trên code trước vòng 4 → xanh sau) | Đột biến |
|---|---|---|---|
| 1 — `_Metadata` kê danh sách cố định (K5) | `backup.js` `dungTepSaoLuu`: `themTrangMeta(wb, co.map((t) => t.name)…)` — kê đúng bảng ĐÃ XUẤT (`bangDangCo`); tệp xuất MỘT bảng (`themTrangMeta(wb, tableDef.name)`) vốn đã đúng | T18d (máy nguồn M thiếu `nv_tb_da_gui` → xuất → B trống xem trước 200, `_Metadata` không kê bảng đó): ĐỎ trước vá (`400 KHOI_PHUC_TEP_KHONG_DU … tệp thiếu: POS - Tin đã báo nhân viên`) → XANH | BV-META-DANH-SACH-CO-DINH |
| 2 — `tenTep` không có ca (K3) | không đổi code (đã đúng) — thêm ca | T17b (tên có TAB + dài 128 → nhật ký "POS-" + 76 chữ x). Xanh trên code trước vòng 4 (code đúng, chỉ chưa khoá); ĐỎ trên gốc của việc (chưa có nhật ký). Đo thêm: BEL / ESC trong tên tệp bị busboy từ chối TRƯỚC route (`Malformed part header`, 500 HTML) — bảng `FIELD_VCHAR` (`node_modules/busboy/lib/types/multipart.js:634`) chỉ nhận TAB trong nhóm 0–31 → ca dùng TAB | VS-TEN-TEP-KHONG-CAT, VS-TEN-TEP-KHONG-LOC |
| 3 — chú thích bước 048 sai (K4/K1) | `nang_cap/048_dong_y_chinh_sach.js:5` nói rõ "vào máy đang bán bị chặn … máy trống: chép cùng sổ tiền, KHOIPHUC-1". Rà K4: `grep -rn BANG_KHONG_KHOI_PHUC server` ngoài `backup.js` → 3 chỗ (046, 048, `xoaTaiKhoan.js:15`); `xoaTaiKhoan.js` nói về `tb_thiet_bi` (luôn bỏ) và trang tin ưu đãi (bỏ cả ở chế độ sổ tiền — T13d) → vẫn đúng | (chú thích) | — |
| 4 — ngày sao lưu chỉ kiểm `!!` (K3) | không đổi code — siết ca | T12 so `ngay_sao_luu` = `backup_date` của tệp A (và đúng dạng giờ VN); T12g tệp ghi `2026-12-09T23:30:00` → đúng chuỗi đó. Xanh trên code trước vòng 4; ĐỎ trên gốc (không có tóm tắt) | VS-NGAY-SAO-LUU-SAI |
| 5 — diễn tập đo bằng hàm đang thử (K3) | `thu_KHOIPHUC1_dien_tap.js`: `lechMoiNhom` lặp thẳng BAT_BIEN (trừ I7), đòi 0 lệch MỌI nhóm trên A và B; kết quả khôi phục đòi `so_cu = 0` và `so_can_xem = 0` | 25/25 xanh sau sửa; trên gốc vẫn sập (thiếu `lechToanSo` ở khôi phục) | không đột biến riêng: dữ liệu diễn tập sạch, đột biến phải vừa làm hỏng dữ liệu chép vừa giấu khỏi `lechToanSo` → CHƯA KIỂM |
| 6 — hai gạch Phát hiện mâu thuẫn | xoá gạch "tránh vòng nạp" (giữ gạch nói lý do vòng nạp SAI); grep "vòng nạp" cả file: còn ở bảng vòng 1 (đã chú SAI), báo cáo nguyên văn vòng 2, bảng vòng sửa 2 và gạch Phát hiện đúng | — | — |
| 7 — thiếu `--day-du` / cổng / thử tay | ghi mục "Kiểm" và "Thử tay trên điện thoại" dưới đây; cổng `chay` ghi ở bước 11 | — | — |
| NGHI NGỜ — hướng dẫn bước 4 | sửa lời: lớp mạng trước Render có thể cắt ~100 giây dù máy chủ vẫn chép; ĐỢI vài phút rồi mới bấm lại; lần trước còn chạy thì máy báo bận | — | — |
| NGHI NGỜ — soát bảo mật không phủ HEAD | chạy soát bảo mật lần 2 (lần cuối) trên cả nhánh ở HEAD sau vòng sửa 4 — mục "Soát bảo mật — lần 2" | — | — |
| NGHI NGỜ — mã nhận điểm | ghi rõ ở Nghiệm thu 6: `diem_nhan_*` chỉ phủ gián tiếp (diễn tập so trang "Mã ưu đãi khách mới" từng ô) | — | — |
| ĐƠN GIẢN — `gon20` / số 20 | KHÔNG làm ở vòng 4 (vòng 4 chỉ sửa đúng các LỖI lần soát nêu) — ghi Phát hiện | — | — |

Đột biến sau vòng sửa 4 (cả bộ, HEAD 19684367): **TỔNG 63 · BẮT 63 · SỐNG 0 · HỎNG 0 · LẠC 0**, có ĐỐI CHỨNG (bản chưa đột biến 61/0 và 25/0).
Bằng chứng chạy lại lần 5 (`bang_chung_do.txt`): bài nhanh gốc 13 · 48 / trước vòng 4 60 · 1 (T18d) / HEAD 61 · 0; diễn tập gốc 5 · 4 (B sập) / HEAD 25 · 0.

Phát hiện thêm (vòng sửa 4):
- `backup.js` `gon20` của `/restore` chép lại `slice(0, 20).map(({ bat_bien, mo_ta }))` của nhánh `soLech`, số 20 rải ba chỗ — gom một hàm + hằng có tên (mẫu `TRAN_DONG` của `doiSoat.js`) khi tách `backup.js` sau khai trương.
- Tệp xuất bằng code TRƯỚC vòng sửa 4 từ máy có bước nâng cấp hỏng vẫn kê bảng thiếu trong `_Metadata` → vẫn bị "không đủ" ở máy mới; tệp đêm kế tiếp (code mới) thì đúng.
- Tên tệp có BEL / ESC (hiếm — trình duyệt không đặt) bị multer / busboy ném lỗi trước route; ở máy thật bộ bắt lỗi chung `server/index.js:223`
  trả 500 `{ error: 'Internal server error' }` (không `code`; bài thử dựng express trần nên thấy 500 HTML) — có từ trước việc này, mọi cửa tải tệp đều vậy.

## Thử tay trên điện thoại (LUAT §6.4 — chủ quán làm, máy không làm được)
1. Máy ĐANG BÁN (quầy thật): Cài đặt › thẻ "Sao lưu & Khôi phục (Excel)" › "Khôi phục từ file Excel" → chọn tệp đêm → thấy lời "Máy đang có dữ liệu bán
   hàng — chỉ khôi phục sổ tiền vào máy trống", KHÔNG hiện ô PIN, không có gì đổi.
2. Máy TRỐNG (Replit — kho thử mới, đã đặt PIN chủ quán): chọn cùng tệp → khung "Tệp có sổ tiền" hiện ngày sao lưu, số đơn, ngày đơn cuối, tổng ví, tổng
   điểm còn hạn — đọc được trọn trên màn điện thoại, chữ không tràn; bấm Huỷ → không có gì được ghi.
3. Cùng máy trống: bấm "Khôi phục sổ tiền vào máy trống" → ô PIN nổi lên TRÊN khung (không bị che, bàn phím số không che nút xác nhận) → gõ PIN → báo
   số dòng từng trang; bấm lại lần nữa → "Máy đang có dữ liệu…".

## Soát bảo mật — lần 2 (lần cuối; `/soat-bao-mat`, cả nhánh `5921e581^..HEAD` ở HEAD 19684367 — phủ vòng sửa 2 và 4)
Số lỗi: trước lọc 4 · sau lọc (điểm ≥ 8) 0. Lệch so với bước 3 của lệnh: bước lọc báo nhầm do CHÍNH subagent soát làm (dặn tự áp FALSE POSITIVE
FILTERING + "Tiền lệ của kho này" và chấm điểm từng ứng viên) — không khởi chạy subagent lọc riêng cho từng ứng viên; cả 4 ứng viên đều được chấm 1–2/10,
đều cần vai trò chủ quán + PIN + máy trống. Phiên chính không tự soát. Báo cáo nguyên văn:

### Kết quả ngắn
Mình đã soát lần 2 (lần cuối) toàn bộ nhánh `viec/KHOIPHUC-1` ở HEAD **19684367** và **không tìm thấy lỗ hổng nào**. Phần đổi sau lần soát 1 (9d5edae4..HEAD) cũng sạch. Việc soát chỉ đọc code: mình không sửa file, không commit, không chạy lệnh ghi nào. Mình chưa chạy thử để kiểm, kết luận dựa trên việc đọc code.

# Kết luận: 0 lỗ hổng

### Đã soát những gì (file:dòng ở HEAD 19684367)

**Phân quyền và PIN chủ quán**
- `server/routes/backup.js:532–561` (`/preview-restore`) và `:567–659` (`/restore`): cả hai qua `authenticate` rồi kiểm `req.user.role !== 'owner'` → trả 403 (dòng 537, 569), và kiểm này chạy trước mọi xử lý tệp.
- `backup.js:291–300` (`congSoTien`): thứ tự kiểm là máy trống → tệp toàn bộ → PIN. Có `canPin=true` thì hàm trả lời hứa của `quaPin` (dòng 475–480), chỗ gọi `await` nên nhận được giá trị đúng/sai, không có đường né.
- `server/utils/pinChuQuan.js` (`kiemPinChuQuan`): mỗi lượt thử ghi giữ chỗ bằng một câu, so tương đối, sai 5 lần thì khoá 15 phút. Đường khôi phục dùng chung bộ đếm này, nên PIN 4–6 số không dò được qua cửa mới. Xem trước không hỏi PIN và không tiêu lượt.
- Tệp không vượt được PIN hay tài khoản nhân viên: `LUON_BO_SO_TIEN` (dòng 269) luôn bỏ `pos_pin_chu_quan`, `pos_tram_in` (băm khoá trạm), `pos_lenh_in`, máy nhận thông báo và màn khách. `pos_users` luôn bỏ (dòng 325).

**Đường né "trang tiền" (nạp sổ tiền mà không qua PIN)**
- `trangTien` (`backup.js:273`) và `lapKeHoach` (`khoiPhuc.js:75`) cùng đổi tên trang sang tên bảng bằng `tenTrang` (cắt 31 ký tự). Mình kiểm 117 bảng trong `BACKUP_TABLES`: không có hai nhãn nào trùng sau khi cắt. Chỉ có `pos_ma_ahamove` và `pos_ma_ahamove_dung` là dài hơn 31 ký tự, và hai tên cắt ra khác nhau. Vì vậy dù `trangTien` tìm trong `BACKUP_TABLES` còn `lapKeHoach` tìm trong `BANG_KHOI_PHUC` (không có bảng nd), một tờ tính không thể bị bên này coi là "không phải tiền" mà bên kia lại chép vào bảng tiền.
- Trang trống bị bỏ qua giống nhau ở cả hai (`TRANG_TRONG`).
- Việc nhận ra hai trang Ahamove làm phép chặn chặt hơn trước (trước đây bị bỏ qua là "bảng lạ"), không lỏng hơn.

**Chèn SQL**
- `khoiPhuc.js:94`: `PRAGMA table_info(${bang.name})` lấy tên bảng từ `BACKUP_TABLES` cố định.
- `khoiPhuc.js:121`: cột là phần giao giữa cột của trang và cột thật của bảng (lấy từ PRAGMA), giá trị đi qua tham số `?`.
- `mayTrong` (`khoiPhuc.js:26`): tên bảng lấy từ hằng `VE_TRONG`.
- `lechToanSo` (`doiSoat.js:489`) bọc mọi câu bằng `kiemChiDoc` (`doiSoat.js:78`, chỉ cho đọc).

**Chạy đua giữa đo và ghi**
- Phép đo máy trống lặp lại ở câu đầu của giao dịch (`truocKhi`, `backup.js:624`; `khoiPhuc.js:109`). `trongGiaoDich` mở `db.transaction("write")` (`database.js:1759`), nên đơn chen vào hay bấm hai lần không lọt. Phép đo ngoài giao dịch chỉ để báo sớm.

**Lộ thông tin**
- Xem trước trả `tom_tat`, tính từ chính tệp vừa tải lên (`khoiPhuc.js:37`), cộng số dòng của từng bảng, và chỉ chủ quán xem được.
- Lỗi `KHOI_PHUC_SO_LECH` / `KHOI_PHUC_KHACH_DA_XOA` chỉ trả mã bất biến, mô tả và mã khách lấy từ tệp, cho chủ quán.
- Lỗi khác đi qua `loiGhi`, không lộ câu SQLite (`LY_DO` / `lyDo`, `khoiPhuc.js`).
- Dòng nhật ký ghi tên tệp đã lọc ký tự điều khiển và cắt 80 ký tự (`tenTep`, `backup.js:474`). Không ghi PIN.

**XSS**
- Tên tệp, tóm tắt và danh sách lệch hiển thị qua React (`client/src/pages/Settings.jsx`). Phần diff không thêm `dangerouslySetInnerHTML` nào, mình đã grep cả `client/src`.

**Dữ liệu khách đã xoá tài khoản**
- `khachXoaConSo` (`khoiPhuc.js:51`) và `traKhachLo` (`backup.js:303`) chặn ở cả xem trước lẫn khôi phục khi tệp còn số điện thoại thật của khách đã tự xoá. `chayLaiAnDanh` vẫn chạy trong cùng giao dịch.

**Phần đổi sau lần soát 1**
- `_Metadata.tables` chỉ kê các bảng đã xuất (`backup.js:404–409`). Danh sách này là dữ liệu trong tệp do chủ quán tự tạo, chỉ dùng cho phép kiểm "tệp đủ trang" chứ không phải ranh giới bảo mật; PIN và phép đo máy trống vẫn giữ nguyên.
- `traKhachLo` được gộp chung cho hai cửa.
- `tomTat` bớt phần quà đã hết hạn (`quaConHan`).
- Bước 065 nhận ra qua sổ nâng cấp trong tệp (`backup.js:611–613`). Nó chỉ quyết định có đổi đơn vị hiện của nguyên liệu hay không, không mở quyền gì.
- Các thay đổi ở `046`/`048` chỉ là chú thích.

**Phần LAM-TRON-1 có trong diff do ghép từ main** (`orders.js`, `giuCho.js`, `thanh-toan.js`, `hoaDon.js`, `lamTron.js`, `tiers.js`, `doiSoat.js tongHop`, `tienDaTra.js`): mình đã đọc lướt.
- Làm tròn do máy chủ tự tính từ phần tiền mặt (`lamTronTienMat`), không nhận số từ màn hình.
- Mã bill sinh trong giao dịch.
- `PUT /tiers` vẫn đòi PIN.

Mình không thấy điểm nào mới đáng báo ở phần này.

### Các ứng viên đã cân nhắc rồi loại
1. **Đổi tệp cũ để chép đè cài đặt, mức hạng, gói nạp, mệnh giá gift card…** Loại: chỉ làm được khi có vai trò chủ quán, PIN chủ quán và máy trống. Đây là tính năng đúng như thiết kế (điểm 2/10).
2. **Danh sách `tables` trong `_Metadata` do tệp khai, có thể khai thiếu để qua phép kiểm "tệp đủ trang".** Loại: đây là phép kiểm toàn vẹn dữ liệu, không phải ranh giới bảo mật, và người làm được vẫn phải là chủ quán có PIN (2/10).
3. **Khôi phục một tệp cũ hơn lúc khách xoá tài khoản vào máy trống làm số điện thoại cũ quay lại.** Loại: điều này vốn có ở mọi lần khôi phục sao lưu, cần chủ quán và PIN, không phải lỗ người ngoài khai thác được (2/10).
4. **Biết máy có trống hay không trước khi hỏi PIN.** Loại: người hỏi đã là chủ quán, thông tin này không có giá trị (1/10).

---
SỐ LỖI TRƯỚC LỌC: 4 · SAU LỌC (điểm ≥ 8): 0

SOÁT BẢO MẬT: ĐẠT

## Bài học (bước 11)
### 11.1 Gom sự cố
- Bài thử đỏ bất ngờ: diễn tập lộ 2 lỗi THẬT có từ trước (Ahamove 31 ký tự; bước 065 so ngày trên máy mới); diễn tập SẬP trong bản sao đột biến (thiếu
  `tu_chay/cau_hinh.json`); bán gift qua route thật lỗi GIFT_KM_HET_LUOT (mệnh giá khuyến mãi); `--day-du` C3f đỏ (mình đăng ký diễn tập với cờ gần hạn);
  `--day-du` lần 2 đỏ `thu_DONHOP1` D5 khi máy đang chạy song song agent soát — chạy riêng 3/3 xanh, lần `--day-du` sau (máy rảnh) xanh.
- Người gác chặn (`.tu_chay_nhat_ky.jsonl`, cả hai phiên, 51 lần): B-BIMAT-CHU 11 · B-PHANTICH 10 · B-CHUONGTRINH 9 · B-CD-VITRI 8 · CC-LA 5 · GIT-LENH 3 ·
  GIT-TUYCHON 2 · GIT-CHECKOUT 1 · B-TENCHU 1 · B-DICHCHU 1. Phần lớn là lệnh ghép (`cd` giữa lệnh, chạy script kèm lệnh khác, `for`, `pgrep`, `ps e`)
  — tách lệnh thì qua. CC-LA: hook mở phiên (và hook sau tóm tắt ngữ cảnh) đòi `memory_list` nhưng người gác chặn công cụ trí nhớ.
- Ca mới vòng sửa 4 đỏ bất ngờ: T17b với tên tệp có BEL / ESC → 500 trước route (busboy `Malformed part header`) — tên tệp có ký tự điều khiển
  (trừ TAB) không bao giờ tới `tenTep`; ca đổi sang TAB.
- Lỗi agent soát bắt: vòng 1 — 6 lỗi (1 NẶNG: đo máy trống qua kết nối ngoài không bị bài bắt; điểm hết hạn không có trong dữ liệu; "bỏ tin ưu đãi" chỉ là
  "được bỏ"; bằng chứng cũ; diễn tập phủ thiếu; thiếu hướng dẫn). Vòng 2 — 10 lỗi NHẸ (4/7 bảng gắn máy rỗng nên phép bỏ không được thử; CẦN XEM không ca;
  xem trước không khoá trạng thái trang + không chạy cổng khách xoá; tệp code cũ; ví âm; Tổng ví tính quà hết hạn; khoTrong; hồ sơ sai; LUAT §5; thiếu ý
  mật khẩu App). Vòng 3 — 7 lỗi NHẸ (`_Metadata` kê danh sách cố định → chặn oan tệp từ máy thiếu bảng; `tenTep` không ca; chú thích 048 sót; ngày sao
  lưu chỉ `!!`; diễn tập đo bằng hàm đang thử; hai gạch Phát hiện mâu thuẫn; thiếu `--day-du` / cổng / thử tay) → vòng sửa 4 trong phiếu.
  Soát bảo mật: lần 1 (HEAD 9d5edae4) 0 lỗi; lần 2 (HEAD 19684367, phủ vòng sửa 2 + 4) 0 lỗi sau lọc.
- Vượt ngân sách? Phiếu ~700 dòng, trần 1200: code + bài thử (không tính hồ sơ / dist) +951 −77 trên 13 tệp — trong trần, quá mức ước ~250 dòng; phần máy
  chủ + màn chỉ +238 −75 (7 tệp), phần còn lại là bài thử (`thu_KHOIPHUC1.js` 492, diễn tập 192) mọc qua 3 vòng soát (`git diff --shortstat 992d96ff HEAD`).
- Phải hỏi / dừng: dừng một lần đúng luật (chờ duyệt kế hoạch). Không câu hỏi mới ở phiên `tiep`.
- Lệnh phải làm lại: chạy lại bằng chứng 3 lần (A16) vì đổi bài sau khi ghi; `--day-du` 3 lần.

### 11.2 Xếp ngăn
**KHOÁ** (trong Phạm vi → đã làm trong việc này):
1. Danh sách "luôn bỏ" phải có MỘT dòng dữ liệu cho TỪNG phần tử ở máy nguồn + một đột biến gỡ TỪNG phần tử (T13 / T13e + VS-LUON-BO-* ×7) — bảng rỗng
   thì TRANG_TRONG che phép bỏ (vòng 2: 4/7 SỐNG).
2. Mỗi nhóm chủ quán nói "không chặn" có MỘT ca + đột biến "nhóm đó thành chặn" (T6d + VS-K5-LECH-CU-CHAN; T6e + VS-K5-CAN-XEM-CHAN).
3. Xem trước và khôi phục dùng chung kế hoạch → bài so cả `preview[].status` (T12f + VS-XEM-TRUOC-KE-HOACH) và chạy chung cổng (`traKhachLo`, T14c).
4. Phép đo "dưới khoá ghi" có đột biến "đo qua kết nối ngoài NGAY trong móc giao dịch" (T10b + VS-TRONG-KET-NOI-NGOAI), không chỉ gỡ móc.
5. Tổng có điều kiện lọc (điểm còn hạn, quà còn hạn) → dữ liệu thử có dòng bị lọc ra + ca hai phía (T12, T12d/T12e).
6. Diễn tập đòi "trang luôn bỏ KHÔNG được chép" (chiều phải bỏ), không chỉ "được phép bỏ".
6b. (vòng sửa 4) Diễn tập "mọi bất biến ĐẠT" đo bằng trọng tài ĐỘC LẬP (`lechMoiNhom` lặp thẳng BAT_BIEN) và đòi 0 lệch MỌI nhóm — không đo bằng hàm
   đang thử. Chuỗi người dùng đặt vào nhật ký có ca ký tự điều khiển + dài hơn trần (T17b + VS-TEN-TEP-KHONG-CAT / -KHONG-LOC). Ô ngày trong tóm tắt so
   BẰNG chuỗi tính tay (T12g + VS-NGAY-SAO-LUU-SAI). Siêu dữ liệu mà phép chặn đọc phải ghi điều THẬT: ca máy nguồn thiếu bảng (T18d + BV-META-DANH-SACH-CO-DINH).
**KHOÁ — đề xuất ngoài Phạm vi** (máy không tự làm):
7. `tu_chay/` (người gác / hook mở phiên): hook SessionStart đòi `memory_list` mà người gác CC-LA chặn → hoặc cho `mcp__memory__memory_list` qua người
   gác, hoặc bỏ câu đòi trong hook. Ca đỏ: phiên mở có hook → gọi memory_list → bị chặn.
8. `kiem_tra_truoc_khi_giao.js` (trong Phạm vi nhưng là việc khung): phép "bài chạy thật" đỏ khi máy bận (DONHOP1 D5 −1) — đề xuất ghi số lần chạy lại /
   cảnh báo "máy bận" thay vì FAIL; KHÔNG làm ở đây (K8: chưa đo đủ để biết là bắt oan).
**NGUYÊN TẮC** (`KHUON_LOI.md` — ngoài Phạm vi, đề xuất cho chat):
9. K4 — "như màn X" / "cùng quy tắc với Y" trong câu trả lời của chủ quán → liệt kê MỌI nguồn của nhóm đó ở X (bất biến + phép phụ D1 / CK / DC) và mọi
   tổng cùng màn có hạn (điểm → quà ví). Đã gây: KHOIPHUC-1 vòng 1 (điểm hết hạn) + vòng 2 (quà ví hết hạn).
10. K1 — đổi bộ kiểm (gỡ cờ) hay mở khoá một nhóm bảng → grep `trang_thai.md` + MỌI chú thích "KHÔNG khôi phục" của nhóm đó. Đã gây: KHOIPHUC-1 vòng 2
   (chú thích cờ gần hạn; 9 chú thích "KHÔNG khôi phục").
11. K1 — lý do "không làm được" (vòng nạp) cũng là khẳng định về code: chạy thử / đọc chữ ký hàm trước khi viết. Đã gây: vòng 1 ghi "dời là vòng nạp",
   vòng 2 chỉ ra `lapKeHoach(wb, bangSaoLuu)` nhận danh sách qua tham số.
12. K3 — đột biến hứa trong kế hoạch §8 phải có tên trong `dot_bien.py` trước lần soát đầu (máy tự đối chiếu danh sách). Đã gây: 4 tên thiếu tới vòng 2.
12b. K5 — phép chặn đọc SIÊU DỮ LIỆU (danh sách bảng trong `_Metadata`) → trước hết kiểm siêu dữ liệu ghi điều THẬT (bảng đã xuất) hay chỉ chép một
   danh sách cố định. Đã gây: KHOIPHUC-1 vòng 3 lỗi 1 (máy nguồn có bước nâng cấp hỏng → tệp đúng mà bị "không đủ").
12c. K4 — người soát đưa danh sách chỗ cần sửa vẫn phải tự grep cả kho cùng khuôn; vòng sửa đổi `server/` SAU lần soát bảo mật thì soát bảo mật lại (hoặc
   ghi rõ HEAD lần soát đã phủ). Đã gây: KHOIPHUC-1 vòng sửa 2 sửa 046 mà sót 048; soát bảo mật lần 1 không phủ vòng sửa 2.
**BỎ**:
13. GIFT_KM_HET_LUOT trong diễn tập — chọn nhầm mệnh giá khuyến mãi, chỉ một lần.
14. Diễn tập sập trong bản sao vì thiếu `cau_hinh.json` — khuôn `ban_sao` của việc này, đã sửa; các bộ đột biến khác không chạy giả lập.
15. T17b đỏ 500 với BEL / ESC — giới hạn của busboy (chỉ TAB qua), đo một lần, ghi ở chú thích ca + Phát hiện.

### 11.3 Dọn
Không đề xuất xoá lời dặn nào: chưa có phép máy mới thay hẳn một lời dặn trong `KHUON_LOI.md` / `CLAUDE.md`.

## Kiểm (LUAT §6.3 — sau vòng sửa 4)
- `node kiem_tra_truoc_khi_giao.js --day-du` (HEAD d2209683, máy rảnh — không chạy chung việc nặng khác): **PASS 237 · FAIL 0 · CẢNH BÁO 2**;
  "dist đã commit KHỚP với src hiện tại". Hai cảnh báo có từ trước, không ở tệp của việc này: `packages.js:201` route GET có lệnh ghi; chú thích trỏ số
  dòng cứng 6 > 5 (`server/kho/tinh.js:246`, `thu_P20.js:493`, `thu_P26c.js` ×3, `thu_THONGBAOKM2.js:327`). Lần `--day-du` trước (sau vòng sửa 2) có
  thêm cảnh báo giả lập quầy gần hạn (97,2 s) — đo riêng gốc 93 s / HEAD 91 s → có từ trước; lần này không hiện.
- Bài nhanh `thu_KHOIPHUC1.js` 61 · 0; diễn tập 25 · 0; đột biến 63 / 63 BẮT (mục "Vòng sửa 4").
- Cổng `node tu_chay/cong.js chay . 5921e58^ HEAD viec/KHOIPHUC-1`: ghi ở cuối file (chạy trên HEAD sạch sau commit hồ sơ này).

## Báo cáo 7 mục
```
VIỆC:        KHOIPHUC-1 — khôi phục sổ tiền từ tệp sao lưu đêm vào máy TRỐNG (Cài đặt › Sao lưu)
ĐÃ SỬA:      server/utils/khoiPhuc.js — mayTrong (MỘT vị từ máy trống: 7 bảng + ví số dư ≠ 0), tomTat (số đơn · đơn cuối · tổng ví trừ quà hết hạn ·
             điểm còn hạn · ngày sao lưu), khachXoaConSo, kiemSo (lechToanSo trong giao dịch), tenTrang (tên trang Excel cắt 31), dongSeChep;
             server/utils/doiSoat.js — lechToanSo + xepDong dùng chung với màn Đối soát, kiemChiDoc;
             server/routes/backup.js — trangTien (một vị từ cho xem trước + khôi phục), congSoTien (máy trống → tệp toàn bộ → PIN chủ quán, PIN trước
             giao dịch), trangThieu, LUON_BO_SO_TIEN (7 bảng gắn máy), traKhachLo, đo máy trống câu ĐẦU giao dịch (truocKhi), kiểm sổ trước commit
             (sauKhi), nhật ký khoi_phuc_so_tien, so_sach (lệch cũ / cần xem không chặn — Q1 b), tệp mang bước 065, _Metadata kê bảng ĐÃ XUẤT (vòng 4);
             server/utils/xoaTaiKhoan.js — cho khôi phục dùng chung; nang_cap/046, 048 — chú thích;
             client/src/pages/Settings.jsx — khung "Tệp có sổ tiền" + nút + ô PIN (HoiPin), build client/dist;
             cong_cu/thu_SAOLUU2.js, thu_KHO1.js, thu_DONGY1.js — bài cũ sửa (hành vi chủ quán duyệt đổi); kiem_tra_truoc_khi_giao.js — đăng ký 2 bài mới.
BÀI THỬ:     thu_KHOIPHUC1.js (61 ca) trên gốc 992d96f → ĐỎ 13 đạt · 48 hỏng (mọi tệp có trang tiền bị chặn lời cũ, không tóm tắt / PIN / chép / nhật
             ký); sau vá → XANH 61 · 0. thu_KHOIPHUC1_dien_tap.js (25 ca) trên gốc → 5 · 4 (máy B sập: chưa có mayTrong) → XANH 25 · 0. Bài cũ sửa:
             SAOLUU2 41·1 → 42·0, KHO1 82·1 → 83·0, DONGY1 39·1 → 40·0. Đột biến 63 / 63 BẮT (đối chứng 61/0 · 25/0). --day-du PASS 237 · FAIL 0.
ĐÃ RÀ K4:    grep "BANG_KHONG_KHOI_PHUC" server → backup.js + 046 + 048 + xoaTaiKhoan.js:15, chú thích sai đã sửa (046, 048; backup.js 8 chỗ + đầu danh
             sách), xoaTaiKhoan vẫn đúng; grep "substring(0, 31)\|label ===" server → chỉ còn tenTrang; grep "themTrangMeta(" → 2 chỗ gọi (toàn bộ: đã sửa;
             một bảng: vốn đúng); xem trước + khôi phục cùng trangTien / lapKeHoachBoKhoa / traKhachLo; mọi tổng có hạn (điểm, quà ví) lọc bằng hàm có sẵn.
CHƯA KIỂM:   (1) thời gian thật trên Turso và giới hạn ~100 s của lớp mạng trước Render — chép cả sổ trong MỘT giao dịch, mỗi dòng một câu: chưa đo, có thể
             không kịp với sổ lớn; (2) đơn sàn (Q2 — ghép sau KENH-1b); (3) đơn App KH và chuyến giao Ahamove qua route thật (diễn tập chèn SQL);
             (4) ô PIN / khung tóm tắt trên điện thoại thật (3 thao tác ở mục "Thử tay"); (5) phiên App đóng SAU giờ sao lưu sống lại tới hạn token
             (Phát hiện — chủ quán quyết tăng phien_so hay không); (6) khoTrong đo ngoài giao dịch (khuôn KHO-1, Phát hiện); (7) diem_nhan_* chỉ phủ gián
             tiếp qua diễn tập; (8) trọng tài độc lập của diễn tập không có đột biến riêng (dữ liệu diễn tập sạch); (9) tên tệp tiếng Việt qua multer
             (latin1) chưa thử; (10) cổng PR (`cong.js chay`) — kết quả ở cuối file.
GIT:         (trước commit hồ sơ này) d2209683 KHOIPHUC-1: bằng chứng chạy lại lần 5 (sau vòng sửa 4) — gốc 13·48 và 5·4, HEAD 61·0 và 25·0
             323a8b4c KHOIPHUC-1: đột biến vòng sửa 4 (+4 tên; cả bộ 63/63 BẮT, đối chứng 61/0 · 25/0)
             Commit cuối + HEAD ĐÃ KIỂM ở dòng cuối file; nhánh đã push origin/viec/KHOIPHUC-1.
BÀI HỌC:     KHOÁ 7 (6 + 6b đã làm) · đề xuất KHOÁ 2 · NGUYÊN TẮC 6 · BỎ 3 — chi tiết ở ## Bài học
```

## Chủ quán cần quyết (gom — không chặn việc)
1. LUAT §5 "tính năng tiền mới phải kèm quy tắc đối soát": khôi phục KHÔNG thêm quy tắc đối soát riêng — mốc là dòng nhật ký Cài đặt "Khôi phục sổ tiền từ
   tệp … (ngày đơn cuối …)"; đề xuất: Đối soát hiện dòng đó làm mốc "sổ bắt đầu từ tệp" (việc sau).
2. Phiên App đóng sau giờ sao lưu: đề xuất tăng `phien_so` mọi khách ở chế độ sổ tiền (buộc đăng nhập lại) — đổi bảng B ≠ A nên diễn tập phải nới đúng cột đó.
3. Gộp nhánh này SAU KENH-1b (Q2), rồi thêm đơn sàn vào diễn tập.
4. Cổng PR mục A13 cho mỗi lệnh kiểm 15 phút (`tu_chay/cong.js`, `timeout: 900000`); `--day-du` trên máy mây này mất ~17,7 phút (đo dưới) — đề xuất: đo
   lại trên máy chạy cổng thật (GitHub), nếu cũng sát / vượt thì chủ quán quyết nâng hạn hoặc tách bộ kiểm (máy KHÔNG tự nới — K8).

## Cổng (`node tu_chay/cong.js chay`, bước 11.4 — HEAD f1e00057, cây sạch)
**Lần 1 — mốc theo skill `5921e58^`:**
```
✗ [A13] `npm test` đỏ:
> pos-system-turso@2.3.0 test
> node kiem_tra_truoc_khi_giao.js
✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:

✗ [A16] viec/KHOIPHUC-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_BAO1b.js: <N>"
✗ [A16] viec/KHOIPHUC-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_BH2.js: <N>"
✗ [A16] viec/KHOIPHUC-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_DOISOAT1.js: <N>"
✗ [A16] viec/KHOIPHUC-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_GIAODIEN2.js: <N>"
✗ [A16] viec/KHOIPHUC-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_HD1.js: <N>"
✗ [A16] viec/KHOIPHUC-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_LAMTRON1.js: <N>"
✗ [A16] viec/KHOIPHUC-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_TOPPING1.js: <N>"
✗ [A16] viec/KHOIPHUC-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_UUDAI1.js: <N>"
✗ [A16] viec/KHOIPHUC-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_gia_lap.js: <N>"
✗ CỔNG ĐỎ (CHẠY) — 11 lý do
```
Truy nguyên (K2 — truy trước, sửa sau): nhánh ghép main ở `992d96f` (cha: `8139b05` + `62fefec9`) SAU commit PHIEU, nên mốc `5921e58^` kéo cả bài thử
của PR #241 / #242 vào diff — `git diff --name-only 5921e58^ 62fefec9 -- cong_cu | grep thu_` ra đúng 9 tệp trên (không tệp nào của việc này).
Mốc đúng là phía main của commit ghép `62fefec9` (cổng thật trên GitHub so với main; người soát vòng 3 cũng dùng mốc này).

**Lần 2 — mốc `62fefec9`:**
```
· CẢNH BÁO A16: `cong_cu/thu_KHOIPHUC1_dien_tap.js` chạy trên gốc in 9 ca ≠ 25 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:

✗ CỔNG ĐỎ (CHẠY) — 1 lý do
```
Truy nguyên A13 (đo, không đoán — K1): lời đỏ không có dòng nào của bộ kiểm (bộ kiểm chỉ in ở cuối) — khớp với bị CẮT ở hạn 900 s của `cong.js` A13.
Đo trên cùng HEAD, máy không chạy việc khác: `node kiem_tra_truoc_khi_giao.js --day-du` → **PASS 237 · FAIL 0 · CẢNH BÁO 2**, dist KHỚP, thời gian
**1064 s (~17,7 phút)** (`date +%s` 1797521132 → giờ ghi tệp kết quả 1797522196). Phần của việc này trong đó: bài nhanh 15 s + diễn tập 6 s (đo riêng)
→ không có việc này vẫn ~17,4 phút > 15 phút: vượt hạn là của máy mây (chậm), có từ trước, không do mã. `npm test` (lần 1 cũng bị cắt) chạy tay sau đó:
PASS 232 · FAIL 0 (~19 phút lúc máy còn tiến trình con của cổng); ở lần 2 nó qua trong hạn. Cảnh báo A16 của diễn tập: trên gốc máy B sập (chưa có
`mayTrong`) nên chỉ in 9 ca — đúng "bài dừng sớm trên gốc" (bằng chứng ở `bang_chung_do.txt`). KHÔNG nới hạn cổng (K8) — chủ quán quyết (mục 4 trên).
Kết luận: cổng CHƯA ĐẠT trên máy mây này — lần 2 chỉ còn đúng một ✗ (A13 `--day-du` quá giờ); không có ✗ nào khác.

Phát hiện (khung — ngoài Phạm vi, đề xuất KHOÁ cho chat): skill bước 4 / 11.4 lấy mốc `<PHIEU đầu>^` — sai khi nhánh đã ghép main sau PHIEU (kéo
bài của PR khác vào A16). Đề xuất: `tu_chay/skill_lam_viec.md` + `/ra-soat` + `/soat-bao-mat` dùng mốc = phía main của commit ghép mới nhất khi có
(hoặc `git merge-base` với main); ca đỏ: nhánh có commit ghép main sau PHIEU → cổng mốc cũ đỏ A16 ở bài không thuộc việc.

HEAD ĐÃ KIỂM: f1e00057

Chat ghép main (#243 KENH-1b · #244 HOAN-TIEN-2 · #245 LAM-TRON-1b) 18.12 sáng: xung đột backup.js (giữ pos_kenh_chuyen + chữ "vào máy đang bán") + client/dist
(build lại). Chạy lại trên bản ghép: thu_KHOIPHUC1 61·0 · diễn tập 25·0 · SAOLUU2 42·0 · KHO1 83·0 · DONGY1 40·0 · HOANTIEN2 134·0 · LAMTRON1b 81·0 · KENH1b 109·0 ·
XOATK1 111·0 · DOISOAT1 140·0. Kiểm sổ sau khôi phục lặp mọi bất biến nên I22 (đơn sàn) tự vào. CHƯA KIỂM (để phiếu nhỏ KHOIPHUC-1b): diễn tập chưa có
đơn sàn, khoản hoàn tiền mặt / CK (pos_hoan_tien), mã bill nhập qua App (nhap_luc) — ba loại dữ liệu gộp sau khi nhánh này viết diễn tập.
HEAD ĐÃ KIỂM: 70133eec

## Phát hiện — cổng GitHub `cong-chay` PR #246 đỏ A13 (máy, 18.12, HEAD 49259104)
Chat báo: cổng GitHub đỏ 2 lần ở A13 — `--day-du` "PASS 242 · FAIL 1"; log chỉ in 20 dòng cuối (toàn ✓), không thấy bài nào đỏ.
Máy chạy lại trên HEAD 49259104 (cây sạch, `npm ci` gốc + client do hook mở phiên), KHÔNG tái hiện được — không có dòng ✗ nào để chép:
- Kho làm việc: `node kiem_tra_truoc_khi_giao.js --day-du` → **PASS 243 · FAIL 0 · CẢNH BÁO 2** (dist KHỚP; hai cảnh báo có từ trước, không ở tệp của
  việc này: `packages.js:201` route GET có lệnh ghi; chú thích số dòng cứng 6 > 5 — `server/kho/tinh.js:246`, `thu_P20.js:496`, `thu_P26c.js` ×3,
  `thu_THONGBAOKM2.js:327`).
- Cây MỚI giống checkout của CI (`git archive HEAD` + `.git`, không tệp bị bỏ qua, không `data/`; `npm ci` gốc + client), chạy ĐÚNG thứ tự A13 của cổng
  (`npm test` rồi `--day-du` cùng cây): `npm test` PASS 238 · FAIL 0; `--day-du` **PASS 243 · FAIL 0 · CẢNH BÁO 2** (cùng hai cảnh báo trên).
Khoanh vùng (từ code + log chat dẫn): `cong.js` A13 chỉ in 20 dòng cuối (`duoi(r.stdout + r.stderr)`, n = 20); khi có lỗi bộ kiểm KHÔNG in lại danh
sách ✗, chỉ thêm dòng cuối "✗ CÓ LỖI — sửa xong rồi commit…" (`kiem_tra_truoc_khi_giao.js`, khối sau dòng ĐẾM). Vậy 20 dòng cuối là mục S từ khoảng
`thu_INCHU1.js` / `thu_HIENTHI1.js` trở xuống — gồm `thu_KHOIPHUC1.js`, `thu_KHOIPHUC1_dien_tap.js`, `thu_HOANTIEN2.js`, `thu_KENH1b.js`, giả lập — nên
trên CI các bài đó ✓; dòng ✗ nằm ở phần trước. `npm test` (không cờ) qua trên CI → phép đỏ gần như chắc là phép CHỈ chạy ở `--day-du` (so bản dựng dist mục D5, `tu_chay/thu_cong.js`
mục T) hoặc bài chạy thật thất thường theo tốc độ máy. Ở máy này D5 ✓ (dist KHỚP), `thu_cong.js` ✓ (21,6 s), không bài chạy thật nào sát hạn 120 s ngoài
`thu_gia_lap.js` (87,2 s — ✓ trên CI, nằm trong 20 dòng cuối). Kết luận: KHÔNG có bằng chứng lỗi do việc này; nguyên nhân chưa xác định (CHƯA KIỂM).
Máy không đọc được log GitHub: người gác chặn `gh` (B-CHUONGTRINH) — không lách.
Đề xuất (khung — ngoài Phạm vi, chủ quán / chat làm): (1) chat mở log job `cong-chay` → bước "Cổng chạy": nếu log có khối `--day-du` đầy đủ thì tìm dòng
`✗`; nếu chỉ có 20 dòng thì (2) `tu_chay/cong.js` A13 in thêm MỌI dòng có `✗` của đầu ra (không chỉ 20 dòng cuối) — ca đỏ: bộ kiểm có một ✗ ở đầu
và 20 dòng ✓ ở cuối → lời A13 hiện nay không nêu ✗ nào; (3) chạy lại job (`rerun-failed-jobs`) một lần để biết đỏ đều hay thất thường.
Không sửa phép kiểm, không sửa code (không có dòng ✗ của việc này).

HEAD ĐÃ KIỂM: 49259104

