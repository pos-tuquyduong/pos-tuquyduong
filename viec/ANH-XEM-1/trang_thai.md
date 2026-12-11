# ANH-XEM-1 — trạng thái

## Bước 1 — đối chiếu bản chụp
- Nhánh: `viec/ANH-XEM-1` · cây sạch · `git fetch origin viec/ANH-XEM-1` → HEAD `76694d9` = FETCH_HEAD `76694d9` (không kéo).
- `git log --oneline -3`:
  - 76694d9 PHIEU: ANH-XEM-1 — mọi ảnh ở màn quản lý: bấm xem to + Tải ảnh về
  - f17fa62 Merge pull request #194 from pos-tuquyduong/viec/WALLET-2
  - 5b43c06 WALLET-2: chat ban 48 — HEAD DA KIEM a92bcc6c

## Bảng rà K4 — mọi chỗ có ảnh do người tải lên (grep `type="file"` · `<img` · `OAnhThe` · `AnhNho` trong client/src, đọc 08.12)
| Chỗ | File | Trước | Sau |
|---|---|---|---|
| Ảnh món (sửa) | Kho/SanPham.jsx `AnhMonSua` | tải về có, xem to chưa | bấm ảnh → hộp xem (có Tải ảnh về); nút Tải ảnh về cạnh ảnh giữ nguyên (ANH-TAI-1) |
| Ảnh món (thêm mới, chưa lưu — blob ở máy) | Kho/SanPham.jsx `AnhMonMoi` | không | bấm ảnh → hộp xem, KHÔNG có Tải ảnh về (ảnh chưa nằm ở máy chủ) |
| Ảnh "thẻ" (hạng, gói nạp, gift, quà, nhóm, 3 ô cố định) | BanHang/AnhMon.jsx `OAnhThe` / `OAnhCoDinh`; 5 màn truyền `layTep` | bấm = chọn tệp | bấm = xem to; Đổi ảnh / Chọn ảnh (chủ quán) · Xoá ảnh (chủ quán) · Tải ảnh về (ai xem cũng thấy) |
| Ảnh nguyên liệu — đầu thẻ | Kho/TheNguyenLieu.jsx `AnhNho` (56 px) | không | bấm → hộp xem (Tải ảnh về từ data URL) |
| Ảnh nguyên liệu — khối sửa ảnh | Kho/AnhNguyenLieu.jsx `KhoiAnh` | không | bấm → hộp xem; thêm nút Tải ảnh về (ảnh đã lưu) |
| Ảnh nguyên liệu — danh sách Nguyên liệu / Tồn kho | Kho/NguyenLieu.jsx · TonKho.jsx `AnhNho` 36 px | — | GIỮ: bấm cả thẻ = mở thẻ nguyên liệu (xem to ở đầu thẻ). Đổi thành xem ảnh sẽ cướp cú bấm mở thẻ. |
| Ảnh món — lưới Kho › Món | Kho/DanhSachMon.jsx `AnhMon` | — | GIỮ: bấm thẻ = mở màn món (xem to ở đó: có quyền "Sửa món, giá" → AnhMonSua; không quyền → AnhMonXem, từ vòng sửa 4 — soát vòng 4 bắt trước đó người không quyền KHÔNG có ảnh nào trong màn món). |
| Ảnh hoá đơn phiếu kho | Kho/XemPhieu.jsx `AnhHoaDon` | xem to riêng `.kho-anh-to` | khuôn chung + nút Tải ảnh về dưới mỗi ảnh; bỏ `.kho-anh-to` (kho.css) |
| Ảnh chụp lúc nhận hàng | Kho/NhanHang.jsx | — | KHÔNG có ảnh hiện ra (chỉ dòng "≈ n KB", ảnh chưa gửi) → không có gì để xem |
| Logo quán | InvoiceSettings.jsx (`.logo-preview`, data URL) | không | bấm → hộp xem; thêm nút Tải ảnh về |
| Logo quán ở Settings.jsx | — | — | phiếu ghi "~dòng 700, logoApi": grep `logo` trong Settings.jsx = 0 chỗ — không có |
| Ảnh riêng dòng nhu cầu | CaiDat/NhuCau.jsx | không | ô tròn trong danh sách GIỮ việc mở bảng chọn biểu tượng; trong bảng (đang có ảnh riêng) thêm ảnh 48 px bấm xem to + Tải ảnh về |
| Topping trong màn sửa món | Kho/ToppingMon.jsx `AnhMon` 20 px trong chip chọn | — | GIỮ: chip là nút chọn topping (soát vòng 1 nêu — bổ sung bảng) |
| Cột bảng tick nhu cầu | CaiDat/NhuCau.jsx `BieuTuongNhuCau` 18 px ở đầu cột | — | GIỮ: biểu tượng nhận cột, ảnh đã xem / tải ở bảng ảnh của dòng (soát vòng 1 nêu) |
| Ảnh khác `<img>` | TheQr, Layout, InvoicePreview, ManKhach/TrangRanh, Login | — | không phải ô ảnh quản lý (QR, logo đầu trang, xem trước hoá đơn, màn khách) — A5 |

## Chỗ vá → đột biến (`python3 viec/ANH-XEM-1/dot_bien.py` — sau vòng sửa 4: 66 đột biến · BẮT 66 · SỐNG 0 · HỎNG 0 · LẠC 0, đối chứng XANH 133 · 0)
| Chỗ vá | Đột biến |
|---|---|
| utils/anh.js — tải về (data URL giải mã tại chỗ, blob: không tải, cần layTep, không canvas) | VS-DATA-QUA-LAYTEP · VS-DATA-SAI-KIEU · VS-TAI-CA-BLOB · BV-TAI-KHONG-CAN-LAYTEP · VS-NEN-LAI-CANVAS |
| components/XemAnh.jsx — hộp vẽ vào document.body (vòng sửa 2: createPortal) | BV-CONG-TAI-CHO · BV-CONG-TAI-CHO-HD · VS-CONG-SAI-DICH |
| components/XemAnh.jsx — hộp (Esc, ✕, nền, không nổi bọt, đúng ảnh, nút tải, khoá bấm đôi, báo lỗi) | BV-ESC-MOI-PHIM · BV-ESC-KHONG-NGHE · BV-KHONG-GO-PHIM · VS-HOP-KHONG-CHAN · BV-NEN-KHONG-DONG · BV-KHONG-NUT-DONG · VS-DONG-NOI-BOT · VS-NUT-XEM-NOI-BOT · VS-NUT-XEM-KHI-KHONG-ANH · BV-HOP-KHONG-NUT-TAI · VS-HOP-SAI-ANH · BV-KHONG-KHOA-TAI · BV-LOI-IM-LANG |
| BanHang/AnhMon.jsx — OAnhThe / OAnhCoDinh | BV-ANH-THE-LA-LABEL · VS-NGUOI-KHAC-DOI-ANH · VS-CHI-CHU-TAI-VE · BV-THE-KHONG-TAI · VS-CHON-ANH-LUON-DOI · BV-CODINH-KHONG-LAYTEP |
| 5 màn truyền layTep (HangThe, GoiNap, GiftCard, Settings quà, DanhSachMon nhóm + ô Tất cả) | BV-HANG-KHONG-LAYTEP · BV-NAP-KHONG-LAYTEP · BV-GIFT-KHONG-LAYTEP · BV-QUA-KHONG-LAYTEP · BV-NHOM-KHONG-LAYTEP · BV-O-TAT-CA-KHONG-LAYTEP |
| Kho/SanPham.jsx — ảnh món | BV-MON-KHONG-XEM · VS-MON-XEM-KHONG-LAYTEP |
| Kho/SanPham.jsx — ảnh món cho người KHÔNG quyền sửa (vòng sửa 4: AnhMonXem) | BV-MON-CHI-XEM-KHONG-ANH · VS-MON-CHI-XEM-CA-NGUOI-SUA · VS-MON-CHI-XEM-KHONG-XEM · VS-MON-CHI-XEM-KHONG-TAI |
| Kho/AnhNguyenLieu.jsx + TheNguyenLieu.jsx | BV-NHO-KHONG-XEM · VS-NHO-LUON-XEM · BV-KHOI-KHONG-TAI · BV-KHOI-KHONG-XEM · BV-DAU-THE-KHONG-XEM |
| Kho/XemPhieu.jsx + kho.css — ảnh hoá đơn | VS-HD-SAI-ANH · BV-HD-KHONG-TAI · VS-HD-CON-LOP-RIENG |
| CaiDat/NhuCau.jsx | BV-NC-KHONG-XEM · BV-NC-KHONG-TAI · VS-NC-O-DONG-THANH-XEM |
| InvoiceSettings.jsx — logo (vòng sửa 2: `.logo-upload` gap 12px — nút Xoá logo không đè nút Tải) | BV-LOGO-KHONG-TAI · BV-LOGO-KHONG-XEM · BV-LOGO-KHONG-GAP · BV-LOGO-KHONG-GAP-1280 |
| index.css — lớp hộp (z-index, cỡ ảnh; vòng sửa 2: ảnh cao ≤ min(85vh, 100dvh − 120px) cho màn thấp) | VS-Z-DUOI-HOP-THOAI · VS-Z-DUOI-CHUONG · VS-Z-TREN-THONG-BAO · VS-ANH-TRAN-MAN · VS-ANH-HOP-MEO-TI-LE · BV-HOP-THAP-85VH · VS-HOP-CHUA-IT |
| index.css — `.at-o` ô ảnh thẻ 3 nút xuống dòng (vòng sửa 1) | BV-AT-O-KHONG-GOI · VS-AT-O-RONG-QUA |
| Kho/chung.js — một chỗ (xuất lại từ utils/anh.js) | VS-CHUNG-BAN-RIENG |
| K5 — màn Bán hàng / thẻ món không thành nút xem | VS-BAN-HANG-DUNG-XEM · VS-THE-MON-THANH-XEM |

## Phát hiện
- `boDau` (bỏ dấu) đã có 3 bản (Kho/chung.js:6, QuanLy/menu.js:95, CaiDat/NhuCau.jsx:19); utils/anh.js thêm `khongDau` một dòng (không nhập ngược pages/Kho/chung.js từ utils — kéo Kho/chung vào mọi bài dựng AnhMon). Đề xuất việc dọn: dời `boDau` lên `client/src/utils/` một chỗ.
- `layTep={api.taiTep}` truyền hàm rời đối tượng `api` (đếm lại sau vòng sửa 4: `grep -rn "layTep={api.taiTep}" client/src` = 13 chỗ + 2 chỗ `apiChung.taiTep` ở InvoiceSettings = 15; soát vòng 1 ghi 9). Chạy đúng vì `taiTep` (utils/api.js:289) không dùng `this`; ai thêm `this.` vào taiTep sẽ hỏng âm thầm (bài thử dùng api giả). Đề xuất khi CHONG-TRUNG-1 xong: `anhTheApi.taiTep` hoặc bind trong api.js.
- SanPham.jsx `AnhMonSua` giữ nút "Tải ảnh về" viết tay của ANH-TAI-1 (trùng `NutTaiAnh`) — phiếu dặn sửa SanPham ít dòng nhất (QUAN-TT-1 cũng sửa). Dọn sau khi gộp.
- `viec/ANH-TAI-1/dot_bien.py` neo chuỗi trong `Kho/chung.js` (tenTepAnh / luuAnhVe) — đã dời sang utils/anh.js nên bộ đột biến CŨ đó sẽ báo HỎNG nếu chạy lại (bài thu_ANHTAI1 vẫn xanh). Không sửa (ngoài Phạm vi việc).
- `cong_cu/thu_DTDINH1.js` tên ca A2b còn nhắc `.kho-anh-to` (chỉ là chữ trong tên ca; bài đếm lớp phủ theo CSS thật, vẫn xanh). Không sửa để khỏi thành "bài cũ sửa mà xanh trên gốc".
- Kho mây mở ở dạng nông (`git rev-parse --is-shallow-repository` = true) → npm test lần 1 đỏ 3 bài so lịch sử (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2: "git lỗi" / "không đo được"). Đã `git fetch -q --unshallow origin viec/ANH-XEM-1` rồi chạy lại.
- (soát vòng 3) InvoiceSettings.jsx khối `<style>` có `.btn { … padding: 0.5rem 1rem … }` không giới hạn phạm vi — khi màn In hoá đơn mở nó đè
  `.btn` cả app (có từ trước; nút Tải ảnh về kiểu nhỏ thành cỡ thường ở màn đó). Đề xuất việc dọn: đặt dưới lớp gốc của màn.
