# GIAM-CHO-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh `viec/GIAM-CHO-1`, cây sạch. HEAD = FETCH_HEAD = `c15c08c` (kho nông `true` nhưng hai SHA bằng nhau → không cần kéo).
- `git log --oneline -3`:
  - `c15c08c PHIEU: GIAM-CHO-1 — /api/kh don App chua tra: giam dung so da giam (chat ban 47)`
  - `d9f39df Merge pull request #176 from pos-tuquyduong/viec/DON-GOP-1`
  - `a19d0f9 DON-GOP-1: chat ban 47 soat lan cuoi, ghep main, HEAD DA KIEM b5cb3ad3`

## Đọc code thật (bước 2) — file + dòng đọc trong lượt này
- `server/utils/donApp.js:456-461` — nhánh `!r.loai` của `tomTat` trả `giam: 0` CỨNG (đúng như phiếu mô tả).
- `donApp.js:381-382` (`than`) — `than = { dong[], tong: kq.bao.tong, giao?: { dia_chi, phi: kq.phiKhach } }`; `than.giao` chỉ có khi đơn giao.
- `donApp.js:303` (`baoGia`) — `tong = tam_tinh − Σ giam + phi_giao gốc`; `phi_giao` gốc = `shipping_fee + giam_ship + giam_aha`; `than.giao.phi` = `phiKhach` = phần khách trả SAU mã Ahamove + voucher ship.
- `donApp.js:299-301` — `dong[].thanh_tien` = giá GỐC của ly; **topping nằm LỒNG trong `dong[i].topping[]` với `thanh_tien` riêng** (comment dòng 299: "Σ (gồm topping) = subtotal").
- `donApp.js:536-544` (`chiTietDon`) — App đọc `mon[]` ra từ `than.dong` nguyên dạng (kể cả `topping`).
- `HOP_DONG_API_KH.md:407-419` ("Ghi chú v12"), `:780` (mẫu dòng "Bổ sung 30.11.2026 · KHO-MON-1" — nằm NGAY dưới dòng v24) và `:810` (dòng v39 = phiên bản hiện hành, cuối file).
- `cong_cu/thu_KHTOMTAT1.js:255-258` — AP3 / AP4 khoá `giam: 0` cho đơn App chờ trả / huỷ KHÔNG giảm → vẫn đúng sau sửa (công thức ra 0).

## Quyết định đọc phiếu (ghi để chủ quán đối chiếu — không dừng hỏi, theo LUAT_XAY_APP mục 6.6)
1. **Topping:** phiếu viết Σ `than.dong[].thanh_tien`, nhưng topping nằm lồng và KHÔNG nằm trong `thanh_tien` của ly (dòng 299) → bỏ topping thì đơn có topping + giảm cho ra `giam` thiếu / bằng 0 (sai).
   Cách an toàn: cộng cả `topping[].thanh_tien` vào tạm tính (= `tam_tinh` của báo giá). Ca thử riêng.
2. **"than thiếu `giao` → null" (A2):** đơn nhận TẠI QUÁN không có `giao` (dòng 382) và là luồng hợp lệ → `giao` vắng = phí 0 (đúng công thức A1 `than.giao?.phi || 0`),
   KHÔNG null. `null` khi `giao` CÓ nhưng `phi` không phải số nguyên, hoặc thiếu `tong`, hoặc `thanh_tien` không phải số nguyên.
3. **Đơn App huỷ trước khi trả (A1):** cùng nhánh `!r.loai` → cùng công thức (số đã giảm của báo giá — khoản giảm đã tính trong báo giá, dù chưa trả / đã huỷ). Lý do: giữ một quy tắc một chỗ; App hiện "Đã giảm" nhất quán với `tong` của chính dòng đó.

