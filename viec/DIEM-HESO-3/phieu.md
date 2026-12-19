# DIEM-HESO-3 — Hệ số điểm linh hoạt: số lẻ nửa, chủ quán đặt mức cao nhất, nhân điểm theo đợt (+ bỏ dòng "Món trị liệu nhân đôi ×2")

<!-- Chat POS bàn 51 soạn 19.12.2026 09:30. Chủ quán 19.12 08:07 "×1…×5 hơi cứng"; 09:03 hỏi làm cả 3 cách; 09:15: "các việc liên quan đến tiền cần lên kế hoạch thật cẩn thận,
     giả lập các tình huống lỗi có thể xảy ra để có phương án phòng trừ" — LUẬT CHO KẾ HOẠCH NÀY. 09:03: "Bỏ cũng được vì đã có cài đặt" (dòng mờ "Món trị liệu nhân đôi ×2",
     Settings.jsx ~1239). Nền: DIEM-HESO-2 (gộp #251, hệ số dòng ghi vào pos_order_items.tich_diem 0/1–5, nhân vào tien_hang_diem lúc bán, HE_SO_DIEM_TOI_DA = 5 ở
     utils/diemThat.js:28), GIAM-DOT-1 (Đợt giảm giá — utils/dotGiam.js, bảng pos_dot_giam / pos_dot_giam_mon, theo kênh + thời gian), GIOVANG-1 (giá theo giờ TẠO phiên — Q4),
     DIEMHOAN-1 / HOAN-TIEN-2 (thu điểm theo tỉ lệ tiền hoàn, không âm), LAM-TRON-1b (mã bill × hệ số Cài đặt). Việc ĐIỂM → **CHỜ DUYỆT KẾ HOẠCH**. Model: **Opus**. -->

**CHỜ DUYỆT KẾ HOẠCH** — máy đọc code, viết `ke_hoach.md`, push, DỪNG. Kế hoạch PHẢI có mục **"Bảng tình huống lỗi"** (dưới) — mỗi dòng: chuyện gì xảy ra · máy xử lý
thế nào · ca thử nào khoá · đột biến nào bắt.

## Nghiệm thu
1. **Số lẻ nửa:** hệ số món chọn được ×1 · ×1,5 · ×2 · ×2,5 … tới mức cao nhất. Lưu sao cho không sai số (đề xuất lưu số nguyên ×10 hoặc ×2 — kế hoạch chọn, nêu lý do); điểm vẫn
   làm tròn xuống MỘT lần ở cuối đơn (không từng dòng). Dữ liệu cũ (1–5 nguyên, NULL) đọc đúng như cũ.
2. **Mức cao nhất do chủ quán đặt:** ô ở Cài đặt › Điểm & quà (mặc định 5, giới hạn cứng an toàn do máy đặt — kế hoạch đề xuất, vd 10); chỉ chủ quán (+ PIN nếu kế hoạch thấy cần),
   ghi nhật ký Cài đặt. Hạ mức xuống dưới hệ số món đang đặt → kế hoạch chọn cách an toàn (đề xuất: không tự sửa món, báo danh sách món vượt, tính theo min(hệ số món, mức) cho tới khi sửa).
3. **Nhân điểm theo đợt:** dùng lại Đợt giảm giá — một đợt chọn được kiểu "nhân điểm ×k" cho các món trong đợt (thời gian, kênh như đợt hiện có). Món có hệ số riêng + đang trong đợt
   → lấy số LỚN hơn (không nhân dồn). Mã bill ×2 vẫn nhân trên điểm đơn. Giờ vàng / Flash → 0 điểm như cũ. Phiên thanh toán xét đợt theo giờ TẠO phiên (cùng luật GIOVANG-1 Q4).
4. Mọi đường điểm đi CÙNG hàm: bán quầy / App, nhập mã bill (cửa cũ + `/nhap-ma-bill`), thu nợ (nếu còn), hoàn / đền / huỷ (thu lại theo hệ số LÚC BÁN), Đối soát, bất biến I8,
   báo giá App `diem_du_kien`.
5. `/api/kh`: `he_so_diem` có thể lẻ (vd 1.5) — chỉ đổi dải giá trị, giữ tên trường; nếu kế hoạch thấy cần thêm trường đợt (vd `nhan_diem_dot { he_so, den }`) thì chỉ THÊM.
   PHIEN_BAN tăng + thư App KH (App hiện "×1,5 điểm", "×3 điểm tới 25/12").
6. Bỏ dòng mờ "Món trị liệu nhân đôi ×2" ở Cài đặt › Điểm & quà (chủ quán 19.12). Grep mọi chỗ còn dùng khoá cũ của dòng này (nếu có) — dọn hoặc ghi Phát hiện.
7. Đối soát có dòng xem nhanh "điểm phát ra nhờ hệ số / đợt" trong kỳ (để chủ quán thấy bất thường) — kế hoạch đề xuất cách đơn giản nhất, không thêm câu SQL nếu đã có trần số câu.

## Bảng tình huống lỗi phải giả lập (tối thiểu — kế hoạch thêm nếu thấy)
- Hệ số món / đợt đổi GIỮA lúc khách đang thanh toán (phiên tạo trước, chốt sau; đợt hết giờ khi phiên đang chờ).
- Hai đợt nhân điểm chồng nhau cùng món; đợt nhân điểm trùng đợt giảm giá cùng món; đợt trùng Giờ vàng.
- Hệ số lẻ trên đơn có mã giảm / voucher / tiền thừa làm tròn / gói / topping → số tay (phân số lẻ, làm tròn một lần).
- Hoàn một phần, đền một món, huỷ đơn SAU khi chủ quán đã đổi hệ số / đợt đã hết → thu lại theo hệ số lúc bán; khách đã tiêu bớt điểm → về 0 không âm.
- Nhập mã bill ×2 sau khi đợt hết; hai người cùng nhập một mã (một lần cộng).
- Chủ quán hạ mức cao nhất xuống dưới hệ số món đang đặt; nhập sai (0, âm, 2,3, chữ) ở mọi cửa sửa món / đợt / cài đặt.
- Nhân viên không quyền sửa hệ số / đợt / mức → 403, không ghi.
- Hai người cùng lưu đợt / cài đặt cùng lúc; lỗi mạng giữa ghi đơn và cộng điểm (một giao dịch); bấm hai lần.
- Dữ liệu cũ trước việc này; sao lưu → khôi phục mang đúng hệ số dòng đơn.
- App gửi `he_so_diem` / điểm tự tính → máy chủ bỏ qua, tự tính.

## Phạm vi
- viec/DIEM-HESO-3/**
- server/**
- client/src/pages/**
- client/src/components/**
- client/src/utils/**
- client/dist/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- cong_cu/gia_lap/bat_bien.js
- cong_cu/gia_lap/kich_ban.js
- cong_cu/thu_gia_lap.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
Vừa–lớn (~800 dòng gồm bài thử) — kế hoạch được đề xuất chia 3a (số lẻ + mức cao nhất + bỏ dòng cũ) / 3b (đợt nhân điểm) nếu vượt.

## Đổi cấu trúc DB
có — bước số trống kế tiếp (100 DOISOAT-XULY-1 đã giữ → 101; trùng lúc gộp thì chat đánh lại).

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không tính điểm theo số màn hình / App gửi. Không xoá / đổi tên trường /api/kh đang dùng. Không đổi luật Giờ vàng = 0 điểm, luật thu điểm khi hoàn.
- Không đụng `ban_mau_pos/` (không thêm nhãn ở màn Bán hàng — DIEM-HESO-2 Q4).
