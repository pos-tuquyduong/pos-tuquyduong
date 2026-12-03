# DOI-DIEM-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (03.12.2026)
- Nhánh: `viec/DOI-DIEM-1` · cây sạch · `git fetch origin viec/DOI-DIEM-1` được.
- HEAD = `9835d23` · FETCH_HEAD = `9835d23` (bằng nhau → không kéo).
- `git log --oneline -3`:
  ```
  9835d23 PHIEU: DOI-DIEM-1 — doi diem lay qua: qua hien vat, doi o quay + PIN, mot ham doi chung, het han hoan diem (Opus, cho duyet ke hoach — chat duyet thay theo DUYET-MAU-0312) — chu quan duyet mau 03.12 14:40 — chat ban 45
  883f237 Merge pull request #140 from pos-tuquyduong/viec/BAO-MAT-POS-2
  e92ff18 Merge pull request #139 from pos-tuquyduong/viec/KHO-SUA-LOAT-2
  ```
- Có commit `PHIEU: DOI-DIEM-1` → đi tiếp.

## Bước 2–3 — đọc + kế hoạch
- Kế hoạch: `viec/DOI-DIEM-1/ke_hoach.md`. Phiếu dặn **Chờ duyệt kế hoạch** → DỪNG sau bước 3.
- Kế hoạch có 3 câu hỏi mới (mục `## Câu hỏi` dưới) — chat hỏi chủ quán trước khi duyệt.

## Làm tiếp (tiep) — bước 1, 03.12.2026
- HEAD = `faf892c` · FETCH_HEAD = `faf892c` (bằng nhau → không kéo; hook mở phiên đã kéo e9a8da5 → faf892c).
  ```
  faf892c PHIEU: DOI-DIEM-1 — chat duyet thay theo DUYET-MAU-0312: duyet ke hoach e9a8da52 (Q1-Q5 co) + App doi voucher khong can PIN (chu quan 15:57) — chat ban 45
  e9a8da5 DOI-DIEM-1: ke hoach (cho duyet) + trang thai buoc 1-3, 5 cau hoi
  9835d23 PHIEU: DOI-DIEM-1 — doi diem lay qua: qua hien vat, doi o quay + PIN, mot ham doi chung, het han hoan diem (Opus, cho duyet ke hoach — chat duyet thay theo DUYET-MAU-0312) — chu quan duyet mau 03.12 14:40 — chat ban 45
  ```
- Kho nông → `git fetch -q --unshallow origin viec/DOI-DIEM-1` (chỉ tải lịch sử) để 3 bài cần `cbbb809` chạy được; `npm test` gốc: PASS 160 · FAIL 0.
- Kế hoạch: sửa mục Bản hẹn theo chủ quán 15:57 (App đổi voucher không PIN; 403 "Quà này đổi tại quầy").

## Câu hỏi (ĐÃ TRẢ LỜI ở phiếu, mục "Duyệt kế hoạch" 03.12 17:20 — Q1–Q5 = CÓ)
Xem `ke_hoach.md` mục 9 — nhắc lại ngắn:
- **Q1** Voucher đổi điểm đã dùng cho một đơn, đơn bị huỷ → voucher trả về ví (VOUCHER-2). Nếu sau đó voucher hết hạn mà chưa dùng lại → có hoàn điểm
  không? Đề xuất: **CÓ** (lúc hết hạn nó là "voucher đổi bằng điểm chưa dùng" — đúng B5; điểm KHÔNG hoàn lúc huỷ, như luật đang chạy).
- **Q2** `POST /loyalty/redeem` cũ: nhân viên (đăng nhập quầy) đang gọi được KHÔNG cần PIN → còn là đường vòng qua luật "khách nhập PIN".
  Đề xuất: nhân viên gọi cửa cũ cũng phải gửi PIN (khoá cửa vòng); cửa cũ bằng khoá dịch vụ (App cũ) giữ nguyên như D1/K5. Cần thêm
  `cong_cu/gia_lap/kich_ban.js` vào Phạm vi (giả lập đang gọi cửa cũ không PIN ở 3 chỗ) và coi 3 bài cũ `thu_P24.js`, `thu_P26a.js`, `thu_P26c.js`
  là bài sửa theo hành vi chủ quán đã duyệt (LUAT §6.8).
