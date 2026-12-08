# GIAO-VIEC-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/GIAO-VIEC-1 · cây sạch · HEAD 3180f53 · FETCH_HEAD 3180f53 (bằng nhau — không kéo)
- git log --oneline -3:
  - 3180f53 PHIEU: GIAO-VIEC-1 đợt 1 — giao việc, ai xem, cần ảnh, kiểm lại, nhắc, lặp lại (chủ quán trả lời 7 câu 14:31)
  - b2fb2e3 Merge pull request #195 from pos-tuquyduong/viec/QUAN-TT-1
  - 25db2f8 QUAN-TT-1: trang_thai — cổng ĐẠT, HEAD ĐÃ KIỂM 5ddd666b

## Tiến độ
- [x] 1 đối chiếu · [x] 2 đọc · [x] 3 kế hoạch (ke_hoach.md)
- [x] 4 bài thử đỏ (bang_chung_do.txt) · [x] 5 sửa · [ ] 6 kiểm · [ ] 8 soát · [ ] 8b soát bảo mật · [ ] 10 báo cáo · [ ] 11 bài học

## Mặc định máy tự chọn (chủ quán đổi → chat sửa phiếu)
- "Cuối ca" = giờ đóng cửa hôm nay theo Giờ hoạt động; chưa cài lịch → 23:59.
- Việc lặp lại bỏ lỡ hôm qua không kéo sang hôm nay (chỉ bản hôm nay hiện) — trừ bản bị "Làm lại" (hiện tới khi làm xong); việc giao một lần chưa xong thì hiện
  tới khi xong (tối đa 12 tháng — dòng giao cũ hơn bị dọn theo ngày giao).
- "Cuối ca" của việc LẶP khi quán đóng qua nửa đêm → giờ hạn hằng ngày 23:59 (việc một lần vẫn hạn đúng giờ đóng hôm sau).
- Việc giao Ca sáng / Ca tối: nhân viên VÀ quản lý đứng ca là người làm (cùng Kho — quản lý làm mọi việc); chưa chọn ca → người làm của cả hai ca.

