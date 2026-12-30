# THU-VIEN-1 — nâng thư viện có lỗ hổng đã công bố lên bản vá

<!-- Chat POS bàn 55 soạn và làm 30.12.2026 (main fd78d480). Chủ quán gửi ảnh 07:56: Replit từ chối tải proxy-addr 2.0.7 vì lỗ hổng nghiêm trọng (CVE-2026-90711). Việc bảo trì, không đổi hành vi. -->
`npm audit` ngày 30.12: máy chủ 9 mục (1 nghiêm trọng), giao diện 23 mục (2 nghiêm trọng, phần lớn chỉ dùng lúc dựng). Quầy dùng `trust proxy = 1` và lấy IP từ Cloudflare nên không dính đúng kiểu cấu hình của CVE-2026-90711, nhưng các lỗi làm treo máy ở `body-parser`, `multer`, `qs` thì có đường gọi tới.

## Nghiệm thu
- A1 `npm audit` ở gốc và `client/` về 0 mục.
- A2 Chỉ nâng trong khoảng bản `package.json` đang cho phép; `package.json` không đổi; `xlsx` giữ nguyên nguồn và băm.
- A3 Bài thử khoá mức bản thấp nhất, đỏ trên khoá bản cũ.
- A4 Dựng lại `client/dist`; mọi bài thử cũ, giả lập quầy xanh, không sửa bài nào.

## Phạm vi
- viec/THU-VIEN-1/**
- package-lock.json
- client/package-lock.json
- client/dist/**
- cong_cu/thu_THUVIEN1.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
0 dòng mã máy chủ.

## Đổi cấu trúc DB
không

## Thư viện mới
không thêm thư viện; chỉ nâng bản vá của thư viện đang dùng và thư viện con của chúng

## Soát bảo mật
có

## Cấm
- Không `--force`, không nâng bản lớn. Không sửa mã quầy, không sửa bài thử cũ.