## Bảng chỗ vá → đột biến (`python3 viec/GIAM-CHO-1/dot_bien.py` — đối chứng XANH 34 ca; 13/13 BẮT · 0 SỐNG · 0 HỎNG · 0 LẠC)
| Chỗ vá (`server/utils/donApp.js`, hàm `giamCuaThan` + chỗ gọi trong `tomTat`) | Đột biến | Ca bắt |
|---|---|---|
| công thức `max(0, Σ + phi − tong)` | `VS-tra-0-cung-trong-ham` | G2 |
| chỗ gọi `giam: giamCuaThan(than)` | `BV-bo-goi-ham-tra-0` | G2 |
| cộng phí giao khách trả | `VS-bo-phi-giao` | G5 |
| phí giao = phần SAU mã Ahamove | `VS-cong-ma-aha-vao-giam` | G6 |
| phí giao = phần SAU voucher ship | `VS-cong-voucher-ship-vao-giam` | G5 |
| chặn âm `Math.max(0, …)` | `VS-khong-chan-am` | B "tong lớn hơn" |
| cộng topping lồng | `VS-bo-topping` | G8 (đơn topping THẬT) |
| `tong` phải là số nguyên | `VS-tong-chuoi-van-tinh` | B tong là chuỗi |
| `giao.phi` phải có (đơn giao) | `VS-giao-thieu-phi-tinh-0` | B giao thiếu phi |
| số nguyên, không số lẻ | `VS-so-le-van-nhan` | B giao.phi lẻ |
| kiểm `thanh_tien` của topping | `BV-bo-kiem-topping-hong` | B thanh_tien của topping hỏng |
| kiểm `thanh_tien` của ly | `BV-bo-kiem-thanh-tien-ly` | B thanh_tien hỏng |
| đơn tại quán không có `giao` → phí 0 | `VS-thieu-giao-thanh-null` | B0 |

Tên đột biến (đủ 13): VS-tra-0-cung-trong-ham · BV-bo-goi-ham-tra-0 · VS-bo-phi-giao · VS-cong-ma-aha-vao-giam · VS-cong-voucher-ship-vao-giam · VS-khong-chan-am · VS-bo-topping · VS-tong-chuoi-van-tinh · VS-giao-thieu-phi-tinh-0 · VS-so-le-van-nhan · BV-bo-kiem-topping-hong · BV-bo-kiem-thanh-tien-ly · VS-thieu-giao-thanh-null.
Vế kiểm `thanh_tien` của ly có đột biến riêng `BV-bo-kiem-thanh-tien-ly` (thêm sau soát lần 2: từ khi `giamCuaThan` gọi `tinhGiam`, `so()` đổi NaN thành 0 nên bỏ kiểm này cho ra số 0 thay vì null — bài bắt được ở ca "B thanh_tien hỏng").

## Câu hỏi
(chưa có)

## Phát hiện
- `server/utils/donApp.js` `tomTat` nhánh `!r.loai`: `dong.reduce` ném lỗi nếu `than.dong` thiếu — hành vi CŨ (có từ trước việc này), `giamCuaThan` không làm nó tệ hơn. Thân đơn chỉ do `datDon` ghi nên không xảy ra với dữ liệu thật. Không sửa (ngoài mục tiêu).
- `HOP_DONG_API_KH.md` không có chỗ khác nói `giam` của đơn App chưa trả = 0 (đã grep).

