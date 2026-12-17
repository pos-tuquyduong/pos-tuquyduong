# LAM-LAI-1 — kế hoạch: nút "Làm lại" + hao hụt kho ở Đối soát (gộp HAO-HUT-DS-1)

**Tóm tắt lời thường.** Ly pha nhầm / đổ / khách đổi ý: nhân viên mở đơn ở màn 📦 Đơn, bấm **Làm lại**, tích món, chọn số ly + lý do, bấm
**In phiếu làm lại**. Máy chủ ghi một "lượt làm lại", trừ kho bằng ĐÚNG hàm tính của bán hàng (công thức × cỡ ly + topping), đếm giá vốn vào hạn mức
dùng nội bộ của người đó trong ngày, rồi gửi MỘT phiếu pha chế + tem từng ly (chữ "LÀM LẠI", "Không thu thêm tiền") vào hàng đợi trạm in. Tiền, điểm,
doanh thu của đơn không đổi một chữ. Vượt hạn mức → nút đổi thành **Gửi quản lý duyệt** (chọn người duyệt). Đối soát có khối **Hao hụt**: "Làm lại:
N ly · giá vốn X đ" (theo lý do, theo người, bấm xem từng ly) tách với hao hụt kiểm kê và phiếu phát sinh khác.

**Phiếu dặn CHỜ DUYỆT KẾ HOẠCH** → máy dừng sau khi push file này. Có **5 câu cần chủ quán / chat chốt** ở §8 (mỗi câu có đề xuất).

## 0. Code đã đọc trong lượt này (HEAD `388d0ca`)
- `server/kho/banHang.js` 31 `docKhaNang` (món đang bán + công thức + tồn + phần giữ), 57 `canCuaItems` (items → cần nguyên liệu / thành phẩm; topping
  LỒNG trong dòng `{ product_id, so_phan }` × số ly; × hệ số cỡ `co`), 79 `xetDu` (thiếu → `CHUA_CO_CONG_THUC` / `HET_HANG` / `THIEU_NGUYEN_LIEU`,
  trừ món `cho_ban_thieu`), 112–134 `truKhoDon` (công tắc "Bán không kiểm kho" bật → `{ bo_qua_kho: true }`, không phiếu; tắt → MỘT phiếu PS
  `ban_hang` + dòng `'ban'` chia lô FEFO CÒN HẠN, đơn giá nguyên liệu = `gia_nhap`, thành phẩm `null`), 136–143 `huyPhieuBan` (chỉ đụng phiếu
  `su_co = 'ban_hang'`).
- `server/nang_cap/031_ban_theo_kho.js` 10: `ux_kho_phieu_don_hang` UNIQUE trên `kho_phieu.don_hang_id` → phiếu làm lại KHÔNG được dùng cột này.
- `server/kho/phatSinh.js` 79–83 `daDungNoiBo` (Σ giá vốn phiếu PS `noi_bo` của người / ngày, phiếu chờ + đã duyệt), 85–123 `taoPhatSinh` (vượt hạn mức →
  chờ duyệt; `tinh.trongHanMuc` 217: `tong != null && tong <= muc` → thiếu giá = vượt), `tinh.js` 205 `HAN_MUC_NOI_BO_MAC_DINH = 50000`, 206 `SU_CO`,
  214 `tongTien` (null nếu một dòng thiếu giá; làm tròn MỘT lần); `duLieu.js` 111/119 khoá `kho_han_muc_noi_bo` + `docHanMuc`; 161 `themPhieu`;
  299–304 `huyPhieu` chặn phiếu `ban_hang` (409 `PHIEU_BAN_HANG`); 467–468 `dsPhieu` ẩn phiếu bán.
- `server/kho/haoHut.js` 15 `LOAI_DUNG = ('ban','xuat')` (phát sinh không vào "đã dùng" của kiểm kê), 152–168 `docBang` (bảng hao hụt kiểm kê theo khoảng
  ngày, đọc ảnh chốt); `duongHaoHut.js` 30–34 (xem: chủ / quản lý).
- `server/kho/duong.js` 275–277 `maGuiCua` / `timMaGui` (bấm hai lần → phiếu cũ); `server/utils/chongTrung.js` 47–70 `motLan` (mã lượt bấm cho mọi
  đường ghi — tra mã ở câu đầu giao dịch, lưu kết quả lần đầu).
- `server/utils/hangDoiIn.js` 50–51 `lenhSauCungTo` (`m.to_so = L.to_so OR m.to_so = 0`), 67–71 `themMot` (lan = MAX+1; lan > 1 = in lại;
  UNIQUE `(order_id, loai, to_so, lan)` — bước 059 dòng 35), 79–103 `quayGuiIn`, 225–242 `duLieuVe`, 254–258 `themLenhGift` (lệnh in TRONG giao dịch
  duyệt), 315–323 `tramNhan` (chọn dữ liệu theo loại lệnh), 347–365 `inLaiLenh`, 371–374 `inTay`.
