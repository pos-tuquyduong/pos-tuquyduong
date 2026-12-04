# TU-THU-1 — trạng thái

## Bước 1 — đối chiếu bản chụp
- Nhánh: viec/TU-THU-1 · cây sạch
- HEAD 8b78633 · FETCH_HEAD 8b78633 → bằng nhau, không kéo
```
8b78633 PHIEU: TU-THU-1 — chu quan 03.12 16:09 'lam ca 2' — chat ban 45
883f237 Merge pull request #140 from pos-tuquyduong/viec/BAO-MAT-POS-2
e92ff18 Merge pull request #139 from pos-tuquyduong/viec/KHO-SUA-LOAT-2
```

## Ghi chép
- Kho nông (phiên mở từ bản chụp): `git fetch -q --unshallow origin viec/TU-THU-1` để các bài thử cần lịch sử (thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1) xanh
  trong `npm test` — chỉ tải lịch sử, không đổi file.
- 04.12: tiến trình máy bị khởi động lại giữa phiên (sau bước chạy `--day-du`), rồi hết lượt dùng — làm tiếp từ bước A5 (chạy 3 lần), không mất commit.
- `client/dist` dùng bản đã có trong git (Express phục vụ thẳng — đúng thứ quầy chạy); đột biến client dựng lại dist TRONG bản sao.

## Kết quả
- Sau vòng sửa 1: `npm test` PASS 162 · FAIL 0 · CẢNH BÁO 1 (thêm phép MT_SACH); bộ tự thử 3 lần 74 / 74 · 57 · 58 · 57 s; bài khung 10/10
  (gốc 0/10); công cụ + kịch bản ≈ 913 dòng (chay.js 255, kịch bản 544) — vượt ~900 khoảng 13 dòng do khoá `--ra`, `choSo`, tự kiểm đỏ.
- Trước vòng sửa (giữ để so):
- `npm test`: PASS 161 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có sẵn) — có thêm `bài chạy thật cong_cu/tu_thu/thu_tu_thu.js xanh`.
- `node kiem_tra_truoc_khi_giao.js --day-du`: PASS 165 · FAIL 0 · CẢNH BÁO 1 (giả lập cha/con chạy như cũ với chay.js mới).
- Bộ tự thử 3 lần liền (sau vòng bịt đường song song): 73 / 73 bước · 53 s · 53 s · 52 s (A5, ≤ 15 phút). Trước đó 72 / 72 · 57 · 55 · 55 s.
- Ngân sách: công cụ + kịch bản ≈ 862 dòng (chay.js 225, ahamove_gia 55, ngan_hang_gia 27, bao_cao 22, 10 kịch bản 523, gia_lap +10) — trong ~900.
  Thêm ngoài số đó: bài thử khung thu_tu_thu.js 140, README 101, dot_bien.py 142.

## Đột biến (A17 · A18)
| Chỗ canh | Đột biến | Bắt ở |
|---|---|---|
| nút "Đã nhận tiền" gọi máy chủ (A7, client/src/pages/BanHang/ThuTien.jsx — chỉ trên BẢN SAO) | BV-nut-da-nhan-tien | ✗ 02_ban_hang_tien_mat [may_tinh] · Đã nhận tiền |
| máy chủ nhận tin tiền về SePay (server/routes/thanh-toan.js — chỉ trên BẢN SAO) | VS-bo-qua-tien-ve | ✗ 04_ban_hang_ck_ma_hang [may_tinh] · khách chuyển khoản |
| trình duyệt đi qua proxy chết (miễn 127.0.0.1) | BV-trinh-duyet-proxy | ✗ 00_chan_mang [may_tinh] · trang KHÔNG route |
| laNoiBo so tên máy, không so tiền tố | VS-noi-bo-tien-to | ✗ N1 |
| khoá fetch tiến trình | BV-khoa-fetch | ✗ N2 |
| khoá phân giải tên (http / https / net) | BV-khoa-dns | ✗ N3 |
| xoá biến SePay thật | VS-xoa-bien-sot-sepay | ✗ A1 |
| xoá khoá App KH (KH_JWT_* / KH_HOST) | VS-xoa-bien-sot-kh | ✗ A1 |
| chữ ký tin báo có giờ | VS-ky-thieu-gio | ✗ B1 |
| thoát HTML lý do hỏng | BV-thoat-html-ly-do | ✗ R1 |
| gia_lap main trả đủ { goc, ctx, db } | VS-main-thieu-db | ✗ G1 |
| `--ra` thư mục có file lạ → TỪ CHỐI, không xoá (vòng sửa 1) | BV-ra-xoa-thang | ✗ R2 |
| phép "không đỏ" thấy MỌI lớp lỗi của client (vòng sửa 1) | VS-khong-do-chi-thong-bao | ✗ 00_chan_mang [may_tinh] · phép "không đỏ" |
Kết quả (sau vòng sửa 1): TỔNG 13 · BẮT 13 · SỐNG 0 · HỎNG 0 · LẠC 0; đối chứng xanh (bộ 74/74, khung 10/10). Trước vòng sửa: 11/11, đối chứng 73/73 · 9/9. Việc KHÔNG đổi server/ hay client/src/ thật (A18 không áp).

