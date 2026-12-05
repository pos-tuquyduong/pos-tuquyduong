# P17 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/P17` · cây sạch · `git fetch origin viec/P17` → HEAD `eacfe98` = FETCH_HEAD `eacfe98` (bằng nhau, không kéo).
- Chủ quán nhắn giữa phiên "git pull rồi đọc lại phieu.md": fetch lại → vẫn `eacfe98` = `eacfe98`. Phiếu đã đọc là bản có mục "Máy in"
  (`eacfe98`) và B4b "In lại bất kỳ lúc nào" (`4460294`).
- `git log --oneline -3`:
  - eacfe98 PHIEU: P17 — ghi mau may in se mua (XP-Q80BS + Q361U USB+LAN, ve T6 04), ke hoach khong cho may — chu quan 03.12 15:11 — chat ban 45
  - 4460294 PHIEU: P17 — them B4b in lai bat ky don (in loi / in sai / ket / het giay), nhan vien tu thao tac — chu quan 03.12 15:04 — chat ban 45
  - f26c54e PHIEU: P17 — tram in Windows: in thang bill + tem, hang doi, tam dung in don App (Opus, cho duyet ke hoach) — chu quan duyet mau 03.12 14:40 — chat ban 45

- Kho mở ở dạng nông (`is-shallow-repository` = true): bộ kiểm báo đỏ ở thu_BH2 (`bad revision cbbb809`), thu_SAOLUUDEM1, thu_NDAPI1 vì thiếu
  lịch sử commit — không do file của P17. Đã `git fetch -q --unshallow origin viec/P17` (chỉ tải thêm lịch sử, không đổi file), HEAD vẫn `eacfe98`.

## Bước 3 — kế hoạch (đã duyệt)
Kế hoạch `ke_hoach.md` @4345c5d3. Chủ quán duyệt ở 2da0368a: "Duyệt ke_hoach.md @4345c5d3 đúng như viết" — Câu 1 CÓ (hai máy in cắm
dây mạng cùng modem), Câu 2 CÓ (node.exe tải từ nodejs.org + kiểm mã băm, dùng Edge có sẵn, không thư viện mới), Câu 3 CÓ (tem + phiếu in lại
có "IN LẠI · LẦN n"), Câu 4 CÓ (không sửa bản mẫu, ai bán hàng cũng tạm dừng được đơn App), Câu 5 CHẤP NHẬN ~980 dòng.

## Phiên 03.12 — lệnh "P17 tiep": viết code theo kế hoạch đã duyệt
Commit theo thứ tự: 100361a1 (thu_P17 — bài thử trước) · 8c710283 (máy chủ: bước 059, hàng đợi, khoá trạm, cửa /api/pos/in) · a152fc48 + 47538904 (trạm
tram_in/ + thu_tram) · c2a9e74d (quầy + dist) · 1caea62f (C6 siết) · 7f4477d1 (đột biến).

Cách làm chính (đọc code trong lượt này):
- Máy chủ: `server/utils/hangDoiIn.js` (hàng đợi, thứ tự B1, App lười theo lượt hỏi, quá giờ → LỖI, in lại lần n), `server/utils/khoaTramIn.js`
  (khoá `tram_…`, chỉ giữ SHA-256, đếm lần SAI theo IP), `server/routes/in.js` (3 loại xác thực), `server/utils/soHoaDonIn.js` (số hoá đơn +
  nhật ký in tách từ settings.js — trạm in xong bill ghi ĐÚNG MỘT dòng như đường trình duyệt).
- Quầy: `InvoicePrint.jsx` hỏi `/in/tom-tat` — bật trạm → bấm In gửi lệnh rồi dừng; chưa bật / hỏi lỗi / `epTrinhDuyet` → in qua trình
  duyệt như cũ (Cấm bỏ — giữ nguyên). In lại: chọn từng ly để in tem (B4b). Mẫu bill tách thành `taiLieuBill()` dùng chung — chữ mẫu KHÔNG đổi.
  `ThanhTramIn.jsx` trong `Layout.jsx` (đỏ / vàng mọi màn + tiếng `in_loi`). Màn `/tram-in` (lệnh, In lại, In bằng máy này, tạm dừng đơn App,
  phần chủ quán). Trang `/tram-in/ve` ngoài đăng nhập, không gọi máy chủ.
- Trạm (`tram_in/`): node.exe chính hãng + Edge có sẵn chạy ẩn qua ống (không mở cổng). Trạm mở `/tram-in/ve`, bơm lệnh, chụp từng tờ, trang
  đổi ra ảnh 1-bit → ESC/POS `GS v 0` + cắt mỗi liên (bill) / TSPL `BITMAP` (tem). Hỏi trạng thái máy mỗi vòng (DLE EOT / ESC !?), báo POS
  ≤ 15 giây. In xong hỏi lại máy: hết giấy giữa chừng → báo LỖI, không tự in lại.
- Xem tận mắt tờ trạm vẽ (Chromium máy mây thay Edge): bill 2 liên "IN LẠI · LẦN 2", tem 40×30, phiếu pha chế — đúng mẫu đường trình duyệt.

Bài cũ phải sửa (bài sửa THƯỜNG — bản gốc chạy trên code mới đỏ, §6 mục 9): `thu_AMTHANH1` E2 (danh sách trắng việc thêm `in_loi`, vẫn so
BẰNG), `thu_NDAPI1` A2 (chú thích dặn ghi số dòng thêm: 25 → 26, một dòng gắn `/api/pos/in`). Bằng chứng: `bang_chung_do.txt`.

Kiểm: `npm test` PASS 162 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có từ trước: packages.js:196 GET có ghi). `--day-du` PASS 166 · FAIL 0 · CẢNH BÁO 1.
Cùng khuôn cảnh báo đó: `GET /in/tom-tat` và `GET /in/lenh` cũng ghi (qua hàm phụ, phép quét không thấy — K4 TU-CHAY-6) → đã ghi
`// GET-ghi:` + lý do ngay trên route (hàng đợi tính lười theo lượt hỏi; mọi câu ghi có điều kiện, gọi lặp không nhân đôi — B8 canh).

## Đột biến (lần 1–2, 03.12)
- Lần 1 (`python3 viec/P17/dot_bien.py`): đối chứng thu_P17 70 · 0, thu_tram 27 · 0 xanh → 44/46 bắt. SỐNG `VS-NHAN-KHONG-KIEM-CHANGES` (B8b đua
  không tất định) → thêm C9 khoá tĩnh câu nhận có điều kiện + kiểm changes. LẠC `BV-CAT-TUNG-LIEN` (neo cắt nửa dòng → bài sập) → sửa neo.
- Khi xem tiến trình: thấy trình duyệt mồ côi → nghi trạm tắt để sót trình duyệt. Thêm E9 (tắt trạm → trình duyệt tắt theo), E10 (giết thẳng
  trạm → trình duyệt tự thoát) — cả hai xanh; thử "hồ sơ riêng mỗi lần mở" không dựng được ca đỏ → bỏ (154aa178).
- Lần 2: 46/47 bắt. SỐNG `BV-TAT-THEO` (bỏ lệnh tắt trình duyệt khi thoát mà E9 vẫn xanh) = lệnh đó THỪA, trình duyệt tự thoát khi ống điều
  khiển đóng → bỏ lệnh + bỏ đột biến (f52d17a3). Bảng cuối: xem mục đột biến sau vòng sửa.

## Soát độc lập lần 1 (/ra-soat, 03.12) — báo cáo nguyên văn
KHÔNG ĐẠT

Tóm tắt: các bài thử máy đang có đều xanh: thu_P17 71/0, thu_tram 29/0, `--day-du` PASS 166 · FAIL 0 · CẢNH BÁO 1, dist khớp src. Phần lõi chạy đúng: hàng đợi, khoá trạm, thứ tự in, không tự in lại, mỗi bill in qua trạm ghi đúng một dòng nhật ký. Tìm được 6 lỗi hành vi nằm ngoài vùng bài thử phủ: 3 lỗi chạm luật 4 / luật 5 của bản mẫu và lời phiếu B2; 1 lỗi in lại đơn App cũ; 2 lỗi đường song song. Hồ sơ còn thiếu bằng chứng của bước C3.

LỖI TÌM ĐƯỢC:
1. server/utils/hangDoiIn.js:156 (inLaiLenh đổi lệnh lỗi thành `bo` ngay khi bấm) + :182-183 (tomTat chỉ đếm lệnh `loi`) + client/src/utils/tramIn.js:8-17 (thanh không đọc `tt.may`).
   - Thanh đỏ và tiếng báo TẮT ngay lúc bấm "In lại", không đợi in lại xong. Phiếu B2 viết "tới khi in lại xong".
   - Gặp đúng trường hợp hết giấy (bấm In lại mà chưa lắp giấy): tramNhan :122 chỉ trao lệnh cho máy `san_sang`, nên lệnh mới nằm `cho` mãi. Trạm vẫn sống nên thanh im hoàn toàn, quầy tưởng đã in.
   - Cùng khuôn: máy chưa nhập địa chỉ (hiện `mat_ket_noi`) hoặc máy tem hết giấy trước khi in → mọi lệnh của máy đó chờ im lặng. Trạng thái máy chỉ hiện ở màn Trạm in (index.jsx:95-97). Lỗi A3 ("báo về POS") / B2 chỉ được nửa đường.
   - Bài thử không có ca "máy het_giay → hiện ở tom-tat", dù kế hoạch §4 dòng A3 đã hứa. — K4 / K3
