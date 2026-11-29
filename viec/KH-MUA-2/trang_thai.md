# KH-MUA-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/KH-MUA-2 · cây sạch · HEAD e055ac3 = FETCH_HEAD e055ac3 (bằng nhau, không kéo).
- git log --oneline -3:
  - e055ac3 PHIEU: KH-MUA-2 — App dat giao Ahamove: goi y dia chi, bao phi gan khach, tra dung phi, theo doi tai xe — chat ban 42
  - d4f446a Merge pull request #113 from pos-tuquyduong/viec/KHO-GON-2
  - 723fe5b KHO-GON-2: chat ghep main 47094277, HEAD DA KIEM 0ab0e51a — chat ban 42

## Tiến độ
- 29.11 · Bước 2 (đọc) xong. Bước 3: `ke_hoach.md` viết xong, soát bằng agent phụ chỉ đọc. Phiếu dặn "Chờ duyệt kế hoạch" → DỪNG ở bước 3.
- 29.11 · Kho nông (bản chụp) → npm test đỏ oan ở thu_BH2 / thu_NDAPI1 (bad revision cbbb809); đã `git fetch --unshallow` (chỉ tải lịch sử) → npm test PASS 136 · FAIL 0.
- 29.11 · CHỦ QUÁN DUYỆT kế hoạch: Q1 Cách 1 (Nhận đơn ở Giao hàng = Đang làm ở Đơn App, một việc) · Q2 giữ câu. Làm tiếp bước 4.

## Câu hỏi
Đã trả lời 29.11 (Q1 Cách 1 · Q2 giữ câu).
- 29.11 · Bước 4: thu_KHMUA2.js viết trước, ĐỎ trên gốc (7 đạt · 58 hỏng). Bước 5: vá. thu_KHMUA2 68/0 · thu_HOPDONG_KH 113/0 · thu_KHMUA1 122/0
  (hai bài cũ sửa vì hành vi chủ quán duyệt đổi — đỏ trên gốc, xem bang_chung_do.txt). Bước 6: `npm test -- --day-du` PASS 141 · FAIL 0 · CẢNH BÁO 1.
- 29.11 · Đột biến lần 1: 33 · BẮT 31 · SỐNG 1 (BV-HET-HAN — kiểm hết hạn trùng docBaoPhiDon của quầy → bỏ dòng trùng + bỏ đột biến) · LẠC 1
  (BV-BAM-GIAO — chuỗi thay rơi vào chú thích → sửa chuỗi). Chạy lại 2 tên: BẮT 2, đối chứng xanh.

## Chỗ vá → đột biến (viec/KH-MUA-2/dot_bien.py)
| Chỗ vá | Đột biến |
|---|---|
| donApp.js kiemBaoPhi — báo phí của chính khách (A3) | BV-CHU-BAO-PHI · VS-CHU-BAO-PHI-NULL · VS-CHU-CHI-DAT-DON |
| donApp.js kiemBaoPhi — báo phí đang bị đơn App khác giữ | BV-GIU-BAO-PHI |
| donApp.js datDon — ma_bao_phi trên dòng đơn App + tách hai khoá ở catch | BV-UNIQUE · VS-TRUNG-CHUNG · VS-TRUNG-LUON-BAO-PHI |
| donApp.js docGiao / thanDon / baoGia — phí máy chủ, người nhận, chỉ giỏ có món | VS-PHI-THAN · VS-PHI-GIAO-RONG · BV-THAN-DON-GIAO · VS-BO-KIEM-SDT · BV-GIAO-CHI-MON |
| giaoHang.js taoBaoPhi — ghi khach_id | BV-KHACH-ID-GHI |
| kh/giao.js — trần lượt + danh sách trắng | BV-TRAN-BAO-PHI · VS-TRAN-LECH · VS-TRAN-IP-BO · VS-LO-TOA-DO-BAO-PHI · VS-MO-KHONG-DIEM-LAY |
| donApp.js giaoChoApp / tomTatDonThat / than — khối giao (A5) | VS-LO-TOA-DO · BV-TAI-XE-SOM · BV-GIAO-KHOI-DSDON · BV-THAN-GIAO |
| giaoHang.js ghiChuyenDon — đơn App ở Mới, quầy không đổi (B1) | BV-MOI · VS-MOI-QUAY |
| giaoHang.js danhSach — nhãn app | BV-APP-NHAN |
| giaoHang.js nhanDon + donApp.js doiTienTrinh — Nhận đơn = Đang làm (Q1 Cách 1) | BV-NHAN-DONG-BO · BV-DANG-LAM-DONG-BO |
| giaoHang.js KIEM giao_chu_khong_hoan (A6) | VS-CHU-KHONG-HOAN-301 |
| donApp.js bamGio — khối giao chỉ giỏ giao | BV-BAM-GIAO · VS-BAM-LUON-GIAO |
| HOP_DONG_API_KH.md v22 (C1) | BV-HOPDONG-CUA-BAO-PHI · VS-HOPDONG-CON-CHUA-GIAO |

