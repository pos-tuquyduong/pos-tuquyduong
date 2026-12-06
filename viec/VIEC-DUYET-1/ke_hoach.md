# VIEC-DUYET-1 — kế hoạch (CHỜ DUYỆT)

**Nói gọn cho chủ quán:** làm một mục "✅ Việc" mới gom mọi chỗ cần người quyết. Đợt này: nhân viên xin in lại gift card → chủ quán / quản lý
bấm Duyệt trên bất kỳ máy nào → máy in ở quầy tự in tờ "IN LẠI", mã đầy đủ không hiện trên máy ai. Phiếu kho chờ duyệt cũng hiện trong cùng hộp.
Giao việc cho từng người (A6) làm ở đợt sau vì cả việc vượt ngân sách. Có 9 câu cần chat chốt (mục 9), 3 câu đầu chặn việc viết code.

## 1. Code đã đọc trong lượt này (main 03362bc = nhánh 7756ea4)
| Chỗ | Điều đọc được |
|---|---|
| `server/routes/gift-card.js:110-123` | POST /in: không PIN chỉ in lần đầu thẻ mình bán; `pin` → chỉ owner (`:117`), `quaPin` → `kiemPinChuQuan`; trả mã ĐẦY ĐỦ (`:119`). |
| `server/utils/giftCard.js:206-219` | `ghiLanIn`: câu ghi có điều kiện chưa nhập · chưa huỷ · còn hạn · (`chuQuanPin` hoặc IN_LAN_DAU); lỗi 409 `GIFT_KHONG_IN_DUOC`. `:190-193` NGUOI_BAN / IN_LAN_DAU. `:166` `giaoDich`. |
| `client/src/components/inGiftCard.js`, `phieuGiftCard.js:14-29` | Gift card hôm nay in qua HỘP IN TRÌNH DUYỆT (không qua trạm); tờ "IN LẠI · LẦN n" khi `lan_in ≥ 2`. |
| `server/utils/hangDoiIn.js` | Hàng in trạm theo `order_id`; `LOAI = ['bill','tem','pha_che']` (`:11`); `themMot` UNIQUE(order_id, loai, to_so, lan) (`:41-47`, bước 059 `:18-35`); `tramNhan` lọc `loai IN loaiSan` (`:143-159`); `duLieuVe` chỉ dựng đơn (`:122-133`); `inLaiLenh` (`:185-198`) thêm lệnh cùng tờ không hỏi ai. |
| `client/src/pages/TramIn/VeTrang.jsx:37-63` | `dungTaiLieu(lenh)` chỉ biết bill / tem / pha_che → muốn trạm vẽ tờ gift phải sửa file này (**ngoài Phạm vi** — Q2). `tram_in/tram_in.js:69-75` gửi theo `lenh.may` — không cần sửa. |
| `server/kho/viec.js` | Việc hôm nay theo ngày (`homNay :45`), giao theo vai trò / ca (`kho/tinh.js:229-241` `viecHienCho`), Xong (`:84`), Mở lại chỉ chủ quán (`:96`). |
| `server/kho/duLieu.js:245-286` | Duyệt / từ chối phiếu: câu khoá `trang_thai='cho_duyet' AND nguoi_tao <> ?`; DH vượt hạn mức → chỉ chủ quán (`:267`). Route `kho/duong.js:304-313` (QUAN_LY, không PIN). |
| `server/utils/pinChuQuan.js:58-70` | `kiemPinChuQuan` có khoá 5 lần / 15 phút. **Không có PIN quản lý** (grep `pin_quan_ly|manager_pin` → 0). |
| `server/middleware/auth.js:100-140` | owner / manager / staff; `checkRole`, `checkPermission`. |
| `server/utils/amThanh.js:32-37` | Danh sách việc kêu `VIEC` (3 khoá / việc trong pos_settings), màn Âm thanh tự vẽ theo. Tiếng có sẵn: ding · chuong · bip (`:29`). |
| `client/src/components/DonAppNoi.jsx:99-123` | Hỏi theo nhịp + nhớ id đã thấy ở máy + `keuViec`; chỉ kêu khi `mayOQuan()` (`:113`). |
| `client/src/pages/QuanLy/menu.js` | Menu máy tính / điện thoại / ngăn Thêm; `soDo` chỉ cho Đơn App. |
| `client/src/pages/Kho/index.jsx:47,74,146` + `ViecHomNay.jsx:20-87` | Tab "Việc hôm nay" mặc định của Kho; `moTab` mở Kiểm kê / Bàn giao / Nhận hàng TRONG Kho. |
| `client/src/components/GiftCardKhach.jsx:24,50-88` | Nút "In phiếu" (in_lan_dau) / "In lại"·"In (PIN)" chỉ chủ quán; dùng chung cho hồ sơ khách và đơn. |
| `server/routes/wallets.js:269-287`, `ViKhach.jsx:46,98` | "Lịch sử" khách hôm nay = sổ ví `pos_balance_transactions` → KHÔNG ghi dòng in lại vào đây (A5 cấm đụng sổ ví). |
| `server/routes/backup.js:77-79,189-206` | Bảng gift trong danh sách sao lưu, không khôi phục. |

