# GIAO-VIEC-1 (đợt 1) — kế hoạch ngắn

Việc thường (không tiền) → chạy thẳng, không chờ duyệt. Đọc trong lượt này: `server/viec/{duong,tinh,duLieu}.js`, `server/kho/viec.js` (sinhViec dòng 32–33,
xongViec 80–89, moLai 92–98), `server/nang_cap/033_viec_kho.js`, `067_viec_duyet.js`, `chay.js` (themCot 25–31), `server/utils/anhThe.js` + `anhMon.js`,
`server/routes/backup.js` (171–172 kho_viec_mau / kho_viec đã sao lưu; 196 BANG_KHONG_XUAT_EXCEL), `client/src/pages/Viec/*`, `Kho/ViecHomNay.jsx`,
`Kho/anh.js` (thuNhoAnh + ANH_MON), `components/ViecNoi.jsx`, `Layout.jsx` (103, 250, 266).

## 1. Dữ liệu — mở rộng hai bảng Kho, thêm MỘT bảng ảnh (bước `075_giao_viec.js`, chỉ THÊM, cột qua themCot → tự sao lưu bảng)

| Bảng | Thêm | Lý do |
|---|---|---|
| `kho_viec_mau` (mẫu lặp) | `nguoi_giao, nguoi_nhan, thu_lap, can_anh, can_kiem, ai_xem, ghi_chu` | Q6: việc lặp lại GỘP với mẫu Kho — một chỗ sửa. `thu_lap` = '2,4,6' (2–7 = T2–T7, 8 = CN, cùng `gioHoatDong.thuCua`); NULL = hằng ngày |
| `kho_viec` (bản theo ngày) | `nguoi_giao, nguoi_nhan, can_anh, can_kiem, ai_xem, ghi_chu, han_luc, co_anh, kiem_tt, nguoi_kiem, kiem_luc, ly_do_lam_lai` | bản việc giao = một dòng kho_viec (`nguoi_giao` ≠ NULL phân biệt với việc Kho); `han_luc` giờ đầy đủ (hạn qua ngày) |
| `kho_anh_viec` (MỚI) | `viec_id PK, kieu, du_lieu (base64), co, luc` | ảnh tách bảng: dòng việc nhẹ, dọn ảnh 30 ngày = một câu DELETE; `kho_viec.co_anh` giữ dấu "đã có ảnh" |

- Giao một người: `giao = 'nv'` + `nguoi_nhan` (CHECK của kho_viec_mau đóng 5 giá trị — không đổi CHECK). Ca: `sang` / `toi` / `tat_ca` (nhóm giao Kho có sẵn).
- Cần kiểm lại: trạng thái nằm NGAY trên dòng việc (`kiem_tt` cho → dat | lam_lai) thay vì pos_yeu_cau — pos_yeu_cau bắt `het_han NOT NULL` + khoá theo thẻ
  gift, hộp / tóm tắt viết riêng cho in_gift; dòng việc là một nguồn. Hộp **Cần duyệt** (`duLieu.hop`) đọc thêm `viec_kiem`, `tomTat` thêm `kiem_ids` (khuôn VIEC-DUYET-1).
- Sinh bản lặp (sửa theo code thật, vòng 4): `kho/viec.js sinhViec` vẫn MỘT câu nhưng chỉ lấy mẫu Kho (`nguoi_giao IS NULL`) — mẫu Kho giữ NGUYÊN luật cũ (ngày đã sinh thì mẫu thêm giữa ngày áp từ mai — KHOGON1 A3c), mẫu giao sinh
  riêng ở `server/viec/giaoViec.js sinh` bằng `INSERT OR IGNORE` theo `ux_kho_viec_ngay_mau` (mở hai lần không thành hai) + lọc `thu_lap`. Tạo việc lặp → sinh luôn bản hôm nay (nếu đúng thứ).
- Dọn (khi có người mở POS, không cron): ảnh `luc <= bây giờ − 30 ngày` (so bằng: 29 giữ / 30 xoá); dòng việc giao `ngay < hôm nay − 12 tháng`. Hằng số
  có tên `GIU_ANH_NGAY`, `GIU_DONG_THANG` ở `server/viec/tinh.js`, hiện (chỉ đọc) ở Cài đặt việc. Chạy trong GET danh sách + tóm tắt (tóm tắt: một lần / ngày / máy chủ).
