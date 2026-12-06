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
Trạm không nhận số riêng: trang vẽ (Edge) đọc khổ từ `settings` của lệnh, ra ảnh `rộng × 8` × `cao × 8` chấm kèm `khe`; `may_in.js` suy `SIZE` từ chính số chấm (÷ 8) và `GAP` từ `khe` → khổ chỉ có MỘT nguồn sự thật; riêng hệ số 8 chấm/mm có hai bản (xem Phát hiện 6).

| Nghiệm thu | Bằng chứng |
|---|---|
| A1 ô khổ tem, mặc định 50 × 30 × 2, giới hạn rộng 20–110 / cao 15–100 / khe 0–10, số nguyên, sai → lời | `InvoiceSettings.jsx` (3 ô số thay ô "Khổ" của tem; `handleSave` gọi `kiemKhoTem` rồi mới gửi) · ca K1–K8 (từng biên ngay trên + ngay dưới) · S6, S6b, S6c. **Theo trả lời của chủ quán, ô nằm ở Cài đặt hoá đơn, KHÔNG ở màn Trạm in** (màn Trạm in chỉ có dòng chỉ xem — S7). Lời báo là lời của quầy (`baoLoi`), không phải lời máy chủ: xem Phát hiện 1. |
| A2 lưu một chỗ, trạm dùng cho `SIZE` / `GAP` và khung vẽ (mm × 8); dữ liệu cũ → 50 × 30 × 2 | C1–C16 (mặc định, dữ liệu cũ `kho:"40x30"` không số, JSON hỏng, từng biên của ba trường, chuỗi "55", số lẻ, rác, khe 0) · T1–T7 (TSPL) · `thu_tram.js` M6, E5 (50 byte × 240 hàng qua trình duyệt thật), **E13 (cài 60 × 40 × 3 → `SIZE 60 mm,40 mm`, `GAP 3 mm`, ảnh 480 × 320, mỗi ly một tem, có chữ)** |
| A3 đường trình duyệt cùng khổ, hết 40×30 / 40 mm khắp client/src | A1–A7 (`dungBoIn` mang `rong/cao`, `viec.kho = "RxC"`, `khoGiayTem`) · S1 (grep cả `client/src`), S2 (`tram_in`), S3 (`server`), S4, S4b (`@page` + lề 0) |
| A4 bài thử mới ĐỎ trên gốc; `npm test`, `--day-du`, `/ra-soat`, `cong.js chay` ĐẠT | xem mục "Bài thử", mục "Soát độc lập" và các dòng cuối file (kết quả `cong.js chay` ghi ở đó) |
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

6. **Hệ số 8 chấm/mm có hai bản** — `CHAM_MOI_MM` ở trang vẽ của trạm (`VeTrang.jsx:23`) và ở chương trình trạm (`may_in.js:14`), chú thích trỏ nhau. Một bản đổi mà bản kia không thì `SIZE` lệch; chỉ S5b + T1/T2 từng bản và bài chạy trình duyệt E5/E13 canh. Cách gọn hơn cho việc sau: trang vẽ chuyển luôn `rongMm/caoMm` qua ảnh để `tsplTem` khỏi chia 8.
7. **Tờ tem vẽ có đủ bề rộng không — bài thử chưa ĐO.** `thu_tram.js` E5/E13 đếm byte + có chữ; `mot()` ép ảnh về `rong × cao` nên nếu `Tem` (`InPhieu.jsx:45`) quên đổi khổ thì trạm chụp rồi kéo giãn mà E13 vẫn xanh. Hiện chỉ S1/S4 (dò chuỗi) canh. Đề xuất việc sau: `ve.js` trả `v.w` cho bài thử, so `≈ rộng_mm × 3,78`. Ghi vào CHƯA KIỂM.
8. **Bản mẫu giao diện (thư mục `ban_mau_pos`, file html, dòng 223, 294, 784) còn ghi "tem 40×30"** — bản vẽ đã chốt, sửa phải hỏi chủ quán, ngoài Phạm vi. Sổ việc cũng còn ghi "máy tem 40x30" (lịch sử do chủ quán ghi).
9. **Lưu thừa `tem.kho`.** `InvoiceSettings.jsx:663` giữ `boIn.tem.kho` lúc nạp trang → JSON lưu có thể là `{rong:60,cao:40,khe:3,kho:"50x30"}` (tự mâu thuẫn). Vô hại hôm nay vì `docKhoTem` (`inPhieu.js:30-35`) bỏ qua `kho` lưu và tính lại; ai đọc thẳng `tem.kho` thô sau này sẽ sai. Đề xuất: bỏ `kho` khi lưu.
10. **Giao nhận — CÀI LẠI TRẠM sau khi đưa bản mới lên.** Trạm Windows chép các file chương trình trạm MỘT lần lúc cài (`tram_in/cai_tram_in.cmd:20`). Trang vẽ mới (dist) + `may_in.js` cũ (SIZE cứng 40×30) cho ảnh 400 × 240 → tem sai. Bạn cần chạy lại bước cài trạm sau khi quầy chạy bản mới.
11. Khe = 0 → `GAP 0 mm,0 mm` (giấy liên tục, không dò khe): cuộn decal có khe mà nhập 0 sẽ ra lệch. Trần rộng 110 mm (880 chấm) có thể vượt bề rộng in của Q361U (chưa kiểm). Quầy mở lâu chưa tải lại trang rồi lưu Cài đặt hoá đơn từ bản cũ sẽ ghi `tem` kiểu cũ → về 50 × 30 × 2 (im lặng, xác suất thấp). Quán còn cuộn 40 × 30 phải nhập 40 / 30 / 2 trong Cài đặt hoá đơn.

