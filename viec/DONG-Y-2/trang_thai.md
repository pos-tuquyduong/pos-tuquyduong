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

## Soát bảo mật
/soat-bao-mat (10.12.2026): MỘT subagent general-purpose chỉ đọc, lời nhắc security-review nguyên văn + "Tiền lệ của kho này". Trước lọc: 0 lỗ hổng ·
sau lọc: 0 (không có lỗ hổng nào → không cần bước 3 lọc báo nhầm). Báo cáo NGUYÊN VĂN:

```
No vulnerabilities found

Phạm vi đã đọc: `git diff bd037d10^ HEAD -- server client/src`, `server/utils/maKhach.js` hàm xacMinhMa (dòng 165–245), `server/routes/kh/index.js`
(dòng 100–130 xac-minh, dòng 262 `router.use(xacThucKhach)`, dòng 463–468 POST /don), `server/routes/settings.js` PUT / (dòng 144–197), `server/utils/dongY.js`.

Các hướng tấn công đã xét và lý do loại:
1. Dò mã OTP qua câu trả lời CHUA_DONG_Y (maKhach.js, cổng mới nằm sau CAN_TEN và trước `giu`). Cổng chỉ chạy trong nhánh `if (dung && !khach)`,
   tức là chỉ khi mã đã đúng. Mã sai không vào nhánh này: nó đi tiếp tới `giu`, bị trừ một lượt thử rồi trả MA_SAI. Vì vậy CHUA_DONG_Y không cho kẻ
   tấn công cách dò mã mà không tốn lượt. Lối này cũng không lộ thêm gì so với CAN_TEN đã có sẵn: cả hai cùng cho người đã cầm mã đúng biết SĐT chưa
   là khách.
2. Lách cổng khi đăng ký: gửi dong_y_chinh_sach sai dạng (0, "5", 1.5, {}) thì chuanPhienBan trả YEU_CAU_KHONG_HOP_LE trước khi tới cổng; không gửi
   trường này thì `dy ?? null` thành null, và `!(null >= N)` là true, nên bị chặn; số đồng ý là lời khách tự khai theo đúng thiết kế đã có từ
   DONG-Y-1 — không phải lỗ phân quyền; khách cũ không đi qua bước này, và không có đường tạo tài khoản App nào khác ngoài xacMinhMa.
3. POST /api/kh/don: route nằm sau `router.use(xacThucKhach)`, khachId lấy từ `req.khach.id` của token, không từ thân yêu cầu → không ai đọc / ghi
   được sổ đồng ý của khách khác. Cổng chạy trước datDon nên không ghi gì. Grep: datDon chỉ được gọi ở một chỗ này.
4. Ghi Cài đặt dong_y_bat_buoc: chỉ qua PUT /settings (authenticate + checkPermission('manage_settings') + `role !== 'owner'` → 403); giá trị kiểm
   bằng /^\d{1,4}$/; mọi câu SQL dùng tham số `?` — không SQL injection; đường đọc (canDongY) cùng vị từ chuanBatBuoc, giá trị hỏng coi là 0 (tắt)
   — mặc định "mở" nhưng chỉ chủ quán ghi được nên không phải lỗ bảo mật.
5. Lộ dữ liệu: mã lỗi mới chỉ trả {error, code} cố định trong loi.js. Màn quầy AppKhachHang.jsx chỉ là ô nhập số, không dangerouslySetInnerHTML
   → không XSS.
Kết luận: không có phát hiện nào đạt độ tin cậy ≥ 0.7.
```

SOÁT BẢO MẬT: ĐẠT

## Nghiệm thu — đếm từng mục (phiếu `## Nghiệm thu`)
1. Số bản do chủ quán đặt, ô Cài đặt › App khách hàng, mặc định 0 = TẮT, không số cứng → thu_DONGY2 S1 (chủ quán lưu), S2 (quản lý 403), S3 (sai 400, biên
   0 / 9999), D9 / C5 / C7 (vắng / 0 = tắt); thu_NHUCAU1 U1–U4 (ô, lưu đúng khoá, nút khoá khi sai, lỗi tải không hiện 0); đột biến VS-SO-CUNG,
   VS-MAC-DINH-BAT, BV-QUYEN-CHU, BV-KIEM-SO, BV-O-SO, VS-SAI-KHOA, VS-NUT-KHONG-KHOA, VS-LOI-LA-0.
2. Khách MỚI không gửi / gửi bản nhỏ hơn → CHUA_DONG_Y, chưa tạo khách → D1 (403, không khách, mã chưa dùng, 0 lượt, không quà / giới thiệu), D2 (bản 1 < 2);
   đột biến BV-CHAN-DANG-KY, VS-CHAN-SAU-LUOT, VS-CHAN-TRUOC-MA, VS-DONG-Y-TRUOC-TEN, VS-NULL-LA-DU, VS-MA-400.
3. Khách CŨ chưa đồng ý KHÔNG bị chặn đăng nhập / xem → C1 (mã, đặt mật khẩu, mật khẩu, /toi, /diem, /don, /vi, báo giá), C9 (xoá TK); VS-CHAN-KHACH-CU.
4. Chặn cửa kế hoạch chọn (POST /don, chủ quán duyệt 10.12) → POST /toi/dong-y → làm tiếp → C2 (403, 0 đơn, ví không đổi), C3 (bản 1 < 2), C4 (đồng ý → 200 + 1 đơn),
   C8 (gửi lại khoá cũ: 403 rồi đồng ý → đúng đơn cũ, ví trừ một lần); BV-CHAN-DAT-DON.
5. Hợp đồng số kế tiếp (v45), CHUA_DONG_Y từ "Đã hẹn" lên bảng mã lỗi → thu_HOPDONG_KH ca v45 + ca v45 Luật 4xx (188·0; gốc 186·2).
6. Thư App KH → `viec/DONG-Y-2/BAO_APPKH.md` (đọc tay; chủ quán chuyển).
7. Bài thử đỏ trên gốc + đột biến → `bang_chung_do.txt` (14·12 / 186·2 / 148·1); đột biến 19/19 BẮT (17 lượt 1 + 2 sau sửa bản đột biến).
8. Ca K5: đã đồng ý bản ≥ bắt buộc → D3 (= biên), D4 (>), C4, C4b; công tắc 0 → không chặn gì → D9, C5, C7, C8 lần đầu; VS-BANG-LA-THIEU, VS-TAT-VAN-CHAN.
→ 8/8 mục có bằng chứng.

## Bài học
Sự cố của việc này: (a) kho mây NÔNG → 3 bài đọc lịch sử (thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1) đỏ oan ở hook dừng, `--day-du` chạy nền bị cắt ở giới hạn
thời gian; (b) 2 đột biến hỏng (VS-SO-CUNG sai cú pháp `||` trộn `??` → LẠC; VS-TAT-VAN-CHAN tương đương vì `null >= 0` → SỐNG); (c) soát vòng 1 bắt
hợp đồng "Luật 4xx" thiếu 403 CHUA_DONG_Y (cổng đứng trước chỗ tra khoa_gui) + 2 lỗi chữ; (d) người gác chặn: B-CHUONGTRINH (`until`, `pgrep`,
`xargs`, `fold`), GIT-LENH (`rev-list`), B-BIMAT-CHU (chạy thu_HOPDONG_KH.js có cụm bí mật khi chưa commit), B-PHANTICH (python + git status nối nhau).
- KHOÁ (đã làm, trong Phạm vi): ca thu_HOPDONG_KH "Luật 4xx kể 403 CHUA_DONG_Y là ngoại lệ; Ghi chú v45 trỏ Luật 4xx; v39 hết TUỲ CHỌN trần" — đỏ trên
  gốc (186·2) và trên HEAD trước sửa chữ (187·1).
- KHOÁ (đề xuất, chưa làm — cần phân tích route): thu_HOPDONG_KH phép tổng quát "mọi mã `bao(res, X)` trong POST /don đứng TRƯỚC datDon phải có tên trong vế
  TRỪ của Luật 4xx" — ca đỏ: gỡ `403 \`CHUA_DONG_Y\`` khỏi vế TRỪ (soát vòng 2).
- KHOÁ (đề xuất, ngoài việc này): phép kiểm "vị từ có hằng tên (PHIEN_BAN_TOI_DA) thì regex / lời lỗi / max của ô không viết số tay" — dongY.js chuanBatBuoc
  `\d{1,4}`, settings.js lời lỗi 9999, AppKhachHang.jsx max + regex (soát vòng 2; Phát hiện).
- NGUYÊN TẮC (đề xuất KHUON_LOI.md K4, ngoài Phạm vi): "Đặt cổng TRƯỚC đoạn trả lại kết quả cũ theo khoá chống trùng = đổi lời hứa idempotent → grep hợp
  đồng mọi câu '4xx = chưa tạo' / 'gửi lại cùng khoá' và sửa cùng PR; cửa gom nhiều loại (POST /don = món, thẻ, nạp, gift) thì kể đủ loại bị chặn." Đã gây:
  DONG-Y-2 soát vòng 1–2.
- NGUYÊN TẮC (đề xuất KHUON_LOI.md K3, ngoài Phạm vi): "Đột biến 'nới phép' có thể TƯƠNG ĐƯƠNG do ép kiểu JS (`null >= 0` đúng) — SỐNG thì truy xem có
  đầu vào nào phân biệt được không; không có thì ghi 'vế này không ca nào giữ' và chọn đột biến khác ĐÚNG tên." Đã gây: VS-TAT-VAN-CHAN.
- NGUYÊN TẮC (đề xuất cho skill /lam-viec bước 1 hoặc K2, ngoài Phạm vi): kho mây nông làm bài đọc lịch sử đỏ oan dù FETCH_HEAD = HEAD (bước 1.3 chỉ
  `--unshallow` khi lệch hai phía) → khi `git rev-parse --is-shallow-repository` in true thì `git fetch -q --unshallow origin viec/<MÃ>` TRƯỚC `npm test`.
- BỎ: VS-SO-CUNG sai cú pháp — công cụ đột biến đã tự báo LẠC (đúng thiết kế), sửa một lần.
- BỎ: các lệnh bị người gác chặn — luật đã có (lệnh đứng một mình, commit trước khi chạy file có cụm bí mật); đổi cách viết là qua.

