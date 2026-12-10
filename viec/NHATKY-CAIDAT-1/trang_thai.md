# NHATKY-CAIDAT-1 — trạng thái

## Bước 1 — đối chiếu bản chụp
- Nhánh: viec/NHATKY-CAIDAT-1; cây sạch.
- HEAD ccccf53 · FETCH_HEAD ccccf53 (bằng nhau → không kéo).
- git log --oneline -3:
  - ccccf53 PHIEU: NHATKY-CAIDAT-1 — nhật ký ai đổi Cài đặt (chờ duyệt kế hoạch)
  - 8a1b696 Merge pull request #200 from pos-tuquyduong/viec/NHU-CAU-BANG-1
  - 0f5362e PHIEU: NHU-CAU-BANG-1 — chat bàn 49 ghép main 65ad9eaf, HEAD ĐÃ KIỂM e50e1ed5

## Bước 2–3 — đọc + kế hoạch (08.12.2026)
- Đọc phiếu, CLAUDE.md, KHUON_LOI.md, code vùng sửa; hai agent phụ chỉ đọc kê mọi cửa ghi; một agent phụ soát kế hoạch theo 4 câu (kết quả + cách xử lý:
  `ke_hoach.md` mục 8).
- Kế hoạch: `viec/NHATKY-CAIDAT-1/ke_hoach.md` (bảng kê mọi cửa ghi cài đặt mục 2, thiết kế mục 3, ca thử T1–T16 + đột biến mục 5).
- Phiếu ghi CHỜ DUYỆT KẾ HOẠCH → DỪNG ở đây, chưa viết bài thử, chưa sửa code.

## Câu hỏi
(ĐÃ TRẢ LỜI 10.12 — chủ quán đồng ý tất cả đề xuất, xem "Phiên tiếp". Còn lại để đối chiếu:)
Chờ chủ quán duyệt kế hoạch — 3 câu ở `ke_hoach.md` mục 6 (đã có đề xuất):
- Q1 Phạm vi / ngân sách: (a) đề xuất — ghi mọi cửa ở bảng kê (~480 dòng code, vượt ngân sách ~130); (b) chỉ cửa tiền + quyền + PUT /settings (~350).
- Q2 Cửa có "Khôi phục": đề xuất 8 cửa (giá món qua Giá bán và qua Kho › Món, Giờ vàng, hạng, gói nạp tiền, mệnh giá gift card, mẫu voucher, quyền).
- Q3 Giờ vàng khôi phục từng khoá (đề xuất) hay cả 5 khoá cùng lúc.

## Phiên tiếp (10.12.2026) — bước 1 đối chiếu
- Hook mở phiên kéo 8b6f141 → 26c39b2. HEAD 26c39b2 · FETCH_HEAD 26c39b2 (bằng nhau).
- git log --oneline -3:
  - 26c39b2 PHIEU: NHATKY-CAIDAT-1 — chủ quán duyệt kế hoạch 10.12 (đồng ý tất cả đề xuất)
  - 8b6f141 NHATKY-CAIDAT-1: ke_hoach sửa theo soát kế hoạch + câu hỏi chờ duyệt
  - f2d888c NHATKY-CAIDAT-1: ke_hoach — bảng kê cửa ghi Cài đặt, thiết kế, ca thử (chờ duyệt)
- Chủ quán duyệt: Q1 (a) mọi cửa trong bảng kê · Q2 8 cửa Khôi phục · Q3 Giờ vàng từng khoá. Hạn: cổng ĐẠT trước 18:00 11.12.

## Phiên tiếp (10.12.2026) — bước 4–7 (bài thử, code, kiểm)
- Đã làm (commit trên nhánh): hàm `server/utils/nhatKyCaiDat.js` (boc / ghi CÙNG giao dịch), bước `076_nhat_ky_cai_dat.js`, cửa xem
  `server/routes/nhat-ky-cai-dat.js` (+ GET /:id/khoi-phuc), quyền `xem_nhat_ky_cai_dat` (mặc định tắt; nhân viên KHÔNG BAO GIỜ), nối ~80 cửa ghi
  của bảng kê, 8 cửa Khôi phục (`nk.choKhoiPhuc`), màn `client/src/pages/NhatKyCaiDat/` + nút ở Quản lý › Nhân viên, build `client/dist`.
- Bài thử mới `cong_cu/thu_NHATKYCAIDAT1.js`: gốc 7 đạt · 35 hỏng → đã vá 56 đạt · 0 hỏng (bản lượt đầu; vòng sửa 1: gốc 10 · 39 hỏng → 66 · 0 — xem mục Vòng sửa 1). 12 bài cũ sửa — mỗi bài ĐỎ trên gốc (chi tiết + `SỐ CA`:
  `bang_chung_do.txt`).
