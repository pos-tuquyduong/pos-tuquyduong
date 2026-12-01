# KHO-THE-1 — kế hoạch (ĐÃ DUYỆT 01.12)

## Chủ quán duyệt 01.12 — đè lên chỗ tương ứng bên dưới
1A nhận hàng có giá → giá nhập + hạn dùng (ngày) của nguyên liệu theo lô mới nhất (đổi quyết định 31.10; sửa tay về sau qua việc KHO-SUA-LOAT-1) ·
2A ảnh 320 px, trần 23 KB, nằm trong sao lưu · 3A · 4A · 5A (dòng vàng riêng khi hết hàng). Đồng ý mục 12 và ngân sách ~730 dòng, GIỮ ảnh nhỏ ở Tồn kho.

**Nói ngắn:** "+ Thêm nguyên liệu" mở đúng thẻ nguyên liệu: gõ tên, chạm chip đơn vị (g · ml · cái …), chọn nhóm / nơi mua, có ảnh, và (nếu muốn) gõ luôn
"đang có sẵn" — một lần Lưu tạo cả nguyên liệu lẫn lô số 1. Trong thẻ, "+ Nhập" mở ngay tại chỗ, điền sẵn theo lô trước, giá gõ theo gói / chai rồi máy
quy về đ/kg. Thẻ có "Lịch sử lô" (Lô số 1, 2, 3 … không bao giờ nhảy số). Đơn vị và nhà cung cấp thêm một lần là thành chip sẵn. Tồn kho hiện số lô / hạn
và nút + Nhập / − Xuất trên từng dòng, có nút sắp xếp. Màn món: dòng xanh / đỏ "bán được chưa — vì sao", tạo nguyên liệu ngay trong công thức, ảnh khi
thêm món mới. **Có 5 câu cần bạn chốt ở mục 9** (quan trọng nhất: câu 1 — giá nhập của nguyên liệu).

## 0. Code đã đọc trong lượt này (HEAD 6603a11)
- `client/src/pages/Kho/TheNguyenLieu.jsx` (130 dòng): `:51-69` màn "Nhận hàng" riêng (man `nhan`) gửi POST /kho/phieu-nhan, giá ô `đ/${don_vi_luu}`; `:70-93`
  xuất; `:94` chỉnh tồn; `:96-129` thẻ: tồn to, "Lô đang có" `:115-120`, lịch sử `:121-127`. index.jsx `:93` `moThe(id, ten)`, `:126` vẽ thẻ (không truyền vaiTro).
- `client/src/pages/Kho/NguyenLieu.jsx` (235 dòng): `:20` MAU (kg / g / 0,001); `:83-92` form 10 ô; `:93-94` QuyCach (B3 KHO-DON-VI-1); `:113-125` "Thiếu
  thông tin" (giá / hạn / tối thiểu); `:15-19` sắp xếp ten / nhom / gia / moi; `:191-228` DanhMuc nhóm + nhà cung cấp.
- `client/src/pages/Kho/TonKho.jsx` (84 dòng): `:12-16` SAP_XEP ten / ton / han (han chỉ thành phẩm `:53-55`); thẻ nguyên liệu `:59-66` (không lô, không nút).
- `client/src/pages/Kho/ChonDonVi.jsx` (12 dòng): `<select>` từ `don_vi_chon`. `chung.js:21-24` dvMacDinh / luuCua / dongSo.
- `client/src/pages/Kho/SanPham.jsx` (204 dòng): `:25-60` AnhMonSua chỉ khi `sp` có id (`:154`); `:100-117` than() — phần công thức chỉ gửi khi chủ quán;
  `:118-136` luu → POST/PUT /kho/mon; `chung.js:45` món mới `kieu: 'chua_dinh_luong'`. `KhoiCongThuc.jsx:43-46` gợi ý chỉ nguyên liệu có sẵn, `:96`
  "Không có — thêm nguyên liệu ở Thiết lập › Nguyên liệu".
- `server/kho/duong.js` (458 dòng — sát 500, đường mới để file riêng): `:61-65` POST /nguyen-lieu (QUAN_LY), `:67-75` PUT ghi đè CẢ dòng qua
  `duLieu.cotNguyenLieu` (`duLieu.js:25-35` — mọi cột kể cả gia_nhap, ton_toi_thieu, han_ngay; thiếu don_vi_luu → 'kg'); `:90-111` nhóm / nhà cung cấp
  (QUAN_LY, `ten` UNIQUE đúng chữ — `001_kho.js:12,18`); `:246-252` POST /phieu-nhan (NHAN_VIEN, ghiPhieu + kemDienBien + timMaGui); `:305-329` sửa phiếu
  = huỷ + phiếu mới `thayCho`; `:367-374` GET /nguyen-lieu/:id/the; `:378-386` GET /ton.
- `server/kho/nhapHang.js:51-72` taoPhieuNhan (boDoi đổi số, `don_gia` LUÔN đ/đơn vị lưu `:55`, hạn trống → `duLieu.hanLo(luc, han_ngay nguyên liệu)` `:68`);
  `:75-82` ghiKhoNhan: mỗi dòng một `kho_lo` (gia_von = don_gia). Cũng gọi từ duyệt phiếu cũ (`duLieu.js:265`).
- `server/kho/quyCach.js:98-110` them: tên PHẢI trong `tinh.TEN_QUY_CACH` (`tinh.js:256` — 9 tên cố định), `tenQuyCachThemDuoc :259`; `heSoVeLuu :264-274`,
  `doiVeLuu :276`, `donViChon :288-300`.
