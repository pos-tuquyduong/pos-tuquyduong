# NHAN-RO-1 — trạng thái

## Bước 1 — đối chiếu bản chụp
- HEAD 7a14f9c · FETCH_HEAD 7a14f9c — bằng nhau, không kéo.
- Kho nông → `git fetch -q --unshallow origin viec/NHAN-RO-1` → `is-shallow-repository` = false.
- `git log --oneline -3`:
  - 7a14f9c PHIEU: NHAN-RO-1 — chu tren man noi ro muc dich; Thong tin cho khach -> Mo ta hien thi tren web
  - 37a7d67 Merge pull request #189 from pos-tuquyduong/viec/THONG-TIN-MON-1
  - cb42702 THONG-TIN-MON-1: chat ban 48 — HEAD DA KIEM 3c693ecf
- Không thấy đổi model giữa phiên. Stop hook không đòi git config / amend.

## Bảng trước / sau (A3) — chat gửi chủ quán duyệt nhanh
Vòng sửa 2 (soát lần 2): **một màn một cách gọi**. Khối chủ quán đặt tên dùng "web", và dòng nhỏ của khối nói rõ web = App Tứ Quý Đường.
Các màn khác vẫn gọi "App" như trước (Kho › Món & công thức, Cài đặt › App khách hàng, Chương trình), nên chữ mới thêm ở đó cũng gọi "App".
Riêng trang sửa một món (SanPham) CỐ Ý có cả hai: phần của trang gọi "App", khối chủ quán đặt tên gọi "trên web", dòng nhỏ của khối nối web = App (soát lần 3).
Đặt MỘT tên cho mọi màn là việc chủ quán chốt (xem Phát hiện).

| Màn | Chữ cũ | Chữ mới | Lý do |
|---|---|---|---|
| Kho › Món & công thức › <món> (tiêu đề khối, cả nút gập) | Thông tin cho khách (App) | **Mô tả hiển thị trên web** | chủ quán 07.12 20:25 |
| ⟶ dòng nhỏ dưới tiêu đề (mới, cả khi khối đang gập) | — | Khách xem ở trang món trên web / App Tứ Quý Đường (tuquyduong.com). | nói rõ hiện ở đâu (A1) |
| ⟶ món chưa lưu | Lưu món trước — rồi mở lại món để nhập mô tả, giới thiệu, video cho App. | Lưu món trước — rồi mở lại món để nhập mô tả hiển thị trên web. | cùng tên mới |
| ⟶ lời báo lỗi khi mở khối | …tải thông tin cho khách… | …tải mô tả hiển thị trên web… | cùng tên mới |
| ⟶ ô Mô tả ngắn / Thành phần / Công dụng / Hợp thể chất (dòng gợi ý mới) | — | Hiện trên web + thẻ ⓘ ở quầy | thẻ ⓘ quầy vẽ đúng các thứ này (`ThongTinMon.jsx:47-49` NutThongTin); web: hợp đồng v4 |
| ⟶ ô Nhu cầu (dòng gợi ý mới) | — | Khách lọc món theo nhu cầu trên web + thẻ ⓘ ở quầy | câu sẵn có ở Cài đặt › Nhu cầu ("App khách lọc món theo các nhu cầu này", NHU-CAU-1) |
| ⟶ ô Giới thiệu dài (dòng gợi ý mới) | — | Chỉ trên web — đoạn giới thiệu, giữ xuống dòng | hợp đồng v42; thẻ ⓘ không hiện |
| ⟶ ô Link video YouTube (dòng gợi ý mới) | — | Chỉ trên web — nút xem video | hợp đồng v42 ("nút xem video") |
| ⟶ nút nhu cầu đang ẩn | Đêm (ẩn ở App) | Đêm (đang ẩn trên web) | cùng cách gọi của khối |
| Cài đặt › Giá bán (NhomGiaBan, dòng chỉ đường) | Thông tin cho khách sửa ở Kho › … › <món>. | Mô tả hiển thị trên web sửa ở Kho › … › <món>. | tên mới |
| Kho › Món & công thức › <món> › ô ảnh (dòng nhỏ mới, món mới + món đã lưu) | — | Ảnh hiện ở quầy và trên App | màn này gọi "App" (Nhóm "tab ở màn Bán hàng và App", "Tắt = ẩn khỏi quầy và App") |
| Kho › Món & công thức › <món> › Cách pha | Cách pha | Cách pha — chỉ nhân viên thấy | không ra `/api/kh/menu` (`server/kho/cachPha.js:4-5`) |
| Kho › Món & công thức › <món> › Ghi chú nhanh | Ghi chú nhanh | Ghi chú nhanh — nút chọn khi gọi món (quầy và App) | `/menu` có `ghi_chu_nhanh` (v20) + khung chọn món quầy; cùng file ghi "(quầy và App)" |
| Kho › Món & công thức › bút chì nhóm Topping (ToppingToiDa, `DanhSachMon.jsx:116-118`) | Topping | Topping — số phần tối đa mỗi loại / ly | tiêu đề một chữ không nói làm gì; giới hạn là MỖI LOẠI topping trong một ly (`server/utils/topping.js:69`, nhãn ngay dưới "mỗi topping / ly") — soát lần 3 |
| Cài đặt › App khách hàng › Nhu cầu › bảng tick | Gắn nhu cầu cho món | Gắn nhu cầu cho món — hiển thị trên App + thẻ ⓘ ở quầy | thẻ ⓘ quầy có vẽ nhu cầu (`ThongTinMon.jsx:47`); cùng màn gọi "App" |
| Cài đặt › Chương trình | Chương trình | Chương trình đặc biệt — hiển thị trên App | App hiện "áp dụng tại quán"; cùng màn gọi "App" |
| Cài đặt › Điểm & quà › Điểm thưởng (câu mô tả) | Các con số dưới đây lưu trong cài đặt, không nằm trong code. | Cách cộng điểm và hạn điểm của khách — quà đổi điểm cài ở thẻ Kho quà. | câu cũ là chữ kỹ thuật; câu mới chỉ nói thẻ này dùng làm gì (thẻ có cộng điểm + "Hạn điểm"), không nêu luật điểm, không nêu nơi đổi quà (soát lần 1, 2) |

Câu "Chỉnh xong bấm Lưu là áp dụng ngay." giữ nguyên. Xem 390 px bằng Chromium, hai phép (script nháp, không vào kho — xem mục CHƯA KIỂM của báo cáo cuối file): (1) `xem390/dung.js` dựng khối ThongTinKhach bằng React thật + `index.css`
(api giả); (2) `xem390/tieu_de.js` chép các thẻ tiêu đề / dòng nhỏ mới vào HTML TĨNH với `index.css` + `kho.css` thật (không dựng React). Cả hai: bề ngang trang 390,
không phần tử nào tràn (đo ở vòng sửa 2; phép (2) đo LẠI ở 9ee74dbd với tiêu đề Topping mới "mỗi loại / ly": vẫn rộng 390, không phần tử nào tràn — soát lần 4); `.card-title` không đặt `nowrap` nên tiêu đề dài tự xuống dòng.
Không đổi hành vi: diff chỉ đổi chữ trong JSX + thêm phần tử chữ (`git diff 7a14f9c2^ HEAD -- client/src`), không đổi điều kiện, state, lời gọi API.

## Đề xuất cho màn đã chốt (KHÔNG sửa — chat hỏi chủ quán)
1. In bill & tem (`InvoiceSettings.jsx`): tiêu đề khối tiếng Anh "HEADER", "FOOTER" → "Đầu bill — in trên bill", "Cuối bill — in trên bill";
   "ĐƠN HÀNG / KHÁCH HÀNG / BẢNG SẢN PHẨM / THANH TOÁN / CHỮ KÝ" thêm "— in trên bill".
2. Trạm in: tiêu đề "Trạm in" → "Trạm in — máy nối máy in của quán".
3. Bán hàng — thẻ ⓘ món (NutThongTin, cùng file `ThongTinMon.jsx` nhưng vẽ ở màn Bán hàng): giữ nguyên; nếu muốn, thêm dòng cuối "Khách xem đầy đủ trên web".

## Phát hiện (ngoài Phạm vi hoặc cần chủ quán chốt — không sửa)
- **Một tên cho App khách: "web" hay "App"?** Chủ quán đặt khối mới là "trên web". Phần lớn các màn khác vẫn gọi "App": Kho › Món & công thức
  (`DanhSachMon.jsx:108` "Khách thấy trên App", `:124` "tab ở quầy và App", `:143` "Hiện trên App"), Cài đặt › App khách hàng (tên thẻ + `AppKhachHang.jsx:69,74,88,115`),
  `Settings.jsx` (17 chỗ), Quản lý "Quảng cáo trên App". Một số bài thử cũ khoá các chữ này (`thu_GONMENU2.js:61-85`, `thu_CT1a.js:449`, `thu_GIAODIEN2.js:40`).
  Đề xuất: chủ quán chốt một tên, rồi làm một việc riêng đổi mọi màn cùng lúc. Việc này không đổi nửa chừng.
- `client/src/utils/thongTinMon.js:4` chú thích còn gọi khối là "Thông tin cho khách (App)" (`client/src/utils/` ngoài Phạm vi).
- `server/routes/products.js:455` chú thích còn tên cũ (`server/` Cấm).
- `HOP_DONG_API_KH.md` Ghi chú v4 và v42 còn ghi chỗ nhập là "Thông tin cho khách (App)" — Cấm sửa trong phiếu; chat sửa ở lần ghi hợp đồng kế tiếp (thư A5 đã báo App KH).
- `cong_cu/thu_KHOTOPPINGHIEN1.js:264` tiêu đề mục bài thử in ra màn còn "khối 'Thông tin cho khách (App)'". Bài này vòng 2 đã trả về nguyên gốc. Sửa dòng đó thì
  bài vẫn xanh trên gốc, nên cần phiếu có mục `## Bài thử cũ sửa`. Để việc sau.
- Nút trang Quản lý "Chương trình", "Quảng cáo trên App" (`QuanLy/menu.js`) chưa đổi — hai bài cũ khoá tên (`thu_CT1a.js:449`, `thu_GIAODIEN2.js:40`).
- Ô Nhu cầu khi KHÔNG tải được danh sách (dòng báo lỗi trong form) không có dòng gợi ý — trạng thái lỗi, để nguyên.
- Bài mới khoá quy ước "file gọi App không có chữ web" bằng N8 (`thu_NHANRO1.js`). Khi chủ quán chốt một tên và làm việc đổi tên, việc đó phải sửa N8 như bài sửa thường.
- `npm test` có 1 cảnh báo có sẵn từ trước: `route GET có lệnh ghi (1) — packages.js:196` (`server/` — Cấm, không đụng trong việc này).

## Bài thử · đột biến (sau vòng sửa 3)
- `cong_cu/thu_NHANRO1.js` (mới, **32 ca**, không dùng trình duyệt — số ca như nhau có / không Chromium). Gốc 37a7d676 (cây archive): 7 đạt · 25 hỏng.
  HEAD: 32 đạt · 0 hỏng. Đăng ký ở `kiem_tra_truoc_khi_giao.js` sau dòng THONGTINMON1.
  - N1–N4: dựng thật khối ThongTinKhach + FormThongTinMon (khuôn `chayMan`).
  - N9a, N9b: dựng thật ToppingToiDa và KhoiCachPha, so chữ của tiêu đề VẼ RA (vòng sửa 3 — bắt cả `return null`, ba ngôi, `!1`).
  - N6 × 8: dò chuỗi cho phần còn lại (ThongTinKhach ×2, NhomGiaBan, ToppingMon, SanPham, NhuCau, ChuongTrinh, Settings). Bỏ chú thích; chữ trong `{false|0|null|undefined && …}` không đếm.
    Giới hạn: dò chuỗi không bắt chữ nằm trong biến không bao giờ trả ra hay nhánh điều kiện khác — xem mục CHƯA KIỂM của báo cáo cuối file.
  - N8 × 5: file vốn gọi "App" không có chữ "web" (dò theo FILE; trang sửa món SanPham cố ý có cả khối "trên web" của chủ quán).
  - N7a: DANH SÁCH TRẮNG — trong `client/src` + `ban_mau_pos/` chỉ 10 file của việc được khác cha commit PHIEU.
  - N7b: đoạn thẻ ⓘ NutThongTin y hệt gốc.
  - N7 chỉ chạy trên máy việc, nhánh `viec/NHAN-RO-1` (npm test / `cong.js chay` tại chỗ). Cổng PR trên GitHub bỏ qua N7: `tu_chay/cong.js:23` bỏ mọi biến `GITHUB_*` và checkout là HEAD tách rời (soát lần 4). Trên nhánh mà thiếu lịch sử → ĐỎ "git fetch --unshallow". Ngoài nhánh → bỏ qua, in rõ.
- `cong_cu/thu_THONGTINMON1.js` sửa ĐÚNG 3 dòng khoá chữ cũ (bộ chọn tiêu đề, tên ca D4b, D6b) + chú thích đầu file (vòng sửa 3, không đổi ca). Hành vi chủ quán đã duyệt đổi
  → bài sửa thường (LUAT §6 mục 8). Gốc 81 đạt · 2 hỏng (D4b, D6b), HEAD 87 đạt · 0 hỏng.
- `cong_cu/thu_KHOTOPPINGHIEN1.js`: NGUYÊN gốc (vòng sửa 2 trả về).
- `viec/NHAN-RO-1/dot_bien.py`: ĐỐI CHỨNG xanh · 32 đạt · 0 hỏng; **46/46 BẮT** (vòng sửa 4). `--cay-goc HEAD --bai cong_cu/thu_NHANRO1.js --gia-nhanh` (cờ argv `--nhanh-viec` = "đang ở nhánh việc", cây không lịch sử):
  30 đạt · 2 hỏng ở N7a ("trên nhánh việc mà không thấy commit PHIEU…") và N7b — chế độ "trên nhánh thiếu lịch sử" đỏ đúng lý do. Bằng chứng: `bang_chung_do.txt`.