- **Q3** Quà hiện vật chưa nhận, quá hạn → hoàn điểm. Có cộng lại 1 vào ô "Còn" không (cái ly vẫn nằm ở quầy)? Đề xuất: **CÓ**.

- **Q4** Đối soát production (`cong_cu/gia_lap/bat_bien.js:207–219`, nạp ở `server/utils/doiSoat.js:19`) sẽ báo lệch giả cho đổi quà hiện vật và dòng hoàn
  điểm → cần thêm `cong_cu/gia_lap/bat_bien.js` + `server/routes/registrations.js` (`DAU_VET_KHACH`) vào Phạm vi.
- **Q5** B4: mã phiếu chữ + quét thẻ thành viên (QUET-1) mở hồ sơ, không thêm nhánh quét mã phiếu — đề xuất đồng ý.

## Soát kế hoạch (agent chỉ đọc, 03.12)
Ngoài phạm vi: chỉ `gia_lap/kich_ban.js` (Q2, đã nêu). Không có cách ngắn hơn rõ rệt. Ca thiếu: D2, D3 (đã thêm hàng), B4 quét (→ Q5).
Đường song song bị sót: `bat_bien.js` I8 + loại dòng điểm (→ Q4), `registrations.js` DAU_VET_KHACH (→ Q4), `donThu.js` nên dọn theo SĐT (đã sửa kế hoạch),
`orders.js:1208` (đã thêm). Các chỗ đọc `status <> 'available'` (giuCho.js:110, orders.js:1448, signup-codes.js:512, reports.js:339) coi `hoan_diem` như "đã
dùng" — an toàn.

## Ghi chú môi trường
- Hook dừng báo 3 bài (`thu_BH2`, `thu_SAOLUUDEM1`, `thu_NDAPI1`) đỏ vì kho NÔNG (`git rev-parse --is-shallow-repository` = true, thiếu commit `cbbb809`) —
  không do việc này (mới thêm file trong `viec/`). Chưa unshallow vì bước 1.3 chỉ cho khi lệch hai phía; sẽ xử lý ở bước 6 trước khi chạy `npm test`.

## Phát hiện
- `client/src/pages/Customers.jsx:247` `loyaltyApi` là `fetch` trần (màn cũ) — kế hoạch chuyển đổi quà sang `utils/api.js` nên sẽ bỏ được hàm này nếu
  không còn chỗ gọi (hạ `NGUONG_FETCH` nếu số đếm giảm).
- Số dư điểm (`diemKhach.js` BALANCE_SQL) trừ dòng `redeem` vĩnh viễn trong khi dòng `earn` vẫn tự hết hạn → điểm đã đổi có thể bị "trừ hai lần" khi dòng
  earn cũ tới hạn. Ngoài phiếu (Cấm đổi cách tích điểm) — chỉ ghi lại.

## Bước 4–6 — bài thử, vá, kiểm (03.12.2026)
- Bài mới `cong_cu/thu_DOIDIEM1.js` — trên gốc 9835d23: ĐẠT 5 · HỎNG 46 · TỔNG 51; sau vá: ĐẠT 51 · HỎNG 0 (`bang_chung_do.txt`).
- 9 bài cũ sửa theo hành vi chủ quán ĐÃ duyệt (LUAT §6.8 — bản gốc của chúng ĐỎ trên code mới nên KHÔNG thuộc "## Bài thử cũ sửa"); bản mới
  mỗi bài đều ĐỎ trên gốc (`bang_chung_do.txt`, có dòng SỐ CA cho cả 10 bài):
  - `thu_P24.js` (+B3), `thu_P26a.js` (+C8a), `thu_P26c.js` (+L10): nhân viên đổi quà phải có PIN khách (Q2).
  - `thu_DOISOAT1.js` B0h, `thu_VOUCHER2.js` B2: đổi ở quầy qua `/loyalty/doi-qua` + PIN (Q2).
  - `thu_BAO1a.js`: khối đổi quà chuyển sang `components/DoiQua.jsx` (Customers 10 → 8 lời gọi báo, DoiQua ≥ 6).
  - `thu_GIAODIEN2.js` D3c: dấu khối đổi quà `doRedeem` → `<DoiQua`.
  - `thu_DOISOATNHANH.js`: câu I8 "loại dòng điểm lạ" nay có `'hoan_qua'` (Q4) — bài móc câu treo theo đúng chữ câu.
  - `thu_HOPDONG_KH.js`: v27 — 3 cửa quà gọi thật (THAN + `:id`), NGUON_MA thêm `utils/doiQua.js`, ca lỗi dò thêm.