## Báo cáo 7 mục
VIỆC:        DONG-Y-2 — bắt buộc đồng ý Chính sách riêng tư (`CHUA_DONG_Y`, hợp đồng v45)
ĐÃ SỬA:      server/utils/dongY.js:13,19,21–25 — KHOA_BAT_BUOC `dong_y_bat_buoc`, chuanBatBuoc (0–9999), canDongY (MỘT vị từ "chặn": bắt buộc > 0 và số đã đồng ý < bắt buộc;
             đọc Cài đặt mỗi lần; vắng / hỏng = 0 = tắt)
             server/utils/maKhach.js:204 — khách MỚI (mã đúng, SĐT chưa là khách) thiếu / bản nhỏ → CHUA_DONG_Y, SAU CAN_TEN, TRƯỚC giữ lượt (chưa tạo khách, chưa tiêu mã)
             server/routes/kh/index.js:467 — POST /don: khách chưa đồng ý đủ → 403 CHUA_DONG_Y trước datDon (không ghi gì)
             server/routes/kh/loi.js:24 — CHUA_DONG_Y 403
             server/routes/settings.js:191–197 (khối if 192) — dong_y_bat_buoc chỉ chủ quán (403 CHI_CHU_QUAN), số sai → 400 CAI_DAT_KHONG_HOP_LE, trước khi ghi
             client/src/pages/CaiDat/AppKhachHang.jsx — ô số "Bắt buộc đồng ý… từ bản số" + nút Lưu riêng; client/dist build lại (index-BvOpOqed.js)
             HOP_DONG_API_KH.md — v45: ma_loi + bảng mã + dòng bảng xac-minh / POST /don + Ghi chú v45 + Luật 4xx (403 là ngoại lệ) + "Đã hẹn" + nhật ký
             kiem_tra_truoc_khi_giao.js — thêm chayBaiThat('cong_cu/thu_DONGY2.js') (chỉ THÊM phép)
BÀI THỬ:     chạy trên bản chưa vá (9490226) → ĐỎ: thu_DONGY2 14 đạt · 12 hỏng (S2, S3, D1×3, D2, D5, C2, C3, C4, C7, C8); thu_HOPDONG_KH 186 · 2 (ca v45, v45 Luật 4xx);
             thu_NHUCAU1 148 · 1 (U1). Sau khi vá → XANH: 26 · 0, 188 · 0, 152 · 0. Đột biến 19/19 BẮT (đối chứng xanh). npm test -- --day-du: PASS 210 · FAIL 0 · CẢNH BÁO 1.
ĐÃ RÀ K4:    canDongY → 2 chỗ gọi (maKhach.js:204, routes/kh/index.js:467); tạo khách App chỉ maKhach.js (taoKhach khác là route nhân viên); tạo đơn App chỉ
             datDon ← POST /don; ghi pos_settings khoá này chỉ PUT /settings; grep hợp đồng "4xx|chưa tạo đơn|xử lý như lần đầu|TUỲ CHỌN" → 376, 465, 573, 581
             đã khớp, 791 / 809 nhật ký giữ; "TUỲ CHỌN" hoa còn 0. Chưa xử lý (ngoài Phạm vi): chú thích Luật 4xx đầu donApp.js → Phát hiện.
CHƯA KIỂM:   - Chưa thử với App KH thật / iPhone: App hiện tại chưa xử lý 403 CHUA_DONG_Y → chủ quán CHỈ gõ số SAU khi App KH báo lại (BAO_APPKH.md).
             - Chưa thử trên Turso / Render thật (bài thử chạy CSDL libsql tạm).
             - Màn Cài đặt chỉ thử bằng khung esbuild + api giả (thu_NHUCAU1), chưa bấm tay trên điện thoại.
             - Dòng "CẢNH BÁO 1" của bộ kiểm: chưa đọc nội dung (lọc đầu ra chỉ giữ dòng ĐẾM) — không đổi PASS / FAIL.
             - Vế `batBuoc > 0` trong canDongY không ca nào giữ riêng (đột biến bỏ vế là tương đương do `null >= 0`).
             - 4 cửa "CHỜ CHỦ QUÁN CHỌN" (nhận điểm, nhận mã bill, đổi quà, nhập gift card) KHÔNG làm — đúng phiếu.
GIT:         (ghi sau khi chạy cổng — xem dưới)
BÀI HỌC:     KHOÁ 3 (1 đã làm, 2 đề xuất) · NGUYÊN TẮC 3 (đề xuất) · BỎ 2 — chi tiết ở ## Bài học

## Thử tay cho chủ quán (điện thoại, sau khi gộp)
1. Đăng nhập POS bằng tài khoản CHỦ QUÁN → Cài đặt › App khách hàng: thấy ô "Bắt buộc đồng ý Chính sách riêng tư từ bản số" hiện 0. ĐỪNG đổi số lúc này.
2. Gõ "abc" hoặc để trống → nút Lưu xám (bấm không được). Gõ lại 0 → Lưu → báo "Đã tắt bắt buộc đồng ý chính sách".
3. Chỉ khi App KH báo "đã xử lý CHUA_DONG_Y, bản chính sách là số N" mới gõ N → Lưu.

# PHẦN 2 — chặn thêm 4 cửa + câu giải thích (chủ quán duyệt 10.12 18:52) — làm 11.12.2026

## Bước 1 — đối chiếu (11.12.2026 ~04:44 UTC)
- Nhánh viec/DONG-Y-2, cây sạch. HEAD 36b1084 · FETCH_HEAD 36b1084 — bằng nhau, không kéo. Commit f5e946c9 của phiên cũ KHÔNG có trong lịch sử (bỏ, đúng lời dặn).
```
36b1084 PHIEU: DONG-Y-2 — chủ quán duyệt chặn thêm 4 cửa App + câu giải thích khi khách bấm (10.12 18:52)
909366d DONG-Y-2: soat bao mat DAT (0 lo hong), nghiem thu 8/8, bai hoc, bao cao 7 muc
5d833c3 DONG-Y-2: soat vong 2 DAT — chep bao cao, lam ro chu hop dong + thu App KH (moi loai don, khong tinh luot, nang so)
```
- Kho nông (`--is-shallow-repository` true) → trước `npm test` đã `git fetch -q --unshallow origin viec/DONG-Y-2` (bài học phiên trước).

## Kế hoạch phần 2 — `ke_hoach.md` mục 9; soát kế hoạch (agent phụ chỉ đọc, 11.12)
- Agent: không ra ngoài Phạm vi; không có cách ngắn hơn (gộp đường thành mảng làm bài quét [I4] đỏ). Điểm đã sửa theo agent: E3 dùng `ma_bam` riêng mỗi lần
  (đã sửa trước khi nhận báo cáo); thêm E6 "quầy đổi quà không bị chặn" + đột biến VS-CHAN-CA-QUAY; C1 thêm `GET /menu`; thư App KH viết lại hết (mục "Hai cửa",
  "Không đổi", câu "CHƯA quyết", dòng báo lại); lời dưới ô Cài đặt (AppKhachHang.jsx) kể đủ 5 cửa + build dist; chú thích dongY.js + dòng mô tả bài trong
  bộ kiểm; hợp đồng thêm `CHUA_DONG_Y` vào lỗi riêng của gift card, đổi quà, nhận mã bill / nhận điểm.
- Ca "nhập gift card không tốn lượt": lúc đầu bỏ với lý do SAI ("bộ nhớ, không đọc được") — soát vòng 1 bắt; đã thêm E4d (đo từ ngoài: 5 lần 403 cùng IP rồi lần 6 không 429).
- `PHIEN_BAN` giữ 45: v45 chưa gộp, phần 2 cùng PR. Không đọc được main (người gác chặn fetch main / gh) → chat kiểm số lúc gộp.

## Bước 4–7 phần 2
- Bài thử viết TRƯỚC (3931792, 94e8d29, 65f90f7, 60bb479), đỏ trên gốc 9490226 và trên HEAD trước vá (nguyên văn ở `bang_chung_do.txt`):
  thu_DONGY2 gốc 23·17, HEAD trước vá 34·5; thu_HOPDONG_KH gốc 186·3, HEAD trước vá 188·1. Sau vá: 40·0, 189·0.
- Sửa code (7504ff5): `server/routes/kh/index.js` — hàm cổng `chanChuaDongY` (sau `router.use(xacThucKhach)`, CÙNG canDongY), gắn đối số thứ hai của
  `POST /gift-card/nhap`, `/qua/:id/doi`, `/don` (thay dòng viết tại chỗ), `/nhan-ma-bill`, `/nhan-diem` (trước giữ lượt); `server/routes/kh/loi.js` — câu
  "Để tiếp tục, bạn cần đọc và đồng ý Chính sách của quán". Chữ (a47d5da, fe09c52): hợp đồng v45, BAO_APPKH.md, AppKhachHang.jsx + dist (index-BLUm0zbq.js),
  chú thích dongY.js, dòng mô tả bài trong kiem_tra_truoc_khi_giao.js (chỉ chú thích).

### Bảng chỗ vá phần 2 → đột biến (thêm vào `dot_bien.py`, tổng 26)
| Chỗ vá | Đột biến | Ca phải bắt |
|---|---|---|
| index.js — cổng ở POST /don (neo mới: đối số chanChuaDongY) | BV-CHAN-DAT-DON | C2 |
| index.js — cổng ở POST /nhan-diem | BV-CHAN-NHAN-DIEM | E1a |
| index.js — cổng ở POST /nhan-ma-bill | BV-CHAN-NHAN-MA-BILL | E2a |
| index.js — cổng ở POST /qua/:id/doi | BV-CHAN-DOI-QUA | E3a |
| index.js — cổng ở POST /gift-card/nhap | BV-CHAN-GIFT-NHAP | E4a |
| index.js — cổng TRƯỚC giữ lượt nhận mã | VS-CHAN-SAU-GIU-LUOT | E1a / E2a (lượt 0→1) |
| index.js — cổng chỉ ở cửa App, không ở hàm dùng chung với quầy | VS-CHAN-CA-QUAY | E6 |
| loi.js — MỘT câu giải thích mới | VS-LOI-CU | E5 |

Tên đột biến phần 2: BV-CHAN-NHAN-DIEM, BV-CHAN-NHAN-MA-BILL, BV-CHAN-DOI-QUA, BV-CHAN-GIFT-NHAP, VS-CHAN-SAU-GIU-LUOT, VS-CHAN-CA-QUAY, VS-LOI-CU (BV-CHAN-DAT-DON đổi neo).
- Đột biến cả bộ (11.12): ĐỐI CHỨNG thu_DONGY2 40·0, thu_NHUCAU1 152·0 → **26/26 BẮT** (lượt đầu, không sửa bản đột biến).

