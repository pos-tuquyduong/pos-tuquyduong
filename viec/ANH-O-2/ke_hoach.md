# ANH-O-2 — kế hoạch

Đọc code thật (lượt này): server/utils/anhThe.js:23 `O_CO_DINH`, :39 `LOI.o.tim` (Object.hasOwn), :104 `anhOCoDinh` (cả quầy products.js:330 lẫn App kh/index.js:219 đều gọi hàm này);
bảng pos_anh_the_them KHÔNG CHECK loại / mã (nang_cap/074) → không cần bước nâng cấp; client NhanMon.jsx (ma_he_thong có ở danh sách), AppKhachHang.jsx:161-162 đang gắn NhanMon + NhuCau
và giữ ô "số ngày Mới" (soNgay, luuSoNgay), Settings.jsx TEN_THE:88 + chuỗi `tab === ...`:1751-1766, CaiDat/theCaiDat.js QUYEN_THE, QuanLy/menu.js nhóm "Cài đặt quán".

## Phần 1 — máy chủ (ảnh 5 nhóm, nghiệm thu 1, 2, 6)
- A: thêm 5 mã vào `O_CO_DINH` (ban_chay 4 · moi 5 · hot 6 · dac_biet 7 · uu_dai 8). 1 file, ~3 dòng. Quầy (GET /products/nhom) và App (GET /api/kh/menu) tự có 8 khoá vì CÙNG gọi `anhOCoDinh`. Rủi ro thấp.
- B: sinh `o_co_dinh` ở hai nơi — nhiều dòng, dễ lệch. KHÔNG chọn.
→ Chọn A. Số 1–3 giữ nguyên (K5: ảnh cũ vẫn chạy).

## Phần 2 — giao diện (nghiệm thu 3, 4)
- A: dùng lại `OAnhThe loai="o"` NGAY trong NhanMon.jsx (một lần `anhTheApi.oCoDinh()` cho cả khối) cho nhãn có `ma_he_thong` + một dòng "Ảnh nhóm Nhiều ưu đãi nhất"; dời ô số ngày "Mới" từ AppKhachHang.jsx
  vào NhanMon.jsx; hai thẻ Cài đặt mới `nhanMon` · `nhuCau` (Settings.jsx mount THẲNG NhanMon / NhuCau — không chép code), tách khỏi thẻ App khách hàng (mỗi việc một chỗ); hai nút ở menu.js. ~+60 / −25 dòng, 6 file.
- B: giữ khối ở thẻ App khách hàng và chỉ làm nút cuộn tới — hai chỗ cùng một việc, cần mã cuộn. KHÔNG chọn.
→ Chọn A.

## Phần 3 — hợp đồng (nghiệm thu 5)
HOP_DONG_API_KH.md: bảng /menu (dòng 47), "Ghi chú v43" dòng `o_co_dinh`, khối máy đọc (dòng 927: thêm 5 khoá), PHIEN_BAN 58, NGAY, DOC_TU_CODE, nhật ký v58 + "Ghi chú v58".

## Ca thử ↔ nghiệm thu (cong_cu/thu_ANHO2.js; số cứng tự viết tay trong bài)
1. (A2.1) GET /api/kh/menu → o_co_dinh ĐÚNG 8 khoá, chưa tải → toàn null. (A2.2) tải ảnh `hot` → chỉ `hot` có đường dẫn đúng `/api/pos/products/o/anh/6/<băm>`, 7 khoá còn lại null,
   3 khoá cũ không đổi; quầy GET /products/nhom cùng 8 khoá. (A2.3) đủ 8 mã tải được, mỗi mã một số RIÊNG (4..8), ảnh cũ ô Tất cả / Nạp / Thẻ vẫn tải + đọc được (K5).
2. Mã lạ `abc` → 404 KHONG_THAY, không dòng ảnh nào ghi. Quyền: quản lý / nhân viên (không chi_chu_quan) → 403, không ghi.
3. Giao diện (tĩnh + dựng thật bằng esbuild như ANHAPP1): NhanMon vẽ ô OAnhThe loai="o" cho đúng nhãn có ma_he_thong (4 ô), nhãn `ma: null` KHÔNG có ô; dòng "Ảnh nhóm Nhiều ưu đãi nhất" (ma uu_dai);
   ô số ngày "Mới" nằm trong NhanMon (đọc / lưu so_ngay_mon_moi) và KHÔNG còn trong AppKhachHang; AppKhachHang không còn NhanMon / NhuCau.
4. menu.js: nút "Nhãn món (Mới · Hot · Bán chạy · Đặc biệt)" → /settings?the=nhanMon và "Nhu cầu món" → /settings?the=nhuCau, nhóm "Cài đặt quán", quyền chi_chu_quan; tuKhoa Thông tin quán có `dang ky kinh doanh`, `ma so thue`;
   theCaiDat QUYEN_THE có nhanMon / nhuCau (chi_chu_quan); Settings TEN_THE = chữ nút; tab mount đúng component. (GIAODIEN6 đã canh "chữ nút = tiêu đề trang" — chạy lại.)
5. Hợp đồng: thu_HOPDONG_KH.js xanh (khoá o_co_dinh 8 + PHIEN_BAN ≥ 58 + nhật ký v58) — thêm ca vào thu_ANHO2.
6. Đột biến (viec/ANH-O-2/dot_bien.py): BV- gỡ từng mã khỏi O_CO_DINH · VS- đổi số trùng 1–3 · BV- bỏ ô ảnh ở NhanMon · VS- ô cho cả nhãn ma null · BV- bỏ nút menu · BV- bỏ thẻ ở QUYEN_THE · BV- quên build dist.

Luồng hợp lệ KHÔNG được chặn (K5): ảnh ô Tất cả / Nạp / Thẻ cũ; chủ quán tải ảnh nhãn; nhãn chủ quán thêm (ma null) vẫn lưu / ẩn / xoá như cũ; ô số ngày "Mới" vẫn lưu được; /api/kh/menu cũ chạy (chỉ THÊM khoá).
Đường song song (K4): mọi nơi dùng `O_CO_DINH` / `o_co_dinh` — đã grep: anhThe.js, products.js:330, kh/index.js:219, api.js:474, BanHangMoi.jsx:122 (đọc `anhO` theo khoá nên khoá thêm không vỡ).
Bài cũ phải sửa theo luật LUAT §6.7 (danh sách khoá đúng 3 → 8) và §6.8 (hành vi chủ quán duyệt đổi): thu_ANHAPP1 B2j / B4d / B4o; thu_NHANMON1 B6g; thu_NHUCAU1 A5f (+ đọc lại các bài còn lại bằng npm test).
Câu hỏi nghiệp vụ: không (dựng đúng chữ phiếu). Điều đã chọn thay chủ quán: tách hai khối ra khỏi thẻ "App khách hàng" — ghi ở Phát hiện cho chat soát biết.
