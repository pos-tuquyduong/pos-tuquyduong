# DONVI-1 — Nhiều hộ kinh doanh (đơn vị bán), tự đổi hộ theo khung giờ

<!-- Chat POS bàn 51 soạn 18.12.2026 14:50. Luật (QUYET_DINH_CHU_QUAN.md — đọc nguyên văn, sổ thắng file khác):
     · 01–02.11: mỗi đơn vị có tài khoản nhận tiền + cài đặt thanh toán riêng; ĐỔI đơn vị bằng tay phải có PIN; hoá đơn theo đơn vị; đầu bill theo ĐƠN VỊ BÁN (02.11);
       SEPAY-1 đã làm sẵn nền lưu số TK nhận.
     · 13.12 15:30: "làm sẵn (sau này chỉ điền thông tin) + cài đặt tự đổi hộ theo khung giờ (vd 06:00–11:59 hộ 1, 12:00–19:00 hộ 2), nối liền nhau, không có khoảng trống".
       Mặc định MỘT hộ (= Thông tin quán hiện nay) — bật thêm hộ mới thấy khung giờ.
     · Gợi ý của chat cho kế hoạch (chủ quán đã xem trong KE_HOACH_TU_CHAY_T4_16122026.md mục 10): lịch khung giờ liền nhau (máy chủ kiểm không hở / không chồng;
       giờ ngoài mọi khung → hộ mặc định); đơn thuộc hộ theo GIỜ MÁY CHỦ (getNow) lúc ghi đơn; QR / phiên thanh toán tạo lúc nào thì tiền về tài khoản hộ đó, đơn
       đi theo phiên (không đổi hộ giữa chừng); đối soát / két / hoá đơn theo hộ. Kế hoạch PHẢI nêu ca đơn tạo 11:59:59 thu 12:00:01.
     Đọc trước: Thông tin quán (Cài đặt › Thông tin quán & giờ mở cửa, 6 ô hộ kinh doanh + ô "Hiện trên web" 13.12 17:12), utils/vietQr.js + đường thanh toán đang
     dùng (payos.js / sepay.js / tingee.js — xem cái nào đang bật), giuCho.js (phiên), hoaDon.js (đầu bill), doiSoat.js, két (ca / két tiền mặt), /api/kh /quan.
     Việc TIỀN → **CHỜ DUYỆT KẾ HOẠCH**. Model: **Opus**. Không bắt buộc trước khai trương (21.12); hôm nay quán chạy MỘT hộ. -->

**CHỜ DUYỆT KẾ HOẠCH** — máy đọc code, viết `ke_hoach.md`, push, DỪNG. Việc lớn: kế hoạch được đề xuất chia 1a / 1b (vd 1a = dữ liệu hộ + khung giờ + đơn gắn hộ +
đầu bill + đối soát theo hộ; 1b = tài khoản nhận / cổng thanh toán riêng từng hộ) — nêu lý do và ranh giới.

## Nghiệm thu
1. Cài đặt › Thông tin quán: danh sách **Hộ kinh doanh** (hộ hiện tại = hộ 1, dữ liệu cũ giữ nguyên, không phải điền lại). Mỗi hộ: tên hộ, chủ hộ, mã số thuế, địa chỉ,
   số GCN, ngày / nơi cấp, tài khoản nhận tiền (ngân hàng + số TK + tên TK), cài đặt cổng thanh toán của hộ (khoá bí mật chỉ ở biến môi trường / Secrets — KHÔNG lưu
   bí mật trong CSDL nếu hiện nay không lưu; kế hoạch nêu cách hiện có).
2. **Khung giờ tự đổi hộ** (chỉ hiện khi có ≥ 2 hộ): mỗi dòng "HH:MM – HH:MM → hộ X"; máy chủ kiểm các khung **liền nhau, không hở, không chồng** (sai → 400 có câu dễ hiểu);
   giờ ngoài mọi khung → hộ mặc định. Đổi tay (ngoài lịch) cần PIN chủ quán, có hạn (tới hết khung hiện tại) và ghi nhật ký.
3. **Mọi đơn gắn đúng một hộ** theo giờ máy chủ lúc ghi đơn (quầy, App, kênh bán, nạp ví, gift card, gói). Phiên thanh toán (QR / payOS / App) mang hộ của lúc TẠO phiên;
   đơn chốt từ phiên đi theo hộ của phiên. Đơn cũ (trước việc này) = hộ 1.
4. **QR chuyển khoản** của đơn ra đúng tài khoản hộ của đơn / phiên. Hoá đơn in + hoá đơn App: đầu bill theo hộ của đơn (in lại đơn cũ vẫn ra hộ của đơn đó).
5. **Đối soát / két / báo cáo** lọc và cộng theo hộ (có "Tất cả" = như hôm nay). Tổng các hộ = tổng chung (bất biến mới).
6. App KH (`/api/kh/quan` và chân trang web): hiện hộ ĐANG bán theo giờ máy chủ (hoặc hộ 1 nếu chủ quán chọn cố định cho web — kế hoạch hỏi). Chỉ THÊM trường, PHIEN_BAN tăng,
   thư App KH + iPhone.

