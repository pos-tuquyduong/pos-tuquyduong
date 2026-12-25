# BAN-SAO-1 — Bản sao toàn hệ (POS + App KH) + kịch bản bấm thật + "một ngày bán giả" → trang Tổng duyệt; chạy lại được bằng MỘT nút

<!-- Chat POS bàn 52 soạn 22.12.2026. Chủ quán (22.12 19:21): "khi thử hay tạo bản sao của cả 2 pos và kh để đưa ra tất cả các tình huống giả lập rồi chạy để đảm bảo hệ
     thống hoàn hảo khi chính thức ra mắt vì tôi sẽ không thể tự soát được tất cả các tình huống". 19:49: "BS: 1A 2A 3 đồng ý = hay làm thật cẩn thận và về sau nếu tôi muốn
     chạy lại thì làm thế nào?" → 1A chạy trên máy mây khi cần (không thêm Render) · 2A dữ liệu giả + dạng đơn cũ · 3 làm NGAY SAU KHOP-TIEN-1 (dùng lại trọng tài).
     KHOP-TIEN-1 đã gộp 23.12 (PR #259) — chat mở máy. Đụng tiền (đọc / kiểm tiền) → **CHỜ DUYỆT KẾ HOẠCH**. Model: **Opus**. -->

## Mục tiêu (lời thường)
Một lệnh (và một NÚT trên GitHub) dựng bản sao cả hệ thống trên máy tạm: POS thật + App KH bản thật (build từ kho `tuquyduong/APP-KH`) + ngân hàng giả + Ahamove giả +
máy in giả (in ra ảnh). Trình duyệt tự động đóng vai nhân viên ở máy tính bảng, màn khách, và 2–3 khách đặt đơn trên điện thoại. Chạy hết các tình huống, chụp ảnh từng bước,
so mọi con số với trọng tài của KHOP-TIEN-1, cuối cùng ra MỘT trang "Tổng duyệt" xanh / đỏ có ảnh để chủ quán xem. Không bao giờ chạm tiền thật, Turso, khách thật.

## Dùng lại — không viết lại
- `cong_cu/gia_lap/` (máy chủ thật trên kho tạm, an toàn A1/A2, 21 bất biến) · `cong_cu/khop/` (trọng tài + bộ đặt đơn hai đường + đọc 19 nơi) · `cong_cu/tu_thu/`
  (`ahamove_gia.js`, `ngan_hang_gia.js`, khoá mạng) · danh sách thử tay `DANH_SACH_THU_TAY_*` (Project) → chuyển thành kịch bản máy.
- Chat đã chạy tay một bản sao 21–22.12 (máy chủ trên kho tạm cổng 3100, tài khoản thử, Playwright hai cửa sổ quầy + màn khách) — kế hoạch đọc
  `claude/KET_QUA_THU_BAN_SAO_21122026.md` (Project — chủ quán dán / chat chép vào `viec/BAN-SAO-1/` khi mở máy).

## Phải làm
1. `cong_cu/ban_sao/dung.js` — dựng bản sao: kho tạm + dữ liệu giả (nhiều nhóm, cỡ, topping, hạng, Giờ vàng, đợt, mã, voucher, ví, ví mẹ, gói, thẻ, gift, 2 hộ, dạng đơn
   cũ của `donCu.js`), POS chạy trên `127.0.0.1`, App KH build từ kho APP-KH trỏ vào POS bản sao (biến môi trường của App — hỏi chat App KH qua thư nếu App chưa có).
2. `cong_cu/ban_sao/kich_ban/*.js` — kịch bản trình duyệt (Playwright), mỗi kịch bản một tình huống người dùng thật: bán quầy (mọi cách trả, làm tròn, ví, PIN), màn khách
   (ghép, giỏ hiện từ món đầu khi màn mới đã làm, QR, tiền mặt), đơn App (đặt, trả QR giả, nhận tại quán / giao Ahamove giả), hoàn / huỷ / làm lại / đổi cách trả, thẻ hạng,
   nạp, gift card, mã bill nhận điểm, Giờ vàng bật tắt giữa chừng, hai người bấm cùng lúc, mất mạng giữa chừng (tắt máy chủ giả 5 s), đổi hộ. Mỗi bước: ảnh + số trên màn
   so với trọng tài (`cong_cu/khop/trong_tai.js`).
3. **Một ngày bán giả**: ~300 đơn trộn quầy + App theo giờ (hạt ngẫu nhiên in ra), cuối ngày Đối soát lệch 0đ, sổ ví / điểm / kho khớp, 21 bất biến xanh.
4. **Trang Tổng duyệt** (`tong_duyet.html` tự chứa, ảnh nén): đầu trang 2–3 câu lời thường (bao nhiêu tình huống, mấy đỏ), rồi từng tình huống xanh / đỏ + ảnh + số lệch.
5. **Chạy lại không cần Claude** (chủ quán hỏi "về sau muốn chạy lại thì làm thế nào"):
   - Lệnh: `node cong_cu/ban_sao/chay.js [--nhanh | --day-du] [--hat N]`.
   - **Nút GitHub**: workflow mới `.github/workflows/tong_duyet.yml` chỉ `workflow_dispatch` (bấm "Run workflow" ở tab Actions) — chạy trên máy GitHub, tải trang Tổng duyệt
     lên mục Artifacts của lần chạy. Không chạy tự động theo lịch, không chặn PR, không chạm nhánh nào (chỉ đọc).
   - Ghi `cong_cu/ban_sao/HUONG_DAN.md` bằng lời thường: 3 bước bấm, tải trang kết quả ở đâu, gặp đỏ thì dán gì cho chat.
6. Chat chạy bản `--nhanh` trước khi gộp mọi việc tiền; bản `--day-du` trước khai trương / theo yêu cầu.

## Nghiệm thu
- Một lệnh dựng + chạy + ra trang Tổng duyệt trên máy mây sạch; nút GitHub chạy được và tải trang về được.
- Mỗi kịch bản có ảnh và số; đột biến (K3) cho ít nhất: màn khách sai tổng, bill App sai dòng, làm tròn sai, đơn App trả tiền mà không ra đơn → trang Tổng duyệt ĐỎ đúng chỗ.
- Không đổi một dòng `server/`, `client/src/` (chỉ thêm `cong_cu/ban_sao/**`, workflow mới, hướng dẫn). An toàn A1/A2 giữ nguyên; không đọc `.env`; không nối Turso.
- Thời gian: `--nhanh` ≤ 15 phút, `--day-du` ghi số đo.

## Phạm vi
- viec/BAN-SAO-1/**
- cong_cu/ban_sao/**
- cong_cu/thu_BANSAO1.js
- cong_cu/tu_thu/chay.js  (Q4 — đúng một dòng export taoBo)
- package.json  (CHỈ thêm devDependency Playwright nếu kho chưa có — ghi lý do; không thư viện khác)

## Ngân sách
Kế hoạch tự ước lượng; đề xuất chia đợt nếu > ~2.000 dòng (vd BAN-SAO-1a dựng + kịch bản quầy, 1b App + một ngày bán + nút GitHub).

## Đổi cấu trúc DB
không

## Thư viện mới
Playwright (devDependency) CHỈ nếu kho chưa có — kế hoạch ghi lý do và cách cài trên máy GitHub.

## Soát bảo mật
có — workflow mới không có secret, chỉ `workflow_dispatch`, quyền `contents: read`; bản sao chỉ nghe `127.0.0.1`, không nối Turso / production, không đọc `.env`.

## Cấm
- KHÔNG sửa `server/`, `client/src/`, `tu_chay/`, `cong.yml`, `cong_cu/gia_lap/` phần an toàn, `cong_cu/khop/` (chỉ require). KHÔNG đưa bản sao vào `npm test`.
- KHÔNG dùng khoá / tài khoản thật nào; workflow không có secret nào.
- Chỉ push `git push -u origin viec/BAN-SAO-1`. Không đụng `main`, không merge, không tạo PR.

## Chat trả lời câu hỏi máy (23.12) — phần KHÔNG cần chủ quán quyết
- **Q7:** đã chép 2 tài liệu Project vào `viec/BAN-SAO-1/tai_lieu/` (KET_QUA_THU_BAN_SAO_21122026.md, DANH_SACH_THU_TAY_20122026.md).
- **Q1 (b):** App KH đọc địa chỉ POS từ biến `VITE_POS_API` (`src/api.js:114` của kho App KH, chat đọc bản sao chỉ-đọc 23.12). Kho App KH công khai hay riêng:
  chờ chủ quán. Q1–Q6 còn lại chờ chủ quán duyệt (chat đã tóm tắt).

## Chủ quán duyệt kế hoạch — 23.12.2026
Nguyên văn 13:07: "Bạn tư vấn xem kho BS nên để thế nào? Và tự vào github kiểm tra thông tin cho tôi … Còn lại đồng ý hết".
- **Q1:** chat kiểm 23.12 — kho `tuquyduong/app-kh` là kho **CÔNG KHAI** (máy proxy đọc ẩn danh được; chat đã clone chỉ-đọc), địa chỉ POS = biến `VITE_POS_API`
  (`src/api.js:114`). Chat soát nhanh: không thấy khoá / mật khẩu trong kho. → 1b build App thật từ kho công khai, không cần khoá; nút GitHub build được App.
  (Kho chỉ đọc được qua `git clone https://github.com/tuquyduong/app-kh` — nếu người gác của phiên chặn, ghi rõ lệnh bị chặn, chat mở.)
- **Q2:** A — máy viết sẵn `cong_cu/ban_sao/tong_duyet.yml`; sau khi gộp chat hướng dẫn chủ quán dán lên GitHub (chủ quán chỉ có điện thoại — HUONG_DAN ghi cả cách
  làm bằng trình duyệt điện thoại, không dùng app GitHub).
- **Q3–Q6:** đồng ý như đề xuất (Q4: thêm `cong_cu/tu_thu/chay.js` vào Phạm vi — đúng một dòng export `taoBo`).
- **Q5:** phiếu này = **BAN-SAO-1a**; 1b chat soạn phiếu riêng sau khi 1a gộp.
- Máy làm tiếp ngay.

## Chat sửa phiếu 23.12 (trả lời Q8)
- Phạm vi viết lại mỗi đường dẫn một dòng (lỗi soạn phiếu của chat). Bỏ dòng `.github/workflows/tong_duyet.yml` vì Q2 = A: máy chỉ viết mẫu
  `cong_cu/ban_sao/tong_duyet.yml`, chủ quán tự đặt lên GitHub sau khi gộp.

## Chủ quán trả lời Q9 — 24.12.2026
Nguyên văn chủ quán 24.12 08:11 (trả lời khối chat gửi 07:58): "1. Không có qr nào chờ … 7. Đồng ý cho lùi nhánh … Các ý còn lại đồng ý hết". (khối: "BS: đồng ý vòng 4")
- **Q9:** đồng ý vòng sửa 4 — đúng 5 điểm máy đề xuất (chỉ trong `cong_cu/thu_BANSAO1.js`, `cong_cu/ban_sao/`, `viec/BAN-SAO-1/`), rồi soát bảo mật, báo cáo 7 mục, cổng.

## Chat 25.12.2026 — cổng GitHub `cong-chay` ĐỎ (PR #265), cần máy sửa
- Chat đã ghép main 6d7ffd59a vào nhánh (MANKHACH-3 + KHO-IN-2). Trên máy chat `thu_BANSAO1.js` 65/0.
- Trên GitHub: `[A11] cong_cu/thu_BANSAO1.js ĐỎ trên code PR — 61 đạt · 4 hỏng` (chạy lại lần 2 vẫn vậy).
- **Nguyên nhân (đã tái hiện):** máy chạy cổng của GitHub KHÔNG có trình duyệt Playwright. Tái hiện:
  `PLAYWRIGHT_BROWSERS_PATH=/tmp/rong node cong_cu/thu_BANSAO1.js` → đỏ đúng 4 ca **K6b, K6c, A8, A9** (61 · 4).
- **Việc của máy:** bài thử của phiếu phải xanh ở nơi không có trình duyệt (như TU-THU-1: bài trong `npm test` KHÔNG mở trình duyệt; bộ trình duyệt
  chạy tay / nút GitHub). Giữ nguyên ý nghĩa 4 ca (khoá tiến trình con, --so-voi tới trang, A8/A9 không TỪ CHỐI oan) — KHÔNG đổi thành "bỏ qua cho xanh" (K8).
  Ví dụ hướng: đường `--chi khop` không cần mở trình duyệt; hoặc ca dùng trình duyệt giả có kiểm. Máy chọn, ghi lý do.
  Ca khoá: chạy bài với `PLAYWRIGHT_BROWSERS_PATH=<thư mục rỗng>` phải 65/0 (hoặc đủ số ca mới), ghi `SỐ CA` + bằng chứng như luật.
- Xong: `npm test`, `cong.js chay`, ghi HEAD ĐÃ KIỂM, push. Chat chạy lại cổng GitHub rồi gộp (chủ quán đã cho phép 24.12 21:09).