- `client/src/pages/TramIn/VeTrang.jsx` 58–64: tờ `tem` / `pha_che` vẽ bằng `dungBoIn(d.order, …)`; lọc một ly CHỈ khi `to_so > 0` → lệnh có `to_so` âm
  vẽ mọi ly của `d.order`. Trang này do POS phục vụ (`tram_in/ve.js` 1–4) → trạm KHÔNG phải cài lại.
- `client/src/utils/inPhieu.js` 139–151 `dongLy` (dòng topping → `tp` của ly cha), 168–186 `dungTem`, 188–200 `dungPhieuPhaChe`, 206–227 `dungBoIn`;
  `client/src/utils/tramIn.js` 59–71 `lenhDaIn` / `lyCuaLenh`; `client/src/components/InvoicePrint.jsx` 376–397 (trạm bật → gửi lệnh; tắt → in trình duyệt).
- `server/viec/tinh.js` 7–22 `LOAI` (thêm loại = thêm một dòng), `server/viec/duLieu.js` 128–145 `lamViec` (duyệt chạy hàm ghi của việc), 309–312
  `phieuKhoCho`, 322–334 `hop` (`duoc_duyet = nguoi_xin !== nguoi && duocLoai`), `nang_cap/067_viec_duyet.js` 14–33 `pos_yeu_cau` (có `du_lieu`, UNIQUE
  `(loai, doi_tuong_id) WHERE cho`), `utils/xacNhanDuyet.js` (PIN chủ quán / mật khẩu quản lý).
- `server/utils/doiSoat.js` 156–215 `tongHop` (mọi khối gom vào ít câu — `cong_cu/thu_DOISOAT1.js` 721–737 H2 khoá TRẦN số câu SQL của lượt đối soát),
  448–515 `chayDoiSoat`; `server/routes/reports.js` 389 `GET /doi-soat` = `authenticate + checkPermission('view_reports')`.
- `server/utils/donThu.js` 34–54: bảng có cột `order_id` phải nằm trong `BANG_THEO_DON` / `BANG_KHONG_DON` (bài thử dò PRAGMA) → bảng mới dùng tên cột
  `don_hang_id` như `kho_phieu`. `server/routes/backup.js` 178–180 (kho_phieu), 254–255 (bảng không khôi phục): bảng mới phải vào danh sách sao lưu.
- `client/src/pages/Orders.jsx` 537 (đầu khối chi tiết đơn — chỗ đặt nút), `client/src/pages/Kho/PhaChe.jsx` 1–8 (màn Pha chế: món làm sẵn theo
  việc cần làm — **KHÔNG có danh sách đơn**), `client/src/pages/Kho/chung.js` 33 `SU_CO` (nhãn lý do phát sinh), `client/src/components/DoiSoat.jsx` (327 dòng).
- `QUYET_DINH_CHU_QUAN.md` 518–519 (HOAN-TIEN-2: người gửi CHỌN người duyệt, chủ quán thấy hết — **chưa có code**: grep `HOAN-TIEN` trong `server/`,
  `client/src/` = 0 chỗ), 558–559 (hạn mức nội bộ 31.10).

## 1. Dữ liệu — bước nâng cấp `090_lam_lai.js` (chỉ THÊM)
| Bảng / cột | Ý nghĩa |
|---|---|
| `kho_lam_lai` (id, don_hang_id, ma_don, trang_thai `cho_duyet·da_lam·tu_choi·het_han`, phieu_id, gia_von, bo_qua_kho, nguoi, luc, nguoi_duyet, duyet_luc) | MỘT lượt bấm "In phiếu làm lại" (chống bấm hai lần do `motLan` — không cần cột `ma_gui`) |
| `kho_lam_lai_dong` (id, lam_lai_id, dong_id = `pos_order_items.id` dòng gốc, ten_mon, co_ten, so_ly, ly_do `pha_nham·lam_do·doi_y·khac`, ghi_chu, gia_von) | mỗi món của lượt; `ma_don` / `ten_mon` / `co_ten` CHỤP lúc ghi — xoá đơn (`orders.js` 2177/2212 xoá cứng dòng món) không làm mất dòng Đối soát |
| `pos_yeu_cau.nguoi_duyet_chon` (TEXT, NULL = như cũ) | HOAN-TIEN-2 "người gửi chọn người duyệt" — chỉ loại mới dùng |

Phiếu kho của lượt = phiếu PS `su_co = 'lam_lai'`, dòng `'phat_sinh'` (đơn giá = giá vốn), ghi chú "Làm lại đơn #<mã> · lượt #id"; nối bằng
`kho_lam_lai.phieu_id` (không dùng `don_hang_id` — §0 bước 031). Hai bảng vào `backup.js` (xuất được, KHÔNG khôi phục — như `pos_yeu_cau`: file cũ làm
sống lại lượt chờ duyệt) và `BANG_KHONG_DON` của donThu không cần (không có cột `order_id`).

