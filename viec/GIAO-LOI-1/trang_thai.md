# GIAO-LOI-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/GIAO-LOI-1 · cây sạch · HEAD 433c413 = FETCH_HEAD 433c413 (bằng nhau, không kéo).
- `git log --oneline -3` lúc mở phiên:
  - 433c413 PHIEU: GIAO-LOI-1 — loi Ahamove dung nguyen nhan (May chu Ahamove dang ban...) + Cach quan X km (Opus, viec thuong) — chat ban 44
  - 4d9852b Merge pull request #125 from pos-tuquyduong/viec/SO-QUYET-DINH-2
  - 639f05d SO-QUYET-DINH-2: trang thai, HEAD DA KIEM 512e7540
- Kho mở ở dạng nông → `npm test` đỏ 2 phép chỉ vì thiếu lịch sử (thu_BH2 `bad revision cbbb809`, thu_NDAPI1 so với gốc) → `git fetch -q --unshallow
  origin viec/GIAO-LOI-1` (chỉ tải lịch sử) → xanh. Không đổi mã nào vì hai phép đó.

## Chỗ vá → đột biến (`viec/GIAO-LOI-1/dot_bien.py`, 21 đột biến)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| ahamove.js `laBan` — 5xx / 429 / 408 → AHAMOVE_BAN | VS-5xx-tu-choi · VS-nguong-499 · VS-thieu-429 · VS-thieu-408 · BV-phan-loai | B1 · B6 · B4 · B5 · B1 |
| ahamove.js log `[GIAO] ahamove_loi` | BV-log · VS-log-than | L1 · L2 |
| ahamove.js `maLoiAha` — chỉ một từ có chữ cái, ≤ 40 ký tự, phải là chữ | VS-ma-tho · VS-bo-ve-chu-cai · VS-bo-tran-40 · VS-bo-typeof | L3 · L3b · L5 · L6b |
| giaoHang.js `CHU_AHAMOVE.BAN` chữ chủ quán | VS-doi-chu | B1 |
| giaoHang.js `LY_DO_AHAMOVE` — mất mạng cũng chữ bận | VS-mat-mang-tu-choi | B9 |
| giaoHang.js `ly_do` CẠNH body (không lộ /api/kh) | VS-ly-do-vao-body | KH1 |
| routes/giao-hang.js `tra` chép ly_do cho quầy | BV-ly-do-quay | B1 |
| giaoHang.js goiXe — chữ gọi xe (trả lời) | VS-goi-xe-chu-dia-chi | X2 |
| giaoHang.js goiXe — chữ ghi vào thẻ | VS-the-chu-cu | X1 |
| KhungGiao.jsx "Cách quán X km" | BV-man | M1 |
| (luồng KHÔNG đổi) hết giờ / đứt mạng giữ AHAMOVE_MAT_MANG — goiXe loi_mang | VS-mat-mang-thanh-ban | X3 |
| (luồng KHÔNG đổi) token 401 lấy lại một lần | VS-bo-lay-lai-token | K2 |
| (luồng KHÔNG đổi) huỷ chuyến 4xx → 409 AHAMOVE_KHONG_HUY | VS-huy-4xx-ban | U1 |

Tên đột biến: VS-5xx-tu-choi, VS-nguong-499, VS-thieu-429, VS-thieu-408, BV-phan-loai, BV-log, VS-log-than, VS-ma-tho, VS-doi-chu,
VS-mat-mang-tu-choi, VS-ly-do-vao-body, BV-ly-do-quay, VS-goi-xe-chu-dia-chi, VS-the-chu-cu, BV-man, VS-mat-mang-thanh-ban, VS-bo-lay-lai-token,
VS-huy-4xx-ban, VS-bo-ve-chu-cai, VS-bo-tran-40, VS-bo-typeof.

Kết quả sau vòng sửa 4: `ĐỐI CHỨNG (bản chưa đột biến): XANH · 35 đạt · 0 hỏng` · `TỔNG 21 đột biến · BẮT 21 · SỐNG 0 · HỎNG 0 · LẠC 0`.

## Thử tay (chủ quán, trên điện thoại / máy quầy — sau khi gộp và Render chạy bản mới)
1. Bán hàng › Giao hàng · Ahamove › gõ địa chỉ › Tính phí → thấy dòng "Cách quán X km · <phí>" (không còn "Ahamove hiểu"), nút "Đúng địa chỉ" / "Sửa lại" như cũ.
2. Lúc Ahamove bận thật (hoặc thử Tính phí khi mạng chập chờn) → lời báo là "Máy chủ Ahamove đang bận — đợi 1 phút rồi bấm lại".
3. Gõ địa chỉ vô nghĩa (vd "abcde") → Tính phí → nếu Ahamove không nhận: "Ahamove không nhận địa chỉ này — ghi rõ số nhà, phường rồi bấm lại".


