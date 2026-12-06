# KHO-DON-VI-2 — kế hoạch

## Code đã đọc (lượt này)
- `server/kho/tinh.js:253-301` — `DON_VI_CO_BAN`, `chuanDonVi`, `heSoVeLuu`, `donViTuChip` (g/kg → lưu kg hiện g 0,001; ml/lít → lưu lít hiện ml).
- `server/kho/duLieu.js:27-37` — `cotNguyenLieu` mặc định `don_vi_luu 'kg'` + hiện null; `themNguyenLieu` là câu INSERT DUY NHẤT vào `kho_nguyen_lieu`
  (grep `INTO kho_nguyen_lieu` toàn `server/` → 1 chỗ). Người gọi duy nhất: `ghiNguyenLieu.tao` (`ghiNguyenLieu.js:40-60`): thân mới (`don_vi`) qua
  `donViTuChip`, thân cũ (`don_vi_luu`…) đi thẳng → nguồn dòng "kg".
- Đường thứ hai đưa dòng vào bảng: KHÔI PHỤC sao lưu (`server/routes/backup.js:454-490` → `utils/khoiPhuc.thucHien`, chỉ khi kho trống) — bản sao lưu
  cũ mang `don_vi_hien` null → sau 065 vẫn hiện kg (K4: đường song song).
- Màn: `SuaLoat.jsx` (ô "Báo sắp hết dưới" + "Đang có", `Number(o)`), `chung.js` (`luuCua` / `dongSo` / `daDoiTon` — mọi màn kho gửi lượng qua đây),
  `KhoiNhapLo.jsx`, `ChinhTonTay.jsx`, `KiemKe.jsx`, `KhoiCongThuc.jsx` (`dongGui` `Number(d.so)`), `DinhMuc.jsx`, `TheNguyenLieu.jsx` (Số xuất),
  `HopLyDo.jsx` (Xem lại & lưu, nút Quay lại = `onThoi`, không gọi API).

## Phần 1 — máy chủ (A2, A3)
- A: `tinh.hienChuan(r)` (thuần: dòng kg/lít mà hiện null hoặc = lưu → `{ don_vi_hien: 'g'|'ml', he_so_doi: 0.001 }`, khác → null) DÙNG CHUNG cho bước 065 và
  khôi phục sao lưu; 065 đọc dòng, sao lưu `_sao_luu_065_kho_nguyen_lieu`, UPDATE từng dòng đổi; in số đã đổi + danh sách dòng khối lượng / thể tích lưu g/ml
  (mục "Dừng hỏi" — chỉ báo, không đổi). `tao`: mọi thân qua `donViTuChip(b.don_vi ?? b.don_vi_luu)`, thiếu → 400 DON_VI_SAI; bỏ mặc định 'kg'.
  backup.js: trang "Kho - Nguyên liệu" đổi qua `hienChuan` trước `thucHien` (cùng giao dịch chèn). ~35 dòng, 5 file.
- B: UPDATE bằng một câu SQL ở 065 + chép điều kiện vào backup.js → hai biểu thức một quy tắc (K4 "MỘT vị từ"). Loại.
## Phần 2 — ô số (B1–B4, lời dặn 11:18)
- A (chọn): `client/src/utils/soLuong.js` — `docSoLuong(chuoi, nl, macDinh?, batBuoc?)`, `soViet`, `hienLai`, `GHI_CHU_SO`; `chung.luuCua` / `dongSo` /
  `daDoiTon` ĐỌC CHỮ qua `docSoLuong` (một chỗ → mọi màn đang gửi lượng qua chúng: chỉnh tồn tay, kiểm kê, xuất, nhận hàng, phát sinh, sửa loạt).
  Component `client/src/components/OSoLuong.jsx` (ô chữ + dòng "→ máy ghi …" / lỗi đỏ + rời ô hiện lại "10.000 g"); thay ô số ở các màn B3:
  sửa loạt (Báo sắp hết, Đang có), thẻ (Nhập lô / Đang có sẵn, Chỉnh tồn tay, Số xuất), công thức, định mức, kiểm kê. Ghi chú B2 ở đầu bảng / form.
  ~180 dòng.
- B: viết đọc số riêng trong từng màn → 8 bản, lệch nhau. Loại.
- Chip (nhập lô / chỉnh tồn / kiểm kê / xuất): gõ kèm đơn vị → chip đổi theo; rời ô hiện số KHÔNG kèm đơn vị (đơn vị đã ở chip — chip ngay cạnh, nếu
  hiện cả hai thì bấm chip khác sẽ lệch nghĩa). Ô không chip: rời ô hiện "10.000 g" (đơn vị hiện).
- "1.5000" → 1,5 (một chấm, không đúng 3 chữ số sau chấm → số lẻ). "0.250" → 0,25 (nhóm nghìn không bắt đầu bằng 0). "1,5,0" lỗi. Chữ hoa được.

