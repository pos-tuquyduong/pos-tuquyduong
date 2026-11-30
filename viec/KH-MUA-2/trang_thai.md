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
| donApp.js kiemBaoPhi — bỏ qua dòng cùng khách cùng giỏ (vòng sửa 1–2) | VS-GIU-CHE-LUOI · VS-BO-VE-BAM |
| giaoHang.js ghiChuyenDon — câu giành báo phí trong giao dịch (lớp cuối, ca D1b) | BV-GIANH |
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

Tên đột biến (32 lúc đầu; +VS-GIU-CHE-LUOI, BV-GIANH vòng sửa 1; +VS-BO-VE-BAM vòng sửa 2 = 35): BV-CHU-BAO-PHI, VS-CHU-BAO-PHI-NULL, VS-CHU-CHI-DAT-DON, BV-GIU-BAO-PHI, BV-UNIQUE, VS-TRUNG-CHUNG, VS-TRUNG-LUON-BAO-PHI,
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
- Lỗi 3 (D3 thiếu BV-GIANH): thêm BV-GIANH. Lần đầu chạy với thu_GIAO1.js → SỐNG (GIAO-1 D4 dùng lại LẦN LƯỢT, phép đọc chặn sớm) → thêm ca
  D1b trong thu_KHMUA2 (hai đơn quầy cùng báo phí CÙNG LÚC) → BV-GIANH chạy bài mua2, canh bằng ✗ D1b → BẮT. Đường App không chạm lớp này vì
  lớp giữ UNIQUE ở dòng đơn App chặn trước (BV-UNIQUE / VS-TRUNG-CHUNG canh lớp đó).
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

## Soát độc lập — vòng 2 (/ra-soat, HEAD 250cd24d) — nguyên văn báo cáo
ĐẠT (còn 4 lỗi NHẸ, nên sửa ở vòng sau theo LUAT §6.5; không có lỗi NẶNG)

Nói gọn: cả 5 lỗi của vòng 1 đã được sửa đúng. Lưới chống gửi trùng 10 giây chạy được với đơn giao. Có ca "chưa thu đủ thì không gọi xe" và có đột biến BV-GIANH. Luật người nhận chỉ còn một hàm. Chú thích đã sửa. Mình không thấy đường nào làm khách trả tiền hai lần hay hai đơn dùng chung một báo phí. Phần còn lại chỉ là hồ sơ ghi lệch và một ca thử yếu, không đụng tiền.

Mình đã tự chạy trên HEAD 250cd24d, không sửa file nào, git status sạch:
- `node cong_cu/thu_KHMUA2.js` → 71 đạt · 0 hỏng.
- `python3 viec/KH-MUA-2/dot_bien.py` (đủ 34 đột biến, có đối chứng: mua2 71/0, hd 113/0) → BẮT 34 · SỐNG 0 · HỎNG 0 · LẠC 0.
- `node kiem_tra_truoc_khi_giao.js --day-du` (chạy một mình) → PASS 141 · FAIL 0 · CẢNH BÁO 1, có dòng "✓ dist đã commit KHỚP với src hiện tại".

**Đối chiếu từng lỗi vòng 1**
1. Lưới 10 giây (lỗi 1) — ĐÃ SỬA.
   - `kiemBaoPhi` ở donApp.js:177–178 thêm điều kiện `NOT (phone = ? AND bam IS ?)`.
   - datDon truyền `{ bam }` (:336); nhánh "giá đổi" truyền `{ id: appId, bam }` (:381).
   - Ca A3k ở thu_KHMUA2.js:437–442.
   - Đột biến VS-GIU-CHE-LUOI đưa đúng lỗi cũ trở lại → A3k BẮT (mình tự chạy).
   - Hợp đồng v22 ghi "trừ lưới v5"; BAO_APPKH.md:64–65 cũng ghi.
2. D1 thiếu vế "chưa thu đủ không gọi xe" — ĐÃ CÓ: ca D1a ở thu_KHMUA2.js:578–587, dựa vào giaoHang.js:264 `CHUA_THU_DU`. Ca này xanh cả trên gốc vì là ca giữ luật cũ — hồ sơ ghi đúng như vậy.
3. D3 thiếu BV-GIANH — ĐÃ CÓ.
   - dot_bien.py:73 bỏ phép kiểm `changes` của ghiChuyenDon; ca canh là D1b ở thu_KHMUA2.js:588–601 (hai đơn cùng lúc, cùng một báo phí).
   - Mình tự chạy → BẮT.
   - Đã so tên đột biến trong ke_hoach.md với `--liet-ke`: đủ 14/14 tên kế hoạch hứa.
4. Một luật người nhận — ĐÃ GOM.
   - `nguoiNhanHopLe` ở giaoHang.js:148, gọi ở :155 (quầy) và donApp.js:165 (App).
   - grep `0\d{8,10}` cả thư mục server/ → 2 chỗ: :148 và :61 (`giao_sdt_quan` — SĐT của quán, luật khác, không cần gom).
5. Chú thích — ĐÃ SỬA: donApp.js:169–173 khớp code; chú thích VOUCHER-2 và KH-MUA-2 đã tách thành hai dòng (:268–269).

**LỖI TÌM ĐƯỢC** (cả 4 lỗi đều NHẸ)
1. viec/KH-MUA-2/trang_thai.md:150 — NHẸ, khuôn K1.
   - Mục "Vòng sửa 1" ghi "BV-GIANH — chạy với bài thu_GIAO1.js".
   - Thật ra dot_bien.py:73 chạy bài `'mua2'` và canh bằng ca `✗ D1b`.
   - Chính trang_thai.md:174 cũng ghi "thu_GIAO1 → SỐNG → thêm ca D1b → BẮT". Hồ sơ tự mâu thuẫn, vì sau vòng sửa chưa cập nhật lại câu này.
