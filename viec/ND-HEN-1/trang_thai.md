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
- Bước 5: xanh 73/0 và 90/0. Sau vòng sửa 1: 76/0 (thêm L6, K5b, K8c) và 90/0; đột biến 107, BẮT hết (đối chứng xanh; người soát vòng 2 chạy lại cả 107). Sau vòng sửa 2: 77/0 (thêm L1d, siết K4), đột biến 110, BẮT hết. Sau vòng sửa 3: 77/0, đột biến 111, chạy lại CẢ 111 → BẮT 111 (đối chứng xanh).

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
| `duLieu.js` nhập | BV-NHAP-DEM-HEN, VS-NHAP-DEM-CA-DA-HUY (K7), BV-NHAP-TRE, VS-NHAP-TRE-HET, BV-NHAP-TRE-NK (K5), VS-NHAP-TRE-NK-NGUOI-NHAP (K5), VS-NHAP-TRE-BANG (K5b), VS-NHAP-NK-GIO-NAY, VS-NHAP-HEN-NGUOI-NHAP, VS-NHAP-HEN-TAO-LUC-NAY (K4) |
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
9. (Góp ý soát vòng 3 — đã làm ở vòng sửa 3.)
10. (Soát bảo mật, không phải lỗ hổng) Lịch nhập từ tệp không giới hạn 366 ngày và chạy theo tên ghi trong tệp; chỉ nhập được vào kho trống nên không thêm quyền gì so với chính việc nhập `ban[]`.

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

## Soát độc lập — vòng 3 (26.12, agent general-purpose mới, ở `a7fa0a62`; phần kết luận chép nguyên văn)
```
ĐẠT

LỖI TÌM ĐƯỢC:  không có lỗi nào bắt buộc sửa.

GÓP Ý (không bắt buộc, đều NHẸ, code máy chủ đang đúng)
1. HOP_DONG_API_ND.md:59 — "(không cửa nào trả lại giá trị trong lịch)" — đúng SAU khi lịch huỷ / `loi`; đọc rời thì trái dòng 41 (lịch còn `cho` thì GET /xuat trả hen[] kèm gia_tri).
2. HOP_DONG_API_ND.md:36 và thu_app_kh.md:12 — "nháp vẫn còn" khi huỷ nghĩa là huỷ không đụng nháp. Hẹn A = "x", rồi sửa nháp A = "y", rồi huỷ lịch → "x" mất.
3. cong_cu/thu_NDHEN1.js:491-495 (K5) — người hẹn trong tệp ('admin') trùng người nhập; đột biến đổi người trong nhật ký hen_loi của nhapToanBo → SỐNG. Code đúng, chỉ thiếu ca.
4. HOP_DONG_API_ND.md:77 — mục "Trường `nguoi`" chưa có hen[] / GET /hen.

Vòng sửa 2: ĐÚNG và ĐỦ. Đọc lại code máy chủ: không thấy lỗi thật. Hồ sơ KHỚP: 77 đạt · 0 hỏng, trên gốc 4 · 25; thu_NDAPI1 90 · 0; 110 đột biến, bảng đủ đúng 110 tên.
NGHI NGỜ:      không có gì mới ngoài Phát hiện 1–8.
NGHIỆM THU:    12/12 ca bắt buộc đều có ca trong bài thử, đỏ trên gốc → xanh, đột biến có đối chứng, thu_NDAPI1 xanh. Mục thiếu: không.
CHƯA SOÁT ĐƯỢC: Turso thật · 100/110 đột biến không chạy lại ở vòng này (vòng 2 đã chạy 107; server không đổi từ đó) · nhánh viec/* song song · màn hình App KH và thư gốc của App.
BÀI HỌC:       NGUYÊN TẮC (K4) sửa một ca vì "hai vai dùng chung một người" → grep mọi ca cùng khuôn trong bài, không chỉ ca bị nêu.
```
**Vòng sửa 3** (`6d8d827e`) — `npm test -- --day-du` đầu tiên chạy trọn: PASS 268 · FAIL 1, phép K "chỉ server/ketNoiKho.js đọc biến kết nối kho thật" chỉ vào `cong_cu/thu_NDHEN1.js`. Phép đúng (K8), có lỗ
thật: phần bài thử chạy trong tiến trình nạp `ketNoiKho.js` thật, trên Replit (`REPL_ID`) nó sẽ nối `data/pos_thu.db` thay vì kho tạm. Sửa bài thử theo khuôn chung (thay `ketNoiKho` trong `require.cache`), KHÔNG
đụng bộ kiểm. Làm luôn 4 góp ý vòng 3: K5 dùng người hẹn ≠ người nhập + đột biến, ba chỗ chữ trong hợp đồng, một câu trong thư. `server/` không đổi từ lúc soát bảo mật (`a7fa0a62`).

