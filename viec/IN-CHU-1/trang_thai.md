# IN-CHU-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh `viec/IN-CHU-1`, cây sạch. HEAD `206d750` = FETCH_HEAD `206d750` → không kéo.
- `git log --oneline -3` lúc mở phiên:
  - `206d750 PHIEU: IN-CHU-1 — tieu de khoi cai dat in bill noi ro in tren bill`
  - `4240f48 Merge pull request #190 from pos-tuquyduong/viec/ANH-APP-1`
  - `c41049f ANH-APP-1: chat ban 48 — HEAD DA KIEM 20e2093b`
- Kho nông → `git fetch -q --unshallow origin viec/IN-CHU-1` trước `npm test` (is-shallow = false sau đó).

## Đã làm
- `client/src/pages/InvoiceSettings.jsx`: 7 `title` → "Đầu bill / Đơn hàng / Khách hàng / Bảng món / Thanh toán / Chữ ký / Cuối bill — in trên bill";
  7 chú thích JSX `{/* HEADER Section */}` … → `{/* Khối <tên mới> */}`; `SectionHeader` tách đuôi "— …" vào span `white-space: nowrap`,
  dấu cách trước "—" để NGOÀI span (chỗ xuống dòng khi hẹp). `id` / khoá cài đặt không đổi. `client/dist` build lại.
- `cong_cu/thu_INCHU1.js` (mới) + một dòng `chayBaiThat` trong `kiem_tra_truoc_khi_giao.js`.
- K4: `grep -rn 'HEADER\|FOOTER' client/src` → còn `client/src/components/InvoicePreview.jsx:142, :624` — chú thích JSX của khung TỜ IN (không hiện
  trên màn, không phải lời hướng dẫn; phiếu cấm đổi phần in ra giấy) → để nguyên. Không bài thử cũ nào khoá chuỗi tiêu đề cũ (grep `cong_cu`, bộ kiểm rỗng).

## Đo 390 px (Chromium, gia_lap, client/dist)
- Trước khi chọn phương án: gán chữ mới vào DOM bản cũ → khối có 4 nút căn ("Đơn hàng", "Chữ ký") gãy "… in trên / bill".
- Bản vá đầu (e3976a2, dấu cách trong span) → ảnh chụp lộ "Đơn / hàng — in trên bill"; bài thử bản đầu KHÔNG bắt (D3 đếm ô chữ, không đếm dòng).
- Bản vá cuối (432c437): "Đơn hàng" / "— in trên bill" hai dòng gọn; 5 khối 3 nút một dòng; không tràn ngang, trang không cuộn ngang.

## Chỗ vá → đột biến (`viec/IN-CHU-1/dot_bien.py`, 11/11 BẮT, đối chứng 15 đạt · 0 hỏng — chạy lại sau vòng sửa 1 ở 0e90a909)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| span nowrap của đuôi | VS-DUOI-GAY | A3b |
| dấu cách ngoài span (lỗi thật đã gặp) | VS-CACH-TRONG-SPAN | A3b |
| tách tên / đuôi bằng " — " | VS-TACH-SAI | A3a |
| chỉ vẽ đuôi khi có " — " (K5) | VS-DUOI-RONG | A3c |
| tiêu đề Đầu bill (hết HEADER) | VS-HEADER-CU-CON | A4 (+A1a) |
| khoá cài đặt `id` giữ nguyên | VS-DOI-KHOA | A2 |
| tiêu đề Cuối bill | BV-TIEU-DE-CU | A1g |
| chú thích JSX | BV-CHU-THICH-CU | A5a |
| cả phần tách đuôi | BV-DUOI-BO | A3b |
| bộ kiểm gọi bài | BV-BO-KIEM | A6 |
| chữ HEADER / FOOTER ở file KHÁC (A4 quét cả client/src — soát độc lập vòng 1) | VS-FOOTER-FILE-KHAC | A4 (một mình) |

## Soát độc lập — vòng 1 (/ra-soat, agent riêng, trên HEAD 6e02aab) — chép nguyên văn

