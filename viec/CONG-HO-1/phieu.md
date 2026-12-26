# CONG-HO-1 — Mỗi hộ kinh doanh một tài khoản nhận chuyển khoản (Tingee) riêng

<!-- Chat POS bàn 53 soạn 26.12.2026. Chủ quán chốt 26.12 04:45: "Mở tài khoản nhận tiền riêng cho Sami trước, xong mới chạy lịch đổi hộ" + "Sami đã có tài khoản riêng, về tôi sẽ
     cài đặt tingee cho việc này. Làm sẵn hạ tầng"; trước đó 02.11 "cài đặt tài khoản riêng từng đơn vị". Việc TIỀN → **CHỜ DUYỆT KẾ HOẠCH**. Model: **Opus**.
     Lần chạy đầu: đọc + `ke_hoach.md` rồi DỪNG. -->

**Lời thường:** hôm nay chỉ Tứ Quý Đường nhận được chuyển khoản tự động. Việc này làm cho POS hiểu "hộ nào thì QR trỏ vào tài khoản hộ đó, tiền về thì khớp đúng hộ đó". Sami có khoá Tingee lúc nào
thì chủ quán dán vào Render lúc đó là chạy, không phải sửa phần mềm.

## Có sẵn — dùng lại, KHÔNG làm bản thứ hai (LUAT §9.2)
- `server/utils/congQr.js` (chọn cổng), `server/utils/tingee.js` (`cauHinh`, `daCauHinh`, `taoQr`, `kiemBao`, `docBao`), webhook `/api/tingee/webhook` + `xuLyTienVe` (`server/routes/thanh-toan.js`).
- Tạo phiên + giữ hộ của phiên: `server/utils/giuCho.js` (`hoLuc`, phép chặn NT4 `cach === 'payos' && ho !== 1` → 503 `PAYOS_CHUA_CAU_HINH`), `hoCuaPhien` (`server/ho/tinh.js`).
- Khoản lạ → `chua_khop` + `LY_DO_TK_KHAC`; Đối soát xếp CẦN XEM. Dòng trạng thái cổng `client/src/pages/CaiDat/CongQr.jsx` ← `GET /settings` `cong_qr`.
- Tài liệu Tingee: `viec/TINGEE-1/tai_lieu_tingee.md`, hướng dẫn cài `viec/TINGEE-1/cai_dat_tingee.md`.

## Chủ quán đã chốt (LUẬT — không hỏi lại)
1. **Khoá chỉ nằm ở biến môi trường Render** (chốt 29.10) — không ô nhập khoá ở Cài đặt, không ghi vào CSDL, log, câu trả lời, nhật ký. Màn hình chỉ hiện "đã cài / chưa cài".
2. **Hộ 1 giữ nguyên tên biến đang chạy** (`TINGEE_CLIENT_ID`, `TINGEE_SECRET_TOKEN`, `TINGEE_SO_TK`, `TINGEE_BIN`, `TINGEE_MOI_TRUONG`) — không phải cài lại gì.
   Hộ khác: cùng tên, thêm số hộ, vd `TINGEE_HO2_CLIENT_ID`, `TINGEE_HO2_SECRET_TOKEN`, `TINGEE_HO2_SO_TK`, `TINGEE_HO2_BIN` (số = id hộ trong POS). Thêm hộ 3 sau này KHÔNG phải sửa code.
3. **QR của phiên trỏ vào tài khoản của HỘ CỦA PHIÊN** (hộ lúc tạo phiên), cả quầy lẫn App.
4. **Không bao giờ lẫn tiền giữa hai hộ.** Hộ chưa cài đủ → vẫn chặn như NT4 (503), không rơi về tài khoản hộ 1. Tiền về tài khoản hộ A cho phiên hộ B → KHÔNG chốt đơn, ghi `chua_khop` + lý do "tiền vào
   tài khoản khác", CẦN XEM.
5. Chỉ cổng **Tingee** hỗ trợ nhiều hộ. payOS / SePay giữ như cũ, chỉ hộ 1.
6. Quán một hộ và hộ 1 chạy **y như hôm nay**.

