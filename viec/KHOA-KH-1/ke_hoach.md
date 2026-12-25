# KHOA-KH-1 — Kế hoạch (CHỜ CHỦ QUÁN DUYỆT)

Đọc trên `79b5f23` (= main 28c4dbf + phiếu). Mọi số dòng dưới đây đọc trong lượt này.

## 0. Nói ngắn cho chủ quán

- **Khoá / đình chỉ**: chủ quán bấm "Khoá" ở hồ sơ khách, chọn ngày hết hạn (bỏ trống = khoá tới khi mở), gõ lý do + PIN chủ quán. App của khách
  bị chặn NGAY ở lần bấm kế tiếp (mã `TK_BI_KHOA`), không đăng nhập lại được. Hết ngày đình chỉ thì tự mở — không cần bấm gì.
- **Quầy**: tra SĐT thấy nhãn "🔒 Tài khoản đang khoá" — chọn vào không được, quầy bán như khách lẻ. Máy chủ cũng chặn (không chỉ giao diện).
  Tiền / điểm / gói của khách giữ nguyên; mở khoá là dùng lại như cũ.
- **Xoá**: dùng ĐÚNG hàm khách tự xoá trong App (XOA-TK-1), thêm "người xoá = chủ quán + lý do". Màn xác nhận hiện số ví / điểm / voucher / gói /
  thẻ sẽ mất trước khi gõ PIN.
- **Nhân viên**: không đổi code — chỉ thêm bài thử khoá được chủ quán khoá / xoá mọi tài khoản (kể cả quản lý), không tự xoá mình.
- **Cần bạn quyết 7 câu ở mục 9** (Q2–Q8) (mỗi câu có đề xuất — bạn chỉ cần trả "đồng ý" hoặc chọn khác).

## 1. Ảnh hưởng (LUAT §9.1) — rà bằng grep tên thật

| Thứ | Ở đâu (file:dòng) | ĐỔI / GIỮ |
|---|---|---|
| Middleware token khách | `server/middleware/khachAuth.js:31-51` `xacThucKhach` (dùng bởi `router.use(xacThucKhach)` `routes/kh/index.js:324` và `tuyChonKhach` :54-57 cho `/menu`) | ĐỔI: thêm kiểm khoá TRƯỚC so `pv` |
| Đăng nhập App | `routes/kh/index.js:158-171` (`/dang-nhap/xac-minh`), `routes/kh/matKhau.js:20-31` (`/dang-nhap/mat-khau`) | ĐỔI: sau khi mã / mật khẩu ĐÚNG mới kiểm khoá |
| Xin mã | `routes/kh/index.js:146-156` + `utils/maKhach.js:118-133` (A5: câu trả lời không phụ thuộc SĐT) | ĐỔI: khách khoá → không tạo mã, câu trả lời giữ nguyên |
| Cấp mã ở quầy | `routes/kh/quay.js:22-30` `POST /api/pos/kh/cap-ma` | ĐỔI: khách khoá → 403 `TK_BI_KHOA` |
| Cửa chặn mọi lối tạo đơn | `routes/orders.js:205-237` `taoDon` (route thẳng, tinh-thu, tạo phiên, chốt phiên, App) | ĐỔI: SĐT khách / SĐT mẹ đang khoá → 403 (trừ chốt phiên — mục 3.4) |
| Đường quầy khác ghi vào tài khoản | mục 4 (bảng K4) | ĐỔI từng chỗ theo bảng |
| Đọc khách cho quầy | `utils/docKhach.js:14-48` (4 đường GET /v2/customers) | ĐỔI: thêm `khoa: true/false` (không lý do); mẹ khoá → `parent_balance` 0 + `parent_khoa` |
| Xoá tài khoản | `utils/xoaTaiKhoan.js:243-275` `xoaTaiKhoan(kh)`, `boGiaTri` :201-237 (hằng `LY_DO`, `NGUOI` :30-31) | ĐỔI: thêm đối số TUỲ CHỌN `{ nguoi, lyDo }`, mặc định = hằng cũ (lời gọi App :627 không đổi) |
| Xem trước xoá | `routes/kh/index.js:601-615` (`/toi/truoc-khi-xoa`) | ĐỔI cách gọi (tách thân thành hàm dùng chung), câu trả lời App KHÔNG đổi |
| Ẩn danh chữ tự do | `utils/xoaTaiKhoan.js:69-78` `CHU_TU_DO` | ĐỔI: thêm `pos_khoa_khach: ['ly_do']` |
| Sao lưu / khôi phục | `routes/backup.js:64-130` `BACKUP_TABLES`, :244-270 `BANG_KHONG_KHOI_PHUC` | ĐỔI: thêm bảng mới vào cả hai |
| Đối soát | `utils/doiSoat.js:215-221` (sổ ví `xoa_tai_khoan` + `pos_xoa_tai_khoan`) | GIỮ — xoá của chủ quán ghi cùng loại dòng, cùng bảng |
| Danh sách quyền "chỉ chủ quán" | `utils/danhSachQuyen.js:53-62` `CHI_CHU_QUAN` | ĐỔI: thêm chữ "Khoá / đình chỉ / xoá tài khoản khách — chỉ chủ quán" |
| ★ Quyền thêm | `utils/quyenThem.js:30` `qt_xoa_tk_khach` "Xoá tài khoản khách" (thật ra chỉ mở danh sách khách đã xoá `customers-v2.js:60` + công tắc `settings.js:222`) | GIỮ mã — câu hỏi Q6 về TÊN hiển thị |
| Nhân viên | `routes/users.js:136-195` (PUT is_active), :311-350 (DELETE, `KHONG_XOA_CHINH_MINH` :321) | GIỮ — chỉ thêm ca thử |
| Hợp đồng App | `HOP_DONG_API_KH.md` `PHIEN_BAN: 66` (dòng 3), `"ma_loi"` (dòng 1077) | ĐỔI: v67 + mã `TK_BI_KHOA` + nhật ký |
| Màn quầy | `components/TheKhach.jsx`, `pages/BanHang/ThanhKhach.jsx:15-80`, `pages/Customers.jsx:462-470` | ĐỔI: nhãn + thẻ chủ quán |
| Lỗi khách | `routes/kh/loi.js:12-70` `LOI` | ĐỔI: thêm `TK_BI_KHOA` |

