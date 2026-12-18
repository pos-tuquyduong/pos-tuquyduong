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
- (soát vòng 2) Nhãn tiếng `duyet_tien` ở `server/utils/amThanh.js` vẫn là "Cần duyệt: ví, hạng, huỷ gift card" nhưng nay kêu cả cho `tang_tay` (và
  `hoan_tien` từ trước). Chữ này chủ quán chốt ở CAN-DUYET-2 Câu 7 (`viec/CAN-DUYET-2/phieu.md:74`) và là neo của đột biến `BV-AM-DUYET-TIEN` → máy KHÔNG tự đổi.
  Đề xuất chủ quán quyết chữ mới, vd "Cần duyệt: ví, hạng, hoàn tiền, tặng tay, huỷ gift card".
- (soát vòng 2) `server/routes/wallets.js:200` gắn `checkPermission('topup_balance')` TRƯỚC `motLan` / `daGhi` — cùng khuôn lỗi 3 vòng 1 (gửi lại cùng mã
  sau khi chủ quán tắt quyền nhận 403 thay vì "đã ghi"). Có từ trước, ngoài việc này → không sửa.
- (soát vòng 2, sửa file ở vòng 3) Công thức hạn điểm "đầu quý năm sau" có hai bản: `hanDiemMaBill` (`routes/signup-codes.js`) và `diemTheoCauHinh`
  (`routes/orders.js`); `viec/tangTay.js` gọi bản trong route signup-codes. Đề xuất việc sau dời về một hàm ở `utils/`.
- (soát vòng 3) Mẫu voucher sửa giữa lúc xin và lúc duyệt: `du_lieu` chỉ chụp `mau_id` + `ten_mau`, `tangTay.lam` đọc lại mẫu lúc duyệt (kế hoạch đã duyệt,
  `ke_hoach.md` — "kiểm lại khách + mẫu LÚC DUYỆT") → voucher phát theo giá trị MỚI của mẫu. Hai loại anh em có phép "đã đổi từ lúc xin"
  (`SO_DU_DA_DOI`, `HANG_DA_DOI` ở `duLieu.js`). Cần chủ quán quyết: muốn khoá thì chụp kiểu / giá trị / trần / hạn vào `du_lieu`, lúc duyệt khác → 409
  `MAU_DA_DOI`. Trần điểm cũng không kiểm lại lúc duyệt (chủ quán là người duyệt, thấy số điểm).
- (soát vòng 3) Đối soát "Quán tặng" đếm số lần / điểm / số voucher, chưa đếm voucher tặng ĐÃ DÙNG và tiền đã giảm (khối giới thiệu có). Đề xuất việc sau.
- (soát bảo mật) Quản lý được bật ô `tang_tay` làm thẳng không giới hạn số lần / ngày và tặng được mọi mẫu voucher đang bật (trần chỉ tính điểm mỗi lần);
  mọi lần đều có nhật ký + Đối soát. Quyền do chủ quán trao — trần theo ngày / trần giá trị voucher là việc mới nếu chủ quán muốn.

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
- Lỗi 2 (hồ sơ): mục Đột biến (35 tên) ghi ở vòng này; Kiểm / Soát bảo mật / Báo cáo / `HEAD ĐÃ KIỂM` ghi ở cuối việc (bước 8b–11), chưa có lúc vòng 1.
- Lỗi 3: `duong.js` — cổng `QUYEN_TANG` tra `daGhi` TRƯỚC (lệnh đã ghi đi thẳng vào route trả kết quả lần đầu); khoá chống trùng dựng MỘT chỗ `theoLam(req)`.
  Ca mới N3k (đỏ trên gốc + đột biến `BV-tra-ma-truoc-quyen`).
- Lỗi 4: thử sửa màn rồi HOÀN (thu_CANDUYET2 T8 khoá hành vi cũ — đổi cần chủ quán duyệt, LUAT §6.8) → `## Phát hiện`; hành vi ℹ của máy chủ có ca N2d2 +
  đột biến `VS-de-biet-tat`.
- Lỗi 5: sửa chú thích `xinDuyet.js`, `api.js`, `duLieu.js` (kiemThan), lời 409 TU_LAM_DUOC ("Chủ quán làm thẳng bằng PIN"), hợp đồng `NGAY` + `DOC_TU_CODE`.
- Nghi ngờ: `VS-mot-gd` neo ca N2b (không còn `✗ N`); thêm `BV-i8` (gỡ vế I8 mới → N6d "sạch" đỏ); thêm ca N3a2 (lý do sai + PIN / mật khẩu sai → CAN_LY_DO) +
  đột biến `BV-than-truoc-pin`. Mục 8b: thử cho `cachLamLoai` chỉ đọc ô quyền khi vai trò là quản lý — ĐÃ HOÀN ở vòng 1b (xem dưới). Đường điểm chưa có ca ép lỗi SAU câu ghi điểm (không có chỗ
  ném tự nhiên sau INSERT) → ghi CHƯA KIỂM.
- Vòng 1b (sau khi chạy đột biến): tối ưu "chỉ quản lý đọc ô quyền" làm luật Q2 nằm HAI chỗ (đột biến `VS-nv-lam-thang` SỐNG) → hoàn, luật vai trò chỉ ở
  `tinh.cachLam` (c9e52f3). Bộ kiểm toàn kho bắt sót: khối máy đọc của hợp đồng còn `"phien_ban": 61` → 62 (f4caf39d).
- Kho mở phiên là bản NÔNG → 3 phép đọc lịch sử git (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2) "không đo được"; đã `git fetch --unshallow` (chỉ tải
  lịch sử, không đổi file) rồi chạy lại.

## Đột biến (`viec/TANG-TAY-1/dot_bien.py`) — chỗ vá → đột biến
Lần chạy đủ cuối (sau vòng sửa 1b, HEAD 2c95611): `ĐỐI CHỨNG thu_TANGTAY1.js: XANH · 57 đạt · 0 hỏng` ·
`TỔNG 35 đột biến · BẮT 35 · SỐNG 0 · HỎNG 0 · LẠC 0`.
Vòng sửa 4 thêm 2 (soát vòng 3 đề xuất), chạy riêng `python3 viec/TANG-TAY-1/dot_bien.py VS-pin-moi-loai VS-cong-ca-xin`: ĐỐI CHỨNG XANH 57·0 ·
`TỔNG 2 đột biến · BẮT 2 · SỐNG 0 · HỎNG 0 · LẠC 0`. Cả bộ: 37 tên.

| Đột biến | File | Ca bắt (mẫu) | Kết quả |
|---|---|---|---|
| BV-quyen | duLieu.js | N2g | BẮT |
| BV-tra-ma-truoc-quyen | duong.js | N3k | BẮT |
| BV-than-truoc-pin | duLieu.js | N3a2 | BẮT |
| BV-cong-route | duong.js | N2e | BẮT |
| VS-pin-moi-loai | duong.js | K5a | BẮT (vòng sửa 4, chạy riêng) |
| VS-cong-ca-xin | duong.js | N2g | BẮT (vòng sửa 4, chạy riêng) |
| VS-nv-lam-thang | tinh.js | N2f | BẮT |
| BV-pin | duong.js | N2c | BẮT |
| VS-ql-duyet | tinh.js | N2h | BẮT |
| BV-ly-do | tinh.js | N3a | BẮT |
| VS-ly-do-nguong | tinh.js | N3a | BẮT |
| VS-so-diem-chuoi | tinh.js | N3b | BẮT |
| BV-tran | tangTay.js | N3c | BẮT |
| VS-tran-lech | tangTay.js | N3c | BẮT |
| VS-tran-cai-dat | tinh.js | N3d | BẮT |
| BV-cai-dat | settings.js | N3d | BẮT |
| BV-chong-trung | duong.js | N3e | BẮT |
| BV-chi-muc | 098_tang_tay.js | N3g | BẮT |
| BV-mau-tat | tangTay.js | N1d | BẮT |
| BV-khach | tangTay.js | N1b | BẮT |
| VS-khach-tho | tangTay.js | N1c | BẮT |
| BV-duyet-ghi | duLieu.js | N2i | BẮT |
| VS-tinh-vao-don | tangTay.js | N6b/c/d/f | BẮT |
| VS-han | tangTay.js | N6a | BẮT |
| VS-ly-do-ra-khach | tangTay.js | N5a | BẮT |
| VS-nuot-loi-voucher | tangTay.js | N3i | BẮT |
| VS-mot-gd | tangTay.js | N2b | BẮT |
| BV-doi-soat | doiSoat.js | N4a | BẮT |
| VS-doi-soat-ngay-xin | doiSoat.js | N4a | BẮT |
| BV-i8 | bat_bien.js | N6d (I8 sạch) | BẮT |
| VS-i8-noi | bat_bien.js | N6d (I8 đỏ dòng xấu) | BẮT |
| VS-de-biet-tat | tinh.js | N2d2 | BẮT |
| BV-xoa-tk | xoaTaiKhoan.js | N6g | BẮT |
| BV-nut-tang | Customers.jsx | T1 | BẮT |
| VS-xac-nhan-mot-kieu | TangKhach.jsx | T2 | BẮT |
| BV-khoi-doi-soat | DoiSoat.jsx | T3 | BẮT |
| BV-o-tran-chi-chu | Settings.jsx | T4 | BẮT |

