# CAN-DUYET-2 — kế hoạch (CHỜ DUYỆT)

## 0. Nói ngắn cho chủ quán
Hôm nay ba việc **chỉnh số dư ví tay · cấp / thu hồi hạng Kim Cương · huỷ gift card** chỉ làm được khi bạn đứng ở quầy gõ PIN. Sau việc này:
nhân viên / quản lý bấm đúng nút cũ, điền như cũ, bấm **"Gửi chủ quán duyệt"** → yêu cầu hiện ở **Việc › Cần duyệt** trên điện thoại bạn →
bạn bấm **Duyệt** (gõ PIN) → máy chủ làm đúng việc đó, đúng một lần. Bạn ở quầy vẫn làm thẳng bằng PIN như hôm nay.
**Bạn cần làm:** đọc 7 câu hỏi ở mục 8 — mỗi câu mình đã ghi đề xuất, bạn chỉ cần trả "đồng ý hết" hoặc sửa câu nào khác.

## 1. Code thật đã đọc (lượt này, nhánh `viec/CAN-DUYET-2` @ `4d9c40b`)
| Chỗ | Hành vi hôm nay |
|---|---|
| `server/routes/wallets.js:231–266` POST `/adjust` | `checkPermission('adjust_balance')` (mặc định chỉ owner — `server/database.js:1072/1085/1099`) → kiểm SĐT, số ≠ 0, lý do ≥ 3 ký tự → `kiemPinChuQuan` (ngoài giao dịch) → `motLan` (chống bấm trùng) → `ghiVi(loai 'adjust', khongAm khi âm)`; thiếu → 400 `SO_DU_KHONG_DU` |
| `server/routes/membership.js:94–100` `docYeuCau` · `:103–120` `/cap` · `:123–138` `/thu-hoi` | `checkPermission('cap_hang')` → hạng phải `cach_co = 'chi_cap'` đang bật → số tháng 1–60 / null → PIN → `ghiDong` → `ghiDongThe(tx,…)` (`:73`, đã export). Thu hồi: phải đang giữ hạng còn hạn (`hanCacHang`) |
| `server/routes/gift-card.js:22` `chiChuQuan` · `:141–152` `/:id/huy` | chỉ owner → lý do 1–200 ký tự → PIN → `G.giaoDich(G.huyThe)` (`server/utils/giftCard.js:177`: chỉ thẻ chưa nhập · chưa huỷ · còn hạn, câu ghi có điều kiện + `changes`) |
| `server/viec/tinh.js:7–10` `LOAI` · `:13` `AI_DUYET` · `:21–33` `gopCaiDat` · `:36–58` `kiemCaiDat` · `:61` `duocDuyet` | 2 loại `in_gift`, `phieu_kho`; cài đặt đè mặc định; quản lý duyệt khi `ai_duyet = 'ql'` |
| `server/viec/duLieu.js:54–69` `xinIn` · `:75–88` `kiemDuyet` · `:91–95` `chot` · `:101–113` `duyet` · `:142–158` `hop` · `:164–178` `tomTat` | một thẻ một yêu cầu chờ (`ON CONFLICT DO NOTHING` trên `ux_yeu_cau_cho`); chốt có điều kiện `trang_thai='cho' AND het_han > ? AND nguoi_xin <> ?` + `changes === 1`; **`hop` đọc thẻ gift cho MỌI dòng chờ (`:148`)**, **`tomTat` chỉ lấy `loai = 'in_gift'` (`:170`, `:173–175`)** |
| `server/viec/duong.js:47–50` `xacNhan` · `:52–56` POST `/yeu-cau` · `:60–68` duyệt | chủ quán PIN, quản lý mật khẩu đăng nhập; kiểm trước NGOÀI giao dịch rồi chạy lại TRONG giao dịch |
| `server/nang_cap/067_viec_duyet.js:14–32` | `pos_yeu_cau.doi_tuong_id INTEGER NOT NULL`, `ux_yeu_cau_cho ON (loai, doi_tuong_id) WHERE trang_thai='cho'`; **không có cột chứa dữ liệu yêu cầu** (số tiền, hạng, số tháng) |
| `server/utils/amThanh.js:29–37` `VIEC` | mỗi `LOAI.am` một dòng tiếng; `cong_cu/thu_AMTHANH1.js:327–328` khoá ĐÚNG danh sách 6 việc |
| `client/src/components/ViKhach.jsx:104` · `CapHang.jsx:50` · `GiftCardKhach.jsx:112` | nút Điều chỉnh chỉ khi `hasPermission('adjust_balance')`; khối Cấp hạng chỉ khi `coQuyen` (= `cap_hang`, `Customers.jsx:485`); nút Huỷ mã chỉ `laChu` |
| `client/src/pages/Viec/HopDuyet.jsx:93–97, 122` · `CaiDatViec.jsx:77–86` | thẻ trong hộp viết cứng "phiếu gift card ••••"; màn cài đặt tự vẽ theo `du.loai` |

