# DONG-Y-2 — trạng thái

## Bước 1 — đối chiếu bản chụp (08.12.2026)
- HEAD: bd037d1 · FETCH_HEAD (origin/viec/DONG-Y-2): bd037d1 — bằng nhau, không kéo.
- git log --oneline -3:
```
bd037d1 PHIEU: DONG-Y-2 — chờ duyệt kế hoạch
f17fa62 Merge pull request #194 from pos-tuquyduong/viec/WALLET-2
5b43c06 WALLET-2: chat ban 48 — HEAD DA KIEM a92bcc6c
```

## Bước 2–3 — đọc code + kế hoạch (08.12.2026)
- Đã đọc: dongY.js, maKhach.js xacMinhMa, routes/kh/index.js (xac-minh, /toi, /toi/dong-y, POST /don, xoá TK), loi.js, donApp.datDon, settings.js (khuôn so_ngay_mon_moi),
  CaiDat/AppKhachHang.jsx, HOP_DONG_API_KH.md (v39, Mã lỗi, Đã hẹn, máy đọc), thu_HOPDONG_KH.js, thu_DONGY1.js, thu_NHUCAU1.js, QUYET_DINH_CHU_QUAN.md 02.12.
- Kế hoạch: `viec/DONG-Y-2/ke_hoach.md`. Agent phụ chỉ đọc đã soát theo 4 câu; các điểm của nó đã sửa vào kế hoạch (mục 7b).
- Phiếu dặn CHỜ DUYỆT KẾ HOẠCH → commit, push, DỪNG.

## Câu hỏi
(ĐÃ TRẢ LỜI — chủ quán duyệt cả 2 câu 10.12.2026 16:10, xem phiếu. Không còn câu mở.)
1. Thêm `server/utils/maKhach.js` vào `## Phạm vi` của phiếu (~2 dòng code + chú thích). Chặn khách MỚI chưa đồng ý chỉ làm đúng được ở đây (sau khi biết mã đúng,
   trước khi tạo khách / phát quà); chặn ở route trong phạm vi hiện tại sẽ lộ "SĐT nào là khách". Đề xuất: thêm. (ke_hoach.md mục 3 P2, mục 8 câu 1)
2. Khách cũ chưa đồng ý: chỉ chặn `POST /don` (đặt đơn) bằng 403 `CHUA_DONG_Y`; đăng nhập / xem / nhận điểm / đổi quà vẫn được. Đề xuất: đúng vậy. (mục 8 câu 2)

## Làm tiếp (tiep) — 10.12.2026
- Bước 1: nhánh viec/DONG-Y-2; HEAD 9490226 · FETCH_HEAD 9490226 — bằng nhau (hook mở phiên đã kéo 586c0da → 9490226).
```
9490226 PHIEU: DONG-Y-2 — phần chặn thêm 4 cửa chuyển thành CHỜ CHỦ QUÁN CHỌN (máy không làm)
c638462 PHIEU: DONG-Y-2 — chủ quán trả lời bổ sung 10.12 16:26
5a3b056 PHIEU: DONG-Y-2 — chủ quán duyệt kế hoạch 10.12 (đồng ý tất cả đề xuất)
```
- Chủ quán duyệt cả 2 câu; Phạm vi có `server/utils/maKhach.js`. Phần "chặn thêm 4 cửa" CHỜ CHỦ QUÁN CHỌN → máy KHÔNG làm (chỉ chặn `POST /don`).

## Bước 4–7 — bài thử, sửa code, đột biến (10.12.2026)
- Bài thử viết TRƯỚC (5f1fc38, 3ab4447), chạy trên gốc 9490226 → ĐỎ: thu_DONGY2 14 đạt · 12 hỏng; thu_HOPDONG_KH 186 · 1 hỏng; thu_NHUCAU1 148 · 1 hỏng
  (nguyên văn ở `bang_chung_do.txt`). Sau vá (14a3871): 26 · 0, 187 · 0, 152 · 0.
- Sửa code (14a3871): `server/utils/dongY.js` (KHOA_BAT_BUOC, chuanBatBuoc, canDongY — MỘT vị từ cho cả hai cửa), `server/utils/maKhach.js` (chặn khách MỚI
  sau CAN_TEN, trước `giu`), `server/routes/kh/index.js` (POST /don), `server/routes/kh/loi.js` (CHUA_DONG_Y 403), `server/routes/settings.js` (chỉ chủ quán,
  số 0–9999), `client/src/pages/CaiDat/AppKhachHang.jsx` + build `client/dist`, `HOP_DONG_API_KH.md` v45, `kiem_tra_truoc_khi_giao.js` (+ chayBaiThat thu_DONGY2).
