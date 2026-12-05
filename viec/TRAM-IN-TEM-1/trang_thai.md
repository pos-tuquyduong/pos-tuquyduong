# TRAM-IN-TEM-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (lượt 2, `tiep`, 05.12.2026)
- Nhánh `viec/TRAM-IN-TEM-1`, cây sạch. Kho đã được tải đủ lịch sử (`--unshallow`) ở lượt trước vì phép kiểm G1 / B3 / A2 của bộ kiểm cần commit cũ — lỗi "đỏ" ban đầu là do kho nông, không do code.
- `HEAD` = `FETCH_HEAD` = `24fa9b16` (phiếu có thêm "Chat POS bàn 46 trả lời": thêm `InPhieu.jsx` + `InvoiceSettings.jsx` vào Phạm vi, chọn A, một chỗ sửa ở Cài đặt hoá đơn).
```
24fa9b16 PHIEU: TRAM-IN-TEM-1 — chat ban 46: them InPhieu.jsx + InvoiceSettings.jsx, chon A (invoice_tem_kho), mot cho sua o Cai dat hoa don
b7121659 TRAM-IN-TEM-1: ke hoach + cau hoi Pham vi (thieu components/InPhieu.jsx, InvoiceSettings.jsx) — dung cho chu quan duyet
d1918172 PHIEU: TRAM-IN-TEM-1 — kho tem cai duoc, mac dinh 50x30 (cuon tem chu quan mua 04.12) — chat ban 46
```
- Có commit `PHIEU: TRAM-IN-TEM-1`.

## Câu hỏi
(không còn câu hỏi mở — hai câu của lượt 1 đã được chủ quán / chat bàn 46 trả lời trong phiếu.)

## Đã làm (dạng lưu chọn)
Phiếu cho "MỘT khoá `invoice_tem_kho`, hoặc dạng máy chọn — ghi rõ trong kế hoạch". Máy chọn: **ba trường `rong · cao · khe` (mm, số nguyên) nằm trong mục `tem` của khoá `invoice_print_set` có sẵn**, không thêm khoá mới.
Lý do: nút Lưu, đọc lại, Xem trước, đường trình duyệt (`InvoicePrint.jsx:174`) và trạm (`hangDoiIn.js:118` đưa mọi khoá `invoice_%` vào `du_lieu.settings` của lệnh) đều đã đi qua khoá này → không thêm đường dẫn nào, không bước 066, máy chủ không đổi dòng nào.
Trạm không nhận số riêng: trang vẽ (Edge) đọc khổ từ `settings` của lệnh, ra ảnh `rộng × 8` × `cao × 8` chấm kèm `khe`; `may_in.js` suy `SIZE` từ chính số chấm (÷ 8) và `GAP` từ `khe` → MỘT nguồn sự thật, không có hai bản hằng số.

| Nghiệm thu | Bằng chứng |
|---|---|
| A1 ô khổ tem, mặc định 50 × 30 × 2, giới hạn rộng 20–110 / cao 15–100 / khe 0–10, số nguyên, sai → lời | `InvoiceSettings.jsx` (3 ô số thay ô "Khổ" của tem; `handleSave` gọi `kiemKhoTem` rồi mới gửi) · ca K1–K8 (từng biên ngay trên + ngay dưới) · S6, S6b, S6c. **Theo trả lời của chủ quán, ô nằm ở Cài đặt hoá đơn, KHÔNG ở màn Trạm in** (màn Trạm in chỉ có dòng chỉ xem — S7). Lời báo là lời của quầy (`baoLoi`), không phải lời máy chủ: xem Phát hiện 1. |
| A2 lưu một chỗ, trạm dùng cho `SIZE` / `GAP` và khung vẽ (mm × 8); dữ liệu cũ → 50 × 30 × 2 | C1–C16 (mặc định, dữ liệu cũ `kho:"40x30"` không số, JSON hỏng, từng biên của ba trường, chuỗi "55", số lẻ, rác, khe 0) · T1–T7 (TSPL) · `thu_tram.js` M6, E5 (50 byte × 240 hàng qua trình duyệt thật), **E13 (cài 60 × 40 × 3 → `SIZE 60 mm,40 mm`, `GAP 3 mm`, ảnh 480 × 320, mỗi ly một tem, có chữ)** |
| A3 đường trình duyệt cùng khổ, hết 40×30 / 40 mm khắp client/src | A1–A7 (`dungBoIn` mang `rong/cao`, `viec.kho = "RxC"`, `khoGiayTem`) · S1 (grep cả `client/src`), S2 (`tram_in`), S3 (`server`), S4, S4b (`@page` + lề 0) |
| A4 bài thử mới ĐỎ trên gốc; `npm test`, `--day-du`, `/ra-soat`, `cong.js chay` ĐẠT | xem mục "Bài thử" và các dòng cuối file |
| A5 thử tay chủ quán | **CHƯA KIỂM** — xem báo cáo |

