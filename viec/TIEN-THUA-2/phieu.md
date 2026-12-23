# TIEN-THUA-2 — Quầy không đủ tiền thối: cộng tiền thừa vào tài khoản khách, hoặc in mã trên bill cho khách lẻ (≤ 50.000đ / đơn, mã hạn 7 ngày)

<!-- Chat POS bàn 52 soạn 23.12.2026. Chủ quán hỏi 13:07 ("khách trả tiền mặt mà không có tiền trả lại thì có thể trả phần thừa vào tài khoản của khách không?
     Nếu khách chưa có tài khoản thì kèm vào mã in trên bill được không?"); chat đề xuất (nút ở màn thu tiền mặt, trần 50.000đ, mã hạn 7 ngày, hết hạn thành của quán,
     Đối soát có dòng riêng); chủ quán 17:08 nguyên văn: "TT: đồng ý … Mỗi đơn tối đa 50.000đ, mã có hạn 7 ngày. Đúng là tôi muốn như vậy".
     Việc TIỀN → **CHỜ DUYỆT KẾ HOẠCH** + Bảng tình huống lỗi. Model: **Opus**. Lần chạy đầu: CHỈ đọc + `ke_hoach.md` rồi DỪNG. -->

## Mục tiêu (lời thường)
Khách trả tiền mặt, quầy không đủ tiền lẻ để thối: nhân viên hỏi khách, khách đồng ý thì bấm một nút — khách có tài khoản: tiền thừa vào ví ngay; khách lẻ: tờ bill in mã,
khách nhập mã trong App (trong 7 ngày) để nhận tiền vào ví. Két ghi đúng tiền khách đưa; Đối soát thấy rõ quán đang giữ bao nhiêu tiền của khách.

## Đã chốt (chủ quán 23.12)
1. Nút ở màn thu **tiền mặt**, sau khi nhập "khách đưa" > phải trả: khách có tài khoản → **"Không đủ tiền thối → cộng X vào tài khoản"**; khách lẻ → **"→ in mã trên bill"**.
   Nhân viên hỏi khách trước khi bấm (chữ nhắc trên nút / hộp xác nhận ngắn).
2. **Trần 50.000đ** mỗi đơn (tiền thừa > 50.000đ thì nút không cho, phải thối bằng tiền). Trần là **hằng số có tên trong Cài đặt** (không số cứng — CLAUDE.md §6).
3. Mã cho khách lẻ **hạn 7 ngày**; quá hạn chưa nhận → **thành tiền của quán**, như tiền thừa làm tròn hôm nay.
4. Đối soát: dòng riêng — tiền thừa vào ví, tiền thừa chờ nhận, đã nhận, hết hạn (thành của quán).

## Dùng lại — không viết lại (hôm nay đã có cho tiền lẻ làm tròn — LAM-TRON-1 / 1b)
- Khách có SĐT: "tiền lẻ vào ví" · khách lẻ: "tiền thừa chờ nhận" + ô mã trên bill (`server/routes/hoaDon.js:93-96`, `client/src/utils/hoaDon.js:278-302`),
  nhập mã trong App `POST /api/kh/nhap-ma-bill` (`server/routes/kh/nhapMaBill.js`), Đối soát khối "Làm tròn tiền mặt" (`client/src/components/DoiSoat.jsx:310-311`),
  hoàn tiền đóng tiền thừa chờ nhận (`server/hoan/duLieu.js:111`). Kế hoạch phải chỉ ra: mở rộng cơ chế này (một nguồn sự thật) hay cần trường riêng cho "tiền thối không đủ"
  (hạn 7 ngày khác hạn mã bill hiện nay) — chọn cách ÍT đổi nhất, nói rõ ảnh hưởng tới đơn cũ (LUAT §6.6: dữ liệu cũ giữ nguyên).

## Kế hoạch phải trả lời (để chủ quán duyệt)
- Tiền thừa vào ví có được **tích điểm** không (đề xuất: KHÔNG — không phải tiền mua hàng; khi khách TIÊU tiền ví sau này thì tích như QĐ 136).
- Một đơn vừa làm tròn vừa tiền thối không đủ: cộng chung hay tách dòng; mã bill khách lẻ: một mã nhận cả điểm + tiền thừa như hôm nay?
- Đổi cách trả / huỷ / hoàn đơn đã cộng tiền thừa vào ví hoặc đang có mã chờ: thu hồi thế nào (K4 — rà MỌI đường hoàn: gói, thẻ, ví, điểm).
- Màn khách (MANKHACH-3 đang làm): màn cảm ơn hiện câu tiền thừa; KHÔNG hiện mã khi có tiền thừa chờ nhận (chờ chủ quán chốt câu C2 của MANKHACH-3 — ghi phụ thuộc).
- Hợp đồng App `/api/kh` nếu đổi trả lời nhập mã (tăng `PHIEN_BAN` theo main lúc gộp) + thư App KH.

## Nghiệm thu
- Bài thử đỏ trên gốc: nút / máy chủ cho tiền thừa > 50.000đ → từ chối; khách lẻ → mã còn hạn 7 ngày nhận được đúng số, ngày 8 → hết hạn, của quán; nhập mã hai lần → lần 2 từ chối
  (chặn đua trong câu ghi, kiểm `changes`); khách có TK → ví +X đúng một lần (bấm hai lần không cộng hai); két = tiền khách đưa; Đối soát khớp (0 lệch);
  đột biến cho từng vế chặn + ca K5 luồng thường (đủ tiền thối, không bấm nút → như hôm nay).
- Máy chủ tự tính tiền thừa = khách đưa − phải trả (không tin số màn hình gửi — CLAUDE.md §5.1).

## Phạm vi
- viec/TIEN-THUA-2/**
- server/**
- client/src/pages/BanHang/**
- client/src/utils/hoaDon.js
- client/src/components/DoiSoat.jsx
- client/src/pages/CaiDat/**
- client/dist/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
Kế hoạch tự ước lượng; > ~1.000 dòng thì đề xuất tách.

## Đổi cấu trúc DB
có thể — nếu cần trường mới: một bước `server/nang_cap/NNN_*.js` chỉ THÊM, số kế tiếp của main lúc gộp, tự sao lưu bảng đụng tới.

## Thư viện mới
không

## Soát bảo mật
có — mã nhận tiền là chìa khoá tiền: không đoán được, không lộ ra màn khách / log, giới hạn số lần thử nhập mã (dùng chung trần lượt nhập mã hiện có), khách chỉ nhận vào ví của mình.

## Cấm
- KHÔNG đổi luật làm tròn tiền mặt hiện có ngoài đúng chỗ cần dùng chung. KHÔNG tự đổi trần / hạn (đã chốt).
- Chỉ push `git push -u origin viec/TIEN-THUA-2`. Không đụng `main`, không merge, không tạo PR.
