# KH-MUA-2 — kế hoạch (chờ chủ quán duyệt)

**Nói gọn:** khách trên App chọn "Giao tận nơi" sẽ đi ĐÚNG các hàm giao hàng quầy đang dùng (gợi ý địa chỉ, báo phí, ghi chuyến, gọi xe),
qua một file cửa mỏng `server/routes/kh/giao.js`. Máy chủ tự lấy phí từ báo phí của chính nó; báo phí gắn với đúng khách tạo ra nó; mỗi báo phí
một đơn. Đơn App giao vào màn Giao hàng ở cột **Mới** (cột này GIAO-1 đã dựng sẵn cho đơn App). **Cần bạn chọn một điều (Q1, mục 9)** trước khi làm.

## 1. Code đã đọc (main d4f446a9 = HEAD e055ac3, đọc trong lượt này)

| Chỗ | Điều thấy |
|---|---|
| `server/utils/donApp.js:113` | `docGio`: `cach_nhan === 'giao'` → `CHUA_GIAO` — chỗ mở |
| `server/utils/donApp.js:199` | `thanDon` dựng thân taoDon — chưa có `giao` |
| `server/utils/donApp.js:242` | báo giá App: `phi_giao: 0` cứng |
| `server/utils/donApp.js:67–72` | `bamGio` băm giỏ thô — chưa có `giao` (thêm KHI CÓ, khoá gửi cũ không lệch — khuôn VOUCHER-2) |
| `server/utils/donApp.js:388` | đơn App chưa trả: `cach_nhan: 'tai_quan'` cứng |
| `server/utils/donApp.js:478–498` | `dsQuay` (màn "Đơn App" + dải báo mọi màn): đơn đã trả, nút Đang làm / Xong |
| `server/utils/giuCho.js:27–28` | `TRUONG_DON` ĐÃ có `giao` → phiên App mang `giao` sang taoDon được, không sửa giuCho |
| `server/routes/orders.js:318–320` | `giao` → `docBaoPhiDon(giao, { boQuaHan: !!phien && !phien.chiTinh, kiemNguoiNhan: !phien?.tinhThu })` |
| `server/routes/orders.js:794, 855` | phí ship = `baoPhiGiao.phi` (bỏ qua `shipping_fee` gửi lên); `phiKhachTra = phí − giam_ship` (voucher ship) |
| `server/routes/orders.js:980–982` | chế độ chỉ tính trả `shipping_fee` (phần khách trả) + `giam_ship` |
| `server/routes/orders.js:1115` | trong giao dịch: `ghiChuyenDon` giành báo phí (`order_id IS NULL`, kiểm `changes`) → thua thì rollback `BAO_PHI_DA_DUNG` |
| `server/utils/giaoHang.js:7` | chú thích máy trạng thái: `moi (đơn App — KH-MUA-2) → dang_pha → …` |
| `server/utils/giaoHang.js:117–138` | `taoBaoPhi(b, nguoi)`: giờ nhận giao → điểm lấy → địa chỉ → Ahamove → phí > 0 (GIAO-4) → km → INSERT `pos_giao_bao_phi` |
| `server/utils/giaoHang.js:141–150` | `docBaoPhiDon`: không có / đã dùng / hết hạn / thiếu người nhận — **không kiểm chủ báo phí** |
| `server/utils/giaoHang.js:152–159` | `ghiChuyenDon` LUÔN ghi `'dang_pha'` + `nhan_luc = now` |
| `server/utils/giaoHang.js:539–542` | `nhanDon`: `moi → dang_pha`, ghi `nhan_luc` (chưa ai gọi tới vì chưa có đơn ở `moi`) |
| `server/utils/giaoHang.js:163–184` | `kiemHuyDonGiao`: `moi` không bị chặn, không hỏi "đồ đã pha"; cần quản lý + lý do; khách có tài khoản → hoàn toàn bộ (HUY-1) |
| `server/utils/giaoHang.js:211` | `dongChuyenKhiHoan` (duyệt hoàn) đã gồm `moi` |
| `client/src/pages/GiaoHang/index.jsx:16, 28, 111–115, 183` | ĐÃ có cột "Mới", nút "Nhận đơn", nút "Từ chối" (= huỷ đơn, quản lý) |
| `server/utils/ahamove.js:67` | báo phí = `POST /v3/orders/estimates` — tài liệu tóm tắt không nói có tính tiền / trần lượt |
| `server/utils/maKhach.js:71–86` | `giuLuotBoNho(khoa, tran, ms)` đã xuất — dùng lại (KHÔNG sửa file này — Cấm) |
| `server/index.js:61`, `server/utils/ipKhach.js` | `req.ip` đã là IP thật (DANG-NHAP-2) |
| `server/nang_cap/chay.js:20–29` | thêm cột vào bảng có sẵn PHẢI qua `themCot` (tự sao lưu) |

