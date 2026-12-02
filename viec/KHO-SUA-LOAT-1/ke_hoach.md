# KHO-SUA-LOAT-1 — kế hoạch (chờ chủ quán duyệt)

**Nói gọn:** mình gom MỌI lần sửa nguyên liệu và nhà cung cấp về MỘT hàm ở máy chủ. Hàm này bắt có lý do, chặn hai người cùng sửa đè nhau,
và ghi nhật ký từng ô cũ → mới. Bảng sửa hàng loạt, nút bút chì trên thẻ và màn Nhà cung cấp đều gọi cùng hàm đó. Ba công tắc quyền kho dồn về
"Ai được làm gì", và chỉ chủ quán được lưu trang đó. **Bạn cần làm:** đọc mục "Cần chủ quán xác nhận" (4 điểm, mình đã chọn sẵn đề xuất), rồi
trả lời "duyệt" hoặc sửa điểm nào không đồng ý.

Số dòng dưới đây đọc ở commit `0a47501` trong lượt này.

## CHỦ QUÁN ĐÃ DUYỆT (02.12)
Điểm 1, 2, 4 theo đề xuất. **Điểm 3 đổi:** làm tròn theo bậc — giá mới < 10.000 đ làm tròn tới 100 đ (`LAM_TRON_GIA_NHO = 100`), từ 10.000 đ trở lên
tới 1.000 đ (`LAM_TRON_GIA = 1000`; mốc `MOC_LAM_TRON = 10000`), một hàm `apPhanTram`. Làm tròn xong ra 0 hoặc bằng giá cũ → giữ giá cũ, không tô vàng.
Ca số: 1.200 +5% → 1.300 · 9.800 +5% → 10.000 (10.290) · 9.500 +5% → 10.000 (9.975, bậc 100) · 300 +5% → giữ 300 · 180.000 +5% → 189.000 · 22.000 +5% →
23.000 · 45.000 −10% → 41.000 · 38.000 +3% → 39.000.

## Cần chủ quán xác nhận khi duyệt (đã chọn sẵn đề xuất)
1. **Ô "Kiểm hằng ngày" và ô "% hao hụt" của từng nguyên liệu** đang nằm CHUNG danh sách ngưỡng ở Cài đặt kho (`CaiDatKho.jsx:121–142`). Phiếu bảo bỏ
   danh sách ngưỡng. **Đề xuất:** chỉ bỏ ô ngưỡng; danh sách vẫn giữ ở Cài đặt kho với tên "Kiểm hằng ngày & hao hụt từng nguyên liệu" (hai ô kia chưa
   có chỗ nào khác — bỏ cả danh sách là mất tính năng). PUT `/kho/nguong` chỉ còn nhận `kiem_hang_ngay`; gửi `ton_toi_thieu` → 400 `NGUONG_O_BANG_SUA`.
2. **Đổi đơn vị trên thẻ** (KHO-THE-1: chip g · ml · cái, chỉ khi nguyên liệu CHƯA có lô / phiếu / công thức — `ghiNguyenLieu.js:82–86`). Phiếu A2 ghi
   "không sửa đơn vị". **Đề xuất:** bảng sửa loạt KHÔNG có cột đơn vị (đúng phiếu); thẻ vẫn đổi được đơn vị khi chưa dùng, nhưng đi qua CÙNG hàm sửa
   (có lý do + nhật ký). Ba cột thô `don_vi_luu / don_vi_hien / he_so_doi` gửi thẳng → 400.
3. **Làm tròn khi "Áp %"**: hằng số `LAM_TRON_GIA = 1000` đ (như bản thử). Lưu ý: giá tính theo đơn vị lưu (đ/kg, đ/lít, đ/cái) — món rẻ tính theo
   cái (vd ống hút 300 đ/cái) sẽ bị làm tròn về 0 hoặc 1.000. **Đề xuất:** vẫn 1.000 đ như bản thử, nhưng dòng nào làm tròn ra 0 thì KHÔNG đổi
   (giữ giá cũ, ô không tô vàng) — bạn sửa tay dòng đó.
4. **Ai được THÊM / XOÁ:** phiếu chỉ khoá quyền SỬA. **Đề xuất:** thêm nguyên liệu, thêm nhà cung cấp giữ như hôm nay (chủ quán + mọi quản lý, không
   lý do); XOÁ (nguyên liệu / nhà cung cấp chưa dùng) đi cùng quyền `kho_sua_nguyen_lieu` + lý do + nhật ký (xoá là dạng sửa mạnh nhất).

