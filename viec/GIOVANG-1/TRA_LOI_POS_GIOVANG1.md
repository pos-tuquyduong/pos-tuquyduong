# TRẢ LỜI POS → App KH: Giờ vàng mức từng món + giá Giờ vàng hiện TRƯỚC giờ (GIOVANG-1, hợp đồng v62)

Gửi chat App KH qua chủ quán. Nguồn chính vẫn là `HOP_DONG_API_KH.md` mục "Ghi chú v62" — thư này chỉ tóm lại và cho ví dụ.

## 1. Đổi gì

- Quán đặt cho MỖI món một mức Giờ vàng: **% giảm** hoặc **giá còn lại** (đồng, cỡ Thường; cỡ khác giữ chênh lệch).
- Máy chủ POS tính giá bằng MỘT hàm cho quầy, App, báo giá và đơn App. **App không tự tính** — chỉ hiện số máy chủ trả.
- Hai trường mới, không xoá / đổi tên trường cũ, không mã lỗi mới. App cũ chạy nguyên.

| Cửa | Trường mới | Dạng |
|---|---|---|
| `GET /gio-vang` | `gia_mon[]` | `{ ma, pt, gia }` — `ma` = `ma` của `/menu`; `pt` = % giảm (nguyên, làm tròn); `gia` = giá Giờ vàng cỡ Thường |
| `GET /menu` (món + `co[]`) | `uu_dai_gv_sap` | `{ gia, pt, bat_dau } \| null` — giá Giờ vàng SẼ áp khi chưa tới giờ |

- `GET /gio-vang` → `phan_tram` nay = **% cao nhất** trong các món. Mọi món cùng % → App ghi "giảm X%"; khác nhau → "giảm đến X%".
- Dải `/quang-cao` dòng Giờ vàng tự động (chữ máy chủ dựng, ≤ 32 ký tự): khác % → `⏰ Giờ vàng: tới −X% đến HH:MM`; cùng % giữ `⏰ Giờ vàng: giảm X% đến HH:MM`.

## 2. Khi nào `uu_dai_gv_sap` có số

Có số KHI ĐỦ: Giờ vàng đang bật · CHƯA chạy · giờ bắt đầu của khung HÔM NAY còn ở phía trước · món có mức dùng được.
Còn lại → `null`:

- Giờ vàng đang chạy → `null` (giá thật ở `uu_dai`, như cũ từ v54).
- Đã qua giờ hôm nay, đang tắt, món không có mức → `null`.
- Đợt giảm giá hôm nay đã thấp hơn giá Giờ vàng → `null` (cùng luật chọn với đơn).

`bat_dau` = giờ Việt Nam đầy đủ `YYYY-MM-DDTHH:mm:ss` (không hậu tố) — cùng dạng `bat_dau` của `/gio-vang`. App hiện kiểu: **"19:00 còn 15.000đ"**.
Đặt đơn TRƯỚC giờ vẫn tính giá thường — `uu_dai_gv_sap` chỉ là giá báo trước.

## 3. Luật an toàn (chủ quán duyệt 18.12)

Dòng có giá ≤ 0đ, hoặc "giá còn lại" ≥ giá bán của cỡ đó → **không giảm** (trả `null`), và đơn **không** tính là "dính Giờ vàng" (vẫn được giá hạng).

## 4. Phiên trả (QR payOS, ví, quầy)

Mọi phiên trả tính giá Giờ vàng theo **giờ TẠO phiên** (như đợt giảm giá): phiên tạo trong giờ mà tiền về TRONG HẠN phiên (10 phút), dù đã qua
giờ, vẫn giữ giá đã báo — App không cần làm gì thêm: số tiền đã báo là số tiền của đơn.
Phiên **App** hết hạn mà tiền mới về → như cũ: tiền cộng vào tài khoản khách, không có đơn (App không xác nhận muộn được, Giờ vàng không đổi
điều này). Chỉ phiên **quầy** mới có xác nhận tay muộn — đơn khi đó mang đúng giá đã báo trong phiên.

## 5. Ví dụ

Trước giờ (18:30, Giờ vàng 19:00–21:00, món A giảm 50%, món B "giá còn lại" 20.000đ, cỡ Lớn của B giữ chênh 5.000đ):

```json
{ "ma": "drink_1", "ten": "Trà A", "gia": 30000, "con_hang": true, "uu_dai": null,
  "uu_dai_gv_sap": { "gia": 15000, "pt": 50, "bat_dau": "2027-04-05T19:00:00" },
  "co": null }
```

```json
{ "ma": "drink_2", "ten": "Trà B", "gia": 30000, "con_hang": true, "uu_dai": null,
  "uu_dai_gv_sap": { "gia": 20000, "pt": 33, "bat_dau": "2027-04-05T19:00:00" },
  "co": [
    { "ma": "thuong", "gia": 30000, "uu_dai": null, "uu_dai_gv_sap": { "gia": 20000, "pt": 33, "bat_dau": "2027-04-05T19:00:00" } },
    { "ma": "lon", "gia": 35000, "uu_dai": null, "uu_dai_gv_sap": { "gia": 25000, "pt": 29, "bat_dau": "2027-04-05T19:00:00" } }
  ] }
```

Đang chạy (19:30) — `uu_dai_gv_sap` thành `null`, giá thật ở `uu_dai`:

```json
{ "ma": "drink_1", "gia": 30000, "uu_dai": { "gia": 15000, "pt": 50, "hang": [ { "hang_id": 1, "gia": 15000, "pt": 50 } ] }, "uu_dai_gv_sap": null }
```

`GET /gio-vang` lúc đang chạy:

```json
{ "dang_chay": true, "bat_dau": "2027-04-05T19:00:00", "ket_thuc": "2027-04-05T21:00:00", "phan_tram": 50,
  "mon": ["drink_1", "drink_2"],
  "gia_mon": [ { "ma": "drink_1", "pt": 50, "gia": 15000 }, { "ma": "drink_2", "pt": 33, "gia": 20000 } ] }
```

Món hết hàng trước giờ — `con_hang: false` mà vẫn có `uu_dai_gv_sap`. App hiện giá báo trước kèm chữ **"Đã bán hết"**, không cho thêm vào giỏ:

```json
{ "ma": "drink_1", "gia": 30000, "con_hang": false, "uu_dai": null,
  "uu_dai_gv_sap": { "gia": 15000, "pt": 50, "bat_dau": "2027-04-05T19:00:00" } }
```

## 6. Ghi chú cho App

- App iPhone bọc trang web — chỉ cần sửa phần web hiện giá; không cần bản App Store mới cho trường này.
- `phan_tram` vẫn là số như cũ — App cũ ghi "giảm X%" vẫn đúng nghĩa "cao nhất".
- Khoá `gia_mon` luôn có mặt trên `/gio-vang` (tắt → `[]`); khoá `uu_dai_gv_sap` luôn có mặt trên món và `co[]` (không áp → `null`).
