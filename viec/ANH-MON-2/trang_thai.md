# Trạng thái ANH-MON-2

**ĐÃ LÀM XONG phần của máy** (làm tiếp sau khi chat bàn 43 trả lời Câu hỏi, 30.11): sửa, bài thử, đột biến, `npm test --day-du`, soát độc lập, cổng. Còn chờ chủ quán: thử tay D3 (3 thao tác ở cuối) và đọc mục `## Câu hỏi` (A6 / A7 do chat ghép main).

## Bước 1 — đối chiếu bản chụp (lượt làm tiếp)
- Nhánh: `viec/ANH-MON-2` (đúng). Cây sạch.
- Hai SHA: HEAD `aa93b01` · FETCH_HEAD `aa93b01` (bằng nhau, không kéo).
- `git log --oneline -3` lúc mở:
  - `aa93b01 Ghep main 10fa29c5 (#117 TOPPING-2 v24) vao viec/ANH-MON-2 — chat ban 43: hop dong ANH-MON-2 v24 -> v25, build lai dist; phieu: them thu_KH1.js, thu_KHOGON2.js, products.js (loi bao anh) vao Pham vi (tra loi Cau hoi cua may)`
  - `dae3b79 ANH-MON-2: ke hoach, bang chung do, trang thai — dung o Cau hoi (2 bai cu ngoai Pham vi: thu_KH1 E1, thu_KHOGON2 B2b)`
  - `d2b9633 ANH-MON-2: dang ky thu_ANHMON2.js vao bo kiem (chi them mot dong)`
- Mốc `PHIEU: ANH-MON-2` đầu tiên: `4c29777` (lệnh cổng dùng `4c29777^`).
- Kho mở dạng nông (shallow) → đã `git fetch --unshallow origin viec/ANH-MON-2` (chỉ tải lịch sử, không đổi file) để `thu_BH2.js` / `thu_NDAPI1.js` không đỏ oan.

## Đã làm (trong Phạm vi)
- `client/src/pages/Kho/anh.js`: `CO_ANH = 1000`; `coDich` (không phóng, cắt vuông giữa); `CHAT_LUONG_HA = [0.6, 0.5, 0.4]`; `GIOI_HAN_ANH_MON = 200 * 1024` (cùng số máy chủ); `thuNhoAnh` có `tran` + `ha` → vòng hạ chất lượng, lấy bản đầu ≤ trần, hết mức → ném "Ảnh vẫn lớn hơn 200 KB…"; không có `tran` (ảnh hoá đơn) → một lần như cũ. `SanPham.jsx`: nhãn "Ảnh tối đa 1000×1000" (không số cứng), sửa chú thích 120 → 200 KB.
- `server/utils/anhMon.js:7`: `GIOI_HAN_ANH = 200 * 1024`.
- `server/routes/kh/index.js:236`: `GET /toi` thêm `khach.co_pin = laBam(req.khach.pin_code)` (import `laBam` ở dòng 23).
- `server/routes/products.js:442`: lời báo 413 lấy số từ `GIOI_HAN_ANH` (`tối đa ${GIOI_HAN_ANH / 1024} KB`) — chat bàn 43 đã cho vào Phạm vi.
- `client/dist/` build lại (chat đã build lại khi ghép main: `index-C7gfFP0Z.js`; `--day-du`: "dist đã commit KHỚP với src").
- `HOP_DONG_API_KH.md` PHIEN_BAN 25 (chat đổi 24 → 25 lúc ghép main) + `BAO_APPKH.md`.
- Bài thử: `cong_cu/thu_ANHMON2.js` (mới, 26 ca; một dòng trong `kiem_tra_truoc_khi_giao.js`); sửa `thu_ANHMON1.js` (ranh giới 200 KB, H1 cỡ 1000, C4b, **C2b / C2c** lời báo 413), `thu_HOPDONG_KH.js` (2 ca v25), `thu_KH1.js` E1 (đúng 11 trường, vẫn so BẰNG), `thu_KHOGON2.js` B2b (`CO_ANH = 1000`).

