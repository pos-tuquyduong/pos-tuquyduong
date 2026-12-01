# GIAO-TOA-DO-1 — Báo phí giao trả thêm toạ độ ghim (`toa_do`) để App KH cho khách "Xem chỗ ghim" trước khi đặt

<!-- Phiếu do chat POS soạn 01.12.2026 (bàn 44, main 7e14544c). Máy: Claude Code · OPUS (làn Opus 1 đang rảnh). Việc THƯỜNG (chỉ thêm một trường thông tin,
     không đổi tiền / phí / km) → chạy thẳng tới hết, KHÔNG chờ duyệt kế hoạch. Cần gộp TRƯỚC T6 04.12 (App KH làm KH-MUA-3 theo trường này).
     NGUỒN: thư App `claude/YEU_CAU_APPKH_GUI_POS_01122026.md` câu 2 (Project); thử geocode `claude/BAO_CAO_THU_GEOCODE.md` (km là dấu hiệu duy nhất ghim đúng
     / sai; dòng "Ahamove hiểu" chỉ lặp chữ gửi).
     CHAT ĐÃ ĐỌC (main 7e14544c): giaoHang.js:124 taoBaoPhi — lưu pos_giao_bao_phi.lat/lng = `d.lat ?? bp.lat` (d = địa chỉ đã giải: chữ → lat null; gợi ý →
       toạ độ gợi ý), bp = ahamove.baoPhi (ahamove.js:67–77: lat/lng = path[1] của trả lời estimate, `so()` → null nếu không có). Toạ độ đã lưu này CHÍNH là điểm
       gọi xe dùng (giaoHang.js:172–174 chép sang pos_giao_chuyen; diemGiao :260). Trả lời hiện KHÔNG có toạ độ: giaoHang.js:142, routes/kh/giao.js:54–55,
       quầy routes/giao-hang.js:25. Tài liệu Ahamove KHÔNG hứa trả lat/lng trong trả lời estimate (chỉ distance / duration / phí) → có thể luôn null.
     Hợp đồng /api/kh hôm nay PHIEN_BAN 24; ANH-MON-2 (chưa gộp) định v25 → việc nào gộp SAU lấy số KẾ TIẾP (chat đổi lúc gộp). -->

## Mục tiêu
Khách (và quầy) thấy ĐÚNG điểm Ahamove sẽ cho tài xế tới trước khi bấm "Đúng địa chỉ này", để địa chỉ ghim sai (vd lệch 1 km, bị đẩy ra 13 km) bị phát hiện
bằng mắt thay vì sau khi đã gọi xe.

## Nghiệm thu
- A1 `taoBaoPhi` trả thêm `toa_do: { lat, lng } | null` = ĐÚNG cặp toạ độ vừa lưu vào pos_giao_bao_phi (một biến, không tính hai lần — K4). `null` khi thiếu một
  trong hai, không phải số hữu hạn, hoặc ngoài khung Việt Nam (hằng số có tên, vd lat 8–24, lng 102–110). Không đổi km, phí, can_xac_nhan, hạn, mã.
- A2 `POST /api/kh/giao/bao-phi` (routes/kh/giao.js) trả thêm `toa_do`. Hợp đồng `HOP_DONG_API_KH.md`: bảng cửa + "Ghi chú v<số>" (toa_do = điểm Ahamove dùng tính km
  và gọi xe; có thể null — App ẩn "Xem chỗ ghim"; App KHÔNG lưu) + nhật ký cuối file + tăng PHIEN_BAN + JSON phien_ban (như các lần trước). Thêm `toa_do` vào
  danh sách trường của `cong_cu/thu_HOPDONG_KH.js` nếu bài đó khoá danh sách (LUAT §6.7).
- A3 Quầy `POST /api/giao-hang/bao-phi` trả `toa_do` luôn (cùng kết quả taoBaoPhi) — KHÔNG đổi màn quầy (BanHang thuộc bản mẫu đã chốt). Dùng để chat thử kiểm
  trên bản thử Ahamove xem có toạ độ thật không.
- A4 Log một dòng `[GIAO] toa_do co|khong` mỗi lần báo phí (không in toạ độ, không in địa chỉ) để chủ quán / chat biết Ahamove có trả toạ độ không.
- A5 `cong_cu/thu_GIAOTOADO1.js` ĐỎ trên gốc: Ahamove giả trả path[1] có lat/lng → `toa_do` đúng cặp đã lưu (đọc lại dòng pos_giao_bao_phi, so bằng); không có →
  null; một số rỗng / chuỗi / NaN / ngoài khung → null; báo phí từ gợi ý (d.lat có) → toa_do = d.lat/d.lng; km / phí / can_xac_nhan y như trước (so với ca gốc);
  khách App nhận toa_do qua /api/kh; quầy nhận toa_do. Đột biến: trả bp.lat khi đã lưu d.lat · bỏ kiểm khung · bỏ trường ở /api/kh. `thu_HOPDONG_KH.js` xanh.
- A6 `npm test`, `--day-du`, `node tu_chay/cong.js chay` ĐẠT; thư App do CHAT viết khi gộp (máy ghi `BAO_APPKH.md` ngắn trong viec/GIAO-TOA-DO-1/).
  CHƯA KIỂM được trong hộp cát: Ahamove THẬT có trả lat/lng ở estimate không → ghi rõ.

## Phạm vi
- viec/GIAO-TOA-DO-1/**
- server/utils/giaoHang.js
- server/routes/kh/giao.js
- HOP_DONG_API_KH.md
- cong_cu/thu_GIAOTOADO1.js
- cong_cu/thu_HOPDONG_KH.js
- cong_cu/thu_KHMUA2.js   <!-- chat bàn 44: bài cũ khoá danh sách trường báo phí — máy thêm `toa_do` đúng dòng (LUAT §6.7) -->
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~30 dòng code + ~150 dòng thử. **Phương án đơn giản nhất đã xét:** trả lại đúng toạ độ đã lưu (không gọi dịch vụ bản đồ nào khác, không bảng mới, không đổi màn).

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không — chỉ trả toạ độ của chính báo phí khách vừa tạo (cửa đã kiểm khách bằng token); không thêm đường mới.

## Cấm
- KHÔNG đổi km, phí, chặn quá km, can_xac_nhan, hạn báo phí, cách gọi xe; KHÔNG sửa server/utils/ahamove.js (đã đọc sẵn lat/lng).
- KHÔNG sửa client/** (màn quầy theo bản mẫu đã chốt).
