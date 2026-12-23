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
Không làm (nghi ngờ còn lại): lách cố ý (`const { argv } = process`, ghép chữ) — khoá chống quên, không chống cố ý; môi trường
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

## Soát độc lập — vòng 3 (/ra-soat, agent general-purpose, HEAD cb4da5b9) — chép nguyên
```
KHÔNG ĐẠT (chỉ còn lỗi NHẸ, không có lỗi NẶNG)

Tóm tắt: vòng sửa 2 đã sửa đúng lỗi chính của vòng 2. Khoá "bản đầy đủ chỉ THÊM phép" giờ soi từng dòng thô và thấy đủ cả hai dòng `if (DAY_DU) {` (dòng 325 và 1196). Mình chạy mô phỏng chỉ đọc (/tmp/claude-0/s/778168184779/scratchpad/khoa.js và khoa2.js): chèn `if (!DAY_DU) chayBaiThat` ở dòng 120, 553 hay 618 đều bị bắt; thêm khối `if (DAY_DU) {` thứ ba cũng bị bắt vì khoá so cả số lần. Nếu khoá quay về dùng boGhiChu thì phép chính đỏ (boGhiChu chỉ thấy 5 dòng, danh sách cần 6). Lỗi 2 vòng 2 cũng đã sửa: kết quả chạy giờ ghi thẳng ở trang_thai.md:241-250. 12 chuỗi neo của dot_bien.py đều khớp đúng 1 lần trên HEAD, và mỗi ca được trỏ tới đều có trong thu_cong.js (/tmp/claude-0/s/778168184779/scratchpad/neo.py).

LỖI TÌM ĐƯỢC:
1. kiem_tra_truoc_khi_giao.js:837-844 — Vế `process.argv` của khoá không có đột biến riêng (K3, luật 11.11 "đột biến cho TỪNG vế kiểm") — NHẸ.
   - Ca chèn duy nhất có `process.argv` (dòng 842) cũng chứa chuỗi `--day-du`, nên luôn bị vế chuỗi cờ bắt trước.
   - Mô phỏng: bỏ `ar` khỏi danh sách `[co, cd, ar]` thì phép chính vẫn xanh, phép tự đột biến vẫn xanh (SỐNG).
   - Hệ quả: dòng `if (process.argv.length > 2) return;` lọt qua khoá.
   - Ngoài ra, chèn ở "đầu / giữa / cuối" là thừa: dongCo không phụ thuộc vị trí, nên vị trí không bao giờ đổi được kết quả. Lỗi boGhiChu thì phép chính đã bắt nhờ so số lần.
   - Gọn hơn: mỗi vế một ca chèn chỉ chứa đúng vế đó (`DAY_DU` / `'--day-du'` / `process.argv.length`), cộng một ca đếm số lần.
2. cong.js:257-259 + ke_hoach.md:57 — Luồng "package.json hỏng / không đọc được → không bỏ trùng" (nhánh `catch { return null; }`) không có ca, không có đột biến (K3). ke_hoach.md:57 lại ghi luồng này được ca `A13 npm test đỏ` phủ, nhưng ca đó dùng GOI_KHAC là JSON hợp lệ (thu_cong.js:76, :293) — khẳng định sai (K1). Hậu quả thực tế thấp vì `npm ci` (cong.js:289) sẽ đỏ trước khi gặp package.json hỏng — NHẸ.
3. trang_thai.md:238 — Câu "(nghi ngờ còn lại, ghi ở CHƯA KIỂM)" trỏ tới mục CHƯA KIỂM chưa có ở HEAD (grep chỉ ra dòng 223 và 238). Đây là lần thứ 3 lặp khuôn "trỏ tới mục sẽ ghi sau" (K1). Nội dung vẫn có ngay trên dòng đó nên không mất thông tin — NHẸ.
4. Tài liệu còn câu cũ sau khi bỏ chạy trùng (K4 tài liệu) — NHẸ:
   - cong.js:5 (dòng hướng dẫn chế độ chay) vẫn ghi "npm ci, bài thử trên gốc, npm test".
   - cong.js:339 vẫn ghi "không làm đổi kết quả npm test".
   - cong_github.yml:6 viết thẳng "trần 1800 s" trong chú thích, không có khoá → đổi trần là chú thích sai mà không ai báo.
5. Hồ sơ không có mục "Ảnh hưởng" (cái gì ĐỔI / cái gì PHẢI GIỮ NGUYÊN) như LUAT_XAY_APP §9.1 đòi cho việc thường. ke_hoach.md có mục "Luồng hợp lệ (K5)" và "Đường song song (K4)" làm gần đúng việc này, nhưng không đúng tên mục, và chưa ghi rà các nhánh việc song song (§9.3) — NHẸ.
6. Code đổi khoảng 110 dòng (kiem_tra +22, cong.js +17, thu_cong.js ~+60, yml 3, THIET_KE 8), vượt ngân sách 30–80 của phiếu — NHẸ (đã nêu ở vòng trước).

NGHI NGỜ:
- kiem_tra_truoc_khi_giao.js:838 — dòng bắt đầu bằng `/*` bị bỏ cả dòng, kể cả khi sau `*/` còn code. Mô phỏng: `/* tạm */ if (!DAY_DU) chayBaiThat("x");` LỌT. Chú thích dòng 833 có ghi giới hạn này. Kiểu `} else {` sau `if (DAY_DU) {` cũng không bắt được (đã ghi giới hạn), mà đây lại là cách viết "quên" tự nhiên nhất.
- K5 về sau: khoá đỏ với mọi dòng code hợp lệ mới có chữ `--day-du`. Ví dụ `dong.push('… chạy --day-du …')`, hoặc chú thích cuối dòng không đúng dạng ` // ` như `//--day-du` hay `/* --day-du */`. Muốn sửa danh sách trắng thì phải sửa file luật, cần chủ quán duyệt. Đúng ý "xét lại cổng", nhưng sẽ làm việc khác dừng.
- Hôm nay không dòng nào bị báo oan: mô phỏng trên HEAD ra `lech = false`. Phép tự đột biến không thể đỏ oan khi file đổi độ dài, vì nó không phụ thuộc vị trí.
- `NGUONG_THU_CONG_DON_VI` = 147 (kiem_tra:809), trong khi phiếu ("Chat sửa phiếu 22.12") ghi 142 → 145. Ghi 145 thì vẫn không đỏ, vì T > ngưỡng chỉ in dòng nhắc (kiem_tra:821). Siết chặt hơn là đúng luật bánh cóc, nhưng lệch chữ phiếu — chat cần xác nhận.
- Job 45 phút = một trần A13 + 15 phút. Nếu không bỏ trùng được (PR có pretest/posttest) thì A13 tối đa 2 × 1800 s > 2700 s. Lệnh quá trần mà sau đó còn npm ci, A11, HOC-1 thì GitHub có thể giết job trước khi cong.js in dòng "quá trần" (cong.js chỉ in lúc xong). Chỉ xảy ra ở nhánh lỗi.
- Cổng tin rằng "`X --day-du` bao trùm `X`" theo cấu hình. Chỉ POS có khoá trong bộ kiểm; nếu một kho khác dùng chung tu_chay với cấu hình kiểu `npm test` + `node kiem.js --day-du` thì sẽ bỏ trùng mà không có khoá nào canh (THIET_KE:220 ghi "app khác cũng nối qua lenh_kiem_day_du").
- trang_thai.md chưa có dòng "HEAD ĐÃ KIỂM" → cổng tĩnh A19 (cong.js:236-240) sẽ đỏ cho tới bước 11. Đây là việc của quy trình, không phải lỗi code.

NGHIỆM THU:    1/3 mục có bằng chứng · mục thiếu:
- (1) Đỏ trên gốc / xanh sau vá + đột biến trần cũ và thông báo rỗng bị bắt — CÓ:
  - bang_chung_do.txt: 15 chỗ hỏng trên gốc, 418 phép xanh ở 8295871b.
  - trang_thai.md:94-97, 107: BV-TRAN-cu, VS-TRAN-so-cung, BV-QUA-TRAN, VS-QUA-TRAN-khong-so đều BẮT, 12/12 trên cf3f3139.
  - Từ cf3f3139 tới HEAD, cong.js không đổi; thu_cong.js chỉ đổi tên một ca.
- (2) PR đầu tiên sau gộp: cong-chay xanh lượt đầu — chỉ kiểm được sau khi gộp và chủ quán chạy cai_dat.sh, không tính là lỗi code.
- (3) Không đổi kết quả đạt / hỏng của bài nào — CHƯA ĐỦ, nhưng không do lỗi code:
  - npm test trên 2ed413df: 245 PASS · 0 FAIL.
  - Cổng chay trên cdceaf83: chỉ đỏ A8 (chờ chủ quán cài), nhưng cdceaf83 là trước lần viết lại khoá 53a11830.
  - Chưa có lần `--day-du` nào trên code hiện tại; cổng trên cb4da5b9 đang chạy.
- Phần "Phải làm" 1–5 đều có trong code và hồ sơ. `.github/workflows/cong.yml` cố ý không sửa (máy bị chặn sửa `.github/`, chờ chủ quán chạy cai_dat.sh).

CHƯA SOÁT ĐƯỢC:
- Theo lệnh, mình không chạy thu_cong.js, dot_bien.py, npm test, --day-du, cong.js. Mọi kết luận LỌT / BẮT / SỐNG của khoá là mô phỏng bằng node chỉ đọc file, dùng lại đúng các biểu thức của kiem_tra:837-844.
- Kết quả cổng chay trên cb4da5b9. Hành vi thật trên GitHub runner (số đo chỉ có trên máy mây 4 lõi).
- Các nhánh `viec/*` song song: chỉ thấy origin/viec/KHUNG-GIO-2; origin/main không có ở bản tải này.
- Đường tiền (P3/P4) và client/dist (P1): không áp dụng — `git diff --name-only 59c9b26d^ HEAD` chỉ có tu_chay/, kiem_tra_truoc_khi_giao.js, viec/KHUNG-GIO-2/; không đụng server/, client/, cũng không đụng file Cấm.

BÀI HỌC:
- KHOÁ: phép tự đột biến của một khoá nhiều vế phải có mỗi vế một ca chèn chỉ chứa đúng vế đó (ở đây vế `process.argv` SỐNG). Đột biến "gỡ một vế khỏi danh sách tìm" phải làm khoá đỏ.
- NGUYÊN TẮC (K3): đột biến theo vị trí (đầu / giữa / cuối) chỉ có nghĩa khi phép kiểm có trạng thái theo vị trí (như regex khối chú thích). Phép soi từng dòng độc lập thì đột biến vị trí không chứng minh gì — chọn đột biến theo VẾ.
- NGUYÊN TẮC (K1, lặp lần 3): trong hồ sơ không viết "ghi ở <mục>" khi mục đó chưa có ở cùng commit — kể cả mục CHƯA KIỂM của báo cáo 7 mục sẽ viết sau.
- NGUYÊN TẮC (K3/K1): kế hoạch ghi "luồng X được ca Y phủ" thì ca Y phải thật sự dựng đúng đầu vào X (ke_hoach.md:57: "package.json hỏng" ↔ ca dùng JSON hợp lệ).
```
Lần soát cuối chỉ còn lỗi NHẸ (không tiền / điểm / ví, không lộ thông tin, không ngoài Phạm vi, không file Cấm) → LUAT_XAY_APP 6.5: vòng sửa 4 ngay
trong phiếu, không gọi agent soát nữa.

### Vòng sửa 4 (7149c057 … d09cbb70)
| Lỗi soát 3 | Sửa | Khoá / bằng chứng |
|---|---|---|
| 1 vế argv không đột biến riêng; đột biến vị trí thừa | phép tự đột biến theo VẾ: 4 dòng chèn, mỗi dòng đúng một vế — `if (!DAY_DU) chayBaiThat('x');` (tên cờ), `const x = '--day-du';` (chuỗi cờ), `if (process.argv.length > 2) return;` (argv), `if (DAY_DU) {` (số lần) | script nháp chỉ đọc mô phỏng đột biến gỡ từng vế (dưới) |
| 2 nhánh catch không ca + câu kế hoạch nói quá | ca `KHUNG-GIO-2 A13 package.json đọc lỗi (không scripts) → không bỏ trùng, npm test vẫn chạy`; sửa ke_hoach.md:57 | VS-BO-TRUNG-json-hong (catch trả lệnh gốc → bỏ trùng) |
| 3 con trỏ "ghi ở CHƯA KIỂM" | bỏ con trỏ, nội dung đã ở ngay dòng đó | — |
| 4 tài liệu cũ | cong.js:5 "lệnh kiểm (A13)", cong.js:339 "kết quả lệnh kiểm A13", cong_github.yml:6 trỏ tên hằng `TRAN_LENH_A13_GIAY` thay số | — |
| 5 thiếu mục Ảnh hưởng | thêm mục `## Ảnh hưởng` (dưới) | — |
| 6 vượt ngân sách | không sửa — ghi CHƯA KIỂM / Bài học | — |
- Ca JSON hỏng thật (`{ hong`) KHÔNG dùng được: node đọc package.json gần nhất nên MỌI lệnh `node …` cũng đỏ (2 lý do, ca không cô lập nhánh) —
  thấy khi chạy (soLyDo 1 đỏ). Thay bằng JSON hợp lệ không có `scripts` → `x.pretest` ném → cùng nhánh catch; npm test đỏ "Missing script", --day-du xanh.
- `NGUONG_THU_CONG_DON_VI` → **148** (+1 ca). Phiếu ghi 145 (số ước cũ); 148 = T đo được — chat xác nhận.
- Đột biến gỡ từng vế của khoá (`node /tmp/claude-0/s/778168184779/scratchpad/khoa_ve.js kiem_tra_truoc_khi_giao.js`, chép đúng biểu thức của b4563c4d):
  khoá nguyên → phép chính xanh, không lọt · gỡ vế tên cờ → phép chính ĐỎ · gỡ vế chuỗi cờ → lọt `const x = '--day-du';` · gỡ vế argv → lọt
  `if (process.argv.length > 2) return;` · gỡ đếm số lần → lọt `if (DAY_DU) {`. Mỗi vế gỡ ra đều làm khoá đỏ.
- Giới hạn khoá còn lại (đã ghi trong chú thích bộ kiểm): dòng mở đầu `/*` có code sau `*/`; `} else {` sau `if (DAY_DU) {`; lách cố ý. Khoá chống
  QUÊN, không chống cố ý.

## Ảnh hưởng (LUAT_XAY_APP §9.1 — grep tên thật)
- ĐỔI: `tu_chay/cong.js` vòng A13 (thứ tự lệnh, trần, câu lý do, dòng `ghi`) — chỉ chế độ `chay`; `tu_chay/cong_github.yml` job `cong-chay`
  `timeout-minutes` 30 → 45 + chú thích + tên bước; `tu_chay/thu_cong.js` (ca mới, KIEM_GIA bao trùm, Q3 45); `kiem_tra_truoc_khi_giao.js` (thêm
  2 phép khoá + `NGUONG_THU_CONG_DON_VI` 148); `tu_chay/THIET_KE.md`.
- PHẢI GIỮ NGUYÊN (đã kiểm): mọi ca cổng cũ trong thu_cong.js xanh (421 phép · 0); chế độ `tinh` không đổi (grep `tranA13` / `goiTest` chỉ ở
  nhánh chay); `cau_hinh.json` không đổi (`lenh_bai_thu`, `lenh_kiem_day_du` đọc như cũ); job `cong` (20 phút) không đổi (Q3 khoá);
  `server/`, `client/`, `/api/kh`, CSDL, Cài đặt, mã lỗi quầy: không đụng (`git diff --name-only 59c9b26d^ HEAD` chỉ tu_chay/, bộ kiểm, viec/).
- Lệnh `npm test` của người dùng, hook pre-commit (gọi bản nhanh): không đổi — bỏ trùng chỉ ở cổng PR.
- Nhánh song song (§9.3): `git ls-remote` bị người gác chặn trong phiên; `git branch -r` chỉ thấy origin/viec/KHUNG-GIO-2 → CHƯA KIỂM được việc
  khác đang sửa tu_chay/ hay bộ kiểm; bộ khung đang đóng băng (LUAT §7) nên ít khả năng trùng — chat xếp thứ tự gộp.

## Bài học (bước 11)
Sự cố gom lại: Phạm vi phiếu ghi nhiều file trên một dòng → G-LUAT chặn, phải hỏi, dừng một phiên · kho nông → 3 bài cần lịch sử git đỏ oan ·
NGUONG đếm sai (sửa chú thích mà quên số) · chú thích có chữ `chayBaiThat(` làm TU-THU-1 M10 đỏ (bộ kiểm đúng — K8) · soát 3 vòng: vòng 1 năm lỗi
(gom hàm đổi thứ tự → mất PATH; posttest không ca; khoá chỉ lọc tên biến; trần ↔ job là lời dặn; bằng chứng trỏ chỗ không có), vòng 2 hai lỗi
(khoá qua boGhiChu mù 550 dòng; con trỏ bằng chứng lặp), vòng 3 sáu lỗi nhẹ (vế argv không đột biến; nhánh catch không ca; con trỏ lần 3; tài liệu
cũ; thiếu mục Ảnh hưởng; ngân sách) · ca JSON hỏng không cô lập được nhánh (node đọc package.json) · người gác chặn (nhật ký): B-CHUONGTRINH 7
(pkill, gh, patch, nproc…), B-BIMAT-CHU 5 (lệnh nhắc biến môi trường), B-CD-VITRI 4, B-PHANTICH 3 (sed/vòng lặp lồng sau lệnh chạy script),
GIT-LENH 2, CC-LA 2 (công cụ bộ nhớ, công cụ ngoài danh sách), GIT-TUYCHON 1 (`git -C`), G-LUAT 1, B-MANOI 1, B-TENCHU 1, B-DUONGDAN 1,
B-DICHCHU 1 — đều làm theo hướng dẫn, không lách · vượt ngân sách: 121 dòng thêm / 30 bớt so với 30–80.

**KHOÁ**
1. (làm trong Phạm vi) Khoá "bản đầy đủ chỉ THÊM phép" + phép tự đột biến theo VẾ trong `kiem_tra_truoc_khi_giao.js` — đỏ trước: khoá cũ LỌT 4/4
   dòng chèn (bang_chung_do.txt mục khoá); gỡ từng vế → đỏ.
2. (làm trong Phạm vi) Số phút job `cong-chay` SUY từ trần trong `thu_cong.js` (`PHUT_CONG_CHAY = TRAN_A13 / 60 + 15`) — bịt lời dặn "đổi cả hai".
3. (đề xuất, ngoài Phạm vi — `tu_chay/nguoi_gac.js` / `tu_chay/cong.js` A-phiếu) Cổng tĩnh đỏ khi một dòng mục `## Phạm vi` có nhiều đường dẫn
   (dấu `,` hoặc khoảng trắng giữa hai mẫu) — ca đỏ: phiếu `- tu_chay/a.js, tu_chay/b.js` → hiện `phamViTuChu` lấy chữ đầu, b.js bị G-LUAT chặn
   giữa việc. Chặn ngay lúc chat soạn phiếu thay vì giữa phiên máy.
4. (đề xuất, ngoài hai chỗ chat cho sửa trong bộ kiểm) Phép canh `boGhiChu`: trên chính các file nó soi, phần bị nuốt không được chứa dòng code
   (vd dòng mở đầu `chac(` / `chayBaiThat(`) — ca đỏ: `kiem_tra_truoc_khi_giao.js` hiện tại (chuỗi `server/*.js` dòng 110 mở khối tới dòng 664).
   Mọi phép khác của bộ kiểm dùng `boGhiChu` trên file có `/*` trong chuỗi đều mù cùng kiểu — cần rà ở việc sau.

**NGUYÊN TẮC** (đề xuất cho `KHUON_LOI.md` — ngoài Phạm vi; file đang 119/120 dòng → gộp vào dòng K có sẵn, không thêm mục)
1. K4 — gom một khối code thành hàm: giữ nguyên THỨ TỰ đánh giá; hàm đọc trạng thái toàn cục phải được gọi trước khi khối đó xoá trạng thái
   ấy (KHUNG-GIO-2: `congMod` gọi `envSach()` sau khi xoá `process.env` → mất PATH).
2. K1 — bằng chứng chỉ trỏ tới dòng ĐÃ có ở cùng commit; không viết "ghi ở <mục> (sẽ ghi)". Lặp 3 lần trong việc này.
3. K3 — phép soi từng dòng độc lập: đột biến theo VẾ (mỗi vế một dòng chèn chỉ chứa vế đó), không theo vị trí; dùng lại hàm tiện ích cho phép mới
   thì đếm lại trên file đích (grep thô thấy 2 dòng, khoá thấy 1).
4. K3/K1 — "luồng X được ca Y phủ" chỉ viết khi ca Y dựng đúng đầu vào X; đầu vào làm hỏng cả môi trường (JSON package.json hỏng làm `node` đỏ)
   không cô lập được nhánh → chọn đầu vào chỉ chạm nhánh đang thử.

**BỎ**
- Kho nông làm 3 bài git đỏ oan — đã có hướng dẫn `--unshallow` ở bước 1 skill; lần này đi đúng hướng dẫn.
- Chú thích chứa `chayBaiThat(` đỏ M10 — một lần, bộ kiểm đã bắt đúng.

**Dọn:** không thấy lời dặn nào trong `KHUON_LOI.md` / `CLAUDE.md` mà việc này đã thay bằng phép kiểm.

## Báo cáo 7 mục
```
VIỆC:        KHUNG-GIO-2 — cổng A13 quá trần thời gian (bỏ chạy trùng npm test, trần 1800 s, job cong-chay 45 phút)
ĐÃ SỬA:      tu_chay/cong.js — hằng TRAN_LENH_A13_GIAY = 1800, tham số tranA13; goiTest đọc scripts ở head (pretest/posttest/đọc lỗi → không bỏ);
               hàm trung: lệnh bài thử có bản `--day-du` trong lenh_kiem_day_du thì không chạy trùng + dòng ghi "A13 bỏ chạy trùng";
               mỗi lệnh A13 ghi "M s / trần N s"; ETIMEDOUT → "quá trần N s — bị dừng giữa chừng…"
             tu_chay/cong_github.yml — cong-chay timeout-minutes 30 → 45, chú thích + tên bước
             tu_chay/thu_cong.js — KIEM_GIA bao trùm; 5 ca A13 mới + khối quá trần (trần 2 s); congMod (envSach trước khi xoá env) + phép PATH;
               Q3 45 phút suy từ TRAN_A13; khoá chữ kiemTran + 3 đột biến
             kiem_tra_truoc_khi_giao.js — khoá "bản đầy đủ chỉ THÊM phép" (từng dòng thô, đúng danh sách cả số lần) + phép tự đột biến theo vế;
               NGUONG_THU_CONG_DON_VI 142 → 148
             tu_chay/THIET_KE.md — đoạn KHUNG-GIO-2 ở A13, số phút job, mục bài thử xanh
BÀI THỬ:     thu_cong.js trên gốc 18e9118e → ĐỎ 15 chỗ (ca trần, quá trần, bỏ trùng, ĐẠT có dòng thời gian, Q3 45); trên d09cbb70 → 421 phép · 0
             (SỐ CA 421). Đột biến dot_bien.py 13/13 BẮT, đối chứng xanh. Khoá bộ kiểm: khoá cũ LỌT 4/4, khoá mới bắt; gỡ từng vế → đỏ.
ĐÃ RÀ K4:    grep "900000|timeout:" trong tu_chay/cong.js → A13 là chỗ duy nhất dùng trần 900 s; các trần khác (npm ci 600 s, A11 300 s, HOC-1)
             cùng khuôn "quá giờ lý do mơ hồ" → ghi Phát hiện, ngoài phiếu. grep "DAY_DU|--day-du|process.argv" trong bộ kiểm → 6 dòng code,
             cả 6 trong danh sách trắng. grep "npm test" trong tu_chay/ → chú thích cong.js:5, :339, yml tên bước đã sửa.
             Vùng ảnh hưởng ở mục "Ảnh hưởng": chế độ tinh, cau_hinh.json, job cong, server/, client/, /api/kh, hook pre-commit KHÔNG đổi.
CHƯA KIỂM:   - Tốc độ GitHub runner: trần 1800 s / job 45 phút tính theo máy mây 4 lõi (--day-du 1009–1064 s); chưa có số đo trên Actions.
             - PR của chính việc này bị chấm bằng cổng main (trần 900 s, job 30 phút) — --day-du đo 1009–1064 s > 900 s, nên A13 của PR này có thể
               đỏ "rỗng" như PR #258; chat chạy lại job / gộp theo nghiệm thu đã sửa.
             - Nghiệm thu "PR đầu tiên sau gộp xanh lượt đầu" chỉ kiểm được sau khi gộp + chủ quán chạy `bash tu_chay/cai_dat.sh`
               (.github/workflows/cong.yml và .claude/tu_chay/ chưa cài — máy bị chặn sửa .github/).
             - Nhánh song song: git ls-remote bị chặn, không rà được việc khác đang sửa tu_chay/ hay bộ kiểm.
             - Bỏ `npm test` ở cổng làm mất phần chạy qua môi trường npm (npm_*, PATH node_modules/.bin): grep `npm_` chỉ thu_gia_lap.js (chạy trong
               --day-du) — chưa thấy bài nào chỉ đỏ khi qua npm, nhưng không chứng minh được với bài tương lai.
             - Khi PR có pretest/posttest, A13 chạy cả hai lệnh: tối đa 2 × 1800 s > job 45 phút — job có thể bị GitHub giết trước khi cong.js in lý do.
             - Tiến trình cháu giữ ống khi quá trần (spawnSync chờ thêm) — nhánh lỗi, chưa đo.
             - Khoá bộ kiểm không thấy: dòng mở đầu `/*` có code sau `*/`, `} else {` sau `if (DAY_DU) {`, lách cố ý (ghép chữ, `const { argv } = process`).
             - Cổng tin cấu hình "X --day-du bao trùm X"; chỉ POS có khoá — kho khác dùng chung tu_chay sẽ không có khoá canh.
             - NGUONG_THU_CONG_DON_VI = 148 trong khi phiếu ghi 145 (số ước cũ) — 148 là T đo được; chat xác nhận.
             - Vượt ngân sách: 121 dòng thêm / 30 bớt (phiếu ~30–80) — phần lớn là bài thử + khoá theo yêu cầu của 3 vòng soát.
             - thu_gia_lap.js 94,1 s sát mốc cảnh báo 96 s (Phát hiện) — không nới.
GIT:         (dòng cuối file, sau lần kiểm cuối)
BÀI HỌC:     KHOÁ 4 (2 làm, 2 đề xuất) · NGUYÊN TẮC 4 (đề xuất) · BỎ 2 — chi tiết ở ## Bài học
```

### Đếm nghiệm thu (3 mục)
1. Bài thử khung đỏ trên gốc ở ca mới → xanh sau vá; đột biến trần cũ / thông báo rỗng → bắt: CÓ — bang_chung_do.txt (15 hỏng gốc, 421 · 0 head);
   BV-TRAN-cu, VS-TRAN-so-cung (trần cũ), BV-QUA-TRAN, VS-QUA-TRAN-khong-so (thông báo rỗng / không số) BẮT.
2. PR đầu tiên sau gộp + cài: cong-chay xanh lượt đầu, log có thời gian từng lệnh + trần: CHƯA KIỂM được (sau gộp). Bằng chứng gần nhất: cổng chay
   cục bộ in `· A13 \`node kiem_tra_truoc_khi_giao.js --day-du\`: 1009 s / trần 1800 s` (cdceaf83); ca thu_cong "KHUNG-GIO-2 A13 ĐẠT" khoá dòng đó.
3. Không đổi kết quả đạt / hỏng của bài nào: thu_cong 421 · 0 (mọi ca cũ xanh); npm test 245 PASS · 0 FAIL (2ed413df); --day-du 250 · 0 (0a7b0a18);
   lần trên HEAD cuối: dòng cổng ghi ở cuối file (chạy sau commit này).

## Cổng cuối — `node tu_chay/cong.js chay . 59c9b26d^ HEAD viec/KHUNG-GIO-2` trên 3385f817
· A13 bỏ chạy trùng `npm test` — bản --day-du của nó (lenh_kiem_day_du) chạy lại toàn bộ
· A13 `node kiem_tra_truoc_khi_giao.js --day-du`: 1051 s / trần 1800 s
✗ [A8] bản cài lệch kết quả cai_dat.js: .claude/tu_chay/THIET_KE.md, .claude/tu_chay/cong.js, .claude/tu_chay/cong_github.yml, .claude/tu_chay/thu_cong.js, .github/workflows/cong.yml — chủ quán chạy bash tu_chay/cai_dat.sh trên nhánh việc
✗ CỔNG ĐỎ (CHẠY) — 1 lý do
A8 = chờ chủ quán cài (máy bị chặn sửa .github/ và .claude/); mọi phép khác đạt, kể cả A13 (--day-du xanh trên code cuối → nghiệm thu 3 có bằng chứng
trên HEAD: không bài nào đổi kết quả).
GIT (báo cáo 7 mục, `git log --oneline -2` lúc kiểm):
3385f817 KHUNG-GIO-2: bằng chứng sau vòng sửa 4 (421 phép, 13/13 đột biến) + bài học + báo cáo 7 mục
23db4592 KHUNG-GIO-2: chép soát vòng 3 + vòng sửa 4 + mục Ảnh hưởng
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 3385f817

## Chủ quán cài khung + gộp main (chat bàn 52, 23.12)
- Chủ quán chạy `bash tu_chay/cai_dat.sh` trên Replit, commit 8c03d717 (5 file: .claude/tu_chay/{THIET_KE.md,cong.js,cong_github.yml,thu_cong.js} + .github/workflows/cong.yml) — hook pre-commit Replit đỏ 94 mục do môi trường Replit (Secrets → A1 gia_lap từ chối, xem chú thích `kiem_tra_truoc_khi_giao.js` TU-THU-1), chủ quán bỏ hook cho commit cài khung này; cổng GitHub kiểm lại toàn bộ.
- Ghép `origin/main` bc43ad4f (#259 KHOP-TIEN-1) — tự gộp, `kiem_tra_truoc_khi_giao.js` thêm dòng đăng ký thu_KHOPTIEN1 cạnh chỗ KHUNG-GIO-2 sửa; không đụng `server/`, `client/`.
- `npm test` trên máy chat (merge d25dc6f5): PASS 247 · FAIL 1 · CẢNH BÁO 2. FAIL duy nhất `thu_NDAPI1.js` (ảnh WebP 413) — đỏ cả trên main ở máy chat (môi trường, như LOI-NHO-1). Cổng GitHub đo lại.

HEAD ĐÃ KIỂM: d25dc6f5
