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
| bỏ trùng không áp khi có `pretest` | VS-BO-TRUNG-bo-pretest | KHUNG-GIO-2 A13 bỏ trùng có pretest | BẮT (chạy lại) |
| bỏ trùng không áp khi có `posttest` | VS-BO-TRUNG-bo-posttest | KHUNG-GIO-2 A13 bỏ trùng có posttest | BẮT (chạy lại) |
| dòng log "A13 bỏ chạy trùng" | BV-GHI-BO-TRUNG | KHUNG-GIO-2 A13 ĐẠT | BẮT (chạy lại) |
| congMod giữ PATH (bài thử) | VS-ENV-sau-xoa | KHUNG-GIO-2 congMod | BẮT (chạy lại) |
ĐỐI CHỨNG: thoát 0 → XANH. 8/8 BẮT, 0 SỐNG, 0 LẠC (lần đầu, head 31dc264d).
**Chạy lại sau vòng sửa 1** (head cf3f3139, `git archive` → `python3 viec/KHUNG-GIO-2/dot_bien.py`): ĐỐI CHỨNG thoát 0 → XANH; **12/12 BẮT**
(BV-BO-TRUNG / VS-BO-TRUNG-luon neo lại vào hàm `trung`). Từ cf3f3139 tới HEAD cuối, cong.js không đổi; thu_cong.js chỉ đổi tên một ca (fadc5e38,
mẫu `ca` của dot_bien.py là tiền tố "KHUNG-GIO-2 A13 ĐẠT" — vẫn khớp).
Tên đột biến: BV-TRAN-cu, VS-TRAN-so-cung, BV-QUA-TRAN, VS-QUA-TRAN-khong-so, BV-GHI-GIO, BV-BO-TRUNG, VS-BO-TRUNG-luon, VS-BO-TRUNG-bo-pretest,
VS-BO-TRUNG-bo-posttest, BV-GHI-BO-TRUNG, VS-ENV-sau-xoa, BV-JOB-30.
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
| 3 khoá chỉ lọc tên biến | lọc thêm chuỗi cờ + `process.argv` (tách chữ, khối tự không khớp); chú thích khớp phép | chưa đủ — soát vòng 2 lỗi 1, sửa ở vòng sửa 2 |
| 4 trần ↔ job là lời dặn | `PHUT_CONG_CHAY = TRAN_A13 / 60 + 15` | DB yml 45 → 30/20/60 vẫn bắt |
| 5 bằng chứng trỏ chỗ không có | bang_chung_do.txt viết lại — nhưng vẫn trỏ một mục chưa ghi (soát vòng 2 lỗi 2); vòng sửa 2 ghi thẳng kết quả | — |
| nghi ngờ: log không nói bỏ trùng | `ghi.push('A13 bỏ chạy trùng `npm test` — …')` | ca A13 ĐẠT đòi dòng này + BV-GHI-BO-TRUNG |
| nghi ngờ: THIET_KE:362 | thêm câu bỏ trùng | — |
- Ca quá trần đổi trần 1 s → 2 s, bộ kiểm giả ngủ 8 s (cho node kịp ghi PATH khi máy bận).
- `NGUONG_THU_CONG_DON_VI` → **147** (thêm ca posttest). Phiếu ghi 145 theo số ước cũ của máy — 147 là T đo được (bánh cóc đòi = T); chat xác nhận.
- Không làm (nghi ngờ còn lại): in dòng A13 ngay ra stderr — job 45 phút = trần 1800 s + 900 s dư cho npm ci / A11 (đo ~1–2 phút), nên job
  không bị giết trước khi cong.js in; giữ một chỗ in như các kiểm khác.

