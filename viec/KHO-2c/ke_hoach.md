# KHO-2c — kế hoạch: sửa phiếu nhận (và phiếu làm thành phẩm) khi lô đã bị dùng bớt

**Tóm tắt lời thường.** Hôm nay sửa một phiếu nhận = huỷ phiếu cũ + làm phiếu mới với lô MỚI đủ số. Phần hàng đã dùng từ lô cũ vẫn "dính" ở lô cũ
(đã thuộc phiếu huỷ) → lô mới hiện đủ số dù thật ra đã dùng bớt; với thành phẩm còn tệ hơn nên máy đang CHẶN hẳn (409 `LO_DA_BI_TRU`).
Mình đề xuất: khi sửa, máy **thêm** hai dòng "chuyển phần đã dùng" vào phiếu mới — một dòng bù lô cũ về 0, một dòng trừ đúng phần đã dùng khỏi lô mới.
Không sửa / xoá dòng sổ cũ nào (sổ chỉ thêm). Kết quả: **còn lại = số mới − phần đã dùng**, cả ở tổng tồn lẫn từng lô; số mới nhỏ hơn phần đã dùng thì báo
"đã dùng X"; lô đã dùng thì không huỷ được phiếu.

## 0. Code đã đọc trong lượt này (HEAD `0bbbfc7`)
- `server/kho/duong.js` 357–392: `capNhatGiaPhieu`, `POST /phieu/:id/huy` (CHU_QUAN + lý do → `duLieu.huyPhieu`), `POST /phieu/:id/sua`: PX → `duLieu.suaPhieu`;
  DH/PN/PS → `duLieu.huyPhieu` rồi `TAO[loai]` (PN giữ `lucLo` = giờ nhận thật của lô cũ, `ep: true`, phiếu mới tự duyệt).
- `server/kho/duLieu.js` 121–124 `conLaiTheoLo` (còn của lô = Σ dòng phiếu đã duyệt có `lo_id` = lô); 126 `COT_TON_NL` (tồn nguyên liệu = Σ dòng theo
  `nguyen_lieu_id`); 297–298 `loThanhPhamDaBiTru` (chỉ lô THÀNH PHẨM, chỉ "có dòng khác"); 301–312 `huyPhieu`; 315–320 `suaPhieu`; 386–389 `docPhieu`;
  426–454 `docPhieuNhap` (trả MỌI dòng của phiếu).
- `server/kho/nhapHang.js` 52–95: `taoPhieuNhan` (PN luôn tự duyệt, mỗi dòng một lô `ghiKhoNhan`, rồi `loNguyenLieu.capNhatGiaHan` — KHO-THE-1 1A).
- `server/kho/kiemKe.js` 100–125: kiểm kê THỪA tạo lô MỚI (`INSERT INTO kho_lo` dòng 113); kiểm kê THIẾU trừ lô có sẵn (dòng âm). → dòng của phiếu khác
  trên một lô luôn ≤ 0 (trừ dòng "chuyển" mới của việc này — xem §2).
- `server/kho/banHang.js` 136–143 `huyPhieuBan`: huỷ đơn bán đổi thẳng trạng thái phiếu PS bán — KHÔNG qua `huyPhieu`.
- `server/kho/loNguyenLieu.js` 48–50, 70–90; `theNguyenLieu.js` 37–39 (lịch sử thẻ nhóm theo phiếu, Σ dòng); `haoHut.js` 15 `LOAI_DUNG = ('ban','xuat')`;
  `duLieu.js` 472 `dsPhieu` (`loai IN ('dat','nhap','phat_sinh','kiem_ke')`); `viec.js` 122 (`loai IN ('thanh_pham','nhap','phat_sinh')`).
- `server/nang_cap/002_kho_pha_che.js` 5: cột `kho_phieu_dong.loai` KHÔNG có CHECK → thêm loại dòng mới không cần bước nâng cấp.
- `server/database.js` 1744: giao dịch = `BEGIN IMMEDIATE` (khoá ghi độc quyền) → sửa và xuất cùng lúc chạy LẦN LƯỢT, không xen.
- `client/src/pages/Kho/XemPhieu.jsx` 103–110 `thanSua` (PN gửi lại `don_gia`, `han_dung` CŨ — màn chỉ có ô số lượng), 146–154 `huy` / `luuSua`, 249–262 form sửa, 276–281 nút Sửa / Huỷ.
- Bài thử đang có: `cong_cu/thu_KHO2b.js` E6 (dòng 456–464: sửa / huỷ phiếu xuất có thành phẩm đã bị trừ → 409) và F6 (dòng 492–494: huỷ phiếu nhận lô đã
  bị trừ → 200, "không lỗi"); `cong_cu/thu_KHOTHE1.js` A5 (sửa / huỷ phiếu nhận lô CHƯA dùng — số lô, giá nhập 1A).