## Soát độc lập (/ra-soat) — chép từ báo cáo của agent soát (rút gọn dòng "đã chạy lệnh")
### Lần 1 — KHÔNG ĐẠT (chỉ lỗi NHẸ, ở bài thử; code đúng) → đã sửa ở commit 2036f06a + e8764c24
- LỖI 1: `cong_cu/thu_GIAMCHO1.js` ca D2 ghim `^PHIEN_BAN: 39$` và `!/^- v40 /m` (số cứng; hợp đồng đã tăng 4 lần trong 2 ngày; mọi bài khác ghim `>= N`) — K3/K7. → ĐÃ SỬA: bỏ vế ghim, D1 rút còn cụm cốt lõi.
- LỖI 2 (NGHI NGỜ nặng): ca topping chỉ có `than` dựng tay, không ca nào đặt đơn topping qua đường thật; chưa có ca giỏ `so_luong ≥ 2` — K5/K3. → ĐÃ SỬA: thêm G8 THẬT (2 ly + topping 2 phần + mã cố định 5.000, qua báo giá → POST /kh/don). Thẻ / nạp / gift: soát đọc code ra đúng (`tam + phi − tong`), nhưng KHÔNG có ca máy (xem CHƯA KIỂM).
- Đơn giản (nit): `giamCuaThan` chép đại số của `tinhGiam` — vi phạm "một quy tắc — một hàm". → ĐÃ SỬA: gọi `tinhGiam`. Mục [C] / [D] của bài thử: GIỮ (C canh A1 "đơn đã trả / đơn quầy KHÔNG đổi"; D canh A3).
- Ba "Quyết định đọc phiếu" (topping cộng vào tạm tính · `giao` vắng = phí 0 · đơn huỷ cùng công thức): soát xác nhận HỢP LÝ, có căn cứ file:dòng.
- NGHIỆM THU: 3/4 (A4 chưa tới các bước chạy sau). K4: `giam` của App chỉ dựng ở `tomTat` (hai nhánh), không còn `giam: 0` nào khác trong server/.
### Lần 2 — ĐẠT (còn một lỗi nhẹ về hồ sơ, đã sửa)
- LỖI: ghi chú "đột biến bỏ kiểm `thanh_tien` của ly SỐNG tương đương (NaN → null)" nay SAI sau khi `giamCuaThan` gọi `tinhGiam` (`so()` đổi NaN thành 0) — K1/K3. → ĐÃ SỬA ở 39c55cd2: thêm đột biến `BV-bo-kiem-thanh-tien-ly` (BẮT ở "B thanh_tien hỏng"), sửa ghi chú; bộ đột biến nay 13/13 BẮT.
- NGHI NGỜ (chấp nhận): `VS-khong-chan-am` chỉ khoá "donApp phải đi qua hàm có chặn âm" — chỗ chặn âm thật nằm ở `routes/hoaDon.js:94` (ngoài Phạm vi, bài riêng canh). `so()` là phép đồng nhất vì đầu vào đã qua `Number.isInteger`.
- NGHIỆM THU: 4/4 · Phạm vi: mọi file đổi nằm trong Phạm vi phiếu; `kiem_tra_truoc_khi_giao.js` chỉ THÊM một dòng `chayBaiThat`.
- Soát lần 2 không chạy `--day-du` / `cong.js chay` — phiên chính đã chạy (xem dưới).

## Bài học
KHOÁ 2 · NGUYÊN TẮC 2 (đề xuất, ngoài Phạm vi) · BỎ 2
- KHOÁ 1 — ca topping THẬT qua đường báo giá → POST /kh/don (G8) + bỏ ghim `=` PHIEN_BAN: đã làm trong `cong_cu/thu_GIAMCHO1.js`, đỏ trên gốc (G8 đỏ, `bang_chung_do.txt`), đột biến `VS-bo-topping` bắt ở G8.
- KHOÁ 2 — đột biến riêng cho từng vế kiểm số (`BV-bo-kiem-thanh-tien-ly`, `BV-bo-kiem-topping-hong`) thay vì ghi chú "tương đương" — đã làm trong `dot_bien.py`.
- NGUYÊN TẮC 1 (đề xuất, `KHUON_LOI.md`, K3): bài thử của việc đổi hợp đồng ghim `PHIEN_BAN >= N`, không `= N` / "không có v(N+1)" (tính chất của PR, không phải của kho). Đã gây: bản đầu thu_GIAMCHO1.js D2 (soát lần 1 bắt).
- NGUYÊN TẮC 2 (đề xuất, `KHUON_LOI.md`, K1/K3): đổi cách tính (chép công thức → gọi hàm chung) thì chạy lại MỌI câu hồ sơ "đột biến X sống tương đương" — hàm chung đổi ngữ nghĩa NaN (null → 0) (soát lần 2 bắt). Và ca "luồng hợp lệ" cho dữ liệu lồng (topping) đi qua ĐƯỜNG THẬT, `than` dựng tay chỉ chứng minh hàm.
- BỎ — người gác chặn lệnh nhắc cụm bí mật và lệnh ghép nhiều bước: đã có trong skill (commit trước rồi chạy; lệnh đứng một mình).
- BỎ — 3 phép của `npm test` đỏ (BH2, SAOLUUDEM1, NDAPI1) chỉ vì kho nông thiếu lịch sử git; `git fetch --unshallow origin viec/GIAM-CHO-1` rồi xanh 189/189. Một lần, môi trường.

