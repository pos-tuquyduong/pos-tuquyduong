# OTP-QUAY-2 — Kế hoạch (CHỜ DUYỆT)

Đọc code thật trên `d5f407f` (= main 28c4dbf + phiếu). Mọi chỗ dẫn dưới đây là file:dòng đọc trong lượt này. Đã qua một agent soát độc lập (4 câu) + một agent rà bài thử cũ — các điểm
họ bắt đã sửa vào bản này (đánh dấu ⟵soát).

## 0. Hiện trạng đã kiểm (K1)
- `server/routes/kh/quay.js:22-30` — `POST /api/pos/kh/cap-ma`: chỉ `authenticate` + `canCauHinhKhach` → `capMaQuay(sdt, req.user.username, req.ip)`. Không xét vai, không xét số.
  Đây là chỗ GỌI DUY NHẤT của `capMaQuay`; không đường nào khác chèn `nguon='quay'` (đã grep).
- `server/utils/maKhach.js:106-112` — `capMaQuay` chèn thẳng một dòng `nguon='quay'` (mã băm HMAC, `cap_boi`, `ip`), không giới hạn.
- `server/utils/maKhach.js:192-249` — `xacMinhMa`: mã quầy đúng → token có `xm` (`routes/kh/index.js:166` `tokenXacMinh`) → được **đặt lại mật khẩu / PIN App mà không cần cái cũ**.
  Tức là: ai cầm mã quầy = chiếm trọn tài khoản. Đúng lỗ chủ quán chỉ ra.
- `server/utils/guiMaKhach.js:89-94` — chỉ `quay` / `gia` → trên quầy thật MỌI lần khách đăng nhập App đều cần mã quầy (kể cả lần đăng ký đầu).
- `server/utils/xacNhanDuyet.js:115-118` — `xacNhanNguoiDuyet(user, body)`: chủ quán `body.pin` (PIN chủ quán, khoá 5 lần / 15 phút trong CSDL — `pinChuQuan.js:57-68`),
  quản lý `body.pin_duyet` (PIN duyệt 6 số, bộ đếm `giuLuot('nv#id','pin_duyet')` — `quyenThem.js:53-61`). Cả hai hàm **tốn một lượt kể cả khi PIN trống** (`pinChuQuan.js:60-63`, `quyenThem.js:53-56`).
- `server/routes/registrations.js:23-37` — `DAU_VET_KHACH`: danh sách bảng "khách đã có giao dịch" chủ quán chốt (KHACH-APP-1 Q6b) — dùng lại cho vị từ "đã có tài khoản".
- Hộp Cần duyệt: `server/viec/` (`tinh.js:10-30` LOAI, `duLieu.js:149-175` kiemViec — loại lạ rơi về lỗi ở `:166`, `:181` lamViec, `:219` xinViec, `:304` duyet);
  màn `client/src/pages/Viec/HopDuyet.jsx:34,119` vẽ chung theo `mo_ta` → loại mới KHÔNG cần sửa màn Việc. Quầy gửi xin bằng `guiXin(loai, du)` (`client/src/components/xinDuyet.js:34`, gọi `viecApi.xin`).
- Hộp tin App: `server/thong_bao/duLieu.js:169-179` `hopKhach` gộp tin ưu đãi + tin đơn (tin đơn SUY từ bảng `tb_da_gui`). Cửa hộp tin trả 404 khi công tắc `tb_bat` tắt (`thong_bao/cuaKhach.js:17`).
- Đẩy tin: `server/utils/thongBao.js:57-62` `xep` (hàng đợi chung) + `:123` `guiMay` (một máy, tự gỡ máy hỏng). Tin đơn chỉ gửi khi `tb_bat = '1'` (`:159-160`).
- Cài đặt chỉ-chủ-quán: khuôn `server/routes/settings.js:250-255` (DONG-Y-2). Khôi phục nhật ký cài đặt KHÔNG lách được: chỉ khôi phục `flash_` / `doi_qua_bat`
  (`utils/nhatKyCaiDat.js:25`) và đi lại qua cùng cổng PUT (`settings.js:164`) ⟵soát.
- `server/viec/duLieu.js` đã 506 dòng → phần riêng của loại mới tách file như `tangTay.js`.

## 1. Định nghĩa "SĐT đã có tài khoản" (luật 2 — MỘT vị từ `daCoTaiKhoan(q, sdt)` trong `server/utils/capMaQuay.js`)
Theo lời chủ quán "số mới = chưa có tiền / điểm / ví / gói". Đã có tài khoản khi CÓ MỘT trong:
1. **Đã từng đăng nhập App**: có mã đăng nhập đã dùng (`pos_kh_ma_dang_nhap`, `nguon IN ('quay','gui')`, `dung_luc IS NOT NULL`) · hồ sơ khách `created_by = 'app_kh'` ·
   khách đã đặt mật khẩu App (`pos_customers.mat_khau_bam` không rỗng) · có máy nhận thông báo (`tb_thiet_bi`). Ba dấu sau còn nguyên khi dòng mã cũ bị dọn ⟵soát.
2. **Có giá trị / lịch sử**: ví có số khác 0 (`balance` / `total_topup` / `total_spent` — cùng điều kiện `registrations.js:34`) hoặc có dòng ở MỘT bảng của `DAU_VET_KHACH`
   (đơn, giao dịch ví, điểm, gói, thẻ hạng, voucher, đổi quà, hoàn tiền, phiên thanh toán, đơn App, là chủ ví gia đình `parent_phone`) — TRỪ `pos_kh_ma_dang_nhap`
   (mã đã cấp mà chưa dùng không làm số thành "cũ").
- KHÔNG tính: hồ sơ vừa "Thêm khách" ở quầy mà chưa có gì (K5: luồng "thêm khách rồi cấp mã App" đang dùng); PIN thanh toán đặt ở quầy (`pin_code`) — không phải đăng nhập
  App, không phải giá trị (khách có PIN mà có tiền thì đã dính vế 2).
- Khách đã xoá tài khoản: SĐT đã được ẩn danh (`utils/xoaTaiKhoan.js`) → thành số mới. Đúng ý "tài khoản không còn".
- Gom: chuyển `DAU_VET_KHACH` sang `server/utils/dauVetKhach.js` (một nguồn); `registrations.js` dùng lại, câu xoá của nó giữ NGUYÊN nghĩa (vẫn tính cả `pos_kh_ma_dang_nhap`) — ca K5 khoá.

