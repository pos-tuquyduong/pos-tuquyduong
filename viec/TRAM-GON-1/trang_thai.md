# TRAM-GON-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- nhánh: viec/TRAM-GON-1 · cây sạch · fetch origin viec/TRAM-GON-1 xong
- HEAD 54fc385 · FETCH_HEAD 54fc385 (bằng nhau — không kéo)
```
54fc385 PHIEU: TRAM-GON-1 — Trạm in: Đã xong gần đây gọn theo đơn + nút Học lại khổ tem
f17fa62 Merge pull request #194 from pos-tuquyduong/viec/WALLET-2
5b43c06 WALLET-2: chat ban 48 — HEAD DA KIEM a92bcc6c
```

## Tiến độ
- bước 2 đọc · bước 3 kế hoạch (ke_hoach.md) + agent phụ soát kế hoạch (4 câu) — nhận: KHÔNG thêm `hoc_kho` vào `LOAI` (themDonApp sẽ tạo lệnh
  học khổ cho mọi đơn App, quayGuiIn nhận qua POST /lenh); lời "đang chờ học khổ" cả ở In lại; thêm ca A4 khối "Đơn đang chờ in"; ô bấm 44 px; ghi bài
  vào kiem_tra_truoc_khi_giao.js. Không nhận: bỏ bước 075 (giữ khả năng trạm trong biến bộ nhớ) — Render ngủ / thức là mất, nút mờ oan sau mỗi lần
  máy chủ dậy; cột 075 là một dòng `themCot`, cùng khuôn 072.
- bước 4 bài thử đỏ trên gốc (bang_chung_do.txt) · bước 5 sửa · bước 6 kiểm
- bước 6: `npm test` lần 1 đỏ 4 mục — 3 bài (thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1) đọc lịch sử git mà kho NÔNG (`fatal: bad revision 'cbbb809..HEAD'`)
  → `git fetch -q --unshallow origin viec/TRAM-GON-1` (chỉ tải lịch sử, không đổi file). Mục thứ 4 là thật: thu_TRAMMAC1 C4 khoá màn Trạm in 11 `<button`,
  nút "Học lại khổ tem" (phiếu B1) làm thành 12 → sửa C4 thành 12 (bài sửa thường, LUAT §6.8/6.9: bản gốc bài chạy trên code mới ĐỎ; bản mới ĐỎ trên cây
  gốc, `SỐ CA` trong bang_chung_do.txt). Hai nút gom của DaXong nằm file riêng nên không vào số đếm này.
- Stop hook môi trường đòi commit + push lúc đang chờ `npm test` — không làm gì khác ngoài quy trình (commit từng file ở bước 7).

## Số đã chốt
- `SO_DON_XONG = 30` (server/utils/hangDoiIn.js) — máy chủ trả MỌI lệnh đã xong của 30 đơn gần nhất (mỗi lệnh thử / học khổ tính một "đơn").
  `CUA_SO_XONG = 200` — chọn 30 đơn trong 200 lệnh đã xong mới nhất (giới hạn số dòng Turso đọc mỗi nhịp 5 s; đơn đã chọn lấy đủ lệnh qua chỉ mục
  order_id). Kế hoạch truy vấn đã đo (EXPLAIN QUERY PLAN): vế chọn quét ngược theo id rồi dừng ở 200; vế lấy lệnh `SEARCH … idx_lenh_in_don` +
  `INTEGER PRIMARY KEY` — không quét cả bảng.
- `SO_DON_HIEN = 5` (client/src/utils/tramIn.js) — số đơn hiện mặc định.

## Lệnh TSPL học khổ — nguồn
- Chuỗi gửi máy tem: `SIZE <rộng> mm,<cao> mm` · `GAP <khe> mm,0 mm` · `GAPDETECT` (khổ lấy từ Cài đặt hoá đơn qua `docBoIn` của quầy).
- Nguồn: TSC "TSPL/TSPL2 Programming Manual" (fs.tscprinters.com, mục GAPDETECT): `GAPDETECT [x, y]` — x = chiều dài giấy (chấm), y = chiều dài khe
  (chấm); BỎ x, y thì máy tự đo chiều dài tem và khe. Tài liệu FBPL của Brother (bản sao bộ lệnh TSPL) ghi cùng cú pháp và cảnh báo: số x, y lệch khổ
  thật thì GAPDETECT chạy sai → chọn dạng KHÔNG tham số (máy tự đo, đúng cả khi khổ cài sai). Xprinter Q361U nói bộ lệnh TSPL (tram_in/may_in.js
  đã in tem bằng SIZE / GAP / BITMAP / PRINT). Không tìm được tài liệu lập trình riêng của Xprinter — CHƯA thử trên máy thật.

