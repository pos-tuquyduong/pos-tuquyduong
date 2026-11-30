# KHO-DON-VI-1 — Kế hoạch (CHỜ DUYỆT)

## Tóm tắt lời thường
Máy chủ giữ MỘT bảng đổi đơn vị (g ↔ kg, ml ↔ lít) và quy cách đóng gói từng nguyên liệu (1 gói = 500 g…). Màn hình chỉ gửi "3 gói"; máy chủ tự
đổi ra 1,5 kg rồi ghi như hôm nay. Màn cũ (chưa tải lại) gửi số đã đổi như trước — vẫn chạy. Giá nhập ở Nhận hàng giữ nguyên: luôn đ / kg (đ / lít).

## Code đã đọc (lượt này, HEAD 4758701)
- `client/src/pages/Kho/chung.js:15` `veLuu = Number(x) * (heSo || 1)` — màn tự đổi rồi gửi số đơn vị LƯU.
- `ChinhTonTay.jsx:30` gửi `thuc: veLuu(soThat, t.he_so_doi)`; `NhanHang.jsx:62` gửi `luong: veLuu(...)`, `don_gia: Number(d.gia)` THÔ (đ / đơn vị lưu,
  placeholder `đ/${d.don_vi_luu}` :73) → A5 đã đúng hôm nay, chỉ cần GIỮ; `PhatSinh.jsx:38` `luong: veLuu(chon[k], m.he_so_doi)`; `KiemKe.jsx:39` `thuc: veLuu(...)`.
- Máy chủ đọc dòng: `nhapHang.js:47` (PN `luong`), `phatSinh.js:103` (PS `luong`, dòng có thể là lô / nguyên liệu / thành phẩm), `kiemKe.js:168` (KK `thuc`),
  `kiemKe.js:222` (chỉnh tay `thuc`). Đường: `duong.js:285` (phieu-nhan, phieu-phat-sinh, NHAN_VIEN), `:463` kiem-ke, `:469` chinh-tay (QUAN_LY).
- **Đường song song (K4):** `duong.js:339` `/phieu/:id/sua` (chủ quán) gọi CÙNG `TAO[loai]` với `req.body` → đổi trong hàm tạo thì sửa phiếu cũng được.
- Dữ liệu nguyên liệu tới màn: `duLieu.docTon` (:473) → Tồn kho, `goiYNhap` (nhapHang.js:80), `phatSinh.goiY` (:21), `theNguyenLieu.js:14`;
  kiểm kê: `kiemKe.js:32` (truy vấn riêng). Đơn vị lưu mặc định `kg`, hiện `g` hệ số 0.001 (`nhapSx.js:23`, `NguyenLieu.jsx:20`).
- Bước nâng cấp: `nang_cap/chay.js:33` tự quét file theo mẫu tên, cao nhất 038 → dùng **040** (phiếu).
- Sao lưu: `routes/backup.js:135–145` BACKUP_TABLES; `thu_SAOLUU2.js` chốt mọi bảng do nâng cấp tạo phải có trong danh sách (hoặc trong BANG_KHONG_XUAT_EXCEL).

## Phần 1 — hàm đổi (A1, A3)
- **A (chọn):** `server/kho/tinh.js` thêm (~35 dòng):
  - `DON_VI_CO_BAN = { g: ['khoi', 0.001], kg: ['khoi', 1], ml: ['the_tich', 0.001], l: ['the_tich', 1], 'lít': ['the_tich', 1] }` (khoá so chữ thường,
    gọn khoảng trắng) — bảng MỘT chỗ.
  - `TEN_QUY_CACH = ['gói', 'chai', 'túi', 'hộp', 'lon', 'thùng', 'quả', 'bó', 'cái']` (A3).
  - `heSoVeLuu(nl, donVi, quyCach)` → số đơn vị lưu của 1 `donVi`, hoặc `null` (không đổi được). Thứ tự: `= don_vi_luu` → 1; `= don_vi_hien` → `he_so_doi`
    (y như `veLuu` hôm nay — kể cả đơn vị lạ như "phần", "quả" mà nguyên liệu đang dùng); cả hai trong bảng cơ bản và CÙNG loại → tỉ số; tên quy cách
    đang bật của ĐÚNG nguyên liệu → `so_luu`; còn lại → null.
  - `doiVeLuu(nl, so, donVi, quyCach)` = `so × heSoVeLuu` (cùng phép nhân như `veLuu` → cùng số thực: 1.5 kg→1.5, 333 g→0.333, 3 gói × 0.5→1.5); null → ném
    lỗi `DON_VI_KHONG_DOI_DUOC`. `doiRaDonVi(nl, soLuu, donVi, quyCach)` chiều ngược (hiện "1.000 g = 1 kg").
  - `donViChon(nl, quyCach)` → `[{ don_vi, so_luu }]` mọi đơn vị chọn được của nguyên liệu (hiện, lưu, anh em cùng loại, quy cách bật). Máy chủ gửi danh
    sách này cho màn → màn KHÔNG chép bảng hệ số (quy tắc một chỗ).