- Người đọc `kho_nguyen_lieu.gia_nhap`: `banHang.js:118` (giá vốn dòng bán), `duLieu.js:222-223` (giá vốn phiếu xuất pha chế), `kiemKe.js:108-121` (lô
  kiểm kê thêm + dòng kiểm kê), `phatSinh.js:72-73` (dòng không có giá lô), `nhapHang.js:31-32` (đơn giá ước tính đặt hàng), `haoHut.js:75,143,157`
  (tiền hao hụt). Người đọc `han_ngay`: `nhapHang.js:64-68`, `kiemKe.js:110`. Sổ quyết định 31.10: "nhận hàng KHÔNG tự đổi giá nhập (sửa tay ở màn Nguyên liệu)".
- Lô: `INSERT INTO kho_lo` ở 3 chỗ — `nhapHang.js:77` (nguyên liệu), `kiemKe.js:113` (kiểm kê thừa — nguyên liệu hoặc thành phẩm), `duLieu.js:228`
  (thành phẩm). `huyPhieu duLieu.js:299-310` chỉ đổi trạng thái — lô của phiếu huỷ còn dòng, tồn = Σ dòng phiếu da_duyet.
- Ảnh: `server/utils/anhMon.js` (GIOI_HAN_ANH 120 KB, loaiAnh kiểm byte đầu); `server/kho/anhPhieu.js` (khuôn base64 trong CSDL); `duong.js:338-357` đọc
  thân thô có giới hạn, quyền kiểm TRƯỚC khi đọc byte; `client/src/pages/Kho/anh.js` thuNhoAnh. `backup.js:167-168` BANG_KHONG_XUAT_EXCEL =
  [pos_anh_mon, kho_anh_phieu] — ảnh > 32.767 ký tự base64 không vào được ô Excel; `thu_SAOLUU2.js:113` khoá đúng danh sách đó.
- Bán được ở quầy: `products.js:63` `sellable = price > 0 && !chua_cong_thuc` (chua_cong_thuc từ `banHang.tonMenu :136-150` → `chuaSan :47`); quầy chặn
  thêm `stock_quantity === 0` (BanHang/tinh.js:121). `products.js:445` export `menuQuay()`. `banHang.monChuaSan :155-163` đã có câu lý do.
- `viec.ghiDienBien viec.js:30`; `haoHut.bangPhanTram haoHut.js:38-48` (% theo nguyên liệu → nhóm → mặc định).
- Nâng cấp cuối: `042_hao_hut.js` → việc này **043**.

## 1. Phần A — thẻ nguyên liệu (thêm · sửa · nhập · xem)
| Phần | A (chọn) | B (bỏ) |
|---|---|---|
| Tạo (A1) | POST /kho/nguyen-lieu nhận thêm `don_vi` (chip) + `nhap` tuỳ chọn `{ so, don_vi, gia, don_vi_gia, han_ngay, nha_cung_cap_id }`. MỘT `trongGiaoDich`: `themNguyenLieu` → nếu `nhap.so` > 0 thì `nhapHang.taoPhieuNhan` + `viec.sauTaoPhieu` (CÙNG hàm, cùng Diễn biến, cùng phiếu in) → `{ id, phieu_id }`. Lỗi ở phiếu → rollback cả nguyên liệu. Thân cũ (don_vi_luu …) vẫn nhận như hôm nay (máy quầy chưa tải lại — K5). ~30 dòng ở `server/kho/theNguyenLieu.js` | Màn gọi hai yêu cầu (tạo rồi nhập) — hai giao dịch, đứt giữa chừng thì có nguyên liệu không lô (F3 cấm) |
| Đơn vị từ chip (A2) | `tinh.donViTuChip(ten)`: g → kg / g / 0,001 · ml → lít / ml / 0,001 · **cái và mọi tên khác** (gói, quả …) → tên / tên / 1. Bảng `DON_VI_CHIP` một chỗ ở tinh.js. Giữ đúng như MAU hôm nay cho g; không thấy cách nào an toàn hơn. | Màn tự đặt 3 cột — màn quyết định cách lưu |
| Sửa tại chỗ (A3) | PUT /kho/nguyen-lieu/:id đổi thành **chỉ ghi trường có trong thân** (ten, nhom_id, nha_cung_cap_id, dang_dung, don_vi). Hôm nay nó ghi đè CẢ dòng (`duLieu.js:25-35`) — thẻ chỉ gửi 3 ô sẽ XOÁ gia_nhap, ngưỡng, hạn (lỗ K4 thật). Đổi đơn vị chỉ khi nguyên liệu chưa có lô / dòng phiếu / công thức (409 `DON_VI_DA_DUNG`) — đổi sau đó làm sai mọi số đã lưu. Thân cũ đủ trường vẫn chạy như hôm nay. | Đường PATCH mới song song với PUT cũ — hai đường ghi một bảng |
| A6 đổi nhóm | Trong CÙNG giao dịch của PUT: đọc nhóm cũ + `bangPhanTram` trước / sau → `ghiDienBien(loai 'doi_nhom', "Đổi nhóm <tên>: <cũ> → <mới> (hao hụt cho phép x% → y%)", chuY: vai trò ≠ owner)`. Không đổi nhóm → không ghi. | Ghi ở màn — người gọi API thẳng lách được |
| + Nhập trong thẻ (A3, A4) | Khối mở ngay trong thẻ (không còn màn con `nhan`), gửi CÙNG POST /kho/phieu-nhan, dòng thêm `don_vi_gia` + `han_ngay` (số ngày). Máy chủ (taoPhieuNhan): có `don_vi_gia` → `don_gia = tinh.giaVeLuu(nl, gia, don_vi_gia, quyCach)` = `Math.round(gia ÷ heSoVeLuu)` (hằng số làm tròn `LAM_TRON_GIA = 1` đồng, một chỗ) — **bỏ qua `don_gia` màn gửi kèm**; có `han_ngay` → `hanLo(luc, n)` (giờ VN máy chủ). Lưu thêm `kho_phieu_dong.so_go`, `don_vi_go` (số + đơn vị đã gõ, để Lịch sử lô hiện "2 gói"). Không gửi hai trường mới → y như hôm nay (tab Nhận hàng giữ ô đ/kg — K5). Xem trước "→ máy ghi 1.000 g · 120.000 đ/kg" ở màn chỉ để nhìn. | Màn tự đổi giá rồi gửi đ/kg — F3 cấm "tin số đã đổi từ màn" |
| Điền sẵn (A3) | GET …/the trả `lo_truoc`: đơn vị đã gõ lần trước, giá theo đơn vị đó (gia_von × hệ số), hạn (số ngày = han_dung − ngày nhập), nhà cung cấp của phiếu; và `hom_nay` (giờ VN máy chủ — màn tính "→ 07.12" không theo đồng hồ máy) | Màn tự tìm lô trước trong lịch sử |
| Lịch sử lô (A5) | `kho_lo.so_lo` (cột mới). Lô mới = MAX(so_lo của nguyên liệu) + 1 ngay trong câu INSERT; **phiếu nhận sửa** (thay_cho_id) → lô mới KẾ THỪA số của lô phiếu cũ cùng nguyên liệu, cùng thứ tự dòng. Áp ở MỌI chỗ tạo lô nguyên liệu: `nhapHang.ghiKhoNhan` (nhận + duyệt phiếu cũ) và `kiemKe.js:113` (kiểm kê thừa). GET …/the trả `lich_su_lo` (mới nhất trên, lô của phiếu đã huỷ bị ẩn): số lô · ngày nhập · còn / nhập · so_go + don_vi_go · giá đ/đơn vị lưu · hạn · nhà cung cấp · người nhập · "dùng hết dd.mm" (= ngày dòng trừ cuối của lô đã về 0, một câu GROUP BY). Phiếu nhận xem / in hiện "Lô số K" (`duLieu.docPhieuNhap` kèm so_lo, XemPhieu.jsx). | Tính số lô từ thứ tự id — sửa phiếu tạo lô id mới ở cuối, số nhảy (F1 cấm) |
| Bỏ ô (A2) | Form 10 ô của NguyenLieu.jsx xoá; "+ Thêm" mở thẻ ở chế độ mới. Bỏ dải "Thiếu thông tin" (giá / hạn / tối thiểu không còn ô để điền — ngưỡng ở Cài đặt kho). Khối "Quy cách đóng gói" (sửa số, tắt / bật) chuyển vào chế độ sửa của thẻ. Ngừng dùng / Xoá hẳn vào chế độ sửa của thẻ. **Cột giữ nguyên, không xoá.** | Giữ form, thêm thẻ — hai chỗ thêm |

