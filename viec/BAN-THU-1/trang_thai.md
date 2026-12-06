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
- Ngân sách (đo lại sau vòng sửa 2, `git diff --numstat 911541f4^ HEAD -- server client/src`, cộng từng cột): máy chủ thêm 16 + 1 + 6 + 1 = **24**
  (banHang 16/−5, products 1/−1, settings 6/−1, giuCho 1/−1); giao diện thêm 3 + 2 + 58 + 3 = **66** (index.css, BanHangMoi, BanKhongKiemKho.jsx, Kho/index)
  → **90** dòng thêm, ngân sách ~80, vượt ~12% (câu dặn, chung trạng thái, trạng thái "chưa đọc được"). Bài thử **424** dòng (`wc -l`, sau vòng sửa 4), ngân sách ~250,
  vượt ~70%: dựng component thật + hook giả ~60 dòng, dữ liệu / giả lập máy chủ ~90 dòng, ca của ba vòng soát (T02c, T13, T25–T29).
  Vòng sửa 4 không đổi mã máy chủ / giao diện (vẫn 90).

## Chỗ vá → đột biến (viec/BAN-THU-1/dot_bien.py — đối chứng 61 đạt · 0 hỏng; 37/37 BẮT)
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
| thẻ: lỗi PUT, trạng thái chưa biết (vòng sửa 2) | VS-nuot-loi-put, VS-mac-dinh-tat |
| xoá đơn đi theo phiếu (orders.js không vá — canh đường song song) | VS-xoa-theo-cong-tac |
| dải / thẻ: đọc lại mỗi 60 s, lỗi mạng giữ trạng thái (vòng sửa 4) | VS-bo-doc-lai, VS-nhip-sai, VS-loi-xoa-trang-thai, VS-loi-ve-tat |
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
- (sửa ở vòng sửa 2 — câu cũ sai) Khi bật: màn sửa món Kho › Món & công thức MẤT dòng nhắc đỏ "Chưa bán được: công thức chưa có nguyên liệu / chưa chọn
  cách làm": kho/mon.js:336 trangThaiBan lấy dòng từ menuQuay() (products.js layMenuQuay — có theoCongTac) → sellable / ban_duoc = true, và
  client/src/pages/Kho/SanPham.jsx:47-48 chỉ vẽ ly_do khi !ban_duoc → chỉ thấy xanh "Đang bán ở quầy". Lời nhắc món chưa công thức vẫn còn ở Kho › Việc hôm nay /
  món chưa sẵn sàng (monChuaSan — ca T08) và Pha chế. Sửa cần đổi kho/mon.js hoặc SanPham.jsx (ngoài Phạm vi) — đề xuất việc sau: trangThaiBan gọi tonMenu KHÔNG
  theo công tắc cho phần lý do, hoặc SanPham.jsx hiện ly_do cả khi ban_duoc.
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
  (b) đọc cả GET /settings mỗi 60 s: GET /settings/:key trả 404 khi khoá CHƯA từng được ghi (quán chưa bao giờ bật) → lỗi mỗi phút trong console tới lần
  bật / tắt đầu tiên (sửa câu theo soát vòng 2 (d)) — giữ GET /settings; (c)–(e) ghi CHƯA KIỂM / Phát hiện dưới.

## CHƯA KIỂM
- Phiên chờ trả tạo lúc BẬT, tiền về sau khi TẮT → lưới hoàn tiền KHO-3a (thanh-toan.js:143 / :266) — chủ quán chọn cách 1, không có ca chạy thật.
- Phiên 'cho' tạo lúc BẬT với món VƯỢT tồn, sau khi TẮT vẫn tính là phần đang giữ (banHang.js docKhaNang) → menu hiện 0 / HET_HANG đơn khác tới khi phiên hết hạn
  (≤ 10 phút). Câu dặn "Tắt khi không có khách đang chờ quét QR" phủ ca này.
- Hai người cùng bấm công tắc / đua đơn đúng lúc đổi công tắc: không thử (công tắc không ghi tiền).
- Đua đọc / ghi ở giao diện (soát vòng 2 (c)): lượt GET gửi TRƯỚC lệnh PUT mà về SAU có thể kéo thẻ / dải về giá trị cũ tới lượt đọc kế (≤ 60 s).
  Chưa dựng được ca tất định. Máy chủ luôn đúng theo khoá đã ghi.
- Giao diện thật trên điện thoại / máy tính bảng, Turso thật, App tuquyduong.com (kho APP-KH đọc `con_hang`): không thử được ở đây.

## Thử tay (chủ quán — A6)
1. Kho › Thiết lập › Cài đặt kho → bấm **Bật** → "Có": dải vàng hiện ngay đầu màn Kho.
2. Mở màn Bán hàng: dải vàng ở đầu cột món, mọi món sáng, bấm được; mở App tuquyduong.com thấy món sáng.
3. Quay lại Cài đặt kho → **Tắt**: dải mất ngay, món chưa công thức lại mờ.

## Phát hiện (thêm sau soát vòng 1)
- Chưa có nhật ký bật / tắt (ai, lúc nào) — PUT /settings chỉ giữ `updated_at` lần cuối; chưa có quy tắc đối soát kho cho khoảng bật (tồn sẽ cao hơn thực tế sau
  đợt bán thử). Đề xuất việc sau: nhật ký công tắc + gợi ý kiểm kê sau khi tắt.
- Bố cục điện thoại hai trang: dải ở màn Bán hàng nằm trong cột món (BanHangMoi.jsx `cotMon`), sang trang giỏ thì không thấy dải.

## Soát độc lập — vòng 2 (/ra-soat, agent general-purpose, nguyên văn)
KHÔNG ĐẠT (vòng 2). Còn 3 lỗi nhẹ. Không lỗi nào đụng tiền, điểm, ví hay bảo mật. Phần máy chủ đúng phiếu.

Đã chạy lượt này:
- `node cong_cu/thu_BANTHU1.js` trên HEAD 33898ff0: 55 đạt · 0 hỏng.
- Cùng bài trên cây gốc `goc/`: 18 đạt · 21 hỏng · 39 ca (đỏ đúng như `bang_chung_do.txt`).
- `python3 viec/BAN-THU-1/dot_bien.py`: đối chứng 55/0, 30/30 BẮT.
- `node kiem_tra_truoc_khi_giao.js --day-du`: PASS 183 · FAIL 0 · CẢNH BÁO 1. Mục D: "dist đã commit KHỚP với src hiện tại".
- Tự dựng 2 đột biến riêng trong scratchpad/mA và scratchpad/mC: cả hai SỐNG (55/0), chi tiết ở lỗi 3 và nghi ngờ (a).

