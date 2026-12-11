# THONG-BAO-KM-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/THONG-BAO-KM-2 · cây sạch · HEAD 0a7061d = FETCH_HEAD 0a7061d (không kéo).
- `git log --oneline -3`:
  - 0a7061d PHIEU: THONG-BAO-KM-2 — bước 3–4 + mã săn sale + B11 (phần còn lại THONG-BAO-KM-1)
  - a9d404c Ghep main (HUY-LIEN-2 da gop) vao viec/THONG-BAO-KM-1 — khong doi noi dung
  - f979f04 Merge pull request #212 from pos-tuquyduong/viec/HUY-LIEN-2
- Mốc cổng: 0a7061d (commit `PHIEU:` đầu tiên).

## Tiến độ
- 11.12 — bước 2 (đọc): phiếu, kế hoạch bản 5 + bản 4 của THONG-BAO-KM-1, trạng thái KM-1 (Phát hiện còn mở), code `server/thong_bao/`.
- 11.12 — bước 3 (kế hoạch `ke_hoach.md`, kế hoạch đã duyệt ở THONG-BAO-KM-1 — không chờ duyệt lại) · bước 4 bài thử trước:
  `cong_cu/thu_THONGBAOKM2.js` (mới, 54 ca) ĐỎ trên gốc 7 đạt · 32 hỏng; `thu_THONGBAOKM1.js` G3e (sửa thường — loại Mã săn sale nay bật được,
  LUAT §6.8) đỏ 175/1 trên gốc; `thu_HOPDONG_KH.js` thêm phép v50 đỏ 209/1 trên gốc → `bang_chung_do.txt`.
- 11.12 — bước 5 sửa code (4 commit: mã săn sale · bước 3 · B11 + sao lưu · hợp đồng v50 · màn quầy + dist). HEAD: KM2 54/0 · KM1 176/0 · HOPDONG 213/0.

## Đột biến (`python3 viec/THONG-BAO-KM-2/dot_bien.py` — đối chứng xanh 54 đạt · 0 hỏng)
Lượt cuối (sau vòng sửa 1, HEAD f149801): đối chứng 58 đạt · 0 hỏng; **57/57 BẮT**. Lần chạy đầu 49/50: SỐNG BV-UI-BAO-CAO — ca U1 dò chữ `bao-cao` khớp cả trong CHÚ THÍCH của `index.jsx` (K3: tên ca nói "gọi báo cáo", máy dò chuỗi)
→ siết U1 dò đúng lời gọi `api.get(\`/thong-bao/tin/${…}/bao-cao\`)` (commit 669974c); chạy lại riêng BV-UI-BAO-CAO → BẮT. 50/50.

