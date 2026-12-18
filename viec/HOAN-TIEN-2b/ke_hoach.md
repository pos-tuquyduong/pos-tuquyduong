# HOAN-TIEN-2b — kế hoạch (CHỜ DUYỆT)

**Nói gọn:** máy chủ (2a) đã làm xong mọi đường hoàn tiền. Việc này vẽ phần quầy: nút "↩ Hoàn tiền" ở chi tiết đơn, hộp hoàn (số tiền · lý do · 3 cách ·
PIN chủ quán hoặc chọn người duyệt), danh sách khoản đã hoàn của đơn (in phiếu chi · gắn / xem ảnh biên lai), thẻ hoàn ở Việc › Cần duyệt hiện số tài
khoản (chỉ khi máy chủ gửi), dòng "Hoàn trả" ở Sổ sách / Đối soát, và bản mẫu. Máy chủ chỉ sửa MỘT chỗ phiếu cho phép: đường duyệt chung trả `hoan`.
Màn KHÔNG tính tiền / trần: chỉ hiện số máy chủ trả và lời máy chủ báo.

## 1. Code thật đã đọc (lượt này)

| Chỗ | Điều đọc được |
|---|---|
| `server/hoan/duong.js` (92 dòng) | `GET /hoan/don/:id` → `{ ma_don, tran, khong_hoan, cach[], nguoi_duyet[], da_hoan[] }`; `POST /hoan` (`ma_gui` bắt buộc, chủ quán + `pin` → làm thẳng, trả `hoan`); `POST /:id/in`; `POST|GET /:id/anh` |
| `server/hoan/duLieu.js` `docDon` | `tran` = 0 + `khong_hoan` khi đơn sàn / đơn nạp / đã hoàn hết / còn nợ / có gói / chuyến giao chạy; `cach` = `cachCua(o)` (vào tài khoản CHỈ khi `coTaiKhoan`); `da_hoan` KHÔNG có `tai_khoan` (id, so_tien, cach, nguoi, luc, lan_in, co_anh) |
| `server/hoan/duLieu.js` `inPhieuChi` | chỉ khoản tiền mặt (409 `KHONG_PHIEU_CHI`), +1 `lan_in`, trả `phieu` (`in_lai` = "IN LẠI · LẦN n" từ lần 2) — KHÔNG có tên quán |
| `server/hoan/duLieu.js` `ganAnh` / `docAnh` | MỘT vị từ `duocAnh` (chủ / quản lý / người duyệt khoản) cho gắn + xem; người khác 403 `KHONG_QUYEN_ANH` |
| `server/hoan/tinh.js` `kiemThan` | CK bắt buộc `tai_khoan: { so_tk (6–20 số), ngan_hang, ten? }`; lý do ≤ 200; số tiền nguyên > 0 |
| `server/viec/duLieu.js` `lamViec` (nhánh `HOAN`) | gọi `hoan/duLieu.thucHien` → có `r.hoan` nhưng **trả `{}`** — mất `hoan`; `duyet` trả `{ yeu_cau }` |
| `server/viec/duong.js` POST `/yeu-cau/:id/duyet` | đã trải `...(kq.hoan ? { hoan } : {})` (đang dùng cho loại huỷ) → chỉ cần `duyet` / `lamViec` chuyển `hoan` lên |
| `server/viec/duLieu.js` `hop` / `choMan` | thẻ chờ + "Đã xử lý hôm nay" của loại hoàn lọc bằng `CHON` (người được chọn + chủ quán); `du_lieu` (có `tai_khoan`) đi kèm thẻ |
| `client/src/pages/Viec/HopDuyet.jsx` | thẻ loại mới vẽ `y.mo_ta` ("Hoàn 25.000đ tiền mặt · đơn ORD-…" — `server/viec/tinh.js moTa`) + lý do; KHÔNG vẽ số TK; sau duyệt chỉ `baoXong` |
| `client/src/pages/Orders.jsx` (966 dòng) | chi tiết đơn: nút Làm lại (đầu), Xử lý sự cố · Huỷ đơn · Đơn thử · In ở chân; chưa có gì về hoàn tiền |
| `client/src/components/HopLamLai.jsx` + `utils/lamLai.js` | khuôn hộp: hàm thuần ở `utils/`, hộp gọi máy chủ qua `utils/api.js`, khoá nút khi `dang` |
| `client/src/utils/api.js` `ghiTien` | mã lượt bấm theo VÂN TAY thân (đổi số → mã mới) — không phải "một mã mỗi lần mở hộp" |
| `client/src/components/SoSach.jsx` | vẽ Tổng bán − thưởng nạp − quà = "Doanh thu thật", **thiếu dòng "Hoàn trả"** dù máy chủ đã trừ (`server/utils/doiSoat.js` `ban_hang.hoan_tra`) → phép trừ trên màn không khớp |
| `client/src/components/DoiSoat.jsx` | không vẽ `hoan_tien { tien_mat, chuyen_khoan, vao_vi, so_khoan }` máy chủ trả (`doiSoat.js` dòng `hoan_tien`) |
| `client/src/pages/Reports.jsx` ("Hôm nay") | thẻ "Doanh thu" = `total_revenue`; không vẽ `hoan_tra` / `doanh_thu_thuan` của `/reports/daily` — **ngoài Phạm vi** (Q1) |
| `client/src/pages/Viec/GiaoViec.jsx` `XemAnh` | hộp xem ảnh cứng `viecApi.anhGiao` — thêm tham số để dùng lại |
| `client/src/pages/Kho/anh.js` | `thuNhoAnh(tep, { canh, … tran, ha })`; ảnh hoá đơn nhận hàng `ANH_HOA_DON` (1280 px, chưa có trần); máy chủ hoàn chặn > 200 KB (`GIOI_HAN_ANH`) |
| `ban_mau_pos/ban_mau_pos.html` `ngan()` | đã có nút giữ chỗ `↩ Hoàn tiền (đã có trong POS)` (đơn đã thu, không phải sàn), chưa có hộp; `chay_thu.sh` tự chạy mọi `thu/*.js` — hiện 382 đạt |
| `cong_cu/thu_DONGOP1.js` | khuôn vẽ thật thành phần: esbuild + `renderToStaticMarkup` |