- Ngân sách phiếu "~150 dòng code + ~250 dòng thử": thực tế (`git diff --shortstat 76694d9^ -- client/src` / `-- cong_cu`) 173 + / 56 − dòng mã và
  608 + dòng thử. Lý do vượt phần thử: 4 vòng soát thêm mục D đo thật bằng Chromium (D1 ×9, D2, D3, D4 ×2 + chuyển cây → HTML, portal, CHƯA KIỂM)
  và ca ảnh món người chỉ xem — mỗi ca đều có đột biến bắt (62 → 65). Ghi để chủ quán biết, không cắt ca (soát vòng 4 nêu, lỗi 4).
- (soát vòng 3) Hộp xem `role="dialog"` chưa chuyển tiêu điểm vào hộp / chưa `aria-modal`; trang phía sau vẫn cuộn khi hộp mở (giống `.kho-anh-to` cũ).
  Phiếu không đòi — để việc sau nếu chủ quán cần.

## Soát độc lập — vòng 1 (/ra-soat, agent độc lập, nguyên văn)
```
KHÔNG ĐẠT

Tóm tắt: hầu hết việc đã làm đúng. Bài thử có 115 phép, đạt cả 115. Bộ đột biến bắt được 51/51, có đối chứng. Phần thay đổi nằm gọn trong Phạm vi và không đụng máy chủ. Nhưng có một lỗi thụt lùi THẬT ở ảnh hoá đơn phiếu kho: bấm vào thì hộp mở ra, mà ảnh "xem to" vẫn chỉ 84×84 px. Bài thử báo xanh oan ở đúng chỗ này (K3). Phải sửa lỗi đó và thêm một ca bắt được nó rồi mới đạt.

LỖI TÌM ĐƯỢC:
1. client/src/pages/Kho/kho.css:72 phối hợp với client/src/pages/Kho/XemPhieu.jsx:61-62 và client/src/components/XemAnh.jsx:52-54 — ảnh hoá đơn mở ra vẫn 84×84 px.
   - Nguyên nhân: `BamXemAnh` vẽ `<XemAnh>` ngay tại chỗ, không đưa ra ngoài `body`. Vì vậy `<img>` của hộp xem nằm bên trong `.kho-anh-hd`. Luật `.kho-anh-hd img { width: 84px; height: 84px; object-fit: cover; … }` ăn vào luôn ảnh to. Luật `.xem-anh-hop img` (index.css:1071) chỉ đặt max-width / max-height, không đặt width / height, nên không đè lại được.
   - Đã đo bằng Chrome thật (playwright, dùng đúng index.css và kho.css của nhánh): ảnh 1200×800 trong hộp xem hoá đơn ra [84, 84, "cover"] ở cả màn 390 px lẫn 1280 px. Đối chứng: ô ảnh thẻ (OAnhThe) ra 374×250 / 1020×680, và logo ra 374×250 / 1019×680 — hai chỗ này đúng.
   - Bản dist đã build cũng mang lỗi: client/dist/assets/index-Db6639lh.css có `.kho-anh-hd img{width:84px;height:84px;object-fit:cover…}`.
   - Đây là thụt lùi so với gốc. Lớp `.kho-anh-to` cũ nằm NGOÀI `.kho-anh-hd` nên trước đây ảnh hoá đơn xem to được. Vi phạm A1/A2 và mục (2) phần thử tay A7.
   - Khuôn: K3 (xanh oan) và K4 (không rà luật CSS kiểu "con cháu" của các khối cha nơi hộp xem được vẽ).
   - Cách vá gọn: đổi kho.css:72 thành `.kho-anh-hd .xem-anh-nut img`, hoặc vẽ XemAnh ra ngoài body bằng `createPortal`.

2. cong_cu/thu_ANHXEM1.js:284-291 (X2a–X2c) — phép xanh oan.
   - X2c đọc riêng luật `.xem-anh-hop img` trong index.css rồi kết luận "ảnh to … điện thoại 390 px không tràn". Nó không xét các luật `img` của khối cha nơi hộp được vẽ: kho.css:72 `.kho-anh-hd img`, InvoiceSettings.jsx:1297 `.logo-preview img`.
   - M14/M15 chỉ kiểm `src`, không kiểm cỡ. Không đột biến nào bắt được lỗi 1. Khuôn K3.
   - Cần thêm ca: hoặc đo thật trong Chrome (bài DONHOP1 đã có sẵn khung playwright), hoặc khoá TĨNH "không luật nào dạng `<lớp> img` đặt width/height ở khối cha có chứa BamXemAnh", kèm đột biến đưa lại kho.css:72.

NGHI NGỜ:
- index.css:946 — trên điện thoại, nút chuông `.chuong-noi` có z-index 9990, cao hơn hộp xem (9200). Chuông nổi trên nền tối, có thể đè nút ✕ góc trên khi ảnh cao. Chưa đo. Chú thích index.css:1064 chỉ liệt kê PIN 9500 và thông báo 10000, bỏ sót chuông.
- InvoiceSettings.jsx:1297 — `.logo-preview img` (width/height 100%, viền 1px) cũng ăn vào ảnh trong hộp xem. Chrome vẫn vẽ đúng cỡ, nhưng đây là cùng khuôn với lỗi 1. Trình duyệt khác (Safari) chưa đo.
- `layTep={api.taiTep}` truyền hàm rời khỏi đối tượng `api` ở 9 chỗ. Hiện chạy được vì api.js:289-294 không dùng `this`. Sau này ai thêm `this.` vào taiTep là hỏng âm thầm; bài thử dùng api giả nên không bắt được.
- Bảng rà K4 trong trang_thai.md sót 2 chỗ có ảnh (đều nên giữ nguyên, nhưng phải ghi vào bảng):
  - Kho/ToppingMon.jsx:24 — `AnhMon` 20 px trong chip chọn topping.
  - CaiDat/NhuCau.jsx:176 — ảnh 18 px ở đầu cột bảng tick.
- Khung bố cục: OAnhThe giờ có tới 3 nút cạnh ảnh 40 px. Trong hàng `display:flex` ở GoiNap.jsx:73 / GiftCard.jsx:82, ở 390 px chưa đo chữ bên cạnh có bị ép hẹp không (HangThe có flexWrap nên không lo).

TRẢ LỜI TỪNG MỤC SOÁT:
1. K3 (bài thử có giá trị không):
   - Bài thử dựng thật bằng esbuild với React giả. Đỏ trên gốc là đỏ kiểu "sập" (chưa có XemAnh.jsx / utils/anh.js) — bang_chung_do.txt và `--cay-goc 76694d9` mình chạy lại đều thoát 1. Phần "đỏ đúng hành vi" có ở đột biến: BV-ANH-THE-LA-LABEL đưa lại ô ảnh thẻ của gốc → ✗ O1.
   - Bài kiểm sự VẮNG MẶT của mẫu nguy hiểm: O1 (ô chọn tệp không nằm trong nút xem), M17 (`.kho-anh-to` không còn), N5/N6 (Bán hàng không có nút xem). Marker suông không làm xanh được.
   - Còn ca xanh oan X2c như lỗi 2.
   - N1–N5 là ca dò mẫu nguồn (Settings quà, DanhSachMon, InvoiceSettings logo, TheNguyenLieu, BanHangMoi), trái với A6 "không dò chuỗi". Đầu tệp bài thử có khai rõ chỗ này.
2. K4 (đường song song) — grep client/src:
   - `type="file"`: 10 chỗ. 3 chỗ không phải ảnh (Settings.jsx:1176 xlsx, AmThanh.jsx:153 âm thanh, InvoiceSettings.jsx:895 nút tải logo lên). Các chỗ ảnh còn lại đều đã xử lý; NhanHang.jsx:154 đúng là không hiện ảnh (đã đọc dòng 148-155).
   - `<img`: 18 chỗ, các chỗ quản lý đã xử lý.
   - Thẻ ảnh `<OAnhThe>` (gọi trực tiếp): 5 chỗ ở 5 màn, đều có `layTep`. `<OAnhCoDinh>`: 3 chỗ. `AnhNho`: 3 chỗ. `KhoiAnh`: 2 chỗ. `BieuTuongNhuCau`: 4 chỗ.
   - Chưa rà: luật CSS "con cháu" của khối cha (lỗi 1) và 2 chỗ sót trong bảng (phần NGHI NGỜ).
3. K5 (chặn nhầm luồng hợp lệ):
   - Bấm ảnh trong thẻ có onClick cha: chặn nổi bọt ở XemAnh.jsx:36,39,53 và XemAnh.jsx:21; có X4f/X4g và đột biến.
   - Bấm thẻ món ở Bán hàng: BanHangMoi không nhập XemAnh; AnhMon/AnhTab không có nút xem (N5, N6).
   - Danh sách nguyên liệu / tồn kho: AnhNho không có `xem` (NguyenLieu.jsx:71, TonKho.jsx:72); bấm thẻ vẫn mở thẻ.
   - Ô tròn ở dòng nhu cầu vẫn mở bảng chọn ảnh (NhuCau.jsx:107; M18).
   - Chủ quán đổi ảnh qua nút "Đổi ảnh / Chọn ảnh" (AnhMon.jsx:105-107; O4). Người không phải chủ quán không thấy Đổi/Xoá, vẫn xem và tải được (O7).
   - Ảnh blob: chưa lưu (AnhMonMoi, KhoiAnh lúc thêm mới) xem được, không có nút tải.
   - Không thấy luồng nào bị chặn oan.
4. K1 (khẳng định không căn cứ):
   - Đã đối chiếu: "grep logo trong Settings.jsx = 0" đúng; NhanHang không hiện ảnh đúng.
   - Sai / thiếu: chú thích index.css:1064 nói hộp xem "dưới hỏi PIN và thông báo" mà bỏ sót chuông 9990. Tên ca X2c ("ảnh to … không tràn") hứa điều máy không kiểm.
   - ke_hoach.md nói utils/anh.js nhập lại chung.js "là vòng nhập". Vòng nhập này thật ra vô hại vì `boDau` chỉ được gọi lúc chạy, nên lý do chép thêm một bản bỏ dấu là yếu.
5. Đường tiền: không có. `git diff 76694d9^ HEAD -- server` rỗng, không trường tiền nào.
6. P1 (`client/dist/`):
   - Commit build 1f12acc đứng sau commit src cuối ef477eb (`git log -1 -- client/src` / `-- client/dist`).
   - Bản build có `.xem-anh-nen`, `.kho-anh-hd-o` (index-Db6639lh.css) và `xem-anh-nut` (index-DZOS_INJ.js); không còn `kho-anh-to`. Cây làm việc sạch.
   - `--day-du` (so băm dist) mình chạy nhưng quá 10 phút chưa ra dòng nào nên đã dừng → CHƯA KIỂM, phiên chính chạy.
7. Nghiệm thu: xem dòng NGHIỆM THU dưới.
8. Đơn giản (`CLAUDE.md`):
   - utils/anh.js:8 `khongDau` là bản bỏ dấu thứ 4 (đã có Kho/chung.js:6, QuanLy/menu.js:95…). Gọn hơn: utils/anh.js nhập `boDau` từ chỗ chung, hoặc dời `boDau` lên utils.
   - SanPham.jsx:107-110 và :121 còn `taiVe` cùng nút "Tải ảnh về" viết tay, trùng `NutTaiAnh`. Gọn hơn: `<NutTaiAnh anh={anh} tenTep={sp.name} layTep={api.taiTep} />`. Kế hoạch giữ lại để tránh đụng QUAN-TT-1 — chấp nhận được, nên dọn sau.
   - utils/anh.js:10 dùng tên mặc định `anh-mon` cho mọi loại ảnh (logo, hạng…) — nhỏ.
   - Gốc rễ lỗi 1 là vẽ hộp tại chỗ. Vẽ ra ngoài body bằng `createPortal` sẽ hết cả lớp lỗi CSS ăn từ khối cha lẫn chuyện vướng ngữ cảnh xếp lớp.

NGHIỆM THU: 3/7 mục có đủ bằng chứng · mục thiếu: A1, A2, A6, A7
- A1 THIẾU: hộp xem hoá đơn không vừa màn (lỗi 1). Phần còn lại có: X1a–X1f, X3a–X3i, X4a–X4g, X5a–X5c.
- A2 THIẾU: hoá đơn "xem to" chỉ 84 px. Phần còn lại có: O1–O2 ×6 loại, O9, M1, M3, M6–M8, M10–M11, M13–M14, M17–M19; logo và quà/nhóm chỉ có ca dò mẫu nguồn (N1, N2).
- A3 CÓ: O1–O8 ×6 loại.
- A4 CÓ: O5–O6, M2, M12, M15–M16, M20, N2 (logo chỉ dò mẫu nguồn).
- A5 CÓ: N5, N6, M10, M18 và diff (server, Bán hàng, cách thu nhỏ ảnh không đổi).
- A6 THIẾU: bài thử đỏ trên gốc + đột biến 51/51 có; N1–N5 dò mẫu nguồn lệch phiếu; chưa có npm test / --day-du / cong.js chay trong trang_thai.md.
- A7 THIẾU: thử tay của chủ quán, chưa làm. Mục (2) sẽ ổn với ảnh món, nhưng ảnh hoá đơn hiện sẽ hỏng.

CHƯA SOÁT ĐƯỢC:
- `--day-du` (so băm dist), `npm test`, `cong.js chay`.
- DONHOP1 D11 trên HEAD (cần máy chủ + Chromium; chỉ đọc bang_chung_do.txt).
- Bố cục thật 390 px của hàng OAnhThe 3 nút.
- Hộp xem trên Safari / iOS.
- Chuông 9990 có che nút ✕ không.
- Tải tệp thật trên điện thoại (thẻ `<a download>` trên iOS).

BÀI HỌC:
- KHOÁ: bài thử của một khuôn giao diện dùng chung, vẽ tại chỗ, phải có MỘT ca đo cỡ thật trong Chrome ở từng khối cha đặc thù (hoặc phép tĩnh "khối cha có BamXemAnh không có luật `<lớp> img` đặt width/height"), kèm đột biến đưa lại kho.css:72.
- NGUYÊN TẮC (K4, đề nghị thêm vào KHUON_LOI.md): đưa một thành phần phủ toàn màn vào nhiều màn mà vẽ tại chỗ (không portal) → grep luật CSS dạng `<lớp cha> <thẻ>` của MỌI khối cha nơi nó được vẽ; đọc riêng luật CSS của chính nó là chưa đủ.
- NGUYÊN TẮC (K3): ca có tên hứa về kết quả hiển thị ("không tràn", "vừa màn") mà chỉ đọc một luật CSS là ca xanh oan. Hoặc đo thật, hoặc đổi tên ca cho đúng điều máy kiểm và ghi "CHƯA KIỂM".

Tệp đo của mình (ngoài kho):
- /tmp/claude-0/s/785004259663/scratchpad/do.js
- /tmp/claude-0/s/785004259663/scratchpad/anh/t.html (hoá đơn)
- /tmp/claude-0/s/785004259663/scratchpad/anh/t2.html (logo)
- /tmp/claude-0/s/785004259663/scratchpad/anh/t3.html (ảnh thẻ)
```