## Soát kế hoạch
Agent phụ (chỉ đọc) soát 4 câu: không ra ngoài Phạm vi / Cấm; không có cách ngắn hơn rõ rệt; thiếu bằng chứng A3 "máy cát chat POS" (→ CHƯA KIỂM) và
A2 "số khớp máy chủ" ở kịch bản đăng nhập (→ đã thêm); đường song song: khoá App KH lọt máy tạm, preconnect / service worker của trình duyệt, http/https/net
ngoài fetch (→ đã bịt cả ba, có ca + đột biến — chi tiết ke_hoach.md mục "Soát kế hoạch").

## Phát hiện
- **Báo chat POS → App KH:** `cong_cu/gia_lap/chay.js` THÊM điểm ghép `main({ thuMuc })` (xuất khi bị `require`, trả `{ goc, ctx, db }`). Cách bật bằng lệnh
  (`node cong_cu/gia_lap/chay.js`, tham số `--may-chu`, `--den-kb`, biến môi trường) KHÔNG đổi. App KH ghép được qua `require` thay vì tiến trình con;
  ca G1 của `thu_tu_thu.js` (trong `npm test`) khoá hợp đồng này.
- **A6 — đề xuất gắn sau:** chạy `node cong_cu/tu_thu/chay.js` ở cổng PR cần Chromium trên máy cổng (`npx playwright install chromium` hoặc ảnh có sẵn),
  ~1 phút; gợi ý: chỉ chạy khi PR đổi `client/src/` hoặc `server/routes/`, và ở thử tổng T5 10.12. Lần này chỉ `thu_tu_thu.js` (không trình duyệt) vào `npm test`.
- Dữ liệu mẫu gia_lap còn hạng "Bạch Kim" (id 2) — CLAUDE.md §5.6 nói không còn Bạch Kim. Không sửa (ngoài việc).
- Dữ liệu mẫu chỉ có hai vai `owner` + `staff` — không có `manager`; kịch bản đăng nhập phủ hai vai đó.
- `python3 viec/HOC-2b/kiem_neo.py`: neo hỏng có sẵn trước việc này (HOC-2 VS-E3-phien-ban-cu, TU-CHAY-4 E4a, HOC-2b refunds.js ×2 + kiem_tra_truoc_khi_giao.js)
  — không neo nào trên file việc này đổi.
- Màn Cài đặt: thông báo đỏ ở lại tới khi bấm × — bấm Lưu lần hai sau khi sửa ô vẫn còn tờ đỏ cũ trên màn (người dùng có thể tưởng lưu lần hai cũng hỏng).
  Hành vi đang chạy, ghi lại để chủ quán xem; kịch bản 08 bấm × như người.
- (soát vòng 1, chưa làm — làm sau) `ahamove_gia.js` xoá biến theo DANH SÁCH ĐEN tiền tố; cổng thật mới thêm sau (tên tiền tố khác) sẽ lọt vào
  máy tạm. Hướng: dựng máy tạm từ môi trường TRẮNG như `MT_SACH`. Hôm nay máy chủ chỉ đọc các biến đã liệt kê (đã grep `process.env` trong server/).
- (soát vòng 1) bài khung chạy G1 (dựng máy) trước A1 (xoá biến) — ngược thứ tự `chay.js`; hôm nay vô hại vì máy chủ đọc biến lúc gọi.
- (soát vòng 1) `chay.js` dọn kho tạm ở `exit`, không bắt SIGINT / SIGTERM → bấm Ctrl+C có thể để lại thư mục tạm (không có dữ liệu thật).
- (soát vòng 1) Khoá mạng tiến trình đi qua phân giải tên: địa chỉ IP viết thẳng qua `http` / `net` không bị chặn; chưa đo `NODE_USE_ENV_PROXY`
  (người gác chặn đọc biến môi trường). server/ hôm nay không dùng `http` / `https` / `net.connect` ra ngoài (chỉ `fetch` — đã khoá).