Ghi chú: `VS-mot-gd` (ghi dòng điểm ngoài giao dịch) đỏ ở N2b — trên libsql file nhiều khả năng do khoá ghi (SQLITE_BUSY), không phải nhờ một ca rollback
riêng của đường điểm (không có chỗ ném tự nhiên sau câu ghi điểm). Tính nguyên khối của đường ĐIỂM trên Turso: CHƯA KIỂM bằng ca riêng.

## Soát độc lập — vòng 2 (/ra-soat, agent general-purpose; báo cáo chép nguyên văn)

```
KHÔNG ĐẠT (chỉ lỗi NHẸ: không lỗi nào đụng tiền, điểm, ví hay làm lộ dữ liệu; code đường tiền đúng)

Tóm lại: vòng 2 không tìm ra lỗi tiền nào. Phần sửa chính của vòng 1 (cổng quyền tặng giờ tra mã lượt bấm trước) đúng và có ca thử bắt được. Mình đã chạy lại bài thử: 57 đạt, 0 hỏng. Mình chạy thêm 4 đột biến, cả 4 đều BẮT. Còn lại: hồ sơ trang_thai nói đã ghi đủ phần "Kiểm / Báo cáo" nhưng file chưa có, và vài chú thích hoặc nhãn đã cũ.

LỖI TÌM ĐƯỢC:
1. viec/TANG-TAY-1/trang_thai.md:121 ghi "Lỗi 2 (hồ sơ): ghi đủ ở mục Đột biến / Kiểm / Báo cáo dưới". File chỉ có 178 dòng và dừng ở bảng đột biến (dòng 135–178). Không có mục "Kiểm" hay "Báo cáo". Thiếu các thứ sau:
   - dòng `HEAD ĐÃ KIỂM:` mà cổng A19 cần (`tu_chay/cong.js:233-237`; grep không ra);
   - kết quả `--day-du` và `cong.js chay`;
   - 1–3 thao tác để chủ quán thử tay (LUAT §6.4);
   - báo cáo 7 mục;
   - kết quả soát bảo mật (phiếu ghi "Soát bảo mật: có").
   Vậy lỗi 2 của vòng 1 mới sửa được phần tên đột biến (A17 đạt: 35 tên trong dot_bien.py, 35 dòng trong bảng). Phần còn lại vẫn thiếu, nên câu khẳng định ở dòng 121 sai. Khuôn K1/K6. NHẸ.
2. server/viec/duLieu.js:204 — chú thích xinViec ghi "ON CONFLICT DO NOTHING trên ux_yeu_cau_cho (thẻ) / ux_yeu_cau_cho_sdt (khách)". Câu này thiếu chỉ mục mới `ux_yeu_cau_cho_tang` (098), là khoá đang chặn hai yêu cầu tặng chờ. Chú thích là khẳng định, đã sai với code. K1/K4. NHẸ.
3. server/utils/amThanh.js:36 — nhãn tiếng `duyet_tien` vẫn là "Cần duyệt: ví, hạng, huỷ gift card". Nhưng `tang_tay` (tinh.js:24, `am: 'duyet_tien'`) nay dùng chung tiếng này (hoan_tien cũng dùng từ trước). Ở Cài đặt › Âm thanh, chủ quán không biết tiếng này kêu cả cho yêu cầu tặng. K4: thêm loại vào LOAI thì phải rà mọi chỗ hiện theo cờ `am`. NHẸ.
4. HOP_DONG_API_KH.md, ghi chú v62: "…tặng điểm hoặc một voucher cho khách ở quầy (có lý do nội bộ, chủ quán duyệt)". Câu này sai một phần: quản lý có ô quyền làm thẳng, không qua chủ quán duyệt (duong.js:108-131, tinh.js:408-409). Chỉ là lời mô tả, không đổi trường. K1. NHẸ.
5. viec/TANG-TAY-1/trang_thai.md:128 ghi "Mục 8b: `cachLamLoai` chỉ đọc ô quyền khi vai trò là quản lý" như đã làm. Dòng 130 lại nói đã hoàn (c9e52f3), và code hiện tại (duLieu.js:268-271) gọi coQuyen cho mọi vai trò không phải chủ quán. Hai dòng mâu thuẫn, người đọc dễ hiểu nhầm. K1. NHẸ.

NGHI NGỜ:
- Cổng `QUYEN_TANG` (duong.js:93-101) nay trùng hoàn toàn với phép ở duong.js:116. Cả hai cùng dùng `coQuyen` qua `cachLamLoai`, cùng đứng sau daGhi, cùng trước mật khẩu. Ngoài ra mỗi lượt quản lý gửi mật khẩu phải đọc `pos_chong_trung` hai lần. Cổng chỉ còn hai việc: trả mã PERMISSION_DENIED, và đặt chữ `checkPermission('tang_tay')` mà thu_QUYENRA1 T2b (dòng 131/138) dò tĩnh. Kế hoạch 3c đã duyệt có cổng này nên không tính là lỗi. Xem mục Đơn giản.
- Khi mã đã dùng cho thân khác (daGhi trả 409 KHOA_GUI_DA_DUNG), cổng cũng `next()` (dòng 98). Route sau đó trả 409 ở dòng 114-115, không ghi gì. Mình đã đọc chongTrung.js:27-36 và thấy vô hại. Việc ai gửi lại đúng mã + thân cũng nhận được `{id, loai, trang_thai}` của lần đầu là luật CHONG-TRUNG-1 có sẵn (chủ quán Câu 5).
- `VS-mot-gd` neo ca N2b. Trên libsql dạng file, ca này đỏ nhiều khả năng vì khoá ghi (BUSY), không phải nhờ một ca rollback. trang_thai:177-178 đã ghi đúng là CHƯA KIỂM. Gợi ý để có ca rollback thật cho đường ĐIỂM: bài thử tạo một TRIGGER `RAISE(ABORT)` trên UPDATE `pos_yeu_cau` khi có `$.point_tx_id`, rồi chạy câu json_set ở tangTay.js:371 sau INSERT điểm. Lúc đó soát được "không còn dòng điểm" trên code đúng.
- Cùng khuôn với lỗi vòng 1 nhưng ở ngoài nhánh, có từ trước: `server/routes/wallets.js:200` gắn `checkPermission('topup_balance')` TRƯỚC motLan/daGhi. Gửi lại sau khi chủ quán tắt quyền sẽ nhận 403 thay vì "đã ghi". Ngoài Phạm vi, đề xuất ghi Phát hiện.

Theo 8 mục soát:
1. K3: N3k (thu_TANGTAY1.js:365-379) đủ điều kiện kích hoạt: quyền bật → ghi → tắt quyền → gửi lại cùng mã → mong 200 trung, rồi mã mới → mong 403 PERMISSION_DENIED (ca này cũng khoá việc cổng còn tồn tại). Trên gốc, N3k đỏ (bang_chung_do.txt:40, nhưng đỏ vì "loại không có"). Mình chạy `dot_bien.py BV-tra-ma-truoc-quyen BV-than-truoc-pin VS-de-biet-tat BV-cong-route` thì đối chứng XANH 57·0 và cả 4 BẮT. Như vậy N3k đỏ trên đúng bản vòng 1, N3a2 bắt việc dời kiemThan ra sau PIN, N2d2 bắt de_biet 0. N3a2 (dòng 308-315) gửi lý do sai + PIN/mật khẩu sai, mong đúng CAN_LY_DO. N2d2 (dòng 184-187): vế "tom-tat quản lý không có" luôn đúng (duLieu.js:455 chỉ chủ quán có biet), chỉ vế của chủ quán là có tác dụng. Marker suông không làm bài xanh được: bài kiểm qua HTTP + CSDL, chỉ T1–T4 là dò nguồn.
2. K4: trong duong.js có 4 cổng gắn trước route ghi: QUYEN_HUY (77-84), QUYEN_TANG (93-101), QUAN_LY ở /duyet (142), checkRole owner ở PUT /cai-dat (179). Chỉ QUYEN_TANG nằm trên đường có ma_gui, và đã sửa. Ba cổng kia không dùng mã lượt bấm. Trong route tặng, thứ tự là: dạng mã (111) → daGhi (114) → quyền (116) → thân (119) → mật khẩu/PIN (121) → motLan/daCo. Không còn phép nào theo trạng thái đứng trước daGhi, ngoài authenticate/NANG_CAP_HONG (chung cả hệ). Còn 0 chỗ sót trong phạm vi được giao.
3. K5: các luồng đi qua cổng mới, mình liệt kê đủ:
   - quản lý có quyền, mã mới → 200 (N2d, K5e);
   - quản lý gửi lại sau khi mất quyền → trung (N3k);
   - quản lý có quyền gửi lại khi vẫn còn quyền → trung (N3e là khuôn của chủ quán);
   - chủ quán gửi PIN → không qua cổng (N2b);
   - người khác gửi xin không mật khẩu → không qua cổng (N2f, N2g);
   - chinh_vi kèm mat_khau → không qua cổng (K5a).
   Không luồng hợp lệ nào bị chặn oan.
4. K1: xem lỗi 2, 4, 5. Chú thích duong.js:86-92 và tinh.js:24, 404-409 khớp code.
5. Đường tiền: không tin số client gửi. so_diem bị chặn bởi trần đọc CSDL (tangTay.js:338-341, 354-355); mẫu tra `id AND bat = 1` (345); SĐT được chuẩn hoá rồi tra pos_customers (344, 351); người ghi lấy từ token. Mọi lệnh ghi điểm, voucher (phatVoucher voucherCode.js:65-83 chỉ dùng tx) và json_set nhật ký đều đi trên `tx`: làm thẳng qua motLan (duong.js:123), duyệt qua trongGiaoDich (duong.js:150).
6. P1: commit cuối sửa client/src là fee9ee3 (hoàn CaiDatViec), sau đó có build 3cbd3f3; `git log 3cbd3f3..HEAD -- client/src client/dist` rỗng. Bundle quay về index-CZS__NOb.js, khớp việc a6ffbe8/788bf8e chỉ sửa chú thích.
7. Nghiệm thu: xem bên dưới.
8. Đơn giản (đều NHẸ):
   - duong.js:93-101: cổng trùng với dòng 116 và thêm một lần đọc pos_chong_trung. Gọn hơn: bỏ cổng, cho dòng 116 trả `PERMISSION_DENIED` khi loại có `quyen` (cần cách khác cho T2b dò tĩnh — đổi bộ kiểm thì phải hỏi chủ quán), hoặc giữ như kế hoạch đã duyệt.
   - tangTay.js:368: gọi `require('../routes/signup-codes').hanDiemMaBill` (viec/ gọi vào một route). Hàm hạn điểm có hai bản giống nhau (signup-codes.js và diemThat.js, vòng 1 đã nêu). Nên dời một bản về utils/ ở việc sau.
   - database.js:1286: `require('./viec/tinh')` gọi hai lần trong một dòng. Destructure một lần cho gọn.

NGHIỆM THU: 6/6 mục có bằng chứng. Mục thiếu: không có.
1. Nút Tặng / Điểm / Voucher mẫu bật / lý do / khách có tài khoản: Customers.jsx (`kh.id && kh.phone`), TangKhach.jsx; ca T1, T2, N1b, N1c, N1d, N3a.
2. Quyền mới mặc định tắt, chủ quán PIN, quản lý có quyền dùng mật khẩu, người khác xin, chỉ chủ quán duyệt, duyệt cùng hàm ghi: danhSachQuyen.js (tang_tay 0,0), tinh.js:24 (khoaAiDuyet chu), duLieu.js:186; ca N2a–N2i, N2e, K5e. Đột biến BV-duyet-ghi BẮT (theo trang_thai).
3. Một giao dịch, nhật ký (ai làm / ai duyệt / lý do / getNow), ma_gui, trần ở Cài đặt chỉ chủ quán: ca N2b, N3j, N3e, N3f, N3k, N3c, N3d, N3i. Riêng tính nguyên khối của đường ĐIỂM: CHƯA KIỂM, đã ghi rõ.
4. Đối soát "Quán tặng" ngày / tuần / tháng: doiSoat.js khối qt/qt_ds; ca N4a, N4a2, N4b, T3.
5. Khách thấy "Quán tặng", không thấy lý do, không thấy dòng của khách khác; nguồn voucher; PHIEN_BAN 62: ca N5a–N5d, thư App KH ở Phát hiện.
6. Hạn điểm theo luật hạn, không gắn đơn, không bị thu khi huỷ / hoàn đơn, I8: ca N6a–N6g.

CHƯA SOÁT ĐƯỢC:
- Không chạy npm test, `--day-du`, `cong.js chay`, cả bộ 35 đột biến (chỉ chạy 4), thu_CANDUYET2 và thu_QUYENRA1 (số 90·0 và 77·0 chỉ biết qua lời phiên chính).
- Hành vi trên Turso thật (giao dịch, BUSY) chưa đo.
- Màn (TangKhach / HoiPin PIN và mật khẩu, câu vàng khi trùng mã, lưới nút auto-fit) chưa ai bấm thật trên điện thoại.
- Chưa thấy kết quả soát bảo mật mà phiếu yêu cầu.

BÀI HỌC:
- KHOÁ: thêm phép cổng "mọi middleware quyền gắn trước route có motLan/daGhi phải tra daGhi trước", hoặc một ca gửi lại sau khi tắt quyền cho từng route ghiTien. wallets.js:200 còn đúng khuôn lỗi vòng 1.
- KHOÁ: bộ kiểm báo khi mục "Vòng sửa" nói "ghi đủ ở mục X" mà trang_thai không có tiêu đề X. Lần này hồ sơ khẳng định điều chưa có.
- NGUYÊN TẮC (K4): thêm loại vào LOAI thì rà mọi bảng phụ theo cờ của loại: nhãn tiếng `am` (amThanh.js), chú thích danh sách chỉ mục chống trùng, màn theo `khoaAiDuyet`. Ba chỗ này đã bị sót qua hai vòng.
- NGUYÊN TẮC (K3): đột biến "một giao dịch" trên libsql dạng file không phân biệt được rollback với khoá BUSY. Cần ca dựng lỗi TẤT ĐỊNH sau câu ghi (TRIGGER RAISE), không thì ghi CHƯA KIỂM như lần này đã làm đúng.

Ghi chú: mình không dùng thông tin nào từ bộ nhớ (thư mục bộ nhớ trống) và không sửa file nào trong kho. Kết quả chạy đột biến nằm ở /tmp/claude-0/-home-user-pos-tuquyduong/12cbba6d-3541-5371-aa14-81f14474a55b/tasks/bbabr0epn.output.
```