## 1. Luật chủ quán áp vào (QUYET_DINH_CHU_QUAN.md mục Kho, 31.10 KHO-2c) + chỗ cần chủ quán xác nhận
| Nghiệm thu | Cách làm |
|---|---|
| 1. Lô đã dùng bớt VẪN sửa được số lượng, giá, hạn, ghi chú | Bỏ chặn `LO_DA_BI_TRU` ở đường SỬA. Màn sửa phiếu nhận thêm ô **giá**, **hạn dùng**, **ghi chú** (hôm nay chỉ có ô số lượng — `XemPhieu.jsx` 249–253; máy chủ đã nhận sẵn `don_gia`/`don_vi_gia`, `han_dung`, `ghi_chu`). |
| 2. Còn lại = số mới − đã dùng; số mới < đã dùng → báo "đã dùng X" | Dòng "chuyển phần đã dùng" (§2). Chặn 409 `DUOI_PHAN_DA_DUNG` "Đã dùng X <đơn vị> <tên> — số mới phải từ X trở lên". Màn sửa hiện sẵn "đã dùng X" cạnh ô số. |
| 3. Lô đã dùng → KHÔNG huỷ phiếu | `huyPhieu` chặn khi phần đã dùng > 0 (cả nguyên liệu, không chỉ thành phẩm như hôm nay). Giữ mã `LO_DA_BI_TRU` (cùng tình huống, LUAT §2), đổi lời. Màn ẩn nút Huỷ, hiện "Đã dùng X — chỉ sửa được, không huỷ được". |
| 4. Nguyên liệu và thành phẩm | Phiếu nhận chỉ có nguyên liệu (`nhapHang.js` 78–80). Thành phẩm vào kho qua phiếu LÀM (PX — `duLieu.ghiKho` 225–232 tạo lô thành phẩm). Cùng MỘT hàm cho PN và PX (cả hai đường sửa: `duong.js` /sua và `duLieu.suaPhieu`). |
| 5. Sửa phiếu đã duyệt → phiếu mới tự duyệt | Đã có (`taoPhieuNhan` `tuDuyet: true`; `suaPhieu` `tuDuyet: true`) — giữ, có ca thử. Giá nhập: xem **Q2**. |
| 6. Giá vốn các lần xuất đã ghi | **Đề xuất GIỮ NGUYÊN** (Q3): dòng xuất / bán / phát sinh cũ không đổi một chữ (giá vốn lúc đó); chỉ phần CÒN LẠI theo giá mới của phiếu sửa. |

**Câu chủ quán xác nhận khi duyệt kế hoạch (mỗi câu có đề xuất):**
- **Q1 — huỷ phiếu kiểm kê / chỉnh tồn tay (KK) mà lô của nó đã dùng.** Kiểm kê thừa tạo lô mới; hôm nay lô thành phẩm đã dùng thì chặn huỷ, lô nguyên liệu thì
  cho huỷ. Đề xuất: **dùng CHUNG luật "lô đã dùng thì không huỷ" cho mọi phiếu có lô (nhận, làm, kiểm kê)** — một phép duy nhất, không có phiếu nào làm lô âm.
  (Nếu chủ quán muốn chỉ phiếu nhận: thêm một điều kiện loại phiếu, KK giữ như hôm nay.)
- **Q2 — giá nhập ở màn Nguyên liệu khi sửa phiếu nhận.** Phiếu ghi "không tự đổi giá nhập (luật 31.10)", nhưng chủ quán đã đổi ngày 01.12 (KHO-THE-1 1A: giá
  nhập + hạn theo lô nhận MỚI NHẤT — đang chạy, `loNguyenLieu.capNhatGiaHan`). Sổ quyết định thắng → **giữ 1A**: sửa giá trên phiếu nhận mới nhất thì giá nhập
  theo giá sửa. Không đụng code này.
