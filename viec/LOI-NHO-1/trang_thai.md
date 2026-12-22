# LOI-NHO-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (21.12.2026)
- Nhánh: `viec/LOI-NHO-1`; cây sạch; `git fetch origin viec/LOI-NHO-1` → HEAD `3c117de` = FETCH_HEAD `3c117de` → tiếp, không kéo.
- `git log --oneline -3`:
```
3c117de PHIEU: LOI-NHO-1 — sửa 5 lỗi giao diện từ thử bản sao 21.12
27be2c0 Merge pull request #256 from pos-tuquyduong/viec/DIEM-HESO-3
f9160ca GOP-DIEM-HESO-3: ghép main e4e55458 (#255 DOISOAT-XULY-1)
```

## Bước 3 — kế hoạch
Việc THƯỜNG (phiếu) → không chờ duyệt. `ke_hoach.md` viết 21.12; agent phụ chỉ đọc soát theo 4 câu (kết quả ở mục dưới).

## Ảnh hưởng (ràng buộc chủ quán 21.12 — rà TRƯỚC khi sửa)
| Lỗi | Thứ sắp đổi | Ai dùng chung (grep trong lượt này) |
|---|---|---|
| A | `MaGhep.jsx` thành phần `MaGhep` (thêm nhịp chờ ghép) | chỉ `BanHangMoi.jsx:668` vẽ; `moKhi` từ `Layout.jsx:212` (menu Thêm › Màn khách). Hook `useQuayManKhach` (giỏ, thu, voucher, PIN — MANKHACH-2b/2c) KHÔNG đổi. Máy chủ `POST /man-khach/quay/mo` không đổi (giữ mã còn hạn) |
| B | chữ `hoaDon.js` CHU_MAC_DINH.giam_flash · NHOM_CHU · MAU_XEM_TRUOC; `docChu`; `InvoicePreview.jsx:375`; `BanHangMoi.jsx:634` | `docChu` ← dungHoaDon (tờ in, Xem trước, trạm in qua quầy), InvoiceSettings.jsx (ô sửa chữ), chuKhach. `CHU_MAC_DINH` ← InvoiceSettings (Reset). Khoá `invoice_chu_giam_flash` giữ nguyên tên. **Bổ sung soát vòng 1:** `server/utils/dongHoaDon.js` `import()` THẲNG file này dựng `hoa_don[]` cho App KH (GET /don/:ma) → bill App cũng đổi "Giảm Flash sale" → "Giảm Giờ vàng" (hợp đồng cho chữ theo Cài đặt — HOP_DONG_API_KH.md:840–841; không đổi trường). Ca B8 khoá |
| C | 10 lời gọi `toLocaleString()` → `dinhDangTien` | Orders, Refunds, Customers, DiscountCodes, Reports, Settings, ViKhach, api.js (cauDaGhi ← TangKhach, ViKhach, Orders, HopHoan). `dinhDangTien` đã dùng ở hoaDon (tờ in) — không đổi hàm. **Bổ sung soát vòng 1:** 13 lời gọi máy chủ không truyền ngôn ngữ (orders.js ×6, damages.js ×3, wallets.js, refunds.js, discount-codes.js ×2) → `toLocaleString('vi-VN')` (quy ước sẵn của máy chủ). Câu đơn App: App chỉ nhận câu rút gọn `lyDoNgan` (donApp.js) — khớp theo cụm chữ, không theo số; HOP_DONG không trích câu nào trong 13 câu. **Soát vòng 2 — số điểm:** `dinhDangSo` (hoaDon.js; `dinhDangTien` gọi lại nó) ← DoiQua, DoiSoat, doiSoatDot, DonThu, Customers (ô Điểm + khách đã xoá), TangKhach, Kho/chung (dòng tính điểm), bill `soDiem` (dòng điểm + ô mã — cả `hoa_don[]` App qua dongHoaDon). Ô nhập không đổi |
| D | `reports.js` GET /daily top_products thêm cột `unit`; `Reports.jsx` 269 · 414 · 445 | chỉ màn Báo cáo đọc `top_products` (grep client/src). Thêm trường, không đổi trường cũ |
| E | ~~`TangKhach.jsx` đọc `GET /settings/tang_tay_diem_toi_da`~~ → **soát vòng 1:** `GET /rewards/mau` (cửa hộp Tặng vốn gọi) trả thêm `tran_diem` = `tranTang` (viec/tangTay.js — CÙNG hàm cổng chặn VUOT_TRAN, gồm mặc định 100) | `GET /rewards/mau` ← TangKhach, Cài đặt › Mẫu voucher (MauVoucher.jsx), Giới thiệu (GioiThieu.jsx) — chỉ THÊM trường cấp trên, `data` giữ nguyên. Không mở khoá Cài đặt nào cho nhân viên. Máy chủ VẪN chặn |
| B (Câu 1, 22.12) | chữ 3 câu: `orders.js` ~871 (không mã), ~1638 `VOUCHER_PHAN_TRAM_FLASH`, `nhanDiem.js` ~31 `DON_FLASH_KHONG_DIEM`; `HOP_DONG_API_KH.md` câu chép + `PHIEN_BAN` 66 (dòng đầu + `"phien_ban"`) + nhật ký v66 | ~871 ← POST /orders (quầy) + đường tạo đơn chung của App (`donApp.js` `LY_DO_NGAN` phân loại theo chữ "voucher" → giữ chữ, ca B12). **Soát vòng 2:** App báo giá / `POST /don` nhận NGUYÊN câu ~871 ở `ma_giam_loi.error` (`MA_KHONG_AP_DUNG`, `donApp.js` `baoGia`) — ca THẬT `thu_VOUCHER2.js` H3-GV. ~1638 ← `xetMotVoucher` → báo giá quầy, chip voucher (`ChipVoucher.jsx`), màn khách (`manKhach.js`), App (`voucher_loi[].error`, `vouchers_xet[].ly_do`). nhanDiem ← `/nhan-diem`, `/nhap-ma-bill`, bill (`hoaDon.js` máy chủ). Mã lỗi KHÔNG đổi → nơi so `code` chạy nguyên; client không so chữ. Bài khoá `PHIEN_BAN: 65`: 4 (phiếu kể 3); `thu_HOPDONG_KH.js` v61b so câu nhanDiem ↔ Ghi chú v61 |

## Soát kế hoạch (agent phụ chỉ đọc, 4 câu) — đã xử lý
- Phạm vi / Cấm: không vượt. Cách ngắn hơn: không đáng kể (B một bảng 1 khoá — giữ bảng để thêm khoá sau khỏi viết lại).
- Ca thiếu → đã thêm: E5 (Gửi duyệt khoá), E6 (voucher không xét trần), E7 (trần mới khi mở lại hộp), B7 (câu lỗi quầy). Phần không kiểm được bằng máy → CHƯA KIỂM (báo cáo).
- **Sửa quyết định B theo soát (đã kiểm lại trong lượt này):** `orders.js:1127` KHÔNG tới App — chế độ `chiTinh` (báo giá App, donApp.js:260) trả ở orders.js:1084,
  trước phép đối chiếu tiền; chốt phiên App hỏng thì App chỉ thấy câu rút gọn `lyDoNgan` (donApp.js:100–105, khớp cụm "không khớp tổng" — cụm này GIỮ nguyên).
  → đổi câu 1127 sang "Giờ vàng". Ba câu còn lại (orders.js 871, 1638 · nhanDiem.js 31) tới App → `## Câu hỏi` (mục ở cuối file — vòng 0 quên ghi, soát vòng 1 bắt).
- Đường song song soát thêm: điểm khách `Customers.jsx:386` `{kh.points || 0}` không có dấu chấm hàng nghìn (không phải lỗi ngôn ngữ máy) → Phát hiện;
  `utils/hoanTien.js:9` `tien` là hàm định dạng tiền thứ hai trùng `dinhDangTien` → Phát hiện.

## Bước 4–5 — bài thử, sửa code
- Bài mới `cong_cu/thu_LOINHO1.js` (31 ca). Gốc 3c117de: 13 đạt · 18 hỏng (`bang_chung_do.txt`); 13 ca xanh trên gốc là ca K5 / hồi quy.
- Khung thử đỏ oan lần đầu (K2): module giữ R của lần dựng đầu; đơn thử thiếu `payment_method`; quét chữ dính nhiều dòng — sửa khung, không đổi ý ca.
- Người gác: chạy bài có khoá ký giả của bài thử → phải commit trước khi chạy (B-BIMAT-CHU, cả lệnh ghi file nhắc tên biến đó); `for` (B-CHUONGTRINH);
  `git worktree` (GIT-LENH) → dùng `git archive` ra nháp; `node` sau `&&` có `|| ;` (B-PHANTICH).
- Bản lưu trước khi vá: nháp `truoc_LOI-NHO-1/` (git archive 3c117de) — không trong kho.
- Sửa: A `MaGhep.jsx` (nhịp chờ ghép 4 s) · B `hoaDon.js` (3 chữ + `CHU_MAC_DINH_CU`), `InvoicePreview.jsx`, `BanHangMoi.jsx`, `orders.js` 1127 · C 8 file → `dinhDangTien`
  · D `reports.js` (`MIN(oi.unit) as unit`), `Reports.jsx` (3 chỗ) · E `TangKhach.jsx` (đọc trần, `LoiO` dùng lại, khoá nút + submit).

## Bảng chỗ vá → đột biến (`viec/LOI-NHO-1/dot_bien.py`)
| Chỗ vá | Đột biến |
|---|---|
| A MaGhep.jsx nhịp chờ ghép (hạn 10 phút từ lần MỞ khung — vòng 1) | BV-A-NHIP · VS-A-NHIP-CHAM · VS-A-CHI-KHI-MO · BV-A-MO-HAN · VS-A-MO-HAN-MENU · VS-A-BO-SO-MAY · VS-A-LUON-HOI · VS-A-HOI-MAI · VS-A-KHONG-HAN · VS-A-MO-VO-HAN · VS-A-HAN-NGAN · BV-A-DON |
| B hoaDon.js chữ + đọc chữ cũ | BV-B-MAC-DINH · BV-B-DOC-CU · VS-B-DOC-RONG · BV-B-NHAN · BV-B-MAU |
| B InvoicePreview / BanHangMoi / orders.js | BV-B-XEM-TRUOC · BV-B-GIO · BV-B-JSX · BV-B-LOI-QUAY |
| C hàm chung (quầy) | BV-C-ORDERS · VS-C-HAM-RIENG · BV-C-API · BV-C-VI-NHAP |
| C câu tiền máy chủ vi-VN (vòng 1) | BV-C-MAY-CHU · VS-C-MAY-CHU-MAY |
| D reports.js / Reports.jsx | BV-D-UNIT · VS-D-UNIT-CUNG · VS-D-TUI-MAC-DINH · BV-D-GOI |
| E TangKhach.jsx | BV-E-DOC · VS-E-TRAN-CUNG · BV-E-KHOA-NUT · BV-E-GUI · BV-E-CHU · VS-E-BANG-TRAN · VS-E-VOUCHER · VS-E-DOC-LOI-KHOA |
| E rewards.js `tran_diem` = tranTang (vòng 1) | BV-E-MAY-CHU · VS-E-VI-TU-RIENG |
| B (Câu 1, 22.12) 3 câu máy chủ, giữ mã | BV-B-CAU-871 · BV-B-CAU-1638 · BV-B-CAU-DIEM · VS-B-DOI-MA-VOUCHER · VS-B-DOI-MA-DIEM · VS-B-871-MAT-VOUCHER |
| B (Câu 1, 22.12) hợp đồng v66 | BV-B-HOP-DONG-CAU · VS-B-PHIEN-BAN-MOT-CHO · VS-B-NHAT-KY |

