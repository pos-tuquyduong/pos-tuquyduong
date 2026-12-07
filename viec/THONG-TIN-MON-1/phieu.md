# THONG-TIN-MON-1 — Khối "Thông tin cho khách (App)" ngay trong trang món ở Kho + giới thiệu dài + link video YouTube (hợp đồng /api/kh bản mới)

<!-- Phiếu do chat POS bàn 48 soạn 07.12.2026 16:05 (main 4304155b). Máy: Claude Code · OPUS. Việc giao diện + đổi cửa /api/kh (không tiền) → chạy thẳng, không chờ duyệt.
     Nguồn: thư `claude/YEU_CAU_APPKH_GUI_POS_07122026c.md` (bản sửa 15:55). Chủ quán 15:51: "làm luôn mô tả ở POS quản lý luôn cho tiện" → MỌI thông tin món
     cho khách nhập ở MỘT chỗ trong POS (kể cả giới thiệu dài + video, trước ở /admin App).
     Code chat đã đọc (main 4304155b):
     - Thông tin ngắn (KH-SP-1): PUT /api/pos/products/thong-tin (server/routes/products.js:253, checkPermission('sua_mon_gia')) → chuanThongTin / docThongTin
       (server/utils/thongTinMon.js, COT_THONG_TIN); giới hạn quầy client/src/utils/thongTinMon.js:20 GIOI_HAN { mo_ta 160, cong_dung 160, thanh_phan 200 }.
     - Form nhập hiện ở Cài đặt: client/src/pages/CaiDat/NhomGiaBan.jsx:160 <FormThongTinMon> (client/src/components/ThongTinMon.jsx).
     - Trang món Kho: client/src/pages/Kho/SanPham.jsx:234 "Thông tin bán", :274 KhoiCongThuc, :275 KhoiCachPha, :278 ToppingMon.
     - /api/kh menu: server/routes/kh/index.js:65 (nhu_cau, the_chat, mo_ta, cong_dung, thanh_phan, anh). Hợp đồng HOP_DONG_API_KH.md PHIEN_BAN 40 ở main;
       WALLET-1 (đang chờ gộp) giữ **v41** → việc này **v42**. Nếu khi máy làm WALLET-1 chưa gộp: vẫn ghi v42 (đứng sau v41), chat ghép main sau.
     - Bước nâng cấp dữ liệu: 070 hẹn CHONG-TRUNG-1, 071 ANH-THE-1, 072 có thể TRAM-MAC-1 → việc này dùng **073**. -->

**Không chờ duyệt** — làm hết. DỪNG HỎI nếu phải đổi / xoá trường cũ của `/menu` hoặc đổi quyền `sua_mon_gia`.

## Nghiệm thu
- A1 **Hai cột mới** `pos_products.gioi_thieu` (TEXT, NULL) và `pos_products.youtube` (TEXT, NULL) — bước nâng cấp `server/nang_cap/073_*.js` (chỉ THÊM, chạy lại không đổi gì).
- A2 **Máy chủ:** `chuanThongTin` / `docThongTin` / `COT_THONG_TIN` nhận thêm hai trường, CÙNG một hàm, cùng PUT `/thong-tin`, cùng quyền `sua_mon_gia`:
  `gioi_thieu` chữ nhiều dòng giữ xuống dòng (chuẩn hoá `\r\n` → `\n`, cắt khoảng trắng đầu / cuối), ≤ 2000 ký tự thật (đếm như demKyTu); `youtube` chỉ cắt khoảng
  trắng, ≤ 300 ký tự, PHẢI là link `https://` tới youtube.com / www.youtube.com / m.youtube.com / youtu.be (POS không đọc mã video — App làm), sai → 400 mã riêng
  (vd `YOUTUBE_SAI`); rỗng = xoá (NULL). Giới hạn là hằng số có tên ở MỘT chỗ máy chủ + chép sang `client/src/utils/thongTinMon.js` (bài thử so hai nguồn như THE_CHAT).