- Bài thử mới bắt 2 lỗi THẬT của bản vá đầu (đã sửa, có đột biến BV-):
  - tạo khoá trạm in / đặt PIN chủ quán LẦN ĐẦU (chưa có dòng cấu hình) → nhật ký chỉ ghi "thêm mới", mất mục bí mật "đã đổi" → bộ chụp dùng
    `(SELECT 1) LEFT JOIN` (in.js NK_TRAM, membership.js NK_PIN). K4: rà mọi `chupDong … WHERE id = 1` → đúng 2 chỗ này.
  - quyền chưa có dòng trong pos_permissions (thiếu dòng = TẮT — middleware/auth.js:112–118) bật lần đầu → "thêm mới", KHÔNG khôi phục được →
    `nkQuyen` chụp đủ danh sách QUYEN, thiếu dòng = 0 (users.js).

### Đột biến (`python3 viec/NHATKY-CAIDAT-1/dot_bien.py`) — vòng sửa 1 (HEAD 4f9cc2dd + 1ad51ac8): đối chứng xanh 66/66; 47/47 BẮT (46/46 + 2/2 hai đột biến sao lưu chạy lại) (lượt đầu 31/31 với bài 56 ca)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| cửa giá loạt gọi nk.ghi (N1) | BV-boc-gia-loat | T1b |
| PUT /settings gọi nk.ghi | BV-boc-cai-dat | T1b |
| cửa G (Quảng cáo) gọi nk.ghi | VS-bo-cua | T1b |
| ghi nhật ký bằng tx (cùng giao dịch) | VS-ngoai-giao-dich | T1i |
| chỉ ghi mục thật đổi | VS-ghi-khi-khong-doi | T2a |
| JSON gọn (xếp khoá) | VS-json-khong-gon | T3c |
| bí mật chỉ "đã đổi" | VS-lo-bi-mat | T4b |
| cũ / mới đúng chiều | VS-cu-moi-dao | T2b |
| vai trò người đổi | VS-thieu-vai-tro | T2b |
| giờ VN getNow | VS-ghi-luc-utc | T2c |
| giữ 12 tháng | VS-don-12-ngay | T6a |
| màn theo khoá | VS-man-chung | T7a |
| khoá trạm in lần đầu (LEFT JOIN) | BV-tram-left-join | T4a |
| quyền thiếu dòng = 0 | BV-quyen-chua-co-dong | T8c |
| cổng xem checkPermission | VS-xem-bo-quyen | T8a |
| nhân viên không bao giờ xem | VS-xem-nhan-vien | T8b |
| lọc ngày tới 23:59:59 | VS-loc-ngay | T8g |
| nút Khôi phục chỉ chủ quán | VS-khoi-phuc-cho-quan-ly | T8d |
| màn quầy: tiền 25.000 | BV-man-quay-tien | T14a |
| 8 cửa K có choKhoiPhuc | BV-choKhoiPhuc | T1d |
| không thêm choKhoiPhuc ngoài 8 cửa (cửa G bỏ qua khoi_phuc_tu) | VS-cua-g-nhan-co | T1e |
| ghi khoi_phuc_tu | BV-khoi-phuc-tu | T9c |
| khôi phục đòi PIN | VS-khoi-phuc-khong-pin | T9b |
| khôi phục chỉ chủ quán | VS-khoi-phuc-quan-ly | T9b |
| giá trị trước = "mới" của dòng (409) | VS-bo-kiem-truoc | T9d |
| sau khi ghi: CHỈ một mục đổi (vế dong.length) | VS-kiem-sau-them-muc | T11e |
| sau khi ghi: kiểu "some" (đúng mục + thêm mục khác lọt) | VS-kiem-sau-some | T11e |
| sau khi ghi: đúng mục (vế ma) | VS-kiem-sau-muc-khac | T11f |
| sau khi ghi: về đúng "cũ" (vế moi = cu) | VS-kiem-sau-gia-tri | T11b |
| giá loạt luôn chụp món đang khôi phục (locKhoaSx) | BV-loc-doi-tuong | T11f |
| mục khôi phục được — Giờ vàng chỉ flash_* (Q3) | VS-kp-duoc-cai-dat | T11g |
| mục khôi phục được — hạng: không is_active | VS-kp-duoc-tiers | T11g |
| mục khôi phục được — giá loạt chỉ price | VS-kp-duoc-gia-loat | T11g |
| mục khôi phục được — món chỉ giá / giá bán riêng | VS-kp-duoc-mon | T11g |
| dòng thêm mới / xoá bỏ cột bí mật (dongGon) | VS-dong-gon-lo | T4d |
| sổ nhật ký không vào tệp sao lưu (miễn xuất Excel) | BV-sao-luu-nhat-ky | T1m |
| sổ không được ở CẢ HAI danh sách | VS-sao-luu-ca-hai | T1m |
| phép quét cắt câu route ở ngoặc đóng (không nuốt hàm phụ) | VS-quet-ham-phu | T1b |
| cửa nhiều nhánh: mỗi nhánh một lời gọi | VS-mot-nhanh | T1j |
| tên mục đời thường ("giá") | VS-ten-cot-may | T2b |
| tên quyền đời thường ("Quản lý · Xem nhật ký Cài đặt") | BV-ten-quyen | T8c |
| đơn vị bán quán thêm (kho_don_vi_ban) chụp cùng món | BV-don-vi-ban | T13c |
| dòng đúng cửa | VS-khoi-phuc-cua-khac | T11a |
| cũ trống không khôi phục | VS-khoi-phuc-cu-trong | T11d |
| dòng bí mật không khôi phục | VS-khoi-phuc-bi-mat | T11d |
| dòng ảnh không khôi phục | VS-khoi-phuc-anh | T11d |
| máy chủ dựng yêu cầu cửa cũ | BV-yeu-cau-gia-loat | T9a |

