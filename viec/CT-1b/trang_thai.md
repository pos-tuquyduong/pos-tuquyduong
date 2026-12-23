# CT-1b — trạng thái

Mở phiên (21.12.2026): nhánh `viec/CT-1b`, HEAD = FETCH_HEAD = `9a7ff3a` (bằng nhau — không kéo).
```
9a7ff3a PHIEU: CT-1b — đơn chương trình đặc biệt ở quầy (chủ quán chốt 20–21.12: e=A, a b c d f đồng ý)
e4e5545 Merge pull request #255 from pos-tuquyduong/viec/DOISOAT-XULY-1
d59a0ce GOP-DOISOAT-XULY-1: trạng thái sau ghép main + HEAD ĐÃ KIỂM
```

Mở phiên lần 2 (22.12.2026, `tiep`): nhánh `viec/CT-1b`, HEAD = FETCH_HEAD = `651bfaf` (bằng nhau — không kéo; hook mở phiên đã kéo 03820f6 → 651bfaf).
```
651bfaf PHIEU: CT-1b — chủ quán chốt khuôn chương trình tuỳ chỉnh 22.12 (12 câu); CT-1b làm khuôn chung + kiểu người, combo sang COMBO-1
5b210f6 PHIEU: CT-1b — chủ quán duyệt kế hoạch (Q1 topping miễn trong giá tối đa), tạm dừng chờ khuôn chương trình mở rộng
03820f6 CT-1b: ke hoach (cho duyet) — chia CT-1b1 / CT-1b2, 15 cho chua chot co de xuat, bang tinh huong loi
```

Mở phiên lần 3 (23.12.2026, `tiep`): nhánh `viec/CT-1b`, HEAD = FETCH_HEAD = `9b2351a` (bằng nhau — hook mở phiên đã kéo 40d1a9e → 9b2351a).
```
9b2351a PHIEU: CT-1b — chủ quán duyệt phần thêm (CT9: P1–P5 đồng ý, P6 A — công tắc món làm trong CT-1b1); PHIEN_BAN theo main (66 → kế tiếp)
eadad85 PHIEU: CT-1b — chủ quán chốt món 'Không cho vào các chương trình khuyến mãi khác' (NCT A, MT 2A); làm ở đâu chờ CT9 P6
40d1a9e CT-1b: ke hoach bo sung muc 9 — khuon chung (kieu, anh, khong thoi han, kenh, 3 cong tac) cho duyet; Q1 doi theo ban duyet
```

Mở phiên lần 4 (23.12.2026, `tiep`): nhánh `viec/CT-1b`, HEAD = FETCH_HEAD = `ce7bfdc` (bằng nhau — hook mở phiên đã kéo ed410d7 → ce7bfdc).
```
ce7bfdc GOP-MAIN: CT-1b ghép main bc43ad4f (LOI-NHO-1 v66, KHOP-TIEN-1) theo yêu cầu máy
bc43ad4 Merge pull request #259 from pos-tuquyduong/viec/KHOP-TIEN-1
ed410d7 CT-1b: ke hoach muc 10 (cong tac mon khong vao chuong trinh, P6 A); cau hoi: may khong ghep duoc origin/main (nguoi gac chan)
```
Sau ghép: bước nâng cấp cuối `101_he_so_le.js` → **102** còn trống; `HOP_DONG_API_KH.md` `PHIEN_BAN: 66` → việc này dùng **67**; 5 bài khoá `PHIEN_BAN: 66`
(thu_GIOVANG1, thu_TANGTAY1, thu_DIEMHESO2, thu_DIEMHESO3, thu_LOINHO1). Người gác chặn `git ls-remote` (`[GIT-LENH]`) → không đọc được nhánh `viec/*` khác (LUAT §9.3) —
ghi ở CHƯA KIỂM.

Mở phiên lần 5 (23.12.2026, `tiep`, phiên tiếp sau tóm tắt + máy khởi động lại): hook mở phiên báo "có file đã theo dõi đang sửa dở — KHÔNG kéo"
(cây sửa dở của bước 5) — không kéo: cây sửa dở; HEAD lúc đó `da9fd08`.