## 2. Chia đợt (ngân sách ~700 dòng code)
Ước lượng cả phiếu ≈ 1.300 dòng code (không tính bài thử). Theo phiếu: **Đợt 1 = A1–A5 + A7 + A8** (≈ 1.000 dòng), **Đợt 2 = A6 giao việc** (≈ 300).
Đợt 1 vẫn vượt 700 → Q7 hỏi chat: giữ một PR (đề xuất — một luồng nghiệm thu A10 trọn vẹn) hay tách 1a máy chủ + bài thử / 1b giao diện.

## 3. Dữ liệu — bước `server/nang_cap/067_viec_duyet.js` (chỉ THÊM, không đụng bảng cũ ở đợt 1)
| Phương án | Nội dung | Dòng | Rủi ro |
|---|---|---|---|
| **A (chọn)** | Bảng chung `pos_yeu_cau` + bảng `pos_viec_cai_dat`. Phiếu kho KHÔNG chép sang: hộp đọc thẳng `kho_phieu` chờ duyệt. | ~45 | thấp |
| B | Thêm cột vào `pos_gift_card` (yêu cầu đang chờ) | ~15 | không mở rộng được cho loại sau (A2 đòi một bảng chung); không giữ lịch sử nhiều lần |

`pos_yeu_cau`: id · loai (`in_gift`) · doi_tuong_id (id thẻ) · khach_sdt (chép `mua_sdt` lúc xin — NULL = khách lẻ) · ma_cuoi (4 ký tự cuối, KHÔNG lưu mã đầy đủ) ·
ly_do_ma (`mat_phieu` · `may_in_loi` · `khac`) · ly_do (≤ 100 ký tự) · nguoi_xin · xin_luc · het_han (xin_luc + số phút cài đặt, chốt lúc xin) ·
trang_thai (`cho` · `duyet` · `tu_choi` · `het_han`) · nguoi_xu_ly · xu_ly_luc · ly_do_tu_choi · lan_in (lần in sau duyệt) · lenh_in_id.
- `CREATE UNIQUE INDEX ux_yeu_cau_cho ON pos_yeu_cau(loai, doi_tuong_id) WHERE trang_thai = 'cho'` → "một thẻ một yêu cầu đang chờ" chặn trong câu ghi (`INSERT … ON CONFLICT DO NOTHING` + đọc lại).
- Hết hạn LƯỜI, một hàm `hetHan(tx, luc)`: `UPDATE … SET trang_thai='het_han', xu_ly_luc=het_han WHERE trang_thai='cho' AND het_han <= ?` — chạy đầu mọi đường đọc / ghi
  (xin, hộp, duyệt, từ chối, đếm). Đúng mốc = hết (cùng quy ước `sqlTrangThai` gift card).

`pos_viec_cai_dat` (loai PK · ai_duyet `ql`|`chu` · de_biet 0/1 · het_han_phut · sua_boi · sua_luc) + một dòng chung `im_ngoai_gio`. Bảng RIÊNG, không pos_settings:
PUT /settings cho quản lý ghi mọi khoá (`pinChuQuan.js:4-5` nêu đúng lý do này) → quản lý tự đổi "Chỉ chủ quán" thành "Quản lý" được. Thiếu dòng → mặc định
trong `server/viec/tinh.js` (in_gift: ql · de_biet 1 · 30 phút; phieu_kho: ql — giữ luật hôm nay, DH vượt hạn mức vẫn cần chủ quán ở `duLieu.js:267`).
Sao lưu: thêm hai bảng vào `backup.js` (xuất được, KHÔNG khôi phục — cùng nhóm gift).