- Thư gửi App KH: `viec/DONG-Y-2/BAO_APPKH.md` (chủ quán chuyển).

### Bảng chỗ vá → đột biến (`viec/DONG-Y-2/dot_bien.py`, 19 đột biến, mỗi bài một đối chứng)
| Chỗ vá | Đột biến | Ca phải bắt |
|---|---|---|
| maKhach.js — chặn khách MỚI chưa đồng ý (sau CAN_TEN, trước giữ mã) | BV-CHAN-DANG-KY | D1 |
| maKhach.js — vị trí: chặn SAU khi tiêu mã | VS-CHAN-SAU-LUOT | D1 (mã đã dùng) |
| maKhach.js — vị trí: chặn TRƯỚC khi biết mã đúng (lộ SĐT / tốn lượt) | VS-CHAN-TRUOC-MA | D6 |
| maKhach.js — chặn nhầm cả khách CŨ khi đăng nhập | VS-CHAN-KHACH-CU | C1 / C9 |
| maKhach.js — chặn đồng ý TRƯỚC CAN_TEN (sai thứ tự lỗi) | VS-DONG-Y-TRUOC-TEN | D7 |
| routes/kh/index.js — POST /don chặn khách chưa đồng ý | BV-CHAN-DAT-DON | C2 |
| dongY.js canDongY — bằng bản bắt buộc là ĐỦ | VS-BANG-LA-THIEU | D3 / C4 |
| dongY.js canDongY — 0 = TẮT | VS-TAT-VAN-CHAN | D9 / C5 / C7 |
| dongY.js canDongY — chưa đồng ý (null) là THIẾU | VS-NULL-LA-DU | C2 / D1 |
| dongY.js canDongY — số đọc từ Cài đặt, không số cứng | VS-SO-CUNG | D9 / C5 / C7 |
| dongY.js canDongY — vắng dòng Cài đặt = 0 | VS-MAC-DINH-BAT | D9 |
| dongY.js chuanBatBuoc — chỉ số nguyên 0–9999 | VS-NHAN-SO-AM | S3 |
| loi.js — CHUA_DONG_Y là 403 | VS-MA-400 | D1 / C2 |
| settings.js — chỉ chủ quán đổi | BV-QUYEN-CHU | S2 |
| settings.js — kiểm số hợp lệ | BV-KIEM-SO | S3 |
| AppKhachHang.jsx — có ô số | BV-O-SO | U1 |
| AppKhachHang.jsx — lưu đúng khoá dong_y_bat_buoc | VS-SAI-KHOA | U2 |
| AppKhachHang.jsx — nút Lưu khoá khi số sai | VS-NUT-KHONG-KHOA | U3 |
| AppKhachHang.jsx — lỗi tải không hiện thành 0 | VS-LOI-LA-0 | U4 |

Tên đột biến: BV-CHAN-DANG-KY, VS-CHAN-SAU-LUOT, VS-CHAN-TRUOC-MA, VS-CHAN-KHACH-CU, VS-DONG-Y-TRUOC-TEN, BV-CHAN-DAT-DON, VS-BANG-LA-THIEU, VS-TAT-VAN-CHAN,
VS-NULL-LA-DU, VS-SO-CUNG, VS-MAC-DINH-BAT, VS-NHAN-SO-AM, VS-MA-400, BV-QUYEN-CHU, BV-KIEM-SO, BV-O-SO, VS-SAI-KHOA, VS-NUT-KHONG-KHOA, VS-LOI-LA-0.

### Kết quả kiểm (10.12.2026)
- Kho mây là kho NÔNG → 3 bài đọc lịch sử cũ đỏ oan (thu_BH2 G1 "bad revision cbbb809", thu_SAOLUUDEM1 B3, thu_NDAPI1 A2 — K2, không do mã việc này).
  Đã `git fetch -q --unshallow origin viec/DONG-Y-2` (chỉ tải lịch sử) → thu_BH2 100 · 0.