| Chỗ vá | Đột biến |
|---|---|
| % mở có trần, làm tròn `tinh.js` phanTramMo | VS-PHAN-TRAM-TRAN · VS-PHAN-TRAM-LAM-TRON |
| báo cáo từng tin `duLieu.js` baoCao (mở từ màn khoá / hộp tin; tin thử → 404) | VS-BC-MO-CHIA-HOP · BV-BC-TIN-THU |
| gợi ý món mới `luat/monMoi.js` | BV-GOI-Y-DA-BAO · VS-GOI-Y-TIN-HUY · BV-GOI-Y-MON-MOI |
| gợi ý mời quay lại `luat/lauChuaGhe.js` | BV-GOI-Y-KHONG-KHACH |
| nhóm moi_30 / sinh_nhat_thang `nhomKhach.js` | VS-MOI-30-BIEN · VS-MOI-30-GIO-CU · VS-SINH-NHAT-NGAY · BV-NHOM-KHONG-SO |
| Giờ vàng tự gửi `luat/gioVang.js` · đồng hồ `routes/kh/index.js` docGioVang | BV-GIO-VANG-DANG-CHAY · VS-GIO-VANG-KHOA-CO-DINH · VS-GIO-VANG-DONG-HO |
| một tin / khoá `luat/index.js` chayTuDong · chỉ mục duy nhất `nang_cap/085` | BV-KHOA-TU-DONG · BV-UNIQUE-TU-DONG · BV-LUAT-TAT |
| nhịp tự động trong `gui.js` (công tắc, giờ yên lặng → hộp tin, thứ tự guiTin) | BV-CONG-TAC-TU-DONG · BV-TU-DONG-YEN-DOI · VS-TU-DONG-YEN-TRAN · VS-GUI-TIN-THU-TU |
| sửa luật `luat/index.js` suaLuat · quyền `duong.js` | VS-LUAT-DAI-41 · BV-LUAT-THE-LA · BV-LUAT-VAI |
| danh sách mã săn sale `thong_bao/maSanSale.js` dsMa | BV-SAN-HIEN-APP · BV-SAN-DANG-BAT · BV-SAN-VOUCHER · BV-SAN-BILL · BV-SAN-CHINH-CHU · VS-SAN-NGAY-BIEN · BV-SAN-CHUA-TOI · BV-SAN-HET-LUOT · VS-SAN-CON-LUOT · VS-SAN-MO-TA-HSD · BV-SAN-LOC-KY-TU |
| cửa `GET /api/kh/ma-san-sale` chung trần `/menu` | BV-SAN-TRAN-LUOT |
| ô "Hiện trên App" `maSanSale.js` loiHienApp · `routes/discount-codes.js` POST / PUT | BV-HIEN-APP-KY-TU · BV-HIEN-APP-POST · BV-HIEN-APP-PUT · BV-HIEN-APP-DOI-CHU · VS-HIEN-APP-CHINH-CHU-SUA · VS-PUT-BO-HIEN-APP · BV-POST-LUU-HIEN-APP |
| chỗ mở `ma:<MÃ>` `mo.js` | BV-MO-MA · VS-MO-MA-HAN |
| B11 xoá hộp tin `utils/xoaTaiKhoan.js` | BV-XOA-HOP-TIN |
| màn quầy `DiscountCodes.jsx` · `ThongBaoKhach/tinh.js` · `ThongBaoKhach/index.jsx` | BV-UI-HIEN-APP · BV-UI-TACH-MA · BV-UI-BAO-CAO |
| (vòng sửa 1) chặn đổi tên voucher trong ví mọi nguồn `routes/discount-codes.js` PUT | BV-VOUCHER-DOI-TEN · VS-VOUCHER-DOI-TEN-KHACH-MOI |
| (vòng sửa 1) chọn mã lần hai `ThongBaoKhach/tinh.js` thayMa · `SoanTin.jsx` chonMa | BV-THAY-MA-CU · VS-THAY-MA-NGUYEN-CHU · BV-SOAN-THAY-MA |
| (vòng sửa 1) sao lưu `routes/backup.js` BACKUP_TABLES · BANG_TIN_KM | BV-SAO-LUU-XUAT · BV-SAO-LUU-LUAT |

Không có đột biến riêng: `HOP_DONG_API_KH.md` (`thu_HOPDONG_KH.js` canh phép v50). `routes/backup.js` (`tb_km_luat`): bản đầu ghi nhầm "E8 / thu_SAOLUU2
canh" — E8 chỉ đọc `database.js`, `thu_SAOLUU2` không nằm trong `npm test` (soát lần 1 bắt) → vòng sửa 1 thêm ca S1–S2 + BV-SAO-LUU-LUAT · BV-SAO-LUU-XUAT.
Bước `nang_cap/085` bỏ qua cột `hien_app` khi kho không có `pos_discount_codes` (990fe42): khoá bằng bài CŨ `thu_KHAPI3` C4b + `thu_KHO2a` E6b — đỏ thật
trước vá ở `npm test` lượt 1 (`bang_chung_do.txt`), xanh sau vá; không có đột biến riêng (bộ đột biến chỉ chạy `thu_THONGBAOKM2.js`).

## Thử tay cho chủ quán (trên điện thoại, LUAT §6.4)
1. Mã giảm giá → sửa một mã thường → tích "Hiện trên App (mã săn sale)" → Lưu: thẻ mã có nhãn "App". Mở `<tên miền>/api/kh/ma-san-sale` thấy mã đó.
2. Thông báo khách → Soạn tin → Mở tới "Mã săn sale" → chọn mã: chữ `{ma}` tự điền → Gửi thử cho mình.
3. Thông báo khách → khối "Tự động": tắt / bật "Tự báo khi Giờ vàng bắt đầu", sửa chữ; dòng tin đã gửi có nút "Báo cáo" (số máy nhận, % mở).

