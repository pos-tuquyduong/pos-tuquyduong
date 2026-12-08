# IN-CHU-1 — Màn cài đặt in bill: tiêu đề khối nói rõ "in trên bill" (bỏ chữ tiếng Anh HEADER / FOOTER)

<!-- Phiếu do chat POS bàn 48 soạn 07.12.2026 22:45 (main 4240f480). Máy: Claude Code · Sonnet (đổi chữ thuần). Chạy thẳng, không chờ duyệt.
     Chủ quán 07.12 21:08 trả lời đề xuất NHAN-RO-1: "Đồng ý 1" (mục 1: InvoiceSettings HEADER / FOOTER → tiếng Việt + "— in trên bill"; các khối khác thêm "— in trên bill");
     "phần 2 giữ nguyên trạm in, 3 giữ nguyên" → KHÔNG đổi chữ "Trạm in", KHÔNG đổi thẻ ⓘ màn Bán hàng.
     Code chat đã đọc (main 4240f480): client/src/pages/InvoiceSettings.jsx:828 title="HEADER", :965 "ĐƠN HÀNG", :1012 "KHÁCH HÀNG", :1065 "BẢNG SẢN PHẨM", :1103 "THANH TOÁN",
     :1144 "CHỮ KÝ", :1179 "FOOTER". ban_mau_pos/ không chứa HEADER / FOOTER (grep rỗng). -->

**Không chờ duyệt** — làm hết.

## Nghiệm thu
- A1 Đổi đúng 7 tiêu đề khối (chữ trên màn, KHÔNG đổi chữ in trên giấy, không đổi khoá cài đặt):
  HEADER → **"Đầu bill — in trên bill"** · ĐƠN HÀNG → **"Đơn hàng — in trên bill"** · KHÁCH HÀNG → **"Khách hàng — in trên bill"** · BẢNG SẢN PHẨM → **"Bảng món — in trên bill"** ·
  THANH TOÁN → **"Thanh toán — in trên bill"** · CHỮ KÝ → **"Chữ ký — in trên bill"** · FOOTER → **"Cuối bill — in trên bill"**. Chú thích JSX đổi theo. Vừa điện thoại 390 px.
- A2 grep cả `client/src` tìm chỗ khác nhắc tên khối cũ (HEADER / FOOTER) trên màn hoặc trong lời hướng dẫn → đổi theo (K4). Bài thử cũ khoá chuỗi cũ → sửa đúng dòng (LUAT §6 mục 7–8), ghi SỐ CA.
- A3 Bài thử ĐỎ trên gốc (`cong_cu/thu_INCHU1.js`): 7 tiêu đề mới có mặt, "HEADER" / "FOOTER" không còn là tiêu đề trên màn (chú thích không tính), không file nào ngoài Phạm vi đổi.
  Số ca giống nhau có / không Chromium. Kho nông → `git fetch --unshallow` trước npm test. `npm test`, `--day-du`, `cong.js chay` ĐẠT. Build dist. (Đổi chữ thuần: không cần /ra-soat vòng 2+.)

## KHÔNG làm
- Không đổi chữ "Trạm in", không đổi thẻ ⓘ màn Bán hàng (chủ quán giữ nguyên). Không đổi bố cục / chữ in ra giấy.

## Phạm vi
- viec/IN-CHU-1/**
- client/src/pages/InvoiceSettings.jsx
- client/src/**/*.jsx
- client/dist/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~15 dòng đổi chữ + ~60 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không sửa ban_mau_pos/, server/.
