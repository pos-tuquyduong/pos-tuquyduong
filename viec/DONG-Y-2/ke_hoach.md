# DONG-Y-2 — kế hoạch (CHỜ DUYỆT)

**Nói ngắn:** thêm MỘT ô số trong Cài đặt › App khách hàng: "Bắt buộc đồng ý Chính sách riêng tư từ bản số [ ]" — mặc định **0 = TẮT**, nên gộp xong
chưa có gì thay đổi cho tới khi bạn gõ số. Khi bật (vd 2):
- **Khách MỚI** đăng ký trên App mà không tích đồng ý (hoặc tích bản cũ hơn 2) → App nhận mã `CHUA_DONG_Y`, **chưa tạo tài khoản**, mã 6 số vẫn còn dùng được.
- **Khách CŨ** chưa đồng ý bản 2 → vẫn đăng nhập, xem menu, điểm, ví, đơn như thường; **chỉ bị chặn ở nút Đặt đơn** bằng `CHUA_DONG_Y` → App mở màn đồng
  ý → khách bấm đồng ý (`POST /toi/dong-y`, đã có từ DONG-Y-1) → đặt lại là qua.

**Bạn cần:** đọc mục 8 (2 câu, mỗi câu có đề xuất) rồi trả lời "duyệt" hoặc sửa. Câu 1 là xin thêm MỘT file vào Phạm vi phiếu (`server/utils/maKhach.js`) —
không có file này thì không chặn được khách mới mà không làm lộ "SĐT nào là khách" (giải thích ở P2).

## 1. Code đã đọc (HEAD bd037d1 = main f17fa62 + phiếu, lượt này)
- `server/utils/dongY.js:1–28` — `chuanPhienBan` (số nguyên 1…9999), `docDongY` (MAX phien_ban | null), `ghiDongY` (chỉ ghi khi LỚN HƠN). Chú thích `:5`
  "Số bản hiện hành / bắt buộc KHÔNG lưu ở POS (App KH giữ)" — việc này đổi điều đó → sửa chú thích cùng dòng vá (K1 TU-CHAY-6).
- `server/utils/maKhach.js:178` `xacMinhMa`; `:192` `khach` = SĐT đã là khách chưa; `:193` `dy` (undefined | số | {loi}); `:194–202` khối CHỈ chạy khi **mã
  ĐÚNG + SĐT chưa là khách**: `:195` lỗi kiểu (XUNG_HO_SAI / DIA_CHI_QUA_DAI / YEU_CAU_KHONG_HOP_LE) → `:196–201` thiếu tên → `CAN_TEN` (kéo dài mã, chưa tốn
  lượt); `:204` giữ lượt thử; `:211` giao dịch tạo khách (`taoKhach` `:216`, quà `:220`, giới thiệu `:221`, ghi đồng ý `:227`).
- `server/routes/kh/index.js:117–131` xac-minh (`:124` `if (kq.loi) return bao(res, kq.loi)`); `:133` mat-khau (chỉ khách đã có — `matKhauKhach.js:52`
  đọc khách theo SĐT, không tạo); `:262` `router.use(xacThucKhach)`; `:291–301` GET /toi (`dong_y_phien_ban` `:296`); `:305–314` POST /toi/dong-y;
  `:455–461` báo giá (chỉ tính, không ghi); `:463–469` **POST /don** → `donApp.datDon`; `:524` xoá tài khoản gọi `xacMinhMa(kh.phone, ma)` (khách ĐÃ có).
- `server/utils/donApp.js:343–368` `datDon`: khoá gửi (`:345`), trả lại đơn cũ cùng khoá (`:347–354`), giữ lượt (`:355`)… — mọi loại đơn App (món, thẻ,
  nạp, gift card) đều qua cửa này (hợp đồng "Nạp = MỘT dòng của đơn App", `GIFT_KHONG_GOP`).
- Tạo khách từ App: CHỈ `maKhach.js:216` (grep `taoKhach` trong `server/`: còn customers.js, customers-v2.js, registrations.js, nang_cap/020, 022 — đều là quầy /
  nâng cấp, không qua `/api/kh`).
- `server/routes/kh/loi.js:9–67` bảng `LOI` (một mã → một trạng thái); 403 đã có ở `utils/doiQua.js:24` `QUA_DOI_O_QUAY`.
- `server/routes/settings.js:143` PUT /settings; `:184–190` khuôn NHU-CAU-1 `so_ngay_mon_moi`: CHỈ chủ quán (403 `CHI_CHU_QUAN`) + kiểm số (400
  `CAI_DAT_KHONG_HOP_LE`) TRƯỚC khi ghi; vị từ `chuanSoNgay` ở `utils/nhuCau.js:27`, đường đọc `:170` (vắng / hỏng → mặc định).
