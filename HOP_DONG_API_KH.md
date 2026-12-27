# Hợp đồng cổng `/api/kh` — POS ↔ App KH

PHIEN_BAN: 75
NGAY: 2026-12-27
DOC_TU_CODE: POS main (KH-SP-1 + KH-MUA-1 + CT-1a + HANG-1 + CK-NOIDUNG-1 + KH-TOMTAT-1 + KH-THE-1) + HUY-1 + VOUCHER-2 + QC-APP-1 + KH-NAP-1 + MATKHAU-1 + QUA-TANG-1 (routes/kh/giftCard.js, utils/giftCard.js, nang_cap/056_gift_card.js, routes/kh/matKhau.js, utils/matKhauKhach.js, nang_cap/038_mat_khau_khach.js, utils/lichSuVi.js, routes/goi-nap.js, routes/thanh-toan.js, utils/viKhach.js, routes/quang-cao.js, nang_cap/028_quang_cao.js, routes/chuong-trinh.js, routes/tiers.js, server/routes/kh/index.js, loi.js, middleware/khachAuth.js, utils/pinKhach.js, utils/maKhach.js,
  routes/wallets.js loiGhi, routes/signup-codes.js, utils/giaHang.js, utils/gioHoatDong.js, utils/donApp.js, utils/dongHoaDon.js, utils/giuCho.js, utils/membershipStatus.js, nang_cap/003_xung_ho_khach.js,
  nang_cap/005_thong_tin_mon.js, utils/quaChaoMung.js, nang_cap/061_qua_chao_mung.js (VI-QUA-1; VI-QUA-2: utils/viKhach.js quaKhiTru), utils/thongTinMon.js, utils/nhuCau.js + nang_cap/068_nhu_cau.js (NHU-CAU-1), nang_cap/006_don_app.js, nang_cap/013_hang.js, nang_cap/023_quyen_loi_hang.js) + KH-MUA-2 (routes/kh/giao.js, utils/giaoHang.js, nang_cap/039_giao_app.js) + XOA-TK-1 (utils/xoaTaiKhoan.js, nang_cap/046_xoa_tai_khoan.js) + DANH-GIA-1 (utils/danhGia.js, nang_cap/063_danh_gia.js) + HO-SO-2 (utils/hoSoKhach.js, nang_cap/062_ho_so.js) + DOI-DIEM-1 (utils/doiQua.js, nang_cap/050_doi_diem.js) + GIOI-THIEU-1 (utils/gioiThieu.js, nang_cap/055_gioi_thieu.js) + WALLET-1 (utils/theVi.js; WALLET-2: theViDungDuoc → /toi.the_vi) + THONG-TIN-MON-1 (nang_cap/073_gioi_thieu_youtube.js) + ANH-APP-1 (utils/anhThe.js, nang_cap/074_anh_the_them.js, routes/rewards.js) + QUAN-TT-1 + QUAN-TT-2 (utils/thongTinQuan.js — GET /quan) + XOA-TB-1 (utils/xoaTaiKhoan.js — máy nhận thông báo, qua_hien_vat_cho_nhan) + SO-DIA-CHI-1 (utils/soDiaChi.js, routes/kh/diaChi.js, nang_cap/079_so_dia_chi.js) + NHAN-MON-1 (utils/nhanMon.js, nang_cap/*_nhan_mon.js — `nhan` của /menu) + CO-LY-1 (utils/coLy.js, nang_cap/088_co_ly.js) + LAM-TRON-1a (utils/lamTron.js, nang_cap/090_lam_tron.js, routes/hoaDon.js dungLamTron) + LAM-TRON-1b (routes/kh/nhapMaBill.js, utils/maBill.js, utils/maKhach.js giayChoNhanMa, nang_cap/095_nhap_ma_bill.js) + GIOVANG-1 (utils/flashState.js, utils/giaHang.js giaGioVang / chonGioVang — `gia_mon`, `uu_dai_gv_sap`) + TANG-TAY-1 (viec/tangTay.js — dòng điểm / nguồn voucher `quan_tang`) + DIEM-HESO-3 (utils/dotGiam.js docDotNgay, routes/products.js layMenuQuay — `nhan_diem_dot`; utils/diemThat.js heSoBan; routes/hoaDon.js + utils/dongHoaDon.js — nhãn ×k trong `hoa_don[]`) + KHOA-KH-1 (khoa_khach/duLieu.js, nang_cap/104_khoa_khach.js — `TK_BI_KHOA`) + KH-THEM-TT-1 (routes/kh/index.js — `uu_dai_dot`; utils/donApp.js giaoChoApp + `da_tra_sau_hoan` — utils/tienDaTra.js daTraSauHoan, routes/thanh-toan.js cheSdt; utils/dongHoaDon.js — `diem_thu_hoi`, `nhan_uu_dai`) + TIEN-THUA-2 (utils/tienThoi.js, nang_cap/105_tien_thoi.js, utils/maBill.js hetHanMaDon, routes/kh/nhapMaBill.js, routes/hoaDon.js dungTienThoi, utils/lichSuVi.js phanLoai) — bài thử cong_cu/thu_HOPDONG_KH.js canh khớp code

<!-- Nguồn DUY NHẤT về cổng /api/kh. Chủ: POS. Đổi cổng → đổi file này cùng PR, tăng PHIEN_BAN, ghi nhật ký (luật L2).
     Khối HOP_DONG_MAY_DOC là phần máy đọc: bài thử hợp đồng của POS và bộ kiểm của App KH cùng dựa vào nó. -->

## Chung
- Địa chỉ: `https://www.pos-tuquyduong.io.vn/api/kh` (CÓ `www` — bản không `www` tự chuyển hướng, trình duyệt chặn yêu cầu bị chuyển
  hướng từ App). Mọi câu trả lời thành công có `success: true`.
- Đăng nhập xong nhận `token`; các cửa "token: có" gửi `Authorization: Bearer <token>`. Thiếu / sai / hết hạn → 401 `KH_TOKEN_SAI`.
  Cửa "token: không bắt buộc" (`/menu`, từ v3): KHÔNG gửi tiêu đề `Authorization` thì vẫn 200; CÓ gửi mà sai / hết hạn (kể cả `Bearer null`)
  → 401 `KH_TOKEN_SAI` — chưa đăng nhập / đã đăng xuất thì App KHÔNG gửi tiêu đề này.
- Lỗi luôn `{ error: '<lời tiếng Việt>', code: 'MA_IN_HOA' }` — App hiện nguyên `error`.
- SĐT khách luôn lấy từ token, không bao giờ từ thân yêu cầu. Đơn / dữ liệu của khách khác → 404 như không có.
- **Giờ:** mọi trường giờ (`ngay`, `ngay_tao`, `ton_luc`…) là **giờ Việt Nam**, dạng `YYYY-MM-DDTHH:mm:ss`, KHÔNG có hậu tố múi giờ. App KHÔNG
  đưa thẳng vào `new Date(...)` (trình duyệt sẽ hiểu là giờ máy khách) — đọc như giờ `Asia/Ho_Chi_Minh`. "Bây giờ" lấy từ máy chủ (cửa giờ
  hoạt động, từ v2), không lấy đồng hồ điện thoại.

## Các cửa (phiên bản 6)
| Cửa | Token | Gửi | Trả (ngoài `success`) |
|---|---|---|---|
| `POST /dang-nhap/xin-ma` | không | `{ sdt }` | `lay_ma_tai_quay` (true = khách hỏi mã ở quầy) |
| `POST /dang-nhap/xac-minh` | không | `{ sdt, ma, ten?, xung_ho?, dia_chi?, ma_gioi_thieu?, dong_y_chinh_sach? }` (mã 6 số; `ma_gioi_thieu` v36 — xem "Ghi chú v36"; `dong_y_chinh_sach` v39 — xem "Ghi chú v39"; khách MỚI thiếu `ten` hoặc `xung_ho` → `CAN_TEN`; khách MỚI chưa đồng ý đủ bản bắt buộc → 403 `CHUA_DONG_Y` — v50; khách cũ: `ten`, `xung_ho`, `dia_chi` bị bỏ qua) — xem "Đăng ký 3 bước" | `token`, `khach { sdt, ten, ngay_tao, xung_ho, dia_chi, ngay_sinh, email, gioi_tinh }` (`email`, `gioi_tinh` v30) |
| `POST /dang-nhap/mat-khau` | không | `{ sdt, mat_khau }` — xem "Ghi chú v22" | `token`, `khach { sdt, ten, ngay_tao, xung_ho, dia_chi, ngay_sinh, email, gioi_tinh }` (như xác minh) |
| `POST /dang-nhap/passkey/bat-dau` | không | — (dùng chung trần ≤ 300 lần / phút mỗi IP với `/menu`) | `tuy_chon` — xem "Ghi chú v71" |
| `POST /dang-nhap/passkey/xong` | không | `{ tra_loi }` — xem "Ghi chú v71" | `token`, `khach { sdt, ten, ngay_tao, xung_ho, dia_chi, ngay_sinh, email, gioi_tinh }` (như mật khẩu), `passkey_id` |
| `GET /hang` | không | — | `data[] { id, ten, phan_tram, phan_tram_nhom_dac_biet, chi_cap, goi[] { so_thang, gia }, thu_bac, gia_the, thu_tu, quyen_loi[], anh }` — hạng đang bật, xếp theo `thu_bac` (v10 — xem "Ghi chú v10"; `quyen_loi` v13; `anh` v43 — xem "Ghi chú v43") |
| `GET /quan` | không | — (không token: dùng chung trần ≤ 300 lần / phút mỗi IP với `/menu`, vượt → 429 `QUA_NHIEU_LAN`) | `ten, dia_chi, dien_thoai, zalo, email, ban_do, ten_ho_kd, so_dkhkd, ngay_cap_dkhkd, noi_cap_dkhkd, ma_so_thue, nguoi_dai_dien, ma_bill { do_dai, nhom[] }` — thông tin quán (chuỗi hoặc `null`); xem "Ghi chú v43"; `ban_do` + tích hiện web v45 — xem "Ghi chú v45"; 6 ô pháp lý v47 — xem "Ghi chú v47"; `ma_bill` v60 — xem "Ghi chú v61" |
| `GET /gio-vang` | không | — | `dang_chay, bat_dau, ket_thuc, phan_tram, mon[], gia_mon[] { ma, pt, gia }` (mã món = `ma` của `/menu`) — xem "Giờ vàng"; `gia_mon` + `phan_tram` = % cao nhất (v62): xem "Ghi chú v62". **Không có suất** (POS không đếm suất) |
| `GET /gio-hoat-dong` | không | — | `bay_gio, dang_mo, nhan_don, hom_nay { mo, dong } \| null, mo_lai_luc \| null, thong_bao, lich_tuan[] { thu, mo, dong, nghi }, ngay_nghi[] { ngay, ly_do }, bao_nghi` — xem "Giờ hoạt động" |
| `GET /chuong-trinh` | không | — (không token: dùng chung trần ≤ 300 lần / phút mỗi IP với `/menu`, vượt → 429 `QUA_NHIEU_LAN`) | `data[] { ma, ten, mo_ta, loai, dang_bat, kieu, kenh, anh, bat_dau, ket_thuc }` — chương trình đặc biệt đang bật và trong thời gian chạy; xem "Ghi chú v9" (v69 thêm 5 trường) |
| `GET /quang-cao` | không | — (không token: dùng chung trần ≤ 300 lần / phút mỗi IP với `/menu`, vượt → 429 `QUA_NHIEU_LAN`) | `bay_gio, data[] { id, chu_dai, tieu_de, phu, chu_nut, dich, ma_mon, tu_gio, den_gio, uu_tien }` — dải quảng cáo + banner Trang chủ hôm nay; xem "Ghi chú v16" |
| `GET /goi-nap` | không | — (không token: dùng chung trần ≤ 300 lần / phút mỗi IP với `/menu`, vượt → 429 `QUA_NHIEU_LAN`) | `data[] { ma, ten, tra, vao, anh }` — gói nạp đang bật, thứ tự quầy; xem "Ghi chú v17"; `anh` v43 — xem "Ghi chú v43" |
| `GET /gift-card` | không | — (không token: dùng chung trần ≤ 300 lần / phút mỗi IP với `/menu`, vượt → 429 `QUA_NHIEU_LAN`) | `menh_gia[] { ma, ten, khach_tra, vao_tk }` — mệnh giá gift card đang bán, thứ tự quầy; xem "Ghi chú v35" |
| `GET /gift-card/da-mua` | có | — (SĐT từ token; tham số khác bị bỏ qua) | `data[] { ma_the, menh_gia, mua_luc, trang_thai, het_han_nhap }` — gift card CHÍNH khách đã mua; xem "Ghi chú v35" |
| `POST /gift-card/nhap` | có | `{ ma }` (mã 12 ký tự — gõ thường / có gạch / khoảng trắng đều nhận — hoặc nguyên link QR `https://tuquyduong.com/nhanqua?ma=<mã>`; chuỗi ≤ 200 ký tự); chưa đồng ý đủ bản bắt buộc → 403 `CHUA_DONG_Y` (v50) | `vao_tk, so_du_vi, da_nhap_truoc` — xem "Ghi chú v35" |
| `GET /toi` | có | — | `khach { sdt, ten, ngay_tao, xung_ho, dia_chi, ngay_sinh, email, gioi_tinh, qr, hang, so_du_vi, qua_chao_mung, co_mat_khau, co_pin, gioi_thieu, hoa_don?, dong_y_phien_ban, the_vi, dia_chi_ds[] }` (`dia_chi_ds[] { id, ten, dia_chi, chu, phuong, ma_vi_tri, ghi_chu, mac_dinh }` v48 — xem "Ghi chú v48"; `co_mat_khau` v22; `co_pin` v25 — xem "Ghi chú v25"; `email`, `gioi_tinh`, `hoa_don` v30 — xem "Ghi chú v30"; `qua_chao_mung` v32 — xem "Ghi chú v32"; `gioi_thieu` v36 — xem "Ghi chú v36"; `dong_y_phien_ban` v39 — xem "Ghi chú v39"; `the_vi` v44 — xem "Ghi chú v44") — `hang { id, ten, phan_tram, phan_tram_nhom_dac_biet, het_han } \| null` (hạng CAO NHẤT còn hạn; `het_han` null = không thời hạn — v10); `so_du_vi` xem dưới |
| `PUT /toi` | có | `{ ten?, xung_ho?, dia_chi?, ngay_sinh?, email?, gioi_tinh?, hoa_don? }` — ít nhất một khoá; xem "Hồ sơ", "Ghi chú v9", "Ghi chú v30" | `khach { sdt, ten, ngay_tao, xung_ho, dia_chi, ngay_sinh, email, gioi_tinh, hoa_don? }` |
| `POST /toi/dong-y` | có | `{ phien_ban }` (số nguyên 1–9999) — xem "Ghi chú v39" | `dong_y_phien_ban` |
| `POST /toi/dia-chi` | có | `{ ten, chu?, phuong?, ma_vi_tri?, ghi_chu?, mac_dinh? }` — xem "Ghi chú v48" | `dia_chi_ds[]`, `dia_chi` (địa chỉ vừa thêm = `id` lớn nhất) |
| `PUT /toi/dia-chi/:id` | có | khoá cần sửa trong `{ ten, chu, phuong, ma_vi_tri, ghi_chu, mac_dinh: true }` — xem "Ghi chú v48" | `dia_chi_ds[]`, `dia_chi` |
| `DELETE /toi/dia-chi/:id` | có | — (`id` = `dia_chi_ds[].id`) — xem "Ghi chú v48" | `dia_chi_ds[]`, `dia_chi` |
| `POST /gia-han` | có | — | `token`, `het_han` — xem "Tự gia hạn" |
| `GET /menu` | không bắt buộc | — (không token: ≤ 300 lần / phút mỗi IP, vượt → 429 `QUA_NHIEU_LAN`) | `data[] { ma, ten, nhom, nhom_ten, nhom_thu_tu, gia, con_hang, ton_cu, ton_luc, gia_hang[] { hang_id, gia }, dot, gia_dot, uu_dai, nhu_cau[], the_chat[], mo_ta, cong_dung, thanh_phan, anh, moi, gioi_thieu, youtube, nhan[] { ma, ten, mau, mau_chu }, co, he_so_diem, nhan_diem_dot }` (`he_so_diem` v64 — "Ghi chú v64"; `nhan_diem_dot` + `he_so_diem` lẻ v65 — "Ghi chú v65") + cấp ngoài `nhu_cau_ds[] { id, ten, anh, icon, thu_tu }` (v37: xem "Ghi chú v37") — `con_hang` có thể `null`; trường mới (v4) xem "Ghi chú v4"; `anh` (v21): xem "Ghi chú v21"; `ghi_chu_nhanh[]`, `topping[]` + cấp ngoài `topping_toi_da_phan` (v20): xem "Ghi chú v20"; `nhom_ten`, `nhom_thu_tu` (v19): xem nhật ký v19; `gioi_thieu`, `youtube` v42: xem "Ghi chú v42"; cấp ngoài `nhom_ds[] { ma, ten, anh, thu_tu }` + `o_co_dinh { tat_ca, nap, the, ban_chay, moi, hot, dac_biet, uu_dai }` (v43; 5 khoá sau thêm ở v58): xem "Ghi chú v43" + "Ghi chú v58"; `nhan[]` (v52): xem "Ghi chú v52"; `dot`, `gia_dot`, `uu_dai` (+ `topping[]` có `dot`, `gia_dot`) v54: xem "Ghi chú v54"; `co` (v55 — cỡ ly): xem "Ghi chú v55"; `co[].uu_dai` (v56): xem "Ghi chú v56"; `uu_dai_gv_sap` (món + `co[]`, v62): xem "Ghi chú v62"; `uu_dai_dot` (món + `co[]`, v70 — giá đợt + hạng, không Giờ vàng): xem "Ghi chú v70"; `combo[]` (v74) — combo bán ở App, xem "Ghi chú v74" |
| `GET /diem` | có | — | `points`, `history[] { id, type, points, order_id, expires_at, reason, created_at }` (tên trường ghi v56 — xem "Ghi chú v56") |
| `GET /qua` | có | — | `diem`, `data[] { id, ten, loai, diem, du_diem, con, mo_ta, doi_o, anh }` — kho quà đổi điểm; xem "Ghi chú v31"; `anh` v43 — xem "Ghi chú v43"; quán tạm dừng đổi quà → `data: []` (v57 — "Ghi chú v57") |
| `POST /qua/:id/doi` | có | `{ ma_bam? }` (`id` = `data[].id` của `GET /qua`) — KHÔNG cần PIN, chỉ quà `loai: "voucher"`; chưa đồng ý đủ bản bắt buộc → 403 `CHUA_DONG_Y` (v50); quán tạm dừng đổi quà → 403 `DOI_QUA_TAT` (v57) | `data { ma, loai, ten, het_han, diem_da_tru, diem_con }` — xem "Ghi chú v31", "Ghi chú v57" |
| `GET /qua-da-doi` | có | — | `data[] { id, ten, loai, diem, ma, het_han, tao_luc, nhan_luc, hoan_luc, trang_thai }` (100 phiếu mới nhất) — xem "Ghi chú v31" |
| `GET /voucher` | có | `?all=1` lấy cả mã đã dùng / hết hạn | `data[] { code, reward_name, discount_type, discount_value, expires_at, status, min_order, giam_ship, … }`, `ma_khach_moi` — mỗi dòng `data[]` thêm `mo_ta`, `nguon`, `kieu` (v15): xem "Ghi chú v15"; tên trường ghi v56 — xem "Ghi chú v56"; `nguon` vào khối máy đọc v67 — "Ghi chú v67" |
| `GET /vi` | có | `?trang=N` (20 dòng / trang) | `trang`, `con_nua`, `qua_chao_mung`, `data[] { ngay, loai, so_tien, thuong, ma_don, ghi_chu }` — lịch sử tài khoản của chính khách; xem "Ghi chú v17", "Ghi chú v32" |
| `GET /don` | có | `?trang=N` (20 đơn / trang) | `trang`, `con_nua`, `data[] { ma, so_hd, ngay, tong, da_tra, trang_thai, thanh_toan, tien_trinh, qr, tien_ve_cho_doi_soat, tien_ve_da_cong_vi, thong_bao_tien_ve, hoan_vao_tai_khoan, hoan_vao_tai_khoan_mot_phan, den_bu, ly_do_huy, hoan_ngoai[] { so_tien, cach, luc }, cach_tra, giu_vi, con_lai, kenh, cach_nhan, tra[] { cach, so_tien }, so_mon, mon_dau, giam, giao }` — `hoan_ngoai` (v60): "Ghi chú v60"; `giao` (v23): "Ghi chú v23"; gồm cả đơn App chưa trả (v5); `kenh` … `giam` (v12): xem "Ghi chú v12"; `cach_tra` / `giu_vi` / `con_lai` (v6): xem "Ghi chú v6"; `so_hd`, `tien_ve_da_cong_vi`, `thong_bao_tien_ve` (v10): xem "Ghi chú v10"; `hoan_vao_tai_khoan`, `ly_do_huy` (v14): xem "Ghi chú v14"; `giao.nguoi_nhan`, `giao.sdt_nhan_che` (v70): "Ghi chú v70"; đơn có combo (v74): `so_mon` / `mon_dau` tính combo là một món — "Ghi chú v74"; `hoan_vao_tai_khoan_mot_phan`, `den_bu` (v75): "Ghi chú v75" |
| `GET /don/:ma` | có | — (`ma` = mã đơn App hoặc mã bill) | `don { ma, so_hd, ngay, tong, da_tra, trang_thai, thanh_toan, tien_trinh, qr, tien_ve_cho_doi_soat, tien_ve_da_cong_vi, thong_bao_tien_ve, hoan_vao_tai_khoan, hoan_vao_tai_khoan_mot_phan, den_bu, ly_do_huy, hoan_ngoai[] { so_tien, cach, luc }, mon[] { ma, ten, co, so_luong, don_gia, thanh_tien, ghi_chu, loai? }, cach_tra, giu_vi, con_lai, kenh, cach_nhan, tra[] { cach, so_tien }, so_mon, mon_dau, giam, giao, tra_qua_chao_mung, da_tra_sau_hoan, hoa_don[] { loai, trai, phai, dam, gach, ghi_chu, nhan_uu_dai? } }` — `tra_qua_chao_mung` (v34): "Ghi chú v34"; `giao` (v23): "Ghi chú v23"; trường v6: xem "Ghi chú v6"; v10: "Ghi chú v10"; v12: "Ghi chú v12"; dòng thẻ (v13): "Ghi chú v13"; `hoan_vao_tai_khoan`, `ly_do_huy` (v14): "Ghi chú v14"; `mon[].co` (v56): "Ghi chú v56"; `hoan_ngoai` (v60): "Ghi chú v60"; `mon[].don_gia` giá gốc mọi trạng thái (v67): "Ghi chú v67"; `da_tra_sau_hoan`, `giao.nguoi_nhan` / `giao.sdt_nhan_che`, dòng `diem_thu_hoi`, `hoa_don[].nhan_uu_dai` (v70): "Ghi chú v70"; combo là MỘT phần tử `mon[]` có `thanh_phan[]` (v74) — "Ghi chú v74"; `hoan_vao_tai_khoan_mot_phan`, `den_bu`, `da_tra_sau_hoan` trừ thêm phần đền (v75): "Ghi chú v75" |
| `POST /gio/bao-gia` | có | `{ mon[] { ma, so_luong, ghi_chu?, co? } \| { ma, so_luong, ghi_chu?, chon[] { o, ma, co?, topping? } } \| { loai: "the", hang_id, so_thang, so_luong? } \| { loai: "nap", ma_goi, so_luong? } \| { loai: "gift", ma_menh_gia, so_luong? }, ma_giam?, vouchers?, cach_nhan: "tai_quan" \| "giao", giao? { ma_bao_phi, ten, sdt, ghi_chu? } }` — giao: "Ghi chú v23"; xem "Đặt đơn", dòng thẻ: "Ghi chú v13", `vouchers`: "Ghi chú v15", dòng nạp: "Ghi chú v17", dòng gift: "Ghi chú v35" | `dong[] { ma, co, so_luong, don_gia, thanh_tien, topping? }` (`co` v55 — "Ghi chú v55"; `topping` v19 — "Ghi chú v19"; dòng thẻ thêm `loai, hang_id, so_thang`, `ma` null; dòng nạp thêm `loai, ma_goi`, `ma` null — v17; dòng gift thêm `loai, ma_menh_gia`, `ma` null — v35), `tam_tinh, giam[] { loai, so_tien, ma?, ten? }, phi_giao, tong, ma_giam_loi, voucher_loi[] { ma, code, error }, qua_chao_mung_dung_duoc` (v34 — "Ghi chú v34"), `vouchers_xet[] { ma, dung_duoc, ly_do }` (v51 — "Ghi chú v51"), `diem_du_kien` (v64 — "Ghi chú v64"; trừ phần quà v67 — "Ghi chú v67"); dòng combo (`chon`) v74 — "Ghi chú v74" |
| `POST /don` | có | thân báo giá + `cach_tra`, `pin?`, `khoa_gui`, `tong_da_xem` — xem "Đặt đơn"; khách chưa đồng ý đủ bản bắt buộc → 403 `CHUA_DONG_Y` (v50) | `ma_don, so_hd, tong, giu_vi, con_lai, tien_trinh, qr { chuoi, het_han } \| null, trung, tra_qua_chao_mung` (v34 — "Ghi chú v34") |
| `POST /don/:ma/huy` | có | — (`ma` = mã đơn App) | `ma_don, tien_trinh` |
| `GET /giao/cai-dat` | không | — (dùng chung trần ≤ 300 lần / phút mỗi IP với `/menu`) | `mo, dang_nhan, gio_nhan, km_toi_da, goi_y, chu_khong_hoan` — xem "Ghi chú v23" |
| `GET /giao/dia-chi` | có | `?q=<chữ khách gõ>` (≥ 2 ký tự mới có gợi ý) | `goi_y` (true = có gợi ý Ahamove), `data[] { ma, dia_chi }` — xem "Ghi chú v23" |
| `POST /giao/bao-phi` | có | `{ ma_goi_y }` (khi `goi_y` true) hoặc `{ dia_chi }` (chữ, 5–200 ký tự) hoặc `{ dia_chi_id }` (địa chỉ trong sổ — v48, xem "Ghi chú v48") | `ma_bao_phi, phi, km, het_han, dia_chi, dia_chi_ahamove, can_xac_nhan, toa_do, giam_ma_ahamove` — xem "Ghi chú v23", "Ghi chú v26", đoạn **Tiền** của mục Giao (v33) |
| `POST /nhap-ma-bill` | có | `{ ma }` (8 chữ số in trên bill; v61 — xem "Ghi chú v61"); chưa đồng ý đủ bản bắt buộc → 403 `CHUA_DONG_Y`; ≤ 10 lần / SĐT / giờ và ≤ 30 / IP / giờ (chung với 2 cửa dưới) → 429 `QUA_NHIEU_LAN` + `thu_lai_sau_giay` | `diem, he_so, ly_do_diem { code, error } \| null, tien_thua, so_du_vi, tong_diem, het_han_luc, da_nhan_truoc, ma_don` — nhận CÙNG LÚC điểm × hệ số + tiền thừa làm tròn vào ví |
| `POST /nhan-ma-bill` | có | `{ ma }`; chưa đồng ý đủ bản bắt buộc → 403 `CHUA_DONG_Y` (v50) — **SẮP BỎ (v61):** ưu đãi khách mới qua mã bill đã tắt, luôn 400 `UU_DAI_DANG_TAT` | `data { voucher_code, discount_type, discount_value, mo_ta, … }` — kết quả nhận ưu đãi khách mới (tên trường ghi v56 — xem "Ghi chú v56") |
| `POST /nhan-diem` | có | `{ ma }`; chưa đồng ý đủ bản bắt buộc → 403 `CHUA_DONG_Y` (v50) — **SẮP BỎ (v61):** dùng `POST /nhap-ma-bill`; còn chạy song song, mã đã nhập qua cửa mới → 400 `MA_DA_NHAN_DIEM`; `ma` gửi nguyên chữ in ("4821 7730") — máy chủ bỏ khoảng trắng / gạch nối như `/nhap-ma-bill` | kết quả nhân điểm theo mã trên bill |
| `PUT /pin` | có | `{ pin, pin_lai, pin_cu? }` (4 số) — ĐỔI PIN cần `pin_cu` hoặc vừa đăng nhập bằng mã (v22) | — |
| `GET /danh-gia` | có | — | `moi` — `null` hoặc `{ link, cau_moi, moi_luc, het_han, da_mo }`; xem "Ghi chú v29" |
| `POST /danh-gia/mo` | có | — (khách luôn lấy từ token; không gửi SĐT / mã nào) | `link` — xem "Ghi chú v29" |
| `POST /danh-gia/da-danh-gia` | có | — | — (thẻ đánh giá biến mất, không mời lại) |
| `GET /the-vi` | có | — (công tắc Cài đặt mặc định TẮT; ≤ 10 lần / khách / giờ → 429 `QUA_NHIEU_LAN`) | **tệp** `.pkpass` (KHÔNG phải JSON) — xem "Ghi chú v41" |
| `PUT /mat-khau` | có | `{ mat_khau_moi, mat_khau_cu? }` — xem "Ghi chú v22" | `token` (token MỚI — App thay ngay; mọi token cũ của khách hết hạn) |
| `POST /passkey/dang-ky/bat-dau` | có | — | `tuy_chon` — xem "Ghi chú v71" |
| `POST /passkey/dang-ky/xong` | có | `{ tra_loi }` | `passkey { id, ten_may, bat_luc, dung_luc }` |
| `GET /passkey` | có | — | `data[] { id, ten_may, bat_luc, dung_luc }` — máy của chính khách đang bật Face ID / vân tay |
| `DELETE /passkey/:id` | có | — (`id` = `data[].id`) | — |
| `GET /toi/truoc-khi-xoa` | có | — | `so_du_vi, qua_chao_mung, diem, voucher_chua_dung, the { hang_ten, het_han } \| null, goi_tra_truoc_con[] { ten, con_lai }, don_dang_lam, chan, qua_hien_vat_cho_nhan` — xem "Ghi chú v40"; `qua_hien_vat_cho_nhan` v46 — xem "Ghi chú v46" |
| `POST /toi/xoa-tai-khoan` | có | `{ xac_nhan: "XOA", mat_khau?, ma? }` — xem "Ghi chú v40" | `da_xoa` (true) — mọi token cũ của khách hết hạn |

| `GET /thiet-bi/khoa-web` | có | — | `khoa_cong_khai` (khoá VAPID công khai, base64url) \| `null` (quán chưa cài Web Push → App ẩn) — xem "Ghi chú v38" |
| `POST /thiet-bi` | có | `{ loai: "apns" \| "webpush", token? (apns), subscription? { endpoint, keys { p256dh, auth } } (webpush), ten_may?, cho_phep? { don_hang?, uu_dai?, don_san_sang? }, nen_tang? }` — xem "Ghi chú v38", "Ghi chú v49" | `id` |
| `DELETE /thiet-bi/:id` | có | — (`id` = số `POST /thiet-bi` trả) | `da_xoa` (true); máy không phải của khách → 404 `KHONG_TIM_THAY` |
| `GET /thong-bao` | có | — | `data[] { id, nhom, tieu_de, noi_dung, luc, het_han, mo }` — hộp tin của khách, mới trước, ≤ 50, 30 ngày (v49 — xem "Ghi chú v49") |
| `GET /thong-bao/chung` | không | — | `data[] { id, nhom, tieu_de, noi_dung, luc, het_han, mo }` — tin "Tất cả khách" còn hạn cho khách CHƯA đăng nhập (v49) |
| `GET /ma-san-sale` | không | — | `data[] { ma, mo_ta, het_han, con_luot }` — mã giảm giá CHUNG quán bật "Hiện trên App", đang dùng được (v50 — xem "Ghi chú v53") |
| `POST /thong-bao/:id/cham` | không | `{ nen_tang: "ios" \| "android" \| "web", tu?: "day" \| "hop" }` — đếm một lượt mở, KHÔNG danh tính (v49) | — |


### Ghi chú v75 — hoàn một phần, tiền đền, "Bạn đã trả thực" (KH-THEM-TT-2)
Chỉ THÊM trường — App cũ chạy nguyên. Mọi số là số nguyên đồng, luôn có (không `null`), chưa có gì → `0`.
- **`hoan_vao_tai_khoan_mot_phan`** (`GET /don` mỗi đơn, `GET /don/:ma`): tổng các khoản quán đã duyệt hoàn VÀO TÀI KHOẢN của chính khách, khi đơn CHƯA huỷ. Đơn đã huỷ (kể cả hoàn hết) → `0`:
  số nằm ở `hoan_vao_tai_khoan` như cũ (nghĩa không đổi: đơn chưa huỷ → `null`). Hai trường không bao giờ cùng có số. Tiền mặt / chuyển khoản vẫn ở `hoan_ngoai[]`.
- **`den_bu`** (cùng hai cửa): tổng tiền quán ĐỀN vào tài khoản khách cho đơn này (món hỏng, giao sai…), mọi trạng thái đơn. Không nằm trong hai trường hoàn ở trên.
- **`da_tra_sau_hoan`** (`GET /don/:ma`) = đã trả − mọi khoản hoàn có duyệt − `den_bu`, không âm. Đơn không có tiền đền → đúng số như trước.
- Tiền hoàn / đền về ví mẹ KHÔNG nằm trong hai trường mới, `hoan_vao_tai_khoan` cũng vậy.
- **Đơn đã huỷ:** `da_tra_sau_hoan` không trừ tiền hoàn lúc huỷ (như v70) → App chỉ hiện "Bạn đã trả thực" khi `tien_trinh` khác `da_huy`; đơn huỷ hiện `hoan_vao_tai_khoan`, `hoan_ngoai[]`, `den_bu`.
- Tiền trả lại khi quán kết thúc gói KHÔNG phải khoản hoàn có duyệt của đơn: không vào trường nào ở trên, xem dòng `hoan_don` của `GET /vi`.

Ví dụ, đơn 55.000 trả đủ, `da_tra` luôn 55000:
| Đã xảy ra | `hoan_vao_tai_khoan_mot_phan` | `den_bu` | `hoan_vao_tai_khoan` | `hoan_ngoai[]` | `da_tra_sau_hoan` |
|---|---|---|---|---|---|
| chưa gì | 0 | 0 | null | [] | 55000 |
| hoàn 15.000 vào tài khoản | 15000 | 0 | null | [] | 40000 |
| hoàn tiền mặt 7.000 + chuyển khoản 4.000 + tài khoản 5.000 | 5000 | 0 | null | 7000, 4000 | 39000 |
| đền một món 10.000 | 0 | 10000 | null | [] | 45000 |
| đền 10.000, hoàn 15.000 vào tài khoản | 15000 | 10000 | null | [] | 30000 |
| đền 10.000 rồi hoàn nốt 45.000 vào tài khoản (đơn thành đã huỷ) | 0 | 10000 | 45000 | [] | 0 |
| đền 10.000 rồi huỷ đơn (ví nhận nốt 45.000) | 0 | 10000 | 45000 | [] | 45000 — không hiện |

App gợi ý: "Quán đã hoàn 15.000đ vào tài khoản của bạn" · "Quán đã đền 10.000đ vào tài khoản của bạn" · "Bạn đã trả thực 30.000đ". Số `0` thì ẩn dòng. Không cửa mới, không mã lỗi mới.

### Ghi chú v74 — bán combo trên App (COMBO-1c; chủ quán duyệt combo 26.12)
Combo = một món bán theo giá cố định, gồm nhiều ô; mỗi ô có món mặc định và danh sách món đổi được. Chỉ THÊM — App cũ không đọc `combo` thì không thấy gì đổi: `data[]` của `/menu` và
`/chuong-trinh` KHÔNG bao giờ có combo. **App không tự tính tiền combo**: hiện `gia` + tổng `chenh` khách chọn cho dễ xem, số phải trả luôn lấy từ `POST /gio/bao-gia`.

**1. Đọc — `GET /menu` → `combo[]`** (không có combo nào chạy → `[]`; chỉ combo kênh App, đang bật, trong hạn):
```json
{ "ma": "combo_sang", "ten": "Combo Sáng", "loai": "combo", "anh": "/api/…" , "mo_ta": "", "gia": 59000, "gia_le": 67750,
  "o": [ { "ten": "Trà", "mac_dinh": { "ma": "tea_12", "co": null, "ten": "Trà A", "con_hang": true },
           "doi": [ { "ma": "tea_12", "co": "lon", "ten": "Trà A (L)", "chenh": 9500, "con_hang": true } ] } ],
  "mua_kem": ["tea_15"], "cong_giam_hang": true, "tich_diem": true, "cho_voucher": true, "kenh": "ca_hai",
  "han_tu": null, "han_den": null, "het_hang": false, "gia_hang": [ { "hang_id": 3, "gia": 56049 } ] }
```
- `gia` = giá một suất khi giữ món mặc định; `gia_le` = tổng giá lẻ các món mặc định (`null` khi một món không còn giá). `gia_hang[]` như của món (giá một suất, món mặc định, theo từng hạng).
- `anh` = đường ảnh như `/chuong-trinh`, `null` khi chưa có. `han_tu` / `han_den` = `YYYY-MM-DD` hoặc `null`. `con_hang` như món của `/menu` (`null` = kho chưa rõ, không chặn).
- `het_hang: true` → làm mờ cả combo (món mặc định ngừng bán hoặc chưa có giá, hoặc một ô không còn món nào). `doi[]` tự bỏ món ngừng bán. `mua_kem[]` = mã món gợi ý mua thêm (luôn có trong `data[]`), không có ưu đãi riêng.
- `cong_giam_hang: false` → khách hạng vẫn trả đủ giá combo. `tich_diem: false` → món trong combo 0 điểm (topping và món lẻ khác vẫn tích). `cho_voucher: false` → đơn có combo này không nhận mã / voucher.
- **Trả lời câu (a) — đổi cỡ:** cỡ CỐ ĐỊNH theo từng lựa chọn (`co` của `mac_dinh` / `doi[]`). Khách không tự đổi cỡ; muốn cho lên cỡ L thì quán tạo một món đổi riêng (như ví dụ, chênh 9.500đ).
- **Trả lời câu (b) — topping:** món trong combo nhận topping như món lẻ (`data[].topping` của món đó), giá thường, trần theo `topping_toi_da_phan` chung. Món thuộc nhóm đang tắt "hiện trên App"
  vẫn bán được TRONG combo nhưng không có ở `data[]` → App không có danh sách topping của nó thì ẩn phần topping.

**2. Đặt — `POST /gio/bao-gia`, `POST /don` → `mon[]`** thêm một dạng dòng:
`{ "ma": "<combo[].ma>", "so_luong": 1, "ghi_chu": null, "chon": [ { "o": 0, "ma": "tea_12", "co": "lon", "topping": [ { "ma": "topping_3", "so_phan": 1 } ] }, { "o": 1, "ma": "tea_15" } ] }`
- `o` = thứ tự ô, đếm từ 0; gửi ĐỦ mọi ô, mỗi ô đúng một món (kể cả món mặc định). `co`, `topping` nằm ở từng ô, KHÔNG ở dòng combo. Gửi giá / chênh / trường lạ → `YEU_CAU_KHONG_HOP_LE`.
- Combo đi chung giỏ với món lẻ và thẻ hạng được. Nhiều dòng cùng combo khác lựa chọn được.
- Tồn kho: món và topping trong combo cộng dồn với món lẻ trong giỏ → `HET_HANG` / `MON_KHONG_BAN` kèm `ma` của MÓN thiếu (không phải mã combo).
- Mã / voucher: chỉ nhận loại TIỀN cho cả đơn, và mọi combo trong giỏ phải `cho_voucher: true`. Không hợp → báo giá vẫn 200, tổng tính KHÔNG có mã đó, lý do ở `ma_giam_loi` / `voucher_loi[]` mã
  `COMBO_CHI_VOUCHER_TIEN`; mã / voucher bị gỡ KHÔNG bị tính là đã dùng.
- Món trong combo không vào Giờ vàng / đợt ưu đãi. Có món lẻ khác đang Giờ vàng thì cả đơn không cộng giảm hạng (luật cũ, nay gồm cả combo).
- Combo đổi giá / tắt giữa lúc xem và lúc đặt → `GIA_DA_DOI` hoặc `COMBO_…` như món thường. Đã tạo QR rồi thì giữ đúng giá lúc tạo.

**3. Đọc lại — báo giá `dong[]`, `GET /don/:ma` → `mon[]`** (chưa trả và đã trả như nhau, cả đơn mua ở quầy): MỘT phần tử mỗi dòng combo —
`{ ma, ten, co: null, so_luong, don_gia, thanh_tien, ghi_chu, tich_diem, thanh_phan[] { ma, ten, co, co_ten, chenh, topping[] { ma, ten, so_phan, don_gia, thanh_tien } } }`
- `thanh_tien` = tiền CẢ dòng: giá combo + chênh + topping, × số suất (trước giảm giá). `don_gia` = một suất. Dòng combo KHÔNG có `topping` ở ngoài → phép cộng của App cũ (Σ `thanh_tien` + topping) vẫn đúng.
- Nhận ra dòng combo bằng `thanh_phan` (không có `loai`). `ma` = `null` khi quán đã xoá combo. Tên, giá, chênh là của LÚC BÁN. `co` = mã cỡ, `co_ten` = chữ cỡ ngắn ("M", "L"); cả hai `null` khi món chỉ có MỘT cỡ. Món nhiều cỡ mà lựa chọn ở `/menu` ghi `co: null` là cỡ thường: ở báo giá, đơn và bill món đó trả `co: "thuong"`, tên kèm cỡ ("Trà A (M)").
- `so_mon` đếm một suất combo là một món; `mon_dau` = tên combo.
- `hoa_don[]`: combo in như bill giấy — một dòng `loai: "mon"` có tiền (giá combo + chênh), ngay dưới là từng món bên trong (`loai: "mon"`, `phai` rỗng — món có chênh ghi "(+9.500đ)"), topping có tiền riêng;
  combo tắt điểm có thêm một dòng "không tích điểm" (`phai` rỗng). App vẽ như mọi dòng bill.
- Tin nhắn, huỷ, hoàn: không đổi — chỉ huỷ / hoàn cả đơn. Một món trong combo bị lỗi thì quầy làm lại món đó.

### Ghi chú v73 — tin "Đăng nhập bằng mã tại quầy" (OTP-QUAY-2; số ghép lúc gộp; chủ quán duyệt kế hoạch 24.12)
- **`GET /thong-bao` → `data[]`** thêm MỘT loại phần tử (cùng dạng, không trường mới): khi mã nhân viên cấp tại quầy được dùng vào số ĐÃ CÓ tài khoản / giá trị (đã dùng App, có mật khẩu App, có ví khác 0, điểm, đơn… — xét LÚC DÙNG mã) —
  `id` = `"q<số>"`, `nhom: "tai_khoan"` (giá trị `nhom` MỚI), `tieu_de: "Đăng nhập bằng mã tại quầy"`,
  `noi_dung: "Tài khoản của bạn vừa đăng nhập bằng mã cấp tại quầy lúc HH:mm dd/mm."` (giờ VN lúc dùng mã), `luc` = giờ VN lúc dùng mã, `het_han: null`,
  `mo: "trang_chu"`. Số mới (kể cả hồ sơ quầy "Thêm khách" chưa giao dịch), mã App tự xin và mã dùng để xác nhận xoá tài khoản KHÔNG có tin này. 30 ngày, ≤ 50, mới trước như mọi tin của hộp.
- **Tin đẩy** (theo công tắc thông báo của quán, tới máy `cho_phep` tin đơn): APNs `{ aps: { alert: { title, body }, sound: "default" }, loai: "dang_nhap_quay" }`,
  Web Push `{ tieu_de, noi_dung, loai: "dang_nhap_quay" }` — chữ như phần tử hộp tin. Không `id` (tin này không gọi `/cham`).
- App gặp `nhom` lạ hiện như tin thường; App cũ chạy nguyên. Gợi ý App: chạm tin → nếu không phải chính khách đăng nhập, nhắc đổi mật khẩu / PIN.
- Không cửa mới, không mã lỗi mới, không xoá / đổi tên trường. (Cửa quầy `POST /api/pos/kh/cap-ma` đổi luật cấp mã — KHÔNG thuộc hợp đồng này.)

### Ghi chú v72 — quầy không đủ tiền trả lại: khách để lại vào tài khoản / nhận qua mã bill (TIEN-THUA-2; số ghép lúc gộp — SUA-TIEN-1 v67, KHOA-KH-1 v68, CT-1b v69, KH-THEM-TT-1 v70, FACEID-1 v71; chủ quán duyệt kế hoạch 24.12)
Ở quầy, khách trả tiền mặt mà quầy không đủ tiền trả lại → nhân viên bấm nút, khách đồng ý để lại phần thừa (tối đa trần ở Cài đặt POS, mặc định 50.000đ;
đơn này KHÔNG làm tròn — số để lại = khách đưa − tổng chính xác). Không cửa mới, không mã lỗi mới trên `/api/kh`, không xoá / đổi tên trường — App cũ chạy nguyên.
- **Khách có tài khoản:** số đó vào ví ngay lúc bán — `GET /vi` dòng `loai: "tien_thua"`, `so_tien` +x, `ghi_chu` "Tiền trả lại đơn #<số bill>" (câu cố định
  dựng theo loại ở `utils/lichSuVi.js` — dòng `tien_thua` của đơn bấm nút; dòng `tien_thua` của đơn làm tròn giữ "Tiền thừa đơn #<số bill>" như v61).
- **Khách vãng lai — `POST /nhap-ma-bill`:** đơn bấm nút có hạn mã RIÊNG = N ngày kể từ lúc bán (Cài đặt POS, mặc định 7; ghi theo đơn lúc bán — đổi cài đặt
  sau không đổi bill đã in) cho CẢ điểm lẫn tiền (chủ quán 24.12 12:55). Đơn thường giữ hạn cũ (giờ in + cài đặt hạn mã, mặc định 24 giờ). Trả lời GIỮ NGUYÊN hình
  dạng: `tien_thua` gồm cả số khách để lại; `het_han_luc` = hạn của mã đó; quá hạn → 400 `MA_HET_HAN` như cũ. Nhận một lần, chặn hai người cùng nhận như phần
  tiền thừa làm tròn. `GET /vi` dòng `tien_thua` của người nhận: `ghi_chu` "Tiền trả lại đơn #<số bill>". `POST /nhan-diem` (sắp bỏ) theo cùng hạn.
- **Huỷ / đơn thử:** huỷ đơn còn chờ nhận → mã thôi nhận (`DON_DA_HUY` như cũ), quán trả lại tiền mặt cả phần để lại. Đơn thử thu hồi phần đã vào ví:
  `GET /vi` dòng `tien_thua` −x, `ghi_chu` "Thu hồi tiền trả lại đơn thử" (ở ví người đã nhận — khách có tài khoản hoặc người nhập mã).
- **`GET /don/:ma` → `hoa_don[]`:** đơn bấm nút thêm dòng `tien_thoi_vi` (trai "Tiền trả lại vào ví", phai "+x đ") + `so_du_vi` cho khách có tài khoản, hoặc
  `tien_thoi` (trai "Tiền trả lại +x đ — nhập mã bill trong App trước HH:mm dd/mm", phai rỗng) cho khách vãng lai còn hạn; dòng `dua_tra` ghi trả lại 0đ.
  Đơn không bấm nút: tờ y như cũ.

### Ghi chú v71 — đăng nhập bằng Face ID / vân tay (passkey, chuẩn WebAuthn) (FACEID-1; chủ quán duyệt 25.12)
- **Bật (khách đang đăng nhập):** `POST /passkey/dang-ky/bat-dau` → `tuy_chon` (dạng JSON của `PublicKeyCredentialCreationOptions`, trường nhị phân là base64url) → App đưa cho máy
  → gửi nguyên câu trả lời của máy (dạng JSON `RegistrationResponseJSON`) ở `tra_loi` cho `/passkey/dang-ky/xong` → `passkey.id` (số — App nhớ trên máy để biết máy này đang bật).
- Bật KHÔNG hỏi lại mật khẩu (chủ quán chốt 25.12). Tài khoản đổi mật khẩu / bị xoá đúng lúc đang bật → `PASSKEY_HET_HAN`.
- **Đăng nhập:** `POST /dang-nhap/passkey/bat-dau` → `tuy_chon` (không kê khoá nào: máy tự tìm, khách không gõ SĐT) → `tra_loi` (`AuthenticationResponseJSON`) →
  `/dang-nhap/passkey/xong` → token như đăng nhập mật khẩu. KHÔNG tính là "vừa xác minh mã": đổi mật khẩu / PIN vẫn cần cái cũ.
- Thử thách sống 5 phút, dùng MỘT lần, không dùng lẫn giữa bật và đăng nhập, giữa hai khách → `PASSKEY_HET_HAN` (App xin lại `bat-dau`).
- Chỉ nhận từ `https://tuquyduong.com` (web, App Android; App iPhone gọi hộp của Apple cũng ra địa chỉ này). Máy phải tự xác nhận khuôn mặt / vân tay / mã máy.
- `PASSKEY_KHONG_CON` (đăng nhập): khoá này đã tắt / quán đã gỡ / tài khoản đã xoá → App quên dấu "máy này đang bật", mời dùng mật khẩu.
- Quán gỡ máy ở quầy → MỌI token cũ của khách 401 `KH_TOKEN_SAI` (đăng nhập lại bằng mật khẩu / mã). Khách tự tắt trong App thì giữ phiên.
- Tối đa 10 máy / khách → `PASSKEY_QUA_SO`. Trần: xin bật ≤ 20 lần / khách / 15 phút; gửi kết quả đăng nhập ≤ 300 lần / IP / 15 phút → `QUA_NHIEU_LAN`.
- Đổi / quên / quán xoá mật khẩu → Face ID GIỮ nguyên. Tài khoản bị khoá → `TK_BI_KHOA` như mọi cửa đăng nhập; mở khoá thì dùng lại. Xoá tài khoản → xoá hết.
- Một khoá có thể đồng bộ sang máy khác cùng tài khoản Apple / Google: POS thấy là một máy; tắt là tắt ở mọi máy dùng khoá đó.
- Chỉ THÊM — App cũ không gọi các cửa này thì không thấy gì đổi.

### Ghi chú v70 — thêm thông tin cho App KH (KH-THEM-TT-1; số ghép lúc gộp — SUA-TIEN-1 v67, KHOA-KH-1 v68, CT-1b v69; chủ quán duyệt kế hoạch 24.12 — CHỈ THÊM trường, App cũ chạy nguyên)
- **`GET /menu` → `uu_dai_dot`** (món: `data[].uu_dai_dot`; từng cỡ: **`co[].uu_dai_dot`**): giá ĐỢT đang chạy ở kênh App (+ hạng theo luật B), dạng như `uu_dai`
  `{ gia, pt, hang[] { hang_id, gia, pt } }`, CÙNG hàm tính. KHÔNG BAO GIỜ là Giờ vàng: lúc Giờ vàng đang chạy, `uu_dai` có thể là giá Giờ vàng còn `uu_dai_dot`
  vẫn là giá đợt — App dùng để hiện "Ưu đãi <tên đợt>" tách khỏi "Giờ vàng". Món / cỡ không trong đợt (kể cả món chỉ có Giờ vàng) → `null`. `pt` so với giá của
  chính món / cỡ; `hang[].gia` = `gia_hang[].gia` (cùng luật). Số tiền phải trả vẫn do báo giá / đơn quyết.
- **`GET /voucher` → `nguon`** (`data[].nguon`): trường có từ v15 (xem "Ghi chú v15"), nay ghi vào khối máy đọc — không đổi giá trị.
- **`GET /don`, `GET /don/:ma` → `giao.nguoi_nhan`, `giao.sdt_nhan_che`:** tên người nhận + SĐT người nhận đã che SẴN ở máy chủ, dạng `096****555` (3 số đầu +
  3 số cuối; dữ liệu cũ sai dạng → `****` + 3 số cuối). Máy chủ KHÔNG BAO GIỜ trả SĐT người nhận đầy đủ — App hiện nguyên, không tự che. Chưa có chuyến giao
  (đơn App đang chờ trả / huỷ trước khi trả) hoặc tên / SĐT rỗng → `null`. Đơn không giao → `giao` vẫn `null` như cũ.
- **`GET /don/:ma` → `da_tra_sau_hoan`:** số khách đã trả còn lại sau MỌI khoản hoàn có duyệt của đơn — tiền mặt, chuyển khoản VÀ vào tài khoản
  (khác `hoan_ngoai[]`: danh sách đó chỉ có tiền mặt / chuyển khoản; phần hoàn vào tài khoản nằm trong `hoan_vao_tai_khoan` khi đơn đã huỷ), tính bằng CÙNG hàm trần hoàn
  của quầy; không âm. Đơn chưa có khoản hoàn nào và chưa được đền → bằng `da_tra`. Đơn App chưa có đơn thật → `0`. Đơn ĐÃ HUỶ: số này không trừ tiền
  hoàn lúc huỷ — App đọc `hoan_vao_tai_khoan` + `hoan_ngoai[]` như cũ. Chỉ để hiển thị.
  Từ v75 số này trừ thêm phần đền (`den_bu`), và đơn CHƯA huỷ có số hoàn vào tài khoản riêng ở `hoan_vao_tai_khoan_mot_phan` — xem "Ghi chú v75".
- **`hoa_don[]` dòng `diem_thu_hoi`:** `{ loai: "diem_thu_hoi", trai: "Điểm quán thu lại", phai: "-N", dam: false, gach: "",
  ghi_chu: "Đã trừ sẵn trong số Cộng đơn này" }` (chữ chủ quán chốt 25.12 — App hiện nguyên) — N = điểm quán đã thu lại của ĐÚNG đơn này (huỷ, hoàn có duyệt, đền bù, kết thúc gói…), đọc từ sổ điểm, viết như số điểm của bill (dấu chấm
  hàng nghìn); đứng ngay trước dòng `diem_co`. Chỉ để GIẢI THÍCH: số "Cộng đơn này" (`diem_cong`) đã là số sau khi trừ — App KHÔNG trừ thêm. Không thu lại
  điểm, hoặc quán ẩn mục ĐIỂM THƯỞNG trên bill → không có dòng. App cũ vẽ như một dòng chữ thường (bỏ qua `loai` lạ).
- **`hoa_don[]` dòng `mon` → `nhan_uu_dai`** (CHỈ có khi dòng có giảm — App kiểm khoá có mặt): chữ nhãn tính từ giá lưu trong đơn lúc bán, không theo giá /
  đợt / hạng hôm nay (đổi tên đợt, đổi giá món sau đó không làm đổi nhãn): `Giờ vàng −X%` · `Ưu đãi <tên đợt lúc bán> −X%` · `Ưu đãi <tên đợt> + hạng <tên
  hạng> −X%` (X là tổng) · `Giá hạng <tên hạng> −X%`; X = (giá gốc − giá cuối) ÷ giá gốc × 100, làm tròn. Dòng không giảm, dòng 0đ (lấy từ gói), thẻ / nạp /
  gift, đơn cũ không lưu giá → KHÔNG có khoá. Dòng topping có giảm cũng có nhãn. Tờ in ở quầy không đổi.

### Ghi chú v68 — chủ quán khoá / đình chỉ tài khoản khách (KHOA-KH-1; chủ quán duyệt kế hoạch 24.12; số ghép lúc gộp — SUA-TIEN-1 lấy v67)
- Chủ quán khoá được một tài khoản (tới khi mở, hoặc tới hết một ngày chọn — đình chỉ, hết hạn tự mở). Đang khoá thì:
  - **mọi cửa "token: có"** (và `GET /menu` khi CÓ gửi token) → **403 `TK_BI_KHOA`** `{ error, code: "TK_BI_KHOA", khoa_den }` — `khoa_den` = giờ Việt Nam tự mở
    (`YYYY-MM-DDTHH:mm:ss`; đình chỉ tới hết ngày D thì `khoa_den` = 00:00 ngày D+1) hoặc `null` (khoá tới khi quán mở). KHÔNG có lý do khoá.
  - **`POST /dang-nhap/mat-khau`** mật khẩu đúng, **`POST /dang-nhap/xac-minh`** mã đúng → 403 `TK_BI_KHOA` (cùng thân), KHÔNG có `token`. Mật khẩu / mã SAI
    vẫn trả lỗi cũ (`MAT_KHAU_SAI`, `MA_SAI`…) — người không biết mật khẩu / mã không biết SĐT bị khoá.
  - **`POST /dang-nhap/xin-ma`** trả câu y như thường (`lay_ma_tai_quay`, cùng trần 429) nhưng KHÔNG gửi mã; quầy không cấp mã cho khách đang khoá.
  - Voucher CHIA SẺ ĐƯỢC của tài khoản đang khoá: người khác dùng → báo giá trả trong `voucher_loi[]` / `vouchers_xet[]` với `code: "VOUCHER_TK_KHOA"`; `POST /don`
    từ chối như mọi voucher không dùng được. Mã riêng để App KHÔNG đăng xuất người đang dùng — chỉ `TK_BI_KHOA` (HTTP 403, `code` ở cấp ngoài) mới là
    "tài khoản của bạn bị khoá".
- Lúc khoá, mọi token cũ của khách hết hiệu lực: mở khoá rồi, token cũ → 401 `KH_TOKEN_SAI` — khách đăng nhập lại. Tiền / điểm / gói / voucher giữ nguyên.
- **App cần làm:** gặp 403 `TK_BI_KHOA` ở bất kỳ cửa nào → xoá token trên máy, về màn đăng nhập, hiện nguyên `error` (+ "tới <ngày giờ>" khi `khoa_den` khác
  `null`). App cũ chưa xử lý vẫn bị chặn đúng ở mọi thao tác (chỉ chưa tự đăng xuất).
- Không cửa mới, không xoá / đổi tên trường — App cũ chạy nguyên với khách không bị khoá.

### Ghi chú v67 — `don_gia` giá gốc mọi trạng thái + điểm dự kiến trừ quà + giá hạng theo từng ly (SUA-TIEN-1; chủ quán duyệt 23.12)
- **`GET /don/:ma` → `mon[].don_gia` (và `mon[].topping[].don_gia`):** nay là giá GỐC một đơn vị ở MỌI trạng thái đơn — chưa trả, đã trả, đã huỷ. Trước v67 đơn
  đã trả trả giá đã giảm hạng / Giờ vàng nên `don_gia × so_luong ≠ thanh_tien`. Nay luôn `don_gia × so_luong = thanh_tien` (topping: `don_gia × so_phan ×` số ly);
  phần giảm: TỔNG ở `giam` (số), từng loại ở dòng tổng của tờ bill `hoa_don[]` ("Giảm Giờ vàng", ưu đãi hạng, mã… — dòng chữ máy chủ dựng). Trường cũ, không đổi
  tên, không thêm trường. Hệ quả nói thẳng: giá Giờ vàng / giá hạng của TỪNG DÒNG đơn đã trả không còn trả ở đâu (dòng món trên `hoa_don[]` in giá hạng nếu có,
  KHÔNG in giá Giờ vàng — Giờ vàng chỉ có ở dòng tổng). App đang hiện `don_gia` của đơn đã trả như "giá sau giảm" → đổi sang hiện như giá gốc, phần giảm lấy từ
  `giam` / dòng tổng của bill; App cần giá sau giảm từng dòng thì báo POS — POS thêm trường song song (vd `thanh_tien_da_giam`) ở một đợt sau (Q3 của chủ quán).
- **`POST /gio/bao-gia` → `diem_du_kien`:** nay đã TRỪ phần sẽ trả bằng quà chào mừng (= `qua_chao_mung_dung_duoc`, cùng hàm máy chủ) — điểm hứa = điểm cộng thật khi
  khách trả bằng tài khoản (trả QR / chuyển khoản thì quà không bị trừ → điểm thật có thể CAO hơn số hứa, không bao giờ thấp hơn). Đơn không trả bằng quà (mua
  thẻ / gói / nạp / gift) không trừ. Câu "giả định KHÔNG trả bằng quà chào mừng" ở Ghi chú v64 đã thay bằng câu này. Không trường mới.
- **Giá hạng / đợt / Giờ vàng % (`GET /menu` `gia_hang[].gia`, `gia_dot`, `uu_dai`, `co[]`…):** máy chủ làm tròn SỐ GIẢM tới 1đ rồi lấy giá trừ đi (trước: làm tròn giá
  sau giảm) và giảm hạng tính THEO TỪNG LY (giá ly × số ly). Giá MỘT ly chỉ khác 1đ, ở giá có phần lẻ ,5 đồng; tổng đơn nhiều ly khác tối đa 1đ × số ly (vd 5 ly
  hạng 7 % giá 38.250đ: 2đ). App hiện số máy chủ trả, không tự tính — không phải đổi gì.

### Ghi chú v65 — hệ số điểm lẻ ×1 – ×10 + đợt nhân điểm (DIEM-HESO-3; chủ quán duyệt kế hoạch 20.12)
- **`GET /menu` → `data[].he_so_diem`:** nay từ `1` tới `10`, bước `0.5` — CÓ THỂ LẺ (vd `1.5`). App hiện kiểu Việt ("×1,5 điểm"); trường cũ, không đổi tên.
- **`GET /menu` → `data[].nhan_diem_dot`** (MỚI): `{ he_so, den } | null` — món đang nằm trong một ĐỢT NHÂN ĐIỂM hôm nay ở kênh App (chủ quán bật ở Cài đặt › Đợt):
  `he_so` = hệ số của đợt (1,5 – 10, bước 0,5), `den` = ngày cuối của đợt (`YYYY-MM-DD`, giờ Việt Nam, đợt chạy hết ngày đó). Chỉ có khi hệ số đợt LỚN hơn
  `he_so_diem` của món (máy chủ lấy số lớn hơn, KHÔNG nhân dồn); món tắt tích điểm, hết đợt, đợt tắt → `null`. Đợt nhân điểm KHÔNG đổi giá (`gia`, `dot`,
  `gia_dot` như cũ). App có thể hiện nhãn "×2 điểm tới 25/12". Điểm thật vẫn do máy chủ tính lúc đơn hoàn tất; `POST /gio/bao-gia` → `diem_du_kien` đã gồm hệ số đợt.
- **`GET /don/:ma` → `hoa_don[]`:** dòng `loai: "mon"` của món có hệ số > 1 trong đơn có tích điểm (quán bật tích điểm, không Giờ vàng / Flash; dòng có giá —
  không lấy từ gói) nay có nhãn nối sau tên món trong `trai`, vd "1 x Nước ép cam ×1,5" — cùng tờ giao khách của quầy; chữ nhãn chủ quán sửa / ẩn được ở Cài đặt ›
  Hoá đơn (mặc định "×{he_so}"). App hiện nguyên `trai` như mọi dòng, không tách nhãn.
- Không cửa mới, không mã lỗi mới, không xoá / đổi tên trường — App cũ chạy nguyên (App cũ đọc `he_so_diem` như số nguyên vẫn hiện đúng với món ×1 – ×10 nguyên).

### Ghi chú v64 — hệ số điểm theo món ×1 – ×5 (DIEM-HESO-2; chủ quán quyết 13.12, chốt tên trường 16.12; kế hoạch duyệt 18.12)
- **`GET /menu` → `data[].he_so_diem`:** số nguyên 1 – 5 — món này tích điểm gấp mấy lần (chủ quán đặt ở Kho › Món & công thức). Món tắt tích điểm → `1` (App KHÔNG
  dùng trường này để biết món có tích điểm hay không). App chỉ HIỂN THỊ (vd nhãn "×3 điểm" khi > 1); điểm thật do máy chủ tính lúc đơn hoàn tất.
- **`POST /gio/bao-gia` → `diem_du_kien`:** số nguyên ≥ 0 — điểm DỰ KIẾN khách nhận nếu trả hết bằng tiền thật hôm nay (đã gồm hệ số món; tính
  theo cài đặt điểm của quán — mỗi N đồng 1 điểm). CHƯA gồm hệ số mã bill (nhập mã 8 số sau khi mua) và giả định KHÔNG trả bằng quà chào mừng (**đã thay ở v67**: nay trừ
  sẵn phần quà — xem "Ghi chú v67"). Đơn Flash Sale, đơn nạp, đơn gift, quán tắt
  tích điểm → `0`. App ghi "dự kiến" bên cạnh số; số thật xem ở lịch sử điểm sau khi đơn xong.
- Không cửa mới, không mã lỗi mới, không xoá / đổi tên trường — App cũ chạy nguyên.

### Ghi chú v63 — quán tặng điểm / voucher tay (TANG-TAY-1; chủ quán duyệt kế hoạch 18.12 — Q4)

Nhân viên / quản lý / chủ quán tặng điểm hoặc một voucher cho khách ở quầy (có lý do nội bộ; chủ quán làm thẳng bằng PIN, quản lý được chủ quán bật ô quyền làm thẳng bằng mật khẩu, người khác gửi chủ quán duyệt). App KHÔNG có cửa mới — khách thấy ở hai chỗ sẵn có:
- **`GET /diem` → `history[]`:** dòng mới `type: "quan_tang"` — `points` dương, `reason` "Quán tặng", `order_id` `null`, `expires_at` theo cài đặt hạn điểm của
  quán (như điểm mua hàng; `null` khi quán không đặt hạn). Lý do nội bộ của quán KHÔNG trả ra. App gặp `type` lạ thì hiện như dòng cộng điểm thường.
- **`GET /voucher` → `data[]`:** voucher quán tặng có `nguon: "quan_tang"` (các trường khác như mọi voucher; `mo_ta` theo mẫu). Mã nguồn lạ thì hiện như thường.

Không cửa mới, không mã lỗi mới, không xoá / đổi tên trường — App cũ chạy nguyên.

### Ghi chú v62 — Giờ vàng mức RIÊNG từng món + giá Giờ vàng hiện TRƯỚC giờ (GIOVANG-1; chủ quán duyệt kế hoạch 18.12 — Q1–Q4)
- Quán đặt cho MỖI món một mức Giờ vàng: `% giảm` (1–90) hoặc `giá còn lại` (đồng, cỡ Thường; cỡ khác giữ chênh lệch với cỡ Thường). Máy chủ tính CÙNG một
  hàm cho quầy, App, báo giá và đơn App — App chỉ hiện, không tự tính.
- **`GET /gio-vang`:** thêm `gia_mon[] { ma, pt, gia }` — mỗi món đang có mức dùng được: `ma` = `ma` của `/menu`, `pt` = % giảm (số nguyên, làm tròn, so với giá
  gốc), `gia` = giá Giờ vàng cỡ Thường. Tắt / không có món → `[]`. `phan_tram` nay = % CAO NHẤT trong các món (trước: % chung) — các món cùng % thì App ghi
  "giảm X%", khác nhau thì "giảm đến X%". `mon[]` giữ nguyên như cũ: mã MỌI món quán đã tích chọn — có thể gồm món tích mà không giảm
  được (luật an toàn dưới); món nào thật sự giảm và giảm bao nhiêu thì đọc `gia_mon`.
- **`GET /menu`:** mỗi món (kể cả topping bán riêng hiện như món, nhóm `topping`) và mỗi phần tử `co[]` thêm `uu_dai_gv_sap` (không có ở `topping[]` trong món — như `uu_dai`): `{ gia, pt, bat_dau } | null` — giá Giờ vàng SẼ áp, CHỈ khi
  Giờ vàng đang bật, CHƯA chạy, và giờ bắt đầu của khung hôm nay còn ở phía trước (`bat_dau` = giờ VN đầy đủ `YYYY-MM-DDTHH:mm:ss`, cùng dạng `/gio-vang`).
  Đang chạy → `uu_dai_gv_sap` `null` (giá thật ở `uu_dai`, như cũ). Đã qua giờ hôm nay / tắt / món không có mức → `null`. App hiện kiểu "19:00 còn 15.000đ".
  `uu_dai_gv_sap` chỉ là giá báo trước: đặt đơn trước giờ vẫn tính giá thường. Món hết hàng (`con_hang: false`) vẫn có `uu_dai_gv_sap` — App hiện "Đã bán hết".
- **Luật an toàn:** dòng có giá ≤ 0đ, hoặc `giá còn lại` ≥ giá bán của cỡ đó → KHÔNG giảm (trả `null`) và đơn KHÔNG tính là "dính Giờ vàng" (vẫn được giá hạng).
- **Mọi phiên trả** (QR payOS, ví, tiền mặt / chuyển khoản ở quầy): giá Giờ vàng theo giờ TẠO phiên (như đợt) — phiên tạo trong giờ mà tiền về
  TRONG HẠN phiên (10 phút), dù đã qua giờ, vẫn giữ giá đã báo. Phiên App hết hạn mà tiền mới về → như cũ: tiền cộng vào tài khoản khách, không
  có đơn (App không xác nhận muộn được). Riêng phiên QUẦY: quầy xác nhận tay muộn thì đơn mang đúng giá đã báo trong phiên.
- Dải `/quang-cao` dòng Giờ vàng tự động: các món khác % thì chữ là "⏰ Giờ vàng: tới −X% đến HH:MM" (X = % cao nhất); cùng % giữ "⏰ Giờ vàng: giảm X% đến HH:MM".
- Không cửa mới, không mã lỗi mới của `/api/kh`, không xoá / đổi tên trường — App cũ chạy nguyên (`phan_tram` vẫn là số).

### Ghi chú v61 — khách vãng lai nhập mã 8 số trên bill: nhận điểm × hệ số + tiền thừa vào ví (LAM-TRON-1b; chủ quán duyệt kế hoạch 87660cb)
- **Mã bill mới:** 8 chữ số, máy chủ sinh ngẫu nhiên không đoán được; bill in 2 nhóm "4821 7730" + "trước HH:mm dd/mm" (giờ hết hạn = giờ in + hạn nhân điểm
  của Cài đặt, mặc định 24 giờ). Mã cũ 6 ký tự (in trước v61) vẫn nhận tới hết hạn. Đơn khách CÓ tài khoản lúc mua: bill không in mã (điểm đã vào tài khoản).
  QR trên bill nay là trang tải App, KHÔNG mang mã — khách gõ mã trong App.
- **`GET /quan` thêm `ma_bill { do_dai: 8, nhom: [4, 4] }`** — App dựng ô nhập theo đây (bàn phím số, tự cách sau 4 số).
- **`POST /nhap-ma-bill` (MỚI, token, SĐT từ token):** gửi `{ ma }` — App gửi nguyên chữ khách gõ, máy chủ tự bỏ khoảng trắng / gạch nối. Một lần nhập nhận
  CÙNG LÚC hai phần: (1) điểm của đơn × hệ số (`he_so` = hệ số Cài đặt; = 1 khi chương trình nhân điểm tắt hoặc SĐT đã nhận nhân điểm từ một mã trước và quán
  bật "mỗi SĐT một lần" — kèm `ly_do_diem`); (2) tiền thừa làm tròn của đơn vãng lai (phần lẻ 501–999đ chờ nhận, v59) vào ví. Thành công 200:
  `diem` (điểm vừa cộng, 0 nếu phần điểm không có), `he_so`, `ly_do_diem` (`null` hoặc `{ code, error }` — vì sao điểm ít hơn hứa / bằng 0; App hiện nguyên
  `error` dưới số điểm), `tien_thua` (đồng vừa vào ví, 0 nếu không có), `so_du_vi`, `tong_diem` (sau giao dịch), `het_han_luc` (giờ VN), `da_nhan_truoc` (true =
  khách gửi lại mã CHÍNH MÌNH đã nhận: trả y kết quả lần trước, không cộng thêm), `ma_don` (mã bill của đơn).
- **`ly_do_diem` — đủ danh sách** (`code` · `error` máy chủ trả):
  - Điểm ×1 thay vì × hệ số (vẫn cộng): `NHANDIEM_DANG_TAT` "Chương trình nhân điểm đang tắt — đơn này cộng điểm thường (×1)." · `SDT_DA_NHAN` "Bạn đã nhận
    điểm nhân từ một mã bill trước — đơn này cộng điểm thường (×1)."
  - Điểm bằng 0: `MA_DA_NHAN_DIEM` "Mã này đã được dùng để nhận điểm rồi." (chính SĐT này đã nhận điểm qua `/nhan-diem` — còn tiền thừa thì vẫn nhận) ·
    `DON_FLASH_KHONG_DIEM` "Đơn có giảm Giờ vàng không được cộng điểm." · `TICH_DIEM_DANG_TAT` "Chương trình tích điểm đang tắt." · `CAU_HINH_DIEM_SAI`
    "Cấu hình tích điểm chưa hợp lệ." · `DON_KHONG_DU_DIEM` "Đơn này không đủ để tính điểm." · `KHONG_THEM_DIEM` "Hệ số hiện tại không cộng thêm điểm nào cho
    đơn này."
- **Lỗi** (mã KHÔNG bị tiêu, không ghi gì; `code` · `error`): 400 `MA_SAI_DANG` "Mã gồm 8 chữ số in trên bill" (mới) · 404 `MA_KHONG_TON_TAI` "Mã không tồn
  tại" · 409 `MA_DA_DUNG` "Mã này đã được sử dụng" (người khác đã nhập / đã nhận điểm mã này) hoặc "Mã này vừa được sử dụng" (thua đua hai lần liền) · 400
  `MA_HET_HAN` "Mã đã hết hạn lúc HH:mm dd/mm" · 409 `DON_DA_TICH_DIEM` "Đơn này đã tích điểm vào tài khoản lúc mua" (mới) · 400 `BILL_SDT_KHAC` "Mã này thuộc
  bill của số điện thoại khác." · lỗi đơn của mã như `/nhan-diem`: 400 `MA_KHONG_GAN_DON` "Mã này không gắn với đơn nào." · 404 `KHONG_THAY_DON` "Không tìm thấy
  đơn của mã này." · 400 `DON_DA_HUY` "Đơn của mã này đã bị huỷ, mã không dùng được." · 400 `DON_DA_HOAN` "Đơn của mã này đã được hoàn tiền, mã không dùng
  được." · 400 `DON_KHONG_HOP_LE` "Đơn của mã này không ở trạng thái dùng được mã." · 400 `BILL_CHUA_THANH_TOAN` "Mã dùng được sau khi bill được thanh toán." ·
  không có gì để nhận (0 điểm và 0 tiền thừa) → 400 với đúng `code` + `error` của `ly_do_diem` ở trên · tiền đơn đã trả lại vào tài khoản → 400
  `KHONG_THEM_DIEM` "Tiền đơn này đã được trả lại vào tài khoản, mã không cộng thêm điểm nào." · 403 `CHUA_DONG_Y` và 429 `QUA_NHIEU_LAN` như các cửa khác.
- **429 `QUA_NHIEU_LAN` của ba cửa mã bill** (`/nhap-ma-bill`, `/nhan-diem`, `/nhan-ma-bill`) thêm `thu_lai_sau_giay` (số nguyên ≥ 1) — App đếm ngược, không cho
  bấm lại trước. Trường mới, App cũ bỏ qua được.
- **`GET /vi`:** `loai` thêm `tien_thua` — `so_tien` + với `ghi_chu` "Tiền thừa đơn #<số bill>"; `so_tien` − "Thu hồi tiền thừa đơn thử" (quán đánh dấu đơn thử
  sau khi khách đã nhận). `tien_le` (v59) đổi `ghi_chu` thành "Tiền lẻ đơn #<số bill>" (âm: "Thu hồi tiền lẻ đơn thử") — chỉ đổi chữ, không đổi trường.
- **`GET /diem` → `history[].reason`** của điểm nhận qua cửa mới: "Điểm đơn #<số bill> (×k)".
- **`GET /don/:ma` → `hoa_don[]`:** dòng `tien_thua` (v59) nay ghi "Tiền thừa +x đ — nhập mã bill trong App trước HH:mm dd/mm" (bỏ chữ "voucher").
- **Hai cửa cũ SẮP BỎ:** `POST /nhan-ma-bill` (ưu đãi khách mới đã tắt — luôn 400 `UU_DAI_DANG_TAT`, không lỗi máy) và `POST /nhan-diem` (vẫn chạy song song;
  mã đã nhập qua `/nhap-ma-bill` → 400 `MA_DA_NHAN_DIEM`). App chuyển hẳn sang `/nhap-ma-bill`; POS báo bằng file trước khi gỡ hai cửa cũ.
- Mã lỗi mới: `MA_SAI_DANG`, `DON_DA_TICH_DIEM`. Không xoá / đổi tên trường nào.

### Ghi chú v60 — khoản hoàn tiền mặt / chuyển khoản của đơn (HOAN-TIEN-2, chủ quán duyệt kế hoạch 17.12 — Q12)
`GET /don` (mỗi đơn) và `GET /don/:ma` thêm MỘT trường:
- `hoan_ngoai` (mảng, luôn có): các khoản quán đã hoàn cho đơn này NGOÀI tài khoản — `{ so_tien, cach, luc }`, `cach` là `tien_mat` (quán trả tiền mặt)
  hoặc `chuyen_khoan` (quán chuyển khoản cho khách), `luc` giờ Việt Nam lúc khoản được duyệt; xếp theo thứ tự ghi. Chưa có khoản nào → `[]`.
  Có ở MỌI trạng thái đơn: hoàn một phần thì đơn vẫn `xong`; hoàn hết thì đơn hiện `da_huy` như cũ. Không kèm số tài khoản, không kèm người duyệt.
- Khoản hoàn VÀO TÀI KHOẢN không nằm ở đây: nó là dòng `loai: "hoan_don"` của `GET /vi` (như trước); khi đơn `da_huy` nó cộng vào `hoan_vao_tai_khoan` như v14; đơn CHƯA huỷ: từ v75 xem `hoan_vao_tai_khoan_mot_phan`.
- App gợi ý hiện: "Quán đã hoàn <số> tiền mặt / chuyển khoản". Không xoá / đổi tên trường cũ, không cửa mới, không mã lỗi mới — App cũ bỏ qua trường lạ là chạy nguyên.

### Ghi chú v59 — làm tròn tiền mặt tới 1.000đ (LAM-TRON-1a; chủ quán duyệt phiếu 27111bc)
- Chỉ đơn QUẦY trả tiền mặt (đơn App trả ví / QR không làm tròn; đơn nạp / gift card không làm tròn). Khách có tài khoản: luôn tròn LÊN, phần lẻ vào tài khoản ngay
  trong cùng giao dịch ghi đơn. Khách vãng lai: lẻ 1–500 tròn xuống (quán bớt), lẻ 501–999 tròn lên (tiền thừa chờ nhận — cửa nhận là việc 1b, chưa có ở v59).
- **`GET /vi`:** `loai` thêm `tien_le` — `so_tien` + với `ghi_chu` "Tiền lẻ làm tròn đơn tiền mặt" (`ma_don` = mã bill của đơn); `so_tien` − với `ghi_chu`
  "Thu hồi tiền lẻ đơn thử" (quán huỷ đơn thử). Huỷ / hoàn đơn thật KHÔNG thu lại tiền lẻ (phần đã vào tài khoản giữ nguyên).
- **`GET /don/:ma` → `hoa_don[]`:** đơn có làm tròn thêm 2 dòng ngay sau `tong`: `lam_tron` (trai "Làm tròn (tiền mặt)", phai "+x đ" / "−x đ") và `phai_tra`
  (trai "THANH TOÁN", phai = tổng + làm tròn, `dam: true`); dòng `tm` in tiền mặt THẬT thu (đã gồm làm tròn). Sau `dua_tra`: `tien_le_vi` (trai "Tiền lẻ cộng vào ví",
  phai "+x đ") + `so_du_vi` (trai "Số dư ví sau đơn") cho khách có tài khoản; `tien_thua` (trai = câu hướng dẫn nhận tiền thừa, phai rỗng) cho khách vãng lai còn hạn.
  Các dòng này luôn in (không tắt được ở Cài đặt hoá đơn). Đơn không làm tròn và đơn cũ: không có dòng nào mới.
- `tong`, `da_tra`, `giam` của đơn KHÔNG đổi (vẫn là tiền hàng); điểm vẫn tính trên tiền hàng. Không cửa mới, không mã lỗi mới, không xoá / đổi tên trường — App cũ
  chạy nguyên (bỏ qua `loai` lạ, vẫn vẽ `trai` / `phai`).

### Ghi chú v58 — ảnh cho 5 nhóm đặc biệt của Menu App (ANH-O-2, thư App KH 13.12 mục A2; chủ quán: "các tag có thể có ảnh và App KH hiển thị như vậy")
- `GET /menu` → `o_co_dinh` thêm 5 khoá: `ban_chay`, `moi`, `hot`, `dac_biet` (CÙNG `ma` với nhãn món cố định — `nhan[].ma`, v52) và `uu_dai` (nhóm "Nhiều ưu đãi nhất"). Mỗi khoá là `anh`
  (đường dẫn công khai, cùng dạng với `tat_ca`, `nap`, `the`) hoặc `null` khi chủ quán chưa tải ảnh — khoá LUÔN có mặt (đủ 8 khoá). Ba khoá cũ không đổi.
- Chủ quán tải / xoá ảnh ở POS: Cài đặt quán › Nhãn món (mỗi nhãn có mã cố định có ô ảnh + dòng "Ảnh nhóm Nhiều ưu đãi nhất"). Nhãn chủ quán tự thêm (`ma: null`) không có ảnh nhóm.
  Chủ quán ẨN nhãn thì ảnh giữ nguyên (hiện lại nhãn là có lại ảnh); XOÁ HẲN nhãn thì ảnh nhóm của nhãn đó cũng bị xoá (khoá về `null`). App tự ẩn nhóm khi mã vắng khỏi `nhan[]` (như v52).
- Không cửa mới, không mã lỗi mới, không xoá / đổi tên trường — App cũ chạy nguyên (chỉ THÊM khoá).

### Ghi chú v57 — công tắc "Cho khách đổi điểm lấy quà" (DOI-QUA-TAT-1, thư App KH 12.12b; chủ quán chốt 12.12 21:46)
- Chủ quán bật / tắt MỘT công tắc ở POS (Cài đặt › App khách hàng, mặc định BẬT) — App và quầy cùng theo. Không cửa mới, không xoá / đổi tên trường, App cũ chạy nguyên.
- **Khi TẮT:** `GET /qua` trả `data: []` (`success` và `diem` giữ nguyên — `diem` vẫn là số điểm thật của khách). `POST /qua/:id/doi` → 403 `{ error: "Quán đang tạm dừng đổi quà.",
  code: "DOI_QUA_TAT" }`; không trừ điểm, không ghi dòng nào. Quà hiện vật đổi ở quầy cũng bị chặn cùng mã. App nên hiện câu `error` của máy chủ và tải lại `GET /qua`
  (rỗng → hiện "quán đang tạm dừng đổi quà" thay vì "chưa có quà").
- **KHÔNG đổi khi TẮT:** `GET /qua-da-doi` y nguyên; voucher / phiếu quà ĐÃ đổi vẫn dùng / nhận được như cũ; quà quá hạn chưa dùng vẫn được hoàn điểm khi đọc.
- **Thứ tự lỗi:** `CHUA_DONG_Y` (v50) vẫn trả TRƯỚC mọi bước của cửa — khách chưa đồng ý chính sách khi quán tắt đổi quà nhận `CHUA_DONG_Y`, không phải `DOI_QUA_TAT`.
- Quầy (cửa `/api/pos`, không thuộc hợp đồng này): ngoài việc chặn, `GET /loyalty/qua/:phone` có thêm `doi_qua_bat`; `GET /api/kh/qua` KHÔNG có trường này.

### Ghi chú v56 — giá ưu đãi từng cỡ + cỡ của dòng đơn (KH-CO-2, thư App KH 11.12d mục 3; chat bàn 50 duyệt kế hoạch thay 12.12)
- **`GET /menu`:** mỗi phần tử `co[]` thêm `uu_dai`: `{ gia, pt, hang[] { hang_id, gia, pt } } | null` — CÙNG dạng và CÙNG luật với `uu_dai` của món (v54),
  tính trên giá của cỡ: đợt đang chạy + Giờ vàng ĐANG chạy (luật chọn giống đơn — dòng có đợt chỉ lấy Giờ vàng khi giá Giờ vàng thấp hơn). `null` khi món không
  đợt và không trong Giờ vàng đang chạy. Cỡ Thường: `co[0].uu_dai` bằng `uu_dai` của món. Đây là giá App NÊN HIỆN cho cỡ; đặt đơn 1 ly cỡ đó thì đơn giá
  dòng máy chủ ghi đúng bằng số này (trừ món `nhom: "topping"` bán riêng — đơn tính theo giá bán riêng, không theo cỡ) (`hang[]` của hạng khách; `gia` với khách không hạng). Tiền khách trả vẫn chỉ do `POST /gio/bao-gia` / `POST /don` quyết.
- **`co[].gia_hang` = giá theo hạng + đợt, KHÔNG gồm Giờ vàng** (như `gia_hang` của món). Khi Giờ vàng chạy, giá ưu đãi thật của cỡ đọc ở `co[].uu_dai`.
- **`pt`:** `uu_dai.pt` / `uu_dai.hang[].pt` = % giảm (số nguyên, làm tròn) SO VỚI GIÁ GỐC — của món: so với `gia`; của cỡ: so với `co[].gia` của chính cỡ đó.
- **`GET /don/:ma`:** mỗi dòng `mon[]` thêm `co` = mã cỡ của dòng (`co[].ma` của `/menu`, vd `"lon"`) — để "Đặt lại" đúng cỡ. `null` với món một cỡ, dòng thẻ /
  nạp / gift và đơn cũ trước cỡ ly (v55). Khoá luôn có mặt. `topping[]` của dòng KHÔNG có `co`. Đơn chưa trả và đã trả như nhau.
- **Bổ sung 12.12 (thư App KH `YEU_CAU_APPKH_GUI_POS_12122026.md`) — GHI THÊM trường CÓ SẴN, không đổi hành vi** (tên đọc từ code, không đoán):
  - `GET /voucher` mỗi dòng `data[]` có `code`, `reward_name`, `discount_type`, `discount_value`, `expires_at`, `status` (`available` ·
    `used` · `expired` · `disabled`), `min_order`, `giam_ship` (cùng các trường cũ `mo_ta`, `nguon`, `kieu`…). **KHÔNG có `valid_to`** ở `data[]` — hạn dùng của
    voucher đọc `expires_at`; `valid_to` chỉ có ở `ma_khach_moi[]` (mã khách mới dữ liệu cũ).
  - `GET /diem` mỗi dòng `history[]` có `id`, `type`, `points`, `order_id`, `expires_at`, `reason`, `created_at` (`order_id` / `expires_at` có thể `null`; cùng câu đọc với quầy — `utils/diemKhach.js`).
  - `POST /nhan-ma-bill` thành công trả `data { voucher_code, discount_type, discount_value, mo_ta }` (+ `scope`, `kieu`, `ap_dung`, `valid_to`) —
    `voucher_code` là mã MỚI trong ví tài khoản (không phải mã in bill).
  - Khối máy đọc nay ghi thêm `topping_toi_da_phan` của `/menu` (có từ v20) và `khach.hoa_don` của `/toi` (có từ v30 — chỉ khi quán bật "Hiện thông tin xuất
    hoá đơn"; tắt thì KHÔNG có khoá, xem "Ghi chú v30").
  - `pos_kh_dong_y.phien_ban` là MỘT số chung cho Chính sách riêng tư + Điều kiện giao dịch chung (App hỏi đồng ý cả hai trong một ô). Lời 403 `CHUA_DONG_Y`
    đổi thành "Để tiếp tục, bạn cần đọc và đồng ý Chính sách riêng tư và Điều kiện giao dịch chung của quán" (giữ `code`). Ô "Số phiên bản App bắt buộc" ở
    POS (Cài đặt › App khách hàng) là số này — Chính sách riêng tư bản 3 = số 2.
- Không cửa mới, không mã lỗi mới, không xoá / đổi tên trường — App cũ bỏ qua khoá mới, chạy nguyên.
### Ghi chú v55 — cỡ ly (CO-LY-1, chủ quán chốt qua demo 11.12 12:28; chat duyệt kế hoạch 11.12; viết v48 — chat đánh lại v55 lúc gộp)
- **`GET /menu`:** mỗi món thêm `co` — món bán nhiều cỡ: mảng `[{ ma, ten, ten_ngan, gia, gia_hang[] { hang_id, gia } }]`, cỡ Thường (`ma: "thuong"`)
  luôn đứng ĐẦU, rồi các cỡ khác theo thứ tự quán cài (Cài đặt › Cỡ ly của POS); món một cỡ: `co: null` (App không vẽ nút cỡ). `gia` / `gia_hang` của món
  GIỮ nghĩa cũ = giá cỡ Thường; `co[].gia` / `co[].gia_hang` = giá từng cỡ (giá hạng tính như `gia_hang` của món). Tên cỡ / tên ngắn ("Lớn" / "L") là dữ
  liệu của quán — App hiện đúng chữ đó, không viết cứng. Cỡ quán đang ẩn không có trong mảng. Không có hệ số nguyên liệu (thông tin kho).
- **`POST /gio/bao-gia`, `POST /don`:** dòng món nhận thêm `co?` = `co[].ma` của món (chuỗi ≤ 20 ký tự; bỏ trống hoặc `null` = cỡ Thường; sai kiểu →
  400 `YEU_CAU_KHONG_HOP_LE`). Máy chủ tự tra giá theo (món, cỡ) — không gửi giá. Báo giá: dòng món thêm `co` = mã cỡ máy chủ đã nhận (`"thuong"` khi
  không gửi, với món nhiều cỡ; `null` với món một cỡ). Hạng, mã, voucher, Giờ vàng tính trên giá cỡ khách chọn (như quầy). Topping không có cỡ.
  Lỗi mới: `CO_KHONG_BAN` 400 — món không bán cỡ đó (cỡ đã ẩn / món tắt nhiều cỡ / mã lạ) → App tải lại `/menu`.
- **Tên dòng:** đơn có cỡ ghi tên "Trà Sen (L)" (`ten_ngan` trong ngoặc) ở `GET /don` (`mon_dau`), `GET /don/:ma` (`mon[].ten`) và hoá đơn — đơn chưa trả
  và đã trả cùng tên. Món một cỡ / đơn cũ: tên như trước.
- App bản cũ không gửi `co` → cỡ Thường, giá như trước; không xoá / đổi tên trường cũ. Băm chống gửi trùng (`khoa_gui`) của thân không `co` không đổi.
- **Cùng đợt giảm (GIAM-DOT-1, v54):** % đợt của món áp cho MỌI cỡ của món đó; `co[].gia_hang` đã tính cả đợt như `gia_hang` của món (ghép 11.12).
### Ghi chú v53 — mã săn sale, chỗ mở `ma:<MÃ>`, tin Giờ vàng tự gửi, xoá tài khoản xoá hộp tin (THONG-BAO-KM-2 bước 3–4; viết v50 — chat đánh lại v53 lúc gộp)
- **`GET /ma-san-sale`** (KHÔNG token, chung trần lượt / IP với `/menu` → 429 `QUA_NHIEU_LAN`): mã giảm giá CHUNG chủ quán bật "Hiện trên App" ở màn Mã giảm giá,
  ĐANG dùng được (đang bật, trong khoảng ngày, còn lượt). Mỗi phần tử ĐÚNG 4 trường: `ma` (chữ mã, IN HOA, chỉ `A–Z 0–9 _ -`), `mo_ta` (câu khách thấy, vd
  "Giảm 10% tối đa 20.000đ cho đơn từ 50.000đ" — không có hạn trong câu), `het_han` (`"YYYY-MM-DD"` = ngày cuối dùng được, giờ VN, hoặc `null` = không hạn),
  `con_luot` (số lượt còn lại của CẢ quán, hoặc `null` = không giới hạn). Không bao giờ có mã riêng của khách (voucher trong ví, mã in bill, mã chính chủ), không có
  số lượt đã dùng. Danh sách rỗng → `data: []`.
- Khách dùng mã như mọi mã: gửi ở `ma_giam` của đơn — máy chủ kiểm lại (hết lượt / hết hạn giữa chừng → lỗi mã như cũ). Không cửa tiền mới, không mã lỗi mới.
- **`mo` thêm `ma:<MÃ>`** (tin loại "Mã săn sale"): App mở mục Ưu đãi / mã đó (tra trong `GET /ma-san-sale`); mã không còn trong danh sách → báo "mã đã hết" hoặc mở
  Trang chủ. App cũ gặp `ma:` (mo lạ) → mở Trang chủ như đã hẹn ở v49.
- Tin "Giờ vàng bắt đầu" nay có thể do POS TỰ gửi (`mo: "gio_vang"`, `nhom: "uu_dai"`, `het_han` = giờ Giờ vàng kết thúc) — cùng dạng tin ưu đãi v49, không trường mới.
- Xoá tài khoản (`POST /toi/xoa-tai-khoan`) xoá luôn hộp tin ưu đãi của khách (cùng lần xoá, như máy nhận thông báo — v46). Không đổi dạng trả.
### Ghi chú v51 — voucher không dùng được: MỜ + lý do, không cho chọn (VOUCHER-3, chủ quán 10.12; viết v45, chốt v51 lúc gộp — chat đánh lại lúc gộp)
- `POST /gio/bao-gia` thêm `vouchers_xet[] { ma, dung_duoc, ly_do }` — LUÔN có (mảng, có thể rỗng): MỌI voucher đang có trong ví của khách (như `GET /voucher`)
  cùng các voucher App gửi ở `vouchers`, xét theo ĐÚNG giỏ này bằng CÙNG hàm của quầy. `dung_duoc: true` → chọn được (`ly_do` null); `false` → App vẽ voucher
  đó MỜ, KHÔNG cho chọn, hiện `ly_do` NGAY DƯỚI voucher (câu lời thường, máy chủ dựng — App hiện nguyên, không tự dựng), vd "Voucher giao hàng chỉ dùng cho đơn
  giao", "Đơn chưa đủ tối thiểu 100.000đ (tính trên món thường)", "Mỗi đơn chỉ dùng một voucher giảm %", "Mỗi đơn dùng tối đa 3 voucher", "Đơn chưa có món được
  áp voucher này", "Không giảm được trên đơn này (0đ)". Voucher ĐÃ chọn mà không dùng được → `dung_duoc: false` + cùng lý do như `voucher_loi[]`. Giỏ đổi → gọi
  báo giá lại (App vẫn làm thế) → danh sách xét lại. Đủ N voucher → mọi voucher chưa chọn mờ với lý do "Mỗi đơn dùng tối đa N voucher".
- **Voucher giảm 0đ KHÔNG bao giờ bị tiêu** (chủ quán 10.12): voucher gửi lên mà tính ra 0đ (vd % làm tròn ra 0, đơn / phí giao đã được voucher khác giảm hết)
  → báo giá bỏ ra, báo ở `voucher_loi[]` mã MỚI `VOUCHER_KHONG_GIAM` (lời "Voucher <MÃ>: Không giảm được trên đơn này (0đ)"); voucher theo món mà các món
  đã được giảm hết vẫn là `VOUCHER_HET_MON` như v15. Trước v51 báo giá vẫn nhận voucher 0đ (dòng `giam[]` 0đ bị ẩn) và đặt đơn TIÊU nó — nay không.
- Máy chủ vẫn là chốt chặn: voucher không dùng được App gửi lên thì không tính, không tiêu (như v15). Số voucher tối đa N + trần dạng `vouchers` nay lấy từ một
  nguồn của POS (trần hôm nay vẫn 10 — `vouchers` > 10 phần tử → 400 `YEU_CAU_KHONG_HOP_LE` như cũ).
- Không xoá / đổi tên trường cũ, không cửa mới — App cũ bỏ qua `vouchers_xet` và chạy như trước (chỉ khác: voucher 0đ không còn bị tiêu).
### Ghi chú v50 — BẮT BUỘC đồng ý Chính sách riêng tư (`CHUA_DONG_Y`, DONG-Y-2, chủ quán duyệt 10.12; mục "Đã hẹn — DONG-Y-1" chuyển lên)
- Số bản bắt buộc = Cài đặt POS › App khách hàng, khoá `dong_y_bat_buoc` (chỉ chủ quán, số nguyên 0–9999). **Mặc định 0 = TẮT** — chưa gõ số thì mọi cửa như v44.
  Chủ quán gõ ĐÚNG số bản chính sách App đang hiện, chỉ SAU KHI App KH báo đã xử lý mã này.
- Khi bật (số N > 0), "thiếu đồng ý" = bản lớn nhất khách đã đồng ý (hoặc bản gửi kèm khi đăng ký) nhỏ hơn N, hoặc chưa đồng ý bản nào. Mã: 403 `CHUA_DONG_Y`.
- `POST /dang-nhap/xac-minh` — CHỈ khi mã ĐÚNG + SĐT chưa là khách (khách MỚI), SAU `CAN_TEN` (thiếu tên hỏi tên trước), gửi thiếu / nhỏ hơn N
  `dong_y_chinh_sach` → `CHUA_DONG_Y`: chưa tạo khách, chưa phát quà, mã CHƯA dùng, không tốn lượt thử — gửi lại CÙNG mã kèm `dong_y_chinh_sach` ≥ N là qua.
  Mã KHÔNG được kéo dài (khác `CAN_TEN`) — App hỏi đồng ý ngay trên form đăng ký. Mã sai → vẫn `MA_SAI` (không lộ SĐT có là khách). Khách cũ đăng nhập
  (mã, mật khẩu) KHÔNG bao giờ bị chặn.
- `POST /don` — khách chưa đồng ý đủ N → `CHUA_DONG_Y` trước mọi kiểm khác, không ghi gì. App mở màn đồng ý → `POST /toi/dong-y` `{ phien_ban }` → gửi lại đơn;
  `CHUA_DONG_Y` trả TRƯỚC khi xét `khoa_gui` → gửi lại khoá của một đơn ĐÃ tạo (trước khi chủ quán bật / NÂNG số) cũng nhận 403 — nằm trong ngoại lệ "Luật 4xx" (có thể
  đã có đơn); khách đồng ý xong gửi lại CÙNG khoá → nhận đúng đơn cũ (không đơn thứ hai, không trừ ví hai lần).
- Chặn theo CỬA `POST /don` = MỌI loại đơn App: đồ uống, mua thẻ, nạp ví, mua gift card. 403 này trả trước bước đếm lượt → KHÔNG tính vào 10 lần / 10 phút.
- Phần 2 (chủ quán 10.12 18:52 — khớp Chính sách bản 3 Điều 3: chưa đồng ý thì "chưa thể đặt món, sử dụng ví và tích điểm bằng tài khoản"): CÙNG điều kiện,
  CÙNG 403 `CHUA_DONG_Y` ở thêm 4 cửa: `POST /nhan-diem` (nhận điểm theo mã bill), `POST /nhan-ma-bill` (nhận ưu đãi khách mới), `POST /qua/:id/doi` (đổi điểm
  lấy quà), `POST /gift-card/nhap` (nạp gift card vào ví). Trả TRƯỚC mọi bước của cửa: không ghi gì, không giữ lượt thử của cửa; đổi quà chưa trừ điểm, `ma_bam`
  chưa dùng.
- Lời (`error`) của `CHUA_DONG_Y` ở MỌI cửa (cả đăng ký mới) là MỘT câu: "Để tiếp tục, bạn cần đọc và đồng ý Chính sách riêng tư và Điều kiện giao dịch chung của quán" (v56 — trước là "… Chính sách của quán"). App nhận `CHUA_DONG_Y`
  ở BẤT KỲ cửa nào → hiện câu này + mở màn đồng ý → `POST /toi/dong-y` `{ phien_ban }` → làm lại ĐÚNG thao tác khách vừa bấm (cùng thân; đặt đơn cùng
  `khoa_gui`, đổi quà cùng `ma_bam`). Khách không đồng ý thì thôi — không có gì đã ghi (trừ trường hợp gửi lại đơn ở "Luật 4xx").
- Mọi cửa khác (xem menu, `/toi`, xem điểm / quà / số dư ví / đơn / gift card đã mua, báo giá, huỷ đơn, sửa hồ sơ / PIN / mật khẩu, xoá tài khoản…) KHÔNG
  đổi. Quầy không đổi (khách mua / nhận điểm / đổi quà / nhập gift card tại quầy — Chính sách Điều 2.2).
- Không cửa mới, không xoá / đổi tên trường. Mã lỗi mới: `CHUA_DONG_Y`.
### Ghi chú v49 — tin ưu đãi & tin quán, hộp tin, hai công tắc (THONG-BAO-KM-1 bước 1, thư App KH 08.12e — chủ quán duyệt 19:02; viết v48, chốt v49 lúc gộp)
- **Hai công tắc** (như Shopee) ở `POST /thiet-bi`: `cho_phep { don_hang?, uu_dai? }` — `don_hang` = tin đơn (đơn sẵn sàng…), `uu_dai` = "Ưu đãi & tin mới". Mọi trường
  TUỲ CHỌN; dạng cũ `{ don_san_sang }` = `don_hang`; gửi cả hai thì `don_hang` thắng; thiếu `don_hang` = bật; **thiếu `uu_dai` = TẮT** (máy cũ không nhận tin
  ưu đãi — Apple 4.5.4: App chỉ gửi `uu_dai: true` SAU khi khách đồng ý câu xin phép có chữ "ưu đãi, món mới"). `cho_phep: {}` hoặc giá trị không phải true / false → 400.
  `nen_tang` tuỳ chọn ∈ `"ios"` (App iPhone) · `"android"` · `"web"` (trình duyệt máy tính) — để quán đếm theo nền tảng; thiếu = giữ giá trị đã báo; lạ → 400.
  App gửi lại `POST /thiet-bi` mỗi lần mở (khi chủ quán tắt rồi bật lại công tắc quán, máy chỉ nhận tin ưu đãi sau khi App báo lại).
- **Tin ưu đãi đẩy:** APNs `{ aps: { alert: { title, body }, sound: "default" }, loai: "khuyen_mai", id, nhom, mo }` (không `badge`, không `content-available`; trường
  riêng NGOÀI `aps`). Web Push `{ tieu_de, noi_dung, loai: "khuyen_mai", id, nhom, mo }`. `id` = chuỗi số (dùng cho `/cham`). `nhom` ∈ `"uu_dai"` · `"tin_quan"`.
  Chữ giống hệt cho mọi người nhận — không chèn tên / SĐT / số dư. Tiêu đề ≤ 40, nội dung ≤ 120 ký tự. Giờ yên lặng (mặc định 21:00–08:00) không đẩy; mỗi khách
  tối đa 2 tin / ngày (chủ quán chỉnh 1–5) — quá thì tin chỉ vào hộp tin. Tin đơn KHÔNG đổi (v38).
- **`mo`** (chỗ App mở khi chạm tin — màn khoá hoặc hộp tin): `trang_chu` · `menu` · `vi` · `uu_dai` · `gio_vang` · `mon:<mã món>` (mã = `ma` của `/menu`, chữ
  thường có `_`, vd `tea_12`) · `ct:<mã chương trình>` (mã = `ma` của `/chuong-trinh`, chữ thường có `_`) · `don:<ma_don>` (chỉ tin đơn trong hộp tin).
  **App gặp `mo` lạ → mở Trang chủ** (thêm chỗ mở mới không làm hỏng App cũ). App luôn hỏi lại POS khi mở (món / chương trình có thể đã hết).
- **`GET /thong-bao`** (token): tin ưu đãi / tin quán gửi tới nhóm có khách (kể cả khi máy tắt "Ưu đãi" hoặc vượt trần — tin VẪN vào hộp) + tin đơn của chính khách
  (`id` = `"d<số>"`, `nhom: "don_hang"`, `mo: "don:<ma_don>"`, chữ = câu tin đơn đang cài) + tin đăng nhập bằng mã tại quầy (`id` = `"q<số>"`, `nhom: "tai_khoan"` —
  v73, xem "Ghi chú v73"). 30 ngày, tối đa 50, mới trước. `luc` = giờ VN bắt đầu gửi;
  `het_han` = giờ VN hoặc `null` (hết hạn → App làm mờ). "Đã đọc" App lưu trên máy.
- **`GET /thong-bao/chung`** (KHÔNG token, chung trần lượt / IP với `/menu` → 429 `QUA_NHIEU_LAN`): cho khách chưa đăng nhập — CHỈ tin gửi "Tất cả khách", đã bắt
  đầu gửi, chưa hết hạn; cùng dạng phần tử với `GET /thong-bao`. Không tin nhắm nhóm (hạng, lâu chưa ghé…), không tin đơn, không dữ liệu khách.
- **`POST /thong-bao/:id/cham`** (KHÔNG token, KHÔNG danh tính, chung trần lượt / IP với `/menu`): App gọi khi khách chạm một tin ưu đãi / tin quán (màn khoá:
  `tu: "day"`, hộp tin: `tu: "hop"`), MỖI MÁY MỘT LẦN / tin (App tự nhớ). Tin không có / chưa gửi / quá 30 ngày / `id` dạng `d…` → 404 `KHONG_TIM_THAY`;
  `nen_tang` / `tu` lạ → 400. Không gửi token, không gửi gì định danh khách hay máy.
- Công tắc "Gửi thông báo cho khách" của quán tắt → cả ba cửa mới 404 `KHONG_TIM_THAY` (như ba cửa `/thiet-bi`). Không mã lỗi mới.
### Ghi chú v48 — sổ địa chỉ: tối đa 5 địa chỉ có tên, ghi chú cho shipper, một mặc định (SO-DIA-CHI-1, chủ quán duyệt 10.12; thư App KH 08.12d)
- **Sổ địa chỉ** của khách nằm ở máy chủ POS (bảng `pos_khach_dia_chi`). `GET /toi` thêm `khach.dia_chi_ds[]` — địa chỉ MẶC ĐỊNH đứng đầu, rồi theo thứ tự
  tạo. Mỗi dòng: `id` (số), `ten` (1–30 ký tự: "Nhà", "Cơ quan", "Khác" hoặc khách tự gõ), `dia_chi` (chuỗi GHÉP: mã vị trí ĐẦU, rồi chữ, rồi phường — đúng
  dạng App đang gửi báo phí), `chu` ("Số nhà, ngõ / ngách, tên đường" — không chứa mã, có thể `null`), `phuong` (`null` được), `ma_vi_tri` (Plus Code đầy đủ IN
  HOA, ví dụ `7PH7VJ5Q+XY`, hoặc `null`), `ghi_chu` ("Ghi chú cho shipper", ≤ 200, `null` được), `mac_dinh` (true đúng một dòng khi sổ không trống).
- Chữ máy chủ LƯU đã làm sạch (mọi cửa ghi sổ, cả `PUT /toi { dia_chi }`): ký tự điều khiển → khoảng trắng, gộp khoảng trắng, bỏ khoảng trắng hai đầu — App đọc
  lại `dia_chi_ds` thay vì giữ chuỗi đã gửi.
- `khach.dia_chi` GIỮ nguyên nghĩa: cột địa chỉ dùng chung với quầy (in trên hoá đơn). Mỗi lần sổ đổi (App hoặc quầy), máy chủ ghi lại cột này = `dia_chi`
  của địa chỉ mặc định (sổ trống → `null`). Riêng khách CHƯA đổi sổ lần nào từ dữ liệu cũ: `dia_chi` là chuỗi cũ NGUYÊN VĂN (mã vị trí có thể ở cuối;
  chuỗi cũ ngắn hơn 5 ký tự, không mã thì sổ trống mà `dia_chi` vẫn có) — App lấy địa chỉ mặc định từ `dia_chi_ds`. `PUT /toi` gửi lại NGUYÊN
  `dia_chi` đang có → không kiểm, không đổi sổ. App cũ chạy nguyên.
- **Ba cửa ghi** (khách lấy từ token; ≤ 30 lượt ghi / khách / giờ và ≤ 120 / IP / giờ → 429 `QUA_NHIEU_LAN`). Thành công trả `dia_chi_ds` (cả sổ sau khi ghi)
  + `dia_chi` (chuỗi ghép của mặc định | `null`):
  - `POST /toi/dia-chi` `{ ten, chu?, phuong?, ma_vi_tri?, ghi_chu?, mac_dinh? }` → 200 (địa chỉ vừa thêm = `id` lớn nhất trong `dia_chi_ds`). Sổ đã đủ 5 → 409 `QUA_SO_DIA_CHI`. Địa chỉ ĐẦU TIÊN tự thành mặc định;
    `mac_dinh: true` → địa chỉ mới thành mặc định; `mac_dinh: false` (công tắc tắt) = như không gửi; giá trị khác → 400 `YEU_CAU_KHONG_HOP_LE`.
  - `PUT /toi/dia-chi/:id` — sửa TỪNG PHẦN (chỉ khoá có trong thân); `{ mac_dinh: true }` = đặt mặc định (bỏ mặc định cũ cùng lúc). `mac_dinh: false` → 400
    `YEU_CAU_KHONG_HOP_LE` (bỏ mặc định = đặt mặc định cho địa chỉ khác). `ma_vi_tri: null` = bỏ vị trí. Ghi chú App đang giữ tạm (`kh_ghi_chu_giao`) gửi lên
    MỘT lần bằng `PUT /toi/dia-chi/<id mặc định> { ghi_chu }`.
  - `DELETE /toi/dia-chi/:id` — xoá trúng địa chỉ mặc định → địa chỉ còn lại tạo SỚM NHẤT tự thành mặc định.
  - `id` không phải của khách (hoặc không có) → 404 `DIA_CHI_KHONG_CO` (không lộ có hay không).
- **Có vị trí, không chữ — máy chủ NHẬN từ v48:** có `ma_vi_tri` thì `chu` không bắt buộc (0–200). KHÔNG có vị trí thì `chu` bắt buộc ≥ 5 ký tự → thiếu: 400
  `DIA_CHI_CAN_CHU` (App bỏ chặn "chữ quá ngắn" khi đã có vị trí). Máy chủ KHÔNG tự sinh chữ từ vị trí, không gọi dịch vụ bản đồ nào. `chu` lỡ chứa mã Plus Code
  → máy chủ bỏ mã khỏi chữ (vị trí chỉ đi qua `ma_vi_tri`). Mã sai mẫu (không phải Plus Code đầy đủ 8 + 2–3 ký tự) → 400 `MA_VI_TRI_SAI`. Tên rỗng / > 30 →
  400 `TEN_DIA_CHI_SAI`. `chu` > 200 hoặc `phuong` > 60 → 400 `DIA_CHI_QUA_DAI` (lời ghi rõ ô nào). `ghi_chu` > 200 → 400 `GHI_CHU_QUA_DAI`.
- **Báo phí từ sổ:** `POST /giao/bao-phi` nhận thêm `{ dia_chi_id }` — máy chủ đọc địa chỉ CỦA khách token (của khách khác → 404 `DIA_CHI_KHONG_CO`), ghép chuỗi
  (mã đầu) và báo phí bằng đường chữ (`can_xac_nhan: true`) kể cả khi `goi_y` đang bật. Không cần gửi `dia_chi_id` lúc đặt đơn — báo phí mang theo; đơn ghi
  tên địa chỉ ("Giao về: <tên>" trên bill quầy). Ghi chú cho shipper của đơn vẫn là `giao.ghi_chu` (≤ 300) — chọn địa chỉ thì App tự điền ghi chú của địa chỉ
  vào ô này (khách sửa được cho riêng đơn, sổ không đổi).
- **App cũ** (chưa biết sổ) `PUT /toi { dia_chi }`: có chữ → sửa địa chỉ MẶC ĐỊNH (sổ trống → tạo "Nhà"); `""` / `null` → xoá địa chỉ mặc định. Chuỗi
  không vị trí mà < 5 ký tự → 400 `DIA_CHI_CAN_CHU`. Đăng ký kèm `dia_chi` → sổ có "Nhà" mặc định. Dữ liệu cũ: mỗi khách có địa chỉ một ô được chép MỘT lần
  thành "Nhà" mặc định (mã vị trí tách ra `ma_vi_tri`).
- **Từ dùng chung** (chủ quán 08:21 — App và quầy cùng chữ):

| Chỗ | Chữ |
|---|---|
| Trạng thái khi có vị trí | "Đã xác định được vị trí giao hàng" — KHÔNG "Đã định vị", KHÔNG hiện mã Plus Code cho ai (khách lẫn nhân viên) |
| Liên kết bản đồ | "Xem vị trí trên bản đồ ›" |
| Ô ghi chú | "Ghi chú cho shipper" (KHÔNG "Ghi chú cho tài xế"); chữ mờ "VD: Toà B tầng 5, gọi trước khi tới" |
| Ô chữ địa chỉ | "Số nhà, ngõ / ngách, tên đường" |
| Ô Phường | "Phường / Xã" |
| Bill | "Giao về: <tên địa chỉ>" + dòng ghi chú cho shipper |

  Thứ tự ô: Vị trí (khoá, chỉ xem) → Số nhà, đường → (Phường / Xã chỉ khi KHÔNG có vị trí) → Ghi chú cho shipper.
### Ghi chú v46 — xoá tài khoản xoá máy nhận thông báo + báo trước quà đổi điểm chờ nhận (XOA-TB-1, chủ quán duyệt 10.12 08:47)
- `GET /toi/truoc-khi-xoa` thêm `qua_hien_vat_cho_nhan` (số nguyên ≥ 0) = số phiếu quà hiện vật đổi bằng điểm mà khách CHƯA nhận và sẽ bị HUỶ khi xoá
  (không hoàn điểm). Đếm bằng ĐÚNG điều kiện câu huỷ lúc xoá; phiếu đã nhận / đã hoàn điểm / quà loại voucher (đã nằm trong `voucher_chua_dung`) không
  tính; phiếu quá hạn thường được hoàn điểm ngay lúc đọc nên không tính (bước hoàn lỗi thì phiếu đó vẫn tính và vẫn bị huỷ). Số là ảnh TẠI LÚC ĐỌC = số sẽ bị huỷ nếu xoá ngay lúc đó (quầy trao quà / khách đổi quà sau đó thì số đổi). App hiện dòng "Quà đổi điểm chờ nhận: n" khi n > 0. Trường mới — App cũ bỏ qua được.
- `POST /toi/xoa-tai-khoan`: xoá tài khoản xoá luôn MỌI máy nhận thông báo của khách (iPhone lẫn trình duyệt) trong cùng lần xoá — không còn tin nào gửi
  tới máy đó. Xoá bị chặn (`CON_DON_DANG_LAM`, `TK_GIA_DINH`) → không xoá gì, máy giữ nguyên.
- Không cửa mới, không mã lỗi mới, không xoá / đổi tên trường — App cũ chạy nguyên.
### Ghi chú v54 — đợt giảm giá theo món (GIAM-DOT-1, chủ quán duyệt kế hoạch 11.12; viết v48 — chat đánh lại v54 lúc gộp)
- **`GET /menu`** mỗi món (và mỗi phần tử `topping[]` — topping CÓ vào đợt) thêm:
  - `dot`: `{ ten, pt, cong_hang, den } | null` — đợt đang chạy HÔM NAY (giờ VN) ở kênh App cho món đó; `pt` = % giảm (nguyên 1–90); `cong_hang` true = hạng thẻ
    giảm TIẾP trên giá đợt, false = khách có hạng chỉ hưởng MỘT trong hai (cái thấp hơn); `den` = ngày cuối của đợt (`YYYY-MM-DD`, hết ngày đó thì thôi).
    Món nằm trong nhiều đợt cùng lúc → đợt % CAO nhất. `null` = món không trong đợt nào đang chạy ở App.
  - `gia_dot`: giá MỘT ly sau đợt, trước hạng (số nguyên đồng) · `null` khi `dot` null. App hiện giá gốc gạch + `gia_dot` + nhãn "−pt%".
  - `gia_hang[].gia` nay đã GỒM đợt (cùng luật với quầy và với đơn): tích `cong_hang` → giảm hạng tính trên `gia_dot`; không tích → giá thấp hơn trong hai.
  - `uu_dai` (chỉ món, không có ở `topping[]`): `{ gia, pt, hang[] { hang_id, gia, pt } } | null` — giá App NÊN HIỆN khi có đợt hoặc Giờ vàng ĐANG chạy
    (cùng luật chọn với đơn: dòng có đợt lấy Giờ vàng chỉ khi Giờ vàng thấp hơn hẳn); `gia`/`pt` cho khách không hạng, `hang[]` cho từng hạng (cùng danh
    sách `gia_hang`). `null` khi món không đợt và không trong Giờ vàng đang chạy. Số tiền khách trả vẫn chỉ do `POST /gio/bao-gia` / `POST /don` quyết.
- **`POST /gio/bao-gia`:** `giam[]` có thể thêm dòng `{ loai: "dot", so_tien, ten }` (`ten` = tên đợt) — mỗi đợt một dòng, đứng ĐẦU danh sách. `tong` =
  `tam_tinh` − Σ `giam` + `phi_giao` như mọi đơn. `dong[].don_gia` vẫn là giá gốc một ly (giảm nằm ở `giam[]`).
- **`GET /don/:ma`:** `hoa_don[]` có thêm dòng `loai: "uu_dai_dot"` (trai = "Ưu đãi <tên đợt>", phai = "−x") ngay sau dòng giá gốc; `giam` của đơn GỒM tiền
  giảm theo đợt.
- Mã giảm / voucher món tính trên giá SAU đợt. Đợt KHÔNG có công tắc ở App; quán tắt đợt ở POS (Quản lý › Khuyến mãi › Đợt giảm giá).
- Không cửa mới, không mã lỗi mới của `/api/kh`, không xoá / đổi tên trường — App cũ bỏ qua trường lạ là chạy nguyên.

### Ghi chú v47 — thông tin pháp lý hộ kinh doanh cho chân trang web (QUAN-TT-2, chủ quán 09.12 17:08 · 10.12 11:30 — Luật TMĐT 2025 / NĐ 248/2026)
- `GET /quan` thêm 6 trường, mỗi trường chuỗi hoặc `null` (cùng luật null của v45: trống, chưa nhập hoặc chủ quán bỏ tích "Hiện trên web" → `null`):
  `ten_ho_kd` (tên hộ kinh doanh, ≤ 150) · `so_dkhkd` (số Giấy chứng nhận đăng ký hộ kinh doanh, ≤ 50) · `ngay_cap_dkhkd` (ngày cấp — CHỮ tự do quán gõ,
  vd "05/03/2024", ≤ 30; App hiện nguyên văn, KHÔNG đọc như ngày giờ) · `noi_cap_dkhkd` (nơi cấp, ≤ 150) · `ma_so_thue` (10 số, 12 số hoặc dạng chi nhánh
  `0123456789-001`) · `nguoi_dai_dien` (≤ 100).
- POS nhập ở Cài đặt › Thông tin quán, nhóm "Thông tin pháp lý (hiện ở chân trang web)". App vẽ chân trang theo các trường khác `null`, ẩn dòng `null`.
- Không cửa mới, không mã lỗi mới của `/api/kh` (`MST_SAI` chỉ ở cửa Cài đặt của POS), không xoá / đổi tên trường — App cũ bỏ qua trường lạ là chạy nguyên.

### Ghi chú v52 — nhãn món (Mới · Hot · Bán chạy · Đặc biệt) trên `/menu` (NHAN-MON-1, chủ quán chốt 10.12 15:53; viết v48 — chat đánh lại v52 lúc gộp)
- MỌI món của `GET /menu` có `nhan[]` — mảng `{ ma, ten, mau, mau_chu }`, món không gắn nhãn → `[]` (khoá luôn có mặt — App coi có trường này là POS đã có
  nhãn). `ma` = mã CỐ ĐỊNH của 4 nhãn gieo sẵn: `"moi"` · `"hot"` · `"ban_chay"` · `"dac_biet"` (App dùng cho tab Trang chủ / nhóm Menu); nhãn chủ quán
  tự thêm → `ma: null`. Chủ quán đổi tên hiển thị KHÔNG đổi `ma`; `ma` không sửa được ở màn Cài đặt; nhãn "Mới" tự động cũng mang `ma: "moi"`. Chủ quán ẨN
  (tạm) hoặc XOÁ (hẳn) một nhãn gieo thì mã đó không còn xuất hiện (App gặp mã vắng thì ẩn nhóm / tab tương ứng, không báo lỗi). `ten` = chữ chủ quán đặt (≤ 20 ký tự,
  có thể có emoji, vd "Hot 🔥"); `mau` = màu NỀN chip, `mau_chu` = màu CHỮ trên nền đó — cả hai là mã hex `#rrggbb` (bộ màu cố định của quán, không đen);
  App vẽ thẳng, không tự tra bảng màu. Không có id nội bộ.
- POS đã quyết sẵn: chỉ nhãn chủ quán đang để Hiện, **đúng thứ tự danh sách** của quán (không theo thứ tự tích), **tối đa 2** — App vẽ nguyên mảng, không
  lọc / xếp / cắt lại. Cùng MỘT hàm với chip ở màn Bán hàng của quầy.
- Nhãn **"Mới" tự động:** món tạo trong N ngày (cùng số ngày của trường `moi` — Cài đặt `so_ngay_mon_moi`, 0 = tắt) tự có nhãn "Mới" nếu món chưa đủ 2 nhãn
  tích ĐANG HIỆN (nhãn ẩn không chiếm chỗ); chủ quán tích tay "Mới" thì giữ tới khi bỏ tích; nhãn "Mới" bị Ẩn / Xoá thì không tự thêm. Trường `moi` cũ GIỮ NGUYÊN (App cũ chạy nguyên) — App
  mới nên vẽ theo `nhan` và bỏ huy hiệu riêng từ `moi` để khỏi hiện "Mới" hai lần.
- Chủ quán sửa danh sách ở Cài đặt quán › Nhãn món (thêm, đổi tên, đổi màu, thứ tự, ẩn, xoá) và tích cho món ở trang món (Kho) — App thấy
  ngay ở lần đọc `/menu` sau. Không cửa mới, không mã lỗi mới của `/api/kh`, không xoá / đổi tên trường.

### Ghi chú v45 — thông tin quán sửa được ở POS, tích "Hiện trên web", link chỉ đường (QUAN-TT-1, chủ quán 08.12 06:23–07:54)
- POS có hộp "Thông tin quán" (Cài đặt › Thông tin quán · Giờ mở cửa): Tên quán · Địa chỉ · Số điện thoại · Zalo · Email · Link chỉ đường Google Maps.
  `GET /quan` trả đủ 6 trường; `zalo`, `email` nay có giá trị thật (chủ quán nhập), thêm `ban_do`.
- `ban_do`: chuỗi hoặc `null` — luôn `https://`, tên máy là `maps.app.goo.gl`, `maps.google.com`, `goo.gl` (đường `/maps…`) hoặc `google.com` / `www.google.com`
  (đường `/maps…`); ≤ 500 ký tự; POS lưu dạng chuẩn của trình duyệt (tên máy chữ thường). App mở bằng trình duyệt / app Google Maps (nút "Chỉ đường").
- Mỗi ô có tích "Hiện trên web": chủ quán bỏ tích → trường đó `null` dù có giá trị (y như ô trống). Chưa cài tích nào → mọi ô có giá trị đều hiện.
  `null` nghĩa là "không hiện" — App ẩn dòng / nút tương ứng, không cần phân biệt trống hay bị ẩn.
- Trần độ dài phía POS: `ten` ≤ 100 · `dia_chi` ≤ 200 · `dien_thoai` ≤ 50 · `zalo` ≤ 100 · `email` ≤ 120 (dạng email hợp lệ). Chữ đã cắt khoảng trắng hai đầu;
  `zalo`, `dien_thoai` là chữ tự do (SĐT hoặc link zalo.me) — App hiện nguyên văn, tự thoát ký tự khi vẽ.
- Không cửa mới, không mã lỗi mới của `/api/kh`, không xoá / đổi tên trường — App cũ bỏ qua `ban_do` là chạy nguyên. Đúng NGUYÊN TẮC v43: chủ quán sửa ở POS là App tự thấy.

### Ghi chú v44 — `khach.the_vi`: thẻ Ví Apple dùng được chưa (WALLET-2, thư App KH 07.12g; chủ quán 07.12 21:50 đưa thẻ Ví vào bản App iPhone đầu tiên; đứng sau v43 ANH-APP-1)
- `GET /toi` thêm `khach.the_vi` (LUÔN có, `true` | `false`): `true` khi và chỉ khi công tắc "Thẻ hội viên trong Ví Apple" (Cài đặt › App khách hàng) BẬT **và** quán
  đã cài chứng chỉ Apple dùng được — tức khi đó `GET /the-vi` KHÔNG trả 404 / 503 (vẫn có thể 429 khi hết lượt). Công tắc tắt → `false` (khi đó `/the-vi` trả 404); bật mà chưa cài → `false` (`/the-vi` 503).
  POS dùng MỘT hàm cho cả hai (`theViDungDuoc`) nên trường này và cửa `/the-vi` không lệch nhau. App dùng để ẩn / hiện nút "Thêm vào Ví Apple" mà không phải gọi thử `/the-vi`.
- Đọc `/toi` KHÔNG tốn lượt tải thẻ (vẫn ≤ 10 lần / khách / giờ, chỉ tính lượt gọi `/the-vi`). POS đọc cài đặt hỏng → `false` (`/toi` vẫn trả bình thường).
- `the_vi` không nói thẻ còn tải được trong giờ này: lượt thứ 11 vẫn 429 `QUA_NHIEU_LAN` — App vẫn xử lý lỗi của `/the-vi` như v41.
- Chỉ `GET /toi` có trường này (xác minh / mật khẩu / `PUT /toi` không đổi). Không đổi cửa `/the-vi`, không mã lỗi mới, không xoá / đổi tên trường — App cũ bỏ qua trường lạ.

### Ghi chú v43 — ảnh & thông tin quán từ POS tự sang App (ANH-APP-1, gộp ANH-O-1 — chủ quán chốt 07.12 17:39 · 17:54)
**NGUYÊN TẮC (chủ quán chốt — giữ cho MỌI việc sau):** thêm / sửa / ẩn nhóm, món, ảnh, hạng, gói nạp, quà ở POS → App TỰ thấy, KHÔNG cần App sửa code,
KHÔNG cần bản hợp đồng mới. Danh sách là DỮ LIỆU (App vẽ theo mảng, không danh sách mã cứng); đường ảnh có PHIÊN BẢN (đổi ảnh = đường mới).
- **`anh`** (mọi chỗ dưới đây): đường dẫn ảnh tương đối của máy chủ POS (ghép sau `https://www.pos-tuquyduong.io.vn`) hoặc `null` (chưa ảnh → App vẽ hình
  mặc định của mình). Đọc ảnh KHÔNG cần token; đường mang phiên bản (băm nội dung) → App / trình duyệt nhớ lâu được; quán đổi ảnh thì đường đổi, đường
  cũ trả 404. Kho ảnh của POS hỏng → `anh` null, danh sách vẫn trả bình thường. Ảnh ≤ 200 KB, JPEG / PNG / WebP.
- **`GET /menu`** thêm cấp ngoài:
  - `nhom_ds[] { ma, ten, anh, thu_tu }` — các nhóm món của POS có ít nhất một món trong `data[]` (nhóm `topping` có mặt khi có topping bán riêng),
    xếp theo `thu_tu` (thứ tự nhóm chủ quán sắp ở Kho › Món & công thức; ở quầy tab Topping luôn đứng sau các nhóm — App tự chọn chỗ đặt). `ma` = `data[].nhom`. Nhóm mới thêm ở POS tự có; nhóm tắt "hiện trên App" hoặc hết món tự mất.
  - `o_co_dinh { tat_ca, nap, the }` — ảnh ba ô cố định (ô "Tất cả", ô "Nạp tiền", ô "Thẻ thành viên"), mỗi khoá là `anh` hoặc `null`. (v58: thêm 5 khoá `ban_chay`, `moi`, `hot`, `dac_biet`, `uu_dai` — xem "Ghi chú v58".)
- **`GET /hang`** mỗi hạng thêm `anh`; **`GET /goi-nap`** mỗi gói thêm `anh`; **`GET /qua`** mỗi quà thêm `anh`.
- **`GET /quan`** (mới, không token): `ten`, `dia_chi`, `dien_thoai` lấy từ thông tin cửa hàng của POS (khoá `store_name` / `store_address` / `store_phone`),
  cắt khoảng trắng; trống → `null`. (v45: POS đã có ô sửa cả 6 trường + tích "Hiện trên web"; `zalo`, `email` có giá trị thật — xem "Ghi chú v45".)
- Không xoá / đổi tên trường cũ; App cũ bỏ qua trường lạ là chạy nguyên. Chỗ quán sửa ảnh trên màn POS: thư `viec/ANH-APP-1/TRA_LOI_APPKH.md`.

### Ghi chú v41 — thẻ hội viên trong Ví Apple (WALLET-1, chủ quán chốt 01.12 "1a 2a 3a"; viết v27, máy ghi tạm v37; chat bàn 47 gộp sau XOA-TK-1 v40 → v41)
- `GET /the-vi` (token khách) trả TỆP, không phải JSON: `Content-Type: application/vnd.apple.pkpass`, `Content-Disposition: attachment; filename="tuquyduong.pkpass"`,
  `Cache-Control: no-store`. App tải tệp rồi mở bảng "Thêm vào Ví" của iPhone (hàm 11 của cầu nối). Đây là cửa DUY NHẤT của `/api/kh` trả tệp khi thành công;
  lỗi vẫn là JSON `{ error, code }` như mọi cửa.
- Nội dung thẻ (đã ký, kiểu `storeCard`, thẻ TĨNH — không `webServiceURL`, Ví không tự cập nhật): tên khách + mã QR = ĐÚNG `khach.qr` của `GET /toi`
  (quầy quét như màn "Mã thành viên"; khách chưa có mã thì cửa này sinh bằng cùng hàm của `/toi`). KHÔNG điểm / hạng / số dư / SĐT; `serialNumber` = id khách.
- Lỗi: công tắc "Thẻ hội viên trong Ví Apple" (Cài đặt › App khách hàng, mặc định TẮT) tắt → 404 `KHONG_TIM_THAY` (App ẩn nút) · quán chưa cài chứng chỉ Apple
  (hoặc chứng chỉ không dùng được) → 503 `THE_VI_CHUA_CAI` (App ẩn nút) · quá 10 lần / khách / giờ → 429 `QUA_NHIEU_LAN`. Mã lỗi mới: `THE_VI_CHUA_CAI`.
- Không xoá / đổi tên trường cũ, không đổi cửa cũ — App cũ chạy nguyên (không gọi cửa mới).

### Ghi chú v40 — khách tự xoá tài khoản (XOA-TK-1, Apple 5.1.1 — chủ quán 29.11 6a · 01.12 "1a 2a 3a"; viết v27 01.12, máy ghép tạm v37; chat bàn 47 gộp sau DONG-Y-1 v39 → v40)
- Công tắc "Cho khách tự xoá tài khoản trên App" (Cài đặt POS › App khách hàng, chỉ chủ quán) mặc định BẬT. Đang tắt → CẢ HAI cửa 404 `KHONG_TIM_THAY` — App ẩn nút.
- `GET /toi/truoc-khi-xoa` — mọi thứ sẽ MẤT nếu xoá (chỉ đọc). `so_du_vi` = đúng số `/toi.so_du_vi` (gồm thưởng nạp và quà chào mừng còn hạn);
  `qua_chao_mung`: `{ so_tien, het_han } | null` = đúng `/toi.khach.qua_chao_mung` (v32 — phần quà NẰM TRONG `so_du_vi`, App không cộng thêm); `diem` = `/diem.points`; `voucher_chua_dung` = SỐ voucher còn dùng được
  (= số dòng `/voucher`); `the` = hạng cao nhất còn hạn `{ hang_ten, het_han }` (`het_han` null = không thời hạn) hoặc `null`; `goi_tra_truoc_con[]`
  = gói trả trước còn dùng `{ ten, con_lai }` (`con_lai` = số lượt còn lấy; mảng rỗng khi không có); `don_dang_lam` = số việc chưa xong (phiên thanh toán
  đang chờ, đơn App đã trả mà quán chưa xong, chuyến giao chưa kết thúc, yêu cầu hoàn đang chờ duyệt); `chan`: `null` | `"CON_DON_DANG_LAM"` | `"TK_GIA_DINH"`
  — khác `null` thì App báo lý do, KHÔNG cho bấm xoá.
- `POST /toi/xoa-tai-khoan` `{ xac_nhan: "XOA", mat_khau?, ma? }` → `{ da_xoa: true }`. `xac_nhan` phải ĐÚNG chuỗi `"XOA"` (chữ hoa) — thiếu / khác → 400
  `XAC_NHAN_SAI`. Khách CÓ mật khẩu (`/toi.co_mat_khau`) → bắt buộc `mat_khau` (sai / thiếu → 400 `MAT_KHAU_SAI`, đếm như đăng nhập: 5 lần / SĐT, 20 lần / IP
  trong 15 phút → 429 `QUA_NHIEU_LAN`). KHÔNG có → `ma` 6 số xin qua `POST /dang-nhap/xin-ma` với SĐT của chính khách (cùng luật xác minh: `MA_SAI`,
  `MA_HET_HAN`, `QUA_NHIEU_LAN`). Còn việc đang làm → 409 `CON_DON_DANG_LAM`; đang là chủ ví gia đình hoặc đang dùng ví người khác → 409 `TK_GIA_DINH`
  (gỡ ở quầy trước) — hai mã này kiểm TRƯỚC mật khẩu / mã (không tốn lượt). SĐT luôn lấy từ token — `sdt` / `id` trong thân bị bỏ qua.
- Xoá xong: mọi token cũ của khách → 401 `KH_TOKEN_SAI` (gọi hai lần cùng lúc: một lần 200, lần kia 401) → App xoá dữ liệu trên máy, về màn đầu.
  Số dư ví (gồm thưởng nạp và quà chào mừng), điểm, voucher chưa dùng, phiếu quà hiện vật chưa nhận, gói trả trước còn lại, thẻ hạng còn hạn: MẤT, không hoàn. Đơn / sổ giữ ẩn danh cho đối soát.
  SĐT đó đăng ký lại (`/dang-nhap/xin-ma` → `xac-minh`) = KHÁCH MỚI: số dư 0, không thấy đơn / ví / điểm / voucher cũ (ngoại lệ quyết định 01.11).
  Bản sao lưu cũ (Drive) còn dữ liệu tối đa 12 tháng; quán khôi phục bản cũ thì máy chủ tự ẩn danh lại khách đã xoá.

### Ghi chú v39 — khách đồng ý Chính sách riêng tư (DONG-Y-1, NĐ 356/2025, chủ quán 02.12; viết v27, chat bàn 47 gộp sau THONG-BAO-1 v38 → v39)
- POS chỉ lưu SỐ BẢN chính sách khách đã đồng ý + lúc nào (sổ chỉ thêm dòng, chỉ id khách). Nguyên văn chính sách, số bản hiện hành: App KH giữ. Bản nào bắt buộc:
  Cài đặt POS từ v50 (xem "Ghi chú v50").
- `POST /dang-nhap/xac-minh` nhận thêm `dong_y_chinh_sach` (tuỳ chọn KHI bắt buộc tắt — v50: Cài đặt bật số N thì khách mới thiếu / < N bị `CHUA_DONG_Y`; số nguyên 1–9999) = bản khách vừa tích đồng ý.
  - SĐT chưa là khách + mã đúng + giá trị sai (chuỗi `"1"`, 0, 10000, 1.5, âm, `null`, `{}`, `[]`, `true`) → 400 `YEU_CAU_KHONG_HOP_LE` — chưa tạo khách, chưa tốn
    lượt thử mã (kiểm cùng chỗ `XUNG_HO_SAI`). Đúng → ghi `dang_ky` cùng lúc tạo khách.
  - Khách cũ: đúng VÀ lớn hơn số đang lưu → ghi `dang_nhap`; sai → bỏ qua, đăng nhập như thường. Không gửi trường → không ghi gì (App cũ chạy nguyên khi bắt buộc
    TẮT; bật thì khách MỚI không gửi → `CHUA_DONG_Y` — v50).
  - Câu trả lời của `xac-minh` / `mat-khau` / `PUT /toi` KHÔNG đổi (không có `dong_y_phien_ban`).
- `GET /toi` thêm `khach.dong_y_phien_ban`: bản lớn nhất khách đã đồng ý, hoặc `null` (chưa đồng ý bản nào — vd khách quầy tạo hộ: App hỏi ở lần đầu mở).
- `POST /toi/dong-y` (token) `{ phien_ban }` → `{ success: true, dong_y_phien_ban }` (số đang lưu sau khi gửi). Khách lấy từ token, thân chỉ đọc `phien_ban`.
  Sai kiểu / ngoài 1–9999 → 400 `YEU_CAU_KHONG_HOP_LE`.
- **Một luật cho cả ba chỗ ghi:** chỉ ghi khi số gửi LỚN HƠN số đang lưu (mỗi dòng = lần đầu khách đồng ý bản đó); bằng / nhỏ hơn → không ghi, không lỗi. Gửi hai lần
  cùng lúc → một dòng.
- Bắt buộc đồng ý (`CHUA_DONG_Y`) bật từ v50 — xem "Ghi chú v50". Xoá tài khoản (XOA-TK-1) GIỮ các dòng đồng ý (chỉ id khách).

### Ghi chú v42 — giới thiệu dài + link video YouTube của món (`/menu`, THONG-TIN-MON-1, chủ quán 07.12 15:51; thư App KH 07.12c)
- Mỗi món của `GET /menu` thêm `gioi_thieu` (chữ, ≤ 2000 ký tự, CÓ xuống dòng — POS lưu `\n`, không HTML; App hiện giữ xuống dòng, không tự dịch
  thẻ / markdown) và `youtube` (link video, ≤ 300 ký tự). Chưa nhập → `null` (khoá luôn có mặt). Không xoá / đổi tên trường nào — App v41 chạy nguyên.
- `youtube` luôn là link `https://` có tên máy ĐÚNG BẰNG một trong `youtube.com` · `www.youtube.com` · `m.youtube.com` · `youtu.be` (không cổng, không
  tên người dùng, không khoảng trắng) — POS kiểm lúc ghi và lưu DẠNG CHUẨN của trình duyệt (`URL.href`: tên máy chữ thường, đủ `https://`, `"` `<` `>`
  thành `%22` `%3C` `%3E`; dấu nháy đơn `'` trong đường dẫn KHÔNG mã hoá — App PHẢI tự thoát ký tự khi đưa vào HTML / thuộc tính). POS KHÔNG đọc mã video: App tự lấy mã từ các dạng `youtu.be/<mã>`, `/watch?v=<mã>`,
  `/shorts/<mã>`, `/live/<mã>`; dạng App không đọc được → App ẩn nút xem video (đừng báo lỗi).
- Chủ quán nhập MỌI thông tin món cho khách ở MỘT chỗ: Kho › Thiết lập › Món & công thức › <món> › khối "Thông tin cho khách (App)" (mô tả ngắn, thành
  phần, công dụng, nhu cầu, hợp thể chất, giới thiệu dài, link video). App KH chỉ đọc (giới thiệu dài + video trước nhập ở `/admin` của App — từ v42 nhập ở POS, theo chủ quán 07.12 15:51).
- Không cửa mới dưới `/api/kh`, không mã lỗi mới của `/api/kh` (mã `YOUTUBE_SAI` chỉ ở cửa ghi của quầy `PUT /api/pos/products/thong-tin`).

### Ghi chú v38 — máy nhận thông báo "Đơn đã sẵn sàng" (THONG-BAO-1, chủ quán chốt 01.12 "1a 2a 3a", duyệt kế hoạch 01.12 19:10)
- Ba cửa trên là mục "Đã hẹn — THONG-BAO-1" chuyển lên, ĐÚNG tên đã chốt. **Công tắc** "Gửi thông báo cho khách" (Cài đặt POS › App khách hàng) mặc định TẮT —
  đang tắt thì CẢ BA cửa trả 404 `KHONG_TIM_THAY` (App ẩn mục thông báo) và POS không gửi tin nào.
- `POST /thiet-bi`: `loai` CHỈ `"apns"` hoặc `"webpush"`. `apns` → `token` = chuỗi hex 64–200 ký tự (POS lưu chữ thường). `webpush` → `subscription` đúng
  dạng `PushSubscription.toJSON()`: `endpoint` phải `https://` tới dịch vụ đẩy của trình duyệt — `fcm.googleapis.com` (Chrome), `updates.push.services.mozilla.com`
  (Firefox), `web.push.apple.com` (Safari), `<máy>.notify.windows.com` (Edge); không cổng riêng, không tên người dùng — khác đi → 400. `keys.p256dh` base64url
  65 byte (mở đầu 0x04), `keys.auth` base64url 16 byte. `ten_may` ≤ 40 ký tự (tuỳ chọn). `cho_phep` tuỳ chọn — gửi thì `{ don_san_sang: true | false }`
  (false = máy này không nhận tin đơn sẵn sàng); không gửi = nhận. Sai bất kỳ → 400 `YEU_CAU_KHONG_HOP_LE`.
- Gửi lại CÙNG `token` / `endpoint` = CẬP NHẬT (cùng `id`, không tạo trùng); máy đó đang thuộc khách khác (đổi tài khoản trên cùng máy) → chuyển sang khách
  đang đăng nhập. Tối đa 10 máy / khách — thêm máy thứ 11 thì máy dùng cũ nhất bị gỡ (không lỗi; máy vừa gửi không bao giờ bị gỡ). App gọi lại mỗi lần mở
  (APNs / trình duyệt có thể đổi token). Khách luôn lấy từ token — `khach_id` / `sdt` trong thân bị bỏ qua.
- `DELETE /thiet-bi/:id` — App gọi khi Đăng xuất. POS tự gỡ máy khi APNs báo 410 / `BadDeviceToken` / `Unregistered`, hoặc Web Push báo 404 / 410.
  Khách xoá tài khoản (`POST /toi/xoa-tai-khoan`): POS tự xoá MỌI máy của khách — App không cần (và không thể: token đã hết hạn) gọi `DELETE` sau đó (v46).
- **Tin gửi:** quầy bấm "Xong" một đơn App NHẬN TẠI QUÁN → MỘT tin / đơn (bấm lại, hai máy cùng bấm: vẫn một) tới mọi máy `cho_phep` của đúng khách đó;
  đơn giao, đơn quầy: không gửi. APNs: `{ aps: { alert: { title, body }, sound: "default" }, loai: "don_san_sang", ma_don }`. Web Push (JSON, mã hoá aes128gcm):
  `{ tieu_de, noi_dung, loai: "don_san_sang", ma_don }`. `ma_don` = `ma_don` của `POST /don` (App chạm tin → mở Theo dõi đơn `ma_don`). Câu do POS soạn (chủ
  quán sửa được; mặc định "Đơn đã sẵn sàng" / "Đơn <số hoá đơn> đã xong, mời bạn đến quầy nhận"). Gửi chạy nền sau khi quầy đã xong — có thể tới chậm vài giây;
  Web Push giữ tin tối đa 1 giờ khi máy tắt.

### Ghi chú v37 — nhu cầu tuỳ chỉnh + nhãn "Mới" (`/menu`, NHU-CAU-1, chủ quán 06.12 · thư App KH 06.12 mục 2; chat bàn 47 ghép sau GIOI-THIEU-1 v36 → v37)
- **Danh sách nhu cầu là DỮ LIỆU** chủ quán sửa ở Cài đặt quán › Nhu cầu món (thêm, đổi tên, đổi ảnh, ẩn, xoá, đổi thứ tự). `GET /menu` thêm cấp ngoài
  `nhu_cau_ds[] { id, ten, anh, icon, thu_tu }`: CHỈ nhu cầu đang hiện, đã xếp theo `thu_tu` (tăng dần). `id` = mã chữ cố định (vd `ngu_ngon`, mã mới dạng
  `nc_<8 ký tự hex>`) — đổi tên / ảnh KHÔNG đổi `id`. `ten` ≤ 24 ký tự. Không còn nhu cầu nào hiện → `[]` (App ẩn khối).
- `icon` ∈ `moon` · `blossom` · `flame` · `sun` · `swirl` · `drop` · `leaf` · `heart` · `tea` (luôn có). `anh` = đường dẫn ảnh riêng hoặc `null`; có `anh` thì App vẽ
  ảnh (ưu tiên hơn `icon`). Ảnh vuông, máy quầy thu về cạnh ≤ 320 px (ảnh gốc nhỏ hơn giữ nguyên cỡ, không phóng — có thể dưới 192 px), máy chủ chỉ nhận JPEG / PNG / WebP thật ≤ 23 KB; đọc KHÔNG cần token, cùng luật ảnh món
  (Ghi chú v21): đường dẫn mang phiên bản, `Cache-Control: public, max-age=31536000, immutable`, đổi / xoá ảnh → đường cũ 404 `ANH_KHONG_CO`. Mã icon lạ → App vẽ hình mặc định.
- `data[].nhu_cau[]` = các `id` đang hiện (mã nhu cầu bị ẩn / đã xoá không ra). Gieo sẵn 6 nhu cầu cũ ĐÚNG mã cũ (ngu_ngon→moon · dep_da→blossom ·
  am_bung→flame · tinh_tao→sun · bo_khi→swirl · giai_nhiet→drop) → App bản cũ vẫn chạy.
- `data[].moi` (bool): món tạo trong N ngày gần nhất (Cài đặt quán, mặc định 7, 0 = tắt mọi nhãn). Không cửa mới dưới `/api/kh`, không mã lỗi mới,
  không xoá / đổi tên trường — App v36 chạy nguyên.

### Ghi chú v36 — Giới thiệu bạn bè (GIOI-THIEU-1, chủ quán 10.11; chat bàn 46 duyệt 05.12; chat bàn 47 ghép sau QUA-TANG-1 v35 → v36)
- `POST /dang-nhap/xac-minh` nhận thêm `ma_gioi_thieu?` (chuỗi ≤ 16 ký tự, không phân biệt hoa / thường, khoảng trắng hai đầu bỏ qua). Chỉ có tác dụng khi
  đây là đăng ký App LẦN ĐẦU của khách mới thật (hồ sơ tạo mới + SĐT chưa từng mua) và quán đang bật giới thiệu: khách nhận MỘT voucher theo mẫu quán chọn
  (vào `GET /voucher`, `nguon` = `gioi_thieu`). Mã sai / của chính mình / khách cũ / quán tắt → **bỏ qua, KHÔNG báo lỗi** (chống dò mã) — đăng ký vẫn thành
  công như không gửi mã. Không mã lỗi mới.
- `GET /toi` thêm `khach.gioi_thieu`: `{ ma, da_moi, da_thuong_thang, tran_thang, bat }` — `ma` mã riêng của khách để chia sẻ (chuỗi 8 ký tự IN HOA; `null` khi
  `bat` false), `da_moi` số người đã đăng ký bằng mã này, `da_thuong_thang` số lần khách được thưởng trong tháng này (giờ VN), `tran_thang` số lần thưởng tối đa
  mỗi tháng, `bat` false → App ẩn mục giới thiệu. Người giới thiệu được thưởng (voucher, `nguon` = `gioi_thieu`) khi đơn ĐẦU có tiền thật của bạn hoàn tất —
  máy chủ tự làm, App không gọi gì.

### Ghi chú v35 — gift card: mua tặng, nhập mã vào tài khoản (QUA-TANG-1, chủ quán 05.12 Q1–Q8)
- **Mua = MỘT dòng của đơn App** `{ loai: "gift", ma_menh_gia, so_luong? }` trong `mon[]` của `POST /gio/bao-gia` / `POST /don`; `ma_menh_gia` = `ma` của
  `GET /gift-card` (số nguyên ≥ 1), `so_luong` bỏ (= 1) hoặc 1–10; khoá lạ / sai dạng → 400 `YEU_CAU_KHONG_HOP_LE`. Đi đúng đường bán gift card ở quầy.
- **Đơn riêng, chỉ tiền thật** (như nạp — Ghi chú v17): thêm món / thẻ / nạp / dòng gift thứ hai → 400 `GIFT_KHONG_GOP`; mệnh giá không có / đang tắt →
  400 `GIFT_KHONG_BAN`; `cach_tra` `vi` / `vi_qr` → 400 `GIFT_TRA_TIEN_THAT` (chỉ `qr`); mã giảm / voucher không áp; đơn gift KHÔNG tích điểm, không mã bill.
  Thẻ khuyến mãi (`vao_tk` > `khach_tra`): mỗi khách mua tối đa N thẻ / tháng (Cài đặt POS, chưa cài = 0) → vượt 400 `GIFT_KM_HET_LUOT` (báo ngay ở báo giá).
- **Báo giá:** dòng gift trong `dong[]` = `{ loai: "gift", ma_menh_gia, ma: null, so_luong, don_gia, thanh_tien }`; `giam[]` rỗng; `tong` = Σ "khách trả".
- **Tiền về** → POS sinh mã (12 ký tự, hiện dạng `XXXX-XXXX-XXXX`), mã thuộc NGƯỜI MUA tới khi có người nhập; tiền KHÔNG vào ví người mua. Tiền QR về sau khi
  đơn hết hạn: đơn chỉ-gift được tự chốt như đơn chỉ-nạp. `GET /don/:ma` dòng gift có `loai: "gift"`.
- **`GET /gift-card/da-mua`:** `ma_the` đầy đủ khi `trang_thai` = `chua_nhap`; che giữa (`ABCD-****-WXYZ`) khi `da_nhap` / `het_han` / `da_huy`; `menh_gia` = số vào
  tài khoản người nhận; `het_han_nhap` = hạn nhận mã (giờ VN — mặc định mua + 12 tháng; ĐÚNG mốc là đã hết). Mới nhất trước.
- **`POST /gift-card/nhap`:** cộng `vao_tk` vào tài khoản CHÍNH khách (phần hơn "khách trả" của thẻ khuyến mãi vào ngăn thưởng, như thưởng nạp); mỗi mã nhập MỘT lần.
  Lỗi: 403 `CHUA_DONG_Y` (v50) · 404 `GIFT_KHONG_CO` · 409 `GIFT_DA_NHAP` · 409 `GIFT_DA_HUY` · 400 `GIFT_HET_HAN` · 429 `QUA_NHIEU_LAN` (5 lần sai / SĐT + IP, 20 lần sai / IP, khoá 15 phút).
  **Nhập lại** mã CHÍNH khách đã nhập (bấm lại, mạng chập) → 200 `{ success, vao_tk, so_du_vi, da_nhap_truoc: true }`, tài khoản KHÔNG cộng lần hai, không tính là lần
  sai; lần nhập đầu `da_nhap_truoc: false`. Mã người KHÁC đã nhập → 409 `GIFT_DA_NHAP`. QR trên phiếu in là link `https://tuquyduong.com/nhanqua?ma=<mã>` — gửi
  nguyên link hay mã trần đều nhận (máy chủ lấy phần `ma`).
- **`GET /vi`:** dòng nhập mã có `loai: "gift_card"`, `ghi_chu` "Nhập gift card", `ma_don` null, `so_tien` +.
- **Mã mới:** `GIFT_KHONG_GOP` · `GIFT_KHONG_BAN` · `GIFT_TRA_TIEN_THAT` · `GIFT_KM_HET_LUOT` (400) · `GIFT_KHONG_CO` 404 · `GIFT_DA_NHAP` 409 ·
  `GIFT_DA_HUY` 409 · `GIFT_HET_HAN` 400.

### Ghi chú v29 — mời đánh giá Google Maps (DANH-GIA-1, chủ quán 28.10 · 03.12; MẶC ĐỊNH TẮT — App làm ở việc KH-GOOGLE-1, khi chủ quán bật)
- Công tắc, link Google, "mời sau N giờ" (mặc định 2), "mỗi khách tối đa 1 lần / N ngày" (mặc định 90) và câu mời do chủ quán cài ở POS (Quản lý › Đánh giá Google). App KHÔNG có cài đặt nào, KHÔNG đọc / trả lời đánh giá Google, KHÔNG tặng quà / điểm / voucher đổi đánh giá.
- `GET /danh-gia` (token) → `moi`: `null` (đang TẮT · khách chưa có lời mời · đã bấm "đã đánh giá" · hết hạn · đơn đã huỷ / hoàn) hoặc `{ link, cau_moi, moi_luc, het_han, da_mo }`:
  `link` = link "Xin đánh giá" của Google (chỉ https://g.page/… hoặc https://search.google.com/local/writereview… — POS đã kiểm), `cau_moi` = chữ quán soạn (App hiện nguyên văn),
  `moi_luc` / `het_han` = giờ VN (`moi_luc` + N ngày), `da_mo` = khách đã bấm mở link. Lời mời tạo khi App đọc cửa này lần đầu sau khi đơn hoàn tất của khách quá N giờ.
- `POST /danh-gia/mo` (token) → `{ link }` — App gọi khi khách bấm "Đánh giá trên Google", rồi mở `link` (tab ngoài). Chỉ ghi giờ lần ĐẦU. Thẻ VẪN CÒN sau khi mở (Google không báo khách đã đánh giá).
- `POST /danh-gia/da-danh-gia` (token) → `{}` — khách tự bấm "Tôi đã đánh giá": thẻ biến mất, quán không mời lại.
- Đang TẮT hoặc khách không có lời mời còn hiệu lực: hai cửa POST → 404 `KHONG_TIM_THAY` (không mã lỗi mới); `GET` luôn 200 với `moi: null` — App KHÔNG vẽ gì (cả chỗ trống). Không cửa nào nhận SĐT / mã lời mời: dữ liệu của khách khác không có đường chạm tới.
- Không gửi thông báo đẩy ở bản này (THONG-BAO-1 chưa gộp); khi gộp, POS nhờ App gửi — bàn riêng. Không xoá / đổi tên trường cũ — App v26 chạy nguyên.

### Ghi chú v30 — email, giới tính, thông tin xuất hoá đơn (HO-SO-2, chủ quán 03.12 "1a 2a" + 17:50)
- Mọi `khach` (xác minh, mật khẩu, `GET /toi`, `PUT /toi`) thêm `email` (chuỗi chữ thường | `null`) và `gioi_tinh` (`nu` · `nam` · `khac` · `khong_noi` | `null`).
- `PUT /toi` nhận thêm `email` (rỗng / `null` = xoá; sai dạng hoặc > 120 ký tự → 400 `EMAIL_SAI`), `gioi_tinh` (`null` = bỏ; giá trị khác 4 mã → 400 `GIOI_TINH_SAI`).
  Như các trường cũ: mọi kiểm chạy TRƯỚC khi ghi — một trường sai thì không trường nào được sửa.
- **Thông tin xuất hoá đơn — làm sẵn nhưng ẨN.** Quán có công tắc "Hiện thông tin xuất hoá đơn" (mặc định TẮT, chỉ chủ quán bật).
  - TẮT: `GET /toi` KHÔNG có khoá `hoa_don` → App ẩn ô; `PUT /toi` có khoá `hoa_don` → 400 `HOA_DON_DANG_TAT`, không ghi gì.
  - BẬT: `GET /toi` có `hoa_don { ten_don_vi, ma_so_thue, dia_chi, email_nhan } | null`; `PUT /toi` `hoa_don` = đối tượng đủ `ten_don_vi` (≤ 200), `ma_so_thue`
    (10 số hoặc `0123456789-001`), `dia_chi` (≤ 300), `email_nhan?` → lưu; `null` → xoá; sai → 400 `HOA_DON_SAI`. Trả `khach` có `hoa_don`.
  - App dựa vào CÓ / KHÔNG có khoá `hoa_don` để hiện ô — không cần đọc cài đặt riêng.
- Quầy xem + sửa cùng ba ô (cùng hàm kiểm) — khách sửa ở App thì quầy thấy ngay và ngược lại.
- Không xoá / đổi tên trường, không cửa mới — App v26 chạy nguyên (bỏ qua trường lạ).

### Ghi chú v31 — đổi điểm lấy quà (DOI-DIEM-1, chủ quán 03.12)
- **Kho quà** (`GET /qua`): quà đang bật, rẻ trước (quán tạm dừng đổi quà thì `data` rỗng — v57). `diem` = điểm hiện có (như `GET /diem` `points`). Mỗi dòng: `loai` `voucher` (đổi được trên App) hoặc
  `hien_vat` (quà cầm tay — chỉ đổi ở quầy: `doi_o: "quay"`, App hiện "Đổi tại quầy", không nút đổi); `du_diem` true = đủ điểm (App làm mờ quà chưa đủ);
  `con` = số quà hiện vật còn (`null` với voucher — không đếm; hiện vật hết thì không có trong danh sách); `mo_ta` = câu mô tả voucher do máy chủ dựng
  (`null` với hiện vật).
- **Đổi** (`POST /qua/:id/doi`): App đổi voucher KHÔNG cần PIN (chủ quán 03.12 15:57). Máy chủ trừ điểm + phát voucher vào ví (`GET /voucher`, `nguon: "doi_diem"`)
  trong MỘT giao dịch. Gửi `ma_bam` (chuỗi ngẫu nhiên App tạo MỘT lần cho mỗi lần bấm, ≤ 100 ký tự): gửi lại cùng `ma_bam` → 409 `DA_DOI_ROI` (không trừ điểm
  lần hai) — App coi như đã đổi, tải lại "Quà đã đổi". `phone` / `sdt` trong thân bị bỏ qua (luôn là khách của token). Lỗi: `QUA_KHONG_CO` 404 (không có / đã tắt) ·
  `QUA_DOI_O_QUAY` 403 "Quà này đổi tại quầy" (quà hiện vật) · `KHONG_DU_DIEM` 400 · `DA_DOI_ROI` 409 · `CHUA_DONG_Y` 403 (v50) · `DOI_QUA_TAT` 403 (v57 — quán tạm dừng đổi quà). `HET_QUA` 409 (quà hiện vật vừa hết) chỉ trả ở quầy.
- **Quà đã đổi** (`GET /qua-da-doi`): mới trước. `trang_thai`: hiện vật `cho_nhan` (chưa lấy — mời khách đọc `ma` ở quầy) / `da_nhan`; voucher `chua_dung` / `da_dung`;
  cả hai `hoan_diem` = quá `het_han` mà chưa dùng / chưa nhận → máy chủ đã HOÀN điểm (một dòng `type: "hoan_qua"` — số điểm dương, `reason` "Hoàn điểm quà
  quá hạn: <tên>" — trong `GET /diem` `history`; loại dòng MỚI ở v31). Voucher đã hoàn: `GET /voucher?all=1` hiện `expired`, gõ lại mã → `VOUCHER_HET_HAN`. `het_han` = ngày cuối
  còn dùng / nhận được (`YYYY-MM-DD`). Hết hạn được xét mỗi lần đọc điểm / quà — không cần App làm gì.

### Ghi chú v32 — Quà chào mừng trong tài khoản (VI-QUA-1, hẹn QUA-1 của v7; chủ quán 01–02.11 + 03.12)
- Quà chào mừng = tiền quán tặng vào tài khoản MỘT lần khi khách mới thật đăng ký App lần đầu (SĐT chưa từng mua; mỗi SĐT một lần, kể cả xoá tài
  khoản rồi đăng ký lại). Chủ quán bật / tắt, đặt số tiền + số ngày trong Cài đặt POS; mặc định TẮT. App không gọi cửa nào để nhận — POS tự cộng lúc
  `POST /dang-nhap/xac-minh` tạo hồ sơ mới.
- `GET /toi` thêm `khach.qua_chao_mung`: `{ so_tien, het_han }` (số nguyên đồng; `het_han` giờ VN `YYYY-MM-DDTHH:mm:ss`) khi quà CÒN HẠN và còn tiền;
  hết hạn / dùng hết / chưa từng có → `null`. Đúng mốc `het_han` là đã hết. Đếm ngược theo `bay_gio` của `/gio-hoat-dong`, không theo đồng hồ điện thoại.
- `so_du_vi` (`/toi`) = tiền nạp + thưởng nạp + quà chào mừng CÒN HẠN − phần đang giữ cho phiên thanh toán chưa xong. Quà hết hạn tự bớt khi đọc.
  App hiện ô "Số dư ví" = `so_du_vi`, dưới là dòng nhỏ "Trong đó Quà chào mừng … — còn …" khi `qua_chao_mung` khác `null` (chủ quán 02.11).
  KHÔNG có trường `so_du_nap`.
- Trả bằng tài khoản (`cach_tra` `vi` / `vi_qr`): POS trừ quà chào mừng TRƯỚC, rồi tới thưởng + tiền nạp như cũ. Phần trả bằng quà KHÔNG tích điểm.
  Thẻ hội viên và nạp vẫn KHÔNG trả bằng tài khoản như cũ (400 `THE_KHONG_TRA_VI` / `NAP_CHI_TIEN_MAT_QR`). Gói trả trước (khi mở lại) trả bằng
  tài khoản chỉ dùng tiền nạp + thưởng, không dùng quà — thiếu thì 400 `SO_DU_KHONG_DU` như cũ.
  Huỷ / hoàn đơn: phần quà trả lại tài khoản nếu quà còn hạn (hết hạn thì mất ngay, hiện thành dòng `qua_het_han`).
- `GET /vi` thêm `qua_chao_mung` (cùng giá trị `/toi`) ở cấp ngoài; `loai` thêm `qua_chao_mung` (ghi_chu "Quà chào mừng", `so_tien` +) và
  `qua_het_han` (ghi_chu "Quà chào mừng hết hạn", `so_tien` −). `thuong` của hai dòng này = 0.
- Không cửa mới, không mã lỗi mới, không xoá / đổi tên trường — App v23–v26 chạy nguyên (bỏ qua trường lạ, `loai` lạ hiện nguyên `ghi_chu`).
### Ghi chú v34 — phần trả bằng Quà chào mừng ở báo giá và đơn (VI-QUA-2, thư App 04.12 mục 1.1 — bản hẹn 03.12 mục 2)
- `POST /gio/bao-gia` thêm `qua_chao_mung_dung_duoc` (số nguyên đồng): phần quà chào mừng SẼ trừ NẾU khách trả bằng tài khoản (`cach_tra` `vi` / `vi_qr`)
  = nhỏ hơn của (quà còn hạn) và (phần tài khoản sẽ giữ = nhỏ hơn của số dư khả dụng và `tong`). POS tính bằng CÙNG hàm trừ quà lúc chốt đơn. 0 khi:
  không có quà còn hạn; giỏ có thẻ hoặc nạp (cả giỏ trộn món + thẻ / nạp); tài khoản đang giữ hết cho phiên khác. Ví không đủ trả cả đơn → số là phần
  quà `vi_qr` sẽ giữ (`vi` sẽ báo `SO_DU_KHONG_DU` như cũ). Báo giá không giữ chỗ, không ghi gì. Thân lỗi `GIA_DA_DOI` (`bao_gia`) cũng có trường này.
- Là ẢNH CHỤP lúc báo giá: `vi_qr` trừ lúc tiền QR về (trong hạn phiên) — quà hết hạn hoặc phiên khác chốt trước thì số trừ thật nhỏ hơn. Số đã trừ
  thật đọc ở `tra_qua_chao_mung` của đơn.
- `POST /don` (thành công, cả khi `trung: true`) và `GET /don/:ma` thêm `tra_qua_chao_mung` (số nguyên đồng) = phần đơn đã trả bằng quà. 0 khi không
  dùng quà, và khi đơn App chưa có đơn thật (`vi_qr` / `qr` đang chờ — đọc lại `GET /don/:ma` sau khi trả). Đơn huỷ / hoàn: GIỮ số đã trừ lúc trả
  (App hiện kèm `tien_trinh` `da_huy`; phần quà trả lại tài khoản theo "Ghi chú v32"). Đơn quầy (xem theo mã bill) có trừ tài khoản mẹ: số gồm cả quà
  của tài khoản mẹ. Không có ở `GET /don` (danh sách).
- Không cửa mới, không mã lỗi mới, không xoá / đổi tên trường — App v32 chạy nguyên (bỏ qua trường lạ).
### Ghi chú v26 — toạ độ ghim của báo phí giao (GIAO-TOA-DO-1, thư App 01.12 câu 2)
- `POST /giao/bao-phi` trả thêm `toa_do`: `{ lat, lng }` (số, độ thập phân) = ĐÚNG điểm Ahamove dùng tính `km` và cho tài xế tới khi gọi xe
  (cách gợi ý: toạ độ của gợi ý khách chọn; cách chữ: toạ độ Ahamove trả về khi báo phí). Dùng để App hiện "Xem chỗ ghim" (bản đồ) trước khi khách
  bấm "Đúng địa chỉ này" — ghim lệch / bị đẩy ra xa thì khách thấy bằng mắt.
- `toa_do` có thể `null` (Ahamove không trả toạ độ, thiếu một nửa, hoặc nằm ngoài khung Việt Nam) → App ẨN "Xem chỗ ghim", luồng còn lại như v25.
- App KHÔNG lưu `toa_do` và KHÔNG gửi lại cho POS — đơn dùng `ma_bao_phi`, máy chủ giữ toạ độ của báo phí đó. `km`, `phi`, `can_xac_nhan`, hạn báo phí
  không đổi.
### Ghi chú v25 — `co_pin` ở `GET /toi` + ảnh món 1000 × 1000 (ANH-MON-2, chủ quán 29.11 · 30.11)
- `GET /toi` thêm `khach.co_pin` (true / false): khách ĐÃ đặt PIN hay chưa — App dùng để bắt đặt PIN sau lần nạp đầu. Quán / App không xem được PIN (POS chỉ giữ băm; câu trả
  KHÔNG chứa `pin_code`). Đặt PIN → `true`; quầy xoá PIN → `false`. PIN lưu kiểu cũ (không băm) tính là chưa đặt → `false`. Chỉ `GET /toi` có trường này;
  `xac-minh` / `PUT /toi` không đổi. App cũ bỏ qua trường lạ được.
- Ảnh món (`anh` trong `/menu`): quầy thu về tối đa **1000 × 1000** (trước 400 × 400) và máy chủ nhận tới **200 KB** (trước 120 KB). Không đổi `anh` (vẫn đường dẫn tương đối hoặc `null`),
  không đổi đường dẫn có phiên bản, cache, kiểu ảnh nhận. Ảnh tải trước đó (400 × 400) vẫn dùng được; quầy không tự tải lại ảnh cũ. Xem "Ghi chú v21".

### Ghi chú v22 — đăng nhập bằng mật khẩu, giữ đăng nhập 90 ngày, quên PIN (MATKHAU-1, chủ quán 11.11 · 29.11)
- **Màn đăng nhập MỘT kiểu cho mọi SĐT:** ô SĐT + ô mật khẩu + nút "Đăng nhập bằng mã". POS KHÔNG cho biết SĐT có tài khoản / có mật khẩu hay không:
  SĐT chưa là khách, khách chưa đặt mật khẩu, sai mật khẩu, để trống → CÙNG 400 `MAT_KHAU_SAI` (cùng lời). SĐT sai dạng → `SDT_KHONG_HOP_LE`.
  Sai 5 lần / SĐT (hoặc 20 lần / IP) trong 15 phút gần nhất → 429 `QUA_NHIEU_LAN` (kể cả gõ đúng) — khách vẫn "Đăng nhập bằng mã" được.
- **`PUT /mat-khau`:** luật — ≥ 6 ký tự, ≤ 72 byte, không toàn một ký tự lặp → `MAT_KHAU_YEU`; trùng SĐT (cả dạng bỏ số 0, `84…`, `+84…`) →
  `MAT_KHAU_TRUNG_SDT`. Chưa có mật khẩu → đặt, không cần gì thêm. ĐÃ có → cần `mat_khau_cu` đúng (thiếu → `CAN_MAT_KHAU_CU`; sai → `MAT_KHAU_SAI`,
  tính vào 5 lần sai), HOẶC token do `POST /dang-nhap/xac-minh` cấp trong 10 phút gần nhất (QUÊN mật khẩu: đăng nhập bằng mã → đặt mật khẩu mới ngay).
  Thành công (cả lần đầu) → `token` MỚI; MỌI token cũ của khách (mọi máy) → 401 — App thay token mới ngay, các máy khác đăng nhập lại.
- **`PUT /pin`:** chưa có PIN → đặt như cũ. ĐÃ có PIN → cần `pin_cu` đúng (sai → `PIN_SAI`; sai 5 lần → 423 `PIN_DANG_KHOA` 15 phút — cùng đếm với PIN
  lúc trả tiền) HOẶC vừa đăng nhập bằng mã trong 10 phút (QUÊN PIN). Thiếu cả hai → `CAN_PIN_CU`. PIN mới sai dạng → `PIN_KHONG_HOP_LE` (không tốn lượt).
- **Hạn đăng nhập 90 ngày** (`xac-minh`, `dang-nhap/mat-khau`, `gia-han`, `PUT /mat-khau`). Token cấp trước v22 (30 ngày) vẫn chạy tới hạn của nó.
  Token của `gia-han` / `dang-nhap/mat-khau` / `PUT /mat-khau` KHÔNG mang quyền "vừa xác minh mã".
- **Quầy xoá mật khẩu** (khách quên, chủ quán / quản lý bấm): mọi token cũ → 401; `co_mat_khau` → `false`; khách đăng nhập bằng mã rồi đặt lại.
- `GET /toi` thêm `co_mat_khau` (true / false) — App dùng để hiện "Đặt mật khẩu" hay "Đổi mật khẩu". Quán không xem được mật khẩu (POS chỉ giữ băm).

### Ghi chú v23 — giao tận nơi bằng Ahamove (KH-MUA-2, chủ quán 27.10 · 02.11 · 04–06.11 · 29.11)
- **Luồng:** `GET /giao/cai-dat` (`mo` false → ẩn "Giao tận nơi"; `dang_nhan` false → "ngoài giờ nhận giao `gio_nhan`") → khách gõ địa chỉ:
  `goi_y` true → `GET /giao/dia-chi?q=` rồi gửi `ma_goi_y` của dòng khách chọn; `goi_y` false → gửi `dia_chi` chữ (`can_xac_nhan` true: App hiện
  `dia_chi_ahamove` — địa chỉ Ahamove hiểu, có thể `null` — để khách xem lại) → `POST /giao/bao-phi` → báo giá / đặt đơn với
  `cach_nhan: "giao"`, `giao { ma_bao_phi, ten, sdt, ghi_chu? }` (người nhận: `ten` 1–100 ký tự, `sdt` 0 + 8–10 số; `ghi_chu` ≤ 300 cho tài xế).
- **Trước khi đặt App PHẢI hiện `chu_khong_hoan`** (chủ quán 02.11: giao thất bại do người nhận → không hoàn; câu chủ quán sửa được ở Cài đặt).
- **Tiền:** phí giao do MÁY CHỦ lấy từ báo phí — số phí App gửi (bất kỳ trường nào) bị bỏ qua. Báo giá: `phi_giao` = phí gốc; voucher ship (v15)
  nằm ở `giam[]` `voucher_ship`; mã giảm / hạng / giờ vàng chỉ giảm tiền món. `tong` = `tam_tinh` − Σ `giam` + `phi_giao` như mọi đơn.
  **v33 — mã giảm phí Ahamove:** khi quán bật kho mã và đơn giao có tiền món ≥ ngưỡng, `giam[]` thêm MỘT dòng `{ loai: "ma_ahamove", so_tien }` (KHÔNG kèm mã — mã là
  bí mật thương mại) đứng TRƯỚC `voucher_ship`; `phi_giao` vẫn là phí GỐC. Công tắc "Quán giữ" (khách trả đủ phí) → không có dòng này. `POST /giao/bao-phi` thêm
  `giam_ma_ahamove` (số nguyên đồng | `null`) = số giảm NẾU đơn đủ ngưỡng (báo phí chưa biết giỏ — số thật của đơn là dòng `ma_ahamove` ở báo giá). Hết lượt mã
  giữa chừng → 409 `MA_AHA_DA_HET` (tính phí giao lại).
  KHÔNG thu hộ: đơn giao chỉ trả trước bằng `qr` / `vi` / `vi_qr` (không có "trả khi nhận").
- **Báo phí** (`ma_bao_phi`): của CHÍNH khách token, hết hạn sau 30 phút (`het_han`), dùng cho MỘT đơn. Báo phí của khách khác / của quầy / mã sai → 400
  `BAO_PHI_KHONG_HOP_LE`; quá hạn → `BAO_PHI_HET_HAN`; đã dùng (kể cả cho một đơn chưa trả rồi hết hạn) → `BAO_PHI_DA_DUNG` — cả ba: App gọi
  `POST /giao/bao-phi` lại rồi báo giá lại. Đặt lại một đơn giao (khoá gửi mới) cần báo phí mới — trừ lưới v5: gửi lại CÙNG giỏ (cùng báo phí)
  trong 10 giây khi đơn trước còn `cho_tra` → trả đơn trước `trung: true` như mọi đơn.
- **Trần lượt:** `dia-chi` ≤ 60 lần / phút mỗi khách và ≤ 300 / phút mỗi IP; `bao-phi` ≤ 20 lần / giờ mỗi khách và ≤ 60 / giờ mỗi IP — vượt →
  429 `QUA_NHIEU_LAN` (App chỉ gọi `dia-chi` khi khách ngừng gõ ~0,4 s, chỉ gọi `bao-phi` khi khách bấm "Tính phí").
- **Lỗi báo phí** (cùng quầy): `AHAMOVE_CHUA_CAI` 503 · `NGOAI_GIO_GIAO` 400 · `CHUA_CAI_DIEM_LAY` 409 · `DIA_CHI_PHAI_CHON_GOI_Y` 400 ·
  `GOI_Y_KHONG_CO` 400 · `DIA_CHI_TRONG` 400 · `QUA_KHOANG_CACH` 400 (quá `km_toi_da`) · `AHAMOVE_PHI_0` 502 (bấm Tính phí lại) · `AHAMOVE_LOI` 502 ·
  `AHAMOVE_KHOA_SAI` 502 (v28 — khoá Ahamove của quán sai / hết hạn: lỗi phía quán, khách bấm lại không được; App hiện nguyên `error`).
  Đặt đơn thêm: `GIAO_THIEU_NGUOI_NHAN` 400. `CHUA_GIAO` không còn trả (từ v23).
- **Theo dõi** — `giao` trong `/don`, `/don/:ma`: `null` (đơn nhận tại quán) hoặc `{ trang_thai, dia_chi, phi, tai_xe, cap_nhat_luc }`.
  `phi` = phí giao khách trả (sau voucher ship). `tai_xe` = `{ ten, sdt, bien_so }` từ lúc có tài xế, trước đó `null`. `cap_nhat_luc` = giờ VN bước
  mới nhất. `trang_thai`: `cho_tra` (chưa trả) · `cho_quan_nhan` (đã trả, quán chưa nhận) · `dang_pha` · `tim_tai_xe` · `co_tai_xe` (tài xế đang
  tới quán) · `dang_giao` · `da_giao` · `giao_loi` (giao không thành công — xem `chu_khong_hoan`; quán liên hệ) · `da_huy`. Không có toạ độ, phí
  thật Ahamove, chênh lệch. `tien_trinh` (v5) vẫn như cũ; đơn giao App đọc `giao.trang_thai` để vẽ các bước. `cach_nhan` của đơn giao chưa trả = `giao`.
- **Huỷ:** đơn giao chưa trả — `POST /don/:ma/huy` như mọi đơn; đã trả — chỉ quán huỷ (khách gọi quán, `DA_TRA_GOI_QUAN`); quán huỷ thì hoàn
  TOÀN BỘ (món + phí giao) vào tài khoản khách (v14).

### Ghi chú v20 — topping + ghi chú nhanh theo từng món (TOPPING-1, chủ quán 22.10 · 24.10 · 17.11 · 26.11)
- **`GET /menu`:** mỗi món thêm `ghi_chu_nhanh[]` (chữ, theo thứ tự quán cài — nút chọn nhanh; khách vẫn gõ tự do ở `ghi_chu`) và `topping[] { ma, ten,
  gia, gia_hang[] { hang_id, gia }, con_hang }` = ĐÚNG danh sách quán cài cho món đó (rỗng = món không có topping). `gia` = giá thêm MỘT phần vào ly;
  `con_hang: false` → hiện mờ, không chọn được. Cấp ngoài: `topping_toi_da_phan` (theo Cài đặt POS, chưa đặt = 10, trần 20; luôn là số nguyên, không bao giờ `null`) — mỗi topping tối đa bấy nhiêu phần một ly.
  Topping CÓ giá bán riêng còn hiện như một món: `nhom: "topping"`, `gia` = giá bán riêng, `topping: []`, `ghi_chu_nhanh: []`; đặt như món thường.
  Topping không bán riêng KHÔNG hiện như món.
- **`POST /gio/bao-gia`, `POST /don`:** dòng món nhận thêm `topping?: [{ ma, so_phan }]` (`ma` = `topping[].ma` của món đó; `so_phan` nguyên 1…
  `topping_toi_da_phan`; mỗi topping một lần; ≤ 10 phần tử; khoá lạ → 400 `YEU_CAU_KHONG_HOP_LE`). Máy chủ tự tra giá (không gửi giá). Báo giá:
  dòng món có topping thêm `topping[] { ma, ten, so_phan, don_gia, thanh_tien }` theo thứ tự gửi; `thanh_tien` của dòng món GIỮ nghĩa cũ (chỉ ly);
  `tam_tinh` = Σ dòng + Σ topping. Giảm hạng, mã, voucher (tiền và %), Giờ vàng áp topping đúng như món ở quầy (Giờ vàng chỉ khi chính topping nằm trong
  danh sách); voucher theo nhóm giảm cả topping của ly thuộc nhóm. Lỗi mới: `TOPPING_KHONG_CHO_MON` (topping không thuộc món), `TOPPING_SO_PHAN`
  (số phần ngoài 1…`topping_toi_da_phan` đang áp — lời lỗi ghi đúng số đó — hoặc lặp), `TOPPING_KHONG_BAN_RIENG` (đặt riêng topping không bán riêng — thường đã chặn ở `MON_KHONG_BAN` vì không có trên `/menu`).
  Topping hết / không đủ cho cả giỏ (cùng topping ở nhiều ly cộng lại) → `HET_HANG` kèm `ma` của topping.
- **Xem đơn** (`GET /don/:ma`): dòng món có topping thêm `topping[] { ma, ten, so_phan, don_gia, thanh_tien }` (`don_gia` giá gốc một phần ở mọi trạng thái — v67);
  `so_mon` chỉ đếm ly (không đếm topping).
- App bản cũ không gửi `topping` → đặt như trước; không xoá / đổi tên trường cũ.

### Ghi chú v17 — khách tự nạp tiền trên App + thẻ / nạp chỉ trả tiền thật + lịch sử tài khoản (KH-NAP-1, chủ quán 02.11 · 09.11 · 10.11 · 14.11 · 15.11)
- **Nạp = MỘT dòng của đơn App** (không có cửa `/nap` riêng — thay mục NAP-2 của "Đã hẹn"): `{ loai: "nap", ma_goi, so_luong? }` trong `mon[]` của
  `POST /gio/bao-gia` / `POST /don`; `ma_goi` = `ma` của `GET /goi-nap` (số nguyên ≥ 1), `so_luong` bỏ hoặc 1; khoá lạ → 400 `YEU_CAU_KHONG_HOP_LE`. Nạp đi
  ĐÚNG đường nạp của quầy: giá = "khách trả" máy chủ tra; tiền đã về → số dư tăng "vào tài khoản" (phần hơn là thưởng nạp), 0 điểm, không mã bill.
  App dùng lại màn Thanh toán / Theo dõi đơn như đơn đồ uống / thẻ (`khoa_gui`, `tong_da_xem`, QR, `GET /don/:ma`).
- **Đơn riêng, chỉ tiền thật:** đơn có dòng nạp chỉ có ĐÚNG một dòng nạp — thêm món / thẻ / dòng nạp thứ hai → 400 `NAP_KHONG_GOP`; gói không có / đang tắt →
  400 `GOI_NAP_KHONG_CO`; `cach_tra` `vi` / `vi_qr` → 400 `NAP_CHI_TIEN_MAT_QR` (chỉ `qr`). Thứ tự xét như đơn khác: giỏ nạp + đồ uống ngoài giờ ra
  `NGOAI_GIO` trước. Các 4xx kiểm giỏ trên = chưa tạo gì (theo "Luật 4xx" — kể cả các ngoại lệ của nó).
- **Mã / voucher:** giỏ nạp gửi kèm `ma_giam` / `vouchers` → báo giá 200, mã không tính, báo ở `ma_giam_loi` / `voucher_loi[]` mã `MA_KHONG_AP_MON_THUONG`
  (luật v15 cho dòng không giảm); đặt đơn tạo đơn nạp KHÔNG mã, không giữ voucher.
- **Báo giá:** dòng nạp trong `dong[]` = `{ loai: "nap", ma_goi, ma: null, so_luong: 1, don_gia, thanh_tien }`; `giam[]` rỗng; `tong` = "khách trả".
- **Giờ / tiến trình:** giỏ chỉ nạp đặt / báo giá MỌI giờ (như giỏ chỉ thẻ, Ghi chú v13); tiền về đủ → `tien_trinh: "xong"` ngay. Đơn nạp đang chờ chuyển
  khoản theo ĐÚNG luật đơn chờ đang có (giữ phiên, hết hạn, khách huỷ) — không luật riêng. Báo tiền trùng → một đơn, cộng một lần.
- **Tiền về muộn ĐỦ quyền lợi** (chủ quán 14.11, thay luật v13 "thẻ về muộn chỉ vào tài khoản"): đơn App CHỈ có dòng nạp hoặc CHỈ có dòng thẻ, tiền QR về
  ĐÚNG số sau khi QR hết hạn hoặc đơn đã huỷ → máy chủ tự chốt đơn y như tiền về đúng hạn (nạp: cộng đủ tiền nạp + thưởng; thẻ: lên hạng, hạn tính
  từ lúc chốt); `GET /don/:ma` thành `xong`. Không chốt được — từng nhánh: gói đã tắt / giá gói đổi / khách đã có hạng cao hơn → số tiền đã về vào tài khoản,
  `thong_bao_tien_ve` nêu lý do ("…không tạo được đơn vì gói nạp không còn bán…"); tiền về LỆCH số → vào tài khoản như v11 (câu báo chung, không lý do);
  hai cổng QR cùng báo cho một đơn → KHÔNG tự cộng, quán đối chiếu sao kê rồi cộng tay (v11). Cổng gửi lại đúng báo đã nhận → không ghi gì thêm.
  Đơn có đồ uống: không đổi.
- **Xem đơn:** `GET /don`, `GET /don/:ma` dòng nạp có `loai: "nap"`, `ten` = tên dòng hàng quầy ("💳 Nạp 100.000đ → vào tài khoản 105.000đ"), `ghi_chu`
  `null`, giống nhau trước và sau khi trả; `so_mon` đếm 1; `hoa_don[]` của đơn nạp App = đúng tờ đơn nạp in ở quầy cho cùng gói; `tra[]`, `kenh` như mọi
  đơn App. Đơn nạp đã trả không huỷ / hoàn (quầy cũng không — tiền nạp không hoàn); App huỷ được đơn nạp chưa trả.
- **Thẻ hạng chỉ trả tiền thật** (chủ quán 14.11 — "tránh gian lận vì nạp tiền được cộng tiền thưởng"): đơn có dòng thẻ (kể cả thẻ + đồ uống) với
  `cach_tra` `vi` / `vi_qr` → 400 `THE_KHONG_TRA_VI` ("Thẻ hội viên chỉ trả tiền mặt (ở quầy) hoặc chuyển khoản — không trừ số dư tài khoản"). Ở quầy
  cũng chặn như vậy (cả ví mẹ). Đơn thẻ đã trả bằng số dư TRƯỚC v17 giữ nguyên dữ liệu.
- **`GET /goi-nap`** (không token): `data[] { ma, ten, tra, vao }` — gói đang bật, thứ tự quầy; `ten` luôn là chuỗi không rỗng; `tra` ("khách trả"),
  `vao` ("vào tài khoản") là số nguyên đồng, `vao ≥ tra` (POS chặn lúc lưu gói); gói tắt không hiện.
- **`GET /vi`** (token): `?trang=N` (20 dòng / trang, mới trước) → `trang, con_nua, data[] { ngay, loai, so_tien, thuong, ma_don, ghi_chu }` — chỉ tài khoản
  của CHÍNH khách trong token, chỉ các dòng làm đổi số dư (mỗi dòng sổ ví một dòng). `loai`: `nap` (nạp gói ở quầy / App, nạp tay, tiền chuyển khoản của đơn
  App chưa tạo được) · `tra_don` (trả đơn; kể cả tài khoản của bạn trả hộ đơn người thân) · `hoan_don` (hoàn / đền) · `dieu_chinh` (quán điều chỉnh / trừ tay).
  `so_tien`, `thuong` có dấu (+ vào, − ra; `thuong` = phần thuộc thưởng nạp); `ngay` giờ VN. `ma_don` = mã mở được bằng `GET /don/:ma` của chính khách
  (mã đơn App hoặc mã bill); đơn của người khác (trả hộ) → `null`. `ghi_chu` = câu cố định POS dựng theo loại (không chứa ghi chú nhân viên). `qua_chao_mung` /
  `qua_het_han` thêm ở v32 (xem "Ghi chú v32"); `tien_le` thêm ở v59 (xem "Ghi chú v59").
- **Mã mới:** `THE_KHONG_TRA_VI` · `NAP_KHONG_GOP` · `NAP_CHI_TIEN_MAT_QR` · `GOI_NAP_KHONG_CO` (đều 400, cùng mã quầy).

### Ghi chú v16 — dải quảng cáo + banner Trang chủ (QC-APP-1, thư POS 09.11)
**`GET /quang-cao`** (không token): `bay_gio` = giờ VN của máy chủ (`YYYY-MM-DDTHH:mm:ss`); `data[]` xếp theo `uu_tien` tăng dần (nhỏ = trước), `[]` khi không có dòng.
Chủ quán gõ ở POS (Cài đặt → "Quảng cáo trên App"); App KHÔNG tự thêm chữ.
- `id`: số (dòng chủ quán gõ) hoặc chuỗi `"gio_vang"` (dòng tự động, xem dưới). `chu_dai`: chữ chạy trên dải, ≤ 32 ký tự nhìn thấy (emoji = 1), App cắt "…" nếu dài.
  `tieu_de` (≤ 40) · `phu` (≤ 80) · `chu_nut` (≤ 20): chữ banner Trang chủ, chuỗi rỗng `""` = quán không điền (App chỉ hiện banner khi có `tieu_de`).
- `dich` ∈ `"menu"` · `"mon"` · `"uudai"` · `"tracnghiem"` · `""` (không mở gì). `ma_mon` = `ma` của `/menu`, CHỈ khi `dich = "mon"`, còn lại `null`.
  Món đã tắt / hết giá / bị xoá lúc App đọc → máy chủ trả `dich: "menu"`, `ma_mon: null` (App không phải tự xử lý).
- `tu_gio` / `den_gio`: `HH:mm` (giờ VN, không vắt qua nửa đêm), cả hai `null` = cả ngày. Máy chủ chỉ lọc theo NGÀY hôm nay (dòng đang bật VÀ hợp ngày: hằng ngày,
  hoặc đúng thứ trong tuần, hoặc trong khoảng ngày gồm cả hai đầu); **App tự so khung giờ với `bay_gio`** (không dùng đồng hồ điện thoại). Dòng đang tắt, dòng chưa tới / đã qua
  ngày, ngày / thứ / ghi chú nội bộ KHÔNG bao giờ trả ra.
- **Giờ vàng tự động:** nếu quán bật công tắc "Khi Giờ vàng đang chạy thì dải hiện Giờ vàng" VÀ Giờ vàng đang chạy (cùng điều kiện `dang_chay` của `/gio-vang`), `data[0]` là dòng
  `{ id: "gio_vang", uu_tien: 0, tu_gio: null, den_gio: "<giờ kết thúc>", dich: "menu", ma_mon: null, tieu_de/phu/chu_nut: "", chu_dai: "⏰ Giờ vàng: giảm 20% đến 16:00" }`
  (chữ do máy chủ dựng, ≤ 32 ký tự). Không có công tắc hoặc Giờ vàng không chạy → không có dòng này.
- Không có mã lỗi mới: quá trần lượt → 429 `QUA_NHIEU_LAN`; lỗi máy → 500 `LOI_MAY_CHU`. Không xoá / đổi tên trường cũ nào của cửa khác.

### Ghi chú v14 — đơn bị quán huỷ (HUY-1, chủ quán chốt 05.11)
`GET /don` (mỗi đơn) và `GET /don/:ma` thêm hai trường:
- `hoan_vao_tai_khoan` (số nguyên đồng | `null`): khi `tien_trinh` = `da_huy` — tổng tiền đã hoàn vào tài khoản của CHÍNH khách cho đơn này (quán huỷ
  đơn thì hoàn TOÀN BỘ số khách đã trả — tài khoản + chuyển khoản + tiền mặt — vào tài khoản khách; phần trả bằng tài khoản mẹ về tài khoản mẹ, không
  tính ở đây). Đơn `da_huy` chưa trả gì (QR hết hạn / khách tự huỷ) → `0`. Đơn chưa huỷ → `null`. App hiện: "Đã hoàn <số> vào tài khoản".
- `ly_do_huy` (chuỗi | `null`): nhãn ngắn lý do quán huỷ — một trong `Pha nhầm món` · `Bấm nhầm` · `Hết nguyên liệu` · `Khách đổi ý` · `Khác`
  (chỉ nhãn, KHÔNG có ghi chú nội bộ của nhân viên). `null` khi đơn chưa huỷ, hoặc đơn huỷ trước bản này / khách tự huỷ.
Không xoá / đổi tên trường cũ — App v13 bỏ qua trường lạ là chạy nguyên.

### Ghi chú v15 — voucher (VOUCHER-2, chủ quán chốt 08–12.11)
- **Ví voucher** (`GET /voucher`): mỗi dòng `data[]` thêm `mo_ta` (câu khách thấy, máy chủ dựng — vd "Giảm 20.000đ cho đơn từ 50.000đ · HSD 12/12/2026";
  App hiện nguyên, không tự dựng câu), `nguon` (`doi_diem` · `khach_moi` · `gioi_thieu` · … — nguồn phát; mã lạ thì hiện như thường), `kieu` (`tien` ·
  `phan_tram` · `ship_tien` · `ship_phan_tram`), kèm các cột luật của mã `min_order`, `giam_ship`, `ap_dung`, `chinh_chu` (0 = ai cầm mã cũng dùng; 1 = chỉ
  chủ tài khoản). Trường cũ giữ nguyên.
- **Nhiều voucher một đơn** (`POST /gio/bao-gia`, `POST /don`): thân thêm `vouchers` = mảng mã trong ví (≤ 10 chuỗi, mỗi mã ≤ 32 ký tự; sai dạng → 400
  `YEU_CAU_KHONG_HOP_LE`). Mỗi đơn tối đa N voucher (Cài đặt quán, mặc định 3) + MỘT mã khuyến mãi chung ở `ma_giam`. Thứ tự: mã chung → voucher tiền
  → MỘT voucher % trên phần còn lại; tổng giảm không quá tiền món. Mã / voucher KHÔNG giảm thẻ hạng, gói, nạp. Voucher ship chỉ giảm phí giao — App hôm nay chỉ
  nhận tại quán, nên báo `VOUCHER_SHIP_CAN_GIAO`. Báo giá: `giam[]` thêm dòng `loai: "voucher"` (voucher món) / `"voucher_ship"` kèm `ma`; voucher không áp
  được → không tính, báo ở `voucher_loi[] { ma, code, error }` (App hiện `error` cạnh mã): `VOUCHER_KHONG_TON_TAI` · `VOUCHER_CHINH_CHU` · `VOUCHER_DA_DUNG` ·
  `VOUCHER_HET_HAN` · `VUOT_SO_VOUCHER` · `VOUCHER_SHIP_CAN_GIAO` · `MA_KHONG_AP_MON_THUONG` · `VOUCHER_CHUA_DU_DON` · `VOUCHER_PHAN_TRAM_FLASH` ·
  `VOUCHER_PHAN_TRAM_HAI` · `VOUCHER_KHONG_CO_MON` · `VOUCHER_HET_MON` (voucher theo món mà các món đó đã được voucher theo món trước giảm hết — chủ quán
  Q24 14.11: voucher sau chỉ giảm phần CÒN LẠI của chính các món đó) · `VOUCHER_DANG_GIU` (voucher đang được giữ cho một thanh toán chuyển khoản chưa xong — đợi tiền về / huỷ
  phiên đó) · `MA_DON_GOC_KHONG_HOP_LE` (voucher khách mới mà đơn có mã bill đã huỷ / hoàn). Đặt đơn tạo theo ĐÚNG các voucher báo giá đã nhận. Thiếu `vouchers` →
  băm khoá gửi y như cũ.
- **Giữ voucher khi chờ chuyển khoản** (chủ quán Q16 13.11): đơn trả QR tạo phiên chờ tiền về → voucher của đơn được GIỮ cho phiên đó (ví `GET /voucher` không
  hiện; đơn / phiên khác dùng → `VOUCHER_DANG_GIU`); phiên huỷ / hết hạn → tự nhả. Voucher hết hạn trong lúc đang giữ vẫn dùng được khi tiền về.
- **Ví = đúng luật lúc bán** (chủ quán Q17 13.11): `GET /voucher` (không `all`) chỉ trả voucher mà đặt đơn ĐANG nhận được — cùng một hàm xét với lúc bán (mã
  bật, chính chủ, chưa dùng, còn hạn của mã, đơn gốc mã bill còn hợp lệ, không đang bị giữ). `?all=1`: `status` suy từ cùng hàm — `available` · `used` ·
  `expired` · `disabled` (mọi lý do khác: tắt, đơn gốc huỷ, đang giữ…).
- **Tương thích:** App cũ gửi mã voucher ở `ma_giam` vẫn chạy như trước (dòng `ma_giam`); voucher sai luật mới (vd chỉ chính chủ) → `ma_giam_loi` với các
  `code` trên. `ma_giam_loi.code` có thêm `MA_KHONG_AP_MON_THUONG` (giỏ chỉ có thẻ hạng: mã không áp).
- **Mã in bill → voucher cho khách đăng ký LẦN ĐẦU** (`POST /nhan-ma-bill`, chủ quán Q2 11.11 + Q9 12.11): chỉ nhận được khi tài khoản của SĐT được tạo SAU
  lúc in bill, hoặc (Q18, chủ quán 14.11) tạo trong vòng **30 phút TRƯỚC** lúc in mà bill là đơn của chính SĐT đó và SĐT chưa có đơn nào trước đơn in bill
  (đơn đã huỷ không tính — Q23; hồ sơ quầy tạo khi bán cho khách mới). Nhận → máy chủ phát MỘT voucher RIÊNG theo mẫu chủ quán chọn vào ví (`GET /voucher`, `nguon: "khach_moi"`); `data.voucher_code` giữ tên,
  nay là mã MỚI trong ví (không còn là mã in bill — mã bill không gõ ở ô mã được nữa), thêm `data.mo_ta` (câu khách thấy), `data.kieu` (`tien` · `phan_tram` ·
  `ship_tien` · `ship_phan_tram` — như `GET /voucher`) và `data.ap_dung` (`tat_ca` · `nhom` · `mon`); `data.scope` theo mẫu thật: `ship` (voucher giảm phí
  giao) · `item` (nhóm món / món chọn) · `order` (cả đơn) — trước v15 luôn là `order`. Lỗi mới: `CAN_TAO_TAI_KHOAN`
  400 (SĐT chưa có tài khoản) · `KHACH_DA_CO_TAI_KHOAN` 400 (tài khoản có trước bill, ngoài trường hợp 30 phút trên) · `UU_DAI_CHUA_CO_MAU` 400 (quán chưa chọn mẫu); `MA_TRUNG` không
  còn trả. Voucher khách mới nhận trước bản này (mã = mã bill) vẫn ở `ma_khach_moi` như cũ.
- **Hoá đơn** (`hoa_don[]` của `GET /don/:ma`): đơn dùng voucher có thêm dòng `loai: "voucher"` (trai = "Voucher <MÃ>", phai = "−x") ngay dưới `giam_ma`
  (`giam_ma` nay chỉ còn phần mã chung / quà); đơn giao có voucher ship: `phi_giao` in phí GỐC + dòng `loai: "giam_ship"` (trai = "Giảm phí giao").

### Ghi chú v13 — mua thẻ hạng trên App (KH-THE-1, chủ quán duyệt 08–09.11)
- **Dòng thẻ** trong `mon[]` của `POST /gio/bao-gia` và `POST /don`: `{ loai: "the", hang_id, so_thang, so_luong? }` — `hang_id` = `id` của `/hang`,
  `so_thang` = `goi[].so_thang` của hạng đó (số nguyên ≥ 1), `so_luong` bỏ hoặc 1; KHÔNG kèm `ma` / `ghi_chu` / giá (khoá lạ → 400
  `YEU_CAU_KHONG_HOP_LE`); dòng MÓN không gửi khoá `loai` (có `loai` = dòng thẻ). Tối đa MỘT dòng thẻ mỗi đơn (hai dòng → 400 `NHIEU_THE`). Giỏ chỉ có thẻ được. Đứng đâu trong giỏ cũng được — `dong[]`
  giữ đúng thứ tự gửi. Cùng `khoa_gui`, `tong_da_xem`, luật 4xx / 5xx như đơn đồ uống; dòng thẻ chỉ `cach_tra: "qr"` (v17 — `vi` / `vi_qr` → 400
  `THE_KHONG_TRA_VI`, kể cả đơn thẻ + đồ uống).
- **Giá** = giá gói máy chủ tra (cùng đường bán thẻ của quầy). Dòng thẻ trong `dong[]`: `{ loai: "the", hang_id, so_thang, ma: null, so_luong: 1,
  don_gia, thanh_tien }`; dòng món giữ đúng 4 trường cũ. Không giảm hạng / Giờ vàng cho dòng thẻ. Mã giảm (`ma_giam`) áp ĐÚNG như ở quầy: mã % và mã tiền
  tính trên tạm tính GỒM giá thẻ (giỏ chỉ thẻ Vàng 250.000 + mã 10% → `tong` 225.000); App hiện đúng `giam[]` / `tong` máy chủ trả, không tự tính. Đồ uống CÙNG đơn tính theo hạng khách ĐANG CÓ lúc
  báo giá / đặt (không theo thẻ đang mua); hạng mới áp từ đơn sau.
- **Chặn** (400, cùng mã quầy): `HANG_CHI_CAP` (hạng chỉ chủ quán cấp — App hiện hạng, nút Mua mờ) · `GOI_HANG_KHONG_BAN` (gói chưa có giá / đang tắt)
  · `DA_CO_HANG_CAO_HON` (khách đang có hạng cao hơn còn hạn; cùng hạng thì được — hạn cộng nối) · hạng không có / đã xoá → `DON_KHONG_HOP_LE`.
- **Hạng lên** NGAY trong cùng giao dịch ghi "đã thu": lúc tiền QR về đủ (v17: thẻ không trả bằng tài khoản). Chưa thu → chưa có hạng. `/toi.hang`
  đổi ngay sau đó. Báo tiền trùng → một đơn, một lần lên hạng. Tiền QR về ĐÚNG số SAU khi đơn đã `da_huy` / hết hạn → đơn chỉ thẻ: máy chủ tự chốt,
  CÓ hạng như về đúng hạn (v17, chủ quán 14.11 — thay luật 09.11); đơn thẻ + đồ uống: cộng vào tài khoản như mọi đơn App (`thong_bao_tien_ve`). Hạng không còn mua được lúc tiền về (vd vừa được cấp hạng cao hơn) → tiền vào
  tài khoản, `thong_bao_tien_ve` "Không tạo được đơn vì thẻ hạng không còn mua được — …".
- **Giờ** (chủ quán 09.11): giỏ KHÔNG có đồ uống (chỉ thẻ hạng; sau này gói nạp / gói trả trước) đặt / báo giá được MỌI giờ — không `NGOAI_GIO` /
  `QUA_GIO_NHAN_DON`. Giỏ có đồ uống vẫn theo giờ như cũ (cả khi kèm thẻ).
- **Tiến trình:** giỏ không có đồ uống → đã thu là `tien_trinh: "xong"` ngay (quầy không pha; đơn vẫn hiện ở màn Đơn App của quầy với nhãn "đã lên hạng").
  Giỏ có đồ uống → `da_tra` → `dang_lam` → `xong` như cũ.
- **Xem đơn:** `GET /don/:ma` `mon[]` dòng thẻ có thêm `loai: "the"`, `ten` "🎟️ Thẻ hội viên <hạng> · <n> tháng", `ghi_chu` `null`; dòng món không có
  `loai`. `mon[]` theo thứ tự của đơn (món trước, dòng thẻ cuối — có thể khác thứ tự giỏ gửi lên); thứ tự, `ten`, `so_luong`, `ghi_chu`, `loai` và
  `mon_dau` giống nhau trước và sau khi trả. `don_gia` (v67 — "Ghi chú v67"): giá gốc một ly ở MỌI trạng thái (v5 – v66: đơn đã trả là giá đã giảm hạng / Giờ vàng của dòng đó). `hoa_don[]` dòng thẻ `loai: "the"` (cùng `trai` / `phai` như dòng món), `ghi_chu` "Hạn mới: dd/mm/yyyy" (đơn bị huỷ: rỗng).
  `so_mon` đếm dòng thẻ là 1. Hạn mới không thời hạn → "Hạn mới: không thời hạn".
- **Huỷ / hoàn:** quầy huỷ / xoá đơn có thẻ → thẻ của đơn bị thu hồi, hạng tính lại (hạn cộng nối lùi về). Đơn có thẻ không hoàn qua yêu cầu
  hoàn tiền (như quầy). App chỉ huỷ được đơn chưa trả (chưa có hạng).
- **Điểm:** đơn có thẻ cộng điểm theo đúng luật điểm của quầy (cùng hàm). `GET /hang` thêm `quyen_loi[]` (chữ chủ quán nhập ở Cài đặt → Hạng thành
  viên, mỗi phần tử một dòng, tối đa 10 dòng × 120 ký tự; chưa nhập → `[]`).
- **Phần NAP-1 ghi bù** (hành vi đã chạy từ NAP-1, chưa ghi ở bản trước): đơn trả bằng tài khoản (ví) VẪN có điểm như tiền mặt; đơn nạp tiền (mua gói
  nạp ở quầy) hiện trong `GET /don` như đơn quầy thường và có 0 điểm (điểm tính khi tiêu tiền trong tài khoản).

### Ghi chú v12 — tóm tắt từng đơn ở Lịch sử đơn (KH-TOMTAT-1)
Thêm vào MỖI đơn của `GET /don` và vào `don` của `GET /don/:ma` (chỉ đơn thuộc SĐT trong token). Không đổi trường cũ.
- `kenh`: `app` (đặt từ App) · `quay` (tạo ở quầy); sau này thêm kênh nền tảng (KENH-1) — App bỏ qua giá trị lạ, hiện nguyên.
- `cach_nhan`: `tai_quan` · `giao` (đơn quầy có phí giao > 0) · `null` (đơn cũ không ghi phí giao). Quầy không phân biệt "tại chỗ", nên chưa có `tai_cho`.
  Đơn App chưa có đơn thật: `tai_quan`, hoặc `giao` khi giỏ chọn giao (v23); đơn App đã trả tính theo phí giao như đơn quầy.
- `tra[] { cach, so_tien }`: các cách khách ĐÃ trả, đúng các dòng thanh toán của hoá đơn quầy (bỏ dòng ghi nợ), cùng thứ tự: `tai_khoan` (ví) ·
  `tai_khoan_me` (ví mẹ) · `chuyen_khoan` (QR / chuyển khoản) · `tien_mat`. Đơn trả ví + QR → hai dòng. Tổng `so_tien` = `da_tra`. Đơn App chưa trả /
  huỷ trước khi trả → `[]`; đơn cũ thiếu tiền → `null`.
- `so_mon` (tổng số ly / món, số nguyên) và `mon_dau` (tên món đầu): `null` khi đơn thật không còn dòng món.
- `giam`: tổng tiền đã giảm = giảm hạng + Flash + mã / quà (số dương, đúng tổng các dòng `giam_hang` `giam_flash` `giam_ma` `voucher` (v15) in trên `hoa_don[]`);
  `0` khi không giảm; `null` khi đơn cũ thiếu tổng. Phí giao KHÔNG tính là giảm (kể cả dòng `giam_ship` — v15).
  Đơn App chưa trả: `giam` = số đã giảm của báo giá (trước đây trả 0 — sửa 07.12 GIAM-CHO-1); mã Ahamove / voucher ship không nằm trong `giam` mà đã trừ trong `giao.phi`.
  Nhờ vậy món + phí giao − `giam` = `tong` (món tính cả `topping[]`); đơn cũ thiếu số → `null`.

### Ghi chú v11 — số hoá đơn và tiền về muộn (CK-NOIDUNG-1)
- `so_hd` (`GET /don`, `GET /don/:ma`, `POST /don`): số hoá đơn POS của đơn — ĐÚNG chuỗi in to trên bill và trong nội dung chuyển khoản: `APP0016` (đơn App),
  `HD0016` (đơn quầy), đơn cũ trước v11 `012`. Đơn App được cấp số NGAY lúc tạo (cả khi chưa trả); `null` khi đơn App chưa có số (tạo trước v11).
  App hiện `so_hd` cho khách thay mã App. `ma` / `ma_don` (mã App `A…`) GIỮ NGUYÊN — vẫn là mã để gọi `GET /don/:ma`, `POST /don/:ma/huy`.
- Nội dung chuyển khoản trong `qr.chuoi`: `TQD<THÁNG 3 chữ tiếng Anh><NGÀY 2 số> APP<4 số>` (vd `TQDNOV05 APP0016`, giờ VN) — App không cần đọc.
- `tien_ve_da_cong_vi` (số nguyên đồng, 0 khi không có): tiền QR về mà máy chủ KHÔNG tạo được đơn — đơn App đã `da_huy` (khách huỷ / QR hết hạn),
  HOẶC tiền về đúng hạn nhưng đơn hỏng (vd món hết hàng đúng lúc đó) — v17: trừ đơn CHỈ thẻ / CHỈ nạp về muộn đúng số (tự chốt) → máy chủ tự cộng số tiền thật đã về vào tài khoản (ví) của khách, một lần
  mỗi giao dịch ngân hàng — báo lặp chỉ cộng một lần (chủ quán 05.11). Khi CẢ HAI cổng QR cùng báo tiền cho một đơn: từ lúc cổng thứ hai báo, mọi
  báo sau (của cả hai cổng) KHÔNG tự cộng — quán đối chiếu sao kê rồi cộng tay (chủ quán 06.11), nên số này có thể nhỏ hơn tiền đã chuyển. Đơn hiện `da_huy`,
  `tien_ve_cho_doi_soat: true`.
- `thong_bao_tien_ve` (chuỗi | `null`): câu App HIỆN NGUYÊN cho khách khi `tien_ve_da_cong_vi` > 0 — đơn hỏng: `Không tạo được đơn <lý do ngắn> — đã cộng
  <số tiền> vào tài khoản của bạn` (vd `Không tạo được đơn vì món đã hết hàng — đã cộng 25.000đ vào tài khoản của bạn`); đơn huỷ / hết hạn: `Tiền về sau
  khi đơn đã huỷ / hết hạn — đã cộng <số tiền> vào tài khoản của bạn`. `null` khi không có tiền nào được cộng. App không tự ghép câu.

### Ghi chú v6 — hoá đơn và cách trả của đơn App (`/don`, `/don/:ma`)
- `cach_tra` = `qr` (chỉ quét QR) · `vi` (trả đủ bằng ví) · `vi_qr` (giữ ví một phần, quét QR phần còn lại); `giu_vi` = số đã giữ / trừ từ ví,
  `con_lai` = số còn phải quét QR — cùng số `POST /don` đã trả, đọc lại được khi tải lại / đổi máy. Đơn quầy: cả ba `null`. `vi_qr` suy ra từ số ví
  THỰC giữ (> 0): khách chọn ví + QR nhưng ví hết tiền thì đọc ra `qr`.
- `hoa_don[]` (chỉ ở `GET /don/:ma`): các dòng của tờ GIAO KHÁCH, dựng sẵn bằng CÙNG hàm của hoá đơn in ở quầy (`client/src/utils/hoaDon.js`) trên
  cùng dữ liệu + cùng chữ ở Cài đặt hoá đơn; App chỉ vẽ theo thứ tự, không tự tính / xếp. Mỗi dòng đủ 6 trường (dòng `mon` có giảm thêm `nhan_uu_dai` — v70): `loai` (xem dưới), `trai`, `phai`
  (chữ, có thể rỗng), `dam` (true = in đậm cả dòng), `gach` (chữ gạch ngang — giá gốc của món có giá hạng, còn lại rỗng), `ghi_chu` (ghi chú của món).
  `loai`: `canh_bao` (đơn huỷ / hoàn) · `ten_quan` · `dia_chi` · `so_bill` (trai = chữ "SỐ BILL", phai = số bill) · `nhan` · `gio` (trai = giờ, phai = nhân viên — RỖNG với đơn App, chủ quán 03.11)
  · `khach` (trai = nhãn, phai = tên) · `mon` (trai = "SL x tên", phai = thành tiền) · dòng tiền `gia_goc` `giam_hang` `giam_flash` `giam_ma` `voucher` (v15)
  `phi_giao` `ma_ahamove` (v33 — chỉ đơn giao có mã giảm phí Ahamove "cho khách"; trai = "Mã Ahamove", phai = "−x đ"; đứng giữa `phi_giao` và `giam_ship`) `giam_ship` (v15) `tong` `lam_tron` `phai_tra` (v59)
  · `tieu_de` (đầu mục THANH TOÁN / ĐIỂM THƯỞNG) · dòng trả `tu_tk` `tu_tk_me` `ck` `tm` `ghi_no` `dua_tra` `ma_gd` (v11: trai = "Mã GD", phai = mã giao dịch ngân hàng) `tien_le_vi` `so_du_vi` `tien_thua` (v59) `tien_thoi_vi` `tien_thoi` (v72) · dòng điểm `diem_truoc` `diem_doi` `diem_cong`
  `diem_co` · `diem_thu_hoi` (v70 — ngay trước `diem_co`, xem "Ghi chú v70") · `chan` (lời cảm ơn, chính sách, ghi chú). App bỏ qua `loai` lạ nhưng vẫn vẽ `trai` / `phai`. KHÔNG có QR, mã nhận điểm, SĐT. Đơn App chưa
  có đơn thật (đang chờ trả, hoặc huỷ TRƯỚC khi trả) hoặc máy chủ không dựng được tờ → `[]` (App tự vẽ từ `mon[]`).

### Ghi chú v9 — ngày sinh + chương trình đặc biệt (CT-1a)
- `khach.ngay_sinh` (của `/toi`, `PUT /toi`, xác minh): `YYYY-MM-DD` hoặc `null` khi chưa nhập. Là NGÀY LỊCH, không có giờ / múi giờ.
- **`PUT /toi` nhận `ngay_sinh` MỘT lần:** chỉ khi đang `null`. Đã có → 409 `NGAY_SINH_DA_CO` (kể cả gửi lại cùng giá trị); không phải chuỗi `YYYY-MM-DD`
  đúng lịch (kể cả `null`, rỗng), ở tương lai, hoặc tuổi hôm nay ngoài khoảng quán đặt (mặc định 5–100, quán đổi được) → 400 `NGAY_SINH_SAI`. Từ chối thì
  KHÔNG trường nào trong cùng thân được sửa. Sau khi nhập, App không sửa được nữa — khách đưa căn cước cho nhân viên, chỉ quán sửa ở POS. POS không lưu số căn cước.
- **`GET /chuong-trinh`** (không token): `data[] { ma, ten, mo_ta, loai, dang_bat, kieu, kenh, anh, bat_dau, ket_thuc }` theo thứ tự tạo; `loai` ∈ `sinh_nhat` · `hoc_sinh_gioi` · `khac`;
  `dang_bat` luôn `true` (chỉ trả chương trình đang bật VÀ trong thời gian chạy — ngày bắt đầu / kết thúc tính cả ngày đó, giờ VN). Chỉ HIỂN THỊ ("áp dụng tại
  quán"): mức ưu đãi và điều kiện KHÔNG trả ra; App KHÔNG áp chương trình lên đơn App.
  v69 (CT-1b): `kieu` ∈ `nguoi` (hôm nay chỉ có kiểu này; `combo` để dành cho việc sau) · `kenh` ∈ `quay` · `app` · `ca_hai` (kiểu `nguoi` luôn `quay` — chỉ
  áp tại quầy) · `anh` = đường dẫn ảnh (`/api/pos/chuong-trinh/anh/<số>/<phiên bản>`, công khai, nhớ lâu) hoặc `null` (chương trình cũ chưa có ảnh) ·
  `bat_dau` / `ket_thuc` = `YYYY-MM-DD` hoặc `null` — `ket_thuc` `null` = KHÔNG THỜI HẠN.

### Ghi chú v21 — ảnh món (`anh` trong `/menu`, ANH-MON-1)
- `anh` = đường dẫn TƯƠNG ĐỐI của ảnh món, dạng `/api/pos/products/anh/<id món>/<phiên bản>` (App ghép với địa chỉ máy chủ POS đang dùng cho `/api/kh`), hoặc `null`
  khi món chưa có ảnh. Đọc KHÔNG cần token. Ảnh vuông (từ v25 quầy thu về tối đa 1000 × 1000 — ảnh gốc nhỏ hơn thì giữ cỡ gốc, không phóng; ảnh quầy đã tải trước đó vẫn là 400 × 400 và vẫn hợp lệ; máy chủ chỉ kiểm kiểu thật JPEG / PNG / WebP và ≤ 200 KB — trước v25 là 120 KB). Đường dẫn mang phiên bản nội dung: đổi ảnh → đường dẫn mới; ảnh
  trả `Cache-Control: public, max-age=31536000, immutable` — App nhớ lâu được, KHÔNG tự ghép đường dẫn, luôn lấy từ `/menu`. Đường dẫn cũ sau khi đổi / xoá ảnh → 404
  (`ANH_KHONG_CO`); ảnh lỗi → App hiện chữ viết tắt như khi `null`. Không cửa mới dưới `/api/kh`, không trường mới, không mã lỗi mới của `/api/kh`.

### Ghi chú v4 — thông tin ngắn của món (`/menu`)
- Mỗi món thêm: `nhu_cau[]`, `the_chat[]` (mảng MÃ; chưa nhập → `[]`), `mo_ta`, `cong_dung`, `thanh_phan` (chữ; chưa nhập → `null`), `anh` (từ v21, ANH-MON-1:
  đường dẫn ảnh món hoặc `null` nếu chưa có — xem "Ghi chú v21"; trước v21 luôn `null`). Quầy nhập ở Kho › Thiết lập › Món & công thức › <món> › "Thông tin cho khách (App)" (từ v42); không trường nào khác của `/menu` đổi.
- Mã `nhu_cau` ∈ `ngu_ngon` (Ngủ ngon) · `dep_da` (Đẹp da) · `am_bung` (Ấm bụng) · `tinh_tao` (Tỉnh táo) · `bo_khi` (Bổ khí) · `giai_nhiet` (Giải nhiệt).
  Mã `the_chat` ∈ `binh_hoa` (Bình hoà) · `khi_hu` (Khí hư) · `duong_hu` (Dương hư) · `am_hu` (Âm hư) · `dam_thap` (Đàm thấp) · `thap_nhiet`
  (Thấp nhiệt) · `huyet_u` (Huyết ứ) · `khi_uat` (Khí uất) · `dac_bam` (Đặc bẩm). Nguồn mã thể chất: `server/utils/thongTinMon.js`. **Từ v37 mã + tên
  nhu cầu là dữ liệu — đọc ở `nhu_cau_ds` của chính `/menu` (Ghi chú v37), 6 mã trên là bản gieo ban đầu.** App hiện nguyên mã lạ (đừng báo lỗi). Độ dài tối đa: `mo_ta` 160 · `cong_dung` 160 · `thanh_phan` 200 ký tự.
- Cửa ghi nằm ở quầy (`PUT /api/pos/products/thong-tin`, quyền "Sửa món, giá, nhóm món") — KHÔNG thuộc `/api/kh`; App KH chỉ đọc.

### Đặt đơn (v5 — KH-MUA-1, nhận tại quán)
- **Giờ:** (giỏ có đồ uống — giỏ không có đồ uống bán mọi giờ, v13) đặt / báo giá khi quán đóng → 400 `NGOAI_GIO`; quán mở nhưng đã ngừng nhận đơn App (`nhan_don: false` của `/gio-hoat-dong`) → 400
  `QUA_GIO_NHAN_DON`. Máy chủ xét theo giờ của máy chủ.
- **Giỏ:** `mon` 1–50 dòng; `ma` = `ma` của `/menu`; `so_luong` số nguyên 1–99; `ghi_chu` chuỗi ≤ 200 ký tự hoặc bỏ. Cùng một món được nhiều dòng (ghi
  chú khác nhau). Món không có / giá không hợp lệ → 400 `MON_KHONG_BAN` kèm `ma`; `con_hang: false` hoặc tổng SL vượt tồn đã biết → 400 `HET_HANG`
  kèm `ma` (tồn chưa rõ — `con_hang: null` — không chặn). `cach_nhan` là `tai_quan` hoặc `giao` (v23 — kèm `giao { … }`, xem "Ghi chú v23"); khác → `YEU_CAU_KHONG_HOP_LE`.
- **Báo giá** (`POST /gio/bao-gia`, không ghi gì): máy chủ tính bằng CÙNG hàm của quầy. `dong[].don_gia` = giá gốc một ly, `thanh_tien` = `don_gia ×
  so_luong`; `tam_tinh` = Σ `thanh_tien`; `giam[]` chỉ dòng > 0, `loai` ∈ `ma_giam` · `hang` · `gio_vang` · `ma_ahamove` (v33, chỉ đơn giao); `phi_giao` = 0 khi nhận tại quán (giao: phí gốc của báo phí — v23);
  `tong` = `tam_tinh` − Σ `giam` + `phi_giao`. Giờ vàng có món trong giỏ thì không giảm hạng (luật quầy). `ma_giam_loi` = `null` hoặc `{ code, error }`
  khi mã gửi kèm KHÔNG được áp: `MA_KHONG_TON_TAI` · `MA_KHONG_AP_DUNG` (hết hạn / hết lượt / chưa đủ tối thiểu / mã % lúc Giờ vàng) ·
  `MA_KHONG_CO_MON` (mã giảm một món mà giỏ không có món đó) · `MA_KHONG_LOI_HON` (giá hạng lợi hơn mã — `error` nói rõ). Mã không áp thì đơn đặt
  theo đúng số báo giá KHÔNG mã — App hiện `error` cho khách.
- **Đặt** (`POST /don`): `cach_tra` = `qr` (QR payOS cả đơn) · `vi` (ví + `pin`, ví phải đủ cả đơn — thiếu → 400 `VI_KHONG_DU`) · `vi_qr` (giữ hết ví +
  QR phần còn lại; ví đủ cả đơn → 400 `CACH_KHONG_KHOP`; ví 0đ → như `qr`). `pin` 4 số của chính khách (sai → 400 `PIN_SAI`, sai 5 lần liền → 423
  `PIN_DANG_KHOA` 15 phút, chưa đặt → 400 `CHUA_CO_PIN`). Máy chủ KHÔNG đọc số tiền / giá App gửi.
  - v50: khách chưa đồng ý đủ bản Chính sách bắt buộc → 403 `CHUA_DONG_Y` TRƯỚC mọi kiểm khác, không ghi gì — "Ghi chú v50".
  - `tong_da_xem` (BẮT BUỘC, số nguyên ≥ 0) = `tong` của báo giá khách vừa thấy. Chỉ dùng để SO: máy chủ tính lại, khác → 409 `GIA_DA_DOI` dạng
    `{ error, code: "GIA_DA_DOI", bao_gia: { …đúng dạng trả lời /gio/bao-gia, không có success… } }`, không tạo gì — App hiện báo giá mới cho khách
    bấm lại. Thiếu / sai dạng (chuỗi, số lẻ, âm) → 400 `YEU_CAU_KHONG_HOP_LE`.
  - `vi` → chốt ngay: đơn thật, `tien_trinh: da_tra`, `qr: null`. `qr` / `vi_qr` → `tien_trinh: cho_tra`, `qr { chuoi, het_han }` (chuỗi VietQR để vẽ
    mã; hết hạn sau 10 phút — `het_han` giờ VN). Đơn CHỈ thành đơn thật (về quầy, kêu chuông) khi tiền về đủ.
  - Mỗi khách ≤ 10 lần / 10 phút (đếm trong bộ nhớ máy chủ) → 429 `QUA_NHIEU_LAN` kèm `thu_lai_sau_giay`. Gửi lại cùng `khoa_gui` mà nhận đơn cũ
    (200 `trung`), 409 `KHOA_GUI_DA_DUNG` hay 503 `DANG_XU_LY` thì không tính lượt; sau một trả lời 4xx khoá được xử lý như lần đầu nên CÓ tính lượt.
- **Luật 4xx:** trả lời 4xx của `POST /don` = chưa tạo đơn, chưa giữ / trừ ví. Trả lời 4xx của POST /don không giữ khoá gửi — gửi lại cùng khoa_gui được xử lý như lần đầu. TRỪ bốn trường hợp (v10 sửa chữ cho khớp code, hành vi không đổi; v50 thêm `CHUA_DONG_Y`): 401 (token hỏng / hết hạn — đăng nhập lại), 409 `KHO_BAN` (chưa rõ — gửi lại CÙNG khoá), 409 `KHOA_GUI_DA_DUNG` (khoá đã dùng — có thể đã có đơn: mời khách xem Lịch sử đơn), 403 `CHUA_DONG_Y` (v50 — trả TRƯỚC khi xét khoá: có thể đã có đơn từ lần gửi trước; khách đồng ý xong gửi lại CÙNG khoá → nhận đúng đơn đó hoặc tạo đơn mới).
- **`khoa_gui`** (BẮT BUỘC): 16–64 ký tự `A-Z a-z 0-9 -`; mỗi lần khách bấm Đặt một khoá mới, gửi lại (mạng chập chờn, 5xx) dùng ĐÚNG khoá đó.
  Sai / thiếu → 400 `KHOA_GUI_SAI`. Cùng khoá + cùng giỏ (món, SL, ghi chú, mã, cách nhận, cách trả — `pin`, `tong_da_xem` không tính) trong 24 giờ
  → 200 đơn cũ, `trung: true` (không giữ ví lần hai); cùng khoá mà giỏ khác, hoặc quá 24 giờ → 409 `KHOA_GUI_DA_DUNG` (khoá nhớ theo khách).
  Hai yêu cầu cùng khoá đến cùng lúc, hoặc gửi lại khi lần đầu chưa xong (kể cả `vi` đang chốt) → một đơn; yêu cầu kia nhận 503 `DANG_XU_LY` — gửi lại cùng khoá sau 2 giây (lần đầu xong thì nhận
  đúng đơn đó). Vẫn `DANG_XU_LY` sau khoảng 1 phút → App mở `GET /don` xem đơn đã có chưa (đơn hiện ở đó khi đã trả, hoặc khi lần đặt đầu đã xong)
  rồi mới cho khách bấm Đặt lại (khoá mới) — máy chủ KHÔNG tự bỏ khoá đang xử lý. Lưới thứ hai: khoá KHÁC nhưng
  cùng giỏ, đơn trước còn `cho_tra`, trong 10 giây → trả đơn trước `trung: true`.
- **`tien_trinh`:** `cho_tra` (chờ tiền) · `da_tra` (đã trả, quán chưa làm) · `dang_lam` · `xong` · `da_huy` (khách huỷ, QR hết hạn chưa trả, hoặc đơn
  bị huỷ / hoàn). Đơn quầy: `xong` / `da_huy`. Đơn giao: các bước giao ở khối `giao` (v23). `qr` chỉ có khi `cho_tra` (cùng mã lúc tạo), khác → `null`. QR hết hạn → `da_huy`,
  tiền ví đang giữ tự trả lại. Đơn App chưa có đơn thật: `trang_thai`, `thanh_toan` = `null`, `da_tra` = 0.
- **Huỷ** (`POST /don/:ma/huy`): chỉ đơn `cho_tra` → `da_huy`, nhả ví; đơn đã `da_huy` → 200 `da_huy`; đã trả → 400 `DA_TRA_GOI_QUAN` (khách gọi quán).
- **Tiền về muộn / lệch:** tiền QR về khi đơn đã `da_huy` (hoặc về đúng hạn mà đơn hỏng, vd hết hàng) → máy chủ KHÔNG tạo đơn (trừ đơn CHỈ thẻ /
  CHỈ nạp về đúng số — v17 tự chốt đủ quyền lợi), tự cộng số tiền đã về
  vào tài khoản khách (v11: `tien_ve_da_cong_vi` > 0, App hiện `thong_bao_tien_ve`); đơn hiện `da_huy` + `tien_ve_cho_doi_soat: true`. Tiền lệch số khi đơn còn `cho_tra` → không tạo đơn, `tien_ve_da_cong_vi`
  = 0 — App báo "Quán đã nhận tiền, nhân viên sẽ liên hệ" (quán xử lý qua Đối soát). Không có tiền về → `false`.
- Lỗi máy bất ngờ → 500 `LOI_MAY_CHU`; cổng QR (SePay / payOS) chưa cài → 503 `PAYOS_CHUA_CAU_HINH`; cổng QR lỗi → 502 `PAYOS_LOI` (gửi lại cùng khoá); kho bận → 409
  `KHO_BAN` (gửi lại cùng khoá). Lỗi khác của đơn → 400 `DON_KHONG_HOP_LE` (App hiện nguyên `error`).

### Ghi chú v3
- **Đăng ký 3 bước:** SĐT → mã → `ten` + `xung_ho` (BẮT BUỘC với khách mới) + `dia_chi` (tuỳ chọn). `xung_ho` ∈ `anh · chi · co · chu · bac · em ·
  ban` (sai → 400 `XUNG_HO_SAI`); `dia_chi` ≤ 300 ký tự sau khi cắt khoảng trắng (dài quá → 400 `DIA_CHI_QUA_DAI`; không phải chuỗi → 400
  `YEU_CAU_KHONG_HOP_LE`). Mã đúng mà còn thiếu thông tin → `CAN_TEN` và mã sống thêm 10 phút tính từ lúc đó (một lần) để khách điền.
  Các lỗi này chỉ trả khi mã đúng và SĐT chưa là khách; không tốn lượt thử mã. Khách đã có: `ten` / `xung_ho` / `dia_chi` gửi kèm bị bỏ qua.
  v50: đủ tên + xưng hô mà chưa đồng ý đủ bản Chính sách bắt buộc → 403 `CHUA_DONG_Y` (cùng điều kiện: mã đúng, SĐT chưa là khách; KHÔNG kéo dài mã) — "Ghi chú v50".
- **Hồ sơ:** `xung_ho` / `dia_chi` = `null` khi chưa có. `dia_chi` là MỘT địa chỉ dùng chung với quầy (in trên hoá đơn) — sửa / xoá trên App thì
  quầy thấy theo. `PUT /toi`: trường nào có khoá trong thân thì sửa; thân không có khoá nào → 400 `YEU_CAU_KHONG_HOP_LE`; `ten` rỗng →
  `TEN_KHONG_HOP_LE`; `xung_ho` rỗng / sai → `XUNG_HO_SAI` (không xoá được xưng hô); `dia_chi: ""` hoặc `null` → xoá địa chỉ.
- **Tự gia hạn:** `POST /gia-han` cần token CÒN HẠN → token mới 90 ngày (30 ngày trước v22); `het_han` là giờ VN. App gọi khi mở app, tối đa 1 lần / ngày; máy chủ
  chặn > 10 lần / giờ mỗi khách (429 `QUA_NHIEU_LAN`). Token cũ KHÔNG bị thu hồi — vẫn dùng được tới hạn cũ (App thay bằng token mới). Không
  mở app 90 ngày → token hết hạn (401) → khách đăng nhập lại. Đổi / quầy xoá mật khẩu → mọi token cũ 401 ngay (v22).
- Giới hạn của `/menu` (không token) và `/gia-han` đếm trong bộ nhớ máy chủ: máy chủ khởi động lại thì đếm lại từ 0.

### Ghi chú v10 (HANG-1 — hạng thẻ có thứ bậc, gói, hạng chỉ cấp)
- `thu_bac`: số nguyên, lớn = cao. `/hang` xếp `thu_bac` tăng dần. `thu_tu` = `thu_bac` (giữ cho App cũ).
- `chi_cap`: `true` = hạng chỉ chủ quán cấp (không bán) — `goi` luôn `[]`, `gia_the` `null`.
- `goi[] { so_thang, gia }`: gói ĐANG BÁN ở quầy (bật + đã đặt giá; giá số đồng nguyên > 0), xếp theo `so_thang`. Gói chưa đặt giá / đang tắt không hiện.
  Mua thẻ trên App: v13 (xem "Ghi chú v13").
- `gia_the` (giữ MỘT đợt cho App cũ): giá gói ngắn nhất; `null` khi `chi_cap` hoặc chưa gói nào đang bán. App mới đọc `goi`.
- `/toi.khach.hang`: hạng có `thu_bac` CAO NHẤT còn hạn (hạng trên hết hạn mà hạng dưới còn → hạng dưới). `het_han` = `null` khi không thời hạn.
  `/menu` `gia_hang` theo cùng luật.

### Ghi chú các trường mới (v2)
- `hang` (của `/toi`): hạng khách ĐANG dùng được (còn hạn, kể cả sắp hết); hết hạn / chưa mua → `null`. `phan_tram` cho món thường,
  `phan_tram_nhom_dac_biet` cho món nhóm đặc biệt (đã kẹp 0–90). `het_han` là giờ VN.
- `so_du_vi`: số đồng KHẢ DỤNG của ví riêng khách = số dư − tiền đang giữ cho phiên thanh toán chưa xong (đúng số quầy hiện). Không cộng ví
  gia đình. Không có ví → 0.
- `gia_hang` (của `/menu`): giá MỘT ly theo từng hạng đang bật (`hang_id` = `id` của `/hang`) + hạng của chính khách nếu hạng đó đã tắt mà thẻ còn hạn (quầy vẫn giảm), máy chủ tính CÙNG hàm với quầy. Hạng 0 % →
  `gia` = giá gốc. Giá món không phải số > 0 → `[]`. Đơn có món đang giờ vàng thì quầy KHÔNG giảm hạng cho cả đơn — App hiện giá giờ vàng.
- **Giờ vàng:** `dang_chay` = đang trong khung VÀ có % VÀ có món (cùng điều kiện quầy giảm giá). Bật mà ngoài khung → `dang_chay: false`
  nhưng `bat_dau / ket_thuc` là khung hôm nay (khung qua nửa đêm đang chạy sau 00:00 thì `bat_dau` là hôm qua). `bat_dau`, `ket_thuc` là giờ
  Việt Nam dạng đầy đủ `YYYY-MM-DDTHH:mm:ss` (không hậu tố); khung qua nửa đêm (giờ kết thúc ≤ giờ bắt đầu, vd 22:00–02:00) thì `ket_thuc` là
  ngày HÔM SAU của `bat_dau`. Tắt / % = 0 / không có món → `bat_dau`,
  `ket_thuc` `null`, `phan_tram` 0, `mon` `[]`.
- **Giờ hoạt động:** `bay_gio` = giờ VN của máy chủ (App lấy "bây giờ" ở đây). `dang_mo` = quán đang mở THẬT theo lịch; `nhan_don` = còn nhận
  đơn App (đã trừ "ngừng nhận đơn trước giờ đóng N phút"; ca sau mở đúng lúc / trước khi ca này đóng VÀ đóng muộn hơn — vd chưa cài lịch — thì tính theo giờ đóng của cả chuỗi) — KH-MUA-1 chặn theo `nhan_don`. `hom_nay` = ca đang mở, không thì ca bắt đầu
  hôm nay; `dong` là giờ đóng thật (qua nửa đêm thì là ngày hôm sau; ca sau nối liền / chồng lên thì là giờ đóng của cả chuỗi — cùng mốc `nhan_don` dùng); chưa cài lịch / nghỉ → `null` (trừ khi hôm nay là ngày giờ đặc biệt của quầy: có `hom_nay` dù chưa cài lịch tuần). `mo_lai_luc` chỉ có khi `dang_mo:
  false`. `thong_bao` = câu ngoài giờ đã điền giờ mở lại (không tìm được giờ mở lại → điền `(chưa có lịch)`); đang mở → `''`. `thu` 2–7 = Thứ Hai–Thứ Bảy, 8 = Chủ nhật; `mo / dong` dạng
  `HH:mm`, `null` khi nghỉ hoặc chưa cài lịch. `ngay_nghi` chỉ gồm ngày từ hôm nay trở đi — kỳ nghỉ nhiều ngày ("từ – đến" của quầy, v27) được bung thành TỪNG NGÀY cùng dạng cũ `{ ngay, ly_do }`, xếp theo ngày, mỗi ngày một lần. Chưa cài gì → mở cả ngày, `thong_bao` rỗng.
  `dang_mo` / `nhan_don` / `hom_nay` / `mo_lai_luc` đã tính cả ngày nghỉ "từ – đến" và ngày giờ đặc biệt (mở muộn / đóng sớm) của quầy — App không phải tự tính.
  `bao_nghi` (v27) = câu báo kỳ nghỉ SẮP TỚI đã điền sẵn (vd "Quán nghỉ Tết từ 28/01 đến 03/02 — hẹn gặp lại!"): có khi kỳ nghỉ bắt đầu trong 1…N ngày tới (kỳ = các ngày nghỉ liền nhau, gộp cả dòng cũ mỗi ngày một dòng)
  (N = Cài đặt "Báo trước", mặc định 3, 0 = tắt); kỳ nghỉ đang diễn ra / không có kỳ nào trong N ngày / câu để trống → `''` (App hiện thì hiện khi khác `''`). Đang nghỉ kỳ A mà kỳ B (cách kỳ A ít nhất một ngày mở) bắt đầu trong N ngày tới thì vẫn báo kỳ B.
  Quầy KHÔNG bị chặn theo giờ hoạt động.

## Mã lỗi
`KH_CHUA_CAU_HINH` 503 · `KH_TOKEN_SAI` 401 · `SDT_KHONG_HOP_LE` 400 · `QUA_NHIEU_LAN` 429 · `MA_SAI` 400 · `MA_HET_HAN` 400 · `CAN_TEN` 400 ·
`TEN_KHONG_HOP_LE` 400 · `XUNG_HO_SAI` 400 · `DIA_CHI_QUA_DAI` 400 · `KHONG_THAY_DON` 404 · `KHONG_TIM_THAY` 404 · `YEU_CAU_KHONG_HOP_LE` 400 · `LOI_MAY_CHU` 500 · `KHO_BAN` 409 ·
Ngày sinh (v9): `NGAY_SINH_SAI` 400 · `NGAY_SINH_DA_CO` 409.
Hồ sơ (v30): `EMAIL_SAI` 400 · `GIOI_TINH_SAI` 400 · `HOA_DON_SAI` 400 · `HOA_DON_DANG_TAT` 400.
`PUT /pin`: `PIN_KHONG_HOP_LE` 400 · `PIN_KHONG_KHOP` 400 · `KHACH_KHONG_TON_TAI` 404 · `CAN_PIN_CU` 400 (v22) · `PIN_SAI` 400 · `PIN_DANG_KHOA` 423.
Chưa có PIN mà gửi kèm `pin_cu` → `pin_cu` bị bỏ qua, đặt lần đầu như thường. `PIN_DA_CO` 409 không còn trả từ v22 (giữ trong `ma_loi` cho App cũ).
Mật khẩu (v22): `MAT_KHAU_SAI` 400 · `MAT_KHAU_YEU` 400 · `MAT_KHAU_TRUNG_SDT` 400 · `CAN_MAT_KHAU_CU` 400 · `QUA_NHIEU_LAN` 429.
Xoá tài khoản (v40): `XAC_NHAN_SAI` 400 · `CON_DON_DANG_LAM` 409 · `TK_GIA_DINH` 409 (cùng `MAT_KHAU_SAI`, `MA_SAI`, `MA_HET_HAN`, `QUA_NHIEU_LAN`, `KHONG_TIM_THAY`).
Tài khoản bị quán khoá (v68): `TK_BI_KHOA` 403 kèm `khoa_den` — mọi cửa có token, hai cửa đăng nhập khi đúng ("Ghi chú v68").
Nhập mã bill (v61): `MA_SAI_DANG` 400 · `DON_DA_TICH_DIEM` 409 (cùng mã của `/nhan-diem`: `MA_KHONG_TON_TAI`, `MA_DA_DUNG`, `MA_HET_HAN`, `MA_DA_NHAN_DIEM`, `QUA_NHIEU_LAN` kèm `thu_lai_sau_giay`).
Face ID / vân tay (v71): `PASSKEY_HET_HAN` 400 · `PASSKEY_SAI` 400 · `PASSKEY_KHONG_CON` 400 · `PASSKEY_KHONG_CO` 404 (tắt máy không có) · `PASSKEY_QUA_SO` 409.
Đặt đơn (v5): `NGOAI_GIO` 400 · `QUA_GIO_NHAN_DON` 400 · `HET_HANG` 400 · `MON_KHONG_BAN` 400 · `KHOA_GUI_SAI` 400 ·
`KHOA_GUI_DA_DUNG` 409 · `DANG_XU_LY` 503 · `GIA_DA_DOI` 409 · `VI_KHONG_DU` 400 · `CACH_KHONG_KHOP` 400 · `CHUA_CO_PIN` 400 · `PIN_SAI` 400 ·
`PIN_DANG_KHOA` 423 · `DA_TRA_GOI_QUAN` 400 · `DON_KHONG_HOP_LE` 400 · `PAYOS_CHUA_CAU_HINH` 503 · `PAYOS_LOI` 502 · `QUA_NHIEU_LAN` 429 · `KHO_BAN` 409.
Mua thẻ (v13): `NHIEU_THE` 400 · `HANG_CHI_CAP` 400 · `GOI_HANG_KHONG_BAN` 400 · `DA_CO_HANG_CAO_HON` 400.
Nạp + chỉ tiền thật (v17): `THE_KHONG_TRA_VI` 400 · `NAP_KHONG_GOP` 400 · `NAP_CHI_TIEN_MAT_QR` 400 · `GOI_NAP_KHONG_CO` 400.
Gift card (v35): `GIFT_KHONG_GOP` 400 · `GIFT_KHONG_BAN` 400 · `GIFT_TRA_TIEN_THAT` 400 · `GIFT_KM_HET_LUOT` 400 · `GIFT_KHONG_CO` 404 · `GIFT_DA_NHAP` 409 ·
`GIFT_DA_HUY` 409 · `GIFT_HET_HAN` 400.
Topping (v20): `TOPPING_KHONG_CHO_MON` 400 · `TOPPING_SO_PHAN` 400 · `TOPPING_KHONG_BAN_RIENG` 400.
Cỡ ly (v55): `CO_KHONG_BAN` 400.
Giao (v23): `BAO_PHI_KHONG_HOP_LE` 400 · `BAO_PHI_DA_DUNG` 400 · `BAO_PHI_HET_HAN` 400 · `GIAO_THIEU_NGUOI_NHAN` 400 · `AHAMOVE_CHUA_CAI` 503 · `NGOAI_GIO_GIAO` 400 ·
`CHUA_CAI_DIEM_LAY` 409 · `DIA_CHI_PHAI_CHON_GOI_Y` 400 · `GOI_Y_KHONG_CO` 400 · `DIA_CHI_TRONG` 400 · `QUA_KHOANG_CACH` 400 · `AHAMOVE_PHI_0` 502 · `AHAMOVE_LOI` 502 · `AHAMOVE_KHOA_SAI` 502 (v28) · `MA_AHA_DA_HET` 409 (v33).
`CHUA_GIAO` (v5) không còn trả từ v23.
Thẻ Ví Apple (v41): `THE_VI_CHUA_CAI` 503 · `KHONG_TIM_THAY` 404 (công tắc tắt) · `QUA_NHIEU_LAN` 429.
Sổ địa chỉ (v48): `QUA_SO_DIA_CHI` 409 · `DIA_CHI_KHONG_CO` 404 (cả ở `POST /giao/bao-phi` với `dia_chi_id`) · `DIA_CHI_CAN_CHU` 400 · `TEN_DIA_CHI_SAI` 400 · `MA_VI_TRI_SAI` 400 ·
`GHI_CHU_QUA_DAI` 400 (cùng `DIA_CHI_QUA_DAI`, `YEU_CAU_KHONG_HOP_LE`, `QUA_NHIEU_LAN`).
Bắt buộc đồng ý Chính sách (v50): `CHUA_DONG_Y` 403 — `POST /dang-nhap/xac-minh` (khách mới), `POST /don`, `POST /nhan-diem`, `POST /nhan-ma-bill`, `POST /qua/:id/doi`, `POST /gift-card/nhap` — MỘT lời cho mọi cửa ("Ghi chú v50").
Combo (v74): `COMBO_KHONG_HOP_LE` 400 (mã lạ, đang tắt, hết hạn, không bán ở App) · `COMBO_THIEU_O` 400 (thiếu / thừa / lặp ô) · `COMBO_MON_KHONG_DOI` 400 (món hoặc cỡ không có trong ô) ·
`COMBO_MON_NGUNG` 400 (món mặc định đã ngừng bán) · `COMBO_KHONG_GOP` 400 · `COMBO_CHI_VOUCHER_TIEN` 400 — riêng `COMBO_CHI_VOUCHER_TIEN` ở báo giá nằm trong `ma_giam_loi` / `voucher_loi[]` (vẫn 200).
Trong `ma_giam_loi.code` của báo giá: `MA_KHONG_TON_TAI` · `MA_KHONG_AP_DUNG` · `MA_KHONG_CO_MON` · `MA_KHONG_LOI_HON` · `MA_KHONG_AP_MON_THUONG` (v15).
Trong `voucher_loi[].code` của báo giá (v15): `VOUCHER_KHONG_TON_TAI` · `VOUCHER_CHINH_CHU` · `VOUCHER_DA_DUNG` · `VOUCHER_HET_HAN` · `VUOT_SO_VOUCHER` ·
`VOUCHER_SHIP_CAN_GIAO` · `MA_KHONG_AP_MON_THUONG` · `VOUCHER_CHUA_DU_DON` · `VOUCHER_PHAN_TRAM_FLASH` · `VOUCHER_PHAN_TRAM_HAI` · `VOUCHER_KHONG_CO_MON` ·
`VOUCHER_HET_MON` · `VOUCHER_DANG_GIU` · `MA_DON_GOC_KHONG_HOP_LE` · `VOUCHER_KHONG_GIAM` (v51) · `VOUCHER_TK_KHOA` (v68 — voucher của tài khoản đang bị quán khoá; KHÔNG phải tài khoản của bạn bị khoá).
`nhan-ma-bill` / `nhan-diem` dùng hàm quầy, thêm các mã: `THIEU_MA` 400 · `MA_KHONG_TON_TAI` 404 · `MA_DA_DUNG` 409 · `UU_DAI_DANG_TAT` 400 ·
`SDT_DA_NHAN` 400 · `DON_FLASH_KHONG_DIEM` 400 · `CAU_HINH_DIEM_SAI` 400 · `CHUA_CAU_HINH_NHOM` 500 · `MA_KHONG_GAN_DON` 400 · `KHONG_THAY_DON` 404 ·
`DON_DA_HUY` 400 · `DON_DA_HOAN` 400 · `DON_KHONG_HOP_LE` 400 · `BILL_CHUA_THANH_TOAN` 400 · `BILL_SDT_KHAC` 400 · `NHANDIEM_DANG_TAT` 400 ·
`MA_DA_NHAN_DIEM` 400 · `TICH_DIEM_DANG_TAT` 400 · `DON_KHONG_DU_DIEM` 400 · `KHONG_THEM_DIEM` 400 · `MA_TRUNG` 409 (không còn trả từ v15) ·
`CAN_TAO_TAI_KHOAN` 400 (v15) · `KHACH_DA_CO_TAI_KHOAN` 400 (v15) · `UU_DAI_CHUA_CO_MAU` 400 (v15) (cùng `MA_HET_HAN`, `SDT_KHONG_HOP_LE` ở trên). `MA_HET_HAN` của `nhan-ma-bill` ghi đúng số giờ của cài đặt hạn mã (bằng số giờ in trên bill). Hai cửa còn trả `CHUA_DONG_Y` 403 (v50) — trước khi giữ lượt.
Đổi quà (v31): `QUA_KHONG_CO` 404 · `QUA_DOI_O_QUAY` 403 · `KHONG_DU_DIEM` 400 · `HET_QUA` 409 (chỉ quầy) · `DA_DOI_ROI` 409 · `DOI_QUA_TAT` 403 (v57).
Lỗi máy bất ngờ ở hai cửa này → 500 `LOI_MAY_CHU` như mọi cửa (không lộ lời máy). App hiện nguyên `error`.

## Đã hẹn (chưa có — ghi vào khi xong, tăng PHIEN_BAN)
- **v7 — ĐÃ HẸN, chủ quán chốt 02.11 (làm TRƯỚC khai trương). Tên dưới đây là tên CHỐT: máy POS làm ĐÚNG tên này; App KH được làm trước
  theo mục này. Mỗi việc POS xong thì chuyển phần của nó lên bảng cửa, tăng PHIEN_BAN, ghi nhật ký. Thiết kế: thiet_ke/THIET_KE_DOT2.md.**
  - (QUA-1 đã xong ở v32 — VI-QUA-1: `/toi.khach.qua_chao_mung`, `/vi` loại `qua_chao_mung` / `qua_het_han` lên bảng cửa, xem "Ghi chú v32".)
  - (NAP-2 đã xong ở v17 — KH-NAP-1: `GET /goi-nap`, `GET /vi` lên bảng cửa; `POST /nap`, `GET /nap/:ma` BỎ, thay bằng dòng nạp trong `POST /don`.
    `GET /vi` loại `qua_chao_mung` / `qua_het_han` thêm ở v32.)
  - (TOPPING-1 đã xong ở v20: ghi chú nhanh theo TỪNG món nằm trong `/menu` `ghi_chu_nhanh[]` — BỎ cửa `GET /ghi-chu-nhanh`; `ghi_chu` của dòng giỏ có từ v5.)
- Đánh giá Google: ĐÃ XONG ở v29 (3 cửa `/danh-gia`, xem "Ghi chú v29"); đọc / trả lời đánh giá bằng API Google KHÔNG làm.
- (DONG-Y-1 bắt buộc đồng ý đã bật ở v50 — DONG-Y-2, xem "Ghi chú v50".)
- **ĐÃ HẸN — App iPhone (KH-IOS), chủ quán chốt 01.12.2026 17:20 ("1a 2a 3a", thư `TRA_LOI_POS_01122026c.md`). Tên dưới đây là tên CHỐT: máy POS làm ĐÚNG
  tên này; App KH / App iPhone làm trước theo mục này (POS giả). Ba việc làm trên nhánh riêng, gộp sớm nhất tối CN 06.12; mỗi việc gộp thì chuyển lên bảng cửa,
  lấy PHIEN_BAN KẾ TIẾP (sau v26), ghi nhật ký. Mã lỗi dùng lại mã có sẵn trong `loi.js` khi cùng tình huống. Mỗi việc có công tắc tắt trong Cài đặt POS:
  đang tắt → cửa trả 404 `KHONG_TIM_THAY` (App ẩn nút).**
  - (XOA-TK-1 đã xong ở v40 — `GET /toi/truoc-khi-xoa`, `POST /toi/xoa-tai-khoan` lên bảng cửa, đúng tên đã hẹn; xem "Ghi chú v40".)
  - (THONG-BAO-1 đã xong ở v38 — ba cửa `/thiet-bi` lên bảng cửa, xem "Ghi chú v38".)
  - (WALLET-1 đã xong ở v41 — `GET /the-vi` lên bảng cửa, xem "Ghi chú v41".)

## Phần máy đọc
<!-- HOP_DONG_MAY_DOC -->
```json
{
  "phien_ban": 75,
  "goc": "/api/kh",
  "cua": [
    { "pt": "POST", "duong": "/dang-nhap/xin-ma", "token": false, "tra": ["lay_ma_tai_quay"] },
    { "pt": "POST", "duong": "/dang-nhap/xac-minh", "token": false, "tra": ["token", "khach.sdt", "khach.ten", "khach.ngay_tao", "khach.xung_ho", "khach.dia_chi", "khach.ngay_sinh", "khach.email", "khach.gioi_tinh"] },
    { "pt": "POST", "duong": "/dang-nhap/passkey/bat-dau", "token": false, "tra": ["tuy_chon"] },
    { "pt": "POST", "duong": "/dang-nhap/passkey/xong", "token": false, "tra": ["token", "khach.sdt", "khach.ten", "khach.ngay_tao", "khach.xung_ho", "khach.dia_chi", "khach.ngay_sinh", "khach.email", "khach.gioi_tinh", "passkey_id"] },
    { "pt": "POST", "duong": "/passkey/dang-ky/bat-dau", "token": true, "tra": ["tuy_chon"] },
    { "pt": "POST", "duong": "/passkey/dang-ky/xong", "token": true, "tra": ["passkey.id", "passkey.ten_may", "passkey.bat_luc", "passkey.dung_luc"] },
    { "pt": "GET", "duong": "/passkey", "token": true, "tra": ["data[].id", "data[].ten_may", "data[].bat_luc", "data[].dung_luc"] },
    { "pt": "DELETE", "duong": "/passkey/:id", "token": true, "tra": [] },
    { "pt": "GET", "duong": "/hang", "token": false, "tra": ["data[].id", "data[].ten", "data[].phan_tram", "data[].phan_tram_nhom_dac_biet", "data[].chi_cap", "data[].goi[].so_thang", "data[].goi[].gia", "data[].thu_bac", "data[].gia_the", "data[].thu_tu", "data[].quyen_loi", "data[].anh"] },
    { "pt": "GET", "duong": "/quan", "token": false, "tra": ["ten", "dia_chi", "dien_thoai", "zalo", "email", "ban_do", "ten_ho_kd", "so_dkhkd", "ngay_cap_dkhkd", "noi_cap_dkhkd", "ma_so_thue", "nguoi_dai_dien", "ma_bill.do_dai", "ma_bill.nhom"] },
    { "pt": "GET", "duong": "/gio-vang", "token": false, "tra": ["dang_chay", "bat_dau", "ket_thuc", "phan_tram", "mon", "gia_mon"] },
    { "pt": "GET", "duong": "/gio-hoat-dong", "token": false, "tra": ["bay_gio", "dang_mo", "nhan_don", "hom_nay", "mo_lai_luc", "thong_bao", "lich_tuan[].thu", "lich_tuan[].mo", "lich_tuan[].dong", "lich_tuan[].nghi", "ngay_nghi", "bao_nghi"] },
    { "pt": "GET", "duong": "/chuong-trinh", "token": false, "tra": ["data[].ma", "data[].ten", "data[].mo_ta", "data[].loai", "data[].dang_bat", "data[].kieu", "data[].kenh", "data[].anh", "data[].bat_dau", "data[].ket_thuc"] },
    { "pt": "GET", "duong": "/quang-cao", "token": false, "tra": ["bay_gio", "data[].id", "data[].chu_dai", "data[].tieu_de", "data[].phu", "data[].chu_nut", "data[].dich", "data[].ma_mon", "data[].tu_gio", "data[].den_gio", "data[].uu_tien"] },
    { "pt": "GET", "duong": "/toi", "token": true, "tra": ["khach.sdt", "khach.ten", "khach.ngay_tao", "khach.xung_ho", "khach.dia_chi", "khach.ngay_sinh", "khach.email", "khach.gioi_tinh", "khach.qr", "khach.hang.id", "khach.hang.ten", "khach.hang.phan_tram", "khach.hang.phan_tram_nhom_dac_biet", "khach.hang.het_han", "khach.so_du_vi", "khach.qua_chao_mung.so_tien", "khach.qua_chao_mung.het_han", "khach.co_mat_khau", "khach.co_pin", "khach.gioi_thieu.ma", "khach.gioi_thieu.da_moi", "khach.gioi_thieu.da_thuong_thang", "khach.gioi_thieu.tran_thang", "khach.gioi_thieu.bat", "khach.hoa_don", "khach.dong_y_phien_ban", "khach.the_vi", "khach.dia_chi_ds[].id", "khach.dia_chi_ds[].ten", "khach.dia_chi_ds[].dia_chi", "khach.dia_chi_ds[].chu", "khach.dia_chi_ds[].phuong", "khach.dia_chi_ds[].ma_vi_tri", "khach.dia_chi_ds[].ghi_chu", "khach.dia_chi_ds[].mac_dinh"] },
    { "pt": "POST", "duong": "/toi/dong-y", "token": true, "tra": ["dong_y_phien_ban"] },
    { "pt": "POST", "duong": "/toi/dia-chi", "token": true, "tra": ["dia_chi_ds[].id", "dia_chi_ds[].ten", "dia_chi_ds[].dia_chi", "dia_chi_ds[].chu", "dia_chi_ds[].phuong", "dia_chi_ds[].ma_vi_tri", "dia_chi_ds[].ghi_chu", "dia_chi_ds[].mac_dinh", "dia_chi"] },
    { "pt": "PUT", "duong": "/toi/dia-chi/:id", "token": true, "tra": ["dia_chi_ds[].id", "dia_chi_ds[].ten", "dia_chi_ds[].dia_chi", "dia_chi_ds[].chu", "dia_chi_ds[].phuong", "dia_chi_ds[].ma_vi_tri", "dia_chi_ds[].ghi_chu", "dia_chi_ds[].mac_dinh", "dia_chi"] },
    { "pt": "DELETE", "duong": "/toi/dia-chi/:id", "token": true, "tra": ["dia_chi_ds[].id", "dia_chi_ds[].ten", "dia_chi_ds[].dia_chi", "dia_chi_ds[].chu", "dia_chi_ds[].phuong", "dia_chi_ds[].ma_vi_tri", "dia_chi_ds[].ghi_chu", "dia_chi_ds[].mac_dinh", "dia_chi"] },
    { "pt": "PUT", "duong": "/toi", "token": true, "tra": ["khach.sdt", "khach.ten", "khach.ngay_tao", "khach.xung_ho", "khach.dia_chi", "khach.ngay_sinh", "khach.email", "khach.gioi_tinh"] },
    { "pt": "POST", "duong": "/gia-han", "token": true, "tra": ["token", "het_han"] },
    { "pt": "GET", "duong": "/menu", "token": "tuy_chon", "tra": ["data[].ma", "data[].ten", "data[].nhom", "data[].nhom_ten", "data[].nhom_thu_tu", "data[].gia", "data[].con_hang", "data[].ton_cu", "data[].ton_luc", "data[].gia_hang[].hang_id", "data[].gia_hang[].gia", "data[].dot", "data[].gia_dot", "data[].uu_dai", "data[].uu_dai_gv_sap", "data[].uu_dai_dot", "data[].nhu_cau", "data[].the_chat", "data[].mo_ta", "data[].cong_dung", "data[].thanh_phan", "data[].anh", "data[].ghi_chu_nhanh", "data[].topping", "data[].co", "data[].moi", "data[].gioi_thieu", "data[].youtube", "data[].nhan", "data[].he_so_diem", "data[].nhan_diem_dot", "combo", "nhu_cau_ds[].id", "nhu_cau_ds[].ten", "nhu_cau_ds[].anh", "nhu_cau_ds[].icon", "nhu_cau_ds[].thu_tu", "nhom_ds[].ma", "nhom_ds[].ten", "nhom_ds[].anh", "nhom_ds[].thu_tu", "o_co_dinh.tat_ca", "o_co_dinh.nap", "o_co_dinh.the", "o_co_dinh.ban_chay", "o_co_dinh.moi", "o_co_dinh.hot", "o_co_dinh.dac_biet", "o_co_dinh.uu_dai", "topping_toi_da_phan"] },
    { "pt": "GET", "duong": "/diem", "token": true, "tra": ["points", "history", "history[].id", "history[].type", "history[].points", "history[].order_id", "history[].expires_at", "history[].reason", "history[].created_at"] },
    { "pt": "GET", "duong": "/qua", "token": true, "tra": ["diem", "data[].id", "data[].ten", "data[].loai", "data[].diem", "data[].du_diem", "data[].con", "data[].mo_ta", "data[].doi_o", "data[].anh"] },
    { "pt": "POST", "duong": "/qua/:id/doi", "token": true, "tra": ["data.ma", "data.loai", "data.ten", "data.het_han", "data.diem_da_tru", "data.diem_con"] },
    { "pt": "GET", "duong": "/qua-da-doi", "token": true, "tra": ["data[].id", "data[].ten", "data[].loai", "data[].diem", "data[].ma", "data[].het_han", "data[].tao_luc", "data[].nhan_luc", "data[].hoan_luc", "data[].trang_thai"] },
    { "pt": "GET", "duong": "/voucher", "token": true, "tra": ["data", "data[].code", "data[].reward_name", "data[].discount_type", "data[].discount_value", "data[].expires_at", "data[].status", "data[].min_order", "data[].giam_ship", "data[].nguon", "ma_khach_moi"] },
    { "pt": "GET", "duong": "/goi-nap", "token": false, "tra": ["data[].ma", "data[].ten", "data[].tra", "data[].vao", "data[].anh"] },
    { "pt": "GET", "duong": "/gift-card", "token": false, "tra": ["menh_gia[].ma", "menh_gia[].ten", "menh_gia[].khach_tra", "menh_gia[].vao_tk"] },
    { "pt": "GET", "duong": "/gift-card/da-mua", "token": true, "tra": ["data[].ma_the", "data[].menh_gia", "data[].mua_luc", "data[].trang_thai", "data[].het_han_nhap"] },
    { "pt": "POST", "duong": "/gift-card/nhap", "token": true, "tra": ["vao_tk", "so_du_vi", "da_nhap_truoc"] },
    { "pt": "GET", "duong": "/vi", "token": true, "tra": ["trang", "con_nua", "qua_chao_mung.so_tien", "qua_chao_mung.het_han", "data[].ngay", "data[].loai", "data[].so_tien", "data[].thuong", "data[].ma_don", "data[].ghi_chu"] },
    { "pt": "GET", "duong": "/don", "token": true, "tra": ["trang", "con_nua", "data[].ma", "data[].so_hd", "data[].ngay", "data[].tong", "data[].da_tra", "data[].trang_thai", "data[].thanh_toan", "data[].tien_trinh", "data[].qr", "data[].tien_ve_cho_doi_soat", "data[].tien_ve_da_cong_vi", "data[].thong_bao_tien_ve", "data[].hoan_vao_tai_khoan", "data[].hoan_vao_tai_khoan_mot_phan", "data[].den_bu", "data[].ly_do_huy", "data[].hoan_ngoai", "data[].cach_tra", "data[].giu_vi", "data[].con_lai", "data[].kenh", "data[].cach_nhan", "data[].tra", "data[].so_mon", "data[].mon_dau", "data[].giam", "data[].giao"] },
    { "pt": "GET", "duong": "/don/:ma", "token": true, "tra": ["don.ma", "don.so_hd", "don.ngay", "don.tong", "don.da_tra", "don.trang_thai", "don.thanh_toan", "don.tien_trinh", "don.qr", "don.tien_ve_cho_doi_soat", "don.tien_ve_da_cong_vi", "don.thong_bao_tien_ve", "don.hoan_vao_tai_khoan", "don.hoan_vao_tai_khoan_mot_phan", "don.den_bu", "don.ly_do_huy", "don.hoan_ngoai", "don.mon[].ma", "don.mon[].ten", "don.mon[].co", "don.mon[].so_luong", "don.mon[].don_gia", "don.mon[].thanh_tien", "don.mon[].ghi_chu", "don.cach_tra", "don.giu_vi", "don.con_lai", "don.kenh", "don.cach_nhan", "don.tra", "don.so_mon", "don.mon_dau", "don.giam", "don.giao", "don.tra_qua_chao_mung", "don.da_tra_sau_hoan", "don.hoa_don[].loai", "don.hoa_don[].trai", "don.hoa_don[].phai", "don.hoa_don[].dam", "don.hoa_don[].gach", "don.hoa_don[].ghi_chu"] },
    { "pt": "POST", "duong": "/nhan-ma-bill", "token": true, "tra": ["data.voucher_code", "data.discount_type", "data.discount_value", "data.mo_ta"] },
    { "pt": "POST", "duong": "/nhan-diem", "token": true, "tra": [] },
    { "pt": "POST", "duong": "/nhap-ma-bill", "token": true, "tra": ["diem", "he_so", "ly_do_diem", "tien_thua", "so_du_vi", "tong_diem", "het_han_luc", "da_nhan_truoc", "ma_don"] },
    { "pt": "PUT", "duong": "/pin", "token": true, "tra": [] },
    { "pt": "POST", "duong": "/gio/bao-gia", "token": true, "tra": ["dong[].ma", "dong[].co", "dong[].so_luong", "dong[].don_gia", "dong[].thanh_tien", "tam_tinh", "giam[].loai", "giam[].so_tien", "phi_giao", "tong", "ma_giam_loi", "voucher_loi", "qua_chao_mung_dung_duoc", "vouchers_xet", "diem_du_kien"] },
    { "pt": "POST", "duong": "/don", "token": true, "tra": ["ma_don", "so_hd", "tong", "giu_vi", "con_lai", "tien_trinh", "qr.chuoi", "qr.het_han", "trung", "tra_qua_chao_mung"] },
    { "pt": "POST", "duong": "/don/:ma/huy", "token": true, "tra": ["ma_don", "tien_trinh"] },
    { "pt": "GET", "duong": "/giao/cai-dat", "token": false, "tra": ["mo", "dang_nhan", "gio_nhan", "km_toi_da", "goi_y", "chu_khong_hoan"] },
    { "pt": "GET", "duong": "/giao/dia-chi", "token": true, "tra": ["goi_y", "data"] },
    { "pt": "POST", "duong": "/giao/bao-phi", "token": true, "tra": ["ma_bao_phi", "phi", "km", "het_han", "dia_chi", "dia_chi_ahamove", "can_xac_nhan", "toa_do", "giam_ma_ahamove"] },
    { "pt": "GET", "duong": "/danh-gia", "token": true, "tra": ["moi.link", "moi.cau_moi", "moi.moi_luc", "moi.het_han", "moi.da_mo"] },
    { "pt": "POST", "duong": "/danh-gia/mo", "token": true, "tra": ["link"] },
    { "pt": "POST", "duong": "/danh-gia/da-danh-gia", "token": true, "tra": [] },
    { "pt": "GET", "duong": "/thiet-bi/khoa-web", "token": true, "tra": ["khoa_cong_khai"] },
    { "pt": "POST", "duong": "/thiet-bi", "token": true, "tra": ["id"] },
    { "pt": "DELETE", "duong": "/thiet-bi/:id", "token": true, "tra": ["da_xoa"] },
    { "pt": "GET", "duong": "/thong-bao", "token": true, "tra": ["data[].id", "data[].nhom", "data[].tieu_de", "data[].noi_dung", "data[].luc", "data[].het_han", "data[].mo"] },
    { "pt": "GET", "duong": "/thong-bao/chung", "token": false, "tra": ["data[].id", "data[].nhom", "data[].tieu_de", "data[].noi_dung", "data[].luc", "data[].het_han", "data[].mo"] },
    { "pt": "POST", "duong": "/thong-bao/:id/cham", "token": false, "tra": [] },
    { "pt": "GET", "duong": "/ma-san-sale", "token": false, "tra": ["data[].ma", "data[].mo_ta", "data[].het_han", "data[].con_luot"] },
    { "pt": "GET", "duong": "/the-vi", "token": true, "tep": "application/vnd.apple.pkpass", "tra": [] },
    { "pt": "PUT", "duong": "/mat-khau", "token": true, "tra": ["token"] },
    { "pt": "POST", "duong": "/dang-nhap/mat-khau", "token": false, "tra": ["token", "khach.sdt", "khach.ten", "khach.ngay_tao", "khach.xung_ho", "khach.dia_chi", "khach.ngay_sinh", "khach.email", "khach.gioi_tinh"] },
    { "pt": "GET", "duong": "/toi/truoc-khi-xoa", "token": true, "tra": ["so_du_vi", "qua_chao_mung", "diem", "voucher_chua_dung", "the.hang_ten", "the.het_han", "goi_tra_truoc_con", "don_dang_lam", "chan", "qua_hien_vat_cho_nhan"] },
    { "pt": "POST", "duong": "/toi/xoa-tai-khoan", "token": true, "tra": ["da_xoa"] }
  ],
  "ma_loi": ["EMAIL_SAI", "GIOI_TINH_SAI", "HOA_DON_SAI", "HOA_DON_DANG_TAT", "KH_CHUA_CAU_HINH", "KH_TOKEN_SAI", "SDT_KHONG_HOP_LE", "QUA_NHIEU_LAN", "MA_SAI", "MA_HET_HAN", "CAN_TEN", "TEN_KHONG_HOP_LE", "XUNG_HO_SAI", "DIA_CHI_QUA_DAI",
    "KHONG_THAY_DON", "KHONG_TIM_THAY", "YEU_CAU_KHONG_HOP_LE", "LOI_MAY_CHU", "KHO_BAN",
    "PIN_KHONG_HOP_LE", "PIN_KHONG_KHOP", "PIN_DA_CO", "KHACH_KHONG_TON_TAI",
    "THIEU_MA", "MA_KHONG_TON_TAI", "MA_DA_DUNG", "UU_DAI_DANG_TAT", "SDT_DA_NHAN", "DON_FLASH_KHONG_DIEM", "CAU_HINH_DIEM_SAI", "CHUA_CAU_HINH_NHOM",
    "MA_KHONG_GAN_DON", "DON_DA_HUY", "DON_DA_HOAN", "DON_KHONG_HOP_LE", "BILL_CHUA_THANH_TOAN", "BILL_SDT_KHAC", "NHANDIEM_DANG_TAT", "MA_DA_NHAN_DIEM",
    "TICH_DIEM_DANG_TAT", "DON_KHONG_DU_DIEM", "KHONG_THEM_DIEM", "MA_TRUNG",
    "NGOAI_GIO", "QUA_GIO_NHAN_DON", "HET_HANG", "MON_KHONG_BAN", "KHOA_GUI_SAI", "KHOA_GUI_DA_DUNG", "DANG_XU_LY", "GIA_DA_DOI",
    "VI_KHONG_DU", "CACH_KHONG_KHOP", "CHUA_CO_PIN", "PIN_SAI", "PIN_DANG_KHOA", "DA_TRA_GOI_QUAN", "PAYOS_CHUA_CAU_HINH", "PAYOS_LOI",
    "MA_KHONG_AP_DUNG", "MA_KHONG_CO_MON", "MA_KHONG_LOI_HON", "NGAY_SINH_SAI", "NGAY_SINH_DA_CO",
    "NHIEU_THE", "HANG_CHI_CAP", "GOI_HANG_KHONG_BAN", "DA_CO_HANG_CAO_HON",
    "VOUCHER_KHONG_TON_TAI", "VOUCHER_CHINH_CHU", "VOUCHER_DA_DUNG", "VOUCHER_HET_HAN", "VUOT_SO_VOUCHER", "VOUCHER_SHIP_CAN_GIAO", "MA_KHONG_AP_MON_THUONG",
    "VOUCHER_CHUA_DU_DON", "VOUCHER_PHAN_TRAM_FLASH", "VOUCHER_PHAN_TRAM_HAI", "VOUCHER_KHONG_CO_MON", "VOUCHER_HET_MON", "VOUCHER_DANG_GIU", "MA_DON_GOC_KHONG_HOP_LE", "VOUCHER_KHONG_GIAM", "VOUCHER_TK_KHOA",
    "CAN_TAO_TAI_KHOAN", "KHACH_DA_CO_TAI_KHOAN", "UU_DAI_CHUA_CO_MAU",
    "THE_KHONG_TRA_VI", "NAP_KHONG_GOP", "NAP_CHI_TIEN_MAT_QR", "GOI_NAP_KHONG_CO",
    "TOPPING_KHONG_CHO_MON", "TOPPING_SO_PHAN", "TOPPING_KHONG_BAN_RIENG", "CO_KHONG_BAN",
    "BAO_PHI_KHONG_HOP_LE", "BAO_PHI_DA_DUNG", "BAO_PHI_HET_HAN", "GIAO_THIEU_NGUOI_NHAN", "MA_AHA_DA_HET", "AHAMOVE_CHUA_CAI", "NGOAI_GIO_GIAO", "CHUA_CAI_DIEM_LAY",
    "DIA_CHI_PHAI_CHON_GOI_Y", "GOI_Y_KHONG_CO", "DIA_CHI_TRONG", "QUA_KHOANG_CACH", "AHAMOVE_PHI_0", "AHAMOVE_LOI", "AHAMOVE_KHOA_SAI",
    "MAT_KHAU_SAI", "MAT_KHAU_YEU", "MAT_KHAU_TRUNG_SDT", "CAN_MAT_KHAU_CU", "CAN_PIN_CU",
    "QUA_KHONG_CO", "QUA_DOI_O_QUAY", "KHONG_DU_DIEM", "HET_QUA", "DA_DOI_ROI", "DOI_QUA_TAT",
    "GIFT_KHONG_GOP", "GIFT_KHONG_BAN", "GIFT_TRA_TIEN_THAT", "GIFT_KM_HET_LUOT", "GIFT_KHONG_CO", "GIFT_DA_NHAP", "GIFT_DA_HUY", "GIFT_HET_HAN",
    "XAC_NHAN_SAI", "CON_DON_DANG_LAM", "TK_GIA_DINH", "THE_VI_CHUA_CAI",
    "QUA_SO_DIA_CHI", "DIA_CHI_KHONG_CO", "DIA_CHI_CAN_CHU", "TEN_DIA_CHI_SAI", "MA_VI_TRI_SAI", "GHI_CHU_QUA_DAI", "CHUA_DONG_Y",
    "MA_SAI_DANG", "DON_DA_TICH_DIEM", "TK_BI_KHOA",
    "PASSKEY_HET_HAN", "PASSKEY_SAI", "PASSKEY_KHONG_CON", "PASSKEY_KHONG_CO", "PASSKEY_QUA_SO",
    "COMBO_KHONG_HOP_LE", "COMBO_THIEU_O", "COMBO_MON_KHONG_DOI", "COMBO_MON_NGUNG", "COMBO_KHONG_GOP", "COMBO_CHI_VOUCHER_TIEN"]
}
```
<!-- HET HOP_DONG_MAY_DOC -->

## Nhật ký
- v1 · 28.10.2026 · Bản đầu, ghi đúng code POS b1f8299 (chat App KH soạn, chat POS đặt vào kho). Chat POS đối chiếu code trước khi đặt:
  thêm 8 mã lỗi có thật của `nhan-ma-bill` / `nhan-diem` và dòng "Lỗi đã biết" (500 không `code`).
- v2 · 29.10.2026 · KH-API-2: thêm `GET /hang`, `GET /gio-vang`, `GET /gio-hoat-dong` (không cần token); `/toi` thêm `hang`, `so_du_vi`;
  `/menu` thêm `gia_hang`; thêm 12 mã lỗi có thật của `nhan-ma-bill` / `nhan-diem`; hạn `nhan-ma-bill` theo cài đặt hạn mã; bỏ dòng "Lỗi đã
  biết" (code đã trả `LOI_MAY_CHU`). Không đổi / xoá trường cũ — App v1 chạy nguyên. Bài thử `cong_cu/thu_HOPDONG_KH.js` canh từ bản này.
- v3 · 30.10.2026 · KH-API-3: `GET /menu` token KHÔNG bắt buộc (khối máy đọc `"token": "tuy_chon"`; không token ≤ 300 lần / phút / IP); xác minh
  nhận `xung_ho` (BẮT BUỘC với khách mới) + `dia_chi`, mã đúng + `CAN_TEN` sống thêm 10 phút một lần; `/toi`, `PUT /toi`, xác minh trả thêm
  `xung_ho`, `dia_chi`; `PUT /toi` sửa được `ten` / `xung_ho` / `dia_chi`; thêm `POST /gia-han`; mã lỗi `XUNG_HO_SAI`, `DIA_CHI_QUA_DAI`. Không
  xoá / đổi tên trường cũ. **Báo App KH:** App bản cũ (chỉ có ô Tên) KHÔNG tạo được khách MỚI nữa (luôn `CAN_TEN`) — App cần ô Cách xưng hô
  trước khai trương (chủ quán chốt 30.10); khách cũ trên App bản cũ vẫn đăng nhập, xem, sửa tên như trước. Chữ (chủ quán duyệt 30.10, không
  đổi code): Địa chỉ đổi sang `https://www.pos-tuquyduong.io.vn/api/kh`; mục Giờ vàng ghi rõ dạng giờ `bat_dau` / `ket_thuc` và khung qua nửa đêm.
- v4 · 31.10.2026 · KH-SP-1: `GET /menu` mỗi món thêm `nhu_cau[]`, `the_chat[]`, `mo_ta`, `cong_dung`, `thanh_phan`, `anh` (luôn `null`); danh sách mã nhu
  cầu / thể chất và giới hạn ký tự ghi ở "Ghi chú v4". Không xoá / đổi tên trường cũ — App v3 bỏ qua trường lạ là chạy nguyên.
- v5 · 31.10.2026 · KH-MUA-1: đặt đơn App nhận tại quán — thêm `POST /gio/bao-gia`, `POST /don`, `POST /don/:ma/huy`; `GET /don` thêm `tien_trinh`,
  `qr`, `tien_ve_cho_doi_soat` và gồm cả đơn App chưa trả; `GET /don/:ma` nhận mã đơn App, thêm `tien_trinh`, `qr`, `tien_ve_cho_doi_soat`, `mon[].ma`.
  Mã lỗi mới của đặt đơn (thay tên đã hẹn `NGOAI_GIO_HOAT_DONG` bằng `NGOAI_GIO` + `QUA_GIO_NHAN_DON`, đã báo App ở TRA_LOI_POS_31102026). Chủ quán
  duyệt 31.10: `tong_da_xem` + 409 `GIA_DA_DOI` kèm `bao_gia`; "Trả lời 4xx của POST /don không giữ khoá gửi — gửi lại cùng khoa_gui được xử lý như
  lần đầu." Không xoá / đổi tên trường cũ.
- v6 · 02.11.2026 · GIO-VN-1: giờ CŨ lưu theo giờ quốc tế / có dấu cách đã đổi sang giờ Việt Nam `YYYY-MM-DDTHH:mm:ss` (bước nâng cấp 012) và mọi
  chỗ ghi giờ của POS đều qua `getNow` — bỏ câu "Lỗi đã biết" ở mục Chung · Giờ. Không đổi cửa, không đổi trường.
- v7 · 03.11.2026 · HD-KH-1: `GET /don/:ma` thêm `hoa_don[]` (dòng tờ giao khách dựng bằng cùng hàm hoá đơn quầy; dòng `gio` của đơn App có `phai` rỗng — không lộ tên nhân viên); `GET /don/:ma` và mỗi đơn của `GET /don`
  thêm `cach_tra`, `giu_vi`, `con_lai` (đơn App; đơn quầy `null`). Không xoá / đổi tên trường cũ. Chuyển dòng HD-KH-1 từ "Đã hẹn" lên bảng cửa.
- v8 · 04.11.2026 · SEPAY-1: QR chuyển khoản đi qua SePay (POS tự dựng VietQR; `qr.chuoi` là chuỗi VietQR chuẩn NAPAS, vẽ như cũ), payOS giữ làm
  dự phòng bằng công tắc ở máy chủ. KHÔNG đổi trường, mã lỗi, HTTP: `PAYOS_CHUA_CAU_HINH` / `PAYOS_LOI` giữ tên, chỉ đổi câu `error` (bỏ chữ
  "payOS"). Với SePay gần như không còn 502 (tạo QR không gọi mạng). App không phải sửa gì.
- v9 · 04.11.2026 · CT-1a: `GET /chuong-trinh` (không token, thêm vào bảng cửa); `khach.ngay_sinh` ở `/toi`, `PUT /toi`, xác minh; `PUT /toi` nhận thêm `ngay_sinh`
  (MỘT lần). Mã lỗi mới `NGAY_SINH_SAI` 400, `NGAY_SINH_DA_CO` 409. Không xoá / đổi tên trường cũ — App v8 bỏ qua trường lạ là chạy nguyên. Hai dòng CT-1a
  đã chuyển khỏi "Đã hẹn".
- v10 · 05.11.2026 · HANG-1 (phần HANG-1 của "Đã hẹn — v7", đúng tên đã hẹn): `GET /hang` mỗi hạng thêm `chi_cap`, `goi[] { so_thang, gia }`, `thu_bac`;
  `gia_the` đổi nghĩa = giá gói ngắn nhất, `null` khi chỉ cấp / chưa gói nào bán (giữ một đợt); xếp theo `thu_bac`. `/toi.khach.hang` = hạng CAO NHẤT
  còn hạn, `het_han` `null` khi không thời hạn. Không xoá / đổi tên trường cũ. (Viết là v7 trên nhánh; chat gộp 05.11 đổi thành v10 sau v7 HD-KH-1 · v8 SEPAY-1 · v9 CT-1a.)
- v11 · 05.11.2026 · CK-NOIDUNG-1 (máy viết v10; chat gộp 05.11 đổi thành v11 sau v10 HANG-1): `GET /don`, `GET /don/:ma`, `POST /don` thêm
  `so_hd` (số hoá đơn POS `APP0016` / `HD0016` / mã cũ `012`, `null` khi đơn App chưa được cấp số) — `ma` / `ma_don` giữ nguyên; `GET /don`, `GET /don/:ma`
  thêm `tien_ve_da_cong_vi` (tiền về sau khi đơn App đã huỷ / hết hạn, hoặc đúng hạn mà đơn hỏng, được tự cộng vào tài khoản khách — chủ quán 05.11)
  và `thong_bao_tien_ve` (câu App hiện nguyên cho khách); câu "Luật 4xx" của `POST /don`
  sửa chữ cho khớp code (ngoại lệ 401, 409 `KHO_BAN`, 409 `KHOA_GUI_DA_DUNG` — yêu cầu App KH 05.11 mục 3), câu "Tiền về muộn" viết lại theo hành vi mới.
  Hoá đơn (`hoa_don[]`) đơn trả chuyển khoản có thêm dòng `loai: "ma_gd"` (mã giao dịch ngân hàng). Không xoá / đổi tên trường cũ — App v10 bỏ qua trường lạ là chạy nguyên.
- v12 · 07.11.2026 · KH-TOMTAT-1: `GET /don` (mỗi đơn) và `GET /don/:ma` thêm `kenh`, `cach_nhan`, `tra[] { cach, so_tien }`, `so_mon`, `mon_dau`, `giam` —
  tóm tắt đơn tính bằng CÙNG hàm với hoá đơn quầy (`dungThanhToan`, `tinhGiam` ở routes/hoaDon.js). Không xoá / đổi tên trường cũ — App v11 bỏ qua trường lạ là chạy nguyên.
- v13 · 09.11.2026 · KH-THE-1: mua thẻ hạng trên App — dòng `{ loai: "the", hang_id, so_thang }` trong `mon[]` của `POST /gio/bao-gia` / `POST /don`
  (chung giỏ với đồ uống, trả một lần); hạng lên ngay lúc đơn được ghi đã thu; `dong[]` / `mon[]` / `hoa_don[]` dòng thẻ có `loai: "the"`; giỏ không có đồ
  uống bán mọi giờ và đã thu là `xong`; `GET /hang` thêm `quyen_loi[]`; mã lỗi mới `NHIEU_THE`, `HANG_CHI_CAP`, `GOI_HANG_KHONG_BAN`, `DA_CO_HANG_CAO_HON`
  (mã quầy). Ghi bù phần NAP-1: đơn trả bằng ví vẫn có điểm; đơn nạp hiện trong `GET /don`, 0 điểm. Không xoá / đổi tên trường cũ — App v12 bỏ qua
  trường lạ là chạy nguyên (giỏ chỉ đồ uống băm khoá gửi y như cũ).
- v14 · 12.11.2026 · HUY-1 (máy viết v14; chat chỉnh số lúc gộp nếu có bản khác chen trước): `GET /don` (mỗi đơn) và `GET /don/:ma` thêm
  `hoan_vao_tai_khoan` (đơn `da_huy`: tiền đã hoàn vào tài khoản chính khách — quán huỷ đơn thì hoàn TOÀN BỘ số đã trả vào tài khoản) và `ly_do_huy`
  (nhãn ngắn lý do quán huỷ, không có ghi chú nội bộ). Không xoá / đổi tên trường cũ — App v13 bỏ qua trường lạ là chạy nguyên.
- v15 · 12.11.2026 · VOUCHER-2 (máy viết v14; chat gộp 13.11 đổi v15 vì HUY-1 gộp trước): `GET /voucher` mỗi dòng thêm `mo_ta`, `nguon`, `kieu` + cột luật mã (`min_order`, `giam_ship`, `ap_dung`, `chinh_chu`);
  `POST /gio/bao-gia` / `POST /don` nhận `vouchers[]` (nhiều voucher một đơn + một mã chung), báo giá thêm `voucher_loi[]`, `giam[]` thêm `loai` `voucher` /
  `voucher_ship` kèm `ma`; mã / voucher không áp lên thẻ hạng (`MA_KHONG_AP_MON_THUONG`); 11 mã lỗi voucher; `nhan-ma-bill` chỉ cho tài khoản tạo sau lúc in
  bill, phát voucher MỚI theo mẫu (`data.voucher_code` = mã mới, thêm `data.mo_ta`, `data.kieu`, `data.ap_dung`; `data.scope` theo mẫu `ship` · `item` · `order`;
  lỗi `CAN_TAO_TAI_KHOAN`, `KHACH_DA_CO_TAI_KHOAN`, `UU_DAI_CHUA_CO_MAU`);
  `hoa_don[]` thêm dòng `voucher`, `giam_ship`; (14.11, chủ quán Q16 / Q17) đơn chờ chuyển khoản giữ voucher (`VOUCHER_DANG_GIU`), `GET /voucher` lọc bằng
  ĐÚNG phép lúc bán, thêm mã `MA_DON_GOC_KHONG_HOP_LE` vào danh sách; (14.11, chủ quán Q18 / Q21) `nhan-ma-bill` nhận cả hồ sơ tạo trong 30 phút trước
  bill của chính SĐT chưa có đơn trước (đơn đã huỷ không tính — Q23); (15.11, chủ quán Q24) hai voucher theo món cùng món: voucher sau chỉ giảm
  phần còn lại của các món đó, hết món → `VOUCHER_HET_MON`. Không xoá / đổi tên trường cũ — App v13 gửi
  `ma_giam` (kể cả mã voucher) chạy như trước; giỏ không `vouchers` băm khoá gửi y như cũ.
- v16 · 13.11.2026 · QC-APP-1 (máy viết v16 — v15 đã dành cho VOUCHER-2; chat chỉnh số lúc gộp nếu có bản khác chen trước): cửa mới `GET /quang-cao` (không token, chung trần
  lượt với `/menu`) — dải quảng cáo + banner Trang chủ do chủ quán gõ ở POS, lọc theo NGÀY hôm nay (giờ VN), khung giờ App tự so với `bay_gio`; dòng Giờ vàng tự động
  `id: "gio_vang"` khi quán bật công tắc; món đã tắt → `dich: "menu"`. Không có mã lỗi mới, không xoá / đổi tên trường cũ — App v14 không gọi cửa này là chạy nguyên.
- v17 · 15.11.2026 · KH-NAP-1: khách tự nạp trên App = dòng `{ loai: "nap", ma_goi, so_luong? }` trong `mon[]` của `POST /gio/bao-gia` / `POST /don` (đơn riêng,
  chỉ `cach_tra: "qr"`, mọi giờ, đi đúng đường nạp quầy); cửa mới `GET /goi-nap` (không token, chung lượt `/menu`) và `GET /vi` (token, lịch sử tài khoản);
  thẻ hạng chỉ trả tiền thật (`vi` / `vi_qr` → `THE_KHONG_TRA_VI`); tiền QR về muộn ĐÚNG số của đơn chỉ thẻ / chỉ nạp → tự chốt đủ quyền lợi (thay luật v13);
  4 mã lỗi mới. "Đã hẹn": NAP-2 xong, BỎ `POST /nap` / `GET /nap/:ma`. Không xoá / đổi tên trường cũ — App v16 không gửi dòng nạp / không gọi cửa mới là chạy
  nguyên; App đang cho trả thẻ bằng `vi` / `vi_qr` sẽ nhận 400 `THE_KHONG_TRA_VI` (App KH-THE-2 đã đổi sang chỉ QR — thư 14.11).
- v18 · 18.11.2026 · KHO-3a: POS ngắt hẳn SX — `GET /menu` lấy món từ POS, số `con_hang` theo kho POS (đã trừ phần ĐANG GIỮ cho đơn chờ trả của quầy / App / màn
  khách — "còn bán được" một con số); `ton_cu` luôn `false`, `ton_luc` luôn `null` (không còn "tồn gần nhất của SX"); món chưa có công thức không hiện. Đặt đơn
  (`POST /gio/bao-gia`, `POST /don`): món vừa hết / thiếu nguyên liệu → 400 `HET_HANG` kèm `ma`, món chưa có công thức → 400 `MON_KHONG_BAN` kèm `ma` (mã có sẵn).
  Tiền QR về đúng hạn mà món đã giữ vừa mất (lưới an toàn) → không tạo đơn, cộng ĐÚNG số tiền vào tài khoản (`tien_ve_da_cong_vi`), `thong_bao_tien_ve`
  = "Món <tên> vừa hết — quán đã hoàn <số> vào ví của bạn". Không thêm / xoá / đổi tên trường, không mã lỗi mới — App v17 chạy nguyên.
- v19 · 27.11.2026 · NHOM-MON-1: nhóm món cài ở MỘT chỗ (POS › Quản lý › Giá bán & nhóm món). `GET /menu` thêm `nhom_ten` (tên hiển thị của nhóm, chủ quán sửa được) và
  `nhom_thu_tu` (số thứ tự nhóm, nhỏ = trước; món chưa thuộc nhóm nào = 9999); `nhom` GIỮ NGUYÊN nghĩa = mã nhóm ổn định (không bao giờ đổi). Luật lọc: `/menu` CHỈ trả món
  của nhóm đang bật "hiện trên App"; đặt đơn / báo giá món của nhóm đang tắt → 400 `MON_KHONG_BAN` kèm `ma` (mã có sẵn). Món chưa thuộc nhóm nào vẫn hiện. App v18 chỉ đọc
  `nhom` là chạy nguyên; App nên dùng `nhom_ten` + `nhom_thu_tu` thay vì tự đặt tên / thứ tự nhóm. Không xoá / đổi tên trường, không mã lỗi mới.
- v20 · 27.11.2026 · TOPPING-1 (chat bàn 41 ghép sau NHOM-MON-1 v19 → số kế tiếp v20): `GET /menu` thêm `ghi_chu_nhanh[]`, `topping[] { ma, ten, gia, gia_hang[], con_hang }` mỗi món + cấp ngoài `topping_toi_da_phan`;
  topping có giá bán riêng hiện như món `nhom: "topping"`. Dòng món của `POST /gio/bao-gia` / `POST /don` nhận `topping?: [{ ma, so_phan }]`; báo giá và
  `GET /don/:ma` thêm `topping[]` vào dòng món; `so_mon` không đếm topping. 3 mã lỗi mới (`TOPPING_KHONG_CHO_MON`, `TOPPING_SO_PHAN`, `TOPPING_KHONG_BAN_RIENG`).
  "Đã hẹn": bỏ `GET /ghi-chu-nhanh` (nằm trong `/menu`). Không xoá / đổi tên trường cũ — App v18 / v19 không gửi topping là chạy nguyên. (Số v19 lấy theo main
  `acc8892`; NHOM-MON-1 gộp trước thì lấy số kế tiếp lúc gộp.)
- v21 · 27.11.2026 · ANH-MON-1 (chat bàn 41 ghép sau NHOM-MON-1 v19 + TOPPING-1 v20 → v21): `GET /menu` — `anh` đổi nghĩa từ "luôn `null`" thành đường dẫn ảnh món (tương đối, đọc công khai, nhớ lâu theo phiên bản) hoặc `null` khi
  chưa có ảnh. Không thêm / xoá / đổi tên trường, không cửa mới, không mã lỗi mới — App v18–v20 đọc `anh` null / chuỗi đều chạy (chuỗi: bỏ qua cũng được).
- v22 · 29.11.2026 · MATKHAU-1: thêm `POST /dang-nhap/mat-khau` (không token) và `PUT /mat-khau` (token); `GET /toi` thêm `co_mat_khau`; `PUT /pin` ĐỔI PIN cần `pin_cu`
  hoặc vừa đăng nhập bằng mã trong 10 phút (đặt lần đầu như cũ; `PIN_DA_CO` không còn trả); hạn đăng nhập 30 → 90 ngày (token cũ chạy tới hạn); đặt / đổi / quầy xoá
  mật khẩu → mọi token cũ 401. 5 mã lỗi mới (`MAT_KHAU_SAI`, `MAT_KHAU_YEU`, `MAT_KHAU_TRUNG_SDT`, `CAN_MAT_KHAU_CU`, `CAN_PIN_CU`). Không xoá / đổi tên trường. App v21
  chạy nguyên trừ ĐỔI PIN khi đã có PIN (giờ cần `pin_cu`). Xem "Ghi chú v22". (Số v22 lấy theo main d4f446a9; KH-MUA-2 gộp trước thì lấy số kế tiếp lúc gộp.)
- v23 · 29.11.2026 · KH-MUA-2: giao tận nơi bằng Ahamove — 3 cửa mới `GET /giao/cai-dat` (không token), `GET /giao/dia-chi`, `POST /giao/bao-phi`;
  `/gio/bao-gia` + `POST /don` nhận `cach_nhan: "giao"` + `giao { ma_bao_phi, ten, sdt, ghi_chu? }` (`phi_giao` = phí báo của máy chủ);
  `/don`, `/don/:ma` thêm `giao` (`null` với đơn nhận tại quán). 13 mã lỗi mới (mục "Mã lỗi" — Giao v23). `CHUA_GIAO` bỏ khỏi danh sách đang trả
  (giỏ giao trước đây bị chặn — nay nhận). Không xoá / đổi tên trường cũ — App v21 gửi `tai_quan` chạy nguyên. (chat bàn 43 ghép sau MATKHAU-1 v23 → v23.)
- v24 · 30.11.2026 · TOPPING-2 (chat bàn 43 ghép sau MATKHAU-1 v22 + KH-MUA-2 v23 → v24): `topping_toi_da_phan` (cấp ngoài `GET /menu`) đổi GIÁ TRỊ từ cố định 3 thành theo Cài đặt POS — chưa đặt = 10, chủ quán đặt được 1…20; vẫn là số nguyên, không bao giờ `null`. `so_phan` được nhận tới số này; vượt → 400 `TOPPING_SO_PHAN` như cũ (lời lỗi ghi số đang áp). Không thêm / xoá / đổi tên trường, không cửa mới, không mã lỗi mới — App v18–v21 đọc số này sẵn nên chạy nguyên (App KH không phải đổi code; đọc lại số mỗi lần tải menu, đừng chép cứng 3).
  Bổ sung 30.11.2026 · KHO-MON-1 (KHÔNG tăng PHIEN_BAN — không thêm / xoá / đổi tên trường, không cửa mới, không mã lỗi mới): topping bán riêng trong `GET /menu` (món có `nhom: "topping"`) nay nằm thật trong nhóm Topping của POS, nên `nhom_ten` = "Topping" và `nhom_thu_tu` = số thứ tự nhóm Topping (thường là nhóm cuối) thay cho tên / thứ tự nhóm cũ của món. Món thường và mảng `topping[]` không đổi. App xếp theo `nhom` / `nhom_thu_tu` như cũ là đúng.
- v25 · 30.11.2026 · ANH-MON-2 (chat bàn 43 ghép sau TOPPING-2 v24 → v25): `GET /toi` thêm `khach.co_pin` (true / false — khách đã đặt PIN chưa; không trả PIN / băm); ảnh món quầy thu tối đa 1000 × 1000, máy chủ nhận ≤ 200 KB
  (trước 400 × 400 / 120 KB) — ảnh 400 cũ vẫn hợp lệ. Không cửa mới, không mã lỗi mới, không xoá / đổi tên trường. App v23 chạy nguyên. Xem "Ghi chú v25".
- v26 · 01.12.2026 · GIAO-TOA-DO-1: `POST /giao/bao-phi` thêm `toa_do` (`{ lat, lng }` hoặc `null`) = điểm Ahamove dùng tính km và gọi xe — App hiện "Xem chỗ ghim" khi khác `null`, không lưu. Không xoá / đổi tên trường, không cửa mới, không mã lỗi mới — App v23–v25 chạy nguyên. Xem "Ghi chú v26". (Máy ghi v25 theo main 7e14544; ANH-MON-2 gộp trước (#122) → chat bàn 44 đổi thành v26 lúc ghép.)
- v27 · 03.12.2026 · NGHI-LE-1: `GET /gio-hoat-dong` thêm `bao_nghi` (chuỗi: câu báo kỳ nghỉ bắt đầu trong N ngày tới, `''` khi không báo). Quầy thêm nghỉ "từ ngày – đến ngày" và ngày giờ đặc biệt (mở muộn / đóng sớm): máy chủ tính vào `dang_mo` / `nhan_don` / `hom_nay` / `mo_lai_luc`, `ngay_nghi` bung từng ngày dạng cũ `{ ngay, ly_do }`. Không xoá / đổi tên trường, không cửa mới, không mã lỗi mới — App v18–v26 chạy nguyên (App hiện `bao_nghi` khi khác rỗng: báo App KH bằng thư).
- v28 · 04.12.2026 · GIAO-MA-TAI-1 (chat bàn 45 ghép sau NGHI-LE-1 v27 → v28): mã lỗi MỚI `AHAMOVE_KHOA_SAI` 502 ở `POST /giao/bao-phi` (gợi ý địa chỉ `GET /giao/dia-chi` dùng khoá gợi ý riêng — không ra mã này) — khoá / tài khoản Ahamove của QUÁN sai hoặc hết hạn (trước đây ra `AHAMOVE_LOI` "Ahamove không nhận địa chỉ này"). Thân vẫn đúng `{ error, code }`. Báo phí Ahamove trả thiếu số nay ra `AHAMOVE_LOI` với chữ "Máy chủ Ahamove đang bận…" (mã cũ, chữ khác); lỗi máy chủ quán lúc báo phí ra 500 `LOI_MAY_CHU` (mã sẵn có). Không xoá / đổi tên trường, không cửa mới — App v26 chạy nguyên (mã lạ thì hiện nguyên `error`). Quầy tự gộp lỗi Ahamove của App thành cảnh báo ở quầy — App không cần gửi gì.
- v29 · 04.12.2026 · DANH-GIA-1 (chat bàn 45 ghép sau GIAO-MA-TAI-1 v28 → v29): mời đánh giá Google Maps (mặc định TẮT) — 3 cửa mới `GET /danh-gia`, `POST /danh-gia/mo`, `POST /danh-gia/da-danh-gia` (token khách; khách luôn từ token, không nhận SĐT / mã nào); POS giữ cài đặt, bảng lời mời và luật mời (bước 063). Không xoá / đổi tên trường, không mã lỗi mới (`KHONG_TIM_THAY`) — App v26 chạy nguyên. "Đã hẹn" Đánh giá Google chuyển lên bảng cửa. Xem "Ghi chú v27".
- v30 · 04.12.2026 · HO-SO-2 (chat bàn 45 ghép sau DANH-GIA-1 v29 → v30): mọi `khach` thêm `email`, `gioi_tinh`; `PUT /toi` nhận `email`, `gioi_tinh`, `hoa_don`; `GET /toi` thêm `hoa_don` CHỈ khi quán bật công tắc "Hiện thông tin xuất hoá đơn" (mặc định tắt — không có khoá). 4 mã lỗi mới (`EMAIL_SAI`, `GIOI_TINH_SAI`, `HOA_DON_SAI`, `HOA_DON_DANG_TAT`). Không xoá / đổi tên trường, không cửa mới — App v26 chạy nguyên. Xem "Ghi chú v27". (Số v27 lấy theo main 883f2375; việc khác gộp trước thì lấy số kế tiếp lúc gộp.)
- v31 · 04.12.2026 · DOI-DIEM-1 (chat bàn 45 ghép sau HO-SO-2 v30 → v31): ba cửa mới `GET /qua` (kho quà + điểm), `POST /qua/:id/doi` (đổi voucher bằng điểm, KHÔNG PIN, chống bấm đôi bằng `ma_bam`; quà hiện vật → 403 `QUA_DOI_O_QUAY`), `GET /qua-da-doi` (quà đã đổi + trạng thái, gồm `hoan_diem` khi quá hạn chưa dùng → máy chủ hoàn điểm); mã lỗi mới `QUA_KHONG_CO`, `QUA_DOI_O_QUAY`, `KHONG_DU_DIEM`, `HET_QUA`, `DA_DOI_ROI`. `GET /voucher` dòng voucher đã hoàn điểm hiện như hết hạn. Không xoá / đổi tên trường — App v26 chạy nguyên. Xem "Ghi chú v27".
- v32 · 04.12.2026 · VI-QUA-1 (chat bàn 45 ghép sau DOI-DIEM-1 v31 → v32) (hẹn QUA-1 của v7, đúng tên đã hẹn): `GET /toi` thêm `khach.qua_chao_mung` (`{ so_tien, het_han }` | `null`), `so_du_vi` gồm quà
  chào mừng còn hạn; `GET /vi` thêm `qua_chao_mung` cấp ngoài + `loai` `qua_chao_mung` / `qua_het_han`. Chuyển QUA-1 khỏi "Đã hẹn". Không cửa mới, không mã lỗi mới,
  không xoá / đổi tên trường — App v23–v26 chạy nguyên. Xem "Ghi chú v32".
- v33 · 04.12.2026 · GIAO-MA-1 (kho mã giảm phí Ahamove; chat bàn 46 chốt v33 lúc gộp, sau VI-QUA-1 v32): `POST /giao/bao-phi` thêm `giam_ma_ahamove`
  (số nguyên đồng | `null`; luôn có mặt); báo giá `POST /gio/bao-gia` — `giam[]` thêm `loai: "ma_ahamove"` (`so_tien`, KHÔNG có `ma`) đứng trước `voucher_ship`, chỉ đơn giao đủ
  ngưỡng và công tắc "Cho khách"; mã lỗi MỚI `MA_AHA_DA_HET` 409 (lượt mã cuối vừa bị đơn khác lấy — `POST /don` / tạo phiên; App gọi `POST /giao/bao-phi` lại).
  `phi_giao` giữ nghĩa phí GỐC; `tong` = `tam_tinh` − Σ `giam` + `phi_giao`. Không xoá / đổi tên trường — App v23–v32 chạy nguyên (dòng giảm lạ in nguyên `loai`).
  Xem đoạn **Tiền** của mục Giao.
  Xem đơn `GET /don/:ma`: `hoa_don[]` có thêm dòng `loai: "ma_ahamove"` (cùng hàm tờ in quầy; dòng `phi_giao` in phí GỐC); `POST /don` và `GET /don` giữ nguyên hình dạng (số `tong` / `giam` đã đúng).
- v34 · 05.12.2026 · VI-QUA-2 (chat bàn 46 ghép sau GIAO-MA-1 v33 → v34; máy ghi tạm v35): `POST /gio/bao-gia` thêm `qua_chao_mung_dung_duoc`; `POST /don` và `GET /don/:ma` thêm
  `tra_qua_chao_mung` (đúng tên bản hẹn 03.12 mục 2). Không cửa mới, không mã lỗi mới, không xoá / đổi tên trường — App v32 chạy nguyên. Xem "Ghi chú v34".
- v35 · 05.12.2026 · QUA-TANG-1 (chat bàn 46 ghép sau VI-QUA-2 v34 → v35; máy ghi tạm v33): gift card — 3 cửa mới `GET /gift-card` (không token, chung lượt `/menu`), `GET /gift-card/da-mua`, `POST /gift-card/nhap` (token; SĐT từ
  token); dòng giỏ mới `{ loai: "gift", ma_menh_gia, so_luong? }` trong `POST /gio/bao-gia` / `POST /don` (đơn riêng, chỉ `cach_tra: "qr"`); `GET /vi` thêm `loai`
  `gift_card`; `GET /don/:ma` dòng gift `loai: "gift"`; 8 mã lỗi mới (`GIFT_*`); nhập lại mã của chính mình → 200 `da_nhap_truoc: true`; nhận link QR `…/nhanqua?ma=<mã>`. Không xoá / đổi tên trường — App v32 chạy nguyên. Xem "Ghi chú v35".
- v36 · 06.12.2026 · GIOI-THIEU-1 (chat bàn 47 ghép sau QUA-TANG-1 v35 → v36; máy ghi tạm v34): `POST /dang-nhap/xac-minh` nhận thêm `ma_gioi_thieu?` (sai → bỏ
  qua, không mã lỗi); `GET /toi` thêm `khach.gioi_thieu { ma, da_moi, da_thuong_thang, tran_thang, bat }`. Không cửa mới, không mã lỗi mới, không xoá / đổi tên
  trường — App cũ chạy nguyên. Xem "Ghi chú v36".
- v37 · 06.12.2026 · NHU-CAU-1 (chat bàn 47 ghép sau GIOI-THIEU-1 v36 → v37; máy ghi tạm v36): `GET /menu` thêm cấp ngoài `nhu_cau_ds[] { id, ten, anh, icon, thu_tu }` (chỉ nhu cầu đang hiện,
  đã xếp) và mỗi món `moi` (bool, nhãn "Mới" N ngày); `nhu_cau[]` của món chỉ còn mã đang hiện; ảnh nhu cầu đọc công khai `/api/pos/products/nhu-cau/anh/…`.
  Không cửa mới dưới `/api/kh`, không mã lỗi mới, không xoá / đổi tên trường — App v36 chạy nguyên. Xem "Ghi chú v37".
- v38 · 06.12.2026 · THONG-BAO-1 (viết v27 ngày 01.12; máy ghi tạm v37; chat bàn 47 gộp sau NHU-CAU-1 v37 → v38): ba cửa máy nhận thông báo `GET /thiet-bi/khoa-web`, `POST /thiet-bi`, `DELETE /thiet-bi/:id` (mục "Đã hẹn — THONG-BAO-1" chuyển lên, đúng tên chốt) + tin "Đơn đã sẵn sàng" (APNs / Web Push) khi quầy bấm "Xong" đơn App nhận tại quán. Công tắc mặc định TẮT → ba cửa 404 `KHONG_TIM_THAY`. Không đổi cửa cũ, không mã lỗi mới (dùng `YEU_CAU_KHONG_HOP_LE`, `KHONG_TIM_THAY`) — App v36 chạy nguyên. Xem "Ghi chú v38".
- v39 · 06.12.2026 · DONG-Y-1 (viết v27 02.12, máy ghép tạm v37; chat bàn 47 gộp sau THONG-BAO-1 v38 → v39): khách đồng ý Chính sách riêng tư — `POST /dang-nhap/xac-minh` nhận `dong_y_chinh_sach?`; `GET /toi` thêm `khach.dong_y_phien_ban` (số | `null`); cửa mới `POST /toi/dong-y` `{ phien_ban }`. Không mã lỗi mới (dùng `YEU_CAU_KHONG_HOP_LE`); "Đã hẹn" thêm `CHUA_DONG_Y` (chưa bật). Không xoá / đổi tên trường — App cũ không gửi trường là chạy nguyên. Xem "Ghi chú v39".
- v40 · 06.12.2026 · XOA-TK-1 (máy ghi tạm v37 sau GIOI-THIEU-1 v36 — viết là v27 ngày 01.12; chat bàn 47 gộp sau DONG-Y-1 v39 → v40; đúng tên "Đã hẹn — App iPhone" bản chốt 01.12): thêm `GET /toi/truoc-khi-xoa` và `POST /toi/xoa-tai-khoan` (token) — khách tự xoá tài
  khoản: ẩn danh hoá, không xoá sổ; số dư / điểm / voucher / gói / thẻ mất, không hoàn; công tắc tắt → 404 `KHONG_TIM_THAY`. 3 mã lỗi mới (`XAC_NHAN_SAI`,
  `CON_DON_DANG_LAM`, `TK_GIA_DINH`). Không xoá / đổi tên trường cũ, không đổi cửa cũ — App v36 chạy nguyên. Xem "Ghi chú v40".
- v41 · 07.12.2026 · WALLET-1 (viết v27 ngày 01.12; máy ghi tạm v37 rồi ghép main; chat bàn 47 gộp sau XOA-TK-1 v40 → v41): thêm cửa `GET /the-vi` (token) trả TỆP `.pkpass` (thẻ hội viên Ví Apple: tên khách + mã QR = `khach.qr` của `/toi`, không điểm / hạng / số dư / SĐT); công tắc Cài đặt mặc định tắt → 404 `KHONG_TIM_THAY`; chưa cài chứng chỉ → 503 `THE_VI_CHUA_CAI` (mã mới); ≤ 10 lần / khách / giờ → 429 `QUA_NHIEU_LAN`. Khối máy đọc thêm khoá `tep` cho cửa trả tệp. Không xoá / đổi tên trường, App cũ chạy nguyên. Xem "Ghi chú v41".
  Bổ sung 07.12.2026 · GIAM-CHO-1 (KHÔNG tăng PHIEN_BAN — không thêm / xoá / đổi tên trường, không cửa mới, không mã lỗi mới): `giam` của đơn App chưa trả (và đơn huỷ trước khi trả) trong `GET /don`, `GET /don/:ma` nay là số đã giảm thật của báo giá (hạng + Giờ vàng + mã / quà) thay cho 0 cứng; mã Ahamove / voucher ship không tính vào `giam` (đã nằm trong `giao.phi`). Đơn đã trả và đơn quầy không đổi. App hiện "Đã giảm −giam" như cũ là đúng. Xem "Ghi chú v12".
- v42 · 07.12.2026 · THONG-TIN-MON-1 (chat POS bàn 48; gộp sau v41 WALLET-1): `GET /menu` mỗi món thêm `gioi_thieu` (chữ nhiều dòng ≤ 2000) và `youtube` (link https
  youtube.com / www. / m. / youtu.be ≤ 300) — `null` khi chưa nhập; chỗ nhập dời về Kho › Thiết lập › Món & công thức. Không cửa mới, không mã lỗi mới của `/api/kh`,
  không xoá / đổi tên trường — App cũ chạy nguyên. Xem "Ghi chú v42".
- v43 · 07.12.2026 · ANH-APP-1 (gộp ANH-O-1; gộp sau v42 THONG-TIN-MON-1 — hai việc cùng sửa `/menu`, chat bàn 48 ghép main): thêm `anh` vào `GET /hang`, `GET /goi-nap`, `GET /qua`; `GET /menu` thêm cấp ngoài `nhom_ds[] { ma, ten, anh, thu_tu }` và `o_co_dinh { tat_ca, nap, the }`; cửa mới `GET /quan` (không token, chung trần lượt / IP với `/menu`) trả `ten, dia_chi, dien_thoai, zalo, email`. Không mã lỗi mới, không xoá / đổi tên trường — App cũ chạy nguyên. NGUYÊN TẮC chủ quán ("thêm ở POS là App tự có") ghi ở "Ghi chú v43".
- v44 · 07.12.2026 · WALLET-2 (chat POS bàn 48; đứng sau v43 ANH-APP-1 đang chờ gộp): `GET /toi` thêm `khach.the_vi` (true | false — true khi công tắc thẻ Ví Apple
  bật VÀ chứng chỉ dùng được, cùng hàm quyết 404 / 503 của `GET /the-vi`); đọc `/toi` không tốn lượt tải thẻ. Không đổi cửa `/the-vi`, không mã lỗi mới,
  không xoá / đổi tên trường — App cũ chạy nguyên. Xem "Ghi chú v44".
- v45 · 08.12.2026 · QUAN-TT-1 (chat POS bàn 48): `GET /quan` thêm `ban_do` (link chỉ đường Google Maps, chuỗi https hoặc `null`); `zalo`, `email` nay có giá trị
  thật; mỗi trường `null` khi trống HOẶC chủ quán bỏ tích "Hiện trên web" ở hộp Thông tin quán của POS. Danh sách trường nay một nguồn (`server/utils/thongTinQuan.js`
  KHOA_QUAN). Không cửa mới, không mã lỗi mới, không xoá / đổi tên trường — App cũ chạy nguyên. Xem "Ghi chú v45".
- v46 · 10.12.2026 · XOA-TB-1 (chat POS bàn 49; chốt v46 lúc gộp, chat bàn 50): `GET /toi/truoc-khi-xoa` thêm `qua_hien_vat_cho_nhan` (số phiếu quà hiện vật
  chờ nhận sẽ huỷ); xoá tài khoản xoá mọi máy nhận thông báo của khách. Không cửa mới, không mã lỗi mới, không xoá / đổi tên trường — App cũ chạy nguyên.
  Xem "Ghi chú v46".
- v47 · 10.12.2026 · QUAN-TT-2 (chat POS bàn 49; đánh lại từ v46 thành v47 lúc gộp, chat bàn 50 — v46 là XOA-TB-1 gộp trước): `GET /quan` thêm 6 trường pháp lý của hộ kinh doanh cho chân trang web
  (`ten_ho_kd`, `so_dkhkd`, `ngay_cap_dkhkd`, `noi_cap_dkhkd`, `ma_so_thue`, `nguoi_dai_dien` — chuỗi hoặc `null`, cùng luật null + tích "Hiện trên web" của v45).
  Không cửa mới, không mã lỗi mới của `/api/kh`, không xoá / đổi tên trường — App cũ chạy nguyên. Xem "Ghi chú v47".
- v48 · 11.12.2026 · SO-DIA-CHI-1 (chủ quán duyệt 10.12; viết v46 — chat bàn 50 đánh lại v48 lúc gộp sau XOA-TB-1 v46, QUAN-TT-2 v47): sổ địa chỉ — `GET /toi` thêm
  `khach.dia_chi_ds[]`; ba cửa mới `POST /toi/dia-chi`, `PUT /toi/dia-chi/:id`, `DELETE /toi/dia-chi/:id`; `POST /giao/bao-phi` nhận thêm `dia_chi_id`; sáu mã lỗi
  mới (`QUA_SO_DIA_CHI`, `DIA_CHI_KHONG_CO`, `DIA_CHI_CAN_CHU`, `TEN_DIA_CHI_SAI`, `MA_VI_TRI_SAI`, `GHI_CHU_QUA_DAI`); máy chủ nhận "có vị trí, không chữ";
  bảng "Từ dùng chung". `khach.dia_chi` giữ nghĩa (= địa chỉ mặc định; khách chưa đổi sổ từ dữ liệu cũ: chuỗi cũ nguyên văn); `PUT /toi { dia_chi }` của App cũ sửa địa chỉ
  mặc định (gửi lại nguyên địa chỉ đang có → không đổi). Không xoá / đổi tên trường. Xem "Ghi chú v48".
- v49 · 11.12.2026 · THONG-BAO-KM-1 bước 1–2 (viết v48 — chat bàn 50 đánh lại v49 lúc gộp sau XOA-TB-1 v46, QUAN-TT-2 v47, SO-DIA-CHI-1 v48): `POST /thiet-bi` thêm `cho_phep.don_hang`, `cho_phep.uu_dai`, `nen_tang` (đều tuỳ chọn; dạng cũ `don_san_sang` vẫn nhận); cửa mới `GET /thong-bao` (token), `GET /thong-bao/chung`, `POST /thong-bao/:id/cham` (không token); tin đẩy `loai: "khuyen_mai"` với `id`, `nhom`, `mo`; danh sách `mo` + câu "mo lạ → Trang chủ". Không xoá / đổi tên trường, không mã lỗi mới — App cũ chạy nguyên (máy cũ không nhận tin ưu đãi tới khi App gửi `uu_dai: true`). Xem "Ghi chú v49".
- v50 · 11.12.2026 · DONG-Y-2 (viết v45 — chat bàn 50 đánh lại v50 lúc gộp sau v46–v49; chủ quán duyệt kế hoạch 10.12; "Đã hẹn — DONG-Y-1" chuyển lên): bật BẮT BUỘC đồng ý Chính sách riêng tư — Cài đặt POS `dong_y_bat_buoc`
  (mặc định 0 = tắt); khi bật, `POST /dang-nhap/xac-minh` (khách mới, sau `CAN_TEN`) và `POST /don` trả 403 `CHUA_DONG_Y` (mã lỗi mới). Không cửa mới, không xoá / đổi tên
  trường — App cũ chạy nguyên khi công tắc tắt. Xem "Ghi chú v50". Phần 2 (chủ quán 10.12 18:52, cùng v50): `CHUA_DONG_Y` thêm ở `POST /nhan-diem`,
  `POST /nhan-ma-bill`, `POST /qua/:id/doi`, `POST /gift-card/nhap`; lời `error` đổi thành MỘT câu giải thích cho mọi cửa.
- v51 · 11.12.2026 · VOUCHER-3 (chủ quán 10.12; viết v45 — chat bàn 50 đánh lại v51 lúc gộp sau v46–v50): `POST /gio/bao-gia` thêm `vouchers_xet[] { ma, dung_duoc, ly_do }` cho MỌI voucher
  đang có của khách (App vẽ voucher không dùng được MỜ + lý do, không cho chọn); voucher giảm 0đ không bao giờ bị tiêu — mã lỗi mới `VOUCHER_KHONG_GIAM` trong
  `voucher_loi[]`. Không xoá / đổi tên trường, không cửa mới — App cũ chạy nguyên. Xem "Ghi chú v51".
- v52 · 11.12.2026 · NHAN-MON-1 (chat POS bàn 50; viết v48 — chat bàn 50 đánh lại v52 lúc gộp sau v48–v51): `GET /menu` mỗi món thêm `nhan[] { ma, ten, mau, mau_chu }`
  (nhãn món chủ quán tích ở POS — đã lọc nhãn ẩn, theo thứ tự danh sách, tối đa 2, "Mới" tự động theo `so_ngay_mon_moi`). Giữ `moi`. Không cửa mới, không
  mã lỗi mới của `/api/kh`, không xoá / đổi tên trường — App cũ chạy nguyên. Xem "Ghi chú v52". Bổ sung 11.12 (thư App KH 11.12b, cùng v52): `nhan[].ma` cố định `moi` / `hot` / `ban_chay` / `dac_biet` (nhãn tự thêm → `null`), mọi món luôn có `nhan`.
- v53 · 11.12.2026 · THONG-BAO-KM-2 bước 3–4 (viết v50 — chat bàn 50 đánh lại v53 lúc gộp sau v50–v52): cửa mới `GET /ma-san-sale` (không token, chung trần `/menu`) trả `data[] { ma, mo_ta, het_han, con_luot }`; `mo` thêm `ma:<MÃ>`; tin Giờ vàng POS tự gửi (dạng tin v49); xoá tài khoản xoá hộp tin. Không xoá / đổi tên trường, không mã lỗi mới — App cũ chạy nguyên (`ma:` lạ → Trang chủ). Xem "Ghi chú v53".
- v54 · 11.12.2026 · GIAM-DOT-1 (viết v48 — chat bàn 50 đánh lại v54 lúc gộp sau v48–v53): `GET /menu` mỗi món thêm `dot`, `gia_dot`, `uu_dai`;
  `topping[]` thêm `dot`, `gia_dot`; `gia_hang` gồm đợt; `POST /gio/bao-gia` `giam[]` thêm `loai: "dot"` kèm `ten`; `hoa_don[]` thêm dòng `uu_dai_dot`.
  Không cửa mới, không mã lỗi mới, không xoá / đổi tên trường — App cũ chạy nguyên. Xem "Ghi chú v54".
- v55 · 11.12.2026 · CO-LY-1 (chat POS bàn 50; viết v48 — chat bàn 50 đánh lại v55 lúc gộp sau v48–v54): `GET /menu` thêm `co` mỗi món (mảng cỡ `{ ma, ten, ten_ngan, gia, gia_hang[] }`,
  cỡ Thường đầu; món một cỡ `null`). Dòng món của `POST /gio/bao-gia` / `POST /don` nhận `co?`; báo giá thêm `dong[].co`. Mã lỗi mới `CO_KHONG_BAN`.
  Tên dòng đơn có cỡ: "Trà (L)". Không cửa mới, không xoá / đổi tên trường — App cũ không gửi `co` chạy nguyên (cỡ Thường). Xem "Ghi chú v55".
- v56 · 12.12.2026 · KH-CO-2 (chat POS bàn 50; thư App KH 11.12d mục 3): `GET /menu` mỗi phần tử `co[]` thêm `uu_dai` (giá ưu đãi từng cỡ: đợt + Giờ vàng đang chạy,
  cùng dạng `uu_dai` của món; `pt` so với giá cỡ); `GET /don/:ma` mỗi dòng `mon[]` thêm `co` (mã cỡ, `null` khi một cỡ / đơn cũ). Ghi rõ `co[].gia_hang` không gồm
  Giờ vàng. Không cửa mới, không mã lỗi mới, không xoá / đổi tên trường — App cũ chạy nguyên. Xem "Ghi chú v56".
  Bổ sung 12.12 (thư App KH 12.12, cùng v56): ghi tên trường có sẵn của `/voucher` `data[]`, `/diem` `history[]`, `/nhan-ma-bill` `data`; khối máy đọc thêm
  `topping_toi_da_phan` (/menu), `khach.hoa_don` (/toi); câu `pos_kh_dong_y.phien_ban` một số chung hai văn bản; lời `CHUA_DONG_Y` nêu cả hai văn bản.
- v57 · 13.12.2026 · DOI-QUA-TAT-1 (chat POS bàn 51; thư App KH 12.12b): công tắc "Cho khách đổi điểm lấy quà" ở POS — TẮT thì `GET /qua` trả `data: []`, `POST /qua/:id/doi` 403 `DOI_QUA_TAT`
  "Quán đang tạm dừng đổi quà." (mã mới). Không cửa mới, không xoá / đổi tên trường — App cũ chạy nguyên. `GET /qua-da-doi`, quà đã đổi, hoàn điểm quá hạn không đổi. Xem "Ghi chú v57".
- v58 · 16.12.2026 · ANH-O-2 (chat POS bàn 51; thư App KH 13.12 mục A2): `GET /menu` → `o_co_dinh` thêm 5 khoá `ban_chay`, `moi`, `hot`, `dac_biet`, `uu_dai` (ảnh nhóm đặc biệt; `anh` | `null`). Không cửa mới, không mã lỗi mới, không xoá / đổi tên trường — App cũ chạy nguyên. Xem "Ghi chú v58". (Số v58 là số tạm — chat đánh lại lúc gộp.)
- v59 · 17.12.2026 · LAM-TRON-1a (phiếu duyệt 27111bc): đơn quầy tiền mặt làm tròn tới 1.000đ — `GET /vi` thêm `loai` `tien_le` (+ tiền lẻ vào tài khoản; − thu hồi khi huỷ đơn thử); `GET /don/:ma` `hoa_don[]` thêm dòng `lam_tron`, `phai_tra`, `tien_le_vi`, `so_du_vi`, `tien_thua`; dòng `tm` in tiền mặt thật thu. Không cửa mới, không mã lỗi mới, không xoá / đổi tên trường — App cũ chạy nguyên. Xem "Ghi chú v59". (Số v59 là số tạm — chat đánh lại lúc gộp.)
- v60 · 17.12.2026 · HOAN-TIEN-2 (chủ quán duyệt kế hoạch 17.12, Q12): `GET /don` và `GET /don/:ma` thêm `hoan_ngoai[] { so_tien, cach, luc }` — khoản hoàn tiền mặt / chuyển khoản đã duyệt của đơn (chưa có → `[]`). Không cửa mới, không mã lỗi mới, không xoá / đổi tên trường — App cũ chạy nguyên. Xem "Ghi chú v60". (Số v60 là số tạm — chat đánh lại lúc gộp.)
- v61 · 17.12.2026 · LAM-TRON-1b (kế hoạch duyệt 87660cb): cửa MỚI `POST /nhap-ma-bill` `{ ma }` — khách vãng lai nhập mã 8 số trên bill, nhận CÙNG LÚC điểm × hệ số và tiền thừa làm tròn vào ví (hạn theo cài đặt, mặc định 24 giờ); mã lỗi mới `MA_SAI_DANG`, `DON_DA_TICH_DIEM`; 429 `QUA_NHIEU_LAN` của ba cửa mã bill thêm `thu_lai_sau_giay`; `GET /quan` thêm `ma_bill`; `/nhan-ma-bill`, `/nhan-diem` SẮP BỎ (còn chạy song song). Không xoá / đổi tên trường — App cũ chạy nguyên. Xem "Ghi chú v61".
- v62 · 18.12.2026 · GIOVANG-1 (chủ quán duyệt kế hoạch 18.12, Q1–Q4): Giờ vàng mức riêng từng món (% hoặc giá còn lại). `GET /gio-vang` thêm `gia_mon[] { ma, pt, gia }`, `phan_tram` = % cao nhất; `GET /menu` món + `co[]` thêm `uu_dai_gv_sap { gia, pt, bat_dau } | null` (giá Giờ vàng báo trước khi bắt đầu). Không cửa mới, không mã lỗi mới, không xoá / đổi tên trường. Xem "Ghi chú v62".
- v63 · 18.12.2026 · TANG-TAY-1 (số ghép lúc gộp — GIOVANG-1 lấy v62) (chủ quán duyệt kế hoạch 18.12): quán tặng điểm / voucher tay — `GET /diem` `history[].type` thêm `quan_tang` (`reason` "Quán tặng", `order_id` `null`); `GET /voucher` `data[].nguon` thêm `quan_tang`. Không cửa mới, không mã lỗi mới, không xoá / đổi tên trường — App cũ chạy nguyên. Xem "Ghi chú v62". (Số v62 là số tạm — chat đánh lại lúc gộp.)
- v64 · 18.12.2026 · DIEM-HESO-2 (số ghép lúc gộp — GIOVANG-1 v62, TANG-TAY-1 v63) (chủ quán quyết 13.12, chốt tên trường 16.12; kế hoạch duyệt 18.12): `GET /menu` thêm `data[].he_so_diem` (1 – 5; món tắt điểm → 1); `POST /gio/bao-gia` thêm `diem_du_kien` (điểm dự kiến — chưa gồm mã bill, không trừ quà chào mừng; Flash / nạp / gift / quán tắt điểm → 0). Không cửa mới, không mã lỗi mới, không xoá / đổi tên trường — App cũ chạy nguyên. Xem "Ghi chú v62". (Số v62 là số tạm — chat đánh lại lúc gộp.)
- v65 · 20.12.2026 · DIEM-HESO-3 (chủ quán duyệt kế hoạch 20.12): `GET /menu` → `data[].he_so_diem` nay 1 – 10 bước 0,5 (có thể lẻ, vd 1.5); thêm `data[].nhan_diem_dot { he_so, den } | null` (đợt nhân điểm đang chạy ở kênh App, chỉ khi lớn hơn hệ số món). Không cửa mới, không mã lỗi mới, không xoá / đổi tên trường — App cũ chạy nguyên. Xem "Ghi chú v65".
- v66 · 22.12.2026 · LOI-NHO-1 (chủ quán duyệt Câu hỏi 1, 22.12): đổi CHỮ người thấy "flash sale" → "Giờ vàng" ở ba câu lỗi — `DON_FLASH_KHONG_DIEM` (`/nhan-diem`, `/nhap-ma-bill`, `ly_do_diem`) nay "Đơn có giảm Giờ vàng không được cộng điểm."; `VOUCHER_PHAN_TRAM_FLASH` nay "Đang Giờ vàng — chỉ dùng được voucher giảm tiền, không dùng voucher %" (`vouchers_xet[].ly_do` = câu này; `voucher_loi[].error` = "Voucher <mã>: " + câu này); mã chung % (`ma_giam`) lúc Giờ vàng: `ma_giam_loi` `{ code: "MA_KHONG_AP_DUNG", error }` (báo giá, `POST /don`) nay `error` = "Đang Giờ vàng — chỉ dùng được voucher/giảm giá kiểu TIỀN, không dùng kiểu %." (App hiện nguyên `error`); phiên hỏng vì câu này vẫn ra lời ngắn "vì mã giảm giá không còn dùng được". Bill `GET /don/:ma` → `hoa_don[]`: số điểm ở `phai` (dòng điểm, `diem_co`) nay có dấu chấm hàng nghìn từ 1.000 (vd "1.250", trước "1250"). GIỮ NGUYÊN mọi mã lỗi — App so `code` chạy nguyên; App hiện câu máy chủ trả thì tự thấy chữ mới. Không cửa mới, không mã lỗi mới, không thêm / xoá / đổi tên trường.
- v67 · 23.12.2026 · SUA-TIEN-1 (chủ quán duyệt 23.12, Q3 + Q4 + C1 + C5; số lấy kế tiếp main lúc gộp — main đang 66): `GET /don/:ma` `mon[].don_gia` (+ `topping[].don_gia`) nay giá GỐC
  ở mọi trạng thái (trước: đơn đã trả là giá đã giảm); `POST /gio/bao-gia` `diem_du_kien` trừ sẵn phần trả bằng quà chào mừng; giá hạng / đợt / Giờ vàng % làm tròn số giảm,
  hạng theo từng ly (giá một ly khác 1đ ở giá lẻ ,5; tổng đơn tối đa 1đ × số ly). Không cửa mới, không mã lỗi mới, không xoá / đổi tên trường. Xem "Ghi chú v67".
- v68 · 25.12.2026 · KHOA-KH-1 (số ghép lúc gộp — SUA-TIEN-1 v67) (chủ quán duyệt kế hoạch 24.12): chủ quán khoá / đình chỉ tài khoản khách — mã lỗi MỚI `TK_BI_KHOA` 403 (kèm `khoa_den`) ở mọi cửa có token và ở hai cửa đăng nhập khi mã / mật khẩu đúng; `xin-ma` của SĐT đang khoá trả như thường nhưng không gửi mã; khoá làm token cũ hết hiệu lực; voucher chia sẻ của tài khoản đang khoá không ai dùng được (mã voucher MỚI `VOUCHER_TK_KHOA` trong `voucher_loi[]` / `vouchers_xet[]` — khác `TK_BI_KHOA`, App không đăng xuất). Không cửa mới, không xoá / đổi tên trường — App cũ chạy nguyên; App cần xử lý `TK_BI_KHOA` ("Ghi chú v67"). Thư `viec/KHOA-KH-1/thu_app_kh.md`.
- v69 · 25.12.2026 · CT-1b (số ghép lúc gộp — SUA-TIEN-1 v67, KHOA-KH-1 v68) (chủ quán duyệt kế hoạch 23.12 — CT9 P1–P5, P6 A): `GET /chuong-trinh` thêm 5 trường `kieu`, `kenh`, `anh`, `bat_dau`, `ket_thuc`
  (`ket_thuc` `null` = không thời hạn; `anh` `null` = chưa có ảnh). Không xoá / đổi tên trường cũ, không cửa mới, không mã lỗi mới ở `/api/kh`. App KH vẫn KHÔNG
  đặt được đơn chương trình (đơn kênh App mang chương trình → máy chủ chặn `CT_CHI_TAI_QUAN`, mã quầy — không qua `/api/kh`).
  `GET /don/:ma` → `hoa_don[]` của đơn chương trình đặt ở quầy (khách có SĐT xem trong App): dòng `ct_giam` (trai "Chương trình <tên>", phai "−x") ngay sau
  `gia_goc` — `giam` của đơn đã gồm phần này (v67, không đổi); chương trình tắt điểm → không các dòng điểm, thêm dòng `ct_khong_diem` (trai "ĐƠN CHƯƠNG
  TRÌNH — KHÔNG TÍCH ĐIỂM", phai rỗng, `dam: true`). Đơn thường không có dòng nào mới.
- v70 · 25.12.2026 · KH-THEM-TT-1 (số ghép lúc gộp — SUA-TIEN-1 v67, KHOA-KH-1 v68, CT-1b v69) (chủ quán duyệt kế hoạch 24.12): `GET /menu` thêm `data[].uu_dai_dot` + `co[].uu_dai_dot` (giá đợt + hạng, không bao giờ Giờ vàng); `GET /voucher` ghi `data[].nguon` vào khối máy đọc (trường có từ v15); `GET /don` + `GET /don/:ma` → `giao.nguoi_nhan`, `giao.sdt_nhan_che` (SĐT che sẵn ở máy chủ); `GET /don/:ma` thêm `da_tra_sau_hoan`; `hoa_don[]` thêm dòng `diem_thu_hoi` và khoá `nhan_uu_dai` ở dòng `mon` có giảm. Không cửa mới, không mã lỗi mới, không xoá / đổi tên trường — App cũ chạy nguyên. Xem "Ghi chú v67".
- v71 · 25.12.2026 · FACEID-1 (chủ quán duyệt 25.12 17:20; gộp 26.12 trước TIEN-THUA-2 v72): đăng nhập bằng Face ID / vân tay — 6 cửa MỚI (`POST /dang-nhap/passkey/bat-dau`, `/xong`,
  `POST /passkey/dang-ky/bat-dau`, `/xong`, `GET /passkey`, `DELETE /passkey/:id`), 5 mã lỗi MỚI `PASSKEY_*`. Không đổi cửa / trường / mã lỗi cũ — App cũ chạy nguyên. Xem "Ghi chú v71".
- v72 · 25.12.2026 · TIEN-THUA-2 (số ghép lúc gộp — SUA-TIEN-1 v67, KHOA-KH-1 v68, CT-1b v69, KH-THEM-TT-1 v70, FACEID-1 v71) (chủ quán duyệt kế hoạch 24.12 + bổ sung 12:55): quầy không đủ tiền trả lại — khách để lại (≤ trần Cài đặt) vào ví ngay (`GET /vi` dòng `tien_thua` "Tiền trả lại đơn #<số bill>"; âm "Thu hồi tiền trả lại đơn thử") hoặc khách vãng lai nhận qua `POST /nhap-ma-bill`: `tien_thua` gồm số để lại; đơn bấm nút có hạn mã N ngày (mặc định 7) cho cả điểm lẫn tiền, `het_han_luc` = hạn đó (`/nhan-diem` cùng hạn); `GET /don/:ma` `hoa_don[]` thêm dòng `tien_thoi_vi`, `tien_thoi`. Không cửa mới, không mã lỗi mới, không xoá / đổi tên trường — App cũ chạy nguyên. Xem "Ghi chú v72".
- v73 · 26.12.2026 · OTP-QUAY-2 (số ghép lúc gộp) (chủ quán duyệt kế hoạch 24.12): `GET /thong-bao` thêm tin `nhom: "tai_khoan"` (`id` "q<số>", `mo: "trang_chu"`) khi mã cấp tại quầy được dùng vào số đã có tài khoản / giá trị + tin đẩy `loai: "dang_nhap_quay"`. Không cửa mới, không mã lỗi mới, không xoá / đổi tên trường — App cũ chạy nguyên. Xem "Ghi chú v73".
- v74 · 26.12.2026 · COMBO-1c (chủ quán duyệt combo 26.12): bán combo trên App — `GET /menu` thêm khoá `combo[]`; `POST /gio/bao-gia` + `POST /don` nhận dòng combo (`chon[]`); báo giá `dong[]` và
  `GET /don/:ma` `mon[]` trả combo thành một dòng có `thanh_phan[]`, `tich_diem`; bill App gom combo như bill giấy; 6 mã lỗi MỚI `COMBO_*`. Sửa chữ: tin đăng nhập tại quầy là v73 (trước ghi nhầm v67).
  Không xoá / đổi tên trường, không cửa mới — App cũ chạy nguyên. Xem "Ghi chú v74".
- v75 · 27.12.2026 · KH-THEM-TT-2 (App KH hỏi 25.12): `GET /don` + `GET /don/:ma` thêm `hoan_vao_tai_khoan_mot_phan` (hoàn có duyệt vào tài khoản khi đơn chưa huỷ) và `den_bu` (tiền quán đền);
  `da_tra_sau_hoan` trừ thêm phần đền. Không xoá / đổi tên trường, không cửa mới, không mã lỗi mới — App cũ chạy nguyên. Xem "Ghi chú v75".