- `npm test -- --day-du`: ĐẾM PASS 210 · FAIL 0 · CẢNH BÁO 1.
- Đột biến lượt 1 (cả bộ): 17/19 — VS-SO-CUNG LẠC (chuỗi thay `2 || chuanBatBuoc(...) ?? 0` sai cú pháp JS → bài sập), VS-TAT-VAN-CHAN SỐNG
  (`batBuoc >= 0` là đột biến TƯƠNG ĐƯƠNG: `null >= 0` đúng trong JS nên công tắc 0 vẫn không chặn ai). Sửa bản đột biến (không sửa bài, không sửa mã):
  VS-SO-CUNG → `const batBuoc = 2; void chuanBatBuoc(`; VS-TAT-VAN-CHAN → `batBuoc >= 0 && !(so >= Math.max(batBuoc, 1))` (0 hiểu nhầm thành "tối thiểu bản 1").
  Chạy lại 2 tên: 2/2 BẮT (D9), đối chứng xanh 26 · 0. Tổng 19/19.

## Soát độc lập — vòng 1 (/ra-soat, agent general-purpose, 10.12.2026) — báo cáo NGUYÊN VĂN
```
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
1. HOP_DONG_API_KH.md:580 ("Luật 4xx") — câu này hứa "trả lời 4xx của POST /don = chưa tạo đơn, chưa giữ / trừ ví", ngoại lệ chỉ
   có 401, 409 KHO_BAN, 409 KHOA_GUI_DA_DUNG. Nhưng bản vá đặt cổng ở server/routes/kh/index.js:467 TRƯỚC donApp.datDon (chỗ tìm đơn
   cũ theo khoa_gui). Nên gửi lại đúng khoa_gui của một đơn ĐÃ tạo + ĐÃ trừ ví vẫn nhận 403 CHUA_DONG_Y (chính ca C8 của
   cong_cu/thu_DONGY2.js; kế hoạch P3 cũng ghi là "hệ quả biết trước"). 403 không nằm trong danh sách ngoại lệ → App làm đúng hợp
   đồng sẽ báo khách "đơn chưa tạo" trong khi đơn có thật và ví đã trừ (nếu khách bỏ ngang không đồng ý). Hiếm (chỉ khi chủ quán bật
   công tắc giữa lần gửi đầu và lần gửi lại). Sửa gọn nhất: thêm 403 CHUA_DONG_Y vào ngoại lệ ở :580 ("có thể đã có đơn — đồng ý xong
   gửi lại cùng khoá") + nói trong BAO_APPKH.md. (Cách khác — chỉ chặn khi khoa_gui chưa có đơn — phải sửa donApp.js, ngoài Phạm vi.)
   — K4 (sửa tài liệu không rà câu cùng nghĩa) + K1 (đường tiền).
2. HOP_DONG_API_KH.md:83–84 (Ghi chú v45) và viec/DONG-Y-2/BAO_APPKH.md mục 2 gạch "Gửi lại CÙNG khoa_gui vẫn đúng như cũ" — đọc như thể
   gửi lại cùng khoa_gui LUÔN nhận lại đơn cũ; thật ra chỉ sau khi đã đồng ý, trước đó là 403 (C8). Viết lại cho rõ cùng lỗi 1. — K1 nhẹ.
3. HOP_DONG_API_KH.md:143 và server/utils/maKhach.js:175 vẫn ghi dong_y_chinh_sach "TUỲ CHỌN" không kèm "khi bắt buộc tắt"; kế hoạch P1
   hứa sửa chú thích maKhach.js:175–177 ('TUỲ CHỌN') và P5 hứa grep "TUỲ CHỌN" trong hợp đồng — máy chỉ thêm đoạn DONG-Y-2 bên dưới, không
   sửa câu cũ. — K4 nhẹ.
NGHI NGỜ:
- server/utils/dongY.js:24 vế `batBuoc > 0 &&` không bị bài thử nào khoá riêng: bỏ nó hành vi y nguyên (JS: null >= 0 là true; số đã
  đồng ý luôn ≥ 1) → đột biến `>= 0` sống (trang_thai đã ghi thật). Máy đổi VS-TAT-VAN-CHAN thành `Math.max(batBuoc, 1)` — thử một lỗi
  khác tên gọi. Không phải lỗi hành vi; nên ghi rõ "vế này chỉ để đọc, không có ca giữ".
- server/routes/kh/index.js:467 — mỗi lần đặt đơn App thêm 2 lượt hỏi Turso (Cài đặt + sổ đồng ý) kể cả khi công tắc 0 (trạng thái thật
  trên quầy tới khi chủ quán bật), vì docDongY chạy làm đối số trước khi canDongY đọc công tắc. Gọn hơn: canDongY nhận id khách, đọc công
  tắc trước, 0 thì trả luôn.
- Các luồng chủ quán duyệt "vẫn được" (POST /nhan-diem, /nhan-ma-bill, /qua/:id/doi, /gift-card/nhap, PUT /toi) không có ca "phải KHÔNG
  bị chặn" — hiện chỉ /don có cổng nên an toàn, nhưng lỡ gắn thêm thì không bài nào bắt.
- Màn Cài đặt › App khách hàng vẫn hiện ô số cho quản lý; Lưu → 403 CHI_CHU_QUAN (cùng khuôn so_ngay_mon_moi / hoa_don_hien) — trải
  nghiệm hơi khó hiểu.
Trả lời từng mục: 1. K3 có giá trị (gốc 14·12, đỏ vì hành vi sai — HTTP 200, có đơn, ví 200000→175000, mã bị tiêu; 14 ca xanh trên gốc là
K5 / đối chứng; HEAD 26·0; NHUCAU1 152·0; HOPDONG_KH 187·0; kiểm VẮNG hành vi nguy hiểm — marker suông không làm xanh; tự chạy 4 đột biến
VS-TAT-VAN-CHAN, BV-CHAN-DAT-DON, VS-CHAN-KHACH-CU, VS-SO-CUNG → 4/4 BẮT, đối chứng 26·0). 2. K4: tạo khách từ App chỉ maKhach.js:219
(taoKhach khác ở customers.js, customers-v2.js, registrations.js — route nhân viên có authenticate); tạo đơn App chỉ donApp.js:386 ←
datDon ← index.js:468; canDongY 2 chỗ gọi (maKhach.js:204, index.js:467); ghi pos_settings chỉ PUT /settings (settings.js:144), cổng
:192–197; mọi PUT /settings ở client/src gửi đúng khoá của màn → quản lý lưu khoá khác không vướng. Chưa xử lý: lỗi 1 và 3. 3. K5 không
chặn oan: D3, D4 (đồng ý ≥ N), D5 (gửi lại cùng mã), D6 (MA_SAI), D7 (CAN_TEN), C1 (khách cũ đăng nhập mã / mật khẩu, /toi, /diem, /don,
/vi, báo giá), C9 (xoá TK), C4, C4b, D9, C5, C7, S3 (0 / 9999), S2 đối chứng; khách đã xoá TK đăng ký lại đi đường khách mới
(xoaTaiKhoan.js:150). 4. K1: lỗi 1–3; còn lại khớp code (maKhach.js:204 trước :207; :197; loi.js:24). 5. Đường tiền: không trường tiền
mới; cổng index.js:467 trước datDon; C2 0 đơn, ví không đổi; hở duy nhất là lỗi 1. 6. P1: dist build cùng 14a3871e, index.html trỏ
index-BvOpOqed.js, bundle có "dong_y_bat_buoc", "luu-dong-y", "tải số bản bắt buộc đồng ý"; so băm --day-du chưa tự xác nhận. 8. Đơn
giản: ~40 dòng mã thật, đúng chỗ, dùng lại khuôn so_ngay_mon_moi; gọn hơn được ở 2 lượt Turso thừa. Không phải tính năng tiền → không
cần đối soát.
NGHIỆM THU: 9/9 mục có bằng chứng · mục thiếu: không có
  1. số do chủ quán đặt, mặc định 0, không số cứng → S1–S3, U1–U4, D9; VS-SO-CUNG, VS-MAC-DINH-BAT. 2. khách mới thiếu / bản nhỏ → D1, D2.
  3. khách cũ không bị chặn đăng nhập / xem → C1, C9. 4. chặn POST /don → đồng ý → làm tiếp → C2, C3, C4, C8. 5. hợp đồng số kế tiếp,
  CHUA_DONG_Y lên bảng mã lỗi → ca v45 thu_HOPDONG_KH. 6. thư App KH → BAO_APPKH.md (câu khoa_gui cần sửa — lỗi 2). 7. bài đỏ trên gốc →
  tự chạy 14·12. 8. đột biến → trang_thai 19/19; tự chạy 4/4. 9. ca K5 → C4, C4b, D3, D4, C5, C7, D9.
  Ghi chú: LUAT §6 còn cong.js chay và báo cáo 7 mục — việc bước sau.
CHƯA SOÁT ĐƯỢC: --day-du bị dừng ở giới hạn 10 phút (~bài 25/122, hook chạy song song) → không tự xác nhận "ĐẾM PASS 210" và so băm
dist; 15/19 đột biến chưa tự chạy (tin trang_thai); không thử App KH thật / iPhone với 403; cong.js chưa chạy.
BÀI HỌC:
- KHOÁ: thu_HOPDONG_KH nên có phép: mọi mã 4xx POST /don có thể trả cho một khoa_gui ĐÃ có đơn phải nằm trong ngoại lệ "Luật 4xx" (C8
  chứng minh hành vi, hợp đồng không bị kiểm theo).
- NGUYÊN TẮC (K4): thêm cổng đứng TRƯỚC đoạn "trả lại đơn cũ theo khoá chống trùng" = đổi lời hứa idempotent → grep hợp đồng mọi câu
  "4xx = chưa tạo" / "gửi lại cùng khoá" và sửa cùng PR.
- NGUYÊN TẮC (K3): đột biến "nới phép" sống vì tương đương → ghi rõ vế đó không ca nào giữ; đừng đổi đột biến sang lỗi khác giữ tên cũ.
- NGUYÊN TẮC (tối ưu): cổng đọc Cài đặt trên đường nóng nên đọc công tắc TRƯỚC, tắt thì không hỏi thêm CSDL.
```