- A6 — chủ quán xác nhận: `npm test` chỉ gắn bài KHUNG `thu_tu_thu.js` (không mở trình duyệt, ~5 s); bộ trình duyệt KHÔNG gắn. Mình hiểu "không gắn"
  là bộ trình duyệt; nếu bạn muốn npm test không có cả bài khung thì báo, gỡ một dòng.

## Soát độc lập — vòng 1 (/ra-soat, HEAD 193d4b3f) — nguyên văn
```
KHÔNG ĐẠT

Tóm tắt dễ hiểu: bộ tự thử chạy được và xanh thật. Mình chạy lại: thu_tu_thu 9/9, cả bộ trình duyệt 73/73 trong 56 s, npm test PASS 161 · FAIL 0. Đường an toàn chính cũng đúng: khoá fetch, khoá phân giải tên, proxy chết cho trình duyệt, Ahamove và ngân hàng giả. Nhưng còn 2 lỗi phải sửa trước khi gộp: tham số `--ra` xoá thẳng thư mục người dùng đưa vào, và `npm test` sẽ đỏ trên máy có biến môi trường thật (vd Replit). Ngoài ra A2 chỉ làm được một phần.

LỖI TÌM ĐƯỢC:
1. cong_cu/tu_thu/chay.js:48-49 — `const ra = path.resolve(thamSo('--ra', …)); fs.rmSync(ra, { recursive: true, force: true })`. Lệnh xoá sạch BẤT KỲ thư mục nào truyền vào `--ra`, không kiểm gì. Gõ `node cong_cu/tu_thu/chay.js --ra .` sẽ xoá cả gốc kho (kể cả .git); `--ra ~` xoá thư mục nhà. README:16 giới thiệu `--ra <thư mục>` mà không cảnh báo. Đây là đường song song của khoá `--kho` trong gia_lap (cong_cu/gia_lap/chay.js:148-150 chỉ nhận `gia_lap_xxxxxx` nằm ngay trong tmpdir), nhưng chưa được khoá tương tự. Không có ca thử hay đột biến nào. Mặc định `os.tmpdir()/tu_thu_bao_cao` lại dùng chung, nên hai lần chạy song song xoá báo cáo của nhau. Khuôn K4 (và K5: công cụ ghi/xoá phải tự kiểm đích). Cách sửa: chỉ xoá thư mục do chính công cụ tạo (mkdtemp), hoặc chỉ xoá khi thư mục rỗng hay có dấu `index.html` của tự thử; nếu không thì từ chối.
2. kiem_tra_truoc_khi_giao.js:898 — `chayBaiThat('cong_cu/tu_thu/thu_tu_thu.js')` không truyền env, nên bài chạy với toàn bộ môi trường của máy. thu_tu_thu.js:36 nạp gia_lap, và phép A1 của gia_lap (chay.js:41-53) TỪ CHỐI, thoát 3, khi thấy TURSO_*, JWT_SECRET, SX_API_*… Mình đã đo: `SX_API_URL=http://gia.invalid node cong_cu/tu_thu/thu_tu_thu.js` in ra "Giả lập: TỪ CHỐI chạy — môi trường có biến của máy thật: SX_API_URL", không có dòng tổng. Hậu quả: `npm test` và hook pre-commit ĐỎ trên mọi máy có khoá thật. Replit chắc chắn có JWT_SECRET, vì server/middleware/auth.js:48 và server/routes/auth.js:21 dùng nó, không có giá trị dự phòng. Chính file kiểm đã có lời giải cho đúng chuyện này: S1 ở dòng 990-994 tạo `MT_SACH` và giả lập chạy với nó ở dòng 1003 và 1007. Dòng 898 bỏ sót. Khuôn K5 (chặn nhầm luồng hợp lệ) + K4 (chép cổng mà quên phần môi trường sạch). Cách sửa: dời `MT_SACH` lên trước dòng 898 và gọi `chayBaiThat('cong_cu/tu_thu/thu_tu_thu.js', MT_SACH)`.
3. cong_cu/tu_thu/chay.js:149-152 — `khongDo()` chỉ tìm `.thong-bao-loi`. Màn Kho báo lỗi bằng `.kho-loi` (24 chỗ, vd client/src/pages/Kho/SuaLoat.jsx:137, PhatSinh.jsx:89), Bán hàng dùng `.bh-loi` / `.bh-loi-nho`, Giao hàng `.gh-loi`, Màn khách `.mk-loi`. Vì vậy các lần gọi `t.khongDo()` ở 06_kho.js:25, 51, 65 luôn qua, dù màn có lỗi hay không. Phần "không đỏ" ở đây là phép suông; may là ngay sau đó còn bước đếm phiếu ở máy chủ cứu lại. Khuôn K3 + K4. Cách sửa: gộp mọi lớp lỗi vào một bộ chọn, và để `t.buoc` tự gọi `khongDo()` sau mỗi bước (gọn hơn và phủ đúng chữ "mỗi bước" của A2).
4. 05_don_hang.js:17-21 — bước tên "chi tiết: tổng 20.000đ khớp máy chủ" làm hai việc: `t.bang(20000, a.total)` so máy chủ với hằng số, rồi `t.thay('20.000đ')` lấy chữ ĐẦU TIÊN trên trang. Danh sách đơn đã hiện tổng ở client/src/pages/Orders.jsx:622, nên bước này xanh kể cả khi hộp chi tiết (Orders.jsx:858) ghi sai tổng hoặc không mở. `moDon` (dòng 15, `t.thay(d.code)`) cũng khớp với dòng trong danh sách. Tương tự: 03_khach.js:69 `t.thay('90.000đ')` và 04:58 `t.thay('−1.000đ')` tìm khắp trang; `.bh-tong` hasText '27.000đ' / '20.000đ' (04:26, 03:85, 07:29) khớp theo chuỗi con, nên "127.000đ" cũng qua. Khuôn K3 (chuỗi nằm giữa, tên ca nói một đằng máy kiểm một nẻo). Cách sửa: neo vào phần tử của hộp chi tiết và so khớp đúng cả chuỗi.
5. cong_cu/tu_thu/chay.js:218 — `bang(a, b, nhan)` báo lỗi "màn a ≠ máy chủ b", nhưng mọi chỗ gọi đều truyền (hằng số mong đợi, số máy chủ), vd 02:39 `t.bang(60000, don.total)`. 02:43 còn truyền ngược (số trên màn, hằng số). README:93 lại gọi là `(mong, that)`. Lời báo hỏng nói sai nguồn số. Khuôn K1 (chú thích hay thông báo cũng là khẳng định).