Tên đột biến (32): BV-CHU-BAO-PHI, VS-CHU-BAO-PHI-NULL, VS-CHU-CHI-DAT-DON, BV-GIU-BAO-PHI, BV-UNIQUE, VS-TRUNG-CHUNG, VS-TRUNG-LUON-BAO-PHI,
VS-PHI-THAN, VS-PHI-GIAO-RONG, BV-THAN-DON-GIAO, VS-BO-KIEM-SDT, BV-GIAO-CHI-MON, BV-KHACH-ID-GHI, BV-TRAN-BAO-PHI, VS-TRAN-LECH, VS-TRAN-IP-BO,
VS-LO-TOA-DO-BAO-PHI, VS-LO-TOA-DO, BV-TAI-XE-SOM, BV-GIAO-KHOI-DSDON, BV-THAN-GIAO, BV-MOI, VS-MOI-QUAY, BV-APP-NHAN, BV-NHAN-DONG-BO,
BV-DANG-LAM-DONG-BO, VS-CHU-KHONG-HOAN-301, VS-MO-KHONG-DIEM-LAY, BV-BAM-GIAO, VS-BAM-LUON-GIAO, BV-HOPDONG-CUA-BAO-PHI, VS-HOPDONG-CON-CHUA-GIAO

## Soát độc lập — vòng 1 (/ra-soat, HEAD 651f501b) — nguyên văn báo cáo
KHÔNG ĐẠT

Nói gọn: phần code chính đúng. Phí giao do máy chủ tự tra, báo phí gắn đúng khách, một báo phí chỉ dùng cho một đơn (khoá UNIQUE). Mình không thấy đường nào làm khách mất tiền hay trả hai lần. Lý do KHÔNG ĐẠT: còn 2 mục nghiệm thu thiếu bằng chứng (D1 thiếu một ca bắt buộc, D3 thiếu một đột biến bắt buộc), và có 1 lỗi nhẹ: code đi ngược hợp đồng ở lưới chống gửi trùng 10 giây.

Mình đã tự chạy trên HEAD 651f501b, kho không đổi file nào:
- `node cong_cu/thu_KHMUA2.js` → 68 đạt · 0 hỏng.
- `node kiem_tra_truoc_khi_giao.js --day-du` → PASS 141 · FAIL 0 · CẢNH BÁO 1, có dòng "✓ dist đã commit KHỚP với src hiện tại".

LỖI TÌM ĐƯỢC:
1. server/utils/donApp.js:333 so với :335–338, và :176 — với đơn giao, lưới thứ hai (cùng giỏ, khoá gửi mới, đơn trước còn `cho_tra`, trong 10 giây → trả lại đơn trước kèm `trung: true`) không bao giờ chạy tới.
   - `kiemVaBaoGia` chạy trước (:333). `kiemBaoPhi` thấy dòng đơn App trước đang giữ `ma_bao_phi` nên trả `BAO_PHI_DA_DUNG` trước khi tới câu `trung` (:335).
   - HOP_DONG_API_KH.md:312 vẫn hứa chung cho mọi đơn: "cùng giỏ, đơn trước còn `cho_tra`, trong 10 giây → trả đơn trước `trung: true`". Ghi chú v22 chỉ nói "Đặt lại một đơn giao (khoá gửi mới) cần báo phí mới", không sửa dòng 312.
   - Hậu quả: App bấm đúp sinh khoá mới thì khách thấy "Báo phí này đã dùng cho đơn khác — tính phí lại". Khách bấm tính phí lại là tạo đơn thứ hai, trong khi QR đơn thứ nhất còn sống.
   - Khuôn K4 (đường song song: lưới LUOI_GIAY) + K5 (chặn nhầm luồng gửi lại hợp lệ) + K1 (hợp đồng tự mâu thuẫn).
   - Sửa gọn: dời câu `trung` lên trước `kiemVaBaoGia`, hoặc trong `kiemBaoPhi` bỏ qua dòng giữ báo phí khi dòng đó có cùng `bam` và còn `cho_tra`. Hoặc sửa dòng 312 của hợp đồng cho thẳng: "trừ đơn giao". Kèm một ca thử.
