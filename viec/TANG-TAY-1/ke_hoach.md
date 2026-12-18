# TANG-TAY-1 — kế hoạch (CHỜ DUYỆT)

Tặng điểm / voucher bằng tay cho khách có tài khoản. Có quyền → làm thẳng; không quyền → gửi chủ quán duyệt (mục Cần duyệt).
Mọi khẳng định dưới đây kèm file:dòng đọc trong phiên này (18.12.2026, HEAD `35219a3`).

## 0. Tóm tắt lời thường (cho chủ quán)

- Hồ sơ khách ở quầy có thêm nút **"Tặng"**: chọn **Điểm** (gõ số) hoặc **Voucher** (chọn mẫu đang bật), gõ **lý do** (bắt buộc).
- **Chủ quán**: gõ PIN là xong. **Quản lý được bạn bật quyền "Tặng điểm / voucher tay"**: gõ lại mật khẩu đăng nhập là xong (đúng luật quản lý
  đang dùng cho "Chỉnh ví"). **Người khác** (quản lý chưa bật, nhân viên): bấm là **gửi bạn duyệt** — chỉ bạn duyệt được.
- Mỗi lần tặng ghi nhật ký (ai làm, ai duyệt, lý do, giờ) ngay trong mục Cần duyệt; **Đối soát** có khối "Quán tặng" theo ngày / tuần / tháng.
- Khách thấy dòng **"Quán tặng"** trong lịch sử điểm (không thấy lý do nội bộ); voucher tặng nằm trong ví voucher như voucher thường.
- Điểm tặng **không gắn đơn nào** → huỷ / hoàn đơn không đụng tới dòng tặng.
- Bạn cần xác nhận **7 đề xuất ở mục 7** (trần điểm, nhân viên, khi tắt tích điểm…). Không có gì thì máy làm theo đề xuất.

## 1. Code đã đọc — dùng lại gì (không viết mới)

| Cần | Có sẵn | Đọc ở |
|---|---|---|
| Loại yêu cầu duyệt | `LOAI` (thêm 1 dòng), `khoaAiDuyet: 'chu'` (khuôn `kim_cuong`) | `server/viec/tinh.js:8-25`, `gopCaiDat` dòng 37 |
| Làm thẳng / xin / duyệt — MỘT hàm ghi | `xinViec` (tuLam ghi dòng `duyet` + `lamViec` cùng giao dịch), `duyet` → `lamViec`, `chot` (câu chốt có điều kiện — hai người cùng duyệt chỉ một lần ghi) | `server/viec/duLieu.js:167-232`, `267-291` |
| Kiểm thân trước mật khẩu | `kiemThan` | `server/viec/duLieu.js:130-134` |
| Cách làm của người đăng nhập | `tinh.cachLam` ('pin' · 'mat_khau' · 'xin'); trả cho màn qua `tomTat.cach_lam` | `tinh.js:72`, `duLieu.js:432` |
| Xác nhận người làm | `xacNhanNguoiDuyet`: chủ quán → PIN chủ quán; người khác → mật khẩu đăng nhập (bộ đếm sai có sẵn) | `server/utils/xacNhanDuyet.js:8-11` |
| Chống bấm hai lần | `motLan` + `daGhi` (`ma_gui` bắt buộc ở đường làm thẳng) | `server/viec/duong.js:63-92`, `server/utils/chongTrung.js` |
| Một khách một yêu cầu chờ | chỉ mục duy nhất từng phần theo `(loai, khach_sdt)` — 078 chỉ phủ `chinh_vi, kim_cuong` → **cần bước 098** | `server/nang_cap/078_yeu_cau_du_lieu.js:9` |
| Quyền mới | thêm 1 dòng `QUYEN` (mặc định QL 0 · NV 0); không dòng CSDL = cấm, chủ quán luôn qua; lưu "Ai được làm gì" là upsert → **không cần gieo** | `server/utils/danhSachQuyen.js:14`, `middleware/auth.js:100-104`, `routes/users.js:264-280` |
| Phát voucher từ mẫu | `phatVoucher(tx, mau, sdt, nguon, { nguon_id, ghi_chu, nguoi })` — một mã riêng, dùng 1 lần | `server/utils/voucherCode.js` (phatVoucher) |
| Danh sách mẫu ở quầy | `GET /rewards/mau` — mọi nhân viên đã đăng nhập | `server/routes/rewards.js:31-37` |
| Hạn điểm | `hanDiemMaBill(loy, now)` — CÙNG luật hạn điểm bán ('quarter' → đầu quý năm sau, khác → không hạn) | `server/routes/signup-codes.js:298-304` (xuất ở 552) |
| Khách có tài khoản | `pos_customers` theo `phone` + `coTaiKhoan` (không phải khoá ẩn danh `XOA-`); mã lỗi `KHACH_KHONG_TON_TAI` đã dùng | `utils/helpers.js:243`, `utils/pinKhach.js:42` |
| Đối soát | `tongHop` — câu thứ 7 (`vc`) gom nhiều ô "cùng câu (H2 khoá số câu)"; màn `components/DoiSoat.jsx:249-260` | `server/utils/doiSoat.js:200-252`, `cong_cu/thu_DOISOAT1.js:723-741` |
| Khách xem điểm / voucher | `GET /api/kh/diem` (`history[] {id,type,points,order_id,expires_at,reason,created_at}`), `GET /api/kh/voucher` (`nguon`, `mo_ta`) | `server/routes/kh/index.js:451-463`, `utils/diemKhach.js`, `HOP_DONG_API_KH.md:48,52,699-700` |