Thẻ quá ~300 dòng → tách theo việc: `TheNguyenLieu.jsx` (khung + đầu thẻ + lịch sử), `KhoiNhapLo.jsx` (+ Nhập và Nhập lần đầu — MỘT khối dùng ở cả hai chế độ),
`AnhNguyenLieu.jsx` (ô ảnh + ảnh nhỏ ở danh sách).

## 2. Phần B — đơn vị · nhà cung cấp · nhóm "thêm một lần thành lựa chọn sẵn"
- **B1** `ChonDonVi.jsx` từ `<select>` thành chip (đơn vị cùng loại + quy cách của nguyên liệu — `don_vi_chon` sẵn có) + "+ Thêm" (chỉ hiện khi truyền `themDuoc`). Gõ
  tên (≤ 12 ký tự) → là g / kg / ml / lít thì chọn luôn; khác → hỏi MỘT lần "1 <tên> = [số] <đơn vị hiện>" → POST /kho/quy-cach (đường sẵn có) → chọn luôn.
  Dùng ở thẻ (+ Nhập), Nhận hàng, Phát sinh, Chỉnh tồn (đều đã dùng ChonDonVi). Lần 2 cùng tên ở cùng nguyên liệu → 409 TEN_TRUNG như hôm nay, màn chọn
  chip đang có — không tạo trùng.
- **B2** Bỏ ràng buộc "tên phải trong 9 tên": `tinh.tenQuyCachHopLe(nl, ten, daCo)` — 1–12 ký tự sau `chuanDonVi`, không phải đơn vị cơ bản (g · kg · ml
  · lít · l), không trùng đơn vị của nguyên liệu, chưa có ở nguyên liệu đó. **Danh sách gợi ý chung = 9 tên cũ ∪ mọi tên đã có trong `kho_quy_cach`**
  (`quyCach.goiYTen(csdl)`, một câu DISTINCT) — **không cần bảng / khoá Cài đặt mới**: tên đã thêm ở bất kỳ nguyên liệu nào tự vào gợi ý vì nó nằm sẵn trong
  bảng quy cách. Mỗi nguyên liệu vẫn tự khai "1 gói = ?" của nó. (Phương án B — bảng tên riêng: thêm bảng, thêm sao lưu, hai nguồn tên — không cần.)
- **B3** Nhà cung cấp: ô chọn chip + "+ Thêm" (tên, SĐT tuỳ chọn) → POST /kho/nha-cung-cap; máy chủ so tên **không dấu, không hoa, gộp khoảng trắng**
  (`tinh.tenKhongDau`) trong cùng giao dịch → trùng thì trả `{ id: <cái có sẵn>, da_co: true }`, không thêm dòng. Khối "Nhóm & nhà cung cấp" cũ giữ.
- **B4** Nhóm nguyên liệu: cùng khuôn B3, cùng vòng lặp `duong.js:90` (một chỗ sửa cho cả hai).

## 3. Phần C — màn món (trên màn KHO-MON-1)
- **C1** `KhoiCongThuc.jsx`: gõ tên không thấy → dòng "+ Tạo nguyên liệu mới '<tên>'" → hộp nhỏ chip g · ml · cái → POST /kho/nguyen-lieu (đường A1, không
  nhập) → tải lại danh sách nguyên liệu (CHỈ danh sách nguyên liệu — trạng thái đang sửa `f` của món không bị đặt lại) → thêm dòng công thức vào phần đang sửa.
  Chỉ chủ quán thấy dòng tạo (khối công thức vốn chỉ chủ quán sửa). Dòng công thức được LƯU cùng món qua PUT/POST /kho/mon — chỗ này máy chủ đã chặn
  quản lý (403 CHI_CHU_QUAN). Xem câu hỏi 3 về "quản lý → 403".
