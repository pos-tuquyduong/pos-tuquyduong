# MANKHACH-2b — Màn khách khi thu tiền: hoá đơn mọi cách trả, khung tiền mặt theo số đã làm tròn, ví trừ trước

<!-- Chat POS bàn 51 soạn 18.12.2026 08:50. Luật: QUYET_DINH_CHU_QUAN.md đợt 01–02.11 (màn khách hiện như hoá đơn khách nhận, KHÔNG BAO GIỜ SĐT / số dư /
     điểm; hiện hoá đơn khi bấm Thanh toán với MỌI cách trả; khách nhập PIN trên màn khách; "Trả lại" không "tiền thối"; nút mệnh giá = 1 tờ; tài khoản
     chỉ đủ một phần thì trừ tài khoản TRƯỚC) + đợt 16.12 SO-QUYET-DINH-9 (làm tròn tiền mặt — THAY luật làm tròn 01.11: vãng lai lẻ 1–500 xuống, 501–999 lên;
     có tài khoản luôn lên, phần lẻ vào ví). Demo đã duyệt: thiet_ke/demo_man_khach.html. Phát hiện của LAM-TRON-1a: màn khách lúc GIỎ chưa hiện số đã tròn.
     Đọc trước: client/src/pages/ManKhach/ (ManThu.jsx, ManChay.jsx, index.jsx), server/utils/manKhach.js, server/utils/lamTron.js, server/utils/giuCho.js
     (phiên thu), client/src/pages/BanHang/ThuTien.jsx + tinh.js. Màn khách CHỈ HIỂN THỊ — mọi số do máy chủ / phiên gửi.
     Đụng màn tiền + bản mẫu đã chốt → **CHỜ DUYỆT KẾ HOẠCH**. Model: **Opus**. Gộp trước 21.12 nếu kịp; không kịp thì sau khai trương (không chặn khai trương). -->

**CHỜ DUYỆT KẾ HOẠCH** — máy đọc code, viết `ke_hoach.md` (ghi rõ phần nào ĐÃ CÓ, phần nào còn thiếu so với nghiệm thu), push, DỪNG.

## Nghiệm thu
1. Bấm Thanh toán (mọi cách trả: tiền mặt · CK/QR · ví · gift card · kết hợp) → màn khách hiện hoá đơn như tờ khách nhận: món, giảm, tổng, cách trả — KHÔNG SĐT,
   KHÔNG số dư, KHÔNG điểm.
2. Tiền mặt: màn khách hiện "Phải trả" = số ĐÃ làm tròn (cùng số máy chủ tính, `lamTronTienMat`), dòng "Làm tròn (tiền mặt) ±"; khi quầy nhập tiền khách đưa → "Khách
   đưa" + "Trả lại". Vãng lai có tiền thừa → câu "Tiền thừa x đ — nhập mã trên bill trong App trước HH:mm" (KHÔNG hiện mã trên màn khách).
3. Lúc GIỎ (chưa bấm Thanh toán) nếu màn khách đang hiện giỏ: tổng hiện đúng như hôm nay; KHÔNG hứa số đã tròn trước khi biết cách trả.
4. Tài khoản chỉ đủ một phần: màn hiện "Trừ tài khoản" trước rồi phần còn lại (tiền mặt làm tròn / QR) — KHÔNG hiện số dư.
5. PIN khách nhập trên màn khách (nếu đã có từ MANKHACH-1 / QUET-2 thì giữ, chỉ kiểm lại không lộ số dư).
6. Bản mẫu `ban_mau_pos/` (màn khách) cập nhật đúng các mục trên; `chay_thu.sh` số phép chỉ tăng, 0 hỏng.

## Ca thử
Đơn 42.750 TM vãng lai → màn khách "Phải trả 43.000 · Làm tròn +250 · Tiền thừa 250đ…"; 42.250 → 42.000 · −250; khách có tài khoản 42.250 → 43.000 (không hiện "vào ví x"
nếu lộ số dư — kế hoạch nêu cách hiện an toàn); CK 42.750 → 42.750 không dòng làm tròn; ví 20.000 + TM phần còn lại; mọi màn KHÔNG chứa SĐT / số dư / điểm (quét chuỗi).
Đột biến: "màn tự tính làm tròn" (phải đọc số máy chủ), "hiện số dư", "hiện mã bill".

## Phạm vi
- viec/MANKHACH-2b/**
- client/src/pages/ManKhach/**
- client/src/pages/BanHang/**
- client/src/utils/**
- client/src/components/**
- client/dist/**
- server/utils/manKhach.js
- server/utils/giuCho.js
- server/routes/man-khach.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js
- ban_mau_pos/ban_mau_pos.html
- ban_mau_pos/DAC_TA.md
- ban_mau_pos/thu/thu_mankhach.js

## Ngân sách
Vừa (~600 dòng gồm bài thử).

## Đổi cấu trúc DB
không.

## Thư viện mới
không

## Soát bảo mật
có (màn khách công khai — không lộ SĐT / số dư / điểm / mã bill)

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Màn khách KHÔNG tính tiền. Không đổi luật làm tròn / thu tiền máy chủ. Không đổi /api/kh.

## Chat duyệt kế hoạch 24cb681e (18.12.2026 09:35, chat POS bàn 51) — LUẬT
Duyệt PA A1 (bước thu trong bộ nhớ máy chủ, không tạo / giữ phiên sớm), Phần B–D + mọi sửa ở §6. Trả lời:
- **Q1** theo đề xuất — màn khách sang hoá đơn khi nhân viên chạm một nút thu (tờ tiền / Đúng tiền / Số tiền khác / Trừ tài khoản / Hiện mã QR); đổi giỏ / khách → về giỏ.
- **Q2: E1** — PIN trên màn khách tách việc `MANKHACH-2c` (sau khai trương, soát bảo mật riêng). Phiếu này không đổi đường đi của PIN.
- **Q3** theo đề xuất — hiện "Trừ tài khoản −X" (SAU PIN, xem Q5), không bao giờ số dư trước / sau, không chữ "hết tiền".
- **Q5: (b)** — chọn cách KÍN hơn: trước PIN màn khách chỉ hiện hoá đơn + "Thanh toán bằng tài khoản — mời nhập PIN", KHÔNG số trừ / còn lại; số trừ chỉ hiện ở
  "Cảm ơn" sau khi chốt (như QR hôm nay chỉ hiện sau PIN). Lý do: luật 01.11 "màn khách không bao giờ lộ số dư" — số trừ một phần = số dư, người đứng cạnh thấy được.
- **Q4** theo đề xuất — thêm MỘT khung "Màn khách" nhỏ trong bản mẫu theo demo đã duyệt `thiet_ke/demo_man_khach.html`, không đổi hành vi màn Bán hàng của bản mẫu.
- Không chặn khai trương: gộp trước 21.12 nếu kịp, không thì sau.