## 4. Phần việc · phương án · ước lượng
### 4.1 Máy chủ mục mới `server/viec/` (LUAT §3 mục nghiệp vụ mới) — mount `/api/pos/viec` ở `server/index.js`
- `tinh.js` (thuần, ~60): mặc định cài đặt, `duocDuyet(vaiTro, caiDat)`, `choBaoLau`, `kiemLyDo`, nhãn loại.
- `duLieu.js` (~170): `hetHan`, `xinIn`, `hop` (gom yêu cầu chờ + phiếu kho chờ + đã xử lý hôm nay), `duyetIn`, `tuChoi`, `docCaiDat` / `luuCaiDat`, `demCho`, `soIn(theId | sdt | kỳ)`.
- `duong.js` (~110):
  - `POST /yeu-cau` (đăng nhập) — xin in / in lại: thân `{ gift_id, ly_do_ma, ly_do }`. Thẻ chưa nhập · chưa huỷ · còn hạn, nếu không → 409 cùng mã `GIFT_KHONG_IN_DUOC`;
    thẻ mà người xin đang được tự in lần đầu (IN_LAN_DAU) → 409 `TU_IN_DUOC` ("bấm In phiếu như cũ"). Bấm lần hai → 200 trả yêu cầu đang có.
  - `GET /hop` (owner / manager) — thẻ chờ (loại, ai xin, lúc, lý do, chờ bao lâu, ••••4, trạng thái thẻ lúc này) + phiếu kho chờ (đọc `dsPhieu` có sẵn) + đã xử lý hôm nay.
  - `POST /yeu-cau/:id/duyet` (owner / manager + PIN — Q1) và `/tu-choi` (lý do bắt buộc). Thứ tự: đọc yêu cầu → 404 / 409 `DA_XU_LY` ("Hà đã duyệt lúc …") /
    403 `TU_DUYET` / 403 `CAN_CHU_QUAN` theo cài đặt loại → PIN (sai không tốn gì khác) → GIAO DỊCH: `hetHan` → `UPDATE … WHERE id=? AND trang_thai='cho'
    AND het_han > ? AND nguoi_xin <> ?` kiểm `changes` (thua đua → 409 DA_XU_LY) → `ghiLanIn(tx, [id], { duyet: true })` → `themMot` lệnh gift. Một giao dịch:
    hai người cùng bấm → một lệnh in.
  - `GET /tom-tat` (mọi vai trò, nhịp 20 s) — số chờ của mình + id yêu cầu chờ (để máy kêu khi có id mới) + thẻ "ℹ đã duyệt" cho chủ quán khi de_biet.
  - `GET /cai-dat` (owner / manager) · `PUT /cai-dat` (owner + PIN chủ quán).
  - `GET /so-in?gift_id=|phone=|tu=&den=` (owner / manager; lịch sử theo thẻ / khách / kỳ cho Đối soát).
- Phương án B: nhét các route vào `routes/gift-card.js` + `kho/viec.js` — ít file hơn nhưng trộn hộp duyệt chung với gift; loại mới sau này phải đụng gift. Không chọn.

### 4.2 Gift card (`server/utils/giftCard.js` ~10, `server/routes/gift-card.js` ~10)
- `ghiLanIn` thêm cờ `duyet` (đường duyệt đã kiểm quyền ở `server/viec/`): bỏ vế IN_LAN_DAU, GIỮ chưa nhập · chưa huỷ · còn hạn; ngữ cảnh = `id` thẻ (không cần order/phone).
- `GET /khach/:phone`, `/don/:orderId` thêm `yeu_cau` đang chờ / đã duyệt chờ máy in của từng thẻ (để nút hiện "Đang chờ duyệt" / "Đã duyệt · chờ máy in").
- `POST /in` chủ quán + PIN GIỮ NGUYÊN (K5). Q6: có ghi một dòng sổ in "Chủ quán in thẳng" vào `pos_yeu_cau` (trang_thai `duyet`) không.

### 4.3 Trạm in (`server/utils/hangDoiIn.js` ~30 + `VeTrang.jsx` ~12 — Q2)
- `LOAI_TRAM = [...LOAI, 'gift']`, `mayCuaTo('gift') = 'bill'`; `quayGuiIn` vẫn dùng `LOAI` (quầy KHÔNG gửi được lệnh gift bằng đường in đơn).
- Lệnh gift: `order_id` = đơn bán thẻ, `to_so` = id thẻ, `lan` = lan_in → UNIQUE cũ chặn in đôi, không đổi bảng 059.
- `duLieuVe` nhánh gift: `{ gift: { ma_the (ĐẦY ĐỦ), vao_tk, het_han_nhap, lan_in, link_qr }, settings: store_* }` — CHỈ đi qua `/in/may/nhan` (khoá trạm).
  `danhSach` / `tomTat` / màn Trạm in không mang mã.
- `inLaiLenh` lệnh gift → 409 `CAN_XIN_LAI` (Q4) — nút "In lại" ở màn Trạm in không được in mã lần nữa mà không ai duyệt (đường song song).
- `VeTrang.jsx dungTaiLieu`: nhánh `lenh.loai === 'gift'` → `toGiftCard` có sẵn (`phieuGiftCard.js`), `rong: CHAM.bill` — dùng lại mẫu tờ đã duyệt, "IN LẠI · LẦN n".
- Trạm chưa cài / tắt: yêu cầu vẫn duyệt, lệnh nằm hàng (luật 5), quầy thấy "Đã duyệt · chờ máy in". Đường dự phòng: Q3.