## Đang ở bước
Bước 6: thu_CT1b 75/75 · thu_CT1a 75/75 (bài sửa) · đột biến 43/43 BẮT · bản mẫu `bash ban_mau_pos/chay_thu.sh` 432 đạt · 0 hỏng (không đụng màn bản mẫu —
chạy để hồi quy). Máy khởi động lại giữa phiên (lần 5) cắt ngang lượt chạy `npm test -- --day-du` đầu → chạy lại.
`npm test -- --day-du` lượt 1: PASS 244 · FAIL 8 — 3 đỏ do kho NÔNG (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2 so với commit cũ không có trong bản tải: `git fetch -q
--unshallow origin viec/CT-1b` → cả ba xanh 100 / 40 / 90, không đổi mã); 5 đỏ thật: D14 thu_KHSDT1 (donThu chưa biết pos_don_ct — đường song song SÓT, đã vá + L5 +
BV-CT-DON-THU), N6 thu_NHANRO1 (mình tự đổi tiêu đề thẻ Chương trình khi viết lại form — trả lại chữ đã chốt, K8), thu_KHO1 D1 / thu_KHOTHE1 T16d / thu_DOISOAT1 A1 + H2
(danh sách trắng cột / ô / bất biến + nền câu SQL — LUAT §6.7, đỏ trên gốc, ghi `SỐ CA`). Lượt 2: **PASS 252 · FAIL 0 · CẢNH BÁO 2** (hai cảnh báo ở file không đụng:
packages.js GET có lệnh ghi; chú thích số dòng cứng ở kho/tinh.js, thu_P20, thu_P26c, thu_THONGBAOKM2 — có từ trước). Giả lập `thu_gia_lap.js` 210 đạt · 0 hỏng.
Bước 7 xong (commit từng file). Tiếp: bước 8 soát.

## Chỗ vá → đột biến (`viec/CT-1b/dot_bien.py`, cổng A17 / A18)
| Chỗ vá | Đột biến (VS = vá sai · BV = bỏ vá) | Ca phải bắt |
|---|---|---|
| `uuDai.js tinhChuongTrinh` — % số nguyên, làm tròn | VS-CT-LAM-TRON-XUONG | A6 |
| món miễn: khách trả phần vượt tối đa (cỡ Lớn) | VS-CT-MIEN-BO-TOI-DA | B10 |
| topping người được miễn trong giá tối đa (Q1) | VS-CT-TOPPING-NGOAI-TOI-DA | B4 |
| topping người đi cùng giảm % (Q1) | VS-CT-TOPPING-GIAM-PT | B9 |
| món đầu phải hợp lệ | VS-CT-DUNG-DAU-SAI | B1 · B8 · K2 · K6 |
| món "không vào chương trình" (P6 A) | BV-CT-BO-KIEM-KHONG-VAO-CT · VS-CT-KHONG-VAO-CT-GIAM | K2–K6 · K3/K4 |
| danh sách món / nhóm được miễn | VS-CT-DS-BO-QUA | B8 |
| `chuongTrinh.js kiemDonCt` — chỉ tại quầy | BV-CT-NGUOI-CHO-APP | C5 |
| đã xem giấy tờ (đúng `true`) | BV-CT-BO-GIAY-TO · VS-CT-GIAY-TO-TRUTHY | A3 · A3b |
| không gộp gói / thẻ / gift / giao | BV-CT-BO-KHONG-GOP | C4 |
| một ưu đãi (voucher tắt) | BV-CT-BO-MOT-UU-DAI | C1 |
| lượt trước khi tính | BV-CT-BO-LUOT-TRUOC | E1 · E3 · F2 |
| không tin số màn hình gửi | VS-CT-DOC-GIA-MAN | A2b |
| tách dòng số lượng > 1 | BV-CT-TACH-DONG | B5 |
| `orders.js` sổ lượt có điều kiện trong giao dịch | BV-CT-LUOT-KHONG-DIEU-KIEN · VS-CT-LUOT-DEM-HUY | E6 · E3 |
| xoá đơn xoá dòng sổ | BV-CT-XOA-DON-SOT-SO-LUOT | E5 |
| không Giờ vàng | BV-CT-GIO-VANG | C3 |
| hạng chỉ khi công tắc + % riêng | BV-CT-HANG-KHONG-CONG-TAC · VS-CT-HANG-PT-THUONG | C2b · C6 |
| chặn mã / voucher % | BV-CT-BO-CHAN-PT | C8 |
| tắt tích điểm → 0 điểm | BV-CT-DIEM-KHONG-TAT | D1 · D2 |
| tổng trừ giảm chương trình | VS-CT-TONG-BO-GIAM | A1 |
| mã 0đ không tiêu lượt (tiền món thường theo giá chương trình) | VS-CT-MA-0D-VAN-TIEU | C9 |
| `giuCho.js` bản chụp + giữ lượt phiên chờ | BV-CT-PHIEN-BO-CHUP · BV-CT-PHIEN-KHONG-GIU-LUOT | F3 · F2 |
| `chuong-trinh.js` ảnh bắt buộc khi bật | BV-CT-BO-KIEM-ANH · VS-CT-XOA-ANH-KHI-BAT | I1 · I3 |
| không thời hạn / trần % hạng | VS-CT-KHONG-HAN-BO-KIEM · VS-CT-HANG-PT-TRAN | I6 · I7 |
| `bat_bien.js` I23 | BV-CT-I23-BO-PHEP · VS-CT-I23-BO-DIEM | H3 · D5 |
| `doiSoat.js` chỉ đơn completed | VS-CT-DOI-SOAT-TINH-DON-HUY | H1 |
| `tienDaTra.js giaDongDaTra` | BV-CT-DA-TRA-GIA-GOC | G1 |
| `kho/mon.js` công tắc món | BV-KHO-BO-GHI-KHONG-VAO-CT · VS-KHO-KHONG-VAO-CT-NHAN-LA | K1 |
| sao lưu / ẩn danh / nhãn / hợp đồng | BV-CT-BACKUP-KHOI-PHUC · BV-CT-AN-DANH · BV-CT-NHAN-COT · BV-CT-HOP-DONG | L1 · L2 · L3 · J2 |
| `donThu.js` dọn đơn thử: sổ lượt đi theo đơn (bộ kiểm D14 của thu_KHSDT1 bắt — đường song song sót ở bước 5) | BV-CT-DON-THU | L5 |