## Code đang có (đã đọc)
| Chỗ | Hôm nay |
|---|---|
| `server/kho/duong.js:73–75` | POST / PUT `/nguyen-lieu/:id` (QUAN_LY) → `ghiNguyenLieu.tao` / `.sua` — sửa không lý do, không nhật ký, không so giá trị cũ |
| `server/kho/ghiNguyenLieu.js:79–98` | `sua`: ghi CHỈ trường có gửi (KHO-THE-1 A3); đổi nhóm → Diễn biến `doi_nhom` + % hao hụt (A6); đổi đơn vị chặn khi đã dùng |
| `server/kho/duLieu.js:37` | `suaNguyenLieu` ghi đè 12 cột — **không còn ai gọi** (grep: chỉ định nghĩa + export :507) → xoá (code chết) |
| `server/kho/duong.js:77–84` | DELETE `/nguyen-lieu/:id` (QUAN_LY), không lý do |
| `server/kho/duong.js:92–113` | vòng lặp chung `nhom` / `nha-cung-cap`: POST (tên trùng không dấu → dòng có sẵn), PUT ghi đè 4 cột, không lý do |
| `server/kho/duong.js:435–445` | PUT `/nguong`: ghi `ton_toi_thieu` + `kiem_hang_ngay` (QUAN_LY, không lý do) |
| `server/kho/loNguyenLieu.js:56–66` | `capNhatGiaHan`: giá nhập = lô nhận mới nhất có `gia_von != null` (lô 0 đ kéo giá về 0 — B-THE-1) |
| `server/kho/duong.js:403` `duocChinhTay` | chủ quán, hoặc quản lý khi `kho_ql_chinh_tay = '1'` (`viec.js:12,17–21`) — gọi ở `duong.js:396`, `:458` |
| `server/kho/duLieu.js:112` `nvCanDuyet` | `kho_px_nv_can_duyet <> '0'` — gọi ở `duong.js:247` (phiếu xuất), `:422` (GET cài đặt), `phatSinh.js:111`, `duLieu.js:139` (docDinhMuc) |
| `server/kho/duong.js:424–433` | PUT `/cai-dat-viec` nhận `ql_chinh_tay` (chủ quán) |
| `client/src/pages/Kho/CaiDatKho.jsx:70–75` | 2 công tắc; `:121–142` danh sách ngưỡng + Kiểm hằng ngày + % hao hụt |
| `client/src/pages/Kho/DinhMuc.jsx:38,44` | **công tắc thứ hai** "Nhân viên xuất kho không cần duyệt" (ghi `/settings`) — phiếu không nêu, K4 bắt |
| `server/routes/users.js:142–188` | GET quyền: danh sách `allPermissions` có `nhom`; `:193–231` PUT `/permissions/:role` — ai có `manage_permissions` cũng lưu |
| `server/middleware/auth.js:84–107` | `checkPermission`: owner luôn qua; không dòng = cấm |
| `server/database.js:70–77` | `pos_permissions` có `UNIQUE(role, permission)` → `INSERT OR IGNORE` chạy lại không đổi |
| `server/kho/viec.js:14–16, 30–31` | `TEN_LOAI_DB`, `ghiDienBien` |
| `server/kho/tinh.js:73, 185` | `KHOA_GIA` / `boGia` — chỉ gỡ theo TÊN khoá (`gia_nhap`…); dòng nhật ký `{truong:'gia_nhap', cu, moi}` KHÔNG bị gỡ → phải lọc riêng |
| `client/src/pages/Kho/TheNguyenLieu.jsx:81–131` | `SuaDauThe`: PUT chỉ ô đổi; nút Ngừng dùng / Dùng lại (PUT `dang_dung`); Xoá hẳn (DELETE) |
| `client/src/pages/Kho/NguyenLieu.jsx:69–108` | `DanhMuc`: khối Nhóm + khối Nhà cung cấp (sửa khi rời ô, không lý do) |
| `client/src/components/thayDoiKho.js` | `datChuaLuu` / `coChuaLuu` — cơ chế hỏi khi rời màn (KHO-MON-1, `Kho/index.jsx` dùng) |
| `client/src/pages/Kho/anh.js:15–17, 26–48` | `ANH_NGUYEN_LIEU` không có `tran`/`ha` → Safari ra JPEG > 23 KB bị máy chủ trả 413 (B-THE-2) |
| `client/src/pages/Settings.jsx:586–590, 1165–1225` | lưới tick theo `allPerms`, tiêu đề nhóm theo `nhom` |