- `client/src/pages/CaiDat/AppKhachHang.jsx:30–36` tải `so_ngay_mon_moi` (404 = chưa cài → mặc định), `:102–111` ô số + nút Lưu (`data-viec`).
- `HOP_DONG_API_KH.md:3` PHIEN_BAN 44; `:127–139` Ghi chú v39 (`:128` "số bản hiện hành, bản nào bắt buộc: App KH giữ"; `:139` "CHƯA bật"); `:627` Mã lỗi;
  `:668–669` "Đã hẹn — DONG-Y-1"; `:682` máy đọc `phien_ban`; `:731–751` `ma_loi`; `:756` Nhật ký.
- `cong_cu/thu_HOPDONG_KH.js:231` ca v39 KHOÁ `!MA.has('CHUA_DONG_Y')` + "Đã hẹn" có `CHUA_DONG_Y` → việc này phải sửa ca đó (hành vi chủ quán đã duyệt đổi —
  LUAT §6.8: bài sửa thường, bản mới đỏ trên gốc). `:114–116` mỗi mã `ma_loi` phải có trong mục chữ "Mã lỗi"; `:257` I5 quét tĩnh mã trả ra ∈ `ma_loi`.
- `cong_cu/thu_DONGY1.js` (khuôn bài thử: database.js thật + libsql file tạm, `--may-chu`), `cong_cu/thu_NHUCAU1.js:619–629` thử màn App khách hàng (`chayMan`),
  `kiem_tra_truoc_khi_giao.js:929` `chayBaiThat('cong_cu/thu_DONGY1.js')`.
- `QUYET_DINH_CHU_QUAN.md:444–447` (02.12 17:27): POS chỉ ghi số · KHÔNG ghi đồng ý ở quầy · lúc đầu tuỳ chọn, ~1 tuần sau bật `CHUA_DONG_Y`, **ngày bật do
  chủ quán chốt** → công tắc mặc định 0 khớp đúng câu này.

## 2. Ba câu phiếu hỏi — trả lời đề xuất
| Câu | Đề xuất (đơn giản nhất) |
|---|---|
| Số bản bắt buộc lấy từ đâu | Cài đặt POS, khoá `dong_y_bat_buoc` trong `pos_settings` (không bảng mới, không bước nâng cấp). Vắng dòng = 0 = TẮT. Chỉ chủ quán sửa, số nguyên 0…9999. |
| Cửa nào trả `CHUA_DONG_Y` | (a) `POST /dang-nhap/xac-minh` — CHỈ khi mã ĐÚNG + SĐT chưa là khách (chỗ đang trả `CAN_TEN`); (b) `POST /don` (đặt đơn — mọi loại đơn App). Không cửa nào khác. |
| Mã trạng thái | **403** (một mã → một trạng thái ở cả hai cửa; "chưa được phép cho tới khi đồng ý", tách khỏi 400 lỗi dữ liệu). |

**App cũ / App iPhone trên TestFlight không bị khoá ngoài:**
1. Mặc định 0 → gộp xong không đổi gì; bạn chỉ gõ số SAU khi App KH báo bằng thư "App đã xử lý `CHUA_DONG_Y`" (thư App KH ở `viec/DONG-Y-2/BAO_APPKH.md`).
2. Khi bật, khách cũ KHÔNG bao giờ bị chặn đăng nhập / xem — App cũ tệ nhất chỉ hiện lời lỗi ở nút Đặt đơn. Lời lỗi tự giải thích cho App cũ:
   "Cần đồng ý Chính sách riêng tư mới của quán để tiếp tục".
3. App đăng ký đang có ô đồng ý (07.12) gửi `dong_y_chinh_sach` = bản App đang hiện → qua nếu ≥ số bắt buộc.
4. Lời nhắc ngay dưới ô số trong Cài đặt: "Gõ ĐÚNG số bản chính sách App đang hiện (hỏi App KH). Gõ số lớn hơn bản App có = khách mới không đăng ký được."

## 3. Thiết kế — phương án A / B, chọn
### P1. Vị từ + đọc số bắt buộc — `server/utils/dongY.js` (~+12 dòng)
- **A (chọn):** thêm `KHOA_BAT_BUOC = 'dong_y_bat_buoc'`; `chuanBatBuoc(v)` = chuỗi/số nguyên 0…`PHIEN_BAN_TOI_DA` → số | null (CÙNG vị từ cho đường ghi Cài
  đặt và đường đọc); **MỘT hàm** `canDongY(db, so)` = đọc khoá (`chuanBatBuoc(value) ?? 0`) rồi trả `batBuoc > 0 && !(so >= batBuoc)` (`so` null → thiếu) — dùng
  cho CẢ đăng ký lẫn đặt đơn (K4: một vị từ cho "có chặn"; gộp đọc + so theo soát kế hoạch). Sửa chú thích `:5` và `maKhach.js:175–177` ("TUỲ CHỌN").
