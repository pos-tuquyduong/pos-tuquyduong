# XOA-TK-1 — Khách tự xoá tài khoản trên App (Apple 5.1.1): xem trước những gì mất → xác nhận lại → ẩn danh hoá mọi bảng; Đối soát có dòng riêng

<!-- Phiếu do chat POS soạn 01.12.2026 17:40 (bàn 44, main 00ce1438). Máy: Claude Code · OPUS (làn 1). Đụng tiền (ví, điểm, gói) + dữ liệu khách → "Chờ duyệt
     kế hoạch". NHÁNH RIÊNG — KHÔNG gộp trước tối CN 06.12 (đóng băng /api/kh tuần khai trương); App iPhone nộp Apple 07.12 cần việc này.
     NGUỒN: thư App iPhone `claude/YEU_CAU_IOS_GUI_POS_01122026.md` · thư POS `claude/TRA_LOI_POS_01122026c.md` (mục 2–4, 6) · hợp đồng ĐÃ HẸN bản chốt trong
     HOP_DONG_API_KH.md mục "Đã hẹn" (PR #125 SO-QUYET-DINH-2 — đọc bản trên main hoặc nhánh viec/SO-QUYET-DINH-2) · `claude/CAU_NOI_IOS_HAM_KHUNG_01122026.md` mục 3.2.
     CHỦ QUÁN ĐÃ CHỐT: 29.11 6a (số dư / thẻ / quà / gói trả trước MẤT, không hoàn qua App, App báo rõ + xác nhận 2 lần) · 01.12 "1a 2a 3a" (thư c: ẩn danh hoá đổi khoá
     SĐT mọi bảng; dòng sổ ví mới; Đối soát dòng riêng; chặn CON_DON_DANG_LAM / TK_GIA_DINH; SĐT đăng ký lại = khách MỚI — ngoại lệ quyết định 01.11).
     CHAT ĐÃ ĐỌC (main 00ce1438): dữ liệu khách KHOÁ THEO SĐT, không theo id — bảng có cột sdt / phone / tên / địa chỉ (database.js + nang_cap):
       pos_customers (phone UNIQUE, parent_phone, email, qr_code, pin_code, password…) · pos_wallets (phone UNIQUE) · pos_balance_transactions (customer_phone, customer_name)
       · pos_point_transactions · pos_voucher_grants · pos_promotion_usage · pos_refund_requests · pos_registrations (phone, parent_phone) · pos_orders (customer_phone,
       customer_name) · pos_damage_logs · pos_customer_packages · pos_phien_thanh_toan (phone, phone_me) · pos_nhat_ky_pin · pos_membership_purchases · pos_signup_codes
       (order_customer_phone, claimed_phone) · pos_don_app (phone) · pos_ngay_sinh_sua · pos_giao_bao_phi (dia_chi, khach_id) · pos_giao_chuyen (ten_nhan, sdt_nhan,
       dia_chi) · pos_kh_ma_dang_nhap · pos_kh_lan_thu (sdt) + bảng phiên / token khách của /api/kh. DANH SÁCH NÀY CHƯA CHẮC ĐỦ (cột thêm bằng ALTER không quét) — K4:
       kế hoạch phải `grep` cả server/ tìm MỌI bảng / cột chứa SĐT, tên, địa chỉ, ngày sinh, khach_id và liệt kê đủ.
       CORS: /api/kh đã `origin: '*'` (server/index.js:71–76) → App iPhone (capacitor://localhost) gọi được, KHÔNG đổi. /api/nd có danh sách riêng
       (server/nd/duong.js:15 TEN_MIEN_APP) → thêm 'capacitor://localhost'. Mã lỗi có sẵn: MAT_KHAU_SAI, MA_SAI, MA_HET_HAN, QUA_NHIEU_LAN, KHONG_TIM_THAY (loi.js). -->

**Chờ duyệt kế hoạch:** viết `viec/XOA-TK-1/ke_hoach.md`, commit, push, rồi DỪNG ở bước 3 của `/lam-viec`.

## Mục tiêu
Khách xoá được tài khoản ngay trong App (Apple bắt buộc), thấy rõ những gì sẽ mất trước khi xác nhận; quán vẫn giữ đủ sổ sách ẩn danh để đối soát khớp, và SĐT đó đăng
ký lại là một khách hoàn toàn mới (không thừa hưởng ví / điểm / voucher cũ).

## Nghiệm thu
### A. Cửa (đúng hợp đồng "Đã hẹn" — tên, trường, mã lỗi)
- A1 `GET /api/kh/toi/truoc-khi-xoa` (token khách) → `{ so_du_vi, qua_chao_mung, diem, voucher_chua_dung, the, goi_tra_truoc_con, don_dang_lam, chan }` — số lấy bằng
  ĐÚNG hàm đang dùng cho `/toi`, `/vi`, điểm, voucher, gói (MỘT quy tắc một hàm — không viết lại công thức).
- A2 `POST /api/kh/toi/xoa-tai-khoan` `{ xac_nhan: "XOA", mat_khau?, ma? }` → `{ da_xoa: true }`; xác thực lại theo đúng đường đăng nhập (MATKHAU-1: có mật khẩu → bcrypt
  so `mat_khau`; không → `ma` qua cùng hàm kiểm mã của `/dang-nhap/xac-minh`), giới hạn lượt sai như đăng nhập (SĐT + IP). Lỗi đúng mục "Đã hẹn".
- A3 Công tắc "Cho khách tự xoá tài khoản trên App" (pos_settings, mặc định BẬT sau gộp) ở Quản lý › Cài đặt quán › App khách hàng (chỉ chủ quán); tắt → hai cửa 404
  `KHONG_TIM_THAY`.
- A4 Hợp đồng: chuyển XOA-TK-1 từ "Đã hẹn" lên bảng cửa + "Ghi chú v<số>" + nhật ký + PHIEN_BAN KẾ TIẾP + JSON (chat đổi số lúc gộp nếu việc khác gộp trước);
  `cong_cu/thu_HOPDONG_KH.js` xanh; `BAO_APPKH.md` ngắn cho chat viết thư.
### B. Ẩn danh hoá — MỘT giao dịch, MỘT hàm (server/utils/xoaTaiKhoan.js hoặc tên kế hoạch chọn)
- B1 Chặn trước (cùng giao dịch, điều kiện viết trong câu ghi): còn đơn App / phiên thanh toán chưa xong, đơn giao chưa kết thúc → 409 `CON_DON_DANG_LAM`; là chủ ví gia
  đình (có khách khác `parent_phone` = SĐT này) hoặc đang dùng ví người khác (`parent_phone` khác null) → 409 `TK_GIA_DINH`.
- B2 Khoá ẩn danh `XOA-<id khách>` thay SĐT ở MỌI bảng liệt kê (K4 — kế hoạch nêu đủ, có câu UPDATE cho từng bảng / cột); tên → "Khách đã xoá #<id>"; xoá trắng địa chỉ,
  ngày sinh, email, mật khẩu, PIN, qr_code (mã thành viên cũ không quét được nữa), ghi chú cá nhân; xoá phiên / token / mã đăng nhập / máy nhận thông báo của khách.
  KHÔNG đổi số tiền, điểm, ngày giờ, mã đơn, tổng nào. Đơn giao: xoá tên / SĐT / địa chỉ người nhận, giữ phí / km / trạng thái.
- B3 Tiền: số dư ví còn (gồm thưởng nạp + quà chào mừng còn hạn) → MỘT dòng sổ ví MỚI loại `xoa_tai_khoan` = − số dư (người = khách, ghi chú "khách tự xoá tài khoản"),
  số dư về 0 — đi qua hàm ghi sổ ví có sẵn (wallets.js ghiVi), thêm loại vào danh sách loại tính vào ví (LOAI_TINH_VAO_VI). Điểm còn → dòng sổ điểm `expire` đưa về 0.
  Voucher chưa dùng → huỷ. Gói trả trước còn → kết thúc, lý do "khách tự xoá tài khoản", không hoàn. Thẻ hạng còn hạn → kết thúc ngay.
- B4 Đối soát (LUAT §5 — tính năng tiền mới phải kèm quy tắc đối soát): tab ngày / tháng có dòng riêng "Số dư khách bỏ khi xoá tài khoản" (tổng dòng `xoa_tai_khoan`
  trong kỳ) — KHÔNG tính vào Thực thu, KHÔNG phải tiền vào / ra két, KHÔNG cảnh báo CẦN XEM; gói / lượt bỏ hiện cùng chỗ (số gói, giá trị còn lại nếu có hàm sẵn).
  Phép kiểm sổ ví của Đối soát (tổng sổ = số dư) vẫn khớp.
- B5 Nhật ký xoá (bảng mới, chỉ THÊM, bước nâng cấp số trống kế tiếp): id khách, lúc, số dư bỏ, điểm bỏ, số gói / voucher — KHÔNG lưu SĐT / tên. Dùng để: (a) quầy
  xem "Khách đã xoá" ở Khách hàng (chỉ chủ quán); (b) **khôi phục sao lưu cũ thì chạy lại ẩn danh** cho các id trong nhật ký (hàm có tên, gọi sau khôi phục — backup.js).
- B6 Đăng ký lại SĐT cũ → khách mới: tạo được ngay (pos_customers.phone UNIQUE không vướng vì bản cũ đã đổi sang `XOA-<id>`); ví / điểm / voucher / đơn cũ KHÔNG hiện cho
  khách mới; quà chào mừng khách mới áp như khách mới (quyết định 16.11).
### C. CORS cho App iPhone
- C1 `server/nd/duong.js` TEN_MIEN_APP thêm `'capacitor://localhost'` (hằng có tên, một dòng) + ca thử preflight /api/nd từ nguồn đó → có header cho phép; nguồn lạ vẫn
  không. /api/kh KHÔNG đổi (đã `*`) — thêm MỘT ca thử khoá điều đó (preflight từ capacitor://localhost qua).
### D. Kiểm
- D1 `cong_cu/thu_XOATK1.js` (máy chủ thật + CSDL thử) ĐỎ trên gốc. Ca bắt buộc: xem trước đúng số (so với /toi, /vi); xoá đủ mọi bảng (sau xoá: `grep` SĐT cũ trong
  MỌI bảng = 0 dòng — ca quét toàn CSDL, không liệt kê tay); tổng sổ ví / điểm / tiền đơn trước = sau; dòng `xoa_tai_khoan` đúng số; Đối soát hiện dòng mới, Thực thu
  không đổi; thiếu / sai XOA → 400; sai mật khẩu / mã → 400 + đếm lượt; quá lượt → 429; còn đơn đang làm → 409 không đổi gì; ví gia đình hai chiều → 409; token cũ sau xoá →
  401; khách A không xoá được khách B (chỉ token); đăng ký lại SĐT cũ → khách mới số dư 0, không thấy đơn cũ; công tắc tắt → 404; khôi phục bản sao lưu cũ rồi chạy lại ẩn
  danh → SĐT cũ biến mất lại; CORS ca C1.
- D2 K5 phải KHÔNG bị chặn: khách khác cùng ví gia đình không bị đụng; đơn / báo cáo / Excel cũ vẫn mở được (hiện "Khách đã xoá #id"); Đối soát ngày cũ không đổi số;
  bài TIEN-KHOA, DOI-SOAT, KH-*, MATKHAU-1, KH-MUA-2, GIAO-TOA-DO-1 xanh.
- D3 Đột biến (VS- + BV-, đối chứng): sót một bảng (bỏ UPDATE pos_point_transactions) · bỏ chặn đơn đang làm · bỏ dòng sổ ví (số dư về 0 bằng UPDATE thẳng) · ghi ngoài
  giao dịch · bỏ thu hồi token · bỏ đếm lượt sai · tính `xoa_tai_khoan` vào Thực thu · CORS mở cho mọi nguồn ở /api/nd.
- D4 `/soat-bao-mat`, `/ra-soat`, `npm test`, `--day-du`, `node tu_chay/cong.js chay` ĐẠT. Thử tay (báo cáo): tạo khách thử trên App, nạp 10.000, xoá tài khoản → Đối soát
  hôm nay có dòng "Số dư khách bỏ khi xoá tài khoản 10.000"; đăng ký lại cùng SĐT → số dư 0.

## Phạm vi
- viec/XOA-TK-1/**
- server/utils/xoaTaiKhoan.js
- server/routes/kh/**
- server/routes/wallets.js
- server/routes/backup.js
- server/routes/customers-v2.js
- server/utils/doiSoat.js
- server/nd/duong.js
- server/nang_cap/*_xoa_tai_khoan.js
- client/src/pages/Settings.jsx
- client/src/pages/Customers.jsx
- client/src/pages/Reports.jsx
- client/src/utils/api.js
- client/dist/**
- HOP_DONG_API_KH.md
- cong_cu/thu_XOATK1.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js
- cong_cu/gia_lap/bat_bien.js
- client/src/components/DoiSoat.jsx
- server/routes/settings.js
- server/utils/khoiPhuc.js
- server/routes/packages.js
- server/routes/membership.js

## Ngân sách
~600 dòng code + ~600 dòng thử. **Phương án đơn giản nhất đã xét:** đổi khoá SĐT tại chỗ (không chép sang bảng "khách đã xoá"); dùng lại hàm ghi sổ ví / điểm / kết thúc
gói có sẵn; một dòng Đối soát; không màn mới ở quầy ngoài một dòng công tắc + danh sách "Khách đã xoá" đơn giản.

## Đổi cấu trúc DB
có — bảng nhật ký xoá; khoá pos_settings công tắc (bước nâng cấp chỉ THÊM, số trống kế tiếp — chat đổi lúc gộp).

## Thư viện mới
không

## Soát bảo mật
có (xác thực lại, giới hạn lượt, chỉ xoá đúng khách của token, CORS, lộ dữ liệu sau xoá)

## Cấm
- KHÔNG xoá dòng sổ (ví, điểm, đơn, gói) — chỉ đổi trường nhận diện; KHÔNG đổi số tiền / điểm / ngày giờ; KHÔNG sửa bản sao lưu cũ trên Drive.
- KHÔNG đổi luồng đăng nhập / đặt đơn / thanh toán; KHÔNG sửa client/src/pages/BanHang/**, server/utils/donApp.js (chỉ đọc để chặn), server/routes/orders.js.
- KHÔNG gộp, KHÔNG đụng main.

## Chủ quán duyệt kế hoạch — 01.12.2026 19:10 ("đồng ý hết", chat bàn 44 chép)
- Đã ghép main 159e8aed (có #125): mục "Đã hẹn — XOA-TK-1" trong `HOP_DONG_API_KH.md` là TÊN CHỐT — làm ĐÚNG hợp đồng, lệch kế hoạch thì theo hợp đồng (Q6):
  thiếu / sai `xac_nhan` → 400 `XAC_NHAN_SAI` (không phải `YEU_CAU_KHONG_HOP_LE`); `the: { hang_ten, het_han | null } | null`; `goi_tra_truoc_con: [{ ten, con_lai }]`
  (không thêm `gia_tri`). Khi xong: chuyển phần XOA-TK-1 lên bảng cửa, ghi PHIEN_BAN 27 tạm — chat đánh lại số lúc gộp.
- Q1 đồng ý: phép kiểm "đúng 5 loại dòng ví" → đúng 6 (thêm `xoa_tai_khoan`), vẫn so BẰNG.
- Q2, Q3, Q5, Q9 đồng ý: thêm Phạm vi (dưới); Q5 mã mới `KHOI_PHUC_THIEU_KHACH`; Q9 tách hàm chung "gói còn dùng" / "thu hồi thẻ", hai route gọi lại hàm (hành vi không đổi
  — bài thử cũ của gói / thẻ phải xanh nguyên).
- Q4 đồng ý: khoá công tắc xoá tài khoản chỉ chủ quán sửa được, kể cả qua `PUT /api/pos/settings`.
- Q7 đồng ý (tiền): còn yêu cầu hoàn đang chờ → CHẶN xoá, tính vào `don_dang_lam`, `chan: "CON_DON_DANG_LAM"` (409 `CON_DON_DANG_LAM`) — KHÔNG thêm mã mới. Khoản về sau
  lần xoá (huỷ đơn cũ, đền, QR muộn) vẫn ghi sổ như thường; dòng Đối soát "Số dư khách bỏ" chỉ tính dòng `xoa_tai_khoan`; quán xử lý tay nếu khách liên hệ.
- Q8 đồng ý: `pos_payos_su_kien` chỉ thay SĐT, giữ phần còn lại (chứng từ ngân hàng).
- Nối với THONG-BAO-1 (xoá tài khoản → gỡ máy nhận thông báo của khách): máy KHÔNG làm ở nhánh này; chat nối lúc gộp việc gộp sau.