2. viec/KH-MUA-2/dot_bien.py:85 — NHẸ, khuôn K1 + code chết.
   - Dòng này vẫn chép `kiem_tra_truoc_khi_giao.js` vào bản sao, kèm chú thích "thu_GIAO1 T2 đọc danh sách bài của bộ kiểm".
   - Nhưng `BAI` (:21) chỉ còn mua2 và hd; thu_GIAO1 không còn chạy.
   - Sửa: bỏ file khỏi danh sách chép và bỏ chú thích (hoặc sửa chú thích cho đúng).
3. cong_cu/thu_KHMUA2.js:378–379 (ca A4l) — NHẸ, khuôn K3.
   - Ca A4l dùng `bp4`, mà báo phí này đã bị đơn của A4k (:373) dùng mất.
   - Bằng chứng: khi chạy đột biến BV-GIAO-CHI-MON, câu trả về là `HTTP 400 · BAO_PHI_DA_DUNG`, không phải 200.
   - Tức là đột biến "BẮT" chỉ vì sai mã lỗi. Ca này chưa bao giờ cho thấy cái nguy thật: giỏ chỉ có thẻ mà vẫn nhận giao, có phí ship.
   - Sửa: dùng một báo phí mới (`(await baoPhi(kh)).j.ma_bao_phi`) cho A4l.
4. Thứ tự kiểm khi cùng khách đổi giỏ — NHẸ, khuôn K3.
   - Điều kiện bỏ qua mới ở donApp.js:177 chỉ được thử theo hướng "cùng giỏ được qua" (A3k).
   - Hướng "cùng khách, giỏ KHÁC (vd đổi ghi chú), báo phí đang bị giữ → BAO_PHI_DA_DUNG ngay ở kiemBaoPhi" không có ca nào trong đường đặt đơn.
   - Một đột biến nới phép (bỏ vế `AND bam IS ?`) sẽ SỐNG. Lý do: khoá UNIQUE (038_giao_app.js:16) vẫn chặn sau đó, nên kết quả gần như giống hệt — chỉ khác thứ tự (có thể trả GIA_DA_DOI trước BAO_PHI_DA_DUNG).
   - Không mở lỗ tiền, nhưng điều kiện thêm vào mà không ca nào canh. Nên thêm một ca, hoặc ghi rõ trong hồ sơ là chủ ý.

**NGHI NGỜ**
- Lời báo lỗi bị chép hai chỗ (đơn giản, khuôn K4).
  - server/routes/kh/loi.js:39–42 chép nguyên văn lời của giaoHang.js:152–155 (docBaoPhiDon); "30 phút" viết cứng ở cả hai, trong khi đã có hằng `BAO_PHI_HAN_PHUT` (giaoHang.js:22).
  - Hai bản lời sẽ lệch nhau khi một bên đổi. Không bài nào so hai bản (A3c chỉ so kiemBaoPhi với chính nó).
- Bấm đúp mà App gọi báo giá trước khi đặt đơn.
  - Nếu App gọi `/gio/bao-gia` trước mỗi lần `POST /don`, báo giá không có `bam` → kiemBaoPhi trả BAO_PHI_DA_DUNG ngay ở báo giá, và lưới 10 giây không bao giờ được chạm tới.
  - Hợp đồng không nói App có làm vậy không. Chưa kiểm được phía App.
- `nhanDon` ghi pos_don_app mà không kèm điều kiện "đơn còn hiệu lực" (giaoHang.js:558–560) — nghi ngờ cũ của vòng 1, vẫn để ở Phát hiện, chưa rà hết các lối đổi đơn sang refunded. Mình đã grep: lối hoàn ở refunds.js:168 có đóng chuyến; lối huỷ orders.js:1763 qua chotHuyGiao; lối xoá orders.js:1898 qua xoaDonGiao.
- Quầy dùng được báo phí của App (đã ghi Phát hiện). Khi đó ghiChuyenDon (giaoHang.js:163) coi đơn quầy là đơn App: vào cột Mới, có nhãn "App". Đây là một thay đổi nhỏ hành vi quầy trong trường hợp hiếm (Cấm ghi "không đổi hành vi quầy"). Thực tế quầy không thấy mã báo phí của App, nên rủi ro thấp.

**Trả lời 8 mục soát**
1. K3 — bài thử có giá trị:
   - bang_chung_do.txt cho thấy bài đỏ trên gốc e055ac3: 9 đạt · 59 hỏng. A3k đỏ trên HEAD trước khi vá (`BAO_PHI_DA_DUNG · trung undefined`).
   - Bài kiểm hành vi qua HTTP và CSDL (đếm phiên, đơn, chuyến), không dò marker; marker suông không làm bài xanh được.
   - Các đột biến VS-GIU-CHE-LUOI và BV-GIANH đều BẮT đúng ca của nó.
   - Còn 2 điểm yếu: lỗi 3 (A4l) và lỗi 4.
2. K4 — đường song song:
   - `grep kiemBaoPhi|kiemVaBaoGia` → 5 chỗ.
     - Báo giá (donApp.js:299) cố ý không truyền gì để bỏ qua — đúng: báo giá không có `bam`, nên không được bỏ qua dòng đang giữ.
     - Đặt đơn (:336) truyền `{ bam }`; nhánh "giá đổi" (:381) truyền `{ id, bam }`. Đủ.
   - `grep nguoiNhanHopLe` → định nghĩa ở giaoHang.js:148, gọi ở 2 chỗ. Không còn chỗ chép.
   - Chỗ chép còn lại: lời lỗi ở loi.js (xem Nghi ngờ).
3. K5 — các luồng hợp lệ qua điều kiện mới:
   - Không luồng nào bị chặn oan; mỗi luồng có ca:
     - cùng giỏ bấm đúp trong 10 giây → trả đơn trước (A3k);
     - cùng khoá gửi, gửi cùng lúc → DANG_XU_LY (A3g);
     - giá đổi rồi tính lại (bỏ qua dòng của chính mình);
     - App cũ gửi `tai_quan` (D2a);
     - đơn quầy có giao (B1b, D1a);
     - giỏ nạp (D2d).
   - Chiều ngược — có lọt hai đơn cùng một báo phí không? Không. Phép bỏ qua chỉ áp cho cùng SĐT token và cùng băm giỏ. Hai lớp sau vẫn chặn:
     - khoá UNIQUE `idx_don_app_bao_phi` (038_giao_app.js:16) + nhánh catch (donApp.js:363–365) trả BAO_PHI_DA_DUNG (ca A3f; đột biến BV-UNIQUE BẮT);
     - câu giành báo phí trong giao dịch (giaoHang.js:161–162; ca D1b).
