# DOC-BAO-CAO-1 — kế hoạch (CHỜ DUYỆT)

Phiếu: cửa CHỈ ĐỌC cho app Chi Mai kéo số · lý do phát sinh "Xuất sang Chi Mai" · khung màn "Cài đặt riêng" (PIN chủ quán) + thẻ "Kết nối Chi Mai".
Việc bảo mật (mở dữ liệu ra ngoài) → dừng ở đây chờ chủ quán duyệt. Mọi số dòng dưới đây đọc trong lượt này (25.12, HEAD `194ef5d`).

## 0. Tóm tắt lời thường (cho chủ quán)
- POS mở **một cửa chỉ đọc** `/api/chimai/...` cho máy chủ app Chi Mai lấy số: danh mục nguyên liệu, công thức, tiêu hao nguyên liệu theo ngày, bán theo
  ngày, phiếu nhập, tổng nạp / tiêu ví theo ngày. **Không có SĐT, tên khách, số dư từng khách.** Cửa chỉ cho ĐỌC — không có đường nào ghi được vào POS.
- Chìa để mở cửa là **một khoá riêng** chủ quán tạo trong Cài đặt › PIN chủ quán › **Cài đặt riêng** (hỏi PIN mỗi lần vào). Khoá hiện đúng một lần;
  POS chỉ giữ dấu băm. Thu hồi là khoá cũ hết dùng ngay. Mỗi lần Chi Mai đọc, POS ghi một dòng nhật ký (lúc nào, đọc gì, mấy dòng, từ IP nào).
- Kho: thêm lý do **"Xuất sang Chi Mai"** vào Phát sinh (đường phiếu + duyệt cũ). Phiếu này trừ kho POS nhưng **không hiện trong Hao hụt / giá vốn** ở Đối soát.
- Ước lượng ~650 dòng code + ~450 dòng bài thử + ~150 dòng hợp đồng `HOP_DONG_CHI_MAI.md` — dưới ngưỡng tách 700 dòng code (câu hỏi Q8).
- Có 8 câu cần chủ quán xác nhận (mục 7) — mỗi câu đã có đề xuất của mình, bạn chỉ cần trả lời "đồng ý" hoặc chọn khác.

## 1. Đã đọc (vùng ảnh hưởng — LUAT §9.1)
| Thứ | Chỗ (file:dòng) | Ghi chú |
|---|---|---|
| Lý do phát sinh | `server/kho/tinh.js:206` `SU_CO = ['hong','do_vo','het_han','noi_bo','khac']`; `client/src/pages/Kho/chung.js:34-38` `SU_CO` / `TEN_SU_CO` / `SU_CO_KHONG_SUA` | cột `kho_phieu.su_co` là `TEXT` không CHECK (`nang_cap/007_kho_nhap_hang.js:11`) → **không cần bước CSDL cho lý do mới** |
| Tạo / duyệt phiếu PS | `server/kho/phatSinh.js:87-129` `taoPhatSinh`, `:132-161` `ghiKhoPhatSinh`, lô FEFO `:16-17` (KỂ CẢ lô quá hạn) | hạn mức chỉ cho `noi_bo` (`:108-109`); tự duyệt theo vai / công tắc (`:110`) |
| Gợi ý "món nào" | `phatSinh.js:22-49` `goiY` — `het_han`, `noi_bo` riêng; còn lại = nguyên liệu + thành phẩm | |
| Hao hụt Đối soát | `server/kho/lamLai.js:174-177` khối `phat_sinh` lấy PS `da_duyet` `su_co NOT IN (ban_hang, lam_lai)` — **giá vốn = Σ\|lượng\| × đơn giá** | chỗ DUY NHẤT cộng giá vốn phiếu PS ra báo cáo (grep `gia_von` server/: chỉ kho + lamLai) |
| Hao hụt kiểm kê | `server/kho/haoHut.js:15` `LOAI_DUNG = ('ban','xuat')` — "đã dùng" KHÔNG gồm phát sinh | đã đúng, không sửa |
| Hộ kinh doanh | `nang_cap/099_ho_kinh_doanh.js:21-23` `ho_id` ở `pos_orders`, `pos_phien_thanh_toan`, `pos_balance_transactions` (dòng không gắn đơn); NULL = hộ 1 (`ho/tinh.js:63`) | phiếu kho KHÔNG có hộ — chỉ suy được qua đơn |
| Bán theo món | `server/routes/reports.js:202-240` `/products`: `SUM(oi.quantity)`, `SUM(oi.total_price)`, vị từ `sqlTinhDoanhThu('o')` (`hoan/tinh.js:40`), `oi.product_id > ID_NAP_TU`, `DATE(o.created_at)` | "hàm tiền" dùng lại = `sqlTinhDoanhThu` + `ID_NAP_TU` |
| Kênh | `pos_don_kenh` (`nang_cap/089_ban_kenh.js`), đơn App = `pos_phien_thanh_toan` ⨝ `pos_don_app` (vd `utils/donQuay.js:37`) | không có hàm "kênh của đơn" chung trong SQL |
| Ví nạp / tiêu | `utils/doiSoat.js:190-191` (`vi.nap` = Σ topup; `vi.chi` = Σ `balance_amount + parent_balance_amount` đơn completed) | |
| Công thức + cỡ | `kho_cong_thuc` (`001_kho.js:55-62`), `tinh.trienKhai` (`kho/tinh.js:33`), hệ số cỡ `pos_mon_co.he_so` (`088_co_ly.js:21-26`), `banHang.js:41-43,59-68` | |
| Khuôn khoá chỉ đọc có sẵn | `utils/khoaSaoLuuPos.js` (băm SHA-256, `timingSafeEqual`, trần lượt trong bộ nhớ `chanLuot`), cửa `routes/backup.js:467-480`, quản lý khoá `:495-512` (chủ quán + PIN) ; `nd/khoaSaoLuu.js` | **dùng lại khuôn**, không chế khuôn mới |
| IP thật | `index.js:60-63` ghi đè `req.ip = ipKhach(req)` (DANG-NHAP-2) | `req.ip` đã là IP thật mọi nơi |
| CORS | `index.js:73-78` `origin: '*'` cho mọi `/api` trừ `/api/nd` (gắn trước, `:67-68`) | cửa Chi Mai gắn TRƯỚC cors như `/api/nd` → trình duyệt không gọi được |
| PIN chủ quán | `utils/pinChuQuan.js:55-67` `kiemPinChuQuan` (5 sai / 15 phút → 423); `utils/quyenThem.js:43` `CHI_CHU` (không trao) | |
| Sao lưu | `routes/backup.js:62-130` `BACKUP_TABLES` (boCot), `:244-270` `BANG_KHONG_KHOI_PHUC`, `:282` `LUON_BO_SO_TIEN`; bài `cong_cu/thu_SAOLUU2.js:110` D2c đòi MỌI bảng mới có trong `BACKUP_TABLES` | bảng khoá + nhật ký phải vào đủ ba danh sách |
| Màn Cài đặt | `client/src/pages/CaiDat/theCaiDat.js:5-15` (`pin: 'chi_chu_quan'`), `PinChuQuan.jsx`, `KhoaSaoLuuPos.jsx` (khuôn thẻ khoá), `components/HoiPin.jsx` | |

