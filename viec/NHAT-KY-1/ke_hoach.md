# NHAT-KY-1 — kế hoạch (CHỜ DUYỆT)

> Nói ngắn: thêm MỘT màn "Nhật ký hoạt động" chỉ chủ quán mở. Màn **đọc gộp** từ các sổ đã có (nhật ký cài đặt, trao quyền, cấp mã App, hoàn
> tiền, huỷ đơn, sổ ví, Cần duyệt, PIN khách, ngày sinh, xoá tài khoản…). Chỉ hai việc hôm nay CHƯA có chỗ ghi — **sửa thông tin khách** và
> **đăng nhập nhân viên** — thì thêm một bảng ghi nhỏ, ghi qua MỘT hàm chung. Chỉ đọc, không sửa / xoá được; không bao giờ hiện mã, mật khẩu, PIN.

Mọi số dòng dưới đây đọc trong lượt này (24.12) ở HEAD `335b6f5`.

## 1. Kiểm kê nguồn — đã có chỗ ghi (gom, không làm bản thứ hai — phiếu luật 2)

| # | Việc trên màn (nhóm lọc) | Nguồn ĐÃ CÓ | Ai · lúc | Chỗ ghi (đã đọc) |
|---|---|---|---|---|
| S1a | Đổi cài đặt (`cai_dat`) | `pos_nhat_ky_cai_dat`, cửa ≠ nhân viên / quyền | `ai` · `luc` | `utils/nhatKyCaiDat.js:131-145` (`boc`) — bí mật đã thành "đã đổi" lúc ghi (`BI_MAT` dòng 19) |
| S1b | Tài khoản nhân viên: tạo · đổi vai · **khoá / mở khoá** (`is_active`) · đặt lại mật khẩu · **xoá** · đổi PIN chủ quán · đổi mật khẩu của mình (`tai_khoan_nv`) | `pos_nhat_ky_cai_dat` cửa `nhan_vien`, `pin_chu_quan`, `mat_khau_cua_minh` | như trên | `routes/users.js:25-26` (`nkNv`), 118, 173, 211, 337; PIN chủ quán `routes/membership.js:21-22, 65`; mật khẩu của mình `routes/auth.js:144-146` |
| S1c | "Ai được làm gì" (`quyen`) | `pos_nhat_ky_cai_dat` cửa `quyen` | như trên | `routes/users.js:29-37` (`nkQuyen`), 264 |
| S2 | ★ Trao / thu quyền thêm · đặt / đặt lại PIN duyệt (`quyen`) | `pos_quyen_them_nk` | `ai` · `luc` | `utils/quyenThem.js:72-73` (`ghiNkQuyenThem`); `routes/users.js:352-395` |
| S3 | Cấp mã đăng nhập App ở quầy (`ma_app`) | `pos_kh_ma_dang_nhap` `nguon = 'quay'` | `cap_boi` · `tao_luc` | `utils/maKhach.js:107-112` (`capMaQuay`) — KHÔNG đọc cột `ma_bam` |
| S4 | Khách tự xoá tài khoản trên App (`tai_khoan_kh`) | `pos_xoa_tai_khoan` | "Khách (App)" · `luc` | `utils/xoaTaiKhoan.js:267` (chỉ id + số đã bỏ, không SĐT) |
| S5 | Xoá khách nhập nhầm ở quầy (`tai_khoan_kh`) | `pos_sync_logs` `type = 'xoa_khach'` | `created_by` · `created_at` | `routes/registrations.js:229` |
| S6 | Hoàn tiền (có duyệt, HOAN-TIEN-2) (`hoan_tien`) | `pos_hoan_tien` | `nguoi` · `luc` | `hoan/duLieu.js:117-119` — KHÔNG đọc `tai_khoan`, `anh` |
| S7 | Hoàn ví đường cũ — duyệt / từ chối (`hoan_tien`) | `pos_refund_requests` `status = 'approved'`, hoặc `'rejected'` TRỪ hai lần máy tự từ chối (`rejection_reason` = 'Đơn đã huỷ' — `orders.js:2078`; = 'Đơn đã hoàn tiền có duyệt — …' — `hoan/duLieu.js:123`: việc thật đã hiện ở S8 / S6) | `processed_by` · `processed_at` | `routes/refunds.js:163, 219` |
| S8 | Huỷ đơn (gồm đánh dấu đơn thử) (`huy_don`) | `pos_orders` `status = 'cancelled'` | `cancelled_by` · `cancelled_at` | `routes/orders.js:1998`; `utils/danhDauThu.js:3` |
| S9 | Chỉnh ví tay · nạp / cộng ví tay · đền vào ví (`vi_diem`) | `pos_balance_transactions`: `type IN ('adjust', 'compensation')`; `type = 'topup' AND order_id IS NULL AND created_by NOT IN` tên cổng tiền về (`TEN_CONG`, `utils/congQr.js:9`) — nhân viên đã xoá tài khoản vẫn còn lịch sử | `created_by` · `created_at` | `routes/wallets.js:234-253` (adjust), 201-221 (nạp tay), `routes/thanh-toan.js:48` (cộng ví tay khi hết hàng), `routes/damages.js:237` (đền) |
| S10a | Tặng điểm / voucher tay — lần làm / duyệt (`vi_diem`) | `pos_yeu_cau` `loai = 'tang_tay' AND trang_thai = 'duyet'` | `nguoi_xu_ly` · `xu_ly_luc` | `viec/duLieu.js:236-242`, `viec/tangTay.js:45-60` (làm thẳng và duyệt đều qua đây) |
| S10b | Duyệt / từ chối việc khác (Kim Cương, huỷ / in gift card, làm lại ly; mọi lần từ chối, kể cả từ chối tặng tay) (`duyet`) | `pos_yeu_cau` `trang_thai IN ('duyet', 'tu_choi')` (KHÔNG `het_han` — không người; KHÔNG `het_hieu_luc` — người là người huỷ đơn, đã hiện ở S8 — `viec/duLieu.js:90-91, 365-380`), TRỪ `giao_viec`, `phieu_kho`, lần duyệt `tang_tay` (S10a), và lần **duyệt** của `chinh_vi` · `hoan_tien` · `huy_hoan_ngoai_may` (đã hiện ở S9 / S6 / S8 — không hiện hai dòng một việc) | `nguoi_xu_ly` · `xu_ly_luc`, chi tiết "xin: <người xin>" | `viec/duLieu.js:295, 307, 385`; `viec/tinh.js:10-29` |
| S11 | PIN / mật khẩu App của khách: đặt · đổi · xoá (`sua_khach`) | `pos_nhat_ky_pin` | `nguoi` · `luc` | `utils/pinKhach.js:43, 69`; `utils/matKhauKhach.js:91` |
| S12 | Sửa ngày sinh khách (`sua_khach`) — gồm khách tự nhập trong App (cùng `datNgaySinh`; người hiện "Khách (App)") | `pos_ngay_sinh_sua` | `boi` · `luc` | `routes/chuong-trinh.js:103` (datNgaySinh); KHÔNG hiện ngày cũ / mới |