4. K1: lỗi 1 và lỗi 2 ở trên. Các chú thích còn lại mình đối chiếu đều khớp: donApp.js:169–173, :336, :381; giaoHang.js:147, :159–160.
5. Đường tiền:
   - Phí ship chỉ lấy từ `baoPhiGiao.phi` (orders.js:794). Thân App chỉ giữ 4 khoá (donApp.js:166), App gửi số phí thì bị bỏ qua — ca A4b, đột biến VS-PHI-THAN BẮT.
   - Lưới 10 giây trả lại ĐÚNG đơn trước (cùng giỏ, cùng báo phí — vì băm có cả khối giao, :79), không sinh phiên mới (A3k kiểm số phiên).
   - Không thấy đường trả hai lần, hay trả tiền mà không có đơn rồi mất tiền: tiền QR về muộn → vào ví (A3j).
6. P1: client/src có sửa và đã build; client/dist có `gh-nhan-app` (cả js lẫn css); `--day-du` báo dist khớp src.
7. Nghiệm thu: xem dòng NGHIỆM THU bên dưới.
8. Đơn giản:
   - Lời lỗi chép đôi ở loi.js:39–42 → gọn hơn: đọc lời từ một chỗ (một bảng lời trong giaoHang.js, hoặc lời giữ nguyên như GIU_MA).
   - dot_bien.py:85 chép file thừa.
   - donApp.js:432 gọi `JSON.parse(r.than)` hai lần — gom vào một biến.
   - Đối soát: đã ghi trong trang_thai.md mục "Đối soát": phí giao App đi chung `doiSoatGiao`, không có loại tiền mới — chấp nhận được.

**NGHIỆM THU: 15/15 mục có bằng chứng (A1–A6, B1–B2, C1–C2, D1–D3) · mục thiếu: không có. D4 chưa tới bước (/soat-bao-mat, cong.js chay, thao tác tay) — không tính là thiếu.**
- A1 — có: A1a–e (thu_KHMUA2.js:256–272), gồm trần theo khách và theo IP.
- A2 — có: A2a–i, gồm trần lượt báo phí (A2i; đột biến BV-TRAN-BAO-PHI và VS-TRAN-LECH BẮT).
- A3 — có: A3a–k (:382–455), gồm báo phí của khách khác / của quầy, hết hạn, đã dùng, hai đơn cùng lúc, lưới 10 giây.
- A4 — có: A4a–l (:328–379); A4l yếu (lỗi 3).
- A5 — có: A5a–h (:467–497); không lộ lat / lng; khách B đọc đơn của khách A → 404.
- A6 — có: A6a–e.
- B1 — có: B1a–i (:505–549), gồm "Cách 1" hai chiều và hai máy cùng bấm.
- B2 — có: B2a–e.
- C1 — có: hợp đồng v22; thu_HOPDONG_KH 113/0 (mình chạy trong đối chứng); đột biến hợp đồng BẮT 2/2.
- C2 — có: BAO_APPKH.md, có cả lưới 10 giây (:64–65). Mục này chỉ đối chiếu tay.
- D1 — có đủ các vế: A3a, A4b, A3f (+D1b), A3d, A2c, D1a, A5e, A5b.
- D2 — có: D2a–d, B1b, A4j/k, A4l.
- D3 — có: BV-CHU-BAO-PHI, VS-PHI-THAN, BV-GIANH, VS-LO-TOA-DO(-BAO-PHI), BV-TRAN-BAO-PHI. Mình tự chạy cả 34, có đối chứng.
- D4 — chưa tới bước. Riêng `npm test --day-du` mình đã chạy: PASS 141.

**CHƯA SOÁT ĐƯỢC**
- Turso thật: khoá UNIQUE và giao dịch khi hai yêu cầu cùng lúc — mới chỉ thử trên SQLite.
- Ahamove thật, và Render có chặn truy cập thẳng (bỏ qua Cloudflare) không — nối với lỗ trần lượt trong bộ nhớ đã ghi ở Phát hiện.
- Màn App KH: App có gọi báo giá trước mỗi lần đặt đơn không (Nghi ngờ 2).
- Mọi lối đổi đơn sang refunded mà không đóng thẻ giao.
- Không chạy lại bài trên cây gốc e055ac3 — chỉ đọc bang_chung_do.txt.

**BÀI HỌC**
- KHOÁ: ca "phải BỊ CHẶN" phải dùng dữ liệu SẠCH (báo phí mới). Ca mà đột biến chỉ đỏ vì sai mã lỗi do một phép khác chặn trước (A4l → BAO_PHI_DA_DUNG) là BẮT oan. Có thể cho dot_bien so cả mã lỗi trong dòng ✗, không chỉ tên ca.
- KHOÁ: mỗi vế của điều kiện mới thêm (ở đây là `bam IS ?`) cần một đột biến nới phép có ca canh, hoặc một dòng ghi "SỐNG có chủ ý vì lớp X chặn sau".
- NGUYÊN TẮC (K1): sau mỗi vòng sửa, grep hồ sơ (trang_thai, dot_bien chú thích) tìm tên bài / tên ca cũ vừa thay — ở đây là thu_GIAO1 → D1b, còn sót 2 chỗ.
- NGUYÊN TẮC (K4): mã lỗi dùng chung với quầy thì lấy lời từ MỘT chỗ — chép lời sang loi.js là đường song song.

## Vòng sửa 2 (theo soát vòng 2 — chỉ lỗi NHẸ)
- Lỗi 1: sửa câu hồ sơ BV-GIANH (mục Vòng sửa 1). Lỗi 2: dot_bien.py bỏ chép kiem_tra_truoc_khi_giao.js thừa.
- Lỗi 3: A4l dùng báo phí MỚI (bp5) — hết bắt oan vì BAO_PHI_DA_DUNG. (Soát vòng 3: vẫn bắt oan vì GOI_HANG_KHONG_BAN — câu "bắt đúng lý do"
  ở đây SAI, ghi khi chưa chạy đột biến đọc câu trả; sửa ở vòng sửa 4.)