## 2. Máy chủ — từng phần, phương án A / B
**2.1 Trừ kho "như lúc bán" (nghiệm thu 3).**
- A (chọn — ngắn hơn bản đầu, theo agent soát): GỌI THẲNG `truKhoDon` với tuỳ chọn thêm `{ suCo = SU_CO_BAN, donHangId = orderId, loaiDong = 'ban',
  ghiChu, giaLo = false }` (~6 dòng; lời gọi cũ ở `orders.js` 1259 và `kenh/duLieu.js` 116 không đổi dạng — mặc định = hành vi hôm nay). Làm lại truyền
  `suCo 'lam_lai'`, `donHangId null` (khoá duy nhất bước 031), `loaiDong 'phat_sinh'`, `giaLo true`. Items = dòng PHẲNG cùng dạng orderItems: dòng gốc
  `{ product_id, quantity: so_ly, co_ma }` + mỗi dòng topping con `{ product_id, quantity: SL con / SL cha × so_ly }` → nhánh "Bán không kiểm kho" (115),
  `xetDu`, `canCuaItems`, chia lô FEFO còn hạn dùng CHÍNH code bán (công tắc bật → không phiếu, `bo_qua_kho = 1`). Giá vốn để xét hạn mức TRƯỚC khi ghi:
  hàm mới `giaVonCua(csdl, items, luc)` ở banHang.js (~12 dòng: `docKhaNang` + `canCuaItems` × `gia_nhap` / giá lô FEFO, `tongTien`) — dùng cả khi công tắc
  bật (không phiếu nhưng vẫn đếm hạn mức). Rủi ro: đụng đường bán → ca hồi quy C5 + đột biến.
- B: tách `ghiDongTru` khỏi `truKhoDon` rồi tự gọi lại `docKhaNang` / `xetDu` / `canCuaItems` ở lamLai.js — dài hơn, nhánh công tắc phải chép. Loại.
- Giá vốn dòng: nguyên liệu = `gia_nhap` (như bán); thành phẩm = giá vốn lô FEFO (`giaLo: true`, như `phatSinh.lapDong` 66–70) — bán giữ `null` như cũ.
- Phiếu làm lại gọi `viec.sauTaoPhieu` (diễn biến kho — như mọi phiếu tạo qua `duong.js` 279) để nhật ký Kho thấy nó.
- Món / topping của dòng nay KHÔNG còn bán (`timMon` không thấy — `canCuaItems` 69 bỏ qua im lặng) → chặn 409 `MON_KHONG_CON_BAN` (nếu không: làm lại
  trừ 0 nguyên liệu mà vẫn in). Thiếu hàng → đúng mã của bán (`THIEU_NGUYEN_LIEU` / `HET_HANG`), món `cho_ban_thieu` vẫn qua.

**2.2 Lượt làm lại — `server/kho/lamLai.js` (mới, ~170 dòng) + đường `server/kho/duongLamLai.js` (mới, ~45 dòng, mount như `duongHaoHut`).**
- `GET /api/pos/kho/lam-lai/don/:id` (mọi nhân viên): dòng gốc của đơn (tên, cỡ, topping, số ly, **đã làm lại** = Σ so_ly lượt CÒN GIỮ (vị từ ở mục Cần duyệt dưới)),
  danh sách người duyệt (chủ quán + quản lý đang làm, trừ chính mình). **KHÔNG trả giá vốn / hạn mức còn lại** (nhân viên không nhận giá vốn — `duLieu.js`
  17, LUAT §4). Nút đổi thành "Gửi quản lý duyệt" khi máy chủ trả 409 `VUOT_HAN_MUC` (máy chủ là trọng tài duy nhất).