## 2. Dữ liệu — phương án

**A (chọn) — MỘT bảng nhật ký chỉ-thêm là nguồn sự thật duy nhất.** Bước `server/nang_cap/104_khoa_khach.js` (số tạm — xem mục 10):

```
pos_khoa_khach (id PK, khach_id INTEGER NOT NULL, viec TEXT NOT NULL  -- 'khoa' | 'mo' | 'xoa'
                den TEXT NULL     -- chỉ dòng 'khoa': giờ VN tự mở (YYYY-MM-DDTHH:mm:ss); NULL = khoá tới khi mở
                ly_do TEXT NOT NULL, nguoi TEXT NOT NULL, luc TEXT NOT NULL)
INDEX (khach_id, id)
```
Trạng thái "đang khoá" = dòng MỚI NHẤT của khách là `viec = 'khoa'` VÀ (`den IS NULL` OR `den > now`). Hết hạn đình chỉ → vị từ tự sai → **tự mở,
không cần hẹn giờ** (Render ngủ — CLAUDE.md §8 cấm cron). Không thêm cột vào `pos_customers`.

**B — cột `khoa_tu`, `khoa_den`, `khoa_ly_do` trên `pos_customers` + bảng nhật ký.** Nhược: hai nguồn dễ lệch; `pos_customers` KHÔI PHỤC ĐƯỢC bằng file
→ khôi phục file cũ mở khoá ngầm; cột phải thêm vào ẩn danh + sao lưu. A ít dòng hơn (~25 so với ~45) và không có lỗ khôi phục → chọn A.

**Sao lưu (phiếu luật 5):** đề xuất bảng vào `BACKUP_TABLES` (xuất được) + `BANG_KHONG_KHOI_PHUC` (file cũ không xoá được dấu "đang khoá" ở máy đang
bán — cùng khuôn `pos_xoa_tai_khoan`, `pos_quyen_them_nk`); máy TRỐNG (KHOIPHUC-1 chế độ sổ tiền) thì chép theo → trạng thái khoá giữ nguyên. Câu hỏi Q5.

Dòng `ly_do` có thể chứa SĐT → `CHU_TU_DO.pos_khoa_khach = ['ly_do']`: khách bị xoá thì lý do cũ cũng được thay SĐT (cùng khuôn `pos_doi_soat_ghi`).

## 3. Máy chủ — từng phần

Mục nghiệp vụ mới theo LUAT §3: `server/khoa_khach/`:
- `tinh.js` (thuần, có bài thử): `chuanHan(ngay, homNay)` — ô ngày `YYYY-MM-DD` ≥ hôm nay → `den = <ngày+1>T00:00:00` (khoá HẾT ngày đã chọn, mở 00:00
  hôm sau, giờ VN); rỗng → `null`; sai / quá khứ → `HAN_KHONG_HOP_LE`. `chuanLyDo(s)` — 1..200 ký tự sau trim → `LY_DO_KHONG_HOP_LE`.
- `duLieu.js`: `SQL_DANG_KHOA(cotId)` (một mảnh SQL, tham số `now`) · `dangKhoa(q, id)` → `{ den }` | null · `dangKhoaSdt(q, phone)` (`q` = kết nối thường hoặc `tx` — `lamViec` `viec/duLieu.js:181` đọc trong giao dịch, trả `loi(403, 'TK_BI_KHOA', …)` như các lỗi sẵn có của nó) · `dsDangKhoa()` → Set id
  (cho docKhach) · `ghiKhoa(...)` (MỘT giao dịch: chèn dòng `khoa` + `phien_so = phien_so + 1` → mọi token cũ chết, kể cả sau khi mở) ·
  `ghiMo(...)` (chèn dòng `mo` bằng `INSERT … SELECT … WHERE <vị từ đang khoá>` — không khoá thì `changes = 0` → 409 `KHONG_DANG_KHOA`; hai lần bấm cùng lúc
  chỉ một dòng) · `lichSu(id)`.