- **C2** GET /kho/mon/:id/trang-thai (QUAN_LY) → `{ ban_duoc, ly_do: [{ ma, chu }] }`. `ban_duoc` lấy THẲNG từ dòng của món trong `menuQuay()` (products.js — hàm
  quầy đang dùng, đọc chứ không sửa products.js): có trong menu quầy && `sellable` && `stock_quantity !== 0`. Lý do: không có trong menu (đang tắt bán /
  nhóm không hiện ở quầy) · chưa có giá · chưa chọn cách làm / công thức chưa có nguyên liệu (lý do tách theo đúng `banHang.chuaSan`) · hết thành phẩm /
  thiếu nguyên liệu. Màn hiện dòng xanh "Đang bán ở quầy" / đỏ "Chưa bán được: …"; bấm lý do → cuộn tới ô (giá / cách làm / công thức / Đang bán).
  Dòng theo dữ liệu ĐÃ LƯU (đúng cái quầy đang thấy); có thay đổi chưa lưu thì thêm chữ mờ "bấm Lưu để kiểm lại"; Lưu xong tự tải lại.
  (Phương án B — tính trên bản đang sửa: phải chép vế "giá > 0" của products.js sang chỗ thứ hai — F3 cấm "vị từ riêng".)
- **C3** `oCua` món mới `kieu: 'pha_tai_cho'`; chuyển món chưa định lượng vào nhóm Topping → `pha_tai_cho`. Gập dưới "Thêm chi tiết ▸": bán theo · khối làm
  sẵn (hạn, mẻ) · cho bán khi thiếu · bán riêng · món được thêm · ghi chú nhanh. Hai chip cách làm GIỮ ở ngoài (một hàng; gập một chip thì người dùng không
  thấy món đang làm sẵn). Món đang có giá trị ở khối gập (làm sẵn, đã có ghi chú nhanh …) → mở sẵn. Chỉ gập, không đổi thân gửi đi.
- **C4** Ô ảnh hiện cả khi "+ Thêm món": chọn ảnh → thu nhỏ ngay, giữ Blob trong màn. Lưu = POST /kho/mon (một lần) → PUT /products/:id/anh (đường ảnh sẵn có).
  Ảnh lỗi → món vẫn tạo, màn mở món vừa tạo, báo "chưa lưu được ảnh — chọn lại"; KHÔNG gửi lại POST. Trình tự này là MỘT hàm thuần `luuMonKemAnh(api, than,
  khoi)` ở `chung.js` để bài thử gọi thật bằng api giả (khuôn oCua — thu_KHOMON1 C2o).

## 4. Phần D — danh sách
- **D1** GET /kho/ton kèm `lo_tom` cho mỗi nguyên liệu (hàm `theNguyenLieu.tomLo` — MỘT câu trên lô còn > 0): số lô còn · lô cũ nhất nhập ngày · hạn gần
  nhất + cờ `trangThaiHan` (sẵn có: sap_het / qua_han) · ngày nhập gần nhất · có ảnh. Thẻ Tồn kho thêm dòng nhỏ "N lô · cũ nhất nhập dd.mm · hạn dd.mm"
  (+ sắp hết hạn / quá hạn), nút "+ Nhập" (mở thẻ với khối nhập mở sẵn) / "− Xuất" (mở thẻ ở màn xuất). Phiếu nhận / phát sinh mọi vai trò đã tạo được
  (`duong.js:246`) → nhân viên thấy cả hai; "Chỉnh tồn tay" vẫn theo `duoc_chinh_tay`. Ảnh nhỏ cạnh tên khi có.
- **D2** `chung.js`: `SAP_XEP_NL` một chỗ — Theo tên · Tồn ít trước · Hạn gần trước · Nhập gần nhất · Theo nhóm; dùng ở Tồn kho (nguyên liệu) và Thiết lập ›
  Nguyên liệu (màn này tải thêm /kho/ton để có tồn + lô). Lựa chọn nhớ theo máy: `nhoSapXep(khoa)` bọc try/catch localStorage.

## 5. Phần E — ảnh nguyên liệu
- Bảng `kho_anh_nguyen_lieu` (nguyen_lieu_id PRIMARY KEY, kieu, du_lieu base64, co, phien_ban, nguoi, sua_luc) — khuôn kho_anh_phieu, một ảnh / nguyên liệu
  (ghi = INSERT … ON CONFLICT DO UPDATE, thay ảnh không sinh dòng thứ hai).
- Đường (file mới `server/kho/duongThe.js`, mount như duongQuyCach): PUT /kho/nguyen-lieu/:id/anh (QUAN_LY; nguyên liệu phải có — kiểm TRƯỚC khi đọc byte;
  bộ đọc thân thô giới hạn `GIOI_HAN_ANH_NGUYEN_LIEU` → 413; `loaiAnh` byte đầu → 400) · DELETE (QUAN_LY) · GET (NHAN_VIEN — nhân viên xem để nhận diện).
- Màn thu nhỏ bằng `thuNhoAnh` sẵn có, hằng số riêng `ANH_NGUYEN_LIEU` ở `anh.js`. **Cỡ: xem câu hỏi 2** (đề xuất cạnh 320 px, trần 24 KB → nằm TRỌN trong
  file sao lưu Excel; nếu bạn chọn 600 px / 120 KB như phiếu thì bảng phải vào danh sách "không xuất Excel" như ảnh món — tức KHÔNG có trong sao lưu).
- `backup.js`: thêm `kho_anh_nguyen_lieu` vào BACKUP_TABLES (sau kho_nguyen_lieu); bước 043 thêm cột ⇒ sao lưu nguyên bảng tự kèm cột mới.