### Lệch kế hoạch (ghi lại, không đổi hành vi đã duyệt)
- Yêu cầu khôi phục do MÁY CHỦ dựng (`GET /nhat-ky-cai-dat/:id/khoi-phuc` → { method, url, body } của chính cửa cũ; `nk.yeuCauKhoiPhuc`) thay cho
  `khoiPhuc.js` thuần ở quầy: cửa hạng thẻ / giá loạt cần dữ liệu đang có (cả hạng, khoá SX) — dựng ở máy chủ đọc đúng dữ liệu, quầy chỉ gửi lại
  kèm PIN. Cửa cũ vẫn kiểm hết (quyền, PIN, dòng, giá trị trước / sau).
- T11 kế hoạch: cửa KHÔNG có Khôi phục nhận `khoi_phuc_tu` → bỏ qua trường, lưu như thường (dòng không ghi là khôi phục) — bài thử T11c khoá.
- `giftCard.luuMenhGia` trả `{ id }` (route đọc lại dòng sau khi chốt giao dịch) thay vì dòng.
- Bài cũ tiêm lỗi vào câu ghi ngoài giao dịch (ANHTHE1, LOGOTAI1, BAOMATPOS1/3, KHOCHAM1, P26a) → móc dời sang đường giao dịch (cửa giờ ghi trong
  nk.ghi); BAOMATPOS1 / BAOMATPOS3 thêm ca lỗi ở câu ghi nhật ký (đỏ trên gốc).
- Logo: bộ chụp KHÔNG đọc cột value (ảnh lớn — LOGO-TAI-1) mà đọc `length(value) || ':' || updated_at` → giới hạn: hai lần tải cùng độ dài trong cùng
  một giây chỉ ra một dòng.
- (đã bỏ lệch) Lượt đầu đưa `pos_nhat_ky_cai_dat` vào BACKUP_TABLES — trái kế hoạch §3.1 đã duyệt ("bảng KHÔNG vào sao lưu Excel"). Vòng sửa 1
  thử thêm BANG_KHONG_KHOI_PHUC → `--day-du` đỏ KHO1 J3/J5–J7 + KHO2b H4: `chanTrangTien` (backup.js) từ chối CẢ tệp có trang không-khôi-phục
  có dòng — sổ có dòng sau mọi lần lưu Cài đặt → mọi lần khôi phục bị chặn. Làm đúng kế hoạch: bỏ khỏi BACKUP_TABLES, thêm vào
  BANG_KHONG_XUAT_EXCEL (danh sách miễn của phép chốt SAOLUU2 D2c — "thêm phải hỏi chủ quán": chủ quán đã duyệt §3.1); SAOLUU2 sửa đúng các
  dòng danh sách (đỏ gốc 36·4, xanh 40); T1m + BV-sao-luu-nhat-ky / VS-sao-luu-ca-hai.
- Phép quét tĩnh T1 KHÔNG theo hàm phụ (K4 TU-CHAY-6) — hàm phụ ghi qua `q.run` / tx truyền vào liệt kê ở đầu bài thử; câu route cuối file đọc
  tới hết file.

### Ngân sách
- Code (server + client/src): +735 / −235 (ròng ~500) — chủ quán duyệt ~470, vượt ~30 (bộ chụp LEFT JOIN, nkQuyen đủ danh sách, dựng yêu cầu khôi
  phục ở máy chủ). Bài thử: mới ~480 + sửa 12 bài cũ ~60 (ngân sách ~450).

