# ND-HEN-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- 26.12.2026: nhánh `viec/ND-HEN-1`; cây sạch; HEAD `f02b99f` = FETCH_HEAD `f02b99f` (bằng nhau — không kéo).
  ```
  f02b99f PHIEU: ND-HEN-1 — hẹn giờ đăng nội dung App (chat POS bàn 54)
  4d8c9e7 Merge pull request #280 from pos-tuquyduong/viec/LICH-HO-2
  af4c8e3 LICH-HO-2: hồ sơ — SỐ CA thu_DOCBAOCAO1 92 sau ghép main, chủ quán duyệt ảnh
  ```
- Kho mở ở dạng NÔNG → `thu_NDAPI1.js` A2 đỏ `invalid object name 'bbf5eaf'` → `git fetch -q --unshallow origin viec/ND-HEN-1` (chỉ tải lịch sử) → xanh.

## Tiến độ
- Bước 2–3: đọc + `ke_hoach.md`, agent phụ soát kế hoạch (không ra ngoài phạm vi). Phiếu: chạy thẳng, không chờ duyệt.
- Bước 4: `thu_NDHEN1.js` ĐỎ trên gốc 4 đạt · 25 hỏng; `thu_NDAPI1.js` (sửa số đếm) ĐỎ 84 đạt · 6 hỏng — `bang_chung_do.txt`.
- Bước 5: xanh 73/0 và 90/0. Sau vòng sửa 1: 76/0 (thêm L6, K5b, K8c) và 90/0; đột biến 107, BẮT hết (đối chứng xanh; người soát vòng 2 chạy lại cả 107). Sau vòng sửa 2: 77/0 (thêm L1d, siết K4), đột biến 110, BẮT hết.

## LỆCH CHỮ PHIẾU — chủ quán / chat xem khi soát
Phiếu ghi "chỉ THÊM bảng `nd_hen`" và "cập nhật danh sách `VIEC`". Làm đúng chữ thì HỎNG trên máy thật: bảng `nd_nhat_ky` (bước 027) dựng câu CHECK từ `VIEC`
lúc tạo bảng, máy thật đã khoá đúng 6 tên việc; SQLite không nới CHECK được nếu không dựng lại bảng, mà bước nâng cấp chỉ được THÊM. Thêm 4 tên vào `VIEC` thì kho
MỚI (và bài thử) nhận còn máy thật từ chối — hẹn giờ hỏng ngay lần đầu. Nên bước 116 thêm bảng thứ hai `nd_nhat_ky_hen` (cùng cột), `VIEC` giữ nguyên, 4 tên mới
ở `VIEC_HEN`; `GET /xuat` nối hai bảng thành một `nhat_ky[]`. Tiền lệ: bước 074. Vẫn chỉ THÊM, không đụng bảng cũ. Ca N2 + VS-VIEC-VAO-CHECK-CU khoá.

## Ảnh hưởng (LUAT §9)
- ĐỔI: `POST /cap-nhat` khi CÓ `luc`; hai cửa `/hen`; tệp Xuất thêm `hen[]`; nhập trả thêm `so_hen`, kho có lịch chờ không còn là kho trống; `nhat_ky[]` thêm 4 việc;
  máy chủ có thêm một nhịp 60 giây (một câu đọc có chỉ mục khi không có lịch tới giờ).
- PHẢI GIỮ (có ca): không gửi `luc` → giống từng byte (P1); bản / nhật ký / nháp như cũ (P1b); tệp xuất cũ không `hen` nhập được (K6); quay lại bản cũ (T8); 13 cửa cũ, CORS, quyền,
  1 MB, xuất – nhập (toàn bộ `thu_NDAPI1.js`); sao lưu Excel không thêm trang thô (K9); `nd_nhat_ky` máy thật không đổi (N2).
- Ai đọc / ghi `nd_*`: chỉ `server/nd/duLieu.js`, `khoaSaoLuu.js` (qua duLieu), `routes/backup.js` (qua `xuat()`), `utils/donThu.js` (chỉ tên). Ghi `nd_ban`: 3 chỗ — `doiBan` (cập nhật,
  quay lại, đăng theo lịch) và `nhapToanBo`.
- Việc song song: `git ls-remote` bị người gác chặn nên không tự rà được nhánh khác; theo phiếu, KHACH-TQ-1 cùng thêm dòng `server/index.js` + đổi số đếm A2 của `thu_NDAPI1.js` (đang là 45) và gộp trước —
  chat ghép số.

