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
"web" = trang món trên web / App Tứ Quý Đường (tuquyduong.com) — một cách gọi trong mọi file đã sửa (vòng sửa 1).

| Màn | Chữ cũ | Chữ mới | Lý do |
|---|---|---|---|
| Kho › Món & công thức › <món> (tiêu đề khối, cả nút gập) | Thông tin cho khách (App) | **Mô tả hiển thị trên web** | chủ quán 07.12 20:25 |
| ⟶ dòng nhỏ dưới tiêu đề (mới, cả khi khối đang gập) | — | Khách xem ở trang món trên web / App Tứ Quý Đường (tuquyduong.com). | nói rõ hiện ở đâu (A1) |
| ⟶ món chưa lưu | Lưu món trước — rồi mở lại món để nhập mô tả, giới thiệu, video cho App. | Lưu món trước — rồi mở lại món để nhập mô tả hiển thị trên web. | cùng tên mới |
| ⟶ lời báo lỗi khi mở khối | …tải thông tin cho khách… | …tải mô tả hiển thị trên web… | cùng tên mới |
| ⟶ ô Mô tả ngắn / Thành phần / Công dụng / Hợp thể chất (dòng gợi ý mới) | — | Hiện trên web + thẻ ⓘ ở quầy | thẻ ⓘ quầy vẽ đúng 5 thứ này (`ThongTinMon.jsx:47-49` NutThongTin); web: hợp đồng v4 |
| ⟶ ô Nhu cầu (dòng gợi ý mới) | — | Khách lọc món theo nhu cầu trên web + thẻ ⓘ ở quầy | câu đã có sẵn ở Cài đặt › Nhu cầu (NHU-CAU-1) |
| ⟶ ô Giới thiệu dài (dòng gợi ý mới) | — | Chỉ trên web — đoạn giới thiệu, giữ xuống dòng | hợp đồng v42; thẻ ⓘ không hiện |
| ⟶ ô Link video YouTube (dòng gợi ý mới) | — | Chỉ trên web — nút xem video | hợp đồng v42 ("nút xem video") |
| ⟶ nút nhu cầu đang ẩn | Đêm (ẩn ở App) | Đêm (đang ẩn trên web) | cùng cách gọi "web" |
| Kho › Giá bán (dòng chỉ đường) | Thông tin cho khách sửa ở Kho › … › <món>. | Mô tả hiển thị trên web sửa ở Kho › … › <món>. | tên mới |
| Kho › Món › ô ảnh (dòng nhỏ mới, món mới + món đã lưu) | — | Ảnh hiện ở quầy và trên web | nhập thứ khách thấy (ảnh) |
| ⟶ ô Nhóm | Nhóm (tab ở màn Bán hàng và App) | Nhóm (tab ở màn Bán hàng và web) | một cách gọi trong file |
| ⟶ công tắc Đang bán / dòng nhắc khi tắt | Tắt = ẩn khỏi quầy và App · Lưu thì món ẩn khỏi quầy và App | …quầy và web | một cách gọi trong file |
| Kho › Món › Cách pha | Cách pha | Cách pha — chỉ nhân viên thấy | không ra `/api/kh/menu` |
| Kho › Món › Ghi chú nhanh | Ghi chú nhanh | Ghi chú nhanh — nút chọn khi gọi món (quầy và web) | `/menu` có `ghi_chu_nhanh` (v20) + khung chọn món quầy |
| ⟶ Bán riêng trong nhóm Topping (chú thích + dòng nhắc giá) | (quầy và App) · tab Topping quầy và App | (quầy và web) · tab Topping quầy và web | một cách gọi trong file |
| Kho › Thiết lập › thẻ Topping (ToppingToiDa) | Topping · Áp cho cả quầy lẫn App khách. | Topping — số phần tối đa mỗi ly · Áp cho cả quầy lẫn web khách. | tiêu đề một chữ không nói làm gì |
| Cài đặt › App khách hàng › Nhu cầu | Nhu cầu món — App khách lọc món theo các nhu cầu này | Nhu cầu món — khách lọc món theo nhu cầu trên web | gọi "web" như chủ quán |
| ⟶ bảng tick | Gắn nhu cầu cho món | Gắn nhu cầu cho món — hiển thị trên web + thẻ ⓘ ở quầy | cùng câu với ô Nhu cầu ở Kho (soát lần 1) |
| ⟶ dòng nhắc Ẩn / ảnh riêng | Muốn App tạm không hiện… · (App hiện ảnh này) | Muốn web tạm không hiện… · (web hiện ảnh này) | một cách gọi trong file |
| Cài đặt › Chương trình | Chương trình | Chương trình đặc biệt — hiển thị trên web | App hiện "áp dụng tại quán" |
| ⟶ mô tả, điều kiện, ô Mô tả ngắn, ngày sinh | cho App hiện · chỉ hiện trên App · cả khi mua App · (hiện trên App) · tự nhập trên App | …web | một cách gọi trong file |
| Cài đặt › Điểm & quà › Điểm thưởng (câu mô tả) | Các con số dưới đây lưu trong cài đặt, không nằm trong code. | Cách khách được cộng điểm khi mua. Khách đổi điểm lấy quà ở quầy hoặc trên web — danh sách quà ở thẻ Kho quà. | câu cũ là chữ kỹ thuật; chỉ nói mục đích, không nêu luật điểm (soát lần 1); "đổi ở quầy hoặc trên web" theo chính file `Settings.jsx` thẻ Kho quà ("trên App hoặc ở quầy") |

