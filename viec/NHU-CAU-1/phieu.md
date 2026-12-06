# NHU-CAU-1 — Nhu cầu món tuỳ chỉnh (tên, ảnh, thêm / ẩn / xoá / thứ tự) + bảng tick nhanh ở Cài đặt quán › App khách hàng

<!-- Phiếu do chat POS bàn 47 soạn 06.12.2026 13:20 (main 174d1320). Máy: Claude Code · OPUS. Đổi hợp đồng /api/kh + dữ liệu món → CHỜ DUYỆT KẾ HOẠCH.
     Chủ quán DUYỆT mẫu https://claude.ai/artifact/N4vLYjbRLdsxF3PnUn7Szy (tab ①②③④) lúc 06.12 12:35:
       Câu 1 ảnh nhu cầu = CẢ HAI (bộ biểu tượng vẽ sẵn + tải ảnh riêng) · Câu 2 = chỉ nhu cầu đợt này, thể chất giữ như cũ (ghi chú chủ quán: một món
       gắn được CẢ thể chất lẫn nhu cầu — hôm nay đã vậy, giữ) · Câu 3 = món tắt bán hiện mờ ở cuối bảng · Câu 4 = nhãn "Mới" 7 ngày, số ngày chỉnh được.
     Máy không mở được artifact — mô tả mẫu ở Nghiệm thu dưới đây là đủ.
     CHAT ĐÃ ĐỌC (main 174d1320): server/utils/thongTinMon.js:6 NHU_CAU viết cứng 6 mã, :21-29 chuanThongTin chỉ nhận mã trong danh sách; client/src/utils/thongTinMon.js:5
     bản sao (thu_KHSP1 so hai nguồn); cột pos_products.nhu_cau = JSON mảng mã; chỗ nhập hiện nay: Kho › tab "Giá bán" (CaiDat/NhomGiaBan.jsx:151 nút Nhập/Sửa → ThongTinMon.jsx);
     /api/kh GET /menu trả nhu_cau[] (routes/kh/index.js:59, HOP_DONG_API_KH.md:42, :407 liệt kê 6 mã) — PHIEN_BAN 35; thẻ Cài đặt quán › App khách hàng = CaiDat/AppKhachHang.jsx
     (quyền chi_chu_quan, QuanLy/menu.js:76). Bước nâng cấp: 065 KHO-DON-VI-2, 066 XOA-MON-1, 067 VIEC-DUYET-1 → việc này **068** (đổi số lúc gộp nếu lệch). -->

**Chờ duyệt kế hoạch** — bước 1–3, commit, push, DỪNG. Hợp đồng: lấy số `PHIEN_BAN` kế tiếp lúc gộp (chat đánh lại).

## Nghiệm thu
- A1 **Danh sách nhu cầu là DỮ LIỆU** (bảng mới, bước 068): `id` (mã cố định, không đổi khi đổi tên), `ten` (≤ 24 ký tự), `icon` (mã biểu tượng vẽ sẵn) HOẶC `anh` (ảnh tải lên,
  lưu như ảnh món ANH-MON-1: thu nhỏ, cắt vuông, giới hạn cỡ), `thu_tu`, `hien` (0/1). Gieo 6 nhu cầu cũ với ĐÚNG mã cũ (`ngu_ngon` … `giai_nhiet`) → dữ liệu món cũ giữ nguyên.
  `chuanThongTin` kiểm mã theo bảng (không còn mảng cứng); hai nguồn client / server không còn chép tay (thu_KHSP1 sửa theo, LUAT §6.8).
- A2 **Màn Cài đặt quán › App khách hàng › Nhu cầu** (mẫu tab ①): mỗi dòng ↑ ↓ thứ tự · ảnh tròn (bấm → chọn 1 trong bộ biểu tượng vẽ sẵn HOẶC "Tải ảnh của bạn") · ô tên ·
  "N món đang gắn" · Ẩn/Hiện · Xoá (hỏi lại NGAY trong màn, không window.confirm: có món gắn thì nói số món + gợi ý "Ẩn" để giữ tick; xoá = gỡ mã khỏi mọi món trong
  CÙNG giao dịch). "+ Thêm nhu cầu". Đổi tên / ảnh không mất tick.
- A3 **Bảng tick nhanh** (mẫu tab ②) ngay dưới: dòng = món (món tắt bán mờ ở cuối), cột = nhu cầu theo thứ tự (đầu cột có ảnh nhỏ + tên), ô 40 px bấm tick; ô tìm món;
  món đổi có chấm vàng; **Lưu một lần** (một yêu cầu, một giao dịch) + "Bỏ thay đổi"; báo đã lưu / lỗi rõ. Điện thoại: mỗi món một thẻ, hàng nút có nhãn.
  Thể chất KHÔNG vào bảng (vẫn nhập ở Kho › Giá bán › Nhập, như cũ). Nút "Nhập" ở Kho › Giá bán giữ, đọc danh sách nhu cầu từ bảng mới.