## Kế hoạch phải trả lời
- Webhook: hai hộ có thể là hai tài khoản Tingee khác nhau (hai khoá ký) HOẶC một tài khoản Tingee có hai số nhận (cùng khoá). Nêu cách nhận ra tin thuộc hộ nào trong cả hai trường hợp: chữ ký đúng khoá của hộ nào +
  số nhận (`vaAccountNumber`; `accountNumber` khi hộ dùng số gốc) là của hộ nào. Khoá ký của hộ B KHÔNG được chốt phiên của hộ A dù nội dung đúng.
- **Dùng chung một địa chỉ webhook** hay mỗi hộ một địa chỉ — nêu cách an toàn, ít thao tác nhất cho chủ quán. Không đưa khoá / số tài khoản vào địa chỉ.
- Khoá chống trùng `tingee:<transactionCode>`: hai tài khoản / hai ngân hàng có thể trùng mã giao dịch không? Nếu đổi dạng khoá thì dữ liệu cũ, `congCuaKhoa`, Đối soát (`LIKE 'tingee:%'`) phải chạy như trước.
- Hai hộ trùng cấu hình (dán nhầm cùng số tài khoản cho cả hai) → phát hiện và báo ở trạng thái, không âm thầm chạy.
- **Một hàm `coCongQr(ho)`** cho nơi khác hỏi "hộ này đã nhận được chuyển khoản tự động chưa" (DONVI-1b dùng để chặn bật lịch; thẻ Hộ kinh doanh hiện trạng thái).
- `cach === 'payos'` với hộ ≠ 1 ở mọi đường: tạo phiên quầy, App, nạp tiền, thẻ hạng, xác nhận tay, tiền về muộn vào ví (hộ của phiên), Đối soát. Rà `congQr()` / `daCauHinh()` khắp `server/` (K4).
- QR tĩnh / "xác nhận tay": hôm nay hiện tài khoản của ai khi hộ khác đang bán? Nếu lộ tài khoản hộ 1 thì xử lý theo luật 4.

## Màn hình
- Cài đặt: dòng "Cổng QR" hiện **từng hộ** khi có ≥ 2 hộ đang dùng: "Tứ Quý Đường: Tingee ✓ · Sami 15: chưa cài ✗". Một hộ → chữ y cũ. Không hiện số tài khoản, chỉ có thể hiện 4 số cuối.
- Câu báo khi hộ chưa có cổng: nói rõ hộ nào + nhân viên làm gì (thu tiền mặt).

## Hướng dẫn cho chủ quán — `viec/CONG-HO-1/HUONG_DAN_CAI.md`
Từng bước, lời thường, nói rõ chỗ bấm: (1) Tingee: liên kết tài khoản của Sami, lấy Client ID + Secret, số nhận, điền địa chỉ webhook; (2) Render: thêm đúng những biến nào; (3) xem dòng trạng thái ở Cài đặt; (4) thử một đơn
nhỏ ngoài giờ bán. Chỗ nào không chắc giao diện Tingee / Render hiện nay thì ghi "xem trên màn", không bịa tên nút.

## Nghiệm thu
- Bài thử đỏ trên gốc → xanh, máy chủ thật + webhook ký thật bằng khoá giả của hai hộ. Tối thiểu: hộ 2 tạo QR → số tài khoản hộ 2; tiền về đúng → đơn hộ 2 chốt, `ho_id` = 2; tin ký khoá hộ 2 cho phiên hộ 1 → không chốt;
  tin vào số hộ 1 cho phiên hộ 2 → không chốt, CẦN XEM; sai chữ ký cả hai → 401; báo lặp → một lần; hộ 2 thiếu MỘT biến → 503, không QR; hai hộ chung khoá khác số; hai hộ chung số → báo cấu hình sai;
  phiên tạo ở hộ 2 rồi đổi về hộ 1 mới về tiền → vẫn hộ 2; phiên App hộ 2; tiền muộn vào ví ghi hộ 2.
