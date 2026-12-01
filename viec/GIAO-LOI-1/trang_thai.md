# GIAO-LOI-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/GIAO-LOI-1 · cây sạch · HEAD 433c413 = FETCH_HEAD 433c413 (bằng nhau, không kéo).
- `git log --oneline -3` lúc mở phiên:
  - 433c413 PHIEU: GIAO-LOI-1 — loi Ahamove dung nguyen nhan (May chu Ahamove dang ban...) + Cach quan X km (Opus, viec thuong) — chat ban 44
  - 4d9852b Merge pull request #125 from pos-tuquyduong/viec/SO-QUYET-DINH-2
  - 639f05d SO-QUYET-DINH-2: trang thai, HEAD DA KIEM 512e7540
- Kho mở ở dạng nông → `npm test` đỏ 2 phép chỉ vì thiếu lịch sử (thu_BH2 `bad revision cbbb809`, thu_NDAPI1 so với gốc) → `git fetch -q --unshallow
  origin viec/GIAO-LOI-1` (chỉ tải lịch sử) → xanh. Không đổi mã nào vì hai phép đó.

## Chỗ vá → đột biến (`viec/GIAO-LOI-1/dot_bien.py`, 15 đột biến)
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

Tên đột biến: VS-5xx-tu-choi, VS-nguong-499, VS-thieu-429, VS-thieu-408, BV-phan-loai, BV-log, VS-log-than, VS-ma-tho, VS-doi-chu,
VS-mat-mang-tu-choi, VS-ly-do-vao-body, BV-ly-do-quay, VS-goi-xe-chu-dia-chi, VS-the-chu-cu, BV-man.

Kết quả (9359c638): `ĐỐI CHỨNG (bản chưa đột biến): XANH · 30 đạt · 0 hỏng` · `TỔNG 15 đột biến · BẮT 15 · SỐNG 0 · HỎNG 0 · LẠC 0`.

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