- `POST /api/pos/kho/lam-lai` `{ order_id, dong: [{ dong_id, so_ly, ly_do, ghi_chu }], ma_gui, nguoi_duyet? }` — `ma_gui` BẮT BUỘC
  (`motLan` bỏ chống trùng khi thiếu mã — `chongTrung.js` 49; khuôn `kenh/duong.js`), qua `chongTrung.motLan` (duong `'kho/lam-lai'`), MỘT giao dịch:
  1. Đơn có, `status NOT IN ('cancelled','refunded')` (Q2); mỗi `dong_id` là dòng GỐC của đơn (`dong_cha_id IS NULL`, `product_id > 0`), không trùng,
     `so_ly` nguyên ≥ 1; `ly_do` trong danh sách; `khac` bắt `ghi_chu` (cắt 80 ký tự).
  2. Giá vốn lượt = `tongTien` các dòng sẽ trừ (một lần làm tròn). Đã dùng hôm nay = `daDungHanMuc(tx, nguoi, ngay)` (MỚI ở phatSinh.js: phiếu `noi_bo` như
     cũ **+** Σ `kho_lam_lai.gia_von` lượt CÒN GIỮ của người đó trong ngày — cả lượt `bo_qua_kho`). `taoPhatSinh` noi_bo gọi CÙNG hàm → hạn mức
     CHUNG hai chiều. Chủ quán: bỏ qua hạn mức. `trongHanMuc` false (kể cả thiếu giá) → không có `nguoi_duyet` thì 409 `VUOT_HAN_MUC`; có → lượt
     `cho_duyet` + một dòng `pos_yeu_cau` loại `lam_lai` (`doi_tuong_id` = id lượt, `nguoi_duyet_chon`) — KHÔNG trừ kho, KHÔNG in.
  3. Trong hạn mức → lượt `da_lam` → trừ kho (2.1) → lệnh in (2.4) — cùng giao dịch.
  4. Chặn vượt số ly NGAY trong câu ghi: `INSERT INTO kho_lam_lai_dong … SELECT … WHERE (SELECT COALESCE(SUM(d.so_ly),0) FROM kho_lam_lai_dong d JOIN
     kho_lam_lai l … <lượt CÒN GIỮ> AND d.dong_id = ?) + ? <= <SL dòng>` rồi kiểm `changes` → 409 `VUOT_SO_LY` (rollback cả lượt).
- Cần duyệt: thêm `lam_lai` vào `viec/tinh.js LOAI` (`ai_duyet: 'ql'`, hết hạn 30 phút); `lamViec` nhánh `lam_lai` → `lamLai.thucHien(tx, lượt, người duyệt)`
  (kiểm lại số ly + kho, trừ kho, lệnh in — cùng hàm bước 3). Từ chối (`tuChoi` 288) → lượt `tu_choi`. Hết hạn: `ghiHetHan` (45) là MỘT câu UPDATE hàng
  loạt, chỉ chạy khi có người mở hộp / xin việc → KHÔNG dựa vào nó để trả số ly: vị từ "lượt còn giữ số ly + hạn mức" = `da_lam` HOẶC (`cho_duyet` VÀ yêu cầu
  của nó còn `cho` và `het_han > bây giờ`) — MỘT vị từ cho câu chặn số ly, hạn mức và Đối soát; `ghiHetHan` thêm một câu đồng bộ trạng thái lượt chỉ để HIỆN.
  Người được chọn (`nguoi_duyet_chon`) gắn vào MỘT vị từ dùng chung cho thẻ (`hop` 322–334), chuông / số đếm (`tomTat` 347–364), và cổng thật trước PIN /
  mật khẩu + câu chốt (`duocDuyetLoai` 205, `kiemDuyet` 185, `chot` 210–214): chỉ người được chọn + chủ quán (QUYET_DINH 519). Người gửi không tự duyệt
  (`nguoi_xin <> ?` có sẵn trong `chot`).
- Huỷ đơn sau khi làm lại (nghiệm thu 7): `huyPhieuBan` chỉ đụng phiếu `ban_hang` → phiếu `lam_lai` GIỮ NGUYÊN (không trả kho) — không sửa code, khoá bằng
  ca thử. Thêm `lam_lai` vào chặn của `duLieu.huyPhieu` (409 `PHIEU_LAM_LAI`): phiếu làm lại không huỷ / sửa ở màn Kho (sổ chỉ thêm; huỷ lẻ phiếu sẽ làm
  Đối soát lệch kho). Nhãn `lam_lai: 'Làm lại'` vào `Kho/chung.js` **`TEN_SU_CO`** (35 — nhãn ĐỌC của DsPhieu / XemPhieu), KHÔNG vào `SU_CO` (33 — danh sách CHỌN của màn
  Phát sinh) và không vào `tinh.SU_CO` (để đường tạo phiếu phát sinh tay không tạo được phiếu `lam_lai` không đơn).

**2.3 Tiền / điểm / App KH (nghiệm thu 4, 8).** Không một câu ghi nào vào `pos_orders`, `pos_order_items`, điểm, ví, gói; không đụng `/api/kh`,
LAM-TRON, HOAN-TIEN. Đơn sàn (KENH-1) là đơn thường trong `pos_orders` → cùng đường.

