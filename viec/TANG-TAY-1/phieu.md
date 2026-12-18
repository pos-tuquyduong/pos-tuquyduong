# TANG-TAY-1 — Tặng điểm / voucher tay cho khách (có quyền thì làm thẳng, không quyền thì xin chủ quán duyệt)

<!-- Chat POS bàn 51 soạn 18.12.2026 14:45. Luật: QUYET_DINH_CHU_QUAN.md / KE_HOACH_TU_CHAY_T4_16122026.md mục 6 (chủ quán 13.12 15:30):
     "Tặng điểm / voucher tay: làm. Quản lý được làm nếu được phân quyền tự quyết (Ai được làm gì); không có quyền → gửi yêu cầu tới chủ quán (Cần duyệt).
     Chủ quán + PIN. Bắt lý do. Mọi lần ghi nhật ký; hiện ở Đối soát; khách thấy 'Quán tặng'."
     Có sẵn để DÙNG LẠI (đọc trước, đừng viết mới): mục Cần duyệt `server/viec/` (LOAI ở tinh.js — thêm một dòng loại; khuôn chinh_vi CAN-DUYET-2 ở
     routes/wallets.js: một hàm kiểm thân + một hàm ghi dùng chung cho làm thẳng và duyệt), quyền `server/utils/danhSachQuyen.js` + database.js, PIN chủ quán
     (TIEN-KHOA-2), mẫu voucher + `phatVoucher` (utils/voucherCode.js, VOUCHER-2), sổ điểm `pos_point_transactions` (loại 'adjust' đang được đọc ở
     hoaDon.js:58, orders.js ~2139, diemThat.js ~136 — K4: rà mọi chỗ đọc type trước khi chọn loại dòng), Đối soát (utils/doiSoat.js phép DC), chống ghi
     trùng `motLan` (ma_gui). Việc ĐIỂM / VOUCHER → **CHỜ DUYỆT KẾ HOẠCH**. Model: **Opus**. Không bắt buộc trước khai trương. -->

**CHỜ DUYỆT KẾ HOẠCH** — máy đọc code, viết `ke_hoach.md`, push, DỪNG.

## Nghiệm thu
1. Màn khách ở quầy (hồ sơ khách) có nút **"Tặng"** → chọn **Điểm** (số nguyên dương) hoặc **Voucher** (chọn một mẫu voucher đang bật) + **lý do bắt buộc**.
   Khách phải có tài khoản (không tặng cho khách lẻ — luật "Không tạo khách ở quầy").
2. Quyền mới trong "Ai được làm gì": **"Tặng điểm / voucher tay"** — chủ quán luôn có; quản lý / nhân viên mặc định KHÔNG (chủ quán bật được cho quản lý).
   - Có quyền: làm thẳng — chủ quán nhập PIN như các việc tiền khác; quản lý có quyền theo luật PIN hiện có của quản lý (kế hoạch nêu rõ, đề xuất một cách).
   - Không có quyền: nút vẫn hiện, bấm → **gửi yêu cầu** vào mục Cần duyệt (loại mới `tang_tay`, chỉ CHỦ QUÁN duyệt — `khoaAiDuyet: 'chu'`); duyệt chạy ĐÚNG hàm ghi
     của đường làm thẳng (một hàm — khuôn CAN-DUYET-2).
3. Ghi trong MỘT giao dịch: dòng sổ điểm (hoặc voucher phát từ mẫu) + nhật ký (ai làm, ai duyệt, lý do, giờ getNow). Chống bấm hai lần (`ma_gui` / motLan).
   Trần chống nhầm tay: số điểm tối đa mỗi lần là hằng số có tên trong Cài đặt (kế hoạch đề xuất số + ai đổi được).
4. **Đối soát** có mục "Quán tặng" (ngày / tuần / tháng): số lần, tổng điểm, số voucher, danh sách người làm / người duyệt / lý do — cùng khuôn mục Điều chỉnh ví.
5. **Khách thấy "Quán tặng"**: lịch sử điểm (`/api/kh`) dòng tặng có nhãn "Quán tặng" + lý do ngắn nếu chủ quán cho hiện (kế hoạch đề xuất: KHÔNG hiện lý do nội bộ, chỉ "Quán tặng");
   voucher tặng nằm trong Kho quà / voucher của khách như voucher thường, nguồn "Quán tặng". Chỉ THÊM trường /api/kh nếu cần → `PHIEN_BAN` tăng + thư App KH.
