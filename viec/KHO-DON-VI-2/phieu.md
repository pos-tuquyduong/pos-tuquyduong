# KHO-DON-VI-2 — Đơn vị nguyên liệu thống nhất: khối lượng luôn HIỆN g, thể tích luôn HIỆN ml; ô số hiểu "1,5kg" / "1.500" / "2l"; giá giữ đ/kg, đ/lít

<!-- Phiếu do chat POS bàn 46 soạn 05.12.2026 (main eb5eab8c). Máy: Claude Code · OPUS. Việc KHO (không tiền) → chạy thẳng, có đổi dữ liệu → đọc kỹ Dừng hỏi.
     Chủ quán 05.12 08:24 (ảnh Kho › Nguyên liệu › sửa hàng loạt: dòng hiện kg, dòng hiện g lẫn lộn — "khó khi làm hàng loạt", cần "thông minh, đơn giản, dễ thao tác").
     Chủ quán 11:08 duyệt demo tab ④ (artifact 9ea9cd2a-… "Mẫu màn mới đợt B"): "nếu máy tự nhận diện và tự chuyển được thì rất tốt; có ghi chú hướng dẫn ở phần nhập;
     nhập 1kg hoặc 1l thì máy tự chuyển về đơn vị mặc định; 1.5 và 1,5 thì sao? … phải ghi chú ở đó hoặc hiển thị lỗi."
     CHAT ĐÃ ĐỌC: server/kho/tinh.js:294-301 `donViTuChip` (chip g/kg → LƯU kg, HIỆN g, he_so_doi 0,001; ml/lít → LƯU lít, HIỆN ml); server/kho/duLieu.js:31 đường thêm
     cũ mặc định `don_vi_luu 'kg'` + `don_vi_hien` null → hiện kg (nguồn của dòng "kg"); client/src/pages/Kho/SuaLoat.jsx:24 giá `đ/${don_vi_luu}`, :26 tồn tối thiểu theo
     `don_vi_hien || don_vi_luu`; tồn LƯU đều theo don_vi_luu → đổi don_vi_hien KHÔNG đổi số tồn. -->

**Không chờ duyệt** — làm hết, giữ đúng Nghiệm thu.

## Nghiệm thu
### A. Một luật hiện đơn vị
- A1 Nguyên liệu khối lượng (don_vi_luu kg): MỌI màn (Nguyên liệu, sửa hàng loạt, thẻ nguyên liệu, công thức, định mức, báo sắp hết, kiểm kê, phiếu, Pha chế, việc hôm nay)
  HIỆN theo **g**; thể tích (lít) HIỆN theo **ml**. Đơn vị đếm (cái, quả, gói…) giữ nguyên. Giá luôn **đ/kg** hoặc **đ/lít** (đ/<đơn vị đếm>).
- A2 Bước nâng cấp **065** (chỉ đổi cột HIỆN, tự sao lưu bảng trước): nguyên liệu có `don_vi_luu` kg mà `don_vi_hien` null / 'kg' → 'g', he_so_doi 0,001; lít tương tự → 'ml'.
  KHÔNG đổi `don_vi_luu`, KHÔNG đổi số tồn / lô / công thức / phiếu. Báo cáo ghi số nguyên liệu đã đổi.
- A3 Mọi đường THÊM nguyên liệu (form, thêm nhanh, sửa hàng loạt, nhập file nếu có) đi qua `donViTuChip` — grep `don_vi_luu` mọi chỗ INSERT (K4), đường cũ mặc định 'kg' + hiện null bỏ.
### B. Ô số thông minh (MỘT hàm dùng chung cho mọi ô lượng của Kho)
- B1 Hàm `docSoLuong(chuoi, nl)` ở `client/src/utils/soLuong.js` (thuần, có bài thử): nhận số + đơn vị viết liền hoặc cách: "10kg", "1,5 kg", "250", "250g", "2l", "2 lít", "500ml".
  - Không ghi đơn vị → hiểu là đơn vị HIỆN của nguyên liệu (g / ml / cái…).
  - **Dấu phẩy = số lẻ** ("1,5" = 1,5).
  - **Dấu chấm:** sau chấm đúng 3 chữ số và không có phẩy → ngăn nghìn ("1.500" = 1500; "1.500,5" = 1500,5); còn lại → số lẻ ("1.5" = 1,5; "0.25" = 0,25).
  - Đơn vị không cùng loại với nguyên liệu (gõ "2l" cho cà rốt; "2kg" cho cái) → lỗi. Số âm, chữ lạ, rỗng ở ô bắt buộc → lỗi.
  - Trả `{ so_hien, so_luu }` hoặc `{ loi: '<câu tiếng Việt>' }`.
