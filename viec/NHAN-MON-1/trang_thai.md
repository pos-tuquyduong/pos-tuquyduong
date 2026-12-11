# NHAN-MON-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- HEAD 43f7023 · FETCH_HEAD 43f7023 (bằng nhau — không kéo)
```
43f7023 PHIEU: NHAN-MON-1
194b4f3 Merge pull request #205 from pos-tuquyduong/viec/QUAN-TT-2
1609ca1 QUAN-TT-2: SO CA thu_HOPDONG_KH 188 -> 189 (A16) sau ghep XOA-TB-1
```

## Tiến độ
- Bước 2 (đọc) xong · bước 3 (kế hoạch `ke_hoach.md`, agent phụ soát 4 câu) xong · bước 4: bài thử `cong_cu/thu_NHANMON1.js` viết xong, ĐỎ trên gốc
  (10.12, bản nháp đầu của bài: 5 đạt · 52 hỏng). Chưa sửa dòng code nào. **DỪNG vì câu hỏi Phạm vi dưới đây.** (Số hiện hành: mục vòng sửa MỚI NHẤT bên dưới.)

- Kho mở ở dạng nông (thiếu lịch sử) → thu_BH2 / thu_SAOLUUDEM1 / thu_NDAPI1 đỏ vì `bad revision cbbb809` (không phải lỗi code). Đã
  `git fetch --unshallow origin viec/NHAN-MON-1` (chỉ tải lịch sử) → `npm test`: PASS 214 · FAIL 0 · CẢNH BÁO 1.

- 11.12 (làm tiếp sau Q1 = a): code máy chủ + giao diện + hợp đồng v48 xong, `client/dist` build lại. Bài mới `cong_cu/thu_NHANMON1.js` 79 đạt · 0 hỏng;
  7 bài cũ sửa theo LUAT §6.7: 5 bài khoá danh sách trường /menu (KH1, KHAPI2, KHSP1, ANHMON1, THONGTINMON1) + `thu_KHO1` (danh sách cột `pos_products`)
  + `thu_HOPDONG_KH` (ca v48) thêm `nhan` — mỗi bài ĐỎ trên gốc, XANH trên HEAD
  (`bang_chung_do.txt`, đủ dòng `SỐ CA`). Bản mẫu: `ban_mau_pos.html` + `DAC_TA.md` sửa; bài thử chip chờ Q3.

## Chỗ vá → đột biến (`viec/NHAN-MON-1/dot_bien.py`, có ĐỐI CHỨNG; 37/37 BẮT sau vòng sửa 4; 50/50 sau việc thêm `ma` 11.12 vòng sửa 4)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| bước nâng cấp: gieo "Mới" mã `moi` | BV-GIEO-MOI | A1b |
| bước nâng cấp: chỉ gieo khi bảng rỗng | VS-GIEO-DOI | A3 |
| sao lưu có `pos_nhan_mon` | BV-SAO-LUU | A5 |
| ghi danh sách chỉ chủ quán | BV-CHI-CHU | B4 |
| xoá nhãn chỉ chủ quán | BV-CHI-CHU-XOA | B4 |
| tên ≤ 20 ký tự | VS-TEN-21 | B3 tên 21 |
| màu trong bộ màu cố định (không đen) | VS-MAU-LA | B3 màu lạ |
| lưu phải đủ mọi id đang có | BV-DU-ID | B3 thiếu một nhãn cũ |
| GET /nhan-mon đếm so_mon đúng (vòng sửa 3) | VS-SO-MON-0 | B1c |
| GET /nhan-mon phải đăng nhập (vòng sửa 3) | BV-DOC-XAC-THUC | B1d |
| lưu: id không được trùng (vòng sửa 2) | BV-DU-ID-TRUNG | B3 đủ số dòng, một id trùng |
| lưu: id phải có trong bảng (vòng sửa 2) | BV-DU-ID-LA | B3 đủ số dòng, một id không có |
| bộ màu ĐÚNG đỏ / vàng / kem (vòng sửa 1) | VS-MAU-THEM | B1 |
| màn Nhãn món nói số tối đa theo máy chủ (vòng sửa 1) | BV-TOI-DA-MAN | B6h |
| xoá nhãn gỡ id khỏi mọi món | BV-GO-KHI-XOA | B5 |
| tối đa 2 nhãn mỗi món (ghi) | VS-BO-CHAN-2, BV-QUA-NHIEU | C2 |
| id lạ → NHAN_SAI | BV-NHAN-SAI | C3 id lạ |
| id trùng → NHAN_SAI | VS-NHAN-TRUNG | C3 trùng id |
| không gửi `nhan` vẫn lưu được (K5) | VS-K5-CHAN-OAN | K1 |
| chỉ nhãn đang Hiện | BV-LOC-AN | D4 |
| "Mới" tự động chỉ khi chưa đủ 2 nhãn tích | VS-MOI-BO-DIEU-KIEN | D2 |
| "Mới" tự động chỉ cho món mới | VS-MOI-CU | D4 |
| "Mới" đếm nhãn tích ĐANG HIỆN (vòng sửa 1) | VS-SO-TICH-CA-AN | D11 |
| cắt tối đa 2 khi đọc (dữ liệu cũ) | BV-CAT-2 | D9 |
| menu quầy có `nhan_hien` | BV-NHAN-QUAY | D1 |
| App `/menu` có `nhan` | BV-NHAN-KHACH | F1 |
| App chỉ `{ ten, mau, mau_chu }` (không id nội bộ) | VS-NHAN-KHACH-ID | F1 |
| chip vẽ ở ChipNhan | BV-CHIP | E1 |
| chip nằm trong nút món ở Bán hàng | BV-CHIP-QUAY | E2 |
| form trang món: tích thứ 3 bị chặn + nhắc | BV-NHAC-TOI-DA | C5c |
| form trang món: chặn + nhắc theo toi_da máy chủ (vòng sửa 2) | VS-FORM-TOI-DA-CUNG | C5f / C5g |
| form: bỏ tích thì tắt dòng nhắc (vòng sửa 3) | BV-TAT-NHAC | C5h |
| form: người chỉ xem không bấm được nhãn (vòng sửa 3) | BV-KHOA-CHI-XEM | C5i |
| form: nút nhãn ẩn ghi "(đang ẩn)" (vòng sửa 3) | BV-CHU-DANG-AN | C5j |
| chip dài hơn ô thì thu gọn bằng … (vòng sửa 3) | BV-CHIP-THU-GON | E3b |
| hàng chip không lan ra ngoài ô (vòng sửa 4 — đưa đúng lỗi cắt mép cũ trở lại) | BV-KHOI-CHIP-RONG | E3b |
| (việc thêm `ma`) App `/menu` `nhan[]` có `ma` — anchor đổi theo dòng mới | BV-NHAN-KHACH | F1 / F2 / F6 |
| (việc thêm `ma`) App chỉ `{ ma, ten, mau, mau_chu }` | VS-NHAN-KHACH-ID | F1 |
| (việc thêm `ma`) gieo mã cố định cho cả 4 nhãn (Hot → `hot`) | BV-MA-GIEO | A1b |
| (việc thêm `ma`) bảng có sẵn từ bản nhánh cũ: câu gán mã còn thiếu — CHỈ chạy khi bước chạy dưới số chưa ghi sổ (gộp đánh 078; xem Q5) | BV-MA-CAP-NHAT | A6 |
| (việc thêm `ma`) câu gán mã không gán trùng mã đã có ở dòng khác (UNIQUE) | VS-MA-CAP-NHAT-TRUNG | A6d |
| (việc thêm `ma`, vòng sửa 2) gán theo id lượt gieo, KHÔNG theo thứ tự hiện tại (A6 đổi thứ tự Hot / Bán chạy) | VS-MA-THEO-THU-TU | A6 |
| (việc thêm `ma`, vòng sửa 2) hàm quyết nhãn trả khoá `ma` = null (không vắng) cho nhãn tự thêm | VS-MA-VANG-CHON | F5 |
| (việc thêm `ma`, vòng sửa 2) monKhach giữ khoá `ma` = null (không vắng) | VS-MA-VANG-KHACH | F5 |
| (việc thêm `ma`, vòng sửa 4) câu gán mã CHỈ điền ô trống (`ma_he_thong IS NULL`), không ghi đè mã có sẵn | BV-MA-CHI-O-TRONG | A6d |
| (việc thêm `ma`, vòng sửa 4) vị trí cố định id `moi` + i, không đếm hạng khi dòng gieo đã xoá | VS-MA-DEM-HANG | A6e |
| (việc thêm `ma`) gán theo LƯỢT GIEO (id liền sau dòng `moi`), không theo tên | VS-MA-THEO-TEN | A6 / A6c |
| (việc thêm `ma`) hàm quyết nhãn trả `ma` (cả "Mới" tự thêm) | BV-MA-CHON | D1b / F1 |
| (việc thêm `ma`) `ma` = mã lưu, không suy từ tên hiển thị | VS-MA-THEO-TEN-DOC | D1b / F1 / F4 / F5 |
| (việc thêm `ma`) monKhach chép `ma` | BV-MA-KHACH | F1 |
| (việc thêm `ma`) màn Cài đặt (PUT danh sách) không sửa được mã | VS-SUA-MA | F7 |

## Soát lần 1 (`/ra-soat`, agent độc lập, 11.12) — nguyên văn
```
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
1. cong_cu/thu_NHANMON1.js KHÔNG nối vào kiem_tra_truoc_khi_giao.js (NHU-CAU-1 có: kiem_tra_truoc_khi_giao.js:984 chayBaiThat('cong_cu/thu_NHUCAU1.js');
   grep "NHANMON1" trong file đó = 0 chỗ) → sau khi gộp, npm test / hook pre-commit / cổng các PR sau KHÔNG chạy 79 ca này — khoá thành lời dặn. File
   ngoài Phạm vi → ít nhất phải có dòng Phát hiện / Câu hỏi; trang_thai.md không nhắc. — K6 / K3 (khoá không thành khoá)
2. ban_mau_pos/DAC_TA.md:114-115 ghi [CHẮC] "Màu nền chip từ bộ đỏ / vàng / kem, không đen" nhưng server/utils/nhanMon.js:18-19 MAU_NHAN có thêm
   Vàng đất, Lục #3f7a45, Lam #29406b; màn Cài đặt cho chọn đủ 6 (bài thử B2b còn dùng 'lam'). Bản vẽ ĐÃ CHỐT đang nói sai so với code — hoặc thu bộ màu
   về đỏ/vàng/kem, hoặc sửa DAC_TA (phải hỏi chủ quán). — K1
3. Nghiệm thu E "chay_thu.sh … thêm ≥ 1 phép chip": vẫn 235 phép, không phép mới; ban_mau_pos/thu/thu_nhan.js chưa có trong kho (chờ Q3,
   trang_thai.md:68-72). — thiếu nghiệm thu
4. Số bước: phiếu dòng 101 chốt "main đã có 077 → dùng 078", file vẫn server/nang_cap/077_nhan_mon.js (chờ Q2). Gộp mà không đổi → kiemSoBuoc
   (server/nang_cap/chay.js:33-43) báo trùng số 077 → nâng cấp hỏng, đường kho 503. Bài thử + dot_bien tìm theo *_nhan_mon.js nên đổi tên an toàn, nhưng
   PHẢI làm trước khi gộp. — K7 (giao nhận), còn mở
5. Số trong trang_thai.md lệch: dòng 13 ghi gốc "5 đạt · 52 hỏng" nhưng bang_chung_do.txt:5,54 ghi "5 đạt · 57 hỏng"; dòng 19 ghi "6 bài cũ khoá danh sách
   trường /menu (+ thu_KHO1)" — thực tế 5 bài /menu (KH1, KHAPI2, KHSP1, ANHMON1, THONGTINMON1) + KHO1 + HOPDONG_KH = 7 bài cũ sửa
   (bang_chung_do.txt:57-64). — K1 (bổ sung 11.11: cập nhật lại MỌI số sau mỗi vòng)
6. trang_thai.md KHÔNG ghi kết quả npm test / --day-du / node tu_chay/cong.js chay sau vá (dòng 16 chỉ có npm test TRƯỚC code). LUAT §6.3 bắt ghi.
   (Soát đã chạy npm test + --day-du: xanh; cong.js chay chưa ai chạy.) — K6
7. Chú thích cũ: server/routes/products.js:257 mô tả PUT /thong-tin liệt kê trường thiếu `nhan`; server/utils/thongTinMon.js:5 danh sách cột pos_products
   thiếu `nhan`. — K1 (TU-CHAY-6), nhẹ
8. client/src/pages/CaiDat/NhanMon.jsx:59 viết cứng "(mỗi món tối đa 2 nhãn)" trong khi GET /nhan-mon trả toi_da và FormThongTinMon dùng nó — đổi
   TOI_DA_NHAN_MON là câu này sai. — số cứng (mục G), nhẹ
9. Bài thử dò chữ tự viết: cong_cu/thu_NHANMON1.js:419,421 (C5b/C5c) kiểm chuỗi 'Tối đa 2 nhãn' — nên kiểm phần tử data-viec="nhac-toi-da". — E12, nhẹ
   (BV-NHAC-TOI-DA vẫn bắt)
NGHI NGỜ:
- Luật "Mới" tự thêm: nhanMon.js:93-95 soTich chỉ đếm nhãn tích ĐANG HIỆN → món mới tích Hot + một nhãn ẩn → [Mới, Hot]. Hợp đồng v48 + phiếu D chỉ nói
  "chưa đủ 2 nhãn tích". Chưa có ca / đột biến khoá cách hiểu này. Cần chat xác nhận.
- Đua hai màn: form trang món đã tải danh sách, Cài đặt xoá một nhãn đang tích → Lưu gửi id cũ → 400 NHAN_SAI, cả mô tả không lưu (lời báo bảo tải lại) —
  có thể coi là chặn oan nhẹ (K5).
- nhanMon.js:34 docCaiDat so_mon đếm cả món đã xoá mềm / tắt bán → hộp xoá "Đang gắn ở N món" có thể nói nhiều hơn món khách thấy.
- Đặt chỗ: client/src/utils/api.js:527-530 API nhãn nằm trong nhuCauApi (kế hoạch ke_hoach.md:32 ghi nhanMonApi) — tách rõ hơn (tiêu chí 7);
  /api/kh/menu đọc so_ngay_mon_moi hai lần (nhuCau.choApp + nhanMon.choMenu mỗi bên gọi hamLaMoi). Nhẹ.
- Hai nhãn gieo Hot + Đặc biệt cùng màu 'do' (077_nhan_mon.js:9) — chip giống hệt.
NGHIỆM THU: 6/9 mục có bằng chứng · thiếu: E (bài thử bản mẫu chưa thêm phép chip; độ vừa khít trên điện thoại/máy tính bảng chưa ai kiểm);
  G (cong.js chay chưa chạy/ghi; trang_thai chưa ghi npm test/--day-du sau vá); H (chưa có báo cáo 7 mục + thao tác cho chủ quán thử tay)
CHƯA SOÁT ĐƯỢC: node tu_chay/cong.js chay; bộ màu / chip xuống dòng / đè giá trên màn thật; so với main (không có ref); các bài cũ có cụm bí mật
  của bài thử chỉ đọc diff (đã chạy qua npm test).
BÀI HỌC: KHOÁ — mỗi cong_cu/thu_<VIEC>.js mới phải có dòng chayBaiThat trong kiem_tra_truoc_khi_giao.js hoặc phiếu ghi "không — <lý do>"; KHOÁ — bài thử
  bản mẫu khoá các [CHẮC] dữ liệu của DAC_TA (bộ màu) bằng đối chiếu hằng số máy chủ; NGUYÊN TẮC (K1) — chat trả lời đổi tên file trong Phạm vi (077→078)
  thì sửa luôn dòng Phạm vi cùng commit; NGUYÊN TẮC (E12) — ca thử dòng nhắc giao diện kiểm theo data-viec, không theo câu chữ.
```
(Ghi chú phiên chính: chữ "cụm bí mật của bài thử" ở dòng CHƯA SOÁT ĐƯỢC thay đúng một từ tiếng Anh trong bản gốc — người gác chặn lệnh chứa từ đó.)