- **Q3 — giá vốn lịch sử:** đề xuất giữ nguyên (như trên).
- **Q4 — hàng "trả lại" SAU khi đã sửa phiếu** (vd sửa phiếu làm 10 → 8 chai khi đã bán 3, rồi khách huỷ đơn 3 chai đó): 3 chai về lại LÔ CŨ (lô của phiếu đã
  thay — vì dòng bán trỏ vào lô cũ, sổ không sửa). **Tổng tồn vẫn đúng** (8 − 3 + 3 = 8), chỉ là 3 chai mang hạn / giá vốn của lô cũ (sửa phiếu làm giữ giờ làm
  thật nên hạn thường trùng). Lần sửa kế tiếp máy gom lại đúng. Đề xuất: **chấp nhận**, ghi Phát hiện; làm cho "về đúng lô mới" phải sửa đường huỷ đơn bán
  (`banHang.huyPhieuBan`) — việc riêng nếu chủ quán muốn.

## 2. Cách làm — phương án

### Phần 1: giữ "còn lại = số mới − đã dùng" mà sổ chỉ thêm
- **A (chọn) — dòng "chuyển phần đã dùng" (`loai = 'chuyen_lo'`) trong phiếu MỚI.** Sau khi tạo phiếu mới (lô mới đã có), với mỗi lô L của "chuỗi" phiếu cũ:
  `đã dùng(L) = −Σ dòng phiếu ĐÃ DUYỆT KHÁC phiếu cũ trên L`. Thêm dòng `+đã dùng(L)` vào L (lô cũ về 0) và chia `−đã dùng` vào lô mới CÙNG nguyên liệu /
  thành phẩm, hạn gần trước (`tinh.chiaTheoLo`, như khi xuất). Lô mới không đủ chứa → 409 `DUOI_PHAN_DA_DUNG`, rollback cả giao dịch (phiếu cũ còn nguyên).
  - "Chuỗi" = lô của phiếu cũ + lô mà dòng `chuyen_lo` DƯƠNG của phiếu cũ trỏ tới (phiếu cũ cũng từng là phiếu sửa). Nhờ vậy sửa lần 2, 3 vẫn gom đủ phần đã
    dùng từ các lô trước (khi phiếu cũ bị huỷ, dòng chuyển của nó rơi khỏi tồn — phải bù lại).
  - Tồn nguyên liệu (Σ dòng theo nguyên liệu): hai dòng chuyển triệt tiêu nhau → tổng không đổi, = số mới − đã dùng (như hôm nay). Tồn thành phẩm (Σ lô còn
    hàng): lô cũ 0, lô mới = số mới − đã dùng → hết lý do phải chặn sửa thành phẩm.
  - Ví dụ tính tay (Gừng): nhận 1.000 g, pha dùng 300 g. Sửa thành 800 g → lô mới +800, chuyển: lô cũ +300, lô mới −300 → lô mới còn **500**; lô cũ:
    (+1.000 đã huỷ) −300 +300 = **0**; tồn Gừng = −300 + 800 + 300 − 300 = **500**. Sửa 300 → lô mới 0; sửa 299 → 409 "Đã dùng 300 g Gừng".
    Sửa lần 2 (sau đó dùng thêm 100 g từ lô mới) thành 900 g: chuỗi = {lô mới cũ: 100, lô gốc: 300} → đã dùng 400 → lô mới nhất 900 − 400 = **500**.
  - `don_gia` của dòng chuyển = NULL (không vào tiền); `nguoi`, `luc` = người sửa, giờ sửa.
- **B (loại) — dùng LẠI lô cũ cho phiếu mới (`UPDATE kho_lo` hạn / giá / số).** Ít dòng hơn ở phần "trả lại sau sửa" (Q4 tự đúng), nhưng (i) sửa bản ghi lô cũ —
  phạm Cấm "không sửa sổ kho cũ"; (ii) phải ghép dòng mới ↔ lô cũ khi phiếu thêm / bớt / đổi nguyên liệu (nhiều nhánh, dễ sai); (iii) mất hạn / giá cũ của lô.
- **C (loại) — trỏ lại dòng của phiếu khác sang lô mới (`UPDATE kho_phieu_dong SET lo_id`).** Sửa dòng sổ của phiếu khác — phạm Cấm.

