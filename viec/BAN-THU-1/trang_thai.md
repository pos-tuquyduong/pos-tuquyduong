# BAN-THU-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- HEAD 911541f · FETCH_HEAD 911541f (bằng nhau — không kéo)
```
911541f PHIEU: BAN-THU-1 — chat ban 47 (cong tac tam ban khong kiem kho, chu quan chon cach 1)
ed47b49 Merge pull request #165 from pos-tuquyduong/viec/DON-DEP-1
3ab75a6 DON-DEP-1: chat ban 47 soat lan cuoi, ghep main, HEAD DA KIEM 5402b187
```
- 06.12 bước 6: kho nông (`--is-shallow-repository` = true) làm 3 bài cũ đỏ vì thiếu lịch sử (thu_BH2 G1 "bad revision cbbb809", thu_SAOLUUDEM1 B3,
  thu_NDAPI1 A2) → `git fetch -q --unshallow origin viec/BAN-THU-1` (chỉ tải lịch sử) → `npm test -- --day-du` PASS 183 · FAIL 0 · CẢNH BÁO 1 (cảnh báo cũ packages.js:196).

## Đã làm (tới bước 7)
- Máy chủ (a5b24dc7): `server/kho/banHang.js` — `KHOA_BAN_KHONG_KIEM`, `dangBanKhongKiem(csdl)` (MỘT chỗ đọc, chỉ '1' là bật); `tonMenu(csdl, bayGio, { theoCongTac = false })`,
  `kiemDuHang(csdl, items, { bayGio, theoCongTac = false })` — tham số MẶC ĐỊNH tắt để Việc hôm nay (kho/viec.js, Cấm sửa) giữ nguyên; `truKhoDon` bật → `{ bo_qua_kho: true }`,
  không phiếu, không trừ. `products.js` + `giuCho.js` truyền `theoCongTac: true`. `settings.js` — cổng CHI_CHU_QUAN + khoá vào khối 0/1 (CAI_DAT_KHONG_HOP_LE).
  `orders.js` KHÔNG đổi (truKhoDon tự đọc công tắc; huyPhieuBan đi theo phiếu của đơn).
- Giao diện (6af7fe77): `CaiDat/BanKhongKiemKho.jsx` (dải vàng `DaiBanKhongKiem` + thẻ bật / tắt, hỏi lại khi bật), gắn ở `BanHang/BanHangMoi.jsx` (đầu cột món) và
  `Kho/index.jsx` (đầu trang + thẻ ở Thiết lập › Cài đặt kho, nút chỉ chủ quán); `index.css` một lớp; build `client/dist`; đăng ký bài ở `kiem_tra_truoc_khi_giao.js`.
- Ngân sách (đo lại sau vòng sửa 1, `git diff --numstat 911541f4^ HEAD`): máy chủ +27 / −8 (banHang 16/5, settings 6/1, products 1/1, giuCho 1/1);
  giao diện +65 (BanKhongKiemKho.jsx 57, BanHangMoi 2, Kho/index 3, index.css 3) — ~92 dòng thêm, vượt ~80 khoảng 15% (câu dặn + chung trạng thái).
  Bài thử 375 dòng (ngân sách ~250, vượt 50%): phần dựng component thật + hook giả ~55 dòng, dữ liệu / giả lập máy chủ ~90 dòng, ca soát vòng 1.

## Chỗ vá → đột biến (viec/BAN-THU-1/dot_bien.py — đối chứng 55 đạt · 0 hỏng; 30/30 BẮT)
| Chỗ vá | Đột biến |
|---|---|
| dangBanKhongKiem — giá trị mặc định / chỉ '1' | VS-mac-dinh-bat, VS-doc-truthy |
| settings.js cổng chủ quán | BV-bo-cong-chu-quan, VS-cong-cho-quan-ly, VS-cong-chi-chan-bat |
| settings.js chỉ nhận 0 / 1 | BV-bo-kiem-0-1 |
| tonMenu | BV-menu-bo-cong-tac, VS-menu-chi-mon-chua-san, VS-menu-mac-dinh-theo-cong-tac, BV-products-khong-truyen |
| kiemDuHang | BV-kiem-bo-cong-tac, VS-kiem-mac-dinh-theo-cong-tac, BV-giu-cho-khong-truyen |
| truKhoDon | BV-tru-kho-bo-cong-tac, VS-tru-kho-chi-bo-chan, VS-tru-kho-dau-sai |
| câu dặn dưới công tắc (cách 1) | BV-bo-cau-dan, VS-cau-dan-sai |
| dải + thẻ chung một trạng thái (vòng sửa 1) | VS-hai-trang-thai |
| giao diện | BV-dai-luon-an, VS-dai-doc-truthy, VS-sai-khoa, BV-bo-hoi-lai, VS-hoi-ca-khi-tat, VS-gui-dao-gia-tri, VS-nut-cho-moi-nguoi, BV-dai-ban-hang, BV-dai-kho, BV-the-kho, VS-the-quan-ly-co-nut |