## Chỗ vá → đột biến (viec/GIAO-VIEC-1/dot_bien.py — cổng A17 / A18)
| Chỗ vá | Đột biến |
|---|---|
| route POST /viec/giao chỉ chủ / QL (duong.js) | BV-QUYEN-TAO |
| hạn "Trong 1 giờ" máy chủ tính (tinh.tinhHan) | VS-HAN-MOT-GIO |
| ai xem mặc định + Quản lý (tinh.kiemGiao) | VS-AI-XEM-MAC-DINH |
| nút (+) chỉ chủ / QL (pages/Viec/tinhGiao.js hienNutThem) | BV-NUT-THEM |
| vị từ xem ba mức (tinh.xemDuoc) | VS-XEM-QL-LUON |
| danh sách lọc theo quyền xem (giaoViec.danhSach) | BV-XEM-LOC |
| ảnh chỉ người xem được (giaoViec.docAnh) | BV-ANH-QUYEN |
| ca chỉ tính khi chọn hôm nay (duong.aiXem ca_ngay) | BV-CA-NGAY |
| nhóm QUÁ HẠN của màn (nhomViec) | BV-NHOM-QUA |
| cần ảnh mới báo xong (giaoViec.xong) | BV-CAN-ANH |
| chỉ người làm báo xong (giaoViec.xong laNguoiLam) | VS-XONG-NGUOI-XEM |
| ảnh thật theo byte đầu (duong POST xong) | BV-ANH-THAT |
| hai người bấm xong một lần ghi (HTTP song song) | BV-XONG-DUA-KIEM, BV-XONG-DUA-GHI (tách vòng 1) |
| cần kiểm lại → kiem_tt cho | BV-KIEM-CHO |
| hộp Cần duyệt chỉ người giao / chủ quán (choKiem) | VS-HOP-MOI-VIEC |
| quyền Đạt / Làm lại (giaoViec.kiem) | BV-KIEM-QUYEN |
| người làm không tự kiểm (TU_DUYET + câu ghi) | BV-TU-DUYET-KIEM, BV-TU-DUYET-DAT, BV-TU-DUYET-LAM-LAI (tách vòng 1) |
| Làm lại phải có lý do (duong) | BV-LAM-LAI-LY-DO |
| Làm lại xoá ảnh cũ | VS-LAM-LAI-GIU-ANH |
| Kho xongViec chặn việc giao | BV-KHO-XONG-LACH |
| Kho moLai chặn việc giao | BV-KHO-MO-LAI |
| Kho dsMau không lộ mẫu giao | BV-KHO-MAU-LO |
| Kho suaMau / xoaMau không đụng mẫu giao | BV-KHO-MAU-SUA |
| Kho docViec bỏ việc giao | BV-KHO-DOC-VIEC |
| Kho sinhViec: bản giao không chặn việc Kho | BV-KHO-SINH-CHAN |
| quá hạn: đúng mốc chưa quá (tinh.quaHan) | VS-QUA-HAN-BANG |
| nhắc theo số phút cài đặt (tinh.trangThaiNhac) | BV-NHAC-PHUT |
| mặc định nhắc 15 phút (tinh.LOAI.giao_viec) | VS-NHAC-MAC-DINH |
| quá hạn chỉ báo người giao + chủ quán (giaoViec.nhac) | VS-NHAC-NGUOI-KHAC |
| máy dùng chung không kêu (coTieng) | VS-MAY-CHUNG-KEU |
| thẻ nhắc gắn người (nhacCua) | BV-NHAC-CUA |
| lặp một bản / ngày (sinh, mau_id + INSERT OR IGNORE) | VS-SINH-KHONG-MAU |
| lặp theo thứ (DUNG_THU) | BV-THU-LAP |
| dọn ảnh đúng 30 ngày (<=) | VS-DON-ANH-NHO-HON |
| dọn dòng 12 tháng (đúng mốc giữ) | VS-DON-DONG-BANG |
| dọn chỉ dòng giao, không đụng việc Kho | BV-DON-DONG-KHO |
| ảnh việc không vào sao lưu Excel | BV-SAO-LUU-ANH |
| vòng sửa 1: nhóm quá hạn theo cờ máy chủ (nhomViec) | VS-NHOM-TU-TINH |
| vòng sửa 1: danh sách trả cờ qua_han | BV-CO-QUA-HAN |
| vòng sửa 1: quản lý đứng ca là người làm (laNguoiLam) | VS-CA-CHI-NV |
| vòng sửa 1: báo xong lần hai — kiểm trước câu ghi (lời nói ai xong) | BV-XONG-DUA-KIEM |
| vòng sửa 1: câu ghi xong khoá xong_luc IS NULL (đọc cũ) | BV-XONG-DUA-GHI |
| vòng sửa 1: tự duyệt — kiểm trước | BV-TU-DUYET-KIEM |
| vòng sửa 1: tự duyệt — câu ghi Đạt / Làm lại | BV-TU-DUYET-DAT, BV-TU-DUYET-LAM-LAI |
| vòng sửa 1: đua kiểm — câu ghi Đạt / Làm lại (kiem_tt = cho) | BV-KIEM-DUA-DAT, BV-KIEM-DUA-LAM-LAI |
| vòng sửa 1: một vị từ "còn phải làm" (CON_LAM) cho danh sách + nhắc | VS-LAM-LAI-AN |
| vòng sửa 1: Kho xoaMau không xoá mẫu giao | BV-KHO-MAU-XOA |
| vòng sửa 1: chiều ngược — đường giao không đụng việc Kho (docMot) | BV-GIAO-DOC-KHO |
| vòng sửa 1: ViecNoi — máy dùng chung không kêu (chỗ nối) | VS-NOI-KEU-MAY-CHUNG |
| vòng sửa 1: ViecNoi — thẻ nhắc gắn người (chỗ nối) | BV-NOI-NHAC-NGUOI |
| vòng sửa 1: dải nhắc vẽ (DaiViec) | BV-DAI-NHAC |
| vòng sửa 1: "Cuối ca" lặp, đóng qua nửa đêm → 23:59 | VS-CUOI-CA-QUA-DEM |
| vòng sửa 1: ngừng lặp chỉ người giao / chủ quán | BV-NGUNG-LAP-QUYEN |
| vòng sửa 1: nút Ngừng lặp tắt khi mẫu đã ngừng (con_lap) | VS-NGUNG-LAP-CON |

