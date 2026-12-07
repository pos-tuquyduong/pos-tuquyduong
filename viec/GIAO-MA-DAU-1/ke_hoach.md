# GIAO-MA-DAU-1 — kế hoạch

## 0. Code thật đã đọc (main 3cc50d8, HEAD 6e43873)
- `server/utils/giaoHang.js:261` `phanGiaiDiaChi` — cách 1 (`aha.coGoiY()`) nhận mã gợi ý; cách 2: `t = chu.trim().replace(/\s+/g, ' ')`, kiểm 5–200,
  trả `{ dia_chi: t, lat: null, lng: null, can_xac_nhan: true }`.
- Mọi chữ địa chỉ gửi Ahamove đi qua hàm này (grep `aha\.\w*(` trong giaoHang.js):
  - `taoBaoPhi` (:316) → `aha.baoPhi({ giao: d })` (:325) → `thuMa({ giao: d })` (:198, báo phí có mã) → lưu `d.dia_chi` vào `pos_giao_bao_phi` (:337) →
    trả `dia_chi: d.dia_chi` (:340). Quầy: routes/giao-hang.js:33; App: routes/kh/giao.js:57 — cùng hàm.
  - `ghiChuyenDon` (:411) chép `bp.dia_chi` (dòng báo phí) sang `pos_giao_chuyen.dia_chi` → `diemGiao` (:510) → `goiXe` (:602 baoPhi + taoChuyen,
    cả lần gọi lại xe).
  - `datDiemLay` (:296) — điểm LẤY của quán (Cài đặt › Giao hàng) cũng qua `phanGiaiDiaChi` → chữ điểm lấy gửi Ahamove (`lay`) cũng được chuẩn hoá.
    Đây là đường song song (K4) — cùng lợi ích (Ahamove theo mã đứng đầu), không đổi tiền; để nó đi chung, có ca thử riêng.
- `goiY` (:289) gửi chữ đang gõ cho Ahamove gợi ý — chỉ cách 1, phiếu cấm đổi → KHÔNG đụng.

## 1. Phần máy chủ
- **A (chọn):** file mới `server/utils/maViTri.js` (~25 dòng): hằng `BO_CHU_MA = '23456789CFGHJMPQRVWX'`, mẫu mã (4–6 hoặc 8 ký tự + `+` + 2–3, không
  phân biệt hoa thường, không dính chữ / số / `+` hai bên — `\p{L}\p{M}\p{N}` để tính cả chữ có dấu, dấu thanh rời — vòng sửa 1), hàm `maViTriLenDau(chu)`:
  - không phải chuỗi / không mã / ≥ 2 mã KHÁC nhau → trả nguyên văn;
  - đúng một mã, đứng ở đầu, xuất hiện một lần → chỉ in hoa mã, phần sau giữ nguyên;
  - còn lại → (vòng sửa 1) thay mã + khoảng trắng / phẩy SÁT hai bên (`QUANH_MA`; vòng sửa 2: gộp cả mã lặp sát nhau) bằng ", " nếu có phẩy, " " nếu không,
    cắt khoảng trắng / phẩy hai đầu, trả `<MÃ>, <phần còn lại>` — chỉ dọn đúng chỗ mã đứng.
  - (vòng sửa 2–3) dài quá `CHU_TOI_DA` (300 — trần riêng để biểu thức chạy an toàn; ô địa chỉ giao vẫn 200 ở phanGiaiDiaChi) → trả nguyên, KHÔNG chạy biểu thức (chậm theo bình phương).
  `phanGiaiDiaChi` gọi `maViTriLenDau(...)` ngay trên dòng `t`, TRƯỚC kiểm 5–200 (1 dòng sửa + 1 dòng require).
- **B:** viết hàm ngay trong giaoHang.js. Bỏ: giaoHang.js đã 902 dòng (luật ~500 dòng → tách theo việc); phiếu A1 gợi ý file riêng; bài thử đơn vị
  require thẳng file nhỏ không phải dựng database giả.

