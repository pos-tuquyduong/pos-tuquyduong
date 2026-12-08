# THONG-BAO-KM-1 — Kế hoạch: bảng điều khiển thông báo cho khách (bản 3 — theo thư App KH 08.12e, chủ quán duyệt 19:02)

> Bản này VIẾT LẠI kế hoạch theo `tu_lieu_appkh_08122026e.md`: hai công tắc, hộp tin trong App, nơi mở mở rộng, trần **2** tin / ngày, tiêu đề ≤ 40,
> nội dung ≤ 120, lặp lại, Giờ vàng tự báo, theo dõi chạm. Mọi chỗ của bản 1–2 mâu thuẫn với thư đã bị THAY (một công tắc, `khuyen_mai`, trần 1, 50 / 150,
> câu Q2 về tên `dich`). Những điều bản 1–2 đã sửa sau soát (mục 7, 8 cũ) được giữ, gộp vào đúng chỗ bên dưới.

## Nói ngắn cho chủ quán

**Việc này là gì:** một bảng "Thông báo" trong Quản lý để bạn soạn tin ưu đãi / tin quán, chọn gửi cho nhóm khách nào, xem trước, gửi thử, gửi ngay
hoặc hẹn giờ, rồi xem gửi được bao nhiêu máy và bao nhiêu người chạm mở. Khách có HAI công tắc trên App: "Đơn hàng" và "Ưu đãi & tin mới". Tắt ưu đãi
thì vẫn nhận tin đơn. Mọi tin còn nằm trong **hộp tin** của App 30 ngày, kể cả khi khách tắt thông báo.

**Đề xuất chia hai đợt:**
- **Đợt 1, gộp trước 20:00 ngày 09.12:** hai công tắc · soạn / gửi ngay / hẹn giờ (sửa, huỷ) · gửi cho 5 nhóm khách · giờ yên lặng · trần 2 tin / ngày ·
  hộp tin trong App · đếm chạm · gửi thử. Màn có 4 thẻ: Soạn tin · Lịch gửi · Đã gửi · Cài đặt.
- **Đợt 2, sau khai trương:** lặp lại theo ngày / tuần · Giờ vàng tự báo · thẻ Tổng quan · Mẫu tin tự lưu · số đơn 24 giờ sau khi chạm · mở tới một mã
  giảm giá (POS chưa có khái niệm "mã công khai") · tin "đơn bị huỷ".

**Bạn cần làm gì:** đọc 11 câu hỏi ở cuối file. Câu nào cũng có sẵn đề xuất của mình. Đồng ý hết thì trả **"duyệt kế hoạch, đồng ý đề xuất"**; muốn khác
câu nào thì ghi số câu và ý bạn.

Máy KHÔNG mở được demo bản 2 (người gác chặn công cụ đọc artifact), nên kế hoạch bám theo mô tả trong thư và phiếu. Tên các thẻ lấy từ thư.

---

## 1. Code thật đã đọc (lượt này + lượt trước)

| Chỗ | Điều đọc được |
|---|---|
| `server/utils/thongBao.js:36-59` | hàng đợi trong bộ nhớ: tối đa 200 việc (`:18`), chạy TUẦN TỰ; hàng đầy thì tin đơn bị bỏ với lỗi `hang_doi_day` (`:132-134`) |
| `server/utils/thongBao.js:63-119` | `guiApns`, `guiWeb`, `canGo` (gỡ máy hỏng), `guiDon` (đọc máy `cho_phep = 1`, gửi từng máy, ghi `tb_da_gui`); thân APNs `:101`, Web `:102` |
| `server/routes/kh/thietBi.js:31-48, 51-68, 71-78` | `docMay`: `cho_phep` phải là `{ don_san_sang: boolean }`; `ghiMay` dùng `ON CONFLICT … DO UPDATE` (App mở là ghi lại); công tắc `tb_bat` tắt thì cả ba cửa trả 404 |
| `server/routes/kh/index.js:136, 260, 554-556` | cửa đọc chung đứng TRƯỚC `router.use(xacThucKhach)` (dòng 260); ba cửa `/thiet-bi` khai sau đó |
| `server/nang_cap/047_thong_bao.js` | bảng `tb_thiet_bi` (cột `cho_phep` = tin đơn), `tb_da_gui` (một dòng / đơn, không lưu chữ tin); bước cao nhất hiện là `075` |
| `server/routes/settings.js:144` | `PUT /api/pos/settings` ghi MỌI khoá chỉ với quyền `manage_settings` → cài đặt của việc này KHÔNG để trong `pos_settings` |
| `server/routes/registrations.js:37`, `server/utils/xoaTaiKhoan.js:150, 281` | khách có thể bị xoá hẳn dòng hoặc ẩn danh (`phone = 'XOA-<id>'`, xuất `TIEN_TO`); máy trong `tb_thiet_bi` không bị gỡ theo |
| `server/routes/quang-cao.js:26-28, 185` | `demKyTu` (đếm ký tự nhìn thấy, đã xuất ra) — dùng lại |
| `server/utils/membershipStatus.js:84-96, 115` | `hangNhieuKhach` + `isTierUsable` — hạng hiện tại của mọi khách |
| `server/utils/flashState.js:13-20, 66` | Giờ vàng: `readFlashState`, `computeIsFlashNow` (đợt 2 dùng để tự báo) |
| `server/routes/chuong-trinh.js:166-171, 213` | `dsCongKhai` = chương trình đang chạy (có `ket_thuc`); mã chương trình dạng `ct_` + 8 chữ hex THƯỜNG |
| `server/routes/products.js` + `kh/index.js:63` | mã món của App = `unique_id` (chữ thường, có `_`) |
| `server/utils/donApp.js:75` | mã đơn App = `A` + 8 ký tự |
| `server/nang_cap/017_chuong_trinh.js:4` | `pos_customers.ngay_sinh` dạng `YYYY-MM-DD` hoặc NULL — dùng cho nhóm "sinh nhật trong tháng" |
| `server/database.js:72-81` | `pos_users` không có cột SĐT → không biết điện thoại nào là "của người đang đăng nhập" (Q1) |
| `server/utils/danhSachQuyen.js:14-45`, `client/src/pages/QuanLy/menu.js:56-83` | một nguồn danh sách quyền; lưới Quản lý |
| `cong_cu/thu_THONGBAO1.js` | khuôn thử có sẵn: APNs GIẢ + Web Push GIẢ trên 127.0.0.1, không gọi Apple / Google thật |