## Soát bảo mật
Lần 1 (26.12, agent general-purpose, ở `a7fa0a62`). Số lỗi trước lọc: 0 · sau lọc: 0 (không có gì để lọc nên không chạy bước 3). Báo cáo chép nguyên văn:

# Security review: `viec/ND-HEN-1` (base `f02b99f^` → HEAD `a7fa0a62`)

**Result: no HIGH or MEDIUM vulnerability met the reporting bar (confidence ≥ 8/10). 0 findings.**

This was a read-only review by code reading. I ran no tests and did not check behaviour against real Turso.

**What I examined**
- **All changed server code:** `server/nd/{duong,duLieu,hen,tinh}.js`, `server/nang_cap/116_nd_hen.js`, `server/index.js`, `server/routes/backup.js`, `server/utils/donThu.js`, the one-line change in `kiem_tra_truoc_khi_giao.js`, and the `HOP_DONG_API_ND.md` diff.
- **Changed tests and evidence files:** I only searched `cong_cu/thu_NDHEN1.js` and three `viec/ND-HEN-1` files (`bang_chung_do.txt`, `dot_bien.py`, `thu_app_kh.md`) for secrets. Every hit is a test fixture (random JWT secret, dummy password, dummy key). I did not review the changes to `cong_cu/thu_NDAPI1.js`. Test-only files are excluded from findings anyway.
- **Surrounding code:** `server/nd/{xacThuc,cauNoi,khoaSaoLuu}.js`, `server/nang_cap/027_noi_dung.js`, the query and transaction helpers in `server/database.js`, account create/update rules in `server/routes/users.js`, and the export paths in `server/routes/backup.js`.

**Candidates considered and rejected**

*Authorization*
1. **Importer with `nd_xuat_nhap` but not `nd_cap_nhat` plants `hen[]` with `nguoi` set to the owner's name, and the tick later publishes it as the owner** (`tinh.js:141-147`, `duLieu.js:206-210`, `hen.js:17-19`). The mechanism is real, but I rejected it (confidence about 3/10):
   - It gives no new capability. The same import call already accepts `ban[]` with `dang_chay: 1`, any content and any `nguoi`. That goes live immediately, with no permission check on the named user.
   - Import works only on an empty store, counted inside the transaction (`duLieu.js:189-191`). No route deletes `nd_ban` or `nd_anh`, and Excel restore and test-data cleanup skip `nd_*`. A live store therefore cannot be brought back to the importable state.
   - A planted schedule shows in `GET /hen` and can be cancelled.
   - What remains is that a schedule can publish after the importer is locked out, and import has no 366-day limit on `luc`. That is hardening, not a vulnerability. If the owner wants it closed, store the importer as the authority for imported schedules, or import them as not publishable until confirmed.
2. **Permission checks on the new routes.** `GET /hen` needs `nd_xem`; `DELETE /hen/:id` and `cap-nhat` with `luc` need `nd_cap_nhat`. All are checked before the body is read, with the user and permission re-read from the DB on every call. No bypass found.
3. **Backup key (`ndk_…`) reaching the new routes.** `canQuyen` returns 403 unless the route opts in, and only `GET /xuat` does.
4. **Background publish using stale authority.** The tick re-reads `is_active` and the role's `nd_cap_nhat` right before publishing. An account that is missing, locked or stripped of the permission gets status `loi`. A null `nguoi` matches no user. The gap between that check and the transaction is milliseconds, so it is theoretical only.
5. **Schedule bound to a username, so a deleted then recreated name inherits it.** Not an escalation. The content was approved by someone who held the permission, and the new account must hold it too. Non-owners cannot create or change owner or admin-role accounts. `PUT /users/:id` has no username rename. The author already lists this as Phát hiện 3.
6. **One `nd_cap_nhat` user cancelling another's schedule.** This is shared editorial content, and the same permission already allows replacing or rolling back the live version. It is not customer, order, wallet or points data, so the repo's ownership precedent does not apply. The cancel is logged under the canceller's name.
7. **Publishing drafts written by others.** Same behaviour as the existing immediate publish.

