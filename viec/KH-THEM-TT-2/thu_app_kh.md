# Thư POS → App KH — hoàn một phần, tiền đền, "Bạn đã trả thực" (hợp đồng v75)

Chủ quán chuyển giúp sang chat App KH sau khi việc này được gộp.

**Việc gì:** trước đây đơn chưa huỷ mà quán hoàn một phần vào tài khoản, hoặc đền một món hỏng, thì App không có số để hiện. Từ v75 có đủ. Chỉ THÊM trường — App đang chạy không phải sửa gì.

**Trường mới** (có ở cả `GET /don` từng đơn và `GET /don/:ma`; luôn là số nguyên đồng, chưa có gì thì `0`):
1. `hoan_vao_tai_khoan_mot_phan` — quán đã hoàn vào tài khoản khách, khi đơn CHƯA huỷ. Đơn đã huỷ thì số này là `0`, App đọc `hoan_vao_tai_khoan` như cũ → không bao giờ cộng hai lần.
2. `den_bu` — tiền quán đền vào tài khoản cho đơn này (món hỏng, giao sai…), mọi trạng thái đơn.

**Đổi cách tính một trường cũ:** `da_tra_sau_hoan` (chỉ ở `GET /don/:ma`) nay trừ thêm tiền đền: đã trả − đã hoàn − đã đền, không âm. Đơn không có tiền đền thì đúng số như trước.

**App nên hiện (số `0` thì ẩn dòng):**
- "Quán đã hoàn 15.000đ vào tài khoản của bạn" ← `hoan_vao_tai_khoan_mot_phan`
- "Quán đã đền 10.000đ vào tài khoản của bạn" ← `den_bu`
- "Bạn đã trả thực 30.000đ" ← `da_tra_sau_hoan`, CHỈ khi `tien_trinh` khác `da_huy` (ở đơn đã huỷ số này không trừ tiền hoàn lúc huỷ).
- Hoàn tiền mặt / chuyển khoản vẫn ở `hoan_ngoai[]`.

**Ví dụ** đơn 55.000: đền 10.000 rồi hoàn 15.000 vào tài khoản → `15000`, `10000`, `da_tra_sau_hoan` `30000`. Bảng đủ bảy trường hợp ở `HOP_DONG_API_KH.md` → "Ghi chú v75".

**Không nằm trong các trường này:** tiền về ví mẹ, và tiền trả lại khi quán kết thúc gói (xem `GET /vi`, dòng `hoan_don`).
