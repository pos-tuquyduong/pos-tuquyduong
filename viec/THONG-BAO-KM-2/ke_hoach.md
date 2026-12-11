# THONG-BAO-KM-2 — kế hoạch làm (bước 3–4 + B11 của kế hoạch ĐÃ DUYỆT `viec/THONG-BAO-KM-1/ke_hoach.md` bản 5)

> Phiếu: làm thẳng, không chờ duyệt lại. File này chỉ ghi CÁCH làm trên code hiện tại (đọc 11.12), phương án chọn và ca thử ánh xạ nghiệm thu.

## Nói ngắn cho chủ quán
- **Bước 3:** màn Thông báo có thêm (1) nút **Báo cáo** ở mỗi tin đã gửi (gửi tới bao nhiêu máy, tới được, máy đã gỡ, lượt mở, % mở, tách iPhone / Android /
  trình duyệt); (2) khối **Gợi ý hôm nay** (món mới chưa báo · khách lâu chưa ghé) bấm "Soạn" là tấm soạn điền sẵn; (3) khối **Tự động** thêm dòng
  "Tự báo khi Giờ vàng bắt đầu" (mặc định BẬT, sửa được chữ); (4) hai nhóm khách mới: **Khách mới 30 ngày**, **Sinh nhật trong tháng**.
- **Bước 4:** màn Mã giảm giá có ô **"Hiện trên App (mã săn sale)"**; App đọc danh sách mã ở cửa mới; loại tin "Mã săn sale" bật, chọn một mã đang hiện.
- **B11:** khách xoá tài khoản → hộp tin của khách xoá luôn trong cùng lần xoá.

## Code đã đọc (11.12, HEAD 0a7061d)
| Chỗ | Điều đọc được |
|---|---|
| `server/thong_bao/gui.js` chayNhip / batDau / guiTin | MỘT đường gửi; batDau dời tin khi giờ yên lặng; TRANG_THAI_NHAN nhận tham số trần |
| `server/thong_bao/nhomKhach.js` NHOM, dieuKienNhom | nhóm không tham số chỉ cho `tat_ca` (`(so === undefined) !== (ma === 'tat_ca')`) |
| `server/thong_bao/mo.js` kiemMo | `ma:<MÃ>` để bước 4 |
| `server/thong_bao/duLieu.js` dsTin | `so_may`, `so_ok`, `so_mo` đếm từ tb_km_gui / tb_km_mo |
| `server/routes/kh/index.js` docGioVang (dùng getNow trần) | vị từ "Giờ vàng chạy được" của App; `khungHangNgay` cho giờ mở / đóng thật |
| `server/utils/xoaTaiKhoan.js` xoaTaiKhoan | vòng xoá `tb_thiet_bi` + bản chép SAU câu chặn, trong giao dịch |
| `server/routes/discount-codes.js` POST / PUT | không có cột hiện App; mã voucher (pos_voucher_grants), mã bill (pos_signup_codes) chung bảng |
| `server/routes/orders.js` ô mã (dòng ~716–776) | mã có grant → đi đường voucher; mã thường kiểm is_active, ngày (getToday), lượt — KHÔNG đổi |
| `server/utils/voucherCode.js` moTaVoucher | luôn nối " · HSD …"; mã không hạn → "NaN ngày" nếu truyền thẳng |

## Phương án
| Phần | A (chọn) | B (bỏ) |
|---|---|---|
| Báo cáo | `GET /tin/:id/bao-cao` tính từ tb_km_gui / tb_km_mo / tb_km_nhan; % = mở từ màn khoá / máy tới được, trần 100 (hàm thuần `tinh.phanTramMo`) — ~40 dòng | thêm cột vào `dsTin` — nặng danh sách 100 tin, tách nền tảng thì phình |
| Gợi ý + Tự động | `server/thong_bao/luat/` (index + 3 tệp: monMoi, lauChuaGhe, gioVang), cùng khuôn `{ ma, ten, loai }` (luật cấu trúc 2) — ~110 dòng | viết thẳng trong gui.js / duong.js — trái luật 2 đã duyệt |
| Giờ vàng chống tạo đôi | cột `tb_km_tin.tu_dong` + chỉ mục UNIQUE, `INSERT OR IGNORE` (khoá `gio_vang:<giờ mở>`) | đọc rồi ghi — hai nhịp đua tạo hai tin |
| Giờ vàng trong giờ yên lặng | tin có `tu_dong` → batDau KHÔNG dời, lập danh sách với trần 0 (mọi dòng `hop`); guiTin xét "hết dòng chờ" TRƯỚC giờ yên lặng → xong ngay (soát kế hoạch: bỏ cột `chi_hop` — `tu_dong` đủ) | nhánh gửi riêng — đường gửi thứ hai |
| Bật / chữ luật | bảng `tb_km_luat (ma, bat, tieu_de, noi_dung, sua_boi, sua_luc)` (bản 4 mục 3 "không ở pos_settings") | khoá pos_settings — settings.js mở cho manage_settings |
| Mã săn sale | cột `pos_discount_codes.hien_app`; MỘT vị từ SQL trong `thong_bao/maSanSale.js` cho cửa App + `mo = ma:<MÃ>` + danh sách màn soạn + chặn bật ở mã riêng | đọc lại orders.js mỗi lần — không cần, mã vẫn qua `ma_giam` |
| B11 | thêm `tb_km_nhan` vào ĐÚNG vòng xoá `tb_thiet_bi` (1 dòng) | đường xoá thứ hai |