| Chỗ vá | Đột biến |
|---|---|
| Tiêu đề h3 khối (món chưa lưu) | BV-TIEU-DE-H3 |
| Nút gập khối | BV-TIEU-DE-NUT, VS-TIEU-DE-NUT-APP |
| Dòng nhỏ "Khách xem ở…" | BV-DONG-NHO-MON-MOI, VS-DONG-NHO-CHI-KHI-MO |
| Câu "Lưu món trước" | BV-LUU-MON-TRUOC |
| Lời báo lỗi tải khối | BV-LOI-TAI |
| Tên cũ không còn trên màn | VS-TEN-CU-TRONG-TITLE |
| Gợi ý ô chữ / nhóm nút / YouTube | BV-GOI-Y-O-CHU, BV-GOI-Y-NHOM, BV-GOI-Y-YOUTUBE, VS-GOI-Y-GIOI-THIEU-CO-QUAY, VS-GOI-Y-NGOAI-O |
| Nhu cầu đang ẩn | BV-AN-TREN-WEB |
| Dòng chỉ đường Giá bán | BV-NHOMGIA |
| Cách pha | BV-CACH-PHA, VS-CACH-PHA-PHU-DINH |
| Ghi chú nhanh | BV-GHI-CHU-NHANH |
| Ô ảnh (món mới / món đã lưu) | BV-ANH-MON-MOI, BV-ANH-MON-SUA, VS-ANH-CHU-THICH, VS-ANH-DEAD |
| Topping tối đa | BV-TOPPING-TOI-DA, VS-TOPPING-NGHIA-CU, VS-TOPPING-DEAD, VS-TOPPING-TRA-NULL, VS-TOPPING-BA-NGOI |
| Gắn nhu cầu | BV-GAN-NHU-CAU, VS-GAN-NHU-CAU-THIEU-QUAY |
| Chương trình | BV-CHUONG-TRINH |
| Điểm thưởng | BV-DIEM-THUONG, VS-DIEM-CAU-CU-SAI-CHO, VS-DIEM-NOI-DOI-QUA, VS-DIEM-CHU-THICH, VS-DIEM-DEAD |
| Một cách gọi trong file gọi "App" (N8) | VS-WEB-TOPPING-BAN-RIENG, VS-WEB-SANPHAM-DANG-BAN, VS-WEB-TOPPING-TOI-DA, VS-WEB-NHU-CAU-AN, VS-WEB-CHUONG-TRINH-MO-TA |
| Không đụng màn đã chốt (N7a danh sách trắng, N7b) | VS-SUA-MAN-CHOT, VS-SUA-IN-PHIEU, VS-SUA-GIFTCARD, VS-SUA-HO-SO-KHACH, VS-NUT-DUNG, VS-NUT-THONG-TIN-DOI-CHU |

## Soát kế hoạch (agent chỉ đọc)
Không ra ngoài Phạm vi, không đụng màn đã chốt (NutThongTin giữ nguyên chữ). Nêu: A5 chưa có thư (nay đã viết), bảng A3 chưa ghi (nay đã ghi);
"lọc món theo nhu cầu" và "hiện trên web" của thể chất / thành phần / công dụng chỉ dựa hợp đồng + câu sẵn có → ghi CHƯA KIỂM, thư A5 nhờ App KH báo lại nếu sai.

## Soát độc lập — lần 1 (/ra-soat, agent general-purpose) — chép nguyên văn
KHÔNG ĐẠT

Tóm tắt: việc này chỉ đổi chữ trên màn. Nó không đụng server, tiền, quyền hay màn bản mẫu đã chốt (đã kiểm bằng `git diff --name-only`, không file nào ngoài Phạm vi). Bài thử ĐỎ thật trên gốc, 24/24 đột biến của máy đều BẮT, và dist chứa đủ chữ mới, không còn chữ cũ. Mình vẫn chấm KHÔNG ĐẠT vì: (a) có 4 đột biến của người soát mà bài thử để SỐNG, và phép N7 chưa từng đỏ đúng lý do; (b) trong cùng file còn chỗ gọi lẫn "web" và "App"; (c) câu Điểm thưởng mới nói chỗ đổi quà chưa đúng; (d) A4 chưa có bằng chứng `npm test`, `--day-du`, `cong.js chay`. Mọi lỗi đều NHẸ (không tiền, không điểm thật, không bảo mật) nên làm được vòng sửa trong phiếu.

LỖI TÌM ĐƯỢC:
- cong_cu/thu_NHANRO1.js:127-131 (N6) — **K3**: 8 file của bảng A3 (SanPham, KhoiCachPha, ToppingMon, ToppingToiDa, NhuCau, ChuongTrinh, Settings, NhomGiaBan) chỉ được dò chuỗi trong file thô. Bài không bỏ chú thích và không vẽ màn. Mình cài thử trong bản chép ở nháp (script `/tmp/claude-0/s/860541977275/scratchpad/dotbien_soat.py`), cả 3 đột biến dưới đây SỐNG với 27 đạt · 0 hỏng:
  - `SP-COMMENT`: đưa 2 dòng "Ảnh hiện ở quầy và trên web" vào `{/* */}`. Bài vẫn đếm đủ ×2, vì ca này có `cu = null` nên không kiểm chữ cũ.
  - `DIEM-COMMENT`: đưa câu Điểm thưởng mới vào chú thích.
  - `TOPPING-DEAD`: bọc tiêu đề mới trong `{false && …}` rồi vẽ "Tp".

  Đây đúng lỗi KHUON_LOI bổ sung 11.11 (BAO-1a): "phải khoá nhánh vẽ, không chỉ dò chuỗi". `dot_bien.py:42-51` chỉ có BV kiểu "trả chữ cũ", không có VS kiểu "chú thích hoá" hay "không vẽ". Cách vá ít nhất: chạy `boChuThich()` (đã có ở dòng 23) trên `s` trước khi đếm ở N6, và thêm 2 đột biến SP-COMMENT, DIEM-COMMENT.
- cong_cu/thu_NHANRO1.js:46-48, 134-137 (N7) — **K3**, có hai lỗ:
  - Danh sách `DA_CHOT` không có `client/src/components/ThongTinMon.jsx`. Nhưng `NutThongTin` (dòng 24-56 của file đó) là thẻ ⓘ của màn Bán hàng đã chốt, chỉ được gọi ở `BanHangMoi.jsx:505`. Đột biến `NUT-THONG-TIN-DOI-CHU` (đổi `ten="Thể chất hợp"`) SỐNG. Nghiệm thu A4 "không file bản mẫu đã chốt nào bị đổi" vì vậy chỉ được phủ một phần.
  - N7 chưa từng ĐỎ đúng lý do. Trên cây gốc nó đỏ vì "fatal: not a git repository", trên kho thật lúc gốc nó xanh, và `dot_bien.py` không có đột biến nào cho N7.

  Ngoài ra N7 lọc theo tiêu đề commit (`--grep=^NHAN-RO-1`), không so với gốc như phiếu viết, nên commit mang tiền tố khác thì lọt. Bài này được đăng ký vĩnh viễn ở `kiem_tra_truoc_khi_giao.js:964`, nên `npm test` chạy ở nơi không có `.git` sẽ đỏ.
- client/src/pages/Kho/ToppingMon.jsx:68 so với :35 và :40 — **K4**, cùng file cách nhau khoảng 30 dòng: tiêu đề mới ghi "(quầy và web)" nhưng dòng 35 ghi "(quầy và App)", dòng 40 ghi "tab Topping quầy và App".
  - Lỗi cùng dạng ở CaiDat/ChuongTrinh.jsx: tiêu đề :94 "hiển thị trên web", nhưng ngay dưới :96-97 ghi "cho App hiện…", "chỉ hiện trên App", và ô :126 ghi "Mô tả ngắn (hiện trên App)".
  - CaiDat/NhuCau.jsx: :100 và :158 ghi "web", nhưng :119 ghi "Muốn App tạm không hiện thì chọn Ẩn", :131 ghi "(App hiện ảnh này)". Trong khi đó form Kho lại gọi đúng trạng thái này là "(đang ẩn trên web)" (`ThongTinMon.jsx:111`).
  - CaiDat/ToppingToiDa.jsx:41 ghi "App khách" dưới tiêu đề mới.

  Tổng cộng 8 chỗ "App" còn lại trong 4 file đã sửa. Phần Phát hiện của trang_thai chỉ nêu NhuCau, bỏ sót ToppingMon, ChuongTrinh và ToppingToiDa.
- client/src/pages/Settings.jsx:1207 — **K1**: câu mới "…dùng điểm đổi quà ở thẻ Kho quà" sai chỗ. Thẻ Kho quà là nơi chủ quán CÀI danh sách quà. Khách đổi quà "trên App hoặc ở quầy" (chính file này, :1498). Vế "Khách có số điện thoại được cộng điểm khi mua" là luật điểm viết gọn mà không có file:dòng dẫn chứng trong trang_thai. Luật thật: chỉ tính trên tiền trả thật, chỉ dòng bật điểm, đơn nạp không tích (`server/utils/diemThat.js:2-4`, `:21`, `:44`); khách chưa có SĐT vẫn nhận được điểm qua mã bill (Settings.jsx thẻ "Nhân điểm từ mã bill"). Nên đổi thành câu chỉ nói mục đích, không nêu luật, ví dụ "Cách cộng điểm cho khách — khách đổi quà ở quầy / trên App".
- client/src/pages/CaiDat/NhuCau.jsx:158 so với client/src/components/ThongTinMon.jsx:71 — **K4 nhẹ**: cùng dữ liệu (nhu cầu gắn cho món) mà hai màn nói khác nhau. Một bên ghi "hiển thị trên web", bên kia ghi "trên web + thẻ ⓘ ở quầy". Thẻ ⓘ ở quầy có vẽ nhu cầu (`ThongTinMon.jsx:47`).

NGHI NGỜ:
- Dòng gợi ý "Khách lọc món theo nhu cầu trên web" (`ThongTinMon.jsx:71`): HOP_DONG_API_KH.md Ghi chú v37 (dòng 145-155) không nói App LỌC món, chỉ nói "App ẩn khối". Câu này dựa vào câu cũ của NHU-CAU-1 và gợi ý của phiếu. trang_thai:78 đã ghi CHƯA KIỂM và thư A5 đã nhờ App KH xác nhận, nên mình không tính là lỗi.
- "Hiện trên web" cho thành phần, công dụng, thể chất chỉ dựa vào hợp đồng v4 (dòng 508-514). `server/routes/kh/index.js:66` có trả các trường đó, nhưng App có vẽ ra hay không thì chưa kiểm được.
- Phép xem ở 390 px (trang_thai:34) chạy bằng script nháp không vào kho và chỉ nói "dựng khối". Không rõ đã xem các tiêu đề dài mới như ToppingMon:68 và ChuongTrinh:94 chưa.
- `ThongTinMon.jsx:73`: `goiY` vẽ `<div>` bên trong `<label>` (dòng 115-117, 131-133). Đó là HTML không đúng chuẩn (label chỉ được chứa phần tử dạng chữ), nên dùng `<span style={{display:'block'}}>`. Tên hằng `QUAY` (:70) thực ra mang nghĩa "web + quầy", dễ đọc nhầm.

NGHIỆM THU: 3/5 mục có đủ bằng chứng · mục thiếu: A2 (một phần), A4 (một phần).
- A1 — CÓ: N1a, N1b, N2a-c, N3×7, N4 (thu_NHANRO1.js:91-116), N6 NhomGiaBan, THONGTINMON1 D6b. Mình đã chạy lại: đỏ trên gốc (0 đạt · 27 hỏng), xanh ở HEAD (27 đạt · 0 hỏng).
- A2 — MỘT PHẦN: chữ đã sửa, nhưng còn lẫn App/web trong cùng file (xem LỖI), và chưa có bằng chứng 390 px kiểm lại được.
- A3 — CÓ: bảng ở trang_thai:12-32. Bài cũ THONGTINMON1 sửa đúng 3 dòng, có ghi SỐ CA 87, gốc đỏ 81 đạt · 2 hỏng (mình đã chạy lại).
- A4 — MỘT PHẦN:
  - Đỏ trên gốc và chữ cũ đã hết: có (N5a, N5b, N6).
  - "Không file bản mẫu đã chốt nào bị đổi": N7 bỏ sót NutThongTin và chưa từng đỏ đúng lý do.
  - `npm test`, `--day-du`, `cong.js chay`, dòng "HEAD ĐÃ KIỂM": trang_thai chưa có kết quả nào.
- A5 — CÓ: viec/NHAN-RO-1/TRA_LOI_APPKH.md:6 ghi đúng đường dẫn và tên mới.
- Đường tiền: không đổi (không file server/ nào trong diff).
- P1: dist được build ở f2f94830, sau commit src cuối ce2e7bd9; không commit nào sau đó đụng `client/src`. Bundle index-DF44TdQy.js chứa đủ 10 chuỗi mới, không còn "Thông tin cho khách (App)" và "ẩn ở App".

CHƯA SOÁT ĐƯỢC:
- Kết quả `node kiem_tra_truoc_khi_giao.js --day-du`: đã chạy, quá 10 phút nên bị đẩy ra nền. Đến lúc nộp báo cáo file kết quả vẫn rỗng. Người gác chặn `until`, `npx` nên mình không chờ được và không build lại dist để so băm.
- `cong.js chay`: chưa chạy.
- Giao diện thật ở 390 px: chưa xem.
- App KH (tuquyduong.com) có thật sự vẽ thành phần / công dụng / thể chất và có lọc theo nhu cầu không: không kiểm được từ kho POS.

