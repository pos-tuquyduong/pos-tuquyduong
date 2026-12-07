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
| Kho › Món & công thức › bút chì nhóm Topping (ToppingToiDa, `DanhSachMon.jsx:116-118`) | Topping | Topping — số phần tối đa mỗi ly | tiêu đề một chữ không nói làm gì |
| Cài đặt › App khách hàng › Nhu cầu › bảng tick | Gắn nhu cầu cho món | Gắn nhu cầu cho món — hiển thị trên App + thẻ ⓘ ở quầy | thẻ ⓘ quầy có vẽ nhu cầu (`ThongTinMon.jsx:47`); cùng màn gọi "App" |
| Cài đặt › Chương trình | Chương trình | Chương trình đặc biệt — hiển thị trên App | App hiện "áp dụng tại quán"; cùng màn gọi "App" |
| Cài đặt › Điểm & quà › Điểm thưởng (câu mô tả) | Các con số dưới đây lưu trong cài đặt, không nằm trong code. | Cách cộng điểm và hạn điểm của khách — quà đổi điểm cài ở thẻ Kho quà. | câu cũ là chữ kỹ thuật; câu mới chỉ nói thẻ này dùng làm gì (thẻ có cộng điểm + "Hạn điểm"), không nêu luật điểm, không nêu nơi đổi quà (soát lần 1, 2) |

Câu "Chỉnh xong bấm Lưu là áp dụng ngay." giữ nguyên. Xem 390 px: dựng khối thật (React + index.css) bằng Chromium ở 390 px — bề ngang trang 390,
không phần tử nào tràn; `.card-title` không đặt `nowrap` nên tiêu đề dài tự xuống dòng (script nháp, không vào kho — xem CHƯA KIỂM).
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

## Bài thử · đột biến (sau vòng sửa 2)
- `cong_cu/thu_NHANRO1.js` (mới, **32 ca**, không dùng trình duyệt — số ca như nhau có / không Chromium). Gốc 37a7d676 (cây archive): 7 đạt · 25 hỏng.
  HEAD: 32 đạt · 0 hỏng. Đăng ký ở `kiem_tra_truoc_khi_giao.js` sau dòng THONGTINMON1.
  - N6: dò chuỗi SAU khi bỏ chú thích. Chữ nằm trong nhánh không bao giờ vẽ (`{false && …}`, `{0 && …}`, mọi ngoặc bao ngoài) không được đếm.
  - N8 × 5: màn gọi "App" thì không có chữ "web".
  - N7a: so NỘI DUNG file màn chốt + thành phần dùng chung (HopHuyDon, InPhieu, HoSoKhach, ViKhach, DoiQua) với cha commit PHIEU.
  - N7b: khoá đoạn NutThongTin.
  - Cách tìm commit: theo dòng tiêu đề, mã có ranh giới (`NHAN-RO-1b` không khớp). Không có lịch sử (cây không .git, kho nông) thì in "bỏ qua N7a, N7b" và không đỏ.
- `cong_cu/thu_THONGTINMON1.js` sửa ĐÚNG 3 dòng khoá chữ cũ (bộ chọn tiêu đề, tên ca D4b, D6b). Đây là hành vi chủ quán đã duyệt đổi → bài sửa thường (LUAT §6 mục 8).
  Gốc 81 đạt · 2 hỏng (D4b, D6b), HEAD 87 đạt · 0 hỏng. Người gác chỉ cho chạy bài này qua `npm test` / `dot_bien.py --cay-goc HEAD --bai`.
- `cong_cu/thu_KHOTOPPINGHIEN1.js`: vòng sửa 2 trả về NGUYÊN gốc (`git diff 7a14f9c2^ HEAD -- cong_cu/thu_KHOTOPPINGHIEN1.js` rỗng).
- `viec/NHAN-RO-1/dot_bien.py`: ĐỐI CHỨNG xanh · 32 đạt · 0 hỏng; **40/40 BẮT**. Bằng chứng: `bang_chung_do.txt`.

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
| Cách pha | BV-CACH-PHA |
| Ghi chú nhanh | BV-GHI-CHU-NHANH |
| Ô ảnh (món mới / món đã lưu) | BV-ANH-MON-MOI, BV-ANH-MON-SUA, VS-ANH-CHU-THICH, VS-ANH-DEAD |
| Topping tối đa | BV-TOPPING-TOI-DA, VS-TOPPING-DEAD |
| Gắn nhu cầu | BV-GAN-NHU-CAU, VS-GAN-NHU-CAU-THIEU-QUAY |
| Chương trình | BV-CHUONG-TRINH |
| Điểm thưởng | BV-DIEM-THUONG, VS-DIEM-CAU-CU-SAI-CHO, VS-DIEM-NOI-DOI-QUA, VS-DIEM-CHU-THICH, VS-DIEM-DEAD |
| Một màn một cách gọi (N8) | VS-WEB-TOPPING-BAN-RIENG, VS-WEB-SANPHAM-DANG-BAN, VS-WEB-TOPPING-TOI-DA, VS-WEB-NHU-CAU-AN, VS-WEB-CHUONG-TRINH-MO-TA |
| Không đụng màn đã chốt (N7a, N7b) | VS-SUA-MAN-CHOT, VS-SUA-IN-PHIEU, VS-SUA-HO-SO-KHACH, VS-NUT-THONG-TIN-DOI-CHU |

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
