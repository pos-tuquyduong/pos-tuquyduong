# AM-THANH-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
Nhánh `viec/AM-THANH-1`. HEAD = FETCH_HEAD = `8299817` (bằng nhau; kho nông `true`, không phải kéo).
```
8299817 PHIEU: AM-THANH-1 — tieng bao o quay: tai len, gan cho tung viec, quan ly mot cho (Sonnet, viec thuong, soat bao mat co) — chat ban 44
e0a7d96 Merge pull request #128 from pos-tuquyduong/viec/GON-MENU-2
0dfdf67 GON-MENU-2: chat ban 44 ghep lai sau #127, HEAD DA KIEM d1228c5d
```

## Nhật ký
- 02.12 ~01:15 UTC — đọc code, viết `ke_hoach.md`. Model phiên: `claude-sonnet-5-5` (chưa thấy thông báo đổi model).

## Câu hỏi
(chưa có)

## Phát hiện
- (3) "máy in báo lỗi / lệnh in kẹt": hộp in của trình duyệt (`inQuaIframe`, components/InPhieu.jsx) không có tín hiệu lỗi máy in; chỗ bắt lỗi in nằm ở `GiaoHang/index.jsx` và `InvoicePrint.jsx` — ngoài Phạm vi. Chưa gán tiếng.
- (4) Ahamove "tài xế nhận / huỷ": màn Giao hàng chỉ có tín hiệu "tới giờ gọi tài xế / nhắc" (`GiaoHang/index.jsx:75`, đã kêu `keuChuong('ding'/'bip')` cứng, ngoài Phạm vi); không có tín hiệu chuyển trạng thái. Chưa gán tiếng.

## Bảng chỗ vá → đột biến (viec/AM-THANH-1/dot_bien.py — kết quả chạy ghi ở mục Đột biến bên dưới)

- `server/routes/am-thanh.js` — cửa tải lên (đếm 12 trong câu ghi) · quyền · phát công khai · xoá tiếng đang gán · danh sách việc gộp cài đặt: `BV-bo-kiem-byte-dau`, `VS-dem-12-dung-nho-hon-hoac-bang`, `BV-bo-dem-trong-cau-ghi`, `VS-dem-doc-roi-ghi-hai-buoc`, `VS-ten-khong-cat-dau-cach`, `VS-thoi-luong-bo-kiem-dang-so`, `VS-tao-luc-gio-UTC-co-hau-to`, `VS-duong-thieu-phien-ban`, `BV-bo-quyen-POST`, `BV-bo-quyen-DELETE`, `VS-GET-danh-sach-doi-quyen-quan-ly`, `BV-GET-danh-sach-bo-dang-nhap`, `VS-GET-cong-khai-doi-dang-nhap`, `VS-GET-bo-kiem-phien-ban`, `VS-GET-bo-nosniff`, `VS-GET-kieu-sai`, `BV-xoa-khong-doi-khoa-ve-ding`, `VS-xoa-chi-doi-viec-dau`, `VS-xoa-bo-gia-tri-bat-tat`, `VS-tieng-mat-tra-duong-chet`, `VS-GET-am-luong-hong-van-tra`
- `server/utils/amThanh.js` — kiểm byte đầu · giới hạn byte / số tiếng / tên / thời lượng · danh sách việc + mặc định · kiểm khoá cài đặt: `VS-wav-chi-nhin-RIFF`, `VS-mp3-khung-nhan-moi-0xFF`, `VS-bo-nhan-aac-adts`, `VS-bo-nhan-m4a`, `VS-bo-nhan-ogg`, `BV-gioi-han-byte-ve-1MB`, `VS-gioi-han-byte-thap-mot`, `VS-gioi-han-byte-cao-mot`, `VS-so-tieng-13`, `VS-so-tieng-11`, `VS-ten-39`, `VS-ten-41`, `VS-thoi-luong-5999`, `VS-thoi-luong-6001`, `VS-GET-cache-ngan`, `BV-mat-khoa-cu-don_app`, `VS-ck_ve-mac-dinh-bat`, `VS-don_app-mac-dinh-tat`, `VS-settings-tai-nhan-moi-thu`, `VS-settings-am-luong-tran-1000`, `VS-settings-chi-kiem-khoa-cu`
- `server/routes/settings.js` — kiểm khoá chuông dùng chung một chỗ: `BV-settings-bo-kiem-khoa-moi`, `BV-settings-ve-mang-tieng-rieng`
- `server/nang_cap/044_am_thanh.js` — bảng pos_am_thanh: `BV-bang-044-thieu-cot-thoi-luong`
- `server/routes/backup.js` — bảng miễn sao lưu: `BV-backup-bo-pos_am_thanh`
- `server/index.js` — gắn route: `BV-index-bo-gan-am-thanh`
- `client/src/pages/BanHang/ManQr.jsx` — kêu "tiền CK về" đúng một lần: `BV-bo-keuViec-ck_ve`, `VS-keu-ca-khi-xac-nhan-tay`, `VS-keu-ca-khi-huy`, `VS-keu-truoc-daXong-keu-lap`
- `client/src/components/DonAppNoi.jsx` — keuChuong / keuViec / bộ nhớ tải một lần / rơi về Ding / useDonApp: `BV-keuChuong-khong-giu-trong-may`, `VS-loi-tai-nho-mai`, `BV-loi-tai-khong-ve-Ding`, `VS-am-luong-0-van-keu`, `VS-keuViec-bo-qua-tat`, `VS-nut-thu-khong-kep-khi-tat`, `VS-keuViec-nuot-loi-khi-thu`, `VS-keuViec-nem-loi-thuong`, `VS-keuViec-doc-sai-viec`, `BV-useDonApp-bo-keuViec`, `VS-useDonApp-bo-mayOQuan`
- `client/src/pages/DonApp.jsx` — nút thử chuông: `VS-DonApp-thu-khong-co-co-thu`
- `client/src/utils/api.js` — layByte qua goiFetch: `VS-api-layByte-fetch-tran`
- `client/src/pages/CaiDat/AmThanh.jsx` — màn Âm thanh + kiểm trước khi gửi: `VS-kiem-tep-byte-lech`, `BV-kiem-tep-bo-byte`, `VS-kiem-tep-thoi-luong-lech`, `BV-kiem-tep-bo-thoi-luong`, `BV-kiem-tep-bo-NaN`, `VS-AmThanh-viet-cung-khoa`, `BV-AmThanh-khong-bao-ve-ding`, `VS-AmThanh-chep-danh-sach-viec`
- `client/src/pages/QuanLy/menu.js` — nút "Âm thanh" + từ khoá: `BV-menu-bo-Am-thanh`, `VS-menu-tuKhoa-chuong-don-app-o-Gio-mo-cua`, `VS-menu-Am-thanh-quyen-khac`
- `client/src/pages/CaiDat/theCaiDat.js` — quyền thẻ amThanh: `BV-theCaiDat-bo-amThanh`, `VS-theCaiDat-amThanh-quyen-khac`
- `client/src/pages/Settings.jsx` — nhánh amThanh + ghi chú sao lưu: `BV-Settings-bo-nhanh-amThanh`, `BV-Settings-bo-ghi-chu-sao-luu`
