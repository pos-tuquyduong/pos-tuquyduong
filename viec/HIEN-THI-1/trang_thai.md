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

## Bảng chỗ vá → đột biến (viec/HIEN-THI-1/dot_bien.py — 39/39 ĐÚNG sau vòng sửa 2 + KHOÁ A12; các tên thêm ở vòng 2 ghi trong bảng Vòng sửa 2)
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
- `npm test -- --day-du` chạy 3 lần: (1) sau vòng sửa 1 trước ca D8; (2) HEAD 169de6ec sau D8; (3) HEAD 31fceb45 sau vòng sửa 2 —
  cả ba: ĐẾM PASS 226 · FAIL 0 · CẢNH BÁO 2, "✓ dist đã commit KHỚP với src hiện tại", "✓ bài chạy thật cong_cu/thu_HIENTHI1.js xanh (34.2 s)" (lần 3) — hai cảnh báo có sẵn ở file không đụng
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

## Soát độc lập — lần 2 (agent general-purpose, /ra-soat, 12.12 ~09:20 giờ VN) — chép nguyên văn

KHÔNG ĐẠT

Tóm tắt: phần CSS chạy đúng. Mình chạy lại: bài thử 26/26 cộng Chromium 72/72 trên HEAD; trên gốc ra 5 đạt · 21 hỏng và Chromium 25/72; đột biến 33/33; chay_thu 266/0. Không đụng tiền, không đụng server. Lý do chưa đạt: lỗi 5 của lần soát 1 ghi là "đã sửa" nhưng thật ra chưa sửa; mục nghiệm thu PIN / popup không có số đo, cũng không có dòng CHƯA KIỂM; công cụ rà soát ảnh (chup_man) đo sai vạch thanh đáy. Mọi lỗi đều NHẸ, nên làm được vòng sửa 2.

Kiểm từng lỗi của lần soát 1:
- Lỗi 1 (khung không cuộn): đã sửa. Có `overflow-y: auto` ở banHang.css:151. Ca D7 xanh trên HEAD và trên gốc, bang_chung mục 4b cho thấy D7 đỏ khi gỡ dòng này.
- Lỗi 2 (chú thích): đã sửa ở index.css:794. Mình grep `--chua-duoi` ra 3 chỗ đọc (697, 949, 954), khớp với chú thích.
- Lỗi 3 ("2 dải"): đã sửa trong bài thử. Mức 2 giờ là DaiViec thật (thu_HIENTHI1.js:189–194); trên gốc mức 2 lệch 126 px, mức 1 lệch 56 px. Riêng chup_man.js:3 vẫn gọi sai tên (xem lỗi 6 dưới).
- Lỗi 4 (`.thanh-luu`): đã sửa ở index.css:971 và có ca A10.
- Lỗi 5: CHƯA sửa (lỗi 1 dưới).
- Lỗi 6 (ảnh): đã có ảnh `*_co_mon_*`, chụp trước / sau cùng kịch bản.