## Soát độc lập — vòng 2 (/ra-soat, agent general-purpose, HEAD cdceaf83) — chép nguyên
```
KHÔNG ĐẠT

Tóm tắt: vòng sửa 1 đã sửa đúng lỗi 1, 2 và 4. Lỗi 3 (khoá "--day-du chỉ THÊM phép") mới sửa được một phần: khoá vẫn không nhìn thấy ~555 dòng của bộ kiểm, gồm đúng vùng có các lời gọi chayBaiThat. Lỗi 5 lặp lại y hệt: bằng chứng trỏ tới một mục mà trang_thai.md không có.

Kiểm 5 lỗi vòng 1:
- Lỗi 1 (congMod mất PATH): ĐÃ SỬA. tu_chay/thu_cong.js:592-594 gọi `const moi = envSach()` TRƯỚC vòng xoá. Có phép PATH (:625) và đột biến VS-ENV-sau-xoa (dot_bien.py, chuỗi neo khớp đúng 1 lần).
- Lỗi 2 (posttest không có ca): ĐÃ SỬA. Ca pretest ở thu_cong.js:298-299 và posttest ở :300-301 có scripts.test = lệnh gốc, nên chỉ vế pretest/posttest ngăn việc bỏ trùng. Mỗi vế có một đột biến VS-BO-TRUNG-bo-pretest / -bo-posttest; chuỗi neo ở cong.js:259 khớp 1 lần.
- Lỗi 3: CHƯA ĐỦ (xem LỖI 1 bên dưới).
- Lỗi 4: ĐÃ SỬA. thu_cong.js:709 có `PHUT_CONG_CHAY = TRAN_A13 / 60 + 15`, và kiemTran (:710-712) buộc cong.js phải có `TRAN_LENH_A13_GIAY = ${TRAN_A13}`.
- Lỗi 5: LẶP LẠI (xem LỖI 2 bên dưới).

LỖI TÌM ĐƯỢC:
1. kiem_tra_truoc_khi_giao.js:837 — khoá "--day-du chỉ THÊM phép" bị mù từ dòng 110 tới 664 (khoảng 45 % file), nên báo xanh oan (khuôn K3), kèm K4 và K1.
   - Khoá dùng `boGhiChu()` (:86-90). Regex bỏ khối chú thích `/\*[\s\S]*?\*\//` khớp nhầm `/*` trong chuỗi `Cú pháp server/*.js` (:110) và chỉ đóng ở `*/` tại :664. Cả vùng 110–664 bị xoá trước khi soi.
   - Mình đo (node chỉ đọc file, không ghi gì): khoá chỉ thấy MỘT dòng `if (DAY_DU) {` trong khi file có hai (:325 và :1187). Dòng :325 nằm trong vùng mù.
   - Chèn `if (!DAY_DU) chayBaiThat('cong_cu/thu_X.js');` ở dòng 553 (giữa các chayBaiThat :551-554) thì khoá cho LỌT. Chèn cùng dòng ở 801 thì BẮT.
   - Tức là đúng mẫu nguy hiểm khoá được dựng ra để chặn, viết vào đúng chỗ người ta sẽ viết nó, lại đi qua được. Khi đó cổng A13 đã bỏ `npm test` nên phép bị bỏ ở --day-du sẽ không còn ai chạy.
   - Đột biến tay trong bang_chung_do.txt:31 chèn "sau khối khoá" (~:842, ngoài vùng mù) nên không lộ ra lỗi này.
   - K4: chép hàm có sẵn (boGhiChu) thì chép luôn lỗ của nó.
   - K1: chú thích :831 hứa "Mọi dòng (ngoài chú thích)…", mục "Giới hạn" ở :832 chỉ nêu `else`, và cong.js:328 viện dẫn "kiem_tra… khoá" — cả ba đều nói quá.
   - Hiện tại hành vi vẫn ĐÚNG: grep chỉ ra 5 dòng dùng cờ, mọi dòng đều chỉ thêm phép. Lỗi nằm ở chỗ khoá không bảo vệ được tương lai.
   - Cách gọn: soi từng dòng của file thô, cắt đuôi `//…` theo từng dòng, bỏ các dòng bắt đầu bằng `*` hay `/*`; không dùng regex khối chú thích nhiều dòng. Thêm một đột biến chèn dòng `if (!DAY_DU) chayBaiThat(…)` vào GIỮA khối chayBaiThat (~:552).