## Soát độc lập (/ra-soat)
Người soát độc lập (subagent) trả về: **ĐẠT (có điều kiện: ghi/sửa 3 chỗ hồ sơ) — không thấy lỗi mã gây sai in hay chặn oan luồng hợp lệ.** Đã chạy lại: thu_TRAMINTEM1 70/70 · thu_tram 32/32 · thu_P16 90 · thu_KHOIN1 69 · thu_KHQUAY2 55 · `--day-du` PASS 170 · dot_bien --cay-goc ĐỎ (9 đạt/61 hỏng) · dot_bien 52/52 BẮT.
- LỖI 1 (A4 chưa có kết quả `cong.js chay`) → ghi ở "Cổng chạy" cuối file.
- LỖI 2 (ke_hoach.md lệch code: DỪNG ở Câu hỏi, E5b, B0/B1, hai bản hằng số CJS/ESM, `kho_tem`) → ĐÃ SỬA trong ke_hoach.md.
- LỖI 3 (câu "không có hai bản hằng số" sai) → ĐÃ SỬA, thêm Phát hiện 6.
- LỖI 4 (bài thử chưa đo bề rộng thật của tờ tem — K3) → Phát hiện 7, CHƯA KIỂM (không đổi mã trong vòng này).
- LỖI 5 (lưu thừa `tem.kho`) → Phát hiện 9 (vô hại hôm nay).
- LỖI 6 (bản mẫu giao diện còn "40×30") → Phát hiện 8.
- NGHI NGỜ: cài lại trạm sau deploy (→ Phát hiện 10); khe 0 / trần 110 mm / tab cũ (→ Phát hiện 11); `docKhoTem` kẹp từng trường nên lưu thẳng API `{rong:120,cao:40}` ra 50×40 (chấp nhận, ô nhập chặn từ đầu).
- NGHIỆM THU: 7/9 có bằng chứng · thiếu A4 (cong.js chay — ghi ở cuối) và A5 (chủ quán thử tay, đã khai CHƯA KIỂM).
- Ngân sách: mã ~83 dòng thêm (≈ ngân sách 80); bài thử ≈ 190 dòng (vượt ~120, chưa kể dot_bien.py 214 dòng theo thông lệ kho). Người soát đề xuất gọn hơn: `docKhoTem` dùng lại `loai()` cho bat/ban; không đổi trong vòng này.
- BÀI HỌC đề xuất: KHOÁ — trạm "ép về khổ cố định rồi chụp" thì bài thử phải ĐO kích thước thật, không chỉ đếm byte; KHOÁ — đổi giao thức giữa trang vẽ và chương trình trạm phải kèm dòng "cài lại trạm" (K7 giao nhận); NGUYÊN TẮC — đổi thiết kế giữa chừng thì rà lại cả ke_hoach.md (K4 áp cho hồ sơ); NGUYÊN TẮC — dữ liệu suy ra (`kho` "RxC") không lưu chung với nguồn của nó.
Không có vòng sửa mã nào (soát ĐẠT) → không cần vòng soát lần hai.