- `duong.js` gắn `/api/pos/khoa-khach` (`server/index.js` +1 dòng). MỌI cửa: `authenticate` → `req.user.role === 'owner'` (không phải → 403
  `CHI_CHU_QUAN`, TRƯỚC khi đọc thân / PIN — quản lý có đủ ★ quyền cũng 403) → `kiemPinChuQuan(pin)` (`utils/pinChuQuan.js:57`) ở cửa ghi:
  - `GET /:id` — trạng thái + lý do + hạn + lịch sử (chủ quán thấy lý do) + xem trước xoá (mục 3.3).
  - `POST /:id/khoa { den_ngay?, ly_do, pin }` — khoá lại khi đang khoá = đổi hạn / lý do (thêm dòng mới).
  - `POST /:id/mo { pin, ly_do? }`.
  - `POST /:id/xoa { ly_do, pin, xac_nhan: 'XOA' }`.
  Khách không có / đã xoá (`phone` bắt đầu `XOA-`) → 404 / 409 `DA_XOA`.

### 3.1 App (`/api/kh`) — MỘT chỗ chặn
`xacThucKhach` (khachAuth.js:37-44): sau `SELECT * FROM pos_customers`, TRƯỚC so `pv`: đang khoá → **403 `{ error, code: 'TK_BI_KHOA', khoa_den }`**.
Vì `router.use(xacThucKhach)` đứng ở `kh/index.js:324`, MỌI cửa cần token sau dòng đó bị chặn cùng một chỗ (K4 — bảng 3.2), thêm `/menu` khi có token
(`tuyChonKhach`). Đăng nhập: `xac-minh` và `mat-khau` kiểm khoá SAU khi mã / mật khẩu đúng, TRƯỚC khi ký token (không lộ "SĐT này bị khoá" cho người không
có mã). K4 nơi KÝ token khách (`grep -rn "kyTokenKhach(" server`): `matKhau.js:17` (`tokenXacMinh` ← xac-minh) và `:27` (mat-khau) — chặn ở hai cửa đăng nhập; `matKhau.js:47` (đổi mật khẩu) và `kh/index.js:464` (`/gia-han`) đứng sau middleware → đã chặn. Mã `TK_BI_KHOA` thêm vào `kh/loi.js` + hợp đồng; khachAuth.js trả cùng chữ (khachAuth không nạp loi.js — giữ như `KH_TOKEN_SAI` đang viết tại chỗ).

### 3.2 Bảng cửa `/api/kh` (K4 — đếm từ `grep -n "router\.\(get\|post\|put\|delete\)" server/routes/kh/index.js`)
- Không token, KHÔNG đổi: `/hang`, `/gio-vang`, `/gio-hoat-dong`, `/quan`, `/chuong-trinh`, `/goi-nap`, `/quang-cao`, `/giao/cai-dat`, `/gift-card`,
  `/thong-bao/chung`, `/thong-bao/:id/cham`, `/ma-san-sale`.
- `/dang-nhap/xin-ma`: khách khoá → không tạo mã, câu trả lời y như thường (mục 9 "Báo"). Cách làm: route kiểm `dangKhoaSdt` TRƯỚC `xinMaGui` → trả
  `{ success: true, lay_ma_tai_quay: !coKenhGui() }` (cùng giá trị nhánh thường `maKhach.js:119/132`). CÒN LỖ nhỏ: SĐT thường bị trần 429 còn SĐT khoá thì
  không — người lạ gửi dồn có thể nhận ra; ghi CHƯA KIỂM, không vá thêm (lộ ít hơn hẳn trả thẳng `TK_BI_KHOA`).
- Đăng nhập — chặn sau khi đúng: `/dang-nhap/xac-minh`, `/dang-nhap/mat-khau`.
- `/menu` (token tuỳ chọn) — có token → chặn; không token → như cũ.
- Sau `router.use(xacThucKhach)` — chặn hết qua một chỗ (37 cửa — đếm dòng 339–661): `/gift-card/da-mua`, `/gift-card/nhap`, `/giao/dia-chi`, `/giao/bao-phi`,
  `/toi/dia-chi` (POST/PUT/DELETE), `/toi` (GET/PUT), `/toi/dong-y`, `/the-vi`, `/gia-han`, `/diem`, `/voucher`, `/qua`, `/qua/:id/doi`,
  `/qua-da-doi`, `/vi`, `/don`, `/don/:ma`, `/gio/bao-gia`, `POST /don`, `/don/:ma/huy`, `/nhan-ma-bill`, `/nhan-diem`, `/nhap-ma-bill`, `/pin`,
  `/mat-khau`, `/toi/truoc-khi-xoa`, `/toi/xoa-tai-khoan`, `/danh-gia`, `/danh-gia/mo`, `/danh-gia/da-danh-gia`, `/thiet-bi/khoa-web`,
  `POST /thiet-bi`, `DELETE /thiet-bi/:id`, `/thong-bao`. Bài thử gọi TỪNG cửa trong danh sách máy đọc của hợp đồng (không liệt kê tay — K4).

### 3.3 Xoá — dùng lại đúng đường XOA-TK-1
- `xoaTaiKhoan(kh, { nguoi = NGUOI, lyDo = LY_DO } = {})` — chỉ truyền xuống `boGiaTri` (dòng sổ ví / điểm / ghi chú gói). Lời gọi App giữ nguyên dạng
  (K6 bổ sung 11.11: tham số mặc định). Chặn B1 (`TK_GIA_DINH`, `CON_DON_DANG_LAM`) và `DA_XOA` y nguyên → chủ quán cũng bị chặn như khách.