Kết quả `python3 viec/LOI-NHO-1/dot_bien.py` (21.12, chạy một mình): đối chứng XANH 31/31 · lần 1: 33 đột biến · BẮT 32 · LẠC 1 (VS-A-LUON-HOI đỏ ở A5,
không ở A4/A7 như mẫu ghi trước — thân nhịp vẫn thôi khi `choDen = 0`, nên chỉ "đã ghép rồi đóng khung" lộ ra; truy nguyên trước, sửa mẫu sau — K2).
Sửa mẫu sang `✗ A5`, thêm VS-A-HOI-MAI (gỡ cả cổng lẫn hạn → hỏi mau mọi lúc) để A4/A7 có đột biến riêng. Chạy lại hai tên: BẮT 2 (A5 · A4 A5 A6 A7 A8).
**Tổng: 34 đột biến · BẮT 34 · SỐNG 0 · HỎNG 0 · LẠC 0.**
Làm tiếp 22.12 (Câu 1): 9 tên mới — lần 1 BẮT 8 · HỎNG 1 (BV-B-HOP-DONG-CAU khớp 2 lần: dòng nhật ký v66 cũng chép câu → neo thêm `` `DON_FLASH_KHONG_DIEM` " ``), chạy lại: BẮT.
Chạy TRỌN `python3 viec/LOI-NHO-1/dot_bien.py` (cây ngay trước commit a32f250b — cùng code; sau đó chỉ chỉnh tên trường trong dòng nhật ký v66, không đụng neo nào): **đối chứng XANH 40/40 · 50 đột biến · BẮT 50 · SỐNG 0 · HỎNG 0 · LẠC 0.**

## Bước 6 — kiểm (21.12)
- `npm test` lần 1 (cây đã vá): PASS 240 · FAIL 5 · CẢNH BÁO 2. Truy nguyên từng bài:
  - `thu_KENH1b.js` U2, `thu_HD1.js` E6, `thu_CHONGTRUNG1.js` V1/V3/V4/V5 — khoá ĐÚNG hành vi phiếu duyệt đổi (tiền "92,000đ" theo máy; seed chữ "Giảm Flash sale").
    Bản gốc các bài chạy trên code mới ĐỎ → bài sửa thường (LUAT §6.8–6.9), KHÔNG phải "Bài thử cũ sửa". Sửa: tiền dạng vi-VN cố định; HD1 E6 so seed THÔ với
    CHU_MAC_DINH, ngoại lệ DUY NHẤT cặp `CHU_MAC_DINH_CU` (soát vòng 1 — bản vòng 0 so qua `docChu` đã nới, che seed rỗng) + ca mới E6b. Bản mới ĐỎ trên gốc,
    XANH trên mã mới, `SỐ CA` ghi ở `bang_chung_do.txt`.
  - `thu_BH2.js` G1, `thu_SAOLUUDEM1.js` B3, `thu_NDAPI1.js` A2 — đỏ vì kho mây là kho NÔNG (không có `cbbb809`…), không liên quan việc này.
    `git fetch -q --unshallow origin viec/LOI-NHO-1` (chỉ thêm lịch sử) → chạy lại: BH-2 100/0 · SAOLUU-DEM-1 40/0 · ND-API-1 90/0.

## Soát độc lập — vòng 1 (`/ra-soat`, agent general-purpose, 21.12) — chép nguyên văn

```
KHÔNG ĐẠT

Tóm tắt: phần code giao diện của 5 lỗi chạy đúng. Bài mới ĐỎ trên gốc, XANH trên HEAD, dist khớp src. Nhưng nghiệm thu B chưa đủ: còn 3 câu máy chủ ghi "flash sale" tới quầy và màn khách. Máy viết "chuyển sang ## Câu hỏi" mà trang_thai.md không có mục đó. Ngoài ra còn thiếu kết quả cổng (`node tu_chay/cong.js chay`) và thao tác thử tay, và bài HD1 E6 bị nới rộng hơn mức cần.

LỖI TÌM ĐƯỢC:

1. **Còn chữ "flash sale" tới quầy và màn khách** (K4 + K1)
   - Ba chỗ còn nguyên chữ cũ:
     - `server/routes/orders.js:1638` — VOUCHER_PHAN_TRAM_FLASH "Đang flash sale — chỉ dùng được voucher giảm tiền…"
     - `server/routes/orders.js:871` — "Đang flash sale — chỉ dùng được voucher/giảm giá kiểu TIỀN…"
     - `server/utils/nhanDiem.js:31` — "Đơn có giảm Flash sale không được cộng điểm."
   - Câu 1638 thành `ly_do` của `vouchers_xet` (orders.js:1085, 1106), rồi hiện ở ba nơi:
     - chip voucher màn Bán hàng (`client/src/pages/BanHang/ChipVoucher.jsx:13`);
     - dưới thẻ voucher mờ trên MÀN KHÁCH — khách nhìn thấy (`server/utils/manKhach.js:248`, 329);
     - App.
   - nhanDiem chạy cả ở quầy (`server/routes/signup-codes.js:253`).
   - Lý do hoãn ("tới App nguyên văn") chỉ đúng cho nhánh App:
     - chỉ câu nhanDiem được HOP_DONG_API_KH.md:144 chép nguyên văn;
     - câu 1638 chỉ có mã (HOP_DONG:754, 989);
     - màn khách (/man-khach) không thuộc /api/kh.
   - Quyết định không tự sửa là hợp lý: đổi chữ App theo tiền lệ phải tăng PHIEN_BAN, mà HOP_DONG nằm ngoài Phạm vi. Nhưng `trang_thai.md:29` viết "→ `## Câu hỏi`" trong khi file chỉ có các mục ở dòng 3, 12, 15, 24, 33, 42, 57 — không có `## Câu hỏi`. Chủ quán không được hỏi, nghiệm thu B ("màn khách… thông báo lỗi trả ra màn hình… gọi là Giờ vàng") chưa đạt.
   - Phương án nên đưa vào câu hỏi: đổi chữ máy chủ + nhật ký HOP_DONG + tăng PHIEN_BAN ở phiếu khác; hoặc quầy và màn khách hiện chữ theo `code` (VOUCHER_PHAN_TRAM_FLASH, DON_FLASH_KHONG_DIEM). Câu 871 không có `code`.

2. **Máy chủ vẫn in tiền dạng "107,750đ"** (K4, trong Phạm vi `server/routes/**`)
   - 12 lời gọi `toLocaleString()` không truyền ngôn ngữ ở máy chủ. Node ở đây mặc định en-US: chạy `node -e "(107750).toLocaleString()"` ra "107,750"; Render nhiều khả năng cũng vậy (chưa kiểm trên Render).
   - Các chỗ tới thẳng màn quầy:
     - `server/routes/damages.js:243` — "Đã hoàn …đ", hiện qua `client/src/pages/Orders.jsx:280` baoXong;
     - `server/routes/damages.js:230` và `:232`;
     - `server/routes/wallets.js:269` — "Không thể giảm. Số dư khả dụng: …", đúng luồng ViKhach vừa sửa;
     - `server/routes/refunds.js:194`;
     - `server/routes/discount-codes.js:153` và `:180`;
     - `server/routes/orders.js:1022`, `1034`, `1051`, `1201`, `1746`.
   - Không sửa, không ghi Phát hiện. Mục tiêu C là "số tiền một kiểu duy nhất"; dù phiếu chỉ ra lệnh grep trong client/src, đây vẫn là đường song song.

3. **`cong_cu/thu_HD1.js:680-682` (E6) nới phép rộng hơn cần** (K3/K8)
   - E6 nay so chữ seed sau khi qua `docChu`.
   - `docChu` biến chữ rỗng hoặc toàn dấu cách của mục bắt buộc thành chữ mặc định (`client/src/utils/hoaDon.js:91`).
   - Đã đo: `docChu({invoice_chu_tong:''}).chu.tong === 'TỔNG HÓA ĐƠN'`, `so_bill '  '` cũng vậy.
   - Hệ quả: nếu database.js gieo `''` cho tong, so_bill… thì E6 mới vẫn xanh, E6 cũ bắt được. Phép khoá "seed khớp CHU_MAC_DINH" bị nới cho mọi khoá bắt buộc, trong khi chỉ cần miễn đúng một cặp (giam_flash, 'Giảm Flash sale').
   - Sửa: so thô `seed[kh] === CHU_MAC_DINH[kh] || seed[kh] === CHU_MAC_DINH_CU[kh]` (xuất hằng này), giữ E6b.

4. **Mục "Ảnh hưởng" thiếu bill App KH** (K4/K1)
   - `trang_thai.md:15-22` thiếu `server/utils/dongHoaDon.js:13-15`: máy chủ `import()` thẳng `client/src/utils/hoaDon.js` để dựng `hoa_don[]` cho App (GET /don/:ma).
   - Đổi CHU_MAC_DINH + docChu ⇒ bill trên App đổi "Giảm Flash sale" → "Giảm Giờ vàng" cho mọi quán đang lưu chữ mặc định cũ.
   - Hợp đồng cho chữ theo Cài đặt (HOP_DONG:840-841) và đúng ý phiếu, nên không vi phạm. Nhưng:
     - (a) không ghi vào Ảnh hưởng;
     - (b) không ca thử nào khoá (`cong_cu/thu_HDKH1.js` không có giam_flash);
     - (c) mâu thuẫn với lý do "không đổi chữ tới App" dùng để hoãn mục 1.

5. **Lỗ trong ca quét B4** (`cong_cu/thu_LOINHO1.js:273`) (K3)
   - Mẫu `>[^<>{}\n]*<` bỏ sót chữ JSX đứng cạnh biểu thức.
   - Đã đo bằng script nháp: `<span>Giảm Flash {pt}%</span>` và `<div>{x} Flash</div>` KHÔNG bị bắt, chỉ `<b>Flash</b>` bị bắt.
   - Phép "mẫu nguy hiểm biến mất" có lỗ. B4 cũng không quét câu máy chủ; B7 chỉ khoá đúng một câu (1127).

6. **Hồ sơ thiếu mục bắt buộc của phiếu** (phieu.md:47-50)
   - Không có kết quả `node tu_chay/cong.js chay`.
   - Không có 1–3 thao tác thử tay cho mỗi lỗi.
   - Không có mục `## Phát hiện`: các Phát hiện rải trong dòng (trang_thai.md:30-31, 61; ke_hoach.md:34, 48).

NGHI NGỜ:

- **Khung mã mở mà đã ghép vẫn hỏi 4 s/lần vô hạn** (`client/src/pages/ManKhach/MaGhep.jsx:56`, `choGhep = mo || …`)
  - Mỗi lần hỏi là POST /quay/mo, vài câu Turso (`server/utils/manKhach.js:71-80`). Để mở cả ca là khoảng 900 lần/giờ.
  - Phiếu cho "khi khung mở"; nhánh đóng có trần 10 phút, nhánh mở thì không.
- **Hạn hỏi mau chép tay hạn mã** (`MaGhep.jsx:14`)
  - `CHO_GHEP_SAU_DONG_MS = 10*60*1000` chép tay `HAN_MA_PHUT` (`server/utils/manKhach.js:31`), không bài thử nối hai số.
- **Hai vị từ trần tặng khác nhau** (K4 "một vị từ")
  - Màn: `client/src/components/TangKhach.jsx:30` — `Number.isInteger(v) && v > 0`.
  - Máy chủ: `server/viec/tinh.js:124` tranHopLe — `/^\d+$/`, ≤ 100000; thiếu hoặc lỗi thì mặc định 100 (`server/viec/tangTay.js:20-23`).
  - Lệch phần lớn về phía an toàn. Riêng dữ liệu cũ dạng '50.0' / '+50' (không ghi được qua cổng `server/routes/settings.js:201`): màn khoá ở 50 trong khi máy chủ cho tới 100 → chặn oan.
- **Chủ quán không giữ được đúng chữ cũ** (`hoaDon.js:90`): chủ quán cố ý gõ lại đúng "Giảm Flash sale" thì không bao giờ in ra chữ đó. Cách chuẩn trong kho là bước nâng cấp đổi-nếu-mặc-định (`server/nang_cap/095_nhap_ma_bill.js:31-32`) + sửa seed `server/database.js:1223`. Cả hai ngoài Phạm vi → nên là Câu hỏi / Phát hiện, không chỉ ghi trong dòng.
- **D: đơn vị trong dữ liệu thật**
  - Đường SX gieo `unit` là 'gói' (trà) hoặc 'túi' (nước ép) (`server/routes/products.js:198`, 245, 307); cột mặc định 'túi' (`server/database.js:173`, 798).
  - Chỉ món tạo qua Kho mới có 'ly'… (`server/kho/mon.js:20`).
  - Báo cáo có thể vẫn ghi "túi"/"gói" cho ly bán ở quầy: đúng chữ phiếu nhưng chưa chắc hết lỗi chủ quán thấy. Chú thích "(ly, hũ…)" ở `server/routes/reports.js:75` chưa có căn cứ "hũ".
- **C2 xanh cả trên gốc** (`thu_LOINHO1.js:299`): dinhDangTien vốn không phụ thuộc ngôn ngữ máy. Ca "máy en-US" thật ra do KENH1b U2 (Reports vẽ thật dưới Node en-US) và CHONGTRUNG1 V1–V5 phủ.
- **Còn ~22 hàm định dạng tiền cục bộ** `toLocaleString('vi-VN') + 'đ'` (vd BanHangMoi.jsx:36, DonThu.jsx:45, GiftCardKhach.jsx:23) và `utils/hoanTien.js:9` trùng dinhDangTien. Hiện đúng dạng, nhưng "MỘT hàm" chỉ áp cho 10 chỗ hỏng. Nhỏ.
- **A: "lần thêm món / thu tiền kế tiếp lên màn khách" chỉ suy ra từ code**, không có ca đầu-cuối. Suy từ `BanHangMoi.jsx:177` (coManKhach từ q) và effect `:201-208` phụ thuộc coManKhach.

NGHIỆM THU: 12/16 mục có bằng chứng · mục thiếu:
- (A) lần thêm món / thu tiền kế tiếp lên màn khách — không có ca đầu-cuối;
- (B) thông báo lỗi máy chủ / màn khách gọi "Giờ vàng" — 3 câu còn "flash sale", Câu hỏi không được ghi;
- (Ràng buộc) `node tu_chay/cong.js chay` — không có kết quả;
- (Ràng buộc) 1–3 thao tác thử tay mỗi lỗi — không có.

Mục có bằng chứng:

| Mục | Bằng chứng |
|---|---|
| A ≤ 5 s, không tải lại | A1, A2, A10 |
| A nhịp tắt khi rời màn / không tăng tải khi đã ghép | A3, A3b, A4, A5 |
| A luồng cũ không đổi | A7–A10; hook và máy chủ không đổi |
| B chữ quầy | B1–B4 |
| B tên nội bộ giữ nguyên | diff không đổi khoá, cột, mã |
| B chữ đã lưu / chữ tự gõ | B5, B6 |
| C một hàm, vi-VN | C1, C3, KENH1b U2, CHONGTRUNG1 |
| C ô nhập không đổi | ViKhach.jsx input giữ nguyên |
| D đơn vị món / "phần" + grep | D1–D3; đã tự grep "túi" ở client |
| E báo đỏ + khoá + máy chủ vẫn chặn | E1, E2, E5, E6, E3; tangTay.js:37 không đổi |
| E mọi vai thấy đúng trần; trần đổi thấy mới | E5, E7; Customers.jsx:406 dựng lại hộp mỗi lần mở |
| Mục Ảnh hưởng | có, nhưng thiếu dongHoaDon — lỗi 4 |

Các câu trả lời theo 8 mục soát:

1. **K3.** Đã chép bài mới vào nháp `goc` (3c117de) và chạy:
   - trên gốc: 13 đạt · 18 hỏng, khớp `bang_chung_do.txt`;
   - trên HEAD: 31 đạt · 0 hỏng.
   - A, E kiểm HÀNH VI: dựng thành phần thật bằng esbuild + đồng hồ giả, không dò marker. B4, C1, D2 kiểm mẫu nguy hiểm vắng mặt. C3 và B7 là kiểm có mặt, có kèm vế vắng mặt.
   - Marker suông không làm xanh A hay E. Lỗ duy nhất tìm được là B4 (lỗi 5).
   - `thu_HD1.js` trên HEAD: 161 đạt · 0 hỏng.
2. **K4.** "Flash" trong client/src: còn 0 chữ người thấy — chỉ chú thích, `menu.js:64` từ khoá tìm, và hằng CHU_MAC_DINH_CU. Máy chủ còn 3 câu (lỗi 1). `toLocaleString(` / `Intl.NumberFormat` trong client: 65 chỗ, tất cả 'vi-VN'. Máy chủ: 12 chỗ không truyền ngôn ngữ (lỗi 2). "túi" ở Reports.jsx đã sạch; chỗ còn lại là nhãn tem túi / mặc định gói (đúng). Tặng điểm tay: chỉ có `TangKhach.jsx`, gắn một chỗ ở `Customers.jsx:406`.
3. **K5.** Không thấy luồng hợp lệ bị chặn oan:
   - tặng đúng trần (E2); voucher (E6); không đọc được trần (E3); đổi trần (E7);
   - quầy chưa ghép không hỏi mau (A7); nhịp 4 phút giữ (A8); Đổi mã (A9); menu Thêm (A10).
   - Dấu '−' (U+2212): không chỗ nào đọc ngược chuỗi tiền. Orders.jsx:614/628/634 tự ghép "-" trước số dương — không đổi hành vi. Ba bài cũ chỉ dùng số dương.
   - Rủi ro nhỏ: hai vị từ trần (phần NGHI NGỜ).
4. **K1.** Hai khẳng định trong hồ sơ không đứng được:
   - "→ ## Câu hỏi" (trang_thai.md:29) nhưng mục này không có (lỗi 1);
   - Ảnh hưởng của B thiếu đường App qua dongHoaDon (lỗi 4).
   - Khẳng định "orders.js:1127 không tới App" đã kiểm lại: chiTinh trả ở orders.js:1084, trước dòng 1124; nhánh chốt phiên App chỉ đưa câu rút gọn qua `lyDoNgan` (`server/utils/donApp.js:98-104`). Khẳng định này đúng.
5. **Đường tiền.** Không trường tiền nào tin số client gửi. Thay đổi máy chủ chỉ là đọc thêm `MIN(oi.unit)` (`server/routes/reports.js:75`) và đổi một câu lỗi. Không có tính năng tiền mới nên không cần quy tắc đối soát.
6. **P1.** Đã build lại client ra thư mục nháp: ra `index-h4x2Ealv.js`, TRÙNG `client/dist/assets/` đã commit. `client/dist/index.html` trỏ đúng tệp này. Cây git sạch.
7. **Nghiệm thu.** Xem bảng trên.
8. **Đơn giản.**
   - A: thêm khoảng 8 dòng, gọn; biến `choDen` cần để giữ A7.
   - C: dùng lại hàm có sẵn, đúng hướng. `utils/api.js` (tầng mạng) nay phụ thuộc `utils/hoaDon.js` (tầng bill) chỉ để định dạng số — nhỏ, nhưng là dấu hiệu nên dời `dinhDangTien` ra một file định dạng chung ở lần chạm sau.
   - B: lớp đổi chữ ở client (`CHU_MAC_DINH_CU`) phải kéo theo nới E6. Cách đơn giản và đồng bộ hơn là một bước `server/nang_cap/` đổi-nếu-mặc-định + sửa seed (khuôn 095) — ngoài Phạm vi, nên đưa thành Câu hỏi.

CHƯA SOÁT ĐƯỢC:
- Không chạy `npm test --day-du` toàn bộ, `dot_bien.py` hay `node tu_chay/cong.js chay`, để không chồng tải máy thử chung. Con số 251/0 và 34/34 BẮT là số máy báo, tôi chưa chạy lại.
- Không thử trên máy tính bảng thật hay trên Render.
- Không biết đơn vị (`unit`) thật trong CSDL production.
- Không xem App KH vẽ chữ "Giảm Giờ vàng" mới thế nào.
- Chưa đo locale thật của Node trên Render (mới đo Node ở máy này: en-US).

BÀI HỌC:
- **KHOÁ (bài thử):** phép quét "chữ người thấy" phải tách cả chữ JSX quanh `{…}` (B4). Nên gom thành một hàm quét dùng chung trong cong_cu thay vì mỗi bài tự viết regex.
- **KHOÁ (bài thử):** ngoại lệ trong phép khoá đồng bộ seed ↔ client phải là danh sách cặp cụ thể, không so qua hàm hiển thị có luật tự sửa (HD1 E6).
- **KHOÁ (người gác / cổng):** hồ sơ `viec/<MÃ>/` nhắc "→ ## Câu hỏi" hoặc "→ Phát hiện" thì mục đó phải tồn tại trong trang_thai.md.
- **NGUYÊN TẮC K4:** sửa `client/src/utils/hoaDon.js` (chữ, docChu, định dạng) = sửa luôn bill App KH, vì `server/utils/dongHoaDon.js` import thẳng file này. Phải ghi vào Ảnh hưởng mỗi lần.
- **NGUYÊN TẮC K4:** "định dạng số theo máy" có cả ở máy chủ — Node không đặt ngôn ngữ thì `toLocaleString()` trần ra "107,750". Grep cả `server/` khi sửa định dạng tiền.
- **NGUYÊN TẮC K1:** lý do hoãn phải nhất quán và đủ đường. Câu máy chủ tới App thì thường cũng tới quầy và màn khách (vouchers_xet → ChipVoucher, manKhach.js:248). Hoãn vì App không được bỏ quên hai đường kia, và phải ghi thành Câu hỏi.
```

## Vòng sửa 1 (21.12) — theo báo cáo soát vòng 1
| Mục soát | Xử lý | Ca thử / đột biến |
|---|---|---|
| Lỗi 1 — 3 câu máy chủ còn "flash sale" | KHÔNG tự sửa: chữ đi ra App qua `/api/kh` (phiếu cấm đổi), `nhanDiem.js:31` được HOP_DONG_API_KH.md:144 chép nguyên văn, HOP_DONG ngoài Phạm vi → `## Câu hỏi` (đã ghi, cuối file) | — |
| Lỗi 2 — tiền máy chủ "107,750đ" | 13 lời gọi (orders.js ×6 — dòng 1022 có hai, damages.js ×3, wallets.js, refunds.js, discount-codes.js ×2) → `toLocaleString('vi-VN')` | C4 · BV-C-MAY-CHU · VS-C-MAY-CHU-MAY |
| Lỗi 3 — HD1 E6 nới | so THÔ + ngoại lệ đúng cặp `CHU_MAC_DINH_CU` (xuất từ hoaDon.js) | HD1 E6 (đỏ nếu seed rỗng) · E6b |
| Lỗi 4 — Ảnh hưởng thiếu bill App | thêm dòng `dongHoaDon.js` vào bảng Ảnh hưởng | B8 (máy chủ thật, `dongHoaDonKhach` với Cài đặt chữ cũ) |
| Lỗi 5 — lỗ B4 | quét thêm chữ JSX sau khi bỏ chuỗi + biểu thức `{…}`; "Flash" đứng riêng | B4 · BV-B-JSX |
| Lỗi 6 — hồ sơ | thêm `## Phát hiện`, `## Câu hỏi`, `## Thử tay`, kết quả cổng (bước 11.4) | — |
| Nghi ngờ — khung mở hỏi mãi | hạn hỏi mau 10 phút tính từ lần MỞ khung (một effect `[mo, moKhi]` — phủ cả nút lẫn menu Thêm), áp cả khi khung MỞ (`choGhep = choDen > 0 && (mo \|\| soMay === 0)`); nút bấm trở lại đúng mã gốc | A11 · VS-A-MO-VO-HAN · BV-A-MO-HAN · VS-A-MO-HAN-MENU |
| Nghi ngờ — hai vị từ trần | màn KHÔNG tự đọc Cài đặt nữa: `GET /rewards/mau` trả `tran_diem` = `tranTang` (cùng hàm cổng chặn — cả mặc định 100 khi chưa cài, cả giá trị lạ '50.0') | E4 · E8 · BV-E-MAY-CHU · VS-E-VI-TU-RIENG · VS-E-TRAN-CUNG |
| Nghi ngờ — chú thích "(ly, hũ…)" | sửa thành "đơn vị lưu ở dòng bán (pos_order_items.unit)" | — |
| Nghi ngờ — hạn chép tay HAN_MA_PHUT | quầy không đọc được hằng máy chủ; chú thích ghi rõ nguồn `server/utils/manKhach.js` → Phát hiện | — |
| Nghi ngờ — chữ cũ / unit SX / hàm tiền cục bộ / api.js phụ thuộc hoaDon.js | → `## Phát hiện` | — |
| Nghi ngờ — A "thêm món kế tiếp lên màn khách" | → CHƯA KIỂM (không có ca đầu-cuối; suy từ `BanHangMoi.jsx` coManKhach) + thao tác thử tay A | — |

Đột biến sau vòng sửa 1: `python3 viec/LOI-NHO-1/dot_bien.py` (bài bản cuối 11a0c6ba, mã 69e0feca, chạy một mình) — đối chứng XANH 35/35 ·
**41 đột biến · BẮT 41 · SỐNG 0 · HỎNG 0 · LẠC 0.**
`npm test -- --day-du` lần 1 sau vòng sửa: PASS 250 · FAIL 1 — `thu_GIAODIEN5.js` D4j khoá nguyên văn `if (moKhi) { setMo(true); lamMoi(); }` mà vòng sửa đã chen
`setChoDen` vào. Không sửa bài cũ: đặt hạn bằng MỘT effect `[mo, moKhi]` (khung vừa mở — nút hoặc menu Thêm), dòng menu giữ nguyên văn. Đặt lại hạn lúc
ĐÓNG thành thừa (đột biến bỏ nó SỐNG — hạn từ lúc mở gần như trùng) → bỏ, nút bấm trở lại đúng mã gốc. Đột biến A đổi: bỏ BV-A-BAM-DONG, BV-A-MENU; thêm
BV-A-MO-HAN, VS-A-MO-HAN-MENU. GIAODIEN-5 sau đó: 81 đạt · 0 hỏng. Lần chạy đầu của vòng 1 (trước 11a0c6ba): BẮT 40 · SỐNG 1 — VS-A-MO-VO-HAN (khung mở không hạn) sống vì
thân nhịp tự thôi hỏi sau hạn, chỉ để lại một nhịp 4 giây chạy không → A11 thêm vế "chỉ còn nhịp 4 phút" (x.nhip() === 1) → BẮT.
Bài thử bản cuối trên gốc: 14 đạt · 21 hỏng (`bang_chung_do.txt`); trên HEAD: 35 đạt · 0 hỏng. HD1 trên HEAD 161/0, trên gốc 160 · 1 (E6b).
Khung C4 lần đầu đỏ oan 3 chỗ `toLocaleString('sv-SE', { timeZone })` (ngày giờ ISO có chủ ý — helpers.getNow) → soi đúng nguy hiểm "KHÔNG truyền ngôn ngữ" (K2).
Khung B8 lần đầu xanh oan trên mã mới vì kho thử chưa gieo chữ cũ (`seed: undefined` khi chạy trên gốc) → ghi hẳn chữ cũ vào Cài đặt + vế `seedCu === 'Giảm Flash sale'` (K3).

## Câu hỏi
**Câu 1 — ĐÃ TRẢ LỜI 22.12 08:21 (phiếu ff6e04e1): chủ quán đồng ý thêm `HOP_DONG_API_KH.md` vào Phạm vi, đổi 3 câu sang "Giờ vàng", PHIEN_BAN 66 → máy đã làm
(a32f250b, mục "Làm tiếp 22.12").** Nguyên văn câu hỏi giữ dưới đây.
**Câu 1 — ba câu báo của máy chủ còn chữ "flash sale" (nghiệm thu B; cần mở Phạm vi, máy KHÔNG tự sửa).**
Ba câu dưới đây vừa hiện ở quầy / màn khách, vừa đi ra App KH qua cổng `/api/kh`. Phiếu cấm đổi `/api/kh`, và hợp đồng App (`HOP_DONG_API_KH.md`, ngoài Phạm vi) chép
nguyên văn câu thứ ba, nên sửa chữ là phải sửa cả hợp đồng + tăng `PHIEN_BAN` (luật LUAT_XAY_APP §2).
- `server/routes/orders.js:871` "Đang flash sale — chỉ dùng được voucher/giảm giá kiểu TIỀN, không dùng kiểu %." (lỗi tạo đơn, không có `code`)
- `server/routes/orders.js:1638` `VOUCHER_PHAN_TRAM_FLASH` "Đang flash sale — chỉ dùng được voucher giảm tiền, không dùng voucher %" — thành `ly_do` của voucher bị mờ:
  chip voucher màn Bán hàng (`ChipVoucher.jsx`), dưới thẻ voucher trên MÀN KHÁCH (`server/utils/manKhach.js`), và App.
- `server/utils/nhanDiem.js:31` `DON_FLASH_KHONG_DIEM` "Đơn có giảm Flash sale không được cộng điểm." — HOP_DONG_API_KH.md:144 chép nguyên văn.

**Đề xuất của máy:** bạn thêm `HOP_DONG_API_KH.md` vào Phạm vi phiếu này. Máy sẽ đổi chữ trong cả 3 câu sang "Giờ vàng" và giữ nguyên mã lỗi. Hợp đồng sẽ được sửa ở dòng 144, ghi nhật ký cuối file, và tăng `PHIEN_BAN` 65 → 66. Kèm theo đó là một file báo App KH (App chỉ hiện chữ máy chủ trả, không so chữ). Cuối cùng máy thêm ca thử: quét `server/` không còn chữ "flash sale" người thấy.
Cách khác (không đề xuất): quầy và màn khách tự đổi chữ theo `code`. Cách này tạo hai nơi giữ một câu, và câu 871 lại không có `code`.

## Phát hiện
1. `server/database.js:1223` vẫn gieo `invoice_chu_giam_flash = 'Giảm Flash sale'` (ngoài Phạm vi). Quầy đọc chữ này thành chữ mới qua `docChu` + `CHU_MAC_DINH_CU` (ca B5, B8, HD1 E6b).
   - Cách gọn hơn về sau: thêm một bước nâng cấp `server/nang_cap/` theo khuôn 095: chỉ đổi khi chữ đang là mặc định cũ. Kèm theo sửa chữ gieo, rồi bỏ `CHU_MAC_DINH_CU`.
   - Hệ quả hiện tại: chủ quán cố ý gõ đúng "Giảm Flash sale" thì bill vẫn in "Giảm Giờ vàng".
2. `client/src/pages/Customers.jsx:386`: điểm khách hiện số trần, không có dấu chấm hàng nghìn (1250). Không phải lỗi phẩy/chấm theo máy, nên để việc sau.
3. Định dạng tiền còn trùng lặp:
   - `client/src/utils/hoanTien.js:9` `tien` trùng `dinhDangTien`;
   - còn khoảng 22 hàm cục bộ `toLocaleString('vi-VN') + 'đ'` (đúng dạng, ví dụ `BanHangMoi.jsx:36`);
   - `utils/api.js` nay import `utils/hoaDon.js` chỉ để định dạng số.

   Đề xuất: dời `dinhDangTien` ra một file định dạng chung, rồi gom dần khi chạm tới.
4. Đơn vị món:
   - Món từ SX được gieo `unit` 'gói' / 'túi' (`server/routes/products.js:198, 245, 307`), cột mặc định là 'túi' (`server/database.js:173, 798`).
   - Báo cáo hiện ĐÚNG đơn vị lưu ở dòng bán. Món cũ khai sai đơn vị thì vẫn hiện "túi" / "gói" → sửa đơn vị ở món.
   - `Settings.jsx` 151/278/280 'túi' là mặc định ô đơn vị gói (giữ nguyên).
5. `cong_cu/thu_LOINHO1.js` chưa đăng ký trong `kiem_tra_truoc_khi_giao.js` (ngoài Phạm vi), nên `npm test` không chạy bài này. Đề xuất thêm vào danh sách bài chạy thật.
6. `client/src/pages/ManKhach/MaGhep.jsx` `CHO_GHEP_MS` (10 phút) chép tay `HAN_MA_PHUT` (`server/utils/manKhach.js`), nên đổi hạn mã ở máy chủ thì phải sửa cả hai chỗ.
   - Phản hồi `/quay/mo` đã có `ma_het_han`, nhưng đó là giờ VN không hậu tố: so với `Date.now()` sẽ lệch 7 giờ (K7).
   - Để lần chạm sau.
7. Kho trên máy mây là kho nông, nên `thu_BH2.js` G1, `thu_SAOLUUDEM1.js` B3, `thu_NDAPI1.js` A2 đỏ oan cho tới khi chạy `git fetch --unshallow`. Khung đang đóng băng → ghi lại, làm sau.
8. `server/routes/orders.js:871`: lỗi không có `code` (luật mã lỗi dùng chung).
10. `HOP_DONG_API_KH.md` còn chữ "Flash" / "Flash Sale" trong VĂN MÔ TẢ cho người làm App (vd dòng ~89, ~98 "Đơn Flash Sale", ~817 "giảm hạng + Flash"), không phải câu
    khách thấy. Phần duyệt chỉ cho "sửa đúng dòng chép câu" → giữ nguyên; chat sửa lúc gộp nếu muốn đồng bộ tên.
11. `cong_cu/thu_CKNOIDUNG1.js` L14 dùng câu cũ "Đang flash sale — …" làm ĐẦU VÀO cố định cho lý do ngắn (không đọc code, vẫn xanh). Ca B12 đã chạy câu MỚI qua
    `LY_DO_NGAN` thật. Đổi câu trong L14 là "bài thử cũ sửa" (xanh trên gốc) → không tự làm.
12. Phiếu kể 3 bài khoá `PHIEN_BAN: 65`, grep thấy 4 (`thu_DIEMHESO3.js` A2) — đã sửa cả 4 (cùng loại, LUAT §6.7/6.8).
13. Phát hiện 2 (số điểm không dấu chấm) → ĐÃ SỬA ở soát vòng 2 (phiếu C ghi "mọi số tiền / số điểm"): 13 chỗ + bill qua `dinhDangSo` (ca C5–C7).
14. `thu_GIAMDOT1.js` đỏ SẴN trên gốc 3c117dea (74 đạt · 17 hỏng — "Tiền khách đưa chưa đủ" khi tạo đơn); trên HEAD 77 · 14, cùng loại lỗi, không do việc này.
    Bài không nằm trong `npm test` (cùng loại Phát hiện 5) — chat xem lại.
15. Dữ liệu cũ (LUAT §6.6): `server/routes/kh/nhapMaBill.js` lưu `ly_do_diem { code, error }` vào `nhap_kq`, gửi lại mã thì trả nguyên → đơn Giờ vàng có tiền thừa đã
    nhập mã TRƯỚC v66 vẫn trả câu cũ "Đơn có giảm Flash sale …" (mã đúng). Giữ đúng dữ liệu đã lưu, không viết lại.
16. Đề xuất (chủ quán quyết — đổi luật K3 "hằng số tất định thì so bằng"): bài CŨ khoá `PHIEN_BAN` theo ≥ phiên bản của nó (như `thu_GIAOMATAI1.js`), chỉ bài của việc
    đang làm so bằng — mỗi lần lên phiên bản đỡ sửa 4+ bài. `thu_GIOVANG1`, `thu_DIEMHESO2`, `thu_DIEMHESO3` không nằm trong `npm test`.
17. Câu "Đang Giờ vàng — …" (soát vòng 2 nghi đọc hơi cụt, "Đang trong Giờ vàng" tự nhiên hơn): chủ quán duyệt "đổi sang Giờ vàng", máy giữ đúng câu đã chốt
    trong hợp đồng / thư; muốn đổi câu thì chat sửa một chỗ hằng chữ + hợp đồng.

## Thử tay (1–3 thao tác mỗi lỗi, trên điện thoại / máy quầy thật)
- **A.**
  1. Màn Bán hàng: bấm nút "Màn khách" → khung mã ghép hiện ra.
  2. Trên máy tính bảng mở `/man-khach`, gõ mã → trong khoảng 5 giây, khung trên quầy ghi "Đã ghép: <tên máy>" và nút có số 1, không cần tải lại trang.
  3. Đóng khung, thêm một món vào giỏ → món hiện ngay trên máy tính bảng.
- **B.**
  1. Bán một món trong Giờ vàng → giỏ ghi "Giảm Giờ vàng".
  2. In bill → dòng giảm ghi "Giảm Giờ vàng" ở cả 2 liên.
  3. Cài đặt › In bill & tem → ô "Dòng giảm Giờ vàng" ghi "Giảm Giờ vàng".
- **C.**
  1. Báo cáo, và Lịch sử đơn › mở một đơn → tiền dạng "107.750đ" (dấu chấm).
  2. Khách › Ví › giảm nhiều hơn số dư → câu báo ghi "Số dư khả dụng: 7.000đ" (dấu chấm).
- **D.**
  1. Báo cáo ngày có bán ly → "Sản phẩm bán chạy" ghi "4 ly" (đơn vị của món; món không có đơn vị ghi "phần").
- **E.**
  1. Cài đặt › Điểm thưởng: đặt trần tặng 50.
  2. Khách › Tặng › gõ 60 điểm → chữ đỏ "Mỗi lần tặng tối đa 50 điểm" ngay dưới ô, nút Tặng mờ, chưa hỏi PIN.
  3. Gõ 50 → nút sáng, bấm thì hỏi PIN như cũ.

## Bước 6 lần cuối (sau vòng sửa 1, HEAD 69e0feca + hồ sơ)
- `npm test -- --day-du`: **PASS 251 · FAIL 0 · CẢNH BÁO 2**. Hai cảnh báo có từ trước, ở file việc này không đụng: `packages.js:201` GET có lệnh ghi; chú thích số dòng cứng 6 > 5 ở `server/kho/tinh.js`, `thu_P20.js`, `thu_P26c.js`, `thu_THONGBAOKM2.js`. `dist` đã commit KHỚP src.
- Bài mới `thu_LOINHO1.js`: 35 đạt · 0 hỏng (gốc: 14 · 21). Đột biến 41/41 BẮT. `thu_HD1.js` 161/0 · `thu_KENH1b.js` 109/0 · `thu_CHONGTRUNG1.js` 57/0 · `thu_GIAODIEN5.js` 81/0.
- Ngân sách:
  - mã chạy thật thêm ~75 dòng (client/src + server, `git diff --stat 3c117dea -- client/src server`), dưới mức ~150;
  - bài thử: `thu_LOINHO1.js` khoảng 500 dòng + 3 bài cũ khoảng 10 dòng, VƯỢT mức ~250. Lý do: phần A và E phải dựng thành phần thật (esbuild + hook giả + đồng hồ giả) để kiểm HÀNH VI chứ không dò chữ; phần D, E8 và B8 chạy máy chủ thật trên kho tạm.

## Nghiệm thu — bản vòng 1 (CŨ — bản đếm lại ở "## Nghiệm thu — bản cuối" cuối file)
| Mục phiếu | Bằng chứng |
|---|---|
| A — ghép xong ≤ 5 s quầy hiện "Đã ghép", huy hiệu, không tải lại | `thu_LOINHO1.js` A1, A2, A10 (đỏ trên gốc) |
| A — lần thêm món / thu tiền kế tiếp hiện trên màn khách | **CHƯA KIỂM bằng máy.** Suy từ mã: `BanHangMoi.jsx` dùng `coManKhach` lấy từ `q` của `useQuayManKhach`; `q` có `may` mới thì effect đẩy giỏ chạy. Cần thao tác thử tay A3 |
| A — cách đơn giản, không mở kênh mới | diff A chỉ ở `MaGhep.jsx`; máy chủ không đổi |
| A — nhịp tắt khi rời màn, không tăng tải khi đã ghép | A3, A3b, A4, A5, A11 |
| A — luồng hợp lệ không đổi | Chưa ghép vẫn bán: A7. Mã tự đổi: A8. "Đổi mã": A9. Thu hồi, khoá riêng từng quầy: `thu_MANKHACH1.js` xanh. MANKHACH-2b/2c: `thu_MANKHACH2b.js`, `thu_MANKHACH2c.js` xanh. Hook `useQuayManKhach` không đổi |
| B — mọi chữ người thấy là "Giờ vàng" | Quầy: B1–B4 (B4 quét cả chữ JSX). Câu lỗi quầy: B7. Bill App: B8. **THIẾU: 3 câu máy chủ (`orders.js` 871, 1638 · `nhanDiem.js` 31) → `## Câu hỏi` Câu 1** |
| B — tên trường / khoá / mã / cửa nội bộ giữ nguyên | diff không đổi khoá, cột, mã lỗi, cửa; B1 (khoá `invoice_chu_giam_flash`) |
| B — chữ đã lưu bằng mặc định cũ → chữ mới, chữ tự gõ giữ nguyên | B5, B6, B8, HD1 E6 / E6b |
| C — mọi số tiền theo vi-VN, MỘT hàm chung | C1, C3 (quầy), C4 (câu máy chủ), KENH1b U2, CHONGTRUNG1 V1–V5. **Số điểm: `Customers.jsx:386` hiện số trần không dấu chấm → Phát hiện 2** (không phẩy/chấm theo máy) |
| C — ô nhập không đổi cách nhập | `ViKhach.jsx` input giữ nguyên (diff chỉ dòng chữ "= …đ" dưới ô) |
| C — ca máy en-US vẫn "107.750đ" | C2; KENH1b U2 (Báo cáo vẽ thật dưới Node en-US) |
| D — đơn vị món hoặc "phần", grep "túi" màn khác | D1–D3; grep `túi` client/src: còn lại là mặc định ô đơn vị gói ở `Settings.jsx` (giữ) |
| E — báo đỏ dưới ô, khoá Tặng / Gửi duyệt khi vượt | E1, E5 |
| E — máy chủ vẫn chặn | `server/viec/tangTay.js` không đổi; E3 (màn không khoá thì máy chủ chặn) |
| E — mọi vai thấy đúng trần | E1 (PIN), E5 (gửi duyệt); `vuotTran` không phụ thuộc cách làm. Trần = `tranTang` máy chủ (E8: mặc định 100 khi chưa cài) |
| E — trần đổi ở Cài đặt → mở lại hộp thấy trần mới | E7, E8 |
| Ràng buộc — mục Ảnh hưởng | `## Ảnh hưởng` (bổ sung `dongHoaDon` bill App, 13 câu máy chủ, `/rewards/mau`) |
| Ràng buộc — không đổi tiền / điểm / ví / DB / `/api/kh` | Không đổi phép tính nào, không bước nâng cấp. `/rewards/mau` là cửa nhân viên, chỉ THÊM `tran_diem`. Bill App đổi chữ theo Cài đặt, đúng hợp đồng (HOP_DONG:840–841) |
| Ràng buộc — bài thử đỏ/xanh + VS-/BV- | `bang_chung_do.txt`; 41 đột biến BẮT |
| Ràng buộc — `npm test -- --day-du`, `cong.js chay`, thử tay | --day-du xanh (trên). Cổng: xem `## Cổng`. Thử tay: `## Thử tay` |

**Đếm:** 20 mục. 17 mục có bằng chứng máy; 1 mục chỉ thử tay được (A — món kế tiếp lên màn khách); **2 mục THIẾU một phần**: B (3 câu máy chủ, chờ Câu 1) và C (số điểm không dấu chấm, Phát hiện 2). → **CHƯA XONG — chờ chủ quán trả lời `## Câu hỏi` Câu 1.**

## Bài học — vòng 1 (gộp lại ở "## Bài học" cuối file)
1. **KHOÁ (đã làm, trong Phạm vi).** Ba phép trong bài mới:
   - B4 quét cả chữ JSX đứng cạnh `{…}` (đỏ trên gốc, BV-B-JSX);
   - C4 quét `server/` tìm lời gọi định dạng thiếu ngôn ngữ (đỏ trên gốc 13 chỗ);
   - HD1 E6 so seed THÔ + đúng cặp ngoại lệ.

   Lý do: soát vòng 1 bắt được hai lỗ phép (B4, E6) và một đường song song (máy chủ).
2. **KHOÁ (đề xuất, ngoài Phạm vi `tu_chay/`, khung đóng băng):** cổng kiểm `viec/<MÃ>/trang_thai.md`. Hồ sơ ghi "→ `## Câu hỏi`" / "→ Phát hiện" thì mục đó phải tồn tại.
   - Ca đỏ: bản vòng 0 của việc này (dòng 29 ghi "→ `## Câu hỏi`", file không có mục đó).
3. **KHOÁ (đề xuất, ngoài Phạm vi):** đăng ký `cong_cu/thu_LOINHO1.js` vào `kiem_tra_truoc_khi_giao.js` (`chayBaiThat`).
   - Ca đỏ: hiện `npm test` không chạy bài này, nên gỡ vá A vẫn xanh `npm test`.
4. **KHOÁ (đề xuất, ngoài Phạm vi):** `kiem_tra_truoc_khi_giao.js` thấy kho nông (`git rev-parse --is-shallow-repository` = true) thì báo rõ "kho nông — các bài so lịch sử sẽ đỏ" trước khi chạy.
   - Ca: BH2 G1, SAOLUUDEM1 B3, NDAPI1 A2 đỏ oan ở phiên này.
5. **NGUYÊN TẮC K4 (đề xuất cho `KHUON_LOI.md`).** Sửa `client/src/utils/hoaDon.js` (chữ, docChu, định dạng) là sửa luôn bill App KH, vì `server/utils/dongHoaDon.js` nạp thẳng file này. Phải ghi vào Ảnh hưởng và có ca máy chủ thật.
   - Đã gây: Ảnh hưởng vòng 0 thiếu đường này.
6. **NGUYÊN TẮC K4 (đề xuất).** "Số theo máy" có cả ở máy chủ: Node không đặt ngôn ngữ thì `toLocaleString()` ra "107,750". Sửa định dạng tiền thì grep cả `server/`.
   - Đã gây: vòng 0 chỉ grep `client/src` như phiếu ghi.
7. **NGUYÊN TẮC K1 (đề xuất).** Lý do hoãn phải đủ mọi đường. Câu máy chủ tới App thường cũng tới quầy và màn khách (`vouchers_xet` → `ChipVoucher`, `manKhach.js`). Hoãn thì phải ghi thành mục `## Câu hỏi` thật, không chỉ "→ Câu hỏi" trong dòng.
8. **NGUYÊN TẮC K3 (đề xuất).** Ca "dữ liệu đã lưu" phải TỰ GHI dữ liệu đó, không trông vào chữ gieo sẵn của kho thử.
   - Đã gây: B8 lần đầu xanh oan trên mã mới, vì kho thử không có chữ cũ (`seed: undefined` khi chạy trên gốc).
9. **NGUYÊN TẮC K3 (đề xuất).** Đột biến SỐNG có thể là đột biến tương đương. Khi đó hoặc khoá thêm hệ quả quan sát được, hoặc bỏ đoạn mã thừa; không nới mẫu kỳ vọng.
   - VS-A-MO-VO-HAN: thêm vế "chỉ còn nhịp 4 phút".
   - BV-A-BAM-DONG: đặt hạn lúc đóng là thừa, nên đã bỏ.
10. **NGUYÊN TẮC K2 (đề xuất).** Phép quét "gọi thiếu X" phải soi đúng nguy hiểm.
    - Đã gây: C4 lần đầu đỏ oan với `toLocaleString('sv-SE', { timeZone })`, cách dựng giờ ISO có chủ ý. Nguy hiểm thật là THIẾU ngôn ngữ, không phải khác vi-VN.
11. **BỎ.** Người gác chặn 12 lần (B-PHANTICH ×5, B-BIMAT-CHU ×2, GIT-LENH, CC-LA, B-CHUONGTRINH, B-CD-VITRI, B-CD) — đều là luật đã có, làm lại đúng cách hướng dẫn.
    - Bài cũ GIAODIEN5 D4j khoá nguyên văn dòng menu, nên mình đổi cách vá, không sửa bài.

## Báo cáo 7 mục — vòng 1 (CŨ — bản cuối ở cuối file)
```
VIỆC:        LOI-NHO-1 — Sửa 5 lỗi giao diện (màn khách ghép, chữ "Flash", định dạng tiền, "túi", trần tặng điểm) — CHƯA XONG: chờ ## Câu hỏi Câu 1
ĐÃ SỬA:      client/src/pages/ManKhach/MaGhep.jsx — hỏi mau 4 s khi khung mở hoặc quầy chưa ghép, tối đa 10 phút từ lần mở (effect [mo, moKhi])
             client/src/utils/hoaDon.js — chữ "Giảm Giờ vàng", nhãn, mẫu xem trước; CHU_MAC_DINH_CU + docChu đọc chữ mặc định cũ thành chữ mới
             client/src/components/InvoicePreview.jsx, pages/BanHang/BanHangMoi.jsx, server/routes/orders.js (câu lệch tổng) — chữ Giờ vàng
             Orders/Refunds/DiscountCodes/Reports/Customers/Settings.jsx, components/ViKhach.jsx, utils/api.js — dinhDangTien
             server/routes/{orders,damages,wallets,refunds,discount-codes}.js — 13 câu tiền toLocaleString('vi-VN')
             server/routes/reports.js — top_products thêm MIN(oi.unit) as unit; pages/Reports.jsx — {p.unit || 'phần'}, "phần"
             components/TangKhach.jsx — LoiO đỏ dưới ô + khoá Tặng / Gửi duyệt khi vượt trần; server/routes/rewards.js — GET /mau trả tran_diem = tranTang
             cong_cu/thu_KENH1b.js, thu_CHONGTRUNG1.js, thu_HD1.js — bài cũ theo hành vi phiếu đổi (LUAT §6.8–6.9)
BÀI THỬ:     cong_cu/thu_LOINHO1.js chạy trên gốc 3c117de → ĐỎ 21/35 (A1 A2 A6 A10 A11 · B1–B5 B7 B8 · C1 C3 C4 · D1–D3 · E1 E5 E8); trên HEAD → XANH 35/35.
             Bài cũ sửa: KENH1b U2, HD1 E6b, CHONGTRUNG1 V1/V3/V4/V5 đỏ trên gốc, xanh trên HEAD. Đột biến 41/41 BẮT. npm test --day-du 251/0.
ĐÃ RÀ K4:    grep "Flash" client/src → 0 chữ người thấy (B4); server/ còn 3 câu → Câu hỏi.
             grep "toLocaleString(|Intl.NumberFormat(" client/src → 0 thiếu vi-VN (C1); server/ → 0 thiếu ngôn ngữ (C4, đã sửa 13).
             grep "túi" Reports.jsx → 0; các màn khác: mặc định ô đơn vị gói (giữ). Tặng điểm tay: chỉ TangKhach.jsx (gắn ở Customers.jsx).
CHƯA KIỂM:   - Máy tính bảng thật + Render: "món kế tiếp lên màn khách" chỉ suy từ mã (thử tay A).
             - Hai quầy hai màn / thu hồi trên máy thật (máy chỉ dựa thu_MANKHACH1 xanh + hook không đổi).
             - Máy in thật, App KH thật vẽ "Giảm Giờ vàng"; ngôn ngữ thật của Node trên Render (đo ở máy này: en-US).
             - Đơn vị (unit) thật trong CSDL production (món SX cũ có thể khai 'túi' / 'gói').
             - 3 câu máy chủ còn "flash sale" (Câu hỏi 1). Số điểm không dấu chấm (Phát hiện 2).
             - thu_LOINHO1.js chưa nằm trong npm test (Phát hiện 5).
GIT:         (dòng cuối file — HEAD ĐÃ KIỂM; `git log --oneline -2` in trong câu trả lời)
BÀI HỌC:     KHOÁ 4 (1 đã làm, 3 đề xuất ngoài Phạm vi) · NGUYÊN TẮC 6 · BỎ 1 — chi tiết ở ## Bài học
```

## Cổng — lần 1 (75b8c7d1)
`node tu_chay/cong.js chay . 3c117dea^ HEAD viec/LOI-NHO-1` (HEAD 75b8c7d1, cây sạch) — nguyên các dòng ✗:
```
✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:

✗ CỔNG ĐỎ (CHẠY) — 1 lý do
```
Truy nguyên (K2): cổng chạy lệnh này với giới hạn 900 s (`tu_chay/cong.js` vòng A13, `timeout: 900000`). `spawnSync` quá giờ thì giết tiến trình, `status` = null; bộ kiểm chỉ in kết quả lúc xong → đầu ra RỖNG — khớp dòng ✗ trên.
Đo trên máy mây này (giờ tạo / sửa file kết quả): `npm test -- --day-du` = **1003 s**, `npm test` = 880 s. Cùng HEAD mã (69e0feca), chạy tay `--day-du` XANH:
PASS 251 · FAIL 0. Mọi phép khác của cổng (A11, A12, A16–A20 …) không báo ✗.
→ A13 đỏ vì máy mây chậm hơn trần thời gian của cổng, không phải phép kiểm hỏng. Khung đóng băng → không tự nới. Cổng trên GitHub (cong.yml, máy chạy riêng) sẽ đo lại.
Phát hiện 9: trên máy mây, `kiem_tra_truoc_khi_giao.js --day-du` đã vượt 900 s của A13 — chủ quán xem có nâng trần hay tách bộ kiểm khi mở lại khung.

HEAD ĐÃ KIỂM: 75b8c7d1

## Làm tiếp 22.12 — Câu hỏi 1 đã duyệt (`/lam-viec LOI-NHO-1 tiep`)
Bước 1: nhánh `viec/LOI-NHO-1`, cây sạch; hook mở phiên đã kéo e3ee6e11 → ff6e04e1. `git fetch origin viec/LOI-NHO-1`: HEAD ff6e04e1 · FETCH_HEAD ff6e04e1 (bằng nhau).
```
ff6e04e1 PHIEU: LOI-NHO-1 — chủ quán duyệt Câu hỏi 1 (HOP_DONG_API_KH.md, PHIEN_BAN 66)
e3ee6e11 LOI-NHO-1: kết quả cổng (A13 quá giờ 900 s trên máy mây, đo 1003 s) + HEAD ĐÃ KIỂM
75b8c7d1 LOI-NHO-1: nghiệm thu đếm từng mục, bài học, báo cáo 7 mục (chờ Câu hỏi 1)
```
LUAT_XAY_APP §9 (main #257): không đọc được ở máy này (người gác GIT-KEO chỉ cho fetch nhánh việc; `gh` bị B-CHUONGTRINH chặn) — theo câu tóm trong phiếu.
Kế hoạch: `ke_hoach.md` mục F. K4: phiếu kể 3 bài khoá `PHIEN_BAN: 65`, grep thấy 4 (thêm `thu_DIEMHESO3.js` A2) — sửa cả 4.

## Soát độc lập — vòng 2 (`/ra-soat`, agent general-purpose, 22.12) — chép nguyên văn
```
KHÔNG ĐẠT

Tóm tắt: phần code của vòng 2 đúng. Ba câu máy chủ đã ghi "Giờ vàng" và giữ nguyên mã. Hợp đồng đã lên v66, câu chép khớp code. 4 bài khoá PHIEN_BAN và V3-7e xanh trên HEAD. Ca B9–B13 đỏ trên bản chưa vá, và 9/9 đột biến mới bị bắt (mình đã chạy lại cả hai). Lý do KHÔNG ĐẠT:
- nhật ký v66 và thư App KH nói sai đường đi của câu ~871 (App thật ra thấy nguyên câu, không phải lời ngắn);
- hồ sơ chưa cập nhật sau vòng 2, chưa có kết quả --day-du và cổng cho HEAD cuối;
- nghiệm thu C còn số điểm không có dấu chấm hàng nghìn ở 4 chỗ (Phát hiện chỉ ghi 1).

LỖI TÌM ĐƯỢC:
1. HOP_DONG_API_KH.md:1285 (nhật ký v66) và viec/LOI-NHO-1/thu_app_kh.md:12 viết sai đường đi của câu ~871 — khuôn K1 (cùng câu sai ở trang_thai.md:23 mục Ảnh hưởng và ke_hoach.md mục F — K4).
   - Hồ sơ viết: câu voucher % lúc Giờ vàng ở orders.js:871 tới App chỉ dưới dạng "lời ngắn cũ … không đổi".
   - Code thật: App báo giá gọi taoDonGoc ở chế độ chiTinh+tinhThu (donApp.js:258). Dòng 869–872 trả 400 TRƯỚC dòng 1084. Sau đó baoGia chép nguyên câu vào `ma_giam_loi = { code: 'MA_KHONG_AP_DUNG', error: ct.body.error }` (donApp.js:276–280). Chú thích donApp.js:273 nói thẳng "mã % lúc Giờ vàng".
   - Chính hợp đồng cũng ghi điều này ở HOP_DONG_API_KH.md:882–885: MA_KHONG_AP_DUNG "(… / mã % lúc Giờ vàng)" — "App hiện `error` cho khách". Đường này chạy cho cả /gio/bao-gia lẫn POST /don (kiemVaBaoGia, donApp.js:321–331).
   - Kết luận: khách App đang thấy nguyên câu mới "Đang Giờ vàng — chỉ dùng được voucher/giảm giá kiểu TIỀN…". Lời ngắn (LY_DO_NGAN) chỉ là nhánh phiên hỏng.
   - Hành vi vẫn đúng ý chủ quán (chữ mới tốt hơn). Nhưng hợp đồng là nguồn sự thật của App, nên nhật ký v66 và thư phải sửa: câu 871 tới App nguyên văn qua `ma_giam_loi.error`.
2. viec/LOI-NHO-1/trang_thai.md chưa cập nhật sau vòng 2 — khuôn K1 ("sau mỗi vòng sửa cập nhật lại MỌI số").
   - :322 vẫn ghi "THIẾU: 3 câu máy chủ → Câu hỏi 1"; :338 và :370 "CHƯA XONG — chờ Câu hỏi 1".
   - :380 "Đột biến 41/41", :309 "35 đạt"; :381 "server/ còn 3 câu → Câu hỏi"; :388 phần CHƯA KIỂM vẫn liệt kê 3 câu.
   - :407 "HEAD ĐÃ KIỂM: 75b8c7d1".
   - Mục "Làm tiếp 22.12" (:409–417) chỉ có bước 1 và kế hoạch: không có bước 6, không có kết quả `npm test -- --day-du`, không có `cong.js chay` cho HEAD 772bb9f6, không có thử tay cho 2 câu mới.
3. Nghiệm thu C ("mọi số tiền / số điểm … dấu chấm hàng nghìn") chưa đủ — khuôn K4. Phát hiện 2 (trang_thai.md:265) chỉ nêu Customers.jsx (nay dòng 385). Grep còn số điểm in trần ở:
   - client/src/components/DoiQua.jsx:120 `{ds.diem} điểm`, :127 `{q.diem} điểm`;
   - client/src/components/DoiSoat.jsx:320 `${d.so_diem} điểm`;
   - client/src/pages/Customers.jsx:385 `{kh.points || 0}`.
   Cả 4 đều trong Phạm vi `client/src/**`, sửa rẻ. Lý do để sau ("không phải lỗi ngôn ngữ máy") không khớp chữ phiếu.
4. HOP_DONG_API_KH.md:4 `NGAY: 2026-12-20` không đổi khi lên v66 — khuôn K4 (đường song song của PHIEN_BAN). Tiền lệ: commit a9ab611f (DIEM-HESO-3, soát vòng 1) đổi NGAY khi lên v65. Không bài nào canh NGAY. Nhẹ.
5. cong_cu/thu_LOINHO1.js:43 hàm `sach` bỏ chú thích bằng regex `/\/\*[\s\S]*?\*\//` — khuôn K3 (phép quét có lỗ).
   - Regex này nuốt cả chuỗi có `/*`: `'image/*'` ở server/hoan/duong.js:75 che dòng 75→92; server/viec/duong.js:198 che 198→233; `'*/*'` ở server/index.js:80.
   - B9 (quét "flash") và C4 (quét toLocaleString) không quét các vùng đó. Đã đo: hôm nay trong vùng bị che có 0 "flash" và 0 toLocaleString, nên chưa gây xanh oan — nhưng phép có lỗ.
   - Thêm: B9 bỏ qua chuỗi không có khoảng trắng (vd `'Flash'`) và template nhiều dòng.
6. Dữ liệu cũ: server/routes/kh/nhapMaBill.js:58 lưu `ly_do_diem {code, error}` vào `nhap_kq`; :94 trả lại nguyên khi gửi lại (da_nhan_truoc) — khuôn K4 (bản chép đã lưu của câu). Đơn Giờ vàng có tiền thừa đã nhập mã trước v66 sẽ vẫn trả "Đơn có giảm Flash sale không được cộng điểm.". LUAT §6.6 bảo hiện đúng dữ liệu và ghi một dòng Phát hiện — chưa ghi. Rất nhẹ.

NGHI NGỜ:
- "Đang Giờ vàng — …" (orders.js:871, :1638) đọc hơi cụt; "Đang trong Giờ vàng" tự nhiên hơn. Chủ quán chỉ duyệt "đổi sang Giờ vàng", không duyệt câu cụ thể → hỏi chủ quán nếu muốn.
- thu_app_kh.md:9–10 ghi câu mới của `voucher_loi[].error` là câu trần. Thật ra `error` = "Voucher <mã>: …" (orders.js:1641); chỉ `vouchers_xet[].ly_do` là câu trần. Nhỏ.
- A "lần thêm món / thu tiền kế tiếp hiện ngay trên màn khách": vẫn chỉ suy từ code + thử tay, không có ca máy (máy đã ghi ở CHƯA KIỂM).
- B12 cắt mã nguồn donApp.js rồi chạy bằng `new Function` (thu_LOINHO1.js:328–332). Nếu đổi chỗ khai báo thì bài đỏ (an toàn), nhưng dễ vỡ — xem mục Đơn giản.

Trả lời 8 mục:
1. K3:
   - Chép bài bản HEAD vào nháp e3ee6e11 (trước vá 3 câu) và chạy: 36 đạt · 4 hỏng, đỏ đúng B9 B10 B11 B13 với câu cũ. B12 xanh là đúng ý (ca K5).
   - Trên HEAD: 40 · 0.
   - B9 kiểm mẫu nguy hiểm VẮNG MẶT (quét chuỗi); lỗ ở lỗi 5. B13 và B12 chạy hàm thật.
   - B10, B11 là kiểm có mặt, nhưng có vế vắng mặt đi kèm: B9, và `!/Flash sale không được cộng điểm/`. Marker suông không làm các ca này xanh.
   - Chạy 9 đột biến mới (`dot_bien.py <9 tên>`): đối chứng 40/0, BẮT 9/9 · SỐNG 0 · HỎNG 0 · LẠC 0.
   - Bài khoá PHIEN_BAN trên HEAD: GIOVANG1 67/0 · TANGTAY1 57/0 · DIEMHESO2 43/0 · DIEMHESO3 93/0 · VOUCHER2 195/0 (V3-7e ✓) · HOPDONG_KH 225/0 (v61b ✓). Đỏ trên gốc: theo bang_chung_do.txt:75–90; mình không chạy lại phần này.
2. K4:
   - Chữ "flash" người thấy ở server/: 0 chỗ còn lại, ngoài seed database.js:1223 (ngoài Phạm vi, có ngoại lệ) và log database.js:1310, orders.js:839.
   - Phân loại theo chữ câu lỗi: chỉ có donApp.js:103 LY_DO_NGAN; client không so chữ.
   - Bài khoá `PHIEN_BAN: 65`: grep ra 4 chỗ, đã sửa cả 4. GIAOMATAI1:293 so ≥ 28 nên không cần sửa. Bài khoá câu cũ: VOUCHER2 V3-7e đã sửa. CKNOIDUNG1:641 L14 dùng câu cũ làm đầu vào, vẫn xanh (Phát hiện 11).
   - Hợp đồng chép câu: chỉ dòng 144. Dòng 754/989/992/1080/1088 chỉ chép mã; dòng 89/98/817 là văn mô tả (Phát hiện 10).
   - Chưa xử lý: lỗi 3 (3 chỗ điểm ngoài Customers), lỗi 4 (NGAY), lỗi 6 (nhap_kq cũ), và mục Ảnh hưởng thiếu đường ma_giam_loi (lỗi 1).
3. K5: các luồng hợp lệ đi qua điều kiện mới:
   - App so mã: mã giữ nguyên (B10, B13; đột biến đổi mã bị bắt).
   - LY_DO_NGAN: câu 871 mới vẫn có chữ "voucher" → "vì mã giảm giá…" (B12 chạy thật). Câu 1638 đi theo mã VOUCHER_* → /voucher/i. Câu 1127 vẫn "không khớp tổng" và không có "voucher".
   - Báo giá App (ma_giam_loi): code MA_KHONG_AP_DUNG không đổi.
   - Đơn Giờ vàng vẫn 0 điểm (B13: 400). Voucher % vẫn bị chặn (V3-7e).
   - Không thấy chặn oan.
4. K1: lỗi 1 và lỗi 2. Phần còn lại của nhật ký v66 khớp code: endpoints ở kh/index.js:589/591, chữ 3 câu, mã.
5. Đường tiền: vòng 2 chỉ đổi chữ (diff e3ee6e11..HEAD trong server: 3 dòng chuỗi). Không trường tiền nào tin số client gửi. Không có tính năng tiền mới nên không cần quy tắc đối soát.
6. P1: vòng 2 không đổi client (`git diff 69e0feca HEAD -- client` rỗng). Lần build cuối 69e0feca đi sau lần sửa src cuối 8ac7cd1b; index.html trỏ index-BjkzUi0S.js. Mình không tự build để so băm được (`npx` bị chặn) → chờ `--day-du` của phiên chính.
7. Nghiệm thu: xem dòng dưới.
8. Đơn giản:
   - B12 (thu_LOINHO1.js:328–332): gọn hơn là thêm `lyDoNgan` vào module.exports của donApp.js (1 chữ, server/utils trong Phạm vi) rồi require, thay vì cắt nguồn + new Function.
   - 4 bài cũ khoá PHIEN_BAN bằng đúng số, nên mỗi lần lên phiên bản phải sửa 4+ bài. Bài cũ chỉ cần ≥ phiên bản của nó (như GIAOMATAI1:293), bài của việc hiện tại mới so bằng. Đây là đổi luật → chủ quán quyết (K3 hiện ghi "hằng số tất định thì so bằng").
   - Không thấy phần lan man ngoài mục tiêu.

NGHIỆM THU:    25/30 mục có bằng chứng · mục thiếu:
- (A) lần thêm món / thu tiền kế tiếp lên màn khách: không có ca máy, chỉ thử tay;
- (C) mọi số điểm có dấu chấm hàng nghìn: DoiQua.jsx:120,127 · DoiSoat.jsx:320 · Customers.jsx:385 (lỗi 3);
- (Ràng buộc) `npm test -- --day-du` + `node tu_chay/cong.js chay` ĐẠT trên HEAD cuối 772bb9f6: chưa có (cổng lần trước đỏ A13 vì quá giờ, ở 75b8c7d1);
- (Duyệt Câu 1) nhật ký v66 đúng: có nhưng sai về câu 871 (lỗi 1);
- (Duyệt Câu 1) thư thu_app_kh.md đúng: có nhưng sai cùng chỗ (lỗi 1).

Mục có bằng chứng:
- A ≤ 5 s: A1, A2, A10. A không mở kênh mới: diff chỉ MaGhep.jsx. A nhịp tắt / không tăng tải: A3, A3b, A4, A5, A11. A luồng cũ: A7–A9 + MANKHACH1/2b/2c (theo vòng 1).
- B chữ người thấy: B1–B4, B7–B13. B tên nội bộ giữ: B10, B13 + VS-B-DOI-MA-*. B chữ đã lưu / tự gõ: B5, B6, B8. B bài khoá danh sách chữ: HD1 E6/E6b.
- C ô nhập không đổi; C ca en-US: C2 + KENH1b U2.
- D đơn vị / "phần": D1–D3. D grep "túi": D2.
- E báo đỏ + khoá nút: E1, E5. E máy chủ vẫn chặn: E3, tangTay không đổi. E mọi vai đúng trần: E1, E5, E8. E trần đổi: E7.
- Ràng buộc: mục Ảnh hưởng (có, thiếu đường ma_giam_loi); không đổi tiền / DB; bài thử đỏ/xanh + VS/BV (50 tên, 9 mới đã chạy lại); thử tay (có cho A–E).
- Duyệt Câu 1: đổi 3 câu giữ mã (B9, B10, B13); hợp đồng sửa dòng chép câu (B11 + HOPDONG_KH v61b); PHIEN_BAN 66 cả hai chỗ (B11); 4 bài khoá + SỐ CA (bang_chung_do.txt:94–102, mình chạy xanh); ca quét server/ (B9).

CHƯA SOÁT ĐƯỢC:
- Không chạy `npm test -- --day-du` và `node tu_chay/cong.js chay` (phiên chính đang chạy; không chạy chồng). Không chạy lại 41 đột biến cũ, chỉ 9 tên mới.
- Không so băm client/dist với src: `npx vite build` bị người gác chặn (B-CHUONGTRINH).
- Không chạy lại đỏ-trên-gốc của 5 bài cũ (GIOVANG1, TANGTAY1, DIEMHESO2/3, VOUCHER2) — lấy theo bang_chung_do.txt; mình chỉ chạy xanh trên HEAD.
- Không đọc được LUAT_XAY_APP §9 (main #257): nhánh tách trước đó, file trong kho chỉ có §1–§8.
- Không thử App KH thật, máy tính bảng, máy in, Render (ngôn ngữ của Node trên Render chưa đo).
- Không đếm được số dòng `nhap_kq` cũ có câu "Flash sale" trên production.

BÀI HỌC:
- NGUYÊN TẮC K1 (KHUON_LOI): trước khi viết "câu X tới App / không tới App", lần MỌI đường của taoDon ra App: phiên hỏng (lyDoNgan), báo giá (ma_giam_loi / voucher_loi — baoGia chép nguyên `error`), POST /don. Đường báo giá đã bị bỏ sót ở cả kế hoạch, Ảnh hưởng, nhật ký hợp đồng và thư App.
- KHOÁ (bài thử, trong Phạm vi): một ca chạy THẬT báo giá App với mã % lúc Giờ vàng, khoá `ma_giam_loi = { code: 'MA_KHONG_AP_DUNG', error: <câu 871 mới> }`.
- KHOÁ (bài thử dùng chung): hàm bỏ chú thích để quét nguồn phải bỏ qua nội dung chuỗi (tách chuỗi trước, hoặc dùng bộ tách token). Regex `/\*…\*/` nuốt `'image/*'` và che 17–35 dòng (lỗi 5). Nên có một hàm quét chung trong cong_cu.
- KHOÁ (đề xuất cho thu_HOPDONG_KH, ngoài Phạm vi việc này): nhật ký có `- vN · <ngày>` mới nhất thì `NGAY:` phải bằng ngày đó (lỗi 4 lặp lại lỗi đã sửa ở DIEM-HESO-3).
- NGUYÊN TẮC K1: "làm tiếp" sau Câu hỏi phải cập nhật lại bảng nghiệm thu, báo cáo 7 mục, HEAD ĐÃ KIỂM và kết quả cổng — không chỉ thêm một mục kế hoạch ở cuối.
- Đề xuất (chủ quán quyết): bài cũ khoá PHIEN_BAN theo ≥ thay vì =, để mỗi lần lên phiên bản không phải sửa 4+ bài cũ. GIOVANG1, DIEMHESO2, DIEMHESO3 cũng không có trong `npm test` (cùng loại Phát hiện 5).
- Ghi chép từ trí nhớ: không có ghi chú nào (memory trống), nên không có điều nào trong báo cáo lấy từ trí nhớ.
```

## Vòng sửa 2 (22.12) — theo báo cáo soát vòng 2
| Lỗi soát | Sửa | Bài thử / đột biến |
|---|---|---|
| 1 câu ~871 tới App nguyên văn (`ma_giam_loi`) | Nhật ký v66 + `thu_app_kh.md` viết đúng ba đường (`ma_giam_loi.error`, `vouchers_xet[].ly_do`, `voucher_loi[].error` = "Voucher <mã>: …"); Ảnh hưởng + ke_hoach F đính chính | ca THẬT `thu_VOUCHER2.js` H3-GV (báo giá App, mã chung % lúc Giờ vàng) — đỏ trên gốc; BV-B-CAU-871-APP |
| 2 hồ sơ chưa cập nhật | mục cũ đổi tên "vòng 1 / CŨ"; nghiệm thu, bài học, báo cáo, cổng, HEAD ĐÃ KIỂM viết lại ở cuối file | — |
| 3 số điểm không dấu chấm | `dinhDangSo` (hoaDon.js; `dinhDangTien` = `dinhDangSo` + "đ") ở 13 chỗ + bill `soDiem` (giữ dấu "-") + ô mã `{diem}` | C5, C6, C7 (đỏ trên HEAD trước vá: 40 · 4) · BV-C-DIEM-DOIQUA · VS-C-DIEM-MAY · BV-C-DIEM-KHACH · BV-C-DIEM-BILL · VS-C-DIEM-DAU-TRU · VS-C-DIEM-MA |
| 4 `NGAY` hợp đồng | `NGAY: 2026-12-22` | (không bài canh — đề xuất KHOÁ ngoài Phạm vi, `## Bài học`) |
| 5 `sach` nuốt 'image/*' | "/*" chỉ là chú thích sau khoảng trắng / dấu code; giữ số dòng | S1 · VS-S-SACH-CU (hàm cũ → S1 đỏ) |
| 6 `nhap_kq` cũ | Phát hiện 15 (LUAT §6.6 — giữ đúng dữ liệu) | — |
| Đơn giản: B12 cắt nguồn | `donApp.js` xuất `lyDoNgan`; B12 gọi thẳng (dời vào phần máy chủ) | B12 · BV-B-XUAT-LYDO |
| Nghi ngờ: `voucher_loi[].error` | thư ghi "Voucher <mã>: " ghép trước câu | — |
| Đổi chữ BV-E-CHU (TangKhach dùng `dinhDangSo(tran)`) | neo đột biến theo chữ mới | BV-E-CHU BẮT |

Đột biến sau vòng sửa 2: `python3 viec/LOI-NHO-1/dot_bien.py` trên dd276c05 — **đối chứng XANH thu_LOINHO1 44/44 · thu_VOUCHER2 196/196 · 59 đột biến · BẮT 59 · SỐNG 0 · HỎNG 0 · LẠC 0.**
Bảng chỗ vá → đột biến (thêm vòng 2):
| Chỗ vá | Đột biến |
|---|---|
| C số điểm qua `dinhDangSo` (quầy + bill) | BV-C-DIEM-DOIQUA · VS-C-DIEM-MAY · BV-C-DIEM-KHACH · BV-C-DIEM-BILL · VS-C-DIEM-DAU-TRU · VS-C-DIEM-MA |
| B câu ~871 tới App (`ma_giam_loi`) · `lyDoNgan` xuất ra | BV-B-CAU-871-APP · BV-B-XUAT-LYDO |
| bài thử: hàm `sach` | VS-S-SACH-CU |

## Thử tay — thêm sau Câu hỏi 1 và soát vòng 2
- **B (3 câu máy chủ):** bật Giờ vàng cho một món → bán món đó, gõ một mã giảm kiểu % ở ô mã → quầy báo "Đang Giờ vàng — chỉ dùng được voucher/giảm giá kiểu TIỀN…".
  Khách có voucher % trong ví → chip voucher mờ, chữ dưới là "Đang Giờ vàng — …".
- **C (số điểm):** mở Khách › một khách có từ 1.000 điểm → ô Điểm hiện "1.250" (có dấu chấm); bấm Đổi quà → "khách có 1.250 điểm".