---

## 2. Thiết kế — đợt 1

### P1 · Gửi dùng chung + làn riêng (`server/utils/thongBao.js`)
- **A (chọn):** tách từ `guiDon` hàm `guiCacMay(dsMay, apns, web)` → `{ so, thanhCong, loi[] }` (gửi từng máy, giãn cách, gỡ máy hỏng). `guiDon` gọi
  hàm này; hành vi tin đơn không đổi. Thêm **làn ưu đãi riêng**, không tính vào trần 200 của tin đơn: mỗi việc trong làn này là MỘT khách; gửi xong khách
  đó mới lấy khách kế từ CSDL. `chayHang` luôn lấy tin đơn trước, nên tin đơn chen được vào giữa hai khách và không bao giờ bị bỏ vì tin ưu đãi.
- **B:** mục mới tự viết vòng gửi riêng → chép lại luật gỡ máy, trái luật "một quy tắc một hàm". Loại.

### P2 · Hai công tắc (B2 — thay `khuyen_mai`)
- Bước `076_thong_bao_km.js` thêm cột `tb_thiet_bi.uu_dai INTEGER NOT NULL DEFAULT 0` (qua `themCot`). Cột `cho_phep` có sẵn giữ nghĩa "Đơn hàng".
- `POST /thiet-bi` nhận `cho_phep: { don_hang: bool, uu_dai: bool }`. Vẫn nhận dạng cũ `{ don_san_sang }`, coi là `don_hang`, khi đó `uu_dai = 0`.
  Gửi cả `don_hang` lẫn `don_san_sang` thì `don_hang` thắng. Không gửi `uu_dai` thì `uu_dai = 0`, tức máy cũ KHÔNG nhận tin đẩy ưu đãi. Giá trị không
  phải true / false → 400.
- Câu xin phép App dùng (theo thư chat POS 08.12): "Nhận thông báo khi đơn sẵn sàng, ưu đãi, quà tặng và món mới của Tứ Quý Đường. Tắt lúc nào cũng
  được." Giờ có hai công tắc, App tự chia câu theo hai công tắc; hợp đồng ghi lại câu App báo dùng.
- **Rút lại đồng ý khi công tắc quán đang tắt (Q9):** mỗi nhịp đọc `tb_bat`; thấy chuyển tắt → bật thì ghi `bat_lai_luc`. Tin đẩy ưu đãi chỉ gửi tới máy
  có `luc_dung > bat_lai_luc`, tức App đã báo lại sau lúc bật.

### P3 · Mục nghiệp vụ `server/thong_bao/`
| File | Việc | Ước lượng |
|---|---|---|
| `tinh.js` | phép tính THUẦN: kiểm tin (tiêu đề ≤ 40, nội dung ≤ 120 bằng `demKyTu`, không ký tự điều khiển, `nhom` ∈ uu_dai / tin_quan), kiểm `mo`, kiểm "gửi cho", hạn tin, giờ yên lặng (qua nửa đêm, dời sang giờ kết thúc), nền tảng máy, kiểm cài đặt | ~100 |
| `duLieu.js` | cài đặt; tạo / sửa / huỷ tin; đếm trước khi gửi; giành tin + lập danh sách (một giao dịch); giành từng khách; ghi kết quả; Lịch gửi / Đã gửi; hộp tin; đếm chạm | ~190 |
| `duong.js` | route quầy `/api/pos/thong-bao` + `chayNhip(luc)` + `batNhip()` | ~110 |
| `thong_bao/cuaKhach.js` (handler; trong Phạm vi `server/thong_bao/**` — `routes/kh/thongBao.js` thì NGOÀI Phạm vi) + 2 dòng khai ở `kh/index.js` sau `xacThucKhach` | `GET /thong-bao`, `POST /thong-bao/:id/cham` | ~40 |
| `nang_cap/076_thong_bao_km.js` | bảng, cột, quyền (dưới) | ~55 |

**Bảng mới (chỉ THÊM, tiền tố `tb_` như bước 047 — ngoại lệ §2 đã duyệt 01.12):**
- `tb_km_tin`: id, nhom, tieu_de, noi_dung, mo, het_han, gui_cho (JSON), hen_luc, trang_thai (`hen` · `dang_gui` · `xong` · `huy` · `lo_gio`), tao_boi,
  tao_luc, sua_boi, sua_luc, bat_dau_luc, xong_luc, so_khach, so_day, so_bo_qua_tran, so_cham.
- `tb_km_nhan`: id, tin_id, khach_id, ngay (ngày VN), trang_thai (`hop` = chỉ vào hộp tin · `cho` · `dang` · `xong` · `lo_gio`), so_may, so_thanh_cong, loi;
  UNIQUE (tin_id, khach_id). Bảng này vừa là hộp tin, vừa là danh sách đẩy, vừa là sổ đếm trần / ngày, vừa là khoá chống gửi đôi.
- `tb_km_cai_dat` (một dòng): toi_da_ngay (mặc định 2, cài 1–3), gio_yen_tu (21:00), gio_yen_den (08:00), sdt_thu, bat_lai_luc, tb_bat_cu, sua_boi, sua_luc.