## Vòng sửa 1 (sau soát vòng 1)
- Lỗi 1 + 2: thêm ca D1 (`cong_cu/thu_ANHXEM1.js`, muc "Cỡ ảnh trong hộp đo bằng Chromium"): DOM dựng TỪ cây component thật (AnhHoaDon mở hộp, OAnhThe mở hộp, logo trong `.logo-preview`) + CSS thật (index.css, kho.css, khối `<style>` logo của InvoiceSettings) → đo cỡ ảnh trong hộp ở 390 và 1280 px.
  Trên code trước vòng sửa: `✗ D1 [390px] ảnh hoá đơn phiếu kho … {"w":84,"h":84,"fit":"cover"}` và `✗ D1 [1280px] …` (ô thẻ, logo xanh) — đúng lỗi soát báo.
- Vá MỘT chỗ chung (index.css): `.xem-anh-nen .xem-anh-hop img { width: auto; height: auto; … border: 0 }` — độ ưu tiên (0,2,1) thắng mọi luật `<lớp cha> img` (0,1,1) của khối chứa (`.kho-anh-hd img`, `.logo-preview img`). Không dùng createPortal: bài cũ dựng màn bằng React giả không có react-dom.
  Không sửa thêm kho.css:72 (hai chỗ vá cùng lỗi → đột biến gỡ một chỗ sẽ SỐNG).
- Nghi ngờ chuông: z-index hộp 9200 → 9995 (trên `.chuong-noi` 9990, dưới thông báo 10000); X2b đọc z-index chuông từ index.css. Chú thích index.css sửa theo.
- Bảng rà K4 thêm ToppingMon và cột bảng tick nhu cầu (GIỮ).
- Đột biến thêm: VS-Z-DUOI-CHUONG · VS-Z-TREN-THONG-BAO · BV-ANH-HOP-DE-CHA · VS-ANH-HOP-KHONG-DAT-CO · VS-ANH-HOP-UU-TIEN-THAP · VS-ANH-HOP-MEO-TI-LE (bỏ VS-Z-TREN-PIN) → 56/56 BẮT.
- (bổ sung, soát vòng 2 nêu thiếu) Soát vòng 1 cũng hỏi bố cục ô ảnh thẻ 3 nút: thêm ca D2 (hàng gói nạp 390 px, đỏ `{"chu":72}` trên src a9b0e3a2) + `.at-o` ở index.css (commit 6d31e2a3 / efabb29c);
  đột biến BV-AT-O-KHONG-GOI · VS-AT-O-RONG-QUA → 58/58 BẮT, đối chứng 122 · 0. Logo trong D1 là DOM CHÉP TAY theo `.logo-preview` (InvoiceSettings quá lớn để dựng), CSS thật chỉ các dòng `.logo-preview` / `.logo-upload`.

## Soát độc lập — vòng 2 (/ra-soat, agent độc lập, nguyên văn)
```
KHÔNG ĐẠT

Tóm tắt: vòng sửa 1 đã vá đúng lỗi ảnh hoá đơn 84 px. Mình chạy lại thì D1/D2 bắt đúng lỗi cũ, và 4 đột biến của vòng sửa đều BẮT. Nhưng còn 3 lỗi NHẸ thật, cả 3 đã đo bằng Chromium hoặc chạy lại:
- Hộp xem ảnh của gói nạp, gift card và quà đang tắt bị mờ một nửa, còn thanh dưới thì đè lên hộp.
- Bài thử đỏ khi máy không có Chromium, mà cổng PR trên GitHub có lẽ không có Chromium.
- Nút "Xoá logo" đè lên góc nút "Tải ảnh về".
Không lỗi nào đụng tiền, bảo mật hay ngoài Phạm vi.

LỖI TÌM ĐƯỢC:
1. Hộp xem ảnh của hàng đang tắt bị mờ 50%, thanh dưới và chuông đè lên hộp.
   - Chỗ: client/src/pages/CaiDat/GoiNap.jsx:73, client/src/pages/CaiDat/GiftCard.jsx:82, client/src/pages/Settings.jsx:1585. Cả 3 hàng có `opacity: is_active ? 1 : 0.5`. Hộp xem được vẽ tại chỗ (XemAnh.jsx:54, BamXemAnh), nên nằm bên trong các hàng này.
   - Hậu quả 1: `opacity < 1` làm mờ cả nền tối lẫn ảnh, chữ của trang hiện xuyên qua hộp.
   - Hậu quả 2: `opacity < 1` tạo một lớp xếp chồng riêng (stacking context), nên z-index 9995 chỉ có tác dụng bên trong hàng. Thanh dưới (.bottom-nav z 45, index.css:812), nút chuông 9990 và thanh lưu 9000 vẽ ĐÈ lên hộp.
   - Đo bằng Chromium (index.css thật, 390×844):
     - opacity 1: điểm (195, 820) thuộc `xem-anh-nen`.
     - opacity 0.5: điểm (195, 820) thuộc `bottom-nav`.
     - Ảnh chụp: /tmp/claude-0/s/785004259663/scratchpad/v2/op_0.5.png (tệp đo: /tmp/claude-0/s/785004259663/scratchpad/v2/do_mo.js).
   - Chú thích index.css:1064 và ca X2b ("trên … nút chuông nổi") là khẳng định sai cho các hàng này. D1 và D2 không dựng hàng có opacity.
   - Khuôn: K4 (khối cha tạo lớp xếp chồng là đường song song của lỗi "luật CSS khối cha ăn vào") và K3. NHẸ.
   - Cách gọn: vẽ XemAnh ra ngoài bằng `createPortal(…, document.body)`. Cách này dứt cả lớp lỗi khối cha (img, opacity, z-index). Lý do "bài cũ không có react-dom" yếu: bản giả RONG trả `() => null`, mà bài cũ không bao giờ mở hộp. Nếu không dùng portal thì chuyển opacity từ hàng sang riêng khối chữ.

2. Bài thử đỏ cứng khi máy không có Chromium.
   - Chỗ: cong_cu/thu_ANHXEM1.js:470-494 (D1/D2) gọi `chromium.launch()` trần. Lỗi rơi vào `chay`, thành ✗, bài thoát 1.
   - Chạy lại với `PLAYWRIGHT_BROWSERS_PATH=<thư mục rỗng>` thì ra `✗ do-that: bài chạy hết mục — Executable doesn't exist …`, tổng 115 đạt · 1 hỏng.
   - Mọi bài Chromium khác đều in "CHƯA KIỂM" khi thiếu trình duyệt: DONHOP1 (dòng 14 và 361), DTDINH1:139-143, INCHU1, KHODONVI1, CHUONGKEO1, INTHU1.
   - .github/workflows/cong.yml và tu_chay/ không cài trình duyệt (grep "playwright" ra rỗng). node_modules/playwright/package.json không có script cài trình duyệt. Vì vậy cổng PR trên GitHub gần như chắc sẽ ĐỎ ở npm test.
   - Ở máy mây thì xanh vì có /opt/pw-browsers, nên `cong.js chay` chạy ở đây sẽ báo ĐẠT oan so với cổng thật.
   - Khuôn: K6 (trái khuôn có sẵn của dự án) và K7 (giao nhận). NHẸ, nhưng chặn được Merge.
   - Cách sửa: theo khuôn DTDINH1 — không mở được Chromium thì in "CHƯA KIỂM", không tính là phép.

3. Nút "Xoá logo" đè lên nút "Tải ảnh về".
   - Chỗ: InvoiceSettings.jsx:889, `<NutTaiAnh … nho />` đặt sát `.logo-preview`. `.logo-upload` (InvoiceSettings.jsx:1288) không có gap, và `.btn-remove-logo` nằm ở `right:-6px; top:-6px` (InvoiceSettings.jsx:1291).
   - Đo bằng Chromium với CSS thật của InvoiceSettings, ở cả 390 và 1280 px: góc trái trên của nút "Tải ảnh về" thuộc `btn-remove-logo` (390 px: nút xoá x 241–259 / y 21–39; nút tải x 253–357 / y 25–69). Tệp đo: /tmp/claude-0/s/785004259663/scratchpad/v2/do_logo.js.
   - Chạm góc nút Tải sẽ ra hỏi xoá logo; có `confirm()` chặn nên không mất dữ liệu.
   - Khuôn: K5 (vùng chạm của luồng cũ bị luồng mới lấn) và K4. NHẸ.
   - Cách sửa: `style={{ marginLeft: 10 }}` cho nút, hoặc thêm gap cho `.logo-upload`.