LỖI TÌM ĐƯỢC:
1. viec/HIEN-THI-1/trang_thai.md:130 — bảng vòng sửa ghi "thiếu ## Bài học → viết ở cuối file", nhưng file dừng ở dòng 134 (dòng cuối của bảng), không có mục "## Bài học". Dòng :40 vẫn trỏ tới mục không tồn tại đó. Đây là lỗi 5 của lần soát 1 được báo đã sửa mà chưa sửa. — K1 / K7 — NHẸ
2. viec/HIEN-THI-1/chup_man.js:90 — tính vạch bằng `nav.offsetParent ? … : innerHeight`. Nhưng `.bottom-nav` là `position: fixed` (index.css:803), nên `offsetParent` LUÔN là null. Kết quả: vạch luôn = 844, phép "nút bị thanh đáy che" của công cụ rà soát ảnh không bao giờ bắt được phần bị che (vùng 721–844). Mình đo lại 9 màn bằng vạch đúng 721 (script nháp /tmp/claude-0/s/014660335205/scratchpad/soat2/do_man.js): không màn nào bị che khi cuộn tới đáy, nên kết luận vẫn đúng. Nhưng bằng chứng tự động của nghiệm thu 3 là xanh oan. — K3 — NHẸ
3. viec/HIEN-THI-1/ke_hoach.md:37 — ghi "Màn PIN, popup: CHƯA KIỂM (xem trang_thai.md)", nhưng trang_thai.md không có dòng CHƯA KIỂM nào cho PIN / QR / popup In. Popup In máy đo được: script nháp của mình bấm "In hoá đơn" ở 390×844 và popup mở bình thường. — K1 / K7 — NHẸ
4. viec/HIEN-THI-1/trang_thai.md:52–55 — mục "## Kiểm" ghi npm test / --day-du "(sau vòng sửa 1, trước ca D8)". Sau đó còn commit e234ebc5 (đổi CSS) và facc368b (build lại dist) mà không ghi lần chạy npm test / --day-du nào. Cũng chưa ghi `node tu_chay/cong.js chay` (LUAT §6.3), chưa có 1–3 thao tác để chủ quán thử tay (§6.4), chưa có mục CHƯA KIỂM cho iPhone Safari thật (điều này chỉ nằm ở đầu bài thử, thu_HIENTHI1.js:19). — K1 (số cũ sau vòng sửa) — NHẸ
5. client/src/pages/BanHang/banHang.css:19–25, :127 và client/src/index.css:971 — các luật mới nằm NGOÀI @media nên cũng chạy ở màn ≥ 769 px. Mình đo kiểu màn "Điện thoại" ở 1024×768: màn kết thúc ở gốc cao 766, tràn ra làm cả trang cuộn 88 px; ở HEAD cao 624, cuộn bên trong. Trên iPad có vạch Home, `.thanh-luu` cũng cao thêm. Phiếu chốt "≥ 769 KHÔNG đổi bố cục". Phép A7 (thu_HIENTHI1.js:97) và ảnh 1024 / 1280 chỉ phủ kiểu mặc định, còn trang_thai không ghi sự lệch này. Thay đổi này có lợi, nhưng phải ghi Phát hiện (hoặc đưa vào @media). — K5 / K1 — NHẸ
6. viec/HIEN-THI-1/chup_man.js:3, :51 — vẫn ghi "2 dải: trạm in + bán không kiểm kho". Ở màn Bán hàng, dải thứ hai nằm TRONG `.bh`, nên ảnh `sau_ban_hang_*` chỉ có 1 dải phía trên. Đây chính là lỗi 3 lần 1, mới sửa ở bài thử, còn sót ở công cụ chụp (bộ ảnh `co_mon_*` thì đúng). — K4 — NHẸ
7. client/src/pages/BanHang/banHang.css:152 — chú thích "GIAO-DIEN-5 B2: …tên quán và thẻ món không dính mép màn" lặp hai lần trên cùng một dòng, sót lại từ lúc gộp hai luật `.bh`. — đơn giản — NHẸ
8. viec/HIEN-THI-1/bang_chung_do.txt:52 — ghi "mục 2: 25/69", trong khi mục 2 (:31) và lần chạy lại của mình đều ra 25/72. — K1 — NHẸ
9. viec/HIEN-THI-1/dot_bien.py:52–57 — hai luật `.bh-hai-trang .bh-xong > :first-child / :last-child { margin-*: auto }` không có đột biến riêng. A11 có kiểm, nhưng bảng "mỗi chỗ vá → đột biến" không phủ hai luật này. Chạy Chromium cũng không bắt được: D8 chỉ đo lúc nội dung vừa khung (390: đáy 668 ≤ 721), chưa có ca màn kết thúc phải cuộn (ví dụ có gift card). — K3 — NHẸ
10. banHang.css:152 `min-height: 0` (A4) bỏ mức sàn 480 px cho cả điện thoại. Mình đo 667×375 (xoay ngang, mở Safari dạng tab; PWA đã khoá dọc ở manifest.json:9): cột món chỉ còn 154 px, lưới món còn một khe khoảng 30 px (ảnh /tmp/claude-0/s/014660335205/scratchpad/soat2/667x375_ngang_hai_cot_pos-tuquyduong.png). Ở gốc, `.bh` giữ 480 px và cả trang cuộn được 272 px. Đây là đánh đổi có chủ ý nhưng chưa ghi trong trang_thai. — K5 — NHẸ