- B: đọc thẳng `pos_settings` ở từng chỗ chặn — 2 câu SQL chép, 2 biểu thức so → lệch nhau (K4 BAN-HANG-1). Loại.
- Giá trị hỏng trong CSDL (chỉ có thể qua khôi phục tay — đường ghi đã kiểm) → 0 = tắt (không khoá ngoài khách); ghi ở CHƯA KIỂM của báo cáo.

### P2. Chặn khách MỚI ở đăng ký — `server/utils/maKhach.js` (~+2 dòng) — **CẦN THÊM VÀO PHẠM VI (câu 1)**
- **A (chọn):** trong khối `:194` (mã đúng + chưa là khách), SAU kiểm kiểu `:195` và SAU `CAN_TEN` `:196–201`, TRƯỚC giữ lượt `:204`:
  `if (await canDongY({ queryOne }, typeof dy === 'number' ? dy : null)) return { loi: 'CHUA_DONG_Y' };`
  → chưa tạo khách, chưa tiêu mã, chưa tốn lượt thử, chưa phát quà / giới thiệu; gửi lại cùng mã kèm số đúng là qua.
- B (trong phạm vi hiện tại): chặn ở route `index.js:117` TRƯỚC `xacMinhMa` khi SĐT chưa là khách → route phải đọc "SĐT có là khách không" khi **chưa biết mã
  đúng** → ai cũng dò được SĐT nào là khách của quán bằng mã bừa (hợp đồng A5 / LUAT §4 lộ dữ liệu khách). Chặn SAU `xacMinhMa` thì khách đã được tạo + đã
  phát quà. **Loại** — vì vậy cần câu 1.
- Thứ tự `CAN_TEN` trước `CHUA_DONG_Y`: thiếu tên thì hỏi tên trước (giữ hành vi kéo dài mã của CAN_TEN), có tên mà chưa đồng ý thì hỏi đồng ý.
- Khách CŨ qua xac-minh: không đi vào khối `:194` → không bao giờ bị chặn (kể cả cửa xoá tài khoản `index.js:524`).

### P3. Chặn đặt đơn khách CŨ — `server/routes/kh/index.js` (~+3 dòng) + `loi.js` (+1 dòng)
- **A (chọn):** POST /don `:463`, dòng đầu trong `try`: `if (await canDongY({ queryOne }, await docDongY({ queryOne }, req.khach.id))) return bao(res, 'CHUA_DONG_Y');`
  `loi.js`: `CHUA_DONG_Y: [403, 'Cần đồng ý Chính sách riêng tư mới của quán để tiếp tục']` (một lời đúng cho cả đăng ký lẫn đặt đơn).
- B: chặn trong `donApp.datDon` (ngoài Phạm vi, dài hơn) hoặc chặn thêm các cửa ghi khác (nhận điểm, đổi quà, gift card nhập, sửa hồ sơ…) — phiếu đề xuất chỉ đặt
  đơn; thêm cửa = thêm luồng App phải xử lý. Loại (nếu bạn muốn chặn thêm cửa nào, nói ở câu 2).
- Hệ quả biết trước: đơn ĐÃ tạo trước khi bật, App gửi lại cùng `khoa_gui` → nhận `CHUA_DONG_Y` thay vì đơn cũ; đồng ý xong gửi lại → nhận đúng đơn cũ
  (`donApp.js:354`) — không đơn thứ hai, không trừ ví hai lần.

### P4. Ô số trong Cài đặt — `server/routes/settings.js` (~+7 dòng) + `client/src/pages/CaiDat/AppKhachHang.jsx` (~+15 dòng) + `client/dist/`
- **A (chọn):** chép đúng khuôn `so_ngay_mon_moi` (`settings.js:184–190`): khoá `KHOA_BAT_BUOC` trong thân → không phải chủ quán 403 `CHI_CHU_QUAN`;
  `chuanBatBuoc` null → 400 `CAI_DAT_KHONG_HOP_LE` — TRƯỚC khi ghi gì. Màn: ô số `data-viec="dong-y-bat-buoc"` (min 0, max 9999), nút Lưu
  `data-viec="luu-dong-y"` (khoá khi không phải số nguyên), 404 = 0; lời dưới ô như mục 2.4. Build `client/dist`.
- B: công tắc bật/tắt + ô số riêng (2 khoá) — thêm một trạng thái lệch được (bật mà số 0). Loại; 0 = tắt là đủ.