4. Chú thích và hồ sơ sai hoặc cũ (K1, khoá TU-CHAY-6 "chú thích cũng là khẳng định"). NHẸ.
   - cong_cu/thu_DONHOP1.js:336 vẫn ghi `.xem-anh-nen 9200`; số thật là 9995 (index.css:1069).
   - cong_cu/thu_ANHXEM1.js:16 vẫn ghi "KHÔNG đo bằng trình duyệt thật … khoá bằng luật CSS", trong khi D1/D2 đã đo bằng Chromium.
   - trang_thai.md còn ghi "56 đột biến · BẮT 56 … đối chứng XANH 121 · 0" và "56/56 BẮT". Thật là 58 đột biến (`--liet-ke | wc -l` = 58) và 122 ca (mình chạy: 122 · 0).
   - Bảng đột biến trong trang_thai.md thiếu BV-AT-O-KHONG-GOI và VS-AT-O-RONG-QUA. Mục "Vòng sửa 1" không nhắc D2 / `.at-o` (commit efabb29c).
   - trang_thai.md ghi "D1: DOM dựng TỪ cây component thật … logo trong `.logo-preview`". Riêng logo thì DOM là bản chép tay (thu_ANHXEM1.js:466), không dựng từ InvoiceSettings, và chỉ nạp các dòng CSS `.logo-preview` / `.logo-upload` (dòng 469).

NGHI NGỜ:
- Màn thấp thì hộp tràn trên và dưới. index.css:1074 đặt `max-height: 85vh` cho ảnh, không trừ phần tiêu đề và nút (~84 px), và `.xem-anh-nen` không có overflow:auto. Chromium 844×390 (điện thoại xoay ngang): nút ✕ top = −11, đáy nút "Tải ảnh về" = 401 > 390, với mọi tỉ lệ ảnh. Màn dọc 390×844, 375×667 và 390×600 thì vừa. Trên iPhone Safari, vh lớn hơn vùng thấy được (index.css:586 đã ghi chuyện này với 90dvh), nên ảnh hoá đơn dài có thể cắt ✕ / nút Tải. Theo đúng số phiếu ghi ("~85vh") nhưng nên dùng dvh và trừ phần đầu / chân. D1 chỉ kiểm trái / phải, không kiểm trên / dưới.
- Hộp kế thừa cỡ chữ của khối cha (`.kho-nho` ở OAnhCoDinh, DanhSachMon nhóm), nên tiêu đề hộp nhỏ đi. Chỉ là hình thức, chưa đo.
- Safari / iOS: tải bằng `<a download>` và hộp xem chưa ai đo (A7).

NGHIỆM THU: 4/7 mục có bằng chứng · mục thiếu: A1, A6, A7
- A1 THIẾU một nhánh: hộp ở hàng gói nạp / gift / quà đang tắt bị mờ và thanh dưới đè lên (lỗi 1). Phần còn lại có: X1a–f, X3a–i, X4a–g, D1 ×6 (390/1280 × hoá đơn / thẻ / logo).
- A2 CÓ: O2 ×6 loại, O9, M1 ×6, M3, M6–M8, M11, M13–M14, M17, M19. Quà / nhóm / logo chỉ có ca dò mẫu nguồn N1 / N2.
- A3 CÓ: O1–O8 ×6 loại.
- A4 CÓ: O5–O6, M2, M4, M9, M12, M15–M16, M20, N2.
- A5 CÓ: N5, N6, M10, M18. `git diff 76694d9^ HEAD -- server client/src/utils/api.js ban_mau_pos BanHangMoi.jsx` ra rỗng.
- A6 THIẾU:
  - Có: bài đỏ trên gốc (bang_chung_do.txt); đột biến 58 (mình chạy lại 4 đột biến vòng sửa: BẮT 4/4, đối chứng 122 · 0).
  - Thiếu: trang_thai.md chưa ghi kết quả npm test / --day-du / cong.js chay. Thêm nữa, D1 đỏ cứng khi không có Chromium (lỗi 2), nên cổng GitHub dễ đỏ.
- A7: thử tay của chủ quán, chưa làm (không tính là thiếu do máy).

CHƯA SOÁT ĐƯỢC:
- `--day-du` / so băm dist: không chạy được (`npx` bị người gác chặn). Chỉ xác nhận được:
  - `git log -1 -- client/src` = `git log -1 -- client/dist` = efabb29c.
  - dist/index.html trỏ index-Bc997imT.css / index-EQGGiS2t.js.
  - CSS dist có `.xem-anh-nen .xem-anh-hop img{width:auto;height:auto…}`, `.at-o{…max-width:150px…}` và `z-index:9995`.
- npm test và `cong.js chay`: không chạy lại, theo dặn.
- Cổng GitHub Actions thật: chưa chạy. Kết luận "sẽ đỏ" ở lỗi 2 suy từ việc workflow và cong.js không cài trình duyệt, chưa thấy tận mắt.
- Hộp xem trên Safari / iOS thật; trường hợp logo không phải data URL base64.

BÀI HỌC:
- NGUYÊN TẮC (K4, nên thêm vào KHUON_LOI.md): đưa một lớp phủ `position:fixed` vào nhiều màn mà vẽ tại chỗ → rà mọi khối cha, không chỉ luật `<lớp> img`. Phải rà cả thuộc tính tạo lớp xếp chồng (stacking context) hoặc khối chứa: opacity < 1, transform, filter, backdrop-filter, z-index trên phần tử đã định vị. Grep cả style viết thẳng trong .jsx (`opacity: is_active ? 1 : 0.5`). Gọn nhất là dùng portal.
- KHOÁ (K6): bài thử nào mở Chromium phải đi qua MỘT hàm dùng chung: thiếu trình duyệt → "CHƯA KIỂM", không đỏ (khuôn DTDINH1 / DONHOP1). Nên thêm phép tĩnh vào bộ kiểm: tệp `cong_cu/thu_*.js` có `chromium.launch` thì phải có chuỗi "CHƯA KIỂM".
- K3: ca đo bố cục bằng Chromium phải đo đủ 4 cạnh (cả trên / dưới) và có một màn thấp (xoay ngang), không chỉ hai bề rộng.

Trả lời từng mục soát:
1. K3:
   - Bài đỏ trên gốc kiểu sập (bang_chung_do.txt). Đỏ đúng hành vi có qua đột biến BV-ANH-THE-LA-LABEL (O1).
   - D1 đỏ đúng lỗi cũ: BV-ANH-HOP-DE-CHA và VS-ANH-HOP-UU-TIEN-THAP → `{"w":84,"h":84}`. D2: BV-AT-O-KHONG-GOI → `{"chu":72}` (mình chạy lại, BẮT).
   - D1 không dựng hàng opacity (lỗi 1), DOM logo chép tay (lỗi 4), không đo trên / dưới (nghi ngờ).
   - X2b xanh oan với các hàng có opacity.
2. K4:
   - Grep mọi tệp .css (index, kho, inPhieuKho, banHang, manKhach, giaoHang) và các khối `<style>` (InvoiceSettings 743 / 1238, Settings 1946): không còn luật img / button / b nào ăn vào hộp, ngoài những luật đã bị (0,2,1) đè.
   - transform khi :hover chỉ có ở .btn-primary / .stat-card / .product-card / .login-btn; không chỗ nào chứa hộp.
   - backdrop-filter ở .modal-overlay; không chỗ nào chứa hộp.
   - Lọt: opacity ở GoiNap:73, GiftCard:82, Settings:1585 (lỗi 1).
3. K5: không luồng cũ nào bị chặn. Phím Esc chỉ có một chỗ nghe (XemAnh.jsx:26). Có đè vùng chạm ở logo (lỗi 3).
4. K1: xem lỗi 4.
5. Đường tiền: không đụng. Diff server rỗng; api.js và BanHangMoi không đổi.
6. P1: dist build cùng commit src cuối (efabb29c).
7. Nghiệm thu: xem dòng NGHIỆM THU ở trên.
8. Đơn giản:
   - Gốc của cả lỗi 1 lẫn lỗi vòng 1 là vẽ tại chỗ. `createPortal` ở XemAnh.jsx:54 gọn hơn việc đè độ ưu tiên + width/height/border ở index.css:1074.
   - SanPham.jsx còn nút tải viết tay trùng NutTaiAnh (đã ghi Phát hiện).
   - utils/anh.js:8 `khongDau` là bản bỏ dấu thứ 4 (đã ghi Phát hiện).
   - XemAnh.jsx:31-35 gắn lại lắng nghe phím mỗi lần vẽ, vì `onDong` là hàm mới mỗi lần. Vô hại.
```

## Vòng sửa 2 (sau soát vòng 2 — mọi lỗi NHẸ, không tiền / bảo mật / ngoài Phạm vi)
- Lỗi 1 (hàng đang tắt `opacity 0.5` làm mờ hộp, thanh dưới + chuông đè) và gốc của lỗi vòng 1: hộp vẽ thẳng vào `document.body` bằng
  `createPortal` (components/XemAnh.jsx). Luật ảnh trong hộp về lại dạng gọn `.xem-anh-hop img` (bỏ độ ưu tiên (0,2,1) + width/height/border
  của vòng sửa 1 — không còn khối cha nào chạm tới). Bấm trong hộp vẫn nổi bọt theo cây React: nền / hộp / ✕ / nút Tải đều chặn (X1c, X4g).
  Bài thử: react-dom giả `createPortal` → nút '#cong' giữ chỗ trong cây + ghi đích; ca X6 (đích = document.body); mục D dời '#cong' ra cuối body;
  ca D3 (hàng gift opacity 0.5 + `.bottom-nav` + `.chuong-noi` thật, 390 px): độ đục hộp = 1, tâm thanh dưới và tâm nút chuông thuộc hộp.
- Lỗi 2: mục D không mở được Chromium → in `⚠ CHƯA KIỂM … KHÔNG tính là phép` (khuôn thu_DTDINH1). Chạy với PLAYWRIGHT_BROWSERS_PATH rỗng:
  `⚠ CHƯA KIỂM: không khởi động được Chromium — mục D bị bỏ` · `116 đạt · 0 hỏng` (129 − 13 ca mục D).
- Lỗi 3: InvoiceSettings `.logo-upload` thêm `gap: 12px` (nút Xoá logo nhô 6 px). Ca D4 (390 / 1280 px): bốn góc (lùi 4 px — nút bo 8 px) của
  nút "Tải ảnh về" đều trúng nút đó. DOM chép theo khối `.logo-upload` (màn quá lớn để dựng), CSS thật (index.css + dòng `.logo-*` / `.btn-remove-logo`).
- Nghi ngờ màn thấp: ảnh `max-height: min(85vh, calc(100dvh - 120px))` (dòng `85vh` trước làm dự phòng cho trình duyệt cũ). D1 thêm màn 844×390
  và kiểm đủ bốn cạnh hộp (trên ≥ 0, dưới ≤ cao màn).
- Lỗi 4: chú thích thu_DONHOP1 (9200 → 9995, vẽ vào body), đầu thu_ANHXEM1 (cách đo mục D, CHƯA KIỂM), trang_thai (số đột biến, bảng, D2 / `.at-o`,
  logo là DOM chép tay).
- Đỏ trên src TRƯỚC vòng sửa 2 (`dot_bien.py --cay-goc HEAD` khi HEAD = 90ab72d9): ✗ X6 · ✗ D1 [844×390] ×3 (`"tren":-11`) · ✗ D3 `{"mo":0.5,"nav":false,"chuong":false}` ·
  ✗ D4 [390px] `[false,true,true,true]` → 123 đạt · 6 hỏng. Sau vá: 129 đạt · 0 hỏng.
- Đột biến: bỏ BV-ANH-HOP-DE-CHA · VS-ANH-HOP-KHONG-DAT-CO · VS-ANH-HOP-UU-TIEN-THAP (luật (0,2,1) đã gỡ); thêm BV-CONG-TAI-CHO (→ D3) ·
  BV-CONG-TAI-CHO-HD (cùng đột biến → D1 ảnh hoá đơn 84 px, đúng lỗi vòng 1) · VS-CONG-SAI-DICH (→ X6) · BV-HOP-THAP-85VH · VS-HOP-CHUA-IT (→ D1 844×390) ·
  BV-LOGO-KHONG-GAP (→ D4); VS-ANH-TRAN-MAN / VS-ANH-HOP-MEO-TI-LE neo lại chuỗi mới → 61 đột biến · BẮT 61, đối chứng XANH 129 · 0.
- Không làm: tiêu đề hộp kế thừa cỡ chữ khối cha (nghi ngờ hình thức) — nay hộp ở body nên tự hết.
- Kiểm sau vòng sửa 2 (cây = be7b7938): `npm test -- --day-du` → `ĐẾM (không đoán): PASS 210 · FAIL 0 · CẢNH BÁO 1` (cảnh báo có từ trước:
  route GET có lệnh ghi — packages.js:196); D: dist khớp src. `--so-ca 76694d9` → ANHXEM1 129 · DONHOP1 45 (bang_chung_do.txt).

## Soát độc lập — vòng 3 (/ra-soat, agent độc lập, nguyên văn)
```
Tóm lại: phần mã chạy cho quầy đã đúng, kể cả ba lỗi vòng 2. Hộp xem giờ vẽ thẳng vào body, màn xoay ngang không còn tràn, nút Xoá logo không còn đè nút Tải ảnh về. Chưa đạt vì bài thử còn ba lỗi NHẸ: một ca báo xanh oan (D4 ở màn 1280 px), một tiêu đề hứa quá điều máy đo, và hai chỗ ghi z-index cũ trong kế hoạch. Không lỗi nào đụng tiền, điểm, ví, bảo mật, ngoài Phạm vi hay file Cấm. Theo LUAT_XAY_APP §6.5, phiên chính tự làm vòng sửa 4.

