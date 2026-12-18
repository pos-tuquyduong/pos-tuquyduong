# TANG-TAY-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/TANG-TAY-1 · cây sạch lúc mở phiên.
- HEAD 35219a3 · FETCH_HEAD 35219a3 (bằng nhau, không kéo).
- git log --oneline -3:
  - 35219a3 PHIEU: TANG-TAY-1 — tặng điểm / voucher tay (chờ duyệt kế hoạch)
  - 2d4496a Merge pull request #246 from pos-tuquyduong/viec/KHOIPHUC-1
  - 2ba9e8c KHOIPHUC-1: Phát hiện — cổng GitHub A13 FAIL 1 không tái hiện (kho + cây mới kiểu CI: --day-du 243·0), khoanh vùng + đề xuất in dòng ✗

## Đối chiếu bản chụp — lượt `tiep` (18.12)
- HEAD 1c14070 · FETCH_HEAD ce4433e → HEAD là tổ tiên → `git pull --ff-only` → ce4433e.
- git log --oneline -3:
  - ce4433e PHIEU: TANG-TAY-1 — chat duyệt kế hoạch (Q1–Q7 đồng ý đề xuất)
  - 1c14070 TANG-TAY-1: kế hoạch (chờ duyệt) + trạng thái — đã qua agent soát 4 câu
  - 35219a3 PHIEU: TANG-TAY-1 — tặng điểm / voucher tay (chờ duyệt kế hoạch)

## Bước đang làm
- Kế hoạch đã duyệt (phiếu mục "Chat duyệt kế hoạch 1c14070f"). Bước 4 xong (đỏ trên gốc — `bang_chung_do.txt`); bước 5–7 xong (code + build + commit từng file).
- Lệch nhỏ có chủ ý so với kế hoạch: trường thân là `kieu` ('diem' | 'voucher') vì `loai` đã là loại yêu cầu; logic tặng tách file mới `server/viec/tangTay.js`
  (duLieu.js gần 500 dòng); trần mặc định GIEO vào Cài đặt (`database.js` loyaltyDefaults, số lấy từ `viec/tinh.js`) để màn không viết số cứng.
- Siết bài thử sau khi chạy đột biến: T4 khoá khối ô trần nằm TRONG `{isAdmin && (` (trước chỉ dò chữ); N1c dựng khoá XOA-<id> THẬT (trước dùng chuỗi
  giả, không có dòng khách → đột biến bỏ kiểm `coTaiKhoan` SỐNG). Truy nguyên: vế `coTaiKhoan` không bao giờ đổi kết quả (SĐT gửi lên được chuẩn hoá bỏ '-';
  lúc duyệt SĐT lưu là số thường còn dòng khách đã đổi sang XOA-) → bỏ vế thừa, thay đột biến bằng `VS-khach-tho` (tra SĐT thô) — N1c BẮT.

## Câu hỏi
- (đã trả lời ở phiếu 18.12 15:10 — Q1–Q7 đồng ý đề xuất) Chờ chủ quán duyệt kế hoạch + 7 đề xuất Q1–Q7 ở `ke_hoach.md` mục 7 (trần 100 điểm / lần; nhân viên không làm thẳng; quản lý gõ mật khẩu;
  khách chỉ thấy "Quán tặng"; giữ nguyên luật hoàn điểm; tặng được cả khi tắt tích điểm; Đối soát là khối riêng "Quán tặng").

## Soát kế hoạch (agent phụ, chỉ đọc — 4 câu)
- Phạm vi: không file ngoài. Cách ngắn hơn: không đáng kể (bỏ ca tĩnh N2j — đã bỏ).
- Lỗi đã sửa trong kế hoạch: (1) `thu_CANDUYET2.js:148,474` khoá danh sách loại / `cach_lam` → thêm vào bảng thay đổi (LUAT §6.7, bài sửa đỏ trên gốc);
  (2) `thu_QUYENRA1.js:131-138` T2b chỉ nhận chữ `checkPermission('…')` → cổng `checkPermission('tang_tay')` ở route; (3) sót `xoaTaiKhoan.js:256-257`
  → thêm `tang_tay` + ca N6g; (4) lý do "khôi phục không mang pos_yeu_cau" sai (`backup.js:273-274` sổ tiền chép cả hai) → sửa lời; (5) Đối soát lấy ba
  nguồn → một nguồn (nhật ký); N3i thiếu đột biến → thêm `VS-mot-gd` + ca chạy thật; N4a số cố định bị ca khác cộng dồn → chạy ngay sau 3 lần tặng
  đầu; N5b chấp nhận 403 → đòi 200 cả hai; Q5 chưa có ca → N6f; nút dùng `kh.id && kh.phone`; Đối soát lệch khuôn "Điều chỉnh ví" → Q7.