## Phát hiện (ngoài Phạm vi — không sửa)
- `thu_THONGBAOKM1.js` / `thu_THONGBAOKM2.js` KHÔNG nằm trong `npm test` (danh sách bài chạy thật ở `kiem_tra_truoc_khi_giao.js` — ngoài Phạm vi).
  Nên thêm hai bài vào nhóm S để cổng PR tự chạy.
- `server/routes/registrations.js` xoá CỨNG khách (không qua `xoaTaiKhoan.js`) → để lại dòng mồ côi trong `tb_thiet_bi` / `tb_km_nhan` / `tb_km_dong_y`.
  Câu chọn người nhận nối với `pos_customers` nên không gửi nhầm; nên gọi chung hàm dọn khi xoá.
- Mã riêng gõ TAY cho từng khách (không qua voucher / mã bill / chính chủ) không nhận ra được là mã riêng — bật "Hiện trên App" thì mã đó lên danh sách
  công khai. Chặn được mã voucher (`pos_voucher_grants`), mã bill (`pos_signup_codes`), mã `chinh_chu = 1`; mã tay thì chủ quán tự chịu (ô tích mặc định TẮT).
- Lượt chạm tin (`POST /api/kh/thong-bao/:id/cham`, không token) có thể bị đếm phồng (đã ghi ở KM-1) → báo cáo % mở chặn trần 100, nhưng số tuyệt đối vẫn có thể phồng.
- Gợi ý "món mới" với tên món dài làm tiêu đề vượt giới hạn → gợi ý mang `loi` (màn hiện lời, không cho bấm gửi); chủ quán sửa chữ ở màn Soạn tin.
- (vòng sửa 1) Nay CHẶN đổi tên mọi voucher có dòng ví (`VOUCHER_KHONG_DOI_TEN`) — trước đây voucher đổi điểm / giới thiệu / phát tay đổi tên được, và việc đó
  làm khách mất voucher (ví trỏ chữ cũ) đồng thời biến chữ mới thành mã CHUNG ai gõ cũng dùng được. Voucher đã bị đổi tên TRƯỚC bản này (dữ liệu cũ) thì
  không nhận ra được là mã riêng — nếu chủ quán tích "Hiện trên App" cho nó sẽ lên App. Cách an toàn: ô tích mặc định tắt; muốn rà thì tìm dòng
  `pos_voucher_grants` có `code` không còn trong `pos_discount_codes`.
- (soát lần 1) Thẻ `{ma}` chưa điền: màn chặn (chọn mã là điền), nhưng máy chủ `kiemNoiDung` không chặn thẻ còn sót — người có quyền gọi API thẳng gửi được
  chữ "{ma}" thô. Nên thêm phép "không còn thẻ {…}" ở máy chủ (chung cho mọi loại).
- (soát lần 1) `luat/gioVang.js`, `luat/monMoi.js` nạp `routes/kh` (tầng thong_bao gọi ngược file route). `docGioVang` nên dời về `utils/flashState.js`
  (LUAT §3) — đụng thêm cửa `/gio-vang` đang chạy, để việc sau.
- (soát lần 1) Loại `gio_vang` tắt hoặc mẫu có thẻ lạ → `chayTuDong` ghi `console.error` mỗi nhịp suốt Giờ vàng (log dày, không hỏng).
- `thu_BH2.js` / `thu_SAOLUUDEM1.js` / `thu_NDAPI1.js` đỏ oan khi kho NÔNG (thiếu commit `cbbb809`) — đã `git fetch --unshallow` (đúng như AM-THANH-SUA-1).

## Soát độc lập lần 1 (`/ra-soat`, agent độc lập — nguyên văn; soát tới HEAD 990fe426)
KHÔNG ĐẠT

