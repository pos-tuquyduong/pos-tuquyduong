# TRAM-IN-TEM-1 — kế hoạch (máy soạn 05.12.2026, nhánh viec/TRAM-IN-TEM-1)

Mọi dòng "đã đọc" dưới đây là code thật đọc trong lượt này. **Kế hoạch đang DỪNG ở `## Câu hỏi` của `trang_thai.md`** (Phạm vi thiếu file bắt buộc).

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

## 2. Phương án

### A — khổ tem lưu ở `pos_settings` khoá `invoice_tem_kho` (đề xuất, ít dòng nhất)
- Đường đi của số: màn Trạm in → `PUT /api/pos/in/tram` (chủ quán, `server/routes/in.js`, kiểm giới hạn, lỗi `{error, code:'KHO_TEM_SAI'}`) → một dòng `pos_settings` →
  - trạm: `duLieuVe` đã gom mọi khoá `invoice_%` vào `du_lieu.settings` (`hangDoiIn.js:118`) nên **không cần đường mới**; `tramNhan` thêm `cau_hinh.kho_tem` (đã kiểm) cho lệnh TSPL;
  - trình duyệt (A3): `settings` đã chảy vào `dungBoIn` ở mọi chỗ gọi (`InvoicePrint.jsx:174,191`, `InvoiceSettings.jsx:479`, `VeTrang.jsx:49`) — **không cần gọi máy chủ thêm**.
- Mặc định khi thiếu / ngoài giới hạn: 50 × 30 × 2 (một hàm `docKhoTem` ở `client/src/utils/inPhieu.js`; bản máy chủ ở `hangDoiIn.js`; một bài thử khoá hai bản cùng hằng số).
- File & ước lượng: `hangDoiIn.js` +18 · `routes/in.js` +14 · `may_in.js` +8 · `tram_in.js` +2 · `inPhieu.js` +14 · `VeTrang.jsx` +6 · `TramIn/index.jsx` +20 (3 ô + Lưu) (nút Lưu gọi `api.put('/in/tram', …)` có sẵn của `utils/api.js` — không sửa `api.js`, file ngoài Phạm vi) · **ngoài Phạm vi:** `components/InPhieu.jsx` +8 · `InvoiceSettings.jsx` −2 (bỏ ô chọn khổ tem, thay bằng dòng chữ "Khổ tem cài ở Trạm in").
- Không đổi cấu trúc DB → không cần bước 066. Rủi ro: hai câu ghi (nếu ghi cả `pos_tram_in` lẫn `pos_settings`) → bọc `beginTransaction`; hoặc chỉ `pos_settings` nhận khổ, `pos_tram_in` giữ nguyên chế độ / IP (hai nút Lưu nằm cùng một yêu cầu → một giao dịch).

### B — khổ tem là 3 cột mới của `pos_tram_in` (đúng chữ A2 của phiếu: "cùng chỗ đang lưu chế độ / IP")
- Bước `066_kho_tem.js` (`themCot` ×3, mặc định 50 / 30 / 2); `luuCauHinh` ghi một câu UPSERT (nguyên tử); `tramNhan` trả `cau_hinh.kho_tem` + `lenh.kho_tem`.
- Đường trình duyệt phải **gọi thêm máy chủ** (tóm tắt trạm `GET /in/tom-tat` thêm `kho_tem`), `InvoicePrint.jsx` + `InvoiceSettings.jsx` phải truyền vào `dungBoIn` → thêm 2 file ngoài Phạm vi và khoảng +40 dòng.
- Ưu: một câu ghi duy nhất, đúng chữ phiếu. Nhược: nhiều dòng hơn, thêm một lượt gọi mạng mỗi lần in qua trình duyệt, bước nâng cấp dữ liệu.

**Chọn: A** (ít dòng, không đổi DB, số chảy sẵn tới mọi đường in). Cần chủ quán / chat duyệt hai điều ở `## Câu hỏi`.

## 3. Ca thử ↔ Nghiệm thu (bài mới `tram_in/thu_tram.js` mục [K] + `cong_cu/thu_TRAMINTEM1.js`)

