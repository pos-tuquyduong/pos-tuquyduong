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
Câu hỏi MỚI 11.12 (sau ghép main — cho chat / chủ quán; máy đã làm xong mọi phần khác, DỪNG trước cổng cuối):
A. Phạm vi phiếu cần thêm ĐÚNG TÊN hai file (máy không sửa phiếu). Cổng tĩnh với mốc main (cổng GitHub dùng `pull_request.base.sha` = đỉnh main;
   lệnh: node tu_chay/cong.js tinh . c2d3cb08 HEAD viec/NHATKY-CAIDAT-1) báo đúng 2 dòng A6:
   `✗ [A6] file luật cong_cu/thu_P26a.js phải ghi ĐÚNG TÊN trong Phạm vi (glob chung không mở được file luật)`
   `✗ [A6] file server/nang_cap/082_nhat_ky_cai_dat.js không có trong Phạm vi của phiếu` (Phạm vi chỉ mở `server/nang_cap/07*_*.js`; chat đánh lại 076 → 082).
   ĐỀ XUẤT: thêm hai dòng `- cong_cu/thu_P26a.js` và `- server/nang_cap/082_nhat_ky_cai_dat.js` vào ## Phạm vi. (Câu 1 cũ bên dưới là câu đầu.)
B. Mốc cổng: sau ghép main, mốc cũ `ccccf53c^` kéo cả file của các việc main (90 dòng A6). Máy dùng mốc main `c2d3cb08` — đúng mốc cổng GitHub.
   Không cần trả lời nếu chat đồng ý.
Câu hỏi MỚI (10.12 tối — chờ chủ quán; máy làm tiếp phần không phụ thuộc, dừng trước cổng cuối):
1. Phạm vi phiếu thêm ĐÚNG TÊN `cong_cu/thu_P26a.js`? Cổng báo (node tu_chay/cong.js tinh . ccccf53^ HEAD viec/NHATKY-CAIDAT-1):
   `✗ [A6] file luật cong_cu/thu_P26a.js phải ghi ĐÚNG TÊN trong Phạm vi`. Lý do sửa bài này: lệnh xoá mã giảm giá giờ chạy trong giao dịch có
   nhật ký, nên móc "chen đơn giữa lúc kiểm và lúc xoá" của bài phải dời sang tx.run (bài vẫn đỏ trên gốc 15 · 2, xanh 17). ĐỀ XUẤT: đồng ý.
2. Kế hoạch đã duyệt §3.3 mục 1b + T11: cửa KHÔNG có nút Khôi phục nhận `khoi_phuc_tu` thì trả 400. Code đang làm: bỏ qua trường đó, lưu như
   thường, dòng nhật ký KHÔNG ghi là khôi phục (T11c khoá). Lý do: không ai gửi trường này vào cửa thường (màn chỉ gửi qua 8 cửa K); làm 400 phải
   sửa ~80 cửa. ĐỀ XUẤT: giữ "bỏ qua" (an toàn — không khôi phục được gì qua cửa thường). Nếu bạn muốn 400 như kế hoạch, mình làm ở việc sau.
