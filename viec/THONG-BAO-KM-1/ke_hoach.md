# THONG-BAO-KM-1 — Kế hoạch bản 5 (10.12, sau khi chủ quán duyệt bản 4 + trả lời 16:10 / 16:26)

> **Bản 5 thắng bản 4 ở mọi chỗ lệch.** Phần "Bản 4" bên dưới giữ để tra cứu (bảng code đã đọc, 8 luật cấu trúc, danh sách ca). Thứ tự ưu tiên:
> phiếu mục "Chủ quán trả lời kế hoạch" + "Chủ quán bổ sung" > bản 5 > bản 4 > tư liệu.

## Nói ngắn cho chủ quán

**Việc này là gì:** bảng gửi tin cho khách (khuyến mãi, món mới…) trong Quản lý, chia **4 bước, mỗi bước gộp được riêng**:
1. **Máy chủ + hợp đồng App** — hai công tắc trên App, hộp tin (cả khách chưa đăng nhập), đếm khách mở, gửi / hẹn / huỷ / gửi thử, nhịp hẹn giờ,
   giờ yên lặng + trần đọc từ Cài đặt, sổ đồng ý nhận ưu đãi, ô "Người nhận", quyền mới, sao lưu.
2. **Màn quầy** — màn Thông báo (Sắp gửi · Đã gửi · tấm Gửi 2 bước), nút **Sửa** tin hẹn, ô chỉnh ở Cài đặt › App khách hàng.
3. Báo cáo tin + Gợi ý hôm nay + khối Tự động (Giờ vàng tự báo — phương án A).
4. Mã săn sale (ô "Hiện trên App" ở Mã giảm giá + cửa App + loại tin).

**Bạn cần làm gì bây giờ:** máy KHÔNG ghép được main — người gác chặn (`GIT-LENH`: "gộp là việc của chủ quán"). Nhờ chat ghép main (XOA-TB-1 + QUAN-TT-2)
vào nhánh `viec/THONG-BAO-KM-1` — xem `trang_thai.md` mục Câu hỏi. Trong lúc chờ, máy làm bước 1 (push sau MỖI commit để chat ghép lên trên được).
Hai chỗ chờ ghép: **B11** (xoá hộp tin khi xoá tài khoản — phải viết vào ĐÚNG chỗ XOA-TB-1 đã thêm) và **số PHIEN_BAN** hợp đồng (tạm ghi v48).

## Đổi so với bản 4 (theo trả lời chủ quán)

| Chỗ | Bản 4 | Bản 5 |
|---|---|---|
| Q1 gửi thử | tới SĐT quán | ô "Gửi thử tới SĐT" điền sẵn SĐT quán, chủ quán sửa được. `POST /gui-thu { sdt? }` — thiếu `sdt` thì lấy `store_phone`; chuẩn hoá `normalizePhone`. CHỈ chủ quán (máy chủ kiểm `role`), quản lý / nhân viên 403 `CHI_CHU_QUAN`. Máy nhận = máy `uu_dai = 1` của khách có SĐT đó; không có → 409 `CHUA_CO_MAY_THU` |
| Q2 trần + giờ yên lặng | hằng số | Cài đặt `pos_settings`: `tbkm_toi_da_ngay` (1–5, mặc định 2) · `tbkm_gio_yen_tu` (21:00) · `tbkm_gio_yen_den` (08:00) · `tbkm_bo_gio_yen` ('1' = gửi mọi giờ, mặc định '0'). Mặc định ở MỘT chỗ (`thong_bao/hangSo.js`). Bước 1: máy chủ ĐỌC (thiếu dòng = mặc định). Bước 2: `settings.js` kiểm (ngoài khoảng / sai giờ → 400) + chỉ chủ quán (`tbkm_` như `danh_gia_`) + ô trên màn |
| Q3 lỡ giờ | gửi bù ≤ 30 phút | **gửi bù dù trễ bao lâu**; trừ tin có `het_han` đã qua → `lo_gio` lý do `uu_dai_het` ("Lỡ giờ — ưu đãi đã hết"). Tới giờ mà đang giờ yên lặng → dời `hen_luc` tới hết giờ yên lặng (chờ). Bỏ hằng số `GUI_BU_PHUT` |
| Q5 công tắc tắt | — | giữ: `lo_gio` lý do `cong_tac_tat` |
| Q7 chưa đăng nhập | không hộp tin | **B12**: `GET /api/kh/thong-bao/chung` không token, chung trần `giuLuotMenu`; chỉ tin `gui_cho = 'tat_ca'`, đã bắt đầu gửi, chưa hết hạn, 30 ngày, tối đa 50, mới trước; công tắc tắt → 404 |
| Q9 rút đồng ý | nhịp so `tb_bat_cu` (hở < 60 giây) | `settings.js` (đã vào Phạm vi): lúc lưu `tb_bat` từ khác '1' sang '1' thì ghi luôn `tbkm_bat_lai_luc = getNow()` trong cùng lần ghi; khoá này KHÔNG nhận từ thân yêu cầu (400). Không còn bảng `tb_km_cai_dat`, không hở 60 giây. Còn hở (ghi rõ): khôi phục sao lưu làm đổi `tb_bat` không ghi mốc |
| Q10 sao lưu | — | bảng mới vào `BACKUP_TABLES` + `BANG_KHONG_KHOI_PHUC` |
| Q12 sửa tin hẹn | chỉ Huỷ | **nút Sửa** (bước 2): `PUT /tin/:id` sửa chữ / giờ / nhóm khi `trang_thai = 'hen'` (điều kiện trong câu ghi, `changes`); đã bắt đầu gửi → 409. Ghi `sua_boi`, `sua_luc` |
| Luật 5 kênh | dời `guiApns/guiWeb/canGo` sang `thong_bao/kenh/` | **giữ chỗ cũ** trong `utils/thongBao.js`, thêm MỘT hàm `guiMay(may, than)` → `{ ok, go, ma }` (chọn kênh theo `may.loai` từ một bảng `KENH`) — tin đơn và tin ưu đãi cùng gọi. Thêm kênh = thêm một dòng `KENH`. Ít dòng đổi, không đụng đường tin đơn |
| Làn gửi | làn riêng trong hàng đợi | vòng gửi ưu đãi chạy trong nhịp (`thong_bao/gui.js`), độc lập hàng đợi tin đơn → tin đơn không chờ, không `hang_doi_day`; dùng chung `choLuot` (giãn cách) |
| Nền tảng máy | đoán theo host Web Push | App báo `nen_tang`; máy cũ chưa báo: `apns` → iPhone, `webpush` → "trình duyệt". Bỏ ca Tn |
| Nhóm khách (bước 1) | 5 nhóm | `tat_ca` · `hang:<id>` (hạng hiện tại còn dùng được — `hangNhieuKhach` + `isTierUsable`) · `lau_chua_ghe:<n>` (đã có ≥ 1 đơn không huỷ, đơn cuối ≥ n ngày; khách chưa từng mua KHÔNG tính — "mời quay lại"). `moi_30`, `sinh_nhat_thang` thêm ở bước 3 (một dòng mỗi nhóm) |
| B8 ô Người nhận | — | `GET /nguoi-nhan` (bước 1): số khách bật Đơn hàng · bật Ưu đãi (cùng vị từ máy với câu chọn người nhận, gồm Q9) · tách iPhone / Android / trình duyệt (khách có ≥ 1 máy loại đó) · số khách tắt ưu đãi trong 30 ngày (có dòng sổ `doi_cong_tac` + `uu_dai = 0` trong 30 ngày VÀ hiện không còn máy ưu đãi). Đếm khách, bỏ `XOA-` |
| B9 sổ đồng ý | — | bảng `tb_km_dong_y` (khach_id, loai, nen_tang, don_hang, uu_dai, luc, nguon) — chỉ INSERT, một hàm `ghiSo` (`thong_bao/soDongY.js`). Ghi khi: đăng ký máy mới (`dang_ky_may`) · máy cũ đổi cờ (`doi_cong_tac`) · máy chuyển sang khách khác (`go_may` cho chủ cũ) · `DELETE /thiet-bi` · APNs / Web Push báo gỡ (`canGo`) · máy thứ 11 bị gỡ (`go_may`). Không token / SĐT / tên. Bài thử quét `server/`: không `UPDATE` / `DELETE` nào chạm `tb_km_dong_y` |
| B10 Giờ vàng A | đợt 2 | bước 3 (luật `luat/gioVang.js`) |
| B11 xoá tài khoản | — | chờ ghép main; xoá `tb_km_nhan` của khách trong cùng giao dịch, đúng chỗ XOA-TB-1 xoá `tb_thiet_bi` |
| Hạn | 20:00 09.12 | cổng ĐẠT trước 18:00 11.12; bước 4 chưa xong thì để sau khai trương |

## Bước 1 — thiết kế chốt

