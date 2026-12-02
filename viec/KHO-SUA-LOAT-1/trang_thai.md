# KHO-SUA-LOAT-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (02.12.2026)
- Nhánh: `viec/KHO-SUA-LOAT-1`; cây sạch (không dòng sửa dở).
- HEAD `0a47501` · FETCH_HEAD `0a47501` — bằng nhau, không kéo.
- `git log --oneline -3`:
```
0a47501 PHIEU: KHO-SUA-LOAT-1 — them B-THE-1 (lo 0d khong keo gia nhap ve 0), B-THE-2 (anh nguyen lieu tu ha chat luong) — chu quan dong y 01.12 19:10 — chat ban 44
9acbb80 Ghep main 159e8aed (#125, #126 KHO-THE-1) vao viec/KHO-SUA-LOAT-1 truoc khi may chay — chat ban 44
159e8ae Merge pull request #126 from pos-tuquyduong/viec/KHO-THE-1
```
- Có commit `PHIEU: KHO-SUA-LOAT-1` (0a47501).
- Phiên làm tiếp (sau khi chủ quán duyệt, 02.12): máy mây khởi động lại giữa chừng (sau bước 4 bằng chứng đỏ) — cây sạch, HEAD aea355af, làm tiếp không mất gì.

## Bước 2–3
- Đã đọc phiếu, CLAUDE.md, KHUON_LOI.md, QUYET_DINH_CHU_QUAN.md (mục KHO-SUA-LOAT-1, KHO-THE-1) và code thật (số dòng trong `ke_hoach.md`).
- Kế hoạch: `ke_hoach.md` — soát độc lập 4 câu (agent phụ) đã nhận, đổi phương án sang mở rộng `ghiNguyenLieu.js`.
- **Chủ quán duyệt 02.12:** điểm 1, 2, 4 theo đề xuất; điểm 3 đổi — làm tròn theo bậc (< 10.000 đ → 100 đ, từ 10.000 đ → 1.000 đ; ra 0 / bằng giá cũ → giữ).

## Bước 4 — bài thử trước
- `cong_cu/thu_KHOSUALOAT1.js` viết TRƯỚC khi sửa code: trên gốc 10 đạt · 56 hỏng (bản đầu), bản cuối 10 đạt · 57 hỏng — chi tiết + SỐ CA: `bang_chung_do.txt`.
- 9 bài cũ đổi vì hành vi chủ quán đã duyệt đổi (LUAT §6.8): mỗi bài đỏ trên gốc 0a475012, xanh trên code mới (`bang_chung_do.txt`).
  `thu_KHODONVI1.js` bản sửa đầu XANH trên gốc → thêm ca T4f0 đỏ thật (LUAT §6.9), không xin "## Bài thử cũ sửa".
- K8 — hai bài cũ bắt ĐÚNG lỗi của mình, sửa CODE không sửa bài: `thu_GIAODIEN4b` A4a (ký hiệu ✎ trong Kho → icon Pencil); `thu_BAO1a` D2 (thẻ gom lời
  báo vào một hàm → tách lại cặp báo xong / lỗi cho Lưu và Xoá). `thu_BAO1a` D4 DinhMuc 4 → 3 theo đúng định nghĩa của bài ("= số nút ghi hiện có",
  công tắc rời màn theo phiếu) + ca D2y đỏ trên gốc + THÊM canh 3 file mới.

### Chỗ vá → đột biến (`viec/KHO-SUA-LOAT-1/dot_bien.py`, đối chứng xanh; chạy 02.12 trên aea355af: 27 đột biến · BẮT 27 · SỐNG 0 · HỎNG 0 · LẠC 0)
| Chỗ vá | Đột biến |
|---|---|
| A3 lý do bắt buộc (`ghiNguyenLieu.cong`) | VS-LY-DO |
| A1 so "cu" chống ghi đè (`suaDong`) | VS-CU-GHI-DE |
| A1 một giao dịch (UPDATE qua `tx`) | VS-NGOAI-GD |
| A1 ghi CHỈ cột đổi | VS-DE-12-COT |
| B1 nhân viên không bao giờ (`quyenKho.KHONG_BAO_GIO`) | BV-NV-VAI |
| B2 chỉnh tay đọc pos_permissions (`duong.duocChinhTay`) | VS-KHOA-CU-CHINH-TAY |
| B2 xuất không duyệt đọc pos_permissions (`phatSinh` · `duong` phiếu xuất) | VS-KHOA-CU-XUAT · VS-KHOA-CU-XUAT-PX (bài thu_KHO2a.js) |
| B4 chỉ chủ quán lưu phân quyền (`users.js`) | BV-CHU-QUAN-QUYEN |
| A5 /nguong không còn ghi ngưỡng | VS-NGUONG |
| D2 nhật ký ẩn giá với nhân viên | VS-GIA-LO-NV |
| B1 quyền kho_sua_nguyen_lieu trong hàm | BV-QUYEN-SUA |
| A2 trường lạ → 400 | VS-TRUONG-LA-BO-QUA |
| A1 tên trùng → 409 kèm id | BV-TEN-TRUNG-ID |
| A4 nhật ký từng ô | BV-NHAT-KY |
| A4 chú ý khi không phải chủ quán | VS-CHU-Y |
| A4 đổi nhóm trong CÙNG một dòng Diễn biến | VS-DIEN-BIEN-HAI-DONG |
| E2 xoá NCC chỉ khi chưa dùng (lô / nguyên liệu) | VS-NCC-XOA-LO · VS-NCC-XOA-NL |
| E2 nhật ký NCC chỉ chủ / quản lý | BV-NHAT-KY-NCC-QUYEN |
| B2 bước 044 chép lựa chọn cũ · chạy lại không đổi | BV-044-CHEP-QL · VS-044-DE |
| A4 nhật ký trong sao lưu | BV-SAO-LUU |
| B-THE-1 lô 0 đ không kéo giá về 0 | BV-GIA-0 |
| B-THE-2 ảnh nguyên liệu có trần | BV-ANH-TRAN |
| C2 làm tròn theo bậc · giữ giá khi ra 0 | VS-MOT-BAC · BV-GIU-GIA-CU |