## K4 — mọi chỗ ghi `kho_nguyen_lieu` / `kho_nha_cung_cap` (grep `UPDATE kho_nguyen_lieu|UPDATE kho_nha_cung_cap|INSERT INTO kho_nguyen_lieu`)
| Chỗ | Sau việc này |
|---|---|
| `ghiNguyenLieu.js:93` (sửa thẻ, A3/A6) | **bỏ** — PUT `/nguyen-lieu/:id` gọi hàm A1 |
| `duLieu.js:37` `suaNguyenLieu` (không ai gọi) | **xoá** |
| `duong.js:441` (/nguong `ton_toi_thieu`) | **bỏ** — 400 `NGUONG_O_BANG_SUA` (điểm xác nhận 1) |
| `duong.js:442` (/nguong `kiem_hang_ngay`) | giữ — cột ngoài A2, không lý do |
| `duong.js:108` (PUT nha-cung-cap, vòng lặp chung) | **tách** — nhà cung cấp gọi hàm A1; `nhom` giữ nguyên vòng cũ (phiếu: không đụng nhóm) |
| `duong.js:100` (POST nhom / nha-cung-cap) | giữ — thêm không lý do |
| `duLieu.js:36` `themNguyenLieu` (POST thêm) | giữ — thêm không lý do |
| `loNguyenLieu.js:63–64` (giá nhập + hạn theo lô, khi nhận / huỷ / sửa phiếu nhận) | giữ, **không lý do** (việc nhập hàng, KHO-THE-1 1A) + sửa B-THE-1 (`> 0`) |
| `duong.js:80` `xoaNguyenLieu` (DELETE) | giữ câu xoá; thêm quyền + lý do + nhật ký |

## Phần A — máy chủ: MỘT hàm sửa
**A (chọn — đổi sau soát):** MỞ RỘNG `server/kho/ghiNguyenLieu.js` (116 dòng → ~240): hàm `sua` đang có đã ghi chỉ cột có gửi, đã có đổi nhóm + %
hao hụt, đã chặn đổi đơn vị — giữ `cotSua` / `tenNhom` / `phanTram` / `daDung` / `trungKhac`, thêm phần nhận mảng + so `cu` + lý do + nhật ký. Cộng
`server/kho/quyenKho.js` (~25 dòng, vì `duong.js`, `phatSinh.js` cùng dùng — một luật một chỗ).
**B (bỏ):** file mới `suaNguyenLieu.js` ~170 dòng — phải chép lại các hàm trên (lý do bỏ ban đầu "file đã sát 500 dòng" là SAI: `ghiNguyenLieu.js`
chỉ 116 dòng; `duLieu.js` mới là 510 — không đụng thêm).
(Dưới đây "hàm A1" = `ghiNguyenLieu.sua` mở rộng.)

Hàm A1:
- `TRUONG = { nguyen_lieu: { ten, nhom_id, nha_cung_cap_id, gia_nhap, han_ngay, ton_toi_thieu, dang_dung, don_vi* }, nha_cung_cap: { ten, sdt, ghi_chu, dang_dung } }`
  — mỗi trường: hàm chuẩn hoá (số ≥ 0 / null, tên gọn, 0/1), hàm chữ hiển thị (tên nhóm, tên NCC, "Có/Ẩn", số). `don_vi*` = chip đơn vị, chỉ thẻ (xác nhận 2).
- `sua(tx, { doiTuong, thayDoi: [{ id, <trường>: { cu, moi } }], lyDo, ai: { nguoi, vaiTro } })`, gọi trong `trongGiaoDich`:
  1. quyền: `quyenKho.co(tx, vaiTro, 'kho_sua_nguyen_lieu')` → 403 `KHONG_CO_QUYEN`;
  2. lý do trim 1–200 → thiếu / dài 400 `THIEU_LY_DO` / `LY_DO_DAI`;
  3. từng dòng: trường lạ (`don_vi_luu`, `ton`, `gia_von`…) → 400 `TRUONG_KHONG_SUA` + `id`; không thấy → 404; mỗi trường so `cu` với giá trị CSDL
     (chuẩn hoá cùng một hàm, số so `Number`, null = null) khác → 409 `DA_CO_NGUOI_SUA` "<tên> · <trường> vừa được người khác sửa — tải lại" + `id`;
     kiểm `moi` (tên rỗng 400 · trùng `ten_chuan` dòng khác 409 `TEN_TRUNG` nêu tên · nhóm / NCC không có hoặc ngừng dùng 400 · số < 0 400; NCC: tên
     trùng KHÔNG DẤU dòng khác (dùng lại `ghiNguyenLieu.trungKhac`)); đơn vị khi đã dùng 409 `DON_VI_DA_DUNG` (dùng lại `ghiNguyenLieu.daDung`);
  4. `UPDATE … SET <chỉ cột đổi>, sua_luc` từng dòng (`moi` = giá trị đang có thì bỏ qua). Kiểm trùng tên cả GIỮA các dòng trong cùng lượt (hai dòng
     đổi về cùng tên → 409 `TEN_TRUNG` + `id` dòng sau, không để thành 500 do khoá UNIQUE `ten_chuan` — `001_kho.js:27`);
  5. nhật ký: mỗi trường đổi một dòng `kho_nhat_ky_sua` (cùng `ma_luot` = `<luc>-<số ngẫu nhiên>`); MỘT dòng Diễn biến loại `sua_nguyen_lieu`
     ("<người> sửa N nguyên liệu — <lý do>"; nhà cung cấp: loại `sua_nha_cung_cap`), `chuY = vaiTro !== 'owner'`; có đổi nhóm → nối vào CÙNG dòng
     "· Đổi nhóm <tên>: A → B (hao hụt cho phép x% → y%)" (giữ nội dung KHO-THE-1 A6, dùng lại `haoHut.bangPhanTram`).
  Lỗi ở bước nào cũng trả `{ loi }` → `trongGiaoDich` rollback, không dòng nào được ghi. Không đổi gì thật → 200, không nhật ký, không Diễn biến.