**Bảng (bước `076_thong_bao_km.js`, chỉ THÊM; chat đánh lại số nếu main đã có 076):**
- `tb_thiet_bi` + `uu_dai INTEGER NOT NULL DEFAULT 0`, `nen_tang TEXT` (qua `themCot`).
- `tb_km_loai` (ma, ten, bieu_tuong, tieu_de_mau, noi_dung_mau, mo_mac_dinh, gui_cho_mac_dinh, nhom, thu_tu, bat) — gieo 6 loại; `ma_san_sale` tắt tới bước 4.
- `tb_km_tin` (id, loai, nhom, tieu_de, noi_dung, mo, het_han, gui_cho, hen_luc, trang_thai `hen|dang_gui|xong|huy|lo_gio|thu`, ly_do, nhip_luc,
  bat_dau_luc, xong_luc, tao_boi, tao_luc, sua_boi, sua_luc, huy_boi, huy_luc).
- `tb_km_nhan` (id, tin_id, khach_id, luc, trang_thai `cho|dang|da|hop|lo_gio`, UNIQUE(tin_id, khach_id)) — hộp tin + sổ trần + khoá chống gửi đôi; xoá dòng > 30 ngày.
- `tb_km_gui` (id, tin_id, nhan_id, nen_tang, ket_qua `ok|loi|go`, luc) · `tb_km_mo` (id, tin_id, nen_tang, tu, luc — KHÔNG khách, KHÔNG máy) · `tb_km_dong_y`.

**File:** `server/thong_bao/` — `hangSo.js` · `tinh.js` (hàm thuần: kiểm tin, giờ yên lặng, ngày VN, cảnh báo chữ, nền tảng) · `mo.js` · `nhomKhach.js` ·
`soDongY.js` · `duLieu.js` (đọc / ghi CSDL) · `gui.js` (nhịp + vòng gửi) · `duong.js` (quầy `/api/pos/thong-bao`) · `cuaKhach.js` (App: hộp tin, chung, chạm).
Sửa: `utils/thongBao.js` (`guiMay`, `chuDon`, sổ khi gỡ máy) · `routes/kh/thietBi.js` (hai công tắc, `nen_tang`, sổ) · `routes/kh/index.js` (4 cửa) ·
`index.js` (mount + `batNhip` sau `initDatabase`) · `danhSachQuyen.js` · `settings.js` (Q9) · `backup.js` · `HOP_DONG_API_KH.md`.

**Cửa quầy bước 1** (`authenticate` + `checkPermission('gui_thong_bao_khach')`): `GET /khoi-tao` (giới hạn chữ, cài đặt đang dùng, loại tin, nhóm khách,
`la_chu_quan`, `sdt_quan`) · `GET /nguoi-nhan` · `GET /dem?gui_cho=` (số khách / số khách được đẩy) · `POST /tin` · `GET /tin` (sắp gửi + đã gửi, kèm số máy /
số mở) · `POST /tin/:id/huy` · `POST /gui-thu`.

**Ca thử bước 1** (`cong_cu/thu_THONGBAOKM1.js`, khuôn `thu_THONGBAO1.js`; mọi ca tất định, giờ truyền vào): giữ danh sách ca bản 4 mục 4 cho các phần B1–B6,
B8 quyền, hộp tin / chạm (G1, G1b, G2a–g, G3a–i, G3j–k, G4a/b/c/f/g/h, G5a–f, G6a–k, G8a–n, G9a–d, G10a–d, G11a–c, T1–T5, T11) với các đổi:
- G6b (Q3): tin quá giờ 3 ngày vẫn gửi; tin có `het_han` đã qua → `lo_gio`/`uu_dai_het`, không ai nhận, không vào hộp; tới giờ lúc 22:00 → `hen_luc` dời 08:00.
- G5g ô cài đặt: `tbkm_toi_da_ngay = 3` → tin thứ 3 được đẩy, thứ 4 vào hộp; `tbkm_bo_gio_yen = '1'` → gửi ngay 22:00 được; giờ yên lặng 22:00–07:00 → 21:30 gửi được, 06:59 thì không.
- G9 (Q1): chủ quán gửi thử tới `sdt` khác → máy số đó nhận; thiếu `sdt` → SĐT quán; quản lý có quyền bảng → 403.
- G11 (Q9): lưu `tb_bat` 0 → 1 qua `PUT /settings` → có `tbkm_bat_lai_luc`; máy báo trước mốc không được đẩy (vẫn vào hộp), báo lại sau → đẩy; lưu lại `tb_bat = '1'` khi đã '1' → mốc không đổi; thân gửi `tbkm_bat_lai_luc` → 400.
- G12 (B12): `GET /thong-bao/chung` không token → 200, có tin `tat_ca`; KHÔNG có tin `hang:` / `lau_chua_ghe:`; tin hết hạn / huỷ / hẹn chưa tới không có; công tắc tắt → 404; quá trần lượt → 429.
- G13 (B8): ô Người nhận đếm KHÁCH (khách 2 máy = 1), bỏ `XOA-`, tách nền tảng, khách tắt ưu đãi 30 ngày; số "bật Ưu đãi" = số khách được đẩy của `GET /dem?gui_cho=tat_ca`.
- G14 (B9): đăng ký → 1 dòng `dang_ky_may`; gửi lại cùng cờ → không dòng mới; đổi cờ → `doi_cong_tac`; DELETE → `go_may`; APNs 410 → `go_may`; máy chuyển chủ → `go_may` cho chủ cũ;
  máy thứ 11 → `go_may`; bộ cột sổ so BẰNG danh sách (không token / SĐT); T13 quét `server/**/*.js` không câu `UPDATE` / `DELETE` nào có `tb_km_dong_y`.
- G15 (Q10): xuất sao lưu có các trang bảng mới; khôi phục trang đó → 400 / bỏ qua như `tb_da_gui`.
- Bỏ: Tn (đoán host), G4d/e (moi_30, sinh nhật — bước 3), G7 (gợi ý — bước 3), G8j/G8n báo cáo % (bước 3; bước 1 chỉ đếm số mở / số máy trong `GET /tin`).

**Đột biến bước 1:** danh sách bản 4 trừ phần bước 3 (BV-GOI-Y-DA-GUI, VS-PHAN-TRAM-HOP), đổi BV-LO-GIO thành BV-UU-DAI-HET (bỏ kiểm `het_han`), bỏ VS-BAT-LAI-UPDATED-AT,
thêm: BV-CHUNG-NHOM (cửa chung trả cả tin nhóm riêng) · BV-CHUNG-HET-HAN · VS-TRAN-CAI-DAT (bỏ qua cài đặt, dùng hằng 2) · BV-BO-GIO-YEN · BV-SO-DONG-Y (không ghi sổ khi đổi cờ) ·
BV-SO-GO (không ghi sổ khi gỡ máy) · VS-DEM-MAY (đếm máy thay vì khách) · BV-THU-SDT (bỏ chuẩn hoá) · BV-BAT-LAI-THAN (nhận `tbkm_bat_lai_luc` từ thân).

**Bài cũ phải sửa (danh sách trắng):** `thu_QUYENRA1.js` (quyền mới) · `thu_HOPDONG_KH.js` (cửa mới) · `thu_SAOLUU*.js` nếu khoá danh sách bảng —
máy chạy bản GỐC từng bài trên code mới trước khi ghi (§6.9).

**Ngân sách:** bước 1 ước ~650 dòng máy chủ + ~700 dòng thử (phiếu ghi ~450 + ~600 cho cả việc — đã nêu ở bản 4, chủ quán duyệt chia bước).


### Ghi chú khi làm bước 1 (10.12 — máy ghi, chỗ lệch với thiết kế trên)
- **Q10 sao lưu: BỎ QUA trang, không chặn cả tệp.** Thiết kế trên ghi "vào `BANG_KHONG_KHOI_PHUC`" — làm vậy thì `tb_km_loai` (luôn có 6 dòng mẫu) chặn MỌI tệp
  sao lưu toàn bộ (`npm test` bắt: thu_SAOLUU2 F1, thu_KHO1 J3/J5, thu_KHO2b H4 đỏ `KHOI_PHUC_TRANG_TIEN_BI_CHAN`). Sửa: danh sách riêng `BANG_TIN_KM` trong
  `backup.js`, `lapKeHoachBoKhoa` đánh dấu trang đó `skipped` mã `TIN_KM_KHONG_KHOI_PHUC` (cùng khuôn trang Tài khoản nhân viên) — đúng lời chủ quán "khôi phục
  không ghi đè". Ca G15b/G15c là ca HÀNH VI (xem trước + khôi phục thật), thay ca dò chữ cũ.
- **Q9:** thân yêu cầu gửi `tbkm_bat_lai_luc` → **403 `KHOA_RIENG`** (thiết kế ghi 400 — 403 đúng nghĩa "không được sửa khoá này"); khoá `tbkm_*` của người
  không phải chủ quán → 403 `CHI_CHU_QUAN`; giá trị sai → 400 `CAI_DAT_KHONG_HOP_LE`.
- **Câu 2–3, đang gửi thì tới giờ yên lặng (G6c):** vòng gửi DỪNG, dòng còn lại vẫn `cho`; nhịp sau (nhip_luc cũ) giành lại và gửi nốt khi hết giờ yên lặng;
  nếu lúc đó `het_han` đã qua → dòng còn lại `lo_gio`, tin `xong` (G6c‴).
