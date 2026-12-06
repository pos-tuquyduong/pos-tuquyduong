# QUET-2 — Màn khách hiện voucher của khách: khách tự chạm chọn hoặc nhân viên chọn hộ, khách luôn nhìn thấy voucher đang áp

<!-- Phiếu do chat POS bàn 46 soạn 04.12.2026 (main eb5eab8c). Máy: Claude Code · OPUS. Đụng TIỀN (voucher vào giá) → **Chờ duyệt kế hoạch**.
     Chủ quán 03.12 15:04 ĐỔI NGHĨA QUET-2 (thay mục QUET-2 trong DUYET_TRUOC_10122026.md): "màn khách hiện voucher của khách, khách tự chọn hoặc nhân viên chọn hộ, khách vẫn
     nhìn thấy". App KH đề xuất bỏ KH-QUET-2 (App không làm phần này). Chủ quán 04.12 18:54 "mở hết phiên đi".
     CHAT ĐÃ ĐỌC: client/src/pages/BanHang/ChipVoucher.jsx (VOUCHER-2: chip voucher của khách ở quầy, tối đa N = Cài đặt voucher_toi_da, máy chủ báo voucher_loi);
     BanHangMoi.jsx:124 (đọc `/loyalty/vouchers/:phone`), :146, :152-162 (giá do máy chủ tính theo khoá khách + món + mã + voucher);
     server/utils/manKhach.js:124 `dungHien` (màn khách CHỈ có dữ liệu khi đã mở phiên thanh toán — che_do 'thu'), :147 `baoPhien`, :156 `trangThai` (che_do ranh / thu / cam_on),
     routes/man-khach.js:38-49 (quầy gửi bằng JWT; màn khách đọc bằng khoá ghép `canKhoaMan`). -->

**Chờ duyệt kế hoạch** — viết `ke_hoach.md` rồi DỪNG. Kế hoạch có mục **"Màn mới"** (màn khách lúc chọn voucher + chip ở quầy) đủ để chat dựng mẫu HTML cho chủ quán.

## Nghiệm thu
- A1 Khi quầy đã chọn khách có voucher còn dùng được và giỏ có món (TRƯỚC khi mở phiên thanh toán): màn khách chuyển chế độ mới `chon_voucher` — hiện danh sách món + tạm tính
  (như che_do thu) và các thẻ voucher của khách (câu `mo_ta` máy chủ dựng, hiện nguyên), thẻ đang chọn nổi rõ, "đã chọn n / N".
- A2 Khách chạm thẻ trên màn khách → chọn / bỏ → quầy nhận ngay (≤ 2 giây) và chip ở quầy đổi theo; nhân viên chạm chip ở quầy → màn khách đổi theo. MỘT nguồn sự thật cho
  danh sách voucher đang chọn của lượt bán (máy chủ giữ theo máy quầy), không hai bản lệch nhau.
- A3 Mọi giá vẫn do máy chủ tính (`taoDon` chiTinh) với đúng voucher đang chọn; voucher máy chủ báo không dùng được → bỏ chọn ở cả hai màn + lý do (như VOUCHER-2).
- A4 Đã mở phiên thanh toán (che_do thu) → màn khách KHÔNG cho đổi voucher nữa (chỉ hiện voucher đã áp trong danh sách giảm như hôm nay). Muốn đổi → nhân viên huỷ phiên như hôm nay.
- A5 Màn khách chỉ chọn trong voucher CỦA khách đang chọn ở quầy (máy chủ kiểm; khoá ghép màn khách không đọc được ví voucher của khách khác — 403). Đổi / bỏ khách, đơn mới → xoá chọn.
- A6 Công tắc Cài đặt › Màn khách "Cho khách tự chọn voucher" (mặc định BẬT); tắt → màn khách chỉ HIỆN voucher đang áp (không chạm được).
- B1 `cong_cu/thu_QUET2.js` ĐỎ trên gốc: chọn từ màn khách → quầy thấy; chọn từ quầy → màn khách thấy; quá N bị chặn; voucher của khách khác → 403; đang thu không đổi được;
  công tắc tắt; giá khớp khi chọn hai phía (máy chủ tính). Đột biến VS- + BV- + đối chứng. `npm test`, `--day-du`, `bash ban_mau_pos/chay_thu.sh` (186 đạt, không giảm), `/ra-soat`,
  `/soat-bao-mat`, `cong.js chay` ĐẠT.
- B2 Thử tay: quầy chọn khách có 2 voucher + 1 món → màn khách hiện 2 thẻ → khách chạm 1 → quầy thấy chip sáng, tổng giảm đúng.

## KHÔNG làm
- Không đổi cách tính voucher, tối đa N, thứ tự giảm. Không cho chọn voucher trên màn khách khi chưa có khách. Không thêm nút thu ở màn khách. App KH không đổi.
- Màn Bán hàng là bản vẽ đã chốt (CLAUDE.md §9): chỉ THÊM đồng bộ chip; muốn đổi bố cục quầy → dừng hỏi.

## Dừng hỏi khi
- Phải đổi bố cục màn Bán hàng ngoài hàng chip voucher.

## Phạm vi
- client/src/pages/CaiDat/ManKhach.jsx
- viec/QUET-2/**
- server/utils/manKhach.js
- server/routes/man-khach.js
- server/utils/voucherCode.js
- server/routes/loyalty.js
- server/routes/settings.js
- server/nang_cap/057_man_khach_voucher.js
- server/database.js
- client/src/pages/ManKhach/**
- client/src/pages/BanHang/**
- client/src/components/**
- client/src/utils/api.js
- client/dist/**
- ban_mau_pos/**
- cong_cu/thu_*.js
- cong_cu/gia_lap/**
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~300 dòng code + ~300 dòng thử.

## Đổi cấu trúc DB
có thể — bước **057** nếu cần (chỉ THÊM); không cần thì bỏ trống số.

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không sửa ban_mau_pos ngoài phần chip voucher đồng bộ (sửa thì chạy chay_thu.sh, số phép không giảm).

## Chat POS bàn 46 duyệt kế hoạch (05.12.2026 08:40 — QUET-2 nghĩa mới 03.12)
- Câu 1 CÓ: thêm `client/src/pages/CaiDat/ManKhach.jsx`. Câu 2 đồng ý (xử lý theo thứ tự tới máy chủ; bấm thu khi vừa đổi → không thu, báo kiểm lại; áp mọi cách trả).
- Câu 3 đồng ý (giữ trong bộ nhớ máy chủ, không ghi SĐT vào kho). Câu 4 CÓ: ẩn mã voucher trên màn thu ngay trong việc này (hiện tên / mô tả, không hiện mã) + ca thử.
- **GIAO DIỆN MÀN KHÁCH CHỜ MẪU:** làm máy chủ + bài thử trước; màn `chon_voucher` chỉ code sau dòng `MẪU ĐÃ DUYỆT: QUET-2`.

## Chat POS bàn 46 — soát gộp (06.12.2026 01:30)
MẪU ĐÃ DUYỆT: QUET-2 (chủ quán duyệt tab ③ "Màn khách chọn voucher" của "Mẫu màn mới đợt B" lúc 11:08 ngày 05.12; máy đã code theo mẫu đó)