KHÔNG ĐẠT  (chỉ còn lỗi NHẸ)

LỖI TÌM ĐƯỢC:
1. cong_cu/thu_ANHXEM1.js:479 (cùng :525 và trang_thai.md:267) — ca D4 [1280px] báo xanh oan — K3 — NHẸ
   - Chuyện gì: dòng 479 chỉ nạp các luật `.logo-*` / `.btn-remove-logo` của khối <style> InvoiceSettings. Nó bỏ mất luật
     `.btn { … padding: 0.5rem 1rem … }` ở InvoiceSettings.jsx:1248, nằm cùng khối <style>.
   - Luật này viết thẳng trong trang nên đứng SAU index.css. Vì vậy nó đè `.nc-nho`: nút "Tải ảnh về" thật có padding 8px 16px, cao hơn nút trong bài thử.
   - Mình đo lại bằng Chromium với ĐỦ khối <style> 1238–1319:
     - Bản trước vòng sửa 2 (không gap): ở CẢ 390 lẫn 1280 px, góc nút Tải (cả lùi 1 px lẫn lùi 4 px) đều thuộc `btn-remove-logo`.
     - Bản HEAD (gap 12px): sạch ở cả hai màn.
   - Thế mà D4 [1280px] XANH trên 90ab72d9. Mình chạy `dot_bien.py --cay-goc 90ab72d9`: chỉ D4 [390px] đỏ.
   - Kết luận: ca 1280 xanh cả trước lẫn sau khi vá. Chú thích "CSS thật" ở :525 và trang_thai.md:267 là khẳng định thiếu (K1).
   - Bản vá gap 12px là ĐÚNG. Lỗi nằm ở bài thử.
   - Sửa: nạp nguyên khối <style> 1238–1319 vào D4 (đặt trong body, sau index.css). D4 [1280] sẽ đỏ trên 90ab72d9; ghi lại bằng chứng đỏ.
   - Tệp đo: /tmp/claude-0/s/785004259663/scratchpad/do_logo3.js

2. cong_cu/thu_ANHXEM1.js:453 — tiêu đề mục D hứa quá điều máy đo — K1 — NHẸ
   - Tiêu đề ghi "DOM dựng từ cây component thật + CSS thật (… khối <style> logo)".
   - Thật ra logo ở D1/D4 là DOM chép tay (:525 tự ghi "DOM chép"), và CSS logo chỉ là vài dòng lọc ra (lỗi 1). Soát vòng 2 đã nêu; đầu tệp đã sửa, dòng tiêu đề thì chưa.

3. viec/ANH-XEM-1/ke_hoach.md:8 và :33 — hồ sơ còn số cũ — K1/K4 — NHẸ
   - :8 ghi "z-index 9200 (… dưới hỏi PIN 9500 …)"; :33 ghi "z-index … > 2000 và < 9500".
   - Mã thật là 9995 (index.css:1069). Ca X2b đòi > max(9500, chuông 9990).
   - Đổi số mà chưa grep cả file tìm câu cùng nghĩa.

NGHI NGỜ:
- X2c (thu_ANHXEM1.js:299) có tên "điện thoại 390 px không tràn" nhưng chỉ dò chữ `max-height: 85vh`, tức dòng dự phòng.
  - Đột biến BV-HOP-THAP-85VH xoá dòng `min(85vh, 100dvh − 120px)` mà X2c vẫn xanh; chỉ D1 [844×390] bắt.
  - Cổng PR không có Chromium thì phần màn thấp không được canh. Đã ghi "CHƯA KIỂM", nhưng tên ca vẫn hứa quá.
- InvoiceSettings.jsx:1248: luật `.btn` không giới hạn phạm vi, rò ra cả app khi màn In hoá đơn đang mở, làm nút "Tải ảnh về" kiểu `nho` thành cỡ thường. Có từ trước, nên ghi Phát hiện.
- Hộp `role="dialog"` không chuyển tiêu điểm vào hộp và không có aria-modal. Người dùng bàn phím: Tab vẫn đi qua trang phía sau. Esc vẫn đóng được. Chỉ là khả năng tiếp cận.
- Trang phía sau vẫn cuộn được khi hộp mở (giống `.kho-anh-to` cũ).

NGHIỆM THU: 6/7 mục có bằng chứng · mục thiếu: A7 (chủ quán thử tay — không tính lỗi máy)
- A1 CÓ: X1a–f, X3a–i, X4a–g, X5a–c, X6.
  - D1 ×9 (390×844 · 1280×800 · 844×390 × hoá đơn / thẻ / logo) đủ 4 cạnh; D3 hàng opacity 0.5. Mình chạy: 129 · 0.
- A2 CÓ:
  - Dựng thật: O1–O2 ×6 loại, O9, M1 ×6, M3, M6–M8, M11, M13–M14, M17, M19.
  - Chỉ có ca dò mẫu nguồn: quà / nhóm / logo / đầu thẻ (N1–N3). Lệch nhẹ chữ "không dò chuỗi" của A6, đã khai ở đầu bài thử.
- A3 CÓ: O1–O8 ×6 loại.
- A4 CÓ: O5–O6, M2, M4, M9, M12, M15–M16, M20, N2, D4.
- A5 CÓ: N4–N6, M10, M18. `git diff 76694d9^ HEAD -- server client/src/utils/api.js ban_mau_pos BanHangMoi.jsx app_kh HOP_DONG_API_KH.md` ra rỗng.
- A6 CÓ (trừ `cong.js chay`, theo dặn):
  - Đỏ trên gốc: mình chạy `--cay-goc 76694d9` → sập vì chưa có XemAnh.jsx / anh.js.
  - Đỏ trước vòng sửa 2: `--cay-goc 90ab72d9` → 123 · 6, khớp bang_chung_do.txt từng dòng.
  - Đột biến: mình chạy 6 đột biến vòng sửa 2 → BẮT 6/6, đối chứng 129 · 0. Bảng trang_thai liệt kê đủ 61 tên, khớp `--liet-ke`.
  - npm test --day-du: ghi trong trang_thai (cây be7b7938). Sau be7b7938 chỉ đổi tệp viec/.
- A7: chưa làm.

Trả lời từng mục:
1. K3 — bài thử
   - Đỏ trên gốc và đỏ trước vòng sửa 2: đã kiểm như A6.
   - X6 (thu_ANHXEM1.js:205-208) đo đúng thứ nó hứa: đích = document.body. VS-CONG-SAI-DICH → ✗ X6 (đích undefined, vì document giả không có firstElementChild — vẫn bắt).
   - D1 844×390 kiểm đủ trên / dưới / trái / phải. Riêng `muonW` (:509) chép cùng công thức CSS, nhưng phép bốn cạnh thì độc lập.
   - D3 (:500-516) đo độ đục cả chuỗi cha và điểm giữa nav / chuông bằng elementFromPoint. BV-CONG-TAI-CHO → {"mo":0.5,…}.
   - D4: xem lỗi 1.
   - react-dom giả (:179) để '#cong' đúng chỗ trong cây, và `bam` (:113-117) nổi bọt theo `cha`. Khớp cách React thật nổi bọt sự kiện qua portal.
   - Mục D dời '#cong' ra cuối body (:458-466), khớp vị trí DOM thật.
   - Thiếu Chromium: mình chạy → "⚠ CHƯA KIỂM" · 116 · 0. Đúng khuôn DTDINH1.
2. K4 — đường song song
   - Click: XemAnh.jsx chặn nổi bọt ở mọi chỗ — nền :33/:35, hộp :36, ✕ :37, nút Tải :19, nút xem :51.
   - Đã grep `onKeyDown|onMouseDown|onPointerDown|onTouchStart|onSubmit|onDoubleClick|onContextMenu|<form` cả client/src. Không khối cha nào của 11 chỗ gọi BamXemAnh / NutTaiAnh có các sự kiện này:
     - QuyCach.jsx:22 (div onKeyDown) là khối anh em của KhoiAnh, không phải cha (TheNguyenLieu.jsx:139-140).
     - Customers.jsx:373, ThongTinMon.jsx:39 không chứa ảnh.
     - Không có `<label>` / `<button>` / form nào bao quanh.
   - Không có `addEventListener('mousedown'|'click'|…)` kiểu "bấm ra ngoài" nào.
   - Esc chỉ một chỗ nghe (XemAnh.jsx:29).
   - Không còn luật toàn cục `img` / `button` / `b` nào ngoài khung in.
   - Bài cũ có react-dom giả: NHUCAU1:78, THONGTINMON1:84, QUYENRA1:398, NHANRO1:77 đều có `createPortal`. Các bài dùng react-dom/server không bao giờ mở hộp (BamXemAnh chỉ vẽ XemAnh khi `mo`).
   - `.kho-anh-to`: còn đúng ở chữ tên ca DTDINH1:117, đã ghi Phát hiện.
3. K5 — chặn nhầm
   - Không thấy luồng hợp lệ nào bị đổi oan.
   - Bấm ảnh thẻ không còn mở chọn tệp: đúng A3. Danh sách nguyên liệu / tồn kho, lưới món, ô tròn nhu cầu, Bán hàng giữ nguyên (N4–N6, M10, M18).
   - In phiếu kho: `body * { visibility:hidden }` (inPhieuKho.css:7) nên hộp nằm ở body cũng không lọt vào bản in.
4. K1 — khẳng định không căn cứ: lỗi 1–3.
   - Đã đối chiếu đúng: z thông báo 10000 / sổ chuông 10001–10002 (index.css:914-929); chuông 9990 (:946); 61 đột biến; 116 = 129 − 13 ca mục D; các dòng bang_chung_do khớp lần chạy của mình.
5. Đường tiền: không đụng. Diff server, api.js, BanHangMoi đều rỗng.
6. P1
   - Commit src cuối a876914e, sau đó là commit dist ca08e9cf.
   - dist có `calc(100dvh - 120px)`, `.xem-anh-nen{…z-index:9995…}`, `gap: 12px` của logo, `createPortal(…,document.body)`.
   - Không có chuỗi DevTools (P2).
