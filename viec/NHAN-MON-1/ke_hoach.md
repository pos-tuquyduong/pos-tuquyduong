# NHAN-MON-1 — kế hoạch

Việc THƯỜNG (không tiền) → chạy thẳng. Khuôn chép: NHU-CAU-1 (bảng `pos_nhu_cau`, `server/utils/nhuCau.js`, `CaiDat/NhuCau.jsx`, ô tích FormThongTinMon).

## Lưu danh sách nhãn: bảng hay khoá pos_settings?
- **A (chọn) — bảng `pos_nhan_mon`** (bước 077) + cột `pos_products.nhan` (JSON mảng id số). Xoá nhãn = gỡ id khỏi mọi món trong cùng giao dịch
  (chép `nhuCau.xoa`); id số không đổi khi đổi tên → món giữ tích. ~25 dòng bước nâng cấp.
- B — một khoá pos_settings JSON: không có id ổn định, xoá / đổi tên phải tự dò; khôi phục sao lưu Excel đọc theo bảng. Ít hơn ~10 dòng nhưng
  phải tự viết cấp id + đồng bộ → rủi ro hơn. Bỏ.

## Từng phần (A/B, dòng ước lượng, rủi ro)

### 1. Bước nâng cấp `server/nang_cap/077_nhan_mon.js` (~25 dòng) — nghiệm thu A
CREATE TABLE IF NOT EXISTS `pos_nhan_mon (id, ten, mau, thu_tu, hien, ma_he_thong UNIQUE, tao_luc, sua_luc)`; gieo 4 dòng CHỈ KHI bảng rỗng
(Mới `vang` `moi` · Hot `do` · Bán chạy `kem` · Đặc biệt `do`); `themCot('pos_products', 'nhan TEXT')` (tự sao lưu) khi có pos_products.
B (gieo bằng ON CONFLICT ma_he_thong) — 3 nhãn không mã hệ thống không có khoá để chặn trùng → bỏ.

### 2. `server/utils/nhanMon.js` (~110 dòng) — nghiệm thu B (máy chủ), C (máy chủ), D
- `TOI_DA_NHAN_MON = 2` (MỘT chỗ; màn đọc `toi_da` từ GET), `TEN_TOI_DA = 20`, `MA_MOI = 'moi'`,
  `MAU_NHAN` (mã → tên, nền, chữ; đỏ / vàng / kem / vàng đất / lục / lam — không đen; lấy từ biến màu `client/src/index.css`).
- `docCaiDat` (danh sách + số món gắn + bảng màu + toi_da) · `luuDs` (cả danh sách, khuôn `nhuCau.luuDs`) · `xoa` (gỡ khỏi món, khuôn `nhuCau.xoa`)
  · `chuanNhan(v, idCo)` cho PUT /thong-tin → `QUA_NHIEU_NHAN` / `NHAN_SAI` · `chonNhan` (thuần — HÀM D) · `choMenu(csdl)` (đọc một lần, trả hàm theo món).
- Nhật ký: dùng lại `moNhatKy` của nhuCau.js (thêm tham số lý do, mặc định giữ nguyên — LUAT §6 K6 "tham số mặc định").
- "Mới" tự động: dùng lại `laMoi` — tách `hamLaMoi(csdl)` ra khỏi `nhuCau.choApp` (choApp gọi lại nó, hành vi `moi` cũ không đổi).
- B (nhét vào nhuCau.js) — file đã 180 dòng, hai việc khác nhau → bỏ.

### 3. `server/utils/thongTinMon.js` (~4 dòng): `docId` (mảng id số dương) + `docThongTin` thêm `nhan[]` (id) — form Kho đọc tích.
### 4. `server/routes/products.js` (~15 dòng): GET/PUT `/nhan-mon`, DELETE `/nhan-mon/:id` (đọc: đăng nhập; ghi: `CHI_CHU` như nhu cầu);
   PUT `/thong-tin` thêm nhánh `nhan` (chỉ khi khoá có mặt — K5) kiểm TRƯỚC câu ghi → sai thì không ghi gì; `layMenuQuay` thêm `nhan_hien` (hàm D).
