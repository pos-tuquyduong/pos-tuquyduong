# KHO-SUA-LOAT-2 — kế hoạch (chờ chủ quán duyệt)

**Nói gọn:** bảng "Sửa hàng loạt" sẽ cho gõ thẳng số "Đang có" của nhiều nguyên liệu, rồi bấm MỘT nút "Xem lại & lưu" với MỘT lý do. Máy chủ ghi
y như "Chỉnh tồn tay" hôm nay (một phiếu kiểm kho, một dòng cam ở Diễn biến), và ghi CÙNG LÚC với các ô thông tin (giá, nhóm…): một dòng sai thì
không dòng nào được ghi. Thêm ô "chọn tất cả" ở đầu cột tick và bấm chữ "Tên" để đảo A→Z / Z→A.
**Bạn cần làm:** đọc mục "Cần chủ quán xác nhận" (3 điểm, mình đã chọn sẵn đề xuất), trả lời "duyệt" hoặc sửa điểm nào không đồng ý.

Số dòng dưới đây đọc ở commit `a4dcb82` trong lượt này.

## Cần chủ quán xác nhận khi duyệt (đã chọn sẵn đề xuất)
1. **Ô "Đang có" hiện số nào khi nguyên liệu đang có phiếu chờ duyệt?** Máy chủ tính chênh theo số GỒM phiếu chờ (luật Q4 / Q11 — `kiemKe.js:29–32`,
   `:262–272`). **Đề xuất:** ô hiện đúng số máy chủ dùng (như khối "Chỉnh tồn tay" — `ChinhTonTay.jsx:12–16`), kèm chữ nhỏ "gồm phiếu chờ ±x" dưới ô.
   Không như vậy thì gõ y số đang thấy vẫn bị máy tính ra chênh.
2. **Gõ đúng bằng số máy (không chênh) thì sao?** Hôm nay "Chỉnh tồn tay" một thứ vẫn để dấu vết (Q14 — `kiemKe.js:256–258`). **Đề xuất:** ô gõ bằng
   số đang hiện = coi như không sửa (không tô vàng, không gửi); dòng gửi lên mà máy chủ tính ra không chênh (vd vừa có phiếu khác) → không vào phiếu
   KK, nhưng vẫn ghi vào dấu vết `kho_chot` của lượt (đúng Q14).
3. **Đơn vị gõ:** cột "Đang có" gõ theo đơn vị HIỆN (kg, lít…), KHÔNG có ô chọn đơn vị trong bảng (bảng hẹp, 390 px). Muốn gõ theo gói / chai → dùng
   "Chỉnh tồn tay" ở thẻ như cũ. **Đề xuất:** giữ như vậy.

## Code đang có (đã đọc)
| Chỗ | Hôm nay |
|---|---|
| `client/src/pages/Kho/SuaLoat.jsx:19–26` | `COT` 6 cột sửa được; `:128,152` "Đang có" chỉ là chữ `ton_hien` |
| `SuaLoat.jsx:89–104` | `luu` → MỘT `PUT /kho/nguyen-lieu` `{ thay_doi, ly_do }`; lỗi → `loiDong { id, error, taiLai }` (tô đỏ dòng, giữ ô) |
| `SuaLoat.jsx:126,135` | ô tiêu đề "Tên" là chữ; tick từng dòng trong ô Tên |
| `client/src/pages/Kho/NguyenLieu.jsx:30–31` | `/kho/ton` chỉ giữ `Map` nguyên liệu — **bỏ mất** `duoc_chinh_tay`, `ton_kiem`, `moc`, `moc_luc` |
| `NguyenLieu.jsx:34–41` | `ds` = lọc nhóm + ô tìm + `SAP_XEP_NL[sapXep]`; ô chọn sắp xếp ở `:49–51` |
| `client/src/pages/Kho/ChinhTonTay.jsx:12–16, 33–34` | `mayGhi` (số máy chủ dùng); gửi `dongSo(...)` + `moc`, `moc_luc`, `ma_gui` |
| `client/src/pages/Kho/chung.js:21–24, 82–89` | `dvMacDinh`, `dongSo` (gửi `{ so, don_vi }` — máy chủ đổi); `theoTen` (localeCompare 'vi') = `SAP_XEP_NL.ten` |
| `server/kho/duong.js:79–82` | `PUT /nguyen-lieu` (QUAN_LY) → `ghiKho(ghiNguyenLieu.sua)` — `ghiKho` = `trongGiaoDich`, `{ loi }` → rollback (`:64–71`) |
| `duong.js:462–465` | `POST /chinh-tay`: QUAN_LY + lý do + `duocChinhTay` (`:411`, `quyenKho.CHINH_TAY`) → `kiemKe.chinhTay` |
| `server/kho/kiemKe.js:229–260` | `chinhTay` MỘT thứ: maGui (`kho_phieu` KK) → `quyCach.boDoi` → số ≥ 0 → có thứ đó → `kiemMoc` → `gocCua` → `hien+dc ≥ 0` → `ghiKK` ("Chỉnh tồn tay") → Diễn biến `chinh_tay` chuY → `kho_chot 'chinhtay'` |
| `kiemKe.js:69–85, 100–128` | `kiemMoc` (KK mới sau mốc → 409 `KHO_DA_KIEM`), `gocCua` (409 `KHO_TON_DOI`), `ghiKK` nhận NHIỀU dòng → MỘT phiếu |
| `server/kho/ghiNguyenLieu.js:173–190` | `sua`: quyền `kho_sua_nguyen_lieu` + lý do ≤ 200 → từng dòng → lỗi kèm `id` |
| `server/nang_cap/033_viec_kho.js:70` | `kho_chot.ma_gui` có chỉ mục UNIQUE — dùng chống bấm đôi được, không đổi cấu trúc |

