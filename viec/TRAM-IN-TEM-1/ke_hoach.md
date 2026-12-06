# TRAM-IN-TEM-1 — kế hoạch (máy soạn 05.12.2026, nhánh viec/TRAM-IN-TEM-1)

Mọi dòng "đã đọc" dưới đây là code thật đọc trong lượt này. Câu hỏi về Phạm vi đã được chủ quán trả lời (thêm `InPhieu.jsx` + `InvoiceSettings.jsx`, ô nằm ở Cài đặt hoá đơn) — xem cuối `phieu.md`; kế hoạch dưới đây là bản ĐÃ làm.

## 1. Chỗ cứng 40 × 30 đã tìm ra (grep `temRong|temCao|40x30|40 mm|rongMm|khoangMm` khắp client/src · server · tram_in · cong_cu)

| # | Chỗ | Trong Phạm vi? |
|---|---|---|
| 1 | `tram_in/may_in.js:14` `TEM = { rongMm: 40, caoMm: 30, khoangMm: 2 }`, `:53` lệnh `SIZE … GAP …` | có |
| 2 | `client/src/pages/TramIn/VeTrang.jsx:22` `CHAM.temRong 320 / temCao 240`, `:57` `taiLieuIn(…, '40x30')` | có |
| 3 | `client/src/utils/inPhieu.js:18` `KHO_TEM = ['40x30']`, `:23` mặc định `tem.kho`, `:77` `docBoIn` | có |
| 4 | `tram_in/thu_tram.js:75-76` ca M6 khoá 40×30 · `:211` ca E5 (40 byte × 240 hàng) | có |
| 5 | `client/src/components/InPhieu.jsx:43` `Tem` viết cứng `width: '40mm', height: '29.5mm'`; `:10` `KHO_GIAY['40x30']`; `:88` `margin` theo `kho === '40x30'` | **KHÔNG** |
| 6 | `client/src/pages/InvoiceSettings.jsx:470` `KHO_THEO_LOAI.tem = KHO_TEM` → ô chọn "Khổ" của tem ở Cài đặt hoá đơn | **KHÔNG** |
| 7 | Bài thử cũ khoá "40x30": `cong_cu/thu_P16.js:66,68,166-167` · `thu_KHOIN1.js:69,227-228,230` · `thu_KHQUAY2.js:141,174-176` | có (`cong_cu/thu_*.js`) |

Dòng 5 là chỗ quyết định: không đổi `Tem` thì phần tử `.trang` vẫn rộng 40 mm; trạm chụp phần tử đó rồi **kéo giãn** ra 400 chấm
(`VeTrang.jsx:77-80` + `tram_in/ve.js` `scale: v.rong / v.w`) → chữ méo, và đường in qua trình duyệt (A3) vẫn ra tem 40 mm.

## 2. Chốt sau khi chủ quán trả lời (05.12 13:00, phiếu commit 24fa9b16)

Phạm vi đã thêm `InPhieu.jsx` + `InvoiceSettings.jsx`; chọn A; **một chỗ sửa duy nhất = Cài đặt hoá đơn**; Trạm in chỉ có một dòng chỉ xem. Kế hoạch cuối:

**Dạng lưu (phiếu cho máy chọn, ghi rõ ở đây):** KHÔNG thêm khoá mới mà thêm 3 trường `rong · cao · khe` (mm, số nguyên) vào MỤC `tem` có sẵn của khoá `invoice_print_set` (cùng chỗ với "bật · số bản").
Lý do: nút Lưu, đọc lại, Xem trước, đường trình duyệt (`InvoicePrint.jsx:174`) và trạm (`hangDoiIn.js:118` gom mọi khoá `invoice_%` vào `du_lieu.settings`) đều đi sẵn qua khoá này →
không thêm đường dẫn nào, không bước 066, không file ngoài Phạm vi. Trường `kho: '40x30'` cũ trong dữ liệu đã lưu bị bỏ qua (khổ đọc ra từ rong × cao).

| Phần | Việc | Dòng |
|---|---|---|
| `client/src/utils/inPhieu.js` | `KHO_TEM_MAC_DINH {50,30,2}`, `KHO_TEM_HAN`, `kiemKhoTem()` (lời tiếng Việt), `docBoIn().tem` thêm `rong/cao/khe` + `kho = "RxC"`; `dungTem` đóng `rong/cao` vào từng tem; bỏ `KHO_TEM` | +22 −3 |
| `client/src/components/InPhieu.jsx` | `Tem` rộng `t.rong` mm, cao `t.cao − 0,5` mm; `taiLieuIn` suy `@page` từ chuỗi "RxC" (hết `KHO_GIAY['40x30']`) | +5 −4 |
| `client/src/pages/TramIn/VeTrang.jsx` | khung tem = mm × 8 từ `docBoIn(st).tem`; trả thêm `khe`; `taiLieuIn(…, viec.kho)` | +6 −4 |
| `tram_in/ve.js` · `may_in.js` | `ve.js` chuyển `khe` sang ảnh; `tsplTem` suy `SIZE` từ số chấm ÷ 8 và `GAP` từ `anh.khe` (mặc định 2, `??` — khe 0 hợp lệ); bỏ hằng `TEM` | +4 −3 |
| `client/src/pages/InvoiceSettings.jsx` | thay ô "Khổ" của tem bằng 3 ô số; bấm Lưu sai → `kiemKhoTem` báo lời, không gửi | +14 −3 |
| `client/src/pages/TramIn/index.jsx` | một dòng "Khổ tem: R × C mm · sửa ở Cài đặt hoá đơn" (đọc `/settings`) | +8 |
| `tram_in/thu_tram.js` + bài mới `cong_cu/thu_TRAMINTEM1.js` + 3 bài cũ | xem mục 3 | ~+110 |