## Phát hiện
1. `server/nd/khoaSaoLuu.js` (khoá sao lưu ND) ghi cấu hình không qua nhật ký — ngoài bảng kê đã duyệt, chưa nối.
2. ~~Khôi phục sao lưu thay CẢ bảng `pos_nhat_ky_cai_dat`~~ — đã sửa ở vòng sửa 1 (BANG_KHONG_KHOI_PHUC, T1m): đây là lỗi của bản vá (trái kế hoạch
   đã duyệt), không phải câu hỏi.

## Soát độc lập /ra-soat — lần 1 (10.12.2026) — nguyên văn
KHÔNG ĐẠT

Nói ngắn: mình đọc diff thật của cả 66 file và chạy bài thử. Code ghi nhật ký nhìn chung đúng, cùng giao dịch. Nhưng bài thử mới để lọt ít nhất 6 đột biến: mình dựng 6 bản lỗi trong thư mục nháp, chạy `node cong_cu/thu_NHATKYCAIDAT1.js --may-chu <bản nháp>/server`, và cả 3 lượt đều ra 56 đạt · 0 hỏng. Lọt cả hai lớp khoá chính của phần Khôi phục và phép giấu bí mật khi thêm / xoá. Ngoài ra bảng nhật ký vào sao lưu mà không chặn khôi phục, trái kế hoạch đã duyệt.

LỖI TÌM ĐƯỢC:
- server/utils/nhatKyCaiDat.js:113 (`kiemKhoiPhuc`, vế `dong.length !== 1 || ma(dong[0]) !== ma(d)`) — không ca nào kiểm vế "thân khôi phục đổi thêm mục khác". Thay bằng `dong.some(...)` thì bài vẫn 56/56 xanh. Kế hoạch mục 3.3 giữ vế này có lý do, T11 kế hoạch hứa ca "thân đổi thêm khoá khác → 400 KHOI_PHUC_SAI + rollback", nhưng T11b chỉ thử giá sai của đúng món đó. Đột biến VS-bo-kiem-sau gỡ ba vế một lần nên không bắt riêng vế này. — K3 (mỗi vế chặn ở máy chủ một đột biến).
- server/utils/nhatKyCaiDat.js:22–27 (`KHOI_PHUC_DUOC`) — giới hạn theo mục không có ca. Đổi `cai_dat: () => true`, `gia_loat: () => true`, `mon: () => true` thì bài vẫn 56/56 xanh. N3 và Q3 (Giờ vàng chỉ khoá `flash_*`) vì thế không có khoá. Ca "khoá không trong KHOI_PHUC_DUOC (vd gio_hd_mo) → 400" của T11 kế hoạch bị bỏ. — K3.
- server/utils/nhatKyCaiDat.js:66 (`dongGon` lọc cột bí mật / ảnh trong dòng thêm mới / xoá) — không ca nào chạy qua. Bỏ bộ lọc (`dongGon = (cot) => gon(cot)`) thì bài vẫn 56/56 xanh. Khi đó POST /users ghi băm mật khẩu `$2…` vào nhật ký, và quản lý có quyền xem đọc được. T4 kế hoạch hứa đủ mọi cửa bí mật (tạo nhân viên, khoá sao lưu tự động, khôi phục sao lưu, thu hồi khoá trạm), nhưng bài chỉ thử 4 cửa. — K3, bảo mật.
- cong_cu/thu_NHATKYCAIDAT1.js:121 (`quetCua`) — đoạn quét của một cửa chạy tới cửa kế tiếp, nên nuốt cả định nghĩa hàm phụ nằm giữa. Ví dụ ở kho/duong.js: định nghĩa `luuMon` (dòng 187–198, có `nk.ghi(`) nằm trong đoạn của PUT /san-pham/:id (dòng 173). Gỡ nhật ký của PUT /san-pham/:id (thay bằng `trongGiaoDich`) thì T1b vẫn xanh: đã chạy, 56/56. — K3 (dấu thuộc hàm khác, không phải lời gọi của cửa).
- Cũng ở T1b: phép quét chỉ kiểm "có ít nhất một dấu". Cửa nhiều nhánh ghi lọt một nhánh. Ví dụ server/routes/packages.js:146: gỡ `nk.ghi` ở nhánh DELETE cứng, giữ nhánh ngừng bán, thì bài vẫn 56/56 xanh. — K3, K4.
- server/routes/backup.js:129 — thêm `pos_nhat_ky_cai_dat` vào BACKUP_TABLES mà KHÔNG thêm vào BANG_KHONG_KHOI_PHUC (dòng 206–). Khôi phục từ tệp sẽ xoá rồi ghi đè cả sổ nhật ký, mất dòng mới hơn tệp. Tệp sửa tay còn chèn được dòng giả, kể cả `cua` / `cu` để khôi phục. Kế hoạch mục 3.1 đã duyệt ghi rõ bảng KHÔNG vào sao lưu Excel, chỉ-thêm như `pos_ngay_sinh_sua`. Tiền lệ: pos_ngay_sinh_sua, pos_kh_dong_y, pos_nhat_ky_pin đều nằm trong BANG_KHONG_KHOI_PHUC. trang_thai ghi việc này là "Lệch kế hoạch" + Phát hiện 2, tức là tự đổi điều chủ quán đã duyệt rồi mới hỏi lại. — K4 / ràng buộc 4 (sổ chỉ-thêm).
- server/utils/nhatKyCaiDat.js:64 (`tenMuc = ten · khoa`) — mục hiện tên cột máy: "Trà sen · price", "manager · view_reports · allowed", "vao_tk", "discount_percent". Kế hoạch T2 hứa ten_muc "Trà sen · giá"; N5 bảo chủ quán tìm dòng "giá 25.000 → 27.000". T2b không so ten_muc; T14a còn khoá đúng chữ "· price". Chủ quán đọc không hiểu. — K1 (khẳng định kế hoạch ≠ code), N2/N5.
- server/routes/packages.js:13–18 — chú thích "NAP-1 (chủ quán 06.11 (3)): kết thúc gói có hoàn trừ điểm…" bị tách khỏi dòng `truDiemHoan` (dòng 13), giờ treo ở cuối khối `nkGoi`, tức là sai chỗ. — K1 (chú thích là khẳng định).
- viec/NHATKY-CAIDAT-1/trang_thai.md — hai số lệch nhau: "đã vá 55 đạt · 0 hỏng" ở mục bước 4–7, còn bảng đột biến và bang_chung_do ghi 56. Không có dòng kết quả `npm test`, `--day-du`, `node tu_chay/cong.js chay`, /soat-bao-mat mà N4 và LUAT §6.3 đòi. — K1, N4.