- `xoa(tx, { doiTuong, id, lyDo, ai })`: quyền + lý do như trên; nguyên liệu dùng lại `duLieu.xoaNguyenLieu` + dọn quy cách / ảnh (như `duong.js:80–81`);
  nhà cung cấp chỉ khi không nguyên liệu / phiếu nào trỏ tới (`kho_nguyen_lieu.nha_cung_cap_id`, `kho_phieu.nha_cung_cap_id`; lô biết NCC qua phiếu) —
  đang dùng → 409 `NCC_DANG_DUNG`; ghi một dòng nhật ký `truong = 'xoa'` + Diễn biến.
- `nhatKy(csdl, doiTuong, id, { anGia, truoc })`: 20 lượt gần nhất (gom theo `ma_luot`), `truoc` = mã lượt để "Xem thêm"; `anGia` → bỏ dòng
  `truong = 'gia_nhap'` (lượt chỉ có giá thì bỏ cả lượt).

`quyenKho.js` — `co(csdl, vaiTro, quyen)`: `owner` → true; `staff` + (`kho_sua_nguyen_lieu` | `kho_chinh_tay`) → false (dù có dòng allowed = 1);
`manager` + `kho_xuat_khong_duyet` → true (quản lý luôn tự duyệt — luật 27.11); còn lại đọc `pos_permissions` (không dòng = cấm). MỘT hàm cho mọi chỗ.

Đường (`duong.js`):
- `PUT /kho/nguyen-lieu` (mới, sửa loạt) và `PUT /kho/nguyen-lieu/:id` (thẻ: `{ thay_doi: { <trường>: {cu, moi} }, ly_do }`, gói thành một dòng) →
  `ghiNguyenLieu.sua`. Giữ cổng `QUAN_LY` ở ngoài (nhân viên 403 sớm như hôm nay); quyền chi tiết trong hàm.
- `DELETE /kho/nguyen-lieu/:id` → `ghiNguyenLieu.xoa` (thân `{ ly_do }`).
- `GET /kho/nguyen-lieu/:id/nhat-ky?truoc=` (NHAN_VIEN, ẩn giá với nhân viên) · `GET /kho/nha-cung-cap` (QUAN_LY: kèm số nguyên liệu hay mua, số lô
  đã nhập) · `PUT /kho/nha-cung-cap` (sửa, hàm A1) · `DELETE /kho/nha-cung-cap/:id` · `GET /kho/nha-cung-cap/:id/nhat-ky`.
- Vòng lặp `:92` chỉ còn `nhom` cho PUT; POST giữ cả hai.
- `/nguong`: bỏ `ton_toi_thieu` (400). `/cai-dat-viec`: GET bỏ `ql_chinh_tay` / `nv_can_duyet`, PUT gửi `ql_chinh_tay` → 400 "Quyền kho ở Ai được làm gì".
- `duocChinhTay` (`:403`) → `quyenKho.co(…, 'kho_chinh_tay')`; `:247` + `phatSinh.js:111` → `quanLy || quyenKho.co(…, vaiTro, 'kho_xuat_khong_duyet')` (`taoPhatSinh` hôm nay chỉ nhận
  `quanLy` — `phatSinh.js:84`; thêm `vaiTro` vào đối số, `nguoiCua` ở `duong.js:258` đã có sẵn);
  `duLieu.nvCanDuyet` + `KHOA_CONG_TAC` xoá; `docDinhMuc` bỏ `nv_can_duyet`; `viec.docCaiDat` / `luuCaiDat` bỏ khoá `kho_ql_chinh_tay`.
- `ghiNguyenLieu.sua` đổi dạng nhận (không còn thân phẳng). `TEN_LOAI_DB` thêm `sua_nguyen_lieu`, `sua_nha_cung_cap`; giữ `doi_nhom`
  (dòng cũ trong CSDL vẫn hiện đúng tên).
- B-THE-1: `loNguyenLieu.js:60` → `moiNhat(ds, so, (l) => Number(l.gia_von) > 0) || moiNhat(ds, so, (l) => l.gia_von != null)` (lô 0 đ không kéo giá
  về 0; chỉ có lô 0 đ → 0).