## 2. Rà K4 — mọi chỗ đọc `pos_point_transactions.type` (chọn loại dòng)

`grep -rn "pos_point_transactions" server` + `grep "'earn'\|'adjust'\|'redeem'\|'expire'"` (server, client/src, bat_bien.js):

| Chỗ đọc | Đọc gì | Dòng tặng (`type 'quan_tang'`, `order_id NULL`, điểm dương) |
|---|---|---|
| `routes/orders.js:2136-2146` `truDiemDon` (huỷ / xoá đơn) | `WHERE order_id = ? AND type IN ('earn','adjust')` | không gắn đơn → **không bị trừ** (nghiệm thu 6) |
| `utils/diemThat.js:133-153` `truDiemHoan` (hoàn / đền / kết thúc gói) | `WHERE order_id = ? AND type IN ('earn','adjust')` | không bị trừ (xem câu hỏi Q5 về trần "không âm") |
| `routes/hoaDon.js:58-66` (bill: điểm trước / cộng) | `order_id = ?` · `order_id IS NULL OR < id` | dòng tặng trước đơn tính vào "điểm trước" — đúng |
| `utils/diemKhach.js:9-27` số dư + lịch sử | mọi loại, còn hạn | số dư cộng điểm tặng; lịch sử có dòng `quan_tang` |
| `utils/doiSoat.js:175-176` điểm cộng / trừ của kỳ | `type <> 'expire'` | điểm tặng vào "điểm cộng" (đúng), thêm tách riêng ở khối Quán tặng |
| `cong_cu/gia_lap/bat_bien.js:291-294` **I8** | danh sách trắng loại dòng: `earn, redeem, hoan_qua`, `adjust` gắn đơn, `expire` của `XOA-` | loại lạ → ĐỎ. **Phải thêm** vế `quan_tang AND order_id IS NULL AND points > 0` |
| `utils/xoaTaiKhoan.js:215-216` khách xoá TK | điểm còn hạn → `expire` | điểm tặng bỏ như điểm khác — đúng |
| `utils/donThu.js:45-56` dọn dữ liệu thử | theo SĐT / ngày | dòng tặng của khách thử bị dọn như dòng khác — đúng |
| `utils/khoiPhuc.js:46,58-59` khôi phục | tổng điểm; chặn nếu có dòng ĐỎ | khôi phục sổ tiền (KHOIPHUC-1) chép CẢ sổ điểm lẫn `pos_yeu_cau` (`routes/backup.js:263,273-274`); chế độ thường không chép bảng nào trong hai → dòng tặng không làm khôi phục đỏ. I8 chỉ thêm vế TỰ THÂN (không gắn đơn, điểm dương) — vế "có đúng một nhật ký" cần câu SQL riêng / bảng mà kho giả lập tay có thể thiếu, và I8 chạy trong Đối soát (H2 khoá số câu) → bài thử canh vế liên kết |
| `utils/xoaTaiKhoan.js:255-257` khách xoá TK | tự từ chối yêu cầu CHỜ theo SĐT — chỉ `loai IN ('chinh_vi','kim_cuong')` | **phải thêm `tang_tay`** (chủ quán Q9 CAN-DUYET-2: duyệt sau khi xoá sẽ ghi cho SĐT đã bỏ) |
| `utils/nhanDiem.js:16`, `signup-codes.js:325`, `orders.js:1437,1771` | `earn` theo đơn | không liên quan |
| client | không màn quầy nào vẽ nhãn theo `type` (grep `'earn'` trong client/src: 0 chỗ) | — |

→ Chọn loại **mới `quan_tang`** (không dùng `adjust`): I8 coi `adjust` không gắn đơn là lạ (chủ ý — bắt dòng sửa tay lén), và `adjust` gắn đơn là
dòng trừ điểm theo đơn. Voucher tặng: `pos_voucher_grants.nguon = 'quan_tang'` — I12 (`bat_bien.js:349-366`) đã soát nguồn khác `doi_diem`:
đúng 1 mã, dùng 1 lần, không trỏ dòng điểm → `phatVoucher` đạt sẵn.

## 3. Phương án