## Câu hỏi
**Phiên chờ trả "vắt qua" lúc tắt công tắc — đụng TIỀN, phiếu dặn dừng hỏi.** (agent phụ soát kế hoạch chỉ ra: giuCho.js:119 → orders.js:1213 → thanh-toan.js:139–143 / :263–276)
- Chuyện gì: khách quét QR ở quầy hoặc đặt trên App lúc công tắc đang BẬT → phiên chờ trả được tạo (không kiểm kho). Nếu bạn TẮT công tắc trước khi tiền về
  (phiên chờ tối đa 10 phút, tiền về muộn cũng chốt theo đường này), lúc tiền về máy chủ kiểm kho lại → món chưa có công thức / không đủ hàng bị chặn → KHÔNG tạo đơn,
  và tiền tự HOÀN: vào tài khoản khách (khách có SĐT), hoặc hiện dòng "HOÀN TIỀN TAY" ở Đối soát (khách lẻ). Đây chính là lưới an toàn "hết hàng trước khi tiền về" đã có từ KHO-3a — tiền không mất, nhưng khách đã trả mà không có món.
- Cách 1 (**mình đề xuất**): giữ như vậy — không thêm code. Chỉ xảy ra khi bạn tắt công tắc đúng lúc có khách đang chờ trả; tiền vẫn được hoàn đúng một lần.
  Dặn thêm một câu trên thẻ: "Tắt khi không có khách đang chờ quét QR".
- Cách 2: phiên nhớ "tạo lúc công tắc bật" (ghi trong thân phiên, không đổi cấu trúc dữ liệu) → tiền về thì vẫn tạo đơn, không trừ kho. Thêm ~5 dòng + ca thử + đột biến.
- Bạn chỉ cần trả lời "cách 1" hoặc "cách 2". Mọi phần khác đã xong và xanh; sau khi bạn trả lời máy làm tiếp: (cách 2 nếu chọn) → /ra-soat → /soat-bao-mat → cổng.

## Phát hiện
- Dấu "đơn bán lúc bật" chỉ là `truKhoDon` trả `{ bo_qua_kho: true }` (không lưu thêm cột — đổi cấu trúc thì phải hỏi). Dữ liệu còn lại: đơn có món thật mà không có phiếu
  `ban_hang`; nhưng đơn trước KHO-3a cũng vậy → muốn tra chính xác đơn nào bán lúc bật thì cần một cột / ghi chú riêng (việc sau nếu chủ quán cần).
- Khi bật: Kho › Món & công thức › trạng thái bán (kho/mon.js:336–344, ngoài Phạm vi) nói "đang bán" kèm lý do "công thức chưa có nguyên liệu" — đúng thực tế lúc bật.
  Danh sách món của Quảng cáo trên App (quang-cao.js:104) cũng thấy món chưa công thức (cùng hàm menu). Không sửa.
- Nhãn góc thẻ món ở quầy khi bật là "Pha ngay" cho mọi món (BanHang/tinh.js:109 đọc khong_quan_kho) — đúng dạng phiếu A2 quy định.

## Trả lời chủ quán (06.12.2026 19:30 — chat POS bàn 47 ghi) — **cách 1**
Chủ quán: "việc này tôi chỉ làm bây giờ, để lúc chạy chính sẽ không bật, nếu có bật sẽ chỉ bật lúc quán không hoạt động" → giữ lưới an toàn KHO-3a như hiện có (không thêm
code cho phiên vắt qua). Thêm một câu dưới công tắc: "Chỉ bật khi quán không bán thật. Tắt khi không có khách đang chờ quét QR." Không cần ca thử mới cho phiên vắt qua
(ghi CHƯA KIỂM / Phát hiện như đã nêu). → `/lam-viec BAN-THU-1 tiep` (/ra-soat → /soat-bao-mat → cổng).