## 6. Bước nâng cấp `server/nang_cap/043_the_nguyen_lieu.js` (chỉ THÊM, chạy lại không đổi gì)
- `themCot('kho_lo', 'so_lo INTEGER')`, `themCot('kho_phieu_dong', 'so_go REAL')`, `themCot('kho_phieu_dong', 'don_vi_go TEXT')` (themCot tự sao lưu bảng).
- `CREATE TABLE IF NOT EXISTS kho_anh_nguyen_lieu …`.
- Điền số lô cũ (chỉ dòng `so_lo IS NULL`, nguyên liệu): mỗi lô quy về **lô gốc** theo chuỗi `thay_cho_id` của phiếu (sửa phiếu cũ giữ vị trí lô gốc), xếp theo
  id lô gốc, đánh 1, 2, 3… theo từng nguyên liệu; lô của phiếu đã huỷ mà có phiếu thay → cùng số với lô thay. Dữ liệu thật ít (quán mở 07.11).

## 7. Ngân sách — VƯỢT phiếu, nói trước
Ước: máy chủ ~380 dòng (theNguyenLieu +150, duongThe 60, nhapHang +25, quyCach +20, tinh +25, kiemKe +5, banHang trạng thái +35, duong.js +20, 043 ~40,
duLieu +5, backup 1); màn ~420 dòng mới / đổi (TheNguyenLieu + KhoiNhapLo + AnhNguyenLieu ~300, ChonDonVi +40, chọn NCC / nhóm ~35, TonKho +35, SanPham +70,
KhoiCongThuc +30, chung +35, index +10), trừ ~70 dòng form cũ. **Tổng ~730 dòng code (phiếu ~650, vượt ~12%)** + bài thử ~550 dòng (phiếu ~450) vì phải
sửa thêm các bài cũ dò chuỗi màn (mục 8.3). Lý do: phiếu có 20 mục nghiệm thu, nhiều mục cần đường ghi mới (ảnh, trạng thái món, số lô); đã chọn mọi chỗ
dùng lại hàm sẵn có. Nếu bạn muốn giữ ngân sách: bỏ ảnh ở danh sách Tồn kho (D1 — chỉ ảnh trong thẻ) bớt ~30 dòng.

## 8. Bài thử `cong_cu/thu_KHOTHE1.js` (khuôn thu_HAOHUT1: database.js thật + libsql kho tạm, route thật, JWT theo vai trò, giờ giả; số mong đợi TÍNH TAY)
### 8.1 Ca ↔ nghiệm thu
| Nghiệm thu | Ca |
|---|---|
| A1 | T1 tạo "Đào giao" chip g + đang có 500 g giá 120.000 đ/kg hạn 7 ngày → 1 nguyên liệu (kg / g / 0,001), 1 phiếu PN, lô so_lo 1, tồn 0,5 kg, Diễn biến "nhận hàng"; T2 không số → 0 phiếu; T3 lỗi giữa chừng (dòng nhập sai: giá âm) → 400 và KHÔNG có nguyên liệu (một giao dịch); T4 chip ml → lít / ml / 0,001; chip cái → cái / cái / 1; chip "gói" → gói / gói / 1 |
| A2 | T5 cột cũ còn (PRAGMA); PUT thẻ chỉ gửi tên → gia_nhap, ton_toi_thieu, han_ngay, ghi_chu GIỮ nguyên (bắt lỗ ghi đè); giá vốn bán / pha chế đọc đúng số (ca theo câu hỏi 1) |
| A3 | T6 sửa tên / nhóm / nhà cung cấp tại chỗ; đổi đơn vị khi đã có lô → 409 DON_VI_DA_DUNG, khi chưa có gì → được; nhân viên PUT → 403; T7 lo_truoc = đơn vị gói, 60.000 đ/gói, 7 ngày, nhà cung cấp lô trước |
| A4 | T8 nhập 2 gói × 60.000 đ/gói (gói = 500 g) → lô 1 kg, gia_von 120.000; màn gửi kèm don_gia 1 (sai) → máy chủ vẫn 120.000; T8b 50.000 đ / gói 300 g → 166.667 đ/kg (tính tay, làm tròn); không don_vi_gia → don_gia như cũ (K5) |
| A5 | T9 số lô 1, 2, 3; sửa phiếu nhận lô 2 → lô thay vẫn số 2, lô 3 vẫn 3, lịch sử không hiện lô của phiếu huỷ; T9b kiểm kê thừa tạo lô → số 4; T9c hai người nhận cùng lúc (Promise.all) → số 4 và 5, không trùng; T9d "2 gói" hiện ở lịch sử; lô hết → `dung_het` đúng ngày; phiếu nhận đọc có so_lo |
| A6 | T10 quản lý đổi nhóm → 1 dòng Diễn biến chu_y = 1 có "→" và % cũ → % mới; chủ quán đổi → có dòng chu_y = 0; không đổi nhóm → 0 dòng |
| B1 | T11 + Thêm "hộp" lần 1 → tạo quy cách; lần 2 → 409 không thêm dòng; "ly" (ngoài 9 tên cũ) → được; tên 13 ký tự / rỗng → 400; "kg" → 400 |
| B2 | T12 "hộp" thêm ở nguyên liệu X → có trong gợi ý chung; nguyên liệu Y chọn "hộp" vẫn phải khai số riêng (Y không có quy cách → đổi số 400) |
| B3 / B4 | T13 thêm NCC "Cô Lan" rồi "co  LAN" → cùng id, 1 dòng; nhóm "Rau củ" / "rau cu" → 1 dòng |
| C1 | T14 chủ quán: tạo nguyên liệu + lưu món kèm dòng công thức đó → có cả hai; quản lý lưu món có công thức → 403 (theo câu hỏi 3); dò KhoiCongThuc có dòng tạo chỉ khi chuQuan |
| C2 | T15 món có giá + 1 dòng công thức → ban_duoc true = `sellable` của GET /products; xoá dòng công thức → false, lý do "công thức chưa có nguyên liệu", GET /products sellable false; chưa giá → lý do giá; tắt bán → lý do tắt |
| C3 | T16 `oCua(null)` chạy thật → kieu pha_tai_cho; dò "Thêm chi tiết" |
| C4 | T17 `luuMonKemAnh` chạy thật với api giả: ảnh tốt → POST 1 lần + PUT ảnh; PUT ảnh hỏng → POST đúng 1 lần, trả id + lỗi ảnh; T17b máy chủ: ảnh hỏng → món có, không ảnh, 1 món |
| D1 | T18 /ton có lo_tom: 2 lô → so_lo 2, cũ nhất đúng ngày, hạn gần nhất, cờ sap_het / qua_han |
| D2 | T19 `SAP_XEP_NL` chạy thật: hạn gần trước (không lô xuống cuối), nhập gần nhất, theo nhóm; localStorage hỏng không vỡ |
| E1 | T20 ảnh PNG thật → 200, GET trả lại đúng byte; tệp chữ đổi đuôi .jpg → 400; quá cỡ → 413; nhân viên PUT → 403 (không đọc byte), nhân viên GET → 200; thay ảnh → vẫn 1 dòng; DELETE → 404 khi GET; bảng có trong BACKUP_TABLES |
| F2 | mục 8.2 |