## Chỗ vá → đột biến (`viec/ND-HEN-1/dot_bien.py`, chạy từng tên / từng phần, có đối chứng)
| Chỗ vá | Đột biến (ca phải bắt) |
|---|---|
| bước 116 | BV-NC-CHECK, VS-NC-KHONG-IF (N3) |
| `tinh.js` VIEC giữ 6 tên | VS-VIEC-VAO-CHECK-CU (N2) |
| `index.js` bật nhịp | BV-BAT-NHIP (B1) |
| `backup.js`, `donThu.js` | BV-SAO-LUU-HEN, BV-SAO-LUU-NK-HEN (K9), BV-DON-THU (K10) |
| `tinh.js` giờ hẹn | VS-GIO-BANG-BAY-GIO, BV-GIO-DA-QUA (G1), VS-GIO-367, VS-GIO-365 (G2), BV-GIO-DANG-CHUAN, BV-GIO-NAN (G3) |
| `duong.js` có `luc` là hẹn | BV-KIEM-GIO, VS-GIO-RONG-DANG-NGAY (G4), VS-GIO-UTC (Z1) |
| `duLieu.js` tạo lịch | BV-TAO-HEN (H1), VS-HEN-BO-BAN-GOC, VS-HEN-BO-KHONG-NHAP (H5), BV-HEN-1MB, VS-HEN-1MB-CHI-NHAP, VS-HEN-1MB-BANG (H6), VS-HEN-21, VS-HEN-19, VS-HEN-DEM-CA-DA-HUY (H7), VS-HEN-XOA-NHAP (H3) |
| `duLieu.js` nhật ký hai bảng | BV-NK-HEN (H4), VS-NK-BANG-CU (Z1), VS-NK-VIEC-CU-SANG-BANG-MOI (P1b), BV-NK-HUY, VS-NK-HUY-NGUOI-HEN (X3b), BV-NK-LOI (L1b), VS-LOI-XOA-NHAP (L1d) |
| `duLieu.js` giành lịch | BV-GIANH-DIEU-KIEN, BV-GIANH-CHANGES (D1b) |
| `duLieu.js` đăng theo lịch | VS-DANG-DE-CA-BAN (T4), VS-DANG-DE-NGUOC, VS-DANG-GIO-MAY (T2), VS-DANG-NHAP-MOI (T5b), BV-DANG-SO-BAN (T2b), VS-DANG-QUA-LON-VAN-XONG (L3) |
| `duLieu.js` xoá nháp giống hệt | BV-XOA-NHAP-GIONG, VS-XOA-NHAP-CUNG-KHOA, VS-XOA-MOI-NHAP (T5) |
| `duLieu.js` lịch tới giờ | VS-NHIP-SAU-GIO (T2), BV-NHIP-GIO (T1), VS-NHIP-THEO-SO, VS-NHIP-SO-NGUOC (T7) |
| `hen.js` người hẹn | BV-KIEM-KHOA-TK (L1), BV-KIEM-QUYEN, VS-KIEM-QUYEN-KHAC (L2), BV-KIEM-TK-CON (L2b) |
| `hen.js` lỗi | VS-DOC-NGUOI-HONG-THANH-KHOA, VS-DOC-QUYEN-HONG-THANH-MAT (L6), VS-QUA-LON-CHO-MAI (L3), VS-LOI-MANG-THANH-LOI, BV-MOT-LICH-LOI-CHAN-HET (L4), BV-KHOA-CHO, VS-KHOA-CHO-KHONG-BAC-CAU (L4b), BV-NHIP-NEM (L5) |
| `hen.js` nhịp | VS-NHIP-GIO-UTC (B1), BV-NHIP-CHAY-NGAY, BV-NHIP-HAI-LAN, VS-NHIP-10-PHUT (B2) |
| `GET /hen` | VS-DS-8-NGAY, VS-DS-6-NGAY, VS-DS-CA-DA-XONG, VS-DS-THEO-SO, VS-DS-LOI-TRUOC (X1), BV-DS-KHOA, VS-DS-LO-GIA-TRI (X2) |
| `DELETE /hen/:id` | VS-HUY-NHU-DA-DANG (X3), BV-HUY-404, BV-HUY-SO-LA (X4) |
| `duong.js` quyền | VS-QUYEN-XEM, BV-QUYEN-XEM, VS-QUYEN-HUY, BV-QUYEN-HUY (Q1) |
| `duLieu.js` xuất | VS-XUAT-MOI-LICH, BV-XUAT-HEN (K1), BV-XUAT-NK-HEN (K2), VS-XUAT-HEN-SAU-BAN (K11) |
| `duLieu.js` nhập | BV-NHAP-DEM-HEN, VS-NHAP-DEM-CA-DA-HUY (K7), BV-NHAP-TRE, VS-NHAP-TRE-HET, BV-NHAP-TRE-NK (K5), VS-NHAP-TRE-BANG (K5b), VS-NHAP-NK-GIO-NAY, VS-NHAP-HEN-NGUOI-NHAP, VS-NHAP-HEN-TAO-LUC-NAY (K4) |
| `tinh.js` kiểm tệp nhập | BV-NHAP-VIEC-HEN (K4), BV-NHAP-TEP-CU (K6), BV-NHAP-HEN-MANG, BV-NHAP-HEN-DONG, BV-NHAP-HEN-GIO, BV-NHAP-HEN-TAO-LUC, VS-NHAP-HEN-BO-NGUOI, VS-NHAP-HEN-BO-GHI-CHU, BV-NHAP-HEN-GIA-TRI-MANG, BV-NHAP-HEN-RONG, BV-NHAP-HEN-KHOA, BV-NHAP-HEN-GIA-TRI, BV-NHAP-HEN-1MB, BV-NHAP-HEN-21 (K8), VS-NHAP-HEN-19 (K8b), VS-NHAP-HEN-1MB-BANG (K8c) |
| luật cũ của ND-API-1 (neo cũ đổi chữ) | VS-CU-KHO-TRONG-CHI-BAN (I2b), BV-CU-NHATKY-VIEC (I3h), VS-CU-XUAT-BO-ANH (C1b / I1) — bài `thu_NDAPI1.js` |