BÀI HỌC:
- KHOÁ: bài thử chữ trên màn mà dùng dò chuỗi phải bỏ chú thích trước khi đếm, và bộ đột biến phải có ca "chú thích hoá chữ mới" cho mỗi ca dò chuỗi. Nên thành phép của người gác hoặc mẫu chung cho `thu_*` dạng chữ.
- KHOÁ: phép "không đụng màn đã chốt" phải so theo diff với mốc (`git diff mốc..HEAD`), không theo tiêu đề commit, và phải có một đột biến làm nó đỏ đúng lý do. Danh sách màn đã chốt phải gồm cả THÀNH PHẦN của màn chốt nằm trong file dùng chung (NutThongTin trong ThongTinMon.jsx).
- NGUYÊN TẮC (K4): đổi cách gọi một khái niệm (App → web) thì grep chữ cũ trong MỌI file vừa sửa và báo số chỗ còn lại. Không để cùng một thẻ hay một file nói hai cách.
- NGUYÊN TẮC (K1): việc "chỉ đổi chữ" mà câu mới mô tả LUẬT nghiệp vụ (điểm, tiền) thì vẫn cần file:dòng, hoặc chỉ nói mục đích và không nêu luật.

## Vòng sửa 1 (theo soát lần 1)
| Lỗi soát nêu | Đã sửa | Khoá bằng |
|---|---|---|
| N6 dò chuỗi file thô, chữ mới đưa vào chú thích vẫn xanh | `thu_NHANRO1.js`: `boChuThich()` trước khi đếm N5/N6/N8 (chỉ nhận `/*` sau đầu dòng / khoảng trắng / `{ ( ; ,` — `accept="image/*"` không bị coi là chú thích) | VS-ANH-CHU-THICH, VS-DIEM-CHU-THICH |
| N7 thiếu NutThongTin, lọc theo tiêu đề commit, chưa từng đỏ đúng lý do | N7a so nội dung (`git hash-object` ↔ `git ls-tree` của cha commit PHIEU) mọi file màn chốt + `ban_mau_pos/`; N7b khoá đoạn NutThongTin của `ThongTinMon.jsx` | VS-SUA-MAN-CHOT, VS-NUT-THONG-TIN-DOI-CHU |
| Lẫn App / web trong cùng file (ToppingMon, ChuongTrinh, NhuCau, ToppingToiDa; thêm SanPham tự rà) | 13 câu "App" → "web" ở 5 file (bảng A3) | N8 × 5; BV-WEB-* (5) |
| Câu Điểm thưởng nói sai chỗ đổi quà, nêu luật điểm không dẫn chứng | "Cách khách được cộng điểm khi mua. Khách đổi điểm lấy quà ở quầy hoặc trên web — danh sách quà ở thẻ Kho quà." | BV-DIEM-THUONG, VS-DIEM-CAU-CU-SAI-CHO |
| Gắn nhu cầu (Cài đặt) nói khác ô Nhu cầu ở Kho | "— hiển thị trên web + thẻ ⓘ ở quầy" | VS-GAN-NHU-CAU-THIEU-QUAY |
| `goiY` vẽ `<div>` trong `<label>`; tên hằng `QUAY` dễ đọc nhầm | `<span style={{display:'block'}}>`; đổi tên `WEB_QUAY` | N3 × 7 (gợi ý nằm trong phần tử `data-o`) |
| Bài cũ KHOTOPPINGHIEN1 khoá chữ "quầy và App" | sửa 3 dòng + tên ca T5b (tên ca nói "App" mà máy kiểm "web" — K3) | SỐ CA 47; đỏ trên gốc 39 · 8 |

Kiểm sau vòng sửa 1 (HEAD 802db7f6): `node cong_cu/thu_NHANRO1.js` 33 đạt · 0 hỏng · `dot_bien.py` 35/35 BẮT, đối chứng xanh.
Máy mây KHÔNG cài hook trước commit (CLAUDE.md tầng 3) → `npm test` chạy tay trong `--day-du`. `--day-du`: lần 1 (máy đang bận chạy song song với người soát) — `thu_DONHOP1` D5 [360px]
hỏng một lần (giá trị -1 = chưa tìm thấy phần tử); chạy riêng bài đó xanh cả 4 khổ; việc này không đụng file của DONHOP1 → lỗi thất thường do máy bận.
Chạy lại `--day-du` khi máy rảnh: kết quả ghi ở mục kế tiếp.

`--day-du` lần 2 (HEAD 0656b4c3, máy rảnh): `ĐẾM (không đoán): PASS 206 · FAIL 0 · CẢNH BÁO 1`, thoát 0 — `thu_NHANRO1.js`, `thu_THONGTINMON1.js`, `thu_KHOTOPPINGHIEN1.js` xanh.

## Soát độc lập — lần 2 (/ra-soat, agent general-purpose) — chép nguyên văn
KHÔNG ĐẠT

Tóm tắt bằng lời thường: việc này vẫn chỉ đổi chữ. Không có file nào trong `server/` hay `ban_mau_pos/` bị đổi, không đụng tiền, và mọi file sửa đều nằm trong Phạm vi. Mình chạy lại trong lượt này và ra đúng số đã ghi:
- `thu_NHANRO1.js`: 33 đạt · 0 hỏng trên HEAD; 0 đạt · 33 hỏng trên cây gốc.
- `dot_bien.py`: đối chứng xanh, 35/35 đột biến bị BẮT.
- `thu_KHOTOPPINGHIEN1.js`: 47 đạt · 0 hỏng (gốc 39 · 8).
- `thu_THONGTINMON1.js`: 87 đạt · 0 hỏng trên cây HEAD (gốc 81 · 2).
- dist được build sau commit src cuối.

Mình vẫn chấm KHÔNG ĐẠT vì 5 lý do, tất cả đều NHẸ:
1. Một lỗi lần 1 đã nêu chưa được sửa: chữ mới đặt trong nhánh không bao giờ vẽ ra màn hình thì bài thử vẫn xanh.
2. Vòng sửa 1 đổi "App" thành "web" ở 5 file, nên giờ CÙNG một màn hình nói cả "App" lẫn "web".
3. Câu Điểm thưởng mới vẫn nói rộng hơn sự thật.
4. Phép N7 sẽ đỏ oan ở việc sau: việc tên "NHAN-RO-1b", kho nông, hoặc nơi không có `.git`.
5. Danh sách màn đã chốt của N7a còn thiếu thành phần dùng chung.

Vì toàn lỗi nhẹ, có thể sửa tiếp trong phiếu (vòng 2).

LỖI TÌM ĐƯỢC:

1. `cong_cu/thu_NHANRO1.js:131-139` (N6, N8) — **K3, lỗi lần 1 CHƯA sửa** — NHẸ.
   - Lần 1 nêu 3 đột biến sống: SP-COMMENT, DIEM-COMMENT, TOPPING-DEAD. Vòng sửa 1 chỉ vá chú thích (`boChuThich`). Nhánh không vẽ vẫn lọt.
   - Mình chạy lại trên bản chép ở nháp (`/tmp/claude-0/s/860541977275/scratchpad/dotbien_s2.py`). Các đột biến dưới đây đều SỐNG với 33 đạt · 0 hỏng:
     - `TOPPING-DEAD`: bọc tiêu đề mới bằng `{false && …}`, vẽ "Tp".
     - `DIEM-DEAD`: câu Điểm thưởng trong `{false && '…'}`.
     - `ANH-DEAD`: cả 2 dòng "Ảnh hiện ở quầy và trên web" trong `{false && …}`.
     - `APP-TEMPLATE`: ghép chuỗi `{"Ap" + "p"}`. Đột biến này hơi gượng, chỉ ghi để biết N8 là phép dò chữ.
   - Đây đúng lỗi KHUON_LOI bổ sung 11.11 (BAO-1a): "phải khoá nhánh vẽ, không chỉ dò chuỗi".
   - Bảng "Vòng sửa 1" trong trang_thai không nhắc gì tới TOPPING-DEAD.
   - Cách vá gọn: 8 tiêu đề trong bảng N6 là chữ JSX tĩnh, nên dò thêm mẫu `false &&` / `0 &&` đứng ngay trước chữ mới. Hoặc dựng màn bằng `chayMan` (đã có sẵn) cho ToppingToiDa và KhoiCachPha (component nhỏ). Thêm đột biến VS-…-DEAD.

2. `client/src/pages/Kho/DanhSachMon.jsx:108,124,143,67` và `client/src/pages/CaiDat/AppKhachHang.jsx:69,72,74,86,88,115` — **K4, lỗi MỚI do vòng sửa 1 sinh ra** — NHẸ.
   - Ở Kho › Món & công thức:
     - `ToppingToiDa` vẽ ngay trong `DanhSachMon.jsx:116-118` và nay ghi "web khách". Cùng màn đó vẫn ghi "Khách thấy trên App:" (:108), "thành một tab ở quầy và App" (:124), ô tick "Hiện trên App" (:143).
     - `SanPham.jsx:241` ghi "Nhóm (tab ở màn Bán hàng và web)". Còn `DanhSachMon.jsx:124/143` gọi CÙNG khái niệm nhóm = tab là "App".
   - Ở Cài đặt › App khách hàng: `NhuCau` được vẽ trong tab này (`AppKhachHang.jsx:13`). NhuCau nay ghi "web", các thẻ phía trên vẫn ghi "App".
   - Bundle cũng xác nhận: `index-CVf4tjXM.js` còn "quầy và App" ×2 và "hiện trên App" ×1, đều từ hai file này.
   - Mục Phát hiện trong trang_thai không nêu `DanhSachMon` hay `AppKhachHang`. Nó chỉ nêu Settings.jsx và QuanLy.
   - Lưu ý: phiếu (dòng mô tả nguyên tắc) cho phép cách nói "khách thấy trong App". Việc đổi hàng loạt App → web là lựa chọn của máy, không phải lệnh phiếu.
   - Cách gọn: hoặc đổi tiếp đúng các dòng hiện trên màn của 2 file này (cùng màn), hoặc trả 13 câu App → web của vòng sửa 1 về như cũ và ghi Phát hiện để chủ quán chốt một tên.

3. `client/src/pages/Settings.jsx:1207` — **K1 (căn cứ chưa đủ) + K4** — NHẸ (chữ hiển thị, không đổi luật điểm).
   - Câu mới: "Khách đổi điểm lấy quà ở quầy hoặc trên web". Câu này rộng hơn sự thật:
     - Thẻ Kho quà trong CHÍNH file này (`Settings.jsx:1498`) ghi "Phiếu giảm giá: khách đổi trên App hoặc ở quầy. Quà hiện vật: chỉ đổi ở quầy".
     - Máy chủ chỉ cho App đổi voucher: `server/routes/kh/index.js:381` `chiVoucher: true`.
   - trang_thai trích dòng 1498 chỉ một nửa ("trên App hoặc ở quầy") để làm căn cứ.
   - Hai câu này cũng gọi hai tên ("web" ở :1207, "App" ở :1498) trong hai thẻ cạnh nhau.
   - Ngoài ra, "Cách khách được cộng điểm khi mua" chưa phủ mục "Hạn điểm" (:1235) có trong cùng thẻ.
   - Cách gọn: chỉ nói mục đích, ví dụ "Cách cộng điểm và hạn điểm — quà đổi điểm cài ở thẻ Kho quà.", không nêu nơi đổi.

4. `cong_cu/thu_NHANRO1.js:148` — **K4/K5** — NHẸ.
   - Lỗi: ngoài nhánh, B được tìm bằng `--grep=^NHAN-RO-1` không có ranh giới. Trong khi đó dòng 144 (PHIEU) có ranh giới `([^A-Za-z0-9._-]|$)`: hai vị từ cho cùng một việc lại lệch nhau.
   - Mã việc có đuôi chữ là chuyện thường ở kho này: TIEN_DO_POS.json có BAO-1a/1b, CT-1a/1b, KHO-2a/2b/2c, HOC-2b…
   - Hậu quả: khi có việc "NHAN-RO-1b" (rất có thể, vd làm các "Đề xuất cho màn đã chốt" như InvoiceSettings, Trạm in), B sẽ là commit của việc đó. `git diff A B` khi ấy gồm cả thay đổi hợp lệ ở màn chốt, nên N7a đỏ và `npm test` của việc đó đỏ oan.
   - Ngoài ra `--grep` khớp cả dòng thân commit, không chỉ tiêu đề.
   - Vì vậy câu trong trang_thai "N7a … không lọc theo tiêu đề commit" chỉ đúng khi đang ở nhánh việc.

5. `cong_cu/thu_NHANRO1.js:142-168` (N7, đăng ký vĩnh viễn ở `kiem_tra_truoc_khi_giao.js:964`) — **K5** — NHẸ.
   - Ở nơi không có `.git`, N7 đỏ. Mình đo: `dot_bien.py --cay-goc HEAD --bai cong_cu/thu_NHANRO1.js` cho 31 đạt · 2 hỏng, đỏ ở N7a và N7b với lời "không thấy commit PHIEU".
   - Kho nông cũng sẽ đỏ tương tự. Phiên mây mặc định nông, và skill lam-viec chỉ unshallow khi hai phía lệch (`.claude/skills/lam-viec/SKILL.md:45-46`). Sau khi gộp và main đi thêm khoảng 50 commit, mọi việc sau chạy `npm test` sẽ đỏ N7.
   - Đã có cách xử lý mẫu trong kho: `thu_BH2.js:250` bọc bằng `if (CO('.git'))`; `thu_NDAPI1.js:127` và `thu_SAOLUUDEM1.js:126` dùng `catch { /* kho nông */ }`.
   - CI (`.github/workflows/cong.yml:75`) dùng `fetch-depth: 0` nên cổng PR không bị ảnh hưởng.
   - Cách gọn: N7 chỉ có nghĩa trong lúc làm việc này. Khi không ở nhánh `viec/NHAN-RO-1`, in một dòng "bỏ qua N7 (đã gộp)". Như vậy bỏ được cả nhánh dùng B (dòng 146-151, 167) và lỗi số 4.