### Vòng sửa 2 — máy xử lý từng mục
- Lỗi 1: sửa câu vòng sửa 1 (lỗi 2) cho đúng: Kiểm / Soát bảo mật / Báo cáo / `HEAD ĐÃ KIỂM` ghi ở cuối việc — các mục dưới.
- Lỗi 2: chú thích `xinViec` (`server/viec/duLieu.js`) thêm `ux_yeu_cau_cho_tang` (nang_cap 098).
- Lỗi 3: chữ nhãn tiếng do chủ quán chốt (CAN-DUYET-2 Câu 7) và là neo đột biến cũ → KHÔNG tự đổi, ghi `## Phát hiện` kèm đề xuất chữ mới.
- Lỗi 4: ghi chú v62 của hợp đồng nói đủ ba cách (chủ quán PIN · quản lý có ô quyền dùng mật khẩu · người khác gửi chủ quán duyệt). Chỉ lời mô tả,
  không đổi trường → không tăng `PHIEN_BAN` (vẫn v62 của chính việc này).
- Lỗi 5: câu "Mục 8b" sửa thành "thử … ĐÃ HOÀN ở vòng 1b".
- Nghi ngờ `wallets.js:200` và hai bản `hanDiemMaBill` → `## Phát hiện`. Cổng `QUYEN_TANG` trùng phép dòng route: giữ như kế hoạch 3c đã duyệt (bỏ cổng làm
  thu_QUYENRA1 T2b phải đổi — cần chủ quán). `database.js` gọi `require('./viec/tinh')` hai lần: giữ (một dòng gieo cài đặt, không đổi hành vi).