NGHI NGỜ:
- 03:51, 03:88, 04:36, 04:61, 07:35 và mẫu trong README:66 lấy "đơn mới" bằng `ORDER BY id DESC LIMIT 1`, không có `id > truoc` như 02:34-37 đã làm đúng. Mình đã rà: hiện chưa có ca nào xanh oan, vì đơn trước có tổng khác. Nhưng README đang dạy khuôn yếu cho việc sau (K4).
- Khoá mạng của tiến trình dựa vào phân giải tên. Chú thích chay.js:31 tự ghi rằng địa chỉ IP viết thẳng đi qua `http`/`net` không bị chặn. Mình grep server/: không có `http`/`https`/`net.connect`/`tls`; chỉ có `fetch` ở utils/payos.js:39 và utils/ahamove.js:34, và ipKhach.js:8 chỉ nạp `net`. Vậy hôm nay chưa có lỗ thật. Mình chưa đo Node 22.23.5 có bật `NODE_USE_ENV_PROXY` hay không. Nếu có, http/https đi qua proxy môi trường sẽ không gọi `dns.lookup` cho tên đích, tức là lách khoá DNS.
- Xoá biến môi trường theo danh sách đen (ahamove_gia.js:13) thay vì danh sách trắng như `MT_SACH`. Biến cổng mới thêm sau này sẽ lọt vào máy tạm. Khuôn K4 cho tương lai.
- A6: phiếu ghi "KHÔNG gắn vào npm test". Thứ đã gắn là bài khung không mở trình duyệt (ke_hoach.md:102 có ghi). Hiểu theo tinh thần thì được, theo câu chữ thì lệch. Nên để chủ quán xác nhận.
- thu_tu_thu.js chạy G1 (dựng máy) TRƯỚC A1 (xoá biến), ngược thứ tự trong chay.js:52-54. Hôm nay vô hại vì máy chủ đọc biến lúc gọi. Nhưng nếu ai đổi thứ tự trong chay.js thì không ca nào bắt.
- chay.js không dọn khi nhận SIGINT/SIGTERM (chỉ có `process.on('exit')` ở dòng 47). Kho tạm ở lại /tmp; không có dữ liệu thật.

