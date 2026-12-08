# NHAN-RO-1 — Chữ trên màn nói rõ MỤC ĐÍCH: đổi "Thông tin cho khách (App)" → "Mô tả hiển thị trên web" + rà soát mọi tiêu đề / nhãn khó hiểu

<!-- Phiếu do chat POS bàn 48 soạn 07.12.2026 20:35 (main 37a7d676). Máy: Claude Code · OPUS. Chỉ đổi CHỮ hiển thị (không đổi hành vi) → chạy thẳng, không chờ duyệt.
     Chủ quán 07.12 20:25: "Thông tin cho khách = chỉnh thành mô tả hiển thị trên web. Tất cả các chỗ hiển thị nên nói rõ mục đích. Rà soát và hiển thị theo kiểu rõ ràng như thế này."
     → NGUYÊN TẮC (ghi QUYET_DINH_CHU_QUAN ở lần ghi sổ kế tiếp): mỗi tiêu đề / nhãn / nút trên màn nói rõ nó DÙNG ĐỂ LÀM GÌ hoặc HIỆN Ở ĐÂU (vd "hiển thị trên web",
     "in trên bill", "khách thấy trong App", "chỉ nhân viên thấy"), lời thường, ngắn.
     Code chat đã đọc (main 37a7d676): client/src/pages/Kho/ThongTinKhach.jsx:25 và :29 tiêu đề "Thông tin cho khách (App)"; client/src/pages/CaiDat/NhomGiaBan.jsx:87 dòng
     chỉ đường "Thông tin cho khách sửa ở Kho › Thiết lập › Món & công thức › <món>"; client/src/components/ThongTinMon.jsx (các ô). App KH (tuquyduong.com) là web — khách
     xem trên trình duyệt và trong App iPhone bọc web. -->

**Không chờ duyệt** — làm hết. DỪNG HỎI chỉ khi muốn đổi chữ trên màn Bán hàng / Lịch sử đơn / In / ghi chú ly / khách (bản mẫu `ban_mau_pos/` ĐÃ CHỐT — CLAUDE.md mục 9):
với các màn đó KHÔNG sửa, chỉ LIỆT KÊ đề xuất trong `trang_thai.md` mục "Đề xuất cho màn đã chốt" để chat hỏi chủ quán.

## Nghiệm thu
- A1 Khối ở trang món Kho: tiêu đề **"Mô tả hiển thị trên web"** + một dòng nhỏ dưới tiêu đề nói rõ "Khách xem ở trang món trên web / App Tứ Quý Đường (tuquyduong.com)".
  Mỗi ô trong khối có gợi ý ngắn nói rõ nó hiện ở đâu trên web (vd Mô tả ngắn — "dòng dưới tên món"; Giới thiệu dài — "đoạn giới thiệu khi khách mở món"; Link video YouTube —
  "nút ▶ xem video"; Nhu cầu / Hợp thể chất — "để khách lọc món theo nhu cầu / thể trạng") — chỉ ghi điều ĐÚNG với App KH hiện tại (đọc HOP_DONG_API_KH.md "Ghi chú v42",
  v37 nhu cầu; không chắc thì ghi chung "hiển thị trên web", không bịa vị trí). Dòng chỉ đường ở NhomGiaBan.jsx đổi theo tên mới.
- A2 **Rà soát**: đi qua mọi màn trong `client/src/pages/` NGOÀI các màn bản mẫu đã chốt (A0 trên) — ưu tiên Cài đặt (mọi tab), Kho › Thiết lập, Quản lý, Trạm in. Tìm tiêu đề khối /
  tab / nhãn ô / nút mà chủ quán không biết nó dùng để làm gì hoặc hiện ở đâu (đặc biệt chỗ nhập thứ khách thấy: ảnh, chữ, thông báo, quảng cáo, chữ in trên bill / tem, cài đặt
  App khách). Sửa CHỮ cho rõ mục đích (thêm 2–6 chữ kiểu "— hiển thị trên web", "— in trên bill", "— chỉ nhân viên thấy") hoặc một dòng mô tả nhỏ dưới tiêu đề. Ngắn, không dài
  dòng; vừa điện thoại 390 px (không tràn chữ). KHÔNG đổi hành vi, mã, quyền, thứ tự, đường dẫn API.
- A3 Ghi BẢNG trước / sau vào `trang_thai.md` (màn · chữ cũ · chữ mới · lý do) — đây là thứ chat gửi chủ quán duyệt nhanh. Nếu có bài thử cũ khoá đúng chuỗi chữ cũ → sửa đúng dòng
  chuỗi đó (LUAT §6 mục 7–8), ghi SỐ CA.
- A4 Bài thử ĐỎ trên gốc (`cong_cu/thu_NHANRO1.js`): chữ "Thông tin cho khách (App)" KHÔNG còn ở client/src (trừ chú thích); tiêu đề mới có mặt trong khối; mỗi chữ mới trong bảng A3
  có mặt ở đúng file; không file bản mẫu đã chốt nào bị đổi (so với gốc). Số ca giống nhau có / không Chromium. `npm test`, `--day-du`, `/ra-soat`, `cong.js chay` ĐẠT. Build dist.
- A5 Thư App KH ngắn `viec/NHAN-RO-1/TRA_LOI_APPKH.md`: chỗ nhập mô tả món nay tên **Kho › Thiết lập › Món & công thức › <món> › "Mô tả hiển thị trên web"** (App sửa chữ 🔒 ở /admin cho khớp).

## KHÔNG làm
- Không sửa màn Bán hàng, Lịch sử đơn, In, ghi chú ly, khách (bản mẫu đã chốt) — chỉ đề xuất. Không đổi hành vi / API / quyền. Không đổi chữ in TRÊN GIẤY (bill, tem) trong việc này.

## Phạm vi
- viec/NHAN-RO-1/**
- client/src/pages/**
- client/src/components/**
- client/dist/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~150 dòng đổi chữ + ~120 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không sửa ban_mau_pos/, server/, HOP_DONG_API_KH.md, LUAT_XAY_APP.md, LICH_KHAI_TRUONG.md, QUYET_DINH_CHU_QUAN.md.