## 2. Luật cấp mã ở quầy (route `POST /api/pos/kh/cap-ma`, thứ tự kiểm — rẻ trước, không tốn lượt PIN oan)
Kiểm nằm TRONG thân route, sau `authenticate` + `canCauHinhKhach` (401 / 503 cũ giữ nguyên).
1. SĐT qua `chuanSdt` (đã có — `+84`, dấu cách → cùng một số). Sai → 400 `SDT_KHONG_HOP_LE` như cũ.
2. `soCu = daCoTaiKhoan(sdt)`.
3. `soCu` và vai không phải owner / manager → **403 `SO_DA_CO_TAI_KHOAN`** "Số này đã có tài khoản App — nhờ quản lý cấp mã (cần PIN duyệt)". Không sinh mã. Ghi một dòng "bị chặn" (mục 4).
   **Lượt vượt đã duyệt KHÔNG mở được bước này** — vượt chỉ nới trần ngày, không bao giờ nới vai / PIN ⟵soát.
4. `soCu` và thiếu PIN (owner thiếu `pin`, manager thiếu `pin_duyet`) → **400 `CAN_PIN`** (màn hiện ô PIN) — KHÔNG gọi hàm kiểm PIN.
5. Người cấp không phải owner: đọc trước giới hạn — đã đủ trần ngày và KHÔNG có lượt vượt dùng được → **429 `QUA_GIOI_HAN_CAP_MA`** kèm `{ gioi_han: 'nguoi_cap' | 'sdt' }`
   (màn hiện nút "Xin chủ quán cho cấp thêm"). Kiểm TRƯỚC PIN → lần bị chặn vì trần không tốn lượt PIN.
6. `soCu` → `xacNhanNguoiDuyet(req.user, body)` (hàm chung; sai → lỗi của hàm: PIN_DUYET_SAI / PIN_CHU_QUAN_SAI / 429 / 423 — **bộ đếm có sẵn**).
7. Ghi mã:
   - owner: chèn thẳng (không trần);
   - người khác: **MỘT câu `INSERT … SELECT … WHERE (đếm mã quầy của người cấp hôm nay) < trần AND (đếm mã quầy của SĐT hôm nay) < trần`** (khuôn `xinMaGui` `maKhach.js:121-130`)
     → `changes = 1` mới có mã. Gửi dồn 20 yêu cầu khi còn 1 lượt → đúng 1 dòng (LUAT §5);
   - câu trên `changes = 0` → **lượt vượt**: MỘT giao dịch: `UPDATE pos_yeu_cau SET du_lieu = json_set(du_lieu,'$.da_dung', now) WHERE id = (SELECT id FROM pos_yeu_cau WHERE loai='vuot_cap_ma'
     AND trang_thai='duyet' AND nguoi_xin = ? AND khach_sdt = ? AND xu_ly_luc >= đầu ngày AND json_extract(du_lieu,'$.da_dung') IS NULL ORDER BY id LIMIT 1) AND json_extract(du_lieu,'$.da_dung') IS NULL`
     → `changes = 1` thì chèn mã kèm `vuot_yc_id`; không có → 429 như bước 5. **Một lần duyệt = một mã** (dùng lần 2 → `changes = 0`; hai lần duyệt → hai mã, không gộp — `id = (… LIMIT 1)` ⟵soát).
- "Ngày" = ngày giờ VN của `getNow()` (`tao_luc >= 'YYYY-MM-DDT00:00:00'`). Dòng "bị chặn" không tính vào trần.
- Trần chỉ đếm mã QUẦY (`nguon='quay'`); luồng App tự xin mã (`nguon='gui'`, `xinMaGui`) **không đổi một dòng** (phiếu Cấm).
- Hằng mặc định + đọc Cài đặt ở `server/utils/capMaQuay.js`, KHÔNG thêm vào `GIOI_HAN` của `maKhach.js` (bài cũ `thu_KH1.js:381-385` đòi mọi khoá `GIOI_HAN` dùng ngay trong maKhach.js).
- Hàm nội bộ `maKhach.capMaQuay(sdt, nguoiCap, ip)` giữ dạng gọi cũ (VIQUA1 / GIOITHIEU1 gọi thẳng) — thêm tham số tuỳ chọn cuối, mặc định = hành vi cũ. Mã lỗi mới trả ở route quầy
  (không thêm `{ loi: 'X' }` vào maKhach.js — `thu_HOPDONG_KH.js:73` quét file đó đối chiếu `ma_loi` hợp đồng App).

## 3. Giới hạn — đề xuất số (Cài đặt có tên, không viết cứng)
| Khoá `pos_settings` | Mặc định đề xuất | Ý nghĩa |
|---|---|---|
| `ma_quay_nguoi_ngay` | **30** | mỗi nhân viên / quản lý cấp tối đa 30 mã quầy một ngày |
| `ma_quay_sdt_ngay` | **5** | một SĐT nhận tối đa 5 mã quầy một ngày (cộng mọi người cấp) |
- Lý do: mã sống 5 phút, khách gõ sai / hết hạn thường xin lại 1–2 lần → 5/SĐT đủ; 30/người cấp đủ ngày khai trương đông mà vẫn chặn kiểu "mở hàng loạt".
- Số nguyên 1–999; sửa ở **Cài đặt › App khách hàng**, CHỈ chủ quán (cổng `settings.js` khuôn DONG-Y-2; `MAN_THEO_KHOA` thêm `^ma_quay_` → 'App khách hàng' cho nhật ký ⟵soát).
- Chủ quán tự cấp: không trần.

## 4. Ghi chép (luật 5) — bảng `pos_kh_ma_dang_nhap` có sẵn, bước `server/nang_cap/104_otp_quay.js` (chỉ THÊM, `themCot`)
- Cột mới: `so_cu INTEGER` (1 = số đã có TK, 0 = số mới, NULL = dòng cũ) · `vuot_yc_id INTEGER` (id yêu cầu vượt, NULL = không vượt) · `bao_khach INTEGER` (1 = lần dùng mã này đã báo khách — mục 6).
  Đã có sẵn: `cap_boi` (ai), `tao_luc` (lúc nào), `sdt`, `ip`. Người gõ PIN = chính người cấp → không cần cột riêng.