- Chủ quán xoá: lý do ghi vào sổ = `chủ quán xoá tài khoản: <lý do>`, người = tên đăng nhập chủ quán; dòng `pos_khoa_khach (viec='xoa')` cùng lý do, ghi
  SAU khi `xoaTaiKhoan` trả `daXoa` (giao dịch riêng: `xoaTaiKhoan` tự mở và đóng giao dịch của nó — gộp chung phải đổi dạng hàm XOA-TK-1, trái "không viết đường thứ hai"; dòng nhật ký hỏng thì việc xoá vẫn đúng, chỉ thiếu một dòng nhật ký → ghi log máy chủ).
- Xem trước: tách thân `/toi/truoc-khi-xoa` (`kh/index.js:604-610`) thành hàm `truocKhiXoa(kh)` xuất từ cùng file; cửa App gọi hàm đó (câu trả lời
  App không đổi — bài `thu_XOATK1.js` giữ xanh), cửa chủ quán gọi cùng hàm → cùng số tiền, cùng vị từ chặn.
- Đối soát: cùng loại dòng `xoa_tai_khoan`, cùng `pos_xoa_tai_khoan` → dòng "Số dư khách bỏ khi xoá tài khoản" tính cả xoá của chủ quán, không lệch.

### 3.4 Quầy bán cho khách bị khoá = khách lẻ (máy chủ chặn, không chỉ giao diện)
`taoDon` (orders.js:218-237) — cửa chặn của MỌI lối tạo đơn (chú thích :213 "BO-MAN-CU-1"). Thêm sau khối `GOI_TAM_DUNG`:
- `customer_phone` (chuẩn hoá như `taoDonGoc` :763 `normalizePhone`) đang khoá → 403 `TK_BI_KHOA` "Tài khoản đang khoá — bỏ khách khỏi đơn, bán như khách lẻ".
- `parent_phone` đang khoá → 403 `TK_BI_KHOA` "Tài khoản mẹ đang khoá — không trừ ví mẹ" (phiếu: "khoá ví mẹ có ví con").
- **Chặn cả lúc chốt phiên** (phiếu: "đặt đơn giữa chừng bị khoá → chặn, không trừ tiền"). Phiên tạo trước lúc khoá mà chốt sau → `taoDon` 403 →
  `chotPhien` đẩy phiên sang `'loi'`, thôi giữ ví (giuCho.js:224-227). Tiền chuyển khoản của phiên App tới sau đó → nhánh có sẵn `vaoVi` cộng vào ví khách
  (`thanh-toan.js:222-244`, `ghiVi` :239 — tiền khách giữ nguyên, không mất). Phiên QR ở QUẦY bị khoá giữa chừng (hiếm: khách đứng ở quầy) → nhánh có sẵn của chốt hỏng
  (Đối soát CẦN XEM / hoàn tay) — ca N10b ghi đúng kết quả đó.
Vì cả đơn món, nạp (`goi_nap_id`), thẻ hạng (`membership_buy`), gift card, voucher, ví, điểm đều đi qua `taoDon` → MỘT chỗ chặn cho "không cộng điểm,
không trừ ví / gói / voucher, không ghi đơn vào tài khoản". App đặt đơn giữa chừng bị khoá: `POST /don` bị middleware chặn trước (3.1), `taoDon` chặn lần nữa.

## 4. Đường quầy khác ghi vào tài khoản theo SĐT (K4)

Rà bằng agent phụ chỉ đọc + máy kiểm lại tận nơi các dòng route (grep `router.post` các file dưới, lượt này). MỘT hàm dùng chung
`chanKhoa(res, phone)` (khoa_khach/duLieu.js — trả true khi đã trả 403 `TK_BI_KHOA`), mỗi chỗ +1 dòng, kiểm TRƯỚC mọi câu ghi.

**A. CHẶN — đưa giá trị mới vào / tiêu từ tài khoản khoá (đề xuất Q2):**

| Đường | file:dòng | Ghi gì | Chỗ đặt phép |
|---|---|---|---|
| mọi lối tạo đơn (món, nạp, thẻ, gift, voucher, ví, ví mẹ, tạo phiên QR / ví) | `orders.js:218` `taoDon` (← `POST /orders` :1586, `/tinh-thu` :1683, `giuCho.taoPhien` `giuCho.js:98` TRƯỚC kiểm PIN + giữ ví) | điểm, ví, voucher, gói, thẻ | trong `taoDon` (mục 3.4) |
| nạp tay | `wallets.js:201` `POST /topup` | ví `topup` | route |
| chỉnh ví tay (chủ quán + PIN) | `wallets.js:234` `POST /adjust` | ví `adjust` | route |
| chỉnh ví / Kim Cương / tặng tay qua mục Việc (làm ngay hoặc duyệt sau) | `viec/duLieu.js:181` `lamViec` (← :242 tự làm, :311 duyệt — yêu cầu tạo TRƯỚC lúc khoá, duyệt SAU cũng bị chặn) | ví, thẻ, điểm, voucher | trong `lamViec`, chỉ loại `chinh_vi` · `kim_cuong` · `tang_tay` |
| cấp / thu hồi hạng | `membership.js:140, :142` (`capThuHoi`) | thẻ hạng | trong `capThuHoi` |
| nhập gift card vào tài khoản ở quầy | `gift-card.js:92` `POST /nhap` | ví `gift_card` | route |
| nhận điểm mã bill ở quầy | `signup-codes.js:188` `POST /nhan-diem` (`nhanDiemMaBill`, App dùng cùng hàm — App đã bị chặn ở middleware) | điểm | đầu `nhanDiemMaBill` |
| nhận mã ưu đãi khách mới | `signup-codes.js:339` `POST /claim` (`nhanMaUuDai`) | voucher | đầu `nhanMaUuDai` |
| đổi điểm lấy quà | `loyalty.js:72` `/redeem`, `:98` `/doi-qua` | điểm −, voucher / phiếu quà | route (hai chỗ) |
| đặt PIN khách lần đầu ở quầy | `thanh-toan.js:160` `POST /pin` | PIN mở khoá tiêu ví | route |
| cấp mã đăng nhập App | `kh/quay.js:22` `POST /cap-ma` | mã đăng nhập | route |
| thu nợ đơn cũ | `orders.js:1694` `POST /:id/pay-debt` (không qua taoDon; cộng điểm `earn` :1792 + voucher người mời `chotDonDau` :1833) | điểm, voucher | route, SĐT từ dòng đơn (đề xuất trong Q2) |

