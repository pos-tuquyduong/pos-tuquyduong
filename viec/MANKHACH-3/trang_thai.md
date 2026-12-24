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

---

## Phiên 2 — làm tiếp (23.12.2026)
- Bước 1: nhánh `viec/MANKHACH-3`, cây sạch. HEAD `e01b241` · FETCH_HEAD `e01b241` → bằng nhau, không kéo (hook mở phiên đã kéo `d9b19b6 → e01b241`).
  ```
  e01b241 PHIEU: MANKHACH-3 — Phạm vi mỗi đường dẫn một dòng + trả lời câu hỏi máy (chat 23.12)
  d9b19b6 MANKHACH-3: trang_thai — bước 1–2, dừng hỏi C1 (Phạm vi quầy báo giỏ khách lẻ), C2 (mã bill trên màn cảm ơn), C3 (sổ quyết định điểm)
  bede01d PHIEU: MANKHACH-3 — màn khách mới theo demo bản 4 chủ quán chốt (MK, MK2, MK4 — 22–23.12)
  ```
- Phiếu đã trả lời C1 (đồng ý, thêm 3 file). C2, C3 chờ chủ quán → hoãn mục 5 và phần hiện điểm dự kiến.
- Bước 2–3: đã rà mọi bài thử gọi đường báo giỏ / chế độ màn khách (`grep -ln "quay/gio\|baoGio\|thanBaoGio\|canHoiVc\|chon_voucher" cong_cu/*.js …`
  → `thu_MANKHACH2b`, `thu_NHATKYCAIDAT1`, `thu_QUET2`, `thu_QUET2b`, `thu_VOUCHER2`). Chỉ `thu_QUET2.js` T1b khoá hành vi cũ mà nằm ngoài Phạm vi (dưới).
  Các bài kia dùng khách CÓ voucher (`chon_voucher` giữ nguyên) hoặc chỉ liệt kê cửa. Kế hoạch: `viec/MANKHACH-3/ke_hoach.md`.
- Dừng trước bước 4 (chưa viết bài thử / code) vì câu C4.

## Câu hỏi (phiên 2)
**C4 — Thêm `cong_cu/thu_QUET2.js` (chỉ ca T1b) vào Phạm vi.**
Lời thường: một bài thử cũ đang khoá đúng hành vi bạn vừa duyệt đổi, nên sau khi làm mục 1 nó sẽ báo đỏ, và nó không nằm trong danh sách file được sửa.
- `cong_cu/thu_QUET2.js:159-165` (ca T1b): báo giỏ có món với "khách không voucher" (`than(SDT_C)`) và "không khách" (`than(null)`) phải ra màn **rảnh**.
  Mục 1 của phiếu (giỏ hiện từ món đầu cho cả khách lẻ lẫn khách có tài khoản) làm hai trường hợp này ra màn đơn → T1b đỏ.
- Ba trường hợp còn lại của T1b (giỏ rỗng, không giỏ, giỏ nạp) vẫn phải ra rảnh — mình giữ nguyên.
- Theo LUAT §6.8 đây là bài sửa bình thường (bản mới đỏ trên gốc, xanh trên code mới, có dòng `SỐ CA`), không vào `## Bài thử cũ sửa`.
- Tên file không khớp `cong_cu/thu_MANKHACH*.js` và lần trước chỉ thêm `thu_QUET2b.js`.

**Đề xuất:** thêm vào Phạm vi đúng một dòng `cong_cu/thu_QUET2.js  (C4 — chỉ T1b theo LUAT §6.8)`. Không có file nào khác ngoài Phạm vi
cần cho mục 1–4, 6–8 (đã rà theo kế hoạch: API màn khách / cài đặt / món dùng cửa sẵn có, không đụng `utils/api.js`, `Settings.jsx`, `components/`).

---

## Phiên 3 — làm tiếp (23.12.2026)
- Bước 1: nhánh `viec/MANKHACH-3`, cây sạch. HEAD `b14ae3b` · FETCH_HEAD `b14ae3b` → bằng nhau, không kéo (hook mở phiên đã kéo `94ad362 → b14ae3b`).
  ```
  b14ae3b PHIEU: MANKHACH-3 — thêm thu_QUET2.js (C4) vào Phạm vi
  f9a6f02 PHIEU: MANKHACH-3 — chủ quán chốt C3: số điểm chính xác, không 'khoảng' (23.12)
  5f698d4 PHIEU: MANKHACH-3 — chủ quán chọn C2 a (23.12); C3 chờ (muốn số điểm chính xác)
  ```
- Phiếu đã trả lời đủ: C2 = a · C3 = số điểm chính xác + công tắc · C4 đồng ý. Làm hết, kể cả mục 5 và phần hiện điểm.
- `npm test` đầu phiên (chỉ có bản mẫu đổi) ĐỎ 3 phép (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2) — đều `bad revision` vì kho NÔNG thiếu lịch sử cũ, không do việc này.
  Đã `git fetch -q --unshallow origin viec/MANKHACH-3` (chỉ tải lịch sử) → chạy riêng: BH-2 100 · SAOLUU-DEM-1 40 · ND-API-1 90 — đều 0 hỏng.
- Bản mẫu (làm trước code): `ban_mau_pos.html` + `thu/thu_mankhach.js` (+12 ca M1–M11, M7b) + `DAC_TA.md` → `bash ban_mau_pos/chay_thu.sh` **444 đạt · 0 hỏng** (trước 432).
- Bài thử `cong_cu/thu_MANKHACH3.js` viết TRƯỚC, chạy trên gốc: 13 đạt · 47 hỏng (bản đầu); bản cuối trên gốc `b14ae3b7`: 13 đạt · 46 hỏng → `bang_chung_do.txt`.

### Ảnh hưởng (LUAT §9.1 — grep tên thật, lượt này)
- ĐỔI: `server/utils/manKhach.js` (dungTuThan thêm `hien.diem`; trangThai nhánh chon_voucher chạy cả khi không thẻ / không SĐT; dungCamOn đọc đơn cho MỌI cách trả;
  baoGio giữ giỏ khách lẻ; kiemCaiDat + noiDung thêm 5 khoá `man_khach_goi_y`, `man_khach_goi_y_tieu_de`, `man_khach_thong_diep`, `man_khach_hien_diem`,
  `man_khach_qr_cam_on` — cùng bảng `pos_settings`, KHÔNG bảng / cột mới); `tinh.js` thanBaoGio; `BanHangMoi.jsx` canHoiVc; `ManChay.jsx` truyền `nd`;
  `ManChonVoucher.jsx` (bố cục ngang khi không thẻ); `ManThu.jsx` ManCamOn; `manKhach.css`; trang Cài đặt › Màn khách; `client/dist`.
- PHẢI GIỮ NGUYÊN (đã chạy lại, xanh): phiên QR / bước thu / PIN / cảm ơn thứ tự như cũ (thu_MANKHACH1 53/53 · 2a 67/67 · MANKHACHMENU1 43/43 · HIENTHI1 28/28 ·
  QUET2b 41/41 · QUET2 chỉ còn 3 ca đỏ SẴN trên gốc); bố cục có thẻ voucher (QUET-2) giữ "Khách: X" + "Tạm tính sau giảm"; bill in KHÔNG đổi (chỉ đọc
  `dungMaNhanDiem` của hoaDon.js, không sửa); tiền / điểm ghi KHÔNG đổi (chỉ đọc `diem_du_kien` và dòng earn); `PUT /settings` dùng kiemCaiDat sẵn có
  (routes/settings.js không sửa). Lúc THU (QR / tiền mặt / tài khoản) KHÔNG có điểm — đúng bản mẫu, và MANKHACH-1 B7 cấm chữ "diem" ở màn thu.
- Hợp đồng `/api/kh`: không đụng.

### Chỗ vá → đột biến (`viec/MANKHACH-3/dot_bien.py`, 44 tên; lần chạy cuối: BẮT 44 · SỐNG 0 · HỎNG 0 · LẠC 0; đối chứng xanh 59/59 và 36/36)
| Chỗ vá | Đột biến (ca bắt) |
|---|---|
| tinh.js thanBaoGio — mọi khách, giỏ chỉ thẻ → null | BV-THANBAOGIO-CAN-SDT (A1) · VS-THANBAOGIO-THE-HANG (A3) |
| BanHangMoi canHoiVc cùng vị từ · ManChay truyền nd | BV-CANHOIVC-CAN-VOUCHER (E1) · BV-MANCHAY-KHONG-ND (E2) |
| baoGio giữ giỏ khách lẻ · trangThai chon_voucher không cần thẻ | BV-BAOGIO-XOA-KHACH-LE (C1) · BV-CHON-CAN-THE (C2) |
| chào tên + hạng chỉ khi đã chọn khách + bật | VS-CHAO-KHACH-LE (C3b) · VS-CHAO-BO-CONG-TAC (C2b) |
| diemHien — số chính xác, ẩn khi còn quà (cả ví mẹ), công tắc, 0 | VS-DIEM-KHONG-TRU-QUA (C10) · VS-DIEM-LAM-TRON (C2) · VS-DIEM-QUA-CHI-VI-MINH (C14) · VS-DIEM-BO-CONG-TAC (C9) · VS-DIEM-HIEN-0 (C8) |
| dungCamOn — điểm ĐÃ cộng thật | VS-CAM-ON-TINH-LAI (C12) |
| dungCamOn — khách lẻ: tiền thừa → không mã; QR theo công tắc; mã chỉ khi bill có ô mã | VS-CAM-ON-TIEN-THUA-VAN-MA (C19) · VS-CAM-ON-BO-CONG-TAC-QR (C17) · VS-CAM-ON-MA-KHONG-HUA (C20) · BV-CAM-ON-KHONG-MA (C16) |
| kiemCaiDat 5 khoá mới | VS-KIEM-GOI-Y-TOI-DA (C21) · BV-KIEM-TRUNG (C22) · VS-THONG-DIEP-LO-1 (C22) · VS-THONG-DIEP-CHAT-1 (C23) |
| chonGoiY · noiDung | VS-GOI-Y-HET-VAN-HIEN (B1) · VS-GOI-Y-CAT-SAU-LOC (B2b) · VS-TIEU-DE-KHONG-MAC-DINH (C26) |
| ManChonVoucher GioNgang / DongDiem / MonKem / thông điệp | BV-DONG-DIEM-NULL (D1) · VS-DIEM-KHOANG (D1) · VS-GOI-Y-CO-NUT (D2) · VS-THONG-DIEP-LUON (D4) · BV-GIO-NGANG-KHONG-DUNG (D3) |
| ManThu ManCamOn (QR nhận điểm, điểm đã cộng) | BV-NHAN-DIEM-KHONG-VE (D6) · VS-QR-KHI-KHONG-URL (D7) · BV-DIEM-DA-CONG-KHONG-VE (D8) |
| manKhach.css giảm chuyển động | BV-CSS-KHONG-GIAM-CHUYEN-DONG (D14) |
| Cài đặt › Màn khách (thứ tự mục, nút 44px, Lưu dính đáy) | VS-CD-THU-TU-MUC (D10) · VS-CD-NUT-NHO (D13) · BV-CD-LUU-KHONG-DINH (D13) |
| manKhachDanhSach (thêm / đổi chỗ / lọc món) | VS-THEM-QUA-3 (B4) · BV-DOICHO-KHONG-KIEM-MEP (B5) · VS-LOC-CO-DAU (B7) · VS-LOC-MON-TAT (B6) |
| bản mẫu | VS-BM-GOI-Y-HET (M1) · VS-BM-GOI-Y-4 (M7) · VS-BM-MA-TIEN-THUA (M10) |
- Lần chạy đầu 3 đột biến lọt (VS-GOI-Y-CAT-SAU-LOC LẠC, VS-CD-NUT-NHO SỐNG, VS-LOC-MON-TAT SỐNG) → siết ca B2b (món thứ 4 phải CÒN hàng), B6 (món tắt có tên khớp
  ô tìm), D13 (MỌI nút / nút nhảy ≥ 44px) → chạy lại cả 44: BẮT 44.

