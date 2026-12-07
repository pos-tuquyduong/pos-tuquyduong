# THONG-TIN-MON-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/THONG-TIN-MON-1 · cây sạch
- HEAD af91d90 · FETCH_HEAD af91d90 (bằng nhau — không kéo)
- git log --oneline -3:
  - af91d90 PHIEU: THONG-TIN-MON-1 — khoi Thong tin cho khach trong trang mon Kho + gioi thieu dai + YouTube (hop dong v42)
  - 4304155 Merge pull request #179 from pos-tuquyduong/viec/LAM-MOI-1
  - bad7c81 LAM-MOI-1: chat ban 48 — HEAD DA KIEM b3582709

## Ghi chú môi trường
- Kho mở ở dạng NÔNG (shallow): 3 bài đọc lịch sử git (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2) đỏ vì thiếu commit cũ → `git fetch -q --unshallow
  origin viec/THONG-TIN-MON-1` (chỉ tải lịch sử, không đổi file) → xanh. Không liên quan code của việc.

## Chỗ vá → đột biến (viec/THONG-TIN-MON-1/dot_bien.py — 42 BẮT / 42)
| Chỗ vá | Đột biến |
|---|---|
| server/nang_cap/073_gioi_thieu_youtube.js | BV-073-YOUTUBE · VS-073-BO-THEMCOT |
| server/utils/thongTinMon.js — kiểm link | BV-YOUTUBE · VS-YT-HTTP · VS-YT-DAU-TEN-MIEN · VS-YT-DUOI-TEN-MIEN · BV-YT-USERINFO · BV-YT-CONG · BV-YT-KHOANG-TRANG · BV-YT-GACH-NGUOC · VS-YT-KHONG-CAT |
| server/utils/thongTinMon.js — độ dài / xuống dòng | VS-DEM-NGUONG · VS-DEM-LENGTH · VS-TRAN-2001 · VS-TRAN-YT-301 · BV-CRLF · VS-CRLF-CHI-RN |
| server/utils/thongTinMon.js — docThongTin / COT_THONG_TIN | BV-DOC · BV-COT-THONG-TIN |
| server/routes/products.js — GET /:id/thong-tin | BV-GET-DOC · VS-GET-CAN-QUYEN · BV-GET-DANG-NHAP |
| server/routes/kh/index.js — monKhach | BV-MENU · VS-MENU-BO-KHOA-NULL |
| HOP_DONG_API_KH.md | BV-HD-MAY-DOC · BV-HD-PHIEN-BAN |
| client/src/components/ThongTinMon.jsx | VS-FORM-THU-TU · BV-FORM-GIOI-THIEU · VS-FORM-MOT-DONG · VS-FORM-GUI-THIEU · BV-FORM-KHOA-QUA · VS-CHIXEM-NUT · BV-CHIXEM-O |
| client/src/utils/thongTinMon.js | VS-GIOI-HAN-GIAO-DIEN |
| client/src/pages/Kho/ThongTinKhach.jsx | BV-KHOI-MON-MOI · VS-KHOI-MO-SAN · BV-KHOI-QUYEN · VS-KHOI-FORM-RONG |
| client/src/pages/Kho/SanPham.jsx | BV-SANPHAM-KHOI |
| client/src/utils/api.js | BV-API-DOC |
| client/src/pages/CaiDat/NhomGiaBan.jsx | BV-NHOMGIA-FORM · BV-NHOMGIA-CHI-DUONG |

## Kiểm (bước 6)
- `npm test`: PASS 190 · FAIL 0 · CẢNH BÁO 1 (cảnh báo cũ `packages.js:196` GET có lệnh ghi — không thuộc việc này) — trước khi thêm bài mới vào bộ kiểm.
- `(cd client && npm run build)` rồi `npm test -- --day-du`: PASS 195 · FAIL 0 · CẢNH BÁO 1; "dist đã commit KHỚP với src hiện tại" ✓.
- Ngân sách: code ≈ 130 dòng (máy chủ ~35, giao diện ~95) / ~180; thử ≈ 300 dòng (bài mới 290 + sửa bài cũ ~20) / ~250 — vượt nhẹ phần thử vì khoá
  12 dạng link sai + 6 dạng link đúng.