### Vòng sửa 1 (10.12.2026)
- Bài thử TRƯỚC (3d14aa66): thêm ca vào `cong_cu/thu_HOPDONG_KH.js` — "Luật 4xx" có `403 \`CHUA_DONG_Y\`` trong vế TRỪ; "Ghi chú v45" trỏ Luật 4xx;
  dòng v39 `dong_y_chinh_sach` hết "(TUỲ CHỌN," trần. HEAD trước sửa chữ: 187·1 (đỏ cả ba vế); gốc: 186·2; sau sửa: 188·0 (bang_chung_do.txt, SỐ CA 188).
- Lỗi 1: `HOP_DONG_API_KH.md` Luật 4xx "TRỪ bốn trường hợp" + 403 `CHUA_DONG_Y` (trả trước khi xét khoá, có thể đã có đơn, đồng ý xong gửi lại cùng khoá).
  K4: grep "4xx|chưa tạo đơn|xử lý như lần đầu" → thêm dòng Nạp ("Mọi 4xx = chưa tạo gì") sửa thành "theo Luật 4xx — kể cả các ngoại lệ"; dòng thẻ (465) chỉ
  trỏ "luật 4xx" → tự đúng; 791 / 809 là nhật ký lịch sử → giữ.
- Lỗi 2: Ghi chú v45 dòng POST /don + BAO_APPKH.md viết lại: 403 trả trước khi xét khoa_gui, App đừng báo "đơn chưa tạo", đồng ý xong gửi lại cùng khoá.
- Lỗi 3: hợp đồng v39 + chú thích `server/utils/maKhach.js` (DONG-Y-1 docblock): "tuỳ chọn KHI bắt buộc tắt". Chỉ chữ chú thích — không đổi mã chạy.
- Nghi ngờ 1 (vế `batBuoc > 0`): đúng — đó là vế để ĐỌC RÕ, không ca nào giữ được riêng (JS `null >= 0` đúng, số đồng ý ≥ 1 → bỏ vế hành vi như cũ;
  đột biến `>= 0` là TƯƠNG ĐƯƠNG). Giữ vế (rõ nghĩa "0 = tắt" hơn dựa vào ép kiểu null). VS-TAT-VAN-CHAN hiện thử lỗi "tắt (0) vẫn chặn" đúng tên gọi
  (0 hiểu nhầm thành tối thiểu bản 1), không còn là bản "bỏ vế".