- Vòng này chỉ đổi chú thích / lời mô tả — không đổi hành vi, không cần ca thử / đột biến mới. Soát lại vòng 3 sau bộ kiểm (bước 6 → 8).

## Soát độc lập — vòng 3 (/ra-soat, agent general-purpose; báo cáo chép nguyên văn)

KHÔNG ĐẠT — chỉ có lỗi NHẸ, nằm ở hồ sơ. Code đúng: không đụng tiền, điểm, ví và không lộ dữ liệu. Theo LUAT §6.5 thì máy làm luôn vòng sửa 4, không cần hỏi chủ quán.

Tóm tắt: mình đọc lại toàn bộ code của nhánh và chạy `node cong_cu/thu_TANGTAY1.js` ở HEAD 5f41e891: 57 đạt · 0 hỏng. Mình chạy thêm 2 đột biến tự dựng (chạy trong bản sao tạm qua hàm `chay` của dot_bien.py, không sửa kho), cả 2 đều BẮT. Mình kiểm 35/35 neo đột biến ở HEAD: chuỗi nào cũng khớp đúng số lần đã ghi. Cách máy xử lý 5 lỗi của vòng 2 đều đúng. Lỗi mới duy nhất: một câu trong mục Phát hiện chỉ sai file.

```
ĐẠT / KHÔNG ĐẠT: KHÔNG ĐẠT (chỉ một lỗi NHẸ ở hồ sơ — code đường tiền / điểm / voucher đúng)

LỖI TÌM ĐƯỢC:
1. viec/TANG-TAY-1/trang_thai.md:61-62 — Phát hiện ghi "`hanDiemMaBill` có hai bản giống nhau (`routes/signup-codes.js`, `utils/diemThat.js`)". Câu này SAI file.
   - `grep -rln "'quarter'" server` chỉ ra database.js, routes/orders.js, routes/signup-codes.js. utils/diemThat.js không có hàm hạn điểm nào (diemThat.js:130 là truDiemHoan).
   - Bản thứ hai thật là `diemTheoCauHinh` ở server/routes/orders.js:74-85, cùng công thức "đầu quý năm sau".
   - Câu sai này bị chép theo từ báo cáo vòng 1 ("diemThat.js:130") sang vòng 2 rồi vào Phát hiện, không ai mở file gốc kiểm lại.
   - Khuôn K1 (TU-CHAY-6: "chép sang luật thì mở hồ sơ gốc kiểm lại"). NHẸ.
   - Sửa: thay "utils/diemThat.js" bằng "routes/orders.js `diemTheoCauHinh`".

Đối chiếu cách xử lý của vòng sửa 2 (đã đọc lại từng chỗ):
- Lỗi 1: đúng. trang_thai.md:129 đã nói rõ Kiểm / Báo cáo / HEAD ĐÃ KIỂM để tới cuối việc.
- Lỗi 2: đúng. Chú thích ở server/viec/duLieu.js:203-205 đã có ux_yeu_cau_cho_tang.
- Lỗi 3: đúng. Chữ nhãn tiếng do chủ quán chốt ở viec/CAN-DUYET-2/phieu.md:74 và là neo của đột biến viec/CAN-DUYET-2/dot_bien.py:31, nên máy không tự đổi mà ghi Phát hiện. Hợp lệ.
- Lỗi 4: đúng. Ghi chú v62 của HOP_DONG_API_KH.md nêu đủ ba cách tặng.
- Lỗi 5: đúng. trang_thai.md:136 giờ ghi "ĐÃ HOÀN ở vòng 1b".
- Phát hiện về wallets.js:200: đã kiểm, đúng là `checkPermission('topup_balance')` đứng trước thân route.

NGHI NGỜ:
- Mẫu voucher bị sửa giữa lúc xin và lúc duyệt.
  - Chỗ code: server/viec/tangTay.js:56 docMau chỉ kiểm `bat = 1`. du_lieu chỉ chụp mau_id + ten_mau. Thẻ duyệt chỉ hiện tên mẫu (server/viec/tinh.js:94).
  - Kịch bản: người có quyền manage_promotions sửa giá trị mẫu (server/routes/rewards.js:59) sau khi nhân viên xin. Chủ quán duyệt thấy tên cũ, nhưng voucher phát ra theo giá trị mới.
  - Hai loại anh em đều chặn "đã đổi từ lúc xin": duLieu.js:175 SO_DU_DA_DOI và :181 HANG_DA_DOI. Theo K4 thì tang_tay voucher là đường song song chưa có phép này.
  - Kế hoạch đã duyệt ghi "kiểm lại khách + mẫu LÚC DUYỆT" (ke_hoach.md:130) nên mình không tính là lỗi. Vòng 1 đã nêu (cùng việc trần không kiểm lại lúc duyệt), nhưng Vòng sửa 1 không ghi cách xử lý, Phát hiện cũng không có.
  - Đề xuất: ghi Phát hiện. Nếu chủ quán muốn khoá: chụp kieu / gia_tri / tran / han_ngay vào du_lieu, lúc duyệt thấy khác thì trả 409 MAU_DA_DOI (đúng khuôn Câu 5 của CAN-DUYET-2).
- Đường ĐIỂM "một giao dịch" (tangTay.js:51-53) chưa có ca chứng minh rollback.
  - VS-mot-gd bắt ở N2b, nhiều khả năng do khoá ghi của libsql dạng file. Nó khoá được việc "phải ghi qua tx", nhưng không chứng minh được rollback khi lỗi xảy ra sau câu INSERT điểm.
  - Vòng 2 đã chỉ một cách dựng lỗi tất định (TRIGGER RAISE(ABORT) trên UPDATE pos_yeu_cau). Máy vẫn ghi CHƯA KIỂM (trang_thai.md:185-186). Ghi như vậy là trung thực, nhưng K3 nói "không được thì CHƯA KIỂM", mà ở đây làm được. Mức thấp, vì đọc code thì mọi câu ghi đều đi trên `tx`.
- T1–T4 chỉ dò nguồn client (E13). Mỗi ca đã có đột biến "gỡ nhánh vẽ" khoá lại, nhưng hành vi màn chưa chạy thật.

NGHIỆM THU: 6/6 mục có bằng chứng · mục thiếu: không có
1. Nút Tặng, chọn Điểm / Voucher (mẫu đang bật), lý do bắt buộc, khách phải có tài khoản:
   - Code: Customers.jsx (`kh.id && kh.phone`); TangKhach.jsx (lọc `Number(m.bat) === 1`, ô lý do `required minLength 3`); tangTay.js:24 coKhach.
   - Ca: T1, T2, N1b, N1c, N1d, N3a.
2. Quyền tang_tay mặc định tắt cho quản lý / nhân viên; chủ quán PIN; quản lý có quyền dùng mật khẩu; không quyền thì gửi duyệt; chỉ chủ quán duyệt; duyệt chạy cùng hàm ghi:
   - Code: danhSachQuyen.js (tang_tay 0,0); tinh.js:24 khoaAiDuyet 'chu'; duLieu.js:186 lamViec → tangTay.lam.
   - Ca: N2a–N2i, N2d2, N2k, K5e. Đột biến: BV-duyet-ghi, VS-ql-duyet.
3. Một giao dịch, nhật ký (ai làm / ai duyệt / lý do / getNow), ma_gui, trần ở Cài đặt chỉ chủ quán đổi:
   - Code: duong.js:105-131; settings.js:190-197.
   - Ca: N2b, N3j, N3e, N3f, N3k, N3c, N3d, N3i. Riêng rollback đường điểm: xem NGHI NGỜ.
4. Đối soát "Quán tặng" theo ngày / tuần / tháng:
   - Code: doiSoat.js:240-249 và 259-261; DoiSoat.jsx.
   - Ca: N4a, N4a2, N4b, T3.
5. Khách thấy "Quán tặng", không thấy lý do, không thấy dòng của khách khác; voucher nguồn quan_tang; PHIEN_BAN 62; thư App KH (trang_thai.md:42-44):
   - Ca: N5a–N5d.
6. Hạn điểm theo luật hiện có; điểm tặng không gắn đơn, không bị thu khi huỷ / hoàn đơn; I8:
   - Ca: N6a, N6b, N6c, N6f, N6d, N6e, N6g.

Theo 8 mục soát:
1. K3 — bài thử có giá trị:
   - Gốc 98a6fd0 cho 6 đạt · 51 hỏng (bang_chung_do.txt:57). 6 ca xanh là ca K5 / I8, đúng là phải xanh. Hai bài cũ sửa cũng đỏ trên gốc: CAN-DUYET-2 88·2, QUYENRA1 75·2.
   - HEAD: 57·0 (mình chạy lại).
   - Bài kiểm hành vi qua HTTP + CSDL nên gắn marker suông không làm xanh được, trừ T1–T4.
   - Hai đột biến mình tự dựng:
     - X-pin-moi-loai: bỏ `tinh.LOAI[loai].quyen &&` ở duong.js:108 → BẮT ở K5a.
     - X-cong-ca-xin: cổng QUYEN_TANG chặn cả đường xin (duong.js:97) → BẮT ở N2g (403 PERMISSION_DENIED).
2. K4 — đường song song (đã grep, xử lý đủ):
   - Cổng quyền đứng trước route có ma_gui trong duong.js: có 2 cổng, QUYEN_HUY dòng 77 (không dùng ma_gui) và QUYEN_TANG dòng 93/100 (đã tra daGhi trước).
   - Chỗ đọc `type` của pos_point_transactions: 8 chỗ (hoaDon.js:58, orders.js:1773 và 2141, diemThat.js:136, doiSoat.js:176, nhanDiem.js:16, bat_bien.js:291, xoaTaiKhoan.js:216). Chỗ nào cũng lọc theo order_id hoặc không phân biệt loại; dòng tặng có order_id NULL nên không bị đụng.
   - Chỗ đọc nguon_id: signup-codes.js:140 và 489, doiSoat.js:206-209. Đều lọc theo nguon, không đọc nhầm dòng quan_tang.
   - Lời gọi tinh.cachLam: chỉ còn 1 chỗ (duLieu.js:271).
   - Client gọi PUT /settings: hơn 20 chỗ. Không chỗ nào gửi cả bộ cài đặt, nên khoá `tang_tay_` không chặn oan màn nào.
   - Không có route cũ nào tặng điểm / voucher tay (đã xem loyalty.js, rewards.js, customers*.js).
   - Sót còn lại: 6 neo của CAN-DUYET-2 (ngoài Phạm vi, đã ghi Phát hiện).
3. K5 — luồng hợp lệ qua điều kiện mới, không luồng nào bị chặn oan:
   - Chủ quán PIN: N2b. Quản lý có quyền: N2d, K5e. Quản lý gửi lại cùng mã sau khi mất quyền: N3k.
   - Nhân viên / quản lý không quyền gửi xin: N2f, N2g.
   - chinh_vi kèm mật khẩu như cũ; chủ quán gửi pin cho loại cũ vẫn 409 như cũ: K5a.
   - Yêu cầu loại khác đang chờ không chặn việc tặng: K5d.
   - Ghi Cài đặt các khoá khác: không khoá nào có tiền tố `tang_tay_`.
4. K1 — khẳng định không căn cứ: lỗi 1 ở trên. Các chú thích mới mình đọc đều khớp code: tangTay.js:1-8 và 24-26 (normalizePhone bỏ '-' ở helpers.js:158), duong.js:86-92, tinh.js:77-81, xinDuyet.js:1-3, api.js:653-654.
5. Đường tiền: không trường nào tin client gửi.
   - so_diem bị chặn bởi trần đọc từ CSDL (tangTay.js:36). Mẫu tra theo `id AND bat = 1`. SĐT chuẩn hoá rồi mới tra. Người ghi lấy từ token.
   - Mọi lệnh ghi đi trên tx: dòng điểm, phatVoucher (voucherCode.js:65-83), json_set nhật ký.
6. P1 — client/dist: lần sửa client/src cuối là fee9ee39, build 3cbd3f3c nằm sau. Sau đó không còn commit nào sửa client/src. index.html trỏ index-CZS__NOb.js, file có thật. Mình không tự build lại để so băm; phiên chính chạy --day-du.
7. Nghiệm thu: xem ở trên.
8. Đơn giản (đều NHẸ, các vòng trước đã nêu và đã có quyết định; không có chỗ mới):
   - Cổng QUYEN_TANG (duong.js:93-101) trùng phép kiểm ở duong.js:116. Giữ theo kế hoạch 3c và thu_QUYENRA1 T2b.
   - tangTay.js:50 gọi hàm hạn điểm qua module route signup-codes. Nên dời hàm hạn điểm về utils/ và gộp với orders.js `diemTheoCauHinh` ở việc sau.
   - database.js:1286 require hai lần trong một dòng.
   - Quy tắc đối soát: có khối "Quán tặng" (Q7). Chưa có phép đối chiếu nhật ký ↔ sổ điểm / voucher, và chưa đếm voucher tặng đã dùng / tiền đã giảm (khối giới thiệu ở doiSoat.js:206-209 có). Phát hiện đã ghi phần đối chiếu; nên ghi thêm phần "voucher tặng đã dùng / tiền giảm".

CHƯA SOÁT ĐƯỢC:
- Không chạy npm test, --day-du, cong.js chay, cả bộ 35 đột biến (theo lệnh). Chỉ chạy thu_TANGTAY1 và 2 đột biến tự dựng.
- Hành vi trên Turso thật (giao dịch, khoá BUSY) chưa đo.
- Màn TangKhach / HoiPin (PIN, mật khẩu, câu vàng khi trùng mã), lưới nút auto-fit và ô trần ở Settings chưa ai bấm thật trên điện thoại.
- Chưa thấy kết quả soát bảo mật (bước sau, không tính là lỗi).

BÀI HỌC:
- KHOÁ: thêm 2 đột biến mình đã chạy vào viec/TANG-TAY-1/dot_bien.py:
  - X-pin-moi-loai — neo duong.js:108 `tinh.LOAI[loai].quyen && req.body?.pin !== undefined` → bỏ vế quyen; mẫu bắt `✗ K5a`.
  - X-cong-ca-xin — neo duong.js:97 → bỏ vế `&& req.body?.mat_khau !== undefined`; mẫu bắt `✗ N2g`.
  Hiện hai vế đó chỉ được ca K5 phủ ngầm, chưa có đột biến chứng minh.
- KHOÁ / NGUYÊN TẮC (K4): loại Cần duyệt nào có hàm ghi đọc lại dữ liệu lúc duyệt (mẫu, trần) thì phải có phép "đã đổi từ lúc xin" như SO_DU_DA_DOI / HANG_DA_DOI, nếu không thì ghi rõ vì sao không cần. Tặng voucher là loại đầu tiên thiếu phép này.
- NGUYÊN TẮC (K1): câu nào trong Phát hiện có trích file:dòng chép từ báo cáo soát thì phải grep lại trước khi ghi. Lần này "diemThat.js" đi qua 2 vòng soát mà không ai mở file.
```