**2.4 In (nghiệm thu 2).**
- A (chọn): dùng HAI loại tờ trạm đã hiểu (`pha_che`, `tem`) với `to_so = −id lượt` (số âm không bao giờ là ly thật → không đụng UNIQUE với lệnh in của
  đơn, `lan = 1`, không "IN LẠI"). `tramNhan`: `to_so < 0` → `duLieuLamLai(id)` = `{ order: { …đơn, items: dòng làm lại (SL = số ly, kèm dòng topping con),
  lam_lai: { nguoi, gio, ly_do từng dòng } }, settings, nhom }`. VeTrang KHÔNG đổi (lọc ly chỉ khi `to_so > 0`). `inPhieu.js`: `don.lam_lai` có → phiếu pha
  chế thêm đầu "LÀM LẠI · <người> · <giờ> · <mã đơn>", lý do từng dòng, chân "Không thu thêm tiền"; mỗi tem thêm dòng "LÀM LẠI · <lý do>". In lại một lệnh
  làm lại lỗi (màn Trạm in) → `themMot` cùng `to_so` âm → lan 2 → "IN LẠI · LẦN 2" (luật 4) — `so_lan_in` của lệnh âm = lan − 1 để VeTrang ra đúng số.
  Trạm tắt / chưa cài → màn vẽ bằng `dungBoIn` + in trình duyệt (như `InvoicePrint` 386–397). ~35 dòng (hangDoiIn ~15, inPhieu ~15, InPhieu.jsx ~5).
- B: loại tờ mới `lam_lai` → phải sửa `VeTrang.jsx` (ngoài Phạm vi), `LOAI_TRAM`, `mayCuaTo`. Loại.
- K4 của A — mọi chỗ đọc `to_so` (`grep -rn to_so server client/src tram_in` trừ nang_cap = 26 dòng, gồm 7 dòng dữ liệu bài thử `tram_in/thu_tram.js` và chú thích): `lenhSauCungTo` thêm `AND (m.to_so <> 0 OR ${L}.to_so >= 0)` (in lại cả đơn KHÔNG được xoá cờ lỗi của
  lệnh làm lại); client `tramIn.js lenhDaIn` / `lyCuaLenh` bỏ lệnh `to_so < 0` ("In bằng máy này" in theo ĐƠN — `inTay` 371 chỉ đánh dấu đúng id màn gửi, không cần sửa);
  `themDonApp` (hangDoiIn.js 152: NOT EXISTS mọi lệnh của đơn) bỏ lệnh `to_so < 0` — nếu không, lệnh làm lại chặn tự in đơn App; `inLaiLenh` 361
  (`soLanIn = demLanIn` = số lần in bill) → lệnh `to_so < 0` dùng `lan` của chính nó; `viec/duLieu.js` 302/336 chỉ đọc `to_so` của loại `gift` → không đổi.

## 3. Đối soát (nghiệm thu 6) — `GET /api/pos/reports/doi-soat/hao-hut?tu&den` (`view_reports`, nhân viên không quyền → 403)
- A (chọn): đường RIÊNG, màn Đối soát gọi sau khi có kỳ → KHÔNG thêm câu vào lượt `chayDoiSoat` (H2 giữ nguyên trần 54). Logic `lamLai.doiSoat(csdl, tu, den)`:
  `lam_lai` { so_ly, gia_von, chua_gia, theo_ly_do[], theo_nguoi[], dong[] (giờ · mã đơn · món · cỡ · số ly · lý do · ghi chú · người · giá vốn — ≤ 500) }
  (lượt `da_lam`, ngày theo `luc` giờ VN; đọc cột chụp nên đơn đã xoá vẫn hiện); `phat_sinh` [{ su_co, so_phieu, gia_von, chua_gia }] (PS đã duyệt khác
  `ban_hang` / `lam_lai`, theo `duyet_luc`); `do_da_pha_bo` { so_don, gia_von } (phiếu bán của đơn huỷ "đồ đã pha bỏ đi" — `banHang.js` 137–139 gắn chữ
  "hao hụt: huỷ đơn" vào ghi chú phiếu, giữ trừ kho — đây là hao hụt thật, lọc `≠ ban_hang` sẽ bỏ sót); đền tiền sự cố (`damages.js`) là TIỀN, đã có ở
  Đối soát (DEN) — không đưa vào khối kho;
  `kiem_ke` = `haoHut.docBang(csdl, { tu, den })` (gọi lại hàm có sẵn). Màn: `components/KhoiHaoHut.jsx` (mới, ~90 dòng) dưới khối tiền của `DoiSoat.jsx`
  (+~6 dòng): "Làm lại: N ly · giá vốn X đ" + bảng theo lý do / theo người + nút "Xem từng ly"; "Hao hụt kiểm kê: X đ"; "Phát sinh khác" theo lý do.
- B: nhét vào `tongHop` → +2–3 câu cố định → phải nâng trần H2 (sửa bài cũ `thu_DOISOAT1.js`) và `doiSoat.js` đã 544 dòng. Loại.

