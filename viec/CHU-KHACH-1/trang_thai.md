# CHU-KHACH-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/CHU-KHACH-1 · cây sạch
- HEAD c26f944 · FETCH_HEAD c26f944 (bằng nhau — không kéo)
- git log --oneline -3:
  - c26f944 PHIEU: CHU-KHACH-1 — chữ gửi khách sửa được trong Cài đặt — đợt 1 phía POS (kế hoạch ngắn rồi làm)
  - 8a1b696 Merge pull request #200 from pos-tuquyduong/viec/NHU-CAU-BANG-1
  - 0f5362e PHIEU: NHU-CAU-BANG-1 — chat bàn 49 ghép main 65ad9eaf, HEAD ĐÃ KIỂM e50e1ed5

- Môi trường: kho mở ở dạng NÔNG (shallow) → 3 bài cũ dùng lịch sử git (BH2, SAOLUUDEM1, NDAPI1) đỏ "bad revision"; đã `git fetch -q --unshallow origin viec/CHU-KHACH-1`
  (chỉ tải lịch sử, không đổi file) → xanh lại.

## Chỗ vá → đột biến (viec/CHU-KHACH-1/dot_bien.py — 39 đột biến, chạy 08.12: BẮT 39 · SỐNG 0 · HỎNG 0 · LẠC 0, có đối chứng xanh)
| Chỗ vá | Đột biến |
|---|---|
| hoaDon.js dòng voucher | BV-HD-VOUCHER |
| hoaDon.js tên khách lẻ (so mốc TEN_KHACH_LE_LUU) | BV-HD-KHACH-LE · VS-HD-KHACH-LE-DE-TEN-GO |
| hoaDon.js {ten_khach} khách lẻ / chuTem | BV-HD-QUY-KHACH · BV-TEM-QUY-KHACH |
| hoaDon.js giao hàng / Mã GD / Ahamove / giảm ship | BV-HD-GIAO · BV-HD-MA-GD · BV-HD-AHA · BV-HD-SHIP |
| inPhieu.js "LẦN n" tem in lại | BV-TEM-LAN · VS-TEM-LAN-QUEN-TRUYEN |
| chuKhach.js mặc định / trim / thẻ / trần | VS-MD-KHACH-LE · VS-KHONG-TRIM · BV-THE-LA · VS-THE-LA-BO-DANH-SACH · BV-THIEU-THE · VS-TRAN-LECH |
| chuKhach.js luật ngân hàng CK + khoá lúc dùng | VS-CK-CHU-THUONG · VS-CK-DAI · BV-DIEN-CK-KHOA |
| server chuKhach.js luật đối soát (lưu + dùng) | BV-DOI-SOAT-LUU · VS-DOI-SOAT-KHONG-BO-CACH · BV-DOI-SOAT-QR |
| giuCho.js QR qua mẫu | BV-QR-MAU |
| manKhach.js dòng giảm màn khách | BV-MK-GIO-VANG · BV-MK-VOUCHER · BV-MK-HANG |
| hangDoiIn.js / dongHoaDon.js đọc khoá chu_khach_ | BV-TRAM-IN-DOC · BV-APP-BILL-DOC |
| routes/chu-khach.js cổng quyền + kiểm + về mặc định | BV-CONG-PUT · BV-CONG-XEM · BV-PUT-KIEM · BV-XEM-KIEM · VS-VE-MAC-DINH-CHI-O-TRONG |
| settings.js chặn đường song song + gắn cửa | BV-SONG-SONG · BV-GAN-CUA |
| danhSachQuyen.js quyền mặc định TẮT | VS-QUYEN-QL-MAC-DINH-BAT |
| theCaiDat.js thẻ màn | BV-THE-MAN |
| kiem_tra_truoc_khi_giao.js chạy bài | BV-BO-KIEM |

Lần chạy đầu: BV-TRAM-IN-DOC SỐNG — phép A6 soi cả chú thích ("chu_khach_" trong lời nhắc) → sửa bài: bỏ chú thích trước khi soi (commit 933a5ff6), chạy lại BẮT.