**Chưa có chỗ ghi** (grep `UPDATE pos_customers` + `last_login` trong lượt này):
- **Sửa thông tin khách ở quầy** — 9 cửa, không cửa nào ghi ai sửa (trừ ngày sinh S12, PIN S11):
  `routes/customers.js:385` (PUT /:id — tên, ghi chú, gia đình), `:446` (PUT /:id/discount — ghi chú khách), `:520` (POST /:id/children — thêm người nhận);
  `routes/customers-v2.js:93` (PUT /:phone/address), `:121` (PUT /:phone/discount), `:201` (PUT /:phone/ho-so — email, giới tính, hoá đơn),
  `:238` (POST /:phone/dia-chi), `:247` (PUT /:phone/dia-chi/:id); `routes/registrations.js:175` (PUT /:id — sửa đăng ký, ghi cả khách dòng 198).
- **Đăng nhập nhân viên** — `routes/auth.js:80-84` chỉ ghi đè `last_login` (không có lịch sử).
- **Không đọc (ngoài danh sách bắt buộc):** `pos_order_log` (thu tiền sau · đổi cách trả · làm lại — `utils/nhatKyDon.js:17`) — là sổ của từng đơn, đã xem ở chi tiết đơn.
- **Khoá / đình chỉ tài khoản khách** — chưa có tính năng (KHOA-KH-1 thêm). **Cấp mã kiểu mới** — OTP-QUAY-2. → chỗ nối ở mục 4.

## 2. Phương án

