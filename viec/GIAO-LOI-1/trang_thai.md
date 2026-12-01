# GIAO-LOI-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/GIAO-LOI-1 · cây sạch · HEAD 433c413 = FETCH_HEAD 433c413 (bằng nhau, không kéo).
- `git log --oneline -3` lúc mở phiên:
  - 433c413 PHIEU: GIAO-LOI-1 — loi Ahamove dung nguyen nhan (May chu Ahamove dang ban...) + Cach quan X km (Opus, viec thuong) — chat ban 44
  - 4d9852b Merge pull request #125 from pos-tuquyduong/viec/SO-QUYET-DINH-2
  - 639f05d SO-QUYET-DINH-2: trang thai, HEAD DA KIEM 512e7540
- Kho mở ở dạng nông → `npm test` đỏ 2 phép chỉ vì thiếu lịch sử (thu_BH2 `bad revision cbbb809`, thu_NDAPI1 so với gốc) → `git fetch -q --unshallow
  origin viec/GIAO-LOI-1` (chỉ tải lịch sử) → xanh. Không đổi mã nào vì hai phép đó.

## Chỗ vá → đột biến (`viec/GIAO-LOI-1/dot_bien.py`, 18 đột biến)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| ahamove.js `laBan` — 5xx / 429 / 408 → AHAMOVE_BAN | VS-5xx-tu-choi · VS-nguong-499 · VS-thieu-429 · VS-thieu-408 · BV-phan-loai | B1 · B6 · B4 · B5 · B1 |
| ahamove.js log `[GIAO] ahamove_loi` | BV-log · VS-log-than | L1 · L2 |
| ahamove.js `maLoiAha` — chỉ một từ có chữ cái | VS-ma-tho | L3 |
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
VS-huy-4xx-ban.

Kết quả sau vòng sửa 1: `ĐỐI CHỨNG (bản chưa đột biến): XANH · 30 đạt · 0 hỏng` · `TỔNG 18 đột biến · BẮT 18 · SỐNG 0 · HỎNG 0 · LẠC 0`.

## Thử tay (chủ quán, trên điện thoại / máy quầy — sau khi gộp và Render chạy bản mới)
1. Bán hàng › Giao hàng · Ahamove › gõ địa chỉ › Tính phí → thấy dòng "Cách quán X km · <phí>" (không còn "Ahamove hiểu"), nút "Đúng địa chỉ" / "Sửa lại" như cũ.
2. Lúc Ahamove bận thật (hoặc thử Tính phí khi mạng chập chờn) → lời báo là "Máy chủ Ahamove đang bận — đợi 1 phút rồi bấm lại".
3. Gõ địa chỉ vô nghĩa (vd "abcde") → Tính phí → nếu Ahamove không nhận: "Ahamove không nhận địa chỉ này — ghi rõ số nhà, phường rồi bấm lại".


## Kiểm
- `node cong_cu/thu_GIAOLOI1.js` trên gốc 433c413: 7 đạt · 23 hỏng (bang_chung_do.txt); trên 9359c638: 30 đạt · 0 hỏng.
- `npm test`: PASS 147 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có sẵn: packages.js:196 GET có lệnh ghi — không phải việc này).
- `npm test -- --day-du`: PASS 151 · FAIL 0 · CẢNH BÁO 1; "dist đã commit KHỚP với src hiện tại".

## Phát hiện
- PHIẾU A1 ghi "hết giờ / đứt mạng → mã AHAMOVE_BAN". Máy GIỮ mã `AHAMOVE_MAT_MANG` cho hết giờ / đứt mạng vì goiXe (giaoHang.js, nhánh
  `e.code === 'AHAMOVE_MAT_MANG'`) dựa vào mã này để ghi `loi_mang = 1` → lần bấm sau kiểm chuyến theo mã theo dõi trước khi gọi mới (Cấm đổi cách gọi xe).
  Người dùng vẫn thấy ĐÚNG chữ bận (A4 — ca B9, T1); `ly_do` = `mat_mang` (một trong ba giá trị phiếu liệt kê).
- Tài liệu Ahamove (developers.ahamove.com) KHÔNG tải được từ máy mây (người gác chặn curl; agent đọc web: không phân giải được tên miền) → chưa xếp
  mã lỗi nào trong thân 4xx vào "bận". Máy đọc `code` / `error_code` của thân và ghi log `ma=` — khi quầy gặp lỗi thật, log Render sẽ cho biết mã thật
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