Kiểm 3 lỗi vòng 1:
- Lỗi 1 (thiếu ca quản lý gửi '0'): ĐÃ SỬA. Ca T02c ở `thu_BANTHU1.js:224-225`, đột biến VS-cong-chi-chan-bat BẮT. Cổng `settings.js:163` chặn mọi giá trị.
- Lỗi 2 (dải vàng và thẻ giữ hai trạng thái riêng): ĐÃ SỬA. `BanKhongKiemKho.jsx:15-16` có tập người nghe chung, `:28` trả `baoTatCa`. Ca T25 có, đột biến VS-hai-trang-thai BẮT.
- Lỗi 3 (số ngân sách): SỬA CHƯA ĐÚNG — xem lỗi 1 dưới đây.

```
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
1. viec/BAN-THU-1/trang_thai.md:16 — Ghi "máy chủ +27 / −8 (banHang 16/5, settings 6/1, products 1/1, giuCho 1/1)" và "~92 dòng thêm, vượt ~80 khoảng 15%".
   Đo bằng `git diff --numstat 911541f4^ HEAD`: 16+6+1+1 = +24 (đúng con số người soát vòng 1 đã nêu), nên tổng là ~89 dòng, vượt ~11%.
   Đây là lỗi 3 của vòng 1 sửa sai lần nữa: các số thành phần đúng nhưng cộng sai. — K1 (bổ sung 11.11: "sau mỗi vòng sửa cập nhật lại MỌI số")
2. viec/BAN-THU-1/trang_thai.md:50 (Phát hiện) — Ghi khi bật thì Kho › Món & công thức "nói 'đang bán' kèm lý do 'công thức chưa có nguyên liệu'". Màn hình thật không như vậy:
   - client/src/pages/Kho/SanPham.jsx:47-48 chỉ hiện `ly_do` khi `!tt.ban_duoc`.
   - Khi bật, server/kho/mon.js:336 lấy dòng từ `menuQuay()`, mà `menuQuay` qua tonMenu có theoCongTac (products.js:50), nên `sellable` = true và `ban_duoc` = true.
   - Kết quả: màn sửa món của món chưa có công thức chỉ hiện xanh "Đang bán ở quầy". Dòng đỏ "Chưa bán được: công thức chưa có nguyên liệu / chưa chọn cách làm" (có nút cuộn tới phần công thức) bị ẩn suốt lúc bật.
   - Phiếu A2 muốn giữ lời nhắc này "để chủ quán nhập dần"; màn này chính là nơi nhập công thức.
   Cần ít nhất sửa câu Phát hiện cho đúng và nêu rõ chỗ mất nhắc. Sửa code ở kho/mon.js hay SanPham.jsx thì ngoài Phạm vi, nên ghi Phát hiện hoặc hỏi. — K1 (khẳng định không đọc tới màn thật) + K4 (đường song song menuQuay → trangThaiBan)
3. client/src/pages/CaiDat/BanKhongKiemKho.jsx:41-44 — Nhánh PUT bị từ chối (mạng, 403, hết phiên) chưa có ca thử. Bản giả `api.put` ở thu_BANTHU1.js:57 luôn thành công.
   - Đột biến riêng (scratchpad/mA): `await api.put(...)` → `api.put(...).catch(() => {})`. Thẻ vẫn đổi trạng thái và báo "Đã tắt: bán lại theo kho" dù máy chủ chưa ghi. Kết quả SỐNG (55 đạt · 0 hỏng).
   - Code hiện tại đúng (có await, có catch), nhưng không ca nào khoá nó.
   - Hậu quả nếu sau này ai sửa hỏng: chủ quán tưởng đã TẮT trong khi kho vẫn không bị trừ.
   - Cần một ca "PUT ném lỗi → thẻ giữ nguyên, không baoXong, dải không đổi" cộng đột biến tương ứng. — K3 (nhánh lỗi không có ca, đột biến sống; cùng loại lỗi 1 vòng 1)

NGHI NGỜ:
- (a) Xoá đơn (orders.js:2007-2010) là đường song song của huỷ. Phiếu A2 chỉ nói huỷ; bài thử không có ca xoá đơn tạo lúc TẮT rồi xoá lúc BẬT.
  Đột biến riêng (scratchpad/mC): xoá đơn thì bỏ trả kho khi công tắc bật. Kết quả SỐNG.
  Code xoá không đổi và đi theo phiếu nên hiện đúng; chỉ là vùng phủ còn thiếu. — K4
- (b) BanKhongKiemKho.jsx:19, :23, :50 — Trạng thái khởi đầu là `false`, và đọc lỗi thì giữ nguyên `false`. Nên trước khi đọc xong (Render ngủ dậy chậm), hoặc khi đọc lỗi:
  - thẻ khẳng định "Đang tắt: bán theo kho như thường." và hiện nút "Bật";
  - dải vàng không hiện.
  Cả hai cùng nghiêng về "tắt" khi chưa biết thật, trái mục đích A4 "không quên công tắc" và tinh thần CLAUDE.md §5.8 (không bịa trạng thái).
  Gọn hơn: để `null` = chưa biết, lúc đó thẻ hiện "đang đọc…" và ẩn nút.
- (c) Đua đọc / ghi: mỗi thành phần tự `doc()` bằng `setBat` riêng (:23). Một lượt GET khởi đầu hoặc định kỳ gửi đi TRƯỚC lệnh PUT mà về SAU thì kéo thẻ (hoặc dải) về giá trị cũ, kéo dài tới 60 s. Xác suất thấp, chưa dựng được ca.
- (d) Câu xử lý nghi ngờ (b) trong trang_thai.md (dòng "Nghi ngờ của người soát — xử lý"): "GET /settings/:key trả 404 … mỗi phút một lỗi trong console lúc tắt". Chỉ đúng khi khoá CHƯA từng được ghi; sau lần bật / tắt đầu, khoá có giá trị '0' thì không còn 404 (settings.js:113-121). Lý do giữ GET /settings vẫn chấp nhận được, nhưng câu chữ bị phóng đại.
- (e) banHang.js:144-146 — tonMenu vẫn gọi docKhaNang (đọc nặng) rồi mới xét công tắc. Khi bật thì kết quả bị bỏ ở mỗi lần tải menu quầy, App, màn khách. Không sai kết quả; công tắc là tạm thời nên chấp nhận.
- (f) Bố cục điện thoại: dải vàng ở màn Bán hàng nằm trong `cotMon` (BanHangMoi.jsx:426), sang trang giỏ thì không thấy. Đã ghi Phát hiện.

NGHIỆM THU:    6/6 mục có bằng chứng (A5 còn hai phần "chưa tới" theo lời dặn của vòng này)
  A1 — có: T00–T02c, thu_BANTHU1.js:209-238 (mặc định tắt, 'true' vẫn tắt, nhân viên / quản lý '1' và '0' → 403, '2' / 'true' / '' / '01' → 400, K5 khoá khác → 200). Đột biến 6/6 BẮT.
  A2 — có: T03–T10, T04b, T08 (thu_BANTHU1.js:245-286): menu quầy + /api/kh/menu, POST /orders, phiên giữ hàng + chốt, đơn App, ảnh kho không đổi, không phiếu bán, huỷ chéo bật / tắt, Việc hôm nay giữ nguyên. Đột biến 10/10 BẮT. Thiếu: màn sửa món mất lời nhắc (lỗi 2).
  A3 — có: T11–T12 (:289-311) + --day-du PASS 183 (bài cũ KHO-3a, TOPPING, KHO-TOPPING-HIEN-1 xanh).
  A4 — có: T20–T25 (:314-367), dựng thành phần thật; T24 dò chuỗi mã nguồn. Thiếu ca nhánh PUT lỗi (lỗi 3).
  A5 — có: đỏ trên gốc (18/21/39), đột biến VS + BV đủ 5 chỗ, build dist khớp src, --day-du xanh. /ra-soat đang ở vòng 2. /soat-bao-mat và cong.js chay: chưa tới.
  A6 — thử tay của chủ quán, đã ghi 3 thao tác ở trang_thai.md. Máy không kiểm được.

CHƯA SOÁT ĐƯỢC:
- Giao diện thật trên điện thoại / máy tính bảng, màn Kho › món khi bật (lỗi 2 rút từ đọc code SanPham.jsx + mon.js, chưa dựng màn).
- Turso thật và App tuquyduong.com (kho APP-KH đọc `con_hang`).
- Phiên chờ trả vắt qua lúc tắt (chủ quán đã chọn cách 1, không tính là lỗi).
- Đua đọc / ghi công tắc (nghi ngờ c): chưa dựng được ca tất định.
- /soat-bao-mat và tu_chay/cong.js chay: chưa tới.

BÀI HỌC:
- KHOÁ: Thẻ / nút ghi cài đặt phải có ca "PUT ném lỗi → trạng thái không đổi, không báo xong" và đột biến "nuốt lỗi PUT". Có thể thành phép chung cho các thành phần CaiDat/*.
- KHOÁ (đề xuất): Số "Ngân sách" trong trang_thai.md do máy tính từ numstat (cổng đối chiếu), không cộng tay. Lỗi cộng sai đã lặp lại ngay sau khi người soát chỉ ra.
- NGUYÊN TẮC (K1 / K4, KHUON_LOI): Đổi hàm menu dùng chung (layMenuQuay / menuQuay) thì grep mọi chỗ gọi, KỂ CẢ màn quản trị đọc `sellable` / `ban_duoc`. Câu Phát hiện về "màn X hiện gì" phải dẫn dòng vẽ của màn đó (component), không suy từ JSON máy chủ trả.
- NGUYÊN TẮC: Một hiển thị trạng thái mà chưa đọc được thì để "chưa biết" (null), không mặc định "tắt". Lời nhắc an toàn không được im lặng khi lỗi mạng.
```