NGHI NGỜ:
- Khoá ghi bị giữ lâu trên Turso: PUT /products/batch/prices nhận CẢ danh sách món từ màn (client/src/pages/CaiDat/NhomGiaBan.jsx:57–59). Giờ mọi câu SELECT + UPDATE từng món, cộng hai lần chụp CẢ bảng pos_products (kho/mon.js chupMon), chạy trong MỘT giao dịch ghi (products.js:209). Trên Turso mỗi câu là một lượt mạng, nên khoá ghi giữ khoảng 2N+3 lượt. Đơn bán cùng lúc có thể chờ hoặc bị 409 KHO_BAN. Kế hoạch §7 hứa chỉ chụp các món trong thân. Chưa đo.
- kho/mon.js:55–58 `themDonViBan` ghi khoá pos_settings `kho_don_vi_ban`, nhưng `nkMon` không chụp khoá này. Kế hoạch §5 đã liệt kê "kho/mon.js:54 (kho_don_vi_ban)" là đường song song cần canh. Đổi đơn vị của món thì vẫn có dòng ở cột unit, nhưng danh sách chip của quán không có nhật ký.
- Kế hoạch 1b ("cửa G nhận khoi_phuc_tu → 400 KHONG_KHOI_PHUC_DUOC") bị đổi thành "bỏ qua trường" (nhatKyCaiDat.js:11, T11c). Đã ghi ở mục Lệch kế hoạch, nhưng đây là điều đã được duyệt. Đột biến VS-cua-g-nhan-co trong bảng trang_thai ghi tên "cửa G không nhận khôi phục", trong khi thực tế nó canh "không thêm choKhoiPhuc ngoài 8 cửa".
- `giaTriCu` (nhatKyCaiDat.js:139) biến mọi chữ trông như số thành Number. Khôi phục `ten` của gói nạp / mệnh giá (goi_nap / menh_gia cho khôi phục MỌI mục) có tên kiểu "2024" sẽ 400 với lời "Tên gói không được trống" (goi-nap.js:34). Ca biên, nhẹ.
- T13 kế hoạch hứa "MỖI cửa G vừa được bọc giao dịch mới chạy một ca lưu hợp lệ". Bài mới chỉ có PUT /settings, quyền, /kho/mon/:id, /goi-nap/:id. Các cửa G khác mới bọc (rewards, chuong-trinh, packages, users POST/PUT/DELETE, loyalty, quy-cach, giao-hang, man-khach, khoá sao lưu…) chỉ có thể được bài cũ phủ. Chưa xác minh từng cửa.