- **B:** để bảng ở cả màn lẫn máy chủ — 2 nơi, lệch nhau là lỗi. Loại.

## Phần 2 — bảng + đường quy cách (A2, B3)
- `server/nang_cap/040_quy_cach.js` (~20 dòng): `kho_quy_cach (id, nguyen_lieu_id INTEGER NOT NULL, don_vi TEXT NOT NULL, so_luu REAL NOT NULL CHECK (so_luu > 0),
  dang_dung INTEGER NOT NULL DEFAULT 1, nguoi TEXT, tao_luc TEXT NOT NULL, sua_luc TEXT, UNIQUE (nguyen_lieu_id, don_vi))`. Chỉ THÊM (CREATE IF NOT EXISTS).
  `so_luu` = số đơn vị LƯU của 1 quy cách (gói 500 g → 0.5 kg).
- `server/kho/quyCach.js` mới (~70 dòng; `duLieu.js` đã 499 dòng nên không nhét vào đó):
  - `docQuyCach(csdl, ids, chiBat)`; `ganDonVi(csdl, dsNguyenLieu)` gắn `don_vi_chon` vào từng nguyên liệu (gọi từ `docTon` — 1–2 dòng ở duLieu.js — và
    `kiemKe.docDanhSach`); `luongTheoDonVi(tx, nguyenLieuId, dong, cotCu)` (xem Phần 3).
  - `them(tx, …)`, `sua(tx, id, …)`: tên phải thuộc `TEN_QUY_CACH` (400 `DON_VI_SAI`), không trùng `don_vi_luu`/`don_vi_hien` của nguyên liệu; số gõ theo
    `{ so, don_vi }` (đơn vị hiện / lưu / anh em) → máy chủ đổi bằng `doiVeLuu` → lưu `so_luu`. Trùng tên → 409 `TEN_TRUNG` (UNIQUE — hai người cùng thêm
    "gói": một được, một 409). Tắt = `dang_dung = 0` (không xoá — phiếu cũ không tham chiếu quy cách vì đã lưu số đơn vị lưu).
- `duong.js` (+~8 dòng): `POST /quy-cach`, `PUT /quy-cach/:id` — `QUAN_LY` (cùng quyền sửa nguyên liệu, `duong.js:57/63`); `GET /nguyen-lieu` kèm
  `quy_cach` (cả cái tắt, để màn Nguyên liệu bật lại). Nhân viên → 403 (checkRole sẵn có).
- `routes/backup.js`: thêm `{ name: 'kho_quy_cach', … }` ngay sau `kho_nguyen_lieu` (cha trước con). `thu_SAOLUU2` chốt tự động; chỉ sửa nó nếu có dòng
  danh sách trắng đếm bảng (LUAT §6.7 — so BẰNG).
- **B:** gộp quy cách thành cột JSON trong `kho_nguyen_lieu` — phải sửa `PUT /nguyen-lieu` (ghi đè cả dòng, `duong.js:446` cảnh báo), không UNIQUE, khó
  đối soát. Loại.

## Phần 3 — đường ghi nhận `{ so, don_vi }` (A4, A5)
- **A (chọn): đổi trong HÀM TẠO**, không ở route — nên `/phieu/:id/sua` (đường song song) tự có. Mỗi dòng: có `don_vi` (khác null / rỗng) → dùng `so` +
  `don_vi` qua `quyCach.luongTheoDonVi` (đọc nguyên liệu + quy cách BẬT trong CÙNG giao dịch), **bỏ qua `luong`/`thuc` màn gửi kèm** (không tin số đã đổi);
  không có `don_vi` → dạng cũ y hệt hôm nay (K5).
  - `nhapHang.taoPhieuNhan` (dòng `luong`); `don_gia` KHÔNG đụng (A5: luôn đ / đơn vị lưu).
  - `phatSinh.taoPhatSinh` (dòng `luong`): dòng nguyên liệu; dòng lô nguyên liệu (đọc `nguyen_lieu_id` của lô); dòng thành phẩm / món pha mà có `don_vi` → 400
    `DON_VI_KHONG_DOI_DUOC` (màn vẫn gửi dạng cũ cho chúng).
  - `kiemKe.chinhTay` (`thuc`, cho phép 0) và `kiemKe.luuKiem` (`thuc`, ô trống giữ nghĩa cũ) — cùng khuôn, rẻ (~6 dòng) → LÀM (A4 "nếu rẻ").
  - `so` không phải số hữu hạn / âm (chỉnh tay, kiểm kê) / ≤ 0 (nhận, phát sinh) → 400 với mã sẵn có của đường đó (`DONG_SAI`, `KHO_SO_AM`).
  - Đặt hàng (`taoDatHang`) KHÔNG đổi (phiếu: Đặt hàng không đổi). Bán trừ kho `banHang.js` KHÔNG đụng (Cấm).
