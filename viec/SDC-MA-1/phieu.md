# SDC-MA-1 — Sổ địa chỉ quầy: dán mã vị trí (Plus Code) vào ô chữ khi THÊM / SỬA → máy chủ tách mã, lưu làm VỊ TRÍ của địa chỉ (không xoá im lặng)

<!-- Phiếu do chat POS bàn 50 soạn 11.12.2026 19:00 (main sau #218). Nguồn lỗi: chat thử Ahamove `KET_QUA_THU_AHAMOVE_GUI_POS_11122026.md` (A4 ca 4, 5).
     Chủ quán chốt 11.12 18:58 (trả lời chat): "Lưu mã vào thông tin địa chỉ của khách" — khớp luật 01.12 "nhân viên dán mã khách gửi" và câu 3 của
     SO-DIA-CHI-1 ("bỏ dòng gợi ý; nhân viên dán vẫn được"). Việc đụng PHÍ GIAO (tiền) nhưng thiết kế đã chốt → chat duyệt kế hoạch thay: LÀM THẲNG TỚI HẾT,
     ghi ke_hoach.md ngắn rồi code luôn, không dừng chờ. Hạn: cổng ĐẠT trước 12:00 T7 12.12 (giờ chốt gộp 20:00 T7). -->

## Lỗi (đo trên bản thử, quầy, khách THU AHAMOVE 2)
- "+ Địa chỉ khác" (gõ một lần) dán "…, 7PG7XVW3+3Q" → báo phí theo MÃ (đúng, 0,93 km).
- "Thêm địa chỉ vào sổ" / "Sửa" dán "Số 8 ngách 74/3 ngõ 74 Trường Chinh, Hà Nội, 7PG7XRXQ+RC" (cuối) hoặc "7PG7XRXQ+RC, 5 Ngách 2 Ngõ 165 Cầu Giấy" (đầu)
  → khi Lưu mã bị CẮT BỎ (`server/utils/soDiaChi.js` kiemDiaChi: `boMaViTri(c)`), địa chỉ lưu "chưa có vị trí", báo phí `{dia_chi_id}` đi theo chữ
  → lệch tới 5,9 km (51.000đ thay vì 18.000đ). Ô sửa cũng không còn mã.

## Nghiệm thu
- Quầy THÊM / SỬA địa chỉ trong sổ: chữ có Plus Code ĐẦY ĐỦ (dùng `tachMaViTri` / `MA_DAY_DU` có sẵn ở `server/utils/maViTri.js` — MỘT luật với App và
  đường chuỗi cũ `datTuChuoiCu`) ở đầu, giữa hoặc cuối → máy chủ tách: `ma_vi_tri` = mã (IN HOA), `chu` = phần chữ còn lại đã làm sạch. Báo phí `dia_chi_id`
  gửi Ahamove "<mã>, <chữ>" (ghepDiaChi có sẵn — mã ĐẦU).
- Có mã thì chữ KHÔNG bắt buộc (cùng luật "có vị trí → chữ không bắt buộc" của App, `coViTriHoacChu`). Không mã → luật cũ (chữ ≥ 5 ký tự).
- Quầy SỬA một địa chỉ đã có vị trí (App ghi) mà chữ mới KHÔNG có mã → GIỮ vị trí cũ (không xoá vị trí). Chữ mới CÓ mã → thay vị trí bằng mã mới.
- Quầy vẫn KHÔNG gửi trường `ma_vi_tri` riêng (giữ chặn `YEU_CAU_KHONG_HOP_LE` của kiemDiaChi), KHÔNG đổi mặc định, KHÔNG xoá địa chỉ (câu 7 giữ nguyên).
- Màn quầy KHÔNG BAO GIỜ hiện mã ra chữ (luật SO-DIA-CHI-1 giữ): danh sách sổ, ô giỏ, ô sửa → "Đã xác định được vị trí giao hàng" + "Xem vị trí trên bản đồ ›".
  Ô sửa của địa chỉ đã có vị trí: hiện dòng "Đã xác định được vị trí giao hàng" (không hiện mã) để nhân viên biết đã có.
- Mã nửa vời / sai (không đủ 10 ký tự dạng Plus Code đầy đủ) → giữ cách hiện tại (bỏ mã khỏi chữ) NHƯNG báo nhân viên (không im lặng): lỗi `MA_VI_TRI_SAI`
  (mã lỗi đã có ở v48) "Mã vị trí chưa đúng — dán đủ mã khách gửi (vd 7PG7XRXQ+RC)". Nếu mã đầy đủ thì không lỗi.
- App KH KHÔNG đổi (App đã gửi `ma_vi_tri` riêng). Hợp đồng `/api/kh` KHÔNG đổi (không cửa / trường mới). Nếu máy thấy buộc phải đổi → dừng hỏi.
- Bài thử: 6 ca của thư thử Ahamove (mã đầu, mã cuối, mã giữa, không mã, mã nửa vời, sửa địa chỉ App có vị trí bằng chữ không mã) + ca K5: "+ Địa chỉ khác"
  vẫn giữ mã; App thêm / sửa vẫn như cũ; đường chuỗi cũ `datTuChuoiCu` / `themKhiTaoKhach` không đổi. Ca phí: báo phí `dia_chi_id` của địa chỉ quầy vừa lưu
  gửi chuỗi có mã ĐẦU (giả lập Ahamove, không gọi thật). Đột biến: bỏ tách (quay về boMaViTri) → ĐỎ; tách mà không giữ vị trí cũ khi chữ không mã → ĐỎ.
- Đọc `viec/SO-DIA-CHI-1/` (phieu, tu_lieu, ke_hoach) + `cong_cu/thu_SODIACHI1.js` trước; bài cũ của SO-DIA-CHI-1 khoá "quầy bỏ mã" thì là bài SỬA thường
  (hành vi đã được chủ quán duyệt đổi — LUAT §6.8), ghi `SỐ CA`.

## Phạm vi
- viec/SDC-MA-1/**
- server/utils/soDiaChi.js
- server/utils/maViTri.js
- server/routes/customers.js
- server/routes/customers-v2.js
- server/routes/giao-hang.js
- server/utils/giaoHang.js
- client/src/**
- client/dist/**
- cong_cu/thu_*.js
- cong_cu/gia_lap/**
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~60 dòng code + ~150 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
có (dữ liệu khách)

## Cấm
- KHÔNG gộp, KHÔNG đụng main. KHÔNG gọi Ahamove / dịch vụ bản đồ thật. KHÔNG sửa bản mẫu `ban_mau_pos/` (hành vi màn không đổi; nếu thấy cần thì dừng hỏi).
