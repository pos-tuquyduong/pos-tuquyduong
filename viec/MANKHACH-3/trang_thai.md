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
