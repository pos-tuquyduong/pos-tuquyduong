# VIEC-DUYET-1 — Mục "✅ Việc": hộp Cần duyệt (xin in lại gift card từ xa) · giao việc · ai duyệt + âm thanh theo loại

<!-- Phiếu do chat POS bàn 47 soạn 06.12.2026 12:00 (main 03362bc). Máy: Claude Code · OPUS. Đụng gift card (mã đầy đủ ra giấy) + phân quyền → CHỜ DUYỆT KẾ HOẠCH.
     Chủ quán DUYỆT trang mẫu https://claude.ai/artifact/1XBnDNVqQf5N2Ga5qRCHpq: tab ①–⑤ (05.12), tab ⑥ câu 1 (chỗ đặt "Việc"), tab ⑦ "Ý 1 + 2" (06.12 11:27 "đồng ý").
     Tab ⑦ THẮNG tab ⑤ ở một chỗ: tab ⑤ ghi "không có công tắc trao quyền in lại cho quản lý" → nay CÓ: Cài đặt việc chọn theo loại "Quản lý hoặc chủ quán" / "Chỉ chủ quán".
     Q-S2 gốc (QUA-TANG-1): in lại gift card ghi một dòng lịch sử khách "khách yêu cầu in lại". GIFT-IN-LAI-1 (việc nhỏ cũ) GỘP vào đây.
     CHAT ĐÃ ĐỌC (main 03362bc): server/routes/gift-card.js:106 POST /in (in lần đầu thẻ mình bán không PIN; in lại / thẻ người khác / App bán: CHỈ owner + pin — :114;
     luật ở giftCard.ghiLanIn, trả mã đầy đủ cho tờ in); server/kho/viec.js (KHO-GON-1: việc hôm nay mẫu cố định + phát sinh, giao theo vai trò / ca, Xong, mở lại chỉ chủ quán)
     + routes kho/duong.js:431-441; phiếu kho 'cho_duyet' (kho/duLieu.js:156,176,249 người tạo không tự duyệt, :267 DH cần chủ quán); vai trò owner / manager / staff
     (middleware/auth.js:104-138); âm thanh AM-THANH-1 (GET /am-thanh, server/utils/amThanh.js, DonAppNoi.jsx Web Audio); thông báo góc phải: TB-XEP-1 (chạy song song,
     thêm hàm `baoGoc({ loai: 'viec' | 'duyet', … })`). Bước nâng cấp đã dùng: 064 (main), 065 KHO-DON-VI-2, 066 XOA-MON-1 → việc này dùng **067**. -->

**Chờ duyệt kế hoạch** — làm bước 1–3 (đọc, kế hoạch, agent soát kế hoạch), commit, push, DỪNG. Chat POS duyệt rồi mới viết bài thử / code.
Bước 4 trở đi bắt đầu từ main ĐÃ có TB-XEP-1 (chat ghép main vào nhánh lúc duyệt); TB-XEP-1 chưa gộp thì gọi thông báo qua `thongBaoKho.js` hiện có + ghi Phát hiện.

## Nghiệm thu
- A-CQ (chủ quán DUYỆT 07.12.2026 09:05 "Đồng ý đề xuất mới nhất", xem ảnh thật dt_3 / dt_4): khi Cài đặt việc › Phiếu kho › Ai duyệt = **Chỉ chủ quán**,
  phiếu kho do QUẢN LÝ tạo (PS phát sinh + DH đặt hàng trong hạn mức — server/kho/duong.js chỗ "tự duyệt lúc tạo") KHÔNG tự duyệt nữa mà nằm "Cần duyệt" chờ chủ quán,
  như phiếu nhân viên. "Quản lý hoặc chủ quán" → giữ như hôm nay. Chủ quán tạo → vẫn tự duyệt. MỘT vị từ với hộp duyệt (viec/tinh.js duocDuyet — K4). Ca thử đỏ trên gốc:
  quản lý tạo PS khi "Chỉ chủ quán" → trạng thái chờ; K5: quản lý tạo khi "Quản lý hoặc chủ quán" → tự duyệt; chủ quán tạo → tự duyệt; đột biến từng vế.
- A1 **Mục "✅ Việc"** ở thanh trái máy tính (giữa "Đơn" và "Khách hàng", số vàng = việc chờ mình); điện thoại: ngăn "Thêm" có "✅ Việc & duyệt" (số vàng ở nút Thêm).
  Chủ quán / quản lý thấy 3 tab **Cần duyệt · Việc hôm nay · Việc đã giao**; nhân viên chỉ thấy "Việc của tôi". "Việc hôm nay" của Kho (KHO-GON-1) DỜI ra đây
  (Kho vẫn mở được bằng link cũ — không gãy), không viết lại phần đã chạy.