## Vòng sửa 2 (theo soát vòng 2 — lỗi nhẹ, không đụng tiền / bảo mật)
- Lỗi 1 (K1): dòng "Ngân sách" đo lại và cộng từng cột (24 + 66 = 90; bài thử 398).
- Lỗi 2 (K1 / K4): sửa câu Phát hiện về màn sửa món (dẫn SanPham.jsx:47-48 + mon.js:336), nêu rõ chỗ mất lời nhắc + đề xuất việc sau (ngoài Phạm vi, không sửa).
- Lỗi 3 (K3): ca T26 "PUT bị từ chối → thẻ vẫn nút Bật, dải không hiện, không baoXong, có baoLoiTu" + đột biến VS-nuot-loi-put (đúng đột biến người soát thấy SỐNG) → BẮT.
- Nghi ngờ (a) (K4): ca T13 ×2 — xoá đơn tạo lúc TẮT, xoá lúc BẬT → trả kho; tạo lúc BẬT, xoá lúc TẮT → 200, kho không đổi. Đột biến VS-xoa-theo-cong-tac
  (orders.js — đường xoá rẽ theo công tắc, đúng đột biến người soát thấy SỐNG) → BẮT. orders.js không đổi.
- Nghi ngờ (b): trạng thái khởi đầu `null` = chưa đọc được → thẻ "Chưa đọc được trạng thái công tắc — tải lại trang để thử lại.", không nút, không nói
  "Đang tắt"; dải ẩn. Ca T27 đỏ trên 3c2da3c0 (58 đạt · 1 hỏng) → xanh; đột biến VS-mac-dinh-tat BẮT. Neo VS-nut-cho-moi-nguoi đổi theo dòng mới.
- Nghi ngờ (c): ghi CHƯA KIỂM. (d): sửa câu. (e), (f): giữ như đã ghi.
- Kết quả: thu_BANTHU1 gốc 911541f 19 đạt · 22 hỏng · 41 ca; HEAD eab87e42 59 đạt · 0 hỏng. Đột biến 33/33 BẮT (đối chứng 59/0).
  `npm test -- --day-du`: PASS 183 · FAIL 0 · CẢNH BÁO 1 (cũ); dist KHỚP src.

## Soát độc lập — vòng 3 (/ra-soat, agent general-purpose, nguyên văn)

KHÔNG ĐẠT (vòng 3). Còn 3 lỗi, cả 3 đều NHẸ. Không lỗi nào đụng tiền, điểm, ví, bảo mật hay file Cấm. Phần máy chủ đúng phiếu.
Theo LUAT §6.5, chỉ còn lỗi nhẹ thì làm luôn vòng sửa 4 trong phiếu, không cần hỏi chủ quán.

