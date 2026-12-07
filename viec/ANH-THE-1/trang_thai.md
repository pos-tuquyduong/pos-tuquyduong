# ANH-THE-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/ANH-THE-1` · cây sạch (không file đang sửa dở).
- Hai SHA: HEAD `229e0be` = FETCH_HEAD `229e0be` (bằng nhau, không cần kéo).
- Ba dòng log:
  ```
  229e0be PHIEU: ANH-THE-1 — anh cho Nap tien, Gift card, The thanh vien (chat ban 47)
  7129559 Merge pull request #172 from pos-tuquyduong/viec/BAN-THU-1
  1dbc0d1 BAN-THU-1: chat ban 47 soat lan cuoi, ghep main, HEAD DA KIEM dd4802ce
  ```

## Đã đọc (bước 2) — file + dòng vừa đọc trong lượt này
- `server/utils/anhMon.js:7-14` — `GIOI_HAN_ANH = 200 * 1024`; `GIOI_HAN_ANH_NGUYEN_LIEU = 23 * 1024` (vừa một ô Excel).
- `server/routes/products.js:454-487` — khuôn ảnh món (PUT/DELETE `/:id/anh` có `nhanAnh`, GET công khai `/anh/:id/:phienBan`);
  `:505-512` — khuôn ảnh nhu cầu (`CHI_CHU`, `nhanAnhNhuCau`).
- `server/nang_cap/` — số cao nhất là 068; chưa có 069 / 070 → 071 trống (phiếu đã hẹn 070 cho CHONG-TRUNG-1).
- `server/routes/goi-nap.js`, `gift-card.js:42-69`, `tiers.js:33-51` — ba danh sách GET hiện có (đều `SELECT` trần, chưa có `anh`).
- `server/routes/backup.js:59-86` (BACKUP_TABLES), `:185-190` (BANG_KHONG_XUAT_EXCEL).

## Câu hỏi

**Phiếu tự mâu thuẫn ở A1 — cần chủ quán chọn một trong hai trước khi làm tiếp.**

Phiếu A1 viết: dùng `GIOI_HAN_ANH` (200 KB) và "thêm tên bảng vào BACKUP_TABLES như các bảng ảnh khác". Hai vế này không đi cùng nhau:

- Ảnh 200 KB thành base64 ≈ 273.000 ký tự; một ô Excel chỉ chứa tối đa 32.767 ký tự → xuất sao lưu bị **cắt cụt** (đúng lý do `server/routes/backup.js:185` ghi cho `pos_anh_mon`).
- Các bảng ảnh nằm trong `BACKUP_TABLES` đều là ảnh ≤ 23 KB (`pos_anh_nhu_cau` backup.js:85, `kho_anh_nguyen_lieu` backup.js:157). Ảnh 200 KB như ảnh món thì nằm ở `BANG_KHONG_XUAT_EXCEL` (backup.js:190).
- Bài thử cũ KHOÁ ĐÚNG danh sách `BANG_KHONG_XUAT_EXCEL` = 3 bảng: `cong_cu/thu_SAOLUU2.js:109-119` (D2e "không nới thêm bảng khác", D2f, D2g, D2h), `cong_cu/thu_NHUCAU1.js:682` (SL2), `cong_cu/thu_KHOGON2.js:371` (B5a).
  Và backup.js:186 dặn: "thêm bảng vào danh sách này phải có lý do ghi cạnh và **hỏi chủ quán**". Máy không tự quyết.
- Bảng mới `pos_anh_the` mà không nằm ở một trong hai danh sách thì phép chốt "đủ bảng" `thu_SAOLUU2.js` D2c đỏ.

Hai cách, mình đề xuất **cách 1** (khớp với phiếu A3 "thu về 1000×1000 như ảnh món" và cách các ảnh lớn khác của quán đang làm):

1. **Ảnh lớn như ảnh món (trần 200 KB)** — thêm `pos_anh_the` vào `BANG_KHONG_XUAT_EXCEL` (ảnh chỉ nằm trong kho dữ liệu, KHÔNG có trong file sao lưu Excel; mất thì tải lại — như ảnh món). Phải sửa đúng các dòng danh sách ở ba bài thử cũ trên từ 3 → 4 bảng (vẫn so BẰNG, không nới), bài sửa thường theo LUAT_XAY_APP §6.8 (bản mới đỏ trên gốc, xanh trên code mới) — **cần chủ quán duyệt** đổi danh sách này.
2. **Ảnh nhỏ như ảnh nhu cầu (trần 23 KB)** — dùng `GIOI_HAN_ANH_NGUYEN_LIEU`, thêm `pos_anh_the` vào `BACKUP_TABLES` (ảnh có trong file sao lưu Excel), KHÔNG đụng bài thử cũ nào. Ảnh sẽ phải thu nhỏ hơn (cỡ ~300×300) — đủ cho ô tròn nhỏ nhưng thẻ ở màn Bán hàng nếu vẽ to sẽ kém nét hơn ảnh món; và lệch phiếu ("1000×1000", "không chép số", KHO-CHAM-1 chỉ cần cho ô > 48 KB).

Bạn trả lời "1" hoặc "2" (hoặc cách khác) là mình làm tiếp, không cần hỏi lại.

