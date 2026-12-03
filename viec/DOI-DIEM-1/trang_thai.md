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

## Chỗ vá → đột biến (`python3 viec/DOI-DIEM-1/dot_bien.py` — bảng cập nhật sau vòng sửa 2: ĐỐI CHỨNG 59/0; số BẮT ở mục "Sửa sau soát vòng 2")
| Chỗ vá | Đột biến (bài bắt) |
|---|---|
| doiQua PIN khách (B2) | BV-PIN-bo-kiem (B2a) · VS-PIN-chi-kiem-dang (B2a) |
| doiQua `con > 0` trong câu ghi (2b) | BV-CON-bo-dieu-kien (B2e) · VS-CON-doc-ngoai-cau (D1c) |
| doiQua đủ điểm trong câu INSERT (2c) | BV-DIEM-bo-kiem (B2c) · VS-DIEM-doc-truoc (CHƯA KIỂM — đua) |
| doiQua `ma_bam` (2a) | BV-BAM-bo-ca-hai (D1a) · VS-BAM-bo-unique (D1a) · VS-BAM-toan-bang (D1f) |
| doiQua trừ điểm trong MỘT giao dịch | VS-TX-commit-khi-thieu-diem (D1e) |
| doiQua chỉ tính điểm CÒN HẠN | BV-DIEM-tinh-ca-het-han (D1g) |
| dsQua `du_diem` biên `>=` | VS-DU-DIEM-bien (B2k) |
| hạn quà hiện vật theo valid_days | BV-HAN-hien-vat-30 (B2l) |
| hoanQuaHetHan đúng một lần | BV-HOAN-lap (B5d) · VS-HOAN-chi-loc-ngoai (CHƯA KIỂM — đua) |
| hoàn chỉ voucher `available` (B5e, Q1) | VS-HOAN-khong-kiem-available (B5e) |
| không hoàn voucher đang giữ (Q16) | BV-HOAN-bo-giu (B5g) |
| hạn `<` hôm nay | VS-HOAN-han-be-bang (B5a) |
| hiện vật hoàn → còn +1 (Q3) | BV-HOAN-bo-cong-con (B5d) |
| hoàn khi đọc (diemKhach) | BV-HOAN-bo-goi-khi-doc (B5b) |
| voucher hoàn điểm → VOUCHER_HET_HAN (voucherCode) | BV-HOAN-vi-hien-da-dung (B5c / B4g) |
| qua-da-doi trạng thái voucher | BV-B4-trang-thai-voucher (B4g) |
| giaoQua | BV-GIAO-bo-chua-nhan (B4b) · BV-GIAO-bo-hoan-han (B4d) |
| /api/kh SĐT từ token, chỉ voucher | VS-APP-sdt-tu-than (C1b) · BV-APP-cho-hien-vat (B3b) · BV-APP-doc-qua-khach-khac (C1f) |
| /loyalty/redeem cũ (Q2) | BV-REDEEM-khong-pin (Q2a) · VS-REDEEM-cho-hien-vat (K5b) |
| rewards ô Còn | VS-CON-number-tran (A1f) · BV-PUT-ghi-de-con (A1g) |
| bat_bien I8 (Q4) | BV-Q4-bo-hien-vat (Q4a) · BV-Q4-hoan-loai-la (Q4a) · VS-Q4-hoan-khong-soat (Q4b) |
| Settings ẩn trị giá khi hiện vật | BV-A2-luon-hien-tri-gia (A2b) |
| DoiQua: Quà chờ nhận luôn hiện · gửi PIN | BV-B4-cho-nhan-sau-nut (B4f) · BV-PIN-khong-gui (B2i) |
- CHƯA KIỂM (K3): hai đột biến đua `VS-DIEM-doc-truoc`, `VS-HOAN-chi-loc-ngoai` chạy 3/3 lần đều SỐNG — kho thử cục bộ không xen hai yêu cầu
  giữa "đọc" và "giao dịch ghi"; không đếm là phép (tách `DOT_BIEN_DUA`). Chặn thật = điều kiện trong câu ghi + kiểm `changes` (bỏ hẳn thì bị bắt).
- `bat_bien` thiếu bảng `pos_doi_qua`: canh bằng `thu_gia_lap.js` (trước sửa 37 ca SẬP), không có đột biến riêng.

## Soát vòng 1 (/ra-soat, agent độc lập — chép nguyên văn)