## Bài thử
- Mới: `cong_cu/thu_TRAMINTEM1.js` (70 ca; đăng ký ở `kiem_tra_truoc_khi_giao.js`). Sửa: `tram_in/thu_tram.js` (M6, E5 + ca mới E13; 32 ca), `cong_cu/thu_P16.js` (C24, C25, D8), `thu_KHOIN1.js` (D1 ×2, D3), `thu_KHQUAY2.js` (C1 ×3).
- Bài cũ đổi vì **hành vi do chủ quán duyệt đổi** (khổ tem mặc định 50 × 30): bản gốc của chúng chạy trên code mới ĐỎ (P16: C24 C25 D8 · KHOIN1: D1 ×2 · KHQUAY2: C1 ×2; D3 của KHOIN1 chỉ bỏ ràng buộc `'40x30'` khỏi mẫu nên vẫn xanh trên gốc, không phải ca đỏ) → bài sửa thường, **không** ghi `## Bài thử cũ sửa` (LUAT §6 mục 8 + 9).
- Đỏ trên gốc + SỐ CA: `bang_chung_do.txt`.

### Bảng "chỗ vá → đột biến" (`python3 viec/TRAM-IN-TEM-1/dot_bien.py`: 52 đột biến · BẮT 52 · SỐNG 0 · HỎNG 0 · LẠC 0; đối chứng xanh 70 ca)
| Chỗ vá | Đột biến |
|---|---|
| `inPhieu.js` `KHO_TEM_MAC_DINH` | BV-MAC-DINH-RONG-40 · VS-MAC-DINH-KHE-3 |
| `inPhieu.js` `KHO_TEM_HAN` (mỗi biên nới và siết một nấc) | VS-RONG-DUOI-NOI-LONG · VS-RONG-DUOI-SIET · VS-RONG-TREN-NOI-LONG · VS-RONG-TREN-SIET · VS-CAO-DUOI-NOI-LONG · VS-CAO-DUOI-SIET · VS-CAO-TREN-NOI-LONG · VS-CAO-TREN-SIET · VS-KHE-DUOI-NOI-LONG · VS-KHE-DUOI-SIET · VS-KHE-TREN-NOI-LONG · VS-KHE-TREN-SIET |
| `inPhieu.js` `soKhoTem` / `docKhoTem` (đọc) | VS-NHAN-SO-LE · VS-CHUOI-SO-KHONG-NHAN · VS-KHE-0-THANH-MAC-DINH · VS-CAO-MAC-DINH-LOI · VS-KHO-RONG-CAO-NGUOC · BV-DOC-BO-KHO-TEM-DA-LUU |
| `inPhieu.js` `kiemKhoTem` (ô nhập) | BV-KIEM-LUON-QUA · VS-KIEM-BO-O-KHE · VS-KIEM-NHAN-RONG-SAI |
| `inPhieu.js` `dungTem` + `khoGiayTem` | BV-TEM-BO-RONG-CAO · BV-DUNGTEM-DOC-CFG-TEM-THANG · VS-TEM-RONG-CAO-CHEO · BV-KHO-GIAY-TEM · VS-KHO-GIAY-BO-NEO |
| `InPhieu.jsx` tờ tem + `@page` | BV-TEM-VIET-CUNG-40MM · VS-TEM-RONG-THEO-CAO · BV-PAGE-TEM-KHONG-THEO-KHO · VS-PAGE-TEM-LE-2MM |
| `VeTrang.jsx` + `ve.js` | BV-VETRANG-KHO-CUNG · VS-VETRANG-NHAN-7 · VS-VETRANG-BO-KHE · VS-VETRANG-KHE-CUNG · BV-VETRANG-PAGE-40X30 · BV-VE-BO-KHE |
| `may_in.js` lệnh TSPL | BV-TSPL-SIZE-40X30 · VS-TSPL-NHAN-7 · VS-TSPL-SIZE-RONG-CAO-NGUOC · BV-TSPL-GAP-CUNG · VS-TSPL-GAP-0-THANH-MAC-DINH · VS-TSPL-GAP-MAC-DINH-3 |
| `InvoiceSettings.jsx` | BV-CAIDAT-KHONG-KIEM · VS-CAIDAT-BAO-LOI-VAN-LUU · BV-CAIDAT-BO-O-NHAP-TEM · VS-CAIDAT-GIOI-HAN-O-NGUOC · VS-CAIDAT-LUU-CHUOI · BV-CAIDAT-GUI-BAN-CU |
| `TramIn/index.jsx` | BV-TRAMIN-BO-DONG-KHO-TEM · VS-TRAMIN-CO-O-NHAP |

