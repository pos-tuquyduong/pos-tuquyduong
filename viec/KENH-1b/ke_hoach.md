# KENH-1b — Kế hoạch (CHỜ DUYỆT — việc tiền, máy dừng ở đây)

## Nói ngắn cho chủ quán
- **Việc này là gì:** (1) vá 5 lỗ còn lại của KENH-1a trước, rồi (2) thêm **báo cáo từng sàn** (ngày / tuần / tháng) và **ô ghi số tiền sàn chuyển về
  mỗi tuần** để máy so với số "dự kiến về", lệch quá 1.000đ thì tô đỏ.
- **Bạn cần làm:** đọc mục **9 · Câu hỏi**. **Q1 phải trả lời trước khi máy làm**: phiếu bảo sửa 6 file mà mục Phạm vi chưa có (2 file luật phải ghi đúng
  tên, 4 file giao diện) và 3 file bản mẫu — 9 file. Mỗi câu đã có đề xuất, bạn chỉ cần trả lời "đồng ý cả" hoặc sửa câu nào khác.
- Một mục của phiếu **đã xong từ KENH-1a**: bài thử K26d / K26e đã vẽ màn thật. Mình chạy lại 4 đột biến trong lượt này, máy bắt đủ cả 4 (mục 0.6).

---

## 0. Phát hiện then chốt (đã đọc code / chạy trong lượt này, HEAD 39a51ac)
1. **I6 chưa cộng `san_tra`**: `cong_cu/gia_lap/bat_bien.js:101-107` cộng tiền mặt + CK + ví + ví mẹ + nợ, không có `san_tra`; Đối soát chạy bất biến trên dữ liệu
   thật (`server/utils/doiSoat.js:21` `batBien()`; vòng `chayLuot` dòng ~467). Đơn sàn ghi các cột tiền = 0, `san_tra = total` (`server/kenh/duLieu.js` `ghiDonSan`, câu INSERT
   `... 'san', 0, 0, 0, 0, 0, 'paid', 0, ?` với `san_tra = tien.tong`) → mỗi đơn sàn làm I6 đỏ.
2. **`bat_bien.js` và `thu_gia_lap.js` là FILE LUẬT**: `tu_chay/cau_hinh.json` `file_luat` có `cong_cu/gia_lap/**` và `cong_cu/thu_gia_lap.js`; người gác
   (`.claude/tu_chay/nguoi_gac.js:196`) chỉ mở khi Phạm vi ghi **ĐÚNG TÊN** (glob `cong_cu/**` không tính), cổng báo A6. Phạm vi phiếu chỉ có `cong_cu/**` → **Q1**.
3. **Thêm I21 làm đỏ hai bài đếm bất biến**: `cong_cu/thu_gia_lap.js:57, 351-352, 371-372` viết cứng "19 bất biến" (số in ra lấy từ `Object.keys(BAT_BIEN)`,
   `cong_cu/gia_lap/chay.js:277, 296`); `cong_cu/thu_DOISOAT1.js:235` khoá `goc.length === 19 && chay === 18`; `:427` (C3) đòi `AP_DUNG_TU` có khoá mọi bất biến;
   `:736` (H2) trần số câu SQL nền 54 (mỗi bất biến 1 câu). `cong_cu/thu_DOISOATNHANH.js:98-102` khoá danh sách BƯỚC của từng kiểu (`TEN_BB` tự lấy từ `BAT_BIEN` → I21 tự vào;
   bước tuần kết thúc `'tongHop', 'sao_ke'` → câu đọc sổ chuyển đặt CHUNG bước `sao_ke`, không thêm bước). → sửa đúng các dòng đó (LUAT §6.7–6.8: bài sửa thường, ghi `SỐ CA`).
4. **Bốn file giao diện phiếu nêu nằm NGOÀI Phạm vi**: `client/src/pages/BanHang/kenh.js` (ô giá), `client/src/utils/inPhieu.js` (tem / phiếu pha chế),
   `client/src/utils/hoaDon.js` (`danhSachTo`, dòng 315-318 — số tờ), `client/src/pages/BanHang/ManKetThuc.jsx` (nút 2 tờ / 1 tờ, dòng 72-74). Phạm vi chỉ có
   `client/src/components/**`, `pages/Kenh/**`, `pages/DoiSoat/**` (thư mục này KHÔNG tồn tại — màn Đối soát ở `client/src/components/DoiSoat.jsx`), `Reports.jsx`, `api.js` → **Q1**.
5. **Ba chỗ giao diện lệch bản mẫu đã chốt**: bản mẫu đọc ô giá / giảm bằng `Number()` (`ban_mau_pos/ban_mau_pos.html:732, 760` → "28.000" ra 28 y như quầy); tem bản mẫu
   chỉ in `oSoSan` (`:500`), không số nội bộ. CLAUDE.md §9: "đổi thiết kế thì sửa bản mẫu trước" — `ban_mau_pos/**` là file luật → **Q1**. Chủ quán đã duyệt Q6
   (số nội bộ in nhỏ dưới mã sàn trên bill / tem / phiếu) nên đây không phải câu hỏi thiết kế mới, chỉ là Phạm vi.
6. **K26d / K26e đã khoá nhánh vẽ** (vòng sửa 2 của 1a, `cong_cu/thu_KENH1a.js:52` `veMan` vẽ `DoiSoat.jsx` / `SoSach.jsx` thật bằng esbuild + react-dom/server; ca ở
   `:542, :547`). Chạy trong lượt này `python3 viec/KENH-1/dot_bien.py VS-DOI-SOAT-SAN-AN-THE VS-DOI-SOAT-SAN-LUON-HIEN VS-SO-SACH-SAN-AN VS-SO-SACH-SAN-SAI-SO`
   → đối chứng XANH 97 · 0, **BẮT 4 · SỐNG 0**. Phiếu trích "soát vòng cuối mục 2" — đó là lỗi CHÚ THÍCH đã sửa ở vòng sửa 4. → không làm gì thêm (Q5).
7. **Không có hàm đọc số tiền nhận dấu ngàn** để dùng lại: ô tiền của quầy lọc chữ số lúc gõ (`replace(/\D/g, '')` — `client/src/pages/CaiDat/HangThe.jsx:174`,
   `components/KhoMaAhamove.jsx:50`) → "1,5" thành 15 lặng lẽ (sai với tiền); hàm gần nhất `client/src/utils/soLuong.js` `docSo` coi **phẩy là số lẻ** → "28,000" ra 28,
   trái nghiệm thu. → viết một mẫu ngắn trong `kenh.js` (mục 1.2), nêu ở Q4.