## Vòng sửa 1 (sau soát lần 1)
| Lỗi soát | Xử lý |
|---|---|
| 1 bài mới không nối vào `kiem_tra_truoc_khi_giao.js` | file ngoài Phạm vi → **Q4** dưới đây |
| 2 DAC_TA nói đỏ/vàng/kem, code có 6 màu | thu `MAU_NHAN` về ĐÚNG đỏ / vàng / kem như phiếu A (`server/utils/nhanMon.js`); ca B1 khoá BẰNG bộ mã `['do','vang','kem']`; đột biến VS-MAU-THEM |
| 3 bản mẫu chưa có phép chip | chờ **Q3** (người gác chặn) — bài 5 phép đã viết sẵn |
| 4 số bước 077 / 078 | chờ **Q2** — đổi tên là một `git mv`, bài thử + đột biến tìm theo `*_nhan_mon.js` |
| 5 số lệch trong trang_thai | sửa dòng 13, 19; số hiện hành ở đây |
| 6 chưa ghi kết quả kiểm sau vá | ghi dưới đây |
| 7 chú thích thiếu `nhan` | `server/routes/products.js` (lời PUT /thong-tin), `server/utils/thongTinMon.js` (danh sách cột) |
| 8 NhanMon.jsx viết cứng "tối đa 2" | đọc `toi_da` máy chủ trả; ca B6h (máy chủ trả 3 → màn nói 3); đột biến BV-TOI-DA-MAN |
| 9 C5b/C5c dò chữ | kiểm phần tử `data-viec="nhac-toi-da"` (C5c thêm: số trong dòng nhắc = toi_da) |
| nghi ngờ "Mới" đếm nhãn ẩn | giữ cách đang chạy (nhãn ẩn không chiếm chỗ chip → món mới tích Hot + 1 nhãn ẩn ra [Mới, Hot]); khoá bằng ca D11 + đột biến VS-SO-TICH-CA-AN; Ghi chú v48 nói rõ "tích ĐANG HIỆN"; ghi Phát hiện để chat xác nhận |

Kết quả sau vòng sửa 1:
- `cong_cu/thu_NHANMON1.js` 81 đạt · 0 hỏng; trên gốc 5 đạt · 58 hỏng (`bang_chung_do.txt`). Đột biến `python3 viec/NHAN-MON-1/dot_bien.py`: đối chứng xanh
  81/0, **27/27 BẮT**.
- Trước vòng sửa (HEAD 5dab0cea): `npm test -- --day-du` → PASS 218 · FAIL 0 · CẢNH BÁO 1 (cảnh báo cũ packages.js); `bash ban_mau_pos/chay_thu.sh` 235 · 0.
- Bảng chỗ vá → đột biến thêm: bộ màu ĐÚNG đỏ/vàng/kem → VS-MAU-THEM (B1) · màn nói số tối đa theo máy chủ → BV-TOI-DA-MAN (B6h) · "Mới" đếm nhãn tích
  đang hiện → VS-SO-TICH-CA-AN (D11).

(Q4 — xem mục "## Câu hỏi".)

## Soát lần 2 (`/ra-soat`, agent độc lập mới, 11.12) — nguyên văn
```
KHÔNG ĐẠT — không có lỗi NẶNG (không đụng tiền / điểm / ví / bảo mật, không sửa file ngoài Phạm vi); còn 6 lỗi NHẸ + 3 mục nghiệm thu (E, G, H).
Kiểm chạy lại: thu_NHANMON1 81 · 0; dot_bien đối chứng 81/0, 27/27 BẮT; bài HEAD trên server/ + client/src của 43f7023 → 5 · 58 (khớp); 3 đột biến tự dựng SỐNG.
LỖI TÌM ĐƯỢC:
1. server/utils/nhanMon.js:46 (luuDs) — hai vế `new Set(idGui).size !== idGui.length` và `idGui.some((x) => !theoId.has(x))` không có ca riêng: đột biến
   xoá từng vế → bài vẫn 81 · 0 (SỐNG cả hai). Ca B3 "id lạ" (cong_cu/thu_NHANMON1.js:216) gửi 6 dòng cho 5 nhãn → vế độ dài chặn trước (một ca vi phạm hai
   phép). Hậu quả nếu mất vế: id trùng → thứ tự lặng lẽ sai; id lạ cùng độ dài → c undefined dòng 60 → 500 thay vì 400. Thêm ca "đủ số dòng, có một id trùng"
   và "đủ số dòng, thay một id bằng 99999" + 2 đột biến. — K3 — NHẸ
2. client/src/components/ThongTinMon.jsx:112 + :159 — form trang món KHÔNG bị khoá "tối đa theo máy chủ": đổi `dsNhan.toiDa` thành 2 cứng (cả chặn lẫn nhắc) →
   bài vẫn 81/0 (SỐNG) vì C5 (thu_NHANMON1.js:424-436) chỉ thử toi_da = 2. Vòng sửa 1 khoá cho NhanMon.jsx (B6h) mà quên đường song song là form; tên ca C5c
   nói "số máy chủ trả" mà chỉ kiểm 2. Thêm ca toi_da = 3 cho form. — K4 / K3 — NHẸ
3. viec/NHAN-MON-1/bang_chung_do.txt:5-54 — đầu file nói "chạy lại sau vòng sửa 1 … 5 · 58" nhưng các dòng ✗ là của lần ĐẦU (57 dòng): tên ca cũ (B1 "bảng màu
   có tên + toi_da = 2", B2b "màu lam"), thiếu ✗ D11 (chạy thật trên gốc D11 ĐỎ). Chép lại đúng đầu ra mới. — K1 — NHẸ
4. trang_thai.md tiêu đề "## Chỗ vá → đột biến (…; 24/24 BẮT)" số cũ (thật 27/27); 3 đột biến mới chỉ ghi văn xuôi ở "Vòng sửa 1", chưa vào bảng. — K1 — NHẸ
5. trang_thai.md — Q4 nằm trong "## Vòng sửa 1", KHÔNG trong "## Câu hỏi" (chỉ Q1–Q3) → chat đọc Câu hỏi sẽ sót. Nội dung đúng luật, sai chỗ. — K7 — NHẸ
6. Q3 — bài 5 phép bản mẫu "đã viết sẵn, chạy thử ngoài kho" nhưng không có trong kho → phiên mất là mất bài, chat không đọc được thứ được hỏi duyệt. Lưu bản
   nháp vào viec/NHAN-MON-1/ (trong Phạm vi). — K7 — NHẸ
NGHI NGỜ:
- 3 nghi ngờ lần 1 chưa có dòng xử lý / Phát hiện: (a) đua hai màn — xoá nhãn khi form đang mở → 400 NHAN_SAI, mất cả mô tả vừa gõ (K5 nhẹ); (b) 077:9 Hot +
  Đặc biệt cùng 'do' (bộ 3 màu, 4 nhãn buộc trùng) — ghi cho chat / chủ quán biết; (c) /api/kh/menu đọc so_ngay_mon_moi hai lần (nhuCau.choApp:173 +
  nhanMon.choMenu:104).
- Xoá hẳn "Mới" không làm lại được (nhãn thêm mới ma_he_thong NULL — nhanMon.js:56; bước chỉ gieo khi bảng rỗng — 077:22) → "Mới tự gắn" mất vĩnh viễn nếu
  không sửa CSDL tay; hộp hỏi xoá (NhanMon.jsx:82-84) không nói hậu quả. Phiếu D cho xoá → Phát hiện, không phải lỗi.
- nhanMon.js:22 veMau: màu ngoài bộ vẽ thành đỏ (chưa có ca); kho thử từng lưu 'lam' → <select> NhanMon.jsx:73 hiện "Đỏ" nhưng giữ 'lam' → Lưu 400 tới khi đổi màu.
- thu_NHANMON1.js:375 (E2) dò chuỗi JSX trong BanHangMoi.jsx thay vì vẽ màn (có BV-CHIP-QUAY bắt, vẫn là kiểm "bản vá có mặt" — E12).
- HOP_DONG_API_KH.md:735 khối máy đọc chỉ ghi "data[].nhan", không ghi trường con (quy ước file vốn lẫn lộn — topping cũng không).
- NhanMon.jsx:68 maxLength={20} đếm UTF-16, máy chủ đếm ký tự (nhanMon.js:21) → tên có emoji bị màn chặn sớm hơn. Nhẹ.
- Phát hiện "~30 bài thử cũ giả utils/api": grep ra 20 file cong_cu/ giả 'utils/api', 6 xuất nhuCauApi — "~30" chưa có căn cứ.
NGHIỆM THU: 6/9 · thiếu: E (bản mẫu chưa thêm phép chip — chay_thu.sh 235, chờ Q3; "vừa khít điện thoại / máy tính bảng" chưa kiểm — .bh-chip-nhan nowrap +
  .bh-mon overflow:hidden → nhãn 20 ký tự trên ô hẹp có thể bị cắt); G (sau vòng sửa 1 chỉ ghi npm test / --day-du "trước vòng sửa"; cong.js chay chưa ghi
  bao giờ — LUAT §6.3); H (chưa báo cáo 7 mục + thao tác thử tay). Có: A (A0–A5, số bước chờ Q2), B (B1–B6h), C (C1–C5e), D (D1–D11), F (F1–F3, v48), K5 (K1–K4).
CHƯA SOÁT ĐƯỢC: npm test / --day-du / cong.js chay trên HEAD (không chạy theo dặn; commit build a2e3987e đứng sau mọi commit client/src); chip thật trên
  điện thoại; so với main (077 trùng — Q2); bài thử bản mẫu 5 phép (không có trong kho).
BÀI HỌC: KHOÁ — vá "đọc số tối đa từ máy chủ" ở một màn thì khoá MỌI màn hiện số đó (ca toi_da ≠ hằng số cho từng màn); KHOÁ — mỗi vế OR của điều kiện chặn
  có ca riêng chỉ vi phạm vế đó + đột biến gỡ đúng vế; NGUYÊN TẮC (K1) — chạy lại bằng chứng thì chép lại TOÀN BỘ dòng ✗ mới, không chỉ dòng tổng; NGUYÊN TẮC
  (K7) — mọi câu hỏi cho chat nằm trong "## Câu hỏi", bản nháp chờ duyệt lưu trong viec/<MÃ>/; NGUYÊN TẮC — mỗi nghi ngờ của lần soát trước có một dòng xử lý
  hoặc Phát hiện.
```

## Vòng sửa 2 (sau soát lần 2 — chỉ bài thử, đột biến, hồ sơ; không đổi code chạy thật)
| Lỗi soát | Xử lý |
|---|---|
| 1 hai vế luuDs không có ca riêng | ca B3 "đủ số dòng, một id trùng" + "đủ số dòng, một id không có" (mỗi ca chỉ vi phạm một vế); đột biến BV-DU-ID-TRUNG, BV-DU-ID-LA |
| 2 form trang món chưa khoá theo toi_da | ca C5f (máy chủ trả 3 → tích thứ 3 được, thứ 4 bị chặn, nhắc nói 3) + C5g (Lưu gửi 3 nhãn); đột biến VS-FORM-TOI-DA-CUNG |
| 3 bằng chứng đỏ chép dòng ✗ cũ | chạy lại bài 8964d253 trên gốc → chép NGUYÊN đầu ra (5 · 60) vào `bang_chung_do.txt`; `SỐ CA cong_cu/thu_NHANMON1.js: 85` |
| 4 bảng đột biến số cũ | bảng "Chỗ vá → đột biến" thêm 6 dòng, tiêu đề 30/30 |
| 5 Q4 sai chỗ | chuyển Q4 xuống "## Câu hỏi" |
| 6 bài bản mẫu ngoài kho | lưu `viec/NHAN-MON-1/thu_nhan_ban_mau.js` (bản nháp chờ Q3) |
| nghi ngờ a, b, c + xoá "Mới" + veMau + maxLength + E2 + khối máy đọc + "~30" | mỗi điểm một dòng ở "## Phát hiện" |

Kết quả sau vòng sửa 2: `cong_cu/thu_NHANMON1.js` 85 đạt · 0 hỏng (gốc 5 · 60); đột biến đối chứng 85/0, **30/30 BẮT**. Code chạy thật không đổi từ vòng
sửa 1 (HEAD code cuối a2e3987e): `npm test -- --day-du` trên đó → PASS 218 · FAIL 0 · CẢNH BÁO 1 (cảnh báo cũ packages.js).

## Soát lần 3 (`/ra-soat`, agent độc lập mới, 11.12) — nguyên văn
```
KHÔNG ĐẠT — chỉ còn lỗi NHẸ (đủ điều kiện vòng sửa 4 theo LUAT §6.5), cộng 3 mục nghiệm thu thiếu (E, G, H — G và H một phần do quy trình hoặc chờ Q3, Q4).
Kiểm chạy lại: thu_NHANMON1 HEAD 85 · 0; --may-chu gốc 43f7023 → 5 · 60 (khớp bang_chung_do); dot_bien đối chứng 85/0, 30/30 BẮT; chay_thu.sh 235 · 0;
bản nháp thu_nhan_ban_mau.js: bản mẫu mới 5 · 0, gốc 2 · 3 (khớp Q3); git log a2e3987e..HEAD -- client/src rỗng, bundle index-CzJr29JU.js có nhac-toi-da
và "mỗi món tối đa ',u,' nhãn"; 10 đột biến tự dựng: 6 SỐNG, 4 bị bắt.
LỖI TÌM ĐƯỢC:
1. cong_cu/thu_NHANMON1.js:263 (B1b) — tên ca "so_mon mỗi nhãn (số món đang gắn)" nhưng chỉ kiểm Number.isInteger. Đột biến nhanMon.js:35
   `so_mon: dem.get(x.id) || 0` → `so_mon: 0` → 85 · 0 (SỐNG). Số này là số hộp hỏi xoá nói với chủ quán ("Đang gắn ở N món…", NhanMon.jsx) — đúng lời phiếu B.
   B5 chỉ khoá so_mon của cửa DELETE; B6d dùng dữ liệu giả. Thêm ca gắn nhãn cho k món rồi GET → so_mon = k (có món gắn hai nhãn) + đột biến. — K3 — NHẸ
2. server/routes/products.js:526 `router.get('/nhan-mon', authenticate, …)` — đúng nhưng không có ca 401; đột biến bỏ authenticate → 85 · 0 (SỐNG). LUAT §4.
   Thêm ca "không token → 401" + đột biến. — K3 — NHẸ
3. Form trang món (ThongTinMon.jsx) 3 nhánh mới không ca khoá, đột biến SỐNG: bỏ tích thì tắt dòng nhắc (108 setNhac(false)); nút nhãn khoá khi chỉ xem
   (157 disabled={chiXem} — máy chủ vẫn 403); chữ " (đang ẩn)" trên nút nhãn ẩn (158 — kế hoạch tự đặt, phiếu không đòi). — K3 — NHẸ
4. client/src/pages/BanHang/banHang.css:49 `.bh-chip-nhan { … white-space: nowrap }` không max-width / text-overflow; ô món tối thiểu 150px (:35) và
   .bh-mon overflow:hidden (:37) → chip tên 20 ký tự (~140px) bị CẮT mép phải. Phiếu E đòi "chip xuống dòng hoặc thu gọn"; ChipNhan.jsx:4 chỉ hứa xuống dòng.
   Soát lần 2 đã nêu ở NGHIỆM THU E, vòng sửa 2 không có dòng xử lý / Phát hiện. — K4 / nghiệm thu E — NHẸ
5. trang_thai.md:13 "(Số hiện hành: mục 'Vòng sửa 1'.)" đã cũ — số hiện hành ở "Vòng sửa 2" (85 · 0, gốc 5 · 60, 30/30). — K1 — NHẸ
6. ThongTinMon.jsx:82 chú thích prop `mon: { …, gioi_thieu, youtube }` thiếu `nhan[]` (form đọc mon.nhan dòng 79, onXong trả nhan dòng 123). — K1 — NHẸ
NGHI NGỜ:
- NhanMon.jsx:12 TEN_TOI_DA = 20 chép tay hằng số nhanMon.js:14 (khuôn NhuCau.jsx:20 cũng vậy); GET /nhan-mon không trả ten_toi_da. Chưa đủ căn cứ gọi là lỗi.
- PUT /products/thong-tin đọc dsId ngoài giao dịch (products.js:269) → có thể ghi id vừa bị xoá ở máy khác; hậu quả đã che (docId / chonNhan bỏ id lạ,
  form nhanCon lọc, C5d). Cùng khuôn nhu_cau.
- nhanMon.choMenu (:104) gọi hamLaMoi ngoài try/catch — pos_settings lỗi thì menu lỗi, nhưng các truy vấn khác của layMenuQuay cũng lỗi theo.
- Nhật ký xoá nhãn nk('mon', …, 'nhan', …) (nhanMon.js:84) không ca khoá (đột biến SỐNG). Không thuộc nghiệm thu.
- Bản nháp thu_nhan_ban_mau.js chưa khoá câu [CHẮC] "bộ đỏ / vàng / kem" của DAC_TA.
NGHIỆM THU: 6/9 — A, B (riêng "nói số món đang gắn" chưa khoá — lỗi 1), C (C1–C5g), D (D1–D11), F, K5. Thiếu: E (bài bản mẫu chưa trong kho — Q3;
  vừa khít điện thoại / máy tính bảng chưa kiểm + lỗi 4); G (cong.js chay làm SAU; Q4); H (làm SAU).
CHƯA SOÁT ĐƯỢC: npm test / --day-du / cong.js chay trên HEAD; chip thật trên điện thoại (độ rộng lỗi 4 là ước tính); main (077 — Q2); Turso thật; màn xem
  nhật ký món hiển thị trường 'nhan'.
BÀI HỌC: KHOÁ — ca tên "số X" so BẰNG con số tính tay, mỗi trường đếm màn đọc ra có đột biến "trả 0"; KHOÁ — mỗi cửa mới có xác thực có ca "không token
  → 401" + đột biến gỡ middleware; NGUYÊN TẮC (K4) — mục NGHIỆM THU của lần soát trước cũng phải có dòng xử lý / Phát hiện; NGUYÊN TẮC (K1) — sau mỗi vòng
  sửa grep trang_thai tìm mọi câu trỏ "số hiện hành" và mọi chú thích prop / thân hàm của file vừa thêm trường.
```
(Ghi chú phiên chính: chữ "không token" là nguyên văn của bản soát — ở đây là "không có phiên đăng nhập".)

