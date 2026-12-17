# KENH-1b — trạng thái

## Bước 1 — đối chiếu bản chụp (16.12.2026)
- Nhánh: `viec/KENH-1b`, cây sạch.
- `git fetch origin viec/KENH-1b` → HEAD `e87108b` · FETCH_HEAD `e87108b` (bằng nhau, không kéo).
- `git log --oneline -3`:
  ```
  e87108b PHIEU: KENH-1b — thêm mục sửa trước: I6/I21 đơn sàn, ô giá 28.000, tem số nội bộ, in 2 tờ, nhãn Sàn
  2c1f2df PHIEU: KENH-1b — báo cáo từng sàn + đối soát tiền sàn chuyển theo tuần
  2ed8ddb Merge pull request #235 from pos-tuquyduong/viec/ANH-O-2
  ```

## Bước 1 (làm tiếp — 17.12.2026)
- Nhánh `viec/KENH-1b`, cây sạch. Hook mở phiên đã kéo `cc73fba → 39a51ac` (chat ghép origin/main: KENH-1a #236 + BH-3 #237).
- `git fetch origin viec/KENH-1b` → HEAD `39a51ac` · FETCH_HEAD `39a51ac` (bằng nhau).
- `git log --oneline -3`:
  ```
  39a51ac GOP-KENH-1b: ghép origin/main (KENH-1a #236, BH-3 #237) cho máy làm tiếp
  06653ca Merge pull request #237 from pos-tuquyduong/viec/BH-3
  cc73fba KENH-1b: câu hỏi — nhánh chưa có code KENH-1a (#236), máy không ghép được main
  ```

## Bước 2–3 — đọc + kế hoạch (17.12.2026)
- Đã đọc: phiếu, `viec/KENH-1/ke_hoach.md` mục 2–3, 9; `viec/KENH-1/trang_thai.md` (soát vòng 1–3, vòng sửa 4, Q12, Phát hiện); code `server/kenh/*`,
  `server/utils/doiSoat.js`, `cong_cu/gia_lap/bat_bien.js`, `server/nang_cap/089_ban_kenh.js`, `server/routes/reports.js`, `backup.js`, `client/src/pages/BanHang/{kenh.js,GioKenh.jsx,ManKetThuc.jsx}`,
  `client/src/utils/{hoaDon.js,inPhieu.js,soLuong.js}`, `components/InvoicePreview.jsx`, `pages/TramIn/VeTrang.jsx`, `Reports.jsx`, `thu_gia_lap.js`, `thu_DOISOAT1.js`, `tu_chay/cau_hinh.json`.
- Chạy: `python3 viec/KENH-1/dot_bien.py VS-DOI-SOAT-SAN-AN-THE VS-DOI-SOAT-SAN-LUON-HIEN VS-SO-SACH-SAN-AN VS-SO-SACH-SAN-SAI-SO` → đối chứng XANH 97 · 0, BẮT 4 · SỐNG 0
  (mục K26d / K26e của phiếu đã xong ở 1a).
- Soát kế hoạch (agent phụ chỉ đọc, 17.12): 5 PHẢI SỬA + 5 NÊN SỬA — đã sửa vào `ke_hoach.md` (mục 12). Ba số dòng agent cho là lệch đã kiểm lại: kế hoạch đúng
  (`doiSoat.js:21`, H2 `thu_DOISOAT1.js:736`, `motLan` `kenh/duong.js:164`) — chỉ sửa `:20` → `:21`.
- Kế hoạch: `ke_hoach.md`. Phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** → commit, push, DỪNG.

## Bước 1 (làm tiếp — 17.12.2026, sau duyệt)
- Hook mở phiên kéo `7d4a775 → 55278a2`. `git fetch origin viec/KENH-1b` → HEAD `55278a2` · FETCH_HEAD `55278a2`.
- `git log --oneline -3`:
  ```
  55278a2 GOP-KENH-1b: ghép origin/main (#238)
  1373ac0 PHIEU: KENH-1b — chat duyệt kế hoạch (Q1 thêm 9 file Phạm vi, Q2–Q7 theo đề xuất)
  f90905e Merge pull request #238 from pos-tuquyduong/viec/KHO-2c
  ```
- Kế hoạch đã duyệt (phiếu mục "Chat POS bàn 51 duyệt kế hoạch 7d4a7759"). Làm tới hết, push, không gộp.

## Bước 4–7 — bài thử đỏ, vá, đột biến (17.12.2026)
- Bản mẫu trước (16e0b4e): `bash ban_mau_pos/chay_thu.sh` 326 → 337 đạt · 0 hỏng; thu_kenh.js gốc 51·13 → 64·0.
- Bài thử đỏ trên gốc 55278a2 (chi tiết `bang_chung_do.txt`): thu_gia_lap 188·19 · thu_DOISOAT1 138·2 · thu_KENH1b 15·77 (vòng sửa 1: 15·88).
- Vá: máy chủ 1cebe92 · quầy + dist ed72f80. Sau vá: thu_KENH1b 92·0 (vòng sửa 1: 103·0) · thu_gia_lap 207·0 · thu_DOISOAT1 140·0 · thu_KENH1a 97·0 (đối chứng 1a).
- Kho nông: thu_INCHU1 S1 đỏ vì commit gốc của bản chụp (432c437 không cha → `--name-only` ra 1905 file) — không phải lỗi code; `git fetch -q --unshallow origin viec/KENH-1b`
  (KHUNG-KEO-1) → S1 xanh (10 file).
- Đột biến `viec/KENH-1b/dot_bien.py`: đối chứng thu_KENH1b / thu_gia_lap / thu_DOISOAT1 XANH; **55/55 BẮT** (lần chạy đầu: đối chứng thu_gia_lap đỏ 9 ca C3 vì bản sao
  thiếu `kiem_tra_truoc_khi_giao.js` — chép thêm vào bản sao, chạy lại). Vòng sửa 1 thêm 5 → 60/60; vòng sửa 2 thêm 7 → chạy lại CẢ BỘ trên 3950db3: **TỔNG 67 đột biến · BẮT 67 · SỐNG 0 · HỎNG 0 · LẠC 0**.
  Tên: BV-I6-SAN-TRA · VS-I6-SAN-TRA-THAY-TONG · BV-I6-SAN-TRA-THAT · BV-I21 · VS-I21-BO-VE-TIEN · VS-I21-BO-SAN-TRA-BANG-TONG · VS-I21-BO-SDT · VS-I21-BO-VE-TONG ·
  VS-I21-BO-VE-VE · VS-I21-LECH-1D · VS-I21-QUAY-SAN-TRA · VS-I21-BO-SAN-HUY · VS-I21-BO-HOAN-VI · VS-I21-BO-HOAN-TM · VS-KHOA-I21-TOAN-SO · BV-SO-DONG ·
  VS-SO-DONG-PHAY-LE · VS-SO-DONG-LOC-HET · BV-SO-NOI-BO · VS-SO-NOI-BO-MOI-DON · BV-SO-NOI-BO-VE · BV-HAI-TO · VS-HAI-TO-CHI-KHI-KHONG-TRUYEN · VS-HAI-TO-MOI-DON ·
  VS-MKT-TAB-LUU-THEO-SOTO · BV-MKT-AN-CHIP · BV-NHAN-SAN · BV-NHAN-SAN-KENH · VS-LECH-GE · VS-LECH-KHONG-ABS · VS-BAO-CAO-367 · BV-BAO-CAO-TRAN ·
  VS-THANG-THEO-NGAY-CHUYEN · VS-THANG-LECH-TRIET-TIEU · VS-TUAN-BAT-DAU-CN · VS-HUY-VAO-TIEN · VS-THU-VAO-HUY · VS-THU-THEO-CHUOI-CU · VS-BAO-CAO-KHONG-QUYEN ·
  VS-CHUYEN-UPDATE · VS-CHUYEN-DONG-DAU · VS-MA-GUI-KHONG-BAT-BUOC · BV-MA-GUI · VS-TUAN-TU-KHONG-THU-HAI · BV-TUAN-TUONG-LAI · BV-QUYEN-DOI-SOAT · BV-KHOA-CHUYEN ·
  BV-SAO-LUU-CHUYEN-KHONG-KHOI-PHUC · BV-DS-TUAN-SAN · VS-DS-TUAN-KHONG-LECH · VS-DS-TUAN-CHI-KENH-CO-DON · BV-DS-TUAN-MAN · VS-DS-TUAN-MAN-LECH-KHONG-DAU ·
  BV-TAB-KENH · BV-THE-SAN-DAILY · (vòng 1) BV-GIA-RIENG-DAU-NGAN · VS-GIA-RIENG-SAI-LA-BO · VS-GIA-RIENG-NHAN-0 · BV-CDK-GIA-RIENG · BV-XOA-TK-CHUYEN ·
  (vòng 2) VS-CDK-GIA-PARSEINT · VS-I21-BO-CK · VS-I21-BO-VI · VS-I21-BO-VI-ME · VS-MKT-CHI-THEO-ORDER · VS-DON-THU-XOA-CHUYEN · VS-MA-LOI-SO-TIEN-RIENG.

## Soát độc lập — vòng 1 (agent general-purpose, báo cáo nguyên văn)
```
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
1. client/src/pages/Kenh/CaiDatKenh.jsx:60-62 — ô "Giá riêng" (luuRieng) đọc ô bằng Number(s); ô là ô chữ (inputMode="numeric", dòng 128):
   gõ "28.000" → Number = 28, là số nguyên > 0 nên được nhận; máy chủ (server/kenh/duong.js:125) chỉ đòi số nguyên > 0 → giá riêng thành 28đ
   (sau PIN chủ quán), mọi đơn sàn của món đó bán 28đ. Thư mục trong Phạm vi; kế hoạch §6 chỉ rà GioKenh + kenh.js. Đề xuất: dùng chung soDong,
   thêm ca "28.000" + đột biến — K4 (đường song song, đụng tiền)
2. client/src/pages/Kenh/BaoCaoKenh.jsx:4 — chú thích "một hàm đọc tiền cho mọi ô của kênh" sai (lỗi 1 chứng minh) — K1
3. kiem_tra_truoc_khi_giao.js — kế hoạch §10 "kiem_tra (đăng ký bài) 1", file trong Phạm vi nhưng không đổi; grep "KENH1" = 0 → sau gộp không bộ kiểm
   nào canh soDong / 2 tờ / số nội bộ / báo cáo kênh / sổ chuyển (thu_KENH1a cũng chưa có — từ trước) — K6, lệch kế hoạch
4. client/src/utils/inPhieu.js:124-126 — chú thích KENH-1b + const soNoiBo chèn giữa chú thích KENH-1a của oSoDon và oSoDon — K1 (nhẹ)
5. client/src/pages/Kenh/BaoCaoKenh.jsx:130 — "Lệch = sàn đã chuyển − dự kiến về" mâu thuẫn số ở chế độ tháng (Dự kiến về theo ngày tạo đơn trong tháng;
   đã chuyển / lệch theo các tuần BẮT ĐẦU trong tháng — B22: về 149.330, đã chuyển 105.620, lệch 0) — K1 (nhẹ)
6. client/src/pages/Kenh/BaoCaoKenh.jsx:37 — kenhApi.dsBat().then(...).catch(() => {}) nuốt lỗi im lặng — K4 bổ sung 12–14.11 (nhẹ)
7. server/utils/xoaTaiKhoan.js:66-72 — CHU_TU_DO có pos_doi_soat_ghi: ['ghi_chu']; bảng mới pos_kenh_chuyen.ghi_chu chưa có — K4 (nhẹ)
NGHI NGỜ:
- "Dự kiến về của tuần" tính 3 nơi bằng 3 đoạn code (kenh/tinh.js:246-253 veTuan · kenh/duong.js:192-193 lần ghi · doiSoat.js tongHop don_san). Hôm nay khớp
  (đơn thử luôn cancelled → lọc la_thu thừa). Chú thích "một hàm" ở tinh.js:217 chỉ đúng cho lechSan — khuôn BAN-HANG-1 "hai biểu thức sẽ lệch nhau".
- Mã lỗi mới không đồng bộ (LUAT §2): SO_TIEN_SAI / BAO_CAO_SAI vs sổ két DOI_SOAT_SO_TIEN_SAI / DOI_SOAT_KY_SAI (doiSoat.js:554,120).
- Không ghi được số chuyển cho tuần không có dòng: BaoCaoKenh chỉ có ô trên dòng đã có; kênh không đơn + chưa có số chuyển → không dòng → không nhập được
  (máy chủ vẫn nhận — B24b; kế hoạch §7.6 coi là luồng hợp lệ).
- Dọn dữ liệu thử: donThu.js xoá đơn sàn thử nhưng giữ dòng pos_kenh_chuyen của tuần → "về 0, lệch +X, đỏ" nếu đã ghi số cho tuần chỉ có đơn thử.
- Bản in dự phòng 1 tờ (InvoicePrint.jsx khi GET /hoa-don lỗi) không qua danhSachTo — chú thích hoaDon.js:315 "mọi đường in … qua hàm này" nói quá
  (kế hoạch đã ghi ở Rủi ro).
- I21 không mốc áp dụng (AP_DUNG_TU.I21 = null, doiSoat.js:56) dựa trên "chưa đơn sàn nào trên quầy thật" — không kiểm được Turso từ đây.
ĐÃ ĐỌC + CHẠY LẠI — KHÔNG LỖI: K3 (thu_KENH1b 92·0, gốc 15·77; B26 kiểm VẮNG MẶT UPDATE/DELETE; thu_DOISOAT1 140·0 · thu_DOISOATNHANH 39·0 · thu_KENH1a 97·0 ·
  chay_thu.sh 337·0 · npm test PASS 228 · FAIL 0 · CẢNH BÁO 2) · K5 (I21 trên "Sàn huỷ" thật — orders.js:1842-1866, tienDaTra.js:44-60 → 0, không dòng hoàn;
  B19, B16a, Q3 qua) · đường tiền (máy chủ tự tính du_kien_ve / lech, danh sách trắng, motLan bắt buộc ma_gui, docKenh sau tra mã duong.js:189, getNow,
  soNguyenKhongAm + TRAN_KET, sao lưu + không khôi phục, 090 chỉ thêm, trạm in nhận kenh qua hangDoiIn.duLieuVe :236) · P1 (index.html → index-D4ZaYsnp.js
  có chuỗi mới).
NGHIỆM THU: 6/6 mục có bằng chứng (NT1 B1 B1b B26 B2 B3 B3b · NT2 B4 B4b B5 B6 B7 B8 B8b–d QU1 · NT3 B9–B13 · NT4 B20–B24 · NT5 U1–U3 · NT6 D1–D5);
  Sửa trước 6/6 (I6/I21 G* S1–S3 C4 · 089 S4 · ô giá Q1–Q13 · tem P1–P4 · 2 tờ T1–T5 · nhãn N1 N1b N2 · K26d/e xong từ 1a, duyệt Q5).
  Mục "Ca thử" 6/7 — thiếu "Đột biến mỗi vế" (dot_bien.py đang chạy).
CHƯA SOÁT ĐƯỢC: kết quả dot_bien.py · --day-du + cong.js chay · nội dung 2 CẢNH BÁO npm test · thu_gia_lap (không chạy lại) · dữ liệu Turso thật (I21 mốc null) ·
  soát bảo mật (phiếu "Soát bảo mật: có") · trang_thai chưa ghi kết quả bài thử / cổng · thử tay điện thoại.
BÀI HỌC: KHOÁ — phép tĩnh trong kiem_tra cấm Number( đọc thẳng ô tiền gõ tay trong client/src/pages/Kenh/** và pages/BanHang/{GioKenh.jsx,kenh.js};
  NGUYÊN TẮC (K4) — sửa "ô tiền đọc sai định dạng" thì grep MỌI Number( trên giá trị ô nhập cả thư mục tính năng (kể cả màn Cài đặt có PIN);
  NGUYÊN TẮC (K6) — kế hoạch ghi "đăng ký bài" thì báo cáo trích dòng chayBaiThat đã thêm.
```

## Vòng sửa 1 (17.12.2026)
- Lỗi 1: `client/src/pages/BanHang/kenh.js` thêm `docGiaRieng` (đọc bằng `soDong`; trống → bỏ giá riêng; sai / 0 → lỗi, KHÔNG coi ô sai là "bỏ giá riêng");
  `CaiDatKenh.jsx` luuRieng gọi nó. Ca Q14–Q14i + Q15 (đỏ trên gốc), đột biến BV-GIA-RIENG-DAU-NGAN · VS-GIA-RIENG-SAI-LA-BO · VS-GIA-RIENG-NHAN-0 · BV-CDK-GIA-RIENG BẮT.
  K4: grep `Number(` trong `client/src/pages/Kenh/*.jsx`, `GioKenh.jsx`, `HangKenh.jsx` → 5 chỗ: `vnd` ×3 (hiển thị), `veChu` / `raPn` (ô %, dấu phẩy là phần lẻ — đúng), `thu_tu`, và chỗ lỗi 1 → hết.
- Lỗi 2, 4, 5: sửa chú thích / lời trên màn (tháng: giải thích "Dự kiến về" theo ngày tạo, "Đã chuyển / Lệch" theo tuần bắt đầu trong tháng).
- Lỗi 3: `kiem_tra_truoc_khi_giao.js` thêm `chayBaiThat('cong_cu/thu_KENH1b.js', MT_SACH);` (MT_SACH vì Đối soát nạp bất biến giả lập). thu_KENH1a chưa đăng ký — việc của 1a, ghi Phát hiện.
- Lỗi 6: `.catch((e) => baoLoiTu('tải danh sách kênh', e))`.
- Lỗi 7: `xoaTaiKhoan.js` CHU_TU_DO thêm `pos_kenh_chuyen: ['ghi_chu']`; ca B3c (đỏ gốc), đột biến BV-XOA-TK-CHUYEN BẮT.
- Nghi ngờ: ghi ở `## Phát hiện` (cuối file, cùng commit với vòng sửa 2 — vòng 2 bắt lời hứa này chưa có mục).

## Soát độc lập — vòng 2 (agent general-purpose, báo cáo nguyên văn)
```
KHÔNG ĐẠT — chỉ còn lỗi NHẸ. Không thấy lỗi tiền, điểm, ví hay bảo mật trong code chạy thật. Vòng sửa 1 đã sửa đủ 7 lỗi của vòng 1 và không sinh
lỗi chạy mới. Còn hai chỗ bài thử canh chưa đủ chặt trên đường tiền, và lời trong trang_thai hứa "ghi ở Phát hiện" nhưng mục đó chưa có.
LỖI TÌM ĐƯỢC:
1. cong_cu/thu_KENH1b.js:236-239 (Q15) — chỉ dò chuỗi; không khoá giá trị gửi ở kenhApi.giaRieng(kenh.id, { product_id: p.id, gia, pin }) (CaiDatKenh.jsx:64).
   Đổi gia thành parseInt(rieng[p.id], 10) thì Q15 vẫn ĐẠT ("28.000" lại thành 28đ). BV-CDK-GIA-RIENG chỉ đưa lại mẫu Number( cũ — K3 (marker suông,
   đường tiền) — NHẸ (code hiện đúng).
2. cong_cu/thu_gia_lap.js:711-713 — vế (a) I21 ([r.tm, r.ck, r.vi, r.vi_me, r.no].some) chỉ có ca tiền mặt 1đ và nợ 1đ; không ca CK / ví / ví mẹ →
   đột biến bỏ một cột SỐNG (I6 ±1đ không đỡ). Trái K3 bổ sung 11.11 "đột biến cho TỪNG vế" — NHẸ. (Suy từ danh sách ca, chưa chạy đột biến.)
3. viec/KENH-1b/trang_thai.md:106, :109 — hứa "ghi Phát hiện" nhưng không có mục ## Phát hiện; Bước 4–7 / báo cáo soát / Vòng sửa 1 CHƯA commit
   (9 commit chưa push) — K1/K6 — NHẸ.
4. server/kenh/duLieu.js (chú thích ghiChuyen "sổ chỉ thêm — không có hàm sửa / xoá") + thu_KENH1b.js:332-338 (B26): vòng sửa 1 đưa pos_kenh_chuyen
   vào CHU_TU_DO → cauChu (xoaTaiKhoan.js:147) chạy UPDATE pos_kenh_chuyen SET ghi_chu = REPLACE(...) bằng tên bảng động, B26 không thấy. Hành vi chấp
   nhận được (chỉ chữ) nhưng chú thích + B26 khẳng định sai, chưa ghi giới hạn "không theo SQL động" (TU-CHAY-6) — K1/K4 — NHẸ.
5. Hai vị từ "đơn sàn luôn 2 tờ": ManKetThuc.jsx:31 order.kenh · hoaDon.js:317 hd.kenh. ordersApi.get lỗi → BanHangMoi.jsx:277-278 lấy dong không
   kenh → màn hiện chip "1 tờ", nút "(1 tờ)", ẩn tab Tờ lưu, trong khi danhSachTo vẫn in 2 tờ — K4 (BAN-HANG-1) — NHẸ, đường hỏng.
6. "Dự kiến về của tuần" 3 chỗ 3 biểu thức (kenh/tinh.js veTuan · kenh/duong.js:253-254 · doiSoat.js:206-210 don_san chỉ lọc completed). Hôm nay
   cùng số (đơn thử luôn cancelled) nhưng trái LUAT §2 "một quy tắc — một hàm"; vòng sửa 1 hứa ghi Phát hiện mà chưa — K4 — NHẸ.
7. Mã lỗi chưa đồng bộ: kenh/duong.js SO_TIEN_SAI vs doiSoat.js:554 DOI_SOAT_SO_TIEN_SAI cùng tình huống — NHẸ.
8. client/src/pages/Kenh/BaoCaoKenh.jsx:130 kq?.lech_to_do ?? 1000 — số cứng trùng LECH_TO_DO — NHẸ.
NGHI NGỜ:
- Dọn dữ liệu thử theo ngày (donThu.js, /api/pos/don-thu index.js:145): xoá đơn trước ngày X kể cả đơn sàn thật + pos_don_kenh (BANG_THEO_DON :41)
  nhưng giữ pos_kenh_chuyen → tuần đã ghi thành "về 0, lệch +X, ĐỎ"; két có giữ đơn (ngayKet :221), sổ sàn chuyển không.
- hoaDon.js:315-316 "mọi đường in … qua hàm này" — bản in dự phòng (InvoicePrint.jsx:570) 1 tờ; câu chú thích nói quá (K1).
- tuan_tu = "tuần của đơn" — màn không nói rõ; kế hoạch §7.6 (B24b "tiền về muộn") ngầm hiểu "tuần tiền về"; màn không có ô cho tuần không dòng.
- CaiDatKenh.jsx:41 productsApi.list()...catch(() => {}) nuốt lỗi (từ 1a, file KENH-1b có sửa).
- Thanh tab Reports.jsx 6 nút display:flex không wrap — có thể tràn 390px. Chưa đo.
ĐÃ ĐỌC + CHẠY LẠI — KHÔNG LỖI: thu_KENH1b 103·0 · thu_gia_lap 207·0 · thu_DOISOAT1 140·0 (chạy lại); BV-CDK-GIA-RIENG BẮT; vòng sửa 1 đủ 7 lỗi
  (kenh.js:22-26, CaiDatKenh.jsx:60-61, BaoCaoKenh.jsx:4/:37/:130, inPhieu.js:123-126, kiem_tra:1108, xoaTaiKhoan.js:73); K4 Number( hết; K5 (Q14c, Q14d/e,
  I21 COALESCE + DEFAULT 0, san_huy chỉ đơn sàn orders.js:1915, B19, tuần hiện tại, số 0); đường tiền (máy chủ tự tính, danh sách trắng, motLan bắt buộc
  ma_gui chongTrung.js:47-52, ghiTien giữ mã api.js:273-287, chỉ INSERT, getNow, TRAN_KET, lechSan một hàm); đường in trạm (VeTrang.jsx:53, :58),
  GET /orders/:id gắn kenh (orders.js:192, donQuay.js:55), sao lưu (backup.js:87, :255); P1 index-f4SM9FBT.js có chuỗi mới.
NGHIỆM THU: 19/19 (Sửa trước 6/6 · Nghiệm thu 6/6 · Ca thử 7/7 — "đột biến mỗi vế" còn hở ở I21 (a) và Q15). Ngoài nghiệm thu: soát bảo mật chưa có.
CHƯA SOÁT ĐƯỢC: npm test / --day-du / cong.js chay · 59 đột biến còn lại · đột biến I21 (a) CK/ví/ví mẹ · /soat-bao-mat · Turso thật · tem 7pt trên
  máy in thật · tab Báo cáo + bảng 14 cột trên điện thoại · thời gian thu_KENH1b trong bộ kiểm · chay_thu.sh.
BÀI HỌC: KHOÁ — bài thử ô tiền gõ tay khoá GIÁ TRỊ gửi lên API (vẽ màn / tách hàm dựng thân thuần) hoặc phép tĩnh cấm Number( / parseInt / parseFloat /
  + một ngôi trên state ô nhập ở pages/Kenh/** và BanHang/{GioKenh,kenh}. NGUYÊN TẮC (K3) — bất biến "các cột X1…Xn đều = 0" mỗi cột một ca.
  NGUYÊN TẮC (K1/K6) — trang_thai viết "ghi ở ## <mục>" thì mục đó có trong CÙNG commit. NGUYÊN TẮC (K4) — đưa bảng "chỉ thêm" vào danh sách SQL động
  thì sửa luôn phép quét "không UPDATE / DELETE" và chú thích "chỉ thêm".
```

## Vòng sửa 2 (17.12.2026)
- Lỗi 1: Q15 khoá giá trị gửi — `gia` gán ĐÚNG MỘT LẦN từ `docGiaRieng(rieng[p.id])`, lời gọi `kenhApi.giaRieng(kenh.id, { product_id: p.id, gia, pin })`
  nguyên dạng, không `gia =` / `gia:` khác, không Number( / parseInt / parseFloat / + một ngôi. Đột biến VS-CDK-GIA-PARSEINT (đúng ví dụ của người soát) BẮT.
- Lỗi 2: thu_gia_lap thêm 3 ca I21 (a) CK / ví / ví mẹ 1đ (so BẰNG cả câu); VS-I21-BO-CK · VS-I21-BO-VI · VS-I21-BO-VI-ME BẮT.
- Lỗi 3: mục `## Phát hiện` dưới đây; trang_thai commit cùng vòng sửa 2 (vòng 1 đã commit + push 7d230f4).
- Lỗi 4: chú thích ghiChuyen ghi rõ ngoại lệ (xoá tài khoản thay SĐT trong ghi_chu); bài thử ghi giới hạn "B26 không theo SQL động" và thêm B26b khoá NƠI
  tên bảng xuất hiện (4 file, xoaTaiKhoan đúng một lần đúng cột ghi_chu). VS-DON-THU-XOA-CHUYEN (đưa bảng vào BANG_THEO_DON của donThu) BẮT.
- Lỗi 5: ManKetThuc một vị từ `laDonSan = !!(hd?.kenh || order.kenh)` cho chip / tab / nút / bản in (gồm vị từ của danhSachTo). Ca T6 (đơn thiếu kenh,
  hoá đơn có kenh) đỏ trên gốc; VS-MKT-CHI-THEO-ORDER (vị từ cũ) BẮT.
- Lỗi 6: `kenh/tinh.js` `vaoTien(d)` — một vị từ cho gomBaoCao và POST /kenh/doi-soat. doiSoat.js tongHop `don_san` (SQL của KENH-1a) → Phát hiện.
- Lỗi 7: POST /kenh/doi-soat trả `DOI_SOAT_SO_TIEN_SAI` (cùng mã sổ két); ca B16 đổi theo (đỏ gốc); VS-MA-LOI-SO-TIEN-RIENG BẮT.
- Lỗi 8: lời dưới bảng chỉ vẽ khi có kq, dùng `kq.lech_to_do` (máy chủ) — không số cứng.
- Nghi ngờ đã sửa luôn (nhẹ, trong Phạm vi): chú thích hoaDon.js ghi rõ bản in dự phòng không qua danhSachTo; CaiDatKenh productsApi `.catch` báo lỗi.
- Bài thử: thu_KENH1b gốc 15·90 → head 105·0 · thu_gia_lap gốc 188·22 → head 210·0 (`bang_chung_do.txt` mục 7).

## Soát độc lập — vòng 3 (agent general-purpose, báo cáo nguyên văn)
KHÔNG ĐẠT. Chỉ còn lỗi NHẸ: code đang chạy không sai tiền, điểm, ví hay bảo mật. Vòng sửa 2 đã sửa đúng 8/8 lỗi của vòng 2 ở mặt code. Nhưng 2 chỗ vừa sửa vẫn chưa có bài thử canh đủ: mình tự cài đột biến thì chúng SỐNG. Ngoài ra còn 1 đường song song sót ở ManKetThuc và 1 khẳng định "duy nhất" chưa đúng. Theo LUAT §6.5, lần soát cuối chỉ còn lỗi NHẸ thì làm vòng sửa 4 ngay trong phiếu.

```
KHÔNG ĐẠT — chỉ còn lỗi NHẸ (không có lỗi tiền / điểm / ví / bảo mật trong code chạy thật)

LỖI TÌM ĐƯỢC:
1. server/kenh/duong.js:256 (.filter(tinh.vaoTien)) + cong_cu/thu_KENH1b.js:360-381: vị từ "đơn vào tiền" của POST /kenh/doi-soat (lỗi 6 vòng 2 vừa gom) KHÔNG có ca nào canh.
   Chỉ ShopeeFood (SF) có ca so du_kien_ve / lech trả về từ POST: ca B12, tuần 07.12, so_huy 0. Các lần ghi GrabFood (GF) ở dòng 360-361 (tuần có 1 đơn "Sàn huỷ")
   không so du_kien_ve. Mình chạy đột biến tự cài (bản sao trong scratchpad, qua hàm `chay` của dot_bien.py):
     X-POST-VE-GOM-HUY  .filter(tinh.vaoTien) → .filter((d) => !Number(d.la_thu))   → SỐNG (thu_KENH1b xanh trọn)
     X-POST-VE-MOI-DON  .filter(tinh.vaoTien) → .filter(() => true)                  → SỐNG
   Hậu quả nếu có người sửa lệch: thông báo sau khi bấm Lưu báo sai "lệch / đỏ". Sổ không sai, vì báo cáo và Đối soát tự tính lại.
   Trái K3 (đột biến cho TỪNG vế, bổ sung 11.11) và lời "một vị từ cho gomBaoCao và POST" (tinh.js:56-57). — K3 — NHẸ (đường tiền, chỉ hiển thị; code hiện đúng).
   Đề xuất: ca so x.du_kien_ve của lần ghi GF tuần 07.12 = 83.765 (tuần có đơn huỷ) + đột biến VS-POST-VE-GOM-HUY.
2. cong_cu/thu_KENH1b.js:238-242 (Q15): vẫn là phép dò mã nguồn, chỉ soi thân luuRieng, không khoá hàm docGiaRieng được gọi là hàm nào. Đột biến tự cài X-Q15-BONG:
   bỏ docGiaRieng khỏi dòng import (CaiDatKenh.jsx:12), khai báo một hàm cùng tên ngay trong file, trả { gia: Number(v) } (tức "28.000" → 28đ) → SỐNG.
   Lỗ khác: luuRieng có thêm lời gọi kenhApi.giaRieng thứ hai thì Q15 vẫn đạt, vì Q15 chỉ dò "có một lời gọi đúng dạng". — K3 — NHẸ (đường giá riêng; code hiện đúng).
   Đề xuất: khoá thêm dòng import từ '../BanHang/kenh' và đếm kenhApi.giaRieng( đúng 1 lần trong file. Hoặc vẽ màn rồi bắt lời gọi API.
3. client/src/pages/BanHang/ManKetThuc.jsx:49 — tiêu đề vẫn đọc `order.kenh` thay vì laDonSan (:33). Ở đường đọc đơn lỗi (BanHangMoi.jsx:278-279, dòng giỏ không có kenh), màn đơn sàn hiện
   "Đã thanh toán · đơn #GF0001" thay vì "Đã ghi đơn <kênh>". Thấy tận mắt trong HTML của ca T6 (mình chạy trên cây gốc; bản HEAD cũng giữ y dòng tiêu đề này).
   Chỗ này sót khỏi "MỘT vị từ" của lỗi 5. Tiêu đề nên dùng hd?.kenh?.ten || order.kenh?.ten. — K4 (BAN-HANG-1) — NHẸ.
4. server/kenh/duLieu.js:145 ("ngoại lệ duy nhất: xoá tài khoản…") + cong_cu/thu_KENH1b.js:347-356 (B26b "không danh sách SQL động nào khác"): khẳng định chưa đúng.
   server/utils/chuanHoaGio.js:48-49 lấy MỌI bảng từ sqlite_master (có pos_kenh_chuyen) rồi chạy UPDATE ở dòng :69 lên các cột TEXT
   (ghi_chu, luc, tuan_tu) có giá trị dạng giờ đuôi Z. Đường này chạy khi khôi phục bản sao lưu cũ (khoiPhuc.js:75).
   Thực tế không đụng so_tien (INTEGER), và luc ghi bằng getNow nên không có đuôi Z. B26b dò theo tên bảng nên không bao giờ thấy đường lấy theo sqlite_master,
   và cũng không thấy tên ghép chuỗi ('pos_kenh_' + 'chuyen'). — K1 / K4 (TU-CHAY-6: ghi giới hạn của phép quét) — NHẸ. Sửa: thêm chuanHoaGio vào chú thích và vào lời giới hạn của B26b.
5. client/src/pages/Kenh/BaoCaoKenh.jsx:130 (lỗi 8 vòng 2): `vnd(kq.lech_to_do)` không có ca canh. Đột biến X-BAOCAO-LECH-CUNG (đổi về vnd(1000)) → SỐNG. Code hiện đúng. — K3 — NHẸ (chỉ chữ giải thích).

NGHI NGỜ:
- Dự kiến về của tuần vẫn tính ở 2 chỗ với 2 biểu thức: tinh.vaoTien (JS) và tongHop don_san (doiSoat.js:212-216, SQL KENH-1a, chỉ lọc completed). Đã ghi Phát hiện. Hôm nay khớp nhau là nhờ
  đơn thử luôn ở trạng thái cancelled (danhDauThu.js:3,13).
- AP_DUNG_TU.I21 = null (doiSoat.js:56) dựa trên "chưa có đơn sàn nào trên quầy thật". Không kiểm được Turso từ đây.
- B26b ở cây gốc đỏ vì lý do tầm thường (coTen = []). Trên code vòng sửa 1 nó sẽ xanh: đây là KHOÁ chặn hồi quy, không phải ca đỏ-trước-vá. Đột biến VS-DON-THU-XOA-CHUYEN chứng minh nó bắt được.

ĐÃ ĐỌC + CHẠY LẠI — KHÔNG LỖI:
- Lỗi 1-8 vòng 2, code:
  · CaiDatKenh.jsx:59-65: gia lấy từ docGiaRieng, gửi nguyên giá trị; :42 .catch báo lỗi.
  · thu_gia_lap.js:718-721: 3 ca I21 (a), so BẰNG cả câu.
  · trang_thai có ## Phát hiện (commit 6a8e210).
  · duLieu.js:145-146 + B26b.
  · ManKetThuc.jsx:31-34, :64, :76, :81, :87.
  · tinh.js:57 + duong.js:256.
  · duong.js:235 DOI_SOAT_SO_TIEN_SAI, cùng mã doiSoat.js:554.
  · BaoCaoKenh.jsx:130.
- K5: grep "SO_TIEN_SAI" trong client/src + server → chỉ còn 2 chỗ mã mới, không màn nào đọc mã cũ. laDonSan đọc hd?.kenh: khối kenh chỉ có ở đơn sàn (routes/hoaDon.js:128,160), nên đơn quầy giữ y hành vi (ca T5).
- hoaDon.js:315-316: chú thích "bản in dự phòng 1 tờ" đúng — InvoicePrint.jsx:565-575 vẽ đúng một InvoicePreview khi cacTo là null.
- Đường tiền:
  · máy chủ tự tính du_kien_ve / lech;
  · danh sách trắng KHOA_CHUYEN;
  · ma_gui bắt buộc + motLan;
  · chỉ INSERT;
  · getNow; TRAN_KET;
  · kênh phải tồn tại (kiểm trong giao dịch);
  · quyền view_reports, giống reports.js:413;
  · client gửi qua api.ghiTien (api.js:444).
- Chạy lại:
  · thu_KENH1b HEAD 105·0; cây gốc 15·90 (đỏ đúng ở Q15, T6, B26b, B16).
  · Đột biến chạy từng tên: VS-MKT-CHI-THEO-ORDER · VS-I21-BO-VI-ME · VS-DON-THU-XOA-CHUYEN · VS-CDK-GIA-PARSEINT · VS-MA-LOI-SO-TIEN-RIENG → 5/5 BẮT, đối chứng XANH.
- P1: index.html → assets/index-CpzsOeZr.js. Bundle có "tải danh sách món" (vòng 2) và "Sàn chuyển về (tuần)". Commit cuối của client/src và client/dist cùng là 3950db3.

NGHIỆM THU:    19/19 mục có bằng chứng
  · Sửa trước 6/6: S1-S4, Q1-Q15, P1-P4, T1-T6, N1-N2, K26d/e từ 1a.
  · Nghiệm thu 6/6: B1/B1b, B4-B8, B9-B17, NT4 = B20-B24/B22 tháng vắt, U1-U4, D1-D5.
  · Ca thử 7/7: 2 kênh × 2 tuần, ghi 2 lần B2, trùng ma_gui B9/B10, 1.000/1.001 B12, tháng vắt B22, 403 QU1/QU2, đột biến.
  · Riêng "đột biến mỗi vế" còn hở: lỗi 1, 2, 5 có 4 đột biến tự cài SỐNG.

CHƯA SOÁT ĐƯỢC:
- Không chạy lại 62 đột biến còn lại, thu_gia_lap đủ bộ, thu_DOISOAT1, thu_KENH1a, chay_thu.sh.
- Không chạy --day-du / cong.js chay (theo dặn) → chưa tự so băm dist với src.
- Dữ liệu Turso thật (I21 mốc null).
- Tem 7pt trên máy in thật; bảng 14 cột và thanh 6 tab trên điện thoại 390px.
- Chưa dựng đột biến cho đường chuanHoaGio (lỗi 4) — chỉ suy từ code.

BÀI HỌC:
- KHOÁ: gom N chỗ về MỘT vị từ thì mỗi CHỖ GỌI phải có một ca với dữ liệu làm hai vị từ khác nhau ra khác số (ở đây: tuần có đơn huỷ cho POST /kenh/doi-soat), kèm đột biến thay vị từ ở chỗ gọi đó (K4 "mỗi chỗ gọi là chỗ vá riêng").
- NGUYÊN TẮC (K3): phép dò mã nguồn cho lời gọi hàm phải khoá cả NGUỒN của hàm (dòng import) và SỐ lời gọi, không chỉ "có một lời gọi đúng dạng".
- NGUYÊN TẮC (K1/K4): khẳng định "duy nhất / không có SQL động nào khác" về một bảng phải grep cả các đường lấy danh sách bảng theo sqlite_master (chuanHoaGio, khôi phục), không chỉ grep tên bảng.
- NGUYÊN TẮC (K4): sửa "MỘT vị từ" cho một màn thì grep MỌI chỗ đọc vị từ cũ trong file (ManKetThuc.jsx:49, tiêu đề).
```

## Vòng sửa 4 (17.12.2026 — LUAT §6.5: lần soát cuối chỉ còn lỗi NHẸ → sửa luôn, không gọi soát nữa)
- Lỗi 1: ca B2b — hai lần ghi GF tuần 07.12 (tuần có 1 đơn "Sàn huỷ" + 1 đơn thử) so `du_kien_ve` 83.765 (= B4, số tay G1 + G2) và lệch −3.765 đỏ / 0 không đỏ
  mà POST trả về. VS-POST-VE-GOM-HUY · VS-POST-VE-MOI-DON (hai đột biến người soát dựng) BẮT.
- Lỗi 2: ca Q15b — `docGiaRieng` đúng một tên trong dòng `import { … } from '../BanHang/kenh';`, xuất hiện đúng 2 lần trong file (import + gọi), `kenhApi.giaRieng(`
  đúng 1 lần. VS-CDK-GIA-BONG (hàm cùng tên trong file trả Number) · VS-CDK-GOI-HAI (lời gọi thứ hai) BẮT.
- Lỗi 3: `ManKetThuc.jsx` tiêu đề dùng `laDonSan` + `tenSan = hd?.kenh?.ten || order.kenh?.ten` (cùng nguồn với vị từ). grep `order.kenh` trong file → 2 chỗ (vị từ, tên),
  không còn chỗ đọc riêng. Ca T6b (so đúng thẻ <h2>) đỏ trên HEAD chưa vá; VS-MKT-TIEU-DE-ORDER · VS-MKT-TEN-SAN-CHI-ORDER BẮT. Lần đầu T6b dò cả màn tìm
  "Đã thanh toán" → đỏ oan sau vá vì hoá đơn sàn có dòng thật "Đã thanh toán qua GrabFood" (`hoaDon.js:232`) — K2, sửa phép, không sửa code.
- Lỗi 4: chú thích `ghiChuyen` (`server/kenh/duLieu.js`) ghi đủ HAI đường SQL động đổi chữ (xoaTaiKhoan CHU_TU_DO; utils/chuanHoaGio theo sqlite_master — chỉ giá trị TEXT
  đúng dạng giờ đuôi Z, không đụng so_tien); chú thích + tên ca B26b ghi giới hạn "dò theo tên bảng". Không dựng đột biến cho chuanHoaGio (đường có từ GIO-VN-1, đúng
  theo thiết kế — CHƯA KIỂM bằng đột biến).
- Lỗi 5: ca U4c — vẽ BaoCaoKenh với `lech_to_do` 2500 → "đỏ khi lệch quá 2.500đ"; máy chủ trả 1000 → "1.000đ". VS-BAOCAO-LECH-CUNG BẮT.
- Bài thử: thu_KENH1b gốc 15·94 (B2b, Q15b, T6b, U4c đỏ) → head 109·0 (`bang_chung_do.txt` mục 8).

## Soát bảo mật (/soat-bao-mat — subagent general-purpose, 17.12.2026)
Phạm vi: commit KENH-1b sau 55278a2 (phần ghép main 39a51ac / 55278a22 đã soát ở PR riêng), bỏ client/dist. Số lỗ hổng trước lọc: 0 · sau lọc (≥ 8): 0
→ không cần bước lọc từng lỗ hổng. Báo cáo nguyên văn:

```
Không có lỗ hổng.

Những gì mình đã soát trong các commit KENH-1b (55278a2..HEAD, không tính client/dist):

- **`GET /api/pos/kenh/bao-cao`** (`server/kenh/duong.js`):
  - Có `authenticate` + `checkPermission('view_reports')`, giống các route báo cáo khác trong `server/routes/reports.js`.
  - `nhom` chỉ nhận danh sách trắng; `tu`/`den` phải khớp mẫu và có kiểm ngày lịch thật; `kenh_id` phải khớp `^\d+$`.
  - Câu SQL trong `server/kenh/duLieu.js` (`donBaoCao`, `chuyenTrongKhoang`) đều truyền tham số. Phần nối chuỗi duy nhất là đoạn hằng ` AND dk.kenh_id = ?` và `sqlKhongThu('o')` (hàm có sẵn của máy chủ), nên không có SQL injection.
- **`POST /api/pos/kenh/doi-soat`**:
  - Cùng quyền với `POST /reports/doi-soat/ghi` đang có (`server/routes/reports.js:413`).
  - Thân yêu cầu theo danh sách trắng khoá. `so_tien` là số nguyên an toàn, từ 0 tới `TRAN_KET`. `tuan_tu` phải là thứ Hai và không ở tương lai. Ghi chú bị giới hạn độ dài.
  - `ma_gui` bắt buộc, chạy qua `motLan` nên bấm hai lần không ghi hai dòng. Sổ chỉ thêm dòng.
  - `nguoi` lấy từ `req.user`, không lấy từ thân yêu cầu.
  - Số tiền này chỉ đem ra so với dự kiến về, không đi vào ví, két hay điểm của ai, nên không phải trường hợp máy chủ tin số tiền máy khách gửi.
- **Bảng `pos_kenh_chuyen`**: có trong sao lưu, nằm trong `BANG_KHONG_KHOI_PHUC` (file cũ không ghi đè được sổ tiền), và `ghi_chu` được ẩn danh khi xoá tài khoản khách (`CHU_TU_DO`).
- **Đối soát tuần** (`server/utils/doiSoat.js`): chỉ đọc, câu SQL truyền tham số.
- **Phía quầy**:
  - Các màn mới hoặc đã sửa (`BaoCaoKenh.jsx`, `InPhieu.jsx` số nội bộ, `InvoicePreview` nhãn sàn, `ManKetThuc.jsx`, `hoaDon.js`, `inPhieu.js`) đều vẽ bằng React, không có `dangerouslySetInnerHTML`.
  - Đường in tem / phiếu lấy `innerHTML` của phần React đã vẽ rồi `document.write`. Đường này có từ trước, và chữ trong đó React đã thoát ký tự.
  - Không thêm `fetch` trần; lệnh gọi mới đi qua `utils/api.js` (`kenhApi.baoCao`, `kenhApi.ghiChuyen`).
- Không thấy lộ khoá, PIN hay token, không có lối truy cập chéo dữ liệu khách, và không có cửa gọi từ bên ngoài nào mới.
```
SOÁT BẢO MẬT: ĐẠT

## Đổi bất biến I21 → I22 (phiếu ce86b7e — chat ghi 17.12)
- Đổi ĐỦ: `cong_cu/gia_lap/bat_bien.js` (hàm `async I22`, 2 chú thích), `server/utils/doiSoat.js` (AP_DUNG_TU, KHOA), `server/nang_cap/089_ban_kenh.js`
  (chú thích), bộ kiểm trước khi giao (chú thích dòng đăng ký), bài thử thu_gia_lap / thu_KENH1b / thu_DOISOAT1, neo + tên đột biến (VS-I22-*).
  grep "I21" ngoài `viec/` → 0 chỗ. Số "N bất biến" để theo nhánh (chat cộng lúc ghép). Bước 090_kenh_chuyen.js trùng số LAM-TRON-1 — KHÔNG đổi (chat đổi lúc ghép).
- Sau đổi (214f64f): thu_KENH1b 109·0 · thu_DOISOAT1 140·0 · thu_gia_lap 210·0 · thu_KENH1a 97·0; gốc giữ 15·94 / 138·2 / 188·22; đột biến 74/74 BẮT
  (đối chứng XANH cả ba bài) — `bang_chung_do.txt` mục 9.

## Kiểm cuối (HEAD 1bd7ce7)
- Đột biến: `python3 viec/KENH-1b/dot_bien.py` → TỔNG 74 · BẮT 74 · SỐNG 0 · HỎNG 0 · LẠC 0.
- Bộ kiểm `--day-du` (chạy MỘT MÌNH, 05:12:38 → 05:33:00 = 20 phút 22 giây) → PASS 233 · FAIL 0 · CẢNH BÁO 2 (hai cảnh báo có từ trước — mục Phát hiện);
  thu_KENH1b 2,9 s · thu_gia_lap 88,0–90,8 s.
- Cổng, mốc `2c1f2df^` (cha commit PHIEU đầu) → CỔNG ĐỎ (CHẠY) — 14 lý do:
  ✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:   (đầu ra rỗng — hết giờ 900 s của cổng)
  ✗ [A16] viec/KENH-1b/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_BH3.js: <N>"   (và 12 dòng cùng dạng: thu_DONGOP1, thu_GIAODIEN2, thu_GIAODIEN4,
  thu_GONMENU1, thu_GONMENU2, thu_HUYLIEN1, thu_KENH1a, thu_KHO1, thu_KHO2b, thu_KHO2c, thu_NDAPI1, thu_SAOLUU2 — bài của việc KHÁC, vào khoảng này do chat ghép
  main 39a51ac / 55278a22 vào nhánh)
- Cổng, mốc `55278a2` (bản main ghép gần nhất — đúng phần PR so với main) → CỔNG ĐỎ (CHẠY) — 1 lý do:
  ✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:   (đầu ra rỗng — hết giờ 900 s; chạy riêng 20 phút 22 giây, XANH PASS 233)
  Mọi phép khác của cổng qua. A13 hết giờ do TỔNG thời gian bộ kiểm trên máy mây này, không do phép nào hỏng (KENH-1b góp 2,9 s) — Phát hiện.
SOÁT LẦN CUỐI: chat soát thay

## Phát hiện
- **Cổng A13 hết giờ trên máy mây** (timeout 900 s của cổng): `--day-du` chạy một mình 20 phút 22 giây (bài chậm nhất: thu_gia_lap 90,8 s · thu_HIENTHI1 35,4 s ·
  thu_TRAMMAC1 34,9 s · thu_cong 33,5 s …). Khung đóng băng → không sửa; đề xuất: đo lại trên máy CI của PR, nâng giới hạn A13 hoặc chạy bài thật song song ở việc
  khung sau.
- **thu_gia_lap gần hạn khi chạy chồng**: một mình 88–91 s; chạy cùng lúc bộ đột biến từng ra 108,4 s và cảnh báo "gần hạn" — không nới (K8), chỉ ghi để chủ quán biết.
- **Bước nâng cấp 090 trùng số với LAM-TRON-1** (`090_kenh_chuyen.js` / `090_lam_tron.js`) — chat ghi sẽ đổi lúc ghép; máy không đổi.
- **Khoá trùng tên bất biến** (vụ I21): `BAT_BIEN` là một đối tượng JS — hai nhánh cùng thêm `async I21` thì bản sau ĐÈ bản trước im lặng. Đề xuất KHOÁ ngoài Phạm
  vi: thêm phép vào bộ kiểm trước khi giao, đếm mỗi `async I<n>(` trong `cong_cu/gia_lap/bat_bien.js` đúng một lần (ca đỏ: chép một hàm I6 thành hai).
- **thu_KENH1a.js chưa đăng ký trong `kiem_tra_truoc_khi_giao.js`** (có từ KENH-1a — soát vòng 1 lỗi 3). KENH-1b chỉ đăng ký bài của mình; bài 1a xanh 97·0
  (chạy tay lượt này). Đề xuất: đăng ký ở việc kế tiếp chạm KENH.
- **Dự kiến về tuần ở Đối soát (`doiSoat.js` tongHop `don_san`, SQL KENH-1a) chỉ lọc `status = 'completed'`, không gọi `sqlKhongThu`** — hôm nay khớp
  `kenh/tinh.vaoTien` vì đơn thử luôn `cancelled` (danhDauThu). Đổi SQL 1a nằm ngoài kế hoạch đã duyệt; đề xuất gom về một vị từ khi chạm Đối soát.
- **Dọn dữ liệu thử theo ngày (`server/utils/donThu.js`) không đụng `pos_kenh_chuyen`** (cố ý — sổ tiền, B26b khoá): sau khi dọn, tuần đã ghi số chuyển mà
  đơn sàn của tuần bị dọn sẽ thành "về 0, lệch +X, ĐỎ". Chỉ chủ quán chạy, một lần trước khai trương; trước khai trương chưa có đơn sàn thật. Cách an toàn: dọn
  dữ liệu thử TRƯỚC khi ghi số sàn chuyển đầu tiên.
- **Ô "Sàn đã chuyển" chỉ có trên dòng đã có** (kênh có đơn hoặc đã ghi số trong tuần). Kênh không đơn + chưa ghi → không dòng → chưa nhập được trên màn
  (máy chủ nhận — B24b). Sàn thường chỉ chuyển khi có đơn; nếu cần thì thêm dòng trống cho mọi kênh đang bật ở việc sau.
- **`tuan_tu` = tuần của ĐƠN** (lệch so với dự kiến về của đơn tạo trong tuần — Q2 của kế hoạch). Màn ghi "Tuần" theo cột Kỳ; nếu sàn chuyển gộp nhiều tuần thì
  chủ quán ghi số theo tuần đơn (lời giải thích dưới bảng).
- **Thanh tab Báo cáo có 6 nút** (`Reports.jsx`, flex không xuống dòng) — chưa đo trên 390px; chủ quán thử tay (bước thử ở báo cáo).
- **Cảnh báo bộ kiểm có từ trước** (không do KENH-1b): "route GET có lệnh ghi (1) — packages.js:201"; "chú thích trỏ số dòng cứng 6 > 5" (kho/tinh.js,
  thu_P20, thu_P26c ×3, thu_THONGBAOKM2). Dòng ✓ "route ghi không qua loiGhi = 37 → HẠ NGUONG_ROUTE_GHI_KHONG_LOIGHI xuống 37" — CLAUDE.md chỉ cho máy hạ
  NGUONG_FETCH, nên không hạ; chủ quán quyết.
- Chú thích I6 trỏ `orders.js:751` (có từ trước, trôi) → đổi thành mẫu grep `Math.abs(paymentSum - total) > 1` (7d230f4).

## Câu hỏi
- (đã trả lời 17.12 — chat ghép main vào nhánh, commit 39a51ac) nhánh chưa có code KENH-1a.
- **Q1–Q7 ở `ke_hoach.md` mục 9** (mỗi câu có đề xuất). **Q1 cần trước khi làm**: thêm 9 file vào `## Phạm vi` (2 file luật ghi đúng tên: `cong_cu/gia_lap/bat_bien.js`,
  `cong_cu/thu_gia_lap.js`; 4 file giao diện ngoài Phạm vi; 3 file bản mẫu). Không có Q1 thì I6/I21, ô giá, tem, 2 tờ đều không làm được.
- **Push bị từ chối, người gác chặn rebase (GIT-LENH) — chờ chat xử lý phía GitHub.** GitHub `viec/KENH-1b` = 7d230f4 + ce86b7e (phiếu "Chat ghi thêm"); máy = 7d230f4 +
  các commit 2e2657d … 1bd7ce7 và commit ghi sổ này (chưa push — việc I22 đã làm trong 214f64f). Đề xuất: chat đưa nhánh GitHub về 7d230f4 (ghi chú I22 đã làm theo)
  để máy push tua thẳng, rồi chat ghi lại mục "Chat ghi thêm" vào phieu.md — hoặc cách khác chat chọn.

## Thử tay trên điện thoại (chủ quán)
1. Báo cáo › nút "Kênh bán" › chọn Tuần (tuần có đơn sàn) › gõ số sàn đã chuyển vào ô "Sàn đã chuyển" của một dòng › Lưu → lệch hiện ngay; lệch quá 1.000đ thì chữ
   lệch đỏ; gõ lại số khác → sổ thêm dòng mới, báo cáo dùng số mới nhất.
2. Cài đặt › Kênh bán › bảng giá kênh › ô "Giá riêng" của một món gõ "28.000" › Lưu (PIN chủ quán) → giá kênh của món hiện 28.000đ (trước đây thành 28đ).
3. Báo cáo › Đối soát › Tuần → có thẻ "Sàn chuyển về (tuần)"; thanh 6 nút của màn Báo cáo không tràn trên điện thoại.

## Báo cáo 7 mục
VIỆC:        KENH-1b — báo cáo từng sàn (ngày / tuần / tháng) + đối soát tiền sàn chuyển theo tuần + SỬA TRƯỚC (lỗ còn lại của KENH-1a)
ĐÃ SỬA:      server/kenh/duong.js — GET /kenh/bao-cao (view_reports, BAO_CAO_SAI, ≤ 366 ngày) + POST /kenh/doi-soat (danh sách trắng, ma_gui + motLan, chỉ INSERT,
             DOI_SOAT_SO_TIEN_SAI, du_kien_ve theo tinh.vaoTien) · server/kenh/tinh.js — LECH_TO_DO, lechSan, vaoTien, gomBaoCao · server/kenh/duLieu.js — donBaoCao,
             chuyenTrongKhoang (dòng mới nhất), ghiChuyen · server/nang_cap/090_kenh_chuyen.js — bảng pos_kenh_chuyen · routes/backup.js — sao lưu + không khôi phục ·
             utils/xoaTaiKhoan.js — CHU_TU_DO ghi_chu · utils/doiSoat.js — I22 + "sàn chuyển về" theo tuần · cong_cu/gia_lap/bat_bien.js — I6 cộng san_tra, I22 đơn sàn ·
             client: Reports.jsx (tab Kênh bán, thẻ "Sàn (trả sau)"), Kenh/BaoCaoKenh.jsx, Kenh/CaiDatKenh.jsx (docGiaRieng), BanHang/kenh.js (soDong, docGiaRieng),
             BanHang/ManKetThuc.jsx (đơn sàn luôn 2 tờ — một vị từ, tiêu đề), utils/hoaDon.js, utils/inPhieu.js + InPhieu.jsx (số nội bộ trên tem / phiếu pha chế),
             InvoicePreview / InvoicePrint (nhãn "Sàn <kênh>"), DoiSoat.jsx + doiSoatSan.js, utils/api.js (kenhApi.baoCao / ghiChuyen) · client/dist build lại.
BÀI THỬ:     chạy trên gốc 55278a2 → ĐỎ: thu_KENH1b 15 đạt · 94 hỏng · thu_gia_lap 188 · 22 · thu_DOISOAT1 138 · 2 (bang_chung_do.txt mục 4, 7, 8, 9);
             sau khi vá (HEAD 1bd7ce7) → XANH: thu_KENH1b 109·0 · thu_gia_lap 210·0 · thu_DOISOAT1 140·0 · thu_KENH1a 97·0 · bản mẫu 337·0; đột biến 74/74 BẮT;
             --day-du PASS 233 · FAIL 0; cổng (mốc 55278a2) chỉ đỏ A13 hết giờ 900 s.
ĐÃ RÀ K4:    grep "order.kenh" ManKetThuc.jsx → 2 chỗ (vị từ, tên) — một nguồn; grep "pos_kenh_chuyen" server/ → 4 file (B26b) + đường sqlite_master chuanHoaGio (ghi
             chú, không đụng so_tien); grep "vaoTien" → gomBaoCao + POST (B2b + 2 đột biến); grep "SO_TIEN_SAI" → 2 chỗ mã chung; grep "I21" ngoài viec/ → 0;
             grep "docGiaRieng" CaiDatKenh.jsx → 2 (import + gọi), "kenhApi.giaRieng(" → 1.
CHƯA KIỂM:   dữ liệu Turso thật (AP_DUNG_TU.I22 = null dựa trên "chưa đơn sàn nào trên quầy thật"); tem 7pt trên máy in thật; bảng 14 cột + thanh 6 nút trên điện thoại
             390px; đường chuanHoaGio trên pos_kenh_chuyen không có đột biến (chỉ đọc code); A13 của cổng hết giờ — --day-du chỉ xanh khi chạy riêng (20 phút 22 giây);
             CHƯA PUSH các commit sau 7d230f4 (người gác chặn rebase — chờ chat).
GIT:         1bd7ce70 KENH-1b: bang chung do muc 9 — doi I21 -> I22, so do tren goc khong doi
             214f64f7 KENH-1b: doi bat bien I21 -> I22 (phieu ce86b7e: trung ten voi LAM-TRON-1) — ham, chu thich, khoa doi soat, bai thu, neo dot bien
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 3 · BỎ 2 — chi tiết ở ## Bài học

## Bài học
- **KHOÁ (đã làm, trong Phạm vi)** — gom N chỗ về MỘT vị từ thì mỗi CHỖ GỌI có một ca mà hai vị từ cho số khác nhau + đột biến thay vị từ ở chỗ gọi đó: B2b (tuần có
  đơn "Sàn huỷ") + VS-POST-VE-GOM-HUY / VS-POST-VE-MOI-DON. Lý do: soát vòng 3 dựng đột biến SỐNG trên POST /kenh/doi-soat.
- **KHOÁ (đề xuất, ngoài Phạm vi)** — bộ kiểm trước khi giao: mỗi `async I<n>(` trong `cong_cu/gia_lap/bat_bien.js` đúng một lần; ca đỏ: hai hàm cùng tên. Lý do:
  hai nhánh song song cùng thêm I21, đối tượng JS đè im lặng — chỉ lộ nhờ chat đọc chéo.
- **NGUYÊN TẮC (K3, đề xuất KHUON_LOI.md)** — phép dò mã nguồn cho một lời gọi hàm phải khoá NGUỒN của hàm (dòng import) và SỐ lời gọi, không chỉ "có một lời gọi đúng
  dạng". Đã gây: Q15 xanh với hàm `docGiaRieng` giả khai báo trong file (VS-CDK-GIA-BONG). Dấu hiệu: regex chỉ soi thân một hàm.
- **NGUYÊN TẮC (K1/K4, đề xuất KHUON_LOI.md)** — khẳng định "duy nhất / không SQL động nào khác" về một bảng phải grep cả đường lấy danh sách bảng theo sqlite_master
  (chuanHoaGio, khôi phục), không chỉ grep tên bảng. Đã gây: chú thích ghiChuyen + tên ca B26b sai ở vòng sửa 2.
- **NGUYÊN TẮC (K2, đề xuất KHUON_LOI.md)** — ca giao diện "không có chữ X" so ĐÚNG phần tử (thẻ h2), không dò cả màn: T6b đỏ oan sau vá vì hoá đơn sàn có dòng thật
  "Đã thanh toán qua GrabFood". Đã truy nguyên trước khi sửa (in chuỗi thật), sửa phép không sửa code.
- **BỎ** — 7 lần B-PHANTICH / 4 B-CHUONGTRINH (gộp lệnh chạy script với lệnh khác, vòng for): luật đã có trong skill, lỗi thao tác của máy; một dòng: tách lệnh.
- **BỎ** — người gác chặn merge / rebase khi chat sửa phiếu song song: chủ ý của khung ("gộp là việc của chủ quán"); chat xử lý phía GitHub.

HEAD ĐÃ KIỂM: 1bd7ce70

Chat ghép main (#238–#242: KHO-2c · MANKHACH-2a · LAM-LAI-1 · LAM-TRON-1a) vào nhánh 17.12 tối. Xung đột 11 file, giải: giữ CẢ HAI phía (I21 LAM-TRON + I22 KENH-1b → 21 bất biến;
thu_gia_lap "21 bất biến"; thu_DOISOAT1 A1 21/20 và trần SQL nền 57 = 54 + I21 + đọc hạn tiền thừa + I22; backup.js thêm cả pos_kenh_chuyen lẫn kho_lam_lai*; doiSoat.js I21 + I22;
inPhieu.js số nội bộ + giờ làm lại; bản mẫu tem có số nội bộ + dòng LÀM LẠI — chay_thu.sh 381 · 0). Bước `090_kenh_chuyen.js` → `092_kenh_chuyen.js` (+ thu_KENH1b B1/B1b/B26b).
Chạy lại trên bản ghép: thu_KENH1b 109·0 · thu_gia_lap 210·0 · thu_DOISOAT1 140·0 · thu_KENH1a 97·0 · thu_LAMTRON1 82·0 · thu_LAMLAI1 79·0 · thu_HD1 159·0 · thu_SAOLUU2 41·0 ·
thu_INTHU1 53·0 · thu_TOPPING1 106·0.
Tên đột biến sau khi đổi I21 → I22 (214f64f7, dot_bien.py — cùng đột biến, chỉ đổi tên): BV-I22 · VS-I22-BO-VE-TIEN · VS-I22-BO-SAN-TRA-BANG-TONG · VS-I22-BO-SDT · VS-I22-BO-VE-TONG ·
VS-I22-BO-VE-VE · VS-I22-LECH-1D · VS-I22-QUAY-SAN-TRA · VS-I22-BO-SAN-HUY · VS-I22-BO-HOAN-VI · VS-I22-BO-HOAN-TM · VS-KHOA-I22-TOAN-SO · VS-I22-BO-CK · VS-I22-BO-VI · VS-I22-BO-VI-ME.
HEAD ĐÃ KIỂM: c8bdb980