## 2. Phương án

### Phần 1 — Máy chủ: duyệt chung trả `hoan` (NT4)
- **A (chọn):** `server/viec/duLieu.js` — nhánh `HOAN` của `lamViec` trả `{ hoan: r.hoan }`; `duyet` trải `hoan` vào kết quả. Route đã trải sẵn. **~2 dòng.**
- B: route đọc lại `pos_hoan_tien WHERE yeu_cau_id = ?` sau giao dịch — thêm một câu đọc, đúng cái phiếu dặn tránh ("không phải đọc lại"). Không chọn.
- Đường song song (K4): `xinViec` (quản lý làm thẳng) cũng gọi `lamViec` nhưng loại hoàn KHÔNG nằm trong `LOAI_LAM` → không đổi; loại huỷ vẫn trả `hoan` dạng
  cũ (`duyetHuy`) — ca K5.

### Phần 2 — Hàm thuần `client/src/utils/hoanTien.js` (mới, ~60 dòng)
`docSoTien("25.000" | "25.000đ" | "25 000")` → 25000 (chỉ chữ số sau khi bỏ `.`/khoảng trắng/`đ`; có dấu phẩy hay chữ → null) ·
`formMoi(du, maMoi)` (form trống + `ma_gui` MỘT lần mỗi lần mở hộp + người duyệt đầu danh sách) · `thieuGi(f, du, laChu)` → lời thiếu | null (số > 0, lý do,
CK: số TK + ngân hàng, chủ quán: PIN, người khác: người duyệt) — **không so với trần** (máy chủ là trọng tài, ca "gõ 85.001 → máy chủ từ chối") ·
`thanXin(f, orderId, laChu)` (thân POST, cùng `ma_gui`) · `coNutHoan(du, orderId)` (= `du.id === orderId && du.tran > 0`) · `TEN_CACH` ·
`htmlPhieuChi(phieu, tenQuan)` (tờ 80 mm, Q6 của 2a: PHIẾU CHI, tên quán, mã đơn, số tiền, tiền mặt, lý do, người xin / duyệt, giờ, 2 dòng ký; dòng
"IN LẠI · LẦN n" khi máy chủ trả `in_lai`; chữ người gõ được thoát HTML).
- B: để hết trong `.jsx` — không thử được bằng hàm thuần. Không chọn.

### Phần 3 — Mã lượt bấm (NT3)
- **A (chọn):** `ma_gui` sinh MỘT lần khi mở hộp (`formMoi`), mọi lần bấm của hộp gửi cùng mã qua `api.post` (lỗi PIN / vượt trần máy chủ KHÔNG lưu mã →
  sửa rồi bấm lại vẫn được; đã ghi rồi mà gửi thân khác → máy chủ 409 `KHOA_GUI_DA_DUNG` — không ra khoản thứ hai). Khoá nút khi `dang`.
