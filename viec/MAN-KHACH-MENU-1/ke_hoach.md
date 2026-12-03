# Kế hoạch MAN-KHACH-MENU-1 (03.12.2026)

Việc giao diện → chạy thẳng (LUAT §7). Đã đọc: server/utils/manKhach.js (layMenu, noiDung), client/src/pages/ManKhach/TrangRanh.jsx + manKhach.css,
server/routes/products.js (layMenuQuay: trả sẵn `anh`, `nhom_thu_tu`, `la_topping`, `stock_quantity`), utils/anhMon.js, cong_cu/thu_MANKHACH1.js (C2 đang đòi món hết có cờ `het`).

## Phần 1 — Máy chủ (A1)
- **A (chọn):** sửa `layMenu` / `noiDung` trong manKhach.js: đọc `pos_nhom_mon` MỘT truy vấn (mã → tên, thứ tự), sắp món theo thứ tự nhóm (ổn định, giữ sort_order trong nhóm),
  trả `{ ten, gia, nhom: <TÊN>, anh }`; `noiDung` bỏ topping + bỏ món hết hàng khỏi `menu` (giữ nguyên danh sách rộng cho Giờ vàng / dungHien để không đổi hành vi hai chỗ đó).
  ~15 dòng, 1 file. Rủi ro thấp.
- B: thêm tham số cho menuQuay. Đụng route quầy / App (Cấm) → loại.
- Món có category lạ (không có dòng nhóm) → `nhom: ''` (không lộ mã).

## Phần 2 — Màn (A2–A4)
- **A (chọn):** tách hàm thuần `chiaTrang.js` (nhóm liên tiếp → cắt 8 món / trang, tiêu đề = tên nhóm hoặc "Thực đơn"); `TrangRanh.jsx` vẽ lưới `<OMon>` (ảnh lười, `onError` → chữ cái đầu);
  CSS lưới 4×2 ngang / 2×4 dọc dùng biến màu có sẵn (--kem, --dat-nhat, --do, --vang, --chu). ~60 dòng. Bỏ CSS `.mk-menu/.mk-het/.mk-ten-het` (hết dùng).
- B: dùng lại `BanHang/AnhMon.jsx` — loại: nó vẽ hình ly, không phải chữ cái đầu như phiếu; khung cố định px.

## Ca thử (bài mới `cong_cu/thu_MANKHACHMENU1.js`, ánh xạ A1–A6)
- A1: tên nhóm (không mã) · có `anh` / null · topping (cả bán riêng) vắng · món hết vắng · không lộ trường lạ · thứ tự theo nhóm · category lạ → '' · Giờ vàng vẫn kể món (K5).
- A2/A4: dựng `chiaTrang` + `TrangRanh` thật bằng esbuild → 8 ô / trang, nhóm 10 món → 8 + 2, hai nhóm không trộn trang, tiêu đề nhóm, ô ảnh `<img loading=lazy>` / ô chữ cái, trang rỗng bị bỏ.
- A3: không còn TEN_NHOM; chân màn không mã; ghép máy / Giờ vàng / QR App / số giây giữ nguyên.
- A6: chụp 1.280×720 và 720×1.280 bằng Playwright → không tràn, 8 ô.
- Bài cũ thu_MANKHACH1 C2: món hết nay phải VẮNG (hành vi chủ quán duyệt, §6.8) — sửa đúng dòng đó, đỏ trên gốc bản mới.
- Luồng hợp lệ không bị chặn (K5): món tồn null (chưa biết) vẫn hiện; món `khong_quan_kho` vẫn hiện; món chưa ảnh hiện ô chữ cái; Giờ vàng nhắc món hết vẫn như cũ.
- Đột biến: VS-/BV- cho từng điểm A1 (tên nhóm, ảnh, topping, hết hàng, thứ tự) + nhánh vẽ.

Đường song song canh (K4): layMenu dùng ở dungHien (tên dòng giỏ) và flash (tên món) — không đổi; grep `TEN_NHOM|MON_MOI_TRANG|\.het|mk-menu` khắp client/src + server.