Giới hạn của bộ đột biến (ghi thẳng): các ca S4–S9 là dò chuỗi (K3 nhắc "dò chuỗi không chứng minh vẽ đúng"); cái chứng minh vẽ + in thật là `thu_tram.js` E5 / E13 chạy trong Chromium với `client/dist` đã build — bộ này KHÔNG chạy lại E13 cho từng đột biến phía client vì phải build lại dist mỗi lần.

## Luồng hợp lệ phải KHÔNG bị chặn (K5)
- Dữ liệu cũ trên production (`invoice_print_set` có `tem.kho:"40x30"`, không có số): đọc ra 50 × 30 × 2, không lỗi — C6. (Quầy còn cuộn 40 × 30 → vào Cài đặt hoá đơn gõ 40 / 30 / 2.)
- Lưu Cài đặt hoá đơn khi chưa đụng ô khổ tem: ô đã nạp 50 / 30 / 2 → `kiemKhoTem` qua — K1, K2; khe 0 hợp lệ — K8, C14.
- Chưa nạp được bộ in từ máy chủ (`boInDaNap` sai) → không kiểm, không gửi `invoice_print_set` (giữ nguyên luật cũ "không ghi đè bằng mặc định") — S6.
- Khổ bill / phiếu pha chế / đơn giao hàng (`taiLieuIn(…, '80mm')`) không đổi — C16, A4, `GiaoHang/index.jsx:46` tự dựng HTML riêng, không dùng `Tem`.
- Số bản tem × số ly vẫn nhân đúng — A5.

## Sự cố trong việc này
- **`dungTem` văng lỗi với lời gọi cũ.** Bản đầu đọc `cfg.tem.rong` thẳng; `thu_KHTHE1.js:515` (và `thu_TOPPING1.js`) gọi `dungTem(đơn, {}, { khong_pha: [] })` — cấu hình KHÔNG có mục `tem` → `TypeError` → hook Stop báo `✗ G: bài chạy hết mục`. Đây là lỗi của mình (K4 + K6 bổ sung 11.11: "thêm tham số thì lời gọi cũ không đổi dạng"), KHÔNG phải phép kiểm bắt oan (K8). Mình đã grep `dungTem(` chỉ trong client/src mà bỏ sót `cong_cu/`. Sửa: `dungTem` đọc khổ qua `docKhoTem(cfg?.tem)` (cùng một vị từ, mặc định 50 × 30); thêm ca A3b (đỏ trước khi sửa) + đột biến BV-DUNGTEM-DOC-CFG-TEM-THANG; `thu_KHTHE1.js` và `thu_TOPPING1.js` xanh KHÔNG sửa dòng nào.

## Phát hiện (ngoài Phạm vi, không sửa)
1. **Máy chủ không từ chối thẳng khổ tem xấu.** Ghi `invoice_print_set` đi qua `PUT /settings` (`server/routes/settings.js`, ngoài Phạm vi) — file này có sẵn khuôn kiểm theo khoá (`khoaInPhieuSai`, `kiemCaiDat`…) nhưng chưa có cho khổ tem. Hiện: ô nhập kiểm ở quầy; còn gọi API thẳng thì giá trị xấu vẫn được lưu — **vô hại** vì MỌI đường đọc (quầy, trạm, trình duyệt) kẹp từng trường về mặc định (ca C9–C14). Đề xuất việc sau: thêm `khoTemSai(settings)` vào `settings.js` dùng cùng giới hạn, mã lỗi `CAI_DAT_KHONG_HOP_LE` (hai bản hằng số CJS / ESM thì cần một bài thử khoá bằng nhau).
2. Phiếu A1 viết "sai → lời máy chủ"; bản này báo lời ở quầy (xem 1). Nếu chủ quán muốn lời máy chủ thật → làm Phát hiện 1.
3. `tram_in/may_in.js` `TSPL_BIT_DEN` vẫn "CHƯA thử trên Q361U thật" — tem 50 × 30 trên cuộn thật là lần thử đầu, A5 cũng là bài kiểm âm bản.
4. Chữ trên tem giữ nguyên cỡ (đúng "KHÔNG đổi nội dung tem"): tem rộng hơn thì chỉ thêm chỗ trống; dòng quá dài vẫn bị cắt ở 40 ký tự (`TEM_TOI_DA_KY_TU`, DAC_TA mục 4 "chưa in thử tem thật").
5. `InPhieu.jsx` giữ chừa mép 0,5 mm ở chiều cao (trước đây `29.5mm` cho khổ 30) thành hằng `CHUA_MEP_TEM_MM` — chưa biết có cần trên máy Q361U thật không (A5).

## Bài học
(chưa tới bước 11)
