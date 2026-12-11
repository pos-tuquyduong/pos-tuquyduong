# XOA-TB-1 — kế hoạch (ngắn — phiếu: làm tiếp, không chờ duyệt)

**Lời thường:** khi khách tự xoá tài khoản, máy chủ xoá luôn mọi điện thoại / trình duyệt khách đã đăng ký nhận thông báo (đúng lời Chính sách
riêng tư), trong cùng một lần ghi với việc xoá. Màn "Trước khi xoá" của App được thêm một con số: bao nhiêu phiếu quà đổi điểm (quà hiện vật)
khách chưa nhận sẽ bị huỷ.

## 0. Code đã đọc (lượt này — số dòng theo GỐC 4e47147; sau vá xoaTaiKhoan dời xuống ~7 dòng, xem diff)
- `server/utils/xoaTaiKhoan.js:222-245` `xoaTaiKhoan`: câu đầu đổi `pos_customers` mang chặn B1 (`:226-229`), `changes !== 1` → rollback (`:230-234`);
  rồi `anDanh` (`:235`), `boGiaTri` (`:236`), nhật ký (`:237`), commit. KHÔNG có câu nào đụng `tb_thiet_bi` (grep `tb_thiet_bi` server/ → chỉ
  047, thongBao.js, thietBi.js, backup.js).
- `anDanh:154-156` tìm bản chép `_sao_luu_<NNN>_<bảng>` bằng `sqlite_master` + `dich()`; có `return` sớm khi SĐT không hợp lệ (`:153`) — đặt câu xoá máy
  trong anDanh thì bị return này nuốt → đặt ở `xoaTaiKhoan`.
- `boGiaTri:201-206` huỷ phiếu: `customer_phone = ? AND loai = 'hien_vat' AND trang_thai = 'chua_nhan' AND hoan_luc IS NULL`.
- `server/routes/kh/index.js:499-511` `GET /toi/truoc-khi-xoa`: `soDuVi` rồi `Promise.all([quaCuaKhach, layDiemKhach, layVoucherKhach, theCuaKhach, tinhTrang])`.
  `layDiemKhach` (`diemKhach.js:18`) gọi `hoanTruocKhiDoc` → phiếu QUÁ HẠN chưa hoàn được hoàn điểm (đặt `hoan_luc`, `doiQua.js:37-64`) ngay lúc đọc.
  → đếm phải chạy SAU `layDiemKhach` (không song song), nếu không có thể đếm cả phiếu vừa được hoàn (số đếm ≠ số bị huỷ).
- `backup.js:224` `tb_thiet_bi`, `tb_da_gui` nằm trong `BANG_KHONG_KHOI_PHUC` → `chayLaiAnDanh` không bao giờ gặp tb_thiet_bi (file mang trang
  "App - Máy nhận thông báo" có dòng → 400 `KHOI_PHUC_TRANG_TIEN_BI_CHAN`, `backup.js:238-246`). ĐÃ khoá ở `thu_THONGBAO1.js:654-665` (T30) — sửa sau soát
  kế hoạch (bản đầu ghi "chưa bài nào khoá" là SAI: grep chỉ tìm tên hằng) → không thêm ca.

## 1. Các phần — phương án A / B

### P1. Xoá máy (K1) — `server/utils/xoaTaiKhoan.js`
- **A (chọn):** tách câu tìm bản chép của anDanh thành hàm `bangChepCua(tx)` (anDanh gọi lại — không đổi hành vi); trong `xoaTaiKhoan`, SAU câu chặn
  (sau `anDanh`), `DELETE FROM <t> WHERE khach_id = ?` cho `tb_thiet_bi` + mọi bản chép có gốc `tb_thiet_bi`. ~5 dòng. Rủi ro: không.
- B: thêm vào `anDanh` qua `dich('tb_thiet_bi')` — bị `return` SĐT hỏng nuốt, và chạy cả lúc khôi phục (chiBang) — sai chỗ. Loại.

### P2. Đếm phiếu (K2) — `xoaTaiKhoan.js` + `routes/kh/index.js`
- MỘT hằng `DK_QUA_CHO_NHAN` (vị từ phiếu sẽ huỷ, tham số SĐT) — `boGiaTri` dùng nó trong câu chọn; `tinhTrang` trả thêm `quaCho` = `COUNT(*)` cùng vị từ.
- **A (chọn):** route gọi `tinhTrang` SAU `Promise.all` (sau `layDiemKhach` đã hoàn phiếu quá hạn), trả `qua_hien_vat_cho_nhan: tt.quaCho`. ~6 dòng.
- B: hàm đếm riêng xuất ra. Nhiều dòng hơn, thêm một lời gọi. Loại.
- Ghi chú K4 (Phát hiện, không sửa): `viec/XOA-TK-1/dot_bien.py` VS-PHIEU-DA-NHAN / VS-PHIEU-DA-HOAN neo đúng chuỗi câu chọn cũ — đổi câu thành hằng làm
  hai neo đó hết khớp (bộ đột biến lịch sử của việc đã gộp; `viec/HOC-2b/kiem_neo.py` không quét XOA-TK-1). Đột biến tương ứng chuyển sang bộ của việc này.

### P3. Hợp đồng (K3) — `HOP_DONG_API_KH.md` + `cong_cu/thu_HOPDONG_KH.js`
- PHIEN_BAN 45 → 46 (TẠM); dòng bảng + khối máy đọc `/toi/truoc-khi-xoa` thêm `qua_hien_vat_cho_nhan`; "### Ghi chú v46"; nhật ký v46; câu Ghi chú v38
  "DELETE /thiet-bi/:id — App gọi khi Đăng xuất" thêm "xoá tài khoản: POS tự xoá mọi máy" (K4 — câu cùng nghĩa).