- Nghi ngờ 2 (2 lượt Turso khi công tắc 0): không đổi — LUAT §1.3 "không tối ưu sớm khi chưa đo"; Đặt đơn App không phải đường nóng của quầy, đổi chữ ký
  `canDongY` để nhận hàm đọc sẽ phức tạp hơn cho cả hai chỗ gọi. Ghi Phát hiện để chủ quán quyết nếu đo thấy chậm.
- Nghi ngờ 3 (ca "4 cửa KHÔNG bị chặn"): không thêm — 4 cửa đó đang CHỜ CHỦ QUÁN CHỌN chặn hay không; khoá "không chặn" bây giờ thì việc sau phải đổi bài.
- Nghi ngờ 4 (quản lý thấy ô, Lưu → 403): cùng khuôn ô `so_ngay_mon_moi` đã có; giữ đồng bộ, ghi Phát hiện.

- Kiểm sau vòng sửa 1 (277723ec): `npm test -- --day-du` → ĐẾM PASS 210 · FAIL 0 · CẢNH BÁO 1.

## Soát độc lập — vòng 2 (/ra-soat, agent general-purpose mới, 10.12.2026) — báo cáo NGUYÊN VĂN
```
ĐẠT (vòng soát 2, không có LỖI bắt buộc sửa. Còn mấy chỗ chữ chưa rõ / góp ý, xếp ở mục NGHI NGỜ. Riêng các bước quy trình LUAT §6 chưa làm thì xem CHƯA SOÁT ĐƯỢC)
Nói ngắn: Ba lỗi vòng 1 đã sửa đúng. Chạy lại bài thử trên cả code gốc lẫn HEAD: trên gốc đỏ, trên HEAD xanh. Tự chạy 3 đột biến, cả 3 bị bắt.
Mã chạy thật (~40 dòng) đặt đúng chỗ. Cổng nằm trước mọi bước ghi tiền / tạo khách. Không luồng hợp lệ nào bị chặn oan.
LỖI TÌM ĐƯỢC:  không có.
Kết quả từng mục:
1. K3 — có giá trị: cây gốc 9490226 (bài trùng byte với HEAD, so bằng cmp): thu_DONGY2 14·12 (đỏ vì hành vi sai: HTTP 200, có đơn, ví
   200000→175000, mã bị tiêu, có quà, có dòng giới thiệu); thu_HOPDONG_KH 186·2; thu_NHUCAU1 148·1. HEAD: 26·0, 188·0, 152·0. Kiểm VẮNG hành vi
   nguy hiểm (0 đơn, ví không đổi, dung_luc null, so_lan_thu 0). Ca hợp đồng mới (khối thieuV45b): regex /TRỪ[^.]*403 `CHUA_DONG_Y`/ neo chữ "TRỪ"
   hoa ("trừ ví" thường không khớp), không vượt dấu chấm; trên gốc đỏ đủ 3 vế; chỉ xanh oan nếu cố ý viết 403 vào vế TRỪ mà không thật là ngoại
   lệ — chấp nhận được. Đột biến tự chạy: VS-CHAN-SAU-LUOT, VS-NULL-LA-DU, VS-MA-400 → 3/3 BẮT, đối chứng 26·0.
2. K4: tạo khách App chỉ maKhach.js:219 (taoKhach khác ở customers.js, customers-v2.js, registrations.js là route nhân viên); tạo đơn App chỉ
   donApp.js:386 ← datDon ← index.js:468; các POST khác của routes/kh (gia-han, nhan-diem, qua/:id/doi, gift-card/nhap…) không tạo đơn; canDongY 2
   chỗ gọi (maKhach.js:204, index.js:467); chuanBatBuoc dùng chung ghi (settings.js:194) và đọc (dongY.js:23); mọi PUT /settings ở client/src chỉ
   gửi khoá của màn (InPhieu, AmThanh, GiaoHang, CaiDatViec, Settings.jsx:571); ghi pos_settings khác (chuong-trinh.js:199, quang-cao.js:170,
   tiers.js:33) khoá cố định. Hợp đồng: "TUỲ CHỌN" hoa còn 0; "4xx = chưa tạo" 376, 465, 573, 581 đã khớp, 791 / 809 nhật ký; "Đã hẹn" hết
   CHUA_DONG_Y. Chưa xử lý: donApp.js:7–10 (chú thích Luật 4xx của datDon, ngoài Phạm vi).
3. K5 không chặn oan: vắng công tắc D9, C7; '0' C5, C8 lần đầu; đồng ý ≥ D3, D4; cùng mã D5; mã sai D6; thiếu tên D7; chuỗi "2" D8; khách cũ
   mã / mật khẩu + /toi, /diem, /don, /vi, báo giá C1; xoá TK C9; đồng ý xong đặt C4, C4b; biên 0 / 9999 S3; quản lý khoá khác S2 đối chứng; khách
   quầy tạo trùng lúc đăng ký → laMoi = false (maKhach.js:221), cổng đã chạy trước khi SĐT có khách.
4. K1 khớp: maKhach.js:204 trước :207, sau CAN_TEN :198–202; loi.js:24 403; index.js:467 trước datDon (KHOA_GUI_SAI, 429); dongY.js:23–24;
   "Vòng sửa 1" khớp diff 5835342d..HEAD (maKhach.js chỉ chú thích :175).
5. Đường tiền: không trường tiền mới; cổng index.js:467 trước datDon; C2 0 đơn ví không đổi; đăng ký: cổng trước giữ lượt và trước giao dịch
   tạo khách / phatQua / ghiKhiDangKy (D1). Không phải tính năng tiền → không cần đối soát.
6. P1: src + dist cùng 14a3871e, sau đó không commit đụng client/src / dist; index.html trỏ index-BvOpOqed.js; bundle có dong_y_bat_buoc ×2,
   dong-y-bat-buoc, luu-dong-y, "Bắt buộc đồng ý". So băm --day-du chưa tự xác nhận.
8. Đơn giản: ~40 dòng, dùng lại khuôn so_ngay_mon_moi, một vị từ cho hai cửa.
NGHI NGỜ (góp ý, không bắt buộc sửa):
- HOP_DONG_API_KH.md:84 "(trước khi bật)" — cũng xảy ra khi chủ quán NÂNG số (2→3) → ghi "trước khi bật / nâng số". K1 nhẹ.
- HOP_DONG_API_KH.md:86 và BAO_APPKH.md:24 "Không đổi" kể "ví … gift card" — nhưng MUA gift card, nạp ví, mua thẻ trên App đều là POST /don nên vẫn
  bị chặn; đúng theo nghĩa "cửa" nhưng App KH dễ đọc nhầm; lời dưới ô Cài đặt (AppKhachHang.jsx:142) chỉ nói "Đặt đơn"; kế hoạch §1 có "mọi loại
  đơn App" nhưng câu hỏi §8 không. Nên thêm một câu. K1 / §8 nhẹ.
- HOP_DONG_API_KH.md:579–580 (10 lần / 10 phút): 403 CHUA_DONG_Y không tính lượt (cổng trước giuLuotDat, donApp.js:355) nhưng không được kể
  vào danh sách "không tính lượt"; đường 403 không bị giới hạn lượt, mỗi lần 2 lượt đọc CSDL. Nhẹ.
- donApp.js:7–10 chú thích "Luật 4xx" của datDon chưa nhắc 403 ở tầng route. Ngoài Phạm vi → Phát hiện.
- "Công tắc 0 → không chặn" ở xac-minh chỉ thử KHÔNG có dòng (D9), chưa thử '0' viết rõ. Rủi ro thấp (chung canDongY, có C5).
- Trần 9999 ở 4 chỗ: dongY.js:19 (\d{1,4}), lời lỗi settings.js:195, AppKhachHang.jsx:135 (max) và :138 (regex), trong khi đã có
  PHIEN_BAN_TOI_DA (dongY.js:10); chú thích :18 hứa "0…PHIEN_BAN_TOI_DA" mà mã không dùng hằng. Nên dựng vị từ từ hằng (LUAT §3).
- index.js:467 đọc 2 lượt CSDL mỗi đơn App, cả khi công tắc 0 — đã ghi Phát hiện; "chưa đo" chấp nhận được.
- C8 khoá luôn "403 cả khi khoá đã có đơn" — chủ ý, hợp đồng đã ghi; dời cổng xuống sau tra khoá thì phải sửa bài.
NGHIỆM THU: 11/11 mục có bằng chứng · mục thiếu: không có
  1. số do chủ quán đặt, ô Cài đặt › App KH: S1, S2, U1–U4. 2. mặc định 0 = TẮT: D9, C5, C7, S3 biên '0'. 3. không số cứng: dongY.js:23;
  VS-SO-CUNG. 4. khách mới thiếu / bản nhỏ → CHUA_DONG_Y, chưa tạo khách: D1, D2. 5. khách cũ không bị chặn đăng nhập / xem: C1, C9. 6. chặn
  POST /don → POST /toi/dong-y → tiếp: C2, C3, C4, C8. 7. hợp đồng v45, CHUA_DONG_Y lên bảng mã: ca v45 (188·0, gốc đỏ). 8. thư App KH:
  BAO_APPKH.md. 9. bài đỏ trên gốc: 14·12 / 186·2 / 148·1. 10. đột biến: 19 tên; tự chạy 3/3, còn lại tin 19/19. 11. ca K5: D3, D4, C4, C4b, C5, C7.
CHƯA SOÁT ĐƯỢC: không chạy npm test / --day-du (theo dặn); 16/19 đột biến chưa tự chạy; chưa thử App KH thật / iPhone với 403; LUAT §6 chưa có
  trong trang_thai: cong.js chay ĐẠT, /soat-bao-mat, 1–3 thao tác thử tay ô Cài đặt, báo cáo 7 mục; không đọc xoaTaiKhoan.js lượt này.
BÀI HỌC:
- KHOÁ: thu_HOPDONG_KH phép tổng quát: mọi mã route POST /don trả TRƯỚC datDon (trước tra khoa_gui) phải có tên trong vế TRỪ của "Luật 4xx"
  (ca v45b chỉ khoá CHUA_DONG_Y).
- KHOÁ: phép kiểm trần số cứng — vị từ có hằng tên (PHIEN_BAN_TOI_DA) thì regex / lời lỗi / max của ô không viết số tay.
- NGUYÊN TẮC (K4): thêm cổng trước một cửa "gom nhiều loại" (POST /don = món, thẻ, nạp, gift) → hợp đồng, thư App, lời trên màn kể đủ loại bị
  chặn; câu "X không đổi" phân biệt cửa với tính năng.
- NGUYÊN TẮC (K1): câu hợp đồng tả điều kiện kích hoạt ("trước khi bật") phải phủ mọi cách công tắc đổi trạng thái (bật VÀ nâng số).
```