8. **Số tờ: một hàm cho mọi đường in**: `danhSachTo` (`client/src/utils/hoaDon.js:315`) là hàm chung của xem trước đơn sàn (`GioKenh.jsx:81` ép `{ soTo: 2 }`), màn kết thúc
   (`ManKetThuc.jsx:38`), in trình duyệt (`components/InvoicePrint.jsx:219` — đọc `invoice_so_to` qua `caiDatLanIn`) và trạm in (`pages/TramIn/VeTrang.jsx:53`).
   Sửa ở `danhSachTo` (đơn có `hd.kenh` → luôn 2) là đủ cả bốn đường; không sửa trạm in.
9. Sổ két chỉ-thêm: `pos_doi_soat_ghi` (`server/database.js:966`), ghi qua `doiSoat.ghiMoi` (`doiSoat.js:536`), đọc "dòng mới nhất" bằng `ORDER BY id DESC LIMIT 1`
   (`:509`). Kỳ tuần thứ Hai–Chủ nhật: `doiSoat.tinhKy` (`:114`, đã xuất). `chongTrung.motLan` (`server/utils/chongTrung.js`) — đường đơn sàn đã dùng (`kenh/duong.js:160`).
10. Quyền `view_reports`: owner 1, manager 1, **staff 0** (`server/database.js:1073, 1086, 1100`). Sao lưu: phép chốt "mọi bảng đều sao lưu" ở `cong_cu/thu_SAOLUU2.js`
    (bộ kiểm `kiem_tra_truoc_khi_giao.js:536`) → bảng mới phải vào `BACKUP_TABLES` + `BANG_KHONG_KHOI_PHUC` (`server/routes/backup.js:84-86, 254`).