## Soát độc lập phần 2 — vòng 1 (/ra-soat, agent general-purpose, 11.12.2026) — báo cáo NGUYÊN VĂN
```
KHÔNG ĐẠT. Chỉ còn lỗi nhẹ: code tiền đúng, lỗi nằm ở bài thử và vài câu chữ cũ.

Tóm tắt dễ hiểu: phần 2 chặn đúng 4 cửa App bằng một cổng chung, và câu báo lỗi đã đổi đúng. Bài thử đỏ trên gốc, xanh trên HEAD; mình đã tự chạy lại để kiểm. Có hai chỗ thiếu khoá:
- Phiếu hứa "quầy không đổi", nhưng bài thử chỉ khoá điều này cho đổi quà. Nhập gift card và nhận điểm ở quầy dùng chung hàm với App mà không có ca nào canh. Mình gắn thử đột biến "chặn luôn ở quầy" và bài thử vẫn xanh.
- Còn vài câu chữ cũ "CHỈ chặn POST /don" / "hai cửa" trong bài thử.

ĐẠT / KHÔNG ĐẠT: KHÔNG ĐẠT — chỉ lỗi NHẸ (luật 6.5: vòng sửa 4 làm luôn được). Code server đúng.

LỖI TÌM ĐƯỢC:
1. cong_cu/thu_DONGY2.js:346-354 (E6) và viec/DONG-Y-2/ke_hoach.md mục 9, dòng cuối "K5 — phải KHÔNG bị chặn: … quầy"
   — "Quầy không đổi" mới khoá cho 1/4 hàm dùng chung (doiQua). Ba hàm App và quầy dùng chung chưa có ca nào:
     · G.nhapCoGioiHan (server/utils/giftCard.js:166; quầy gọi ở server/routes/gift-card.js:86-90)
     · nhanDiemMaBill (server/routes/signup-codes.js:173-174)
     · nhanMaUuDai (signup-codes.js:323-324)
   Mình đo bằng đột biến tự dựng trong bản sao tạm, dùng lại hàm chay() của dot_bien.py:
     · THU-GIFT-CA-QUAY (thêm canDongY đầu nhapCoGioiHan, giữ cổng route) → SỐNG, bài xanh trọn
     · THU-DIEM-CA-QUAY (thêm canDongY vào nhanDiemMaBill sau kiểm SĐT) → SỐNG
   Hiện code đúng (diff 36b1084..HEAD không đụng file quầy nào), nhưng sau này lỡ dời cổng vào hàm dùng chung thì quầy hết nhập gift card / nhận điểm mà máy không báo.
   — khuôn K3 + K5 (mỗi luồng "phải KHÔNG bị chặn" một ca + đột biến), K4 (cùng khuôn với doiQua mà chỉ vá một chỗ)
2. cong_cu/thu_DONGY2.js:233 — tiêu đề khối vẫn ghi "[C] khách CŨ chưa đồng ý — KHÔNG chặn đăng nhập / xem; CHỈ chặn POST /don", sai với phần 2.
   cong_cu/thu_HOPDONG_KH.js:236 và :245 — tên ca v45 vẫn ghi "Ghi chú v45 (…, hai cửa, …)".
   — K4 (sửa một câu thì grep cả file tìm câu cùng nghĩa) / K1 (chú thích là khẳng định)
3. viec/DONG-Y-2/trang_thai.md phần 2, mục "Kế hoạch phần 2", ý "Không làm theo agent" — lý do bỏ ca "nhập gift card không tốn lượt" là "giới hạn trong bộ nhớ, bài thử không đọc được". Lý do này sai.
   · Bài chạy cùng tiến trình nên require được ./gioiHanDangNhap.
   · Hoặc thử từ ngoài: gọi (a) đủ 5 lần, đồng ý, rồi gọi (c) phải ra 404 GIFT_KHONG_CO chứ không phải 429.
   Vì vậy câu hợp đồng HOP_DONG_API_KH.md:90 "không giữ lượt thử của cửa" ở cửa gift card chưa có ca nào, dù viết được.
   — K1 + K3
4. cong_cu/thu_HOPDONG_KH.js, ca v45 phần 2 (biến dongKhac) — chỉ soát DÒNG VẬT LÝ ĐẦU của gạch "- Mọi cửa khác". Dòng nối tiếp (HOP_DONG:94) không được soát, nên ghi "nhận điểm" sang dòng 2 vẫn xanh.
   — K3 nhẹ. Gợi ý: lấy cả gạch tới gạch "- " kế tiếp, rồi bỏ cụm "tại quầy".

NGHI NGỜ:
- HOP_DONG:92 và BAO_APPKH dặn App "đổi quà làm lại CÙNG ma_bam". E3 lại cố ý dùng ma_bam khác nhau mỗi lần (thu_DONGY2.js:323), nên không ca nào chứng minh "403 rồi gửi lại cùng ma_bam → 200". Hiện được bảo vệ gián tiếp: E3a kiểm điểm không đổi (cổng nằm trước doiQua, kh/index.js:417). Nên thêm một ca: (a) và (c) cùng ma_bam.
- E1b/E1c/E2b/E2c chỉ chứng minh cửa không bị chặn qua mã lỗi của chính cửa ("chương trình tắt"), không chạy luồng nhận điểm thật. Chấp nhận được vì cổng là middleware đứng trước handler (index.js:503-504).
- PHIEN_BAN giữ 45 cho phần 2 (HOP_DONG:3, nhật ký :919). Nếu main đã có v45 khác thì lúc gộp phải đổi số (ke_hoach P8 đã ghi chat kiểm).
- Gợi ý nhỏ, không phải lỗi: khi công tắc = 0, chanChuaDongY (index.js:267-273) vẫn đọc docDongY — 2 truy vấn mỗi lần gọi 5 cửa. Chưa đo thì không cần sửa (luật 1.3).

NGHIỆM THU: 10/11 mục có bằng chứng · mục thiếu: (3) "Quầy KHÔNG đổi" — chỉ có một phần.
 1. Chặn 4 cửa bằng CÙNG canDongY — index.js:267-273 (một cổng), gắn ở :278, :417, :476, :503, :504. Ca E1a–E4a; mình tự chạy → 40·0. ✓
 2. Đăng nhập, xem menu / điểm / ví / đơn vẫn được — C1 (thu_DONGY2.js:240-247: /toi, /diem, /don, /vi, báo giá, /qua, /gift-card/da-mua, /menu, đăng nhập mã + mật khẩu). Probe chặn toàn bộ → C1 BẮT. ✓
 3. Quầy KHÔNG đổi — diff không đụng file quầy. Ca: chỉ E6 (đổi quà) + VS-CHAN-CA-QUAY; gift card và nhận điểm ở quầy không có ca (lỗi 1). ◐
 4. Hợp đồng: CHUA_DONG_Y ở 4 cửa + ghi chú — HOP_DONG:39, 47, 59, 60, 87-90, 229, 267, 675, 684, 778; ca v45 phần 2; mình chạy HEAD 189·0, gốc 186·3. ✓
 5. App xử lý giống /don — HOP_DONG:91-93, BAO_APPKH mục "App xử lý một cách cho MỌI cửa". ✓
 6. Mỗi cửa 3 ca (chặn khi bật / không chặn khi 0 / không chặn khi đã đồng ý) — E1–E4 a/b/c (thu_DONGY2.js:322-338). ✓
 7. MỘT câu ở loi.js cho mọi cửa — loi.js:24; E5 kiểm 6 lần, câu viết tay; mã đăng ký đi qua bao() (index.js:124, maKhach.js:204). ✓
 8. Hợp đồng ghi: hiện câu + mở màn đồng ý + làm lại thao tác — HOP_DONG:91-93; ca HOPDONG kiểm "làm lại" + câu khớp loi.js. ✓
 9. Đột biến gỡ chặn từng cửa — BV-CHAN-NHAN-DIEM / NHAN-MA-BILL / DOI-QUA / GIFT-NHAP / DAT-DON. Mình chạy 7 đột biến phần 2 (BV-CHAN-NHAN-DIEM, BV-CHAN-NHAN-MA-BILL, BV-CHAN-DOI-QUA, BV-CHAN-GIFT-NHAP, VS-CHAN-SAU-GIU-LUOT, VS-CHAN-CA-QUAY, VS-LOI-CU): 7/7 BẮT, đối chứng 40·0. ✓
10. Bài thử đỏ trên gốc — mình chạy lại thu_DONGY2 trên cây gốc 9490226 → 23·17, đỏ đúng E1a–E4a, E5. Khớp bang_chung_do.txt:52-58. SỐ CA cuối là 40 / 189 (cong.js:337-338 lấy dòng cuối). ✓
11. Thư App KH — viec/DONG-Y-2/BAO_APPKH.md viết lại đủ 5 cửa, có dòng xin App báo lại. ✓

Trả lời từng câu soát:
1. K3 — giá trị bài thử: bài kiểm hành vi (403 + dấu vết không đổi: lượt, điểm, ví), không dò marker. Marker suông không làm xanh được: E*a đòi 403 và đòi dấu vết không đổi; VS-CHAN-SAU-GIU-LUOT bắt trường hợp cổng đặt sau bước giữ lượt.
2. K4 — đường song song: router /api/kh có 23 cửa có token (index.js:262-571).
   · Cửa ghi tiền / điểm / ví / ưu đãi do khách chủ động: 6 → 5 đã chặn + /don/:ma/huy (cố ý không chặn, hoàn tiền).
   · /danh-gia/* không cộng điểm (utils/danhGia.js không có diem / points / vi).
   · /api/pos/signup-codes/nhan-diem và /claim cần nhân viên hoặc khoá dịch vụ (signup-codes.js:173, 323; auth.js:162) — khách không gọi được.
   · Thưởng giới thiệu là voucher phát bị động khi đơn hoàn tất (gioiThieu.js:6) — không phải cửa khách bấm.
   · Câu cũ còn sót: 3 chỗ (lỗi 2). Hợp đồng / thư / màn Cài đặt / dist: không còn câu "chỉ /don".
3. K5 — luồng hợp lệ: công tắc 0 (E*b), đã đồng ý (E*c), /toi/dong-y không bị chặn (E*c gọi được 200), xem (C1), xoá tài khoản (C9), quầy đổi quà (E6). Không luồng nào bị chặn oan trong code hiện tại. Thiếu ca: quầy nhập gift card / nhận điểm / nhận mã bill (lỗi 1).
4. K1 — khẳng định: lỗi 2 và lỗi 3. Các câu khác mình đã đối chiếu và thấy đúng: dongY.js:6-7; index.js:264-266, :475, :503; HOP_DONG:87-94; BAO_APPKH "mã sống 5 phút" (maKhach.js:19).
5. Đường tiền: cổng chỉ đọc req.khach.id từ token + Cài đặt; không có trường tiền mới nào lấy từ client.
6. P1: AppKhachHang.jsx và dist cùng commit fe09c524; index.html trỏ index-BLUm0zbq.js; bundle có câu mới; trong dist/assets không còn bundle cũ.
8. Đơn giản: một middleware ~8 dòng thay một dòng viết tại chỗ — gọn, đúng chỗ (routes/kh/index.js), không lan ra ngoài phạm vi phiếu. Không có gì cần gọn hơn; chỉ có gợi ý nhỏ về 2 truy vấn ở mục NGHI NGỜ.

CHƯA SOÁT ĐƯỢC:
- Không chạy npm test / --day-du (đang chạy nền theo lời dặn), nên chưa so băm dist với src bằng máy; mới đối chiếu theo commit + chuỗi trong bundle.
- Không chạy cong.js chay.
- Không chạy lại đủ 26 đột biến; chỉ chạy 7 đột biến phần 2 + 4 đột biến tự dựng (THU-GIFT-CA-QUAY SỐNG, THU-DIEM-CA-QUAY SỐNG, THU-SAI-KHACH BẮT ở C4, THU-CHAN-HET BẮT ở C1), file nháp ở /tmp/claude-0/s/621545596276/scratchpad/do_them.py và /tmp/claude-0/s/621545596276/scratchpad/do_them2.py.
- Không đọc được main nên không biết số hợp đồng ở main.
- App KH thật (TestFlight) xử lý CHUA_DONG_Y ở 4 cửa ra sao: ngoài kho.
- CHECKLIST_CODE.md chỉ đối chiếu các mục CLAUDE.md trỏ tới (P1, P3/P4, E11-13), chưa đọc hết A–P.

BÀI HỌC:
- KHOÁ: khi cổng đặt ở route App mà hàm sau nó dùng chung với quầy, mỗi hàm dùng chung cần một ca "quầy KHÔNG bị chặn" + một đột biến "cổng nhét vào hàm chung". Phần 2 làm cho doiQua mà bỏ nhapCoGioiHan / nhanDiemMaBill / nhanMaUuDai. Đề xuất thêm E7 (quầy nhập gift card), E8 (quầy nhận điểm / nhận mã bill) + VS-GIFT-CA-QUAY, VS-DIEM-CA-QUAY.
- NGUYÊN TẮC (KHUON_LOI K3): "bài thử không đọc được trạng thái trong bộ nhớ" chưa phải lý do để ghi CHƯA KIỂM — thường đo được từ ngoài qua trần lượt (gọi N lần rồi xem có 429 không) hoặc require module trong cùng tiến trình.
- NGUYÊN TẮC (K4): mở rộng phạm vi một luật ("chỉ /don" → 5 cửa) thì grep cả TÊN MỤC / TÊN CA của bài thử, không chỉ chú thích đầu file (thu_DONGY2.js:233 sót).
```