- B: `api.ghiTien` — mã theo vân tay thân: rớt mạng sau khi máy chủ đã ghi, nhân viên sửa số rồi bấm → mã MỚI → khoản thứ hai. Không chọn.
- `utils/api.js`: thêm `hoanApi { docDon, xin(than), inPhieu(id), ganAnh(id, khoi), anh(id), maMoi }` (~8 dòng; `maMoi` = `maGhiMoi` sẵn có).

### Phần 4 — Hộp hoàn `client/src/pages/Orders/HopHoan.jsx` (mới, ~130 dòng)
- `KhungHoan` (chỉ vẽ theo props — thử được bằng vẽ thật) + `HopHoan` (giữ form, gửi, đóng). Số còn hoàn "tối đa X" = `du.tran`; 3 nút cách = ĐÚNG `du.cach`
  máy chủ trả (khách không tài khoản → không có "Vào tài khoản"); CK hiện ô số TK + ngân hàng + tên TK; chủ quán: ô PIN, nút "Hoàn ngay"; người khác: chọn
  người duyệt trong `du.nguoi_duyet` (danh sách rỗng → câu "Không có ai duyệt được — báo chủ quán", nút khoá), nút "Gửi duyệt". Lời máy chủ (vượt trần,
  sai PIN, đang chờ duyệt…) hiện dưới nút; không tự đóng.
- Xong: chủ quán → "Đã hoàn …"; người khác → "Đã gửi <tên> duyệt — chờ ở Việc › Cần duyệt"; đóng hộp, tải lại `du` của đơn + danh sách đơn.
- Một bước, không popup nhiều tầng (DAC_TA "đã loại: popup thanh toán nhiều bước").
- B: hộp hai bước (nhập → xác nhận) — thêm màn, trái luật đã loại. Không chọn.

### Phần 5 — Khoản đã hoàn + nút phiếu chi / ảnh `client/src/components/KhoanHoan.jsx` (mới, ~80 dòng) — dùng ở CẢ chi tiết đơn và Cần duyệt (K4)
- `DaHoan({ du })`: mỗi khoản một dòng "giờ · cách · số tiền · người duyệt" (`du.da_hoan`, NT7) — KHÔNG bao giờ vẽ số TK (máy chủ không gửi ở đây; màn không
  tự thêm). `NutKhoan({ h })`: tiền mặt → "🖨 In phiếu chi" (POST `/hoan/:id/in` rồi in trình duyệt 80 mm bằng `taiLieuIn` + `inQuaIframe` của
  `InPhieu.jsx`; khoá khi đang in; lỗi máy in KHÔNG gọi lại máy chủ — bấm lại là lần in sau "IN LẠI · LẦN n"); CK → "📷 Gắn ảnh biên lai" (chưa có ảnh; chọn /
  chụp → `thuNhoAnh(tep, { ...ANH_HOA_DON, tran: 200 KB, ha })` — cùng hàm ảnh hoá đơn nhận hàng, trần = máy chủ) · "Xem ảnh" (có ảnh) → `XemAnh` (lời 403
  của máy chủ hiện trong hộp). Tên quán cho phiếu chi: `GET /settings` (`store_name`) lúc in.
- `client/src/pages/Viec/GiaoViec.jsx` `XemAnh`: thêm tham số `lay` (mặc định `viecApi.anhGiao` — lời gọi cũ không đổi), ~2 dòng.
- B: chép nút in / ảnh vào cả HopDuyet và Orders — hai chỗ lệch nhau. Không chọn.

### Phần 6 — Nối vào chi tiết đơn `client/src/pages/Orders.jsx` (~15 dòng)
- Mở chi tiết đơn → `hoanApi.docDon(id)` (lỗi → `baoLoiTu`, chi tiết vẫn mở, không nút hoàn); chân: nút "↩ Hoàn tiền" khi `coNutHoan`; thân: `<DaHoan>` khi có khoản;
  `{moHoan && <HopHoan …/>}`. Không đụng nút Làm lại / Huỷ / Sự cố / Đơn thử / In.

### Phần 7 — Cần duyệt `client/src/pages/Viec/HopDuyet.jsx` (~20 dòng)
- Thẻ loại hoàn (tách hàm vẽ `TheHoan` để thử được): số tiền · cách · mã đơn (`mo_ta`) · lý do · "Số TK khách: …" CHỈ khi `y.du_lieu.tai_khoan` có (máy chủ đã
  lọc theo `CHON`). Dòng "Đã xử lý hôm nay" giữ `mo_ta` (không TK).
