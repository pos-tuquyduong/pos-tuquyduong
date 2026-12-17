# KHOIPHUC-1 — Khôi phục đơn / ví / điểm / khách từ file sao lưu vào máy TRỐNG (khi có sự cố)

<!-- Chat POS bàn 51 soạn 17.12.2026 14:50. Sổ việc TIEN_DO_POS.json mục KHOIPHUC-1 (15.11): nguồn = tệp Excel đêm trên Drive TQD-SAO-LUU/POS (SAOLUU-DEM-1);
     chỉ chạy khi máy TRỐNG như KHO-1 làm với kho — tránh chép đè dữ liệu thật bằng file cũ; có diễn tập khôi phục vào máy trống.
     Việc TIỀN + DỮ LIỆU KHÁCH → **CHỜ DUYỆT KẾ HOẠCH**. Model: **Opus**.
     Đọc trước: server/routes/backup.js (BACKUP_TABLES, BANG_KHONG_XUAT_EXCEL, chanTrangTien / danh sách trang tiền P26d — chặn 400 hôm nay, BANG_TIN_KM, preview-restore, restore),
     server/utils/khoiPhuc.js (lapKeHoach — vị từ khoTrong của KHO-1, thucHien — MỘT giao dịch, sauKhi XOA-TK-1), server/utils/chuanHoaGio.js, server/nang_cap/chay.js,
     cong_cu/gia_lap/bat_bien.js (21 bất biến sau LAM-TRON-1), cong_cu/thu_SAOLUU2.js, client/src/pages/Settings.jsx (màn Sao lưu), QUYET_DINH_CHU_QUAN.md (P26d, KHO-1, XOA-TK-1). -->

**CHỜ DUYỆT KẾ HOẠCH** — máy đọc code, viết `ke_hoach.md`, push, DỪNG.

## Vì sao
Hôm nay file sao lưu khôi phục được danh mục / cài đặt, nhưng các trang TIỀN (đơn, ví, sổ ví, điểm, gói, thẻ, voucher, đền bù, lượt mã…) bị chặn 400 (P26d) —
đúng, vì chép đè lên máy đang bán là mất tiền thật. Nhưng nếu Turso hỏng hẳn (quá 10 ngày quay lại), quán KHÔNG có đường dựng lại sổ tiền từ tệp đêm.

## Nghiệm thu
1. **Chỉ máy TRỐNG:** mở khoá khôi phục trang tiền CHỈ khi máy không có đơn, không dòng sổ ví, không ví có số dư, không điểm (MỘT vị từ, đo trong CÙNG giao dịch khôi phục —
   không đo trước rồi ghi sau). Máy có dữ liệu → chặn như hôm nay (400, lời rõ "Máy đang có dữ liệu bán hàng — chỉ khôi phục sổ tiền vào máy trống").
2. **Chỉ chủ quán + PIN** (cùng cổng PIN chủ quán đang dùng). Quản lý / nhân viên → 403.
3. **Tất cả hoặc không:** mọi trang (danh mục + tiền + khách) trong MỘT giao dịch; một dòng hỏng → không ghi gì, báo trang + dòng + lý do (khuôn khoiPhuc.js).
4. **Sau khi chép, tự kiểm sổ ngay trong giao dịch:** chạy các bất biến tiền của giả lập (số dư ví = Σ sổ ví, điểm = Σ sổ điểm, mỗi đơn thu đúng một lần, làm tròn I21…) trên dữ liệu vừa
   chép — lệch một cái → rollback, báo bất biến nào lệch. (Gọi lại hàm có sẵn, không chép công thức; cách gọi chọn trong kế hoạch.)
5. **Xem trước** (preview) hiện: số dòng từng trang, tổng tiền ví, tổng điểm, số đơn, ngày đơn cuối trong tệp — để chủ quán biết tệp là của ngày nào trước khi bấm.
6. **Không làm sống lại thứ đã đóng:** giữ đúng các luật bỏ qua hiện có (tin ưu đãi hẹn giờ, thiết bị nhận thông báo, khoá tự động sao lưu, phiên đăng nhập, khách đã xoá XOA-TK-1);
   mã bill / mã nhận điểm đã dùng vẫn là đã dùng; tiền thừa "chờ nhận" quá hạn trong tệp vẫn quá hạn.