## Ca thử (bắt buộc)
Khung 06:00–11:59 hộ 1, 12:00–19:00 hộ 2: đơn tạo 11:59:59 → hộ 1; đơn tạo 12:00:00 → hộ 2; **phiên tạo 11:59:59, thu 12:00:01 → đơn hộ 1, QR TK hộ 1**; 19:00:01 → hộ mặc định;
khung hở 1 phút / chồng 1 phút / qua nửa đêm → theo luật kế hoạch; đổi tay không PIN → 403; đổi tay đúng PIN → đơn sau theo hộ mới tới hết khung; đối soát tổng theo hộ = tổng chung;
in lại đơn cũ sau khi đổi thông tin hộ → theo kế hoạch (đề xuất: chụp thông tin hộ vào đơn lúc ghi, hoặc đọc theo id hộ — nêu lý do); dữ liệu cũ một hộ chạy y như cũ (bài thử cũ xanh).
Đột biến mỗi vế (giờ tạo phiên vs giờ chốt, kiểm hở / chồng, PIN đổi tay, QR sai TK, tổng theo hộ).

## Phạm vi
- viec/DONVI-1/**
- server/**
- client/src/pages/**
- client/src/utils/**
- client/src/components/**
- client/dist/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- cong_cu/gia_lap/bat_bien.js
- cong_cu/gia_lap/kich_ban.js
- cong_cu/thu_gia_lap.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
Lớn — kế hoạch chia 1a / 1b, mỗi phần ~700 dòng gồm bài thử.

## Đổi cấu trúc DB
có — bước số trống kế tiếp (097 DIEM-HESO-2, 098 TANG-TAY-1 đã giữ → dùng 099; trùng lúc gộp thì chat đánh lại).

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không đổi số tiền / cách tính tiền của đơn. Không lưu khoá bí mật cổng thanh toán vào CSDL / log / báo cáo.
- Không xoá / đổi tên trường /api/kh đang dùng. Không đụng `ban_mau_pos/` (đầu bill đổi chữ theo hộ là dữ liệu, không đổi bố cục; nếu buộc sửa bản mẫu → Câu hỏi, dừng).


## Chat duyệt kế hoạch d566821e (18.12.2026 15:15, chat POS bàn 51 — luật chủ quán 01–02.11 · 13.12 15:30) — LUẬT

Duyệt chia **1a → 1b → 1c** (mỗi phần gộp riêng). Phiếu này làm **1a** ngay; 1b làm tiếp trên nhánh sau khi 1a gộp (chat mở `/lam-viec DONVI-1 tiep` với ghi chú "1b");
**1c CHỜ** chủ quán trả lời Q10 (thông tin Tingee thật) — không viết 1c. Trả lời:

- **Q1 ĐỒNG Ý** khung "Từ" tính, "Đến" không tính (06:00–12:00 hộ 1, 12:00–19:00 hộ 2 = đúng ý chủ quán "06:00–11:59 / 12:00–19:00, nối liền, không khoảng trống").
  Màn ghi rõ một câu "12:00 đúng là hộ 2". Không vắt qua nửa đêm. Ca bắt buộc giữ nguyên: đơn 11:59:59 → hộ 1; 12:00:00 → hộ 2; phiên tạo 11:59:59 thu 12:00:01 → hộ 1.
- **Q2 ĐỒNG Ý** hộ mặc định = hộ 1, có ô chọn lại.
- **Q3 ĐỒNG Ý** đổi tay hết hạn ở cuối khung đang chạy (ngoài khung → tới đầu khung kế tiếp trong ngày; không còn khung → hết ngày).
- **Q4 ĐỒNG Ý** nút "Đổi hộ ngay" ở Cài đặt › Thông tin quán, có PIN chủ quán (luật 01.11 "đổi đơn vị phải có PIN"). KHÔNG đụng màn Bán hàng / bản mẫu.
- **Q5 ĐỒNG Ý** chỉ chủ quán + PIN thêm / sửa hộ và lịch.
- **Q6 ĐỒNG Ý** đơn sàn theo giờ như quầy (1a). Ô "hộ của kênh" nếu chủ quán cần → 1c.
- **Q7 (1b) ĐỒNG Ý tạm** một két chung, Đối soát tách tiền mặt theo hộ để xem — chat sẽ hỏi lại chủ quán trước khi làm 1b; chủ quán đổi ý thì sửa ở 1b.
- **Q8 (1b) ĐỒNG Ý** chân trang web giữ hộ 1 (hộ đã thông báo website); App thêm "Đang bán: hộ X", hoá đơn App theo hộ của đơn.
- **Q9 (1b) ĐỒNG Ý** in lại theo thông tin hiện tại của hộ của đơn; hoàn / huỷ thuộc hộ của đơn gốc.
- **Q10–Q12 (1c):** chờ chủ quán (Q10 cần hỏi Tingee). Đề xuất Q11 (chỉ báo số chéo) và Q12 (một dãy số hoá đơn chung) chat sẽ trình chủ quán cùng Q10.
- Bước nâng cấp: 099 (trùng lúc gộp → chat đánh lại). Hộ 2 chưa có cổng QR → khoá chặn QR như mục 3.6 (không bao giờ ra QR sai tài khoản).

Máy chạy tiếp `/lam-viec DONVI-1 tiep` — làm phần **1a**.