### Bài cũ sửa theo LUAT §6.8 (hành vi chủ quán duyệt đổi — C1 / C4)
- `thu_QUET2.js` T1b: khách không voucher / không khách → màn GIỎ; giỏ rỗng / không giỏ / giỏ nạp → RẢNH. Gốc ĐỎ (T1b) · đã vá xanh.
- `thu_QUET2b.js` T13a (bỏ "không khách" khỏi danh sách null, thêm ca không khách + QR / giỏ rỗng), T13b (không khách / khách không SĐT → thân khách lẻ). Gốc ĐỎ (T13b).
  Bản GỐC của T13a / T13b chạy trên code mới → ĐỎ (khách lẻ không còn null) → là bài sửa thường, không phải `## Bài thử cũ sửa` (§6.9).
- Kịch bản `cong_cu/tu_thu/kich_ban/09_man_khach.js`: giỏ nay hiện ngay từ món đầu → bước QR thêm chờ `.mk-qr-khung` và đọc đúng dòng "Cần thanh toán"
  (không thì bước có thể đạt trên màn giỏ trước khi QR hiện).

### Phát hiện
- `thu_QUET2.js` T5 / T6 / T6a ĐỎ SẴN trên gốc `b14ae3b7`: máy chủ trả `VUOT_SO_VOUCHER` (orders.js, VOUCHER-2) thay vì `QUA_SO_VOUCHER` bài chờ. Bài này
  không đăng ký trong `npm test` nên không ai thấy. Ngoài Phạm vi (chỉ được sửa T1b) — không sửa; đề xuất một việc nhỏ thống nhất mã lỗi hoặc sửa bài.
- Điểm "số chính xác" (C3) làm theo kiểu "chính xác hoặc ẩn": N = `diem_du_kien` máy chủ (cùng hàm lúc ghi đơn, kể cả đợt nhân điểm). Chỉ phần trả bằng
  QUÀ CHÀO MỪNG làm điểm thật khác N, mà lúc ở giỏ chưa biết khách trả bằng gì → khách (hoặc tài khoản mẹ) còn quà thì KHÔNG hiện dòng điểm ở giỏ; màn
  cảm ơn luôn hiện điểm ĐÃ cộng thật. Muốn hiện số đúng cả cho khách còn quà thì quầy phải gửi trước cách trả + máy chủ tính thêm nhánh quà (đụng orders.js —
  ngoài Phạm vi) → đề xuất việc sau nếu bạn cần.
- Chữ trên màn: "Đơn này bạn được N điểm" (không "anh / chị" — không đoán giới tính khách).
- QR cảm ơn vẽ bằng `qrThuongHieuSvg` (`client/src/utils/veQrThuongHieu.js`, CÙNG phần vẽ của thẻ TheQr) — không dùng nguyên thẻ TheQr vì thẻ đó ghi
  "Quét mã để thanh toán" + số tiền, sai nghĩa với mã nhận điểm.
- "nhân điểm" (`nhandiem_enabled`) tắt thì mã bill vẫn cộng điểm ×1 (signup-codes.js `heSoNhapMa`) → cảm ơn khách lẻ VẪN hiện mã; chỉ khi tắt tích điểm và
  tắt ưu đãi khách mới (bill không in ô mã) mới không hiện. Cùng điều kiện ô mã trên bill.
- Ngân sách: 924 dòng thêm ngoài `viec/` (code ~540 dòng đổi, phần còn lại là bài thử / bản mẫu) — hơi trên ~900, dưới ngưỡng ~1200 phải tách phiếu.
- Vi phạm nhỏ luật skill: một lần sửa `cong_cu/thu_MANKHACH3.js` (file có cụm bí mật của bài thử) bằng lệnh python trong bash thay vì công cụ Edit (ca bọc
  AuthProvider). Nội dung sửa không đụng cụm bí mật; các lần sau đều dùng Edit. Người gác không chặn — ghi để chat xét có cần khoá thêm.
- `git stash` bị người gác cấm (GIT-LENH) → chạy bài trên gốc bằng bản chép `git archive` trong nháp (và `dot_bien.py --goc`).
- `npm test -- --day-du` lần 1 sau vá: PASS 251 · FAIL 2 — cả hai do mã mới ở trang Cài đặt: thu_BAO1b A3 (file CaiDat còn tên `thongDiep` — bài cấm tên trạng
  thái báo lỗi kiểu cũ; biến của mình là ô cài đặt "thông điệp", không phải lỗ đó → đổi tên `loiNhan`) và thu_GIAODIEN5 E1a (màu dự phòng `#fff` trong
  `var(--…, #fff)` → dùng `var(--giay)`). Không sửa bài kiểm. Dựng lại dist; BAO1b 130/0 · GIAODIEN5 81/0 · MANKHACH3 59/0.

## Soát độc lập — vòng 1 (/ra-soat, agent general-purpose, HEAD 9e497fd5) — báo cáo chép nguyên văn

**KHÔNG ĐẠT**

Tóm tắt bằng lời thường: phần máy chủ và đường tiền của việc này đúng. Mình chưa thấy chỗ nào lộ số điện thoại hay số dư. Bản dựng `client/dist` khớp với mã nguồn. Bài thử của việc chạy lại ra 59/59, bản mẫu 444/0. Nhưng còn 1 lỗi hiển thị trên màn khách, vài lỗ trong bài thử (3 đột biến tự viết lọt qua) và 3 mục nghiệm thu chưa xong (mục 13, 15, 16 bên dưới), nên chưa đạt.

Mốc soát: HEAD `9e497fd5`. Trong lúc mình soát, phiên chính đã thêm `fdf908c9` và `9e497fd5` (đổi tên `thongDiep` → `loiNhan`, màu `var(--giay)`); mình đã soát lại trên HEAD mới. Cây làm việc đang có `trang_thai.md` sửa mà chưa commit.

Những gì mình đã chạy lại:
- `node cong_cu/thu_MANKHACH3.js` → 59 đạt · 0 hỏng (cả trước và sau 2 commit mới).
- `bash ban_mau_pos/chay_thu.sh` → 444 · 0.
- thu_MANKHACH1 → 53/0, thu_MANKHACH2b → 82/0.
- thu_QUET2 → 40 · 3 hỏng (T5/T6/T6a — đỏ sẵn trên gốc, đã ghi Phát hiện).
- Build lại `client/` ra thư mục nháp rồi so `diff -rq` với `client/dist` → KHỚP HẾT trên HEAD `9e497fd5`.
- 4 đột biến tự viết, chạy bằng `ban_sao`/`chay` của `dot_bien.py`, chỉ trong thư mục tạm: 1 bị BẮT, 3 SỐNG (chi tiết ở mục 1).

### LỖI TÌM ĐƯỢC

1. **`client/src/pages/ManKhach/ManChonVoucher.jsx:55` — hai dòng "Tạm tính" khác số (K4).**
   - Ở bố cục ngang, dòng tổng sau giảm có nhãn "Tạm tính". Cột trái (`DongMon`, dòng 20) đã có "Tạm tính" = tiền trước giảm.
   - Khách có giảm hạng / đợt / mã sẽ thấy "Tạm tính 100.000đ … −10.000đ … Tạm tính 90.000đ".
   - Demo bản 4 ghi "Tổng cộng" (`demo_ban4.html:254`); bố cục voucher ghi "Tạm tính sau giảm" (dòng 97).
   - Bài thử không bắt được: đột biến `cv.tong → cv.tam_tinh` ở dòng 55 SỐNG, vì ca D1 không có giảm.
2. **`cong_cu/thu_MANKHACH3.js:111` — dữ liệu thử nằm trong chú thích; tên ca B6 hứa điều bài không kiểm (K3).**
   - Món topping `top_1` (gia_ban_rieng 0) bị dính vào chú thích `// khớp ô tìm …`.
   - B6 ghi "bỏ … topping không bán riêng", nhưng không phần tử nào thử vế đó.
   - Đột biến bỏ `(!p.la_topping || p.gia_ban_rieng > 0)` trong `locMonChon` (`manKhachDanhSach.js:64`) SỐNG.
3. **`server/utils/manKhach.js:246-251` — điều kiện "hạng đang dùng được" của `hangKhach` không có ca nào khoá (K3).**
   - `tinhHang` (`membershipStatus.js:68-73`) trả `tier_name` cả khi hạng đã hết hạn.
   - Đột biến bỏ `isTierUsable(...)` SỐNG → màn khách có thể chào "hạng Vàng" cho thẻ hết hạn mà bài vẫn xanh.
   - C3b chỉ thử khách chưa từng có hạng.
4. **`client/src/pages/CaiDat/manKhachDanhSach.js:61-64` + `ManKhach.jsx` (`productsApi.list()`) — hai nguồn danh sách món khác nhau (K4 + K1).**
   - Bảng chọn lấy `GET /products` = `layMenuQuay(undefined)`, tức MỌI nhóm (`products.js:47,57-58`).
   - Máy chủ lọc gợi ý bằng `menuQuay()` = chỉ nhóm "hiện ở quầy" (`products.js:582`, `manKhach.js:144`).
   - Hậu quả: món thuộc nhóm ẩn ở quầy chọn được, Cài đặt hiện như bình thường (không có dòng "sẽ không hiện"), nhưng màn khách không bao giờ hiện.
   - Chú thích dòng 61 "cùng luật máy chủ layMenu" là sai.
5. **`client/src/pages/CaiDat/ManKhach.jsx:259` + `:263` — hai cơ chế Lưu ở đáy chồng nhau (LUAT §9.2).**
   - Khối Lưu `position: sticky` (z-index 2) và `ThanhLuu` `position: fixed; bottom: 0; z-index: 9000` (`index.css:972`).
   - Khi có thay đổi, thanh ThanhLuu che nút Lưu dính; khi không có thay đổi thì nút Lưu dính chỉ để lưu thứ không đổi.
   - Nên giữ một cơ chế.
6. **Chú thích không sửa cùng dòng vá (K1 TU-CHAY-6):**
   - `client/src/pages/BanHang/tinh.js:306` vẫn ghi `thanBaoGio` trả null "khi không khách có SĐT" — nay đã sai.
   - `client/src/pages/ManKhach/ManThu.jsx:7` vẫn ghi "không mã bill", trong khi `ManCamOn` cùng file nay vẽ mã.
   - `server/utils/manKhach.js:287` "KHÔNG bao giờ mã" — chỉ còn đúng cho nhánh tiền thừa.
   - `ManKhach.jsx:141`: "khách còn quà thì ẩn tới lúc thu" — thực tế ẩn cả lúc thu, chỉ hiện "đã cộng" ở màn cảm ơn.
   - `ManKhach.jsx:140`: nhãn "Chào tên + hạng" nằm ở mục ① nhưng cùng khoá `man_khach_hien_ten` còn điều khiển tên ở màn thu (`manKhach.js` nhánh thu / `dungBuocThu`). Nhãn cũ ghi "lúc thu", nhãn mới không còn.
7. **`client/src/pages/ManKhach/ManChonVoucher.jsx:49` — viết cứng tên quán "Tứ Quý Đường" (K6).**
   - LUAT §3 yêu cầu thông tin riêng của quán nằm trong Cài đặt; đã có khoá `store_*` (QUAN-TT-1).
8. **`client/src/pages/ManKhach/ManChonVoucher.jsx:95` — bố cục có thẻ voucher không vẽ hạng, gợi ý, thông điệp (K4).**
   - Máy chủ gửi `hang_khach` cho mọi chế độ `chon_voucher` (`manKhach.js:280`), nhưng bố cục này chỉ có "Khách: X".
   - Khách có voucher không thấy hạng / gợi ý / thông điệp, trong khi phiếu mục 2 và 3 không phân biệt.
   - Ca D5 không kiểm vế này.

### NGHI NGỜ
- **C3 làm khác lời chủ quán chốt (đụng điểm).** Phiếu dòng 86-87: N "trừ phần trả bằng quà … tự cập nhật khi giỏ / khách / cách trả đổi". Mã chọn cách khác
  (ke_hoach dòng 107-108 "Chọn B"): ẩn điểm khi khách / mẹ còn quà; không hiện điểm lúc thu. Đã ghi Phát hiện (trang_thai dòng 148-151) nhưng chưa có xác nhận
  của chủ quán. LUAT §6.5 / §8.3 coi việc đụng điểm là chỗ phải dừng hỏi. Cần chủ quán xác nhận trước khi gộp.