### 5. `server/routes/kh/index.js` (~2 dòng): `monKhach` thêm `nhan: [{ ten, mau, mau_chu }]` từ `nhan_hien` (danh sách trắng, không id). `moi` giữ.
### 6. Client (~150 dòng)
- `utils/api.js` `nhanMonApi { doc, luu, xoa }`.
- `pages/CaiDat/NhanMon.jsx` mới (chép phần danh sách NhuCau.jsx, không ảnh / không bảng tick): ↑ ↓ · chip xem trước · tên (≤ 20) · chọn màu · số món ·
  Ẩn/Hiện · Xoá (hỏi, nói số món, gợi ý Ẩn) · Thêm · Lưu danh sách. Tiêu đề "Nhãn món (hiện ở màn Bán hàng, App và web)".
- `pages/CaiDat/AppKhachHang.jsx`: `<NhanMon />` trước `<NhuCau />`.
- `components/ThongTinMon.jsx` FormThongTinMon: hàng "Nhãn món" sau Nhu cầu; tích thứ 3 → không thêm + dòng "Tối đa 2 nhãn"; lưu chung nút Lưu; chưa tải
  được danh sách nhãn → KHÔNG gửi `nhan` (giữ tích cũ, khuôn nhu_cau).
- `pages/BanHang/ChipNhan.jsx` mới (~10 dòng) + `BanHangMoi.jsx` vẽ `<ChipNhan ds={s.nhan_hien} />` dưới tên, BÊN TRONG nút món (chạm chip = chạm món);
  `banHang.css` hàng chip `flex-wrap` (tên dài → chip xuống dòng, không đè giá). Màn chọn món duy nhất đang dùng: grep `bh-mon-ten` chỉ có BanHangMoi.jsx
  (KhungChonMon.jsx là khung topping, không vẽ món).
- B (chip vẽ thẳng trong BanHangMoi) — không dựng được bài thử khoá nhánh vẽ (BanHangMoi 1000+ dòng) → tách ChipNhan để thử.
### 7. Bản mẫu `ban_mau_pos/` (~20 dòng): `SP` thêm `nhan` cho 2 món giả, vẽ chip dưới `.tn`; DAC_TA §4 một đoạn; `thu/thu_nhan.js` mới ≥ 3 phép.
### 8. Hợp đồng `HOP_DONG_API_KH.md`: PHIEN_BAN 48 (tạm), dòng `/menu`, khối máy đọc (`data[].nhan[].ten|mau|mau_chu`), Ghi chú v48, nhật ký v48.
   `mau` / `mau_chu` = mã màu hex `#rrggbb` (App vẽ thẳng, không cần bảng tra) — thêm `mau_chu` để chữ đọc được trên nền kem.

Tổng ước lượng: ~230 dòng code (ngân sách ~220) + bài thử ~300.

## Ca thử (ánh xạ nghiệm thu) — bài mới `cong_cu/thu_NHANMON1.js` (khuôn thu_NHUCAU1.js: database.js thật, kho tạm, route thật)
| Nghiệm thu | Ca |
|---|---|
| A | A1 bảng + 4 nhãn đúng tên / thứ tự / màu / `moi` / hien · A2 cột `pos_products.nhan`, món cũ NULL · A3 chạy bước 077 hai lần trên kho mới → vân tay (schema + dòng) bằng nhau · A4 màu gieo ∈ {do, vang, kem} |
| B | B1 GET danh sách + màu + toi_da · B2 thêm / đổi tên / màu / thứ tự / ẩn → 200 đúng CSDL · B3 tên 21 ký tự, rỗng, màu lạ, thiếu id → 400, không ghi · B4 nhân viên + quản lý → 403 (PUT, DELETE) · B5 xoá → gỡ khỏi món, trả so_mon · B6 màn NhanMon.jsx: tiêu đề, hỏi xoá nói số món + nút Ẩn thay vì xoá, Lưu gửi đúng thân |
| C | C1 lưu 0 / 1 / 2 nhãn → 200 · C2 3 nhãn → 400 QUA_NHIEU_NHAN, mô tả cùng lượt KHÔNG ghi · C3 id lạ / đã xoá → 400 NHAN_SAI, không ghi · C4 nhân viên không `sua_mon_gia` → 403 · C5 form: tích thứ 3 không thêm + dòng "Tối đa 2 nhãn", Lưu gửi `nhan` |
| D | D1 món mới chưa tích → [Mới] · D2 món mới tích Hot + Bán chạy → đúng [Hot, Bán chạy] · D3 món cũ tích Mới → có Mới · D4 nhãn ẩn không ra · D5 Mới ẩn → không tự thêm · D6 so_ngay_mon_moi = 0 → không tự thêm · D7 thứ tự theo danh sách, không theo thứ tự tích · D8 món mới tích 1 nhãn → [Mới, nhãn] (Mới tự thêm khi chưa đủ 2) |
| E | E1 ChipNhan vẽ đúng chữ + màu, rỗng → không vẽ · E2 BanHangMoi đặt ChipNhan TRONG nút `bh-mon` · E3 bản mẫu (thu_nhan.js) |
| F | F1 `/api/kh/menu` món có nhãn → `nhan [{ten, mau, mau_chu}]`, khoá đúng 3 · F2 món không nhãn → `[]` · F3 `moi` cũ không đổi (đối chứng) · F4 hợp đồng (thu_HOPDONG_KH) |
| K5 | K1 PUT /thong-tin KHÔNG gửi `nhan` → 200, nhãn giữ · K2 món cũ NULL đọc ra [] không lỗi · K3 xoá nhãn mà món có id lạ sót → không lỗi |