6. `cong_cu/thu_NHANRO1.js:50-52` (danh sách DA_CHOT) — **K3/K4, lỗ cùng dạng lần 1 (NutThongTin)** — NHẸ.
   - Danh sách còn thiếu các thành phần dùng chung của màn chốt:
     - `components/HopHuyDon.jsx`: Lịch sử đơn, `Orders.jsx:23`.
     - `components/InPhieu.jsx`: In bill/tem, dùng ở `InvoicePrint.jsx:39`, `TramIn/VeTrang.jsx:16`, `InvoiceSettings.jsx:20`.
     - `HoSoKhach.jsx`, `ViKhach.jsx`, `DoiQua.jsx`: màn Khách hàng, `Customers.jsx:18,20,26`.
   - Đột biến `HUY-DON-DOI-CHU` và `INPHIEU-DOI-CHU` (sửa các file này) đều SỐNG, 33 · 0.
   - Code của việc KHÔNG đụng các file này: `git diff --name-only` chỉ có 10 file src. Nên đây là lỗ của phép canh, không phải vi phạm.

7. `viec/NHAN-RO-1/trang_thai.md`, bảng A3, dòng "Kho › Thiết lập › thẻ Topping (ToppingToiDa)" — **K1** — NHẸ.
   - Khối này thật ra chỉ hiện khi bấm bút chì nhóm Topping trong danh sách Món & công thức: `DanhSachMon.jsx:116-118` với `nhap.coDinh`, mở từ :154.
   - Chủ quán sẽ thử tay theo đường này nên cần ghi đúng.

8. `viec/NHAN-RO-1/bang_chung_do.txt`, dòng N7: câu "trên kho thật gốc N7 xanh" — **K1** — NHẸ.
   - Câu này không có lệnh hay dòng chạy kèm theo.
   - Trên gốc 37a7d676 (tách nhánh hoặc main), commit PHIEU không phải tổ tiên. Theo `thu_NHANRO1.js:144,150`, N7 sẽ đỏ "không thấy commit PHIEU", không xanh.

9. `cong_cu/thu_KHOTOPPINGHIEN1.js:264` — **K4** — NHẸ.
   - File này đã sửa ở vòng 1, nhưng tiêu đề mục in ra màn vẫn là "khối 'Thông tin cho khách (App)'".
   - Mục Phát hiện cũng chưa nêu tên cũ còn trong `server/routes/products.js:455` (chú thích, ngoài Phạm vi).

10. `client/src/pages/CaiDat/ToppingToiDa.jsx:41` — câu "Áp cho cả quầy lẫn web khách" đọc gượng. Gọn hơn: "Áp cho cả quầy lẫn web." — NHẸ (văn).

NGHI NGỜ:
- Gợi ý "Khách lọc món theo nhu cầu trên web" (`ThongTinMon.jsx:71`, `NhuCau.jsx:100`): HOP_DONG_API_KH.md không có chữ "lọc" nào nói về nhu cầu (mình grep "lọc": chỉ có dòng 370, 783, 789, 802, không liên quan). Câu này chỉ dựa vào câu cũ của NHU-CAU-1. Đã ghi CHƯA KIỂM và nhờ App KH trong thư A5, nên mình không tính là lỗi.
- Lời khẳng định "xem 390 px — không phần tử nào tràn": chạy bằng script nháp không vào kho, không kiểm lại được. Lần 1 đã hỏi các tiêu đề dài (ToppingMon:68, ChuongTrinh:94, NhuCau:158) đã xem chưa; vòng sửa 1 không trả lời.
- `ke_hoach.md`, bảng ca thử, đã cũ sau vòng sửa: chưa có N8, và N7 vẫn mô tả "mọi commit NHAN-RO-1…".
- Dữ kiện cho K5: (a) "(đang ẩn trên web)" là ĐÚNG — thẻ ⓘ ở quầy vẫn hiện nhu cầu ẩn vì `ThongTinMon.jsx:33` chỉ lọc theo danh sách, không lọc `hien`. (b) "Cách pha — chỉ nhân viên thấy" đúng theo `server/kho/cachPha.js:4-5`. (c) Ghi chú nhanh và ảnh có ra web theo `server/routes/kh/index.js:66,68`. (d) Chương trình có `/chuong-trinh` (:194). (e) Ngày sinh qua `PUT /toi` (:321). (f) Mua trên web qua `/don` (:437). Không thấy đổi điều kiện vẽ hay hành vi nào: diff chỉ thêm và đổi chữ; riêng `marginBottom` của tiêu đề nhóm nút được dời sang dòng gợi ý.

NGHIỆM THU: 3/5 mục có đủ bằng chứng · mục thiếu: A2 (một phần), A4 (một phần).
- A1 — CÓ: N1a/N1b/N2a-c/N3×7/N4 (`thu_NHANRO1.js:95-120`), N6 NhomGiaBan, D4b/D6b của THONGTINMON1. Đỏ trên gốc, xanh ở HEAD (mình chạy lại).
- A2 — MỘT PHẦN: có bảng và N6/N8. Nhưng màn Kho › Món & công thức và Cài đặt › App khách hàng còn gọi lẫn App/web (lỗi 2). Không có danh sách các thẻ Cài đặt đã rà mà để nguyên. Mục 390 px không kiểm lại được.
- A3 — CÓ: bảng ở trang_thai. Bài cũ THONGTINMON1 (87, gốc 81·2) và KHOTOPPINGHIEN1 (47, gốc 39·8) có SỐ CA, mình chạy lại khớp. Riêng một dòng ghi sai đường tới màn (lỗi 7).
- A4 — MỘT PHẦN:
  - Đỏ trên gốc / xanh ở HEAD, chữ cũ hết: CÓ.
  - "Không file màn chốt nào bị đổi": đúng trên thực tế (`git diff --name-only 7a14f9c2^ HEAD` không có file màn chốt nào), nhưng phép N7 có lỗ (lỗi 6) và đỏ oan ngoài nhánh (lỗi 4, 5). Lỗ nhánh không vẽ vẫn còn (lỗi 1).
  - `npm test`, `--day-du`, `cong.js chay`: chờ phiên chính.
  - Build dist: CÓ — `c54d9ba7` build sau src cuối `ff6e798b`. Bundle `index-CVf4tjXM.js` chứa đủ 12 chuỗi mới mình dò; chữ cũ của các file đã sửa không còn.
- A5 — CÓ: `viec/NHAN-RO-1/TRA_LOI_APPKH.md:6` ghi đúng tên và đường mới; có nhờ App KH báo lại nếu gợi ý sai.
- Đường tiền: không đổi. Diff không có file nào trong `server/`; P3/P4 không liên quan.
- P1: đạt — xem dòng build dist ở A4.

CHƯA SOÁT ĐƯỢC:
- `npm test`, `--day-du` (so băm dist với src) và `cong.js chay`: không chạy, theo lời dặn (phiên chính đang chạy). Mình cũng không build lại dist để so băm.
- Giao diện thật ở 390 px: chưa xem.
- App KH (tuquyduong.com) có thật vẽ thành phần / công dụng / thể chất và có lọc theo nhu cầu không: không kiểm được từ kho POS.
- Người gác chặn `node … | tail` có `echo $?`, `git rev-list`, và `sed … | grep | cut`. Mình đã đổi sang lệnh đơn giản hoặc công cụ Read, không lách.

BÀI HỌC:
- KHOÁ: bài thử chữ trên màn dùng dò chuỗi phải có đột biến "nhánh không vẽ" (`{false && …}`) cho mỗi ca dò, không chỉ "chú thích hoá". Lần 1 đã nêu mà vòng sửa chỉ vá một nửa; nên thành mẫu chung cho mọi `thu_*` dạng chữ.
- KHOÁ: phép "không đụng màn đã chốt" chỉ chạy trên nhánh việc. Ngoài nhánh thì bỏ qua và nói rõ, hoặc bọc bằng `CO('.git')` / `catch` kho nông như BH2, NDAPI1, SAOLUUDEM1. Mọi `--grep` tìm commit của một mã việc phải có ranh giới sau mã (`-1` khớp cả `-1b`).
- NGUYÊN TẮC (K4): đổi cách gọi một khái niệm (App → web) thì rà theo MÀN mà chủ quán nhìn thấy, gồm cả component lồng trong màn (ToppingToiDa trong DanhSachMon, NhuCau trong AppKhachHang), chứ không chỉ theo file vừa sửa. Nếu không đổi hết được thì đừng đổi nửa chừng; ghi Phát hiện để chủ quán chốt một tên.
- NGUYÊN TẮC (K1): trích một câu làm căn cứ thì trích đủ câu. Câu "trên App hoặc ở quầy" ở dòng 1498 còn vế "quà hiện vật chỉ ở quầy" — bỏ vế đó thì câu mới nói sai.
- NGUYÊN TẮC (K3): danh sách "file của màn đã chốt" phải sinh từ đồ thị import của màn (Orders → HopHuyDon, Customers → HoSoKhach / ViKhach / DoiQua, In → InPhieu), không liệt kê tay.

## Vòng sửa 2 (theo soát lần 2)
| Lỗi soát nêu | Đã sửa | Khoá bằng |
|---|---|---|
| 1. Chữ mới trong nhánh không vẽ (`{false && …}`) vẫn xanh | `thu_NHANRO1.js` `nhanhChet` / `soLanVe`: đi ngược từ chữ ra mọi ngoặc `{` đang bao, ngoặc mở bằng `false` / `0` / `null` / `undefined` `&&` là nhánh chết — không đếm | VS-TOPPING-DEAD, VS-DIEM-DEAD, VS-ANH-DEAD |
| 2. Cùng màn nói cả "App" lẫn "web" (DanhSachMon, AppKhachHang) | Trả 13 câu App → web của vòng 1 về như cũ; chữ mới ở màn gọi "App" cũng gọi "App" (ô ảnh, Ghi chú nhanh, Gắn nhu cầu, Chương trình); tiêu đề Nhu cầu món giữ nguyên câu cũ (đã nói rõ mục đích). Ghi Phát hiện để chủ quán chốt một tên | N8 × 5 (màn gọi "App" không có "web"); VS-WEB-* (5) đưa lại đúng lỗi vòng 1 |
| 3. Câu Điểm thưởng nói rộng hơn sự thật, thiếu Hạn điểm | "Cách cộng điểm và hạn điểm của khách — quà đổi điểm cài ở thẻ Kho quà." | VS-DIEM-NOI-DOI-QUA (đúng lỗi lần 2), VS-DIEM-CAU-CU-SAI-CHO (đúng lỗi lần 1) |
| 4. B tìm bằng `--grep=^NHAN-RO-1` không ranh giới, khớp cả thân commit | Đọc `git log --format=%H %s`, lọc DÒNG TIÊU ĐỀ bằng `/^NHAN-RO-1([^A-Za-z0-9._-]|$)/` (cùng vị từ cho PHIEU và B) | — (chưa dựng được kho có việc `NHAN-RO-1b` → CHƯA KIỂM) |
| 5. N7 đỏ oan nơi không có `.git` / kho nông | Không thấy commit PHIEU / NHAN-RO-1 → in "bỏ qua N7a, N7b", không đỏ (số ca giữ 32) | `--cay-goc HEAD`: 32 đạt · 0 hỏng (trước: 31 · 2) |
| 6. DA_CHOT thiếu thành phần dùng chung | Thêm HopHuyDon, InPhieu, HoSoKhach, ViKhach, DoiQua | VS-SUA-IN-PHIEU, VS-SUA-HO-SO-KHACH |
| 7. Đường tới thẻ Topping ghi sai | Bảng A3: "Kho › Món & công thức › bút chì nhóm Topping (`DanhSachMon.jsx:116-118`)" | — |
| 8. "trên kho thật gốc N7 xanh" không có căn cứ | Bỏ câu đó; `bang_chung_do.txt` ghi N7 trên cây gốc = bỏ qua, đỏ đúng lý do bằng 4 đột biến | — |
| 9. `thu_KHOTOPPINGHIEN1.js:264` còn tên cũ; `products.js:455` | Bài trả về nguyên gốc (vòng 2 không đổi chữ "quầy và App" nữa); sửa dòng 264 thì bài xanh trên gốc → cần `## Bài thử cũ sửa` → Phát hiện | — |
| 10. "lẫn web khách" đọc gượng | Câu trả về như cũ "Áp cho cả quầy lẫn App khách." | — |
| Nghi ngờ: ke_hoach cũ | `ke_hoach.md` thêm N8, N7 mới, ghi vòng sửa 2 | — |

Kiểm sau vòng sửa 2 (code ở 85bea402; b628548a chỉ đổi `viec/NHAN-RO-1/`):
- `npm test -- --day-du` (máy rảnh, không chạy song song): `ĐẾM (không đoán): PASS 206 · FAIL 0 · CẢNH BÁO 1`, thoát 0 — `thu_NHANRO1.js`, `thu_THONGTINMON1.js`, `thu_KHOTOPPINGHIEN1.js` xanh.
- `dot_bien.py`: ĐỐI CHỨNG XANH 32 đạt · 0 hỏng; 40/40 BẮT. `--cay-goc 7a14f9c2^`: NHANRO1 7 · 25, THONGTINMON1 81 · 2. `--cay-goc HEAD`: 32 · 0, 87 · 0.
- Xem 390 px (Chromium, `index.css` + `kho.css` thật; chữ lấy từ dòng code hiện có, không gõ lại; script nháp `xem390/tieu_de.js`): bề ngang trang 390,
  không phần tử nào tràn. "Ghi chú nhanh — … (quầy và App)" và "Gắn nhu cầu cho món — … thẻ ⓘ ở quầy" xuống 2 dòng; các tiêu đề khác 1 dòng.
  Đây là dựng lại thẻ tiêu đề, chưa phải màn thật đầy đủ (CHƯA KIỂM: điện thoại thật).