NGHIỆM THU: 5/7 mục có bằng chứng · mục thiếu: A2, A3
- A1 CÓ — gia_lap.main({thuMuc}) (chay.js:22 và 54; gia_lap:159, 170, 255); ca G1, N1-N3, A1, B1 cùng 11 đột biến đều BẮT (bang_chung_do.txt:22-34). Mình chạy lại thu_tu_thu: 9/9.
- A2 THIẾU MỘT PHẦN — đủ màn và đủ hai khung (K1 và 10 kịch bản; mình chạy được 73/73). Nhưng phiếu đòi "MỖI bước kiểm chữ báo xanh/đỏ đúng + số trên màn khớp máy chủ": `baoXanh`/`khongDo` chỉ xuất hiện ở 06, 08, 09 và một số chỗ lẻ; `khongDo` thì mù với `.kho-loi`/`.bh-loi` (lỗi 3); số trên màn ở 05 khớp nhầm dòng danh sách (lỗi 4).
- A3 THIẾU — có HTML, dòng tổng, thoát 1 (R1, BV-thoat-html-ly-do; chay.js:93-97), nhưng "chạy được ở máy cát chat POS" CHƯA KIỂM (ke_hoach.md:111). playwright 1.63.0 cần đúng bản Chromium ở /opt/pw-browsers, còn máy cát chỉ có "Chrome + Python Playwright" (phiếu).
- A4 CÓ — README.md:50-94 và ca K1.
- A5 CÓ — bang_chung_do.txt:40-42 (53, 53, 52 s); lần mình chạy: 73/73, 56 s.
- A6 CÓ (kèm nghi ngờ ở trên) — bộ trình duyệt không nằm trong npm test; đề xuất gắn sau ở trang_thai.md:50-51.
- A7 CÓ — BV-nut-da-nhan-tien BẮT đúng bước "✗ 02_ban_hang_tien_mat [may_tinh] · Đã nhận tiền", đối chứng xanh (bang_chung_do.txt:22-23). Mình không chạy lại dot_bien.py.

Các mục soát khác:
- K1: trang_thai.md:22 (862 dòng) khớp số dòng thật (225+55+27+22+523+10). Phần "npm test PASS 161" mình chạy lại thì khớp. ke_hoach.md:106 ghi "DB_PATH chỉ đổi dòng log" là chưa chính xác: server/index.js:226-227 có truyền nó vào initDatabase, nhưng database.js:26 `initDatabase()` bỏ qua tham số, nên kết luận vẫn đúng. Ngoài ra là lỗi 5.
- Đường tiền: không đổi server/. Kịch bản đối chiếu tổng đơn, cách trả, mã, phí ship, ví và voucher với kho (02:39-45, 03:33/57/90, 04:37-39/62, 07:36-37, 05:41). Điểm yếu là các phép kiểm số trên màn ở lỗi 4.
- P1: diff không có file nào trong client/src/ → dist không lệch. Đột biến client dựng lại dist TRONG bản sao (dot_bien.py:70-73).
- K5: `node cong_cu/gia_lap/chay.js` vẫn chạy như cũ — cha/con giữ `require.main === module` (gia_lap:286-288), và giả lập trong --day-du chạy với MT_SACH (dòng 1003). fetch 127.0.0.1 vẫn qua (ca N2). Luồng bị chặn oan là lỗi 2.
- Đơn giản: (a) `route()` mỗi trang ở chay.js:74 thừa vì proxy chết ở dòng 65 đã phủ mọi đích ngoài 127.0.0.1/localhost; giữ thì ghi rõ là lớp phụ. (b) 04:8 `'TUTHU' + t.khung.length` (8 / 10) khó hiểu; viết thẳng mã theo khung cho dễ đọc. (c) Gắn `khongDo` vào `t.buoc` thay vì rải từng chỗ (xem lỗi 3).

CHƯA SOÁT ĐƯỢC:
- Chạy trên máy cát của chat POS và trên Replit (khác bản Chromium, có Secrets).
- Chưa chạy lại `python3 viec/TU-THU-1/dot_bien.py` (mất vài phút, phải dựng client hai lần); chỉ đọc mã và bằng chứng.
- Chưa đo `NODE_USE_ENV_PROXY` của Node 22.23.5, vì người gác chặn lệnh đọc biến môi trường.
- Chưa chạy --day-du.
- Chưa thử `--ra` nguy hiểm vì nó xoá thật; kết luận rút từ việc đọc chay.js:48-49.