### Phần 2: một hàm, mọi chỗ gọi (K4)
File MỚI `server/kho/loDaDung.js` (duLieu.js 519 dòng, duong.js 523 dòng — đã quá ~500, không nhét thêm):
- `phanDaDung(tx, phieuId)` → `[{ lo_id, nguyen_lieu_id, san_pham_id, luong }]` (một câu SQL, chỉ lô có `luong > SAI_SO`).
- `chuyenPhanDaDung(tx, cuId, moiId, { nguoi, luc })` → `{}` hoặc `{ loi: [409, DUOI_PHAN_DA_DUNG] }`; tên + đơn vị hiện trong lời báo (doiDonVi như màn).
- Phần chia thuần (nhóm theo nguyên liệu / thành phẩm, so "số mới ≥ đã dùng", chia vào lô mới) → `tinh.js` hàm `chiaPhanDaDung(daDung, loMoi)` (thuần, có ca thử).
Chỗ gọi:
1. `duLieu.huyPhieu(tx, id, lyDo, nguoi, luc, { choSua = false } = {})`: thay `loThanhPhamDaBiTru` bằng `phanDaDung(...).length` khi `!choSua` (tham số
   mặc định → mọi lời gọi cũ = đường HUỶ, bị chặn). `loThanhPhamDaBiTru` bỏ (không còn chỗ dùng).
2. `duong.js` `/phieu/:id/sua` (DH / PN / PS): `huyPhieu(..., { choSua: true })` → `TAO` → `chuyenPhanDaDung(tx, id, moi.id, ...)`; lỗi → trả lỗi (rollback).
   DH / PS không có lô → `phanDaDung` rỗng → không thêm gì (K5).
3. `duLieu.suaPhieu` (PX): `huyPhieu(..., { choSua: true })` → `taoPhieuXuat` → `chuyenPhanDaDung`.
4. `duLieu.docPhieu`: đọc dòng `AND loai <> 'chuyen_lo'` (MỘT chỗ cho xem / in / form sửa của PN và PX — `thanSua` không bao giờ gửi dòng chuyển); trả thêm
   `da_dung: [{ nguyen_lieu_id | san_pham_id, ten, luong, luong_hien, don_vi }]` = `phanDaDung(csdl, id)` gom theo nguyên liệu / thành phẩm — CÙNG hàm với phép chặn.
Đường song song đã rà, KHÔNG phải sửa (lý do ở §5): `banHang.huyPhieuBan`, `kiemKe`, `haoHut`, `dsPhieu`, `viec.js` 122, `theNguyenLieu` lịch sử, `loNguyenLieu`.

### Phần 3: màn Kho (`client/src/pages/Kho/XemPhieu.jsx`)
- **A (chọn):** form sửa phiếu nhận: mỗi dòng thêm ô giá (theo đơn vị đang hiện của dòng, gửi `don_vi_gia` — máy chủ đổi về đơn vị lưu như màn Nhận hàng,
  KHO-THE-1 A4) và ô hạn dùng (ô ngày); một ô ghi chú phiếu. Dòng / món có `da_dung` → chữ nhỏ "đã dùng X" + `min` của ô số. Phiếu có `da_dung` → thay nút
  "Huỷ phiếu" bằng chữ "Đã dùng X — chỉ sửa được, không huỷ được". ~35 dòng.
- **B (loại):** chỉ máy chủ, màn giữ nguyên — không đạt nghiệm thu 1 (không có chỗ sửa giá / hạn / ghi chú) và người bấm Huỷ mới biết bị chặn.
- Sau sửa: `(cd client && npm run build)`, `client/dist/` vào commit (P1).

### Phần 4: nâng cấp dữ liệu
Không cần: `loai` không có CHECK (`002_kho_pha_che.js` 5); không thêm cột / bảng. `server/nang_cap/` không đụng.