## Phần A — "Đang có" sửa hàng loạt

### A2 · đường ghi — chọn phương án
- **A (chọn):** CÙNG `PUT /kho/nguyen-lieu`, thân thêm `chinh_ton: [{ nguyen_lieu_id, so, don_vi }]`, `moc`, `moc_luc`, `ma_gui`. Không có `chinh_ton`
  → chạy y như hôm nay (KHO-SUA-LOAT-1 không đổi một dòng). Có → trong CÙNG `ghiKho` (một giao dịch): kiểm quyền chỉnh tay → `kiemKe.chinhTayLoat`
  → `ghiNguyenLieu.sua` nếu có `thay_doi`. Một `{ loi }` bất kỳ → rollback cả lượt. ~12 dòng `duong.js`.
- **B:** đường mới `POST /chinh-tay-loat` + màn gọi hai yêu cầu → KHÔNG một giao dịch (ô thông tin lưu, tồn lỗi) — trái A2. Loại.
- **C:** `POST /chinh-tay` nhận mảng + thêm `thay_doi` → đường chỉnh tay phải biết quyền sửa nguyên liệu; đổi đường cũ mà thẻ / Tồn kho đang dùng
  (Cấm: không đổi luật chinhTay). Loại.

### A3 · dùng lại hàm, không chép công thức
`chinhTay` để NGUYÊN VĂN (Cấm: không đổi luật chinhTay — soát kế hoạch: tách hàm chỉ thêm rủi ro đổi thứ tự lỗi của đường cũ). Gọi `chinhTay` lặp
từng dòng KHÔNG được: dòng thứ hai vấp 409 `KHO_DA_KIEM` (`kiemKe.js:74`) vì dòng đầu vừa tạo phiếu KK sau mốc. Nên thêm
`chinhTayLoat(tx, { dong, moc, mocLuc, nguoi, luc, maGui, lyDo })` (~30 dòng), công thức chênh vẫn CHỈ qua `gocCua` / `ghiKK` (khuôn `luuKiem`):
1. maGui (cắt 80 ký tự bằng `maGuiCua` có sẵn): dò CẢ `kho_phieu.ma_gui` (cả hai bảng UNIQUE — `002_kho_pha_che.js:19`, `033_viec_kho.js:70`) LẪN
   `kho_chot.ma_gui`. Có `kho_chot` `che_do 'chinhtay'` cùng người → `{ da_co: true, phieu_id }` (route KHÔNG gọi `sua` lần hai); mã đã dùng ở chỗ khác
   → 409 `MA_GUI_TRUNG` (không để `ghiKK` vấp UNIQUE rồi báo nhầm `TEN_TRUNG`).