6. Điểm tặng: hạn dùng theo luật hạn điểm hiện có; KHÔNG tính vào điểm của đơn nào (không bị thu lại khi hoàn / huỷ đơn); bất biến điểm (I8 / sổ điểm) vẫn đạt.

## Ca thử (số tay trong tên ca)
Chủ quán + PIN tặng 50 điểm → sổ +50, nhật ký 1 dòng, Đối soát +50 · quản lý CÓ quyền làm thẳng · quản lý KHÔNG quyền → 403 khi gọi thẳng, yêu cầu tạo được, chỉ chủ quán duyệt
(quản lý duyệt → 403) · thiếu lý do / điểm 0 / âm / lẻ / vượt trần → 400 không ghi gì · tặng voucher từ mẫu tắt → 400 · khách không tồn tại → 404 · bấm hai lần cùng ma_gui → một dòng ·
duyệt hai lần song song → một lần ghi · khách A xem lịch sử điểm không thấy dòng tặng của khách B · hoàn đơn của khách sau khi được tặng → điểm tặng còn nguyên ·
dữ liệu cũ (dòng 'adjust' của đơn) đọc như cũ. Đột biến mỗi vế (BV- bỏ kiểm quyền, bỏ PIN, bỏ lý do, bỏ trần, bỏ chống trùng, VS- cho quản lý duyệt, VS- tính điểm tặng vào đơn).

## Phạm vi
- viec/TANG-TAY-1/**
- server/**
- client/src/pages/**
- client/src/utils/**
- client/src/components/**
- client/dist/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- cong_cu/gia_lap/bat_bien.js
- cong_cu/thu_gia_lap.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
Vừa (~700 dòng gồm bài thử).

## Đổi cấu trúc DB
có thể — bước số trống kế tiếp sau 097 (098). Quyền mới thêm vào bảng quyền theo khuôn danhSachQuyen + database.js.

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không xoá / đổi tên trường /api/kh đang dùng. Không cho quản lý duyệt loại `tang_tay`. Không ghi điểm / voucher ngoài giao dịch.
- Không đụng `ban_mau_pos/` (màn khách ở quầy ngoài bản mẫu thì làm theo khuôn màn hiện có; nếu buộc phải sửa bản mẫu → ghi Câu hỏi, dừng).


## Chat duyệt kế hoạch 1c14070f (18.12.2026 15:10, chat POS bàn 51 — luật chủ quán 13.12 15:30) — LUẬT

Duyệt 3a A (nhật ký = dòng `pos_yeu_cau` loại `tang_tay`, không bảng mới), 3b A (một cửa `POST /viec/yeu-cau`, `tuLam` pin / mat_khau, `ma_gui` bắt buộc), 3c
(`cachLamLoai` một hàm gọi ở cả ba chỗ + `checkPermission('tang_tay')` trước mật khẩu), 3d A, 3e A, 3f, 3g (loại dòng mới `quan_tang`, PHIEN_BAN 62 — trùng số với việc
khác thì chat đánh lại lúc gộp), I8 thêm vế tự thân, `xoaTaiKhoan` tự từ chối yêu cầu `tang_tay` chờ, bước **098**. Ca + đột biến như kế hoạch. Trả lời:

- **Q1 ĐỒNG Ý** trần mặc định 100 điểm / lần, chỉ chủ quán đổi ở Cài đặt › Điểm thưởng; voucher mỗi lần một.
- **Q2 ĐỒNG Ý** nhân viên luôn gửi duyệt (chỉ quản lý được trao quyền làm thẳng — đúng câu chủ quán 13.12).
- **Q3 ĐỒNG Ý** quản lý có quyền gõ lại mật khẩu đăng nhập (cùng luật Chỉnh ví CAN-DUYET-2); chủ quán PIN.
- **Q4 ĐỒNG Ý** khách chỉ thấy "Quán tặng", không lý do (chủ quán 13.12: "khách thấy Quán tặng").
- **Q5 ĐỒNG Ý** giữ nguyên luật hoàn (một ví điểm chung); dòng tặng không bao giờ bị ghi ngược.
- **Q6 ĐỒNG Ý** vẫn cho tặng khi đang tắt tích điểm; hạn theo chế độ hạn đang cài.
- **Q7 ĐỒNG Ý khối riêng "Quán tặng"** ở Đối soát (đủ "hiện ở Đối soát" của chủ quán); không thêm dòng vàng từng lần, không nới H2.
- Thư App KH: máy ghi nội dung vào `trang_thai.md` mục Phát hiện, chat gửi.

Máy chạy tiếp `/lam-viec TANG-TAY-1 tiep`.