- **Dòng "bị chặn"** — đề xuất CÓ ghi, chỉ cho ca nhân viên cố cấp số đã có tài khoản (đúng hành vi chủ quán lo): `nguon='quay_chan'`, `so_cu=1`, `ma_bam='chan'`, `het_han = dung_luc = tao_luc`.
  Khoá chính là `dung_luc` đã điền: `xacMinhMa` lọc `dung_luc IS NULL` (`maKhach.js:194-196`); `ma_bam` 4 ký tự không bao giờ bằng băm 64 / chuỗi rỗng (`:203-204`). Bài thử khoá
  THẲNG giá trị cột + ca "dòng chặn ghi SAU một mã thật không che mã thật" ⟵soát (bỏ ý "mỗi khoá một đột biến" — qua HTTP không tách được, agent soát chỉ ra).
- Lần chặn vì quá trần KHÔNG ghi dòng (dồn 20 yêu cầu sẽ đẻ 19 dòng rác; việc xin vượt đã có dấu vết ở Cần duyệt).
- Chỉ mục: `(cap_boi, tao_luc)` cho câu đếm theo người cấp; `ux_yeu_cau_cho_vuot ON pos_yeu_cau(loai, khach_sdt) WHERE trang_thai='cho' AND loai='vuot_cap_ma'` (bấm hai lần không thành hai yêu cầu).
- Không lộ mã: vẫn chỉ lưu băm; log không in mã. Màn xem gộp: NHAT-KY-1 (không làm ở đây).

## 5. Xin chủ quán duyệt vượt (luật 3) — đường `server/viec/` có sẵn
- Loại mới `vuot_cap_ma` (`viec/tinh.js` LOAI): `ten: 'Cấp thêm mã đăng nhập App (quá giới hạn ngày)'`, `khoaAiDuyet: 'chu'`, `het_han_phut` 30, `am: 'duyet_ma'`
  (+1 dòng tiếng ở `utils/amThanh.js` VIEC). Thêm vào `LOAI_LAM` (xin qua `POST /viec/yeu-cau { loai, sdt, ly_do? }`).
- Phần riêng tách `server/viec/vuotCapMa.js` (khuôn `tangTay.js`): `kiem` (SĐT qua `chuanSdt`; lý do tuỳ chọn ≤ 100 ký tự; `duLieu: {}` để `json_set` dùng được) và `lam` (duyệt = chỉ chốt dòng —
  lượt được TIÊU ở lần cấp mã kế tiếp của đúng người xin + đúng SĐT, trong ngày duyệt). `duLieu.js` chỉ thêm hai nhánh rẽ; `tinh.moTa` thêm một dòng.
- `tinh.cachLam` sẵn có: chủ quán → 409 TU_LAM_DUOC (chủ quán không bị trần); quản lý / nhân viên → 'xin'. Duyệt = chủ quán + PIN chủ quán. Người xin không tự duyệt; hai người cùng duyệt → `chot` có điều kiện.
- Giới hạn đã biết (ghi rõ, không làm thêm): A đang có yêu cầu chờ cho số X thì B xin cho số X nhận lại yêu cầu của A ("đã có yêu cầu đang chờ"); duyệt xong chỉ A dùng được. Hiếm; B chờ hoặc xin lại sau.

## 6. Báo khách trên App (luật 4) — báo **lúc mã quầy được DÙNG để vào tài khoản đã có**
- Chọn "lúc dùng" thay "lúc cấp": mã cấp mà không ai dùng thì không ai vào được (báo lúc cấp gây hoảng oan); lúc dùng mới là lúc tài khoản bị mở.
- **Không báo lần đăng ký đầu** (`xacMinhMa` tạo hồ sơ mới — `laMoi`) ⟵soát: trên quầy thật mọi lần đăng ký đều dùng mã quầy, báo "vừa đăng nhập bằng mã quầy" cho người vừa tự đăng ký là thừa.
  Trong giao dịch của `xacMinhMa`: mã `nguon='quay'` và KHÔNG `laMoi` → `UPDATE … SET bao_khach = 1` (cùng giao dịch chiếm mã).
- **Hộp tin App**: `hopKhach` thêm nguồn thứ ba SUY từ `pos_kh_ma_dang_nhap` (`bao_khach = 1`, `dung_luc` trong 30 ngày, SĐT của khách) — không bảng mới:
  `{ id: 'q<id>', nhom: 'tai_khoan', tieu_de: 'Đăng nhập bằng mã tại quầy', noi_dung: 'Tài khoản của bạn vừa đăng nhập bằng mã cấp tại quầy lúc HH:mm dd/mm.', luc: dung_luc, het_han: null, mo: 'trang_chu' }`
  (`mo` dùng giá trị có sẵn — hợp đồng dòng 292-294; `id` tiền tố `q`, App không gọi `/cham` cho id không phải số).
- **Tin đẩy**: sau `commit`, nếu `bao_khach` → `thongBao.baoDangNhapQuay(khachId, luc)` (không chờ, không ném — khuôn `donXong`), hàng đợi chung, mọi máy `cho_phep = 1` qua `guiMay`.
  APNs `{ aps: { alert: { title, body }, sound: 'default' }, loai: 'dang_nhap_quay' }`, Web Push `{ tieu_de, noi_dung, loai: 'dang_nhap_quay' }`.
  **Theo công tắc `tb_bat` như tin đơn** (đề xuất — cùng một luật với hộp tin, agent soát chỉ ra hai kênh lệch luật nếu chỉ tin đẩy bỏ qua công tắc). Xem Câu hỏi 3.
- Câu chữ + định dạng giờ MỘT chỗ (`thongBao.js`), giờ lấy từ `dung_luc` (giờ VN).
- Đổi cửa `/api/kh` → `HOP_DONG_API_KH.md`: `PHIEN_BAN` 66 → 67, `GET /thong-bao` thêm `nhom: "tai_khoan"`, tin đẩy `loai: "dang_nhap_quay"`, nhật ký cuối file;
  nháp thư App KH `viec/OTP-QUAY-2/thu_app_kh.md`.