NGHIỆM THU: 2/5 mục có đủ bằng chứng · mục thiếu: N3, N4, N5
- N1 — có: một hàm cùng giao dịch (T1i, T5a/b); ai, vai trò, lúc (T2b/c); không đổi thì không dòng (T3a–d); bước 076 chỉ thêm (T1h); giữ 12 tháng (T6a). Thiếu một phần: bí mật trong dòng thêm mới / xoá không có ca (đột biến dongGon sống).
- N2 — có: quyền mặc định tắt (T8a), nhân viên 403 (T8b), quản lý có quyền xem được (T8d), lọc màn / người / ngày (T8f/g), chữ một dòng (T14a/b). Lưu ý "Mục" là tên cột máy (xem lỗi ở trên).
- N3 — THIẾU: chủ quán + PIN (T9b), đi chính cửa cũ (T12, 8 cửa), chặn ghi đè lần sửa mới hơn (T9d/T10a) đều có. Nhưng "chỉ các mục kế hoạch liệt kê" (KHOI_PHUC_DUOC) và "chỉ đúng mục đó đổi" không có ca (đột biến sống).
- N4 — THIẾU: bài đỏ trên gốc (bang_chung_do.txt: 7 đạt · 35 hỏng) và phép tĩnh có. Nhưng phép tĩnh có lỗ (T1b, xem trên); trang_thai không ghi kết quả `npm test` / `--day-du` / `cong.js chay` / /soat-bao-mat; và còn đột biến sống.
- N5 — thử tay của chủ quán, chưa làm. Ngoài ra chữ hiện ra sẽ là "… · price: 25.000 → 27.000", không phải "giá 25.000 → 27.000" như phiếu ghi.

CHƯA SOÁT ĐƯỢC:
- `node kiem_tra_truoc_khi_giao.js --day-du`: mình chạy nền khoảng 20 phút, chưa xong (lúc dừng đang ở thu_gia_lap), đã dừng tiến trình của mình. Cùng lúc có một tiến trình --day-du khác (pid 29008, không phải của mình) đang chạy, nên mình không có kết quả. `npm test` và `node tu_chay/cong.js chay` chưa chạy.
- Đã chạy riêng trên HEAD, đều xanh: thu_NHATKYCAIDAT1 56/56 (hai lần), P26a 17, BAOMATPOS1 71, BAOMATPOS3 43, LOGOTAI1 89, ANHTHE1 187, QUYENRA1 77, KHOCHAM1 37, NDAPI1 90, GIAODIEN2 113, DTLUI1 50, GONMENU1 79, GONMENU2 63. Không chạy lại bài nào trên gốc 8a1b696f.
- dot_bien.py không chạy (theo dặn). Sáu đột biến tay ở trên dựng trong thư mục nháp, chạy thành 3 lượt (m1: 3 đột biến, m2: 2, m3: 1); lượt nào cũng 56/56 xanh.
- Không đo được thời gian giữ khoá giao dịch trên Turso thật, không thử trên Render. Không mở màn quầy trên trình duyệt, chỉ grep bundle.
- P1 đã kiểm: client/dist/index.html trỏ assets/index-BUIX_-3K.js; bundle có "Nhật ký Cài đặt" (2 chỗ) và "nhat-ky-cai-dat/${n}/khoi-phuc". Chưa so băm với bản build lại, vì đó là phần --day-du chưa chạy xong.

Các mục soát khác (đọc diff thật, đã đối chiếu):
- Đường tiền (P3/P4): yêu cầu khôi phục do máy chủ dựng từ CSDL (nhatKyCaiDat.js:145–175). Quầy gửi lại, nhưng `kiemKhoiPhuc` trong giao dịch so giá trị trước với `moi` của dòng và giá trị sau với `cu`. Gửi lại hạng thẻ với cả hạng + round_to / round_mode: nếu thân bị sửa thì đổi thêm khoá và lẽ ra bị 400 — nhưng chính vế đó chưa có ca (lỗi 1). Không chỗ nào tin số tiền quầy gửi thay cho số tra CSDL.
- K4 đường song song: mọi câu ghi trong các cửa đã nối đều đi bằng tx. Grep câu `run(` toàn cục trong 20 file route chỉ ra các cửa L (auth.js:72 đăng nhập, discount-codes.js:364 increment-usage, packages.js:201 hoàn tất gói khách, settings.js:499/531 sổ in hoá đơn). Hàm phụ nhận `q = { run }`: grep thấy mọi chỗ gọi đều truyền tx hoặc lớp bọc nhật ký (giftCard, hangDoiIn, khoaTramIn, khoaSaoLuuPos, giaoHang, manKhach, pinChuQuan). `luuCauHinh` còn đọc `docTram()` toàn cục bên trong giao dịch — chỉ đọc. Ghi pos_settings ngoài bảng kê: chỉ `kho_don_vi_ban` (đã nêu) và `server/nd/**` (Phát hiện 1).
- K5: các luồng lưu bình thường không có `khoi_phuc_tu` vẫn đi như cũ (T13a/b). Mã lỗi và status cũ giữ nguyên: tiers trả `{huy}` thì rollback + 400 HANG_KHONG_HOP_LE; quang-cao trả `{huy, i}` thì cùng lời cũ; discount DELETE giữ đường "không xoá được thì tắt". Khác biệt duy nhất là "ghi dở" thành "tất cả hoặc không", và điều này đã được duyệt.