**Kết luận đọc code:** `orders.js` KHÔNG cần sửa — đường phiên đã nhận `giao`, đã lấy phí máy chủ, đã giành báo phí trong giao dịch. Bài thử
sẽ chứng minh (ca D2-c: đơn App giao chốt qua phiên ra đúng phí, đúng chuyến) trước khi kết luận cuối.

## 2. Phần việc, phương án A / B

### P1 — Cửa App `server/routes/kh/giao.js` (A1, A2, A6)
- **A (chọn):** file mới ~75 dòng: `GET /giao/cai-dat` (không token, chung trần /IP với /menu), `GET /giao/dia-chi` (token) → `giaoHang.goiY`,
  `POST /giao/bao-phi` (token) → `giaoHang.taoBaoPhi(thân lọc, 'app_kh:<id>', { khachId })`. `index.js` thêm 2 dòng mount (cài-đặt trước
  `xacThucKhach`, hai cửa kia sau). Trần lượt (hằng số có tên trong `giao.js`, `giuLuotBoNho` dùng lại):
  `GOI_Y_KHACH_PHUT: 60` (gõ từng chữ) · `GOI_Y_IP_PHUT: 300` · `BAO_PHI_KHACH_GIO: 20` · `BAO_PHI_IP_GIO: 60`. Hết lượt → 429 `QUA_NHIEU_LAN`.
- **B:** viết thẳng vào `index.js` (~60 dòng) — đụng file MATKHAU-1 đang sửa song song → xung đột ghép. Loại.
- Câu trả: dia-chi → `{ goi_y: true|false, data: [{ ma, dia_chi }] }` (không khoá gợi ý → `goi_y: false, data: []`).
  bao-phi → `{ ma_bao_phi, phi, km, het_han, dia_chi, dia_chi_ahamove, can_xac_nhan }` (danh sách trắng — không lat/lng, không loại xe).
  Thân bao-phi chỉ nhận `dia_chi`, `ma_goi_y` (không nhận `loai_xe` — xe do Cài đặt quán; `so_mon` của phiếu chưa có hàm nào dùng → bỏ, ghi Phát hiện).
  cai-dat → `{ mo, dang_nhan, gio_nhan, km_toi_da, goi_y, chu_khong_hoan }`; `mo` = Ahamove đã cài VÀ đã có điểm lấy hàng.