- `thu_HOPDONG_KH.js`: một ca v46 (khối máy đọc có trường, Ghi chú v46 nói trường + câu máy, nhật ký v46, PHIEN_BAN ≥ 46) — đỏ trên gốc.

### P4. Bài thử — `cong_cu/thu_XOATB1.js` mới (~200 dòng, khuôn thu_XOATK1: database.js + libsql thật trên kho tạm, app express cửa thật)
Không đăng ký vào `npm test` (thu_XOATK1 / thu_THONGBAO1 cũng không) — chạy qua cổng `cong.js` (bài thử của PR) + bộ đột biến.

## 2. Ca thử ↔ Nghiệm thu
| Nghiệm thu | Ca |
|---|---|
| K1 xoá mọi máy của khách, máy khách khác còn | B1: A có 2 máy (apns + webpush), C có 1 máy → xoá A 200 → A 0 dòng, C còn đúng 1 (so bằng dòng) |
| K1 chặn → rollback → máy còn | B2a: có phiên thanh toán 'cho' → 409 CON_DON_DANG_LAM, 2 máy còn nguyên · B2b: chủ ví gia đình → 409 TK_GIA_DINH, máy còn · B2d: hết việc → 200, máy hết |
| K1 xoá trong CÙNG giao dịch, sau câu chặn | B2c (CON_DON_DANG_LAM) + B2e (TK_GIA_DINH): gọi THẲNG xoaTaiKhoan (bỏ qua kiểm trước của route) → `{ loi }`, máy còn. Đột biến xoá NGOÀI giao dịch, trước câu chặn phải bắt (xoá trước chặn TRONG giao dịch là đột biến tương đương — rollback trả lại) |
| K1 câu xoá máy ném lỗi → CẢ lần xoá rollback (vòng sửa 2) | B4: trigger chặn DELETE tb_thiet_bi → xoaTaiKhoan ném, khách giữ SĐT, không nhật ký, máy còn |
| K1 bản `_sao_luu_<NNN>_tb_thiet_bi` | B3: bản chép có máy của A + của C → sau xoá A: bản chép 0 dòng A, dòng C còn |
| K1 tb_thiet_bi không khôi phục bằng file | đã có: `thu_THONGBAO1.js` T30 (`:654-665`) — không lặp |
| K2 trường mới + so bằng số huỷ | Q1: khách 0 phiếu → `qua_hien_vat_cho_nhan` = 0 (số nguyên) · Q2: 2 phiếu chưa nhận + 1 đã nhận + 1 đã hoàn + 1 voucher-quà + 1 phiếu quá hạn chưa hoàn → trường = 2 (phiếu quá hạn được hoàn khi đọc điểm của chính màn này) · Q3: xoá → số phiếu 'huy' của K = trường (so bằng), nhật ký so_voucher khớp · Q4: trường cũ còn đủ · Q5 (vòng sửa 1): phiếu chờ nhận của khách KHÁC không đếm, không huỷ |
| K3 hợp đồng | ca v46 trong thu_HOPDONG_KH.js + ca tự gọi cửa của bài đó (đủ `tra`) |
| K5 không chặn oan | K5a: khách không máy, không phiếu → xoá 200, `qua_hien_vat_cho_nhan` 0 |

## 3. Đột biến (viec/XOA-TB-1/dot_bien.py — danh sách THẬT, khớp file; sửa sau soát kế hoạch + soát lần 1)
BV-XOA-MAY (bỏ DELETE) · VS-XOA-MAY-TAT-CA (bỏ `WHERE khach_id`) · VS-XOA-MAY-NGOAI-GD-TRUOC-CHAN (DELETE qua kết nối chung, trước `beginTransaction`) ·
VS-XOA-MAY-SAU-COMMIT (DELETE qua kết nối chung sau `tx.commit()` — vòng sửa 2) · VS-CHAN-KHI-KHONG-MAY (ném lỗi khi khách không có máy nào —
luồng K5 "không bị chặn", vòng sửa 3) ·
BV-BAN-CHEP-MAY (bỏ bản chép) · BV-TRUONG-MOI (bỏ trường) · VS-DEM-BO-HOAN (đếm bỏ `hoan_luc IS NULL`) · VS-DEM-KHACH-KHAC (đếm mọi khách) ·
VS-DEM-BO-LOAI (đếm bỏ `loai`) · VS-DEM-TRUOC-HOAN (tinhTrang trước soDuVi / layDiemKhach) · VS-HUY-KHAC-VI-TU (câu huỷ bỏ điều kiện — số huỷ ≠ số đếm).

## 4. Đường song song (K4)
- Mọi chỗ ghi `tb_thiet_bi`: `thietBi.js:55-60` (đăng ký — token đã 401 sau xoá vì phien_so tăng), `thietBi.js:90` (gỡ), `thongBao.js:115` (gỡ máy hỏng). Chỉ
  đường xoá tài khoản cần thêm. Đua: một `POST /thiet-bi` đã qua xác thực TRƯỚC khi xoá commit có thể ghi sau → máy mồ côi (CHƯA KIỂM / Phát hiện; thietBi.js Cấm sửa).
- `tb_da_gui`: không cột khách / token (047) → không phải dữ liệu nhận diện, giữ.
- Vị từ phiếu: `doiQua.js` (giao quà / hoàn) dùng vị từ của chính nó cho việc khác — không đổi.

## 5. Luồng hợp lệ KHÔNG bị chặn (K5)
Khách không máy, không phiếu (K5a — đột biến VS-CHAN-KHI-KHONG-MAY, vòng sửa 3) · khách có máy mà không phiếu (B1) · khôi phục file không mang trang máy (thu_XOATK1 X16) · App đăng xuất bình thường
`DELETE /thiet-bi/:id` (không đổi).
