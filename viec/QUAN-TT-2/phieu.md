# QUAN-TT-2 — Thông tin pháp lý của hộ kinh doanh trong "Thông tin quán" (chân trang web theo Luật TMĐT 2025 / NĐ 248/2026)

<!-- Phiếu chat POS bàn 49, 10.12.2026 11:45. Chủ quán duyệt chân trang web + mục App "Về Tứ Quý Đường & chính sách" 09.12 17:08
     (demo https://claude.ai/artifact/GmT82SpjnTfH6iP4MDZQ1P tab 4) và 10.12 11:30 yêu cầu làm giao diện theo yêu cầu Bộ Công Thương.
     Chân trang cần: tên hộ kinh doanh, số Giấy chứng nhận đăng ký hộ kinh doanh, ngày cấp, nơi cấp, mã số thuế, người đại diện. POS chưa có ô nào
     (grep ma_so_thue trong server/ chỉ thấy hồ sơ hoá đơn của KHÁCH). Theo nguyên tắc v43/v45 "thêm ở POS là App tự có": thêm ô vào MỘT nguồn
     server/utils/thongTinQuan.js (KHOA_QUAN) — App KH đọc qua GET /api/kh/quan. Việc THƯỜNG (không tiền) → chạy thẳng, không chờ duyệt. Hạn gộp trước 20:00 11.12. -->

## Nghiệm thu
- K1 Cài đặt › Thông tin quán thêm 6 ô (cùng hộp, cùng nút Lưu, mỗi ô có tích "Hiện trên web" như 6 ô cũ): **Tên hộ kinh doanh** (vd "Hộ kinh doanh Tứ Quý
  Đường"; ≤ 150) · **Số GCN đăng ký hộ kinh doanh** (≤ 50) · **Ngày cấp** (chữ tự do ≤ 30, vd "05/03/2024") · **Nơi cấp** (≤ 150) · **Mã số thuế** (10 số; 12 số —
  hộ kinh doanh / cá nhân dùng số định danh cá nhân làm MST; hoặc dạng chi nhánh 0123456789-001; mẫu hằng số có tên trong thongTinQuan.js, mã lỗi `MST_SAI`;
  KHÔNG dùng `MAU_MST` của hồ sơ khách vì mẫu đó không nhận 12 số) · **Người đại diện** (≤ 100).
  Ô trống được lưu (xoá). Nhóm 6 ô dưới tiêu đề nhỏ "Thông tin pháp lý (hiện ở chân trang web)".
- K2 `GET /api/kh/quan` trả thêm 6 trường: `ten_ho_kd, so_dkhkd, ngay_cap_dkhkd, noi_cap_dkhkd, ma_so_thue, nguoi_dai_dien` (chuỗi hoặc `null`, cùng luật null
  của v45). Thêm bằng cách mở rộng `KHOA_QUAN` / `TRAN_QUAN` / `TEN_O` (khoá pos_settings `store_ten_ho_kd`, `store_so_dkhkd`, `store_ngay_cap_dkhkd`,
  `store_noi_cap_dkhkd`, `store_ma_so_thue`, `store_nguoi_dai_dien`) — KHÔNG viết đường đọc / ghi thứ hai. Bản sao phía quầy `client/src/utils/thongTinQuan.js`
  O_QUAN cập nhật cùng (thu_QUANTT1 so hai bên).
- K3 Hợp đồng `HOP_DONG_API_KH.md`: tăng `PHIEN_BAN` (số TẠM — chat đánh lại lúc gộp), dòng `GET /quan` + "Ghi chú v…" (6 trường, null = không hiện), nhật ký
  cuối file. `cong_cu/thu_HOPDONG_KH.js` xanh.
- K4 Bài thử: lưu / đọc đủ 6 ô · MST 10 số, 12 số, 0123456789-001 → nhận; 9 số, 11 số, 13 số liền, chữ → 400 `MST_SAI`, không khoá nào được ghi (luật "sai một khoá thì không ghi khoá nào")
  · quá trần từng ô → 400 `QUA_DAI` đúng tên ô · bỏ tích web → null · chưa nhập → null · 6 ô cũ không đổi hành vi (ca đối chứng). Bài thử cũ khoá ĐÚNG danh sách
  trường của `/quan` → sửa đúng dòng danh sách (LUAT_XAY_APP §6.7). Đột biến: bỏ một khoá khỏi KHOA_QUAN · nới MAU_MST · bỏ tích web của trường mới.
  `npm test`, build client + `--day-du`, `cong.js chay` ĐẠT.
- K5 Thao tác cho chủ quán thử tay (ghi trong báo cáo): Cài đặt › Thông tin quán › nhập 6 ô › Lưu › mở `https://www.pos-tuquyduong.io.vn/api/kh/quan` thấy đủ.

## KHÔNG làm
- Không in MST / số ĐKHKD lên hoá đơn (việc khác, sau khai trương). Không đổi App KH (chat gửi thư App KH vẽ chân trang).

## Phạm vi
- viec/QUAN-TT-2/**
- server/utils/thongTinQuan.js
- server/routes/settings.js
- client/src/utils/thongTinQuan.js
- client/src/pages/CaiDat/ThongTinQuan.jsx
- client/dist/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- cong_cu/gia_lap/**

## Ngân sách
~80 dòng code + ~150 dòng thử.

## Đổi cấu trúc DB
không (khoá mới trong pos_settings)

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không sửa server/utils/hoSoKhach.js.