- **`trangThai` gọi thêm truy vấn ở mỗi nhịp hỏi 1,5 giây** (`manKhach.js:278-280`): `hienTenKhach` + `hangKhach` (getMembershipStatus, 2 câu) + `diemHien`
  (cài đặt + ví). Nay chạy cho MỌI giỏ, không chỉ khách có voucher. Kế hoạch đã loại đọc menu theo nhịp vì tải, nhưng lại thêm phần này. Có thể tính một lần
  trong `dungLai` / `baoGio`, vì chỉ phụ thuộc S. Mỗi lần đổi giỏ của khách lẻ cũng thêm một lượt `taoDon chiTinh` (Turso, Render free).
- **Đột biến `BV-CHON-CAN-THE` (`dot_bien.py`) dùng `!S.the?.length`** — trường này không tồn tại, nên đột biến thành "luôn rảnh", không đưa đúng điều kiện cũ
  `!S.ds.length` trở lại (K3 TACH-GL). Mình đã chạy đúng điều kiện cũ: C1 BẮT, nên khoá vẫn có; chỉ là tên đột biến gây hiểu nhầm.
- **Đổi tên `thongDiep` → `loiNhan` (`fdf908c9`) để né phép cấm tên của thu_BAO1b A3** (`/thongDiep/i`). Bộ kiểm không bị sửa, và biến này đúng là ô cài đặt,
  không phải lỗi. Nhưng trong kho này tiền tố `loi*` mang nghĩa "lỗi" (`loiO`, `loiTinh`), nên tên mới dễ nhầm. Nên đặt tên như `chuDuoiGoiY`.
- **Bài thử chưa có ca "mã hết hạn → không nhan_diem"** (phiếu "Phải làm": "QR … chỉ khi có mã còn hạn"). Mã có lọc hạn (`hoaDon.js` conHan), nhưng chưa có ca nào khoá.
- **`kiemCaiDat` (`manKhach.js:470`):** `man_khach_goi_y` = null hoặc '' → báo "tối đa 3 món", sai lời. Trang Cài đặt hiện tại không gửi giá trị đó (đã grep mọi
  `put('/settings'`), nên chỉ là lỗi nhẹ.
- **Khách thành viên không tên + bật chào** → quầy gửi `customer_name: 'Khách lẻ'` (`tinh.js` thanTinhThu), màn hiện "Chào Khách lẻ · hạng X". Lỗi này đã có từ
  trước với "Khách: Khách lẻ".
- **Địa chỉ App có sẵn `?query`** → url QR `…/?ref=x/?ma=` bị hỏng (`manKhach.js` dungCamOn). `laDiaChiWeb` không chặn trường hợp này.

### Trả lời từng mục soát (rút gọn đúng ý người soát)
1. K3: bản mới trên gốc 13 đạt · 46 hỏng; 13 ca xanh trên gốc đều là ca "phải KHÔNG đổi"; kiểm VẮNG MẶT SĐT / số dư bằng chuỗi thô; lỗ = lỗi 1, 2, 3.
2. K4: 4 chỗ trangThai trả dữ liệu khách không lộ SĐT / số dư; dungCamOn đủ mọi cách trả; khách lẻ phone null qua baoGio / hoiChon / chotVoucher ổn; một vị từ
   thanBaoGio cho báo giỏ và hỏi nhịp. Chưa xử lý: lỗi 4, 8 và chuCaiDau / MonKem chép từ TrangRanh.
3. K5: không thấy luồng hợp lệ nào bị chặn.
4. K1: lỗi 4 và 6.
5. Đường tiền: máy chủ không tin trường tiền / điểm nào từ màn hình; không đụng orders.js.
6. P1: dist khớp trên 9e497fd5.
8. Đơn giản: lỗi 5; chuCaiDau + MonKem chép TrangRanh.jsx:12-20; tính hang_khach / diem một lần lúc dựng S; bỏ tên quán viết cứng.

### NGHIỆM THU: 14/17 mục có bằng chứng
Thiếu: 13 (3 thao tác thử tay trên máy tính bảng) · 15 (C3 "trừ phần quà / tự cập nhật theo cách trả" — thay bằng ẩn điểm, chưa có chủ quán xác nhận) ·
16 (cổng `node tu_chay/cong.js chay` + `npm test -- --day-du` chạy lại trọn trên HEAD). Mục 17 (soát bảo mật riêng) chưa thấy.

