# KENH-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (13.12.2026)
- Nhánh: viec/KENH-1
- HEAD 27f4da7 · FETCH_HEAD 27f4da7 — bằng nhau, không kéo.
- git log --oneline -3:
  - 27f4da7 PHIEU: KENH-1 — ghi đúng mã main
  - 91bd550 PHIEU: KENH-1 — bán theo kênh (Grab · ShopeeFood · Be · Xanh SM), chủ quán trả lời demo 13.12 14:38
  - 961212f Merge pull request #227 from pos-tuquyduong/viec/TAM-DUNG-BH-2

## Bước 2–3 — đọc + kế hoạch (13.12.2026)
- Đã đọc: phieu.md, CLAUDE.md, KHUON_LOI.md, QUYET_DINH_CHU_QUAN.md (01–02.11 "Bán trên nền tảng"), thiet_ke/THIET_KE_DOT2.md M5–M6,
  thiet_ke/demo_dot2.html tab 3, ban_mau_pos/DAC_TA.md, code orders.js (taoDon, huỷ), hoaDon.js, doiSoat.js, bat_bien.js, backup.js, helpers.js,
  chongTrung.js, banHang.js, donQuay.js, refunds.js, damages.js, don-mo-rong.js, goi-nap.js, nhatKyCaiDat.js, hangDoiIn.js, client hoaDon.js.
- Bản mẫu nền: `bash ban_mau_pos/chay_thu.sh` → TỔNG: 273 đạt · 0 hỏng.
- Kế hoạch: `viec/KENH-1/ke_hoach.md`. Agent phụ chỉ đọc soát theo 4 câu → 6 lỗi kế hoạch + gợi ý, đã sửa vào kế hoạch (mục 12).
- Người gác chặn 2 lệnh (luật B-CD-VITRI: lệnh có `cd` phải đứng đầu, không heredoc / chuyển hướng) — viết file bằng công cụ Write thay vì heredoc.
- Phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** → commit, push, DỪNG.

## Câu hỏi
- Q1–Q11 ở `ke_hoach.md` mục 9 (mỗi câu có đề xuất). Q1 cần trước khi làm: demo 13.12 (artifact) máy không đọc được — người gác chặn
  `mcp__claude-artifacts__read_artifact` ("công cụ không có trong danh sách cho phép"); đề xuất chat chép demo vào `thiet_ke/demo_kenh.html`.

## Phát hiện
- `ban_mau_pos/DAC_TA.md` §7 ghi 266 phép, `CLAUDE.md` §3/§9 ghi 186 phép — thực tế 273 (đo 13.12). Không sửa (CLAUDE.md ngoài Phạm vi; DAC_TA cập nhật khi làm bản mẫu).