2. viec/KHUNG-GIO-2/bang_chung_do.txt:33-34 và trang_thai.md:148, :150 trỏ tới mục "Kiểm sau soát vòng 1" — grep trong trang_thai.md ở HEAD cdceaf83 ra 0 chỗ. Đây là lỗi 5 vòng 1 lặp lại y nguyên (K1).
   - Hệ quả (K3): hai vế mới của khoá (chuỗi cờ `--day-du` và `process.argv`, commit f587bffe) không có bằng chứng đột biến nào. Đột biến tay duy nhất chạy trên 31dc264d, trước khi mở rộng. Luật 11.11: "chặn … phải có đột biến cho TỪNG vế kiểm".
   - trang_thai.md:91-102 vẫn ghi "8/8 BẮT, head 31dc264d". Kết quả 12/12 phiên chính nêu chưa được ghi ở đâu.
   - Kết quả --day-du cuối cùng (250 PASS, bang_chung_do.txt:33) là của 0a7b0a18, trước f587bffe đổi bộ kiểm. Trên HEAD chưa có lần --day-du nào được ghi.

NGHI NGỜ:
- kiem_tra:835 — danh sách trắng chỉ so NỘI DUNG dòng, không đếm số lần, nên có thể thêm bao nhiêu khối `if (DAY_DU) {` mới tuỳ ý, bất kể thân khối làm gì. Mình thử `const { argv } = process;` + `'--'+'day-du'` cũng LỌT. Đây là đường lách cố ý, nặng nhẹ tuỳ chat cân nhắc.
- Bỏ `npm test` làm cổng mất phần chạy dưới môi trường npm (biến npm_*, PATH node_modules/.bin, .npmrc). Bài nào chỉ đỏ khi chạy qua npm sẽ không còn bị cổng bắt. Mình chưa thấy bài nào như vậy: grep `npm_` chỉ ra thu_gia_lap.js:276, và bài này chỉ chạy ở --day-du. Liên quan nghiệm thu "không đổi kết quả đạt / hỏng".
- Ca quá trần (thu_cong.js:611-628) là ca thời gian: trần 2 s, kiểm `[2-4] s`, và node phải kịp ghi PATH trong 2 s. Ca này chạy chung đợt nặng (3 phần song song, bên trong --day-du). KHUON_LOI K3 đòi chạy lặp ≥ 3 lần — hồ sơ không ghi đã lặp.
- Khi lệnh quá trần, cổng chỉ giết `bash`/node bộ kiểm. Tiến trình cháu (execSync để stderr kế thừa ống) có thể giữ ống, làm spawnSync chờ thêm và làm job dài ra. Chỉ xảy ra ở nhánh lỗi, mình chưa đo.
- Tên ca "KHUNG-GIO-2 A13 ĐẠT: … bộ kiểm chạy MỘT lần" (thu_cong.js:302-303) nói nhiều hơn phép kiểm: phép chỉ kiểm vắng dòng `A13 \`npm test\``, không đếm số 'k' trong THU_DAU (K3, tên ca nói một đằng).
- `NGUONG_THU_CONG_DON_VI` = 147 (kiem_tra:809) trong khi phiếu ("Chat sửa phiếu 22.12") ghi "142 → 145". Số 147 đúng luật bánh cóc, nhưng chat chưa xác nhận.
- tu_chay/cong_github.yml:82, tên bước "Cổng chạy (npm ci, bài thử trên code gốc, npm test, --day-du)", còn chữ npm test (K4 tài liệu, nhẹ; chưa kiểm kiemYml có khoá tên bước không).
- Trần 1800 s và job 45 phút được tính theo số đo máy mây 4 lõi, chưa có số đo trên GitHub runner.
- Code đổi khoảng 106 dòng thêm (kiem_tra 13, cong.js 18, thu_cong.js 65, yml 2, THIET_KE 8), quá ngân sách 30–80 dòng.