7. Nghiệm thu: xem trên.
8. Đơn giản
   - XemAnh.jsx:19 — `if (e)` thừa, vì lời gọi luôn có e.
   - XemAnh.jsx:28-32 — hàm onDong mới mỗi lần vẽ làm gắn lại lắng nghe phím. Vô hại.
   - utils/anh.js:63 — `khongDau` là bản bỏ dấu thứ 4. Đã ghi Phát hiện.
   - SanPham.jsx — nút tải viết tay còn trùng NutTaiAnh. Đã ghi Phát hiện.
   - utils/anh.js:65 — tên mặc định 'anh-mon' dùng cho mọi loại ảnh.
   - Không có chỗ nào quá phức tạp cần làm lại.

CHƯA SOÁT ĐƯỢC:
- `npm test --day-du` (theo dặn), `cong.js chay`, chạy đủ 61 đột biến (mới chạy 6).
- DONHOP1 D11 trên HEAD (cần máy chủ + Chromium).
- Cổng GitHub Actions thật.
- Safari / iOS: `<a download>`, dvh, portal.
- React thật trong trình duyệt: mình chỉ đọc mã và soi bản giả, chưa bấm trên app chạy thật.

BÀI HỌC:
- KHOÁ (K3): ca đo bố cục bằng Chromium phải nạp NGUYÊN khối <style> của màn, không lọc theo tên lớp. Luật toàn cục như `.btn` đổi cỡ phần tử đang đo. Mỗi bề rộng màn phải có bằng chứng đỏ riêng; bề rộng nào xanh trên gốc thì không được tính là phép bắt lỗi đó.
- NGUYÊN TẮC (K1): sửa một con số trong mã thì grep cả viec/<MÃ>/ke_hoach.md, không chỉ trang_thai.md.
```

## Vòng sửa 3 (sau soát vòng 3 — chỉ lỗi NHẸ ở bài thử / hồ sơ; mã chạy cho quầy KHÔNG đổi)
- Đếm vòng: soát 3 lần, sửa tới đây là vòng 3 (vòng 1 sau soát 1, vòng 2 sau soát 2) — trong giới hạn 3 vòng sửa của `/lam-viec` bước 8; người
  soát ghi "vòng sửa 4" là đếm nhầm.
- Lỗi 1: D1 (logo) + D4 nạp NGUYÊN khối `<style>` của InvoiceSettings có `.logo-upload` (bắt buộc đúng MỘT khối, không thì bài ném lỗi), đặt sau
  index.css như trên trang thật. Trên src trước vòng sửa 2 (`--cay-goc 90ab72d9 --het`): thêm `✗ D4 [1280px] … [false,true,true,true]` → 121 đạt · 8 hỏng
  (trước là 123 · 6 vì D4 [1280px] xanh oan). Trên HEAD: 129 · 0. Đột biến thêm BV-LOGO-KHONG-GAP-1280 (khoá riêng `✗ D4 [1280px]`).
- Lỗi 2: tiêu đề mục D ghi đúng: hoá đơn / ô thẻ / hàng gift dựng từ cây component thật; logo là DOM chép; CSS logo = NGUYÊN khối <style> của màn.
- Lỗi 3: ke_hoach.md dòng 8 + 33 sửa số z-index (9995; > max(9500, chuông), < 10000), giữ một câu nói kế hoạch đầu ghi gì. grep `9200` khắp
  client/src, cong_cu, viec/ANH-XEM-1: còn ở trang_thai.md (lời ghi lịch sử + trích nguyên văn soát) — giữ.
- Nghi ngờ X2c: ca đổi tên "(mẫu nguồn — cỡ thật đo ở D1)" và dò thêm dòng `max-height: min(85vh, calc(100dvh - 120px))` ngay sau dòng 85vh →
  BV-HOP-THAP-85VH nay đỏ cả X2c (canh được cả khi cổng PR thiếu Chromium). Trên 90ab72d9: ✗ X2c.
- Không làm (ghi Phát hiện): `.btn` không giới hạn phạm vi ở InvoiceSettings; hộp chưa chuyển tiêu điểm / aria-modal; trang sau vẫn cuộn khi hộp mở.
- Đột biến sau vòng sửa 3 (`python3 viec/ANH-XEM-1/dot_bien.py`): 62 đột biến · BẮT 62 · SỐNG 0 · HỎNG 0 · LẠC 0, đối chứng XANH 129 · 0;
  BV-LOGO-KHONG-GAP-1280 → `✗ D4 [1280px] … [false,true,true,true]`.
- Kiểm sau vòng sửa 3 (cây = b95fce95): `npm test -- --day-du` → `ĐẾM (không đoán): PASS 210 · FAIL 0 · CẢNH BÁO 1` (cảnh báo có từ trước:
  packages.js:196); `--so-ca 76694d9` → ANHXEM1 129 · DONHOP1 45.

## Soát độc lập — vòng 4 (/ra-soat sau vòng sửa 3, agent độc lập, nguyên văn)
```
Tóm lại: phần mã chạy cho quầy vẫn đúng. Mình chạy lại thì bài thử ra 129 đạt · 0 hỏng, cả 62 đột biến đều bị bắt (đối chứng 129 · 0), và chạy bài thử mới trên mã cũ 90ab72d9 cũng ra đúng 121 · 8 như hồ sơ ghi. Vẫn KHÔNG ĐẠT vì còn 1 chỗ thiếu ở ảnh món và 3 lỗi hồ sơ / chú thích. Cả bốn đều NHẸ: không đụng tiền, điểm, ví, không lộ thông tin, không ra ngoài Phạm vi, không đụng file Cấm. Đây là lần soát sau vòng sửa 3, nên theo LUAT_XAY_APP §6.5 phiên chính tự làm vòng sửa 4 rồi dừng, không gọi soát nữa.

KHÔNG ĐẠT  (chỉ còn lỗi NHẸ)

LỖI TÌM ĐƯỢC:
1. Ảnh món: người không có quyền "Sửa món, giá" thấy ảnh nhỏ mà không xem to, không tải được.
   - Chỗ: client/src/pages/Kho/SanPham.jsx:239 (cùng SanPham.jsx:146 và Kho/DanhSachMon.jsx:170).
   - Chuyện gì:
     - Quản lý vào được Kho › Món & công thức: `quanLy` ở Kho/index.jsx:70; tab 'sp' ở :170.
     - Quyền sửa món tách riêng: `duocSua = hasPermission('sua_mon_gia')` ở SanPham.jsx:131. Quyền này cài theo vai trò (server/nang_cap/069_tach_quyen.js:11).
     - Lưới món vẫn hiện ảnh 36 px cho mọi người (DanhSachMon.jsx:170). Nhưng mở món thì `{duocSua && (sp ? <AnhMonSua …/> : …)}` (SanPham.jsx:239) không vẽ ảnh nào.
     - Hậu quả: người này không có chỗ nào để xem to hay tải ảnh món.
   - Trái với: A2 "bấm ảnh nhỏ = xem to ở MỌI chỗ" và A4 "ai xem được ảnh đó thì tải được".
   - Hồ sơ ghi sai cho vai trò này: trang_thai.md:19 "GIỮ: bấm thẻ = mở màn sửa món (xem to ở đó)" và ke_hoach.md:28 "(xem to ở trong thẻ)".
   - Có từ trước (ANH-TAI-1 cũng chỉ cho người sửa), máy chủ trả ảnh công khai (products.js:492). Hiện ảnh chỉ để xem không đổi quyền sửa.
   - Khuôn: K4 + K1. NHẸ.
   - Cách vá gọn: khi `!duocSua && sp?.anh` thì vẽ `<BamXemAnh anh={sp.anh} … layTep={api.taiTep}><img …/></BamXemAnh><NutTaiAnh … nho />`, thêm một ca thử và một đột biến.
   - Nếu chat coi chỗ này là ngoài phiếu: ghi Phát hiện và sửa hai câu trong bảng rà.
2. cong_cu/thu_ANHXEM1.js:17-18 — chú thích đầu tệp đã cũ.
   - Đầu tệp vẫn ghi "Mục D (vòng sửa 1–2) … CSS thật (index.css, kho.css, dòng .logo-* / .btn-remove-logo của InvoiceSettings)".
   - Sau vòng sửa 3, bài nạp NGUYÊN khối `<style>` có `.logo-upload` (:479-484) và dùng cho D1 logo / D4 (:492, :536).
   - Vòng sửa 3 sửa tiêu đề mục D (:453) mà không grep câu cùng nghĩa ở đầu tệp. Đây là ngược lại đúng lỗi 2 của soát vòng 3: lần đó đầu tệp đúng, tiêu đề sai.
   - Khuôn: K1 (chú thích là khẳng định — TU-CHAY-6) + K4 (sửa một câu thì grep cả file). NHẸ.
3. viec/ANH-XEM-1/trang_thai.md:49 — Phát hiện ghi "`layTep={api.taiTep}` … (9 chỗ)".
   - grep client/src ra 11 chỗ `layTep={api.taiTep}`, cộng 2 chỗ `apiChung.taiTep` ở InvoiceSettings = 13.
   - Số 9 là số của soát vòng 1, chưa cập nhật.
   - Khuôn: K1. NHẸ.
4. cong_cu/thu_ANHXEM1.js — bài thử dài 587 dòng, phiếu cho ~250 dòng thử (`git diff --shortstat … -- cong_cu` = 589 dòng thêm).
   - Không có dòng Phát hiện / lý do nào trong trang_thai.md hay ke_hoach.md (ke_hoach.md:29 chỉ nói về ngân sách code).
   - Khuôn: tiêu chí đơn giản / K6. NHẸ.

NGHI NGỜ:
- client/src/pages/BanHang/AnhMon.jsx:107: `aria-label={`Đổi ảnh ${ten}`}` đè chữ đang hiện. Khi nút hiện "Chọn ảnh" hay "Đang lưu…", trình đọc màn hình vẫn đọc "Đổi ảnh". Chỉ là khả năng tiếp cận.
- client/src/utils/anh.js:62 `DUOI_ANH` chỉ có jpeg / webp / png, nên ảnh gif hay svg tải về mang đuôi .jpg (có từ ANH-TAI-1).
  - Logo cũ lưu dạng data URL không base64: nút "Tải ảnh về" vẫn hiện (taiDuoc, :87), bấm vào thì báo lỗi "Ảnh không đọc được" (:79).
  - Logo mới qua taiLogo luôn là base64 (utils/thuNhoAnh.js:42), nên chỉ gặp với dữ liệu cũ.
- D2 chỉ đo hàng gói nạp. Ô ảnh quà nằm trong ô bảng (`<td>`, Settings.jsx:1586-1588) với 3 nút, `.at-o` rộng tối đa 150 px. Chưa đo bảng quà ở màn 390 px có bị tràn ngang không.

TRẢ LỜI TỪNG MỤC:
1. K3 — bài thử có giá trị không
   - Mình chạy:
     - HEAD: 129 · 0.
     - Cây gốc 76694d9: sập (chưa có XemAnh.jsx / anh.js), khớp bang_chung_do.txt.
     - Cây 90ab72d9 kèm bài hiện tại: 121 · 8 (X6, X2c, D1 844×390 ×3, D3, D4 390, D4 1280), khớp bang_chung_do.txt từng dòng.
     - Không có Chromium: "⚠ CHƯA KIỂM" · 116 · 0.
     - Đột biến: 62/62 BẮT, đối chứng 129 · 0 (`--liet-ke` = 62, bảng trang_thai có 62 tên).
   - D4 [1280px] nay đỏ trên bản chưa vá, nên lỗi xanh oan của soát vòng 3 đã hết.
   - Ngữ cảnh CSS của mục D:
     - Hoá đơn, ô thẻ, hàng gift dựng từ cây component thật.
     - Logo là DOM chép tay, ghi đúng ở tiêu đề :453 và :530, nhưng đầu tệp ghi sai (lỗi 2).
     - CSS logo là nguyên khối `<style>`, đặt sau index.css (:479-484).
   - Không tìm thêm ca xanh oan nào.
   - BV-LOGO-KHONG-GAP-1280 (dot_bien.py:99) thay đúng y chuỗi như BV-LOGO-KHONG-GAP (:97), chỉ khác mẫu dòng đỏ — chấp nhận được.