**Gửi cho (B4 + thư 1.2):** `tat_ca` · `hang` (một `hang_id` có thật) · `khach_moi` (tài khoản tạo ≤ 30 ngày) · `lau_chua_ghe` (`so_ngay` 1–365; đơn cuối
không huỷ cách ≥ N ngày, hoặc chưa từng mua mà tài khoản tạo ≥ N ngày) · `sinh_nhat_thang` (ngày sinh rơi vào tháng hiện tại). Sai kiểu, hạng không có,
số ngày ngoài 1–365 → 400. Luôn `JOIN pos_customers` và bỏ khách `XOA-`. Hạng tính trong JS bằng `hangNhieuKhach` + `isTierUsable`, đưa danh sách SĐT vào câu
ghi bằng MỘT tham số `json_each(?)`.

**Nơi mở `mo` (thư mục 2):** `trang_chu` · `menu` · `vi` · `uu_dai` · `gio_vang` · `mon:<mã>` (món đang bán) · `ct:<mã>` (chương trình đang chạy) ·
`don:<mã>` (chỉ tin đơn do máy gửi). `ma:<MÃ>` để đợt 2 (Q4). Mã chỉ gồm `A–Z a–z 0–9 _ -` và phải CÓ THẬT lúc gửi. **Lệch với thư:** thư ghi "mã chỉ chữ
số + chữ in hoa", nhưng mã món và mã chương trình của POS là chữ THƯỜNG có `_` (`ct_1a2b3c4d`). POS giữ nguyên mã; hợp đồng ghi rõ để App không đổi hoa.

**Hạn tin (`het_han`):** bạn chọn được, có thể để trống. Mặc định theo nơi mở: `ct:` lấy ngày kết thúc của chương trình (nếu có); `gio_vang` lấy giờ kết
thúc Giờ vàng hôm nay; nơi khác để trống. Hộp tin trả `het_han`, App tự làm mờ tin đã hết hạn.

**Luồng gửi — mỗi tin chỉ gửi MỘT lần (B6):**
1. "Gửi ngay" = tạo tin với `hen_luc = bây giờ` rồi đi đúng đường của tin hẹn. Chỉ có MỘT đường gửi.
2. **Trong MỘT giao dịch:** giành tin (`UPDATE … SET trang_thai = 'dang_gui' WHERE id = ? AND trang_thai = 'hen' AND hen_luc <= ?`, đi tiếp khi
   `changes === 1`), rồi một câu `INSERT … SELECT` đưa MỌI khách trong nhóm vào `tb_km_nhan`. Khách có máy bật "Ưu đãi" và hôm nay còn dưới trần →
   `cho`; còn lại → `hop` (chỉ vào hộp tin). Đếm trần nằm ngay trong câu này nên hai tin chạy cùng lúc không vượt trần. Lỗi giữa chừng thì cả giao dịch
   huỷ, tin vẫn ở `hen`.
3. Làn ưu đãi lấy dòng `cho` kế tiếp, giành dòng đó (`… SET trang_thai = 'dang' WHERE id = ? AND trang_thai = 'cho'`), đọc máy `uu_dai = 1` của khách
   NGAY LÚC GỬI, gửi qua `guiCacMay`, rồi ghi kết quả. Hết dòng `cho` thì tin chuyển `xong`.
4. **Máy chủ khởi động lại giữa chừng:** dòng `cho` còn lại chỉ được gửi tiếp khi ngoài giờ yên lặng (trong giờ yên lặng thì chờ tới giờ kết thúc), còn cùng
   ngày VN và chưa quá X phút kể từ lúc bắt đầu (Q3). Không thỏa thì dòng thành `lo_gio`, không đẩy, nhưng vẫn có trong hộp tin. Dòng `dang` (đang gửi dở
   đúng lúc tắt) KHÔNG gửi lại: thà thiếu một tin còn hơn gửi đôi.

**Nhịp:** `batNhip()` gọi từ `index.js` SAU `initDatabase`: chạy `chayNhip(getNow())` ngay khi khởi động, rồi mỗi 60 giây. Mỗi nhịp:
- tin tới giờ → giành và gửi;
- tin quá giờ hơn X phút → `lo_gio`;
- tin tới giờ mà đang giờ yên lặng → dời sang giờ kết thúc;
- công tắc quán tắt lúc tin tới giờ → `lo_gio` (Q5).

Bài thử gọi thẳng `chayNhip(luc)` với giờ giả. **Render free ngủ khi vắng → muốn hẹn giờ đúng giờ cần Render Starter** (bạn nâng 10.12).

**Gửi ngay trong giờ yên lặng:** máy chủ trả 409 `GIO_YEN_LANG` kèm giờ gợi ý (08:00); màn hỏi "Hẹn sang 08:00?". Tin hẹn đặt vào giờ yên lặng → máy chủ
tự dời và báo lại giờ mới.

**Trần (thư 1.3):** tối đa 2 tin ĐẨY / khách / ngày. Tin ưu đãi và tin quán đều tính (Q6). Vượt trần thì tin chỉ vào hộp tin. Màn báo trước "N khách
đã đủ 2 tin hôm nay — chỉ vào hộp tin". Tin đơn KHÔNG tính trần và không bị giờ yên lặng chặn (đường `donXong` không đổi).

**Dạng tin đẩy (chat POS 08.12):**
- APNs: `{ aps: { alert: { title, body }, sound: "default" }, id, nhom, mo }`. **Không** `content-available`, **không** `badge`. `id`, `nhom`, `mo` nằm
  NGOÀI `aps`; `id` là số tin, để App gọi đếm chạm và mở đúng tin trong hộp.
- Web Push: `{ tieu_de, noi_dung, id, nhom, mo }`.
- Gửi nguyên chữ chủ quán soạn, giống hệt cho mọi người nhận. KHÔNG chèn tên / SĐT / số dư / điểm của từng khách. Màn Soạn có dòng nhắc "Không ghi số
  dư, số điện thoại, mật khẩu".

