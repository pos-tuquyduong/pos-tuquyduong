# TAM-DUNG-BH-2 — nút tạm dừng in đơn App ở màn Bán hàng: ghi rõ ĐANG ở trạng thái nào + bấm để làm gì

<!-- Phiếu do chat POS bàn 50 soạn 12.12.2026 18:50 (main d07ab23b, sau #225). Chủ quán gửi ảnh `anh_chu_quan_12122026.jpg` (iPhone, khoanh nút
     "⏸ Tạm dừng" ở hàng trên màn Bán hàng) lúc 18:46: "Nên đề rõ Đang in (bấm để tạm dừng) và nút sau khi bấm thì Đang tạm dừng (bấm để in) để
     cho rõ". Đây là chủ quán DUYỆT đổi bản mẫu (mục 9 CLAUDE.md) cho đúng nút này. Việc THƯỜNG (giao diện) → chạy thẳng tới hết.
     HẠN: cổng ĐẠT sớm nhất có thể — mục tiêu push xong trước 19:35 (giờ ngừng gộp 20:00 T7 12.12). Model: Sonnet. -->

## Hiện tại (đọc lại code trước khi sửa — K1)
- `client/src/pages/BanHang/NutTamDungApp.jsx`: đang in → nút "⏸ Tạm dừng" (+ " in đơn App" ẩn trên điện thoại); đang tạm dừng → dải chữ
  "Đang tạm dừng in đơn App · n đơn chờ" (ẩn trên điện thoại) + nút xanh "In tiếp" có chấm số n. Bản mẫu: `ban_mau_pos/ban_mau_pos.html` (~525–545),
  bài `ban_mau_pos/thu/thu_td.js`; bài mã thật `cong_cu/thu_TAMDUNGBH1.js`. Người đọc nút chỉ thấy VIỆC sẽ làm, không thấy ĐANG ở trạng thái nào.

## Nghiệm thu
- MỘT nút duy nhất ở hàng trên, hai dòng chữ (vừa khung cao 46 px hiện có, không đổi chiều cao hàng):
  - Đang in: dòng to **"Đang in"**, dòng nhỏ **"bấm để tạm dừng"**.
  - Đang tạm dừng: dòng to **"Đang tạm dừng"**, dòng nhỏ **"bấm để in"**; nền vàng cảnh báo (khác hẳn lúc đang in); giữ chấm số đơn App chờ
    (`so_app_cho`, chỉ hiện khi > 0) như hiện nay.
  - Chữ giống hệt nhau ở điện thoại, máy tính bảng, máy tính (bỏ phần chữ ẩn `bh-an-dt` của nút này). Có `aria-label` / `title` đủ câu.
- Hành vi KHÔNG đổi: bấm khi đang in → vẫn hỏi lại một câu rồi mới tạm dừng; bấm khi đang tạm dừng → in tiếp ngay, không hỏi. Câu hỏi đổi chữ
  "cho tới khi bấm In tiếp" thành "cho tới khi bấm lại nút này". Mọi câu khác trong màn Bán hàng / bản mẫu còn nói "bấm In tiếp" (thông báo đơn App
  khi đang tạm dừng…) → grep và sửa cho khớp chữ mới (K4). Trang Trạm in (`pages/TramIn/index.jsx`) KHÔNG đổi — ghi Phát hiện nếu thấy lệch.
- Sửa bản mẫu TRƯỚC (`ban_mau_pos.html` + `thu/thu_td.js` theo chữ mới), `bash ban_mau_pos/chay_thu.sh` đạt hết, số phép KHÔNG giảm; rồi mới sửa mã
  thật + `cong_cu/thu_TAMDUNGBH1.js`. Bài thử mới ĐỎ trên main (chữ cũ), XANH sau vá; đột biến: bỏ dòng nhỏ / đảo chữ hai trạng thái → ĐỎ.
- Bài `cong_cu/thu_HIENTHI1.js` (thanh trên không tràn ngang ở 375 / 390 / 430 px) vẫn xanh — hàng trên KHÔNG được tràn hay xuống dòng.
- `npm run build` + `--day-du` xanh; ghi 1–3 thao tác cho chủ quán thử trên iPhone.

## Phạm vi
- viec/TAM-DUNG-BH-2/**
- client/src/**
- client/dist/**
- ban_mau_pos/ban_mau_pos.html
- ban_mau_pos/thu/thu_td.js
- cong_cu/thu_*.js
- cong_cu/gia_lap/**
- tu_thu/**

## Ngân sách
~40 dòng JSX / CSS + ~40 dòng bản mẫu + sửa bài thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG đụng `server/`, KHÔNG đổi cửa `/api/kh`, KHÔNG gộp, KHÔNG đụng main. Không đổi gì ngoài nút này và các câu chữ nhắc tới nó.