*Injection*
8. **SQL built by interpolation.** The table name in `ghiNhatKy` (`duLieu.js:32`) is one of two literals chosen by an allow-list check. `COT_HEN`, `COT_NK` and `THEM_HEN` are constants. The `IN (…)` list (`duLieu.js:130`) contains only generated `?` placeholders. The step 116 DDL is static. All user values are bound parameters.
9. **`:id` handling.** `soDuong` accepts only 1–9 digits, and the value is then bound.
10. **`__proto__`-style keys.** The new code uses `Object.fromEntries`, object spread, `Object.entries` and a `Map`, so such keys stay own properties and `Object.prototype` is not modified.
11. **Type confusion on `luc`.** The strict equality with the canonical form rejects arrays, null, numbers, timezone suffixes and impossible dates. An object that breaks string coercion throws inside the async handler and returns a generic 500.

*Import and normal-route parity*
12. **`hen[]` validation.** Keys, values, date format, count (≤ 20) and size (≤ 1 MB) are all checked, more strictly than `ban[]`, whose keys were never checked. The merged 1 MB limit is enforced again at publish time. The unbounded `ghi_chu` length and the missing 366-day limit have no security impact.

*Data exposure*
13. **`GET /hen`.** Returns key names, username, note and reason, but no values. `nd_xem` users already see usernames in `/phien-ban` and full draft values in `/nhap`. It is not public.
14. **`GET /xuat` and Excel backup.** `hen[]` is the same kind of data as the `ban[]` and `nhap[]` already exported. Both new tables are marked `nd: true`, so there is no raw sheet, no single-table export and no Excel restore into them. The hashed backup keys and failed-login counters are still left out.
15. **Errors and logs.** Clients get fixed messages plus a code. The tick logs only the schedule id and `err.message`. No password, token, key or content value is logged.

*Concurrency*
16. **Double publish, or cancel racing publish.** The conditional `UPDATE … WHERE trang_thai = 'cho'` with a `changes === 1` check runs in the same write transaction as the publish. Only one side can win, and a failure rolls everything back.

*Repo-specific precedents*
Not triggered. The change adds no webhook, no money, price or points input, no short code or OTP, and no access to customer data.

SOÁT BẢO MẬT: ĐẠT

## Nghiệm thu — đếm từng mục
| Mục phiếu | Bằng chứng |
|---|---|
| Bài thử máy chủ thật, kho tạm, đỏ gốc → xanh | `thu_NDHEN1.js`: gốc 4 đạt · 25 hỏng → 77 đạt · 0 hỏng (`bang_chung_do.txt`) |
| Đột biến VS- + BV- từng vế, có đối chứng | `dot_bien.py`: 111/111 BẮT đúng ca |
| Giờ giả lập, không ngủ chờ thật | `chayNhip(gio)` — mọi ca T, D, L, K; B1 chờ máy chủ thật khởi động |
| hẹn → tới giờ đúng một bản mới | T1, T2, T2b, T3 |
| hai nhịp cùng lúc chỉ một bản | D1, D1b |
| máy tắt qua giờ, bật lại đăng bù một lần | B1, B1b |
| bản đang chạy đổi sau lúc hẹn còn nguyên | T4 |
| nháp sửa tiếp còn nguyên | T5, T5b |
| huỷ đúng lúc tới giờ, một bên thắng | D2, D2b |
| người hẹn bị khoá (và mất quyền, bị xoá) | L1, L1b, L1c, L1d, L2, L2b |
| giờ ngay trước / đúng / sau bây giờ | G1 (và G2 đúng 366 ngày ± 1 giây) |
| múi giờ máy chủ UTC | Z1 (và Z2 Los Angeles) |
| không `luc` giống từng byte | P1, P1b (xanh cả trên gốc) |
| thiếu quyền 403 | Q1, Q2; `thu_NDAPI1` F5 |
| quay lại bản cũ không đụng lịch | T8, T8b |
| `thu_NDAPI1` xanh, sửa đúng số đếm | 90 đạt · 0 hỏng; index.js 45 dòng, 15 cửa, 8 bảng (vẫn so BẰNG) |
| `npm test -- --day-du`, `cong.js chay` | xem `## Cổng` |