## 4. Màn hình
- `components/HopLamLai.jsx` (mới, ~170 dòng — tách phần tính thuần `utils/lamLai.js` ~40 dòng để bài thử gọi thật): danh sách MỌI món của đơn, ô tích,
  −/+ số ly (trần = SL dòng − đã làm lại), bốn nút lý do, ô ghi chú khi "Khác"; nút "In phiếu làm lại" khoá tới khi mọi món đã tích có lý do (và Khác có
  ghi chú); giá vốn đang chọn > còn lại (hoặc có món thiếu giá) → nút thành "Gửi quản lý duyệt" + chọn người duyệt; `ma_gui` một lần mỗi lần mở hộp, khoá
  nút khi đang gửi; 409 `VUOT_HAN_MUC` từ máy chủ → chuyển sang nút gửi duyệt (máy chủ là trọng tài).
- `pages/Orders.jsx` (+~8 dòng): nút "↻ Làm lại" ở đầu chi tiết đơn (đơn không huỷ / hoàn) → mở hộp. `utils/api.js` (+~6): `lamLaiApi.don / tao`,
  `doiSoatApi.haoHut`.
- **Màn Pha chế: xem Q1** (màn hiện không có đơn).

## 5. Bản mẫu `ban_mau_pos/` (Cấm: chỉ nêu, sửa SAU khi duyệt)
Thay đổi cần có ở màn 📦 Đơn của `ban_mau_pos.html` + `DAC_TA.md` mục 1/4: nút "↻ Làm lại" ở đầu ngăn chi tiết; hộp làm lại (tích món · −/+ ly · 4 lý do ·
Khác bắt ghi chú · nút In khoá tới khi đủ lý do · nhãn "Gửi quản lý duyệt" khi vượt); tờ xem trước phiếu pha chế + tem có "LÀM LẠI". Bài thử bản mẫu thêm
~10 phép (số phép chỉ tăng, `bash ban_mau_pos/chay_thu.sh` 0 hỏng). Làm bước này ĐẦU TIÊN sau khi duyệt, trước mã thật (CLAUDE.md §9).

## 6. Ca thử — `cong_cu/thu_LAMLAI1.js` (chạy trên kho thử thật như `thu_KHO3a.js`), ánh xạ 1-1 nghiệm thu
| NT | Ca (số tay) |
|---|---|
| 1 | A1 GET đơn 4 món: đủ 4 dòng gốc, topping đi theo ly, `da_lam_lai`, KHÔNG có trường giá vốn khi nhân viên gọi; A2 thiếu lý do / Khác không ghi chú → 400 `THIEU_LY_DO` · `THIEU_GHI_CHU`; A3 `so_ly` 0 / 1,5 / dòng topping / dòng đơn khác → 400; A4 (utils/lamLai, gọi thật) nút khoá khi một món tích chưa lý do, mở khi đủ; trần −/+ = SL dòng − đã làm lại (ca ngay trên / ngay dưới); A5 đơn App (đã Nhận) · đơn giao · đơn sàn → 200 như đơn quầy |
| 2 | B1 trạm bật: đúng 2 lệnh (`pha_che`, `tem`) `to_so = −id`, `lan 1`, `in_lai 0`; B2 `tramNhan` trả dữ liệu chỉ các ly làm lại; B3 `dungPhieuPhaChe` / `dungTem` có "LÀM LẠI", lý do, người, giờ, mã, "Không thu thêm tiền", 3 ly → 3 tem; B4 lệnh lỗi KHÔNG tự sinh lệnh mới; in lại cả đơn sau đó KHÔNG xoá cờ lỗi lệnh làm lại; In lại lệnh làm lại → lan 2 "IN LẠI · LẦN 2"; B5 trạm tắt (không báo nhịp) → lệnh vẫn `cho`, bật lại mới nhận (lệnh không mất); B6 trạm chưa bật → màn in trình duyệt bằng `dungBoIn` dữ liệu lượt (utils gọi thật); B7 đơn App chưa tự in + có lệnh làm lại → `themDonApp` vẫn xếp lệnh in đơn App |
| 3 | C1 làm lại 1/2 ly cam cỡ L + 1 trà (2 lý do) → MỘT phiếu PS `lam_lai`, lượng = công thức × hệ số L + topping (số tính tay), đơn giá = giá nhập; C2 công tắc "Bán không kiểm kho" bật → không phiếu, lượt `bo_qua_kho = 1`, giá vốn vẫn ghi; C3 thiếu nguyên liệu → 400 `THIEU_NGUYEN_LIEU`, món `cho_ban_thieu` qua; C4 món đã ngừng bán → 409 `MON_KHONG_CON_BAN`; C5 hồi quy: đơn bán mới (quầy + đơn sàn `kenh/duLieu.js`) vẫn ra phiếu `ban_hang` từng dòng y như trước; C6 lượt ghi đủ người, lý do, ghi chú, mã đơn, dòng món (`dong_id`, tên, cỡ, số ly), giá vốn; phiếu có diễn biến kho |
| 4 | D1 trước / sau lượt làm lại: dòng `pos_orders`, `pos_order_items`, điểm, ví, doanh thu `soSach` BẰNG từng trường; không thêm đơn |
| 5 | E1 hạn mức còn 40.200: lượt 40.200 → `da_lam`; E2 40.201 → 409 `VUOT_HAN_MUC`, kèm người duyệt → `cho_duyet` + yêu cầu, kho KHÔNG đổi, không lệnh in; E3 món thiếu giá → vượt; E4 chủ quán 1.000.000 → qua; E4b chủ quán đổi Cài đặt hạn mức 30.000 → ngưỡng đi theo (đã dùng 29.999 + làm lại 1 qua, + 2 vượt); E5 hạn mức CHUNG: phiếu nội bộ 30.000 rồi làm lại 20.001 → vượt (và ngược lại: làm lại trước, nội bộ sau → nội bộ chờ duyệt); E6 duyệt (đúng người được chọn) → trừ kho + in; người khác (quản lý không được chọn) không thấy / 403; chủ quán thấy; người gửi không tự duyệt; E7 từ chối → trả lại số ly + hạn mức; E8 yêu cầu hết hạn → lượt `het_han`, trả lại số ly + hạn mức; E9 quản lý KHÔNG được chọn: không thấy thẻ, không kêu chuông, POST duyệt → 403 |
| 6 | F1 Đối soát ngày / tuần / tháng: N ly, giá vốn, theo lý do, theo người (số tay), `dong` đủ từng ly; F2 hao hụt kiểm kê = `haoHut.docBang`; phát sinh khác theo lý do, KHÔNG lẫn `lam_lai` / `ban_hang`; F3 nhân viên không `view_reports` → 403; F4 lượt `cho_duyet` / `tu_choi` / `het_han` không đếm; F5 "đồ đã pha bỏ đi" của đơn huỷ hiện ở khối Hao hụt |
| 7 | G1 bấm 2 lần cùng `ma_gui` → một lượt, một phiếu, một cặp lệnh in; G2 hai người cùng bấm (hai `ma_gui`, `Promise.all`) trên dòng 2 ly, mỗi người 2 ly → đúng một 200, một 409 `VUOT_SO_LY`; G3 làm lại lần 2 vượt số ly (đã 1/2, xin 2) → 409; G4 huỷ đơn sau làm lại → phiếu `lam_lai` còn `da_duyet`, tồn KHÔNG cộng lại phần làm lại (cả nhánh "đồ đã pha bỏ đi"); G4b XOÁ đơn sau làm lại → phiếu `lam_lai` còn, Đối soát vẫn hiện mã đơn + món (cột chụp); G5 huỷ / sửa phiếu `lam_lai` ở Kho → 409 `PHIEU_LAM_LAI` |
| 8 | H1 `cong_cu/thu_HOPDONG_KH.js` xanh, không file nào dưới `server/routes/kh/` đổi; H2 đơn sàn: làm lại như đơn quầy |