- **B:** đổi ở route trước khi gọi hàm tạo — phải chép thêm ở `/phieu/:id/sua` (dễ sót, K4). Loại.
- Ước lượng máy chủ: tinh +35 · quyCach.js 70 · 040 20 · duong +8 · nhapHang +3 · phatSinh +6 · kiemKe +8 · duLieu +2 · backup +1 ≈ **150 dòng**.

## Phần 4 — màn (B1–B4)
- `client/src/pages/Kho/ChonDonVi.jsx` mới (~30 dòng): `<select>` cao ≥ 44 px từ `don_vi_chon` máy chủ gửi; mặc định đơn vị hiện; hàm `xemLuu(dsChon, so, donVi)`
  = `so × so_luu` CHỈ để hiện xem trước (máy chủ tính lại). Không có `don_vi_chon` (máy chủ cũ) → không hiện ô chọn, gửi dạng cũ.
- `ChinhTonTay.jsx` (+~12): GIỮ tiêu đề "Chỉnh tồn tay · …" (tên hiện có ở `ChinhTonTay.jsx:38`); thêm ô chọn cạnh ô số; dòng "→ máy sẽ ghi 1.500 g (nhiều hơn
  500 g)" / "(ít hơn …)" / "(không đổi)"; dòng "Máy ghi 1.000 g" thêm "= 1 kg" (anh em cùng loại). Gửi `{ so, don_vi }`.
- `NhanHang.jsx` (+~8): ô chọn cạnh ô số mỗi dòng; ô giá GIỮ `đ/${don_vi_luu}` + thêm nhãn chữ "đ / kg" thấy được (không chỉ placeholder); gửi `{ so, don_vi,
  don_gia }` — `don_gia` thô như hôm nay. Dòng theo đơn: số đặt hiện như cũ; so lệch đặt/nhận đổi về đơn vị hiện bằng `xemLuu`.
- `PhatSinh.jsx` (+~8): bước 3 ô chọn cho dòng nguyên liệu; bước 4 hiện "3 gói = 1.500 g".
- `KiemKe.jsx` (+~8): ô chọn mỗi dòng nguyên liệu; lệch (bàn giao) tính theo `xemLuu`.
- `NguyenLieu.jsx` (+~40): trong form Sửa (chỉ chủ / quản lý, nguyên liệu đã có id): khối "Quy cách đóng gói" — danh sách "1 gói = 500 g · Tắt/Bật · Sửa" +
  dòng thêm [chọn tên A3] = [số] [đơn vị hiện]. Không thêm nút nào khác.
- `client/dist/**` build lại.
- Ước lượng màn ≈ **115 dòng**. Tổng code ≈ 265 dòng (< ngân sách 350).
- **B:** mỗi màn tự vẽ ô chọn riêng — 4 bản chép. Loại.