Ghi chú:
- Mình không dùng gì từ bộ nhớ (thư mục bộ nhớ trống).
- Không sửa file nào trong kho; `git status --short` vẫn sạch.
- Hai file mình tạo đều ở thư mục nháp: /tmp/claude-0/s/530716747534/scratchpad/dbthem.py (chạy 2 đột biến thêm) và /tmp/claude-0/s/530716747534/scratchpad/neo.py (kiểm 35 neo).

### Vòng sửa 4 — máy làm luôn (LUAT §6.5: hết 3 vòng, lần soát cuối chỉ còn lỗi NHẸ, không đụng tiền / điểm / ví / bảo mật / ngoài Phạm vi)
- Lỗi 1: Phát hiện "hai bản hạn điểm" sửa đúng file: `hanDiemMaBill` (`routes/signup-codes.js`) và `diemTheoCauHinh` (`routes/orders.js`) — đã grep `'quarter'`
  trong `server/` ra đúng database.js, routes/orders.js, routes/signup-codes.js.
- Bài học KHOÁ của lần soát: thêm 2 đột biến vào `dot_bien.py` — `VS-pin-moi-loai` (bắt ở K5a) và `VS-cong-ca-xin` (bắt ở N2g); chạy: BẮT 2/2, đối chứng 57·0.
- Nghi ngờ "mẫu voucher đổi giữa lúc xin và lúc duyệt" + "Đối soát chưa đếm voucher tặng đã dùng" → `## Phát hiện` (kế hoạch đã duyệt đọc lại mẫu lúc duyệt;
  khoá thêm là đổi hành vi — chủ quán quyết). Rollback đường ĐIỂM: giữ CHƯA KIỂM (ca TRIGGER là ca mới ngoài lỗi lần soát nêu — vòng 4 chỉ sửa đúng các lỗi).
