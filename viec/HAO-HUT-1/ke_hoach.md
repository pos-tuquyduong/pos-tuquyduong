# HAO-HUT-1 — kế hoạch (ĐÃ DUYỆT 30.11, chat bàn 43)

## Chủ quán duyệt 30.11 — đè lên chỗ tương ứng bên dưới
1. Chỉ chủ quán đổi % (cả ba cấp); quản lý chỉ xem. (như đề xuất)
2. **ĐỔI:** tiền theo **GIÁ LÚC KIỂM** — khi chốt kiểm kê tối ghi `gia` (đ / đơn vị lưu, cùng nguồn `kho_nguyen_lieu.gia_nhap` mà ghiKK đọc) vào ảnh
   từng dòng nguyên liệu; bảng dùng giá trong ảnh. Chốt cũ chưa có giá → `gia_nhap` hiện tại + chữ mờ "giá hiện tại" ở dòng đó. Ca H26: đổi gia_nhap
   sau khi chốt → tiền kỳ cũ KHÔNG đổi. Đột biến `VS-GIA-HIEN-TAI` (bảng đọc gia_nhap thay vì giá trong ảnh).
   Tiền mỗi nguyên liệu = `Math.round(Σ(−lech × gia))` qua các lần chốt; dòng có lần chốt dùng giá hiện tại → cờ `gia_hien_tai`.
3. "Đồ đã pha bỏ đi" tính là đã dùng. (như đề xuất)
4. Thay hai đột biến tương đương bằng `VS-BO-SAI-SO`, `VS-NHO-HON-KHONG-SAI-SO`, `VS-KHONG-DUNG-BO-QUA`. (như đề xuất)
5. **ĐỔI chỗ màn C1:** KHÔNG đụng `NguyenLieu.jsx`. Cả ba cấp ở `CaiDatKho.jsx`: ô mặc định + danh sách nhóm (ô %) + ô % ở mỗi dòng nguyên liệu (cạnh
   ô ngưỡng đã có), chữ mờ "đang áp x% theo nhóm / mặc định". Lưu qua PUT /kho/hao-hut (nút "Lưu hao hụt", chỉ chủ quán; quản lý thấy ô khoá).
   Ca H21 dò CaiDatKho.jsx.

**Nói ngắn:** tối kiểm kê, máy vẫn chỉnh tồn về đúng số đếm như hôm nay. Chỉ đổi phần BÁO: nguyên liệu lệch trong mức cho phép (mặc định 3% lượng
đã dùng từ lần kiểm trước, Rau củ quả 5%) thì máy ghi "hao hụt trong mức", không báo bạn; lệch quá mức (thiếu hoặc dư) hoặc không dùng mà vẫn lệch
thì báo như hôm nay, kèm % thật / % cho phép. Thêm bảng "Hao hụt" quy ra tiền theo 7 ngày / 30 ngày / khoảng ngày.

## 0. Code đã đọc trong lượt này (main + KHO-DON-VI-1, HEAD e2101b5)
- `server/kho/kiemKe.js:153-217` `luuKiem`: `:191` mỗi dòng `lech = thuc - goc` (tối) / `thuc - soChot` (bàn giao); `:199-206` ghi phiếu KK theo `dc`;
  `:207` ảnh `anh` (JSON trong `kho_chot.anh`); `:210` `lech` = mọi dòng |lech| > SAI_SO; `:212-215` `ghiDienBien(... chuY: lech.length > 0)`.
  `:174` `kiemMoc` → `mc.moc` = id phiếu lớn nhất lúc màn mở; `gocCua :76-82` gốc = tồn tới `moc`.
- `server/kho/duong.js:474-478` POST /kiem-ke: nhân viên chỉ nhận `{ chot_id, da_chot }` (đếm mù) — KHÔNG đổi.
- Dòng sổ ra khỏi kho (cột `kho_phieu_dong.loai`): `'ban'` (banHang.js:111 — phiếu PS su_co ban_hang, da_duyet; huỷ đơn → phiếu `huy`,
  banHang.js:131; "đồ đã pha bỏ đi" giữ da_duyet :128); `'xuat'` (duLieu.js:178, :206, :233 — phiếu PX, có dòng mang `san_pham_id` = gói/thành phẩm);
  `'phat_sinh'` (phatSinh.js:114, :146); `'kiem_ke'` (kiemKe.js:101 — kiểm kê, bàn giao, chỉnh tay); `'nhap'` (nhapHang.js:67); `'dat'` (DH, không vào
  tồn); `'thanh_pham'` / `'ket_qua'` chỉ thành phẩm (duLieu.js:176, :331). nhapSx.js không ghi dòng phiếu; topping đã dẹt thành `ban` (banHang.js:53-55).