LỖI TÌM ĐƯỢC:
- `server/routes/discount-codes.js:300-302` + `server/thong_bao/maSanSale.js:12-15,37-40` — cổng `hien_app` tra theo CHỮ MỚI của mã, không theo DÒNG đang sửa. Chặn đổi tên (`discount-codes.js:285-286`) chỉ chặn mã bill và voucher `nguon = 'khach_moi'` — voucher đổi điểm / giới thiệu / phát tay (`chinh_chu = 0`) đổi tên được. `PUT {code:'PUBMOI', hien_app:true}` trên dòng voucher đó → `loiHienApp('PUBMOI', 0)` = null → lưu; vị từ đọc `DANG_HIEN` cũng không nhận ra nữa (`pos_voucher_grants` trỏ chữ cũ). ĐÃ DỰNG LẠI (`/tmp/claude-0/s/780317043953/scratchpad/thu_doi_ten.js`): chữ cũ → `MA_RIENG_KHONG_HIEN_APP`; đổi tên + bật → null và `dsMa` trả `[{"ma":"PUBMOI","mo_ta":"Giảm 50.000đ","het_han":null,"con_luot":1}]`. Hậu quả: voucher 50.000đ của khách thành mã công khai trên App, ai nhanh tay dùng trước — khách mất voucher. Câu hứa `maSanSale.js:5`, hợp đồng v50 và phiếu ("KHÔNG lộ mã riêng của khách") sai. Bài M4e (`thu_THONGBAOKM2.js:441-450`) chỉ thử đổi SANG chữ voucher, không thử đổi tên CHÍNH dòng voucher. — K4 ("tài liệu hứa theo ĐỐI TƯỢNG thì phép chặn gắn theo đối tượng") + K3 (thiếu ca). Cách gọn: ở PUT kiểm cả `existing.code` lẫn `maMoi` (hai lời gọi `kiemHienApp`, lỗi nào cũng chặn), hoặc chặn đổi tên mọi mã có dòng ví (bỏ điều kiện `nguon = 'khach_moi'`); thêm ca + đột biến.
- `client/src/pages/ThongBaoKhach/SoanTin.jsx:25` (`chonMa`) — chỉ thay thẻ `{ma}` MỘT lần. Chọn SALE10 rồi đổi sang SALE20 → chữ tin vẫn "Nhập mã SALE10", `mo = ma:SALE20`. "Gửi lại tin này" từ tin mã cũ rồi chọn mã mới cũng vậy. Tin đẩy tới mọi khách in sai mã (không mất tiền — máy chủ tự kiểm mã — nhưng khách gõ mã hết hạn / sai). — K4 (hai nguồn sự thật cho một mã: chữ và `mo`). Cách gọn: khi chọn mã thay cả mã cũ (`mo.ma`) lẫn `{ma}`, hoặc để `{ma}` cho máy chủ điền lúc gửi (như `dienThe` của Giờ vàng).
- `server/routes/kh/index.js:608-609` — chú thích THONG-BAO-KM-1 ("tin mon:<mã> kiểm cùng vị từ") bị dời sang dòng `docGioVang`, dòng `hienTrenApp` mất chú thích → chú thích sai chỗ (K1 / TU-CHAY-6).
- `viec/THONG-BAO-KM-2/trang_thai.md` (bản chưa commit, "Không có đột biến riêng"): "phép E8 / `thu_SAOLUU2` canh danh sách bảng" — đúng một nửa. E8 (`kiem_tra_truoc_khi_giao.js:419-427`) chỉ đọc `database.js` → KHÔNG canh `tb_km_luat` (bảng tạo ở `nang_cap/085`). `thu_SAOLUU2` D2c (`cong_cu/thu_SAOLUU2.js:87-111`) có canh nhưng KHÔNG nằm trong danh sách bài của `npm test` (`kiem_tra_truoc_khi_giao.js:526-534`). Thêm `tb_km_luat` vào `BANG_TIN_KM` (`backup.js:214` — khôi phục bỏ qua) KHÔNG có ca / đột biến: bỏ dòng đó thì tệp cũ ghi đè luật tự động mà không bài nào đỏ. Câu "xem CHƯA KIỂM" trỏ tới mục chưa có. — K1 / K3.

