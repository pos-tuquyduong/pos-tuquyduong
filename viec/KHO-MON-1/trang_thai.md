# KHO-MON-1 — trạng thái

## Đối chiếu bản chụp (bước 1, 30.11.2026)
- Nhánh: `viec/KHO-MON-1` · cây sạch (chỉ file `??` không có) · kho nông (`--is-shallow-repository` = true) nhưng không cần tải thêm.
- `git fetch origin viec/KHO-MON-1` → HEAD `252cb37` · FETCH_HEAD `252cb37` (bằng nhau, không kéo).
- `git log --oneline -3`:
  ```
  252cb37 PHIEU: KHO-MON-1 — da ghep KH-MUA-2, TOPPING-2 ghep sau, buoc 041 — chat ban 43
  b647fa5 Ghep viec/KH-MUA-2 (#116, gom #114 + #115) vao viec/KHO-MON-1 truoc khi may viet ke hoach — chat ban 43
  b830fd5 KH-MUA-2: chat soat lan cuoi + ghep GIAO-DIEN-4b/MATKHAU-1, buoc 039, v23, HEAD DA KIEM 21529572 — chat ban 43
  ```
- Có commit `PHIEU: KHO-MON-1` (`252cb37`).

## Đang ở
Chủ quán DUYỆT kế hoạch 30.11 (đồng ý cả 6: Q1a · Q1b · Q2 · Q3 · Q4 · Q5 · Q6). Chat bàn 43 ghép TOPPING-2 → nhánh ở `d6a04214`.
Làm tiếp (`tiep`) — bước 1 lần 2: nhánh `viec/KHO-MON-1`, cây sạch, HEAD `d6a04214` = FETCH_HEAD `d6a04214` (hook mở phiên đã kéo 2f4456dd → d6a04214):
```
d6a04214 Ghep viec/TOPPING-2 (#117, f281693b + HEAD DA KIEM) vao viec/KHO-MON-1 truoc khi may lam — chat ban 43
95b11532 TOPPING-2: chat soat lan cuoi + ghep main, v24, HEAD DA KIEM f281693b — chat ban 43
f281693b Ghep main 7aabcfbb (#114 #115 #116) vao viec/TOPPING-2 — chat ban 43: hop dong /api/kh v22 -> v24 (sau MATKHAU-1 v22 + KH-MUA-2 v23), T60 + dot bien BV-hop-dong theo v24, build lai client/dist
```
Bước 4–6 xong: bài thử đỏ trên gốc → vá → xanh; npm test + --day-du xanh; đột biến 29/29 BẮT. Tiếp: /ra-soat, /soat-bao-mat, cổng.

## Chỗ vá → đột biến (viec/KHO-MON-1/dot_bien.py — đối chứng xanh 107 ca; 29 đột biến · BẮT 29)
| Chỗ vá | Đột biến (ca bắt) |
|---|---|
| products.js PUT /nhom/:ma — nhóm cố định chặn ten / ma / công tắc | VS-DOI-TEN-TOPPING (B1c) · VS-CONG-TAC-TOPPING (B1e) |
| products.js DELETE /nhom/:ma — nhóm cố định | BV-XOA-TOPPING (B1b) |
| kho/mon.js taoMon — la_topping theo nhóm | VS-QUEN-SUY-POST (B2a) |
| kho/mon.js ghiMon — la_topping theo nhóm | VS-QUEN-SUY-PUT (B2c) |
| kho/mon.js kiemMon — la_topping kiểu cũ = vào / ra nhóm Topping | BV-LA-TOPPING-CU (B2d) |
| kho/mon.js ghiMon — hỏi khi topping RA nhóm | BV-HOI-CHUYEN (B3a) |
| kho/mon.js ghiMon — gỡ cùng giao dịch | VS-GO-NGOAI-GD (B3c) |
| kho/mon.js ghiMon — hỏi khi món có topping VÀO nhóm | BV-HOI-VAO-TOPPING (B3e) |
| kho/mon.js ghiMonDuocThem — bỏ tick thì gỡ | BV-TICK-KHONG-GO (B5b) |
| kho/mon.js ghiMonDuocThem — chỉ món thường | VS-TICK-CHO-TOPPING (B5e) |
| kho/mon.js kiemLuuMon — 403 trước giao dịch, đủ mọi phần công thức | BV-BO-QUYEN-CONG-THUC (C2a) · VS-QUYEN-CHI-CONG-THUC (C2b) |
| kho/mon.js ghiLuuMon — giá qua ghiGia | VS-CHEP-GIA (C2h) |
| kho/mon.js kiemLuuMon — giá nguyên ≥ 0 | VS-GIA-LE (C2f) |
| kho/mon.js donViBan / themDonViBan | VS-DON-VI-13 (C3c) · BV-DON-VI-KHONG-LUU (C3b) |
| products.js PUT /nhom/:ma/thu-tu-mon — đủ món | VS-THU-TU-THIEU (C4b) |
| kho/duong.js POST trien-khai — công thức đang sửa | BV-TRIEN-KHAI-BO-DONG (C6a) |
| KhoiCongThuc.jsx — tự tính qua POST | VS-TINH-GET-DA-LUU (C6e) |
| KhoiCongThuc.jsx — khoá ô với người không phải chủ quán | VS-O-SO-KHONG-KHOA (C2k) |
| kho/duLieu.js lechCuaMon — theo nhóm món | BV-LECH-NHOM-CONG-THUC (A3d) |
| kho/duLieu.js docMonLamSan — Pha chế theo nhóm món | BV-PHA-CHE-NHOM-CU (A3e) |
| 041 — % lệch lấy số nhỏ nhất | VS-LECH-LON-NHAT (NC4) |
| 041 — topping cũ sang nhóm Topping | BV-041-KHONG-DOI-NHOM (NC3) |
| 041 — nhóm "Topping" tự tạo đổi tên | BV-041-KHONG-DOI-TEN-CU (NC2) |
| DanhSachMon.jsx — chip dùng danh sách máy chủ | VS-CHIP-VI-TU-RIENG (D2a) |
| Kho/index.jsx — hỏi khi đổi tab | BV-HOI-DOI-TAB (D1d) |
| SanPham.jsx — beforeunload | BV-BEFOREUNLOAD (C1c) |

