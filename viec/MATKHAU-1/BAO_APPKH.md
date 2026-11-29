# POS → App KH: đăng nhập bằng mật khẩu (MATKHAU-1, hợp đồng `/api/kh` v22)

Gửi chat App KH (qua chủ quán). Nguồn chính xác: `HOP_DONG_API_KH.md` mục "Ghi chú v22" — file này chỉ tóm tắt để App làm việc KH-MK-1.

## 1. Màn đăng nhập — MỘT kiểu cho mọi SĐT
- Ô **SĐT** + ô **mật khẩu** + nút **Đăng nhập** + nút phụ **"Đăng nhập bằng mã"** (đường cũ: `xin-ma` → `xac-minh`).
- `POST /api/kh/dang-nhap/mat-khau { sdt, mat_khau }` → `{ token, khach }` (giống hệt `xac-minh`).
- Sai bất cứ kiểu gì (SĐT chưa có tài khoản, chưa đặt mật khẩu, sai mật khẩu, để trống) → 400 `MAT_KHAU_SAI`, cùng một lời.
  App **không** đoán "SĐT này chưa đăng ký" — chỉ hiện nguyên `error` và gợi ý "Đăng nhập bằng mã".
- Sai 5 lần / SĐT (hoặc 20 lần / mạng) trong 15 phút → 429 `QUA_NHIEU_LAN`: hiện `error`, gợi ý "Đăng nhập bằng mã".
- Khách MỚI (chưa có tài khoản) vẫn đăng ký bằng mã như cũ (`xac-minh` với `ten`, `xung_ho`). Ghi rõ "nhập SĐT có Zalo" vì mã gửi qua Zalo.

## 2. Đặt / đổi mật khẩu — `PUT /api/kh/mat-khau { mat_khau_moi, mat_khau_cu? }`
- `GET /toi` có `co_mat_khau`: `false` → nút **"Đặt mật khẩu"** (chỉ một ô mật khẩu mới + gõ lại — App tự so hai ô); `true` → **"Đổi mật khẩu"**
  (ô mật khẩu cũ + mới + gõ lại).
- Gợi ý sau đăng ký bằng mã: nếu `co_mat_khau: false` thì mời khách đặt mật khẩu để lần sau khỏi chờ mã.
- Luật (máy chủ kiểm, App nên báo trước cho nhanh): ≥ 6 ký tự, không toàn một ký tự lặp (111111), không trùng SĐT → `MAT_KHAU_YEU` / `MAT_KHAU_TRUNG_SDT`.
- Thành công → câu trả có `token` MỚI: App **thay token đang lưu ngay**. Mọi máy khác của khách bị đăng xuất (401) — đúng ý.
- Đổi mà thiếu mật khẩu cũ → `CAN_MAT_KHAU_CU`; sai → `MAT_KHAU_SAI` (tính vào 5 lần sai).

## 3. Quên mật khẩu
"Quên mật khẩu?" → "Đăng nhập bằng mã" → ngay sau khi vào được (trong **10 phút**) mở màn đặt mật khẩu mới **không cần mật khẩu cũ** (gửi `PUT /mat-khau`
chỉ với `mat_khau_moi`, bằng token vừa nhận từ `xac-minh`). Quá 10 phút → `CAN_MAT_KHAU_CU` → bảo khách đăng nhập bằng mã lại.
Chủ quán / quản lý cũng có nút "Xoá mật khẩu App" ở quầy: khách bị đăng xuất, đăng nhập bằng mã rồi đặt lại.

## 4. PIN 4 số (xác nhận trả tiền) — `PUT /api/kh/pin { pin, pin_lai, pin_cu? }`
- Chưa có PIN → đặt như cũ (không cần gì thêm).
- **ĐỔI PIN** (đã có PIN) → phải gửi `pin_cu`. Thiếu → `CAN_PIN_CU`; sai → `PIN_SAI`; sai 5 lần → 423 `PIN_DANG_KHOA` (15 phút, chung với lúc trả tiền).
- **Quên PIN** → "Đăng nhập bằng mã" → trong 10 phút đặt PIN mới **không cần PIN cũ**.
- Chưa có PIN mà App vẫn gửi `pin_cu` (màn luôn có ô PIN cũ) → máy chủ bỏ qua `pin_cu`, đặt lần đầu bình thường.
- **Quên CẢ mật khẩu lẫn PIN:** sau "Đăng nhập bằng mã", đặt PIN mới TRƯỚC rồi mới đặt mật khẩu — đặt mật khẩu cấp token mới KHÔNG còn quyền
  "vừa xác minh mã", nên làm ngược thì phải xin mã lần nữa mới đặt được PIN.
- Thay đổi so với v21: App cũ gửi đổi PIN không kèm `pin_cu` sẽ nhận `CAN_PIN_CU` — cần thêm ô "PIN cũ" + lối "Quên PIN".

## 5. Giữ đăng nhập
Token sống **90 ngày** (trước là 30). `POST /gia-han` giữ như cũ. Token 30 ngày đang có trên máy khách vẫn chạy tới hạn. Gặp 401 bất kỳ lúc nào → về
màn đăng nhập (có thể do khách vừa đổi mật khẩu ở máy khác hoặc quầy vừa xoá mật khẩu).

## 6. Mã lỗi mới
`MAT_KHAU_SAI` · `MAT_KHAU_YEU` · `MAT_KHAU_TRUNG_SDT` · `CAN_MAT_KHAU_CU` · `CAN_PIN_CU` (đều 400). Hiện nguyên `error`.