Tên đột biến: BV-QUYEN-TAO, VS-HAN-MOT-GIO, VS-AI-XEM-MAC-DINH, BV-NUT-THEM, VS-XEM-QL-LUON, BV-XEM-LOC, BV-ANH-QUYEN, BV-CA-NGAY, BV-NHOM-QUA, BV-CAN-ANH,
VS-XONG-NGUOI-XEM, BV-ANH-THAT, BV-XONG-DUA-KIEM, BV-XONG-DUA-GHI, BV-KIEM-CHO, VS-HOP-MOI-VIEC, BV-KIEM-QUYEN, BV-TU-DUYET-KIEM, BV-TU-DUYET-DAT, BV-TU-DUYET-LAM-LAI,
BV-LAM-LAI-LY-DO, VS-LAM-LAI-GIU-ANH, BV-KHO-XONG-LACH,
BV-KHO-MO-LAI, BV-KHO-MAU-LO, BV-KHO-MAU-SUA, BV-KHO-DOC-VIEC, BV-KHO-SINH-CHAN, VS-QUA-HAN-BANG, BV-NHAC-PHUT, VS-NHAC-MAC-DINH, VS-NHAC-NGUOI-KHAC,
VS-MAY-CHUNG-KEU, BV-NHAC-CUA, VS-SINH-KHONG-MAU, BV-THU-LAP, VS-DON-ANH-NHO-HON, VS-DON-DONG-BANG, BV-DON-DONG-KHO, BV-SAO-LUU-ANH,
VS-NHOM-TU-TINH, BV-CO-QUA-HAN, VS-CA-CHI-NV, BV-KIEM-DUA-DAT, BV-KIEM-DUA-LAM-LAI, VS-LAM-LAI-AN, BV-KHO-MAU-XOA, BV-GIAO-DOC-KHO, VS-NOI-KEU-MAY-CHUNG,
BV-NOI-NHAC-NGUOI, BV-DAI-NHAC, VS-CUOI-CA-QUA-DEM, BV-NGUNG-LAP-QUYEN, VS-NGUNG-LAP-CON

Kết quả `python3 viec/GIAO-VIEC-1/dot_bien.py` (sau vòng sửa 1, HEAD 5884b69): ĐỐI CHỨNG xanh — 85 đạt · 0 hỏng · ĐỘT BIẾN GIAO-VIEC-1: 54/54 bị bắt.
(Trước vòng 1: 37/37 — người soát chạy lại xác nhận; vòng 1 tách BV-XONG-DUA, BV-TU-DUYET thành từng vế và thêm 17 đột biến.)

## Soát độc lập (/ra-soat) — vòng 1 (agent độc lập — LỖI / NGHI NGỜ chép nguyên văn, các mục sau rút gọn giữ nguyên ý)
KHÔNG ĐẠT

Tóm tắt: phần quyền xem chính đứng vững. Mình không tìm ra đường nào cho nhân viên A đọc được việc hay ảnh "Riêng người làm" của B. Tất cả 37/37 đột biến bị bắt. Nhưng còn 2 lỗi logic thật, 1 lỗ bài thử (đột biến sống), và mục G6 thiếu bằng chứng.