**Hộp tin (thư mục 3):**
- `GET /api/kh/thong-bao` (cần token khách, đứng sau `xacThucKhach`) trả:
  - tin ưu đãi / tin quán: các dòng `tb_km_nhan` của chính khách, trừ dòng tin bị huỷ;
  - tin đơn: `tb_da_gui` của các đơn App của chính khách. Chữ lấy theo câu tin đơn đang cài, vì `tb_da_gui` không lưu chữ.
  - Chỉ trong 30 ngày, mới trước, tối đa 50. Mỗi tin `{ id, nhom, tieu_de, noi_dung, luc, het_han, mo }`. Tin đơn có `id` riêng (tiền tố `d`) để không
    trùng số tin ưu đãi.
- Chưa đăng nhập: không có cửa, App ẩn hộp (Q7).
- Công tắc quán tắt → 404 như ba cửa `/thiet-bi`.

**Đếm chạm (thư 1.5):** `POST /api/kh/thong-bao/:id/cham` cần token khách. POS chỉ tăng `so_cham` của tin, MỘT lần / khách / tin (đánh dấu trên dòng
`tb_km_nhan` của chính khách). Tin không gửi tới khách đó → 404. Câu trả lời không chứa gì ngoài `{ success: true }`. Màn Đã gửi chỉ hiện TỔNG (Q8).

**Nền tảng máy (đo được gì):**
- `apns` = **App iPhone**.
- Web Push theo tên dịch vụ đẩy:
  - `web.push.apple.com` = **Web trên iPhone / Mac** (không tách được hai loại);
  - `fcm.googleapis.com` = **Web Chrome**: Android hay máy tính thì KHÔNG tách được — demo tách "Web Android / máy tính", máy chủ không đo được;
  - Firefox / Edge = **máy tính / khác**.

### P4 · Quyền (B8)
- Thêm MỘT dòng `gui_thong_bao_khach`, nhóm "App khách hàng". Mặc định: quản lý 0, nhân viên 0.
- Tên hiện trên màn: "Bảng thông báo (soạn, gửi tin cho khách)". Không dùng tên thư đề xuất "Gửi thông báo cho khách", vì trùng tên công tắc có sẵn ở Cài
  đặt › App khách hàng.
- Bước 076 thêm quyền bằng `INSERT OR IGNORE`: chủ quán 1 · quản lý 0 · nhân viên 0.
- Thẻ Cài đặt của bảng: chỉ chủ quán sửa (Q2).

### P5 · Màn quầy (đợt 1) — `client/src/pages/ThongBaoKhach/`
- Nút "Thông báo" trong Quản lý, nhóm Khuyến mãi, đòi quyền `gui_thong_bao_khach` (`menu.js`). Route `/thong-bao-khach` bọc quyền (`App.jsx`). Gọi máy
  chủ qua `utils/api.js`.
- 4 thẻ:
  - **Soạn tin:** nhóm, tiêu đề / nội dung có đếm ký tự, "Mở tới" chọn từ danh sách có sẵn (món, chương trình), hạn, gửi cho + số khách / số máy theo nền
    tảng / số chỉ vào hộp, xem trước màn khoá iPhone + hộp tin App, dòng nhắc chữ cấm, vài mẫu nhanh cố định, Gửi thử, Gửi ngay / Hẹn giờ.
  - **Lịch gửi:** tin hẹn; sửa (đổ lại vào Soạn) / huỷ; tin lỡ giờ có nút "Gửi lại".
  - **Đã gửi:** số khách · số máy gửi được / lỗi / bị gỡ · số chạm; nút "Sao chép" sang Soạn.
  - **Cài đặt:** trần / ngày, giờ yên lặng, SĐT nhận thử. Chỉ chủ quán.
- Hàm thuần đặt ở `ThongBaoKhach/tinh.js` (đếm ký tự, mẫu nhanh, chữ nền tảng) — bài thử gọi bằng node, không cần Chromium. CSS không tràn ở 390 px.
  Build `client/dist`.
- **B (loại):** đặt trong `Settings.jsx` (2.040 dòng) — làm file to thêm, trái "Vào từ Quản lý (một chỗ)".

### Ước lượng dòng
| Phần | Đợt 1 code | Đợt 1 thử | Đợt 2 (ước) |
|---|---|---|---|
| máy chủ (P1–P4, `index.js`, `thietBi.js`, `kh/index.js`) | ~520 | | ~200 (lặp lại, Giờ vàng tự báo, đơn 24 giờ, `ma:`) |
| màn quầy (P5, `api.js`, `App.jsx`, `menu.js`) | ~470 | | ~250 (Tổng quan, Mẫu tin, Tin tự động) |
| `cong_cu/thu_THONGBAOKM1.js` + sửa danh sách trắng ở hai bài cũ | | ~700 | ~300 |

**Đợt 1 vượt ngân sách phiếu** (~990 dòng code so với 450; ~700 dòng thử so với 600), vì thư thêm hộp tin, hai công tắc, đếm chạm, 5 nhóm khách. Kịp
20:00 09.12 là sát. Phương án lùi ở Q11.

---

## 3. Bài thử đợt 1 — ánh xạ với Nghiệm thu (+ thư)

Bài mới `cong_cu/thu_THONGBAOKM1.js`, chạy qua `kiem_tra_truoc_khi_giao.js`. Khuôn giống `thu_THONGBAO1.js`: CSDL thật trên file tạm, APNs giả + Web Push
giả, không gọi Apple / Google thật. Mọi ca đều TẤT ĐỊNH (giờ truyền vào, không dùng đồng hồ thật) nên đếm được vào `SỐ CA`. Ca [T] là phần tĩnh: đọc file
hoặc gọi hàm thuần. Chúng đỏ trên code gốc vì file chưa có — đáp ứng cổng GitHub không có Chromium.

