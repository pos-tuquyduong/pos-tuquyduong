# WALLET-1 — kế hoạch (đọc code ngày 01.12, HEAD 63e0f7e)

Trạng thái (01.12 tối): **ĐÃ LÀM xong bước 4–6** — chủ quán đã trả 3 câu (phiếu). Chọn **phương án A** cả hai phần (`passkit-generator`; công tắc `the_vi_bat` + cửa nhân viên `trang-thai` + `AppKhachHang.jsx`). Thực tế: ~145 dòng code (theVi.js 62, index.js +38/−10 gồm tách `layQrKhach`, quay.js +10, loi.js +1, api.js +6, AppKhachHang.jsx +29/−2) + ~360 dòng thử — dưới ngân sách (~250 / ~300 thử; bài thử dài hơn vì ca K5 + chứng chỉ giả). Hợp đồng: chỉ thêm dòng v27 (câu 3 chủ quán trả: làm đúng tên chốt trong mục "Đã hẹn"). Chi tiết ở `trang_thai.md`.

## Đã đọc (file:dòng, BẢN CHỤP lúc HEAD 63e0f7e, 01.12 sáng — SAU ĐÓ chat đã ghép main (hợp đồng có #125, PHIEN_BAN còn 26 → làm v27) và thêm passkit-generator vào package.json; các dòng "KHÔNG có" dưới đây là của lúc đó, đã cũ)
- `server/routes/kh/index.js:218-236` — `GET /toi`: `qr` đọc / tự sinh bằng `sinhQrKhongTrung` + `QR_TIEN_TO` (`server/utils/helpers.js:57-65`); câu ghi có điều kiện `AND qr_code IS ?`.
- `server/routes/kh/index.js:200` — `router.use(xacThucKhach)` đứng trước mọi cửa cần token; route mới đặt SAU dòng này, TRƯỚC `router.use` 404 cuối file.
- `server/routes/kh/loi.js:10-47` — bảng `LOI`; mã mới `THE_VI_CHUA_CAI` (503) thêm ở đây. `QUA_NHIEU_LAN` (429), `KHONG_TIM_THAY` (404) có sẵn.
- `server/utils/maKhach.js:15-33, 82-92` — `giuLuotBoNho` + khuôn `giuLuotGiaHan` (hằng `GIA_HAN_KHACH_GIO`); lượt tải thẻ dùng đúng khuôn này, hằng riêng trong `server/utils/theVi.js`.
- `server/routes/settings.js:96-217` — `PUT /` ghi MỌI khoá `pos_settings`, không có danh sách trắng → công tắc `the_vi_bat` đi đường có sẵn, không cần sửa file này.
- `client/src/pages/Settings.jsx:1846-1847` — thẻ `appKh` chỉ vẽ `<AppKhachHang />`; nội dung thẻ nằm ở `client/src/pages/CaiDat/AppKhachHang.jsx` (64 dòng), **không có trong Phạm vi**.
- `HOP_DONG_API_KH.md:424-440` — mục "Đã hẹn" **KHÔNG có dòng WALLET-1** trên nhánh này (PR #125 chưa vào main 00ce143). `PHIEN_BAN: 26`.
- `package.json` — không có `node-forge`, `passkit-generator`, thư viện zip nào; `npm ls` rỗng. Node 22.23 (có `zlib`, `crypto`; KHÔNG có CMS/PKCS#7 ký, KHÔNG có zip).
- Logo quán: chỉ có `client/public/icons/icon-512x512.png` (512×512 RGB) và các cỡ 72–384 — chưa có cỡ 29/58/160/320 Apple cần → máy thu nhỏ từ icon-512 vào `server/assets/the_vi/` (nguồn ghi trong `server/assets/the_vi/NGUON.txt`).

## Phương án
**Ký + nén zip**
- A (đề xuất): `passkit-generator` — một thư viện lo manifest + ký PKCS#7 + zip. ~60 dòng `theVi.js`. Kéo thêm vài gói phụ (node-forge, zip…) nhưng là việc của nó.
- B: `node-forge` + tự viết zip tối thiểu (~45 dòng với `zlib.deflateRawSync` + crc32). ~110 dòng, thêm chỗ có thể sai (zip tự viết) → ít an toàn hơn A.
- Chọn A (ít dòng, ít chỗ tự viết). Cả hai đều cần `npm install` mà người gác đang chặn → **câu hỏi 1**.

**Công tắc + trạng thái "đã cài / chưa cài"**
- A (đề xuất): khoá `the_vi_bat` ('0'/'1') ghi qua `PUT /api/pos/settings` có sẵn; trạng thái đọc từ cửa nhân viên MỚI `GET /api/pos/kh/the-vi/trang-thai` đặt trong `server/routes/kh/quay.js` (trong Phạm vi); UI thêm một khối nhỏ vào `AppKhachHang.jsx` + một hàm trong `client/src/utils/api.js` (cả hai NGOÀI Phạm vi → **câu hỏi 2**).
- B: không UI — chủ quán bật bằng tay qua API. Không đạt A3/A4 ("hiện đã cài / chưa cài").

## Ca thử (`cong_cu/thu_WALLET1.js`) ↔ Nghiệm thu
| Mục | Ca |
|---|---|
| A1 | tệp zip; `Content-Type`/`Content-Disposition`; pass.json: kiểu storeCard, passTypeIdentifier, teamIdentifier, serialNumber = id, organizationName, barcodes QR + message = `/toi.khach.qr`, màu; không điểm/hạng/số dư/SĐT; không `webServiceURL`; khách chưa có qr → có qr sau gọi, và = `/toi` |
| A2 | manifest băm SHA-1 đúng từng tệp; signature kiểm được bằng chứng chỉ giả; đủ icon/logo |
| A3 | thiếu từng biến → 503 `THE_VI_CHUA_CAI`; không in chứng chỉ/mật khẩu ra log (bắt console) |
| A4 | công tắc tắt → 404 `KHONG_TIM_THAY`; lượt thứ 11 → 429; lượt trong hạn qua |
| A5 | `thu_HOPDONG_KH.js` xanh (cửa trả tệp — cần chỗ ghi trong hợp đồng, xem câu hỏi 3) |
| A6 | khách A chỉ nhận thẻ của A (serial = id A, QR = qr A); không token → 401; đột biến: đổi 1 byte ảnh sau khi băm · QR từ SĐT · bỏ công tắc · bỏ kiểm token |
| K5 | luồng hợp lệ KHÔNG bị chặn: khách có qr cũ không tiền tố (đổi sang mã mới một lần, như `/toi`); công tắc bật + đủ chứng chỉ → 200; khách hai lần tải trong hạn mức → 200 |
| Cổng | `dot_bien.py` có `VS-…` (vá sai: vd QR sinh bằng hàm thứ hai) và `BV-…` (bỏ công tắc / bỏ token / bỏ 503) |

Đường song song cần canh (K4): mọi chỗ trả `qr` / sinh qr (`grep sinhQrKhongTrung`) — chỉ GỌI hàm cũ, không chép; mọi route dưới `/api/kh` đứng sau `xacThucKhach` (không đặt cửa mới trước dòng 200).