Đột biến lần đầu tìm ra 1 con SỐNG (`BV-GIO-KIEU`): phép `typeof x === 'string'` thừa (so BẰNG với chuỗi dạng chuẩn đã loại mọi kiểu khác) → bỏ phép đó trong code cùng
đột biến. `BV-DANG-QUA-LON` (bỏ dòng thoát sớm) cũng SỐNG: giao dịch vẫn tự huỷ vì hàm trả `loi` — dòng đó chỉ để thoát sớm; thay bằng đột biến gây hại thật (VS-DANG-QUA-LON-VAN-XONG). Trước đó cũng bỏ phép soi mẫu `^\d{4}-…$` vì cùng lý do.

## Người gác chặn (`.tu_chay_nhat_ky.jsonl`)
- `CC-LA` công cụ đọc trí nhớ (memory_list) → bỏ qua, làm theo hồ sơ trong kho. · `GIT-LENH` `git ls-remote` → không rà được nhánh `viec/*` đang mở (ghi ở Ảnh hưởng).
- `B-BIMAT-CHU` grep đệ quy từ gốc → trỏ thư mục con. · `B-PHANTICH` heredoc / ghép lệnh script với lệnh khác → ghi file bằng Write, chạy script đứng một mình. ·
  `B-CD-VITRI` `mkdir && cd` → tách. · `B-CHUONGTRINH` `nproc`, `free`, `time` → bỏ.

## Phát hiện (không sửa — ngoài phiếu)
1. `HOP_DONG_API_ND.md` mục CORS ghi chỉ hai tên miền App, code đã có thêm `capacitor://localhost` (XOA-TK-1).
2. `xuat()` (có từ ND-API-1) đọc bản trước, nháp sau: một lần Đăng chen đúng giữa hai câu có thể để nháp vừa đăng không nằm ở đâu trong tệp đó (bản đọc lại chỉ khi danh sách
   lệch bất biến). Dữ liệu trong kho không mất; chỉ tệp sao lưu của lần đó thiếu.
