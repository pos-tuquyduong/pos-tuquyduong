# Cài tài khoản nhận chuyển khoản riêng cho Sami — hướng dẫn chủ quán (CONG-HO-1)

**Việc này là gì:** từ nay mỗi hộ kinh doanh có tài khoản nhận tiền riêng. Lúc Sami đang bán, mã QR khách quét sẽ trỏ vào **tài khoản của Sami**;
tiền về tài khoản Sami thì máy tự báo "đã thu" và ghi đơn cho Sami. Tứ Quý Đường vẫn chạy y như hôm nay — **không phải cài lại gì cho Tứ Quý Đường**.

**Bạn chỉ làm 4 việc:** (1) lấy thông tin ở Tingee, (2) dán vào Render, (3) xem dòng "Cổng QR" ở Cài đặt, (4) thử một đơn nhỏ.
Không phải sửa phần mềm. Chưa làm xong thì lúc Sami bán, máy báo "chưa cài tài khoản nhận chuyển khoản tự động — thu tiền mặt", không bao giờ
lấy nhầm tài khoản Tứ Quý Đường.

> **Khoá bí mật (Secret Token) chỉ dán vào Render — không dán vào chat, không gửi tin nhắn, không chụp màn hình gửi ai.**

## Bước 0 — xem số hộ của Sami

1. Mở POS → **Cài đặt** → **PIN chủ quán** → bấm **Vào Cài đặt riêng** (gõ PIN chủ quán) → khối **Hộ kinh doanh**.
2. Tìm dòng của Sami, dạng `Hộ 2 · Sami 15`. Con số sau chữ "Hộ" là **số hộ** (thường là `2`).
3. Ghi nhớ số đó. Dưới đây viết `2`; nếu số hộ của Sami khác thì thay `2` bằng số đó ở mọi tên biến.

## Bước 1 — lấy thông tin ở Tingee

Sami dùng tài khoản Tingee riêng hay chung tài khoản Tingee với Tứ Quý Đường đều được — máy chạy cả hai kiểu.

1. Vào trang Tingee (`app.tingee.vn`), đăng nhập tài khoản Tingee mà bạn liên kết với tài khoản ngân hàng của Sami.
2. Ở phần tài khoản nhận tiền: kiểm tra tài khoản ngân hàng của Sami đã liên kết xong. Chép lại:
   - **Số nhận tiền** của Sami (số tài khoản ảo dạng `VQR…` nếu có; không có số ảo thì là số tài khoản gốc) — viết liền, không dấu cách.
   - **BIN ngân hàng** của số đó (6 chữ số; MB Bank là `970422`; ngân hàng khác thì xem trên màn Tingee hoặc hỏi Tingee).
3. Mục **API Credentials**: chép **Client ID** và **Secret Token**.
   - Dùng chung tài khoản Tingee với Tứ Quý Đường → hai giá trị này giống của Tứ Quý Đường, vẫn dán đủ cho Sami.
4. Mục **Webhook** (chỉ làm khi Sami dùng **tài khoản Tingee riêng**; dùng chung thì bỏ qua — địa chỉ đã điền rồi):
   - URL: `https://www.pos-tuquyduong.io.vn/api/tingee/webhook` — **cùng một địa chỉ** với Tứ Quý Đường (có `www`).
   - Phạm vi sự kiện: **QR Code** · Loại áp dụng: Tất cả.
   - Kiểu chứng thực: **API Credentials**.
   - Bật gửi lại (Retry), lưu.
   - Tên nút / tên mục trên Tingee có thể khác một chút — xem trên màn, chọn mục có ý nghĩa giống như trên.

## Bước 2 — dán vào Render (chọn lúc **ngoài giờ bán**)

