# QUYEN-THEM-2 — Xin duyệt ĐÍCH DANH cho Phiếu kho và Huỷ đơn giao khách chưa tài khoản

<!-- Chat POS bàn 52 soạn 24.12.2026. Nối tiếp QUYEN-THEM-1 (đã gộp #261, main 28c4dbfb2) — Q12 của việc đó.
     Chủ quán nguyên văn 23.12 13:07: "khi nhân viên xin phê duyệt không nên gửi cho tất cả vì có thể sẽ ko ai làm vì ai cũng nghĩ người kia sẽ làm,
     nên nếu xin đích danh được thì tốt"; 24.12 12:55: "Sao QT không làm luôn mà còn phải đợi gì?" → làm ngay.
     Việc PHÂN QUYỀN / DUYỆT → **CHỜ DUYỆT KẾ HOẠCH** + Bảng tình huống lỗi. Model: **Opus**. Lần chạy đầu: đọc + `ke_hoach.md` rồi DỪNG. -->

## Chủ quán đã chốt (LUẬT — không hỏi lại)
1. **Luật 12 của QUYEN-THEM-1 áp thêm cho 2 việc còn lại:** người xin chọn ĐÚNG MỘT người duyệt (mặc định chủ quán); chỉ người đó + chủ quán duyệt được;
   người khác không thấy việc đó trong hộp Cần duyệt (hoặc thấy nhưng không bấm được — kế hoạch chọn theo cách QUYEN-THEM-1 đã làm, KHÔNG làm cách thứ hai).
   - **Phiếu kho chờ duyệt** (`server/viec/tinh.js` loại `phieu_kho`, hôm nay mặc định `ai_duyet: 'ql'` = MỌI quản lý thấy — đúng cảnh "ai cũng nghĩ người kia làm").
   - **Huỷ đơn giao khách chưa tài khoản** (`huy_hoan_ngoai_may`, hộp `client/src/components/HopHuyDon.jsx`).
2. **Dùng lại, không làm bản thứ hai:** `LOAI_CHON` (`server/viec/tinh.js`), `chonNguoiDuyet` / `nguoiDuyetChon` / `timNguoiDuyetChon` (`server/viec/duLieu.js`), hộp chọn người
   `client/src/components/HopGuiDuyet.jsx` — y như In lại gift card / Chỉnh ví tay / Huỷ gift card đã chạy.
3. **Bản mẫu Lịch sử đơn (P18) được sửa** cho đúng phần chọn người duyệt trong hộp Huỷ đơn (chủ quán cho phép 24.12 — "làm luôn"). Sửa `ban_mau_pos/` TRƯỚC, chạy
   `bash ban_mau_pos/chay_thu.sh` (số phép không giảm), rồi mới sửa mã thật. Ngoài phần chọn người: KHÔNG đổi gì khác của hộp Huỷ đơn (lý do, PIN, hoàn ngoài máy, chữ).
4. Không có quyền thì không hiện (luật 5 QUYEN-THEM-1). Không đụng `/api/kh`.

## Kế hoạch phải trả lời (để chủ quán duyệt)
- Chỗ tạo phiếu kho chờ duyệt: liệt kê MỌI màn / cửa tạo phiếu `cho_duyet` (grep, K4) — mỗi chỗ gắn hộp chọn người hay một chỗ chung.
- Phiếu kho tạo bởi QUẢN LÝ (tự duyệt được hôm nay?) — giữ y như cũ (ca K5).
- Dữ liệu cũ: phiếu / yêu cầu đang chờ lúc nâng cấp (không có người được chọn) → ai duyệt (đề xuất: như hôm nay, không mất việc nào).
- Thông báo: người được chọn có được báo (chuông / tin) không — dùng lại đúng đường QUYEN-THEM-1 đã dùng.
- Ảnh màn chụp (bản mẫu + màn kho) để chủ quán nhìn trước khi code.

## Nghiệm thu
- Máy chủ: 2 loại vào `LOAI_CHON`; xin không chọn → mặc định chủ quán; chọn người không đủ quyền duyệt → 400; người khác (quản lý không được chọn) duyệt → 403.
- Màn: hộp chọn người ở mọi chỗ gửi phiếu kho chờ duyệt và ở hộp Huỷ đơn giao khách chưa tài khoản.
- Bài thử đỏ trên gốc → xanh; đột biến TỪNG vế (người được chọn / chủ quán / người khác / không chọn) bắt được (K3).
- K5: chủ quán duyệt mọi việc như cũ; quản lý tự làm phiếu kho (nếu hôm nay được) như cũ; In gift / Chỉnh ví / Huỷ gift không đổi; yêu cầu cũ đang chờ vẫn duyệt được.
- `bash ban_mau_pos/chay_thu.sh` đạt, số phép không giảm. Ghi 1–3 thao tác chủ quán thử tay trên điện thoại.

## Bảng tình huống lỗi phải giả lập (tối thiểu — kế hoạch thêm)
| Tình huống | Phải đúng |
|---|---|
| Nhân viên gửi phiếu kho chọn quản lý A; quản lý B gọi thẳng API duyệt | 403 |
| Gửi kèm `nguoi_duyet` là nhân viên thường / tài khoản đã khoá / không tồn tại | 400, không tạo yêu cầu |
| Quản lý A bị khoá sau khi được chọn | chủ quán vẫn duyệt được; việc không treo |
| Yêu cầu tạo trước nâng cấp (không có người chọn) | duyệt được như hôm nay |
| Huỷ đơn giao: PIN / lý do / hoàn ngoài máy | y như cũ — chỉ thêm chọn người |

## Phạm vi
- viec/QUYEN-THEM-2/**
- server/**
- client/src/components/**
- client/src/pages/Kho/**
- client/src/pages/Viec/**
- client/dist/**
- ban_mau_pos/**
- ban_mau_pos/DAC_TA.md
- ban_mau_pos/ban_mau_pos.html
- ban_mau_pos/thu/thu_hd.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Việc song song
- KHO-IN-2 (phiếu kho in A5) đang sửa `client/src/pages/Kho/XemPhieu.jsx`, `utils/inPhieu.js`, CSS in — tránh đụng phần in; chat xếp thứ tự gộp.
- TIEN-THUA-2, CT-1b, SUA-TIEN-1, MANKHACH-3, BAN-SAO-1 đang chạy — không đụng màn bán hàng / màn khách.

## Ngân sách
Kế hoạch tự ước lượng; > ~600 dòng thì đề xuất tách.

## Đổi cấu trúc DB
có thể — nếu cần cột người được chọn cho loại mới mà bảng việc chưa có: dùng lại cột QUYEN-THEM-1 đã thêm; chỉ thêm bước `server/nang_cap/NNN_*.js` khi thật cần.

## Thư viện mới
không

## Soát bảo mật
có — chặn duyệt hộ, chặn chọn người không đủ quyền, không lộ danh sách người / quyền cho vai không được xem.

## Cấm
- KHÔNG đổi luật / chữ hộp Huỷ đơn ngoài phần chọn người. KHÔNG đổi phần in phiếu kho.
- Chỉ push `git push -u origin viec/QUYEN-THEM-2`. Không đụng `main`, không merge, không tạo PR.

## Chủ quán duyệt kế hoạch (24.12.2026 21:09, qua chat POS bàn 52)
Lời chủ quán: "Phần tôi đã chốt thì triển khai · Các phần mới cần demo hình ảnh thực tế để chốt".
1. **Kế hoạch `viec/QUYEN-THEM-2/ke_hoach.md` ĐƯỢC DUYỆT, mọi câu hỏi theo ĐÚNG đề xuất của máy.** Làm tiếp tới hết phiếu.
2. **Màn mới / chỗ nhìn thấy được thay đổi:** dựng màn thật (bản dựng thử, dữ liệu giả) và chụp ảnh khung điện thoại 390 px + máy tính bảng 1024 px,
   lưu `viec/QUYEN-THEM-2/anh/`, liệt kê trong `trang_thai.md` mục `## Ảnh để chủ quán chốt` (mỗi ảnh một dòng: màn nào, bấm từ đâu, thay đổi gì).
   Chat gom ảnh thành trang demo cho chủ quán; **chưa chốt ảnh thì chat không gộp**.
3. Số bước nâng cấp CSDL: các nhánh QUYEN-THEM-2 · KH-THEM-TT-1 · OTP-QUAY-2 · KHOA-KH-1 · NHAT-KY-1 chạy song song — giữ số tạm như kế hoạch,
   chat đổi số khi gộp nếu trùng (LUAT §9.3). Không chờ hỏi.

## Chủ quán xem ảnh 25.12 08:07 — "F: Chưa thấy màn duyệt của người nhận được yêu cầu"
Chưa gộp. Máy chụp thêm (màn THẬT, dữ liệu giả, 390 + 1024, ghi vào `## Ảnh để chủ quán chốt`) phía NGƯỜI ĐƯỢC CHỌN duyệt:
1. Quản lý Hà (được Lan chọn) — chỗ thấy yêu cầu: chuông / Việc › Cần duyệt (thẻ phiếu kho PS-…, ghi "Lan nhờ bạn duyệt"), bấm mở.
2. Hà mở phiếu → nút Duyệt / Từ chối → hộp PIN duyệt → kết quả (phiếu "Đã duyệt bởi Hà").
3. Cùng hai bước cho yêu cầu huỷ đơn giao (Đơn › Cần duyệt hoặc Việc › Cần duyệt — đúng chỗ code đang hiện).
4. Chủ quán mở cùng yêu cầu: vẫn thấy + duyệt được (đã có luật).
Nếu chỗ thấy yêu cầu hiện chưa rõ "ai nhờ" / "nhờ đích danh bạn" → ghi Phát hiện + đề xuất, KHÔNG tự đổi giao diện ngoài Phạm vi. Xong: push, dừng.


## Chủ quán chốt ảnh — 26.12.2026 04:45 (THẮNG các mục trên khi lệch)
"F2A: Có hỏi PIN · F2B: Có · F2: Cho gộp".
1. **F2A — duyệt phiếu kho hỏi PIN như duyệt huỷ đơn:** chủ quán gõ PIN chủ quán, quản lý gõ PIN duyệt 6 số. Áp cho **MỌI đường duyệt** phiếu kho (K4): nút Duyệt trên thẻ Việc › Cần duyệt, nút Duyệt trong phiếu ở Kho,
   và mọi cửa máy chủ duyệt phiếu. **Máy chủ là cổng thật**: thiếu / sai PIN → từ chối, phiếu không đổi, kho không trừ. Dùng lại hộp hỏi PIN (`HopDuyet` / `HoiPin`) và hàm kiểm PIN đang có của `/yeu-cau/:id/duyet`; không viết
   cách kiểm PIN thứ hai. Sai nhiều lần → cùng luật khoá thử đang có.
   - KHÔNG hỏi PIN khi: tạo phiếu được tự duyệt theo quyền sẵn có (không phải duyệt hộ ai) · từ chối (giống từ chối xin huỷ đơn hiện nay). Phiếu cũ đang chờ trước nâng cấp vẫn duyệt được, có PIN.
   - Quản lý chưa đặt PIN duyệt → câu báo chỉ rõ chỗ đặt, không phải lỗi trống.
2. **F2B — thẻ ghi rõ "<Tên người gửi> nhờ bạn duyệt"** khi yêu cầu gửi đích danh người đang xem; áp cho phiếu kho VÀ xin huỷ đơn giao. Chủ quán xem yêu cầu gửi cho người khác → "<Tên> nhờ <Người được chọn> duyệt".
   Tên là tên hiển thị của tài khoản, không phải tên đăng nhập; tài khoản không có tên hiển thị thì dùng tên đăng nhập.
3. Ngoài hai điểm này không đổi gì khác. Chủ quán đã cho gộp — **không cần chốt ảnh lần nữa**; vẫn chụp lại các ảnh bị đổi (thẻ, hộp PIN ở phiếu kho) vào `viec/QUYEN-THEM-2/anh/`.
- Chat đã ghép main 446a6a5c6: bước nâng cấp **106_chon_duyet_phieu** (sửa "104" ở hồ sơ của việc). Chạy lại trên bản ghép: QUYENTHEM2 72 ca · QUYENTHEM1 147/0 · KHOAKH1 99/0 · HOPDONG_KH 226/0.
- Thêm ca thử + đột biến cho từng đường duyệt (bỏ kiểm PIN ở mỗi cửa → phải BẮT); ca K5: tự duyệt theo quyền không bị hỏi PIN.
- Làm tới hết: soát độc lập, soát bảo mật, `--day-du`, cổng; push; DỪNG. Model: **Opus**.

## Chat POS bàn 53 ghi rõ Phạm vi — 26.12.2026 (cổng A6)
Ba file bản mẫu `DAC_TA.md`, `ban_mau_pos.html`, `thu/thu_hd.js` được ghi ĐÚNG TÊN trong Phạm vi. Căn cứ: chủ quán cho sửa bản mẫu 24.12 (mục "Chủ quán đã chốt" câu 3) và duyệt
`ke_hoach.md` có nêu tên ba file (24.12 21:09). Chat đã đọc diff ba file: chỉ phần huỷ đơn giao khách chưa tài khoản + chọn người duyệt, đúng phần được phép. Không đổi code.