- `duLieu.js:304-308` `suaPhieu` = huỷ phiếu cũ + tạo phiếu xuất MỚI (id mới, tự duyệt).
- `server/kho/tinh.js:72` `SAI_SO`; `:125` `lechQuaNguong` (mẫu kiểu %, không dùng lẫn).
- `server/kho/viec.js:11-28` khoá Cài đặt + `docCaiDat`/`luuCaiDat`; `duong.js:445-456` GET (QUAN_LY) / PUT (CHU_QUAN) `/cai-dat-viec`.
- `duong.js:90-111` nhóm nguyên liệu PUT /nhom/:id (QUAN_LY, cột ten, thu_tu); `:457` chú thích "PUT /nguyen-lieu ghi đè cả dòng — không thêm cột
  mới vào đó"; `duLieu.js:14-21` `docNguyenLieu` đọc `l.*` và `SELECT *` nhóm → cột mới tự đi ra màn.
- `server/nang_cap/chay.js:22-29` `themCot` (tự sao lưu bảng trước ALTER); 040 là bước cuối; phiếu chốt dùng **042**.
- `server/routes/backup.js:137,139,153` sao lưu nguyên bảng (không khoá danh sách cột) → KHÔNG cần sửa backup.js / thu_SAOLUU2.js.
- `duong.js` đã 495 dòng → đường mới để file riêng `server/kho/duongHaoHut.js`, mount một dòng như `duongQuyCach` (`duong.js:85`).

## 1. "Đã dùng" (A3) — đúng loại dòng được cộng
`daDung(nl)` = − Σ `d.so_luong` của dòng có `d.nguyen_lieu_id = nl` và `d.loai IN ('ban', 'xuat')`, phiếu `trang_thai IN ('da_duyet', 'cho_duyet')`
(cùng luật Q4 "phiếu chờ tính như đã ghi" với tồn để kiểm, kiemKe.js:26-29), `p.loai <> 'DH'`, kỳ `p.id > mocTruoc AND p.id <= moc`.
- Cộng: **bán trừ thẳng** (`ban`) · **xuất pha chế / làm sẵn** (`xuat` có nguyen_lieu_id; cả phần giữ lại khi kiểm kê giảm phiếu chờ — kiemKe.js:129-130).
  Huỷ "đồ đã pha bỏ đi" → phiếu giữ da_duyet → cộng (Câu hỏi 3).
- KHÔNG cộng: `phat_sinh` (hỏng / hết hạn / nội bộ / khác) · `kiem_ke` (kiểm kê, bàn giao, chỉnh tay) · `nhap` · `dat` · dòng `xuat` mang
  san_pham_id (gói) · phiếu `huy` (đơn huỷ).
- Kỳ: `moc` = mốc của lần kiểm này (đã có). `mocTruoc` = mốc của lần **kiểm kê tối** trước. Hôm nay `kho_chot` không lưu mốc → `luuKiem` ghi `moc`
  vào mỗi dòng nguyên liệu của ẢNH (`kho_chot.anh`, cạnh `da_dung` / `phan_tram`) — KHÔNG thêm cột (soát kế hoạch: mọi chỗ đọc ảnh bỏ qua khoá lạ —
  kiemKe.js:44, :159, duLieu.js:347). Lần chốt cũ chưa có `moc` → `MAX(id) phiếu có tao_luc <= luc` của lần đó; chưa từng kiểm kê → `mocTruoc = 0`
  ("từ lúc có tồn"). Vì sao không dùng giờ: phiếu bán xen giữa lúc mở màn và lúc bấm chốt rơi vào khe giữa hai kỳ.