LỖI TÌM ĐƯỢC:
1. server/viec/tinh.js:109 + server/viec/giaoViec.js:28 — Việc LẶP LẠI chọn "Cuối ca" bị quá hạn ngay từ lúc tạo nếu quán đóng cửa lúc 00:00 hoặc sau nửa đêm.
   - tinhHan lấy `gio_han = dong.slice(11,16)` từ giờ đóng của NGÀY HÔM SAU. Ví dụ đóng 00:30 thì ra '00:30'.
   - sinh dựng `han_luc = <hôm nay>T00:30:00`, tức sáng sớm cùng ngày, nên việc báo quá hạn suốt ngày, mỗi ngày.
   - Đã chạy thật: `kiemGiao({han:{kieu:'cuoi_ca'},lap:{kieu:'ngay'}}, '2026-12-08T15:00:00', '2026-12-09T00:30:00')` ra gio_han "00:30".
   - Ngoài ra "Cuối ca" lặp lại đóng cứng giờ đóng của NGÀY TẠO, không theo lịch từng thứ.
   - Bài thử chỉ có ca "chưa cài giờ hoạt động → 23:59" (thu_GIAOVIEC1.js:130).
   - Khuôn: K3 (không có ca mốc qua nửa đêm) + K1.
2. server/viec/giaoViec.js:48-49 (docHien) và :117 (kiem Làm lại) — Bấm Làm lại một bản lặp của NGÀY TRƯỚC làm việc biến mất khỏi mọi danh sách.
   - Ví dụ: sáng nay người giao kiểm việc lặp hôm qua và bấm Làm lại.
   - Làm lại đặt `xong_luc = NULL`, nhưng docHien chỉ hiện bản lặp chưa xong khi `ngay = hôm nay`. nhac (:141) cũng lọc như vậy.
   - Hậu quả: người làm không bao giờ thấy lý do làm lại, việc mất im lặng.
   - Hai vị từ lệch nhau, không có ca thử. Khuôn: K4 (một vị từ cho "hiện" và "mở lại").
3. server/viec/giaoViec.js:15 (docMot `AND nguoi_giao IS NOT NULL`) — Chỗ chặn chiều ngược của đường song song chưa có bài thử nào khoá.
   - Mình đã đột biến tay trong thư mục nháp, bỏ vế này: thu_GIAOVIEC1 vẫn 73 đạt · 0 hỏng, tức đột biến SỐNG.
   - Nếu vế này mất, nhân viên gọi `POST /viec/giao/<id việc Kho>/xong` là đánh dấu xong được việc Kho đặc biệt (bàn giao / pha sẵn / kiểm kê). Đường này lách cổng VIEC_TU_XONG ở kho/viec.js:92.
   - Code hiện tại vẫn đúng, nhưng không có KHOÁ. Khuôn: K3 + K4.
4. server/viec/giaoViec.js:125-131 + duong.js:160 — `DELETE /viec/giao/:id/lap` (ngừng lặp) có cổng quyền laNguoiKiem nhưng KHÔNG có ca thử, cũng không có đột biến. Grep "/lap|ngungLap" trong thu_GIAOVIEC1.js ra 0 chỗ. Khuôn: K3.
5. Đột biến gộp nhiều vế, trái luật VI-ME-1 "đột biến cho TỪNG vế":
   - BV-XONG-DUA (dot_bien.py:36-37) gỡ cả câu kiểm trước (giaoViec.js:86) lẫn khoá trong câu ghi `xong_luc IS NULL` (:89). Mình gỡ RIÊNG khoá trong câu ghi thì bài vẫn 73/73 xanh.
   - Vậy dòng "hai người bấm xong một lần ghi (xong_luc IS NULL)" ở trang_thai.md:33 không được kiểm như lời ghi. Nó bị bắt qua ca "báo xong lần hai", không qua cuộc đua.
   - BV-TU-DUYET (:42-43) cũng gộp 3 vế.
   - BV-KHO-MAU-SUA chỉ đột biến suaMau. Vế lọc của xoaMau (kho/viec.js:200) không có đột biến riêng, dù ca L244-246 có kiểm.
   - Khuôn: K3.
6. G4 "máy quầy không tiếng" và "đổi người mất thẻ" chỉ thử trên hàm thuần coTieng / nhacCua (thu_GIAOVIEC1.js:284, 286).
   - Chỗ nối thật ở ViecNoi.jsx không bị khoá: lệnh kêu trong useViec (`if (nhacMoi.length && coTieng(laMayChung(), false))`), dòng trả `nhac: nhacCua(nhac, nguoi)`, và nhánh vẽ DaiViec.
   - Đột biến cho ViecNoi luôn kêu sẽ sống.
   - Trái bổ sung 11.11 ("khoá nhánh vẽ, không chỉ dò hàm"). Khuôn: K3.
