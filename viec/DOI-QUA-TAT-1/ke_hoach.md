# DOI-QUA-TAT-1 — kế hoạch (phiếu dặn CHỜ DUYỆT KẾ HOẠCH: viết kế hoạch, push, dừng)

**Lời thường:** thêm MỘT công tắc ở Cài đặt › App khách hàng: "Cho khách đổi điểm lấy quà (quầy và App)". Mặc định BẬT. Chỉ chủ quán đổi được.
Tắt thì: App không thấy quà nào để đổi, bấm đổi bị từ chối bằng câu "Quán đang tạm dừng đổi quà."; ở quầy nút "🎫 Đổi quà" mờ đi cùng câu đó và
máy chủ cũng từ chối. Điểm của khách không đổi, quà / voucher khách đã đổi từ trước vẫn dùng và vẫn giao được như cũ. Bật lại: y như hôm nay.

## 0. Code đã đọc (lượt này, ở HEAD `97e8e59`)
- `server/utils/doiQua.js:114-171` `doiQua()` là MỘT hàm cho cả ba cửa đổi quà (grep `doiQua(` cho ba chỗ gọi, không còn chỗ nào khác trừ điểm kiểu `'redeem'` — grep `'redeem'` trong `server/` ngoài `nang_cap/` chỉ ra `doiQua.js:137`):
  `server/routes/kh/index.js:479` (App), `server/routes/loyalty.js:78` (`/redeem` cửa cũ, khoá dịch vụ), `server/routes/loyalty.js:103` (`/doi-qua` quầy).
- `doiQua.js:73-85` `dsQua()` — quầy (`loyalty.js:86` `GET /qua/:phone`) và App (`kh/index.js:471` `GET /qua`) cùng gọi.
- `doiQua.js:22-31` bảng `LOI`; bài `cong_cu/thu_HOPDONG_KH.js:91` quét bảng này **từ `const LOI = {` tới dòng `QUA_KHONG_GIAO_DUOC`** → mã mới phải đứng TRƯỚC dòng đó, không thì hợp đồng không canh được.
- Phía ghi cài đặt: `server/routes/settings.js:159` `PUT /` là cửa ghi `pos_settings` DUY NHẤT cho khoá tuỳ ý (grep `pos_settings` ở `server/routes/` cho các cửa khác: chỉ
  `chu-khach`, `quang-cao`, `tiers`, `chuong-trinh`, `am-thanh` — mỗi cái chỉ ghi khoá của riêng nó). Khuôn cổng chủ quán: `settings.js:210-216` (`hoa_don_hien`, `the_vi_bat`),
  cổng "chỉ nhận 0|1": `settings.js:267` (`khoaSai`). `settings.js:132` `GET /:key` trả 404 khi chưa có dòng.
- Nhật ký Cài đặt: `nhatKyCaiDat.js:34` `MAN_THEO_KHOA` (khoá → tên màn); `:24-28` `KHOI_PHUC_DUOC.cai_dat` hiện CHỈ cho `flash_*`; `:144-145` `khoiPhucDuoc`.
- Client: `client/src/components/DoiQua.jsx` (nút "🎫 Đổi quà" luôn hiện, `ds` từ `GET /loyalty/qua/:phone`), gắn ở `Customers.jsx:404`. `grep -rn DoiQua client/src` chỉ có file này + Customers. Màn Bán hàng KHÔNG có đường đổi quà
  riêng (grep `loyalty/doi-qua` trong `client/src` → duy nhất `DoiQua.jsx:40`). `ban_mau_pos/DAC_TA.md` không nhắc đổi quà (grep "đổi quà" → 0 dòng) nên không đụng bản vẽ.
- Mẫu công tắc chủ quán bên client: `client/src/pages/CaiDat/AppKhachHang.jsx:28-40,50-54` (HO-SO-2, 404 = mặc định).

## 1. Các phần — phương án A / B