**Chưa rà được:** nhánh `viec/*` đang mở (người gác chặn `git ls-remote` — GIT-LENH). Phiếu kê 7 việc song song; bước CSDL lấy **110** (số tạm phiếu cho).

## 2. Thiết kế + phương án

### Phần 1 — Khoá + nhật ký (CSDL)
- **A (chọn):** bước `server/nang_cap/110_chi_mai.js` tạo 2 bảng:
  - `pos_chimai_khoa (id, ma_bam TEXT NOT NULL UNIQUE, tao_luc, tao_boi, thu_hoi_luc, thu_hoi_boi)` + chỉ mục duy nhất một phần
    `ON pos_chimai_khoa((1)) WHERE thu_hoi_luc IS NULL` → **tối đa MỘT khoá đang dùng** kể cả hai lần bấm Tạo cùng lúc (đua → một bên thua UNIQUE).
    Dòng cũ giữ lại (lịch sử tạo / thu hồi hiện trên thẻ) — không xoá.
  - `pos_chimai_nhat_ky (id, luc, khoa_id, cua, tu, den, trang, so_dong, ip)` — chỉ thêm.
  ~30 dòng. Rủi ro thấp.
- **B:** một dòng JSON trong `pos_settings` như `khoaSaoLuuPos.js`. Ít bảng hơn nhưng phải lọc thêm ở 5 chỗ đọc `pos_settings` (GET/PUT `/settings`,
  `docBang`, `demDong`, khôi phục `m.dong`) + Nhật ký Cài đặt — **nhiều đường song song hơn**, và vẫn cần bảng nhật ký. Bỏ.
- Sao lưu (`backup.js`): cả hai bảng vào `BACKUP_TABLES` (khoá: `boCot: ['ma_bam']` — băm không ra tệp, tiền lệ `pos_tram_in`) + `BANG_KHONG_KHOI_PHUC`
  (tệp cũ không làm sống lại khoá đã thu hồi / xoá nhật ký); `pos_chimai_khoa` thêm vào `LUON_BO_SO_TIEN` (máy mới không nhận khoá của máy cũ); cả hai vào
  `BANG_CHI_CHU_XEM` (`backup.js:238` — `/backup/info` chỉ chủ quán thấy tên + số dòng, quản lý có `export_data` không thấy). ~5 dòng.
- Nhật ký Cài đặt: tạo / thu hồi khoá ghi qua `nk.ghi` như khoá sao lưu tự động (`backup.js` `NK_KHOA`) — bộ chụp chỉ cột không bí mật
  (`id, tao_luc, thu_hoi_luc`), sổ hiện "đã đổi". ~4 dòng.