3. `nd_hen` lưu TÊN đăng nhập người hẹn (như mọi bảng `nd_*`): xoá tài khoản rồi tạo tài khoản KHÁC trùng tên, có quyền Cập nhật → lịch cũ đăng dưới tên đó.
4. Tệp Xuất có thể thêm tối đa ~20 MB (20 lịch × 1 MB) trong khi trần nhập là 50 MB. Thực tế nội dung chữ vài chục KB nên còn xa.
5. Ba neo đột biến của `viec/ND-API-1/dot_bien.py` (VS-KHO-TRONG-CHI-BAN, BV-NHATKY-VIEC, VS-SAO-LUU-BO-ANH) không còn khớp chữ vì ba câu đó nay có thêm phần lịch hẹn; luật vẫn được canh bằng ba đột biến
   `…-CU-…` ở đây.
6. **Chủ quán nên biết — nháp đã hẹn vẫn là nháp** (đúng phiếu: "Nháp GIỮ NGUYÊN sau khi hẹn"): hẹn nội dung Tết cho tuần sau rồi hôm nay sửa thứ khác và bấm Đăng ngay → nội dung Tết ra
   khách NGAY, vì Đăng ngay gộp mọi nháp; hẹn lịch khác cũng chụp cả các mục đó. Không sửa máy chủ; đã ghi cảnh báo + cách hỏi lại vào hợp đồng và thư App KH (màn hình do App làm).
7. Lịch gặp lỗi lặp mãi (không phải người hẹn / quá 1 MB) sẽ `cho` mãi và giữ các lịch sau trùng khoá; `GET /hen` không nói lý do. Chưa thấy lỗi thật nào rơi vào đây; App nhận ra được khi `cho`
   mà `luc` đã qua lâu.
8. Nội dung của lịch `loi` / đã huỷ chỉ còn trong bảng `nd_hen`, chưa có cửa nào cho App xem lại hay hẹn lại từ đó (nháp thường vẫn còn nên không cần). Muốn có thì là việc mới.

## Soát độc lập — vòng 1 (26.12, agent general-purpose; phần kết luận chép nguyên văn)
```
KHÔNG ĐẠT — chỉ vì 3 lỗi NHẸ, sửa gọn trong một vòng. Không thấy lỗi nặng: đường chạy của code đúng phiếu, không thấy đăng hai lần, mất nháp hay lệch giờ.

LỖI TÌM ĐƯỢC
1. cong_cu/thu_NDHEN1.js:380-387 (L4) — không ca nào canh lỗi mạng lúc ĐỌC người hẹn / quyền — K3 — NHẸ (nên sửa trước)
   Hai đột biến ở server/nd/hen.js:17-18 đều SỐNG: timNguoiDung(...).catch(() => null) và coQuyen(...).catch(() => false). Code hiện tại đúng, nhưng đây là câu kho ĐẦU TIÊN của mỗi lịch.
2. thu_app_kh.md:22-23 và HOP_DONG_API_ND.md:54-62 — thiếu cảnh báo quan trọng nhất cho người làm màn hình — K4 / K5, tài liệu — NHẸ về code, đáng kể với người dùng
   Nháp giữ nguyên sau khi hẹn, còn "Đăng ngay" gộp MỌI nháp rồi xoá hết. Hành vi phiếu đã chốt nên KHÔNG sửa code.
3. cong_cu/thu_NDHEN1.js:473 (K5) và :494 (K8) — thiếu ca ngay tại ngưỡng — K3 — NHẸ
   duLieu.js:209 đổi `h.luc <= bay` thành `<` → SỐNG; tinh.js:146 đổi `>` thành `>=` → SỐNG.
4. Vặt, không chặn: hợp đồng dòng nhap-toan-bo không ghi tệp hơn 20 lịch → 400 QUA_NHIEU_HEN; chú thích đầu duLieu.js:3 thiếu "đăng theo giờ hẹn".

NGHI NGỜ: lịch gặp lỗi không phải mạng lặp mãi sẽ giữ `cho` vô hạn và chặn lịch sau trùng khoá · máy ngủ dậy với nhiều lịch lớn (20 × 1 MB): giao dịch ghi nối nhau có thể khiến đơn ở quầy gặp
KHO_BAN, rất hiếm, chưa đo trên Turso · nhịp chồng trong cùng tiến trình khi kho rất chậm: an toàn về dữ liệu, cùng khuôn gui.js · lúc vừa thức dậy người mở App đầu tiên có thể còn thấy bản cũ.
NGHIỆM THU: 21/22 có bằng chứng đủ · 1 thiếu một phần (mục 4, vế "lỗi mạng → giữ cho" mới phủ câu ghi)
CHƯA SOÁT ĐƯỢC: Turso thật · 5/6 phần còn lại của dot_bien.py · npm test --day-du · cong.js chay · nhánh song song · thư gốc của App KH không có trong kho
BÀI HỌC: NGUYÊN TẮC (K3) hứa "lỗi mạng → giữ nguyên, thử lại" thì phải có ca lỗi ở TỪNG loại câu kho trên đường đó, nhất là câu ĐỌC đầu tiên · NGUYÊN TẮC (tài liệu) tính năng để lại dữ liệu chờ
→ hợp đồng phải ghi các nút KHÁC sẽ làm gì với dữ liệu đó · KHOÁ thêm hai ca ngưỡng kèm đột biến < / >=
```
**Vòng sửa 1** (`6f860f08`): L6 + 2 đột biến; K5b, K8c + 2 đột biến; cảnh báo ở hợp đồng + thư; hai điểm vặt.