- **Phiếu kỳ trước bị huỷ / sửa trong kỳ này** (soát kế hoạch bắt — `suaPhieu` tạo phiếu id mới; huỷ đơn hôm qua vào hôm nay cũng vậy): lượng đó đã tính
  ở kỳ trước, nay hàng về kho → TRỪ ra: `daDung = Σ(dòng phiếu sống, id trong kỳ) − Σ(dòng phiếu id <= mocTruoc, trang_thai 'huy', huy_luc sau giờ
  chốt trước và <= moc_luc)`; kẹp `>= 0`. Không trừ thì sửa phiếu xuất cũ làm phồng mức cho phép hôm nay.

## 2. Phần A — ngưỡng (máy chủ, MỘT chỗ tính)
| Phần | Phương án A (chọn) | Phương án B |
|---|---|---|
| Hàm thuần | `tinh.js`: `HAO_HUT_MAC_DINH = 3` + `haoHutQuaNguong({ daDung, lech, phanTram })` → `true` = vượt. ~6 dòng | đặt trong kiemKe.js — không thử thuần được |
| Đọc % 3 cấp | `server/kho/haoHut.js` (mới): `docPhanTram(csdl)` → Map nl → { phan_tram, theo: 'nguyen_lieu' / 'nhom' / 'mac_dinh' } bằng MỘT câu `COALESCE(l.hao_hut_cho_phep, n.hao_hut_cho_phep, ?)`; `daDung(csdl, moc, mocTruoc, ...)` MỘT câu GROUP BY + một câu trừ phiếu huỷ; `docBang`, `luuPhanTram`. ~110 dòng | rải vào kiemKe.js + duLieu.js (duLieu.js đã 499 dòng) |
| Lưu % | MỘT đường `PUT /kho/hao-hut` (CHU_QUAN) nhận `{ mac_dinh?, nhom?: [{ id, phan_tram }], nguyen_lieu?: [{ id, phan_tram }] }`, MỘT hàm kiểm 0–100 / `null` (= theo cấp trên; mặc định chung `null` = 3), sai → 400 `CAI_DAT_KHONG_HOP_LE`; trong giao dịch. ~25 dòng | thêm cột vào PUT /nhom (QUAN_LY) + PUT /nguyen-lieu (ghi đè cả dòng — chú thích duong.js:457 cấm) + /cai-dat-viec: ba chỗ kiểm, ba quyền khác nhau |
| Đọc % cho màn | `GET /kho/hao-hut/cai-dat` (QUAN_LY): `{ mac_dinh, nhom: [...], nguyen_lieu: [{ id, rieng, dang_ap, theo }] }` | tính "đang áp" ở màn — hai nơi tính |
| Bước 042 | `server/nang_cap/042_hao_hut.js`: `themCot` hai cột (`kho_nhom_nguyen_lieu.hao_hut_cho_phep REAL`, `kho_nguyen_lieu.hao_hut_cho_phep REAL`); rồi nhóm có `chuanHoaTen(ten).normalize('NFC') === 'rau củ quả'` và `hao_hut_cho_phep IS NULL` → 5 (themCot đã chép bảng sang `_sao_luu_042_kho_nhom_nguyen_lieu` trước). ~18 dòng | SQL `lower()` — không hạ chữ có dấu (Ủ, Ả) |

Luật vượt (A2, đúng chữ phiếu): `trong = |lech| <= daDung * phanTram / 100 + SAI_SO`. Vế "không dùng mà lệch" (`daDung <= SAI_SO && |lech| > SAI_SO`)
viết TƯỜNG MINH đầu hàm (đọc ra được ý chủ quán), dù công thức trên đã hàm ý nó. Thiếu / dư cùng luật (giá trị tuyệt đối).
% đọc phòng thủ: giá trị trong CSDL ngoài 0–100 / không phải số → bỏ qua cấp đó, xuống cấp dưới.

**Hai đột biến D3 TƯƠNG ĐƯƠNG (không giết được — K3, nói thẳng):** "`≤` thành `<`" (có `+ SAI_SO` nên `24 < 24 + 1e-9` vẫn đúng) và "bỏ vế không dùng
mà lệch" (công thức đã hàm ý). Thay bằng đột biến giết được cùng ý: `VS-BO-SAI-SO` (bỏ `+ SAI_SO` — ca kg H5 bắt: 0,8×3/100 = 0,024000000000000004 <
|0,776 − 0,8| = 0,02400000000000002), `VS-NHO-HON-KHONG-SAI-SO` (`<` và bỏ SAI_SO — H1 bắt), `VS-KHONG-DUNG-BO-QUA` (đã dùng 0 → coi như trong
ngưỡng — H6 bắt). Xin chủ quán đồng ý (Câu hỏi 4).