2. client/src/pages/TramIn/index.jsx:53-58 + :133-134 ("In bằng máy này"):
   - (a) Gọi inTay(order) đánh dấu MỌI lệnh `cho` của đơn thành `in_tay` TRƯỚC khi mở hộp in. Người dùng đóng hộp in, hoặc `ordersApi.get` lỗi sau khi inTay đã chạy → lệnh không in mà trạm cũng không in. Trái luật 5 bản mẫu "lệnh in không bao giờ mất".
   - (b) Mở InvoicePrint không truyền `inLai` và không giới hạn loại tờ. Lệnh chờ là bản in lại (tem ly 2, hoặc bill đã `da_in`) thì máy quầy in lại cả bộ mà KHÔNG có dòng "IN LẠI · LẦN n". Trái luật 4. — K4 / K5
3. server/utils/hangDoiIn.js:38-41 (đếm `lan` riêng theo từng (đơn, loại, to_so)) + client/src/pages/TramIn/VeTrang.jsx:44:
   - In lại tem riêng một ly lần đầu qua trạm in ra "IN LẠI · LẦN 1", dù đó là tờ thứ hai của tem đó. Bài thử khoá luôn hành vi sai này (thu_P17 B14b "lan = 1").
   - Đường trình duyệt dùng con số khác: lanInLai = max(2, số lần in BILL + 1) (InvoicePrint.jsx:184). Tem / phiếu in lại riêng qua trình duyệt nhiều lần không ghi nhật ký, nên số n đứng yên.
   - Hai đường đếm "LẦN n" lệch nhau: trình duyệt in lại lần đầu là LẦN 2, trạm là LẦN 1; số có thể trùng hoặc lùi. Trái luật 4. — K4
4. server/utils/khoaTramIn.js:176-178 (`bat_tu = COALESCE(cũ, mới)`) + :183 (thu hồi giữ bat_tu) + hangDoiIn.js:73-76:
   - Thu hồi khoá rồi tạo khoá mới → mọi đơn App trả trong thời gian khoá bị thu hồi (đã phục vụ, có thể đã in tay qua trình duyệt) đều vào hàng và in lại bill + tem + phiếu pha chế. Pha chế có thể làm ly thừa.
   - themDonApp chỉ kiểm "chưa có dòng pos_lenh_in", không kiểm pos_invoice_logs.
   - Phụ: LIMIT 20 (:76) có thể bị 20 đơn không sinh lệnh chiếm chỗ mãi (khi mọi loại tờ bị tắt). — K5 / K4
5. client/src/pages/TramIn/VeTrang.jsx:39-41: bill qua trạm bỏ qua cài đặt số bản bill (docBoIn `bill.ban`, 1–3). Đường trình duyệt in `ban` × số liên (InvoicePrint.jsx:358-363), nên hai đường in ra số tờ khác nhau. Trái câu "vẽ bằng ĐÚNG mẫu" ở VeTrang.jsx:7. — K4
6. server/utils/hangDoiIn.js:159 (inLaiLenh chép `nguon: l.nguon`): đang "Tạm dừng in đơn App", nhân viên bấm "In lại" lệnh lỗi của một đơn App thì bị giữ lại. Cùng việc đó làm từ Lịch sử đơn (quayGuiIn, nguồn `quay`) lại in ngay. Hai đường cho kết quả khác nhau. — K5 (nhẹ)

NGHI NGỜ:
- hangDoiIn.js:139-145: đổi `da_in` và ghiLogHoaDon không nằm trong cùng một giao dịch. Ghi nhật ký lỗi → lệnh đã `da_in` mà không có nhật ký, so_lan_in thiếu một.
- Số hoá đơn tính bằng COUNT (soHoaDonIn.js:205): trạm thêm một luồng ghi đồng thời với trình duyệt, có thể cấp trùng số. Lỗi đua này có từ trước P17, nay dễ xảy ra hơn.
- tram_in.js:90: báo `/may/xong` chỉ thử MỘT lần. Mạng chập → sau 120 s lệnh thành lỗi MAT_KET_NOI dù đã in ra giấy → nhân viên in lại thành bản trùng. Gọi lại vài lần là an toàn vì câu ghi có điều kiện `dang_in`.
- InvoicePrint.jsx:384: guiTram lỗi thì bảo nhân viên "vào Trạm in bấm In bằng máy này", nhưng lệnh chưa vào hàng nên màn Trạm in không có đơn đó. Không có đường quay về in qua trình duyệt ngay trong hộp in.
- Tạo khoá là quầy chuyển sang trạm ngay (`bat` = có khoá), kể cả khi trạm chưa từng kết nối. Lúc chưa cài xong, mọi lần bấm In chỉ nằm chờ.
- Thu hồi khoá: lệnh `cho` / `loi` còn lại không hiện với nhân viên thường. tomTat trả `bat:false` (hangDoiIn.js:179), màn Trạm in chỉ ghi "chưa bật" (index.jsx:83-85).
- Phần quầy chỉ có phép tĩnh dò chuỗi (thu_P17 C4–C7). Dữ liệu guiTram gửi đi (in_lai, so_lien, danh sách tem) không có phép hành vi: ví dụ đột biến `in_lai: false` sẽ SỐNG. — K3

K3: Bài thử đỏ trên gốc là thật (bang_chung_do.txt: thu_P17 1 đạt / 26 hỏng, thu_tram sập). Nhưng phần lớn đỏ vì cửa trả 404, nên giá trị thật nằm ở 47 đột biến trong dot_bien.py. Kết quả chạy đột biến và đối chứng CHƯA được ghi ở đâu: trang_thai.md không có bảng hay số "x/47 bị bắt".

