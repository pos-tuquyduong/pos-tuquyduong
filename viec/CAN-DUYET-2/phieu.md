# CAN-DUYET-2 — Đưa 3 việc đang đòi PIN chủ quán vào mục Cần duyệt: chỉnh số dư ví bằng tay · cấp / thu hồi hạng Kim Cương · huỷ gift card

<!-- Phiếu chat POS bàn 49, 08.12.2026 18:10. Chủ quán 15:14 "đồng ý với đề xuất" (rà mọi chỗ PIN chủ quán: 3 việc này vào Cần duyệt; cài đặt / khoá sao lưu / khoá trạm GIỮ chủ quán + PIN);
     17:47 lùi khai trương 10.12 để làm nốt → làm ngay, gộp 09.12 nếu kịp (ngừng gộp 20:00), không kịp gộp ngoài giờ bán.
     VIỆC TIỀN → **CHỜ DUYỆT KẾ HOẠCH**.
     CHAT ĐÃ ĐỌC (main): server/routes/wallets.js:225–246 POST /adjust (checkPermission adjust_balance + kiemPinChuQuan sau kiểm dữ liệu, ngoài giao dịch);
     server/routes/membership.js:103 /cap, :123 /thu-hoi (cap_hang + PIN 113, 131); server/routes/gift-card.js:141–145 POST /:id/huy (chiChuQuan + PIN);
     server/viec/tinh.js:7–11 LOAI { in_gift, phieu_kho } + AI_DUYET ['ql','chu'] + duocDuyet; server/viec/duLieu.js (pos_yeu_cau, in_gift: mỗi thẻ một yêu cầu chờ, duyệt / từ chối, hết hạn);
     server/viec/duong.js:48, 88 (người duyệt xác nhận lại: chủ quán PIN, quản lý mật khẩu). HUY-LIEN-2 (nhánh riêng, chưa gộp) THÊM loại `huy_hoan_ngoai_may` — cùng khuôn. -->

**CHỜ DUYỆT KẾ HOẠCH** — máy đọc code, viết `viec/CAN-DUYET-2/ke_hoach.md` (lời thường, câu hỏi có đề xuất), DỪNG. Nếu HUY-LIEN-2 đã gộp lúc làm → ghép main trước.

## Nghiệm thu
- C1 Ba loại MỚI trong `LOAI` (`server/viec/tinh.js`), dùng MÁY CÓ SẴN của Cần duyệt (không dựng hệ duyệt mới):
  - `chinh_vi` "Chỉnh số dư ví bằng tay" — mặc định `ai_duyet: 'chu'`, đổi được sang "Quản lý hoặc chủ quán".
  - `kim_cuong` "Cấp / thu hồi hạng Kim Cương" — **KHOÁ `ai_duyet: 'chu'`** (CLAUDE.md §5.6: Kim Cương chỉ chủ quán cấp) — màn Cài đặt việc không cho đổi; máy chủ từ chối đổi.
  - `huy_gift` "Huỷ gift card" — mặc định `ai_duyet: 'chu'`, đổi được.
- C2 Người KHÔNG tự làm được (không phải chủ quán; quản lý khi cài "Chỉ chủ quán") bấm đúng nút cũ → hộp nhập đủ dữ liệu như hôm nay (số tiền / lý do / hạng / thẻ) + nút "Gửi chủ quán duyệt"
  → một `pos_yeu_cau` (mỗi đối tượng tối đa MỘT yêu cầu đang chờ — cùng khuôn in_gift). Chủ quán (hoặc người được duyệt) bấm Duyệt (xác nhận lại như in_gift) → máy chủ chạy ĐÚNG hàm của
  route cũ (gom về hàm chung, mỗi CHỖ GỌI là chỗ vá — K4; không chép công thức), ghi người xin + người duyệt; kiểm lại dữ liệu LÚC DUYỆT (số dư đã đổi, khách đã có / mất hạng, thẻ đã dùng
  → từ chối duyệt kèm lý do). Duyệt hai lần / hai người cùng duyệt → chỉ MỘT lần ghi (điều kiện trong câu ghi + `changes`).