Đã chạy lượt này (HEAD 8af666c9):
- `node cong_cu/thu_BANTHU1.js`: 59 đạt · 0 hỏng.
- Cùng bài trên cây gốc `goc/`: 19 đạt · 22 hỏng · 41 ca, khớp bang_chung_do.txt. Đã so `git show 911541f4:` với goc cho settings.js, banHang.js, orders.js: giống hệt.
- `python3 viec/BAN-THU-1/dot_bien.py`: đối chứng 59/0, 33/33 BẮT.
- `node kiem_tra_truoc_khi_giao.js --day-du`: PASS 183 · FAIL 0 · CẢNH BÁO 1. Mục D báo "dist đã commit KHỚP với src hiện tại".
- Tự dựng 3 đột biến trong scratchpad/r3:
  - m1: SỐNG.
  - m7: SỐNG.
  - mh (đường huỷ đơn rẽ theo công tắc): BẮT ở T09, T11, T12, T13.

Kiểm các lỗi đã sửa ở vòng 2:
- Lỗi 1 (ngân sách): ĐÃ SỬA ĐÚNG. Numstat ra máy chủ 16+6+1+1 = 24, giao diện 3+2+58+3 = 66, tổng 90; bài thử 398 dòng. Khớp trang_thai.md:16-18.
- Lỗi 2 (câu Phát hiện về màn sửa món): ĐÃ SỬA ĐÚNG.
  - Đã đọc kho/mon.js:336 và :344: `ban_duoc` lấy từ `dong.sellable` của menuQuay.
  - Đã đọc SanPham.jsx:47-48: lý do chỉ hiện khi `!ban_duoc`.
- Lỗi 3 (nhánh PUT lỗi): ĐÃ SỬA ĐÚNG. Ca T26 ở thu_BANTHU1.js:358-366; đột biến VS-nuot-loi-put BẮT.
- Nghi ngờ (a) xoá đơn: ĐÃ SỬA ĐÚNG. Ca T13 ×2 ở :312-322; đột biến VS-xoa-theo-cong-tac BẮT.
- Nghi ngờ (b) trạng thái chưa biết: ĐÃ SỬA ĐÚNG. BanKhongKiemKho.jsx:19 khởi đầu `useState(null)`, :50 và :54 xử lý null. Ca T27 ở :331-335; đột biến VS-mac-dinh-tat BẮT.