```
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:  viec/IN-CHU-1/trang_thai.md (cả file, 36 dòng) — chưa ghi kết quả npm test / --day-du / cong.js chay, mà phiếu A3 (phieu.md:17) đòi cả ba ĐẠT; cũng chưa có 1–3 thao tác cho chủ quán thử tay (LUAT_XAY_APP §6.4), chưa có báo cáo 7 mục (CLAUDE.md §7). Bản nháp, chưa commit — K6/K7
               viec/IN-CHU-1/ke_hoach.md:40 — danh sách đột biến cũ, ghi 6 (thiếu VS-CACH-TRONG-SPAN, VS-DUOI-RONG, VS-DOI-KHOA, BV-BO-KIEM) trong khi dot_bien.py:20-31 và trang_thai.md:24-36 ghi 10. Chưa cập nhật mọi con số sau vòng sửa — K1 (bổ sung 11.11) / K4
               viec/IN-CHU-1/bang_chung_do.txt:63 — gọi A3a là ca "phải KHÔNG đổi". Sai: A3a xanh trên gốc chỉ vì gốc vẽ {title} nguyên văn; nó khoá cách tách tên / đuôi MỚI (VS-TACH-SAI bắt). Nhãn sai, không hại hành vi — K1
NGHI NGỜ:      cong_cu/thu_INCHU1.js:79 (A4) — không đột biến nào cho thấy A4 bắt MỘT MÌNH: VS-HEADER-CU-CON và BV-TIEU-DE-CU đều bị A1a/A1g bắt cùng lúc, và không đột biến nào cài HEADER vào file KHÁC ngoài InvoiceSettings.jsx — đúng phần quét cả kho mà phiếu A2 cần. Mã đơn giản nên rủi ro thấp, nhưng theo K3 chưa được chứng minh.
               cong_cu/thu_INCHU1.js:95-104 (phần S) — danh sách file cho phép viết cứng, hẹp hơn Phạm vi của phiếu (phieu.md:27-32 cho cả client/src/**/*.jsx và cong_cu/thu_*.js). Nếu một commit "IN-CHU-1:" sau này sửa file hợp lệ khác, bài báo ĐỎ oan (K2). Sau khi gộp, mỗi lần npm test vẫn chạy git log --grep trên toàn bộ lịch sử.
               InvoiceSettings.jsx:291 — title.split(" — ")[1] làm mất mọi thứ sau dấu " — " thứ hai. Không tiêu đề nào hiện có hai dấu, nên chỉ là lỗ lý thuyết.
NGHIỆM THU:    2/3 mục có bằng chứng · mục thiếu: A3 (một phần)
               - A1 CÓ: thu_INCHU1.js:63 (A1a–g so BẰNG từng chữ phiếu), :64 (A2 id / khoá giữ nguyên), :80-84 (A5a/b chú thích JSX), D1–D4 Chromium 390 px; không đổi chữ in giấy: diff không đụng InvoicePreview.jsx, có S1.
               - A2 CÓ: A4 (thu_INCHU1.js:75-79) + ke_hoach.md:9-12; tự git grep lại cả kho, chỉ còn InvoicePreview.jsx:142/:624 (chú thích tờ in); không bài thử cũ phải sửa.
               - A3 THIẾU một phần. Đã có: đỏ trên gốc (bang_chung_do.txt:45-62, tự chạy lại xác nhận); số ca giống nhau có / không Chromium (thu_INCHU1.js:87-89 in SỐ CA trước phanD, D không cộng vào dat/hong); S1; unshallow (trang_thai.md:9); build dist (commit 432c437). Chưa có: kết quả npm test, --day-du, cong.js chay.
CHƯA SOÁT ĐƯỢC: kết quả npm test -- --day-du (đang chạy nền, không xem được đầu ra; người gọi dặn không chạy lại) và node tu_chay/cong.js chay (không chạy, vì nó gọi lại bộ kiểm). Chưa tự dựng lại bản vá đầu e3976a2 để kiểm câu bang_chung_do.txt:73-75 (D3b [1,2,1,1,1,2,1]). Không xem được trên điện thoại thật.
BÀI HỌC:       KHOÁ — đột biến cho một phép quét "cả kho" (kiểu A4) phải cài mẫu cấm vào một file KHÁC file đã có ca so bằng; nếu không, phép quét chưa từng được chứng minh bắt một mình.
               NGUYÊN TẮC — kiểm "file ngoài Phạm vi" trong bài thử là lặp lại cổng A6 (tu_chay/cong.js:202-205) và dễ lệch Phạm vi của phiếu; nên dựa vào cổng thay vì viết cứng danh sách trong bài thử.
               NGUYÊN TẮC — sau mỗi vòng sửa, đồng bộ ke_hoach.md (danh sách đột biến) với dot_bien.py; nhãn "ca phải KHÔNG đổi" chỉ dùng cho ca khoá hành vi cũ.
```
Gợi ý gọn hơn của người soát (không bắt buộc): tách `const [ten, duoi] = title.split(" — ")` một lần; bỏ phần S vì cổng A6 đã canh Phạm vi.
(Người soát tự chạy: thu_INCHU1 15/15 + D/S xanh; dot_bien 10 BẮT; --cay-goc 4240f480 thoát 1, 3 đạt · 12 hỏng.)