## 3. Ngân sách (~500 dòng)
| Phần | File | Ước lượng |
|---|---|---|
| Hàm chung | `server/kho/loDaDung.js` (mới) | ~55 |
| Phép chia thuần | `server/kho/tinh.js` | ~20 |
| Chỗ gọi + đọc phiếu | `server/kho/duLieu.js`, `server/kho/duong.js` | ~20 (thêm) / ~8 (bỏ `loThanhPhamDaBiTru`) |
| Màn | `client/src/pages/Kho/XemPhieu.jsx` | ~35 |
| Bài thử mới | `cong_cu/thu_KHO2c.js` | ~280 |
| Bài thử cũ đổi (hành vi chủ quán đã duyệt đổi — LUAT §6.8) | `cong_cu/thu_KHO2b.js` E6, F6 | ~8 |
| Đột biến | `viec/KHO-2c/dot_bien.py` | ~40 |
Tổng ~470. Code chạy thật ~140.

## 4. Bài thử `cong_cu/thu_KHO2c.js` — khuôn `thu_KHO2b.js` (database.js thật + libsql kho tạm, route thật `app.listen(0)`, JWT theo vai trò, giờ giả). Số mong đợi TÍNH TAY.
Ánh xạ 1-1 nghiệm thu → ca (mỗi ca kiểm cả tồn tổng `/kho/ton` VÀ còn từng lô VÀ "tồn = Σ dòng sổ"):
| Nghiệm thu | Ca |
|---|---|
| 1 | **C1** Gừng nhận 1.000 g (10.000 đ/kg, hạn H1), phiếu làm dùng 300 g → sửa thành 800 g, giá 12.000 đ/kg, hạn H2, ghi chú "HĐ 123" → 200; phiếu mới tự duyệt, `thay_cho_id` = cũ; dòng nhập mới mang giá / hạn mới; phiếu mới có ghi chú mới. |
| 2 | **C2** sau C1: lô mới còn **500**, lô cũ **0**, tồn Gừng **500**, Σ lô còn hàng = tồn. **C3 ranh giới** sửa = đã dùng (300) → 200, lô mới 0, tồn 0. **C4** sửa 299 (nhỏ hơn 1 đơn vị) → 409 `DUOI_PHAN_DA_DUNG`, lời có "300" và "Gừng"; phiếu cũ VẪN `da_duyet`, không có phiếu mới, tồn không đổi. **C5** sửa 301 → lô mới **1**. **C6** sửa bỏ hẳn Gừng (chỉ còn nguyên liệu khác) → 409. **C7** sửa lần 2 (chuỗi): sau C1 dùng thêm 100 g → sửa 900 → lô mới nhất **500**, mọi lô cũ 0, tồn 500; sửa 399 → 409 (đã dùng 400). **C8** phiếu 2 dòng cùng nguyên liệu khác hạn, dùng 300 → sửa → phần đã dùng trừ vào lô mới hạn GẦN trước. |
| 3 | **C9** huỷ phiếu nhận lô đã dùng → 409 `LO_DA_BI_TRU`, tồn không đổi. **C10 (K5)** huỷ phiếu nhận lô CHƯA dùng → 200 như hôm nay. **C11 (K5)** huỷ phiếu đã dùng nhưng phiếu dùng nó đã huỷ trước → 200. |
| 4 | **C12** thành phẩm: phiếu làm Trà gừng 10 phần, phiếu phát sinh trừ 3 → sửa thành 8 → 200, lô mới **5**, tồn thành phẩm **5**; sửa 2 → 409; huỷ → 409 `LO_DA_BI_TRU`. **C13** thành phẩm bị BÁN (phiếu bán của đơn) rồi sửa → còn = mới − bán. |
| 5 | **C14** phiếu mới tự duyệt (C1, C12); giá nhập Gừng theo lô mới nhất (1A, Q2) = 12.000; chỉ chủ quán: quản lý gọi /sua, /huy → 403 (cổng cũ). |
| 6 | **C15** giá vốn dòng xuất / bán cũ (`don_gia`) KHÔNG đổi sau sửa (so từng dòng trước / sau). |
| Ca thử phiếu: đua | **C16** sửa phiếu nhận (về 400) và phiếu xuất dùng thêm 200 g Gừng bấm CÙNG LÚC (`Promise.all`, chạy 5 lần trên kho mới): mỗi lần tồn = Σ dòng = Σ lô còn hàng, không lô nào âm; sửa 200 ⇒ đã dùng lúc sửa ≤ 400; xuất thua → 409 (`KHONG_DU_TON` / `KHO_BAN`), sửa thua → 409 `DUOI_PHAN_DA_DUNG` / `KHO_BAN`. |
| Xem / in | **C17** `GET /kho/phieu/:id` (phiếu mới) KHÔNG có dòng `chuyen_lo`; có `da_dung` đúng 300 (đơn vị hiện); phiếu nhận chưa dùng → `da_dung` rỗng. **C18** lịch sử thẻ nguyên liệu: phiếu mới ghi +800 (không 0, không +1.100). |
| Đường không đổi (K5) | **C19** sửa phiếu nhận lô chưa dùng → không có dòng `chuyen_lo`, kết quả như hôm nay. **C20** sửa phiếu phát sinh / đặt hàng → như hôm nay (không dòng chuyển). |
| Màn | **C21** (đọc nguồn `XemPhieu.jsx`, khuôn `thu_KHOIN1.js`) — form sửa PN có ô giá / hạn / ghi chú gửi `don_gia`+`don_vi_gia`, `han_dung`, `ghi_chu`; nút Huỷ ẩn khi `da_dung` có phần tử. Phần bấm thật: thao tác tay cho chủ quán (CHƯA KIỂM bằng máy). |
| Phép thuần | **C22** `tinh.chiaPhanDaDung`: bằng / thiếu 1 / thừa / hai lô mới khác hạn / không đã dùng. |
Bài thử cũ đổi vì hành vi chủ quán đã DUYỆT đổi (LUAT §6.8 — bài sửa thường, đỏ trên gốc, `SỐ CA`): `thu_KHO2b.js` **E6** (sửa phiếu làm thành phẩm đã bị trừ:
409 → 200, còn = mới − đã dùng; huỷ vẫn 409) và **F6** (huỷ phiếu nhận lô đã bị trừ: 200 → 409). Chạy cả bộ `npm test` trên code mới; bài nào khác đỏ vì luật
huỷ mới → xử lý cùng cách, ghi vào `trang_thai.md`.

