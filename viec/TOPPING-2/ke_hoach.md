# TOPPING-2 — kế hoạch

Phiếu dặn chạy thẳng (không chờ duyệt kế hoạch).

## Đã đọc (lượt này)
- `server/utils/topping.js:10` hằng `TOPPING_TOI_DA_PHAN = 3`; `:46–47` chặn + lời lỗi; `:92` xuất.
- `server/routes/orders.js:505` gọi `dongTopping(queryOne, …)` — `queryOne` thường, không phải giao dịch.
- `server/routes/products.js:17,78` (`layMenuQuay`, trả cho quầy; `menuApp` :485 = `layMenuQuay(undefined,'app')`).
- `server/routes/kh/index.js:26,160` `/menu` trả cấp ngoài.
- `server/routes/settings.js:174` mẫu `voucher_toi_da`; `client/src/pages/CaiDat/MauVoucher.jsx` mẫu ô số; `Settings.jsx:1070` tab Giá bán (cần `manage_settings`).
- `client/src/pages/BanHang/KhungChonMon.jsx:15` `|| 1`.
- grep "tối đa 3 phần / tới 3 phần / 1 tới 3": chỉ còn topping.js (đã rà K4, không còn chỗ khác chặn số 3).

## Phương án
### A1–A3 máy chủ
- **A (chọn):** `topping.js` thêm `TOPPING_PHAN_MAC_DINH=10`, `TOPPING_PHAN_TRAN=20`, hàm thuần `chuanToiDaPhan(v)` (số nguyên 1–20 → số, còn lại → null) và `docToiDaPhan(queryOne)` (đọc khoá, `chuanToiDaPhan ?? 10`). `dongTopping` gọi `docToiDaPhan` một lần. products.js + kh/index.js gọi `docToiDaPhan`. ~25 dòng. Rủi ro: thêm 1 truy vấn nhỏ mỗi lần dựng menu / mỗi dòng có topping — chấp nhận.
- B: mỗi chỗ tự đọc khoá — chép ba nơi, dễ lệch. Bỏ.
### A4 PUT /settings
- **A (chọn):** một khối chép mẫu voucher, dùng CHÍNH `chuanToiDaPhan` (một vị từ cho "có hợp lệ" và "dùng") — rỗng cho qua, còn lại phải ra số. ~5 dòng.
### B1 màn
- **A (chọn):** file mới `client/src/pages/CaiDat/ToppingToiDa.jsx` (~35 dòng), gắn một dòng ở `Settings.jsx` tab Giá bán (tab này là nơi nhóm món / giá; topping là phần của món). Nhân viên không có `manage_settings` không vào được tab; ô vẫn `disabled` khi không quyền.
- B: nhét thẳng vào Settings.jsx (file 2000+ dòng) — bỏ.
### B2
- `KhungChonMon.jsx:15`: `Number(sp.topping_toi_da_phan) || 10` (máy chủ cũ không trả → 10, khớp A1).
### C1 hợp đồng
- `HOP_DONG_API_KH.md`: PHIEN_BAN 21 → 22 (dòng 3 + `phien_ban` dòng ~376 trong khối máy đọc), dòng :54, lời TOPPING_SO_PHAN ở :58, nhật ký v22.

## Ca thử (cong_cu/thu_TOPPING2.js) ↔ Nghiệm thu
- A1/A2/D1: chưa cài → 10 đạt, 11 lỗi; cài 4 → 4 đạt, 5 lỗi; cài 1 → 2 lỗi; cài 20 → 20 đạt, 21 lỗi; khoá hỏng "abc"/"0"/"21"/"2.5" → như 10 (10 đạt, 11 lỗi); lời lỗi ghi đúng số đang áp; mã lỗi vẫn `TOPPING_SO_PHAN`.
- A3: menu quầy + `/api/kh/menu` — trống → 10, cài 4 → 4, luôn số nguyên.
- A4: PUT 0 / 21 / 2.5 / "abc" → 400 `CAI_DAT_KHONG_HOP_LE`, KHÔNG ghi khoá nào (khoá khác cùng lô cũng không ghi); "" → về 10; nhân viên PUT → 403.
- D1 App: đặt đơn 5 phần khi chưa cài → ĐẠT, tiền = giá topping × 5 × số ly (tính tay).
- K5 (không bị chặn): quầy topping 1–3 phần như cũ; đơn App có topping; món không topping; gói / Flash / voucher có topping → bài TOPPING-1 còn lại xanh (chạy lại nguyên).
- D2: sửa T15b (4 → 11 phần lỗi), T48b / T50 (= 3 → = 10), T33b (App 4 → 11) trong thu_TOPPING1.js — mỗi bài có ca ĐỎ trên gốc (bằng chứng ở bang_chung_do.txt).
- D4: đột biến VS-/BV- ở `dot_bien.py`: mặc định về 3 · bỏ đọc Cài đặt · `>` → `>=` · bỏ kiểm PUT · menu App trả hằng cũ (+ menu quầy, nới trần PUT 20→21).
- Đường song song (K4): 3 chỗ dùng hằng cũ (topping.js, products.js, kh/index.js) — đều xử lý; không còn chỗ thứ tư.
