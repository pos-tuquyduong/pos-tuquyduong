# QUET-2 — trạng thái

## Bước 1 — đối chiếu bản chụp (04.12.2026)
- Nhánh: `viec/QUET-2`; cây sạch.
- HEAD `2149a78` · FETCH_HEAD `2149a78` — bằng nhau, không kéo.
- `git log --oneline -3`:
```
2149a78 PHIEU: QUET-2 — chat ban 46 soan theo DUYET_TRUOC_10122026 (chu quan 03.12) — mo som theo chu quan 04.12 18:54
eb5eab8 Merge pull request #148 from pos-tuquyduong/viec/HUONG-DAN-PHA-1
ea3de22 HUONG-DAN-PHA-1: chat ban 46 soat lan cuoi — ghep main, 78/78, dot bien 71/71, HEAD DA KIEM b1a2c827
```

## Bước 2–3
- Đã đọc phiếu, code vùng sửa (xem "Code đã đọc" trong `ke_hoach.md`), viết `ke_hoach.md`.
- Phiếu dặn **Chờ duyệt kế hoạch** → dừng sau bước 3.

## Câu hỏi
1. **Phạm vi thiếu file công tắc (A6).** Màn Cài đặt › Màn khách nằm ở `client/src/pages/CaiDat/ManKhach.jsx` (dòng 34, 55 — nơi đang lưu
   `man_khach_hien_ten`), KHÔNG nằm trong `client/src/pages/ManKhach/**`. Đề xuất: thêm `client/src/pages/CaiDat/ManKhach.jsx` vào `## Phạm vi`
   (~6 dòng: một ô bật / tắt "Cho khách tự chọn voucher", lưu cùng nút Lưu hiện có).
2. **Hai bên bấm gần như cùng lúc** (khách chạm trên màn khách, nhân viên chạm chip ở quầy): đề xuất "mỗi lần chạm đều lật trên máy chủ theo
   thứ tự tới; hai màn luôn hiện cùng một kết quả". Lúc nhân viên bấm thu mà khách vừa đổi voucher → quầy KHÔNG thu, báo "Khách vừa đổi voucher —
   kiểm lại rồi thu"; từ lúc bấm thu màn khách khoá, không đổi được nữa. Bạn chỉ cần xác nhận.
3. **Lưu lựa chọn trong bộ nhớ máy chủ, không ghi kho dữ liệu** (không cần bước 057, không lưu SĐT khách vào bảng màn khách). Máy chủ khởi
   động lại thì màn khách quay về màn rảnh vài giây rồi quầy tự đẩy lại — voucher đã chọn ở quầy KHÔNG mất. Đề xuất: đồng ý.
4. **Mã voucher đang hiện trên màn THU** (hôm nay, `server/utils/manKhach.js:142` "Voucher <MÃ>"): voucher không chính chủ thì người đứng sau
   nhìn mã là dùng được. Đề xuất: màn chọn voucher mới KHÔNG hiện mã; màn thu cũng đổi thành "Voucher" + số tiền (1 dòng, cùng file, cùng phiếu).
   Bạn xác nhận cho làm luôn, hoặc để việc sau.

## Soát kế hoạch (agent phụ chỉ đọc)
Bắt 4 nhóm: file ngoài Phạm vi (đã hỏi 1) · luật `lan` làm mất lần chạm của nhân viên → đổi sang lật trên máy chủ · đơn ghi khác voucher khách
thấy + A4 chỉ khoá khi QR → thêm `chot-voucher` khoá mọi cách trả · giỏ nạp, lộ mã, quay_id lạ, chạy đua, nhịp lật, thiếu ca A2/A5/A6. Đã sửa
trong `ke_hoach.md` mục "Sửa sau soát kế hoạch".

## Môi trường
- Kho nông (`git rev-parse --is-shallow-repository` = true): `npm test` đỏ 3 bài (thu_BH2 G1 `bad revision 'cbbb809..HEAD'`, thu_SAOLUUDEM1 B3,
  thu_NDAPI1 A2) vì thiếu lịch sử cũ — không do việc này (chưa đổi code). Lúc làm code sẽ tải đủ lịch sử rồi chạy lại.
- Stop hook đòi commit file chưa theo dõi → commit `viec/QUET-2/*` (đúng bước 3).