### 4.4 Phiếu kho trong hộp (`server/kho/duong.js` ~6)
- Nút Duyệt / Từ chối của hộp gọi ĐÚNG `POST /api/pos/kho/phieu/:id/duyet|tu-choi` có sẵn — không chép luật; "Mở phiếu" → `/kho?muc=phieu&id=…` (màn có sẵn).
- Hai route đó thêm MỘT kiểm: cài đặt `phieu_kho.ai_duyet = 'chu'` mà người gọi không phải owner → 403 `CAN_CHU_QUAN` (A4 "kể cả gọi thẳng route"). Mặc định `ql` = như hôm nay.

### 4.5 Âm thanh (`server/utils/amThanh.js` +3 dòng)
- Thêm 3 việc vào `VIEC`: `duyet_gift` (Chuông · bật), `duyet_kho` (Nhẹ · bật), `viec_moi` (Nhẹ · bật, dùng ở đợt 2). Chuông = `chuong`, Nhẹ = `ding`, Gấp (3 tiếng) = `bip`,
  Tắt = `_bat = 0`. Đơn App mới = dòng `don_app` sẵn có (cùng khoá AM-THANH-1, không cài đặt thứ hai). Màn Âm thanh tự vẽ thêm 3 dòng.
- Cột Âm thanh ở Cài đặt việc đọc / ghi ĐÚNG các khoá đó qua PUT /settings có sẵn (Q8).

### 4.6 Giao diện (client/src)
| Phần | File | ~dòng |
|---|---|---|
| Menu: "✅ Việc" giữa Đơn App và Khách hàng; ngăn Thêm "✅ Việc & duyệt"; `soDo('/viec')` số vàng; nút Thêm mang số | `pages/QuanLy/menu.js`, `components/Layout.jsx`, `index.css` | 25 |
| Trang `/viec`: owner/manager 3 tab Cần duyệt · Việc hôm nay · Việc đã giao (tab "Việc đã giao" ẩn tới đợt 2); nhân viên "Việc của tôi" | `pages/Viec/index.jsx`, `App.jsx` | 90 |
| Hộp Cần duyệt: thẻ (loại · ai xin · lúc · lý do · chờ bao lâu · ••••4), Duyệt (PIN — `HoiPin.jsx` có sẵn) / Từ chối (chọn / gõ lý do), "Đã xử lý hôm nay" | `pages/Viec/HopDuyet.jsx` | 170 |
| Cài đặt việc (chỉ chủ quán sửa, PIN): mỗi loại Ai duyệt · Âm thanh + ▶ · ô "để biết" · "im lặng ngoài giờ" · số phút hết hạn | `pages/Viec/CaiDatViec.jsx`, nút ở `menu.js` | 130 |
| Việc hôm nay: DÙNG LẠI `Kho/ViecHomNay.jsx` (không viết lại); `moTab` → `navigate('/kho?muc=<tab>')`. Kho bỏ tab "Việc hôm nay" khỏi thanh tab, `/kho?muc=viec` và `/kho` cũ chuyển `/viec?tab=hom-nay` | `pages/Kho/index.jsx`, `pages/Viec/index.jsx` | 25 |
| Xin in / Xin in lại + chọn lý do (3 lựa chọn, "Khác" gõ ngắn); trạng thái "Đang chờ duyệt" / "Đã duyệt · chờ máy in"; dòng lịch sử in (Q5) | `components/GiftCardKhach.jsx`, `components/HopXinIn.jsx` | 90 |
| Hỏi `/viec/tom-tat` theo nhịp, nhớ id đã thấy theo máy, kêu theo loại, thẻ "🟠 Cần duyệt …" đứng tới khi bấm, thẻ "ℹ … đã duyệt" | `components/useViec.js` (khuôn `useDonApp`) | 70 |
| Đối soát › Gift card: "Sổ in lại trong kỳ" (thẻ khách lẻ) | `components/DoiSoat.jsx` | 25 |
| Nhãn lệnh "Gift card" ở màn Trạm in (`TEN_LOAI` ở `pages/TramIn/index.jsx:16` — Q2) | `pages/TramIn/index.jsx` | 3 |
| `api.js`: `viecApi` | `utils/api.js` | 15 |
Tổng giao diện ≈ 650; máy chủ ≈ 450 (mục 4.1–4.5 + 067 + backup + index). Sau sửa: `(cd client && npm run build)` + `--day-du` (P1).