## Kiểm
- `node cong_cu/thu_GIAOLOI1.js` (bản vòng sửa 4) trên gốc 433c413: 7 đạt · 28 hỏng (bang_chung_do.txt); trên HEAD sau vòng sửa 4: 35 đạt · 0 hỏng.
- `npm test -- --day-du` (HEAD sau vòng sửa 4): PASS 151 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có sẵn packages.js:196); "dist đã commit KHỚP với src hiện tại".

## Phát hiện
- LỆCH SỔ QUYẾT ĐỊNH: `QUYET_DINH_CHU_QUAN.md` (30.11, mục "Ahamove KHÔNG có API gợi ý địa chỉ") ghi "khách / nhân viên xác nhận chữ Ahamove hiểu +
  km + phí rồi mới thanh toán". Phiếu GIAO-LOI-1 A3 (01.12, ghi "chủ quán đã đồng ý") bỏ chữ Ahamove hiểu ở QUẦY, chỉ còn "Cách quán X km · phí".
  Máy làm theo phiếu (mới hơn, chủ quán đồng ý rõ); App KH vẫn nhận `dia_chi_ahamove` như cũ. Chat ghi sổ: sửa câu 30.11 cho quầy.
- `ly_do` (phiếu A2) hiện CHƯA màn quầy nào đọc (grep `ly_do` cho lỗi giao trong client/src = 0) — trường để dành; màn sau cần phân biệt bận / từ chối thì đọc.
- giaoHang.js goiXe: khi đọc chuyến cũ ở Ahamove hỏng (kể cả 5xx) vẫn trả chữ riêng "Không đọc được chuyến cũ ở Ahamove — thử lại" — ngoài
  `loiAhamove`, phiếu A2 không nêu; chữ trung tính, để nguyên.
- Log `[GIAO] ahamove_loi` chạy cả ở đường đọc lại định kỳ và lúc token 401 được lấy lại → khi Ahamove 5xx kéo dài log có nhiều dòng; không sai hành vi.
- PHIẾU A1 ghi "hết giờ / đứt mạng → mã AHAMOVE_BAN". Máy GIỮ mã `AHAMOVE_MAT_MANG` cho hết giờ / đứt mạng vì goiXe (giaoHang.js, nhánh
  `e.code === 'AHAMOVE_MAT_MANG'`) dựa vào mã này để ghi `loi_mang = 1` → lần bấm sau kiểm chuyến theo mã theo dõi trước khi gọi mới (Cấm đổi cách gọi xe).
  Người dùng vẫn thấy ĐÚNG chữ bận (A4 — ca B9, T1); `ly_do` = `mat_mang` (một trong ba giá trị phiếu liệt kê).
- Tài liệu Ahamove (developers.ahamove.com) KHÔNG tải được từ máy mây (người gác chặn curl; agent đọc web: không phân giải được tên miền) → chưa xếp
  mã lỗi nào trong thân 4xx vào "bận". Máy đọc `code` của thân (vòng sửa 2 bỏ `error_code`) và ghi log `ma=` — khi quầy gặp lỗi thật, log Render sẽ cho biết mã thật
  để phiếu sau bổ sung.
- Đổi hành vi có chủ ý: huỷ chuyến khi Ahamove trả 5xx — trước báo 409 "Ahamove không cho huỷ — có thể tài xế đã lấy hàng", nay 502 chữ bận (ca U2).
  4xx khi huỷ vẫn 409 AHAMOVE_KHONG_HUY (ca U1).
- Ngoài phạm vi, chưa sửa: (a) ahamove.js `goi` — lấy token trả 200 mà không có token, hoặc 401 lần hai → `AHAMOVE_TU_CHOI` → quầy đọc "Ahamove không
  nhận địa chỉ này" dù lỗi là khoá / tài khoản; (b) baoPhi trả 200 mà thiếu km / phí → cũng "không nhận địa chỉ"; (c) taoBaoPhi bắt MỌI lỗi (kể cả lỗi
  CSDL) bằng `loiAhamove` → lỗi máy chủ quán cũng hiện thành lỗi Ahamove (có từ trước). Đề xuất phiếu sau: mã riêng `AHAMOVE_KHOA_SAI` cho (a).