## Báo cáo 7 mục
VIỆC:        GIAM-CHO-1 — `/api/kh` đơn App CHƯA trả: `giam` đúng số đã giảm (đang luôn 0)
ĐÃ SỬA:      `server/utils/donApp.js`: thêm `giamCuaThan` (gọi `tinhGiam` của hoaDon.js; cộng cả topping lồng; `giao` vắng = phí 0; số không phải số nguyên → null) và `tomTat` nhánh `!r.loai` trả `giam: giamCuaThan(than)` thay `0` cứng — áp cho cả đơn huỷ trước khi trả; đơn đã trả / đơn quầy KHÔNG đổi.
             `HOP_DONG_API_KH.md`: thêm câu vào "Ghi chú v12" + dòng "Bổ sung 07.12.2026 · GIAM-CHO-1" dưới v39; PHIEN_BAN vẫn 39 (không thêm / đổi trường).
             `cong_cu/thu_GIAMCHO1.js` (mới, 34 ca) + `kiem_tra_truoc_khi_giao.js` (+1 dòng `chayBaiThat`).
BÀI THỬ:     chạy trên bản chưa vá (`c15c08c`) → ĐỎ 25/34 (G2–G8, B thiếu tong / chuỗi / hỏng / thiếu phi / số lẻ, D1, D2); sau khi vá → XANH 34/34. Đột biến 13/13 BẮT · 0 SỐNG (trả 0 cứng · bỏ phí giao · cộng mã Ahamove · cộng voucher ship · không chặn âm · bỏ topping · …). `npm test` PASS 189 · FAIL 0 · CẢNH BÁO 1 (có sẵn: packages.js:196 GET có lệnh ghi); `--day-du` PASS 193 · FAIL 0 (chạy trước vòng sửa gọi `tinhGiam`; sau đó `npm test` xanh lại); `thu_HOPDONG_KH.js` 171 đạt; `thu_KHTOMTAT1.js` 33 đạt; `cong.js chay` ✓ CỔNG CHẠY ĐẠT.
ĐÃ RÀ K4:    grep `giam:` trong server/utils + routes/kh → 2 chỗ trong `tomTat` (nhánh chưa trả — đã sửa; đơn thật — `tinhGiam`, không đổi); `grep -rnE "giam: *(0|null)|giam *= *0" server` → 0 chỗ còn lại; HOP_DONG_API_KH.md không còn câu nào khác nói `giam` đơn App chưa trả = 0.
CHƯA KIỂM:   (1) Thẻ hội viên / nạp / gift trong giỏ chưa trả KHÔNG có ca máy (soát đọc code ra đúng, `than` ghi `thanh_tien = unit_price`); (2) topping qua đường thật chỉ có một ca (2 ly × 1 topping + mã cố định) — không có ca mã % trên topping; (3) `--day-du` chạy TRƯỚC vòng sửa gọi `tinhGiam` (một dòng server); `npm test` + cổng chạy đã xanh sau đó; (4) chưa thử trên App KH thật / điện thoại — App KH ở kho riêng; (5) `Math.max(0, …)` (nay nằm trong `tinhGiam`) che dữ liệu lệch thành 0 chứ không báo null (đúng chữ phiếu A1; hiếm); (6) bài thử D ghim câu chữ hợp đồng — sửa chữ hợp đồng là phải sửa bài.
             Cho chủ quán thử tay (1–3 thao tác): trên App, đặt đơn có mã giảm, chọn trả bằng QR nhưng CHƯA quét → mở Theo dõi đơn: "Đã giảm" phải bằng đúng số mã giảm, và món + phí giao − đã giảm = tổng.
GIT:         xem `git log --oneline -2` ở dòng GIT ghi sau commit cuối (HEAD đã kiểm 39c55cd2).
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 2 (đề xuất) · BỎ 2 — chi tiết ở `## Bài học` ở trên.

## Cổng chạy (bước 11.4)
✓ CỔNG CHẠY ĐẠT   (`node tu_chay/cong.js chay . c15c08c4^ HEAD viec/GIAM-CHO-1`, cây sạch, HEAD 39c55cd2)

HEAD ĐÃ KIỂM: 39c55cd2

## Chat POS bàn 48 — ghép main + gộp
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: b9726436