### 3a. Nhật ký tặng — ở đâu
- **A (chọn):** mỗi lần tặng = MỘT dòng `pos_yeu_cau` loại `tang_tay` trạng thái `duyet` (đường làm thẳng ghi `duyet` ngay — khuôn `xinViec` tuLam /
  `ghiInThang`; đường xin ghi `cho` rồi duyệt). Dòng có sẵn: `nguoi_xin` (ai làm / ai xin), `nguoi_xu_ly` + `xu_ly_luc` (ai duyệt, giờ getNow),
  `ly_do`, `khach_sdt`, `du_lieu` JSON `{ loai, so_diem | mau_id + ten_mau }` (KHÔNG lưu tên khách — `xoaTaiKhoan.js:61` chỉ xoá `$.tai_khoan`, tên trong
  `du_lieu` của `chinh_vi` đang sót — ghi Phát hiện) + sau khi ghi `point_tx_id` | `grant_id` (json_set cùng giao
  dịch). 0 bảng mới, 1 file nâng cấp (chỉ mục). ~0 dòng cho nhật ký.
- B: bảng mới `pos_quan_tang` (+ đưa vào sao lưu / khôi phục, `donThu`, `xoaTaiKhoan`, danh sách bảng của bài thử PRAGMA). ~60 dòng, đụng 4 file
  dữ liệu khách. Lợi: khôi phục mang theo nhật ký. Không đáng — `pos_yeu_cau` đã là sổ của mọi việc duyệt (và `xoaTaiKhoan.js:63,75` đã ẩn
  danh SĐT + lý do của nó).

### 3b. Đường làm thẳng của chủ quán (PIN)
- **A (chọn):** dùng CHUNG cửa `POST /viec/yeu-cau` của quản lý làm thẳng: loại có `quyen` (chỉ `tang_tay`) nhận thêm `pin` → `tuLam = 'pin'`;
  `cachLam` phải BẰNG `tuLam` (không chỉ "≠ xin"); `xacNhanNguoiDuyet` đã chọn PIN cho chủ quán. Một route, một hàm ghi, cùng `motLan`
  (`ma_gui` bắt buộc), cùng tra `daGhi` trước mọi phép kiểm. Thân băm bỏ `pin` như bỏ `mat_khau`. ~6 dòng ở `duong.js`, 2 dòng `xinViec`.
- B: route riêng `POST /khach/:phone/tang` + gọi lại hàm ghi. ~40 dòng, thêm một đường song song phải canh (K4). Loại.
- `chinh_vi` / `kim_cuong` / `huy_gift` **không đổi**: chủ quán vẫn đi nút cũ (pin chỉ nhận khi loại có `quyen`).

### 3c. Cách làm theo quyền (không theo "Ai duyệt")
`tang_tay` khoá "Chỉ chủ quán duyệt" nên `cachLam` cũ (dựa `ai_duyet === 'ql'`) luôn ra 'xin' cho quản lý. Thêm đối số thứ ba:
`cachLam(vaiTro, cd, coQuyenLam)` — `coQuyenLam` có giá trị thì thay vế `ai_duyet === 'ql'`. MỘT hàm async `cachLamLoai(csdl, vaiTro, cd, loai)`
ở `duLieu.js` (đọc `coQuyen` khi loại có `quyen`) — gọi ở **cả ba chỗ**: route (trước mật khẩu), `xinViec` (trong giao dịch), `tomTat.cach_lam`
(nút ở màn). Loại cũ không truyền đối số → y như trước.
**Chỉ quản lý** làm thẳng được (nhân viên được tick cũng 'xin' — câu hỏi Q2; mô tả ô ghi rõ như `manage_orders`).
**Cổng quyền viết bằng chữ ở route:** đường làm thẳng của quản lý (`tuLam = 'mat_khau'`, loại `tang_tay`) chạy `checkPermission('tang_tay')` TRƯỚC mật
khẩu (khuôn "quyền trước mật khẩu" `duong.js:88-90`). Lý do: `thu_QUYENRA1.js:131-138` (T2b "không ô chết") chỉ nhận chỗ kiểm dạng chữ
`checkPermission('…')` / `canQuyen('…')` / `permission = '…'` — `coQuyen(csdl, vaiTro, LOAI.quyen)` không được tính → ô `tang_tay` bị coi là ô chết.
`checkPermission` gọi CHÍNH `coQuyen` (`middleware/auth.js:109-112`) → cùng một vị từ với `cachLamLoai` (dùng cho `xinViec` trong giao dịch và
`tomTat`). Không sửa regex của bài cũ.

### 3d. Đối soát
- **A (chọn):** khối "Quán tặng" trong `tien.quan_tang = { so_lan, diem, so_voucher, ds[] }` — thêm ô con vào câu `vc` có sẵn (cùng câu, như
  `gioi_thieu` / `xoa_tk` — H2 khoá số câu, **không thêm câu SQL**). `ds` = dòng `pos_yeu_cau` `tang_tay` `duyet` có `xu_ly_luc` trong kỳ
  (tối đa 200 dòng như `TRAN_DONG`): giờ, khách, điểm / tên mẫu, người làm (`nguoi_xin`), người duyệt (`nguoi_xu_ly` khi khác người làm), lý do.
  `so_lan`, `diem`, `so_voucher` tính từ CÙNG các dòng nhật ký đó (`json_extract(du_lieu, '$.so_diem')`, `$.loai`) — một nguồn với `ds` (dọn đơn thử
  `donThu.js:45-56` xoá dòng sổ / voucher theo SĐT nhưng không xoá `pos_yeu_cau` → lấy ba nguồn sẽ tự lệch). Màn
  `DoiSoat.jsx` thêm một khối ~8 dòng cạnh khối giới thiệu. ~15 dòng máy chủ.
