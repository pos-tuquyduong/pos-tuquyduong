# WALLET-1 — Thẻ hội viên trong Ví Apple (`GET /api/kh/the-vi` → tệp .pkpass: tên khách + mã QR thành viên)

<!-- Phiếu do chat POS soạn 01.12.2026 17:45 (bàn 44, main 00ce1438). Máy: Claude Code · SONNET (làn MỚI). Việc thường (không tiền, không ghi dữ liệu khách) → chạy thẳng
     tới hết, KHÔNG chờ duyệt kế hoạch; có soát bảo mật (chứng chỉ ký). NHÁNH RIÊNG — KHÔNG gộp trước tối CN 06.12. Dùng ở bản cập nhật App iPhone (cầu nối v2, hàm 11).
     NGUỒN: thư App iPhone `claude/YEU_CAU_IOS_GUI_POS_01122026.md` · thư POS `claude/TRA_LOI_POS_01122026c.md` · hợp đồng "Đã hẹn" bản chốt (HOP_DONG_API_KH.md, PR #125)
     · `claude/CAU_NOI_IOS_HAM_KHUNG_01122026.md` mục 2 hàm 11 (khung tự gắn token, tải .pkpass, mở bảng "Thêm vào Ví").
     CHAT ĐÃ ĐỌC (main 00ce1438): mã thành viên = `pos_customers.qr_code`, `GET /toi` trả ở `khach.qr` (server/routes/kh/index.js:223–236 — tự sinh nếu chưa có, câu ghi có
       điều kiện). Mã lỗi có sẵn: KHONG_TIM_THAY (404). -->

## Mục tiêu
Khách hội viên bấm "Thêm vào Ví Apple" trong App iPhone → thẻ Tứ Quý Đường nằm trong Ví, mở ra là mã QR để quầy quét như màn "Mã thành viên" hôm nay.

## Nghiệm thu
- A1 `GET /api/kh/the-vi` (token khách) → tệp `.pkpass` (`Content-Type: application/vnd.apple.pkpass`, `Content-Disposition: attachment; filename="tuquyduong.pkpass"`):
  pass.json kiểu `storeCard` — `passTypeIdentifier`, `teamIdentifier`, `serialNumber` = id khách (không SĐT), `organizationName` "Tứ Quý Đường", `description`, tên khách,
  `barcodes: [{ format: "PKBarcodeFormatQR", message: <đúng khach.qr của /toi>, messageEncoding: "iso-8859-1" }]`; màu theo bộ màu quán (đỏ / vàng / kem — hằng số
  có tên); logo / icon từ tệp trong kho (icon.png, icon@2x.png, logo.png, logo@2x.png — máy dựng từ logo quán có sẵn trong client/public nếu có, ghi rõ nguồn).
  KHÔNG điểm / hạng / số dư / SĐT. Không có webServiceURL (thẻ tĩnh). Khách chưa có qr → dùng cùng hàm sinh qr của /toi (không viết hàm thứ hai).
- A2 Ký: manifest.json (SHA-1 từng tệp theo chuẩn Apple) + signature (PKCS #7 tách rời, chứng chỉ Pass Type ID + chứng chỉ trung gian Apple WWDR) → nén zip. Thư viện:
  `passkit-generator` HOẶC `node-forge` + nén zip (kế hoạch trong trang_thai chọn MỘT, ghi lý do; không thêm thư viện thứ hai cho cùng việc).
- A3 Chứng chỉ chỉ ở biến môi trường Render, đọc ở MỘT module: `PASS_CHUNG_CHI_P12` (base64), `PASS_MAT_KHAU`, `PASS_TYPE_ID`, `PASS_TEAM_ID`, `PASS_WWDR_PEM`. Thiếu →
  503 `THE_VI_CHUA_CAI` (mã mới, thêm vào loi.js). Không in chứng chỉ / mật khẩu ra log. Quản lý › Cài đặt quán › App khách hàng hiện "Thẻ Ví Apple: đã cài / chưa cài".
- A4 Công tắc "Thẻ hội viên trong Ví Apple" (mặc định TẮT tới khi chủ quán cài chứng chỉ + bật) ở cùng chỗ; tắt → 404 `KHONG_TIM_THAY`. Giới hạn lượt tải (hằng có tên,
  vd 10 / giờ / khách → 429 `QUA_NHIEU_LAN`).
- A5 Hợp đồng: chuyển WALLET-1 từ "Đã hẹn" lên bảng cửa + Ghi chú + nhật ký + PHIEN_BAN kế tiếp; `thu_HOPDONG_KH.js` xanh (cửa trả tệp, không JSON — ghi đúng trong hợp
  đồng); `BAO_APPKH.md`.
- A6 `cong_cu/thu_WALLET1.js` ĐỎ trên gốc, với chứng chỉ GIẢ tự tạo trong bài thử (không dùng chứng chỉ thật): tệp là zip có đủ pass.json, manifest.json, signature, ảnh;
  manifest băm đúng từng tệp; signature kiểm được bằng chứng chỉ giả; message QR = khach.qr; KHÔNG có SĐT / điểm / số dư trong pass.json; serialNumber = id; khách A chỉ
  nhận thẻ của A; thiếu chứng chỉ → 503 THE_VI_CHUA_CAI; công tắc tắt → 404; quá lượt → 429; không token → 401. Đột biến (đối chứng): đổi một byte ảnh sau khi băm (manifest
  sai) · QR lấy từ SĐT · bỏ công tắc · bỏ kiểm token.
- A7 `/soat-bao-mat`, `/ra-soat`, `npm test`, `--day-du`, `node tu_chay/cong.js chay` ĐẠT. CHƯA KIỂM: thêm thẻ thật vào Ví iPhone (chưa có chứng chỉ Apple) — ghi rõ.

## Phạm vi
- server/routes/settings.js
- viec/WALLET-1/**
- server/routes/kh/**
- server/utils/theVi.js
- server/utils/khoaTheVi.js
- server/assets/the_vi/**
- client/src/pages/Settings.jsx
- client/dist/**
- package.json
- package-lock.json
- HOP_DONG_API_KH.md
- cong_cu/thu_WALLET1.js
- cong_cu/thu_HOPDONG_KH.js
- cong_cu/thu_NHUCAU1.js   <!-- chat bàn 48, 07.12 15:30: CHỈ thêm theViApi vào api giả (AppKhachHang.jsx import mới) -->
- kiem_tra_truoc_khi_giao.js
- client/src/pages/CaiDat/AppKhachHang.jsx
- client/src/utils/api.js

## Ngân sách
~250 dòng code + ~300 dòng thử. **Phương án đơn giản nhất đã xét:** thẻ tĩnh (không cập nhật đẩy, không webServiceURL), chỉ tên + QR, một thư viện ký.

## Đổi cấu trúc DB
không (công tắc là một khoá pos_settings — thêm qua đường Cài đặt có sẵn, không cần bước nâng cấp; nếu cần bước thì số trống kế tiếp).

## Thư viện mới
có — MỘT trong `passkit-generator` / `node-forge` (+ thư viện nén zip nếu chọn node-forge và Node không có sẵn).

## Soát bảo mật
có (chứng chỉ bí mật, khách chỉ nhận thẻ của mình, không lộ SĐT / số dư)

## Cấm
- KHÔNG ghi chứng chỉ / mật khẩu vào code / kho / log; KHÔNG dùng chứng chỉ thật trong bài thử.
- KHÔNG đổi `/toi`, cách sinh qr_code, đăng nhập; KHÔNG sửa client/src/pages/BanHang/**.
- KHÔNG gộp, KHÔNG đụng main.

## Chủ quán trả lời câu hỏi — 01.12.2026 19:10 ("đồng ý hết", chat bàn 44 chép)
- Câu 1 (thư viện): chat đã thêm `passkit-generator ^3.7.0` (MIT) vào package.json + package-lock.json (commit 387fc747). Máy KHÔNG cài thư viện nào khác. Máy chưa có
  node_modules của nó → chạy `npm ci` (cài đúng lockfile); người gác chặn thì ghi CHƯA KIỂM + câu hỏi, không lách.
- Câu 2: thêm Phạm vi `client/src/pages/CaiDat/AppKhachHang.jsx` + `client/src/utils/api.js` (dưới) — đồng ý.
- Câu 3: đã ghép main 159e8aed (có #125) — mục "Đã hẹn — WALLET-1" trong `HOP_DONG_API_KH.md` là TÊN CHỐT, làm ĐÚNG (`GET /the-vi`, `.pkpass`, 503 `THE_VI_CHUA_CAI`,
  chỉ tên + mã QR = `khach.qr`, công tắc tắt → 404 `KHONG_TIM_THAY`). Xong: chuyển lên bảng cửa, PHIEN_BAN 27 tạm — chat đánh lại số lúc gộp. Thư cho App iPhone
  ghi ở `viec/WALLET-1/BAO_APPKH.md` — đồng ý.