```
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
1. client/src/pages/CaiDat/BanKhongKiemKho.jsx:12 và :24-25 (đọc lại định kỳ NHIP_DOC_MS) — chưa có ca nào khoá việc đọc lại.
   - Chú thích :12 hứa: "bật / tắt ở máy khác thì dải tự hiện / tắt trong một phút".
   - Tình huống cần nó (A4): chủ quán bật ở điện thoại, quầy đang mở sẵn màn Bán hàng. Dải vàng ở quầy chỉ hiện nhờ lượt đọc lại này.
   - Đột biến m7: `const h = setInterval(doc, NHIP_DOC_MS);` → `const h = 0;`. Kết quả SỐNG (59 đạt · 0 hỏng).
   - Cần một ca: đổi T.caiDat rồi gọi hàm định kỳ (setInterval giả) → dải đổi theo. Thêm đột biến "bỏ setInterval" vào dot_bien.py.
   — K3 (nhánh không có ca, đột biến sống; cùng loại lỗi 3 vòng 2) — NHẸ
2. client/src/pages/CaiDat/BanKhongKiemKho.jsx:22-23 — chú thích hứa "Đọc lỗi (mạng): giữ trạng thái đang có" nhưng không ca nào khoá.
   - T21 (:326-330) và T27 (:331-335) chỉ thử lỗi ngay ở lượt đọc ĐẦU (lúc trạng thái còn null).
   - Đột biến m1: `.catch((e) => console.warn(...))` → `.catch(() => setBat(null))`. Kết quả SỐNG (59/0).
   - Hậu quả nếu sau này ai sửa vậy: công tắc đang BẬT, mạng chập một lần (Render ngủ dậy chậm) thì dải vàng biến mất tới lượt đọc kế (≤ 60 s). Đúng cái A4 "không quên công tắc" muốn tránh.
   - Cần ca: đọc '1' thành công → lượt sau GET ném lỗi → dải vẫn hiện, thẻ vẫn "Đang BẬT".
   — K3 (chú thích hứa hành vi nhánh lỗi mà không có ca) — NHẸ
3. server/routes/products.js:50 (layMenuQuay, nguồn của /api/kh/menu) đổi hành vi cửa App mà không ghi gì về hợp đồng.
   - HOP_DONG_API_KH.md:711-713 (v18) ghi "món chưa có công thức không hiện" trên GET /menu. Khi công tắc bật thì món đó hiện với con_hang: true.
   - LUAT_XAY_APP §2: PR đổi "hàm tạo dữ liệu trả cho App KH" thì cùng PR sửa hợp đồng, tăng PHIEN_BAN (đang 36), ghi nhật ký.
   - HOP_DONG_API_KH.md không nằm trong Phạm vi, nên không sửa được trong phiếu này. Nhưng trang_thai.md, ke_hoach.md, phieu.md không có dòng nào nhắc (grep "HOP_DONG|hợp đồng|PHIEN_BAN" trong viec/BAN-THU-1/*.md ra 0).
   - Cần ít nhất một dòng Phát hiện để chat ghi nhật ký hợp đồng (vd v37, "công tắc tạm của chủ quán"). Dạng trường không đổi, App không phải sửa code.
   — K4 (đường song song: tài liệu hợp đồng) / K6 (luật có sẵn) — NHẸ

NGHI NGỜ:
- server/kho/banHang.js:111: dấu `{ bo_qua_kho: true }` không ai đọc.
  - orders.js:1213-1217 chỉ xét `kho.loi`. Chỉ bài thử T04b đọc dấu này.
  - Phiếu A2 cho phép cách này, nhưng mục đích "để biết đơn bán lúc công tắc bật" không đạt được, và LUAT §3 dặn "không để code chết".
  - Đã ghi Phát hiện (trang_thai.md:44-45). Không tính là lỗi.
- banHang.js:143-149: tonMenu đọc docKhaNang (nặng) TRƯỚC khi xét công tắc, nên khi bật mỗi lần tải menu đều đọc thừa. Gọn hơn: xét công tắc trước, khi bật chỉ cần `SELECT id FROM pos_products WHERE is_active = 1`. Người làm đã giải trình ở vòng sửa 1; chấp nhận.
- BanHangMoi.jsx:421/:426/:604: điện thoại hai trang. Mỗi lần chuyển giỏ → món, dải bị gỡ rồi dựng lại, nên trạng thái về null và GET /settings gọi lại; dải chớp tắt tới khi đọc xong. Nhỏ.
- Kho/index.jsx:127 + :150: màn Kho có 2 thành phần, mỗi cái tự đọc GET /settings mỗi 60 s (đọc trùng). Nhỏ.
- Đua đọc / ghi (soát vòng 2 nghi ngờ c): đã ghi CHƯA KIỂM, đúng.

NGHIỆM THU:    6/6 mục có bằng chứng (A5 còn /soat-bao-mat và cong.js chay — "chưa tới", không tính thiếu) · mục thiếu: không có
  A1 — có: T00–T02c ở thu_BANTHU1.js:209-238.
       - Kiểm: mặc định tắt; 'true' vẫn tắt; nhân viên / quản lý gửi '1' và '0' → 403 CHI_CHU_QUAN; '2', 'true', '', '01' → 400; ca K5 quản lý lưu khoá khác → 200.
       - Code: banHang.js:16-18 (MỘT hàm đọc), settings.js:162-165 (cổng chủ quán), :205-206 (chỉ nhận 0/1).
       - Đột biến 6/6 BẮT.
  A2 — có: T03–T10, T04b, T08 ở :245-286; T13 ở :312-322.
       - Phủ: menu quầy + /api/kh/menu, POST /orders vượt tồn + chưa công thức, phiên giữ hàng + chốt, đơn App, kho không đổi, không phiếu bán, huỷ / xoá chéo bật-tắt, Việc hôm nay giữ nguyên.
       - Code: banHang.js:98-99, :111, :146-149; products.js:50; giuCho.js:119; orders.js không đổi.
       - Đột biến mh (tự dựng) BẮT ở T09.
  A3 — có: T11–T12 ở :289-311, cộng --day-du PASS 183 (bài cũ KHO-3a, TOPPING, KHO-TOPPING-HIEN-1 xanh).
  A4 — có: T20–T27 ở :324-385, dựng thành phần thật; T24 dò chuỗi trong mã nguồn. Khoảng hở: lỗi 1 và lỗi 2 ở trên.
  A5 — có:
       - Đỏ trên gốc: 19 đạt · 22 hỏng · 41 ca.
       - Đột biến 33/33; dist KHỚP; --day-du xanh.
       - /ra-soat: vòng 3 (lần này).
       - /soat-bao-mat và cong.js chay: chưa tới.
  A6 — 3 thao tác thử tay ghi ở trang_thai.md (mục "Thử tay"). Máy không kiểm được.

CHƯA SOÁT ĐƯỢC:
- Giao diện thật trên điện thoại / máy tính bảng; dải chớp khi chuyển trang ở bố cục hai trang. Mới đọc code, chưa dựng.
- Turso thật; App tuquyduong.com (kho APP-KH đọc con_hang).
- Phiên chờ trả vắt qua lúc tắt: chủ quán đã chọn cách 1, không tính là lỗi.
- Đua đọc / ghi công tắc giữa hai máy.
- /soat-bao-mat và tu_chay/cong.js chay: chưa tới.

BÀI HỌC:
- KHOÁ: thành phần có đọc định kỳ (setInterval) phải có ca "giá trị ở máy chủ đổi → sau một nhịp thì giao diện đổi" (đồng hồ / interval giả), cùng đột biến "bỏ setInterval".
- KHOÁ: chú thích hứa hành vi nhánh lỗi ("giữ trạng thái đang có") phải có ca nhánh lỗi XẢY RA SAU một lượt thành công, không chỉ lỗi ở lượt đầu. Hai ca T21 / T27 chỉ phủ trạng thái khởi đầu.
- KHOÁ (đề xuất cho kiem_tra_truoc_khi_giao.js): nhánh đổi server/routes/products.js (layMenuQuay / menuApp) hoặc routes/kh/* mà không đổi HOP_DONG_API_KH.md, cũng không có dòng "hợp đồng" trong viec/<MÃ>/trang_thai.md → cảnh báo.
- NGUYÊN TẮC (K4, KHUON_LOI): đổi HÀNH VI (không chỉ dạng trường) của hàm tạo dữ liệu cho /api/kh → grep HOP_DONG_API_KH.md tìm câu mô tả hành vi cũ ("món chưa có công thức không hiện"); ngoài Phạm vi thì ghi Phát hiện để chat tăng PHIEN_BAN.
```

(Bản sao đột biến tự dựng của người soát: scratchpad/r3 — m1, m7, mh. Người soát không sửa file nào trong kho.)

## Vòng sửa 4 (LUAT §6.5 — hết 3 vòng soát, chỉ còn lỗi NHẸ: làm luôn trong phiếu, không gọi agent soát nữa)
- Lỗi 1 (K3): ca T28 — khung bài thử thay `setInterval` bằng bản GIẢ trong lúc chạy effect (ghi `{ fn, ms }`, `toi()` chạy một nhịp); máy chủ đổi '' → '1' → '0'
  thì dải hiện → ẩn sau MỘT nhịp, và nhịp so BẰNG 60 000 ms. Đột biến VS-bo-doc-lai (= m7 người soát thấy SỐNG) + VS-nhip-sai (600 000) → BẮT.
- Lỗi 2 (K3): ca T29 — đọc '1' thành công, lượt đọc SAU (dải + thẻ, đếm đúng 2 lượt GET lỗi) bị lỗi mạng → dải vẫn hiện, thẻ vẫn "Đang BẬT" + nút Tắt.
  Đột biến VS-loi-xoa-trang-thai (= m1, `.catch(() => setBat(null))`) + VS-loi-ve-tat (`setBat(false)`) → BẮT.
