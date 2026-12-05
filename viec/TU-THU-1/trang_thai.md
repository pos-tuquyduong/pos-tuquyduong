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
- Sau vòng sửa 2: `npm test` PASS 162 · FAIL 0 · CẢNH BÁO 1; bộ tự thử 3 lần 75 / 75 · 65 · 66 · 66 s (bước thử choSo chờ 10 s); bài khung 10/10
  (gốc 0/10); `thu_khoa_mt.js` 6/6 (gốc 0/6); đột biến TỔNG 20 · BẮT 20, đối chứng 75/75 · 10/10 · 6/6.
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
| phép "không đỏ" thấy các lớp lỗi LOP_LOI của client (vòng sửa 1; vòng 2 thêm login-error / alert-danger) | VS-khong-do-chi-thong-bao | ✗ 00_chan_mang [may_tinh] · phép "không đỏ" |
| `t.buoc` tự kiểm không đỏ cuối MỖI bước (vòng sửa 2) | BV-buoc-bo-khongDo | ✗ 00_chan_mang [may_tinh] · bộ công cụ |
| bước khai `choDo` không bị tự kiểm chặn (vòng sửa 2) | VS-buoc-bo-qua-choDo | ✗ 00_chan_mang [may_tinh] · bộ công cụ |
| `t.choSo` so cả số (vòng sửa 2) | BV-cho-so-luon-qua · VS-cho-so-chuoi-con | ✗ 00_chan_mang [may_tinh] · bộ công cụ |
| phép MT_SACH của bộ kiểm (vòng sửa 2, bài `thu_khoa_mt.js`) | BV-mt-bo-phep · VS-mt-chi-goi-thang · VS-mt-chi-gia-lap | ✗ M2 · ✗ M3 · ✗ M4 |
Kết quả (sau vòng sửa 2): TỔNG 20 · BẮT 20 · SỐNG 0 · HỎNG 0 · LẠC 0; đối chứng xanh (bộ 75/75, khung 10/10, mt 6/6). Sau vòng sửa 1: 13/13 (74/74 · 10/10). Trước vòng sửa: 11/11, đối chứng 73/73 · 9/9. Việc KHÔNG đổi server/ hay client/src/ thật (A18 không áp).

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
- A6 — CHỜ chủ quán xác nhận (chưa có trong QUYET_DINH_CHU_QUAN.md): `npm test` chỉ gắn bài KHUNG `thu_tu_thu.js` (không mở trình duyệt, ~2 s);
  bộ trình duyệt KHÔNG gắn. Mình hiểu "không gắn" là bộ trình duyệt; nếu bạn muốn npm test không có cả bài khung thì báo, gỡ một dòng.
- (soát vòng 2) A3 máy cát chat POS: playwright 1.63.0 cần Chromium đúng bản (`npx playwright install chromium`); máy chỉ có Chrome thì cần
  `executablePath` / `channel: 'chrome'` — CHƯA KIỂM, chưa thêm tham số (đổi cách bật ngoài cái phiếu ghi → chờ chat POS).
- (soát vòng 2) `--ra` không kèm giá trị (`--ra --chi 04`) lấy "--chi" làm tên thư mục ở gốc kho — tạo thư mục mới, không xoá gì; nhẹ, ghi lại.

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