NGHI NGỜ:
- index.css:972 `.thanh-luu-cho { height: 72px }`: thanh `.thanh-luu` nay cao thêm env(bottom), còn chỗ đệm 72 px thì giữ nguyên. Trên iPad (≥ 769, không có đệm dưới `--chua-duoi`), thanh khoảng 86 px > 72, nên có thể che khoảng 14 px cuối form khi cuộn tới đáy. Mình mới tính, chưa đo. Trên điện thoại không sao (đệm dưới 124 px).
- thu_HIENTHI1.js:153: phần D quá hạn 110 s thì in CHƯA KIỂM và vẫn xanh trong npm test (đã ghi Phát hiện ở trang_thai:48, chưa khoá).
- banHang.css:151: dòng dự phòng `calc(100vh - env(...))` cũng có env(). Quy ước E1f của thu_GIAODIEN4b là dòng dự phòng không dùng env(), mà E1f không liệt kê luật mới này. Thực tế gần như vô hại (trình duyệt hiểu dvh thì đều hiểu env).
- `.kho-chan` (kho.css:54, :63) là thanh `position: sticky; bottom: 0`. Mình đo thì thanh không dính đáy (đỉnh ở 1303 khi trang ở đầu) vì phần tử cha có overflow-x hidden, nên không bị thanh đáy che. Lỗi dính đáy có sẵn từ trước, không thuộc việc này.

NGHIỆM THU: 5/6 mục có bằng chứng · mục thiếu: (2)
1. Bố cục co giãn, MỘT chỗ chừa thanh đáy, không số cứng mới — CÓ: banHang.css:151–152, A1–A6, đột biến 33/33 (mình chạy lại).
2. Thanh "Xem giỏ" và mọi nút cuối màn ở 3 cỡ × 0/1/2 dải × giỏ 1/12 — THIẾU MỘT PHẦN: có D1 (18 tổ hợp), D3 (Thu tiền), D4 (KhungChonMon), D8 (In / Đơn mới). PIN / QR / popup In không có số đo và không có dòng CHƯA KIỂM (lỗi 3).
3. Ảnh mọi màn ở 390×844 — CÓ ảnh trước / sau. Phép đo tự động của chup_man sai vạch (lỗi 2); mình đo lại thì không màn nào bị che.
4. ≥ 769 không đổi — CÓ cho kiểu mặc định (A7, md5 ảnh trùng). Lệch ở kiểu "Điện thoại" / iPad có vạch Home, chưa ghi (lỗi 5).
5. Bài Playwright đỏ trên gốc / xanh sau vá / đột biến ĐỎ — CÓ: gốc phần D 25/72 và phần tĩnh 21 hỏng (mình chạy lại); HEAD 72/72 và 26/26; bỏ flex:1 → D6 đỏ (bang_chung mục 4a); dot_bien 33/33.
6. Không đổi hành vi, không đổi ban_mau_pos, chay_thu 266/0 — CÓ: mình chạy `bash ban_mau_pos/chay_thu.sh` ra TỔNG 266 đạt · 0 hỏng; `git diff --stat 801454d2^ HEAD -- server ban_mau_pos client/src/components BanHangMoi.jsx` rỗng; client/src chỉ đổi 21 dòng CSS.

Các mục soát khác:
- Đường tiền: không đụng server/, không đổi JSX — đạt.
- P1: dist/index.html trỏ tới index-B0ZRzTdQ.css. File này có đủ 7 luật mới, mỗi luật đúng 1 lần, và không còn luật cũ `.bh{height:calc(100dvh - var(--chua-duoi)…`. File JS chỉ đổi tên, nội dung giống 100% (git R100). Mình không build lại (theo lệnh).
- K4: grep `100d?vh` ra 13 chỗ, `bottom: 0` ra 15 chỗ — không còn thanh cố định ở đáy nào thiếu chừa vạch Home ngoài các chỗ đã nêu.
- K5: chế độ hai cột ≤ 768 (768×1024, 700×900) ở HEAD không cuộn cả trang, nút "Đã nhận tiền" không bị che, gốc thì cuộn thừa 56 px — tốt hơn. Popup In có z-index 1100 > thanh đáy 45, không bị overflow cắt. Kiểu "Máy tính bảng" ở 390 px: script của mình bấm thẻ món bị quá giờ ở cả gốc lẫn HEAD — chưa đo được.
- Bài cũ: thu_GIAODIEN5 81/81, thu_GIAODIEN4b 61/61 trên HEAD; bang_chung mục B có ca đỏ trên gốc.

Đơn giản:
- banHang.css:152: xoá chú thích lặp.
- thu_HIENTHI1.js:222, :289, :321: biểu thức tính vạch chép 3 lần → đưa `vach()` ra ngoài vòng lặp và dùng chung.
- Phần thử 348 + 120 + 139 dòng, so với ngân sách khoảng 150 dòng. Phần D thêm 30–70 s cho MỌI lần npm test → nên chỉ chạy ở `--day-du`, hoặc ghi lý do giữ lại.