- B: thêm phép CẦN XEM "TT" như "DC" (`doiSoat.js:464-475`, 544) — mỗi lần tặng một dòng vàng. Thêm 1 câu SQL → H2 (`thu_DOISOAT1.js:736`, trần
  tuyệt đối 57) phải nới = sửa bài thử cũ đang xanh → cần `## Bài thử cũ sửa`. Loại (A đủ "số lần, tổng điểm, số voucher, danh sách").
  Phiếu ghi "cùng khuôn mục Điều chỉnh ví" — mục đó là dòng CẦN XEM (B). Máy đề xuất A → **câu hỏi Q7**.

### 3e. Trần điểm mỗi lần
- **A (chọn):** khoá Cài đặt `tang_tay_diem_toi_da` (đọc lúc kiểm, thiếu / sai → mặc định). Hằng số có tên `TANG_TAY = { DIEM_TOI_DA: 100, TRAN: 100000 }`
  trong `viec/tinh.js` (khuôn `VOUCHER_TOI_DA` của `voucherCode.js`). Ghi qua `PUT /settings` có sẵn, thêm luật "khoá `tang_tay_*` chỉ chủ quán,
  phải là số nguyên 1…TRAN" (khuôn `tbkm_*` ở `routes/settings.js:174-181`) — nhật ký Cài đặt tự ghi (`nk.choKhoiPhuc('cai_dat')`). Màn: một ô ở
  Cài đặt › Điểm thưởng (`Settings.jsx` ~1230), chỉ chủ quán thấy (`user.role === 'owner'` — KHÔNG thêm `hasPermission(...)`: `thu_QUYENRA1.js:73`
  CHO_MAN đếm BẰNG số chỗ màn dùng khoá), nút lưu riêng. ~25 dòng.
- B: cột mới ở `pos_viec_cai_dat` (Cài đặt việc, chủ quán + PIN) — thêm cột + đổi `kiemCaiDat`/`luuCaiDat`/màn CaiDatViec. ~45 dòng. Loại.

### 3f. Màn quầy
- `client/src/components/TangKhach.jsx` (mới, ~120 dòng — khuôn `ViKhach.jsx` + `CapHang.jsx`): nút "Tặng" → hộp: Điểm | Voucher, ô số / chọn mẫu
  đang bật (`GET /rewards/mau`, lọc `bat`), ô lý do (bắt buộc, 3–100 ký tự), câu "Khách thấy: Quán tặng". Nút theo `useCachLam('tang_tay')`:
  'pin' → `HoiPin` PIN chủ quán · 'mat_khau' → `HoiPin matKhau` · 'xin' → "Gửi chủ quán duyệt" (`guiXin`). Làm thẳng gọi `viecApi.lamThang`
  (`ghiTien` — mã lượt bấm). Kết quả `trung` → câu vàng `cauDaGhi` như ViKhach.
- `pages/Customers.jsx:394-398`: thêm `nutPanel('tang', 'Tặng')` khi `kh.id && kh.phone` (cùng điều kiện hồ sơ ở `Customers.jsx:405`; lưới 3 → 4 nút)
  + mở `TangKhach`. Khách lẻ / chưa có hồ sơ không có nút; máy chủ vẫn chặn (N1b).
- Màn Khách KHÔNG thuộc bản mẫu `ban_mau_pos/` (grep "Sửa thông tin" / "Thêm…" trong `ban_mau_pos/`: 0 chỗ) → làm theo khuôn màn hiện có, không đụng bản mẫu.
- `utils/api.js`: không thêm hàm (dùng `viecApi.xin`, `viecApi.lamThang`, `api.get('/rewards/mau')`).
- Việc › Cần duyệt / Cài đặt việc: vẽ chung theo `mo_ta` + `LOAI` máy chủ trả (`pages/Viec/HopDuyet.jsx:30,113,158`) → không sửa màn.

### 3g. `/api/kh`
Không thêm trường. Giá trị MỚI: `history[].type = "quan_tang"` (`reason` = "Quán tặng", `order_id` null) và `data[].nguon = "quan_tang"` ở `/voucher`.
Theo tiền lệ v31 (`hoan_qua` — "loại dòng MỚI", `HOP_DONG_API_KH.md:530-531,1157`): sửa hợp đồng + `PHIEN_BAN` 61 → 62 + nhật ký cuối file.
**Thư báo App KH** (`THONG_BAO_POS_GUI_APPKH_*.md` ở gốc kho) **ngoài Phạm vi** → máy ghi nội dung đề xuất vào `trang_thai.md` mục Phát hiện, chat gửi.

## 4. Thay đổi — file · ước lượng dòng