## Soát độc lập — vòng 2 (/ra-soat, HEAD bb08b77a) — nguyên văn
```
KHÔNG ĐẠT

Tóm lại: mình chạy lại cả hai bộ trên HEAD bb08b77a và cả hai đều xanh: bài khung 10/10, bộ trình duyệt 74/74 trong 61 giây. Bốn lỗi của vòng 1 (lỗi 1, 2, 4, 5) đã được sửa thật. Còn lỗi 3, sửa "tự kiểm không đỏ ở mỗi bước", thì chưa có ca thử nào khoá: mình gỡ hẳn dòng tự kiểm đó, rồi riêng một lần khác cho phép so số trên màn luôn qua, cả hai lần bộ vẫn 74/74 xanh. Ngoài ra danh sách lớp lỗi được ghi là "mọi lớp", nhưng thật ra còn sót. Vài chỗ khác chỉ cần sửa nhẹ trong vòng sửa 2. Bạn không cần làm gì lúc này.

LỖI TÌM ĐƯỢC:
1. cong_cu/tu_thu/chay.js:133 — `if (!tuy.choDo) await t.khongDo();` là phần chính của bản sửa lỗi 3, nhưng không có ca hay đột biến nào khoá nó. Mình đã đo trên bản sao ở thư mục nháp: thay dòng này bằng chú thích rỗng thì bộ vẫn `Tự thử: ĐẠT 74 / 74 bước · 58 s · ĐẠT`, nghĩa là đột biến SỐNG. Kịch bản 00 bước 2 (00_chan_mang.js:16-23) chỉ gọi thẳng `t.khongDo()` để thử bộ chọn. Không có bước nào kết thúc khi đang có lỗi đỏ hiện mà phải ĐỎ, cũng không có ca nào cho `choDo`. Khuôn K3: bản vá chưa có ca khoá, và đột biến VS-khong-do-chi-thong-bao chỉ phủ hằng LOP_LOI. Cách sửa: thêm một bước cố ý kết thúc khi có `.kho-loi` đang hiện, bước đó phải ghi hỏng (bắt bằng `ghiHong`/kq). Kèm đột biến BV-buoc-bo-khongDo.
2. cong_cu/tu_thu/chay.js:214-222 — `choSo` là phép "số trên màn khớp máy chủ" của A2 và là bản sửa lỗi 4. Mình đo trên bản sao: chèn `return;` vào đầu `choSo` thì bộ vẫn `ĐẠT 74 / 74 · 66 s`. Vậy mọi phép so số trên màn (02:87, 03:71/88, 04:123/157, 05:23, 07:144-145) đều chưa có bằng chứng là bắt được lỗi. trang_thai.md:127 có ghi "CHƯA KIỂM", nhưng theo K3 thì một phép không có đột biến bắt được không được đếm là phép. Phần "số khớp máy chủ" của A2 vì thế chưa chứng minh. Khuôn K3. Cách sửa: đột biến "choSo so chuỗi con / luôn qua", hoặc một ca setContent có "127.000đ" mà mong 27000 phải ĐỎ.
3. cong_cu/tu_thu/chay.js:47 ("Mọi lớp chữ lỗi đỏ của client/src"), README.md:79 ("không còn chữ lỗi đỏ nào") và README.md:94 ("mọi lớp `*-loi`") đều sai so với code. LOP_LOI còn sót:
   - `.login-error` (Login.jsx:88);
   - `.alert-danger` (Customers.jsx:571 và 635 — màn kịch bản 03 dùng; MaAppSoMoi.jsx:29);
   - các lỗi tô đỏ bằng style trên màn Bán hàng: "Mã không áp" (BanHangMoi.jsx:471), lỗi tính giá `loiTinh` (BanHangMoi.jsx:474), lý do voucher không dùng được (ChipVoucher.jsx:13), và màn Giao hàng `.bh-loi-nho`;
   - lỗi tô đỏ ở SoSach.jsx:34, DoiSoat.jsx:109, DonApp.jsx:64.
   Lỗi ở vòng 1 grep chỉ tìm "-loi", nên khuôn này lặp lại. Khuôn K4 + K1. Cách sửa: thêm ít nhất `.login-error, .alert-danger` và ghi rõ giới hạn (lỗi tô đỏ bằng style không có lớp riêng). Đề xuất tốt hơn ngoài việc này: client dùng một lớp lỗi chung.
4. cong_cu/tu_thu/kich_ban/09_man_khach.js:235 — `man.locator('.mk-dong-tong', { hasText: '20.000đ' })` vẫn so chuỗi con, đúng khuôn lỗi 4 của vòng 1: "120.000đ" cũng qua (ManThu.jsx:33). Bước này cũng không đối chiếu với máy chủ (phiên `con_lai`). Đây là đường song song mà vòng sửa bỏ sót. Khuôn K4. Cách sửa: `t.choSo(man.locator('.mk-dong-tong .mk-tien'), 20000, …)`.
5. kiem_tra_truoc_khi_giao.js:996-1002 — phép MT_SACH chỉ quét lời gọi viết thẳng dạng `chayBaiThat('…'`. Hai đường lọt:
   - Bài nằm trong vòng `for` ở dòng 495 (`chayBaiThat(bai)`, đây là cách thêm bài phổ biến nhất của file) không được quét. Mình đo bằng cùng biểu thức: dời thu_tu_thu vào mảng của vòng for thì phép ra rỗng, tức XANH oan.
   - Bài chỉ nạp gia_lap gián tiếp (qua cong_cu/tu_thu/chay.js) cũng không bị bắt.
   Chú thích dòng 996 ("Mọi lời gọi chayBaiThat") hứa rộng hơn những gì phép kiểm. Bằng chứng ĐỎ của phép này chỉ là "script nháp" (bang_chung_do.txt:43-45), không có trong dot_bien.py nên không chạy lại được. Khuôn K4 + K3. Cách gọn hơn: kiểm ngay trong `chayBaiThat` (dòng 478). Bài nạp gia_lap mà `env !== MT_SACH` thì FAIL; như vậy phủ mọi kiểu gọi tại một chỗ, không phải dò chính nguồn file.
6. trang_thai.md (Phát hiện, dòng "A6 — chủ quán xác nhận: …") — câu này khẳng định chủ quán đã xác nhận, nhưng QUYET_DINH_CHU_QUAN.md không có dòng nào về TU-THU. Câu ngay sau ("nếu bạn muốn … thì báo") lại cho thấy đây vẫn là câu hỏi. Khuôn K1. Sửa thành "chờ chủ quán xác nhận", hoặc dẫn nguồn.

NGHI NGỜ:
- chay.js:49-56 — hễ thư mục có dấu `.tu_thu_bao_cao` là xoá trọn, kể cả file người dùng bỏ vào sau. Thư mục báo cáo do bản trước vòng sửa tạo (có index.html + anh/ nhưng không có dấu) giờ bị TỪ CHỐI. Khi đó lệnh mặc định một dòng sẽ SẬP (thoát 2) trên máy đã chạy bản cũ, phải xoá tay. `--ra` mà không kèm giá trị, hoặc `--ra --chi 04`, thì tạo thư mục "--chi" ngay ở gốc kho. Đều nhẹ.
- chay.js:133 / 166-169 — `khongDo` chỉ nhìn đúng thời điểm cuối bước, không chờ. Lỗi máy chủ trả về muộn (sau 200-500 ms) không bị thấy ở bước đó. Các lời gọi `t.khongDo()` ngay sau cú bấm (03:21, 05:30, 05:39, 06:71/97/111, 07:129) gần như không bắt được gì; số phiếu/đơn ở máy chủ mới là phép thật.
- A3 trên máy cát chat POS: playwright 1.63.0 cần đúng bản Chromium ở /opt/pw-browsers (ke_hoach.md:14). README:18 chỉ ghi "`npm ci` cài", không nói cách cài trình duyệt (`npx playwright install chromium`, hoặc `channel: 'chrome'`/executablePath cho máy chỉ có Chrome). Nhiều khả năng lệnh một dòng sẽ sập ngay ở máy đó.
- Phần vòng 1 đã ghi Phát hiện (danh sách đen biến ở ahamove_gia.js:13, không dọn khi SIGINT, NODE_USE_ENV_PROXY): vẫn y nguyên và đã được ghi thẳng thắn. Hôm nay không phải lỗ thật.

Kiểm từng lỗi vòng 1:
- Lỗi 1 (`--ra`): ĐÃ SỬA. chay.js:49-57 + ca R2 (thu_tu_thu.js:122-141) + BV-ra-xoa-thang (dot_bien.py:48).
- Lỗi 2 (MT_SACH): ĐÃ SỬA cho bài khung (kiem_tra_truoc_khi_giao.js:994). Phép khoá còn lỗ (lỗi 5).
- Lỗi 3 (`khongDo` mù): SỬA MỘT PHẦN. LOP_LOI rộng hơn nhưng còn sót (lỗi 3 mới); tự gọi trong buoc không có ca khoá (lỗi 1 mới).
- Lỗi 4 (số khớp nhầm): ĐÃ SỬA ở 02/03/04/05/07 bằng choSo/dongTien/hop(). Còn 09:235 (lỗi 4 mới); choSo không có đột biến (lỗi 2 mới).
- Lỗi 5 (`bang` báo sai nguồn): ĐÃ SỬA. chay.js:248 báo "mong/thật"; mọi lời gọi đều theo thứ tự (mong, thật), kể cả 02:105.
- Nghi ngờ "đơn mới": ĐÃ SỬA (03:38/52, 03:81/91, 04:131/134, 04:152/160, 07:149/152, README:66-69).

Các mục soát:
1. K3: bài khung đỏ 0/10 trên gốc, xanh 10/10 trên HEAD (bang_chung_do.txt:7-19; mình chạy lại được 10/10). Gốc đỏ phần lớn vì file chưa có, nhưng mỗi ca có đột biến riêng: 13/13 BẮT (bang_chung_do.txt:24-37; mình không chạy lại dot_bien.py). Hai lỗ: lỗi 1 và lỗi 2 (đột biến SỐNG mình tự đo).
2. K4: grep `className.*loi` trong client/src ra 8 lớp; LOP_LOI có 7 (gh-loi-to luôn đi cùng gh-loi nên coi như đủ). Ngoài lớp `-loi` còn 10 chỗ báo lỗi chưa phủ (lỗi 3). grep `hasText: '…đ'` trong kịch bản: còn 1 chỗ (09:235). Thể gọi `chayBaiThat`: 2 thể (gọi thẳng và vòng for); phép mới phủ 1.
3. K5: những luồng mình kiểm vẫn không bị chặn:
   - `node cong_cu/gia_lap/chay.js`: cha/con vẫn nhánh `require.main` (gia_lap:285-288), và --day-du chạy với MT_SACH (dòng 1012).
   - fetch 127.0.0.1: ca N2 xanh.
   - Bước 08 cố ý đỏ: có `choDo` (08_cai_dat.js:179). Bước 00 có ô lỗi rỗng / bị ẩn vẫn qua.
   - `--ra` với thư mục chưa có / rỗng / đã có dấu: ca R2.
   Chặn oan duy nhất: thư mục báo cáo do bản cũ tạo (xem NGHI NGỜ).
4. K1: số dòng 913 khớp (255+55+27+22+544+10); SỐ CA 10 khớp. Sai: lỗi 3 (chú thích/README) và lỗi 6 (A6).
5. Đường tiền: `git diff 8b78633f^ HEAD -- server client` rỗng. Kịch bản đối chiếu tổng đơn / ví / voucher / phí ship với kho tạm. Không có trường tiền nào lấy từ client.
6. P1: không đụng client/src; đột biến client dựng lại dist TRONG bản sao (dot_bien.py:75-78).
8. Đơn giản:
   - kiem_tra_truoc_khi_giao.js:996-1002: dò chính nguồn file bằng regex → chuyển phép vào `chayBaiThat` (lỗi 5).
   - Các `t.khongDo()` gọi tay trong kịch bản và trong `baoXanh` (chay.js:161) nay thừa vì buoc đã tự gọi: bỏ đi, hoặc ghi rõ là "lớp phụ".
   - chay.js:5 có `--may-chu` nhưng README:16 không có: ghi một chỗ.

NGHIỆM THU: 4/7 mục có bằng chứng · mục thiếu: A2, A3, A7 (một phần)
- A1 CÓ: gia_lap.main({thuMuc}) (chay.js:22, 68; gia_lap diff); G1/N1-N3/A1/B1 xanh khi mình chạy.
- A2 THIẾU MỘT PHẦN: đủ màn, đủ hai khung, 74 bước xanh. Nhưng "mỗi bước kiểm chữ đỏ đúng + số khớp máy chủ" chưa được khoá (lỗi 1, 2, 3, 4).
- A3 THIẾU MỘT PHẦN: có HTML, dòng tổng, thoát 1 (R1, BV-thoat-html-ly-do). Phần "chạy được ở máy cát chat POS" đã ghi CHƯA KIỂM thẳng thắn (ke_hoach.md:54, trang_thai.md:47) nhưng chưa có cách xử lý trình duyệt cho máy đó (NGHI NGỜ).
- A4 CÓ: README.md:51-102 + ca K1.
- A5 CÓ: bang_chung_do.txt:49-51 (57/58/57 s); mình chạy thêm 74/74 · 61 s, cùng hai lần trên bản đột biến 58 s và 66 s.
- A6 CÓ: bộ trình duyệt không nằm trong npm test; bài khung có trong npm test (lời "chủ quán xác nhận" thiếu nguồn — lỗi 6).
- A7 CÓ cho đúng câu chữ phiếu (BV-nut-da-nhan-tien BẮT đúng bước 02, bang_chung_do.txt:24). Nhưng bộ đột biến không phủ hai bản sửa mới của vòng 1 (lỗi 1, 2).

CHƯA SOÁT ĐƯỢC:
- `npm test`: mình đã chạy ở nền nhưng tới lúc nộp báo cáo vẫn chưa có kết quả, nên CHƯA xác nhận được "PASS 162" trên HEAD. Chưa chạy `--day-du`.
- Chưa chạy lại `python3 viec/TU-THU-1/dot_bien.py`; chỉ tự dựng hai đột biến riêng trong thư mục nháp.
- Không chạy được trên máy cát chat POS hay Replit (khác Chromium, có Secrets).
- Chưa thử `--ra` trên thư mục thật có file; kết luận rút từ đọc chay.js:49-56 + ca R2.
- NODE_USE_ENV_PROXY: người gác chặn đọc biến môi trường.

BÀI HỌC:
- KHOÁ: (1) mọi hàm của bộ công cụ mà vòng sửa thêm vào (`buoc` tự gọi khongDo, `choSo`) phải có một đột biến "luôn qua" trong dot_bien.py. Mình đã đo: thiếu thì SỐNG. (2) Phép MT_SACH đặt trong `chayBaiThat`, phủ mọi kiểu gọi; cho phép đó một đột biến có trong kho (đừng dùng script nháp).
- NGUYÊN TẮC (KHUON_LOI.md): K4: "mọi lớp lỗi" phải grep theo HÀNH VI (chữ lỗi tô đỏ: class, `alert-danger`, style `--do`/`--bh-do`), không theo một mẫu tên lớp. Viết chú thích chữ "mọi" thì phải dẫn lệnh grep đã chạy. K3: vá lỗi người soát báo bằng một hàm dùng chung mới thì chính hàm đó phải có đột biến "vô hiệu", vì phủ các chỗ gọi chưa đủ (vòng 1 xin đột biến, vòng sửa chỉ thêm cho hằng số).
```

## Vòng sửa 2 (sau soát vòng 2)
| Lỗi soát | Sửa | Khoá |
|---|---|---|
| 1 tự kiểm đỏ ở `buoc` không có ca | kịch bản 00 bước 3: màn có `.kho-loi` → bước con (bước THỬ, lấy khỏi kq ngay) phải ghi HỎNG với đúng câu "có lỗi đỏ: …"; bước con khai `choDo` phải qua; `t.kq` lộ cho bước thử | BV-buoc-bo-khongDo, VS-buoc-bo-qua-choDo |
| 2 `choSo` không có đột biến | 00 bước 3: ô "127.000đ" mong 27000 → lỗi đúng câu "ô thử: mong 27000, thật 127000"; mong 127000 → qua | BV-cho-so-luon-qua, VS-cho-so-chuoi-con |
| 3 lớp lỗi còn sót + chữ "mọi" | `LOP_LOI` thêm `.login-error, .alert-danger` (01 bước sai mật khẩu khai `choDo`); chú thích + README ghi GIỚI HẠN: lỗi tô đỏ bằng style không lớp riêng KHÔNG được thấy | 00 bước 2 thêm hai lớp; neo VS-khong-do-chi-thong-bao cập nhật |
| 4 09 so chuỗi con | `t.choSo(man.locator('.mk-dong-tong .mk-tien'), 20000)` + so `con_lai` của phiên QR máy chủ | grep `hasText: '…đ'` trong kịch bản: 0 chỗ |
| 5 MT_SACH chỉ quét gọi thẳng | hàm `thieuMtSach(nguon, goc)` giữa hai mốc `// MT-SACH-KHOA: bat / het`: MỌI chỗ nhắc bài nạp `gia_lap` / `tu_thu` chay phải đúng dạng `chayBaiThat('<bài>', MT_SACH` (cả mảng vòng for). KHÔNG đặt trong `chayBaiThat` như soát gợi ý: `cong_cu/thu_gia_lap.js` [C3] cắt nguyên hàm đó ra chạy trong worker (kiem_tra:475-477) — tham chiếu `MT_SACH` trong đó vỡ bài kia (K4) | bài `viec/TU-THU-1/thu_khoa_mt.js` 6 ca (gốc 0/6) + BV-mt-bo-phep, VS-mt-chi-goi-thang (= logic vòng 1), VS-mt-chi-gia-lap |
| 6 A6 "chủ quán xác nhận" | sửa thành "CHỜ chủ quán xác nhận" | — |
| nghi ngờ / đơn giản | README ghi `--may-chu` + báo cáo cũ không dấu xoá tay một lần; `khongDo` ghi rõ "nhìn đúng lúc gọi"; A3 / `--ra` không giá trị → Phát hiện. GIỮ `t.khongDo()` gọi tay trong kịch bản (lớp phụ giữa bước, vô hại) | — |

## Soát độc lập — vòng 3 (/ra-soat, HEAD 771d24d2) — nguyên văn
```
KHÔNG ĐẠT

Tóm lại: bộ tự thử chạy tốt và các lỗi vòng 2 đã được sửa thật. Mình chạy lại: bộ trình duyệt 75/75 trong 74 s, bài khung 10/10, thu_khoa_mt 6/6. Nhưng vòng sửa 2 sinh ra một lỗi mới làm cổng PR đỏ: một dòng chú thích mới trong `kiem_tra_truoc_khi_giao.js` khiến bài `cong_cu/thu_gia_lap.js` hỏng ca C3f, mà bài này chạy trong `--day-du` (cổng `cong.yml:82`). Mình đã đo: trên HEAD ra 178 đạt · 1 hỏng. Lỗi này không đụng tiền hay bảo mật, nên theo LUAT_XAY_APP §6.5 máy làm luôn vòng sửa 4 (sửa một dòng chú thích), không cần hỏi chủ quán.

LỖI TÌM ĐƯỢC:
1. kiem_tra_truoc_khi_giao.js:997 — chú thích mới `// chayBaiThat('<bài>', MT_SACH — nhắc ở dạng khác là FAIL…` bị C3f của cong_cu/thu_gia_lap.js:249-255 đọc như một lời gọi thật. Regex ở đó là `\bchayBaiThat\s*\(` và quét cả chú thích. Hàm `doiSo` đếm ngoặc từ chỗ đó tới hết file mà không gặp ngoặc đóng cân, nên trả `null`, và `lech` có 1 phần tử. Kết quả là `✗ C3f … cờ không phải chữ true/false: ?`.
   - Đo bằng chạy thật `node cong_cu/thu_gia_lap.js` trên HEAD: `178 đạt · 1 hỏng`.
   - Chép đúng code của C3f ra chạy riêng: bản gốc 8b78633f và bản vòng 1 bb08b77a đều cho `lech 0`; HEAD cho `lech 1` tại dòng 997.
   - Hậu quả: `node kiem_tra_truoc_khi_giao.js --day-du` đỏ (dòng 1023 gọi thu_gia_lap.js), nên cổng cong.yml đỏ.
   - Trớ trêu ở chỗ: trang_thai.md:225 chọn KHÔNG đặt phép vào chayBaiThat chính vì thu_gia_lap.js [C3] cắt hàm này ra chạy. Nhưng nó bỏ sót ca C3f, cũng trong file đó, đọc nguồn kiem_tra để tìm mọi chuỗi `chayBaiThat(`.
   - Chuỗi `'chayBaiThat('` ở dòng 1003 cũng bị C3f đọc như một lời gọi 2 đối số. Hôm nay vô hại nhưng dễ gãy.
   - Cách sửa: viết lại chú thích, không để chữ `chayBaiThat(` (vd "chayBaiThat với đối số thứ hai MT_SACH"). Ở dòng 1003 đổi thành `'chayBaiThat' + '('`. Sau đó chạy lại `node cong_cu/thu_gia_lap.js` và `--day-du`.
   - Khuôn: K4 (đường song song trong cùng bài thu_gia_lap) + K7. NHẸ về loại lỗi, nhưng chặn cổng.
2. viec/TU-THU-1/trang_thai.md:19-20 và bang_chung_do.txt — sau vòng sửa 1 và 2 chỉ ghi `npm test`, đột biến và bộ trình duyệt. Không có `--day-du`, không có `node tu_chay/cong.js chay`, mà LUAT §6.3 bắt buộc cả hai. Số "--day-du PASS 165" ở dòng 25 là từ TRƯỚC vòng sửa. Chính vì thiếu bước này mà lỗi 1 lọt. Khuôn K1 (KHUON_LOI bổ sung 11.11: "chạy --day-du / cong.js chay rồi mới viết xanh"). NHẸ.
3. kiem_tra_truoc_khi_giao.js:1001-1004 `thieuMtSach` — K5. Mình đo bằng hàm thật cắt giữa hai mốc:
   - Báo thiếu oan với chỗ nhắc tên bài mà không chạy bài: `doc('cong_cu/tu_thu/chay.js')` (một phép tĩnh đọc file sau này) và chú thích có nháy đơn `'cong_cu/tu_thu/thu_tu_thu.js'`. Chú thích dòng 997 có nói "nhắc ở dạng khác là FAIL", tức là cố ý, nhưng thu_khoa_mt.js không có ca nào cho luồng phép tĩnh hợp lệ này.
   - Ngược lại, để lọt (K4): tên bài trong nháy kép, trong template, và bài dưới `viec/` (regex chỉ nhận `'(cong_cu|tu_chay)/…'`). Chú thích không ghi giới hạn này.
   - NHẸ.
4. cong_cu/tu_thu/README.md:19 — "Playwright (`npm ci` cài)" sai. `npm ci` không tải Chromium; chính ke_hoach.md:14 ghi vậy. Nghi ngờ này có từ vòng 2, đã ghi Phát hiện (trang_thai:77-78) nhưng README chưa sửa. Khuôn K1. NHẸ.
5. cong_cu/tu_thu/chay.js:248 — `soTien` xoá mọi ký tự trừ `\d` và `-`, nên dấu "−" (U+2212, BanHangMoi.jsx:465) bị bỏ mất. Vì vậy 04_ban_hang_ck_ma_hang.js:60 "dòng Giảm hạng Vàng (−)" vẫn qua nếu màn ghi "+1.000đ". Thêm nữa, ô trống thì `Number('')` ra 0, nên `choSo(…, 0)` sẽ qua oan (hôm nay không có lời gọi nào mong 0). Khuôn K3 (tên ca nói dấu, máy không kiểm dấu). NHẸ, có từ vòng 1.

Kiểm từng lỗi vòng 2 (đọc code thật):
- Lỗi 1 (buoc tự kiểm): ĐÃ SỬA. chay.js:135. Kịch bản 00:25-35 có ca bước kết thúc khi màn đỏ phải HỎNG đúng câu, và ca choDo phải qua. Đột biến BV-buoc-bo-khongDo và VS-buoc-bo-qua-choDo ở dot_bien.py:54-55.
- Lỗi 2 (choSo): ĐÃ SỬA. 00:36-40 so đúng câu "ô thử: mong 27000, thật 127000". Đột biến BV-cho-so-luon-qua và VS-cho-so-chuoi-con ở dot_bien.py:56-57.
- Lỗi 3 (lớp lỗi): ĐÃ SỬA. chay.js:50 thêm `.login-error, .alert-danger`; chú thích :47-49 và README:80-81 ghi rõ giới hạn; 00:17 thử đủ 8 lớp; 01:69 khai choDo.
- Lỗi 4 (09 so chuỗi con): ĐÃ SỬA. 09:30 dùng choSo neo `.mk-dong-tong .mk-tien`; 09:31 so `con_lai` của phiên QR.
- Lỗi 5 (MT_SACH): ĐÃ SỬA về chức năng, có bài thử 6 ca và 3 đột biến. Nhưng bản sửa sinh lỗi 1 và lỗi 3.
- Lỗi 6 (A6): ĐÃ SỬA, trang_thai.md:75 ghi "CHỜ chủ quán xác nhận".
- Lý do không đặt phép trong chayBaiThat: ĐÚNG. thu_gia_lap.js:183 dựng hàm bằng `new Function('spawnSync','path','GOC','chac','canhBao', …)`, nên tham chiếu `MT_SACH` hay `fs` bên trong sẽ vỡ C3e. Muốn đặt trong đó thì phải sửa thu_gia_lap.js, mà file này ngoài Phạm vi. Có điều đánh giá đó bỏ sót C3f (lỗi 1).

Các mục soát:
1. K3:
   - thu_khoa_mt.js đỏ 0/6 trên gốc, nhưng chỉ vì "không cắt được hàm" (mốc chưa có). Logic thật của vòng 1 thì được đột biến VS-mt-chi-goi-thang thay vào và bị BẮT ở M3 (bang_chung_do.txt). Chấp nhận được.
   - Bài kiểm sự vắng mặt của mẫu nguy hiểm (gọi thiếu MT_SACH), không kiểm marker. Viết marker suông `MT_SACHX` thì M5 đỏ.
   - Không có ca K5 cho chỗ nhắc tên bài kiểu phép tĩnh (lỗi 3).
2. K4:
   - grep `chayBaiThat\s*\(` trong kiem_tra ra 88 chỗ "gọi" theo cách C3f đọc. 2 chỗ không phải lời gọi: dòng 997 (chú thích, làm vỡ C3f) và dòng 1003 (chuỗi, hôm nay vô hại).
   - grep `hasText: '…đ'` trong kịch bản: 0 chỗ.
   - Bài nạp gia_lap/tu_thu mà napGiaLap nhận ra: tu_thu/chay.js và tu_thu/thu_tu_thu.js. thu_gia_lap.js gọi gia_lap bằng spawn và tự lọc môi trường SACH (dòng 72, 92), nên không cần phép này.
3. K5:
   - `npm test` xanh: phép MT_SACH qua trên nguồn thật (M1).
   - `--day-du` ĐỎ oan, do lỗi 1.
   - Phép tĩnh đọc tu_thu/chay.js sau này sẽ bị chặn oan (lỗi 3).
   - fetch 127.0.0.1 (N2) và bước choDo vẫn qua.
4. K1: lỗi 2 và lỗi 4. Mình đối chiếu trích dẫn trang_thai "kiem_tra:475-477" với code: chayBaiThat ở dòng 477-478, lệch 1 dòng, không đáng kể.
5. Đường tiền: `git diff 8b78633f^ HEAD -- server client` rỗng.
6. P1: không đụng client/src. Đột biến client dựng lại dist trong bản sao (dot_bien.py:88-91).
8. Đơn giản: phép MT_SACH dò chính nguồn file bằng regex là cách dễ gãy, và nó đã gãy (lỗi 1). Tối thiểu là không viết chữ `chayBaiThat(` trong chú thích hay chuỗi. Ngoài ra không thấy cách gọn hơn rõ rệt mà vẫn trong Phạm vi.

NGHI NGỜ:
- thu_khoa_mt.js không chạy trong npm test, chỉ chạy qua dot_bien.py. Khi phép thay đổi, bài thử của nó có thể lệch mà không ai thấy.
- Chưa chạy lại dot_bien.py (20 đột biến); chỉ đọc mã và bằng chứng.

NGHIỆM THU: 6/7 mục có bằng chứng · mục thiếu: A3 (một phần)
- A1 CÓ: thu_tu_thu 10/10 do mình chạy (G1, N1-N3, A1, B1, R1, R2, K1).
- A2 CÓ: 75/75 do mình chạy. buoc, choSo và LOP_LOI nay có đột biến khoá. Giới hạn lỗi tô đỏ bằng style đã ghi rõ. Riêng dấu "−" chưa được kiểm (lỗi 5).
- A3 MỘT PHẦN: có HTML, dòng tổng, thoát 1 (R1). Phần "máy cát chat POS" đã ghi CHƯA KIỂM thẳng ở ke_hoach.md:54 và trang_thai.md:77-78, nhưng README:19 hướng dẫn cài sai (lỗi 4).
- A4 CÓ: README.md:50-102 và ca K1.
- A5 CÓ: bang_chung_do.txt (65/66/66 s); mình chạy thêm 1 lần, 74 s.
- A6 CÓ: bộ trình duyệt không nằm trong npm test; câu chờ chủ quán ở trang_thai:75.
- A7 CÓ: BV-nut-da-nhan-tien BẮT đúng bước 02 (bang_chung_do.txt); mình không chạy lại.

CHƯA SOÁT ĐƯỢC:
- Chưa chạy trọn `--day-du`. Mình chỉ chạy riêng `node cong_cu/thu_gia_lap.js` (đúng bài mà --day-du gọi ở dòng 1023), và nó đỏ. Chưa chạy `node tu_chay/cong.js chay`.
- Chưa chạy lại dot_bien.py.
- Không chạy được trên máy cát chat POS hay Replit (khác bản Chromium, có Secrets).
- NODE_USE_ENV_PROXY: chưa đo.

BÀI HỌC:
- KHOÁ: (1) Thêm vào thu_khoa_mt.js (hoặc vào npm test) một ca chạy C3f của thu_gia_lap trên nguồn kiem_tra, hoặc đơn giản là một phép "không có `chayBaiThat(` trong chú thích hay chuỗi". (2) Đưa `viec/TU-THU-1/thu_khoa_mt.js` vào chuỗi gọi chayBaiThat của bộ kiểm, để phép MT_SACH luôn có bài thử chạy kèm.
- NGUYÊN TẮC (KHUON_LOI.md): K4: sửa `kiem_tra_truoc_khi_giao.js` thì grep MỌI bài đọc nguồn của nó (`grep -l "kiem_tra_truoc_khi_giao.js" cong_cu tu_chay`) và chạy lại từng bài đó. Chú thích cũng là nguồn mà phép tĩnh quét. K1: mỗi vòng sửa phải chạy lại `--day-du` và `cong.js chay` trước khi viết "xanh". Vòng này bỏ hai bước đó nên lỗi 1 lọt.
```

## Vòng sửa 4 (LUAT_XAY_APP §6.5 — hết 3 vòng soát, lần soát cuối chỉ còn lỗi NHẸ: không tiền / điểm / ví, không lộ thông tin, không ngoài Phạm vi, không file Cấm)
Chỉ đúng các lỗi lần soát 3 nêu + ca thử + đột biến. Không gọi agent soát nữa.
| Lỗi soát 3 | Sửa | Khoá |
|---|---|---|
| 1 chú thích làm C3f (thu_gia_lap) đỏ → `--day-du` / cổng đỏ | chú thích phép MT_SACH viết lại, không còn chữ `chayBaiThat` liền `(` (kể cả có dấu cách — `\s*` của C3f); chuỗi trong hàm thành `'chayBaiThat' + '('` | ĐỎ trước vá: `--day-du` trên 771d24d2 → `✗ … thu_gia_lap.js … C3f … cờ không phải chữ true/false: ?` · PASS 165 · FAIL 1. Sau vá: `node cong_cu/thu_gia_lap.js` 179 đạt · 0 hỏng, C3f ✓. Ca M10 (thu_khoa_mt: nguồn thật không có chữ gọi giả trong chú thích / chuỗi) + VS-mt-chu-thich-goi-gia |
| 2 không chạy `--day-du` / `cong.js chay` sau vòng sửa | chạy cả hai sau vòng sửa 4, ghi số ở Kết quả | — |
| 3 phép MT_SACH chặn oan phép tĩnh / lọt nháy kép, huyền, viec/ | `thieuMtSach` xét theo DÒNG có chữ chayBaiThat; nhận nháy đơn / kép / huyền; thư mục cong_cu · tu_chay · viec; `require` THẬT (không dấu nháy đứng trước trên dòng). Chú thích ghi GIỚI HẠN (dòng không gọi, mảng xuống dòng, hàm phụ, nạp lồng) | M7 (phép tĩnh không chặn) + VS-mt-quet-ca-file · M8 + VS-mt-chi-nhay-don · M9 + VS-mt-bo-viec · M11 (chữ require trong chuỗi không tính — chính thu_khoa_mt.js) + VS-mt-require-trong-chuoi |
| 4 README `npm ci` cài trình duyệt | README: `npm ci` cài thư viện, KHÔNG tải trình duyệt → `npx playwright install chromium`; máy cát chat POS chưa kiểm | — (tài liệu) |
| 5 `soTien` mất dấu "−", ô trống = 0 | `soTien`: U+2212 → `-`, không có chữ số → NaN; 04 mong `-1000` (dòng Giảm hạng Vàng) | 00 bước 3: `soTien('−1.000đ') = -1000`, `soTien('') / ('đ')` NaN + VS-so-tien-bo-dau |
| BÀI HỌC KHOÁ (2) | `chayBaiThat('viec/TU-THU-1/thu_khoa_mt.js')` gắn vào bộ kiểm — phép MT_SACH luôn có bài thử chạy kèm (npm test) | M1 của chính bài (dòng gắn không bị phép báo oan — nhờ M11) |

SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật
`/soat-bao-mat` (bước 8b, phiếu "Soát bảo mật: có") — một agent độc lập chỉ đọc, HEAD 1db65696, diff 8b78633f^..HEAD. Lỗ hổng trước lọc: 0 · sau lọc: 0
(không có lỗ nào → không cần bước 3 lọc báo nhầm). Nguyên văn:

```
## Kết quả soát bảo mật — nhánh `viec/TU-THU-1` (8b78633f^..1db65696)

**Mình không tìm thấy lỗ bảo mật nào đủ chắc chắn để báo, ở mức HIGH hay MEDIUM.**

Mình đã đọc diff của các file sau trong lượt này: `cong_cu/gia_lap/chay.js`, `kiem_tra_truoc_khi_giao.js`, `package.json`. Mình đọc toàn bộ `cong_cu/tu_thu/chay.js`, `ahamove_gia.js`, `ngan_hang_gia.js`, `bao_cao.js`. Ở `gia_lap/chay.js` mình đọc thêm phần chặn chạy trên máy thật (A1, dòng 40–55) và phần kho tạm (A2, dòng 145–176). Mình **chưa đọc** chi tiết các kịch bản `kich_ban/00..09_*.js`, `thu_tu_thu.js` và `viec/TU-THU-1/*`; đây là bài thử và hồ sơ, nằm trong loại trừ.

### Từng điểm được nhờ soát

1. **Chạm dữ liệu hay dịch vụ thật (Turso, Ahamove, ngân hàng, Zalo): không thấy đường nào.**
   - `tu_thu/chay.js` dòng 21 nạp `gia_lap/chay.js`, nên phép A1 chạy trước mọi thứ. Gặp `TURSO_*`, `DATABASE_URL`, `SX_API_*`, `JWT_SECRET`, `POS_SERVICE_API_KEY` hoặc giá trị có chứa tên miền thật thì nó thoát mã 3 (`gia_lap/chay.js` dòng 41–55).
   - `main(moThu)` thay `ketNoiKho.js` bằng bản giả trỏ vào `file:<thuMuc tạm>/kho.db`. `dotenv` cũng bị thay nên `.env` không bao giờ được nạp (dòng 170–176).
   - Biến `AHAMOVE_*`, `SEPAY_*`, `TINGEE_*`, `PAYOS_*`, `KH_JWT_*` và các biến liên quan bị xoá, rồi đặt lại trỏ về máy giả ở 127.0.0.1 (`ahamove_gia.js` dòng 15 và 49–51).
   - Có ba lớp chặn mạng: `fetch` chỉ cho gọi 127.0.0.1 hoặc localhost; tra tên miền (`dns.lookup`) chỉ trả localhost; trình duyệt đi qua một proxy chết, mọi trang đều chặn yêu cầu ra ngoài (`tu_thu/chay.js` dòng 26–37, 76, 85).
   - Lệnh `UPDATE pos_users SET password` (dòng 66) chỉ chạy trên kho tạm.

2. **Lộ khoá hay bí mật: không.**
   - Khoá webhook SePay là số ngẫu nhiên tạo mỗi lần chạy, không in ra (`ngan_hang_gia.js` dòng 10).
   - Mật khẩu `tu_thu_1357` và PIN `9753` chỉ dùng cho kho tạm, không phải bí mật của máy thật.
   - A1 chỉ in tên biến, không in giá trị.

3. **Ghi hoặc xoá file ngoài ý muốn qua `--ra`: an toàn.**
   - `datThuMucBaoCao` (dòng 47–55) chỉ xoá khi thư mục rỗng hoặc có dấu `.tu_thu_bao_cao`, ngược lại thì từ chối. `--ra` là cờ dòng lệnh, nên được coi là tin cậy.
   - Kho tạm `tu_thu_` do `mkdtempSync` tạo và tự xoá khi thoát.

4. **Điểm ghép `main({ thuMuc })` khi bị nạp: không mở lỗ nào.**
   - Khi bị `require`, file chỉ trao ra `main`, không tự chạy gì (dòng 285–288). A1 vẫn chạy lúc nạp.
   - `thuMuc` do người gọi truyền vào; trong mã chỉ có `tu_thu/chay.js` gọi, với thư mục tạm. Phía `server/` không nạp file này.

5. **Báo cáo HTML: an toàn.** `bao_cao.js` thoát ký tự đặc biệt cho tên kịch bản, tên bước và lý do. Đường dẫn ảnh do công cụ tự tạo.

6. **Phép mới trong `kiem_tra_truoc_khi_giao.js` (`thieuMtSach`): không có rủi ro bảo mật.** Phép này chỉ thêm kiểm tra, chỉ đọc file trong kho; không có `eval`, không gọi lệnh hệ thống.

### Không xếp thành lỗi
- Chặn mạng không bắt được kết nối viết thẳng địa chỉ IP qua `http`/`net`. Đây là thiếu một lớp gia cố, không có đường khai thác cụ thể: mọi đích ngoài đều đã được A1 hoặc việc xoá và đặt lại biến môi trường xử lý.
- `playwright` thêm vào `devDependencies` với phiên bản ghim cứng.

**Kết luận:** không có lỗ nào đạt ngưỡng tin cậy ≥ 0,8.
```
Ghi thêm (phiên chính): `viec/TU-THU-1/thu_khoa_mt.js` dùng `new Function` trên đoạn cắt từ kiem_tra_truoc_khi_giao.js của CHÍNH kho (cùng cách
cong_cu/thu_gia_lap.js cắt chayBaiThat) — không nhận đầu vào ngoài; là bài thử (loại trừ 11).

SOÁT BẢO MẬT: ĐẠT

## Bài học
Nguồn: lỗi 3 vòng soát (nguyên văn ở trên), nhật ký người gác (`.tu_chay_nhat_ky.jsonl`, các lần chặn có mã), đột biến LẠC, lệnh phải làm lại.

**KHOÁ (đã làm, trong Phạm vi — mỗi cái có ca đỏ trước / đột biến):**
1. Phép MT_SACH `thieuMtSach` trong `kiem_tra_truoc_khi_giao.js` + bài `viec/TU-THU-1/thu_khoa_mt.js` chạy kèm `npm test` — bài nạp gia_lap /
   tu_thu chạy với môi trường máy (Replit có Secrets) làm npm test đỏ oan (soát 1 lỗi 2), quét nửa vời (soát 2 lỗi 5, soát 3 lỗi 3). 11 ca, 9 đột biến.
2. M10: nguồn bộ kiểm không có chữ gọi chạy bài giả trong chú thích / chuỗi — chú thích làm C3f của thu_gia_lap đỏ, cổng đỏ (soát 3 lỗi 1).
3. Kịch bản 00 bước 3 thử CHÍNH bộ công cụ (`buoc` tự kiểm đỏ, `choDo`, `choSo` cả số, `soTien` giữ dấu − / ô trống NaN) — hàm dùng chung
   mới không có đột biến thì SỐNG (soát 2 lỗi 1–2, soát 3 lỗi 5). 5 đột biến.
4. Ca R2 + BV-ra-xoa-thang: `--ra` vào thư mục có file lạ phải TỪ CHỐI (soát 1 lỗi 1 — `--ra .` từng xoá được gốc kho).

**KHOÁ — đề xuất ngoài Phạm vi (máy không làm):**
5. `cong_cu/thu_gia_lap.js` C3f: bỏ qua chú thích khi đếm lời gọi `chayBaiThat` (ca đỏ: chú thích `// chayBaiThat('x', y` trong nguồn giả phải
   không thành "lệch"). Hôm nay chặn bằng M10 phía TU-THU-1; sửa gốc thì M10 thành thừa.
6. Cổng `tu_chay/cong.js`: đòi `--day-du` ĐẠT trên commit cuối đổi `kiem_tra_truoc_khi_giao.js` (đọc số từ `trang_thai.md` + so SHA như A19) —
   ca đỏ: vòng sửa 2 ghi "xanh" chỉ với npm test trong khi --day-du đỏ (soát 3 lỗi 2).

**NGUYÊN TẮC (đề xuất thêm vào KHUON_LOI.md — ngoài Phạm vi, chat soát duyệt):**
7. K4 — Sửa `kiem_tra_truoc_khi_giao.js` → grep MỌI bài ĐỌC NGUỒN nó (`grep -l "kiem_tra_truoc_khi_giao.js" cong_cu tu_chay`) và chạy lại từng
   bài; chú thích cũng là nguồn mà phép tĩnh quét. Đã gây: TU-THU-1 vòng sửa 2 tránh C3 (cắt chayBaiThat) nhưng vấp C3f (đếm lời gọi trong chú thích).
8. K4 — "Mọi lớp lỗi / mọi chỗ" phải grep theo HÀNH VI (class lỗi, `alert-danger`, style đỏ), không theo một mẫu tên; viết chữ "mọi" thì kèm lệnh
   grep đã chạy và GIỚI HẠN. Đã gây: `khongDo` mù `.kho-loi` (soát 1), rồi mù `.login-error` / `.alert-danger` (soát 2).
9. K3 — Vá lỗi soát bằng một HÀM DÙNG CHUNG mới (vd `choSo`, tự kiểm trong `buoc`) → chính hàm đó phải có đột biến "vô hiệu / luôn qua";
   phủ các chỗ gọi chưa đủ. Đã gây: vòng sửa 1 chỉ đột biến hằng `LOP_LOI`, soát 2 gỡ hẳn dòng tự kiểm vẫn 74/74.
   (Lời dặn K1 "chạy --day-du / cong.js chay rồi mới viết xanh" ĐÃ có ở bổ sung 11.11 — lần này vẫn sót → chuyển thành KHOÁ 6, đề xuất bỏ lời dặn khi KHOÁ 6 xong.)

**BỎ (một lần):**
10. Mẫu dò đột biến sinh bằng `repr()` thừa dấu `\` → LẠC (dot_bien tự báo LẠC, không lọt; sửa mẫu, chạy lại riêng: BẮT).
11. Ghi file tạm ra ngoài thư mục nháp (G0-NGOAI) — gõ sai đường dẫn một lần.
12. Người gác chặn `$'…'` / `\"` trong heredoc Python (B-PHANTICH), `while` (B-CHUONGTRINH), `cd` giữa lệnh (B-CD-VITRI), cụm bí mật trong lệnh
    (B-BIMAT-CHU) — luật đã có, đã làm theo: viết script Python vào nháp rồi chạy, sửa file có cụm bí mật bằng Edit / commit trước khi chạy.

**Dọn:** không đề xuất xoá lời dặn nào khác. KHUON_LOI.md / CLAUDE.md máy không sửa.

## Kết quả cuối (sau vòng sửa 4)
- `npm test`: PASS 163 · FAIL 0 · CẢNH BÁO 1 (có `thu_tu_thu.js`, `thu_khoa_mt.js`, phép MT_SACH).
- `node kiem_tra_truoc_khi_giao.js --day-du`: PASS 167 · FAIL 0 · CẢNH BÁO 1 (có `thu_gia_lap.js` 74,0 s — C3f ✓). Trước vá (771d24d2): PASS 165 · FAIL 1 (C3f).
- Bộ tự thử 3 lần: 75 / 75 · 65 · 67 · 68 s. Đột biến: TỔNG 26 · BẮT 26 (một tên chạy lại riêng sau sửa mẫu dò — ghi ở bang_chung_do.txt).
- `node tu_chay/cong.js chay . 8b78633f^ HEAD viec/TU-THU-1` (HEAD 520b72f0, cây sạch):
✓ CỔNG CHẠY ĐẠT

## Báo cáo 7 mục
Lời thường: máy đã dựng xong bộ tự thử POS bằng trình duyệt thật — bật máy chủ trên kho tạm, bấm 10 kịch bản (đăng nhập, bán hàng tiền mặt /
chuyển khoản giả, khách, đơn hàng, kho, giao Ahamove giả, cài đặt, màn khách) ở khung máy tính và điện thoại, chụp ảnh từng bước, ra báo cáo
HTML. Cả bộ 75 / 75 bước xanh trong ~1 phút, 3 lần liền; 26 lần cố ý làm hỏng đều bị bắt. Bạn cần: (1) xác nhận A6 — `npm test` có gắn bài
KHUNG không trình duyệt (~2 s) không; (2) chat POS báo App KH điểm ghép mới `main({ thuMuc })` của gia_lap; (3) khi rảnh thử lệnh một dòng
`node cong_cu/tu_thu/chay.js` trên máy cát chat POS (máy này không kiểm được).

```
VIỆC:        TU-THU-1 — bộ tự thử POS như người (Node + Playwright, kho tạm, ảnh từng bước, báo cáo HTML)
ĐÃ SỬA:      cong_cu/gia_lap/chay.js — THÊM main({ thuMuc }) (xuất khi require; phần an toàn A1/A2 không đổi)
             cong_cu/tu_thu/chay.js — bộ chạy: khoá fetch + dns (chỉ 127.0.0.1/localhost), trình duyệt qua proxy chết + route(), --ra không xoá thư
               mục lạ, mỗi bước tự kiểm không đỏ (LOP_LOI), choSo so cả số, soTien giữ dấu −, báo cáo HTML, thoát 0/1/2/3
             cong_cu/tu_thu/{ahamove_gia, ngan_hang_gia, bao_cao}.js — Ahamove giả, ngân hàng SePay giả (chữ ký thật), báo cáo
             cong_cu/tu_thu/kich_ban/00..09_*.js — 10 kịch bản (A2), số trên màn neo đúng vùng + so máy chủ, đơn mới neo id > trước
             cong_cu/tu_thu/thu_tu_thu.js (10 ca) · README.md · package.json / package-lock.json (playwright devDependency)
             kiem_tra_truoc_khi_giao.js — chạy bài khung + thu_khoa_mt.js; phép MT_SACH (hàm thieuMtSach giữa hai mốc MT-SACH-KHOA)
             viec/TU-THU-1/{dot_bien.py (26 đột biến), thu_khoa_mt.js (11 ca), bang_chung_do.txt, ke_hoach.md, trang_thai.md}
BÀI THỬ:     thu_tu_thu.js: gốc 0/10 → HEAD 10/10 · thu_khoa_mt.js: gốc 1/11 (M10 xanh đúng: gốc chưa có chú thích hỏng; đỏ của M10 = --day-du
             771d24d2 FAIL C3f + đột biến) → HEAD 11/11 · bộ trình duyệt: không có trên gốc; mỗi khoá an toàn / phép công cụ một đột biến — 26/26 BẮT,
             đối chứng 75/75 · 10/10 · 11/11 · A7: BV-nut-da-nhan-tien ĐỎ đúng bước "02 · Đã nhận tiền"
ĐÃ RÀ K4:    grep "ORDER BY id DESC LIMIT 1" kich_ban → 8 chỗ: 6 đơn neo id > trước (02, 03 ×2, 04 ×2, 07); 06 phiếu PX đã đếm số phiếu tăng đúng 1 trước; 09 phiên QR vừa hiện trên màn (không phải đơn — cùng cách t.tienVe) · grep "hasText: '…đ'"
             kich_ban → 0 · grep className "-loi|login-error|alert-danger" client/src → 9 lớp, đủ trong LOP_LOI; lỗi tô đỏ bằng style không lớp: GHI GIỚI
             HẠN · grep "chayBaiThat\s*(" kiem_tra → mọi chỗ là lời gọi thật (M10) · bài đọc nguồn kiem_tra: thu_gia_lap (C3, C3f) chạy lại 179/0
CHƯA KIỂM:   A3 trên máy cát chat POS (chỉ có Chrome + Python Playwright; cần `npx playwright install chromium` hoặc executablePath) và Replit ·
             địa chỉ IP viết thẳng qua http/net không qua khoá dns (server/ hôm nay chỉ dùng fetch — đã khoá) · NODE_USE_ENV_PROXY chưa đo (người gác
             chặn đọc biến môi trường) · lỗi tô đỏ bằng style không lớp riêng không được phép "không đỏ" thấy · khongDo chỉ nhìn cuối bước, lỗi về
             muộn dựa vào số máy chủ · Ctrl+C có thể để lại kho tạm · A6 chờ chủ quán xác nhận
GIT:         520b72f0 TU-THU-1: bài học (KHOÁ 4 đã làm, 2 đề xuất · NGUYÊN TẮC 3 · BỎ 3)
             5ba35c8f TU-THU-1: soát bảo mật — 0 lỗ trước / sau lọc, ĐẠT
BÀI HỌC:     KHOÁ 6 (4 đã làm · 2 đề xuất ngoài Phạm vi) · NGUYÊN TẮC 3 · BỎ 3 — chi tiết ở ## Bài học
```

Nghiệm thu — đếm từng mục:
- A1 CÓ — gia_lap `main({ thuMuc })` (ca G1), khoá fetch / dns (N1–N3), Ahamove / ngân hàng giả (A1, A2, B1); playwright ở devDependencies (package.json).
- A2 CÓ — 10 kịch bản đủ màn phiếu (ca K1), hai khung 390 / 1280 px, ảnh mỗi bước, tự kiểm không đỏ + số so máy chủ; 75 / 75.
- A3 MỘT PHẦN — HTML + "ĐẠT x / y" + thoát ≠ 0 (R1, R2, đột biến BV-thoat-html-ly-do); lệnh một dòng; máy cát chat POS CHƯA KIỂM (trên).
- A4 CÓ — README.md (thêm kịch bản, bộ công cụ t, quy tắc neo) + ca K1.
- A5 CÓ — 3 lần 75 / 75 (65 · 67 · 68 s ≤ 15 phút), không đỏ thất thường.
- A6 CÓ — bộ trình duyệt không trong npm test / cổng; đề xuất gắn sau ở Phát hiện; bài khung trong npm test chờ chủ quán xác nhận.
- A7 CÓ — BV-nut-da-nhan-tien ĐỎ đúng bước, đối chứng xanh.

HEAD ĐÃ KIỂM: 520b72f0

## Chat bàn 46 soát lần cuối (05.12.2026 23:05)
- Ghép main + GIAO-MA-1 + VI-QUA-2. `node cong_cu/tu_thu/chay.js` trên máy chat: lần 1 ĐẠT 73/74 — kịch bản 03 kẹt vì DOI-DIEM-1 (#146, gộp sau khi nhánh tách) thêm bước PIN khách khi đổi quà ở quầy; chat thêm bước PIN vào kịch bản → **ĐẠT 75/75 bước (67 s)**.
- Phát hiện cho việc sau: bàn phím PIN đổi quà ở quầy có nút "Bỏ trừ tài khoản" (chữ của màn trả bằng tài khoản) — nên là "Thôi".
HEAD ĐÃ KIỂM: ef19056b