### Vòng sửa 1 phần 2 (11.12.2026) — chỉ bài thử + chữ, KHÔNG đổi mã chạy
- Lỗi 1 (quầy chỉ khoá cho doiQua): thêm E7 (quầy nhập gift card → 404 GIFT_KHONG_CO), E8 (quầy nhận điểm → 400 NHANDIEM_DANG_TAT, nhận mã bill → 400
  UU_DAI_DANG_TAT) cho khách CHƯA đồng ý khi bật 2; đột biến VS-GIFT-CA-QUAY (cổng đầu nhapCoGioiHan) → E7, VS-DIEM-CA-QUAY (cổng trong nhanDiemMaBill) → E8,
  VS-MA-BILL-CA-QUAY (cổng trong nhanMaUuDai) → E8.
- Lỗi 2: tên khối [C] của thu_DONGY2 + chú thích / tên ca v45 của thu_HOPDONG_KH bỏ "CHỈ chặn POST /don" / "hai cửa".
- Lỗi 3: câu lý do sai trong mục "Kế hoạch phần 2" đã sửa; thêm E4d (5 lần 403 cùng IP thật → đồng ý → lần 6 vẫn 404, không 429) + đột biến VS-GIFT-SAU-GIU-LUOT
  (cổng dời vào nhapCoGioiHan SAU giữ lượt) → E4d.
- Lỗi 4: ca "v45 phần 2" đọc CẢ gạch "- Mọi cửa khác" (mọi dòng nối tiếp), bỏ vế "Quầy không đổi (…)". Kiểm tay bằng node: khối đọc ra hết 2 dòng.
- Nghi ngờ ma_bam: E3 (a) và (c) CÙNG ma_bam → chứng minh "403 rồi làm lại cùng ma_bam → 200" (trên gốc E3c đỏ 409 DA_DOI_ROI).
- Không làm: 2 truy vấn khi công tắc 0 (chưa đo — giữ Phát hiện cũ); PHIEN_BAN (chat kiểm lúc gộp).
- Bằng chứng: gốc 9490226 → thu_DONGY2 24·19, thu_HOPDONG_KH 186·3; HEAD 3a9dcac4 → 43·0, 189·0 (bang_chung_do.txt, SỐ CA 43 / 189).
- Đột biến cả bộ: ĐỐI CHỨNG 43·0 / 152·0 → **30/30 BẮT**. Tên mới: VS-GIFT-CA-QUAY, VS-DIEM-CA-QUAY, VS-MA-BILL-CA-QUAY, VS-GIFT-SAU-GIU-LUOT.

| Chỗ vá (vòng sửa 1) | Đột biến | Ca phải bắt |
|---|---|---|
| cổng không ở hàm chung nhapCoGioiHan (quầy gift card) | VS-GIFT-CA-QUAY | E7 |
| cổng không ở hàm chung nhanDiemMaBill (quầy nhận điểm) | VS-DIEM-CA-QUAY | E8 |
| cổng không ở hàm chung nhanMaUuDai (quầy nhận mã bill) | VS-MA-BILL-CA-QUAY | E8 |
| cổng gift card TRƯỚC giữ lượt sai | VS-GIFT-SAU-GIU-LUOT | E4d |
- Kiểm trước vòng sửa (HEAD 2fdb5cf1): `npm test -- --day-du` → ĐẾM PASS 210 · FAIL 0 · CẢNH BÁO 1.