Bước nâng cấp `server/nang_cap/044_sua_nguyen_lieu.js` (~35 dòng): `CREATE TABLE IF NOT EXISTS kho_nhat_ky_sua (id, doi_tuong, doi_tuong_id, ten, truong,
cu, moi, ly_do, nguoi, luc, ma_luot)` + chỉ mục `(doi_tuong, doi_tuong_id, id)`; có bảng `pos_permissions` thì `INSERT OR IGNORE` 9 dòng: owner 1·1·1;
manager `kho_sua_nguyen_lieu` 0, `kho_chinh_tay` = (`kho_ql_chinh_tay` = '1'), `kho_xuat_khong_duyet` 1; staff 0, 0, (`kho_px_nv_can_duyet` = '0').
Không xoá khoá cũ. `backup.js` thêm `kho_nhat_ky_sua` vào `BACKUP_TABLES`.

`users.js`: `allPermissions` thêm 3 quyền `nhom: 'Kho'`; PUT `/permissions/:role` thêm `req.user.role !== 'owner'` → 403 `CHI_CHU_QUAN` (đứng TRƯỚC mọi ghi).

## Phần B — giao diện
**A (chọn):** bảng sửa loạt là chế độ của màn Nguyên liệu (`SuaLoat.jsx` mới, ~170 dòng) + hộp lý do dùng chung `HopLyDo.jsx` (~50) + `NhatKySua.jsx` (~45)
+ `NhaCungCap.jsx` (~120). **B (bỏ):** viết thẳng vào `NguyenLieu.jsx` / `TheNguyenLieu.jsx` — `TheNguyenLieu.jsx` đã 261 dòng; hộp lý do dùng ở 3 màn
(bảng, thẻ, NCC) → một thành phần (LUAT §3).
- `NguyenLieu.jsx`: nút "✎ Sửa hàng loạt" (chủ quán, hoặc quản lý có quyền — `user.role === 'owner' || (role === 'manager' && hasPermission(…))`) → `SuaLoat`
  thay danh sách thẻ; bộ lọc nhóm + ô tìm dùng tiếp. Khối "Nhà cung cấp" bỏ khỏi `DanhMuc` (chỉ còn Nhóm), chữ nút "Nhóm & nhà cung cấp" → "Nhóm nguyên liệu" (chỉ đổi chữ hiển thị, không đụng dữ liệu / đường của nhóm).
- `SuaLoat.jsx`: bảng Tên · Nhóm · NCC · Giá (đ/đơn vị lưu) · Hạn (ngày) · Báo sắp hết dưới (đơn vị hiện, đổi ×/÷ `he_so_doi` lúc gửi) · Đang dùng · Đang
  có (mờ). `cu` = SỐ THÔ máy chủ gửi (không qua đổi đơn vị — tránh 409 oan do làm tròn). Ô đổi tô vàng, "Đã sửa N ô trên M nguyên liệu"; tick + "[±x] % · Áp"
  (`LAM_TRON_GIA`, xác nhận 3); "Bỏ hết"; "Xem lại & lưu" → `HopLyDo` → MỘT `PUT /kho/nguyen-lieu`; 409 → tô đỏ dòng `id` + "tải lại để thấy số mới", giữ
  ô đang sửa. Còn ô chưa lưu → `datChuaLuu('sua-loat', true)` (Kho/index.jsx đã hỏi khi đổi tab) + `beforeunload` + hỏi khi bấm thoát bảng.
  CSS: khung `overflow-x: auto`, cột Tên `position: sticky; left: 0`, ô gõ `font-size: 16px`.
- `HopLyDo.jsx`: danh sách "<tên> · <trường>: cũ → mới", ô Lý do + 4 chip (bấm điền chữ, gõ thêm được), Lưu mờ khi lý do trống.
- `TheNguyenLieu.jsx`: `SuaDauThe` Lưu / Ngừng dùng / Dùng lại / Xoá hẳn → `HopLyDo` rồi gọi đường mới; dưới "Lịch sử lô" thêm `NhatKySua` (20 lượt +
  "Xem thêm"). Bút chì chỉ hiện với người có quyền (như nút bảng).
- `NhaCungCap.jsx` + `Kho/index.jsx`: tab `{ ma: 'ncc', ten: 'Nhà cung cấp' }` ngay sau `nl`. Danh sách Tên · SĐT · Ghi chú · số NL · số lô · Đang dùng;
  "＋ Thêm" (không lý do); sửa / ngừng dùng / xoá qua `HopLyDo`; bấm một NCC mở nhật ký.
- `CaiDatKho.jsx`: bỏ 2 công tắc → dòng "Quyền kho (chỉnh tồn tay, xuất không cần duyệt, sửa nguyên liệu) ở Quản lý › Ai được làm gì" (bấm mở
  `/settings?the=permissions` — `Settings.jsx:53`, cùng đường `thu_GIAODIEN2.js:46` dùng); danh sách bỏ ô ngưỡng (xác nhận 1). `DinhMuc.jsx`: bỏ công tắc (K4), cùng dòng chữ.