- `HOP_DONG_API_KH.md` chỉ ghi MÃ `AHAMOVE_LOI` 502 (dòng 101, 411), không ghi nguyên văn chữ cũ → không sửa hợp đồng, không tăng PHIEN_BAN.
- Bài cũ (thu_GIAO*, thu_KHMUA2…) không khoá chữ cũ (grep "kiểm tra địa chỉ rồi thử lại" / "Không kết nối được Ahamove" / "Ahamove hiểu:" trong
  cong_cu/ = 0) → không sửa bài cũ nào.

## Soát độc lập — vòng 1 (agent /ra-soat, chép nguyên văn)
```
KHÔNG ĐẠT. Phần code không có lỗi nặng. Còn thiếu hai thứ nhẹ trong hồ sơ: lời dặn thử tay chưa được ghi, và phần đọc tài liệu Ahamove của A1 chưa làm được vì máy không vào được trang tài liệu. Không đụng tiền, điểm, ví hay bảo mật, nên vòng sửa 4 tự làm được.

LỖI TÌM ĐƯỢC:
- viec/GIAO-LOI-1/trang_thai.md — Thiếu thứ A5 đòi: không có dòng thử tay nào. grep "Thử tay|thử tay" trong trang_thai.md và ke_hoach.md ra 0 dòng. Phiếu A5 và LUAT_XAY_APP §6.4 đòi ghi 1–3 thao tác, ví dụ: Bán hàng › Giao hàng › gõ địa chỉ › Tính phí → thấy "Cách quán X km". Khuôn K6.
- server/utils/ahamove.js:7–8 — Chú thích ghi "AHAMOVE_TU_CHOI (… 4xx khác)" là sai với code. Mã này còn bị ném ở hai chỗ không phải 4xx: ahamove.js:54 (lấy token trả 200 mà không có token) và ahamove.js:87 (báo phí trả 200 mà thiếu km/phí). Khuôn K1 (TU-CHAY-6: chú thích sai thì sửa cùng dòng vá).
- viec/GIAO-LOI-1/ke_hoach.md mục 2 — Ghi "đọc `code` (hoặc `error_code` / `title`)", nhưng maLoiAha (ahamove.js:21–25) chỉ đọc `code` / `error_code`, không đọc `title`. Khuôn K1.
- viec/GIAO-LOI-1/dot_bien.py — Không có đột biến cho các luồng "phải KHÔNG đổi" (K3, TU-CHAY-5), dù ke_hoach mục 3 có liệt kê: gọi xe đứt mạng (X3), token 401 (K2), huỷ chuyến 400 (U1). Mình tự thử một đột biến trên bản chép HEAD ở thư mục nháp: đổi ahamove.js:38 `AHAMOVE_MAT_MANG` → `AHAMOVE_BAN` (đúng nguyên văn phiếu A1). Bài thử BẮT được, 27 đạt · 3 hỏng (B9, X3, T1). Như vậy ca thử có giá trị, chỉ thiếu mục đột biến trong danh sách. Khuôn K3, nhẹ.

NGHI NGỜ:
- server/utils/ahamove.js:41 — Dòng log mới ghi cả khi token hết hạn (401) trong lúc lấy lại token bình thường. Mỗi lần token hết hạn, log Render có một dòng `status=401 ma=-`, dễ khiến người đọc tưởng là lỗi. Không sai hành vi.
- server/routes/giao-hang.js:16 — Trường `ly_do` không có màn nào trên quầy đọc: grep `ly_do` trong client/src không có chỗ nào dùng cho lỗi giao hàng. Phiếu A2 đòi thêm nên giữ, nhưng hiện là trường thừa. Đơn giản hơn là bỏ, chờ khi có màn cần dùng.
- Huỷ chuyến khi Ahamove trả 5xx: trước đây báo 409 "không cho huỷ", nay báo 502 chữ bận (giaoHang.js:403, ca U2). Đây là đổi hành vi ngoài chữ Nghiệm thu. Máy đã ghi Phát hiện, mình thấy hợp lý. Huỷ chuyến hết giờ cũng đổi từ "Không kết nối được Ahamove" sang chữ bận.
- Lấy token 403 (khoá sai hoặc tài khoản bị khoá) vẫn ra "Ahamove không nhận địa chỉ này — ghi rõ số nhà" — đúng kiểu nhân viên sửa địa chỉ đúng thành sai mà phiếu muốn chặn. Phiếu A1 cho phép (4xx khác → TU_CHOI), máy đã ghi Phát hiện (a). Nên mở phiếu sau.
- Gọi xe bị 5xx (nhất là 502/504 từ cổng của Ahamove) có thể là Ahamove đã tạo chuyến rồi, nay lời báo còn bảo "bấm lại". Mình đã đọc giaoHang.js:350–361: taoChuyenMoi luôn tìm chuyến theo mã theo dõi trước khi tạo mới, kể cả khi loi_mang = 0, nên không tạo chuyến thứ hai. Không phải lỗi.

NGHIỆM THU: 3/5 mục có đủ bằng chứng (A2, A3, A4) · mục thiếu: A1 (đọc tài liệu Ahamove — tên miền không phân giải được từ máy mây), A5 (dòng thử tay; cong.js chay chạy sau soát)

CHƯA SOÁT ĐƯỢC: tài liệu / mã lỗi thật của Ahamove; màn quầy trên điện thoại; tu_chay/cong.js chay; Ahamove thật trả 5xx có tạo chuyến không.

BÀI HỌC:
- KHOÁ: dot_bien.py của mọi việc phải có ít nhất một đột biến cho mỗi luồng "phải KHÔNG đổi" trong kế hoạch.
- NGUYÊN TẮC (K1): chú thích liệt kê "mã X khi Y" phải grep mọi chỗ `throw loi('X'` trước khi viết.
- NGUYÊN TẮC (K4/K5): thêm trường trả về "cho quầy" thì grep client/src xem có màn nào đọc; không ai đọc thì ghi Phát hiện thay vì thêm trường thừa.
```
(Phần "Trả lời 8 mục" của báo cáo rút gọn: K3 đạt — chạy lại gốc 7 đạt · 23 hỏng; K4 6 chỗ loiAhamove, 3 chỗ goiTho, 3 chỗ so e.code, đều xử lý;
K5 các luồng hợp lệ giữ nguyên, lệch phiếu A1 giữ MAT_MANG là ĐÚNG; đường tiền không đụng; P1 dist khớp; đơn giản: ~30 dòng, chỉ `ly_do` thừa.)

## Vòng sửa 1
- ahamove.js chú thích đầu file: TU_CHOI ghi thêm "cả HTTP 200 mà thiếu token / thiếu km, phí".
- ke_hoach.md mục 2: bỏ `title` (code không đọc).
- dot_bien.py: thêm VS-mat-mang-thanh-ban (X3), VS-bo-lay-lai-token (K2), VS-huy-4xx-ban (U1) → 18/18 BẮT.
- trang_thai.md: thêm mục "Thử tay".
- Không sửa: log 401 khi lấy lại token (một dòng `status=401 ma=-` là thông tin đúng, hiếm); `ly_do` giữ vì phiếu A2 đòi (chưa màn nào đọc — ghi Phát hiện);
  A1 tài liệu Ahamove — mạng chặn, ghi CHƯA KIỂM (xem Phát hiện).

## Soát độc lập — vòng 2 (agent /ra-soat, chép phần kết luận nguyên văn)
```
KHÔNG ĐẠT
Nói ngắn: phần code đúng. Mình chạy lại thì đủ cả: bài thử đỏ trên gốc, 18/18 đột biến bị bắt, `--day-du` xanh, dist khớp src. Còn hai chỗ bài thử chưa khoá (mình dựng đột biến, cả hai đều SỐNG), trong đó có một chỗ là phép chặn SĐT lọt vào log. Hồ sơ cũng chưa ghi một chỗ lệch với sổ quyết định. Việc này không đụng tiền, điểm, ví, và code không lộ thông tin, nên làm luôn vòng sửa 2 được.

LỖI TÌM ĐƯỢC:
- cong_cu/thu_GIAOLOI1.js:164,168 + server/utils/ahamove.js:24 — Ca L3 tên là "mã trong thân là câu có dấu cách / là SĐT", nhưng SĐT lại đặt vào trường `title` … vế "đòi có chữ cái" `(?=.*[A-Za-z])` không có ca nào phủ. Đột biến gỡ vế đó SỐNG … Khuôn K3. Cách sửa: thêm ca `{ code: SDT_LO }` → `ma=-`, kèm đột biến gỡ vế đó.
- server/utils/ahamove.js:23 `m?.code ?? m?.error_code` — không ca nào phủ `error_code`. Đột biến SOAT-bo-error_code SỐNG. Khuôn K3. Gọn hơn là bỏ hẳn, chỉ đọc `code`.
- QUYET_DINH_CHU_QUAN.md:385–387 (30.11) ghi "khách / nhân viên xác nhận chữ Ahamove hiểu + km + phí rồi mới thanh toán". Phiếu A3 bỏ dòng chữ đó ở quầy … thiếu dòng Phát hiện để chat sửa sổ. Khuôn K6 / K1.
- viec/GIAO-LOI-1/trang_thai.md:96 ghi "`ly_do` giữ … (chưa màn nào đọc — ghi Phát hiện)", nhưng mục Phát hiện không có dòng nào về `ly_do`. Khuôn K1 / K4.
- viec/GIAO-LOI-1/trang_thai.md:42–44 — số trong mục Kiểm vẫn ghi "trên 9359c638", chưa ghi lại cho HEAD 1dc48e43. Nhẹ.

NGHI NGỜ:
- server/utils/giaoHang.js:310–315 — khi `docChuyen` hỏng (gồm cả 5xx) vẫn trả chữ riêng "Không đọc được chuyến cũ ở Ahamove — thử lại" … nên ghi Phát hiện.
- ahamove.js:42 — log `[GIAO] ahamove_loi` cũng chạy ở các đường đọc lại định kỳ … chỉ làm log ồn.
- cong_cu/thu_GIAOLOI1.js:252–256 — M1–M3 chỉ dò chuỗi … phiếu A4 chỉ đòi chuỗi, nên mình chấp nhận.
- Huỷ chuyến khi Ahamove 5xx đổi từ 409 sang 502 … grep client/src "AHAMOVE_KHONG_HUY" ra 0 chỗ, nên màn không gãy.

NGHIỆM THU: 3/5 mục đủ bằng chứng · mục thiếu: A1 (một phần — vế "không in SĐT" chưa khoá; phần tài liệu: cách xử lý CHƯA KIỂM chấp nhận được), A5 (một phần — cong.js chay chưa chạy, để sau soát)

CHƯA SOÁT ĐƯỢC: tài liệu / mã lỗi thật Ahamove; màn quầy trên điện thoại; tu_chay/cong.js chay; Ahamove thật trả 502/504 lúc tạo chuyến đã tạo chưa.

BÀI HỌC:
- KHOÁ: phép lọc chặn lộ thông tin có nhiều vế thì mỗi vế một ca + một đột biến riêng, và dữ liệu nguy hiểm phải đặt đúng TRƯỜNG mà code đọc.
- NGUYÊN TẮC (K6): ke_hoach §0 ghi một dòng "đã đọc QUYET_DINH_CHU_QUAN.md" kèm grep từ khoá của màn hoặc chữ sắp đổi. Lệch thì ghi Phát hiện.
- NGUYÊN TẮC (K3 / đơn giản): trường đọc "phòng hờ" khi chưa có tài liệu (`error_code`) thì hoặc có ca, hoặc bỏ.
- NGUYÊN TẮC (K1): viết "ghi Phát hiện" trong mục Vòng sửa thì grep lại mục Phát hiện xem dòng đó đã có thật chưa.
```

## Vòng sửa 2
- ahamove.js `maLoiAha`: bỏ `error_code` (chỉ đọc `code`).
- thu_GIAOLOI1.js: L3 đặt chữ có địa chỉ vào `code`; thêm L3b `{ code: SĐT }` → `ma=-` (31 ca). Chạy lại trên gốc 433c413: 7 đạt · 24 hỏng (L3, L3b đỏ); HEAD: 31 đạt · 0 hỏng.
- dot_bien.py: thêm VS-bo-ve-chu-cai (bắt ở L3b); sửa mẫu VS-ma-tho theo tên ca mới → 19/19 BẮT, đối chứng 31 · 0.
- Phát hiện: thêm lệch sổ quyết định 30.11, `ly_do` chưa ai đọc, chữ "Không đọc được chuyến cũ", log ồn.
- `npm test -- --day-du`: PASS 151 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có sẵn packages.js:196); "dist đã commit KHỚP với src hiện tại".