## 7. Giao diện quầy
- `client/src/components/MaDangNhapApp.jsx` (một thành phần cho màn Khách hàng và ô số mới; `MaAppSoMoi.jsx` không đổi). Lời báo cho ba mã mới viết NGAY trong thành phần
  (`client/src/utils/maApp.js` `loiMaApp` ngoài Phạm vi — không sửa; mã lạ vẫn rơi về `err.message` của máy chủ) ⟵soát:
  - `CAN_PIN` → ô PIN (chủ quán: "PIN chủ quán", quản lý: "PIN duyệt 6 số") + "Cấp mã"; gửi lại kèm `pin` / `pin_duyet`; PIN chỉ ở state, xoá sau mỗi lần gửi;
  - `SO_DA_CO_TAI_KHOAN` → "Số này đã có tài khoản App — nhờ quản lý cấp mã";
  - `QUA_GIOI_HAN_CAP_MA` → nút "Xin chủ quán cho cấp thêm" → `guiXin('vuot_cap_ma', { sdt })` (`components/xinDuyet.js` — có sẵn) → "chủ quán duyệt xong thì bấm Lấy mã lại".
- Ô giới hạn: thành phần mới `client/src/components/GioiHanMaQuay.jsx` (khuôn `CongTacXoaTK`), gắn ở `Settings.jsx` thẻ App khách hàng, chỉ chủ quán (+2 dòng).
- `Customers.jsx`: không đổi (máy chủ quyết — màn không đoán).
- Build `client/dist` + `--day-du`.

## 8. Phương án & ngân sách
| Phần | A (chọn) | B | Vì sao A |
|---|---|---|---|
| Vị từ số cũ | `DAU_VET_KHACH` + dấu "đã đăng nhập App" | chỉ "có hồ sơ khách" | B chặn oan "Thêm khách rồi cấp mã" (K5), bỏ sót SĐT có ví/điểm chưa có hồ sơ |
| Trần ngày | đếm trên bảng mã, MỘT câu INSERT…SELECT | bảng đếm riêng / bộ nhớ | không bảng mới, chặn đua sẵn; bộ nhớ mất khi Render ngủ |
| Duyệt vượt | loại mới trong `server/viec/`, tiêu lượt lúc cấp | chủ quán duyệt → máy chủ tự sinh mã đẩy về quầy | B cần đường đẩy mã về quầy |
| Báo khách | hộp tin SUY từ bảng mã + tin đẩy qua `guiMay` | bảng tin riêng | không thêm bảng |
| Ghi bị chặn | chỉ ca nhân viên + số cũ, một khoá + kiểm cột | ghi mọi lần chặn / ba khoá | ít rác, bài thử khoá được |

Ước lượng (dòng thêm/sửa): máy chủ ~250 (`utils/capMaQuay.js` mới ~120, `utils/dauVetKhach.js` mới ~20, `maKhach.js` ~20, `quay.js` ~10, `thongBao.js` ~25, `thong_bao/duLieu.js` ~8,
`viec/tinh.js` ~4, `viec/duLieu.js` ~4, `viec/vuotCapMa.js` mới ~30, `amThanh.js` 1, `settings.js` ~10, `nhatKyCaiDat.js` 1, `registrations.js` ~−12/+3, `nang_cap/104` ~25) · quầy ~80 ·
hợp đồng ~15 · bài thử mới ~450 + `dot_bien.py` ~70 + sửa bài cũ (mục 11). **Mã chạy thật ≈ 330 dòng < 600** → không tách việc.
(`nhatKyCaiDat.js` nằm trong `server/**` — Phạm vi.)

