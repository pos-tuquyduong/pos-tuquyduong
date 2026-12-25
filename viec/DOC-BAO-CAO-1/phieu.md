# DOC-BAO-CAO-1 — Cửa CHỈ ĐỌC cho app Chi Mai lấy số + "Xuất sang Chi Mai" ở Kho + màn Cài đặt riêng (PIN)

<!-- Chat POS bàn 52 soạn 25.12.2026. Chủ quán chốt 24.12 20:43 (DX: Q1 app khác = Chi Mai phat-tai-phat-loc.io.vn, Q2 A kéo số), 24.12 21:09,
     25.12 08:07 + 08:19 ("A: 2 kho nguyên liệu riêng biệt… nhập hết về POS rồi bên kia cần thì xuất kho sang"; "B: cho vào trong mục PIN chủ quán… Cài đặt
     kết nối… phải nhập pin"; "D: mỗi hộ 1 báo cáo như bình thường… đối soát và báo cáo thật… tính bên Chi Mai"; "Cài đặt riêng cũng phải có pin").
     Việc BẢO MẬT (mở cửa dữ liệu ra ngoài) → **CHỜ DUYỆT KẾ HOẠCH**. Model: **Opus**. Lần chạy đầu: đọc + `ke_hoach.md` rồi DỪNG. -->

## Chủ quán đã chốt (LUẬT — không hỏi lại)
1. **Hai kho riêng.** POS là kho của quán: mọi nguyên liệu nhập vào POS. Chi Mai có kho riêng. Chi Mai cần thì **POS xuất kho sang**: Kho › Phát sinh thêm lý do
   **"Xuất sang Chi Mai"** (dùng lại đường phiếu phát sinh / duyệt đã có — KHÔNG làm phiếu mới). Phiếu này trừ kho POS nhưng **không tính hao hụt, không tính giá vốn
   quán**; ghi riêng một loại để Chi Mai kéo về cộng vào kho Chi Mai.
2. **POS không giữ "giá thật".** Ô giá nhập ở POS giữ như bình thường (không khoá, không chú thích "giá kín"). Giá thật + lãi thật tính ở Chi Mai.
3. **Kéo số (Chi Mai gọi POS), cửa CHỈ ĐỌC** dưới một tiền tố riêng (vd `/api/chimai/*`), xác thực bằng **khoá riêng** (Bearer) — không dùng JWT nhân viên, không dùng token
   khách. Máy chủ chỉ lưu **băm** của khoá; khoá hiện ĐÚNG MỘT LẦN lúc tạo. Thu hồi = khoá cũ hết hiệu lực ngay. Mỗi lần đọc ghi một dòng nhật ký (lúc, cửa, khoảng ngày,
   số dòng, IP thật theo luật DANG-NHAP-2). Giới hạn số lần / phút. Lỗi theo luật mã lỗi chung.
4. **Dữ liệu cửa trả (tổng hợp, KHÔNG dữ liệu cá nhân):** không SĐT, tên khách, số dư từng khách, PIN, mật khẩu, khoá.
   - danh mục nguyên liệu: mã NL POS (mã gốc để Chi Mai ghép), tên, đơn vị lưu, nhóm;
   - công thức món (định mức NL / món / cỡ);
   - tiêu hao NL theo **ngày × hộ × mã NL**, tách loại: bán · pha chế · hao hụt · kiểm kê lệch · **xuất sang Chi Mai**;
   - bán theo **ngày × hộ × món × kênh**: số ly, doanh thu (cùng hàm tiền của báo cáo — LUAT §2 "một quy tắc một hàm");
   - phiếu nhập: mã phiếu, ngày, mã NL, số lượng, đơn vị, giá POS;
   - ví: tiền **nạp** và tiền **tiêu** theo **ngày × hộ** (tổng, không theo khách) — Chi Mai tự tính bù trừ giữa hộ (chủ quán: "đối soát … tính bên Chi Mai").
   Mỗi dòng có mã ổn định (kéo lại cùng ngày không cộng đôi); tham số `tu`, `den` (ngày VN), có phân trang. Thời gian theo luật giờ VN.
5. **Màn "Cài đặt riêng"**: Cài đặt › PIN chủ quán → ô "Cài đặt riêng" → **hỏi PIN chủ quán mỗi lần vào** → màn Cài đặt riêng. Việc này dựng KHUNG màn (cổng PIN + chỗ gắn thẻ) và
   thẻ **"Kết nối Chi Mai"**: trạng thái, Tạo khoá (PIN), Thu hồi (PIN), nhật ký đọc gần nhất, danh sách loại dữ liệu cửa trả. Thẻ "Hộ kinh doanh" do DONVI-1b gắn sau vào CÙNG khung.
   Chỉ chủ quán (mục 7 QUYEN-THEM-1 — không trao).

## Nghiệm thu
- Bài thử đỏ trên gốc → xanh. Không khoá / khoá sai / khoá đã thu hồi → 401; khoá đúng → 200; gọi cửa ghi (POST/PUT/DELETE) → không có cửa.
- Ca "không lộ": thân trả không có trường cá nhân (danh sách trắng trường, so BẰNG). Ca "kéo lại không cộng đôi" (mã dòng ổn định).
- Phiếu "Xuất sang Chi Mai": trừ kho; KHÔNG vào hao hụt / giá vốn quán / báo cáo hao hụt; có ở cửa đọc loại riêng. K5: các lý do phát sinh cũ như cũ.
- Số bán / tiêu hao khớp báo cáo POS cùng ngày (cùng hàm). Màn Cài đặt riêng: không PIN → không vào; quản lý / nhân viên → 403.
- Ảnh màn thật 390 + 1024 vào `viec/DOC-BAO-CAO-1/anh/`, mục `## Ảnh để chủ quán chốt` trong `trang_thai.md` (chủ quán chốt ảnh rồi chat mới gộp).

## Phạm vi
- viec/DOC-BAO-CAO-1/**
- server/**
- client/src/pages/CaiDat/**
- client/src/pages/Kho/**
- client/src/pages/QuanLy/**
- client/src/App.jsx
- client/src/components/**
- client/src/utils/**
- client/dist/**
- cong_cu/thu_*.js
- cong_cu/khop/bang_noi.js
- HOP_DONG_CHI_MAI.md
- kiem_tra_truoc_khi_giao.js

## Hợp đồng cửa
Viết **`HOP_DONG_CHI_MAI.md`** (mới, cùng khuôn `HOP_DONG_API_KH.md`: PHIEN_BAN, bảng cửa, khối máy đọc, nhật ký) — nguồn duy nhất cho phía Chi Mai. KHÔNG đổi `/api/kh`.

## Việc song song
- KHOA-KH-1, NHAT-KY-1, CT-1b, TIEN-THUA-2, OTP-QUAY-2, QUYEN-THEM-2, KH-THEM-TT-1 đang mở. Bước nâng cấp CSDL: lấy số tạm 110+ (chat đổi khi gộp nếu trùng).
- DONVI-1b (sau) gắn thẻ "Hộ kinh doanh" vào khung Cài đặt riêng của việc này. Phía app Chi Mai làm ở kho `tuquyduong/phat-tai-phat-loc` (phiếu riêng, theo `HOP_DONG_CHI_MAI.md`).

## Ngân sách
Kế hoạch tự ước lượng; > ~700 dòng thì đề xuất tách (vd 1a cửa đọc + khoá, 1b xuất sang Chi Mai, 1c màn Cài đặt riêng).

## Đổi cấu trúc DB
có — bảng khoá (băm) + nhật ký đọc; lý do phát sinh mới. Bước `server/nang_cap/NNN_*.js`, chỉ THÊM.

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- Không trả dữ liệu cá nhân. Không lưu khoá dạng chữ thường. Không cửa ghi. Chỉ push `git push -u origin viec/DOC-BAO-CAO-1`. Không đụng `main`, không merge, không tạo PR.