**B. KHÔNG chặn — trả lại cái khách đã có / tiền khách đã chuyển / tự động hết hạn (K5: mỗi dòng một ca "phải KHÔNG bị chặn"):**
huỷ đơn `orders.js:2094` / đơn thử `:2136` / xoá đơn `:2173` (hoàn ví, trả voucher, trừ điểm) · duyệt hoàn `refunds.js:154` · hoàn có duyệt
`hoan/duLieu.js:106` · đền bù `damages.js:150` · huỷ gói có hoàn `packages.js:257` · tiền về sau khi phiên hỏng → ví (`thanh-toan.js:239` webhook,
`:48` xác nhận tay hết hàng — chặn = mất tiền khách) · GET tự ghi khi đọc (quà chào mừng hết hạn `wallets.js:89`, hoàn điểm quà hết hạn `doiQua.js:42`) ·
sửa hồ sơ / địa chỉ / ngày sinh (`customers.js`, `customers-v2.js` — không phải tiền) · xoá PIN / mật khẩu App (`thanh-toan.js:171`,
`customers.js:288` — giảm quyền, không tăng) · dọn dữ liệu thử `don-thu.js` (chủ quán) · đặt lại mã bill `signup-codes.js:475` · chủ quán xoá tài khoản
(mục 3.3 — chính việc này).

Ghi Phát hiện (ngoài việc, KHÔNG sửa): agent rà thấy `POST /:id/pay-debt`, `signup-codes /nhan-diem /claim`, `loyalty /doi-qua`, `thanh-toan /pin`,
`PUT /customers/:id` (đổi `parent_phone`) chỉ có `authenticate`, không `checkPermission` — chưa phải lỗi của việc này, báo để chat xét.

## 5. Giao diện quầy

- `docKhach.js`: mỗi dòng khách thêm `khoa: true | false` (MỘT câu `dsDangKhoa()`), KHÔNG lý do / hạn (nhân viên không thấy lý do).
  Dòng con có mẹ đang khoá: `parent_balance: 0` + `parent_khoa: true` (Q8) → `ThuTien.jsx:27` (`coMe = parent_balance > 0`) và `tinh.js:365` tự không mời
  trừ ví mẹ — không sửa hai file đó.
- `components/TheKhach.jsx` (thẻ khách dùng chung Bán hàng · Đơn · Khách hàng): `khach.khoa` → nhãn đỏ "🔒 Tài khoản đang khoá".
- `pages/BanHang/ThanhKhach.jsx`: dòng gợi ý của khách khoá có nhãn; bấm vào / quét thẻ ra khách khoá → KHÔNG gắn khách, hiện dòng "Tài khoản đang khoá —
  bán như khách lẻ" (đơn đi như khách lẻ: in mã nhận điểm như mọi khách lẻ — luật P15 không đổi). Câu hỏi Q4 về bản mẫu.
- `components/KhoaKhach.jsx` (mới, chỉ hiện khi `user.role === 'owner'` — cùng vị từ máy chủ — dùng `api.get/post` của `utils/api.js`, không fetch trần): trạng thái + lý do +
  hạn + lịch sử; nút Khoá (ô ngày tuỳ chọn, lý do, PIN) · Mở khoá (PIN) · Xoá tài khoản (bảng số sẽ mất: ví, quà chào mừng, điểm, voucher, gói còn,
  thẻ hạng, quà chờ nhận; chặn `TK_GIA_DINH` / `CON_DON_DANG_LAM` thì nút mờ + lời; ô lý do, gõ `XOA`, PIN — "Không hoàn tác được").
- `pages/Customers.jsx`: gắn `<KhoaKhach>` vào panel "Thêm…" (:460-470) + nhãn cạnh tên.
- `(cd client && npm run build)` → `client/dist/`.

## 6. Nhân viên (phiếu luật 6) — không đổi code
Đã đọc: `users.js:136-195` chủ quán đổi `is_active` của mọi người (chặn: owner cuối cùng), :311-350 xoá mọi người trừ chính mình
(`KHONG_XOA_CHINH_MINH`) và owner cuối. Bài thử thêm ca: chủ quán khoá quản lý → 200 + vé quản lý 401; chủ quán xoá quản lý → 200; chủ quán xoá chính mình → 400.

## 7. Ca thử — ánh xạ 1-1 với `## Nghiệm thu` + Bảng tình huống lỗi

