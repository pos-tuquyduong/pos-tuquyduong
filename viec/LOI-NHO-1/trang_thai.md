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
18. Số điểm trong câu MÁY CHỦ vẫn in trần: `server/viec/tangTay.js:37` "Mỗi lần tặng tối đa ${tran} điểm" (ngoài Phạm vi — trần ≥ 1.000 thì câu máy chủ
    "1000" lệch chữ đỏ ở quầy "1.000"), `server/viec/tinh.js:94` (mô tả việc "Tặng N điểm", ngoài Phạm vi), `server/utils/doiQua.js:166`,
    `server/routes/signup-codes.js:287` (trong Phạm vi nhưng có thể ra `/api/kh` — đổi chữ trả App phải qua hợp đồng). Không sửa trong việc này; chat gom vào
    việc sau cùng hợp đồng.
19. Bill App (`GET /don/:ma` → `hoa_don[].phai`) đổi DẠNG số điểm "1250" → "1.250" (dongHoaDon nạp `client/src/utils/hoaDon.js`) — phiếu C buộc, đã ghi nhật ký v66 +
    thư App mục 3; chủ quán duyệt v66 cho "3 câu Giờ vàng", phần dạng số điểm chat báo lại chủ quán và App KH khi gộp.
20. `thu_VIQUA1.js` đỏ SẴN 58 · 2 (B4d, B5d) trên gốc 3c117dea và y hệt trên HEAD (soát vòng 3 chạy cả hai) — không do việc này; không nằm trong `npm test`.
21. Gọn hơn về sau (soát vòng 3 mục Đơn giản): `dinhDangSo` / `dinhDangTien` nằm trong module bill `utils/hoaDon.js` (Kho/chung.js, doiSoatDot.js, api.js nạp cả module
    chỉ để định dạng số) → dời ra một file số nhỏ khi gộp Phát hiện 3 (sửa C3 / C5b theo đường mới); `Settings.jsx:446` có thể dùng `dinhDangSo(tranTang)` để bỏ dòng
    miễn trừ C5; `DoiSoat.jsx` dòng tổng điểm dùng `toLocaleString('vi-VN')`, dòng từng đợt dùng `dinhDangSo` (cùng chữ ra); bill giữ hai kiểu dấu trừ như cũ
    ("−" Đổi quà, "-" dòng điểm).
22. `cong_cu/thu_LOINHO1.js` B9 (quét "flash" người thấy ở `server/`) chỉ soi chuỗi CÓ khoảng trắng và template MỘT dòng → chuỗi một từ (vd 'Flash') hay template nhiều
    dòng lọt. Hôm nay grep `server/` chuỗi một từ có "flash": chỉ tên module / khoá cài đặt / loại trang (soát vòng 3 đã chạy). Ghi CHƯA KIỂM.
23. B12 (ca K5 "lời ngắn không đổi") nay ĐỎ trên gốc vì gốc chưa xuất `lyDoNgan` (đường nối), không phải hành vi → ca không còn chứng minh "luồng cũ xanh trên gốc";
    soát vòng 3 đọc code gốc: câu cũ có chữ "voucher" → cùng lời ngắn.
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
| 2 hồ sơ chưa cập nhật | mục cũ đổi tên "vòng 1 / CŨ"; nghiệm thu, bài học, báo cáo, cổng, HEAD ĐÃ KIỂM SẼ viết ở cuối file sau --day-du + cổng (soát vòng 3 lỗi 3: bản 6e99e28f ghi "viết lại" khi chưa có — đã viết ở vòng sửa 4) | — |
| 3 số điểm không dấu chấm | `dinhDangSo` (hoaDon.js; `dinhDangTien` = `dinhDangSo` + "đ") ở 13 chỗ + bill `soDiem` (giữ dấu "-") + ô mã `{diem}` | C5, C6, C7 (đỏ trên HEAD trước vá: 40 · 4) · BV-C-DIEM-DOIQUA · VS-C-DIEM-MAY · BV-C-DIEM-KHACH · BV-C-DIEM-BILL · VS-C-DIEM-DAU-TRU · VS-C-DIEM-MA |
| 4 `NGAY` hợp đồng | `NGAY: 2026-12-22` | (không bài canh — đề xuất KHOÁ ngoài Phạm vi, `## Bài học`) |
| 5 `sach` nuốt 'image/*' (vế 1) | "/*" chỉ là chú thích sau khoảng trắng / dấu code; giữ số dòng | S1 · VS-S-SACH-CU (hàm cũ → S1 đỏ) |
| 5 B9 bỏ chuỗi một từ / template nhiều dòng (vế 2) | (bổ sung ở vòng sửa 4) KHÔNG sửa — ghi CHƯA KIỂM + Phát hiện 22 | — |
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