## Vòng sửa 3 (sau soát lần 3)
| Lỗi soát | Xử lý |
|---|---|
| 1 B1b chỉ kiểm kiểu số | ca B1c: 801 gắn [nhãn 2, nhãn 3], 802 gắn [nhãn 2] → so_mon 0 / 2 / 1 / 0 (tính tay); đột biến VS-SO-MON-0 |
| 2 GET /nhan-mon không có ca 401 | ca B1d (không đăng nhập → 401); đột biến BV-DOC-XAC-THUC |
| 3 form: 3 nhánh không ca | C5h (bỏ tích → tắt nhắc), C5i (chỉ xem → mọi nút nhãn khoá), C5j ("(đang ẩn)"); đột biến BV-TAT-NHAC, BV-KHOA-CHI-XEM, BV-CHU-DANG-AN |
| 4 chip tên dài bị cắt mép | `banHang.css` `.bh-chip-nhan` thêm `max-width: 100%; overflow: hidden; text-overflow: ellipsis` (+ `.bh-nhan-mon` max-width 100%) → chip dài hơn ô thu gọn bằng "…" (phiếu E "xuống dòng hoặc thu gọn"); ca E3b; đột biến BV-CHIP-THU-GON; build `client/dist` (dc3e7b57) |
| 5 trang_thai dòng 13 trỏ số cũ | trỏ "mục vòng sửa MỚI NHẤT" |
| 6 chú thích prop `mon` thiếu `nhan[]` | thêm (`ThongTinMon.jsx`) |
| nghi ngờ (TEN_TOI_DA chép tay, dsId ngoài giao dịch, hamLaMoi ngoài try, nhật ký món khi xoá nhãn, bản nháp chưa khoá bộ màu) | mỗi điểm một dòng ở "## Phát hiện" |

Kết quả sau vòng sửa 3: `cong_cu/thu_NHANMON1.js` 91 đạt · 0 hỏng (gốc 5 · 60); đột biến đối chứng 91/0, **36/36 BẮT**.


## Soát lần 4 (`/ra-soat`, agent độc lập mới, 11.12 — sau vòng sửa 3) — nguyên văn
```
KHÔNG ĐẠT — không có lỗi NẶNG, chỉ còn 2 lỗi NHẸ → đủ điều kiện vòng sửa 4 (LUAT §6.5). Không đụng tiền, điểm, ví, bảo mật, file Cấm, ngoài Phạm vi.
Tự chạy lại: thu_NHANMON1 91 · 0; bài HEAD trên gốc 43f7023 (--may-chu) 5 · 60 khớp bang_chung_do.txt:73 (B1c, B1d, C5h–j, E3b không tới được vì B, C5, E
dừng giữa chừng trên gốc); dot_bien đối chứng 91/0, 36/36 BẮT, git status sạch; git log dc3e7b57..HEAD -- client/src rỗng, index-D4qYOzNB.css có đủ hai luật
CSS mới, index.html trỏ đúng. Đo bố cục chip bằng Chrome thật (ô món 150px, đúng CSS banHang.css): chip ngắn ("Hot", "Bán chạy", "Mới", "Đặc biệt", "Hot 🔥")
không bị cắt (30/30, 59/59, 31/31, 53/53, 46/46); chip 20 ký tự thu gọn "…" (164 > 124); giá ở hàng riêng (y 43, chip y 25–41), không đè; không cắt dọc
(16 = 16) với phông mặc định.
LỖI TÌM ĐƯỢC:
1. cong_cu/thu_NHANMON1.js:386-389 (E3, E3b) + viec/NHAN-MON-1/dot_bien.py:66 (BV-CHIP-THU-GON) — bài thử không khoá phần CSS bắt buộc thứ hai của bản vá
   soát-3 lỗi 4: `max-width: 100%` của `.bh-nhan-mon` (banHang.css:48). E3 chỉ dò flex-wrap; E3b chỉ dò khối .bh-chip-nhan (49-50). Đo Chrome: bỏ đúng thuộc
   tính đó → chip 20 ký tự lan tới x = 182 trong ô 150px → bị .bh-mon overflow:hidden (37) cắt mép — ĐÚNG lỗi cũ soát lần 3; HEAD thu gọn, mép phải x = 142.
   Đột biến đó SỐNG (suy từ biểu thức E3/E3b). Tên ca E3b hứa "không bị cắt mép" mà máy chỉ kiểm khối chip. BV-CHIP-THU-GON chỉ gỡ phần thêm vào chip, không
   đưa ĐÚNG lỗi cũ trở lại (K3 · TACH-GL). Sửa: E3b kiểm thêm `.bh-nhan-mon … max-width: 100%` + đột biến gỡ riêng dòng 48. — K3 — NHẸ
2. ban_mau_pos/ban_mau_pos.html:48 (.chip-nhan không max-width/ellipsis) + ban_mau_pos/DAC_TA.md:111-115 — vòng sửa 3 thêm hành vi giao diện mới (chip dài
   hơn ô thu gọn "…") vào mã thật, bản vẽ đã chốt + đặc tả không nói tới. CLAUDE.md §9 "Đổi thiết kế thì sửa bản mẫu trước". Phiếu E cho "xuống dòng hoặc thu
   gọn" nên không trái quyết định chủ quán — đường song song (bản mẫu) bị sót. Sửa: một dòng DAC_TA + CSS bản mẫu, hoặc ít nhất một dòng Phát hiện. — K4 — NHẸ
NGHI NGỜ:
- banHang.css:48 margin-left 5px + max-width 100%: khi chip thu gọn, khối chip lấn 5px vào lề phải (tên món hết 137, khối chip 142, nút 150) — không cắt (lề
  trong 12px), không đè giá; lệch mắt nhẹ.
- overflow:hidden trên chip cao 16px với phông thật Be Vietnam Pro: dấu tiếng Việt chồng trên chữ hoa ("ẤM", "ĐẶC BIỆT") hoặc emoji có thể bị cắt mép trên —
  phông mặc định thì không; không có phông này để đo.
- C5h/C5i/C5j đọc nút qua bộ dựng màn tối giản (không DOM thật); đột biến bắt đủ cả 3 → không coi là lỗi.
NGHIỆM THU: 6/9 đủ — A (A0–A5; 077 chờ Q2), B (B1–B6h, B1c, B1d), C (C1–C5j), D (D1–D11), F (F1–F3, v48), K5 (K1–K4). Thiếu: E (một phần — chip, chạm chip =
  chạm món, thu gọn có bằng chứng E1/E2 + đo Chrome; thiếu phép thử bản mẫu — Q3 — và lỗi 1); G (một phần — đỏ trên gốc, 36/36 có đủ 4 đột biến phiếu đòi
  VS-BO-CHAN-2, BV-LOC-AN, VS-MOI-BO-DIEU-KIEN, BV-NHAN-KHACH; chưa npm test / --day-du / cong.js sau vòng sửa 3 — làm sau theo quy trình); H (làm sau).
CHƯA SOÁT ĐƯỢC: npm test, --day-du, cong.js chay; phông Be Vietnam Pro thật, điện thoại / máy tính bảng thật (chỉ đo Chrome không giao diện, ô 150px); đột biến
  lỗi 1 chưa chạy qua bộ đột biến (SỐNG suy từ biểu thức, việc cắt khi bỏ thuộc tính đã đo Chrome); Turso thật; main (077/078 — Q2).
BÀI HỌC: KHOÁ — sửa bố cục CSS thì mỗi thuộc tính BẮT BUỘC (con lẫn khối cha) có đột biến riêng, đột biến đưa đúng hiện tượng cũ trở lại; kho có Playwright +
  Chrome để đo vị trí thật thay vì dò chuỗi CSS. NGUYÊN TẮC (K4, CLAUDE.md §9) — vòng sửa thêm hành vi giao diện màn Bán hàng thì cùng commit sửa
  ban_mau_pos.html + DAC_TA.md, hoặc ghi Phát hiện.
```

## Vòng sửa 4 (LUAT §6.5 — soát lần 4 chỉ còn lỗi NHẸ; chat soát thay, không gọi agent soát nữa)
| Lỗi soát | Xử lý |
|---|---|
| 1 E3b không khoá `max-width: 100%` của hàng chip `.bh-nhan-mon` | E3b kiểm cả khối `.bh-nhan-mon`; đột biến BV-KHOI-CHIP-RONG gỡ đúng thuộc tính đó (đưa lại hiện tượng chip lan ra ngoài ô bị cắt) → BẮT |
| 2 bản mẫu + DAC_TA chưa có "chip dài thu gọn" | `ban_mau_pos.html` `.nhan-mon` max-width 100%, `.chip-nhan` max-width / overflow / ellipsis; `DAC_TA.md` thêm câu "xuống dòng; chip dài hơn ô thu gọn bằng …" (phiếu E cho "xuống dòng hoặc thu gọn") |

Kết quả sau vòng sửa 4: `cong_cu/thu_NHANMON1.js` 91 đạt · 0 hỏng (gốc 5 · 60); đột biến đối chứng 91/0, **37/37 BẮT**; `bash ban_mau_pos/chay_thu.sh` 235 đạt ·
0 hỏng; bản nháp chip bản mẫu trên bản mẫu mới 5 · 0. Vòng sửa 4 không đổi `server/` hay `client/src/`: `npm test -- --day-du` trên code cuối (dc3e7b57) →
PASS 218 · FAIL 0 · CẢNH BÁO 1, "dist đã commit KHỚP với src hiện tại".

SOÁT LẦN CUỐI: chat soát thay

## Câu hỏi
**Q1 (Phạm vi — cần trước khi viết code).** Phiếu A đòi BẢNG mới `pos_nhan_mon` (bước 077). Sổ `QUYET_DINH_CHU_QUAN.md` dòng 482 (31.10): "bảng mới
nào cũng phải nằm trong sao lưu", và `npm test` khoá luật đó: `cong_cu/thu_SAOLUU2.js` phép D2c (dòng 87–111, gọi từ
`kiem_tra_truoc_khi_giao.js:535`) quét mọi `CREATE TABLE IF NOT EXISTS` của `server/nang_cap/**` → bảng nào thiếu trong `BACKUP_TABLES` của
`server/routes/backup.js` là ĐỎ. `server/routes/backup.js` KHÔNG có trong `## Phạm vi` (NHU-CAU-1 có — `viec/NHU-CAU-1/phieu.md:49`).
Hai cách:
- **(a) — đề xuất:** chat thêm `server/routes/backup.js` vào `## Phạm vi`. Máy thêm ĐÚNG một dòng `{ name: 'pos_nhan_mon', label: 'Nhãn món', key: 'id' }`
  cạnh dòng `pos_nhu_cau` (backup.js:88) + ca thử "pos_nhan_mon trong BACKUP_TABLES". Mọi thứ khác giữ như kế hoạch.
- (b) bỏ bảng, lưu danh sách nhãn trong một khoá `pos_settings` (phiếu mục Ngân sách cho máy chọn) — nhưng nghiệm thu A ghi rõ "tạo bảng
  `pos_nhan_mon`", và cách này phải tự cấp id / tự gỡ khi xoá → máy KHÔNG tự chọn, cần chủ quán / chat xác nhận A đổi.
Bạn chỉ cần trả lời "a" (hoặc "b"); máy làm tiếp `/lam-viec NHAN-MON-1 tiep`.

Chat trả lời Q1 = (a) (commit PHIEU c0e01e24) → làm tiếp 11.12.

**Q2 (dòng Phạm vi số bước — KHÔNG dừng, người gác bảo làm tiếp phần khác).** Chủ quán + chat dặn đặt bước nâng cấp số **078** (main đã có 077), nhưng
`## Phạm vi` vẫn ghi `server/nang_cap/077_nhan_mon.js` → người gác chặn ghi `078_nhan_mon.js` (`[G5-NGOAIPV]`) và cổng A6 cũng sẽ báo. Máy tạm đặt
`server/nang_cap/077_nhan_mon.js` (đúng Phạm vi; bài thử tìm số bước theo tên file `*_nhan_mon.js`, không viết cứng 77). Đề xuất: chat đổi dòng Phạm vi
thành `server/nang_cap/078_nhan_mon.js` → máy `git mv` sang 078 (một commit, không đổi nội dung); hoặc chat đánh số lại lúc gộp như phiếu A đã ghi.

**Q3 (dòng Phạm vi bản mẫu — KHÔNG dừng, làm tiếp phần khác).** Nghiệm thu đòi "`chay_thu.sh` thêm ≥ 1 phép chip". Người gác chặn tạo
`ban_mau_pos/thu/thu_nhan.js` (`[G-LUAT]`: `ban_mau_pos/` là file luật, Phạm vi phải ghi ĐÚNG TÊN, glob `ban_mau_pos/thu/**` không mở được). Bản mẫu
(`ban_mau_pos.html`, 2 món giả có nhãn) và `DAC_TA.md` đã sửa (đúng tên trong Phạm vi) — `chay_thu.sh` vẫn 235 đạt · 0 hỏng. Bài thử 5 phép đã viết sẵn
(bản nháp trong kho: `viec/NHAN-MON-1/thu_nhan_ban_mau.js`) và chạy thử ngoài kho: trên bản mẫu mới 5 đạt · 0 hỏng, trên bản mẫu gốc 2 đạt · 3 hỏng.
Đề xuất: chat thêm dòng `ban_mau_pos/thu/thu_nhan.js` vào `## Phạm vi` → máy chép file vào, ghi `DAC_TA.md` §7 thành 240, chạy `chay_thu.sh`
(phải 240 đạt · 0 hỏng).

**Q4 (Phạm vi — KHÔNG dừng).** Bài `cong_cu/thu_NHANMON1.js` cần một dòng `chayBaiThat('cong_cu/thu_NHANMON1.js')` trong `kiem_tra_truoc_khi_giao.js`
(như NHU-CAU-1 ở dòng 984) để `npm test` / cổng các PR sau còn chạy 100 ca này (số ca sau việc thêm `ma` 11.12). File không trong Phạm vi. Đề xuất: chat thêm `kiem_tra_truoc_khi_giao.js`
vào Phạm vi → máy thêm ĐÚNG một dòng đó (chỉ THÊM phép kiểm — CLAUDE.md §6 cho phép); hoặc chat thêm lúc gộp.

Q2 — chat trả lời trong phiếu (dòng 101, commit c0e01e24 và f709a59c giữ Phạm vi 077): "chat đánh lại nếu trùng lúc gộp" → giữ tên 077.

**Q5 (việc thêm `ma`, 11.12 — KHÔNG dừng: phần trả `ma` cho App xong; chỉ hỏi cách xử lý kho đã chạy bản nhánh cũ).** Phiếu đòi hai điều: "sửa trong CHÍNH
bước" và "kho thử đã chạy → thêm câu UPDATE an toàn". Bộ chạy nâng cấp (`server/nang_cap/chay.js` `daGhi` … `continue`) BỎ QUA bước đã ghi sổ cùng số + tên →
kho đã ghi `077_nhan_mon` sẽ KHÔNG chạy lại bước, câu gán mã không chạy, 3 nhãn Hot / Bán chạy / Đặc biệt giữ `ma: null` (người soát thử trên kho thử
cục bộ `data/pos_thu.db` của máy này — không nằm trong git — thấy đúng vậy). Máy đã làm: gieo đủ 4 mã (kho mới — gồm production, chưa có bảng) + câu gán mã
theo lượt gieo trong chính bước — câu này CHỈ có tác dụng sau khi NGƯỜI xoá tay dòng sổ: gộp đánh thành 078, kho nào đã ghi sổ `077_nhan_mon` của nhánh
sẽ bị chay.js DỪNG, báo "đánh số lại" ở số 077 (vì main có 077 khác; chay.js không tự gỡ gì) → chat xoá tay dòng sổ đó → lần khởi động sau 077 của main
chạy, rồi 078 chạy và gán mã (ca A6 khoá đúng trạng thái sau khi xoá).
Đề xuất (chọn một, máy nghiêng về **(a)**):
- **(a)** giữ như hiện tại; lúc gộp, kho thử nào báo "bước 077 đã chạy là 077_nhan_mon, tệp hiện là 077_<tên bước main> — đánh số lại" thì chat xoá tay dòng
  sổ đó (một câu `DELETE FROM pos_nang_cap WHERE so = 77 AND ten = '077_nhan_mon'`) — lần khởi động sau 078 tự gán mã. Không thêm file. Nếu App KH đang thử
  trên kho thử chạy NHÁNH này: chạy đúng câu xoá đó NGAY (trước gộp) cũng được — 077 chạy lại an toàn (ca A3: chạy lại không đổi gì) và gán mã liền, App
  khỏi thấy `ma: null` trong lúc chờ gộp.