2. `dong` phải là mảng ≥ 1, mỗi dòng có `nguyen_lieu_id`, không trùng → else 400 `DONG_SAI` kèm `id`.
3. MỘT `quyCach.boDoi` cho cả mảng (như `luuKiem` `:169`); mỗi dòng: số ≥ 0 → else 400 `KHO_SO_AM` kèm `id`; không có nguyên liệu → 404 `KHONG_THAY`
   kèm `id` (cùng mã `chinhTay` `:241`).
4. `kiemMoc` MỘT lần (409 `KHO_DA_KIEM` / 400 `KHO_MOC_SAI` — cả lượt, không id).
5. Mỗi dòng `gocCua` + `hien + dc ≥ 0` → 409 `KHO_TON_DOI` kèm `id`.
6. Dòng `|dc| > SAI_SO` → MỘT `ghiKK(..., { ghiChu: 'Chỉnh tồn tay', lyDo, maGui })`; không dòng nào đổi → không phiếu.
7. Có phiếu → MỘT Diễn biến `chinh_tay` chuY: `N nguyên liệu: A x → y; B x → y (lý do)` (số theo đơn vị lưu, `gon` — như `:254`). Lượt có CẢ ô thông
   tin thì Diễn biến có HAI dòng: dòng `sua_nguyen_lieu` của `sua` (`ghiNguyenLieu.js:190`) + dòng `chinh_tay` — chủ ý, mỗi việc một dòng.
8. MỘT `kho_chot 'chinhtay'` (ảnh mọi dòng gửi, `ma_gui`) — Q14.
- Trả `{ phieu_id, so_chinh }`. Thứ tự trong route: chỉnh tồn TRƯỚC, `sua` SAU (`boDoi` đọc đơn vị đang lưu, trước khi lượt có thể đổi gì khác).

### A4 · quyền (máy chủ)
- `chinh_ton` có dòng mà `duocChinhTay` sai → 403 `KHONG_CO_QUYEN` (cùng câu `/chinh-tay`) TRƯỚC mọi ghi. Lý do kiểm NGAY trong nhánh mới (PUT
  `/nguyen-lieu` không có `lyDoCua`): trống → 400 `THIEU_LY_DO`, > 200 ký tự → 400 `LY_DO_DAI` (dùng `LY_DO_TOI_DA` export từ `ghiNguyenLieu.js`, không chép số).
- Ô thông tin vẫn qua `ghiNguyenLieu.sua` (tự kiểm `kho_sua_nguyen_lieu`). Có quyền chỉnh tay mà không quyền sửa + gửi `thay_doi` → 403 từ `sua`,
  rollback phần tồn vừa ghi.
- Màn: `duoc_chinh_tay` lấy từ `/kho/ton` (đã có, `duong.js:404–406`) — chỉ để hiện ô gõ / chữ.

### A5 · số sai, phiếu chờ
- `< 0`, không phải số → 400 đúng dòng (bước 3 của `chinhTayLoat`). Phiếu chờ: `gocCua` đã tính theo Q4 (không đổi). Màn hiện số `ton_kiem` (điểm xác nhận 1).

### A1 · màn
- `NguyenLieu.jsx`: giữ thêm `{ duoc_chinh_tay, ton_kiem, moc, moc_luc }` của `/kho/ton`, truyền vào `SuaLoat`.
- `mayGhi` dời từ `ChinhTonTay.jsx` sang `chung.js` (một hàm, hai chỗ dùng).
- `SuaLoat.jsx`: có quyền → ô số (đơn vị hiện) giá trị đầu = `soGon(mayGhi(...).so)`; ô khác số đó (và không trống) → tô vàng, vào hộp xem lại
  "Đang có: 5 kg → 7 kg"; không quyền → chữ như hôm nay. Gửi `dongSo(n, o, dvMacDinh(n.don_vi_chon), 'thuc')` — máy chủ tự đổi.
- `ma_gui`: tạo mới mỗi lần đổi ô (gửi lại y hệt sau mất mạng → cùng mã → máy chủ trả lần đã ghi; đã sửa thêm → mã mới).
- Lỗi `KHO_TON_DOI` / `KHO_DA_KIEM` / `KHO_MOC_SAI` → thêm vào cờ `taiLai` (`SuaLoat.jsx:101`) → nút "Tải lại để thấy số mới", GIỮ ô đang gõ, tô đỏ
  dòng `id`. `taiLai` = `tai` của `NguyenLieu.jsx:30` — đã tải lại CẢ `/kho/ton` → nhận `moc` mới (lượt sau không vấp `KHO_DA_KIEM`).