Câu "Chỉnh xong bấm Lưu là áp dụng ngay." giữ nguyên. Xem 390 px: dựng khối thật (React + index.css) bằng Chromium ở 390 px — bề ngang trang 390,
không phần tử nào tràn; `.card-title` không đặt `nowrap` nên tiêu đề dài tự xuống dòng (script nháp, không vào kho).
Không đổi hành vi: diff chỉ đổi chữ trong JSX + thêm phần tử chữ (`git diff 7a14f9c2^ HEAD -- client/src`), không đổi điều kiện, state, lời gọi API.

## Đề xuất cho màn đã chốt (KHÔNG sửa — chat hỏi chủ quán)
1. In bill & tem (`InvoiceSettings.jsx`): tiêu đề khối tiếng Anh "HEADER", "FOOTER" → "Đầu bill — in trên bill", "Cuối bill — in trên bill";
   "ĐƠN HÀNG / KHÁCH HÀNG / BẢNG SẢN PHẨM / THANH TOÁN / CHỮ KÝ" thêm "— in trên bill".
2. Trạm in: tiêu đề "Trạm in" → "Trạm in — máy nối máy in của quán".
3. Bán hàng — thẻ ⓘ món (NutThongTin, cùng file `ThongTinMon.jsx` nhưng vẽ ở màn Bán hàng): giữ nguyên; nếu muốn, thêm dòng cuối "Khách xem đầy đủ trên web".

## Phát hiện (ngoài Phạm vi — không sửa)
- `client/src/utils/thongTinMon.js:4` chú thích còn gọi khối là "Thông tin cho khách (App)" (`client/src/utils/` ngoài Phạm vi).
- `HOP_DONG_API_KH.md` Ghi chú v4 và v42 còn ghi chỗ nhập là "Thông tin cho khách (App)" — Cấm sửa trong phiếu; chat sửa ở lần ghi hợp đồng kế tiếp (thư A5 đã báo App KH).
- Nút trang Quản lý "Chương trình", "Quảng cáo trên App" (`QuanLy/menu.js`) chưa đổi — hai bài cũ khoá tên (`thu_CT1a.js:449`, `thu_GIAODIEN2.js:40`); đổi thì làm việc sau.
- `Settings.jsx` còn 17 chỗ chữ "App" ở các thẻ khác (App khách hàng, Kho quà…) — chỉ sửa câu Điểm thưởng; đổi cả file "App → web" là việc riêng, cần chủ quán chốt tên tab "App khách hàng".
- Ô Nhu cầu khi KHÔNG tải được danh sách (dòng báo lỗi trong form) không có dòng gợi ý — trạng thái lỗi, để nguyên.
- (Đã xử lý ở vòng sửa 1: NhuCau / ToppingMon / ChuongTrinh / ToppingToiDa / SanPham — không còn chữ "App" trên màn, khoá bằng N8.)

## Bài thử · đột biến
- `cong_cu/thu_NHANRO1.js` (mới, **33 ca**, không dùng trình duyệt — số ca như nhau có / không Chromium). Gốc 37a7d676 (cây archive): 0 đạt · 33 hỏng.
  HEAD: 33 đạt · 0 hỏng. Đăng ký ở `kiem_tra_truoc_khi_giao.js` sau dòng THONGTINMON1.
  N6 dò chuỗi SAU khi bỏ chú thích; N7a so NỘI DUNG file màn chốt với cha của commit `PHIEU: NHAN-RO-1` (không lọc theo tiêu đề commit);
  N7b khoá đoạn thẻ ⓘ NutThongTin trong file dùng chung; N8 × 5 không còn chữ "App" trên màn ở 5 file A2.
- `cong_cu/thu_THONGTINMON1.js` sửa ĐÚNG 3 dòng khoá chữ cũ (bộ chọn tiêu đề, tên ca D4b, D6b) — hành vi chủ quán đã duyệt đổi → bài sửa thường (LUAT §6 mục 8):
  gốc 81 đạt · 2 hỏng (D4b, D6b), HEAD 87 đạt · 0 hỏng. Người gác chỉ cho chạy bài này qua `npm test` / `dot_bien.py --cay-goc HEAD --bai`.
- `cong_cu/thu_KHOTOPPINGHIEN1.js` (vòng sửa 1) sửa ĐÚNG 3 dòng khoá chữ "quầy và App" + tên ca T5b: gốc 39 đạt · 8 hỏng, HEAD 47 đạt · 0 hỏng.
- `viec/NHAN-RO-1/dot_bien.py`: ĐỐI CHỨNG xanh · 33 đạt · 0 hỏng; **35/35 BẮT**. Bằng chứng: `bang_chung_do.txt`.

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
| Ô ảnh (món mới / món đã lưu) | BV-ANH-MON-MOI, BV-ANH-MON-SUA, VS-ANH-CHU-THICH |
| Topping tối đa | BV-TOPPING-TOI-DA |
| Nhu cầu (2 tiêu đề) | BV-NHU-CAU-TIEU-DE, BV-GAN-NHU-CAU, VS-GAN-NHU-CAU-THIEU-QUAY |
| Chương trình | BV-CHUONG-TRINH |
| Điểm thưởng | BV-DIEM-THUONG, VS-DIEM-CAU-CU-SAI-CHO, VS-DIEM-CHU-THICH |
| Một cách gọi "web" trong file đã sửa (N8) | BV-WEB-TOPPING-BAN-RIENG, BV-WEB-SANPHAM-DANG-BAN, BV-WEB-TOPPING-TOI-DA, BV-WEB-NHU-CAU-AN, BV-WEB-CHUONG-TRINH-MO-TA |
| Không đụng màn đã chốt (N7a, N7b) | VS-SUA-MAN-CHOT, VS-NUT-THONG-TIN-DOI-CHU |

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