### 4.7 Thông báo + tiếng (A7)
- Dùng `baoGoc({ loai: 'duyet' | 'viec', … })` của TB-XEP-1 nếu chat ghép main có nó; chưa có → `thongBaoKho.js` (`baoXong`) + ghi Phát hiện. KHÔNG sửa `thongBaoKho.js` / `ThongBao.jsx`.
- Tiếng duyệt kêu ở MỌI máy đang mở POS bằng tài khoản có quyền duyệt loại đó (KHÔNG đòi cờ "máy ở quầy" — `DonAppNoi.jsx:113` chỉ áp cho đơn App);
  "im lặng ngoài giờ" dùng `gioHoatDong.dangMo` có sẵn (máy chủ trả cờ `im` trong `/tom-tat`). Máy chưa có tập id đã thấy (lần đầu) → chỉ ghi, không kêu (khuôn useDonApp).

## 5. Ca thử `cong_cu/thu_VIECDUYET1.js` (kho SQLite tạm, nạp THẬT `server/`, khuôn `thu_QUATANG1.js`) — ánh xạ Nghiệm thu
| Mục | Ca |
|---|---|
| A1 | menu.js: máy tính có "Việc" đứng ngay trước "Khách hàng"; điện thoại: ngăn Thêm có "Việc & duyệt"; `soDo('/viec', {viec: 3}) = 3`; nhân viên `/viec/tom-tat` không có số hộp. Kho: `/kho?muc=viec` chuyển `/viec` (hàm thuần chọn tab). |
| A2 | `GET /hop` gom 1 yêu cầu gift + 1 phiếu kho chờ; thẻ có loại · ai xin · lúc · lý do · `cho_phut`; duyệt rồi → mục "đã xử lý hôm nay"; nhân viên → 403. |
| A3 | xin → 200 `cho`; xin lần 2 → cùng id (1 dòng); 2 lần xin ĐỒNG THỜI (Promise.all) → 1 dòng; thẻ đã nhập / đã huỷ / hết hạn → 409; thẻ tự in lần đầu → 409 TU_IN_DUOC; từ chối không lý do → 400; từ chối → `tu_choi`, không lệnh in; chủ quán POST /gift-card/in + PIN vẫn 200 (K5); nhân viên in lần đầu thẻ mình bán vẫn 200 (K5). |
| A3 in | duyệt → `lan_in` +1, đúng MỘT dòng `pos_lenh_in` loai gift, `/in/may/nhan` (khoá trạm) trả `du_lieu.gift.ma_the` ĐẦY ĐỦ + `lan_in` ≥ 2 → dòng "IN LẠI · LẦN n" do `toGiftCard`; trạm tắt → lệnh `cho`, `/gift-card/khach` báo "đã duyệt · chờ máy in"; `inLaiLenh` lệnh gift → 409; `quayGuiIn` loai gift → 400. |
| A3 hạn | xin lúc T; duyệt lúc T+29:59 → 200; yêu cầu khác duyệt lúc T+30:00 và T+30:01 → 409 + trạng thái `het_han`; đổi số phút cài đặt 10 → yêu cầu mới hết ở 10:00 (giờ giả qua `getNow` bọc). |
| A4 | quản lý duyệt in_gift (cài `ql`) → 200; đổi `chu` → quản lý 403 CAN_CHU_QUAN, chủ quán 200; nhân viên duyệt → 403; người xin tự duyệt → 403 TU_DUYET; quản lý PUT /cai-dat → 403; chủ quán PUT sai PIN → 400; phiếu kho cài `chu` → quản lý gọi thẳng `/kho/phieu/:id/duyet` → 403, mặc định → 200 như cũ; DH vượt hạn mức vẫn cần chủ quán; người tạo phiếu duyệt từ hộp → 403 TU_DUYET; quản lý duyệt + de_biet bật → `/tom-tat` của chủ quán có thẻ ℹ, tắt → không. `GET /am-thanh` có 3 việc mới, `don_app` vẫn dùng khoá `don_app_chuong_*`. |
| A4 đua | quản lý + chủ quán duyệt CÙNG LÚC (Promise.all) → một 200 + một 409 DA_XU_LY, `lan_in` +1 đúng một lần, MỘT lệnh in. Duyệt đua với từ chối → một thắng. |
| A5 | `GET /so-in?gift_id=` / `?phone=` có dòng: ••••4 · lần n · lý do · người xin · người duyệt (cả từ chối / hết hạn); thẻ khách lẻ có ở `?tu&den`; `pos_balance_transactions` và `pos_wallets` không đổi (đếm trước / sau). |
| A7 | `/tom-tat` trả id yêu cầu chờ cho người có quyền loại đó; quản lý không thấy loại "Chỉ chủ quán" trong số của mình; cờ `im` ngoài giờ mở cửa. (Tiếng + thẻ nổi = thử tay A10.) |
| A8 | mọi route không token → 401; KHÔNG phản hồi nào của `/viec/*`, `/gift-card/khach|don`, `/in` (danh sách trạm), dòng `pos_yeu_cau` chứa mã 12 ký tự đầy đủ (quét chuỗi phản hồi + bảng); chỉ `/in/may/nhan` có; sai PIN 5 lần → 423 (bộ đếm chung `pinChuQuan.js`). |
| A9 | đột biến mục 7 — mỗi cái làm bài ĐỎ, bản không đột biến XANH. |
| A6 | đợt 2. |
| A10 | thử tay chủ quán (ghi 3 thao tác ở báo cáo). |

