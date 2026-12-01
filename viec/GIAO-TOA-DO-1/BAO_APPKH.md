# GIAO-TOA-DO-1 → App KH (ghi ngắn cho chat viết thư khi gộp)

- Cửa: `POST /api/kh/giao/bao-phi` trả thêm `toa_do`: `{ lat, lng }` hoặc `null`. Hợp đồng `HOP_DONG_API_KH.md` v25 (số lấy theo main 7e14544 —
  ANH-MON-2 gộp trước thì chat đổi số), "Ghi chú v25".
- Nghĩa: ĐÚNG điểm POS đã lưu cho báo phí đó = điểm Ahamove tính `km` và cho tài xế tới khi gọi xe (gợi ý: toạ độ gợi ý; chữ: toạ độ Ahamove trả ở báo phí).
- `null` khi Ahamove không trả toạ độ, thiếu một nửa, hoặc ngoài khung Việt Nam (lat 8–24, lng 102–110) → App ẩn "Xem chỗ ghim".
- App KHÔNG lưu, KHÔNG gửi lại `toa_do`; đơn vẫn chỉ gửi `ma_bao_phi`. `km`, `phi`, `can_xac_nhan`, hạn, mã lỗi: không đổi.
- CHƯA BIẾT: Ahamove THẬT có trả lat/lng trong trả lời báo phí (cách chữ) hay không — tài liệu Ahamove không hứa. Log máy chủ `[GIAO] toa_do co|khong`
  mỗi lần báo phí sẽ cho biết (khi quán đang ở cách chữ — cách gợi ý luôn `co` vì toạ độ là của gợi ý); nếu luôn `khong` thì cách chữ sẽ luôn `null`.