### Phần 2 — Mô-đun `server/chimai/` (khuôn "mục nghiệp vụ mới" LUAT §3)
| File | Việc | Ước lượng |
|---|---|---|
| `khoa.js` | `taoKhoa(nguoi)` → `cmk_` + 32 byte ngẫu nhiên base64url, MỘT giao dịch: thu hồi khoá đang dùng + chèn băm; `thuHoi(nguoi)`; `khoaDung(chuoi)` → `{ id }` \| null (tra theo băm SHA-256 + `thu_hoi_luc IS NULL`); `trangThai()` (không băm) | ~55 |
| `tinh.js` | phép thuần: mã dòng ổn định, cắt trang, kiểm `trang` | ~30 |
| `duLieu.js` | 6 câu đọc (mục 3) + `ghiNhatKy` | ~170 |
| `duong.js` | router cửa ngoài: trần lượt → xác thực Bearer → GET 6 cửa → mọi đường khác 404 `KHONG_CO_CUA` | ~70 |
| `caiDat.js` | router `/api/pos/cai-dat-rieng` (vé POS, CHỈ owner): `POST /vao {pin}` → dữ liệu mọi thẻ của khung (hôm nay: `chimai`); `POST /chimai/khoa {pin}`; `POST /chimai/khoa/thu-hoi {pin}` | ~60 |
- Xác thực: `Authorization: Bearer cmk_…` — không nhận JWT nhân viên (vé POS gửi vào → 401), không nhận token khách, không nhận khoá `posk_` / `ndk_`.
  Sai / thiếu / đã thu hồi → 401 `CHUA_DANG_NHAP` (một câu chung, như `backup.js:471`).
- Trần lượt: 60 lần / phút / IP (Q5), đúng lẫn sai, ghi lượt TRƯỚC khi so khoá → 429 `QUA_NHIEU_LAN`. **B (chọn, sau soát):** bộ đếm ~10 dòng ngay trong
  `chimai/duong.js` (khuôn `khoaSaoLuuPos.js:22-30`). **A (bỏ):** tách `utils/demLuot.js` dùng chung — hôm nay đã có 4 bộ đếm trong bộ nhớ
  (`gioiHanDangNhap.js`, `khoaSaoLuuPos.js`, `khoaTramIn.js`, nd), gom một bộ chưa đạt "một quy tắc một hàm", lại phải sửa `khoaSaoLuuPos.js` đang chạy
  (mất neo `viec/SAOLUU-DEM-1/dot_bien.py`). Gom cả 4 = việc riêng sau → ghi Phát hiện.
- Gắn trong `server/index.js` (+2 dòng): `app.use('/api/chimai', doYeuCau); app.use('/api/chimai', require('./chimai/duong'))` **TRƯỚC** `cors` (`:73`) —
  khuôn `/api/nd` (`:67-68`): không có tiêu đề CORS → trình duyệt không gọi được, chỉ máy chủ Chi Mai gọi (Q6). Router tự đọc tham số GET, không cần
  `express.json`. `/api/pos/cai-dat-rieng` gắn cạnh các route `/api/pos/*` (`authenticate` trong router). Chú thích mới trong `index.js` KHÔNG chứa chữ
  `khoaSaoLuuPos` / `tu-dong` / `SAOLUU-DEM` (bài `thu_SAOLUUDEM1.js:128` B3 dò các chữ này). Bài `thu_NDAPI1.js:150-151` A2 khoá số dòng `index.js` thêm so với
  gốc (= 37) → **chắc chắn đỏ**: sửa con số thành 37 + số dòng mới — bài sửa thường (LUAT §6.8–6.9: bản mới đỏ trên gốc), ghi `SỐ CA`.
- Lỗi mạng tới kho: `mocLoiKho` chỉ gắn `/api/pos` (`index.js:93`) → bắt lỗi của router Chi Mai gọi `traLoiKho(res, e)` trước (503 `KHO_MAT_KET_NOI` như
  quầy), còn lại 500 `LOI_MAY_CHU`.
- Không ghi khoá / tiêu đề `Authorization` ra log. Dòng log chung (`index.js:87-90`) chạy SAU chỗ gắn → không có dòng log đường cho cửa này; nhật ký riêng thay.
- Lỗi theo luật chung `{ error, code }`; lỗi nội bộ → 500 `LOI_MAY_CHU` không kèm `err.message`.
- Nhật ký đọc: ghi SAU khi đọc xong, TRƯỚC khi trả; ghi hỏng → 500 (không có lần đọc nào không vào nhật ký).

### Phần 3 — Dữ liệu cửa trả (danh sách trắng trường — khoá bằng bài thử so BẰNG)
Tham số chung: `tu`, `den` (YYYY-MM-DD giờ VN) — **dùng lại `haoHut.khoangNgay`** (`haoHut.js:131`: tu ≤ den, ≤ 366 ngày, ngày thật) → sai 400 `NGAY_SAI`;
`trang` (1, 2, …; 500 dòng / trang, xếp theo mã dòng) → trả `trang`, `con_nua`. Mỗi dòng có `ma` ổn định. Kéo lại cùng khoảng = **thay** toàn bộ dòng
của khoảng đó theo `ma` (hợp đồng ghi rõ — dòng của phiếu bị huỷ / sửa sẽ biến mất, Chi Mai không cộng dồn).