## 9. Ca thử (bài mới `cong_cu/thu_OTPQUAY2.js` — in-process như các bài cũ: kho thử tạm, mount `routes/kh/quay.js` + `/api/kh` + `server/viec`, gọi HTTP, so `status` + `code`)
| Ca | Nghiệm thu / tình huống | Phải đúng |
|---|---|---|
| N1 | nhân viên + số đã có TK (ví 50.000đ) | 403 `SO_DA_CO_TAI_KHOAN`, không mã sống, đúng 1 dòng `quay_chan` (kiểm từng cột: `dung_luc` = `het_han` = `tao_luc`, `ma_bam='chan'`, `so_cu=1`, `cap_boi`, `ip`) |
| N1b..N1j | từng vế vị từ RIÊNG: điểm · đơn · gói · thẻ hạng · voucher · mã đã dùng (quay / gui) · hồ sơ `app_kh` · mật khẩu App · máy thông báo · chủ ví gia đình | mỗi vế → 403 |
| N1k | vế loại trừ: chỉ có mã quầy CHƯA dùng · chỉ có `pin_code` · ví toàn 0 | 200 (không bị coi là số cũ) |
| N1l | nhân viên có lượt vượt ĐÃ DUYỆT cho số đã có TK | vẫn 403 ⟵soát |
| N2 | quản lý + số cũ, không PIN, 6 lần | 6 × 400 `CAN_PIN`; ngay sau đó PIN đúng → 200 (chứng minh không tốn lượt — bộ đếm trong bộ nhớ, đo qua hành vi) ⟵soát |
| N2b | quản lý sai PIN 5 lần | lần 6 (kể cả PIN đúng) → 429 `QUA_NHIEU_LAN`, không mã |
| N2c | chủ quán + số cũ sai PIN 5 lần | 423 `PIN_CHU_QUAN_KHOA` |
| N2d | quản lý + số cũ + đã quá trần + PIN SAI | 429 `QUA_GIOI_HAN_CAP_MA` (trần kiểm trước PIN); bỏ trần rồi PIN đúng → 200 ⟵soát (đột biến VS-PIN-TRUOC) |
| N3 | nhân viên quá trần người cấp (trần = 2) | lần 1–2 200, lần 3 429 `gioi_han: nguoi_cap` (ngay dưới / ngay trên) |
| N3b | trần SĐT (2 người cấp, cùng số, trần 2) | lần 3 → 429 `gioi_han: sdt` |
| N3c | dòng `quay_chan`, mã App `gui`, mã hôm qua không tính vào trần hôm nay | vẫn cấp được |
| N4 | chủ quán tự cấp vượt trần | 200 (số mới không PIN; số cũ kèm PIN chủ quán) |
| N4b | chủ quán duyệt vượt → nhân viên cấp | lần 1 200 (`vuot_yc_id` = id yêu cầu), lần 2 429 — một duyệt = một mã |
| N4c | lượt vượt của A: B dùng · A dùng cho số khác · duyệt hôm qua | 429 |
| N4d | hai lần duyệt cho cùng người + số | đúng hai mã, lần ba 429 ⟵soát |
| N4e | nhân viên xin `vuot_cap_ma` hai lần → một yêu cầu chờ; chủ quán xin → 409 `TU_LAM_DUOC`; quản lý duyệt → 403 `CAN_CHU_QUAN`; người xin tự duyệt → 403 `TU_DUYET` | |
| N5 | gửi dồn 20 yêu cầu (Promise.all) khi còn 1 lượt | đúng 1 × 200, 19 × 429, đúng 1 dòng mã mới |
| N5b | gửi dồn 20 yêu cầu dùng cùng 1 lượt vượt | đúng 1 mã |
| N6 | SĐT `+84 9…` / có dấu cách | cùng số với `09…` (chung trần, cùng vị từ) |
| N7 | Cài đặt `ma_quay_*`: quản lý ghi → 403 `CHI_CHU_QUAN`; chủ quán ghi 0 / 1000 / "abc" → 400; ghi 3 → trần thành 3; không đặt → mặc định 30 / 5 (ca KHÔNG truyền) | |
| N8 | khách CŨ đăng nhập bằng mã quầy | hộp tin có đúng tin `nhom: tai_khoan`, `noi_dung` so ĐÚNG câu chủ quán với giờ `dung_luc` tính tay; tin đẩy xếp hàng cho máy `cho_phep=1` (thay hàm gửi bằng bản ghi lại) ⟵soát |
| N8b | khách MỚI đăng ký bằng mã quầy · mã App (`gui`) đăng nhập | KHÔNG có tin |
| N8c | `tb_bat = 0` | không tin đẩy (hộp tin 404 như mọi tin) — theo Câu hỏi 3 |
| N9 | dòng `quay_chan` ghi SAU một mã quầy thật còn hạn | khách vẫn đăng nhập bằng mã thật; gửi `ma` rỗng / sai dạng không ăn dòng chặn ⟵soát |
| N10 | luật 5: mỗi lần cấp ghi `cap_boi`, `ip`, `so_cu` (0 số mới / 1 số cũ), `vuot_yc_id` | đúng từng cột |
| K5-1 | nhân viên cấp số MỚI (chưa hồ sơ) | 200, không hỏi PIN |
| K5-2 | nhân viên cấp hồ sơ vừa "Thêm khách", chưa giao dịch | 200 |
| K5-3 | quản lý cấp số MỚI | 200, không hỏi PIN ⟵soát |
| K5-4 | quản lý + PIN duyệt đúng / chủ quán + PIN chủ quán cấp số cũ | 200, `so_cu = 1` |
| K5-5 | khách nhập mã quầy đăng nhập như cũ (mới + cũ) | token như trước |
| K5-6 | `xinMaGui` (chế độ `gia`) — 60 giây / 5 giờ / 20 IP y như cũ | không đổi |
| K5-7 | `registrations` xoá khách trắng vẫn xoá; khách có mã (kể cả chưa dùng) vẫn KHÔNG xoá | như cũ |
| K5-8 | dữ liệu cũ: dòng mã trước bước 104 (`so_cu` NULL) vẫn đăng nhập được, vẫn đếm trần | |
| K5-9 | bản sao lưu cũ (thiếu ba cột mới) khôi phục được | |
- N5 / N5b: mỗi câu `INSERT … SELECT` là MỘT lệnh ghi nên kết quả "đúng 1" tất định với libsql. Riêng đột biến VS-TRAN-DOC-RIENG (đếm rồi chèn hai câu) chỉ lộ khi các yêu cầu xen nhau —
  thử dựng bản tất định (chèn chờ giữa hai câu trong đột biến); không dựng được thì ghi **CHƯA KIỂM**, không đếm là phép (K3) ⟵soát.
- Thời gian: `getNow` giả (khuôn bài cũ) cho "duyệt hôm qua" và "sang ngày mới trần về 0".

### Đột biến dự kiến (`viec/OTP-QUAY-2/dot_bien.py`, mỗi cái một dòng tên)
BV-QUYEN · VS-QUYEN-VAI (cho staff qua) · VS-VUOT-MO-QUYEN (lượt vượt bỏ qua chặn vai) · BV-PIN · VS-PIN-TRUOC (PIN trước trần) · VS-PIN-TRONG (gọi kiểm PIN khi thiếu PIN) ·
BV-TRAN-NGUOI · BV-TRAN-SDT · VS-TRAN-LE (`<` → `<=`) · VS-TRAN-NGAY (bỏ mốc đầu ngày) · VS-TRAN-DOC-RIENG · BV-CHU-KHONG-TRAN · VS-CHU-KHONG-PIN ·
BV-VUOT-1-LAN · VS-VUOT-GOP (bỏ `id = (… LIMIT 1)`) · VS-VUOT-NGUOI · VS-VUOT-SDT · VS-VUOT-NGAY ·
BV-VT-VI · BV-VT-DAU-VET · BV-VT-MA-DUNG · BV-VT-APP · BV-VT-MAT-KHAU · BV-VT-THIET-BI · VS-VT-MA-CHUA-DUNG · VS-VT-PIN-CODE ·
BV-CHAN-GHI · VS-CHAN-SONG (dòng chặn `dung_luc` NULL + hạn 5 phút) · VS-SO-CU-CO-DINH · BV-BAO-HOP · BV-BAO-DAY · VS-BAO-MOI (báo cả lần đăng ký đầu) · VS-BAO-GUI (báo cả mã App) ·
BV-CAI-DAT-CHU · VS-SDT-THO.

## 10. Ảnh hưởng (LUAT §9.1) — grep tên thật
- **ĐỔI**: `routes/kh/quay.js` cap-ma; `utils/maKhach.js` capMaQuay (tham số tuỳ chọn) + xacMinhMa (đánh `bao_khach` trong giao dịch + gọi báo sau commit); `utils/thongBao.js`;
  `thong_bao/duLieu.js` hopKhach; `viec/tinh.js`; `viec/duLieu.js`; `viec/vuotCapMa.js` (mới); `utils/amThanh.js` VIEC; `routes/settings.js`; `utils/nhatKyCaiDat.js` MAN_THEO_KHOA;
  `routes/registrations.js` (dời danh sách, nghĩa giữ nguyên); bảng `pos_kh_ma_dang_nhap` (+3 cột), `pos_yeu_cau` (+1 chỉ mục); hợp đồng v67; 2 thành phần quầy + 2 dòng Settings.jsx.