## Soát độc lập phần 2 — vòng 2 (/ra-soat, agent general-purpose mới, 11.12.2026) — báo cáo NGUYÊN VĂN
```
KHÔNG ĐẠT (chỉ một lỗi nhẹ, nằm ở bài thử; mã chạy đúng)

Tóm tắt: cả 4 lỗi của vòng 1 đã được sửa đúng. Mình kiểm lại bằng cách chạy bài và cài đột biến: 4 đột biến mới đều bị bắt, 8 đột biến cũ của phần 2 cũng bị bắt, và lỗi 4 (hợp đồng chỉ đọc dòng đầu của gạch "Mọi cửa khác") mình đưa lại vào bản sao thì bài báo đỏ. Còn một lỗ mới: hai ca E7 và E8 (canh "quầy không bị chặn") chỉ chạy tới nhánh "mã không có" hoặc "chương trình đang tắt", tức là thoát trước phần ghi thật. Cổng mà lỡ đặt sâu hơn trong hàm dùng chung thì quầy bị chặn mà bài vẫn xanh. Mình đã dựng 2 đột biến kiểu này và cả hai SỐNG.

LỖI TÌM ĐƯỢC:
- cong_cu/thu_DONGY2.js:376-381 (E7) và :382-389 (E8) — ca "phải KHÔNG bị chặn" ở quầy không có đủ điều kiện để cổng (nếu có) chạy tới (khuôn K3, mục HOC-2b; K5).
  · E7 dùng mã gift card không tồn tại 'ABCD-EFGH-JKMN', nên nhapMa trả GIFT_KHONG_CO ở server/utils/giftCard.js:141 trước khi ghi gì.
  · E8 chạy lúc nhận điểm / ưu đãi khách mới đang tắt, nên dừng ở signup-codes.js:183-188 và :337-339.
  · Mình đo bằng /tmp/claude-0/s/621545596276/scratchpad/do_sau.py (dùng hàm chay() của dot_bien.py, có đối chứng 43·0):
    – THU-DIEM-SAU-TAT: chặn khách chưa đồng ý, chèn sau dòng MA_KHONG_TON_TAI trong nhanDiemMaBill (signup-codes.js:195) → SỐNG, bài xanh trọn.
    – THU-GIFT-SAU-TIM: chặn trong nhapMa, sau bước tìm thẻ (giftCard.js:142) → SỐNG.
    – Đột biến VS-GIFT-CA-QUAY, VS-DIEM-CA-QUAY, VS-MA-BILL-CA-QUAY bị bắt chỉ vì chúng chèn ở ĐẦU hàm.
  · Câu "quầy không đổi khoá cho CẢ BỐN hàm dùng chung" ở viec/DONG-Y-2/ke_hoach.md:231 và trong trang_thai "Vòng sửa 1 phần 2" vì vậy nói quá (K1). Riêng E6 (doiQua) thì đầy đủ: quầy đổi quà thật, 200, điểm 300→200.
  · Cách sửa:
    – E7: tạo một thẻ thật ngay trong tiến trình (G.taoThe trong giaoDich), quầy nhập cho khách chưa đồng ý → 200, ví được cộng.
    – E8: bật cấu hình nhận điểm, dùng mã của một bill đã trả → 200.
    – Hoặc tối thiểu: ghi CHƯA KIỂM và sửa câu trong ke_hoach.

NGHI NGỜ:
- E4a (thu_DONGY2.js:345) ghi "ví không đổi", nhưng mã gift card không tồn tại nên ví không thể đổi dù có cổng hay không. Phần đó của ca không chứng minh gì; ca chỉ đỏ nhờ mã trạng thái 403 so với 404. Dấu vết thật của cửa này là lượt thử, và E4d đã canh lượt thử.
- Lỗi 4 của vòng 1: trang_thai chỉ ghi "kiểm tay bằng node", không có đột biến đưa lỗi cũ trở lại (K3 TACH-GL). Mình đã làm thay: thêm "nhận điểm vẫn được" vào dòng nối tiếp trong bản sao hợp đồng (/tmp/claude-0/s/621545596276/scratchpad/hd_dot) → ca "v45 phần 2" ĐỎ đúng câu "còn kể cửa đã chặn". Như vậy bản sửa đúng.
- E8 gộp quầy nhận điểm và quầy nhận mã bill vào một k(). Hai đột biến cùng khớp một mẫu `✗ E8 `, nên không tách được nửa nào bị bắt. Vẫn đúng vì neo của mỗi đột biến chỉ trúng hàm của nó (signup-codes.js:180 / :333).
- Đơn App tạo TRƯỚC khi bật công tắc, hoàn tất SAU khi bật, vẫn tích điểm cho khách chưa đồng ý. Đây là đường bị động, không phải cửa khách bấm, nên không ghi là lỗi. Chỉ nêu để chat biết.
- PHIEN_BAN giữ 45 (chưa đọc được main). Khi công tắc = 0, cổng vẫn chạy 2 truy vấn mỗi lần gọi; đã là Phát hiện cũ.

NGHIỆM THU: 9/10 mục có bằng chứng · mục thiếu: (3) "Quầy KHÔNG đổi" — mới đủ cho đổi quà, quầy nhận điểm / nhận mã bill / nhập gift card chỉ được canh một phần (lỗi trên).
1. 4 cửa dùng CÙNG canDongY: có — server/routes/kh/index.js:267-273 (chanChuaDongY gọi canDongY + docDongY), gắn ở :278, :417, :476, :503, :504.
2. Xem / đăng nhập vẫn được: có — C1 (thu_DONGY2.js:237-250): đăng nhập bằng mã và mật khẩu; /toi, /diem, /don, /vi, báo giá, /qua, /gift-card/da-mua, /menu đều 200.
3. Quầy không đổi: một phần — diff 36b1084..HEAD không đụng file quầy; E6 đầy đủ; E7/E8 thiếu như đã nêu.
4. Hợp đồng ghi 4 cửa + ghi chú: có — HOP_DONG_API_KH.md:39, 47, 59, 60, 87-90, 229, 267, 675, 684, 919. Bài hợp đồng trên HEAD 189·0; trên gốc (mình chạy) 186·3.
5. App xử lý như /don: có — HOP_DONG:91-93; BAO_APPKH.md mục "App xử lý một cách cho MỌI cửa".
6. Mỗi cửa 3 ca: có — E1–E4 a/b/c (thu_DONGY2.js:326-357). E3 (a) và (c) dùng CÙNG ma_bam; trên gốc E3c đỏ 409 DA_DOI_ROI (mình chạy).
7. MỘT câu ở loi.js: có — loi.js:24; E5 so 6 lần với câu viết tay; đột biến VS-LOI-CU bị bắt.
8. Hợp đồng ghi hiện câu + mở màn + làm lại: có — HOP_DONG:91-93.
9. Đột biến gỡ chặn từng cửa: có — mình chạy BV-CHAN-DAT-DON, BV-CHAN-NHAN-DIEM, BV-CHAN-NHAN-MA-BILL, BV-CHAN-DOI-QUA, BV-CHAN-GIFT-NHAP, VS-CHAN-SAU-GIU-LUOT, VS-CHAN-CA-QUAY, VS-LOI-CU → 8/8 BẮT; 4 đột biến mới → 4/4 BẮT; đối chứng 43·0; danh sách đủ 30.
10. Bài thử đỏ trên gốc: có — cây gốc 9490226 → thu_DONGY2 24·19 (đỏ ở E1a–E4a, E3c, E4d, E5…), thu_HOPDONG_KH 186·3. Khớp bang_chung_do.txt:77-85. HEAD 43·0 / 189·0.

Kiểm 4 lỗi vòng 1:
- Lỗi 1: có ca, nhưng chưa đủ sâu (lỗi mới ở trên).
- Lỗi 2: đã sửa — thu_DONGY2.js:236, thu_HOPDONG_KH.js:236/:245. Grep "CHỈ chặn POST /don|hai cửa|câu cũ" chỉ còn ở nhật ký / ke_hoach cũ / bang_chung_do.
- Lỗi 3: đã sửa — có E4d; VS-GIFT-SAU-GIU-LUOT bị bắt; trên gốc lần thứ 6 ra 429.
- Lỗi 4: đã sửa — kiểm bằng đột biến như ở NGHI NGỜ.

Các mục soát khác:
- K4: 23 cửa có token (kh/index.js:262-571). Các cửa ghi tiền / điểm / ví do khách bấm đều đã chặn, trừ /don/:ma/huy (hoàn tiền, cố ý để mở). /gia-han, /giao/bao-phi, /danh-gia/*, /thiet-bi không đụng tiền. Hàm App dùng chung với quầy có đúng 4: doiQua (loyalty.js:78, :103), nhapCoGioiHan (gift-card.js:90), nhanDiemMaBill và nhanMaUuDai (signup-codes.js:173, :323). Không còn câu chữ cũ nào trong code, hợp đồng, thư hay màn.
- K5: không chặn oan trong code hiện tại.
- Đường tiền: cổng chỉ đọc req.khach.id từ token và Cài đặt; không có trường tiền nào lấy từ client.
- P1: AppKhachHang.jsx và dist cùng commit fe09c524; index.html trỏ index-BLUm0zbq.js; bundle có câu mới; không còn bundle cũ.
- Đơn giản: một middleware khoảng 8 dòng, đặt đúng chỗ; không có phần rườm rà. Cây làm việc sạch; origin..HEAD rỗng.

CHƯA SOÁT ĐƯỢC:
- Không chạy npm test / --day-du (đang chạy nền theo lời dặn) và không chạy cong.js. Băm dist với src chưa so bằng máy.
- Không đọc được main (PHIEN_BAN).
- App KH thật xử lý 403 ở 4 cửa ra sao: nằm ngoài kho.
- CHECKLIST_CODE.md chỉ tra các mục CLAUDE.md trỏ tới cho việc này (E11-13, P1, P4).

BÀI HỌC:
- KHOÁ (K3/K5): ca "quầy KHÔNG bị chặn" cho một hàm dùng chung phải đi tới bước GHI thật (200 + dấu vết tiền / điểm đổi đúng), không dừng ở nhánh "mã không có" hay "chương trình tắt". Đột biến tương ứng phải có thêm bản "cổng đặt SÂU" (sau tra mã / sau kiểm cấu hình), không chỉ "cổng ở đầu hàm".
- NGUYÊN TẮC (K3): dấu vết trong tên ca ("ví không đổi") chỉ có nghĩa khi đầu vào có khả năng làm dấu vết đổi. Dùng mã giả thì dấu vết luôn đứng yên, tên ca nói quá.
- NGUYÊN TẮC (TACH-GL): sửa lỗi người soát báo ở bài thử hợp đồng thì ghi một đột biến đưa đúng lỗi cũ trở lại, thay vì "kiểm tay bằng node".
```

### Vòng sửa 2 phần 2 (11.12.2026) — chỉ bài thử, KHÔNG đổi mã chạy
- Lỗi (E7/E8 dừng trước bước ghi): E7 quầy nhập gift card THẬT (tạo bằng `taoThe` của máy chủ đang thử, order_id 0) → 200 + ví +50.000; E8 bật nhận điểm +
  ưu đãi khách mới (mẫu voucher), 2 bill THẬT qua `POST /pos/orders`, 2 khách tạo SAU bill → quầy nhận điểm 200 + điểm tăng, nhận mã bill 200 + 1 voucher
  (`pos_voucher_grants`); trả cấu hình về tắt sau ca. Đột biến cổng đặt SÂU: VS-GIFT-SAU-TIM (nhapMa, sau khi tìm thấy thẻ) → E7, VS-DIEM-SAU-TIM
  (nhanDiemMaBill, sau tra mã) → E8, VS-MA-BILL-SAU-TIM (nhanMaUuDai, sau tra mã) → E8.
- Nghi ngờ E4a: E4 dùng thẻ THẬT ((a)/(c) cùng thẻ, (b) thẻ khác) → "ví không đổi" giờ có nghĩa (trên gốc E4a đỏ 0→50000).
- Câu "quầy không đổi khoá cho CẢ BỐN hàm" (ke_hoach mục 9, vòng sửa 1) chỉ đúng SAU vòng sửa 2 — xem dòng ke_hoach thêm dưới.
- Bằng chứng: gốc 9490226 → 23·20; HEAD 14f2bd5e → 43·0 (bang_chung_do.txt).
- Không làm: đơn App tạo trước khi bật mà hoàn tất sau khi bật vẫn tích điểm — đường bị động, không phải cửa khách bấm (ghi Phát hiện).

| Chỗ vá (vòng sửa 2) | Đột biến | Ca phải bắt |
|---|---|---|
| cổng không đặt sâu trong nhapMa (quầy gift card) | VS-GIFT-SAU-TIM | E7 |
| cổng không đặt sâu trong nhanDiemMaBill (quầy nhận điểm) | VS-DIEM-SAU-TIM | E8 |
| cổng không đặt sâu trong nhanMaUuDai (quầy nhận mã bill) | VS-MA-BILL-SAU-TIM | E8 |
- Kiểm sau vòng sửa 1 (HEAD 495b4b9e): `npm test -- --day-du` → ĐẾM PASS 210 · FAIL 0 · CẢNH BÁO 1.
- Đột biến cả bộ sau vòng sửa 2: ĐỐI CHỨNG 43·0 / 152·0 → **33/33 BẮT**. Tên mới: VS-GIFT-SAU-TIM, VS-DIEM-SAU-TIM, VS-MA-BILL-SAU-TIM.

## Soát độc lập phần 2 — vòng 3 (cuối) (/ra-soat, agent general-purpose mới, 11.12.2026) — báo cáo NGUYÊN VĂN

KHÔNG ĐẠT, nhưng chỉ còn một lỗi NHẸ nằm ở bài thử và lời kế hoạch. Mã chạy đúng. Hai lỗi vòng 2 (ca quầy E7/E8 chưa đi tới bước ghi, đột biến cổng đặt sâu) đã được sửa đúng. Mình đã chạy lại để kiểm.

