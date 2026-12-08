# TRAM-MAC-1 — Trạm in tự tìm máy in theo MAC khi số IP đổi (bật lên là chạy, cắm cổng nào trong mạng quán cũng chạy)

<!-- Phiếu do chat POS bàn 48 soạn 07.12.2026 15:00 (main acb30874). Máy: Claude Code · OPUS. Việc in / hạ tầng → chạy thẳng, không chờ duyệt.
     Chủ quán 07.12 14:51–14:55: mở ngay; "làm phần mềm thật chuẩn để bật máy lên là dò chuẩn, kết nối chuẩn, vận hành ổn định lâu dài, sau này
     cắm vào đâu cũng chạy". Chat đã giải thích: trạm và máy in vẫn phải CÙNG mạng quán (cùng modem / bộ chia), cổng nào cũng được.
     BẰNG CHỨNG: 07.12 14:30 máy BILL (MAC 6C:C1:47:55:0D:54) bị modem cấp lại IP 192.168.1.4 → 192.168.1.11 (DHCP) → mọi lệnh in lỗi `mat_ket_noi`,
     chủ quán phải sửa tay ở màn Trạm in.
     Code chat đã đọc (main acb30874): tram_in/tram_in.js (cauHinh.ip nhận từ POST /may/nhan; hoiMay → may_in.hoiTrangThai(k, ip)),
     tram_in/may_in.js:73 noi(ip, du, soByte, cong) cổng 9100 chờ 4 s; server/routes/in.js:113 PUT /tram (chiChuQuan, net.isIPv4) → H.luuCauHinh;
     server/utils/hangDoiIn.js:32 docTram (ip JSON), :135 cauHinh gửi trạm, :195 luuCauHinh; bảng pos_tram_in (059) một dòng, cột ip TEXT JSON;
     màn client/src/pages/TramIn/index.jsx + api.js:552 tram / luuTram. Chế độ 2 máy: pc in chung máy bill (cùng IP). -->

**Không chờ duyệt** — làm hết. DỪNG HỎI nếu cần thư viện mới (dò mạng / đọc bảng ARP phải tự viết bằng `net`, `os`, `child_process` có sẵn của Node).

## Nghiệm thu
- A1 **Tự học MAC — chủ quán không phải gõ:** khi một máy in đang trả lời ở IP đã lưu, trạm đọc bảng ARP của Windows (`arp -a`, phân tích chịu cả dạng
  `6c-c1-47-55-0d-54` và `6C:C1:…`, chuẩn hoá một dạng) lấy MAC của IP đó và báo lên POS kèm lần gọi `/may/nhan`. POS lưu MAC theo từng máy (bill / tem / pc)
  — lần đầu học thì ghi; MAC đã lưu mà IP đó nay trả MAC KHÁC → KHÔNG ghi đè, ghi một cảnh báo (máy in bị thay / trùng IP) hiện ở màn Trạm in.
- A2 **Tự tìm lại khi mất:** máy in có MAC đã lưu mà hỏi trạng thái `mat_ket_noi` liên tiếp ≥ N lần (hằng số có tên, vd 2) → trạm dò mạng: lấy dải từ
  `os.networkInterfaces()` (IPv4 nội bộ đang dùng của chính máy Dell, theo mặt nạ thật, trần 1.024 địa chỉ — hằng số có tên; KHÔNG cố định 192.168.1.x),
  thử nối cổng máy in song song có trần (vd 64 cùng lúc, chờ ngắn), rồi đọc ARP → IP nào có MAC trùng → dùng NGAY IP mới cho lần in kế tiếp và báo POS.
  Dò lại không dày hơn một lần / X giây cho mỗi máy (hằng số có tên, vd 60 s) để không làm nghẽn mạng quán. Máy chưa học MAC thì không dò (giữ như cũ).
- A3 **Bật lên là chạy:** lúc trạm khởi động (và khi máy Dell đổi mạng — địa chỉ của chính nó đổi) chạy kiểm tra ngay vòng đầu: máy nào không trả lời ở IP đã lưu
  mà đã có MAC → dò như A2 luôn, không chờ đủ N lần.