## Soát độc lập — lần 3 (/ra-soat, agent general-purpose) — chép nguyên văn
KHÔNG ĐẠT (mọi lỗi đều NHẸ: không đụng tiền, điểm, ví, không lộ thông tin, không file Cấm, không ra ngoài Phạm vi. Theo LUAT §6.5, phiên chính tự làm vòng sửa 4.)

Tóm tắt bằng lời thường:
- Việc này vẫn chỉ đổi chữ. Cả 10 lỗi lần 2 nêu đều đã xử lý, và đa số xử lý đúng.
- Mình chạy lại và ra đúng số phiên chính đã ghi:
  - `thu_NHANRO1.js` trên HEAD: 32 đạt · 0 hỏng.
  - `dot_bien.py`: đối chứng xanh, 40/40 đột biến bị BẮT.
  - Cây gốc `7a14f9c2^`: NHANRO1 7 · 25, THONGTINMON1 81 · 2.
  - `--cay-goc HEAD`: 32 · 0 và 87 · 0.
- Còn 3 chỗ bài thử bị lọt, mình cài thử đột biến và chúng SỐNG:
  - Chữ mới vẫn có trong file nhưng không được vẽ ra màn.
  - Danh sách màn đã chốt vẫn liệt kê tay nên thiếu file (lỗi cùng dạng lần thứ 3).
  - Phép N7 âm thầm bỏ qua ngay trên nhánh việc khi kho nông.
- Ngoài ra có 1 tiêu đề mới nói sai nghĩa (Topping) và 1 câu khẳng định quá lời ("một màn một cách gọi").

Về hướng "một màn một cách gọi": hướng này ĐÚNG phiếu.
- Phiếu dòng 4–8 cho phép cả "hiển thị trên web" lẫn "khách thấy trong App". Dòng 8 nói rõ App KH chính là web.
- Chủ quán chỉ đặt tên cho khối, và dòng nhỏ `ThongTinKhach.jsx:11` nối được hai cách gọi ("trên web / App Tứ Quý Đường").
- Ở Kho › Món & công thức (`DanhSachMon.jsx:108,124,143`) và Cài đặt › App khách hàng (`ToppingToiDa.jsx:41`, `NhuCau.jsx:100,119,131`) nay chỉ còn "App". Lỗi 2 của lần 2 đã hết ở hai màn này.
- Riêng trang sửa một món vẫn có cả hai cách gọi (xem lỗi 4).

LỖI TÌM ĐƯỢC:
1. `cong_cu/thu_NHANRO1.js:27-34,144-148` (N6) — K3 — NHẸ. Lỗi lần 1 và lần 2 mới vá được một phần.
   - `nhanhChet` chỉ nhận đúng dạng `{false|0|null|undefined && …}`. KHUON_LOI (bổ sung 11.11, BAO-1a) đòi đột biến kiểu "luôn trả null".
   - Mình chép `client/src` ra nháp `/tmp/claude-0/s/860541977275/scratchpad/s3/m1`, cài đột biến bằng `/tmp/claude-0/s/860541977275/scratchpad/s3/dot.py`, rồi chạy `--may-chu`. Cả 4 đột biến SỐNG, đều 32 đạt · 0 hỏng:
     - `TRA-NULL`: thêm `if (true) return null;` ngay trước `return (` của `ToppingToiDa.jsx:31`.
     - `BA-NGOI`: `{false ? <tiêu đề mới> : <div>Tp</div>}`.
     - `PHU-DINH`: `{!1 && <h3>Cách pha — chỉ nhân viên thấy</h3>}<h3>Cp</h3>` ở `KhoiCachPha.jsx:14`.
     - `BIEN-THUA`: câu Điểm thưởng nằm trong một biến không bao giờ được trả ra.
   - Cách gọn: dựng `ToppingToiDa` và `KhoiCachPha` bằng `chayMan` (đã có ở dòng 68, và đã dùng cho ThongTinKhach). Hai thành phần này nhỏ. Rồi so chữ của phần tử thật như N1 và N2. Chỉ giữ dò chuỗi cho Settings.jsx và SanPham.jsx, ghi rõ giới hạn đó. Thêm đột biến VS-…-TRA-NULL.

2. `cong_cu/thu_NHANRO1.js:60-65` (DA_CHOT của N7a) — K3/K4 — NHẸ. Cùng dạng lỗ lần 1 (NutThongTin) và lần 2 (HopHuyDon…), đây là lần thứ 3.
   - Danh sách vẫn liệt kê tay. Mình dựng đồ thị import từ các màn chốt (`/tmp/claude-0/s/860541977275/scratchpad/s3/do_thi.py`). Còn ít nhất các thành phần riêng của màn chốt sau chưa có trong danh sách:
     - `components/GiftCardKhach.jsx`: dùng ở `BanHang/ManKetThuc.jsx:8`, `Customers.jsx:21`, `Orders.jsx:24`.
     - `components/CachPha.jsx`: dùng ở `BanHang/KhungChonMon.jsx:9`.
     - `components/TheQr.jsx`: dùng ở `BanHang/ManQr.jsx:10`, `ManKhach/ManThu.jsx:6`.
     - `components/CapHang.jsx` và `components/MaAppSoMoi.jsx`: dùng ở `Customers.jsx:15,22`.
     - `components/useCachPha.js`: dùng ở `BanHangMoi.jsx:26`.
   - Đột biến `SUA-GIFTCARD` (sửa dòng đầu GiftCardKhach.jsx) SỐNG: N7a ✓, 32 · 0.
   - Đối chứng `DOI-CHUNG-INPHIEU` (sửa InPhieu, file có trong danh sách) BẮT: 31 · 1. Vậy khung thử của mình đúng.
   - Code của việc KHÔNG đụng các file này (`git diff --name-only 7a14f9c2^ HEAD` chỉ có 10 file src). Đây là lỗ của phép canh, không phải vi phạm.
   - Cách gọn và đủ: thay danh sách đen bằng danh sách TRẮNG. Trong `client/src` và `ban_mau_pos`, chỉ 10 file của việc được khác gốc (dùng lại khối `ls-tree` + `hash-object` ở dòng 171-179, nhưng quét cả `client/src`). Giữ N7b cho đoạn NutThongTin.

3. `cong_cu/thu_NHANRO1.js:163-166,182-187` (N7) — K3/K5 — NHẸ.
   - (a) Ngay trên nhánh `viec/NHAN-RO-1`, nếu kho nông thì không thấy commit PHIEU (`!A`). Khi đó `boQua` = true, N7a và N7b in ✓ "BỎ QUA" và vẫn tính vào "32 đạt". Phiên đầu của việc này đã gặp kho nông (trang_thai bước 1).
     - Trên nhánh việc, thiếu lịch sử phải là ĐỎ kèm lời "git fetch --unshallow". Chỉ được bỏ qua khi KHÔNG ở nhánh việc.
   - (b) Cổng PR chạy `npm test` ở checkout tách rời: `cong.yml:74` `ref: head.sha`, và `tu_chay/cong.js:321` chạy trong thư mục đó. Lúc ấy `git branch --show-current` rỗng, nên N7 so `A..B` với B là commit cuối có tiêu đề `NHAN-RO-1…`, không so HEAD.
     - Một commit trên nhánh mà tiêu đề khác (vd chat ghi "SO: …") sửa màn chốt sẽ lọt ở cổng.
     - Nhánh B này chưa từng được cho ĐỎ: mọi đột biến N7 chạy ở chế độ trên nhánh (`dot_bien.py:69-73`).
   - Cách gọn (lần 2 đã gợi ý):
     - Coi là "trên nhánh" cả khi `process.env.GITHUB_HEAD_REF === 'viec/NHAN-RO-1'`.
     - Khi không ở nhánh việc thì in "bỏ qua N7 (đã gộp)" và bỏ hẳn nhánh B (dòng 164, 169, 186).

4. `cong_cu/thu_NHANRO1.js:55-57` và `viec/NHAN-RO-1/trang_thai.md:13-15` cùng bảng A3, dòng ô ảnh ("màn này gọi App") — K1 — NHẸ.
   - Chú thích bài thử ghi SanPham.jsx là màn gọi "App", "không có 'web' trên màn". Nhưng trang món `SanPham.jsx` vẽ cả hai cách gọi:
     - Gọi "App": `:76`, `:122` "Ảnh hiện ở quầy và trên App" (chữ MỚI của máy), `:241`, `:273`, và `ToppingMon` ở `:282` (`ToppingMon.jsx:68` "(quầy và App)", chữ mới).
     - Gọi "web": khối `ThongTinKhach` ở `:277`, với "Mô tả hiển thị trên web", "Hiện trên web + thẻ ⓘ ở quầy", "(đang ẩn trên web)".
   - N8 chỉ dò theo FILE nên vẫn xanh. Lần 2 dặn rà theo MÀN, kể cả thành phần lồng trong màn.
   - Có dòng nối `DONG_NHO` nên chủ quán vẫn hiểu được. Không cần đổi code. Chỉ cần sửa câu khẳng định: trang món cố ý có cả hai cách gọi, dòng nhỏ nối web = App. Ghi vào Phát hiện "một tên".

5. `client/src/pages/CaiDat/ToppingToiDa.jsx:33` — K1 (chữ mới nói sai nghĩa) — NHẸ.
   - Tiêu đề "Topping — số phần tối đa mỗi ly" đọc thành giới hạn TỔNG số phần topping trong một ly.
   - Luật thật là MỖI LOẠI topping trong một ly:
     - `server/utils/topping.js:10,37` "số phần tối đa mỗi topping / ly".
     - `:69` "mỗi topping từ 1 tới ${toiDa} phần một ly".
     - Ngay nhãn dưới, `ToppingToiDa.jsx:35`, ghi "mỗi topping / ly".
   - Gọn: "Topping — số phần tối đa mỗi loại / ly". Sửa kèm `BANG` (`thu_NHANRO1.js:50`), `dot_bien.py:20,48`, bảng A3.

6. `cong_cu/thu_THONGTINMON1.js:4` — K4 (chú thích) — NHẸ.
   - File này đã sửa trong việc, nhưng dòng đầu vẫn gọi khối là "Thông tin cho khách (App)".
   - Mục Phát hiện có nêu `thongTinMon.js:4`, `products.js:455`, `thu_KHOTOPPINGHIEN1.js:264`, nhưng sót dòng này. Sửa chú thích thì không đổi ca nào.

7. `viec/NHAN-RO-1/trang_thai.md:37` — K1 — NHẸ.
   - Dòng này còn câu cũ "dựng khối thật (React + index.css)". Dòng `:309` lại ghi "dựng lại thẻ tiêu đề, chưa phải màn thật đầy đủ". Script nháp `xem390/tieu_de.js` mình đọc được: nó chép từng dòng chữ vào thẻ HTML tĩnh, không dựng React.
   - Lần 2 (NGHIỆM THU A2) nêu "Không có danh sách các thẻ Cài đặt đã rà mà để nguyên". Bảng Vòng sửa 2 không có dòng trả lời. Ví dụ các thẻ Flash sale (`Settings.jsx:1619`) và Template gói sản phẩm (`:851`) không thấy ghi là đã xem.

NGHI NGỜ:
- N8 (`thu_NHANRO1.js:150-153`) khoá VĨNH VIỄN trong `npm test` một quy ước còn chờ chủ quán chốt ("App" hay "web").
  - Việc sau thêm chữ "trang web" chính đáng vào NhuCau, ChuongTrinh, SanPham, ToppingMon hay ToppingToiDa sẽ bị đỏ.
  - Chấp nhận được nếu Phát hiện "một tên" nói rõ việc đổi tên sau phải sửa N8 (bài sửa thường).
- Nếu nhánh việc được cập nhật từ main (nút "Update branch") sau khi việc khác đã sửa màn chốt, N7a sẽ đỏ oan ở cả hai chế độ. Kho này cấm `git merge`, và mình không thấy commit dạng "Merge branch main into viec/…" nào. Rủi ro thấp.
- Khi bỏ qua, N7a và N7b in ✓ và được đếm vào "đạt" (`:183`, `:187`). Như vậy giữ được SỐ CA cố định cho A16, nhưng "bỏ qua" lại trông như "đạt".
- "Khách lọc món theo nhu cầu trên web" (`ThongTinMon.jsx:71`) vẫn chỉ dựa vào câu cũ `NhuCau.jsx:100`. Đã ghi CHƯA KIỂM và nhờ App KH trong thư, không tính lỗi.

Kiểm theo đúng thứ tự:
1. K3:
   - Đỏ trên gốc: có, 7 · 25 do mình chạy lại. Bảy ca xanh trên gốc gồm N8×5 (gốc chưa có "web") và N7×2 (bỏ qua, cây không có .git).
   - Chú thích bị bỏ trước khi dò (`:24`): có. Nhánh `{false && …}`: có.
   - Lọt: return null, ba ngôi, `!1` (lỗi 1).
   - N7 đỏ đúng lý do bằng 4 đột biến, nhưng chỉ ở chế độ trên nhánh (lỗi 3). Không đỏ oan ở cây không có .git: đúng (`--cay-goc HEAD` 32 · 0).
2. K4:
   - "Thông tin cho khách" trong `client/src`: chỉ còn trong chú thích (`ThongTinKhach.jsx:2`, `utils/thongTinMon.js:4`). Ngoài `client/src`: `thu_THONGTINMON1.js:4` (chưa nêu), `thu_KHOTOPPINGHIEN1.js:264`, `products.js:455`, `HOP_DONG_API_KH.md:123,510` (đã nêu ở Phát hiện).
   - Chữ "web" trong màn gọi "App": 5 file của N8 sạch. Trang món có hai cách gọi (lỗi 4). Bundle không còn "quầy và web", "lẫn web khách", "Muốn web tạm", "hiện trên web)".