### P5. Hợp đồng + thư App KH
- `HOP_DONG_API_KH.md`: PHIEN_BAN 45 (số kế tiếp — lúc gộp lệch thì chat lấy số kế tiếp), khối máy đọc `phien_ban` 45 + `CHUA_DONG_Y` vào `ma_loi`; mục chữ
  "Mã lỗi" thêm `CHUA_DONG_Y` 403; "Ghi chú v45" (hai cửa, điều kiện, thứ tự CAN_TEN → CHUA_DONG_Y, mã không bị tiêu, khách cũ chỉ chặn `POST /don`, số bắt buộc ở
  Cài đặt POS mặc định 0); sửa câu v39 `:128`, `:132` ("App cũ chạy nguyên" — chỉ đúng khi công tắc 0), `:139`; dòng bảng xac-minh `:28` và `POST /don` `:54` thêm
  `CHUA_DONG_Y`; mục "Đăng ký 3 bước" `:584–587` và mục Đặt đơn `:542–560` thêm một câu (K4: grep cả file "App KH giữ", "CHƯA bật", "TUỲ CHỌN", "CAN_TEN"); bỏ
  mục "Đã hẹn — DONG-Y-1" (câu "xoá tài khoản giữ dòng đồng ý" đã có ở Ghi chú v39 `:139`); nhật ký v45. Không cửa mới, không xoá / đổi tên trường.
- `viec/DONG-Y-2/BAO_APPKH.md`: thư App KH — mã mới, hai cửa, việc App cần làm (màn đồng ý khi nhận `CHUA_DONG_Y` ở Đặt đơn → `POST /toi/dong-y` bản App đang hiện →
  gửi lại đơn cùng `khoa_gui`; đăng ký nhận `CHUA_DONG_Y` → gửi lại cùng mã kèm `dong_y_chinh_sach` — mã chỉ sống 5 phút, `CHUA_DONG_Y` KHÔNG kéo dài mã như
  `CAN_TEN`: App hỏi đồng ý ngay trên form đăng ký), và xin App báo lại "đã xử lý" để chủ quán bật.

### Ước lượng
| File | Dòng (±) |
|---|---|
| server/utils/dongY.js | +10 |
| server/utils/maKhach.js (câu 1) | +2 (import + một dòng chặn) +1 chú thích |
| server/routes/kh/index.js · loi.js | +3 · +1 |
| server/routes/settings.js | +7 |
| client/src/pages/CaiDat/AppKhachHang.jsx (+ dist build) | +15 |
| HOP_DONG_API_KH.md | ~+15 / −4 |
| cong_cu/thu_DONGY2.js (mới, khuôn thu_DONGY1 + đơn mẫu khuôn thu_KHMUA1) | ~320 |
| cong_cu/thu_HOPDONG_KH.js · thu_NHUCAU1.js · kiem_tra_truoc_khi_giao.js | ~+8 / −1 · +10 · +1 |
| viec/DONG-Y-2/dot_bien.py · BAO_APPKH.md | ~130 · ~30 |
Code chạy thật ≈ 40 dòng. Không bảng mới (Phạm vi cho `nang_cap/07*` và `chay.js` — KHÔNG dùng).

## 4. Bài thử — `cong_cu/thu_DONGY2.js` (máy chủ thật + CSDL file tạm, khuôn thu_DONGY1: chỉ thay `ketNoiKho`, `--may-chu` cho đột biến) + UI ở thu_NHUCAU1
Ánh xạ 1-1 với `## Nghiệm thu` của phiếu. Mọi ca "phải chặn" có đối chứng "phải qua" chỉ khác đúng một điều kiện (K3).

**N1 — số bản do chủ quán đặt, mặc định 0, không số cứng**
- S1 chủ quán PUT `dong_y_bat_buoc: '2'` → 200, CSDL `'2'`. S2 quản lý ĐƯỢC CẤP `manage_settings` (khuôn `thu_WALLET1.js:349` — không cấp thì `checkPermission`
  chặn trước, ca xanh oan) PUT → 403 **code `CHI_CHU_QUAN`**, CSDL không đổi.
- S3 sai: `'-1'`, `'1.5'`, `'abc'`, `'10000'`, `''`, `null` → 400 `CAI_DAT_KHONG_HOP_LE`, không ghi. Biên phải qua: `'0'`, `'9999'` → 200.
- S4 **không có dòng cài đặt** (mặc định, K3 HOC-2b) → khách mới không gửi đồng ý vẫn đăng ký 200; khách cũ null vẫn đặt được (qua cổng).
- U1 (thu_NHUCAU1, màn App khách hàng) có ô `dong-y-bat-buoc` hiện `0` khi 404; U2 gõ 3 + Lưu → gửi `{ dong_y_bat_buoc: '3' }` (nút Lưu riêng — A5f2 `put` ×1 giữ
  nguyên); U3 gõ `abc` → nút Lưu khoá. U4 đã lưu `2` → ô hiện `2`; lỗi khác 404 → KHÔNG vẽ ô (không hiện "0" sai) — api giả của thu_NHUCAU1 `:465` luôn 404,
  nên U4 thêm một api giả trả giá trị / lỗi 500 cho riêng ca này.