```
KHÔNG ĐẠT

Tóm tắt dễ hiểu: phần máy chủ đổi quà nhìn chung đúng và chặn đua tốt. Nhưng bài thử có một lỗ: mình dựng một đột biến làm sai số "Còn" của quà hiện vật mà bài thử vẫn XANH. Ngoài ra có 1 lỗi đua nhỏ ở màn sửa quà và vài chỗ chưa khớp nghiệm thu (B4, D2, D3). Cần sửa thêm một vòng.

LỖI TÌM ĐƯỢC:
1. cong_cu/thu_DOIDIEM1.js (cả bài) — **K3: bài XANH oan, đã đo.** Mình chép server/ ra scratchpad, đổi đúng một dòng ở server/utils/doiQua.js:138 thành `if (tru.changes !== 1) { await tx.commit(); return loi('KHONG_DU_DIEM'); }`. Hậu quả của đột biến: khách không đủ điểm đổi quà hiện vật thì số "còn" vẫn bị trừ 1 (doiQua.js:131 chạy trước câu trừ điểm). Chạy `node cong_cu/thu_DOIDIEM1.js --may-chu <bản sao>/server` → **ĐẠT 51 · HỎNG 0**.
   - Không có ca nào thử "hiện vật + thiếu điểm → còn giữ nguyên": B2c và D1d dùng voucher, còn D1c cho cả hai khách đủ điểm.
   - Kế hoạch mục 8 dòng B1 đã hứa ca "lỗi giữa chừng → không dòng nào (giao dịch)", và phiếu D2 ghi rõ đột biến "ghi ngoài giao dịch". Cả hai đều không có trong bài thử lẫn dot_bien.py.
   - Cách sửa: thêm ca "khách thiếu điểm đổi hiện vật còn 2 → 400 KHONG_DU_DIEM, còn vẫn 2" và đột biến commit-thay-rollback.
2. server/routes/rewards.js:117–140 (PUT) — **K4 / chặn đua.** Đầu hàm đọc `existing.con`, cuối hàm ghi lại `con=?` vô điều kiện, kể cả khi thân yêu cầu không gửi `con`.
   - Settings.jsx:440 `toggleReward` chỉ gửi `{is_active}`, nhưng vẫn ghi đè `con` bằng số đã đọc lúc đầu.
   - Nếu quầy đổi quà xen vào giữa lúc đọc và lúc ghi, số "còn" bị dựng lại +1 → kho quà đếm dư một món, có thể đổi vượt số quà thật.
   - Cách sửa: chỉ ghi `con` khi `b.con != null`, ví dụ `con = COALESCE(?, con)` và truyền null khi không gửi.
3. server/utils/doiQua.js:129 + server/nang_cap/050_doi_diem.js:15 — **K5 (nhẹ).** `ma_bam` UNIQUE trên toàn bảng, câu kiểm không lọc theo SĐT.
   - Chỉ cần App sinh `ma_bam` không thật ngẫu nhiên (hợp đồng v27 chỉ "dặn" là ngẫu nhiên) thì khách A trùng mã của khách B → 409 DA_DOI_ROI oan, không đổi được.
   - Cách gọn: kiểm thêm `AND customer_phone = ?` và dùng UNIQUE(customer_phone, ma_bam), hoặc máy chủ tự gắn SĐT vào trước mã. Đây là bịt bằng khoá, không bằng lời dặn.
4. server/utils/voucherCode.js:117 — **K4 (nhẹ).**
   - diemKhach.js:53 đã đổi cách hiện: voucher `hoan_diem` hiện là "expired".
   - Nhưng `xetVoucherConDung` (dùng lúc bán và ở báo giá App) vẫn trả `VOUCHER_DA_DUNG` "Voucher đã được dùng" cho voucher đã hoàn điểm.
   - Hậu quả: khách gõ lại mã đó thì thấy chữ sai. Không mất tiền, vì voucher này đã quá hạn.
5. cong_cu/gia_lap/kich_ban.js:447 — **K1 (nhẹ).** Câu chú "đổi lần hai khi đã hết điểm → 400 (máy chủ không trả code)" đã sai: nay máy chủ trả `code: 'KHONG_DU_DIEM'` (doiQua.js:24, :138).

NGHI NGỜ:
- **B4 "hiện ở hồ sơ khách" chưa thật sự hiện ở hồ sơ.** Mục "Quà chờ nhận" chỉ hiện sau hai lần bấm: hồ sơ → "Thêm…" (Customers.jsx:388, :452) → "🎫 Đổi quà" (DoiQua.jsx:83–84, :120). Khách tới lấy quà mà nhân viên không biết bấm vào đó thì không thấy. Thử tay D4(3) dễ trượt.
- **Phiếu D1 ghi "khách A đổi quà bằng token khách B → 403".** Bài thử thay bằng C1b/C1c: khách A gửi SĐT của B thì máy chủ vẫn dùng A (trả 200), và A không thấy phiếu của B. Hợp lý vì không cửa nào nhận id phiếu của khách, nhưng chữ phiếu và bài thử lệch nhau — nên ghi rõ trong báo cáo.
- **Ca nhận tiền chuyển khoản muộn.** doiQua.js:44 chỉ coi voucher "đang giữ" khi phiên còn hạn (`het_han > now`). Nếu phiên chuyển khoản đã quá hạn mà tiền payOS về muộn rồi mới chốt, thì voucher có thể đã bị hoàn điểm → chốt đơn trả lỗi VOUCHER_DA_DUNG (orders.js:1226–1229). Rủi ro này đã có từ trước với mọi voucher; DOI-DIEM-1 thêm một đường dẫn tới nó. Chưa có ca thử.
- **Hợp đồng v27 chưa ghi loại dòng điểm mới.** `GET /diem` history nay có dòng `type: "hoan_qua"` (doiQua.js:50), nhưng HOP_DONG_API_KH.md (Ghi chú v27, dòng 59–70) chỉ nói "một dòng hoàn quà", không nêu giá trị `type` mới cho App.
- **Trạng thái voucher ở "Quà đã đổi" không có ca thử.** `trang_thai` của voucher trong `/qua-da-doi` (`chua_dung` / `da_dung` / `hoan_diem`, doiQua.js:94–95) không được kiểm ở đâu: grep `chua_dung|da_dung` trong thu_DOIDIEM1.js = 0. Đột biến "voucher luôn chua_dung" sẽ sống.
- **Các phép tĩnh trên client yếu (A2a, B2i, B4f, thu_DOIDIEM1.js:436–444).** Chúng chỉ dò chuỗi CÓ MẶT, nên marker suông cũng làm xanh được:
  - A2a: chỉ cần có chữ `loai`, `hien_vat`, `>Loại<`, `>Còn<`.
  - B2i: không kiểm `pin` có thật sự nằm trong thân gửi đi.
  - B4f: mẫu `/\/giao/` khớp gần như mọi thứ.
  - Chỉ B2j là kiểm VẮNG MẶT `loyalty/redeem` — phép mạnh.
  - Trong số này chỉ A2b có đột biến (BV-A2-luon-hien-tri-gia). May là PIN do máy chủ chặn, nên nếu lọt chỉ hỏng giao diện.

NGHIỆM THU: 12/18 mục đủ bằng chứng · thiếu hoặc chỉ một phần: B1, B4, D1, D2, D3, D4
- A1 có: A1a–A1f.
- A2 có: A2a, A2b (phép dò chuỗi yếu) + thử tay D4(1).
- B1 một phần: một hàm chung và chặn đua có (B1a, B1b, K5a, D1c, D1d), nhưng "TẤT CẢ trong MỘT giao dịch" không có ca nào. Đột biến commit-thay-rollback SỐNG (lỗi 1).
- B2 có: B2a–B2h; đổi nhiều lần trong ngày: B2d; nhân viên quyền thấp nhất được đổi: dd1_nv role staff.
- B3 có: B3a, B3b, K5b.
- B4 một phần: ca máy chủ có (B4a–B4e), nhưng "hiện ở hồ sơ khách" thì nằm sau hai lần bấm (xem NGHI NGỜ).
- B5 có: B5a–B5i, Q1 = B5f, Q3 = B5d.
- C1 có: C1a–C1e.
- C2 có: thu_HOPDONG_KH 134 ca, PHIEN_BAN 27, nhật ký dòng 639.
- D1 một phần: thiếu ca hiện vật + thiếu điểm; ca "→ 403" được thay bằng ca tương đương.
- D2 một phần: 25 đột biến; thiếu "ghi ngoài giao dịch"; 2 đột biến đua để CHƯA KIỂM.
- D3 thiếu: trang_thai.md chưa có kết quả `node tu_chay/cong.js chay`, `/ra-soat`, `/soat-bao-mat`. Chỉ ghi npm test + --day-du PASS 164.
- D4: thử tay của chủ quán — chưa làm, đúng như dự kiến.
- Các mục Phạm vi / 050 / backup / registrations / donThu / I8: có (git diff đã đọc; Q4a, Q4b).

Theo thứ tự soát:
1. **K3.** Bằng chứng đỏ đủ cho 10 bài (bang_chung_do.txt; DOIDIEM1 gốc 5/46). Phần máy chủ phần lớn kiểm hành vi thật qua HTTP và DB. Lỗ đã đo: lỗi 1. Mình đã chạy `node cong_cu/thu_DOIDIEM1.js` trên HEAD → ĐẠT 51 · HỎNG 0.
2. **K4.** Đã rà các nhóm chỗ cùng khuôn:
   - **Đổi trạng thái voucher trong ví (`pos_voucher_grants.status`):** 6 chỗ — orders.js:1208 và :1224, tienDaTra.js:76, signup-codes.js:512, doiQua.js:46, voucherCode.js:79 (chỗ tạo). Cả 6 đều có điều kiện `available` đúng.
   - **Chỗ đọc trạng thái đó:** giuCho.js:111 và orders.js:1448 an toàn; diemKhach.js:53 đã sửa; voucherCode.js:117 chưa sửa (lỗi 4).
   - **Ghi điểm:** dòng 'redeem' giờ chỉ còn ở doiQua.js:135; 'hoan_qua' ở doiQua.js:50.
   - **Danh sách loại dòng điểm:** bat_bien.js:233 đã thêm 'hoan_qua'.
   - **Ghi số "còn":** doiQua.js:131 và :54 có điều kiện; rewards.js PUT ghi vô điều kiện (lỗi 2).
   - **Huỷ đơn:** tienDaTra.js:76 trả voucher về ví — khớp Q1.
3. **K5.** Các luồng hợp lệ:
   - Không bị chặn: App cũ dùng khoá dịch vụ (K5a); giả lập (kich_ban.js:61–65 đặt PIN trước); khách chưa có PIN ở quầy → màn ManPin chuyển sang đặt PIN (DoiQua.jsx:43, :55–64 — chỉ có trên client, không có ca thử); voucher đang giữ cho phiên chuyển khoản (B5g); voucher hết hạn đúng hôm nay (B5a).
   - Chặn oan có thể xảy ra: trùng ma_bam giữa hai khách (lỗi 3).
   - Chặn theo đúng ý chủ quán (Q2): nhân viên còn chạy bản giao diện cũ gọi /redeem không PIN → 400.
4. **K1.** Lỗi 5. Câu trong trang_thai.md "reports.js:339 coi hoan_diem như đã dùng" không đúng hẳn: reports.js:337–343 lọc theo `used_order_id`, nên dòng hoan_diem không lọt vào. Câu đó vô hại.
5. **Đường tiền.**
   - Giá điểm máy chủ tự tra: doiQua.js:113, :116.
   - Kiểm đủ điểm nằm ngay trong câu ghi và kiểm changes: :134–138.
   - Giờ dùng getNow ở mọi chỗ.
   - Lỗi trả {error, code}, trừ các lỗi cũ trong rewards.js (thiếu code — vẫn như cũ, chưa thêm khi chạm tới).
   - Không có trường tiền / điểm nào máy chủ tin từ màn hình gửi lên.
6. **P1.** src và dist được commit chung trong e9de4c15. Bản build dist chứa chuỗi `loyalty/doi-qua` và `qua-da-doi` (client/dist/assets/index-Crmqv_TH.js). Lệnh `--day-du` chạy hơn 15 phút vẫn chưa xong (đứng ở thu_GIAO2 / thu_DOISOATNHANH) → so băm dist CHƯA có kết quả.
7. **Đơn giản và đối soát.**
   - hoanQuaHetHan nối bảng bằng `UPPER(g.code) = UPPER(d.ma)` (doiQua.js:36, :89) nên không dùng được chỉ mục, mà nó chạy ở MỌI lần đọc điểm. Lưu `grant_id` vào pos_doi_qua sẽ gọn và nhanh hơn.
   - `maPhieuMoi` (:100–106) chép lại vòng sinh mã của phatVoucher.
   - `loi()` ở :30 có nhánh `: 400` không bao giờ chạy tới.
   - **Đối soát:** sửa "còn" (Settings.jsx `suaCon`) ghi đè số mà không lưu ai sửa, sửa từ bao nhiêu → không đối soát được quà hiện vật thất thoát. I8 đã phủ phần điểm, nhưng chưa có quy tắc đối soát cho kho quà hiện vật.

CHƯA SOÁT ĐƯỢC: kết quả `node kiem_tra_truoc_khi_giao.js --day-du` / `npm test` (vẫn đang chạy lúc nộp); `node tu_chay/cong.js chay`; không chạy toàn bộ dot_bien.py (chỉ liệt kê: 25 + 2 đua); hai đột biến đua (VS-DIEM-doc-truoc, VS-HOAN-chi-loc-ngoai) trên Turso thật; thử tay trên điện thoại.

BÀI HỌC:
- **KHOÁ (bài thử).** Thao tác nhiều vế trong một giao dịch, với vế đầu ghi trước vế sau mới được kiểm, phải có ca "vế sau hỏng → vế đầu không đổi" và đột biến commit-thay-rollback cho từng nhánh trả lỗi.
- **KHOÁ (máy chủ).** Khoá chống bấm đôi (`ma_bam`) do client gửi phải gắn với chủ thể: UNIQUE(SĐT, ma_bam). Đừng dựa vào lời dặn "chuỗi ngẫu nhiên" trong hợp đồng.
- **NGUYÊN TẮC (K4).** Route PUT kiểu "đọc dòng cũ → ghi lại mọi cột" sẽ ghi đè các cột mà một đường khác đang trừ có điều kiện. Cột nào có câu ghi có điều kiện ở chỗ khác thì PUT chỉ ghi khi thân yêu cầu có gửi cột đó.
- **NGUYÊN TẮC (K4).** Thêm một giá trị trạng thái mới thì grep MỌI hàm suy ra chữ hiện cho người dùng (ví voucher và xetVoucherConDung) và mọi trường hợp đồng có kiểu liệt kê (history.type).
```