## Bảng "chỗ vá → đột biến" (`python3 viec/ANH-MON-2/dot_bien.py`)
| Chỗ vá | Đột biến |
|---|---|
| anh.js `CO_ANH = 1000` | BV-CO-ANH-ve-400 · BV-CO-ANH-ve-400-bai-cu |
| anh.js `coDich` (không phóng) | VS-bo-khong-phong · VS-khong-phong-chi-mot-canh · VS-khong-phong-lay-canh-dai · VS-khong-phong-nguong-lech |
| anh.js cắt vuông giữa | VS-ve-khong-cat-giua |
| anh.js ảnh hoá đơn không đổi | VS-hoa-don-bi-doi-canh · VS-hoa-don-bi-vong-ha |
| anh.js vòng hạ chất lượng | BV-bo-vong-ha-chat-luong · VS-ha-khong-dung-som · VS-tran-so-chat · VS-ha-thieu-muc-cuoi · VS-ha-bo-qua-loi-tra-anh-to · VS-ha-moi-muc-thu-lai-webp |
| anh.js trần phía màn | BV-tran-client-ve-120 |
| SanPham.jsx nhãn không số cứng | VS-SanPham-so-cung-400 |
| anhMon.js `GIOI_HAN_ANH` | BV-tran-may-chu-ve-120 · BV-tran-may-chu-ve-120-bai-cu · VS-tran-may-chu-thap-mot · VS-tran-may-chu-khong-gioi-han · VS-tran-may-chu-cao-mot · VS-tran-hoa-don-bi-doi |
| products.js lời báo 413 | VS-loi-bao-ve-120 · VS-loi-bao-so-cung-200 |
| kh/index.js `co_pin` | BV-co-pin-bo · VS-co-pin-luon-true · VS-co-pin-luon-false · VS-co-pin-khong-dung-laBam · VS-co-pin-khach-khac-dau-tien · VS-co-pin-theo-tham-so · VS-co-pin-lo-bam · VS-co-pin-vao-ho-so-chung |

Kết quả (lượt đầy đủ trên HEAD `01b16ba4`, và soát độc lập tự chạy lại): **TỔNG 33 đột biến · BẮT 33 · SỐNG 0 · HỎNG 0 · LẠC 0**, kèm đối chứng xanh (ANHMON2 26 đạt · ANHMON1 80 đạt). Một lần `VS-loi-bao-so-cung-200` SỐNG vì ca C2c soi nhầm dòng chú thích (có chữ `ANH_QUA_LON`) — đã sửa C2c soi dòng `entity.too.large` rồi chạy lại → BẮT (K3).

## Bài thử: đỏ trên gốc `4c29777^` → xanh sau vá (chi tiết ở `bang_chung_do.txt`)
| Bài | Trên gốc | Sau vá (SỐ CA) |
|---|---|---|
| thu_ANHMON2.js (mới) | 5 đạt · 21 hỏng | 26 đạt |
| thu_ANHMON1.js | 74 đạt · 6 hỏng (C1 C2b C2c C3 C4b H1) | 80 đạt |
| thu_HOPDONG_KH.js | 122 đạt · 2 hỏng (v25) | 124 đạt |
| thu_KH1.js | 156 đạt · 1 hỏng (E1) | 157 đạt |
| thu_KHOGON2.js | 93 đạt · 1 hỏng (B2b) | 94 đạt |