## Bài bắt buộc (npm test · --day-du · cổng)
- `npm test -- --day-du`: PASS 170 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có sẵn, không do việc này).
- `node tu_chay/cong.js chay . d1918172^ HEAD viec/TRAM-IN-TEM-1` → `✓ CỔNG CHẠY ĐẠT`

## Bài học
- **KHOÁ 2** — (1) Khi trạm "ép ảnh về khổ cố định rồi chụp", bài thử phải ĐO kích thước tờ thật, không chỉ đếm byte (đang là Phát hiện 7, chưa khoá). (2) Bài thử `thu_TRAMINTEM1.js` S1 cấm số cứng `40x30/40mm/29.5/temRong/temCao` khắp `client/src` — khoá đã vào cổng qua `kiem_tra_truoc_khi_giao.js`.
- **NGUYÊN TẮC 3** — (1) Hàm công khai nhận cấu hình một phần (`dungTem(đơn, {}, {khong_pha})`): thêm trường thì đọc bằng `cfg?.…` + giữ dạng lời gọi cũ, và grep lời gọi ở CẢ `cong_cu/`, không chỉ `client/src/` (K4 + K6 bổ sung 11.11; sự cố `dungTem`). (2) Đổi thiết kế giữa chừng (bỏ phần máy chủ) thì rà lại cả `ke_hoach.md` — lần này sót 6 chỗ. (3) Dữ liệu suy ra (`kho` "RxC") không lưu chung với nguồn của nó. (4) Đổi giao thức giữa trang vẽ (dist) và chương trình trạm → ghi "cài lại trạm" vào báo cáo (K7 giao nhận).
- **BỎ 0**.

## Báo cáo 7 mục
VIỆC:        TRAM-IN-TEM-1 — Tem in cài được khổ (mặc định 50 × 30 mm, khe 2 mm)
ĐÃ SỬA:      `client/src/utils/inPhieu.js:21-42,111,167` (khổ tem cài được, một vị từ đọc + kiểm) · `client/src/components/InPhieu.jsx:45,90` (tem + @page theo khổ cài) · `client/src/pages/InvoiceSettings.jsx:496-505,659-663` (3 ô rộng/cao/khe, kiểm trước khi lưu) · `client/src/pages/TramIn/VeTrang.jsx:23,59-60` + `tram_in/ve.js:86` (vẽ + truyền khe) · `tram_in/may_in.js:14` (SIZE suy từ ảnh ÷ 8, GAP từ khe) · `client/src/pages/TramIn/index.jsx:183,214` (dòng chỉ xem) · dist đã build
BÀI THỬ:     chạy trên bản chưa vá (cây d1918172) → ĐỎ: thu_TRAMINTEM1 9 đạt/61 hỏng (C1,C2,C5,C6,C9,K1–K8,T1,T2,S1,S2,A3b), thu_tram M6/E5/E13, thu_P16 C24/C25/D8, thu_KHOIN1 D1×2, thu_KHQUAY2 C1×3; sau khi vá → XANH (70/70, 32, 90, 69, 55); 52 đột biến BẮT 52 · SỐNG 0
ĐÃ RÀ K4:    grep `KHO_TEM|40x30|40mm|29.5mm|temRong` trong client/src · server · tram_in → 0 chỗ ngoài bài thử; `dungTem(` → 1 định nghĩa + 1 chỗ gọi src + 5 bài thử (bỏ sót lần đầu ở cong_cu/, đã sửa); `docKhoTem` 4 chỗ đọc; `taiLieuIn(` 5 chỗ (GiaoHang tự dựng 80mm, không đụng)
CHƯA KIỂM:   (A5) tem 50 × 30 in thật trên cuộn + máy Q361U — kể cả âm bản `TSPL_BIT_DEN`, bề rộng in tối đa với tem 110 mm, chữ tràn ở tem hẹp; bài thử chưa ĐO bề rộng thật của tờ tem (Phát hiện 7); giao diện 3 ô nhập chỉ kiểm bằng đọc mã + dò chuỗi, chưa bấm tay; máy chủ không từ chối khổ xấu (Phát hiện 1); chưa cài lại trạm Windows (Phát hiện 10)
GIT:         xem `git log --oneline -2` ở phần cuối trả lời
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 3 · BỎ 0 — chi tiết ở `## Bài học` trên

HEAD ĐÃ KIỂM: 9520214e