### P2 — Báo phí gắn khách + một báo phí một đơn (A3) — đổi cấu trúc DB
- **A (chọn):** bước `server/nang_cap/038_giao_app.js` (~12 dòng, chỉ THÊM, qua `themCot`):
  `pos_giao_bao_phi.khach_id INTEGER` (quầy = NULL) và `pos_don_app.ma_bao_phi TEXT` + chỉ mục UNIQUE (bỏ NULL).
  - `taoBaoPhi(b, nguoi, { khachId = null } = {})` ghi `khach_id` (tham số mặc định — lời gọi quầy không đổi, KHUON_LOI bổ sung 11.11).
  - `donApp.kiemVaBaoGia` (CHUNG cho `/gio/bao-gia` VÀ `POST /don` — soát kế hoạch 4b/4e: chế độ báo giá bỏ kiểm người nhận nên phải kiểm chủ
    ở đây, không chỉ trong datDon), đọc báo phí: không có / `khach_id ≠ khách token` (gồm báo phí của quầy) → 400 `BAO_PHI_KHONG_HOP_LE`
    (CÙNG câu với "không có" — không lộ báo phí của người khác tồn tại); đã có đơn → `BAO_PHI_DA_DUNG`; hết hạn → `BAO_PHI_HET_HAN` (App báo phí lại).
  - INSERT `pos_don_app` mang `ma_bao_phi` → hai đơn App cùng báo phí cùng lúc: dòng sau đụng UNIQUE → `BAO_PHI_DA_DUNG` (TRƯỚC khi tạo phiên,
    trước khi khách chuyển tiền). **Soát kế hoạch 4a:** nhánh `catch (laTrungKhoa(e)) → DANG_XU_LY` sẵn có (donApp.js:320–323) bắt MỌI lỗi UNIQUE —
    phải tách: đụng khoá gửi (phone + khoa_gui) → `DANG_XU_LY` như cũ; đụng `ma_bao_phi` → đọc lại `pos_don_app WHERE ma_bao_phi = ?` (dòng của
    khoá gửi KHÁC) → `BAO_PHI_DA_DUNG`. Đột biến `VS-TRUNG-CHUNG` canh. Dòng đơn App bị xoá ở nhánh 4xx (finally sẵn có) → báo phí nhả. Phiên hết hạn chưa trả: báo phí vẫn bị
    dòng đó giữ → App báo phí lại (rẻ, an toàn hơn cho tiền).
  - Lớp cuối vẫn là câu giành `order_id IS NULL` sẵn có (orders.js:1115). (Bỏ lưới SĐT ở `docBaoPhiDon` như bản nháp — soát kế hoạch: không mục
    nghiệm thu nào cần, và nó không chặn được trường hợp quầy dùng báo phí App CÙNG SĐT → ghi Phát hiện mục 10.)
- **B:** không thêm cột, so `nguoi_tao = 'app_kh:<id>'` + kiểm "phiên đang chờ khác giữ báo phí" bằng câu đọc. Không có cột người dùng quầy
  đặt tên được trùng dạng đó (users.js không kiểm mẫu tên — đã grep); câu đọc ngoài giao dịch → hai đơn cùng lúc vẫn lọt tới lúc chốt, khách
  thứ hai đã trả tiền mới hỏng (tiền vào ví). Loại — B ít hơn ~8 dòng nhưng lỗ tiền.

### P3 — Đơn App nhận `cach_nhan: 'giao'` (A4)
- `donApp.js` (~40 dòng): `docGio` nhận `giao` → `giao { ma_bao_phi, ten (1–100), sdt (/^0\d{8,10}$/), ghi_chu? (≤ 300) }`, khoá lạ trong
  `giao` (vd `phi`) bỏ qua; giao mà giỏ không có món pha (chỉ thẻ / nạp) → `YEU_CAU_KHONG_HOP_LE`. `tai_quan` giữ nguyên từng byte (App cũ).
  `thanDon(…, giao)` thêm `giao` (chỉ 4 khoá) → báo giá + phiên đi đúng orders.js:318. `phi_giao` = `shipping_fee + giam_ship` của taoDon
  (phí gốc; voucher ship nằm ở `giam[]` như v15 → `tong = tam_tinh − Σ giam + phi_giao` vẫn đúng). `bamGio` thêm `giao` KHI CÓ.
  Ghi chú đơn `'Đơn App · giao tận nơi'`. Thân lưu `than` thêm `giao { dia_chi, phi }` → đơn chưa trả hiện `cach_nhan: 'giao'`.
  `GIU_MA` thêm mã giao của quầy (`BAO_PHI_*`, `GIAO_THIEU_NGUOI_NHAN`, `VOUCHER_SHIP_CAN_GIAO`) — lời giữ nguyên.