Bài cũ khoá đúng danh sách trường món `/menu` (LUAT §6.7 — thêm `nhan`, so BẰNG): thu_ANHMON1, thu_KH1, thu_KHAPI2, thu_KHSP1, thu_THONGTINMON1.

## Đường song song cần canh (K4)
- Mọi chỗ ghi `pos_products.nhan`: chỉ PUT /thong-tin + xoá nhãn. Đường tạo món (`mon.taoMon`), PUT /:id, /price, /batch/prices không đụng cột → giữ.
- Mọi chỗ đọc món cho khách: `menuKhach` (món thường + topping bán riêng — topping bán riêng dùng `tp()`? → kiểm khi sửa: món nhóm topping đi qua `monKhach` hay `tp`).
- Sao lưu / khôi phục Excel: bảng mới `pos_nhan_mon` theo danh sách bảng tự động hay tay? → grep `pos_nhu_cau` trong backup.js (ngoài Phạm vi — chỉ ghi Phát hiện).

## Luồng hợp lệ KHÔNG bị chặn (K5)
Lưu thông tin món không gửi `nhan` (App cũ, màn cũ) · món NULL · nhãn ẩn vẫn tích / lưu được (giữ tích) · lưu 2 nhãn trong đó 1 ẩn · menu khi bảng nhãn hỏng → vẫn trả (nhan []).

## Đột biến (dot_bien.py)
VS-BO-CHAN-2 (bỏ chặn > 2) · BV-LOC-AN (bỏ lọc nhãn ẩn) · VS-MOI-BO-DIEU-KIEN (Mới tự động bỏ "chưa đủ 2") · BV-NHAN-KHACH (bỏ `nhan` khỏi monKhach)
· BV-NHAN-SAI (bỏ kiểm id) · VS-GHI-TRUOC-KIEM · BV-GO-KHI-XOA · BV-CHI-CHU · BV-MOI-AN (Mới tự thêm dù ẩn) · BV-CHIP (ChipNhan trả null).

## Sau soát kế hoạch (agent phụ, 10.12)
- **Chặn:** bảng mới phải vào `BACKUP_TABLES` (`thu_SAOLUU2.js` D2c) — `backup.js` ngoài Phạm vi → `## Câu hỏi` Q1 của `trang_thai.md`, DỪNG.
- Rút ngắn nhận: kiểm `nhan` ngay trong `chuanThongTin(b, maNhuCau, idNhan)` (đã theo luật "có khoá mới ghi" → K5 tự đạt), `TOI_DA_NHAN_MON` đặt ở
  `thongTinMon.js` (thuần) — không nhánh riêng trong route. Giữ `mau_chu` (nền kem cần chữ tối — App không phải tự tra bảng màu); ghi hợp đồng.
- Ca thêm khi làm tiếp: A "bản _sao_luu_077_pos_products có trước ALTER" · D "nhãn Mới bị XOÁ → không tự thêm" · G/H ghi ở báo cáo (H là thao tác tay).
- Đã soát: topping bán riêng đi qua `monKhach` → tự có `nhan`; PUT /thong-tin nhánh INSERT tạo món mới created_at = lúc lưu → tự có "Mới" (đúng nghĩa).

## Việc thêm — `ma` cố định cho nhãn (phiếu "Chat bổ sung" 11.12 14:20)

Phương án A (chọn, ~10 dòng code): dùng LẠI cột `ma_he_thong` có sẵn làm `ma`.
- `077_nhan_mon.js`: GIEO gán mã cho cả 4 (`moi`, `hot`, `ban_chay`, `dac_biet`); thêm câu UPDATE an toàn cho kho đã chạy bản cũ — với mỗi mã chưa có ở
  dòng nào, gán vào dòng có `ten` gieo sẵn, `ma_he_thong IS NULL`, id nhỏ nhất (một dòng — không phạm UNIQUE khi trùng tên). Chạy lại không đổi gì.