## Ca thử `cong_cu/thu_KHODONVI1.js` (khuôn thu_KHOGON1.js: database.js thật + libsql kho tạm, route thật, JWT theo vai trò) — ánh xạ nghiệm thu
| Nghiệm thu | Ca |
|---|---|
| A1 | T1 tinh: 1.5 kg (NL lưu kg hiện g) → 1.5 lưu, hiện 1.500 g; 750 ml (NL lưu lít) → 0.75; 0.1 lít → 0.1; 3 gói × 500 g → 1.5; 333 g → 0.333 (=== veLuu(333,0.001)); g→ml ném DON_VI_KHONG_DOI_DUOC; doiRaDonVi(1, 'g') = 1000 |
| A1 | T2 đơn vị hiện lạ ("quả", he_so 1) vẫn đổi đúng như veLuu; đơn vị không có trong bảng và không phải hiện/lưu → lỗi |
| A2 | T3 bảng kho_quy_cach có sau nâng cấp; chạy nâng cấp lần 2 không đổi gì |
| A2/B3 | T4 quản lý thêm "gói = 500 g" Cà phê → so_luu 0.5; chủ quán sửa; tắt; nhân viên POST/PUT → 403 |
| A2 | T5 hai người cùng thêm "gói" Cà phê → một 200, một 409 TEN_TRUNG; tên ngoài A3 → 400 DON_VI_SAI |
| A3 | T6 TEN_QUY_CACH đúng 9 tên (so BẰNG) |
| A4 | T7 chinh-tay `{so:3, don_vi:'gói'}` → tồn 1.5 kg; gửi kèm `thuc: 999` sai → vẫn 1.5 (không tin số màn) |
| A4 | T8 phieu-nhan / phieu-phat-sinh / kiem-ke cùng khuôn đổi đúng; dòng lô nguyên liệu PS theo don_vi |
| A4 | T9 g → ml chặn 400; quy cách của nguyên liệu KHÁC → 400; quy cách đã tắt → 400; số âm / chữ → 400; thành phẩm có don_vi → 400 |
| A4/K5 | T10 dạng cũ (không don_vi) ở cả 4 đường → kết quả y như trước (so với số tính tay) |
| A4/K4 | T11 /phieu/:id/sua phiếu nhận với `{so, don_vi}` → phiếu mới đổi đúng |
| A5 | T12 nhận 2 gói (500 g) + don_gia 240000 → lô 1 kg, gia_von 240000, dòng phiếu don_gia 240000 |
| B1–B4 | T13 soi mã màn: ChinhTonTay giữ "Chỉnh tồn tay", có ChonDonVi + "máy sẽ ghi"; 4 màn gửi `don_vi`; NhanHang `don_gia` không nhân `so_luu`; NguyenLieu có "Quy cách đóng gói"; select có min-height 44 px |
| C2 | T14 K5: Đặt hàng (phieu-dat) không đổi; bán hàng trừ kho (banHang.truKhoDon) không đổi; kiểm kê mù tối nhân viên vẫn chỉ trả "đã chốt"; bàn giao sáng ô trống vẫn = đúng chốt |
| C1 | Ca hai người cùng bấm (tiền / kho): T5 + T15 hai phiếu nhận cùng ma_gui dạng mới → một phiếu (giữ khuôn chống trùng) |

Bài thử phải ĐỎ trên gốc (chưa có tinh.doiVeLuu, chưa có /quy-cach). Ghi `SỐ CA` vào `bang_chung_do.txt`.

## Đột biến `viec/KHO-DON-VI-1/dot_bien.py` (C3, có đối chứng)
- `VS-bo-kiem-loai` — heSoVeLuu bỏ so loại (g ↔ ml lọt) → T1/T9 bắt.
- `VS-tin-so-man` — có don_vi vẫn lấy `luong`/`thuc` màn gửi → T7 bắt.
- `VS-quy-cach-khac-nl` — truy vấn quy cách bỏ `nguyen_lieu_id = ?` → T9 bắt.
- `VS-quy-cach-tat` — bỏ `dang_dung = 1` → T9 bắt.
- `VS-gia-theo-don-vi` — don_gia nhân / chia hệ số → T12 bắt.
- `VS-nhan-chia-1000` — g = 1 (thay 0.001) / đảo tỉ số → T1 bắt.
- `BV-doi-nhan` — gỡ gọi đổi ở taoPhieuNhan → T8/T12 bắt. `BV-doi-chinh-tay` — gỡ ở chinhTay → T7 bắt.
- `BV-quyen-quy-cach` — bỏ QUAN_LY ở /quy-cach → T4 bắt. `BV-dang-cu` — bắt buộc don_vi (dạng cũ 400) → T10 bắt.

## Luồng hợp lệ phải KHÔNG bị chặn (K5)
Màn cũ chưa tải lại gửi số đơn vị lưu (T10) · Đặt hàng · bán hàng trừ kho · kiểm kê mù / bàn giao (T14) · chỉnh tay về 0 (`so: 0`) · nguyên liệu không có
quy cách (chỉ hiện / lưu) · nguyên liệu đơn vị lạ ("quả", "phần") · thành phẩm / món pha trong Phát sinh (dạng cũ) · sửa phiếu bởi chủ quán (T11) · nhập SX (không đụng).

## Rủi ro
- Tên đơn vị lưu ngoài bảng (vd "L" hoa, "lit"): khoá so chữ thường + bảng có `l`, `lít`; không khớp thì chỉ còn đơn vị hiện / lưu / quy cách (không hỏng, chỉ
  ít lựa chọn). Không thấy dữ liệu thật trên Turso — **CHƯA KIỂM** tên đơn vị đang dùng trên quầy.
