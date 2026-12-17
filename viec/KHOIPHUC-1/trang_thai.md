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
xong, soát độc lập vòng 1 KHÔNG ĐẠT → vòng sửa 1 xong → soát vòng 2.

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
6. **Bộ kiểm** — `kiem_tra_truoc_khi_giao.js`: `thu_KHOIPHUC1.js` chạy mọi lần (MT_SACH), diễn tập chạy ở `--day-du` (MT_SACH, hạn 120 s, cảnh báo gần hạn).

### Lệch so với kế hoạch
- Thêm `tenTrang` (lỗi Ahamove 31 ký tự) và sửa bước 65 — kế hoạch không có; cả hai do diễn tập lộ ra, đều trong `server/` (Phạm vi).
- Diễn tập: đơn App KH và đơn giao Ahamove không có (giả lập chưa có khách App / Ahamove giả) → CHƯA KIỂM; thêm gift card (route thật) + đòi có đơn trừ ví mẹ.
- Ca T5 "thiếu PIN" trả `PIN_CHU_QUAN_SAI` (đúng cổng `kiemPinChuQuan` hiện có), phiếu ghi "401/403 như cổng PIN" — giữ cổng có sẵn.

### Đột biến (`viec/KHOIPHUC-1/dot_bien.py`, 44 tên) — chỗ vá → đột biến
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
3. **Xem trước.** Cài đặt › thẻ "Sao lưu & Khôi phục (Excel)" › ô "Khôi phục từ file Excel" → chọn tệp. Màn hiện khung "Tệp có sổ tiền": ngày sao lưu, số đơn, ngày đơn cuối, tổng tiền ví,
   tổng điểm còn hạn. Đối chiếu với điều bạn nhớ (đơn cuối có đúng hôm qua không). Sai tệp → bấm Huỷ, chưa có gì được ghi.
4. **Khôi phục.** Bấm "Khôi phục sổ tiền vào máy trống" → gõ PIN chủ quán → chờ (tệp lớn có thể mất vài chục giây). Kết quả:
   - Thành công: báo số dòng từng trang; nếu có "chỗ lệch cũ / cần xem" thì ghi rõ số — xem ở Đối soát. Nhật ký Cài đặt có một dòng
     "Khôi phục sổ tiền từ tệp … (ngày đơn cuối …)".
   - Bị từ chối (máy đang có dữ liệu · tệp không đủ trang · dòng hỏng ở trang X dòng Y · sổ lệch ở bất biến Z): KHÔNG có gì được ghi, máy vẫn trống —
     chụp màn hình lời báo gửi chat.
5. **Sau khi xong (trước khi mở bán):** (a) mở **Cần duyệt** xem lại việc đang chờ trong tệp (yêu cầu hoàn, làm lại chờ duyệt…) — đó là việc của hôm qua,
   xem kỹ trước khi duyệt; (b) mở **Đối soát** nếu có lệch cũ / cần xem; (c) tạo lại tài khoản nhân viên (tệp không mang mật khẩu), ghép lại màn khách,
   trạm in, máy nhận thông báo (tệp không mang khoá máy cũ); App KH tự đăng ký nhận thông báo lại; (d) sổ là sổ LÚC SAO LƯU: việc xảy ra sau giờ sao lưu
   (đơn bán, nạp ví, khách tự xoá tài khoản…) không có trong tệp — khách đã xoá tài khoản sau giờ đó sẽ thấy tài khoản cũ quay lại; ghi tay rồi xử lý lại.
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
| ĐƠN GIẢN — dời luật ra khỏi `backup.js` | KHÔNG dời: `trangTien` / `trangThieu` / `LUON_BO_SO_TIEN` cần `BACKUP_TABLES` + `BANG_KHONG_KHOI_PHUC` (định nghĩa trong `backup.js`, `khoiPhuc.js` đã được `backup.js` nạp → dời là vòng nạp); `congSoTien` trả `res` (việc của route). Ghi Phát hiện cho đợt tách sau khai trương | — |
| (bộ kiểm --day-du) C3f đỏ | Diễn tập đăng ký với cờ gần hạn — chỉ 3 bài được bật. Bỏ cờ (K8: lỗi ở mã của mình, phép kiểm đúng) | `9755d7b5` |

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