## Phát hiện
- `xoaTaiKhoan.js:61` ẩn danh `pos_yeu_cau.du_lieu` chỉ `$.tai_khoan` — tên khách (`du_lieu.ten`) của yêu cầu `chinh_vi` còn lại sau khi khách xoá tài khoản (có sẵn, không sửa).
- Kho hiện có bước nâng cấp tới 095 (`ls server/nang_cap`), phiếu ghi số trống kế tiếp 098 — máy dùng 098 theo phiếu (096 / 097 coi như để việc khác).
- Thư báo App KH (ngoài Phạm vi — chat gửi), nội dung đề xuất: "Hợp đồng `/api/kh` v62 (TANG-TAY-1): `GET /diem` `history[].type` có giá trị MỚI
  `quan_tang` (điểm quán tặng tay — `points` dương, `order_id` null, `reason` = "Quán tặng"); `GET /voucher` `data[].nguon` có giá trị MỚI `quan_tang`
  (voucher quán tặng — hiện như voucher thường, nhãn nguồn "Quán tặng"). Không thêm / đổi / xoá trường."
- (soát vòng 1, đã đối chiếu `viec/CAN-DUYET-2/dot_bien.py` dòng 30, 40–44, 57, 73) 6 đột biến CŨ của CAN-DUYET-2 chết neo vì nhánh này sửa đúng các dòng
  chúng bám: VS-CACH-LAM-QL-BO-CAI-DAT (`tinh.js` cachLam nay `(coQuyenLam ?? cd?.ai_duyet === 'ql')`), BV-QL-MAT-KHAU-QUYEN + VS-QUYEN-SAU-MAT-KHAU
  (`duong.js` nay `duLieu.cachLamLoai(…) !== tuLam`), VS-TX-BO-KIEM-QUYEN (`duLieu.js` nay `if (tuLam && cach !== tuLam) return`), VS-THAN-CO-MAT-KHAU
  (`duong.js` nay `theoLam(req)` — `{ mat_khau: _mk, pin: _pin, ma_gui: ma, ...than }`), BV-XOA-TK-TU-CHOI (`xoaTaiKhoan.js` nay `loai IN ('chinh_vi',
  'kim_cuong', 'tang_tay')`). `viec/CAN-DUYET-2/` ngoài Phạm vi → không sửa; đề xuất: việc sau đổi 6 neo theo chuỗi mới ở trên (hoặc phép cổng "neo cũ khớp ở gốc
  mà rữa ở HEAD" — xem Bài học).
- Ô "để biết" của loại `tang_tay` không hiện ở Việc › Cài đặt việc: `client/src/pages/Viec/CaiDatViec.jsx` ẩn ô với mọi loại có `khoaAiDuyet` và
  `cong_cu/thu_CANDUYET2.js` T8 khoá đúng hành vi đó. Mặc định `de_biet: 1` (`server/viec/tinh.js` dòng tang_tay) → chủ quán LUÔN nhận ℹ khi quản lý tặng
  thẳng (ca N2d2), không có chỗ tắt trên màn. Đổi màn = đổi hành vi bài cũ khoá → cần chủ quán duyệt (LUAT §6.8). Máy đã thử sửa rồi hoàn lại (fee9ee3).
- Đối soát "Quán tặng" đọc MỘT nguồn (nhật ký yêu cầu, Q7 đã duyệt); chưa có phép đối chiếu nhật ký ↔ sổ điểm / voucher (dòng `quan_tang` không nhật ký và
  ngược lại) — I8 chỉ canh vế tự thân của dòng điểm (kế hoạch đã duyệt). Ghi lại là lỗ còn để, không sửa.

## Soát độc lập — vòng 1 (/ra-soat, agent general-purpose; báo cáo chép nguyên văn)

```
KHÔNG ĐẠT (chỉ lỗi NHẸ: không đụng tiền / điểm / ví, không lộ dữ liệu. Code đường tiền đúng; phần thiếu nằm ở hồ sơ và ở đường song song K4)

Tóm tắt lời thường: mình đã đọc toàn bộ code của nhánh và chạy lại bài thử mới, kết quả 54 đạt · 0 hỏng. Đường ghi điểm / voucher đúng: máy chủ tự tra, ghi trong một giao dịch, có chống bấm hai lần, và chỉ chủ quán duyệt được. Mình không tìm ra lỗi tiền nào. Còn lại 1 lỗi K4 chưa được ghi vào hồ sơ: bộ đột biến cũ của CAN-DUYET-2 có 6 đột biến bị "chết neo" vì nhánh này sửa đúng những dòng chúng bám vào. Ngoài ra trang_thai.md chưa đủ, đẩy lên lúc này thì cổng A17 sẽ đỏ. Có thêm vài chỗ nhẹ, kể ở dưới.

LỖI TÌM ĐƯỢC:
1. viec/CAN-DUYET-2/dot_bien.py dòng 30, 40-41, 42, 44, 57, 73: 6 đột biến (VS-CACH-LAM-QL-BO-CAI-DAT, BV-QL-MAT-KHAU-QUYEN, VS-QUYEN-SAU-MAT-KHAU, VS-TX-BO-KIEM-QUYEN, VS-THAN-CO-MAT-KHAU, BV-XOA-TK-TU-CHOI) bám vào chuỗi mà nhánh này đã sửa. Đó là `tinh.js` cachLam, `duong.js:104`, `duLieu.js:209` `cach !== 'mat_khau'`, `duong.js` `{ mat_khau: _mk, ma_gui: maGui, ...than }` và `xoaTaiKhoan.js:257` `loai IN ('chinh_vi', 'kim_cuong')`. Đã đếm bằng `git grep -F -c`: mỗi chuỗi khớp 1 lần ở gốc 35219a3 và 0 lần ở HEAD, nên khi chạy chúng sẽ báo HỎNG. Thư mục đó ngoài Phạm vi nên không sửa được, nhưng trang_thai.md › Phát hiện cũng chưa ghi. Thuộc K4 (TU-CHAY-5: "grep … mẫu + neo viec/*/dot_bien.py"). Kiểm thêm: neo của HOAN-TIEN-2, XOA-TK-1, P24, THONG-BAO-KM-1 vẫn khớp. Riêng neo dòng 80 của CAN-DUYET-2 đã chết từ trước nhánh này.
2. viec/TANG-TAY-1/trang_thai.md (bản đang làm, chưa commit) chưa ghi tên 31 đột biến. Cổng A17 (`tu_chay/cong.js:209-217`) đòi mọi tên `('<tên>',` của dot_bien.py phải có trong trang_thai, nên đẩy lúc này sẽ đỏ. File cũng chưa có: kết quả chạy đột biến (30 BẮT + VS-khach-tho), dòng "HEAD ĐÃ KIỂM" (A19), kết quả `cong.js chay`, kết quả `--day-du`, 1–3 thao tác để chủ quán thử tay (LUAT §6.3–6.4), báo cáo 7 mục. Thuộc K6 / hồ sơ; có thể do phiên chính đang làm dở.
3. server/viec/duong.js:87-88 (cổng QUYEN_TANG) chạy TRƯỚC `daGhi` (duong.js:102). Luật CHONG-TRUNG-1 ghi ở chính đầu file này (dòng 9 và 101): "gửi lại cùng mã trả kết quả lần đầu, tra TRƯỚC mọi phép kiểm". Kịch bản: quản lý tặng xong nhưng mất mạng, chủ quán tắt ô quyền, máy gửi lại cùng ma_gui thì nhận 403 PERMISSION_DENIED dù điểm đã ghi. Màn sẽ báo "không có quyền" thay cho câu vàng "đã ghi". Phép kiểm này còn trùng với cachLamLoai ở duong.js:104 (cùng coQuyen, cũng trước mật khẩu). Nó chỉ thêm mã lỗi PERMISSION_DENIED và chữ `checkPermission('tang_tay')` mà thu_QUYENRA1 T2b cần (kế hoạch 3c đã duyệt việc có cổng này). Khuôn K4 / K7, NHẸ.
4. client/src/pages/Viec/CaiDatViec.jsx:7, 92: ô "để biết" bị ẩn với mọi loại có `khoaAiDuyet`. Giả định cũ là "khoaAiDuyet thì chỉ chủ quán làm", nay sai với tang_tay vì quản lý có quyền vẫn làm thẳng. tang_tay mặc định `de_biet: 1` (tinh.js:24-25), nên chủ quán luôn nhận ℹ (duLieu.js:455) và không có chỗ tắt trên màn, dù máy chủ vẫn nhận de_biet. Hành vi ℹ cũng chưa có ca thử. Khuôn K4.
5. Chú thích và lời báo cũ, sai với code mới (K1, "chú thích cũng là khẳng định"):
   - client/src/components/xinDuyet.js:1 vẫn ghi "ba việc".
   - client/src/utils/api.js:653-654 vẫn ghi "chinh_vi | kim_cuong | huy_gift" và "quản lý + mat_khau"; nay có tang_tay và pin.
   - server/viec/duLieu.js:211 trả 409 "Chủ quán làm thẳng ở nút cũ bằng PIN", nhưng tang_tay không có nút cũ.
   - server/viec/duLieu.js:134 ghi "mẫu sai báo trước PIN": thật ra chỉ kiểm dạng mau_id; mẫu tắt chỉ bị bắt sau PIN, trong xinViec.
   - HOP_DONG_API_KH.md:4 vẫn `NGAY: 2026-12-17` dù v62 ghi ngày 18.12; dòng DOC_TU_CODE chưa thêm viec/tangTay.js.

NGHI NGỜ:
- viec/TANG-TAY-1/dot_bien.py:62: VS-mot-gd neo mẫu `r'✗ N'`, nên bất kỳ ca N nào đỏ cũng tính là BẮT. Trên libsql file, đột biến này nhiều khả năng bị bắt vì SQLITE_BUSY (ghi ngoài giao dịch khi giao dịch đang giữ khoá), chứ không phải nhờ một ca rollback. Đường ĐIỂM không có ca ép lỗi sau INSERT điểm (đường voucher thì có N3i). Tính nguyên khối của đường điểm trên Turso chưa được chứng minh bằng ca riêng (K3: "neo chuỗi NGẮN, RIÊNG", "khớp câu kết luận").
- Không có đột biến BV- cho vế I8 mới (cong_cu/gia_lap/bat_bien.js:292). VS-i8-noi chỉ canh hướng "nới quá". Đọc code thì ca N6d "sạch" sẽ bắt được, nhưng chưa có đột biến chứng minh. Cũng chưa có ca chứng minh "thân sai báo TRƯỚC PIN / mật khẩu" (gửi lý do sai kèm PIN sai, mong CAN_LY_DO). N3a chỉ gửi PIN đúng.
- Khoá một yêu cầu chờ mỗi khách (098, cùng khuôn 078): người thứ hai xin một món khác thì nhận lại yêu cầu cũ (`moi:false`), nội dung của họ mất. Màn có báo "Đã có yêu cầu đang chờ… — không gửi thêm" (xinDuyet.js guiXin). Đây là khuôn đã duyệt, chỉ ghi lại.
- Lúc duyệt, máy không kiểm lại trần (tangTay.lam), và mẫu đọc theo giá trị lúc duyệt. Người duyệt là chủ quán, cũng là người đặt trần, nên rủi ro thấp.

NGHIỆM THU: 6/6 mục có bằng chứng · mục thiếu: không có
1. Nút "Tặng" (Điểm / Voucher mẫu bật, lý do bắt buộc), khách phải có tài khoản: Customers.jsx (nút chỉ khi `kh.id && kh.phone`), TangKhach.jsx; ca T1, T2, N1b, N1c, N1d, N3a. Phần màn chỉ dò nguồn, xem mục CHƯA SOÁT.
2. Quyền mới, chủ quán PIN, quản lý có quyền dùng mật khẩu, người khác gửi duyệt, chỉ chủ quán duyệt, duyệt dùng cùng hàm ghi: danhSachQuyen.js:22-23, duLieu.js:236 và 268, tinh.js:24-25; ca N2a–N2i, K5e, N3h.
3. Một giao dịch, nhật ký, ma_gui, trần ở Cài đặt chỉ chủ quán đổi: tangTay.js (dùng tx), settings.js:190-197, database.js:1286; ca N2b, N3c, N3d, N3e, N3f, N3g, N3i, N3j.
4. Đối soát "Quán tặng" ngày / tuần / tháng: doiSoat.js:240-249 và 259-261, DoiSoat.jsx; ca N4a, N4a2, N4b, T3.
5. Khách thấy "Quán tặng", không thấy lý do, chỉ thấy dữ liệu của mình, nguồn voucher, PHIEN_BAN 62 + thư App KH (ở Phát hiện): ca N5a–N5d.
6. Hạn điểm theo luật hạn, không bị thu khi hoàn / huỷ đơn, I8: ca N6a, N6b, N6c, N6f, N6d, N6e, N6g.
Danh sách "Ca thử" và đột biến bắt buộc trong phiếu đều có ca / đột biến tương ứng. Riêng "dữ liệu cũ adjust đọc như cũ" chỉ được kiểm qua I8 (N6e).

Đã soát theo thứ tự yêu cầu:
1. K3: bang_chung_do.txt ghi 6 đạt · 48 hỏng trên 98a6fd0. Mình kiểm 98a6fd0 bằng `git show --stat` (chỉ thêm 1 dòng vào bộ kiểm) và `git grep tang_tay 98a6fd0 -- server` (0 chỗ). 6 ca xanh trên gốc là ca K5 và I8 (đúng là phải xanh). Bài thử kiểm hành vi qua HTTP + CSDL, nên marker suông không làm nó xanh được, trừ 4 ca T1–T4 dò nguồn client. Chạy lại `node cong_cu/thu_TANGTAY1.js` ở HEAD: 54 đạt · 0 hỏng.
2. K4: grep các truy vấn theo `type` của pos_point_transactions ra 8 chỗ (hoaDon.js:58, orders.js:1773 và 2141, diemThat.js:135-136, doiSoat.js:176, nhanDiem.js:16, bat_bien.js:291, xoaTaiKhoan.js:216). Tất cả lọc theo order_id hoặc không phân biệt loại, nên dòng tặng (order_id NULL) không bị đụng. Nguồn voucher `nguon`: I12 (bat_bien.js:349-366) đã phủ nguồn khác doi_diem. Danh sách loại: xoaTaiKhoan.js:257 đã thêm. Còn sót: lỗi 1 (neo) và lỗi 4 (giả định trên màn).
3. K5: không có luồng hợp lệ nào bị chặn oan.
   - Loại cũ: cachLam với `??` cho kết quả như trước khi không truyền đối số (ca K5a, K5c).
   - pin chỉ nhận cho loại có `quyen`.
   - Khoá `tang_tay_*` ở PUT /settings: grep mọi chỗ gọi PUT /settings ở client, không chỗ nào gửi toàn bộ object cài đặt.
   - Chỉ mục 098: lúc tạo chưa có dòng tang_tay nào.
   - I8: dòng mới của production (không gắn đơn, điểm dương) qua được.
4. K1: xem lỗi 5. Các tên trong chú thích tangTay.js (truDiemDon, truDiemHoan, hanDiemMaBill) có thật (orders.js:2136, diemThat.js:130, signup-codes.js:299). Hai hàm hạn điểm giống nhau. normalizePhone bỏ '-' (helpers.js:158), khớp lời chú thích N1c.
5. Đường tiền: không trường nào tin client. Số điểm do người làm chọn nhưng bị chặn bởi trần đọc từ CSDL; mẫu tra theo id + bat=1; SĐT chuẩn hoá rồi tra pos_customers; người ghi lấy từ token. Mọi lệnh ghi (dòng điểm, phatVoucher, json_set nhật ký) đi trên cùng `tx`.
6. P1: commit build 5474f90 nằm sau mọi commit sửa client/src (`git log 5474f90..HEAD -- client/src client/dist` rỗng). index.html trỏ index-CZS__NOb.js, và file đó có chuỗi "Tặng tay tối đa", "Khách thấy: Quán tặng".
8. Đơn giản: (a) lỗi 3, cổng trùng phép. (b) server/viec/duLieu.js:445 và 268: cachLamLoai gọi coQuyen (thêm 1 câu SQL Turso) mỗi lần máy nhân viên hỏi tom-tat, dù kết quả của nhân viên luôn là 'xin'. Gọn hơn: chỉ gọi coQuyen khi `vaiTro === 'manager'`. (c) Trần có hai cơ chế: gieo vào Cài đặt (database.js:1286) và mặc định trong tangTay.tranTang; cả hai lấy cùng một hằng nên chấp nhận được. (d) Quy tắc đối soát: khối "Quán tặng" chỉ đọc nhật ký. Không có phép đối chiếu nhật ký với sổ điểm / voucher (dòng quan_tang không có nhật ký, hoặc nhật ký không có dòng). Kế hoạch đã chủ ý bỏ (Q7, "I8 chỉ vế tự thân") nên không phải vi phạm, chỉ ghi lại là còn lỗ.

CHƯA SOÁT ĐƯỢC:
- Không chạy `npm test`, `--day-du` (so băm dist với src), `node tu_chay/cong.js chay`, bộ đột biến 31 tên, `ban_mau_pos/chay_thu.sh` (theo lệnh). Kết quả đột biến chỉ biết qua lời phiên chính, chưa thấy file ghi.
- Màn (TangKhach, Settings, DoiSoat, Customers) chỉ được kiểm bằng dò nguồn (T1–T4). Chưa ai bấm thật trên điện thoại: HoiPin PIN / mật khẩu, câu vàng trùng mã, lưới nút mới `auto-fit`.
- Hành vi trên Turso thật (giao dịch, SQLITE_BUSY) chưa đo; bài thử chạy libsql file.
- Hành vi ℹ "để biết" của tang_tay chưa có ca thử.

BÀI HỌC:
- KHOÁ: thêm vào cổng (hoặc mở rộng viec/HOC-2b/kiem_neo.py ra MỌI viec/*/dot_bien.py) một phép "neo đột biến cũ khớp ở gốc mà rữa ở HEAD → đỏ, hoặc bắt ghi Phát hiện". Lần này 6 neo của CAN-DUYET-2 chết im lặng vì kiem_neo chỉ phủ 6 bộ.
- KHOÁ: ca thử cho thứ tự "tra daGhi trước mọi phép kiểm" ở mọi cổng middleware gắn trước route ghi tiền. Gửi lại cùng ma_gui sau khi đổi quyền phải được trả kết quả lần đầu.
- NGUYÊN TẮC (K4): thêm một loại vào bảng cấu hình chung (LOAI) thì rà mọi chỗ ở MÀN suy luận từ cờ của loại (`khoaAiDuyet` ⇒ "chỉ chủ quán làm"). Cờ cũ có thể mang nghĩa ngầm mà loại mới không còn đúng.
- NGUYÊN TẮC (K3): đột biến "một giao dịch" phải neo vào ca rollback riêng của đúng đường đó (điểm và voucher mỗi đường một ca), không neo `✗ N`.

Ghi chú: báo cáo này không dùng thông tin nào từ bộ nhớ (thư mục bộ nhớ trống). Không sửa file nào trong kho.
```

### Vòng sửa 1 — máy xử lý từng mục
- Lỗi 1 (neo CAN-DUYET-2): ngoài Phạm vi → đã đối chiếu và ghi `## Phát hiện` (chuỗi mới cho từng neo).
- Lỗi 2 (hồ sơ): ghi đủ ở mục Đột biến / Kiểm / Báo cáo dưới.
- Lỗi 3: `duong.js` — cổng `QUYEN_TANG` tra `daGhi` TRƯỚC (lệnh đã ghi đi thẳng vào route trả kết quả lần đầu); khoá chống trùng dựng MỘT chỗ `theoLam(req)`.
  Ca mới N3k (đỏ trên gốc + đột biến `BV-tra-ma-truoc-quyen`).
- Lỗi 4: thử sửa màn rồi HOÀN (thu_CANDUYET2 T8 khoá hành vi cũ — đổi cần chủ quán duyệt, LUAT §6.8) → `## Phát hiện`; hành vi ℹ của máy chủ có ca N2d2 +
  đột biến `VS-de-biet-tat`.
- Lỗi 5: sửa chú thích `xinDuyet.js`, `api.js`, `duLieu.js` (kiemThan), lời 409 TU_LAM_DUOC ("Chủ quán làm thẳng bằng PIN"), hợp đồng `NGAY` + `DOC_TU_CODE`.
- Nghi ngờ: `VS-mot-gd` neo ca N2b (không còn `✗ N`); thêm `BV-i8` (gỡ vế I8 mới → N6d "sạch" đỏ); thêm ca N3a2 (lý do sai + PIN / mật khẩu sai → CAN_LY_DO) +
  đột biến `BV-than-truoc-pin`. Mục 8b: `cachLamLoai` chỉ đọc ô quyền khi vai trò là quản lý. Đường điểm chưa có ca ép lỗi SAU câu ghi điểm (không có chỗ
  ném tự nhiên sau INSERT) → ghi CHƯA KIỂM.