- A2 **Hộp Cần duyệt** = MỘT chỗ gom mọi yêu cầu xin quyết: hôm nay gồm **In lại / in thẻ người khác bán (gift card)** và **Phiếu kho chờ duyệt** (đọc từ phiếu kho có sẵn,
  nút "Mở phiếu" / "Duyệt" đi đúng đường duyệt phiếu kho hiện có — không chép luật). Mỗi thẻ: loại, ai xin, lúc nào, lý do, chờ bao lâu; "Đã xử lý hôm nay" bên dưới.
  Loại mới sau này thêm vào cùng hộp (một bảng yêu cầu chung, một hàm duyệt chung), không làm màn mới.
- A3 **Xin in lại gift card** (tab ①②): nhân viên bấm "Xin in lại" (thẻ đã in ≥ 1 lần) hoặc "Xin in" (thẻ người khác / App bán) ở hồ sơ khách + chỗ in thẻ của đơn → chọn lý do
  (Khách yêu cầu in lại (mất phiếu) · Máy in lỗi, phiếu không ra · Khác: ghi ngắn) → yêu cầu vào hộp. Người duyệt bấm **Duyệt (PIN)** từ BẤT KỲ máy đang đăng nhập →
  **trạm in ở quầy tự in** tờ "IN LẠI · LẦN n" (luật 4 bản mẫu) — mã đầy đủ CHỈ đi vào lệnh in của trạm, KHÔNG trả về máy người duyệt / người xin.
  Trạm in tắt / không sống → yêu cầu đã duyệt chờ ở hàng in (luật 5: lệnh in không mất), quầy thấy "Đã duyệt · chờ máy in"; plan nêu đường in dự phòng nếu không có trạm.
  Từ chối: chọn / gõ lý do. **Chủ quán đứng ở quầy** vẫn bấm thẳng "In lại (PIN)" như hôm nay (gift-card.js:114) — không bắt qua hộp.
  Luật: một thẻ một yêu cầu đang chờ (bấm 2 lần không thành 2 — chặn trong câu ghi); chờ quá **30 phút** tự hết hạn (số phút ở Cài đặt việc); thẻ đã nhập / đã huỷ → không xin được
  (409 như ghiLanIn); in lần đầu thẻ mình vừa bán: nhân viên tự in như cũ.
- A4 **Ai duyệt + âm thanh theo loại** (tab ⑦ Ý 1 + 2) — Quản lý › **Cài đặt việc** (CHỈ chủ quán sửa, PIN): mỗi loại một dòng: Ai duyệt (**Quản lý hoặc chủ quán** /
  **Chỉ chủ quán**) + Âm thanh (**Chuông / Nhẹ / Gấp (3 tiếng) / Tắt**, nút ▶ nghe thử) + ô tick "Quản lý duyệt xong thì chủ quán vẫn nhận thông báo để biết" +
  "Im lặng ngoài giờ mở cửa (chỉ hiện số đỏ)". Mặc định: In lại gift card → Quản lý hoặc chủ quán (Chuông); Phiếu kho → như luật phiếu kho hiện nay (DH cần chủ quán giữ);
  Việc được giao → (không duyệt, Nhẹ); Đơn App mới → (không duyệt, Chuông — đọc / ghi CÙNG cài đặt AM-THANH-1, không cài đặt thứ hai).
  Loại trong mẫu CHƯA có đường xin trong POS (xin đổi ca / nghỉ, hàng hỏng theo mức tiền ≤ / > 200.000đ, hoàn tiền / huỷ đơn đã thu qua hộp) → KHÔNG dựng mới trong việc này:
  kế hoạch liệt kê loại nào có thật, loại nào ghi Phát hiện. Ngưỡng tiền nếu có = số trong Cài đặt, không viết cứng.
  **Máy chủ kiểm quyền duyệt MỖI lần** theo cài đặt của loại (quản lý bấm loại "Chỉ chủ quán" → 403, kể cả gọi thẳng route). Người xin không tự duyệt yêu cầu của mình.
  **Ai bấm trước thắng:** duyệt / từ chối là câu ghi có điều kiện `trang_thai = 'cho'` + kiểm `changes`; người sau thấy "Hà đã duyệt lúc …" (409 `DA_XU_LY`), không in hai lần.
  Quản lý duyệt + ô "để biết" bật → chủ quán nhận thẻ "ℹ Hà đã duyệt …" (không tiếng gấp, không nút).
- A5 **Lịch sử** (tab ③): mỗi yêu cầu (duyệt / từ chối / hết hạn) thành một dòng ở Lịch sử giao dịch của khách: "In lại phiếu gift card ••••4821 · lần n · lý do · NV xin · <ai> duyệt"
  — KHÔNG đụng sổ ví / tiền. Thẻ của khách lẻ (không tài khoản) → sổ in của thẻ, xem ở Đối soát › Gift card.
- A6 **Giao việc** (tab ④ — mở rộng việc hôm nay có sẵn, không viết hệ việc thứ hai): giao cho **một người cụ thể** hoặc như cũ (vai trò / ca / mọi nhân viên); **hạn ngày** +
  giờ; lặp: không / mỗi ngày / mỗi tuần; tick "bắt ghi một dòng báo lại khi xong"; người làm bấm Xong (+ dòng báo); người giao bấm **Đạt** hoặc **Làm lại** (kèm lời nhắn,
  việc quay về người làm); quá hạn chưa xong tô cam ở cả hai bên. Việc mới / bị trả làm lại → thẻ "✅ Việc mới" (TB-XEP-1) + âm thanh của loại.