- `Settings.jsx` tab "Ai được làm gì": nhóm Kho — ô `kho_sua_nguyen_lieu` / `kho_chinh_tay` của Staff hiện "—" (không ô tick), ô
  `kho_xuat_khong_duyet` của Manager hiện "luôn"; dòng chữ "Sửa công thức món · % hao hụt · sửa / huỷ phiếu — chỉ chủ quán"; nút Lưu chỉ chủ quán
  (người khác thấy "Chỉ chủ quán lưu được").
- `anh.js` B-THE-2: `ANH_NGUYEN_LIEU` thêm `tran: GIOI_HAN_ANH_NGUYEN_LIEU` (= 23 × 1024, cùng số `server/utils/anhMon.js:9`) + `ha: CHAT_LUONG_HA`.
- `client/src/utils/api.js`: không cần sửa (`api.put` / `api.delete` có sẵn nhận thân) — kiểm `api.delete` có gửi thân; không thì thêm tham số.
- Build `client/dist`.

## Ngân sách
Máy chủ ~300 (ghiNguyenLieu +125 · quyenKho 25 · 044 35 · duong/users/backup/viec/phatSinh/loNguyenLieu ~70 thêm, ~60 bớt) · giao diện ~430 (SuaLoat 170 ·
NhaCungCap 120 · HopLyDo 50 · NhatKySua 45 · Settings/CaiDatKho/DinhMuc/NguyenLieu/TheNguyenLieu/index/anh ~45 thêm, ~45 bớt) → **~730 dòng code**, sát
~700 của phiếu. Thử: `thu_KHOSUALOAT1.js` ~450 + sửa bài cũ ~80 → ~530.

