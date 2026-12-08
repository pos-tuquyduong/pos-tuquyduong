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
| Ảnh món — lưới Kho › Món | Kho/DanhSachMon.jsx `AnhMon` | — | GIỮ: bấm thẻ = mở màn sửa món (xem to ở đó). |
| Ảnh hoá đơn phiếu kho | Kho/XemPhieu.jsx `AnhHoaDon` | xem to riêng `.kho-anh-to` | khuôn chung + nút Tải ảnh về dưới mỗi ảnh; bỏ `.kho-anh-to` (kho.css) |
| Ảnh chụp lúc nhận hàng | Kho/NhanHang.jsx | — | KHÔNG có ảnh hiện ra (chỉ dòng "≈ n KB", ảnh chưa gửi) → không có gì để xem |
| Logo quán | InvoiceSettings.jsx (`.logo-preview`, data URL) | không | bấm → hộp xem; thêm nút Tải ảnh về |
| Logo quán ở Settings.jsx | — | — | phiếu ghi "~dòng 700, logoApi": grep `logo` trong Settings.jsx = 0 chỗ — không có |
| Ảnh riêng dòng nhu cầu | CaiDat/NhuCau.jsx | không | ô tròn trong danh sách GIỮ việc mở bảng chọn biểu tượng; trong bảng (đang có ảnh riêng) thêm ảnh 48 px bấm xem to + Tải ảnh về |
| Topping trong màn sửa món | Kho/ToppingMon.jsx `AnhMon` 20 px trong chip chọn | — | GIỮ: chip là nút chọn topping (soát vòng 1 nêu — bổ sung bảng) |
| Cột bảng tick nhu cầu | CaiDat/NhuCau.jsx `BieuTuongNhuCau` 18 px ở đầu cột | — | GIỮ: biểu tượng nhận cột, ảnh đã xem / tải ở bảng ảnh của dòng (soát vòng 1 nêu) |
| Ảnh khác `<img>` | TheQr, Layout, InvoicePreview, ManKhach/TrangRanh, Login | — | không phải ô ảnh quản lý (QR, logo đầu trang, xem trước hoá đơn, màn khách) — A5 |