2. Nghiệm thu D1, vế bắt buộc "đơn giao chưa thu đủ không gọi xe được (luật cũ)" — không có ca nào.
   - `grep "GIAO_PHAI_THU_DU\|thu đủ\|ghi nợ" cong_cu/thu_KHMUA2.js` → 0 chỗ.
   - Kế hoạch §4 dòng D1 đã hứa ca "đơn quầy ghi nợ → GIAO_PHAI_THU_DU".
   - Khuôn K3 (hồ sơ hứa ca mà bài thử không có).
3. Nghiệm thu D3, vế "bỏ giành báo phí trong giao dịch" — thiếu đột biến.
   - Kế hoạch §5 có tên `BV-GIANH` (bỏ kiểm `changes` của `ghiChuyenDon`, giaoHang.js:162 / orders.js:1115). viec/KH-MUA-2/dot_bien.py không có tên này: 32 tên ở :26–71, và danh sách 32 tên trong trang_thai.md cũng không có.
   - `BV-UNIQUE` và `BV-GIU-BAO-PHI` chỉ phá lớp giữ ở dòng đơn App (trước giao dịch), không phá câu giành trong giao dịch.
   - Hồ sơ không ghi lý do bỏ (đột biến này có thể SỐNG vì khoá UNIQUE đã chặn trước — nếu vậy phải ghi ra).
   - Khuôn K3 + K1 (kế hoạch hứa một đằng, hồ sơ làm một nẻo).
4. (nhẹ) server/utils/donApp.js:220–228 `docGiao` chép lại luật người nhận (`/^0\d{8,10}$/` + tên khác rỗng) của `docBaoPhiDon` ở giaoHang.js:152.
   - Hai biểu thức cho cùng một luật sẽ lệch nhau khi một bên đổi.
   - Khuôn K4 (MỘT vị từ) / LUAT §2 "một quy tắc — một hàm".
   - Gọn hơn: tách `nguoiNhanHopLe(giao)` trong giaoHang.js, cả hai chỗ cùng gọi.
5. (nhẹ, K1) server/utils/donApp.js:233 — chú thích `kiemBaoPhi` ghi "thiếu người nhận: docBaoPhiDon của quầy báo". Thật ra `docGiao` (:227) đã báo `GIAO_THIEU_NGUOI_NHAN` từ trước, ngay cả ở bước báo giá. Chú thích lệch với code.

NGHI NGỜ:
- Trần lượt báo phí ở server/routes/kh/giao.js:57–58 dùng `giuLuotBoNho` (maKhach.js:78–85). Bộ đếm này xoá sạch khi chạm 10.000 khoá (maKhach.js:79).
  - Khách có token, nếu gửi thẳng vào máy chủ Render không qua Cloudflare, có thể giả `cf-connecting-ip` (ipKhach.js:13–18) để sinh nhiều khoá IP, làm đầy bộ đếm rồi xoá luôn cả trần theo khách.
  - Khi đó mỗi lượt báo phí là một lần gọi Ahamove + một dòng `pos_giao_bao_phi`.
  - Lỗ này có từ trước (khuôn cũ của /menu), nhưng nay nó che một cửa tốn tiền hoặc tốn lượt. Chưa kiểm Render có chặn truy cập thẳng không.
- Màn Đơn App: `dsQuay` (donApp.js:540–560) không trả cờ giao nào, nên nhân viên đứng ở màn này không biết đơn là đơn giao.
  - Bấm "Xong" ở đó làm `tien_trinh` thành `xong` trong khi `giao.trang_thai` vẫn là `dang_pha`.
  - Ngoài Phạm vi sửa (client Đơn App không có trong Phạm vi), nhưng hồ sơ cũng không ghi Phát hiện.
- `nhanDon` (giaoHang.js:555–560) ghi `pos_don_app` không kèm điều kiện `DON_CON` như `doiTienTrinh` gốc (donApp.js:570–572). Hiện an toàn vì thẻ `moi` luôn bị đóng khi huỷ / duyệt hoàn (giaoHang.js:221, chotHuyGiao). Chưa rà hết mọi lối đổi `status` đơn sang `refunded` mà không đóng thẻ.