### 8.2 Luồng phải KHÔNG bị chặn (K5) — mỗi luồng một ca
Nhận hàng nhiều dòng (thân cũ, đ/kg, không don_vi_gia) · nhận theo đơn DH · duyệt phiếu nhận CŨ còn chờ (ghiKhoNhan → có số lô) · Phát sinh · Chỉnh tồn tay ·
kiểm kê mù tối / bàn giao sáng · giá vốn pha chế · cảnh báo dưới ngưỡng (ngưỡng PUT /kho/nguong không bị PUT thẻ xoá) · POST /nguyen-lieu thân cũ (máy chưa
tải lại) · PUT thân cũ đủ trường · xoá nguyên liệu chưa dùng (dọn cả ảnh). Bộ cũ xanh: thu_KHO1, KHO2a, KHO2b, KHO3a, KHOGON1, KHOGON2, KHODONVI1, KHOMON1,
HAOHUT1, ANHMON1, SAOLUU2, HOPDONG_KH (quầy / App không đổi).

### 8.3 Bài cũ chắc chắn phải đổi (hành vi đổi theo phiếu — LUAT §6.8, bài sửa thường, có ca đỏ trên gốc)
`thu_KHODONVI1` T5b ("ly" ngoài 9 tên → 400 nay được phép) · T6 (TEN_QUY_CACH vẫn 9 tên mặc định — giữ) · dò màn NguyenLieu.jsx / TheNguyenLieu.jsx;
`thu_KHOGON2` D-series dò TheNguyenLieu (nút "＋ Nhận hàng" thành "+ Nhập" trong thẻ); `thu_KHOMON1` D3c (NguyenLieu.jsx ≥ 2 ThanhLui — form bỏ),
C2k (đúng 7 ô khoá); `thu_BAO1a` số lần dùng baoLoiTu / `dang` của NguyenLieu.jsx; `thu_HAOHUT1` H21d (NguyenLieu.jsx không có ô hao hụt — giữ).
Bài nào vẫn XANH trên gốc khi chạy bản gốc trên code mới (LUAT §6.9) → mình gom MỘT câu xin `## Bài thử cũ sửa` ở bước 4, không tự sửa phiếu.

### 8.4 Đột biến `viec/KHO-THE-1/dot_bien.py` (đối chứng + chạy từng tên)
F3: `VS-TIN-GIA-MAN` (dùng d.don_gia khi có don_vi_gia) · `VS-GIA-KHONG-QUY-KG` (don_gia = gia thô) · `VS-HAI-GIAO-DICH` (tạo nguyên liệu ngoài trongGiaoDich,
phiếu trong giao dịch riêng) · `VS-SO-LO-TOAN-KHO` (MAX so_lo toàn bảng) · `VS-QUY-CACH-TRUNG` (bỏ kiểm tên đã có) · `VS-TRANG-THAI-RIENG` (ban_duoc = price > 0
tự tính) · `BV-QUYEN-CONG-THUC` (bỏ CHI_CHU_QUAN của phần công thức). Thêm mỗi chỗ vá: `VS-SO-LO-KHONG-KE-THUA`, `BV-SO-LO-KIEM-KE`, `VS-PUT-GHI-DE`,
`BV-DIEN-BIEN-NHOM`, `VS-CHU-Y-SAI` (chuY luôn 0), `VS-NCC-CO-DAU` (so tên giữ dấu), `BV-ANH-BYTE` (bỏ loaiAnh), `VS-ANH-DOC-TRUOC-QUYEN`, `BV-ANH-NV`
(GET bỏ NHAN_VIEN → quản lý), `VS-HAN-THEO-MAY` (hạn theo đồng hồ màn), `BV-LO-TOM`, `VS-SAP-XEP-HAN`, `VS-ANH-GUI-LAI-MON` (luuMonKemAnh POST lần 2).