NGHI NGỜ:
- Ca X2 (`thu_THONGBAOKM2.js:490-495`) tên "cùng giao dịch" nhưng XANH trên gốc (`bang_chung_do.txt`): câu chặn ở `xoaTaiKhoan.js:244-248` rollback TRƯỚC vòng xoá, nên X2 chỉ bắt trường hợp DELETE đặt ngoài giao dịch VÀ trước câu chặn. Không có đột biến cho chuyện đó. Đọc code: đúng (`tx.run` trong giao dịch, dòng 254-258, `commit` 263) — nhưng bài chưa khoá.
- Bằng chứng đỏ: khối M và V từ V8b/V10 trên gốc "ném lỗi" cả khối (thiếu cột / bảng) — từng ca M1–M7, V8b, V10 KHÔNG được thấy đỏ riêng; chỉ đột biến chứng minh từng vế.
- Nghiệm thu "tin sinh nhật / khách mới 30 ngày" làm thành hai NHÓM khách (`nhomKhach.js:37-43`), không có tin tự động sinh nhật. Kế hoạch bản 5 dòng 34 chỉ ghi nhóm; bản 4 dòng 148 có "Chúc mừng sinh nhật" tự động (đợt 2). Hiểu đúng theo bản 5, nhưng chưa có câu chủ quán xác nhận.
- `luat/index.js:533-534` (`chayTuDong`): loại `gio_vang` tắt / mẫu loại có thẻ lạ → mỗi nhịp `console.error` suốt Giờ vàng (log dày). Máy chủ cũng KHÔNG chặn thẻ còn sót: `kiemNoiDung` (`duLieu.js:25-33`) không xét `{ma}`; bước 085 nay bật loại `ma_san_sale` với mẫu có `{ma}` (`083:13`) → gọi API trực tiếp gửi được chữ "{ma}" thô.

NGHIỆM THU: 12/16 mục có bằng chứng · mục thiếu: (7), (13), (14), (15) + soát bảo mật bắt buộc.
 1. Báo cáo theo từng tin (số máy, mở, %): R1a–e, R2, R3 ✓
 2. Gợi ý hôm nay: G1a–d, G2a–b, G3a–c ✓
 3. Giờ vàng tự gửi (luat/gioVang.js): V1–V10 ✓
 4. Nhóm khách mới 30 ngày / sinh nhật: N1–N4 ✓ (xem NGHI NGỜ)
 5. Ô "Hiện trên App" + cột hien_app + bước 085: U2, M4a–e ✓
 6. GET /ma-san-sale (đang hiện, còn hạn, còn lượt, không lộ mã riêng, không lộ lượt đã dùng): M1–M3, M7 ✓ có ca — NHƯNG lách được bằng đổi tên (LỖI 1)
 7. Khách dùng qua ma_giam, máy chủ kiểm như mã thường: KHÔNG có ca, chỉ đọc code (orders.js:716-776 không đổi; kế hoạch ghi CHƯA KIỂM) → thiếu
 8. Loại tin "Mã săn sale" bật được: M6, thu_THONGBAOKM1 G3e ✓
 9. Hợp đồng v50 + thu_HOPDONG_KH: phép v50 (thu_HOPDONG_KH.js:194-202) ✓
10. B11 xoá tb_km_nhan cùng giao dịch, đúng chỗ XOA-TB-1: X1, X2 ✓
11. Bài thử đỏ trước: bang_chung_do.txt ✓
12. Đột biến từng vế: dot_bien.py 50 cái ✓ (theo trang_thai.md; không chạy lại)
13. npm test xanh: chưa ghi kết quả (đang chạy nền) → thiếu
14. Build + --day-du: dist cùng commit 13182cf0 với src, bundle có chuỗi mới; chưa ghi kết quả --day-du → thiếu
15. cong.js chay ĐẠT: chưa ghi → thiếu
16. Thử tay 1–3 thao tác: ke_hoach.md + trang_thai.md ✓
 Ngoài danh sách: phiếu "Soát bảo mật: có — /soat-bao-mat trước khi báo xong" — chưa có dấu vết.