- Lỗi 4: ca A3l (cùng khách, giỏ khác, báo phí bị giữ → BAO_PHI_DA_DUNG trước GIA_DA_DOI) + đột biến VS-BO-VE-BAM → BẮT.
- Nghi ngờ "lời lỗi chép đôi": LOI_BAO_PHI ở giaoHang.js — docBaoPhiDon và routes/kh/loi.js cùng đọc; "30 phút" lấy từ BAO_PHI_HAN_PHUT.
- Nghi ngờ "App gọi báo giá giữa hai lần gửi": BAO_APPKH.md ghi lưới 10 giây chỉ ở POST /don, App không gọi lại báo giá giữa hai lần gửi.
- Nghi ngờ "quầy dùng báo phí App → thẻ vào Mới + nhãn App": giữ (quầy không thấy mã báo phí App) — thêm vào Phát hiện.
- Gom JSON.parse(r.than) ở tomTat.
- Kết quả: thu_KHMUA2 72/0 · đột biến 35 · BẮT 35 (đối chứng mua2 72/0, hd 113/0) · `npm test -- --day-du` một mình PASS 141 · FAIL 0 · CẢNH BÁO 1.
- Tên đột biến thêm vòng 2: VS-BO-VE-BAM (tổng 35).

## Soát độc lập — vòng 3 (/ra-soat, HEAD 3b20b214) — nguyên văn báo cáo
ĐẠT, còn 3 lỗi NHẸ, không có lỗi NẶNG. Theo LUAT §6.5 thì làm vòng sửa 4 ngay trong phiếu, không cần hỏi chủ quán.

Nói gọn: vòng sửa 2 sửa đúng 3 trong 4 lỗi của vòng 2. Lỗi còn lại (ca A4l) vẫn chưa sửa xong: đột biến vẫn đỏ vì một phép khác chặn trước, không phải vì cái nguy thật, mà hồ sơ lại ghi là đã bắt đúng lý do. Lời báo lỗi báo phí cũng chưa thật sự về một chỗ, vì orders.js còn một bản chép. Không có đường nào làm khách trả tiền hai lần.

Mình tự chạy trên HEAD 3b20b214, không sửa file nào:
- `node cong_cu/thu_KHMUA2.js` → 72 đạt · 0 hỏng.
- `python3 viec/KH-MUA-2/dot_bien.py` (có đối chứng: mua2 72/0, hd 113/0) → 35 đột biến · BẮT 35 · SỐNG 0 · HỎNG 0 · LẠC 0.
- `node kiem_tra_truoc_khi_giao.js --day-du` → PASS 141 · FAIL 0 · CẢNH BÁO 1, có dòng "✓ dist đã commit KHỚP với src hiện tại".
- Thử vòng nạp module: nạp 14 module theo từng thứ tự khác nhau (loi, giaoHang, donApp, orders, wallets, damages, kh/index, kh/giao, kh/quay, signup-codes, giao-hang, refunds, hoaDon, giuCho), lần nào `thanLoi` cũng trả đủ 4 lời báo phí, không có lời nào `undefined`. Vòng nạp mới loi.js → giaoHang.js không gây lỗi: giaoHang.js:14–18 không nạp lại loi.js hay donApp.

LỖI TÌM ĐƯỢC:
1. cong_cu/thu_KHMUA2.js:378–381 (ca A4l) — Lỗi 3 của vòng 2 CHƯA sửa xong — K3 — NHẸ.
   - Đổi sang báo phí mới `bp5` thì đột biến hết đỏ vì `BAO_PHI_DA_DUNG`. Nhưng mình chạy BV-GIAO-CHI-MON thì nó đỏ ra `HTTP 400 · GOI_HANG_KHONG_BAN`, vẫn không phải 200.
   - Lý do: hạng "Vàng KM2" tạo ở :355–356 chỉ có `card_price`, không có gói 3 tháng nào đang bán. Bỏ chốt chặn ở donApp.js (`if (giao && !dong.some((d) => !d.loai)) return sai;`) thì yêu cầu bị orders.js:550–553 (`goiBanDuoc`) chặn ngay sau.
   - Vậy cái nguy "giỏ chỉ có thẻ vẫn nhận giao, có phí ship" vẫn chưa được bài thử nào cho thấy. Đột biến vẫn "BẮT" vì một phép khác chặn trước.
   - Sửa: cho hạng đó một gói 3 tháng bán được, và kiểm rằng chạy đột biến thì ra 200. Nên cho dot_bien.py:46 so cả mã lỗi trong dòng ✗, không chỉ tên ca.
2. viec/KH-MUA-2/trang_thai.md:303 — K1 — NHẸ.
   - Câu "BV-GIAO-CHI-MON nay bắt đúng lý do (giỏ chỉ thẻ được nhận giao)" là sai: mình chạy thì ra `GOI_HANG_KHONG_BAN` (lỗi 1).
   - Hồ sơ ghi là đã kiểm mà thật ra chưa kiểm câu trả về sau khi sửa.
3. server/routes/orders.js:1117 — K4 — NHẸ.
   - Lời `"Báo phí này đã dùng cho đơn khác — tính phí lại"` vẫn viết cứng ở nhánh `ghiChuyenDon` thua. Đây là đúng lời của `LOI_BAO_PHI.BAO_PHI_DA_DUNG` (giaoHang.js:150).
   - Chú thích ở giaoHang.js:147 hứa "MỘT chỗ cho quầy (docBaoPhiDon) và App". Nhưng đơn App cũng đi qua nhánh này (datDon → taoDon), nên vẫn còn hai chỗ viết lời.
   - orders.js nằm trong Phạm vi. Sửa: `error: giaoHang.LOI_BAO_PHI.BAO_PHI_DA_DUNG`.
   - Phụ: trang_thai.md:36 vẫn ghi "Tên đột biến (32)" và bảng chưa có VS-GIU-CHE-LUOI, BV-GIANH, VS-BO-VE-BAM. Tổng thật là 35, mới chỉ ghi bổ sung ở :310.

