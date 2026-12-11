# NHAN-MON-1 — Nhãn món (Mới · Hot · Bán chạy · Đặc biệt): tích ở trang món, hiện ở quầy, App và web

<!-- Phiếu chat POS bàn 50, 10.12.2026 16:00. Chủ quán đề nghị 15:27, chốt 15:53: bộ 4 nhãn ban đầu Mới · Hot · Bán chạy · Đặc biệt, THÊM / BỚT / SỬA
     được; mỗi món tối đa 2 nhãn; hiện ở TẤT CẢ (màn Bán hàng ở quầy, App, web); làm luôn nếu không đụng gì (chỉ thêm, không đổi tiền / đơn / in).
     Quyết định này THAY dòng sổ quyết định 30.10 "Bán chạy nhất chủ quán tự chọn ở App KH — POS không đếm ly": nay chủ quán tích ở POS (vẫn
     không đếm ly — nhãn là tích tay). Chat ghi vào QUYET_DINH_CHU_QUAN.md ở lần ghi sổ kế tiếp.
     Việc THƯỜNG (không tiền) → chạy thẳng, không chờ duyệt. Hạn: cổng ĐẠT trước 18:00 11.12 thì chat gộp; trễ hơn → để sau khai trương.
     Khuôn có sẵn để CHÉP (dùng lại, không viết mới): NHU-CAU-1 — bảng pos_nhu_cau + server/utils/nhuCau.js + Cài đặt › App khách hàng › Nhu cầu
     (client/src/pages/CaiDat/NhuCau.jsx) + cột pos_products.nhu_cau + ô tích trong FormThongTinMon (client/src/components/ThongTinMon.jsx). -->

## Mục tiêu
Chủ quán gắn nhãn nổi bật cho món (vd "Hot", "Bán chạy") bằng ô tích ở trang món; nhãn hiện ngay thành chip nhỏ cạnh tên món ở màn Bán hàng
của quầy, và App KH / web đọc được qua `GET /api/kh/menu` để vẽ. Làm trước khai trương 12.12 để menu ngày đầu có nhãn.

## Nghiệm thu
- **A · Danh sách nhãn là DỮ LIỆU** (không viết cứng): bước nâng cấp `server/nang_cap/077_nhan_mon.js` (số kế tiếp sau 076 — trùng thì chat
  đánh lại lúc gộp) tạo bảng `pos_nhan_mon` (id, ten ≤ 20 ký tự, mau, thu_tu, hien, ma_he_thong) + gieo 4 dòng theo thứ tự: **Mới** (ma_he_thong `moi`)
  · **Hot** · **Bán chạy** · **Đặc biệt**, màu trong bộ màu hiện có (đỏ / vàng / kem — không màu đen); thêm cột `pos_products.nhan` (chuỗi JSON mảng id,
  món cũ NULL = không nhãn). Chỉ THÊM, tự sao lưu bảng trước ALTER như các bước trước. Chạy hai lần không đổi gì (vân tay).
- **B · Cài đặt › App khách hàng › Nhãn món** (màn mới, chép khuôn NhuCau.jsx phần danh sách — KHÔNG cần bảng tick): thêm nhãn · sửa tên · chọn màu
  (vài màu cố định có tên) · ↑ ↓ thứ tự · Ẩn/Hiện · Xoá (hỏi trong màn, nói số món đang gắn sẽ bị gỡ, gợi ý Ẩn). Chỉ chủ quán ghi (cùng cách kiểm quyền
  của đường ghi nhu cầu). Tiêu đề màn nói rõ nơi hiện: "Nhãn món (hiện ở màn Bán hàng, App và web)".
- **C · Tích ở trang món:** khối "Mô tả hiển thị trên web" (FormThongTinMon) thêm hàng ô tích "Nhãn món" cạnh nhu cầu; lưu chung nút Lưu, đi CÙNG đường
  `PUT /products/thong-tin` (quyền `sua_mon_gia`) — không mở đường ghi thứ hai. Tích nhãn thứ 3 → màn không cho tích + một dòng nhắc "Tối đa 2 nhãn";
  máy chủ cũng chặn: > 2 nhãn → 400 `QUA_NHIEU_NHAN`, id nhãn không có / đã xoá → 400 `NHAN_SAI`, sai một món thì không ghi món nào (như nhu cầu).
  Hằng số tối đa 2 đặt một chỗ có tên (vd `TOI_DA_NHAN_MON`).
- **D · Một hàm quyết nhãn của món** (`server/utils/nhanMon.js`, dùng cho CẢ quầy lẫn App): trả `[{ id, ten, mau }]` theo thứ tự của danh sách, chỉ nhãn
  đang Hiện, tối đa 2. Nhãn "Mới" (ma_he_thong `moi`): món tạo trong N ngày (hàm `laMoi` sẵn có, Cài đặt `so_ngay_mon_moi`) TỰ có nhãn Mới dù không tích,
  nếu món chưa đủ 2 nhãn tích; tích tay thì giữ Mới mãi tới khi bỏ tích. Nhãn Mới bị Ẩn / Xoá → không tự thêm. `so_ngay_mon_moi` = 0 → không tự thêm.