- **Giới hạn chữ 40 / 120** (phiếu B3 ghi 50 / 150): theo tư liệu App KH 08.12e mà chủ quán duyệt 19:02 (thứ tự ưu tiên ở đầu bản 4) — bản 4 đã ghi, chủ
  quán duyệt kế hoạch 10.12. Số nằm MỘT chỗ ở `hangSo.js`.
- **Hợp đồng v48:** phần máy đọc có ba cửa mới; `thu_HOPDONG_KH.js` thêm ca v48 (đỏ trên hợp đồng v45) + gieo một tin đã gửi để gọi thật từng cửa.
- **Bài cũ phải sửa thực tế:** `thu_QUYENRA1.js` (danh sách chốt 27 ô), `thu_HOPDONG_KH.js`, `thu_NDAPI1.js` (index.js thêm 30 dòng so với mốc ND-API-1 —
  2 dòng của việc này). `thu_SAOLUU*.js` KHÔNG phải sửa (xanh sau khi đổi sang bỏ qua trang). `thu_DONGY1.js` không sửa — chú thích của việc này thôi nhắc
  tên bảng sổ đồng ý chính sách.
- **Đột biến:** tên thật ở `viec/THONG-BAO-KM-1/dot_bien.py` (đổi tên so với danh sách trên cho khớp chỗ vá: BV-UU-DAI-HET → BV-LO-GIO-BAT-DAU / BV-LO-GIO-VONG,
  BV-CHUNG-NHOM → BV-CHUNG-TAT-CA, BV-SO-DONG-Y → BV-SO-DOI, BV-SO-GO → BV-SO-GO-MAY, BV-BAT-LAI-THAN → BV-KHOA-RIENG). Bảng "chỗ vá → đột biến" ở `trang_thai.md`.

### Ghi chú khi làm bước 2 + vòng sửa 1 (10.12 — máy ghi)
- **Sửa tin (Q12):** `PUT /tin/:id` dùng CHUNG phép kiểm với tạo tin (`kiemTin`); chỉ sửa được tin `hen` (409 `DA_BAT_DAU_GUI`); vai trò ở `H.VAI_SUA_TIN`.
  Chống đua với nhịp bằng cột `so_sua` (CAS): nhịp đọc tin → mọi câu ghi của nhịp kèm `so_sua = <đã đọc>`; sửa xen giữa thì nhịp không giành được.
- **Cột `so_sua` + `han_tu_dat` ở bước MỚI 077** (themCot, lặp lại được). Lần đầu máy sửa 076 tại chỗ — SAI: kho thử trên máy (`data/pos_thu.db`) đã chạy 076
  bản cũ (soát lần 2). 076 đã trả về đúng bản đầu.
- **Hạn tự đặt / mặc định** (soát lần 2): `han_tu_dat` = 1 khi người soạn gõ hạn. Tấm Sửa chỉ điền ô hạn khi hạn tự đặt; hạn mặc định để trống → máy chủ tính
  lại theo giờ gửi mới (dời ngày tin Giờ vàng, đổi `mo`).
- **Món trên App một vị từ** (soát lần 2): `hienTrenApp` ở `routes/kh/index.js` — /menu và tin `mon:<mã>` dùng chung.
- **Trần tin / ngày đếm theo giờ ĐẨY** (vòng sửa 1, lỗi 6): giành dòng thì dời `luc` sang giờ đẩy; trước khi đẩy kiểm lại `nhomKhach.daDay` (dòng đã đẩy
  trong ngày VN). Câu lập danh sách vẫn đếm như cũ — dòng gửi nốt / hai tin đua bị bắt ở lúc đẩy (dòng → `hop`, vẫn vào hộp tin).
- **Gửi nốt kiểm lại đủ** (lỗi 1): công tắc quán + hạn mỗi lượt đẩy; chỗ mở (`mo`) một lần đầu mỗi vòng (không gọi thêm đồng hồ mỗi khách).
- **Hạn mặc định của tin Giờ vàng tính theo giờ GỬI** (lỗi 5): tin hẹn tính lại theo giờ hẹn; giờ kết thúc đã qua trong ngày → hôm sau.
- **Màn quầy:** chép hành vi demo bản 4 phần đợt 1 (Soạn 2 bước · Sắp gửi + Sửa / Huỷ · Đã gửi + "Gửi lại tin này" · một dòng Tự động). Báo cáo từng tin,
  Gợi ý hôm nay, Giờ vàng tự động là bước 3.

---

# Bản 4 (giữ để tra cứu — bản 5 ở trên thắng chỗ lệch)

# THONG-BAO-KM-1 — Kế hoạch bản 4: thông báo cho khách (theo tư liệu chủ quán 19:34 + thư App KH 08.12e)

> **Thứ tự ưu tiên khi lệch nhau:** `tu_lieu_chu_quan_1934.md` > `tu_lieu_appkh_08122026e.md` > phiếu. Bản 4 VIẾT LẠI toàn bộ: giao diện 7 mục / 4 thẻ
> của bản 2–3 bị BỎ, thay bằng MỘT màn theo demo bản 4. Đếm chạm làm KHÔNG danh tính, mỗi máy một lần. Thêm 8 luật cấu trúc để sau này mở rộng dễ. Các
> chỗ sửa sau hai lần soát của bản 1–3 mà còn đúng thì được mang sang, ghi ngay tại chỗ.

## Nói ngắn cho chủ quán

**Việc này là gì:** một màn "Thông báo" trong Quản lý, làm cho điện thoại trước. Từ trên xuống có bốn khối:
- **Gợi ý hôm nay:** máy tự thấy món mới chưa báo, hoặc có khách lâu chưa ghé, rồi soạn sẵn tin để bạn bấm Xem → Gửi.
- **Sắp gửi:** tin đã hẹn, có nút Huỷ.
- **Đã gửi:** mỗi dòng có số khách mở. Bấm vào ra báo cáo: gửi tới bao nhiêu máy, bao nhiêu % khách mở, tách iPhone / Android / trình duyệt, máy đã gỡ,
  nút "Gửi lại tin này".
- **Tự động:** các công tắc tự gửi.

Nút đáy "+ Gửi tin cho khách" mở tấm hai bước:
1. **Muốn báo gì:** máy tự điền chữ, chỗ mở trong App và nhóm khách.
2. **Xem trước màn khoá:** chạm thẳng vào chữ để sửa, chọn gửi cho ai và khi nào, rồi Gửi.

Luật giữ ngầm: giờ yên lặng 21:00–08:00, tối đa 2 tin / khách / ngày, không đẩy cho máy đã tắt "Ưu đãi".

**Đề xuất chia đợt:**
- **Đợt 1, gộp trước 20:00 ngày 09.12:**
  - hai công tắc trên App, hộp tin trong App, đếm khách mở;
  - màn một trang với Gợi ý hôm nay (2 gợi ý), Sắp gửi, Đã gửi + báo cáo tin, tấm Gửi 2 bước;
  - gửi ngay / 10:00 sáng mai / chọn giờ, gửi thử, huỷ;
  - khung "luật" và "loại tin là dữ liệu" để thêm về sau không phải sửa code.
- **Đợt 2, sau khai trương:**
  - ba tin tự động: Giờ vàng bắt đầu · Chúc mừng sinh nhật · Mời khách lâu chưa ghé;
  - tin lặp lại theo ngày / tuần (thư App KH 1.3);
  - "giờ khách hay mở nhất" tính từ số liệu; đơn và tiền trong 24 giờ sau tin;
  - loại "Mã săn sale"; sửa loại tin ở Cài đặt; ô chỉnh trần và giờ yên lặng ở Cài đặt chung.

**Bạn cần làm gì:** đọc 12 câu hỏi ở cuối file. Câu nào cũng có đề xuất của mình. Đồng ý hết thì trả **"duyệt kế hoạch, đồng ý đề xuất"**.

Máy KHÔNG mở được demo bản 4 (người gác chặn công cụ đọc artifact). Kế hoạch bám theo lời trong `tu_lieu_chu_quan_1934.md`.

---

## 1. Code thật đã đọc