- **(b)** thêm một bước riêng số mới (vd `079_nhan_mon_ma.js`, chỉ câu gán mã) — cần thêm file vào Phạm vi; chạy được cả trên kho đã ghi 077/078.
- **(c)** bỏ câu gán mã, ghi "kho thử đã chạy nhánh thì dựng lại bảng nhãn".

## Phát hiện
- (vòng sửa 3 — nghi ngờ soát lần 3) `NhanMon.jsx` TEN_TOI_DA = 20 chép tay số của máy chủ (`nhanMon.js` TEN_TOI_DA) — cùng khuôn `NhuCau.jsx`. Đổi số ở máy
  chủ thì ô nhập lệch (máy chủ vẫn chặn đúng, 400 TEN_KHONG_HOP_LE). Làm gọn: GET /nhan-mon trả thêm `ten_toi_da` — để việc sau.
- (vòng sửa 3) PUT /products/thong-tin đọc danh sách id nhãn TRƯỚC giao dịch ghi → có thể ghi một id vừa bị xoá ở máy khác; vô hại (đọc ra bỏ id không còn —
  ca K3; form lọc id lạ — C5d). Cùng khuôn nhu_cau có sẵn.
- (vòng sửa 3) `nhanMon.choMenu` đọc `so_ngay_mon_moi` ngoài try/catch — Cài đặt hỏng thì menu lỗi, nhưng các truy vấn khác của menu cũng lỗi theo; không riêng.
- (vòng sửa 3) Nhật ký "gỡ nhãn khỏi món" khi xoá nhãn (`nhanMon.js` hàm xoa) chưa có ca khoá — không thuộc nghiệm thu.
- (vòng sửa 3) Bản nháp `thu_nhan_ban_mau.js` chưa khoá câu "[CHẮC] bộ đỏ / vàng / kem" của DAC_TA — bộ màu đã khoá ở máy chủ (ca B1); thêm vào bài bản mẫu
  khi chat mở Q3.
- (vòng sửa 1) Luật "Mới" tự thêm đếm nhãn tích **đang Hiện** (nhãn ẩn không hiện nên không chiếm chỗ chip): món mới tích Hot + một nhãn đang ẩn → [Mới, Hot].
  Phiếu D chỉ ghi "chưa đủ 2 nhãn tích" — máy chọn cách này vì kết quả luôn ≤ 2 chip ĐANG HIỆN; khoá ở ca D11. Chat thấy cần đếm cả nhãn ẩn thì đổi một dòng
  (`soTich`) + ca D11.
- (vòng sửa 1) Hộp hỏi xoá nhãn "Đang gắn ở N món" đếm cả món đã xoá mềm / tắt bán (xoá nhãn cũng gỡ khỏi các món đó) — đúng với việc gỡ, có thể nói nhiều hơn
  số món khách thấy. Không đổi.
- (vòng sửa 1) API nhãn nằm trong `nhuCauApi` (không tách `nhanMonApi` như kế hoạch): nhiều bài thử cũ dựng màn bằng bản giả `utils/api` chỉ xuất vài tên (`api`, `nhuCauApi`,
  `productsApi`…) — một tên xuất mới làm hỏng việc dựng màn của các bài đó (soát lần 2: con số "~30" trước đây chưa đếm — đã bỏ). Tách được khi chat cho sửa các bản giả đó.
- Màn khách (màn hình quay về phía khách, `server/utils/manKhach.js` dòng 118–127 `layMenu`: chỉ chép key, ten, gia, nhom, anh, het, la_topping, hang) sẽ KHÔNG có chip nhãn; phiếu
  nói "hiện ở TẤT CẢ (màn Bán hàng ở quầy, App, web)" — màn khách không nằm trong danh sách đó và không trong Phạm vi → không làm, chat quyết có cần.