CHƯA SOÁT ĐƯỢC:
- `npm test`, `--day-du` (so băm dist với src) và `node tu_chay/cong.js chay`: không chạy vì đang có npm test song song và lệnh cấm build.
- iPhone Safari thật (dvh, vùng cuộn của `.bh-khung` trên WebKit), màn PIN / QR thật, Android có bàn phím mở.
- Chiều cao thật của `.thanh-luu` trên iPad.

BÀI HỌC:
- KHOÁ: công cụ đo "bị thanh đáy che" phải tính vạch bằng `getComputedStyle(nav).display !== 'none'` + `getBoundingClientRect`, KHÔNG dùng `offsetParent` (phần tử fixed luôn trả null). Nên thêm một phép tự kiểm: ở 390 px vạch phải nhỏ hơn innerHeight.
- KHOÁ: cổng kiểm trang_thai có mọi mục mà bảng vòng sửa nói "đã viết" (ví dụ grep `^## Bài học`) — báo đã sửa mà chưa sửa là lỗi giao nhận.
- NGUYÊN TẮC (K4): sửa tên / ý nghĩa một tổ hợp thử (lỗi 3 lần 1) thì grep mọi công cụ dùng cùng tổ hợp (chup_man.js).
- NGUYÊN TẮC (K5): luật CSS cho một chế độ (`.bh-hai-trang`, `env()`) đặt ngoài @media thì nghiệm thu "≥ 769 không đổi" phải đo cả kiểu màn chọn tay và iPad có vạch Home.
- NGUYÊN TẮC (K5): bỏ mức sàn chiều cao (min-height) thì đo thêm một cỡ thấp (xoay ngang) và ghi rõ đánh đổi.

## Vòng sửa 2 (theo soát lần 2 — mọi lỗi NHẸ)
| Lỗi soát | Đã làm |
|---|---|
| 1 · thiếu ## Bài học | viết ở cuối file (lần này thật — kiểm bằng `grep -n '^## Bài học' viec/HIEN-THI-1/trang_thai.md` trước khi commit) |
| 2 · chup_man đo vạch bằng offsetParent (luôn null) | đổi sang `getComputedStyle(nav).display !== 'none'` + phép tự kiểm "ở điện thoại vạch phải < chiều cao màn"; chụp lại 12 màn trước / sau: gốc 9/12 (Bán hàng món / giỏ / Thêm: cả trang cuộn 126 px), HEAD 12/12 |
| 3 · PIN / QR / popup In không có số đo, không có CHƯA KIỂM | ghi ## CHƯA KIỂM bên dưới (popup In: người soát lần 2 đo bằng script nháp — mở bình thường, z-index 1100 > thanh đáy 45; PIN / QR: máy chưa đo) |
| 4 · số cũ sau vòng sửa; thiếu cong.js / thao tác tay / CHƯA KIỂM | ## Kiểm ghi lại sau vòng 2; cong.js, thao tác thử tay, CHƯA KIỂM ở cuối |
| 5 · luật mới ngoài @media chạy cả ≥ 769 | luật `.bh-hai-trang .bh-xong` dời VÀO @media điện thoại; A11 thêm vế "ngoài @media không có luật này" + đột biến VS-xong-ro-ra-may-tinh. `.thanh-luu` giữ ngoài @media (thanh dùng chung mọi cỡ; máy không có vạch Home env() = 0 → như cũ) — ghi Phát hiện; chỗ đệm `.thanh-luu-cho` cộng cùng env() (nghi ngờ iPad 14 px) |
| 6 · chup_man còn gọi sai "2 dải" | chup_man bật dải việc thật (route /viec/tom-tat, chờ `.dai-viec`) + sửa chú thích |
| 7 · chú thích lặp | bỏ |
| 8 · bang_chung 25/69 | sửa 25/72 |
| 9 · lề tự động không có đột biến | VS-xong-bo-le-tu-dong, VS-xong-bo-le-tu-dong-cuoi (A11 bắt). Chromium chưa có ca màn kết thúc PHẢI cuộn (gift card) — CHƯA KIỂM |
| 10 · min-height 0 bỏ sàn 480 ở xoay ngang | ghi Phát hiện (đánh đổi có chủ ý) |
| Đơn giản: vạch chép 3 lần | `vach()` đưa ra mức trang, D1–D8 dùng chung |
| Đơn giản: phần D mọi npm test | giữ — khuôn thu_DONHOP1 (bài Chromium thật chạy ở cổng PR), 30–35 s đo ở bộ kiểm; ghi Phát hiện "CHƯA KIỂM không đỏ" |

