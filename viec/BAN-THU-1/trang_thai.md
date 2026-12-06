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
- Ngân sách: máy chủ +22 dòng, giao diện +57 dòng (gồm file thẻ 49 dòng) — ~79 / 80. Bài thử 290 dòng (ngân sách ~250: phần giao diện dựng component thật thêm ~45 dòng).

## Chỗ vá → đột biến (viec/BAN-THU-1/dot_bien.py — đối chứng 53 đạt · 0 hỏng; 28/28 BẮT)
| Chỗ vá | Đột biến |
|---|---|
| dangBanKhongKiem — giá trị mặc định / chỉ '1' | VS-mac-dinh-bat, VS-doc-truthy |
| settings.js cổng chủ quán | BV-bo-cong-chu-quan, VS-cong-cho-quan-ly |
| settings.js chỉ nhận 0 / 1 | BV-bo-kiem-0-1 |
| tonMenu | BV-menu-bo-cong-tac, VS-menu-chi-mon-chua-san, VS-menu-mac-dinh-theo-cong-tac, BV-products-khong-truyen |
| kiemDuHang | BV-kiem-bo-cong-tac, VS-kiem-mac-dinh-theo-cong-tac, BV-giu-cho-khong-truyen |
| truKhoDon | BV-tru-kho-bo-cong-tac, VS-tru-kho-chi-bo-chan, VS-tru-kho-dau-sai |
| câu dặn dưới công tắc (cách 1) | BV-bo-cau-dan, VS-cau-dan-sai |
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
