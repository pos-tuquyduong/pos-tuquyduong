# PHA-CHE-GON-1 — kế hoạch

Việc THƯỜNG, phiếu dặn không chờ duyệt. Đã đọc (lượt này): `client/src/pages/Kho/PhaChe.jsx` (127 dòng), `index.jsx` (PhaChe ở dòng `tab === 'pc'`, `quanLy` có sẵn),
`components/CachPha.jsx` + `useCachPha.js`, `server/kho/phaChe.js` (docPhaChe: mon[].{…mot_phan, toi_da}, kho[].{khoa,ten,ton,don_vi,he_so_doi}), `tinh.toiDa`,
`cong_cu/thu_HUONGDANPHA1.js` (khuôn `chayMan` / `dungThat`), `viec/HUONG-DAN-PHA-1/dot_bien.py`. Máy chủ KHÔNG đổi.

## Phương án
- **Phần tính (thuần)** — A (chọn): file mới `client/src/pages/Kho/phaCheGon.js` (thực tế 61 dòng): `chiaNhom`, `monGui`, `tuDien`, `tenThieu`, `bangNhan`, `locSo`, `soGuiCua`, `soDang`, `donVi`
  (chuyển `soGuiCua` / `donVi` từ PhaChe.jsx sang; `toiDaNhap` và phép "vượt" ĐÃ BỎ ở bản làm — phép "thiếu" gộp mọi món đã phủ, hai phép trùng nhau). Bài thử gọi THẬT từng hàm. B: để hết trong PhaChe.jsx → bài thử phải dựng cả màn để đo từng phép tính, ca "ngay trên / ngay dưới tồn" khó viết. Chọn A.
- **Màn** `PhaChe.jsx` viết lại (thực tế 180 dòng; hôm nay 127): ba nhóm gập (`<details>`), thẻ món (lưới), bỏ ô tick, hộp công thức nhân, nút "Sổ cách pha". Không tách component con
  (hàm trả JSX gọi trong lần vẽ) để bài thử duyệt cây được như khuôn `chayMan`.
- **Hộp** `CachPha.jsx`: `HopCachPha({ mon, dong, bang = null })` — `bang` có mặc định null → lời gọi cũ (Đơn App · khung chọn món · NutCachPha) KHÔNG đổi; có `bang` thì vẽ
  bảng "Nguyên liệu cho N phần" kèm "kho có", dòng thiếu đỏ; `mon.buoc` rỗng → "Chưa có cách pha — thêm ở Kho › Món & công thức". `useCachPha` trả thêm `ds` (thêm trường, không đổi cũ).
- **index.jsx**: truyền `moTab` + `quanLy` vào PhaChe (~1 dòng).
- **kho.css** ~20 dòng: lưới thẻ, thanh "đang có / mức", nút ≥ 44 px (2,75 rem) trong thẻ Pha chế, nhóm gập.
- Rebuild `client/dist/` (P1) + `--day-du`.

## Ca thử (`cong_cu/thu_PHACHEGON1.js`) ↔ Nghiệm thu
| Mục | Ca |
|---|---|
| B1 phân nhóm | món công thức + định mức>0 + cần làm>0 → nhóm 1 · cần làm 0 và số 0 → nhóm 2 · cần làm 0 nhưng số nhập>0 → nhóm 1 · số nhập 0 mà cần làm>0 → vẫn nhóm 1 · định mức 0 → nhóm 3 "Chưa đặt mức" · không công thức → nhóm 3 "Chưa có công thức" (kể cả định mức>0) · xếp cần làm giảm dần · "Vẫn làm thêm" đặt số 1 → món lên nhóm 1 (mount thật) · nút "Công thức →" / "Đặt mức →" CHỈ khi quanLy, bấm gọi moTab('sp') / moTab('dm') · nhân viên chỉ thấy lý do · lọc nhóm giữ |
| B2 thẻ | `tenThieu`: ngay trên tồn (đủ) / ngay dưới (thiếu) / nhiều nguyên liệu chỉ nêu thứ thiếu · món nồi: số nồi × me_ra · thanh "Đang có x / Mức cần giữ y" · thẻ vẽ "Cần làm N phần" |
| B3 | mở màn tự điền số cần làm (món nồi làm tròn LÊN số nồi, món không công thức không điền) · không còn ô tick |
| B4 | `bangNhan`: nhân theo số nhập; số 0 → 1 phần; món nồi → nồi × me_ra; dòng thiếu đánh dấu · hộp mở có bảng + bước; món chưa cách pha → dòng "Chưa có cách pha…" nhưng vẫn có bảng · lời gọi cũ `HopCachPha` không `bang` y như cũ |
| B5 | `locSo`: lọc theo tên không dấu, không phân biệt hoa thường; ô rỗng → tất cả · tab thứ ba có mặt; trong tab không có chân dính đáy |
| B6 | gửi chỉ món số > 0 (số 0 không gửi) · không món nào / ô sai → nút khoá · thiếu / vượt → khoá · chân "Thiếu:" giữ |
Luồng hợp lệ phải KHÔNG bị chặn (K5): món đủ bấm "Vẫn làm thêm" vẫn gửi được · món nồi gửi nồi × me_ra · Đơn App / khung chọn món vẫn dùng `HopCachPha` / `NutCachPha` như cũ ·
món pha tại chỗ có cách pha nằm trong Sổ dù không phải món làm sẵn.
Đường song song (K4): `grep` mọi nơi dùng `PhaChe` / `HopCachPha` / `useCachPha` / `.kho-the` / `kho-nut-so` (xem phần ĐÃ RÀ K4 cuối việc).
Đột biến: VS-/BV- cho từng vế (file `dot_bien.py`, khuôn HUONG-DAN-PHA-1).