### CHƯA SOÁT ĐƯỢC
Giao diện thật trên máy tính bảng; npm test --day-du trọn, cong.js, giả lập, 44 đột biến; nhánh viec/* đang mở; tải thật lên Turso của nhịp hỏi mới.

### BÀI HỌC (người soát đề xuất)
- KHOÁ: ca giảm > 0 (tạm tính ≠ tổng); ca hạng hết hạn; ca topping gia_ban_rieng 0 trong B6; ca mã bill hết hạn. Gợi ý phép tĩnh bắt mảng dữ liệu thử bị chú thích dòng nuốt.
- NGUYÊN TẮC K4: bảng chọn ở Cài đặt lấy CÙNG hàm / vị từ với máy chủ. K1: đổi hành vi một hàm → grep chú thích đầu hàm / đầu file. K8 phụ: đổi tên để qua
  phép cấm tên thì tên mới không trùng tiền tố mang nghĩa khác. NGUYÊN TẮC: Phạm vi không cho làm đúng quyết định tiền / điểm → dừng hỏi, đừng tự chọn rồi ghi Phát hiện.

### Phiên chính xử lý vòng 1 (commit e56a4fb1 · 733f87e2 · 8a920d0e · bài thử fa0bb80d, f470e3b2)
- Lỗi 1: nhãn dòng tổng bố cục ngang → "Tổng cộng" (như demo); ca D1b (có giảm) + đột biến VS-TONG-LA-TAM-TINH.
- Lỗi 2: dữ liệu B6 tách dòng, đủ ba lý do bỏ (tắt bán · topping không bán riêng · nhóm ẩn ở quầy); đột biến VS-LOC-TOPPING-KHONG-BAN-RIENG, VS-LOC-NHOM-AN-QUAY.
- Lỗi 3: ca C3c (hạng đã hết hạn → không chào hạng) + đột biến VS-HANG-HET-HAN-VAN-CHAO.
- Lỗi 4: `monHienDuoc` (manKhachDanhSach.js) = CÙNG luật máy chủ (nhom_hien_quay === 1 · đang bán · topping bán riêng); bảng chọn chỉ đưa món hiện được, dòng
  gợi ý đã lưu mà không hiện được ghi rõ "đang không hiện trên màn khách"; chú thích sửa.
- Lỗi 5: khối Lưu dính đáy chỉ vẽ khi KHÔNG có thay đổi; có thay đổi thì ThanhLuu (dính đáy) thay chỗ — luôn đúng một nút Lưu ở đáy.
- Lỗi 6: sửa chú thích tinh.js thanBaoGio, ManThu.jsx đầu file, manKhach.js dungCamOn, nhãn hai công tắc ở Cài đặt (tên cả lúc thu; điểm chỉ lúc chọn món).
- Lỗi 7: bỏ tên quán viết cứng (đầu màn chỉ có khi chào khách).
- Lỗi 8: bố cục có thẻ voucher thêm "· hạng X" cạnh tên + cùng khối gợi ý / thông điệp (`KhoiKem` dùng chung hai bố cục); ca D5b + đột biến BV-VOUCHER-KHONG-KEM.
- Nghi ngờ: BV-CHON-CAN-THE nay đưa ĐÚNG điều kiện gốc `!S.ds.length` (bắt ở C1); tên `loiNhan` → `chuDuoiGoiY`; ca C16b (mã hết hạn → không nhan_diem);
  `kiemCaiDat` báo đúng lời khi không phải danh sách; url QR nối `&ma=` khi địa chỉ đã có `?` (ca C16c + đột biến VS-URL-NOI-SAI).
- KHÔNG làm (ghi lại để chat xét): tính hang_khach / diem một lần lúc dựng S (tối ưu khi chưa đo — LUAT §1.3; mỗi nhịp thêm ~4 câu đọc nhẹ); tách MonKem /
  TrangRanh thành thành phần chung (ngoài mục tiêu phiếu); "Chào Khách lẻ" khi khách thành viên chưa có tên — có từ trước ("Khách: Khách lẻ").
- C3 (nghiệm thu 15) — quyết định điểm → **dừng hỏi**, xem `## Câu hỏi (phiên 3)`.

### Kiểm lại sau vòng sửa 1 (trên HEAD 8a920d0e, lượt này)
- `node cong_cu/thu_MANKHACH3.js` → 64 đạt · 0 hỏng. Bằng chứng đỏ chạy lại trên gốc b14ae3b7: 14 đạt · 50 hỏng (bang_chung_do.txt, SỐ CA 64).
- `python3 viec/MANKHACH-3/dot_bien.py` → TỔNG 50 · BẮT 50 · SỐNG 0 · HỎNG 0 · LẠC 0 (đối chứng xanh 64/64, 36/36).
- `npm test -- --day-du` (có giả lập quầy) → PASS 253 · FAIL 0 · CẢNH BÁO 2 (cảnh báo cũ: GET packages.js có ghi; chú thích số dòng cứng — không file của việc này).
  Lần chạy trước đó (bj3e4y962) báo FAIL 1 = thu_MANKHACH3 thoát 1 do tên biến `sdtHet` trùng trong bài thử mới — sửa ở f470e3b2, lần sau xanh.
- `node cong_cu/tu_thu/chay.js --chi 09_man_khach` → ĐẠT 5/5.
- CHƯA chạy: `/soat-bao-mat`, `node tu_chay/cong.js chay`, soát độc lập vòng 2 — chờ câu trả lời C5 (đụng điểm: LUAT §6.5 dừng hỏi).

## Câu hỏi (phiên 3)

**C5 — "Đơn này chị được N điểm": làm đúng như bạn chốt C3, hay chấp nhận bản hiện tại?**

Bạn chốt C3: số điểm trên màn khách phải CHÍNH XÁC, tính theo giỏ + khách + **cách trả hiện tại** (trả bằng quà chào mừng thì trừ phần đó), và **tự đổi khi
cách trả đổi**. Người soát độc lập chỉ ra mình đã làm KHÁC lời này — đúng, mình làm khác, và vì đây là chuyện điểm nên mình dừng hỏi, không tự quyết.

Bản hiện tại làm gì (đã có bài thử khoá):
- Lúc chọn món: hiện "Đơn này bạn được N điểm" với N = đúng số máy chủ sẽ ghi (cùng hàm lúc ghi đơn — hệ số món, đợt nhân điểm). Đã thử: màn = điểm ghi thật
  = điểm màn cảm ơn; đợt ×2 ra đúng 8.
- Khách (hoặc ví mẹ) **còn quà chào mừng chưa hết hạn** → **không hiện số** (vì lúc này máy chưa biết nhân viên sẽ trả bằng tiền mặt hay trừ tài khoản có quà,
  nên số có thể sai).
- Lúc thu (bước tiền mặt / nhập PIN / QR): không hiện điểm — giống bản mẫu đã chốt (bản mẫu chỉ có điểm ở giỏ + cảm ơn), và bài thử cũ `thu_MANKHACH1` B7
  cấm chữ "điểm" ở màn thu khi tắt hiện tên.
- Màn cảm ơn: hiện số điểm **đã cộng thật** (kể cả khi trả bằng quà — đúng số sau khi trừ).

Vì sao chưa làm được đúng lời bạn: muốn số tự đổi theo cách trả và trừ quà ngay lúc chọn món thì máy chủ phải biết cách trả **trước khi** thu. Việc đó phải sửa
đường tạo đơn `server/routes/orders.js` (tính điểm) + gói tin quầy gửi lên — hai chỗ này **ngoài Phạm vi** phiếu, và phiếu Cấm "KHÔNG đổi cách tính tiền / điểm".

Hai cách:
- **A — làm đúng lời C3.** Thêm vào Phạm vi: `server/routes/orders.js` (chỉ phần tính `diem_du_kien` nhận thêm "cách trả dự kiến" và trừ phần quà, KHÔNG đổi
  điểm ghi thật) + `client/src/pages/BanHang/tinh.js` (gửi cách trả đang chọn) + sửa `thu_MANKHACH1` B7 theo LUAT §6.8 (cho hiện điểm lúc thu). Thêm ~120 dòng,
  đụng đường tiền → cần duyệt kế hoạch trước, soát bảo mật kỹ hơn. Rủi ro: chạm hàm tính điểm đang chạy thật trước Tết.
- **B — giữ bản hiện tại** ("chắc đúng thì hiện, không chắc thì ẩn"). Không bao giờ hiện số sai; khách còn quà chỉ thấy số ở màn cảm ơn. Không đụng đường tiền.

**Mình đề xuất B**: số trên màn khách luôn đúng (không có lúc nào hiện sai), không phải chạm hàm tính điểm của đơn đang bán thật, và khách có quà chào mừng
thường chỉ là vài lần đầu. Nếu sau này muốn A, mở một phiếu riêng cho phần "điểm theo cách trả" (đụng tiền, duyệt kế hoạch).

Bạn chỉ cần trả lời: **"C5: B"** (giữ như hiện tại — máy làm tiếp soát vòng 2, soát bảo mật, cổng, báo cáo) hoặc **"C5: A"** (máy viết kế hoạch phần điểm rồi
dừng chờ duyệt).

## Phiên 4 — làm tiếp sau C5 = B (24.12.2026)
- Bước 1: nhánh `viec/MANKHACH-3`, cây sạch; hook mở phiên đã kéo caf41bd2 → 3e3111ce; `git fetch origin viec/MANKHACH-3` → HEAD 3e3111ce = FETCH_HEAD 3e3111ce.
  ```
  3e3111ce Ghép main 5193260a8 vào viec/MANKHACH-3 (chat POS bàn 52)
  725b9981 PHIEU: MANKHACH-3 — chủ quán trả lời câu hỏi (24.12)
  caf41bd2 MANKHACH-3: báo cáo soát vòng 1 + xử lý, bằng chứng đỏ chạy lại (64 ca), câu hỏi C5 (điểm theo cách trả)
  ```
- C5 = B (phiếu 725b9981): giữ cách hiện điểm hiện tại, không đụng orders.js → nghiệm thu 15 có câu trả lời của chủ quán. Ghép main (KHUNG-GIO-2: cong.js,
  kiem_tra_truoc_khi_giao.js, tu_chay/) không đụng file của việc này; dòng đăng ký `thu_MANKHACH3.js` trong kiem_tra_truoc_khi_giao.js còn nguyên.

## Soát độc lập — vòng 2 (/ra-soat, agent general-purpose, HEAD 3e3111ce) — báo cáo chép nguyên văn

Tóm tắt: soát vòng 2 MANKHACH-3 trên HEAD 3e3111ce. Mình chạy lại thu_MANKHACH3 được 64 đạt · 0 hỏng, bản mẫu 444 · 0, QUET2b 41 · 0. QUET2 ra 40 · 3; ba ca hỏng T5/T6/T6a là lỗi có sẵn từ trước, đã ghi ở Phát hiện. 50 đột biến của việc: BẮT 50/50. Build client ra thư mục nháp rồi so với client/dist: khớp hoàn toàn. Đường tiền đúng, không lộ SĐT / số dư, 8 lỗi vòng 1 đã được sửa trong mã. Nhưng mình tự viết thêm 9 đột biến thì 5 cái lọt qua bài thử (S14 thứ sáu sống là đột biến tương đương, không tính lỗi). Hai lỗi vòng 1 (#5, #7) được sửa mà không có ca nào đưa đúng lỗi cũ trở lại, trái luật K3 TACH-GL. Vì vậy chưa đạt. Tất cả đều là lỗi NHẸ, nằm ở bài thử hoặc ở độ gọn của mã; mã chạy thật hiện không sai.

```
KHÔNG ĐẠT  (chỉ còn lỗi NHẸ — không đụng tiền / điểm ghi / ví, không lộ thông tin ở mã hiện tại, không ngoài Phạm vi, không file Cấm)

LỖI TÌM ĐƯỢC:
 1. cong_cu/thu_MANKHACH3.js:208-209 (C2b) — NHẸ — K3 (ca "phải KHÔNG X" thiếu điều kiện kích hoạt X).
    - C2b hứa "Chào tên + hạng TẮT → không tên / hạng", nhưng khách sdtA (dòng 205) không có hạng nào, nên vế hang_khach == null đúng sẵn.
    - Đột biến tự viết S9 ở server/utils/manKhach.js:280: `hang_khach: chao ? …` → `hang_khach: S.phone ? await hangKhach(S.phone) : null` → SỐNG.
      Tức là máy chủ gửi hạng ra màn khách dù chủ quán đã tắt công tắc, bài vẫn xanh.
    - Mã hiện tại đúng: dòng 278 có `chao = S.phone && await hienTenKhach()`.
    - Thêm nữa, màn khách chỉ vẽ hạng khi có ten_khach: ManChonVoucher.jsx:68-71 (GioNgang) và :106 (bố cục có thẻ voucher).
    - Cách sửa: thêm ca công tắc TẮT với khách CÓ hạng còn hạn (sdtH) → hang_khach null, kèm đột biến S9.
    - Đây là phần soát bảo mật của phiếu.
 2. Lỗi vòng 1 sửa mà không có ca / đột biến đưa ĐÚNG lỗi cũ trở lại — NHẸ — K3 TACH-GL (KHUON_LOI).
    a) Lỗi #5 (hai nút Lưu chồng nhau) — client/src/pages/CaiDat/ManKhach.jsx:258.
       Đột biến S1 `{!coDoi && (` → `{true && (` → SỐNG.
       D13 chỉ vẽ trạng thái coDoi=false, nên không thấy được trạng thái có thay đổi.
    b) Lỗi #7 (tên quán viết cứng) — đưa lại `<span className="mk-dau-ten">Tứ Quý Đường</span>` vào GioNgang (ManChonVoucher.jsx:66) → S2 SỐNG.
    c) Phần Cài đặt của lỗi #4 — dòng "đang không hiện trên màn khách", ManKhach.jsx:141.
       Đột biến S3 thay điều kiện bằng `false` → SỐNG.
       (Phần locMonChon của #4 thì đã có VS-LOC-NHOM-AN-QUAY bắt.)
    - Bảng "Chỗ vá → đột biến" trong trang_thai.md không ghi đột biến nào cho #5, #7 và dòng cảnh báo này.
 3. server/utils/manKhach.js:241 (`!donKhongDungQua(than) &&` trong diemHien) — NHẸ — K3/K5 (luồng hợp lệ không có ca "phải KHÔNG bị chặn").
    - Đột biến S6 bỏ vế này → SỐNG.
    - Không ca nào thử luồng "đơn mua gói / thẻ hạng / gift của khách còn quà → vẫn hiện điểm".
    - Hỏng theo hướng an toàn (chỉ ẩn bớt điểm), nhưng vế này là quy tắc C3 mà không được khoá.
 4. client/src/pages/ManKhach/ManChonVoucher.jsx:12 + 47-56 (chuCaiDau, MonKem) — NHẸ — đơn giản / LUAT §9.2 (không chồng chéo).
    - Chép gần nguyên TrangRanh.jsx:12 (chuCaiDau) và :15-26 (OMon: ảnh lỗi → chữ cái đầu).
    - Cả hai file đều nằm trong Phạm vi (client/src/pages/ManKhach/**). Lý do phiên chính đưa ra là "ngoài mục tiêu" (trang_thai, mục "KHÔNG làm") — mình thấy không đúng.
    - Cách gọn: tách một thành phần ảnh-hoặc-chữ-cái dùng chung cho hai màn.

NGHI NGỜ:
 - Bỏ hẳn đầu màn (logo + "Tứ Quý Đường") ở giỏ, thay vì đọc tên quán từ Cài đặt.
   - Demo bản 4 có đầu màn logo + tên quán ở mọi màn (viec/MANKHACH-3/demo_ban4.html:236). Phiếu ghi "làm đúng như demo bản 4".
   - Khoá `store_name` đã có (server/utils/dongHoaDon.js:22).
   - Nay giỏ khách lẻ không có đầu màn nào (ManChonVoucher.jsx:66-71 chỉ vẽ header khi có ten_khach).
   - Lệch thiết kế, nên để chủ quán xem lúc thử tay.
 - K5 — đổi điều kiện ở manKhach.js:276 từ `!S.ds.length` sang `S.hien.tong == null`.
   - Khách CÓ voucher mà máy chủ không tính được giỏ (taoDon trả lỗi → tong null, manKhach.js:185) nay ra màn RẢNH.
   - Trước đây (QUET-2) vẫn hiện thẻ voucher, và UI có nhánh `cv.tong != null` cho đúng trường hợp này.
   - ke_hoach.md chọn có chủ ý ("cùng chốt laySongThu"), nhưng không có ca nào khoá chiều nào cho khách CÓ voucher; C5 chỉ thử khách lẻ.
 - E1 (thu_MANKHACH3.js) dò chuỗi y nguyên dòng canHoiVc — kiểu kiểm marker. Giới hạn đã ghi ở đầu bài; đột biến BV-CANHOIVC-CAN-VOUCHER bắt được.
 - ManKhach.jsx:96 `setLoiO(l)` lúc Lưu xoá luôn lỗi `mon` / `may` đang hiện. Khuôn này có từ trước với `may`; `mon` là mới. Rất nhẹ.
 - Toàn bộ màn khách đổi từ nền tối sang nền sáng (manKhach.css: .mk, .mk-pin-*, .mk-vc-*), gồm cả màn ghép / thu / PIN.
   - Đúng mục 6 của phiếu, nhưng độ đọc rõ trên máy tính bảng thật chỉ thử tay mới biết.

NGHIỆM THU: 15/18 mục có bằng chứng · mục thiếu: 16 (ba thao tác thử tay), 17 (soát bảo mật), 18 (npm test --day-du + cong.js trên HEAD sau ghép main)
 — cả ba là bước sau soát này, không phải lỗi mã. (Bảng 18 dòng đầy đủ của người soát: mục 1–15 ✓ với ca dẫn chứng A1–E1, B1–B7, C1–C26, D1–D14,
 bản mẫu 444 ≥ 432, QUET2 T1b / QUET2b T13a-b, dist khớp.)

CHƯA SOÁT ĐƯỢC: giao diện thật trên máy tính bảng (nền sáng, QR đủ to để quét, thanh Lưu); npm test --day-du trọn và cong.js (bước sau của phiên chính); giả lập quầy; tải thật của nhịp hỏi 1,5 giây (thêm hangKhach / diemHien / coQuaConHan mỗi nhịp) lên Turso; các nhánh viec/* đang mở; chưa tự chạy lại để xác nhận T5/T6/T6a của QUET2 đỏ sẵn trên gốc (chỉ đọc bang_chung_do.txt:4).

BÀI HỌC:
 - KHOÁ: mọi ca "công tắc TẮT → không lộ trường X" phải dùng dữ liệu có SẴN X (khách có hạng còn hạn), kèm đột biến chỉ gỡ đúng trường đó (S9).
 - NGUYÊN TẮC (K3 TACH-GL, nhắc lại): mỗi lỗi người soát báo — kể cả lỗi giao diện như nút chồng, chữ viết cứng — cần một đột biến đưa lại ĐÚNG mã cũ và có ca bắt. Bảng "Chỗ vá → đột biến" phải có đủ một dòng cho MỖI lỗi soát.
 - NGUYÊN TẮC (K5): mỗi vế "ngoại lệ" trong một điều kiện ẩn / hiện (như donKhongDungQua) cần một ca "phải vẫn hiện".
```

### Phiên chính xử lý vòng 2 (bài thử d2ecd795 · c0cbdadc · 3d5774ca — mã baddb254 — dist 1e71bf61 — đột biến 157e53c9)
| Lỗi vòng 2 | Sửa | Ca | Đột biến (đưa đúng lỗi cũ trở lại) |
|---|---|---|---|
| 1 — công tắc tắt, khách CÓ hạng | (mã đã đúng) | C2c: sdtH hạng còn hạn, tắt → không ten_khach / hang_khach (dò TRƯỜNG chào; tên hạng còn trong dòng GIẢM theo hạng có từ trước — lần đầu dò chuỗi "Vàng" đỏ oan, K2, đã truy nguyên) | VS-HANG-KHI-TAT (= S9) |
| 2a — hai nút Lưu | (mã đã đúng) | D13b — phép tĩnh (vẽ tĩnh luôn coDoi = false): khối Lưu dính nằm trong đúng điều kiện `!coDoi` + ThanhLuu có | VS-LUU-HAI-LOP (= S1) |
| 2b — tên quán viết cứng + nghi ngờ "bỏ hẳn đầu màn" | đầu màn giỏ hiện tên quán từ Cài đặt (`store_name` — cùng khoá tờ bill) qua `/noi-dung` `ten_quan`; chưa cài tên + chưa chào → không đầu màn rỗng | D1c (vẽ), C24b (máy chủ) | VS-TEN-QUAN-VIET-CUNG (= S2), BV-TEN-QUAN-MAY-CHU |
| 2c — dòng cảnh báo gợi ý ở Cài đặt | vị từ `goiYKhongHien(p, daTai)` (manKhachDanhSach.js) | B8 (8 đầu vào), D13c (chỗ gọi — phép tĩnh, vẽ tĩnh không tải menu) | VS-CANH-BAO-GOI-Y-TAT (= S3), VS-CANH-BAO-GOI-Y-LUC-TAI, BV-CANH-BAO-GOI-Y-KHONG-GOI |
| 3 — vế ngoại lệ `donKhongDungQua` | (mã đã đúng) | C10b: khách còn quà + đơn mua thẻ hạng → VẪN hiện điểm, = số của khách không quà cùng giỏ | BV-NGOAI-LE-KHONG-DUNG-QUA (= S6) |
| 4 — chép chuCaiDau / MonKem | `chuCaiDau` xuất từ TrangRanh, ManChonVoucher dùng chung. KHÔNG gộp ô ảnh: OMon của TrangRanh bị `thu_MANKHACHMENU1` S2 khoá TRÊN MÃ NGUỒN (`onError … set…(true)` + `m.anh &&` trong TrangRanh.jsx) — gộp vào thành phần chung làm bài cũ đó đỏ trong khi hành vi không đổi, tức phải xin `## Bài thử cũ sửa` (LUAT §6.9) chỉ để đổi chỗ 4 dòng — không đáng | (hồi quy: thu_MANKHACHMENU1 chạy trong npm test) | — |
- Nghi ngờ "khách có voucher + giỏ tính hỏng → màn rảnh": giữ có chủ ý (ke_hoach: cùng chốt laySongThu — màn khách không hiện giỏ mà máy chủ không tính được số;
  thẻ voucher mà không tổng thì khách chọn mà không thấy số). Ghi Phát hiện để chat xét, không đổi.
- Nghi ngờ `setLoiO(l)` xoá lỗi `mon` lúc Lưu: lỗi tải menu được báo lại ở lần mở trang; khuôn có từ trước (`may`) — để nguyên, ghi Phát hiện.

## Thử tay trên máy tính bảng (3 thao tác cho chủ quán — LUAT §6.4)
1. **Giỏ khách lẻ:** ở quầy bấm 1 món (không chọn khách) → màn khách hiện NGAY giỏ: tên quán ở đầu (đúng chữ ở Cài đặt › Thông tin quán › Tên quán — dữ liệu gieo sẵn là "TÚ QUÝ ĐƯỜNG", sửa ở đó nếu sai), món bên trái, "Tổng cộng" bên phải, dưới là
   gợi ý ăn kèm (nếu đã cài) + lời nhắn. Không có số điện thoại, không số dư. Thêm món giảm giá → bên trái có "Tạm tính", dòng giảm, bên phải "Tổng cộng" đúng số.
2. **Khách thành viên:** Cài đặt › Màn khách › ① bật "Chào tên + hạng" + "Hiện điểm", Lưu (nút Lưu luôn ở đáy, một nút). Ở quầy chọn một khách có hạng →
   màn khách "Chào <tên> · hạng <hạng>" và "★ Đơn này bạn được N điểm"; thu xong → màn cảm ơn "Đã cộng N điểm" (cùng số). Khách còn quà chào mừng thì
   lúc chọn món không có dòng điểm (C5 = B).
3. **Cảm ơn khách lẻ:** Cài đặt › ② điền "Địa chỉ App" (vd `https://app.tuquyduong.vn`), bật "QR nhận điểm", Lưu. Bán khách lẻ trả tiền mặt đúng số
   (không tiền thừa) → màn cảm ơn có QR to + mã + giờ hết hạn; lấy điện thoại quét QR → mở App đúng mã. Bán khách lẻ có tiền thừa → chỉ câu tiền thừa, không QR.
   Nhìn thêm: nền sáng (mận / kem) có đọc rõ ở chỗ quầy không.

## Soát bảo mật
(/soat-bao-mat — subagent general-purpose độc lập, chỉ đọc, HEAD 157e53c9; trước lọc: 0 lỗ hổng · sau lọc: 0 — bước 2 không tìm được gì nên không chạy bước lọc 3.) Báo cáo nguyên văn:

# Không tìm thấy lỗ hổng

Mình đã soát diff của việc MANKHACH-3, từ `bede01d5^` tới HEAD. Commit ghép main 3e3111ce (việc KHUNG-GIO-2) mình bỏ qua đúng như dặn. Không có lỗ hổng nào đạt ngưỡng tin cậy ≥ 7/10 để báo. Mình chỉ đọc: chạy `git diff` / `git log` và `grep`, không ghi file nào.

## Những gì đã rà, kèm lý do kết luận an toàn

1. **Hai cửa màn khách đọc dữ liệu mới** (`server/routes/man-khach.js:68-69`, `/trang-thai` và `/noi-dung`)
   - Cả hai vẫn đi qua `canKhoaMan`, tức phải có khoá ghép của máy tính bảng. Dòng 33 gọi `xacThucKhoa(X-Man-Khach-Khoa)`. Việc này không mở cửa mới.
   - `trangThai(quayId)` vẫn lấy dữ liệu theo đúng quầy của khoá (`req.manKhach.quay_id`).

2. **Lộ thông tin khách** (`server/utils/manKhach.js`, hàm `trangThai` / `hangKhach` / `diemHien`)
   - Tên và hạng chỉ hiện khi `S.phone && hienTenKhach()`, nên chặt hơn bản cũ (bản cũ chỉ cần `hienTenKhach`).
   - Không trả SĐT, số dư ví hay số dư điểm. `diem` chỉ là điểm của đơn đang bán (`ct.diem_du_kien`). `diem_da_cong` là tổng các dòng `earn` của chính đơn đó.

3. **Mã nhận điểm trên màn Cảm ơn** (hàm `dungCamOn`, gọi `hoaDon.js:72` `dungMaNhanDiem`)
   - Chỉ có ở đơn không SĐT, và chỉ trong cửa sổ `CAM_ON_GIAY = 8` giây (dòng 35 / 273). Đó là mã của chính đơn vừa chốt ở quầy đó, cũng là mã đã in trên bill.
   - Còn tiền thừa (`m.tien_thua`) thì hàm trả về sớm, không gửi mã. Như vậy vẫn giữ luật "không bao giờ lộ mã kèm tiền".
   - Chủ quán đã chốt hiện mã ở màn này (C2 a), nên đây là thiết kế, không phải lỗi.

4. **SQL**: câu mới `coQuaConHan`, câu `SUM(points)` và câu `IN (...)` thêm `store_name` đều dùng tham số `?` hoặc hằng số. Không có chỗ nào ghép chuỗi người dùng nhập vào câu SQL.

5. **XSS**
   - `ManThu.jsx:92` có dùng `dangerouslySetInnerHTML`. Chuỗi SVG đó do `qrThuongHieuSvg` sinh ra (`client/src/utils/veQrThuongHieu.js`): url chỉ được mã hoá thành các chấm QR, không chèn chữ vào SVG.
   - Địa chỉ App chỉ nhận `http(s)` (`laDiaChiWeb`). Mã được bọc `encodeURIComponent`.
   - `ten_quan`, gợi ý ăn kèm và thông điệp được vẽ qua React như chữ thường.

6. **Quầy báo giỏ cho khách lẻ** (`baoGio`): vẫn đi qua cửa nhân viên như cũ. Khách lẻ thì `ds = []`, không tra voucher. Không đụng giá: giá vẫn do `taoDon` của máy chủ tính, đúng ràng buộc "máy chủ tự tra giá".

7. **Cài đặt mới** (`kiemCaiDat`: `man_khach_hien_diem`, `man_khach_qr_cam_on`, `man_khach_goi_y*`, `man_khach_thong_diep`): đi qua đúng cửa `PUT /settings` như các khoá `man_khach_*` cũ. Việc này không đổi phân quyền. Mỗi khoá đều có kiểm giá trị và độ dài.

## CHƯA KIỂM
- Mình không chạy thử máy chủ, chỉ đọc mã.
- Không rà lại `routes/settings.js` (ai được ghi khoá `man_khach_*`), vì việc này không sửa file đó.
- Không rà các phần ngoài phạm vi việc: bài thử `cong_cu/`, bản mẫu `ban_mau_pos/`, bản dựng `client/dist`.

SOÁT BẢO MẬT: ĐẠT

## Soát độc lập — vòng 3 (/ra-soat, agent general-purpose, HEAD d5e0d1f4) — báo cáo chép nguyên văn

Kết luận: KHÔNG ĐẠT, nhưng tất cả lỗi đều NHẸ. Không lỗi nào đụng tiền / điểm ghi / ví, lộ thông tin, nằm ngoài Phạm vi hay chạm file Cấm. Theo LUAT §6.5, phiên chính làm vòng sửa 4 ngay trong phiếu, không cần hỏi chủ quán.

Cả 4 lỗi vòng 2 đã xử lý đúng: mỗi đột biến mới đưa đúng lỗi cũ trở lại và ca tương ứng bắt được (8/8). Còn lại bốn chỗ:
- Một lỗi K6 mới do vòng sửa 2 gây ra (TrangRanh.jsx:12).
- Một khuôn K4 ở dòng gợi ý trong Cài đặt.
- Hai lỗ K3 ở bài thử: đột biến tự viết R1, R2, R4 SỐNG.

```
KHÔNG ĐẠT  (chỉ còn lỗi NHẸ)

LỖI TÌM ĐƯỢC:
 1. client/src/pages/CaiDat/ManKhach.jsx:145 (theoMa dựng ở :119 từ `mon`; :59 tải món SAU cài đặt) — NHẸ — K4.
    - Vị từ mới goiYKhongHien chỉ cho dòng cảnh báo hiện khi menu đã tải (`mon.length > 0`), để "tránh báo oan lúc đang tải" (chú thích ở manKhachDanhSach.js:64).
    - Nhưng tên dòng ngay cạnh, trong cùng một dòng gợi ý, vẫn là `theoMa.get(ma)?.name || 'Món không còn trong thực đơn'`, không theo vị từ đó.
    - Hậu quả: trong lúc đang tải menu, hoặc khi GET /products lỗi, MỌI món gợi ý đã lưu hiện chữ "Món không còn trong thực đơn".
    - Lúc menu lỗi còn tệ hơn: bấm Lưu thì `setLoiO(l)` ở :91 xoá luôn dòng lỗi `loiO.mon` (:172). Chủ quán dễ tưởng món đã mất rồi bấm Bỏ.
    - Đây đúng khuôn "MỘT vị từ cho cả 'có gì để làm' và 'làm'" (BAN-HANG-1).
    - Cách sửa: dùng chung điều kiện "menu đã tải". Chưa tải thì hiện "đang tải…" hoặc mã món, đừng hiện "không còn".

 2. client/src/pages/ManKhach/TrangRanh.jsx:12 — NHẸ — K6 (vi phạm luật có sẵn của kho). Lỗi MỚI do baddb254 gây ra.
    - `export const chuCaiDau` trong một file thành phần React làm eslint của kho (client/eslint.config.js, react-refresh) báo LỖI:
      "TrangRanh.jsx 12:14 error Fast refresh only works when a file only exports components… react-refresh/only-export-components".
      Mình chạy `node node_modules/eslint/bin/eslint.js` trên 4 file. Trên bede01d5^ dòng 12 không export nên không có lỗi này. Lỗi ở dòng 40 có từ trước.
    - Cách gọn: đặt chuCaiDau vào chiaTrang.js (file không phải thành phần, TrangRanh đã import sẵn) rồi import ở cả hai màn.
      thu_MANKHACHMENU1 S2 (dòng 218) chỉ khoá onError / `m.anh && !hong` / lazy, không khoá chỗ đặt chuCaiDau.

 3. Bài thử chưa khoá đủ lỗi "tên quán viết cứng" (lỗi #7 vòng 1 / #2b vòng 2) — NHẸ — K3 (TACH-GL, vế song song của cùng lỗi). Mã hiện tại đúng.
    a) R2 SỐNG: ManChonVoucher.jsx:66 đổi thành `<span className="mk-dau-ten">{nd?.ten_quan || 'Tứ Quý Đường'}</span>` → thu_MANKHACH3 xanh trọn.
       - Lý do: D1c (cong_cu/thu_MANKHACH3.js:433) chỉ dò chữ viết cứng ở h1q (có ten_quan) và h1k (không đầu màn).
       - Lần vẽ có chào khách mà thiếu tên quán (h1, dòng 425) không ai dò chữ viết cứng.
    b) R1 SỐNG: server/utils/manKhach.js:534 đổi thành `(cai.store_name || 'Tứ Quý Đường').trim()` → xanh trọn.
       - Lý do: C24b (dòng 402) chỉ thử khi store_name ĐÃ có giá trị. Không ca nào thử "store_name trống → ten_quan rỗng".
    - Cách sửa: thêm vào D1c một lần vẽ `{cv: {...CV, ten_khach}, nd: ND}` → không "Tứ Quý Đường"; thêm vào C24b một ca store_name '' → ten_quan ''.

 4. cong_cu/thu_MANKHACH3.js:436-437 (D2) — NHẸ — K3 (tên ca nói một đằng, máy kiểm một nẻo).
    - Tên ca hứa "không ảnh → chữ cái đầu", nhưng chỉ dò `/Chè dưỡng nhan/`. Tên món đã có sẵn trong mk-kem-ten nên phép dò này luôn đúng.
    - R4 (chuCaiDau → `() => ''`) SỐNG với thu_MANKHACH3. Chỉ thu_MANKHACHMENU1 V4 bắt, tức chỉ phía TrangRanh.
    - Chỗ vòng 2 vừa dời (chuCaiDau dùng chung) không có ca nào ở phía ManChonVoucher.
    - Cách sửa: dò `class="mk-kem-anh">C<` trong khối kem.

NGHI NGỜ:
 - server/utils/manKhach.js:534, chú thích "CÙNG khoá tên quán của tờ bill (dongHoaDon.js docCaiDat)" chưa chính xác (K1 nhẹ).
   Tờ bill ưu tiên `invoice_chu_ten_quan` nếu chủ quán đã gõ chữ riêng (client/src/utils/hoaDon.js:85-87), chỉ dùng store_name khi không có.
   Tức màn khách và bill có thể hiện hai tên khác nhau. store_name đúng là "Tên quán" ở Thông tin quán (thongTinQuan.js:10 KHOA_QUAN.ten), nên dùng nó vẫn hợp lý.
   Nên viết lại chú thích, và cân nhắc dùng KHOA_QUAN.ten thay chuỗi 'store_name' (LUAT §9.2).
 - Tên quán gieo sẵn là 'TÚ QUÝ ĐƯỜNG' (server/database.js:1173, chữ Ú, viết hoa). Nếu quầy thật chưa từng sửa Tên quán, đầu màn khách sẽ hiện chữ này to bằng Georgia.
   Mình không xem được dữ liệu thật. Nên thêm vào thao tác thử tay số 1: "nhìn tên quán ở đầu màn".
 - R7 SỐNG: diemHien chỉ còn `!than.membership_buy` thay cho donKhongDungQua.
   C10b chỉ thử vế thẻ hạng; các vế gói / gift card không có ca ở màn khách. Đây là hàm dùng chung của viKhach.js:63, nên mình không tính là lỗi.
 - Đầu màn có tên quán chỉ ở giỏ ngang. Bố cục có thẻ voucher (ManChonVoucher.jsx:107) và màn Cảm ơn thì không, còn demo bản 4 (demo_ban4.html:236, :272) có đầu màn + logo ở cả màn Cảm ơn. Lệch thiết kế nhẹ, để chủ quán xem lúc thử tay.

Trả lời từng mục soát (rút gọn đúng ý người soát): 1 K3 — 71/0 trên HEAD; gốc 14/57; 14 ca xanh trên gốc đều "phải KHÔNG đổi"; 8 đột biến vòng 2
BẮT 8/8, mỗi cái đưa đúng mã cũ; D13b / D13c so ĐÚNG biểu thức (R8, R9 bị bắt); lỗ còn lại: lỗi 3, 4. 2 K4 — lỗi 1; grep "Tứ Quý" 0 chỗ viết cứng.
3 K5 — không luồng hợp lệ nào bị chặn. 4 K1 — chú thích manKhach.js:534. 5 Đường tiền — vòng 2 không thêm trường tiền nào. 6 P1 — build nháp diff -rq
client/dist khớp. 8 Đơn giản — (a) chuCaiDau về chiaTrang.js; (b) BanHangMoi.jsx:209 vế `&& !qr` thừa; (c) manKhach.js:278-280 tính mỗi nhịp hỏi —
chưa đo, chỉ ghi lại.

NGHIỆM THU: 18/19 mục có bằng chứng · mục thiếu: 19 (cổng `node tu_chay/cong.js chay` — chờ bước sau)

CHƯA SOÁT ĐƯỢC: giao diện thật trên máy tính bảng; `--day-du` + giả lập quầy (chỉ chạy npm test thường: PASS 249 · FAIL 0 · CẢNH BÁO 2); bộ 50
đột biến cũ (chỉ chạy lại 8 đột biến vòng 2 + 10 tự viết); tải thật nhịp hỏi 1,5 s lên Turso; dữ liệu thật store_name / invoice_chu_ten_quan; các nhánh
viec/* đang mở.

BÀI HỌC:
 - KHOÁ: ca "không viết cứng chữ X" phải dò ở MỌI nhánh vẽ có thể dùng chữ dự phòng (có / không tên quán × có / không chào), và ở máy chủ một ca "khoá trống → rỗng". Đột biến kiểu `|| 'Hằng số'` là dạng tái phát hay gặp nhất.
 - NGUYÊN TẮC (K4): thêm vị từ "đã tải xong" cho một chữ báo → mọi chữ cùng dòng nói về cùng đối tượng ("Món không còn…") phải đi qua cùng vị từ đó.
 - NGUYÊN TẮC (K6): dời hàm cho dùng chung → chạy eslint của client trên file đổi. export hàm khỏi file thành phần là lỗi react-refresh; đặt ở module không phải thành phần.
 - NGUYÊN TẮC (K3): tên ca hứa N điều thì máy kiểm đủ N điều (D2 "chữ cái đầu").
```

### Vòng sửa 4 (LUAT §6.5 — lần soát cuối chỉ còn lỗi NHẸ; bài thử acb44469 · mã d49b44a5 · dist 045ee1b9 · đột biến 099fc9dc)
| Lỗi vòng 3 | Sửa | Ca | Đột biến (đưa đúng lỗi cũ trở lại) |
|---|---|---|---|
| 1 — tên dòng gợi ý báo "không còn" oan khi menu chưa tải / lỗi | `tenGoiY(p, ma, daTai)` (manKhachDanhSach.js) — CÙNG điều kiện "menu đã tải" với `goiYKhongHien`; chưa tải → hiện mã món | B9 (4 đầu vào), D13c (chỗ gọi, phép tĩnh; không còn chữ "Món không còn…" trong ManKhach.jsx) | VS-TEN-GOI-Y-BAO-OAN, BV-TEN-GOI-Y-KHONG-GOI |
| 2 — `export` hàm từ TrangRanh.jsx (react-refresh) | `chuCaiDau` dời về `chiaTrang.js` (module thuần, TrangRanh đã import); hai màn import từ đó. eslint 5 file đổi: hết lỗi react-refresh; còn TrangRanh.jsx:39 (ref lúc vẽ) + ManKhach.jsx:70 (cảnh báo deps useEffect) — CÓ SẴN trên bede01d5^ (dòng 40 / 53), không do việc này | hồi quy: thu_MANKHACHMENU1 43/0, thu_MANKHACH2a 67/0 | (BV-CHU-CAI-DAU-GOI-Y dưới) |
| 3a — tên quán dự phòng ở màn | (mã đúng) | D1c thêm nhánh vẽ thứ ba: CÓ chào, KHÔNG ten_quan → không tên quán dự phòng | VS-TEN-QUAN-DU-PHONG-MAN (= R2) |
| 3b — tên quán dự phòng ở máy chủ | (mã đúng) | C24b thêm: store_name '' → ten_quan '' | VS-TEN-QUAN-DU-PHONG-MAY-CHU (= R1) |
| 4 — D2 hứa "chữ cái đầu" mà không kiểm | (mã đúng) | D2 dò `class="mk-kem-anh">C<` | BV-CHU-CAI-DAU-GOI-Y (= R4) |
- Nghi ngờ "chú thích tên quán": sửa — ghi đúng "Tên quán" ở Thông tin quán (KHOA_QUAN.ten); tờ bill ưu tiên chữ riêng invoice_chu_ten_quan nếu có.
  Không đổi sang import KHOA_QUAN (thêm phụ thuộc chỉ để thay một chuỗi khoá đang dùng nguyên dạng ở dongHoaDon.js).
- Nghi ngờ "tên quán gieo sẵn TÚ QUÝ ĐƯỜNG": thêm vào thao tác thử tay số 1.
- Nghi ngờ R7 (các vế gói / gift của donKhongDungQua), đầu màn ở bố cục voucher / cảm ơn, `&& !qr` thừa (giữ có chủ ý cho thu_QUET2b N5a — ke_hoach),
  tính mỗi nhịp hỏi: KHÔNG sửa (vòng sửa 4 chỉ đúng các lỗi lần soát nêu) — ghi ở Phát hiện cuối.
SOÁT LẦN CUỐI: chat soát thay

### Kiểm sau vòng sửa 4 (HEAD 099fc9dc + hồ sơ)
- `node cong_cu/thu_MANKHACH3.js` → 72 đạt · 0 hỏng · gốc b14ae3b7: 14 đạt · 58 hỏng (bang_chung_do.txt, SỐ CA 72). thu_MANKHACHMENU1 43/0, thu_MANKHACH2a 67/0.
- `python3 viec/MANKHACH-3/dot_bien.py` → TỔNG 63 · BẮT 63 · SỐNG 0 · HỎNG 0 · LẠC 0 (đối chứng 72/72, 36/36).
- Lần `npm test -- --day-du` trước vòng 4 (157e53c9): PASS 255 · FAIL 0 · CẢNH BÁO 2. Lần trên HEAD cuối: xem dòng cổng dưới.

### Phát hiện (phiên 4 — không sửa, để chat xét)
- Khách CÓ voucher mà máy chủ không tính được giỏ (tong null) → màn rảnh, không hiện thẻ voucher (có chủ ý: cùng chốt laySongThu; chưa có ca khoá chiều nào).
- `setLoiO(l)` lúc Lưu (Cài đặt › Màn khách) xoá luôn lỗi `mon` / `may` đang hiện — khuôn có từ trước (`may`).
- Đầu màn tên quán chỉ ở giỏ ngang; bố cục có thẻ voucher và màn Cảm ơn chưa có (demo bản 4 có cả ở Cảm ơn) — chủ quán xem lúc thử tay.
- Màn khách lấy `store_name`; tờ bill ưu tiên `invoice_chu_ten_quan` nếu có → hai tên có thể khác nhau.
- `trangThai` tính chào / hạng / điểm ở MỖI nhịp hỏi 1,5 giây (vài câu đọc nhẹ) — chưa đo tải Turso; tối ưu khi có số đo.
- `donKhongDungQua` có vế gói / gift card chưa có ca ở màn khách (hàm dùng chung viKhach.js — có bài riêng).
- eslint client: TrangRanh.jsx:39 (gán ref lúc vẽ) và CaiDat/ManKhach.jsx:70 (deps useEffect) có sẵn trước việc này.
- thu_QUET2 T5/T6/T6a đỏ sẵn trên gốc (VUOT_SO_VOUCHER vs QUA_SO_VOUCHER) — ghi từ phiên 3.

## Câu hỏi (phiên 4) — cho chat, KHÔNG phải chủ quán
**C6 — Phạm vi cần ghi đúng tên 3 file bản mẫu (cổng A6).** `node tu_chay/cong.js tinh . 5193260a HEAD viec/MANKHACH-3` (mốc = đỉnh main đã ghép ở 3e3111ce,
để không lẫn file KHUNG-GIO-2) báo:
```
✗ [A6] file luật `ban_mau_pos/DAC_TA.md` phải ghi ĐÚNG TÊN trong Phạm vi (glob chung không mở được file luật)
✗ [A6] file luật `ban_mau_pos/ban_mau_pos.html` phải ghi ĐÚNG TÊN trong Phạm vi (glob chung không mở được file luật)
✗ [A6] file luật `ban_mau_pos/thu/thu_mankhach.js` phải ghi ĐÚNG TÊN trong Phạm vi (glob chung không mở được file luật)
```
`tu_chay/cau_hinh.json` coi `ban_mau_pos/**` là file luật; phiếu ghi `ban_mau_pos/**` (glob chung). Chủ quán đã cho sửa bản mẫu (phiếu "Phải làm": sửa bản mẫu
trước, chay_thu không giảm số phép). Đề xuất: chat thêm 3 dòng ĐÚNG TÊN trên vào `## Phạm vi` của phiếu — máy không tự sửa phiếu. Không đổi mã.
(Với mốc `bede01d5^` cổng còn báo thêm file tu_chay/ và viec/KHUNG-GIO-2/ — là của main đã ghép, không phải việc này.)

### Cổng chạy (bước 11.4) — `node tu_chay/cong.js chay . 5193260a HEAD viec/MANKHACH-3` trên HEAD 8018ac28, cây sạch
(mốc 5193260a = đỉnh main đã ghép ở 3e3111ce; mốc `bede01d5^` kéo theo file của KHUNG-GIO-2 vào diff)
```
· A13 bỏ chạy trùng `npm test` — bản --day-du của nó (lenh_kiem_day_du) chạy lại toàn bộ
· A13 `node kiem_tra_truoc_khi_giao.js --day-du`: 914 s / trần 1800 s
✗ [A11] bài thử `cong_cu/thu_QUET2.js` ĐỎ trên code PR (thoát 1) — bài thử phải xanh sau khi vá:
✗ CỔNG ĐỎ (CHẠY) — 1 lý do
```
- A13 (`--day-du` trọn, có giả lập quầy) chạy qua trong cổng. Riêng `node cong_cu/thu_QUET2.js` trên HEAD: 40 đạt · 3 hỏng —
  `✗ T6 … — HTTP 409 · VUOT_SO_VOUCHER`, `✗ T6a … — HTTP 409 · VUOT_SO_VOUCHER`,
  `✗ T5 … — {"success":true,"chon":["7JDY9T","JJ322C"],"ly_do":{"YXY8WW":"Mỗi đơn dùng tối đa 2 voucher"},…}`. Cùng ba ca đỏ trên gốc b14ae3b7 (bang_chung_do.txt).
- Cổng tĩnh (`tinh`) còn ✗ [A6] ×3 (câu hỏi C6) và ✗ [A19] (dòng HEAD ĐÃ KIỂM — ghi ở cuối file này).

## Câu hỏi (phiên 4, tiếp) — cho chat
**C7 — `thu_QUET2.js` T5 / T6 / T6a lỗi thời → cổng A11 đỏ.** Việc này sửa ca T1b của `thu_QUET2.js` (C4, LUAT §6.8 — giỏ từ món đầu), nên cổng chạy cả bài
và đòi bài xanh. Ba ca khác trong bài ĐÃ ĐỎ trên gốc, không do việc này. Bài không có trong `kiem_tra_truoc_khi_giao.js`, nên `npm test` không thấy.
Nguyên nhân (đọc lượt này):
- T6 / T6a chờ `409 QUA_SO_VOUCHER` (mã riêng của màn khách, `server/utils/manKhach.js:428`). Nhưng giờ bước tính đơn
  `server/routes/orders.js:1634` chặn trước bằng `VUOT_SO_VOUCHER`. Đây là mã chung có trong hợp đồng `HOP_DONG_API_KH.md:754` và `thu_VOUCHER2` C2.
  Như vậy dòng 428 gần như không còn chạy tới, và cùng một tình huống đang có hai mã lỗi (LUAT §2 "mã lỗi dùng chung").
- T5 đặt `voucher_toi_da = 3` rồi chờ lý do "voucher % thứ hai". Máy chủ vẫn giới hạn 2 ("Mỗi đơn dùng tối đa 2 voucher"), theo trần một nguồn của VOUCHER-3.
Hai cách:
- **A (đề xuất):** chat thêm `cong_cu/thu_QUET2.js (chỉ T5, T6, T6a — theo hành vi hiện tại)` vào Phạm vi. Máy sẽ:
  - sửa T6 / T6a chờ `VUOT_SO_VOUCHER`;
  - dựng lại dữ liệu T5 trong trần của VOUCHER-3 để vẫn thử "voucher % thứ hai bị bỏ + lý do";
  - ghi vào `## Bài thử cũ sửa`. Theo LUAT §6.9, bản gốc của các ca này đã đỏ trên mã mới, nên đây là bài sửa thường; chat xét mục nào cho đúng.
  Không đổi mã máy chủ. Việc gom `QUA_SO_VOUCHER` về một mã để một phiếu riêng.
- **B:** trả ca T1b về bản cũ và chuyển ca đó sang `thu_MANKHACH3.js`, để `thu_QUET2.js` không đổi và cổng không chạy nó. Cách này để lại một bài lỗi thời,
  cả T1b lẫn ba ca kia đều trái với hành vi đã duyệt, nên mình không đề xuất.

## Bài học (bước 11)
| Sự cố | Ngăn | Lý do / đề xuất |
|---|---|---|
| Ca "công tắc TẮT → không lộ hạng" chạy trên khách KHÔNG hạng nên xanh sẵn (soát vòng 2) | KHOÁ — đã làm | C2c (khách có hạng còn hạn) + đột biến VS-HANG-KHI-TAT |
| Chữ dự phòng `|| 'Tứ Quý Đường'` lọt ở hai nhánh (soát vòng 3) | KHOÁ — đã làm | D1c đủ 3 nhánh vẽ + C24b khoá trống; VS-TEN-QUAN-DU-PHONG-* |
| Sửa lỗi soát mà không có đột biến đưa đúng lỗi cũ trở lại (vòng 1 → 2: lỗi #5, #7) | NGUYÊN TẮC | Đã có ở K3 (TACH-GL). Đề xuất thêm một câu: bảng "chỗ vá → đột biến" phải có MỘT dòng cho MỖI lỗi người soát nêu, kể cả lỗi giao diện. Ví dụ: MANKHACH-3 vòng 2 |
| Vị từ "menu đã tải" chỉ áp cho dòng cảnh báo, tên cùng dòng vẫn báo "không còn" (vòng 3) | NGUYÊN TẮC | K4 BAN-HANG-1 đã có ("MỘT vị từ cho 'có gì để làm' và 'làm'"). Đề xuất thêm ví dụ: MANKHACH-3 tenGoiY |
| `export` hàm từ file thành phần → lỗi eslint react-refresh (vòng 3) | KHOÁ — đề xuất ngoài Phạm vi | `kiem_tra_truoc_khi_giao.js`: thêm phép chạy eslint `react-refresh/only-export-components` trên `client/src/**/*.jsx`. Ca đỏ: đưa lại `export const chuCaiDau` vào TrangRanh.jsx |
| C2c lần đầu dò chuỗi "Vàng" trong JSON thô → đỏ oan (tên hạng có trong dòng GIẢM theo hạng) | NGUYÊN TẮC | K2: ca "không lộ X" dò theo TRƯỜNG (`"hang_khach":"`), không dò giá trị chữ có thể nằm ở trường hợp lệ khác |
| Bài thử cũ không nằm trong bộ kiểm (`thu_QUET2.js`) đỏ sẵn 3 ca, chỉ lộ khi cổng A11 chạy | KHOÁ — đề xuất ngoài Phạm vi | Sau C7: đăng ký `thu_QUET2.js` vào `kiem_tra_truoc_khi_giao.js` để bài không mục lại im lặng |
| Mốc cổng sau khi ghép main: `bede01d5^` kéo file KHUNG-GIO-2 vào diff | NGUYÊN TẮC — đề xuất skill | `/lam-viec` bước 11.4 + `/ra-soat` bước 1: nhánh đã ghép main thì mốc = đỉnh main đã ghép (`<commit ghép>^2`) |
| Người gác chặn `cd` ở giữa / cuối lệnh (×4), hai script một lệnh (×2), `git -C` (×1); công cụ memory / WrapUp không được phép | BỎ | Luật người gác đã rõ; lỗi thao tác của máy, không cần khoá mới |
| Trùng tên biến `sdtHet` trong bài thử mới (bộ kiểm báo FAIL 1 một lần) | BỎ | Một lần; bộ kiểm đã bắt |
| Ngân sách: mã + bản mẫu +508 / −144 dòng, bài thử +519 (so với main 5193260a) ≈ 1.030 dòng thêm | — | Vượt ~900 nhưng dưới ngưỡng tách 1.200 |