- **E · Màn Bán hàng ở quầy:** chip nhỏ cạnh tên món (tối đa 2, màu theo nhãn) ở mọi màn chọn món đang dùng (`client/src/pages/BanHang/` — grep chỗ
  vẽ tên món, kể cả màn cũ nếu còn mở được). Chạm chip = chạm món (không mở gì riêng). Không đổi bố cục, cỡ ô, thứ tự món. Vừa khít điện thoại,
  máy tính bảng, máy tính — tên dài thì chip xuống dòng hoặc thu gọn, không đè giá.
  **Bản mẫu trước (CLAUDE.md §9):** sửa `ban_mau_pos/ban_mau_pos.html` thêm chip trên vài món giả + `ban_mau_pos/DAC_TA.md` một đoạn; `bash ban_mau_pos/chay_thu.sh`
  ĐẠT, số phép không giảm (thêm ≥ 1 phép chip). Chủ quán đã đồng ý đổi bản mẫu cho chip (10.12 15:53 "tất cả").
- **F · App / web:** `GET /api/kh/menu` mỗi món thêm `nhan[] { ten, mau }` (từ hàm D; không id nội bộ cũng được — máy chọn, ghi hợp đồng). Giữ nguyên
  trường `moi` cũ (App cũ chạy nguyên). Hợp đồng `HOP_DONG_API_KH.md`: tăng `PHIEN_BAN` (số TẠM — chat đánh lại lúc gộp; main lúc mở phiếu là v47),
  dòng bảng `GET /menu`, khối máy đọc, "Ghi chú v…" (nhãn đã theo thứ tự, tối đa 2, Mới tự động), nhật ký. `cong_cu/thu_HOPDONG_KH.js` thêm ca, xanh.
- **G · Bài thử** (đỏ trên gốc): gieo 4 nhãn đúng thứ tự · bước 077 chạy 2 lần không đổi · lưu 0 / 1 / 2 nhãn → nhận; 3 nhãn → `QUA_NHIEU_NHAN` và
  KHÔNG món nào trong lượt được ghi · id lạ → `NHAN_SAI` · nhân viên không quyền ghi Cài đặt nhãn → 403 · hàm D: món mới chưa tích → [Mới]; món mới
  đã tích Hot + Bán chạy → đúng 2 nhãn tích (không thêm Mới); món cũ tích Mới → có Mới; nhãn Ẩn → không ra; xoá nhãn → gỡ khỏi món, không lỗi ·
  `/api/kh/menu` có `nhan` cho món có nhãn, `[]` cho món không nhãn, `moi` cũ không đổi (ca đối chứng). Bài thử cũ khoá ĐÚNG danh sách trường món của
  `/menu` → sửa đúng dòng danh sách (LUAT_XAY_APP §6.7). Đột biến (VS-/BV-): bỏ chặn > 2 · bỏ lọc nhãn Ẩn · Mới tự động bỏ điều kiện "chưa đủ 2" ·
  bỏ `nhan` khỏi monKhach. `npm test`, build client + `--day-du`, `cong.js chay` ĐẠT.
- **K5 (không chặn oan):** món không nhãn, món cũ NULL, lưu thông tin món KHÔNG gửi trường nhãn (màn cũ / App cũ) → vẫn lưu được như trước, nhãn giữ nguyên.
- **H · Thao tác cho chủ quán thử tay** (ghi trong báo cáo, nói rõ chỗ bấm): Kho › món bất kỳ › khối "Mô tả hiển thị trên web" › tích Hot › Lưu →
  mở Bán hàng thấy chip Hot cạnh tên món; Cài đặt › App khách hàng › Nhãn món › đổi tên "Hot" thành "Hot 🔥" › Lưu → chip đổi theo.

## KHÔNG làm
- Không đếm ly / tự tính "bán chạy" (nhãn là tích tay). Không đổi giá, đơn, in bill, tem ly. Không sửa App KH (chat gửi thư App KH vẽ `nhan[]`).
- Không thêm bảng tick hàng loạt kiểu NHU-CAU-BANG-1 (để sau nếu chủ quán cần).

