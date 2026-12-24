# KHUNG-GIO-2 — kế hoạch

Việc thường (khung) — phiếu cho chạy thẳng, không chờ duyệt kế hoạch.

## Đọc code (lượt này)
- `tu_chay/cong.js` vòng A13: `for (const l of [...CH.lenh_bai_thu, ...CH.lenh_kiem_day_du])` → `chayLenh('bash', ['-c', l], { timeout: 900000 })`;
  đỏ thì `doLy('A13', \`${l}\` đỏ:\n${duoi(stdout+stderr)}\`)`. Quá giờ: `spawnSync` trả `status null`, `error.code 'ETIMEDOUT'` (đo bằng
  `node -e` trong nháp: `null SIGTERM ETIMEDOUT`). Bộ kiểm chỉ in kết quả lúc xong → đầu ra rỗng → dòng ✗ "đỏ:" trống.
- `tu_chay/cau_hinh.json`: `lenh_bai_thu = ["npm test"]`, `lenh_kiem_day_du = ["node kiem_tra_truoc_khi_giao.js --day-du"]`;
  `package.json` `scripts.test = "node kiem_tra_truoc_khi_giao.js"`.
- `kiem_tra_truoc_khi_giao.js`: cờ `DAY_DU` xuất hiện đúng 6 dòng — khai báo; `if (DAY_DU) {` (D5 so bản dựng); `if (DAY_DU) return '--day-du'`
  (luôn chạy `thu_cong.js`); `if (DAY_DU) {` (giả lập + diễn tập); hai dòng in. Không có `if (!DAY_DU)` nào bỏ phép, không có `else`.
  → **`--day-du` chạy lại TOÀN BỘ bản nhanh rồi thêm phần chậm** (trả lời phiếu bước 2: CÓ chạy trùng).
- Đo (LOI-NHO-1 dòng 426, máy mây): `npm test` 880 s, `--day-du` 1003 s → A13 hiện tốn ~1.883 s, trong đó 880 s là chạy trùng.
- `cong_github.yml` = `.github/workflows/cong.yml` (diff rỗng): `cong-chay` `timeout-minutes: 30`. `pull_request_target` → GitHub chạy
  `cong.js` + workflow của **main** → thay đổi của việc này chỉ có hiệu lực cho PR SAU khi gộp.
- `thu_cong.js`: `kiemYml` Q3 `phut = ten === 'cong-chay' ? 30 : 20`; DB đột biến yml có `timeout-minutes: 30 → 60 / 20`;
  kho giả có `KIEM_GIA` (npm test đỏ khi có `DO_TEST.md`, `--day-du` đỏ khi có `DO_DAYDU.md` — KHÔNG bao trùm như bộ kiểm thật);
  ca `A13 npm test đỏ`, `A13 --day-du đỏ`; DB đột biến `tat: A13`.

## Phần 1 — bỏ chạy trùng (phiếu bước 2)
- **A** (chọn): `cong.js` A13 bỏ lệnh bài thử `X` khi cấu hình có đúng `X' --day-du` (`X'` = `scripts.test` của `package.json` ở head nếu
  `X` là `npm test`). Đọc `package.json` bằng `git cat-file` TRƯỚC khi chạy code PR, lỗi đọc → không bỏ (chạy cả hai như cũ).
  Khoá cho giả định "`--day-du` chỉ THÊM phép": phép mới trong `kiem_tra_truoc_khi_giao.js` — mọi dòng dùng cờ `DAY_DU` phải thuộc
  danh sách trắng (thêm dòng `if (!DAY_DU) …` bỏ phép → ĐỎ). ~4 dòng `cong.js`, ~6 dòng bộ kiểm. Rủi ro: `else` sau `if (DAY_DU) {` không
  bắt được (ghi giới hạn ở chú thích phép).
- **B**: đổi `cau_hinh.json` bỏ `npm test` khỏi `lenh_bai_thu` — 1 dòng, nhưng `cau_hinh.json` NGOÀI Phạm vi, và `npm test` mất khỏi
  danh sách lệnh của mọi chỗ khác đọc khoá (A2 HOC-2). Loại.
- **C**: không bỏ trùng, chỉ nâng trần — trần cả job phải ≥ 1,5 × 1.883 s ≈ 47 phút chỉ riêng A13. Loại (phiếu ưu tiên bỏ trùng).

## Phần 2 — trần (phiếu bước 3)
- Một hằng số có tên `TRAN_LENH_A13_GIAY` ở `cong.js` (giá trị chốt sau khi đo, ≥ 1,5 × `--day-du` đo được); tham số `tranA13` của
  `cong()` mặc định = hằng số (CHỈ bài thử truyền khác, như `tat`).