BÀI HỌC:
- KHOÁ: (1) Thêm vào bộ kiểm một phép: mọi `chayBaiThat` của bài nạp `cong_cu/gia_lap/chay.js` phải truyền `MT_SACH`. Hoặc thêm ca "thu_tu_thu với SX_API_URL giả vẫn in dòng tổng" — ca này đỏ trên HEAD. (2) Ca thử và đột biến cho `--ra`: truyền một thư mục có sẵn file lạ thì công cụ phải TỪ CHỐI, không được xoá. (3) Đột biến "khongDo luôn qua", hoặc ca có `.kho-loi` trên trang mà bước phải đỏ.
- NGUYÊN TẮC (KHUON_LOI.md): K4 — công cụ mới nhận tham số đường dẫn rồi XOÁ thì phải chép khoá đích của công cụ cũ (gia_lap `--kho`), vì xoá theo tham số là đường song song của mọi khoá kho tạm. K5 — bài mới cho vào npm test mà nạp gia_lap thì phải chạy với môi trường sạch giống giả lập, vì máy có khoá thật (Replit) cũng chạy npm test. K3 — "kiểm chữ trên màn" phải neo vào vùng của màn đang thử; tìm chữ khắp trang sẽ khớp với danh sách nằm phía sau.
```

## Vòng sửa 1 (sau soát vòng 1)
| Lỗi soát | Sửa | Khoá |
|---|---|---|
| 1 `--ra` xoá thẳng | `chay.js` `datThuMucBaoCao`: thư mục có file mà không có dấu `.tu_thu_bao_cao` → TỪ CHỐI, không xoá; chưa có / rỗng / báo cáo cũ có dấu → dọn rồi tạo + đặt dấu | ca R2 (thu_tu_thu) + BV-ra-xoa-thang |
| 2 npm test đỏ khi máy có khoá thật | `kiem_tra_truoc_khi_giao.js`: bài khung chạy với `MT_SACH` (dời xuống ngay sau dòng khai `MT_SACH`) + phép "bài nạp gia_lap/chay.js chạy với môi trường sạch MT_SACH" quét MỌI `chayBaiThat` | phép mới: bản thật XANH, bản bỏ `MT_SACH` ĐỎ (`thiếu MT_SACH: cong_cu/tu_thu/thu_tu_thu.js` — script nháp, bằng chứng ở bang_chung_do.txt) |
| 3 `khongDo` mù | `LOP_LOI` gom `.thong-bao-loi, .loi-o, .kho-loi, .bh-loi, .bh-loi-nho, .gh-loi, .mk-loi` (chỉ ô có chữ, đang hiện); `t.buoc` tự gọi `khongDo()` cuối MỌI bước, bước cố ý đỏ khai `{ choDo: true }` (08 bước 1) | kịch bản 00 bước 2 (từng lớp phải bị thấy; ô rỗng / ẩn không tính) + VS-khong-do-chi-thong-bao |
| 4 số trên màn khớp nhầm | `t.choSo(o, mong)` so CẢ số (đọc số từ chữ, chờ tới 10 s), `t.dongTien(nhãn)` neo đúng dòng tiền Bán hàng; 05 neo hộp chi tiết (`Tổng cộng:`), `moDon` chờ mã trong hộp; 03 số dư neo ô "Số dư" | chạy 74/74; `choSo` không có đột biến riêng (CHƯA KIỂM) |
| 5 `bang` báo sai nguồn | `bang(mong, that, nhan)` báo "mong X, thật Y"; 02 trả lại đổi về (mong, thật) | — (lời báo) |
| nghi ngờ "đơn mới" | 03 ×2, 04 ×2, 07: `truoc = MAX(id)` trước khi bấm, lấy `id > truoc` + `t.dung(d, …)` — như 02 và mẫu README | grep `ORDER BY id DESC LIMIT 1` còn 1 chỗ ở 06 (phiếu PX — đã đếm số phiếu tăng đúng 1 ngay trước, giữ) |
| đơn giản (b) | 04 mã theo khung viết thẳng `{ may_tinh: 'TUTHUMT', dien_thoai: 'TUTHUDT' }` | — |
| đơn giản (a) | GIỮ `route()` từng trang làm lớp phụ (chú thích chay.js ghi rõ proxy chết là lớp chính) | — |

Nghi ngờ của soát CHƯA làm (ghi Phát hiện): danh sách đen biến ở ahamove_gia; thứ tự G1/A1 trong bài khung; không dọn kho tạm khi SIGINT; `NODE_USE_ENV_PROXY`.