Ngoài ra (không chặn, ghi để chat soát biết):
- Bước 071: số 069 và 070 chưa có file trong nhánh này; dùng 071 đúng phiếu.
- KHO-CHAM-1 (PR #173): lệnh `git ls-remote` bị người gác chặn nên mình không kiểm được nó đã vào main chưa; phiếu đã dặn việc này chỉ GỘP sau KHO-CHAM-1 — chủ quán lo thứ tự gộp.

## Tiến độ
- Bước 1–2 xong. Chưa viết kế hoạch / bài thử / code (chờ trả lời câu hỏi trên, vì nó quyết định trần ảnh, danh sách bảng sao lưu và ba bài thử cũ phải sửa).

## Làm tiếp 07.12 (chủ quán đã trả lời Câu hỏi A1)
- Đối chiếu lại bản chụp: HEAD `61ff649b` = FETCH_HEAD `61ff649b` (hook mở phiên đã kéo `4d8f93d4 → 61ff649b`, phiếu thêm A7). Ba dòng log:
  ```
  61ff649b PHIEU: ANH-THE-1 — them anh nhom mon (chu quan 07.12)
  4d8f93d4 ANH-THE-1: ghi Cau hoi — A1 mau thuan (anh 200 KB vs BACKUP_TABLES), dung cho chu quan chon
  229e0bea PHIEU: ANH-THE-1 — anh cho Nap tien, Gift card, The thanh vien (chat ban 47)
  ```
- Câu hỏi A1 — chủ quán chọn CÁCH 1: ảnh 200 KB (GIOI_HAN_ANH), thu 1000×1000, `pos_anh_the` vào `BANG_KHONG_XUAT_EXCEL` (lý do ghi cạnh), sửa đúng dòng danh sách 3 → 4 bảng ở `thu_SAOLUU2.js` / `thu_NHUCAU1.js` / `thu_KHOGON2.js` (vẫn so BẰNG; bài sửa thường §6.8, ca đỏ trên gốc — KHÔNG ghi vào `## Bài thử cũ sửa`).

## Câu hỏi 2 — A7 trỏ sai file (Phạm vi thiếu `client/src/pages/Kho/DanhSachMon.jsx`)
Phiếu A7 bảo "ô ảnh ở hộp sửa nhóm của Kho › Món & công thức (nút ✎), đọc code tìm đúng hộp sửa nhóm", và Phạm vi ghi `SanPham.jsx` + `Kho/chung.js`. Đã đọc code:
- Nút ✎ "Sửa nhóm" và hộp sửa nhóm (đổi tên / ẩn hiện quầy · App / xoá nhóm) nằm ở **`client/src/pages/Kho/DanhSachMon.jsx`**: nút ✎ dòng 147 (`aria-label={`Sửa nhóm …`}` → `setNhap`), hộp sửa dòng 117–133 (`nhap && !nhap.coDinh`).
- `SanPham.jsx` chỉ có ô chọn nhóm của MỘT món + "Tạo nhóm mới" (dòng 238–248) — không phải hộp sửa nhóm; `chung.js` không có hộp nào.
- `DanhSachMon.jsx` KHÔNG có trong `## Phạm vi` → máy không sửa (luật cứng).

Đề xuất: chủ quán / chat thêm `client/src/pages/Kho/DanhSachMon.jsx` vào Phạm vi (chỉ thêm ô ảnh trong hộp sửa nhóm, không đổi phần khác). Trong lúc chờ: máy làm HẾT phần không cần file đó (A1–A6, máy chủ + màn Bán hàng của A7: `GET /products/nhom` trả `anh`, PUT/DELETE/GET ảnh nhóm, tab nhóm dùng ảnh) — chỉ phần ô tải ảnh trong hộp sửa nhóm còn thiếu. Ngay khi Phạm vi có file đó thì làm tiếp, không cần hỏi lại.

## Tiến độ 07.12 (làm tiếp sau câu trả lời A1)
- Máy chủ xong: bước 071 (`pos_anh_the`), `server/utils/anhThe.js` (một chỗ giữ luật), 4 route gọi `anhThe.gan(...)`, danh sách kèm `anh` qua `kemAnh`, xoá nhóm xoá ảnh trong cùng giao dịch, `BANG_KHONG_XUAT_EXCEL` 3 → 4 bảng (lý do ghi cạnh).
- Giao diện xong: ô ảnh tròn ở 3 màn Cài đặt (gói nạp · gift · hạng thẻ), ảnh / biểu tượng mặc định ở thẻ Bán hàng, ảnh ở tab nhóm. `AnhMon.jsx` KHÔNG nhập `utils/api` / `Kho/anh` (ô ảnh nhận `api` từ màn cha; thu nhỏ + gửi nằm ở `anhTheApi.tai`, nhập lười) — vì ba bài cũ (thu_ANHMON1 H7/H11, thu_GIAODIEN4 D2, thu_HUONGDANPHA1) dựng riêng file này bằng esbuild và vỡ ÂM THẦM nếu nó kéo `import.meta.env`.
- Bài thử: `cong_cu/thu_ANHTHE1.js` 181 ca (số cuối sau vòng sửa 2); `npm test` PASS 189 · FAIL 0 (+ `--day-du` PASS 189 · FAIL 0, 1 cảnh báo cũ `packages.js:196`, không phải của việc này).
- Bốn bài cũ đổi đúng dòng danh sách 3 → 4 bảng (vẫn so BẰNG): thu_SAOLUU2 (D2e–D2h), thu_NHUCAU1 (SL2), thu_KHOGON2 (B5a), thu_ANHMON1 (G5) — đỏ trên gốc 61ff649b, ở `bang_chung_do.txt`.
- Chưa làm (Câu hỏi 2, chờ chủ quán): ô ảnh trong hộp sửa nhóm của Kho (`Kho/DanhSachMon.jsx` ngoài Phạm vi). Ảnh nhóm đã có đủ đường: máy chủ ghi / đọc, tab nhóm ở Bán hàng vẽ ảnh, màn Cài đặt chưa có chỗ tải ảnh nhóm.

## Bảng chỗ vá → đột biến (viec/ANH-THE-1/dot_bien.py — 68 đột biến, BẮT 68/68, đối chứng XANH 181/0; 61 đầu ở bảng dưới, 4 của vòng sửa 1 + 2 của vòng sửa 2 + VS-UI-AN-MON-NHAP-API (khoá A3z) ở các mục sau)
Chạy: `python3 viec/ANH-THE-1/dot_bien.py` (hoặc kèm tên). Mỗi đột biến chạy trên BẢN CHÉP, không đụng file thật.
| Chỗ vá | Đột biến (ca bắt) |
|---|---|
| Cổng chỉ chủ quán (`anhThe.js` chuQuan) | BV-CONG-CHU-QUAN (A2j) · VS-CONG-QUYEN-KHAC (A2j) |
| Kiểu ảnh theo byte thật | BV-KIEU-THAT (A2h) · VS-KIEU-THEO-KHAI (A2c) |
| Trần 200 KB + 413 | VS-TRAN-NOI (A2l) · VS-TRAN-SIET (A2l) · BV-413 (A2l) |
| Phiên bản = băm nội dung, đọc phải khớp | BV-PHIEN-BAN-DOC (A2d) · VS-PHIEN-BAN-TIEN-TO (A2d) · VS-PHIEN-BAN-THEO-CO (A2b) · BV-HEX-DOC (A2e, dò SQL) |
| Không lộ chéo loại | BV-LOAI-DOC (A2f) · VS-LUU-LOAI-SAI (A2c) · VS-XOA-MOI-LOAI (A2o2) · VS-DS-MOI-LOAI (A2a) |
| Mã lạ → 404, không dòng mồ côi | BV-KHONG-THAY-GHI (A2n) · BV-KHONG-THAY-XOA (A2n) |
| Thay ảnh (upsert) | BV-GHI-DE (A2h) |
| Tiêu đề đọc công khai | BV-NOSNIFF (A2c) · BV-NHO-LAU (A2c) · VS-DOC-PHAI-DANG-NHAP (A2c) |
| Kho lỗi → 503 / danh sách vẫn trả | BV-503-DOC (B3) · BV-DS-NUOT-LOI (B4) |
| Danh sách không đọc byte ảnh | BV-DS-DOC-DU-LIEU (B1) |
| `anh` ở 4 danh sách | BV-NAP-DS-ANH (A2a) · VS-NAP-TAT-CA-LOAI-SAI (A2g) · BV-GIFT-DS-ANH (A2a) · BV-GIFT-TAT-CA-ANH (A2g) · VS-HANG-LOAI-SAI (A2g) · BV-NHOM-GAN (A2b nhom) |
| Xoá nhóm xoá ảnh cùng giao dịch | BV-NHOM-XOA-ANH (A7b) · BV-XOA-THEO-MA (A7b) |
| Bước 071 | BV-071-BANG (A1a) · BV-071-CHECK (A1c) · VS-071-KHOA-CHINH (A1b) |
| Sao lưu | BV-SAO-LUU-LIET-KE (A1f) · BV-SAO-LUU-LY-DO (A1h) |
| Ô ảnh / biểu tượng / tab | BV-UI-BIEU-TUONG-NAP (A4a) · BV-UI-BIEU-TUONG-MAC-DINH (A4c) · BV-UI-ANH-TAB (A7f) · BV-UI-CHI-CHU-CHON (A3b) · BV-UI-CHI-CHU-XOA (A3b) · BV-UI-XOA-MAY-CHU (A3j) |
| `anhTheApi` | VS-UI-TAI-SAI-CO (A3d) · BV-UI-API-PUT (A3e) · VS-UI-API-DUONG-GIFT (A3e) |
| Ba màn Cài đặt | VS-UI-NAP-LOAI · BV-UI-NAP-DOI-ANH · VS-UI-NAP-AI-CUNG-SUA · VS-UI-GIFT-LOAI · BV-UI-GIFT-DOI-ANH · VS-UI-GIFT-AI-CUNG-SUA · VS-UI-HANG-LOAI · BV-UI-HANG-DOI-ANH · VS-UI-HANG-AI-CUNG-SUA (A3f / A3g / A3h) |
| Màn Bán hàng | BV-UI-BH-NAP-ANH (A4e) · BV-UI-BH-GIFT-ANH (A4f) · BV-UI-BH-HANG-ANH (A4g) · BV-UI-BH-THE-ANH (A4g) · BV-UI-BH-TAB-ANH (A7g) · BV-UI-BH-TAI-NHOM (A7g) |

Đột biến ĐÃ BỎ vì tương đương: `VS-NHOM-XOA-ANH-LUON` (bỏ `if (r.changes)` quanh `xoaTheoMa`) — khi nhóm còn món, giao dịch trả `{ huy: true }` và hoàn tác nên xoá thừa không có tác dụng; A7c vẫn xanh đúng.
Lần chạy đầu có 5 đột biến SỐNG (BV-HEX-DOC, VS-XOA-MOI-LOAI, VS-DS-MOI-LOAI, BV-UI-XOA-MAY-CHU, BV-UI-API-PUT) → thêm ca A2o2, dòng canh chéo loại, dò SQL ở A2e, A3i–A3k, ép PUT / DELETE ở A3e; chạy lại 61/61 BẮT.

## Vòng sửa 1 (sau /ra-soat lần 1 — KHÔNG ĐẠT)
Báo cáo soát (chép tóm tắt; người soát tự chế 16 đột biến, 9 SỐNG): lỗi 1 K3 — A7g chỉ dò chuỗi, đổi khoá / bộ lọc bản đồ ảnh nhóm (`BanHangMoi.jsx:117`) vẫn xanh; lỗi 2 K3+K1 — chú thích "bộ đọc thân đứng SAU xác thực + quyền" không ca nào khoá (đảo `...chuQuan, nhanAnh` vẫn xanh); lỗi 3 K4 — màn Kho đọc nhóm từ `server/kho/duLieu.js:69` (không có `anh`), không từ `GET /products/nhom`; lỗi 4 K1 — tên ca SL2 ở thu_NHUCAU1 còn nói "không đổi"; lỗi 5 — chưa ghi `cong.js chay` / soát bảo mật. Nghiệm thu: A1–A4 có bằng chứng; A5 thiếu `cong.js chay` + soát bảo mật (làm ở bước sau); A6 chờ chủ quán thử tay; A7 thiếu ô tải ảnh trong Kho (Câu hỏi 2).
Đã sửa:
- Ca A2j2 (3 vai × 4 loại): thân QUÁ trần mà không quyền → 401 / 403, KHÔNG 413. Đột biến VS-THU-TU-CONG-DOC-THAN (đảo thứ tự) → đỏ A2j2.
- Ca A7h: CHẠY đúng biểu thức dựng bản đồ ảnh nhóm lấy từ `BanHangMoi.jsx` (khoá = mã nhóm, bỏ nhóm không ảnh). Đột biến VS-UI-BH-BAN-DO-KHOA-TEN · VS-UI-BH-BAN-DO-BO-LOC · VS-UI-BH-BAN-DO-CAT-RONG → đỏ A7h. Chạy lại 4 đột biến mới: BẮT 4/4 (tổng 65).
- thu_NHUCAU1 SL2: tên ca nói đúng "đúng 4 bảng". `anhThe.js` `kemAnh`: bỏ tham số `idCua` không ai dùng.
- thu_ANHTHE1: 176 ca xanh; đỏ trên gốc (6 đạt · 16 hỏng) ở `bang_chung_do.txt`, `SỐ CA` cập nhật 176.
- Câu hỏi 2 bổ sung (lỗi 3): nếu thêm `Kho/DanhSachMon.jsx` vào Phạm vi thì CHƯA đủ — hộp sửa nhóm đọc `dl.nhom_mon` (`DanhSachMon.jsx:43`) từ `/kho`, câu `SELECT` ở `server/kho/duLieu.js:69` không có `anh`; cần thêm file đó vào Phạm vi (kèm `anh` qua `anhThe.kemAnh`) HOẶC cho màn đọc thêm `GET /products/nhom`. Đề xuất: cách thứ hai (không đụng `server/kho/`).
## Phát hiện (ngoài việc, không sửa)
- `OAnhThe` vẽ `<img>` không có `onError`, và `HangThe.jsx` giữ `anhDoi` ghi đè `h.anh` tới khi tải lại trang: máy khác đổi ảnh hạng thì màn này hiện ảnh vỡ tới khi tải lại. Nhẹ, không tiền.
- Dòng băm phiên bản ảnh là bản sao thứ 5 (`products.js:464`, `nhuCau.js:141`, `am-thanh.js:79`, `anhNguyenLieu.js:16`, `anhThe.js`) — gom về `anhMon.js` là việc dọn riêng.
- Ca K5 chỉ phủ `/api/kh/goi-nap`, chưa phủ `/api/kh/menu` / đường hạng của khách (hai nơi này không đổi trong việc này).

## Soát bảo mật
(Lần 1 — subagent độc lập, chỉ đọc; số lỗi trước lọc: 0, sau lọc: 0 → không cần bước lọc báo nhầm. Báo cáo chép nguyên văn:)

Không tìm thấy lỗ hổng.

Đã đọc `git diff 229e0bea^ HEAD` (bỏ `client/dist`): `server/utils/anhThe.js`, `server/nang_cap/071_anh_the.js`, bốn route gắn `gan(...)` (`goi-nap`, `gift-card`, `tiers`, `products`), `backup.js`, `AnhMon.jsx`, `BanHangMoi.jsx`, ba màn Cài đặt, `client/src/utils/api.js`; cũng đọc `loaiAnh` ở `server/nd/tinh.js:54-60`, `checkPermission` ở `server/middleware/auth.js:101-126`, nơi gắn router ở `server/index.js`.
- Ai được PUT/DELETE ảnh: chỉ `[authenticate, checkPermission('chi_chu_quan')]` (`anhThe.js:38`, 39, 52); chỉ `role === 'owner'` đi qua; phần mới không cấp quyền này cho vai trò nào. Cùng mẫu ảnh nhu cầu (NHU-CAU-1) và `kh/quay.js:58`.
- Thứ tự giới hạn thân và xác thực: `nhanAnh` đứng SAU `authenticate` + `checkPermission`; `express.json` toàn cục 5 MB (`index.js:81`) có từ trước, thuộc loại DoS bị loại.
- Content-Type / XSS: `kieu` chỉ lấy từ `loaiAnh(req.body)` trên byte thật (png / jpeg / webp), bỏ Content-Type khai; SVG / HTML bị 400; GET trả đúng `kieu` + `X-Content-Type-Options: nosniff` (`anhThe.js:66`).
- SQL: mọi câu dùng tham số `?`; id GET khớp `^\d+$`, phiên bản khớp `^[0-9a-f]+$`.
- Nhầm loại / id: `loai` lấy từ hằng số khi gắn route; khoá chính `(loai, ma)` + `CHECK(loai IN …)`; `tim` kiểm dòng gốc tồn tại trước khi ghi; GET công khai lọc theo `loai`, `ma`, `phien_ban`.
- GET công khai chỉ lộ byte ảnh (phải khớp hash 12 hex); danh sách (kèm hash) sau `authenticate`.
- App KH: không có route mới ở `/api/kh`; `dsGoiBat` dùng chung với App KH giữ nguyên.
- Thông báo lỗi: ghi dùng `loiGhi`, đọc dùng `loiMayChu`; câu 4xx cố định tiếng Việt + mã. (`tiers.js` có sẵn `res.status(500).json({ error: err.message })` ở GET `/` — có từ trước, ngoài phần thêm.)
- Xoá nhóm: `xoaTheoMa` cùng giao dịch (`products.js:423-425`). Không đụng tiền / giá / điểm / SĐT / webhook. Client: không `dangerouslySetInnerHTML`; mã nhóm trong URL qua `encodeURIComponent`.

SOÁT BẢO MẬT: ĐẠT

## Vòng sửa 2 (sau /ra-soat vòng 2 — KHÔNG ĐẠT, chỉ lỗi NHẸ loại K3; LUAT §6.5: làm vòng sửa ngay, không hỏi chủ quán)
Báo cáo vòng 2 (tóm tắt): cả 5 sửa vòng 1 đúng; tự chế ~41 đột biến, 12 SỐNG, đều nhẹ, không lỗi trong mã chạy thật. Nghiệm thu: A1–A4 ĐẠT; A5 còn `cong.js chay`; A6 chờ chủ quán; A7 thiếu ô tải ảnh nhóm ở Kho (Câu hỏi 2). P1 dist ĐẠT. K4/K5 không thấy lỗi.
Đã sửa đúng các lỗi người soát nêu:
- Lỗi 1 — đường GHI lỗi kho chưa có ca: thêm B5 (PUT + DELETE × 4 loại, kho mất kết nối → 503 KHO_MAT_KET_NOI) và B5b (lỗi lạ → 500 LOI_MAY_CHU, không lộ lời lỗi máy). Đột biến BV-GHI-LOI-TU-CHE (hai chỗ `loiGhi` thành `res.status(500).json({ error: err.message })`) → đỏ B5.
- Lỗi 2 — HangThe xoá ảnh: thêm ca A3g2 (3 màn: xoá ảnh dòng 1 → về không ảnh, dòng 2 giữ). Đột biến VS-UI-HANG-XOA-ANH-HIEN-LAI (`anhDoi[h.id] ?? h.anh`) → đỏ A3g2 HangThe. (Hạng chưa có id: ô ảnh bị khoá bằng `h.id &&` — chưa ca riêng.)
- Lỗi 5 — số cũ: tiêu đề bảng đột biến, "163 ca", dòng SL2 ở `bang_chung_do.txt`, đỏ trên gốc của thu_ANHTHE1 (6 đạt · 18 hỏng) và `SỐ CA` 181 đã cập nhật.
- thu_ANHTHE1: 181 ca xanh; đột biến mới BẮT 2/2 (tổng 67 lúc đó; sau đó thêm VS-UI-AN-MON-NHAP-API → 68, BẮT A3z).
KHÔNG sửa (nhẹ, ghi lại — CHƯA KIỂM): (a) trạng thái `dang` của ô ảnh (khoá khi đang gửi, mở lại ở `finally`), `e.target.value = ''`, `baoXong` — bộ hook giả lập của bài thử không vẽ lại nên không thấy; (b) `onError` của `AnhTab` / `AnhMon` (ảnh lỗi → hình ly) và `.catch` ở `BanHangMoi.jsx:117` — dựng tĩnh (renderToStaticMarkup) không bắn sự kiện; (c) đột biến tương đương: `co` = 0 ở lời đáp PUT, bỏ `encodeURIComponent` (mã nhóm dạng `nm_xxxxxx`), cỡ `<img>` tab (CSS ghi đè). `OAnhThe` loại `nhom` và `anhTheApi` nhóm hiện chưa màn nào gắn (chờ Câu hỏi 2 — không phải code chết vĩnh viễn). `LOAI[...].goc` chép tay đường gắn router từ `server/index.js` (đổi chỗ gắn thì đường `anh` sai mà không báo; ca A2c đọc lại bằng đúng đường trả ra nên bắt được ở bài thử, không bắt ở app thật).
Ngân sách: phiếu ~180 dòng code + ~250 dòng thử; thực tế `server/` + `client/src/` +218 / −18 (14 file), `thu_ANHTHE1.js` ~500 dòng — vượt phần thử vì 4 loại × ~15 ca cùng khuôn (K4) và hai bài dựng giao diện thật; đã nêu ở `ke_hoach.md`.
Đột biến mới vòng sửa 2: BV-GHI-LOI-TU-CHE · VS-UI-HANG-XOA-ANH-HIEN-LAI.

## Thử tay cho chủ quán (A6 — điện thoại, 3 thao tác)
1. Vào Cài đặt › Gói nạp (hoặc Gift card, hoặc Hạng thẻ) bằng tài khoản chủ quán: bấm ô tròn cạnh một dòng → chọn một ảnh → ô đổi thành ảnh; bấm "Xoá ảnh" → về biểu tượng mặc định. Đăng nhập tài khoản quản lý: ô chỉ xem, không bấm được.
2. Vào Bán hàng › tab Nạp tiền / Gift card / Thẻ thành viên: thẻ hiện đúng ảnh vừa đặt (chưa đặt → ví / quà / thẻ), bấm thẻ vẫn chạy như cũ.
3. Chỉ sau khi chủ quán trả lời Câu hỏi 2 (thêm ô tải ảnh nhóm ở Kho) mới thử được ảnh ở tab nhóm.
Nhắc thứ tự gộp: việc này chỉ GỘP sau KHO-CHAM-1 (PR #173) — ảnh 200 KB lớn qua Turso cần bản đã sửa ô lớn không treo; máy không kiểm được (bài thử chạy kho file cục bộ).

## Bài học
- KHOÁ 1 (đã làm, `thu_ANHTHE1.js` A3z): `AnhMon.jsx` KHÔNG được nhập `utils/api` / `Kho/anh` — ba bài cũ (thu_ANHMON1 H7/H11, thu_GIAODIEN4 D2, thu_HUONGDANPHA1) dựng riêng file này bằng esbuild và vỡ vì `import.meta.env`. Ô ảnh nhận `api` từ màn cha; thu nhỏ + gửi ở `anhTheApi.tai` (nhập lười). Ca đỏ: đột biến đưa lại `import { anhTheApi } from '../../utils/api'` làm A3z đỏ.
- KHOÁ 2 (đã làm, A2j2 + đột biến VS-THU-TU-CONG-DOC-THAN): câu "bộ đọc thân đứng SAU xác thực + quyền" phải có ca "không quyền + thân QUÁ trần → 401/403, không 413".
- KHOÁ 3 (đã làm, A7h): bài giao diện chỉ dò chuỗi nguồn không bắt được đột biến "đổi khoá / bộ lọc" — chạy chính biểu thức lấy ra từ nguồn (`new Function`) và so với kết quả tay.
- KHOÁ 4 (đã làm, B5 / B5b): hàm mới có cả đọc lẫn ghi thì liệt kê nhánh LỖI của từng đường (kho mất kết nối, lỗi lạ), không chỉ GET.
- NGUYÊN TẮC 1 (đề xuất cho chat soát, KHUON_LOI.md K3): bộ hook giả lập không vẽ lại thì trạng thái `useState` (`dang`, `hong`) vô hình với bài thử — phải có ca chạy hai lượt vẽ hoặc ghi thẳng "CHƯA KIỂM". Sau mỗi vòng sửa cập nhật MỌI chỗ ghi con số (tiêu đề bảng đột biến, tên ca trong `bang_chung_do.txt`) — K1.
- NGUYÊN TẮC 2 (đề xuất, K4): hai đường dữ liệu cùng một danh sách (màn Kho đọc nhóm ở `server/kho/duLieu.js:69`, quầy đọc `GET /products/nhom`) — khi thêm trường cho danh sách, grep MỌI nguồn trả danh sách đó.
- BỎ: stop-hook đòi `git fetch --unshallow` khi mở từ bản chụp cũ (đã có trong skill bước 1.3); người gác chặn lệnh ghép `&&`/`;` sau lệnh chạy script — chỉ một lần/phiên, làm từng lệnh.

## Báo cáo 7 mục
```
VIỆC:        ANH-THE-1 — ảnh cho gói Nạp tiền, mệnh giá Gift card, hạng thẻ, nhóm món
ĐÃ SỬA:      server/nang_cap/071_anh_the.js (bảng pos_anh_the) · server/utils/anhThe.js (luật một chỗ: gan / kemAnh / xoaTheoMa) ·
             server/routes/{goi-nap,gift-card,tiers,products}.js (gọi anhThe.gan + danh sách kèm `anh`; products.js xoá nhóm xoá ảnh cùng giao dịch) ·
             server/routes/backup.js (BANG_KHONG_XUAT_EXCEL 3 → 4 bảng, lý do ghi cạnh) · client/src/pages/BanHang/AnhMon.jsx (OAnhThe, AnhTab, BieuTuongThe) ·
             client/src/utils/api.js (anhTheApi) · client/src/pages/CaiDat/{GoiNap,GiftCard,HangThe}.jsx (ô ảnh tròn) · BanHangMoi.jsx (ảnh / biểu tượng ở thẻ + tab nhóm) ·
             banHang.css · client/dist (build lại) · bài cũ: thu_SAOLUU2 / thu_NHUCAU1 / thu_KHOGON2 / thu_ANHMON1 (danh sách 3 → 4 bảng, vẫn so BẰNG)
BÀI THỬ:     cong_cu/thu_ANHTHE1.js 181 ca — chạy trên gốc 61ff649b → ĐỎ (6 đạt · 18 hỏng: no such table pos_anh_the…); bốn bài cũ đỏ trên gốc ở bang_chung_do.txt; sau vá → XANH.
             dot_bien.py 68 đột biến BẮT 68/68 (đối chứng xanh); npm test + --day-du PASS 189 · FAIL 0 (1 cảnh báo cũ packages.js:196).
ĐÃ RÀ K4:    grep `anhThe.kemAnh|\.gan\(` → 4 danh sách quầy + 4 route ghi, đủ; DELETE FROM pos_nhom_mon → 1 chỗ (products.js:424) đã xoá ảnh cùng giao dịch;
             gói / hạng / mệnh giá xoá mềm → ảnh giữ, không mồ côi; fetch trần → 0 chỗ mới; nguồn trả danh sách nhóm thứ hai (server/kho/duLieu.js:69) → ghi Câu hỏi 2.
CHƯA KIỂM:   A6 thử tay trên điện thoại (3 thao tác ở mục "Thử tay"); ô tải ảnh nhóm trong hộp sửa nhóm của Kho (A7 — DanhSachMon.jsx + duLieu.js ngoài Phạm vi, chờ Câu hỏi 2);
             giao diện thật trong trình duyệt (chỉ dựng bằng esbuild / hook giả); trạng thái `dang`, `onError` (xem Vòng sửa 2); Turso thật với ảnh 200 KB và thứ tự gộp sau KHO-CHAM-1;
             vòng soát thứ 3 chưa chạy — còn lại chỉ lỗi nhẹ đã sửa ở vòng sửa 2 (chat soát thay nếu chủ quán muốn).
GIT:         xem dòng `git log --oneline -2` bên dưới
BÀI HỌC:     KHOÁ 4 · NGUYÊN TẮC 2 · BỎ 1 — chi tiết ở ## Bài học phía trên

NGHIỆM THU:
A1 bảng pos_anh_the + sao lưu     — thu_ANHTHE1 A1a–A1h; bốn bài cũ SAOLUU2 D2e–h / NHUCAU1 SL2 / KHOGON2 B5a / ANHMON1 G5
A2 ghi / đọc / quyền / trần       — A2a–A2o2 × 4 loại, A2j2, B1–B5b
A3 ô ảnh ở 3 màn Cài đặt           — A3a–A3k, A3g2, A3z (dựng thật bằng esbuild + hook giả)
A4 ảnh / biểu tượng ở Bán hàng     — A4a–A4d (dựng thật), A4e–A4h (mẫu nguồn)
A5 bài thử đỏ / đột biến / cổng    — bang_chung_do.txt, dot_bien.py 68, npm test + --day-du, soát bảo mật ĐẠT, cong.js chay (dòng dưới)
A6 thử tay                          — THIẾU (chờ chủ quán; 3 thao tác ở trên)
A7 ảnh nhóm món                     — máy chủ + tab Bán hàng ĐẠT (A7a–A7h); ô tải ảnh trong Kho THIẾU (Câu hỏi 2)
```

## Cổng PR (`node tu_chay/cong.js chay . 229e0bea^ HEAD viec/ANH-THE-1`, đứng ở 4d1fd267, cây sạch)
· CẢNH BÁO A16: `cong_cu/thu_ANHTHE1.js` chạy trên gốc in 24 ca ≠ 181 ca ở head — bài dừng sớm trên gốc (không có bảng `pos_anh_the`, 6 đạt · 18 hỏng) nên cảnh báo này bình thường; số ca 181 đã ghi ở `bang_chung_do.txt`.
✓ CỔNG CHẠY ĐẠT
SOÁT LẦN CUỐI: /ra-soat vòng 1 (5 lỗi) và vòng 2 (chỉ lỗi nhẹ) đã sửa ở vòng sửa 1 và 2; vòng soát thứ 3 chưa chạy — chat soát thay nếu muốn.
GIT: xem `git log --oneline -2` ở lượt đẩy cuối.

HEAD ĐÃ KIỂM: 4d1fd267

## Làm tiếp 07.12 — phần ô ảnh nhóm ở Kho (A7, Câu hỏi 2 đã trả: phương án 2)
- Đối chiếu bản chụp: nhánh `viec/ANH-THE-1`, cây sạch; HEAD `d853ff5` = FETCH_HEAD `d853ff5` (hook mở phiên đã kéo `229e0be → d853ff5`). Ba dòng log:
  ```
  d853ff5 ANH-THE-1: chat ban 48 build lai client/dist sau ghep main b121eaed (het dau xung dot)
  8d9da01 Ghep main b121eaed vao viec/ANH-THE-1 — con xung dot, may go:  (+ client/dist: build lai)
  97091d3 PHIEU: ANH-THE-1 — them DanhSachMon.jsx vao Pham vi, tra loi Cau hoi 2 (phuong an 2)
  ```
- Đã đọc: `client/src/pages/Kho/DanhSachMon.jsx:117-138` (hộp sửa nhóm, `nhomSua` dòng 59, nhóm lấy từ `dl.nhom_mon` dòng 43 — không có `anh`);
  `server/routes/products.js:296-301` (`GET /products/nhom` trả `ma` + `anh`, không `id`); `BanHangMoi.jsx:117` (biểu thức dựng bản đồ ảnh nhóm — chép đúng khuôn);
  `AnhMon.jsx:72-99` (`OAnhThe`); `HangThe.jsx:115` (khuôn ô ảnh: `laChu = user?.role === 'owner'`).

### Tiến độ phần ô ảnh nhóm ở Kho
- `client/src/pages/Kho/DanhSachMon.jsx` (+10 / −3): đọc `GET /products/nhom` mỗi khi `dl` đổi → bản đồ mã nhóm → ảnh (đúng biểu thức của `BanHangMoi.jsx:117`; lỗi → `baoLoiTu`, ô hiện hình ly);
  hộp sửa nhóm (`nhomSua` — nhóm ĐÃ có mã, không phải nhóm cố định) có `<OAnhThe loai="nhom" ma={mã nhóm}>`; `laChu = user?.role === 'owner'` (như HangThe); đổi / xoá xong cập nhật bản đồ.
  "+ Nhóm mới" không có ô ảnh (chưa có mã). Nhóm cố định Topping mở hộp `ToppingToiDa` — không ô ảnh (tab Topping ở Bán hàng là tab riêng `NHOM_TOPPING`, không vẽ `AnhTab`, `BanHangMoi.jsx:411-431`).
- `client/dist` build lại. Bài thử: `thu_ANHTHE1.js` +6 ca (A7i–A7n) → 187 ca; đỏ trên gốc d853ff5 (182 đạt · 5 hỏng) ở `bang_chung_do.txt`, `SỐ CA` 181 → 187.
- Đột biến mới (8, BẮT 8/8; cả bộ 76/76, đối chứng XANH 187 · 0):
  | Chỗ vá | Đột biến (ca bắt) |
  |---|---|
  | Ô ảnh có trong hộp sửa nhóm | BV-KHO-O-ANH-NHOM (A7i) · VS-KHO-MA-SAI (A7i) |
  | Ảnh đọc từ GET /products/nhom, khoá = mã | BV-KHO-DOC-ANH-NHOM (A7n) · VS-KHO-BAN-DO-KHOA-TEN (A7i) |
  | Chỉ chủ quán đổi | VS-KHO-ANH-NHOM-AI-CUNG-SUA (A7l) |
  | Đổi / xoá ảnh cập nhật đúng nhóm | BV-KHO-DOI-ANH (A7k) · VS-KHO-DOI-ANH-XOA-NHOM-KHAC (A7k) |
  | Nhóm mới không ô ảnh | VS-KHO-O-ANH-CA-NHOM-MOI (A7m) |
  Đột biến tương đương, không thêm: bỏ `.filter((g) => g.anh)` ở DanhSachMon (nhóm không ảnh → `null` → `?? null` vẫn null).
- `npm test -- --day-du`: lần đầu PASS 191 · FAIL 3 (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2 — `fatal: bad revision cbbb809`: kho NÔNG, phiên mở từ bản chụp).
  Truy nguyên (K2): `git rev-parse --is-shallow-repository` = true, `cbbb809` không có trong kho → `git fetch -q --unshallow origin viec/ANH-THE-1` (chỉ tải lịch sử) → PASS 194 · FAIL 0 · CẢNH BÁO 1 (cũ: `packages.js:196`).
- Không chạy `/ra-soat` vòng 3 và soát bảo mật lại cho phần này: lời dặn của chat bàn 48 chỉ gồm bài thử + npm test + --day-du + cổng rồi push, dừng (đã dùng 2/3 vòng soát; phần này chỉ ở màn, gọi lại hai cửa máy chủ đã soát bảo mật ĐẠT). Chat soát thay nếu muốn.

### Nghiệm thu A7 (cập nhật)
A7 ảnh nhóm món — máy chủ + tab Bán hàng (A7a–A7h) + ô tải ảnh trong hộp sửa nhóm ở Kho (A7i–A7n, dựng thật bằng bộ hook giả): ĐỦ bằng chứng máy. Thử tay: Kho › Món & công thức › ✎ một nhóm → bấm ô tròn → chọn ảnh → Bán hàng thấy ảnh ở tab nhóm.

## Cổng PR lần 2 (`node tu_chay/cong.js chay . b121eaed HEAD viec/ANH-THE-1`, mốc do chat bàn 48 đưa)
- Lần 1 (đứng ở 9b4a2228, cây sạch): `✗ [A16] … "SỐ CA cong_cu/thu_ANHMON1.js: 80" ≠ 81 ca ở head` · `✗ [A16] … "SỐ CA cong_cu/thu_NHUCAU1.js: 146" ≠ 147 ca ở head` · `✗ CỔNG ĐỎ (CHẠY) — 2 lý do`.
  Nguyên nhân: ghép main b121eaed (8d9da01b) đem vào hai bài này một ca mới của QUYEN-RA-1 mỗi bài. Chạy lại cả hai phía (gốc 61ff649b vẫn đỏ ở G5 / SL2 của việc này; head xanh 81 / 147), chép vào `bang_chung_do.txt` (852e0125).
- Lần 2 (đứng ở 852e0125, cây sạch):
  · CẢNH BÁO A16: `cong_cu/thu_ANHTHE1.js` chạy trên gốc in 24 ca ≠ 187 ca ở head — bài dừng sớm trên gốc (không có bảng `pos_anh_the`), bình thường.
  ✓ CỔNG CHẠY ĐẠT

## Bài học (phần ô ảnh nhóm ở Kho)
- NGUYÊN TẮC 1 (đề xuất cho chat soát, KHUON_LOI.md K7): ghép main vào nhánh việc → bài cũ trong `bang_chung_do.txt` có thể đổi số ca → cổng A16 đỏ. Chat / máy ghép main chạy luôn `python3 viec/<MÃ>/dot_bien.py --so-ca <mốc>` và chép lại `SỐ CA` trước khi giao (lần này tốn một lượt cổng ~12 phút).
- NGUYÊN TẮC 2 (đề xuất, K2): `npm test` đỏ ở bài đọc lịch sử git (`fatal: bad revision`) → kiểm `git rev-parse --is-shallow-repository` trước khi nghi mã. Bước 1.3 của `/lam-viec` chỉ tự tải thêm lịch sử khi lệch hai phía; kho nông mà không lệch thì vẫn rơi vào đây.
- BỎ: người gác chặn lệnh ghép script + `git commit` và vòng `until` — làm từng lệnh, chờ bằng thông báo nền.

## Báo cáo 7 mục (phần ô ảnh nhóm ở Kho — làm tiếp 07.12)
```
VIỆC:        ANH-THE-1 — ảnh cho Nạp tiền · Gift card · Thẻ thành viên · Nhóm món (phần còn lại: ô ảnh nhóm ở Kho, A7)
ĐÃ SỬA:      client/src/pages/Kho/DanhSachMon.jsx — đọc GET /products/nhom → bản đồ mã nhóm → ảnh; hộp sửa nhóm có <OAnhThe loai="nhom" ma={mã}>,
             chỉ chủ quán đổi, đổi / xoá cập nhật đúng nhóm; nhóm mới không ô ảnh · client/dist build lại · cong_cu/thu_ANHTHE1.js +6 ca (A7i–A7n) ·
             viec/ANH-THE-1/dot_bien.py +8 đột biến
BÀI THỬ:     thu_ANHTHE1 trên gốc d853ff5 → ĐỎ 182 đạt · 5 hỏng (A7n, A7i, A7j, A7k, A7l); sau vá → XANH 187 · 0. Đột biến 76/76 BẮT (8 mới), đối chứng XANH.
             npm test -- --day-du: PASS 194 · FAIL 0 · CẢNH BÁO 1 (cũ packages.js:196). Cổng: ✓ CỔNG CHẠY ĐẠT (mốc b121eaed).
ĐÃ RÀ K4:    grep "OAnhThe" client/src → 4 chỗ dùng (GoiNap, GiftCard, HangThe, DanhSachMon), đủ 4 loại; grep "products/nhom'" → BanHangMoi + DanhSachMon cùng
             một biểu thức bản đồ; nhóm cố định Topping không vẽ ảnh tab (BanHangMoi.jsx:411-431) → không cần ô; SanPham "Tạo nhóm mới" chưa có mã → không ô.
CHƯA KIỂM:   thử tay trên điện thoại (Kho › Món & công thức › ✎ nhóm → bấm ô tròn → chọn ảnh → Bán hàng thấy ảnh ở tab nhóm; cùng A6 cho 3 màn Cài đặt);
             giao diện thật trong trình duyệt (chỉ dựng bằng hook giả); tải lại bản đồ ảnh khi `dl` đổi (deps [dl]) — bộ hook giả không đổi `dl` nên không ca;
             /ra-soat vòng 3 và soát bảo mật lại cho phần này KHÔNG chạy (lời dặn chat bàn 48 không có; phần này chỉ ở màn, dùng lại hai cửa đã soát ĐẠT) — chat soát thay;
             Turso thật với ảnh 200 KB — chỉ gộp sau KHO-CHAM-1.
GIT:         852e0125 ANH-THE-1: SO CA thu_ANHMON1 81 / thu_NHUCAU1 147 sau ghep main (cong A16)
             9b4a2228 ANH-THE-1: bang chung do d853ff5 + SO CA thu_ANHTHE1 187
BÀI HỌC:     KHOÁ 0 · NGUYÊN TẮC 2 · BỎ 1 — chi tiết ở ## Bài học (phần ô ảnh nhóm ở Kho) phía trên

NGHIỆM THU:
A1–A5  như báo cáo trước (bằng chứng ở trên) + cổng ĐẠT lần này
A6     THIẾU — chờ chủ quán thử tay
A7     ĐỦ bằng chứng máy: máy chủ + tab Bán hàng A7a–A7h; ô tải ảnh nhóm ở Kho A7i–A7n
```

HEAD ĐÃ KIỂM: 852e0125

## Chat POS bàn 48 — ghép main + gộp
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 4630fb81