NGHIỆM THU: 14/16 mục có bằng chứng (D4 ghi riêng ở cuối) · mục thiếu: D1 (thiếu vế GIAO_PHAI_THU_DU), D3 (thiếu đột biến bỏ giành báo phí trong giao dịch)
- A1 — có: A1a–e (thu_KHMUA2.js:256–272), gồm trần khách và trần IP ở N / N+1.
- A2 — có: A2a–i (:280–311). Trần IP của báo phí không có ca riêng; đột biến VS-TRAN-IP-BO phủ qua hàm `giuLuot` dùng chung (bắt ở A1e).
- A3 — có: A3a–h (:389–431), gồm hai yêu cầu cùng lúc (A3f) và cùng khoá gửi (A3g).
- A4 — có: A4a–l (:328–379), gồm phí từ thân bị bỏ qua (A4b), không thu hộ (A4c), voucher ship (A4j/k).
- A5 — có: A5a–h (:457–487), gồm không lộ lat/lng (A5b/d) và khách B đọc đơn khách A → 404 (A5e).
- A6 — có: A6a–e (:230–246).
- B1 — có: B1a–i (:495–539), gồm Cách 1 hai chiều và hai máy cùng bấm (B1g). Thẻ vào cột Mới chứ không phải "Đang pha" như phiếu ghi — đúng theo kế hoạch đã duyệt (Cách 1).
- B2 — có: B2a–e (:548–565).
- C1 — có: hợp đồng v22, bảng cửa + máy đọc + nhật ký; thu_HOPDONG_KH 113/0 theo bang_chung_do.txt; loi.js đã bỏ `CHUA_GIAO`.
- C2 — có: BAO_APPKH.md đủ 14 mã lỗi + `chu_khong_hoan`. Mục này chỉ đối chiếu tay.
- D1 — THIẾU một vế (gọi xe khi chưa thu đủ). Các vế khác có: A3a, A4b, A3f, A3d, A2c, A5e, A5b.
- D2 — có: D2a tại quán / App cũ, B1b đơn quầy giao (chỉ POST /orders, không có ca phiên quầy), D2d nạp, A4l thẻ, A4j/k voucher ship.
- D3 — THIẾU `BV-GIANH`. Các vế khác có: BV-CHU-BAO-PHI, VS-PHI-THAN, VS-LO-TOA-DO(-BAO-PHI), BV-TRAN-BAO-PHI. Có hàm đối chứng (dot_bien.py:119–146).
- D4 — chưa tới bước (/soat-bao-mat, cong.js chay, thao tác tay). Riêng npm test --day-du mình tự chạy: PASS 141.

Trả lời 8 câu soát:
1. K3:
   - Bằng chứng đỏ trên gốc e055ac3 ở bang_chung_do.txt: thu_KHMUA2 7 đạt · 58 hỏng; HOPDONG 3 hỏng; KHMUA1 2 hỏng. 7 ca đạt trên gốc là các ca "phải KHÔNG bị chặn" / 401 / 404 — đúng ý.
   - Các ca kiểm hành vi thật qua HTTP và CSDL (phí trong `pos_orders`, dòng chuyến, không có lat/lng), không dò marker. Riêng B1i soi chuỗi trong dist là chính đáng, vì đó là phép kiểm P1.
   - Marker suông không làm bài xanh được.
2. K4 — mình đã rà từng đường:
   - Lối tạo đơn có giao: POST /orders, phiên quầy, phiên App (ví / QR webhook / xác nhận tay — đều qua chotPhien → taoDon → orders.js:318–320, 1115). Đã xử lý.
   - Các chỗ đọc giỏ (docGio :200, bamGio :78, thanDon :248, dongThan :345): đủ.
   - tomTat cả hai nhánh (:433 thân đã lưu, :437 đơn thật), giaoChoApp cả hai nhánh: đủ.
   - Huỷ / hoàn / xoá đi qua kiemHuyDonGiao / dongChuyenKhiHoan / xoaDonGiao có sẵn: không sửa, có ca B2.
   - Còn sót 2 chỗ: lưới `trung` (lỗi 1) và dsQuay không có cờ giao (nghi ngờ).
3. K5 — các luồng hợp lệ đi qua điều kiện mới:
   - Đặt lại sau khi đơn chưa trả hết hạn → `BAO_PHI_DA_DUNG`. Có chủ ý và đã ghi trong hợp đồng (ca A3h).
   - Giá đổi giữa báo giá và tạo phiên → `kiemVaBaoGia(…, appId)` bỏ qua dòng của chính mình (:348), sau đó finally xoá dòng và nhả báo phí: đúng.
   - App cũ gửi `tai_quan` (D2a/D2b): đúng. Đơn quầy giao (B1b): đúng.
   - Gửi lại trong 10 giây với khoá mới: CHẶN OAN so với hợp đồng (lỗi 1).