## Sửa sau soát vòng 1
- Lỗi 1 → ca **D1e** (hiện vật còn 2 + thiếu điểm → 400, còn VẪN 2, không phiếu) + đột biến **VS-TX-commit-khi-thieu-diem** (BẮT D1e).
- Lỗi 2 → `rewards.js` PUT: `con` chỉ ghi khi thân gửi (`con=COALESCE(?, con)`); ca **A1g** chen TẤT ĐỊNH một lượt đổi (con − 1) giữa câu đọc và câu ghi
  của PUT (bọc `execute` của kho thử) → còn 4, không dựng lại 5; đột biến **BV-PUT-ghi-de-con**. Ca đỏ trên bản trước sửa (HEAD~1: còn 5).
- Lỗi 3 → `UNIQUE(customer_phone, ma_bam)` (bước 050 chưa chạy production — sửa thẳng bước) + câu kiểm lọc SĐT; ca **D1f** (hai khách trùng ma_bam đều 200,
  đỏ trên HEAD~1: 409 oan); đột biến **VS-BAM-toan-bang**.
- Lỗi 4 → MỘT hàm: `voucherCode.js` `xetVoucherConDung` trả `VOUCHER_HET_HAN` cho `hoan_diem` (ví + lúc bán + báo giá App); bỏ nhánh riêng ở `diemKhach.js`
  (về nguyên dòng gốc). Ca **B4g**; đột biến BV-HOAN-vi-hien-da-dung neo lại sang voucherCode.js.