Các điểm vòng 2 đã sửa đúng:
- Lỗi 1: trang_thai.md:150 đã có ca D1b.
- Lỗi 2: dot_bien.py:87 hết chép file thừa.
- Lỗi 4: ca A3l (thu_KHMUA2.js:445–448). Chạy đột biến VS-BO-VE-BAM thì đỏ ra `HTTP 409 · GIA_DA_DOI` — đúng lý do (vế `bam` bị bỏ → yêu cầu lọt tới bước so giá).
- `LOI_BAO_PHI` (giaoHang.js:148–153) dùng `BAO_PHI_HAN_PHUT` (:22), khai báo trước khi dùng. `loiBaoPhi` trả cùng dạng `{ loi: { error, code } }` như cũ.
- Gom `JSON.parse` ở donApp.js:431 đúng, hành vi không đổi.
- Vòng sửa 2 không đổi hành vi đường tiền.

NGHI NGỜ:
- `nhanDon` ghi pos_don_app mà không kèm điều kiện "đơn còn hiệu lực" — chuyển từ vòng 1–2, vẫn ở Phát hiện, chưa rà hết mọi lối đổi đơn sang refunded.
- Quầy dùng báo phí của App thì thẻ vào cột Mới, có nhãn App — đã ghi Phát hiện, rủi ro thấp.
- Lưới 10 giây phụ thuộc App không gọi `/gio/bao-gia` giữa hai lần gửi. BAO_APPKH.md:66 đã dặn, nhưng đây là lời dặn chứ không phải khoá — chưa kiểm được phía App.

Trả lời 8 mục soát:
1. K3 — bài thử:
   - Bài đỏ trên gốc (bang_chung_do.txt: 9 đạt · 60 hỏng). Bài kiểm hành vi qua HTTP và CSDL, không dò marker.
   - A3l tốt. A4l vẫn yếu (lỗi 1).
2. K4 — đường song song:
   - Còn orders.js:1117 (lỗi 3). grep lời báo phí trong server/ không còn chỗ nào khác.
   - Vòng nạp module: không có (đã thử 14 thứ tự).
3. K5 — chặn nhầm: vòng 2 không thêm điều kiện chặn mới. Các luồng hợp lệ vẫn xanh: A3k, D2a–d, B1b.
4. K1: lỗi 2, và số "32" ở trang_thai.md:36.
5. Đường tiền:
   - Phí lấy từ báo phí của máy chủ (VS-PHI-THAN BẮT).
   - Một báo phí — một đơn: có khoá UNIQUE (BV-UNIQUE), có câu giành trong giao dịch (BV-GIANH), có kiemBaoPhi (donApp.js:175–180).
   - Không thấy đường trả hai lần.
6. P1: vòng 2 không đụng client/src; `--day-du` báo dist khớp src.
7. Nghiệm thu: xem dòng dưới.
8. Đơn giản: `loiBaoPhi` gọn. Chỉ còn bản chép lời ở orders.js:1117.

NGHIỆM THU: 15/15 mục có bằng chứng (A1–A6, B1–B2, C1–C2, D1–D3) · mục thiếu: không có. A4 phần "giỏ chỉ thẻ không nhận giao" có ca, nhưng đột biến của nó bắt sai lý do (lỗi 1). D4 chưa tới bước.

CHƯA SOÁT ĐƯỢC:
- Turso thật: khoá UNIQUE và giao dịch khi hai yêu cầu cùng lúc (mới thử trên SQLite).
- Ahamove thật.
- Màn App KH có tuân lời dặn "không gọi báo giá giữa hai lần gửi" không.
- Không chạy lại bài trên cây gốc e055ac3 — chỉ đọc bang_chung_do.txt.
- Chưa chạy `node tu_chay/cong.js chay`, chưa chạy /soat-bao-mat.

BÀI HỌC:
- KHOÁ: dot_bien.py nên so cả MÃ LỖI mong đợi khi chạy đột biến (vd BV-GIAO-CHI-MON phải ra `HTTP 200`), không chỉ tên ca `✗ A4l`. Đã hai vòng liền ca A4l "BẮT" vì một phép khác chặn trước (BAO_PHI_DA_DUNG, rồi GOI_HANG_KHONG_BAN).
- NGUYÊN TẮC (K3): sửa một ca "bắt oan" thì phải CHẠY đột biến và đọc câu trả về trước khi ghi "nay bắt đúng lý do". Dữ liệu ca phải đủ mọi điều kiện cho nhánh nguy hiểm chạy tới (hạng phải có gói bán được).
- NGUYÊN TẮC (K4): gom lời lỗi về một chỗ thì grep nguyên văn lời đó khắp server/ (orders.js:1117 sót), không chỉ grep tên hàm.

## Vòng sửa 4 (LUAT §6.5 — soát vòng 3 chỉ còn lỗi NHẸ; chat soát thay, không gọi agent soát nữa)
- Lỗi 1: A4l cho hạng một gói 3 tháng ĐANG BÁN → BV-GIAO-CHI-MON đỏ đúng nhánh nguy hiểm (`✗ A4l … — HTTP 200`); mẫu đột biến đòi `— HTTP 200`.
- Lỗi 2: sửa câu sai ở mục Vòng sửa 2 (ghi rõ đã sai và vì sao).
- Lỗi 3: orders.js nhánh ghiChuyenDon thua dùng `giaoHang.LOI_BAO_PHI.BAO_PHI_DA_DUNG` — grep nguyên văn "Báo phí này đã dùng" trong server/ chỉ còn ở LOI_BAO_PHI.
  Phụ: hồ sơ số đột biến 35 + bảng thêm dòng VS-GIU-CHE-LUOI / VS-BO-VE-BAM / BV-GIANH.