## 9. Câu hỏi cho chủ quán (mỗi câu có đề xuất — chỉ cần xác nhận)
1. **Giá nhập / hạn dùng của nguyên liệu khi bỏ ô khỏi màn (A2).** Sáu chỗ còn đọc giá nhập của nguyên liệu: giá vốn khi bán, giá vốn pha chế, kiểm kê thừa,
   phát sinh (khi lô không có giá), đơn giá ước tính đặt hàng, tiền hao hụt. Hôm nay bạn sửa tay nó ở màn Nguyên liệu (quyết định 31.10: "nhận hàng KHÔNG
   tự đổi giá nhập"). Bỏ ô thì nó đứng yên mãi (nguyên liệu mới thì trống).
   **Đề xuất:** mỗi lần nhận hàng CÓ giá (thẻ hay tab Nhận hàng), máy chủ ghi giá nhập của nguyên liệu = giá lô vừa nhận (đ/kg); hạn dùng (ngày) của nguyên
   liệu = số ngày hạn vừa gõ (nếu gõ). Công thức giá vốn KHÔNG đổi (vẫn đọc giá nhập) — chỉ số được cập nhật theo lần mua mới nhất. Việc này ĐỔI quyết định
   31.10. Không đồng ý thì phương án B: chỉ ghi lúc tạo nguyên liệu kèm "đang có sẵn"; sau đó giá nhập đứng yên (giá vốn bán / pha chế dần lệch giá thật).
2. **Cỡ ảnh nguyên liệu (E1).** Ô Excel của file sao lưu chứa tối đa 32.767 ký tự → ảnh > 24 KB không vào được sao lưu (vì thế ảnh món, ảnh hoá đơn đang nằm
   ngoài sao lưu). **Đề xuất:** ảnh nguyên liệu cạnh 320 px, trần 24 KB (đủ nhận diện ở cỡ 72 px trong thẻ) → nằm TRỌN trong sao lưu như phiếu đòi. B: 600 px /
   120 KB như phiếu gợi ý → bảng vào danh sách "không xuất Excel" (không có trong sao lưu).
3. **"Quản lý tạo nguyên liệu từ công thức → 403" (C1, F1).** Quản lý vẫn được thêm nguyên liệu ở thẻ (A1, như hôm nay). Chặn riêng "từ công thức" ở máy chủ thì
   quản lý chỉ cần gọi đường A1 là lách. **Đề xuất:** quản lý không thấy dòng tạo trong công thức; phép 403 đặt ở chỗ thật sự cần — LƯU công thức (máy chủ đã
   chặn quản lý: 403 CHI_CHU_QUAN). Ca F1 thành "quản lý lưu món kèm dòng công thức → 403, nguyên liệu không bị gắn vào món".
4. **Ai được "+ Thêm" đơn vị và nhà cung cấp khi nhập (B1, B3).** Nhân viên được nhận hàng, nhưng thêm quy cách ("1 gói = 500 g") quyết định cách đổi số kho.
   **Đề xuất:** "+ Thêm" đơn vị / nhà cung cấp / nhóm CHỈ chủ quán và quản lý (đúng quyền máy chủ hôm nay); nhân viên chọn trong chip có sẵn.
5. **Dòng trạng thái món (C2) theo dữ liệu ĐÃ LƯU.** Để dùng đúng một vị từ với quầy, dòng xanh / đỏ phản ánh cái quầy đang thấy; bạn sửa giá / công thức rồi
   bấm Lưu thì dòng đổi ngay sau Lưu (trước Lưu có chữ mờ "bấm Lưu để kiểm lại"). **Đề xuất:** đồng ý như vậy.

## 10. Đường song song đã rà (K4)
- Mọi chỗ tạo lô nguyên liệu: nhapHang.js:77 (nhận + duyệt phiếu cũ) · kiemKe.js:113 (kiểm kê thừa) — cả hai nhận số lô; duLieu.js:228 là thành phẩm (không số).
- Mọi chỗ ghi kho_nguyen_lieu: POST / PUT / DELETE /nguyen-lieu (duong.js), PUT /nguong (chỉ 2 cột — giữ), PUT /kho/hao-hut (cột riêng — giữ), nâng cấp.
  DELETE nguyên liệu → dọn ảnh cùng giao dịch (như donMoCoi quy cách).
- Mọi chỗ đọc giá nhập / hạn của nguyên liệu: mục 0 (6 + 2 chỗ) — đều đọc cột, không đổi công thức.
- Mọi màn dùng ChonDonVi: TheNguyenLieu, NhanHang, PhatSinh, ChinhTonTay, KiemKe (KiemKe không có "+ Thêm" — đếm mù, không khai quy cách giữa ca).
- Vòng lặp nhóm / nhà cung cấp `duong.js:90`: một chỗ sửa so tên cho cả hai đường POST; PUT đổi tên trùng → 409 như cũ.
- Phiếu nhận sửa (duong.js:305-329) → ghiKhoNhan → kế thừa số lô; chép ảnh hoá đơn giữ nguyên.

## 11. Ngoài phạm vi / Phát hiện
- Không sửa `server/routes/products.js` (chỉ gọi `menuQuay`), không sửa BanHang/**, kh/**, orders.js.
- Phiếu ghi `client/src/utils/anh*.js` — hàm thu nhỏ thật nằm ở `client/src/pages/Kho/anh.js` (trong Phạm vi `pages/Kho/**`), dùng file đó.

## 12. Sửa sau soát kế hoạch (agent độc lập, 01.12) — ĐÈ lên mục tương ứng ở trên
1. **Số lô TÍNH lúc đọc, KHÔNG lưu cột** (thay mục 1 "Lịch sử lô", mục 6 phần so_lo, T9c, BV-SO-LO-KIEM-KE). Lý do soát bắt: khôi phục sao lưu cũ
   (`khoiPhuc.js:47-53` lấy giao cột) để `so_lo` NULL → MAX+1 đếm lại từ 1, trùng số. Cách mới: mỗi lô nguyên liệu quy về **lô gốc** (đi ngược `thay_cho_id`
   của phiếu tới phiếu gốc, cùng nguyên liệu, cùng thứ tự dòng); lô gốc xếp theo id → số 1, 2, 3 (tính cả lô gốc của phiếu đã huỷ — huỷ một lô không làm số
   các lô sau nhảy); lô của phiếu sửa mang số lô gốc. MỘT hàm `soLoCua(csdl, nlId)` dùng cho thẻ, Tồn kho và phiếu in. Không cột, không điền ngược, không
   đua, không đụng kiemKe.js. 043 chỉ còn: bảng ảnh + `kho_phieu_dong.so_go`, `don_vi_go`. Đột biến `VS-SO-LO-TOAN-KHO` (xếp hạng toàn kho), `VS-SO-LO-KHONG-KE-THUA`
   (bỏ đi ngược thay_cho_id), `VS-SO-LO-BO-HUY` (bỏ lô gốc đã huỷ khỏi xếp hạng → số nhảy). Ca thêm: huỷ hẳn phiếu lô 2 → lô 3 vẫn số 3.
2. **Đường ghi tách khỏi theNguyenLieu.js** (file đó ghi "chỉ ĐỌC"): tạo / sửa thẻ / A6 ở file mới `server/kho/ghiNguyenLieu.js`; đường mới qua `loiGhi` /
   `loiGhiKho` (bánh cóc kiem_tra_truoc_khi_giao.js:570). `duLieu.js` đã 510 dòng → KHÔNG thêm vào đó; so_lo cho phiếu in gắn ở đường đọc phiếu qua hàm mới.
3. **Giá không lộ cho nhân viên:** mọi khoá giá mới dùng tên có trong `tinh.KHOA_GIA` (`don_gia`, `gia_von`) để `boGia` tự gỡ — `lo_truoc.don_gia`,
   `lich_su_lo[].gia_von`. Ca: nhân viên GET …/the và /ton không có khoá giá nào (dò đệ quy).
4. **D1 dùng lại khuôn thành phẩm:** /ton gắn `lo` (còn > 0, có `han` từ `trangThaiHan`) cho nguyên liệu CÙNG dạng thành phẩm (`duLieu.js:489-498`) → `SAP_XEP.han`
   của TonKho.jsx chạy luôn cho nguyên liệu. Gắn ở đường /ton (không sửa duLieu.js — mục 2). Bỏ `tomLo`; tóm tắt "N lô · cũ nhất · hạn" màn tự đếm từ `lo`.
5. **B2 sửa ĐÚNG vị từ có sẵn** `tinh.tenQuyCachThemDuoc` (một vị từ cho màn và máy chủ — tinh.js:257), không viết hàm thứ hai; kèm mọi chỗ đọc: `choManNguyenLieu`
   (quyCach.js:79-83), câu lỗi quyCach.js:105, NguyenLieu.jsx khối QuyCach. Tên được nhận khi là chuỗi 1–12 ký tự hợp lệ; gợi ý = 9 tên ∪ tên đã có.
6. **Ảnh:** trần đề xuất **23 KB** (24 KB = 32.768 ký tự base64, lố 1 ký tự). Nếu chủ quán chọn B (120 KB) → `thu_SAOLUU2.js` D2e phải đổi danh sách (thêm vào 8.3).
7. **C2 dòng trạng thái chỉ một vị từ:** đỏ / xanh = (có trong `menuQuay()`) && `sellable`. "Đang hết hàng" (stock_quantity = 0) hiện là dòng **vàng riêng** đọc
   nguyên trường máy chủ trả, KHÔNG gộp vào đỏ (gộp = chép phép của BanHang/tinh.js:121 sang máy chủ). Câu hỏi 5 thêm ý này.
8. **C1 trùng tên nguyên liệu đã ngừng dùng:** 409 TEN_TRUNG → màn báo "Đã có '<tên>' (đang ngừng dùng) — bật lại ở Thiết lập" và không thêm dòng.
   Tạo nguyên liệu bấm hai lần: `ten_chuan` UNIQUE → lần hai 409, không trùng; A1 kèm nhập dùng `ma_gui` của phiếu nhận (timMaGui sẵn có) — lần hai trả nguyên
   liệu + phiếu đã có, không tạo lô thứ hai (ca T3b).
9. **moThe giữ chữ ký cũ** `moThe(id, ten)` (ViecHomNay.jsx:65, TonKho, NguyenLieu); tham số thứ ba tuỳ chọn `khoi` ('nhap' | 'xuat').
10. **Ca bổ sung (soát bắt thiếu):** C3 món chưa định lượng chuyển vào nhóm Topping → pha_tai_cho (hàm thuần) · C2 "chưa chọn cách làm" và "làm sẵn hết thành phẩm"
    (dòng vàng) + dò ánh xạ lý do → id ô để cuộn · C1 dò: tạo nguyên liệu chỉ gọi tải lại danh sách nguyên liệu, không đặt lại `f` · A1 tạo kèm nhóm + nhà cung
    cấp, chip "đơn vị đã thêm" (gợi ý chung) · A5 XemPhieu.jsx in "Lô số" · D1 dò nút + Nhập / − Xuất và `duoc_chinh_tay` · B1 dò "+ Thêm" ở NhanHang /
    PhatSinh / ChinhTonTay chỉ khi chủ / quản lý · E1 khôi phục sao lưu đưa bảng ảnh về (khuôn thu_SAOLUU2) · **F4**: chụp Chrome (Playwright có sẵn trên máy)
    thẻ Đào giao (mới + đang có), Tồn kho, màn món ở 390 / 820 / 1.280 px, scrollWidth = bề rộng; 3 thao tác thử tay ghi trong báo cáo.
11. **Câu hỏi 1 chạm Cấm** ("KHÔNG đổi cách tính giá vốn / hạn lô"): phương án A không đổi công thức nhưng đổi SỐ đầu vào của giá vốn và hạn lô mặc định — vì
    vậy là câu cho chủ quán quyết, máy không tự chọn. Nếu bạn không muốn đụng: chọn **B** (chỉ ghi lúc tạo), mình ghi rõ hệ quả ở báo cáo.
12. Giữ 409 `DON_VI_DA_DUNG` (đổi đơn vị sau khi đã có lô làm sai mọi số cũ — chặn ở máy chủ là KHOÁ, không phải lời dặn); màn ẩn ô đơn vị khi đã có dữ liệu.
