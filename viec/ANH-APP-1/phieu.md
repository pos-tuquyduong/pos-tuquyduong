# ANH-APP-1 — Ảnh & thông tin quán từ POS tự sang App KH ("thêm ở POS là App tự có") + ảnh 3 ô cố định ở màn Bán hàng (gộp ANH-O-1)

<!-- Phiếu do chat POS bàn 48 soạn 07.12.2026 18:25 (main 7842b1fe, hợp đồng v41). Máy: Claude Code · OPUS. Không tiền, thêm trường công khai /api/kh → chạy thẳng.
     Nguồn: thư App KH `claude/YEU_CAU_APPKH_GUI_POS_07122026d.md` (ANH-O-1, 17:40) + `claude/YEU_CAU_APPKH_GUI_POS_07122026e.md` (ANH-APP-1, bản 18:05).
     CHỦ QUÁN CHỐT (17:39, 17:54) — NGUYÊN TẮC cho việc này và mọi việc sau: "thêm / sửa / ẩn nhóm, món, ảnh, hạng, gói nạp, quà ở POS → App tự thấy, KHÔNG cần App sửa
     code, KHÔNG cần bản hợp đồng mới". Danh sách là DỮ LIỆU (không mã cứng), đường ảnh có PHIÊN BẢN.
     Code chat đã đọc (main 7842b1fe):
     - server/utils/anhThe.js (ANH-THE-1, bảng pos_anh_the bước 071): LOAI nap / gift / hang / nhom (dòng 17–22), duongAnh có phiên bản, đọc công khai, ghi CHỈ chủ quán,
       kemAnh không đọc du_lieu. Ảnh ≤ GIOI_HAN_ANH (utils/anhMon.js), không vào Excel sao lưu (routes/backup.js:195).
     - server/routes/kh/index.js: GET /hang :134 (không anh) · /gio-hoat-dong :168 · /menu :179 (data + topping_toi_da_phan + nhu_cau_ds) · /goi-nap :203 (ma, ten, tra, vao)
       · /qua :370 (SAU xacThucKhach — có token; utils/doiQua.js dsQua, bảng pos_reward_catalog :75).
     - Màn Bán hàng client/src/pages/BanHang/BanHangMoi.jsx:433 ô nhóm vẽ AnhTab theo anhNhom (Tất cả = LayoutGrid); :436 ô "Nạp tiền", :438 ô "Thẻ thành viên" chỉ chữ.
       App KH báo ô Topping không vẽ ảnh dù nhóm `topping` có ảnh (co_dinh) — máy đọc code tìm nguyên nhân thật (K1).
     - Cài đặt POS có store_name / store_address / store_phone (pos_settings, in trên bill); CHƯA có zalo / email của quán (chỉ có cờ zalo_* cho tin nhắn).
     - Hợp đồng: THONG-TIN-MON-1 (đang làm, chưa gộp) giữ **v42** → việc này **v43**. Hai việc cùng sửa /menu → gộp tuần tự, chat ghép main. -->

**Không chờ duyệt** — làm hết. DỪNG HỎI nếu phải xoá / đổi tên trường cũ của `/api/kh`.

## Nghiệm thu
- A1 **Ô Topping ở màn Bán hàng** vẽ ảnh nhóm `topping` như mọi nhóm (sửa đúng nguyên nhân, ghi file:dòng). Không ảnh → giữ như cũ.
- A2 **Ảnh 3 ô cố định** Tất cả · Nạp tiền · Thẻ thành viên: thêm loại vào CÙNG bộ luật `utils/anhThe.js` (vd loại `o`, mã có tên `tat_ca` / `nap` / `the` — hằng số MỘT chỗ;
  nếu bảng cần mã số thì ánh xạ cố định có tên), cùng giới hạn, cùng quyền (chỉ chủ quán), đọc công khai có phiên bản. Chỗ gắn ảnh: Cài đặt — đặt cạnh nơi hợp lý nhất
  (đề xuất: tab **Gói nạp tiền** cho ô Nạp tiền, tab **Hạng thành viên** cho ô Thẻ thành viên, Kho › Thiết lập › Món & công thức (khu nhóm) cho ô Tất cả) — dùng lại
  `OAnhThe`. Màn Bán hàng vẽ ảnh lên 3 ô (không ảnh → chữ / biểu tượng cũ). Nếu cần bảng mới → bước nâng cấp **074** (chỉ THÊM); không cần thì không tạo.