## 5. Đường song song (K4) và luồng hợp lệ không được chặn (K5)
- Mọi đường huỷ phiếu có lô: `POST /phieu/:id/huy` (qua `huyPhieu`) — chặn. `huyPhieuBan` (huỷ đơn bán) KHÔNG qua `huyPhieu`, phiếu bán không có lô → không
  bị chặn (luồng hợp lệ: khách huỷ đơn luôn được). Từ chối phiếu chờ (`tuChoiPhieu`): phiếu chờ chưa có lô → không đụng.
- Mọi đường sửa: `/sua` DH/PN/PS + `suaPhieu` PX — cả hai gọi `chuyenPhanDaDung`. KK không sửa được (`TAO[KK]` không có → 400 như hôm nay).
- Mọi đường DÙNG lô (để `phanDaDung` đếm đủ): xuất pha chế (`ghiKho`), bán (`banHang` loai `ban`), phát sinh (`phatSinh`), kiểm kê thiếu (`kiemKe`), dòng gói
  của phiếu làm (`ghiKho` 206–216) — đều là dòng `lo_id` có dấu âm → một câu SQL theo `lo_id` đếm hết, không theo loại dòng.
- Mọi chỗ đọc dòng sổ (để dòng `chuyen_lo` không làm lệch số): tồn nguyên liệu (Σ theo nguyên liệu — triệt tiêu), còn lô (đúng ý), `haoHut` (chỉ `ban`,`xuat`),
  `dsPhieu` / `viec.js` (danh sách loại cố định), lịch sử thẻ (Σ theo phiếu — triệt tiêu), `loNguyenLieu` lịch sử lô / giá 1A (chỉ dòng `nhap`), `docPhieu` (lọc),
  sao lưu (`routes/backup.js` chép cả bảng — dòng mới đi theo, đúng). Dòng chuyển KHÔNG có giá → không vào tiền.
- Luồng hợp lệ phải KHÔNG bị chặn: sửa / huỷ phiếu chưa dùng (C10, C19); sửa = đúng phần đã dùng (C3); sửa DH / PS (C20); huỷ khi phiếu dùng nó đã huỷ (C11);
  huỷ đơn bán sau khi phiếu làm đã sửa (Q4 — vẫn được, tổng đúng); xuất ngay sau sửa lấy được đúng phần còn lại của lô mới (C16).