- Sao lưu: kho_viec_mau, kho_viec, pos_viec_cai_dat ĐÃ có trong `BACKUP_TABLES` (cột mới tự theo vì xuất `SELECT *`); `kho_anh_viec` vào `BANG_KHONG_XUAT_EXCEL`
  (Đề xuất B: không sao lưu ảnh việc — như ảnh thẻ).
- Nhắc trước hạn N phút: loại MỚI `giao_viec` trong `pos_viec_cai_dat` (`tinh.LOAI`): `het_han_phut` = số phút nhắc (mặc định 15), `im_ngoai_gio` = im ngoài giờ
  (mặc định bật), tiếng = `viec_moi` có sẵn. Lưu qua `PUT /viec/cai-dat` — CHỈ chủ quán + PIN (không qua PUT /settings mà quản lý ghi được — lý do bảng riêng ở 067).

## 2. Máy chủ — `server/viec/giaoViec.js` (đọc / ghi giao việc) + phép thuần ở `tinh.js` + route ở `duong.js`

| Route | Ai | Việc |
|---|---|---|
| `GET /viec/giao/nguoi` | chủ + QL | danh sách người nhận (username, tên, vai trò) — không cần quyền manage_users |
| `POST /viec/giao` | chủ + QL (nhân viên 403) | tạo việc (+ mẫu nếu lặp). Hạn gửi DẠNG (`mot_gio` / `truoc` HH:mm / `cuoi_ca` / `ngay` + ngày) — máy chủ tự tính theo getNow |
| `GET /viec/giao` | mọi người | sinh bản lặp hôm nay + dọn + danh sách ĐÃ LỌC quyền xem ở máy chủ, cờ `qua_han` / `nhac` |
| `POST /viec/giao/:id/xong` | người làm | thân = byte ảnh (tuỳ chọn). Cần ảnh mà không ảnh → 400 CAN_ANH; tên + giờ do máy chủ ghi; một giao dịch (ảnh + xong); câu ghi `xong_luc IS NULL` |
| `GET /viec/giao/:id/anh` | ai xem được việc | ảnh (data URL) — xem không được → 403 |
| `POST /viec/giao/:id/kiem` | người giao / chủ quán, ≠ người làm | `{ dat: true }` → Đạt · `{ dat: false, ly_do }` → Làm lại (mở lại việc, xoá ảnh cũ, ghi lý do) |
| `GET /viec/tom-tat` (sửa) | mọi người | thêm `nhac` (sắp hạn / quá hạn của tôi · quá hạn việc tôi giao / chủ quán), `kiem_ids`, cờ ngoài giờ `im.giao_viec` |

Quyền xem (MỘT vị từ `tinh.xemDuoc`): chủ quán · người giao · người làm · `ai_xem = 'ql'` + quản lý · `ai_xem = 'tat_ca'`. Người làm (`tinh.laNguoiLam`):
`nguoi_nhan` = tôi; `tat_ca`; `sang`/`toi` → nhân viên (đã chọn ca thì đúng ca). Đường song song phải chặn (K4): `POST /kho/viec/:id/xong` và `/mo-lai` của
Kho với dòng `nguoi_giao` → 409 (bỏ qua cổng ảnh / kiểm); `homNay` của Kho bỏ dòng giao (đã có tab riêng); danh sách Kho chỉ hiện việc Kho như cũ.
Quá hạn: `bây giờ > han_luc` (đúng mốc chưa quá — cùng quy ước `quaGio` Kho). Sắp hạn: `han_luc − N phút <= bây giờ <= han_luc`.
"Cuối ca" = giờ đóng cửa hôm nay theo Giờ hoạt động (`gioHoatDong.dangMo(...).hom_nay.dong` — giờ đóng thật, có thể qua nửa đêm); chưa cài lịch → 23:59. **Mặc định của máy — chủ quán đổi thì chat sửa phiếu.**

## 3. Màn quầy