## Soát độc lập — vòng 3 (agent /ra-soat, vòng CUỐI; chép phần kết luận nguyên văn)
```
KHÔNG ĐẠT (chỉ còn lỗi NHẸ, nên làm được vòng sửa 4)
Tóm tắt: phần code đúng. … Bài thử ĐỎ trên gốc 433c413: 7 đạt · 24 hỏng … Trên HEAD 132e5006: 31 đạt · 0 hỏng. dot_bien.py: đối chứng xanh, bắt được 19/19 đột biến. npm test -- --day-du: PASS 151 · FAIL 0 · CẢNH BÁO 1 …
Không có lỗi nào đụng tiền, điểm, ví, không lộ thông tin, không ra ngoài Phạm vi, không đụng file Cấm.

LỖI TÌM ĐƯỢC:
- server/utils/ahamove.js:21–24 (maLoiAha) — K3 — NHẸ. Vế trần độ dài {1,40} và vế typeof c === 'string' không có ca thử nào. SOAT-bo-tran-40: SỐNG. SOAT-bo-typeof: SỐNG … Cách sửa: thêm ca code dài 41 ký tự → ma=-, ca {} / {code: 123} → ma=-, kèm hai đột biến trên.
- viec/GIAO-LOI-1/trang_thai.md:57 (Phát hiện) — K1 / K4 — NHẸ. Vẫn ghi "Máy đọc `code` / `error_code` của thân". Vòng sửa 2 đã bỏ error_code.
- server/utils/ahamove.js:8 (chú thích đầu file) — K1 — NHẸ. AHAMOVE_MAT_MANG còn bị ném ở :45 (HTTP 2xx mà thân hỏng) và :97 (HTTP 200 không có mã chuyến).
- cong_cu/thu_GIAOLOI1.js:257 (ca M1) — K3 — NHẸ. Tên ca `có "Cách quán {cho.km} km · {vnd(cho.phi)}"`, máy kiểm `Cách quán <b>{cho.km} km</b> · {vnd(cho.phi)}`.
- viec/GIAO-LOI-1/ke_hoach.md:48–49 (mục 5 Đột biến) — K1 — NHẸ. Tên đột biến không khớp dot_bien.py; chỉ kể 8/19.

NGHI NGỜ: 401 / 403 từ khoá sai, 401 lần hai, token 200 rỗng → quầy vẫn đọc "Ahamove không nhận địa chỉ này" (Phát hiện (a), nên mở phiếu sau AHAMOVE_KHOA_SAI) · huỷ chuyến hết giờ / đứt mạng giờ hiện chữ bận, không có ca riêng (U2 chỉ 503) · ly_do chưa màn nào đọc.

NGHIỆM THU: 4/5 mục có bằng chứng · mục thiếu: A5 (một phần — node tu_chay/cong.js chay chạy sau soát)

CHƯA SOÁT ĐƯỢC: tài liệu và mã lỗi thật của Ahamove (mạng chặn); Ahamove thật trả 502 / 504 lúc tạo chuyến thì chuyến đã được tạo chưa; màn quầy trên điện thoại; tu_chay/cong.js chay.

BÀI HỌC:
- KHOÁ: dot_bien.py tự sinh đột biến "gỡ từng vế" cho mọi regex hay điều kiện && của một bộ lọc chống lộ thông tin.
- NGUYÊN TẮC (K1 / K4): vòng sửa bỏ một trường hay một hành vi thì grep cả viec/<MÃ>/ tìm mọi câu còn nhắc đến nó, kể cả mục Phát hiện.
- NGUYÊN TẮC (K1): chú thích liệt kê "mã X khi Y" phải grep mọi throw loi('X' cho TỪNG mã trong danh sách.
- NGUYÊN TẮC (K3): tên ca trích chuỗi thì trích đúng chuỗi máy kiểm.
```