### P1. MỘT vị từ + chặn ở máy chủ — `server/utils/doiQua.js` (~14 dòng)
Hằng `KHOA_DOI_QUA = 'doi_qua_bat'` (khoá `pos_settings`, giá trị '0' | '1'); hàm `doiQuaBat()` = **tắt khi và chỉ khi** giá trị đúng bằng `'0'`; chưa có dòng / giá trị khác → BẬT (dữ liệu cũ y như hôm nay).
Mã lỗi `DOI_QUA_TAT: [403, 'Quán đang tạm dừng đổi quà.']` đặt TRƯỚC `QUA_KHONG_GIAO_DUOC` trong `LOI`.
- **A (chọn):** `doiQua()` dòng đầu: `if (!(await doiQuaBat())) return loi('DOI_QUA_TAT');` — đứng TRƯỚC tra quà và TRƯỚC kiểm PIN (tắt thì không tốn lượt thử PIN của khách). Một dòng phủ cả ba cửa. `dsQua()`: khi tắt không đọc kho quà, `data: []`
  (vẫn tính `diem`, vẫn chạy `hoanTruocKhiDoc` — hoàn điểm quà quá hạn không phải "đổi quà", phiếu dặn giữ). `dsQuaDaDoi`, `giaoQua`, `hoanQuaHetHan` KHÔNG đụng.
  Quầy cần biết "đang tạm dừng" (thay vì "Chưa có quà"): `dsQua()` đọc công tắc MỘT lần và trả thêm `doi_qua_bat`; `loyalty.js:90` đã tách `{ diem, data }` nên thêm `doi_qua_bat` vào câu trả lời quầy; `kh/index.js:471` đổi `...(await doiQua.dsQua())`
  thành tách `{ diem, data }` để App KHÔNG nhận trường mới. Một lần đọc ⇒ không thể ra `data: []` mà `doi_qua_bat: true` (soát: hai lần đọc rời có kẽ hở).
  Thứ tự lỗi ở App: `chanChuaDongY` (`kh/index.js:477`) chạy TRƯỚC `doiQua()` nên khách chưa đồng ý chính sách nhận `CHUA_DONG_Y`, không phải `DOI_QUA_TAT` — hợp đồng v50 đã nói `CHUA_DONG_Y` trả "TRƯỚC mọi bước của cửa"; Ghi chú v57 nhắc lại.
- B: một middleware gắn ba route. Ba chỗ gắn = ba chỗ có thể quên (K4), mà `doiQua()` đã là điểm chung. Loại.
- Ghi chú đua: bật→tắt đúng lúc một lượt đổi đang chạy dở có thể vẫn trọn vẹn lượt đó (kiểm ở đầu hàm, không kiểm lại trong giao dịch). Chép biểu thức vào câu ghi sẽ thành HAI biểu thức (trái "một vị từ") và không đụng tiền / điểm sai — ghi vào CHƯA KIỂM, không vá.

### P2. Quyền chủ quán + nhật ký — `server/routes/settings.js`, `server/utils/nhatKyCaiDat.js` (~7 dòng)
- `settings.js`: nạp `KHOA_DOI_QUA`; thêm cổng `KHOA_DOI_QUA in settings && role !== 'owner'` → 403 `CHI_CHU_QUAN` (cạnh `:210-216`); thêm vào danh sách `khoaSai` ('0' | '1', không thì 400 `CAI_DAT_KHONG_HOP_LE`).
  Cửa ghi khác không có (đã grep ở mục 0) nên không có lối vòng.