- Tĩnh: không số bắt buộc cứng — vị từ chỉ đọc qua `canDongY` (đột biến VS-SO-CUNG bắt).

**N2 — khách MỚI**
- D1 bắt buộc 2, **quà chào mừng BẬT + gửi mã giới thiệu ĐÚNG** (để vế "không quà / không giới thiệu" không xanh suông), SĐT mới + tên + xưng hô, KHÔNG gửi
  `dong_y_chinh_sach` → 403 `CHUA_DONG_Y`; không có khách; mã chưa dùng (`dung_luc` null), `so_lan_thu` 0; không quà / không dòng giới thiệu / sổ đồng ý 0 dòng.
  Đối chứng D3 cùng cấu hình → có quà + dòng giới thiệu.
- D2 gửi 1 (< 2) → `CHUA_DONG_Y`, như D1. D3 gửi **2 (= bắt buộc, biên)** → 200, khách tạo, sổ `dang_ky` 2 (K5). D4 gửi 3 → 200.
- D5 sau D1, gửi lại CÙNG mã kèm 2 → 200 (mã không bị tiêu).
- D6 mã SAI + chưa đồng ý → `MA_SAI` (KHÔNG `CHUA_DONG_Y` — không lộ SĐT là khách hay chưa); D6b SĐT là khách + mã sai → cùng `MA_SAI`.
- D7 thiếu tên + chưa đồng ý → `CAN_TEN` (thứ tự). D8 gửi `"2"` (chuỗi) → 400 `YEU_CAU_KHONG_HOP_LE` (giữ hành vi DONG-Y-1).

**N3 — khách CŨ chưa đồng ý: không chặn đăng nhập / xem; chặn đặt đơn**
- C1 bắt buộc 2, khách quầy tạo (null): xac-minh 200 · mat-khau 200 · GET /toi 200 · /diem · /don (danh sách) · /gio/bao-gia → không cửa nào `CHUA_DONG_Y`.
- Đơn mẫu: MỘT thân đơn HỢP LỆ (một món, trả ví, khoá gửi mới mỗi ca) dựng theo khuôn `thu_KHMUA1.js` (món + giờ mở cửa + số dư ví). Mọi ca dưới chỉ khác
  đúng một điều kiện (công tắc / số đã đồng ý).
- C2 bắt buộc 2, khách null, thân hợp lệ → 403 `CHUA_DONG_Y`, 0 dòng `pos_don_app`, ví không đổi. Đối chứng C5: **công tắc 0**, CÙNG thân → 200 + 1 đơn (K5 phiếu).
- C3 khách đã đồng ý 1 < 2 → `CHUA_DONG_Y`. C4 POST /toi/dong-y 2 → CÙNG thân → 200 + 1 đơn (K5). C4b đồng ý 3 > 2 → 200.
- C7 bắt buộc 2 → 0 khi khách vẫn null → 200 ngay (đọc mỗi lần, không nhớ đệm).
- C8 (hệ quả P3) đơn tạo khi công tắc 0 → bật 2 → gửi lại cùng `khoa_gui` → 403; đồng ý 2 → gửi lại → trả ĐÚNG đơn cũ (cùng mã, `pos_don_app` vẫn 1 dòng, ví trừ 1 lần).
- C9 xoá tài khoản: khách cũ chưa đồng ý, bắt buộc 2, xác thực bằng mã đúng → KHÔNG `CHUA_DONG_Y` (đi tiếp tới bước xoá).
- Không có ca "hai người cùng bấm": cổng chỉ ĐỌC, bị chặn thì không ghi gì — ca song song không bắt được đột biến nào (soát kế hoạch); việc không đụng tiền.

**N4 — hợp đồng + thư**
- H1 (thu_HOPDONG_KH, ca v45 mới): `CHUA_DONG_Y` ∈ `ma_loi` + trong mục chữ "Mã lỗi"; có "Ghi chú v45" nhắc hai cửa + `dong_y_bat_buoc` + 403; nhật ký v45; PHIEN_BAN ≥ 45;
  "Đã hẹn" hết DONG-Y-1. Ca v39 `:231` sửa: bỏ vế "Đã hẹn có CHUA_DONG_Y / không ở ma_loi", giữ vế "giữ dòng đồng ý" (chuyển sang đọc Ghi chú v39).