## Vòng sửa 4 (LUAT_XAY_APP §6.5 — lần soát cuối chỉ còn lỗi NHẸ, không gọi agent soát nữa)
- thu_GIAOLOI1.js: thêm L5 (`code` 41 ký tự → `ma=-`), L5b (đúng 40 ký tự → in nguyên — ca ngay dưới trần), L6 (thân `{}` → `ma=-`),
  L6b (`code: true` → `ma=-`; ca `{code: 123}` soát gợi ý không bắt được gỡ `typeof` vì "123" không có chữ cái, và `{}` rơi về `undefined` → `-`
  dù gỡ — đã thử: VS-bo-typeof SỐNG với `{code: 12345}`, BẮT với `true`); tên ca M1 trích đúng chuỗi máy kiểm. 35 ca.
- dot_bien.py: thêm VS-bo-tran-40 (bắt ở L5), VS-bo-typeof (bắt ở L6b) → 21/21 BẮT, đối chứng 35 · 0.
- ahamove.js chú thích đầu file: MAT_MANG ghi thêm "cả HTTP 2xx mà thân hỏng / tạo chuyến 200 không mã" (grep `throw loi('AHAMOVE_MAT_MANG'` = 3 chỗ: :38, :45, :97).
- ke_hoach.md mục 5: trỏ tới `dot_bien.py --liet-ke`, ghi đúng tên ba đột biến phiếu A4 đòi.
- trang_thai.md Phát hiện: bỏ chữ `error_code`.
- Chạy lại: bài trên gốc 433c413 → 7 đạt · 28 hỏng (bang_chung_do.txt, SỐ CA 35); HEAD → 35 đạt · 0 hỏng; `npm test -- --day-du` PASS 151 · FAIL 0 ·
  CẢNH BÁO 1, dist khớp src.