Bước nâng cấp **085_thong_bao_km_2.js** (số TẠM — chat đánh lại): `hien_app` (themCot), `tb_km_tin.tu_dong` (themCot), chỉ mục UNIQUE `tu_dong`,
`tb_km_luat` (gieo `gio_vang` bật, chữ = mẫu loại `gio_vang`), loại `ma_san_sale` bật + `mo_mac_dinh = 'ma:'` (chép `_sao_luu_085_tb_km_loai` trước khi UPDATE).
Hợp đồng **v50 TẠM**: cửa `GET /ma-san-sale`, `mo = ma:<MÃ>`. Sao lưu: `tb_km_luat` vào trang xuất + `BANG_TIN_KM` (bỏ qua khi khôi phục).

## Ca thử (`cong_cu/thu_THONGBAOKM2.js`) ↔ nghiệm thu
| Nghiệm thu | Ca |
|---|---|
| Bước 3 báo cáo từng tin | R1 số máy / ok / gỡ / mở màn khoá / mở hộp / % / tách nền tảng / khách đẩy-hộp (số tính tay) · R2 tin thử, tin không có → 404; nhân viên → 403 · R3 `phanTramMo` (0 máy → null; 1/3 → 33; 2/3 → 67; 5/3 → 100) |
| Bước 3 gợi ý hôm nay | G1 món mới chưa báo → có; đã gửi tin `mon:<mã>` → hết; tin huỷ không tính · G2 khách lâu chưa ghé → đúng số khách; 0 → không · G3 mọi luật đăng ký qua cùng bộ kiểm; tin gợi ý qua cùng phép kiểm tin (`kiemTin`) |
| Bước 3 nhóm moi_30 / sinh nhật | N1 khách tạo 10 ngày → trong; 31 ngày → ngoài; biên đúng 30 ngày · N2 sinh nhật tháng này / tháng khác / chưa có · N3 `moi_30:5` → 400 |
| B10 Giờ vàng tự gửi | V1 bắt đầu → MỘT tin, đúng chữ / mo / hạn, máy nhận · V2 nhịp sau + hai nhịp đua → vẫn một · V3 trước giờ / đúng giờ đóng → không · V4 luật tắt → không · V5 công tắc quán tắt → không · V6 giờ yên lặng → chỉ hộp tin, không đẩy · V7 tính vào trần · V8 sửa chữ (dài / thẻ lạ → 400; nhân viên → 403; nhân viên ĐƯỢC cấp quyền bảng vẫn 403, xem gợi ý 200) · V9 hôm sau → tin mới · V10 `/khoi-tao` có dòng Tự động |
| Bước 4 mã săn sale | M1 cửa App không token → đủ 4 trường, so BẰNG; `con_luot` · M2 KHÔNG có: mã tắt hiện, tắt, hết hạn, chưa tới ngày, hết lượt, mã voucher của khách, mã bill, mã chính chủ · M3 biên ngày (hết hạn hôm nay vẫn có) · M4a bật hiện App cho mã riêng → 400 `MA_RIENG_KHONG_HIEN_APP`; mã thường → 200 · M4b sửa mã voucher không gửi `hien_app` → 200; sửa chỉ `is_active` giữ hiện App · M4c tắt hiện App · M4d mã có dấu cách / chữ có dấu + hiện App → 400 `MA_KY_TU_LA` (không đặt được vào `ma:<MÃ>`), không hiện App → 200 · M4e đổi CHỮ mã đang hiện (trùng voucher / dòng chính chủ) → 400; đổi chữ thường → 200 · M5 `mo = ma:<MÃ>` có / không trong danh sách; hết lượt lúc gửi → lỡ giờ · M6 loại tin bật + `/khoi-tao` có danh sách mã · M7 chung trần lượt / IP với `/menu` → 429 · hợp đồng v50 (`thu_HOPDONG_KH.js`). App dùng mã qua `ma_giam` = đường mã có sẵn (orders.js) — không đường tiền mới, không ca riêng (ghi CHƯA KIỂM) |
| B11 | X1 xoá tài khoản → hộp tin của khách hết, khách khác còn, sổ đồng ý còn · X2 xoá bị chặn (yêu cầu hoàn chờ) → hộp tin còn |
| Màn | U1 màn có Báo cáo / Gợi ý / Tự động gọi đúng cửa · U2 Mã giảm giá gửi `hien_app` · U3 `tachMo('ma:X')` |