| Cửa | Dòng | `ma` |
|---|---|---|
| `GET /api/chimai/nguyen-lieu` | `{ ma, ma_nl, ten, don_vi_luu, nhom, dang_dung }` (không giá — giá ở phiếu nhập) | `nl:<id>` |
| `GET /api/chimai/cong-thuc` | `{ ma, mon_id, mon, co, ma_nl, luong }` — lượng NL (đơn vị lưu) bán 1 ly món ở cỡ đó trừ kho = gọi THẲNG `banHang.canCuaItems([{ product_id, co, quantity: 1 }], ctx)` (`banHang.js:59-75`, ctx của `docKhaNang`). Món làm sẵn lúc bán trừ thành phẩm → không ra dòng NL (khỏi cộng đôi với dòng pha chế ở tiêu hao) | `ct:<món>:<cỡ>:<nl>` |
| `GET /api/chimai/tieu-hao?tu&den` | `{ ma, ngay, ho, ma_nl, loai, luong }` — `luong` đơn vị lưu, dương = ra kho; `kiem_ke` có dấu (âm = thiếu) | `th:<ngày>:<hộ\|0>:<nl>:<loại>` |
| `GET /api/chimai/ban?tu&den` | `{ ma, ngay, ho, mon_id, mon, co, kenh, so_ly, doanh_thu }` | `ban:<ngày>:<hộ>:<món>:<cỡ>:<kênh>` |
| `GET /api/chimai/phieu-nhap?tu&den` | `{ ma, so_phieu, ngay, ma_nl, so_luong, don_vi, gia }` (phiếu PN `da_duyet`, dòng `nhap`; `gia` = đơn giá POS / đơn vị lưu) | `pn:<id dòng>` |
| `GET /api/chimai/vi?tu&den` | `{ ma, ngay, ho, nap, tieu }` | `vi:<ngày>:<hộ>` |

Quy tắc từng loại (một câu SQL mỗi cửa, ở `chimai/duLieu.js`):
- **tiêu hao** — dòng phiếu `da_duyet`, `nguyen_lieu_id` có, ngày = `substr(p.duyet_luc,1,10)` = lúc kho thật sự trừ (phiếu bán / làm lại / pha bỏ duyệt
  ngay lúc tạo). Khác Đối soát một chỗ: khối Hao hụt lấy ngày làm lại theo `l.luc` lúc xin (`lamLai.js:171`) — lượt chờ duyệt qua 0 giờ rơi khác ngày
  (hợp đồng ghi rõ; ca E7):
  `ban` = dòng `ban` (phiếu PS `ban_hang`) TRỪ đồ đã pha bỏ của đơn huỷ (cùng vị từ `lamLai.js:178-179`) · `pha_che` = dòng `xuat` (PX) ·
  `hao_hut` = dòng `phat_sinh` có `su_co` thuộc lý do hao hụt (gồm `lam_lai`) + đồ pha bỏ của đơn huỷ (Q4) · `kiem_ke` = dòng `kiem_ke` ·
  `xuat_chi_mai` = dòng `phat_sinh` `su_co = 'chi_mai'`. Không tính `nhap`, `dat`, `thanh_pham`, `ket_qua`, `chuyen_lo`.
  Hộ: dòng gắn đơn (bán, làm lại → `kho_lam_lai.don_hang_id`) lấy `COALESCE(o.ho_id, 1)`; còn lại `null` = kho chung (Q1).
- **bán** — CÙNG vị từ + cột của Báo cáo › Sản phẩm (`reports.js:208-221`): `sqlTinhDoanhThu('o')`, `oi.product_id > ID_NAP_TU`, `so_ly = SUM(quantity)`,
  `doanh_thu = SUM(total_price)`, ngày `DATE(o.created_at)`; thêm nhóm hộ `COALESCE(o.ho_id,1)` + kênh (`pos_don_kenh` → `tien_to` của kênh;
  đơn App → `APP`; còn lại `QUAY`). Dùng lại `sqlTinhDoanhThu` / `ID_NAP_TU` — KHÔNG chép vị từ (Q7).
- **ví** — nạp = Σ `amount` dòng `topup` (hộ: đơn gắn → `o.ho_id`, không gắn → `t.ho_id`, NULL → 1); tiêu = Σ `balance_amount + parent_balance_amount`
  đơn `completed` theo `o.ho_id`. CÙNG định nghĩa với `doiSoat.js:190-191` (`vi.nap` / `vi.chi`) — bài thử so Σ mọi hộ = `tongHop(tu,den).vi` từng ngày.

### Phần 4 — "Xuất sang Chi Mai" (kho)
- `server/kho/tinh.js:206` thêm `'chi_mai'` vào `SU_CO` + hằng tên `SU_CO_CHI_MAI = 'chi_mai'` (một chỗ). Khối Hao hụt `lamLai.js:176` THÊM vế
  `AND p.su_co <> ?` (truyền hằng) — không viết lại `NOT IN (?, ?)` (giữ neo `viec/LAM-LAI-1/dot_bien.py:125`; `'ban_hang'` / `'lam_lai'` đã có tên
  `banHang.SU_CO_BAN` / `lamLai.SU_CO`). `chimai/duLieu.js` xếp loại `hao_hut` bằng CÙNG ba hằng đó.