- Không thu hộ: App chỉ có `qr` / `vi` / `vi_qr` (CACH_TRA sẵn có) — không thêm cách nào.
- **B:** đường riêng tạo đơn giao cho App — trái LUAT §5. Loại.

### P4 — Theo dõi đơn: khối `giao` (A5)
- `donApp.js` (~30 dòng): `tomTatDonThat` thêm MỘT câu `pos_giao_chuyen WHERE order_id IN (…)` cho cả trang (không N+1); `tomDon` thêm
  `giao: { trang_thai, dia_chi, phi, tai_xe: { ten, sdt, bien_so } | null, cap_nhat_luc } | null` — danh sách TRẮNG, không lat / lng / phi_that /
  chenh / phi_huy / loi nội bộ. Chỉ đơn của SĐT token (cùng `CAU_DON` sẵn có). `phi` = phần khách trả (`shipping_fee` của đơn).
- Bảng đổi trạng thái (MỘT hàm `giaoChoApp`):

| pos_giao_chuyen | App | tai_xe |
|---|---|---|
| (đơn chưa trả) | `cho_tra` | null |
| `moi` | `cho_quan_nhan` | null |
| `dang_pha`, `dang_goi`, `chuyen_huy` | `dang_pha` | null |
| `tim_xe` | `tim_tai_xe` | null |
| `doi_tai_xe` | `co_tai_xe` | có |
| `dang_giao` | `dang_giao` | có |
| `xong` | `da_giao` | có |
| `giao_loi`, `da_dong` | `giao_loi` | có (nếu có) |
| `huy` | `da_huy` | null |

  `cap_nhat_luc` = mốc mới nhất trong `tao_luc, nhan_luc, goi_luc, co_xe_luc, lay_hang_luc, xong_luc, huy_luc`.

### P5 — Quầy: màn Giao hàng (B1)
- `giaoHang.js` (~6 dòng): `ghiChuyenDon` — báo phí có `khach_id` → ghi `'moi'`, `nhan_luc` NULL (quầy bấm Nhận đơn → `nhanDon` sẵn có ghi
  `nhan_luc`, giờ gợi ý gọi tài xế tính từ đó). Báo phí quầy (`khach_id` NULL) → `'dang_pha'` y như cũ. `danhSach` thêm `app: true|false`.
- `client/src/pages/GiaoHang/index.jsx` (~2 dòng): nhãn "App" trên thẻ. Build `client/dist`.
- Phần nối với màn "Đơn App": **xem Q1** — tuỳ bạn chọn, thêm ~12 dòng ở `giaoHang.js` + `donApp.js`.

### P6 — Huỷ / hoàn (B2) — rà vùng CHƯA rà (CLAUDE.md §8)
Đọc trong lượt này, đơn App giao đi qua:
- Chưa trả: `POST /api/kh/don/:ma/huy` → `huyPhien` (donApp.js:466) — chưa có đơn, chưa có chuyến; nhả báo phí? KHÔNG (dòng đơn App còn giữ —
  khách báo phí lại). Không tiền nào động.
- Đã trả: `PUT /orders/:id/cancel` (orders.js:1728–1763) → `kiemHuyDonGiao` (quản lý + lý do; `moi` = "Từ chối"; đang có xe → chặn) → hoàn
  TOÀN BỘ vào tài khoản khách (HUY-1, đơn App luôn có SĐT) → `chotHuyGiao`. Màn "Đơn App" huỷ qua CÙNG route (oid). Duyệt hoàn:
  `dongChuyenKhiHoan`. Xoá đơn: `xoaDonGiao`. **Không sửa dòng nào ở đường huỷ / hoàn** — chỉ thêm ca thử canh đơn App giao đi đúng các cổng đó.
- Giao thất bại do khách: thẻ `giao_loi` → "Đóng thẻ" không đụng tiền (giaoHang.js:546) — luật 02.11 "không hoàn" đã đúng; App chỉ hiện chữ (A6).

