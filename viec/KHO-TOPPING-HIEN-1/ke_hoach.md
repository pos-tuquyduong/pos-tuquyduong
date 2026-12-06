# KHO-TOPPING-HIEN-1 — kế hoạch

Việc thường (phiếu: "Không chờ duyệt"). Chỉ vẽ lại màn sửa món; máy chủ, BanHangMoi.jsx, App KH không đụng.

## Đã đọc (lượt này)
- `client/src/pages/Kho/SanPham.jsx:159-160` `chiTiet` = moChiTiet || lam_san || cho_ban_thieu || ban_rieng || mon_duoc_them || ghi_chu_nhanh || co_tp || đơn vị lạ;
  `:241` khối "Bán theo"; `:259` `KhoiCongThuc … chiTiet={chiTiet}`; `:261-262` nút "Thêm chi tiết ▸"; `:263` `{chiTiet && <ToppingMon/>}`; `:254-257` ô Đang bán.
- `client/src/pages/Kho/KhoiCongThuc.jsx:111,121` chỉ dùng `chiTiet` cho khối làm sẵn (hạn, mẻ) và "cho bán khi thiếu" → vế `lam_san`, `cho_ban_thieu` PHẢI giữ.
- `client/src/pages/Kho/ToppingMon.jsx` nhánh `laTp` (công tắc "Bán riêng như một món", ô giá) và nhánh món thường.
- `than()` ở SanPham.jsx:~168-190 — KHÔNG đổi.

## Phương án
| Phần | A (chọn) | B |
|---|---|---|
| A1/A2 hiện sẵn | bỏ `chiTiet &&` trước ToppingMon, bỏ 4 vế của `chiTiet`, sửa mô tả nút — ~4 dòng | thêm cờ `luonHien` — dư |
| A1b chữ | đổi 2 chuỗi trong ToppingMon — 2 dòng | — |
| A3 nhắc giá | 1 dòng JSX trong ToppingMon (đã có `f.ban_rieng`, `f.gia_ban_rieng`) | tính ở SanPham rồi truyền xuống — thêm prop, dài hơn |
| A4 nhắc tắt bán | 1 dòng JSX trong SanPham (đã có `sp`, `goc`, `f`) | — |
Chọn A: ~12 dòng code (ngân sách ~30). Không CSS mới (kho.css ngoài Phạm vi): dùng lớp có sẵn `kho-nho kho-thieu` (cam) và màu `var(--do-dam)` cho dòng đỏ.

## Danh sách `chiTiet` (K4, ghi lại theo phiếu)
SanPham.jsx: định nghĩa (:159), khối "Bán theo" (:241), `KhoiCongThuc chiTiet=` (:259), nút gập (:261), ToppingMon (:263 — bỏ điều kiện).
KhoiCongThuc.jsx:26 (tham số, mặc định true), :111, :121 — hành vi KHÔNG đổi (vẫn nhận `chiTiet` đúng như trước với món làm sẵn / cho bán khi thiếu).

## Ca thử (bài mới `cong_cu/thu_KHOTOPPINGHIEN1.js`, dựng màn THẬT bằng esbuild + hook giả, khuôn thu_HUONGDANPHA1.js)
Ánh xạ Nghiệm thu: A1 → T1a món nhóm Topping chưa bật gì thấy công tắc, T1b món thường thấy khối + dòng mờ "Chưa có topping…", T1c có topping thì thấy chip;
A1b → T2 chữ + chú thích; A2 → T3 mô tả nút, T3b–e món có `lam_san` / `cho_ban_thieu` / đơn vị lạ vẫn mở sẵn (K5: không giấu thứ đang bật) + KhoiCongThuc nhận `chiTiet` đúng,
T3f món đã có ban_rieng / ghi chú nhanh / co_tp thì nút gập VẪN còn; A3 → T4 giá 0 / trống → nhắc, 15000 → không, tắt bán riêng → không;
A4 → T5 đã lưu đang bán bỏ tick → có, tick lại → mất, món mới → không, món vốn tắt → không; A5 → T6 cùng thao tác → cùng thân gửi đi (so với số TÍNH TAY).
Luồng hợp lệ phải KHÔNG bị chặn: lưu món thường bật topping; lưu topping bật bán riêng kèm giá; lưu món chỉ đổi tên (thân chỉ có `name`).
Bài cũ đổi (bài sửa thường, chủ quán đã duyệt đổi): `thu_KHOMON1.js` B5j (chữ "Bán riêng như một món"). Chạy bản GỐC của bài đó trên code mới để xác nhận đỏ (LUAT 6.9). `thu_KHOTHE1.js` T16c giữ xanh.
Đột biến (`dot_bien.py`): BV-LUON-HIEN (gắn lại `chiTiet &&`), BV-CHITIET-VE-CU (trả 4 vế), VS-NHAC-TAT-BO-GOC (bỏ `goc.is_active`), VS-NHAC-TAT-MON-MOI (bỏ `sp &&`), VS-NHAC-GIA-SIET/NOI, BV-NHAC-GIA, BV-NHAC-TAT, VS-MO-TA-NUT-CU, VS-CHU-CU, VS-BO-LAM-SAN (bỏ vế lam_san khỏi chiTiet) …

## Soát kế hoạch (4 câu)
Ra ngoài Phạm vi? Không — chỉ SanPham.jsx, ToppingMon.jsx, client/dist, thu_*.js, kiem_tra_truoc_khi_giao.js (thêm 1 dòng chayBaiThat), viec/**.
Cách ngắn hơn? Phương án A đã là ngắn nhất. Ca nghiệm thu chưa có bài? A7 là thử tay của chủ quán (ghi 3 thao tác). Đường song song sót? `chiTiet` đã liệt kê; thân `than()` không đổi.