| Chỗ | Điều đọc được |
|---|---|
| `server/utils/thongBao.js:18, 36-59, 132-134` | hàng đợi trong bộ nhớ: tối đa 200 việc, chạy tuần tự; hàng đầy thì tin đơn bị bỏ với `hang_doi_day` |
| `server/utils/thongBao.js:63-95, 98-119` | `guiApns`, `guiWeb`, `canGo`, `guiDon`; thân APNs `:101`, Web `:102` |
| `server/routes/kh/thietBi.js:31-48, 51-68, 71-78` | `docMay` / `ghiMay` (`ON CONFLICT … DO UPDATE`); công tắc `tb_bat` tắt thì ba cửa trả 404 |
| `server/routes/kh/index.js:136, 184, 208, 260, 554-556` | cửa đọc chung đứng trước `xacThucKhach` (dòng 260), giới hạn lượt / IP `giuLuotMenu`; ba cửa `/thiet-bi` |
| `server/nang_cap/047_thong_bao.js`; bước cao nhất `075` | bảng `tb_thiet_bi`, `tb_da_gui` |
| `server/routes/settings.js:144, 286-292` | `PUT /settings` ghi MỌI khoá với `manage_settings`; mỗi lần lưu thì ghi `updated_at` |
| `server/utils/xoaTaiKhoan.js:55, 150, 281`; `server/routes/registrations.js:37` | ẩn danh đổi `phone` ở `pos_customers` VÀ `pos_don_app`; có đường xoá hẳn dòng khách; máy trong `tb_thiet_bi` không bị gỡ |
| `server/utils/nhuCau.js:17, 163-176` | `laMoi(created_at)` = nhãn "Mới" của món (Cài đặt `so_ngay_mon_moi`) — dùng lại cho gợi ý "món mới" |
| `server/utils/thongTinQuan.js:9` | SĐT quán `store_phone` — dùng cho gửi thử (Q1) |
| `server/routes/quang-cao.js:26-28, 185` | `demKyTu` (đã xuất ra) — dùng lại |
| `server/utils/membershipStatus.js:84-96, 115` | `hangNhieuKhach`, `isTierUsable` |
| `server/routes/chuong-trinh.js:166-171, 213` | chương trình đang chạy; mã `ct_` + hex chữ THƯỜNG |
| `server/utils/flashState.js:13-20, 66` | Giờ vàng (đợt 2, luật tự động) |
| `server/database.js:72-81, 763` | `pos_users` không có SĐT; `pos_orders.discount_code` có sẵn (đợt 2: đơn 24 giờ theo mã) |
| `cong_cu/thu_THONGBAO1.js` | khuôn thử APNs giả + Web Push giả trên 127.0.0.1 |

---

## 2. Tám luật cấu trúc (tư liệu 19:34 mục 3) → bố trí file

Mọi file dưới `server/thong_bao/` (Phạm vi `server/thong_bao/**`). Mỗi luật có bài thử khoá (cột cuối).

| # | Luật | Làm thế nào | Khoá bằng |
|---|---|---|---|
| 1 | Loại tin = DỮ LIỆU | bảng `tb_km_loai`: ma, ten, bieu_tuong, tieu_de_mau, noi_dung_mau (có thẻ `{ten_mon}`, `{phan_tram}`, `{ket_thuc}`…), mo_mac_dinh, nhom_khach_mac_dinh, nhom (`uu_dai` / `tin_quan`), thu_tu, bat. Bước 076 gieo 6 loại: Món mới · Mã săn sale (tắt tới đợt 2) · Giờ vàng · Mời quay lại · Sự kiện · Tin quán. Màn đọc danh sách từ máy chủ. Sửa loại tin ở Cài đặt = đợt 2 | ca: thêm một dòng loại trong CSDL → màn / máy chủ có ngay, không đổi code |
| 2 | Gợi ý + Tự động = danh sách luật, mỗi luật một file | `thong_bao/luat/<ten>.js` cùng khuôn `{ ma, ten, loai: 'goi_y' \| 'tu_dong', timKhach(csdl, luc), dungTin(csdl, luc), moiBaoLau }`; `luat/index.js` đăng ký. Đợt 1: `monMoi.js`, `lauChuaGhe.js` (gợi ý). Đợt 2: `gioVang.js`, `sinhNhat.js`, `moiQuayLai.js` (tự động) | MỘT bộ kiểm chạy MỌI luật đã đăng ký (đủ trường, `dungTin` qua cùng phép kiểm tin như tin soạn tay); ca: luật giả thêm trong bài thử tự có mặt ở `GET /goi-y` |
| 3 | Nhóm khách = danh sách hàm đặt tên, một chỗ | `thong_bao/nhomKhach.js`: `tat_ca` · `hang:<id>` · `moi_30` · `lau_chua_ghe:<n>` · `sinh_nhat_thang`. Mỗi nhóm trả điều kiện SQL + tham số. Câu đếm số khách và câu lập danh sách gửi dùng CHUNG một hàm. `GET /nhom-khach` trả danh sách nhãn cho màn | ca: thêm một nhóm giả → màn nhận được, không sửa màn |
| 4 | `mo` = danh sách một chỗ | `thong_bao/mo.js`: `trang_chu` · `menu` · `vi` · `uu_dai` · `gio_vang` · `mon:<mã>` · `ct:<mã>` · `don:<mã>` (chỉ tin đơn trong hộp). Mã chỉ gồm `A–Z a–z 0–9 _ -` và phải có thật lúc gửi. Hợp đồng ghi: **App gặp `mo` lạ thì mở Trang chủ** | ca: `mo` lạ → 400 ở máy chủ; T: hợp đồng có câu "mo lạ → Trang chủ" |
| 5 | Kênh gửi = một giao diện | `thong_bao/kenh/apns.js`, `kenh/webPush.js`: mỗi kênh có `gui(may, tin)` trả `{ ok, ma, go }`. `kenh/index.js` chọn kênh theo `may.loai`. `guiApns` / `guiWeb` / `canGo` DỜI từ `utils/thongBao.js` sang đây (dời, không chép). Tin đơn (`guiDon`) gọi qua cùng `kenh` | T: `utils/thongBao.js` không còn `http2.connect` / `generateRequestDetails`; ca tin đơn y như cũ |
| 6 | Mọi con số luật một chỗ | `thong_bao/hangSo.js` (cả `HET_GIO_GUI_MS`, `TTL_GIAY`, `GUI_TOI_DA_MOI_GIAY` dời từ `utils/thongBao.js` sang — `kenh` và `utils/thongBao.js` cùng đọc ở đây, tránh hai file `require` vòng nhau): TRAN_NGAY 2 · GIO_YEN 21:00–08:00 · GIU_HOP_NGAY 30 · NHIP_MS 60.000 · GUI_BU_PHUT 30 · GIO_HAY_MO '10:00' · NGUONG_LUOT_MO 200 · TIEU_DE 40 · NOI_DUNG 120 · NHIP_CU_PHUT 2 | T: không số cứng của các luật này ở file khác của `thong_bao/` (dò mẫu) |
| 7 | Số liệu tách 3 bảng | `tb_km_tin` (tin) · `tb_km_gui` (lượt gửi THEO MÁY: tin_id, nhan_id, nen_tang, ket_qua `ok` / `loi` / `go`, luc) · `tb_km_mo` (lượt mở: tin_id, nen_tang, tu, luc — KHÔNG khách, KHÔNG máy). Báo cáo TÍNH từ 3 bảng, không lưu số cộng sẵn. Thêm: `tb_km_nhan` = hộp tin + sổ đếm trần + khoá chống gửi đôi (theo khách, giữ 30 ngày) — đây không phải số liệu báo cáo | ca: báo cáo khớp số máy giả nhận / số lượt mở đã gọi |
| 8 | Hợp đồng: trường mới đều tuỳ chọn | `cho_phep.don_hang` / `uu_dai`, `nen_tang` (của máy) đều tuỳ chọn; App cũ không gửi vẫn 200 | ca App cũ (dưới) |

---

## 3. Thiết kế đợt 1

### Hai công tắc + nền tảng máy (`thietBi.js`, bước 076)
- Thêm cột `tb_thiet_bi.uu_dai INTEGER NOT NULL DEFAULT 0` và `tb_thiet_bi.nen_tang TEXT` (qua `themCot`).
- `POST /thiet-bi` nhận thêm, đều tuỳ chọn:
  - `cho_phep: { don_hang, uu_dai }`. Dạng cũ `{ don_san_sang }` = `don_hang`; gửi cả hai thì `don_hang` thắng. Không có `uu_dai` thì `uu_dai = 0`, tức
    máy cũ KHÔNG nhận tin đẩy ưu đãi.
  - `nen_tang` ∈ `ios` / `android` / `web`.
  - Sai kiểu → 400. Cột `cho_phep` có sẵn giữ nghĩa "Đơn hàng".
- **Tách nền tảng khi gửi:** máy báo `nen_tang` thì dùng luôn. Máy cũ chưa báo thì suy ra: `apns` → iPhone; Web Push thì theo tên dịch vụ đẩy — Apple → iPhone,
  Chrome → "trình duyệt (chưa rõ Android hay máy tính)". Báo cáo ghi rõ phần "chưa rõ".
- **Rút lại đồng ý khi công tắc quán tắt (Q9):**
  - Không dùng `updated_at` của `pos_settings`. Lý do: màn Cài đặt lưu `tb_bat` mỗi lần bấm Lưu (`CaiDat/ThongBaoKhach.jsx:34`), nên chỉ sửa câu tin đơn
    cũng làm mới mốc này. Thêm nữa, giá trị mặc định là `CURRENT_TIMESTAMP` (giờ UTC, dạng có dấu cách — `database.js:585`), lệch dạng với `luc_dung`.
  - Thay vào đó, bảng `tb_km_cai_dat` (một dòng) giữ `tb_bat_cu` và `bat_lai_luc` (giờ VN qua `getNow`). Mỗi nhịp, kể cả lúc khởi động, đọc `tb_bat`; thấy
    `0 → 1` thì ghi `bat_lai_luc`.
  - Tin đẩy ưu đãi chỉ gửi tới máy có `luc_dung > bat_lai_luc`. Khi `bat_lai_luc` rỗng (chưa từng tắt / bật lại) thì không lọc.
  - Ngủ trên Render không làm lọt: lúc thức dậy, máy chủ so với `tb_bat_cu` đã lưu trong CSDL.
  - Còn hở (ghi rõ): tắt rồi bật lại trong vòng dưới 60 giây khi máy chủ đang thức thì không thấy.