Chi tiết từng mục soát:
1. K3: bài mới đỏ 7/32 trên gốc, xanh 54/0 trên HEAD (đã chạy lại). Kiểm sự VẮNG MẶT (M2 liệt kê 9 loại mã không được hiện; mỗi vế đột biến BV-SAN-*). Marker suông không làm xanh. Lỗ: ca đổi tên voucher (LỖI 1).
2. K4: 4 chỗ cùng khuôn "nhận ra mã riêng" — `maSanSale.js:12` (LA_MA_RIENG), `discount-codes.js:221` (POST), `discount-codes.js:285-286` (chặn đổi tên), `discount-codes.js:302` (PUT). Hai chỗ KHÔNG khớp vị từ (chặn đổi tên chỉ `khach_moi`, LA_MA_RIENG mọi `nguon`) → chỗ chưa xử lý. B11: vòng xoá chung `tb_thiet_bi` + `tb_km_nhan` (`xoaTaiKhoan.js:254-258`); `tb_km_gui` / `tb_km_mo` không mang `khach_id`; `tb_km_dong_y` giữ theo B9 — đủ.
3. K5: luồng hợp lệ — PUT không gửi `hien_app` (M4b s5) · nút Bật/Tắt chỉ `is_active` (M4b s7) · form Sửa voucher gửi `hien_app:false` (dòng 302 không kiểm) · mã có dấu không hiện App (M4d s11) · đổi chữ mã thường (M4e d3, d4) · tin soạn tay trong giờ yên lặng vẫn dời (`gui.js:394` `!t.tu_dong`) · tin thường hết dòng chờ trong giờ yên lặng nay xong ngay (`gui.js:81-83`) — vô hại · nhóm `hang` / `lau_chua_ghe` vẫn bắt buộc số (`nhomKhach.js:54`). Không chặn oan.
4. K1: 3 chỗ (LỖI 3, 4, NGHI NGỜ); câu `maSanSale.js:5` sai theo LỖI 1.
5. Đường tiền: không trường tiền nào tin client. Cửa App trả 4 trường do máy chủ dựng (`maSanSale.js:25-28`); `hien_app` chỉ là cờ. Lỗ duy nhất là LỖI 1. Không đường tiền mới → không cần quy tắc đối soát mới.
6. P1: `client/src` + `client/dist` đổi cùng commit 13182cf0, không commit sau đụng src. `index.html` trỏ `index-mFr3ct1k.js`, bundle có "Hiện trên App (mã săn sale)", "Gợi ý hôm nay", "chon-ma". Chưa so băm (--day-du).
8. Đơn giản: `luat/gioVang.js:11` và `luat/monMoi.js:12` `require('../../routes/kh')` — tầng `thong_bao` gọi ngược vào file route; `docGioVang` nay dùng 2 chỗ → LUAT §3 bảo dời về `server/utils/flashState.js` (trong Phạm vi). `discount-codes.js:14` nạp `database` lần hai làm `csdl` trong khi dòng 9 đã có `queryOne` — truyền `{ queryOne }` là đủ. `duLieu.js:285,289` trả `mo.khong_ro`, `khach.cho` mà màn không dùng — bỏ hoặc ghi rõ dành cho App.

CHƯA SOÁT ĐƯỢC: không chạy npm test / --day-du / cong.js chay (theo dặn) → chưa so băm dist; không chạy lại dot_bien.py (50/50 lấy từ trang_thai.md); không thử đơn App thật dùng mã săn sale qua ma_giam (/gio/bao-gia, /don); không xem giao diện trên điện thoại; không kiểm moTaVoucher cho mã giảm theo món (discount_scope = 'item', maSanSale.js:18).

BÀI HỌC:
- KHOÁ: ca M4f "đổi tên CHÍNH dòng voucher (doi_diem) + bật hiện App → 400; sau đó cửa App không có mã" + đột biến gỡ vế kiểm `existing.code`. Ca SoanTin "chọn mã A rồi B → chữ chứa B, không còn A".
- NGUYÊN TẮC (bổ sung K4): cổng "đối tượng X không được Y" mà đối tượng ĐỔI TÊN được → kiểm cả danh tính CŨ lẫn MỚI; mọi vị từ "mã riêng" trong một file (chặn đổi tên, chặn hiện App) phải cùng một biểu thức.
- NGUYÊN TẮC (K1): câu "phép X canh Y" trong hồ sơ phải kèm dòng của phép VÀ nói bài đó có trong npm test / cổng không — E8 không canh bảng tạo trong nang_cap.

