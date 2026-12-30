# BAN-THAT-1 — chế độ test ở quầy: làm đủ chức năng trên một BẢN SAO, tắt là về như cũ

<!-- Chat POS bàn 55 soạn và làm 30.12.2026 (main fb185048). -->
Chủ quán duyệt: 29.12 07:32 (yêu cầu) · 12:40 (B1–B5) · 20:05 (C1–C5, C7) · 30.12 14:03 ("Khoá như đề xuất"). Việc này là phần TEST; phần "Bán thật (xoá số liệu)" là BAN-THAT-2, làm sau.

## Vì sao đổi cách làm so với kế hoạch 29.12
Kế hoạch cũ: ghi vào kho thật rồi trả lại từng việc (nạp ví, gói, kho, két…) — hơn mười đường trả lại, sót một đường là sai tiền thật. Cách mới: lúc test, quầy đọc / ghi một
BẢN SAO của kho trên đĩa tạm của máy chủ; kho thật không nhận một câu ghi nào từ quầy. Tắt test = bỏ bản sao. Không có gì phải trả lại.

## Phải làm
- A1 Chủ quán bật / tắt (PIN chủ quán khi bật). Lúc bật chọn giờ tự tắt hoặc không hẹn. Máy chủ khởi động lại giữa chừng: phiên vẫn mở, bản sao dựng lại từ đầu.
- A2 Trong lúc test mọi cửa `/api/pos` của quầy và màn khách dùng bản sao. App khách, webhook tiền về, đơn App, sao lưu, Chi Mai, hẹn giờ của máy chủ luôn dùng kho thật.
- A3 Mỗi trang quầy báo nó đang ở kho nào (tiêu đề X-Kho); lệch với máy chủ → 409 DOI_CHE_DO, trang tự tải lại — bill soạn lúc test không bao giờ ghi vào kho thật và ngược lại.
- A4 Khoá sáu thứ (423 TEST_KHOA, nói rõ lý do): gọi Ahamove · hoàn chuyển khoản · mã QR nhận tiền · gửi tin khách · sửa Cài đặt · chốt / khai sổ thuế. Khoá hai lớp: ở cửa, và ở
  chỗ gọi ra ngoài (fetch toàn cục, hàng đợi thông báo, nhật ký Cài đặt).
- A5 Đơn App thật vẫn báo chuông; dải test có nút "Xem đơn thật" (trang đó làm việc trên kho thật, dải đổi màu) và "Quay lại test".
- A6 Bill, tem in trong lúc test mang chữ ĐƠN THỬ; trạm in vẫn in được, lệnh in đơn thật luôn đi trước.
- A7 Dải đầu màn "ĐANG TEST" ở mọi màn quầy; màn khách có nhãn.

## Phạm vi
- viec/BAN-THAT-1/**
- server/ban_that/**
- server/nang_cap/136_phien_test.js
- server/database.js
- server/index.js
- server/middleware/auth.js
- server/routes/in.js
- server/routes/backup.js
- server/routes/man-khach.js
- server/ho/duong.js
- server/utils/nhatKyCaiDat.js
- server/utils/thongBao.js
- server/thong_bao_nv/duong.js
- server/utils/giuCho.js
- server/utils/manKhach.js
- server/utils/pinManKhach.js
- server/ho/nhip.js
- server/viec/giaoViec.js
- server/ao/aoHomNay.js
- client/src/**
- client/dist/**
- cong_cu/**
- kiem_tra_truoc_khi_giao.js
- KHUON_LOI.md
- CHECKLIST_CODE.md
- QUYET_DINH_CHU_QUAN.md

## Ngân sách
~450 dòng máy chủ + giao diện, chưa kể bài thử.

## Đổi cấu trúc DB
có — bước nâng cấp 136: thêm bảng pos_phien_test (chỉ thêm)

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- Không xoá, không sửa dữ liệu trên kho thật. Không đổi `/api/kh`. Không đổi cách tính tiền. Không làm phần "Bán thật (xoá số liệu)" ở việc này.