### Phần A — đọc gộp nhiều sổ
- **A1 (chọn) — mỗi nguồn một câu đọc nhỏ, chạy song song, trộn ở máy chủ.** Danh sách `NGUON` (một mảng, mỗi phần tử: bảng, cột giờ, cột người,
  cột SĐT / mã đơn để tìm, điều kiện, hàm ra dòng). Mỗi câu `ORDER BY <giờ> DESC, id DESC LIMIT 51`, có điều kiện ngày + con trỏ; trộn theo
  (giờ, thứ tự nguồn, id) giảm dần, lấy 50. ~13 câu `Promise.all` (mỗi bảng một câu) — mỗi câu chạm cột giờ có chỉ mục hoặc bảng nhỏ. ~170 dòng.
- **A2 — một câu `UNION ALL`.** Một lượt gọi Turso, nhưng 16 nhánh phải ép cùng số cột, con trỏ ba khoá viết trong SQL → khó đọc, khó thêm nguồn
  (OTP-QUAY-2 / KHOA-KH-1 sẽ thêm). ~150 dòng, rủi ro cao hơn. **Không chọn:** A1 dài hơn ~20 dòng nhưng mỗi nguồn đọc được riêng, thêm nguồn = thêm
  một phần tử (tiêu chí 7).
- **A3 — ghi đôi: mọi chỗ ghi cũ ghi thêm vào một bảng mới.** Trái luật 2 của phiếu (bản thứ hai). Loại.

Con trỏ (tải dần, không trùng / sót khi hai dòng cùng giây): khoá sắp xếp = (`luc`, `hang` = vị trí nguồn trong `NGUON`, `id`). Với nguồn hạng h,
con trỏ (L, H, I): h < H → `luc <= L`; h = H → `luc < L OR (luc = L AND id < I)`; h > H → `luc < L`. Dựng bằng JS, tham số `?` — không ghép chuỗi người dùng.

### Phần B — ghi việc chưa có chỗ ghi
- **B1 (chọn) — một bảng chỉ-thêm `pos_nhat_ky_hoat_dong` (id, luc, ai, vai_tro, loai, khach_sdt, chi_tiet) + MỘT hàm `ghi(tx, req, { loai, khach_sdt, chi_tiet })`
  gọi TRONG giao dịch của thao tác.** Cửa đang dùng `run` trần đổi sang `trongGiaoDich` qua hàm bọc `boc(req, opts, lam)` (khuôn `nk.ghi`,
  `utils/nhatKyCaiDat.js:146`): lỗi ghi nhật ký = rollback cả lần sửa (không có lần sửa "lọt" nhật ký).
  **Bốn cửa đi qua hàm dùng chung với App** (soát kế hoạch, nặng): `soDiaChi.them` / `sua` / `datTuChuoiCu` TỰ mở giao dịch (`utils/soDiaChi.js:92-93, 114, 130, 168`)
  và `hoSoKhach.ghiHoaDon` dùng `run` trần (`utils/hoSoKhach.js:49-51`). Cách vá: (i) `soDiaChi` — thêm khoá `sauKhi(tx)` vào ĐỐI TƯỢNG TUỲ CHỌN sẵn có
  (`{ choViTri }`), gọi trong giao dịch trước commit, chỉ khi kết quả không lỗi; App (`routes/kh/diaChi.js:33-35`, `kh/index.js` dùng `datTuChuoiCu`) không truyền →
  y như cũ; (ii) `ghiHoaDon(phone, hd, nguoi, csdl = { run })` — tham số MẶC ĐỊNH, lời gọi cũ không đổi dạng (KHUON bổ sung 11.11); cửa `PUT /:phone/ho-so`
  gom câu UPDATE + ghiHoaDon + dòng nhật ký vào MỘT `trongGiaoDich`. Mỗi đường App một ca "phải KHÔNG đổi" (K5).
  Sửa thông tin khách ghi **TÊN ô đã đổi** (vd "tên · ghi chú"), KHÔNG ghi giá trị (Q2) — so ảnh chụp dòng `pos_customers` trước / sau, không đổi
  gì thì không ghi. Cửa sổ địa chỉ / hoá đơn (bảng khác) ghi nhãn cố định ("thêm địa chỉ", "sửa thông tin xuất hoá đơn"). ~60 dòng (hàm) + ~50 dòng (9 cửa + `soDiaChi` / `hoSoKhach` + đăng nhập).