Phát hiện thêm (vòng 2):
- Xoay ngang điện thoại mở bằng Safari dạng tab (667×375): `.bh` không còn sàn 480 px (min-height 0) → cột món còn ~154 px; gốc giữ 480 px và cả trang cuộn. PWA đã khoá dọc (`client/public/manifest.json`) nên quầy không gặp; đánh đổi có chủ ý để màn dọc không bị che. Muốn sàn ở màn thấp → hỏi chủ quán.
- `.thanh-luu` (Cài đặt) ở iPad có vạch Home sẽ cao thêm env(bottom) — thay đổi có lợi ở ≥ 769 px, vượt chữ "≥ 769 không đổi" của phiếu; giữ vì là thanh dùng chung, mọi máy không có vạch Home không đổi.
- Kiểu màn "Điện thoại" chọn tay ở máy ≥ 769 px: sau vòng 2 màn kết thúc như gốc (luật chỉ ở @media điện thoại) — lỗi tràn có sẵn ở đó vẫn còn (gốc cuộn trang 88 px ở 1024×768), không sửa vì phiếu chốt ≥ 769 giữ nguyên.
- Dòng dự phòng `height: calc(100vh - env(safe-area-inset-top))` có env() — lệch quy ước E1f của thu_GIAODIEN4b (dự phòng không env); vô hại thực tế, không sửa.

Đột biến thêm ở vòng 2 / bài học (đủ tên, cổng A17): VS-xong-bo-le-tu-dong · VS-xong-bo-le-tu-dong-cuoi · VS-xong-ro-ra-may-tinh ·
BV-thanh-luu-cho-khong-cong-env · BV-them-thanh-co-dinh-day-thieu-env · K5-thanh-co-dinh-day-co-env (đối chứng ngược).

## CHƯA KIỂM — máy không đo được, nói thẳng
- iPhone Safari THẬT: thanh địa chỉ co / giãn, `dvh` thật, `env(safe-area-inset-*)` thật, WebKit có tính `padding-bottom` vào vùng cuộn của
  `.bh-khung` / `.bh-xong` không. Mọi số đo ở đây là Chromium + safe-area GIẢ LẬP (thay env() bằng 47 / 34 px trong CSS được phục vụ).
- Màn nhập PIN (trừ tài khoản) và màn QR chuyển khoản: chưa đo (cần khách có số dư / cài QR trên kho tạm). Theo code chúng vẽ trong `.bh-cot-gio`
  (cột giỏ cuộn được, D2 / D3 đo khung đó) — nhưng chưa có số đo riêng.
- Popup In (InvoicePrint): bài thử chưa đo; người soát lần 2 đo bằng script nháp — mở bình thường, z-index 1100 > thanh đáy 45.
- Màn kết thúc PHẢI cuộn (đơn có gift card, nhiều tem): D8 chỉ đo lúc vừa khung; lề tự động chỉ khoá bằng phép tĩnh A11 + đột biến.
- `.thanh-luu` (Cài đặt): chỉ phép tĩnh A10 / A12 — chưa đo Chromium (thanh chỉ hiện khi form có thay đổi).
- Kiểu màn "Máy tính bảng" (hai cột) chọn tay ở 390 px: người soát lần 2 bấm thẻ món bị quá giờ ở cả gốc lẫn HEAD — chưa đo.
- `node tu_chay/cong.js chay`: xem dòng CỔNG bên dưới.

## Thao tác để chủ quán thử tay trên iPhone (sau khi gộp và Render chạy bản mới)
1. Mở POS (đã cài ra màn hình chính), vào Bán hàng lúc thanh vàng "Trạm in đang tắt" đang hiện, bấm một món: thanh đỏ "Xem giỏ" phải nằm TRỌN
   phía trên thanh điều hướng đáy và nút giỏ tròn (không bị che như ảnh 12.12).
2. Bấm "Xem giỏ" → cuộn xuống: nút "Đã nhận tiền" bấm được, không bị che. Chạm lại một dòng trong giỏ: khung chọn món mở, nút cuối
   ("Xoá khỏi giỏ") nằm trên vạch Home.
3. Thu một đơn tiền mặt: ở màn "Đã thanh toán", cuộn xuống — nút "In hoá đơn" và "Đơn mới" đều bấm được, không nằm dưới thanh đáy.