## Lượt tiếp (06.12 — sau trả lời cách 1)
- Đối chiếu: HEAD 3e0bcd94 = FETCH_HEAD 3e0bcd94 (hook mở phiên đã kéo ba012638 → 3e0bcd94).
- Thêm câu dặn dưới công tắc (CaiDat/BanKhongKiemKho.jsx) + ca T22b ×2 + đột biến BV-bo-cau-dan, VS-cau-dan-sai; build dist (573dffa5).
- thu_BANTHU1: gốc 911541f 18 đạt · 20 hỏng; HEAD 53 đạt · 0 hỏng. Đột biến 28/28 BẮT. `npm test -- --day-du`: PASS 183 · FAIL 0 · CẢNH BÁO 1 (cũ, packages.js:196).

## Soát độc lập — vòng 1 (/ra-soat, agent general-purpose, nguyên văn)
```
KHÔNG ĐẠT

LỖI TÌM ĐƯỢC:
1. cong_cu/thu_BANTHU1.js:224 (ca T02 "quản lý đổi khoá → 403") — Bài thử chỉ cho quản lý gửi '1', chưa thử quản lý gửi '0'.
   Mình đã chạy một đột biến ở bản sao scratchpad/m1/server/routes/settings.js: đổi cổng thành
   `if (String(settings[KHOA_BAN_KHONG_KIEM]) === '1' && req.user.role !== 'owner')`.
   Kết quả SỐNG: 53 đạt · 0 hỏng, chạy 2 lần đều vậy. Nghĩa là cổng bị nới cho quản lý TẮT được công tắc thì bài vẫn xanh.
   Phiếu A1/A5 ghi rõ "CHỈ chủ quán đổi; nhân viên / quản lý đổi khoá → 403", không phân biệt bật hay tắt.
   Cần thêm ca "quản lý gửi '0' → 403 CHI_CHU_QUAN, khoá không đổi", và đột biến tương ứng vào dot_bien.py. — K3 (thiếu ca, đột biến "nới phép" sống)
2. client/src/pages/CaiDat/BanKhongKiemKho.jsx:14-24, :27-28, :32-33 cùng client/src/pages/Kho/index.jsx:127 và :150 —
   Dải vàng (`DaiBanKhongKiem`, đầu trang Kho) và thẻ bật / tắt (tab Cài đặt kho) cùng nằm trên một màn, nhưng mỗi cái tự gọi `useCongTac()` nên giữ trạng thái riêng.
   Chủ quán bấm Bật / Tắt ở thẻ thì chỉ thẻ đổi (`setBat(!bat)` dòng 37). Dải vàng trên cùng màn phải đợi lượt đọc lại kế tiếp, tối đa 60 s (`NHIP_DOC_MS`).
   Hậu quả: vừa tắt mà dải vẫn báo "Đang bán không kiểm kho", hoặc vừa bật mà không có dải — đúng lúc chủ quán đang nhìn.
   Bài thử T20–T24 dựng từng thành phần riêng nên không bắt được.
   Cách gọn: thẻ tự vẽ dải bằng chính state của mình (bỏ `<DaiBanKhongKiem />` ở đầu Kho khi đang ở tab caidat), hoặc dùng chung một state. — K4 (hai nguồn trạng thái cho cùng một sự thật)
3. viec/BAN-THU-1/trang_thai.md:22 — Số liệu ngân sách cũ, không cập nhật sau vòng sửa:
   - Ghi "Bài thử 290 dòng"; thực tế 363 (`wc -l cong_cu/thu_BANTHU1.js`; 359 ở 6af7fe77).
   - Ghi "file thẻ 49 dòng"; thực tế 52.
   - Ghi "máy chủ +22"; numstat ra +24 (banHang 16, settings 6, products 1, giuCho 1).
   Bài thử vượt ngân sách phiếu (~250 dòng) khoảng 45%. — K1 (KHUON_LOI bổ sung 11.11: "sau mỗi vòng sửa cập nhật lại MỌI số")

NGHI NGỜ:
- server/kho/banHang.js:144-149 — `tonMenu` gọi `docKhaNang` (cộng mọi dòng phiếu, lô, phiên) TRƯỚC khi xét công tắc, nên lúc bật vẫn đọc nặng ở mỗi lần tải menu (quầy, App, màn khách) mà không dùng kết quả. Gọn hơn: xét công tắc trước, khi bật chỉ cần danh sách món đang bán. Hiệu năng, không sai kết quả.
- BanKhongKiemKho.jsx:18-19 — Mỗi quầy và mỗi lần mở màn đọc TOÀN BỘ `GET /settings` mỗi 60 s chỉ để lấy một khoá. Đã có `GET /settings/:key` (settings.js:113; 404 = tắt). Nhẹ hơn, cùng vị từ.
- Dấu "đơn bán lúc bật": truKhoDon trả `{ bo_qua_kho: true }` (banHang.js:111), nhưng orders.js:1213-1217 bỏ qua giá trị này, không lưu gì. Bật / tắt cũng không ghi ai đổi, lúc nào (PUT /settings chỉ còn `updated_at` của lần đổi cuối). Phiếu cho phép cách này, nhưng mục đích "để biết đơn bán lúc bật" chỉ suy ra được qua "đơn sau KHO-3a có món thật mà không có phiếu ban_hang". Chưa có quy tắc đối soát kho cho khoảng bật — tồn kho sẽ cao hơn thực tế sau đợt bán thử. Gợi ý ghi Phát hiện / việc sau (nhật ký bật / tắt).
- Ngoài ca phiên chờ trả vắt qua lúc tắt (chủ quán đã chọn cách 1): một phiên 'cho' tạo lúc BẬT với món làm sẵn hoặc pha VƯỢT tồn, sau khi TẮT vẫn được `docKhaNang` (banHang.js:37-42) tính là phần đang giữ. Hệ quả: menu hiện 0 và chặn HET_HANG đơn khác tới khi phiên hết hạn (≤10 phút). Câu dặn "Tắt khi không có khách đang chờ quét QR" cũng phủ ca này, nên nêu thêm trong CHƯA KIỂM.
- Bố cục điện thoại: dải ở màn Bán hàng nằm trong `cotMon` (BanHangMoi.jsx:424-426, :604 `hienMon && cotMon`), nên sang trang giỏ thì không thấy dải. Nhỏ.
- T24 (thu_BANTHU1.js:347-352) kiểm việc gắn dải vào màn Bán hàng / Kho bằng cách dò chuỗi trong mã nguồn, không dựng màn. Chấp nhận được vì T20–T23 đã dựng thành phần thật.

NGHIỆM THU:    3/6 mục có đủ bằng chứng máy · mục thiếu: A1 (một phần), A5 (một phần), A6 (máy không kiểm được)
  A1 — CÓ một phần: T00–T02 (thu_BANTHU1.js:209-233). Thiếu ca quản lý gửi '0' → 403 (đột biến sống).
  A2 — CÓ: T03–T10, T04b, T08 (thu_BANTHU1.js:238-283).
  A3 — CÓ: T11, T12 (thu_BANTHU1.js:286-308) + `--day-du` PASS 183 (bài KHO-3a, TOPPING-1, KHO-TOPPING-HIEN-1 xanh).
  A4 — CÓ: T20–T24 (thu_BANTHU1.js:311-352). Lỗi hiển thị dải ở màn Kho (lỗi 2) chưa có ca.
  A5 — THIẾU một phần. Đã có: bài đỏ trên gốc, đột biến VS + BV đủ 5 chỗ, npm test, build dist, --day-du.
       Chưa có trong trang_thai.md: `node tu_chay/cong.js chay` ĐẠT và kết quả `/soat-bao-mat`. Mục CHƯA KIỂM (phiên vắt qua lúc tắt) cũng chưa ghi.
  A6 — Thử tay của chủ quán; trang_thai.md chưa ghi 1–3 thao tác thử tay (LUAT 6.4).

CHƯA SOÁT ĐƯỢC:
- Chưa chạy thật ca phiên chờ trả vắt qua lúc tắt (hoàn tiền một lần, thanh-toan.js:143 / :266). Chỉ đọc code, chủ quán đã chọn cách 1.
- Giao diện thật trên điện thoại và màn Kho chưa xem; lỗi 2 là đọc code, không dựng.
- Hai người cùng bấm công tắc / đua đơn lúc đổi công tắc: không thử.
- App tuquyduong.com thật (kho APP-KH) đọc `con_hang` thế nào: không có ở đây.
- Chưa chạy `tu_chay/cong.js chay`.

BÀI HỌC:
- KHOÁ: Cổng "chỉ chủ quán đổi khoá X" phải có ca cho MỌI giá trị hợp lệ (bật VÀ tắt), cộng đột biến "cổng theo giá trị" (chỉ chặn '1'). Có thể thêm phép kiểm chung: mỗi khoá trong một cổng CHI_CHU_QUAN có ca quản lý gửi giá trị tắt / '0'.
- NGUYÊN TẮC (K4, KHUON_LOI): Một sự thật hiển thị ở hai thành phần CÙNG màn thì dùng chung một state, hoặc thành phần ghi tự cập nhật thành phần đọc. Hai hook đọc độc lập cùng màn thì hai chỗ lệch nhau tới lượt đọc lại kế tiếp. Bài thử dựng từng thành phần riêng không bắt được.
- NGUYÊN TẮC (K1): Số ngân sách / số dòng trong trang_thai phải đo lại sau mỗi vòng sửa (đã có ở bổ sung 11.11 — lần này lặp lại).
```

