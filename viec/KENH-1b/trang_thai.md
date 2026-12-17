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
  thiếu `kiem_tra_truoc_khi_giao.js` — chép thêm vào bản sao, chạy lại). Vòng sửa 1 thêm 5 → **60/60 BẮT**.
  Tên: BV-I6-SAN-TRA · VS-I6-SAN-TRA-THAY-TONG · BV-I6-SAN-TRA-THAT · BV-I21 · VS-I21-BO-VE-TIEN · VS-I21-BO-SAN-TRA-BANG-TONG · VS-I21-BO-SDT · VS-I21-BO-VE-TONG ·
  VS-I21-BO-VE-VE · VS-I21-LECH-1D · VS-I21-QUAY-SAN-TRA · VS-I21-BO-SAN-HUY · VS-I21-BO-HOAN-VI · VS-I21-BO-HOAN-TM · VS-KHOA-I21-TOAN-SO · BV-SO-DONG ·
  VS-SO-DONG-PHAY-LE · VS-SO-DONG-LOC-HET · BV-SO-NOI-BO · VS-SO-NOI-BO-MOI-DON · BV-SO-NOI-BO-VE · BV-HAI-TO · VS-HAI-TO-CHI-KHI-KHONG-TRUYEN · VS-HAI-TO-MOI-DON ·
  VS-MKT-TAB-LUU-THEO-SOTO · BV-MKT-AN-CHIP · BV-NHAN-SAN · BV-NHAN-SAN-KENH · VS-LECH-GE · VS-LECH-KHONG-ABS · VS-BAO-CAO-367 · BV-BAO-CAO-TRAN ·
  VS-THANG-THEO-NGAY-CHUYEN · VS-THANG-LECH-TRIET-TIEU · VS-TUAN-BAT-DAU-CN · VS-HUY-VAO-TIEN · VS-THU-VAO-HUY · VS-THU-THEO-CHUOI-CU · VS-BAO-CAO-KHONG-QUYEN ·
  VS-CHUYEN-UPDATE · VS-CHUYEN-DONG-DAU · VS-MA-GUI-KHONG-BAT-BUOC · BV-MA-GUI · VS-TUAN-TU-KHONG-THU-HAI · BV-TUAN-TUONG-LAI · BV-QUYEN-DOI-SOAT · BV-KHOA-CHUYEN ·
  BV-SAO-LUU-CHUYEN-KHONG-KHOI-PHUC · BV-DS-TUAN-SAN · VS-DS-TUAN-KHONG-LECH · VS-DS-TUAN-CHI-KENH-CO-DON · BV-DS-TUAN-MAN · VS-DS-TUAN-MAN-LECH-KHONG-DAU ·
  BV-TAB-KENH · BV-THE-SAN-DAILY · (vòng 1) BV-GIA-RIENG-DAU-NGAN · VS-GIA-RIENG-SAI-LA-BO · VS-GIA-RIENG-NHAN-0 · BV-CDK-GIA-RIENG · BV-XOA-TK-CHUYEN.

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
- Nghi ngờ: ghi ở `## Phát hiện` (không đổi hành vi tiền ngoài kế hoạch đã duyệt).

## Câu hỏi
- (đã trả lời 17.12 — chat ghép main vào nhánh, commit 39a51ac) nhánh chưa có code KENH-1a.
- **Q1–Q7 ở `ke_hoach.md` mục 9** (mỗi câu có đề xuất). **Q1 cần trước khi làm**: thêm 9 file vào `## Phạm vi` (2 file luật ghi đúng tên: `cong_cu/gia_lap/bat_bien.js`,
  `cong_cu/thu_gia_lap.js`; 4 file giao diện ngoài Phạm vi; 3 file bản mẫu). Không có Q1 thì I6/I21, ô giá, tem, 2 tờ đều không làm được.
