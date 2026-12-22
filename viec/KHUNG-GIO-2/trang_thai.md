# KHUNG-GIO-2 — trạng thái

## Bước 1 — đối chiếu bản chụp (22.12.2026)
- `git branch --show-current` → `viec/KHUNG-GIO-2`; `git status --short` sạch.
- `git fetch origin viec/KHUNG-GIO-2` → HEAD `59c9b26` · FETCH_HEAD `59c9b26` (bằng nhau, không kéo).
- `git log --oneline -3`:
  ```
  59c9b26 PHIEU: KHUNG-GIO-2 — chat POS bàn 52 soạn 22.12 (chủ quán duyệt hướng: KHOP 1B / 7 đồng ý)
  d290823 Merge pull request #258 from pos-tuquyduong/viec/LOI-NHO-1
  af4450f GOP-LOI-NHO-1: ghép main 533e9cd7 (#257, chỉ .md) + HEAD ĐÃ KIỂM
  ```
- Kho nông (`git rev-parse --is-shallow-repository` = true) làm 3 phép của `npm test` đỏ oan (`fatal: bad revision 'cbbb809..HEAD'` —
  thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1) → `git fetch -q --unshallow origin viec/KHUNG-GIO-2` (chỉ tải lịch sử, không đổi file), rồi đo lại `--day-du`.

## Bước 2 — đọc
- Phiếu, CLAUDE.md, KHUON_LOI.md, `tu_chay/cong.js` (A13 vòng `for (const l of [...CH.lenh_bai_thu, ...CH.lenh_kiem_day_du])`, `timeout: 900000`),
  `tu_chay/thu_cong.js` (KIEM_GIA, ca A13, kiemYml Q3, DB đột biến yml), `tu_chay/cong_github.yml`, `tu_chay/THIET_KE.md`, `kiem_tra_truoc_khi_giao.js`
  (mọi dòng `DAY_DU`), `tu_chay/nguoi_gac.js` `phamViTuChu`. Chi tiết: `ke_hoach.md`.

## Đo (phiếu bước 1) — máy mây 4 lõi, chạy riêng từng lệnh, không việc nặng nào khác
| Lệnh | Bắt đầu → xong (epoch) | Thời gian | Kết quả |
|---|---|---|---|
| `npm test` | 1797942468 → 1797943366 | **898 s** | 242 PASS · 3 FAIL (kho nông, không phải lỗi code — xem trên) |
| `node kiem_tra_truoc_khi_giao.js --day-du` | 1797943390 → 1797944454 | **1064 s** | 251 PASS · 0 FAIL · 2 CẢNH BÁO |
- Trong `--day-du`: thu_cong.js 25,5 s · gia_lap/chay.js 67,7 s · thu_gia_lap.js 94,1 s (sát mốc cảnh báo 96 s) · hai diễn tập 6,9 + 4,9 s.
- Đối chứng LOI-NHO-1 (trang_thai dòng 426): 880 s / 1003 s — cùng cỡ.

## Phiếu bước 2 — `--day-du` có chạy lại toàn bộ `npm test` không? → CÓ
`kiem_tra_truoc_khi_giao.js`: cờ `DAY_DU` (dòng 28, lấy từ argv) chỉ có ở 5 chỗ — 325 `if (DAY_DU) {` (D5 so bản dựng, chỉ thêm), 795
`if (DAY_DU) return '--day-du'` (luôn chạy thu_cong.js), 1175 `if (DAY_DU) {` (giả lập + diễn tập, chỉ thêm), 1199 và 1205 (chỉ in).
Không `else`, không `if (!DAY_DU)` bỏ phép (agent soát kế hoạch đọc độc lập, cùng kết luận; lưu ý thêm: `npm test` còn chạy
`pretest`/`posttest` nếu có → bản soạn chỉ bỏ trùng khi KHÔNG có hai script đó).
→ A13 hiện chạy ~898 + 1064 ≈ 1962 s, trong đó 898 s là chạy trùng. Bỏ trùng → ~1064 s (giảm ~46 %). Trần 1800 s / lệnh = dư 69 %;
job `cong-chay` 45 phút (2700 s) ≈ 2 × (npm ci + A11 + 1064 s).