## Chỗ vá → đột biến (viec/TRAM-GON-1/dot_bien.py)
| Chỗ vá | Đột biến |
|---|---|
| tramIn.js gomDonXong — khoá đơn order_id | VS-1-gom-theo-ma-don |
| tramIn.js — lệnh thử gom theo lượt | VS-2-thu-khong-gom-theo-luot |
| tramIn.js SO_DON_HIEN | BV-3-bo-gioi-han-5 |
| tramIn.js DA_IN (in_tay là đã in) | VS-4-in-tay-thanh-vang |
| tramIn.js giờ / người lệnh mới nhất | VS-5-gio-cua-lenh-cu-nhat |
| tramIn.js tóm tắt "in lại" | BV-6-tom-tat-bo-in-lai |
| DaXong.jsx mặc định thu | BV-7-dong-gop-luon-mo |
| DaXong.jsx nút Xem tất cả chỉ khi > 5 | VS-8-nut-xem-tat-ca-luon-hien |
| hangDoiIn.js danhSach theo đơn | BV-9-danh-sach-theo-lenh, VS-10-lenh-thu-chung-mot-khoa, VS-11-cua-so-qua-hep |
| hangDoiIn.js tramNhan lọc theo ho_tro của lượt hỏi | VS-12-giao-cho-tram-khong-ho-tro |
| hangDoiIn.js tramNhan lưu ho_tro đã lọc | VS-13-luu-ho-tro-khong-loc |
| hangDoiIn.js quayGuiThu kiểm hỗ trợ | BV-14-nut-khong-kiem-ho-tro |
| hangDoiIn.js inLaiLenh kiểm hỗ trợ (đường song song) | BV-15-in-lai-khong-kiem-ho-tro |
| hangDoiIn.js themThu giới hạn một lệnh chờ (dùng lại) | BV-16-bo-gioi-han-cho |
| hangDoiIn.js mayCuaTo học khổ → tem | VS-17-hoc-kho-ra-may-bill |
| hangDoiIn.js lời "đang chờ học khổ" | VS-18-loi-dang-cho-cua-in-thu |
| hangDoiIn.js duLieuHocKho khổ theo Cài đặt | VS-19-kho-khong-theo-cai-dat |
| hangDoiIn.js tomTat hoc_kho | BV-20-tom-tat-khong-bao-hoc-kho |
| routes/in.js chuyển ho_tro | BV-21-route-khong-chuyen-ho-tro |
| may_in.js tsplHocKho | VS-22-tspl-thieu-gapdetect, VS-23-tspl-them-print |
| tram_in.js báo ho_tro | BV-24-tram-khong-bao-ho-tro |
| tram_in.js nhánh học khổ không vẽ | BV-25-tram-ve-lenh-hoc-kho |
| index.jsx dùng DaXong | BV-26-man-van-mot-lenh-mot-hang |
| index.jsx nút mờ khi trạm cũ | VS-27-nut-hoc-kho-luon-sang |

## Phát hiện
- Khổ tem cài khe 0 mm (giấy liền, Cài đặt cho phép 0–10): bấm "Học lại khổ tem" vẫn gửi GAPDETECT — với giấy liền máy có thể kéo một đoạn giấy dài
  rồi báo lỗi. Không chặn (phiếu không nói; quán đang dùng cuộn decal khe 2 mm) — chủ quán quyết nếu cần.
- Lệnh học khổ đi vòng hàng đợi "thử" nên dòng gộp ghi "In thử", tóm tắt ghi "Học khổ tem"; hàng chi tiết cột 1 cũng "In thử" (thu_INTHU1 C3 khoá chữ này).

## Hướng dẫn chủ quán — cài lại trạm in (để dùng nút "Học lại khổ tem")
Việc này là gì: chương trình trạm in trên máy tính Windows ở quầy được tải về MỘT lần lúc cài. Nút mới cần bản trạm mới, nên phải cài lại một lần.
Khoá trạm đã lưu trên máy đó vẫn dùng tiếp — không phải dán lại khoá.
1. Đợi quầy vắng (không có đơn đang in). Trên máy tính ở quầy, nhìn góc phải dưới màn hình (cạnh đồng hồ) thấy biểu tượng trạm in.
2. Bấm chuột PHẢI vào biểu tượng đó → chọn "Tat tram in". (Bước này quan trọng: không tắt thì sau khi cài sẽ có hai trạm cùng chạy.)
3. Trên máy đó, mở POS bằng tài khoản chủ quán → vào màn Trạm in → kéo xuống khung "Cài đặt trạm in (chủ quán)" → bấm "Tải bộ cài trạm in (Windows)".
4. Mở thư mục Tải về (Downloads), bấm đúp tệp `cai_tram_in.cmd`. Cửa sổ đen hiện "Dang cai tram in…", chờ tới dòng "Xong." (khoảng 1 phút) rồi đóng.
5. Biểu tượng trạm in hiện lại ở góc phải dưới, màu xanh.
6. Quay lại màn Trạm in (bấm tải lại trang). Trong khung "In thử", nút "Học lại khổ tem" không còn mờ, dòng chữ vàng "Cần cài lại trạm in…" biến mất
   (chậm nhất khoảng 15 giây sau khi trạm chạy).
7. Thử: lắp cuộn tem → bấm "Học lại khổ tem" → máy tem chạy ra vài tem trắng (xé bỏ) → bấm "In thử tem" → ra đúng 1 tem, chữ không sát mép.
Nếu bước 4 báo "CAI KHONG THANH CONG": chụp màn hình gửi lại cho chat.