- `nhatKyCaiDat.js`: `MAN_THEO_KHOA` thêm `doi_qua_bat` vào nhóm 'App khách hàng' (dòng `:34`) → nhật ký ghi "App khách hàng › doi_qua_bat: 1 → 0"; `KHOI_PHUC_DUOC.cai_dat` thêm đúng khoá này
  (`k.startsWith('flash_') || k === KHOA_DOI_QUA`, nạp `doiQua.js` lười trong hàm — tên khoá một chỗ) — phiếu ghi "khôi phục được". Thêm `TEN_COT.doi_qua_bat: 'cho khách đổi quà'` để nhật ký đọc được (cột này nằm ngoài phép dò T15a, soát đã xác nhận).
  **GIỚI HẠN tìm ra khi soát (cần chủ quán quyết — xem mục 5):** `khoiPhucDuoc` đòi `cu !== null` (`nhatKyCaiDat.js:144`); khoá chưa có dòng thì lần TẮT ĐẦU TIÊN ghi `cu = null` ⇒ dòng đó KHÔNG khôi phục được (từ lần đổi thứ hai trở đi thì được).
  **Lưu ý cho chủ quán:** luật cũ (duyệt 10.12) chỉ cho khôi phục Giờ vàng ở cửa này; phiếu này mở thêm đúng MỘT khoá. Bài `thu_NHATKYCAIDAT1.js` T11g (mục ngoài danh sách phải 400) dùng khoá khác (`gio_hd_*`…) nên vẫn xanh — sẽ chạy lại để chắc.
- B: bỏ phần khôi phục (giữ nhật ký thôi). Ít hơn ~2 dòng nhưng trái nghiệm thu mục 1. Loại, trừ khi chủ quán nói khác.
- C (chỉ nếu chủ quán muốn khôi phục được cả lần tắt đầu): bước nâng cấp `nang_cap/NNN_…` gieo `doi_qua_bat='1'` (INSERT OR IGNORE, khuôn `062_ho_so.js`) — phiếu ghi "Đổi cấu trúc DB: không" nên KHÔNG làm nếu chưa được duyệt.

### P3. Giao diện — `AppKhachHang.jsx` (~12 dòng), `DoiQua.jsx` (~6 dòng), rồi `npm run build`
- `AppKhachHang.jsx`: công tắc đúng khuôn `hoaDon` (HO-SO-2): tải `GET /settings/doi_qua_bat` (404 = BẬT, lỗi mạng = ẩn công tắc, không vẽ sai), `api.put('/settings', …)`; chữ "Cho khách đổi điểm lấy quà (quầy và App)" + một câu giải thích đời thường.
- `DoiQua.jsx`: khi `ds?.doi_qua_bat === false` → thay nút "🎫 Đổi quà" bằng nút mờ kèm câu "Quán đang tạm dừng đổi quà" và không vẽ kho quà; khối "Quà chờ nhận / Đã giao quà" (vẽ trước, độc lập) GIỮ NGUYÊN. Gặp 403 `DOI_QUA_TAT` giữa chừng (tắt sau khi màn đã tải): đi nhánh `baoLoiTu('đổi quà', e)` có sẵn (hiện câu máy chủ + `tai()` làm nút mờ) — KHÔNG thêm lời gọi `baoLoiTu` mới (bài `thu_BAO1a.js` đếm đúng 6 ở file này).
- Giữ nguyên thứ tự `choNhan` → `{mo && (` mà `thu_DOIDIEM1.js` B4f khoá.
- Không đụng `client/src/utils/api.js` (dùng `api.get/put` có sẵn); không thêm `fetch`.

### P4. Hợp đồng — `HOP_DONG_API_KH.md` (~15 dòng)
`PHIEN_BAN` 56 → 57 (TẠM, chat đánh lại lúc gộp): khối máy đọc `ma_loi` thêm `DOI_QUA_TAT`; dòng bảng `GET /qua` và `POST /qua/:id/doi` thêm câu hành vi khi tắt; mục "Mã lỗi" (`:876`, "Đổi quà (v31)") thêm mã;
"### Ghi chú v57"; dòng nhật ký v57. Chỗ phải sửa (đã grep khi soát): `:3` PHIEN_BAN · `:49-50` hai dòng bảng · `:448` ("quà đang bật, rẻ trước" → thêm "công tắc tắt thì `data: []`") · `:454` danh sách lỗi của POST · `:876` mục Mã lỗi · khối máy đọc `ma_loi` (`:956-976`) · nhật ký cuối file ·
Ghi chú v57 (nói thứ tự với `CHUA_DONG_Y`). Không xoá / đổi tên trường nào. KHÔNG thêm ca mới vào `thu_HOPDONG_KH.js` (soát: ca I5 `:380-385` đã quét `doiQua.js` tới `QUA_KHONG_GIAO_DUOC` và so với `ma_loi` + mục chữ Mã lỗi — thiếu mã là đỏ sẵn); chỉ chạy lại bài đó. Vì vậy `cong_cu/thu_HOPDONG_KH.js` không đổi.
Phần cần App KH làm (hiện câu "Quán đang tạm dừng đổi quà" khi nhận `DOI_QUA_TAT`; kho quà rỗng khi tắt) thuộc kho App KH — chỉ ghi trong Ghi chú v57; thư trả `TRA_LOI_POS_*.md` do chat POS soạn (ngoài phạm vi máy).