- C3 Chủ quán ở quầy vẫn làm thẳng bằng PIN như hôm nay (không đổi). Quản lý khi cài "Quản lý hoặc chủ quán" làm thẳng bằng mật khẩu như Cần duyệt (kế hoạch xác nhận).
- C4 Bài thử ĐỎ trên gốc (phần tĩnh đỏ trên gốc — cổng GitHub không Chromium): mỗi loại: nhân viên / quản lý xin → duyệt → ghi đúng một lần; từ chối → không đổi gì; quản lý duyệt khi "Chỉ chủ quán"
  → 403; Kim Cương không đổi được sang ql; gửi thẳng route cũ không quyền → như cũ (403 / PIN). Đột biến VS- / BV- từng vế + đối chứng; ca K5 đường hợp lệ. `npm test`, build, `--day-du`,
  `/ra-soat`, `/soat-bao-mat`, `cong.js chay` ĐẠT.
- C5 Thử tay (chủ quán): đăng nhập quản lý → chỉnh ví khách thử +10.000đ → "Gửi chủ quán duyệt" → chủ quán mở Việc › Cần duyệt trên điện thoại → Duyệt → ví +10.000đ, một dòng.

## KHÔNG làm
- Không đổi cài đặt / khoá sao lưu / khoá trạm (giữ chủ quán + PIN). Không đổi luật tiền của từng việc. Không đổi in_gift / phieu_kho / huy_hoan_ngoai_may.

## Phạm vi
- viec/CAN-DUYET-2/**
- server/viec/**
- server/routes/wallets.js
- server/routes/membership.js
- server/routes/gift-card.js
- server/utils/**
- server/nang_cap/07*_*.js
- server/nang_cap/chay.js
- client/src/pages/Viec/**
- client/src/components/ViecNoi.jsx
- client/src/components/**
- client/src/pages/Customers.jsx
- client/src/pages/KhachHang/**
- client/src/pages/CaiDat/**
- client/src/utils/api.js
- client/dist/**
- cong_cu/thu_*.js
- cong_cu/gia_lap/**
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~300 dòng code + ~500 dòng thử.

## Đổi cấu trúc DB
có thể (chỉ THÊM; số bước kế tiếp lúc gộp).

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không tự gửi lại lệnh ghi tiền (K7).

## Chủ quán trả lời kế hoạch (10.12.2026 16:10, trang duyệt 09.12 qua chat POS bàn 50) — ĐỒNG Ý TẤT CẢ ĐỀ XUẤT
- **Câu 1 — Ai được bấm "Gửi chủ quán duyệt"?:** ĐỒNG Ý đề xuất: Mọi nhân viên đã đăng nhập (riêng ví: người xem được ví khách). Người bạn đã cấp quyền vẫn làm thẳng bằng PIN như hôm nay.
- **Câu 2 — Số dư ví đổi giữa lúc xin và lúc duyệt:** ĐỒNG Ý đề xuất: Máy báo "Số dư lúc xin 50.000đ, nay 20.000đ — xin lại"; bạn bấm Từ chối.
- **Câu 3 — Yêu cầu tự hết hạn sau bao lâu?:** ĐỒNG Ý đề xuất: 4 giờ (240 phút), đổi được 5–240 phút ở Cài đặt việc. In lại gift card vẫn 30 phút.
- **Câu 4 — Báo "để biết" khi quản lý đã duyệt thay bạn:** ĐỒNG Ý đề xuất: Bật cho chỉnh ví và huỷ gift card. Kim Cương chỉ bạn duyệt nên không cần.
- **Câu 5 — Lúc duyệt mà dữ liệu đã đổi:** ĐỒNG Ý đề xuất: Yêu cầu vẫn chờ, máy báo lý do, bạn bấm Từ chối.
- **Câu 6 — Sổ ví / sổ thẻ ghi tên ai?:** ĐỒNG Ý đề xuất: Người duyệt, kèm ghi chú "xin: <tên nhân viên>". Hộp Cần duyệt giữ cả hai tên.
- **Câu 7 — Tên việc và tiếng báo:** ĐỒNG Ý đề xuất: Tên "Cấp / thu hồi hạng chỉ cấp (Kim Cương)"; một tiếng chung "Cần duyệt: ví, hạng, huỷ gift card".
- **Câu 8 — Quản lý được bạn cho duyệt thay:** ĐỒNG Ý đề xuất: Quản lý gõ mật khẩu đăng nhập của mình là xong, không cần PIN của bạn; hộp Cần duyệt vẫn ghi ai duyệt, lúc nào.
- **Câu 9 — Khách tự xoá tài khoản khi còn yêu cầu đang chờ:** ĐỒNG Ý đề xuất: Máy tự ghi "Từ chối — khách đã xoá tài khoản".
- Hạn gộp: cổng ĐẠT trước 18:00 11.12 (khai trương 12.12); không kịp thì dừng ở phần đã xong và báo, chat quyết gộp hay để sau.