## Bài học
- KHOÁ (đã làm, trong Phạm vi): L6 lỗi kho ở câu ĐỌC đầu tiên của lịch · L1d lịch lỗi giữ nháp · K5b / K8c đúng ngưỡng · N2 kho mới phải giữ CHECK như máy thật · K4 / K5 người hẹn ≠ người nhập.
- NGUYÊN TẮC (đề xuất cho `KHUON_LOI.md`, ngoài Phạm vi — máy không tự sửa):
  1. K1 · Hằng số dùng để DỰNG câu CHECK / DEFAULT của bảng: thêm giá trị vào hằng chỉ đổi kho MỚI, máy thật vẫn khoá bản cũ — bài thử trên kho mới xanh oan. Trước khi thêm, grep hằng đó trong `server/nang_cap/`.
  2. K3 · Hứa "lỗi mạng → giữ nguyên, thử lại" thì có ca lỗi ở TỪNG loại câu kho trên đường đó, nhất là câu đọc đầu tiên; lỗi đọc bị nuốt thành `null` / `false` biến "tạm hỏng" thành "từ chối vĩnh viễn".
  3. K3 · Mỗi vế trong TÊN ca có một vế trong biểu thức; hai vai (người hẹn / người nhập) không dùng chung một người.
  4. K4 · Tính năng để lại dữ liệu chờ → tài liệu ghi các nút KHÁC làm gì với dữ liệu đó, và mất dữ liệu ở MỌI trạng thái kết thúc (huỷ, lỗi, quá giờ).
- BỎ: đổi danh sách đột biến giữa lúc đang chia phần làm lệch cách chia (`--phan` lấy theo vị trí) — chạy lại đủ bốn phần là xong · container khởi động lại làm mất `--day-du` đang chạy nền · kho nông làm
  `thu_NDAPI1` A2 đỏ (đã biết từ ND-API-1).

## Báo cáo
```
VIỆC:        ND-HEN-1 — Hẹn giờ đăng nội dung App (`/api/nd` bản 2)
ĐÃ SỬA:      server/nang_cap/116_nd_hen.js (mới) — bảng nd_hen + nd_nhat_ky_hen, chỉ THÊM
             server/nd/hen.js (mới, 47 dòng) — nhịp chạy ngay lúc khởi động rồi mỗi 60 giây; kiểm lại người hẹn; lỗi mạng giữ "cho"
             server/nd/duLieu.js — capNhat có luc → taoHen; gianhHen / dangHen / huyHen / henLoi / dsHen; xuất – nhập hen[]
             server/nd/duong.js — cap-nhat nhận luc; GET /hen; DELETE /hen/:id · server/nd/tinh.js — giờ hẹn, giới hạn, mã lỗi, kiểm tệp nhập
             server/index.js (+1 dòng) · server/routes/backup.js (+2) · server/utils/donThu.js · HOP_DONG_API_ND.md v2 · kiem_tra_truoc_khi_giao.js (+1 dòng)
             viec/ND-HEN-1/thu_app_kh.md — thư nháp, chat gửi
BÀI THỬ:     cong_cu/thu_NDHEN1.js: bản chưa vá → ĐỎ 4 đạt · 25 hỏng (gốc bỏ qua `luc` và ĐĂNG NGAY); sau vá → XANH 77 · 0. thu_NDAPI1.js: gốc 84 · 6 → 90 · 0.
             Đột biến 111/111 BẮT. Soát độc lập 3 vòng (vòng 3 ĐẠT) + soát bảo mật 0 lỗ hổng.
ĐÃ RÀ K4:    chỗ ghi nd_ban: 2 hàm (doiBan — 3 nơi gọi; nhapToanBo), chỗ đổi trạng thái lịch: chỉ qua gianhHen (4 nơi gọi), nơi nhắc tên bảng nd_* ngoài server/nd: backup.js, donThu.js (đã khai đủ).
             KHÔNG đổi (có ca): cap-nhat không gửi luc giống từng byte, quay lại, tệp xuất cũ, sao lưu Excel, CORS, quyền, bảng nd_nhat_ky của máy thật.
CHƯA KIỂM:   Turso thật (rớt mạng giữa lúc chốt giao dịch, tranh khoá với đơn quầy khi đăng bù nhiều lịch lớn) · màn hình App KH (chưa có) · nhánh viec/* song song (lệnh rà bị người gác chặn): số đếm 45 dòng
             index.js trong thu_NDAPI1.js cần chat ghép với KHACH-TQ-1.
GIT:         git log --oneline -2 — xem câu trả lời cuối
BÀI HỌC:     KHOÁ 5 · NGUYÊN TẮC 4 · BỎ 3 — chi tiết ở ## Bài học
```

## Chat POS bàn 54 soát và ghép main (26.12, 22:33)
Đọc toàn bộ thay đổi trong `server/`: không thấy lỗi. Ghép main 908d6a8d (KHACH-TQ-1): vướng một chỗ là số đếm dòng `index.js` trong `thu_NDAPI1` A2 → 50 = 1 dòng nhịp + 49 của main.
Chạy lại trên bản ghép 7fd656be: NDAPI1 90/90, NDHEN1 77/77, KHACHTQ1 124/124; dựng lại `client/dist` không đổi. Bộ kiểm đầy đủ do cổng GitHub chạy ở PR.

SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 7fd656be