### P5. Bài thử — `cong_cu/thu_DOIQUATAT1.js` MỚI (~260 dòng; ước nay đã vượt "~250 dòng gồm bài thử" của phiếu — xem mục 5)
Khuôn `thu_HOSO2.js`: `database.js` thật + libsql thật trên kho tạm, app express gắn cửa thật (`kh`, `loyalty`, `settings`), `--may-chu <server>` cho bản sao đột biến. Không gắn vào `npm test` (như `thu_DOIDIEM1` / `thu_HOSO2`) — chạy qua cổng PR `cong.js` + bộ đột biến.
Lý do tạo file MỚI (không thêm ca vào `thu_DOIDIEM1.js`): thêm ca vào bài cũ đang xanh trên gốc đòi mục `## Bài thử cũ sửa` mà phiếu không có (A11).

## 2. Ca thử ↔ Nghiệm thu (đúng chữ phiếu; mỗi ca tách đúng một vế)
| Nghiệm thu | Ca |
|---|---|
| 1. Mặc định BẬT khi chưa đặt khoá | C1: chưa có dòng `doi_qua_bat` → `GET /kh/qua` có quà, đổi 200, `GET /pos/loyalty/qua/:phone` `doi_qua_bat: true` (K5: dữ liệu cũ) |
| 1. Chỉ chủ quán đổi (máy chủ) | C2: quản lý `PUT /settings {doi_qua_bat:'0'}` → 403 `CHI_CHU_QUAN`, khoá không đổi; quản lý gửi kèm khoá khác → 403, khoá khác cũng không ghi; nhân viên → chỉ assert 403 (dừng sớm ở `checkPermission` `auth.js:118` `PERMISSION_DENIED` hoặc `settings.js:168`, không mã `CHI_CHU_QUAN`) · C3: chủ quán '0' → 200; giá trị '2' / 'tat' / true → 400 `CAI_DAT_KHONG_HOP_LE`, không ghi |
| 1. Nhật ký + khôi phục | C4: chủ quán đổi → 1 dòng `pos_nhat_ky_cai_dat` (cua `cai_dat`, khoa `doi_qua_bat`, cũ → mới, man 'App khách hàng', người) · C5: sau lần đổi THỨ HAI (có `cu`), khôi phục (PIN chủ quán + `khoi_phuc_tu`) đưa giá trị về cũ; dòng ĐẦU (cu = null) → 400 `KHONG_KHOI_PHUC_DUOC` (ghi đúng giới hạn, không giấu); khoá ngoài danh sách vẫn 400 |
| 1. Công tắc ở màn Cài đặt | C5b (đọc nguồn `AppKhachHang.jsx` + khoá nhánh vẽ): đúng nhãn "Cho khách đổi điểm lấy quà (quầy và App)"; `api.put('/settings', …doi_qua_bat: bat ? '1' : '0')`; 404 → BẬT; lỗi mạng → không vẽ công tắc |
| 2. Tắt → App `GET /qua` rỗng, giữ `diem` | C6: tắt → `data: []`, `success: true`, `diem` = số điểm thật của khách (so bằng) |
| 2. Tắt → App đổi 403 `DOI_QUA_TAT`, không đổi điểm, không dòng mới | C7: khách ĐÃ đồng ý chính sách, đủ điểm, có quà voucher → `POST /kh/qua/:id/doi` 403, câu đúng "Quán đang tạm dừng đổi quà.", điểm trước = sau, `pos_doi_qua` / `pos_point_transactions` / `pos_voucher_grants` không thêm dòng |
| 2. Tắt → quầy chặn cùng mã | C8: `POST /pos/loyalty/doi-qua` 403 `DOI_QUA_TAT` + CÙNG câu chữ như App (không phải PIN_*: khách chưa nhập PIN cũng 403 đúng mã — chứng minh chặn ĐỨNG TRƯỚC PIN, không tốn lượt PIN) · C9: cửa cũ `POST /pos/loyalty/redeem` (khoá dịch vụ VÀ nhân viên) 403 cùng mã + cùng câu |
| 2. Không đổi / xoá trường (nghiệm thu 4) | C6b: tập khoá của `GET /kh/qua` khi BẬT = khi TẮT (so bằng; App không nhận `doi_qua_bat`) |
| 2. Tắt → quầy ẩn / mờ nút | C10: `GET /pos/loyalty/qua/:phone` trả `doi_qua_bat: false`, `data: []`, `da_doi` y nguyên · C11 (giao diện, khoá nhánh vẽ — K3 BAO-1a): dựng `DoiQua.jsx` như `thu_HANCHO1.js` M2 → khi `false` KHÔNG có nút bấm được "Đổi quà" + có câu "tạm dừng", khi `true`/vắng vẫn có nút; khối "Quà chờ nhận" còn |
| 2. `GET /qua-da-doi` + dùng quà cũ y nguyên | C12: đổi 1 voucher khi BẬT → tắt → `GET /kh/qua-da-doi` bằng đúng lúc trước (so bằng JSON) · C13: voucher đó vẫn `available`, quầy dùng được (cùng đường dùng của DOI-DIEM-1) · C14: quà hiện vật đã đổi → tắt → `giaoQua` (`POST /pos/loyalty/qua-da-doi/:id/giao`) vẫn 200 · C15: phiếu quá hạn khi tắt vẫn được hoàn điểm khi đọc (hoàn ≠ đổi) |
| 3. BẬT lại y như hôm nay | C16: tắt rồi bật → đổi 200 từ App và quầy như cũ, `GET /qua` rẻ-trước (so bằng thứ tự) · `thu_DOIDIEM1.js` chạy lại phải xanh (không sửa nó) |
| 4. Hợp đồng | không thêm ca; chạy lại `thu_HOPDONG_KH.js` (I5 quét `DOI_QUA_TAT` ∈ `ma_loi` + mục chữ Mã lỗi) — đỏ nếu quên sửa `.md` |
| 5. Không đụng tiền / điểm; đối soát | Không thêm dòng tiền / điểm nào ⇒ KHÔNG cần quy tắc đối soát mới (câu phiếu cho phép ghi một câu). C7 + C12 so bằng sổ điểm trước / sau là phép canh "không đổi số điểm nào". |
| 403 giữa chừng ở quầy (tắt sau khi màn đã tải) | C11b: nguồn `DoiQua.jsx` — đường lỗi không phải PIN vào `baoLoiTu('đổi quà', e)` + `tai()` (đã có sẵn, đọc nguồn khoá); nút mờ sau `tai()` do C11 |
| Hai người cùng bấm (bài tiền) | C17: hai `POST /kh/qua/:id/doi` cùng lúc khi tắt → cả hai 403, 0 dòng ghi. Khi BẬT, bấm đôi cùng `ma_bam` đã có ca của DOI-DIEM-1 — không lặp. |