- H2 I5 có sẵn: mã trả ra qua `/api/kh` ∈ `ma_loi` (tự bắt nếu thêm vào loi.js mà quên hợp đồng). Thư App KH: đọc tay, không phép máy.
- `kiem_tra_truoc_khi_giao.js`: thêm `chayBaiThat('cong_cu/thu_DONGY2.js')`.

**Đỏ trên gốc:** thu_DONGY2 (chưa có khoá / mã / chặn), U1–U3 (chưa có ô), H1 (gốc v44). Bài cũ thu_DONGY1, thu_KH1, thu_KHMUA1 phải xanh nguyên (mặc định 0).

## 5. Đột biến `viec/DONG-Y-2/dot_bien.py` (khuôn DONG-Y-1: bản chép thật server/ + client/src, đối chứng, BẮT = ✗ khớp đúng ca)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| maKhach chặn đăng ký | BV-CHAN-DANG-KY (xoá dòng chặn) | D1 |
| | VS-CHAN-SAU-LUOT (chặn sau giữ lượt `:204`) | D1 (`so_lan_thu` 0) — D5 KHÔNG bắt (mã cho 5 lượt) |
| | VS-DONG-Y-TRUOC-TEN (chặn đặt TRƯỚC `CAN_TEN`) | D7 |
| | VS-CHAN-TRUOC-MA (chặn cả khi mã sai) | D6 |
| | VS-CHAN-KHACH-CU (chặn cả khách cũ ở xac-minh) | C1, C9 |
| index.js chặn đặt đơn | BV-CHAN-DAT-DON | C2 |
| vị từ canDongY | VS-BANG-LA-THIEU (`>=` → `>`: đồng ý đúng bản bắt buộc vẫn chặn) | D3, C4 |
| | VS-TAT-VAN-CHAN (`batBuoc > 0` → `>= 0`) | S4, C5 |
| | VS-NULL-LA-DU (`so` null coi như đủ) | C2 |
| | VS-SO-CUNG (bỏ đọc Cài đặt, bắt buộc cứng 1) | C7 / S4 |
| canDongY (đọc khoá) | VS-MAC-DINH-BAT (vắng dòng → 1) | S4 |
| settings.js | BV-QUYEN-CHU (bỏ cổng chủ quán) | S2 |
| | BV-KIEM-SO (bỏ kiểm số) | S3 |
| | VS-NHAN-SO-AM (vị từ nhận `-1`) | S3 |
| AppKhachHang.jsx | BV-O-SO (ô không vẽ) | U1 |
| | VS-SAI-KHOA (gửi sai tên khoá) | U2 |
| loi.js | VS-MA-400 (CHUA_DONG_Y 400) | D1 / C2 (so đúng 403) |
Mọi tên đột biến + bảng này chép vào `trang_thai.md` (A17, A18).

## 6. Đường song song (K4)
- Tạo khách từ App: chỉ `maKhach.js:216` (grep `taoKhach`). Đăng nhập mật khẩu: chỉ khách đã có (`matKhauKhach.js:52`). Xoá tài khoản: `xacMinhMa` với khách đã có.
- Đặt đơn: mọi loại đơn App qua `POST /don` (món, thẻ, nạp, gift card); báo giá không ghi — không chặn.
- Hai đường đọc số bắt buộc (đăng ký, đặt đơn) dùng CÙNG `canDongY`; đường ghi Cài đặt dùng CÙNG `chuanBatBuoc` với đường đọc.
- Câu "App KH giữ số bắt buộc" có ở `dongY.js:5` và hợp đồng `:128` — sửa cả hai; grep "CHƯA bật" / "Đã hẹn" trong hợp đồng.
- Khôi phục sao lưu: `pos_settings` khôi phục như mọi khoá — số hỏng → 0 (tắt).

## 7. Luồng hợp lệ phải KHÔNG bị chặn (K5) — mỗi luồng một ca
Công tắc 0 (S4, C5) · khách mới đồng ý = / > bắt buộc (D3, D4) · gửi lại cùng mã sau CHUA_DONG_Y (D5) · khách cũ đăng nhập mã / mật khẩu, xem /toi, /diem, /don, báo giá
(C1) · khách cũ đồng ý xong đặt đơn (C4, C4b) · hạ số bắt buộc về 0 (C7) · chủ quán lưu 0 / 9999 (S3 biên) · App cũ không gửi trường khi công tắc 0 (S4) ·
DỮ LIỆU CŨ: khách quầy tạo hộ (null) khi công tắc 0 (S4, C5).