## Chỗ vá → đột biến (`python3 viec/ANH-XEM-1/dot_bien.py` — 56 đột biến · BẮT 56 · SỐNG 0 · HỎNG 0 · LẠC 0, đối chứng XANH 121 · 0)
| Chỗ vá | Đột biến |
|---|---|
| utils/anh.js — tải về (data URL giải mã tại chỗ, blob: không tải, cần layTep, không canvas) | VS-DATA-QUA-LAYTEP · VS-DATA-SAI-KIEU · VS-TAI-CA-BLOB · BV-TAI-KHONG-CAN-LAYTEP · VS-NEN-LAI-CANVAS |
| components/XemAnh.jsx — hộp (Esc, ✕, nền, không nổi bọt, đúng ảnh, nút tải, khoá bấm đôi, báo lỗi) | BV-ESC-MOI-PHIM · BV-ESC-KHONG-NGHE · BV-KHONG-GO-PHIM · VS-HOP-KHONG-CHAN · BV-NEN-KHONG-DONG · BV-KHONG-NUT-DONG · VS-DONG-NOI-BOT · VS-NUT-XEM-NOI-BOT · VS-NUT-XEM-KHI-KHONG-ANH · BV-HOP-KHONG-NUT-TAI · VS-HOP-SAI-ANH · BV-KHONG-KHOA-TAI · BV-LOI-IM-LANG |
| BanHang/AnhMon.jsx — OAnhThe / OAnhCoDinh | BV-ANH-THE-LA-LABEL · VS-NGUOI-KHAC-DOI-ANH · VS-CHI-CHU-TAI-VE · BV-THE-KHONG-TAI · VS-CHON-ANH-LUON-DOI · BV-CODINH-KHONG-LAYTEP |
| 5 màn truyền layTep (HangThe, GoiNap, GiftCard, Settings quà, DanhSachMon nhóm + ô Tất cả) | BV-HANG-KHONG-LAYTEP · BV-NAP-KHONG-LAYTEP · BV-GIFT-KHONG-LAYTEP · BV-QUA-KHONG-LAYTEP · BV-NHOM-KHONG-LAYTEP · BV-O-TAT-CA-KHONG-LAYTEP |
| Kho/SanPham.jsx — ảnh món | BV-MON-KHONG-XEM · VS-MON-XEM-KHONG-LAYTEP |
| Kho/AnhNguyenLieu.jsx + TheNguyenLieu.jsx | BV-NHO-KHONG-XEM · VS-NHO-LUON-XEM · BV-KHOI-KHONG-TAI · BV-KHOI-KHONG-XEM · BV-DAU-THE-KHONG-XEM |
| Kho/XemPhieu.jsx + kho.css — ảnh hoá đơn | VS-HD-SAI-ANH · BV-HD-KHONG-TAI · VS-HD-CON-LOP-RIENG |
| CaiDat/NhuCau.jsx | BV-NC-KHONG-XEM · BV-NC-KHONG-TAI · VS-NC-O-DONG-THANH-XEM |
| InvoiceSettings.jsx — logo | BV-LOGO-KHONG-TAI · BV-LOGO-KHONG-XEM |
| index.css — lớp hộp (z-index, cỡ ảnh, vòng sửa 1: luật ảnh trong hộp thắng luật img của khối cha) | VS-Z-DUOI-HOP-THOAI · VS-Z-DUOI-CHUONG · VS-Z-TREN-THONG-BAO · VS-ANH-TRAN-MAN · BV-ANH-HOP-DE-CHA · VS-ANH-HOP-KHONG-DAT-CO · VS-ANH-HOP-UU-TIEN-THAP · VS-ANH-HOP-MEO-TI-LE |
| Kho/chung.js — một chỗ (xuất lại từ utils/anh.js) | VS-CHUNG-BAN-RIENG |
| K5 — màn Bán hàng / thẻ món không thành nút xem | VS-BAN-HANG-DUNG-XEM · VS-THE-MON-THANH-XEM |

## Phát hiện
- `boDau` (bỏ dấu) đã có 3 bản (Kho/chung.js:6, QuanLy/menu.js:95, CaiDat/NhuCau.jsx:19); utils/anh.js thêm `khongDau` một dòng (không nhập ngược pages/Kho/chung.js từ utils — kéo Kho/chung vào mọi bài dựng AnhMon). Đề xuất việc dọn: dời `boDau` lên `client/src/utils/` một chỗ.
- `layTep={api.taiTep}` truyền hàm rời đối tượng `api` (9 chỗ). Chạy đúng vì `taiTep` (utils/api.js:289) không dùng `this`; ai thêm `this.` vào taiTep sẽ hỏng âm thầm (bài thử dùng api giả). Đề xuất khi CHONG-TRUNG-1 xong: `anhTheApi.taiTep` hoặc bind trong api.js.
- SanPham.jsx `AnhMonSua` giữ nút "Tải ảnh về" viết tay của ANH-TAI-1 (trùng `NutTaiAnh`) — phiếu dặn sửa SanPham ít dòng nhất (QUAN-TT-1 cũng sửa). Dọn sau khi gộp.
- `viec/ANH-TAI-1/dot_bien.py` neo chuỗi trong `Kho/chung.js` (tenTepAnh / luuAnhVe) — đã dời sang utils/anh.js nên bộ đột biến CŨ đó sẽ báo HỎNG nếu chạy lại (bài thu_ANHTAI1 vẫn xanh). Không sửa (ngoài Phạm vi việc).
- `cong_cu/thu_DTDINH1.js` tên ca A2b còn nhắc `.kho-anh-to` (chỉ là chữ trong tên ca; bài đếm lớp phủ theo CSS thật, vẫn xanh). Không sửa để khỏi thành "bài cũ sửa mà xanh trên gốc".
- Kho mây mở ở dạng nông (`git rev-parse --is-shallow-repository` = true) → npm test lần 1 đỏ 3 bài so lịch sử (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2: "git lỗi" / "không đo được"). Đã `git fetch -q --unshallow origin viec/ANH-XEM-1` rồi chạy lại.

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