## 2. Thiết kế (phương án A / B cho từng phần — chọn in đậm)

### P1. Lưu dữ liệu yêu cầu + "mỗi đối tượng một yêu cầu chờ"
Ví và hạng gắn với **SĐT khách** (khách có thể chỉ có ở SX — `membership.js:93`), không có số id ổn định; `doi_tuong_id` là số nguyên NOT NULL.
- **A (chọn):** bước nâng cấp mới `server/nang_cap/076_yeu_cau_du_lieu.js` (số tạm — đổi lúc gộp nếu HUY-LIEN-2 lấy 076): `ALTER TABLE pos_yeu_cau ADD
  COLUMN du_lieu TEXT` (JSON: số tiền / tên khách / số dư lúc xin · hạng / số tháng / cấp hay thu hồi / hạn lúc xin) + `CREATE UNIQUE INDEX
  ux_yeu_cau_cho_sdt ON pos_yeu_cau(loai, khach_sdt) WHERE trang_thai='cho' AND loai IN ('chinh_vi','kim_cuong')`. Loại theo SĐT ghi
  `doi_tuong_id = (SELECT COALESCE(MAX(id),0)+1 FROM pos_yeu_cau)` trong giao dịch ghi (khoá độc quyền → không trùng nên không đụng
  `ux_yeu_cau_cho`). `huy_gift` dùng `doi_tuong_id = id thẻ` như `in_gift`. ~18 dòng. Rủi ro: `IN (…)` viết tên loại trong chỉ mục — thêm loại
  theo SĐT sau này phải thêm bước nâng cấp.
- B: `doi_tuong_id = Number(SĐT)` (mất số 0 đầu; "0912…" và "912…" đụng nhau → chặn oan / đọc lại sai yêu cầu). ~6 dòng, không cần chỉ mục
  mới nhưng vẫn cần cột `du_lieu`. Bỏ vì đụng nhau âm thầm (K3).