- K5: hộ 1 + quán một hộ y cũ (`thu_TINGEE1.js` chạy nguyên, không sửa); payOS / SePay y cũ; tin gửi lại của giao dịch cũ (khoá dạng cũ) không cộng lần hai.
- Không lộ khoá: dò log + câu trả + CSDL. Đột biến VS- / BV- cho từng vế khớp hộ, có đối chứng.
- Ảnh 390 + 1024 dòng trạng thái cổng hai hộ → `viec/CONG-HO-1/anh/`, mục `## Ảnh để chủ quán chốt`.

## Phạm vi
- viec/CONG-HO-1/**
- server/**
- client/src/pages/CaiDat/**
- client/dist/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Việc song song
- TIEN-THUA-2 (PR #269), DOC-BAO-CAO-1, NHAT-KY-1 (PR #272), FACEID-1 (PR #271), COMBO-1, QUYEN-THEM-2 đang mở. DONVI-1b làm SAU việc này và gọi `coCongQr`. Bước nâng cấp CSDL (nếu cần): số tạm 140+.

## Ngân sách
Kế hoạch tự ước lượng; > ~500 dòng code thì đề xuất tách.

## Đổi cấu trúc DB
không dự kiến (cấu hình ở biến môi trường; hộ của phiên đã có cột). Cần thì nêu trong kế hoạch, chỉ THÊM.

## Thư viện mới
không

## Soát bảo mật
có — chữ ký webhook, tách khoá giữa hộ, không lộ khoá

## Cấm
- Không đổi `/api/kh` (`HOP_DONG_API_KH.md`). Không ghi khoá thật vào bất cứ đâu; bài thử dùng khoá giả. Không đổi `CONG_QR` hay cách hộ 1 đang chạy.
- Chỉ push `git push -u origin viec/CONG-HO-1`. Không đụng `main`, không merge, không tạo PR.


## Chủ quán duyệt kế hoạch — 26.12.2026 12:21 (THẮNG các mục trên + ke_hoach.md khi lệch)
Nguyên văn: "Tôi đã nói là có tài khoản riêng rồi mà nhỉ? Và chuẩn bị sẵn để kết nối tingee. Tingee sẽ dùng 2 tài khoản" · "tại sao vào nhầm được nhỉ?" · "Nhân viên tự xác nhận khi nào?
Tất cả đều qua hệ thống sao phải có nhân viên xác nhận?"
- **Duyệt ke_hoach.md.** Tingee dùng HAI tài khoản nhận (Tứ Quý Đường, Sami 15): giữ cả hai kiểu — hai khoá riêng, hoặc cùng khoá khác số.
- **Câu hỏi 1 (xác nhận tay):** KHÔNG thêm dòng nhắc, KHÔNG sửa `ManQr.jsx`. Mọi khoản chuyển khoản đi qua Tingee tự động; "Xác nhận tay" giữ nguyên như hôm nay, chỉ là lối dự phòng khi Tingee không báo.
- **Tiền vào nhầm tài khoản:** bình thường không xảy ra (QR đã mang sẵn số tài khoản của hộ). Phép chặn giữ nguyên làm lớp an toàn (khách dùng lại ảnh QR cũ rồi sửa nội dung, tự gõ tay, hoặc dán nhầm biến).
- **HUONG_DAN_CAI.md:** dòng trạng thái KHÔNG hiện số tài khoản nào, kể cả 4 số cuối (theo mục 5 ke_hoach, không theo mục 7 (3)). Viết cho người không rành kỹ thuật: mỗi bước một thao tác; nhắc khoá chỉ dán vào Render, không dán vào chat.
- Main đã đổi: NHAT-KY-1 (#272), QUYEN-THEM-2 (#273), FACEID-1 (#271) đã gộp; TIEN-THUA-2 (#269) sắp gộp. Chat ghép main lúc mở PR, máy không cần ghép.
- **LÀM TIẾP** từ bước 4 tới hết, không dừng hỏi lại. Model: **Opus**.
