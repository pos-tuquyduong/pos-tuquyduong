# THONG-BAO-KM-1 — Bảng gửi thông báo cho khách (khuyến mãi, món mới, nhắc voucher, ngày lễ): soạn · xem trước · gửi thử · gửi ngay / hẹn giờ · lịch sử

<!-- Phiếu do chat POS bàn 49 soạn 08.12.2026 17:55 (main sau PR #200). Việc có DỮ LIỆU KHÁCH + gửi tin ra ngoài → **CHỜ DUYỆT KẾ HOẠCH**.
     Chủ quán 16:12 hỏi gửi tin khuyến mãi / món mới, hẹn giờ; 16:18 xem demo https://claude.ai/artifact/LCnfuh8qDFsxWmobK2eERV (slug 9b82f62f-82b1-44e9-bbd3-c8d753286bf8) —
     "nên làm thành 1 bảng điều khiển"; 16:28 "quan trọng vì cần quản lý tin gửi đến máy khách cho cả trình duyệt, Android và iOS"; 17:47 lùi khai trương sang 10.12 để
     "chạy nốt các việc còn dở" → gộp 09.12 nếu kịp (ngừng gộp 20:00 09.12), không kịp thì gộp ngoài giờ bán sau khai trương.
     a/b/c theo đề xuất chat: tối đa 1 tin quảng cáo / khách / ngày (chủ quán đổi được) · giờ im lặng 21:00–08:00 (tin hẹn rơi vào thì lùi sang giờ kết thúc) ·
     chỉ chủ quán gửi (quyền mới cho quản lý, mặc định TẮT, bật ở "Ai được làm gì").
     CHAT ĐÃ ĐỌC (main): server/utils/thongBao.js (141 dòng — hàng đợi trong bộ nhớ xep/chayHang, guiApns, guiWeb, canGo gỡ máy hỏng, guiDon theo khach_id, donXong; bảng tb_thiet_bi
     cột cho_phep), server/utils/khoaThongBao.js (khoá APNs / VAPID từ biến môi trường — đã cài trên Render 08.12), server/routes/kh/thietBi.js (POST /thiet-bi: cho_phep.don_san_sang
     → cột cho_phep 0/1), server/utils/danhSachQuyen.js (MỘT nguồn quyền "Ai được làm gì"), server/viec/ (khuôn mục nghiệp vụ: duong/tinh/duLieu), server/index.js:137 (mount /api/pos/viec),
     client/src/App.jsx:19, 98. -->

**CHỜ DUYỆT KẾ HOẠCH** — máy đọc code, viết `viec/THONG-BAO-KM-1/ke_hoach.md` (lời thường + câu hỏi có đề xuất), rồi DỪNG.

## Nghiệm thu
- B1 **Mục nghiệp vụ mới** `server/thong_bao/` (duong.js · tinh.js · duLieu.js — khuôn LUAT_XAY_APP §3), mount `/api/pos/thong-bao`. Gửi qua ĐÚNG đường gửi có sẵn trong
  `server/utils/thongBao.js` (guiApns / guiWeb / canGo / hàng đợi) — tách phần dùng chung thành hàm, KHÔNG chép (một quy tắc — một hàm). Tin "Đơn đã sẵn sàng" giữ nguyên hành vi.
- B2 **Đồng ý nhận tin quảng cáo (Apple 4.5.4 + luật quảng cáo VN):** tin khuyến mãi CHỈ gửi tới máy đã đồng ý SAU khi App hiện câu xin phép có chữ "ưu đãi, món mới".
  Đề xuất (máy xác nhận / phản biện trong kế hoạch): `POST /thiet-bi` nhận thêm `cho_phep.khuyen_mai` (true/false); App bật MỘT công tắc chung → gửi cả `don_san_sang` và `khuyen_mai`
  (chủ quán 08.12: một công tắc); máy đăng ký trước khi App có câu mới → `khuyen_mai` chưa có = KHÔNG nhận tin quảng cáo. Hợp đồng /api/kh tăng PHIEN_BAN (số lấy lúc gộp),
  ghi nhật ký; bài thử hợp đồng xanh. Thư cho App KH + App iPhone (chat soạn).
- B3 **Tin:** tiêu đề ≤ 50, nội dung ≤ 150 (đếm ký tự; máy chủ kiểm lại), `mo` ∈ { trang_chu, menu, mon:<mã món có thật>, vi, uu_dai } (danh sách trắng; App mở đúng chỗ — hợp đồng ghi
  `loai: "khuyen_mai"`, `mo`). Không ảnh, không link ngoài (đợt này).
- B4 **Gửi tới:** tất cả khách đã đồng ý · theo hạng thẻ (hạng có trong dữ liệu, không viết cứng) · khách chưa có đơn ≥ N ngày. Màn hiện số khách / số máy trước khi gửi
  (tách trình duyệt / Android / iPhone nếu phân biệt được từ dữ liệu máy — kế hoạch nói rõ đo được gì).
- B5 **Giới hạn:** mỗi khách tối đa `toi_da_ngay` tin quảng cáo / ngày (mặc định 1, cài 1–3) — khách đã đủ thì bỏ qua, màn báo trước số bị bỏ qua. Giờ im lặng (mặc định 21:00–08:00,
  giờ VN qua `getNow`) — gửi ngay trong giờ im lặng → hỏi "Hẹn sang 08:00?"; tin hẹn rơi vào → lùi sang giờ kết thúc. Tin "đơn sẵn sàng" KHÔNG tính / không bị giờ im lặng chặn.
- B6 **Hẹn giờ không mất tin:** tin hẹn lưu CSDL (bước nâng cấp mới, chỉ THÊM). Máy chủ kiểm tin tới giờ theo nhịp (setInterval) + lúc khởi động (gửi bù tin quá giờ ≤ X phút,
  quá lâu thì đánh dấu "lỡ giờ — không gửi", chủ quán gửi lại tay). Mỗi tin chỉ gửi MỘT lần dù hai nhịp / hai máy chủ chạy đua (điều kiện trong câu ghi + kiểm `changes`).
  Render free ngủ → kế hoạch ghi rõ: hẹn giờ đúng giờ cần Render Starter (chủ quán nâng 10.12).
- B7 **Màn POS "Gửi thông báo khách"** (đúng demo): Soạn (mẫu nhanh, xem trước màn khoá, gửi thử cho tôi — gửi tới máy của CHÍNH người đang đăng nhập nếu đã đăng ký; không có máy → nói
  rõ cách đăng ký), Đã hẹn (sửa / huỷ trước giờ), Đã gửi (số máy đã gửi, lỗi / đã gỡ, lượt mở nếu App báo được — kế hoạch nói rõ có làm đợt này không), Cài đặt (toi_da_ngay,
  giờ im lặng). Vào từ Quản lý (một chỗ). Mọi chữ tiếng Việt, điện thoại 390 px không tràn.
- B8 **Quyền:** chủ quán luôn được; quyền mới `gui_thong_bao_khach` (nhóm "App khách hàng") trong danh sách quyền, quản lý mặc định TẮT. Route kiểm `checkPermission`; nhân viên 403.
- B9 **Bài thử ĐỎ trên gốc** (phần TĨNH đỏ trên gốc — cổng GitHub KHÔNG có Chromium; `SỐ CA` chỉ đếm ca tất định): kiểm dài / mo sai / hạng sai → 400; không quyền → 403;
  chỉ máy `khuyen_mai` = 1 nhận; giới hạn ngày (ca đúng ngưỡng + trên ngưỡng); giờ im lặng (20:59 / 21:00 / 07:59 / 08:00); tin hẹn gửi đúng một lần khi hai nhịp đua; khởi động gửi bù /
  lỡ giờ; huỷ trước giờ → không gửi; tin "đơn sẵn sàng" không đổi. Đột biến VS- / BV- từng vế, có đối chứng. `npm test`, build, `--day-du`, `/ra-soat`, `/soat-bao-mat`, `cong.js chay` ĐẠT.
- B10 Thử tay (chủ quán): (1) bật "Gửi thông báo cho khách"; đăng ký nhận tin trên điện thoại của bạn ở App web → (2) Quản lý › Gửi thông báo khách → mẫu "Món mới" → Gửi thử cho tôi
  → thấy tin trên màn khoá, bấm vào mở đúng món → (3) hẹn một tin sau 5 phút → tới giờ nhận được; huỷ một tin hẹn khác → không nhận.

## Bổ sung chủ quán 10.12 (08:02 Giờ vàng A — thư App KH 10.12; 08:47 "Đồng ý 2")
- B8 **Ô "Người nhận"** đầu bảng Thông báo: số khách đang bật tin Đơn hàng · số khách đang bật Ưu đãi & tin mới · tách iPhone / Android / trình duyệt ·
  số khách TẮT ưu đãi trong 30 ngày qua. Đếm KHÁCH (không đếm máy), khách `XOA-` không tính. Câu đếm dùng chung hàm với câu chọn người nhận (luật 3).
- B9 **Sổ đồng ý nhận ưu đãi** `tb_km_dong_y` — CHỈ THÊM dòng (khuôn `pos_kh_dong_y` bước 048): khach_id, loai máy, don_hang 0/1, uu_dai 0/1, luc, nguon
  (`dang_ky_may` · `doi_cong_tac` · `go_may`). Ghi MỖI lần trạng thái của khách đổi (POST /thiet-bi đổi cờ, DELETE máy, Apple báo gỡ máy). Không SĐT / tên /
  token. Không câu sửa / xoá nào trong server/ (bài thử quét như thu_DONGY1 T1b). Xoá tài khoản GIỮ sổ (bằng chứng, chỉ id). Sao lưu: có; khôi phục: KHÔNG.
- B10 **Giờ vàng = phương án A**: POS tự gửi khi một Giờ vàng BẮT ĐẦU; nhóm "Ưu đãi & tin mới"; `mo = gio_vang`; tính vào trần 2 tin/ngày; giờ yên lặng
  21:00–08:00 → chỉ vào hộp tin. Bảng có dòng bật / tắt "Tự báo khi Giờ vàng bắt đầu" (mặc định BẬT) + sửa mẫu chữ. Đây là một LUẬT tự động (luật 2 —
  một file trong `server/thong_bao/luat/`).
- B11 Xoá tài khoản: xoá dòng hộp tin `tb_km_nhan` của khách trong cùng giao dịch xoá (gọi từ `xoaTaiKhoan.js` — việc XOA-TB-1 thêm xoá `tb_thiet_bi`,
  gộp trước; ghép main rồi thêm vào ĐÚNG chỗ đó, không viết đường xoá thứ hai). Thêm `server/utils/xoaTaiKhoan.js` vào Phạm vi.
- B12 (chủ quán 10.12 14:34 "đồng ý") **Ưu đãi chung cho khách CHƯA đăng nhập**: cửa `GET /api/kh/thong-bao/chung` KHÔNG cần token, giới hạn lượt / IP
  dùng chung trần với `/menu` (≤ 300 / phút, 429 `QUA_NHIEU_LAN`). Trả tin nhóm **"Tất cả khách"** còn hạn, chưa huỷ, đã tới giờ gửi (tối đa 50, mới trước) —
  KHÔNG tin nhắm nhóm (hạng, lâu chưa ghé, sinh nhật…), KHÔNG tin đơn, KHÔNG dữ liệu khách. Cùng dạng phần tử với `GET /thong-bao` (bỏ trường riêng của khách:
  đã đọc…). Công tắc quán tắt → 404 như G8l. Bài thử: tin nhóm riêng không lộ (BV), tin hết hạn / huỷ / hẹn chưa tới không có, không token vẫn 200.
  Hợp đồng ghi cửa mới. Q7 đổi: khách chưa đăng nhập VẪN có chuông (App gọi cửa này). Chính sách bản 3 mục 2.6 đã ghi.
- Hạn mới: gộp trước 20:00 11.12 (khai trương 12.12); bước 3 chưa xong thì gộp phần đã xong, ẩn phần chưa xong (Q11).

## KHÔNG làm
- Không gửi qua SMS / Zalo / email. Không ảnh trong tin. Không đổi tin "đơn sẵn sàng". Không gửi tới khách chưa đồng ý quảng cáo. Không phần App KH / App iPhone (chat soạn thư).

## Phạm vi
- server/utils/xoaTaiKhoan.js
- viec/THONG-BAO-KM-1/**
- server/thong_bao/**
- server/utils/thongBao.js
- server/utils/danhSachQuyen.js
- server/routes/kh/thietBi.js
- server/routes/kh/index.js
- server/index.js
- server/database.js
- server/nang_cap/07*_*.js
- server/nang_cap/chay.js
- HOP_DONG_API_KH.md
- client/src/pages/ThongBaoKhach/**
- client/src/pages/QuanLy/**
- client/src/pages/Settings.jsx
- client/src/App.jsx
- client/src/utils/api.js
- client/dist/**
- cong_cu/thu_*.js
- cong_cu/gia_lap/**
- kiem_tra_truoc_khi_giao.js
- server/routes/backup.js
- server/routes/settings.js
- client/src/pages/CaiDat/ThongBaoKhach.jsx
- client/src/pages/CaiDat/AppKhachHang.jsx
- server/routes/discount-codes.js
- client/src/pages/DiscountCodes.jsx
- server/nang_cap/083_thong_bao_km.js   (chat bàn 50 đánh lại từ 076 lúc gộp 11.12)
- server/nang_cap/084_tin_sua_han.js   (chat bàn 50 đánh lại từ 077 lúc gộp 11.12)
- server/thong_bao_nv/duong.js   (ghép THONG-BAO-POS-1: gọi guiMayTho)

## Ngân sách
~450 dòng code + ~600 dòng thử (một mục mới; tách theo việc nếu file sắp vượt ~500 dòng).

## Đổi cấu trúc DB
có — chỉ THÊM (bảng tin + lần gửi; cột `khuyen_mai` ở tb_thiet_bi); số bước lấy kế tiếp lúc gộp; ghi lý do.

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không tự gửi tin thật tới khách trong lúc thử (chỉ máy giả / APNs giả).

## Chủ quán trả lời kế hoạch (10.12.2026 16:10 trang duyệt 09.12 + 16:18 demo https://claude.ai/artifact/R9RQQnhsvWcx1NzNt7cnNj — qua chat POS bàn 50)
- **Câu 1 Gửi thử:** CHỈ CHỦ QUÁN bấm "Gửi thử" (quản lý / nhân viên: nút mờ + dòng "Chỉ chủ quán gửi thử được"). Ô "Gửi thử tới SĐT" điền sẵn SĐT quán,
  chủ quán sửa thành số khác được (máy nhận phải đã đăng nhập App bằng số đó và bật thông báo). Máy chủ kiểm quyền, không tin màn.
- **Câu 2 Số tin + giờ yên lặng: LÀM Ô CHỈNH NGAY ĐỢT NÀY** (đổi so với đề xuất), ở Cài đặt › App khách hàng › Thông báo ưu đãi:
  "Mỗi khách nhận tối đa [n] tin / ngày" (1–5, mặc định 2; ngoài khoảng → 400) · "Không gửi từ [21:00] đến [08:00]" (mặc định như hôm nay) ·
  **ô tích "Bỏ giới hạn giờ gửi"** (tích = gửi được mọi giờ, hai ô giờ mờ đi; mặc định KHÔNG tích). Chỉ chủ quán sửa (cùng quyền ô cài đặt quan trọng).
  Tin hẹn rơi vào giờ yên lặng → tự chờ tới hết giờ yên lặng. Hằng số mặc định đặt một chỗ có tên; ghi nhật ký cài đặt nếu NHATKY-CAIDAT-1 đã gộp.
- **Câu 3 Lỡ giờ hẹn (máy chủ ngủ quên): GỬI BÙ dù trễ bao lâu**, TRỪ tin có giờ kết thúc (vd Giờ vàng) mà giờ kết thúc đã qua → không gửi, ghi
  "Lỡ giờ — ưu đãi đã hết". Lúc gửi bù rơi vào giờ yên lặng (khi chưa tích "Bỏ giới hạn giờ gửi") → chờ tới hết giờ yên lặng.
- **Câu 4 Mã săn sale:** ĐỒNG Ý đề xuất (có trong danh sách nhưng tắt, làm ở đợt 2 cùng ô "Hiện trên App" cho mã).
- **Câu 5–9:** ĐỒNG Ý đề xuất (không gửi khi công tắc tắt, ghi "Lỡ giờ — công tắc đang tắt" · Tin quán CÓ tính vào giới hạn · khách chưa đăng nhập:
  theo B12 đã bổ sung (hộp tin chung, chỉ tin "Tất cả khách") · công tắc "Đơn đã sẵn sàng" dùng chung · chỉ gửi tới máy App đã báo lại sau khi bật lại).
- **Câu 10 Sao lưu:** ĐỒNG Ý đề xuất (vào file sao lưu để xem; khôi phục KHÔNG ghi đè).
- **Câu 11 Chia bước:** ĐỒNG Ý 3 bước; ô cài đặt (câu 2) + nút Sửa (câu 12) vào BƯỚC 2. 18:00 11.12 chưa xong bước 3 → gộp phần đã xong, ẩn phần chưa xong.
- **Câu 12 Sửa tin đã hẹn giờ: CÓ NÚT SỬA** (đổi so với đề xuất) cho QUẢN LÝ TRỞ LÊN: sửa chữ, giờ gửi, nhóm khách — tới trước lúc bắt đầu gửi (đã bắt đầu gửi
  → không còn nút Sửa, máy chủ chặn). Ghi lại ai sửa, lúc nào. Nút Huỷ + "Gửi lại tin này" giữ như kế hoạch.
- Phạm vi thêm: `server/routes/backup.js` (câu 10), `server/routes/settings.js`, `client/src/pages/CaiDat/ThongBaoKhach.jsx`, `client/src/pages/CaiDat/AppKhachHang.jsx` (câu 2).
- **Ghép main trước khi làm tiếp:** XOA-TB-1 (v46) + QUAN-TT-2 (v47) đã gộp (main 194b4f39) — B11 sửa CÙNG `server/utils/xoaTaiKhoan.js`; hợp đồng lấy số kế tiếp (tạm), chat đánh lại lúc gộp.
- Hạn: cổng ĐẠT trước 18:00 11.12.

## Chủ quán bổ sung (10.12.2026 16:26, qua chat POS bàn 50)
- **Câu 4 Mã săn sale: LÀM LUÔN** (đổi so với đề xuất), là **BƯỚC 4** (cuối — 18:00 11.12 chưa xong thì để sau khai trương, không chặn bước 1–3):
  - Mã giảm giá (màn Mã giảm giá có sẵn, `pos_discount_codes`) thêm ô tích **"Hiện trên App (mã săn sale)"** — cột mới, bước nâng cấp chỉ THÊM.
  - `GET /api/kh/ma-san-sale` (không token, chung trần với `/menu`): mã đang bật + hiện App + còn hạn + còn lượt → `{ ma, mo_ta, het_han, con_luot }`
    (`mo_ta` dùng hàm mô tả sẵn có `moTaVoucher`; `con_luot` = usage_limit − used_count, `null` khi không giới hạn). Hết lượt / hết hạn → tự biến mất.
  - Loại tin "Mã săn sale" trong bảng gửi: chọn MỘT mã đang "Hiện trên App"; chạm tin mở App ở mục mã đó. Khách dùng mã qua ô `ma_giam` sẵn có của
    `/gio/bao-gia` và `/don` — KHÔNG đường tiền mới, mọi điều kiện + đếm lượt giữ ở máy chủ như hôm nay.
  - Phạm vi thêm: `server/routes/discount-codes.js`, `client/src/pages/DiscountCodes.jsx`. Hợp đồng ghi cửa mới; chat gửi thư App KH vẽ.
- **Câu 11 cách lập kế hoạch (chủ quán):** khoa học, cẩn thận nhưng thông minh và đơn giản để xong nhanh nhất — dùng lại máy có sẵn tối đa, mỗi bước gộp
  được riêng, không dựng thứ chưa cần cho khai trương.