**Luồng hợp lệ phải KHÔNG bị chặn (K5):** chủ quán in thẳng có PIN · nhân viên in lần đầu thẻ mình bán · bán gift card / nhập mã · in bill / tem / pha chế qua trạm
(tramNhan với loại cũ) · in lại đơn từ Lịch sử đơn (quayGuiIn) · In lại lệnh bill lỗi ở màn Trạm in · duyệt / từ chối phiếu kho ở Kho như cũ (cài mặc định) ·
Việc hôm nay của nhân viên (POST /kho/viec/hom-nay, Xong) · màn Âm thanh lưu khoá don_app cũ · bài thử cũ (`thu_QUATANG1.js`, bài trạm in, bài kho việc) xanh.

**Đường song song cần canh (K4):** mọi chỗ trả mã đầy đủ (`gift-card.js:119`, `duLieuVe`, `GET /gift-card/khach|don` che mã) · mọi đường thêm lệnh in (`themMot` từ
`quayGuiIn` / `inLaiLenh` / `themDonApp` / duyệt) · `themDonApp` coi đơn có lệnh là "đã in" — lệnh gift cho đơn App gift (đơn nạp, cài in tắt) không được làm
mất bill App: ca thử đơn App gift chưa có lệnh rồi duyệt in lại · duyệt / từ chối phiếu kho ở Kho VÀ ở hộp (cùng route) · `hetHan` gọi ở mọi đường đọc + ghi.

## 6. Đợt 2 — A6 giao việc (ghi trước để chat duyệt cùng)
Cột mới `kho_viec`: giao_nguoi · han_ngay · bat_bao · bao_lai · danh_gia (`dat`|`lam_lai`) · danh_gia_boi · danh_gia_luc · loi_nhan · nguoi_giao; `kho_viec_mau`:
giao_nguoi · thu_tuan (NULL = mỗi ngày) · bat_bao. Bước `068` (067 chỉ đợt 1) — hoặc gộp vào 067 nếu chat muốn một bước. Việc giao riêng / có hạn ngày hiện từ ngày tạo
tới khi Đạt; việc cũ (không giao_nguoi, không han_ngay) giữ đúng luật "chỉ trong ngày" (K5). `viecHienCho`: giao_nguoi ≠ người hỏi → không thấy. Làm lại → xoá xong_luc,
ghi lời nhắn; thẻ "✅ Việc mới" + tiếng `viec_moi`.

## 7. Đột biến dự kiến (`viec/VIEC-DUYET-1/dot_bien.py`, viết ở bước 4)
`VS-DUYET-BO-DIEU-KIEN-CHO` (bỏ `trang_thai='cho'` trong câu duyệt) · `BV-DUYET-KHONG-KIEM-CHANGES` · `VS-QUYEN-QL-DUYET-CHU` (bỏ kiểm cài đặt loại) ·
`BV-TU-DUYET` (bỏ `nguoi_xin <> ?`) · `VS-HET-HAN-LON-HON` (`<=` → `<` ở hetHan) · `BV-UNIQUE-CHO` (bỏ ON CONFLICT / index) · `VS-TRA-MA-DAY-DU` (duyệt trả `ma`) ·
`BV-INLAI-GIFT-TRAM` (gỡ chặn inLaiLenh gift) · `VS-QUAY-GUI-GIFT` (quayGuiIn nhận LOAI_TRAM) · `BV-KHO-CAI-DAT-CHU` (gỡ kiểm ở kho/duong.js) ·
`VS-NHAN-VIEN-DUYET` (hộp cho staff) · `BV-PIN-DUYET` (bỏ PIN) · `VS-DE-BIET-LUON` (bỏ cờ de_biet) · `BV-GHI-LAN-IN-HET-HAN` (cờ duyet bỏ luôn vế còn hạn).
Mỗi tên một dòng `('<tên>', …)`, có đối chứng; bảng chỗ vá → đột biến chép vào `trang_thai.md` (A17, A18).

## 8. Rủi ro
- Trạm in thật ở quầy chưa từng in loại gift → thử tay A10 là bằng chứng duy nhất cho tờ ra giấy (máy không có máy in) — ghi CHƯA KIỂM.
- `ghiLanIn` cộng lần in lúc DUYỆT (trước khi giấy ra) — như hôm nay (cộng trước khi mở hộp in, `inGiftCard.js:2-4`); máy in lỗi → lệnh `loi`, lần in đã tính.
- Tab "Việc hôm nay" rời Kho: ai quen mở Kho sẽ thấy tab khác — `/kho?muc=viec` vẫn chuyển đúng.