- Lỗi 3 (K4 / K6): thêm Phát hiện hợp đồng `/api/kh` (dưới). HOP_DONG_API_KH.md ngoài Phạm vi — không sửa.
- Mã máy chủ / giao diện KHÔNG đổi ở vòng này (chỉ bài thử + đột biến + hồ sơ) → dist giữ nguyên.
- Đỏ: hai ca mới nằm trong khối A4, trên gốc 911541f khối dừng ở T20 (chưa có thành phần) → bằng chứng đỏ là bốn đột biến trên (đúng lỗi cũ đưa trở lại).
  Gốc chạy lại với bài hiện tại: 19 đạt · 22 hỏng · 41 ca (không đổi).
- Kết quả: thu_BANTHU1 HEAD 61 đạt · 0 hỏng · 61 ca. Đột biến 37/37 BẮT (đối chứng 61/0).

## Phát hiện (thêm sau soát vòng 3)
- **Hợp đồng `/api/kh` (LUAT §2):** khi công tắc BẬT, `GET /api/kh/menu` (routes/kh/index.js:71 lọc `sellable`; :56 `con_hang: true` khi `khong_quan_kho`)
  hiện cả món CHƯA có công thức, với `con_hang: true` — trái câu nhật ký v18 của HOP_DONG_API_KH.md ("món chưa có công thức không hiện"). Đặt đơn App lúc bật
  cũng không trả `HET_HANG` / `MON_KHONG_BAN` cho các món đó. Dạng trường không đổi, App không phải sửa code. HOP_DONG_API_KH.md ngoài Phạm vi phiếu →
  đề xuất chat ghi nhật ký v37 ("công tắc tạm của chủ quán `ban_khong_kiem_kho`: bật thì mọi món đang bán hiện, `con_hang: true`, đặt được dù kho thiếu")
  + tăng PHIEN_BAN 36 → 37, và báo App KH bằng file nếu cần.
- Dấu `{ bo_qua_kho: true }` của truKhoDon chưa ai đọc (orders.js chỉ xét `kho.loi`) — chỉ bài thử T04b dùng; muốn "biết đơn nào bán lúc bật" cần lưu dấu vào
  đơn (đổi cấu trúc dữ liệu — việc sau, đã nêu ở Phát hiện vòng 1).
- Điện thoại hai trang: mỗi lần chuyển giỏ → món, dải dựng lại, chớp tới khi GET /settings về; màn Kho có 2 thành phần cùng đọc mỗi 60 s (đọc trùng). Nhỏ —
  việc sau nếu cần (đưa trạng thái lên cấp ứng dụng).

SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật
(/soat-bao-mat, bước 8b — một subagent general-purpose chỉ đọc, đủ lời nhắc tiếng Anh + "Tiền lệ của kho này". Lỗ hổng trước lọc: **0** · sau lọc: **0**
— bước 2 không tìm được gì nên không có bước 3 lọc. Báo cáo nguyên văn:)

## Kết quả soát bảo mật BAN-THU-1 (bước 2): không tìm được lỗ hổng nào

Mình đọc toàn bộ diff `git diff 911541f4^ HEAD -- server client/src kiem_tra_truoc_khi_giao.js` (19 commit, phần mã gồm 9 file, +91/−8) và các file liên quan. Mình không tìm ra lỗ hổng nào có độ tin cậy trên 0.7 có thể khai thác được.

### Những gì đã kiểm (file:dòng đọc trong lượt này)

**1. Có vòng qua được cổng chủ quán ở PUT /settings không? Không.**
- `server/routes/settings.js:140`: route có `authenticate` + `checkPermission('manage_settings')`, rồi kiểm role owner/manager.
- Cổng mới: `KHOA_BAN_KHONG_KIEM in settings && req.user.role !== 'owner'` → 403 `CHI_CHU_QUAN`. Cổng này đứng trước mọi lệnh ghi.
- Kiểm giá trị ở dòng khoaSai (~205): chỉ nhận `'0'`/`'1'`, sai → 400. Phép kiểm nằm trước vòng ghi (~250–262).
- Thử các cách lách:
  - Gửi `settings` là mảng: `in` trả false, và `Object.entries` chỉ ra khoá dạng "0", "1"… nên không ghi được khoá thật.
  - Đổi tên khoá (thêm dấu cách, đổi hoa thường): ghi ra một khoá khác. Khoá chính của `pos_settings` là `TEXT PRIMARY KEY` (`server/database.js:582`), so sánh phân biệt hoa thường, và chỗ đọc `dangBanKhongKiem` so đúng `key = ?` với giá trị `=== '1'`. Vậy khoá lệch tên không bật được công tắc.
- Các chỗ khác ghi vào `pos_settings` mình đã rà bằng grep: `kho/haoHut.js:114-116`, `kho/viec.js:24`, `kho/mon.js:56`, `routes/quang-cao.js:170`, `routes/chuong-trinh.js:199`, `routes/tiers.js:31`, `utils/giaoHang.js:300`, `utils/khoaSaoLuuPos.js:47`, phần khởi tạo trong `database.js`. Tất cả ghi khoá cố định, không chỗ nào nhận tên khoá từ người gửi.
- Đường khôi phục sao lưu `POST /backup/restore` (`routes/backup.js:464`) chỉ chủ quán dùng được từ trước, không đổi trong diff.

**2. GET /settings có lộ gì mới không? Không.**
- `settings.js:87-111` vốn đã trả mọi khoá cho nhân viên đã đăng nhập. Khoá mới chỉ là cờ '0'/'1', không phải bí mật.

**3. /api/kh/menu và menu quầy có lộ gì mới không? Không.**
- `products.js:50` gọi `tonMenu(..., { theoCongTac: true })`.
- Khi bật, `banHang.js:146-149` trả `{ stock_quantity: null, khong_quan_kho: true, chua_cong_thuc: false }` cho các món `is_active = 1` (`docKhaNang`, dòng 31-32). Đây là ít thông tin hơn trước, không lộ giá vốn hay tồn kho.

**4. Khách App có lợi dụng công tắc để lấy hàng hoặc tiền được không? Không.**
- `kiemDuHang` (`banHang.js:98-99`) và `truKhoDon` (`banHang.js:111`) chỉ bỏ phần kiểm và trừ tồn kho.
- `xetDu`/`canCuaItems` (`banHang.js:58-93`) vốn không kiểm giá hay món ngừng bán ("taoDonGoc tự chặn"), nên bỏ qua chúng không bỏ sót phép kiểm hợp lệ nào. Giá vẫn do máy chủ tự tra trong đường tạo đơn.
- Hai đường nối với huỷ đơn:
  - Đơn tạo lúc BẬT thì không có phiếu bán. `huyPhieuBan` (`banHang.js:132-139`) chỉ cập nhật phiếu `da_duyet` theo `don_hang_id`, nên huỷ sau đó không cộng hàng ảo vào kho.
  - Đơn tạo lúc TẮT có phiếu bán, nên huỷ lúc BẬT vẫn trả hàng đúng lô, chỉ một lần.