7. server/viec/giaoViec.js:19 ghi "màn không tự tính lại", nhưng client/src/pages/Viec/tinhGiao.js:15 (nhomViec) tự tính lại `qua` bằng công thức riêng, trong khi nhãn ở GiaoViec.jsx:151/156 dùng `v.qua_han` của máy chủ.
   - Hai biểu thức cho cùng một vị từ, và chú thích sai với code.
   - Cách gọn hơn: nhomViec dùng `v.qua_han`.
   - Khuôn: K1 + K4.

NGHI NGỜ:
- Tham số ?ca=:
  - Truyền ca chỉ THU HẸP (tinh.js:88-89), không mở rộng. Nhân viên không thấy việc ca khác nhờ truyền ca.
  - Nhưng KHÔNG truyền ca (hoặc ca_ngay cũ) thì nhân viên là "người làm" của CẢ việc ca sáng lẫn ca tối: thấy được, báo xong được, kể cả mức "Riêng người làm".
  - Kho làm ngược lại: kho/tinh.js:240, hai ca + chưa chọn ca thì không thấy việc ca.
  - laNguoiLam bỏ qua so_ca. Ca lại lưu theo MÁY (KHOA_CA, tinhGiao.js:33), nên người đăng nhập sau ở máy quầy thừa hưởng ca của người trước (lỗi có sẵn của Kho, nay lan sang).
  - ke_hoach.md:41 có ghi đây là thiết kế. Chủ quán nên xác nhận.
- Quản lý không phải "người làm" của việc giao Ca sáng / Ca tối (tinh.js:89 chỉ tính staff), nên quản lý đứng ca không báo xong được. Kho thì cho quản lý làm mọi việc (kho/tinh.js:238). Có thể là chặn nhầm (K5).
- giaoViec.js:36 dọn dòng theo `ngay` (ngày tạo). Việc một lần CHƯA XONG tạo từ hơn 12 tháng trước bị xoá im lặng, trái trang_thai.md:16 "hiện tới khi xong". tinhHan 'ngay' cũng không có trần ngày (tinh.js:111).
- Hạn "Trước HH:MM" đã qua trong ngày bị quá hạn ngay khi tạo. Bản lặp tạo sau giờ hạn cũng quá hạn ngay (giaoViec.js:72). Có thể đúng ý, chưa có câu chốt.
- Nhóm "XONG HÔM NAY" (GiaoViec.jsx:186) gồm cả việc xong từ hôm trước đang chờ kiểm (docHien `kiem_tt='cho'`). Nhãn sai nhẹ.
- Sau khi bấm "Ngừng lặp", bản hôm nay vẫn còn `mau_id`, nên nút "Ngừng lặp" và nhãn "lặp lại" vẫn hiện. Bấm lại thì báo thành công mà không làm gì (giaoViec.js:21, 129).
- Gọn hơn:
  - api.js: viecApi.tomTat (dòng 585) nay là code chết, đã thay bằng tomTatCa. Nên cho tomTat nhận tham số `ca = ''` (LUAT §3 không để code chết).
  - laNguoiKiem (giaoViec.js:16) là phép thuần, nên nằm ở tinh.js.
  - Tên `aiXem(req)` (duong.js:48) dễ nhầm với trường `ai_xem` / `tinh.AI_XEM`.

Đã kiểm, không thấy lỗi: (bảo mật / quyền đủ các đường đọc / ghi; mọi đường Kho lọc `nguoi_giao IS NULL` — kho/viec.js:41, 91, 103, 160, 183, 200; K5 VIECDUYET1 94/94, KHOGON1 145/145, SAOLUU2 40/40; không trường tiền; tên + giờ xong do máy chủ ghi; P1 hợp lệ; bài thử 73/0, gốc 4/69; dot_bien.py đối chứng xanh, 37/37 BẮT.)