Kết quả `python3 viec/CT-1b/dot_bien.py` (HEAD ba298e1 + code bước 5): ĐỐI CHỨNG thu_CT1b.js XANH · 74 đạt · 0 hỏng → **TỔNG 42 đột biến · BẮT 42 · SỐNG 0 ·
HỎNG 0 · LẠC 0**. Sau khi thêm L5 + BV-CT-DON-THU (HEAD 10029cf2): ĐỐI CHỨNG XANH · 75 đạt → **TỔNG 43 · BẮT 43 · SỐNG 0 · HỎNG 0 · LẠC 0**. Lượt đầu (bài 69 ca) còn 7 SỐNG + 1 HỎNG → siết bài: A2b (ghi đơn thật, không qua danh sách trắng báo giá), A3b (chữ "true" / số 1), B10 (cỡ Lớn
vượt tối đa), C2b (công tắc hạng tắt mà còn lưu %), E6 (đua lượt cuối TẤT ĐỊNH: bài giữ khoá ghi — E4 không ép được vì kho thử chạy tuần tự), L1 bỏ chú thích;
gỡ vế thừa `ct && !(uuDai.giam_ma > 0)` ở orders.js (luật có sẵn "tiền món thường = 0 thì mã không áp" đã chặn, vì tiền món thường tính theo giá chương trình) —
đột biến C9 chuyển sang đúng chỗ đó. E6 là ca thời gian (giữ khoá 300 ms): chạy riêng BV-CT-LUOT-KHONG-DIEU-KIEN 3 lần → BẮT 3/3, đối chứng XANH 3/3 (K3).

## Thử tay trên điện thoại (nghiệm thu 10 — CT-1b1 chỉ có phần Cài đặt; nút ở màn Bán hàng là CT-1b2)
1. Cài đặt › Chương trình › Sửa "Học sinh giỏi": thấy ô "Giảm % các món còn lại" (một ô), "Gọi là", "Giấy tờ phải xem", "Không thời hạn", ba công tắc
   (cộng hạng / tích điểm / voucher). Bấm Bật khi chưa có ảnh → báo "Chương trình đang bật phải có ảnh"; bấm ô ảnh bên trái, chọn ảnh, rồi Bật → được.
