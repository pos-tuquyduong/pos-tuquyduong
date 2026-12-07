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
| Màn | Chữ cũ | Chữ mới | Lý do |
|---|---|---|---|
| Kho › Món & công thức › <món> (tiêu đề khối, cả nút gập) | Thông tin cho khách (App) | **Mô tả hiển thị trên web** | chủ quán 07.12 20:25 |
| ⟶ dòng nhỏ dưới tiêu đề (mới) | — | Khách xem ở trang món trên web / App Tứ Quý Đường (tuquyduong.com). | nói rõ hiện ở đâu (A1) |
| ⟶ món chưa lưu | Lưu món trước — rồi mở lại món để nhập mô tả, giới thiệu, video cho App. | Lưu món trước — rồi mở lại món để nhập mô tả hiển thị trên web. | cùng tên mới |
| ⟶ lời báo lỗi khi mở khối | …tải thông tin cho khách… | …tải mô tả hiển thị trên web… | cùng tên mới |
| ⟶ ô Mô tả ngắn / Thành phần / Công dụng / Hợp thể chất (dòng gợi ý mới) | — | Hiện trên web + thẻ ⓘ ở quầy | thẻ ⓘ quầy vẽ đúng 5 thứ này (`ThongTinMon.jsx` NutThongTin); web: hợp đồng v4 |
| ⟶ ô Nhu cầu (dòng gợi ý mới) | — | Khách lọc món theo nhu cầu trên web + thẻ ⓘ ở quầy | câu đã có sẵn ở Cài đặt › Nhu cầu (NHU-CAU-1) |
| ⟶ ô Giới thiệu dài (dòng gợi ý mới) | — | Chỉ trên web — đoạn giới thiệu, giữ xuống dòng | hợp đồng v42; thẻ ⓘ không hiện |
| ⟶ ô Link video YouTube (dòng gợi ý mới) | — | Chỉ trên web — nút xem video | hợp đồng v42 ("nút xem video") |
| ⟶ nút nhu cầu đang ẩn | Đêm (ẩn ở App) | Đêm (đang ẩn trên web) | cùng cách gọi "web" |
| Kho › Giá bán (dòng chỉ đường) | Thông tin cho khách sửa ở Kho › … › <món>. | Mô tả hiển thị trên web sửa ở Kho › … › <món>. | tên mới |
| Kho › Món › ô ảnh (dòng nhỏ mới, món mới + món đã lưu) | — | Ảnh hiện ở quầy và trên web | nhập thứ khách thấy (ảnh) |
| Kho › Món › Cách pha | Cách pha | Cách pha — chỉ nhân viên thấy | không ra `/api/kh/menu` |
| Kho › Món › Ghi chú nhanh | Ghi chú nhanh | Ghi chú nhanh — nút chọn khi gọi món (quầy và web) | `/menu` có `ghi_chu_nhanh` (v20) + khung chọn món quầy |
| Kho › Thiết lập › thẻ Topping (ToppingToiDa) | Topping | Topping — số phần tối đa mỗi ly | tiêu đề một chữ không nói làm gì |
| Cài đặt › App khách hàng › Nhu cầu | Nhu cầu món — App khách lọc món theo các nhu cầu này | Nhu cầu món — khách lọc món theo nhu cầu trên web | gọi "web" như chủ quán |
| ⟶ bảng tick | Gắn nhu cầu cho món | Gắn nhu cầu cho món — hiển thị trên web | nói rõ hiện ở đâu |
| Cài đặt › Chương trình | Chương trình | Chương trình đặc biệt — hiển thị trên web | App hiện "áp dụng tại quán" |
| Cài đặt › Điểm & quà › Điểm thưởng (câu mô tả) | Các con số dưới đây lưu trong cài đặt, không nằm trong code. | Khách có số điện thoại được cộng điểm khi mua, dùng điểm đổi quà ở thẻ Kho quà. | câu cũ là chữ kỹ thuật, không nói mục đích |

Câu "Chỉnh xong bấm Lưu là áp dụng ngay." giữ nguyên. Xem 390 px: dựng khối thật (React + index.css) bằng Chromium ở 390 px — bề ngang trang 390,
không phần tử nào tràn (script nháp, không vào kho).