## 6. Đột biến `viec/KHO-2c/dot_bien.py` (đủ VS- và BV-, mỗi vế một cái, có đối chứng)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| so số mới ≥ đã dùng | `VS-SO-CHAT` (`<` thành `<=` — chặn cả số bằng) | C3 |
| so số mới ≥ đã dùng | `BV-CHAN-DUOI` (bỏ phép so) | C4, C6 |
| dòng chuyển | `BV-CHUYEN` (không ghi dòng chuyển) | C2, C12 |
| dòng chuyển chỉ bù lô cũ | `VS-CHI-BU-LO-CU` (ghi +đã dùng ở lô cũ, quên trừ lô mới) | C2 |
| chuỗi lô | `VS-BO-CHUOI` (chỉ lô của phiếu cũ, quên lô dòng chuyển dương trỏ tới) | C7 |
| cả thành phẩm | `VS-CHI-NGUYEN-LIEU` (chỉ chuyển dòng có `nguyen_lieu_id`) | C12, C13 |
| chặn huỷ | `BV-CHAN-HUY` (bỏ phép chặn huỷ) | C9 |
| chặn huỷ | `VS-HUY-CHI-THANH-PHAM` (giữ phép cũ chỉ lô thành phẩm) | C9 |
| huỷ trong đường sửa | `VS-SUA-CUNG-CHAN` (đường sửa không truyền `choSua`) | C1, C12 |
| lọc dòng khi đọc phiếu | `BV-LOC-DONG` | C17 |
| hạn gần trước | `VS-LO-MOI-SAI-THU-TU` (chia theo id thay vì hạn) | C8 |
Tên đột biến chép nguyên vào `trang_thai.md` (A17).

## 7. Soát bảo mật
Phiếu có `## Soát bảo mật: có` → chạy `/soat-bao-mat` sau `/ra-soat`. Điểm cần soát: route giữ `CHU_QUAN` + lý do; lời báo lỗi không lộ giá vốn cho vai trò bị
ẩn giá (`da_dung` không chứa tiền; `docPhieu` vẫn qua `tinh.boGia`).

## 8. Ngoài phạm vi / Phát hiện
- Nghiệm thu 5 của phiếu trích luật 31.10 đã bị đổi 01.12 (Q2).
- Q4 (hàng trả lại sau sửa về lô cũ) — nếu chủ quán muốn về lô mới: sửa `banHang.huyPhieuBan` (trong `server/kho/**`, nhưng là việc khác) — đề xuất việc riêng.

**DỪNG ở đây — chờ chủ quán duyệt kế hoạch (Q1–Q4).**

## 9. Sửa sau soát kế hoạch (agent độc lập, chỉ đọc, 16.12) — ĐÈ lên mục tương ứng ở trên
Đã đọc lại các dòng agent trích: `duLieu.js` 409–414 `chuoiDon`, `001_kho.js` 108 CHECK, `phatSinh.js` 115–125, `kiemKe.js` 89–96, `kiem_tra_truoc_khi_giao.js` 925.
1. **(LỖI) Nghiệm thu 3 trên phiếu ĐÃ sửa.** `phanDaDung` theo CHUỖI ở cả đường huỷ lẫn đường sửa (cùng một hàm). Thêm **C9b**: sửa P0 → P1 (phần đã dùng nằm ở
   lô CŨ của P0), rồi huỷ P1 → 409 `LO_DA_BI_TRU`, tồn không đổi (không bị −300). Đột biến **`VS-HUY-KHONG-CHUOI`** (đường huỷ chỉ xét lô của chính phiếu) — C9b bắt.
2. **Chuỗi = lô có `kho_lo.phieu_id` thuộc `chuoiDon(phiếu)`** (phiếu + mọi phiếu nó thay theo `thay_cho_id`) — thay cho "lô mà dòng chuyển dương trỏ tới"
   (§2 Phần 1). Dùng lại hàm có sẵn; kết quả như nhau vì phiếu tổ tiên đã huỷ nên dòng của chúng không tính. `VS-BO-CHUOI` (§6) = chỉ lô của phiếu cũ.
3. **"Lô của phiếu" = `kho_lo.phieu_id`**, KHÔNG phải `lo_id` trên dòng của phiếu (dòng xuất của phiếu làm trỏ vào lô của phiếu nhận — `duLieu.js` 242; dòng gói
   trỏ vào lô thành phẩm của phiếu làm khác — 216). Đột biến **`VS-LO-THEO-DONG`** (lấy lô theo `lo_id` dòng của phiếu) — bắt bằng **C12b**: sửa phiếu làm
   Trà gừng (đã dùng Gừng của phiếu nhận) → phiếu nhận Gừng KHÔNG bị dòng chuyển nào, lô Gừng giữ đúng số.
