# GIAO-DIEN-5 B1 — rà chụp mọi trang POS (390 · 820 · 1.280 px)

Công cụ: `viec/GIAO-DIEN-5/chup_man_hinh.js` (Chrome thật của máy mây, máy chủ thật + kho tạm). "Trước" = cây gốc 6fa86af (`--goc`), "sau" = nhánh việc đã build. Số đo thô: `anh/truoc_ket_qua.json`, `anh/sau_ket_qua.json` (mọi trang × mọi cỡ, kể cả lớp phần tử < 44 px).
Ảnh: chỉ giữ các cặp trước / sau của màn đã sửa hoặc hay dùng (51 ảnh) cho gọn kho; các ảnh còn lại tái tạo bằng lệnh trên.

## Cách đọc bảng
- Cột "tràn": `scrollWidth` ở 390 · 820 · 1280 — "x → y" là trước → sau; ✓ = không tràn (scrollWidth ≤ bề rộng màn).
- "Chạm < 44 px (390)": số nút / ô nhập / ô chọn trong `main` nhỏ hơn 44 px ở điện thoại, trước → sau (ô tick không tính).
- Màn của việc khác (Kho/**, Customers.jsx): CHỈ chụp + ghi bảng, không sửa (phiếu B3). CSS chung (`.btn`, `.input`) đổi ở `index.css` nên chúng cũng được hưởng — không đụng file của họ.

## Bảng rà soát
| Màn | Tràn ngang 390 · 820 · 1280 | Lỗi | Chạm < 44 px (390) | Ảnh | Sửa / để lại |
|---|---|---|---|---|---|
| ban_hang (POS) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 3 → 0 | [truoc_ban_hang_390](anh/truoc_ban_hang_390.png) · [sau_ban_hang_390](anh/sau_ban_hang_390.png) · [truoc_ban_hang_1280](anh/truoc_ban_hang_1280.png) · [sau_ban_hang_1280](anh/sau_ban_hang_1280.png) | đã sửa (CSS chung `.btn/.input/.select` ≥ 44 px) |
| khach_hang (Customers.jsx (MATKHAU-1)) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 9 → 1 | (chỉ có số đo) | để lại (chỉ chụp, B3) |
| don_hang (POS) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 14 → 0 | [truoc_don_hang_390](anh/truoc_don_hang_390.png) · [sau_don_hang_390](anh/sau_don_hang_390.png) · [truoc_don_hang_1280](anh/truoc_don_hang_1280.png) · [sau_don_hang_1280](anh/sau_don_hang_1280.png) | đã sửa (CSS chung `.btn/.input/.select` ≥ 44 px) |
| bao_cao (POS) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 6 → 0 | (chỉ có số đo) | đã sửa (CSS chung `.btn/.input/.select` ≥ 44 px) |
| hom_nay (POS) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 6 → 0 | [truoc_hom_nay_390](anh/truoc_hom_nay_390.png) · [sau_hom_nay_390](anh/sau_hom_nay_390.png) · [truoc_hom_nay_1280](anh/truoc_hom_nay_1280.png) · [sau_hom_nay_1280](anh/sau_hom_nay_1280.png) | đã sửa (CSS chung `.btn/.input/.select` ≥ 44 px) |
| ma_giam_gia (POS) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 6 → 0 | [truoc_ma_giam_gia_390](anh/truoc_ma_giam_gia_390.png) · [sau_ma_giam_gia_390](anh/sau_ma_giam_gia_390.png) · [truoc_ma_giam_gia_1280](anh/truoc_ma_giam_gia_1280.png) · [sau_ma_giam_gia_1280](anh/sau_ma_giam_gia_1280.png) | đã sửa (CSS chung `.btn/.input/.select` ≥ 44 px) |
| hoan_tien (POS) | 390 ✓ · 820 ✓ · 1280 ✓ | — | 0 → 0 | (chỉ có số đo) | không có lỗi đo được |
| mau_hoa_don (POS) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 113 → 28 | [truoc_mau_hoa_don_390](anh/truoc_mau_hoa_don_390.png) · [sau_mau_hoa_don_390](anh/sau_mau_hoa_don_390.png) | đã sửa phần lớn (CSS chung ≥ 44 px); còn 28 phần tử có lớp riêng / trong khung tự vẽ — để lại |
| quan_ly (POS) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 2 → 1 | [truoc_quan_ly_390](anh/truoc_quan_ly_390.png) · [sau_quan_ly_390](anh/sau_quan_ly_390.png) | đã sửa phần lớn (CSS chung ≥ 44 px); còn 1 phần tử có lớp riêng / trong khung tự vẽ — để lại |
| don_thu (POS) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 2 → 0 | (chỉ có số đo) | đã sửa (CSS chung `.btn/.input/.select` ≥ 44 px) |
| don_app (POS) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 2 → 0 | [truoc_don_app_390](anh/truoc_don_app_390.png) · [sau_don_app_390](anh/sau_don_app_390.png) | đã sửa (CSS chung `.btn/.input/.select` ≥ 44 px) |
| giao_hang (GiaoHang (đã gộp KH-MUA-2)) | 390 ✓ · 820 ✓ · 1280 ✓ | — | 1 → 1 | [truoc_giao_hang_390](anh/truoc_giao_hang_390.png) · [sau_giao_hang_390](anh/sau_giao_hang_390.png) | không có lỗi đo được |
| man_khach (ManKhach (không đăng nhập)) | 390 ✓ · 820 ✓ · 1280 ✓ | — | 0 → 0 | (chỉ có số đo) | không có lỗi đo được |
| cai_dat_packages (POS) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 2 → 0 | (chỉ có số đo) | đã sửa (CSS chung `.btn/.input/.select` ≥ 44 px) |
| cai_dat_goiNap (POS) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 2 → 0 | (chỉ có số đo) | đã sửa (CSS chung `.btn/.input/.select` ≥ 44 px) |
| cai_dat_users (POS) | 625 → 390 ✓ · 861 → 820 ✓ · 1280 ✓ | TRÀN NGANG (bảng 625 px trong trang); vùng chạm < 44 px | 6 → 4 | [truoc_cai_dat_users_390](anh/truoc_cai_dat_users_390.png) · [sau_cai_dat_users_390](anh/sau_cai_dat_users_390.png) | đã sửa (bọc `.table-responsive`) |
| cai_dat_permissions (POS) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 40 → 0 | (chỉ có số đo) | đã sửa (CSS chung `.btn/.input/.select` ≥ 44 px) |
| cai_dat_backup (POS) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 78 → 0 | (chỉ có số đo) | đã sửa (CSS chung `.btn/.input/.select` ≥ 44 px) |
| cai_dat_loyalty (POS) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 19 → 1 | (chỉ có số đo) | đã sửa phần lớn (CSS chung ≥ 44 px); còn 1 phần tử có lớp riêng / trong khung tự vẽ — để lại |
| cai_dat_rewards (POS) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 9 → 0 | (chỉ có số đo) | đã sửa (CSS chung `.btn/.input/.select` ≥ 44 px) |
| cai_dat_signup (POS) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 17 → 0 | (chỉ có số đo) | đã sửa (CSS chung `.btn/.input/.select` ≥ 44 px) |
| cai_dat_flash (POS) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 6 → 0 | (chỉ có số đo) | đã sửa (CSS chung `.btn/.input/.select` ≥ 44 px) |
| cai_dat_tiers (POS) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 19 → 3 | (chỉ có số đo) | đã sửa phần lớn (CSS chung ≥ 44 px); còn 3 phần tử có lớp riêng / trong khung tự vẽ — để lại |
| cai_dat_gioHoatDong (POS) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 11 → 2 | [truoc_cai_dat_gioHoatDong_390](anh/truoc_cai_dat_gioHoatDong_390.png) · [sau_cai_dat_gioHoatDong_390](anh/sau_cai_dat_gioHoatDong_390.png) · [truoc_cai_dat_gioHoatDong_1280](anh/truoc_cai_dat_gioHoatDong_1280.png) · [sau_cai_dat_gioHoatDong_1280](anh/sau_cai_dat_gioHoatDong_1280.png) | đã sửa phần lớn (CSS chung ≥ 44 px); còn 2 phần tử có lớp riêng / trong khung tự vẽ — để lại |
| cai_dat_manKhach (POS) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 24 → 9 | (chỉ có số đo) | đã sửa phần lớn (CSS chung ≥ 44 px); còn 9 phần tử có lớp riêng / trong khung tự vẽ — để lại |
| cai_dat_chuongTrinh (POS) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 11 → 0 | (chỉ có số đo) | đã sửa (CSS chung `.btn/.input/.select` ≥ 44 px) |
| cai_dat_giaoHang (POS) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 11 → 0 | (chỉ có số đo) | đã sửa (CSS chung `.btn/.input/.select` ≥ 44 px) |
| cai_dat_quangCao (POS) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 4 → 0 | (chỉ có số đo) | đã sửa (CSS chung `.btn/.input/.select` ≥ 44 px) |
| cai_dat_appKh (POS) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 3 → 0 | (chỉ có số đo) | đã sửa (CSS chung `.btn/.input/.select` ≥ 44 px) |
| cai_dat_pin (POS) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 5 → 0 | (chỉ có số đo) | đã sửa (CSS chung `.btn/.input/.select` ≥ 44 px) |
| kho_viec (Kho/** (KHO-MON-1)) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 12 → 8 | (chỉ có số đo) | để lại (chỉ chụp, B3) |
| kho_pc (Kho/** (KHO-MON-1)) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 10 → 8 | (chỉ có số đo) | để lại (chỉ chụp, B3) |
| kho_ton (Kho/** (KHO-MON-1)) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 13 → 9 | (chỉ có số đo) | để lại (chỉ chụp, B3) |
| kho_nh (Kho/** (KHO-MON-1)) | 390 ✓ · 820 ✓ · 1280 ✓ | — | 8 → 8 | (chỉ có số đo) | để lại (chỉ chụp, B3) |
| kho_ps (Kho/** (KHO-MON-1)) | 390 ✓ · 820 ✓ · 1280 ✓ | — | 8 → 8 | (chỉ có số đo) | để lại (chỉ chụp, B3) |
| kho_dh (Kho/** (KHO-MON-1)) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 15 → 9 | (chỉ có số đo) | để lại (chỉ chụp, B3) |
| kho_phieu (Kho/** (KHO-MON-1)) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 13 → 8 | (chỉ có số đo) | để lại (chỉ chụp, B3) |
| kho_sp (Kho/** (KHO-MON-1)) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 15 → 12 | (chỉ có số đo) | để lại (chỉ chụp, B3) |
| kho_nhomgia (Kho/** (KHO-MON-1)) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 40 → 7 | (chỉ có số đo) | để lại (chỉ chụp, B3) |
| kho_nl (Kho/** (KHO-MON-1)) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 12 → 8 | (chỉ có số đo) | để lại (chỉ chụp, B3) |
| kho_dm (Kho/** (KHO-MON-1)) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 18 → 12 | (chỉ có số đo) | để lại (chỉ chụp, B3) |
| kho_haohut (Kho/** (KHO-MON-1)) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 12 → 7 | (chỉ có số đo) | để lại (chỉ chụp, B3) |
| kho_caidat (Kho/** (KHO-MON-1)) | 390 ✓ · 820 ✓ · 1280 ✓ | vùng chạm < 44 px | 37 → 24 | (chỉ có số đo) | để lại (chỉ chụp, B3) |

## Lỗi tìm ra và cách sửa (B2)
1. **Tràn ngang `/settings?the=users`** (scrollWidth 625 / 390 và 861 / 820): bảng nhân viên 6 cột không bọc khung cuộn → kéo cả trang. Sửa: bọc `<div className="table-responsive">` cho 4 bảng rộng của Settings.jsx (nhân viên · gói · quà · khôi phục). Ca: B2c + đột biến BV-BANG-HET-CUON-NGANG.
2. **Dải trống cứng giữa món cuối và thanh dưới (D6)** — nguyên nhân ĐO ĐƯỢC: `.bh { height: calc(100dvh − 160px …) }` trừ thanh dưới 160 px trong khi thanh chỉ cao ~73 px, cộng `.main-content { padding-bottom: 80px }` → khe 87 px (đúng giả thuyết của chat, ảnh `anh/truoc_d6_*`). Sửa MỘT chỗ: `--cao-thanh-duoi` + `--nho-nut-giua` → `--chua-duoi`; `.bh` và `.main-content` cùng đọc nó. Chrome 390 × 844 và 360 × 740: khe = 26 px = đúng phần nhô nút tròn (giỏ trống · có món · trang giỏ · có khung giao); trang không cuộn thừa. Ca D6a–f + đột biến VS-TRA-LAI-SO-160…
3. **Vùng chạm < 44 px ở điện thoại**: hơn 500 phần tử trên ~40 màn (nút `.btn`, ô `.input` / `select`, nút / ô trần chỉ có style nội dòng, nút của Mẫu hoá đơn). Sửa ở `index.css` (khối ≤ 768 px): `.btn, .input, .select, .form-input { min-height: 44px }` và nút / ô nhập trần trong `.main-content`; `.preset-btn / .size-btn / .align-btn` ở Mẫu hoá đơn. Ca B2a · B2b · B2e. **Để lại**: `.kho-tab` (85 chip, `Kho/kho.css` — vùng Cấm, KHO-MON-1).
4. **Màn Bán hàng điện thoại sát mép trái / phải** (tên quán, thẻ món chạm mép): `.bh { padding: 0 10px }` ≤ 768 px. Ca B2d. **Giao hàng**: `.gh { padding: .5rem }` ≤ 760 px (nút ← không dính mép). Ca B2f.
5. Các lỗi B2 còn lại (chip co mất chữ, ô nhập kéo dài hết màn máy tính, ô tick lệch dòng, thanh dính bị che): **không đo được lỗi** ở dữ liệu thử bằng `scrollWidth` / vùng chạm; đã nhìn ảnh Đơn hàng / Hôm nay / Giao hàng / Giờ mở cửa / Điểm & quà / Mã giảm giá / Bán hàng — không thấy chip bị cắt chữ; thanh dưới + nút tròn không che nội dung (đo trong D6). Ô nhập ở máy tính 1.280 px của các thẻ Cài đặt vẫn dài hết khung thẻ (không đo là lỗi, để lại).

## Ảnh D5 / D6 / C3 (điện thoại)
- Bán hàng 360 px: [trước](anh/truoc_ban_hang_360.png) · [sau](anh/sau_ban_hang_360.png); 390 px ở bảng trên.
- D6 đo đáy vùng món (giỏ trống · giỏ có món · trang giỏ · có khung giao): [trước 390](anh/truoc_d6_gio_trong_390.png) · [sau 390](anh/sau_d6_gio_trong_390.png) · [sau, giỏ có món](anh/sau_d6_gio_co_mon_390.png) · [sau, khung giao](anh/sau_d6_khung_giao_390.png) · [sau 360](anh/sau_d6_gio_trong_360.png).
- Thử tay C3: [Mã giảm giá có ←](anh/sau_c3_ma_giam_gia_390.png) · [Giao hàng có ←](anh/sau_c3_giao_hang_390.png) · [ngăn Thêm](anh/sau_c3_menu_them_390.png).

## Chưa kiểm / để lại
- **Khung chọn món** (cửa sổ chọn đá / đường / topping của Bán hàng) và các cửa sổ nổi khác: CHƯA CHỤP (harness chỉ chụp trang, không mở khung).
- Nhân viên không có quyền Hôm nay ở Chrome: chỉ dựng `dungMenu` bằng esbuild (ca D1b), chưa bấm bằng tài khoản đó.
- Dữ liệu là kho thử gần như rỗng: bảng đầy dòng (Đơn hàng thật, Khách thật) có thể tràn mà ảnh này không thấy.
- Chromium của máy mây, không phải iPhone / trình duyệt quầy (env(safe-area-inset-*) = 0).
- Màn Kho/**, Customers.jsx: chỉ chụp. Màn `/man-khach` (máy tính bảng của khách, ngoài Layout) không có ← vì không phải màn con của POS.
- Mẫu hoá đơn (InvoiceSettings.jsx): ~62 mã màu của trình soạn hoá đơn giữ nguyên (màu tờ in thật) — không đổi sang biến chung; Phát hiện.
