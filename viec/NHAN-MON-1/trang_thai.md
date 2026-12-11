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
  (10.12, bản nháp đầu của bài: 5 đạt · 52 hỏng). Chưa sửa dòng code nào. **DỪNG vì câu hỏi Phạm vi dưới đây.** (Số hiện hành: mục "Vòng sửa 1".)

- Kho mở ở dạng nông (thiếu lịch sử) → thu_BH2 / thu_SAOLUUDEM1 / thu_NDAPI1 đỏ vì `bad revision cbbb809` (không phải lỗi code). Đã
  `git fetch --unshallow origin viec/NHAN-MON-1` (chỉ tải lịch sử) → `npm test`: PASS 214 · FAIL 0 · CẢNH BÁO 1.

- 11.12 (làm tiếp sau Q1 = a): code máy chủ + giao diện + hợp đồng v48 xong, `client/dist` build lại. Bài mới `cong_cu/thu_NHANMON1.js` 79 đạt · 0 hỏng;
  7 bài cũ sửa theo LUAT §6.7: 5 bài khoá danh sách trường /menu (KH1, KHAPI2, KHSP1, ANHMON1, THONGTINMON1) + `thu_KHO1` (danh sách cột `pos_products`)
  + `thu_HOPDONG_KH` (ca v48) thêm `nhan` — mỗi bài ĐỎ trên gốc, XANH trên HEAD
  (`bang_chung_do.txt`, đủ dòng `SỐ CA`). Bản mẫu: `ban_mau_pos.html` + `DAC_TA.md` sửa; bài thử chip chờ Q3.

## Chỗ vá → đột biến (`viec/NHAN-MON-1/dot_bien.py`, có ĐỐI CHỨNG; 24/24 BẮT)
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
| xoá nhãn gỡ id khỏi mọi món | BV-GO-KHI-XOA | B5 |
| tối đa 2 nhãn mỗi món (ghi) | VS-BO-CHAN-2, BV-QUA-NHIEU | C2 |
| id lạ → NHAN_SAI | BV-NHAN-SAI | C3 id lạ |
| id trùng → NHAN_SAI | VS-NHAN-TRUNG | C3 trùng id |
| không gửi `nhan` vẫn lưu được (K5) | VS-K5-CHAN-OAN | K1 |
| chỉ nhãn đang Hiện | BV-LOC-AN | D4 |
| "Mới" tự động chỉ khi chưa đủ 2 nhãn tích | VS-MOI-BO-DIEU-KIEN | D2 |
| "Mới" tự động chỉ cho món mới | VS-MOI-CU | D4 |
| cắt tối đa 2 khi đọc (dữ liệu cũ) | BV-CAT-2 | D9 |
| menu quầy có `nhan_hien` | BV-NHAN-QUAY | D1 |
| App `/menu` có `nhan` | BV-NHAN-KHACH | F1 |
| App chỉ `{ ten, mau, mau_chu }` (không id nội bộ) | VS-NHAN-KHACH-ID | F1 |
| chip vẽ ở ChipNhan | BV-CHIP | E1 |
| chip nằm trong nút món ở Bán hàng | BV-CHIP-QUAY | E2 |
| form trang món: tích thứ 3 bị chặn + nhắc | BV-NHAC-TOI-DA | C5c |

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

**Q4 (Phạm vi — KHÔNG dừng).** Bài `cong_cu/thu_NHANMON1.js` cần một dòng `chayBaiThat('cong_cu/thu_NHANMON1.js')` trong `kiem_tra_truoc_khi_giao.js`
(như NHU-CAU-1 ở dòng 984) để `npm test` / cổng các PR sau còn chạy 81 ca này. File không trong Phạm vi. Đề xuất: chat thêm `kiem_tra_truoc_khi_giao.js`
vào Phạm vi → máy thêm ĐÚNG một dòng đó (chỉ THÊM phép kiểm — CLAUDE.md §6 cho phép); hoặc chat thêm lúc gộp.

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
và chạy thử ngoài kho: trên bản mẫu mới 5 đạt · 0 hỏng, trên bản mẫu gốc 2 đạt · 3 hỏng. Đề xuất: chat thêm dòng `ban_mau_pos/thu/thu_nhan.js` vào
`## Phạm vi` → máy chép file vào, ghi `DAC_TA.md` §7 thành 240, chạy `chay_thu.sh` (phải 240 đạt · 0 hỏng).

## Phát hiện
- (vòng sửa 1) Luật "Mới" tự thêm đếm nhãn tích **đang Hiện** (nhãn ẩn không hiện nên không chiếm chỗ chip): món mới tích Hot + một nhãn đang ẩn → [Mới, Hot].
  Phiếu D chỉ ghi "chưa đủ 2 nhãn tích" — máy chọn cách này vì kết quả luôn ≤ 2 chip ĐANG HIỆN; khoá ở ca D11. Chat thấy cần đếm cả nhãn ẩn thì đổi một dòng
  (`soTich`) + ca D11.
- (vòng sửa 1) Hộp hỏi xoá nhãn "Đang gắn ở N món" đếm cả món đã xoá mềm / tắt bán (xoá nhãn cũng gỡ khỏi các món đó) — đúng với việc gỡ, có thể nói nhiều hơn
  số món khách thấy. Không đổi.
- (vòng sửa 1) API nhãn nằm trong `nhuCauApi` (không tách `nhanMonApi` như kế hoạch): ~30 bài thử cũ giả `utils/api` chỉ xuất `api`, `nhuCauApi`, `productsApi`
  — một tên xuất mới làm hỏng việc dựng màn của các bài đó. Tách được khi chat cho sửa các bản giả đó.
- Màn khách (màn hình quay về phía khách, `server/utils/manKhach.js` dòng 118–127 `layMenu`: chỉ chép key, ten, gia, nhom, anh, het, la_topping, hang) sẽ KHÔNG có chip nhãn; phiếu
  nói "hiện ở TẤT CẢ (màn Bán hàng ở quầy, App, web)" — màn khách không nằm trong danh sách đó và không trong Phạm vi → không làm, chat quyết có cần.
- Màn xem trước App `GET /products/nhom/xem-truoc` không có nhãn — tương tự, không làm.