## Đường song song (K4)
1. Mọi đường tạo tin (soạn tay, sửa, gợi ý → soạn, Giờ vàng tự động) qua cùng `kiemNoiDung` (chữ) — tự động gọi `kiemChu` + `kiemMo` như soạn tay.
2. Mọi chỗ đọc "mã đang hiện App": cửa App, `kiemMo('ma:')`, danh sách màn soạn → MỘT hàm `maSanSale.dsMa` (vị từ SQL `DANG_HIEN` + lọc `MAU_MA`).
3. Mọi chỗ ghi `hien_app` / đổi chữ mã đang hiện: POST + PUT `/discount-codes` — cùng `loiHienApp` (mã riêng = `LA_MA_RIENG`, cùng biểu thức vị từ cửa App; ký tự = `MAU_MA` của mo.js).
4. Xoá dữ liệu khách theo `khach_id` trong xoaTaiKhoan: tb_thiet_bi + tb_km_nhan cùng vòng; `tb_km_dong_y` GIỮ (B9 đã duyệt).
5. Bảng mới `tb_km_luat` vào sao lưu như các bảng `tb_km_*` khác.

## Luồng hợp lệ KHÔNG bị chặn (K5)
- Mã thường không bật hiện App: quầy và App vẫn dùng như cũ (M7 + bài cũ MA-GIAM).
- PUT mã voucher / mã bill KHÔNG gửi `hien_app` (sửa ngày, tắt…) → vẫn 200 (M4b).
- Tin soạn tay trong giờ yên lặng vẫn dời giờ như cũ (không `tu_dong`) — bài THONGBAOKM1 G5d/G5f.
- Tạo mã có dấu cách / chữ có dấu KHÔNG bật hiện App → 200 (M4d); đổi chữ mã thường đang hiện → 200 (M4e).
- Nhân viên được cấp quyền bảng vẫn xem gợi ý / dùng màn (V8c).
- Giờ vàng tắt / chưa chạy: nhịp vẫn gửi tin hẹn khác (V3).

## Bài thử cũ phải sửa (LUAT §6.7–6.9 — đã chạy bản GỐC bài trên code mới)
- `cong_cu/thu_THONGBAOKM1.js` G3e: bản gốc dùng `ma_san_sale` làm "loại đang tắt" → ĐỎ trên code mới (bước 085 bật loại theo phiếu) → bài SỬA thường (§6.8):
  loại tắt thử bằng `su_kien` tắt tạm + thêm vế "ma_san_sale → được" (đỏ trên gốc 400,400,400). G15 KHÔNG đổi (danh sách 6 bảng vẫn xanh; tb_km_luat đi theo trang).
- `cong_cu/thu_HOPDONG_KH.js`: thêm phép v50 (đỏ trên hợp đồng gốc v49) + một mã mẫu `hien_app = 1` để I2 gọi cửa mới đủ trường.
- Không bài nào thuộc `## Bài thử cũ sửa` (không bài cũ đổi mà vẫn xanh trên gốc).

## Đột biến (`viec/THONG-BAO-KM-2/dot_bien.py`, 50 cái — bảng chỗ vá → đột biến ở trang_thai.md)
Mỗi chỗ vá ít nhất một đột biến; chỗ chặn bảo mật / mã riêng có đột biến cho TỪNG vế (voucher · bill · chính chủ · ký tự · đổi chữ · cờ chính chủ dòng đang sửa).

## Thử tay (chủ quán, điện thoại)
1. Quản lý › Mã giảm giá → sửa một mã chung → tích "Hiện trên App (mã săn sale)" → Lưu: mã có nhãn "App". Mở `pos-tuquyduong.io.vn/api/kh/ma-san-sale` thấy mã đó.
2. Quản lý › Thông báo cho khách → Soạn tin mới → "Mã săn sale" → Chạm vào tin thì mở: "Mã săn sale" → chọn mã → chữ `{ma}` tự điền → Gửi thử (chủ quán).
3. Cùng màn: khối Tự động có dòng "Tự báo khi Giờ vàng bắt đầu" (Bật / Tắt, Sửa chữ); khối Đã gửi bấm "Báo cáo" ở một tin xem số máy / lượt mở / %.