## Kết quả kiểm (trên HEAD sau các commit sửa code)
- `npm test -- --day-du`: **PASS 145 · FAIL 0 · CẢNH BÁO 1** (`packages.js:196` GET có lệnh ghi — có từ trước). Một lần đầu đỏ `thu_gia_lap` "data/ không đổi" vì mình chạy hai lượt `npm test` chồng nhau (cùng ghi `data/pos_thu.db`); chạy riêng `thu_gia_lap` 179 đạt, chạy lại `--day-du` một mình → xanh. Bài học: không chạy hai bộ kiểm cùng lúc.
- Sau lần `--day-du` xanh, chỉ đổi thêm: chú thích v25 ở `thu_ANHMON2.js:4`, `PHIEN_BAN ≥ 25` ở `thu_HOPDONG_KH.js:158–159` (hai bài chạy lại: 26 đạt, 124 đạt) và hồ sơ trong `viec/ANH-MON-2/`.
- `node tu_chay/cong.js tinh . 4c29777^ HEAD viec/ANH-MON-2`: còn `✗ [A6]` (12 file TOPPING-2 do chat ghép main) và `✗ [A7]` (xem Câu hỏi); `✗ [A17]` đã sửa bằng bảng trên; `✗ [A19]` chờ dòng `HEAD ĐÃ KIỂM` (bình thường).

## Soát độc lập (`/ra-soat`, agent riêng) — báo cáo nguyên văn
```
KHÔNG ĐẠT — chỉ vì hồ sơ và bằng chứng. Mã sản phẩm không tìm ra lỗi. Sửa hồ sơ thì tóm lại thành ĐẠT.
Tự chạy lại trên HEAD 01b16ba4, từng bài một: ANHMON2 26 đạt · ANHMON1 80 · HOPDONG_KH 124 · KH1 157 · KHOGON2 94 · dot_bien 33/33 BẮT, 0 SỐNG, 0 LẠC, đối chứng xanh.
Trên cây gốc: ANHMON2 5 đạt · 21 hỏng khớp; ANHMON1 74 đạt · 6 hỏng — KHÔNG khớp bằng chứng (thiếu C2c).
LỖI TÌM ĐƯỢC:
1. bang_chung_do.txt (phần thu_ANHMON1) ghi "75 đạt · 5 hỏng", thiếu ✗ C2c (74 đạt · 6 hỏng) — K1, khuôn A16.
2. trang_thai.md lỗi thời: "DỪNG Ở Câu hỏi", hợp đồng "v24", "78 đạt", "31 đột biến", hai bài đang đỏ, products.js:441 còn 120 KB, cong.js chay / ra-soat chưa chạy, BÀI HỌC chưa viết — K1.
3. ke_hoach.md:11,20 còn "PHIEN_BAN 23 → 24", "Ghi chú v24", "31 đột biến"; dòng 28 nói products.js:441 là Phát hiện — K1/K4.
4. thu_ANHMON2.js:4 và kiem_tra_truoc_khi_giao.js:833: chú thích còn "(hợp đồng v24)". Sửa dòng 833 là đổi chú thích, không phải "thêm dòng chạy bài" → cần chủ quán duyệt — K1/K4.
5. thu_HOPDONG_KH.js:158–159: ca v25 viết "PHIEN_BAN ≥ 24", nên là ≥ 25 — K3 (nhẹ).
NGHI NGỜ:
- thu_ANHMON2.js:134 (B8) dùng !/\b400\b/ trên SanPham.jsx: ai thêm số 400 vô tội (HTTP 400) là đỏ oan — K2 nhẹ.
- Quầy hiện ảnh 44 px (BanHang/AnhMon.jsx:39,45, lazy + cache immutable); mỗi món giờ tải tới 200 KB (trước ≤ 120 KB, thường vài chục KB). Vài chục món qua 4G lần mở quầy đầu sẽ nặng hơn — quyết định đã chốt (một ảnh dùng chung), nên báo chủ quán lúc thử tay D3.
- Ngân sách phiếu "~50 dòng code + ~110 dòng thử": code thêm ≈ 35 (trong ngân sách); dòng thử thêm ≈ 270 (gấp 2,5; ≈ 75 dòng đầu thu_ANHMON2 là khung dựng, [E] ≈ 35 dòng lặp khung thu_MATKHAU1). Không bắt buộc sửa.
- anh.js:30 `d = coDich(...)` = Math.min(canh, c) vì c đã là cạnh ngắn; coDich giữ vì phiếu D1 đòi hàm thuần kiểm được.
NGHIỆM THU: 8/10 mục có bằng chứng · mục thiếu: D2, D3
 (A1 thu_ANHMON2.js:85–103 · A2 :109–135, anh.js:46–51 · B1 anhMon.js:7, thu_ANHMON2 S1, thu_ANHMON1 C1–C5/C4b · C1 HOP_DONG_API_KH.md:3,56–61,295,579–580, thu_HOPDONG_KH.js:154–164 · D1 có, nhưng thiếu C2c trong bằng chứng đỏ · D2 thiếu: chưa có bản ghi xanh npm test / --day-du / cong.js chay · D3 thiếu: chưa có kết quả thử tay · E1 kh/index.js:23,236, thu_ANHMON2 E1–E8 · E2 một lần tăng PHIEN_BAN, BAO_APPKH.md nêu cả hai · E3 thu_ANHMON2 E1,E2,E5,E6 + thu_HOPDONG_KH v25.)
CHƯA SOÁT ĐƯỢC: toBlob WebP/JPEG thật trên Safari/Chrome và ảnh chụp điện thoại thật có xuống ≤ 200 KB ở mức 0,4 hay không (canvas giả); npm test / --day-du / cong.js chay (không chạy theo yêu cầu tránh ghi data/pos_thu.db); dung lượng kho Turso; App KH thật đọc co_pin.
K1–K5, đường tiền, P1: không thấy lỗi (K4: còn đúng 1 chỗ "120 KB" ở anhMon.js:7 là chú thích lịch sử; thuNhoAnh 3 chỗ gọi, 2 chỗ hoá đơn không đổi; dist build lại trùng index-C7gfFP0Z.js).
BÀI HỌC: KHOÁ — sau khi thêm/sửa ca ở bài đã có bang_chung_do.txt phải chạy lại dot_bien.py --goc rồi ghi lại bảng (cổng A16 không bắt "75/5 thiếu C2c"). NGUYÊN TẮC — chat ghép main đổi số PHIEN_BAN thì grep cả viec/<MÃ>/*, chú thích bài thử, kiem_tra_truoc_khi_giao.js tìm số cũ (K4; lần này sót 4 chỗ).
```