- **B2 — ghi sau khi sửa, ngoài giao dịch, nuốt lỗi** (khuôn `nhatKyDon` không tx). Ít dòng hơn ~10, nhưng mất dòng im lặng (K7, KHUON bổ sung 12–14.11:
  "lỗi bị nuốt im lặng cũng là lỗi giấu"). Loại.

### Phần C — màn
- **C1 (chọn)** `client/src/pages/QuanLy/NhatKyHoatDong.jsx` (một file, ~120 dòng): ô tìm · chọn người · chọn loại · ngày (mặc định "Hôm nay" do MÁY CHỦ
  quyết khi không gửi ngày) · danh sách mới trước · "Xem thêm". Mỗi dòng: giờ · người · việc · đối tượng (bấm mở: đơn → `/orders?code=&ngay=`, khách →
  `/customers?phone=`, Cần duyệt → `/viec`) · chi tiết. Máy chủ trả chữ sẵn → màn mỏng. Gọi máy chủ bằng `api.get` của `utils/api.js` (file đó NGOÀI Phạm vi,
  dùng `api` đã xuất, không sửa). Nút ở Cài đặt › nhóm Nhân viên (`menu.js`, `quyen: 'chi_chu_quan'`), đường `/nhat-ky-hoat-dong` trong `App.jsx` bọc
  `CanQuyen quyen="chi_chu_quan"`. Build `client/dist`.
- **C2** — gộp vào màn Nhật ký Cài đặt (thêm tab). Màn đó quản lý có quyền `xem_nhat_ky_cai_dat` mở được → phải chặn từng tab; đụng màn đang chạy (K5). Loại.

## 3. Cấu trúc file (LUAT §3 "mục nghiệp vụ mới") — ước lượng

| File | Việc | ~dòng |
|---|---|---|
| `server/nang_cap/108_nhat_ky_hoat_dong.js` | tạo bảng + chỉ mục (`luc`), (`loai`, `luc`); chỉ THÊM | 20 |
| `server/nhat_ky/duLieu.js` | `NGUON` (13 câu đọc — mỗi bảng MỘT câu: S1a/b/c một câu nhãn theo `cua`, S10a/b một câu nhãn theo `loai`), `docTrang`, `ghi`, `boc` | 175 |
| `server/nhat_ky/tinh.js` | hàm thuần: nhãn loại, chữ một dòng theo nguồn, che bí mật (lớp hai), dựng con trỏ, ảnh chụp → tên ô đổi | 100 |
| `server/nhat_ky/duong.js` | `GET /api/pos/nhat-ky-hoat-dong` (chỉ chủ quán) — KHÔNG có cửa ghi / sửa / xoá | 35 |
| `server/index.js` | mount 1 dòng | 1 |
| `server/routes/auth.js` | ghi `dang_nhap` khi đăng nhập ĐÚNG (sai không ghi) | 3 |
| `server/routes/customers.js`, `customers-v2.js`, `registrations.js` · `utils/soDiaChi.js` · `utils/hoSoKhach.js` | 9 cửa sửa khách + móc `sauKhi` / tham số `csdl` | 50 |
| `server/utils/quyenThem.js` | chú thích dòng 4 (danh sách mục 7) thêm "màn Nhật ký hoạt động" — phiếu luật 1 | 1 |
| `server/routes/backup.js` | bảng mới: sao lưu được · KHÔNG khôi phục · chỉ chủ quán thấy tên (khuôn `pos_quyen_them_nk` dòng 112, 238, 264) | 3 |
| `server/utils/xoaTaiKhoan.js` | `BANG_AN_DANH` thêm `{ bang: 'pos_nhat_ky_hoat_dong', sdt: ['khach_sdt'] }` (khách tự xoá → SĐT trong nhật ký thành `XOA-<id>`) | 1 |
| `server/utils/donThu.js` | `BANG_KHONG_DON` thêm bảng mới (dọn dữ liệu thử không xoá nhật ký) | 1 |
| `client/src/pages/QuanLy/NhatKyHoatDong.jsx` · `menu.js` · `App.jsx` | màn + nút + đường | 125 |
| **Cộng code** | | **~515** (< 600 — không tách) |
| `cong_cu/thu_NHATKY1.js` | bài thử (khuôn `thu_QUYENTHEM1.js`: router thật, kho tạm, HTTP thật) | ~450 |
| `kiem_tra_truoc_khi_giao.js` | THÊM một dòng `chayBaiThat('cong_cu/thu_NHATKY1.js', MT_SACH)` | 1 |
| `viec/NHAT-KY-1/dot_bien.py` | đột biến VS- / BV- | ~80 |