Ghi chú K3: VS-NGOAI-GD bị bắt vì câu ghi ngoài giao dịch bị khoá chờ (409 KHO_BAN ở S1a), KHÔNG phải vì ca S4 / S4b thấy dòng 1 còn sau rollback —
SQLite (libsql) không cho ghi ngoài khi giao dịch đang mở, nên đường "ghi nửa chừng" không dựng được trong máy thử (ghi ở CHƯA KIỂM).

## Bước 5–6 — sửa code · kiểm
- `npm test`: PASS 149 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có sẵn từ trước — lúc mở phiên cũng có). `npm test -- --day-du`: PASS 153 · FAIL 0 · CẢNH BÁO 1.
- Cổng tĩnh `node tu_chay/cong.js tinh . 0a475012 HEAD viec/KHO-SUA-LOAT-1`: chỉ còn A17 (ghi ở trên), A19, A20 — đúng dự kiến ở bước này.
- F4 Chrome (`node viec/KHO-SUA-LOAT-1/chup_f4.js viec/KHO-SUA-LOAT-1/anh`, máy chủ thật trên kho tạm): 16 ảnh 390 / 820 / 1.280 px, tràn ngang 0 px mọi ảnh;
  390 px: scrollWidth 390 / 390; Áp +5% Kỷ tử 240.000 → 252.000; Lưu mờ khi chưa có lý do, bấm chip thì bật; người khác vừa sửa → 409, dòng tô đỏ,
  ô đang sửa còn + nút "Tải lại để thấy số mới"; thoát bảng khi còn ô chưa lưu → hộp hỏi. Ảnh "Ai được làm gì" lần 1 lộ chữ "luôn" đè nhãn → đã sửa, chụp lại.

## Câu hỏi
(chưa có)

## Phát hiện
- `server/routes/settings.js:146` vẫn nhận khoá `kho_px_nv_can_duyet` qua PUT /settings (ngoài Phạm vi). Sau việc này khoá đó không còn được đọc
  — ghi vào cũng vô hại, nhưng là chỗ ghi "chết". Gom vào việc dọn sau.
- `server/database.js:1055–1091` (hạt giống quyền, ngoài Phạm vi) không có 3 quyền kho; máy mới vẫn có quyền nhờ bước nâng cấp 044 chạy sau
  createTables — không cần sửa, chỉ ghi lại.
- Neo đột biến của việc cũ sẽ không còn khớp sau việc này (mã đổi): `viec/KHO-GON-1/dot_bien.py:112,114`, `viec/KHO-GON-2/dot_bien.py:62,64`,
  `viec/KHO-2a/dot_bien.py:44`, `viec/KHO-THE-1/dot_bien.py:41` (ngoài Phạm vi; cổng không chạy các file đó) — ghi lại theo K4.
- Bộ kiểm báo đỏ ở `thu_BH2.js` / `thu_NDAPI1.js` khi phiên mở: kho nông (`git rev-parse --is-shallow-repository` = true, thiếu commit `cbbb809`)
  — không do code. Đã `git fetch --unshallow` (chỉ tải thêm lịch sử) rồi chạy lại `npm test`.
- Mốc cổng theo skill (commit "PHIEU" đầu tiên `3ae0d1c0`) nằm TRƯỚC đợt chat ghép main (9acbb80) → `cong.js tinh . 3ae0d1c0^ HEAD` báo A6 cho
  mọi file của việc khác do đợt ghép mang vào (55 lý do). Mình chạy cổng trên gốc thật `0a475012`. Đề xuất (khung tu_chay, ngoài Phạm vi): mốc = commit
  PHIEU sau lần ghép main cuối, hoặc cổng bỏ qua file đến từ commit ghép.
- Thẻ / bảng / màn NCC: lỗi lưu hiện CẢ trong hộp lý do (giữ chữ đã gõ) LẪN thông báo chung (BAO-1a) — hai chỗ cùng một lời; chấp nhận để giữ luật BAO-1a.