### P2. Ba loại mới + khoá Kim Cương (`server/viec/tinh.js`)
- **A (chọn):** thêm 3 dòng `LOAI` (`chinh_vi`, `kim_cuong` với `khoaAiDuyet: 'chu'`, `huy_gift`), mặc định `ai_duyet 'chu'`, `het_han_phut` (câu Q3),
  `de_biet` (câu Q4). `gopCaiDat`: loại có `khoaAiDuyet` luôn trả giá trị khoá (dòng CSDL cũ / sửa tay bị bỏ qua). `kiemCaiDat`: đổi `ai_duyet`
  của loại khoá sang khác → 400 `CAI_DAT_KHONG_HOP_LE` "Kim Cương chỉ chủ quán duyệt". Thêm hàm thuần `moTa(y)` (lời một dòng cho hộp: "Ví
  0912…: +10.000đ — lý do", "Cấp Kim Cương 3 tháng cho 0912…", "Huỷ gift card ••••1234 — lý do") và `cachLam(vaiTro, coQuyen, cd)` (mục P4).
  ~30 dòng. Rủi ro thấp.
- B: khoá ở route `PUT /cai-dat` thay vì `tinh.js` — hai chỗ (đọc và ghi) lệch nhau được → bỏ (K4: một vị từ).

### P3. Xin và duyệt — dùng máy có sẵn (`server/viec/duLieu.js`, `duong.js`)
- **A (chọn):** `POST /viec/yeu-cau` nhận thêm `loai` (không gửi = `in_gift` → đường in gift y nguyên). Ba loại mới đi chung hàm `xinViec(tx, …)`:
  1. kiểm dữ liệu bằng **CHÍNH hàm kiểm của route cũ** (tách ra, xem P5) → sai → 400 cùng mã lỗi route cũ;
  2. kiểm trạng thái hiện tại (âm quá số dư khả dụng → `SO_DU_KHONG_DU`; thu hồi mà khách không giữ hạng → `KHONG_CO_HANG_DE_THU_HOI`; thẻ
     không còn "chưa nhập" → mã lỗi của `huyThe`);
  3. người xin **tự làm thẳng được** (chủ quán; quản lý khi loại cài "Quản lý hoặc chủ quán") → 409 `TU_LAM_DUOC` (khuôn `TU_IN_DUOC`);
  4. `INSERT … ON CONFLICT DO NOTHING` rồi đọc lại yêu cầu đang chờ (bấm hai lần / hai người cùng xin → một yêu cầu, `moi: false`).
  Duyệt: `duLieu.duyet` giữ nguyên bước `kiemDuyet` → `chot` (câu ghi có điều kiện + `changes`), rồi **rẽ theo loại** gọi hàm thật trong CÙNG
  giao dịch; hàm thật báo lỗi → rollback cả chốt (yêu cầu vẫn chờ — khuôn `in_gift` hôm nay; xem Q5):
  - `chinh_vi`: số dư lúc này ≠ số dư lúc xin → 409 `SO_DU_DA_DOI` "Số dư lúc xin X, nay Y — xin lại"; rồi `chinhVi(tx, …)` (P5) — âm quá khả
    dụng → 400 `SO_DU_KHONG_DU`.
  - `kim_cuong`: hạng không còn "chỉ cấp" đang bật → 400 `HANG_KHONG_PHAI_CHI_CAP`; hạn hạng của khách lúc này ≠ lúc xin → 409 `HANG_DA_DOI`
    "Khách đã có / mất hạng từ lúc xin"; thu hồi mà không còn giữ → `KHONG_CO_HANG_DE_THU_HOI`; rồi `ghiDongThe(tx, …)` (đã export).
  - `huy_gift`: `G.huyThe(tx, …)` — thẻ đã nhập / huỷ / hết hạn → lỗi của chính nó.
  Người ghi sổ (`created_by` ví · `created_by` sổ thẻ · `huy_boi`) = **người duyệt**; ghi chú ví / lý do huỷ thêm đuôi " · xin: <người xin>, yêu
  cầu #<id>"; dòng `pos_yeu_cau` giữ cả `nguoi_xin` + `nguoi_xu_ly` (câu Q6).
  Sửa kèm hai đường song song (K4): `hop` chỉ đọc thẻ gift cho dòng `in_gift`/`huy_gift`, mọi dòng có `mo_ta`; `tomTat` lấy id chờ của **mọi loại**
  người hỏi duyệt được (hôm nay chỉ `in_gift` → loại mới không kêu, không có số) và "ℹ để biết" theo từng loại bật `de_biet`. ~95 dòng.
- B: ba route mới riêng (`/viec/xin-vi`, `/xin-hang`, `/xin-huy`) + ba hàm duyệt riêng — chép ba lần khuôn xin / chốt → ~160 dòng, ba chỗ lệch
  nhau. Bỏ.

### P4. Quản lý làm thẳng khi cài "Quản lý hoặc chủ quán" (C3)
- **A (chọn):** file mới `server/viec/lamThang.js` (~30 dòng, chỉ `require` database / tinh / middleware / utils — tránh vòng nạp với
  `routes/wallets.js`): middleware `congLamThang(loai, quyen)` thay `checkPermission(quyen)` / `chiChuQuan` ở 4 route cũ:
  quản lý + loại cài `ql` → cho qua, xác nhận bằng **mật khẩu đăng nhập** (`soMatKhauNhanVien`, cùng bộ đếm sai như khi duyệt); còn lại → **đúng
  cổng cũ** (`checkPermission` / chỉ owner) + PIN chủ quán. `xacNhan` của `duong.js` dời về đây dùng chung (một chỗ). Vị từ `tinh.cachLam` dùng
  chung cho cổng này, cho bước 3 của xin (`TU_LAM_DUOC`) và cho `GET /viec/tom-tat` trả `cach_lam: { chinh_vi: 'pin'|'mat_khau'|'xin', … }` để
  màn biết hiện nút nào (MỘT vị từ — K4/BAN-HANG-1). Kim Cương khoá `chu` → không bao giờ `mat_khau`.
- B: quản lý tự xin rồi người khác duyệt — một quán một quản lý thì kẹt (luật `TU_DUYET` cấm tự duyệt). Bỏ.

### P5. Gom về hàm chung (mỗi chỗ gọi là chỗ vá — K4)
- `wallets.js`: tách `kiemChinhVi(body) → { phone, soTien, lyDo, ten } | { loi }` và `chinhVi(tx, { phone, ten, soTien, lyDo, nguoi }) → { sau } | { loi }`
  (đúng tham số `ghiVi` hôm nay: `total_topup`/`total_spent`, `khongAm` khi âm). Route `/adjust` gọi hai hàm này trong `motLan` như cũ. ~+12 dòng.
- `membership.js`: `docYeuCau(b)` nhận thêm `q` (database hoặc tx) + tách `kiemSoThang(b)`; xin và duyệt gọi lại. ~+8 dòng.
- `gift-card.js`: tách `kiemLyDoHuy(b)` (1–200 ký tự). ~+3 dòng.

### P6. Màn hình (`client/src/`)
- **A (chọn):** `ViKhach.jsx` — nút "Điều chỉnh" hiện cho người xem được ví (như hôm nay `view_customer_balance`), hộp nhập GIỮ nguyên; nút cuối
  theo `cach_lam`: `pin` → ô PIN (như cũ) · `mat_khau` → ô mật khẩu · `xin` → **"Gửi chủ quán duyệt"** (`viecApi.xin`). Người có quyền
  `adjust_balance` nhưng không phải chủ quán: thấy cả ô PIN lẫn nút Gửi. `CapHang.jsx` (khối cấp hiện cho mọi người, ô PIN chỉ khi `pin`),
  `GiftCardKhach.jsx` (nút Huỷ mã cho mọi người còn thẻ "chưa nhập") cùng khuôn. Ô mật khẩu dùng lại `HoiPin` (thêm tham số `kieu`, mặc định
  PIN — chỗ gọi cũ không đổi). `HopDuyet.jsx`: thẻ chờ và dòng "Đã xử lý" của loại mới hiện `mo_ta`; câu "Đã duyệt" theo loại (gift vẫn "trạm in…").
  `CaiDatViec.jsx`: ô "Ai duyệt" của loại có `khoaAiDuyet` khoá cứng + chữ "Chỉ chủ quán (cố định)". `api.js`: `viecApi.xin(loai, du)`.
  Trạng thái "đã gửi, đang chờ chủ quán" hiện ngay dưới nút (từ kết quả xin; bấm lại → máy chủ trả yêu cầu cũ). ~110 dòng.
- B: một màn "Xin duyệt" riêng ở mục Việc — sai C2 ("bấm đúng nút cũ"). Bỏ.

### P7. Âm thanh
- **A (chọn):** MỘT dòng mới `{ ma: 'duyet_tien', ten: 'Cần duyệt: ví, hạng, huỷ gift card' }` trong `utils/amThanh.js`; ba loại mới `am:
  'duyet_tien'`. Sửa danh sách trắng `thu_AMTHANH1.js:327–328` thêm đúng mã đó (luật 6.7, vẫn so BẰNG).
- B: ba dòng tiếng riêng — thêm 2 dòng, chủ quán chỉnh 3 chỗ. Bỏ trừ khi bạn muốn (Q7).

**Ước lượng:** máy chủ ~195 dòng + màn ~110 = ~305 (ngân sách ~300). Thử ~480 dòng (ngân sách ~500).

## 3. Ca thử — ánh xạ 1-1 mục Nghiệm thu (bài mới `cong_cu/thu_CANDUYET2.js`, khuôn `thu_VIECDUYET1.js`: libsql thật trên kho tạm, không Chromium)
Phần **[T] tĩnh** (đọc nguồn, đỏ trên gốc — cổng GitHub không Chromium) + phần **máy chủ thật**. Mỗi mục in `✓/✗`, dòng tổng.

| Nghiệm thu | Ca |
|---|---|
| **C1** | C1a `LOAI` có đúng 5 loại (danh sách trắng, so BẰNG) · C1b mặc định ba loại mới `ai_duyet 'chu'` (ca KHÔNG có dòng CSDL) · C1c chủ quán + PIN đổi `chinh_vi`/`huy_gift` sang `ql` → 200, đọc lại `ql` · C1d đổi `kim_cuong` sang `ql` → 400, đọc lại vẫn `chu` · C1e chèn tay dòng CSDL `kim_cuong ai_duyet='ql'` → `GET /cai-dat` vẫn `chu`, quản lý duyệt vẫn 403 · C1f [T] `CaiDatViec.jsx` khoá ô theo `khoaAiDuyet` |
| **C2 xin** | mỗi loại: nhân viên xin → 200, `moi:true`, `du_lieu` đúng, ví / sổ thẻ / thẻ CHƯA đổi · bấm lần hai → cùng id, `moi:false` · **hai người cùng xin** (`Promise.all`) → một dòng chờ · khách khác → dòng riêng (không chặn oan) · dữ liệu sai (số 0, lý do 2 ký tự, hạng không "chỉ cấp", số tháng 61, lý do huỷ 201 ký tự) → 400 đúng mã route cũ · chủ quán xin → 409 `TU_LAM_DUOC` · quản lý khi `ql` xin → 409 `TU_LAM_DUOC` |
| **C2 duyệt** | mỗi loại: chủ quán + PIN duyệt → đúng MỘT lần ghi (ví +10.000 một dòng 'adjust', `created_by` = người duyệt, ghi chú có người xin; sổ thẻ một dòng 'cap'/'thu_hoi'; thẻ `huy_luc` có, `huy_boi` = người duyệt) · **hai người cùng duyệt** + **cùng người bấm hai lần** (`Promise.all`) → một 200, một 409, sổ đúng một dòng · duyệt + từ chối cùng lúc → chỉ một thắng |
| **C2 kiểm lúc duyệt** | ví: có đơn trả ví sau lúc xin → 409 `SO_DU_DA_DOI`, ví không đổi, yêu cầu vẫn chờ · ví âm: khả dụng giảm dưới số trừ → `SO_DU_KHONG_DU` · hạng: cấp khi khách đã được cấp sau lúc xin → 409 `HANG_DA_DOI`; thu hồi khi đã bị thu hồi → `KHONG_CO_HANG_DE_THU_HOI` · gift: thẻ đã nhập vào ví sau lúc xin → `GIFT_DA_NHAP`, thẻ không đổi |
| **C2 từ chối** | mỗi loại: từ chối có lý do → 200, ví / sổ / thẻ KHÔNG đổi (đếm dòng trước = sau) · sau từ chối xin lại được (khoá một-yêu-cầu-chờ nhả) · hết hạn → nhả, duyệt → 409 `YEU_CAU_HET_HAN` |
| **C3** | chủ quán `/adjust` `/cap` `/thu-hoi` `/huy` + PIN → 200 như cũ (K5) · quản lý khi `ql`: `/adjust` + mật khẩu đúng → 200; mật khẩu sai → 400 `MAT_KHAU_SAI`; KHÔNG kèm mật khẩu → không ghi · quản lý khi `chu` → 403 như cũ · `GET /viec/tom-tat` trả `cach_lam` đúng cho owner / ql-`ql` / ql-`chu` / nhân viên |
| **C4** | quản lý duyệt khi loại "Chỉ chủ quán" → 403 `CAN_CHU_QUAN` (cả ba loại) · Kim Cương không đổi được sang `ql` (C1d/C1e) · nhân viên gửi thẳng route cũ → 403 như cũ (`/adjust`, `/cap`, `/huy`) · nhân viên có quyền `adjust_balance` + PIN đúng → 200 (K5, luồng cũ) · người xin tự duyệt → 403 `TU_DUYET` · [T] `ViKhach.jsx` / `CapHang.jsx` / `GiftCardKhach.jsx` có nút "Gửi chủ quán duyệt" gọi `viecApi.xin`, `HopDuyet.jsx` vẽ `mo_ta` |
| **C4 đường song song (K4)** | `tomTat`: quản lý được duyệt thấy id yêu cầu ví trong `cho_ids` (hôm nay chỉ in_gift) · `hop` không gãy khi có dòng loại mới (không đọc thẻ gift theo id SĐT) · đường `in_gift` y nguyên: chạy lại `thu_VIECDUYET1.js` xanh · `/reconcile` không đổi |
| **C4 đột biến** | `viec/CAN-DUYET-2/dot_bien.py`, mỗi vế một tên, có đối chứng (bản chưa đột biến xanh): `BV-KHOA-KC-GOP` (gopCaiDat bỏ khoá) · `BV-KHOA-KC-KIEM` (kiemCaiDat nhận `ql`) · `VS-CHOT-SAU` (gọi hàm thật TRƯỚC chốt) · `BV-CHOT-DK` (bỏ `AND trang_thai='cho'` trong chốt — dùng chung) · `BV-SO-DU-DOI` · `BV-HANG-DOI` · `VS-NGUOI-GHI` (ghi người xin làm `created_by`) · `BV-MOT-CHO-SDT` (bỏ chỉ mục SĐT) · `VS-LAM-THANG-CHU` (quản lý làm thẳng cả khi `chu`) · `BV-CONG-CU` (cổng cũ bỏ `checkPermission`) · `BV-TU-LAM` (bỏ `TU_LAM_DUOC`) · `BV-TOMTAT-LOAI` (tomTat về chỉ in_gift) · `VS-XIN-KIEM` (xin không gọi hàm kiểm route cũ) · `BV-NUT-GUI` (màn bỏ nút Gửi) |
| **C5** | thử tay của chủ quán (ghi ở báo cáo): quản lý chỉnh ví +10.000đ → Gửi → chủ quán Việc › Cần duyệt → Duyệt → ví +10.000đ, một dòng |

Bài cũ phải sửa (bài sửa thường — đỏ trên gốc / danh sách trắng): `thu_AMTHANH1.js` (thêm `duyet_tien`), `thu_VIECDUYET1.js` nếu có ca khoá danh
sách loại (sẽ chạy bản GỐC trên code mới trước khi xếp — luật 6.9), `thu_TIENKHOA2.js` A2i nếu dạng gọi `walletsApi.adjust` trong `ViKhach.jsx` đổi.
`thu_HANG1.js`, `thu_QUATANG1.js` chạy lại phải xanh KHÔNG sửa (đường cũ giữ nguyên = K5).

## 4. Luồng hợp lệ phải KHÔNG bị chặn (K5)
Chủ quán làm thẳng ba việc bằng PIN · nhân viên được chủ quán cấp `adjust_balance` / `cap_hang` làm thẳng bằng PIN · `motLan` chống bấm trùng ở
`/adjust` · xin / duyệt in gift card · phiếu kho chờ duyệt · đối soát `/reconcile` · ví chưa có dòng (khách mới) xin cộng tiền → duyệt tạo ví như
`ghiVi` hôm nay · khách chỉ có ở SX xin cấp hạng · hai khách khác nhau cùng có yêu cầu chờ.

## 5. Không làm
Cài đặt / khoá sao lưu / khoá trạm (giữ chủ quán + PIN) · luật tiền của ba việc (số, lý do, khả dụng, hạn hạng) · `in_gift` / `phieu_kho` · `huy_hoan_ngoai_may`.

## 6. Bảo mật
Xin: mọi nhân viên đã đăng nhập (khuôn `in_gift`) — xin không đổi tiền. Duyệt: `kiemDuyet` (vai trò + cài đặt MỖI lần) + PIN / mật khẩu. `du_lieu`
chỉ máy chủ ghi từ dữ liệu ĐÃ kiểm, không nhận nguyên thân yêu cầu. Hộp Cần duyệt chỉ chủ / quản lý xem (đã vậy) — `mo_ta` có SĐT + số tiền,
không giá vốn / mã gift đầy đủ. `/soat-bao-mat` có trong phiếu → chạy.

## 7. Rủi ro
- Vòng nạp `wallets.js ↔ server/viec/*` → `lamThang.js` không `require` route nào (kiểm bằng bài thử nạp máy chủ thật).
- Đơn bán trả ví làm số dư đổi giữa lúc xin và lúc duyệt → yêu cầu ví bị từ chối duyệt nhiều (theo đúng phiếu — câu Q2).
- Gộp với HUY-LIEN-2 (thêm loại `huy_hoan_ngoai_may`): xung đột chắc chắn ở `tinh.js LOAI`, có thể ở `tomTat`/`hop`/`amThanh.js`/số bước nâng cấp.

## 8. Câu hỏi cho chủ quán (đề xuất sẵn — trả "đồng ý hết" là đủ)
- **Q1 · Ai được bấm "Gửi chủ quán duyệt"?** Đề xuất: **mọi nhân viên đã đăng nhập** (như xin in lại gift card); ví thì người thấy được ví khách.
  Người được bạn cấp quyền chỉnh ví / cấp hạng vẫn làm thẳng bằng PIN của bạn như hôm nay.
- **Q2 · Số dư ví đổi giữa lúc xin và lúc duyệt** (khách vừa mua bằng ví): phiếu ghi "từ chối duyệt". Đề xuất: **làm đúng phiếu** — máy báo "Số dư
  lúc xin 50.000đ, nay 20.000đ — xin lại", yêu cầu giữ nguyên để bạn bấm Từ chối. (Cách khác: vẫn cộng / trừ đúng số tiền xin, chỉ chặn khi trừ
  quá số dư.)