Số bước `108`: không đọc được nhánh OTP-QUAY-2 / KHOA-KH-1 / QUYEN-THEM-2 (người gác chặn `ls-remote`, `gh`) → bỏ trống 104–107 để khỏi trùng (Phát hiện).

## 4. Chỗ nối cho OTP-QUAY-2 / KHOA-KH-1 / QUYEN-THEM-2
- Việc mới **có sổ riêng** → thêm MỘT phần tử vào `NGUON` (`server/nhat_ky/duLieu.js`) + nhãn ở `tinh.js`; bài thử thêm một ca "nguồn hiện đúng".
- Việc mới **không có sổ** (vd khoá / mở khoá khách) → gọi `require('../nhat_ky/duLieu').ghi(tx, req, { loai: 'khoa_khach', khach_sdt, chi_tiet })` trong giao dịch
  của thao tác + thêm `khoa_khach` vào bảng nhãn `LOAI` của `tinh.js` (nhóm lọc `tai_khoan_kh`). Không đặt sẵn mã chưa dùng (không code chết).
- QUYEN-THEM-2 đổi luồng duyệt: nếu thêm trạng thái mới ở `pos_yeu_cau` thì sửa điều kiện S10 — bài thử S10 sẽ đỏ nếu quên (ca "từ chối" / "duyệt").

## 5. Ảnh hưởng (LUAT §9.1 — grep tên thật trong lượt này)
**ĐỔI:** thêm bảng `pos_nhat_ky_hoat_dong` (bước 108); thêm cửa `GET /api/pos/nhat-ky-hoat-dong`; 9 cửa sửa khách + `POST /auth/login` ghi thêm MỘT dòng trong
cùng giao dịch; `backup.js` / `xoaTaiKhoan.js` / `donThu.js` biết bảng mới; menu Cài đặt thêm một nút chỉ chủ quán thấy.

**PHẢI GIỮ NGUYÊN (mỗi thứ một ca K5):**
- Mọi sổ nguồn S1–S12: KHÔNG ghi, KHÔNG sửa, KHÔNG xoá dòng nào (màn chỉ `SELECT`); `nhatKyCaiDat.js` không đổi một dòng — màn Nhật ký Cài đặt,
  nút Khôi phục, giữ 12 tháng chạy như cũ.
- 9 cửa sửa khách: cùng mã trạng thái, cùng thân trả lời, cùng quyền (`sua_khach`, `manage_settings`…) — chỉ thêm dòng nhật ký khi THÀNH CÔNG; lỗi 4xx không ghi.
- Đăng nhập: cùng câu trả lời, cùng bộ đếm sai (`giuLuot` / `dangNhapDung`), sai mật khẩu / tài khoản khoá không ghi dòng.
- Hợp đồng `/api/kh` không đổi (không cửa `/api/kh` nào bị sửa) → không tăng `PHIEN_BAN`.
- Sao lưu: file cũ (không có trang bảng mới) khôi phục như cũ; bảng mới không bao giờ bị file ghi đè.
- Xoá tài khoản khách: mọi bảng khác ẩn danh như cũ; thêm đúng một bảng.
- Đối soát / báo cáo / tiền / điểm: không chạm (chỉ đọc `pos_balance_transactions`, `pos_hoan_tien`, `pos_orders`).
- Màn Bán hàng / bản mẫu `ban_mau_pos/`: không chạm.

## 6. Ca thử — ánh xạ 1-1 với `## Nghiệm thu` (`cong_cu/thu_NHATKY1.js`)

**NT1 — bài thử đỏ trên gốc → xanh.** Trên gốc cửa chưa có → mọi ca dưới đỏ (404). Ghi `bang_chung_do.txt` + `SỐ CA`.