### P7 — Cài đặt chữ "không hoàn" (A6)
- `giaoHang.js` (~4 dòng): `MAC_DINH.chu_khong_hoan` = hằng số có tên (câu ở Q2) + đọc khoá `giao_chu_khong_hoan` của Cài đặt nếu có + `KIEM`
  (chuỗi 1–300 ký tự) để PUT /settings nhận. Ô sửa trên màn Cài đặt quầy NGOÀI phạm vi → ghi Phát hiện (sửa được qua API Cài đặt đã có).

### P8 — Hợp đồng + thư App (C1, C2)
- `HOP_DONG_API_KH.md`: bảng cửa + phần máy đọc thêm 3 cửa; `/gio/bao-gia`, `POST /don` thêm `giao`; `/don`, `/don/:ma` thêm `giao`; mã lỗi mới;
  bỏ `CHUA_GIAO` khỏi danh sách đang trả (giữ ở nhật ký); `PHIEN_BAN` 22 (chat ghép đổi số nếu main đã lên — phiếu dặn). `loi.js`: thêm mã cửa giao,
  bỏ `CHUA_GIAO`. `cong_cu/thu_HOPDONG_KH.js` phải xanh (không sửa bài nếu không cần).
- `viec/KH-MUA-2/BAO_APPKH.md`: luồng màn, lỗi + lời gợi ý, chữ phải hiện trước khi đặt.

## 3. Mã lỗi (tên THẬT trong code — phiếu ghi "KM_VUOT…", code là `QUA_KHOANG_CACH`)
Báo phí / gợi ý (cùng quầy, giaoHang.js): `AHAMOVE_CHUA_CAI` 503 · `NGOAI_GIO_GIAO` 400 · `CHUA_CAI_DIEM_LAY` 409 · `DIA_CHI_PHAI_CHON_GOI_Y` 400 ·
`GOI_Y_KHONG_CO` 400 · `DIA_CHI_TRONG` 400 · `QUA_KHOANG_CACH` 400 · `AHAMOVE_PHI_0` 502 (GIAO-4, không đổi) · `AHAMOVE_LOI` 502 · `QUA_NHIEU_LAN` 429.
Đặt đơn: `BAO_PHI_KHONG_HOP_LE` 400 · `BAO_PHI_DA_DUNG` 400 · `BAO_PHI_HET_HAN` 400 · `GIAO_THIEU_NGUOI_NHAN` 400 · `VOUCHER_SHIP_CAN_GIAO` 400.

## 4. Ca thử `cong_cu/thu_KHMUA2.js` ↔ nghiệm thu (1-1)
Khuôn thu_KHMUA1.js (kho tạm, payOS giả) + Ahamove giả của thu_GIAO1.js (`AHAMOVE_BASE_URL`, không gọi Ahamove thật). Đỏ trên e055ac3 (chưa có cửa, `CHUA_GIAO`).