2. Kho › Món › mở một món: ngay dưới "Đang bán" có công tắc "Không cho vào các chương trình khuyến mãi khác" — bật, Lưu, mở lại vẫn bật.
3. Cài đặt › Nhật ký Cài đặt: lần sửa chương trình ở bước 1 hiện tên cột tiếng Việt ("% giảm các món còn lại", "người được miễn"…).

## Ảnh hưởng (LUAT §9.1 — grep tên thật lượt này)
- ĐỔI: `pos_chuong_trinh` (+ cột), `pos_products.khong_vao_ct`, `pos_orders.giam_ct`, `pos_order_items.gia_ct / ct_phan`, `pos_phien_thanh_toan.ct_chup`, bảng mới
  `pos_don_ct`; `orders.js taoDonGoc` (nhánh đơn chương trình — đơn THƯỜNG đi đúng đường cũ); `giuCho.js` (TRUONG_DON + chụp); `chuong-trinh.js` (trường mới, ảnh,
  `/dang-chay`); `kh/index.js` `/chuong-trinh` (+5 trường) + hợp đồng v67; `kho/mon.js` (cột công tắc); 5 chỗ đọc giá dòng `flash || tier || unit`
  (`tienDaTra.js:19`, `diemThat.js:63, :129`, `donApp.js:572, :574`) → MỘT hàm `giaDongDaTra`; `doiSoat.js` (ô `ct` trong CÙNG câu voucher, 17 → 18 cặp ngày);
  `bat_bien.js` (I23 mới); `backup.js`, `xoaTaiKhoan.js`, `nhatKyCaiDat.js` (danh sách).
- ĐỔI thêm (bước 5): `manKhach.js` (màn khách dùng bản chụp chương trình của phiên + một dòng giảm "<tên chương trình>"); `hoaDon.js tinhGiam` (tách
  `giamCt` khỏi "giảm mã" — giảm mã của đơn thường không đổi vì `giam_ct` NULL → 0); `anhThe.js` (loại ảnh `ct` + móc `truocXoa`); `kho/mon.js` + `kho/duLieu.js`
  (cột `khong_vao_ct` vào lưu / đọc / chụp nhật ký món); `thu_gia_lap.js` (22 bất biến); client: `CaiDat/ChuongTrinh.jsx` (form mới), `Kho/SanPham.jsx` +
  `Kho/chung.js` (công tắc), `BanHang/AnhMon.jsx` (nhãn + biểu tượng loại `ct`), `utils/api.js` (đường ảnh `ct`), `DoiSoat.jsx` + `doiSoatDot.js` (thẻ chương trình).
- Đã khẳng định KHÔNG đổi: `kiemChuongTrinh` vẫn trả `CHUONG_TRINH_SAI` cho mọi giá trị sai (thu_CT1a); `/api/kh/chuong-trinh` giữ 5 trường cũ cùng tên;
  đơn không `chuong_trinh_id` không chạm nhánh mới (A7, K5, C3 đối chứng); `pos_mon_co` / giá cỡ không đổi (B10 thêm rồi xoá dòng cỡ trong kho thử).
- PHẢI GIỮ NGUYÊN: tiền / điểm / giá hạng / Giờ vàng / đợt / làm tròn của đơn KHÔNG có `chuong_trinh_id` (ca đối chứng); `/api/kh` 5 trường cũ giữ tên + nghĩa;
  `thong_bao/mo.js:23` đọc `ma` của `dsCongKhai` (không đổi); phiên thanh toán đang chờ lúc nâng cấp (không `ct_chup` = đơn thường); sao lưu cũ không có `pos_don_ct`.

## Câu hỏi lần 2 (đã trả lời 23.12 — 9b2351a)
Chủ quán: "CT9: P1–P5 đồng ý, P6 A" — kế hoạch mục 9 duyệt; công tắc món làm trong CT-1b1 (kế hoạch mục 10).