**NT2 — quản lý / nhân viên gọi thẳng API → 403.**
- Q1 chủ quán → 200 · Q2 quản lý không quyền thêm → 403 `CHI_CHU_QUAN` · Q3 quản lý có ĐỦ 14 quyền thêm + ô `xem_nhat_ky_cai_dat` → 403 (mục 7: không trao) ·
  Q4 nhân viên (ghi tay đủ mã vào cột) → 403 · Q5 không vé → 401 · Q6 `PUT` / `DELETE` / `POST` vào `/nhat-ky-hoat-dong` → không có cửa (404), bảng không đổi (chỉ đọc).

**NT3 — mỗi nguồn một ca có dòng hiện đúng** (người · việc · đối tượng · chi tiết; đi đường THẬT khi dựng được, còn lại chèn đúng dạng của hàm ghi — ghi rõ ở CHƯA KIỂM):
- S1a đổi Giờ vàng qua `PUT /settings` · S1b tạo nhân viên, khoá, mở khoá, đặt lại mật khẩu, xoá qua `/users` (đổi mật khẩu hiện "đã đổi", KHÔNG có băm) ·
  S1b thêm: đổi vai, đổi PIN chủ quán (`/membership/pin-chu-quan`), đổi mật khẩu của mình (`PUT /auth/password`) — đều "đã đổi", không giá trị ·
  S1c đổi một ô "Ai được làm gì" · S2 trao + thu ★ quyền thêm, quản lý tự đặt PIN duyệt (`POST /users/toi/pin-duyet`), chủ quán đặt lại PIN duyệt · S3 `POST /kh/cap-ma` (chuỗi trả về KHÔNG có mã 6 số vừa cấp) ·
  S4 khách tự xoá (gọi `xoaTaiKhoan`) · S5 xoá đăng ký nhập nhầm qua `DELETE /registrations/:id` (thân trả lời KHÔNG chứa `details` JSON — trong đó có `qr_code`, `registrations.js:42-43`) · S6 hoàn tiền (thân trả lời KHÔNG có số tài khoản `tai_khoan`) · S7 duyệt + từ chối hoàn ví cũ; huỷ đơn có yêu cầu hoàn ví đang chờ → MỘT dòng (huỷ), không thêm dòng "từ chối" ·
  S8 huỷ đơn (người, lý do, mã đơn bấm mở được) · S9 `POST /wallets/adjust` + `POST /wallets/topup` + cộng ví tay khi hết hàng (`thanh-toan.js:48`) + đền vào ví (và một dòng `topup` của cổng tiền về — người là `tingee` — KHÔNG hiện; dòng nạp tay của nhân viên ĐÃ XOÁ tài khoản vẫn hiện) ·
  S10a tặng điểm tay · S10b từ chối một yêu cầu (kể cả từ chối tặng tay); duyệt chỉnh ví KHÔNG ra hai dòng; yêu cầu `het_han` / `het_hieu_luc` KHÔNG hiện · S11 xoá PIN khách · S12 sửa ngày sinh (không lộ ngày) ·
  bảng mới: sửa khách (mỗi cửa trong 9 cửa một ca — K4) + đăng nhập.
- Gom (luật 2): làm đủ các việc S1–S12 → bảng mới KHÔNG thêm dòng nào (chỉ sửa khách / đăng nhập mới ghi).
- Che bí mật lớp hai: dòng nhật ký cài đặt cũ có khoá `password` / `pin_bam` mà giá trị chưa che → màn hiện "đã đổi".

**NT4 — K5: màn nhật ký cũ chạy như cũ.** `GET /nhat-ky-cai-dat` (chủ quán; quản lý có ô) cùng số dòng, cùng cờ `khoi_phuc_duoc` trước / sau khi màn mới đọc;
khôi phục một dòng Giờ vàng vẫn chạy; số dòng mọi bảng nguồn trước = sau khi gọi màn mới (băm bảng). 9 cửa sửa khách: thân trả lời khớp bản gốc; gửi sai (400) → không dòng.
Đăng nhập sai → không dòng; đăng nhập đúng → đúng một dòng.

**NT5 — truy vấn có giới hạn trang.** Gài bộ đếm vào `database.query`: mọi câu đọc nguồn có `LIMIT`, không câu nào đọc quá 51 dòng; dựng 130 dòng → trang 1 có 50 +
`con_nua`, trang 2 / 3 nối đúng, không trùng không sót (có nhóm dòng CÙNG giây ở nhiều nguồn để thử con trỏ). Mặc định không gửi ngày = hôm nay theo giờ máy chủ
(dòng hôm qua không hiện). Lọc người · loại · ngày · ô tìm (tên nhân viên, SĐT khách, tên khách, số đơn) mỗi thứ một ca + ca "không khớp → rỗng".

