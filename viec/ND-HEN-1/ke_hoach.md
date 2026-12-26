# ND-HEN-1 — kế hoạch

## Điều đọc được trong code, quyết định cách làm
- `server/nang_cap/027_noi_dung.js`: `nd_nhat_ky.viec` có `CHECK (viec IN (…))` dựng từ hằng `VIEC` của `server/nd/tinh.js` LÚC tạo bảng → máy thật đang khoá đúng 6 tên. Ghi `viec = 'hen'` vào đó = kho từ chối.
  Thêm tên vào `VIEC` thì kho MỚI (bài thử) nhận mà máy THẬT từ chối — bài thử xanh oan (K3).
- SQLite không đổi được CHECK nếu không dựng lại bảng; bộ nâng cấp cấm DROP / RENAME / DELETE (`nang_cap/chay.js`, ca B7 `thu_KHO1.js`). Tiền lệ: bước 074 `pos_anh_the_them` — thêm bảng CÙNG cấu trúc, không CHECK.
- `server/thong_bao/gui.js` `batNhip`: khuôn nhịp (chạy ngay + mỗi 60 giây, `gio` truyền vào được, không ném).
- `capNhat` / `quayLai` / nhập toàn bộ đều qua `trongGd` (một giao dịch ghi, BEGIN IMMEDIATE); `doiBan` là chỗ duy nhất tạo bản.

## Phương án từng phần (A chọn)
| Phần | A | B | Chọn |
|---|---|---|---|
| Nhật ký 4 việc mới | bảng `nd_nhat_ky_hen` cùng cột, không CHECK, trong bước 116; `VIEC_HEN` riêng; tệp Xuất gộp cả hai vào `nhat_ky[]` (~8 dòng) | dựng lại `nd_nhat_ky` (vi phạm "chỉ THÊM", đụng bảng có dữ liệu thật) | A |
| `cap-nhat` có `luc` | rẽ nhánh trong `capNhat` SAU khi đã so `ban_goc` + đọc nháp (kiểm chung một chỗ) | hàm hẹn riêng chép lại các phép kiểm (K4) | A |
| Nhịp | tệp `server/nd/hen.js` (~45 dòng), SQL ở `duLieu.js` | nhét vào `duLieu.js` | A |
| `khoa[]` của `GET /hen` | `json_each` trong SQL, không tải `gia_tri` (20 lịch × 1 MB) | đọc từng dòng rồi parse | A |
| Lịch gặp lỗi tạm (mạng) | giữ `cho`; lịch SAU trùng khoá cũng chờ nhịp sau, lịch không trùng khoá vẫn chạy | bỏ qua thứ tự → lịch cũ đăng sau đè giá trị mới hơn | A |

Ước lượng: `server/` ~150 dòng thêm, 1 tệp mới + 1 bước nâng cấp; bài thử ~400 dòng.

## Quyết định nhỏ (luật đã cho phép tự chọn cách an toàn)
- Có trường `luc` mà sai (kể cả `null`, rỗng) → 400 `GIO_HEN_SAI`, KHÔNG lặng lẽ đăng ngay. Chỉ khi KHÔNG có trường `luc` mới là đăng ngay.
- `luc` đúng bằng bây giờ → 400 (phải SAU). Đúng 366 ngày → được. Ngày không có thật (30/02) → 400.
- Đủ 20 lịch chờ thì lịch thứ 21 → 400 `QUA_NHIEU_HEN`.
- `DELETE /hen/:id` trả `{ id }` (khuôn `DELETE /nhap/:khoa` trả `{ khoa }`). Lịch `loi` → 404 (không còn chờ).
- Tệp nhập có > 20 lịch → 400 `QUA_NHIEU_HEN`; lịch trong tệp đã qua giờ → `loi`.
- Xuất đọc `hen` TRƯỚC `ban`: lịch đăng chen giữa thì nằm ở cả hai (vô hại), không bị rơi mất.

## Ảnh hưởng (LUAT §9.1)
- ĐỔI: bảng mới `nd_hen`, `nd_nhat_ky_hen`; `POST /cap-nhat` khi có `luc`; 2 cửa mới; tệp Xuất thêm `hen[]`; kết quả nhập thêm `so_hen`; `backup.js` + `donThu.js` khai 2 bảng; `index.js` +1 dòng.
- GIỮ NGUYÊN: `cap-nhat` không `luc` (từng byte), `quay-lai`, `nhap`, `ban-dang-chay`, ảnh, đăng nhập, quyền, khoá sao lưu, CORS; nhập tệp cũ; `nd_nhat_ky` cũ; `/api/kh`, `/api/pos`.