- A4 **POS nhận IP mới an toàn:** chỉ qua `/may/nhan` có khoá trạm (`xacThucTram`); chỉ nhận khi IP là IPv4 NỘI BỘ (10/8, 172.16/12, 192.168/16) VÀ MAC báo lên
  trùng MAC đã lưu của máy đó; ghi IP mới vào `pos_tram_in.ip` (chế độ 2: bill đổi thì pc đang chung IP bill đổi theo — đọc code, không đoán). Ghi lúc / IP cũ → mới
  để màn Trạm in hiện dòng "Máy bill tự đổi 192.168.1.4 → 192.168.1.11 lúc …". Chủ quán sửa tay ở PUT /tram vẫn chạy như cũ (sửa tay thắng, MAC giữ nguyên).
  Lưu MAC / lịch sử đổi: ưu tiên cột JSON có sẵn hoặc thêm cột bằng bước nâng cấp số **072** (chỉ THÊM, theo luật nâng cấp) — chọn cách đơn giản nhất, ghi lý do.
- A5 **Màn Trạm in** (client/src/pages/TramIn/index.jsx): cạnh mỗi ô IP hiện MAC đã học (chỉ đọc, chữ nhỏ) + dòng tự đổi gần nhất + cảnh báo A1 nếu có. Ít chữ, vừa
  điện thoại 390 px và máy tính bảng. Không thêm nút mới.
- A6 Bài thử ĐỎ trên gốc (`cong_cu/thu_TRAMMAC1.js` và/hoặc mở rộng `tram_in/thu_tram.js` — dò dải và đọc ARP phải TIÊM được để thử, máy giả nghe cổng giả):
  phân tích ARP (cả hai dạng, dòng rác); tính dải từ giao diện mạng (mặt nạ /24, /23, /16 → trần); máy giả đổi cổng/IP giữa chừng → trạm tìm lại và in được lệnh kế;
  MAC khác → không đổi; IP ngoài nội bộ → POS từ chối; không khoá trạm → 401; dò không dày hơn trần (ca ngay trên / ngay dưới); chế độ 2 pc theo bill.
  Đột biến VS + BV mỗi chỗ chặn. `npm test`, `--day-du`, `/ra-soat`, `/soat-bao-mat`, `cong.js chay` ĐẠT.
- A7 Hướng dẫn cài lại trạm in trên máy Dell bằng lời thường (5–7 bước, nói rõ bấm ở đâu) ghi ở cuối `trang_thai.md` mục "Hướng dẫn chủ quán" — chat chuyển cho chủ quán.

## KHÔNG làm
- Không mở cổng nghe nào trên trạm (trạm CHỈ gọi ra ngoài — giữ luật P17). Không tự in lại lệnh lỗi (luật 5 bản mẫu). Không đổi định dạng lệnh in / khoá trạm.
- Không quét ngoài dải mạng của chính máy Dell; không gửi danh sách thiết bị trong mạng lên POS (chỉ IP + MAC của máy in đã khớp).

## Phạm vi
- viec/TRAM-MAC-1/**
- tram_in/**
- server/routes/in.js
- server/utils/hangDoiIn.js
- server/nang_cap/072_*.js
- server/nang_cap/chay.js
- client/src/pages/TramIn/**
- client/src/utils/api.js
- client/dist/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~250 dòng code + ~350 dòng thử.

## Đổi cấu trúc DB
có thể (bước 072, chỉ THÊM cột / không xoá)

## Thư viện mới
không (cần thì DỪNG hỏi)

## Soát bảo mật
có — trạm được phép đổi địa chỉ máy in; khoá trạm, kiểm IP nội bộ, kiểm MAC trùng.

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không ghi khoá trạm vào log / hồ sơ. Không sửa LUAT_XAY_APP.md, LICH_KHAI_TRUONG.md, QUYET_DINH_CHU_QUAN.md.