1. Vào Render → dịch vụ POS → **Environment**.
2. Thêm đúng 4 biến (tên viết HOA, đúng từng chữ; `2` là số hộ của Sami ở bước 0):

   | Tên biến | Giá trị |
   |---|---|
   | `TINGEE_HO2_CLIENT_ID` | Client ID của Sami |
   | `TINGEE_HO2_SECRET_TOKEN` | Secret Token của Sami (khoá bí mật) |
   | `TINGEE_HO2_SO_TK` | số nhận tiền của Sami |
   | `TINGEE_HO2_BIN` | BIN ngân hàng của số đó (6 chữ số) |

3. **Không sửa** các biến `TINGEE_CLIENT_ID`, `TINGEE_SECRET_TOKEN`, `TINGEE_SO_TK`, `TINGEE_BIN`, `CONG_QR` đang có — đó là của Tứ Quý Đường.
4. Lưu. Chờ Render khởi động lại (khoảng 1 phút).

## Bước 3 — xem dòng "Cổng QR" ở Cài đặt

Mở POS → **Cài đặt**. Dòng đầu màn hiện từng hộ, ví dụ:

- `Cổng QR: Tingee — Tứ Quý Đường ✓ · Sami 15 ✓` → cài đúng, sang bước 4.
- `Sami 15: chưa cài ✗` → thiếu hoặc gõ sai một biến (tên biến sai chữ, BIN không đủ 6 số, số nhận có dấu cách). Mở lại Render kiểm từng biến.
- `Sami 15: trùng số tài khoản với Tứ Quý Đường ✗` → bạn dán nhầm số nhận của Tứ Quý Đường vào `TINGEE_HO2_SO_TK`. Sửa lại cho đúng số của Sami.
  (Trong lúc trùng, máy không ra QR cho Sami — không bao giờ để tiền Sami chạy vào tài khoản Tứ Quý Đường.)

Dòng này **không hiện số tài khoản nào**, chỉ hiện đã cài hay chưa.

## Bước 4 — thử một đơn nhỏ (ngoài giờ bán)

1. Vào **Cài đặt** → **PIN chủ quán** → **Vào Cài đặt riêng** → khối **Hộ kinh doanh**, bấm đổi tay sang **Sami** (gõ PIN chủ quán).
2. Ở màn Bán hàng, tạo **một đơn thử 2.000đ**, chọn trả bằng **QR**.
3. Tự quét bằng app ngân hàng của bạn: kiểm tra tên người nhận là **Sami** (không phải Tứ Quý Đường), rồi chuyển.
4. Nhìn màn QR:
   - **Tự báo "đã thu" trong vài giây** → xong. Mở Lịch sử đơn: đơn thử ghi cho Sami.
   - **Không thấy sau 1 phút** → bấm "Xác nhận tay" cho đơn thử (tiền đã vào tài khoản Sami), rồi báo chat. Mở **Đối soát** xem có dòng
     CẦN XEM về khoản này không — dòng đó cho biết lý do (ví dụ số nhận gõ sai).
5. Đổi tay về hộ đang bán đúng giờ (hoặc để lịch tự đổi).

## Máy làm gì khi tiền về (để bạn yên tâm)

- Chỉ tin báo có chữ ký đúng khoá của một hộ; sai chữ ký → từ chối, không ghi gì.
- Tin báo được tính cho hộ nào là theo **khoá ký + số nhận tiền**: tiền vào tài khoản Sami chỉ chốt được đơn của Sami.
- Tiền vào tài khoản hộ A mà nội dung lại là đơn của hộ B (khách dùng lại ảnh QR cũ, tự gõ nội dung…) → **không chốt đơn**, Đối soát ghi
  "tiền vào tài khoản khác" ở **CẦN XEM** để bạn xem và xử lý.
- Đơn tạo lúc Sami bán thì luôn là đơn của Sami, kể cả khi tiền về sau lúc đã đổi sang Tứ Quý Đường.
- Tingee gửi lại cùng một giao dịch → chỉ tính một lần.
- Muốn thêm hộ thứ ba sau này: làm y như trên với `TINGEE_HO3_…` (số hộ 3), không phải sửa phần mềm.