- Job `cong-chay`: `timeout-minutes` = trần A13 + 15 phút (npm ci, cai_dat, bài thử A11 trên gốc / PR) — sửa `tu_chay/cong_github.yml`
  và khoá Q3 trong `thu_cong.js` CÙNG lúc. `.github/workflows/cong.yml`: bản cài, chủ quán chạy `bash tu_chay/cai_dat.sh` (A8) —
  máy KHÔNG sửa tay (người gác deny `Edit(./.github/**)`).

## Phần 3 — thông báo quá giờ (phiếu bước 4)
- `r.error.code === 'ETIMEDOUT'` → `[A13] \`<lệnh>\` quá trần N s — bị dừng giữa chừng, bộ kiểm chưa kịp in kết quả`.
- Mỗi lệnh A13 ghi một dòng `· A13 \`<lệnh>\`: M s / trần N s` (nghiệm thu: thời gian thật từng lệnh trong log).

## Phần 4 — THIET_KE.md (phiếu bước 5): dòng KHUNG-GIO-1 (timeout-minutes) + dòng A13 "lenh_bai_thu + lenh_kiem_day_du".

## Ca thử ↔ nghiệm thu
| Nghiệm thu | Ca (thu_cong.js) | Đỏ trên gốc vì |
|---|---|---|
| ca mới về trần đỏ trên gốc → xanh | Q3 `cong-chay` timeout-minutes = 45 (kiemYml file thật); `kiemTran`: `TRAN_LENH_A13_GIAY = 1800` + `timeout: tranA13 * 1000` | gốc 30 phút, 900000 |
| ca mới về thông báo quá giờ | `KHUNG-GIO-2 A13 quá trần`: `cong({ tranA13: 1 })`, kiểm giả ngủ 4 s → lý do có "quá trần 1 s" | gốc bỏ qua `tranA13`, chạy 900 s → ĐẠT |
| ghi thời gian thật | `KHUNG-GIO-2 A13 ĐẠT: in thời gian + trần, kiểm chạy MỘT lần` (dòng `· A13 \`…--day-du\`: … s / trần 1800 s`, KHÔNG `A13 \`npm test\``) | gốc không in |
| bỏ chạy trùng | `KHUNG-GIO-2 A13 bỏ chạy trùng: bản nhanh đỏ → --day-du đỏ, MỘT lý do` (soLyDo 1, KHÔNG "`npm test`") | gốc 2 lý do |
| đột biến trần cũ / thông báo rỗng | DB yml: `timeout-minutes: 45 → 30`; `kiemTran` đột biến 1800→900, `tranA13 * 1000`→`900000`; `viec/KHUNG-GIO-2/dot_bien.py` VS-/BV- trên `cong.js` | — |
| không đổi đạt/hỏng | `A13 npm test đỏ` (giữ, thêm `package.json` scripts.test khác → KHÔNG bỏ trùng, `npm test` vẫn chạy và đỏ); `A13 --day-du đỏ`; A1 ĐẠT; DB `tat: A13`; `npm test`, `--day-du` xanh | — |
| job xanh lượt đầu | GitHub — máy không chạy được (CHƯA KIỂM; PR chạy cổng của main) | — |

## Luồng hợp lệ phải KHÔNG bị chặn (K5)
- PR thường (A1 … mọi ca ĐẠT hiện có) — vẫn ĐẠT, chỉ thêm dòng `· A13`.
- `scripts.test` khác `node kiem_tra_truoc_khi_giao.js` / `package.json` hỏng → chạy cả hai lệnh như cũ (ca `A13 npm test đỏ` phủ scripts.test khác; `package.json` đọc lỗi (nhánh catch): ca riêng
  `KHUNG-GIO-2 A13 package.json đọc lỗi (không scripts)` + đột biến VS-BO-TRUNG-json-hong — thêm ở vòng sửa 4, soát vòng 3 bắt câu cũ nói quá).
- Kho giả: `KIEM_GIA` sửa thành bao trùm (`--day-du` đỏ cả khi có `DO_TEST.md`) cho đúng bộ kiểm thật.

## Đường song song (K4)
- Cùng khuôn "quá giờ in rỗng" trong `cong.js`: `npm ci` (600 s), A11 trên PR (`thoát null`), HOC-1 (`thoát null`); A11 trên gốc đã có
  câu "quá giờ". Phiếu chỉ nói A13 → ghi Phát hiện, không sửa.
- Mọi chỗ đọc `lenh_bai_thu` / `lenh_kiem_day_du`: chỉ `cong.js` A13 (`NGUOI_DOC` của `thu_cong.js`).
- `NGUONG_THU_CONG_DON_VI` (bộ kiểm): thêm 3 đơn vị → nâng 142 → 145.