- Chỗ gọi `truKhoDon` là `orders.js:1213`, `kiemDuHang` là `giuCho.js:119`. Chỗ gọi cũ `kho/viec.js:203,207` không truyền tham số nên giữ nguyên hành vi.
- Phiên chờ trả vắt qua lúc tắt công tắc đi lưới hoàn tiền KHO-3a. Đây là điều chủ quán đã chọn (cách 1, 06.12), không phải lỗi mới.

**5. Phía quầy (client).**
- `client/src/pages/CaiDat/BanKhongKiemKho.jsx`: gọi máy chủ qua `utils/api.js`, không có `fetch` trần, không dùng `dangerouslySetInnerHTML`. Nút chỉ hiện cho chủ quán, và máy chủ chặn lại lần nữa.
- `BanHangMoi.jsx`, `Kho/index.jsx`, `index.css`: chỉ chèn thành phần mới và một lớp CSS.

### CHƯA KIỂM
- Mình chỉ đọc mã tĩnh, không chạy máy chủ hay bài thử nào (theo yêu cầu chỉ đọc).
- Không mở các bản build trong `client/dist/` và không đọc `server/routes/kh/index.js` (đường gắn `/api/kh/menu`). Mình suy ra phần menu App dùng chung `layMenuQuay` từ chú thích ở `products.js:38-50`, chưa đọc tận nơi.

(Hết báo cáo. Ghi thêm của phiên chính, không phải của người soát: phiên chính đã đọc `server/routes/kh/index.js:56` (`con_hang: true` khi `khong_quan_kho`)
và `:71` (lọc `p.sellable`) — App menu dùng dòng của layMenuQuay; trường trả ra không thêm / bớt, không có giá vốn. Bài thử T03 chạy thật `GET /kh/menu`.
Ca phân quyền máy chủ đã có ca chạy thật: T01–T02c — nhân viên / quản lý gửi '1' / '0' → 403, khoá không ghi.)

SOÁT BẢO MẬT: ĐẠT

## Bài học
Sự cố gom từ việc này: 19 lệnh bị người gác chặn (nhật ký người gác ngày 06.12: B-PHANTICH 8, B-CD-VITRI 3, B-CHUONGTRINH 3, B-BIMAT-CHU 2,
GIT-TUYCHON 1, B-MANOI 1, G0-NGOAI 1 — đều do mình viết lệnh ghép / chuyển hướng / `git -C` / chạy bài chưa commit có chữ bí mật / mã viết thẳng nhắc file bảo vệ / ghi
nháp sai thư mục; đã làm theo hướng dẫn, không lách); 1 lần phải dừng hỏi (phiên chờ trả vắt qua lúc tắt — tiền; chủ quán chọn cách 1); bài thử đỏ bất ngờ lần
chạy đầu trên bản vá (đọc mã phiên sai chỗ `tp.j.id` → `tp.j.phien.id`; T04b so ảnh kho chụp trước khi T09 huỷ đơn; T11 đỏ theo); `npm test` đỏ 3 mục do bản sao
nông (`--unshallow`); 3 vòng soát đều KHÔNG ĐẠT, mỗi vòng 3 lỗi (vòng 1: ca quản lý gửi '0', dải / thẻ hai trạng thái, số ngân sách; vòng 2: số ngân sách cộng
sai, câu Phát hiện sai, nhánh PUT lỗi không ca; vòng 3: đọc lại định kỳ không ca, lỗi mạng SAU lượt đọc được không ca, hợp đồng `/api/kh` không ghi) → vòng sửa 4
chat soát thay; vượt ngân sách (mã 90 dòng so với ~80, bài thử 424 so với ~250).

- **KHOÁ** (đã làm, trong Phạm vi): T25–T29 + 9 đột biến giao diện (VS-hai-trang-thai, VS-nuot-loi-put, VS-mac-dinh-tat, VS-bo-doc-lai, VS-nhip-sai,
  VS-loi-xoa-trang-thai, VS-loi-ve-tat …) — khung bài thử có `setInterval` GIẢ (`nhip` / `toi()`) để khoá hành vi theo thời gian. Lý do: hai đột biến (m7, m1) SỐNG
  qua hai vòng soát vì khung cũ để hẹn giờ thật chạy ngầm.
- **KHOÁ** (đề xuất, ngoài Phạm vi — cổng chạy của khung tự chạy, khung đóng băng tới khai trương): nhánh việc đổi `server/routes/kh/**`, `server/routes/products.js`
  (layMenuQuay) hoặc `server/kho/banHang.js` (tonMenu) mà KHÔNG đổi `HOP_DONG_API_KH.md` và `viec/<MÃ>/trang_thai.md` không có chữ "hợp đồng" → cổng cảnh báo.
  Ca đỏ: nhánh này ở 8af666c9 (trước vòng sửa 4) phải cảnh báo; ở HEAD (có Phát hiện "Hợp đồng `/api/kh`") không.
- **NGUYÊN TẮC** (đề xuất `KHUON_LOI.md` K3, ngoài Phạm vi; gộp vào dòng "Bổ sung 11.11 · Bài thử một thành phần giao diện phải khoá nhánh vẽ" để không vượt
  trần): "Chú thích hứa hành vi THEO THỜI GIAN hoặc NHÁNH LỖI (đọc lại mỗi N giây, lỗi mạng giữ trạng thái, chưa đọc được thì không khẳng định) → mỗi lời hứa
  một ca: nhịp giả gọi tay, so BẰNG chu kỳ; lỗi xảy ra SAU một lượt thành công, không chỉ ở lượt đầu. Đã gây: BAN-THU-1 m7 / m1 sống qua vòng soát 1–2."