4. **Dòng chuyển mang `nguyen_lieu_id` HOẶC `san_pham_id` của lô** (CHECK `001_kho.js` 108 — đúng một trong hai).
5. **Phiếu CHỜ duyệt đã giữ sẵn lô** (phát sinh "hết hạn" chọn lô — `phatSinh.js` ghi `lo_id` lúc tạo; `kiemKe.loConThat` 89–96 đã coi phần giữ "như đã ra"):
   `phanDaDung` đếm cả dòng có `lo_id` của phiếu `cho_duyet` (trừ DH) — cùng quan niệm với `loConThat`. Nhờ vậy sau sửa, lô cũ còn đúng phần giữ, duyệt phiếu
   chờ vẫn được (K5). Thêm **C23**: phát sinh "hết hạn" chờ duyệt giữ 100 g lô cũ → sửa phiếu nhận → duyệt phiếu chờ → 200, tồn = mới − 300 − 100. Huỷ phiếu nhận
   khi lô đang bị giữ → 409 (cùng luật "đã dùng"). Phiếu chờ đó bị TỪ CHỐI sau sửa → phần giữ về lô cũ (cùng lớp với Q4).
6. **Q4 nói đủ:** "lô cũ sống lại" xảy ra với MỌI đường trả hàng về lô sau khi phiếu đã sửa — huỷ đơn bán, huỷ / sửa phiếu làm (xuất), sửa phiếu phát sinh, từ chối
   phiếu chờ giữ lô. Lô sống lại thuộc phiếu đã huỷ nên: thẻ nguyên liệu ẩn nó (`loNguyenLieu.js` 77), nhưng Tồn kho và chia lô hạn gần trước vẫn dùng nó, và
   số lô của nó TRÙNG số lô mới (`soLo` theo chuỗi) → màn Tồn có thể hiện hai dòng "Lô n". **Tổng tồn luôn đúng.** Đề xuất vẫn: chấp nhận + Phát hiện; lần sửa
   phiếu kế tiếp tự gom lại. Chủ quán muốn "về đúng lô mới" → việc riêng.
7. **`tru_cuoi` / `dung_het` của thẻ** (`loNguyenLieu.js` 75) lọc `x.loai <> 'chuyen_lo'` — không thì ca ranh giới hiện "dùng hết lúc <giờ sửa>". Ca **C18b**.
8. **Đăng ký bài mới** `chayBaiThat('cong_cu/thu_KHO2c.js')` trong `kiem_tra_truoc_khi_giao.js` (thêm phép kiểm — được phép) để `npm test` và cổng chạy nó.
9. **Ranh giới có sai số:** phép so là `moi + SAI_SO < daDung` → chặn. Đột biến `VS-SO-CHAT` (§6) thay bằng **`VS-CHAN-CA-BANG`** (`moi < daDung + SAI_SO` — chặn
   cả số bằng) → C3 bắt; thêm **`VS-SAI-SO-RONG`** (sai số 1 đơn vị lưu — cho lọt 299) → C4 bắt. C4 gõ theo đơn vị HIỆN (0,299 kg) để đi qua bước đổi đơn vị.
10. **Thành phẩm:** thêm ranh giới **C12c** sửa = đã dùng (3) → 200, lô mới 0; lời 409 "đã dùng 3 phần Trà gừng" được kiểm.
11. **Đột biến thêm:** `VS-CHIA-KHAC-LOAI` (chia vào lô mới bất kể nguyên liệu — C6 bắt), `BV-DA-DUNG-DOC` (`docPhieu` không trả `da_dung` — C17 + C21 bắt).
12. `chiaPhanDaDung` (tinh.js) chỉ là lớp mỏng quanh `chiaTheoLo` (mảnh `lo_id` null = không đủ → 409) — ~10 dòng thay ~20.
Ngân sách sau sửa: + ~40 dòng bài thử, + 1 dòng `kiem_tra_truoc_khi_giao.js`, + 1 dòng `loNguyenLieu.js`, − ~10 dòng `tinh.js` → tổng ~500.