## 7b. Soát kế hoạch (agent phụ chỉ đọc, 08.12) — đã sửa vào mục 3–5
Xác nhận cần `maKhach.js` (hai cách lách trong phạm vi đều tệ hơn: đổi `dong_y_chinh_sach` thành sai kiểu làm mất ghi đồng ý của khách cũ; bỏ `ten` để ép `CAN_TEN`
tiêu lượt kéo dài mã). Đã sửa: gộp `canDongY`; C2 có đối chứng cùng thân hợp lệ; thêm C8 (gửi lại khoá cũ), C9 (xoá TK), U4; S2 cấp quyền + so code; D1 bật quà
+ mã giới thiệu; D5 không còn ghi là bắt VS-CHAN-SAU-LUOT; thêm VS-DONG-Y-TRUOC-TEN; bỏ C6; thêm các câu hợp đồng cũ `:28 :54 :132 :542–560 :584–587` và chú thích
`maKhach.js:175–177`; thư App KH nhắc mã 5 phút; lời lỗi trung tính. Ca v39 của thu_HOPDONG_KH: vế "giữ dòng đồng ý" đọc Ghi chú v39 bằng mẫu khớp chữ thật
("GIỮ các dòng đồng ý"). Đơn App chỉ chèn ở `donApp.js:386` qua `POST /don`; cửa `thanh-toan.js` đều cần đăng nhập nhân viên.

## 8. Câu hỏi cho chủ quán (đề xuất của máy ở mỗi câu)
1. **Thêm `server/utils/maKhach.js` vào `## Phạm vi` của phiếu?** Đây là file xử lý "nhập mã 6 số để đăng ký". Chặn khách mới chưa đồng ý phải nằm Ở ĐÂY, ngay
   sau khi biết mã đúng — chặn ở chỗ khác thì hoặc lộ "SĐT nào là khách của quán", hoặc tài khoản đã bị tạo + đã phát quà. Chỉ thêm ~2 dòng. **Đề xuất: thêm.**
2. **Khách cũ chưa đồng ý: chỉ chặn nút Đặt đơn (như phiếu gợi ý), mã 403?** Đăng nhập, xem menu / điểm / ví / đơn, nhận điểm, đổi quà vẫn được. **Đề xuất: đúng như
   vậy.** (Muốn chặn thêm cửa nào thì kể tên.)

## 9. Phần 2 — chặn thêm 4 cửa + câu giải thích (chủ quán duyệt 10.12 18:52 — làm thẳng, không chờ duyệt lại)
Đọc lượt này (11.12, HEAD 36b1084): `server/routes/kh/index.js` (router.use(xacThucKhach) ngay trước `/gift-card/nhap`; `POST /qua/:id/doi` gọi
`doiQua.doiQua`; `nhanQuaToken` giữ lượt `giuLuotNhanMa` TRƯỚC khi gọi hàm quầy; `POST /don` có dòng `canDongY` viết tại chỗ), `server/routes/kh/giftCard.js`
`nhap` (giới hạn thử trong `nhapCoGioiHan`), `server/routes/kh/loi.js` (`CHUA_DONG_Y` 403), `server/utils/dongY.js` (`canDongY`, `docDongY`).

### P6. Một cổng cho 5 cửa — `server/routes/kh/index.js`
- **A (chọn):** hàm cổng `chanChuaDongY(req, res, next)` đặt NGAY sau `router.use(xacThucKhach)` (gọi CÙNG `canDongY(docDongY(req.khach.id))`, lỗi CSDL → 500
  `LOI_MAY_CHU`), gắn làm đối số thứ hai của 5 route: `POST /don` (thay dòng viết tại chỗ), `POST /nhan-diem`, `POST /nhan-ma-bill`, `POST /qua/:id/doi`,
  `POST /gift-card/nhap`. ~+10 / −1 dòng, 1 file. Cổng đứng TRƯỚC giữ lượt (`giuLuotNhanMa`, giới hạn gift card) → 403 không tốn lượt (cùng luật `POST /don`).
- **B:** chép dòng `if (await canDongY(...)) return bao(...)` vào từng handler (index.js ×3 + giftCard.js + nhanQuaToken) — ~5 chỗ, dễ lệch vị trí (K4: một
  chỗ đặt sau giữ lượt). Bỏ.
- Đường song song (K4): mọi cửa App ghi tiền / điểm / ví của khách: `POST /don` (mọi loại đơn), `/don/:ma/huy` (huỷ — KHÔNG chặn: huỷ đơn đã có, hoàn tiền về
  khách, chặn thì kẹt tiền), `/nhan-diem`, `/nhan-ma-bill`, `/qua/:id/doi`, `/gift-card/nhap`, `/toi/dong-y` (cửa đồng ý — không chặn), `/toi/xoa-tai-khoan`
  (không chặn — quyền xoá dữ liệu), `PUT /toi`, `/pin`, `/mat-khau`, `/thiet-bi`, `/danh-gia/*`, `/giao/bao-phi`, `/gio/bao-gia` (không ghi tiền) — đúng
  danh sách phiếu. Quầy (`/api/pos/*`) không đụng.

