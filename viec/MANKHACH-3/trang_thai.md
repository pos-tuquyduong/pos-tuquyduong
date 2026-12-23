# MANKHACH-3 — trạng thái

## Bước 1 — đối chiếu bản chụp (23.12.2026)
- Nhánh: `viec/MANKHACH-3` · cây sạch · kho nông (`is-shallow-repository` = true) nhưng HEAD = FETCH_HEAD nên không cần tải thêm.
- HEAD `bede01d` · FETCH_HEAD `bede01d` → bằng nhau, không kéo.
- `git log --oneline -3`:
  ```
  bede01d PHIEU: MANKHACH-3 — màn khách mới theo demo bản 4 chủ quán chốt (MK, MK2, MK4 — 22–23.12)
  bc43ad4 Merge pull request #259 from pos-tuquyduong/viec/KHOP-TIEN-1
  3c49102 PHIEU: KHOP-TIEN-1 — chủ quán trả lời C2 C3 C4 đồng ý, C6 KHOP-TIEN-2 (gộp phần đã làm); C1 C5 hỏi lại
  ```
- Có commit `PHIEU: MANKHACH-3` → đi tiếp.

## Bước 2 — đã đọc (code thật, lượt này)
- `server/utils/manKhach.js` (470 dòng): `trangThai` (227–250), `baoGio` (338–359), `dungTuThan` (171–206), `dungCamOn` (254–262), `kiemCaiDat` (416–444), `noiDung` (446–467).
- `server/routes/man-khach.js` (76 dòng) · `client/src/pages/ManKhach/*` · `client/src/pages/CaiDat/ManKhach.jsx` · `viec/MANKHACH-3/demo_ban4.html`.
- Đường quầy báo giỏ: `client/src/pages/BanHang/BanHangMoi.jsx:198-208` (báo giỏ), `:209-219` (hỏi nhịp giữ sống), `client/src/pages/BanHang/tinh.js:306-310` (`thanBaoGio`).
- Điểm dự kiến: máy chủ ĐÃ có — `server/routes/orders.js:1091-1105` (`diem_du_kien` trong `chiTiet` khi `tinhThu`, DIEM-HESO-2); `dungTuThan` gọi `taoDon` với `tinhThu: true`
  (`manKhach.js:176`) nên đọc được, không cần tính gì mới.
- Mã nhận điểm của đơn: `server/routes/hoaDon.js:72-97` (`dungMaNhanDiem` → `ma`, `het_han_luc`, `tien_thua`).

## Câu hỏi
Mình dừng ở bước 2 (chưa viết code) vì hai chỗ dưới cần bạn quyết. Ba câu, mỗi câu có đề xuất — bạn chỉ cần trả lời kiểu "C1 đồng ý, C2 a, C3 đồng ý".

**C1 — Thêm 3 file vào Phạm vi (bắt buộc cho mục 1 "giỏ hiện từ món đầu").**
Lời thường: hôm nay máy quầy KHÔNG gửi giỏ của khách lẻ lên máy chủ, nên màn khách không có gì để hiện — sửa riêng phía máy chủ / màn khách không đủ.
- `client/src/pages/BanHang/tinh.js:307-308` — `thanBaoGio` trả `null` khi khách không có SĐT (`if (qr || !khach?.phone || …) return null`).
- `client/src/pages/BanHang/BanHangMoi.jsx:209` — quầy chỉ "giữ sống" giỏ (hỏi máy chủ mỗi 1,5 giây) khi khách có voucher: `canHoiVc = coManKhach && !!khach && viVoucher.length > 0 && …`;
  máy chủ bỏ giỏ sau 10 giây không nghe quầy (`server/utils/nhipManKhach.js:5` `SONG_GIAY = 10`). Không sửa dòng này thì khách lẻ / khách không voucher thấy giỏ 10 giây rồi màn về rảnh.
- `cong_cu/thu_QUET2b.js:52-56` — bài cũ T13a / T13b khoá đúng hành vi cũ "khách lẻ → không báo giỏ"; phải sửa theo LUAT §6.8 (hành vi bạn đã duyệt đổi).
  Tên file không khớp mẫu `cong_cu/thu_MANKHACH*.js` của Phạm vi.