| Mục | Ca |
|---|---|
| A1 | dia-chi có khoá gợi ý → danh sách; không khoá → `goi_y:false, data:[]`; không token → 401; trần khách: ca thứ N ĐẠT, N+1 → 429 (ngay dưới / ngay trên); trần IP: hai khách cùng IP, lượt IP thứ N ĐẠT, N+1 → 429 |
| A2 | bao-phi đúng → đủ 7 trường, KHÔNG `lat`/`lng`; `khach_id` ghi đúng; vượt km → `QUA_KHOANG_CACH`; ngoài giờ → `NGOAI_GIO_GIAO`; chưa cài → 503; phí 0 → `AHAMOVE_PHI_0`, không dòng báo phí; Ahamove giả trả 500 → `AHAMOVE_LOI` 502; trần lượt khách + trần IP N / N+1; `loai_xe` trong thân bị bỏ qua |
| A3 | khách A dùng báo phí khách B → `BAO_PHI_KHONG_HOP_LE` (cả bao-gia lẫn /don), không phiên, không dòng đơn App; báo phí của QUẦY → cùng mã; hết hạn → `BAO_PHI_HET_HAN`; hai POST /don CÙNG LÚC cùng báo phí (khoá gửi khác) → đúng 1 phiên, cái kia `BAO_PHI_DA_DUNG` (KHÔNG `DANG_XU_LY`); cùng khoá gửi gửi hai lần cùng lúc → vẫn `DANG_XU_LY` như cũ; báo phí đã có đơn → `BAO_PHI_DA_DUNG`; phiên hết hạn chưa trả → đặt lại cùng báo phí → `BAO_PHI_DA_DUNG` |
| A4 | bao-gia giao: `phi_giao` = phí máy chủ, `tong` = món + phí; App gửi `giao.phi: 0`, `phi_giao: 1`, `shipping_fee: 1` → vẫn phí báo; đơn ví trả đủ → `pos_orders.shipping_fee` = phí báo, chuyến tạo; voucher ship → `giam[]` có `voucher_ship`, `phi_giao` gốc, đơn `giam_ship` đúng; mã giảm % và giảm hạng KHÔNG giảm phí; `cach_tra` ngoài qr / vi / vi_qr (vd `tien_mat`, `khi_nhan`) → `YEU_CAU_KHONG_HOP_LE` (không thu hộ); QR: webhook về đủ → đơn + chuyến; QR về SAU khi phiên hết hạn → tiền vào ví, KHÔNG đơn, KHÔNG dòng `pos_giao_chuyen`, báo phí vẫn bị giữ (thanh-toan.js:212, 242–244) |
| A5 | /don/:ma có `giao` đúng bảng trạng thái (đặt từng trạng thái chuyến), `tai_xe` chỉ khi có; khối không có `lat`,`lng`,`phi_that`,`chenh`; khách B đọc đơn khách A → 404; /don danh sách có `giao`; đơn tại quán → `giao: null` |
| A6 | cai-dat: chưa cài → `mo:false`; đã cài + điểm lấy → `mo:true`, `km_toi_da`, `gio_nhan`; `chu_khong_hoan` = hằng số mặc định, đặt khoá Cài đặt → đổi theo; PUT /settings chuỗi > 300 → từ chối |
| B1 | đơn App giao vào danh sách Giao hàng ở `moi`, `app: true`, `nhan_luc` null; Gọi tài xế ở `moi` → 409 (giaoHang.js:258, chưa nhận chưa gọi); Nhận đơn → `dang_pha`; đơn quầy giao → `dang_pha`, `app: false` (không đổi); nhãn "App" trên thẻ: soi chuỗi trong `client/dist` sau build + thao tác thử tay; Cách 1 (Q1): bấm "Đang làm" ở Đơn App → thẻ sang `dang_pha`, bấm "Nhận đơn" → đơn App `dang_lam`, bấm lần hai ở màn kia → 409 / false |
| B2 | đơn App giao chưa trả: khách huỷ → `da_huy`, không đơn; đã trả: khách huỷ → `DA_TRA_GOI_QUAN`; quầy (quản lý) huỷ ở `moi` → hoàn toàn bộ vào tài khoản, chuyến `huy`; nhân viên thường → 403; huỷ SAU khi đã nhận (`dang_pha`) → phải chọn "đồ đã pha" (`CHON_DO_DA_PHA`) — với Cách 1 điều này đúng cả khi bấm nhận ở màn Đơn App |
| C1 | `node cong_cu/thu_HOPDONG_KH.js` xanh; `CHUA_GIAO` không còn trong loi.js |
| C2 | `BAO_APPKH.md` có đủ: 3 cửa mới, bảng trạng thái giao, mọi mã lỗi mục 3, câu "không hoàn" — đối chiếu tay ở bước 10, ghi từng dòng |
| D4 | bước quy trình: `/soat-bao-mat`, `/ra-soat`, `npm test`, `--day-du`, `cong.js chay` — ghi kết quả ở trang_thai.md |
| D1 | các ca A3/A4/A5 trên + đơn giao chưa thu đủ không gọi xe (đơn quầy ghi nợ → `GIAO_PHAI_THU_DU`) |
| D2 (K5, phải KHÔNG bị chặn) | a) đơn App `tai_quan` y như cũ (băm giỏ không đổi — so với công thức cũ); b) đơn quầy có giao (POST /orders + phiên) → `dang_pha`; c) đơn App giao chốt qua phiên (chứng minh orders.js đủ); d) đơn nạp / thẻ App không giao; e) voucher ship trên đơn App giao; f) App cũ gửi `tai_quan` không có `giao` |
| Hai người cùng bấm | hai POST /don cùng báo phí (A3); hai máy cùng Nhận đơn → một `ok`, một 409 |