| File | Việc | Dòng |
|---|---|---|
| `server/nang_cap/098_tang_tay.js` (mới) | `CREATE UNIQUE INDEX IF NOT EXISTS ux_yeu_cau_cho_tang ON pos_yeu_cau(loai, khach_sdt) WHERE trang_thai = 'cho' AND loai = 'tang_tay'` (khuôn 078; kho thử không có bảng → bỏ qua) | 12 |
| `server/viec/tinh.js` | `LOAI.tang_tay` (`quyen: 'tang_tay'`, `khoaAiDuyet: 'chu'`, `am: 'duyet_tien'`, mặc định `de_biet 1`, `het_han_phut 240`) · `LOAI_LAM` + `tang_tay` · `cachLam` đối số 3 · `moTa` nhánh tặng · `kiemTang(b)` (thuần: SĐT, loai diem/voucher, số nguyên dương / mau_id, lý do 3–100) · `TANG_TAY` | 25 |
| `server/viec/duLieu.js` | `cachLamLoai` · `kiemThan` + nhánh · `kiemViec` nhánh (khách có TK, trần, mẫu bật) · `lamViec` nhánh (kiểm lại khách + mẫu LÚC DUYỆT, ghi dòng sổ / `phatVoucher`, json_set id) · `xinViec`/`tomTat` gọi `cachLamLoai`, so `cach !== tuLam` | 45 |
| `server/viec/duong.js` | `tuLam` = 'mat_khau' \| 'pin' (chỉ loại có `quyen`); `checkPermission('tang_tay')` trước mật khẩu; so `cachLamLoai(...) !== tuLam`; thân băm bỏ `pin` | 10 |
| `server/utils/xoaTaiKhoan.js` | `loai IN ('chinh_vi', 'kim_cuong', 'tang_tay')` — yêu cầu tặng chờ của khách xoá TK tự từ chối | 1 |
| `server/utils/danhSachQuyen.js` | 1 dòng `q('tang_tay', 'Khách & thẻ', 'Tặng điểm / voucher tay', '… Chỉ Quản lý — Nhân viên được tick vẫn phải gửi chủ quán duyệt', 0, 0)` | 2 |
| `server/routes/settings.js` | khoá `tang_tay_*`: chỉ chủ quán + số nguyên 1…TRAN | 6 |
| `server/utils/doiSoat.js` | ô con trong câu `vc` (một nguồn: nhật ký) + `tien.quan_tang` | 15 |
| `cong_cu/gia_lap/bat_bien.js` | I8: thêm vế `NOT (type = 'quan_tang' AND order_id IS NULL AND points > 0)` | 2 |
| `client/src/components/TangKhach.jsx` (mới) | hộp Tặng | 120 |
| `client/src/pages/Customers.jsx` | nút + panel | 5 |
| `client/src/components/DoiSoat.jsx` | khối Quán tặng | 10 |
| `client/src/pages/Settings.jsx` | ô trần (chỉ chủ quán) | 15 |
| `client/dist/**` | build | — |
| `HOP_DONG_API_KH.md` | type / nguon mới, PHIEN_BAN 62, nhật ký | 8 |
| `cong_cu/thu_TANGTAY1.js` (mới) | bài thử (mục 5) | ~400 |
| `cong_cu/thu_QUYENRA1.js` | danh sách khoá chốt (T1c, so BẰNG) thêm `tang_tay` — LUAT §6.7 (danh sách trắng thêm đúng trường phiếu ghi); regex T2 KHÔNG đổi | 2 |
| `cong_cu/thu_CANDUYET2.js` | C1a (`:148` LOAI so BẰNG 9 loại) thêm `tang_tay`; C4 (`:474` `cach_lam` đúng 3 loại) → 4 — LUAT §6.7, so BẰNG như cũ. Bản sửa ĐỎ trên gốc (chưa có `tang_tay`) → bài sửa thường, có dòng `SỐ CA`, KHÔNG vào `## Bài thử cũ sửa` | 3 |
| `kiem_tra_truoc_khi_giao.js` | THÊM `chayBaiThat('cong_cu/thu_TANGTAY1.js')` (chỉ thêm — K8) | 1 |
| `viec/TANG-TAY-1/dot_bien.py` | đột biến (mục 6) | 40 |
| **Tổng** | | **~730** (ngân sách "Vừa ~700" — vượt ~4% do 3 bài cũ khoá danh sách + xoá TK; bài thử ~55%) |

Không đổi `/api/kh` route, không đổi `wallets.js`, `membership.js`, `orders.js`, `diemThat.js`, `ban_mau_pos/`.

## 5. Ca thử — ánh xạ 1-1 Nghiệm thu (`cong_cu/thu_TANGTAY1.js`, khuôn `thu_CANDUYET2.js`: database.js + libsql thật trên kho tạm, `--may-chu` / `--src`)

Số tay trong tên ca. Chủ quán `chu`, quản lý `ql1` (có quyền), `ql2` (không quyền), nhân viên `nv`. Khách `A` có TK, `B` có TK, SĐT lạ `X`.