## Ca thử — `cong_cu/thu_KHOSUALOAT1.js` (giả lập máy chủ thật + CSDL thử, khuôn `thu_KHOTHE1.js`)
| Nghiệm thu | Ca |
|---|---|
| A1 | S4b hai dòng cùng lượt đổi về CÙNG một tên mới (lỗi chỉ lộ khi đang ghi) → 409 `TEN_TRUNG` + `id`, dòng 1 KHÔNG còn trong CSDL (bắt VS-NGOAI-GD); S1 sửa một (thẻ) → đúng cột, cột khác KHÔNG đổi (đặt sẵn `kiem_hang_ngay`, `ghi_chu`, `don_vi_*` rồi so); S2 sửa loạt 3 NL → đúng cột, 3+ dòng nhật ký cùng `ma_luot`, ĐÚNG 1 dòng Diễn biến; S3 `cu` lệch → 409 `DA_CO_NGUOI_SUA` có `id`, CSDL không đổi; S4 dòng 3 tên trùng → 409 `TEN_TRUNG` `id` dòng 3, dòng 1–2 KHÔNG ghi, không nhật ký; S5 **hai người cùng bấm**: hai PUT song song cùng `cu` → đúng một 200, một 409, nhật ký một lượt |
| A2 | S6 `don_vi_luu`, `ton`, `gia_von`, `he_so_doi` → 400, không ghi; S7 tên rỗng 400 · nhóm không có 400 · NCC ngừng dùng 400 · giá −1 400; S8 thẻ đổi đơn vị khi chưa dùng → 200 + nhật ký, khi đã có lô → 409 |
| A3 | S9 thiếu lý do / toàn khoảng trắng / 201 ký tự → 400, không ghi; 200 ký tự → 200 (ca biên); S10 thêm NL không lý do → 200; S11 xoá NL thiếu lý do 400, có lý do 200 + nhật ký `xoa`; S12 mọi `moi` = đang có → 200, 0 nhật ký, 0 Diễn biến |
| A4 | S13 dòng nhật ký đủ cột (đối tượng, id, tên lúc đó, trường, cũ, mới chữ hiển thị, lý do, người, `luc` dạng getNow không hậu tố); S14 đổi nhóm → MỘT dòng Diễn biến loại `sua_nguyen_lieu` chứa "hao hụt cho phép 3% → 5%", không dòng `doi_nhom` mới |
| A5 | S15 PUT `/kho/nguong` có `ton_toi_thieu` → 400, cột không đổi; chỉ `kiem_hang_ngay` → 200 (K5); S16 quét tĩnh: ngoài `ghiNguyenLieu.js` không còn `UPDATE kho_nguyen_lieu SET` cột A2 trừ `loNguyenLieu.js` (gia_nhap, han_ngay); không còn `UPDATE kho_nha_cung_cap` ngoài A1; `CaiDatKho.jsx` không còn `ton_toi_thieu` |
| B1 | S17 quản lý chưa có quyền → 403, có quyền → 200 + Diễn biến `chu_y = 1`; chủ quán → `chu_y = 0`; S18 nhân viên có dòng `kho_sua_nguyen_lieu = 1` → 403 (qua cả cổng QUAN_LY lẫn hàm — gọi thẳng hàm với `vaiTro: 'staff'`); nhân viên `kho_chinh_tay = 1` → 403 chỉnh tay |
| B2 | S19 nâng cấp 044 trên CSDL thử 4 tổ hợp (ql '1'/'0' × nv '0'/'1') → đúng 9 dòng mỗi lần; chạy lại → không đổi; S20 sau nâng cấp: đổi `pos_settings` cũ KHÔNG còn tác dụng (quản lý chỉnh tay, nhân viên xuất tự duyệt — PX và PS), đổi `pos_permissions` CÓ tác dụng; GET `/cai-dat-viec` không còn 2 khoá; PUT `ql_chinh_tay` → 400 |
| B3 | S21 GET `/users/permissions` có 3 quyền `nhom: 'Kho'`; `Settings.jsx` có dòng "chỉ chủ quán", có "—"/"luôn" (quét chữ + đột biến bỏ nhánh) |
| B4 | S22 PUT `/users/permissions/manager` bởi quản lý có `manage_permissions = 1` → 403 `CHI_CHU_QUAN`, CSDL không đổi; chủ quán → 200; GET bởi quản lý có quyền → 200 (K5) |
| C1–C5 | S23b dựng `SuaLoat` + `HopLyDo` thật trong Playwright (dist, máy chủ giả lập): nút Lưu `disabled` khi lý do trống, bấm chip → bật; trả 409 → dòng `id` tô đỏ, ô đang sửa CÒN giá trị đã gõ; bấm "Xong (thoát bảng)" khi còn ô chưa lưu → hộp hỏi hiện; 390 px `scrollWidth === innerWidth`, cột Tên `sticky`. Không chạy được Playwright → CHƯA KIỂM, không đếm là phép. S23 quét tĩnh `SuaLoat.jsx`: gửi MỘT `api.put('/kho/nguyen-lieu'`, có `datChuaLuu`, `position: sticky`, ô ≥ 16px; hàm thuần `apPhanTram` (export) — ca số: 180.000 +5% → 189.000; 22.000 +5% → 23.000; 300 +5% → giữ 300 (xác nhận 3); 45.000 −10% → 41.000 (40.500 làm tròn lên — ca nửa); 38.000 +3% → 39.000 (39.140). Chụp Chrome 390 / 820 / 1.280 px + `scrollWidth` (bước F4) |
| D1 | S24 quét `TheNguyenLieu.jsx`: PUT có `ly_do`, dùng `HopLyDo` |
| D2 | S25b GET `/nha-cung-cap/:id/nhat-ky`: chủ / quản lý 200, nhân viên 403 (màn NCC chỉ chủ / quản lý). S25 GET nhật ký: chủ / quản lý thấy dòng giá; nhân viên KHÔNG thấy dòng `gia_nhap` (lượt chỉ có giá → không có lượt); 21 lượt → trả 20 + `truoc`, gọi tiếp ra lượt 21 |
| E0–E2 | S26 `index.jsx` có tab `ncc` ngay sau `nl`; S27 NCC thêm không lý do 200 (+ tên trùng không dấu → `da_co`, K5 KHO-THE-1 B3); sửa SĐT thiếu lý do 400, có lý do 200 + nhật ký + Diễn biến; ngừng dùng 200; xoá khi có lô (phiếu nhận trỏ tới) → 409, khi chưa dùng → 200; GET kèm đúng số NL / số lô; `nhom` PUT vẫn chạy như cũ không lý do (K5) |
| F1 sao lưu | S28 `kho_nhat_ky_sua` có trong `BACKUP_TABLES` (quét + gọi xuất sao lưu đọc được sheet) |
| B-THE-1 | S29 lô 120.000 đ rồi lô 0 đ → giá nhập 120.000; lô đầu tiên 0 đ → 0 |
| B-THE-2 | S30 `ANH_NGUYEN_LIEU.tran === 23*1024`, có `ha`; chạy `thuNhoAnh` với canvas giả: khối đầu > trần → hạ tới ≤ trần (khuôn bài ảnh món sẵn có) |

**K5 — luồng phải KHÔNG bị chặn** (mỗi luồng một ca, chạy trong bài mới hoặc bài cũ vẫn xanh): thêm NL không lý do (S10) · nhận hàng / nhập ở thẻ tự đặt
giá theo lô (S29 + `thu_KHOTHE1`) · kiểm kê tối / bàn giao sáng (`thu_KHOGON1`) · chỉnh tồn tay của chủ quán + quản lý đã được cấp (S20) · nhân viên
xuất khi đã cho "không cần duyệt" (S20) · giá vốn pha chế + hao hụt tính theo giá hiện hành mới (S31: sửa giá qua A1 rồi đọc `/kho/hao-hut` thấy tiền theo
giá mới) · `kiem_hang_ngay` (S15) · NCC thêm ở chỗ chọn (S27) · bài KHO-GON-1/2, KHO-DON-VI-1, KHO-MON-1, HAO-HUT-1, KHO-THE-1, `thu_HOPDONG_KH.js` xanh.