## 5. Đột biến `viec/KH-MUA-2/dot_bien.py` (có đối chứng)
`BV-CHU-BAO-PHI` (bỏ kiểm khach_id ở donApp) · `VS-CHU-BAO-PHI-NULL` (cho báo phí quầy NULL lọt) · `VS-CHU-CHI-DAT-DON` (kiểm chủ chỉ ở datDon, bỏ ở báo giá) ·
`VS-TRUNG-CHUNG` (đụng UNIQUE ma_bao_phi trả DANG_XU_LY) ·
`VS-PHI-THAN` (lấy phí từ `b.giao.phi`) · `BV-UNIQUE` (bỏ cột ma_bao_phi trên dòng đơn App) · `BV-GIANH` (bỏ kiểm changes của ghiChuyenDon) ·
`VS-LO-TOA-DO` (thêm lat/lng vào khối giao) · `BV-TRAN-BAO-PHI` (bỏ trần lượt) · `VS-TRAN-LECH` (trần +1) · `BV-MOI` (đơn App ghi dang_pha) ·
`VS-MOI-QUAY` (mọi đơn ghi moi) · `BV-BAM-GIAO` (bamGio bỏ giao) · `VS-PHI-GIAO-RONG` (phi_giao = shipping_fee, quên giam_ship).

## 6. Đường song song phải canh (K4)
- Ba lối tạo đơn có `giao`: POST /orders · phiên quầy · phiên App (QR webhook + ví). Kiểm chủ báo phí chỉ ở lối App (A3); lối quầy dùng báo phí App
  → Phát hiện mục 10. Hai lối của App: báo giá (`tinhThu`, bỏ kiểm người nhận) và đặt đơn — kiểm chủ ở `kiemVaBaoGia` chung.
- Tiền QR về muộn (thanh-toan.js:212, 242–244): đơn có món → vào ví, không đơn, không chuyến — không sửa, có ca thử.
- Hai lối đọc đơn App: `/don` (dsDon) và `/don/:ma` (chiTietDon) — cùng `tomDon`. Đơn chưa trả (than) và đã trả (chuyến) — hai nhánh của `tomTat`.
- `bamGio`, `docGio`, `thanDon`, `dongThan` — bốn chỗ cùng đọc giỏ; grep `cach_nhan` trong donApp.js trước khi sửa.
- Hai màn quầy thấy đơn App giao: "Đơn App" và "Giao hàng" (Q1).
- Huỷ / hoàn / xoá: cancel, refunds (dongChuyenKhiHoan), DELETE — chỉ thêm ca thử, không sửa.

## 7. Phạm vi + ngân sách
File sửa: `server/routes/kh/giao.js` (mới), `kh/index.js` (+2), `kh/loi.js` (+~10), `utils/donApp.js` (+~75), `utils/giaoHang.js` (+~15),
`nang_cap/038_giao_app.js` (mới ~12), `client/src/pages/GiaoHang/index.jsx` (+2) + `client/dist`, `HOP_DONG_API_KH.md`, `cong_cu/thu_KHMUA2.js`
(~450). Ước ~200 dòng code (< 350 ngân sách) + ~450 thử. **Không sửa:** `orders.js`, `giuCho.js`, `giao-hang.js` (nếu ca D2-c xanh), file Cấm.