**Luồng hợp lệ phải KHÔNG bị chặn (K5):** đơn bán mới (C5); phiếu dùng nội bộ trong hạn mức khi chưa làm lại gì (E5 đối chứng); đơn chưa thu (bill chờ —
nếu Q2 = có); đơn App / giao / sàn; dòng có topping; dòng không cỡ (đơn cũ, `co_ma` NULL → hệ số 1); in lại cả đơn khi có lệnh làm lại; huỷ đơn không làm lại
(phiếu bán vẫn trả kho như cũ).
**Đường song song (K4) — thêm sau agent soát:** cổng duyệt thật (`duocDuyetLoai` / `chot`, không chỉ `hop`), chuông `tomTat`, `ghiHetHan` + `tuChoi`,
`themDonApp`, `inLaiLenh` `soLanIn`, "đồ đã pha bỏ đi", xoá đơn (cột chụp), diễn biến kho (`sauTaoPhieu`), nhãn `TEN_SU_CO`, giá vốn không lộ cho nhân viên.
**Đường song song (K4) — bản đầu:** mọi chỗ đọc hạn mức nội bộ (chỉ `daDungNoiBo` — grep: 1 chỗ gọi, `phatSinh.js` 110); mọi chỗ huỷ phiếu PS (`huyPhieu`, `huyPhieuBan`, sửa
phiếu = huỷ + mới); mọi chỗ đọc `to_so` (§2.4); mọi đường tạo đơn gọi `truKhoDon` (orders.js 1259, kenh/duLieu.js 116) — đổi `ghiDongTru` phải giữ cả hai.
**Đột biến (`dot_bien.py`):** VS-han-muc-nhan-hon (`<=` → `<`), VS-thieu-gia-qua (thiếu giá coi như trong mức), BV-han-muc-chung (bỏ cộng lượt làm lại vào
`daDungHanMuc`), BV-chan-so-ly (bỏ điều kiện số ly trong câu ghi), VS-so-ly-tru-nham (đếm cả lượt `tu_choi`), BV-ma-gui (bỏ `motLan`), BV-he-so-co (bỏ `co`
khi dựng items), BV-topping (bỏ topping), VS-bo-qua-kho-van-tru, BV-huy-don-tra-kho (`huyPhieuBan` đụng cả `lam_lai`), BV-chan-huy-phieu-lam-lai,
BV-nguoi-duyet-chon (quản lý khác vẫn duyệt được), VS-to-so-lenh-sau (in lại cả đơn xoá cờ lỗi lệnh làm lại), BV-chu-lam-lai (tờ in thiếu "LÀM LẠI"),
BV-quyen-doi-soat (bỏ `view_reports`), VS-doi-soat-dem-cho-duyet, BV-het-han-tra-so-ly (bỏ câu đồng bộ ở `ghiHetHan`), BV-cong-duyet-chon (lọc người
được chọn chỉ ở `hop`, bỏ ở `duocDuyetLoai`), BV-don-app-to-so (themDonApp đếm cả lệnh làm lại), BV-an-gia-von (GET trả giá vốn cho nhân viên). Mỗi đột biến có đối chứng (bản gốc xanh) + chạy từng tên.