**NT6 — 1–3 thao tác thử tay** (ghi `trang_thai.md`): (1) chủ quán mở Cài đặt › Nhân viên › Nhật ký hoạt động, thấy dòng "đăng nhập" của chính mình hôm nay;
(2) sửa ghi chú một khách rồi quay lại màn, thấy "Sửa thông tin khách · ghi chú", bấm tên khách mở đúng khách; (3) đăng nhập bằng tài khoản quản lý: không thấy nút.

**Tĩnh:** `menu.js` nút có `quyen: 'chi_chu_quan'`; `App.jsx` đường bọc `CanQuyen quyen="chi_chu_quan"`; màn không có `fetch` (bánh cóc). Dựng màn thật bằng esbuild
(khuôn `thu_QUYENTHEM1.js` dòng 51-75, `dungMan`) để khoá nhánh vẽ: dòng có liên kết đơn / khách, nút "Xem thêm" chỉ khi `con_nua`.

**Đường song song cần canh (K4):** 9 cửa sửa khách (đủ danh sách mục 1 — ca riêng từng cửa); mọi cửa đọc nhật ký chỉ chủ quán (`/backup/info` tên bảng mới → khuôn
`BANG_CHI_CHU_XEM`); mọi đường ẩn danh (`xoaTaiKhoan`, `chayLaiAnDanh` khi khôi phục — qua `BANG_AN_DANH` dùng chung).

**Luồng hợp lệ phải KHÔNG bị chặn (K5):** chủ quán xem; quản lý / nhân viên sửa khách, đăng nhập, đổi cài đặt, trao quyền như hôm nay; khôi phục sao lưu file cũ;
khách tự xoá tài khoản; dọn đơn thử. Mỗi luồng một ca ở NT4 / NT3.

**Hai người cùng bấm:** việc không ghi tiền; dòng nhật ký nằm trong giao dịch của thao tác → hai lần sửa cùng lúc = hai dòng, không cần khoá riêng. Không có ca riêng (ghi CHƯA KIỂM).

**Đột biến** (`dot_bien.py`, mỗi cái một dòng tên nguyên chuỗi): `BV-CONG` (bỏ cổng chủ quán) · `VS-CONG-QL` (cho cả quản lý) · `VS-CONG-QT` (cổng theo `qt_khoi_phuc`) ·
`BV-LIMIT` (bỏ LIMIT một nguồn) · `VS-CON-TRO` (cùng hạng dùng `<=` → trùng dòng) · `BV-CHE` (bỏ che lớp hai) · `BV-NGUON-S3` / `-S8` / `-S9` (bỏ một nguồn) ·
`VS-S10-HAI-DONG` (bỏ điều kiện loại trừ → duyệt chỉnh ví ra hai dòng) · `BV-GHI-<cửa>` cho từng cửa sửa khách + `BV-GHI-DANG-NHAP` · `VS-GHI-TRUOC-KIEM` (ghi cả khi 400) ·
`VS-DANG-NHAP-SAI` (ghi cả khi sai mật khẩu) · `BV-AN-DANH` · `BV-NGAY-MAC-DINH` (bỏ mặc định hôm nay) · `VS-MA-APP` (đọc cả `ma_bam`) · `VS-S7-TU-TU-CHOI` (bỏ điều kiện loại hai lần máy tự từ chối) · `VS-S10-HET-HIEU-LUC` (nhận mọi trạng thái đã chốt) ·
`VS-S9-NHAN-VIEN` (lọc theo tài khoản đang có thay vì loại tên cổng) · `BV-SAU-KHI-DIA-CHI` / `BV-CSDL-HOA-DON` (bỏ móc — cửa quầy mất dòng, App không đổi).