2. K4 — đường song song
   - grep client/src:
     - `<OAnhThe` / `<OAnhCoDinh`: 8 chỗ, đều có layTep.
     - `<AnhNho`: 3 chỗ; NguyenLieu.jsx:71 và TonKho.jsx:72 cố ý không có xem.
     - `<KhoiAnh`: 2 chỗ. `<BamXemAnh` / `<NutTaiAnh`: đủ ở NhuCau, InvoiceSettings, XemPhieu, SanPham, AnhNguyenLieu.
     - `type="file"`: 10 chỗ, `<img`: 18 chỗ. Phần màn quản lý đã xử lý.
     - `backgroundImage`: không có. ManKhach loại 'anh' chưa có chỗ lưu ảnh (ManKhach.jsx:13).
   - Sót: ảnh món với người không có quyền sửa (lỗi 1).
   - Phím Esc chỉ một chỗ nghe (XemAnh.jsx:29).
3. K5 — chặn nhầm
   - Không thấy luồng hợp lệ nào bị đổi oan.
   - Bài cũ mình chạy lại: thu_ANHTHE1 187 · 0, thu_ANHTAI1 21 · 0, thu_ANHAPP1 88 · 0.
   - HangThe không có onClick ở khối cha bọc ô ảnh (HangThe.jsx:130, :138).
   - `api.taiTep` không gửi token (api.js:102-109, :289-294), nhưng mọi đường ảnh thẻ / nhu cầu / món đều là GET công khai (server/utils/anhThe.js:69, products.js:492, :518).
4. K1 — khẳng định không căn cứ
   - Sai: lỗi 2, lỗi 3, và trang_thai.md:19 / ke_hoach.md:28 (trong lỗi 1).
   - Đối chiếu đúng:
     - 121 · 8, 129 · 0, 116 · 0, 62 đột biến.
     - ke_hoach.md:8 / :34 ghi z-index 9995, khớp index.css.
     - Đếm vòng trong trang_thai đúng.
5. Đường tiền (P3/P4)
   - `git diff 76694d9^ HEAD -- server client/src/utils/api.js ban_mau_pos client/src/pages/BanHang/BanHangMoi.jsx app_kh HOP_DONG_API_KH.md TIEN_DO_POS.json` ra rỗng.
   - Mọi tệp đổi đều trong Phạm vi.
6. P1 — client/dist/
   - Commit src cuối a876914e, commit dist sau đó ca08e9cf.
   - Mình build ra thư mục nháp (/tmp/claude-0/s/785004259663/scratchpad/dist4): ra index-Dr4lx62p.js và index-qXKzLFqO.css, trùng đúng tên băm mà client/dist/index.html đang trỏ, nên dist khớp src.
   - Cây làm việc sạch.
7. Nghiệm thu: xem dòng NGHIỆM THU dưới.
8. Đơn giản
   - Bài thử vượt ngân sách mà không ghi lý do (lỗi 4).
   - Hai đột biến logo dùng cùng một phép thay (dot_bien.py:97, :99): gộp được thành một đột biến đòi đủ cả hai dòng D4.
   - Các chỗ đã ghi Phát hiện:
     - SanPham.jsx:107-110, :121 có nút tải viết tay trùng NutTaiAnh.
     - utils/anh.js:63 `khongDau` là bản bỏ dấu thứ 4.
     - XemAnh.jsx:19 có `if (e)` thừa.

NGHIỆM THU: 4/7 mục có bằng chứng · mục thiếu: A2, A4 (cùng một nhánh: ảnh món với người không có quyền sửa món — lỗi 1); A7 chưa làm (thử tay của chủ quán, không tính lỗi máy)
- A1 CÓ: X1a–f, X3a–i, X4a–g, X5a–c, X6, D1 ×9, D3.
- A2 THIẾU một nhánh (lỗi 1). Phần còn lại có: O1–O2 ×6 loại, O9, M1 ×6, M3, M6–M8, M11, M13–M14, M17, M19, N1–N3.
- A3 CÓ: O1–O8 ×6 loại.
- A4 THIẾU một nhánh (lỗi 1). Phần còn lại có: O5–O6, M2, M4, M9, M12, M15–M16, M20, N2, D4.
- A5 CÓ: N4–N6, M10, M18, và diff rỗng ở mục 5.
- A6 CÓ:
  - Đỏ trên gốc, 62/62 đột biến, `npm test --day-du` (cây b95fce95), dist khớp src.
  - `cong.js chay` phiên chính chạy sau cùng, theo dặn không tính.
- A7: chưa làm.

CHƯA SOÁT ĐƯỢC:
- `npm test --day-du` (theo dặn không chạy lại), `cong.js chay`, DONHOP1 D11 trên HEAD (cần máy chủ + Chromium).
- Cổng GitHub Actions thật.
- Safari / iOS: tải bằng `<a download>`, dvh, portal.
- React thật trong trình duyệt: mình chỉ đọc mã, chạy bài thử với React giả và đo Chromium.
- Bảng quà ở màn 390 px.

BÀI HỌC:
- KHOÁ (K1/K4): bảng rà K4 mà ghi "GIỮ … (xem / làm ở chỗ khác)" thì phải đọc điều kiện vẽ của chỗ khác đó theo TỪNG vai trò (`duocSua &&`, `laChu &&`). Một câu "xem to ở đó" phủ cho mọi vai trò mà nhánh vẽ lại có cổng quyền là đường song song bị bỏ sót.
- NGUYÊN TẮC (K4, lặp lần 2 trong cùng việc): sửa một câu mô tả cách kiểm ở MỘT chỗ (tiêu đề mục) thì grep cả bài thử tìm câu cùng nghĩa (đầu tệp, chú thích ca), theo hai chiều. Soát vòng 3 bắt tiêu đề sai đầu tệp đúng, vòng này bắt ngược lại.
- NGUYÊN TẮC: một con số trích trong Phát hiện ("9 chỗ") phải đo lại sau mỗi vòng sửa, như số ca và số đột biến (đã có trong Bổ sung 11.11 K1, nhưng mới áp cho số ca / đột biến).
```

## Vòng sửa 4 (LUAT_XAY_APP §6.5: hết 3 vòng sửa, lần soát cuối chỉ còn lỗi NHẸ → sửa đúng các lỗi soát vòng 4 nêu, không gọi soát nữa)
- Lỗi 1 (ảnh món, người không quyền "Sửa món, giá"): SanPham.jsx thêm `AnhMonXem` (ảnh 72 px bọc BamXemAnh + NutTaiAnh, KHÔNG ô chọn tệp / Đổi / Xoá);
  SuaMon: dòng gác cũ `{duocSua && (sp ? <AnhMonSua …/> : <AnhMonMoi …/>)}` GIỮ NGUYÊN + dòng riêng `{!duocSua && sp?.anh && <AnhMonXem sp={sp} />}`.
  (Bản đầu viết gộp `duocSua ? (…) : sp?.anh && <AnhMonXem/>` → npm test đỏ `thu_QUYENRA1 T3j` (khoá dòng gác AnhMonSua sau sua_mon_gia, L5).
  K8: phép kiểm đúng — lỗ nó canh là phần SỬA ảnh phải sau quyền; viết lại code cho dòng gác nguyên văn, KHÔNG sửa QUYENRA1 → 77 · 0.) Không đổi quyền: ảnh món là GET công khai
  (products.js — soát vòng 4 dẫn :492), lưới món đã hiện ảnh cho người này. Bài thử: M21 (có AnhMonXem — dựng thật; bản chưa có → undefined, không sập),
  M22 (bấm → hộp đúng ảnh, không ô tệp / Đổi / Xoá), M23 (đúng một nút Tải → api.taiTep(ảnh), tra-hoa-cuc.webp), N7 (mẫu nguồn — SuaMon quá lớn để dựng:
  nhánh quyền ở chỗ gọi). Trên src TRƯỚC vòng sửa 4 (`--cay-goc e4fc94d7 --het`): `✗ M21 … — undefined` · `✗ N7 …` → 129 đạt · 2 hỏng.
  Đột biến: BV-MON-CHI-XEM-KHONG-ANH (bỏ dòng AnhMonXem → N7) · VS-MON-CHI-XEM-CA-NGUOI-SUA (bỏ `!duocSua &&` → N7) · VS-MON-CHI-XEM-KHONG-XEM (→ M22) ·
  VS-MON-CHI-XEM-KHONG-TAI (→ M23); VS-MON-XEM-KHONG-LAYTEP neo lại (`…layTep={api.taiTep}><span` — chuỗi cũ khớp 2 lần sau khi thêm AnhMonXem, báo HỎNG)
  → 66 đột biến · BẮT 66, đối chứng 133 · 0.
  Bảng rà K4 dòng "Ảnh món — lưới" và ke_hoach.md dòng 28 sửa theo.
- Lỗi 2: đầu thu_ANHXEM1 ghi đúng cách đo mục D (logo = DOM chép, CSS logo = NGUYÊN khối <style>); grep "dòng .logo" / "CSS thật" cả tệp: tiêu đề mục D,
  chú thích D4 và đầu tệp nay cùng một nghĩa.
- Lỗi 3: Phát hiện `layTep` đếm lại (13 + 2 = 15 chỗ, có 2 chỗ mới của AnhMonXem).
- Lỗi 4: ghi lý do vượt ngân sách dòng thử ở Phát hiện (608 + dòng thử; 173 + / 56 − dòng mã).
- Không làm (nghi ngờ, không phải lỗi): aria-label "Đổi ảnh" cố định ở OAnhThe; đuôi .jpg cho gif / svg và logo cũ dạng data URL không base64 (có từ trước);
  bảng quà ở 390 px chưa đo — thêm vào CHƯA KIỂM.
- Sự cố: lỡ tạo tệp rỗng `viec/ANH-XEM-1/ke_hoach.md.kiem` (tệp chưa theo dõi, KHÔNG commit); người gác RM-NHAP chặn xoá ngoài nháp — làm theo,
  không lách. Stop hook đòi commit tệp chưa theo dõi (nhắc 3 lần) → đã commit tệp rỗng đó (087f79bc, lời commit ghi rõ) — nhờ chủ quán / chat xoá khi gộp. Cổng `cong.js` dựng cây từ commit (`git archive`) nên không ảnh hưởng.
- Số ca sau vòng sửa 4 (`--so-ca 76694d9`): ANHXEM1 133 · DONHOP1 45 (bang_chung_do.txt).
SOÁT LẦN CUỐI: chat soát thay

## Bài học
Gom sự cố của việc (bước 11.1): soát độc lập KHÔNG ĐẠT 4 lần (vòng 1 ảnh hoá đơn 84 px + X2c xanh oan; vòng 2 hàng tắt opacity làm mờ hộp, thiếu
Chromium thì đỏ cứng, nút Xoá logo đè nút Tải; vòng 3 D4 [1280px] xanh oan vì CSS logo lọc theo tên lớp; vòng 4 ảnh món của người không quyền
sửa); npm test đỏ bất ngờ 2 lần (kho nông → `--unshallow`; QUYENRA1 T3j khi viết gộp dòng gác AnhMonSua); người gác chặn: B-PHANTICH (lệnh
ghép / heredoc kèm lệnh khác — tách lệnh, viết script vào nháp), RM-NHAP (xoá tệp ngoài nháp — tệp rỗng lỡ tạo, để chủ quán xoá); tự sinh
lỗi: chú thích `//` giữa dòng nuốt phần còn lại của biểu thức (bài thử sập, sửa ngay).