- `phatSinh.goiY`: `chi_mai` → chỉ nguyên liệu đang dùng (Q2). `taoPhatSinh` chặn `san_pham_id` / lô thành phẩm khi `chi_mai` → 400 `DONG_SAI` (+3 dòng).
- Lô (Q2): chủ quán chọn "lô còn hạn" → `chi_mai` trừ lô **còn hạn** FEFO (như bán, `banHang.js:131`); thiếu lô còn hạn → phần thiếu ghi không lô (như
  nguyên liệu ở phát sinh hôm nay). +3 dòng ở `ghiKhoPhatSinh`, KHÔNG sửa dòng `loCua` (`phatSinh.js:17` — neo `viec/KHO-2b/dot_bien.py:44`). Chọn "như
  phát sinh khác" → không thêm dòng nào.
- Duyệt: giữ nguyên luật phát sinh (quản lý tự duyệt; nhân viên theo công tắc "nhân viên xuất kho cần duyệt"); không hạn mức (Q3).
- Client: `client/src/pages/Kho/chung.js:34` thêm `chi_mai: 'Xuất sang Chi Mai'` → tự có ở bước 1 Phát sinh, tab Thẻ nguyên liệu, nhãn Danh sách phiếu / Xem phiếu.
- Đối soát Hao hụt (`KhoiHaoHut.jsx`) không thấy phiếu `chi_mai` (máy chủ đã loại) — không sửa client.

### Phần 5 — Màn "Cài đặt riêng" + thẻ "Kết nối Chi Mai"
- **A (chọn):** trong thẻ `PinChuQuan.jsx` (đã `chi_chu_quan`) thêm ô **"Cài đặt riêng"** → mở `HoiPin` → gọi `POST /cai-dat-rieng/vao {pin}` → hiện
  `CaiDatRieng.jsx` (khung: danh sách thẻ, hôm nay một thẻ `KetNoiChiMai`). Rời thẻ / tải lại trang = mất dữ liệu trong bộ nhớ → vào lại phải gõ PIN.
  Máy chủ là cổng thật: dữ liệu thẻ CHỈ trả qua `POST /vao` có PIN đúng; quản lý / nhân viên → 403 `CHI_CHU_QUAN` trước khi kiểm PIN (không tốn lượt).
  DONVI-1b thêm thẻ "Hộ kinh doanh" = thêm một khoá vào câu trả lời `/vao` + một thẻ trong `CaiDatRieng.jsx`.
- **B:** thẻ mới `caiDatRieng` trong `theCaiDat.js` + `App.jsx` + vé "Cài đặt riêng" ngắn hạn ký sau PIN. Nhiều file hơn (+~60 dòng), thêm một loại vé phải
  canh. Bỏ.
- Thẻ Kết nối Chi Mai (khuôn `KhoaSaoLuuPos.jsx`): trạng thái (có / chưa có khoá, tạo lúc / bởi), **Tạo khoá** (PIN; đã có thì hỏi lại "khoá cũ ngừng ngay"),
  **Thu hồi** (PIN), khoá mới hiện một lần + nút Chép, **nhật ký đọc gần nhất** (50 dòng: lúc · cửa · khoảng ngày · số dòng · IP), **danh sách loại dữ liệu**
  cửa trả (lời thường, lấy từ máy chủ — một nguồn với hợp đồng). ~150 dòng client.

### Phần 6 — Hợp đồng `HOP_DONG_CHI_MAI.md` (mới, khuôn `HOP_DONG_API_KH.md`)
`PHIEN_BAN: 1`, Chung (địa chỉ có `www`, Bearer, giờ VN, gọi từ máy chủ, trần lượt, kéo lại = thay theo `ma`), bảng cửa, khối máy đọc `HOP_DONG_MAY_DOC`
(danh sách trường từng cửa — bài thử đọc khối này so BẰNG với câu trả lời thật), nhật ký. Không đụng `/api/kh` / `HOP_DONG_API_KH.md`.

## 3. Ngân sách
| Phần | Dòng |
|---|---|
| CSDL 110 + sao lưu | ~35 |
| `server/chimai/*` (5 file) + `index.js` | ~400 |
| Kho (tinh, phatSinh, lamLai) | ~15 |
| Client (PinChuQuan, CaiDatRieng, KetNoiChiMai, chung.js, api.js) | ~180 |
| **Code** | **~630** |
| Bài thử `cong_cu/thu_DOCBAOCAO1.js` + `kiem_tra_truoc_khi_giao.js` +1 | ~450 |
| `HOP_DONG_CHI_MAI.md` | ~150 |
| `viec/DOC-BAO-CAO-1/dot_bien.py` | ~50 |

