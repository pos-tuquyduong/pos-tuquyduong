# KH-CO-2 — kế hoạch (chat duyệt kế hoạch thay — làm thẳng)

Đọc trong lượt này: `server/routes/kh/index.js` 70–86 (`uuDaiKhach`, `monKhach`, `co[]`), 206–219 (`/menu`, `gv`); `server/utils/giaHang.js`
(`giaHangMon`, `chonGioVang`); `server/routes/orders.js` 518–540 (giá dòng = `co.gia`), 803–830 (Giờ vàng chọn theo `it.unit_price` = giá cỡ),
945–949 (`tier_unit_price` = giá cuối đợt + hạng); `server/utils/donApp.js` 306 (báo giá `dong[].co`), 385–391 (thân đơn chưa trả chép `dong` có `co`),
557–572 (`chiTietDon` hai nhánh).

## Phần 1 — `co[].uu_dai` ở `/menu`
- **A (chọn):** trong `monKhach`, mỗi phần tử `co` thêm `uu_dai: uuDaiKhach({ ...p, price: c.gia }, dsHang, gv)`. 1 file, ~1 dòng. Đơn tính giá cỡ L bằng
  ĐÚNG đường đó (unit_price = `co.gia`, Giờ vàng chọn bằng `chonGioVang` trên `unit_price`, đợt theo `product_id`) → cùng hàm, không chép công thức.
- B: tham số "giá" mới cho `uuDaiKhach` — đổi chữ ký hàm, nhiều dòng hơn, không lợi gì. Bỏ.
- Giữ nguyên chuỗi neo `p.co.map((c) => ({ ma: c.ma,` (đột biến `VS-HE-SO-RA-APP` của CO-LY-1).

## Phần 2 — `mon[].co` ở `GET /don/:ma` (`chiTietDon`)
- **A (chọn):** nhánh đơn thật: `SELECT` thêm `oi.co_ma`, dòng thêm `co: d.co_ma ?? null`; nhánh đơn App chưa có đơn thật: `co: d.co ?? null` (thân đã lưu
  `co` từ báo giá; thân cũ trước CO-LY-1 không có → null). Topping con KHÔNG thêm. Dòng thẻ / nạp / gift: `co: null` (khoá luôn có mặt — bài hợp đồng đòi
  mọi phần tử `mon[]` có trường đã ghi). 1 file, ~3 dòng.
- B: chỉ thêm `co` khi có cỡ — App phải dò có/không khoá, trái "null với món một cỡ" của phiếu. Bỏ.

## Phần 3 — hợp đồng v56
`PHIEN_BAN: 56`; khối máy đọc `/don/:ma` thêm `don.mon[].co` (KHÔNG thêm `data[].co[].uu_dai` vào `tra` vì `co` null ở món một cỡ — phép "mảng không
rỗng" của bài hợp đồng sẽ đỏ oan; ghi bằng chữ); dòng bảng `/menu` + `/don/:ma`; "Ghi chú v56" (gia_hang KHÔNG gồm Giờ vàng; pt so với giá gốc món / cỡ);
nhật ký v56. `thu_HOPDONG_KH.js` thêm ca v56 (đỏ trên hợp đồng gốc v55).

## Ca thử (`cong_cu/thu_KHCO2.js` mới, khuôn thu_COLY1: kho tạm, route thật) ↔ nghiệm thu
| NT | Ca |
|---|---|
| 1 | M1 `co[].uu_dai` có dạng `{gia, pt, hang[]}` / null · M2 `co[0].uu_dai` == `uu_dai` món (mọi trường hợp) · M3 số tính tay cỡ L (đợt / GV / cả hai / không) |
| 1 đối chiếu | D1–D4: đơn App ví+PIN 1 ly L, khách thường + Kim Cương, mỗi trường hợp: `don_gia` dòng (= flash ‖ tier ‖ unit máy chủ ghi) == `co[L].uu_dai.gia` / `.hang[KC].gia`; không gì → uu_dai null và `don_gia` == `co[L].gia` / `gia_hang[KC]` |
| 2 | O1 đơn đã trả cỡ L → `co: "lon"`; O2 món một cỡ → `co: null` (khoá có mặt); O3 topping con không có khoá `co`; O4 đơn chưa trả (QR) → `co: "lon"`; O5 thân cũ không `co` → null; O6 khách B đọc đơn A → 404 `KHONG_THAY_DON` |
| 3 | `thu_HOPDONG_KH.js` ca v56 |
| 4 | đột biến dưới |

Bài cũ phải sửa: `thu_COLY1.js` H1b (danh sách TRẮNG khoá của `co[]`) — thêm `uu_dai` (LUAT §6.7, vẫn so BẰNG) → đỏ trên gốc, ghi `SỐ CA`.

Trường hợp "cả hai" chọn GV 25 % + đợt 20 % "+ Hạng thẻ", hạng 10 %: khách thường GV 33.750 < đợt 36.000 → GV; Kim Cương đợt+hạng 32.400 < 33.750 → đợt
(hai hạng ra hai luật khác nhau — bắt lệch chonGioVang).

## Đột biến (`viec/KH-CO-2/dot_bien.py`)
VS-CO-GIA-MON (giá món thay giá cỡ) · VS-CO-BO-GV (bỏ `gv`) · BV-CO-UUDAI (gỡ trường) · BV-DON-CO-THAT (`co` đơn thật luôn null) ·
BV-DON-CO-THAN (`co` đơn chưa trả luôn null) · VS-TOPPING-CO (topping con có `co`).

## Luồng hợp lệ không bị chặn (K5)
Không thêm phép chặn nào. Chỉ thêm trường; trường cũ giữ nguyên (`gia_hang`, `uu_dai` món, `don_gia`…). App cũ bỏ qua khoá lạ.

## Đường song song (K4)
`co[]` chỉ dựng ở `monKhach` (grep `p.co.map` → 1 chỗ). `mon[]` của `/don/:ma` chỉ ở `chiTietDon` (2 nhánh — cả hai vá). `GET /don` (danh sách) không có `mon[]`.
`dsQuay` (màn Đơn App của quầy) không thuộc `/api/kh` — không đổi.