### P7. Câu giải thích — `server/routes/kh/loi.js`
`CHUA_DONG_Y: [403, 'Để tiếp tục, bạn cần đọc và đồng ý Chính sách của quán']` — MỘT câu cho mọi cửa (cả đăng ký mới). Không "bấm để…" vì App tự mở màn đồng ý.

### P8. Hợp đồng + thư App KH
- Giữ `PHIEN_BAN: 45` (v45 CHƯA gộp — cùng PR, cùng số; chat đổi số lúc gộp nếu main đã đi trước). Ghi chú v45: thêm đoạn 4 cửa + nguyên văn câu + "App nhận
  `CHUA_DONG_Y` ở BẤT KỲ cửa nào → hiện câu (`error`) + mở màn đồng ý → `POST /toi/dong-y` → làm lại đúng thao tác vừa bấm"; dòng "Mọi cửa khác" bỏ 4 cửa;
  dòng bảng 4 cửa thêm 403 `CHUA_DONG_Y` (v45); mục "Mã lỗi" dòng v45 kể đủ cửa; nhật ký v45 bổ sung. `BAO_APPKH.md` viết lại "Hai cửa" → "Các cửa".

### Bài thử (đỏ trước — trên gốc 9490226 và trên HEAD 36b1084)
- `cong_cu/thu_DONGY2.js` khối [E], mỗi cửa (E1 nhận điểm, E2 nhận mã bill, E3 đổi quà, E4 nhập gift card) BA ca, CÙNG khách + CÙNG thân, chỉ khác một điều kiện:
  (a) bật 2 + chưa đồng ý → 403 `CHUA_DONG_Y` (+ không ghi: nhận-* không thêm dòng `pos_kh_lan_thu`; đổi quà điểm không đổi; gift không đổi ví);
  (b) công tắc '0' → KHÔNG `CHUA_DONG_Y`, đúng trả lời của cửa (mã thử không có → mã lỗi của chính cửa; đổi quà → 200 trừ điểm);
  (c) bật 2 + đã đồng ý 2 → như (b). E5: lời `error` của `CHUA_DONG_Y` ở đăng ký mới, `POST /don` và 4 cửa = ĐÚNG câu viết tay. C1 thêm xem `GET /qua`,
  `GET /gift-card/da-mua` (vẫn 200).
- `cong_cu/thu_HOPDONG_KH.js` ca v45c: dòng bảng 4 cửa có `CHUA_DONG_Y`; Ghi chú v45 kể 4 cửa + câu = `loi.js` + "làm lại"; dòng "Mọi cửa khác" không còn 4
  cửa; mục chữ "Mã lỗi" dòng v45 kể 4 cửa.
- Đột biến: BV-CHAN-NHAN-DIEM, BV-CHAN-NHAN-MA-BILL, BV-CHAN-DOI-QUA, BV-CHAN-GIFT-NHAP (gỡ cổng từng cửa), BV-CHAN-DAT-DON (neo mới), VS-CHAN-SAU-GIU-LUOT
  (cổng dời vào nhanQuaToken SAU giữ lượt → E1/E2 "không tốn lượt" bắt), VS-LOI-CU (câu cũ) → E5.
- K5 — phải KHÔNG bị chặn: công tắc 0 (E*b), đã đồng ý (E*c), xem `/qua`, `/gift-card/da-mua`, `/diem`, `/vi`, `/don`, `/toi` (C1), huỷ đơn (C9b + VS-CHAN-HUY-DON, vòng sửa 4) / xoá TK (C9), quầy.
- Vòng sửa 1 (soát 11.12): "quầy không đổi" khoá cho CẢ BỐN hàm dùng chung App ↔ quầy — E6 (doiQua), E7 (nhapCoGioiHan), E8 (nhanDiemMaBill, nhanMaUuDai) +
  đột biến VS-CHAN-CA-QUAY, VS-GIFT-CA-QUAY, VS-DIEM-CA-QUAY, VS-MA-BILL-CA-QUAY; E4d (gift card: 403 không tính lượt sai) + VS-GIFT-SAU-GIU-LUOT.
- Vòng sửa 2 (soát 11.12): câu trên chỉ đủ khi ca quầy đi tới bước GHI thật — E7 thẻ gift card thật, E8 bill thật + chương trình bật; thêm đột biến cổng đặt SÂU
  VS-GIFT-SAU-TIM, VS-DIEM-SAU-TIM, VS-MA-BILL-SAU-TIM.