3. K5:
   - Diff `client/src` không đổi điều kiện, state hay lời gọi API. `ThongTinMon.jsx:108-109` chỉ dời `marginBottom`. `ThongTinKhach.jsx:34` thêm dòng nhỏ luôn vẽ khi có `sp`.
   - Ranh giới mã việc: mình thử regex dòng 159. "NHAN-RO-1b" và "NHAN-RO-10" không khớp; "NHAN-RO-1: …" và "NHAN-RO-1 —" khớp.
   - Sau khi gộp main (main chỉ có commit merge, `git log --first-parent`), nhánh B vẫn tìm được commit của việc nên không đỏ oan. CI tách rời: xanh, nhưng phép yếu (lỗi 3b). Kho nông: bỏ qua.
4. K1: lỗi 4, 5, 7. Còn lại đúng:
   - Câu Điểm thưởng: thẻ có "Bật tích điểm", "Bao nhiêu tiền = 1 điểm", "Hạn điểm" (`Settings.jsx:1209-1245`); thẻ "Kho quà" có thật (`:838`).
   - "Cách pha — chỉ nhân viên thấy": `server/kho/cachPha.js:5`; `server/routes/kh/` không có `cach_pha`.
   - Ảnh và ghi chú nhanh ra App: `server/routes/kh/index.js:66,68`. Nhu cầu ẩn không ra App: `nc.loc` ở `:66`.
   - Thư A5 ghi `PHIEN_BAN` 42: khớp `HOP_DONG_API_KH.md:3`.
   - `bang_chung_do.txt`: khớp số mình chạy.
5. Đường tiền: không có file `server/` nào trong diff. P3/P4 không liên quan. `Settings.jsx` chỉ đổi một câu chữ.
6. P1:
   - Commit `client/src` cuối là f61243f2; dist build sau đó ở 4bba2baf. Các commit 85bea402, b628548a, 7fc8c95d không đụng src.
   - Bundle `index-CFxbK4vt.js` chứa đủ 22 chuỗi mình dò, gồm 17 chuỗi mới và các câu "App" đã trả về. 11 chuỗi cũ hoặc chuỗi lỗi vòng 1 đều bằng 0.
   - So băm dist với src: dựa vào `--day-du` PASS của phiên chính, mình không build lại.
7. Nghiệm thu: xem dòng NGHIỆM THU dưới.
8. Đơn giản:
   - N7 (`:155-187`, ~33 dòng, 3 chế độ, danh sách tay): thay bằng danh sách trắng 10 file + chỉ chạy trên nhánh việc (lỗi 2, 3). Bài vừa gọn hơn vừa đủ.
   - `nhanhChet` (`:27-34`) là dò theo mẫu, đụng đâu vá đó: dựng thành phần nhỏ bằng `chayMan` thay cho dò mẫu (lỗi 1).

NGHIỆM THU: 3/5 mục có đủ bằng chứng · mục thiếu: A2 (một phần), A4 (một phần)
- A1 — CÓ:
  - Ca thử N1a-b, N2a-c, N3×7, N4, N6 NhomGiaBan, THONGTINMON1 D4b/D6b: đỏ trên gốc, xanh ở HEAD (mình chạy lại).
  - Gợi ý từng ô khớp dữ liệu máy chủ (`kh/index.js:66-67`).
- A2 — MỘT PHẦN: bảng A3 có, N6/N8 có. Nhưng tiêu đề Topping sai nghĩa (lỗi 5), trang món còn hai cách gọi mà ghi là một (lỗi 4), chưa có danh sách thẻ đã rà mà để nguyên, và xem 390 px chỉ là thẻ HTML tĩnh dựng ở nháp (lỗi 7).
- A3 — CÓ: bảng ở `trang_thai.md:17-35`. Dòng `SỐ CA` 32 và 87 trong `bang_chung_do.txt` khớp số mình chạy (THONGTINMON1 gốc 81 · 2). KHOTOPPINGHIEN1 trả về nguyên gốc, đúng LUAT §6.9.
- A4 — MỘT PHẦN:
  - Đỏ trên gốc, chữ cũ hết, dist đã build: CÓ.
  - "Không file màn chốt nào bị đổi" đúng trên thực tế, nhưng phép N7 còn lỗ (lỗi 2, 3). Lỗ nhánh không vẽ vẫn còn (lỗi 1).
  - `npm test` / `--day-du`: theo phiên chính (PASS 206/202), mình không chạy.
  - `cong.js chay` và `HEAD ĐÃ KIỂM`: chờ phiên chính.
- A5 — CÓ: `TRA_LOI_APPKH.md:7` ghi đúng đường và tên mới; mục "Nhờ App KH" nhờ báo lại nếu gợi ý sai.

CHƯA SOÁT ĐƯỢC:
- Người gác chặn `git clone`, nên mình không dựng được kho nông hay HEAD tách rời để cho N7 chạy thật ở chế độ bỏ qua trên nhánh và chế độ B. Lỗi 3 kết luận từ đọc code (`thu_NHANRO1.js:158-169`, `cong.yml:74`, `cong.js:321`), chưa đo.
- `npm test`, `--day-du`, so băm dist, `cong.js chay`: không chạy, theo lời dặn.
- Giao diện thật ở 390 px trên điện thoại: chưa xem.
- App KH có thật vẽ thành phần, công dụng, thể chất và có lọc theo nhu cầu không: không kiểm được từ kho POS.
- Chạy chung `--cay-goc HEAD` với `--liet-ke` trong một lệnh bị người gác chặn. Mình tách thành từng lệnh, không lách.

BÀI HỌC:
- KHOÁ: phép "không đụng màn đã chốt" dùng DANH SÁCH TRẮNG (chỉ các file của việc được khác gốc), không dùng danh sách đen liệt kê tay. Ba lần soát đều tìm thêm thành phần dùng chung bị sót (NutThongTin → HopHuyDon/InPhieu… → GiftCardKhach/CachPha/TheQr/CapHang).
- KHOÁ: phép dựa vào lịch sử git phải ĐỎ trên chính nhánh việc khi thiếu lịch sử. Chỉ được bỏ qua ngoài nhánh việc. Nhận diện "đang ở nhánh việc" phải tính cả CI tách rời (`GITHUB_HEAD_REF`). Mỗi chế độ của phép phải có một đột biến làm nó đỏ.
- NGUYÊN TẮC (K3): bài thử chữ trên màn thì DỰNG thành phần (`chayMan`) cho mọi file vẽ được. Dò mẫu nhánh chết (`{false && …}`) là đụng đâu vá đó, và đột biến "luôn trả null" luôn lọt.
- NGUYÊN TẮC (K1): tiêu đề mới thêm "mục đích" phải trích đúng luật của nó (`topping.js:69` "mỗi topping"). Rút gọn mà bỏ chủ ngữ là đổi nghĩa.
- NGUYÊN TẮC (K4): câu "một màn một cách gọi" phải kiểm theo màn chủ quán nhìn thấy (SanPham gồm cả ThongTinKhach và ToppingMon), không theo từng file.

Ghi của phiên chính: dòng đầu báo cáo nói "phiên chính tự làm vòng sửa 4" — đếm lại thì đây mới là lần soát thứ 3 sau 2 vòng sửa; luật cho tối đa 3 vòng sửa (`/lam-viec` bước 8) nên đây là **vòng sửa 3**, sau đó soát lần 4.

## Vòng sửa 3 (theo soát lần 3)
| Lỗi soát nêu | Đã sửa | Khoá bằng |
|---|---|---|
| 1. Nhánh không vẽ dạng khác (`return null`, ba ngôi, `!1`) lọt dò chuỗi | DỰNG thật ToppingToiDa và KhoiCachPha bằng `chayMan` (N9a, N9b) thay 2 dòng dò chuỗi; số ca giữ 32 | VS-TOPPING-TRA-NULL, VS-TOPPING-BA-NGOI, VS-CACH-PHA-PHU-DINH (+ VS-TOPPING-DEAD, BV-TOPPING-TOI-DA, BV-CACH-PHA nay bắt ở N9). Câu Điểm thưởng (`Settings.jsx`, file ~2000 dòng) vẫn dò chuỗi → "biến thừa" ghi CHƯA KIỂM |
| 2. Danh sách màn chốt liệt kê tay, sót lần 3 | N7a đổi sang DANH SÁCH TRẮNG: trong `client/src` + `ban_mau_pos/` chỉ 10 file của việc được khác gốc | VS-SUA-GIFTCARD (đúng đột biến người soát) + 4 đột biến N7 cũ |
| 3a. Trên nhánh việc mà kho nông → âm thầm bỏ qua | Trên nhánh việc thiếu commit PHIEU → ĐỎ kèm "git fetch --unshallow origin viec/NHAN-RO-1" | `dot_bien.py --cay-goc HEAD --bai cong_cu/thu_NHANRO1.js --gia-ci`: 30 · 2, ✗ N7a "trên nhánh việc mà không thấy commit…" (vòng sửa 4 đổi thành `--gia-nhanh`, vẫn 30 · 2) |
| 3b. Cổng PR (HEAD tách rời) so A..B yếu | "Trên nhánh" tính cả `GITHUB_HEAD_REF === 'viec/NHAN-RO-1'`; bỏ hẳn nhánh B; ngoài nhánh việc → bỏ qua, in rõ | như 3a (giả cổng PR); chế độ đầy đủ ở cổng thật chưa chạy được ở đây → CHƯA KIỂM. **Soát lần 4: sửa này SAI** — `tu_chay/cong.js:23` bỏ mọi biến GITHUB_*, vế `GITHUB_HEAD_REF` là code chết; vòng sửa 4 gỡ ra |
| 4. "Một màn một cách gọi" nói quá với trang món | Chú thích bài thử + bảng A3 ghi rõ: trang sửa món CỐ Ý có cả khối "trên web" của chủ quán, dòng nhỏ nối web = App; N8 dò theo FILE | — |
| 5. Tiêu đề Topping sai nghĩa | "Topping — số phần tối đa mỗi loại / ly" (`server/utils/topping.js:69` "mỗi topping") | N9a; VS-TOPPING-NGHIA-CU (đúng lỗi cũ); bài đỏ trước khi sửa: 31 · 1 ✗ N9a ["Topping — số phần tối đa mỗi ly"] |
| 6. `thu_THONGTINMON1.js:4` còn tên cũ | Chú thích: khối "Mô tả hiển thị trên web" (NHAN-RO-1; trước là "Thông tin cho khách (App)") — không đổi ca | — |
| 7. Câu 390 px nói "dựng khối thật"; thiếu danh sách thẻ Cài đặt để nguyên | Sửa câu: phép 390 px đầu dựng khối ThongTinKhach bằng React thật (`xem390/dung.js`); phép sau chép các thẻ tiêu đề vào HTML tĩnh với CSS thật (`xem390/tieu_de.js`). Thêm danh sách thẻ để nguyên ở dưới | — |
| Nghi ngờ: N8 khoá quy ước chờ chốt | Phát hiện "một tên": việc đổi tên sau phải sửa N8 (bài sửa thường) | — |

Thẻ Cài đặt KHÔNG đổi chữ trong việc này (`Settings.jsx:84-86` TEN_THE): Gói sản phẩm (tạm ngưng), Gói nạp tiền, Tài khoản nhân viên, Ai được làm gì,
Sao lưu, Kho quà, Quà khách mới, Giờ vàng, Hạng thành viên, Giờ mở cửa, Âm thanh, Màn khách (màn đã chốt), Giao hàng, Quảng cáo trên App, PIN chủ quán,
Đánh giá Google. Kế hoạch Phần 2 (`ke_hoach.md`) chỉ chọn các chỗ ở bảng A3. Mình KHÔNG ghi lại lý do để nguyên cho từng thẻ, nên phần này ghi CHƯA KIỂM.
Chủ quán thử tay mà thấy thẻ nào khó hiểu thì ghi cho việc sau.

## Soát lần 4 (báo cáo `/ra-soat` chép nguyên văn)
KHÔNG ĐẠT — mọi lỗi đều NHẸ: không đụng tiền, điểm, ví, không lộ thông tin, không file Cấm, không ra ngoài Phạm vi. Theo LUAT §6.5, phiên chính tự làm vòng sửa 4.

**Tóm tắt:**
- Code của việc vẫn chỉ đổi chữ. 7 lỗi lần 3 nêu đều đã xử lý, 6 lỗi xử lý đúng.
- Mình chạy lại và ra đúng số trong hồ sơ:
  - HEAD: 32 đạt · 0 hỏng.
  - Đối chứng xanh, 45/45 đột biến BẮT.
  - Cây gốc `7a14f9c2^`: 7 · 25 (NHANRO1) và 81 · 2 (THONGTINMON1).
  - Cây HEAD: 32 · 0 và 87 · 0.
  - Chạy `--gia-ci`: 30 · 2.
- Còn 2 lỗ trong phép N7 và vài câu trong hồ sơ nói sai hoặc đã cũ.
- Lỗi sửa 3b ("cổng PR qua `GITHUB_HEAD_REF`") KHÔNG có tác dụng ở cổng thật.

**LỖI TÌM ĐƯỢC:**