4. K1: lỗi 3, lỗi 5, và dòng 312 của hợp đồng. Các chú thích khác mình đã đối chiếu đều khớp: `req.ip` = ipKhach (server/index.js:59–63), UNIQUE bỏ qua NULL, lời mã lỗi trùng với giaoHang.js:150–152.
5. Đường tiền:
   - Phí ship luôn từ `baoPhiGiao.phi` (orders.js:794). `giao.phi` / `phi_giao` / `shipping_fee` App gửi đều bị bỏ (docGiao chỉ giữ 4 khoá, ca A4b).
   - Đua hai đơn cùng báo phí → UNIQUE chặn trước khi tạo phiên. Lớp cuối là `order_id IS NULL` trong giao dịch.
   - Tiền về muộn → vào ví, không tạo đơn (A3j).
   - Không thấy đường trả hai lần, hay trả tiền mà không có đơn rồi mất tiền.
6. P1: client/src có sửa và đã build lại. `--day-du` báo "✓ dist đã commit KHỚP với src hiện tại".
7. Nghiệm thu: như trên.
8. Đơn giản:
   - Lỗi 4 (luật người nhận chép hai chỗ).
   - donApp.js:278 có hai chú thích dính nhau trên một dòng (KH-MUA-2 + VOUCHER-2) → tách ra.
   - Đối soát: tiền mới là phí giao App. `doiSoatGiao` (giaoHang.js:588–600) đã gồm đơn App vì đi chung `pos_giao_chuyen`, không lọc kênh. Nhưng hồ sơ không ghi quy tắc đối soát cho phí giao App (LUAT §5) → cần thêm một dòng vào kế hoạch / trạng thái.

CHƯA SOÁT ĐƯỢC:
- Không tự chạy lại dot_bien.py (32 đột biến) và bài trên cây gốc — chỉ đọc bang_chung_do.txt và trang_thai.md.
- Turso: UNIQUE + giao dịch khi hai yêu cầu cùng lúc mới chỉ thử trên SQLite.
- Ahamove thật: báo phí có tính tiền / có trần lượt không.
- Render có chặn truy cập thẳng (bỏ qua Cloudflare) không.
- Màn App KH.
- Mọi lối đổi `status` đơn sang `refunded` mà không đóng thẻ giao.

BÀI HỌC:
- KHOÁ: thêm ca thử "giỏ giao gửi lại với khoá mới trong 10 giây → `trung: true` (hoặc mã hợp đồng ghi)", để lưới thứ hai có ca cho mọi `cach_nhan`.
- KHOÁ: người gác so danh sách tên đột biến trong ke_hoach.md §5 với dot_bien.py. Tên bị bỏ thì phải có dòng lý do (như BV-HET-HAN đã có).
- NGUYÊN TẮC (K4): thêm một cổng chặn sớm (`kiemBaoPhi`) TRƯỚC các lưới có sẵn (`trung`, `cu`) thì rà thứ tự — cổng mới có che lưới cũ không, và hợp đồng của lưới cũ còn đúng không.
- NGUYÊN TẮC (K1): mục "Bắt buộc" của phiếu (D1) là danh sách đếm. Từng vế phải trỏ tới một ca; bỏ vế nào thì ghi lý do, không lặng lẽ bỏ.

## Vòng sửa 1 (theo soát vòng 1)
- Lỗi 1 (lưới 10 giây bị che): bài thêm A3k — ĐỎ trên HEAD trước vá (`HTTP 400 · BAO_PHI_DA_DUNG · trung undefined`), XANH sau vá. Sửa
  `kiemBaoPhi` (donApp.js): dòng giữ báo phí của CÙNG khách CÙNG giỏ (bam) không tính "đã dùng" → lưới 10 giây / đụng khoá ở datDon quyết.
  Đột biến đưa ĐÚNG lỗi cũ trở lại: VS-GIU-CHE-LUOI. Hợp đồng v22 + BAO_APPKH.md ghi rõ lưới v5 áp cả đơn giao.
- Lỗi 2 (D1 thiếu vế): bài thêm D1a — đơn giao chưa thu đủ → gọi tài xế 409 CHUA_THU_DU, không tạo chuyến (luật cũ GIAO-1, xanh cả trên gốc —
  ca giữ luật, không phải ca vá).