Bài mới `cong_cu/thu_KHOAKH1.js` (khuôn `thu_XOATK1.js`: database.js thật trên kho tạm, cửa HTTP thật).

| # | Nghiệm thu / tình huống | Ca | Đột biến phải bắt |
|---|---|---|---|
| N1 | không phải owner | quản lý có ĐỦ mọi ★ quyền (kể cả `qt_xoa_tk_khach`) + PIN duyệt gọi khoá / mở / xoá / GET → 403 `CHI_CHU_QUAN`, không dòng `pos_khoa_khach`; nhân viên → 403 | BV-OWNER (gỡ kiểm owner) · VS-DUOCLAM (thay bằng `duocLam(…,'qt_xoa_tk_khach')`) |
| N2 | PIN | owner sai PIN → 400 `PIN_CHU_QUAN_SAI`, không ghi | BV-PIN |
| N3 | khoá hết hạn tự mở | gieo dòng `khoa` `den` = hôm nay 00:00 (đình chỉ tới hôm qua) → token mới đăng nhập được, quầy bán có điểm; `den` = ngày mai 00:00 → còn khoá (ca ngay trên + ngay dưới ngưỡng, K3) | VS-HAN-GE (`>` → `>=`) · VS-HAN-BO (bỏ vế `den`) |
| N4 | token cũ sau khoá | token lấy trước khoá → mọi cửa token 403 `TK_BI_KHOA`; sau mở khoá token cũ → 401 `KH_TOKEN_SAI`; đăng nhập lại → 200 | BV-AUTH (gỡ kiểm ở khachAuth) · BV-PV (bỏ `phien_so + 1`) |
| N5 | mọi cửa token | lặp TỪNG cửa `token: true` của phần máy đọc hợp đồng → 403 `TK_BI_KHOA` | (cùng BV-AUTH) |
| N6b | xin mã | `xin-ma` SĐT khách khoá → câu trả lời BẰNG câu của SĐT thường (so cả thân), không dòng `pos_kh_ma_dang_nhap` mới; cấp mã quầy → 403 | BV-XINMA · BV-CAPMA |
| N6 | đăng nhập | xac-minh mã đúng / mat-khau đúng với khách khoá → 403, không có `token`; mã SAI → vẫn `MA_SAI` (không lộ khoá) | BV-LOGIN-MA · BV-LOGIN-MK |
| N7 | quầy bán cho khách khoá không cộng điểm / không trừ ví | POST /orders `customer_phone` khách khoá → 403, không đơn, điểm / ví không đổi; tạo phiên ví → 403; tinh-thu → 403 | BV-TAODON · VS-TAODON-CHUAN (so SĐT thô, không chuẩn hoá — gửi `84…`) |
| N8 | ví mẹ khoá (Q8) | con không khoá dùng ví mẹ đang khoá → 403; con khoá → 403; mẹ khoá con vẫn mua bằng tài khoản con (không ví mẹ) → 200; GET /v2/customers dòng con: `parent_balance` 0, `parent_khoa` true | BV-ME · BV-ME-HIEN |
| N8b | xoá mẹ có con | chủ quán xoá mẹ đang có con → 409 `TK_GIA_DINH`, không ghi gì | — (kế thừa XOA-TK-1) |
| N9 | App đang đặt đơn thì bị khoá | báo giá xong → chủ quán khoá → POST /don → 403 `TK_BI_KHOA`, không phiên, ví không giữ | (BV-AUTH) |
| N10 | phiên tạo trước khoá (quầy, trừ ví có PIN) | phiên chờ → khoá → chốt → 403, phiên `'loi'`, ví không trừ, không điểm | BV-CHOT (miễn chốt phiên khỏi phép) |
| N10b | App: phiên QR đã tạo rồi mới khoá, tiền về qua webhook | không đơn, không điểm; số tiền về vào ví khách (dòng `topup`), Đối soát không lệch | (BV-CHOT) |
| N11 | nạp / thẻ / gift ở quầy | `goi_nap_id` / `membership_buy` cho SĐT khoá → 403 | (BV-TAODON) |
| N12 | đường quầy khác (mục 4, theo Q2) | mỗi đường bị chặn một ca 403 + số dư / điểm / thẻ không đổi; mỗi nhóm 4B một ca 200 (huỷ đơn hoàn ví, duyệt hoàn, tiền về sau phiên hỏng) | BV-TOPUP · BV-GIFT · BV-NHANDIEM · BV-CLAIM · BV-REDEEM · BV-DOIQUA · BV-PIN-KHACH · BV-PAYDEBT (mỗi tên một dòng; (b) thêm BV-ADJUST · BV-LAMVIEC · BV-CAPHANG) |
| N13 | xoá dùng chung hàm XOA-TK-1 | chủ quán xoá → `pos_xoa_tai_khoan` 1 dòng, sổ ví `xoa_tai_khoan` = −số dư, điểm về 0, gói kết thúc, `nguoi` = chủ quán, lý do có trong sổ; Đối soát `xoa_so_du` = khách tự xoá cùng số dư | VS-XOA-RIENG (viết đường xoá thứ hai không gọi boGiaTri) |
| N14 | xem trước xoá | số GET /khoa-khach/:id = số `/toi/truoc-khi-xoa` cùng khách | — (so bằng) |
| N15 | nhật ký | khoá / mở / xoá → mỗi việc 1 dòng đủ ai, lúc, khách, hạn, lý do; hai lần bấm Mở cùng lúc → 1 dòng `mo`, lần sau 409 | VS-MO-DUA (bỏ điều kiện trong câu INSERT) |
| N16 | nhân viên | chủ quán khoá / xoá quản lý; không tự xoá mình | — |
| K5-1 | khách không khoá dùng App như cũ | cùng kho: khách thường gọi /toi, /don, /nhan-diem → 200 | VS-KHOA-TAT-CA (vị từ luôn đúng) |
| K5-2 | quầy bán khách thường như cũ | đơn có điểm + ví khách thường → 200, điểm cộng | (VS-KHOA-TAT-CA) |
| K5-3 | khách tự xoá trong App như cũ | `thu_XOATK1.js` xanh nguyên (không sửa bài) + ca trong bài mới | — |
| K5-4 | Đối soát không lệch | N13 | — |
| K5-5 | khách được mở khoá dùng lại như cũ | mở → đăng nhập → số dư / điểm như trước khoá | — |
| K5-6 | dữ liệu cũ | kho chưa có dòng `pos_khoa_khach` nào → mọi khách không khoá | — |
| N17 | lý do bắt buộc, ô hạn | thiếu / rỗng / toàn dấu cách / 201 ký tự → 400 `LY_DO_KHONG_HOP_LE` (200 ký tự → 200); ngày hôm qua → 400 `HAN_KHONG_HOP_LE`; hôm nay → `den` = mai 00:00; bỏ trống → `den` null | VS-LYDO (bỏ trim) · VS-HAN-NGAY (không +1 ngày) |
| N18 | nhân viên không thấy lý do | GET /v2/customers (danh sách, tìm, hồ sơ) của khách khoá: có `khoa: true`, KHÔNG có trường lý do / hạn / người khoá (so danh sách khoá BẰNG) | VS-LO-LYDO (thêm ly_do vào dòng) |
| S | sao lưu | bảng có trong BACKUP_TABLES + BANG_KHONG_KHOI_PHUC; khôi phục file cũ (trang Khách hàng) → khách vẫn khoá | BV-SAOLUU |