- `duLieu.js` vượt 500 dòng 1–2 dòng (gọi `ganDonVi`) — ghi Phát hiện, tách theo việc sau.
- Quy cách lồng ("1 thùng = 12 gói"): B3 chỉ cho gõ theo đơn vị hiện → gõ "1 thùng = 6.000 g". Đổi gói về sau KHÔNG kéo thùng theo (đơn giản, đúng B3).

## Câu hỏi cho chủ quán khi duyệt (đề xuất sẵn — chỉ cần xác nhận)
1. Quy cách thùng gõ theo gam ("1 thùng = 6.000 g"), không "12 gói" — **đề xuất: đồng ý** (đúng B3, đơn giản).
2. Kiểm kê tối / bàn giao sáng cũng có ô chọn đơn vị (A4 "nếu rẻ": ~16 dòng) — **đề xuất: làm**.

## Sửa sau khi agent phụ soát kế hoạch (4 câu)
1. **Phạm vi:** không ra ngoài Phạm vi, không đụng file Cấm. `duLieu.js` KHÔNG sửa (đang 499 dòng): gắn `don_vi_chon` ở các chỗ dựng dữ liệu cho màn
   (`duong.js` route `/ton`, `nhapHang.goiYNhap`, `phatSinh.goiY`, `theNguyenLieu.docThe`, `kiemKe.docDanhSach`) bằng `quyCach.ganDonVi`.
   Tên khối trên màn hiện là "Chỉnh tồn tay · {tên}" (`ChinhTonTay.jsx:34`) — giữ nguyên chữ đang có, không đổi tiêu đề.
2. **Ngắn hơn:** giữ đổi trong hàm tạo (cần đọc CSDL trong cùng giao dịch; `THAN` đồng bộ không đọc CSDL được). Kiểm kê: xem câu hỏi 2 — chủ quán chọn
   bỏ thì bớt ~25 dòng và ca T8 phần kiểm kê.
3. **Ca còn thiếu → thêm:**
   - T13b B1: ba nhánh xem trước "(nhiều hơn …)" / "(ít hơn …)" / "(không đổi)" + "1.000 g = 1 kg" — tách hàm thuần `loiXemTruoc` trong `ChonDonVi.jsx`, bài thử
     nạp và gọi thẳng (không chỉ dò chuỗi).
   - T13c B4: Playwright mở bản build ở khung 390 px, màn Chỉnh tồn tay / Nhận hàng / Nguyên liệu: `scrollWidth <= clientWidth`, ô chọn cao ≥ 44 px. Không chạy
     được thì ghi CHƯA KIỂM + thử tay.
   - C3 = bảng đột biến (mỗi đột biến có ca bắt ghi bên cạnh); C4 = bước 6, 8, 8b, 11.4 của /lam-viec + 3 thao tác thử tay ghi ở báo cáo.
4. **Đường song song → thêm vào kế hoạch:**
   - `phatSinh.goiY` (`phatSinh.js:24–41`) dựng lại mục → gắn `don_vi_chon` cho mục nguyên liệu và lô nguyên liệu (hết hạn); thành phẩm / món pha không có.
   - `TheNguyenLieu.jsx` (form nhận / xuất riêng trên thẻ, `:40–43`, `:70`) + `theNguyenLieu.docThe` (`:38`) → dùng cùng `ChonDonVi` (+~8 dòng), ca T8b.
   - `XemPhieu.jsx:96` (`thanSua`, màn sửa phiếu) gửi dạng cũ — để nguyên (K5, ca T11b: sửa phiếu dạng cũ vẫn đúng).
   - Dòng lô ở phát sinh: đổi số TRƯỚC phép kiểm `luong > 0` (`phatSinh.js:90`) và trước so số còn của lô (`lapDong :51`); lô thành phẩm có `don_vi` → 400. Ca T9b.
   - `DELETE /nguyen-lieu/:id` (`duLieu.xoaNguyenLieu`): bảng `kho_quy_cach` KHÔNG đặt khoá ngoại; route xoá (duong.js) xoá quy cách của nguyên liệu trong
     CÙNG giao dịch khi xoá được (quy cách không phải dữ liệu tiền — xoá mồ côi). Ca T4b.
   - Không sót (đã đối chiếu): duyệt phiếu cũ / `ghiKhoNhan` / `ghiKhoPhatSinh` đọc `so_luong` đã lưu (đơn vị lưu); khôi phục tự nhận bảng `kho_*`;
     `thu_SAOLUU2` tự bắt bảng mới — không phải sửa.
- Ước lượng sau sửa: máy chủ ≈ 160 · màn ≈ 125 → tổng ≈ 285 dòng (< 350).