**Luồng hợp lệ phải KHÔNG bị chặn (K5):** BẬT + khách đủ điểm (App và quầy); chưa từng đặt khoá (dữ liệu cũ); đổi công tắc bởi chủ quán; hoàn điểm quà quá hạn khi tắt; giao quà hiện vật đã đổi khi tắt; dùng voucher quà đã đổi khi tắt;
`GET /qua-da-doi`; quầy đọc `GET /loyalty/qua/:phone` khi tắt (để thấy "Quà chờ nhận" và câu tạm dừng); quản lý / nhân viên đổi KHOÁ KHÁC của Cài đặt vẫn được (cổng chỉ gắn khoá này).

## 3. Đường song song đã soát (K4)
- Ba cửa đổi quà → một hàm → một dòng chặn (C7, C8, C9 phủ từng cửa). Nếu sau này có cửa thứ tư gọi `doiQua()` cũng được chặn; cửa KHÔNG gọi `doiQua()` mà trừ điểm kiểu quà: `grep "'redeem'"` ngoài `nang_cap/` → chỉ `doiQua.js:137`.
- Hai đường ĐỌC kho quà (`/kh/qua`, `/loyalty/qua/:phone`) → cùng `dsQua()`.
- `grep -rn "dsQua\|dsQuaDaDoi" server` để chắc không còn nơi đọc kho quà thứ ba (làm lúc sửa, kết quả ghi vào báo cáo "ĐÃ RÀ K4").
- Nhật ký / khôi phục: `settings.js` PUT là cửa ghi duy nhất cho khoá tuỳ ý (mục 0).
- Hợp đồng: câu cùng nghĩa (kho quà rỗng = "chưa có quà") ở `:449-454` — rà cả file khi viết Ghi chú v57.