Mình đã chạy:
- thu_DONGY2 trên HEAD: 43 đạt · 0 hỏng.
- Cùng bài trên cây gốc 9490226: 23 đạt · 20 hỏng, khớp bang_chung_do.txt.
- thu_HOPDONG_KH trên HEAD: 189 đạt · 0 hỏng.
- Cả 15 đột biến của phần 2 đều BẮT, đối chứng 43·0.
- Ba đột biến bắt cùng ca E8 (VS-DIEM-SAU-TIM, VS-MA-BILL-SAU-TIM, VS-DIEM-CA-QUAY) và VS-MA-BILL-CA-QUAY: mình xem đủ dòng E8. Bài đỏ đúng vì 403 CHUA_DONG_Y, không phải vì bài sập. Nửa còn lại vẫn 200 và ghi thật (điểm 0→4, voucher 0→1).

```
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
- viec/DONG-Y-2/ke_hoach.md:230 — câu "K5 — phải KHÔNG bị chặn: … huỷ đơn / xoá TK (C9)" sai. C9 (cong_cu/thu_DONGY2.js:311-315) chỉ gọi POST /kh/toi/xoa-tai-khoan. Cả bài không có ca nào gọi /don/:ma/huy (grep "huy" trong thu_DONGY2.js ra 0 dòng). Mình dựng đột biến gắn chanChuaDongY vào router.post('/don/:ma/huy') (server/routes/kh/index.js:484): bài xanh trọn, tức đột biến SỐNG. Huỷ đơn là đường hoàn tiền về ví, ke_hoach.md:207 tự ghi "chặn thì kẹt tiền". Thế mà luồng "phải KHÔNG bị chặn" này không có ca nào và cũng không có đột biến (trái luật K3 TU-CHAY-5: mỗi luồng phải trỏ tới MỘT ca + một đột biến bị BẮT). Code hiện tại đúng, cửa huỷ không có cổng. Cách sửa: thêm ca C9b — khách cũ chưa đồng ý, đơn tạo lúc công tắc 0, bật 2 → POST /kh/don/:ma/huy → 200 + ví được hoàn; thêm đột biến gắn cổng vào cửa huỷ vào dot_bien.py để bắt C9b; sửa câu ở ke_hoach.md:230. — K1 + K5 (K3 TU-CHAY-5) — NHẸ (bài thử / hồ sơ; mã chạy không đổi, không lộ thông tin, trong Phạm vi)

NGHI NGỜ:
- E8 (thu_DONGY2.js:391-409) bật nhandiem_enabled, signup_enabled, loyalty_enabled, loyalty_earn_per_amount và signup_mau_voucher_id. Dòng :408 trả về tắt KHÔNG nằm trong finally: ca sập giữa chừng thì chương trình còn bật. Còn bỏ hẳn không trả: loyalty_enabled, loyalty_earn_per_amount, signup_mau_voucher_id. Hiện chỉ E5 chạy sau E8 và E5 chỉ đọc loiCau, nên không có ca nào xanh hay đỏ oan. Chỉ là chỗ dễ vỡ nếu sau này chèn ca vào sau E8 (E1/E2 cần chương trình tắt để ra *_DANG_TAT).
- E1/E2 nhánh (b)/(c) (thu_DONGY2.js:335-336) dừng ở 400 NHANDIEM_DANG_TAT / UU_DAI_DANG_TAT. Vẫn đủ: cổng là middleware đứng trước, cổng đặt sâu sau bước kiểm chương trình thì E1a/E2a đỏ, còn E8 khoá đường ghi thật của hàm dùng chung. Có điều phía App không có ca "đã đồng ý → nhận điểm thật 200".
- Cổng nuốt lỗi CSDL rồi cho qua (catch → next() ở index.js:270-271): không ca nào bắt. Không dựng được lỗi CSDL tất định nên không xếp là lỗi.
- PUT /toi và PUT /pin: hợp đồng ghi "KHÔNG đổi" nhưng không có ca "không bị chặn" (C1 chỉ phủ PUT /mat-khau). Code không có cổng ở hai cửa này. Rủi ro thấp.
- HOP_DONG_API_KH.md:4 vẫn ghi NGAY: 2026-12-10 trong khi phần 2 làm 11.12, cùng v45. PHIEN_BAN giữ 45 vì chưa đọc được main.

NGHIỆM THU:    10/10 mục có bằng chứng · mục thiếu: không có
1. Cùng một hàm canDongY cho 4 cửa thêm + /don: có — server/routes/kh/index.js:267-273 (chanChuaDongY gọi canDongY(docDongY(req.khach.id))), gắn ở :278 (/gift-card/nhap), :417 (/qua/:id/doi), :476 (/don), :503 (/nhan-ma-bill), :504 (/nhan-diem). Cổng đứng trước nhanQuaToken (giữ lượt ở :496).
2. Đăng nhập / xem vẫn được: có — C1 (thu_DONGY2.js:238-252): đăng nhập bằng mã, đặt mật khẩu, đăng nhập mật khẩu, /toi, /diem, /don, /vi, báo giá, /qua, /gift-card/da-mua, /menu đều 200.
3. Quầy không đổi: có — E6 (đổi quà, điểm 300→200), E7 (gift card thật, ví +50.000), E8 (bill thật, điểm tăng + 1 voucher). Đột biến *-CA-QUAY và *-SAU-TIM đều BẮT, đỏ đúng vì 403.
4. Hợp đồng ghi 4 cửa + ghi chú: có — HOP_DONG_API_KH.md:39, 47, 59, 60, Ghi chú v45 :87-95, :229, :267, :675, :684, nhật ký :919. Ca "v45 phần 2" của thu_HOPDONG_KH xanh (189·0).
5. App xử lý như POST /don (hiện câu + mở màn đồng ý + làm lại đúng thao tác): có — Ghi chú v45 (đoạn "Lời (error) … làm lại ĐÚNG thao tác"); BAO_APPKH.md mục "App xử lý một cách cho MỌI cửa".
6. Mỗi cửa ba ca (bật + chưa đồng ý → 403 · công tắc 0 → không chặn · đã đồng ý → qua): có — E1–E4 a/b/c (thu_DONGY2.js:333-360). E3 (a)/(c) cùng ma_bam, E4 (a)/(c) cùng thẻ thật. Trên gốc E3c đỏ 409 và E4c đỏ "đã nhập trước", chứng tỏ (a) không tiêu khoá / thẻ.
7. MỘT câu giải thích ở loi.js: có — server/routes/kh/loi.js:24; E5 so 6 lần với câu viết tay; VS-LOI-CU BẮT.
8. Đột biến gỡ chặn từng cửa: có — BV-CHAN-DAT-DON, BV-CHAN-NHAN-DIEM, BV-CHAN-NHAN-MA-BILL, BV-CHAN-DOI-QUA, BV-CHAN-GIFT-NHAP: 5/5 BẮT (mình chạy).
9. Bài thử đỏ trên gốc: có — gốc 9490226 ra 23·20 (đỏ ở E1a–E4a, E3c, E4c, E4d, E5, D, C, S), khớp bang_chung_do.txt; HEAD 43·0.
10. Thư App KH viết lại cho 5 cửa + một câu: có — viec/DONG-Y-2/BAO_APPKH.md (gửi thư là việc của chat sau khi gộp).

CHƯA SOÁT ĐƯỢC:
- Không chạy npm test / --day-du (đang chạy nền theo lời dặn) và không chạy tu_chay/cong.js. Chưa so băm dist với src bằng máy. Mình chỉ thấy AppKhachHang.jsx và dist cùng commit fe09c524, index.html trỏ index-BLUm0zbq.js, và bundle có câu mới. Chưa biết "CẢNH BÁO 1" của lần --day-du trước là gì.
- 18 đột biến phần 1 không chạy lại (code phần 1 không đổi; riêng BV-CHAN-DAT-DON đổi neo thì đã chạy lại).
- Không đọc được main nên không kiểm được PHIEN_BAN 45 còn trống hay đã bị dùng.
- App KH thật xử lý CHUA_DONG_Y ở 4 cửa ra sao: nằm ngoài kho.
- CHECKLIST_CODE.md chỉ tra E11–E13 và mục G.

BÀI HỌC:
- KHOÁ (K5 / K3 TU-CHAY-5): mọi luồng mà kế hoạch kể là "phải KHÔNG bị chặn" phải có tên ca kèm một đột biến gắn cổng vào đúng luồng đó, và đột biến phải bị BẮT. Kế hoạch ghi "(C9)" cho hai luồng mà C9 chỉ chạy một. Người soát nên chạy đột biến cho TỪNG luồng trong danh sách K5, không chỉ cho các cửa bị chặn.
- NGUYÊN TẮC (K5): ca bật cấu hình dùng chung (chương trình điểm / ưu đãi) phải trả cấu hình về trong finally, hoặc ghi rõ "ca cuối, không ca nào chạy sau".
```

Mình không sửa file nào trong kho. Hai script thử nằm ở /tmp/claude-0/s/621545596276/scratchpad/soat3/: xem.py in đủ dòng đỏ của một đột biến, rieng.py chứa đột biến gắn cổng vào cửa huỷ đơn (SỐNG).

### Vòng sửa 4 phần 2 (11.12.2026) — LUAT_XAY_APP §6.5: lần soát cuối chỉ còn lỗi NHẸ → sửa luôn, không gọi agent soát nữa
- Lỗi (ke_hoach.md K5 "huỷ đơn (C9)" mà C9 chỉ xoá TK): thêm ca **C9b** (cong_cu/thu_DONGY2.js) — khách cũ chưa đồng ý, đơn trả ví đặt lúc công tắc 0, bật 2 →
  `POST /kh/don/:ma/huy` → trả ĐÚNG lời của CHÍNH cửa, viết tay: 400 `DA_TRA_GOI_QUAN`, ví không đổi — KHÔNG 403 CHUA_DONG_Y. Đột biến **VS-CHAN-HUY-DON**
  (gắn `chanChuaDongY` vào `router.post('/don/:ma/huy'`) phải bắt C9b. Sửa câu ke_hoach.md mục 9 K5: "huỷ đơn (C9b + VS-CHAN-HUY-DON, vòng sửa 4) / xoá TK (C9)".