- Không sửa (NGHI NGỜ vòng 3): token hỏng → chữ "không nhận địa chỉ" (ngoài phiếu, Phát hiện (a)); huỷ chuyến hết giờ → chữ bận (cùng nhánh
  `loiAhamove` đã có ca B9 / T1 cho báo phí).

SOÁT LẦN CUỐI: chat soát thay

## Bài học
- KHOÁ (ngoài Phạm vi — đề xuất): `tu_chay/` khuôn `dot_bien.py` — với mỗi bộ lọc chống lộ thông tin (regex / chuỗi `&&`), bắt buộc một đột biến
  "gỡ vế" cho TỪNG vế; cổng A17/A18 đếm số vế ↔ số đột biến. Ca đỏ: dot_bien.py của việc này ở 132e5006 (19 đột biến) — gỡ `{1,40}` hoặc `typeof`
  SỐNG. Lý do: 3 vòng soát liên tiếp đều tìm thêm một vế sống (title / chữ cái → trần 40 / typeof).
- KHOÁ (ngoài Phạm vi — đề xuất): hook mở phiên / `kiem_tra_truoc_khi_giao.js` — kho nông (`git rev-parse --is-shallow-repository` = true) thì báo
  rõ "kho nông — chạy git fetch --unshallow" thay vì để thu_BH2 / thu_NDAPI1 đỏ với `bad revision`. Ca đỏ: kho mở phiên này (nông) → `npm test`
  FAIL 2 không liên quan mã (K2 — phép báo đỏ khi code đúng).