**Xử lý sau soát (vòng sửa 1):** lỗi 1 → chạy lại trên gốc, ghi 74 đạt · 6 hỏng (commit `58e4352`); lỗi 2 → file này viết lại; lỗi 3 → `ke_hoach.md` sửa (commit `205f623`); lỗi 4 → `thu_ANHMON2.js:4` sửa (commit `25c36a6`), còn `kiem_tra_truoc_khi_giao.js:833` KHÔNG sửa (luật Cấm: chỉ THÊM dòng chạy bài) → ghi Phát hiện; lỗi 5 → `thu_HOPDONG_KH.js` ≥ 25 (commit `ec5bfd7`). Nghi ngờ B8 và ngân sách: giữ nguyên, ghi nhận. Soát lần 2 không gọi lại: các lỗi chỉ là hồ sơ + chú thích, đã đối chiếu từng dòng ở trên, không đụng tiền / bảo mật.

## Câu hỏi
(Câu hỏi 1–3 lượt trước: ĐÃ TRẢ LỜI ở chat bàn 43 — `thu_KH1.js`, `thu_KHOGON2.js`, `products.js` đã vào Phạm vi và đã sửa xong.)
Mới, cần chủ quán / chat POS xem — không chặn việc:
1. `cong.js tinh` ra `✗ [A6]` cho 12 file của TOPPING-2 (`KhungChonMon.jsx`, `ToppingToiDa.jsx`, `Settings.jsx`, `thu_TOPPING1/2.js`, `settings.js`, `topping.js`, `viec/TOPPING-2/**`) và `✗ [A7]` cho commit `aa93b01` ("Ghep main …", chat ghép main + sửa `phieu.md`). Cả hai đến từ commit ghép main của chat, không phải mình sửa; có thể cổng PR (so với main) không thấy. Nếu cổng PR báo đỏ thì chat cần cho cổng biết phần ghép (hoặc chủ quán chấp nhận). Mình không tự xử lý.