- **GIỮ NGUYÊN** (mỗi thứ một ca K5): `xinMaGui` + mọi trần mã App; `xacMinhMa` phần xác minh / tạo khách / quà / giới thiệu / đồng ý; `/api/kh/dang-nhap/*` (cả mật khẩu); `registrations` xoá khách trắng;
  sao lưu – khôi phục (`backup.js:65`); `xoaTaiKhoan.js:195` / `donThu.js:46` xoá theo `sdt` (dòng chặn cùng bị xoá — đúng); các loại Cần duyệt cũ; màn Việc (vẽ theo `mo_ta`).
- Đường song song đã rà, KHÔNG phải lỗ: "Xoá mật khẩu App" ở quầy (`customers.js:288`) chỉ xoá + đăng xuất khách; `PUT /customers/:id` không đổi SĐT; App không dùng `parent_phone` để đăng nhập ⟵soát.
- Đối soát: không đụng tiền.

## 11. Bài thử cũ bị ảnh hưởng (agent rà 13 bài gọi `cap-ma`, đọc code — chưa chạy)
| Bài | Vì sao vỡ | Cách sửa | Loại sửa (LUAT §6.8–6.9) |
|---|---|---|---|
| `thu_KH1.js` B1 (356-358) | "cap-ma 6 lần liền cùng SĐT → 6 × 200" — chủ quán đổi luật: tối đa 5 / SĐT / ngày | đổi kỳ vọng: 5 × 200 rồi 429 `QUA_GIOI_HAN_CAP_MA` | **bài sửa thường** — bản mới ĐỎ trên gốc, có `SỐ CA` |
| `thu_DONGY1.js` (T3a/T3b/T2h…) | chủ quán đăng nhập lại khách App nhiều lần, không gửi PIN → 400 `CAN_PIN` | lấy mã bằng hàm nội bộ `capMaQuay` (như VIQUA1 / GIOITHIEU1) | **bài cũ sửa** — vẫn xanh trên gốc |
| `thu_KHAPI3.js` B8 (232) | nhân viên cấp mã lần 2 cho khách đã đăng nhập → 403 | như trên | bài cũ sửa |
| `thu_MATKHAU1.js` | nhân viên đăng nhập lại khách App (295, 389, 431, 444) + ~35 mã / người cấp > 30 | như trên | bài cũ sửa |
| `thu_SODIACHI1.js` | ~34 mã / người cấp > 30 | như trên | bài cũ sửa |
| `thu_KHQUAY2.js:181` | dò đúng chuỗi `api.post('/kh/cap-ma', { sdt })` — gửi kèm PIN phá chuỗi | nới đúng một mẫu: `api.post('/kh/cap-ma', {` + vẫn có `sdt` + `dangBay.current` | bài cũ sửa |
- 8 bài còn lại (ANHMON2, DONGY2, HOSO2, KHACHAPP1, NHOMMON1, XOATB1, XOATK1, GIAODIEN2) an toàn với định nghĩa mục 1. Các phép đọc chữ code khác (`thu_KH1` B3 `GIOI_HAN`, `thu_KHQUAY2` 80-91,180,
  `thu_BAO1a`, `thu_HOPDONG_KH`, `thu_DONGY1` T1b, `thu_KHAPI3` export) giữ được nhờ cách đặt code ở mục 2 / 7.
- Năm "bài cũ sửa" cần chủ quán thêm mục `## Bài thử cũ sửa` vào phiếu (cổng A11) — xem Câu hỏi 2. Trước khi ghi: máy sẽ CHẠY bản gốc từng bài trên code mới (LUAT §6.9) —
  bài nào bản gốc đỏ trên code mới mà bản sửa xanh trên gốc thì đúng là "bài cũ sửa"; kết quả khác dự đoán thì báo lại.

## 12. Song song (LUAT §9.3)
- Máy KHÔNG liệt kê được nhánh `viec/*` (người gác chặn `git ls-remote` và `gh`) → dựa vào mục "Việc song song" của phiếu: QUYEN-THEM-2 sửa `server/viec/` (đụng `tinh.js` / `duLieu.js` —
  chỗ thêm loại mới); KHOA-KH-1 sửa `khachAuth.js` (việc này KHÔNG sửa); TIEN-THUA-2 / KH-THEM-TT-1 / CT-1b tăng `PHIEN_BAN` (việc này lấy 67 — chat đổi số khi gộp).
- Bước nâng cấp lấy **104** (main: lớn nhất 103; 094 / 096 / 102 đang trống — có thể nhánh khác giữ) — chat kiểm trùng khi gộp.

## 13. Thao tác chủ quán thử tay (điện thoại)
1. Tài khoản **nhân viên** → Khách hàng → chọn khách đã có ví / điểm → "🔑 Mã đăng nhập App" → phải báo "Số này đã có tài khoản App — nhờ quản lý cấp mã", không ra mã.
2. Tài khoản **chủ quán** → cùng khách → bấm nút → hiện ô PIN → gõ PIN chủ quán → ra mã. Trên App khách đó đăng nhập bằng mã → hộp tin (và thông báo nếu máy cho phép) có câu
   "Tài khoản của bạn vừa đăng nhập bằng mã cấp tại quầy lúc …".
3. Cài đặt › App khách hàng → "mỗi người cấp tối đa" = 1 → nhân viên cấp số mới 2 lần → lần 2 hiện "Xin chủ quán cho cấp thêm" → bấm → chủ quán Việc › Cần duyệt duyệt (PIN)
   → nhân viên bấm lại → ra mã; bấm lần nữa → bị chặn. (Xong đặt lại 30.)