7. **Đồng bộ App KH:** không đổi cửa /api/kh. Sau khôi phục, App đọc ví / điểm / đơn từ POS như thường. Thiết bị nhận thông báo không có trong tệp → App tự đăng ký lại (như hôm nay).
8. **Nhật ký:** ghi một dòng nhật ký Cài đặt "Khôi phục sổ tiền từ tệp <tên> (ngày đơn cuối …)" — ai, lúc nào.
9. **Diễn tập:** bài thử dựng máy A có đủ loại dữ liệu (đơn quầy / App / giao / sàn, ví, ví mẹ, điểm, gói, gift, voucher, làm tròn, làm lại) → xuất tệp → máy B trống → khôi phục →
   mọi bất biến ĐẠT và số liệu từng bảng BẰNG máy A. Kèm hướng dẫn 5 bước cho chủ quán (Cài đặt › Sao lưu) ghi trong trang_thai.

## Ca thử (số tay)
Máy trống + tệp đủ → 200, bảng bằng nguồn, bất biến đạt; máy có 1 đơn → 400; máy có 0 đơn nhưng 1 dòng sổ ví → 400; quản lý → 403; sai PIN → 401/403 như cổng PIN;
tệp có 1 dòng sổ ví sửa tay lệch số dư → rollback, máy vẫn trống; tệp cũ trước GIO-VN-1 → giờ đổi đúng như bước 012; khôi phục 2 lần liên tiếp (lần 2 máy đã có dữ liệu) → 400;
đua 2 lần bấm cùng lúc → đúng một 200. K5: khôi phục danh mục trên máy đang bán vẫn chạy như hôm nay. Đột biến mỗi vế (bỏ vị từ trống, đo trống ngoài giao dịch, bỏ PIN, bỏ kiểm sổ…).

## Phạm vi
- viec/KHOIPHUC-1/**
- server/**
- client/src/pages/Settings.jsx
- client/src/pages/CaiDat/**
- client/src/components/**
- client/src/utils/**
- client/dist/**
- cong_cu/thu_*.js
- cong_cu/gia_lap/**
- kiem_tra_truoc_khi_giao.js

## Ngân sách
Vừa (~700 dòng gồm bài thử). Vượt 1.200 → dừng, đề xuất chia.

## Đổi cấu trúc DB
không dự kiến (nếu cần: bước số trống kế tiếp sau khi chat ghép main — 090 LAM-TRON, 091 LAM-LAI, 092 KENH-1b, 093 HOAN-TIEN-2 đã giữ chỗ → dùng 094).

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không nới chặn trang tiền cho máy đang có dữ liệu. Không đổi /api/kh. Không xoá dữ liệu ngoài giao dịch khôi phục.
- Không sửa `bat_bien.js` (chỉ GỌI); cần sửa thì ghi ## Câu hỏi.

## Chat duyệt kế hoạch 3be4b472 (17.12.2026 17:35, chat POS bàn 51) — LUẬT
Duyệt phương án A ở mọi phần (§2). Trả lời:
- **Q1: b** — chỉ chặn nhóm ĐỎ như màn Đối soát; "LỆCH CŨ" / "CẦN XEM" vẫn khôi phục và liệt kê trong kết quả + dòng nhật ký. Lý do: đây là đường cứu hộ lúc Turso hỏng —
  không được để một dòng lệch cũ (quán chưa khai trương, sổ đang có dữ liệu thử) chặn mất đường dựng lại. Phần xếp nhóm GỌI lại hàm của Đối soát, không chép.
- **Q2:** đúng đề xuất — gộp SAU KENH-1b (I6 + san_tra). Ca diễn tập có đơn sàn ghi CHƯA KIỂM; chat thêm lúc ghép.
- **Q3:** theo đề xuất — CHÉP `tb_da_gui`, `nv_tb_da_gui`; BỎ `pos_lenh_in`; bảng mục 3 giữ nguyên.
- **Q4:** theo đề xuất — "máy trống" đếm thêm voucher đã phát, gói khách, thẻ đã mua, gift card đã bán (MỘT vị từ `mayTrong`).
- **Q5:** chat ĐÃ GHÉP main (có LAM-TRON-1a #242, LAM-LAI-1 #241) → viết luôn ca "tiền thừa chờ nhận quá hạn vẫn quá hạn" và diễn tập có làm tròn + làm lại; I21 tự vào.
- **Q6: a** — chép y tệp; hướng dẫn 5 bước dặn "xem lại việc đang chờ trước khi duyệt".
- Bước nâng cấp nếu cần: 094. Code bắt đầu ngay.