## 2. Phần quầy (A3, A5)
- **A (chọn):** `client/src/pages/BanHang/KhungGiao.jsx` (ô địa chỉ :70 — grep `dia_chi` trong pages/*.jsx: ô giao khách duy nhất ở quầy; ô của
  CaiDat/GiaoHang.jsx là điểm lấy, không cần gợi ý): (i) dòng gợi ý nhỏ dưới ô, CHỈ cách 2 đã tải cài đặt (`ahamove && !ahamove.goi_y` — vòng sửa 1; cách 1 chọn gợi ý, không dán chữ)
  dùng lớp `bh-ghi-chu-ngu` sẵn có; (ii) cách 2 Tính phí xong: `setChu(r.dia_chi)` → ô hiện địa chỉ máy chủ đã xếp (mã ở đầu) — để A5 "thấy địa
  chỉ hiện mã ở đầu" (khung "Cách quán X km" giữ nguyên — GIAO-LOI-1 bỏ dòng lặp chữ địa chỉ, thu_GIAOLOI1 M1). ~4 dòng. Build `client/dist`.
- **B:** thêm dòng "Địa chỉ: …" trong khung "Cách quán X km". Bỏ: GIAO-LOI-1 vừa bỏ dòng lặp địa chỉ trong khung này.

## 3. Bài thử `cong_cu/thu_GIAOMADAU1.js` (đỏ trên gốc: gốc chưa có maViTri.js → các ca đơn vị hỏng; taoBaoPhi giả → chuỗi gửi Ahamove còn mã cuối)
Hàm (require thẳng; thiếu file → mỗi ca ✗, không sập):
| Ca | Nghiệm thu |
|---|---|
| U1–U3 ba địa chỉ thư thử 07.12 mã cuối → `<MÃ>, <phần còn lại>` (so bằng) | A1, A4 |
| U4 mã giữa có phẩy hai bên; U4b mã giữa không phẩy | A1 (không ", ,", không phẩy cuối) |
| U5 mã chữ thường → in hoa lên đầu | A1 |
| U6 mã đã đầu → không đổi; U6b mã đầu chữ thường không phẩy → chỉ in hoa (phần sau giữ nguyên) | A1 |
| U7 không mã → nguyên văn: "Số 8 ngõ 12/34 …", "+84 912 345 678", "0912+84 345 678" (ca +84 cho đột biến nới bộ chữ) | A1, A4 |
| U8 hai mã khác nhau → nguyên văn; U8b cùng mã hai lần → một mã ở đầu | A1 |
| U9 mã rút gọn "XRXQ+RC Hà Nội" (đã đầu) + rút gọn ở cuối → lên đầu | A1 |
| U10 dính chữ (vd "A7PG7XRXQ+RC", "7PG7XRXQ+RCA" — "RCX" là đuôi 3 ký tự HỢP LỆ, sửa sau khi chạy, chữ có dấu sát mã) → không nhận | A1 "đứng riêng" |
| U11 7 ký tự trước `+` → không nhận (không phải độ dài Plus Code) | A1 |
| U12 không phải chuỗi (undefined) → trả nguyên | A1 |
Qua `taoBaoPhi` thật với database + ahamove GIẢ trong require.cache (không mạng, không CSDL thật):
| T1 mã cuối → chuỗi gửi `aha.baoPhi` (giao.dia_chi) = chuỗi lưu pos_giao_bao_phi = `dia_chi` trả ra, mã ở đầu | A2, A4 |
| T2 không mã → gửi / lưu đúng nguyên chữ (đã gộp khoảng trắng như cũ) | A2 (luồng cũ không bị đổi — K5) |
| T3 200 ký tự có mã cuối (", MÃ") → nhận, lưu ≤ 200; T3b chữ 201 → 400 DIA_CHI_TRONG như cũ | A4 "≤ 200" |
| T4 cách 1 (coGoiY) → hàm chuẩn hoá KHÔNG chạy trên chữ (giữ đường mã gợi ý) | A2 "không đổi cách 1" |
| T5 `datDiemLay` mã cuối → điểm lấy lưu mã ở đầu (đường song song) | K4 |
Màn quầy (dự kiến ban đầu: đọc nguồn + dist; từ vòng sửa 3 thêm M4 vẽ thật — xem dòng "Ca thêm sau soát"):
| M1 KhungGiao.jsx có dòng gợi ý đúng chữ, chỉ khi `ahamove && !ahamove.goi_y` (bỏ chú thích trước khi dò — vòng sửa 1); M2 nhánh `can_xac_nhan` gọi `setChu(r.dia_chi)`; M3 dist có chữ gợi ý | A3, A5 |
Gọi lại xe / tạo chuyến dùng `pos_giao_chuyen.dia_chi` chép từ dòng báo phí (:411) — đã khoá bởi thu_GIAO1 (chép nguyên `bp.dia_chi`); T1 khoá chuỗi lưu.
Ca thêm sau soát (danh sách đầy đủ + đột biến ở trang_thai.md): vòng 1 U4d/U4e/U4f/U6c/U10d; vòng 2 U4g/U4h/U9d/U10e/U10f/U11c/U11d/U13a/U13b/T6;
vòng 3 U6d/U10g/U11e/U11f, M4a–M4d (vẽ thật KhungGiao bằng esbuild + renderToStaticMarkup).

## 4. Đột biến `viec/GIAO-MA-DAU-1/dot_bien.py`
- BV-goi-ham: bỏ gọi `maViTriLenDau` ở phanGiaiDiaChi → BẮT T1.
- VS-noi-bo-chu: bộ chữ thêm `01` → BẮT U7 (+84).
- VS-kiem-truoc: gọi hàm SAU kiểm độ dài (kiểm trên chữ gốc) → BẮT T3b? (chữ gốc 200 nhưng xếp xong 201) — dùng ca T3c: chữ 200 không phẩy quanh mã
  (xếp xong 201) → phải 400; đột biến kiểm trước sẽ cho qua và lưu 201.
- VS-hai-ma-lay-dau: ≥ 2 mã → lấy mã đầu → BẮT U8.
- Chặn dính chữ, dọn phẩy …: danh sách đột biến THẬT (tên, chỗ vá, ca bắt) ở trang_thai.md — mục này chỉ là dự kiến ban đầu.
- VS-hoa-thuong: bỏ in hoa → BẮT U5.
- BV-goi-y-quay / BV-setChu (đổi nguồn KhungGiao) → BẮT M1 / M2.

## 5. Luồng hợp lệ phải KHÔNG bị chặn (K5)
- Địa chỉ không mã (đa số đơn) → nguyên văn (T2, U7). Địa chỉ có "12/34", số điện thoại "+84" → không đổi (U7).
- Cách 1 (mã gợi ý) không đổi (T4). /api/kh dạng trả không đổi (chỉ giá trị chữ) — không tăng hợp đồng.
- Dữ liệu cũ: dòng báo phí / chuyến đã lưu trước bản vá vẫn gọi xe bằng chữ cũ (hàm không chạy lại ở goiXe) — không chặn gì; ghi Phát hiện.

## 6. Ngân sách
Máy chủ ~27 dòng (maViTri.js ~25 + giaoHang.js 2), quầy ~4 dòng, bài thử ~150 dòng, bộ kiểm 1 dòng `chayBaiThat`.

## 7. Agent phụ soát kế hoạch (Explore, chỉ đọc) — tóm tắt
1. Không ra ngoài Phạm vi; cách 1 / `goiY` / dạng trả /api/kh không đổi. `datDiemLay` (điểm LẤY) cũng được chuẩn hoá — đã có T5, ghi Phát hiện.
2. Ngắn hơn được: chỉ giữ 2 đột biến phiếu đòi. Giữ nguyên số đột biến (mỗi phép của hàm một đột biến — K3), không thêm dòng code.
3. A5 thiếu thao tác thử tay → ghi ở mục 8. A2 "tạo chuyến + gọi lại xe": chuỗi chép nguyên từ pos_giao_bao_phi (:411) → diemGiao (:510) → goiXe (:602),
   không chạy lại hàm — khoá bằng T1 (chuỗi lưu) + thu_GIAO1 (đường chép); không thêm ca riêng (ghi CHƯA KIỂM).
4. Không sót đường song song (grep `aha.baoPhi` / `aha.taoChuyen` chỉ :203, :325, :602; `pos_giao_chuyen.dia_chi` chỉ ghi ở :411).

## 8. Thao tác chủ quán thử tay (A5, bản thử Ahamove, điện thoại)
(Chỉ khi Cài đặt › Giao hàng đang ở cách 2 — chưa có khoá gợi ý Ahamove; cách 1 chọn gợi ý thì hàm này không chạy.)
1. Bán hàng → Giao hàng · Ahamove → ô địa chỉ gõ `Số 8 ngách 74/3 ngõ 74 Trường Chinh, Hà Nội, 7PG7XRXQ+RC` (thấy dòng gợi ý nhỏ dưới ô).
2. Bấm Tính phí → ô địa chỉ đổi thành `7PG7XRXQ+RC, Số 8 ngách …`; km trong "Cách quán X km" khớp chỗ mã chỉ (không phải 1,76 / 8,19 km như thư thử).
3. (Thêm nếu tiện — soát cuối: mã RÚT GỌN có tên nơi đi kèm, vd `Số 8 ngõ 74, XRXQ+RC Đống Đa, Hà Nội` → máy xếp `XRXQ+RC, Số 8 ngõ 74, Đống Đa, Hà Nội`:
 xem Ahamove còn hiểu đúng chỗ không. Máy không kiểm được.)