Đột biến ở `viec/KHOA-KH-1/dot_bien.py` (mỗi tên một dòng, có đối chứng). Ca hai người cùng bấm (luật tiền): N15 (Mở) + chủ quán Khoá cùng lúc với khách
đặt đơn (N9) + chủ quán Xoá hai lần cùng lúc (kế thừa `DA_XOA`).

**Bài cũ có thể đổi:** `thu_HOPDONG_KH.js` (mã lỗi mới trong phần máy đọc — bài tự đọc hợp đồng, không cần sửa nếu chỉ khớp `loi.js`), bài canh danh sách
`BACKUP_TABLES` / `BANG_KHONG_KHOI_PHUC` nếu có danh sách trắng (LUAT §6.7 — sửa đúng dòng, ghi `SỐ CA`). Sẽ chạy bản gốc trên code mới trước khi kết luận (§6.9).

## 7b. Chủ quán thử tay (sau khi gộp, trên điện thoại)
1. Khách hàng → mở một khách thử → "Thêm…" → **Khoá**: chọn ngày mai, lý do "thử", PIN → mở App của khách đó: bị báo "Tài khoản đang tạm khoá".
2. Màn Bán hàng → gõ SĐT khách đó → thấy "🔒 Tài khoản đang khoá", bấm không gắn được → bán như khách lẻ.
3. Quay lại hồ sơ → **Mở khoá** (PIN) → App đăng nhập lại được, số dư / điểm như trước.

Nhật ký `pos_khoa_khach` dựng để màn xem gộp NHAT-KY-1 (việc sau, chưa có trong code — `grep -rn NHAT-KY-1 server client/src` không ra) đọc thẳng; việc
này chỉ hiện lịch sử khoá trong thẻ chủ quán của từng khách.

## 8. Ngân sách (ước lượng)

| Phần | Dòng |
|---|---|
| nang_cap 104 | ~25 |
| khoa_khach/ tinh + duLieu + duong | ~200 |
| khachAuth, kh/index (2 chỗ + tách truocKhiXoa), matKhau, loi, quay, index.js | ~20 |
| orders.js taoDon | ~8 |
| đường quầy mục 4A (10 chỗ theo (a), 12 theo (b)) | ~12–15 |
| xoaTaiKhoan.js (tham số + CHU_TU_DO), docKhach, backup, danhSachQuyen | ~12 |
| client: KhoaKhach.jsx mới + TheKhach + ThanhKhach + Customers | ~170 |
| HOP_DONG_API_KH.md + thư App KH (trong viec/) | ~30 |
| **Code + hợp đồng** | **~470** |
| Bài thử `thu_KHOAKH1.js` + `dot_bien.py` | ~500 |

Code dưới ~600. Cộng bài thử thì ~970 — nếu bạn muốn tách: **KHOA-KH-1a** (máy chủ + App + quầy chặn) và **KHOA-KH-1b** (màn chủ quán + nhãn quầy).
Đề xuất: KHÔNG tách (1b không có máy chủ thì chủ quán không có nút khoá).

## 9. Câu hỏi cho chủ quán (mỗi câu có đề xuất)