- **NGUYÊN TẮC** (đề xuất `KHUON_LOI.md` K4, ngoài Phạm vi): "Đổi HÀNH VI (không chỉ dạng trường) của dữ liệu trả cho `/api/kh` → grep `HOP_DONG_API_KH.md`
  tìm câu mô tả hành vi cũ; ngoài Phạm vi thì ghi Phát hiện để chat tăng PHIEN_BAN. Đã gây: BAN-THU-1 — công tắc làm món chưa công thức hiện trên App, trái v18."
- **BỎ**: số ngân sách sai hai vòng — đã có lời dặn "Sau mỗi vòng sửa cập nhật lại MỌI số" (`KHUON_LOI.md` Bổ sung 11.11); bài đỏ lần đầu (mã phiên, thứ tự ảnh
  kho) — một lần, bài tự lộ; `npm test` đỏ do bản sao nông — môi trường, một lần; lệnh bị người gác chặn — luật có sẵn, đã theo.
- Dọn: không thấy lời dặn nào trong `KHUON_LOI.md` / `CLAUDE.md` mà việc này làm thừa.

## Báo cáo 7 mục
```
VIỆC:        BAN-THU-1 — Công tắc tạm "Bán không kiểm kho"
ĐÃ SỬA:      server/kho/banHang.js:16-18 — KHOA_BAN_KHONG_KIEM + dangBanKhongKiem (MỘT chỗ đọc, chỉ '1' là bật)
             server/kho/banHang.js:98 — kiemDuHang({ theoCongTac = false }): bật → không chặn
             server/kho/banHang.js:111 — truKhoDon: bật → { bo_qua_kho: true }, không phiếu bán, không trừ
             server/kho/banHang.js:143-149 — tonMenu({ theoCongTac = false }): bật → mọi món đang bán "không quản kho", bán được
             server/routes/products.js:50, server/utils/giuCho.js:119 — truyền theoCongTac: true (Việc hôm nay / kho/viec.js giữ nguyên)
             server/routes/settings.js:162-165 — 403 CHI_CHU_QUAN nếu không phải chủ quán; :205 — chỉ nhận '0' / '1' (400 CAI_DAT_KHONG_HOP_LE)
             client/src/pages/CaiDat/BanKhongKiemKho.jsx (mới) — dải vàng + thẻ bật / tắt (hỏi lại khi bật, câu dặn, chung trạng thái, đọc lại 60 s)
             BanHang/BanHangMoi.jsx:27/:426, Kho/index.jsx:41/:127/:150, index.css:949-950; client/dist build lại; kiem_tra_truoc_khi_giao.js:913 đăng ký bài
BÀI THỬ:     cong_cu/thu_BANTHU1.js — gốc 911541f → ĐỎ 19 đạt · 22 hỏng · 41 ca (T00 … T20); HEAD → XANH 61 đạt · 0 hỏng · 61 ca.
             Đột biến viec/BAN-THU-1/dot_bien.py: đối chứng 61/0, 37/37 BẮT. npm test -- --day-du: PASS 183 · FAIL 0 · CẢNH BÁO 1 (cũ, packages.js); dist KHỚP src.
ĐÃ RÀ K4:    grep "tonMenu\|kiemDuHang\|truKhoDon\|huyPhieuBan" server → products.js:50, giuCho.js:119, orders.js:1213 (truKhoDon tự đọc công tắc),
             orders.js huỷ + xoá (huyPhieuBan theo phiếu — T09–T13), kho/viec.js:203/207 (giữ nguyên — T08); kho/mon.js trangThaiBan qua menuQuay (Phát hiện);
             /api/kh/menu qua layMenuQuay (T03; hợp đồng — Phát hiện). Cổng settings: mọi chỗ ghi pos_settings khác ghi khoá cố định (soát bảo mật).
CHƯA KIỂM:   phiên chờ trả tạo lúc BẬT, tiền về sau khi TẮT (lưới KHO-3a, chủ quán chọn cách 1) — không có ca chạy thật; phiên giữ lúc bật vượt tồn tính
             là phần giữ sau khi tắt (≤ 10 phút); đua đọc / ghi công tắc giữa hai máy; giao diện thật trên điện thoại / máy tính bảng (dải chớp khi chuyển
             trang hai trang); Turso thật; App tuquyduong.com.
GIT:         nhánh viec/BAN-THU-1 — xem dòng HEAD ĐÃ KIỂM cuối file (git log --oneline -2 trong câu trả lời cuối phiên)
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 2 · BỎ 4 — chi tiết ở ## Bài học
```

## Cổng chạy
`node tu_chay/cong.js chay . 911541f4^ HEAD viec/BAN-THU-1` trên HEAD 6281229c, cây sạch:
- `· CẢNH BÁO A16: cong_cu/thu_BANTHU1.js chạy trên gốc in 41 ca ≠ 61 ca ở head — bài dừng sớm trên gốc thì bỏ qua` — đúng trường hợp "dừng sớm": trên gốc
  chưa có CaiDat/BanKhongKiemKho.jsx, khối A4 dừng ở ✗ T20 (ghi ở `bang_chung_do.txt`).
- ✓ CỔNG CHẠY ĐẠT

HEAD ĐÃ KIỂM: 6281229c

## Chat soát thay + gộp (06.12.2026 22:05 — chat POS bàn 47)
- Đã đọc diff máy chủ (kho/banHang.js, products.js, settings.js, giuCho.js): một chỗ đọc công tắc (`dangBanKhongKiem`), mặc định tắt ở mọi lời gọi cũ,
  cổng chỉ chủ quán + chỉ nhận 0/1, truKhoDon bỏ trừ khi bật. Không thấy lỗi tiền mới; phiên chờ vắt qua lúc tắt = cách 1 chủ quán đã chọn. ĐẠT.
- Phát hiện về hợp đồng /api/kh (menu App hiện mọi món lúc bật): chủ quán chỉ bật lúc quán nghỉ — chat ghi vào thư App KH lần tới, không đổi số bản.
- Ghép main 4ee48ad1: xung đột index.css (giữ cả NHU-CAU-1 + DT-LUI-1 của main + dải BAN-THU-1) và kiem_tra_truoc_khi_giao.js (giữ cả hai bài), build lại dist.
  Máy chat: BANTHU1 61/61 · NHUCAU1 146/146.


## Chat POS bàn 47 — ghép main + gộp (06.12.2026)
- Soát diff (chat): đạt. Ghép main 4ee48ad1 không xung đột.
- Cổng GitHub chạy trên commit này + commit ghép (cong + cong-chay).
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: dd4802ce