- A3 **`GET /api/kh/menu`** mỗi món thêm `gioi_thieu`, `youtube` (null khi chưa nhập), các trường cũ KHÔNG đổi. Hợp đồng `HOP_DONG_API_KH.md`: PHIEN_BAN 42, "Ghi chú v42" + khối máy đọc
  (`tra`) + nhật ký cuối file; `cong_cu/thu_HOPDONG_KH.js` khớp. `coThongTin` (thẻ ⓘ quầy) KHÔNG bắt buộc đổi — ghi lý do chọn.
- A4 **Giao diện — MỘT chỗ sửa:** trong trang món Kho (`client/src/pages/Kho/SanPham.jsx`), ngay dưới khối "Thông tin bán", thêm khối gập được
  **"Thông tin cho khách (App)"** gồm: Mô tả ngắn · Thành phần · Công dụng · Nhu cầu (chọn nhiều) · Hợp thể chất (9 thể) · **Giới thiệu dài** (ô nhiều dòng, đếm ký tự còn lại)
  · **Link video YouTube** (một dòng, gợi ý "dán link YouTube của món"). Dùng lại `FormThongTinMon` (mở rộng, không viết form thứ hai). Một nút Lưu của khối, báo lưu xong /
  lỗi bằng `baoXong` / `baoLoiTu`. Người không có `sua_mon_gia` → chỉ xem.
  Form cũ ở Cài đặt (NhomGiaBan.jsx:160) → GỠ, thay bằng một dòng chữ nhỏ "Thông tin cho khách sửa ở Kho › Thiết lập › Món & công thức › <món>" (không còn hai chỗ sửa).
  Vừa điện thoại 390 px, máy tính bảng, máy tính. Món chưa lưu lần nào (đang "Thêm món") → khối ẩn hoặc báo "Lưu món trước".
- A5 Bài thử ĐỎ trên gốc (`cong_cu/thu_THONGTINMON1.js` + sửa `thu_KHSP1` / `thu_HOPDONG_KH` nếu khoá đúng danh sách trường — LUAT §6 mục 7): ghi / đọc / xoá hai trường;
  giữ xuống dòng; ca ngay trên / ngay dưới 2000 và 300; link youtu.be, watch?v=, /shorts/, /live/ qua; http://, tên miền lạ (vd youtube.com.evil.vn), `javascript:` → 400;
  `/menu` có đủ hai trường (null khi chưa nhập); không quyền → 403; form cũ ở Cài đặt không còn ô nhập. Đột biến VS + BV mỗi chỗ chặn.
  `npm test`, `--day-du`, `/ra-soat`, `cong.js chay` ĐẠT. Build dist.
- A6 Viết sẵn thư trả App KH `viec/THONG-TIN-MON-1/TRA_LOI_APPKH.md`: số phiên bản (v42), hai trường mới, **đường chính xác** của khối trên màn (chữ đúng như hiện trên POS) — chat chuyển.
- A7 1–3 thao tác để chủ quán thử tay trên điện thoại (ghi trong báo cáo).

## KHÔNG làm
- Không đổi tiền / giá / quyền. Không đổi trường cũ của `/menu`. Không dựng nút xem video trong POS.

## Phạm vi
- viec/THONG-TIN-MON-1/**
- server/utils/thongTinMon.js
- server/routes/products.js
- server/routes/kh/index.js
- server/nang_cap/073_*.js
- server/nang_cap/chay.js
- HOP_DONG_API_KH.md
- client/src/utils/thongTinMon.js
- client/src/components/ThongTinMon.jsx
- client/src/pages/Kho/SanPham.jsx
- client/src/pages/Kho/*.jsx
- client/src/pages/CaiDat/NhomGiaBan.jsx
- client/src/utils/api.js
- client/dist/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~180 dòng code + ~250 dòng thử.

## Đổi cấu trúc DB
có — thêm 2 cột bằng bước 073 (chỉ THÊM)

## Thư viện mới
không

## Soát bảo mật
không (link chỉ lưu chuỗi, máy chủ kiểm tên miền; App tự đọc mã video)

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không sửa LUAT_XAY_APP.md, LICH_KHAI_TRUONG.md, QUYET_DINH_CHU_QUAN.md, app_kh/.