**Bài cũ phải sửa** (hành vi đã được chủ quán duyệt đổi — LUAT §6.8, bài sửa thường, đỏ trên gốc, ghi `SỐ CA`): quản lý mặc định MẤT quyền sửa → mọi ca ghi bằng vé 'ql' phải cấp quyền trước hoặc đổi vé chủ quán: `thu_KHOGON1.js:182`, `thu_KHOTHE1.js:161–178,
276, 318–325, 505, 520, 525`; `thu_KHOTHE1.js:524–526` (ca K5d PUT `/nguong` có `ton_toi_thieu` → nay 400, chuyển sang A1). `thu_KHO1.js` (PUT/DELETE nguyên liệu
dạng thân mới + lý do + quyền), `thu_KHOGON1.js` (`/cai-dat-viec ql_chinh_tay`, `/nguong ton_toi_thieu`), `thu_KHOGON2.js` (công tắc E2 → quyền;
quét `CaiDatKho`/`DinhMuc`), `thu_KHO2a.js` / `thu_KHO2b.js` (nhân viên tự duyệt qua `pos_permissions`), `thu_KHOTHE1.js` (sửa thẻ thân mới, `doi_nhom` →
`sua_nguyen_lieu`, PUT NCC có lý do), `thu_KHODONVI1.js` (DELETE có lý do), `thu_NDAPI1.js` (PUT quyền: chạy bằng vé chủ quán — kiểm lại vai trò của `vePos`).
Trước khi ghi bài nào vào `## Bài thử cũ sửa`: chạy BẢN GỐC bài đó trên code mới (LUAT §6.9).

## Đột biến (`viec/KHO-SUA-LOAT-1/dot_bien.py`, có đối chứng)
VS-LY-DO (bỏ kiểm lý do) · VS-CU (bỏ so `cu` — ghi đè) · VS-NGOAI-GD (ghi từng dòng ngoài giao dịch: `tx` → `csdl`) · VS-DE-12-COT (UPDATE mọi cột A2) ·
BV-NV-VAI (bỏ chặn nhân viên theo vai trò trong `quyenKho`) · VS-KHOA-CU-CHINH-TAY (đọc lại `kho_ql_chinh_tay`) · VS-KHOA-CU-XUAT (đọc lại `kho_px_nv_can_duyet`) ·
BV-CHU-QUAN-QUYEN (bỏ khoá chỉ chủ quán ở PUT permissions) · VS-NGUONG (PUT `/nguong` nhận lại `ton_toi_thieu` không lý do) · VS-GIA-LO (nhật ký giá
không lọc cho nhân viên) · VS-DIEN-BIEN-2 (đổi nhóm ghi thêm dòng `doi_nhom`) · BV-GIA-0 (bỏ điều kiện `> 0` B-THE-1) · BV-ANH-TRAN (bỏ `tran` ảnh NL) ·
VS-NCC-XOA (xoá NCC đang có lô) · BV-NHAT-KY (bỏ ghi nhật ký).

## Soát kế hoạch (agent độc lập, 02.12) — đã nhận
Ngoài Phạm vi: không. Cách ngắn hơn: mở rộng `ghiNguyenLieu.js` (đã đổi phương án). Ca yếu: S4 không bắt "ghi ngoài giao dịch" (thêm S4b), C2–C4 chỉ quét
chữ (thêm S23b), D2 NCC chưa nói ai đọc (thêm S25b). Sót: bài cũ ghi bằng vé 'ql' + `thu_KHOTHE1.js:524` (đã liệt kê), `phatSinh.js:84` thiếu `vaiTro`
(đã ghi), đường `?the=permissions` (đã sửa). Neo đột biến cũ sẽ chết: `viec/KHO-GON-1/dot_bien.py:112,114`, `viec/KHO-GON-2/dot_bien.py:62,64`,
`viec/KHO-2a/dot_bien.py:44`, `viec/KHO-THE-1/dot_bien.py:41` — ngoài Phạm vi, ghi Phát hiện (K4).

## Rủi ro
- Đổi dạng thân PUT `/kho/nguyen-lieu/:id`: dist cũ còn trong bộ nhớ đệm trình duyệt sẽ gửi dạng cũ → máy chủ trả 400 rõ lời (không ghi sai). Chấp nhận.
- So `cu` với số thực (giá, ngưỡng): client gửi lại đúng số máy chủ trả; máy chủ so `Number(a) === Number(b)` (null riêng).
- `kho_px_nv_can_duyet` vẫn ghi được qua PUT /settings (ngoài Phạm vi) — vô hại, ghi Phát hiện.
- Chrome chụp màn hình: có Playwright trong máy mây → làm; nếu không chạy được thì ghi CHƯA KIỂM.