- **Q3 · Yêu cầu tự hết hạn sau bao lâu?** Đề xuất: **240 phút** (mức tối đa hiện có), đổi được 5–240 ở Cài đặt việc. Gift in lại vẫn 30 phút.
- **Q4 · "Để biết" (ℹ báo bạn khi quản lý đã duyệt):** đề xuất bật cho ví và huỷ gift, tắt cho Kim Cương (chỉ bạn duyệt).
- **Q5 · Lúc duyệt mà dữ liệu đã đổi** (thẻ đã nhập, khách đã có hạng): đề xuất **yêu cầu vẫn chờ, bạn bấm Từ chối** — cùng cách gift in lại hôm nay.
- **Q6 · Sổ ví / sổ thẻ ghi tên ai?** Đề xuất: **người duyệt** (người cho phép tiền ra / vào), ghi chú thêm "xin: <tên>, yêu cầu #n"; hộp Cần
  duyệt giữ cả hai tên.
- **Q7 · Tên và tiếng:** đề xuất loại tên **"Cấp / thu hồi hạng chỉ cấp (Kim Cương)"** (luật hạng do bạn cài — không viết cứng tên hạng vào
  luật; mã nội bộ vẫn `kim_cuong`), và **một tiếng chung** "Cần duyệt: ví, hạng, huỷ gift card".
- **Xác nhận C3 (phiếu dặn):** quản lý khi loại cài "Quản lý hoặc chủ quán" làm thẳng bằng **mật khẩu đăng nhập của mình** (như khi duyệt ở Cần
  duyệt), không cần PIN của bạn, không cần thêm quyền ở "Ai được làm gì".

## 9. Ghép main
Phiếu dặn ghép main nếu HUY-LIEN-2 đã gộp: máy không kiểm được (người gác chặn fetch main / ls-remote / gh — `trang_thai.md`) và máy cấm `git
merge`. Đề xuất: chat / chủ quán xem GitHub; đã gộp thì ghép main vào `viec/CAN-DUYET-2` trước khi duyệt kế hoạch, máy làm tiếp trên nền đó (loại
mới xếp cùng khuôn `huy_hoan_ngoai_may`, số bước nâng cấp lấy số kế tiếp).