- **KHOÁ** — đã làm trong Phạm vi:
  - Thành phần phủ toàn màn phải đo THẬT trong Chromium, đủ BỐN cạnh, có màn thấp (844×390), có hàng cha `opacity < 1` (D1 ×9, D3); CSS
    của màn nạp NGUYÊN khối `<style>` (D4 ×2) — mỗi bề rộng có bằng chứng đỏ riêng (bang_chung_do.txt). Đột biến BV-CONG-TAI-CHO(-HD),
    BV-LOGO-KHONG-GAP(-1280), BV-HOP-THAP-85VH.
  - Bài Chromium thiếu trình duyệt → "CHƯA KIỂM", không đỏ (thu_ANHXEM1 mục D, khuôn DTDINH1).
  - Đề xuất NGOÀI Phạm vi (kiem_tra_truoc_khi_giao.js chỉ được THÊM phép — để chat soát duyệt): phép tĩnh "tệp `cong_cu/thu_*.js` có
    `chromium.launch` thì phải có chuỗi `CHƯA KIỂM`". Ca đỏ: bản thu_ANHXEM1 ở commit 90ab72d9 (gọi `chromium.launch()` trần).
- **NGUYÊN TẮC** — đề xuất cho KHUON_LOI.md (ngoài Phạm vi, máy không sửa):
  - K4 · Lớp phủ `position: fixed` dùng ở nhiều màn → vẽ vào `document.body` (createPortal) ngay từ đầu. Vẽ tại chỗ thì MỌI khối cha là
    đường song song: luật `<lớp> img`, `opacity < 1`, `transform`, `filter`, z-index của phần tử định vị (Đã gây: ANH-XEM-1 vòng 1 ảnh hoá đơn 84 px,
    vòng 2 hàng gói nạp tắt làm hộp mờ và thanh dưới đè lên).
  - K4 · Bảng rà ghi "GIỮ — xem / làm ở chỗ khác" thì đọc điều kiện vẽ của chỗ khác đó theo TỪNG vai trò (`duocSua &&`, `laChu &&`)
    (Đã gây: ANH-XEM-1 vòng 4 — người không quyền "Sửa món, giá" không có ảnh món nào để xem).
  - K1/K4 · Sửa một câu mô tả cách kiểm / một con số → grep cả bài thử (đầu tệp, tiêu đề mục, chú thích ca) và cả `viec/<MÃ>/ke_hoach.md`, hai chiều;
    số trích trong Phát hiện đo lại mỗi vòng như số ca (Đã gây: vòng 3 tiêu đề sai — đầu tệp đúng; vòng 4 ngược lại; "9 chỗ" thành 15).
  - K8 · Bài cũ khoá NGUYÊN VĂN một dòng gác quyền → thêm hành vi mới ở dòng RIÊNG, không viết gộp vào dòng đó (Đã gây: vòng sửa 4 đỏ
    QUYENRA1 T3j; sửa code, không sửa phép).
- **BỎ**:
  - Kho mây mở nông làm 3 bài so lịch sử đỏ — skill đã có bước `--unshallow`; một lần.
  - Chú thích `//` chèn giữa dòng nuốt biểu thức — lỗi gõ, bài sập ngay nên tự lộ.
  - Tệp rỗng lỡ tạo bằng `open(...,'w')` trong script nháp — một lần; người gác đã chặn đúng.
- Dọn (11.3): không thấy lời dặn nào trong KHUON_LOI.md / CLAUDE.md mà việc này làm thay bằng phép kiểm.

## Báo cáo 7 mục
```
VIỆC:        ANH-XEM-1 — mọi ảnh ở màn quản lý: bấm ảnh nhỏ = xem to (một khuôn chung) + nút "Tải ảnh về"
ĐÃ SỬA:      client/src/components/XemAnh.jsx:15 NutTaiAnh · :27 XemAnh (nền tối, ✕ / nền / Esc, vẽ vào body :43 createPortal) · :46 BamXemAnh
             client/src/utils/anh.js:12 luuAnhVe · :32 taiDuoc · :33 taiAnhVe (tải đúng byte máy chủ; data URL giải mã tại chỗ) — Kho/chung.js:179 xuất lại
             client/src/pages/BanHang/AnhMon.jsx:84 OAnhThe (bấm ảnh = xem to; "Đổi ảnh / Chọn ảnh" nút riêng chỉ chủ quán; Xoá; :110 Tải ảnh về)
             5 màn truyền layTep: CaiDat/HangThe.jsx:115,126 · GoiNap.jsx:69,74 · GiftCard.jsx:83 · Settings.jsx:1589 (quà) · Kho/DanhSachMon.jsx:66,118
             Kho/SanPham.jsx ảnh món sửa / mới bọc BamXemAnh; :130 AnhMonXem + :250 người không quyền sửa vẫn xem to + tải (vòng sửa 4)
             Kho/AnhNguyenLieu.jsx:34,64,68 + TheNguyenLieu.jsx (đầu thẻ, khối ảnh) · Kho/XemPhieu.jsx:61 ảnh hoá đơn (bỏ .kho-anh-to; kho.css:73)
             CaiDat/NhuCau.jsx:134-135 ảnh riêng trong bảng ảnh · InvoiceSettings.jsx:854,889 logo + :1295 gap nút Xoá logo
             index.css:1067 .at-o · :1069 .xem-anh-nen z 9995 · :1074 ảnh ≤ 96vw × min(85vh, 100dvh − 120px)
             cong_cu/thu_ANHXEM1.js (MỚI, 133 ca) · thu_DONHOP1.js D11 (.xem-anh-nen) · kiem_tra_truoc_khi_giao.js:911 chạy bài mới
BÀI THỬ:     chạy trên bản CHƯA vá (cây 76694d9) → ĐỎ: thu_ANHXEM1 sập (chưa có XemAnh.jsx / anh.js), thu_DONHOP1 ✗ D11 ×3;
             đỏ hành vi qua đột biến (BV-ANH-THE-LA-LABEL → ✗ O1, VS-HD-CON-LOP-RIENG → ✗ M17). Mỗi vòng sửa có đỏ riêng trên src trước vòng đó
             (vòng 1 D1 84 px · D2 72 px; vòng 2 121 · 8; vòng 4 129 · 2 — bang_chung_do.txt). Sau vá → XANH 133 · 0; DONHOP1 45 · 0.
             Đột biến 66 · BẮT 66 · SỐNG 0 · HỎNG 0 · LẠC 0, đối chứng 133 · 0. Thiếu Chromium → "CHƯA KIỂM", 116 · 0.
             npm test -- --day-du (cây 94ef18fb) → PASS 210 · FAIL 0 · CẢNH BÁO 1 (packages.js:196, có từ trước); dist khớp src.
ĐÃ RÀ K4:    grep `type="file"` · `<img` · `OAnhThe` · `AnhNho` · `KhoiAnh` trong client/src → bảng rà K4 (15 dòng) ở đầu trang_thai.md, mọi chỗ
             ảnh quản lý đã xử lý hoặc GIỮ có lý do (danh sách Nguyên liệu / Tồn kho / lưới món / ô tròn nhu cầu / Bán hàng — K5);
             grep `layTep={api.taiTep}` = 13 chỗ + 2 `apiChung.taiTep` (N1 khoá); khối cha của hộp: luật img / opacity / z-index → dứt bằng portal.
CHƯA KIỂM:   - A7 thử tay của chủ quán trên điện thoại (chưa làm).
             - Safari / iOS thật: tải bằng `<a download>`, `dvh`, portal — máy chỉ đo Chromium.
             - React thật trong trình duyệt: bài thử dùng React giả + dựng HTML đo bằng Chromium, chưa bấm trên app chạy thật.
             - Quà (Settings), nhóm (DanhSachMon), logo (InvoiceSettings), đầu thẻ nguyên liệu, chỗ gọi trong SuaMon: khoá bằng MẪU NGUỒN (N1–N3, N7) — màn quá lớn để dựng.
             - Bảng quà ở màn 390 px (ô ảnh 3 nút trong `<td>`) chưa đo tràn ngang.
             - Cổng GitHub Actions thật (không có Chromium → mục D thành CHƯA KIỂM ở đó).
             - DONHOP1 D11 chỉ chạy trong npm test trên máy mây (có Chromium).
GIT:         1fac1d08 ANH-XEM-1: ghi chuyện tệp rỗng đã commit theo stop hook
             087f79bc ANH-XEM-1: tệp RỖNG lỡ tạo (ke_hoach.md.kiem) — người gác RM-NHAP chặn xoá ngoài nháp; xoá khi gộp
             (+ commit ghi báo cáo này — chỉ viec/ANH-XEM-1/trang_thai.md)
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 4 · BỎ 3 — chi tiết ở ## Bài học
```

Nghiệm thu — đếm từng mục:
- A1 CÓ — khuôn chung: X1a–f (đóng ✕ / nền / Esc), X3a–i (tải đúng byte, data URL, blob: không tải, khoá bấm đôi, báo lỗi), X4a–g, X5a–c (dời luuAnhVe / tenTepAnh lên utils/anh.js), X6 (vẽ vào body), D1 ×9 (390×844 · 1280×800 · 844×390 × hoá đơn / thẻ / logo — ảnh vừa màn, giữ tỉ lệ, không tràn 4 cạnh), D3 (hàng opacity 0.5).
- A2 CÓ — bấm ảnh nhỏ = xem to: O1–O2 ×6 loại, O9, M1 ×6, M3, M11, M14, M19, M22; ảnh hoá đơn dùng khuôn chung, bỏ `.kho-anh-to` (M14, M17); chưa có ảnh → không mở gì (X4e, O8, M6–M7, M13); màn lớn: N1–N3, N7 (mẫu nguồn).
- A3 CÓ — O1–O8 ×6 loại: bấm ảnh không mở chọn tệp; Đổi ảnh chỉ chủ quán (O7); Xoá; Tải; chưa có ảnh → "Chọn ảnh" (O8); D2 bố cục 390 px.
- A4 CÓ — Tải ảnh về ở mọi chỗ còn thiếu, ai xem được thì tải được: O5–O6, M2 (manager), M4, M9, M12, M15–M16, M20, M23 (người không quyền sửa món), N2, D4 ×2.
- A5 CÓ — không đổi Bán hàng / giỏ / tab (N5, N6), danh sách Nguyên liệu / Tồn kho (N4), ô tròn nhu cầu (M18), Kho thẻ (M10); `git diff 76694d9^ HEAD -- server client/src/utils/api.js ban_mau_pos client/src/pages/BanHang/BanHangMoi.jsx` rỗng; QUYENRA1 T3j (dòng gác AnhMonSua sau sua_mon_gia) nguyên văn — 77 · 0.
- A6 CÓ — cong_cu/thu_ANHXEM1.js đỏ trên gốc; 66 đột biến BẮT; npm test + build + `--day-du` xanh; 4 vòng `/ra-soat` (chép nguyên văn); `cong.js chay` (dòng dưới).
- A7 CHƯA — chủ quán thử tay: (1) Cài đặt › Gói nạp: bấm ảnh một gói → ảnh to trên nền tối, bấm "Tải ảnh về" → ảnh lưu vào máy; bấm nền / ✕ → đóng.
  (2) Kho › Phiếu nhập có ảnh hoá đơn: bấm ảnh → xem to, xoay ngang điện thoại vẫn thấy ✕ và nút Tải. (3) Cài đặt › In hoá đơn: bấm logo → xem to; nút "Tải ảnh về" không dính nút Xoá logo.

## Cổng
`node tu_chay/cong.js chay . f17fa62e HEAD viec/ANH-XEM-1` (f17fa62e = 76694d9^, đứng ở HEAD 1fac1d08, cây sạch):
✓ CỔNG CHẠY ĐẠT

HEAD ĐÃ KIỂM: 1fac1d08

## Chat POS bàn 49 — ghép main b641593f + gộp
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: f1196f51

## Chat POS bàn 49 — vòng sửa (cổng GitHub không Chromium), 08.12 16:55
thu_DONHOP1 thêm ca tĩnh C6 (đỏ trên gốc ở mọi máy); SỐ CA ANHXEM1 = 120 theo cổng GitHub. SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: d908889e