K4 (đã rà, số chỗ):
- 4 nơi mở InvoicePrint: ManKetThuc, Orders.jsx:1205, TramIn index:133 (lỗi số 2), còn lại là chính file đó. GiaoHang vẫn in qua trình duyệt như kế hoạch nói, nhưng trang_thai chưa ghi.
- 2 đường ghi nhật ký / số hoá đơn đã dồn về soHoaDonIn.js: settings.js:298 và :319, hangDoiIn.js:144.
- 12 cửa /api/pos/in, xác thực đúng loại: 2 cửa trạm, 5 cửa nhân viên, 5 cửa chủ quán (bo-cai không cần PIN, chấp nhận được), 1 cửa công khai /tep. Cửa /tep lọc theo danh sách trắng ở in.js:70, không đi ngược thư mục được.
- Bảo mật: khoá trạm chỉ mở /may/* (bài thử A6). /tram-in/ve không gọi máy chủ (C7). du_lieu chỉ gồm khoá invoice_/store_ (B18). Không thấy lộ giá vốn.

K5: Luồng hợp lệ đã xét: chưa bật trạm, không hỏi được trạm (InvoicePrint :200-202 rơi về trình duyệt), tự mở in sau thanh toán (:419 chờ biết trạm), in lại từ Lịch sử đơn, đơn huỷ / hoàn (dungBoIn bỏ tem + phiếu khi vẽ). Không thấy luồng nào bị chặn oan, trừ lỗi số 6 và phần nghi ngờ về lúc mới tạo khoá.

Đường tiền: không có trường tiền mới. Số hoá đơn không nhân đôi trong một lệnh, vì câu ghi có điều kiện và kiểm changes (hangDoiIn.js:139-141, B4c).

P1: client/src và client/dist cùng commit c2a9e74d; `--day-du` báo "dist đã commit KHỚP với src hiện tại".

K1:
- trang_thai.md ghi "npm test PASS 162"; mình chạy `--day-du` ra PASS 166, khớp với dòng `--day-du` của trang_thai.
- Chú thích ở 059_tram_in.js:228 thiếu hai bước `cho → bo` (DON_DA_XOA) và `da_in / in_tay → in lại`.
- Chú thích VeTrang.jsx:7-8 nói "đúng mẫu" là sai với lỗi số 5.

NGHIỆM THU: 7/13 mục có bằng chứng đủ · mục thiếu hoặc chưa đạt: A3, B2, B3, B4b, C1, C3
- A1: CÓ (bài thử A0–A7b, T3, T5). Phần cài trên Windows và biểu tượng khay → chủ quán thử tay C4.
- A2: CÓ (bài thử M1–M3, E3, E5). In ra giấy thật, dao cắt thật → CHƯA KIỂM.
- A3: THIẾU. Có nhịp báo (T2, E6) nhưng trạng thái máy không lên thanh, không có ca tom-tat (lỗi số 1).
- B1: CÓ (B5, B5b, B7, B8, B8b).
- B2: CHƯA ĐẠT. Thanh đỏ tắt khi bấm In lại chứ không phải khi in lại xong (lỗi số 1).
- B3: CHƯA ĐẠT. Có B12, B13, nhưng "In bằng máy này" có thể làm mất lệnh và in thiếu dòng IN LẠI (lỗi số 2).
- B4: CÓ (B15–B15d).
- B4b: CHƯA ĐẠT. LẦN n sai với tem từng ly (lỗi số 3).
- B5: CÓ (B0, B1, B16), nhưng trạm không theo số bản bill (lỗi số 5).
- C1: THIẾU bằng chứng nửa sau: thu_P16 và bản mẫu 186 đạt không thấy ghi kết quả chạy.
- C2: CÓ (thu_tram 29/0).
- C3: THIẾU: kết quả đột biến, `cong.js chay`, /soat-bao-mat.
- C4: chỉ chủ quán thử tay được.

ĐƠN GIẢN:
- (a) Bỏ cờ `in_tay` đánh dấu trước, cho đường in trình duyệt ghi nhận lệnh khi thật sự bấm In; hoặc ít nhất truyền `inLai` và đúng loại tờ của lệnh vào InvoicePrint.
- (b) Một bộ đếm "LẦN n" duy nhất cho mọi tờ, đặt ở máy chủ, thay cho hai công thức đang có (hangDoiIn.js:38 và InvoicePrint.jsx:184).
- (c) Bỏ `nguon` khi in lại, hoặc luôn ghi `quay`, để hết điểm lệch của lỗi số 6.
- (d) thanhTram chỉ cần thêm một vế: có lệnh chờ của máy không sẵn sàng thì hiện vàng.
- (e) Cờ `--khong-hop-cat` (chỉ dùng cho bài thử) đang nằm trong chương trình trạm thật (tram_in.js:22).

CHƯA SOÁT ĐƯỢC:
- Không chạy được dot_bien.py, thu_P16, bản mẫu chay_thu.sh, cong.js (ngoài phạm vi lệnh được phép).
- Byte trạng thái thật của XP-Q80BS / Q361U, bit đảo TSPL (may_in.js:128 tự ghi "CHƯA thử").
- Edge thật trên Windows, khay.ps1, DPAPI, bộ cài .cmd.
- Hành vi trên Turso thật khi các lượt hỏi chạy đua.

BÀI HỌC:
- KHOÁ: mọi đường in lại (trạm, trình duyệt, "In bằng máy này") phải qua MỘT hàm tính "LẦN n", kèm bài thử so con số giữa các đường.
- KHOÁ: thanh báo lỗi in chỉ tắt khi lệnh thay thế đã `da_in`, không tắt lúc bấm.
- NGUYÊN TẮC: "đánh dấu trước, làm sau" trên dữ liệu không bao giờ được mất → phải có đường hoàn lại khi bước sau không xảy ra.
- NGUYÊN TẮC: khoá / tính năng bật lại sau khi thu hồi thì tính lại mốc bắt đầu, không nối tiếp mốc cũ.

## Vòng sửa 1 (03.12) — sửa 6 lỗi + 5 nghi ngờ của soát lần 1
Bài thử viết TRƯỚC (0a6faa2a, 14aade30) → chạy trên bản trước vòng sửa e4fffda7: thu_P17 73 đạt · 19 hỏng, thu_tram 29 · 2 (chi tiết
`bang_chung_do.txt`, mục VÒNG SỬA 1). Sửa ở e2cc6f27, f8651905; thêm ca C13 / B17c / B19e + đột biến ở 03abd6bd. Sau sửa: thu_P17 92 · 0 (có B10f),
thu_tram 31 · 0.
1. Thanh đỏ giữ tới khi in lại xong (B2) — `hangDoiIn.js` inLaiLenh: lệnh lỗi GIỮ `loi`, ghi `xu_ly_boi` bằng câu ghi có điều kiện
   (`xu_ly_boi IS NULL` → bấm lần hai 409); lệnh mới có `thay_cho` (cột mới ở 059 — 059 chưa lên production). `donHang` (một chỗ, chạy trước mọi
   lần đọc hàng) chuyển lệnh lỗi cũ thành `bo` khi lệnh thay KẾT THÚC (in xong / lỗi / in tay / bỏ). Lệnh thay cũng lỗi → nó thành lỗi mới
   chưa ai xử lý → kêu lại. tomTat thêm `so_loi_chua` + `may_chan` (máy không `san_sang` mà còn lệnh chờ của nó — A3); thanh đỏ nói tên máy +
   lỗi + số lệnh; tiếng kêu theo `soBao` = lỗi chưa xử lý + số máy bị chặn. K4: lệnh LỖI của đơn đã xoá cũng `bo` DON_DA_XOA (trước chỉ `cho`
   — thanh đỏ sẽ kẹt mãi) — ca B17c. Màn Trạm in: lỗi đã có người bấm hiện "đang in lại", ẩn nút.
2. "In bằng máy này" (`TramIn/index.jsx`): mở hộp in TRƯỚC với đúng loại tờ đang chờ (`chiLoai`, prop mới của InvoicePrint) và `inLai` khi có
   lệnh in lại; chỉ đánh dấu `in_tay` ở onPrintComplete. Đóng hộp in / tải đơn lỗi → lệnh vẫn chờ trạm. Trạm nhận in trong lúc đó → báo "xem kẻo
   có hai bản".
3. "LẦN n" một công thức: `soLanInLai(hd)` (utils/hoaDon.js) dùng ở dungHoaDon (bill), InvoicePrint (tem / phiếu trình duyệt) và VeTrang (tem /
   phiếu qua trạm). `lan` ở máy chủ chỉ còn là số đếm lệnh của tờ (UNIQUE chống bấm đua), không in ra giấy.
4. Khoá mới sau thu hồi: `bat_tu` đặt lại khi CHƯA có khoá đang dùng (`CASE WHEN ma_bam IS NULL`) — đơn App trả lúc thu hồi không in bù; THAY
   khoá đang dùng giữ mốc cũ (đơn App trả lúc trạm tắt vẫn in — K5, ca B19e). Cài đặt tắt MỌI loại tờ → dời mốc tới bây giờ (không in bù cả loạt
   khi bật lại; cũng hết chuyện LIMIT 20 bị đơn không sinh lệnh chiếm chỗ).
5. VeTrang: bill = các liên × `docBoIn(st).bill.ban` (như inBill trình duyệt) — E11 (2 bản × 2 liên → 4 nhát cắt, vẽ thật trong Chromium).
6. In lại bằng nút → nguồn `quay` (tạm dừng đơn App không giữ, như in lại từ Lịch sử đơn) — B15e.
Nghi ngờ đã xử lý: trạm báo `/may/xong` gọi lại tối đa 4 lần khi mạng / máy chủ lỗi (0, 5xx — câu ghi có điều kiện nên an toàn) — E12;
gửi trạm lỗi → hộp in chuyển sang in qua trình duyệt (`setTram(null)`), bấm In lần nữa là in; thu hồi khoá → tomTat vẫn đếm lệnh còn lại, thanh
vàng chỉ đường "In bằng máy này", màn Trạm in vẫn hiện lệnh (ẩn In lại vì không còn trạm); thân lệnh gửi trạm tách thành hàm thuần
`thanGuiTram` (utils/tramIn.js) có ca D14; chú thích 059 ghi đủ các bước trạng thái; route GET /lenh tính tóm tắt (dọn hàng) TRƯỚC khi lấy danh sách.
Đột biến sau vòng sửa (`python3 viec/P17/dot_bien.py`, 71 đột biến — 26 mới cho vòng này): đối chứng thu_P17 91 · 0, thu_tram 31 · 0 xanh
→ 70/71 bắt. SỐNG `BV-BO-DA-XU-LY` (gỡ dòng chặn lệnh "bo"): lệnh lỗi nay giữ "loi" nên không ca nào còn bấm In lại trên lệnh "bo" — gỡ dòng
thì rơi xuống DANG_CHO_IN (vẫn chặn, sai mã / sai lời). Thêm B10f (136d721e) → chạy riêng `dot_bien.py BV-BO-DA-XU-LY`: đối chứng 92 · 0, BẮT.
Tổng: 71/71 bắt.
Chưa làm (ghi Phát hiện): da_in + nhật ký hoá đơn chưa chung một giao dịch; số hoá đơn bằng COUNT (có từ trước P17).

## Soát độc lập lần 2 (/ra-soat, 03.12, sau vòng sửa 1) — báo cáo nguyên văn
Lần soát 2: KHÔNG ĐẠT. Vòng sửa 1 đã sửa đúng lỗi 1, 4, 5, 6 của lần 1. Lỗi 2 và lỗi 3 mới sửa được một phần, và còn một đường song song mới tìm ra (in lại từ Lịch sử đơn). Có 3 lỗi NẶNG (in trùng / mất lệnh in) và 3 lỗi NHẸ. Các bài thử máy đều xanh: thu_P17 92 đạt · 0 hỏng, thu_tram 31 đạt · 0 hỏng, `--day-du` PASS 166 · FAIL 0 · CẢNH BÁO 1, có dòng "dist đã commit KHỚP với src hiện tại". Mình không sửa file nào.

```
KHÔNG ĐẠT

LỖI TÌM ĐƯỢC:
1. [NẶNG — in trùng / số LẦN n sai] Lỗi 3 lần 1 chỉ sửa được một nửa: cùng một lượt in lại bill + tem qua trạm vẫn ra hai số LẦN khác nhau.
   - server/utils/hangDoiIn.js:134-137 — trạm nhận lệnh theo id tăng dần, nên lệnh bill (id nhỏ hơn) in trước. Bill in xong là tem của cùng đơn được ưu tiên ngay.
   - hangDoiIn.js:140 — dữ liệu vẽ đọc lúc NHẬN lệnh. hangDoiIn.js:153-155 — bill in xong ghi nhật ký, so_lan_in tăng 1 (đếm ở server/routes/hoaDon.js:119).
   - Tem nhận SAU bill → VeTrang.jsx:46 soLanInLai(d.hoa_don) ra s+2, trong khi bill ra s+1 (client/src/utils/hoaDon.js:162).
   - Ví dụ: đơn đã in bill 1 lần, bấm in lại bill + tem từ Lịch sử đơn qua trạm → bill "LẦN 2", tem "LẦN 3". Cũng lượt đó in qua trình duyệt thì cả hai "LẦN 2" (InvoicePrint.jsx:187).
   - Câu trong trang_thai.md "Hai đường (trình duyệt, trạm) nay cùng số — không lệch, không lùi" là sai (K1).
   - Bài thử chỉ khoá chuỗi code (thu_P17 C10 :474, D13 :525 là hàm thuần), không có ca hành vi "một lượt in lại qua trạm, bill và tem cùng n" — K3 / K4.
   - Gọn hơn: chốt n MỘT lần lúc tạo lệnh (quayGuiIn / inLaiLenh ghi soLanInLai vào cột của lệnh), VeTrang in số đó.

2. [NẶNG — mất lệnh / in trùng] "In bằng máy này" vẫn không gắn với ĐÚNG các lệnh đang chờ (lỗi 2 lần 1 chỉ sửa được ý "đánh dấu trước"):
   (a) Tem chờ của MỘT ly → in cả mọi ly, thừa tem.
       - client/src/pages/TramIn/index.jsx:55-58 chỉ truyền `loai` + `inLai`, bỏ mất `to_so`.
       - InvoicePrint.jsx:186 lyBo khởi đầu rỗng. Lệnh "tem ly 2" (B4b, :48-51 của VeTrang lọc theo to_so) qua đường này in tem cho mọi ly.
   (b) Bỏ chọn một tờ / một ly rồi bấm In vẫn đánh dấu hết, lệnh không in bị mất.
       - Hộp in cho bỏ chọn tờ (InvoicePrint.jsx:512) và ly (:589).
       - onPrintComplete (index.jsx:136-140) gọi inTay(order.id); hangDoiIn.js:180-182 đánh dấu MỌI lệnh `cho` của đơn → in_tay.
       - Lệnh vừa vào sau khi mở hộp in cũng bị đánh dấu luôn.
   (c) Huỷ ở hộp in của Windows / trình duyệt vẫn đánh dấu in_tay. InvoicePrint.jsx:396-399 gọi onPrintComplete bất kể in hay huỷ (chính chú thích :396 thừa nhận "không phân biệt in và huỷ").
   - Trái luật 5 bản mẫu. Bài thử chỉ dò chuỗi (C12 :481-482). — K4 / K3
   - Gọn hơn: gửi /in-tay danh sách id lệnh đã thật in (đúng loai + to_so đã chọn); mở hộp in với lyBo dựng từ to_so; hỏi "đã ra giấy chưa?" trước khi đánh dấu.

3. [NẶNG — in trùng] In lại từ Lịch sử đơn KHÔNG xử lý lệnh lỗi (đường song song của lỗi 1).
   - Phiếu B4b cho in lại ở Lịch sử đơn → quayGuiIn (hangDoiIn.js:64) tạo lệnh với thayCho = null.
   - donHang (hangDoiIn.js:102-103) chỉ bỏ lệnh lỗi có xu_ly_boi + lệnh thay_cho.
   - Diễn biến: nhân viên lắp giấy, in lại bill ở Lịch sử đơn, bill ra giấy. Thanh đỏ VẪN nói "sửa máy rồi vào Trạm in bấm In lại" (utils/tramIn.js:20) và kêu.
   - Bấm theo lời thanh → in thêm bản thứ hai; không bấm → thanh đỏ kẹt mãi.
   - Không có ca thử nào cho đường này. — K4

4. [NHẸ] Sau khi thu hồi khoá, lệnh `loi` / `dang_in` còn lại không xử lý được, thanh vàng kẹt mãi.
   - tomTat chỉ dọn hàng khi còn khoá (hangDoiIn.js:199-202), nên:
     · lệnh `dang_in` lúc thu hồi không bao giờ thành lỗi, và không được đếm (:203-204 chỉ đếm loi/cho);
     · lệnh lỗi đã bấm In lại mà lệnh thay đã in tay không bao giờ thành `bo`.
   - Thanh vàng bảo "bấm In bằng máy này" cho cả lệnh lỗi (tramIn.js:14-15), nhưng nút đó chỉ có cho đơn có lệnh `cho` (index.jsx:64, :118-121). Nút In lại bị ẩn khi !tt.bat (:73).
   - D11 (thu_P17) khoá đúng câu chỉ đường sai này. — K4 / K5
   - Gọn hơn: luôn gọi donHang; cho "In bằng máy này" cả đơn có lệnh lỗi.

5. [NHẸ] Chú thích sai chỗ: tram_in/tram_in.js:17-19.
   - Câu "in xong chờ chút rồi hỏi lại máy (hết giấy giữa chừng)" đã chuyển từ CHO_SAU_IN_MS sang BAO_XONG_CHO_MS.
   - CHO_SAU_IN_MS giờ không có chú thích. — K1 (TU-CHAY-6, chú thích là khẳng định)

6. [NHẸ] Hai con số "lần" cho nhân viên.
   - Màn Trạm in hiện `lần ${l.lan}` (index.jsx:69) — số đếm lệnh của tờ.
   - Giấy in ra "LẦN n" theo soLanInLai — số khác. Nhân viên thấy hai số cho cùng một tờ.
   - Gọn hơn: bỏ hiện l.lan, hoặc hiện đúng n đã chốt (gộp với lỗi 1). — đơn giản

NGHI NGỜ:
- tram_in.js:18 ghi "tổng < 120 s máy chủ chờ": 4 lần × CHO_POS_MS 15 s + 3 × 3 s = 69 s, nhưng 120 s tính từ nhan_luc (đã gồm thời gian vẽ + in + CHO_SAU_IN_MS). Chưa đo tổng thời gian trường hợp xấu nhất.
- tramIn.js:20: khi so_loi_chua > 0, thanh hiện tổng so_loi (gồm cả lỗi đã có người bấm). Lời nhắc chỉ hơi lệch số.
- VeTrang.jsx:40 giới hạn so_lien ≤ 2, trong khi máy chủ nhận tới SO_LIEN_TOI_DA = 3 (hangDoiIn.js:18, :57). Hai giới hạn lệch nhau; chưa thấy đường nào gửi 3.
- quayGuiIn: lượt đua làm themMot trả null (hangDoiIn.js:42, :65) thì quầy vẫn báo "Đã gửi". Có từ trước vòng sửa.

Kiểm từng lỗi lần 1 (đọc code thật):
- Lỗi 1 — ĐÃ SỬA:
  · lệnh lỗi giữ `loi`, có xu_ly_boi (hangDoiIn.js:170-172);
  · donHang bỏ lệnh lỗi khi lệnh thay đã xong (:102-103);
  · tomTat có may_chan (:208-216);
  · thanh đọc so_loi_chua / may_chan (tramIn.js:17-22); soBao (:33).
  · Thiếu đường song song → lỗi 3 ở trên.
- Lỗi 2 — MỘT PHẦN → lỗi 2 ở trên.
- Lỗi 3 — MỘT PHẦN → lỗi 1 ở trên.
- Lỗi 4 — ĐÃ SỬA:
  · khoaTramIn.js `CASE WHEN pos_tram_in.ma_bam IS NULL` (khi upsert, SQLite đọc giá trị cũ của dòng → đúng);
  · dời mốc khi tắt hết loại tờ (hangDoiIn.js:82).
- Lỗi 5 — ĐÃ SỬA (VeTrang.jsx:43; E11 xanh).
- Lỗi 6 — ĐÃ SỬA (hangDoiIn.js:174 nguon 'quay'; B15e).

K3: Bằng chứng đỏ vòng sửa nằm ở bang_chung_do.txt:41-70 (73 đạt · 19 hỏng trên e4fffda7). Phần máy chủ có ca hành vi thật: B10a–f, B17c, B19c–e. Phần quầy (C10–C13) chỉ dò chuỗi code: marker suông viết đúng chuỗi là xanh, và chính vì vậy lỗi 1 và lỗi 2 ở trên lọt qua.
K4: ba đường in lại đều phải dọn lệnh lỗi, mới 1/3 đường làm:
  · nút In lại — có (hangDoiIn.js:174);
  · Lịch sử đơn — không (lỗi 3);
  · In bằng máy này — chỉ khi lệnh lỗi đã có lệnh thay.
  Cách tính "LẦN n": chung một hàm cho 3 chỗ (hoaDon.js:172, InvoicePrint.jsx:187, VeTrang.jsx:46), nhưng mỗi tờ đọc dữ liệu vào lúc khác nhau (lỗi 1).
K5: luồng qua điều kiện mới đã xét, không thấy chặn oan:
  · may_chan bỏ qua đơn App lúc tạm dừng (:210);
  · thay khoá đang dùng giữ mốc (B19e);
  · gửi trạm lỗi thì quay về in qua trình duyệt (InvoicePrint.jsx:375);
  · /may/xong chỉ gọi lại khi lỗi 0 hoặc 5xx (tram_in.js:96).
Đường tiền: không có trường tiền mới; số hoá đơn / nhật ký in đi qua soHoaDonIn.js.
P1: `--day-du` có dòng "dist đã commit KHỚP với src hiện tại".

NGHIỆM THU: 8/13 mục có bằng chứng · mục thiếu: B2, B3, B4b
- A1 CÓ (A0–A7b). A2 CÓ — in giấy thật CHƯA KIỂM. A3 CÓ (B10c, D9). B1 CÓ.
- B2 CHƯA ĐẠT (lỗi 3). B3 CHƯA ĐẠT (lỗi 2). B4 CÓ. B4b CHƯA ĐẠT (lỗi 1).
- B5 CÓ (E11, C13). C1 CÓ phần thu_P17 — thu_P16 + bản mẫu 186 phép: chưa tới bước. C2 CÓ (thu_tram 31/0).
- C3 CÓ phần đột biến 71/71 (trang_thai) — cong.js, /soat-bao-mat: chưa tới bước. C4: chưa tới bước (chủ quán thử tay).

CHƯA SOÁT ĐƯỢC:
- Không chạy dot_bien.py (từng tên hay cả bộ), cong.js, thu_P16, ban_mau_pos/chay_thu.sh.
- Lỗi 1 kết luận bằng đọc code (thứ tự nhận lệnh + thời điểm đọc so_lan_in), chưa dựng ca chạy thật.
- Máy in thật, Edge / khay / bộ cài trên Windows.
- Lượt đua trên Turso thật.

BÀI HỌC:
- KHOÁ: ca hành vi "một lượt in lại bill + tem qua trạm → mọi tờ cùng một n, bằng số của đường trình duyệt"; chốt n vào lệnh lúc tạo.
- KHOÁ: /in-tay nhận danh sách id lệnh đã in (không theo cả đơn), kèm ca "bỏ chọn tem → lệnh tem vẫn chờ".
- KHOÁ: ca "in lại từ Lịch sử đơn khi đang có lệnh lỗi cùng tờ → thanh đỏ tắt, không còn nhắc In lại".
- NGUYÊN TẮC (K4): sửa "thanh đỏ tắt khi nào" → liệt kê MỌI đường làm cùng việc in lại (nút, Lịch sử đơn, In bằng máy này, thu hồi khoá) và mỗi đường một ca.
- NGUYÊN TẮC (K3): "một công thức" chưa đủ khi đầu vào đọc ở những thời điểm khác nhau — phải thử ĐẦU RA của cả lượt, không chỉ hàm thuần.
```

## Vòng sửa 2 (03.12) — sửa 3 lỗi NẶNG + 3 NHẸ của soát lần 2
Bài thử trước: 42cf85fe (+ 0ecda211 sửa dàn ca B19 — K2, xem bang_chung_do.txt). Trên bản trước vòng sửa 2 (7e402122): thu_P17 90 · 9. Mã:
d74d79cd. Sau sửa: thu_P17 102 · 0, thu_tram 31 · 0.
1. "LẦN n" chốt lúc tạo lệnh (lỗi 1): bước 059 đổi cột `thay_cho` (thêm ở vòng 1) thành `so_lan_in` = số lần in bill của đơn LÚC TẠO lệnh
   (`demLanIn`, utils/soHoaDonIn.js — một chỗ đếm, routes/hoaDon.js dùng chung). quayGuiIn chốt MỘT lần cho cả lượt; inLaiLenh chốt khi bấm.
   Trạm nhận lệnh có `so_lan_in`; VeTrang vẽ MỌI tờ từ `hoaDonCuaLenh(lenh)` (utils/tramIn.js) → bill và tem một lượt cùng số, bằng số đường
   trình duyệt (cả hai cùng soLanInLai trên cùng số lần in lúc bấm). Ca hành vi B20 (bill in xong, sổ in lên 2, rồi trạm mới nhận tem → hai lệnh
   cùng so_lan_in = 1). Màn Trạm in bỏ hiện "lần ${l.lan}" (số đếm lệnh nội bộ), hiện "in lại" (lỗi 6).
2. "In bằng máy này" (lỗi 2): mở hộp in với đúng loại + LY của lệnh chờ / lỗi (`chiLy` → `lyBoTuChiLy` bỏ sẵn ly khác); hộp in báo
   onPrintComplete(code, kho, { loai, lyBo }) (cả hai đường); màn Trạm in HỎI "Máy này đã in xong đơn …? Đã ra giấy đủ / Chưa — để trạm in"
   (trình duyệt không phân biệt in và huỷ) rồi mới gửi `/in-tay` với ĐÚNG id lệnh đã in (`lenhDaIn`). Máy chủ: `/in-tay` bắt buộc `lenh_ids`
   (thiếu → 400 LENH_SAI — không bao giờ đánh dấu cả đơn), chỉ đánh dấu lệnh của đúng đơn đó, đang chờ hoặc lỗi. Lệnh vào sau lúc mở hộp in
   không nằm trong danh sách → vẫn chờ. Đơn có lệnh LỖI cũng có nút "In bằng máy này" (lỗi 4).
3. Lệnh lỗi đóng theo "lệnh SAU cùng tờ" (lỗi 3): một vị từ `lenhSauCungTo` (cùng đơn + loại, cùng ly hoặc lệnh cả đơn, id lớn hơn) thay cột
   `thay_cho` — nút In lại, in lại từ Lịch sử đơn, "In bằng máy này" đi chung một luật. donHang: có lệnh sau KẾT THÚC → lệnh lỗi "bo";
   so_loi_chua: không đếm lệnh lỗi đã có lệnh sau (thanh nói "đang in lại", không bảo bấm In lại). Ca B21 (Lịch sử đơn), B21b (tem ly KHÁC
   không đóng lỗi — K5).
4. Thu hồi khoá (lỗi 4): tomTat LUÔN dọn hàng (donHang), chỉ xếp đơn App khi còn khoá — lệnh "đang in" lúc thu hồi quá giờ thành lỗi (B19f).
5. tram_in.js: chú thích về đúng hằng (lỗi 5); báo xong 3 lần × 2 s, ghi rõ trường hợp xấu nhất 49 s < 120 s (nghi ngờ 1).
Nghi ngờ khác: SO_LIEN_TOI_DA 3 → 2 cho khớp số liên vẽ được (khách + lưu). Chưa làm: quayGuiIn đua làm themMot trả null vẫn báo "Đã gửi"
(có từ trước vòng sửa — ghi Phát hiện).
Đột biến sau vòng sửa 2 (d3fc8048 — python3 viec/P17/dot_bien.py, chạy đủ): ĐỘT BIẾN P17: 84/84 bị bắt; đối chứng thu_P17 102 · 0,
thu_tram 31 · 0. CHƯA KIỂM: BV-CHI-LY / BV-BAO-DA-IN / BV-HOI-XONG bắt bằng ca dò mã nguồn (C12, C12b) — hành vi hộp in với chiLy và hộp
hỏi "Đã ra giấy đủ" chưa có ca chạy giao diện thật; phần tính (lenhDaIn, lyCuaLenh, lyBoTuChiLy) có ca hành vi D16, D17.
node kiem_tra_truoc_khi_giao.js --day-du sau vòng sửa 2 (b7e1c798): PASS 166 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có sẵn từ trước P17); dist KHỚP src.

## Soát độc lập lần 3 (/ra-soat, 03.12, sau vòng sửa 2 — vòng cuối) — báo cáo nguyên văn
Lệnh người soát chạy trên b7e1c798: thu_P17 102 · 0 · thu_tram 31 · 0 · --day-du PASS 166 · FAIL 0 · CẢNH BÁO 1 (dist KHỚP) · thu_P16 90 · 0 ·
ban_mau_pos/chay_thu.sh TỔNG 186 đạt · 0 hỏng · 5 đột biến tự dựng: 3 BẮT, 2 SỐNG.

```
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
1. client/src/pages/TramIn/index.jsx:83 (+ :80, :121) và server/utils/hangDoiIn.js:170-181 — Lỗi 3 của lần soát 2 mới sửa một nửa: hai vị từ
   lệch nhau. Máy chủ coi lệnh lỗi "đã có người in lại" khi có lệnh SAU cùng tờ (lenhSauCungTo, hangDoiIn.js:23-25, dùng ở :210 cho
   so_loi_chua), nhưng màn Trạm in chỉ nhìn `xu_ly_boi`: nút "In lại" hiện khi `!(l.trang_thai === 'loi' && l.xu_ly_boi)`, nhãn "· đang in lại"
   cũng theo xu_ly_boi; inLaiLenh chỉ chặn 'bo' / xu_ly_boi đã có, KHÔNG kiểm lệnh sau cùng tờ; danhSach (:229-236) không trả cho màn biết lệnh
   lỗi đã có lệnh sau. Diễn biến: bill lỗi hết giấy → nhân viên A in lại từ Lịch sử đơn (lệnh B, chờ vì máy còn hết giấy) → thanh đỏ nói
   "đang in lại, chưa xong" (đúng) → nhân viên C mở Trạm in, thấy lệnh lỗi có nút In lại đỏ dưới tiêu đề "sửa máy … rồi bấm In lại" (:121) →
   bấm → lệnh C → lắp giấy → B và C cùng in → bill ra hai bản. Bài thử B21 (thu_P17.js:394) chỉ kiểm tóm tắt, không có ca "lệnh lỗi đã có lệnh
   sau → POST /lenh/:id/in-lai → 409". Khuôn: K4 ("MỘT vị từ cho cả 'có gì để làm' và 'làm'" — BAN-HANG-1). Mức: NẶNG (in trùng; không đụng
   tiền / bảo mật / ngoài Phạm vi). Gọn hơn: inLaiLenh trả 409 DA_XU_LY khi lệnh lỗi đã có lenhSauCungTo; danhSach trả cờ `co_lenh_sau`; màn ẩn
   nút + hiện "đang in lại" theo cờ đó. Kèm ca B21c + đột biến.
2. server/utils/hangDoiIn.js:179 — inLaiLenh chốt `soLanIn: await demLanIn(l.order_id)` nhưng không ca nào khoá: đột biến tự dựng X-LAN-INLAI
   (bỏ soLanIn ở inLaiLenh) → thu_P17 XANH TRỌN (SỐNG). Đây chính là đường C4 bước 3. Khuôn K3. Mức NHẸ.
3. server/utils/hangDoiIn.js:25 — vế `OR m.to_so = 0` (lệnh tem cả đơn đóng lỗi tem một ly) không có ca: đột biến X-BO-CA-DON → SỐNG. Thiếu ca
   "phải đóng" đối xứng với B21b. Khuôn K3. Mức NHẸ.
4. tram_in/tram_in.js:18-19 — chú thích khẳng định "cộng thời gian vẽ + in vẫn dưới 120 s" mà chưa đo; còn 71 s, riêng vẽ có thể vượt (mở Edge
   chờ trang tới 20 s — ve.js:12, :70; mỗi lệnh CDP tới 30 s — ve.js:10, :52). Vượt 120 s → máy chủ chuyển LỖI dù giấy đã ra → người bấm In lại →
   hai bản. Khuôn K1 (TU-CHAY-6). Mức NHẸ (luật 5 vẫn giữ — người quyết).
5. Phiếu C4 bước 3 ghi tờ in lại có "IN LẠI · LẦN 1"; code ra "LẦN 2" (soLanInLai = max(2, …), client/src/utils/hoaDon.js:162; bill lỗi không
   ghi sổ in → so_lan_in = 0 → n = 2). trang_thai.md không báo trước cho chủ quán. Không tự đổi công thức (có từ P16; luật 4 bản mẫu) — ghi
   Phát hiện / Câu hỏi. Khuôn K1 / giao nhận. Mức NHẸ.
6. client/src/pages/TramIn/index.jsx:64-66 — lenhDaIn tính hai lần (gán `ids` rồi gọi lại khi gửi inTay). Gọn hơn: inTay(hoiXong.orderId, ids).
   Mức NHẸ.
NGHI NGỜ:
- LẦN n chốt lúc tạo lệnh chỉ "bằng số đường trình duyệt" khi hàng đợi rỗng: hai lượt in lại cùng đơn gửi trước khi trạm in xong lượt đầu (hoặc
  lúc trạm tắt) → cả hai cùng so_lan_in → hai tờ cùng "LẦN 2"; đường trình duyệt ra 2 rồi 3. Câu Vòng sửa 2 mục 1 nói chung chung.
- In lại từ Lịch sử đơn khi gửi trạm lỗi → quay về trình duyệt (InvoicePrint.jsx guiTram → setTram(null)): không tạo lệnh, lệnh lỗi cũ không
  đóng; muốn tắt thanh đỏ phải in thêm bản ("In lại" / "In bằng máy này"). Sau thu hồi khoá cũng vậy.
- Lệnh lỗi đã bấm In lại mà lệnh thay đang 'dang_in' → "In bằng máy này" vẫn đánh dấu lệnh lỗi, lệnh thay vẫn in; so_lenh bằng số id gửi nên
  không có cảnh báo "trạm đã nhận một phần" (index.jsx:58, :67).
- /in-tay chặn > 50 id (routes/in.js:99): đơn rất nhiều lệnh tem lẻ không đánh dấu được (chưa thấy trường hợp thật).
- Đổi chế độ 3 → 2 máy khi còn lệnh pha_che chờ: không máy nào nhận, may_chan chỉ duyệt loaiCuaCheDo (hangDoiIn.js:219), thanh không báo. Có
  từ vòng trước.
Kiểm từng lỗi lần 2: Lỗi 1 ĐÃ SỬA phần máy chủ (riêng inLaiLenh không có ca — lỗi 2). Lỗi 2 ĐÃ SỬA (hộp in chỉ có ca dò chuỗi C12 / C12b —
CHƯA KIỂM giao diện thật, hồ sơ đã ghi). Lỗi 3 MỘT PHẦN (thanh + donHang đúng; màn Trạm in + inLaiLenh chưa — lỗi 1). Lỗi 4 ĐÃ SỬA (B19f).
Lỗi 5 ĐÃ SỬA chỗ hằng nhưng thêm khẳng định chưa đo (lỗi 4). Lỗi 6 ĐÃ SỬA.
K3: bang_chung_do "VÒNG SỬA 2" 90 · 9 đỏ đúng ca; C10, C12, C12b chỉ dò chuỗi (hồ sơ ghi CHƯA KIỂM). Đột biến tự dựng: X-LAN-INLAI, X-BO-CA-DON
SỐNG; X-ID-KHAC (B10d), X-DONG-NGAY (B10a), X-LOAI-KHAC (B9b) BẮT.
K4: đường đóng lệnh lỗi — In lại có; Lịch sử đơn máy chủ có, màn Trạm in không (lỗi 1); In bằng máy này có; thu hồi có. Vị từ "đã có người
xử lý": 3 chỗ (hangDoiIn.js:210, index.jsx:80, :83), 2 chỗ chưa theo lenhSauCungTo.
K5: không thấy chặn oan (/in-tay danh sách hợp lệ B13, B13c; tem ly khác B21b; lệnh sau còn chờ B10a; App so_lan_in null tramIn.js:44; không
trạm → thu_P16 90/0, bản mẫu 186/0).
Đường tiền: không có trường tiền mới. P1: dist KHỚP src.
NGHIỆM THU: 11/13 mục có bằng chứng · mục thiếu: C3 (cong.js chay + /soat-bao-mat chưa chạy; đột biến 84/84 chỉ trong hồ sơ, thêm 2 đột biến
sống), C4 (chủ quán thử tay; câu "LẦN 1" của phiếu lệch code — lỗi 5). C1 CÓ nhưng trang_thai.md chưa ghi thu_P16 90/0 và bản mẫu 186/0.
CHƯA SOÁT ĐƯỢC: không chạy lại cả bộ dot_bien.py, không chạy cong.js; lỗi 1 kết luận từ đọc code; máy in thật, Edge / khay / bộ cài Windows,
thời gian vẽ thật; lượt đua trên Turso thật; hộp in với chiLy và hộp hỏi "Đã ra giấy đủ" trên giao diện thật.
BÀI HỌC: KHOÁ ca "lệnh lỗi đã có lệnh sau cùng tờ → in-lai 409, GET /lenh báo co_lenh_sau" + đột biến; KHOÁ ca inLaiLenh chốt so_lan_in; KHOÁ
ca tem cả đơn đóng lỗi tem một ly. NGUYÊN TẮC (K4): sửa ở máy chủ "khi nào coi là đã xử lý" thì grep cả màn hình tìm điều kiện hiện nút / nhãn
cùng nghĩa — màn đọc CÙNG vị từ máy chủ trả, không tự suy từ một cột. NGUYÊN TẮC (K1): chú thích ngân sách thời gian phải dẫn số đo hoặc giới
hạn cứng của từng bước.
```
Phiên chính quyết: lỗi 1 "NẶNG" theo nghĩa in trùng nhưng KHÔNG đụng tiền / điểm / ví / bảo mật / ngoài Phạm vi / file Cấm → theo LUAT_XAY_APP
§6.5 làm vòng sửa 4 ngay trong phiếu (đúng các lỗi lần soát nêu + ca thử + đột biến), không gọi agent soát nữa.

## Vòng sửa 4 (03.12) — chat soát thay (LUAT_XAY_APP §6.5)
Soát lần 3 còn 1 lỗi "NẶNG" theo nghĩa in trùng + 5 NHẸ; KHÔNG lỗi nào đụng tiền / điểm / ví / bảo mật / ngoài Phạm vi / file Cấm → làm vòng sửa 4
ngay trong phiếu, đúng các lỗi lần soát nêu + ca thử + đột biến, không gọi agent soát nữa. Bài thử trước: 4721739b (đỏ 102 · 4 — bang_chung_do.txt).
Mã: 90e76446. Đột biến: 2f7cdd9a.
1. Một vị từ "đã có người in lại" (lỗi 1): máy chủ `inLaiLenh` chặn (409 DA_XU_LY) lệnh lỗi đã có lệnh SAU cùng tờ — điều kiện nằm NGAY trong câu
   ghi có điều kiện (`AND NOT lenhSauCungTo`), cùng vị từ với so_loi_chua và donHang. `danhSach` trả `co_lenh_sau`; quầy `dangInLai(l)`
   (utils/tramIn.js) = xu_ly_boi HOẶC co_lenh_sau, dùng cho CẢ nhãn "· đang in lại" lẫn ẩn nút In lại (index.jsx). Ca B21c, C14, D18.
2. Ca khoá nút In lại chốt so_lan_in (lỗi 2): B22. 3. Ca lệnh tem cả đơn đóng lỗi tem một ly (lỗi 3): B21d.
4. Chú thích tram_in.js (lỗi 4): bỏ khẳng định chưa đo; ghi rõ còn 71 s cho vẽ + in, thời gian vẽ thật CHƯA ĐO (chuyển vào CHƯA KIỂM / C4).
5. "LẦN 1" ở phiếu C4 (lỗi 5): ghi Phát hiện — không đổi công thức (soLanInLai có từ P16, luật 4 bản mẫu).
6. danhDauDaIn dùng lại `ids` (lỗi 6); C12 khoá.
Sau sửa: thu_P17 107 · 0, thu_tram 31 · 0. Đột biến lần đầu 89/90: BV-XU-LY-HAI-LAN SỐNG (lần bấm thứ hai nay bị chặn thêm bởi "đã có lệnh
sau"; điều kiện xu_ly_boi IS NULL chỉ còn giữ lượt ĐUA) → thêm ca B10g (8096fd0d): thu_P17 108 · 0; chạy lại đủ ĐỘT BIẾN P17: 90/90 bị bắt.
SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật (/soat-bao-mat, 03.12, đọc tới 8096fd0d)
Số lỗ hổng trước lọc: 0 · sau lọc: 0 (bước 2 không tìm được gì → không cần bước 3 lọc báo nhầm). Báo cáo nguyên văn:

> Không tìm thấy lỗ hổng (độ tin cậy cao) trong thay đổi của nhánh viec/P17 (f26c54e8^..HEAD, đọc code đến commit 8096fd0d).
> - Khoá trạm in (khoaTramIn.js, routes/in.js xacThucTram): `tram_` + 32 byte ngẫu nhiên; máy chủ chỉ giữ SHA-256, so bằng timingSafeEqual (chưa có
>   khoá vẫn so với băm giả). Khoá trạm chỉ mở /may/nhan và /may/xong/:id; cửa nhân viên dùng authenticate (vé quầy). Đếm lần sai theo IP thật
>   (ipKhach, ưu tiên CF-Connecting-IP); khoá dài không đoán được. Tạo / thu hồi khoá cần owner + PIN chủ quán; khoá trả ra một lần; GET /tram không
>   trả băm. Bản sao lưu bỏ cột ma_bam (boCot, backup.js:119); pos_tram_in và pos_lenh_in không khôi phục được từ file.
> - Hàng đợi (hangDoiIn.js): mọi câu SQL có tham số; lenhSauCungTo chỉ ghép bí danh và chuỗi cố định. id, order_id, lenh_ids kiểm soId; loai, tem
>   danh sách trắng; IP máy in net.isIPv4; câu ghi có điều kiện + kiểm changes; ma_loi cắt 40 ký tự, lưu bằng tham số. Không đường tiền mới:
>   tramXong chỉ ghi nhật ký hoá đơn qua ghiLogHoaDon.
> - GET /tep/:ten: 4 tên cố định, không đi ngược thư mục. GET /bo-cai: chỉ owner; địa chỉ POS lấy từ yêu cầu của chủ quán.
> - Trạm (tram_in/*.js, khay.ps1, cai_tram_in.cmd): không mở cổng; Edge ẩn qua --remote-debugging-pipe; lệnh vào trang bằng JSON.stringify; khoá
>   qua stdin (không trên dòng lệnh / biến môi trường / nhật ký), lưu DPAPI; node.exe tải về kiểm SHA-256 với SHASUMS256.txt.
> - Trang vẽ /tram-in/ve: không đăng nhập nhưng không gọi máy chủ, không giữ token; nội dung dựng bằng React rồi lấy innerHTML (đã escape); tiêu
>   đề chỉ chứa mã đơn máy chủ sinh. duLieuVe chỉ gửi đơn của lệnh đang nhận + cài đặt invoice_* / store_* (không có bí mật).
> - settings.js / hoaDon.js chỉ chuyển công thức sang soHoaDonIn.js, quyền giữ nguyên. /tam-dung-app, /lenh, /in-tay mở cho mọi nhân viên đăng
>   nhập — thiết kế đã duyệt (B4, B4b).
> CHƯA KIỂM: chỉ đọc code, không chạy thử; không đọc trọn TramIn/index.jsx và ThanhTramIn.jsx (tiền lệ 8 — quyền kiểm ở máy chủ).

SOÁT BẢO MẬT: ĐẠT

## Phát hiện
- Phiếu C4 bước 3 viết tờ in lại có "IN LẠI · LẦN 1"; mã ra "IN LẠI · LẦN 2" (soLanInLai = max(2, số lần in bill + 1) — client/src/utils/hoaDon.js,
  có từ P16; bill lỗi không ghi sổ in nên số lần = 0 → 2). Khi thử tay, bạn sẽ thấy "LẦN 2" — đó là đúng mã hiện tại. Muốn đổi thì là quyết định
  riêng (đụng bản mẫu đã chốt).
- Hai lượt in lại CÙNG đơn gửi trạm trước khi trạm in xong lượt đầu (hoặc lúc trạm tắt) → cả hai mang cùng so_lan_in → hai tờ cùng "LẦN n"; đường
  trình duyệt ra n rồi n + 1. Ít gặp; muốn tách số thì cần sổ in theo lệnh (việc khác).
- In lại từ Lịch sử đơn mà gửi trạm lỗi → hộp in quay về trình duyệt, KHÔNG tạo lệnh → lệnh lỗi cũ không đóng; thanh vẫn đỏ tới khi có người
  "In lại" / "In bằng máy này". Hướng an toàn (đỏ thừa, không mất lệnh); ghi lại để chủ quán biết.
- Lệnh lỗi đã bấm In lại mà lệnh thay đang "đang in" → "In bằng máy này" vẫn đánh dấu lệnh lỗi, lệnh thay vẫn ra giấy → có thể hai bản; màn
  không cảnh báo trường hợp này (so_lenh = số id gửi). Hiếm (phải bấm "In bằng máy này" đúng lúc trạm đang in lệnh thay).
- /in-tay nhận tối đa 50 id một lần (routes/in.js): đơn hơn 50 lệnh tem lẻ chưa đánh dấu được hết một lượt — chưa có trường hợp thật.
- Đổi chế độ 3 → 2 máy khi còn lệnh phiếu pha chế chờ: không máy nào nhận, thanh không báo (may_chan chỉ duyệt loại của chế độ hiện tại).
- quayGuiIn: hai lượt bấm đua cùng tờ → lượt thua không thêm lệnh (UNIQUE, INSERT OR IGNORE) nhưng quầy vẫn báo "Đã gửi". Không mất lệnh (lượt
  thắng đã có lệnh cùng tờ), chỉ lời báo thừa.
- Tem / phiếu pha chế in lại RIÊNG (không kèm bill) không ghi nhật ký in nên không tăng n: in lại tem hai lần liền đều ghi "LẦN n" cùng số. Sau
  vòng sửa 2 một lượt in lại ra cùng số trên mọi tờ và ở cả hai đường (số chốt lúc bấm); muốn mỗi tờ một bộ đếm riêng thì cần sổ in cho tem /
  phiếu (việc khác). (Câu vòng sửa 1 "hai đường nay cùng số" SAI — soát lần 2 lỗi 1: trạm đọc sổ in lúc NHẬN tem, sau khi bill đã ghi sổ.)
- `tramXong`: đổi `da_in` rồi mới ghi nhật ký hoá đơn — hai câu, không chung giao dịch. Ghi nhật ký lỗi → bill đã in mà so_lan_in thiếu một
  (chỉ lệch số "LẦN n" lần sau). Số hoá đơn cấp bằng COUNT (`soHoaDonIn.js`) có thể trùng khi trạm và trình duyệt ghi cùng lúc — có từ trước P17.
- Bước 059 thêm cột `thay_cho` ở vòng sửa 1, đổi thành `so_lan_in` ở vòng sửa 2. Kho nào đã chạy 059 của nhánh này TRƯỚC vòng sửa (kho thử) thì thiếu cột (CREATE TABLE IF NOT
  EXISTS không thêm cột) → xoá bảng `pos_lenh_in` của kho thử đó cho 059 tạo lại. Production chưa chạy 059 (chưa Merge).
- Bước nâng cấp trên nhánh này dừng ở 049 (`server/nang_cap/`: 045, 049; không có 046–048, 050–058). Phiếu cấp số 059 — `chay.js` chạy
  theo thứ tự tên, không đòi liền số, nên 059 chạy được; chỉ ghi để chat biết các số giữa có thể nằm ở nhánh khác.
- `POST /api/pos/settings/invoice/log` (settings.js) không kiểm `order_id` có thật, trả `err.message` ra ngoài (LUAT §4 "không trả lỗi nội bộ").
  Có từ trước, không thuộc P17 — chỉ ghi.

## Kiểm cuối (03.12, trên f4aeff21)
- node kiem_tra_truoc_khi_giao.js --day-du: PASS 166 · FAIL 0 · CẢNH BÁO 1 (có từ trước P17); "dist đã commit KHỚP với src hiện tại".
- node cong_cu/thu_P17.js 108 đạt · 0 hỏng · node tram_in/thu_tram.js 31 · 0 · node cong_cu/thu_P16.js 90 · 0 · bash ban_mau_pos/chay_thu.sh TỔNG 186 đạt · 0 hỏng.
- python3 viec/P17/dot_bien.py: ĐỘT BIẾN P17: 90/90 bị bắt.
- node tu_chay/cong.js chay . f26c54e8^ HEAD viec/P17: ✓ CỔNG CHẠY ĐẠT. Cảnh báo A16: thu_P17 trên gốc in 34 ca ≠ 108 ở head — bài dừng sớm
  trên gốc (chưa có cửa /api/pos/in, bước 059) → đúng loại "dừng sớm trên gốc thì bỏ qua"; bằng chứng đỏ từng vòng ở bang_chung_do.txt.
- Soát: lần 1, 2, 3 KHÔNG ĐẠT → vòng sửa 1, 2, 4 (SOÁT LẦN CUỐI: chat soát thay). SOÁT BẢO MẬT: ĐẠT.

## Báo cáo 7 mục
```
VIỆC:        P17 — Trạm in Windows in thẳng máy bill (ESC/POS) + máy tem (TSPL) qua LAN; hàng lệnh in ở POS, "Tạm dừng in đơn App", in lại bất kỳ đơn
ĐÃ SỬA:      server/utils/hangDoiIn.js — hàng lệnh pos_lenh_in (quayGuiIn, themDonApp, donHang, tramNhan, tramXong, inLaiLenh, inTay, tomTat, danhSach;
             một vị từ lenhSauCungTo cho "đã có người in lại" ở 4 chỗ dùng)
             server/utils/khoaTramIn.js + server/routes/in.js — khoá trạm (băm SHA-256, chủ quán + PIN), cửa trạm /may/nhan, /may/xong, cửa quầy
             server/nang_cap/059_tram_in.js — bảng pos_tram_in, pos_lenh_in (cột so_lan_in); server/utils/soHoaDonIn.js demLanIn (dùng chung hoaDon.js)
             tram_in/*.js, khay.ps1, cai_tram_in.cmd — chương trình trạm (vẽ bằng Edge ẩn qua /tram-in/ve, ESC/POS GS v 0 + cắt, TSPL BITMAP, hỏi
             trạng thái máy, báo xong thử 3 lần)
             client/src/pages/TramIn/{index,VeTrang}.jsx, components/ThanhTramIn.jsx, InvoicePrint.jsx (gửi trạm, chiLoai/chiLy, báo tờ đã in),
             utils/tramIn.js (thanhTram, soBao, dangInLai, hoaDonCuaLenh, lenhDaIn, lyCuaLenh, thanGuiTram), utils/hoaDon.js soLanInLai; client/dist build lại
BÀI THỬ:     cong_cu/thu_P17.js (108 ca) + tram_in/thu_tram.js (31 ca) — đỏ trên bản chưa vá từng vòng (bang_chung_do.txt: lần đầu; vòng sửa 1
             73 · 19; vòng sửa 2 90 · 9; vòng sửa 4 102 · 4) → sau vá XANH 108 · 0 và 31 · 0; đột biến 90/90 bị bắt
ĐÃ RÀ K4:    grep "lenhSauCungTo(" server/utils/hangDoiIn.js → 4 chỗ (donHang, inLaiLenh, tomTat so_loi_chua, danhSach co_lenh_sau), đã xử lý hết;
             grep "xu_ly_boi" client/src/pages/TramIn/index.jsx → 1 chỗ (chỉ hiện tên người bấm), nút + nhãn đi qua dangInLai
CHƯA KIỂM:   máy in thật (XP-Q80BS, Q361U), Edge / khay / bộ cài trên Windows thật, thời gian vẽ thật (ngân sách 71 s trong 120 s — chưa đo);
             hộp in trình duyệt với chiLy và hộp hỏi "Đã ra giấy đủ" chỉ có ca dò mã nguồn (C12, C12b, C14), chưa chạy giao diện thật;
             lượt đua trên Turso thật (B10g dựng trạng thái đua bằng tay, không chạy hai yêu cầu song song); C4 chủ quán thử tay
GIT:         f4aeff21 P17: đột biến 90/90, soát bảo mật ĐẠT
             8096fd0d P17: ca B10g (hai người bấm In lại đua nhau) — giữ BV-XU-LY-HAI-LAN
BÀI HỌC:     KHOÁ 4 · NGUYÊN TẮC 2 · BỎ 0 — chi tiết ở ## Bài học
```

## Bài học
KHOÁ
1. Ca B21c + đột biến BV-IN-LAI-KHI-CO-SAU / BV-CO-LENH-SAU: lệnh lỗi đã có lệnh sau cùng tờ → In lại 409, GET /lenh báo co_lenh_sau.
2. Ca B22 (BV-LAN-IN-LAI-NUT) và B21d (BV-TEM-CA-DON): hai đột biến người soát lần 3 dựng còn sống — nay bắt.
3. Ca B10g (BV-XU-LY-HAI-LAN): thêm điều kiện chặn mới làm điều kiện cũ thành "chỉ giữ lượt đua" → đột biến cũ SỐNG; dựng trạng thái đua tất định.
4. Ca C14 + D18: màn Trạm in dùng MỘT hàm dangInLai cho cả nhãn lẫn nút.
NGUYÊN TẮC
1. (K4) Sửa ở máy chủ "khi nào coi là đã xử lý" → grep cả màn hình tìm điều kiện hiện nút / nhãn cùng nghĩa; màn đọc CÙNG vị từ máy chủ trả
   (cờ), không tự suy từ một cột. Ba vòng soát mới lộ hết vì mỗi vòng chỉ vá chỗ người soát chỉ.
2. (K1) Chú thích ngân sách thời gian ("tổng < N s") phải dẫn số đo hoặc giới hạn cứng của TỪNG bước; phần chưa đo ghi CHƯA KIỂM.
BỎ: không.

## Để bạn thử tay (C4) — trên máy tính quầy có trạm in
1. Rút giấy máy bill → bán một đơn, bấm In → thanh đỏ "hết giấy". Lắp giấy → vào Trạm in bấm "In lại" → bill ra, có dòng "IN LẠI · LẦN 2"
   (phiếu ghi "LẦN 1" — mã hiện ra "LẦN 2", xem Phát hiện).
2. Vào Trạm in bấm "Tạm dừng in đơn App" → đơn App không in, thanh vàng đếm số đơn chờ; bấm "In tiếp đơn App" → in ra.
3. Mở Lịch sử đơn một đơn cũ → In lại chỉ tem ly 2 → máy tem ra đúng tem ly 2, có "IN LẠI".

HEAD ĐÃ KIỂM: f4aeff21

## Chat bàn 45 soát lần cuối (04.12)
- Gộp main sau NGHI-LE-1 (#141), GIAO-MA-TAI-1 (#142), DANH-GIA-1 (#143), HO-SO-2 (#144): xung đột dist, Layout.jsx (giữ cả `<ThanhTramIn />` lẫn thanh lỗi Ahamove), kiem_tra_truoc_khi_giao.js (giữ cả dòng thu_P17 / thu_tram lẫn thu_DANHGIA1); dist dựng lại.
- Chạy lại trên bản ghép: thu_P17 108 · 0; tram_in/thu_tram 31 · 0; thu_AMTHANH1 152 · 0; ban_mau_pos 186 · 0; cùng bài của 4 việc kia đều xanh.
- --day-du trên bản ghép đủ 5 việc: PASS 167 · FAIL 1 — FAIL duy nhất thu_NDAPI1 (lỗi môi trường máy soát, y hệt main).
- "IN LẠI · LẦN 2" cho lần in lại đầu: giữ như P16 (luật 4 bản mẫu) — đã hỏi chủ quán, chưa trả lời; đổi thì làm việc riêng.
- Cổng A17 báo trang này thiếu tên đột biến → chat chạy lại `python3 viec/P17/dot_bien.py` trên bản ghép: đối chứng thu_P17 108 · 0, thu_tram 31 · 0 xanh → **ĐỘT BIẾN P17: 90/90 bị bắt**. Tên (đều BẮT): `VS-THU-TU-APP-TRUOC`, `VS-LOI-TU-IN-LAI`, `VS-IN-TAY-KHONG-DANH-DAU`, `VS-TAM-DUNG-CHAN-CA-QUAY`, `VS-NHAN-KHONG-KIEM-CHANGES`, `VS-LAN-KHONG-TANG`, `BV-DANG-IN-QUA-HAN`, `VS-QUA-HAN-SAI-MOC`, `BV-BO-DA-XU-LY`, `BV-DON-APP-SAU-BAT`, `BV-DON-APP-HUY`, `BV-LOG-HOA-DON`, `BV-TEM-SAI`, `BV-LOC-CAI-DAT`, `BV-LOI-GIU-DO`, `BV-XU-LY-HAI-LAN`, `BV-LAN-CHOT`, `BV-LAN-CHOT-TRAM`, `BV-LICH-SU-DON`, `VS-TO-KHAC-THAY`, `BV-TEM-CA-DON`, `BV-IN-LAI-KHI-CO-SAU`, `BV-CO-LENH-SAU`, `BV-LAN-IN-LAI-NUT`, `BV-DANG-IN-LAI`, `BV-MAN-NUT-IN-LAI`, `BV-IN-TAY-DANH-SACH`, `BV-IN-TAY-CHI-DON`, `BV-DON-HANG-SAU-THU-HOI`, `BV-DONG-LOI-CU`, `VS-DONG-LOI-SOM`, `BV-IN-LAI-NGUON-QUAY`, `BV-MAY-CHAN`, `BV-TAT-HET-LOAI`, `BV-CON-LENH-SAU-THU-HOI`, `BV-DON-XOA-LOI`, `BV-DON-XOA`, `VS-CHE-DO-LUON-3-MAY`, `VS-KHOA-VE-NHAN-VIEN-MO-CUA-TRAM`, `BV-TRAM-401`, `BV-CHAN-SAI-NHIEU-LAN`, `BV-CHI-CHU-QUAN`, `BV-PIN-TAO-KHOA`, `BV-IP-SAI`, `BV-TRAM-CHUA-BAT`, `BV-TAM-DUNG-KIEU`, `VS-LUU-KHOA-THO`, `BV-BAT-TU-SAU-THU-HOI`, `VS-BAT-TU-LUON-MOI`, `BV-THU-HOI`, `BV-SAO-LUU-BO-BAM`, `BV-KHONG-KHOI-PHUC`, `BV-XOA-DON-LENH-IN`, `BV-TIENG-IN-LOI`, `BV-THANH-DO`, `BV-MAY-CHAN-THANH`, `BV-DANG-IN-LAI-CHU`, `BV-THANH-SAU-THU-HOI`, `VS-KEU-CA-DA-XU-LY`, `BV-TEM-CHON-LY`, `VS-GUI-IN-LAI-SAI`, `BV-LAN-MOT-CONG-THUC`, `BV-VE-LAN`, `BV-VE-BILL-HD`, `BV-LAN-CUA-LENH`, `BV-DA-IN-THEO-LY`, `BV-LY-CUA-LENH`, `BV-HOI-XONG`, `BV-CHI-LY`, `BV-BAO-DA-IN`, `BV-BILL-BAN`, `BV-CHI-LOAI`, `BV-GUI-LOI-VE-TRINH-DUYET`, `BV-IN-TAY-SAU`, `VS-KEU-MOI-LAN`, `BV-LAYOUT-THANH`, `BV-GUI-TRAM`, `BV-ROUTE-VE`, `BV-TEM-LAN`, `BV-PHIEU-LAN`, `BV-CAT-TUNG-LIEN`, `VS-TSPL-KHONG-DAO`, `VS-HET-GIAY-NHAM`, `BV-HOI-SAU-IN`, `VS-IN-HAI-LAN`, `BV-NHIP-KEP`, `VS-MO-CONG`, `BV-BAO-XONG-GOI-LAI`, `BV-KHOA-SAI-BAO`, `BV-KIEM-BAM-NODE`.
HEAD ĐÃ KIỂM: 56fa019d