- Lỗi 5 → sửa câu chú `kich_ban.js` ("→ 400 KHONG_DU_DIEM").
- Nghi ngờ B4 → `DoiQua` đặt NGAY ở hồ sơ khách (trên hàng nút Nạp tiền / Sửa / Thêm…), tự tải khi mở hồ sơ; "🎁 Quà chờ nhận (n)" luôn hiện khi có,
  nút "Đã giao quà" ngay đó. Phép tĩnh **B4f** siết: gọi đúng `/loyalty/qua-da-doi/${…}/giao`, khối chờ nhận vẽ TRƯỚC nhánh `{mo && (`, `<DoiQua`
  đứng TRƯỚC panel "them" (đỏ trên HEAD~1).
- Nghi ngờ trạng thái voucher ở "Quà đã đổi" → ca **B4g** (chua_dung / da_dung / hoan_diem + ví expired) + đột biến **BV-B4-trang-thai-voucher**.
- Nghi ngờ hợp đồng → "Ghi chú v27" ghi rõ dòng `type: "hoan_qua"` trong `GET /diem` history + voucher đã hoàn `expired` / `VOUCHER_HET_HAN`.
- Nghi ngờ D1 "token B → 403": không cửa App nào nhận id khách / id phiếu — khách luôn là chủ token (C1b: gửi SĐT B vẫn đổi bằng điểm A; C1c: không lộ phiếu B).
  Ghi ở báo cáo, không thêm cửa.