## 9. Câu hỏi cho chat
- **Q1 (chặn) PIN của quản lý khi duyệt.** Hôm nay KHÔNG có PIN quản lý. Đề xuất (a): quản lý gõ lại **mật khẩu đăng nhập** của mình (`soMatKhauNhanVien`,
  đã có khoá 5 lần / 15 phút) — không bảng mới, không màn đặt PIN. (b) PIN quản lý riêng: thêm bảng + màn đặt (~80 dòng). (c) không hỏi gì (đã đăng nhập).
- **Q2 (chặn) Phạm vi:** thêm `client/src/pages/TramIn/VeTrang.jsx` (~12 dòng: trạm vẽ tờ gift bằng mẫu `toGiftCard` có sẵn). Không có nó thì "trạm tự in" không làm được.
- **Q3 (chặn) In dự phòng khi trạm chưa cài / đang tắt.** Đề xuất: yêu cầu đã duyệt nằm hàng chờ; nếu trạm CHƯA CÀI (không có khoá trạm) thì máy của người xin có
  nút "In bằng máy này" MỘT lần (câu ghi có điều kiện, lệnh → in_tay) — mã đầy đủ ra đúng máy quầy đó (khác chữ A3 "không trả về máy người xin"). Hay: không dự phòng,
  chờ trạm.
- **Q4 Lệnh gift báo lỗi ở trạm** (luật 5: không tự in lại). Đề xuất: màn Trạm in KHÔNG có "In lại" cho tờ gift; nhân viên xin lại với lý do "Máy in lỗi" (mỗi tờ mang mã = một lần duyệt).
- **Q5 Lịch sử khách (tab ③)** — máy không mở được trang mẫu. Đề xuất (A): dòng sổ in hiện dưới từng thẻ ở khối Gift card của hồ sơ khách (`GiftCardKhach.jsx`).
  (B): gộp chung vào "Lịch sử ví" (`ViKhach.jsx`) theo thời gian — vẫn không ghi vào sổ ví. Tab ③ là dạng nào?
- **Q6** Chủ quán bấm thẳng "In lại (PIN)" ở quầy: ghi thêm một dòng sổ in ("Chủ quán in thẳng") để sổ in đủ mọi lần? Đề xuất: có (+5 dòng).
- **Q7 Ngân sách:** đợt 1 ≈ 1.000 dòng code (A1–A5, A7, A8), đợt 2 (A6) ≈ 300. Giữ đợt 1 một PR (đề xuất) hay tách 1a / 1b?
- **Q8 Âm thanh ở Cài đặt việc** ghi vào ĐÚNG khoá AM-THANH-1 qua PUT /settings có sẵn — nghĩa là quản lý có quyền "Cài đặt" vẫn đổi được tiếng (như màn Âm thanh hôm nay),
  còn "Ai duyệt / để biết / im lặng / số phút" chỉ chủ quán + PIN. Đề xuất: đồng ý (một nguồn cho tiếng).
- **Q9** Phiếu kho cài "Chỉ chủ quán" → chặn cả nút duyệt ở màn Kho (cùng route). Đề xuất: có; mặc định "Quản lý hoặc chủ quán" = như hôm nay.

Loại trong mẫu chưa có đường xin trong POS → KHÔNG dựng, ghi Phát hiện: xin đổi ca / nghỉ · hàng hỏng theo mức tiền (≤ / > 200.000đ) · hoàn tiền / huỷ đơn đã thu qua hộp.
Loại có thật hôm nay: In lại / in thẻ người khác bán (gift card) · Phiếu kho chờ duyệt (PX / PN / PS / DH) · (không duyệt) Việc được giao · Đơn App mới.

## 10. Soát kế hoạch (agent chỉ đọc, 06.12) — đã đối chiếu code, sửa kế hoạch như sau
Mỗi ý máy đã mở lại file kiểm trong lượt này.
1. **Phạm vi (sửa Q2):** nhãn loại lệnh `TEN_LOAI` nằm ở `client/src/pages/TramIn/index.jsx:16` (không ở `utils/tramIn.js`); thiếu nhãn `gift` thì nút In lại
   (`:87` `TEN_LOAI[l.loai].toLowerCase()`) ném lỗi. → Q2 xin thêm CẢ HAI file `client/src/pages/TramIn/VeTrang.jsx` + `client/src/pages/TramIn/index.jsx`
   (index.jsx: nhãn "Gift card", ẩn "In lại" / "In bằng máy này" với lệnh gift — ~5 dòng).