- B2 Mỗi ô lượng hiện ngay dưới / cạnh ô dòng xem trước **"→ máy ghi 1.500 g"** khi gõ (định dạng số Việt: chấm ngăn nghìn, phẩy số lẻ); lỗi → chữ đỏ + nút Lưu của dòng /
  bảng KHOÁ. Ghi chú nhỏ cố định ở đầu bảng / form: **"Gõ 1,5kg hoặc 1500 (gam). Dấu phẩy là số lẻ. Không ghi đơn vị = gam (ml với chất lỏng)."**
- B3 Áp cho: ô "Đang có" + "Báo sắp hết dưới" ở sửa hàng loạt và thẻ nguyên liệu; ô lượng công thức (cho phép 0,5 g); định mức; kiểm kê; nhập lô (chip kg / g / gói vẫn giữ,
  ô số vẫn đọc theo chip đang chọn — gõ kèm đơn vị thì đơn vị gõ thắng và chip đổi theo). grep mọi ô `Number(` / `replace(','` trong client/src/pages/Kho (K4).
- B4 Hiển thị số: luôn dạng Việt (1.500 g, 0,5 g). Ô đang sửa hiện số theo cùng dạng để gõ lại không lệch.
### C. Kiểm
- C1 `cong_cu/thu_KHODONVI2.js` ĐỎ trên gốc: bảng ca `docSoLuong` (mỗi dạng trên + ca ngay sát: "1.50" → 1,5; "1.5000" → lỗi hoặc 1,5 — ghi rõ chọn; "1,5,0" → lỗi; "1.500.000" → 1500000;
  "10KG" chữ hoa; khoảng trắng; đơn vị sai loại); bước 065 đổi đúng dòng, KHÔNG đổi tồn (so tổng tồn trước / sau); thêm nguyên liệu mới → hiện g. Đột biến cho từng nhánh dấu.
  `npm test`, `--day-du`, `/ra-soat`, `cong.js chay` ĐẠT.
- C2 Thử tay (chủ quán): (1) Kho › Nguyên liệu › sửa hàng loạt: dòng cà rốt gõ "10kg" → thấy "→ máy ghi 10.000 g" → Lưu. (2) gõ "1.5" → "→ máy ghi 1,5 g"? (nguyên liệu khối lượng, không đơn vị → 1,5 g) — đọc dòng xem trước trước khi Lưu. (3) công thức: gõ "0,5" cho cam thảo → 0,5 g.

## KHÔNG làm
- Không đổi cách lưu (kg / lít) và số tồn. Không đổi giá (vẫn đ/kg). Không đổi màn Bán hàng.

## Dừng hỏi khi
- Có nguyên liệu khối lượng / thể tích mà `don_vi_luu` KHÁC kg / lít (dữ liệu cũ lưu theo g) — báo danh sách, không tự đổi số tồn.

## Phạm vi
- viec/KHO-DON-VI-2/**
- client/src/utils/soLuong.js
- client/src/pages/Kho/**
- client/src/components/**
- client/dist/**
- server/kho/tinh.js
- server/kho/duLieu.js
- server/kho/ghiNguyenLieu.js
- server/nang_cap/065_don_vi_hien.js
- server/routes/backup.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~250 dòng code + ~300 dòng thử.

## Đổi cấu trúc DB
có — bước **065** (chỉ đổi giá trị cột hiện, sao lưu trước).

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main.