## 4. Ca thử ↔ Nghiệm thu (bài `cong_cu/thu_DOCBAOCAO1.js` — máy chủ THẬT trên kho tạm, khuôn `thu_SAOLUUDEM1.js`)
| Nghiệm thu | Ca |
|---|---|
| Bài thử đỏ trên gốc → xanh | toàn bài chạy trên `194ef5d` (chưa có `/api/chimai`) → đỏ; ghi `bang_chung_do.txt` + `SỐ CA` |
| Không khoá → 401 | A1 không tiêu đề · A2 `Bearer` rỗng · A3 khoá sai (đúng tiền tố `cmk_`) · A4 vé JWT chủ quán · A5 khoá `posk_` sao lưu |
| Khoá đã thu hồi → 401 | A6 tạo → thu hồi → gọi bằng khoá cũ = 401 ngay · A7 tạo khoá 2 → khoá 1 = 401, khoá 2 = 200 |
| Khoá đúng → 200 | A8 cả 6 cửa = 200 `success: true` |
| Cửa ghi → không có cửa | A9 POST / PUT / DELETE / PATCH lên từng đường + đường lạ, có khoá đúng → 404 `KHONG_CO_CUA`; CSDL không đổi (đếm dòng các bảng trước / sau) |
| Ca "không lộ" (danh sách trắng, so BẰNG) | B0 dữ liệu gieo đủ để MỖI cửa ≥ 1 dòng và MỖI `loai` tiêu hao (ban, pha_che, hao_hut, kiem_ke, xuat_chi_mai) ≥ 1 dòng — thiếu thì B1 ĐỎ, không tự xanh · B1 mỗi cửa: tập khoá TẦNG NGOÀI (`success, data, trang, con_nua`) và tập khoá mỗi dòng == khối máy đọc của hợp đồng == danh sách viết tay trong bài · B2 chuỗi trả về không chứa SĐT / tên khách / PIN đã gieo (dò cả thân) · B3 câu trả lời `/vao` không có `ma_bam` |
| "Kéo lại không cộng đôi" | C1 gọi 2 lần cùng khoảng → cùng tập `ma`, mỗi `ma` một lần · C2 gieo 501 nguyên liệu (chèn thẳng CSDL) → `/nguyen-lieu` có 2 trang, `ma` không trùng giữa trang, trang 2 đúng 1 dòng (ngay trên / ngay dưới 500) · C3 thêm đơn món có `ma` xếp GIỮA các dòng cũ rồi kéo lại → mọi dòng cũ giữ nguyên `ma` + số, dòng mới đúng số, tổng không cộng đôi (bắt VS-MA-DONG: mã theo số thứ tự sẽ lệch) |
| Xuất sang Chi Mai: trừ kho | D1 tạo phiếu `chi_mai` 300 g NL A → tồn A giảm đúng 300 (số tay) |
| …KHÔNG vào hao hụt / giá vốn / báo cáo hao hụt | D2 `GET /reports/doi-soat/hao-hut` khối `phat_sinh` không có `chi_mai`, tổng giá vốn không đổi so với trước phiếu (đối chứng: phiếu `hong` cùng lượng CÓ vào) · D3 chốt kiểm kê tối SAU phiếu `chi_mai` → ảnh chốt `da_dung` của NL A không có 300 g (`haoHut.js:15`) |
| …có ở cửa đọc loại riêng | D4 `/tieu-hao` có dòng `loai: 'xuat_chi_mai'` 300 g, KHÔNG có ở `hao_hut` · D1b phiếu `chi_mai` CHỜ DUYỆT (nhân viên, công tắc bật) → chưa trừ, duyệt xong mới trừ + mới ra cửa đọc · D1c chủ quán SỬA phiếu `chi_mai` 300 → 200 → tồn, cửa đọc, khối Hao hụt đều theo số mới (sửa giữ `su_co`) |
| K5: lý do cũ như cũ | D5 mỗi lý do `hong/do_vo/het_han/noi_bo/khac` vẫn tạo được, vẫn vào khối Hao hụt như trước (số tay) · D6 `noi_bo` vượt hạn mức vẫn chờ duyệt · D7 `het_han` vẫn trừ lô quá hạn đã chọn |
| Số bán khớp báo cáo cùng ngày | E1 Σ `/ban` theo món·cỡ trong một ngày == `/reports/products?from=&to=&limit=1000` (số ly, doanh thu — truyền `limit`, mặc định 20 sẽ so lệch tập) · E2 đơn huỷ / đơn nạp / đơn thử không vào (như báo cáo) · E3 đơn hoàn tiền có duyệt vẫn ở ngày bán (cùng vị từ) |
| Tiêu hao khớp | E4 số tay: đơn bán 2 ly món pha tại chỗ (công thức 20 g) → `ban` 40 g ngày đó, hộ của đơn · E5 phiếu pha chế / kiểm kê / hao hụt → đúng loại, đúng lượng · E6 Σ ví mọi hộ == `doiSoat.tongHop(tu,den).vi` · E7 lượt làm lại xin 23:50, duyệt 00:10 hôm sau → tiêu hao `hao_hut` ở ngày DUYỆT (đúng hợp đồng) |
| Màn Cài đặt riêng: không PIN → không vào | F1 `/vao` không PIN / PIN sai → 400 `PIN_CHU_QUAN_SAI`, không dữ liệu · F2 tạo / thu hồi không PIN → không đổi gì |
| Quản lý / nhân viên → 403 | F3 `/vao`, tạo, thu hồi bằng vé quản lý (kể cả quản lý có đủ 14 quyền thêm) / nhân viên → 403, không tốn lượt PIN |
| Ảnh màn 390 + 1024 | G (tay máy): Playwright chụp thẻ PIN chủ quán › Cài đặt riêng (hỏi PIN, thẻ Kết nối Chi Mai có khoá mới + nhật ký) và Phát sinh bước 1 có "Xuất sang Chi Mai" → `viec/DOC-BAO-CAO-1/anh/` + mục `## Ảnh để chủ quán chốt` trong `trang_thai.md`. "Rời màn rồi vào lại phải gõ PIN" phía trình duyệt chỉ có ảnh — ghi **CHƯA KIỂM** (máy chủ là cổng thật: F1–F3) |
| Thêm (bảo mật / K4) | H1 khoá chỉ lưu băm: bảng không có chuỗi khoá · H2 tệp "Sao lưu toàn bộ" không có `ma_bam` / khoá · H3 trần 60 / phút: lượt 61 = 429, IP khác vẫn 200 · H4 nhật ký: mỗi lần đọc thành công đúng 1 dòng (cửa, tu, den, số dòng, IP = `cf-connecting-ip` gửi) · H5 câu trả lời không có `Access-Control-Allow-Origin` · H6 hai lần Tạo cùng lúc → đúng MỘT khoá đang dùng · H7 chèn thẳng dòng khoá đang dùng thứ hai vào CSDL → lỗi UNIQUE (khoá chỉ mục một phần; H6 một mình không phân biệt có / không chỉ mục vì giao dịch tuần tự) |

