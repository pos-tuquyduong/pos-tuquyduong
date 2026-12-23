# CT-1b — trạng thái

Mở phiên (21.12.2026): nhánh `viec/CT-1b`, HEAD = FETCH_HEAD = `9a7ff3a` (bằng nhau — không kéo).
```
9a7ff3a PHIEU: CT-1b — đơn chương trình đặc biệt ở quầy (chủ quán chốt 20–21.12: e=A, a b c d f đồng ý)
e4e5545 Merge pull request #255 from pos-tuquyduong/viec/DOISOAT-XULY-1
d59a0ce GOP-DOISOAT-XULY-1: trạng thái sau ghép main + HEAD ĐÃ KIỂM
```

Mở phiên lần 2 (22.12.2026, `tiep`): nhánh `viec/CT-1b`, HEAD = FETCH_HEAD = `651bfaf` (bằng nhau — không kéo; hook mở phiên đã kéo 03820f6 → 651bfaf).
```
651bfaf PHIEU: CT-1b — chủ quán chốt khuôn chương trình tuỳ chỉnh 22.12 (12 câu); CT-1b làm khuôn chung + kiểu người, combo sang COMBO-1
5b210f6 PHIEU: CT-1b — chủ quán duyệt kế hoạch (Q1 topping miễn trong giá tối đa), tạm dừng chờ khuôn chương trình mở rộng
03820f6 CT-1b: ke hoach (cho duyet) — chia CT-1b1 / CT-1b2, 15 cho chua chot co de xuat, bang tinh huong loi
```

Mở phiên lần 3 (23.12.2026, `tiep`): nhánh `viec/CT-1b`, HEAD = FETCH_HEAD = `9b2351a` (bằng nhau — hook mở phiên đã kéo 40d1a9e → 9b2351a).
```
9b2351a PHIEU: CT-1b — chủ quán duyệt phần thêm (CT9: P1–P5 đồng ý, P6 A — công tắc món làm trong CT-1b1); PHIEN_BAN theo main (66 → kế tiếp)
eadad85 PHIEU: CT-1b — chủ quán chốt món 'Không cho vào các chương trình khuyến mãi khác' (NCT A, MT 2A); làm ở đâu chờ CT9 P6
40d1a9e CT-1b: ke hoach bo sung muc 9 — khuon chung (kieu, anh, khong thoi han, kenh, 3 cong tac) cho duyet; Q1 doi theo ban duyet
```

## Đang ở bước
Bước 3 xong (kế hoạch mục 1–10 đã duyệt; mục 10 = công tắc món P6 A, phiếu cho làm luôn). **Dừng TRƯỚC bước 4** vì việc phiếu dặn "trước khi làm"
không làm được (câu hỏi dưới). Chưa viết bài thử, chưa sửa code.

## Câu hỏi
**Phiếu 9b2351a dặn: "Trước khi làm: ghép `origin/main` mới nhất, dùng số PHIEN_BAN kế tiếp của main".** Máy KHÔNG làm được việc này trong luật:
- `git fetch origin main` → người gác chặn: `[GIT-KEO] kéo nhánh chỉ đúng hai dạng: git fetch [-q] origin viec/<MÃ> và git pull --no-rebase --ff-only [-q] origin viec/<MÃ> … (merge, rebase vẫn cấm)`.
- Đọc main qua `gh api` → người gác chặn: `[B-CHUONGTRINH] chương trình không có trong danh sách cho phép … gh`.
- `git merge` bị cấm ở `CLAUDE.md` §6 và luật tự động. Máy không lách.

Vì sao không làm tiếp trên nền cũ (`9a7ff3a`): việc có bước nâng cấp **102** và đổi `HOP_DONG_API_KH.md`, `orders.js`, `uuDai.js`, `diemThat.js`… — main đã đi thêm
(LOI-NHO-1, có thể SUA-TIEN-1); nếu main đã có bước 102 hoặc sửa cùng vùng, ~1.300 dòng làm trên nền cũ sẽ đụng nhau lúc gộp, mà máy không gộp được.
**Đề xuất (bạn chỉ cần xác nhận một cách):** chat (hoặc bạn trên GitHub) ghép `main` vào nhánh `viec/CT-1b` — một commit gộp trên nhánh này — rồi gõ lại
`/lam-viec CT-1b tiep`. Máy sẽ tự kéo bản đó (đúng dạng `git pull --ff-only` được phép), đọc số bước nâng cấp và `PHIEN_BAN` thật của main, và làm tiếp từ bước 4
không hỏi gì thêm.

## Câu hỏi lần 2 (đã trả lời 23.12 — 9b2351a)
Chủ quán: "CT9: P1–P5 đồng ý, P6 A" — kế hoạch mục 9 duyệt; công tắc món làm trong CT-1b1 (kế hoạch mục 10).

## Câu hỏi lần 1 (đã trả lời 22.12 — 5b210f6)
Chủ quán duyệt kế hoạch 03820f6: chia CT-1b1 / CT-1b2, Q1 đổi (topping miễn trong giá tối đa), Q2–Q15 đồng ý.

Sổ việc: `python3 dong_tien_do.py` — CT-1b còn mở `[ ]`. Agent phụ chỉ đọc đã soát kế hoạch (4 câu) — kết quả gộp vào `ke_hoach.md` mục 8.

## Phát hiện (ngoài việc / không sửa)
- `CLAUDE.md` §3 và §9 ghi bản mẫu "186 phép"; thực tế `bash ban_mau_pos/chay_thu.sh` hôm nay ra **432 đạt · 0 hỏng** (khớp `ban_mau_pos/DAC_TA.md` §7).
  CLAUDE.md máy không sửa — chat cập nhật ở lần ghi sổ.
- `server/utils/tienDaTra.js:19`, `server/utils/diemThat.js:45,108`, `server/utils/donApp.js:572,574`, `cong_cu/gia_lap/bat_bien.js:191` đều đọc giá dòng
  bằng `flash || tier || unit` (`||`, `NULLIF(…, 0)`): giá dòng **0đ** (món miễn) sẽ rơi về giá gốc. Kế hoạch thêm cột riêng `gia_ct` và MỘT hàm đọc giá
  dòng (mục 3.4) — không ghi 0 vào `tier_unit_price`.
- `server/utils/uuDai.js` `banGia` tính giá theo % bằng số thực `Math.round(g * (1 - pt / 100))`; chương trình dùng phép số nguyên
  `Math.round(g * (100 - pt) / 100)` (KHUON_LOI bổ sung 11.11). Không đổi `banGia` (Cấm: không đổi luật giá đơn thường).
