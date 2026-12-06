# KHO-TOPPING-HIEN-1 — Màn sửa món: khối Topping hiện sẵn (bán riêng, giá riêng, món được thêm); nhắc khi tắt "Đang bán"

<!-- Phiếu do chat POS bàn 46 soạn 06.12.2026 10:30 (main 03362bc7), theo thư claude/YEU_CAU_APPKH_GUI_POS_06122026.md. Máy: Claude Code · SONNET. Việc thường → chạy thẳng.
     Hiện tượng (chủ quán 10:16): thêm "Táo đỏ" vào nhóm Topping, không thấy ở tab Topping màn Bán hàng, không tìm ra chỗ nhập giá bán riêng.
     Chủ quán chốt 10:18: "nên hiển thị luôn cho dễ thao tác thay vì phải tìm".
     CHAT ĐÃ ĐỌC (origin/main 03362bc7):
     - client/src/pages/BanHang/BanHangMoi.jsx:411 tab Topping chỉ lấy `p.la_topping && p.gia_ban_rieng > 0` — ĐÚNG, giữ nguyên (topping chưa bật bán riêng không bán lẻ được).
     - client/src/pages/Kho/SanPham.jsx:159 `chiTiet` = moChiTiet || … || f.ban_rieng || f.mon_duoc_them.length || f.co_tp …; :261-262 nút "Thêm chi tiết ▸"
       mô tả có "bán riêng · món được thêm"; :263 `{chiTiet && <ToppingMon …/>}` → topping mới (chưa bật gì) bị giấu sau nút.
     - client/src/pages/Kho/ToppingMon.jsx: laTp → công tắc "Bán riêng như một món", ô "Giá bán riêng", "Món được thêm topping này"; món thường → "Cho thêm topping",
       tick topping, ghi chú nhanh.
     - SanPham.jsx:254-257 ô "Đang bán" (`kho-o-dang-ban`), chú thích nhỏ "Tắt = ẩn khỏi quầy và App". -->

**Không chờ duyệt** — làm hết, giữ đúng Nghiệm thu.

## Nghiệm thu
- A1 `ToppingMon` LUÔN hiện (cả món nhóm Topping lẫn món thường), không phụ thuộc `chiTiet`. Vị trí giữ nguyên chỗ hiện tại (sau Cách pha, trước thanh Lưu).
  Món thường: khối "Topping của món này" hiện sẵn kể cả khi nhóm chưa có topping nào (khi đó hiện dòng mờ "Chưa có topping — thêm món vào nhóm Topping ở đây").
- A1b Chủ quán duyệt mẫu tab ⑧ (06.12 10:40) và dặn "nói rõ là bán riêng được trong nhóm topping": đổi chữ công tắc trong ToppingMon (nhánh laTp) thành
  **"Bán riêng trong nhóm Topping"**, chú thích nhỏ **"Khách mua lẻ món này ở tab Topping (quầy và App), không cần kèm ly"**. Ô giá: **"Giá bán riêng (đồng / phần)"** giữ nguyên.
- A2 "Thêm chi tiết ▸" chỉ còn gập: bán theo · làm sẵn theo lô · hạn · cho bán khi thiếu. Bỏ "bán riêng · món được thêm · ghi chú nhanh" khỏi dòng mô tả nút.
  Điều kiện mở sẵn `chiTiet` bỏ các vế chỉ thuộc ToppingMon (ban_rieng, mon_duoc_them, ghi_chu_nhanh, co_tp) — các vế còn lại giữ (K4: grep mọi chỗ dùng `chiTiet`,
  kể cả `KhoiCongThuc` nhận `chiTiet`; ghi danh sách vào trang_thai.md, KHÔNG đổi hành vi KhoiCongThuc).
- A3 Món nhóm Topping, bật "Bán riêng" mà ô Giá bán riêng trống / 0 → dòng nhắc đỏ ngay dưới ô: "Nhập giá thì món mới hiện ở tab Topping quầy và App"
  (máy chủ đã kiểm giá — chỉ thêm lời nhắc, không đổi kiểm ở máy chủ).
- A4 Ô "Đang bán": món ĐÃ LƯU đang bán (`goc.is_active` true) mà bỏ tick → hiện dòng cam ngay dưới ô: "Lưu thì món ẩn khỏi quầy và App". Tick lại → dòng mất.
  Món mới (chưa lưu) hoặc món vốn đã tắt → không hiện dòng này.
- A5 Thân gửi đi khi Lưu KHÔNG đổi (chỉ đổi cách vẽ) — bài thử khoá: cùng thao tác cho cùng `than()` như gốc.
- A6 Bài thử ĐỎ trên gốc: (a) món nhóm Topping mới, chưa bật gì → thấy công tắc "Bán riêng trong nhóm Topping" mà KHÔNG bấm "Thêm chi tiết"; (b) món thường → thấy khối topping
  không bấm nút; (c) mô tả nút không còn "bán riêng"; (d) A3 dòng nhắc giá — có / không (giá 0 vs 15000); (e) A4 dòng nhắc — đã lưu đang bán bỏ tick → có; món mới bỏ tick → không;
  món vốn tắt → không. Đột biến: gắn lại `chiTiet &&` trước ToppingMon → BẮT; A4 bỏ điều kiện `goc.is_active` → BẮT.
  Bài thử cũ khoá hành vi gập (thu_KHOMON1.js, thu_KHOTHE1.js … — grep "Thêm chi tiết" / "chiTiet") đổi vì chủ quán đã duyệt đổi → bài sửa thường (LUAT_XAY_APP 6.8–6.9), ghi SỐ CA.
  `npm test`, `--day-du`, `/ra-soat`, `cong.js chay` ĐẠT. Build `client/dist`.
- A7 Thử tay (chủ quán, ≤ 3 thao tác): Kho › Món & công thức › mở "Táo đỏ" → thấy ngay "Bán riêng trong nhóm Topping" → bật, nhập giá, Lưu → màn Bán hàng tab Topping có Táo đỏ.

## KHÔNG làm
- Không đổi máy chủ, không đổi BanHangMoi.jsx (lọc `gia_ban_rieng > 0` là đúng), không đổi App KH, không đổi bố cục khối khác.

## Phạm vi
- viec/KHO-TOPPING-HIEN-1/**
- client/src/pages/Kho/SanPham.jsx
- client/src/pages/Kho/ToppingMon.jsx
- client/dist/**
- cong_cu/thu_*.js
- cong_cu/gia_lap/monThu.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~30 dòng code + ~120 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main.