## Vòng sửa 1 (0e90a909)
- Bộ kiểm (npm test lần 1, 204 đạt · 2 hỏng) bắt lỗi của mình: bài nạp gia_lap phải gọi kèm `MT_SACH` và đặt sau dòng khai báo `MT_SACH`
  (`thu_khoa_mt.js` M1 + phép "bài nạp gia_lap/chay.js chạy với môi trường sạch") → dời dòng `chayBaiThat('cong_cu/thu_INCHU1.js', MT_SACH)` xuống sau
  `thu_DONHOP1.js` (K8: lỗi ở dòng mình thêm, không đụng phép kiểm).
- Lỗi 2 (ke_hoach.md danh sách đột biến) → sửa, ghi đủ 11. Lỗi 3 (nhãn A3a) → sửa câu trong bang_chung_do.txt. Nghi ngờ A4 → thêm đột biến
  VS-FOOTER-FILE-KHAC (cài `getAlign('FOOTER')` vào InvoicePreview.jsx) — A4 BẮT một mình (11/11).
- Lỗi 1 (thiếu kết quả npm test / --day-du / cổng, thao tác thử tay, báo cáo 7 mục) → ghi ở các mục dưới.
- KHÔNG làm: bỏ phần S — phiếu A3 ghi rõ bài thử phải kiểm "không file nào ngoài Phạm vi đổi"; danh sách S hẹp hơn Phạm vi là CỐ Ý (phiếu "KHÔNG đổi
  chữ in ra giấy" — S1 canh InvoicePreview / hoaDon không bị đổi). S chỉ đọc commit "IN-CHU-1:" nên không bao giờ thấy việc sau. Tách split một lần: cần đổi
  SectionHeader từ `=> (` sang thân hàm — lợi đọc nhỏ, giữ nguyên. Theo phiếu ("đổi chữ thuần: không cần /ra-soat vòng 2+") không soát vòng 2.

## Kiểm (bước 6 + 11.4) — trên e9a680e0, cây sạch, kho đã unshallow
- `npm test` → `ĐẾM (không đoán): PASS 202 · FAIL 0 · CẢNH BÁO 1`. Cảnh báo duy nhất: "chạy thu_cong.js: không xác định được gốc chung với origin/main"
  (máy mây không có ref origin/main — môi trường, không phải việc này).
- `npm test -- --day-du` (trên 0e90a909, sau vòng sửa 1; các commit sau chỉ đổi viec/IN-CHU-1/) → `PASS 206 · FAIL 0 · CẢNH BÁO 1`, có dòng
  `✓ bài chạy thật cong_cu/thu_INCHU1.js xanh (2.7 s)`. (Lần chạy đầu trên 6e02aab: PASS 204 · FAIL 2 — thiếu MT_SACH, đã sửa ở vòng sửa 1.)
- `node cong_cu/thu_INCHU1.js` → SỐ CA 15 · 15 đạt · 0 hỏng; D1 D2 D3 D3b D4 ✓; S1 ✓ (9 file).
- `python3 viec/IN-CHU-1/dot_bien.py` → đối chứng 15 đạt · 0 hỏng; 11 BẮT · 0 SỐNG · 0 HỎNG · 0 LẠC.
- `node tu_chay/cong.js chay . 4240f480 HEAD viec/IN-CHU-1` →
✓ CỔNG CHẠY ĐẠT

## Thao tác để chủ quán thử tay trên điện thoại
1. Mở Cài đặt › Hoá đơn (`/invoice-settings`): 7 khối hiện "Đầu bill — in trên bill" … "Cuối bill — in trên bill", không còn HEADER / FOOTER.
2. Ở khối "Đơn hàng" và "Chữ ký" (có 4 nút căn lề): chữ xuống dòng gọn thành "Đơn hàng" / "— in trên bill", không đè nút.
3. Bấm tiêu đề một khối để thu / mở, đổi căn lề rồi "Lưu cài đặt", In thử một bill → tờ in y như cũ (chữ trên giấy không đổi).

## Nghiệm thu — đếm đủ 3 mục
- A1 7 tiêu đề đúng chữ phiếu, chú thích JSX đổi theo, không đổi khoá / chữ in, vừa 390 px → CÓ: A1a–g, A2, A5a/b (`cong_cu/thu_INCHU1.js`),
  D1–D4 + D3b Chromium 390 px, S1 (InvoicePreview / chữ in không đổi); đột biến VS-DOI-KHOA, BV-TIEU-DE-CU, BV-CHU-THICH-CU, VS-DUOI-GAY, VS-CACH-TRONG-SPAN.
- A2 grep cả client/src, bài thử cũ khoá chuỗi cũ → CÓ: ca A4 (quét *.js + *.jsx, bỏ chú thích) + đột biến VS-FOOTER-FILE-KHAC (bắt một mình);
  grep tay: còn `InvoicePreview.jsx:142, :624` là chú thích khung tờ in — để nguyên (phiếu cấm đổi phần in). Không bài thử cũ nào khoá chuỗi cũ → không bài cũ sửa.
- A3 bài thử đỏ trên gốc, số ca giống nhau có / không Chromium, unshallow, npm test, --day-du, cong.js, build dist → CÓ: `bang_chung_do.txt`
  (gốc 4240f480: 3 đạt · 12 hỏng; SỐ CA 15); D / S in ngoài SỐ CA; unshallow ở mục Đối chiếu; ba lệnh xanh ở mục Kiểm; dist build ở 432c437.

## Bài học
1. NGUYÊN TẮC (đề xuất, `KHUON_LOI.md` ngoài Phạm vi) — K3 · đo bố cục chữ: bản vá đầu (e3976a2) để dấu cách trước "—" TRONG span nowrap → gãy
   "Đơn / hàng"; bài thử bản đầu XANH OAN vì D3 đếm `getClientRects().length` (mỗi ĐOẠN chữ một ô, không phải mỗi dòng) — chỉ ẢNH CHỤP lộ lỗi.
   Chặn: phép "một dòng" đếm số `top` khác nhau; đo cả phần KHÔNG được bọc (tên khối), không chỉ phần vừa bọc; xem ảnh chụp thật trước khi tin số đo.
2. NGUYÊN TẮC (đề xuất, gộp vào câu K3 "Mỗi ca chặn chỉ vi phạm đúng một phép") — phép QUÉT cả thư mục cần một đột biến cài mẫu cấm vào file KHÁC file
   đã có ca so bằng (soát độc lập vòng 1: A4 chưa từng bắt một mình → VS-FOOTER-FILE-KHAC).
3. BỎ — thiếu `MT_SACH` khi gọi bài nạp gia_lap: bộ kiểm đã KHOÁ sẵn (`viec/TU-THU-1/thu_khoa_mt.js` M1 + phép MT_SACH) và bắt ngay ở lần npm test đầu.
4. BỎ — lệnh bị người gác chặn (B-BIMAT-CHU chạy bài có `process.env` chưa commit, B-PHANTICH `tee` / `; echo`, B-CD-VITRI, SED-I, B-CHUONGTRINH `env` /
   `time`, G0-NGOAI ghi file ngoài nháp): luật đã ghi trong skill / người gác, lỗi thao tác một lần, làm lại đúng dạng ngay.
5. BỎ — `ke_hoach.md` lệch danh sách đột biến sau vòng sửa: luật đã có (KHUON_LOI bổ sung 11.11 "sau mỗi vòng sửa cập nhật lại MỌI số"); người soát bắt, đã sửa.

## Báo cáo 7 mục
```
VIỆC:        IN-CHU-1 — màn Cài đặt hoá đơn: tiêu đề khối nói rõ "in trên bill" (bỏ HEADER / FOOTER)
ĐÃ SỬA:      client/src/pages/InvoiceSettings.jsx — 7 title → "<Đầu bill|Đơn hàng|Khách hàng|Bảng món|Thanh toán|Chữ ký|Cuối bill> — in trên bill",
             7 chú thích JSX → "Khối <tên>"; SectionHeader: đuôi "— …" trong span white-space:nowrap, dấu cách trước "—" ngoài span (xuống dòng gọn ở 390 px);
             client/dist build lại; kiem_tra_truoc_khi_giao.js — một dòng chayBaiThat('cong_cu/thu_INCHU1.js', MT_SACH); cong_cu/thu_INCHU1.js mới.
BÀI THỬ:     cong_cu/thu_INCHU1.js trên gốc 4240f480 → ĐỎ 3 đạt · 12 hỏng (A1a–g, A3b, A4, A5a/b, A6; D1, D3); sau vá → XANH 15 đạt · 0 hỏng, D1–D4 + D3b, S1 ✓.
             Đột biến 11/11 BẮT (VS-DUOI-GAY, VS-CACH-TRONG-SPAN, VS-TACH-SAI, VS-DUOI-RONG, VS-HEADER-CU-CON, VS-DOI-KHOA, VS-FOOTER-FILE-KHAC,
             BV-TIEU-DE-CU, BV-CHU-THICH-CU, BV-DUOI-BO, BV-BO-KIEM). npm test PASS 202 · --day-du PASS 206 · cổng: ✓ CỔNG CHẠY ĐẠT.
ĐÃ RÀ K4:    grep -rn "HEADER\|FOOTER" client/src → 4 chỗ: 2 tiêu đề (đã đổi) + InvoicePreview.jsx:142, :624 (chú thích khung TỜ IN, để nguyên — phiếu cấm đổi phần in);
             grep 7 tiêu đề cũ trong cong_cu + bộ kiểm → không bài cũ khoá (chữ "THANH TOÁN" ở thu_HD1 / thu_HDKH1 là chữ in trên tờ).
CHƯA KIỂM:   - Chưa thử trên điện thoại thật (Safari / Chrome Android, cỡ chữ hệ thống lớn) — chỉ Chromium 390 px; chủ quán thử tay 3 thao tác ở trên.
             - Chỉ đo 390 px (phiếu đòi); màn hẹp hơn (360 px) chưa đo.
             - Trong npm test chỉ thấy dòng tổng của bài (2.7 s); phần D / S thấy ✓ khi chạy thẳng `node cong_cu/thu_INCHU1.js`, không xem từng dòng D trong môi trường MT_SACH.
             - Phần S (phạm vi theo commit "IN-CHU-1:") cần lịch sử git: kho nông / bản git archive → "CHƯA KIỂM", không đỏ.
             - Soát độc lập chỉ 1 vòng (phiếu: đổi chữ thuần, không cần vòng 2+); vòng sửa 1 chưa được người soát xem lại.
GIT:         e9a680e0 IN-CHU-1: trang thai — doi chieu, do 390 px, dot bien, soat doc lap vong 1 + vong sua 1
             0e90a909 IN-CHU-1: bo kiem goi bai kem MT_SACH (bai nap gia_lap) + vong sua 1 soat doc lap (dot bien A4 o file khac, ho so dong bo)
             (commit ghi báo cáo này chỉ đổi viec/IN-CHU-1/trang_thai.md)
BÀI HỌC:     KHOÁ 0 · NGUYÊN TẮC 2 · BỎ 3 — chi tiết ở ## Bài học
```

HEAD ĐÃ KIỂM: e9a680e0

## Chat POS bàn 48 — ghép main + gộp
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 30903e69