- Nghi ngờ tiền CK về muộn sau khi phiên quá hạn: rủi ro CÓ SẴN với mọi voucher (Q16 chỉ giữ khi phiên còn hạn) — ghi Phát hiện, không đổi luật giữ.
- Đơn giản (`UPPER(code)` không chỉ mục, `maPhieuMoi`, nhánh `: 400` thừa, nhật ký sửa "còn"): ghi Phát hiện — không đổi hành vi, tránh nới Phạm vi vòng này.
- Đột biến: 29/29 BẮT (ĐỐI CHỨNG 55/0) + 2 đột biến đua CHƯA KIỂM như cũ. `thu_DOIDIEM1.js` 55/55; `--day-du` PASS 164 · FAIL 0.
- Bằng chứng đỏ chạy lại: `SỐ CA cong_cu/thu_DOIDIEM1.js: 55` (gốc 9835d23 đỏ).

## Soát vòng 2 (/ra-soat, agent độc lập — chép nguyên văn)

```
KHÔNG ĐẠT

Năm lỗi của vòng 1 đã được sửa thật: mình chạy lại đúng các đột biến của vòng 1 và bài thử bắt đủ cả 5. Máy chủ hiện không có lỗi tiền/điểm mới. Tuy vậy, chính bản sửa cho mục B4 ("quà chờ nhận hiện ngay ở hồ sơ") lại có phép kiểm XANH OAN: một dòng chú thích đầu file đủ làm phép xanh. Ngoài ra mình tự dựng 12 đột biến, 6 cái SỐNG (bài thử vẫn xanh); trong đó có ca đổi bằng điểm đã hết hạn và ca App đọc kho quà của khách khác. Cần thêm một vòng sửa NHẸ: chỉ thêm ca thử, chưa thấy code máy chủ sai.

**Kiểm lại 5 lỗi vòng 1** — `python3 viec/DOI-DIEM-1/dot_bien.py VS-TX-commit-khi-thieu-diem BV-PUT-ghi-de-con VS-BAM-toan-bang BV-HOAN-vi-hien-da-dung BV-B4-trang-thai-voucher` → ĐỐI CHỨNG 55/0, 5/5 BẮT:
- Lỗi 1: ca D1e có, đột biến bị bắt.
- Lỗi 2: rewards.js:131 + :139 dùng `con=COALESCE(?, con)`; ca A1g chen đúng vào giữa câu đọc và câu ghi, có thật.
- Lỗi 3: 050_doi_diem.js:32 + doiQua.js:129 / :166 đã gắn theo SĐT.
- Lỗi 4: voucherCode.js:117.
- Lỗi 5: câu chú đã sửa, nhưng sinh ra một lỗi mới (lỗi 3 dưới đây).

`node cong_cu/thu_DOIDIEM1.js` trên HEAD: ĐẠT 55 · HỎNG 0. `node cong_cu/thu_HOPDONG_KH.js`: 134 đạt · 0 hỏng. Đếm `dot_bien.py --liet-ke` = 29 phép (đúng như trang_thai ghi).

LỖI TÌM ĐƯỢC:
1. cong_cu/thu_DOIDIEM1.js:488–490 (B4f) — NHẸ (giao diện) — K3, bài xanh oan, đã đo.
   - Phép `viTri(dq, /Quà chờ nhận/) < viTri(dq, /\{mo && \(/)` khớp ngay chú thích ở client/src/components/DoiQua.jsx:1 (`// DOI-DIEM-1 — hồ sơ khách: "Quà chờ nhận"…`). Vì vậy vế "vẽ TRƯỚC nhánh kho quà" luôn đúng, dù khối quà nằm ở đâu.
   - Đột biến của mình: DoiQua.jsx:83 `{choNhan.length > 0 && (` → `{mo && choNhan.length > 0 && (`. Đây chính là lỗi B4 cũ: phải bấm "Đổi quà" mới thấy quà chờ nhận. Kết quả: SỐNG, bài xanh trọn.
   - trang_thai ghi B4f "siết… đỏ trên HEAD~1". Đúng là đỏ, nhưng chỉ nhờ vế Customers.jsx; nửa kiểm trong DoiQua chỉ là marker suông.
   - Sửa: neo vào chuỗi JSX riêng (ví dụ `🎁 Quà chờ nhận (`) hoặc bỏ chú thích trước khi dò; thêm đột biến `mo &&` vào dot_bien.py.
2. server/utils/doiQua.js:134–136 (điều kiện đủ điểm trong câu ghi) — ĐỤNG ĐIỂM (code đúng, bài thử thiếu) — K3.
   - Đột biến: thay `AND (expires_at IS NULL OR expires_at > ?)` bằng `AND (? IS NOT NULL)`, tức đổi được bằng cả điểm ĐÃ HẾT HẠN. Kết quả: SỐNG.
   - Không ca nào cho khách có dòng `earn` đã hết hạn đi đổi quà. Đây là vế chặn tiền/điểm duy nhất ngoài số dư.
   - Sửa: thêm ca "earn 500 hết hạn hôm qua + earn 100 còn hạn, đổi quà 300 → 400 KHONG_DU_DIEM".
3. cong_cu/gia_lap/kich_ban.js:447 — NHẸ — K3 (tên ca nói một đằng, máy kiểm một nẻo). Do bản sửa lỗi 5 vòng 1 gây ra.
   - Tên ca nay là "→ 400 KHONG_DU_DIEM" nhưng phép chỉ kiểm `lan2.status === 400`.
   - Sửa: kiểm thêm `lan2.data?.code === 'KHONG_DU_DIEM'` (hoặc tên tương ứng của `c.goi`).
4. server/routes/kh/index.js:304–310 (GET /api/kh/qua) — BẢO MẬT (code đúng, bài thử thiếu) — K3 / LUAT §4.
   - Đột biến `doiQua.dsQua(req.query.phone || req.khach.phone)` SỐNG. Khi đó App đọc được điểm của khách B và còn kích hoạt hoàn điểm hộ B.
   - C1c chỉ phủ `/qua-da-doi` (đột biến tương ứng của mình bị BẮT). C1a không gửi `?phone=`.
   - LUAT §4 đòi ca "khách A đọc của khách B". Sửa: thêm `?phone=B` vào C1a và so `diem` với điểm của A.
5. Đột biến SỐNG mức nhẹ (giao diện / hạn):
   - doiQua.js:115 `du_diem >=` → `>`: SỐNG. B2g không có ca điểm vừa bằng giá quà.
   - doiQua.js:143 `parseInt(q.valid_days,10) || 30` → `30`: SỐNG. Mọi quà hiện vật trong bài đều 30 ngày, nên hạn quà hiện vật (cũng là mốc hoàn điểm) không được khoá.
   - DoiQua.jsx gỡ `pin` khỏi thân gửi: SỐNG. B2i chỉ dò chuỗi có mặt. Máy chủ vẫn chặn, nên chỉ hỏng giao diện.
   - S-GIAO-bo-loai SỐNG nhưng là đột biến tương đương (phiếu voucher có `trang_thai` NULL), không tính là lỗi.

NGHI NGỜ:
- **Sửa thẳng bước 050 đã chạy ở ít nhất một kho.** `data/pos_thu.db` trên máy này có `pos_doi_qua` với `ma_bam TEXT UNIQUE` (bản cũ). nang_cap/chay.js:53–56 ghi bước đã chạy vào `pos_nang_cap`, nên bước đã sửa KHÔNG chạy lại.
  - Kho nào đã chạy bản cũ (vd. Replit nếu chủ quán đã kéo nhánh trước 1953b9fd) vẫn giữ UNIQUE toàn bảng. Khi hai khách trùng ma_bam, khối catch ở doiQua.js:166 không thấy dòng cùng SĐT, ném lỗi lại → 500 thay vì 409.
  - Production chưa chạy (nhánh chưa gộp; mình không đọc được origin/main do người gác chặn). Câu trong trang_thai "bước 050 chưa chạy production — sửa thẳng bước" đúng với production, nhưng nên ghi rõ: kho thử phải xoá bảng hoặc dựng lại.
- **Tiền chuyển khoản về muộn — K1 ở phần "Sửa sau soát vòng 1".** Câu "rủi ro CÓ SẴN với mọi voucher" chưa chính xác.
  - Trước PR: Q16 cho voucher của phiên đã hết hạn vẫn chốt được bằng xác nhận tay (`homNay` = ngày tạo phiên, voucherCode.js:106–107).
  - Sau PR: hoanQuaHetHan bỏ qua giữ chỗ khi phiên đã quá `het_han` (voucherCode.js:92). Voucher bị đổi sang `hoan_diem` → xác nhận tay thất bại với `VOUCHER_HET_HAN`, dù khách đã chuyển tiền theo giá đã giảm.
  - Rất hiếm (QR tạo ngày cuối hạn, tiền về sau nửa đêm, có lượt đọc điểm xen giữa). Nhưng đây là đường MỚI do PR thêm, đụng tiền. Nên ghi Phát hiện đúng như vậy cho chủ quán.
- **Chữ báo lỗi còn sót cho voucher đã hoàn điểm.** giuCho.js:111–112 và orders.js:1228 vẫn báo "vừa được dùng ở đơn khác" cho voucher `hoan_diem`. Chỉ chạm tới trong khe đua (đã có xetVoucherConDung chặn trước), nên nhẹ. Thuộc khuôn bài học K4 vòng 1 ("grep MỌI hàm suy ra chữ").

NGHIỆM THU: 13/18 mục có đủ bằng chứng · mục thiếu hoặc chỉ một phần: B4, D1, D2 (lỗi code/bài thử) · D3, D4 (chưa tới bước — không tính là lỗi code)
- A1 có: A1a–A1g; A1g là ca chen tất định.
- A2 có: A2a, A2b + đột biến BV-A2; phép dò chuỗi yếu.
- B1 có: B1a/B1b, D1c/D1d/D1e + VS-TX-commit (BẮT).
- B2 có: B2a–B2h, Q2a.
- B3 có: B3a, B3b, K5b.
- B4 một phần:
  - Máy chủ đủ (B4a–B4e, B4g). Code giao diện đã đặt khối "Quà chờ nhận" ở hồ sơ: Customers.jsx:385, DoiQua.jsx:83.
  - Nhưng phép canh B4f là marker suông (lỗi 1).
- B5 có: B5a–B5i.
- C1 có: C1a–C1e. Thiếu ca `?phone=` cho GET /kh/qua (lỗi 4).
- C2 có: hợp đồng v27, Ghi chú v27 đã nêu `type: "hoan_qua"`; thu_HOPDONG_KH 134/0.
- D1 một phần: thiếu ca điểm hết hạn (lỗi 2). Ca "token B → 403" vẫn được thay bằng C1b/C1c (đã ghi lý do).
- D2 một phần: 29/29 BẮT, nhưng 6 đột biến của mình SỐNG, gồm 1 cái về điểm và 1 cái về bảo mật.
- D3 chưa tới bước. Mình chạy `node kiem_tra_truoc_khi_giao.js --day-du` nền nhưng chưa xong lúc nộp.
- D4 chưa tới bước.

Theo thứ tự soát:
1. **K3.** Bằng chứng đỏ trên gốc đủ: bang_chung_do.txt:4 (gốc 5/55), SỐ CA cho 10 bài ở dòng 114–123. Mình dựng 12 đột biến riêng: 5 BẮT, 6 SỐNG, 1 tương đương. Phần máy chủ kiểm hành vi thật qua HTTP + DB, tốt. Phần giao diện chỉ dò chuỗi.
2. **K4.** Các nhóm chỗ cùng khuôn:
   - Ghi `con`: 4 chỗ (rewards.js POST/PUT, doiQua.js:131 trừ, :54 cộng). Đều đã xử lý.
   - Đọc trạng thái `hoan_diem`: voucherCode.js:117 đã sửa; giuCho.js:112 và orders.js:1228 chưa (nhẹ, xem NGHI NGỜ).
   - Câu kiểm ma_bam: 2 chỗ (doiQua.js:129, :166). Đều đã gắn SĐT.
   - Chú thích bat_bien.js:203/:204/:283/:285 trỏ `loyalty.js:124–219` / `:179–183`, nhưng loyalty.js nay chỉ còn 155 dòng và code đổi quà đã dời sang doiQua.js. Lỗi lệch có từ trước, nhưng PR sửa ngay cạnh mà không cập nhật.
3. **K5.** Các luồng đi qua điều kiện mới:
   - UNIQUE(SĐT, ma_bam): App cũ không gửi ma_bam (NULL được trùng), quầy dùng UUID, App mới mỗi lần bấm một mã, giả lập không gửi → không bị chặn oan. Riêng kho đã chạy 050 cũ thì xem NGHI NGỜ.
   - PUT `con` COALESCE: bật/tắt giữ nguyên `con`; suaCon ghi; gửi chuỗi rỗng → 400 (đúng).
   - DoiQua ở mọi hồ sơ có SĐT: mọi nhân viên (chỉ cần `authenticate`).
   - Không thấy luồng hợp lệ nào bị chặn oan.
4. **K1.** Ngoài các câu đã nêu ở NGHI NGỜ:
   - trang_thai.md mục "Bước 4–6" và bảng đột biến vẫn ghi "51/0; 25/25". Số mới (55/0, 29/29) chỉ có ở mục "Sửa sau soát vòng 1"; bảng thiếu 4 đột biến mới. Nhẹ.
   - Câu "B4f siết… đỏ trên HEAD~1" đúng, nhưng do vế Customers, không phải vế DoiQua (lỗi 1).
5. **Đường tiền.** Máy chủ không tin trường điểm/tiền nào từ màn hình gửi lên:
   - Giá điểm tự tra: doiQua.js:113/116.
   - Kiểm đủ điểm nằm ngay trong câu INSERT và kiểm changes: :133–138.
   - App lấy SĐT từ token: kh/index.js:305, :314, :323.
6. **P1.** client/src và client/dist cùng commit 1953b9fd; index.html trỏ index-DgbYzfYF.js. Bundle có chuỗi mới ("Quà chờ nhận phía trên" 1 lần, "Đổi tại quầy" 1 lần). Chưa so băm vì `--day-du` chưa xong; `npx vite build` ra thư mục tạm bị người gác chặn.
7. **Đơn giản và đối soát.**
   - Sau bản sửa B4, mỗi lần mở hồ sơ khách chạy hoanQuaHetHan 3 lượt: layDiemKhach, dsQua, dsQuaDaDoi (GET /loyalty/qua gọi cả hai, loyalty.js:89–90). Mỗi lượt nối bảng bằng `UPPER(g.code) = UPPER(d.ma)` (doiQua.js:36, :89) nên không dùng được chỉ mục `idx_voucher_grant_code` → quét toàn bảng voucher trên Turso, mỗi lần mở hồ sơ.
   - Cách gọn: lưu `grant_id` vào pos_doi_qua (bước 050 chưa lên production, còn thêm được) và gọi hoàn một lần mỗi yêu cầu.
   - **Đối soát quà hiện vật vẫn chưa có quy tắc** (LUAT §5). suaCon ghi đè `con` mà không lưu ai sửa, sửa từ bao nhiêu. I8 mới phủ phần điểm.
   - `loi()` ở doiQua.js:30 còn nhánh `: 400` không bao giờ chạy tới.

CHƯA SOÁT ĐƯỢC:
- Kết quả `node kiem_tra_truoc_khi_giao.js --day-du` (so băm dist, thu_gia_lap): chạy nền, chưa xong lúc nộp.
- `npm test`, `node tu_chay/cong.js chay`, `/soat-bao-mat`.
- Không chạy lại trọn 29 đột biến (chỉ 5 đột biến của vòng 1 + 12 đột biến của mình).
- Hai đột biến đua trên Turso thật.
- Chưa đọc được origin/main để xác nhận 050 chưa lên production.
- Thử tay trên điện thoại.
- File đột biến của mình: /tmp/claude-0/-home-user-pos-tuquyduong/0ba09907-42b4-5f1c-9a51-df732c368a39/scratchpad/dot_bien_soat.py

BÀI HỌC:
- **KHOÁ (bài thử giao diện).** Phép dò vị trí trong mã nguồn phải bỏ chú thích trước khi dò, hoặc neo vào chuỗi chỉ có trong JSX. Phép kiểu "A đứng trước B" kèm một đột biến dời A vào trong B.
- **KHOÁ (điểm).** Mọi câu ghi trừ điểm có vế hạn (`expires_at > now`) phải có ca "điểm đã hết hạn không được tính" kèm đột biến bỏ vế hạn.
- **NGUYÊN TẮC (K1/K4).** Không sửa thẳng một bước nâng cấp đã chạy ở BẤT KỲ kho nào (kho thử cũng tính). Hoặc thêm bước mới, hoặc ghi rõ kho thử phải dựng lại. pos_nang_cap sẽ không chạy lại bước đã ghi.
- **NGUYÊN TẮC (K3).** Sửa tên ca cho đúng hành vi thì sửa luôn phép kiểm cho khớp tên (kich_ban.js:447).
- **NGUYÊN TẮC (bảo mật).** Mỗi cửa /api/kh mới đọc dữ liệu theo khách phải có ca "gửi `?phone=` / thân SĐT của khách khác". Không chỉ cửa ghi.
```

## Sửa sau soát vòng 2 (chỉ bài thử + chú thích — người soát không thấy lỗi code máy chủ)
- Lỗi 1 (B4f xanh oan vì chú thích đầu file) → B4f neo chuỗi JSX `🎁 Quà chờ nhận (` và đòi khối mở bằng ĐÚNG `{choNhan.length > 0 && (` (không kèm `mo`);
  đột biến **BV-B4-cho-nhan-sau-nut** (đúng đột biến người soát: `{mo && choNhan.length > 0 && (`) → BẮT.
- Lỗi 2 (điểm hết hạn) → ca **D1g** (earn 100 còn hạn + earn 500 hết hạn hôm qua, đổi quà 300 → 400 KHONG_DU_DIEM, không dòng redeem, không phiếu)
  + **BV-DIEM-tinh-ca-het-han** → BẮT (HTTP 200 · redeem 1 trên đột biến).
- Lỗi 3 (KB19 tên một đằng kiểm một nẻo) → `kich_ban.js` kiểm thêm `lan2.code === 'KHONG_DU_DIEM'`. `thu_gia_lap.js` 179/0.
- Lỗi 4 (GET /kh/qua đọc theo `?phone=`) → ca **C1f** (A 70 điểm gửi `?phone=` của B 900 → vẫn 70) + **BV-APP-doc-qua-khach-khac** → BẮT.
- Lỗi 5 → ca **B2k** (điểm vừa bằng giá quà: du_diem true, đổi 200, còn 0) + **VS-DU-DIEM-bien**; ca **B2l** (hiện vật valid_days 7 → hạn đúng 7 ngày)
  + **BV-HAN-hien-vat-30**; B2i đòi `pin` NẰM TRONG thân `api.post('/loyalty/doi-qua', {…})` + **BV-PIN-khong-gui**. Cả 6 đột biến mới: 6/6 BẮT
  (`dot_bien.py <6 tên>`: ĐỐI CHỨNG 59/0). S-GIAO-bo-loai: người soát tự xếp là đột biến tương đương — không thêm.
- K1 (chú thích `bat_bien.js` trỏ `loyalty.js:124–219` / `:28–32` / `:179–183` / `:183` đã dời) → trỏ `utils/doiQua.js doiQua`, `BALANCE_SQL`, `utils/voucherCode.js mauTuQua`.
- K1 (bảng đột biến còn ghi 51/0; 25/25) → bảng ở trên đã cập nhật đủ hàng mới.
- `thu_DOIDIEM1.js` 59/59 trên HEAD; bằng chứng đỏ chạy lại: `SỐ CA cong_cu/thu_DOIDIEM1.js: 59` (gốc 9835d23 đỏ), 10 bài đỏ trên gốc · xanh trên HEAD.
- Nghi ngờ chuyển sang Phát hiện (không đổi hành vi trong phiếu): bước 050 sửa thẳng; tiền CK về muộn (ghi lại cho đúng); chữ lỗi giuCho/orders cho voucher
  `hoan_diem`; hoàn chạy 3 lượt mỗi lần mở hồ sơ + nối `UPPER(code)`; đối soát kho quà hiện vật.