### Tin, gửi, lịch (`duLieu.js`, `duong.js`)
- **Tin:** loại (từ `tb_km_loai`), nhóm (`uu_dai` / `tin_quan`), tiêu đề ≤ 40, nội dung ≤ 120 (`demKyTu`), `mo`, `het_han`, gửi cho, khi nào.
  - Thẻ `{…}` được thay MỘT lần cho cả tin, lúc soạn (tên món, %, giờ kết thúc), KHÔNG bao giờ thay theo từng khách.
  - Máy chủ gửi nguyên chữ, giống hệt cho mọi người nhận.
  - **Cảnh báo chữ nhạy cảm:** `tinh.canhBaoChu(chu)` dò dạng SĐT (9–11 chữ số), số tiền kèm "số dư", chữ "mật khẩu" / "mã OTP". Trả `canh_bao[]` trong
    câu trả lời xem trước; màn hiện cảnh báo. Đây là cảnh báo, không chặn — luật một chỗ ở máy chủ.
- **Khi nào:** Ngay · "10:00 sáng mai — giờ khách hay mở nhất" (`GIO_HAY_MO`; đợt 2 tính từ số liệu) · Chọn giờ khác.
- **Sắp gửi:** chỉ Huỷ (demo bản 4). Muốn sửa thì Huỷ rồi "Gửi lại tin này" — tấm Gửi mở với chữ cũ đã điền sẵn (Q12).
- **Một đường gửi:** "Gửi ngay" = tạo tin với `hen_luc = bây giờ`, rồi đi đúng đường của tin hẹn.
- **Bước 1 — giành tin và lập danh sách, trong MỘT giao dịch:**
  - giành tin: `UPDATE … SET trang_thai = 'dang_gui', nhip_luc = ? WHERE id = ? AND trang_thai = 'hen' AND hen_luc <= ?`, đi tiếp khi `changes === 1`;
  - một câu `INSERT … SELECT` đưa MỌI khách trong nhóm vào `tb_km_nhan`:
    - khách có máy `uu_dai = 1` và hôm nay còn dưới trần → `cho`;
    - còn lại → `hop` (chỉ vào hộp tin).
  - Điều kiện lọc: luôn `JOIN pos_customers` và bỏ khách `XOA-`; nhóm theo hạng thì đưa danh sách SĐT vào bằng `json_each(?)`.
  - Lỗi giữa chừng → huỷ cả giao dịch, tin vẫn `hen`.
  - **Kiểm lại `mo` lúc gửi:** món ngừng bán / chương trình hết giữa lúc hẹn và lúc gửi → tin `lo_gio`, lý do "chỗ mở không còn", không gửi. Không gửi một tin
    "món mới" cho món đã ngừng.
- **Bước 2 — gửi từng khách, làn riêng:**
  - làn ưu đãi riêng, không tính vào trần 200 của tin đơn; mỗi việc là MỘT khách, tin đơn luôn được lấy trước;
  - giành dòng `cho` (`… WHERE trang_thai = 'cho'`, kiểm `changes`);
  - đọc máy `uu_dai = 1` NGAY LÚC GỬI; mỗi máy một dòng `tb_km_gui`;
  - ghi `nhip_luc` sau mỗi khách.
  - TRƯỚC mỗi khách kiểm: đang giờ yên lặng hoặc đã sang ngày VN khác → dừng, các dòng `cho` còn lại thành `lo_gio` (không đẩy, vẫn có trong hộp).
  - Hết `cho` → tin `xong`. Dòng kẹt `dang` không chặn `xong`.
- **Nhịp:** `batNhip()` gọi từ `index.js` SAU `initDatabase` — chạy ngay khi khởi động, rồi mỗi 60 giây. Mỗi nhịp:
  - tin `hen` tới giờ → giành và gửi;
  - tin chưa bắt đầu mà quá giờ hơn `GUI_BU_PHUT` → `lo_gio`, chưa vào hộp;
  - tin tới giờ trong giờ yên lặng → dời 08:00;
  - công tắc quán tắt → `lo_gio` (Q5);
  - tin `dang_gui` có `nhip_luc` cũ hơn 2 phút → giành lại bằng `UPDATE … WHERE nhip_luc = <cũ>` (kiểm `changes`) rồi gửi nốt; làn đang chạy thì không bị
    đụng tới;
  - mỗi ngày xoá dòng `tb_km_nhan` cũ hơn 30 ngày.
- **Render free ngủ → hẹn giờ ĐÚNG giờ cần Render Starter** (bạn nâng 10.12).
- **Gửi ngay trong giờ yên lặng:** máy chủ trả 409 `GIO_YEN_LANG` kèm giờ gợi ý 08:00 → màn hỏi "Hẹn sang 08:00?". Tin hẹn đặt vào giờ yên lặng → máy chủ tự
  dời rồi báo lại giờ mới.
- **Trần:** 2 tin đẩy / khách / ngày; tin ưu đãi và tin quán cùng tính (Q6). Vượt trần thì tin chỉ vào hộp. Tin đơn không tính, không bị giờ yên lặng chặn.
- **Dạng tin đẩy:**
  - APNs: `{ aps: { alert: { title, body }, sound: "default" }, loai: "khuyen_mai", id, nhom, mo }`. Không `badge`, không `content-available`; các trường riêng
    nằm ngoài `aps`.
  - Web Push: `{ tieu_de, noi_dung, loai: "khuyen_mai", id, nhom, mo }`.
  - Tin đơn đẩy GIỮ NGUYÊN (phiếu cấm đổi).
- **Gửi thử (Q1):** **chỉ chủ quán bấm được.** Tin tới máy `uu_dai = 1` của tài khoản App có SĐT = SĐT quán (`store_phone`).
  - `store_phone` là chữ tự do (`thongTinQuan.js:9-10`), nên phải chuẩn hoá bằng `normalizePhone` (`helpers.js:156`) trước khi so với `pos_customers.phone`.
    Số bàn / số không hợp lệ → 409 `CHUA_CO_MAY_THU`, kèm lời chỉ cách.
  - Vẫn theo giờ yên lặng. Không ghi `tb_km_nhan`, không tính trần.
  - Ghi `tb_km_tin` với trạng thái `thu` (ai, lúc) — để biết đã gửi thử.
  - Lý do chỉ chủ quán: quản lý có `manage_settings` sửa được `store_phone` (`settings.js:144`), nên có thể trỏ gửi thử vào máy một khách bất kỳ.

### Gợi ý hôm nay (luật đợt 1)
- `monMoi`: món có `laMoi()` (nhãn "Mới" của App) mà chưa có tin nào đã gửi với `mo = mon:<mã>` → tin soạn sẵn từ loại "Món mới", nhóm `tat_ca`.
- `lauChuaGhe`: N khách ≥ 30 ngày chưa ghé (N > 0) → tin soạn sẵn từ loại "Mời quay lại", nhóm `lau_chua_ghe:30`.
- `GET /goi-y` chạy mọi luật `goi_y` đã đăng ký và trả `[{ ma, ten, tin, gui_cho, so_khach }]`. Bấm Xem mở tấm Gửi ở bước 2, đã điền sẵn.

### Hộp tin + đếm mở (cửa App, `thong_bao/cuaKhach.js`, khai ở `kh/index.js`)
- `GET /thong-bao` (cần token, sau `xacThucKhach`):
  - tin ưu đãi / tin quán từ `tb_km_nhan` của chính khách (trừ tin huỷ);
  - tin đơn từ `tb_da_gui` ghép `pos_don_app.ma = ma_don AND pos_don_app.phone = <SĐT khách trong token>`. Chữ là câu đang cài, `{ma}` thay bằng số hoá đơn;
    `mo: don:<ma_don>`; `id` có tiền tố `d`;
  - chỉ 30 ngày, mới trước, tối đa 50. Mỗi tin `{ id, nhom, tieu_de, noi_dung, luc, het_han, mo }`.
  - Công tắc quán tắt → 404. Chưa đăng nhập: không có cửa (Q7).
- `POST /thong-bao/:id/cham` — **KHÔNG token, KHÔNG danh tính** (tư liệu 19:34 mục 2):
  - đứng TRƯỚC `xacThucKhach`, dùng chung giới hạn lượt / IP `giuLuotMenu`;
  - thân `{ nen_tang: 'ios' | 'android' | 'web', tu?: 'day' | 'hop' }` — `tu` tuỳ chọn: chạm từ màn khoá (`day`) hay từ hộp tin (`hop`);
  - tin phải có thật, đã gửi (`dang_gui` / `xong`) và không quá 30 ngày tuổi; công tắc quán phải đang bật. Không thì 404 (cùng một câu, không phân biệt lý
    do). id `d…` → 404;
  - ghi một dòng `tb_km_mo (tin_id, nen_tang, tu, luc)`.
  - Số tin tăng dần, nên 200 / 404 cho biết một tin có tồn tại hay không. Mức hở thấp — tin ưu đãi vốn gửi cho đông khách — ghi nhận, không chặn thêm.
  - "Mỗi máy một lần" do App nhớ trên máy; máy chủ không khử trùng được vì không biết máy nào. **Giới hạn ghi rõ:** người cố ý gọi cửa này nhiều lần thì số
    tăng, chỉ bị chặn bởi trần lượt / IP.