- Không đổi code chạy thật ở vòng này (chỉ `viec/TANG-TAY-1/`).

SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật (/soat-bao-mat — subagent tìm lỗ hổng; báo cáo chép nguyên văn)
Số lỗ hổng trước lọc: 0 · sau lọc: 0 (bước 2 không tìm được lỗ hổng nào → không cần bước 3 lọc báo nhầm).
Ghi chú điều phối: diff giao cho subagent bằng lệnh `git diff 35219a3^ HEAD -- server cong_cu kiem_tra_truoc_khi_giao.js client/src HOP_DONG_API_KH.md`
(subagent tự chạy; `client/dist/` là bundle build từ `client/src` nên bỏ, `viec/` là hồ sơ) thay vì dán nguyên diff vào lời nhắc.

```
# Soát bảo mật nhánh `viec/TANG-TAY-1` (mốc 35219a3^..HEAD)

**Kết luận: Không tìm được lỗ hổng nào** đạt ngưỡng tin cậy ≥ 8/10 (mức HIGH / MEDIUM) do nhánh này thêm vào.

Mình chỉ đọc: chạy `git diff` / `git log` / `grep` / `sed`, không sửa file, không commit.

## Đã kiểm những gì (file:dòng đọc trong lượt này)

1. **Ai được làm thẳng (cổng `POST /viec/yeu-cau`, `server/viec/duong.js` ~86–130)**
   - Dùng `pin` (`tuLam='pin'`): chỉ chấp nhận khi `cachLamLoai` trả `'pin'`. Điều này chỉ xảy ra khi `vaiTro === 'owner'` (`server/viec/tinh.js` dòng `cachLam`, ~79–81). Quản lý hay nhân viên gửi `pin` đều bị trả 403.
   - Dùng `mat_khau`: middleware `QUYEN_TANG = checkPermission('tang_tay')` chặn trước. Sau đó route và `xinViec` (`server/viec/duLieu.js` ~208–211) kiểm lại bằng cùng vị từ `cachLamLoai`. Vị từ này chỉ trả `'mat_khau'` khi `vaiTro === 'manager'` **và** `coQuyen(tang_tay)`. Vì vậy nhân viên dù được tick ô vẫn chỉ gửi xin được (khớp Q2). Chủ quán gửi `mat_khau` thì nhận 403.
   - Middleware bỏ qua cổng quyền khi `daGhi(...)` trả kết quả. Mình đã đọc `server/utils/chongTrung.js` (dòng 27–36): giá trị trả về có thể là `LOI_MA_DA_DUNG`, cũng là giá trị truthy. Tuy vậy route chính lập tức trả lại đúng kết quả đó (409 hoặc kết quả lần đầu), không ghi gì. Nếu mã vừa bị dọn giữa chừng thì `cachLamLoai` và `xinViec` vẫn kiểm lại `coQuyen`. **Không leo quyền được.**
2. **Ai được duyệt**: `tang_tay` có `khoaAiDuyet: 'chu'`. `gopCaiDat` ép `ai_duyet` về `'chu'` kể cả khi dòng CSDL bị sửa tay, và `kiemCaiDat` từ chối mọi giá trị khác (`tinh.js` ~42, ~58). Ngoài ra `kiemDuyet` (`duLieu.js` ~240–261) có chặn `TU_DUYET` (người xin không tự duyệt), và câu chốt có điều kiện `trang_thai='cho'`. Quản lý không duyệt được loại này.
3. **PIN / mật khẩu có giới hạn số lần sai**: `xacNhanNguoiDuyet` (`server/utils/xacNhanDuyet.js`) gọi hai hàm:
   - `kiemPinChuQuan` (`server/utils/pinChuQuan.js`): khoá sau 5 lần sai trong 15 phút. Lượt thử được giữ chỗ bằng một câu UPDATE nguyên tử **trước** khi so bcrypt, nên gửi nhiều lượt cùng lúc cũng không đoán vượt giới hạn.
   - `soMatKhauNhanVien`: dùng bộ đếm có sẵn.
   - PIN chỉ được kiểm khi người gửi đã là owner theo JWT.
4. **Trần điểm do máy chủ tự kiểm**:
   - `tinh.kiemTang` đòi `Number.isInteger(so_diem) && > 0`.
   - `tangTay.kiem` so với trần đọc từ `pos_settings`, có vị từ `tranHopLe` (1…100000) và mặc định 100. Hàm này chạy trong giao dịch của `xinViec` cho cả đường làm thẳng lẫn đường xin.
   - Lúc duyệt, `tangTay.lam` không kiểm lại trần. Người duyệt là chủ quán và thấy số điểm, nên đây không phải lỗ.
5. **Trần chỉ chủ quán đổi được**:
   - `PUT /settings` (`server/routes/settings.js` ~190–197) chặn mọi khoá `tang_tay_*` nếu người gửi không phải owner, và chỉ nhận đúng khoá `KHOA_TRAN_TANG`.
   - Mình grep thêm các chỗ ghi `pos_settings` khác: không có đường nào nhận khoá tuỳ ý từ người dùng.
   - Ô quyền `tang_tay` chỉ chủ quán lưu được (`server/routes/users.js` ~245–248).
6. **SQL**: mọi câu mới đều dùng tham số `?`. `LIMIT ${TRAN_DONG}` trong `server/utils/doiSoat.js` là hằng số.
7. **Lộ dữ liệu**:
   - Phía App KH chỉ thấy `reason` cố định "Quán tặng". Lý do nội bộ nằm ở `pos_yeu_cau`, không trả qua `/api/kh`.
   - Kết quả lưu trong `pos_chong_trung` chỉ có id, loại, trạng thái. Thân yêu cầu được băm sau khi bỏ `mat_khau` / `pin`.
   - Danh sách "Quán tặng" ở Đối soát có SĐT khách, nhưng nằm sau `checkPermission('view_reports')` (nội bộ quán).
8. **Khách đã xoá tài khoản**: `xoaTaiKhoan.js` tự từ chối các yêu cầu `tang_tay` đang chờ. Hàm `lam` cũng kiểm lại khách còn tồn tại lúc duyệt.
9. **Client**: diff `client/src` không có `dangerouslySetInnerHTML`, `innerHTML` hay `eval`.

## Ghi chú (không phải lỗ hổng, thuộc thiết kế — để chủ quán biết)
- Quản lý được bật ô `tang_tay` có thể làm thẳng **không giới hạn số lần** mỗi ngày (trần chỉ tính cho từng lần), và tặng được **mọi mẫu voucher đang bật**, không có trần giá trị voucher. Mọi lần đều ghi nhật ký (`pos_yeu_cau` + Đối soát "Quán tặng"). Đây là quyền chủ quán chủ động trao nên mình không xếp là lỗ. Nếu chủ quán muốn có trần theo ngày hoặc trần giá trị voucher thì đó là việc mới.

Không có thông tin mới nào lấy từ memory (thư mục memory của kho trống).
```

