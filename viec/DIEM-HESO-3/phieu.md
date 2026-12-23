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

## Chủ quán duyệt kế hoạch 9ae55525 (20.12.2026 18:55, qua chat POS bàn 52, sau bản chạy thử N3XuK9NkRt8FpEBAMmL1T8) — LUẬT

Chủ quán trả lời: **"DIEM-HESO-3 demo: 1B · 2A · 3A · 4A · 5B"** + **"Điểm âm = ok"**. Duyệt kế hoạch với các thay đổi sau (thắng kế hoạch chỗ lệch):

**Đổi so với kế hoạch**
- **1B — BỎ "Hệ số cao nhất" (nghiệm thu 2 bỏ).** Không thêm khoá Cài đặt `diem_muc_he_so`, không dòng mới ở Điểm & quà, không `vuot_muc`, không kẹp theo mức.
  Chỉ còn TRẦN CỨNG của máy `HE_SO_DIEM_TOI_DA = 10` (một hằng số có tên, kiểm ở máy chủ mọi cửa ghi món / đợt + lúc bán). Bậc 0,5.
  Ô chọn hệ số món: ×1 (thường) · ×1,5 · … · ×10. Đợt: ×1,5 … ×10. Lúc bán: `heSoBan = min(10, max(hệ số món, k đợt))`.
  Gỡ khỏi Bảng tình huống lỗi / ca / đột biến mọi dòng về "mức"; giữ ca trần cứng 10 (ngay trên / ngay dưới: 10 qua, 10,5 bị từ chối) + ca 0, âm, 2,3, chữ.
  `/api/kh` `he_so_diem` không còn kẹp mức (chỉ trần 10).
- **2A — nút "+ Tất cả món"** trong form đợt nhân điểm: một chạm thêm mọi món đang bán chưa có trong đợt; vẫn "Bỏ" từng món và "+ Thêm món…" như đợt giảm.
- **3A — hai nút riêng** ở màn Đợt giảm giá: "+ Đợt giảm giá" (như cũ) và "+ Đợt nhân điểm" (chỉ chủ quán thấy). Kiểu đợt cố định lúc tạo (DOT_DOI_KIEU như kế hoạch).
  Danh sách đợt có nhãn "Giảm giá" / "Nhân điểm". Form đợt nhân điểm: tên · từ ngày · đến ngày · kênh · ô chọn ×k · danh sách món (không cột %).
- **4A — món có hệ số riêng nằm trong đợt → lấy số LỚN hơn**, không nhân dồn (đúng kế hoạch 2.3).
- **5B — bill IN nhãn hệ số cạnh tên món** khi hệ số ÁP DỤNG của dòng > 1 (đã gồm đợt, đúng số ghi ở `tich_diem`) và đơn đó có tích điểm
  (Giờ vàng / Flash / kênh sàn / món tắt tích điểm → không in). Dạng "×1,5" / "×3" (dấu phẩy thập phân). Cả hai liên nếu liên 2 có dòng món.
  Thêm vào nhóm "Điểm thưởng" của Cài đặt › Hoá đơn (`NHOM_CHU` trong `client/src/utils/hoaDon.js`) một dòng sửa được "Nhãn nhân điểm cạnh tên món",
  mặc định "×{he_so}", ẩn được (như các dòng điểm khác). Xem trước hoá đơn ở Cài đặt có một dòng mẫu ×1,5. Không đụng `ban_mau_pos/` (bản mẫu không có khối điểm).
  Thêm `client/src/utils/hoaDon.js`, `client/src/components/InvoicePreview.jsx` vào phần kiểm của bài thử (đã trong Phạm vi `client/src/**`).
- **Màn Kho › Món:** dưới ô Hệ số điểm hiện một dòng tính sẵn để chủ quán khỏi nhầm làm tròn, dạng **"1 ly 45.000đ × 2 ÷ 10.000đ = 9 điểm"**
  (giá món · hệ số · "Bao nhiêu tiền = 1 điểm" đang cài · làm tròn xuống). KHÔNG hiện "thường N" (chủ quán đọc 4 × 2 ≠ 9 là sai — vì 4,5 làm tròn xuống 4).
  Phép thuần trong file nhỏ có bài thử; chỉ hiển thị, máy chủ vẫn tự tính.

**Giữ đúng đề xuất mục 9:** 1 A (lưu đúng 1,5) · 4 đợt không bật điểm cho món tắt tích điểm · 5 đợt nhân điểm chỉ chủ quán tạo / sửa / tắt ·
6 Đối soát một dòng gộp (ước) · 7 làm MỘT lượt · 8 hệ số món đọc lúc chốt, đợt theo ngày tạo phiên · **9 điểm âm: GIỮ luật cũ** (chỉ hoàn có duyệt dừng 0;
đền / huỷ / duyệt hoàn cũ được âm). Điểm 2–3 hết hiệu lực do 1B.

Kế hoạch được sửa ngay trong `ke_hoach.md` (mục 2.2 ghi "BỎ — chủ quán 1B", Bảng tình huống lỗi / ca / ngân sách cập nhật) rồi làm tiếp, không dừng chờ duyệt lại.
Bước nâng cấp 101 giữ. main đã tới 2be43895 (#254) — máy cứ làm, chat ghép lúc gộp. Model: **Opus**.

Máy chạy tiếp `/lam-viec DIEM-HESO-3 tiep`.