2. **Đợt 2 ngoài Phạm vi (Q10 mới):** A6 cần sửa `server/kho/tinh.js` (`viecHienCho :237`) và một bước nâng cấp — Phạm vi chỉ cho `067_*.js`. Đề xuất: cột đợt 2 cũng
   đặt sẵn trong 067 (chỉ THÊM, cột rỗng vô hại) và chat thêm `server/kho/tinh.js` vào Phạm vi khi duyệt đợt 2.
3. **Lệnh gift trên hàng in:** `nguon = 'quay'` (không 'app') — "Tạm dừng in đơn App" (`hangDoiIn.js:139,212`) không giữ, không đếm vào `so_app_cho`.
   `inTay` (`hangDoiIn.js:189`, gửi id tuỳ ý) thêm `AND loai <> 'gift'` — không đánh dấu được lệnh gift thành in_tay (trừ đường dự phòng Q3 nếu chat chọn).
   Đột biến thêm: `BV-INTAY-GIFT`, `VS-NGUON-APP-GIFT`.
4. **Phiếu kho "Chỉ chủ quán" (sửa Q9):** phiếu tạo ra đã TỰ DUYỆT (quản lý tạo PX `kho/duong.js:269`, DH trong hạn mức `kho/nhapHang.js:35`, PS `kho/phatSinh.js:112`)
   không qua hộp. Đề xuất: cài đặt chỉ áp cho bước DUYỆT phiếu đang chờ; luật tự duyệt của Kho giữ nguyên (đổi nó là đổi luật kho — ngoài việc này). Chat xác nhận.
5. **Mã che:** quầy hôm nay hiện 8/12 ký tự (`gift-card.js:28` + `giftCard.js:39` `hienMa(…, true)` → `XXXX-****-XXXX`). Đề xuất: mọi chỗ MỚI (hộp, thông báo, sổ in,
   tom-tat) chỉ ••••4 cuối (`ma_cuoi`); khối gift card của hồ sơ khách giữ như QUA-TANG-1 đã duyệt → ghi Phát hiện, không đổi. Ca A8 quét thêm: không chuỗi 8 ký tự đầu
   của mã trong mọi phản hồi `/viec/*`. App khách nhận mã đầy đủ của CHÍNH mình (`routes/kh/giftCard.js:24`) là đường hợp lệ, không đụng.
6. **Hết hạn — rút gọn:** chỉ chạy UPDATE `hetHan` ở đường XIN (để gỡ khoá `ux_yeu_cau_cho`) và ở `GET /hop` (để "đã xử lý" có dòng hết hạn); đường duyệt / từ chối dựa
   vào vế `het_han > ?` sẵn trong câu ghi; đọc thì suy trạng thái bằng biểu thức (khuôn `sqlTrangThai`). Bớt ~10 dòng.
7. **Ca thử bổ sung vào bảng mục 5:**
   - A3: duyệt "Xin in" thẻ người khác / App bán (`lan_in = 0`) → tờ lần 1, KHÔNG có "IN LẠI"; thẻ bị nhập / huỷ / hết hạn trong lúc yêu cầu chờ rồi mới duyệt → 409,
     giao dịch rollback (yêu cầu vẫn `cho`, `lan_in` không đổi, 0 lệnh in); trạng thái "chờ máy in" qua cả `/gift-card/don/:id`; đơn App gift chưa có lệnh rồi duyệt →
     `themDonApp` vẫn xử lý đúng như trước (đếm lệnh của đơn).
   - A4: 409 DA_XU_LY có tên người + giờ trong `error`; chủ quán PUT /cai-dat PIN đúng → 200 và giá trị đổi; ngoài giờ mở cửa `/tom-tat` có `im: true`, trong giờ `false`.
   - A5: dòng từ chối / hết hạn không có "lần n" (chỉ dòng duyệt có `lan_in`).
   - A8: cách quản lý xác thực theo Q1 — sai 5 lần → bị khoá (bộ đếm có sẵn); quét bảng `pos_yeu_cau` + `kho_dien_bien` không có mã đầy đủ.
   - A9: phần "giao việc cho một người / Làm lại" dời đợt 2 cùng A6 (bài thử đợt 2 thêm ca); đợt 1 chạy đủ `npm test`, `--day-du`, `/ra-soat`, `/soat-bao-mat`, `cong.js chay`.
8. Không chọn: gộp `/tom-tat` vào nhịp hỏi đơn App (`DonAppNoi.jsx` — hỏi `/kh/don-app`, khác quyền / khác máy kêu); để hộp tự gọi danh sách phiếu kho (vẫn cần đếm
   chung cho số vàng ở menu → máy chủ gom một chỗ đơn giản hơn).

- **Q10 (mới)** Đợt 2 (A6) cần `server/kho/tinh.js` trong Phạm vi; cột đợt 2 đặt luôn trong bước 067 (đề xuất) hay mở bước 068?