- Màn xem trước App `GET /products/nhom/xem-truoc` không có nhãn — tương tự, không làm.
- (vòng sửa 2 — nghi ngờ của soát) Đua hai màn: form trang món đang mở, ở máy khác Cài đặt XOÁ một nhãn món đó đang tích → bấm Lưu bị 400 NHAN_SAI ("tải lại
  trang rồi tích lại"), phần mô tả vừa gõ chưa lưu (vẫn còn trên màn). Hiếm (xoá nhãn là việc của chủ quán) và lời báo đã nói cách làm → không đổi.
- (vòng sửa 2) Bộ màu chỉ 3 (đỏ / vàng / kem) cho 4 nhãn gieo sẵn → Hot và Đặc biệt cùng màu đỏ (`077_nhan_mon.js` GIEO). Chủ quán đổi màu / tên ở Cài đặt
  được; muốn thêm màu thì chat sửa phiếu A (bộ màu nằm một chỗ: `MAU_NHAN` trong `server/utils/nhanMon.js`).
- (vòng sửa 2) Xoá hẳn nhãn "Mới" thì không tạo lại được nhãn "Mới" tự động (nhãn thêm mới không có `ma_he_thong`; bước nâng cấp chỉ gieo khi bảng rỗng).
  Phiếu D cho xoá; hộp hỏi xoá đã gợi ý Ẩn. Đề xuất cho chat: hộp hỏi xoá riêng nhãn "Mới" nói rõ "mất nhãn Mới tự động", hoặc không cho xoá nhãn hệ thống.
- (vòng sửa 2) `/api/kh/menu` đọc `so_ngay_mon_moi` hai lần mỗi lần gọi (`nhuCau.choApp` + `nhanMon.choMenu`, cùng hàm `hamLaMoi`) — thêm một truy vấn
  nhỏ, không sai. Gộp được khi đụng lại.
- (vòng sửa 2) Mã màu lạ (không trong bộ) vẽ thành Đỏ (`nhanMon.js` veMau) — chỉ xảy ra với kho thử từng lưu màu của bản trước vòng sửa 1 (chưa gộp nên
  production không có). Ô `<select>` màu trên màn hiện "Đỏ" nhưng giữ mã cũ → "Lưu danh sách" 400 tới khi chọn lại màu dòng đó.
- (vòng sửa 2) Ô tên nhãn trên màn Cài đặt `maxLength={20}` đếm theo đơn vị UTF-16, máy chủ đếm theo ký tự → tên có emoji bị màn chặn sớm hơn máy chủ
  (vd "Hot 🔥" vẫn nhập được; tên 19 chữ + 1 emoji thì không). Nhẹ, không đổi.
- (vòng sửa 2) Ca E2 (`cong_cu/thu_NHANMON1.js`) dò chuỗi JSX trong `BanHangMoi.jsx` (chỗ chip nằm trong nút món) thay vì vẽ màn — có đột biến BV-CHIP-QUAY
  bắt; dựng cả màn Bán hàng trong khung thử tối giản quá nặng cho một chỗ nối.
- (vòng sửa 2) Khối máy đọc của hợp đồng ghi `data[].nhan`, không ghi trường con `nhan[].ten / mau / mau_chu` (cùng cách `topping`): khối máy đọc gọi thật
  /menu yêu cầu mảng có phần tử — dữ liệu thử của thu_HOPDONG_KH không chắc có món tích nhãn; phần chữ (dòng bảng + Ghi chú v48) ghi đủ ba trường.

- (việc thêm `ma`, soát) Chủ quán XOÁ một nhãn gieo thì mã đó mất hẳn (`nhanMon.xoa` không chặn dòng có `ma_he_thong`; nhãn thêm lại ở Cài đặt có `ma: null`) →
  tab / nhóm App dựa trên mã đó trống. Hợp đồng v48 đã báo App "mã vắng thì ẩn nhóm, không báo lỗi". Muốn chặn xoá nhãn gieo (chỉ cho Ẩn) là việc chủ quán quyết.
- (việc thêm `ma`, soát) Khôi phục sao lưu (backup.js → khoiPhuc) một bản chụp từ kho chạy bản nhánh cũ đưa `ma_he_thong` NULL trở lại, không bước nào sửa.
  Chỉ kho thử (production chưa có bảng). Ca A6d khoá: khôi phục làm mã nằm ở dòng khác thì bước không gán trùng, không hỏng.
- (việc thêm `ma`, soát) Khối máy đọc hợp đồng ghi `data[].nhan`, không ghi `data[].nhan[].ma` (I2 của thu_HOPDONG_KH đòi mảng không rỗng ở MỌI món) — `ma`
  được canh ở thu_NHANMON1 F1 (đúng 4 khoá + giá trị) và ca v48 của thu_HOPDONG_KH (dòng bảng + Ghi chú).
- (việc thêm `ma`) Giả định "4 dòng gieo id liền nhau" đúng với SQLite / libsql một giao dịch, AUTOINCREMENT; chưa thử trên Turso thật.

## Bài học (bước 11)

Sự cố gom từ: 4 lần soát (dòng `BÀI HỌC:` từng lần ở trên), `.tu_chay_nhat_ky.jsonl` (lệnh bị chặn — đếm theo mã: B-CD-VITRI 9 · B-PHANTICH 7 ·
B-BIMAT-CHU 7 · GIT-TUYCHON 4 · B-CHUONGTRINH 4 · G5-NGOAIPV 3 · SED-I 1 · GIT-LENH 1 · GIT-KEO 1 · G-LUAT 1 · CC-LA 1 · B-TENCHU 1 · B-DICHCHU 1),
và các lần phải hỏi / dừng (Q1–Q4). Mọi mục KHOÁ / NGUYÊN TẮC dưới đây đều NGOÀI Phạm vi → chỉ là đề xuất, máy không tự làm.

KHOÁ
1. Bài `thu_*.js` mới không được bộ kiểm chạy (Q4): `kiem_tra_truoc_khi_giao.js` không có dòng `chayBaiThat('cong_cu/thu_NHANMON1.js')` → `npm test`
   / hook không canh bài này. Đề xuất: cổng `tu_chay/cong.js` thêm phép — PR thêm `cong_cu/thu_<X>.js` mới thì `kiem_tra_truoc_khi_giao.js` phải có dòng
   `chayBaiThat` cho nó, hoặc phiếu ghi "không — <lý do>". Ca đỏ: nhánh này (thêm thu_NHANMON1.js, chưa có dòng chayBaiThat).
2. Cửa mới có `authenticate` mà bài thử không có ca 401 (soát 3 bắt, thêm B1d). Đề xuất: phép tĩnh trong `kiem_tra_truoc_khi_giao.js` — mỗi route mới
   trong diff có `authenticate` thì bài thử của việc phải có chuỗi gọi không token + `401`. Ca đỏ: bản trước vòng sửa 3 của thu_NHANMON1.js.
3. Điều kiện chặn có nhiều vế OR (luuDs: số dòng / id trùng / id lạ) và CSS bố cục nhiều thuộc tính (max-width khối cha + ellipsis chip) — soát 2 và
   soát 4 bắt đột biến còn thiếu. Đề xuất: `tu_chay/cong.js` A17 đòi mỗi vế `||` trong dòng vá có một tên đột biến riêng — khó làm tĩnh; tạm để NGUYÊN TẮC 2.
4. Đổi một phép kiểm bằng danh sách trắng (`'nhan'` thêm vào 6 bài cũ) — đã có LUAT §6.7, máy làm đúng; không cần khoá mới.

NGUYÊN TẮC (đề xuất thêm vào `KHUON_LOI.md`, gộp vào khuôn có sẵn — file đang gần trần `khuon_loi_toi_da`)
1. K4 — "số tối đa đọc từ máy chủ": vá cho MỘT màn hiện số tối đa (Cài đặt) mà quên màn kia (form trang món vẫn viết cứng 2) — soát 1 và 2 bắt lần lượt.
   Đã gây: NHAN-MON-1 vòng sửa 1 → 2. Dấu hiệu: hằng số đưa về máy chủ. Chặn: grep MỌI màn hiện số đó, mỗi màn một ca với giá trị ≠ hằng số (3).
2. K3 — mỗi vế OR của điều kiện chặn và mỗi thuộc tính CSS bắt buộc có một đột biến riêng đưa đúng hiện tượng cũ trở lại (đột biến gỡ khối cha
   `max-width` vẫn XANH ở soát 4). Đã gây: NHAN-MON-1 soát 2 (luuDs), soát 4 (E3b).
3. K1 — sau MỖI vòng sửa grep `trang_thai.md` tìm mọi con số hiện hành (số ca, số đột biến, SHA, `toi_da`) — soát 2 bắt số "~30" chưa đếm, soát 3 bắt bảng
   đột biến lệch số ca. Đã có trong "Bổ sung 11.11" (K1 — cập nhật lại MỌI số) → KHÔNG thêm, chỉ nhắc: lời dặn này lặp 2 lần ở việc này; nên thành KHOÁ
   (cổng so `SỐ CA` trong bang_chung_do với số trong bảng trang_thai) khi khung mở băng.
4. Hồ sơ — câu hỏi chỉ ghi ở `## Câu hỏi`, không rải trong Phát hiện (soát 2 bắt Q4 nằm sai chỗ). Gộp vào luật skill bước 4 / LUAT §8 — chat quyết.

BỎ
1. G5-NGOAIPV khi tạo `078_nhan_mon.js` — phiếu ghi 077, lời chủ quán ghi 078 → đã hỏi Q2; chỉ xảy ra vì phiếu và lời dặn lệch nhau, một lần.
2. G-LUAT khi tạo `ban_mau_pos/thu/thu_nhan.js` — Phạm vi ghi thư mục, người gác cần tên file đúng → Q3; đúng luật, không cần đổi.
3. B-BIMAT-CHU / B-CD-VITRI / B-PHANTICH / GIT-TUYCHON / B-CHUONGTRINH (lệnh có cụm bí mật của bài thử, `cd` giữa lệnh, nối lệnh sau script,
   `git -C`): đã có hướng dẫn trong luật skill; máy và agent soát làm sai lúc đầu rồi làm theo. Không đề xuất mới.
4. CC-LA (SendMessage bị chặn khi muốn gửi tiếp cho agent soát cũ) — khởi agent soát mới mỗi lần, đúng tinh thần soát độc lập.
5. Agent soát bị chặn khi `ln -s node_modules` vào bản sao gốc trong nháp (G5-NGOAIPV) — bản sao gốc dựng sẵn ở phiên chính rồi đưa đường dẫn cho agent.

## Báo cáo 7 mục

(Báo cáo phần chính — số tại 5ff1cd2d, TRƯỚC việc thêm `ma`: 91 ca, 37 đột biến, `nhan[] { ten, mau, mau_chu }`. Số hiện hành ở "### Báo cáo 7 mục — việc thêm `ma`" cuối file.)

```
VIỆC:        NHAN-MON-1 — Nhãn món (Mới · Hot · Bán chạy · Đặc biệt) ở quầy + App
ĐÃ SỬA:      server/nang_cap/077_nhan_mon.js (mới) — bảng pos_nhan_mon + gieo 4 nhãn khi bảng rỗng + cột pos_products.nhan (themCot tự sao lưu)
             server/utils/nhanMon.js (mới) — MAU_NHAN dòng 18 (đỏ/vàng/kem), luuDs dòng 40, xoa dòng 73, chonNhan dòng 92 (MỘT hàm quyết nhãn), choMenu
             server/utils/thongTinMon.js:12 TOI_DA_NHAN_MON = 2; :47 chặn > 2 → QUA_NHIEU_NHAN; id lạ / trùng → NHAN_SAI
             server/utils/nhuCau.js — tách hamLaMoi (dùng chung "món mới"), moNhatKy nhận lý do
             server/routes/products.js:74 menu quầy có nhan_hien; :250–251 lời lỗi; :526 GET /nhan-mon (đăng nhập); :529 PUT, :530 DELETE (chỉ chủ quán)
             server/routes/kh/index.js:72 /api/kh/menu thêm nhan[] { ten, mau, mau_chu } — cùng hàm với quầy
             server/routes/backup.js:90 sao lưu bảng pos_nhan_mon (Q1 = a)
             client/src/pages/BanHang/ChipNhan.jsx (mới) + BanHangMoi.jsx:501 chip trong nút món + banHang.css (xuống dòng, thu gọn …)
             client/src/pages/CaiDat/NhanMon.jsx (mới) + AppKhachHang.jsx — màn Cài đặt › App khách hàng › Nhãn món
             client/src/components/ThongTinMon.jsx — hàng nút tích nhãn, dòng nhắc tối đa, khoá khi chỉ xem; client/src/utils/api.js — nhuCauApi.nhan/luuNhan/xoaNhan
             client/dist — build lại (index-C5a1Ap8U.js / index-D4qYOzNB.css)
             HOP_DONG_API_KH.md — PHIEN_BAN 48 (số tạm), dòng /menu, khối máy đọc data[].nhan, Ghi chú v48, nhật ký
             ban_mau_pos/ban_mau_pos.html + DAC_TA.md §4 — chip trên 2 món giả (Hot; Mới + Bán chạy)
BÀI THỬ:     cong_cu/thu_NHANMON1.js (91 ca): trên gốc 43f7023 → 5 đạt · 60 hỏng (đỏ ở A0–A5, B*, C*, D*, F*, E*, K1/K3/K4 — nguyên văn trong
             bang_chung_do.txt); sau vá → 91 đạt · 0 hỏng. 6 bài cũ khoá đúng danh sách trường (LUAT §6.7: thêm 'nhan') + thu_HOPDONG_KH (ca v48):
             mỗi bài ĐỎ trên gốc, XANH trên HEAD (KH1 157 · KHAPI2 101 · KHSP1 44 · ANHMON1 81 · THONGTINMON1 89 · KHO1 81 · HOPDONG_KH 190).
             Đột biến viec/NHAN-MON-1/dot_bien.py: đối chứng xanh 91/0, 37/37 BẮT (bảng "Chỗ vá → đột biến" ở trên).
             npm test -- --day-du: PASS 218 · FAIL 0 · CẢNH BÁO 1 (cảnh báo cũ packages.js), dist KHỚP src. ban_mau_pos/chay_thu.sh: 235 đạt · 0 hỏng.
             Cổng cong.js chay: xem mục "Cổng" ngay dưới.
ĐÃ RÀ K4:    grep "nhan" / "laMoi" / "monKhach" / "layMenu" trong server/routes/products.js, kh/index.js, utils/manKhach.js → 3 chỗ vẽ / trả menu
             món: menu quầy (đã làm), /api/kh/menu (đã làm), màn khách manKhach.js:118–127 + xem trước App /products/nhom/xem-truoc (ngoài
             Phạm vi, chat chốt KHÔNG chip — ghi Phát hiện). grep chỗ vẽ tên món trong client/src/pages/BanHang/ → 1 chỗ (BanHangMoi.jsx:501),
             đã làm. grep "toi_da|TOI_DA_NHAN_MON" → 2 màn hiện số tối đa (Cài đặt, form món) đều đọc từ máy chủ. Đường ghi nhãn: chỉ PUT
             /products/thong-tin (không mở đường thứ hai). Xoá nhãn gỡ id khỏi MỌI món (kể cả món tắt / xoá mềm).
CHƯA KIỂM:   - Điện thoại / máy tính bảng thật, phông Be Vietnam Pro: chỉ đo bằng Chrome trong máy (soát lần 4) — chip ngắn không bị cắt, chip 20 chữ
               thu gọn "…", không đè giá. Cần chủ quán thử tay (bước H).
             - Turso thật: bước nâng cấp chỉ chạy trên kho thử libsql cục bộ.
             - Số bước nâng cấp: file vẫn tên 077 (Phạm vi ghi 077, lời dặn ghi 078 — Q2). Gộp vào main đã có 077 thì kiemSoBuoc chặn trùng →
               phải đổi tên thành 078 trước khi gộp. Máy chưa thử với main.
             - Bài thử bản mẫu (ban_mau_pos/thu/thu_nhan.js) chưa vào bộ chay_thu.sh — chờ Q3; bản nháp viec/NHAN-MON-1/thu_nhan_ban_mau.js 5 · 0.
             - npm test / hook CHƯA chạy cong_cu/thu_NHANMON1.js (Q4 — dòng chayBaiThat nằm trong file ngoài Phạm vi).
             - App KH chưa vẽ nhan[] (kho khác — chat gửi thư).
GIT:         (xem dòng git log -2 ở mục Cổng — sau commit cuối)
BÀI HỌC:     KHOÁ 4 · NGUYÊN TẮC 4 · BỎ 5 — chi tiết ở ## Bài học (mọi đề xuất ngoài Phạm vi, máy không tự làm)
```

Nghiệm thu — đếm đủ (9/9 mục có bằng chứng):
- A · dữ liệu, gieo 4 nhãn, cột nhan, sao lưu, chạy 2 lần → ca A0, A1, A1b, A1c, A2, A2b, A3, A3b, A4, A5 + đột biến BV-GIEO-MOI, VS-GIEO-DOI, BV-SAO-LUU.
- B · màn Cài đặt Nhãn món + chỉ chủ quán ghi → ca B1–B6h (B3 từng vế từ chối, B5 xoá gỡ món, B1d 401, B4 403 quản lý + nhân viên) + BV-CHI-CHU, BV-CHI-CHU-XOA, BV-DOC-XAC-THUC.
- C · tích ở trang món, tối đa 2, QUA_NHIEU_NHAN / NHAN_SAI, sai một món không ghi món nào → ca C0–C5j + BV-QUA-NHIEU, BV-NHAN-SAI, VS-BO-CHAN-2, BV-TAT-NHAC.
- D · một hàm quyết nhãn (Mới tự động, ẩn, tối đa 2, so_ngay 0, xoá Mới) → ca D1–D11, D10b + BV-LOC-AN, VS-MOI-BO-DIEU-KIEN, VS-MOI-CU, BV-CAT-2.
- E · chip ở Bán hàng, chạm chip = chạm món, xuống dòng / thu gọn; bản mẫu → ca E0–E3b + BV-CHIP, BV-CHIP-QUAY, BV-CHIP-THU-GON, BV-KHOI-CHIP-RONG;
  chay_thu.sh 235 · 0 (phép chip thêm chờ Q3).
- F · /api/kh/menu nhan[], moi cũ giữ, hợp đồng v48 → ca F1, F1b, F2, F3 + thu_HOPDONG_KH 190 · 0 + BV-NHAN-KHACH, VS-NHAN-KHACH-ID.
- G · bài thử đỏ trên gốc + đột biến + npm test / --day-du / cổng → bang_chung_do.txt (5 · 60 trên gốc), 37/37 BẮT, PASS 218, cổng (dưới).
- K5 · không chặn oan → ca K1 (lưu không gửi nhan giữ nguyên), K2 (món NULL), K3 (cột hỏng vẫn ra món), K4 (nhan null = bỏ hết) + VS-K5-CHAN-OAN.
- H · thao tác cho chủ quán thử tay:
  1. Kho › chọn một món › khối "Mô tả hiển thị trên web" › bấm nút "Hot" ở hàng Nhãn món › Lưu → mở Bán hàng, thấy chip "Hot" đỏ cạnh tên món.
  2. Cài đặt › App khách hàng › Nhãn món › sửa ô "Hot" thành "Hot 🔥" › Lưu danh sách → quay lại Bán hàng, chip đổi thành "Hot 🔥".
  3. Ở món đó bấm thêm 2 nhãn nữa → nhãn thứ 3 không sáng lên, hiện dòng nhắc "tối đa 2 nhãn".

## Cổng (bước 11.4)

`node tu_chay/cong.js chay . 43f7023^ HEAD viec/NHAN-MON-1` chạy ở HEAD 3bd79803, cây sạch (commit sau đó 5ff1cd2d chỉ đổi `viec/NHAN-MON-1/trang_thai.md`):

```
· CẢNH BÁO A16: `cong_cu/thu_NHANMON1.js` chạy trên gốc in 65 ca ≠ 91 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
✓ CỔNG CHẠY ĐẠT
```

Cảnh báo A16 là đúng hành vi: trên gốc 43f7023 chưa có ChipNhan.jsx, NhanMon.jsx, hàng nút nhãn trong form, nên khối E và B6 dừng sau ca "có file"
(`thu_NHANMON1.js:372`, `:409` `if (!fs.existsSync(tep)) return`), còn khối C5 dừng sau ca C5a vì không có nút để bấm (`:442`). Vì vậy gốc in 65 ca (5 đạt · 60 hỏng, nguyên văn trong bang_chung_do.txt), HEAD in 91 ca. Bằng chứng đỏ không cần chạy lại.

GIT (git log --oneline -2 trước commit ghi dòng này):
```
5ff1cd2d NHAN-MON-1: trang_thai — Bài học + báo cáo 7 mục
3bd79803 NHAN-MON-1: trang_thai — soát lần 4 nguyên văn, vòng sửa 4, SOÁT LẦN CUỐI: chat soát thay
```
HEAD ĐÃ KIỂM: 5ff1cd2d

## Việc thêm — `ma` cố định cho nhãn (phiếu "Chat bổ sung" 11.12 14:20, commit PHIEU f709a59c)

Đối chiếu bản chụp (bước 1, phiên tiếp 11.12): nhánh `viec/NHAN-MON-1`, cây sạch; HEAD = FETCH_HEAD = f709a59c (hook mở phiên đã kéo 07b12b87 → f709a59c).
```
f709a59c PHIEU: NHAN-MON-1 — thêm ma cố định cho nhãn (thư App KH 11.12b)
07b12b87 NHAN-MON-1: trang_thai — cổng chạy ĐẠT, HEAD ĐÃ KIỂM
5ff1cd2d NHAN-MON-1: trang_thai — Bài học + báo cáo 7 mục
```
Phạm vi vẫn ghi `server/nang_cap/077_nhan_mon.js`; dòng 101 phiếu "chat đánh lại nếu trùng lúc gộp" → Q2 coi như đã trả lời: giữ tên 077, chat đánh 078 lúc gộp.

### Tiến độ việc thêm
- Bài thử viết trước (71a52205, 457cb39e): trên 07b12b87 ĐỎ 90 · 8 → bản cuối 91 · 9; trên gốc 43f7023 5 · 66; sau vá 100 · 0. thu_HOPDONG_KH ca v48: 189 · 1 → 190 · 0.
- Code (1aec520c): `077_nhan_mon.js` gieo 4 mã + câu gán mã theo lượt gieo; `nhanMon.chonNhan` trả `ma`; `kh/index.js` monKhach `nhan[] { ma, ten, mau, mau_chu }`;
  hợp đồng v48 (giữ số — cùng PR chưa gộp). Không đụng `client/src` (dist không đổi).
- Soát kế hoạch (agent phụ): gán theo tên đổi nhầm dòng → đổi sang lượt gieo (ke_hoach.md "Đổi phương án").
- Đột biến 45/45 BẮT (đối chứng 100 · 0). `npm test -- --day-du` trên 1aec520c: PASS 218 · FAIL 0 · CẢNH BÁO 1 (cũ, packages.js), dist KHỚP.

### Soát việc thêm (`/ra-soat`, agent độc lập, 11.12) — nguyên văn
```
KHÔNG ĐẠT

Tóm tắt: phần trả `ma` cho App (nhanMon.js, kh/index.js, hợp đồng, bài thử F) chạy đúng và đã có bằng chứng. Nhưng câu UPDATE "an toàn cho kho đã chạy" trong 077 không bao giờ chạy trên chính loại kho mà nó nhắm tới. Bài thử A6 báo xanh chỉ vì nó tự xoá dòng sổ nâng cấp trước khi chạy lại bước. Kho thử thật `data/pos_thu.db` hiện vẫn có 3 nhãn mang `ma` NULL.

LỖI TÌM ĐƯỢC:
1. NẶNG (với nghiệm thu, không đụng tiền, production không bị vì bước chưa lên main) — K3 + K1. Vị trí: server/nang_cap/077_nhan_mon.js:32-35 (câu UPDATE), chú thích đầu file :6-8, cong_cu/thu_NHANMON1.js:190 (`lai()`) và A6 :213-226.
   - Bộ chạy thật (server/nang_cap/chay.js:53 đọc `daGhi`; :66-70 `if (daGhi.has(Number(so))) … continue`) bỏ qua cả bước 077 khi sổ `pos_nang_cap` đã có dòng 77 `077_nhan_mon`. Câu UPDATE nằm trong bước đó nên không bao giờ chạy trên "kho đã chạy bản bước cũ".
   - `lai()` ở thu_NHANMON1.js:190 chạy `DELETE FROM pos_nang_cap WHERE so = ?` rồi mới gọi `chayNangCap`. Bài thử dựng ra một trạng thái mà bộ chạy thật không bao giờ gặp: đúng kiểu K3 "bài thử tự gắn vào đúng chỗ rồi đo". BV-MA-CAP-NHAT bị bắt cũng chỉ nhờ điểm này.
   - Thí nghiệm `node /tmp/claude-0/s/625006180330/scratchpad/exp/chay_thu.js`: chạy bộ chạy thật với 077 bản 07b12b87, rồi với 077 bản HEAD. Sau bản HEAD: `[moi, null, null, null]`, sổ chỉ có `{so:77}`. Đối chứng xoá sổ như `lai()` thì mới ra `[moi, hot, ban_chay, dac_biet]`.
   - Kho thử thật `data/pos_thu.db` (đọc chỉ-đọc bằng `/tmp/claude-0/s/625006180330/scratchpad/exp/doc_khothu.js`): `pos_nang_cap` có `{so:77, ten:'077_nhan_mon', luc:'2026-12-11T11:54:00'}`, nhãn `[Mới:moi, Hot:null, Bán chạy:null, Đặc biệt:null]`. Tệp có giờ sửa 07:37 UTC, sau commit vá 1aec520c (07:24 UTC). Với kho này App sẽ nhận `ma: null` cho Hot, Bán chạy và Đặc biệt.
   - Chú thích 077:6-8 và hồ sơ (trang_thai.md bảng đột biến "kho đã chạy bước cũ: câu UPDATE gán mã còn thiếu | BV-MA-CAP-NHAT | A6") khẳng định điều không xảy ra.
   - Đường duy nhất câu UPDATE chạy được: sau khi gộp và đổi tên thành 078, trên kho đã chạy 077_nhan_mon của nhánh, và ai đó sửa tay sổ để vượt lỗi "đánh số lại" (chay.js:58). Hồ sơ không nói đường này.
   - Cách sửa: hỏi chat/chủ quán. Phiếu đòi hai điều không cùng làm được qua bộ chạy: "sửa trong CHÍNH bước đó" và "UPDATE cho kho đã chạy". Phương án gọn nhất: bỏ :32-35, :6-8, bỏ A6/A6c và hai đột biến BV-MA-CAP-NHAT, VS-MA-THEO-TEN; ghi CHƯA KIỂM "kho thử đã chạy 077 phải dựng lại" (data/pos_thu.db không nằm trong git: `git ls-files data` rỗng). Nếu giữ UPDATE thì phải đặt ở một bước số mới, và bài thử phải đi qua bộ chạy thật với sổ đã có dòng bước cũ, không xoá sổ. Bài như thế ĐỎ trên HEAD hiện tại.

2. NHẸ — K1: viec/NHAN-MON-1/ke_hoach.md:83-95 vẫn tả phương án cũ, lệch code cuối và không có dòng nào ghi lý do đổi.
   - Ghi gán "theo `ten` gieo sẵn … id nhỏ nhất" và "Hot đổi tên → `hot`? KHÔNG (giữ null)". Code cuối gán theo lượt gieo, A6 đòi "Hot 🔥" → `hot`.
   - Ghi ca "B7 PUT…", thật là F7.
   - Ghi đột biến `VS-MA-CAP-NHAT-TRUNG`, không có trong dot_bien.py:60-68.

3. NHẸ — K1 (chú thích code cũng là khẳng định): server/routes/products.js:74 ghi `nhan_hien … = [{ id, ten, mau, mau_chu }]`, nay chonNhan (nhanMon.js:98) trả thêm `ma`. Chưa sửa cùng lượt vá.

4. NHẸ — K1: bang_chung_do.txt mục "1)" ghi 90·8 trên 07b12b87 với bài 71a52205. Bài bản cuối (có A6c) chưa chạy lại trên 07b12b87. Mình chạy: 91 đạt · 8 hỏng, đúng 8 ca ✗ như ghi, A6c và F6 xanh. Các con số khác khớp: HEAD 99·0; gốc 43f7023 ra 5·66, ca F6 ĐỎ; thu_HOPDONG_KH 190·0.

NGHI NGỜ:
- Xoá nhãn gieo (nhanMon.js:73-88 `xoa` không chặn dòng có `ma_he_thong`) làm mất mã vĩnh viễn: luuDs INSERT (:59) không gán mã, nên không cách nào dựng lại `hot` hay `ban_chay` từ màn Cài đặt; tab Trang chủ của App mất nhóm đó. Hợp đồng v48 (HOP_DONG_API_KH.md:91-93) không báo App rằng mã có thể vắng. Đây là chuyện chủ quán quyết (Ẩn thay Xoá?), mình không coi là lỗi của phiếu.
- Khôi phục sao lưu (khoiPhuc.js thucHien: DELETE rồi INSERT nguyên dòng file) một bản sao lưu lấy từ kho chạy bước cũ sẽ đưa `ma_he_thong` NULL trở lại, và không bước nào sửa lại. Chỉ xảy ra với kho thử: production chưa có bảng này.
- Khối máy đọc của hợp đồng (HOP_DONG_API_KH.md:737) chỉ ghi `data[].nhan`, không ghi `data[].nhan[].ma`. Lý do: I2 đòi mảng không rỗng ở mọi món (thu_HOPDONG_KH.js coDuong `a.length > 0 && a.every`). Nên bài hợp đồng không canh `ma`; chỉ F1 của thu_NHANMON1 canh.
- Giả định "id liền nhau" (077:6, :34) đúng với SQLite/libsql một người ghi trong một giao dịch; chưa thử trên Turso thật.

Trả lời theo 8 mục soát:
1. K3: các ca mới ĐỎ trên 07b12b87 (A1b, A6, A6b, D1b, F1, F4, F5, F7) và trên gốc 43f7023 (thêm F6). A6c xanh trên 07b12b87 là ca "không đoán", hợp lý. Ca F kiểm sự vắng mặt (đúng 4 khoá, không id), không chỉ dò chuỗi. Riêng A6 xanh oan như lỗi 1. F7 đỏ trên 07b12b87 chỉ vì lượt gieo thiếu mã, không vì luuDs; vế "không sửa mã" do đột biến VS-SUA-MA khoá (mình chạy lại: BẮT).
2. K4: grep `ma_he_thong` có 3 chỗ ngoài 077 (nhanMon.js:25-26, :95, :98; NhanMon.jsx:78 chỉ đọc 'moi'). grep `pos_nhan_mon`: chỗ ghi duy nhất ngoài nhanMon.js là backup.js:90 / khoiPhuc (xem NGHI NGỜ). `nhan_hien`: products.js:74 (chú thích cũ, lỗi 3) và BanHangMoi.jsx:501 (ChipNhan, không đọc `ma`). /menu: mọi món đi qua monKhach (kh/index.js:72; topping :83, món thường :84). Chưa xử lý: products.js:74 và đường khôi phục.
3. K5: câu UPDATE không phạm UNIQUE (`NOT EXISTS` + `id =` một giá trị nên mỗi câu đổi tối đa 1 dòng; NULL được trùng). Không đổi nhầm dòng: AUTOINCREMENT không dùng lại id, lượt gieo không đổi thứ tự qua lịch sử (`git log -p` cho thấy 077 chỉ 2 bản). Không làm hỏng bước (kq.hong null). App cũ chỉ thấy thêm khoá `ma`, không xoá hay đổi tên trường.
4. K1: xem lỗi 1, 2, 3, 4.
5. Đường tiền: không đụng (diff chỉ chạm nhãn; `gia` trong monKhach không đổi).
6. P1: việc thêm không sửa client/src. `git diff --name-only 07b12b87 HEAD -- server client/src` chỉ ra 3 file server.
7. Nghiệm thu: bảng ngay dưới.
8. Đơn giản: phần câu UPDATE (077:32-35, chú thích :6-8, A6/A6c, hai đột biến) phức tạp mà không có tác dụng qua bộ chạy thật — bỏ đi là gọn nhất (xem lỗi 1). Phần còn lại gọn: dùng lại cột `ma_he_thong`, mỗi file 1-2 dòng.

NGHIỆM THU: 6/8 mục có bằng chứng · mục thiếu: (7) bước nâng cấp + UPDATE an toàn cho kho đã chạy; (8) cổng ĐẠT lại.
- (1) ĐỦ — 4 nhãn gieo có `ma`: 077:13; A1b xanh trên HEAD, ĐỎ trên 07b12b87.
- (2) ĐỦ — đổi tên vẫn giữ `ma`: luuDs chỉ đổi ten/mau/thu_tu/hien (nhanMon.js:64-66); ca F4.
- (3) ĐỦ — nhãn tự thêm có `ma: null`: nhanMon.js:59 INSERT không có cột mã; ca F5.
- (4) ĐỦ — `ma` không sửa được ở Cài đặt: nhanMon.js:53, :64; ca F7 và đột biến VS-SUA-MA BẮT.
- (5) ĐỦ — mọi món có `nhan` (`[]` khi không gắn): kh/index.js:72; ca F6 (ĐỎ trên gốc) và F2.
- (6) ĐỦ (lưu ý NGHI NGỜ về khối máy đọc) — hợp đồng: HOP_DONG_API_KH.md:44, :91-93, nhật ký v48; thu_HOPDONG_KH 190·0.
- (7) THIẾU — sửa trong chính bước thì có (077:13), nhưng UPDATE cho kho đã chạy không chạy được (lỗi 1); data/pos_thu.db vẫn NULL.
- (8) THIẾU — trang_thai.md:444-461 chỉ ghi cổng ĐẠT ở 3bd79803 / HEAD ĐÃ KIỂM 5ff1cd2d, trước việc thêm; chưa có lần cổng nào cho c8eb4e0e.

CHƯA SOÁT ĐƯỢC:
- Không chạy `npm test`, `--day-du`, `node tu_chay/cong.js chay` (theo dặn).
- Không có main để thử gộp và đổi số 077 → 078.
- Không thử Turso thật.
- Không biết kho thử trên Replit có chạy nhánh này chưa.
- Mới chạy lại 3/44 đột biến (BV-MA-CAP-NHAT, VS-SUA-MA, VS-MA-THEO-TEN: 3/3 BẮT, đối chứng 99·0). 41 cái còn lại tin theo hồ sơ.

BÀI HỌC:
- KHOÁ (K3): bài thử bước nâng cấp kiểu "kho đã chạy bản cũ" phải đi qua `chayNangCap` với `pos_nang_cap` ĐÃ có dòng bước đó. Cấm xoá sổ trong ca loại này. Có thể thêm phép kiểm: ca nào nhắc "kho đã chạy" mà gọi `DELETE FROM pos_nang_cap` thì báo.
- NGUYÊN TẮC (K1): sửa một bước đã ghi sổ thì không có tác dụng trên kho đã chạy nó (chay.js:66-70). "Sửa trong chính bước" và "UPDATE cho kho đã chạy" loại trừ nhau. Phiếu đòi cả hai thì dừng hỏi, đừng làm cả hai.
- NGUYÊN TẮC (K1): đổi phương án giữa chừng thì sửa ke_hoach.md cùng commit.
```

### Vòng sửa 1 việc thêm (89470bf5)
| Lỗi soát | Xử lý |
|---|---|
| 1 câu gán mã không chạy trên kho đã ghi sổ `077_nhan_mon`; A6 + hồ sơ nói quá | Giữ câu (có tác dụng sau khi người xoá tay dòng sổ cũ — chay.js chỉ DỪNG và báo "đánh số lại", không tự gỡ; xem Q5); sửa chú thích 077 ghi GIỚI HẠN; ca A6 đổi tên + chú thích nói đúng trạng thái giả lập (bước chạy dưới số chưa ghi sổ); bảng đột biến sửa câu; hỏi chat **Q5** (a / b / c) — không tự thêm bước số mới (ngoài Phạm vi). Kho `data/pos_thu.db` của máy này không trong git, không đụng. |
| 2 ke_hoach lệch | thêm mục "Đổi phương án trong lúc làm" (theo tên → theo lượt gieo; F7; danh sách đột biến) |
| 3 chú thích products.js:74 | `[{ id, ma, ten, mau, mau_chu }]` |
| 4 bằng chứng 07b12b87 chưa chạy bản cuối | chạy lại bài bản cuối (89470bf5) trên bản chép 07b12b87: 91 · 9 — ghi mục "1b)" |
| NGHI NGỜ xoá nhãn gieo mất mã | hợp đồng Ghi chú v48 thêm "mã vắng thì ẩn nhóm, không báo lỗi"; Phát hiện |
| NGHI NGỜ khôi phục sao lưu | Phát hiện + ca A6d (mã đã ở dòng khác → không gán trùng UNIQUE, không hỏng) + đột biến VS-MA-CAP-NHAT-TRUNG |
| NGHI NGỜ khối máy đọc / Turso | Phát hiện (giữ — I2 cần mảng không rỗng; Turso CHƯA KIỂM) |

Sau vòng sửa: thu_NHANMON1 100 · 0, đột biến 45/45 BẮT (đối chứng 100 · 0), thu_HOPDONG_KH 190 · 0.

### Soát lần 2 việc thêm (`/ra-soat`, agent độc lập mới, 11.12) — nguyên văn
```
KHÔNG ĐẠT (chỉ còn lỗi NHẸ: không đụng tiền, điểm, ví hay bảo mật, không ra ngoài Phạm vi. Mỗi lỗi sửa được trong khoảng 1–3 dòng.)

Tóm tắt: phần trả `ma` cho App chạy đúng. Bốn lỗi của lần soát 1 đã được xử lý thật: chú thích products.js:74 đã sửa, ke_hoach đã có mục "Đổi phương án", bằng chứng 1b là 91·9 và mình chạy lại ra đúng 91·9, ca A6 đã đổi tên cho đúng trạng thái giả lập. Cách xử lý lỗi 1 (ghi rõ giới hạn rồi hỏi Q5) là hợp lý, và phương án (a) khớp với chay.js. Còn lại hai lỗ ở bài thử: hai đột biến mới mình dựng đều SỐNG. Ngoài ra có một câu chú thích và một câu hồ sơ nói rằng bộ chạy tự gỡ dòng sổ, trong khi nó không gỡ.

LỖI TÌM ĐƯỢC:
1. cong_cu/thu_NHANMON1.js:415 (F5), kèm :395 (F1) — tên ca F5 ghi "nhãn tự thêm → ma null", nhưng phép kiểm so `JSON.stringify([[x.ma, x.ten]])`. Trong JSON, `undefined` trong mảng cũng in ra `null`, nên ca không phân biệt được "khoá `ma` vắng" với "`ma: null`". F1 chỉ kiểm đủ 4 khoá ở món 802, mà món này chỉ có nhãn gieo có mã. Mình dựng hai đột biến (script /tmp/claude-0/s/625006180330/scratchpad/db_them.py, chạy qua dot_bien.chay):
   - X-MA-NULL-VANG-KH: kh/index.js:72 đổi thành `ma: ma ?? undefined` → SỐNG (bài xanh trọn).
   - X-MA-NULL-VANG-NM: nhanMon.js:98 đổi thành `ma: x.ma_he_thong || undefined` → SỐNG.
   Như vậy hợp đồng v48 (HOP_DONG_API_KH.md:93 "nhãn chủ quán tự thêm → `ma: null`") và đúng điều phiếu đòi ("nhãn tự thêm `ma: null`") chưa có ca nào khoá. Code hiện đúng: docDs nhanMon.js:26 có `?? null`. Đây là khuôn K3 "tên ca nói một đằng, máy kiểm một nẻo" — NHẸ. Cách sửa: F5 kiểm thêm `Object.hasOwn(x, 'ma') && x.ma === null` cho "Mùa thu", hoặc kiểm đủ 4 khoá cho MỌI nhãn ở F5.
2. thu_NHANMON1.js:213-228 (A6) và bảng đột biến trang_thai ("gán theo LƯỢT GIEO … | VS-MA-THEO-TEN | A6 / A6c") — A6 chỉ chặn được kiểu "gán theo tên". Đột biến X-UPDATE-THEO-THU-TU (077:35: gán cho dòng có `thu_tu = i+1` thay vì `id = id(moi)+i`) → SỐNG, vì A6 không đổi thứ tự nhãn. Kho thử mà chủ quán đã kéo đổi thứ tự sẽ bị gán nhầm mã mà không bài nào bắt. Hồ sơ nói "theo lượt gieo" là có khoá, thật ra mới chỉ khoá "không theo tên". Khuôn K3 — NHẸ (chỉ kho thử). Cách sửa: trong A6 đổi thứ tự (vd đưa "Đặc biệt" lên đầu) trước khi chạy `lai()`.
3. server/nang_cap/077_nhan_mon.js:9 — "bộ chạy báo "đánh số lại" ở số 077, gỡ dòng sổ cũ đó rồi 078 chạy và gán mã": chủ ngữ là bộ chạy, nhưng chay.js không có câu DELETE nào (grep: chỉ có chú thích ở :10). Khi gặp tên khác, chay.js:58/:66-70 chỉ `return { hong }` và DỪNG; database.js:58-59 giữ lỗi này nên đường kho trả 503. Dòng sổ chỉ mất khi có người xoá tay. Cùng câu nói quá còn ở trang_thai.md:570 ("chay.js báo "đánh số lại", gỡ dòng sổ cũ rồi 078 chạy") và trang_thai.md:326-327 ("câu này CÓ tác dụng khi gộp đánh thành 078 … → gỡ dòng sổ cũ đó → …": có tác dụng CHỈ SAU khi chat xoá tay, mà điều này chỉ nói ở (a)). Khuôn K1 (chú thích code cũng là khẳng định) — NHẸ. Ca A6 và chú thích bài thử :213-216 thì nói đúng ("đã gỡ dòng sổ cũ theo lời báo").

NGHI NGỜ:
- Q5 (a): mình đối chiếu với chay.js và thấy ĐÚNG. Kho đã ghi {77,'077_nhan_mon'} sau khi gộp sẽ đi như sau: chay.js:66-70 thấy tên khác → hỏng; xoá dòng 77 → 077 của main chạy → 078_nhan_mon không có trong `daGhi` nên chạy, gặp bảng đã có dòng thì không gieo, rồi chạy câu UPDATE gán mã. Tiền lệ cùng cách xoá: viec/THONG-BAO-1/trang_thai.md:439-441. Có hai điểm chưa chuẩn:
  (i) Câu (a) trích lời báo là "bước 77 đã chạy là 077_nhan_mon …", lời thật là "bước 077 đã chạy là 077_nhan_mon, tệp hiện là 077_<tên main> — đánh số lại" (chay.js:58).
  (ii) Phương án (a) thiếu một ý: chính câu DELETE đó, chạy NGAY bây giờ (trước khi gộp) trên kho thử đang chạy nhánh, cũng làm 077 chạy lại an toàn (A3 đã chứng minh chạy lại không đổi gì) và gán mã ngay. A6 thực chất đo đúng trạng thái này: `lai()` xoá so=77 rồi chạy lại 077. Nếu App KH đang thử trên kho thử của nhánh thì tới lúc gộp mới sửa là để App thấy `ma: null` suốt thời gian chờ. Nên ghi thêm điều này vào Q5 để chat chọn.
- 077:33-36 đổi DỮ LIỆU (UPDATE NULL → mã) mà không chép `_sao_luu_077_pos_nhan_mon`, trái câu chú thích đầu chay.js:10 ("Bước đổi DỮ LIỆU … chép bảng sang _sao_luu_ trước khi UPDATE"). Đã có tiền lệ không chép (036_topping.js:24, 032), và thay đổi này chỉ điền vào ô đang trống, nên rủi ro thấp. Ghi Phát hiện là đủ.
- 077:33: vòng lặp i=0 (mã 'moi') luôn không làm gì, vì `NOT EXISTS(ma='moi')` và `id = (… WHERE ma='moi')` loại trừ nhau. Vô hại, có thể bắt đầu từ vị trí 1 (đơn giản).
- Giả định "id liền nhau" trên Turso thật: CHƯA KIỂM (như hồ sơ đã ghi).

Trả lời theo 8 mục soát:
1. K3 — Chạy lại trong lượt này:
   - HEAD 100·0.
   - Bản chép 07b12b87: 91·9, đỏ ở A1b, A6, A6d, A6b, D1b, F1, F4, F7, F5 — khớp bang_chung_do 1b.
   - Gốc 43f7023: 5·66, F6 ĐỎ ("5 món · thiếu …"), F5 và A1b đỏ — khớp mục 2).
   - thu_HOPDONG_KH: 190·0.
   - A6: hết "xanh oan theo nghĩa hồ sơ nói quá". Tên ca và chú thích nay nói đúng trạng thái "chạy dưới số chưa ghi sổ", và `lai()` (:190) mô phỏng đúng kho sau khi xoá dòng sổ.
   - Còn 2 lỗ: lỗi 1 và lỗi 2 ở trên (3 đột biến mới đều SỐNG).
2. K4 — grep `ma_he_thong` trong server, client/src và cong_cu (trừ 077 và bài thử) ra 5 dòng: nhanMon.js:7 (chú thích), :24-26, :92 (chú thích), :95, :98 và NhanMon.jsx:78. Trong đó NhanMon.jsx:78 chỉ so `=== 'moi'`, nên 3 mã mới không làm hiện nhầm chữ "tự gắn món mới".
   - grep `chonNhan|nhan_hien|choMenu|monKhach`: một nguồn duy nhất products.js:58/74 → kh/index.js:72, cả hai nhánh :83 (topping) và :84 (món thường) đều qua monKhach. Quầy BanHangMoi.jsx:501 và ChipNhan không đọc `ma`. manKhach.js:118-126 và quang-cao.js:104 không trả nhãn.
   - Không còn đường song song nào chưa xử lý. Riêng đường khôi phục sao lưu đã ghi Phát hiện.
3. K5 —
   - Câu UPDATE (077:33-36) không phạm UNIQUE: có `NOT EXISTS`, và `id =` một giá trị nên mỗi câu đổi tối đa một dòng (A6d khoá).
   - Không đoán khi mất dòng 'moi' (A6c). AUTOINCREMENT (077:18), và bản đầu bff05196 cùng thứ tự GIEO, nên id liền nhau đúng.
   - Kho mới (gồm production) thì câu UPDATE không làm gì (A3 vân tay).
   - App cũ chỉ thấy thêm khoá `ma`, không mất hay đổi tên trường.
   - luuDs (nhanMon.js:53, :59, :64) không đọc / ghi mã, nên PUT Cài đặt không xoá mã (F7 + VS-SUA-MA).
4. K1 — xem lỗi 3 và NGHI NGỜ về Q5. Hợp đồng HOP_DONG_API_KH.md:44, :91-96, :940-943 khớp code. Câu "XOÁ nhãn gieo thì mã không còn" khớp nhanMon.js:86.
5. Đường tiền — không đụng. `git diff 07b12b87 HEAD -- server | grep price|gia|tien` rỗng; monKhach `gia` không đổi.
6. P1 — `git diff --name-only 07b12b87 HEAD -- client` rỗng, nên dist không cần build lại.
7. Nghiệm thu — bảng dưới.
8. Đơn giản — phần trả `ma` gọn: dùng lại cột `ma_he_thong`, mỗi file sửa 1-2 dòng. Câu gán mã vẫn đáng giữ nếu chọn (a); vòng i=0 thừa.

NGHIỆM THU: 8/10 có bằng chứng · thiếu (9) treo Q5, (10) chờ.
- (1) ĐỦ — 4 nhãn gieo có `ma` cố định: 077:14; A1b (:177) xanh ở HEAD, đỏ ở 07b12b87; F1 (:395) `["hot","ban_chay"]`.
- (2) ĐỦ về code, YẾU về bài thử — nhãn tự thêm → `ma: null`: nhanMon.js:26 (`?? null`) và :59 (INSERT không có mã); F5 (:415) không khoá việc khoá `ma` có mặt (lỗi 1).
- (3) ĐỦ — đổi tên "Hot" → "Đang hot" vẫn `ma: "hot"`: F4 (:403); luuDs :64 chỉ đổi ten / mau / thu_tu / hien.
- (4) ĐỦ — `ma` không sửa được ở Cài đặt: F7 (:409) + đột biến VS-SUA-MA.
- (5) ĐỦ — MỌI món có `nhan` (`[]` khi không gắn): kh/index.js:72; F6 (:419, đỏ trên gốc) + F2 (:422).
- (6) ĐỦ — hợp đồng `nhan[] { ma, ten, mau, mau_chu }` + các câu ràng buộc: HOP_DONG:44, :91-94, nhật ký :940-943; thu_HOPDONG_KH 190·0.
- (7) ĐỦ — bài thử đủ 4 ca phiếu nêu: A1b/F1 · F4 · F5 · F2/F6 (lưu ý lỗi 1 ở F5).
- (8) ĐỦ — sửa trong chính bước: 077:14 GIEO có đủ mã (bước chưa lên main).
- (9) MỘT PHẦN — "kho thử đã chạy → UPDATE an toàn": câu đã có (077:33-36) nhưng chỉ chạy sau khi xoá tay dòng sổ; chờ chat trả lời Q5.
- (10) CHỜ — "Cổng ĐẠT lại": phiên chính chạy `cong.js chay` sau. Sau vòng sửa 1, trang_thai chưa ghi lần `npm test` hay `--day-du` nào (mới ghi trên 1aec520c, trang_thai.md:501).

CHƯA SOÁT ĐƯỢC:
- Không chạy `npm test`, `--day-du`, `cong.js` (theo dặn).
- Không có `origin/main` trong kho này (người gác chặn fetch main), nên chưa xác nhận được main đã có 077, cũng không thử được việc gộp đổi số 077 → 078.
- Không thử Turso thật. Không biết kho thử trên Replit đã chạy nhánh này chưa.
- Đột biến: chỉ chạy 3 đột biến mới của mình (đều SỐNG). 45 đột biến của phiên chính mình tin theo hồ sơ, chỉ đếm `--liet-ke` = 45.

BÀI HỌC:
- KHOÁ (K3): ca "giá trị null" phải kiểm `Object.hasOwn(x, khoá) && x[khoá] === null`, không so qua `JSON.stringify` của mảng (trong mảng, undefined in ra null). Có thể thêm vào CHECKLIST mục E.
- KHOÁ (K3): ca "gán theo X, không theo Y" cần đột biến cho MỌI cách gán sai hợp lý (tên, thứ tự, id nhỏ nhất), không chỉ cách sai đã từng gặp.
- NGUYÊN TẮC (K1): khi tả việc bộ chạy làm, chỉ ghi điều có câu lệnh trong chay.js. Bước nào cần người làm tay (xoá dòng sổ) thì viết rõ ai làm, ngay trong chú thích code.
```

### Vòng sửa 2 việc thêm (08ce1479)
| Lỗi soát 2 | Xử lý |
|---|---|
| 1 F5 không phân biệt `ma` vắng / null | F5 kiểm đủ 4 khoá mọi nhãn + `nhan[1].ma === null`; đột biến VS-MA-VANG-CHON, VS-MA-VANG-KHACH (đúng hai đột biến SỐNG của người soát) → BẮT |
| 2 A6 không bắt gán theo thứ tự | A6 đổi thứ tự Hot / Bán chạy trước khi chạy bước, so mã THEO ID; đột biến VS-MA-THEO-THU-TU → BẮT |
| 3 chú thích / hồ sơ nói bộ chạy tự gỡ dòng sổ | 077 chú thích: chay.js DỪNG + báo, NGƯỜI xoá tay; trang_thai Q5 + bảng vòng sửa 1 sửa câu |
| NGHI NGỜ Q5 (i) lời báo, (ii) xoá ngay trước gộp | Q5 (a) trích đúng lời chay.js:58 + thêm cách xoá ngay trên kho thử đang chạy nhánh |
| NGHI NGỜ không chép _sao_luu trước UPDATE | Phát hiện (dưới) — chỉ điền ô đang trống; có tiền lệ 036 / 032 |
| NGHI NGỜ vòng i=0 thừa | giữ (vô hại; đổi sẽ dời neo 3 đột biến) — ghi ở đây |

- (Phát hiện vòng sửa 2) Câu gán mã của 077 đổi dữ liệu (NULL → mã) mà không chép `_sao_luu_077_pos_nhan_mon` trước — trái câu đầu `chay.js`; chỉ điền ô trống, chỉ chạy trên
  kho thử đã chạy nhánh; tiền lệ 036_topping.js / 032 không chép. Không đổi.

Sau vòng sửa 2: thu_NHANMON1 100 · 0 (07b12b87: 91 · 9 · gốc 43f7023: 5 · 66), đột biến 48/48 BẮT (đối chứng 100 · 0).

### Soát lần 3 việc thêm (`/ra-soat`, agent độc lập mới, 11.12) — nguyên văn
```
KHÔNG ĐẠT. Chỉ còn lỗi NHẸ: không đụng tiền, điểm, ví hay bảo mật, không ra ngoài Phạm vi, không đụng file Cấm. Theo LUAT §6.5 thì làm luôn vòng sửa 4 trong phiếu, không cần dừng hỏi chủ quán.

Cả ba lỗi của lần soát 2 đã xử lý thật, mình chạy lại và thấy đúng:
- Lỗi 1: F5 nay kiểm đủ 4 khoá cho mọi nhãn và kiểm `nhan[1].ma === null`. Hai đột biến từng SỐNG nay đều BẮT ở F5: VS-MA-VANG-CHON (= X-MA-NULL-VANG-NM) và VS-MA-VANG-KHACH (= X-MA-NULL-VANG-KH).
- Lỗi 2: A6 nay đổi thứ tự Hot / Bán chạy và so mã theo id. Đột biến VS-MA-THEO-THU-TU BẮT ở A6.
- Lỗi 3: chú thích 077:8-10 nay ghi đúng: bộ chạy DỪNG và báo, NGƯỜI xoá tay dòng sổ. Câu trích ở Q5 (a) khớp nguyên văn chay.js:58 (`bước ${so} đã chạy là ${cu}, tệp hiện là ${ten} — đánh số lại`). Q5 đã có thêm cách "xoá ngay trước khi gộp".

Mình tìm ra hai lỗ mới ở bài thử (đột biến SỐNG) và hai chỗ hồ sơ ghi số cũ.

KHÔNG ĐẠT (chỉ còn lỗi NHẸ — LUAT §6.5: vòng sửa 4, chat soát thay)

LỖI TÌM ĐƯỢC:
1. server/nang_cap/077_nhan_mon.js:7-8 ("Dòng gieo đã xoá → bỏ qua") + :36 — chưa ca nào khoá câu này — K3 (NHẸ, chỉ kho thử).
   Đột biến X-OFFSET-HANG SỐNG (bài xanh trọn). Nó thay `id = (SELECT id + ? … WHERE ma_he_thong = 'moi')` bằng "dòng thứ i
   tính từ dòng moi theo thứ tự id" (`… WHERE id >= id(moi) ORDER BY id LIMIT 1 OFFSET i`).
   A6, A6c, A6d không có dòng gieo nào bị xoá nên không phân biệt được hai cách.
   Hậu quả nếu sau này có người viết lại câu đó: kho cũ đã xoá "Hot" thì "Đặc biệt" bị gán `ban_chay`, nhãn tự thêm bị gán `dac_biet` — không bài nào bắt.
   Code hiện tại đúng. Cách sửa: thêm ca A6e — xoá dòng gieo Hot (id moi+1) trước `lai()`, mong [moi, ban_chay, dac_biet, null…] theo id; thêm đột biến X-OFFSET-HANG.
   Đúng khuôn bài học soát 2 ("đột biến cho MỌI cách gán sai hợp lý") — cách sai "đếm hạng" chưa được phủ.
2. 077_nhan_mon.js:35 `WHERE ma_he_thong IS NULL` — vế "chỉ điền ô đang trống" chưa ca nào khoá — K3 (NHẸ).
   Đột biến X-BO-IS-NULL (`WHERE 1 AND NOT EXISTS …`) SỐNG. A6d đặt mã 'hot' lên dòng tự thêm (id 5), không lên dòng gieo, nên không phân biệt được.
   Ít khi xảy ra (chỉ khi sửa tay hoặc khôi phục lệch), nhưng vế này là một phần của câu "an toàn".
   Cách sửa: đặt 'hot' lên dòng gieo id moi+2 trước `lai()`, mong mã đó giữ nguyên.
3. viec/NHAN-MON-1/trang_thai.md:418-447 ("## Báo cáo 7 mục") ghi số cũ, chưa cập nhật cho việc thêm — K1 (NHẸ). Trong đó còn:
   "kh/index.js:72 … nhan[] { ten, mau, mau_chu }", "(91 ca)", "đối chứng xanh 91/0, 37/37 BẮT".
   Code và hồ sơ thật nay là 4 khoá có `ma`, 100 ca, 48/48. Phải sửa cùng lúc ghi báo cáo cuối.
4. viec/NHAN-MON-1/ke_hoach.md, dòng cuối mục "Đổi phương án" ("Tổng 45 đột biến") — K1 (NHẸ).
   Số đã cũ (nay 48: thêm VS-MA-THEO-THU-TU, VS-MA-VANG-CHON, VS-MA-VANG-KHACH ở vòng sửa 2).
   Vòng sửa 2 (A6 đổi thứ tự, F5 khoá `ma` có mặt) chưa ghi vào ke_hoach.

NGHI NGỜ:
- Q5 (a) dựa vào LỜI DẶN "chat xoá tay dòng sổ", không phải khoá — trái tinh thần C16.
  Kho thử của nhánh (data/pos_thu.db của máy này, đọc chỉ-đọc lượt này) VẪN là [moi, null, null, null] với sổ {77,'077_nhan_mon'}.
  Mình không coi là lỗi của máy: đã hỏi đúng chỗ, chờ chat chọn a / b / c.
- `nhan[]` chỉ chứa nhãn đang Hiện. Chủ quán Ẩn "Bán chạy" thì mã `ban_chay` vắng khỏi mọi món, tab App trống.
  Hợp đồng :94 mới nói trường hợp XOÁ, chưa nói Ẩn. Hành vi App "mã vắng thì ẩn tab" vẫn đúng, chỉ thiếu chữ. Nhẹ, có thể thêm "Ẩn / Xoá".
- Vòng i=0 của câu gán mã (077:34) luôn không làm gì — vô hại, đã ghi.
- Gieo kèm mã (077:15) và câu gán mã (:34-37) chồng nhau: trên kho mới chỉ một câu cũng đủ ra 4 mã. Giữ được, vì gieo đủ mã giúp đọc rõ.

NGHIỆM THU: 8/10 có bằng chứng · mục thiếu: (9) một phần — treo Q5; (10) chờ phiên chính
- (1) ĐỦ — 4 nhãn gieo có `ma` cố định: 077:15; A1b (ĐỎ trên 07b12b87, xanh HEAD); BV-MA-GIEO BẮT.
- (2) ĐỦ — nhãn tự thêm → `ma: null` (khoá có mặt): nhanMon.js:26 `?? null`, :59 INSERT không có mã; F5; VS-MA-VANG-CHON/KHACH BẮT.
- (3) ĐỦ — đổi tên không đổi `ma`: luuDs nhanMon.js:64 chỉ đổi ten / mau / thu_tu / hien; F4 ("Hot"→"Đang hot" vẫn "hot").
- (4) ĐỦ — `ma` không sửa ở Cài đặt: nhanMon.js:53 không giữ mã gửi lên, :64 không có cột mã; F7 + VS-SUA-MA BẮT.
- (5) ĐỦ — MỌI món có `nhan` ([] khi không gắn): kh/index.js:72 `(p.nhan_hien || [])`; chỉ một hình món, cả nhánh topping :83 và món thường :84 đều qua monKhach; F6 (ĐỎ trên gốc 43f7023) + F2.
- (6) ĐỦ — hợp đồng `nhan[] { ma, ten, mau, mau_chu }` + các câu ràng buộc: HOP_DONG_API_KH.md:44, :91-96, nhật ký v48; thu_HOPDONG_KH 190 · 0 (chạy lượt này).
- (7) ĐỦ — bài thử đủ 4 ca phiếu nêu: A1b/F1 · F4 · F5 · F2/F6.
- (8) ĐỦ — sửa trong CHÍNH bước: GIEO 077:15 (bước chưa lên main).
- (9) MỘT PHẦN — câu gán mã có (077:34-37, chỉ THÊM, không phạm UNIQUE — A6d) nhưng chỉ chạy sau khi NGƯỜI xoá dòng sổ; chờ Q5. Thêm lỗ ở lỗi 1–2.
- (10) CHỜ PHIÊN CHÍNH — cổng ĐẠT lại.

CHƯA SOÁT ĐƯỢC:
- Không chạy npm test, --day-du, cong.js (theo dặn).
- Đột biến: chạy lại 13/48 (mọi đột biến của nhánh F + phần `ma`): 13/13 BẮT, đối chứng 100 · 0. 35 cái còn lại tin hồ sơ.
  Đột biến của mình: X-OFFSET-HANG SỐNG, X-BO-IS-NULL SỐNG, X-CHI-HOT BẮT (A6), X-MIN-NULL BẮT (A6d).
- Không có main để thử gộp 077→078 thật. Không thử Turso thật.
- Không biết kho thử Replit / App KH đang dùng đã chạy nhánh này chưa.
- Không đọc lại màn Cài đặt NhanMon.jsx — client không đổi trong diff này.

BÀI HỌC:
- KHOÁ (K3): câu ghi sổ theo "vị trí cố định" (id = gốc + i) cần ca có LỖ TRỐNG — một dòng ở giữa bị xoá. Đó là chỗ duy nhất "vị trí cố định" khác "đếm hạng".
  Mỗi vế WHERE của câu UPDATE "an toàn" (IS NULL, NOT EXISTS, id =) cần một đột biến gỡ riêng vế đó (VI-ME-1).
- NGUYÊN TẮC (K1): mỗi vòng sửa đổi số ca / số đột biến thì grep hồ sơ tìm MỌI chỗ trích số cũ — báo cáo 7 mục, ke_hoach, bảng đột biến — không chỉ mục vòng sửa.

Bằng chứng mình tự chạy trong lượt này:
- thu_NHANMON1: HEAD 100 · 0; bản chép 07b12b87 91 · 9 (đỏ đúng 9 ca như bang_chung_do 1b); gốc 43f7023 5 · 66 (F6 ĐỎ).
- thu_HOPDONG_KH: 190 · 0.
- Đường tiền: diff không chạm giá / tiền (monKhach `gia` không đổi).
- P1: không file client nào đổi trong diff.

Script đột biến của mình: /tmp/claude-0/s/625006180330/scratchpad/soat3/db.py (gọi `dot_bien.chay`; chạy `python3 /tmp/claude-0/s/625006180330/scratchpad/soat3/db.py X-OFFSET-HANG X-BO-IS-NULL` từ gốc kho).
```

### Vòng sửa 4 việc thêm (LUAT §6.5 — soát lần 3 chỉ còn lỗi NHẸ; chat soát thay, không gọi agent soát nữa) — 4d5a7f2b
| Lỗi soát 3 | Xử lý |
|---|---|
| 1 dòng gieo đã xoá chưa ca | ca A6e (xoá dòng gieo Hot id `moi`+1 → theo id [moi, ban_chay, dac_biet, null]); đột biến VS-MA-DEM-HANG (= X-OFFSET-HANG) → BẮT ở A6e |
| 2 vế IS NULL chưa ca | A6d thêm: dòng gieo Bán chạy (id `moi`+2) có sẵn mã "tu_sua" → giữ nguyên; đột biến BV-MA-CHI-O-TRONG (= X-BO-IS-NULL) → BẮT ở A6d |
| 3 báo cáo 7 mục số cũ | thêm dòng đầu báo cáo cũ "số tại 5ff1cd2d"; báo cáo mới cho việc thêm ở cuối file với số hiện hành |
| 4 ke_hoach số cũ | ghi vòng sửa 2 + vòng sửa 4, số đột biến 50, bài 101 ca |
| NGHI NGỜ Ẩn nhãn gieo | hợp đồng Ghi chú v48: "ẨN (tạm) hoặc XOÁ (hẳn) một nhãn gieo thì mã đó không còn xuất hiện" |
| NGHI NGỜ Q5 dựa lời dặn | giữ — chờ chat chọn a / b / c (b là khoá: bước riêng, cần thêm file vào Phạm vi) |
A6c đổi kỳ vọng 4 → 3 dòng (A6e đã xoá một dòng gieo trước đó).
Sau vòng sửa 4: thu_NHANMON1 101 · 0 (07b12b87: 91 · 10 · gốc 43f7023: 5 · 66), đột biến 50/50 BẮT (đối chứng 101 · 0), thu_HOPDONG_KH 190 · 0.

SOÁT LẦN CUỐI: chat soát thay

### Bài học — việc thêm `ma` (bước 11)
Sự cố: 3 lần soát việc thêm (lần 1 NẶNG với nghiệm thu: câu gán mã không chạy qua bộ chạy thật; lần 2–3 NHẸ: ca không phân biệt `ma` vắng / null, đột biến
gán sai hợp lý còn SỐNG — theo thứ tự, đếm hạng, bỏ vế IS NULL; số cũ trong hồ sơ). Người gác chặn: B-BIMAT-CHU (chạy bài thử chưa commit / lệnh `node --check`
trên file có cụm bí mật), B-PHANTICH (nối `&&` sau script), GIT-CHECKOUT (`git checkout <file>` thiếu `--`), GIT-TUYCHON (`git -c`). Mọi đề xuất dưới đây ngoài
Phạm vi → máy không tự làm.

KHOÁ
1. Bài thử bước nâng cấp kiểu "kho đã chạy bản cũ" phải có ít nhất một ca đi qua `chayNangCap` với `pos_nang_cap` ĐÃ có dòng bước đó (không xoá sổ) — ca đó
   khoá đúng giới hạn "bộ chạy bỏ qua". Đề xuất: phép trong `kiem_tra_truoc_khi_giao.js` — bài `thu_*.js` có `DELETE FROM pos_nang_cap` thì phải có chú thích
   "dưới số chưa ghi sổ" ngay trên. Ca đỏ: bản 1aec520c của thu_NHANMON1 (A6 xoá sổ, hồ sơ nói "kho đã chạy").
2. Ca "giá trị null" kiểm `Object.hasOwn(x, k) && x[k] === null`, không so qua `JSON.stringify` của mảng (undefined trong mảng in ra null). Đề xuất: thêm vào
   `CHECKLIST_CODE.md` mục E. Ca đỏ: F5 bản 89470bf5 + đột biến VS-MA-VANG-CHON.

NGUYÊN TẮC (đề xuất cho `KHUON_LOI.md`, gộp vào khuôn sẵn)
1. K1 — sửa một bước nâng cấp đã ghi sổ không có tác dụng trên kho đã chạy nó (`chay.js` bỏ qua cùng số + tên). "Sửa trong chính bước" và "UPDATE cho kho đã
   chạy" loại trừ nhau → phiếu đòi cả hai thì hỏi ngay ở kế hoạch. Đã gây: NHAN-MON-1 việc thêm (soát 1). Chú thích tả việc bộ chạy làm chỉ ghi điều có câu
   lệnh trong `chay.js`; bước người làm tay ghi rõ AI làm.
2. K3 — câu "gán theo X, không theo Y" cần đột biến cho MỌI cách gán sai hợp lý (tên, thứ tự, đếm hạng, bỏ từng vế WHERE) + ca có LỖ TRỐNG. Đã gây: soát 2 và 3
   mỗi lần tìm thêm một cách sai SỐNG (thứ tự, đếm hạng, IS NULL).

BỎ
1. B-BIMAT-CHU / B-PHANTICH / GIT-CHECKOUT / GIT-TUYCHON — luật người gác đã ghi trong skill; máy làm sai lúc đầu rồi làm theo. Không đề xuất mới.
2. Soát kế hoạch bắt "gán theo tên" trước khi code — quy trình chạy đúng, không cần khoá.

### Báo cáo 7 mục — việc thêm `ma` (11.12)
```
VIỆC:        NHAN-MON-1 (việc thêm, phiếu "Chat bổ sung" 11.12 14:20) — nhãn trả cho App thêm `ma` cố định
ĐÃ SỬA:      server/nang_cap/077_nhan_mon.js:15 GIEO đủ 4 mã moi / hot / ban_chay / dac_biet; :34–37 câu gán mã còn thiếu cho bảng có sẵn từ bản nhánh cũ
               (theo vị trí id 'moi' + i, chỉ ô trống, không trùng UNIQUE) — chỉ chạy dưới số chưa ghi sổ (Q5)
             server/utils/nhanMon.js:98 chonNhan trả `ma` (= ma_he_thong; nhãn tự thêm null)
             server/routes/kh/index.js:72 /api/kh/menu `nhan[] { ma, ten, mau, mau_chu }` (mọi món có nhan, [] khi không gắn — đã có)
             server/routes/products.js:74 chú thích nhan_hien có `ma`
             HOP_DONG_API_KH.md — v48 (giữ số, cùng PR chưa gộp): dòng /menu, Ghi chú v48 (4 mã, ma null, đổi tên không đổi ma, Ẩn / Xoá → mã vắng), nhật ký
             (không đụng client/src → dist không đổi)
BÀI THỬ:     cong_cu/thu_NHANMON1.js 101 ca: trên 07b12b87 (trước việc thêm) 91 đạt · 10 hỏng — ĐỎ ở A1b, A6, A6d, A6e, A6b, D1b, F1, F4, F7, F5;
             trên gốc 43f7023 5 · 66 (F6 đỏ); sau vá 101 · 0. cong_cu/thu_HOPDONG_KH.js ca v48: 189 · 1 → 190 · 0.
             Đột biến viec/NHAN-MON-1/dot_bien.py 50/50 BẮT (đối chứng 101 · 0) — 13 đột biến mới cho `ma`.
             npm test -- --day-du + cổng: xem "### Cổng — việc thêm" ngay dưới.
ĐÃ RÀ K4:    grep "ma_he_thong" (server, client/src, cong_cu) → nhanMon.js docDs / chonNhan, NhanMon.jsx:78 (chỉ so 'moi' — 3 mã mới không làm hiện nhầm chữ)
             grep "chonNhan|nhan_hien|choMenu|monKhach" → một nguồn products.js:58/74 → kh/index.js:72; cả nhánh topping (:83) và món thường (:84) qua monKhach
             grep "pos_nhan_mon" → ghi duy nhất ngoài nhanMon.js: backup.js / khoiPhuc (Phát hiện + ca A6d)
             luuDs không đọc / ghi mã (F7 + VS-SUA-MA) → màn Cài đặt không sửa được mã
CHƯA KIỂM:   - Kho đã GHI SỔ 077_nhan_mon (vd data/pos_thu.db của máy này: [moi, null, null, null]) KHÔNG tự được mã — cần người xoá tay dòng sổ (Q5).
               Kho thử Replit / App KH có chạy nhánh chưa: máy không biết.
             - Gộp 077 → 078 với main thật: máy không có main.
             - Turso thật (giả định 4 dòng gieo id liền nhau): chỉ thử libsql cục bộ.
             - App KH vẽ theo `ma`: kho khác.
GIT:         (xem "### Cổng — việc thêm")
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 2 · BỎ 2 — chi tiết ở "### Bài học — việc thêm `ma`" ngay trên
```
Nghiệm thu "Chat bổ sung" — đếm đủ (8/9 có bằng chứng, 1 một phần chờ Q5):
- `ma` cố định 4 nhãn gieo → A1b, F1, D1b (Mới tự thêm mang "moi") + BV-MA-GIEO, BV-MA-CHON, BV-MA-KHACH.
- nhãn tự thêm `ma: null` (khoá có mặt) → F5 + VS-MA-VANG-CHON, VS-MA-VANG-KHACH.
- đổi tên không đổi `ma` → F4 + VS-MA-THEO-TEN-DOC.
- `ma` không sửa được ở Cài đặt → F7 + VS-SUA-MA.
- MỌI món có `nhan` ([] khi không gắn) → F6 (đỏ trên gốc), F2 + BV-NHAN-KHACH.
- hợp đồng `nhan[] { ma, ten, mau }` + câu ràng buộc → thu_HOPDONG_KH ca v48 (đỏ 189 · 1 → 190 · 0).
- ca thử phiếu nêu (4 mã · "Hot" → "Đang hot" · tự thêm null · không nhãn []) → A1b · F4 · F5 · F2.
- bước nâng cấp sửa trong chính bước → 077:15 GIEO (A1b, A6b); câu UPDATE an toàn → A6, A6c, A6d, A6e + BV-MA-CAP-NHAT, VS-MA-THEO-TEN, VS-MA-THEO-THU-TU,
  VS-MA-DEM-HANG, VS-MA-CAP-NHAT-TRUNG, BV-MA-CHI-O-TRONG — MỘT PHẦN: chỉ chạy dưới số chưa ghi sổ (Q5).
- cổng ĐẠT lại → "### Cổng — việc thêm".
Thao tác tay cho chủ quán: không có màn mới — App đọc `ma` qua /api/kh/menu (chat gửi thư App KH). Thử nhanh nếu muốn: Cài đặt › App khách hàng › Nhãn món ›
đổi "Hot" thành "Đang hot" › Lưu danh sách → chip ở Bán hàng đổi chữ; App vẫn nhận `ma: "hot"`.

### Cổng — việc thêm (11.12)
`npm test -- --day-du` trên fa91b299: ĐẾM PASS 218 · FAIL 0 · CẢNH BÁO 1 (cảnh báo cũ packages.js) · dist KHỚP src.
`node tu_chay/cong.js chay . 43f7023^ HEAD viec/NHAN-MON-1` trên fa91b299, cây sạch:
· CẢNH BÁO A16: `cong_cu/thu_NHANMON1.js` chạy trên gốc in 71 ca ≠ 101 ca ở head — bài dừng sớm trên gốc (A1 hỏng → các ca sau không chạy), đúng như dự kiến
✓ CỔNG CHẠY ĐẠT
GIT: fa91b299 NHAN-MON-1: trang_thai — bài học + báo cáo 7 mục việc thêm ma · 7bfe8471 NHAN-MON-1: trang_thai — soát lần 3 việc thêm nguyên văn, vòng sửa 4
HEAD ĐÃ KIỂM: fa91b299

## Làm tiếp sau trả lời Q3 · Q4 · Q5 (chat POS bàn 50, commit PHIEU 29c437ca — 11.12 ~16:50)
Bước 1: hook mở phiên kéo nhánh 61e6f82b → 29c437ca; `git log --oneline -3`:
29c437ca PHIEU: NHAN-MON-1 — chat trả lời Q3 (thu_nhan.js), Q4 (kiem_tra_truoc_khi_giao.js), Q5 (a)
61e6f82b NHAN-MON-1: trang_thai — cổng ĐẠT việc thêm ma, HEAD ĐÃ KIỂM
fa91b299 NHAN-MON-1: trang_thai — bài học + báo cáo 7 mục việc thêm ma
- **Q5 = (a)** — không đổi code; lúc gộp chat đánh 077 → số kế tiếp và xoá tay dòng sổ kho thử nếu bộ chạy báo "đánh số lại".
- **Q3** — `ban_mau_pos/thu/thu_nhan.js`: chép 5 phép bản nháp (bản nháp `viec/NHAN-MON-1/thu_nhan_ban_mau.js` đã xoá) + 1 phép khoá câu [CHẮC]
  "bộ đỏ / vàng / kem, không đen" của DAC_TA: mọi chip một cặp nền / chữ trong `MAU_NHAN` đọc thẳng từ `server/utils/nhanMon.js` (một nguồn, bản mẫu
  lệch máy chủ là đỏ). Đỏ trên bản mẫu gốc 2 · 4; hai đột biến màu đều bắt (bang_chung_do.txt mục Q3). `chay_thu.sh` 241 đạt · 0 hỏng; DAC_TA §7 = 241
  (chat ghi 240 cho 5 phép — thêm phép màu theo lời chat "nếu gọn" nên 241).
- **Q4** — `kiem_tra_truoc_khi_giao.js`: ĐÚNG một dòng `chayBaiThat('cong_cu/thu_NHANMON1.js')` ngay sau dòng NHU-CAU-1 (1 thêm · 0 xoá).
- Không soát agent (chat soát thay — lời chat bàn 50).

### Cổng — sau Q3 · Q4 (11.12)
`bash ban_mau_pos/chay_thu.sh` trên 035ff871: TỔNG: 241 đạt · 0 hỏng.
`npm test -- --day-du` trên 2863b17d: ✓ bài chạy thật cong_cu/thu_NHANMON1.js xanh (2.3 s) · ĐẾM PASS 219 · FAIL 0 · CẢNH BÁO 1 (cũ) · dist KHỚP src.
`node tu_chay/cong.js chay . 43f7023^ HEAD viec/NHAN-MON-1` trên 2863b17d, cây sạch:
· CẢNH BÁO A16: `cong_cu/thu_NHANMON1.js` chạy trên gốc in 71 ca ≠ 101 ca ở head — bài dừng sớm trên gốc (đúng dự kiến, như lần trước)
✓ CỔNG CHẠY ĐẠT
SOÁT LẦN CUỐI: chat soát thay (lời chat bàn 50: việc nhỏ, không soát agent)
CHƯA KIỂM thêm: phép màu đọc MAU_NHAN bằng regex dạng `ma: ['Tên', '#hex', '#hex']` — đổi cách viết hằng số ở nhanMon.js thì phép đỏ (đỏ rõ, không xanh oan).
GIT: 2863b17d NHAN-MON-1: bằng chứng đỏ thu_nhan.js (SỐ CA 6) + trang_thai làm tiếp Q3 · Q4 · Q5 · 035ff871 NHAN-MON-1: Q3 bài bản mẫu thu_nhan.js …; Q4 nối thu_NHANMON1.js
HEAD ĐÃ KIỂM: 2863b17d

## Chat POS bàn 50 — ghép nối đuôi + gộp (11.12)
- Bước 077 → **085** (main đã có 077–084); hợp đồng v48 → **v52**; DAC_TA §7 = 266 (260 + 6). Bài NHATKY-CAIDAT-1 xếp hai cửa nhãn món vào L (cùng khuôn nhu cầu).
- Chạy ở HEAD: NHANMON1 101/0 · HOPDONG_KH 213/0 · NHUCAU1 152/0 · NHATKYCAIDAT1 83/0 · chay_thu.sh 266/0 · `npm test -- --day-du` PASS 224 · FAIL 1 (thu_NDAPI1 — lỗi môi trường máy chat, cũng đỏ trên main).
- Q5 (a): kho thử đã ghi '077_nhan_mon' → khi khởi động báo "đánh số lại" ở 077 → chat chạy `DELETE FROM pos_nang_cap WHERE so = 77 AND ten = '077_nhan_mon'`.
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 25fecd48