- Ô tick đầu cột có `aria-checked="mixed"` khi một phần (dựng tĩnh đọc được) + `indeterminate` qua `ref` (trình duyệt).

## Phần B — chọn tất cả (B1)
- Hai hàm thuần ở `chung.js`: `trangThaiChon(dsHien, chon)` → `'het' | 'mot_phan' | 'khong'`; `chonTatCa(dsHien, chon)` → Set mới (đang 'het' → bỏ
  CHỈ id đang hiện; còn lại → thêm mọi id đang hiện; id ẩn giữ nguyên).
- Ô tick ở đầu cột Tên (`th`), `indeterminate` gắn qua `ref`. "Áp ±%" không đổi.

## Phần C — sắp theo tên (C1)
- `NguyenLieu.jsx` thêm state `tenChieu` (null | 'az' | 'za'), chỉ áp khi đang ở bảng sửa: `az` → `SAP_XEP_NL.ten`, `za` → đảo. Chọn ở ô sắp xếp →
  `tenChieu = null` (mất mũi tên). Bấm "Tên": đang 'az' (hoặc ô chọn = "Theo tên" và chưa bấm) → 'za', còn lại → 'az'. Ô sửa giữ theo `id` → đổi thứ
  tự không mất ô. Tiêu đề "Tên ▲" / "Tên ▼" là nút.

## Ngân sách ước lượng
| File | Dòng |
|---|---|
| `server/kho/kiemKe.js` (`chinhTayLoat`, `chinhTay` để nguyên) | ~32 |
| `server/kho/duong.js` (`PUT /nguyen-lieu` nhánh `chinh_ton`) + export `LY_DO_TOI_DA` | ~14 |
| `client/src/pages/Kho/SuaLoat.jsx` | ~40 |
| `client/src/pages/Kho/NguyenLieu.jsx` | ~10 |
| `client/src/pages/Kho/chung.js` (+`mayGhi`, `trangThaiChon`, `chonTatCa`, `dongXemTon`, `thanLuu`) / `ChinhTonTay.jsx` (−`mayGhi`) | ~12 / −6 |
| **Cộng code** | **~105** (ngân sách 120) |
| `cong_cu/thu_KHOSUALOAT2.js` + `viec/KHO-SUA-LOAT-2/dot_bien.py` + `chup.js` | ~350 + ~40 + ~80 |