## 7. Ngân sách
Ước lượng (sau soát: bỏ cột `ma_gui`, bỏ tính giá ở màn, gọi thẳng `truKhoDon`): máy chủ ~340 (lamLai 160, duongLamLai 40, nâng cấp 30, banHang 20, phatSinh
12, hangDoiIn 18, viec 35, reports 8, duLieu 3) · màn ~290 (HopLamLai 160, utils/lamLai 25, KhoiHaoHut 90, inPhieu 15, InPhieu.jsx 5) · bài thử ~420 · bản mẫu
~90. **Tổng ~1.150 dòng — vượt "Vừa (~700)"** vì phiếu gộp hai
việc (làm lại + HAO-HUT-DS-1) và thêm cơ chế "chọn người duyệt" chưa có trong code (HOAN-TIEN-2 chưa làm). Xem Q5.

## 8. Câu cần chủ quán / chat chốt khi duyệt (mỗi câu có đề xuất)
- **Q1 — "màn Pha chế".** Kho › Pha chế (PHA-CHE-GON-1) chỉ liệt kê món làm sẵn cần làm, không có đơn nào (`Kho/PhaChe.jsx` 1–8) → không có "đầu đơn" để đặt
  nút. **Đề xuất: chỉ đặt nút ở màn 📦 Đơn** (đơn quầy / App / giao / sàn đều nằm ở đây — DON-GOP-1). Nếu chủ quán muốn ở Pha chế: thêm ô "Làm lại theo mã đơn"
  mở cùng hộp (+~25 dòng).
- **Q2 — đơn nào được làm lại.** Phiếu: "đã thu hoặc đang pha". **Đề xuất: mọi đơn chưa huỷ / chưa hoàn** (kể cả bill chưa thu — ly đang pha), đơn App chỉ
  SAU khi quầy đã "Nhận" (trước đó chưa pha thì không có gì để làm lại).
- **Q3 — chọn người duyệt (HOAN-TIEN-2 chưa có code).** **Đề xuất:** cột mới `pos_yeu_cau.nguoi_duyet_chon`; danh sách = chủ quán + quản lý đang làm (trừ người
  gửi); yêu cầu chỉ hiện ở Cần duyệt của người được chọn + chủ quán; duyệt bằng PIN / mật khẩu như mọi loại. HOAN-TIEN-2 sau này dùng lại đúng cột này.
- **Q4 — thiếu nguyên liệu khi làm lại** (công tắc kiểm kho đang bật). **Đề xuất: theo đúng đường bán — chặn `THIEU_NGUYEN_LIEU`** (trừ món bật "bán khi thiếu").
  Ly đã đổ mà kho báo thiếu nghĩa là số kho sai — sửa bằng kiểm kê, không để tồn âm âm thầm.
- **Q5 — ngân sách ~1.150 dòng.** **Đề xuất: làm một phiếu như chủ quán duyệt** (tách ra thì phải dựng lại cùng dữ liệu hai lần). Nếu muốn giữ ~700: tách
  B = khối Hao hụt ở Đối soát (§3, ~200 dòng gồm bài thử) thành HAO-HUT-DS-1 riêng.
- **Phạm vi (không phải câu hỏi — chỉ báo):** phiếu ghi `client/src/pages/Don/**` nhưng thư mục đó không tồn tại; màn Đơn thật là `pages/Orders.jsx` (có trong
  Phạm vi) + `pages/Orders/**` (ngoài Phạm vi — kế hoạch không cần đụng). Màn Trạm in (`pages/TramIn/index.jsx`, ngoài Phạm vi) sẽ hiện lệnh làm lại là
  "Pha chế" / "Tem" (không nhãn "Làm lại") — ghi Phát hiện; muốn có nhãn thì thêm file đó vào Phạm vi (1 dòng).