| Mục | Ca |
|---|---|
| B1 | T1 có `server/thong_bao/{duong,tinh,duLieu}.js`, mount `/api/pos/thong-bao` · T2 mục mới không có vòng gửi riêng (`http2.connect` / `generateRequestDetails` / `canGo`) · G1 tin đơn: thân APNs / Web đúng như cũ, một dòng `tb_da_gui`; `thu_THONGBAO1.js` vẫn xanh · G1b tin ưu đãi tới 300 khách đang chạy, bấm "Xong" một đơn → tin đơn tới TRƯỚC khi đợt ưu đãi xong, không có `hang_doi_day` |
| B2 hai công tắc | G2a `{ don_hang: true, uu_dai: true }` → nhận cả hai · G2b `uu_dai: false` → vẫn nhận tin đơn, không nhận tin đẩy ưu đãi, VẪN thấy tin trong hộp · G2c dạng cũ `{ don_san_sang: true }` → 200, `uu_dai = 0` · G2d không gửi `cho_phep` → tin đơn có, ưu đãi không · G2e đang `uu_dai = 1`, App gửi lại không có `uu_dai` → về 0 · G2f giá trị lạ → 400 · G2g gửi cả `don_hang: false` và `don_san_sang: true` → `don_hang` thắng · T3 hợp đồng có `don_hang` / `uu_dai` / `GET /thong-bao` / `cham`; `thu_HOPDONG_KH.js` xanh |
| B3 tin | G3a tiêu đề 40 / 41 ký tự · G3b nội dung 120 / 121 · G3c chữ có xuống dòng / ký tự điều khiển → 400 · G3d `mo` lạ → 400; `mon:` món không có / ngừng bán → 400; `ct:` chương trình không chạy → 400; `don:` ở tin soạn tay → 400; `ma:` → 400 (đợt 2) · G3e `nhom` lạ → 400 · G3f khoá `aps` so BẰNG `{alert, sound}` (không `badge`, không `content-available`); `id, nhom, mo` ở cấp ngoài; thân Web so BẰNG bộ khoá · G3g hai khách nhận thân GIỐNG HỆT nhau; chữ `{ten}` gửi nguyên chữ · G3h `het_han` mặc định theo `ct:` / `gio_vang` |
| B4 gửi cho | G4a tất cả · G4b theo hạng (chỉ hạng hiện tại còn hạn; hạng hết hạn → không; thêm hạng thứ ba trong dữ liệu → tự có) · G4c khách mới 30 / 31 ngày · G4d lâu chưa ghé N / N−1 ngày, kể cả chưa từng mua · G4e sinh nhật trong tháng / tháng khác / chưa có ngày sinh · G4f khách `XOA-` và khách bị xoá hẳn dòng mà còn máy → không nhận · G4g `hang_id` không có / thiếu, `so_ngay` 0 / 366 → 400; 1 / 365 → qua · G4h số trên màn trước khi gửi (khách / máy / nền tảng / chỉ vào hộp) khớp số máy giả nhận |
| B5 trần, giờ yên lặng | G5a trần 2: tin thứ 2 cùng ngày được đẩy, tin thứ 3 chỉ vào hộp (ngay ngưỡng + trên ngưỡng) · G5b cài trần 1 → tin thứ 2 chỉ vào hộp · G5c sang ngày VN mới → đẩy lại được · G5d cài 0 / 4 → 400 · Tg (hàm thuần) giờ yên lặng 21:00–08:00: 20:59 ngoài · 21:00 trong · 07:59 trong · 08:00 ngoài; tự đặt 22:00–07:00: 21:59 / 22:00 / 06:59 / 07:00; giờ sai dạng, hoặc từ = đến → 400 · G5e gửi ngay lúc 21:30 → 409 `GIO_YEN_LANG`, gợi ý 08:00 hôm sau · G5f hẹn 22:00 → lưu 08:00 · G5g tin đơn lúc 22:00 vẫn gửi, không tính trần · G5h quản lý CÓ quyền bảng mà `PUT /cai-dat` → 403 · G5i nhịp thức dậy 21:10, tin hẹn 20:55 → không gửi, dời 08:00 |
| B6 hẹn giờ | G6a hai `chayNhip` cùng lúc → mỗi máy nhận ĐÚNG 1 tin · G6b khởi động: quá giờ ≤ X phút → gửi bù; > X phút → `lo_gio` · G6c tắt giữa chừng: dòng `cho` gửi nốt, dòng `dang` không gửi lại; lúc 23:00 chờ 08:00; sang ngày mới → `lo_gio`, không ăn vào trần hôm sau · G6d huỷ trước giờ → không gửi · G6e sửa / huỷ tin đã bắt đầu → 409 · G6f hẹn vào quá khứ → 400 · G6g sửa thành công → máy giả nhận nội dung MỚI · G6h giao dịch giành + lập danh sách ném lỗi → tin vẫn `hen`, không có dòng nhận nào · G6i công tắc quán tắt lúc tới giờ → `lo_gio` · T4 `index.js` gọi `batNhip` sau `initDatabase` |
| Hộp tin + chạm | G7a khách A thấy tin của nhóm mình + tin đơn của mình; KHÔNG thấy tin đơn / tin riêng nhóm của khách B · G7b tin quá 30 ngày không có; tối đa 50; mới trước · G7c tin bị huỷ không có · G7d khách tắt ưu đãi vẫn thấy tin · G7e không token → 401 · G7f chạm hai lần → `so_cham` tăng 1 · G7g khách B chạm tin không gửi tới B → 404 · G7h công tắc quán tắt → 404 |
| B7 màn | T5 4 thẻ đúng tên; gọi máy chủ chỉ qua `api.js` (bánh cóc fetch không tăng) · T6 `menu.js` có nút "Thông báo", quyền đúng (gọi `luoiQuanLy` thật) · T7 hàm thuần `ThongBaoKhach/tinh.js` đếm ký tự khớp máy chủ (chữ Việt tổ hợp + biểu tượng) · T8 `App.jsx` route bọc quyền · T9 CSS không có bề rộng cố định > 390 px · T10 màn Soạn có câu nhắc chữ cấm · G7i gửi thử: tới máy của SĐT nhận thử, không ghi `tb_km_nhan`, không tính trần · G7j chưa có máy thử → 409 `CHUA_CO_MAY_THU` · G7k Đã gửi trả đúng số máy / lỗi / chạm · `--day-du` (băm `dist` khớp `src`) |
| B8 quyền | G8a nhân viên → 403 `gui_thong_bao_khach` trên MỌI route của bảng · G8b quản lý mặc định 403; chủ quán bật ô → 200 · G8c chủ quán luôn 200 · G8d kho mới đúng giá trị mặc định; chạy lại 076 không đè · `thu_QUYENRA1.js` (KHOA_CHOT thêm khoá) xanh |
| Q9 | G9a máy `uu_dai = 1` báo lần cuối TRƯỚC lúc bật lại công tắc → không nhận đẩy (vẫn có trong hộp); App báo lại sau lúc bật → nhận |
| B10 | thử tay của chủ quán — máy ghi 3 thao tác trong báo cáo; điện thoại thật là **CHƯA KIỂM** |