| Nghiệm thu | Ca | Ghi chú |
|---|---|---|
| A1 giới hạn | rộng 19 / 20 / 110 / 111 · cao 14 / 15 / 100 / 101 · khe −1 / 0 / 10 / 11 · 50.5 · "abc" · rỗng · thiếu trường → ngay trên + ngay dưới mỗi biên (K3) | `PUT /tram` thật qua `supertest`/khuôn `thu_P17.js`; đối chứng: 50×30×2 vẫn qua (K5) |
| A1 chủ quán | nhân viên PUT → 403 `CHI_CHU_QUAN` | luồng cũ có sẵn, giữ |
| A2 mặc định | chưa lưu gì → `cau_hinh.kho_tem` = 50/30/2; giá trị lưu hỏng ("{}", "abc", 500) → 50/30/2 | dữ liệu cũ trên production (K5) |
| A2 TSPL | `tsplTem(anh, {50,30,2})` mở bằng `SIZE 50 mm,30 mm\r\nGAP 2 mm,0 mm`; cài 60×40×3 → `SIZE 60 mm,40 mm\r\nGAP 3 mm,0 mm`; KHÔNG truyền khổ → mặc định 50×30 (khoá bằng ca không truyền đối số, khuôn HOC-2b) | thay ca M6 cũ |
| A2 khung | `VeTrang` tem 50×30 → 400 × 240 chấm (mm × 8); 60×40 → 480 × 320 | gọi `dungTaiLieu` như `thu_P17.js` |
| A2 hai đường | `E5` cũ: mỗi ly một tem **50 byte × 240 hàng**, `SIZE 50 mm,30 mm` | giả lập quầy `thu_tram.js` [E] |
| A3 | `Tem` render rộng đúng `rong` mm; `@page size` đúng khổ; `dungBoIn(...).tem.kho` theo `invoice_tem_kho`; chuỗi `40x30` / `40mm` biến mất khỏi `client/src` (grep, đột biến "ma 40 cứng quay lại" phải ĐỎ) | cần `InPhieu.jsx` |
| A4 | `npm test`, `--day-du`, `/ra-soat`, `cong.js chay` | cuối việc |
| A5 | thử tay của chủ quán — máy không kiểm | ghi CHƯA KIỂM |

Luồng hợp lệ phải KHÔNG bị chặn (K5): chủ quán Lưu chỉ đổi chế độ / IP mà **không đụng ô khổ** (client cũ chưa có ô → `kho_tem` vắng mặt ⇒ giữ giá trị đã lưu, KHÔNG báo lỗi, KHÔNG ghi đè về mặc định); trạm cũ chưa cập nhật nhận `cau_hinh` có thêm trường lạ vẫn chạy (bỏ qua); tem đã xếp hàng đợi trước khi đổi khổ in theo khổ mới (khổ đọc lúc nhận lệnh, không lúc tạo lệnh — ghi rõ cho chủ quán).

## 4. Đường song song / K4 cần canh
- Mọi chỗ ghi `pos_settings` khoá `invoice_%`: `routes/settings.js` PUT (quản lý cũng ghi được khoá lạ) → `docKhoTem` / bản máy chủ **tự kẹp** về mặc định khi ngoài giới hạn, không tin giá trị lưu.
- Hai bản hằng số (máy chủ CJS · quầy ESM): một bài thử đọc cả hai file, so bằng.
- Mọi chỗ gọi `tsplTem` / `tsplLenh` / `gui` (tram_in.js:73 `M.gui`, thu_tram.js M6 / N / E): đối số khổ có mặc định → lời gọi cũ không đổi dạng (K6 bổ sung 11.11).
- Đột biến (`dot_bien.py`): `VS-` kẹp sai biên (≤ thành <), `BV-` quay lại `rongMm: 40` cứng, `BV-` bỏ `kho_tem` khỏi `cau_hinh`, `BV-` `Tem` quay lại `40mm`, `VS-` nhân 8 thành nhân 7.