**Đề xuất:** thêm vào Phạm vi đúng ba dòng:
`client/src/pages/BanHang/tinh.js (chỉ hàm thanBaoGio)` · `client/src/pages/BanHang/BanHangMoi.jsx (chỉ dòng canHoiVc)` · `cong_cu/thu_QUET2b.js (chỉ T13a, T13b)`.
Cách khác không đụng BanHangMoi (máy chủ giữ giỏ lâu hơn 10 giây) mình KHÔNG đề xuất: quầy tắt / mất mạng giữa chừng thì màn khách treo đơn cũ trước mặt khách.

**C2 — QR nhận điểm trên màn cảm ơn: mã 8 số cũng là chìa khoá nhận TIỀN THỪA (tiền + bảo mật).**
Lời thường: mã trên bill khách lẻ dùng để nhận điểm VÀ nhận tiền thừa (đơn tiền mặt làm tròn lên, `server/routes/hoaDon.js:94`). Ai có mã trước là nhận trước.
Việc MANKHACH-2b đã CỐ Ý không đưa mã ra màn khách (`server/utils/manKhach.js:253` "KHÔNG bao giờ mã"; `viec/MANKHACH-2b/ke_hoach.md:48-49` "bỏ `ma`") vì người đứng
sau nhìn màn là dùng được. Phiếu này hiện mã to (QR + chữ số) trong 8 giây cảm ơn — người xếp hàng sau chụp màn là nhận được điểm (và tiền thừa nếu có) trước khách.
- (a) **Đề xuất:** hiện QR + mã như demo, NHƯNG đơn có tiền thừa chờ nhận thì giữ như hôm nay (chỉ "Tiền thừa … — nhập mã trên bill trong App trước …", không mã).
  Đơn không tiền thừa: rủi ro chỉ còn điểm (người khác nhận điểm thay) — bạn chấp nhận như demo.
- (b) Hiện QR + mã với MỌI đơn khách lẻ, kể cả có tiền thừa (đúng y demo, chấp nhận rủi ro mất tiền thừa).
- (c) Bỏ QR trên màn cảm ơn, giữ như hôm nay.

**C3 — Ghi lại sổ quyết định: màn khách được hiện điểm dự kiến + hạng.**
`QUYET_DINH_CHU_QUAN.md:127` (01.11) ghi màn khách "không bao giờ SĐT / số dư / điểm"; phiếu này (bạn chốt qua demo 23.12) hiện "đơn này được khoảng N điểm" + tên hạng.
Luật: lệch thì sổ thắng. **Đề xuất:** bạn xác nhận phiếu mới thắng — được hiện điểm DỰ KIẾN (số máy chủ đã tính sẵn, `orders.js:1091-1099`) và tên hạng cho khách
thành viên, có công tắc tắt; vẫn KHÔNG BAO GIỜ SĐT / số dư. Màn cảm ơn khách thành viên giữ như hôm nay (không thêm dòng "đã cộng N điểm"). Chat ghi lại sổ.

## Phát hiện
- Màn khách hôm nay về rảnh cả với khách CÓ SĐT mà không có voucher (`server/utils/manKhach.js:243` `if (!S || !S.ds.length) return goc;`) — phần này sửa được
  trong Phạm vi, sẽ làm cùng mục 1.
- Không kiểm được các nhánh `viec/*` đang mở (§9.3): người gác chặn `git ls-remote` (GIT-LENH). Chat xếp thứ tự gộp nếu có việc khác đụng `manKhach.js` / `BanHangMoi.jsx`.

## Hướng làm sau khi bạn trả lời (để phiên sau đi tiếp nhanh)
1. Bản mẫu `ban_mau_pos/` (giỏ từ món đầu + cảm ơn QR) + phép `chay_thu.sh` (không giảm số phép).
2. Máy chủ `manKhach.js`: chế độ mới `don` (có món, chưa thu) cho mọi khách; trường `chao` { ten, hang } chỉ khi bật + đã chọn khách; `diem_du_kien` khi bật công tắc;
   `goi_y` (≤ 3 mã món, đọc tên / giá / ảnh / còn bán từ menu lúc vẽ, món tắt / hết tự ẩn); `thong_diep`; cảm ơn khách lẻ thêm `qr_nhan_diem` theo C2.
   Khoá cài đặt mới `man_khach_*` kiểm ở `kiemCaiDat` (> 3 món → từ chối).
3. Màn khách `client/src/pages/ManKhach/` (màn đơn ngang, nền giấy dó + mây, giảm chuyển động) · Cài đặt một cột 5 phần, Lưu ở đáy.
4. Bài thử `cong_cu/thu_MANKHACH3.js` + đột biến VS- / BV- + sửa bài cũ khoá "khách lẻ rảnh tới bước thu".
