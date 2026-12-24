# Thư POS → App KH — OTP-QUAY-2 (hợp đồng v67, số tạm)

Chủ quán chuyển giúp sang chat App KH sau khi việc này được gộp.

**Việc gì:** từ nay, khi mã nhân viên cấp tại quầy được dùng để vào một tài khoản ĐÃ CÓ (đã dùng App, có số dư, điểm, đơn…), POS báo cho chủ tài khoản biết — để nếu không phải chính họ thì họ đổi
mật khẩu / PIN ngay.

**App nhận được gì (không cửa mới, không trường mới, App cũ chạy nguyên):**
1. `GET /api/kh/thong-bao` có thêm một loại tin: `id` = `"q<số>"`, `nhom: "tai_khoan"` (giá trị mới), `tieu_de: "Đăng nhập bằng mã tại quầy"`,
   `noi_dung: "Tài khoản của bạn vừa đăng nhập bằng mã cấp tại quầy lúc HH:mm dd/mm."`, `het_han: null`, `mo: "trang_chu"`.
2. Tin đẩy cùng chữ: APNs `{ aps: { alert: { title, body }, sound: "default" }, loai: "dang_nhap_quay" }`; Web Push `{ tieu_de, noi_dung, loai: "dang_nhap_quay" }`.

**Đề nghị App (tuỳ App quyết):** hiện tin `nhom: "tai_khoan"` như tin thường; nếu tiện thì thêm một dòng "Không phải bạn? Đổi mật khẩu" dẫn tới màn đổi mật khẩu.
Chi tiết: `HOP_DONG_API_KH.md` → "Ghi chú v67".