NGHIỆM THU:    1/3 mục có bằng chứng · mục thiếu:
- "PR đầu tiên sau gộp: cong-chay xanh lượt đầu" — chỉ kiểm được sau khi gộp và cài, không phải lỗi code.
- "Không đổi kết quả đạt / hỏng của bất kỳ bài nào" — chưa có --day-du / cổng chay trên HEAD (đang chạy), cộng thêm nghi ngờ về môi trường npm ở trên.
Mục 1 (đỏ gốc / xanh head, đột biến trần cũ và thông báo rỗng) có bằng chứng: bang_chung_do.txt ghi 15 chỗ hỏng trên gốc, 418 phép xanh ở 8295871b; trang_thai:93-97 ghi BV-TRAN-cu, VS-TRAN-so-cung, BV-QUA-TRAN, VS-QUA-TRAN-khong-so đều BẮT. Từ 8295871b tới HEAD chỉ đổi file trong viec/.
Phần "Phải làm" 1–5 đều có trong code và hồ sơ. Riêng `.github/workflows/cong.yml` không sửa (deny Edit, chờ chủ quán chạy cai_dat.sh — đã ghi trong hồ sơ).

CHƯA SOÁT ĐƯỢC:
- Không chạy thu_cong.js, dot_bien.py, npm test, --day-du, cong.js (theo lệnh). Các kết luận "LỌT/BẮT" về khoá là mình mô phỏng bộ lọc bằng node chỉ đọc file, không chạy bộ kiểm thật.
- Hành vi thật trên GitHub runner.
- Kết quả cổng chay trên HEAD.
- Đường tiền (P3/P4) và client/dist (P1): PR không đụng server/ hay client/ (git diff --name-only chỉ có tu_chay/, kiem_tra_truoc_khi_giao.js, viec/), nên không áp dụng.
- Không xem được nhánh viec/* khác: `git ls-remote` bị người gác chặn; `git branch -r` chỉ thấy origin/viec/KHUNG-GIO-2.

BÀI HỌC:
- KHOÁ: phép tự soi file của chính bộ kiểm không được dùng `boGhiChu()` gốc (regex khối chú thích nhiều dòng bị `/*` trong chuỗi như `server/*.js` đánh lừa). Đề xuất một phép canh: phần boGhiChu ăn mất của kiem_tra_truoc_khi_giao.js không được vượt quá phần chú thích thật (hoặc: không có khối "chú thích" nào chứa dòng code chayBaiThat/chac).
- KHOÁ: đột biến của một phép quét cả file phải chèn mẫu nguy hiểm ở NHIỀU vị trí (đầu, giữa vùng đông code, cuối), không chỉ ngay sau khối khoá.
- NGUYÊN TẮC (K3/K4): dùng lại hàm tiện ích có sẵn cho một phép mới thì thử nó trên đúng file đích: đếm xem kết quả còn đủ các dòng grep thô thấy không (ở đây grep thấy 2 dòng `if (DAY_DU) {`, khoá thấy 1).
- NGUYÊN TẮC (K1, lặp lần 2): sửa lỗi "bằng chứng trỏ chỗ không có" thì không được trỏ tiếp tới một mục "sẽ ghi sau". Chỉ trỏ tới dòng ĐÃ có ở cùng commit, hoặc để trống và ghi CHƯA KIỂM.
```

### Vòng sửa 2 (53a11830, fadc5e38, 2ed413df)
| Lỗi | Sửa | Khoá / bằng chứng |
|---|---|---|
| 1 khoá mù vùng 110–664 (boGhiChu) | khoá soi TỪNG DÒNG thô (bỏ dòng mở đầu `//` `/*` `*`, cắt đuôi ` // …`), không qua boGhiChu; so ĐÚNG danh sách cả số lần (đã sắp: hai `if (cờ) {`) | phép tự đột biến trong bộ kiểm: chèn ở dòng 120 (vùng từng mù) `if (!cờ) chayBaiThat`, giữa file `if (!cờ) dong.push`, cuối file đọc thẳng argv, giữa file chuỗi cờ trần, giữa file thêm một `if (cờ) {` → cả 5 phải lệch |
| nghi ngờ: không đếm số lần | so mảng đã sắp, nên thêm khối `if (cờ) {` thứ ba → ĐỎ (ca thứ 5 tự đột biến) | như trên |
| 2 bằng chứng trỏ mục chưa có | bảng đột biến ghi 12/12 (trên); kết quả chạy ghi THẲNG dưới đây, không trỏ "sẽ ghi" | — |
| nghi ngờ: tên ca A13 ĐẠT nói quá | đổi tên "… + dòng bỏ trùng, không chạy npm test riêng" | — |
| nghi ngờ: tên bước yml còn "npm test" | "--day-du bao trùm npm test" | — |
Đối chứng khoá CŨ (f587bffe, qua boGhiChu) trên cùng chỗ chèn — script nháp chỉ đọc file:
  dòng 120 `if (!DAY_DU) chayBaiThat('x');` → khoá cũ LỌT · dòng 553 cùng dòng → LỌT · dòng 618 `if (!DAY_DU) dong.push('x');` → LỌT · dòng 618 `if (DAY_DU) {` → LỌT.
  Khoá mới trên HEAD 2ed413df: `npm test` → `✓ bản đầy đủ chỉ THÊM phép …: dòng nhắc cờ / argv ĐÚNG danh sách trắng, cả số lần` và
  `✓ khoá bản đầy đủ: chèn dòng nhắc cờ / argv ở đầu, giữa, cuối file đều bị bắt (tự đột biến)`; ĐẾM PASS 245 · FAIL 0 · CẢNH BÁO 4.
Không làm (nghi ngờ còn lại, ghi ở CHƯA KIỂM): lách cố ý (`const { argv } = process`, ghép chữ) — khoá chống quên, không chống cố ý; môi trường
npm_* (grep chỉ thu_gia_lap.js, bài này chạy trong --day-du); tiến trình cháu giữ ống khi quá trần (nhánh lỗi).

## Kết quả chạy (ghi thẳng, theo commit)
- thu_cong.js trên 2ed413df: `thu_cong: 418 phép · 0 chỗ hỏng` (147 đơn vị). Ca quá trần (ca thời gian, K3 đòi ≥ 3 lần): xanh ở 8295871b ×2 và 2ed413df ×1 (chạy riêng), và trong cổng chay
  cdceaf83 (bên trong --day-du, chạy chung đợt nặng) — 4/4 lần xanh; trên gốc đỏ đúng dự kiến.
- `npm test -- --day-du` trên 0a7b0a18: PASS 250 · FAIL 0 · CẢNH BÁO 4 (2 cảnh báo A8 bản cài lệch + 2 cảnh báo cũ của main).
- `node tu_chay/cong.js chay . 59c9b26d^ HEAD viec/KHUNG-GIO-2` trên cdceaf83:
  · A13 bỏ chạy trùng `npm test` — bản --day-du của nó (lenh_kiem_day_du) chạy lại toàn bộ
  · A13 `node kiem_tra_truoc_khi_giao.js --day-du`: 1009 s / trần 1800 s
  ✗ [A8] bản cài lệch kết quả cai_dat.js: .claude/tu_chay/THIET_KE.md, .claude/tu_chay/cong.js, .claude/tu_chay/cong_github.yml, .claude/tu_chay/thu_cong.js, .github/workflows/cong.yml — chủ quán chạy bash tu_chay/cai_dat.sh trên nhánh việc
  ✗ CỔNG ĐỎ (CHẠY) — 1 lý do
  (A8 = chờ chủ quán cài, đúng dự kiến; mọi phép khác đạt.)