### Sau vòng 2 (ĐẠT) — sửa chữ theo góp ý (không đổi mã chạy)
- `HOP_DONG_API_KH.md` Ghi chú v45: "(trước khi chủ quán bật / NÂNG số)"; thêm dòng "Chặn theo CỬA `POST /don` = MỌI loại đơn App: đồ uống, mua thẻ,
  nạp ví, mua gift card. 403 trả trước bước đếm lượt → KHÔNG tính vào 10 lần / 10 phút"; dòng "Mọi cửa khác" ghi rõ "xem điểm / số dư ví / đơn",
  "nhập gift card". Căn cứ: donApp.js:79–81 (dòng `the` / `nap` / `gift` trong giỏ POST /don), giuLuotDat gọi ở donApp.js:355 trong datDon,
  cổng ở routes/kh/index.js trước datDon. thu_HOPDONG_KH 188·0.
- `BAO_APPKH.md`: cùng hai ý (mọi loại đơn, không tính lượt) + "bật công tắc hoặc NÂNG số".
- KHÔNG làm: trần 9999 dựng từ PHIEN_BAN_TOI_DA (đổi mã + màn + build + neo đột biến; giá trị đang bằng nhau) → Phát hiện; ca '0' viết rõ ở
  xac-minh (chung canDongY, C5 đã khoá '0' ở POST /don); lời dưới ô Cài đặt (đổi client = build lại; câu "Đặt đơn" vẫn đúng) → Phát hiện.

## Phát hiện
- POST /don đọc thêm 2 lượt CSDL (Cài đặt + sổ đồng ý) mỗi đơn App, cả khi công tắc 0 (soát vòng 1). Chưa đo; nếu chậm thì đọc công tắc trước.
- Màn Cài đặt › App khách hàng hiện ô "bắt buộc đồng ý" cho cả quản lý, Lưu → 403 CHI_CHU_QUAN (cùng khuôn ô số ngày món mới). Có thể ẩn ô với quản lý ở việc sau.
- Trần số bản 9999 viết tay ở 4 chỗ (dongY.js chuanBatBuoc `\d{1,4}`, lời lỗi settings.js, AppKhachHang.jsx max + regex) trong khi đã có
  PHIEN_BAN_TOI_DA (dongY.js) — hiện bằng nhau; nên dựng từ hằng ở việc sau (soát vòng 2).
- Chú thích "Luật 4xx" đầu `server/utils/donApp.js` (ngoài Phạm vi) chưa nhắc 403 CHUA_DONG_Y trả ở tầng route trước datDon.
- Lời dưới ô Cài đặt chỉ nói "Đặt đơn" — có thể ghi rõ "mọi đơn App (đồ uống, thẻ, nạp, gift card)" ở lần sửa màn sau.