## Ca thử — `cong_cu/thu_KHOSUALOAT2.js` (khuôn `thu_KHOSUALOAT1.js`: database.js thật, kho tạm, route thật qua app.listen(0), JWT theo vai)
| Nghiệm thu | Ca |
|---|---|
| A1, D2 | V1 dựng `SuaLoat.jsx` (esbuild + renderToStaticMarkup, khuôn `thu_KHODONVI1.js:401`): `duoc_chinh_tay` → có `aria-label="Đang có <tên>"` input; không → không input, có chữ số + đơn vị · V2 phiếu chờ → ô hiện số `ton_kiem` |
| A2 | T1 một lượt đổi giá A + "Đang có" B, C → 200; giá A đổi, MỘT phiếu KK 2 dòng · T2 một dòng tồn sai (−1) kèm ô giá → 400 `id` = dòng đó, giá KHÔNG đổi, không phiếu KK, không Diễn biến · T3 ô giá 409 `DA_CO_NGUOI_SUA` kèm tồn đúng → tồn KHÔNG ghi |
| A3 | T4 kg↔g: lưu g, hiện kg, he 1000, máy 3.000 g, gõ `{so:2, don_vi:'kg'}` → dòng KK −1.000 (tính tay) · T5 tăng: máy 500, gõ 800 → lô mới +300 · T6 Diễn biến đúng MỘT dòng `chinh_tay` chuY = "2 nguyên liệu: A 3000 → 2000; B 500 → 800 (Kiểm kê đầu kỳ)" · T7 `kho_chot` MỘT dòng `chinhtay` ảnh 2 thứ · T8 dòng gửi bằng số máy → không vào phiếu (phiếu 1 dòng), vẫn trong ảnh `kho_chot` · T9 mọi dòng không chênh → không phiếu, không Diễn biến · T10 phiếu ghi chú "Chỉnh tồn tay", lý do |
| A3 409 | T11 tồn đổi giữa chừng (huỷ phiếu nhận cũ của B sau mốc) → 409 `KHO_TON_DOI` `id`=B, không ghi gì · T12 có KK mới sau mốc → 409 `KHO_DA_KIEM` |
| A3 maGui | T13 gửi hai lần cùng `ma_gui` → lần 2 `da_co`, vẫn MỘT phiếu, giá không ghi lần hai, `kho_chot` một dòng · T14 cùng mã, người khác → 409 `MA_GUI_TRUNG` |
| A4 | T15 quản lý KHÔNG tick chỉnh tay gửi `chinh_ton` (kèm ô giá) → 403, không ghi gì · T16 quản lý ĐƯỢC tick → 200 · T17 nhân viên → 403 (QUAN_LY) · T18 thiếu lý do → 400 |
| A5 | T19 `so: 'abc'` → 400 `id` · T20 có phiếu xuất chờ −200 trên máy 1.000: gõ 700 → chênh −100 (gốc 800 — Q4, tính tay) · T21 `san_pham_id` / trùng id → 400 |
| B1 | B1a `trangThaiChon`: 0 / một phần / hết · B1b `chonTatCa` tick hết CHỈ dòng hiện, id ẩn đã tick giữ · B1c bỏ hết chỉ bỏ dòng hiện · B1d dựng: ô tick ở `th` |
| C1 | C1a `tenChieu='za'` → thứ tự Z→A theo `localeCompare('vi')` (Ă, Â, Đ đúng chỗ), tiêu đề "▼" · C1b 'az' → "▲" · C1c null → không mũi tên · C1d ô sửa theo id giữ sau đảo (dựng với `sua` sẵn — bằng prop thứ tự khác) |
| D1 K5 | K5a thân KHÔNG `chinh_ton` → y như KHO-SUA-LOAT-1 (chạy `thu_KHOSUALOAT1` xanh) · K5b `POST /chinh-tay` một thứ (thẻ / Tồn kho) xanh — `thu_KHOGON1` + 1 ca trong bài mới: Diễn biến định dạng cũ "A x → y (lý do)" |
| D2 | `viec/KHO-SUA-LOAT-2/chup.js` (khuôn `KHO-SUA-LOAT-1/chup_f4.js`): bảng có ô "Đang có", ô chọn tất cả 3 trạng thái, "Tên ▼", hộp xem lại — 390 / 820 / 1.280, đo tràn ngang |

Ca bổ sung sau soát kế hoạch:
- T18 / T19 / T21 / T15 gửi KÈM `thay_doi` hợp lệ và khớp ĐÚNG `code` + `id` (trên gốc: gốc bỏ qua `chinh_ton`, lưu giá → 200 → ĐỎ). T18b lý do 201 ký
  tự chỉ `chinh_ton` → 400 `LY_DO_DAI`. T24 `ma_gui` đã dùng bởi một phiếu xuất → 409 `MA_GUI_TRUNG` (không `TEN_TRUNG`).
- T17 (nhân viên 403) xanh cả trên gốc (QUAN_LY có sẵn) → chỉ là ca K5 canh, KHÔNG tính là ca đỏ.
- Màn, dựng tĩnh: V3 có `sua.dang_co` khác số máy → ô có lớp `doi`; V4 dữ liệu hộp xem lại (hàm thuần `dongXemTon` ở `chung.js`) → "Đang có: 5 kg → 7 kg";
  V5 thân gửi (hàm thuần `thanLuu` ở `chung.js`) gộp `thay_doi` + `chinh_ton` + `moc` + `ma_gui` trong MỘT thân; V6 `loiDong.id` → dòng lớp `loi`,
  ô vẫn giữ chữ đang gõ; V7 ô tick đầu cột `aria-checked="mixed"` khi một phần. B1e "Áp ±%" chỉ dòng tick — ca cũ `thu_KHOSUALOAT1` giữ xanh.
- Trình duyệt thật (`chup.js`, Playwright, kho tạm): bấm ô chọn tất cả ở nhóm có lọc → chỉ dòng hiện tick, `indeterminate` đúng; chọn ở ô sắp xếp →
  mũi tên mất (C1 reset — không dựng tĩnh được); 409 → dòng đỏ, ô giữ.

