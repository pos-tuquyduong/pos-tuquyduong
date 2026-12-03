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