**[N1] Nút "Tặng" + khách có tài khoản**
- N1a [T] Customers.jsx có nút "Tặng" chỉ khi `kh.phone`; TangKhach dùng `useCachLam('tang_tay')`, gọi `viecApi.lamThang` / `guiXin`, KHÔNG `fetch` trần.
- N1b tặng cho `X` (không có trong pos_customers) → 404 `KHACH_KHONG_TON_TAI`, sổ điểm + yêu cầu 0 dòng mới.
- N1c tặng cho khoá ẩn danh `XOA-5` → 404, không ghi.
- N1d tặng voucher từ mẫu TẮT → 400 `MAU_KHONG_DUNG_DUOC`, không ghi · mẫu không có → 400.

**[N2] Quyền + PIN / mật khẩu + Cần duyệt**
- N2a quyền mới trong danh sách: `GET /users/permissions` có `tang_tay`; kho mới: QL 0, NV 0.
- N2b chủ quán + PIN đúng tặng 50 điểm → 200; sổ `+50` loại `quan_tang`, `order_id` NULL, `reason` "Quán tặng"; 1 dòng `pos_yeu_cau` `duyet` (người làm = chu, lý do).
- N2c chủ quán PIN sai → 4xx, không ghi · chủ quán không gửi PIN (xin) → 409 `TU_LAM_DUOC`.
- N2d quản lý CÓ quyền + mật khẩu đúng tặng 30 → 200 ghi thẳng; mật khẩu sai → 4xx không ghi.
- N2e quản lý KHÔNG quyền gọi thẳng (mat_khau) → 403 `KHONG_CO_QUYEN`, không ghi; gửi `pin` (giả chủ quán) → 403.
- N2f nhân viên được tick quyền gọi thẳng → 403 (chỉ quản lý — Q2); xin được.
- N2g quản lý KHÔNG quyền xin → 200 `cho`; `tom-tat.cach_lam.tang_tay` = 'xin' cho ql2 / nv, 'mat_khau' cho ql1, 'pin' cho chu (MỘT vị từ).
- N2h quản lý (kể cả ql1 có quyền tặng) bấm Duyệt → 403 `CAN_CHU_QUAN`; Cài đặt việc đặt `tang_tay` "ql" → 400 (khoá).
- N2i chủ quán duyệt → sổ +N đúng một dòng, yêu cầu `duyet`, `nguoi_xu_ly` = chu, `nguoi_xin` = ql2; voucher: một grant `quan_tang` của đúng khách.
- N2j (bỏ — N2i + N2b đã kiểm cùng kết quả ghi bằng hành vi; một hàm ghi `lamViec` là chỗ gọi duy nhất theo khuôn CAN-DUYET-2).
- N2k mẫu bị tắt GIỮA lúc xin và lúc duyệt → duyệt 400, rollback (yêu cầu vẫn `cho`, sổ 0 dòng).

**[N3] Một giao dịch · chống trùng · trần**
- N3a thiếu lý do / lý do 2 ký tự / 101 ký tự → 400 `CAN_LY_DO`, 0 dòng.
- N3b điểm 0 / −5 / 2.5 / "10" chuỗi → 400, 0 dòng.
- N3c trần = 100 (mặc định, KHÔNG cài): 100 → 200; 101 → 400 `VUOT_TRAN` (ca ngay trên + ngay dưới, mặc định không truyền).
- N3d trần cài 20: 20 → 200; 21 → 400 · quản lý ghi `tang_tay_diem_toi_da` → 403 · chủ quán ghi 0 / 100001 / "abc" → 400.
- N3e bấm hai lần cùng `ma_gui` (chủ quán) → lần 2 `trung: true`, sổ ĐÚNG 1 dòng, yêu cầu 1 dòng · cùng mã khác thân → 409 `KHOA_GUI_DA_DUNG`.
- N3f đường làm thẳng thiếu `ma_gui` → 400 `KHOA_GUI_SAI`.
- N3g xin hai lần cho cùng khách (không mã) → 1 yêu cầu chờ (`moi` false lần 2) — chỉ mục 098.
- N3h duyệt hai lần song song (Promise.all, hai phiên chủ quán) → một 200, một 409; sổ đúng 1 dòng.
- N3i một giao dịch, chạy thật: tặng voucher cho khách mà mẫu có `ap_dung_ids` hỏng làm `phatVoucher` ném lỗi SAU khi dòng `pos_yeu_cau` 'duyet' đã ghi
  (đường làm thẳng) → 500, `pos_yeu_cau` + `pos_voucher_grants` + `pos_discount_codes` KHÔNG thêm dòng (rollback); và đột biến `VS-mot-gd` (ghi sổ điểm
  bằng `csdl` ngoài `tx`) phải bị N2k / N3i bắt.
- N3j giờ: `created_at` dòng sổ = `xu_ly_luc` = dạng `YYYY-MM-DDTHH:mm:ss` không hậu tố (getNow).

**[N4] Đối soát**
- N4a chạy NGAY sau ba lần tặng đầu tiên trên kho mới (chu 50 · ql1 30 · chu 1 voucher — trước mọi ca khác) → `tien.quan_tang` =
  `{ so_lan: 3, diem: 80, so_voucher: 1 }` (số tay), `ds` 3 dòng có người làm / người duyệt / lý do.