- Khác đề xuất của người soát ("200 + ví được hoàn"): đọc `server/utils/donApp.js:576-583` huyDon — App chỉ huỷ được đơn THAY_DUOC mà `huyPhien` chỉ huỷ
  phiên còn `cho` (QR chưa trả); đơn trả ví đã thu → `DA_TRA_GOI_QUAN`. Lần chạy đầu bản "200 + ví hoàn" ĐỎ đúng như vậy (`HTTP 400 · DA_TRA_GOI_QUAN · ví
  175000→175000`). Đường huỷ có nhả ví (vi_qr đang chờ) cần PayOS giả — đã có ở `thu_KHMUA1.js` G1; C9b khoá cửa huỷ bằng lời của chính nó (cùng cách E1/E2).
- Nghi ngờ "cổng nuốt lỗi CSDL rồi cho qua (catch → next())": KHÔNG đúng — `server/routes/kh/index.js:270-271` catch trả `loiMayChu` (500), `next()` chỉ ở dòng 273
  sau try → lỗi CSDL là ĐÓNG cửa, không mở. Không sửa.
- Các nghi ngờ khác (E8 trả cấu hình không trong finally; PUT /toi, PUT /pin không có ca; NGAY hợp đồng 10.12) không phải lỗi — không sửa trong vòng này (§6.5:
  chỉ đúng các lỗi lần soát nêu); ghi Phát hiện / Bài học.
- Bằng chứng: gốc 9490226 → 24·20 · SỐ CA 44 (C9b xanh trên gốc — ca K5, khoá bằng VS-CHAN-HUY-DON); HEAD 75692323 → 44·0 (bang_chung_do.txt).
- Đột biến cả bộ: ĐỐI CHỨNG 44·0 / 152·0 → **34/34 BẮT** (tên mới: VS-CHAN-HUY-DON).
- `npm test -- --day-du` (HEAD 75692323): PASS 210 · FAIL 0 · CẢNH BÁO 1

| Chỗ vá (vòng sửa 4) | Đột biến | Ca phải bắt |
|---|---|---|
| cửa huỷ đơn App KHÔNG được gắn cổng (K5) | VS-CHAN-HUY-DON | C9b |

SOÁT LẦN CUỐI: chat soát thay

## Phát hiện phần 2
- Đơn App tạo TRƯỚC khi bật công tắc mà hoàn tất SAU khi bật vẫn tích điểm cho khách chưa đồng ý (đường bị động, không phải cửa khách bấm — soát phần 2 vòng 2). Chủ quán quyết nếu cần chặn.
- E8 (cong_cu/thu_DONGY2.js) bật chương trình điểm / ưu đãi khách mới, trả về tắt KHÔNG trong finally và không trả loyalty_enabled / loyalty_earn_per_amount /
  signup_mau_voucher_id — hiện chỉ E5 (đọc loiCau) chạy sau nên không oan; chèn ca sau E8 thì phải trả cấu hình (soát vòng 3).
- PUT /toi, PUT /pin: hợp đồng ghi "KHÔNG đổi", code không có cổng, nhưng chưa có ca "không bị chặn" riêng (C1 phủ PUT /mat-khau) (soát vòng 3).
- HOP_DONG_API_KH.md dòng NGAY vẫn 2026-12-10 dù phần 2 làm 11.12 cùng v45; PHIEN_BAN 45 chưa đối chiếu được với main (máy mây không đọc main).

## Soát bảo mật phần 2
/soat-bao-mat (11.12.2026, cả nhánh bd037d10^..HEAD lúc 14f2bd5e): MỘT subagent general-purpose chỉ đọc, lời nhắc security-review nguyên văn + "Tiền lệ của kho
này". Trước lọc: 0 lỗ hổng · sau lọc: 0 (không có lỗ hổng → không cần bước 3 lọc báo nhầm). Vòng sửa 4 sau đó chỉ đổi bài thử + hồ sơ (cong_cu/, viec/), không
đổi code chạy. Báo cáo NGUYÊN VĂN:

```
# Soát bảo mật DONG-Y-2 (bd037d10^..HEAD): không tìm thấy lỗ hổng nào

Mình không thấy lỗ hổng nào ở mức Cao hay Trung bình, có độ tin cậy trên 0.8. Mình chỉ đọc code, không sửa file, không chạy lệnh ghi. Phần code chạy thật thay đổi tổng cộng 72 dòng thêm và 10 dòng xoá, trong 6 file.

## Các chỗ đã soát

1. **Cổng `chanChuaDongY`** (`server/routes/kh/index.js:264-274`) được gắn ở 5 cửa: dòng 278 (`/gift-card/nhap`), 417 (`/qua/:id/doi`), 476 (`/don`), 503 (`/nhan-ma-bill`) và 504 (`/nhan-diem`).
   - Cả 5 cửa đều nằm sau `router.use(xacThucKhach)` ở dòng 261. Đây là xác thực bắt buộc: `server/middleware/khachAuth.js:41-44` tra khách theo id trong token và kiểm `pv`. Vì vậy `req.khach.id` luôn lấy từ phiên đăng nhập, không lấy từ thân hay tham số yêu cầu, nên không có lỗi xem / sửa của khách khác.
   - Câu SQL trong `docDongY` và `canDongY` đều truyền tham số đúng cách, không ghép chuỗi.
   - Nếu có lỗi, cổng trả `loiMayChu`, không để lộ lỗi nội bộ ra ngoài.
   - Cổng chạy trước bước giữ lượt và trước mọi bước ghi, nên không đổi được thứ tự kiểm tiền / điểm sẵn có.

2. **Bước xác minh mã khi đăng ký** (`server/utils/maKhach.js:204`, kiểm `CHUA_DONG_Y`): có rủi ro đoán được mã 6 số (OTP) không?
   - Lệnh trả `CHUA_DONG_Y` chỉ chạy khi `dung && !khach`, tức là khi mã đã ĐÚNG. Mã sai vẫn đi qua bước tăng `so_lan_thu` (dòng 207-209) rồi trả `MA_SAI`.
   - Vì vậy bản vá không tạo thêm cách thử mã mà không bị trừ lượt. Cách xử lý này giống hệt `CAN_TEN` và `XUNG_HO_SAI` đã có từ trước.
   - Kết quả: không có lỗi xác thực mới.

3. **Đường ghi Cài đặt** (`server/routes/settings.js:191-197`).
   - Route đã có sẵn `authenticate` + `checkPermission('manage_settings')` (dòng 144), cộng thêm kiểm vai trò `owner` cho khoá `dong_y_bat_buoc`.
   - Giá trị được kiểm bằng `chuanBatBuoc` (regex `^\d{1,4}$`), và mọi phép kiểm chạy TRƯỚC khi ghi (lệnh INSERT ở dòng 283).
   - `PUT /` là đường duy nhất ghi được khoá này. Mình đã grep: không có chỗ nào khác ghi `dong_y_bat_buoc`.

4. **`canDongY` và `chuanBatBuoc`** (`server/utils/dongY.js:21-25`): giá trị cài đặt bị hỏng hoặc vắng thì tính là 0, tức là tắt. `so` bằng null thì `!(null >= n)` cho ra true, nghĩa là bị chặn. Logic đúng.

5. **Màn Cài đặt** (`client/src/pages/CaiDat/AppKhachHang.jsx`): là React, không dùng `dangerouslySetInnerHTML`, và gọi máy chủ qua `api`. Không có vấn đề XSS hay `fetch` trần.

6. **Mã lỗi** `CHUA_DONG_Y` (`server/routes/kh/loi.js:24`): một câu cố định, không lộ dữ liệu.

## Ghi chú, không tính là lỗ hổng

Cổng này là cổng tuân thủ (bắt khách đồng ý chính sách), không phải cổng bảo mật. Nếu sau này có thêm đường đặt đơn / dùng ví / nhận điểm khác ngoài 5 cửa trên (ví dụ `POST /gia-han` ở dòng 379), thì đó là chuyện phạm vi của phiếu, không phải lỗ hổng bảo mật.

## Chưa kiểm

Mình không chạy bài thử nào; theo yêu cầu, đây là soát chỉ đọc. Mình cũng không soát bundle `client/dist`.
```

SOÁT BẢO MẬT: ĐẠT

## Nghiệm thu phần 2 — đếm từng mục (phiếu "Chủ quán duyệt 10.12.2026 18:52")
1. CÙNG MỘT vị từ `canDongY` chặn 4 cửa thêm + `/don` → `server/routes/kh/index.js:267-274` `chanChuaDongY`, gắn ở /gift-card/nhap, /qua/:id/doi, /don,
   /nhan-ma-bill, /nhan-diem; ca E1a–E4a (403, không dấu vết), C2; đột biến BV-CHAN-NHAN-DIEM, BV-CHAN-NHAN-MA-BILL, BV-CHAN-DOI-QUA, BV-CHAN-GIFT-NHAP, BV-CHAN-DAT-DON.
2. Cổng TRƯỚC mọi bước (không ghi, không giữ lượt) → E1a/E2a "không tốn lượt", E4d (5 lần 403 không tính lượt sai gift card); VS-CHAN-SAU-GIU-LUOT,
   VS-GIFT-SAU-GIU-LUOT.
3. Đăng nhập, xem menu / điểm / ví / đơn vẫn được → C1 (mã, mật khẩu, /toi, /diem, /don, /vi, báo giá, /qua, /gift-card/da-mua, /menu), C9 (xoá TK),
   C9b (huỷ đơn — vòng sửa 4) + VS-CHAN-HUY-DON; VS-CHAN-KHACH-CU.
4. Quầy KHÔNG đổi → E6 (đổi quà quầy), E7 (gift card thật, ví +50.000), E8 (bill thật: nhận điểm + nhận mã bill); VS-CHAN-CA-QUAY, VS-GIFT-CA-QUAY,
   VS-DIEM-CA-QUAY, VS-MA-BILL-CA-QUAY, VS-GIFT-SAU-TIM, VS-DIEM-SAU-TIM, VS-MA-BILL-SAU-TIM.
5. Mỗi cửa 3 ca: chặn khi bật + chưa đồng ý · KHÔNG chặn khi công tắc 0 · KHÔNG chặn khi đã đồng ý → E1–E4 (a)/(b)/(c); (a)/(c) cùng khoá / cùng thẻ thật.
6. MỘT câu giải thích ở loi.js → `server/routes/kh/loi.js:24`; E5 (6 lời lỗi đúng câu); VS-LOI-CU.
7. Hợp đồng: ma_loi 4 cửa + ghi chú + "App hiện câu, mở màn đồng ý, làm lại đúng thao tác" → HOP_DONG_API_KH.md v45; thu_HOPDONG_KH ca "v45 phần 2" (gốc 186·3,
   HEAD 189·0).