11. Bước nâng cấp cuối là `089_ban_kenh.js` (BH-3 #237 không thêm bước) → bước mới **`090_kenh_chuyen.js`**.

---

## 1. SỬA TRƯỚC — lỗ còn lại của KENH-1a (làm ĐẦU TIÊN, mỗi mục có ca + đột biến)

### 1.1 Bất biến I6 + I21 (Q12) — `cong_cu/gia_lap/bat_bien.js` (cần Q1)
| | A. I21 riêng (CHỌN — đúng phiếu + kế hoạch 1a 2d) | B. Gộp vế đơn sàn vào I6 |
|---|---|---|
| Dòng | bat_bien ~30 · doiSoat 2 · thu_gia_lap ~25 (khung + ca + "19→20") · thu_DOISOAT1 ~4 | bat_bien ~25 · thu_gia_lap ~15 |
| File luật cần ghi tên | `bat_bien.js` + `thu_gia_lap.js` | `bat_bien.js` (+ `thu_gia_lap.js` nếu muốn ca ở đó) |
| Rủi ro | không | I6 "thu đúng một lần" lẫn luật riêng đơn sàn; đối soát không tách nhãn |

- **I6** cộng `COALESCE(san_tra, 0)` vào `da_ghi` (một vế). Chú thích ghi luôn "đơn sàn: san_tra".
- **I21 (đơn sàn)** — một câu SELECT CỐ ĐỊNH (đơn LEFT JOIN `pos_don_kenh`, gom số dòng hoàn), trả mô tả mở đầu `đơn <mã>: ` (khớp KHOA `donMoiNhat`):
  (a) có dòng `pos_don_kenh` ⇒ tiền mặt = CK = ví = ví mẹ = nợ = 0, `san_tra = total`, `customer_phone` rỗng;
  (b) `total = tong_gia_kenh − giam_quan`; (c) `du_kien_ve = total − phi − thue` — (b)(c) là số nguyên tất định nên so **BẰNG** (không ±1; K3);
  (d) KHÔNG có dòng `pos_don_kenh` ⇒ `san_tra = 0` và `huy_ly_do_ma ≠ 'san_huy'` (lý do "Sàn huỷ" chỉ đơn sàn);
  (e) đơn sàn KHÔNG có dòng sổ ví gắn đơn và KHÔNG có dòng `pos_hoan_tien_mat` (sàn giữ tiền — đơn "Sàn huỷ" không hoàn).
  (d)(e) là **thêm ngoài câu chữ phiếu** (phiếu: công thức dự kiến về + "Sàn huỷ không vào doanh thu") — khoá phần "Sàn huỷ" bằng sổ; mỗi vế 1 dòng SQL. Bỏ được nếu chủ quán muốn gọn (Q7).
  "Sàn huỷ không vào doanh thu" là luật của BÁO CÁO (lọc `status = 'completed'`), không phải bất biến sổ → khoá bằng ca B5 (mục 4) và K13 có sẵn của 1a.
- `server/utils/doiSoat.js`: `AP_DUNG_TU.I21 = null` (chưa đơn sàn nào trên quầy thật — kênh mặc định tắt, chủ quán chưa bật), `KHOA.I21 = [[/^đơn (\S+): /, 'ky', donMoiNhat]]`.
- `server/nang_cap/089_ban_kenh.js:8-9`: chú thích → "Bất biến I6 cộng cột này; I21 canh riêng đơn sàn".
- `cong_cu/thu_gia_lap.js`: `KHUNG.I21` + ca (sạch · từng vế lệch; (b)(c): bằng → sạch, lệch 1đ → lệch) + ca I6 đơn sàn sạch + "19 → 20 bất biến" (3 chỗ).
- `cong_cu/thu_DOISOAT1.js`: A1 19 → 20 / chạy 19; C4 thêm dòng cấy I21; H2 nền 54 → 55 (chú thích lý do như các lần trước).
- Ca 1a đang chờ: **K26c** (sửa tay `cash_amount` đơn sàn → Đối soát ĐỎ I21) thêm vào bài mới `thu_KENH1b.js` (không sửa `thu_KENH1a.js`), cùng ca "đơn sàn hợp lệ → I6, I21 XANH".

### 1.2 Ô giá kênh "28.000" ra 28đ — `client/src/pages/BanHang/kenh.js` `soDong` (cần Q1, Q4)
| | **A. Nhận dấu ngàn đúng mẫu (CHỌN)** | B. Lọc mọi ký tự không phải số lúc gõ (khuôn HangThe) |
|---|---|---|
| Dòng | ~3 (một mẫu `^\d{1,3}([.,]\d{3})+$` → bỏ dấu; còn lại như cũ) | ~2 ở 2 ô của `GioKenh.jsx` |
| Rủi ro | "1,5" / "28.00" → null → báo "Giá phải là số đồng nguyên" (không ghi sai) | "1,5" → 15đ lặng lẽ — sai tiền |
- Một hàm `soDong` dùng cho cả ô sửa giá (`GioKenh.jsx:41`) và ô giảm quán (`kenh.js` `loiGiam`, `thanDonKenh`) → hai ô cùng sửa.
- Ca: "28.000" → 28000 · "28,000" → 28000 · "28" → 28 · "1.500.000" → 1500000 · "" → 0 · "1,5" → null · "28.00" → null · "028.000" → null · "-5" → null · "abc" → null.
- Máy chủ KHÔNG đổi (nhận số nguyên, đã có `GIA_SUA_SAI`).

### 1.3 Tem + phiếu pha chế đơn sàn in thêm số nội bộ — `client/src/utils/inPhieu.js:180, 199` + `client/src/components/InPhieu.jsx` (cần Q1)
- `dungTem` / `dungPhieuPhaChe`: đơn có ô số sàn (`oSoDon(don)`) → thêm trường `soNoiBo: rutGonMa(don.code)` (vd `GF0007`); đơn quầy KHÔNG có trường này (tờ y nguyên).
- `components/InPhieu.jsx`: vẽ `soNoiBo` nhỏ dưới ô số. Bản mẫu sửa trước (`ban_mau_pos.html` tem `:500` + `thu_kenh.js` thêm phép) — Q1.
- Ca: tem / phiếu đơn sàn có `GF 482…` và `GF0007`; tem / phiếu đơn quầy so NGUYÊN đối tượng trước / sau (không trường mới).

### 1.4 Xem trước ≠ in thật khi `invoice_so_to = 1` — `client/src/utils/hoaDon.js` `danhSachTo` + `ManKetThuc.jsx` (cần Q1)
| | **A. `danhSachTo`: đơn có `hd.kenh` → luôn 2 tờ (CHỌN)** | B. Ép ở từng nơi gọi (GioKenh, ManKetThuc, InvoicePrint, VeTrang) |
|---|---|---|
| Dòng | ~2 + ManKetThuc ~4 | ~10 ở 4 file, dễ sót một đường (K4) |
- `ManKetThuc.jsx`: MỘT biến `soToDung = order.kenh ? 2 : soTo` dùng cho tab "Tờ lưu" (dòng 41, 60), `cacTo` (38), chữ nút (75), `caiDatLanIn` (80); ẩn hàng chip 2 tờ / 1 tờ (72-74) với đơn sàn.
- `GioKenh.jsx:81` `{ soTo: 2 }` thành thừa nhưng vô hại → KHÔNG sửa (bớt một file).
- Ca: cài đặt 1 tờ → `danhSachTo(hd sàn, {invoice_so_to:'1'})` = 2 tờ [khach, luu]; `soTo: 1` truyền thẳng (trạm in `so_lien` 1) → vẫn 2; đơn quầy cài 1 tờ → 1 tờ (K5).
  T1 là ĐÚNG dạng lời gọi của in trình duyệt (`InvoicePrint.jsx:219` — `danhSachTo(hd, settings, { inLai })`, settings từ `caiDatLanIn` có `invoice_so_to`).
  Ca giao diện: vẽ `ManKetThuc` đơn sàn cài 1 tờ → có tab "Tờ lưu", không chip "1 tờ", nút "In hoá đơn (2 tờ)"; đơn quầy cài 1 tờ → có chip, không tab "Tờ lưu" (khung `veMan` của thu_KENH1a, chép sang bài mới).

### 1.5 Mẫu in cũ in chữ thô "san" — `client/src/components/InvoicePreview.jsx:466-471` (trong Phạm vi)
- Thêm `data.payment_method === 'san' ? '🛍 Sàn' + (data.kenh ? ' ' + data.kenh.ten : '')` vào chuỗi nhãn (chỉ là NHÃN, không tính tiền — tiền đơn sàn không đọc `payment_method`).
- Ca: vẽ khối thanh toán với `payment_method 'san'` → có "🛍 Sàn", không có chữ "san" trần; các nhãn cũ y nguyên.

### 1.6 K26d / K26e — đã xong ở 1a (0.6). Không sửa. (Q5)

---

## 2. KENH-1b — máy chủ

### 2.1 Bước `server/nang_cap/090_kenh_chuyen.js` (chỉ THÊM, ~20 dòng)
`pos_kenh_chuyen (id PK, kenh_id INTEGER NOT NULL, tuan_tu TEXT NOT NULL /* thứ Hai YYYY-MM-DD */, so_tien INTEGER NOT NULL, ghi_chu TEXT, nguoi TEXT, luc TEXT NOT NULL)`
+ chỉ mục `(kenh_id, tuan_tu, id)`. Không UNIQUE (sửa số = thêm dòng mới; dòng `id` lớn nhất của (kênh, tuần) là số dùng — khuôn `pos_doi_soat_ghi`).
Không cột đơn → không vào `donThu`. `backup.js`: thêm vào `BACKUP_TABLES` + `BANG_KHONG_KHOI_PHUC` (sổ tiền, như `pos_doi_soat_ghi`).

### 2.2 `server/kenh/tinh.js` (thuần, +~60 dòng)
- `LECH_TO_DO = 1000` (hằng số có tên). `lechSan(daChuyen, duKienVe)` → `{ lech: daChuyen − duKienVe, do: |lech| > LECH_TO_DO }` — MỘT hàm cho báo cáo và Đối soát.
- `gomBaoCao(don, chuyen, { nhom, kyCua, tuanCua })` → mảng dòng kỳ × kênh: `so_don, so_huy, tong_gia_kenh, giam_quan, phi, thue, du_kien_ve, sua_gia: { so_dong, chenh }`
  và (tuần / tháng) `da_chuyen, lech, do, chua_ghi`. `kyCua` / `tuanCua` truyền vào (= `doiSoat.tinhKy(...).tu`) để `tinh.js` không nạp CSDL.
  - đơn `completed` cộng vào các cột tiền; đơn `cancelled` (trừ đơn thử) chỉ tăng `so_huy`; đơn thử bỏ hẳn — cờ `la_thu` do câu SQL tính bằng `NOT sqlKhongThu('o')`
    (`server/utils/danhDauThu.js:13` — một vị từ, không viết cứng mã lý do).
  - **tuần**: `da_chuyen` = dòng mới nhất của (kênh, tuần); chưa ghi → `chua_ghi: true`, không có `lech`.
  - **tháng (Q10)**: `da_chuyen` = Σ số mới nhất các tuần **bắt đầu** trong tháng; `lech` = Σ (chuyển − dự kiến về CỦA TUẦN ĐÓ) chỉ trên tuần đã ghi; `do` = có
    ít nhất một tuần đỏ (lệch +2.000 và −2.000 không triệt tiêu nhau thành xanh) — Q3.
  - **ngày**: không có `da_chuyen` / `lech`.
  - "Đã sửa giá: n dòng · Σ chênh" = dòng có `sua_gia_boi`, chênh = Σ (`gia_kenh − unit_price`) × SL (dương = bán rẻ hơn giá kênh).

### 2.3 `server/kenh/duLieu.js` (+~40 dòng)
- `donBaoCao(q, tu, den, kenhId)` — MỘT câu: `pos_don_kenh` JOIN `pos_orders` (ngày tạo trong [tu, den]) + gom dòng sửa giá bằng câu con trên `pos_order_items`.
- `chuyenTrongKhoang(q, tu, den, kenhId)` — MỘT câu: dòng mới nhất mỗi (kênh, tuan_tu) trong khoảng (`id = MAX(id)` theo nhóm).
- `ghiChuyen(q, {...})` — INSERT một dòng.

### 2.4 `server/kenh/duong.js` (+~50 dòng)
- `GET /bao-cao?tu&den&nhom=ngay|tuan|thang&kenh_id` — `authenticate, checkPermission('view_reports')`. Chuẩn hoá khoảng về biên kỳ (`tinhKy(nhom, tu).tu` →
  `tinhKy(nhom, den).den`); tháng đọc đơn tới `den + 6` (tuần cuối bắt đầu trong tháng vắt sang tháng sau). Kiểm: ngày đúng dạng, `tu ≤ den`, khoảng ≤ 366 ngày
  (`BAO_CAO_TOI_DA_NGAY`, hằng số có tên — chặn một yêu cầu đọc cả sổ), `kenh_id` số nguyên hoặc trống. Lỗi → `{ error, code }` (`BAO_CAO_SAI`).
- `POST /doi-soat` `{ kenh_id, tuan_tu, so_tien, ghi_chu?, ma_gui }` — `authenticate, checkPermission('view_reports')` (cùng quyền ghi sổ két `reports.js:413`).
  Danh sách trắng khoá thân (khoá lạ → 400). Kiểm: kênh tồn tại (kênh đã tắt VẪN ghi được — tiền tuần cũ vẫn về), `tuan_tu` là thứ Hai (`tinhKy('tuan', t).tu === t`)
  và ≤ hôm nay (`getToday`), `so_tien` nguyên 0…`TRAN_KET` (dùng lại hằng của `doiSoat.js`), `ghi_chu` ≤ 200, `ma_gui` BẮT BUỘC.
  Ghi qua `chongTrung.motLan({ ma: ma_gui, duong: 'kenh/doi-soat', ... })` — bấm hai lần / mạng chập → một dòng, lần sau `trung: true`. Trả dòng vừa ghi + `lech`.
- `client/src/utils/api.js` `kenhApi.baoCao(params)` (`api.get`) + `kenhApi.ghiChuyen(d)` (`api.ghiTien` — tự gắn `ma_gui`). Không `fetch` trần.

### 2.5 Đối soát ngày / tuần (nghiệm thu 6) — `server/utils/doiSoat.js` + `client/src/components/doiSoatSan.js`, `DoiSoat.jsx`
- **Ngày**: giữ dòng 1a "Đơn sàn · n đơn · khách trả sàn · dự kiến về" (không có tiền chuyển theo ngày — Q10).
- **Tuần**: trong CHÍNH bước `sao_ke` của `chayLuot` (`doiSoat.js:508-510` — không thêm bước, `thu_DOISOATNHANH.js:101` không đổi) thêm MỘT câu đọc số chuyển mới nhất của
  tuần `ky.tu` mỗi kênh (cùng hàm `duLieu.chuyenTrongKhoang`) → `kq.san_tuan = [{ kenh_id, ten, du_kien_ve, da_chuyen, lech, do, chua_ghi }]` = HỢP các kênh có đơn
  (`tien.don_san`) và các kênh có số chuyển (tuần sàn chuyển mà không có đơn vẫn hiện — ca D5). `doiSoatSan.js` vẽ "· sàn đã chuyển X · lệch ±Y" (đỏ khi `do`) hoặc
  "· chưa ghi số sàn chuyển". Không sửa `tien.don_san` của 1a.
- Lệch > 1.000đ có đẩy kết quả tuần thành **ĐỎ** không → **Q2** (đề xuất: có — thêm dòng `do` "Sàn <kênh> tuần <tu>: chuyển X, dự kiến về Y, lệch Z"; chưa ghi → không báo).
- H2 (đếm câu SQL) chạy kiểu THÁNG → câu tuần không đổi trần H2.

---

## 3. KENH-1b — giao diện
- `client/src/pages/Kenh/BaoCaoKenh.jsx` (mới, ~150 dòng): chọn Ngày / Tuần / Tháng + từ–đến + lọc kênh; bảng mỗi dòng kỳ × kênh: số đơn · đơn huỷ · tổng giá kênh · giảm quán chịu ·
  phí · thuế · **dự kiến về** · (tuần / tháng) sàn đã chuyển · lệch (đỏ khi `do`) · "đã sửa giá: n dòng · Σ chênh". Chế độ **tuần**: mỗi dòng có ô "Sàn đã chuyển" (đọc
  số bằng CÙNG hàm `soDong` của `pages/BanHang/kenh.js` — nhận "83.765" — một hàm đọc tiền cho mọi ô của kênh) + ghi chú + nút **Lưu** (gọi `kenhApi.ghiChuyen`); tháng chỉ xem.
  Ô nhập CHỈ ở đây (một việc một chỗ — Đối soát chỉ hiện).
- `client/src/pages/Reports.jsx`: thêm nút tab **"Kênh bán"** (`activeTab === 'kenh'` → `<BaoCaoKenh />`); tab Báo cáo ngày thêm thẻ **"Sàn (trả sau)"** đọc
  `order_stats.san_revenue` (1a đã trả, `server/routes/reports.js:42`) — chỉ hiện khi > 0.
- `client/dist/` build lại.

---

## 4. Ca thử — ánh xạ 1-1 với phiếu (bài mới `cong_cu/thu_KENH1b.js`, khuôn `thu_KENH1a.js`: database thật trên kho TẠM; số mong đợi viết TAY)

Dữ liệu số tay: kênh GF (phí 25% / thuế 4,5%) và SF (phí 23% / thuế 4,5%). Tuần T1 = 07–13.12.2026, tuần T2 = 14–20.12.2026.
- GF·T1: đơn 102.000, giảm 10.000 → tổng 92.000, phí 25.500, thuế 4.590, về **61.910**; đơn 31.000 (thứ Hai 07.12) → phí 7.750, thuế 1.395, về **21.855**; Σ về T1 GF **83.765**.
- GF·T1 thêm một đơn "Sàn huỷ" 40.000 → chỉ `so_huy = 1`, không vào tiền. Một đơn thử → không vào đâu.
- SF·T1: đơn 40.000, một dòng sửa giá 40.000 → 30.000 (chênh 10.000) → tổng 30.000, phí 6.900, thuế 1.350, về **21.750**.
- GF·T2 (Chủ nhật 20.12, giờ 23:59:59): đơn 31.000 → về 21.855. Ca biên ngày: đơn 00:00:00 thứ Hai 14.12 thuộc T2, không thuộc T1.
- Sổ chuyển: GF·T1 ghi 80.000 rồi ghi lại 83.765 → dùng 83.765, lệch 0; SF·T1 ghi 20.750 (lệch −1.000 → KHÔNG đỏ), sửa 20.749 (lệch −1.001 → ĐỎ); ca +1.001 → ĐỎ.
- Tháng có tuần vắt: tuần 30.11–06.12 bắt đầu tháng 11 → vào tháng 11, không vào tháng 12; tuần 28.12.2026–03.01.2027 bắt đầu tháng 12 → vào tháng 12 dù đơn ngày 02.01.

| Mục phiếu | Ca | Bằng chứng |
|---|---|---|
| SỬA TRƯỚC · I6 cộng `san_tra` | G1 thu_gia_lap: đơn sàn sạch (cột tiền 0, san_tra = total) → I6 0 dòng · G2 san_tra lệch 1đ → không lệch (±1) / 2đ → lệch · S1 thu_KENH1b: đơn sàn thật → I6, I21 0 dòng | thu_gia_lap · thu_KENH1b |
| SỬA TRƯỚC · I21 từng vế | G3 (a) cash 1 · G4 (a) san_tra ≠ total · G5 (a) có SĐT · G6 (b) total = tổng − giảm + 1 và − 1 → lệch (bằng → sạch ở G12) · G7 (c) dự kiến về + 1 và − 1 → lệch · G8 (d) đơn quầy san_tra 1 · G9 (d) `san_huy` trên đơn quầy · G10 (e) dòng ví gắn đơn sàn · G11 (e) dòng `pos_hoan_tien_mat` · G12 sạch nhiều đơn | thu_gia_lap |
| SỬA TRƯỚC · Đối soát chạy I21 trên dữ liệu thật (K26c của 1a) | S2 sửa tay `cash_amount` đơn sàn → `GET /reports/doi-soat` ĐỎ, dòng I21 có mã đơn, có ngày · S3 hoàn lại → XANH · C4 thu_DOISOAT1 dòng cấy I21 đúng nhóm / phạm vi | thu_KENH1b · thu_DOISOAT1 |
| SỬA TRƯỚC · chú thích 089 | grep: `089_ban_kenh.js` không còn chữ "CHƯA cộng" | bước 6 |
| SỬA TRƯỚC · ô giá "28.000" | Q1–Q10 của 1.2 (gọi thật `soDong` qua esbuild) + Q11 `thanDonKenh` giảm "10.000" → `giam_quan` 10000 · Q12 `ghiDuocKenh` giảm "1,5" → false | thu_KENH1b |
| SỬA TRƯỚC · tem / phiếu số nội bộ | P1 tem đơn sàn: `ma` "GF 482" + `soNoiBo` "GF0007" · P2 phiếu pha chế cùng · P3 tem + phiếu đơn quầy so nguyên đối tượng (không `soNoiBo`) · P4 vẽ `InPhieu.jsx` đơn sàn có "GF0007" | thu_KENH1b |
| SỬA TRƯỚC · đơn sàn luôn 2 tờ | T1 `danhSachTo(hd sàn, {invoice_so_to:'1'}, {inLai})` (dạng lời gọi InvoicePrint) → [khach, luu] · T2 `soTo: 1` truyền thẳng (trạm in) → vẫn 2 · T3 đơn quầy cài 1 tờ → 1 tờ (K5) · T4 vẽ `ManKetThuc` đơn sàn cài 1 tờ: có tab "Tờ lưu", không chip "1 tờ", nút "(2 tờ)" · T5 đơn quầy cài 1 tờ: có chip, không tab "Tờ lưu" | thu_KENH1b |
| SỬA TRƯỚC · nhãn "Sàn" mẫu in cũ | N1 vẽ `InvoicePreview` `payment_method 'san'` + `kenh` → "🛍 Sàn GrabFood", không "san" trần · N2 `cash` → "💵 Tiền mặt" (không đổi) | thu_KENH1b |
| SỬA TRƯỚC · K26d / K26e | đã có — 4 đột biến BẮT (0.6), chạy lại ở bước 6 | dot_bien KENH-1 |
| NT1 · bảng chỉ thêm, sửa = dòng mới | B1 chạy bước 090 hai lần không lỗi, không đổi dữ liệu · B26 quét `server/`: không câu `UPDATE pos_kenh_chuyen` / `DELETE FROM pos_kenh_chuyen` nào (đột biến thêm một câu → bắt) · B2 ghi GF·T1 80.000 rồi 83.765 → 2 dòng, báo cáo dùng 83.765 · B3 export-all có trang `pos_kenh_chuyen`; khôi phục file có trang đó → chặn (thu_SAOLUU2 xanh) | thu_KENH1b + npm test |
| NT2 · báo cáo kỳ × kênh, đủ cột | B4 tuần T1: GF {so_don 2, so_huy 1, tổng giá kênh 133.000, giảm 10.000, phí 33.250, thuế 5.985, về 83.765}, SF {so_don 1, so_huy 0, tổng giá kênh 30.000 (giá đã sửa), giảm 0, phí 6.900, thuế 1.350, về 21.750, sửa giá 1 dòng · chênh 10.000} — số tay từng ô · B5 đơn huỷ + đơn thử không vào tiền · B6 ngày: 07.12 chỉ đơn của 07.12 · B7 lọc `kenh_id` SF → chỉ SF · B8 biên 00:00:00 thứ Hai / 23:59:59 Chủ nhật · B8b khoảng 366 ngày → 200, 367 → 400 `BAO_CAO_SAI` · B8c `tu > den` → 400 · B8d ngày sai dạng / `nhom` lạ → 400 | thu_KENH1b |
| NT3 · POST /doi-soat, chống trùng, ngưỡng | B9 cùng `ma_gui` nối tiếp → 1 dòng, lần 2 `trung: true` · B10 cùng `ma_gui` SONG SONG → 1 dòng · B11 **hai người cùng bấm** (khác `ma_gui`, song song) → 2 dòng, báo cáo dùng dòng `id` lớn nhất · B12 lệch −1.000 / +1.000 → `do: false`; −1.001 / +1.001 → `do: true` · B13 thiếu `ma_gui` → 400 · B14 `tuan_tu` thứ Ba → 400 · B15 tuần tương lai → 400 · B16 `so_tien` −1 / 1,5 / "abc" / TRAN_KET+1 → 400 (mỗi ca một giá trị); `so_tien` 0 và đúng TRAN_KET → 200 · B16b `ghi_chu` 200 ký tự → 200, 201 → 400 · B17 khoá lạ → 400 · B18 kênh không có → 400 · B19 kênh ĐÃ TẮT → ghi được (K5) | thu_KENH1b |
| NT4 · Q10 tuần / tháng / ngày | B20 tuần: có `da_chuyen`, `lech` · B21 ngày: KHÔNG có hai trường đó · B22 tháng 12: `da_chuyen` = Σ tuần bắt đầu trong tháng 12 (không gồm tuần 30.11), gồm tuần 28.12 (đơn 02.01 tính vào dự kiến về của tuần) · B23 tháng có một tuần +2.000 một tuần −2.000 → `do: true` · B24 tuần chưa ghi → `chua_ghi`, không `lech` · B24b tuần KHÔNG đơn sàn mà có số chuyển 5.000 → vẫn có dòng kênh, về 0, lệch +5.000, đỏ | thu_KENH1b |
| NT5 · tab "Kênh bán" + dòng doanh thu sàn | U1 vẽ `Reports.jsx`: có nút "Kênh bán"; bấm → `BaoCaoKenh` · U2 tab ngày có thẻ "Sàn (trả sau)" = `san_revenue` 92.000 · U3 ngày không đơn sàn → không thẻ · U4 vẽ `BaoCaoKenh` tuần: ô "Sàn đã chuyển" + Lưu; dòng lệch đỏ có lớp đỏ; tháng không có ô | thu_KENH1b |
| NT6 · Đối soát ngày / tuần dòng tiền sàn | D1 `GET /reports/doi-soat?kieu=tuan` T1: `don_san` GF {về 83.765, đã chuyển 83.765, lệch 0} · D2 SF lệch −1.001 → dòng đỏ (theo Q2) · D3 kiểu ngày: không `da_chuyen` · D4 vẽ `DoiSoat.jsx` tuần: "sàn đã chuyển … · lệch …" / "chưa ghi số sàn chuyển" · D5 tuần KHÔNG đơn sàn mà có số chuyển → `san_tuan` vẫn có kênh đó, lệch = số chuyển · D6 `thu_DOISOATNHANH.js` xanh (không thêm bước) | thu_KENH1b |
| Ca thử · quyền | Q1 staff `GET /kenh/bao-cao` → 403 · Q2 staff `POST /kenh/doi-soat` → 403, 0 dòng · Q3 manager → 200 (K5) · Q4 không đăng nhập → 401 | thu_KENH1b |
| Kỹ thuật · getNow | B25 `pos_kenh_chuyen.luc` dạng `YYYY-MM-DDTHH:mm:ss` không hậu tố | thu_KENH1b |
| Kỹ thuật · không đổi `/api/kh`, đơn quầy | `thu_HOPDONG_KH.js` xanh; diff không chạm `server/routes/kh/`, `orders.js`; bài cũ `npm test` xanh | npm test |
| Kỹ thuật · `/soat-bao-mat` | bước 8b → `SOÁT BẢO MẬT: ĐẠT` | trang_thai.md |

## 5. Đột biến (`viec/KENH-1b/dot_bien.py`, khuôn `viec/KENH-1/dot_bien.py`: chạy từng tên, có đối chứng)
| Chỗ vá | VS- (vá sai) | BV- (bỏ vá) |
|---|---|---|
| I6 | `VS-I6-SAN-TRA-THAY-TONG` (cộng `total` thay `san_tra` → G2/G8 bắt) | `BV-I6-SAN-TRA` (G1, S1 bắt) |
| I21 | `VS-I21-BO-VE-TIEN` (G3) · `VS-I21-BO-SAN-TRA-BANG-TONG` (G4) · `VS-I21-BO-SDT` (G5) · `VS-I21-BO-VE-TONG` (G6) · `VS-I21-BO-VE-VE` (G7) · `VS-I21-QUAY-SAN-TRA` (G8) · `VS-I21-BO-SAN-HUY` (G9) · `VS-I21-BO-HOAN-VI` (G10) · `VS-I21-BO-HOAN-TM` (G11) · `VS-I21-LECH-1D` (cho ±1 → G6/G7 bắt) | `BV-I21` (S2 bắt) |
| KHOA I21 | `VS-KHOA-I21-TOAN-SO` (C4 bắt) | — |
| ô giá | `VS-SO-DONG-PHAY-LE` (phẩy = số lẻ → Q2 bắt) · `VS-SO-DONG-LOC-HET` (bỏ mọi ký tự không số → Q6 "1,5" bắt) | `BV-SO-DONG` (Q1 bắt) |
| tem số nội bộ | `VS-SO-NOI-BO-MOI-DON` (đơn quầy cũng có → P3 bắt) | `BV-SO-NOI-BO` (P1/P2 bắt) |
| 2 tờ | `VS-HAI-TO-CHI-KHI-KHONG-TRUYEN` (`soTo` truyền thẳng thắng → T2 bắt) · `VS-HAI-TO-MOI-DON` (T3 bắt) · `VS-MKT-TAB-LUU-THEO-SOTO` (tab theo `soTo` cũ → T4 bắt) | `BV-HAI-TO` (T1 bắt) · `BV-MKT-AN-CHIP` (T4 bắt) |
| nhãn Sàn | — | `BV-NHAN-SAN` (N1 bắt) |
| ngưỡng lệch | `VS-LECH-GE` (`>=` → B12 ±1.000 bắt) · `VS-LECH-KHONG-ABS` (bỏ trị tuyệt đối → B12 −1.001 bắt) | — |
| chỉ thêm | `VS-CHUYEN-UPDATE` (ghi lại bằng UPDATE → B26 + B2 bắt) | — |
| khoảng báo cáo | `VS-BAO-CAO-367` (`>` thành `>=`… → B8b bắt) | `BV-BAO-CAO-TRAN` (B8b 367 bắt) |
| dòng mới nhất | `VS-CHUYEN-DONG-DAU` (MIN(id) → B2 bắt) | — |
| chống trùng | `VS-MA-GUI-KHONG-BAT-BUOC` (B13) | `BV-MA-GUI` (B9/B10 bắt) |
| Q10 tháng | `VS-THANG-THEO-NGAY-CHUYEN` (tuần thuộc tháng theo Chủ nhật → B22 bắt) · `VS-THANG-LECH-TRIET-TIEU` (B23 bắt) | — |
| kỳ tuần | `VS-TUAN-BAT-DAU-CN` (B8 bắt) | — |
| huỷ / thử | `VS-HUY-VAO-TIEN` (B5) · `VS-THU-VAO-HUY` (B5) | — |
| quyền | `VS-BAO-CAO-KHONG-QUYEN` (Q1) | `BV-QUYEN-DOI-SOAT` (Q2) |
| tuần đã qua | `VS-TUAN-TU-KHONG-THU-HAI` (B14) | — |
| Đối soát tuần | `VS-DS-TUAN-KHONG-LECH` (D1) · `VS-DS-TUAN-CHI-KENH-CO-DON` (D5) | `BV-DS-TUAN-SAN` (D1/D4) |
| đơn thử | `VS-THU-THEO-CHUOI-CU` (vị từ khác `sqlKhongThu` → B5 bắt) | — |
| tab Kênh bán | — | `BV-TAB-KENH` (U1) · `BV-THE-SAN-DAILY` (U2) |
Tên chính thức chép vào `trang_thai.md` lúc làm (cổng A17, A18).

## 6. Đường song song phải canh (K4) — đã đọc trong lượt này
- Mọi đường in tờ bill: `danhSachTo` ← GioKenh / ManKetThuc / InvoicePrint / TramIn VeTrang (0.8) → sửa MỘT chỗ, ca T1–T3.
- Mọi ô gõ tiền ở đơn sàn: ô sửa giá (`GioKenh.jsx:41`), ô giảm quán (`loiGiam`, `thanDonKenh`, `ghiDuocKenh` — cùng `soDong`) → ca Q1–Q12.
- Mọi tờ in có ô số đơn sàn: bill (`HoaDonTo` — đã có số nội bộ), tem (`inPhieu.js:180`), phiếu pha chế (`:199`) → ca P1–P3.
- Mọi chỗ cộng tiền đơn sàn: I6, I21, Đối soát `tongHop.don_san`, báo cáo kênh, `/daily san_revenue` → I6/I21 cùng định nghĩa `san_tra = total`.
- Mọi bài đếm bất biến / bước: `thu_gia_lap.js` (3 chỗ "19"), `thu_DOISOAT1.js` A1 / C3 / C4 / H2, `thu_DOISOATNHANH.js:98-102` (bước — không đổi vì câu sổ chuyển nằm trong bước `sao_ke`) (0.3).
- Mọi đường tiền của đơn sàn đã chặn sẵn (không sửa, đã đọc): hoàn `refunds.js:123`, đổi cách trả `don-mo-rong.js:139`, đền `damages.js:212`. `/reports/sales` `total_san`
  (`reports.js:156`) không màn nào gọi → không vẽ.
- Mọi chỗ đọc "dòng mới nhất" của sổ chuyển: báo cáo (`chuyenTrongKhoang`) và Đối soát tuần → cùng một hàm `duLieu`.

## 7. Luồng hợp lệ phải KHÔNG bị chặn (K5)
1. Đơn quầy mọi kiểu: I6 vẫn xanh (san_tra 0 / NULL — `COALESCE`), I21 không xét đơn quầy (trừ vế (d)) — bài cũ `npm test` + G12.
2. Đơn quầy cài đặt 1 tờ → vẫn 1 tờ (T3, T5).
3. Ô giá gõ "28" → 28; gõ trống → bỏ sửa (Q3, Q5).
4. Ghi số chuyển cho kênh đã tắt (B19); manager ghi được (Q3 quyền).
5. Ghi lại cùng tuần (sửa số) → được, thêm dòng (B2).
6. Tuần không có đơn sàn mà sàn vẫn chuyển tiền (đơn tuần trước về muộn) → ghi được, lệch = số chuyển (ca B24b).
7. Đối soát tuần không có kênh / không đơn sàn → XANH như cũ (bài `thu_DOISOAT1.js` xanh).
8. Đơn sàn huỷ "Sàn huỷ" hợp lệ (không hoàn) → I21 xanh (G12 có đơn huỷ).

## 8. Thử tay cho chủ quán (sau khi gộp)
1. Báo cáo › **Kênh bán** › Tuần: thấy dòng GrabFood tuần này, gõ số sàn chuyển vào ô "Sàn đã chuyển" → Lưu → cột lệch đổi (đỏ nếu lệch quá 1.000đ).
2. Báo cáo › Đối soát › Tuần: thẻ "Đơn sàn" có "sàn đã chuyển … · lệch …".
3. Cài đặt › In: đặt 1 tờ → bán một đơn GrabFood → xem trước và tờ in ra đều 2 tờ (bill túi + bill nội bộ); tem có số nhỏ GF0007 dưới mã sàn.

## 9. Câu hỏi — kèm đề xuất (bạn chỉ cần "đồng ý cả" hoặc sửa câu nào)
- **Q1 (cần trước khi làm — Phạm vi).** Phiếu bảo sửa các file dưới đây nhưng `## Phạm vi` chưa có (người gác chặn, cổng báo A6 / ngoài Phạm vi). **Đề xuất:** chat
  thêm vào `## Phạm vi` của phiếu (file luật phải ghi ĐÚNG TÊN) — 9 file:
  ```
  - cong_cu/gia_lap/bat_bien.js
  - cong_cu/thu_gia_lap.js
  - client/src/pages/BanHang/kenh.js
  - client/src/pages/BanHang/ManKetThuc.jsx
  - client/src/utils/hoaDon.js
  - client/src/utils/inPhieu.js
  - ban_mau_pos/ban_mau_pos.html
  - ban_mau_pos/thu/thu_kenh.js
  - ban_mau_pos/DAC_TA.md
  ```
  Ba file bản mẫu: CLAUDE.md §9 bắt sửa bản mẫu TRƯỚC (ô giá nhận dấu ngàn, tem có số nội bộ — đúng Q6 bạn đã duyệt); số phép `chay_thu.sh` chỉ tăng. Không muốn
  đụng bản mẫu thì nói "bỏ bản mẫu" — máy sửa mã thật và ghi Phát hiện "bản mẫu lệch" (không khuyên). Mục `pages/DoiSoat/**` trong Phạm vi không có thư mục thật —
  màn Đối soát ở `components/` (đã có trong Phạm vi), không cần sửa.
- **Q2** Đối soát **tuần**: sàn chuyển lệch quá 1.000đ có làm kết quả tuần thành **ĐỎ** (thêm một dòng đỏ như két lệch) không? **Đề xuất: có** — cùng cách két lệch;
  tuần chưa ghi số thì không báo đỏ (sàn thường chuyển trễ vài ngày).
- **Q3** Chế độ **tháng**: lệch = cộng lệch các tuần BẮT ĐẦU trong tháng đã ghi số; dòng tháng tô đỏ nếu **có ít nhất một tuần đỏ** (để +2.000 và −2.000 không thành
  xanh). **Đề xuất: đồng ý.**
- **Q4** Ô giá / giảm quán nhận "28.000", "28,000", "1.500.000"; gõ "1,5" hay "28.00" thì báo "Giá phải là số đồng nguyên" (không đoán). Không có hàm đọc tiền
  sẵn nào làm đúng việc này (0.7) nên máy viết một mẫu 3 dòng trong `kenh.js`. **Đề xuất: đồng ý.**
- **Q5** Mục "K26d / K26e chỉ dò chuỗi" của phiếu đã xong ở KENH-1a vòng sửa 2 (4/4 đột biến bị bắt trong lượt này) → máy **không làm thêm**. **Đề xuất: đồng ý.**
- **Q6** Đơn huỷ khác lý do "Sàn huỷ" (vd quán huỷ vì nhập nhầm) cũng đếm vào cột "đơn huỷ" của báo cáo kênh (không vào tiền); đơn thử không đếm ở đâu.
  **Đề xuất: đồng ý.**

- **Q7** I21 thêm hai vế ngoài câu chữ phiếu: (d) lý do "Sàn huỷ" chỉ trên đơn sàn, (e) đơn sàn không có dòng hoàn (ví / tiền mặt) — để sổ tự bắt nếu ai đó hoàn tiền đơn sàn.
  **Đề xuất: giữ** (mỗi vế một dòng SQL + một ca + một đột biến).

## 10. Ngân sách (ước lượng, dòng thêm / sửa — phiếu: Vừa ~550)
| Phần | Dòng |
|---|---|
| SỬA TRƯỚC: bat_bien ~30 · doiSoat 2 · 089 2 · kenh.js 3 · inPhieu 4 + InPhieu.jsx 4 · hoaDon 2 + ManKetThuc 4 · InvoicePreview 1 · bản mẫu ~15 | ~70 |
| Máy chủ: 090 ~20 · tinh ~60 · duLieu ~40 · duong ~50 · doiSoat tuần ~12 · backup 2 | ~185 |
| Quầy: BaoCaoKenh ~150 · Reports ~15 · doiSoatSan / DoiSoat ~10 · api 2 | ~180 |
| Bài thử: thu_KENH1b ~230 · thu_gia_lap ~25 · thu_DOISOAT1 ~5 · thu_kenh (bản mẫu) ~15 · kiem_tra (đăng ký bài) 1 · dot_bien ~80 | ~355 |
| **Cộng** | **~790** (code chạy thật ~435; phần vượt là bài thử của 5 mục SỬA TRƯỚC — phiếu thêm sau khi ước "Vừa") |
`client/dist/` build lại (không đếm).

## 11. Rủi ro
- **Q1 chưa có** → máy chỉ làm được phần trong Phạm vi (máy chủ báo cáo + đối soát, tab, nhãn Sàn); I6 vẫn đỏ với đơn sàn đầu tiên. Không nên bật kênh trước khi I6/I21 gộp.
- Chưa có sao kê sàn thật — cách sàn tính phí / chuyển theo tuần có thể khác (vd chuyển 2 lần một tuần). Bảng chỉ-thêm theo tuần vẫn ghi được tổng tuần; khác nhiều thì đổi ở việc sau.
- Đơn sàn huỷ SAU khi sàn đã chuyển tiền tuần đó: dự kiến về giảm → lệch dương lộ ra ở tuần đó (đúng ý — đối soát bắt). Không tự sửa số chuyển.
- **Bản in dự phòng 1 tờ**: GET /hoa-don lỗi → `InvoicePrint.jsx:568` in bố cục cũ `InvoicePreview` MỘT tờ (đơn sàn cũng vậy, mất bill nội bộ lần đó). Không sửa
  (đường hỏng hiếm, có từ trước; lệnh in lại từ 📦 Đơn ra đủ 2 tờ khi cửa hoá đơn lành) — ghi để chủ quán biết.
- Bài thử vẽ màn (`veMan`) phụ thuộc esbuild + react-dom/server như thu_KENH1a — đã chạy được trên máy mây (đối chứng 97 · 0 trong lượt này).

## 12. Soát kế hoạch (agent phụ chỉ đọc, 17.12) — đã sửa vào các mục trên
- Phạm vi: Q1 đủ hai file luật + ba file bản mẫu; bỏ `GioKenh.jsx` khỏi Q1 (sửa không cần — `{ soTo: 2 }` vô hại) → 9 file.
- Ngắn hơn: I21 vế (d)(e) ngoài câu chữ phiếu → ghi rõ, hỏi Q7 (đề xuất giữ).
- Thiếu ca: ManKetThuc tab "Tờ lưu" (T4/T5) + một biến `soToDung`; dạng lời gọi InvoicePrint (T1); I21 (b)(c) chốt so BẰNG, ca +1 / −1; đột biến cho G4, G5, G8;
  ca biên 366/367 ngày, `tu > den`, ngày sai dạng, `ghi_chu` 200/201, `so_tien` 0 / TRAN_KET, lệch +1.000; ca "chỉ thêm" B26.
- Đường song song sót: `thu_DOISOATNHANH.js:98-102` (bước tuần) → câu sổ chuyển nằm trong bước `sao_ke`; Đối soát tuần phải hiện kênh có số chuyển mà không đơn
  (`kq.san_tuan` = hợp, ca D5); đơn thử dùng `sqlKhongThu`; bản in dự phòng 1 tờ → Rủi ro.