Trạm không cần số riêng từ máy chủ: lệnh đã mang `du_lieu.settings`, trang vẽ (Edge) tự đọc khổ ra số chấm, và `may_in.js` suy `SIZE` từ chính số chấm của ảnh → khổ chỉ có MỘT nguồn (`invoice_print_set`); riêng hệ số 8 chấm/mm có hai bản (`VeTrang.jsx` và `may_in.js`, chú thích trỏ nhau) — xem Phát hiện 6 ở `trang_thai.md`.
Máy chủ KHÔNG đổi (đọc `invoice_print_set` như cũ). Ghi `invoice_print_set` đi qua `PUT /settings` của `routes/settings.js` — file ngoài Phạm vi nên máy chủ không từ chối thẳng số xấu; bù lại MỌI đường đọc (quầy · trạm · trình duyệt) kẹp số ngoài giới hạn về mặc định → số xấu vô hại. Ghi `## Phát hiện`.

## 3. Ca thử ↔ Nghiệm thu
| Nghiệm thu | Ca | Nơi |
|---|---|---|
| A1 ô + giới hạn | `kiemKhoTem`: rộng 19 / 20 / 110 / 111 · cao 14 / 15 / 100 / 101 · khe −1 / 0 / 10 / 11 · 50.5 · "abc" · rỗng · thiếu → ngay trên + ngay dưới mỗi biên; 50×30×2 vẫn qua (K5) | `thu_TRAMINTEM1.js` [K] |
| A1 một chỗ sửa | `InvoiceSettings.jsx` có 3 ô khổ tem + gọi `kiemKhoTem` trước khi gửi; KHÔNG còn `KHO_TEM`; `TramIn/index.jsx` không có ô nhập khổ, chỉ dòng chỉ xem | tĩnh |
| A2 mặc định / dữ liệu cũ | `docBoIn({})` tem 50/30/2 · khổ cũ `kho:'40x30'` không rong → 50/30/2 · số hỏng / ngoài giới hạn / chuỗi → từng trường về mặc định · chuỗi số "55" nhận | [C] |
| A2 TSPL | `tsplTem` 400×240 → `SIZE 50 mm,30 mm` · `GAP 2 mm`; 480×320 khe 3 → `SIZE 60 mm,40 mm` · `GAP 3 mm`; không `khe` → 2; `khe` 0 → `GAP 0 mm`; BITMAP 50 byte/hàng | [T] + `thu_tram.js` M6 |
| A2 khung vẽ | chạy thật trong Edge: lệnh tem mặc định → ảnh 400 × 240 chấm (50 byte × 240 hàng); lệnh cài 60 × 40 × 3 → 480 × 320, `SIZE 60 mm,40 mm`, `GAP 3 mm` | `thu_tram.js` E5, E13 |
| A3 trình duyệt | `dungBoIn` tem mang `rong/cao` và `viec.kho = "RxC"`; grep `client/src` không còn `40x30` · `40mm` · `29.5mm` · `temRong`; `Tem` đọc `t.rong` / `t.cao`; `taiLieuIn` suy `@page` từ "RxC" | [A] + tĩnh |
| A4 | `npm test`, `--day-du`, `/ra-soat`, `cong.js chay` | cuối việc |
| A5 | thử tay chủ quán (cuộn tem thật, âm bản TSPL) | CHƯA KIỂM |

Bài cũ đổi vì hành vi chủ quán duyệt: `thu_P16.js` C24, C25, D8 · `thu_KHOIN1.js` D1, D3 · `thu_KHQUAY2.js` C1 (khoá `KHO_TEM ['40x30']` / `tem.kho '40x30'`) · `thu_tram.js` M6, E5.
Mỗi bài cũ: chạy bản GỐC trên code mới (luật §6.9) để xếp đúng "bài sửa thường" hay "bài cũ sửa".

## 4. Đường song song / K4 cần canh
- Mọi chỗ ghi `pos_settings` khoá `invoice_%`: `routes/settings.js` PUT (quản lý cũng ghi được khoá lạ) → `docKhoTem` / bản máy chủ **tự kẹp** về mặc định khi ngoài giới hạn, không tin giá trị lưu.
- (Bản kế hoạch đầu có hai bản hằng số máy chủ CJS · quầy ESM — ĐÃ BỎ khi chuyển ô sang Cài đặt hoá đơn, không còn phần máy chủ.)
- Mọi chỗ gọi `tsplTem` / `tsplLenh` / `gui` (tram_in.js:73 `M.gui`, thu_tram.js M6 / N / E): đối số khổ có mặc định → lời gọi cũ không đổi dạng (K6 bổ sung 11.11).
- Đột biến (`dot_bien.py`): `VS-` kẹp sai biên (≤ thành <), `BV-` quay lại `rongMm: 40` cứng, (bản đầu có `BV-` bỏ `kho_tem` khỏi `cau_hinh` — đã bỏ cùng phần máy chủ), `BV-` `Tem` quay lại `40mm`, `VS-` nhân 8 thành nhân 7.