- A7 **Thông báo khi POS đang mở:** có yêu cầu mới cho mình → số trên mục Việc tăng + thẻ "🟠 Cần duyệt …" đứng tới khi bấm + âm thanh của loại (máy nào đang mở POS
  với tài khoản có quyền duyệt). Hỏi theo nhịp (Render không websocket — như huy hiệu phiếu kho / đơn App), KHÔNG thông báo đẩy khi POS đóng (THONG-BAO-POS-1 sau).
- A8 **Bảo mật:** mọi route đã đăng nhập + kiểm quyền theo loại ở máy chủ; PIN qua `kiemPinChuQuan` / PIN quản lý (plan nêu quản lý duyệt bằng PIN gì — có PIN riêng chưa;
  chưa có thì hỏi trong `## Câu hỏi cho chat`); giới hạn lần sai PIN dùng chung chỗ hiện có; mã gift đầy đủ không lộ qua danh sách / thông báo / nhật ký (chỉ ••••4 cuối).
- A9 Bài thử ĐỎ trên gốc (`cong_cu/thu_VIECDUYET1.js`, kho SQLite tạm, nạp THẬT `server/`): xin → chờ → duyệt bởi quản lý (loại cho phép) → lệnh in trạm có "IN LẠI · LẦN n";
  quản lý duyệt loại "Chỉ chủ quán" → 403; nhân viên duyệt → 403; tự duyệt yêu cầu mình → 403; hai người cùng duyệt → một 200 + một 409, MỘT lệnh in; xin 2 lần → 1 yêu cầu;
  quá 30 phút (ca 29:59 / 30:01) → hết hạn, duyệt → 409; thẻ đã nhập → không xin được; phản hồi duyệt KHÔNG chứa mã đầy đủ; dòng lịch sử khách đúng, sổ ví không đổi;
  chủ quán ở quầy in thẳng (PIN) vẫn chạy (K5); phiếu kho duyệt từ hộp đi đúng luật cũ (người tạo không tự duyệt, DH cần chủ quán); giao việc cho một người → người khác không thấy
  "giao riêng"; Làm lại → việc về người làm; việc nhân viên đang có (KHO-GON-1) vẫn chạy (K5). Đột biến VS- + BV- mỗi chỗ vá, có đối chứng.
  `npm test`, `--day-du`, `/ra-soat`, `/soat-bao-mat`, `cong.js chay` ĐẠT. Bước nâng cấp `server/nang_cap/067_*.js` chỉ THÊM.
- A10 Thử tay (chủ quán, hai máy): máy quầy bấm "Xin in lại" một gift card → điện thoại chủ quán / quản lý nghe tiếng + thấy thẻ Cần duyệt → Duyệt (PIN) → trạm in quầy ra tờ "IN LẠI";
  giao một việc cho một nhân viên → nhân viên báo xong → bấm Đạt.

## KHÔNG làm
- Không thông báo đẩy khi POS đóng, không chụp ảnh khi báo xong, không dựng loại xin duyệt mới ngoài gift card (xem A4), không đổi đường tiền, không đổi hợp đồng `/api/kh`.
- Không sửa bộ xếp thông báo (TB-XEP-1) ngoài việc GỌI hàm của nó; không sửa màn Đơn / menu dòng "Đơn" (DON-GOP-1) ngoài việc THÊM mục "Việc".

## Phạm vi
- client/src/pages/TramIn/VeTrang.jsx
- viec/VIEC-DUYET-1/**
- server/nang_cap/067_*.js
- server/viec/**
- server/kho/viec.js
- server/kho/duong.js
- server/kho/duLieu.js
- server/routes/gift-card.js
- server/utils/giftCard.js
- server/utils/hangDoiIn.js
- server/utils/amThanh.js
- server/routes/am-thanh.js
- server/routes/customers-v2.js
- server/utils/docKhach.js
- server/routes/backup.js
- server/database.js
- server/index.js
- client/src/pages/Viec/**
- client/src/pages/Kho/**
- client/src/pages/QuanLy/**
- client/src/pages/CaiDat/**
- client/src/components/**
- client/src/App.jsx
- client/src/utils/**
- client/src/index.css
- client/dist/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
Kế hoạch tự ước lượng; vượt ~700 dòng code thì tách đợt (A1–A5 trước, A6 sau) và nói rõ trong kế hoạch.

## Đổi cấu trúc DB
có — `server/nang_cap/067_*.js` (bảng yêu cầu duyệt + cột giao việc), chỉ THÊM, tự sao lưu bảng cũ trước bước đụng nó.

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. KHÔNG trả mã gift card đầy đủ ra ngoài lệnh in. KHÔNG sửa `thongBaoKho.js` / `ThongBao.jsx` / `Orders.jsx` / `DonApp.jsx`.