Ca "hai người cùng bấm" (việc chạm kho): H6 (tạo khoá đua) + D8 hai phiếu `chi_mai` cùng lúc lấy cùng lô → tồn không âm sai (đường phiếu cũ đã canh — ca chỉ xác nhận).

## 5. Đường song song phải canh (K4)
- Khoá: tệp sao lưu (export-all, export/:table, cửa tự động `tu-dong` dùng chung `dungTepSaoLuu`) · khôi phục danh mục / sổ tiền · `/backup/info` (đếm dòng —
  không lộ) · dọn dữ liệu thử (`routes/don-thu.js` — kiểm có xoá bảng theo danh sách không) · log (không in khoá).
- Lý do `chi_mai`: `lamLai.doiSoat` (hao hụt) · `haoHut.daDungKy` (đã không tính PS) · `daDungNoiBo` (chỉ `noi_bo`) · `viec.js:136-137` diễn biến kho
  (nhãn) · sửa phiếu `duong.js:375-397` (giữ `su_co`) · giả lập `cong_cu/gia_lap` (nếu xổ ngẫu nhiên từ `SU_CO` — rà khi làm) · `TheNguyenLieu.jsx:200` (tab tự thêm).
- Cửa đọc: gắn trước `cors` + trước SPA fallback (`index.js:222-228`) · `doYeuCau` đo (`thu_KETNOI1.js:662-666` F1 dò đúng chuỗi `app.use('/api', doYeuCau);`
  → vẫn xanh nhưng không canh cửa Chi Mai — ca H8: gọi cửa Chi Mai làm `ket_noi` của `/health` đếm thêm yêu cầu) · bộ lỗi chung (`index.js:231`) ·
  `thu_DANGNHAP2.js:399-404` J14 (middleware IP thật phải đứng đầu — gắn sau dòng 63 là qua) · `thu_NDAPI1` A2 (sửa số dòng) · `thu_SAOLUUDEM1` B3 (chữ chú thích).
- Neo đột biến của việc cũ (ngoài Phạm vi, không sửa được): kế hoạch tránh sửa đúng các dòng neo — `lamLai.js:176` (THÊM vế, không viết lại), `phatSinh.js:17`
  (không đụng), `khoaSaoLuuPos.js` + `backup.js:469` (không đụng).
- Hiển thị (nhẹ, giữ): `viec.js:136-137` diễn biến phát sinh `chuY: true` → phiếu Xuất sang Chi Mai cũng hiện "chú ý" ở Việc hôm nay; `TheNguyenLieu.jsx:199-200`
  tự thêm tab "Xuất sang Chi Mai" dưới "Xuất / hao hụt" — đúng ý (xuất nhanh từ thẻ nguyên liệu).
- `cong_cu/khop/bang_noi.js` (có trong Phạm vi): bộ khớp tiền chỉ quét câu trả lời của các "nơi" đơn / bill / báo cáo ngày mà kịch bản bán gọi
  (`bang_noi.js:256-262,334-340`); cửa Chi Mai không thuộc luồng bán của quầy / App và số của nó đã có trọng tài riêng (E1 so `/reports/products`, E6 so
  `tongHop`). **Không thêm vào bảng NOI** — ghi lý do vào `trang_thai.md`; chủ quán / chat muốn thêm thì là bước nhỏ sau.
- Giá nhập ra ngoài: LUAT §4 "không trả ra ngoài giá vốn"; `/phieu-nhap` trả `gia` (giá nhập POS) vì phiếu mục 4 do chủ quán chốt 25.12 — **ngoại lệ chủ quán
  đã duyệt**, ghi trong hợp đồng + báo cáo.