Hai người cùng bấm (đụng kho): T22 hai lượt cùng mốc, A lưu trước → B 409 `KHO_DA_KIEM`, tồn chỉ đổi một lần.

## Đột biến (D3) — `viec/KHO-SUA-LOAT-2/dot_bien.py`
| Chỗ vá | Đột biến |
|---|---|
| kiểm quyền chỉnh tay ở route | `BV-QUYEN` bỏ dòng 403 → T15 bắt |
| một giao dịch | `VS-NGOAI-GD` gọi `sua` qua `csdl` thay `tx` / bỏ `return` loi của `sua` → T3 bắt |
| 409 tồn đổi | `BV-TON-DOI` bỏ kiểm `gocCua` loi → T11 · `VS-ID-409` bỏ `id` → T11 |
| gọi hàm, không chép | `VS-CHEP-CHENH` `dc = thuc - hien` (bỏ gốc theo mốc) → T20 bắt |
| maGui | `BV-MA-GUI` bỏ dò `kho_chot` → T13 |
| dòng không đổi | `VS-KHONG-DOI` bỏ lọc `|dc|` → T8 |
| chọn tất cả | `VS-CHON-AN` `chonTatCa` dùng mọi id → B1b · `BV-INDETERMINATE` luôn 'khong' → B1a |
| màn ô gõ | `BV-O-GO` luôn vẽ chữ → V1 · `VS-O-GO-KHONG-QUYEN` luôn ô → V1 |
| sắp tên | `VS-ZA` đảo bỏ → C1a |
| chinhTay cũ (để nguyên) | `VS-MA-GUI-PHIEU` bỏ dò `kho_phieu.ma_gui` → T24 |
| lý do | `BV-LY-DO` bỏ kiểm lý do nhánh mới → T18 · `VS-LY-DO-DAI` bỏ trần 200 → T18b |

## Đường song song cần canh (K4)
- `POST /chinh-tay` (thẻ, Tồn kho) — `chinhTay` không đổi một dòng.
- `luuKiem` (kiểm kê tối / bàn giao) — KHÔNG đụng; dùng chung `kiemMoc` / `gocCua` / `ghiKK` như cũ.
- `PUT /nguyen-lieu/:id` (thẻ, một nguyên liệu) — không nhận `chinh_ton` (đường `suaQua(..., true)` giữ nguyên).
- `ma_gui` dùng chung giữa `kho_phieu` và `kho_chot`: mã batch gửi lại vào `/chinh-tay` → trả `da_co` (vô hại); gửi vào `/kiem-ke` → 409 (khác chế độ).
- Hai chỗ hiện "Máy ghi" (`ChinhTonTay`, `SuaLoat`) → MỘT hàm `mayGhi` ở `chung.js`.

## Luồng hợp lệ phải KHÔNG bị chặn (K5)
1. Sửa chỉ ô thông tin như KHO-SUA-LOAT-1 (không `chinh_ton`) — quản lý có quyền sửa nhưng KHÔNG quyền chỉnh tay vẫn lưu được (ca K5c).
2. Chỉnh tồn MỘT thứ ở thẻ / Tồn kho (đường cũ), kể cả thành phẩm làm sẵn.
3. Lượt chỉ có "Đang có" (không ô thông tin): máy chủ KHÔNG gọi `sua` khi `thay_doi` rỗng (ca T23: chỉ `chinh_ton` → 200; trên gốc → 400
   `THAY_DOI_SAI` nên ĐỎ).
4. Nguyên liệu ngừng dùng vẫn chỉnh tồn được (như `chinhTay` hôm nay — không lọc `dang_dung`).
5. Kiểm kê tối / bàn giao chạy ngay sau lượt chỉnh (mốc mới) — `thu_KHOGON1` xanh.

## Phát hiện
- `QUYET_DINH_CHU_QUAN.md` dòng 403 (01.12) còn ghi "không sửa 'Đang có' trong bảng" — chủ quán đổi 03.12 07:22 (phiếu này). Máy không sửa sổ đó; chat ghi
  lại ở lần ghi sổ kế tiếp.

## Ngoài phạm vi / không làm
- Không đổi `luuKiem`, bàn giao, luật `chinhTay`; không bảng / cột / quyền mới; không bước nâng cấp.