- Kết quả: thu_KHMUA2 72/0 (gốc 9/60) · đột biến 35 · BẮT 35 · SỐNG 0 · HỎNG 0 · LẠC 0 (đối chứng xanh) · `npm test -- --day-du` PASS 141 · FAIL 0 · CẢNH BÁO 1.
SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật
/soat-bao-mat (HEAD f43eac98, mốc e055ac3^..HEAD). Bước 2: 0 lỗ hổng · bước 3 (lọc): không cần · sau lọc: 0. Nguyên văn báo cáo:

Không tìm thấy lỗ hổng nào (không có phát hiện HIGH hay MEDIUM nào đạt độ tin cậy từ 7 trở lên) trong `e055ac3^..HEAD` của nhánh `viec/KH-MUA-2`.

Đã soát toàn bộ diff ở `server/` và `client/src/`. Mình chỉ đọc code, không sửa file, không commit.

**Các điểm đã kiểm và kết luận:**

1. **Phân quyền báo phí (dạng IDOR).** `server/utils/donApp.js`, hàm `kiemBaoPhi`:
   - Báo phí có `khach_id` khác khách trong token, hoặc `khach_id` NULL (báo phí của quầy), đều bị từ chối.
   - Hai trường hợp trả CÙNG một lỗi `BAO_PHI_KHONG_HOP_LE`, nên không dò được báo phí của người khác có tồn tại hay không.
   - Mã báo phí là `crypto.randomBytes(16)` (`giaoHang.js` `taoBaoPhi`), không đoán được.
   - `khachId` lấy từ `req.khach.id` (`routes/kh/giao.js` `baoPhi`), không lấy từ thân yêu cầu.
   - Khi đặt đơn, `kiemVaBaoGia` gọi `kiemBaoPhi` trước khi tạo phiên.

2. **Tiền ship do máy chủ tính.**
   - Thân giỏ App chỉ được chép `ma_bao_phi`, `ten`, `sdt`, `ghi_chu` (`docGiao`); khoá lạ như `phi` bị bỏ qua.
   - `orders.js:794` lấy `finalShippingFee = baoPhiGiao.phi` từ dòng `pos_giao_bao_phi` của máy chủ.
   - Thân `/giao/bao-phi` chỉ nhận `dia_chi` và `ma_goi_y`. Loại xe lấy theo Cài đặt quán, khách không chèn được toạ độ.

3. **Một báo phí chỉ cho một đơn.**
   - Có chỉ mục UNIQUE `idx_don_app_bao_phi` (bước nâng cấp 038).
   - Câu `UPDATE ... WHERE order_id IS NULL` có kiểm `changes` (`ghiChuyenDon`).
   - Lúc chốt phiên, `docBaoPhiDon` vẫn kiểm `order_id`.

4. **Lộ dữ liệu.**
   - `giaoChoApp` chỉ trả danh sách trắng: trạng thái, địa chỉ, phần phí khách trả, tài xế, giờ cập nhật. Không có toạ độ, phí thật, tên hay SĐT người nhận.
   - Hàng đọc lên đều đã giới hạn theo SĐT token: `CAU_DON` lọc `o.customer_phone = ?` và `a.phone = ?` (`donApp.js` dòng 412–416). `dsDon` và `chiTietDon` luôn truyền `phone` từ token.
   - Câu `pos_giao_chuyen` mới trong `tomTatDonThat` chỉ đọc theo `ids` của các hàng đã giới hạn đó.
   - `GET /giao/cai-dat` không cần token, nhưng chỉ trả cờ mở/đóng, giờ nhận, km tối đa, cờ gợi ý và câu "không hoàn". Không trả `sdt_quan` hay điểm lấy hàng.
   - Lời lỗi trả cho khách chỉ có `{ error, code }`.

5. **Xác thực route.**
   - `/giao/dia-chi` và `/giao/bao-phi` được khai sau `router.use(xacThucKhach)` (`routes/kh/index.js`).
   - Thay đổi ở `routes/giao-hang.js` chỉ thêm `req.user.username`; route vẫn sau `authenticate`.

6. **Chèn mã (injection).**
   - Mọi câu SQL mới đều dùng tham số `?`.
   - Ở `doiTienTrinh`, `${cotNguoi}` và `${cotLuc}` là hằng số, không phải dữ liệu người dùng.
   - Phía quầy chỉ thêm nhãn JSX `{c.app && ...}`, không dùng `dangerouslySetInnerHTML`.

**Ngoài phạm vi soát:** mình không đọc `utils/ahamove.js` (mã gốc, không thuộc diff) và không chạy thử bất kỳ lệnh tấn công nào.

SOÁT BẢO MẬT: ĐẠT

## Nghiệm thu — đếm từng mục (bằng chứng: cong_cu/thu_KHMUA2.js 72 ca ở HEAD; đột biến viec/KH-MUA-2/dot_bien.py 35/35 BẮT)
- A1 gợi ý địa chỉ, trần khách + IP, không khoá → goi_y false: A1a–A1e.
- A2 báo phí, người app_kh:<id> + khach_id, mã lỗi cùng quầy (QUA_KHOANG_CACH, NGOAI_GIO_GIAO, AHAMOVE_PHI_0, AHAMOVE_LOI, AHAMOVE_CHUA_CAI), trần lượt: A2a–A2j.
- A3 báo phí gắn khách; của khách khác / quầy → BAO_PHI_KHONG_HOP_LE; hết hạn; một báo phí một đơn; đua: A3a–A3l (+ D1b câu giành trong giao dịch).
- A4 giỏ giao, phí máy chủ, tổng = món + phí, mã / hạng không giảm phí, voucher ship, không thu hộ: A4a–A4l.
- A5 khối giao chỉ của chính khách, bảng trạng thái, không lat / lng / phí thật: A5a–A5h.
- A6 cài đặt giao + câu "không hoàn" sửa được: A6a–A6e.
- B1 quầy: cột Mới, nhãn App, Nhận đơn = Đang làm (Q1 Cách 1), hai máy cùng bấm, đơn quầy không đổi: B1a–B1i.
- B2 huỷ: chưa trả khách huỷ; đã trả chỉ quầy (quản lý), hoàn toàn bộ; chọn đồ đã pha: B2a–B2e.
- C1 hợp đồng v22 + thu_HOPDONG_KH 113/0 (gốc 101/3); đột biến BV-HOPDONG-CUA-BAO-PHI, VS-HOPDONG-CON-CHUA-GIAO.
- C2 viec/KH-MUA-2/BAO_APPKH.md (luồng 5 bước, bảng trạng thái, mã lỗi + lời gợi ý, câu không hoàn) — đối chiếu tay.
- D1 ca bắt buộc: A3a (khách A dùng của B) · A4b (phí 0 / thấp từ App) · A3f + D1b (hai đơn cùng lúc) · A3d (hết hạn) · A2c (km vượt) ·
  D1a (chưa thu đủ không gọi xe) · A5e (/don/:ma khách khác → 404) · A5b / A5d (không lộ lat / lng / phí thật).