- Duyệt xong loại hoàn: lời "Đã duyệt hoàn …" + thanh "vừa duyệt" có `NutKhoan` (In phiếu chi / Gắn ảnh) từ `r.hoan` — không đọc lại máy chủ.

### Phần 8 — Báo cáo / Đối soát (NT8 — chỉ vẽ)
- `components/SoSach.jsx`: thêm dòng "Hoàn trả (theo ngày hoàn)" `−ban_hang.hoan_tra` trước "Doanh thu thật" (~1 dòng; tách phần vẽ `BangSoSach({kq})` để thử).
- `components/DoiSoat.jsx`: khối "Hoàn tiền có duyệt" khi `hoan_tien.so_khoan > 0`: tiền mặt (đã trong "trả ra" tiền mặt) · CK (đã trong "trả ra" CK) · vào tài khoản
  · số khoản (~7 dòng; hàm vẽ `KhoiHoanTien` để thử).
- `pages/Reports.jsx` (thẻ "Hôm nay"): **ngoài Phạm vi** → Q1 (bắt buộc theo luật Q13).

### Phần 9 — Bản mẫu `ban_mau_pos/` (NT9)
- `ban_mau_pos.html`: thay nút giữ chỗ bằng "↩ Hoàn tiền" (đơn đã thu, không phải sàn, còn hoàn > 0) → `khungHoan(d)`: số tiền (gõ "25.000"), lý do, 3 cách
  (Vào tài khoản chỉ khách có tài khoản; CK có ô số TK), nút đổi vai demo "Nhân viên / Chủ quán" (chủ: ô PIN + "Hoàn ngay"; nhân viên: chọn người duyệt + "Gửi
  duyệt"), danh sách khoản đã hoàn ở ngăn đơn + "🖨 In phiếu chi" → tờ phiếu chi (lần 2 có "IN LẠI · LẦN 2"); ~80 dòng.
- `DAC_TA.md`: mục "Hoàn tiền (HOAN-TIEN-2b)" `[CHẮC]` theo luật chủ quán 17.12 (~12 dòng).
- `thu/thu_hoantien.js` (mới, ~25 phép) — `chay_thu.sh` tự nhặt; số phép 382 → ≥ 407, 0 hỏng.

### Phần 10 — `client/dist/` build lại (P1).

## 3. Bài thử

### 3.1 `cong_cu/thu_HOANTIEN2.js` — thêm một mục `[H39]` (bài cũ, ca mới ĐỎ trên gốc → bài sửa thường, LUAT §6.8–6.9; ~35 dòng)
Đơn 85.000 trả tiền mặt (số tay của phiếu):
| Ca | Nội dung | Trên gốc |
|---|---|---|
| H39a | chủ quán + PIN hoàn 25.000 TM → 200, `hoan.cach` tien_mat; két trừ 25.000; `GET /hoan/don` `tran` = 60.000 (85.000 − 25.000) | XANH (đã có ở 2a) |
| H39b | `POST /hoan/:id/in` bằng `hoan.id` vừa trả → `lan_in` 1, không "IN LẠI"; lần 2 → "IN LẠI · LẦN 2" | XANH |
| H39c | gõ 85.001 trên đơn 85.000 mới → 400 `VUOT_TRAN` "Chỉ hoàn được tối đa 85.000đ" | XANH |
| **H39d** | nhân viên xin 10.000 TM chọn ql1 → ql1 duyệt → thân trả **`hoan: { id, so_tien 10.000, cach tien_mat, het false }`**, `id` = dòng `pos_hoan_tien` của `yeu_cau_id`; in phiếu chi bằng id đó → 200 | **ĐỎ** (thiếu `hoan`) |
| H39e (K5) | duyệt yêu cầu HUỶ ngoài máy vẫn trả `hoan` dạng cũ (`tien_mat` / `chuyen_khoan`) — không bị đè | XANH |
Bài có ca đỏ trên gốc → không cần `## Bài thử cũ sửa` (A11); dòng `SỐ CA thu_HOANTIEN2.js` ghi lại.

### 3.2 `cong_cu/thu_HOANTIEN2b.js` (mới, ~200 dòng) — hàm thuần thật + vẽ thật thành phần (esbuild + `renderToStaticMarkup`, khuôn `thu_DONGOP1.js`)
| Ca | NT | Kiểm | Đột biến bắt |
|---|---|---|---|
| B1 | 1 | `coNutHoan`: tran 60.000 → có; tran 0 + `DON_SAN_KHONG_HOAN` → không; tran 0 `DON_KHONG_HOAN_DUOC` → không; `du` của đơn khác → không | BV-NUT-HOAN-TRAN |
| B1b | 1 | `Orders.jsx` nối đúng `coNutHoan(duHoan, selectedOrder.id)` cho nút, `<DaHoan`, `<HopHoan` (dò chuỗi neo ngắn — glue trong file 966 dòng không vẽ riêng được) | BV-NUT-HOAN-NOI |
| B2 | 2 | `docSoTien`: "25.000"→25000 · "25.000đ"→25000 · "25 000"→25000 · "85.001"→85001 · "25,5"/"abc"/""/"0"→ null hoặc 0 bị `thieuGi` chặn | BV-SO-TIEN-CHAM |
| B3 | 2 | vẽ `KhungHoan` với `cach` không có `vao_vi` → KHÔNG chữ "Vào tài khoản"; có `vao_vi` → có; dòng "tối đa 60.000đ" | VS-VAO-TK-LUON-HIEN |
| B4 | 2 | `thieuGi`: CK thiếu số TK / thiếu ngân hàng → lời; đủ → null; KHÔNG so với trần (85.001 trên tran 85.000 → null — máy chủ quyết) | BV-CK-BAT-BUOC, VS-MAN-CHAN-TRAN |
| B5 | 3 | vẽ `KhungHoan` chủ quán → ô PIN + "Hoàn ngay", không ô người duyệt; nhân viên → `<select>` đúng `nguoi_duyet` + "Gửi duyệt", không ô PIN; danh sách rỗng → câu báo + nút khoá | VS-CHU-CHON-NGUOI |
| B6 | 3 | `thieuGi` chủ quán không PIN → lời; nhân viên chưa chọn người → lời | BV-PIN-CHU |
| B7 | 3 | `thanXin` gọi hai lần trên cùng form (đổi số giữa chừng) → CÙNG `ma_gui`; hai `formMoi` → hai mã khác; nhân viên có `nguoi_duyet`, chủ quán có `pin` không `nguoi_duyet` | VS-MA-GUI-MOI-LAN |
| B8 | 3 | vẽ `KhungHoan` `dang: true` (form đủ) → nút `disabled` + "Đang gửi…"; `dang: false` → mở (ca đối chứng K3) | BV-KHOA-DANG-GUI |
| B9 | 4 | vẽ `TheHoan` có `du_lieu.tai_khoan` → hiện "Số TK khách: 0123…"; không có → không chữ "Số TK"; dòng "Đã xử lý" không bao giờ TK | VS-TK-MOI-NGUOI |
| B10 | 7 | vẽ `DaHoan` 2 khoản (TM + CK) → mỗi khoản giờ · cách · số tiền · người duyệt; thêm trường `tai_khoan` lạ vào dữ liệu → vẫn KHÔNG vẽ | VS-TK-MOI-NGUOI-2 |
| B11 | 5 | `NutKhoan` TM → "In phiếu chi", không nút ảnh; CK chưa ảnh → "Gắn ảnh biên lai"; CK có ảnh → "Xem ảnh", không "Gắn" | BV-NUT-PHIEU-CHI |
| B12 | 5 | `htmlPhieuChi` lần 1 không "IN LẠI"; `in_lai: "IN LẠI · LẦN 2"` → có đúng chữ; có tên quán, mã đơn, "25.000đ", hai dòng ký; lý do `<b>` bị thoát | BV-PHIEU-IN-LAI, BV-PHIEU-THOAT |
| B13 | 8 | vẽ `BangSoSach` → dòng "Hoàn trả" `−25.000đ` và Tổng bán − thưởng − quà − hoàn = Doanh thu thật (số máy chủ) | BV-SO-SACH-HOAN |
| B14 | 8 | vẽ `KhoiHoanTien` `so_khoan` 2 → ba số đúng; `so_khoan` 0 → không vẽ | BV-DOI-SOAT-HOAN |
| B15 | 6 | `KhoanHoan.jsx` gọi `thuNhoAnh` với trần 200 KB (= `GIOI_HAN_ANH` máy chủ, đọc file máy chủ so bằng) | VS-ANH-TRAN |
Bài chạy trên gốc: file mới chưa có → các ca in HỎNG đúng câu (không sập), dòng tổng `n đạt · m hỏng`.

### 3.3 Bản mẫu `ban_mau_pos/thu/thu_hoantien.js` (~25 phép): nút có ở đơn đã thu quầy · không ở đơn sàn · không ở đơn đã hoàn hết; "Vào tài khoản" chỉ khách có tài
khoản; gõ "25.000" → 25.000đ; quá số còn hoàn → lời báo; CK thiếu số TK → nút khoá; chủ quán → PIN, nhân viên → người duyệt; bấm Hoàn hai lần → một khoản;
phiếu chi lần 1 không "IN LẠI", lần 2 "IN LẠI · LẦN 2"; khoản hiện ở ngăn đơn (giờ · cách · số · người duyệt).

### 3.4 Đột biến `viec/HOAN-TIEN-2b/dot_bien.py` (khuôn HOAN-TIEN-2; chạy TỪNG TÊN, đối chứng xanh, sập ≠ BẮT)
`BV-DUYET-TRA-HOAN` (bỏ `hoan` ở `lamViec`) · `VS-DUYET-HOAN-RONG` (trả `hoan: {}`) · `BV-DUYET-TRAI-HOAN` (bỏ trải ở `duyet`) — bắt bằng H39d;
và các tên ở bảng 3.2. Bảng "chỗ vá → đột biến" ghi ở `trang_thai.md` (A17 / A18).

## 4. Ánh xạ nghiệm thu → ca
| NT | Ca |
|---|---|
| 1 nút chỉ khi còn hoàn, đơn sàn không | B1, B1b; máy chủ: 2a H27c (đơn sàn `DON_SAN_KHONG_HOAN`) |
| 2 hộp: số ≤ còn hoàn, "25.000", lý do, 3 cách, CK bắt số TK, vào TK chỉ khách có TK, phần ví theo máy chủ | B2, B3, B4, H39c; máy chủ 2a H7a–g / H33d |
| 3 chủ PIN / người khác chọn người duyệt, `ma_gui` một lần, khoá khi gửi | B5, B6, B7, B8; máy chủ 2a H6a–d / H28 |
| 4 thẻ Cần duyệt; số TK chỉ người được chọn + chủ; duyệt trả `hoan` | B9, H39d, H39e; máy chủ 2a H37a–g |
| 5 in phiếu chi, "IN LẠI · LẦN n" | B11, B12, H39b |
| 6 ảnh biên lai, thu nhỏ, 403 báo rõ | B11, B15; máy chủ 2a H8 / H8f; thử tay (mục 7) |
| 7 danh sách khoản đã hoàn | B10 |
| 8 Hoàn trả / Doanh thu thuần | B13, B14; Báo cáo "Hôm nay" chờ Q1 |
| 9 bản mẫu | 3.3 + `chay_thu.sh` (≥ 407 · 0 hỏng) |
| Ca số tay | 85.000 / 25.000 / 60.000 / phiếu chi: H39a–b · quản lý A thấy, B không thấy TK: 2a H37 + B9 · khách không TK: B3 · 85.001: H39c + B4 · bấm 2 lần: B7, B8 (+ 2a H28) · đơn sàn: B1 · ảnh 403: 2a H8f + thử tay |

## 5. Đường song song (K4) và luồng hợp lệ phải KHÔNG bị chặn (K5)
- Song song: (a) hai chỗ hiện khoản hoàn (chi tiết đơn, Cần duyệt) → MỘT `NutKhoan`; (b) đường duyệt chung trả `hoan` cho HUỶ (cũ) và HOÀN (mới) → H39e;
  (c) `xinViec` tự làm gọi `lamViec` — loại hoàn không vào được (`LOAI_LAM`), không đổi; (d) hai chỗ vẽ số TK (thẻ chờ, "Đã xử lý") → chỉ thẻ chờ, chỉ từ
  `du_lieu` máy chủ gửi; (e) Sổ sách và Đối soát cùng thiếu dòng hoàn → vá cả hai; Báo cáo "Hôm nay" cùng thiếu → Q1.
- K5: chi tiết đơn vẫn mở khi `GET /hoan/don` lỗi (mất mạng) · nút Làm lại / Huỷ / Sự cố / Đơn thử / In không đổi · đơn huỷ / đơn đã hoàn hết vẫn xem được danh sách
  khoản · duyệt các loại khác (gift, ví, hạng, huỷ, làm lại) lời báo không đổi · `XemAnh` của Giao việc gọi như cũ · số vượt trần KHÔNG bị màn chặn (máy chủ quyết).

## 6. Ngân sách
Máy chủ ~2 · utils ~70 · HopHoan ~130 · KhoanHoan ~80 · Orders ~15 · HopDuyet ~20 · GiaoViec ~2 · SoSach/DoiSoat ~12 · bài thử máy ~235 · bản mẫu ~80 +
DAC_TA ~12 + thử bản mẫu ~80 · đột biến ~50 → **~790 dòng** (phiếu "~700", trần 1.000 — dưới trần; vượt dự kiến do bản mẫu + bài thử). `client/dist/` không đếm.

## 7. Thử tay cho chủ quán (điện thoại, sau khi gộp)
1. Đăng nhập nhân viên → 📦 Đơn → đơn tiền mặt hôm nay → "↩ Hoàn tiền" → gõ 5.000, lý do, Tiền mặt, chọn quản lý → Gửi duyệt.
2. Đăng nhập quản lý đã chọn → Việc › Cần duyệt → Duyệt (mật khẩu) → bấm "🖨 In phiếu chi" → tờ 80 mm có tên quán + hai dòng ký.
3. Chủ quán → cùng đơn → khoản CK → "📷 Gắn ảnh biên lai" (chụp) → "Xem ảnh"; nhân viên khác mở "Xem ảnh" → thấy lời "Chỉ người duyệt…".

## 8. Câu hỏi (cần chủ quán / chat trả lời khi duyệt kế hoạch)
- **Q1 · Báo cáo "Hôm nay" (`client/src/pages/Reports.jsx`) ngoài Phạm vi.** Thẻ "Doanh thu" ở đó là tiền bán trước hoàn; máy chủ đã trả `hoan_tra` +
  `doanh_thu_thuan` (`/reports/daily`) nhưng màn không vẽ → sau khi hoàn, "Hôm nay" vẫn hiện số chưa trừ. **Đề xuất:** thêm `client/src/pages/Reports.jsx` vào
  Phạm vi, thêm 2 thẻ "Hoàn trả" + "Doanh thu thuần" và danh sách khoản hoàn trong ngày (đơn #, ngày bán) (~15 dòng, ca B16 vẽ thật). Đây là LUẬT đã duyệt (Q13 của 2a: "áp mọi chỗ ra doanh thu … màn Báo cáo / Hôm nay";
  `QUYET_DINH_CHU_QUAN.md` 17.12) — không có Reports.jsx thì NT8 không đạt; xin thêm vào Phạm vi là BẮT BUỘC, không có phương án bỏ qua.
- **Q2 · Ai thấy nút "Gắn ảnh biên lai" / "Xem ảnh".** Máy chủ cho chủ quán · quản lý · người duyệt khoản (vị từ `duocAnh`), người khác 403; danh sách khoản
  (`GET /hoan/don`) không nói người xem có được không. Ba cách: (A) hiện nút cho mọi người, máy chủ 403 thì báo lời — nhân viên chụp ảnh xong mới biết không
  được; (B) màn chép luật "chủ / quản lý / người duyệt" — hai chỗ một luật; (C) máy chủ thêm cờ `duoc_anh` vào mỗi khoản bằng CHÍNH `duocAnh` (~2 dòng
  `server/hoan/duLieu.js`, chỉ đọc — nhưng phiếu Cấm "không đổi máy chủ 2a ngoài trả `hoan`"). **Đề xuất C** (một luật một chỗ, nút đúng người); không cho
  thì làm A.

## 9. Sửa sau soát kế hoạch (agent phụ chỉ đọc, 18.12) — mục này THẮNG các mục trên khi lệch
Agent soát 4 câu: không file ngoài Phạm vi, không phạm Cấm; các điều về code đúng (máy đã đối chiếu lại `server/hoan/duLieu.js:57` — `docDon` KHÔNG trả `id`).
Đã nhận và sửa kế hoạch:
1. **(cao) `du` không có `id`** → `coNutHoan(du, orderId)` sẽ không bao giờ mở nút mà B1 vẫn xanh (dữ liệu tự dựng có `id`). Sửa: hàm `taiDuHoan(goi, orderId)`
   trong `utils/hoanTien.js` gọi `GET /hoan/don/:id` qua `goi` và GẮN `id`; Orders.jsx gọi hàm này. Ca **B1c**: `taiDuHoan` với `goi` giả trả đúng thân máy chủ
   (không `id`) → `coNutHoan(kq, orderId)` = true khi tran > 0. Đột biến **BV-GAN-ID-DON**. B1b (dò chuỗi Orders.jsx) giữ làm neo phụ.
2. **(cao) B7 / B8 xanh oan** (đột biến nằm trong `HopHoan` không bị bắt). Sửa: tách việc gửi thành hàm thuần `taoGui(goi)` → `gui(f, orderId, laChu)`:
   đang có lượt chưa xong thì lượt sau trả ngay (không gọi máy chủ), mọi lượt dùng `f.ma_gui`. `HopHoan` chỉ gọi `gui` và đọc cờ `dang` của nó.
   Ca **B7b**: `goi` giả treo lượt 1, bấm lần 2 → `goi` được gọi ĐÚNG 1 lần; lượt 1 lỗi PIN rồi bấm lại → lượt 2 cùng `ma_gui`. Đột biến **BV-KHOA-GUI-THUAN**
   (bỏ cờ đang gửi trong `taoGui`), **VS-MA-GUI-MOI-LAN** chuyển vào `taoGui`. B8 giữ cho nhánh vẽ.
3. **NT8 là luật** — Q1 thành bắt buộc (sửa ở mục 8).
4. **Q6 đã chốt — không hỏi lại** (LUAT §6.6, §8.2): phiếu chi in trình duyệt 80 mm theo Q6; câu "đi hàng đợi in như mọi tờ" của NT5 lệch Q6 → `## Phát hiện`.
   Câu hỏi cũ Q2 bỏ; câu ảnh biên lai thành Q2.
5. **NT2 "màn hiện đúng lời máy chủ"**: chi tiết đơn đã thu mà `tran` 0 và máy chủ có `khong_hoan` → vẽ dòng nhỏ `khong_hoan.error` (đơn sàn, còn nợ, có gói…).
   Ca **B1d** vẽ thật `LyDoKhongHoan` (đơn sàn → "Đơn sàn — tiền do sàn giữ…"). Đơn trả hết bằng ví: `docDon` trả tran 0 + `khong_hoan` null (máy chủ chỉ báo
   `DON_TRA_BANG_VI` lúc xin) → màn không vẽ gì, ghi Phát hiện (sửa máy chủ = Cấm).
6. **Hoàn hết → đơn thành "Đã hoàn tiền"**: xong hộp gọi lại `handleViewDetail(đơn)` (tải lại cả chi tiết, nút Làm lại / Huỷ tự ẩn theo trạng thái mới),
   không chỉ tải `du`.
7. **Phiếu chi phải gọi máy chủ TRƯỚC khi in**: hàm `inPhieuChi(goi, id, tenQuan, inRa)` trong utils — máy chủ trả lỗi thì KHÔNG in; số lần in lấy từ máy
   chủ, không đếm ở màn. Ca **B12b** (`goi` giả lần 2 trả `in_lai` → tờ có "IN LẠI · LẦN 2"; `goi` lỗi → `inRa` không được gọi). Đột biến **VS-IN-KHONG-HOI-MAY-CHU**.
8. **Ảnh**: dùng `ANH_VIEC` sẵn có (`pages/Kho/anh.js:22` — giữ khung, trần 200 KB = máy chủ) thay ghép hằng mới; B15 đổi thành so `ANH_VIEC.tran` với
   `GIOI_HAN_ANH` máy chủ. `hoanApi.ganAnh(id, khoi)` gửi byte thô `Content-Type: khoi.type` (khuôn `viecApi.xongGiao`).
9. **Đối soát**: thêm 2–3 dòng vào thẻ huỷ / hoàn đang có (`DoiSoat.jsx` khối `huy_don`) qua hàm vẽ nhỏ `DongHoanTien` (để B14 vẽ thật), không dựng khối riêng.
10. **CHƯA KIỂM (sẽ ghi ở báo cáo)**: lời máy chủ hiện trong hộp sau khi bấm (85.001 → "Chỉ hoàn được tối đa…") và lời 403 trong hộp xem ảnh chạy qua
    `useEffect` / bấm — `renderToStaticMarkup` không chạy được; khoá bằng hàm thuần (`taoGui` trả lỗi máy chủ nguyên văn, ca B7c) + máy chủ (H39c, 2a H8f) +
    thử tay mục 7.
Ghi Phát hiện (không sửa — máy chủ 2a / ngoài NT): `tomTat.ket_qua` không báo kết quả yêu cầu hoàn về máy người xin; `docDon` không báo đơn đang có yêu cầu chờ
(nhân viên điền hộp xong mới gặp 409 `DANG_CHO_DUYET`); danh sách đơn không có dấu "đã hoàn một phần".
Ngân sách sau sửa: ~+40 dòng (utils + bài thử) − ~10 (bỏ hằng ảnh, khối Đối soát) → **~820 dòng**, vẫn dưới trần 1.000.
