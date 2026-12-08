# TRAM-HOC-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/TRAM-HOC-2 · cây sạch
- HEAD 98c0c59 · FETCH_HEAD 98c0c59 (bằng nhau — không kéo)
- `git log --oneline -3`:
  - 98c0c59 PHIEU: TRAM-HOC-2 — thêm cách học khổ tem cho Xprinter thật (chủ quán 16:49)
  - 65ad9ea Merge pull request #199 from pos-tuquyduong/viec/ANH-XEM-1
  - de80576 PHIEU: ANH-XEM-1 — bằng chứng cổng GitHub (C6 DONHOP1, SỐ CA ANHXEM1 120)

## Tiến độ
- [x] 1 đối chiếu · [x] 2 đọc · [x] 3 kế hoạch · [x] 4 bài thử đỏ · [x] 5 sửa · [ ] 6 kiểm · [ ] 8 soát · [ ] 10 báo cáo · [ ] 11 bài học

## Phát hiện
- Sổ lệnh TSPL/TSPL2 (TSC) KHÔNG tải được: máy mây chặn tên miền (người gác chặn curl ra ngoài; agent tải trang báo `ENOTFOUND www.tscprinters.com`,
  `www.mediaform.de`). Phiếu A1 dặn cách "kéo tem tới mép tem kế tiếp" (HOME / FORMFEED) phải đọc sổ, ghi trang, KHÔNG đoán lệnh → máy KHÔNG thêm cách
  này; làm 3 cách phiếu đã ghi rõ lệnh (A3 cho phép 3–4 nút). Muốn thêm cách 4: chat đọc sổ, ghi trang, mở phiếu sau (thêm một mục vào danh sách trắng
  ở trạm + máy chủ + màn).

## Soát kế hoạch (agent phụ chỉ đọc, bước 3)
- Bắt lỗi thật: kế hoạch đầu giữ số cách ở cột `to_so` → `lenhSauCungTo` (`m.to_so = L.to_so OR m.to_so = 0`) không coi lệnh "Cách 2" lỗi là đã
  được thay khi bấm "Cách 3" → đỏ + kêu mãi. ĐỔI sang cột `so_lan_in` (lệnh thử luôn NULL, không nằm trong UNIQUE / lenhSauCungTo / số lần).
- Gợi ý khác đã theo: ca Node gọi onClick (V6) thay vì chỉ Chromium; ca In lại khi trạm cũ (S7); thêm bài vào bộ kiểm.
- Bỏ nhãn "· cách n" ở hàng lệnh (ngoài Nghiệm thu, cần thêm cột ở danhSach).

## Chỗ vá → đột biến (viec/TRAM-HOC-2/dot_bien.py)
| Chỗ vá | Đột biến |
|---|---|
| may_in.js `gapdetect_so` = GAPDETECT cao×8, khe×8 làm tròn | VS-1-x-khong-doi-diem · VS-2-x-la-chieu-rong · VS-3-khe-khong-lam-tron |
| may_in.js danh sách trắng, lạ → cách đầu | VS-4-tra-ten-qua-doi-tuong · VS-5-tram-mac-dinh-gapdetect |
| may_in.js `autodetect` | VS-6-autodetect-thanh-gapdetect |
| tram_in.js HO_TRO báo `hoc_kho_cach` | BV-7-tram-khong-bao-cach |
| tram_in.js truyền `du_lieu.cach` | BV-8-tram-bo-cach |
| hangDoiIn.js HO_TRO nhận `hoc_kho_cach` | BV-9-may-chu-khong-nhan-ho-tro |
| hangDoiIn.js quayGuiThu chặn cách ngoài danh sách / loại khác | VS-10-cach-sai-khong-chan · VS-11-cach-cho-moi-loai |
| hangDoiIn.js tramHieu đòi `hoc_kho_cach` khi có cách | BV-12-tram-cu-nhan-cach |
| hangDoiIn.js tramNhan: lệnh có cách chỉ cho trạm hiểu cách | BV-13-tram-cu-nhan-lenh-co-cach |
| hangDoiIn.js du_lieu.cach chỉ cho trạm hiểu cách | BV-14-tram-cu-nhan-du-lieu-cach |
| hangDoiIn.js duLieuHocKho số cách → tên | VS-15-luon-gui-mac-dinh |
| hangDoiIn.js themThu lưu số cách | BV-16-khong-luu-cach |
| hangDoiIn.js In lại giữ + kiểm cách | BV-17-in-lai-mat-cach · BV-18-in-lai-khong-kiem-cach |
| hangDoiIn.js tomTat `hoc_kho_cach` | BV-19-tom-tat-luon-co-cach |
| hangDoiIn.js hằng số mặc định / danh sách | VS-20-mac-dinh-may-chu-khac · VS-21-may-chu-thu-tu-lech |
| routes/in.js chuyển `cach` | BV-22-route-bo-cach |
| HocKhoCach.jsx ẩn / gập / nút / FEED / bận | BV-23-dong-gap-luon-hien · VS-24-mo-san · VS-25-nut-gui-sai-cach · BV-26-bo-nhac-feed · VS-27-ban-khong-khoa-nut |
| tramIn.js CACH_HOC_KHO | VS-28-man-thu-tu-lech |
| index.jsx gắn + gọi hocKho | BV-29-man-khong-gan · VS-30-man-goi-nut-chinh |
| api.js hocKho | VS-31-api-sai-loai |