- `nhanMon.chonNhan`: trả thêm `ma` (= `ma_he_thong`, nhãn tự thêm → `null`). `luuDs` không đọc / ghi `ma_he_thong` (đã vậy) → màn Cài đặt không sửa được mã.
- `kh/index.js` monKhach: `nhan[] { ma, ten, mau, mau_chu }` (giữ `mau_chu`: hợp đồng v48 đã ghi, không bỏ trường). Mọi món đã có `nhan` (`|| []`).
- Hợp đồng: giữ v48 (cùng PR, chưa gộp — số tạm), sửa dòng bảng + Ghi chú v48 + nhật ký v48; `thu_HOPDONG_KH` ca v48 đòi `ma` + 4 mã.
Phương án B: cột mới `ma` riêng — thêm cột, thêm sao lưu, hai cột cùng nghĩa với "moi" → loại.

Ca thử (thu_NHANMON1): A1b 4 mã gieo đúng thứ tự · A6 kho chạy bản cũ (chỉ "Mới" có mã, "Hot" đổi tên, hai dòng trùng tên "Bán chạy") → bước gán
`hot`? KHÔNG (đổi tên → giữ null), `ban_chay` cho dòng id nhỏ, `dac_biet` đúng; chạy lại vân tay giữ nguyên · F1 4 khoá đúng `ma` · F4 đổi tên "Hot" → "Đang hot"
vẫn `ma: "hot"` · F5 nhãn tự thêm → `ma: null` · F6 MỌI món trong /menu có `nhan` là mảng · B7 PUT danh sách gửi kèm `ma_he_thong` lạ → mã không đổi.
K5: món không nhãn `[]`, App cũ đọc `ten / mau / mau_chu` như trước (F1 khoá đủ 4 khoá). Đường song song: quầy `nhan_hien` cùng hàm (có thêm `ma`, màn
quầy không đọc) — grep `nhan_hien` trong client.
Đột biến: BV-MA-GIEO · BV-MA-KHACH · VS-MA-THEO-TEN · BV-MA-CAP-NHAT · VS-MA-CAP-NHAT-TRUNG · VS-SUA-MA.

### Đổi phương án trong lúc làm (11.12, ghi theo soát việc thêm)
- Câu gán mã cho bảng có sẵn: ban đầu theo `ten` gieo (id nhỏ nhất) → ĐỔI sang theo LƯỢT GIEO (id dòng `moi` + vị trí) theo soát kế hoạch: theo tên thì nhãn
  gieo đổi tên mất mã và nhãn tự thêm trùng tên nhận nhầm mã. A6 nay đòi "Hot 🔥" → `hot`; thêm A6c (không còn dòng `moi` → không gán).
- Bộ chạy bỏ qua bước đã ghi sổ cùng số + tên (`chay.js` `daGhi`) → câu gán mã chỉ có tác dụng khi bước chạy dưới số CHƯA ghi sổ (gộp thành 078 trên kho đã
  ghi `077_nhan_mon`, sau khi gỡ dòng sổ cũ theo lời báo "đánh số lại"). Hỏi chat Q5.
- Ca thật: F7 (không phải "B7"); thêm A6d (mã đã ở dòng khác → không gán trùng UNIQUE) để `VS-MA-CAP-NHAT-TRUNG` có ca bắt; thêm đột biến
  `VS-MA-THEO-TEN-DOC`, `BV-MA-CHON`. Tổng 45 đột biến sau vòng sửa 1.
- Vòng sửa 2 (soát 2): A6 đổi thứ tự Hot / Bán chạy + so mã theo id (bắt gán theo thứ tự); F5 khoá khoá `ma` có mặt = null; +3 đột biến
  (`VS-MA-THEO-THU-TU`, `VS-MA-VANG-CHON`, `VS-MA-VANG-KHACH`) → 48.
- Vòng sửa 4 (soát 3, chat soát thay — LUAT §6.5): A6d thêm dòng gieo đã có mã → không ghi đè; A6e dòng gieo "Hot" đã xoá → không đếm hạng; A6c còn 3 dòng;
  +2 đột biến (`BV-MA-CHI-O-TRONG`, `VS-MA-DEM-HANG`) → 50; hợp đồng "Ẩn hoặc Xoá" nhãn gieo → mã vắng. Bài 101 ca.
