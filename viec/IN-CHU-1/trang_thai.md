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