## Vòng sửa 1 (theo soát vòng 1)
- Lỗi 1 (K3): thêm ca T02c "quản lý gửi '0' → 403 CHI_CHU_QUAN, khoá không ghi" + đột biến VS-cong-chi-chan-bat (cổng chỉ chặn '1' — đúng đột biến người soát
  thấy SỐNG) → nay BẮT. Code cổng không đổi (đã chặn mọi giá trị). T02c đỏ trên gốc 911541f (HTTP 200).
- Lỗi 2 (K4): `useCongTac` dùng chung một tập người nghe (`dangNghe` / `baoTatCa`, CaiDat/BanKhongKiemKho.jsx) — thẻ bấm Bật / Tắt thì dải CÙNG màn đổi ngay.
  Ca T25 (dựng dải + thẻ cùng lúc, GET giả vẫn trả "tắt") đỏ trên bản trước khi sửa (2cde1715: 54 đạt · 1 hỏng) → xanh; đột biến VS-hai-trang-thai BẮT.
- Lỗi 3 (K1): đo lại và sửa mọi con số ngân sách ở mục "Đã làm" (dòng "Ngân sách").
- Kết quả: thu_BANTHU1 gốc 18 đạt · 21 hỏng · 39 ca; HEAD 5a729ec2 55 đạt · 0 hỏng. Đột biến 30/30 BẮT (đối chứng 55/0). `npm test -- --day-du`: PASS 183 · FAIL 0 ·
  CẢNH BÁO 1 (cũ, packages.js:196); dist KHỚP src.