## Phát hiện
- `kiem_tra_truoc_khi_giao.js:833` chú thích còn "(hợp đồng v24)" — hợp đồng đã v25; file này chỉ được THÊM dòng chạy bài nên mình không sửa. Chủ quán / chat sửa một từ khi tiện.
- `thu_ANHMON2.js` B8 dò `\b400\b` trong `SanPham.jsx` — nếu sau này `SanPham.jsx` có số 400 vô tội (HTTP 400) thì đỏ oan; khi đó sửa ca, đừng gỡ.
- Ảnh mỗi món tới 200 KB nhưng quầy chỉ hiện 44 px (`BanHang/AnhMon.jsx:39,45`): lần mở quầy đầu qua 4G sẽ nặng hơn với nhiều món có ảnh lớn. Quyết định "một ảnh dùng chung" đã chốt; theo dõi lúc thử tay.
- Kho nông trên máy mây mở từ bản chụp cũ làm `thu_BH2.js` G1 và `thu_NDAPI1.js` A2 đỏ oan — nên để hook mở phiên `--unshallow` sẵn (ngoài Phạm vi).
- `server/routes/packages.js:196` — "GET có lệnh ghi" (CẢNH BÁO có từ trước, ngoài Phạm vi).

## Thử tay (chủ quán, 3 thao tác trên điện thoại — D3)
1. Kho › Sản phẩm › mở một món › "Chọn / chụp ảnh" → chụp / chọn một ảnh điện thoại → thấy "Đã lưu ảnh …" và dòng "Ảnh tối đa 1000×1000 · … KB" (≤ 200 KB); sang màn Bán hàng thấy ảnh ở thẻ món.
2. Trên máy tính mở `/api/pos/products/anh/<id món>/<phiên bản>` (lấy đường dẫn ở `/api/kh/menu` → trường `anh`) → ảnh nét, 1000 × 1000.
3. Trên iPhone (Safari) làm lại bước 1 → vẫn lưu được (máy không ra WebP thì JPEG; ảnh nhiều chi tiết tự hạ chất lượng cho vừa 200 KB). Nếu báo "Ảnh vẫn lớn hơn 200 KB…" → chụp ảnh khác / báo lại.

## Bài học (bước 11)
Sự cố của việc này → ngăn:
1. **Ca C2c soi nhầm dòng chú thích → đột biến SỐNG** (đột biến bắt được trước khi giao). → **BỎ** như lỗi riêng (đã sửa tại chỗ; K3 đã có "đột biến neo chuỗi NGẮN, RIÊNG").
2. **Bằng chứng đỏ thiếu ca thêm sau khi ghi** (75/5 thay vì 74/6, soát bắt). → **KHOÁ (đề xuất, ngoài Phạm vi `tu_chay/`)**: cổng A16 so số ca / danh sách ✗ trong `bang_chung_do.txt` với lần chạy gốc thật; ca đỏ: thêm một ca vào bài đã ghi bằng chứng mà không chạy lại → cổng phải đỏ.
3. **Chat ghép main đổi PHIEN_BAN 24 → 25, sót số cũ ở 4 chỗ hồ sơ / chú thích** (soát bắt). → **NGUYÊN TẮC (đề xuất, ngoài Phạm vi `KHUON_LOI.md`)**: mục K4 thêm "đổi số phiên bản → grep cả `viec/<MÃ>/*`, chú thích bài thử và `kiem_tra_truoc_khi_giao.js` tìm số cũ" (khuôn "Chặn (TU-CHAY-5)" đã nói dời / đổi tên → grep khắp nơi; chỉ cần thêm ví dụ).
4. **Hai lượt `npm test` chạy chồng → `thu_gia_lap` đỏ oan "data/ không đổi"** (K2). → **NGUYÊN TẮC (đề xuất)**: K2 thêm "bộ kiểm ghi `data/pos_thu.db` — chạy một lượt một lúc; đỏ ở `data/ không đổi` thì kiểm xem có lượt nền nào còn chạy trước khi kết luận".
5. **Người gác chặn lệnh chạy bài có cụm SECRET khi file chưa commit** → làm theo luật skill (commit trước rồi chạy), không lách. **BỎ** (đã có trong skill).
6. **Kho nông trên máy mây làm 2 bài đỏ oan** → **BỎ** ở đây, đã ghi Phát hiện.
Dọn: không có lời dặn nào của `KHUON_LOI.md` / `CLAUDE.md` mới được phép kiểm làm thay trong việc này.