SOÁT BẢO MẬT: ĐẠT

## Kiểm (bước 6 — lần cuối, HEAD 41597264, cây sạch)
- `npm test -- --day-du` (chạy riêng, 18.12): `ĐẾM (không đoán):  PASS 244  ·  FAIL 0  ·  CẢNH BÁO 2` · `✓ Qua hết.` · `✓ dist đã commit KHỚP với src hiện tại` ·
  `✓ bài chạy thật cong_cu/thu_TANGTAY1.js xanh (2.8 s)` · `✓ bài chạy thật cong_cu/thu_CANDUYET2.js xanh`. Hai CẢNH BÁO có sẵn, không ở file của việc này:
  `! route GET có lệnh ghi (1) — packages.js:201` và `! chú thích trỏ số dòng cứng ≤ 5 — đếm được 6` (server/kho/tinh.js, thu_P20, thu_P26c ×3, thu_THONGBAOKM2).
- Bài thử của việc: `thu_TANGTAY1.js` 57 · 0 · `thu_CANDUYET2.js` 90 · 0 · `thu_QUYENRA1.js` 77 · 0 (khớp `SỐ CA` trong `bang_chung_do.txt`).
- Đột biến: 35/35 BẮT (lần chạy đủ) + 2/2 BẮT (vòng sửa 4) — 37 tên.

## Cổng (`node tu_chay/cong.js chay . 35219a3^ HEAD viec/TANG-TAY-1`, HEAD 41597264, cây sạch)
```
✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:

✗ CỔNG ĐỎ (CHẠY) — 1 lý do
```
Truy nguyên (K2, K8 — không nới phép, không sửa `tu_chay/` đóng băng): A13 chạy mỗi lệnh với hạn 900 s (`tu_chay/cong.js` vòng A13, `timeout: 900000`);
`kiem_tra_truoc_khi_giao.js` in kết quả một lần ở cuối → bị ngắt thì đuôi RỖNG. Đo chạy riêng ngay sau, không gì chạy song song: 10:27:59 → 10:45:23 =
1.044 s > 900 s, kết quả `PASS 244 · FAIL 0 · CẢNH BÁO 2` · `✓ Qua hết.` → quá giờ, không phép nào hỏng (bài của việc này góp 2,8 s). Cùng khuôn đã ghi ở
DON-THU-2, SDC-MA-1, KHO-2c, KENH-1b. Mọi phép khác của cổng (A11 đỏ gốc / xanh HEAD, A12, A16, A17, A19, A20…) không báo ✗. Cổng trên GitHub (cong.yml) là
phép đo cuối.

## Chủ quán thử tay trên điện thoại (LUAT §6.4)
1. Đăng nhập CHỦ QUÁN → Khách → chọn một khách có tài khoản → nút **Tặng** → chọn Điểm, nhập 10, lý do "khách quen" → nhập PIN → báo đã tặng. Mở App
   của khách đó: lịch sử điểm có dòng "+10 · Quán tặng" (không thấy lý do).
2. Đăng nhập QUẢN LÝ chưa được bật ô "Tặng điểm / voucher tay" → Khách → Tặng → nút là "Gửi chủ quán duyệt" → gửi. Chủ quán vào Việc → duyệt → điểm vào khách.
3. Chủ quán → Cài đặt → "Tặng tay tối đa (điểm mỗi lần)" đặt 50 → thử tặng 60 điểm: bị báo vượt trần. Đối soát hôm nay có khối "Quán tặng" (số lần · điểm · voucher).

## Báo cáo 7 mục
```
VIỆC:        TANG-TAY-1 — Tặng điểm / voucher tay cho khách (có quyền thì làm thẳng, không có quyền thì gửi chủ quán duyệt)
ĐÃ SỬA:      server/nang_cap/098_tang_tay.js (mới) — chỉ mục ux_yeu_cau_cho_tang: một yêu cầu tặng chờ mỗi khách
             server/viec/tinh.js:24 — loại tang_tay (quyền tang_tay, chỉ chủ quán duyệt); :28 LOAI_LAM; cachLam (owner → pin, quản lý có ô → mật khẩu,
               còn lại xin); :94 moTa; :122 KHOA_TRAN_TANG + TANG_TAY + tranHopLe + kiemTang (lý do 3–100 ký tự, số điểm nguyên > 0)
             server/viec/tangTay.js (mới) — :30 kiem (SĐT chuẩn hoá, khách có tài khoản, trần đọc CSDL, mẫu bat = 1); :46 lam (ghi điểm 'quan_tang'
               / phatVoucher nguồn quan_tang + json_set nhật ký — trên tx)
             server/viec/duLieu.js — kiemThan / kiemViec / lamViec nhánh tang_tay; cachLamLoai (ô quyền); xinViec tuLam phải BẰNG cachLamLoai (403)
             server/viec/duong.js:93-100 — cổng QUYEN_TANG tra daGhi TRƯỚC quyền; :108 tuLam mat_khau | pin (pin chỉ loại có ô quyền); :116 quyền trước PIN
             server/routes/settings.js:191-195 — khoá tang_tay_* chỉ chủ quán, chỉ KHOA_TRAN_TANG hợp lệ
             server/utils/danhSachQuyen.js:22 — ô tang_tay mặc định tắt · server/utils/xoaTaiKhoan.js:257 — từ chối yêu cầu tặng chờ khi xoá tài khoản
             server/utils/doiSoat.js:241-248 — khối "Quán tặng" (qt, qt_ds) · server/database.js:1286 — gieo trần mặc định 100
             cong_cu/gia_lap/bat_bien.js:293 — I8 nhận dòng quan_tang (không đơn, dương)
             client/src/components/TangKhach.jsx (mới) · pages/Customers.jsx:396,407 nút + panel Tặng · components/DoiSoat.jsx:273 khối Quán tặng ·
               pages/Settings.jsx:115,449 ô trần (chỉ chủ quán) · client/dist build index-CZS__NOb.js
             HOP_DONG_API_KH.md — PHIEN_BAN 62 (đầu file + khối máy đọc), Ghi chú v62, nhật ký v62
BÀI THỬ:     chạy trên bản chưa vá (98a6fd0) → ĐỎ: thu_TANGTAY1 6 đạt · 51 hỏng; thu_CANDUYET2 88 · 2 (C1a, C4); thu_QUYENRA1 75 · 2 (T1c) —
             bang_chung_do.txt; sau khi vá → XANH 57 · 0 / 90 · 0 / 77 · 0. Đột biến 37/37 BẮT, đối chứng xanh.
ĐÃ RÀ K4:    grep "loai IN ('chinh_vi', 'kim_cuong'" server → 1 chỗ (xoaTaiKhoan.js) đã thêm tang_tay; grep cổng quyền trước route có ma_gui
             trong server/viec/duong.js → 2 (QUYEN_HUY không dùng ma_gui; QUYEN_TANG đã tra daGhi trước); grep "type" pos_point_transactions → 8 chỗ, đều
             lọc theo order_id / không phân biệt loại (dòng tặng order_id NULL); grep tinh.cachLam → 1 chỗ gọi; grep 'tang_tay_' client PUT /settings
             → chỉ Settings.jsx. Chỗ cùng khuôn NGOÀI việc: wallets.js:200 (Phát hiện); 6 neo CAN-DUYET-2 (Phát hiện); nhãn tiếng duyet_tien (Phát hiện).
CHƯA KIỂM:   - Màn (TangKhach, HoiPin PIN / mật khẩu, câu vàng khi trùng mã, lưới nút, ô trần) chỉ dò nguồn (T1–T4) — chưa ai bấm thật trên điện thoại.
             - Turso thật: tính nguyên khối của đường ĐIỂM chưa có ca rollback riêng (VS-mot-gd bắt nhờ khoá ghi libsql file, có thể là BUSY).
             - Lúc duyệt không kiểm lại trần và đọc lại mẫu voucher (theo kế hoạch đã duyệt) — mẫu sửa giữa chừng thì voucher theo giá trị mới (Phát hiện).
             - Cổng A13 đỏ vì quá giờ 900 s trên máy mây (đo riêng 1.044 s, xanh) — cổng GitHub là phép đo cuối.
             - Thư báo App KH v62 chưa gửi (ngoài Phạm vi — nội dung ở Phát hiện).
GIT:         41597264 TANG-TAY-1: trang_thai — soát vòng 3, vòng sửa 4, soát bảo mật ĐẠT
             20ae0e20 TANG-TAY-1: thêm 2 đột biến VS-pin-moi-loai, VS-cong-ca-xin (vòng sửa 4)
             (+ commit ghi mục này; push `git push -u origin viec/TANG-TAY-1`)
BÀI HỌC:     KHOÁ 4 · NGUYÊN TẮC 4 · BỎ 3 — chi tiết ở ## Bài học
```