## 3. Phần B — kiểm kê tối (kiemKe.js, ~25 dòng đổi)
- Chỉ khi `cheDo === 'kiemke'` và dòng là NGUYÊN LIỆU: tính `da_dung`, `phan_tram`, `vuot = haoHutQuaNguong(...)`, ghi thêm vào ảnh dòng đó
  (`moc`, `da_dung`, `phan_tram`, `vuot`, `trong_muc: !vuot && |lech| > SAI_SO`). Thành phẩm và bàn giao: ảnh như cũ, luật báo như cũ (B3).
- `ghiKK`, `dc`, số tồn, phiếu KK: KHÔNG đổi một dòng (B1).
- Diễn biến: `chuY` = có dòng nguyên liệu vượt HOẶC có dòng thành phẩm lệch. Chi tiết: dòng vượt như hôm nay + "(thiếu 3,1% đã dùng / cho phép 3%)"
  hoặc "(không dùng mà lệch)"; dòng trong mức gom cuối: "hao hụt trong mức: Cà phê 24 / 24 g cho phép". Không lệch / chỉ trong mức → không chú ý.
- Phản hồi cho nhân viên vẫn `{ chot_id, da_chot }` (duong.js:478, không đổi) — đếm mù giữ nguyên (B2). Không thêm bắt buộc ghi chú nào.
- `lech` trả cho quản lý / chủ quán và nhánh bấm lại cùng mã gửi (`kiemKe.js:160`) KHÔNG đổi nghĩa (vẫn mọi dòng |lech| > SAI_SO) — hai nhánh cùng dạng.
- Chỉnh tay (`:248`) và bàn giao: không đổi.

## 4. Phần C — màn
- **C1** `CaiDatKho.jsx` (+~12): ô "Hao hụt cho phép mặc định (%)" (trống = 3), chỉ chủ quán sửa (giống công tắc số ca), lưu qua PUT /hao-hut.
  `NguyenLieu.jsx` (+~30): khối "Nhóm nguyên liệu" mỗi nhóm thêm ô % (trống = theo mặc định, chữ mờ "đang áp 3% theo mặc định"); form sửa nguyên liệu
  thêm ô "Hao hụt cho phép (%)" (trống = theo nhóm / mặc định, chữ mờ "đang áp 5% theo nhóm"). Ô % lưu bằng PUT /hao-hut riêng (không đi qua PUT
  /nguyen-lieu — ghi đè cả dòng); người không phải chủ quán thấy ô khoá. Gọn 390 px: ô `inputMode="decimal"`, rộng 5 ký tự.
- **C2** `HaoHut.jsx` (mới, ~90) + một tab "Hao hụt" (chủ / quản lý) ở `index.jsx` (+3). Nút 7 ngày / 30 ngày / khoảng ngày → `GET /kho/hao-hut?so_ngay=7`
  hoặc `?tu=&den=` (máy chủ lấy "hôm nay" bằng `getNow`; ngày sai / tu > den / quá 366 ngày → 400 `NGAY_SAI`). Bảng mỗi nguyên liệu: đã dùng ·
  hao hụt (đơn vị hiện, thiếu dương, dư âm ghi "dư") · % · tiền · số lần vượt; dòng tổng tiền (chỉ nguyên liệu có giá, ghi "N nguyên liệu chưa có giá").
- Nguồn bảng: CHỈ các lần chốt `che_do = 'kiemke'` có `ngay` trong khoảng → cộng `lech`, `da_dung`, số dòng `vuot` từ ảnh. Tiền =
  `Math.round(Σ(−lech) × gia_nhap)` mỗi nguyên liệu (đúng chữ phiếu "lệch × gia_nhap" — giá nhập HIỆN TẠI, Câu hỏi 2); tổng = Σ số đã làm tròn từng dòng.
  Chốt cũ chưa có `da_dung` → đã dùng / % hiện "—", vẫn cộng hao hụt + tiền (dữ liệu cũ — LUAT §6.6). `gia_nhap` không trả cho nhân viên (route QUAN_LY).

