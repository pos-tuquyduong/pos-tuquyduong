# HOAN-TIEN-2b — Màn quầy hoàn tiền: nút Hoàn ở đơn, chọn cách, chọn người duyệt, in phiếu chi, ảnh biên lai

<!-- Chat POS bàn 51 soạn 18.12.2026 08:40. Phần màn hình của HOAN-TIEN-2 (2a máy chủ đã gộp PR #244, hợp đồng v60).
     Luật chủ quán: QUYET_DINH_CHU_QUAN.md mục SO-QUYET-DINH-9 dòng 17.12 03:38–07:56 (Hoàn tiền) + phiếu viec/HOAN-TIEN-2/phieu.md (mọi mục duyệt, C1–C5).
     Máy chủ đã có đủ đường: GET /api/pos/hoan/don/:id · POST /api/pos/hoan (ma_gui, nguoi_duyet; chủ quán + pin → làm thẳng) · POST /:id/in (phiếu chi) ·
     POST|GET /:id/anh (ảnh biên lai) · duyệt / từ chối qua /api/pos/viec/yeu-cau/:id/duyet (loại 'hoan_tien'). Đọc server/hoan/duong.js, duLieu.js.
     Việc GIAO DIỆN gọi đường tiền đã khoá → **CHỜ DUYỆT KẾ HOẠCH** (đụng bản mẫu đã chốt). Model: **Opus**. Gộp trước 21.12. -->

**CHỜ DUYỆT KẾ HOẠCH** — máy đọc code, viết `ke_hoach.md`, push, DỪNG.

## Nghiệm thu
1. **Nút "Hoàn tiền"** ở chi tiết đơn (màn 📦 Đơn, `Orders.jsx`), chỉ hiện với đơn còn hoàn được (máy chủ trả số còn hoàn > 0). Đơn sàn: không hiện (sàn giữ tiền).
2. **Hộp hoàn:** số tiền (≤ số còn hoàn máy chủ trả; gõ "25.000" hiểu là 25.000đ), lý do; **3 cách**: Tiền mặt · Chuyển khoản (ô số tài khoản khách bắt buộc) · Vào tài khoản (chỉ hiện khi
   khách có tài khoản). Phần khách trả bằng ví chỉ về ví — máy chủ quyết, màn hiện đúng lời máy chủ trả.
3. **Ai bấm:** chủ quán → nhập PIN, làm thẳng. Quản lý / nhân viên → chọn người duyệt trong danh sách máy chủ trả (người có quyền "Duyệt hoàn tiền"), gửi → thành yêu cầu ở Việc › Cần duyệt.
   `ma_gui` một lần mỗi lần mở hộp; khoá nút khi đang gửi.
4. **Duyệt ở Việc › Cần duyệt:** thẻ yêu cầu hoàn hiện số tiền, cách, mã đơn, lý do; số tài khoản CHỈ hiện cho người duyệt được chọn + chủ quán (máy chủ đã chặn — màn không tự hiện thêm).
   Sửa máy chủ cho phép (ghi ở 2a — Phát hiện): đường duyệt chung trả `hoan` (id khoản vừa tạo) để màn in phiếu chi ngay sau duyệt, không phải đọc lại.
5. **In phiếu chi** (khoản tiền mặt): sau khi làm thẳng / duyệt → nút "In phiếu chi" (khách ký); đi hàng đợi in như mọi tờ; in lại có "IN LẠI · LẦN n" (luật in 4).
6. **Ảnh biên lai** (khoản chuyển khoản): nút "Gắn ảnh biên lai" (chụp / chọn ảnh, tự thu nhỏ như ảnh phiếu kho) cho người được phép; xem ảnh chỉ người được phép (máy chủ 403 → màn báo rõ).
7. **Đơn đã hoàn:** chi tiết đơn liệt kê các khoản đã hoàn (giờ, cách, số tiền, người duyệt) — đọc từ `GET /hoan/don/:id`.
8. **Đối soát / Báo cáo:** màn hiện dòng "Hoàn trả" và "Doanh thu thuần" theo ngày hoàn nếu máy chủ đã trả mà màn chưa vẽ (kế hoạch kiểm, chỉ vẽ — không tính lại).
9. **Bản mẫu** `ban_mau_pos/`: thêm nút + hộp hoàn + tờ phiếu chi theo đúng các mục trên (chủ quán đã duyệt luật 17.12); `chay_thu.sh` số phép chỉ tăng, 0 hỏng.

## Ca thử (số tay)
Đơn 85.000 trả TM: hoàn 25.000 TM chủ quán + PIN → khoản ghi, két trừ, phiếu chi in, nút còn hoàn 60.000; nhân viên chọn quản lý A → thẻ chỉ A + chủ quán thấy; quản lý B không thấy số TK;
khách không tài khoản → không có "Vào tài khoản"; gõ 85.001 → máy chủ từ chối, màn hiện lời; bấm 2 lần → một khoản; đơn sàn → không nút; ảnh biên lai: nhân viên khác mở → 403 hiện lời.
Bài thử màn gọi thật hàm thuần (utils) + vẽ thật thành phần (khuôn HopLamLai / thu_LAMLAI1 A4b), đột biến "luôn hiện Vào tài khoản", "bỏ khoá khi đang gửi", "hiện số TK cho mọi người".

## Phạm vi
- viec/HOAN-TIEN-2b/**
- client/src/pages/Orders.jsx
- client/src/pages/Reports.jsx
- client/src/pages/Orders/**
- client/src/pages/Viec/**
- client/src/components/**
- client/src/utils/**
- client/dist/**
- server/viec/duLieu.js
- server/hoan/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js
- ban_mau_pos/ban_mau_pos.html
- ban_mau_pos/DAC_TA.md
- ban_mau_pos/thu/thu_hoantien.js

## Ngân sách
Vừa (~700 dòng gồm bài thử). Vượt 1.000 → dừng, đề xuất chia.

## Đổi cấu trúc DB
không.

## Thư viện mới
không

## Soát bảo mật
có (màn hiện số tài khoản / ảnh biên lai)

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Màn KHÔNG tính tiền / trần hoàn — chỉ hiện số máy chủ trả. Không đổi /api/kh. Không đổi luật máy chủ của 2a ngoài việc trả `hoan` ở đường duyệt chung.
- Bước nâng cấp: không cần (nếu cần: 096).

## Chat duyệt kế hoạch f4f1af1e (18.12.2026 08:35, chat POS bàn 51) — LUẬT
Duyệt phương án A mọi phần + mọi sửa ở §9 (mục 9 thắng). Trả lời:
- **Q1:** thêm `client/src/pages/Reports.jsx` vào Phạm vi (đã thêm trên) — thẻ "Hoàn trả" + "Doanh thu thuần" + danh sách khoản hoàn trong ngày (luật Q13 2a, cách B).
- **Q2: C** — máy chủ thêm cờ `duoc_anh` cho mỗi khoản ở `GET /hoan/don/:id` bằng CHÍNH vị từ `duocAnh` (chỉ đọc, ~2 dòng `server/hoan/duLieu.js`); màn chỉ hiện nút
  "Gắn ảnh" / "Xem ảnh" khi `duoc_anh`. Đây là ngoại lệ thứ hai được phép ở máy chủ 2a (cùng với trả `hoan` ở duyệt chung). Ca thử + đột biến.
- Phiếu chi in trình duyệt 80 mm theo Q6 của 2a (đã chốt) — câu "đi hàng đợi in" của nghiệm thu 5 bỏ.
- Phát hiện ghi ở §9 cuối: để việc sau, không sửa trong phiếu này. Code bắt đầu ngay; gộp trước 21.12.