- NGUYÊN TẮC (đề xuất K3, KHUON_LOI.md đang 119/120 dòng → gộp vào dòng "Bổ sung 11.11 — K3"): ca thử bộ lọc chống lộ phải đặt dữ liệu nguy hiểm
  ĐÚNG TRƯỜNG code đọc, và chọn giá trị mà khi gỡ vế thì kết quả LỘ RA được (`undefined` rơi về mặc định `-` che lỗi; `"123"` không qua vế chữ cái).
  Đã gây: GIAO-LOI-1 L3 đặt SĐT vào `title`; ca `{code: 12345}` không bắt gỡ `typeof`.
- NGUYÊN TẮC (đề xuất K1/K6): kế hoạch ghi một dòng "đã đọc QUYET_DINH_CHU_QUAN.md — grep <chữ sắp đổi>". Đã gây: GIAO-LOI-1 bỏ chữ "Ahamove hiểu"
  mà sổ 30.11 ghi nhân viên xác nhận chữ đó — soát vòng 2 mới bắt.
- NGUYÊN TẮC (đề xuất cho chat soạn phiếu, K5): phiếu đổi MÃ lỗi phải liệt kê nơi đang rẽ nhánh theo mã đó. Đã gây: phiếu A1 "hết giờ → AHAMOVE_BAN"
  sẽ làm gọi xe bỏ nhánh "chưa rõ đã gọi xe chưa" (loi_mang) — máy giữ MAT_MANG, ghi Phát hiện.
- BỎ: người gác chặn `curl`, `git worktree`, lệnh ghép (B-PHANTICH), chạy bài thử có cụm bí mật khi chưa commit (B-BIMAT-CHU) — luật đã có, làm lại đúng
  dạng ngay (commit trước rồi chạy; `git archive | tar` thay worktree). Một lần, không đổi gì.