**Đột biến** (`dot_bien.py`, mỗi đột biến một dòng, có đối chứng):
- VS-DEM-CHU · BV-UU-DAI (bỏ điều kiện `uu_dai = 1`) · VS-UU-DAI-MAC-DINH (thiếu `uu_dai` thì coi là 1) · VS-DON-SAN-SANG (dạng cũ đặt `uu_dai = 1`)
- BV-TRAN-NGAY · VS-TRAN-LE (`<=` thay `<`) · VS-GIO-YEN-BIEN
- BV-GIANH-TIN · BV-CHANGES · BV-GIANH-NGUOI · BV-GIAO-DICH (tách hai câu ra khỏi giao dịch) · BV-LO-GIO · BV-TIEP-GIO-YEN · BV-HUY
- BV-XOA-TK · BV-JOIN-KHACH · BV-QUYEN · BV-CAI-DAT-CHU
- VS-UU-TIEN · BV-LAN-RIENG (xếp ưu đãi vào hàng 200)
- BV-MO (bỏ danh sách trắng) · VS-APS-BADGE · VS-TRUONG-TRONG-APS · VS-CHEN-TEN
- BV-HOP-KHACH (hộp tin bỏ lọc khách) · BV-CHAM-MOT-LAN · BV-BAT-LAI

**Bài cũ phải sửa danh sách trắng (LUAT §6.7):**
- `thu_QUYENRA1.js` T1c / G1a: thêm khoá vào KHOA_CHOT.
- `thu_GIAODIEN2.js` A1c: thêm nút vào BANG.
- `thu_THONGBAO1.js`, nếu ca nào khoá cứng bộ cột của `tb_thiet_bi`.

Bản sửa sẽ đỏ trên code gốc, nên đây là bài sửa thường. Máy sẽ chạy bản GỐC của từng bài trên code mới (§6.9) để chắc chắn trước khi ghi.

---

## 4. Đường song song phải canh (K4)
1. Tin đơn (`donXong` → `guiDon`) đi qua hàm gửi vừa tách: G1, G1b, bài cũ.
2. Ghi `tb_thiet_bi`: chỉ `ghiMay`. Cột `uu_dai` được ghi cùng câu `ON CONFLICT`.
3. Mọi đường tới "đẩy một tin ưu đãi" đều qua `guiCacMay` và đọc máy `uu_dai = 1` NGAY LÚC GỬI:
   - gửi ngay và hẹn giờ (cùng một đường),
   - khởi động thì gửi bù,
   - gửi tiếp sau khởi động lại,
   - gửi thử.
4. Mọi đường đổi trạng thái tin đều kèm điều kiện trạng thái cũ trong câu ghi và kiểm `changes`: huỷ · sửa · giành · lỡ giờ · xong.
5. Mọi đường đọc "khách thuộc nhóm": lúc đếm trước khi gửi và lúc lập danh sách dùng CHUNG MỘT hàm dựng điều kiện (K4 "một vị từ").
6. Mọi cửa mới đều có cổng ở đầu: quầy `authenticate` + `checkPermission`; App `xacThucKhach` + khách lấy từ token.
7. Ghi cài đặt: chỉ `PUT /api/pos/thong-bao/cai-dat`. Không để trong `pos_settings` (`settings.js:144`).

## 5. Luồng hợp lệ phải KHÔNG bị chặn (K5)
- App cũ gửi `{ don_san_sang }` hoặc không gửi `cho_phep` → 200, vẫn nhận tin đơn.
- Khách tắt ưu đãi vẫn nhận tin đơn và vẫn thấy tin ưu đãi trong hộp.
- Tin đơn trong giờ yên lặng và khi khách đã đủ trần.
- Quản lý được chủ quán bật ô làm được mọi việc của bảng, trừ thẻ Cài đặt.
- Hai tin cùng ngày với trần 2 → khách nhận cả hai.
- Tin hẹn đúng 08:00 → gửi.
- Khách có máy nhưng chưa từng mua, thuộc nhóm "lâu chưa ghé" → nhận.

## 6. Ngoài Phạm vi / Phát hiện
- `xoaTaiKhoan.js`: xoá tài khoản không gỡ máy nhận tin. Việc này tự lọc ở câu chọn người nhận; nên gỡ máy tận gốc ở một việc sau.
- `backup.js`: bảng mới không có trong sao lưu — xem Q10.
- Thư trả App KH + App iPhone: chat soạn. Hợp đồng sẽ ghi đủ dạng tin, hai công tắc, hai cửa hộp tin.

---

## 7. Sửa sau soát bản 3 (agent phụ chỉ đọc) — mục này THẮNG chỗ cũ ở trên nếu lệch

1. **Cửa hộp tin đặt ở `server/thong_bao/cuaKhach.js`** (trong Phạm vi), khai 2 dòng ở `kh/index.js` sau `xacThucKhach`. KHÔNG tạo file mới dưới
   `routes/kh/` (ngoài Phạm vi).