## 6. Luồng hợp lệ phải KHÔNG bị chặn (K5)
1. Phát sinh 5 lý do cũ: tạo, tự duyệt / chờ duyệt, duyệt, sửa, huỷ như cũ (D5–D7).
2. Khối Hao hụt Đối soát với dữ liệu cũ (không có `chi_mai`) ra đúng số cũ (D2 đối chứng).
3. Khoá sao lưu tự động `posk_` vẫn lấy tệp được, trần 6 / giờ như cũ (`khoaSaoLuuPos.js` không sửa; `thu_SAOLUUDEM1.js` xanh).
4. Chủ quán đổi / đặt PIN, thẻ PIN chủ quán như cũ (thêm ô, không đổi phần cũ).
5. Báo cáo › Sản phẩm, Đối soát ví: không đổi một ký tự SQL (chỉ đọc chung hàm `sqlTinhDoanhThu`).
6. Sao lưu / khôi phục tệp cũ (không có hai bảng mới) vẫn chạy.

## 7. Câu hỏi cho chủ quán (mỗi câu có đề xuất)
- **Q1 — Hộ của tiêu hao không gắn đơn.** Phiếu kho không có hộ: chỉ dòng BÁN (và làm lại) suy được hộ qua đơn. Pha chế, hao hụt, kiểm kê, xuất Chi Mai:
  **đề xuất trả `ho: null` = "kho chung của quán"**, Chi Mai tự chia (vì POS là một kho). Hay muốn gán theo hộ đang bán lúc ghi phiếu?
- **Q2 — Xuất sang Chi Mai: hàng gì, lô nào.** **Đề xuất: chỉ nguyên liệu** (không thành phẩm), và **trừ lô còn hạn trước** (không gửi lô đã quá hạn —
  khác các lý do phát sinh khác vốn trừ cả lô quá hạn).
- **Q3 — Ai được ghi phiếu Xuất sang Chi Mai.** **Đề xuất: như phát sinh hiện nay** — quản lý tự duyệt; nhân viên theo công tắc "nhân viên xuất kho cần
  duyệt"; không hạn mức.
- **Q4 — Làm lại ly + đồ đã pha bỏ của đơn huỷ** xếp loại `hao_hut` ở cửa đọc (giống khối Hao hụt Đối soát)? **Đề xuất: có.**
- **Q5 — Giới hạn.** **Đề xuất:** 60 lần / phút / IP; khoảng ngày tối đa 366 ngày mỗi lần gọi; 500 dòng / trang.
- **Q6 — App Chi Mai gọi từ MÁY CHỦ** (không từ trình duyệt). Khoá nằm trong trình duyệt là lộ khoá. Cửa này không mở CORS nên trang web thuần không gọi được.
  **Đề xuất: giữ đúng như vậy** — phiếu bên Chi Mai phải có phần máy chủ giữ khoá (biến môi trường).
- **Q7 — "Doanh thu" theo món** = Σ thành tiền dòng món (trước giảm giá cấp đơn, hoàn tiền không trừ) — ĐÚNG số Báo cáo › Sản phẩm bán chạy cùng ngày.
  Giảm giá cấp đơn / hoàn tiền Chi Mai cần thì là việc sau. **Đề xuất: đồng ý như vậy.**
- **Q8 — Ngân sách** ~640 dòng code (< 700) + ~450 bài thử + ~150 hợp đồng. **Đề xuất: làm MỘT phiếu.** Muốn tách thì: 1a cửa đọc + khoá + hợp đồng (máy chủ),
  1b màn Cài đặt riêng + Xuất sang Chi Mai + ảnh.

## 8. Đột biến dự kiến (`dot_bien.py`, mỗi chỗ vá một VS- + một BV-)
| Chỗ vá | VS- (vá sai) | BV- (bỏ vá) |
|---|---|---|
| xác thực khoá | VS-KHOA-THU-HOI (bỏ điều kiện `thu_hoi_luc IS NULL`) | BV-KHOA (bỏ kiểm khoá → mọi yêu cầu qua) |
| cửa ghi | VS-CUA-GHI (`router.all` thay `router.get` ở một cửa) | BV-404 (bỏ bắt đường lạ) |
| danh sách trắng | VS-LO-SDT (thêm `phone` vào dòng ví / bán) | — (BV tương ứng = BV-KHOA) |
| mã dòng | VS-MA-DONG (mã theo số thứ tự trong trang) | — |
| hao hụt loại `chi_mai` | VS-HAO-HUT (`NOT IN` thiếu `chi_mai`) | BV-SU-CO (bỏ `chi_mai` khỏi `SU_CO` → 400) |
| bán khớp báo cáo | VS-BAN-VI-TU (bỏ `sqlTinhDoanhThu`, dùng `status = 'completed'`) | — |
| cổng Cài đặt riêng | VS-PIN (bỏ kiểm PIN ở `/vao`) | BV-CHU-QUAN (bỏ kiểm owner → quản lý vào được) |
| trần lượt | VS-TRAN (đếm sau khi so khoá — chỉ đếm lần sai) | BV-TRAN (bỏ trần) |
| nhật ký | VS-NHAT-KY (ghi trước khi đọc, `so_dong` = 0) | BV-NHAT-KY (bỏ ghi) |
| không băm | VS-BAM (lưu chuỗi khoá thô) | — |
| tối đa một khoá | — | BV-CHI-MUC (bỏ chỉ mục một phần) — H7 phải BẮT |