Tên đột biến: VS-DOI-TEN-TOPPING · VS-CONG-TAC-TOPPING · BV-XOA-TOPPING · VS-QUEN-SUY-POST · VS-QUEN-SUY-PUT · BV-LA-TOPPING-CU · BV-HOI-CHUYEN · VS-GO-NGOAI-GD ·
BV-HOI-VAO-TOPPING · BV-TICK-KHONG-GO · VS-TICK-CHO-TOPPING · BV-BO-QUYEN-CONG-THUC · VS-QUYEN-CHI-CONG-THUC · VS-CHEP-GIA · VS-GIA-LE · VS-DON-VI-13 ·
BV-DON-VI-KHONG-LUU · VS-THU-TU-THIEU · BV-TRIEN-KHAI-BO-DONG · VS-TINH-GET-DA-LUU · BV-LECH-NHOM-CONG-THUC · VS-LECH-LON-NHAT · BV-PHA-CHE-NHOM-CU ·
BV-041-KHONG-DOI-NHOM · BV-041-KHONG-DOI-TEN-CU · VS-CHIP-VI-TU-RIENG · BV-HOI-DOI-TAB · BV-BEFOREUNLOAD · VS-O-SO-KHONG-KHOA

## Ghi chú phiên
- `python3 dong_tien_do.py`: sổ việc cập nhật 16.11, chưa có dòng KHO-MON-1 (chủ quán ghi sau) — việc lấy từ phiếu `viec/KHO-MON-1/phieu.md`.
- Người gác chặn 2 lệnh lúc đọc (B-PHANTICH: lệnh ghép `python3 … 2>/dev/null | grep …; …`; GIT-LENH: `git ls-remote`) → tách lệnh / bỏ, không lách.
- Stop hook báo `npm test` đỏ ở `thu_BH2.js` G1 / `thu_NDAPI1.js` A2 — do kho nông (`bad revision cbbb809`). Đã `git fetch -q --unshallow origin viec/KHO-MON-1`
  (luật bước 1.3, chỉ tải lịch sử) → `npm test`: PASS 139 · FAIL 0 · CẢNH BÁO 1. Không sửa code.
- Agent soát kế hoạch (chỉ đọc) đã chạy; mọi điểm nhận được ghi ở mục "Sau soát kế hoạch" cuối `ke_hoach.md`.

- Commit `51d49419` (sửa 3 ca bài thử) cuốn theo 3 file đã `git rm` từ trước (server/kho/nhapSx.js, Kho/NhapSx.jsx, Kho/ChuaSan.jsx) — tên commit không nói
  việc xoá. Không sửa lịch sử (không amend / rebase); việc xoá đúng phiếu E / D2.
- Người gác chặn: B-BIMAT-CHU (chạy bài thử có cụm bí mật khi chưa commit → commit trước, 3 lần), B-CD-VITRI, B-CHUONGTRINH (`for`), B-PHANTICH (lệnh ghép, 3 lần).
- Bài thử tự sai (K2): B3a đếm 3 thay vì 4 (chép nhóm cũng thêm topping cho Bánh KM1); E1 đòi 404 trong khi /kho trả 403 DUONG_LA cho mọi đường lạ; D2a dò quá thô;
  C2b trùng tên giữa ca máy chủ và ca màn → C2k. Hai ca dò nguồn quá lỏng (C1c, C2k) — siết trước khi viết đột biến (K3).
- Lỗi thật bộ kiểm bắt: bước 041 đọc pos_products khi kho chưa có bảng → thu_KHAPI3 C4b đỏ (K7) → sửa `8b335ca8`.

## Câu hỏi
(đã trả lời 30.11 — chủ quán đồng ý cả 6; không còn câu mở)

## Phát hiện
- Cài đặt › Nhóm món (`client/src/pages/Settings.jsx`, ngoài Phạm vi) vẫn vẽ nút xoá / đổi tên / công tắc cho nhóm Topping — bấm sẽ ra 409 NHOM_CO_DINH (máy chủ khoá).
  Nên ẩn ở việc sau.
- Bấm menu trái khi màn món còn thay đổi chưa lưu: CHƯA hỏi (Q4 — cần sửa App.jsx / router, ngoài Phạm vi).
- `PUT /products/price` cũ vẫn nhận giá lẻ (chỉ chặn < 0) — đường gộp mới siết số nguyên; đường cũ chưa đổi.
- `kho_nhom_cong_thuc` + cột `kho_san_pham.nhom_id` không còn chỗ dùng ở màn (giữ dữ liệu cũ theo phiếu); dọn ở việc sau nếu chủ quán đồng ý.
- Thanh Lưu dùng chung `ThanhLuu` nên nút ghi "Bỏ" (phiếu C2 ghi "Bỏ thay đổi") — dùng lại thành phần có sẵn thay vì vẽ thanh thứ hai.
- `/kho` trả 403 `DUONG_LA` cho mọi đường lạ (không phải 404) — `POST /kho/nhap-sx` nay ra 403 như vậy; phiếu E ghi "→ 404".