## Báo cáo 7 mục
```
VIỆC:        GIAO-LOI-1 — Lời báo lỗi Ahamove đúng nguyên nhân + "Cách quán X km"
ĐÃ SỬA:      server/utils/ahamove.js laBan + maLoiAha + goiTho (nhánh !r.ok) — 5xx / 429 / 408 → AHAMOVE_BAN, 4xx khác → TU_CHOI; log [GIAO] ahamove_loi status + mã
             server/utils/giaoHang.js CHU_AHAMOVE / LY_DO_AHAMOVE / chuAhamove / loiAhamove(e, chuTuChoi) + goiXe (chữ thẻ + chữ trả gọi xe)
             server/routes/giao-hang.js tra — thêm ly_do CHỈ ở cửa quầy
             client/src/pages/BanHang/KhungGiao.jsx dòng xác nhận → "Cách quán <b>{km} km</b> · {phí}" + build client/dist
             cong_cu/thu_GIAOLOI1.js (35 ca) + kiem_tra_truoc_khi_giao.js (THÊM một dòng chayBaiThat)
BÀI THỬ:     chạy trên bản chưa vá (git archive 433c413) → ĐỎ 7 đạt · 28 hỏng (B1–B9, L1, L3–L6b, KH1–KH2, H1, X1–X2, U2, M1–M3, T1); sau khi vá → XANH 35 · 0.
             Đột biến 21/21 BẮT (đối chứng xanh). npm test -- --day-du PASS 151 · FAIL 0 · CẢNH BÁO 1 (có sẵn, packages.js:196).
ĐÃ RÀ K4:    grep "loiAhamove" giaoHang.js → 6 chỗ gọi, đi qua hàm chung; goiTho → 3 chỗ (estimates/orders, token, gợi ý địa chỉ) cùng phân loại;
             grep "e.code === 'AHAMOVE_" server/ → giaoHang.js 4 chỗ, đã xét (MAT_MANG gọi xe giữ, TU_CHOI huỷ giữ); kq.loi.body → routes/giao-hang.js (ly_do)
             + routes/kh/giao.js (giữ { error, code }, ca KH1–KH2); chữ cũ trong cong_cu/ = 0.
CHƯA KIỂM:   (1) tài liệu mã lỗi Ahamove (developers.ahamove.com bị mạng chặn) — chưa xếp mã lỗi nào trong thân 4xx vào "bận"; chưa biết thân lỗi thật có
             trường `code` không (log ma= sẽ cho biết). (2) Ahamove THẬT: chỉ thử bằng máy chủ giả. (3) Màn quầy trên điện thoại (thử tay ở trên).
             (4) Ahamove thật trả 502/504 lúc tạo chuyến có tạo chưa — chỉ suy từ code (taoChuyenMoi tra mã theo dõi trước khi tạo lại).
             (5) Token hỏng (401/403 khoá sai) vẫn ra chữ "không nhận địa chỉ" — ngoài phiếu, Phát hiện (a).
GIT:         xem mục Cổng ở cuối file (git log --oneline -2 ghi sau commit cuối)
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 3 · BỎ 1 — chi tiết ở ## Bài học
```

## Cổng (bước 11.4)
`node tu_chay/cong.js chay . 433c413^ HEAD viec/GIAO-LOI-1` ở HEAD 64a7d07e, cây sạch:
✓ CỔNG CHẠY ĐẠT

GIT (git log --oneline -2 lúc kiểm):
64a7d07e GIAO-LOI-1: vong sua 4 — bang chung, bai hoc, bao cao 7 muc
7260869f GIAO-LOI-1: vong sua 4 — ca L6b code true khoa ve kiem kieu chu

HEAD ĐÃ KIỂM: 64a7d07e

## Chat bàn 44 soát lần cuối (02.12.2026 07:10)
- Đọc diff code: ahamove.js `laBan` (5xx / 429 / 408 → AHAMOVE_BAN) + `maLoiAha` (chỉ in mã ngắn, không in thân); giaoHang.js `CHU_AHAMOVE` một chỗ, `ly_do`
  CHỈ ở cửa quầy (routes/giao-hang.js); KhungGiao "Cách quán X km · phí". Giữ AHAMOVE_MAT_MANG cho hết giờ / đứt mạng (goiXe cần để kiểm chuyến trước khi gọi lại) — chat đồng ý.
- Ghép main 159e8aed (#125, #126 KHO-THE-1): xung đột chỉ ở client/dist → build lại. Trên head: GIAOLOI1 35/0 · GIAOTOADO1 38/0 · GIAO1 137/0 · GIAO2 30/0 · GIAO3 47/0 ·
  GIAO4 24/0 · KHMUA2 72/0 · KHOTHE1 104/0. `--day-du` PASS 152 · FAIL 1 (thu_NDAPI1 — môi trường hộp cát chat, y trên main).
- Phát hiện chat (cho phiếu sau, KHÔNG thuộc việc này — có từ trước): tạo chuyến mà Ahamove trả 502 / 504 vẫn coi là "chưa tạo" (như TU_CHOI cũ) — cổng trung gian
  có thể đã chuyển yêu cầu → nguy cơ gọi trùng xe; nên xử như MAT_MANG (kiểm theo mã theo dõi trước khi gọi lại). Cùng phiếu: mã AHAMOVE_KHOA_SAI (401 / 403).
- Sổ quyết định 30.11 ("nhân viên xác nhận chữ Ahamove hiểu + km + phí") → chat sửa phần quầy ở lần ghi sổ kế tiếp (chủ quán đã đồng ý phiếu 01.12).

HEAD ĐÃ KIỂM: 4690e1a9