## 4. Đột biến (`viec/DOI-QUA-TAT-1/dot_bien.py`, khuôn `viec/XOA-TB-1/dot_bien.py`: bản sao thật, mỗi chuỗi khớp đúng số lần, BẮT = thoát ≠ 0 + dòng ✗ đúng ca)
| Tên | Chỗ vá | Ca phải bắt |
|---|---|---|
| BV-CHAN-DOI | bỏ dòng chặn đầu `doiQua()` | C7 / C8 / C9 |
| VS-CHAN-SAU-PIN | chặn đặt SAU kiểm PIN | C8 (khách chưa PIN ⇒ phải 403 `DOI_QUA_TAT`, không `CHUA_CO_PIN`) |
| VS-CHI-CHAN-APP | chỉ chặn ở cửa App (bỏ ở hàm, thêm vào `kh/index.js`) | C8, C9 |
| VS-CHI-CHAN-QUAY | chỉ chặn ở quầy (`loyalty.js` hai cửa), bỏ khỏi hàm — vế "App" phải đỏ | C7 |
| VS-DS-MAT-DIEM | `dsQua` tắt trả `{data: []}` thiếu `diem` | C6 |
| BV-DS-RONG | `dsQua` bỏ nhánh tắt | C6, C10 |
| VS-MAC-DINH-TAT | chưa có dòng → TẮT (`=== '1'` thay `=== '0'`) | C1 (K5) |
| VS-CHAN-GIAO-QUA | `giaoQua` cũng bị chặn | C14 (luồng hợp lệ) |
| BV-QUYEN-CHU | bỏ cổng chủ quán ở `settings.js` | C2 |
| VS-QUYEN-QUAN-LY | cổng cho cả `manager` | C2 |
| BV-QUAY-NUT | `DoiQua.jsx` bỏ nhánh mờ | C11 |
| VS-QUAY-AN-QUA-CHO-NHAN | nhánh tắt cũng giấu "Quà chờ nhận" | C11 (luồng hợp lệ) |
(Soát: 17 → 12 đột biến — bỏ VS-NGUONG-LOI, VS-CHAN-HOAN, VS-CHAN-DA-DOI, BV-KIEM-GIA-TRI, BV-NHAT-KY-MAN, BV-QUAY-CO; ca C3 / C4 / C10 / C12 / C15 vẫn có trong bài, chỉ không có đột biến riêng — nói rõ ở báo cáo.)
Đột biến đụng `DoiQua.jsx` cần bản sao có cả `client/src/` (khuôn `viec/DOI-DIEM-1/dot_bien.py`, không phải khuôn XOA-TB-1 chỉ chép `server/`); bài đọc `client/src` qua `--may-chu/../client/src`.
Mỗi tên dùng NGUYÊN chuỗi, có đối chứng (bản chưa đột biến xanh), bài sập ≠ BẮT (K3). Chạy `python3 viec/HOC-2b/kiem_neo.py` trên gốc và HEAD để chắc neo không chết.