NGHIỆM THU: 4/6 mục có đủ bằng chứng · mục thiếu: G4 (một phần — chỗ nối ViecNoi), G6 (chưa ghi npm test / --day-du / cong.js chay, chưa có thao tác thử tay, thiếu ca "Cuối ca" qua nửa đêm).

CHƯA SOÁT ĐƯỢC: --day-du chưa xong khi nộp; npm test và cong.js chay chưa chạy; không xem được origin/main (bước 075 còn trống lúc gộp); giờ hoạt động thật của quán; hành vi thật trên điện thoại (camera, tiếng); đua thật trên Turso (trongGiaoDich có xếp hàng không).

BÀI HỌC:
- KHOÁ: ca "route giao gọi trên id việc Kho → 404" (khoá docMot) + ca ngừng lặp (QL khác 403, người giao 200); dot_bien.py tách mỗi vế một đột biến (XONG-DUA câu ghi riêng, TU-DUYET từng vế, xoaMau riêng); ca "Cuối ca" lặp với giờ đóng 00:00 / 00:30; ca "Làm lại bản lặp ngày trước vẫn hiện cho người làm"; bài khoá nhánh nối trong ViecNoi.
- NGUYÊN TẮC (KHUON_LOI): K3 hạn / giờ qua nửa đêm phải có ca mốc 00:00 và sau 00:00 — HH:mm cắt từ giờ đầy đủ mất phần ngày; K4 thêm đường "mở lại / trả về" thì rà lại vị từ "còn hiện" của danh sách; K3 đường song song khoá CẢ HAI chiều (Kho→Giao và Giao→Kho).

## Câu hỏi

## Phát hiện
- Khôi phục một bản sao lưu cũ ghi đè kho_viec (cờ co_anh = 1) mà bảng ảnh không có trong sao lưu → bấm "Ảnh" trả 404 "Không có ảnh" (không sập, không tiền).
- Việc giao một lần chưa có nút "Huỷ / sửa việc" (đợt 1 không có trong Nghiệm thu) — giao nhầm thì để đó hoặc báo xong; đề xuất đợt 2.
- Vòng sửa 1 — NGHI NGỜ của soát đã xử lý / để lại:
  - ?ca= chưa chọn → nhân viên là người làm của cả hai ca (khác Kho: hai ca + chưa chọn → không thấy việc ca). Giữ theo kế hoạch (bỏ sót việc nguy hơn thấy thừa);
    ca lưu theo MÁY (khoá chung với Kho) — người sau ở máy quầy thừa hưởng ca người trước: lỗi có sẵn của Kho, ghi lại cho chủ quán xem.
  - Quản lý đứng ca: ĐÃ SỬA (là người làm việc ca, như Kho).
  - Việc một lần chưa xong quá 12 tháng bị dọn theo ngày giao: giữ (phiếu "dòng 12 tháng"); "Chọn ngày" không có trần ngày — để chủ quán quyết nếu cần.
  - "Trước HH:MM" đã qua trong ngày / bản lặp sinh sau giờ hạn → quá hạn ngay: đúng nghĩa hạn, không đổi.
  - Nhóm "XONG" ở màn gồm cả việc xong hôm trước đang chờ kiểm (tiêu đề nhóm ghi "XONG HÔM NAY") — nhãn lệch nhẹ, không đổi.
  - Ngừng lặp: ĐÃ SỬA (nút + nhãn tắt theo mẫu còn hay không; bấm lại → 404). viecApi.tomTat chết: ĐÃ GỘP (tomTat nhận ca).
  - laNguoiKiem để ở giaoViec.js (chỉ file đó dùng), tên aiXem(req) ở duong.js: giữ (đổi tên không thêm đúng).
  - "Cuối ca" lặp tạo khi đang trong ca qua nửa đêm (vd 00:10, đóng 00:30 cùng ngày) → giờ hạn 00:30 mỗi ngày (quá hạn từ sáng) — hiếm; muốn chặn thì
    cần giờ MỞ của ca, để đợt 2.
- Mẫu giao việc lặp lại chỉ "Ngừng lặp" được ở mục Việc (màn Mẫu việc Kho cố ý không liệt kê vì có quyền xem riêng); sửa mẫu = ngừng rồi giao lại.