## Câu hỏi lần 1 (đã trả lời 22.12 — 5b210f6)
Chủ quán duyệt kế hoạch 03820f6: chia CT-1b1 / CT-1b2, Q1 đổi (topping miễn trong giá tối đa), Q2–Q15 đồng ý.

Sổ việc: `python3 dong_tien_do.py` — CT-1b còn mở `[ ]`. Agent phụ chỉ đọc đã soát kế hoạch (4 câu) — kết quả gộp vào `ke_hoach.md` mục 8.

## Phát hiện (ngoài việc / không sửa)
- Tiêu đề thẻ Cài đặt › Chương trình vẫn là "Chương trình đặc biệt — hiển thị trên App" (chữ khoá bởi thu_NHANRO1 N6), trong khi từ CT-1b chương trình có kênh quầy / app / cả hai. Đổi chữ cần chủ quán chốt + sửa N6 — để CT-1b2 hoặc việc sau.
- `CLAUDE.md` §3 và §9 ghi bản mẫu "186 phép"; thực tế `bash ban_mau_pos/chay_thu.sh` hôm nay ra **432 đạt · 0 hỏng** (khớp `ban_mau_pos/DAC_TA.md` §7).
  CLAUDE.md máy không sửa — chat cập nhật ở lần ghi sổ.
- `server/utils/tienDaTra.js:19`, `server/utils/diemThat.js:45,108`, `server/utils/donApp.js:572,574`, `cong_cu/gia_lap/bat_bien.js:191` đều đọc giá dòng
  bằng `flash || tier || unit` (`||`, `NULLIF(…, 0)`): giá dòng **0đ** (món miễn) sẽ rơi về giá gốc. Kế hoạch thêm cột riêng `gia_ct` và MỘT hàm đọc giá
  dòng (mục 3.4) — không ghi 0 vào `tier_unit_price`.
- `server/utils/uuDai.js` `banGia` tính giá theo % bằng số thực `Math.round(g * (1 - pt / 100))`; chương trình dùng phép số nguyên
  `Math.round(g * (100 - pt) / 100)` (KHUON_LOI bổ sung 11.11). Không đổi `banGia` (Cấm: không đổi luật giá đơn thường).
- Kế hoạch đặt mã `CT_SAI` cho lỗi cài đặt chương trình; code dùng lại mã CÓ SẴN `CHUONG_TRINH_SAI` (cùng tình huống → cùng mã, LUAT §2). Bài thử I6 / I7 theo mã có sẵn.
- Topping của món miễn khi vượt tối đa: phần còn phải trả chia đều theo số phần, làm tròn XUỐNG (`floor`) — lệch < số phần đồng, nghiêng về khách.
- `cong_cu/gia_lap/bat_bien.js:191` (I-cũ) vẫn đọc giá dòng `NULLIF(…, 0)`; đơn chương trình đã có I23 riêng — không sửa phép cũ.
- Báo cáo `/discounts` (màn Báo cáo) chưa tách tiền chương trình thành dòng riêng — tiền chương trình nằm trong `discount_amount` tổng của đơn. Để CT-1b2 / việc sau.
- Màn khách (`manKhach.js`) hiện thêm một dòng giảm "<tên chương trình>" để tổng khách thấy khớp; chữ dòng này chưa có trong Cài đặt › Chữ gửi khách (dùng tên chương trình).
- Kế hoạch §3.5 ghi `/api/kh/chuong-trinh` không đổi; chủ quán sau đó duyệt CT9 (ảnh, không thời hạn, kênh) và PHIEN_BAN kế tiếp → làm v67 (+5 trường), giữ 5 trường cũ.
- Mục 4 "0 điểm mọi đường": lúc bán, báo giá (`diem_du_kien`), nhận mã bill (`/nhan-diem`, `/kh/nhap-ma-bill`, hoá đơn) đều đi qua `tienTinhDiem` đọc
  `tien_hang_diem` đã lưu = 0 → `DON_KHONG_DU_DIEM`. Riêng thưởng GIỚI THIỆU BẠN (`gioiThieu.js laDonDau`, thưởng voucher — không phải điểm) vẫn tính đơn
  chương trình có tiền > 0 là "đơn đầu". Không sửa (ngoài luật phiếu) — chủ quán xem có muốn loại đơn chương trình khỏi thưởng giới thiệu không.