## 5. Ngân sách và câu hỏi
- Code chạy thật ≈ 14 (doiQua) + 7 (settings + nhật ký) + 18 (client) + 3 (loyalty) ≈ **42 dòng**; hợp đồng ≈ 15 dòng; bài thử mới ≈ 270 dòng; đột biến ≈ 50 dòng (12 tên). **Tổng vượt "~250" của phiếu** (phần lớn là bài thử + đột biến mà phiếu
  bắt buộc "đột biến cho từng vế"). Không có phương án ngắn hơn mà vẫn đủ ca: dùng chung khung với `thu_DOIDIEM1.js` đòi sửa bài cũ. Xin chủ quán / chat soát chấp nhận con số này.
- Câu cần chủ quán xác nhận (mình đề xuất sẵn, chỉ cần gật): (1) mở thêm khôi phục cho đúng khoá `doi_qua_bat` (đề xuất: CÓ, theo phiếu) — **nhưng lần tắt ĐẦU TIÊN không khôi phục được** (chưa có giá trị cũ); đề xuất: chấp nhận giới hạn này (bật lại chỉ cần một cú bấm công tắc), KHÔNG gieo dòng mặc định vì phiếu ghi "không đổi cấu trúc DB" — nếu muốn khôi phục được cả lần đầu thì phải mở thêm bước nâng cấp (phương án C ở P2); (2) tên khoá `doi_qua_bat` (theo khuôn `the_vi_bat`).
- `kiem_tra_truoc_khi_giao.js`: KHÔNG sửa; `NGUONG_FETCH` không đổi (không thêm `fetch`).
- Soát bảo mật: phiếu có `## Soát bảo mật: có` → sau khi code xong chạy `/soat-bao-mat` (bước 8b).

## 6. Phát hiện (ghi, không sửa) và CHƯA KIỂM dự kiến
- `POST /backup/restore` (`backup.js:515-519`) xoá rồi chèn lại cả bảng `pos_settings` nên có thể lật công tắc; chỉ chủ quán làm được và đã ghi nhật ký `khoi_phuc_sao_luu` ⇒ không chặn.
- `ban_mau_pos/DAC_TA.md` không nhắc đổi quà; `DAC_TA_BAN_HANG_2410.md:43,57` và `demo_2410/logic_ban_hang.js:369` có chữ "đổi quà" chỉ ở dòng điểm hiển thị — không đụng bản vẽ; code thật không có đường đổi quà ở màn Bán hàng.
- CHƯA KIỂM: (a) lượt đổi đang chạy đúng lúc chủ quán tắt vẫn có thể hoàn tất (kiểm ở đầu hàm); (b) bấm đôi cùng `ma_bam` khi vừa tắt: lần hai nhận `DOI_QUA_TAT` thay vì `DA_DOI_ROI` — App báo "tạm dừng" dù lần một đã ghi (xem "Quà đã đổi"); (c) không thử tay trên điện thoại — bước 1–3 thao tác cho chủ quán sẽ ghi ở báo cáo.
- Cổng tĩnh của `kiem_tra_truoc_khi_giao.js` cần tránh khi viết: không ghi số dòng trong chú thích (E15); không `.every(async …)` trong `thu_*.js`; chú thích cuối dòng không chứa `tên: ` kèm `await` / `?.` / `=>` — đặt chú thích trên dòng riêng; `DoiQua.jsx` dùng `=== false` (không `!ds.doi_qua_bat`, kẻo `thu_HANCHO1.js` M2 gãy).
- Sau mọi sửa `.jsx`: `npm run build` rồi commit `client/dist` (kiểm `--day-du`).