- `npm test` + `node kiem_tra_truoc_khi_giao.js --day-du`: PASS 164 · FAIL 0 · CẢNH BÁO 1 (bánh cóc route ghi không qua loiGhi đếm 39 < 47 — có sẵn, không thuộc việc này).
- `NGUONG_FETCH` 20 → 19 (bỏ `loyaltyApi` fetch trần ở Customers.jsx).
- Lỗi tự bắt khi chạy `--day-du`: `bat_bien.js` I8 sập "no such table: pos_doi_qua" trên kho chưa có bảng (giả lập dựng tay; bước 050 bỏ qua khi
  chưa có kho quà) → I8 tự dò bảng (`coPhieu`), thiếu bảng thì mọi dòng `hoan_qua` LỆCH. `thu_gia_lap.js` 179/0 (trước sửa: 37 ca I8 SẬP).
- Ô "Còn" (rewards.js `conHopLe`): `" "` từng lọt qua `Number(" ") = 0` (K4 SO-LUONG-1) → chỉ nhận số hoặc chuỗi toàn chữ số; ca A1f.

## Chỗ vá → đột biến (`python3 viec/DOI-DIEM-1/dot_bien.py` — ĐỐI CHỨNG xanh 51/0; 25/25 BẮT)
| Chỗ vá | Đột biến (bài bắt) |
|---|---|
| doiQua PIN khách (B2) | BV-PIN-bo-kiem (B2a) · VS-PIN-chi-kiem-dang (B2a) |
| doiQua `con > 0` trong câu ghi (2b) | BV-CON-bo-dieu-kien (B2e) · VS-CON-doc-ngoai-cau (D1c) |
| doiQua đủ điểm trong câu INSERT (2c) | BV-DIEM-bo-kiem (B2c) · VS-DIEM-doc-truoc (CHƯA KIỂM — đua) |
| doiQua `ma_bam` (2a) | BV-BAM-bo-ca-hai (D1a) · VS-BAM-bo-unique (D1a) |
| hoanQuaHetHan đúng một lần | BV-HOAN-lap (B5d) · VS-HOAN-chi-loc-ngoai (CHƯA KIỂM — đua) |
| hoàn chỉ voucher `available` (B5e, Q1) | VS-HOAN-khong-kiem-available (B5e) |
| không hoàn voucher đang giữ (Q16) | BV-HOAN-bo-giu (B5g) |
| hạn `<` hôm nay | VS-HOAN-han-be-bang (B5a) |
| hiện vật hoàn → còn +1 (Q3) | BV-HOAN-bo-cong-con (B5d) |
| hoàn khi đọc (diemKhach) | BV-HOAN-bo-goi-khi-doc (B5b) · BV-HOAN-vi-hien-da-dung (B5c) |
| giaoQua | BV-GIAO-bo-chua-nhan (B4b) · BV-GIAO-bo-hoan-han (B4d) |
| /api/kh SĐT từ token, chỉ voucher | VS-APP-sdt-tu-than (C1b) · BV-APP-cho-hien-vat (B3b) |
| /loyalty/redeem cũ (Q2) | BV-REDEEM-khong-pin (Q2a) · VS-REDEEM-cho-hien-vat (K5b) |
| rewards ô Còn | VS-CON-number-tran (A1f) |
| bat_bien I8 (Q4) | BV-Q4-bo-hien-vat (Q4a) · BV-Q4-hoan-loai-la (Q4a) · VS-Q4-hoan-khong-soat (Q4b) |
| Settings ẩn trị giá khi hiện vật | BV-A2-luon-hien-tri-gia (A2b) |
- CHƯA KIỂM (K3): hai đột biến đua `VS-DIEM-doc-truoc`, `VS-HOAN-chi-loc-ngoai` chạy 3/3 lần đều SỐNG — kho thử cục bộ không xen hai yêu cầu
  giữa "đọc" và "giao dịch ghi"; không đếm là phép (tách `DOT_BIEN_DUA`). Chặn thật = điều kiện trong câu ghi + kiểm `changes` (bỏ hẳn thì bị bắt).
- `bat_bien` thiếu bảng `pos_doi_qua`: canh bằng `thu_gia_lap.js` (trước sửa 37 ca SẬP), không có đột biến riêng.