- A3 **Ảnh quà đổi điểm:** thêm loại `qua` (pos_reward_catalog.id) vào `utils/anhThe.js`, ô ảnh ở màn quản lý quà (Cài đặt › Kho quà — grep đúng file), xoá quà → xoá ảnh CÙNG
  giao dịch như nhóm.
- A4 **`/api/kh` (hợp đồng v43, chỉ THÊM trường, ảnh công khai không token):**
  `GET /menu` thêm `nhom_ds[] { ma, ten, anh, thu_tu }` (mọi nhóm đang có món bán, kể cả `topping`; theo bảng pos_nhom_mon, không danh sách mã cứng) và
  `o_co_dinh { tat_ca, nap, the }` (đường ảnh hoặc null); `GET /hang` mỗi hạng thêm `anh`; `GET /goi-nap` mỗi gói thêm `anh`; `GET /qua` mỗi quà thêm `anh`.
  Thông tin quán: thêm `GET /quan` (không token, chung trần lượt / IP với /menu) trả `{ ten, dia_chi, dien_thoai, zalo: null, email: null }` từ store_name / store_address /
  store_phone (trống → null) — KHÔNG thêm ô zalo / email mới trong việc này (ghi Phát hiện). Mọi `anh` lấy qua `kemAnh` (một câu, không đọc du_lieu; kho ảnh hỏng → null,
  danh sách vẫn trả). PHIEN_BAN 43, "Ghi chú v43" ghi rõ NGUYÊN TẮC chủ quán ở đầu phiếu (để chat sau giữ), khối máy đọc (`tra`), nhật ký; `cong_cu/thu_HOPDONG_KH.js` khớp.
- A5 Bài thử ĐỎ trên gốc (`cong_cu/thu_ANHAPP1.js` + sửa các bài khoá đúng danh sách trường theo LUAT §6 mục 7): mỗi trường `anh` null khi chưa có / đúng đường có phiên bản khi có;
  đổi ảnh → phiên bản đổi, đường cũ 404; nhóm mới thêm ở POS → tự có trong `nhom_ds` (không sửa code); nhóm ẩn / hết món → không ra; ghi ảnh ô cố định / quà không phải chủ quán
  → 403; ảnh quá cỡ → 413; xoá quà → ảnh hết; `/quan` không token đọc được, trường trống → null; màn Bán hàng vẽ ảnh 4 ô (Topping + 3 ô cố định) và giữ biểu tượng cũ khi
  không ảnh (khoá nhánh vẽ, đột biến "luôn null"). Đột biến VS + BV mỗi chỗ. `npm test`, `--day-du`, `/ra-soat`, `cong.js chay` ĐẠT. Build dist.
- A6 Viết sẵn thư trả App KH `viec/ANH-APP-1/TRA_LOI_APPKH.md`: v43, các trường mới, `/quan`, và **chữ chỉ đường chính xác** từng chỗ sửa ảnh trên màn POS (để App ghi 🔒 ở /admin).
- A7 1–3 thao tác chủ quán thử tay trên điện thoại.

## KHÔNG làm
- Không đổi giá / tiền / luật đổi quà. Không đổi trường cũ. Không sửa App KH. Không thêm Zalo / email quán (để việc sau nếu chủ quán muốn).

## Phạm vi
- viec/ANH-APP-1/**
- server/utils/anhThe.js
- server/utils/doiQua.js
- server/routes/kh/index.js
- server/routes/*.js
- server/index.js
- server/nang_cap/074_*.js
- server/nang_cap/chay.js
- HOP_DONG_API_KH.md
- client/src/pages/BanHang/**
- client/src/pages/CaiDat/**
- client/src/pages/Kho/**
- client/src/pages/Settings.jsx
- client/src/utils/api.js
- client/dist/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~220 dòng code + ~300 dòng thử.

## Đổi cấu trúc DB
có thể (bước 074, chỉ THÊM) — ưu tiên dùng lại pos_anh_the

## Thư viện mới
không

## Soát bảo mật
có — cửa công khai mới `/quan` + đường ảnh công khai; ghi ảnh chỉ chủ quán.

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không sửa LUAT_XAY_APP.md, LICH_KHAI_TRUONG.md, QUYET_DINH_CHU_QUAN.md, app_kh/.