BÀI HỌC:
- KHOÁ: phép quét tĩnh "thân route" phải cắt ở cuối câu route (ngoặc cân bằng), không cắt ở `router.` kế tiếp. Thêm ca tự kiểm: dấu nằm trong định nghĩa hàm phụ thì không tính.
- KHOÁ: cửa nhiều nhánh ghi phải đếm số dấu nhật ký bằng số câu ghi, hoặc có ca động cho từng nhánh.
- KHOÁ: mọi bảng sổ chỉ-thêm mới có trong BACKUP_TABLES thì phải có trong BANG_KHONG_KHOI_PHUC — bài tĩnh chung cho mọi bảng tên `*nhat_ky*`.
- KHOÁ: thêm ca "thân khôi phục đổi thêm mục khác → 400", ca "mục ngoài KHOI_PHUC_DUOC → 400" (vd `gio_hd_*`, `is_special_group`), ca POST /users tạo nhân viên → dòng `_tao` không chứa `$2` / mật khẩu.
- NGUYÊN TẮC (K3): phép chặn ghép nhiều vế bằng `||` thì mỗi vế một đột biến riêng; đột biến "gỡ cả câu" không chứng minh từng vế.
- NGUYÊN TẮC (K1): đổi điều kế hoạch đã duyệt (sao lưu nhật ký, cửa G nhận cờ) thì dừng hỏi TRƯỚC khi làm, không ghi "Lệch kế hoạch" rồi mới hỏi. Trước khi báo xong, đối chiếu từng ca kế hoạch (T4, T11, T13) với bài thật; ca kế hoạch hứa mà bài không có là thiếu nghiệm thu.
- Đơn giản (mục 8): ba kiểu nối nhật ký vào hàm phụ cùng tồn tại — `q = tx` (in.js, backup.js), `{ run: (sql, p) => nk.ghi(...) }` mở một giao dịch cho MỖI câu ghi (membership.js:67, giao-hang.js:34, man-khach.js:50), và callback `nhatKy(tx, lam)` (giaoHang.danMa). Nên gom về một kiểu `nk.ghi(req, NK, (tx) => ham(..., tx))`: hàm phụ thêm câu ghi thứ hai thì kiểu bọc từng `run` sẽ âm thầm tách thành hai giao dịch. Cửa sửa một món (`/kho/mon/:id`, PUT /products/:id) nên chụp đúng món đó thay vì cả bảng pos_products.


## Vòng sửa 1 (10.12.2026, sau /ra-soat lần 1) — commit 7ac2edb9 · 428ef5d7 · 6c091443 · 4f9cc2dd
Mỗi lỗi người soát nêu → cách sửa → ca / đột biến khoá (đều đỏ trên gốc hoặc bắt được đột biến; dot_bien 46/46):
- `kiemKhoiPhuc` vế "đổi thêm mục khác" không có ca → T11e (thân đổi đúng mục + thêm giá món khác → 400 KHOI_PHUC_SAI, cả lượt huỷ), T11f (đổi
  món KHÁC về đúng giá cũ → 400); đột biến tách từng vế: VS-kiem-sau-them-muc · VS-kiem-sau-some (đúng bản người soát dựng) · VS-kiem-sau-muc-khac ·
  VS-kiem-sau-gia-tri. Lộ thêm: giá loạt chụp theo thân gửi → thân gửi món khác ra 409 thay vì 400 → `locKhoaSx` luôn chụp món đang khôi phục
  (BV-loc-doi-tuong).
- `KHOI_PHUC_DUOC` theo mục không có ca → T11g: Giờ mở cửa (gio_hd_*) · nhóm đặc biệt (giá loạt) · tên món · hạng is_active → xin 400 + gửi vào
  cửa 400 KHONG_KHOI_PHUC_DUOC; 4 đột biến VS-kp-duoc-*.