- `Viec/index.jsx`: tab **Việc** (đầu tiên) cho mọi vai trò; nhân viên chỉ thấy "Việc của tôi" = `GiaoViec.jsx` (việc giao cho tôi) + `ViecHomNay` (việc Kho) bên dưới.
- `Viec/GiaoViec.jsx` (mới): lọc Tất cả / Tôi giao / theo người / theo ca (lọc trên danh sách máy chủ ĐÃ lọc quyền); nhóm QUÁ HẠN · ĐANG CHỜ LÀM · XONG HÔM NAY;
  nhãn ai xem / cần ảnh / hạn; ô vuông báo xong (cần ảnh → `<input type=file accept=image/* capture>` → `Kho/anh.js thuNhoAnh` cạnh 1000, ≤ 200 KB); nút (+) tròn
  góc dưới phải CHỈ chủ + QL → tờ giao một màn (G1).
- `HopDuyet.jsx`: thêm thẻ "Việc cần kiểm lại" — xem ảnh · Đạt · Làm lại (lý do).
- `ViecNoi.jsx`: nhắc gắn NGƯỜI (`nhacCua(trangThai, nguoi)` — đổi người → thẻ cũ không vẽ); tiếng chỉ khi `coTieng(mayChung, im)`; ngoài giờ không ghi "đã thấy" → mở cửa kêu một lần (gom lại).
  Cờ "Máy dùng chung ở quầy" (localStorage) bật / tắt ở Cài đặt việc. Số trên mục Việc = số cần duyệt + số thẻ nhắc.
- `CaiDatViec.jsx`: ô "Nhắc trước hạn (phút)", công tắc máy dùng chung, dòng chỉ đọc giữ ảnh 30 ngày / dòng 12 tháng.

## 4. Phương án

| Phần | A (chọn) | B | Vì sao A |
|---|---|---|---|
| Dữ liệu | mở rộng kho_viec / kho_viec_mau + 1 bảng ảnh | bảng `pos_giao_viec` + `pos_giao_viec_mau` riêng | phiếu G5 + Q6 "gộp mẫu Kho"; dùng lại sinh + sao lưu; ~40 dòng ít hơn |
| Cần kiểm lại | cột trên dòng việc | dòng pos_yeu_cau loại mới | pos_yeu_cau gắn chặt in_gift (het_han, khoá thẻ, sổ in) — B ≈ +60 dòng sửa hop/tomTat |
| Ảnh | thân POST xong = byte ảnh (một giao dịch) | PUT ảnh rồi POST xong | A không có ảnh mồ côi / xong thiếu ảnh khi mạng đứt giữa hai lệnh |
| Đọc ảnh | GET có xác thực trả data URL | đường công khai mang băm (như ảnh thẻ) | ảnh việc là dữ liệu theo người — phải kiểm quyền xem |

Ước lượng: máy chủ ~260 dòng (giaoViec 150, tinh 45, duong 35, nâng cấp 30) · quầy ~260 dòng (GiaoViec 190, ViecNoi 30, HopDuyet 25, CaiDat 15) ≈ 520 (> 450 vì
có tờ giao + lọc + nhóm trong một màn; không tách nhỏ hơn được mà vẫn đủ G1–G4). Bài thử `cong_cu/thu_GIAOVIEC1.js` ~400 dòng.

## 5. Ca thử (`cong_cu/thu_GIAOVIEC1.js`, khuôn thu_VIECDUYET1: libsql thật trên kho tạm) ↔ Nghiệm thu