### Báo cáo tin (`GET /tin/:id/bao-cao`, tính từ 3 bảng)
- Gửi tới N máy (`tb_km_gui`), tới được (`ok`), lỗi, máy đã gỡ (`go`).
- Khách đã mở N, tách iPhone / Android / trình duyệt (từ `tb_km_mo.nen_tang`).
  - % mở = lượt mở từ MÀN KHOÁ (`tu = 'day'`) / máy tới được — không vượt 100% khi App báo đúng.
  - Lượt mở từ hộp tin hiện là một số riêng, không chia.
- Số khách nhận đẩy / chỉ vào hộp (`tb_km_nhan`, còn trong 30 ngày).
- Ai gửi, lúc, nhóm.
- "Đơn 24 giờ + tiền": đợt 1 hiện "—"; đợt 2 đếm `pos_orders.discount_code` / chương trình gắn tin.

### Quyền
- Một dòng `gui_thong_bao_khach`, nhóm "App khách hàng", tên "Bảng thông báo (soạn, gửi tin cho khách)" (tránh trùng tên công tắc có sẵn). Mặc định quản lý 0,
  nhân viên 0.
- Bước 076 thêm quyền bằng `INSERT OR IGNORE`. Mọi route quầy có `authenticate` + `checkPermission`.
- Đợt 1 không có ô cài đặt nào trên màn; trần và giờ yên lặng là hằng số (Q2).

### Màn quầy (`client/src/pages/ThongBaoKhach/`)
- `index.jsx`: một màn, 4 khối — Gợi ý hôm nay · Sắp gửi · Đã gửi · Tự động.
- `GuiTin.jsx`: tấm 2 bước. Bước 1 "Muốn báo gì" đọc loại tin từ máy chủ. Bước 2:
  - xem trước màn khoá, chạm vào chữ để sửa ngay tại chỗ (ô chữ phủ lên khung xem trước);
  - Gửi cho (danh sách nhóm từ máy chủ + số khách); Khi nào; cảnh báo chữ; Gửi thử; Gửi.
- `BaoCaoTin.jsx`: báo cáo một tin.
- `tinh.js`: hàm thuần — đếm ký tự, điền thẻ `{…}` của loại tin, chữ nền tảng, "10:00 kế tiếp".
- CSS không tràn ở 390 px.
- Nút "Thông báo" trong Quản lý (`menu.js`); route bọc quyền (`App.jsx`); gọi máy chủ qua `api.js`; build `client/dist`.
- **Khối Tự động ở đợt 1 (Q8):** CHỈ một dòng "Đơn đã sẵn sàng". Dòng này hiện theo công tắc có sẵn, bấm thì mở Cài đặt › App khách hàng.
  - Không vẽ sẵn dòng "sắp có" — đợt 1 không đăng ký luật `tu_dong` nào, vẽ sẵn tức là viết cứng.
  - Đợt 2: bật / tắt mỗi luật lưu ở bảng `tb_km_luat (ma, bat, sua_boi, sua_luc)`, KHÔNG ở `pos_settings`. Khối vẽ từ danh sách luật `tu_dong` đã đăng ký.
- **Màn không viết cứng số luật (luật 6):** `GET /khoi-tao` trả `gioi_han { tieu_de, noi_dung }` và `gio_hay_mo` (giờ kế tiếp do máy chủ tính). Hàm thuần
  `ThongBaoKhach/tinh.js` nhận các số này làm tham số.
- **Nhóm khách có tham số (luật 3):** `GET /nhom-khach` trả `{ ma, ten, tham_so: null | { kieu: 'hang', lua_chon[] } | { kieu: 'so_ngay', min, max, mac_dinh } }`.
  Màn vẽ ô theo `kieu`, không viết cứng nhóm nào.

### Ước lượng dòng
| Phần | Đợt 1 code | Đợt 1 thử | Đợt 2 (ước) |
|---|---|---|---|
| máy chủ (`thong_bao/**` ~13 file nhỏ, bước 076, `thietBi.js`, `kh/index.js`, `index.js`, `utils/thongBao.js` dời kênh) | ~700 | | ~250 |
| màn quầy | ~520 | | ~150 |
| `cong_cu/thu_THONGBAOKM1.js` + sửa danh sách trắng ở bài cũ | | ~800 | ~300 |

**Đợt 1 vượt xa ngân sách phiếu** (~1.220 dòng code so với 450). Lý do: hộp tin, hai công tắc, đếm mở, gợi ý, tám luật cấu trúc. Chính 8 luật này làm số file
tăng nhưng mỗi file nhỏ và một việc. Kịp 20:00 ngày 09.12 là RẤT sát — xem Q11.

---

## 4. Bài thử đợt 1 — ánh xạ với Nghiệm thu + tư liệu

Bài mới `cong_cu/thu_THONGBAOKM1.js`, chạy qua `kiem_tra_truoc_khi_giao.js`. Khuôn giống `thu_THONGBAO1.js`: CSDL thật trên file tạm, APNs giả + Web Push
giả, không gọi Apple / Google thật. Mọi ca TẤT ĐỊNH (giờ truyền vào) nên đếm được vào `SỐ CA`. Ca [T] là phần tĩnh hoặc hàm thuần; chúng đỏ trên gốc vì file
chưa có — đáp ứng cổng GitHub không có Chromium.

