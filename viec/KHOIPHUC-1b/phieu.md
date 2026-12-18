# KHOIPHUC-1b — Diễn tập khôi phục thêm: đơn sàn, khoản hoàn tiền mặt / CK, mã bill nhập qua App, đơn App + giao; kiểm sổ phủ nhóm ĐỎ của Đối soát

<!-- Chat POS bàn 51 soạn 19.12.2026 04:25. Nguồn: bảng tiến độ KHOIPHUC-1b ("Diễn tập khôi phục thêm đơn sàn, khoản hoàn tiền mặt / CK, mã bill nhập qua App") + Phát hiện
     KHOIPHUC-1 (viec/KHOIPHUC-1/trang_thai.md): đơn App KH / giao Ahamove ghi CHƯA KIỂM; kiểm sổ khôi phục (`doiSoat.js` lechToanSo) chỉ chạy BAT_BIEN I1–I21 trong khi màn
     Đối soát xếp ĐỎ thêm D1 / CK / XNT / DC / DEN; khách xoá tài khoản sau giờ sao lưu sống lại ở máy B. Luật KHOIPHUC-1 (chủ quán duyệt 18.12, phiếu 8139b055): khôi phục sổ
     tiền chỉ vào máy trống, chủ quán + PIN, tự kiểm sổ, Q1 b "chỉ chặn nhóm ĐỎ NHƯ MÀN ĐỐI SOÁT". Việc TIỀN / DỮ LIỆU KHÁCH → **CHỜ DUYỆT KẾ HOẠCH**. Model: **Opus**. -->

**CHỜ DUYỆT KẾ HOẠCH** — máy đọc code, viết `ke_hoach.md`, push, DỪNG.

## Nghiệm thu
1. Bài diễn tập khôi phục (`cong_cu/thu_KHOIPHUC1.js` hoặc bài mới `thu_KHOIPHUC1b.js`) dựng trên máy A rồi khôi phục sang máy trống B, so từng bảng + Đối soát hai máy BẰNG nhau, thêm:
   đơn sàn (KENH-1b, có khoản tiền sàn chuyển về), khoản hoàn tiền mặt và chuyển khoản (HOAN-TIEN-2, có ảnh biên lai nếu bảng ảnh nằm trong sao lưu), mã bill 8 số đã nhập qua
   App (LAM-TRON-1b: điểm × hệ số + tiền thừa vào ví), đơn App KH (phiên → đơn) và đơn giao (chuyến Ahamove — dữ liệu chèn SQL, ghi rõ), quán tặng (TANG-TAY-1), hệ số điểm (DIEM-HESO-2),
   Giờ vàng từng món (GIOVANG-1), hộ kinh doanh (DONVI-1a — nếu đã gộp lúc làm).
2. Kiểm sổ của khôi phục chạy ĐỦ các phép ĐỎ mà màn Đối soát dùng (không chỉ I1–I21) — đúng Q1 b của KHOIPHUC-1 — bằng MỘT hàm dùng chung với màn Đối soát (không chép danh sách).
   Tệp làm màn Đối soát ĐỎ ở bất kỳ nhóm nào → khôi phục bị chặn như ĐỎ bất biến.
3. Khách đã xoá tài khoản trên máy A SAU giờ sao lưu: kế hoạch đề xuất cách an toàn (vd sau khôi phục chạy lại ẩn danh theo nhật ký xoá — đã có `chayLaiAnDanh`?) — đọc code thật, chọn
   đường đơn giản đúng; ghi rõ vào hướng dẫn khôi phục 5 bước nếu không chặn được bằng máy.
4. Không đổi đường khôi phục ngoài phần kiểm sổ (mục 2) và mục 3; bài KHOIPHUC-1 cũ vẫn xanh.

## Phạm vi
- viec/KHOIPHUC-1b/**
- server/**
- client/src/pages/**
- client/dist/**
- cong_cu/thu_*.js
- cong_cu/gia_lap/bat_bien.js
- cong_cu/thu_gia_lap.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
Vừa (~600 dòng, phần lớn bài thử).

## Đổi cấu trúc DB
không (nếu buộc phải có → kế hoạch nêu, bước số trống kế tiếp).

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không nới phép chặn khôi phục. Không đổi /api/kh. Không chạm dữ liệu thật (data/, Turso) — chỉ kho tạm.