## 7. Rủi ro
- 13 câu song song mỗi lần mở màn: Turso chịu được (mỗi câu ≤ 51 dòng, có điều kiện ngày); đo thời gian ở bài thử, ghi số vào `trang_thai.md`.
- Sổ nhật ký cài đặt tự xoá sau 12 tháng (`GIU_THANG`, `nhatKyCaiDat.js:18`) → dòng cài đặt / tài khoản nhân viên cũ hơn 12 tháng không còn trên màn. Không đổi (Q3).
- Mã cấp ở quầy bị xoá khi khách tự xoá tài khoản / dọn đơn thử (`xoaTaiKhoan.js:195`, `donThu.js:46`) → dòng "cấp mã" của số đó mất theo. Chấp nhận (gom, không bản thứ hai).
- Cửa `/registrations/:id` PUT và `/customers/:id/children` là đường cũ — vẫn bọc ghi (K4), không đổi hành vi.

## 8. Câu hỏi cho chủ quán (mỗi câu có đề xuất — chỉ cần trả "đồng ý" hoặc chọn khác)
- **Q1 · Đăng nhập nhân viên** hôm nay KHÔNG có sổ (chỉ lưu lần cuối). Đề xuất **A:** ghi mỗi lần đăng nhập ĐÚNG (không ghi lần gõ sai). B: không ghi đăng nhập.
- **Q2 · Sửa thông tin khách ghi gì?** Đề xuất **A:** chỉ ghi TÊN ô đã sửa ("tên · địa chỉ"), không ghi chữ cũ / mới — đỡ chép dữ liệu riêng của khách thêm một chỗ,
  khách xoá tài khoản thì chỉ cần thay SĐT. B: ghi cả cũ → mới (phải xoá trắng khi khách xoá tài khoản).
- **Q3 · Giữ bao lâu?** Bảng mới (sửa khách, đăng nhập) đề xuất **giữ hết** (nhỏ, chỉ thêm). Dòng cài đặt vẫn theo sổ cũ — 12 tháng (không đổi luật NHATKY-CAIDAT-1).
- **Q4 · Cấp / thu hồi Kim Cương làm thẳng ở quầy** (không qua Cần duyệt) không có trong danh sách bắt buộc. Đề xuất **để việc sau**; lần duyệt qua Cần duyệt vẫn hiện (S10b).
- **Q5 · Khách tự sửa thông tin trong App** (tên, địa chỉ, PIN) — đề xuất **không đưa vào** (màn là "nhân viên làm gì"); riêng PIN / mật khẩu đã có sổ thì vẫn hiện, người ghi "khách".
- **Q6 · Sao lưu:** bảng mới nằm trong file sao lưu, KHÔNG khôi phục từ file, chỉ chủ quán thấy tên trong danh sách sao lưu (như nhật ký trao quyền). Đề xuất **đồng ý**.

## 9. Soát kế hoạch (agent phụ chỉ đọc, 24.12) — đã sửa vào các mục trên
- Phạm vi: không ra ngoài. Nhẹ: phiếu luật 1 "thêm vào mục 7" → sửa chú thích `quyenThem.js:4` (trong Phạm vi); khoá thật là ca Q3 (quản lý đủ 14 mã → 403).
- Ngắn hơn: gộp mỗi bảng một câu (16 → 13 câu, ~−15 dòng) — đã nhận. Bỏ ghi đăng nhập: chờ Q1.
- Ca còn thiếu → đã thêm: PIN chủ quán (ở `membership.js`, không phải `users.js`), đổi vai, mật khẩu của mình, quản lý tự đặt PIN duyệt, cộng ví khi hết hàng,
  gom (S1–S12 không ghi bảng mới), không lộ `details` của S5 / `tai_khoan` của S6.
- Nặng 1 (đã kiểm `soDiaChi.js:92-168`, `hoSoKhach.js:49-51`): bốn cửa không "một dòng" được → móc `sauKhi` / tham số `csdl` mặc định, ước lượng +20 dòng.
- Nặng 2 (đã kiểm `orders.js:2076-2080`, `hoan/duLieu.js:121-124`): S7 loại hai lần máy tự từ chối.
- Nặng 3 (đã kiểm `viec/duLieu.js:90-91, 365-380`): S10 chỉ `duyet` / `tu_choi`.
- Nhẹ: S9 thêm `compensation`, lọc bằng loại tên cổng; S12 gồm khách tự nhập (ghi rõ); `pos_order_log` ghi lý do không đọc; xoá nhân viên / đổi vai ra một dòng
  S1b + mỗi quyền thêm bị thu một dòng S2 — đúng sự thật, giữ.