| Mục | Ca |
|---|---|
| B1 + luật 5 | T1 có các file `server/thong_bao/` chính, mount `/api/pos/thong-bao` · T2 `utils/thongBao.js` không còn vòng gửi riêng · G1 tin đơn: thân cũ đúng, một dòng `tb_da_gui`; `thu_THONGBAO1.js` vẫn xanh · G1b đang gửi tin ưu đãi cho 300 khách, bấm "Xong" một đơn → tin đơn tới trước, không `hang_doi_day` |
| B2 hai công tắc + luật 8 | G2a `{ don_hang, uu_dai }` cả hai bật · G2b `uu_dai: false` → vẫn nhận tin đơn, không nhận đẩy ưu đãi, VẪN thấy trong hộp · G2c dạng cũ `{ don_san_sang }` → 200, `uu_dai = 0` · G2d không gửi `cho_phep` · G2e App gửi lại không có `uu_dai` → về 0 · G2f giá trị lạ / `nen_tang` lạ → 400 · G2g `don_hang` thắng `don_san_sang` · T3 hợp đồng có trường mới, ghi "tuỳ chọn", có câu "mo lạ → Trang chủ"; `thu_HOPDONG_KH.js` xanh |
| B3 tin + luật 1, 4 | G3a tiêu đề 40 / 41 · G3b nội dung 120 / 121 · G3c xuống dòng / ký tự điều khiển → 400 · G3d `mo` lạ, món không có, chương trình không chạy, `don:` ở tin soạn tay → 400 · G3e loại tin bị tắt / không có → 400 · G3f thêm một loại tin bằng CSDL → `GET /loai` có, gửi được · G3g khoá `aps` so BẰNG `{alert, sound}`; `loai, id, nhom, mo` ở ngoài; thân Web so BẰNG · G3h hai khách nhận thân GIỐNG HỆT nhau; chữ `{ten}` còn sót thì gửi nguyên · G3i cảnh báo: "0912345678" / "số dư 500.000" / "mật khẩu" → có `canh_bao`; chữ thường → không (vẫn gửi được) |
| B4 nhóm khách + luật 3 | G4a–e năm nhóm, mỗi nhóm có ca biên (hạng hết hạn; 30 / 31 ngày; N / N−1 ngày, chưa từng mua; sinh nhật tháng này / tháng khác / chưa có) · G4f khách `XOA-` và khách bị xoá hẳn dòng mà còn máy → không nhận · G4g tham số sai → 400 · G4h số khách đếm trước khi gửi = số dòng thật được lập · G4i thêm một nhóm giả vào danh sách → `GET /nhom-khach` có |
| B5 trần, giờ yên lặng + luật 6 | G5a trần 2: tin thứ 2 được đẩy, tin thứ 3 chỉ vào hộp · G5b sang ngày VN mới đẩy lại được · Tg (hàm thuần) 20:59 / 21:00 / 07:59 / 08:00 · G5c gửi ngay lúc 21:30 → 409 + gợi ý 08:00 hôm sau · G5d hẹn 22:00 → lưu 08:00 · G5e tin đơn lúc 22:00 vẫn gửi, không tính trần · G5f nhịp thức dậy 21:10, tin hẹn 20:55 → dời 08:00 · T4 các số luật chỉ có trong `hangSo.js` |
| B6 hẹn giờ | G6a hai `chayNhip` cùng lúc → mỗi máy đúng 1 tin · G6b gửi bù ≤ 30 phút / > 30 phút → `lo_gio`, không vào hộp · G6c đang gửi lúc 21:00 → dừng, dòng còn lại `lo_gio`, có trong hộp · G6d làn đang chạy (`nhip_luc` mới) → nhịp không giành; `nhip_luc` cũ 3 phút → giành và gửi nốt; dòng `dang` không gửi lại · G6e dòng kẹt `dang` + hết `cho` → `xong` · G6f huỷ trước giờ → không gửi; huỷ tin đã bắt đầu → 409 · G6g hẹn vào quá khứ → 400 · G6h giao dịch giành ném lỗi → tin vẫn `hen`, không có dòng nhận · G6i công tắc quán tắt lúc tới giờ → `lo_gio` · G6j "Gửi lại tin này" → tin mới, gửi được · T5 `index.js` gọi `batNhip` sau `initDatabase` |
| Gợi ý + luật 2 | G7a món mới chưa báo → có gợi ý; đã gửi tin `mon:<mã>` → hết · G7b có khách ≥ 30 ngày → có gợi ý với đúng số khách; 0 khách → không · G7c MỌI luật đã đăng ký qua cùng bộ kiểm (đủ trường; tin dựng được qua cùng phép kiểm tin) · G7d đăng ký một luật giả trong bài thử → tự có trong `GET /goi-y` |
| Hộp tin + mở + luật 7 | G8a khách A thấy tin nhóm mình + tin đơn của mình; KHÔNG thấy của B · G8b 30 ngày / tối đa 50 / mới trước · G8c tin huỷ không có · G8d xoá tài khoản rồi đăng ký lại cùng SĐT → không thấy tin cũ · G8e tin đơn: chữ có số hoá đơn, `mo = don:<ma>` · G8f `GET` không token → 401 · G8g `cham` không token → 200, ghi `tb_km_mo` KHÔNG cột khách / máy (so BẰNG danh sách cột) · G8h `cham` tin không có / chưa gửi / `d…` → 404; `nen_tang` lạ → 400 · G8i quá trần lượt / IP → 429 · G8j báo cáo: số máy / ok / gỡ / mở / % / tách nền tảng khớp số máy giả nhận và số lần gọi `cham` · G8k xoá dòng nhận 31 ngày, giữ 29 ngày; báo cáo tin cũ vẫn đúng số máy / mở (tính từ `tb_km_gui`, `tb_km_mo`) |
| B7 màn | T6 màn có 4 khối + tấm 2 bước đúng tên; chỉ gọi máy chủ qua `api.js` · T7 `menu.js` có nút "Thông báo", quyền đúng · T8 hàm thuần `tinh.js`: đếm ký tự khớp máy chủ; điền thẻ `{ten_mon}` / `{phan_tram}`; "10:00 kế tiếp" (09:59 → hôm nay, 10:00 → mai) · T9 `App.jsx` route bọc quyền · T10 CSS không có bề rộng cố định > 390 px · G9a gửi thử tới máy của SĐT quán, không ghi nhận, không tính trần · G9b chưa có máy → 409 `CHUA_CO_MAY_THU` · `--day-du` |
| B8 quyền | G10a nhân viên → 403 trên MỌI route của bảng · G10b quản lý mặc định 403; bật ô → 200 · G10c chủ quán luôn 200 · G10d kho mới đúng mặc định; chạy lại 076 không đè · `thu_QUYENRA1.js` xanh |
| Q9 | G11a máy báo lần cuối trước `updated_at` của `tb_bat` → không đẩy (vẫn vào hộp); báo lại sau → đẩy |
| B10 | thử tay của chủ quán; điện thoại thật là **CHƯA KIỂM** |

**Ca thêm sau soát bản 4:**
- G8l `GET /thong-bao` khi công tắc quán tắt → 404.
- G8m `cham` khi công tắc tắt / tin cũ 31 ngày → 404.
- G8n % mở chỉ tính `tu = 'day'`; lượt `hop` hiện riêng.
- Tn (hàm thuần) `nenTang(may)` với đủ các host: `web.push.apple.com`, `fcm.googleapis.com`, `updates.push.services.mozilla.com`, `*.notify.windows.com`.
  Lý do: Web Push giả chạy ở `http://127.0.0.1`, nên ca chạy thật không phủ được nhánh đoán theo host.
- G3j `het_han` mặc định: `ct:` lấy ngày kết thúc chương trình, `gio_vang` lấy giờ kết thúc Giờ vàng, nơi khác `null`; tự đặt ngày trong quá khứ → 400.
- G3k món ngừng bán sau khi hẹn → lúc tới giờ tin `lo_gio`, không máy nào nhận.
- G6k `GET` Sắp gửi / Đã gửi trả đúng tin, đúng thứ tự, đúng trạng thái.
- G9c quản lý có quyền bảng mà bấm gửi thử → 403.
- G9d `store_phone` dạng "0912 345 678" → khớp khách `0912345678`; số bàn → 409.
- G11b lưu lại khối Cài đặt mà KHÔNG đổi `tb_bat` → vẫn đẩy.
- G11c tắt → (máy chủ ngủ) → bật, rồi khởi động → lọc theo `bat_lai_luc`.
- T11 không file nào trong `server/thong_bao/` ghi `pos_settings` (dò `INSERT` / `UPDATE pos_settings`).
- T12 `ThongBaoKhach/` không viết cứng 40 / 120 / '10:00'.
- G7d (thay ca cũ) bài thử chép cây `server/` sang thư mục tạm (khuôn `--may-chu` của `dot_bien`), THÊM một file `luat/thu.js` + một dòng đăng ký.
  Kiểm luật đó có trong `GET /goi-y`, và luật `tu_dong` giả có `moiBaoLau` qua được bộ kiểm chung. Thử đúng "thêm một file + một dòng", không chỉ sửa mảng
  trong bộ nhớ.

**Đột biến** (`dot_bien.py`, mỗi đột biến một dòng, có đối chứng):
- Đếm chữ, đồng ý, công tắc: VS-DEM-CHU · BV-UU-DAI · VS-UU-DAI-MAC-DINH · VS-DON-SAN-SANG · BV-BAT-LAI
- Trần, giờ yên lặng: BV-TRAN-NGAY · VS-TRAN-LE · VS-GIO-YEN-BIEN · BV-DUNG-GIO-YEN
- Giành, nhịp, lỡ giờ, huỷ: BV-GIANH-TIN · BV-CHANGES · BV-GIANH-NGUOI · BV-GIAO-DICH · BV-NHIP-LUC · BV-LO-GIO · BV-HUY
- Lọc khách, quyền: BV-XOA-TK · BV-JOIN-KHACH · BV-QUYEN
- Hàng đợi: VS-UU-TIEN · BV-LAN-RIENG
- Nơi mở, thân tin: BV-MO · VS-APS-BADGE · VS-TRUONG-TRONG-APS · VS-CHEN-TEN
- Hộp tin, đếm mở: BV-HOP-KHACH · BV-SDT-HOP · BV-CHAM-DA-GUI (đếm cả tin chưa gửi) · VS-MO-CO-KHACH (ghi khách vào `tb_km_mo`) · BV-XOA-30
- Nhóm khách: VS-NHOM-HAI-CAU (câu đếm và câu lập danh sách lệch nhau)
- Cảnh báo, gợi ý: BV-CANH-BAO · BV-GOI-Y-DA-GUI
- Sau soát bản 4: BV-CHAM-CONG-TAC · VS-PHAN-TRAM-HOP (tính % gồm cả `hop`) · BV-MO-LUC-GUI (bỏ kiểm lại `mo` lúc gửi) · BV-THU-CHI-CHU (quản lý gửi thử được)
  · VS-SDT-THO (so `store_phone` chưa chuẩn hoá) · VS-BAT-LAI-UPDATED-AT (lọc theo `updated_at`)

**Bài cũ phải sửa danh sách trắng (LUAT §6.7):**
- `thu_QUYENRA1.js` (KHOA_CHOT);
- `thu_GIAODIEN2.js` (BANG nút Quản lý);
- `thu_THONGBAO1.js`, nếu ca nào khoá bộ cột của `tb_thiet_bi`. Soát đã đọc: bài chỉ gọi `donXong` (`:130`), T31 chỉ dò tên biến `APNS_` / `VAPID_` (`:594`).
  Dời kênh không làm vỡ bài này.
- `thu_HOPDONG_KH.js`: bài gọi TỪNG cửa của hợp đồng, đòi 200 và đủ trường (`:427` điền `:id`). Phần dựng dữ liệu phải gieo một tin đã gửi cho khách mẫu,
  để `GET /thong-bao` và `POST /thong-bao/:id/cham` trả 200.

Bản sửa đỏ trên gốc nên là bài sửa thường. Máy chạy bản GỐC của từng bài trên code mới (§6.9) trước khi ghi.

---