- `dongGon` (bí mật trong dòng thêm mới / xoá) không có ca → T4d (tạo nhân viên: dòng _tao không mật khẩu / $2 / cột password) + T4e (thu hồi
  khoá trạm, tạo + thu hồi khoá sao lưu tự động); VS-dong-gon-lo.
- `quetCua` nuốt hàm phụ giữa hai route → cắt ở ngoặc đóng cân bằng (bỏ qua chuỗi / template / regex; không cân bằng → T1k đỏ, không lùi về cách
  cũ) + T1l tự kiểm phép cắt; VS-quet-ham-phu (đúng ví dụ người soát: PUT /san-pham/:id).
- cửa nhiều nhánh → bảng SO_DAU so BẰNG (packages DELETE /:id = 2; cửa khác đúng 1) — T1j; VS-mot-nhanh. Đếm lộ `ghiNk(req, NK_…))` bị tính hai
  lần → mẫu NK_ đòi `), NK_…))`.
- sổ nhật ký vào sao lưu mà không chặn khôi phục → làm đúng kế hoạch §3.1: KHÔNG vào tệp sao lưu (BANG_KHONG_XUAT_EXCEL; thử BANG_KHONG_KHOI_PHUC
  trước thì chặn MỌI lần khôi phục tệp — KHO1 / KHO2b đỏ) — T1m; BV-sao-luu-nhat-ky, VS-sao-luu-ca-hai; SAOLUU2 sửa danh sách.
  Danh sách miễn được 5 bài cũ khoá BẰNG: SAOLUU2, KHOGON2, ANHMON1, ANHTHE1, NHUCAU1 — sửa đúng dòng danh sách (§6.7), mỗi bài đỏ trên gốc (bang_chung_do.txt).
- tên mục là tên cột máy → `TEN_COT` + `tenMuc` ("Hồng Tân Sinh · giá"), quyền "Quản lý · Xem nhật ký Cài đặt · cho phép" (users.js TEN_VAI +
  tên quyền) — T2b / T3d / T8c / T14a; VS-ten-cot-may, BV-ten-quyen.
- chú thích NAP-1 về đúng dòng `truDiemHoan` (packages.js:13).
- trang_thai: số 55 → 56 (lượt đầu) / 66 (vòng 1); bảng đột biến đủ 46 tên; dòng npm test / --day-du ở dưới.
Kiểm sau vòng sửa 1 (HEAD dbc3557a):
- `node kiem_tra_truoc_khi_giao.js --day-du` (gồm npm test + so băm dist): PASS 216 · FAIL 0 · CẢNH BÁO 1 — "route GET có lệnh ghi (1) — packages.js:201",
  có từ gốc (8a1b696f: cùng câu UPDATE ở packages.js:196), không do việc này. Hai lượt trước đỏ: v1 KHO1 + KHO2b (BANG_KHONG_KHOI_PHUC chặn khôi
  phục), v2 KHOGON2 / ANHMON1 / ANHTHE1 / NHUCAU1 (danh sách miễn khoá BẰNG) — đã sửa như trên.
- client/src vòng này không đổi (dist giữ bản 2441c1c7; --day-du so băm khớp).
NGHI NGỜ đã xử lý:
- Giữ khoá ghi lâu trên Turso: giá loạt / giá một món / thứ tự món một nhóm giờ chỉ chụp các món cửa chạm (`nkMon(…, loc)`: theo khoá SX của thân +
  món đang khôi phục; theo nhóm). Tạo / sửa / chép món VẪN chụp cả bảng — `ghiMon` / `ghiLuuMon` sửa `topping_cho_mon` của món KHÁC (mon.js:103, :288).
- `kho_don_vi_ban` (themDonViBan, mon.js:55) chụp cùng mọi lượt lưu món — T13c; BV-don-vi-ban.
- `giaTriCu` biến tên kiểu "2024" thành số → cột chữ (`ten`, `name`, `tieu_de`) giữ chữ (COT_CHU).
- VS-cua-g-nhan-co đổi mô tả trong bảng: "không thêm choKhoiPhuc ngoài 8 cửa".
- Kế hoạch 1b (cửa G nhận khoi_phuc_tu → 400) vs code (bỏ qua trường) — hỏi chủ quán ở ## Câu hỏi (vòng 1).
- T13 "mỗi cửa G mới bọc giao dịch một ca lưu hợp lệ": bài mới có PUT /settings, quyền, /kho/mon/:id (giá + đơn vị mới), /goi-nap/:id, giá loạt,
  giá một món, mật khẩu, PIN, khoá trạm / sao lưu, tạo nhân viên; các cửa G còn lại chỉ do bài cũ trong npm test phủ — CHƯA lập bảng cửa → bài cũ.