## 14. Đổi theo chủ quán khi xem ảnh (25.12 08:07, đồng ý đề xuất 08:19 — mục cuối `phieu.md`, commit cb2a6a2) — máy ghi rồi LÀM LUÔN
**Việc đổi:** người được cấp mã cho số đã có tài khoản và người duyệt "Cấp thêm mã" không còn theo VAI (mọi quản lý / chỉ chủ quán) mà theo QUYỀN ĐÍCH DANH
"Cấp mã App" chủ quán trao cho từng người (khuôn ★ Quyền thêm của QUYEN-THEM-1).

### 14.1 Luật mới
| # | Luật | Chỗ code |
|---|---|---|
| Đ1 | Quyền thêm mới `qt_cap_ma_app` (hằng `QT_CAP_MA_APP`) — chữ trong code: "Cấp mã App cho số đã có tài khoản; duyệt cấp thêm mã khi nhân viên quá giới hạn ngày" ("nhân viên" = mọi tài khoản quầy, như mục Cài đặt › Tài khoản nhân viên) — thêm MỘT dòng vào `QUYEN_THEM` (`server/utils/quyenThem.js`); chủ quán bật / tắt ở Nhân viên › Sửa quản lý › ★ Quyền thêm (danh sách do máy chủ trả — màn không đổi) | `quyenThem.js` |
| Đ2 | Số ĐÃ CÓ tài khoản: cấp được khi `duocLam(user, 'qt_cap_ma_app')` (chủ quán luôn; quản lý được trao); còn lại (nhân viên, quản lý CHƯA được trao) → 403 `SO_DA_CO_TAI_KHOAN` + dòng "bị chặn" như cũ. Vẫn hỏi PIN: chủ quán PIN chủ quán, quản lý PIN duyệt của chính họ (`xacNhanNguoiDuyet` — không đổi). Số mới: như cũ | `utils/capMaQuay.js` |
| Đ3 | Quá trần ngày → "Xin cấp thêm" CHỌN ĐÍCH DANH một người: `vuot_cap_ma` vào `tinh.LOAI_CHON`; danh sách = chủ quán đứng đầu + quản lý đang làm CÓ `qt_cap_ma_app`, trừ người xin (`nguoiDuyetChon`). Gửi người không có quyền / chính mình → 400 `NGUOI_DUYET_SAI`; không gửi `nguoi_duyet` (App / màn cũ) → chủ quán (người đầu danh sách) | `viec/tinh.js`, `viec/duLieu.js` |
| Đ4 | Duyệt: người được chọn (bằng PIN duyệt của họ) hoặc chủ quán (mọi yêu cầu — vị từ `CHON` có sẵn). Lúc duyệt kiểm LẠI quyền đích danh (bị thu quyền sau khi được chọn → 403 `KHONG_CO_QUYEN`). Hộp Cần duyệt (`duoc_duyet`) và chuông (`tomTat`) dùng CÙNG vị từ | `viec/duLieu.js` |
| Đ5 | Loại `vuot_cap_ma` có trường mới `quyenThem: 'qt_cap_ma_app'`; khoá "Ai duyệt" đổi `chu` → `ql` (vai quản lý qua cổng vai, rồi lọc đích danh). Không ai "làm thẳng" loại này: `cachLamLoai` trả `xin` cho quản lý (kể cả được trao — họ cũng chịu trần, xin người khác), chủ quán vẫn 409 `TU_LAM_DUOC` (không trần) | `viec/tinh.js`, `viec/duLieu.js` |
| Đ6 | Màn quầy: dòng chặn đổi lời "nhờ người có quyền Cấp mã App"; nút "Xin cấp thêm" mở hộp chọn người duyệt DÙNG LẠI `HopGuiDuyet` (của QUYEN-THEM-1, đã có ở main; QUYEN-THEM-2 CHƯA gộp — Phát hiện 25.12-c); một người còn quyền → gửi thẳng | `components/MaDangNhapApp.jsx`, `capMaQuay.js` (lời) |

**Một vị từ:** quyền đích danh = `duocLam` (`utils/quyenThem.js`: chủ quán luôn; quản lý được trao đúng mã) — cửa cấp mã gọi `duocLam(req.user, QT_CAP_MA_APP)`; Cần duyệt
gọi `duocLamDong(dòng, mã)` = `duocLam` trên dòng `pos_users` (qua `coMaThem` của `viec/duLieu.js`) cho danh sách, cổng duyệt, hộp, chuông (sửa sau soát 25.12).
**Chỉ quản lý được trao:** QUYEN-THEM-1 chỉ trao quyền thêm cho quản lý (`docQuyenThem` — vai khác → rỗng) và PIN duyệt chỉ quản lý có (`datPinDuyet`). Lời nhắn chat
"không chỉ quản lý/chủ quán" vượt khuôn đó; phiếu ghi "dùng lại quyenThem.js" + "PIN duyệt 6 số của chính họ" → máy làm theo phiếu (quản lý được trao + chủ quán),
ghi Phát hiện để chủ quán biết: muốn trao cho NHÂN VIÊN thì cần việc riêng (nhân viên có PIN duyệt + quyền thêm cho vai staff).

### 14.2 Ảnh hưởng (LUAT §9.1)
- ĐỔI: `POST /api/pos/kh/cap-ma` (quản lý CHƯA được trao + số cũ: trước CAN_PIN / ra mã → nay 403 + dòng chặn); `GET /viec/nguoi-duyet?loai=vuot_cap_ma` (trước `[]`);
  `POST /viec/yeu-cau {loai:'vuot_cap_ma', nguoi_duyet}`; duyệt `vuot_cap_ma` (trước chỉ chủ quán); `GET /users/quyen-them` thêm một dòng; Cài đặt việc hiện
  `vuot_cap_ma` "Quản lý hoặc chủ quán" (khoá) thay "Chỉ chủ quán".
- GIỮ NGUYÊN: số mới (nhân viên cấp như cũ), trần + Cài đặt trần, chủ quán không trần, lượt vượt một duyệt = một mã, báo khách, mã hết hạn, App KH (không đổi
  `/api/kh` → không tăng `PHIEN_BAN`), các loại Cần duyệt khác (LOAI_CHON cũ, `nguoiDuyetChon` cho loại không có `quyenThem` — cùng kết quả), yêu cầu `vuot_cap_ma`
  đang chờ từ trước (nguoi_duyet_chon NULL → ai có quyền cũng duyệt được, chủ quán như cũ).