2. **Giữ trường `loai`** để App cũ (hợp đồng v38 `:175-176`) không nhầm tin. Tin ưu đãi / tin quán: `loai: "khuyen_mai"` + `nhom` + `id` + `mo`, tất cả
   ngoài `aps`. Tin đơn đẩy GIỮ NGUYÊN (`loai: "don_san_sang"`, `ma_don`), App chạm tin đơn vẫn mở theo `ma_don`. Thêm `mo` / `id` vào tin đơn đẩy thì
   đổi tin đơn — phiếu cấm, nên không làm. Trong HỘP tin thì tin đơn có `mo: "don:<ma_don>"`.
3. **Q9 làm gọn hơn — không thêm cột, không nhịp dò:** `PUT /api/pos/settings` đã ghi `pos_settings.updated_at` mỗi lần lưu `tb_bat` (`settings.js:286-292`).
   Tin đẩy ưu đãi chỉ gửi tới máy có `luc_dung >` `updated_at` của dòng `tb_bat`. Cách này bắt cả lần tắt / bật nhanh trong 60 giây và lúc Render đang ngủ.
   Đổi lại: bạn lưu lại câu tin đơn (cùng nút Lưu) cũng làm mới mốc này, máy phải mở App lại mới nhận tin đẩy ưu đãi. Đây là chiều an toàn: thiếu tin,
   không gửi bừa. Bỏ `bat_lai_luc`, `tb_bat_cu`.
4. **Đang gửi ≠ gửi dở sau khởi động lại** (lỗ: nhịp 60 giây hoặc máy chủ thứ hai tưởng đợt đang chạy là đợt bỏ dở):
   - tin `dang_gui` có cột `nhip_luc`; làn gửi ghi lại cột này sau MỖI khách;
   - nhịp chỉ nhận gửi tiếp khi `nhip_luc` đã cũ hơn 2 phút, giành bằng `UPDATE … WHERE nhip_luc = <giá trị cũ>` và kiểm `changes`.
   - Làn gửi kiểm TRƯỚC MỖI khách: đang giờ yên lặng hoặc đã sang ngày VN khác thì dừng, dòng `cho` còn lại thành `lo_gio`.
   - Bỏ mốc "X phút" cho dòng còn lại. Mốc X phút (Q3) chỉ áp cho tin CHƯA bắt đầu.
   - Tin chỉ chuyển `xong` khi không còn dòng `cho`. Dòng kẹt `dang` thì để nguyên, không chặn `xong`.
5. **Lỡ giờ, phân biệt hai mức:**
   - tin lỡ giờ khi CHƯA bắt đầu → chưa có dòng nhận → không vào hộp; bấm "Gửi lại" = tạo tin mới chép nội dung, gửi ngay;
   - dòng lỡ giờ của tin ĐÃ bắt đầu → không đẩy, nhưng vẫn vào hộp.
6. **Tin đơn trong hộp — điều kiện ghép:** `tb_da_gui.ma_don = pos_don_app.ma AND pos_don_app.phone = <SĐT của khách trong token>`. Ẩn danh đổi luôn
   `pos_don_app.phone` (`xoaTaiKhoan.js:55`), nên khách mới đăng ký lại cùng số KHÔNG thấy tin đơn của chủ cũ. `tb_km_nhan.khach_id` không bao giờ dùng lại,
   vì `pos_customers.id` là AUTOINCREMENT. Chữ tin đơn: câu đang cài, `{ma}` thay bằng số hoá đơn (`soHdCuaMa` qua `pos_orders.code`), như `donXong`.
7. **Cỡ bảng:**
   - chỉ mục `tb_km_nhan (khach_id, ngay)` và `(khach_id, id)` — câu đếm trần trong giao dịch ghi và cửa hộp tin không phải quét cả bảng;
   - mỗi ngày nhịp xoá dòng `tb_km_nhan` cũ hơn 30 ngày (khớp "giữ 30 ngày"; số liệu Đã gửi đã cộng sẵn trên `tb_km_tin`; bảng này không phải sổ tiền).
8. **Đã gửi (đợt 1) thêm** ai gửi · lúc · nhóm · tỉ lệ chạm (= chạm / khách nhận đẩy). "Nhật ký" chi tiết từng thao tác để đợt 2.
9. **Chạm tin đơn** (`id` dạng `d…`) → 404, không đếm (đợt 1 chỉ đếm tin ưu đãi / tin quán).

**Ca thêm:**
- G6j "Gửi lại" tin lỡ giờ → tin mới, gửi được; tin cũ vẫn `lo_gio`.
- G6k làn đang gửi (`nhip_luc` mới) thì nhịp KHÔNG giành; `nhip_luc` cũ 3 phút thì giành và gửi nốt.
- G6l đợt gửi đang chạy tới 21:00 → dừng, dòng còn lại `lo_gio`, có trong hộp.
- G6m dòng kẹt `dang` + hết `cho` → tin `xong`.
- G6n tin lỡ giờ chưa bắt đầu → không có trong hộp.
- G7l tin đơn trong hộp: chữ có số hoá đơn, `mo` = `don:<ma_don>`.
- G7m khách xoá tài khoản rồi đăng ký lại cùng SĐT → không thấy tin đơn / tin ưu đãi của tài khoản cũ.
- G7n chạm `d…` → 404.
- G7o dòng nhận cũ 31 ngày bị xoá; 29 ngày còn.
- G9a (Q9) máy báo lần cuối trước `updated_at` của `tb_bat` → không nhận đẩy; báo lại sau → nhận.
- T11 hàm "Sao chép" trong `ThongBaoKhach/tinh.js` đổ đúng các trường sang Soạn.

**Đột biến thêm:** BV-NHIP-LUC (bỏ kiểm `nhip_luc`) · BV-DUNG-GIO-YEN (làn không kiểm giờ yên lặng trước mỗi khách) · BV-SDT-HOP (tin đơn trong hộp bỏ
điều kiện SĐT) · BV-DON-PHONE-CU (ghép tin đơn theo `khach_id` thay SĐT hiện tại) · BV-XOA-30 (bỏ xoá dòng cũ).