1. `cong_cu/thu_NHANRO1.js:186` (N7b) — K3/K4 — NHẸ. Đoạn được canh chưa phủ hết phần thẻ ⓘ.
   - Hàm `doan` cắt từ `const CHU = ` (`ThongTinMon.jsx:17`) tới `const nutChon` (`:62`).
   - Nằm ngoài đoạn cắt nhưng thẻ ⓘ vẫn dùng:
     - `const dung = (e) => e.stopPropagation();` ở `:16`, dùng tại `:45`.
     - Dòng import `tenNhuCau`, `tenTheChat`, `coThongTin` ở `:14`.
   - File này nằm trong danh sách trắng nên N7a cũng không canh.
   - Mình chạy thử đột biến trên bản chép: thay `dung` bằng `() => {}` (chạm vào trong thẻ ⓘ ở màn Bán hàng sẽ làm thẻ đóng lại). Kết quả SỐNG: N7a ✓, N7b ✓, 32 · 0. Bản chép ở `/tmp/claude-0/s/860541977275/scratchpad/s4/m1`.
   - Code thật của việc KHÔNG đụng các dòng này (diff chỉ đổi chú thích `:4` và thêm từ `:69`). Đây là lỗ của phép canh, không phải vi phạm.
   - Sửa gọn: cắt từ `import ` đầu tiên tới `const nutChon`, rồi thêm đột biến `VS-NUT-DUNG`.
   - Cùng dạng: `Settings.jsx` cũng nằm trong danh sách trắng mà có phần của màn đã chốt (tên thẻ "Màn khách" `:86`, chỗ vẽ `<CaiDatManKhach />` `:1738`). N7a không canh hai chỗ này. Ít nhất phải ghi CHƯA KIỂM.

2. `cong_cu/thu_NHANRO1.js:163-165`, `viec/NHAN-RO-1/dot_bien.py:134-135`, `trang_thai.md:74` + bảng Vòng sửa 3 dòng 3b, `ke_hoach.md:30`, `bang_chung_do.txt:20` — K1/K3 — NHẸ.
   - Hồ sơ ghi "N7 chạy cả ở cổng PR nhờ `GITHUB_HEAD_REF`". Điều này SAI:
     - `tu_chay/cong.js:9` và `:23` (`envCon`, có cả ở bản main 37a7d676) xoá mọi biến `GITHUB_*` trước khi chạy code PR. Bài thử và `npm test` chạy bằng biến đã xoá (`:322`, `:328`).
     - Bản checkout ở cổng là HEAD tách rời (`cong.yml:73-74`, `ref: head.sha`), nên `git branch --show-current` ra rỗng.
     - Vậy ở cổng thật N7a và N7b luôn BỎ QUA. Vế `process.env.GITHUB_HEAD_REF` là code chết.
   - `--gia-ci` gắn biến này thẳng vào môi trường (`os.putenv`), tức giả lập một môi trường cổng không bao giờ có. Bằng chứng "giả cổng PR 30 · 2" không chứng minh gì về cổng.
   - Không gây đỏ oan.
   - Sửa gọn: bỏ vế `GITHUB_HEAD_REF` và `--gia-ci`, rồi ghi thật: "N7 chỉ canh trên máy việc (npm test / hook / `cong.js chay` chạy tại chỗ trên nhánh); ở cổng PR N7 bỏ qua (`cong.js:23` lọc `GITHUB_*`, HEAD tách rời)".
   - Ca "trên nhánh mà thiếu lịch sử thì đỏ" khi đó cần đột biến khác, ví dụ một cờ argv nội bộ để giả "đang ở nhánh việc".
   - Nếu muốn N7 chạy thật ở cổng: dùng `git for-each-ref --points-at HEAD refs/remotes/origin/viec/NHAN-RO-1` (`fetch-depth: 0` có kéo nhánh về). Cách này chưa đo, phải có đột biến kèm.
   - Bài học lần 3 ở `trang_thai.md:457` ("tính cả CI tách rời qua `GITHUB_HEAD_REF`") cũng sai với kho này.

3. `cong_cu/thu_NHANRO1.js:181` (N7a, vế `ban_mau_pos`) — K3 — NHẸ.
   - Không có đột biến nào làm vế này đỏ: `dot_bien.py` chỉ chép `client/src`, còn vế này chạy `git diff` trên kho thật.
   - `git diff --name-only A` không thấy file MỚI chưa add trong `ban_mau_pos/`.
   - Vế kiểm `goc.size < 100` (`:182`) cũng không có đột biến.
   - Ít nhất ghi CHƯA KIỂM.

4. `viec/NHAN-RO-1/trang_thai.md:38-40` — K1 — NHẸ.
   - Câu "Cả hai: bề ngang trang 390, không phần tử nào tràn" đo ở vòng sửa 2 (commit 7fc8c95d). Tiêu đề Topping đổi dài hơn ở vòng 3 (cc77bd43) mà chưa đo lại.
   - `.card-title` tự xuống dòng nên gần như chắc không tràn. Chỉ cần ghi rõ "đo trước khi đổi tiêu đề Topping", hoặc đo lại.

5. `viec/NHAN-RO-1/trang_thai.md:38` và `:70` — K1 — NHẸ. Hai dòng ghi "xem CHƯA KIỂM" nhưng trong `trang_thai.md` không có mục CHƯA KIỂM nào. Báo cáo 7 mục cuối phải có đủ, gồm:
   - biến thừa ở `Settings.jsx`;
   - N7 bỏ qua ở cổng;
   - lỗ `Settings.jsx` trong danh sách trắng;
   - 390 px;
   - App KH có vẽ, có lọc thật không.

**NGHI NGỜ:**
- N9a dựng `ToppingToiDa` với `hasPermission: () => true` (`thu_NHANRO1.js:132`). Đột biến chỉ vẽ tiêu đề khi có quyền (`{duocSua && …}`) sẽ sống. Thêm một lượt dựng với quyền = false thì đủ, nhưng làm đổi SỐ CA.
- N6 vẫn là dò chuỗi cho `Settings.jsx` và `SanPham.jsx`. Dời câu sang thẻ khác, hay ảnh sang chỗ khác trong cùng file, vẫn xanh. Đã ghi là giới hạn.
- Commit bài N9 (02146356) nằm SAU commit sửa src (cc77bd43). Câu "31 · 1 trước khi sửa" chỉ có lời kể. Tuy vậy đột biến `VS-TOPPING-NGHIA-CU` tái hiện đúng chỗ đỏ đó, nên bằng chứng vẫn đứng.
- Ở cổng sẽ có CẢNH BÁO A16 cho `thu_THONGTINMON1.js`: trên gốc 83 ca (81+2, bài dừng sau D4b), ở head 87 ca. Đây là cảnh báo, không phải đỏ; nên ghi trước để phiên chính khỏi hoảng.
- Nếu ai bấm "Update branch" trên GitHub, N7a sẽ đỏ oan khi chạy tại chỗ trên nhánh. Rủi ro thấp (đã nêu ở lần 3).

**Kiểm theo thứ tự:**
1. **K3:**
   - Gốc 7 · 25. Bảy ca xanh trên gốc là N8×5 và N7×2 (bỏ qua).
   - 45/45 đột biến BẮT, đối chứng xanh.
   - N9 bắt được trả null, ba ngôi, `!1` (`VS-TOPPING-TRA-NULL`, `-BA-NGOI`, `VS-CACH-PHA-PHU-DINH`).
   - Lọt: lỗi 1 (đột biến sống), lỗi 2, lỗi 3.
2. **K4:**
   - Grep "thông tin cho khách" toàn kho (trừ dist, viec): chỉ còn chú thích, bài thử, `HOP_DONG_API_KH.md:123,510`, `server/routes/products.js:455`, `utils/thongTinMon.js:4`, `thu_KHOTOPPINGHIEN1.js:264`. Tất cả đã có ở Phát hiện.
   - Không bài cũ nào khác khoá chữ cũ (grep `cong_cu/*.js`).
   - Danh sách trắng khớp đúng 10 file trong diff.
3. **K5:**
   - Diff `client/src` không đổi điều kiện, state hay API.
   - N7 không đỏ oan ở: cây gốc (không có `.git`), cổng (bỏ qua), sau khi gộp hoặc ở việc khác (bỏ qua). `--cay-goc HEAD`: 32 · 0.
   - `client/src` không có file lạ hay bị ignore (`git status --ignored` rỗng), không có tên file có dấu.
4. **K1:**
   - Các trích dẫn đúng: `DanhSachMon.jsx:116-118`, `topping.js:69`, `ThongTinMon.jsx:47-49`, `cachPha.js:5`, `kh/index.js:66-68`, `Settings.jsx:84-86`.
   - Sai hoặc cũ: lỗi 2, 4, 5.
   - Thư A5 khớp với code.
5. **Đường tiền:**
   - Không file `server/` nào trong diff, mọi file đều trong Phạm vi.
   - `Settings.jsx` chỉ đổi một câu chữ.
   - P3/P4 không liên quan.
6. **P1:**
   - Commit src cuối là cc77bd43. Dist build sau đó ở 1742f7a7. Hai commit 02146356 và 65117276 không đụng src.
   - `index-aJWgAifs.js` có "mỗi loại / ly", "Cách pha — chỉ nhân viên thấy", gợi ý các ô, "(đang ẩn trên web)"…
   - Hết chữ cũ: "Thông tin cho khách (App)", "tải thông tin cho khách", "không nằm trong code" đều 0 lần.
   - Không có `jsxDEV`.
7. **Nghiệm thu:** xem dòng NGHIỆM THU ở dưới.
8. **Đơn giản:**
   - Bỏ vế chết `GITHUB_HEAD_REF` (`thu_NHANRO1.js:165`) và `--gia-ci` (`dot_bien.py:134-135`).
   - N7b cắt từ `import` (một dòng sửa).
   - Ngoài ra bài đã gọn hơn vòng 2.

NGHIỆM THU: 4/5 mục có bằng chứng · mục thiếu: A4 (một phần)
- A1 — CÓ: N1a–N2c, N3×7, N4, N6 NhomGiaBan, THONGTINMON1 D4b/D6b; đỏ trên gốc, xanh ở HEAD (mình chạy lại).
- A2 — CÓ: bảng A3 và danh sách thẻ để nguyên (`trang_thai.md:477-480`). Riêng 390 px đã cũ với tiêu đề Topping (lỗi 4).
- A3 — CÓ: bảng `trang_thai.md:17-35`; `SỐ CA` 32 và 87 khớp số mình chạy.
- A4 — MỘT PHẦN:
  - Đỏ trên gốc, chữ cũ hết, dist build, số ca cố định: có.
  - N7 còn lỗ (lỗi 1, 3), và ở cổng thật N7 không chạy (lỗi 2).
  - `npm test` / `--day-du`: theo phiên chính (PASS 206).
  - `cong.js chay` và `HEAD ĐÃ KIỂM`: chờ phiên chính.
- A5 — CÓ: `TRA_LOI_APPKH.md:7`.

CHƯA SOÁT ĐƯỢC:
- Không dựng được checkout HEAD tách rời hay kho nông thật: người gác chặn clone và worktree. Lỗi 2 kết luận từ đọc code (`cong.js:9,23,322,328`; `cong.yml:73-74`), chưa đo ở GitHub.
- Không chạy `npm test`, `--day-du`, `cong.js chay` (theo lời dặn).
- `git ls-tree` bị người gác chặn, nên không so được cỡ bundle với gốc. P2 chỉ dựa vào việc không có `jsxDEV`.
- Chưa xem giao diện thật 390 px trên điện thoại.
- Không kiểm được App KH có thật vẽ hay lọc các trường đó không.

BÀI HỌC:
- KHOÁ: phép "đoạn code y hệt gốc" phải cắt theo những gì thành phần DÙNG (import, hằng, hàm phụ ở đầu file), không cắt theo mốc tên gần nhất. Kèm đột biến sửa hàm phụ nằm ngoài đoạn.
- NGUYÊN TẮC (K1): trước khi dựa vào biến môi trường của CI, đọc cổng chạy code PR bằng môi trường nào. Ở kho này `cong.js` lọc `GITHUB_*`, nên muốn biết "đang ở nhánh việc" thì không dựa vào biến môi trường của CI. Giả lập cổng phải chép đúng cách cổng dựng môi trường.
- NGUYÊN TẮC (K4): danh sách TRẮNG chỉ an toàn khi không file nào trong danh sách chứa phần của màn đã chốt. File nào có thì canh riêng phần đó (`ThongTinMon.jsx` có NutThongTin, `Settings.jsx` có thẻ Màn khách).
- NGUYÊN TẮC (K1): câu "đã đo" (390 px) phải ghi đo ở commit nào. Đổi chữ sau khi đo thì đo lại, hoặc ghi rõ là số cũ.