- A4 **Bộ biểu tượng vẽ sẵn**: 8 mã `trang · hoa · lua · nang · la · giot · tim · tra` (SVG nội tuyến, màu theo mẫu). Gieo 6 nhu cầu cũ: ngu_ngon→trang, dep_da→hoa, am_bung→lua,
  tinh_tao→nang, bo_khi→la, giai_nhiet→giot. App KH có thể báo dùng bộ mã riêng — chat sẽ chuyển; mã là chữ, đổi không đụng dữ liệu món.
- A5 **Nhãn "Mới"**: Cài đặt `so_ngay_mon_moi` (mặc định 7, 0 = tắt) ở cùng thẻ App khách hàng; món có ngày tạo (cột có sẵn hoặc thêm ở 068 — kế hoạch đọc code) trong N ngày.
- A6 **Hợp đồng /api/kh** (cùng PR, tăng PHIEN_BAN, nhật ký): `GET /menu` thêm cấp ngoài `nhu_cau_ds[] { ma, ten, icon, anh, thu_tu }` CHỈ nhu cầu `hien` theo thứ tự, và mỗi món
  thêm `moi: bool`. `nhu_cau[]` của món chỉ còn mã đang `hien`. Không xoá / đổi tên trường cũ. Ảnh nhu cầu phục vụ công khai như ảnh món (cùng đường, cùng kiểm).
- A7 **Quyền**: sửa danh sách + bảng tick = cùng quyền thẻ App khách hàng (chi_chu_quan) — máy chủ kiểm mỗi lần ghi; nhân viên → 403. Ghi có nhật ký ai đổi gì (dùng nhật ký sẵn có
  nếu có, không thì Phát hiện).
- A8 Bài thử ĐỎ trên gốc (`cong_cu/thu_NHUCAU1.js`, kho SQLite tạm, nạp THẬT server/): gieo 068 giữ mã cũ + món cũ còn tick · thêm / đổi tên / ẩn / xoá (xoá gỡ khỏi món, một giao dịch) ·
  mã lạ → 400 · lưu bảng tick nhiều món một lần (đổi một phần lỗi → không ghi gì) · `GET /menu` đúng `nhu_cau_ds` thứ tự + ẩn không ra + `moi` theo N ngày (ca ngay trước / sau N) ·
  nhân viên → 403 · thu_HOPDONG_KH khớp. Giao diện dựng màn thật (khuôn chayMan): bấm ô → chấm vàng, Lưu gọi MỘT yêu cầu; hỏi xoá trong màn. Đột biến VS-/BV- mỗi chỗ vá, đối chứng.
  `npm test`, build dist, `--day-du`, `/ra-soat`, `/soat-bao-mat` (ảnh tải lên), `cong.js chay` ĐẠT.
- A9 Thử tay (chủ quán): Cài đặt quán › App khách hàng → đổi tên "Bổ khí" thành "Bồi bổ", đổi ảnh, tick 3 món, Lưu → mở App `tuquyduong.com` thấy hàng nhu cầu mới.

## KHÔNG làm
- Không đổi thể chất (9 thể giữ cố định), không sửa App KH (chat App KH làm phần hiển thị theo hợp đồng mới — thư YEU_CAU_POS_GUI_APPKH_06122026.md mục 2–3), không đổi tiền / giá.

## Phạm vi
- viec/NHU-CAU-1/**
- server/nang_cap/068_*.js
- server/utils/thongTinMon.js
- server/utils/nhuCau.js
- server/routes/products.js
- server/routes/kh/index.js
- server/routes/settings.js
- server/routes/backup.js
- server/database.js
- HOP_DONG_API_KH.md
- client/src/utils/thongTinMon.js
- client/src/utils/api.js
- client/src/components/ThongTinMon.jsx
- client/src/components/BieuTuongNhuCau.jsx
- client/src/pages/CaiDat/AppKhachHang.jsx
- client/src/pages/CaiDat/NhuCau.jsx
- client/src/pages/CaiDat/NhomGiaBan.jsx
- client/src/index.css
- client/dist/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~450 dòng code + ~350 dòng thử (kế hoạch tự ước lượng lại; vượt 30% thì nói lý do).

## Đổi cấu trúc DB
có — `server/nang_cap/068_*.js`: bảng nhu cầu + gieo 6 mã cũ (+ cột ngày tạo món nếu chưa có), chỉ THÊM, tự sao lưu bảng cũ trước bước đụng nó.

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. KHÔNG xoá / đổi tên trường cũ của `/api/kh`.