- Nghi ngờ của người soát — xử lý: (a) tonMenu đọc docKhaNang trước khi xét công tắc: chỉ tốn khi BẬT (công tắc tạm), kết quả đúng — giữ, để code một đường;
  (b) đọc cả GET /settings mỗi 60 s: GET /settings/:key trả 404 khi chưa có khoá → mỗi phút một lỗi trong console lúc tắt — giữ GET /settings; (c)–(e) ghi CHƯA KIỂM / Phát hiện dưới.

## CHƯA KIỂM
- Phiên chờ trả tạo lúc BẬT, tiền về sau khi TẮT → lưới hoàn tiền KHO-3a (thanh-toan.js:143 / :266) — chủ quán chọn cách 1, không có ca chạy thật.
- Phiên 'cho' tạo lúc BẬT với món VƯỢT tồn, sau khi TẮT vẫn tính là phần đang giữ (banHang.js docKhaNang) → menu hiện 0 / HET_HANG đơn khác tới khi phiên hết hạn
  (≤ 10 phút). Câu dặn "Tắt khi không có khách đang chờ quét QR" phủ ca này.
- Hai người cùng bấm công tắc / đua đơn đúng lúc đổi công tắc: không thử (công tắc không ghi tiền).
- Giao diện thật trên điện thoại / máy tính bảng, Turso thật, App tuquyduong.com (kho APP-KH đọc `con_hang`): không thử được ở đây.

## Thử tay (chủ quán — A6)
1. Kho › Thiết lập › Cài đặt kho → bấm **Bật** → "Có": dải vàng hiện ngay đầu màn Kho.
2. Mở màn Bán hàng: dải vàng ở đầu cột món, mọi món sáng, bấm được; mở App tuquyduong.com thấy món sáng.
3. Quay lại Cài đặt kho → **Tắt**: dải mất ngay, món chưa công thức lại mờ.

## Phát hiện (thêm sau soát vòng 1)
- Chưa có nhật ký bật / tắt (ai, lúc nào) — PUT /settings chỉ giữ `updated_at` lần cuối; chưa có quy tắc đối soát kho cho khoảng bật (tồn sẽ cao hơn thực tế sau
  đợt bán thử). Đề xuất việc sau: nhật ký công tắc + gợi ý kiểm kê sau khi tắt.
- Bố cục điện thoại hai trang: dải ở màn Bán hàng nằm trong cột món (BanHangMoi.jsx `cotMon`), sang trang giỏ thì không thấy dải.