## Vòng sửa 4 (theo soát lần 4 — LUAT §6.5: lần soát cuối chỉ còn lỗi NHẸ → chat soát thay, không gọi agent soát nữa)
| Lỗi soát nêu | Đã sửa (commit 9ee74dbd) | Khoá bằng |
|---|---|---|
| 1. N7b cắt từ `const CHU = ` → hàm phụ `dung` và dòng import của thẻ ⓘ nằm ngoài đoạn canh | `doan` cắt từ dòng `import` đầu tiên tới `const nutChon` (`cong_cu/thu_NHANRO1.js`) | VS-NUT-DUNG (đúng đột biến người soát: `dung = () => {}`) → ✗ N7b. Phần thẻ "Màn khách" trong `Settings.jsx` (file thuộc danh sách trắng) KHÔNG được canh → CHƯA KIỂM |
| 2. Vế `GITHUB_HEAD_REF` là code chết (cổng lọc `GITHUB_*`, HEAD tách rời); `--gia-ci` giả một môi trường cổng không có | Bỏ vế `GITHUB_HEAD_REF` và `--gia-ci`. Cờ argv `--nhanh-viec` (chỉ `dot_bien.py --gia-nhanh` dùng) để thử chế độ "trên nhánh việc mà thiếu lịch sử". Hồ sơ ghi thật: cổng PR trên GitHub BỎ QUA N7 | `dot_bien.py --cay-goc HEAD --bai cong_cu/thu_NHANRO1.js --gia-nhanh`: 30 · 2, ✗ N7a "trên nhánh việc mà không thấy commit…", ✗ N7b. Không chọn `for-each-ref --points-at` (chưa đo, thêm đường mới ở vòng cuối) |
| 3. Vế `ban_mau_pos` của N7a và vế `goc.size < 100` không có đột biến; file mới chưa add không thấy | Không sửa (vòng cuối chỉ sửa đúng lỗi, không mở phép mới) | CHƯA KIỂM |
| 4. Câu 390 px đo trước khi đổi tiêu đề Topping | Đo lại `xem390/tieu_de.js` ở 9ee74dbd (tiêu đề "Topping — số phần tối đa mỗi loại / ly"): rộng 390, không phần tử nào tràn. Câu trong mục Bài thử ghi rõ đo ở đâu | — |
| 5. "xem CHƯA KIỂM" mà không có mục CHƯA KIỂM | Hai câu trỏ vào mục CHƯA KIỂM của báo cáo 7 mục cuối file; mục đó liệt kê đủ 5 điều người soát nêu | — |
| Nghi ngờ: N9a chỉ dựng với quyền = true | Không sửa (thêm ca đổi SỐ CA ở vòng cuối) | CHƯA KIỂM |
| Nghi ngờ: CẢNH BÁO A16 `thu_THONGTINMON1.js` (gốc 83, head 87) | Biết trước: bài gốc dừng sau D4b nên ít ca hơn — cảnh báo, không đỏ | — |

Sau vòng sửa 4 (9ee74dbd):
- `python3 viec/NHAN-RO-1/dot_bien.py` → ĐỐI CHỨNG XANH · 32 đạt · 0 hỏng; **46/46 BẮT**.
- `--cay-goc 7a14f9c2^ --het` → thu_NHANRO1.js 7 · 25, thu_THONGTINMON1.js 81 · 2 (đỏ trên gốc, không đổi). `--cay-goc HEAD --het` → 32 · 0 và 87 · 0.
- `node cong_cu/thu_NHANRO1.js` (kho thật, nhánh việc, N7 chạy thật) → 32 đạt · 0 hỏng. SỐ CA không đổi: 32 và 87.

SOÁT LẦN CUỐI: chat soát thay

## Kiểm cuối (sau vòng sửa 4)
`npm test -- --day-du` (code 9ee74dbd):
```
! route GET có lệnh ghi (1)  — packages.js:196 — đổi method, hoặc ghi `// GET-ghi: <lý do>` ngay trên lệnh
  ✓ bài chạy thật cong_cu/thu_KHOTOPPINGHIEN1.js xanh (0.1 s)
  ✓ bài chạy thật cong_cu/thu_THONGTINMON1.js xanh (2.4 s)
  ✓ bài chạy thật cong_cu/thu_NHANRO1.js xanh (0.5 s)
  ĐẾM (không đoán):  PASS 206  ·  FAIL 0  ·  CẢNH BÁO 1
```
Cảnh báo `packages.js:196` có sẵn từ trước, nằm trong `server/` (Cấm) — đã ghi ở Phát hiện.

`node tu_chay/cong.js chay . 37a7d676 HEAD viec/NHAN-RO-1` (đứng ở HEAD a97118c1, cây sạch):
```
· CẢNH BÁO A16: `cong_cu/thu_THONGTINMON1.js` chạy trên gốc in 83 ca ≠ 87 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
✓ CỔNG CHẠY ĐẠT
```

## Nghiệm thu — đếm đủ 5 mục
- A1 — CÓ: khối trang món "Mô tả hiển thị trên web" + dòng nhỏ + gợi ý từng ô → `thu_NHANRO1.js` N1a, N1b, N2a–c, N3 × 7, N4, N6 (ThongTinKhach ×2, NhomGiaBan); `thu_THONGTINMON1.js` D4b, D6b. Đỏ trên gốc 7 · 25 và 81 · 2, xanh ở HEAD 32 · 0 và 87 · 0 (`bang_chung_do.txt`).
- A2 — CÓ: các màn ngoài bản mẫu thêm chữ nói mục đích (bảng A3 đầu file): N9a, N9b (dựng thật), N6 (ToppingMon, SanPham ×2, NhuCau, ChuongTrinh, Settings), N8 × 5 (một màn một cách gọi). 390 px: `xem390/tieu_de.js` đo lại ở 9ee74dbd — rộng 390, không tràn. Không đổi hành vi: diff `client/src` 10 file, 30 dòng thêm · 16 bớt, chỉ chữ (soát lần 4 mục K5).
- A3 — CÓ: bảng trước / sau đầu file; bài cũ khoá chữ cũ `thu_THONGTINMON1.js` sửa 3 dòng; `SỐ CA cong_cu/thu_NHANRO1.js: 32`, `SỐ CA cong_cu/thu_THONGTINMON1.js: 87`.
- A4 — CÓ: `cong_cu/thu_NHANRO1.js` đỏ trên gốc (7 · 25); `npm test -- --day-du` xanh (trên); `/ra-soat` 4 lần, lần cuối chỉ lỗi nhẹ → vòng sửa 4, `SOÁT LẦN CUỐI: chat soát thay`; cổng (trên); dist build ở 1742f7a7 sau commit src cuối cc77bd43; đột biến 46/46 BẮT. Màn đã chốt không đụng: N7a (danh sách trắng), N7b — chỉ canh trên máy việc (xem CHƯA KIỂM).
- A5 — CÓ: `viec/NHAN-RO-1/TRA_LOI_APPKH.md` (tên khối mới, không đổi trường / cửa `/api/kh`, PHIEN_BAN 42 giữ nguyên).

## Báo cáo 7 mục
VIỆC:        NHAN-RO-1 — chữ trên màn nói rõ mục đích; "Thông tin cho khách (App)" → "Mô tả hiển thị trên web"
ĐÃ SỬA:
- `client/src/pages/Kho/ThongTinKhach.jsx:11,27,32` — tiêu đề "Mô tả hiển thị trên web" + dòng nhỏ khách xem ở đâu (cả lúc gập).
- `client/src/components/ThongTinMon.jsx:70-71,111` — gợi ý từng ô; nhu cầu ẩn ghi "(đang ẩn trên web)". NutThongTin (màn Bán hàng) không đổi.
- `client/src/pages/CaiDat/NhomGiaBan.jsx:87` — dòng chỉ đường theo tên mới.
- `client/src/pages/Kho/KhoiCachPha.jsx:14` "Cách pha — chỉ nhân viên thấy"; `Kho/ToppingMon.jsx:68` "Ghi chú nhanh — nút chọn khi gọi món (quầy và App)"; `Kho/SanPham.jsx:76,122` "Ảnh hiện ở quầy và trên App".
- `client/src/pages/CaiDat/ToppingToiDa.jsx:33` "Topping — số phần tối đa mỗi loại / ly"; `CaiDat/NhuCau.jsx:158` "Gắn nhu cầu cho món — hiển thị trên App + thẻ ⓘ ở quầy"; `CaiDat/ChuongTrinh.jsx:94` "Chương trình đặc biệt — hiển thị trên App".
- `client/src/pages/Settings.jsx:1207` — câu thẻ Điểm thưởng nói mục đích.
- `client/dist/` build lại; `cong_cu/thu_NHANRO1.js` (mới, 32 ca) đăng ký trong `kiem_tra_truoc_khi_giao.js`; `cong_cu/thu_THONGTINMON1.js` 3 dòng khoá chữ cũ.
BÀI THỬ:     `thu_NHANRO1.js` chạy trên gốc (`dot_bien.py --cay-goc 7a14f9c2^`) → ĐỎ 7 đạt · 25 hỏng ở N1–N6, N9; `thu_THONGTINMON1.js` gốc → 81 · 2 ĐỎ ở D4b, D6b. Sau vá → XANH 32 · 0 và 87 · 0. Đột biến 46/46 BẮT, đối chứng xanh. Số ca như nhau có / không Chromium (bài không dùng trình duyệt).
ĐÃ RÀ K4:    grep "Thông tin cho khách" / "(ẩn ở App)" trong `client/src` → 0 chỗ ngoài chú thích (N5a, N5b khoá); toàn kho còn `HOP_DONG_API_KH.md:123,510`, `server/routes/products.js:455`, `server/utils/thongTinMon.js:4`, `thu_KHOTOPPINGHIEN1.js:264` — ngoài Phạm vi / Cấm, ghi ở Phát hiện. Bài cũ khoá chữ cũ: chỉ `thu_THONGTINMON1.js` (đã sửa).
CHƯA KIỂM:
- N7 (không đụng màn đã chốt) chỉ canh trên máy việc, nhánh `viec/NHAN-RO-1`. Ở cổng PR trên GitHub N7 BỎ QUA (`tu_chay/cong.js:23` lọc `GITHUB_*`, HEAD tách rời). Chế độ HEAD tách rời / kho nông thật không dựng được ở đây (người gác chặn clone / worktree) — chỉ thử bằng cờ `--nhanh-viec`.
- N7a không canh phần thẻ "Màn khách" trong `Settings.jsx` (file thuộc danh sách trắng): diff của việc ở file này chỉ một câu Điểm thưởng (đọc tay), không có phép máy.
- Vế `ban_mau_pos` của N7a và vế `goc.size < 100` không có đột biến; `git diff` không thấy file mới chưa add.
- N6 với `Settings.jsx` và `SanPham.jsx` là dò chuỗi: câu nằm trong biến thừa, hay dời sang thẻ / chỗ khác trong cùng file, vẫn xanh.
- N9a chỉ dựng ToppingToiDa với quyền = true; tiêu đề chỉ vẽ khi có quyền thì không bắt.
- 390 px chỉ đo bằng Chromium (React thật cho ThongTinKhach, HTML tĩnh + CSS thật cho các tiêu đề) — chưa thử trên điện thoại thật.
- App KH có thật vẽ / lọc các trường như dòng gợi ý nói không — không kiểm được từ kho POS.
- Lý do để nguyên từng thẻ Cài đặt (danh sách ở mục Vòng sửa 3) không được ghi.
- Cổng có thể in CẢNH BÁO A16 cho `thu_THONGTINMON1.js` (gốc dừng sau D4b nên 83 ca, head 87) — cảnh báo, không đỏ.
GIT:
    a97118c1 NHAN-RO-1: vong sua 4 - ho so: soat lan 4 nguyen van, bang vong sua 4, 390 px do lai, bo cau GITHUB_HEAD_REF; SOAT LAN CUOI: chat soat thay
    9ee74dbd NHAN-RO-1: vong sua 4 - N7b cat tu import, bo ve GITHUB_HEAD_REF (cong loc GITHUB_*), co argv --nhanh-viec; 46 dot bien
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 4 · BỎ 1 — chi tiết ở ## Bài học dưới.

## Bài học
Sự cố gom từ việc này: 4 lần soát (3 vòng sửa + vòng 4 chat soát thay); người gác chặn `until` / `pgrep` / `ps e` / `git worktree` / `git checkout <sha> -- file` / script nhắc hook (đã đổi cách, không lách); `--day-du` lần 1 có D5 `thu_DONHOP1` hỏng thất thường khi máy bận.
- KHOÁ 1 (đã làm, trong Phạm vi): phép "không đụng màn đã chốt" dùng DANH SÁCH TRẮNG file được đổi (N7a), không danh sách đen kê tay — ba lần soát đều tìm thêm thành phần bị sót.
- KHOÁ 2 (đã làm): phép "đoạn code y hệt gốc" cắt theo những gì thành phần DÙNG (từ import đầu tới hết thành phần), kèm đột biến hàm phụ ngoài đoạn cũ (VS-NUT-DUNG).
- KHOÁ 3 (đề xuất, ngoài Phạm vi — `tu_chay/cong.js`, bộ khung đóng băng): cổng có phép "không đụng màn đã chốt" chạy được ở HEAD tách rời (vd `git for-each-ref --points-at HEAD refs/remotes/origin/viec/<MÃ>`, hoặc so với mốc cổng đã có sẵn) — ca đỏ: PR đổi một file `ban_mau_pos/` hay NutThongTin.
- NGUYÊN TẮC 1 (K1, đề xuất thêm `KHUON_LOI.md`): trước khi dựa vào biến môi trường của CI, đọc cổng chạy code PR bằng môi trường nào — `tu_chay/cong.js:23` lọc `GITHUB_*` (vòng sửa 3 thêm vế `GITHUB_HEAD_REF` là code chết; giả lập cổng phải chép đúng cách cổng dựng môi trường).
- NGUYÊN TẮC 2 (K3): bài thử chữ trên màn thì DỰNG thành phần (`chayMan`) cho mọi file dựng được; dò mẫu nhánh chết là đụng đâu vá đó (`return null`, ba ngôi, `!1` đều lọt).
- NGUYÊN TẮC 3 (K1): tiêu đề "mục đích" phải trích đúng luật của nó (`server/utils/topping.js:69` "mỗi topping" → "mỗi loại / ly"); câu "đã đo" ghi đo ở commit nào, đổi chữ sau đó thì đo lại.
- NGUYÊN TẮC 4 (K4): "một màn một cách gọi" kiểm theo màn chủ quán nhìn thấy, không theo file; danh sách trắng chỉ an toàn khi file trong danh sách không chứa phần của màn đã chốt (ThongTinMon.jsx có NutThongTin, Settings.jsx có thẻ Màn khách).
- BỎ 1: D5 `thu_DONHOP1` hỏng một lần khi máy chạy song song việc khác; các lần chạy riêng sau đều xanh.
Dọn: chưa thấy lời dặn nào trong `KHUON_LOI.md` / `CLAUDE.md` mà việc này có phép máy làm thay.

HEAD ĐÃ KIỂM: a97118c1

## Chat POS bàn 48 — ghép main + gộp
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: bcaee165