---

## Câu hỏi cho chủ quán (mỗi câu có đề xuất — trả "đồng ý đề xuất" là đủ)

**Q1 · "Gửi thử" tới máy nào?** Tài khoản nhân viên không có số điện thoại, nên máy không biết điện thoại nào là "của người soạn".
→ **Đề xuất:** thẻ Cài đặt có ô **"SĐT nhận tin thử"** (tối đa 3 số). Bạn đăng nhập App bằng số đó và bật thông báo. Chưa có máy thì màn chỉ cách đăng ký.

**Q2 · Ai sửa thẻ Cài đặt (trần / ngày, giờ yên lặng, SĐT thử)?**
→ **Đề xuất:** chỉ chủ quán, không cần PIN. Quản lý được bật quyền vẫn soạn / gửi được, nhưng không nới được trần.

**Q3 · Máy chủ thức dậy muộn: tin hẹn còn được gửi bù trong bao lâu?**
→ **Đề xuất: 30 phút.** Trễ hơn thì tin thành "Lỡ giờ — không gửi" ở Lịch gửi, có nút "Gửi lại". Tin lỡ giờ chưa gửi thì cũng
chưa vào hộp tin của khách; bấm "Gửi lại" thì mới vào.

**Q4 · "Mở tới một mã giảm giá công khai" (`ma:`):** POS hiện KHÔNG có khái niệm mã "công khai" (mã giảm giá không có cờ hiện trên App), và màn mã
giảm giá nằm ngoài Phạm vi việc này.
→ **Đề xuất:** để đợt 2, kèm thêm cờ "Hiện trên App" cho mã giảm giá. Đợt 1 dùng "Ưu đãi" (`uu_dai`) thay.

**Q5 · Tin hẹn tới giờ đúng lúc công tắc quán "Gửi thông báo cho khách" đang TẮT?**
→ **Đề xuất:** không gửi, đánh dấu "Lỡ giờ — công tắc đang tắt". Bật lại cũng không tự gửi; bạn bấm "Gửi lại" nếu cần.

**Q6 · "Tin quán" (món mới, nghỉ lễ…) có tính vào trần 2 tin / ngày không?** Thư chỉ ghi "trần 2 tin ưu đãi".
→ **Đề xuất: có** — cả tin ưu đãi và tin quán đều làm điện thoại khách kêu, nên chung một trần. Tin đơn không tính.

**Q7 · Hộp tin khi khách chưa đăng nhập App?**
→ **Đề xuất:** không có cửa cho người chưa đăng nhập; App ẩn chuông. Lý do: tin gửi theo nhóm khách, chưa đăng nhập thì không biết khách thuộc nhóm nào.

**Q8 · Đếm chạm "không kèm danh tính":** nếu cửa đếm không cần đăng nhập thì ai cũng gọi được để tăng số giả.
→ **Đề xuất:** cửa cần token khách (App đang đăng nhập mới nhận được tin). Mỗi khách đếm một lần cho mỗi tin. POS chỉ đánh dấu "đã chạm" trên dòng nhận
sẵn có (POS vốn đã biết gửi tin cho ai). Màn chỉ hiện TỔNG, không có danh sách ai chạm. Đợt 2 dùng dấu này để đếm "số đơn 24 giờ sau khi chạm".

**Q9 · Khách tắt "Ưu đãi" đúng lúc công tắc quán đang tắt:** App không báo về được (cửa đang đóng), nên khi bạn bật lại, máy đó vẫn bị coi là đồng ý.
→ **Đề xuất:** tin đẩy ưu đãi chỉ gửi tới máy mà App đã báo lại SAU lần cuối bạn bấm Lưu ở khối "Gửi thông báo cho khách"; App báo lại mỗi lần khách mở.
Tin vẫn vào hộp tin. Mỗi lần bạn Lưu khối đó (kể cả chỉ sửa câu tin đơn), máy phải mở App lại mới nhận tin đẩy ưu đãi. Mình coi đó là chiều an toàn (mục 7.3).

**Q10 · Sao lưu:** bảng tin mới không có trong sao lưu Excel, vì `server/routes/backup.js` ngoài Phạm vi.
→ **Đề xuất:** cho `backup.js` vào Phạm vi (khoảng 3 dòng). Bảng tin vào sao lưu để xem được, và khi khôi phục thì KHÔNG ghi đè (như `tb_da_gui`) — tránh
làm "sống lại" tin hẹn đã gửi. Không đồng ý thì máy để nguyên và ghi Phát hiện.

**Q11 · Đợt 1 lớn (~990 dòng code so với ngân sách 450) và hạn gộp là 20:00 09.12.**
→ **Đề xuất:** làm ĐỦ đợt 1 như mục 2, theo thứ tự này:
1. máy chủ + hợp đồng (hai công tắc, hộp tin, đếm chạm, gửi / hẹn) — phần App KH đang chờ;
2. màn Soạn tin + Lịch gửi;
3. Đã gửi + Cài đặt.

Tới 18:00 ngày 09.12 mà chưa xong (3), mình báo lại để bạn chọn: gộp phần đã xong và ẩn thẻ chưa xong, hay lùi cả đợt 1 sang sau khai trương.
**Phương án gọn hơn (nếu bạn muốn chắc kịp):** đợt 1 chỉ có nhóm "Tất cả" và "Theo hạng", để ba nhóm còn lại sang đợt 2 — bớt khoảng 60 dòng.

Không cần trả lời (máy làm theo nếu bạn không nói khác):
- Mẫu nhanh đợt 1 là 4 mẫu cố định trong màn: Món mới · Ưu đãi · Nghỉ lễ · Giờ vàng. "Mẫu tin tự lưu" để đợt 2.
- Nhóm "khách mới" = tài khoản tạo trong 30 ngày.