## Ca thử `cong_cu/thu_KHODONVI2.js` ↔ Nghiệm thu
| Nghiệm thu | Ca |
|---|---|
| A1 hiện g/ml mọi màn | A1a nguyên liệu kg/null sau 065: GET /kho/nguyen-lieu `don_vi_hien` g; A1b /kho/ton hiện g (số tồn ×1000) |
| A2 bước 065 | A2a đổi đúng dòng (kg null, kg 'kg', lít null, 'l' null); A2b KHÔNG đổi: cái, kg đã hiện g, lưu g; A2c tổng tồn trước = sau; A2d có bảng `_sao_luu_065_`; A2e chạy lại không đổi |
| A3 mọi đường thêm | A3a POST thân cũ `don_vi_luu kg` không `don_vi_hien` → hiện g; A3b thân thiếu đơn vị → 400 (không còn mặc định kg); A3c thân mới g → g (K5); A3d khôi phục sao lưu cũ (kg/null) → g |
| B1 docSoLuong | B1a… bảng ca: "10kg", "1,5 kg", "250", "250g", "2l", "2 lít", "500ml", "1.500", "1.500,5", "1.5", "0.25", "1.50", "1.5000", "1,5,0", "1.500.000", "10KG", "  3  g ", sai loại ("2l" cho g, "2kg" cho cái), âm, chữ lạ, rỗng bắt buộc |
| B2 xem trước + ghi chú + khoá | B2a ô "→ máy ghi 1.500 g"; B2b lỗi chữ đỏ; B2c lỗi → nút "Xem lại & lưu" mờ; B2d ghi chú cố định có ở bảng |
| B3 áp các ô | B3a sửa loạt gõ "10kg" ở Báo sắp hết → gửi 10 (kg); B3b Đang có "10kg" → chinh_ton so 10000 g; B3c công thức "0,5" → 0,0005 kg; B3d luuCua/dongSo đọc "1,5kg"; B3e nhập lô gõ "1kg" khi chip g → chip kg |
| B4 dạng Việt | B4a ô đầu của sửa loạt hiện "1.500 g" (không "1500"); B4b soViet 0,5 / 1.234,5678 |
| Dặn 11:18 | D1 rời ô: "10kg" → "10.000 g"; ô sửa tiếp được (onChange vẫn nhận chữ); D2 Xem lại liệt kê "cũ → mới" theo g; D3 Quay lại → không PUT |
| K5 | K5a gõ đúng số đang có = không đổi; K5b ô trống Báo sắp hết = null (xoá ngưỡng) vẫn lưu được; K5c thành phẩm (không don_vi_chon) chỉnh tồn vẫn gửi `thuc` |

## Đường song song cần canh (K4)
- INSERT nguyên liệu: chỉ `themNguyenLieu` + khôi phục sao lưu. Mọi chỗ `Number(` ô lượng trong `pages/Kho` — ô giá / hạn / % / số phần món giữ nguyên;
  ô lượng ngoài danh sách B3: Nhận hàng, Phát sinh đọc qua `luuCua`/`dongSo` (hiểu "1,5kg" khi ô cho gõ chữ — ô vẫn `type=number`); Xem phiếu
  (`XemPhieu.jsx` veLuu/Number), Đặt hàng (`DatHang.jsx` Number), Quy cách / ChonDonVi (Number) KHÔNG qua hàm chung → ghi Phát hiện, không làm trong việc này.
- Chốt `Number(...)` cạnh ô B3 phải đổi cùng (sẽ chặn "1,5kg"): `TheNguyenLieu` soOk, `ChinhTonTay` nút Lưu, `KhoiNhapLo` nhapHopLe, `DinhMuc` luuMon,
  `SuaLoat` oCua/guiCua, `chung.oCua` (lượng công thức hiện dạng Việt — "1.234" kiểu cũ sẽ bị đọc là 1234), `SanPham` khoá Lưu khi dòng công thức lỗi
  (không thì `dongGui` lặng lẽ bỏ dòng lỗi → mất nguyên liệu khỏi công thức).

## Soát kế hoạch (agent phụ chỉ đọc) — đã sửa theo
1. Không ra ngoài Phạm vi (`khoiPhuc.js` không sửa — đổi dòng trong `backup.js` trước `thucHien`).
2. Ngắn hơn: gom `donViTuChip` vào `cotNguyenLieu` — KHÔNG theo: lỗi thiếu đơn vị cần mã riêng `DON_VI_SAI` (cotNguyenLieu null = THIEU_TEN). Một câu
   SQL + hằng chung cho 065 — không theo: khôi phục đổi dòng trong bộ nhớ (chưa có trong CSDL), cần hàm JS; một hàm `hienChuan` cho cả hai.
3. Thêm ca: A2f bước 065 in số đã đổi + liệt kê dòng khối lượng lưu g; B2e ghi chú ở form (nhập lô / chỉnh tồn / kiểm kê / công thức); B3f kiểm kê "1,5kg";
   B3g chỉnh tồn tay "1,5kg" nút Lưu mở; B3h định mức "1,5" → 1.5; B3i Đang có sẵn (KhoiNhapLo) gõ "1,5"; đột biến cho từng nhánh dấu (dot_bien.py).
   A1 các màn khác (định mức, Pha chế, việc hôm nay, phiếu): máy chủ trả `don_vi` = hiện || lưu ở mọi đường — đổi cột hiện là đủ; ca A1b đo /kho/ton.
4. Khôi phục: tệp cũ thiếu cột `don_vi_hien` / `he_so_doi` → thêm cột vào `cot` (khuôn pos_settings backup.js) — ca A3e.