| Mục | Ca |
|---|---|
| G1 | QL tạo → 200; chủ tạo → 200; **nhân viên POST /viec/giao → 403**; hạn `mot_gio` = getNow + 60' (máy chủ tính); `truoc` sai dạng → 400; Lặp theo thứ lưu mẫu; quầy: (+) chỉ hiện cho chủ / QL (`hienNutThem`) |
| G2 | ba mức xem: việc "Riêng người làm" giao B → **A không có trong danh sách + GET ảnh 403**; QL thấy "+ Quản lý", không thấy "Riêng" (không phải người giao); "Cả quán" → A thấy; chủ quán thấy hết; nhóm QUÁ HẠN / CHỜ / XONG (`nhomViec`) |
| G3 | cần ảnh: xong không ảnh → 400 CAN_ANH, có ảnh → 200, `nguoi_xong` = người đăng nhập, `xong_luc` = giờ máy chủ (thân gửi `xong_luc` giả bị bỏ); người không phải người làm → 403; kiểm lại: xong → `kiem_tt = cho`, vào hộp Cần duyệt; người làm tự kiểm → 403; Làm lại không lý do → 400; Làm lại → mở lại + lý do; Đạt → dat; hai người cùng bấm xong → một lần ghi; việc Kho hôm nay vẫn trả ở "Việc của tôi" |
| G4 | `trangThaiNhac` ca ngay trước / đúng / ngay sau mốc hạn và mốc N phút; `nhacPhut` mặc định 15 + khoá cài đặt; tom-tat trả nhắc cho người làm, quá hạn cho người giao + chủ, KHÔNG cho người khác; `coTieng(mayChung, im)` 4 ca; `nhacCua` đổi người → rỗng |
| G5 | lặp: GET danh sách hai lần → một bản / ngày; thứ không khớp → không sinh; dọn ảnh 29 ngày giữ / 30 ngày xoá (giữ dòng + co_anh); dòng 12 tháng; sao lưu: kho_viec trong BACKUP_TABLES, kho_anh_viec trong BANG_KHONG_XUAT_EXCEL |
| K5 (không chặn oan) | việc Kho cũ: `POST /kho/viec/:id/xong` việc thường vẫn 200; mẫu Kho thêm giữa ngày vẫn áp từ mai (bài KHOGON1 chạy lại xanh); việc không cần ảnh / không kiểm: xong là xong; hộp Cần duyệt gift vẫn chạy (VIECDUYET1 xanh) |
| K4 song song | `POST /kho/viec/:id/xong` dòng giao cần ảnh → 409 (không lách cổng ảnh); `/kho/viec/:id/mo-lai` dòng giao → 409; Kho homNay không trả dòng giao |

Đột biến `viec/GIAO-VIEC-1/dot_bien.py` (VS- + BV- mỗi vế): bỏ checkRole tạo, nới xemDuoc (manager luôn thấy), bỏ cổng ảnh, bỏ `xong_luc IS NULL`, kiểm lại tự duyệt, quá hạn `>=`,
dọn ảnh `<` thay `<=`, bỏ lọc thu_lap, bỏ chặn đường Kho, coTieng bỏ cờ máy chung, nhacCua bỏ so người.

## 6. Soát kế hoạch (agent chỉ đọc) — đã sửa theo
- Nhắc phút: chuyển từ pos_settings sang loại `giao_viec` của Cài đặt việc (chỉ chủ quán + PIN) — mục 1.
- Đường song song sót: `/kho/viec-mau` (GET / PUT / DELETE / lên / xuống — `kho/viec.js dsMau, suaMau, xoaMau, doiThuTu`) và màn CaiDatKho liệt kê mọi mẫu →
  quản lý đọc được tên mẫu "Riêng người làm". Sửa: bốn hàm chỉ đụng mẫu `nguoi_giao IS NULL`; mẫu giao sửa / ngừng ở mục Việc (`DELETE /viec/giao/:id/lap` —
  người giao / chủ quán). Ca: QL gọi GET /kho/viec-mau không thấy mẫu giao; PUT / DELETE mẫu giao qua Kho → 404.
- sinhViec: bản lặp giao sinh trước không được chặn việc Kho của ngày (guard thêm `nguoi_giao IS NULL`) — ca riêng (sinh giao trước rồi mở Kho → việc Kho vẫn có).
- Sao lưu: agent cho rằng BANG_KHONG_XUAT_EXCEL không ai dùng — SAI: `cong_cu/thu_SAOLUU2.js` D2c đọc nó (bảng mới phải ở một trong hai danh sách). Thêm
  `kho_anh_viec` vào đó + sửa ĐÚNG dòng danh sách của 5 bài so bằng (thu_NHUCAU1, thu_KHOGON2, thu_ANHTHE1, thu_ANHAPP1, thu_ANHMON1 — LUAT §6.7, vẫn so BẰNG).
- Khôi phục sao lưu cũ đè `co_anh` mà không có ảnh → GET ảnh trả 404 "ảnh đã xoá" (an toàn, không tiền) — ghi Phát hiện.
- Ca thêm: hạn cuoi_ca / ngay, ai_xem mặc định 'ql', giao sang / toi / tat_ca, im.giao_viec ngoài giờ, mốc 12 tháng ngay trước / sau, chạy lại bước nâng cấp không đổi,
  kho_anh_viec KHÔNG trong BACKUP_TABLES; lọc màn (locViec) Tôi giao / người / ca; đột biến INSERT OR IGNORE → INSERT.