## Bài học
Sự cố của việc này: soát lần 1 bắt 6 lỗi (khung không cuộn, chú thích sai, "2 dải" gọi sai, `.thanh-luu`, thiếu Bài học, ảnh yếu); soát lần 2
bắt 10 lỗi nhẹ (Bài học báo đã viết mà chưa viết, chup_man đo vạch sai, luật ngoài @media…); ca D8 mới tìm ra lỗi CÓ SẴN (nút "Đơn mới" dưới thanh
đáy); đột biến D7 bản đầu SỐNG (khối 1500 px làm trang tự cuộn); bài D chạy trong kho nông đỏ 5 ca không liên quan (thiếu lịch sử git); người gác
chặn `git checkout <file>` (đúng dạng là `git checkout -- <file>`), `until`, `git -C`, `cd` giữa lệnh, đọc nhật ký phiên bằng script; vượt ngân sách
dòng thử (~610 so với ~150).

KHOÁ (đã làm trong Phạm vi):
- A12 `thu_HIENTHI1.js`: quét MỌI file CSS nguồn + bản build — luật `position: fixed; bottom: 0` thiếu `env(safe-area-inset-bottom)` ở
  padding / bottom / height là ĐỎ (đỏ trên gốc vì `.thanh-luu`; đột biến BV-them-thanh-co-dinh-day-thieu-env bắt, K5-thanh-co-dinh-day-co-env xanh).
- D7 / A9: khung cao cố định phải cuộn được khi nội dung tràn ÍT (40 px, còn trong phần đệm) — tràn nhiều thì trang tự cuộn, che không xảy ra.
- D mức 2 = dải thật của khung chung (DaiViec qua route /viec/tom-tat), kèm phép "mức < 2 không có dải việc".
- chup_man: phép tự kiểm "ở điện thoại vạch phải < chiều cao màn" (vạch sai thì công cụ tự báo ✗).
- D8 / A11: màn kết thúc sau khi thu đo thật (thu tiền mặt trên kho tạm) + khung xem trước hoá đơn không bị co.
Đề xuất KHOÁ ngoài Phạm vi (máy không tự làm):
- `tu_chay/cong.js`: phép "bảng Vòng sửa nói đã viết mục X thì trang_thai.md phải có `^## X`" (ca đỏ: trang_thai bản commit da25bcd9 — bảng ghi
  "viết ở cuối file" mà không có `## Bài học`).
- `kiem_tra_truoc_khi_giao.js`: bài chạy thật in "CHƯA KIỂM" (phần D quá hạn) thì đếm là CẢNH BÁO, không im lặng (ca đỏ: chạy bài khi đặt hạn
  phần D 1 s).

NGUYÊN TẮC (đề xuất thêm vào `KHUON_LOI.md` — ngoài Phạm vi):
- K5 · Đổi một khung từ "cao theo nội dung" sang "cao cố định": liệt kê MỌI thứ có thể vẽ trong khung (màn lỗi ErrorBoundary, màn kết thúc,
  trạng thái tải) và đo thêm một cỡ thấp (xoay ngang). Đã gây (HIEN-THI-1): màn lỗi không cuộn được (soát 1); màn kết thúc tràn dưới thanh đáy
  (có sẵn, D8 tìm ra); bỏ sàn 480 px ở xoay ngang (soát 2).
- K3 · Ca "tràn / che" đo Chromium: tràn NHIỀU thường làm trang tự cuộn nên đột biến sống — ca phải tràn ít, nằm trong phần đệm của khung
  (HIEN-THI-1 D7: 1500 px sống, 40 px bắt). Phần tử `position: fixed` có `offsetParent` luôn null — đừng dùng nó để hỏi "đang hiện" (chup_man).
- K4 · Đo xong mà kết luận khác giả thuyết phiếu ("dải bán không kiểm kho đẩy khung" — sai, nó nằm trong .bh): đổi NGAY tên ca + tổ hợp thử,
  rồi grep mọi công cụ dùng cùng tổ hợp (chup_man còn sót sau khi bài thử đã sửa).
- K7 · Bảng vòng sửa ghi "đã viết mục X" → `grep -n '^## X'` trước khi commit (soát 2 bắt: báo đã sửa mà chưa sửa).

BỎ:
- Kho nông làm thu_BH2 / thu_SAOLUUDEM1 / thu_NDAPI1 đỏ: môi trường (bản chụp nông), skill đã có bước `--unshallow` — lần này gọi muộn.
- D8 quá giờ vì nút "Đã nhận tiền" chỉ bật sau khi chọn số khách đưa: một lần, đã sửa bài.
- Người gác chặn `git checkout <file>` không có `--`: thông báo đã nói rõ dạng đúng.