- N4a2 sau một yêu cầu ql2 xin 7 điểm, chủ quán duyệt → `so_lan 4, diem 87`, dòng mới có người làm ql2, người duyệt chu.
- N4b tuần / tháng cùng số; ngày hôm sau (kỳ khác) → 0.
- N4c số câu SQL lượt đối soát KHÔNG tăng (H2 của thu_DOISOAT1 vẫn xanh — chạy trong `npm test`).
- N4d [T] DoiSoat.jsx vẽ khối "Quán tặng".

**[N5] Khách thấy "Quán tặng"**
- N5a `GET /api/kh/diem` (token khách A): dòng tặng `type 'quan_tang'`, `reason` "Quán tặng", KHÔNG chứa lý do nội bộ.
- N5b cả A (tặng 50) và B (tặng 9) có dòng tặng: token A → 200, thấy dòng 50, KHÔNG thấy dòng 9; token B → 200, thấy 9, không thấy 50
  (đòi 200 cả hai — 403 không được tính là đạt).
- N5c `GET /api/kh/voucher` (A): voucher tặng có `nguon 'quan_tang'`, `status 'available'`, `mo_ta` của mẫu.
- N5d hợp đồng: `PHIEN_BAN` 62, có chữ `quan_tang` (thu_HOPDONG_KH xanh).

**[N6] Hạn · không gắn đơn · bất biến**
- N6a `loyalty_expiry_mode 'quarter'` → `expires_at` = đầu quý năm sau (CÙNG hàm `hanDiemMaBill`) · 'none' → NULL.
- N6b khách A có đơn +10 điểm, được tặng 50, huỷ đơn → số dư 50 (−10 của đơn), dòng tặng nguyên.
- N6c hoàn đơn (duyệt hoàn tiền vào tài khoản) sau khi tặng → dòng tặng nguyên, số dư = 50 + phần đơn còn lại.
- N6d I8 trên kho sau mọi ca: 0 dòng lệch; chèn tay một dòng `quan_tang` gắn đơn / điểm âm → I8 ĐỎ (khoá không nới quá).
- N6e dữ liệu cũ: dòng `adjust` gắn đơn (huỷ cũ) đọc như cũ — I8 không đổi kết luận, bill `hoaDon` cùng số.
- N6f (ghi lại luật hiện có — Q5): khách có đơn +10, đổi hết 10 điểm, được tặng 50, hoàn đơn vào tài khoản → số dư 40 (DIEMHOAN-1 trừ trong số dư);
  dòng tặng +50 vẫn nguyên (không dòng nào ghi ngược nó). Huỷ đơn cùng cảnh → số dư 40 (`truDiemDon` cho âm, `orders.js:2136-2146`).
- N6g khách xoá tài khoản khi có yêu cầu tặng đang chờ → yêu cầu thành `tu_choi` "Khách đã xoá tài khoản"; chủ quán duyệt → 409 `DA_XU_LY`, không ghi.

**[K5] Luồng hợp lệ phải KHÔNG bị chặn**
- K5a `chinh_vi`: quản lý cài "ql" làm thẳng bằng mật khẩu vẫn 200; chủ quán gửi `pin` cho `chinh_vi` qua `/viec/yeu-cau` → vẫn 409 như cũ (không mở đường song song).
- K5b `kim_cuong` xin + chủ quán duyệt vẫn 200; `huy_gift` như cũ (`thu_CANDUYET2.js` trong `npm test`, sau khi sửa C1a / C4 danh sách theo §6.7).
- K5c `cach_lam` của `chinh_vi` / `kim_cuong` / `huy_gift` không đổi theo quyền mới.
- K5d tặng khi khách có yêu cầu `chinh_vi` đang chờ → vẫn tặng được (chỉ mục 098 chỉ phủ `tang_tay`).
- K5e lưu "Ai được làm gì" bật `tang_tay` cho quản lý → `coQuyen` true → làm thẳng.

## 6. Đột biến (`dot_bien.py`) — mỗi vế một đột biến, có đối chứng

| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| kiểm quyền (`cachLamLoai`) | `BV-quyen` bỏ `coQuyen` (quản lý luôn 'mat_khau') | N2e |
| PIN chủ quán (route `tuLam = 'pin'` → xacNhan) | `BV-pin` bỏ xacNhan khi `pin` | N2c |
| lý do | `BV-ly-do` bỏ kiểm lý do | N3a |
| trần | `BV-tran` bỏ so trần · `VS-tran-lech` `>=` thay `>` | N3c |
| chống trùng | `BV-chong-trung` gọi `xinViec` thẳng không `motLan` | N3e |
| chỉ chủ quán duyệt | `VS-ql-duyet` bỏ `khoaAiDuyet` + mặc định 'ql' | N2h |
| một khách một yêu cầu chờ | `BV-chi-muc` bỏ CREATE INDEX 098 | N3g |
| mẫu bật | `BV-mau-tat` bỏ `bat = 1` | N1d, N2k |
| khách có TK | `BV-khach` bỏ kiểm `pos_customers` | N1b |
| không gắn đơn | `VS-tinh-vao-don` ghi `order_id` = đơn mới nhất của khách | N6b |
| hạn điểm | `VS-han` `expires_at` NULL mọi chế độ | N6a |
| khách không thấy lý do | `VS-ly-do-ra-khach` `reason` = lý do nội bộ | N5a |
| Đối soát | `BV-doi-soat` bỏ ô `quan_tang` | N4a |
| I8 vế mới | `VS-i8-noi` nhận mọi `quan_tang` (bỏ `order_id IS NULL`) | N6d |
| khoá Cài đặt | `BV-cai-dat` bỏ luật `tang_tay_*` chỉ chủ quán | N3d |
| một giao dịch | `VS-mot-gd` ghi dòng sổ điểm bằng `csdl` (ngoài `tx`) | N2k, N3i |
| cổng quyền route | `BV-cong-route` bỏ `checkPermission('tang_tay')` (còn `xinViec` chặn trong giao dịch — đột biến đối chứng: N2e vẫn 403, mã lỗi đổi) | N2e (so mã `PERMISSION_DENIED` trước mật khẩu, bộ đếm sai mật khẩu không tăng) |
| xoá TK | `BV-xoa-tk` bỏ `tang_tay` khỏi `loai IN` | N6g |

## 7. Câu hỏi cho chủ quán (đề xuất sẵn — chỉ cần xác nhận)

- **Q1 Trần mặc định:** 100 điểm / lần (≈ 1.000.000đ chi tiêu ở mức 10.000đ = 1 điểm). Chỉ chủ quán đổi ở Cài đặt › Điểm thưởng (không cần PIN,
  như cài đặt thông báo ưu đãi). Voucher: mỗi lần một voucher.
- **Q2 Nhân viên:** không bao giờ làm thẳng dù được tick (chỉ quản lý — đúng câu phiếu "chủ quán bật được cho quản lý"); nhân viên luôn gửi duyệt.
- **Q3 Quản lý có quyền:** gõ lại mật khẩu đăng nhập (luật quản lý đang có ở "Chỉnh ví" — CAN-DUYET-2 Q1), không cần PIN chủ quán.
- **Q4 Khách thấy:** chỉ chữ "Quán tặng", không lý do (lý do để nội bộ, ở Đối soát / Cần duyệt).
- **Q5 Hoàn đơn khi khách ĐÃ tiêu điểm của đơn đó:** luật hoàn hiện có (DIEMHOAN-1, `diemThat.js:139-147`) thu lại điểm đơn trong giới hạn số dư —
  số dư gồm cả điểm tặng, nên phần điểm đơn đã tiêu có thể trừ vào số dư đang có (gồm điểm tặng). Dòng tặng KHÔNG bao giờ bị ghi ngược. Đề xuất:
  **giữ nguyên luật hoàn** (điểm là một ví chung) — đổi luật hoàn là việc tiền riêng.
- **Q6 Tặng điểm khi đang TẮT tích điểm:** đề xuất vẫn cho tặng (đây là việc tay của quán); hạn điểm theo chế độ hạn đang cài.
- **Q7 Đối soát:** phiếu ghi "cùng khuôn mục Điều chỉnh ví" (mục đó = mỗi lần một dòng vàng CẦN XEM). Đề xuất **khối riêng "Quán tặng"**
  (số lần · tổng điểm · số voucher · danh sách người làm / người duyệt / lý do) — không thêm câu hỏi máy vào lượt Đối soát; muốn thêm dòng vàng
  từng lần như Điều chỉnh ví thì nói, máy làm thêm (phải nới trần số câu của bài H2 — xin mục `## Bài thử cũ sửa`).
- Ghi thêm (không cần trả lời): một khách chỉ một yêu cầu tặng chờ duyệt cùng lúc; đang có yêu cầu chờ thì chủ quán / quản lý làm thẳng cho khách đó
  bị báo "Đang có yêu cầu chờ duyệt — duyệt hoặc từ chối trước" (luật `xinViec` có sẵn — chống tặng hai lần). Bước nâng cấp đánh số **098** theo phiếu
  (kho hiện tới 095 — 096 / 097 để việc khác).

## 8. Rủi ro / CHƯA KIỂM dự kiến
- Phát hiện (không sửa): `xoaTaiKhoan.js:61` ẩn danh `pos_yeu_cau.du_lieu` chỉ `$.tai_khoan` — tên khách trong `du_lieu` của `chinh_vi` còn lại sau
  khi khách xoá TK. `tang_tay` không lưu tên nên không thêm chỗ sót.
- Turso thật: chỉ mục từng phần + `json_set` chạy trên libsql cục bộ (cùng SQLite) — Turso cloud CHƯA KIỂM (các bước 067 / 078 cùng khuôn đã chạy thật).
- Khôi phục: chế độ sổ tiền chép cả sổ điểm lẫn nhật ký (`backup.js:273-274`); chế độ thường không chép cả hai — I8 vế mới không đỏ oan ở cả hai.
- Thư App KH ngoài Phạm vi — chat gửi.
- Giao diện: thử tay trên điện thoại 3 thao tác (ghi ở báo cáo).
