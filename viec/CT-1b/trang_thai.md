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

## Đang ở bước
Bước 4 — viết bài thử `cong_cu/thu_CT1b.js` (đỏ trên gốc), rồi bước 5 sửa code.

## Ảnh hưởng (LUAT §9.1 — grep tên thật lượt này)
- ĐỔI: `pos_chuong_trinh` (+ cột), `pos_products.khong_vao_ct`, `pos_orders.giam_ct`, `pos_order_items.gia_ct / ct_phan`, `pos_phien_thanh_toan.ct_chup`, bảng mới
  `pos_don_ct`; `orders.js taoDonGoc` (nhánh đơn chương trình — đơn THƯỜNG đi đúng đường cũ); `giuCho.js` (TRUONG_DON + chụp); `chuong-trinh.js` (trường mới, ảnh,
  `/dang-chay`); `kh/index.js` `/chuong-trinh` (+5 trường) + hợp đồng v67; `kho/mon.js` (cột công tắc); 5 chỗ đọc giá dòng `flash || tier || unit`
  (`tienDaTra.js:19`, `diemThat.js:63, :129`, `donApp.js:572, :574`) → MỘT hàm `giaDongDaTra`; `doiSoat.js` (ô `ct` trong CÙNG câu voucher, 17 → 18 cặp ngày);
  `bat_bien.js` (I23 mới); `backup.js`, `xoaTaiKhoan.js`, `nhatKyCaiDat.js` (danh sách).
- PHẢI GIỮ NGUYÊN: tiền / điểm / giá hạng / Giờ vàng / đợt / làm tròn của đơn KHÔNG có `chuong_trinh_id` (ca đối chứng); `/api/kh` 5 trường cũ giữ tên + nghĩa;
  `thong_bao/mo.js:23` đọc `ma` của `dsCongKhai` (không đổi); phiên thanh toán đang chờ lúc nâng cấp (không `ct_chup` = đơn thường); sao lưu cũ không có `pos_don_ct`.

## Câu hỏi lần 2 (đã trả lời 23.12 — 9b2351a)
Chủ quán: "CT9: P1–P5 đồng ý, P6 A" — kế hoạch mục 9 duyệt; công tắc món làm trong CT-1b1 (kế hoạch mục 10).

## Câu hỏi lần 1 (đã trả lời 22.12 — 5b210f6)
Chủ quán duyệt kế hoạch 03820f6: chia CT-1b1 / CT-1b2, Q1 đổi (topping miễn trong giá tối đa), Q2–Q15 đồng ý.

Sổ việc: `python3 dong_tien_do.py` — CT-1b còn mở `[ ]`. Agent phụ chỉ đọc đã soát kế hoạch (4 câu) — kết quả gộp vào `ke_hoach.md` mục 8.

## Phát hiện (ngoài việc / không sửa)
- `CLAUDE.md` §3 và §9 ghi bản mẫu "186 phép"; thực tế `bash ban_mau_pos/chay_thu.sh` hôm nay ra **432 đạt · 0 hỏng** (khớp `ban_mau_pos/DAC_TA.md` §7).
  CLAUDE.md máy không sửa — chat cập nhật ở lần ghi sổ.
- `server/utils/tienDaTra.js:19`, `server/utils/diemThat.js:45,108`, `server/utils/donApp.js:572,574`, `cong_cu/gia_lap/bat_bien.js:191` đều đọc giá dòng
  bằng `flash || tier || unit` (`||`, `NULLIF(…, 0)`): giá dòng **0đ** (món miễn) sẽ rơi về giá gốc. Kế hoạch thêm cột riêng `gia_ct` và MỘT hàm đọc giá
  dòng (mục 3.4) — không ghi 0 vào `tier_unit_price`.
- `server/utils/uuDai.js` `banGia` tính giá theo % bằng số thực `Math.round(g * (1 - pt / 100))`; chương trình dùng phép số nguyên
  `Math.round(g * (100 - pt) / 100)` (KHUON_LOI bổ sung 11.11). Không đổi `banGia` (Cấm: không đổi luật giá đơn thường).