- D2 K5: D2a (App tại quán / App cũ) · B1b + D1a (đơn quầy giao) · D2d (nạp) · A4l (thẻ không giao) · A4j / A4k (voucher ship) · B1h (tại quán Đang làm → Xong).
- D3 đột biến có đối chứng: BV-CHU-BAO-PHI · VS-PHI-THAN · BV-GIANH + BV-UNIQUE · VS-LO-TOA-DO / VS-LO-TOA-DO-BAO-PHI · BV-TRAN-BAO-PHI — tổng 35, BẮT 35.
- D4 /soat-bao-mat ĐẠT (trên) · /ra-soat 3 vòng (vòng 2, 3 ĐẠT; vòng sửa 4 chat soát thay) · `npm test -- --day-du` PASS 141 · FAIL 0 ·
  cong.js chay: dòng cuối file · thao tác tay: mục dưới.

## Thử tay (chủ quán — sau khi gộp và Render triển khai)
1. Đơn App giao (khi App KH làm xong màn) → màn Giao hàng: thẻ ở cột "Mới", nhãn tím "App"; bấm "Nhận đơn" → thẻ sang "Đang pha" và màn
   "Đơn App" đơn đó hiện "Đang làm".
2. Đơn App giao thứ hai: bấm "Đang làm" ở màn "Đơn App" → thẻ ở màn Giao hàng tự sang "Đang pha".
3. Ahamove bản thử (chỉ khi bạn cho, theo LUAT_THU_AHAMOVE): bấm "Gọi tài xế" cho đơn App đó → App thấy "Đang tìm tài xế", rồi tên + biển số tài xế.

## Báo cáo 7 mục
VIỆC:        KH-MUA-2 — Khách đặt GIAO AHAMOVE trên App: gợi ý địa chỉ, báo phí, trả đúng phí, theo dõi tài xế
ĐÃ SỬA:      server/routes/kh/giao.js (mới) — 3 cửa cai-dat / dia-chi / bao-phi, trần lượt khách + IP, danh sách trắng
             server/routes/kh/index.js — khai 3 route (cai-dat trước xacThucKhach)
             server/utils/donApp.js — docGio nhận giao (docGiao); kiemBaoPhi (chủ báo phí, đang bị giữ, không che lưới 10 giây); thanDon / baoGia
               (phi_giao gốc); datDon giữ ma_bao_phi (UNIQUE) + tách đụng khoá; than lưu giao; giaoChoApp (khối giao); doiTienTrinh = nhanDon
             server/utils/giaoHang.js — taoBaoPhi ghi khach_id; ghiChuyenDon đơn App → 'moi'; nhanDon một giao dịch (thẻ + đơn App); danhSach `app`;
               chu_khong_hoan (Cài đặt + hằng số); nguoiNhanHopLe; LOI_BAO_PHI
             server/routes/kh/loi.js — 4 mã giao (lời từ LOI_BAO_PHI), bỏ CHUA_GIAO · server/routes/giao-hang.js — Nhận đơn ghi người
             server/routes/orders.js — một dòng: lời BAO_PHI_DA_DUNG từ LOI_BAO_PHI · server/nang_cap/038_giao_app.js (mới)
             client/src/pages/GiaoHang/index.jsx + giaoHang.css — nhãn App · client/dist (build) · HOP_DONG_API_KH.md v22
BÀI THỬ:     thu_KHMUA2.js trên gốc e055ac3 → ĐỎ 9 đạt · 60 hỏng (cửa 404 / 401, giỏ giao CHUA_GIAO); sau vá → XANH 72 · 0.
             thu_HOPDONG_KH.js gốc 101/3 → 113/0 · thu_KHMUA1.js gốc 120/2 → 122/0 · đột biến 35 · BẮT 35 (đối chứng xanh) ·
             npm test -- --day-du PASS 141 · FAIL 0 · CẢNH BÁO 1.
ĐÃ RÀ K4:    grep "cach_nhan" donApp.js → docGio, bamGio, tomTat (2 nhánh), datDon — xử lý hết; grep "kiemBaoPhi|kiemVaBaoGia" → 5 chỗ, mỗi chỗ đúng
             boQua; grep "0\d{8,10}" server/ → 2 chỗ (nguoiNhanHopLe + giao_sdt_quan — luật khác); grep "Báo phí này đã dùng" server/ → 1 chỗ (LOI_BAO_PHI);
             lối tạo đơn có giao (POST /orders, phiên quầy, phiên App ví / QR webhook) — cùng orders.js; huỷ / hoàn / xoá — có sẵn, có ca B2.
CHƯA KIỂM:   Ahamove thật (báo phí có tính tiền / trần lượt không; dạng tin thật) · Turso thật (UNIQUE + giao dịch khi hai yêu cầu cùng lúc — chỉ thử SQLite) ·
             màn App KH (chat App làm; App có tuân lời dặn không gọi báo giá giữa hai lần gửi không) · Render có chặn truy cập thẳng bỏ qua Cloudflare
             không (trần lượt trong bộ nhớ) · mọi lối đổi đơn sang refunded mà không đóng thẻ giao · một lần thu_gia_lap đỏ "data/ không đổi" khi chạy
             chồng với bộ đột biến (chạy riêng 179/0; đo bộ đột biến không chạm data/) — không truy được tiến trình đã chạm file · thao tác tay ở quầy.