## Soát độc lập — vòng 2 (26.12, agent general-purpose mới; phần kết luận chép nguyên văn)
```
KHÔNG ĐẠT — chỉ vì 2 lỗi NHẸ: một câu sai trong thư + hợp đồng (do chính vòng sửa 1 thêm vào) và một ca thử hứa điều nó không kiểm. Không cần sửa code máy chủ. Trong server/nd/* + bước 116
mình không thấy lỗi: không đăng hai lần, không lệch giờ VN, giao dịch đúng.

LỖI TÌM ĐƯỢC
1. viec/ND-HEN-1/thu_app_kh.md:22-25 và HOP_DONG_API_ND.md:57-58 — khẳng định sai "chỉ khi HUỶ lịch thì nội dung ấy mất" — K1 / K4 (tài liệu) — NHẸ về code, đáng kể với người dùng.
   Lịch thành `loi` cũng mất nội dung y như huỷ (nếu App đã bỏ nháp).
2. cong_cu/thu_NDHEN1.js:359 (L1b) — tên ca ghi "nháp còn nguyên" nhưng biểu thức chỉ so nhật ký — K3 — NHẸ. Đột biến xoá mọi nháp / xoá nháp các khoá của lịch trong henLoi đều SỐNG.
GÓP Ý: K4 không canh `nguoi`, `tao_luc` của lịch nhập từ tệp · hợp đồng / thư nên nói thẳng: hẹn A cho mai, hôm nay sửa A rồi Đăng ngay → mai lịch đưa A về giá trị cũ.
VÒNG SỬA 1: đúng và đủ với các lỗi vòng 1, trừ câu sai ở lỗi 1.
HỒ SƠ: đối chiếu bằng lệnh, khớp (76/0, 25 dòng ✗; 90/0, 84/6; 107 đột biến chạy lại CẢ 107 → BẮT 107 đúng ca, đối chứng xanh).
NGHI NGỜ: lịch lỗi lặp mãi thì `cho` vô hạn (Phát hiện 7) · D1 dựa vào thử lại khi kho bận 1,55 s, máy rất chậm có thể đỏ oan, chưa gặp · bước nâng cấp TRƯỚC 116 hỏng → thiếu nd_hen → GET /xuat 500,
sao lưu Excel vẫn an toàn nhờ try/catch ở backup.js.
NGHIỆM THU: 23/23 mục có bằng chứng · mục thiếu: không.
CHƯA SOÁT ĐƯỢC: Turso thật · npm test --day-du và cong.js chay · nhánh song song · màn hình App KH và thư gốc của App.
BÀI HỌC: NGUYÊN TẮC (K1, tài liệu) viết "chỉ khi X thì mất dữ liệu" → liệt kê MỌI trạng thái kết thúc và cửa nào trả lại dữ liệu ở từng trạng thái · NGUYÊN TẮC (K3) mỗi vế trong TÊN ca phải có một vế
trong biểu thức · KHOÁ thêm ca "lịch lỗi → nháp y nguyên" kèm đột biến xoá nháp trong henLoi.
```
**Vòng sửa 2** (`c677fb86`): thư + hợp đồng nói đủ (huỷ HOẶC `loi`), khuyên hỏi lại thay vì tự bỏ nháp, thêm câu "lịch đưa về giá trị lúc hẹn"; ca L1d + đột biến; K4 dùng người hẹn ≠ người nhập + 2 đột biến.