- **(Báo, không hỏi) Xin mã đăng nhập** — làm đúng chốt "không xin mã được" mà KHÔNG lộ "số này bị khoá" cho người lạ: `xin-ma` với SĐT của khách đang
  khoá KHÔNG tạo / gửi mã nhưng trả câu y hệt như thường (luật A5 hiện có: câu trả lời không phụ thuộc SĐT); cấp mã ở quầy → 403 (nhân viên đã thấy nhãn);
  mã đúng / mật khẩu đúng ở bước đăng nhập → 403 `TK_BI_KHOA`. Ca N6b.
- **Q2 — Đường quầy khác (bảng 4A).** Hai cách:
  (a) **chặn việc khách ĐỨNG Ở QUẦY làm** — mọi lối tạo đơn (`taoDon`), nạp tay, nhập gift card, nhận điểm mã bill, mã khách mới, đổi quà (2 cửa),
  đặt PIN khách, cấp mã đăng nhập App, thu nợ đơn cũ (10 chỗ); việc chủ quán / quản lý tự quyết có PIN (chỉnh ví tay, Việc: chỉnh ví · Kim Cương ·
  tặng tay, cấp / thu hồi hạng) KHÔNG chặn — người có PIN đã biết khách đang khoá.
  (b) "tài khoản đứng yên" — chặn cả 12 dòng 4A.
  **Đề xuất (a)** — ít chỗ hơn, đủ chốt 3 ("quầy không cộng điểm, không trừ ví / gói / voucher"). Cả hai cách KHÔNG chặn bảng 4B (huỷ / hoàn đơn cũ, đền bù,
  tiền khách chuyển về sau khi phiên hỏng) — để tiền khách "giữ nguyên". Nạp tiền / mua gói (phiếu hỏi): nạp bị chặn; gói đang tạm ngưng toàn quầy.
- **Q3 — Thưởng giới thiệu cho người mời đang khoá** (`orders.js:1481` → `chotDonDau` `gioiThieu.js:111` phát voucher `:128`). **Đề xuất:** vẫn phát (bạn của
  khách mua — không phải bán cho người bị khoá; voucher nằm trong tài khoản, dùng được khi mở khoá, như tiền giữ nguyên).
- **Q4 — Bản mẫu giao diện.** Nhãn "🔒 Tài khoản đang khoá" ở ô Tìm khách là thêm vào màn Bán hàng (bản vẽ đã chốt `ban_mau_pos/`, không nằm trong Phạm vi).
  **Đề xuất:** làm theo phiếu (bạn đã chốt hành vi), KHÔNG sửa bản mẫu trong việc này, ghi Phát hiện để chat thêm vào bản mẫu sau.
- **Q5 — Sao lưu.** **Đề xuất:** nhật ký khoá sao lưu được, KHÔNG khôi phục bằng file vào máy đang bán (file cũ không mở khoá ngầm); máy trống thì chép theo.
- **Q6 — Tên ★ quyền thêm `qt_xoa_tk_khach`.** Hiện tên "Xoá tài khoản khách" nhưng chỉ mở danh sách "khách đã tự xoá" + công tắc cho khách tự xoá. Có
  việc này, quản lý được trao dễ tưởng mình xoá được. **Đề xuất:** đổi chữ hiển thị thành "Xem khách đã tự xoá + công tắc cho khách tự xoá trên App"
  (không đổi mã, không đổi quyền).
- **Q8 — Ví mẹ / con (phiếu: "kế hoạch nêu, chủ quán duyệt").** **Đề xuất:** khoá MẸ → con không trừ được ví mẹ (máy chủ 403; quầy thấy ví mẹ = 0 vì
  `docKhach` trả `parent_balance: 0` + `parent_khoa: true` cho dòng con → màn Thu tiền tự không mời trừ ví mẹ, không sửa ThuTien), con vẫn dùng tài khoản riêng.
  Khoá CON → con bán như khách lẻ, ví mẹ không đổi. Xoá mẹ đang có con / con đang dùng ví mẹ → bị chặn `TK_GIA_DINH` như khách tự xoá (gỡ ở quầy trước).
- **Q7 — PIN khi mở khoá.** Phiếu ghi PIN khi khoá / xoá. **Đề xuất:** Mở khoá cũng cần PIN chủ quán (một cách làm cho cả ba nút).

Ghi thêm (không cần trả lời, chỉ báo): khách đang khoá không tự xoá được trong App (không đăng nhập được) → nhờ quán, chủ quán xoá ở hồ sơ.
Mở khoá xong khách phải đăng nhập lại (token cũ đã hết hiệu lực lúc khoá).

## 10. Song song / CHƯA KIỂM
- Người gác chặn `git ls-remote` và `gh` → máy KHÔNG đọc được nhánh `viec/*` / PR đang mở (LUAT §9.3). Phiếu nêu OTP-QUAY-2, TIEN-THUA-2, CT-1b, MANKHACH-3
  cùng đụng màn Bán hàng / `/api/kh` → số bước nâng cấp (104), `PHIEN_BAN` (67) có thể trùng — chat xếp thứ tự gộp, máy đổi số khi được báo.
- App KH phải xử lý `TK_BI_KHOA` (403 — App hiện chỉ đăng xuất theo 401 `KH_TOKEN_SAI`): nháp thư `viec/KHOA-KH-1/thu_app_kh.md`. Trước khi App cập nhật,
  App cũ nhận 403 ở mọi thao tác (bị chặn đúng, nhưng chưa tự đăng xuất).