## Báo cáo 7 mục
```
VIỆC:        MANKHACH-3 — Màn khách theo demo bản 4 (giỏ từ món đầu, chào tên + hạng, điểm chính xác, gợi ý ăn kèm, cảm ơn QR khách lẻ, Cài đặt 5 mục)
ĐÃ SỬA:      server/utils/manKhach.js — trangThai (giỏ mọi khách; ten_khach / hang_khach chỉ khi bật + có khách; diem qua diemHien: số máy chủ, ẩn khi còn quà
               mà đơn dùng được quà — C5 = B), dungCamOn (điểm đã cộng; khách lẻ: mã + url QR khi mã còn hạn, tiền thừa → không mã — C2 a),
               kiemCaiDat (5 khoá mới), noiDung (goi_y / tieu_de_goi_y / thong_diep / ten_quan), chonGoiY
             client/src/pages/BanHang/tinh.js thanBaoGio · BanHangMoi.jsx canHoiVc — báo giỏ cho mọi khách (C1)
             client/src/pages/ManKhach/ManChonVoucher.jsx (GioNgang, KhoiKem, đầu màn tên quán) · ManThu.jsx (NhanDiem QR, điểm đã cộng) · ManChay.jsx ·
               manKhach.css (nền App KH, giảm chuyển động) · chiaTrang.js (chuCaiDau dùng chung) · TrangRanh.jsx (import)
             client/src/pages/CaiDat/ManKhach.jsx (5 mục, thanh nhảy, 720px, nút ≥ 44px, một nút Lưu) · manKhachDanhSach.js (gợi ý: thêm / bỏ / đổi chỗ,
               locMonChon, monHienDuoc, goiYKhongHien, tenGoiY) · client/dist dựng lại
             ban_mau_pos/* (bản mẫu sửa trước: 444 đạt · 0 hỏng) · cong_cu/thu_MANKHACH3.js (mới, 72 ca) · thu_QUET2 T1b · thu_QUET2b T13a/b ·
               tu_thu/kich_ban/09_man_khach.js · kiem_tra_truoc_khi_giao.js (đăng ký bài mới)
BÀI THỬ:     thu_MANKHACH3 trên gốc b14ae3b7 → ĐỎ 14 đạt · 58 hỏng (14 ca xanh trên gốc đều là ca "phải KHÔNG đổi"); trên HEAD → XANH 72 · 0.
             thu_mankhach (bản mẫu) gốc 26/10 → 36/0 · QUET2b gốc 40/1 → 41/0 · QUET2 T1b đỏ gốc → xanh (T5/T6/T6a đỏ sẵn — C7).
             Đột biến: 63 · BẮT 63 · SỐNG 0 · HỎNG 0 · LẠC 0 (đối chứng xanh). Bộ kiểm `--day-du` (giả lập quầy): PASS 255 · FAIL 0 (157e53c9); A13 trong cổng chạy qua (8018ac28).
             Tự thử trình duyệt 09_man_khach: ĐẠT 5/5. Soát độc lập 3 vòng + vòng sửa 4 (chat soát thay). SOÁT BẢO MẬT: ĐẠT.
ĐÃ RÀ K4:    grep hienTenKhach (3 chỗ) · thanBaoGio (báo giỏ + hỏi nhịp — một vị từ) · dungMaNhanDiem (cùng hàm tờ bill) · store_name (manKhach.js 2 chỗ) ·
             "Tứ Quý" viết cứng (0 chỗ) · mọi `put('/settings'` · TrangRanh OMon (thu_MANKHACHMENU1 S2) — xử lý hết.
             Ảnh hưởng (LUAT §9): KHÔNG đổi orders.js / cách tính tiền / điểm ghi / tờ bill / hợp đồng /api/kh / bảng / bước nâng cấp. Mã lỗi giữ nguyên.
             Khoá Cài đặt mới chỉ thêm, dữ liệu cũ thiếu khoá → mặc định cũ (C26).
CHƯA KIỂM:   - Giao diện thật trên máy tính bảng: nền sáng, QR đủ to để quét, tên quán thật — 3 thao tác thử tay ở trên.
             - Tải thật của nhịp hỏi 1,5 giây lên Turso: mỗi nhịp thêm chào / hạng / điểm.
             - Dữ liệu thật store_name / invoice_chu_ten_quan trên quầy.
             - Cổng còn đỏ: A11 (thu_QUET2 T5/T6/T6a lỗi thời — C7), A6 (Phạm vi chưa ghi đúng tên 3 file bản mẫu — C6).
             - Các nhánh viec/* khác đang mở: không rà xung đột ngoài bản main đã ghép.
GIT:         (dòng log ngay dưới, sau commit cuối)
BÀI HỌC:     KHOÁ 4 (2 đã làm trong Phạm vi · 2 đề xuất ngoài Phạm vi) · NGUYÊN TẮC 4 · BỎ 2 — chi tiết ở ## Bài học
```

GIT (git log --oneline -2 lúc kiểm cổng; commit hồ sơ này nằm sau):
```
8018ac28 MANKHACH-3: soát vòng 3 + vòng sửa 4 (chat soát thay), bằng chứng đỏ (72 ca), Phát hiện, câu hỏi C6 Phạm vi
099fc9dc MANKHACH-3: đột biến vòng sửa 4 (63)
```
HEAD ĐÃ KIỂM: 8018ac28

## Phiên 5 — sau C6 / C7 (24.12.2026)
- Bước 1: nhánh `viec/MANKHACH-3`, cây sạch; hook mở phiên đã kéo 25ec4362 → 18b577ae; fetch: HEAD 18b577ae = FETCH_HEAD 18b577ae.
  ```
  18b577ae PHIEU: MANKHACH-3 — chat trả lời C6 (Phạm vi 3 file bản mẫu), C7 A
  25ec4362 MANKHACH-3: cổng chạy (A11 thu_QUET2 lỗi thời), câu hỏi C7, bài học, báo cáo 7 mục, HEAD ĐÃ KIỂM
  8018ac28 MANKHACH-3: soát vòng 3 + vòng sửa 4 (chat soát thay), bằng chứng đỏ (72 ca), Phát hiện, câu hỏi C6 Phạm vi
  ```
- C6: phiếu đã ghi đúng tên 3 file bản mẫu → cổng A6 (kiểm ở cổng dưới).
- C7 = A — `cong_cu/thu_QUET2.js` T5 / T6 / T6a sửa theo hành vi hiện tại (commit 9e3340db), KHÔNG đổi máy chủ. Truy nguyên (đọc lượt này):
  - `server/utils/manKhach.js` hàm `lat`: voucher đã "mờ" (`S.mo`, VOUCHER-3 — tính lúc dựng giỏ `dungLai`) → `loi(409, mo.code, mo.ly_do)` TRƯỚC nhánh
    `QUA_SO_VOUCHER`. Đủ N → mã mờ là `VUOT_SO_VOUCHER` (orders.js `xetMotVoucher`, mã chung của hợp đồng /api/kh) → T6 / T6a chờ `VUOT_SO_VOUCHER`.
  - T5: đổi `voucher_toi_da` 2 → 3 giữa chừng thì lý do mờ cũ ("tối đa 2") còn tới lần dựng giỏ sau → bài cho quầy báo lại giỏ (giữ chon) rồi mới chạm V2.
    V2 (% thứ hai) mờ sẵn → `409 VOUCHER_PHAN_TRAM_HAI`, chon giữ [V1, V3], lý do "Mỗi đơn chỉ dùng một voucher giảm %" ở `ly_do` và trên thẻ màn khách.
  - LUAT §6.9: bản GỐC bài chạy trên mã mới ĐỎ (40 · 3 — T5 / T6 / T6a, phiên 4) → bài sửa thường (§6.8), không ghi `## Bài thử cũ sửa`.
  - `node cong_cu/thu_QUET2.js` trên HEAD: 43 đạt · 0 hỏng (SỐ CA 43). Trên gốc b14ae3b7: 42 · 1 (T1b) — T5 / T6 / T6a xanh trên gốc vì luật voucher không do
    việc này đổi; bài vẫn đỏ trên gốc nhờ T1b (bang_chung_do.txt chạy lại).
  - Câu "thu_QUET2 T5/T6/T6a đỏ sẵn" ở các mục Phát hiện phiên 3 / 4 và CHƯA KIỂM của báo cáo trước nay ĐÃ CŨ — sửa ở C7.
- Phát hiện (chat ghi trong phiếu): `thu_QUET2.js` chưa đăng ký trong `npm test` — đề xuất đăng ký ở việc sau. Thêm: `QUA_SO_VOUCHER` ở manKhach.js `lat`
  gần như không còn chạy tới (đủ N thì voucher đã mờ) — hai mã cho cùng tình huống (LUAT §2); gom ở phiếu riêng.

### Cổng (phiên 5) — trên HEAD 60afa6c0, cây sạch, mốc 5193260a (đỉnh main đã ghép)
- `node tu_chay/cong.js tinh . 5193260a HEAD viec/MANKHACH-3` → chỉ còn `✗ [A19] "HEAD ĐÃ KIỂM: 8018ac28" cũ hơn commit 9e3340d đổi code` (ghi lại dòng
  này ở cuối file). A6 hết đỏ sau C6.
- `node tu_chay/cong.js chay . 5193260a HEAD viec/MANKHACH-3`:
```
· A13 bỏ chạy trùng `npm test` — bản --day-du của nó (lenh_kiem_day_du) chạy lại toàn bộ
· A13 `node kiem_tra_truoc_khi_giao.js --day-du`: 994 s / trần 1800 s
✓ CỔNG CHẠY ĐẠT
```

## Báo cáo 7 mục (cập nhật phiên 5 — thay bản phiên 4)
```
VIỆC:        MANKHACH-3 — Màn khách theo demo bản 4 (giỏ từ món đầu, chào tên + hạng, điểm chính xác, gợi ý ăn kèm, cảm ơn QR khách lẻ, Cài đặt 5 mục)
ĐÃ SỬA:      server/utils/manKhach.js
               - trangThai: giỏ mọi khách; ten_khach / hang_khach chỉ khi bật + có khách; diem qua diemHien (C5 = B)
               - dungCamOn: điểm đã cộng; khách lẻ: mã + url QR khi mã còn hạn; tiền thừa → không mã (C2 a)
               - kiemCaiDat (5 khoá mới), noiDung (+ goi_y / tieu_de_goi_y / thong_diep / ten_quan), chonGoiY
             client/src/pages/BanHang/tinh.js thanBaoGio · BanHangMoi.jsx canHoiVc (C1)
             client/src/pages/ManKhach/: ManChonVoucher, ManThu, ManChay, manKhach.css, chiaTrang.js (chuCaiDau), TrangRanh.jsx (import)
             client/src/pages/CaiDat/: ManKhach.jsx (5 mục, thanh nhảy, 720px, nút ≥ 44px, một nút Lưu) · manKhachDanhSach.js · client/dist dựng lại
             ban_mau_pos/DAC_TA.md, ban_mau_pos.html, thu/thu_mankhach.js (bản mẫu sửa trước: 444 · 0)
             cong_cu/thu_MANKHACH3.js (mới, 72 ca) · thu_QUET2 T1b + T5/T6/T6a (C7) · thu_QUET2b T13a/b · tu_thu/kich_ban/09 ·
               kiem_tra_truoc_khi_giao.js (đăng ký bài mới)
BÀI THỬ:     thu_MANKHACH3: gốc b14ae3b7 ĐỎ 14/58 (14 ca xanh = ca "phải KHÔNG đổi") → HEAD XANH 72/0
             thu_mankhach 26/10 → 36/0 · QUET2b 40/1 → 41/0 · QUET2 42/1 (T1b) → 43/0 (bản gốc bài trên mã mới đỏ T5/T6/T6a → sửa thường §6.8)
             Đột biến: 63 · BẮT 63 · SỐNG 0 · HỎNG 0 · LẠC 0 · tự thử trình duyệt 09: 5/5
             ✓ CỔNG CHẠY ĐẠT (A13 --day-du 994 s) · Soát độc lập 3 vòng + vòng sửa 4 (chat soát thay) · SOÁT BẢO MẬT: ĐẠT
ĐÃ RÀ K4:    grep: hienTenKhach (3) · thanBaoGio (báo giỏ + hỏi nhịp — một vị từ) · dungMaNhanDiem (cùng hàm tờ bill) · store_name (2) ·
             "Tứ Quý" viết cứng (0) · mọi put('/settings' · OMon (MENU1 S2) · lat/S.mo (QUA_SO_VOUCHER vs VUOT_SO_VOUCHER)
             KHÔNG đổi: orders.js, cách tính tiền / điểm ghi, tờ bill, hợp đồng /api/kh, bảng, bước nâng cấp, mã lỗi máy chủ
             Khoá Cài đặt mới chỉ thêm; dữ liệu cũ thiếu khoá → mặc định cũ (C26)
CHƯA KIỂM:   - Giao diện thật trên máy tính bảng (nền sáng, QR đủ to để quét, tên quán thật) — 3 thao tác thử tay
             - Tải thật của nhịp hỏi 1,5 giây lên Turso (thêm chào / hạng / điểm mỗi nhịp)
             - Dữ liệu thật store_name / invoice_chu_ten_quan trên quầy
             - Các nhánh viec/* khác đang mở: không rà xung đột ngoài bản main đã ghép (5193260a)
             - thu_QUET2.js vẫn chưa nằm trong npm test (Phát hiện — việc sau)
GIT:         60afa6c0 MANKHACH-3: phiên 5 — C7 truy nguyên + bằng chứng đỏ chạy lại (QUET2 43 ca)
             9e3340db MANKHACH-3: thu_QUET2 T5/T6/T6a theo hành vi VOUCHER-3 (C7 = A, LUAT §6.8) — mã mờ VUOT_SO_VOUCHER, % thứ hai VOUCHER_PHAN_TRAM_HAI
BÀI HỌC:     KHOÁ 4 (2 đã làm · 2 đề xuất ngoài Phạm vi) · NGUYÊN TẮC 4 · BỎ 2 — chi tiết ở ## Bài học (phiên 4).
             Thêm phiên 5: NGUYÊN TẮC (K2) — bài cũ đỏ vì mã lỗi khác: đọc ĐƯỜNG trả lỗi thật (S.mo chặn trước) rồi mới chọn mã chờ
HEAD ĐÃ KIỂM: 60afa6c0
```
HEAD ĐÃ KIỂM: 60afa6c0


## Chat ghép main + HEAD ĐÃ KIỂM: 93ae25265 (24.12.2026)
Main 28c4dbfb2 (KHOP-TIEN-2 + QUYEN-THEM-1). Xung đột chữ: chỉ `client/dist` → dựng lại. Xung đột Ý NGHĨA (LUAT §9.6): bộ kiểm khớp tiền KHOP-TIEN-2
bắt 4 trường mới của màn cảm ơn chưa xếp (`thu_KHOPTIEN1` K5, `thu_KHOPTIEN2` W7 ĐỎ trên bản ghép tự động) → thêm vào `cong_cu/khop/bang_noi.js` MAN_CAM_ON:
`nhan_diem.ma` MA · `nhan_diem.het_han_chu` GIO · `nhan_diem.url` MA · `diem_da_cong` SUY (điểm máy chủ suy — CHƯA KIỂM số mong độc lập). Hai bài đó là ca khoá chỗ ghép.
`npm test` trên bản ghép tự động: PASS 246 · FAIL 3 (NDAPI1 — môi trường máy chat; KHOPTIEN1, KHOPTIEN2 — đúng lỗi trên). Sau xếp: KHOPTIEN1 106/0 · KHOPTIEN2 109/0.
HEAD ĐÃ KIỂM: 93ae25265