Nghiệm thu — đếm từng mục (phiếu 6 mục):
1. Nút Tặng / Điểm hoặc Voucher mẫu đang bật / lý do bắt buộc / khách có tài khoản — ca T1, T2, N1b, N1c, N1d, N3a; đột biến BV-nut-tang, VS-xac-nhan-mot-kieu.
2. Quyền mới mặc định tắt; chủ quán PIN; quản lý có ô dùng mật khẩu; người khác xin; chỉ chủ quán duyệt; duyệt chạy cùng hàm ghi — ca N2a–N2i, N2d2, K5e;
   đột biến BV-quyen, VS-nv-lam-thang, BV-pin, VS-ql-duyet, BV-duyet-ghi, VS-pin-moi-loai, VS-cong-ca-xin.
3. Một giao dịch, nhật ký (ai làm / ai duyệt / lý do / getNow), ma_gui, trần ở Cài đặt chỉ chủ quán — ca N2b, N3c, N3d, N3e, N3f, N3i, N3j, N3k, T4
   (rollback riêng đường điểm: CHƯA KIỂM — ghi trên).
4. Đối soát "Quán tặng" ngày / tuần / tháng — ca N4a, N4a2, N4b, T3; đột biến BV-khoi-doi-soat.
5. Khách thấy "Quán tặng", không thấy lý do, không thấy dòng khách khác; nguồn voucher; PHIEN_BAN 62 — ca N5a–N5d; bài hợp đồng trong npm test xanh.
6. Hạn điểm theo luật hạn, không gắn đơn, không bị thu khi huỷ / hoàn đơn, I8 — ca N6a–N6g; đột biến BV-i8, BV-xoa-tk.
→ 6/6 mục có bằng chứng.

## Bài học
Sự cố của việc: soát vòng 1 bắt cổng quyền chặn lệnh đã ghi (gửi lại sau khi tắt quyền → 403); đột biến BV-khach-xoa SỐNG (vế thừa), VS-nv-lam-thang
SỐNG (luật nằm hai chỗ), BV-cong-route HỎNG (neo cũ); bộ kiểm toàn kho bắt khối máy đọc hợp đồng còn 61; kho nông làm 3 phép git "không đo được"; câu
Phát hiện sai file đi qua 2 vòng soát; cổng A13 quá giờ; người gác chặn một số dạng lệnh ([CC-LA] memory_list / WrapUp, [B-BIMAT-CHU], [B-CD-VITRI],
[GIT-TUYCHON], [SED-I], [B-CHUONGTRINH] pgrep / time, [B-PHANTICH], [B-MANOI] script chép báo cáo có tên file bảo vệ).

KHOÁ (ngoài Phạm vi trừ mục 3 — đề xuất, máy không tự làm):
1. Phép neo đột biến cũ: mở rộng `viec/HOC-2b/kiem_neo.py` ra MỌI `viec/*/dot_bien.py` (hoặc phép cổng) — "neo khớp ở gốc mà rữa ở HEAD → đỏ, hoặc bắt
   ghi Phát hiện". Ca đỏ: nhánh này (6 neo CAN-DUYET-2 chết im lặng).
2. Ca / phép "cổng quyền middleware gắn trước route có motLan / daGhi phải tra daGhi trước": một ca gửi lại cùng mã sau khi tắt quyền cho từng route
   ghiTien. Ca đỏ: `server/routes/wallets.js:200` (topup_balance) hôm nay.
3. (Trong Phạm vi — ĐÃ làm) ca N3k, N3a2, N2d2 và đột biến BV-tra-ma-truoc-quyen, BV-than-truoc-pin, VS-de-biet-tat, VS-pin-moi-loai, VS-cong-ca-xin.
4. Cổng A13 in "quá giờ" thay vì đuôi rỗng khi lệnh bị ngắt (đề xuất đã có ở CO-LY-1 — lặp lại lần nữa ở việc này; `tu_chay/` đóng băng → làm sau).
NGUYÊN TẮC (đề xuất `KHUON_LOI.md`):
1. K4 — Thêm một loại vào bảng cấu hình chung (`LOAI`) thì rà MỌI bảng phụ theo cờ của loại: nhãn tiếng `am` (amThanh.js), chú thích chỉ mục chống trùng,
   màn suy từ `khoaAiDuyet`, phép "đã đổi từ lúc xin" (SO_DU_DA_DOI / HANG_DA_DOI) của loại anh em. Đã gây: ba chỗ sót qua hai vòng soát ở TANG-TAY-1.
2. K3 — Đột biến "một giao dịch" trên libsql dạng file không phân biệt rollback với khoá BUSY: dựng lỗi TẤT ĐỊNH sau câu ghi (TRIGGER RAISE(ABORT)),
   không được thì ghi CHƯA KIỂM. Đã gây: VS-mot-gd bắt ở N2b nhưng không chứng minh rollback đường điểm.
3. K1 — Câu Phát hiện / hồ sơ trích file:dòng chép từ báo cáo soát phải grep lại trước khi ghi. Đã gây: "diemThat.js" (thật là orders.js
   `diemTheoCauHinh`) đi qua 2 vòng soát.
4. K4 — Tối ưu "chỉ vai trò X mới đọc ô quyền" lặp lại luật vai trò ở chỗ thứ hai → luật nằm hai chỗ, đột biến một chỗ SỐNG. Một luật một hàm (`tinh.cachLam`).
   Đã gây: VS-nv-lam-thang SỐNG ở vòng 1b, đã hoàn.
BỎ:
1. Kho nông (3 phép git "không đo được") — skill bước 1.3 đã có `--unshallow`; lần này máy chỉ chạy muộn. Không cần khoá mới.
2. Khối máy đọc hợp đồng còn `"phien_ban": 61` — bộ kiểm hợp đồng đã bắt đúng (khoá sẵn có làm việc).
3. Người gác chặn các dạng lệnh trên — người gác làm đúng việc; máy đổi cách gọi (script trong nháp, Edit), không lách.

HEAD ĐÃ KIỂM: 41597264

## Chat ghép main (18.12.2026 19:10, chat POS bàn 51)
Ghép main 49ad3011 (#249 GIOVANG-1 — lấy hợp đồng v62): xung đột `HOP_DONG_API_KH.md` → TANG-TAY-1 đánh lại **v63** (PHIEN_BAN, khối máy đọc, "Ghi chú v63", nhật ký; dòng đầu file giữ cả GIOVANG-1 lẫn TANG-TAY-1) + `client/dist/` (build lại). Bài sửa theo số ghép: `thu_TANGTAY1.js` N5d và `thu_GIOVANG1.js` C24 so BẰNG `PHIEN_BAN: 63` (đỏ trên main = 62, xanh HEAD). Chạy lại: thu_TANGTAY1 57·0, thu_GIOVANG1 67·0, thu_HOPDONG_KH 225·0, thu_CANDUYET2 90·0, thu_QUYENRA1 77·0, thu_DOISOAT1 140·0, thu_VIECDUYET1 94·0, thu_gia_lap 210·0.
HEAD ĐÃ KIỂM: 4d6a4848bae87aafe891cd8417f4c6509a99c120
Bổ sung 19:20: thêm dòng SỐ CA cong_cu/thu_GIOVANG1.js: 67 (cổng GitHub A16). A13 lần đầu đỏ RỖNG — nghi quá giờ 900 s (Phát hiện DIEM-HESO-2 / KHOIPHUC-1).
HEAD ĐÃ KIỂM: 3d8fe53c29ef0546584f42729f7909cee51216b7