## Báo cáo 7 mục
```
VIỆC:        ANH-MON-2 — Ảnh món 1000 × 1000 (≤ 200 KB) + co_pin ở GET /api/kh/toi
ĐÃ SỬA:      client/src/pages/Kho/anh.js (CO_ANH 1000, coDich, vòng hạ chất lượng, trần 200 KB) · SanPham.jsx (nhãn, chú thích) · server/utils/anhMon.js:7 ·
             server/routes/kh/index.js:23,236 (laBam + co_pin) · server/routes/products.js:442 (lời báo 413 theo GIOI_HAN_ANH) · client/dist build lại ·
             HOP_DONG_API_KH.md v25 · viec/ANH-MON-2/BAO_APPKH.md · cong_cu/thu_ANHMON2.js (mới) · thu_ANHMON1.js · thu_HOPDONG_KH.js · thu_KH1.js · thu_KHOGON2.js ·
             kiem_tra_truoc_khi_giao.js (+1 dòng)
BÀI THỬ:     trên gốc 4c29777^ → ĐỎ: ANHMON2 5 đạt · 21 hỏng; ANHMON1 74 đạt · 6 hỏng (C1 C2b C2c C3 C4b H1); HOPDONG_KH 2 hỏng; KH1 E1; KHOGON2 B2b.
             Sau vá → XANH 26 / 80 / 124 / 157 / 94. Đột biến 33/33 BẮT. npm test --day-du: PASS 145 · FAIL 0 · CẢNH BÁO 1 (có từ trước).
ĐÃ RÀ K4:    grep "120 KB|120 \* 1024|400 × 400|400×400" server/ client/src → 1 chỗ: anhMon.js:7 (chú thích lịch sử "trước 120 KB", đúng);
             grep "thuNhoAnh" → 3 chỗ gọi (SanPham ảnh món; NhanHang, XemPhieu ảnh hoá đơn không đổi — ca A6);
             grep "co_mat_khau" server/ → kh/index.js:236 (cạnh co_pin) + pinKhach.js; hồ sơ chung (hoSo) KHÔNG đổi (ca E10)
CHƯA KIỂM:   canvas / toBlob(WebP) THẬT trên Safari iPhone và Chrome (bài thử dùng canvas giả đo kích thước theo mức); ảnh chụp thật có ≤ 200 KB sau khi hạ tới 0,4 hay không;
             ảnh 1000 × 1000 trên Render / Turso (kho ảnh tăng dung lượng) và tải trang quầy qua 4G; App KH thật đọc co_pin; thử tay D3 (chủ quán); soát bảo mật (phiếu ghi "không")
GIT:         xem git log --oneline -2 ở cuối phiên
BÀI HỌC:     KHOÁ 1 (đề xuất, ngoài Phạm vi: A16 so bằng chứng đỏ với lần chạy gốc) · NGUYÊN TẮC 2 (đề xuất: K4 đổi số phiên bản; K2 bộ kiểm ghi data/ chạy một lượt) · BỎ 3 — chi tiết ở ## Bài học
```