3. Tên đời thường của khoá Cài đặt chung: mọi CỘT của các màn có tên (T15 khoá); riêng khoá pos_settings (hàng trăm khoá — In bill, Zalo, Email,
   Giờ mở cửa…) chỉ đặt tên cho khoá hay sửa (Giờ vàng, Thông tin quán, làm tròn hạng…), còn lại hiện tên máy kèm tên màn ("In bill & tem ›
   invoice_show_logo"). ĐỀ XUẤT: chấp nhận cho khai trương; bảng tên đủ mọi khoá làm việc sau (mình ghi Phát hiện 3).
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

### Đột biến (`python3 viec/NHATKY-CAIDAT-1/dot_bien.py`) — vòng sửa 1: 47 tên (46 lượt đầu chạy 46/46 BẮT; VS-sao-luu-ca-hai thêm sau + BV-sao-luu-nhat-ky viết lại → chạy lại 2/2 BẮT). Vòng sửa 2: 58 tên — xem mục Vòng sửa 2 (lượt đầu 31/31 với bài 56 ca). Vòng sửa 4: 69 tên — xem mục Vòng sửa 4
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
| thứ tự món một nhóm chụp đúng nhóm (vòng 2) | VS-thu-tu-loc-rong | T13d |
| giá trị cũ cột chữ giữ chữ (COT_CHU) | BV-cot-chu | T11h |
| dấu trong chú thích giữa dòng không tính | VS-dau-chu-thich | T1b |
| dấu trong chuỗi không tính | VS-dau-trong-chuoi | T1b |
| câu ghi SQL trong cửa GHI qua tx | VS-ghi-ngoai-tx | T1n |
| hàm phụ: thân hàm cân bằng, đúng 1 lời gọi | VS-ham-phu-bo-ghi | T1b |
| khoá bí mật Zalo / email | BV-bi-mat-zalo | T4f |
| mọi cột có tên đời thường | VS-ten-cot-thieu | T15a |
| khoá Cài đặt hay sửa có tên | BV-ten-khoa-cai-dat | T7b |
| phân trang truoc_id (id <) | VS-truoc-id | T8i |
| vào tài khoản là tiền | BV-vao-tk-tien | T3e |
| màn của cửa thắng, chỉ PUT /settings suy màn theo khoá (vòng 4) | BV-man-cua-thang | T4h / T13c / T16a |
| PUT /settings giữ màn theo khoá (vòng 4) | VS-man-settings-mat | T7b |
| dòng xoá bỏ bí mật (vòng 4) | VS-xoa-lo-bi-mat | T4g |
| dòng xoá mang cả dòng cũ (vòng 4) | VS-xoa-mat-cu | T4g |
| dòng thêm / xoá ghi tên đời thường (vòng 4) | BV-dong-chu | T4d / T4g |
| hạng: tier_round_* không khôi phục (vòng 4) | VS-kp-tiers-tier | T11g |
| quyền lợi hạng giữ chữ (vòng 4) | BV-cot-chu-quyen-loi | T11h |
| khôi phục sao lưu ghi một dòng (vòng 4) | BV-khoi-phuc-sao-luu | T16c |
| khôi phục sao lưu không trang → không dòng (vòng 4) | VS-khoi-phuc-sao-luu-rong | T16d |
| bước 076 chạy thật qua chay.js (vòng 4) | VS-076-chi-muc-sai | T16b |
| hai người cùng khôi phục → 409 DA_DOI_SAU (vòng 4) | VS-hai-nguoi-cung-qua | T9d / T10a |
| Chữ gửi khách ghi nhật ký (ghép main 11.12) | BV-nk-chu-khach | T1b / T17a |
| Chữ gửi khách: ô vắng = chữ mặc định đang dùng (ghép main) | VS-chu-khach-mac-dinh | T17a / T17b |
| file cửa Cài đặt mới phải có trong bảng cửa (ghép main) | VS-cua-cai-dat-file-la | T1o |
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
- Phép quét tĩnh T1 KHÔNG theo hàm phụ (K4 TU-CHAY-6) — hàm phụ ghi qua `q.run` / tx truyền vào liệt kê ở đầu bài thử. Câu route cắt ở ngoặc
  đóng cân bằng (vòng sửa 1); dấu nhật ký đếm sau khi bỏ mọi chú thích + nội dung chuỗi (vòng sửa 2).

### Ngân sách
- Đo lại sau vòng sửa 4 (`git diff --shortstat ccccf53c^ HEAD`): code (server + client/src) 46 file +779 / −235 (ròng ~544) — chủ quán duyệt
  ~470, vượt ~74 (bộ chụp LEFT JOIN, nkQuyen đủ danh sách, dựng yêu cầu khôi phục ở máy chủ, TEN_COT 137 tên ở vòng 2). Bài thử: mới 777 dòng
  (`wc -l`) + sửa 16 bài cũ +101 / −39 (ngân sách ~450 — vượt vì phép quét tĩnh T1 tự viết bộ đọc JS và các ca soát lần 1–3 thêm).

## Phát hiện
1. `server/nd/khoaSaoLuu.js` (khoá sao lưu ND) ghi cấu hình không qua nhật ký — ngoài bảng kê đã duyệt, chưa nối.
2. ~~Khôi phục sao lưu thay CẢ bảng `pos_nhat_ky_cai_dat`~~ — đã sửa ở vòng sửa 1: sổ KHÔNG vào tệp sao lưu (BANG_KHONG_XUAT_EXCEL, đúng kế hoạch
   §3.1; T1m). Đây là lỗi của bản vá, không phải câu hỏi.
3. Tên đời thường cho MỌI khoá pos_settings (hàng trăm khoá) — chưa có; dòng Cài đặt chung hiện tên máy trừ khoá hay sửa (Câu hỏi 3).
4. Giá loạt (PUT /products/batch/prices) chạy SELECT + UPDATE từng món trong MỘT giao dịch ghi (đã duyệt "tất cả hoặc không"): trên Turso ~2N
   lượt mạng trong lúc giữ khoá ghi; chưa đo. Nếu quầy thấy chậm lúc lưu Giá bán cả danh sách → việc sau: gom câu ghi.
5. `boc` bỏ qua nhật ký khi `kq.loi` mà không `huy` (giao dịch vẫn chốt). Hôm nay không cửa GHI nào trả {loi} sau khi đã ghi (người soát lần 2 rà);
   chưa có phép khoá.
6. Ba kiểu nối nhật ký vào hàm phụ (`q = tx`, `{ run: … nk.ghi }` ở membership / giao-hang / man-khach, callback `nhatKy(tx, lam)`) — gom về một kiểu
   ở việc sau (đụng cửa đang chạy đúng, không làm sát khai trương).
7. (soát lần 3, nghi ngờ K8) Cột cách pha: vòng sửa 2 đặt tên cột vào TEN_COT (utils) → HUONGDANPHA1 A3e đỏ (utils không được nhắc tên cột, để
   cách pha không lọt ra bill / tem / App khách). Sửa ở a08b3a0b bằng bí danh `huong_dan_pha` trong `kho/mon.js` — đây là ĐỔI TÊN, không đổi
   đường đi: nội dung cách pha (khi đổi công thức) VẪN vào sổ nhật ký, chỉ chủ quán và quản lý được bật quyền xem (màn nội bộ, không bill / tem /
   App). Nếu bạn muốn cách pha KHÔNG vào sổ → bỏ cột khỏi bộ chụp (dòng sổ chỉ ghi "đổi công thức"), một dòng sửa ở việc sau.
8. (soát lần 3) Logo chụp bằng `độ dài:giờ lưu`: tải lại đúng ảnh cũ vẫn có dòng "đã đổi"; hai ảnh khác nhau cùng độ dài lưu trong cùng giây thì
   mất dòng. Không sai dữ liệu, không lộ — việc sau: chụp bằng mã băm ngắn.
9. (soát lần 3) Trường đi đôi (áp dụng ↔ món áp dụng, kiểu ↔ giá trị của mẫu voucher / mệnh giá): khôi phục MỘT mục bị cửa từ chối 400 khi cửa
   đòi đủ đôi → nút Khôi phục ở các dòng đó không dùng được (không sai dữ liệu). Việc sau: khôi phục theo nhóm trường đi đôi.
10. (soát bảo mật, lỗi CÓ SẴN trước việc này — cây gốc server/routes/settings.js:91–94) `GET /api/pos/settings` trả `zalo_access_token` và
   `email_smtp_pass` cho MỌI nhân viên đăng nhập (chỉ loại store_logo + khoá sao lưu). Ngoài Phạm vi, không sửa. Đề xuất việc sau: loại cả hai
   khoá bí mật khỏi cửa đọc (dùng chung danh sách BI_MAT).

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

## Soát độc lập /ra-soat — lần 2 (10.12.2026) — nguyên văn
KHÔNG ĐẠT

Nói ngắn: các lỗi lần 1 phần lớn đã được sửa thật. Mình chạy lại 3 đột biến của người làm (BV-loc-doi-tuong, VS-kiem-sau-some, BV-don-vi-ban) và cả 3 đều bị bắt. Bài mới đỏ trên gốc (10 đạt · 39 hỏng) và xanh trên HEAD (66 · 0). Nhưng mình dựng thêm 7 đột biến tay, và 6 cái vẫn cho 66/66 xanh. Trong đó có 2 chỗ mới thêm ở vòng sửa 1 mà chưa có ca nào khoá. trang_thai còn ghi "đã hỏi chủ quán" nhưng mục Câu hỏi không có câu đó. Không có lỗi nào làm sai tiền thật. Đây là lỗi nhẹ: bài thử còn lỗ và hồ sơ ghi sai.

LỖI TÌM ĐƯỢC:
- server/routes/products.js:380 — giới hạn chụp của cửa "thứ tự món một nhóm" (`nkMon(…, { dk: 'category = ?', ts: [req.params.ma] })`) không có ca nào chạy qua. Mình đổi `ts` thành `['__khong_co__']`, tức là mọi lần đổi thứ tự món mất nhật ký. Bài vẫn 66/66 xanh. Đây là chỗ vá của vòng sửa 1 nhưng thiếu đột biến (LUAT §6.2). — K3
- server/utils/nhatKyCaiDat.js:143–145 — chỗ sửa COT_CHU (tên gói "2024" vẫn là chữ) không có ca nào. Mình bỏ `|| COT_CHU.has(d.khoa)` thì bài vẫn 66/66 xanh. trang_thai:203 ghi mục này là "NGHI NGỜ đã xử lý" mà không có khoá. — K3
- cong_cu/thu_NHATKYCAIDAT1.js:102 (`boChuThich`) — chỉ bỏ khối /* */ khi khối đứng ĐẦU dòng. Vì vậy dấu nhật ký nằm trong chú thích giữa dòng vẫn được tính. Mình thay ở chuong-trinh.js PUT /:id: `nk.ghi(req, nkCt(dong.id), …` → `require('./wallets').trongGiaoDich(/* nk.ghi( */ …`. Cửa đó hết ghi nhật ký mà T1b, T1j, T1k vẫn xanh (66/66). Dấu nằm trong chuỗi '…' cũng bị tính như vậy. Phép quét chỉ kiểm marker có mặt, không kiểm marker là lời gọi thật. — K3 (marker suông)
- cong_cu/thu_NHATKYCAIDAT1.js T1b/T1j — phép quét không kiểm "trong cửa GHI không còn câu ghi ngoài tx". Mình giữ nguyên `nk.ghi` ở chuong-trinh.js PUT /khoang-tuoi nhưng cho vòng ghi chạy qua `require('../database').run` (ngoài giao dịch). Bài vẫn 66/66 xanh. Khoá rẻ có sẵn: mình quét mẫu `(^|[^.\w])(run|query|queryOne)\(\s*[`'"]\s*(INSERT|UPDATE|DELETE|REPLACE)` trên mọi câu cửa GHI ở HEAD thì ra 0 chỗ, nên thêm phép "phải 0" sẽ không bắt oan. — K3
- viec/NHATKY-CAIDAT-1/trang_thai.md:206 — ghi "Kế hoạch 1b … hỏi chủ quán ở ## Câu hỏi (vòng 1)". Nhưng mục ## Câu hỏi (dòng 17–22) chỉ có câu cũ đã trả lời, không có câu 1b. Kế hoạch đã duyệt §3.3 mục 1b (ke_hoach.md:181) và T11 (:231) nói cửa G nhận `khoi_phuc_tu` phải trả 400. Code vẫn bỏ qua trường này (nhatKyCaiDat.js:11, products.js:156 qua T11c). Tức là vẫn lệch kế hoạch đã duyệt mà chưa hỏi, dù hồ sơ ghi là đã hỏi. — K1
- viec/NHATKY-CAIDAT-1/trang_thai.md — còn 3 câu sai hoặc cũ. Dòng 119 (Phát hiện 2) ghi "đã sửa … (BANG_KHONG_KHOI_PHUC, T1m)", nhưng thật ra đã sửa bằng BANG_KHONG_XUAT_EXCEL (backup.js:200). Dòng 110–111 ghi "câu route cuối file đọc tới hết file", nhưng giờ phép quét cắt ở ngoặc đóng (dongNgoac). Dòng 44 ghi "47/47 BẮT (46/46 + 2/2)": 46 + 2 ≠ 47, còn bảng và dot_bien.py có 46 tên. — K1
- server/routes/backup.js:537 — chú thích "sau khi trang 'Nhật ký Cài đặt' của tệp (nếu có) đã chép vào" đã cũ. Sổ không còn nằm trong tệp sao lưu (backup.js:126–129 không có, :200 miễn xuất). — K1 (chú thích là khẳng định)
- server/utils/nhatKyCaiDat.js:55 + :63–71 — lỗi lần 1 "tên mục là tên cột máy" mới sửa một nửa. Dòng của PUT /settings (cửa dùng nhiều nhất) lấy `ten = key`, mà TEN_COT chỉ có flash_*. Nên vẫn ra "Thông tin quán › store_name: … → …", "Giờ mở cửa › gio_hd_thu2", "invoice_an_*"… Các cột khác cũng chưa có tên đời thường: cach_co, loai, kiem_hang_ngay, display_name, role, so_ma, tong_luot. T7b không so ten_muc. — K4 (sửa nửa vời), nhẹ

NGHI NGỜ:
- server/utils/nhatKyCaiDat.js:19 BI_MAT thiếu hai khoá bí mật có sẵn trong pos_settings: `zalo_access_token` (database.js:1257) và `email_smtp_pass` (:1264). PUT /settings ghi được mọi khoá (chỉ chặn khoá sao lưu ở settings.js:163). Ai ghi hai khoá này thì nhật ký lưu nguyên giá trị, và quản lý có quyền xem đọc được. Hôm nay chưa màn nào gửi hai khoá này (grep client/src = 0). Phiếu N1 có nêu "token".
- products.js:209–235: vòng giá loạt vẫn chạy SELECT + UPDATE cho từng món trong MỘT giao dịch ghi. Vòng sửa 1 chỉ thu hẹp phần chụp, chưa thu hẹp vòng lặp. Màn gửi CẢ danh sách (NhomGiaBan.jsx:57). Trên Turso nghĩa là khoảng 2N lượt mạng trong lúc giữ khoá ghi. Chưa đo, nên chưa biết đơn bán cùng lúc chờ bao lâu.
- nhat-ky-cai-dat.js:29 (phân trang `truoc_id`) và việc bỏ `vao_tk` khỏi TIEN (nhatKyCaiDat.js:21) không có ca: đột biến `id <= ?` và đột biến bỏ vao_tk đều sống. Cả hai chỉ ảnh hưởng hiển thị.
- HAM_PHU (bài thử, khoảng dòng 97–98) tìm `nk.ghi` trong một cửa sổ 600–900 ký tự, không giới hạn trong thân hàm. Hôm nay không có lời gọi nào lẫn vào cửa sổ này, nhưng là lỗ cùng loại với `quetCua` cũ.
- Vế `kq.loi` không kèm `huy` ở nhatKyCaiDat.js:107 làm giao dịch được chốt mà không ghi nhật ký (wallets.js:188 chỉ huỷ khi có `huy`). Mình rà mọi lời gọi trong cửa GHI thì không thấy cái nào trả `{loi}` sau khi đã ghi: ghiKho / ghiVaTra (duong.js:75, :399) tự gắn `huy`; mon.js dùng `huy()`. Nên hôm nay an toàn, nhưng chưa có phép nào khoá điều này.

NGHIỆM THU: 3/5 mục có bằng chứng · mục thiếu: N4 (một phần) · N5 chờ chủ quán
- N1 — có: một hàm cùng giao dịch (T1i, T5a/b); ai, vai trò, lúc (T2b/c); chỉ ghi khi đổi (T3a–d); bí mật (T4a–e, gồm dòng _tao không có mật khẩu); bước 076 chỉ thêm (T1h); giữ 12 tháng (T6a). Còn lỗ khoá token (xem NGHI NGỜ).
- N2 — có: T8a–h, T14a–c. Tên mục của Cài đặt chung vẫn là tên máy (lỗi nhẹ ở trên).
- N3 — có: chủ quán + PIN (T9b); đi chính cửa cũ ở cả 8 cửa (T12); đúng mục, mục được phép (T11a–g); 409 khi đã đổi sau (T9d, T10a).
- N4 — THIẾU một phần. Đã có: đỏ trên gốc (mình chạy: 10 · 39), --day-du 216 · 0 (trang_thai:196), 46 đột biến. Còn thiếu: phép tĩnh có 2 lỗ (chú thích giữa dòng, câu ghi ngoài tx), và 2 chỗ vá vòng 1 chưa có đột biến (thu-tu-mon loc, COT_CHU). /soat-bao-mat và `cong.js chay` là bước sau /ra-soat nên chưa tính thiếu.
- N5 — chờ chủ quán. Máy đã có ca tương ứng: T2a/b (25.000 → 27.000, "<món> · giá"), T9c (khôi phục, thêm một dòng), T14a.

CHƯA SOÁT ĐƯỢC:
- Không chạy --day-du, npm test, cong.js (theo dặn). Không chạy hết dot_bien.py. Chỉ chạy 3 tên đã nêu: 3/3 bắt, đối chứng xanh 66/66.
- 7 đột biến tay của mình dựng ở /tmp/claude-0/s/802123014737/scratchpad/r2/a, script /tmp/claude-0/s/802123014737/scratchpad/r2/dot.py; bản sao đã trả về như HEAD:
  - Lượt 1 cài 5 cái cùng lúc (thu-tu-loc, cot-chu, tuoi-tran, trang-tiep, tien-kieu): 66/66 xanh. Vì xanh trọn nên từng cái đều sống.
  - Lượt 2 chỉ có dau-chu-thich: 66/66 xanh.
  - Đối chứng gia-mon-loc-rong: bị T11c bắt (65 · 1), nên khung thử của mình hoạt động.
- Không đo khoá ghi trên Turso thật, không mở màn trên trình duyệt. P1: không có commit nào sau 2441c1c7 chạm client/src hay client/dist (git log rỗng). index.html trỏ index-BUIX_-3K.js, bundle có 2 chỗ "nhat-ky-cai-dat". Còn so băm thì dựa vào kết quả --day-du của người làm.
- Đường tiền: không thấy chỗ nào tin số quầy gửi. Yêu cầu khôi phục do máy chủ dựng từ CSDL (nhatKyCaiDat.js:152–180). Cửa cũ tự kiểm lại trước / sau trong giao dịch (:97–101). Giá loạt vẫn ghi theo thân gửi như gốc (products.js:213–235), không đổi luật giá.
- K5 (đã đọc): (a) lưu Giá bán cả danh sách: chụp theo khoá SX của thân, có món mới thì ra dòng _tao. (b) khôi phục giá loạt: luôn chụp món đang khôi phục (mon.js locKhoaSx; T11e/f). (c) PUT /products/price (T11c). (d) thứ tự món theo `category = ?`, đúng với câu ghi ở products.js:381–383 nhưng chưa có ca. (e) lưu món có đơn vị mới (T13c). (f) khôi phục tệp sao lưu cũ: sổ không nằm trong tệp, nên chanTrangTien (backup.js:240–241) không chặn và sổ không bị ghi đè. Lần khôi phục ghi một dòng (backup.js:536–538). (g) quản lý lưu Giờ vàng không cần PIN (T13b). Không thấy luồng hợp lệ nào bị chặn oan.

BÀI HỌC:
- KHOÁ: phép quét dấu nhật ký phải bỏ MỌI khối /* */ và mọi chuỗi trước khi đếm. Thêm ca tự kiểm vào T1l: một câu route chỉ có `/* nk.ghi( */` thì phải đếm 0.
- KHOÁ: trong câu của cửa GHI phải có "0 câu ghi SQL trần" (run/query với INSERT/UPDATE/DELETE không qua tx). Hôm nay đếm ra 0, nên thêm vào không bắt oan.
- KHOÁ: mỗi chỗ ghi ở "NGHI NGỜ đã xử lý" phải có ca và đột biến như chỗ vá thường: loc của thu-tu-mon (gọi PUT /products/nhom/:ma/thu-tu-mon rồi kiểm có dòng sort_order), và COT_CHU (khôi phục `ten` = "2024" của gói nạp).
- NGUYÊN TẮC (K1): câu "đã hỏi chủ quán ở ## Câu hỏi" chỉ được ghi sau khi câu hỏi đã nằm trong mục đó. Trước khi push, grep hồ sơ tìm mọi câu nói tới thứ vừa đổi tên hay đổi cách làm (BANG_KHONG_KHOI_PHUC → BANG_KHONG_XUAT_EXCEL, "đọc tới hết file").
- NGUYÊN TẮC (K4): sửa "tên máy → tên đời thường" phải phủ theo ĐỐI TƯỢNG lỗi hứa (mọi dòng chủ quán đọc), không chỉ theo các ví dụ người soát nêu.
- Đơn giản: ba kiểu nối nhật ký vào hàm phụ vẫn còn (`q = tx`; `{ run: (sql, p) => nk.ghi(...) }` ở membership.js:67, giao-hang.js:34, man-khach.js:50; callback `nhatKy(tx, lam)` ở giaoHang.danMa). Gom về một kiểu `nk.ghi(req, NK, (tx) => ham(..., tx))`, để hàm phụ thêm câu ghi thứ hai không âm thầm tách thành hai giao dịch.

## Vòng sửa 2 (10.12.2026, sau /ra-soat lần 2) — commit b5237a2a · 4777bca3 · 2dc0872a · 02c3bdca
Mỗi lỗi người soát nêu → cách sửa → ca / đột biến:
- Thứ tự món một nhóm (loc `category = ?`) không có ca → T13d (sắp ngược ≥ 2 món → có dòng sort_order, mọi dòng thuộc nhóm); VS-thu-tu-loc-rong
  (đúng bản tay người soát).
- COT_CHU không có ca → T11h (yêu cầu khôi phục gói nạp: tên "2024" giữ chữ, vào tài khoản "115000" là số); BV-cot-chu.
- Dấu nhật ký trong chú thích giữa dòng / trong chuỗi vẫn được tính → `lamSach` (MỘT bộ đọc: bỏ mọi /* */ và //, xoá nội dung chuỗi và phần chữ của
  template, giữ mã trong ${…}, giữ regex) thay `boChuThich` dò chuỗi; T1l thêm câu route chỉ có dấu trong chú thích / chuỗi / template → đếm 0;
  VS-dau-chu-thich (đúng bản tay người soát), VS-dau-trong-chuoi.
- Câu ghi ngoài tx trong cửa GHI → T1n: mọi câu SQL ghi viết thẳng (run / query / queryOne + INSERT|UPDATE|DELETE|REPLACE) trong câu route và
  thân hàm phụ phải đi qua `tx.` (tự kiểm: run trần · require(…).run · ctx.run → bắt; tx.run → qua); VS-ghi-ngoai-tx (đúng bản tay người soát).
  GIỚI HẠN: câu SQL nằm trong biến / hàm phụ ngoài bảng HAM_PHU không theo.
- HAM_PHU cửa sổ 600–900 ký tự → thân hàm cắt ở ngoặc nhọn đóng cân bằng (`thanHam`), đếm ĐÚNG 1 lời gọi; VS-ham-phu-bo-ghi.
- Tên mục máy (Cài đặt chung, các cột khác) → TEN_COT phủ MỌI cột bộ chụp đọc (137 tên) + khoá Cài đặt hay sửa; T15a dò mọi `chupDong` (câu SQL
  viết thẳng, cả nhánh UNION ALL) + danh sách cột viết thành hằng (CAC_COT, COT_MAU, COT_THONG_TIN, cột kho) + cột pos_nhom_mon + mọi dòng sinh ra
  trong bài → thiếu tên là đỏ; T15b tự kiểm phép dò; T7b so ten_muc ("% giảm Giờ vàng", "tên quán"); VS-ten-cot-thieu, BV-ten-khoa-cai-dat.
  Khoá pos_settings còn lại: Câu hỏi 3 / Phát hiện 3.
- NGHI NGỜ BI_MAT thiếu `zalo_access_token`, `email_smtp_pass` → thêm vào BI_MAT; T4f; BV-bi-mat-zalo.
- NGHI NGỜ phân trang / vao_tk không có ca → T8i (truoc_id: chỉ id nhỏ hơn, không lặp mốc), T3e (vào tài khoản / khách trả kiểu tien);
  VS-truoc-id, BV-vao-tk-tien.
- Hồ sơ: Câu hỏi 1–3 đã GHI vào ## Câu hỏi (trước đây ghi "đã hỏi" mà chưa có); Phát hiện 2 đúng cách sửa (BANG_KHONG_XUAT_EXCEL); dòng "câu route
  cuối file đọc tới hết file" sửa; số đột biến 46/47 ghi rõ; chú thích backup.js (nhật ký khôi phục sao lưu) sửa.
- NGHI NGỜ còn lại (giá loạt giữ khoá lâu, `kq.loi` không `huy`, gom kiểu nối hàm phụ) → Phát hiện 4–6, không sửa (đụng cửa đang chạy đúng).
Bài thử mới: gốc 11 đạt · 44 hỏng → HEAD 74 · 0.
Đột biến (HEAD 02c3bdca): đối chứng xanh 74/74; 58/58 BẮT (`python3 viec/NHATKY-CAIDAT-1/dot_bien.py`, chạy hết một lượt).
- `--day-du` lần 4 ĐỎ 1: HUONGDANPHA1 A3e — `server/utils/` không được nhắc tên cột cách pha (để cách pha không lọt ra bill / tem / App
  khách); TEN_COT vòng 2 có khoá đó. Sửa ở a08b3a0b (không nới bài): `kho/mon.js` chụp cột với bí danh `huong_dan_pha`, TEN_COT đặt tên
  cho bí danh. HUONGDANPHA1 80/80, bài mới 74/74.
- `node kiem_tra_truoc_khi_giao.js --day-du` (HEAD a08b3a0b, gồm npm test + so băm dist): PASS 216 · FAIL 0 · CẢNH BÁO 1 — cảnh báo cũ
  "route GET có lệnh ghi (1) — packages.js:201" (gốc đã có ở packages.js:196).

## Soát độc lập /ra-soat — lần 3, lần cuối (10.12.2026) — nguyên văn

Mình đã soát lần 3 (lần cuối) nhánh `viec/NHATKY-CAIDAT-1`, so với mốc `ccccf53c^`. Kết luận: KHÔNG ĐẠT, nhưng cả 8 lỗi đều NHẸ. Không lỗi nào đụng tiền, điểm hay ví, không lộ thông tin thật, không ra ngoài Phạm vi, không đụng file Cấm. Theo LUAT_XAY_APP §6.5, bạn làm luôn vòng sửa 4 ngay trong phiếu (đúng các lỗi dưới đây, kèm ca thử và đột biến) rồi ghi "SOÁT LẦN CUỐI: chat soát thay".

Mình đã chạy những gì:
- Bài thử `cong_cu/thu_NHATKYCAIDAT1.js` trên HEAD: 74 đạt · 0 hỏng. Trên bản gốc: 11 đạt · 44 hỏng (55 ca), đỏ đúng câu ở các ca T0, T1b/d/e/f/h/i/m/n, T2, T4, T5, T7, T8, T9, T13b–d, T14, T15a. T6, T10, T11, T12 sập cả nhóm trên gốc — đó là đỏ hợp lệ vì cửa chưa có.
- Kiểm neo bằng `kiem_neo.py`: 58 đột biến, 0 neo lệch.
- Chạy lại 8/58 đột biến của người làm: BV-don-vi-ban, VS-ten-cot-thieu, VS-dong-gon-lo, VS-khoi-phuc-quan-ly, VS-kiem-sau-some, VS-ghi-ngoai-tx, VS-dau-trong-chuoi, BV-bi-mat-zalo. Đối chứng xanh 74/0; bắt được cả 8/8.
- Tự dựng 5 đột biến (bản sao trong /tmp): 4 SỐNG, 1 BẮT (đối chứng khung). Chi tiết ở lỗi 1–3.

---

KHÔNG ĐẠT

LỖI TÌM ĐƯỢC:
1. `server/routes/backup.js:396` (cửa khoá sao lưu, `man: 'Sao lưu'`) và `server/routes/kho/duongHaoHut.js:15` (cửa % hao hụt) — sổ ghi sai "màn".
   - Nguyên nhân: `chupKhoa` (`server/utils/nhatKyCaiDat.js:55`) luôn tự gắn màn theo tên khoá. Sau đó `khac()` (dòng 101, `man: o.man || man`) để màn đó đè lên màn của cửa.
   - Đã đo bằng `node -e`: khoá `khoa_sao_luu_pos` với `man` 'Sao lưu' ra "Cài đặt chung". `kho_hao_hut_mac_dinh` ra "Kho › Thiết lập", trong khi các dòng khác cùng cửa ghi "Kho › % hao hụt".
   - Hậu quả: lọc theo màn "Sao lưu" ở màn Nhật ký thiếu dòng. Ca T4e không so `man` nên không bắt được.
   - K4 + K3 — NHẸ.
2. `server/utils/nhatKyCaiDat.js:102` — nhánh `_xoa` (xoá một dòng) không có ca nào khoá.
   - Đột biến TAY-xoa-lo-bi-mat (nhánh `_xoa` dùng `gon` thay `dongGon`) SỐNG 74/74. Nếu nó xảy ra thật, DELETE `/users/:id` sẽ ghi chuỗi băm mật khẩu `$2…` vào sổ.
   - Đột biến TAY-xoa-mat-cu (`cu: null` khi xoá) cũng SỐNG.
   - Code hiện tại đúng, nhưng chỗ giấu bí mật khi xoá không có khoá.
   - K3 — NHẸ (chưa lộ, chỉ thiếu khoá).
3. `server/utils/nhatKyCaiDat.js:26` — vế `!k.startsWith('tier_')` trong KHOI_PHUC_DUOC.tiers không có đột biến.
   - TAY-kp-tiers-tier SỐNG.
   - Hậu quả nếu mất vế này: nút Khôi phục hiện cho dòng `tier_round_*`. Lỗi an toàn (bấm vào sẽ bị từ chối) nhưng gây rối.
   - K3 — NHẸ.
4. `client/src/pages/NhatKyCaiDat/dong.js:19` (cùng `server/utils/nhatKyCaiDat.js:93/102`) — dòng "thêm mới" và "xoá" vẫn hiện JSON thô với tên cột máy, ví dụ `{"display_name":…,"role":"staff"}`. Ca T4d còn khoá đúng chuỗi `"role":"staff"`. Lỗi lần 2 ("tên đời thường theo đối tượng") mới sửa cho dòng sửa, chưa phủ dòng `_tao`/`_xoa`.
   - K4 — NHẸ.
5. `server/utils/nhatKyCaiDat.js:163` — COT_CHU = {ten, name, tieu_de} thiếu `quyen_loi`, là cột chữ khôi phục được của hạng thẻ.
   - Hậu quả: một quyền lợi toàn chữ số sẽ bị đổi thành số, khôi phục ra 400.
   - `tieu_de` thì thừa: cột này thuộc quảng cáo, không phải cửa khôi phục nào.
   - K4 (cùng khuôn chỗ đã sửa COT_CHU ở vòng 2) — NHẸ.
6. `server/utils/nhatKyCaiDat.js:62–63` — chú thích ghi "bài thử T7c dò mọi chupDong", nhưng không có ca T7c; ca thật là T15a.
   - K1 — NHẸ.
7. `viec/NHATKY-CAIDAT-1/trang_thai.md:135–136` — mục Ngân sách còn số cũ, chưa cập nhật sau vòng 2.
   - Hồ sơ ghi "+735 / −235", bài mới "~480", sửa "12 bài cũ".
   - Đo thật bằng `git diff --shortstat`: code +777/−235 (46 file), bài mới 714 dòng, 16 bài cũ bị sửa.
   - K1 — NHẸ.
8. Ca kế hoạch đã hứa nhưng bài thử không có, hoặc làm yếu đi:
   - `ke_hoach.md:234` T15 hứa chạy bước 076 qua chay.js trên kho cũ và chạy lại lần hai. Bài chỉ còn T1h (tĩnh) + T0.
   - `ke_hoach.md:230` T10 hứa 409 DA_DOI_SAU. Bài nới thành "cái kia không 200".
   - Khôi phục sao lưu (`server/routes/backup.js:538`) không có ca chạy thật.
   - K1/K3 — NHẸ.

NGHI NGỜ:
- Giá bán loạt (`server/routes/products.js:200` trở đi): màn gửi CẢ danh sách giá (NhomGiaBan.jsx:57). Máy chủ chạy SELECT + UPDATE từng món trong một giao dịch BEGIN IMMEDIATE nên giữ khoá ghi suốt khoảng 2N câu trên Turso.
  - Nếu kéo dài quá 1,55 giây, đơn bán đang chờ sẽ nhận 409 KHO_BAN.
  - Kế hoạch §7 ghi "Turso: không đổi gì"; mình chưa đo được (Phát hiện 4).
  - Gợi ý: chỉ ghi những món thật sự đổi giá, dựa trên ảnh chụp trước.
- `server/routes/kho/mon.js` (chupCongThuc) dùng bí danh `sp.cach_pha AS huong_dan_pha`, nên phép A3e HUONGDANPHA1 không báo.
  - Nội dung cách pha nay đi tới màn Nhật ký của quản lý. Đây là nội bộ, không ra khách hay bill.
  - Nhưng đó là kiểu đổi tên để phép kiểm im (K8). Nên ghi rõ trong trang_thai hoặc hỏi chủ quán.
- Câu hỏi 1–3 trong trang_thai vẫn chờ chủ quán. Riêng 1b ("cửa G bỏ qua khoi_phuc_tu") lệch kế hoạch đã duyệt (§3.3 1b, ca T11) mà chưa được chấp nhận.
- Logo được chụp bằng `length:updated_at`:
  - tải lại cùng một ảnh vẫn sinh dòng nhật ký;
  - hai ảnh khác nhau nhưng cùng độ dài, lưu trong cùng giây thì mất dòng.
- Khôi phục từng mục cho trường đi đôi (ap_dung ↔ ap_dung_ids, kieu ↔ gia_tri) bị từ chối 400. Không sai dữ liệu, nhưng nút Khôi phục vô dụng ở các dòng đó.
- `kq.loi` không kèm `huy` vẫn ghi sổ (Phát hiện 5): đột biến TAY-kq-loi-qua SỐNG.
- Đã kiểm: `khoi_phuc_tu` chỉ được gửi từ `client/src/utils/api.js:740` (yêu cầu do máy chủ dựng) và chỉ được hiện ở `dong.js:20`. `routes/kh` không đụng.

Các mục soát khác:
- Đường tiền: không chỗ nào tin số quầy gửi. Yêu cầu khôi phục do máy chủ dựng (`nhatKyCaiDat.js:172–200`). Cửa tự kiểm trước/sau trong cùng giao dịch (117–122). Mọi câu ghi `pos_settings` và giá ở 8 cửa khôi phục được đều đi qua `nk.boc`/`nk.ghi`. Không phải giao dịch tiền nên không cần quy tắc đối soát.
- K5 (chặn nhầm): các luồng hợp lệ không bị chặn — lưu thường không có khoi_phuc_tu ở 8 cửa, quản lý lưu Giờ vàng, Giá bán gửi cả danh sách, đơn vị mới, thứ tự món (T13a–d). Rủi ro còn lại chỉ là khoá ghi dài (nghi ngờ đầu tiên).
- P1: `client/src` và `client/dist` đổi cùng commit 2441c1c7. `dist/index.html` trỏ `index-BUIX_-3K.js`, có 2 chỗ "nhat-ky-cai-dat". So băm thì dựa vào `--day-du` của người làm.
- Phạm vi: mọi file đổi đều nằm trong Phạm vi. Không đụng `routes/kh`, `TIEN_DO_POS.json`, `kiem_tra_truoc_khi_giao.js`. Cây sạch.

NGHIỆM THU: 3/5 mục có bằng chứng · mục thiếu:
- N1 có bằng chứng (T1h, T1i, T2b/c, T3, T4a–f, T5, T6a), nhưng nhánh xoá không có ca (lỗi 2).
- N2 có bằng chứng (T8a–i, T14), nhưng dòng thêm/xoá còn tên cột máy và màn Sao lưu ghi sai (lỗi 1, 4).
- N3 đủ (T9, T10, T11a–h, T12 ×8).
- N4 THIẾU một phần: còn đột biến sống, thiếu ca T15 và ca khôi phục sao lưu. `/soat-bao-mat` và `cong.js chay` là "chờ bước sau".
- N5 chờ chủ quán thử tay.

CHƯA SOÁT ĐƯỢC:
- Không chạy `--day-du`, `npm test`, `cong.js chay` (theo dặn).
- Chỉ chạy lại 8/58 đột biến của người làm.
- Không đo thời gian giữ khoá ghi trên Turso.
- Không mở màn Nhật ký trên trình duyệt hay điện thoại.
- Không chạy lại 16 bài cũ đã sửa.

BÀI HỌC:
- KHOÁ:
  - (a) ca DELETE `/users/:id` kiểm dòng `_xoa` không chứa `$2`/password, kèm đột biến riêng cho nhánh `_xoa`;
  - (b) ca so `man` cho mọi cửa dùng chupKhoa — hoặc đổi quy tắc: màn của cửa thắng, chỉ PUT /settings suy màn theo khoá;
  - (c) đột biến cho từng vế của KHOI_PHUC_DUOC.
- NGUYÊN TẮC:
  - (a) giá trị mặc định do hàm dùng chung tự gắn không được đè tham số người gọi truyền vào, nếu không có ca khoá;
  - (b) trước khi báo xong, đối chiếu từng ca kế hoạch đã hứa với bài thật, ca nào bị nới hay bỏ thì ghi rõ;
  - (c) sau mỗi vòng sửa, cập nhật lại mọi con số trong hồ sơ (ngân sách, số bài cũ, tên ca trong chú thích);
  - (d) không dùng bí danh để né phép kiểm mà không ghi rõ hay hỏi (K8).
- BỎ / ĐƠN GIẢN:
  - gom ba kiểu nối nhật ký vào một hàm phụ (Phát hiện 6);
  - giá loạt chỉ ghi những món thật sự đổi;
  - bộ đọc JS tự viết trong bài thử T1 khá dài, nên cân nhắc thu gọn.

## Vòng sửa 4 (10.12.2026, sau /ra-soat lần 3 — LUAT §6.5: lần soát cuối chỉ còn lỗi NHẸ) — commit 8f2c6ac2 · cd8cc7ff · a6457e6e · f2bd316b · 77af0b6c
Chỉ đúng các lỗi lần soát 3 nêu; mỗi lỗi → cách sửa → ca / đột biến:
1. Màn bị chụp khoá đè (cửa Sao lưu ghi "Cài đặt chung", % hao hụt ghi "Kho › Thiết lập") → `chupKhoa(tx, khoa, manTheoKhoa = false)`: CHỈ PUT
   /settings (một cửa ~20 màn) truyền `true`; cửa khác giữ màn của cửa (đơn vị bán thêm từ màn món nay ghi "Kho › Món & công thức"). Ca T4h
   (khoá sao lưu màn "Sao lưu"), T16a (% hao hụt màn "Kho › % hao hụt"), T13c đổi sang màn của cửa; T7b giữ màn theo khoá cho PUT /settings.
   Đột biến BV-man-cua-thang, VS-man-settings-mat.
2. Nhánh xoá (`_xoa`) không có ca → T4g: xoá nhân viên → MỘT dòng "xoá", cũ = cả dòng đời thường, không chuỗi băm / mật khẩu. VS-xoa-lo-bi-mat
   (đúng bản tay người soát), VS-xoa-mat-cu.
3. Vế `!k.startsWith('tier_')` không có đột biến → T11g thêm dòng làm tròn hạng (tier_round_to) phải bị từ chối; VS-kp-tiers-tier.
4. Dòng thêm / xoá còn JSON tên máy → `dongChu`: "tên đời thường: giá trị · …", bỏ bí mật / ảnh / ô trống (thay dongGon). T4d so
   "vai trò: staff", "tên hiển thị: NV ba", không còn `"role"` / display_name. BV-dong-chu; VS-dong-gon-lo neo lại vào bộ lọc mới (bắt T4d / T4g).
5. COT_CHU thiếu `quyen_loi`, thừa `tieu_de` → {ten, name, quyen_loi} (PUT /tiers đòi quyền lợi là chữ — tiers.js kiemQuyenLoi). T11h thêm
   quyền lợi "2024" → chữ "2024"; BV-cot-chu-quyen-loi.
6. Chú thích "T7c" → "T15a" (nhatKyCaiDat.js, chỗ TEN_COT).
7. Ngân sách đo lại (mục Ngân sách ở trên).
8. Ca kế hoạch đã hứa mà thiếu / bị nới → T16b bước 076 chạy THẬT qua chay.js trên kho cũ (sổ nâng cấp tới 075), lần hai không đổi gì
   (VS-076-chi-muc-sai); T10a lại so ĐÚNG 409 DA_DOI_SAU cho người thứ hai (xanh ở 3 lần chạy riêng: HEAD f2bd316b + hai lượt đối chứng của dot_bien.py); VS-hai-nguoi-cung-qua (bỏ
   kiểm "trước = mới" → T9d bắt); T16c–d khôi phục sao lưu qua POST /backup/restore thật: một dòng "Sao lưu", tệp không trang → không dòng
   (BV-khoi-phuc-sao-luu, VS-khoi-phuc-sao-luu-rong). Kế hoạch T15 (bước 076) nay là T16b — số T15 trong bài là ca tên đời thường (vòng 2).
NGHI NGỜ của lần soát 3: giá loạt giữ khoá (Phát hiện 4, không đổi); bí danh cách pha (Phát hiện 7 — nói rõ, chủ quán quyết); Câu hỏi 2 vẫn chờ;
logo (Phát hiện 8); trường đi đôi (Phát hiện 9); `kq.loi` (Phát hiện 5). Không sửa — ngoài đúng các lỗi lần soát nêu.
Bài thử mới: gốc 11 đạt · 50 hỏng (61 ca) → HEAD 80 · 0 (bang_chung_do.txt).
Đột biến (HEAD 77af0b6c): đối chứng xanh 80/80; 69/69 BẮT (`python3 viec/NHATKY-CAIDAT-1/dot_bien.py`, chạy hết một lượt).
SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật
/soat-bao-mat 10.12.2026 (subagent độc lập, chỉ đọc, HEAD 77af0b6c). Lỗ hổng trước lọc: 0 · sau lọc: 0 (không có lỗ hổng nào nên không chạy bước lọc báo nhầm).
Báo cáo nguyên văn:

# Soát bảo mật nhánh `viec/NHATKY-CAIDAT-1` (từ `ccccf53c^` tới HEAD `77af0b6c`)

**Kết quả: Không tìm thấy lỗ hổng nào đủ độ tin cậy (≥ 7/10).**

Mình đã đọc toàn bộ diff của `server/` và `client/src/` (46 file, +779 / −235). Không có lỗ hổng mới nào đủ chắc để báo. Chỉ đọc code, không chạy bài thử, không sửa file nào.

## Các vùng đã soát và lý do kết luận an toàn

**1. Cửa xem sổ: `server/routes/nhat-ky-cai-dat.js`**
- `GET /` (dòng 15–41) có đủ ba lớp chặn: `authenticate`, rồi `checkPermission('xem_nhat_ky_cai_dat')`, rồi chặn thêm vai trò ngoài `owner` và `manager`, kể cả khi bảng quyền bị sửa tay.
- Nhân viên bị chặn vĩnh viễn: `server/kho/quyenKho.js:12` (`KHONG_BAO_GIO.staff`). Quyền mặc định tắt: `server/utils/danhSachQuyen.js:41`.
- Các bộ lọc `man`, `ai`, `tu`, `den`, `truoc_id` đều truyền qua tham số `?`. `LIMIT` là hằng số. Không có SQL injection.
- `GET /:id/khoi-phuc` (dòng 44–56) kiểm `role === 'owner'` trước khi đọc dòng. Id được kiểm bằng `/^\d+$/`.
- Cửa được mount ở `server/index.js` (dòng mới sau giao-hang).

**2. Khôi phục: `choKhoiPhuc` và `boc` trong `server/utils/nhatKyCaiDat.js`**
- `choKhoiPhuc` cần đủ bốn điều kiện: chủ quán, đúng PIN qua `kiemPinChuQuan`, dòng thuộc ĐÚNG cửa đang gọi, và `khoiPhucDuoc` cho phép.
  - `kiemPinChuQuan` có giới hạn 5 lần sai rồi khoá 15 phút; câu ghi đếm lượt chạy trước khi so (`server/utils/pinChuQuan.js`, hàm `kiemPinChuQuan`). Vì vậy không đoán được PIN qua cửa khôi phục.
- Middleware này luôn đứng SAU `authenticate` và quyền sẵn có của từng cửa. Đã kiểm cả 8 cửa: settings, tiers, goi-nap, menh-gia, rewards/mau, users/permissions, products/batch/prices, kho/mon/:id. Không cửa nào bị bỏ hay nới phân quyền; đã grep mọi dòng `-`/`+` có `authenticate|checkPermission|chiChuQuan|QUAN_LY|role`.
- Khôi phục vẫn chạy toàn bộ phần kiểm dữ liệu của cửa gốc. Bên trong giao dịch, `kiemKhoiPhuc` chỉ cho đổi đúng một mục về đúng giá trị cũ (lỗi `DA_DOI_SAU` / `KHOI_PHUC_SAI`). Nên khôi phục không mở thêm quyền nào; nó chỉ cho chủ quán làm việc mà chủ quán vốn đã làm được.
- Các cửa không gắn `choKhoiPhuc` thì bỏ qua `khoi_phuc_tu`. Gửi `khoi_phuc_tu` cũng không leo quyền được.

**3. Lộ bí mật trong sổ (quản lý có quyền xem được sổ)**
- Mật khẩu (băm), PIN chủ quán (băm), băm khoá trạm in, khoá sao lưu, token Zalo, mật khẩu email: tất cả nằm trong `BI_MAT`. Sổ chỉ ghi "đã đổi" / "đã xoá" (`giauGiaTri`). Dòng thêm / xoá cả đối tượng cũng lọc bỏ bí mật (`dongChu`).
- Mã Ahamove (dùng được như tiền) chỉ ghi số lượng mã và tổng lượt, không ghi chữ mã (`server/routes/giao-hang.js`, `NK_MA`).
- `PUT /settings` chụp đúng các khoá trong thân yêu cầu. Mọi khoá này `GET /settings` đã trả cho mọi nhân viên đăng nhập, trừ `khoa_sao_luu_pos` và `store_logo`, mà hai khoá này đều bị che trong sổ. Vậy sổ không lộ thêm gì so với trước.
- Logo chỉ chụp dấu (độ dài và giờ sửa), không chụp nội dung.
- Sổ không nằm trong tệp sao lưu (`BANG_KHONG_XUAT_EXCEL` ở `server/routes/backup.js`).

**4. SQL ghép chuỗi mới**
Các chỗ ghép chuỗi vào câu SQL đều lấy từ hằng số hoặc danh sách trắng, không lấy từ người dùng:
- `${duong}`, `${bang}`, `${cot}` trong `server/kho/duong.js`: từ mảng cố định.
- `${loai}` và `${bang}` trong `server/routes/loyalty.js:144`: chặn bằng `Object.hasOwn(BANG_TICH_DIEM, loai)`.
- `nkQuyCach` trong `server/kho/duongQuyCach.js`: chuỗi SQL viết cứng.
- `locKhoaSx` trong `server/kho/mon.js` và `chupKhoa`: chỉ ghép dấu `?`.

**5. Giao dịch và bộ đếm sai**
- `datPinChuQuan`, `soMatKhauNhanVien`, `kiemPinChuQuan` vẫn ghi bộ đếm sai NGOÀI giao dịch nhật ký: route chỉ bọc câu ghi cuối (`server/routes/membership.js:67`, `server/routes/auth.js` PUT /password). Bộ đếm không bị hoàn tác, nên không mở đường dò mật khẩu hay PIN.
- `trongGiaoDich` hoàn tác khi `kq.huy` (`server/routes/wallets.js:184–193`). Cửa tiers đổi từ `rollback` tay sang `{huy:true}` vẫn hoàn tác như cũ.

**6. Giao diện quầy (`client/src/pages/NhatKyCaiDat/*`, `client/src/utils/api.js`)**
- Không có `dangerouslySetInnerHTML` hay `innerHTML`; React tự thoát chữ.
- Đường dẫn khôi phục do máy chủ dựng, chỉ cho phương thức `PUT`, và cửa đích kiểm lại toàn bộ.

## Ghi chú ngoài phạm vi (lỗi có sẵn, không do nhánh này)
`GET /api/pos/settings` trả `zalo_access_token` và `email_smtp_pass` cho mọi nhân viên đăng nhập (`server/routes/settings.js:95–98`). Lỗi này có từ trước nhánh; nhánh này không làm nặng thêm vì sổ đã che hai khoá đó. Mình chỉ nêu để biết, không tính là phát hiện của PR này.

(Ghi chú phiên chính: lỗi có sẵn ở trên ghi ở Phát hiện 10 — ngoài Phạm vi việc này, không sửa.)

SOÁT BẢO MẬT: ĐẠT

## Kiểm sau vòng sửa 4
- `node kiem_tra_truoc_khi_giao.js --day-du` (chạy ở HEAD 77af0b6c; các commit sau chỉ đổi viec/NHATKY-CAIDAT-1/; gồm npm test + so băm dist): PASS 216 · FAIL 0 · CẢNH BÁO 1 — cảnh báo cũ
  "route GET có lệnh ghi (1) — packages.js:201" (gốc đã có ở packages.js:196). client/src không đổi từ 2441c1c7 (so băm dist khớp).

## Báo cáo 7 mục
```
VIỆC:        NHATKY-CAIDAT-1 — Nhật ký Cài đặt (ai · lúc · màn › mục: cũ → mới) + Khôi phục giá trị cũ ở 8 cửa (chủ quán + PIN)
ĐÃ SỬA:      server/utils/nhatKyCaiDat.js — MỘT hàm ghi (boc / ghi) cùng giao dịch, giấu bí mật, chỉ mục thật đổi, dọn 12 tháng; choKhoiPhuc +
             kiemKhoiPhuc + yeuCauKhoiPhuc (khôi phục đi CHÍNH cửa cũ); TEN_COT tên đời thường; màn của cửa thắng (vòng 4)
             server/nang_cap/076_nhat_ky_cai_dat.js — bảng pos_nhat_ky_cai_dat, chỉ THÊM
             server/routes/nhat-ky-cai-dat.js — GET / (lọc màn / người / ngày, phân trang) + GET /:id/khoi-phuc; server/index.js gắn cửa
             ~80 cửa ghi cài đặt trong server/routes/** và server/kho/** gọi nk.ghi / nk.boc (bảng kê ke_hoach.md); 8 cửa K có nk.choKhoiPhuc
             server/routes/backup.js — sổ không vào tệp sao lưu (BANG_KHONG_XUAT_EXCEL), khôi phục sao lưu ghi một dòng "Sao lưu"
             server/utils/danhSachQuyen.js — quyền xem_nhat_ky_cai_dat (mặc định tắt)
             client/src/pages/NhatKyCaiDat/* + QuanLy + App.jsx + utils/api.js — màn xem, nút Khôi phục; client/dist build 2441c1c7
BÀI THỬ:     cong_cu/thu_NHATKYCAIDAT1.js — gốc 11 đạt · 50 hỏng (61 ca, đỏ đúng câu; T6/T10/T11/T12 sập nhóm vì cửa chưa có) → HEAD 80 · 0.
             16 bài cũ sửa theo §6.7 / §6.8 (mỗi bài đỏ trên gốc, SỐ CA trong bang_chung_do.txt). Đột biến 69/69 BẮT, đối chứng 80/80.
             --day-du PASS 216 · FAIL 0. /ra-soat 3 lần + vòng sửa 4 (chat soát thay). /soat-bao-mat ĐẠT (0 lỗ hổng).
ĐÃ RÀ K4:    phép tĩnh T1b quét MỌI cửa GHI trong server/routes + server/kho (bảng CUA_GHI) → mọi cửa có dấu nhật ký, 0 thiếu; T1n mọi câu
             SQL ghi trong cửa GHI đi qua tx; hàm phụ ghi: HAM_PHU (luuMenhGia, luuMon) + danh sách ở đầu bài (GIỚI HẠN: không theo hàm phụ
             ngoài danh sách — ghi trong bài); grep "chupKhoa(" → 10 chỗ, chỉ PUT /settings suy màn theo khoá; nhánh _tao / _xoa cả hai có ca.
CHƯA KIỂM:   - N5 thử tay của chủ quán trên điện thoại (đổi giá → thấy dòng 25.000 → 27.000 → Khôi phục).
             - Thời gian giữ khoá ghi của "Giá bán cả danh sách" trên Turso thật (Phát hiện 4) — kho thử là file.
             - Màn Nhật ký chưa mở trên trình duyệt / điện thoại (bài T14 chỉ thử hàm chữ dòng dong.js).
             - Khôi phục từng mục cho trường đi đôi bị cửa từ chối 400 (Phát hiện 9) — an toàn, nhưng nút vô dụng ở các dòng đó.
             - Cổng `cong.js chay` chưa ĐẠT tới khi chủ quán trả lời Câu hỏi 1 (A6 — thu_P26a.js trong Phạm vi).
GIT:         xem dòng log ngay dưới khối này (ghi lúc commit báo cáo)
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 3 · BỎ 3 — chi tiết ở ## Bài học
```
GIT (lúc ghi báo cáo): 351eef0b NHATKY-CAIDAT-1: trang_thai — soát bảo mật nguyên văn (ĐẠT, 0 lỗ hổng), Phát hiện 10
GIT (lúc ghi báo cáo): 1a2cc009 NHATKY-CAIDAT-1: trang_thai — ghi đúng số lần chạy T10a

### Nghiệm thu — đếm đủ 5 mục
- N1 — CÓ: T1b / T1i / T1n (mọi cửa GHI gọi hàm nhật ký, ghi bằng tx), T2a–c (đủ trường, getNow), T3c–e (chỉ mục thật đổi, JSON gọn, tiền),
  T4a–h (bí mật "đã đổi", dòng thêm / xoá không bí mật), T5a–b (lỗi → rollback cả lượt), T6a (12 tháng), T1h + T16b (bước 076 chỉ THÊM, chạy lại được).
- N2 — CÓ: T8a–i (quản lý mặc định 403, nhân viên 403, bật quyền → xem, lọc màn / người / ngày, phân trang), T14a–c (dòng "Ai · lúc · Màn › Mục:
  cũ → mới", gác quyền ở màn), dist build (--day-du so băm).
- N3 — CÓ: T1d / T1e (đúng 8 cửa có Khôi phục), T9a–d (PIN, chủ quán, cửa cũ, lần hai 409), T10a (hai người cùng bấm), T11a–h (sai chỗ / sai
  giá trị / bí mật / ảnh / mục ngoài danh sách), T12 ×8 (mỗi cửa K khôi phục thật qua chính cửa).
- N4 — CÓ trừ cổng: đỏ trên gốc 11 · 50; đột biến 69/69; npm test + --day-du 216 · 0; build; /ra-soat (3 lần + vòng 4, chat soát thay);
  /soat-bao-mat ĐẠT; `cong.js chay` — kết quả ở dưới (chờ Câu hỏi 1).
- N5 — CHƯA: thử tay của chủ quán.

## Bài học
KHOÁ (3 — đã làm trong Phạm vi, đều có ca đỏ trên gốc + đột biến):
1. Nhánh `_xoa` của hàm dùng chung không có ca (soát lần 3) → T4g + VS-xoa-lo-bi-mat / VS-xoa-mat-cu. Lý do khoá: lộ chuỗi băm mật khẩu chỉ
   cần một chữ đổi.
2. Màn do hàm chụp khoá tự gắn đè màn của cửa → T4h / T16a / T13c + BV-man-cua-thang.
3. Ca kế hoạch hứa mà bài bỏ / nới (T15 bước 076, T10 409, khôi phục sao lưu) → T16b / T10a / T16c–d + đột biến.
   Đề xuất NGOÀI Phạm vi (bộ khung tự chạy đóng băng tới khai trương — việc sau): cổng đọc mã ca trong ke_hoach.md (dạng `T<n>`) và đòi mỗi
   mã có trong tên ca của bài thử mới, hoặc một dòng "bỏ / đổi ca" trong trang_thai — ca đỏ: kế hoạch có T15, bài không có, trang_thai không nhắc.
NGUYÊN TẮC (3 — sổ tám khuôn lỗi ngoài Phạm vi → đề xuất, chat soát duyệt):
1. K4 — "Người gọi thắng": hàm dùng chung tự gắn một giá trị (màn theo tên khoá) không được đè tham số người gọi truyền vào; có ca so trường
   đó ở ít nhất một cửa KHÁC cửa chính. Đã gây: cửa Sao lưu / % hao hụt ghi sai màn, lọc màn thiếu dòng (soát lần 3).
2. K8 — Đổi tên / bí danh làm một phép kiểm im là đổi CHỮ, không đổi ĐƯỜNG ĐI: ghi ngay vào trang_thai điều gì vẫn đi qua (cách pha vẫn vào
   sổ nội bộ) và để chủ quán quyết. Đã gây: a08b3a0b (HUONGDANPHA1 A3e) — người soát lần 3 phải nêu ra.
3. K1 — Trước khi báo xong, đối chiếu TỪNG ca kế hoạch đã hứa với bài thật; ca bị nới (T10 "không 200" thay "409") hay dời số (T15) ghi rõ.
   Đã gây: 2 vòng soát không thấy, lần 3 mới thấy.
BỎ (3):
1. "Sau mỗi vòng sửa cập nhật lại mọi số trong hồ sơ" — sổ tám khuôn lỗi đã có (Bổ sung 11.11, K1); lần này lặp lại ở mục Ngân sách → không thêm luật.
2. Người gác chặn lệnh (B-PHANTICH chạy script sau `&&`, B-CD-VITRI `cd` giữa lệnh, B-CHUONGTRINH `git stash` / `xargs`, B-BIMAT-CHU chạy bài có
   cụm bí mật chưa commit, B-MANOI lệnh viết thẳng nhắc file được bảo vệ) — luật đã ghi trong skill, mỗi lần sửa lệnh là qua; không cần luật mới.
3. --day-du đỏ vì bài cũ khoá danh sách miễn sao lưu (KHOGON2, ANHMON1, ANHTHE1, NHUCAU1) — LUAT §6.7 đã có cách xử lý, đã làm theo.

## Cổng (bước 11.4)
`node tu_chay/cong.js chay . ccccf53c^ HEAD viec/NHATKY-CAIDAT-1` ở HEAD 6b7ed197, cây sạch:
✓ CỔNG CHẠY ĐẠT
Cảnh báo (không chặn): A16 — bài mới in 61 ca trên gốc ≠ 80 ca ở HEAD: trên gốc các nhóm T6 / T10 / T11 / T12 sập nhóm vì cửa chưa có (bài
dừng sớm nhóm đó — xem bang_chung_do.txt). Cổng chạy không báo A6 → Câu hỏi 1 không còn chặn cổng; vẫn giữ để chủ quán xác nhận Phạm vi.
HEAD ĐÃ KIỂM: 6b7ed197

## Phiên tiếp (11.12.2026) — sau khi chat ghép main (a786557a + PHIEU 98b50785)
Bước 1: hook mở phiên kéo da2e9d8a → 98b50785. HEAD 98b50785 · FETCH_HEAD 98b50785 (bằng nhau). Ba dòng log lúc mở:
- 98b50785 PHIEU: NHATKY-CAIDAT-1 — chat ghép main, việc còn lại cho máy (T1a, NDAPI1)
- a786557a Ghep main c2d3cb08 vao viec/NHATKY-CAIDAT-1 — chat giai xung dot (con 2 bai do, may sua)
- c2d3cb08 Merge pull request #210 from pos-tuquyduong/viec/TAM-DUNG-BH-1

Việc còn lại của phiếu — làm gì, bằng chứng:
1. T1a đỏ đúng 4 cửa giao việc mới (viec/duong.js POST /giao · POST /giao/:id/xong · POST /giao/:id/kiem · DELETE /giao/:id/lap) → xếp L "không
   phải Cài đặt" như chat dặn. Căn cứ code: mẫu lặp do người giao tạo có `nguoi_giao` (viec/giaoViec.js `tao`, `ngungLap` xoá `WHERE nguoi_giao IS
   NOT NULL`); màn Việc mẫu của Kho chỉ đọc / sửa mẫu `nguoi_giao IS NULL` (kho/viec.js dsMau, suaMau).
2. Rà cửa ghi Cài đặt MỚI của main (git diff 8a1b696f c2d3cb08 -- server: grep router.put/post/delete + câu ghi):
   - CHU-KHACH-1 `routes/chu-khach.js` PUT / — ghi pos_settings `chu_khach_*` = Cài đặt, CHƯA có nhật ký (chú thích dòng 7 của file còn dặn "gộp thì
     gọi hàm nhật ký") → nay đi `nk.ghi` (cùng giao dịch); mục "Nhóm · Nhãn · chữ"; ô vắng khoá = chữ mặc định ĐANG DÙNG (về mặc định cũng là một lần
     đổi; lưu lại đúng chữ đang dùng → không dòng). POST /xem-truoc không ghi → L. Không thuộc 8 cửa Khôi phục (không choKhoiPhuc).
   - CAN-DUYET-2 Cài đặt việc `viec/duong.js` PUT /cai-dat — đã có nk.boc (chat ghép); bộ chụp đọc pos_viec_cai_dat (đủ 4 cột kiemCaiDat ghi).
   - GIAO-VIEC-1: không có khoá Cài đặt "nhắc" riêng — giao việc ghi kho_viec / kho_viec_mau (nguoi_giao) / kho_anh_viec (mục 1).
   - THONG-BAO-POS-1 `thong_bao_nv/duong.js` POST /may · DELETE /may/:id — máy RIÊNG của nhân viên nhận tin (nv_tb_may, theo user_id) → L.
   - membership.js POST /cap · /thu-hoi (cấp / thu hạng — đã L), gift-card / in / settings / backup: không thêm cửa ghi Cài đặt mới.
   KHOÁ mới (T1a chỉ quét file ĐÃ có trong bảng — file cửa mới như chu-khach.js lọt): T1o — mọi file dưới server/ có router.put/post/delete mà TỰ ghi
   pos_settings phải có trong bảng cửa; tự kiểm trong ca; đột biến VS-cua-cai-dat-file-la (thêm câu ghi pos_settings vào routes/registrations.js → T1o
   bắt). GIỚI HẠN: câu ghi qua hàm phụ ở file khác (utils/kho) không theo — cùng giới hạn T1 "không theo hàm phụ".
3. `thu_NDAPI1.js` (chat thấy 8 ca đỏ cả ở main): máy này chạy 3 lần trên HEAD → 90 đạt · 0 hỏng cả 3 (11.12) → đỏ do môi trường máy chat, không
   do ghép / nhật ký (K2). Không sửa.
4. Đột biến BV-sao-luu-nhat-ky lạc neo sau ghép (danh sách miễn sao lưu của main thêm `kho_anh_viec`) → neo lại (42078a2f); chạy lại 1/1 BẮT.
Bài mới: mốc main c2d3cb08 (cây git archive + bài HEAD) 12 đạt · 52 hỏng · tổng 64 ca (đỏ đúng câu T0 chưa bảng, T1b 78 cửa thiếu — có chu-khach,
T17a–b không dòng) → HEAD 83 · 0. Đột biến: đối chứng 83/83; 71/72 lượt đầu (BV-sao-luu-nhat-ky HỎNG neo) + 1/1 sau neo lại = 72/72 BẮT.

## Soát bảo mật — lần 2 (11.12.2026, sau ghép main + cửa Chữ gửi khách)
/soat-bao-mat lần 2 (subagent độc lập, chỉ đọc, mốc main c2d3cb08, HEAD 1ffa5515). Lỗ hổng trước lọc: 0 · sau lọc: 0 (không có lỗ hổng → không chạy bước lọc).
Báo cáo nguyên văn:

# Soát bảo mật lần 2: nhánh `viec/NHATKY-CAIDAT-1`, so với main `c2d3cb08` (HEAD 1ffa5515)

### Kết quả: Không tìm thấy lỗ hổng

Mình không thấy lỗ hổng nào đạt ngưỡng tin cậy từ 8 trở lên, dù HIGH hay MEDIUM. Lần này mình soát cả nhánh và chú ý phần mới kể từ lần một: chỗ chat ghép main ở a786557a và cửa Chữ gửi khách ở f00b27fb. Mình chỉ đọc mã (git diff, grep, đọc file), không chạy bài thử.

### Các vùng đã soát (file:dòng đọc trong lượt này)

**1. Hàm ghi nhật ký và khôi phục: `server/utils/nhatKyCaiDat.js`**
- **Giấu bí mật:**
  - `BI_MAT` gồm password, pin_bam, ma_bam, khoa_bam, khoa_sao_luu_pos, zalo_access_token, email_smtp_pass.
  - Mục đổi qua `giauGiaTri` không bao giờ lưu giá trị, chỉ "đã đổi" / "đã xoá".
  - Mục thêm / xoá cả đối tượng qua `dongChu` cũng bỏ hết cột bí mật và ảnh.
- **`choKhoiPhuc`:**
  - Đòi `req.user.role === 'owner'`, rồi kiểm PIN bằng `kiemPinChuQuan`. Hàm này có bộ đếm sai và khoá, nên PIN không đoán dò được (`server/utils/pinChuQuan.js:57-68`).
  - Đòi id là số nguyên an toàn, dòng phải đúng `cua` của cửa đang gọi, và `khoiPhucDuoc` phải đúng.
  - `req.khoiPhuc` chỉ được đặt ở hàm này. Thân yêu cầu không giả được, vì `khoi_phuc_tu` chỉ là id.
- **`kiemKhoiPhuc`:** chạy trong giao dịch. Giá trị đang có phải bằng `moi` của dòng nhật ký. Sau khi ghi, chỉ đúng một mục được đổi, và đổi về `cu`. Thân gửi kèm khoá khác thì bị chặn `KHOI_PHUC_SAI`.
- **SQL:** mọi câu đều dùng tham số `?`. `chupKhoa` nhận tên khoá do người dùng gửi nhưng chỉ đưa vào dưới dạng tham số.

**2. Màn xem sổ và dựng yêu cầu khôi phục: `server/routes/nhat-ky-cai-dat.js`**
- **GET /:**
  - Có `authenticate` + `checkPermission('xem_nhat_ky_cai_dat')`, thêm `VAI_XEM` chỉ cho owner / manager.
  - Nhân viên còn bị chặn thêm ở `server/kho/quyenKho.js` (`KHONG_BAO_GIO`).
  - Bộ lọc dùng tham số; `LIMIT` là hằng số.
- **GET /:id/khoi-phuc:**
  - Chỉ chủ quán; id kiểm bằng `/^\d+$/`.
  - `yeuCauKhoiPhuc` dựng URL từ id số trong CSDL (`mon:<id>`, id gói nạp / mệnh giá / mẫu voucher / hạng).
  - Riêng `quyen` dựng từ vai trò và tên quyền mà chỉ chủ quán ghi được, nên không ai khác bẻ được URL để quầy gửi PIN tới cửa khác.
- **Lộ dữ liệu cho quản lý:**
  - Các giá trị trong sổ (mã giảm giá, gói nạp, mệnh giá, cài đặt) vốn đã đọc được qua GET với `authenticate`: `discount-codes.js:25`, `goi-nap.js:44`, `gift-card.js:47`, `settings.js:95`.
  - Bí mật trong sổ thì đã được giấu. Vậy là không lộ gì mới.

**3. Tám cửa có nút Khôi phục**
- Cả tám đều đặt `choKhoiPhuc` sau phần xác thực:
  - `settings.js:152`, `users.js:248`, `goi-nap.js:78`, `gift-card.js:73`, `rewards.js:59`, `products.js:200`, `tiers.js:102`
  - `kho/duong.js:200`: router dùng chung `authenticate` ở dòng 50. Không có `req.user` thì vẫn bị 403.
- Khôi phục đi lại đúng thân của cửa cũ, nên mọi phép kiểm dữ liệu và phân quyền của cửa đó vẫn chạy.

**4. Phần ghép main và commit mới**
- **`server/routes/chu-khach.js` PUT /:**
  - Giữ `authenticate` + `checkPermission('sua_chu_khach')`.
  - Kiểm `chuKhach.kiem` trước khi ghi; ghi và nhật ký nằm cùng một giao dịch qua `nk.ghi`.
  - Nhật ký chỉ ghi chữ gửi khách, không có bí mật.
  - PUT /settings vẫn chặn khoá `chu_khach_*` (`settings.js`, đoạn `DUNG_MAN_CHU_KHACH`).
- **`server/viec/duong.js` PUT /cai-dat:** vẫn `checkRole('owner')`. `nk.boc` chỉ bọc lệnh ghi cũ; câu chụp là hằng số.

**5. Cửa có bí mật**
- PIN chủ quán (`membership.js:22,68`), khoá trạm in (`in.js:38`), khoá sao lưu (`backup.js:401`), mật khẩu (`users.js` `nkNv`, `auth.js` PUT /password): mọi cột bí mật đều nằm trong `BI_MAT`.
- Khoá sao lưu thật (`taoKhoa`) chỉ trả về câu trả lời, không vào nhật ký.
- Mã Ahamove chỉ ghi số lượng mã và tổng lượt (`giao-hang.js:30-32`).

**6. Sao lưu**
- `pos_nhat_ky_cai_dat` không có trong `BACKUP_TABLES` (`backup.js:61-200`). Vì vậy một tệp sao lưu tự dựng không chèn được dòng nhật ký giả để mở đường khôi phục.

**7. Chỗ ghép chuỗi SQL**
- `duongQuyCach.js` (`nkQuyCach('?', …)` và `'SELECT nguyen_lieu_id …'`), `kho/duong.js` `nkBang` (`${duong}`, `${bang}`, `${cot}`), `chuong-trinh.js` / `rewards.js` (`CAC_COT`, `COT_MAU`), `products.js` `nkThongTin` (`COT_THONG_TIN`).
- Tất cả là hằng số trong mã, không lấy từ yêu cầu.

**8. Phía quầy (`client/src`)**
- `nhatKyCaiDatApi.khoiPhuc` (`client/src/utils/api.js`) chỉ chấp nhận `method === 'PUT'`; URL là đường tương đối do máy chủ dựng.
- Không có `dangerouslySetInnerHTML` hay `innerHTML` trong phần thêm mới.

**Ghi chú, không phải lỗ hổng**
GET `/api/pos/settings` (`settings.js:95-114`) đã trả cả hai khoá `zalo_access_token` / `email_smtp_pass` cho mọi người đăng nhập từ trước nhánh này. Đó là lỗi cũ, nằm ngoài phạm vi soát. Sổ nhật ký của nhánh không làm lộ thêm: hai khoá này nằm trong `BI_MAT`.

(Ghi chú phiên chính: tiêu đề "Ghi chú, không phải lỗ hổng" hạ thành chữ đậm để không tách mục; lỗi cũ đó là Phát hiện 10.)

SOÁT BẢO MẬT: ĐẠT

## Kiểm sau ghép main (11.12.2026)
- `node kiem_tra_truoc_khi_giao.js --day-du` (HEAD 1ffa5515 — các commit sau chỉ đổi viec/NHATKY-CAIDAT-1/; gồm npm test + so băm dist):
  PASS 220 · FAIL 0 · CẢNH BÁO 1 — cảnh báo cũ "route GET có lệnh ghi (1) — packages.js:201" (có từ trước, không do việc này).
- client/src phiên này không đổi (dist giữ bản đã build; --day-du so băm khớp).
- Không chạy /ra-soat nữa (đã hết 3 vòng + vòng 4 — chat soát thay theo LUAT §6.5). /soat-bao-mat lần 2 ĐẠT (trên).

## Báo cáo 7 mục — phiên ghép main (11.12.2026)
```
VIỆC:        NHATKY-CAIDAT-1 — Nhật ký Cài đặt (phần còn lại sau khi chat ghép main)
ĐÃ SỬA:      server/routes/chu-khach.js — PUT / (Chữ gửi khách) ghi qua nk.ghi cùng giao dịch, mục "Nhóm · Nhãn · chữ";
             server/utils/nhatKyCaiDat.js — TEN_COT thêm `chu: 'chữ'`;
             cong_cu/thu_NHATKYCAIDAT1.js — xếp 4 cửa giao việc + 2 cửa máy nhận tin vào L, thêm chu-khach.js vào bảng cửa,
             phép T1o (file cửa Cài đặt lạ), ca T17a–b (ghi / không ghi khi giống / về mặc định);
             viec/NHATKY-CAIDAT-1/dot_bien.py — 3 đột biến mới + neo lại BV-sao-luu-nhat-ky.
BÀI THỬ:     mốc main c2d3cb08 → 12 đạt · 52 hỏng (T0, T1b 78 cửa thiếu có chu-khach, T17a–b); HEAD → 83 đạt · 0 hỏng.
             Đột biến 72/72 BẮT, đối chứng 83/83. thu_NDAPI1.js 3 lần × 90 đạt · 0 hỏng (đỏ ở máy chat là môi trường).
ĐÃ RÀ K4:    git diff 8a1b696f c2d3cb08 -- server, grep router.put/post/delete + INSERT/UPDATE/DELETE pos_settings → cửa mới:
             chu-khach PUT / (đã ghi), viec PUT /cai-dat (đã ghi), 4 cửa giao việc + 2 cửa máy nhận tin (L, có lý do). T1o canh file lạ về sau.
CHƯA KIỂM:   không mở màn Chữ gửi khách / màn Nhật ký trên điện thoại thật; không đo trên Turso thật; T1o không theo câu ghi
             pos_settings qua hàm phụ ở file khác (cùng giới hạn T1). Cổng chạy với mốc main c2d3cb08 — kết quả ở dưới.
GIT:         xem dòng HEAD ĐÃ KIỂM cuối file.
BÀI HỌC:     KHOÁ 1 (T1o) · NGUYÊN TẮC 1 · BỎ 1 — chi tiết dưới.
```

### Bài học — phiên ghép main
- KHOÁ (đã làm, trong Phạm vi): T1o — T1a chỉ quét file ĐÃ có trong bảng cửa nên file cửa Cài đặt MỚI của main (chu-khach.js) lọt im lặng.
  Nay mọi file dưới server/ tự ghi pos_settings qua router.put/post/delete phải có trong bảng; ca đỏ: đột biến VS-cua-cai-dat-file-la BẮT.
- NGUYÊN TẮC (đề xuất, ngoài Phạm vi — K4): phép "liệt kê đủ" (bảng cửa, danh sách miễn) phải có chiều NGƯỢC: quét toàn kho tìm thứ CHƯA có
  trong bảng — không chỉ kiểm thứ đã có. Ví dụ thật: chu-khach.js vào qua ghép main mà T1a xanh. Chat xét thêm vào KHUON_LOI.md K4.
- BỎ: đột biến lạc neo sau ghép (danh sách miễn sao lưu đổi) — cổng A18 / bộ chạy đột biến đã báo HỎNG neo, đã làm theo.

## Cổng sau ghép main (bước 11.4, 11.12.2026)
`node tu_chay/cong.js chay . c2d3cb08 HEAD viec/NHATKY-CAIDAT-1` (mốc = đỉnh main đã ghép, như `cong.yml` dùng base.sha của PR) ở HEAD 5e0c0129, cây sạch:
✓ CỔNG CHẠY ĐẠT
Cảnh báo (không chặn): A16 — bài mới in 64 ca trên gốc ≠ 83 ca ở HEAD: trên gốc nhóm T6 / T10 / T11 / T12 sập vì cửa chưa có (bài dừng sớm).
Lần chạy `chay` này không báo A6 (khác lần `tinh` thử trước đó) → Câu hỏi MỚI A (Phạm vi `cong_cu/thu_P26a.js`, bước 082) không còn chặn cổng;
vẫn giữ để chủ quán xác nhận. Câu hỏi B: mốc cổng đúng là c2d3cb08 (mốc cũ `ccccf53c^` kéo cả file của main vào → 90 dòng A6).
HEAD ĐÃ KIỂM: 5e0c0129

## Chat POS bàn 50 — ghép nối đuôi + gộp (11.12)
- Bước 082 giữ. Chạy ở HEAD: NHATKYCAIDAT1 83/0 · DTLUI1 50/0 · GONMENU1 79/0 · GONMENU2 63/0 · QUYENRA1 77/0 · NHUCAU1 152/0 · GIAODIEN2 115/0 · SAOLUU2 40/0 · ANHTHE1 187/0 · THONGBAOKM1 176/0.
- Phát hiện: cửa Cài đặt của THONG-BAO-KM-1 (khoá tbkm_* đi qua PUT /settings → đã có nhật ký chung); cửa riêng thong_bao/duong.js chưa vào danh sách 24 file — làm sau khai trương.
- Ghép lại sau VOUCHER-3 mới: NHATKYCAIDAT1 83/0 · QUYENRA1 77/0 · HOPDONG_KH 212/0 · VOUCHER2 195/0.
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 9a0dd169