## Đề xuất cho màn đã chốt (KHÔNG sửa — chat hỏi chủ quán)
1. In bill & tem (`InvoiceSettings.jsx`): tiêu đề khối tiếng Anh "HEADER", "FOOTER" → "Đầu bill — in trên bill", "Cuối bill — in trên bill";
   "ĐƠN HÀNG / KHÁCH HÀNG / BẢNG SẢN PHẨM / THANH TOÁN / CHỮ KÝ" thêm "— in trên bill".
2. Trạm in: tiêu đề "Trạm in" → "Trạm in — máy nối máy in của quán".
3. Bán hàng — thẻ ⓘ món (NutThongTin, cùng file `ThongTinMon.jsx` nhưng vẽ ở màn Bán hàng): giữ nguyên; nếu muốn, thêm dòng cuối "Khách xem đầy đủ trên web".

## Phát hiện (ngoài Phạm vi — không sửa)
- `client/src/utils/thongTinMon.js:4` chú thích còn gọi khối là "Thông tin cho khách (App)" (`client/src/utils/` ngoài Phạm vi).
- `HOP_DONG_API_KH.md` Ghi chú v4 và v42 còn ghi chỗ nhập là "Thông tin cho khách (App)" — Cấm sửa trong phiếu; chat sửa ở lần ghi hợp đồng kế tiếp (thư A5 đã báo App KH).
- Nút trang Quản lý "Chương trình", "Quảng cáo trên App" (`QuanLy/menu.js`) chưa đổi — hai bài cũ khoá tên (`thu_CT1a.js:449`, `thu_GIAODIEN2.js:40`); đổi thì làm việc sau.
- `CaiDat/NhuCau.jsx` còn vài câu gọi "App" ("Muốn App tạm không hiện…", "(App hiện ảnh này)") — nghĩa vẫn đúng, để nguyên.
- Ô Nhu cầu khi KHÔNG tải được danh sách (dòng báo lỗi trong form) không có dòng gợi ý — trạng thái lỗi, để nguyên.

## Bài thử · đột biến
- `cong_cu/thu_NHANRO1.js` (mới, 27 ca, không dùng trình duyệt — số ca như nhau có / không Chromium). Gốc 37a7d676: 0 đạt · 27 hỏng (cây archive) /
  1 đạt · 26 hỏng (kho thật, chỉ N7 xanh). HEAD: 27 đạt · 0 hỏng. Đăng ký ở `kiem_tra_truoc_khi_giao.js` sau dòng THONGTINMON1.
- `cong_cu/thu_THONGTINMON1.js` sửa ĐÚNG 3 dòng khoá chữ cũ (bộ chọn tiêu đề, tên ca D4b, D6b) — hành vi chủ quán đã duyệt đổi → bài sửa thường (LUAT §6 mục 8):
  gốc 81 đạt · 2 hỏng (D4b, D6b), HEAD 87 đạt · 0 hỏng. Sửa bằng script Python trong nháp; người gác chỉ cho chạy bài này qua `npm test` / cây archive.
- `viec/NHAN-RO-1/dot_bien.py`: ĐỐI CHỨNG xanh · 27 đạt · 0 hỏng; **24/24 BẮT**.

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
| Ô ảnh (món mới / món đã lưu) | BV-ANH-MON-MOI, BV-ANH-MON-SUA |
| Topping tối đa | BV-TOPPING-TOI-DA |
| Nhu cầu (2 tiêu đề) | BV-NHU-CAU-TIEU-DE, BV-GAN-NHU-CAU |
| Chương trình | BV-CHUONG-TRINH |
| Điểm thưởng | BV-DIEM-THUONG |

## Soát kế hoạch (agent chỉ đọc)
Không ra ngoài Phạm vi, không đụng màn đã chốt (NutThongTin giữ nguyên chữ). Nêu: A5 chưa có thư (nay đã viết), bảng A3 chưa ghi (nay đã ghi);
"lọc món theo nhu cầu" và "hiện trên web" của thể chất / thành phần / công dụng chỉ dựa hợp đồng + câu sẵn có → ghi CHƯA KIỂM, thư A5 nhờ App KH báo lại nếu sai.