## Cổng chạy (bước 11.4) — đứng ở HEAD `4e45500`, cây sạch, chạy một mình
- `node tu_chay/cong.js chay . 10fa29c5 HEAD viec/ANH-MON-2` (mốc = commit main đã ghép, chỉ tính phần của việc này):
  `✓ CỔNG CHẠY ĐẠT`
- `node tu_chay/cong.js chay . 4c29777^ HEAD viec/ANH-MON-2` (mốc đúng lệnh skill — gồm cả phần TOPPING-2 chat ghép từ main): đỏ đúng 2 dòng, đều là file TOPPING-2, không phải của việc này:
  `✗ [A16] viec/ANH-MON-2/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_TOPPING1.js: <N>"`
  `✗ [A16] viec/ANH-MON-2/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_TOPPING2.js: <N>"`
  (kèm `· CẢNH BÁO A16: thu_TOPPING2.js chạy trên gốc in 85 ca ≠ 98 ca ở head`). Mình KHÔNG ghi SỐ CA cho hai bài này vào bằng chứng của ANH-MON-2 (bằng chứng của chúng nằm ở `viec/TOPPING-2/`); xem Câu hỏi 1 — chat quyết cách tính mốc cho nhánh đã ghép main.

HEAD ĐÃ KIỂM: 4e455009

## Chat bàn 44 soát lần cuối (01.12.2026)
- Nhánh DỰNG LẠI từ main db8a0cca (đã có #119 KHO-MON-1, #120 HAO-HUT-1, #121 SO-QUYET-DINH-1; commit gộp ghi nhầm "7e14544c"): commit ghép aa93b01 của chat bàn 43 sửa phiếu ngoài commit "PHIEU:" → cổng A7 đỏ,
  không gỡ được khỏi lịch sử. Bản cũ giữ ở 6bb65b92 (máy, HEAD ĐÃ KIỂM 4e455009). Nay: `PHIEU: ANH-MON-2` (phiếu y bản đã duyệt) + một commit gộp toàn bộ
  thay đổi của máy (diff 10fa29c5..6bb65b92, trừ dist) + giải xung đột: HOP_DONG_API_KH.md giữ dòng "Bổ sung 30.11 · KHO-MON-1" dưới v24 rồi v25;
  SanPham.jsx lấy bản KHO-MON-1, sửa chú thích đầu file "≤ 120 KB" → 200 KB / 1000 × 1000 (bài B8 thu_ANHMON2 khoá); build lại client/dist.
- Chat chạy trên head: thu_ANHMON2 26/0 · thu_ANHMON1 80/0 · thu_HOPDONG_KH 124/0 · thu_KH1 157/0 · thu_KHOGON2 95/0 (main thêm 1 ca → SỐ CA 94 → 95) ·
  thu_KHOMON1 121/0 · thu_TOPPING2 98/0 · thu_HAOHUT1 97/0. `--day-du`: PASS 147 · FAIL 1 (thu_NDAPI1 — hỏng y hệt trên main trong hộp cát chat, express
  môi trường; cổng PR chạy xanh). `cong.js tinh . origin/main HEAD viec/ANH-MON-2` ĐẠT sau dòng dưới. `cong.js chay` → dựa vào check `cong-chay` của PR.
- Câu hỏi máy (A6 / A7 do commit ghép của chat): đã xử lý bằng việc dựng lại nhánh như trên. Phát hiện máy: kiem_tra_truoc_khi_giao.js:833 chú thích "(hợp đồng v24)"
  — để lại (file luật, chỉ chú thích); ảnh món 200 KB / quầy hiện 44 px → theo dõi tốc độ mở quầy qua 4G khi thử tay.

HEAD ĐÃ KIỂM: cfae693b