## Soát độc lập — vòng 3 (`/ra-soat`, agent general-purpose, 22.12) — chép nguyên văn
```
KHÔNG ĐẠT

Tóm tắt: phần code của vòng sửa 2 chạy đúng. `dinhDangSo` và `soDiem` của bill đúng, `lyDoNgan` đã xuất ra, ca H3-GV chạy thật, nhật ký v66 và thư App giờ nói đúng đường đi của câu ~871. Mình đã tự chạy lại bài thử và 10 đột biến mới. Vẫn KHÔNG ĐẠT vì còn một mục nghiệm thu C thiếu (một chỗ số điểm in trần, lại ghi sai đơn vị "đ") và hồ sơ ghi là đã viết những mục mà thật ra chưa có. Tất cả lỗi đều NHẸ. Theo LUAT §6.5, phiên chính làm vòng sửa 4 tại chỗ, không cần hỏi chủ quán.

LỖI TÌM ĐƯỢC:
1. client/src/pages/Settings.jsx:1563 — bảng Cài đặt › Kho quà, cột "Giá điểm" in `{r.points_cost} đ`. Số điểm in trần, không có dấu chấm (quà 1000 điểm hiện "1000 đ"), lại gắn đơn vị TIỀN "đ" cho một số điểm. Phiếu C ghi "mọi số tiền / số điểm". Hồ sơ vòng sửa 2 (Phát hiện 13: "13 chỗ + bill") coi như đã phủ hết, nhưng chỗ này lọt. Dòng này có từ gốc (blame 664679fc, 3c117dea:1562), nằm trong Phạm vi `client/src/pages/**` — K4 — NHẸ (chỉ hiển thị, không đổi cách tính).
2. cong_cu/thu_LOINHO1.js:367–377 (C5) — phép quét chỉ bắt mẫu `{…} điểm` / `${…} điểm`, tức là số đứng ngay trước chữ "điểm". Nên ca này mới xanh dù còn lỗi 1 (đuôi "đ"). Nó cũng không bắt số có nhãn đứng trước (kiểu "Điểm</div><b>{x}", chỉ ô Customers được C6 canh riêng) và biểu thức có ngoặc lồng. Thêm nữa, C5 cho qua chỉ cần biểu thức có TÊN `dinhDangSo(...)` (dòng 370). Một hàm `const dinhDangSo = (n) => String(n)` viết riêng trong file vẫn làm C5 xanh: đó là marker suông. C3 (dòng 362–364) có kiểm `import … from hoaDon` cho `dinhDangTien`, còn `dinhDangSo` ở 7 file thì không có phép kiểm import nào. Hôm nay cả 7 file đều import đúng (grep: DoiQua:9, DoiSoat:14, TangKhach:13, doiSoatDot:6, Customers:13, DonThu:9, Kho/chung:2). Tên ca C5 nói "đều qua dinhDangSo — không còn số trần", rộng hơn cái máy thật sự kiểm. Lỗi tên ca nói một đằng, máy kiểm một nẻo — K3 — NHẸ.
3. viec/LOI-NHO-1/trang_thai.md:534 (bảng Vòng sửa 2, hàng 2) ghi "nghiệm thu, bài học, báo cáo, cổng, HEAD ĐÃ KIỂM viết lại ở cuối file". Các dòng :323, :349, :377 trỏ tới "## Nghiệm thu — bản cuối", "## Bài học", "báo cáo 7 mục bản cuối". Ở HEAD 6e99e28f, file dừng ở :554 (mục "## Thử tay — thêm sau…"); `grep -n "^## "` cho thấy KHÔNG có mục nào trong số đó. HEAD ĐÃ KIỂM vẫn là 75b8c7d1 (:416). Đây chính là lỗi 2 của vòng 2 lặp lại. Nếu phiên chính định viết sau khi có --day-du và cổng thì câu ở :534 phải nói "sẽ viết", đừng nói "đã viết" — K1 — NHẸ.
4. cong_cu/thu_LOINHO1.js:308–318 (B9) — vế thứ hai của lỗi 5 vòng 2 chưa sửa, cũng không ghi lại. B9 vẫn bỏ qua chuỗi không có khoảng trắng (`/\s/.test(m[0])`, dòng 315) và template nhiều dòng (regex `` `[^`\n]*` ``). Bảng vòng sửa 2 hàng 5 chỉ nhắc `sach`. Hôm nay không có chỗ nào lọt: mình grep server/ chuỗi một từ có "flash", chỉ ra tên module, khoá cài đặt và loại trang — K3/K1 — NHẸ.

NGHI NGỜ:
- Bill App (`GET /don/:ma` → `hoa_don[].phai`) đổi dạng số điểm "1250" → "1.250", vì server/utils/dongHoaDon.js:13–15 import thẳng client/src/utils/hoaDon.js. Đây là thay đổi giá trị trả cho App, đã ghi vào nhật ký v66 (HOP_DONG_API_KH.md:1285) và thư thu_app_kh.md mục 3. Nhưng chủ quán duyệt v66 cho "3 câu sang Giờ vàng", chưa duyệt riêng phần dạng số điểm. Phiếu C buộc đổi, và LUAT §2 cho làm cùng PR, nên mình không xếp là lỗi. Chat nên báo chủ quán và App KH biết.
- Câu điểm ở máy chủ vẫn in số trần: server/viec/tangTay.js:37 `Mỗi lần tặng tối đa ${tran} điểm` (chữ đỏ ở quầy TangKhach.jsx:74 nay là `dinhDangSo(tran)`, nên với trần ≥ 1000 hai câu của cùng một luật lệch nhau); server/viec/tinh.js:94 (mô tả việc "Tặng N điểm" ở màn duyệt); server/utils/doiQua.js:166; server/routes/signup-codes.js:287. `server/viec/` nằm ngoài Phạm vi; hai file còn lại thì trong Phạm vi, nhưng có thể đi ra `/api/kh`. Nên ghi Phát hiện, đừng sửa vội.
- B12 (ca K5 "phải KHÔNG đổi") nay ĐỎ trên gốc vì gốc chưa xuất `lyDoNgan` (do đường nối), không phải do hành vi. Trên gốc, câu cũ vẫn có chữ "voucher" nên vẫn ra đúng lời ngắn. Hệ quả: ca này không còn chứng minh được "luồng cũ xanh trên gốc". Bằng chứng ghi thật thà (bang_chung_do.txt mục Soát vòng 2), nên chỉ nêu ở đây.
- A "lần thêm món / thu tiền kế tiếp hiện ngay trên màn khách" vẫn không có ca máy. Mình tính là có bằng chứng gián tiếp: A1 khoá việc `q.may` cập nhật trong 5 s, và BanHangMoi.jsx:177 `coManKhach` đọc cùng `manKhach.q`, :201 đẩy giỏ theo nó. Cộng thêm thử tay.
- thu_VIQUA1.js đỏ 58 · 2 (B4d, B5d) trên HEAD và đỏ y hệt trên gốc 3c117dea (mình đã chạy cả hai), nên không do việc này. Phát hiện chưa ghi (cùng loại Phát hiện 14). Bài này không nằm trong kiem_tra_truoc_khi_giao.js.

NGHIỆM THU:    32/33 mục có bằng chứng · mục thiếu: (C) "mọi số điểm hiện ra có dấu chấm hàng nghìn": Settings.jsx:1563 (lỗi 1)
Chi tiết từng mục:
- A ≤ 5 s: A1, A2, A10 ✓ · cách đơn giản / không mở kênh mới: diff chỉ đụng MaGhep.jsx ✓ · nhịp tắt khi rời màn: A3, A3b ✓ · không tăng tải khi đã ghép: A4, A5, A11 ✓ · thêm món / thu tiền lên màn khách: gián tiếp (xem NGHI NGỜ) ✓ · luồng cũ: A7, A8, A9 + MANKHACH theo vòng 1 ✓
- B chữ người thấy: B1–B4, B7, B9–B13 ✓ · tên nội bộ giữ: B10, B13 ✓ · chữ mặc định + đã lưu cũ: B5, B8 ✓ · không ghi đè chữ tự gõ: B6 ✓ · bài khoá danh sách chữ: HD1 E6/E6b ✓
- C tiền vi-VN: C1, C3, C4 ✓ · số điểm ✗ (lỗi 1) · MỘT hàm: C3, C7 ✓ · ô nhập không đổi ✓ · ca en-US: C2 ✓
- D đơn vị / "phần": D1–D3 ✓ · grep "túi": D2 ✓
- E báo đỏ + khoá nút: E1, E5 ✓ · máy chủ vẫn chặn: E3 ✓ · mọi vai: E1, E5, E8 ✓ · trần đổi: E7 ✓
- Ràng buộc: mục Ảnh hưởng ✓ (đã đính chính đường ma_giam_loi, trang_thai.md:23) · không đổi tiền / DB ✓ · đỏ / xanh + BV/VS ✓ (59 đột biến; mình chạy lại 10 tên mới: BẮT 10/10, đối chứng 44/0 · 196/0) · thử tay ✓ · (--day-du + cổng: đang chờ, không tính)
- Duyệt Câu hỏi 1: 3 câu đổi, giữ mã (B9, B10, B13) ✓ · hợp đồng dòng 144 + nhật ký + PHIEN_BAN 66 ở cả hai chỗ (B11) ✓ · 4 bài khoá + SỐ CA ✓ · thu_app_kh.md đúng ba đường ✓ · ca quét server/ (B9) ✓

Trả lời 8 mục:
1. K3:
   - Mình chạy thu_LOINHO1 trên HEAD: 44 đạt · 0 hỏng. Chép bài vào cây gốc (scratchpad/goc) rồi chạy: 15 đạt · 29 hỏng; C5, C6, C7, B12 đều đỏ, khớp bang_chung_do.txt.
   - thu_VOUCHER2 trên gốc: 194 · 2 (H3-GV đỏ với câu "Đang flash sale…", V3-7e đỏ); trên HEAD 196 · 0.
   - C7 chạy THẬT `dinhDangSo` và `dungHoaDon`, có vế vắng mặt `!/1250|1500/`. H3-GV chạy thật báo giá App. S1 tự thử hàm `sach`, và VS-S-SACH-CU bắt được hàm cũ.
   - Lỗ: C5 chỉ kiểm theo tên và theo đuôi "điểm" (lỗi 2). B9 còn lỗ (lỗi 4).
   - Phần `sach` mới: mình grep chuỗi có " /*" hay "(/*" trong server/ và client/src, toàn là chú thích thật, không có chuỗi nào bị nuốt.
2. K4:
   - Số điểm in trần trong client/src: còn 1 chỗ ngoài phép quét, Settings.jsx:1563. Settings.jsx:446 (`String(tranTang).trim()`, nhắc lại chữ vừa gõ) đã được miễn có ghi lý do.
   - Số điểm ở máy chủ: 4 chỗ (NGHI NGỜ).
   - Đường câu lỗi tới App:
     - ~871: ma_giam_loi (H3-GV), phiên hỏng lyDoNgan (B12), POST /don dùng chung kiemVaBaoGia (donApp.js:320–331).
     - ~1638: V3-7e.
     - nhanDiem: B13. nhap_kq cũ: Phát hiện 15.
     - SO_DU_KHONG_DU được chuanLoi đổi thành VI_KHONG_DU (donApp.js:242), nên câu tiền "Khả dụng: X đ" không tới App. Câu trong Ảnh hưởng hàng C đứng vững.
   - Còn 62 lời gọi `toLocaleString('vi-VN')` và 19 formatter `const tien = …` cục bộ, cùng `hoanTien.js:9 tien` (có từ trước) làm đúng việc của `dinhDangTien`. Chữ ra vẫn đúng, nhưng chưa thật sự là "MỘT hàm".
3. K5:
   - `dinhDangSo`: null hoặc undefined ra "0" (trước là `|| 0`, giữ nguyên ý); số âm ra "−50" (kh.points âm có thể có, màu vẫn so `kh.points > 0`); chuỗi rác ra "0"; số lẻ được làm tròn (diem_uoc có "~").
   - Bill: co_dau âm vẫn in "-50" như cũ (C7).
   - TangKhach.jsx:42 `moTaQua` làm tròn "12.5" thành "13" ở tiêu đề hộp PIN, nhưng form không có noValidate và ô có `min=1 step=1` (dòng 67, 73), nên trình duyệt chặn trước; máy chủ cũng chặn số không nguyên (viec/tinh.js:131). Không có luồng hợp lệ nào bị chặn oan.
4. K1:
   - Lỗi 3 (hồ sơ ghi đã viết nhưng chưa có).
   - Nhật ký v66 khớp code: câu ở orders.js:871 và :1638, nhanDiem.js; dongHoaDon chỉ dẹt `to.diem` (:53), ô mã không vào hoa_don nên đúng là "phai".
   - Phát hiện 13 ("13 chỗ") đếm theo dòng: 13 dòng, 14 lời gọi. Không sai đáng kể.
5. Đường tiền: diff máy chủ của cả nhánh chỉ có chuỗi chữ, `toLocaleString('vi-VN')`, `MIN(oi.unit)`, `tran_diem: tranTang()` và export `lyDoNgan`. `du()` của TangKhach vẫn gửi `Number(nhap.so_diem)`. Không trường tiền nào tin số client gửi, không đổi phép tính tiền hay điểm nào.
6. P1: lần sửa src cuối là 407b9603; build là fbfba212, commit con của nó. index.html trỏ index-CTSGcvA3.js. Bundle đã có `Gt(e).replace("−","-")` (chính là soDiem). Mình không tự build để so băm được.
7. Nghiệm thu: xem trên.
8. Đơn giản:
   - (a) `dinhDangSo` là hàm số chung mà lại nằm trong module bill (hoaDon.js:157), nên Kho/chung.js:2 và doiSoatDot.js:6 phải import cả module hoá đơn chỉ để định dạng số. Gọn hơn: để ở một file nhỏ `utils/so.js`, hoặc cạnh `soViet` trong soLuong.js. Nhưng dời đi là phải sửa C3 (đang khoá import từ hoaDon), nên ghi Phát hiện, đừng làm trong phiếu này.
   - (b) Settings.jsx:446 dùng `dinhDangSo(tranTang)` thì bỏ được dòng miễn trừ ở thu_LOINHO1.js:372.
   - (c) DoiSoat.jsx:318 và :321: trong cùng một khối, số điểm gộp dùng `toLocaleString('vi-VN')`, còn số từng dòng dùng `dinhDangSo`. Nên dùng một cách.
   - (d) Trong cùng mục điểm của bill: hoaDon.js:290 in dấu "−" (U+2212) cho Đổi quà, còn `soDiem` ở :164 ép về "-". Hai kiểu dấu trừ, nhưng giữ đúng như bill cũ.
   - Không thấy phần nào lan ra ngoài mục tiêu của phiếu.

CHƯA SOÁT ĐƯỢC:
- `npm test -- --day-du` và `node tu_chay/cong.js chay` cho HEAD cuối: phiên chính đang chạy, mình không chạy chồng.
- Không so băm client/dist với src (không build được).
- Không chạy lại 49 đột biến cũ, chỉ 10 tên mới.
- Không dựng cây 772bb9f6 / b6d8b17c để tự kiểm con số "40 · 4 trước vá vòng 2"; mình dựa vào gốc 3c117dea và đột biến.
- Không đọc được LUAT_XAY_APP §9 (file trong kho chỉ có §1–§8).
- Không thử App KH thật, máy tính bảng, máy in, Render.
- Bài cũ mình chạy thêm trên HEAD, đều xanh: DIEMMON1 33/0 · KH1 158/0 · NAP1 91/0 · P20 180/0 · DIEMHESO2 43/0. VIQUA1 58/2 đỏ sẵn trên gốc.

BÀI HỌC:
- KHOÁ (bài thử, trong Phạm vi): ca quét số điểm phải neo theo TRƯỜNG điểm (points, diem, so_diem, points_cost…) đi ra JSX, không neo theo chữ đuôi "điểm". Thêm kiểm import `dinhDangSo` từ utils/hoaDon cho mọi file dùng nó, như C3 đang làm cho `dinhDangTien`. Nếu có thì đã bắt được Settings.jsx:1563 và lỗ marker suông.
- NGUYÊN TẮC K3 (KHUON_LOI): phép quét kiểu "không còn X trần" phải liệt kê rõ các dạng nó KHÔNG phủ (nhãn đứng trước, đơn vị khác, ngoặc lồng) ngay trong tên ca, hoặc trong CHƯA KIỂM.
- NGUYÊN TẮC K1: bảng vòng sửa chỉ ghi "đã viết" khi mục đó có thật trong commit. Việc còn chờ (--day-du, cổng, báo cáo 7 mục) thì ghi "sẽ viết sau …". Lỗi 2 của vòng 2 đã lặp lại ở vòng 3.
- NGUYÊN TẮC K4: khi sửa một lỗi người soát báo theo nhiều vế (lỗi 5 vòng 2 có 2 vế), bảng vòng sửa phải có MỘT dòng cho từng vế: hoặc sửa, hoặc ghi Phát hiện.
- Không có điều nào trong báo cáo này lấy từ trí nhớ (bộ nhớ của kho trống).
```

## Vòng sửa 4 (22.12) — LUAT §6.5: hết 3 vòng, lần soát cuối chỉ còn lỗi NHẸ → sửa đúng các lỗi lần soát nêu, chat soát thay
| Lỗi soát vòng 3 | Sửa | Bài thử / đột biến |
|---|---|---|
| 1 Kho quà "Giá điểm" `{r.points_cost} đ` | `Settings.jsx` → `{dinhDangSo(r.points_cost)} điểm` (import cùng dòng `dinhDangTien`) | C8 + C5 (đỏ trên HEAD 158a464b và trên gốc) · BV-C-DIEM-KHOQUA · VS-C-DIEM-KHOQUA-DON-VI |
| 2 C5 chỉ bắt đuôi "điểm", marker suông theo tên | C5 bắt thêm trường điểm (points/diem/so_diem/points_cost) in kèm "đ"; tên ca nói rõ phần KHÔNG phủ (nhãn đứng trước — C6 canh riêng ô Khách, ngoặc lồng); C5b: mọi file gọi `dinhDangSo` phải import từ `utils/hoaDon` | C5b đỏ trên gốc · VS-C-SO-TU-VIET (hàm cùng tên tự viết → C5b đỏ) |
| 3 hồ sơ ghi "đã viết" khi chưa có | dòng bảng vòng sửa 2 sửa thành "SẼ viết …"; mục cuối (Nghiệm thu — bản cuối, Bài học, Báo cáo 7 mục — bản cuối, Cổng — lần 2, HEAD ĐÃ KIỂM) viết dưới đây | — |
| 4 B9 vế 2 | KHÔNG sửa — Phát hiện 22 + CHƯA KIỂM; bảng vòng sửa 2 thêm dòng vế 2 | — |
| Nghi ngờ (máy chủ, bill App, VIQUA1, B12, Đơn giản) | Phát hiện 18–21, 23 | — |

## Bước 6 lần cuối (vòng sửa 4 — mã 3e8d1f4e, dist 8d37ca65)
- `node cong_cu/thu_LOINHO1.js` → 46 đạt · 0 hỏng; trên gốc 15 · 31. `thu_VOUCHER2.js` 196 · 0 (gốc 194 · 2).
- Bài cũ đọc file vừa sửa: DOIDIEM1 65/0 · DIEMHESO3 93/0 · KHODONVI2 128/0 · DONTHU2 142/0 · TANGTAY1 57/0 · HD1 161/0 · DOIQUATAT1 28/0 · BAO1a 110/0 · KHSDT1 95/0 ·
  GIOVANG1 67/0 · DIEMHESO2 43/0 · HOPDONG_KH 225/0 (chạy ở vòng sửa 2 — vòng 4 chỉ đổi một dòng Settings.jsx, không bài cũ nào đọc dòng đó: grep `points_cost}` cong_cu → chỉ thu_LOINHO1).
- `(cd client && npm run build)` → dist 8d37ca65; `npm test -- --day-du` (chạy trên mã 3e8d1f4e + dist 8d37ca65) → **PASS 251 · FAIL 0 · CẢNH BÁO 2** (2 cảnh báo có từ trước).
- Đột biến: `python3 viec/LOI-NHO-1/dot_bien.py` trên 8d37ca65 — đối chứng XANH thu_LOINHO1 46/46 · thu_VOUCHER2 196/196 · **62 đột biến · BẮT 62 · SỐNG 0 · HỎNG 0 · LẠC 0**. Tên mới vòng 4: BV-C-DIEM-KHOQUA · VS-C-DIEM-KHOQUA-DON-VI · VS-C-SO-TU-VIET (bảng chỗ vá: Kho quà "Giá điểm" → 2 tên đầu; import dinhDangSo → tên cuối).

## Thử tay — thêm (vòng sửa 4)
- **C (Kho quà):** Cài đặt › Kho quà → cột "Giá điểm" ghi "1.000 điểm" (trước "1000 đ").

## Nghiệm thu — bản cuối (đếm lại sau vòng sửa 4)
| Mục phiếu | Bằng chứng |
|---|---|
| A — ghép xong ≤ 5 s quầy hiện "Đã ghép", huy hiệu, không tải lại | A1, A2, A10 (đỏ trên gốc) |
| A — lần thêm món / thu tiền kế tiếp hiện trên màn khách | Gián tiếp: A1 khoá `q.may` cập nhật trong 5 s; `BanHangMoi.jsx` `coManKhach` đọc cùng `manKhach.q` và đẩy giỏ theo nó. Không có ca máy riêng → thử tay A3, CHƯA KIỂM |
| A — cách đơn giản, không mở kênh mới | diff A chỉ `MaGhep.jsx`, máy chủ không đổi |
| A — nhịp tắt khi rời màn, không tăng tải khi đã ghép | A3, A3b, A4, A5, A11 |
| A — luồng hợp lệ không đổi | A7, A8, A9; thu_MANKHACH1 / 2b / 2c xanh (npm test) |
| B — mọi chữ người thấy là "Giờ vàng" (quầy + máy chủ) | B1–B4, B7, B8; máy chủ: B9 (quét `server/`), B10 (2 câu orders.js), B13 (`tinhDiemNhanMa` thật); App báo giá: thu_VOUCHER2 H3-GV, V3-7e |
| B — tên trường / khoá / mã / cửa nội bộ giữ nguyên | B10, B13 + VS-B-DOI-MA-VOUCHER, VS-B-DOI-MA-DIEM, VS-B-871-MAT-VOUCHER |
| B — chữ đã lưu bằng mặc định cũ → chữ mới, chữ tự gõ giữ nguyên | B5, B6, B8, HD1 E6 / E6b |
| C — mọi số tiền theo vi-VN, MỘT hàm chung | C1, C3, C4, C7; KENH1b U2; CHONGTRUNG1 V1–V5 |
| C — mọi số điểm có dấu chấm hàng nghìn | C5 (đuôi "điểm" + trường điểm kèm "đ"), C5b (import), C6 (ô Điểm thẻ khách), C7 (bill thật), C8 (Kho quà) |
| C — ô nhập không đổi cách nhập | `ViKhach.jsx` / `TangKhach.jsx` input giữ nguyên |
| C — ca máy en-US vẫn "107.750đ" | C2, KENH1b U2 |
| D — đơn vị món hoặc "phần", grep "túi" màn khác | D1–D3 |
| E — báo đỏ dưới ô, khoá Tặng / Gửi duyệt khi vượt | E1, E5 |
| E — máy chủ vẫn chặn | E3; `server/viec/tangTay.js` không đổi |
| E — mọi vai thấy đúng trần | E1, E5, E8 |
| E — trần đổi ở Cài đặt → mở lại hộp thấy trần mới | E7, E8 |
| Ràng buộc — mục Ảnh hưởng | `## Ảnh hưởng` (đã đính chính đường `ma_giam_loi` và số điểm) |
| Ràng buộc — không đổi tiền / điểm / ví / DB / `/api/kh` (ngoài hợp đồng đã duyệt) | diff máy chủ: chuỗi chữ, `toLocaleString('vi-VN')`, `MIN(oi.unit)`, `tran_diem`, export `lyDoNgan` (soát vòng 3 mục 5) |
| Ràng buộc — bài thử đỏ/xanh + VS-/BV- | `bang_chung_do.txt` (SỐ CA 9 bài); đột biến ở `## Bước 6 lần cuối (vòng sửa 4)` |
| Ràng buộc — `npm test -- --day-du`, `cong.js chay`, thử tay | --day-du PASS 251 · FAIL 0; cổng: `## Cổng — lần 2`; thử tay: 3 mục `## Thử tay` |
| Duyệt Câu 1 — đổi 3 câu, giữ mã | B9, B10, B13 + 3 đột biến BV-B-CAU-* |
| Duyệt Câu 1 — hợp đồng: dòng chép câu, nhật ký, PHIEN_BAN 66 | B11 + HOPDONG_KH v61b; BV-B-HOP-DONG-CAU, VS-B-PHIEN-BAN-MOT-CHO, VS-B-NHAT-KY |
| Duyệt Câu 1 — bài khoá PHIEN_BAN + SỐ CA | GIOVANG1 C24, TANGTAY1 N5d, DIEMHESO2 A4, DIEMHESO3 A2 (đỏ gốc, xanh HEAD) |
| Duyệt Câu 1 — thư App KH | `viec/LOI-NHO-1/thu_app_kh.md` (ba đường câu voucher %, mã giữ, số điểm bill) |
| Duyệt Câu 1 — ca quét `server/` không còn "flash sale" người thấy | B9 (giới hạn: Phát hiện 22) |

**Đếm:** 26 mục — 25 có bằng chứng máy, 1 mục bằng chứng gián tiếp + thử tay (A — món kế tiếp lên màn khách). Không mục nào thiếu.

## Bài học
1. **KHOÁ (đã làm, trong Phạm vi):**
   - B4 / C4 / HD1 E6 (vòng 1);
   - B9–B13, H3-GV ở thu_VOUCHER2 (câu tới App chạy THẬT báo giá), S1 tự thử hàm `sach` (vòng 2);
   - C5 bắt trường điểm kèm "đ" + C5b import `dinhDangSo` + C8 (vòng 4).

   Lý do: mỗi lần người soát bắt được một lỗ, lỗ đó thành một ca có đỏ trên gốc + đột biến.
2. **KHOÁ (đề xuất, ngoài Phạm vi `tu_chay/`, khung đóng băng):** cổng kiểm `trang_thai.md`. Hồ sơ trỏ tới mục "## X" / "→ Câu hỏi" thì mục đó phải có.
   - Ca đỏ: vòng 0 (dòng "→ `## Câu hỏi`" không có mục); bản 6e99e28f (trỏ "## Nghiệm thu — bản cuối" chưa có).
3. **KHOÁ (đề xuất, ngoài Phạm vi):** `thu_HOPDONG_KH.js` — `NGAY:` phải bằng ngày của dòng nhật ký `- vN ·` mới nhất.
   - Ca đỏ: bản a32f250b (v66 ngày 22.12, NGAY 20.12); trước đó DIEM-HESO-3.
4. **KHOÁ (đề xuất, ngoài Phạm vi):** đăng ký `thu_LOINHO1.js`, `thu_VOUCHER2.js`, `thu_GIOVANG1.js`, `thu_DIEMHESO2/3.js` vào `kiem_tra_truoc_khi_giao.js`.
   - Ca: gỡ vá A / B vẫn xanh `npm test`.
5. **KHOÁ (đề xuất, ngoài Phạm vi):** bộ kiểm báo rõ "kho nông" trước khi chạy (BH2 G1, SAOLUUDEM1 B3, NDAPI1 A2 đỏ oan).
6. **NGUYÊN TẮC K1 (đề xuất `KHUON_LOI.md`):** viết "câu X tới App / không tới App" thì lần MỌI đường của taoDon ra App: phiên hỏng (`lyDoNgan`), báo giá (`ma_giam_loi` / `voucher_loi` — `baoGia` chép nguyên `error`), `POST /don`.
   - Đã gây: kế hoạch, Ảnh hưởng, nhật ký v66 và thư App vòng 2 cùng viết sai câu ~871 (soát vòng 2 lỗi 1).
7. **NGUYÊN TẮC K1 (đề xuất):** bảng vòng sửa / hồ sơ chỉ ghi "đã viết" khi mục có thật trong commit; việc chờ thì ghi "SẼ …". "Làm tiếp" sau Câu hỏi phải cập nhật lại nghiệm thu, báo cáo, HEAD ĐÃ KIỂM, cổng.
   - Đã gây: lỗi 2 vòng 2 lặp thành lỗi 3 vòng 3.
8. **NGUYÊN TẮC K3 (đề xuất):** phép quét "không còn X trần" phải nêu rõ dạng KHÔNG phủ ngay trong tên ca. Neo theo TRƯỜNG dữ liệu (points, diem…) chứ không theo chữ đuôi. Cho qua theo TÊN hàm thì phải kiểm thêm import.
   - Đã gây: C5 xanh khi Kho quà in "{r.points_cost} đ" (soát vòng 3 lỗi 1–2).
9. **NGUYÊN TẮC K4 (đề xuất):** lỗi người soát báo có nhiều vế thì bảng vòng sửa ghi MỘT dòng cho từng vế (sửa hoặc Phát hiện).
   - Đã gây: lỗi 5 vòng 2 vế B9 bị bỏ lặng.
10. **NGUYÊN TẮC K4 (đề xuất):** sửa `client/src/utils/hoaDon.js` là sửa luôn bill App (dongHoaDon nạp thẳng) → Ảnh hưởng + hợp đồng; "số theo máy" có cả ở `server/`. (Gộp bài học 5–6 vòng 1.)
11. **NGUYÊN TẮC K3 (giữ từ vòng 1):**
    - ca dữ liệu đã lưu phải tự ghi dữ liệu;
    - đột biến SỐNG tương đương thì khoá hệ quả hoặc bỏ mã thừa;
    - phép quét soi đúng nguy hiểm (C4 lần đầu đỏ oan `sv-SE`).
12. **BỎ:** người gác chặn ~20 lần qua hai phiên, đều là luật có sẵn; làm lại đúng cách hướng dẫn.
    - Ví dụ: B-PHANTICH, B-BIMAT-CHU, CC-LA (memory, WrapUp), GIT-KEO (fetch main), B-CHUONGTRINH (gh, for, npx), SED-I, B-CD-VITRI, G0-NGOAI (ghi ngoài nháp).
    - Tên ca trùng H3c ở VOUCHER2 → đổi H3-GV (một lần).

## Báo cáo 7 mục — bản cuối
```
VIỆC:        LOI-NHO-1 — Sửa 5 lỗi giao diện (màn khách ghép, chữ "Flash" → "Giờ vàng", định dạng tiền / điểm, "túi", trần tặng điểm) + Câu hỏi 1 đã duyệt
             (3 câu máy chủ "Giờ vàng", hợp đồng /api/kh v66)
ĐÃ SỬA:      client/src/pages/ManKhach/MaGhep.jsx — hỏi mau 4 s khi khung mở / quầy chưa ghép, tối đa 10 phút (A)
             client/src/utils/hoaDon.js — chữ "Giảm Giờ vàng" + docChu đọc chữ mặc định cũ (B); dinhDangSo / dinhDangTien MỘT hàm, soDiem bill (C)
             InvoicePreview.jsx, BanHangMoi.jsx — chữ Giờ vàng; server/routes/orders.js ~871 + ~1638, server/utils/nhanDiem.js:31 — 3 câu "Giờ vàng", GIỮ mã (B)
             HOP_DONG_API_KH.md — dòng chép câu DON_FLASH_KHONG_DIEM, PHIEN_BAN 66 (2 chỗ), NGAY 2026-12-22, nhật ký v66; viec/LOI-NHO-1/thu_app_kh.md (thư App KH)
             Orders/Refunds/DiscountCodes/Reports/Customers/Settings.jsx, ViKhach.jsx, utils/api.js — dinhDangTien; server/routes/* 13 câu tiền toLocaleString('vi-VN') (C)
             DoiQua, DoiSoat, doiSoatDot, DonThu, Customers (ô Điểm), TangKhach, Kho/chung, Settings (Kho quà "Giá điểm") — số điểm qua dinhDangSo (C)
             server/routes/reports.js MIN(oi.unit) + Reports.jsx {p.unit || 'phần'} (D)
             TangKhach.jsx — chữ đỏ dưới ô + khoá Tặng / Gửi duyệt khi vượt trần; server/routes/rewards.js GET /mau trả tran_diem (E)
             server/utils/donApp.js — xuất lyDoNgan (bài thử gọi thật, không đổi hành vi)
             Bài cũ theo hành vi đã duyệt đổi: KENH1b U2, HD1 E6b, CHONGTRUNG1 V1/V3–V5, GIOVANG1 C24, TANGTAY1 N5d, DIEMHESO2 A4, DIEMHESO3 A2, VOUCHER2 V3-7e (+ ca mới H3-GV)
BÀI THỬ:     cong_cu/thu_LOINHO1.js trên gốc 3c117dea → ĐỎ 31/46 (A1 A2 A6 A10 A11 · B1–B5 B7–B13 · C1 C3–C8 C5b · D1–D3 · E1 E5 E8); trên HEAD → XANH 46/46.
             thu_VOUCHER2 gốc 194·2 (H3-GV, V3-7e) → HEAD 196/0; 4 bài PHIEN_BAN + KENH1b/HD1/CHONGTRUNG1 đỏ gốc, xanh HEAD (bang_chung_do.txt, SỐ CA 9 bài).
             Đột biến 62/62 BẮT (đối chứng 46/46 · 196/196). npm test -- --day-du PASS 251 · FAIL 0 · CẢNH BÁO 2.
ĐÃ RÀ K4:    "Flash" người thấy: client/src 0 (B4); server/ 0 ngoài seed database.js (ngoài Phạm vi, Phát hiện 1) và log (B9).
             toLocaleString / Intl thiếu ngôn ngữ: client/src 0 (C1), server/ 0 (C4, đã sửa 13). Số điểm "{…} điểm" + trường điểm kèm "đ": 0 (C5); import dinhDangSo đủ (C5b).
             Bài khoá PHIEN_BAN 65: 4 chỗ, sửa cả 4. Đường câu ~871 tới App: ma_giam_loi (H3-GV), lyDoNgan (B12), POST /don chung kiemVaBaoGia.
CHƯA KIỂM:   - Máy tính bảng thật + Render: "món kế tiếp lên màn khách" chỉ gián tiếp (A1 + mã BanHangMoi) + thử tay A3.
             - Máy in thật; App KH thật vẽ câu mới / số điểm "1.250" trong hoa_don[]; ngôn ngữ thật của Node trên Render (máy này en-US).
             - Đơn vị (unit) thật trong CSDL production; số dòng nhap_kq cũ còn câu "Flash sale" (Phát hiện 15).
             - B9 không soi chuỗi một từ / template nhiều dòng (Phát hiện 22). C5 không phủ số có nhãn đứng trước (trừ ô Khách — C6) và ngoặc lồng.
             - Câu điểm ở máy chủ còn số trần (Phát hiện 18). thu_LOINHO1 / VOUCHER2 / GIOVANG1 / DIEMHESO2-3 không nằm trong npm test (Phát hiện 5, 16).
             - Cổng A13 đỏ vì quá trần 900 s trên máy mây (không in kết quả) — xem ## Cổng — lần 2; cổng GitHub đo lại.
             - Không đọc được LUAT_XAY_APP §9 (main #257) từ máy này — làm theo tóm tắt của phiếu.
GIT:         (in `git log --oneline -2` trong câu trả lời; HEAD ĐÃ KIỂM ở dòng cuối)
BÀI HỌC:     KHOÁ 5 (1 đã làm, 4 đề xuất ngoài Phạm vi) · NGUYÊN TẮC 6 · BỎ 1 — chi tiết ở ## Bài học
```

## Cổng — lần 2 (1ed5e693)
`node tu_chay/cong.js chay . 3c117dea^ HEAD viec/LOI-NHO-1` (HEAD 1ed5e693, cây sạch) — nguyên các dòng ✗:
```
✗ [A13] `npm test` đỏ:
> pos-system-turso@2.3.0 test
> node kiem_tra_truoc_khi_giao.js
✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:

✗ CỔNG ĐỎ (CHẠY) — 2 lý do
```
Truy nguyên (K2):
- Cả hai lệnh A13 chạy với trần 900 s (`tu_chay/cong.js:322`, `timeout: 900000`).
- Đầu ra chỉ có dòng mở đầu của npm, KHÔNG có dòng `ĐẾM`. Bộ kiểm in dòng này lúc xong, nên đây là tiến trình bị giết vì quá giờ (lần 1 đo: `npm test` 880 s, `--day-du` 1003 s).
- Cùng mã + dist (3e8d1f4e / 8d37ca65; sau đó chỉ đổi `viec/LOI-NHO-1/`), chạy tay `npm test -- --day-du` → PASS 251 · FAIL 0 · CẢNH BÁO 2.
- Mọi phép khác của cổng (A11, A12, A16–A20 …) không báo ✗.

→ A13 đỏ vì máy mây chậm hơn trần thời gian của cổng (Phát hiện 9), không phải phép kiểm hỏng. Khung đóng băng → không tự nới. Cổng trên GitHub (`cong.yml`) đo lại.

SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 1ed5e693

## Gộp main (chat bàn 52, 22.12)
- Ghép `origin/main` 533e9cd7 (#257 SO-QUYET-DINH-10) — tự gộp sạch, chỉ 4 file .md (LUAT_XAY_APP.md, QUYET_DINH_CHU_QUAN.md, viec/SO-QUYET-DINH-10/*); không đụng mã, `client/dist` giữ nguyên.
- Soát lần cuối thay máy (LUAT §6.5): vòng sửa 4 chỉ đổi `Settings.jsx` (Kho quà "Giá điểm" = `dinhDangSo` + " điểm") + ca C5/C5b/C8 — đúng lỗi soát vòng 3 nêu, không đụng tiền.
- `node kiem_tra_truoc_khi_giao.js --day-du` trên máy chat (merge 78366203): PASS 250 · FAIL 1 · CẢNH BÁO 3. FAIL duy nhất `thu_NDAPI1.js` (ảnh WebP 413) — đỏ cả trên main ở máy chat (môi trường), máy mây đo 251/0. Cổng GitHub đo lại.

HEAD ĐÃ KIỂM: 78366203