## Phạm vi
- viec/NHAN-MON-1/**
- server/nang_cap/077_nhan_mon.js
- server/nang_cap/085_nhan_mon.js
- server/utils/nhanMon.js
- server/utils/thongTinMon.js
- server/utils/nhuCau.js
- server/routes/products.js
- server/routes/settings.js
- server/routes/kh/index.js
- server/database.js
- client/src/components/ThongTinMon.jsx
- client/src/utils/thongTinMon.js
- client/src/utils/api.js
- client/src/pages/CaiDat/NhanMon.jsx
- client/src/pages/CaiDat/AppKhachHang.jsx
- client/src/pages/Settings.jsx
- client/src/pages/BanHang/**
- client/src/pages/Kho/ThongTinKhach.jsx
- client/dist/**
- ban_mau_pos/ban_mau_pos.html
- ban_mau_pos/DAC_TA.md
- ban_mau_pos/thu/**
- ban_mau_pos/thu/thu_nhan.js
- kiem_tra_truoc_khi_giao.js
- ban_mau_pos/chay_thu.sh
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- cong_cu/gia_lap/**
- server/routes/backup.js

## Ngân sách
~220 dòng code + ~250 dòng thử.
**Phương án đơn giản nhất đã xét:** lưu danh sách nhãn trong một khoá pos_settings (JSON) thay vì bảng — gọn hơn chút nhưng xoá / đổi tên nhãn phải tự
dò mọi món; chép khuôn bảng pos_nhu_cau đã chạy thật thì ít lỗi hơn. Máy được chọn cách khoá pos_settings nếu thấy gọn hơn mà vẫn đạt A–G, ghi lý do.

## Đổi cấu trúc DB
có — THÊM bảng `pos_nhan_mon` + cột `pos_products.nhan` (bước 077). Không xoá, không đổi tên.

## Thư viện mới
không

## Soát bảo mật
không — chỉ thêm trường hiển thị vào cửa đọc `/api/kh/menu` có sẵn (danh sách trắng, không id nội bộ bắt buộc); ghi dùng lại quyền có sẵn
(`sua_mon_gia`, chủ quán cho Cài đặt) và có ca 403. Không tiền, không dữ liệu khách.

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không sửa server/routes/orders.js, server/utils/giaHang.js, đường in (tram_in/, client/src/pages/TramIn/).

## Chat trả lời câu hỏi Phạm vi (11.12.2026 11:45, chat POS bàn 50)
- **(a)** — thêm `server/routes/backup.js` vào Phạm vi; đúng một dòng `{ name: 'pos_nhan_mon', label: 'Nhãn món', key: 'id' }` cạnh `pos_nhu_cau` + ca thử. Giữ bảng `pos_nhan_mon`.
- Phát hiện màn khách / xem trước App không có chip: KHÔNG làm trong việc này (chủ quán chỉ nêu quầy, App, web) — chat báo chủ quán.
- Lịch mới: khai trương T2 14.12, hết gộp tính năng 20:00 T7 12.12. Bước nâng cấp: main đã có 077 → dùng **078** (chat đánh lại nếu trùng lúc gộp).

## Chat bổ sung (11.12.2026 14:20, chat POS bàn 50 — thư App KH `claude/YEU_CAU_APPKH_GUI_POS_11122026b.md` mục 2)
Việc thêm NHỎ, làm ngay trong việc này (chủ quán đã chốt dùng nhãn POS cho tab Trang chủ / nhóm Menu của App):
- `GET /api/kh/menu`: mỗi nhãn trong `nhan[]` thêm `ma` CỐ ĐỊNH: `"ban_chay"` · `"moi"` · `"hot"` · `"dac_biet"` cho 4 nhãn gieo sẵn (gieo `ma_he_thong` cho
  CẢ 4 nhãn, không chỉ "Mới"); nhãn chủ quán tự thêm → `ma: null`. Đổi tên hiển thị KHÔNG đổi `ma`. `ma` không sửa được ở màn Cài đặt.
- MỌI món trong `/menu` có trường `nhan` (mảng, `[]` khi không gắn) — App coi có trường này là POS đã có nhãn.
- Hợp đồng: `nhan[] { ma, ten, mau }` + câu trên. Bài thử: ca `ma` đúng 4 nhãn gieo · đổi tên "Hot" → "Đang hot" vẫn `ma: "hot"` · nhãn tự thêm `ma: null` ·
  món không nhãn `nhan: []`. Bước nâng cấp: nếu bước nhãn chưa lên main thì sửa trong CHÍNH bước đó (chưa chạy production); kho thử đã chạy → thêm câu
  UPDATE an toàn (chỉ THÊM). Cổng ĐẠT lại rồi dừng.

<!-- Chat POS bàn 50 trả lời 11.12 16:45: Q3 = thêm `ban_mau_pos/thu/thu_nhan.js` (đúng tên) vào Phạm vi → chép bài, DAC_TA §7 = 240, chay_thu.sh 240/0.
     Q4 = thêm `kiem_tra_truoc_khi_giao.js` → CHỈ THÊM đúng một dòng chayBaiThat('cong_cu/thu_NHANMON1.js'), không đổi gì khác (CLAUDE.md §6).
     Q5 = (a) (chủ quán / chat): lúc gộp chat đánh 077 → số kế tiếp và xoá tay dòng sổ kho thử nếu báo. -->