GIT:         git log --oneline -2 ở câu trả lời cuối phiên
BÀI HỌC:     KHOÁ 1 · NGUYÊN TẮC 2 · BỎ 4 — chi tiết ở ## Bài học

## Bài học
Sự cố (bước 11.1): soát vòng 1 bắt kiemBaoPhi che lưới 10 giây; soát vòng 1 bắt thiếu ca D1 + đột biến BV-GIANH; BV-GIANH SỐNG trên GIAO-1 (ca dùng
lại lần lượt bị phép đọc chặn sớm); đột biến A4l "BẮT" oan hai vòng liền (BAO_PHI_DA_DUNG rồi GOI_HANG_KHONG_BAN); BV-HET-HAN SỐNG (kiểm trùng luật
quầy); lời lỗi chép đôi (loi.js, orders.js); người gác chặn: B-BIMAT-CHU (chạy bài chưa commit có cụm bí mật; ghi hồ sơ có cụm đó), B-PHANTICH (nối
lệnh chạy script), B-DICHCHU (đích ghi là biến), B-CD-VITRI, B-CHUONGTRINH (until); kho nông → npm test đỏ oan; thu_gia_lap đỏ khi chạy chồng.
- KHOÁ (đề xuất — ngoài Phạm vi `tu_chay/`): bộ chạy đột biến chung đòi mẫu có CẢ tên ca VÀ mã / HTTP của nhánh nguy hiểm (vd `✗ A4l .*— HTTP 200`)
  cho mọi đột biến bỏ phép chặn. Ca đỏ: dựng lại A4l bản bp4 (báo phí đã dùng) → BV-GIAO-CHI-MON phải ra LẠC thay vì BẮT. Trong Phạm vi việc này:
  đã làm cho A4l (viec/KH-MUA-2/dot_bien.py).
- NGUYÊN TẮC K4 (đề xuất cho KHUON_LOI.md — ngoài Phạm vi): "Thêm cổng chặn sớm TRƯỚC các lưới có sẵn của cùng hàm (lưới trùng, tra khoá) → rà thứ
  tự: cổng mới có che lưới cũ không, hợp đồng của lưới cũ còn đúng không. Đã gây: KH-MUA-2 kiemBaoPhi trả BAO_PHI_DA_DUNG trước lưới 10 giây — App
  bấm đúp ra lỗi thay vì đơn trước."
- NGUYÊN TẮC K3 (đề xuất cho KHUON_LOI.md — ngoài Phạm vi; gộp với dòng K3 bổ sung 11.11 nếu chạm trần khuon_loi_toi_da): "Sửa một ca 'bắt oan' →
  CHẠY lại đột biến và ĐỌC câu trả trước khi ghi 'bắt đúng lý do'; dữ liệu ca phải đủ mọi điều kiện cho nhánh nguy hiểm chạy tới. Đã gây: KH-MUA-2
  A4l hai vòng (báo phí đã dùng; hạng không có gói bán)."
- BỎ: kho nông làm npm test đỏ oan — skill bước 1.3 đã có --unshallow (lần này HEAD = FETCH_HEAD nên bước đó không chạy tới; một lần).
- BỎ: các lần người gác chặn — luật đã ghi trong skill, làm theo hướng dẫn là qua.
- BỎ: BV-HET-HAN SỐNG — "một quy tắc một hàm" (LUAT §2) đã có; bỏ dòng trùng là xong.
- BỎ: thu_gia_lap đỏ khi chạy chồng — K3 đã dặn "ca tín hiệu / thời gian không chạy chung đợt nặng"; chạy riêng là xanh.

## Cổng (bước 11.4)
`node tu_chay/cong.js chay . e055ac3^ HEAD viec/KH-MUA-2` ở HEAD e0d25209, cây sạch:
✓ CỔNG CHẠY ĐẠT
(2 cảnh báo A16: thu_HOPDONG_KH gốc 104 ca ≠ head 113; thu_KHMUA2 gốc 69 ca ≠ head 72 — trên gốc vài mục dừng sớm vì cửa chưa có
("bài chạy hết mục"), đúng trường hợp cảnh báo ghi "bỏ qua"; bằng chứng đỏ ở bang_chung_do.txt dùng dòng tổng của cùng lần chạy.)
HEAD ĐÃ KIỂM: e0d25209

## Chat bàn 43 (29.11) — soát lần cuối + ghép
- Soát thay vòng sửa 4 (23c5bc07, f43eac98): ca A4l nay cho hạng có gói 3 tháng ĐANG BÁN → chạm đúng nhánh nguy hiểm; orders.js lời BAO_PHI_DA_DUNG lấy từ
  `giaoHang.LOI_BAO_PHI` (cùng chữ cũ, grep "Báo phí này đã dùng" chỉ còn một chỗ). ĐẠT.
- Ghép viec/GIAO-DIEN-4b (#115, gồm MATKHAU-1 #114) → 21529572: **bước nâng cấp 038_giao_app → 039_giao_app** (038 là MATKHAU-1; hai bước cùng số thì
  bước sau đụng khoá pos_nang_cap và bị BỎ QUA); **hợp đồng /api/kh v22 → v23** (MATKHAU-1 giữ v22; "Ghi chú v23", nhật ký v23, `phien_ban` 23,
  thu_HOPDONG_KH + BAO_APPKH.md đổi theo); xung đột loi.js / thu_HOPDONG_KH.js / HOP_DONG giữ cả hai việc; build lại client/dist.
- Máy chat ở 21529572: thu_HOPDONG_KH 122/0 · thu_KHMUA2 72/0 · thu_MATKHAU1 95/0 · thu_KH1 157/0 · thu_GIAODIEN4b 61/0;
  `--day-du` PASS 142 · FAIL 1 (thu_NDAPI1 — đỏ y hệt trên main, môi trường hộp cát) · CẢNH BÁO 1.
- Gộp #114 → #115 → PR này. Sau gộp gửi BAO_APPKH.md (v23) cho App KH.

HEAD ĐÃ KIỂM: 21529572