## Vòng sửa 1 (11.12 — lỗi soát lần 1 → chỗ vá → ca → đột biến)
| Lỗi soát | Chỗ vá | Ca (đỏ trước vá) | Đột biến |
|---|---|---|---|
| L1 đổi tên voucher ví rồi bật hiện App → lộ ra cửa App | `routes/discount-codes.js` PUT: chặn đổi tên MỌI mã có dòng `pos_voucher_grants` (mọi nguồn) → 400 `VOUCHER_KHONG_DOI_TEN`. Chọn cách này thay vì "kiểm cả chữ cũ lẫn mới" vì kẻ lách làm HAI bước (đổi tên trước, bật sau) thì chữ cũ đã mất dấu; và đổi tên voucher vốn đã làm khách mất voucher (ví trỏ chữ cũ) | M4f (f1 một bước · f2 hai bước · f3 bật sau đổi) — đỏ trên c78442e: `HTTP 200 | HTTP 200 | HTTP 200 | PUBMOI | …PUBMOI…` | BV-VOUCHER-DOI-TEN · VS-VOUCHER-DOI-TEN-KHACH-MOI (đưa ĐÚNG lỗi cũ trở lại) |
| L2 chọn mã lần hai giữ mã cũ trong chữ | `ThongBaoKhach/tinh.js` hàm thuần `thayMa(chu, cu, moi)` ({ma} + mã cũ nguyên chữ); `SoanTin.jsx` chonMa gọi cho tiêu đề + nội dung | U4 — đỏ: "không có thayMa" | BV-THAY-MA-CU · VS-THAY-MA-NGUYEN-CHU · BV-SOAN-THAY-MA |
| L3 chú thích sai chỗ | `routes/kh/index.js`: chú thích KM-1 về dòng `hienTrenApp` | — (chú thích) | — |
| L4 sao lưu `tb_km_luat` không ca | ca S1 (xuất có trang) · S2 (xem trước bỏ qua TIN_KM_KHONG_KHOI_PHUC, khôi phục không ghi đè) — code đã đúng | S1–S2 xanh trên code trước vá (chỉ thêm khoá) | BV-SAO-LUU-XUAT · BV-SAO-LUU-LUAT |
| Đơn giản: `csdl` nạp hai lần | `discount-codes.js` truyền `{ queryOne }` | M4a–f vẫn xanh | — |
K5 của L1: mã TAY (không dòng ví) đổi tên vẫn được (M4e d3/d4; `thu_P20` G14); voucher khách mới / mã bill vẫn trả `MA_BILL_KHONG_DOI_TEN` như cũ (nhánh cũ đứng TRƯỚC; `thu_P20` G12, `thu_VOUCHER2` Q2n); sửa trường khác của voucher (không đổi chữ) vẫn 200 (M4b s5; `thu_P20` G13 gửi lại ĐÚNG mã).
Không làm (ghi Phát hiện / NGHI NGỜ trả lời):
- X2 / bằng chứng khối: giữ nguyên — đột biến BV-XOA-HOP-TIN + đọc code; khối M / V / S ném lỗi trên gốc là ĐỎ thật của bài (bảng / cột chưa có).
- Sinh nhật / khách mới: phiếu và kế hoạch bản 5 (đã duyệt) ghi NHÓM khách; tin sinh nhật tự động là đợt sau — không làm thêm.
- `{ma}` thô qua API trực tiếp: chỉ nhân viên có quyền bảng gọi được; màn chặn (`moThieuMa` + điền khi chọn). Ghi Phát hiện.
- Dời `docGioVang` sang `utils/flashState.js`: đúng hướng LUAT §3 nhưng đụng thêm route `/gio-vang` đang chạy — để việc sau (Phát hiện).
- `mo.khong_ro`, `khach.cho` trong báo cáo: giữ — số đếm cho App / chủ quán đối chiếu, không lộ gì.