## Luồng hợp lệ phải KHÔNG bị chặn (K5)
App cũ gọi `cap-nhat` không `luc` · hẹn khi đã có lịch khác cùng khoá · đăng ngay trong lúc có lịch chờ · quay lại bản cũ trong lúc có lịch chờ · nhập tệp cũ không `hen` · nhập khi kho chỉ còn lịch đã huỷ / đã đăng / lỗi · người hẹn là chủ quán (không có dòng quyền).

## Ca thử (`cong_cu/thu_NDHEN1.js`) ↔ Nghiệm thu
| Nghiệm thu / Việc | Ca |
|---|---|
| Bước 116, máy thật có CHECK cũ | N1–N3 |
| không `luc` giống từng byte | P1 (chuỗi trả lời viết tay chép từ gốc; ca này phải XANH cả trên gốc) |
| `luc` sai dạng / đã qua / ngay trước – đúng – sau bây giờ / 366 ngày | G1–G4 |
| ban_goc, không nháp, 1 MB, trần 20 | H1–H6 |
| hẹn → tới giờ đúng một bản mới | T1–T3 |
| hai nhịp cùng lúc (hai tiến trình / hai kết nối) chỉ một bản | D1 |
| máy tắt qua giờ hẹn, bật lại đăng bù một lần | B1 (tắt / bật máy chủ thật), nhịp B2 |
| bản đang chạy đổi sau lúc hẹn còn nguyên | T4 |
| nháp sửa tiếp còn nguyên, nháp giống hệt thì xoá | T5 |
| huỷ đúng lúc tới giờ | D2, X1–X4 |
| người hẹn bị khoá / mất quyền / quá 1 MB / lỗi mạng / một lịch lỗi không chặn lịch khác | L1–L6 |
| hai lịch cùng khoá, nhiều lịch quá giờ theo `luc` rồi `id` | T6, T7 |
| múi giờ máy chủ UTC | Z1 (máy chủ chạy TZ=UTC; lặp với TZ khác) |
| thiếu quyền 403 | Q1 |
| quay lại bản cũ không đụng lịch | T8 |
| Nhật ký, Xuất / Nhập, sao lưu, dọn thử | K1–K11 |
| `GET /hen`: thứ tự, `loi` trong 7 ngày, `khoa[]`, đúng trường | X1, X2 |
| Hợp đồng v2 | V1 |

Phép tay: không (App KH làm màn hình).

## Sau khi agent phụ soát kế hoạch (26.12)
- Lệch chữ phiếu, giữ và báo chủ quán: thêm bảng thứ hai `nd_nhat_ky_hen`; hằng `VIEC` giữ 6 tên cũ, 4 tên mới ở `VIEC_HEN` (lý do CHECK ở trên). Chỗ chặn DROP / RENAME thật là ca B7 `thu_KHO1.js` (quét cả chú thích).
- `doiBan` tự ghi nhật ký → `ghiNhatKy` chọn bảng theo tên việc, một chỗ. Nhánh hẹn không qua `doiBan` → kiểm 1 MB riêng lúc hẹn (H6), `doiBan` kiểm lại lúc đăng (L3).
- Quá 1 MB lúc đăng: `trongGd` huỷ cả việc giành → ghi `loi` ở giao dịch sau, vẫn có điều kiện `trang_thai = 'cho'`.
- Lỗi bất kỳ ném ra (mạng, kho bận, đọc quyền hỏng) → giữ `cho`, nhịp sau thử lại; trùng khoá tính BẮC CẦU (L4b có lịch thứ ba).
- Chủ quán bị khoá tài khoản: kiểm `is_active` riêng, không dựa vào `coQuyen`.
- `thu_NDAPI1.js` sửa danh sách: số dòng `index.js` 44 → 45, cửa 13 → 15, PHIEN_BAN 2, giới hạn, nhãn `nd_` 6 → 8.
- Thư App ghi: lịch đăng giữa lúc App đang mở → lần bấm Đăng kế tiếp 409 `CO_BAN_MOI_HON` (đúng luật có sẵn).