## 5. Đường song song phải canh (K4)
1. Tin đơn đi qua `kenh` vừa dời: G1, G1b, bài cũ.
2. Ghi `tb_thiet_bi`: chỉ `ghiMay`. Cột `uu_dai`, `nen_tang` ghi cùng câu `ON CONFLICT`.
3. Mọi đường "đẩy tin ưu đãi" — gửi ngay / hẹn, gửi bù, giành lại khi nhịp cũ, gửi thử, (đợt 2) luật tự động — đều:
   - qua `kenh` và đọc máy `uu_dai = 1` lúc gửi;
   - (trừ gửi thử) qua cùng câu lập danh sách: trần, lọc khách, Q9.
4. Đổi trạng thái tin / dòng: huỷ · giành · lỡ giờ · xong · giành lại — đều có điều kiện trạng thái cũ trong câu ghi và kiểm `changes`.
5. Câu đếm số khách (Gửi cho, Gợi ý) và câu lập danh sách: cùng hàm của `nhomKhach.js` (đột biến VS-NHOM-HAI-CAU).
6. Cửa mới: quầy `authenticate` + `checkPermission`; App `GET /thong-bao` sau `xacThucKhach`; `cham` trước `xacThucKhach`, có giới hạn lượt / IP.
7. Không ghi gì vào `pos_settings` (`settings.js:144` mở cho `manage_settings`) — khoá bằng T11.

## 6. Luồng hợp lệ phải KHÔNG bị chặn (K5)
- App cũ gửi `{ don_san_sang }`, hoặc không gửi `cho_phep` / `nen_tang` → 200, vẫn nhận tin đơn.
- Khách tắt ưu đãi: vẫn nhận tin đơn, vẫn thấy tin ưu đãi trong hộp.
- Tin đơn trong giờ yên lặng / khi khách đã đủ trần.
- Chữ có cảnh báo nhạy cảm vẫn gửi được (chỉ cảnh báo).
- Quản lý được bật ô → làm được mọi việc của màn.
- Hai tin cùng ngày → khách nhận cả hai. Tin hẹn đúng 08:00 → gửi.
- Khách chưa đăng nhập chạm tin trên màn khoá → `cham` vẫn đếm.

## 7. Ngoài Phạm vi / Phát hiện
- `xoaTaiKhoan.js`: xoá tài khoản không gỡ máy nhận tin. Việc này tự lọc ở câu chọn người nhận; nên gỡ máy tận gốc ở một việc sau.
- `backup.js`: xem Q10.
- `client/src/pages/CaiDat/ThongBaoKhach.jsx` (ô chỉnh trần / giờ yên lặng ở "Cài đặt chung"): ngoài Phạm vi — xem Q2.
- `cham` và các cửa đọc chung dùng `req.ip` (`kh/index.js:184`). Sau Cloudflare, đó có thể là IP chung của nhiều khách (KHUON_LOI K1, DANG-NHAP-2), nên trần /
  IP có thể chặn oan khi đông. Đây là việc chung của mọi cửa đọc chung, không riêng cửa này.
- Thư trả App KH + App iPhone: chat soạn. Hợp đồng sẽ ghi:
  - hai công tắc, `nen_tang` của máy;
  - `GET /thong-bao`, `POST /thong-bao/:id/cham`;
  - dạng tin, danh sách `mo`, câu "mo lạ → Trang chủ";
  - mã món / chương trình là chữ THƯỜNG có `_` (thư App ghi "chỉ in hoa").

---

## Câu hỏi cho chủ quán (mỗi câu có đề xuất — trả "đồng ý đề xuất" là đủ)

**Q1 · Gửi thử tới máy nào?** Tài khoản nhân viên không có số điện thoại.
→ **Đề xuất:** gửi tới máy của tài khoản App có số = **SĐT quán** (Cài đặt › Thông tin quán, đã có). Bạn đăng nhập App bằng số quán và bật "Ưu đãi" một lần.
Không cần ô cài đặt mới. **Chỉ chủ quán bấm được "Gửi thử"** — vì quản lý sửa được SĐT quán, nên có thể trỏ tin thử vào máy một khách bất kỳ. SĐT quán phải
là số di động.

**Q2 · Chỉnh trần (2) và giờ yên lặng (21–8) ở "Cài đặt chung":** khối đó nằm trong `CaiDat/ThongBaoKhach.jsx`, ngoài Phạm vi.
→ **Đề xuất:** đợt 1 dùng hằng số có tên (2 tin, 21:00–08:00) — đúng mặc định bạn chốt. Ô chỉnh làm ở đợt 2, khi đó thêm file trên vào Phạm vi; chỉ chủ quán
sửa.

**Q3 · Máy chủ thức dậy muộn: tin hẹn còn gửi bù trong bao lâu?**
→ **Đề xuất: 30 phút.** Trễ hơn thì "Lỡ giờ — không gửi", bấm "Gửi lại tin này".

**Q4 · "Mã săn sale":** POS chưa có khái niệm "mã công khai" (mã giảm giá không có cờ hiện trên App), và màn mã giảm giá ngoài Phạm vi.
→ **Đề xuất:** loại này có sẵn trong danh sách nhưng TẮT tới đợt 2. Đợt 2 làm kèm cờ "Hiện trên App" và đếm đơn 24 giờ theo mã.

**Q5 · Tin hẹn tới giờ mà công tắc quán "Gửi thông báo cho khách" đang TẮT?**
→ **Đề xuất:** không gửi, "Lỡ giờ — công tắc đang tắt"; bật lại không tự gửi.

**Q6 · "Tin quán" có tính vào trần 2 tin / ngày?**
→ **Đề xuất: có** — tin nào cũng làm điện thoại khách kêu. Tin đơn không tính.

**Q7 · Hộp tin khi khách chưa đăng nhập App?**
→ **Đề xuất:** không có; App ẩn chuông. Chưa đăng nhập thì không biết khách thuộc nhóm nào.

**Q8 · Công tắc "Đơn đã sẵn sàng" trong khối Tự động:** hôm nay nó CHÍNH LÀ công tắc "Gửi thông báo cho khách" ở Cài đặt › App khách hàng. Công tắc đó còn
đóng / mở cửa đăng ký máy của App. Tách riêng thì phải đổi đường tin đơn, mà phiếu cấm đổi.
→ **Đề xuất:** đợt 1 dòng này hiện đúng trạng thái công tắc có sẵn, bấm thì mở Cài đặt › App khách hàng. Tách thành công tắc riêng để đợt 2 nếu bạn cần.

**Q9 · Khách tắt "Ưu đãi" đúng lúc công tắc quán đang tắt:** App không báo về được, nên khi bạn bật lại thì máy đó vẫn bị coi là đồng ý.
→ **Đề xuất:** máy chủ ghi lại lúc công tắc chuyển từ TẮT sang BẬT (kể cả khi phát hiện lúc vừa thức dậy). Sau mốc đó, tin đẩy ưu đãi chỉ tới máy mà App đã
báo lại; App báo lại mỗi lần khách mở. Tin vẫn vào hộp. Bấm Lưu mà không đổi công tắc thì không ảnh hưởng gì. Còn hở: tắt rồi bật trong vòng dưới 1 phút thì
máy chủ không thấy.

**Q10 · Sao lưu:** bảng tin mới không có trong sao lưu Excel (`server/routes/backup.js` ngoài Phạm vi).
→ **Đề xuất:** cho `backup.js` vào Phạm vi (khoảng 4 dòng). Các bảng tin vào sao lưu để xem được, và KHÔNG ghi đè khi khôi phục (như `tb_da_gui`).

**Q11 · Đợt 1 rất lớn (~1.220 dòng code) so với hạn 20:00 ngày 09.12.**
→ **Đề xuất:** làm theo thứ tự này, mỗi bước xanh bài thử rồi mới sang bước sau:
1. máy chủ + hợp đồng — hai công tắc, hộp tin, đếm mở, gửi / hẹn / huỷ, kênh, nhóm, `mo`; phần App KH đang chờ;
2. tấm Gửi 2 bước + Sắp gửi + Đã gửi;
3. báo cáo tin + Gợi ý hôm nay + khối Tự động.

Tới 18:00 ngày 09.12 mà chưa xong (3), mình báo để bạn chọn: gộp phần đã xong và ẩn khối chưa xong, hay lùi cả đợt 1.

**Q12 · Sửa tin đã hẹn:** phiếu B7 ghi "sửa / huỷ", demo bản 4 chỉ có Huỷ.
→ **Đề xuất:** theo demo — chỉ Huỷ. Muốn sửa thì Huỷ rồi "Gửi lại tin này" (tấm Gửi mở với chữ cũ). Bớt một đường ghi, bớt lỗi.

Không cần trả lời (máy làm theo nếu bạn không nói khác):
- "Giờ khách hay mở nhất" đợt 1 = 10:00 cố định.
- Đợt 2 có ≥ 200 lượt mở thì tính: giờ (theo giờ gửi) có tỉ lệ mở / máy tới được cao nhất trong 14 ngày gần nhất.
- Tin "Chúc mừng sinh nhật" (đợt 2) không chèn tên khách — vẫn giữ luật "không chèn dữ liệu riêng khách".