8. Lời Cài đặt nói đúng 5 cửa + build dist → client/src/pages/CaiDat/AppKhachHang.jsx, client/dist index-BLUm0zbq.js; `npm test -- --day-du` (so băm dist) PASS.
9. Thư App KH cho 5 cửa + một câu → viec/DONG-Y-2/BAO_APPKH.md (chat gửi sau khi gộp).
10. Đột biến gỡ chặn từng cửa + bài đỏ trên gốc → dot_bien.py 34/34 BẮT; bang_chung_do.txt (gốc 24·20, HEAD 44·0).
→ 10/10 mục có bằng chứng.

## Bài học phần 2
Sự cố: (a) soát vòng 1: "quầy không đổi" mới khoá 1/4 hàm dùng chung, tên ca còn chữ cũ, lý do CHƯA KIỂM sai ("bộ nhớ không đọc được"), ca hợp đồng chỉ đọc
dòng đầu gạch; (b) soát vòng 2: E7/E8 dừng trước bước ghi thật; (c) soát vòng 3: luồng K5 "huỷ đơn" không có ca; đề xuất "200 + ví hoàn" của người soát sai với
code (đơn trả ví → DA_TRA_GOI_QUAN); (d) bài đỏ bất ngờ khi viết: E1 đoán 404 thật là 400 NHANDIEM_DANG_TAT, E3 chung ma_bam → 409, thẻ `orderId: null` →
NOT NULL, tên bảng voucher; (e) người gác chặn: B-CD-VITRI (cd sau `;`), B-PHANTICH (heredoc python), GIT-LENH (`git branch --contains`, `git fetch origin
main`, `git -C`), `gh`, `until`.
- KHOÁ (đã làm): E7/E8 đi tới bước ghi thật + 7 đột biến *-CA-QUAY / *-SAU-TIM; E4d + VS-GIFT-SAU-GIU-LUOT; C9b + VS-CHAN-HUY-DON; ca thu_HOPDONG_KH
  "v45 phần 2" đọc CẢ gạch "Mọi cửa khác".
- KHOÁ (đề xuất, ngoài Phạm vi — `tu_chay/cong.js`): phép "mỗi luồng ke_hoach ghi `phải KHÔNG bị chặn: … (Cx)` phải có ca Cx trong bài thử VÀ một đột biến
  `('VS-…', …)` có mẫu `✗ Cx `" — ca đỏ: ke_hoach ghi "huỷ đơn (C9)" mà dot_bien.py không có đột biến nào bắt C9 cho cửa huỷ (soát vòng 3).
- NGUYÊN TẮC (đề xuất KHUON_LOI.md K3): ca "quầy / luồng hợp lệ KHÔNG bị chặn" qua hàm dùng chung phải đi tới bước GHI thật (200 + dấu vết đổi đúng), và đột biến
  có bản "cổng đặt SÂU" (sau tra mã / sau kiểm cấu hình). Đã gây: DONG-Y-2 soát vòng 1–2.
- NGUYÊN TẮC (đề xuất KHUON_LOI.md K1): viết ca cho một luồng → đọc hàm của luồng trước (cả đề xuất của người soát): C9b "huỷ → ví hoàn" sai với
  donApp.huyDon (chỉ huỷ QR đang chờ). Dấu vết trong tên ca ("ví không đổi") chỉ có nghĩa khi đầu vào làm dấu vết đổi được (mã giả → luôn đứng yên).
- NGUYÊN TẮC (đề xuất KHUON_LOI.md K3): "không đọc được trạng thái trong bộ nhớ" chưa phải lý do CHƯA KIỂM — đo từ ngoài qua trần lượt (gọi N lần, xem 429).
- NGUYÊN TẮC (đề xuất, K5): ca bật cấu hình dùng chung (chương trình điểm / ưu đãi) trả cấu hình về trong finally, hoặc ghi rõ "ca cuối".
- BỎ: lệnh bị người gác chặn — luật đã có (lệnh đứng một mình; script ra file rồi chạy); đổi cách viết là qua.
- BỎ: đoán sai mã lỗi khi viết ca (E1, E3, thẻ NOT NULL) — bài đỏ ngay lần đầu, truy nguyên rồi sửa (K2 đúng quy trình).

## Báo cáo 7 mục — phần 2
VIỆC:        DONG-Y-2 (phần 2) — chặn thêm 4 cửa App (nhận điểm, nhận mã bill, đổi quà, nhập gift card) + MỘT câu giải thích `CHUA_DONG_Y`
ĐÃ SỬA:      server/routes/kh/index.js:264-274 — hàm cổng `chanChuaDongY` (canDongY(docDongY(req.khach.id)) → 403 CHUA_DONG_Y; lỗi CSDL → 500), gắn làm đối số 2 của
             POST /gift-card/nhap, /qua/:id/doi, /don (bỏ dòng canDongY tại chỗ), /nhan-ma-bill, /nhan-diem — TRƯỚC giữ lượt / mọi bước ghi
             server/routes/kh/loi.js:24 — câu: "Để tiếp tục, bạn cần đọc và đồng ý Chính sách của quán"
             server/utils/dongY.js:7, kiem_tra_truoc_khi_giao.js — chỉ chú thích
             client/src/pages/CaiDat/AppKhachHang.jsx — lời dưới ô kể 5 cửa; client/dist build lại (index-BLUm0zbq.js)
             HOP_DONG_API_KH.md v45 — 4 dòng bảng + ma_loi + Ghi chú (một câu, làm lại đúng thao tác) + Mã lỗi + nhật ký; viec/DONG-Y-2/BAO_APPKH.md viết lại
BÀI THỬ:     chạy trên bản chưa vá (9490226) → ĐỎ: thu_DONGY2 24 đạt · 20 hỏng (E1a–E4a, E3c, E4c, E4d, E5, D, C, S); thu_HOPDONG_KH 186 · 3. Trên HEAD trước vá phần 2
             (36b1084): 34 · 5 (E1a–E4a, E5) / 188 · 1. Sau khi vá → XANH: 44 · 0, 189 · 0. Đột biến 34/34 BẮT (đối chứng 44·0 / 152·0).
             npm test -- --day-du: PASS 210 · FAIL 0 · CẢNH BÁO 1
ĐÃ RÀ K4:    `grep -n "router\.\(post\|put\|delete\)" server/routes/kh/index.js` → mọi cửa ghi sau xacThucKhach: 5 cửa gắn cổng; huỷ đơn, xoá TK, PUT /toi, /pin,
             /mat-khau, /toi/dong-y KHÔNG gắn (K5, C1/C9/C9b); POST /gia-han là gia hạn token đăng nhập (index.js:379-383, không ví) — không gắn, đúng. 4 hàm dùng chung App ↔ quầy (doiQua,
             nhapCoGioiHan→nhapMa, nhanDiemMaBill, nhanMaUuDai) KHÔNG đụng — cổng ở route App (E6–E8 + 7 đột biến). Hợp đồng: grep "CHUA_DONG_Y" — mọi dòng
             bảng / ma_loi / Mã lỗi kể đủ 6 chỗ (ca v45 phần 2).
CHƯA KIỂM:   - App KH thật chưa xử lý 403 CHUA_DONG_Y ở 4 cửa mới → chủ quán CHỈ bật số SAU khi App KH báo lại (BAO_APPKH.md).
             - Chưa chạy trên Turso / Render thật (CSDL libsql tạm).
             - PHIEN_BAN 45 chưa đối chiếu với main (máy mây không đọc main); dòng NGAY còn 2026-12-10.
             - Mỗi lần gọi 5 cửa thêm 2 lượt đọc CSDL (Cài đặt + sổ đồng ý) kể cả khi công tắc 0 — chưa đo độ chậm.
             - Đường huỷ đơn QR đang chờ (nhả ví) với khách chưa đồng ý: chỉ khoá gián tiếp (C9b cửa huỷ không có cổng + thu_KHMUA1 G1), chưa có ca PayOS giả riêng.
             - Lỗi CSDL trong cổng (→ 500) không có ca (không dựng được lỗi tất định).
             - "CẢNH BÁO 1" của bộ kiểm: không đổi PASS / FAIL, chưa đọc nội dung.
GIT:         c0345663 DONG-Y-2: soat phan 2 vong 3 (chep nguyen van), vong sua 4 chat soat thay, soat bao mat DAT, nghiem thu, bai hoc, bao cao 7 muc
             75692323 DONG-Y-2: vong sua 4 — C9b khoa dung loi cua chinh cua huy (don tra vi: DA_TRA_GOI_QUAN)
BÀI HỌC:     KHOÁ 2 (1 đã làm, 1 đề xuất) · NGUYÊN TẮC 4 (đề xuất) · BỎ 2 — chi tiết ở ## Bài học phần 2

## Thử tay cho chủ quán phần 2 (điện thoại, sau khi gộp và SAU khi App KH báo đã xử lý)
1. Cài đặt › App khách hàng: đọc lời dưới ô — kể "Đặt đơn, nhận điểm, nhận mã bill, đổi quà hay nhập gift card". Để ô = 0.
2. Khi App KH báo xong: gõ số bản → Lưu; dùng một tài khoản thử chưa đồng ý bấm "Đổi quà" trên App → thấy câu "Để tiếp tục, bạn cần đọc và đồng ý Chính sách
   của quán" và màn đồng ý; đồng ý xong đổi lại được.

## Cổng phần 2 (11.12.2026 ~06:10 UTC)
`node tu_chay/cong.js chay . bd037d10^ HEAD viec/DONG-Y-2` (HEAD c0345663, cây sạch):
✓ CỔNG CHẠY ĐẠT

HEAD ĐÃ KIỂM: c0345663

## Chat POS bàn 50 — ghép nối đuôi + gộp (11.12)
- Hợp đồng v45 → **v50** (sau v46 XOA-TB-1, v47 QUAN-TT-2, v48 SO-DIA-CHI-1, v49 THONG-BAO-KM-1); bảng cửa / mã lỗi ghép hai bên. HOPDONG_KH 212/0 · DONGY2 44/0 · DONGY1 39/0 · NHUCAU1 152/0.
- Thử tay: KHÔNG gõ số bắt buộc ở Cài đặt cho tới khi App KH báo đã xử lý CHUA_DONG_Y (để 0).
- Ghép lại sau #214 (N9): HOPDONG_KH 212/0 · DONGY2 44/0 · DONGY1 39/0 · THONGBAOPOS1 92/0.
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 3172b39a
