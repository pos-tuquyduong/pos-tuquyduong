# HIEN-THI-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (12.12.2026 07:56 giờ VN)
- Nhánh: viec/HIEN-THI-1 · cây sạch
- HEAD 801454d · FETCH_HEAD 801454d (bằng nhau — không kéo)
- git log --oneline -3:
  801454d PHIEU: HIEN-THI-1 — iPhone: thanh Xem giỏ bị che, rà soát hiển thị (chủ quán báo 12.12 07:54)
  d03494d Merge pull request #223 from pos-tuquyduong/viec/SDC-MA-1
  e33ab8a PHIEU: SDC-MA-1 — ghép nối đuôi sau DON-THU-2 (#222), HEAD ĐÃ KIỂM af5a1858

## Đo trước khi sửa (K1)
- Máy chủ thật + kho tạm (gia_lap), client/dist gốc, Chromium 390×844 giả lập safe-area 47 / 34 (env() thay trong CSS được phục vụ):
  có dải trạm in → đáy thanh "Xem giỏ" 776 > vạch 721 (đỉnh nút tròn); trang cuộn thừa 56 px = chiều cao dải. Không dải → 720 ≤ 721.
- Giả thuyết phiếu đúng một phần: dải "Đang bán không kiểm kho" KHÔNG làm tụt — nó nằm trong cột món (`BanHangMoi.jsx`, `<DaiBanKhongKiem />` đầu `cotMon`).
  Thủ phạm là các dải của khung chung (`Layout.jsx`: `.khu-dai` — mất mạng / trạm in / Ahamove — và `DaiViec`) nằm trên `.bh`.
- Lỗi thứ hai cùng khuôn đo được: tấm chọn món (`.bh-khung` trượt từ đáy) — nút cuối "Xoá khỏi giỏ" đáy 828 > 810 (vùng vạch Home) ở 390×844.

## Bảng chỗ vá → đột biến (viec/HIEN-THI-1/dot_bien.py — 33/33 ĐÚNG sau vòng sửa 1)
| Chỗ vá | Đột biến |
|---|---|
| `banHang.css` @media điện thoại: `.bh { flex: 1; min-height: 0; height: auto; padding: 0 10px }` (dist + nguồn) | BV-quay-lai-phep-tru-co-dinh · BV-bo-flex-1 · VS-flex-0-khong-gian · VS-bo-min-height-0 · VS-giu-them-phep-tru-sau-flex · BV-nguon-quay-lai-phep-tru |
| `banHang.css` @media điện thoại: `.o-ban-hang .main-content { display: flex; flex-direction: column; height: 100vh→100dvh − env(top); … }` | BV-bo-khung-cot-flex · VS-khung-cot-ngang · VS-khung-chi-100vh-khong-dvh · VS-khung-dvh-khong-tru-thanh-gio · VS-khung-min-height-khong-chot-cao · VS-khung-ro-ra-may-tinh · VS-cho-day-hai-lan |
| vòng 1 — cùng luật: `overflow-y: auto` (cuộn dự phòng, màn báo lỗi dài) | BV-bo-cuon-du-phong · VS-cuon-an-hidden · BV-nguon-bo-cuon-du-phong |
| vòng 1 — `index.css` `.thanh-luu` padding dưới `calc(10px + env(safe-area-inset-bottom))` | BV-thanh-luu-bo-env · VS-thanh-luu-env-o-canh-tren · BV-nguon-thanh-luu-bo-env |
| vòng 1 — `banHang.css` màn kết thúc một cột `.bh-hai-trang .bh-xong` cuộn trong khung (height 100%, overflow-y, con flex-shrink 0, lề tự động) | BV-xong-bo-cuon · BV-xong-bo-cao-100 · VS-xong-de-con-co-lai · VS-xong-giu-center-trong-khung-cuon · BV-nguon-xong-bo-cuon |
| `banHang.css`: `.bh-khung:not(.bh-noi) { padding-bottom: calc(1rem + env(safe-area-inset-bottom)) }` | BV-bo-cho-vach-home · VS-cho-vach-home-thieu-env · VS-dien-thoai-dat-lai-padding-khung · BV-nguon-bo-cho-vach-home |
| nối khung (`Layout.jsx` lớp `o-ban-hang`, có sẵn) + bộ kiểm gọi bài | BV-layout-bo-lop-o-ban-hang · BV-bo-chay-bai-khoi-bo-kiem |
| đối chứng ngược K5 (đổi vô hại → phải XANH) | K5-flex-viet-day-du · K5-doi-thu-tu-khai-bh · K5-them-luat-vo-hai |

Tầng Chromium (phần D, ngoài SỐ CA): "quay lại phép trừ" = code gốc → 25/72; "bỏ flex:1" trên dist đã vá → D6 đỏ 9 ca; gỡ `overflow-y:auto` → D7 đỏ 3 ca;
gỡ `flex-shrink:0` của màn kết thúc → D8 đỏ 3 ca (bang_chung_do.txt mục 4).

## Phát hiện (không sửa — ngoài việc hoặc lớn)
- Hàng tiêu đề màn Bán hàng ở 390 px khi có nút "Tạm dừng": tên quán cắt còn "Tứ Qu…" (dấu … có chủ ý, mọi nút trọn, không tràn ngang — đo bằng chup_man).
  Muốn hiện đủ tên là thiết kế lại hàng tiêu đề → hỏi chủ quán / sửa bản mẫu trước (CLAUDE.md mục 9), không làm ở đây.
- Màn Khách 390 px: chữ gợi ý ô "SĐT khách chưa có trong danh sách" dài hơn ô nên bị cắt (chỉ chữ gợi ý, ô và nút "Cấp mã" trọn).
- Phiếu ghi Phạm vi `tu_thu/**` nhưng thư mục thật là `cong_cu/tu_thu/` (cổng so nguyên văn) — việc này không sửa bộ tự thử; công cụ chụp đặt ở `viec/HIEN-THI-1/chup_man.js`.
- `elementFromPoint` ở TÂM nút không bắt được nút bị che MỘT PHẦN: D3 trên gốc báo "không che: true" cho "Đã nhận tiền" dù đáy nút 751 đã nằm dưới đỉnh thanh
  đáy 746 (390×844: 844 − 34 − 64) — tâm nút còn ở trên. Bài này vì thế so thêm toạ độ đáy với vạch. Bài cũ nào chỉ dựa elementFromPoint ở tâm để nói
  "không bị che" có cùng giới hạn (chưa rà từng bài — đề xuất ở ## Bài học).
- Bảng / máy tính bảng (≥ 769 px) còn CÙNG khuôn phép trừ cố định: `.bh { height: calc(100vh - 90px …) }` không trừ dải phía trên. Phiếu chốt
  "≥ 769 px không đổi" nên không sửa; muốn đồng bộ thì mở việc riêng (đo ở 1024 × có dải trạm in).
- Máy giả lập (gia_lap) không nối được SX → giá giỏ hiện "đang tính…" một lúc, nút "Đã nhận tiền" chỉ bật sau khi chọn "Đúng tiền". Không phải lỗi bố cục.
- Lỗi CÓ SẴN tìm ra ở vòng 1 (cùng khuôn, phiếu yêu cầu rà "mọi nút cuối màn … In"): màn kết thúc sau khi thu ở điện thoại — nút "Đơn mới"
  nằm dưới thanh đáy (390×844: đáy 791 > 721), trên gốc cũng vậy. Đã vá trong phạm vi (`banHang.css`, chỉ chế độ một cột `.bh-hai-trang`).
- Soát lần 1 gợi ý: vế 2 của A6 trùng A5 — giữ (A6 vế 2 canh cả `.main-content`, A5 chỉ `.bh`); B2 regex soi JSX — giữ, ghi lại: ai đổi cấu trúc
  `BanHangMoi.jsx` chỗ thanh "Xem giỏ" thì sửa B2 theo (K2: in chuỗi thật trước khi kết luận).
- Phần D của `thu_HIENTHI1.js` chạy trong MỌI `npm test` (~30–70 s). Quá hạn 110 s thì in "CHƯA KIỂM" và không đỏ — đúng khuôn thu_DONHOP1
  nhưng dễ thành xanh oan khi máy bận. Đề xuất chung cho bộ kiểm (ngoài việc này): bộ kiểm đếm dòng "CHƯA KIỂM" của bài thật thành CẢNH BÁO.

## Kiểm (bước 6)
- `npm test -- --day-du` (sau vòng sửa 1, trước ca D8): ĐẾM PASS 226 · FAIL 0 · CẢNH BÁO 2 — hai cảnh báo có sẵn ở file không đụng
  (packages.js GET có lệnh ghi; chú thích trỏ số dòng cứng 6 > 5 ở server/kho/tinh.js, thu_P20.js, thu_P26c.js). Dòng bài: "✓ bài chạy thật
  cong_cu/thu_HIENTHI1.js xanh (30.7 s)". Lần chạy đầu (kho nông) đỏ 5 ở thu_BH2 / thu_SAOLUUDEM1 / thu_NDAPI1 vì thiếu lịch sử git — sau
  `git fetch --unshallow` thì xanh; 5 ca cũ của GIAODIEN5 / GIAODIEN4b đã viết lại (§6.8).
- `bash ban_mau_pos/chay_thu.sh` → TỔNG: 266 đạt · 0 hỏng. `git diff --stat 801454d HEAD -- ban_mau_pos server` rỗng.
- Ngân sách: CSS / JSX ~22 dòng (≤ 60). Phần thử VƯỢT (~150): thu_HIENTHI1.js ~350 + chup_man.js 120 + dot_bien.py ~140 — vì phần D đo thật
  3 cỡ × 3 mức dải + 4 ca màn đặc biệt (D4, D7, D8) và bộ đột biến 33 tên; không cắt vì mỗi ca bắt một đột biến riêng.

## Soát độc lập — lần 1 (agent general-purpose, /ra-soat, 12.12 ~08:27 giờ VN) — chép nguyên văn

KHÔNG ĐẠT

Tóm tắt: bản vá CSS đúng hướng và đúng ở các ca mà phiếu nêu. Mình chạy lại thì thấy: bài thử 20/20 và Chromium 66/66 trên HEAD; phần tĩnh trên gốc ra 5 đạt · 15 hỏng; đột biến 22/22; build lại ra đúng tên băm của dist. Có 1 lỗi nhẹ do chính bản vá gây ra (màn báo lỗi ở Bán hàng trên máy nhỏ). Phiếu còn thiếu bằng chứng ở 2 mục nghiệm thu, và có vài chú thích hoặc tên ca không đúng với code. Không đụng tiền.

LỖI TÌM ĐƯỢC:
1. client/src/pages/BanHang/banHang.css:145 — `.o-ban-hang .main-content` bị chốt cao cố định nhưng không có `overflow`. Nội dung không phải `.bh` cao hơn khung thì phần tràn nằm DƯỚI thanh đáy và không cuộn ra được, vì đệm dưới `--chua-duoi` (index.css:697) không được cộng sau phần tràn. Trước bản vá thì khung tự giãn ra. Luồng gặp lỗi: ErrorBoundary ở màn Bán hàng (Layout.jsx:261, fallback ErrorBoundary.jsx:40–125) khi mở "Chi tiết kỹ thuật". Mình đo bằng khung tĩnh có markup thật và CSS dist, ở cỡ 375×667 có 1 dải: HEAD đáy khối chi tiết 614 > vạch 578 (che 36 px); gốc 524 ≤ 578 (ổn). Thêm `overflow-y: auto` vào chính luật này thì đo lại ra 524 ≤ 578, còn ca 390×844 vẫn ổn. Hậu quả nhẹ: chỉ là màn lỗi, nút "Tải lại trang" vẫn thấy. Phần D không có ca nào cho luồng này. — K5
2. client/src/index.css:794 — chú thích mới ghi "chỉ .main-content padding-bottom đọc --chua-duoi" là sai. index.css:949 (`.chuong-noi`) và :954 (`.thong-bao-giua`) cũng đọc biến này; chính ke_hoach.md mục K4 đã liệt kê hai chỗ đó. Nên ghi: "chỗ CHỪA chỉ ở .main-content; .chuong-noi / .thong-bao-giua đọc để đặt vị trí". — K1 (chú thích là khẳng định)
3. cong_cu/thu_HIENTHI1.js:5 và :20, cùng mọi ca "[· 2 dải]" — tên ca nói "2 dải phía trên", nhưng dải 2 ("Đang bán không kiểm kho") nằm TRONG `.bh-cot-mon` (BanHangMoi.jsx:437–438), như ke_hoach.md tự xác nhận. Vì vậy ca 2 dải đo y hệt ca 1 dải (đáy 720, 577, 808). Không ca D nào bật DaiViec hay DaiMang (Layout.jsx:252, :256), trong khi DaiViec chính là lý do kế hoạch loại phương án B. Hệ quả: phương án B (trừ `--cao-dai`) sẽ XANH toàn bộ phần D; chỉ phép tĩnh A5 bắt được nó. Khung tĩnh của mình xác nhận bản vá xử lý đúng khi có trạm in + Cần duyệt + mất mạng (đáy 720 ≤ 721, gốc 828 và 868). Tức code đúng, còn bài thử thì gọi tên sai thứ nó đo. — K3
4. client/src/index.css:971 — `.thanh-luu` (thanh "Có thay đổi chưa lưu" ở Cài đặt) là thanh cố định `bottom: 0`, đệm 10px, không có `env(safe-area-inset-bottom)`. Trên iPhone nút Lưu nằm trong vùng vạch Home 34 px, cùng khuôn với lỗi tấm chọn món vừa vá (D4). Chỗ này chưa sửa, cũng chưa ghi Phát hiện. Ảnh rà soát Cài đặt không bắt được vì chỉ chụp khi chưa có thay đổi. — K4
5. viec/HIEN-THI-1/trang_thai.md:36 và bang_chung_do.txt:42 trỏ tới "## Bài học" của trang_thai.md, nhưng trong file chưa có mục đó. — K1 / K7 (giao nhận)
6. Ảnh làm bằng chứng còn yếu:
   - anh/truoc_ban_hang_mon.jpg và sau_ban_hang_mon.jpg chụp lúc giỏ rỗng, nên không thấy thanh "Xem giỏ". Đây chính là lỗi chủ quán báo mà bộ ảnh không cho thấy.
   - sau_ban_hang_gio.jpg chụp lúc giá còn "Đang tính…", còn ảnh trước đã có 10.000đ, nên hai ảnh không cùng trạng thái để so.
   (Ảnh 1024 / 1280 thì trước và sau trùng md5 — đạt.)

NGHI NGỜ:
- Trên iOS Safari thật: `.bh-khung` là khung flex có `overflow-y: auto`; chưa chắc WebKit tính `padding-bottom` vào vùng cuộn khi khung chọn món dài phải cuộn. Chromium có tính (D4: 794 ≤ 810).
- Phần D chạy trong mọi lần `npm test` (kiem_tra_truoc_khi_giao.js:1100), thêm khoảng 60–70 s; hạn 110 s, `canhGan` = false. Máy bận mà quá hạn thì bài chỉ in CHƯA KIỂM và vẫn xanh — dễ thành "xanh oan" mà không ai thấy. Nên đo chạy riêng, bật `canhGan`, hoặc cân nhắc dời phần D sang `--day-du`.
- Chế độ hai cột ở ≤ 768 px (kiểu "Máy tính bảng" trên điện thoại) không có ca D. Đọc code thì thấy không đổi (banHang.css:13–16), nhưng chưa đo.
- Safari mở dạng tab (không phải PWA): `.app-layout` vẫn min-height 100vh (index.css:95) còn khung là 100dvh, nên trang cuộn được đúng khoảng chênh của thanh công cụ. Gốc cũng y hệt nên không phải lỗi mới; bản PWA không bị.

NGHIỆM THU: 4/6 mục có bằng chứng · mục thiếu: (2), (6)
1. Bố cục co giãn, MỘT chỗ chừa thanh đáy, không số cứng mới — CÓ: banHang.css:145–146; A1–A6 a/b; dot_bien.py 22/22 (mình chạy lại).
2. Thanh "Xem giỏ" và mọi nút cuối màn (Thu tiền, In, KhungChonMon, PIN, popup) ở 3 cỡ × 0/1/2 dải × giỏ 1/12 món — THIẾU MỘT PHẦN:
   - Có: Xem giỏ D1 đủ 18 tổ hợp; nút cuối giỏ D3; KhungChonMon D4.
   - Chưa có: PIN và popup (kế hoạch tự ghi CHƯA KIỂM); nút "In hoá đơn" ở ManKetThuc.jsx:75 không có ca nào.
   - "2 dải" thực chất chỉ là 1 dải phía trên (lỗi 3).
3. Ảnh mọi màn chính 390×844, ghi vào anh/ — CÓ: 18 ảnh trước + 18 ảnh sau. Kèm lưu ý chất lượng ở lỗi 6 và việc .thanh-luu bị sót (lỗi 4).
4. ≥ 769 px không đổi — CÓ: A7; md5 ảnh trước/sau trùng ở ban_hang_mon / don / kho, cỡ 1024 và 1280.
5. Bài Playwright đo getBoundingClientRect, đỏ trên gốc, xanh sau vá, đột biến bỏ flex:1 hoặc quay lại phép trừ thì ĐỎ — CÓ:
   - HEAD 66/66 (mình chạy lại).
   - Gốc phần tĩnh 5 đạt · 15 hỏng (mình chạy `--goc`).
   - Gốc phần D: theo bang_chung_do.txt mục 2. Mình không chạy lại được vì hook chặn chép node_modules, nhưng khung tĩnh của mình tái hiện đúng số 776 > 721 trên CSS gốc.
   - Đột biến tầng Chromium: theo bang_chung_do.txt mục 4.
6. Không đổi hành vi, không đổi ban_mau_pos, `chay_thu.sh` 266/0 — THIẾU: `git diff 801454d^ HEAD -- ban_mau_pos server` rỗng, nhưng không thấy chỗ nào ghi đã chạy chay_thu.sh và ra 266/0.

Các mục soát khác:
- Đường tiền: chỉ đổi client/src (CSS), client/dist, cong_cu, viec, cùng 1 dòng ở kiem_tra_truoc_khi_giao.js. Không đụng server/ — đạt.
- P1 (dist): dist/index.html trỏ tới index-BrRXPgx5.css, trong đó có đủ 3 luật mới. Build lại vào scratchpad ra đúng index-BrRXPgx5.css và index-BIGRBgL2.js. File JS chỉ đổi tên, nội dung giống 100% — khớp nguồn.
- K3 marker: bài thử không dựa vào marker nào (chú thích bị bóc trước khi phân tích). Phép tĩnh kiểm luật cũ VẮNG mặt (A5, A6 đỏ trên gốc).

Đơn giản:
- banHang.css:146–147: hai luật `.bh {}` đứng liền nhau trong cùng @media, gộp được thành `.bh { flex: 1; min-height: 0; height: auto; padding: 0 10px; }` (nhớ sửa neo trong dot_bien.py).
- Ngân sách phiếu cho phần thử khoảng 150 dòng; thực tế thu_HIENTHI1.js 275 dòng + chup_man.js 120 + dot_bien.py 123.
- Vế 2 của A6 (thu_HIENTHI1.js:90) trùng với A5.
- B2 (:116–117) là regex dài soi cấu trúc JSX mà việc này không đổi — giòn, dễ đỏ oan kiểu K2 khi người khác sửa BanHangMoi.
- Đề xuất: đổi dải 2 của phần D sang DaiViec (giả lập API việc) thay cho dải bán không kiểm kho — cùng số ca mà đo đúng thứ tên ca nói.

CHƯA SOÁT ĐƯỢC:
- Phần D chạy trên cây gốc: hook chặn symlink và chép node_modules; mình kiểm thay bằng khung tĩnh.
- `bash ban_mau_pos/chay_thu.sh`, `npm test`, `--day-du` và `node tu_chay/cong.js chay`: không nằm trong danh sách được chạy, và trang_thai.md cũng chưa ghi kết quả.
- iPhone Safari thật (dvh / lvh, vùng cuộn của `.bh-khung`), màn PIN / QR thật, nút In ở màn kết thúc.

BÀI HỌC:
- KHOÁ: thêm ca D "màn lỗi ErrorBoundary ở màn Bán hàng, nội dung cao hơn khung, cỡ 375×667" — mọi khung chốt chiều cao phải chứng minh phần tràn cuộn ra khỏi thanh đáy được.
- KHOÁ: ca "n dải phía trên" phải bật đúng dải của khung chung (DaiMang / ThanhTramIn / DaiViec), kèm phép kiểm mỗi dải nằm ngoài `.bh`.
- KHOÁ: phép tĩnh quét mọi luật `position: fixed` có `bottom: 0` mà thiếu `env(safe-area-inset-bottom)` — hiện còn `.thanh-luu`.
- NGUYÊN TẮC (K5): đổi một khung từ "cao theo nội dung" sang "cao cố định" thì liệt kê MỌI thứ có thể vẽ trong khung đó, kể cả màn lỗi / ErrorBoundary và trạng thái tải.
- NGUYÊN TẮC (K3): đo xong mà kết luận "dải X không đẩy khung" thì đổi luôn tên ca và tổ hợp thử theo kết luận đó; không giữ tên ca theo giả thuyết cũ của phiếu.
- NGUYÊN TẮC (K1): sửa chú thích "chỉ A đọc biến V" thì grep biến V ngay trong lượt đó.

## Vòng sửa 1 (theo soát lần 1)
| Lỗi soát | Đã làm |
|---|---|
| 1 · khung cao cố định không cuộn (màn báo lỗi) — K5 | `overflow-y: auto` trên `.o-ban-hang .main-content`; ca D7 (khối tràn 40 px — tràn ít, còn trong hộp khung, mới là ca che thật; khối 1500 px thì trang tự cuộn nên đột biến SỐNG); A9; 3 đột biến |
| 2 · chú thích index.css sai — K1 | sửa: "chỗ CHỪA chỉ ở .main-content padding-bottom; .chuong-noi / .thong-bao-giua đọc --chua-duoi để ĐẶT VỊ TRÍ" (grep `--chua-duoi`: 3 chỗ đọc) |
| 3 · "2 dải" gọi sai — K3 | dải 2 = dải việc thật của Layout (DaiViec, route `/viec/tom-tat` trả một kết quả huỷ) + trạm in; gốc nay đỏ 126 px ở mức 2 (trước 56) |
| 4 · `.thanh-luu` không chừa vạch Home — K4 | `padding: 10px 16px calc(10px + env(safe-area-inset-bottom))`; A10 (tĩnh); 3 đột biến. Đo Chromium: CHƯA (thanh chỉ hiện khi Cài đặt có thay đổi) |
| 5 · thiếu ## Bài học | viết ở cuối file |
| 6 · ảnh giỏ rỗng / khác trạng thái | ảnh `anh/truoc_co_mon_*` · `sau_co_mon_*`: Bán hàng có món + 2 dải thật, giỏ, khung chọn món, màn kết thúc — chụp bằng chính bài thử (`--anh`), cùng kịch bản trước / sau |
| Nghiệm thu (2) thiếu nút In | ca D8: thu tiền mặt thật trên kho tạm → màn kết thúc. TÌM RA lỗi có sẵn (nút "Đơn mới" dưới thanh đáy) → vá `.bh-hai-trang .bh-xong`; A11; 5 đột biến |
| Đơn giản: hai luật `.bh {}` | gộp thành một (neo đột biến sửa theo) |
| Nghiệm thu (6) thiếu ghi chay_thu | ghi ở ## Kiểm: 266/0 |