## Câu hỏi
1. **Phạm vi của phiếu không đọc được — người gác chặn sửa file khung (cổng A6 cũng sẽ đỏ).** Phiếu ghi
   `- tu_chay/cong.js, tu_chay/thu_cong.js, tu_chay/cong_github.yml, tu_chay/THIET_KE.md` trên MỘT dòng và
   `- package.json / kiem_tra_truoc_khi_giao.js (CHỈ nếu …)`. Người gác và cổng cùng đọc Phạm vi bằng `phamViTuChu`
   (`tu_chay/nguoi_gac.js` dòng 987–989): mỗi dòng chỉ lấy CHỮ ĐẦU → được `tu_chay/cong.js,` (dính dấu phẩy) và `package.json`;
   `tu_chay/thu_cong.js`, `tu_chay/cong_github.yml`, `tu_chay/THIET_KE.md`, `kiem_tra_truoc_khi_giao.js` đều ngoài Phạm vi.
   Lệnh bị chặn: chép bản sửa vào `tu_chay/thu_cong.js` → `[G-LUAT] file luật chỉ sửa được khi mục Phạm vi ghi ĐÚNG TÊN file`.
   **Đề xuất — chủ quán sửa phiếu (commit `PHIEU: KHUNG-GIO-2 …`), mỗi file một dòng:**
   ```
   ## Phạm vi
   - viec/KHUNG-GIO-2/**
   - tu_chay/cong.js
   - tu_chay/thu_cong.js
   - tu_chay/cong_github.yml
   - tu_chay/THIET_KE.md
   - kiem_tra_truoc_khi_giao.js
   - .github/workflows/cong.yml
   ```
   (`package.json` không cần. `kiem_tra_truoc_khi_giao.js` cần vì phiếu bước 2 chọn bỏ chạy trùng: thêm phép khoá "`--day-du` chỉ THÊM
   phép" và nâng `NGUONG_THU_CONG_DON_VI` 142 → 145 vì thêm 3 đơn vị ca — không bớt phép nào.)
2. **Nghiệm thu "job `cong-chay` của PR này XANH ngay lượt đầu" — máy không bảo đảm được.** Workflow là `pull_request_target`: GitHub chạy
   `cong.js` + `cong.yml` của **main** (THIET_KE B15) → PR này vẫn bị chấm bằng cổng CŨ (chạy cả `npm test` lẫn `--day-du`, trần 900 s mỗi
   lệnh, job 30 phút); `--day-du` đo ở đây 1064 s > 900 s. Bản sửa chỉ có hiệu lực từ PR ĐẦU TIÊN sau khi gộp + chủ quán chạy
   `bash tu_chay/cai_dat.sh` (cài `.github/workflows/cong.yml` — máy không sửa tay được: deny `Edit(./.github/**)`).
   **Đề xuất:** đổi nghiệm thu thành "PR đầu tiên SAU khi gộp KHUNG-GIO-2: `cong-chay` xanh lượt đầu, log có dòng `· A13 … s / trần 1800 s`";
   PR này nếu A13 quá giờ thì chạy lại job như PR #258.

**Bản sửa đã soạn xong** (chưa chép vào kho vì Câu hỏi 1): `viec/KHUNG-GIO-2/ban_nhap.diff` (272 dòng, dạng `diff -u` a/ b/ trên
`59c9b26`) — cong.js (hằng `TRAN_LENH_A13_GIAY = 1800`, tham số `tranA13`, bỏ trùng theo `scripts.test` ở head, dòng thời gian, lý do
"quá trần N s"), thu_cong.js (KIEM_GIA bao trùm, 3 ca mới + 1 khối quá trần, Q3 45 phút + đột biến, khoá trần), cong_github.yml (45 phút),
THIET_KE.md, kiem_tra_truoc_khi_giao.js (khoá danh sách trắng + ngưỡng 145). Đột biến: `viec/KHUNG-GIO-2/dot_bien.py` (neo theo bản soạn).
Phiên sau (sau khi phiếu sửa): áp bản soạn → bước 4 (thu_cong.js mới trên cong.js gốc phải ĐỎ ở các ca KHUNG-GIO-2) → bước 5–11.

## Phát hiện
- Cùng khuôn "quá giờ mà lý do rỗng / mơ hồ" trong `tu_chay/cong.js` ngoài A13: `npm ci` (trần 600 s, câu "hỏng:" + đuôi đầu ra), A11 trên
  code PR và HOC-1 (câu "thoát null"). A11 trên gốc đã có câu "quá giờ". Phiếu chỉ nói A13 → không sửa; đề xuất gom một hàm
  `lyDoThoat(r, ms)` ở việc sau.
- `thu_gia_lap.js` 94,1 s khi chạy `--day-du` riêng — sát mốc cảnh báo 96 s (80 % hạn 120 s). Theo luật: báo chủ quán, KHÔNG nới.
- Máy mây mở từ kho nông → 3 bài cần lịch sử git đỏ oan ở `npm test` (xem bước 1). Người gác chỉ cho `--unshallow` khi lệch hai phía.

## Làm tiếp (tiep) — 22.12.2026
- Bước 1: nhánh `viec/KHUNG-GIO-2`, cây sạch; hook mở phiên kéo 2fbdc769 → 18e9118e; fetch: HEAD `18e9118e` · FETCH_HEAD `18e9118e` (bằng nhau).
  ```
  18e9118e PHIEU: KHUNG-GIO-2 — Phạm vi mỗi file một dòng + nghiệm thu PR đầu tiên sau gộp (chat trả lời Câu hỏi 1–2)
  2fbdc769 KHUNG-GIO-2: đo A13 (npm test 898 s, --day-du 1064 s) + kế hoạch + bản soạn; Câu hỏi: Phạm vi phiếu ghi nhiều file trên một dòng
  59c9b26d PHIEU: KHUNG-GIO-2 — chat POS bàn 52 soạn 22.12 (chủ quán duyệt hướng: KHOP 1B / 7 đồng ý)
  ```
- Câu hỏi 1–2 đã được chat trả lời trong phiếu (mục "Chat sửa phiếu 22.12"). Áp bản soạn `ban_nhap.diff` theo từng bước 4 → 5.
- Bước 4: chép `thu_cong.js` mới (dd4d07b1), chạy trên cong.js / yml / bộ kiểm CHƯA vá → **ĐỎ 14 chỗ**, đều là ca mới
  (`bang_chung_do.txt`). Số đơn vị thật 146 (3 ca + 1 khối quá trần = +4, kế hoạch ước +3) → `NGUONG_THU_CONG_DON_VI` 142 → **146**
  (phiếu ghi 145 theo số ước của máy; 146 là T đo được — bánh cóc đòi = T).
- Bước 5: áp phần còn lại của bản soạn (d7bae55f cong.js · 8aab1d8e cong_github.yml · be27d2ac THIET_KE.md · 31dc264d bộ kiểm) →
  `node tu_chay/thu_cong.js`: **412 phép · 0 chỗ hỏng** (146 đơn vị, 3 phần). SỐ CA tu_chay/thu_cong.js: 412.
- `.github/workflows/cong.yml` (bản cài) KHÔNG sửa tay: deny `Edit(./.github/**)` — chủ quán chạy `bash tu_chay/cai_dat.sh` (A8 chờ cài).

### Chỗ vá → đột biến (`python3 viec/KHUNG-GIO-2/dot_bien.py <head.tar> <tạm>`, head 31dc264d)
| Chỗ vá | Đột biến | Ca bắt | Kết quả |
|---|---|---|---|
| hằng `TRAN_LENH_A13_GIAY = 1800` | BV-TRAN-cu (→ 900) | KHUNG-GIO-2 trần A13 | BẮT |
| lệnh A13 chạy với `tranA13 * 1000` | VS-TRAN-so-cung (→ `900000`) | KHUNG-GIO-2 A13 quá trần | BẮT |
| nhánh `ETIMEDOUT` → "quá trần N s" | BV-QUA-TRAN (`if (false)`) | KHUNG-GIO-2 A13 quá trần | BẮT |
| câu quá trần có số giây | VS-QUA-TRAN-khong-so | KHUNG-GIO-2 A13 quá trần | BẮT |
| dòng thời gian từng lệnh | BV-GHI-GIO | KHUNG-GIO-2 A13 ĐẠT | BẮT |
| bỏ chạy trùng | BV-BO-TRUNG (không bao giờ bỏ) | KHUNG-GIO-2 A13 bỏ chạy trùng | BẮT |
| bỏ trùng theo `scripts.test` ở head | VS-BO-TRUNG-luon (luôn bỏ npm test) | A13 npm test đỏ | BẮT |
| cong-chay 45 phút | BV-JOB-30 (yml → 30) | B1–B4, Q3: kiemYml trên file thật | BẮT |
ĐỐI CHỨNG: thoát 0 → XANH. 8/8 BẮT, 0 SỐNG, 0 LẠC.
Tên đột biến: BV-TRAN-cu, VS-TRAN-so-cung, BV-QUA-TRAN, VS-QUA-TRAN-khong-so, BV-GHI-GIO, BV-BO-TRUNG, VS-BO-TRUNG-luon, BV-JOB-30.
Thêm (trong chính thu_cong.js, chạy mỗi lần): đột biến chữ của `kiemTran` (1800→900, `tranA13 * 1000`→`900000`, mặc định `tranA13 = 900`)
và DB yml `timeout-minutes: 45 → 60 / 20 / 30`; DB `tat: A13` cho ca bỏ chạy trùng.

## Soát độc lập — vòng 1 (/ra-soat, agent general-purpose, HEAD 0a7b0a18) — chép nguyên
```
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
1. tu_chay/thu_cong.js:590-593 (congMod) + :51-53 (envSach) — HỒI QUY môi trường. Bản cũ gọi `const env = envSach()` TRƯỚC khi xoá process.env; bản refactor xoá sạch process.env rồi mới gọi `Object.assign(process.env, envSach())`. Mà envSach chép từ process.env (dòng 53), nên lúc đó chỉ còn HOME/GIT_*/THU_DAU: mất PATH, TMPDIR, LANG…
   Hậu quả: cả vòng đột biến DB (dòng 602-608) lẫn khối "KHUNG-GIO-2 A13 quá trần" (dòng 612-622) chạy cong() với tiến trình con không có PATH. `bash -c 'node kiem_tra… --day-du'` khi đó tìm node theo PATH mặc định của bash. Mình đo ở máy này: PATH mặc định là `…:/usr/local/bin:/usr/bin:/bin` → ra /usr/local/bin/node, may là symlink tới /opt/node22.
   Máy nào node chỉ có qua PATH (nix/Replit, nvm; trên GitHub runner /usr/local/bin/node là bản Node khác với setup-node) → lệnh ra mã 127 → ca quá trần ĐỎ oan, ca đột biến chế độ chay (A16/A20 chay) cũng đỏ oan. Không gây xanh oan.
   Chú thích dòng 588 "môi trường sạch (như cổng chạy làm tiến trình con)" là sai: cổng thật có PATH.
   Sửa: `const moi = envSach();` đặt trước vòng delete. — K7 / K4 (chép-gom một khối code mà đổi thứ tự) · K1 (chú thích).
2. tu_chay/cong.js:259 `x.pretest || x.posttest ? null : x.test` — nhánh posttest không có ca nào. Chỉ có ca pretest (thu_cong.js:298-299); grep "posttest" trong thu_cong.js và dot_bien.py → 0 chỗ. Đột biến `x.pretest || x.posttest` → `x.pretest` sẽ SỐNG: PR có posttest sẽ bị bỏ chạy `npm test` mà không ai biết. Vế pretest cũng không có trong dot_bien.py: chỉ có ca, không có đột biến chứng minh ca đó bắt được. — K3 (mỗi luồng "phải KHÔNG bỏ" cần một ca + một đột biến gỡ vế đó).
3. kiem_tra_truoc_khi_giao.js:830-840 — khoá "--day-du chỉ THÊM phép" chỉ lọc dòng có tên biến `DAY_DU`. Một dòng như `if (!process.argv.includes('--day-du')) chayBaiThat(…)` lọt qua. Vậy mà chú thích dòng 832 hứa "dòng mới nào nhắc tới cờ thì phải qua đây".
   Hiện `process.argv` chỉ có ở dòng 28 (đã trong danh sách trắng), nên có thể lọc thêm `process.argv` và chuỗi `--day-du` (tách chữ như `co`) mà không báo oan. — K4 (cùng khuôn: đọc cờ trực tiếp) · K1 (chú thích hứa quá phép kiểm).
4. tu_chay/thu_cong.js:700-702 — `const TRAN_A13 = 1800, PHUT_CONG_CHAY = 45` là hai số độc lập; quan hệ "= trần + 15 phút" chỉ là lời dặn ("đổi một thì đổi cả hai"). Nâng trần lên 2400 ở cả cong.js lẫn thu_cong.js mà quên yml thì vẫn xanh. Sửa một dòng: `PHUT_CONG_CHAY = TRAN_A13 / 60 + 15`. — C16 (bịt bằng KHOÁ, không bằng LỜI DẶN) · K3.
5. viec/KHUNG-GIO-2/bang_chung_do.txt:30 ghi "lần chạy --day-du trên 16593f5d, ghi ở trang_thai.md", nhưng trang_thai.md (105 dòng) không có lần chạy nào sau vá: grep "16593" → 0. Kết quả `npm test` / `--day-du` gần nhất trong đó là số đo TRƯỚC vá (dòng 23-24). Cũng chưa có kết quả `node tu_chay/cong.js chay` (LUAT 6.3), chưa có "HEAD ĐÃ KIỂM". — K1 (trỏ tới bằng chứng không tồn tại). Có thể phiên chính đang chạy dở.

NGHI NGỜ:
- Ngưỡng `NGUONG_THU_CONG_DON_VI` (kiem_tra:809): code để 146, phiếu dòng 47 cho phép đúng "142 → 145". 146 = T đo được, đúng luật bánh cóc, và đã ghi ở trang_thai "Làm tiếp". Nhưng đây là lệch chữ phiếu: chat cần xác nhận.
- Trần 1800 s / job 45 phút: dư 69 % là so với số đo trên máy mây 4 lõi, không phải GitHub runner (runner private chỉ 2 vCPU). Chưa có số đo `--day-du` thật trên Actions.
- cong.js:392 chỉ in `ghi` / `lyDo` lúc cong.js chạy xong. Sau A13 quá trần còn A11-PR (mỗi bài trần 300 s) và HOC-1. Nếu cả job vượt 45 phút, GitHub giết job thì dòng "quá trần" và dòng thời gian đều mất. Gọn hơn: in dòng A13 ngay ra stderr khi lệnh xong.
- Log không có dòng nào nói "đã bỏ chạy trùng `npm test`". Người đọc log PR sau gộp sẽ thấy `npm test` biến mất mà không rõ vì sao. Thêm một `ghi.push` là đủ.
- tu_chay/THIET_KE.md:362 ("`lenh_bai_thu`, `lenh_kiem_day_du` đều thoát 0 (A13)") và :219 chưa nói tới việc bỏ trùng; chỉ dòng 780-783 có. — K4 tài liệu, nhẹ.
- Khoá ở kiem_tra không nhận dạng một dòng `if (DAY_DU) chayBaiThat(…)` (chỉ THÊM phép, hợp lệ) — sẽ báo đỏ. Chấp nhận được vì thông báo bảo "xét lại cổng", nhưng là K5 về sau.
- PR của chính việc này bị chấm bằng cổng main (trần 900 s, job 30 phút), trong khi `--day-du` đo được 1064 s > 900 s, nên chạy lại job có thể vẫn đỏ mãi. Chat cần chuẩn bị đường gộp.

NGHIỆM THU:    3/4 mục có bằng chứng · mục thiếu: "Không đổi kết quả đạt / hỏng của bất kỳ bài nào"
CHƯA SOÁT ĐƯỢC: không chạy lại thu_cong.js, dot_bien.py, npm test, --day-du; đột biến posttest SỐNG là kết luận đọc code; hồi quy PATH kết luận
  từ đọc dòng 53 và 591-593; hành vi thật trên GitHub runner; client/src và đường tiền không đụng. Diff code ~120 dòng, quá ngân sách 30–80
  (phần dư chủ yếu là refactor congMod); ban_nhap.diff đã áp xong, để lại chỉ thêm rác hồ sơ.
BÀI HỌC:
- KHOÁ: thu_cong.js thêm phép "env của cong() gọi thẳng có PATH"; PHUT_CONG_CHAY suy ra từ TRAN_A13; ca posttest + đột biến cho cả hai vế
  pretest/posttest vào dot_bien.py; khoá --day-du lọc thêm `process.argv` / `--day-du`.
- NGUYÊN TẮC (K4/K7): gom một khối code thành hàm thì giữ nguyên THỨ TỰ đánh giá — hàm đọc trạng thái toàn cục (envSach đọc process.env)
  phải được gọi trước khi khối đó xoá trạng thái ấy.
- NGUYÊN TẮC (K1): bằng chứng trỏ "ghi ở file X" thì X phải có dòng đó ở cùng commit.
```

### Vòng sửa 1 (8b3a5e07 … 8295871b)
| Lỗi | Sửa | Khoá |
|---|---|---|
| 1 congMod mất PATH | `const moi = envSach()` TRƯỚC vòng xoá; chú thích sửa | phép `KHUNG-GIO-2 congMod: lệnh A13 chạy với PATH của bài thử` (bộ kiểm giả ghi PATH ra file) + đột biến VS-ENV-sau-xoa |
| 2 posttest không ca | ca `KHUNG-GIO-2 A13 bỏ trùng có posttest → npm test vẫn chạy` | VS-BO-TRUNG-bo-pretest, VS-BO-TRUNG-bo-posttest |
| 3 khoá chỉ lọc tên biến | lọc thêm chuỗi cờ + `process.argv` (tách chữ, khối tự không khớp); chú thích khớp phép | (bộ kiểm — chạy lại ở "Kiểm sau soát vòng 1") |
| 4 trần ↔ job là lời dặn | `PHUT_CONG_CHAY = TRAN_A13 / 60 + 15` | DB yml 45 → 30/20/60 vẫn bắt |
| 5 bằng chứng trỏ chỗ không có | bang_chung_do.txt viết lại, trỏ mục "Kiểm sau soát vòng 1" (ghi dưới) | — |
| nghi ngờ: log không nói bỏ trùng | `ghi.push('A13 bỏ chạy trùng `npm test` — …')` | ca A13 ĐẠT đòi dòng này + BV-GHI-BO-TRUNG |
| nghi ngờ: THIET_KE:362 | thêm câu bỏ trùng | — |
- Ca quá trần đổi trần 1 s → 2 s, bộ kiểm giả ngủ 8 s (cho node kịp ghi PATH khi máy bận).
- `NGUONG_THU_CONG_DON_VI` → **147** (thêm ca posttest). Phiếu ghi 145 theo số ước cũ của máy — 147 là T đo được (bánh cóc đòi = T); chat xác nhận.
- Không làm (nghi ngờ còn lại): in dòng A13 ngay ra stderr — job 45 phút = trần 1800 s + 900 s dư cho npm ci / A11 (đo ~1–2 phút), nên job
  không bị giết trước khi cong.js in; giữ một chỗ in như các kiểm khác.