## 5. Ngân sách
| File | Dòng (ước) |
|---|---|
| server/kho/tinh.js | +6 |
| server/kho/haoHut.js (mới) | ~110 |
| server/kho/duongHaoHut.js (mới) | ~35 |
| server/kho/duong.js | +1 (mount) |
| server/kho/kiemKe.js | ~+25 |
| server/nang_cap/042_hao_hut.js | ~18 |
| client CaiDatKho / NguyenLieu / HaoHut / index | ~+135 |
| **Cộng code** | **~330** (phiếu ~300 — vượt ~10% vì bảng C2 cần một màn mới; soát thấy dư sẽ gộp) |
| cong_cu/thu_HAOHUT1.js | ~350 |
| kiem_tra_truoc_khi_giao.js | +1 (`chayBaiThat('cong_cu/thu_HAOHUT1.js')`) |
| client/dist/** | build |

## 6. Ca thử `cong_cu/thu_HAOHUT1.js` ↔ nghiệm thu
Khuôn thu_KHOGON1.js: database.js thật + libsql kho tạm, route thật app.listen(0), JWT theo vai, TZ=UTC, đồng hồ giả; bán = banHang.truKhoDon thật.
Mọi ca H1–H9: tồn đầu 2.000 g ≠ 800 để đột biến "% trên tồn" lộ ra.

| Ca | Nghiệm thu | Số tính tay |
|---|---|---|
| H1 thiếu 24 g / đã dùng 800 g, 3% → không chú ý, ảnh `trong_muc` | A2, B1 | 800×3/100 = 24 |
| H2 thiếu 25 g → chú ý, chi tiết có "3,1%" và "3%" | A2, B1 | 25/800 = 3,125% |
| H3 dư 24 g → không chú ý; H4 dư 25 g → chú ý | A2 (thiếu/dư cùng luật) | |
| H5 cùng ca H1/H2 với nguyên liệu lưu **kg** (0,024 / 0,025 kg) | A2 (sai số thực) | 0,8×3/100 |
| H6 không bán gì, lệch 1 g → chú ý "không dùng mà lệch" | A2 | |
| H7 nhóm 5% đè mặc định 3%: thiếu 40 g / 800 g → không chú ý; 41 g → chú ý | A1 thứ tự | 800×5/100 = 40 |
| H8 nguyên liệu 0% trong nhóm 5%: lệch 1 g → chú ý | A1 | |
| H9 nguyên liệu NULL theo nhóm; nhóm NULL theo mặc định (đã cài 4%: 32 g qua, 33 g báo) | A1 | 800×4/100 = 32 |
| H10 chưa cài khoá → 3 (ca KHÔNG gửi mặc định) | A1 mặc định | |
| H11 bước 042 chạy 2 lần (gọi thẳng `chay` hai lần trên bản sao) → cột có, nhóm "Rau củ quả" = 5, nhóm đã cài 7 giữ 7, nhóm khác NULL; lần 2 không đổi gì | A1 | |
| H25 không có nhóm tên "rau củ quả" → bước 042 vẫn chạy, không nhóm nào = 5 | A1 | |
| H12a–g phát sinh (hỏng) · chỉnh tay · bàn giao sáng (dòng KK) · nhận hàng · đơn bán đã huỷ · dòng gói `xuat` mang san_pham_id · phiếu xuất kỳ trước bị chủ quán SỬA hôm nay (chỉ phần chênh) → KHÔNG cộng vào đã dùng (mỗi loại một ca: thêm loại đó + bán 800 g, thiếu 25 g vẫn báo) | A3 | |
| H13a bán thẳng cộng · H13b phiếu xuất pha chế ĐÃ DUYỆT cộng · H13c phiếu xuất CHỜ DUYỆT cộng · H13d "đồ đã pha bỏ đi" cộng | A3 | |
| H14 kỳ: hôm qua đã chốt kiểm kê; bán hôm qua 800 g + hôm nay 100 g → đã dùng = 100 (thiếu 4 g báo, 3 g không) | A3 kỳ | 100×3/100 = 3 |
| H15 chốt cũ không có `moc` trong ảnh → lấy mốc theo giờ; chưa từng kiểm → từ đầu | A3 | |
| H16 tồn sau kiểm = số đếm (ca trong ngưỡng H1 và vượt H2) | B1 | |
| H17 nhân viên gửi kiểm kê → vẫn chỉ `{ chot_id, da_chot }`, không trường hao hụt; không cần ghi chú | B2 | |
| H24 chi tiết diễn biến có đúng chữ "hao hụt trong mức" + "24 / 24" | B1 | |
| H23 bấm lại cùng mã gửi → cùng `lech`, `anh` như lần đầu | B1 | |
| H18 bảng hao hụt (nguyên liệu lưu kg, hiện g — số hiện đổi theo he_so_doi; quản lý 200; `so_ngay=7` và `30` lấy đúng khoảng theo getNow): 24 g × 123.457 đ/kg = 2.962,968 → 2.963; ngày 2 thiếu 13 g → 1.604,941; cộng 37 g → 4.567,909 → 4.568; dư 10 g → −1.234,57 → −1.235; nguyên liệu chưa giá → "chưa có giá", không vào tổng; số lần vượt đúng | C2 | tay |
| H19 nhân viên PUT /hao-hut → 403; quản lý → 403 (Câu hỏi 1); chủ quán 101 / −1 / "abc" → 400 CAI_DAT_KHONG_HOP_LE; 0 và 100 qua; `null` = về theo cấp trên | A1, D1 | |
| H20 GET /hao-hut: nhân viên → 403; `tu > den` → 400 NGAY_SAI | C2 | |
| H21 mã nguồn màn: CaiDatKho có ô mặc định, NguyenLieu có ô % nhóm + nguyên liệu và chữ "đang áp", index có tab Hao hụt, HaoHut có nút 7 / 30 ngày (dò chuỗi + đột biến xoá) | C1, C2 | |
| **K5** K1 kiểm kê đúng hết → không chú ý · K2 bàn giao lệch thiếu ghi chú → vẫn 400 KHO_THIEU_GHI_CHU, có ghi chú → chú ý như cũ (lệch 1 g vẫn báo) · K3 thành phẩm lệch 1 phần → vẫn chú ý · K4 `thu_KHOGON1.js`, `thu_KHOGON2.js`, `thu_KHODONVI1.js` xanh (trong npm test) | D2, B3 | |
| **Hai người cùng bấm** H22 hai lần chốt kiểm kê cùng mốc, lần đầu có lệch → lần hai 409 KHO_DA_KIEM, chỉ một phiếu KK | LUAT §6 | |

Đỏ trên gốc: H1, H3, H5, H7–H11, H13–H21, H24 (gốc báo mọi lệch / không có cột / không có đường). H2, H4, H6, H12, H22, H23, H25, K1–K3 có thể xanh
trên gốc — ca "phải KHÔNG đổi", bài tổng vẫn đỏ. Gọn 390 px (C1): thử tay, ghi CHƯA KIỂM.

## 7. Đột biến `viec/HAO-HUT-1/dot_bien.py` (có đối chứng: bản chưa đột biến xanh; chạy từng tên)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| tinh.haoHutQuaNguong | `VS-TREN-TON` tính % trên tồn thay vì đã dùng | H1 / H7 |
| | `VS-KHONG-DUNG-BO-QUA` đã dùng 0 → coi như trong ngưỡng (thay "bỏ vế không dùng mà lệch") | H6 |
| | `VS-CHI-THIEU` chỉ xét thiếu, dư bỏ qua | H4 |
| | `VS-BO-SAI-SO` bỏ `+ SAI_SO` | H5 |
| | `VS-NHO-HON-KHONG-SAI-SO` `<` và bỏ SAI_SO (thay "≤ thành <") | H1 |
| | `BV-TINH` hàm luôn trả true (gỡ vá) | H1 |
| haoHut.daDung | `VS-CONG-PHAT-SINH` thêm `'phat_sinh'` vào danh sách loại | H12a |
| | `VS-BO-CHO-DUYET` chỉ da_duyet | H13c |
| | `VS-KHONG-KY` bỏ vế `p.id > mocTruoc` | H14 |
| | `VS-KHONG-TRU-HUY` bỏ phần trừ phiếu kỳ trước bị huỷ / sửa | H12g |
| haoHut.docPhanTram | `VS-NHOM-TRUOC` đảo thứ tự nguyên liệu → nhóm | H8 |
| kiemKe.luuKiem | `VS-AP-THANH-PHAM` áp ngưỡng cho thành phẩm | K3 |
| | `VS-AP-BAN-GIAO` áp ngưỡng cho bàn giao | K2 |
| | `BV-KIEM-KE` chuY về `lech.length > 0` | H1 |
| duongHaoHut | `VS-QUAN-LY-DOI` PUT /hao-hut cho QUAN_LY | H19 |
| | `VS-KHONG-KIEM-100` bỏ trần 100 | H19 |
| | `VS-TIEN-KHONG-TRON` bỏ Math.round | H18 |
| 042 | `VS-DE-DA-CAI` bỏ vế `IS NULL` | H11 |

## 8. Đường song song đã rà (K4) + luồng phải KHÔNG bị chặn (K5)
- `grep -n "chuY\|ghiDienBien" server/kho/kiemKe.js` → `:143` (giảm phiếu chờ — giữ), `:214` (đổi), `:245` (chỉnh tay — giữ).
- Hai chỗ INSERT `kho_chot` (`:208` kiểm / bàn giao, `:248` chỉnh tay) — chỉ nhánh kiểm kê của `:208` đổi ảnh. Chỗ đọc ảnh: `:42-45`, `:155-160`,
  `duLieu.js:347`, backup.js:153 (nguyên bảng) — khoá mới không làm hỏng chỗ nào.
- Đủ 8 loại dòng sổ (mục 0); sửa / huỷ phiếu kỳ trước (mục 1).
- Ba nơi "tồn" (kiemKe.tongDong, banHang.docKhaNang, phaChe.docTonTheoKhoa) KHÔNG đổi; `daDung` dùng cùng vị từ trạng thái với `tongDong`.
- Luồng hợp lệ: kiểm kê đúng hết · bàn giao (lệch phải ghi chú) · thành phẩm lệch · chỉnh tay · nhân viên đếm mù không ghi chú · bấm lại cùng mã ·
  bán / pha chế / phát sinh / nhận hàng (không đụng) · khôi phục bản sao lưu cũ thiếu 2 cột (NULL → theo cấp trên) — mỗi luồng một ca ở mục 6.

## 9. Câu hỏi cho chủ quán (mỗi câu có đề xuất — chỉ cần xác nhận)
1. **Ai được đổi % hao hụt (chung · nhóm · từng nguyên liệu)?** Đề xuất: **chỉ chủ quán**, cả ba cấp. Lý do: % này quyết định có báo bạn hay không —
   quản lý tự nâng % thì che được phần thiếu của chính ca mình. Quản lý vẫn XEM được % và bảng Hao hụt. (Phiếu ghi "chủ quán chỉnh được"; quyền sửa
   tên nhóm của quản lý giữ nguyên.)
2. **Tiền hao hụt tính theo giá nào?** Đề xuất: **giá nhập hiện tại** (đúng chữ phiếu "lệch × gia_nhap"). Đổi giá nhập thì bảng tháng trước đổi theo.
   Cách kia: giá lúc kiểm (ghi thêm giá vào ảnh chốt, +3 dòng).
3. **"Đồ đã pha bỏ đi" khi huỷ đơn có tính là "đã dùng" không?** (banHang.js:127-129 — phiếu bán giữ nguyên, ghi "hao hụt".) Đề xuất: **CÓ** — nguyên
   liệu đã ra khỏi kho thật, sổ đã ghi; tối đó số đếm vẫn khớp sổ. Hệ quả: mức cho phép hôm đó rộng thêm 3% của ly bỏ đi (vài gam). Cách kia: không tính.
4. **Hai mục D3 không làm được đúng chữ** ("`≤` thành `<`", "bỏ vế không dùng mà lệch") vì là đột biến TƯƠNG ĐƯƠNG (mục 2) — máy thay bằng ba đột biến
   cùng ý giết được. Đề xuất: bạn đồng ý thay.