## 8. Chưa kiểm được (sẽ ghi lại ở báo cáo)
- Ahamove thật: báo phí có tính tiền / có trần lượt không (tài liệu tóm tắt không ghi) — trần đặt bảo thủ, hằng số có tên.
- Turso: UNIQUE + giao dịch với hai yêu cầu cùng lúc chỉ thử trên SQLite tệp (như KET-NOI-1).
- Màn App (chat App KH làm).

## 9b. Soát kế hoạch (agent phụ chỉ đọc, 29.11)
Ngoài phạm vi / Cấm: không có. Đã sửa theo soát: 4a (UNIQUE báo phí rơi vào DANG_XU_LY — tách hai khoá), 4b/4e (kiểm chủ ở hàm chung báo giá +
đặt đơn), 4c (ca QR về muộn), 4g (ca huỷ sau khi nhận ở màn Đơn App), ca thiếu A1 trần IP, A2 AHAMOVE_LOI, A4 không thu hộ + giảm hạng, C2, D4;
bỏ lưới SĐT ở docBaoPhiDon (cách ngắn hơn). Giữ cột `khach_id` (users.js:38–59 không kiểm mẫu tên — quản lý tạo được nhân viên `app_kh:5`).

## 10. Phát hiện (ngoài phạm vi, không sửa)
- Quầy dùng được báo phí của App cùng SĐT khi phiên App còn chờ → khách trả QR xong thì chốt hỏng (orders.js:1115), tiền vào ví. Rủi ro thấp
  (nhân viên phải biết mã 32 ký tự). Chặn hẳn cần luật "báo phí App chỉ qua phiên App" — đề xuất việc sau nếu chủ quán muốn.
- Màn Cài đặt quầy chưa có ô sửa câu "không hoàn" (`giao_chu_khong_hoan`) — sửa qua API Cài đặt; ô giao diện làm sau.
- Phiếu A2 có `so_mon?` trong thân báo phí — không hàm nào dùng (taoBaoPhi không nhận) → bỏ.

## 9. Câu hỏi cho chủ quán
**Q1 — đơn App giao hiện ở HAI màn quầy: "Đơn App" (dải báo + chuông ở mọi màn, nút Đang làm / Xong) và "Giao hàng" (cột Mới, nút Nhận đơn /
Gọi tài xế).** Hai nút "nhận" ở hai chỗ dễ làm nhân viên bấm lệch nhau. Mình đề xuất:
- **Cách 1 (mình đề xuất):** giữ cả hai màn, nhưng "Nhận đơn" (Giao hàng) và "Đang làm" (Đơn App) là MỘT việc: bấm ở đâu cũng chuyển cả hai
  (thẻ giao sang Đang pha + đơn App sang Đang làm, một câu ghi có điều kiện mỗi bảng, một giao dịch). Chuông / dải báo vẫn kêu ở mọi màn như đơn
  App thường. "Xong" ở màn Đơn App vẫn là pha xong; gọi xe chỉ ở Giao hàng. ~12 dòng.
- **Cách 2 (ít dòng nhất):** bỏ bước Mới cho đơn App giao — thẻ giao vào thẳng Đang pha lúc khách trả xong (như đơn quầy), nhận đơn chỉ ở màn Đơn App.
  0 dòng thêm, nhưng cột "Mới" + nút "Từ chối" GIAO-1 dựng sẵn không dùng tới, giờ gợi ý gọi tài xế tính từ lúc khách trả chứ không từ lúc quán nhận.

**Q2 — câu "không hoàn" App hiện trước khi đặt** (mặc định, bạn sửa được sau ở Cài đặt): *"Đơn giao trả trước. Giao không thành công vì người nhận
(không nghe máy, sai địa chỉ, từ chối nhận) thì quán không hoàn tiền."* — bạn giữ câu này hay đổi?

Bạn trả lời "Cách 1" (hoặc "Cách 2") + "giữ câu" (hoặc câu mới) là máy làm tiếp tới hết.