- Bài cũ: `thu_QUYENTHEM1.js` khoá đúng danh sách mã (danh sách trắng — LUAT §6.7: thêm `qt_cap_ma_app`, vẫn so BẰNG); `thu_CANDUYET2.js` / `thu_VIECDUYET1.js` nếu
  khoá ai_duyet / LOAI_CHON của loại — chạy để biết, sửa theo §6.7–6.9.

### 14.3 Ca thử mới (bài `thu_OTPQUAY2.js`, nhóm [Q]) — ĐỎ trên HEAD `cc382f2` trước khi vá
| Ca | Tình huống | Mong đợi |
|---|---|---|
| Q1 | quản lý CHƯA được trao + số có ví, gửi kèm PIN duyệt đúng | 403 `SO_DA_CO_TAI_KHOAN`, không mã, có dòng chặn (cũ: 200) |
| Q2 | quản lý ĐƯỢC trao + số cũ: không PIN → 400 `CAN_PIN`; PIN duyệt đúng → 200 (K5) | |
| Q3 | thu quyền rồi cấp lại cùng người → 403 (có hiệu lực ngay) | |
| Q4 | `GET /viec/nguoi-duyet?loai=vuot_cap_ma` (nhân viên) | chủ quán đứng đầu + đúng các quản lý có quyền, không người chưa trao (cũ: `[]`) |
| Q5 | xin chọn quản lý CHƯA có quyền / chính mình (quản lý được trao xin) | 400 `NGUOI_DUYET_SAI` (cũ: 200) |
| Q6 | xin chọn quản lý A có quyền → `nguoi_duyet_chon` = A; A duyệt bằng PIN duyệt → 200; nhân viên lấy được 1 mã | (cũ: 403 `CAN_CHU_QUAN`) |
| Q7 | quản lý B có quyền nhưng không được chọn duyệt → 403 `NGUOI_DUYET_KHAC`; chủ quán duyệt yêu cầu gửi A → 200 | |
| Q8 | A bị thu quyền sau khi được chọn → A duyệt → 403 `KHONG_CO_QUYEN`, yêu cầu vẫn chờ | |
| Q9 | xin không gửi `nguoi_duyet` → người duyệt = chủ quán (K5 màn / App cũ) | |
| Q10 | hộp Cần duyệt + chuông của A thấy thẻ (`duoc_duyet` true) | |
| Q10b | (thêm sau soát 25.12) yêu cầu chưa chọn người (`nguoi_duyet_chon` NULL): quản lý chưa trao → thẻ không duyệt được, chuông không đếm, duyệt 403; A → duyệt được | |
| Q11b | (thêm sau soát 25.12) quản lý được trao gửi `vuot_cap_ma` kèm PIN duyệt (làm thẳng) → 403 `KHONG_CO_QUYEN`, không dòng đã duyệt | |
| Q11c | (thêm sau soát vòng 2) quản lý được trao làm thẳng với PIN duyệt SAI → 403 `KHONG_CO_QUYEN` (lớp cửa: quyền trước PIN, không tốn lượt) | |
| Q12 | (thêm khi chụp ảnh) ô số mới: `MaDangNhapApp` KHÔNG nằm trong `<form>` của `MaAppSoMoi` (đọc nguồn) | |
| Q13 | (thêm sau soát vòng 1, siết vòng 2) màn: nút "Xin cấp thêm" chỉ mở hộp; `{chonNguoi && <HopGuiDuyet loai="vuot_cap_ma" gui={xinThem}`; `xinThem` gọi một chỗ, gửi `nguoi_duyet` = người hộp đưa (đọc nguồn; lớp khoá thứ hai: `chup.js`) | |
| Q0 | danh sách ★ có `qt_cap_ma_app`; (sau soát) hằng `QT_CAP_MA_APP` = mã đó = `quyenThem` của loại | |
| Q11 | quản lý được trao đủ trần → xin → 200 (không 409 `TU_LAM_DUOC`) | |
Ca cũ đổi theo luật mới (bài sửa thường): C1b (quản lý không được chọn duyệt → 403 `NGUOI_DUYET_KHAC` thay `CAN_CHU_QUAN`); các ca quản lý cấp số cũ (A7, A8, A9, B5…) chạy
với quản lý đã được trao.

### 14.4 Đột biến mới (mỗi vế một)
BV-QT-CAP (cổng cấp mã theo vai cũ `role==='manager'` thay `duocLam` → Q1) · VS-QT-MA (sai mã quyền → Q2) · BV-QT-DS (danh sách không lọc quyền → Q4) · BV-QT-CHON
(bỏ `vuot_cap_ma` khỏi LOAI_CHON → Q5) · BV-QT-DUYET (cổng duyệt không kiểm lại quyền → Q8) · BV-QT-HOP (hộp không lọc → Q8) · VS-QT-TU-LAM (quản lý được trao làm thẳng
→ Q11) · BV-QT-DS-CHU (bỏ chủ quán khỏi danh sách → Q4). Tên và ca đích đúng như `dot_bien.py` chạy (sửa sau soát 25.12; bản kế hoạch đầu ghi BV-QT-CHON-CHU, BV-QT-HOP → Q10).
Thêm khi làm / sau soát: BV-QT-CHUONG, VS-QT-DOC-CU (→ Q8) · BV-SO-MOI-LONG-FORM (→ Q12) · VS-QT-LOAI-MA (→ Q0) · BV-XIN-KHONG-CHON (→ Q13) · VS-QT-LAM-THANG (→ Q11b)
· (vòng 2) VS-QT-LAM-CUA (→ Q11c) · BV-NUT-BO-HOP (→ Q13) · (vòng 3) VS-QT-BAT-KY-CAP (→ Q1) · VS-QT-BAT-KY-DUYET (→ Q10b) — người "chưa được trao" trong bài giữ MỌI quyền
thêm khác, để cổng nhận "quyền bất kỳ" bị bắt.

### 14.5 Ảnh chụp lại (390 + 1024)
★ Quyền thêm có dòng "Cấp mã App" (Nhân viên › Sửa quản lý) · hộp "Xin cấp thêm" có ô chọn người · Cần duyệt của người được chọn · dòng chặn lời mới · (giữ ảnh cũ
còn đúng: Cài đặt giới hạn, hỏi PIN).