- Lỗi 3 (D3 thiếu BV-GIANH): thêm BV-GIANH — chạy với bài thu_GIAO1.js (D4: quầy dùng lại báo phí). Đường App KHÔNG chạm được lớp này vì
  lớp giữ UNIQUE ở dòng đơn App chặn trước (BV-UNIQUE / VS-TRUNG-CHUNG canh lớp đó) — ghi đúng lý do chọn bài khác.
- Lỗi 4: một vị từ `nguoiNhanHopLe(ten, sdt)` ở giaoHang.js, docBaoPhiDon (quầy) và docGiao (App) cùng gọi. Đột biến VS-BO-KIEM-SDT đổi neo.
- Lỗi 5 + chú thích dính dòng (donApp.js baoGia): sửa chú thích kiemBaoPhi; tách hai chú thích VOUCHER-2 / KH-MUA-2.
- Tên đột biến thêm vòng 1: VS-GIU-CHE-LUOI, BV-GIANH (tổng 34).

## Đối soát (LUAT §5)
Phí giao đơn App đi chung `pos_giao_chuyen` + `pos_orders.shipping_fee` / `giam_ship` → `doiSoatGiao` (giaoHang.js) đã tính: phí khách trả
(đơn completed), phí thật Ahamove, quán bù / dư, phí huỷ, đơn huỷ — không lọc kênh, nên đơn App có mặt trong mọi dòng. Quy tắc đối soát ngày:
Σ phí khách trả của đơn giao App = Σ `shipping_fee` các đơn App completed có chuyến; chênh lệch với Ahamove ở dòng "quán bù / dư" như đơn quầy.
Không thêm dòng đối soát mới (không có loại tiền mới — phí giao App là cùng loại tiền phí giao của quầy).

## Phát hiện (ngoài Phạm vi — không sửa)
- Màn Đơn App (client/src/pages/DonApp.jsx, ngoài Phạm vi): dsQuay không có cờ giao → nhân viên ở màn đó không biết đơn là đơn giao; bấm "Xong"
  ở đó chỉ là pha xong (thẻ giao vẫn chờ Gọi tài xế ở màn Giao hàng). Đề xuất việc sau: dsQuay trả `giao: true` + nhãn "Giao" trên màn Đơn App.
- Trần lượt trong bộ nhớ (maKhach.js giuLuotBoNho, không sửa — Cấm): chạm 10.000 khoá thì xoá sạch; khách gửi THẲNG tới Render (bỏ Cloudflare)
  giả được `cf-connecting-ip` → làm đầy bộ đếm. Có từ trước (/menu); nay che thêm cửa báo phí (mỗi lượt một lần gọi Ahamove). Đề xuất: kiểm
  Render chỉ nhận qua Cloudflare, hoặc trần báo phí theo khách ghi CSDL.
- Quầy dùng được báo phí của App cùng SĐT khi phiên App còn chờ (kế hoạch mục 10) — rủi ro thấp, chưa chặn.
- Màn Cài đặt quầy chưa có ô sửa câu "không hoàn" (`giao_chu_khong_hoan` — sửa qua PUT /settings đã nhận).
- Phiếu A2 có `so_mon?` trong thân báo phí — không hàm nào dùng (taoBaoPhi không nhận) → bỏ.
- nhanDon ghi pos_don_app không kèm DON_CON (khác doiTienTrinh gốc): an toàn vì thẻ `moi` luôn bị đóng khi huỷ / duyệt hoàn; chưa rà mọi lối
  đổi đơn sang refunded mà không đóng thẻ (soát vòng 1 nghi ngờ).
- Sau vòng sửa 1: thu_KHMUA2 71/0; đột biến 34 · BẮT 34 · SỐNG 0 · HỎNG 0 · LẠC 0 (đối chứng xanh: mua2 71/0, hd 113/0). BV-GIANH lần đầu chạy với
  thu_GIAO1 → SỐNG (GIAO-1 D4 dùng lại LẦN LƯỢT, phép đọc chặn sớm) → thêm ca D1b (đua cùng lúc) → BẮT. `npm test -- --day-du` chạy MỘT MÌNH:
  PASS 141 · FAIL 0 · CẢNH BÁO 1. (Lần chạy chồng với bộ đột biến: thu_gia_lap "data/ không đổi" đỏ một lần; chạy riêng 179/0; đo bộ đột biến
  không chạm data/pos_thu.db — giờ sửa file trước = sau. Không truy được tiến trình đã chạm file lúc 06:43 UTC → ghi CHƯA KIỂM.)
