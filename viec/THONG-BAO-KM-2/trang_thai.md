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
Lượt cuối (sau vòng sửa 4, HEAD 86a9a6a): đối chứng 63 đạt · 0 hỏng; **71/71 BẮT** (cả bộ, một lượt). Sau vòng sửa 2 (HEAD 48c3b79): 61/0; 65/65 BẮT (62 cả bộ + 3 chạy lại riêng sau khi sửa neo lạc — K4: vòng sửa 2 đổi chuỗi mà neo vòng 1 bám). Sau vòng sửa 1: 57/57. Lần chạy đầu 49/50: SỐNG BV-UI-BAO-CAO — ca U1 dò chữ `bao-cao` khớp cả trong CHÚ THÍCH của `index.jsx` (K3: tên ca nói "gọi báo cáo", máy dò chuỗi)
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
| (vòng sửa 1) chọn mã lần hai `ThongBaoKhach/tinh.js` thayMa (vòng 2: gọi trong chonMaTin) | BV-THAY-MA-CU · VS-THAY-MA-NGUYEN-CHU · BV-SOAN-THAY-MA |
| (vòng sửa 1) sao lưu `routes/backup.js` BACKUP_TABLES · BANG_TIN_KM | BV-SAO-LUU-XUAT · BV-SAO-LUU-LUAT |
| (vòng sửa 2) chữ tin phải có đúng mã `thong_bao/duLieu.js` kiemNoiDung · `thong_bao/tinh.js` coMaTrongChu | BV-MA-TRONG-CHU · VS-MA-TRONG-CHU-CHUA · VS-MA-TRONG-CHU-HOA |
| (vòng sửa 2 → 4) đổi mã chỉ khi khác chữ (không phân biệt hoa / thường) — vòng 4 dời lên điều kiện CHA, phủ cả nhánh mã bill `routes/discount-codes.js` | VS-VOUCHER-HOA-THUONG |
| (vòng sửa 2) chọn mã thuần `ThongBaoKhach/tinh.js` chonMaTin · thieuMaTrongChu · `SoanTin.jsx` nút Gửi | VS-SOAN-CU-RONG · BV-CHON-MA-RONG · BV-UI-THIEU-MA · BV-UI-CHAN-THIEU-MA |
| (vòng sửa 4) biên trái · `-` `_` thuộc mã · vế tiêu đề — `thong_bao/tinh.js` coMaTrongChu · `duLieu.js` · màn `tinh.js` thieuMaTrongChu | VS-MA-BIEN-TRAI-MAY · VS-MA-BIEN-TRAI-MAN · VS-MA-GACH-LA-BIEN-MAY · VS-MA-GACH-LA-BIEN-MAN · VS-MA-CHI-NOI-DUNG-MAY · VS-MA-CHI-NOI-DUNG-MAN |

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
- (soát lần 3) Phép chỉ kiểm chữ CÓ mã đúng, không kiểm chữ KHÔNG còn mã cũ: chủ quán gõ thêm mã B mà không xoá A thì tin gửi được với cả hai mã
  (A cũng là mã công khai — không lộ gì; khách có thể gõ A đã hết hạn). Chưa có cách vá gọn mà không thêm nguồn sự thật thứ hai.
- (soát lần 3) Chữ viết dính "SALE10-15%" bị coi là KHÔNG có SALE10 (dấu "-" thuộc ký tự của mã) → màn nhắc "Ghi mã SALE10…"; chủ quán thêm dấu cách.
- (soát lần 3) Ba cách dựng regex "mã nguyên chữ" (màn `thayMa` · màn `thieuMaTrongChu` · máy chủ `coMaTrongChu`) — U6 khoá hai cái sau trả lời giống nhau;
  gộp thành MỘT hàm phía màn là việc dọn sau.
- (soát lần 2) Voucher bị XOÁ dòng mã (DELETE cho khi `used_count = 0`) mà dòng ví còn: tạo mã tay trùng chữ sau đó thì mã tay bị coi là mã riêng
  (không đổi tên được, không hiện App). Vướng có từ trước, chỉ ghi lại.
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

## Soát bảo mật
### Lần 1 (`/soat-bao-mat`, subagent độc lập — nguyên văn; soát ở 990fe426). Trước lọc: 0 lỗ · sau lọc: 0 (không có lỗ nào → không cần bước lọc)
# Soát bảo mật nhánh viec/THONG-BAO-KM-2 (`0a7061d^..HEAD`): không có lỗ hổng

Mình đã đọc hết phần mã máy chủ và màn quầy trong `diff_nhanh.txt`. Ở các dòng 500–937 (`cong_cu/thu_THONGBAOKM2.js`) mình chỉ lướt, vì đó là bài thử, nằm ngoài phạm vi soát. Mình đối chiếu thêm với code thật trong kho ở những chỗ cần. Không có phát hiện nào đạt ngưỡng tin cậy ≥ 8/10 (mức HIGH/MEDIUM).

## Các vùng đã soát và căn cứ

**1. Cửa công khai mới `GET /api/kh/ma-san-sale`** (`server/routes/kh/index.js`, diff dòng 1124–1131; `server/thong_bao/maSanSale.js`)
- Cửa đặt trước `router.use(xacThucKhach)`, tức là không cần token. Hợp đồng v50 cũng ghi cửa này không token. Cửa dùng chung trần lượt theo IP với `/menu` (`giuLuotMenu`).
- Mỗi phần tử trả ra chỉ có 4 trường `ma`, `mo_ta`, `het_han`, `con_luot` (maSanSale.js, hàm `dsMa`). Không lộ `d.*`, không lộ `used_count`, `notes`, `created_by`.
- Lỗ có thể có là lộ mã riêng của khách. Mình đã kiểm và thấy không lộ được, vì ba lý do:
  - Chỉ có 2 chỗ ghi vào `pos_discount_codes`: `server/routes/discount-codes.js:225` và `server/utils/voucherCode.js:74`. Chỗ thứ hai (`phatVoucher`) luôn ghi kèm một dòng `pos_voucher_grants` trong cùng giao dịch (`voucherCode.js:79`).
  - Vị từ `LA_MA_RIENG` loại cả `chinh_chu = 1`, mã có trong `pos_voucher_grants` và mã có trong `pos_signup_codes`. Như vậy nó phủ cả cách `orders.js:718` nhận ra voucher lẫn `maBillCuaVoucher` (`signup-codes.js:137-141`).
  - Lọc được làm lúc đọc, nên một dòng bị đặt `hien_app = 1` bằng tay hay qua khôi phục vẫn không hiện ra.
- SQL đều dùng tham số. `ma` đã qua `MAU_MA` (`mo.js:12`, `mo.js:40`).

**2. `server/routes/discount-codes.js`** (POST / PUT thêm `hien_app`)
- Vẫn nằm sau `authenticate` + `checkPermission('manage_promotions')`, như trước.
- Bật "Hiện trên App" cho mã riêng hoặc mã có ký tự lạ thì bị chặn 400 (`kiemHienApp` → `loiHienApp`). PUT cũng kiểm khi đổi chữ của một mã đang hiện. Kể cả khi phép này bị lách, `dsMa` vẫn lọc lại lúc đọc.
- Không có đường tiền mới: khách dùng mã qua ô `ma_giam` cũ, và máy chủ vẫn tự kiểm hạn và lượt (`orders.js:746-757`).

**3. `server/thong_bao/duong.js`** (`/goi-y`, `PUT /luat/:ma`, `/tin/:id/bao-cao`, `/khoi-tao` thêm trường)
- Router có `router.use(authenticate, checkPermission('gui_thong_bao_khach'))`.
- `PUT /luat/:ma` kiểm thêm `H.VAI_SUA_TIN` và trả 403 `PERMISSION_DENIED` khi không đủ vai.
- `suaLuat` chỉ nhận `ma` có trong danh sách `LUAT`. Câu ghi dùng tham số.
- `/bao-cao` chỉ trả số đếm, loại tin gửi thử (`trang_thai <> 'thu'`). Không có SĐT hay dữ liệu từng khách.

**4. Luật tự động** (`server/thong_bao/luat/*.js`, `gui.js`)
- Chữ mẫu do nhân viên có quyền sửa.
- `dienThe` và `theTrong` chỉ thay chuỗi, không eval. Có `hasOwnProperty`, nên không có lỗ chèn mẫu hay prototype.
- Tin tự động vẫn đi qua cùng `kiemNoiDung` và đường gửi như tin soạn tay.

**5. `server/thong_bao/nhomKhach.js`**
- Hai nhóm mới `moi_30` và `sinh_nhat_thang` dùng SQL hằng, giá trị đi qua tham số `ts`. Kết quả chỉ để đếm và lập danh sách nhận ở phía máy chủ, phía nhân viên.

**6. `server/utils/xoaTaiKhoan.js`**
- `DELETE FROM ${ten}`: tên bảng lấy từ hằng `['tb_thiet_bi', 'tb_km_nhan']` và `bangChepCua(tx)`, là khuôn đã có từ XOA-TB-1. Không có đầu vào người dùng.
- Câu xoá vẫn nằm trong cùng giao dịch, sau câu chặn.

**7. `server/routes/backup.js`**
- `tb_km_luat` được thêm vào danh sách sao lưu và vào `BANG_TIN_KM`, nên khôi phục bằng tệp sẽ bỏ qua bảng này. Không có đường ghi mới.

**8. Bước nâng cấp `server/nang_cap/085_thong_bao_km_2.js`**
- Chỉ có DDL và UPDATE bằng hằng, không có đầu vào ngoài.

**9. Màn quầy** (`DiscountCodes.jsx`, `ThongBaoKhach/*`)
- Đều là React. Không có `dangerouslySetInnerHTML`. Mọi lần gọi máy chủ đi qua `api`, không có `fetch` trần.

## CHƯA KIỂM
- Mình chỉ đọc code, không chạy gì.
- Mình không soát các tệp ngoài diff, ví dụ `hopTin` / `cuaKhach.js` (đã có từ KM-1).
- Mình không soát `viec/THONG-BAO-KM-2/*` (công cụ thử và hồ sơ) và `client/dist`.

**Ghi chú phiên chính:** lần soát bảo mật này BỎ SÓT lỗ "đổi tên voucher ví rồi bật hiện App" mà soát độc lập lần 1 tìm ra (đã dựng lại bằng script) —
mục 1 lý do (2) ở trên chỉ đúng khi voucher không đổi tên được. Đã vá ở vòng sửa 1 → soát bảo mật lần 2 trên HEAD mới.

### Lần 2 (`/soat-bao-mat`, subagent độc lập — nguyên văn; soát ở afb4d3b0, sau vòng sửa 1). Trước lọc: 0 lỗ (≥ 7/10) · sau lọc: 0 (không có lỗ nào → không cần bước lọc)
# Soát bảo mật lần 2 — viec/THONG-BAO-KM-2 (0a7061d^..afb4d3b0)

**Kết luận: không có lỗ hổng ở mức tin cậy ≥ 7/10.**

Mình đã đọc diff máy chủ và giao diện trong diff_nhanh2.txt (dòng 1–409, 996–1702). Bài thử và hồ sơ `viec/` chỉ đọc lướt. Mình cũng đọc code thật ở HEAD afb4d3b0 cho những chỗ diff gọi tới.

## Câu hỏi chính: còn đường nào để mã riêng của khách hiện ra ở `GET /api/kh/ma-san-sale` không?

Cửa công khai không dựa vào cổng lúc ghi. Mỗi lần đọc, nó lọc lại mã riêng:
- `server/thong_bao/maSanSale.js:12-14` (`LA_MA_RIENG`): loại mã có `chinh_chu = 1`, mã còn dòng trong `pos_voucher_grants`, và mã trùng chữ với `pos_signup_codes`. So sánh dùng `UPPER(...) = UPPER(...)`.
- Bộ lọc này nằm trong `DANG_HIEN` (`maSanSale.js:16`), mà `dsMa` dùng cho cả ba chỗ: cửa App, ô chọn mã ở `/khoi-tao`, và `kiemMo ma:` (`mo.js:47-49`).
- Nghĩa là cờ `hien_app` lỡ bật trên một mã riêng cũng không lộ ra. Muốn lọt, chữ mã ở `pos_discount_codes` phải khác chữ mã trong ví hoặc trong bảng mã in bill. Mình rà từng đường có thể làm hai chữ đó lệch nhau:

| Đường | Kết quả | Căn cứ |
|---|---|---|
| Đổi tên voucher ví, mọi nguồn (lỗ của lần 1) | Đã chặn, trả 400 `VOUCHER_KHONG_DOI_TEN` | `discount-codes.js:294-296`, nằm trong nhánh `code.trim().toUpperCase() !== existing.code` |
| Đổi tên mã in bill / voucher khách mới | Chặn, trả `MA_BILL_KHONG_DOI_TEN` | `discount-codes.js:286-290` |
| Đổi tên mã chính chủ | Mã chính chủ chỉ sinh qua `phatVoucher`, nên luôn có dòng ví, nên bị chặn đổi tên. Ngoài ra `loiHienApp` nhận thêm `existing.chinh_chu`, và bộ lọc lúc đọc vẫn xét `d.chinh_chu` | `voucherCode.js:74-81`, `discount-codes.js:306`, `maSanSale.js:37-40` |
| Tạo mã mới trùng chữ, kể cả khác hoa/thường | POST chặn trùng bằng `UPPER`. Xoá mã voucher rồi tạo lại cùng chữ: dòng ví vẫn còn nên bộ lọc lúc đọc vẫn loại | `discount-codes.js:214-219` (POST), `:353-360` (DELETE không đụng ví) |
| Mã do máy sinh (voucher, mã bill) trùng một mã chung đang hiện | Bộ lọc lúc đọc giấu luôn mã chung đó. Đây là phía an toàn, không lộ | `maSanSale.js:12` |
| Đổi chữ mã trong ví | Không route nào cập nhật `pos_voucher_grants.code`, chỉ đổi `status` | grep: `doiQua.js:48`, `orders.js:1302` |
| Khôi phục sao lưu | `pos_discount_codes`, `pos_voucher_grants`, `pos_signup_codes` đều không được khôi phục bằng tệp. `tb_km_luat` được bỏ qua lúc khôi phục | `backup.js:220-222`, `:214`, `:278` |
| Khách xoá tài khoản | Dòng ví chỉ đổi sang `huy`, không bị xoá, nên mã vẫn được tính là mã riêng | `xoaTaiKhoan.js:213` |
| Tin `mo: ma:<MÃ>` hoặc tin chung không token | `kiemMo` chạy qua đúng `dsMa` cả lúc soạn lẫn lúc gửi | `mo.js:47-49`, `gui.js` `batDau` |

**Dữ liệu cũ (không phải lỗ mới của nhánh này):** một voucher đã bị đổi tên trước khi có cổng `VOUCHER_KHONG_DOI_TEN` thì chữ mới đã không còn nối với ví. Khi đó quản lý có thể bật `hien_app` cho nó. Nhưng chữ mã đó vốn đã dùng được như mã chung (`xetVoucherConDung` chỉ đòi đúng chủ khi `chinh_chu`, `voucherCode.js:116`), nên nhánh này không làm lộ thêm gì. Mình không xếp nó thành lỗ hổng.

## Các vùng khác đã soát
- **Cửa mới `GET /api/kh/ma-san-sale`** (`kh/index.js:271-280`): cố ý để không token. Chỉ trả 4 trường `ma`, `mo_ta`, `het_han`, `con_luot` dựng ở `maSanSale.js:28-31`, không có `used_count`. Lỗi trả qua `loiMayChu`. Giới hạn số lượt hỏi nằm ngoài phạm vi soát.
- **`PUT/POST /discount-codes`**: giữ `checkPermission('manage_promotions')`. `hien_app` ép về 0/1. Mọi câu SQL đều dùng tham số.
- **`server/thong_bao/duong.js`**: cả router nằm sau `authenticate` + `checkPermission('gui_thong_bao_khach')`. `PUT /luat/:ma` kiểm thêm `VAI_SUA_TIN` (dòng 1287 của diff). `:ma` chỉ khớp được luật có trong `LUAT`, còn lại trả 404. Báo cáo tin đọc theo id, chỉ dành cho nhân viên.
- **`luat/index.js`**:
  - `suaLuat`: kiểm kiểu `bat` và `typeof` chuỗi, chỉ nhận thẻ trong `theMau`, kiểm độ dài sau khi điền. Người sửa lấy từ `req.user`.
  - `chayTuDong`: đi qua `kiemNoiDung`, chèn bằng `INSERT OR IGNORE` theo khoá duy nhất.
- **`nhomKhach.js`** (`moi_30`, `sinh_nhat_thang`): SQL dùng tham số, `khongSo` chặn mọi tham số thừa.
- **`xoaTaiKhoan.js`**: `DELETE FROM ${ten}` lấy tên bảng từ `bangChepCua` (dữ liệu trong `sqlite_master`), không lấy từ người dùng. Chạy trong cùng giao dịch, sau câu chặn.
- **Bước nâng cấp `085`**: chỉ thêm cột/bảng, có sao lưu `tb_km_loai`.
- **Giao diện** (`DiscountCodes.jsx`, `ThongBaoKhach/*`, `tinh.js` `thayMa`): React, không dùng `dangerouslySetInnerHTML`. Mọi phân quyền nằm ở máy chủ.

## Chưa kiểm
- Không chạy code và không dựng ca thử (theo đề bài chỉ đọc). Mọi kết luận trên là đọc tĩnh.
- Không rà các bảng mã khác có thể có giá trị tiền (ví dụ mã thẻ quà tặng) để xem có trùng chữ với mã giảm giá không. Muốn lợi dụng đường đó, quản lý phải tự gõ đúng mã bí mật, tức là cố ý để lộ, không phải một lỗ trong code.

**Ghi chú phiên chính:** vòng sửa 2 sau lần soát này chỉ đổi: (a) điều kiện chặn đổi tên voucher thêm vế "khác chữ không phân biệt hoa / thường" (HẸP
lại đúng một trường hợp: chỉ khác hoa / thường; mọi đổi chữ thật vẫn chặn — M4f xanh, VS-VOUCHER-HOA-THUONG bắt); (b) phép mới "chữ tin phải có đúng mã" —
chỉ THÊM chặn, chạy sau `kiemMo`; (c) hàm thuần màn quầy. Không mở cửa mới, không nới quyền → không soát bảo mật lần 3 (lần soát tối đa 2 — skill bước 8b).

SOÁT BẢO MẬT: ĐẠT

## Soát độc lập lần 2 (`/ra-soat`, agent độc lập — nguyên văn; soát tới HEAD afb4d3b0)
KHÔNG ĐẠT. Chỉ còn lỗi NHẸ: không đụng tiền, điểm, ví, không lộ dữ liệu khách, không phải lỗi bảo mật.

Bản vá L1 (chặn đổi tên voucher) đúng và không chặn oan. Bản vá L2 (chọn mã lần hai) vá chưa hết: mình dựng lại được hai đường cho ra tin mà chữ không khớp mã. Bài U4 cũng không bắt được khi lỗi L2 quay lại.

LỖI TÌM ĐƯỢC:
- **[NHẸ] `client/src/pages/ThongBaoKhach/tinh.js:29-34` (`thayMa`) + `SoanTin.jsx:25-28` (`chonMa`) — L2 chưa vá hết. Khuôn K4 + K3.** Dựng lại bằng `/tmp/claude-0/s/780317043953/scratchpad/thaymarong.mjs`, chạy chính hàm trong `tinh.js`:
  - **Đường 1:** chọn SALE10, rồi chọn lại dòng "— chọn mã —" (`SoanTin.jsx:128`, value ""), rồi chọn SALE20. Kết quả:
    - Bước giữa: `thayMa(chữ, 'SALE10', '')` xoá mã khỏi chữ, tiêu đề thành "Mã  giảm 10%".
    - Chọn SALE20: `cu = ''` vì mo đang là `ma:`, nên chữ vẫn "Mã  giảm 10%" mà `mo = ma:SALE20`.
    - `moThieuMa` = false, nên nút Gửi bật. Tin tới mọi khách KHÔNG có mã.
  - **Đường 2:** chọn SALE10, đổi "Chạm vào tin thì mở" sang Thực đơn (`SoanTin.jsx:112`, `ghepMo({kieu, ma:''})`), quay lại "Mã săn sale", chọn SALE20. Chữ còn "Mã SALE10 giảm 10%", mở SALE20 — đúng lỗi L2 cũ.
  - Gốc lỗi: vẫn hai nguồn sự thật (chữ và `mo`). Mã cũ lấy từ `mo`, mà `mo` bị xoá ở những đường khác.
  - Cách gọn hơn mà đủ: bỏ phép regex, chỉ cần MỘT vị từ "loại `ma:` thì tiêu đề hoặc nội dung phải chứa đúng `mo.ma`". Đặt nó trong `chuDu` (`SoanTin.jsx:67`) và đặt lại ở máy chủ (`kiemNoiDung`) — vá được mọi đường. Hoặc giữ `{ma}` trong chữ và để máy chủ điền lúc gửi, như `dienThe` của Giờ vàng.
- **[NHẸ] `cong_cu/thu_THONGBAOKM2.js:526-532` (U4) — bài không khoá được việc nối dây của `chonMa`. Khuôn K3 (TACH-GL: đột biến phải đưa ĐÚNG lỗi cũ trở lại).**
  - Phần `SoanTin` của U4 chỉ dò chuỗi `thayMa(x.tieu_de, cu, ma)`. Nó đỏ trên bản chưa vá chỉ vì "không có thayMa" (`bang_chung_do.txt:86,93`), tức là kiểm sự CÓ MẶT của bản vá.
  - Mình chạy đột biến SB-SOAN-CU-RONG (`const cu = tachMo(...)...` → `const cu = ''`, đưa đúng L2 cũ trở lại) bằng `/tmp/claude-0/s/780317043953/scratchpad/dot_bien_them.py`, dùng bộ chạy `ban_sao` / `chay` của `viec/THONG-BAO-KM-2/dot_bien.py`. Kết quả: **SỐNG** (bài xanh trọn).
  - Con số "57/57 BẮT" vì thế không phủ L2.
  - Cần ca chạy thật hàm chọn mã: tách `chonMa` thành hàm thuần `(f, ma) → f` trong `tinh.js`. Ca: A rồi B; A rồi "" rồi B; A, đổi chỗ mở, rồi B.

NGHI NGỜ:
- **[NHẸ] Ca K5 của chặn đổi tên chưa có trong bài KM2.** Đột biến SB-VOUCHER-CHAN-CA-KHI-GIU-MA (chặn voucher cả khi gửi lại ĐÚNG mã, đúng dạng form Sửa) **SỐNG** trong bộ đột biến KM2.
  - Bài cũ `thu_P20` G13 (`thu_P20.js:517-524`, có trong `npm test` ở `kiem_tra_truoc_khi_giao.js:526`) sẽ bắt được, nhưng chỉ với voucher khách mới / mã bill.
  - Nên thêm vào M4f một ca: voucher đổi điểm, PUT đúng dạng form Sửa (`code` y nguyên + `hien_app:false` + các trường khác) → 200.
- **`discount-codes.js:281` so `code.trim().toUpperCase() !== existing.code`.** Voucher nào có `code` lưu chữ thường hoặc có dấu cách thì form Sửa (`DiscountCodes.jsx:180` luôn viết hoa) sẽ bị coi là đổi tên. Từ bản này voucher như vậy bị 400 `VOUCHER_KHONG_DOI_TEN`, không sửa được trường nào. Mọi đường tạo mã đều viết hoa (`voucherCode.js:74`, `discount-codes.js:226`), nên chỉ dữ liệu cũ hoặc sửa tay mới dính. Chưa xem được dữ liệu Turso thật.
- Voucher bị xoá dòng mã (DELETE cho phép khi `used_count = 0`, `discount-codes.js:351`) mà dòng ví còn. Sau đó tạo mã tay trùng chữ thì mã tay đó vừa không đổi tên được, vừa bị tính là "mã riêng". Đây là vướng sẵn từ trước, chỉ ghi lại.
- **Đơn giản:** `discount-codes.js:284-292` có ba câu truy vấn liên tiếp, hai câu cùng hỏi `pos_voucher_grants` (285 lọc `khach_moi`, 291 mọi nguồn). Gọn hơn: một câu lấy `nguon`, rồi chọn mã lỗi. Hai mã lỗi `MA_BILL_KHONG_DOI_TEN` / `VOUCHER_KHONG_DOI_TEN` cho cùng tình huống "mã riêng không đổi tên được" — LUAT §2 bảo cùng tình huống thì cùng `code`. Giữ hai mã vì bài cũ Q2n / G12 đang khoá mã cũ là chấp nhận được, nhưng nên ghi lý do.

NGHIỆM THU: 11/16 mục có bằng chứng. Mục thiếu hoặc yếu: (7) một phần · (12) yếu · (13)(14)(15) chờ · soát bảo mật lần 2 chờ.
1. Báo cáo từng tin: R1–R3 ✓
2. Gợi ý hôm nay: G1–G3 ✓
3. Giờ vàng tự gửi: V1–V10 ✓
4. Nhóm khách mới 30 ngày / sinh nhật: N1–N4 ✓
5. Ô Hiện trên App + cột + bước 085: U2, M4a–e ✓
6. `/ma-san-sale` không lộ mã riêng: M1–M3, M7 + M4f (đổi tên một bước và hai bước) ✓. Đã chạy lại: 58/0 trên HEAD.
7. Dùng qua `ma_giam`, máy chủ kiểm như mã thường: không có ca. Bằng chứng gián tiếp: diff `0a7061d..HEAD` không đụng `orders.js`; `ke_hoach.md:47` ghi CHƯA KIỂM → một phần.
8. Loại "Mã săn sale" bật được: M6 + KM1 G3e ✓
9. Hợp đồng v50: `thu_HOPDONG_KH` ✓
10. B11: X1 + BV-XOA-HOP-TIN; xoá trong giao dịch ở `xoaTaiKhoan.js:256-263` ✓ (X2 xanh cả trên gốc — chỉ đọc code)
11. Đỏ trước: `bang_chung_do.txt:82-97` ✓
12. Đột biến 57/57: yếu, có 2 đột biến SỐNG (nói ở trên)
13. `npm test` ở HEAD: chờ
14. `--day-du`: chờ. Đã thấy dist build lại cùng commit f149801e, bundle `index-DIH3Fo6P.js` có regex của `thayMa`.
15. `cong.js chay`: chờ
16. Thử tay: ✓
Soát bảo mật lần 2: chờ.

Các mục soát khác:
- **K5, chặn đổi tên voucher:** chỉ hai chỗ gọi PUT — `DiscountCodes.jsx:194` (form Sửa, mã viết hoa + bỏ dấu cách ở dòng 180) và `:215` (nút Bật/Tắt, không gửi `code`). Với mã IN HOA, không chặn oan.
  - Đã chạy lại `thu_P20` 179/0 và `thu_VOUCHER2` 146/0.
  - Đổi tên mã tay vẫn được (M4e d3/d4, `thu_P20` G14). Voucher khách mới vẫn trả `MA_BILL_KHONG_DOI_TEN` vì nhánh cũ đứng trước (`discount-codes.js:284-288`).
- **K4, L1:** các chỗ nhận ra "mã riêng" (`maSanSale.js:12`, POST `:220`, PUT `:291` và `:306`) nay khớp nhau: chặn đổi tên phủ mọi nguồn ví. Không còn đường nào đổi `pos_discount_codes.code` ngoài PUT (grep `UPDATE pos_discount_codes`). Bảng `pos_discount_codes` không khôi phục được từ tệp sao lưu (`backup.js:222`).
- **Đường tiền:** không trường tiền nào lấy theo số màn hình gửi. Cửa App chỉ trả 4 trường do máy chủ tự dựng (`maSanSale.js:28-31`).
- **P1:** `client/src` và `client/dist` đổi cùng commit f149801e. Commit afb4d3b0 sau đó không đụng `src`.

CHƯA SOÁT ĐƯỢC:
- Không chạy `npm test`, `--day-du`, `cong.js chay` (theo dặn), nên chưa so băm dist.
- Không chạy lại trọn `dot_bien.py`; chỉ chạy 2 đột biến của mình qua bộ chạy của nó.
- Không xem dữ liệu Turso thật (mã chữ thường, dòng ví mồ côi).
- Không thử giao diện trên điện thoại.
- Không chạy đơn App thật dùng mã săn sale qua `ma_giam`.

BÀI HỌC:
- **KHOÁ:** ca hàm thuần cho chọn mã — A→B, A→""→B, A→đổi chỗ mở→B; tin loại `ma:` phải có `mo.ma` trong chữ. Thêm đột biến "`cu = ''`" và "chọn rỗng xoá mã".
- **KHOÁ:** ca K5 trong M4f — voucher đổi điểm, PUT đúng dạng form Sửa với mã giữ nguyên → 200.
- **NGUYÊN TẮC (K4):** vá lỗi "hai nguồn sự thật" bằng cách đồng bộ một chiều (lấy từ nguồn B để sửa nguồn A) thì phải liệt kê MỌI đường làm nguồn B đổi: chọn rỗng, đổi kiểu, nạp từ bản cũ. Nếu không, thay bằng MỘT vị từ kiểm sự khớp lúc gửi.
- **NGUYÊN TẮC (K3):** bài sửa cho một lỗi giao diện mà chỉ đỏ vì "không có hàm" trên bản chưa vá là kiểm sự có mặt của bản vá. Phải có đột biến đưa lại ĐÚNG lỗi người soát dựng lại (ở đây: `cu = ''`).

## Vòng sửa 2 (11.12 — lỗi soát lần 2 → chỗ vá → ca → đột biến)
| Lỗi soát | Chỗ vá | Ca (đỏ trước vá, b2d1ae3) | Đột biến |
|---|---|---|---|
| L2 còn hai đường chữ lệch mã | MỘT vị từ "tin mở `ma:<MÃ>` thì chữ phải có ĐÚNG mã (nguyên chữ, không phân biệt hoa / thường)": máy chủ `thong_bao/tinh.js` coMaTrongChu, gọi trong `duLieu.js` kiemNoiDung (tạo + sửa + gửi lại cùng đi qua) → 400 `MA_KHONG_CO_TRONG_CHU`; màn: `tinh.js` thieuMaTrongChu chặn nút Gửi + dòng nhắc | M5d (trống / mã khác / SALEVO2 → 400; "salevo" thường → 200) — đỏ `HTTP 200 ×4` | BV-MA-TRONG-CHU · VS-MA-TRONG-CHU-CHUA · VS-MA-TRONG-CHU-HOA |
| U4 chỉ dò chuỗi | `chonMa` → hàm thuần `chonMaTin(f, ma)` trong `tinh.js`; chọn "— chọn mã —" không xoá chữ | U5 chạy THẬT ba đường A→B · A→trống→B · A→đổi chỗ mở→B — đỏ "không có chonMaTin" | VS-SOAN-CU-RONG (đột biến người soát: đưa đúng L2 cũ) · BV-CHON-MA-RONG · BV-UI-THIEU-MA · BV-UI-CHAN-THIEU-MA |
| K5 form Sửa voucher · voucher cũ chữ thường | `discount-codes.js`: chặn đổi tên voucher chỉ khi khác chữ KHÔNG phân biệt hoa / thường | M4g (gửi lại đúng mã → 200; chữ thường → chữ hoa → 200) — đỏ `HTTP 200 | HTTP 400 VOUCHER_KHONG_DOI_TEN` | VS-VOUCHER-HOA-THUONG |
| Đơn giản: hai câu hỏi ví · hai mã lỗi | GIỮ: `MA_BILL_KHONG_DOI_TEN` đang bị bài cũ khoá (`thu_P20` G12, `thu_VOUCHER2` Q2n) cho mã bill; lý do ghi ngay trên dòng code | — | — |
M5b sửa chữ tin mở mã không hiện thành "Mã TATHIEN" để ca chỉ vi phạm ĐÚNG một phép (K3). Đột biến người soát SB-VOUCHER-CHAN-CA-KHI-GIU-MA: chặn cả khi
gửi lại đúng mã = bỏ nhánh `if (code && … !== existing.code)` cũ (MA-GIAM-1) — vế đó do `thu_P20` G13 khoá (trong `npm test`) cho mã bill; với voucher đổi điểm, M4g g1 là ca "phải qua"
(người soát lần 3 chạy đột biến đó: BẮT ở M4g — sửa câu theo soát lần 3). Còn để: voucher bị xoá dòng mã mà ví còn (vướng sẵn) — Phát hiện.

## Soát độc lập lần 3 (`/ra-soat`, agent độc lập — nguyên văn; soát tới HEAD 7f4d9017)
KHÔNG ĐẠT. Chỉ còn lỗi NHẸ: không đụng tiền, điểm, ví, không lộ dữ liệu khách, không phải lỗi bảo mật.

Mã của vòng sửa 2 chạy đúng: mình đã dò `coMaTrongChu` bằng 11 chuỗi và kết quả đều đúng ý. Phần hỏng là bài thử của chính phép mới: 5 đột biến mình cài vào phép "chữ phải có đúng mã" ở cả máy chủ lẫn màn quầy đều SỐNG. Như vậy hai lời hứa "nguyên chữ" và "tiêu đề HOẶC nội dung" chưa có ca nào khoá.

**LỖI TÌM ĐƯỢC:**

1. **[NHẸ] K3 + K5 — bài thử của phép mới thiếu ca biên trái, ca dấu `-` / `_`, và ca "mã chỉ có trong tiêu đề".**
   - Chỗ: `cong_cu/thu_THONGBAOKM2.js:486-491` (M5d) và `:567-568` (U5).
   - Mình chạy bằng `/tmp/claude-0/s/780317043953/scratchpad/s3/dot_bien_s3.py`, dùng bộ chạy `ban_sao` / `chay` của `viec/THONG-BAO-KM-2/dot_bien.py`. Đối chứng là bài trên HEAD: 61 đạt · 0 hỏng (mình đã chạy lại).
   - **SỐNG:**
     - S3-SV-BO-BIEN-TRAI: bỏ `(^|[^A-Z0-9_-])` ở `server/thong_bao/tinh.js:85`. Khi đó "BIGSALE10" được tính là có SALE10.
     - S3-UI-BO-BIEN-TRAI: bỏ cùng vế đó ở `client/src/pages/ThongBaoKhach/tinh.js:46`.
     - S3-SV-GACH-LA-BIEN: coi `-` và `_` là ranh giới ở `server/thong_bao/tinh.js:85`. Khi đó "SALEVO-2" được tính là có SALEVO.
     - S3-SV-CHI-NOI-DUNG: `server/thong_bao/duLieu.js:36` chỉ xét nội dung. Tin hợp lệ có mã chỉ ở tiêu đề sẽ bị chặn oan mà không bài nào đỏ.
     - S3-UI-CHI-NOI-DUNG: cùng lỗi đó ở `client/.../tinh.js:46`.
   - **BẮT:** S3-SV-CHI-TIEU-DE (M5b), S3-UI-CHI-TIEU-DE, S3-UI-BO-HOA, S3-UI-BO-BIEN-PHAI (đều do U5 bắt).
   - Lý do: M5d chỉ có ca biên PHẢI (e3 "SALEVO2"). Không có ca chuỗi nằm GIỮA, đúng chỗ luật K3 dặn "tiền tố → ca chuỗi nằm GIỮA". Không có ca "phải KHÔNG bị chặn" cho trường hợp mã chỉ ở tiêu đề (K5).
   - Đề xuất ca thêm ở cả M5d và U5:
     - "XSALEVO" → 400 / bị chặn.
     - "SALEVO-2" và "SALEVO_X" → 400.
     - Tiêu đề "Mã SALEVO", nội dung không có mã → 200 / không chặn.
     - Thêm 5 đột biến trên vào `dot_bien.py`.

2. **[NHẸ] K4 — hai nhánh cạnh nhau trả lời ngược nhau cho cùng một tình huống "chỉ khác hoa / thường".**
   - Nhánh mới `server/routes/discount-codes.js:292-293`: chỉ khác hoa / thường thì không tính là đổi tên.
   - Nhánh cũ (điều kiện ngoài ở dòng 281 + nhánh mã bill ở dòng 284-289): vẫn so có phân biệt hoa / thường.
   - Hậu quả: voucher khách mới hoặc mã bill cũ lưu chữ thường, mở form Sửa (form viết hoa) vẫn bị 400 `MA_BILL_KHONG_DOI_TEN`. Đây đúng là chuyện người soát lần 2 đã nêu, mới vá được nửa.
   - Chỉ dính dữ liệu cũ: mọi đường tạo mã đều viết hoa (`signup-codes.js:176,326`, `voucherCode.js:90,98`).
   - Đã kiểm: đổi chữ mã sang chữ hoa KHÔNG làm khách mất voucher. Mọi câu nối mã với ví đều dùng `UPPER()`: `orders.js:718,1302,1545-1546`, `diemKhach.js:43`, `signup-codes.js:475-476`, `maSanSale.js:12`.
   - Cách gọn: đổi điều kiện ngoài ở dòng 281 thành `code.trim().toUpperCase() !== String(existing.code).toUpperCase()`, rồi bỏ điều kiện lặp ở dòng 292.

3. **[NHẸ] K1 — `trang_thai.md:327-328` ghi "chưa có đột biến riêng cho dạng đó — CHƯA KIỂM" cho SB-VOUCHER-CHAN-CA-KHI-GIU-MA.**
   - Mình đã chạy đột biến đó (`/tmp/claude-0/s/780317043953/scratchpad/dot_bien_them.py SB-VOUCHER-CHAN-CA-KHI-GIU-MA`) và nó BẮT ở M4g ("HTTP 400 · V…").
   - Câu trong hồ sơ nói thiếu hơn thực tế, vô hại, nhưng nên sửa thành "BẮT (M4g)".

**NGHI NGỜ:**
- Phép chỉ kiểm "chữ CÓ mã đúng", không kiểm "chữ KHÔNG còn mã cũ".
  - Đường chọn A → "— chọn mã —" → B, hoặc A → đổi chỗ mở → B: `chonMaTin` (`client/.../tinh.js:36-41`) để lại A trong chữ và nút Gửi bị chặn (U5 có khoá).
  - Nhưng khi chủ quán gõ thêm B mà không xoá A thì tin được gửi với cả hai mã.
  - Không lộ gì vì A cũng là mã công khai trong danh sách, nhưng khách có thể gõ mã đã hết hạn. Nên ghi Phát hiện; mình chưa thấy cách vá gọn mà không thêm nguồn sự thật thứ hai.
- "Mã SALE10-15%" bị coi là không có SALE10 (mình đã chạy thử: `coMaTrongChu('SALE10-15%','SALE10')` = false).
  - Hợp lý vì mã được phép chứa `-` (`mo.js:12`), nhưng là chỗ có thể chặn oan nếu chủ quán viết dính dấu gạch.
- Ba cách dựng regex "mã nguyên chữ" lệch nhau:
  - `client/.../tinh.js:33` (thayMa): có thoát ký tự, PHÂN BIỆT hoa / thường, lớp `A-Za-z`.
  - `client/.../tinh.js:46` (thieuMaTrongChu): KHÔNG thoát ký tự, không phân biệt hoa / thường.
  - `server/thong_bao/tinh.js:85`.
  - Hệ quả: chữ có "sale10" (thường) thì chọn mã khác không thay được, nhưng vẫn bị chặn gửi, nên không ra tin sai.
  - Hiện an toàn vì mã luôn qua `MAU_MA`. Không có ca nào so màn quầy với máy chủ trên cùng một bảng chuỗi; một ca như vậy đã bắt được cả lỗi 1 ở hai bên cùng lúc.

**NGHIỆM THU:** 12/16 mục có bằng chứng · mục thiếu: (7) một phần · (13)(14)(15) chờ · (12) yếu.
1. Báo cáo từng tin: R1–R3 ✓
2. Gợi ý hôm nay: G1–G3 ✓
3. Giờ vàng tự gửi: V1–V10 ✓
4. Nhóm khách mới 30 ngày / sinh nhật: N1–N4 ✓
5. Ô "Hiện trên App" + cột + bước 085: U2, M4a–e, M4g ✓
6. `/ma-san-sale` không lộ mã riêng: M1–M3, M7, M4f ✓
7. Khách dùng qua `ma_giam`: không có ca. `ke_hoach.md:47` ghi CHƯA KIỂM; diff không đụng `orders.js` → một phần.
8. Loại "Mã săn sale" bật được: M6 + KM1 G3e ✓
9. Hợp đồng v50: `thu_HOPDONG_KH` ✓
10. B11: X1 + BV-XOA-HOP-TIN ✓
11. Đỏ trước vá: `bang_chung_do.txt:106-121` (gốc 7/35, trước vòng 2 57/4) ✓
12. Đột biến: 65/65 theo hồ sơ, nhưng có thêm 5 đột biến SỐNG (lỗi 1) → yếu
13. `npm test` ở HEAD: chờ
14. `--day-du`: chờ. Đã thấy `client/src` và `client/dist` đổi cùng commit 48c3b795; `index.html` trỏ `index-M0MPCjDr.js`; bundle có chuỗi "Ghi mã".
15. `cong.js chay`: chờ
16. Thử tay 1–3 thao tác: ✓ (`trang_thai.md:51-54`)

Soát bảo mật lần 1–2: đã có trong `trang_thai.md` ✓. Báo cáo 7 mục: chưa có.

**Chi tiết từng mục soát:**
1. **K3:** bài KM2 61/0 trên HEAD (mình chạy lại). U5 chạy thật `chonMaTin` / `thieuMaTrongChu`, nên đột biến SB-SOAN-CU-RONG của người soát lần 2 nay bị bắt. Phần chỉ dò chuỗi còn lại:
   - `/!moThieuMa\(mo\) && !thieuMaTrongChu\(f\);/` trong `SoanTin.jsx` (khoá nối dây nút Gửi).
   - `/chonMaTin\(x, ma\)/` ở U4.
   - Một chú thích chứa đúng chuỗi đó sẽ làm bài xanh oan. Chấp nhận được vì `.jsx` không chạy được trong node. Lỗ chính là lỗi 1.
2. **K4:** phép mới có ở MỌI đường ghi tin:
   - Tạo / sửa tin: `kiemTin`, `duLieu.js:56` → `taoTin:83`, `suaTin:97`.
   - Gửi thử: `duong.js:102`.
   - Luật tự động: `luat/index.js:80`. Gợi ý: `luat/index.js:19`.
   - "Gửi lại" đi qua tạo tin. Lúc tới giờ gửi, `gui.js` chỉ kiểm lại `kiemMo`; chữ không đổi nên đủ.
   - Không luật nào tạo tin `ma:` (`gioVang.js:13` mở `gio_vang`).
   - Màn quầy: nút Gửi (`SoanTin.jsx:64`) và nút Gửi thử (`:169`) cùng dùng `chuDu`.
   - Chỗ chưa xử lý: lỗi 2 (discount-codes.js:281 so với :292).
3. **K5:** các luồng hợp lệ đi qua phép mới đều qua được:
   - Chọn mã thì `{ma}` tự điền; mã viết thường trong chữ (e4); mã dính dấu câu "(SALE10)", "SALE10!", "sale10.", "mãSALE10" → true (mình chạy thử).
   - Mã có `-` ("SALE-10") → true; mã chỉ trong nội dung (M5b) → 200.
   - Tin hẹn cũ có mở `ma:`: không có trên production vì nhánh chưa gộp và `ma:` là chỗ mở mới (`mo.js:47`).
   - Form Sửa voucher gửi lại đúng mã → 200 (M4g g1); voucher cũ chữ thường → 200 (g2).
   - Chưa khoá: mã chỉ trong tiêu đề (lỗi 1). Có thể chặn oan: "SALE10-…" (NGHI NGỜ).
4. **K1:** lỗi 3. Chú thích `server/thong_bao/tinh.js:84` ghi "MAU_MA (A–Z 0–9 _ -)", thật ra `mo.js:12` cho cả a–z; vô hại vì đã đổi chữ hoa.
5. **Đường tiền:** không trường tiền nào lấy theo số màn hình gửi. Cổng mới chỉ là phép kiểm chữ. Đổi hoa / thường mã voucher không đứt nối ví (các câu `UPPER()` ở lỗi 2).
6. **P1:** commit cuối đụng `client/src` (48c3b795) cũng là commit cuối đụng `client/dist`; 7f4d9017 không đụng `src`. Chưa so băm (`--day-du` chờ).
8. **Đơn giản:**
   - Gộp ba regex (NGHI NGỜ 3) thành MỘT hàm phía màn quầy `maNguyenChu(ma)`: có thoát ký tự, cờ `i`, cho cả `thayMa` lẫn `thieuMaTrongChu`; thêm một ca so màn quầy với máy chủ trên cùng bảng chuỗi.
   - Gộp điều kiện ngoài ở `discount-codes.js:281` với dòng 292 (lỗi 2).
   - Phần còn lại gọn, đúng chỗ (`tinh.js` / `duLieu.js` theo LUAT §3).

**CHƯA SOÁT ĐƯỢC:**
- Không chạy `npm test`, `--day-du`, `cong.js chay` (theo dặn), nên chưa so băm dist.
- Không chạy lại trọn `dot_bien.py`; chỉ chạy 10 đột biến của mình qua bộ chạy của nó.
- Không chạy lại `thu_THONGBAOKM1`, `thu_HOPDONG_KH`, `thu_P20`.
- Không xem dữ liệu Turso thật (mã chữ thường).
- Không thử giao diện trên điện thoại.
- Không thử đơn App thật dùng mã săn sale qua `ma_giam`.

**BÀI HỌC:**
- **KHOÁ:** M5d / U5 thêm ca chuỗi nằm GIỮA ("XSALEVO"), ca dấu nối ("SALEVO-2", "SALEVO_X"), ca "mã chỉ trong tiêu đề → 200". Thêm 5 đột biến S3-* vào `dot_bien.py`. Thêm một ca so màn quầy với máy chủ (`thieuMaTrongChu` và `coMaTrongChu`) trên cùng bảng chuỗi.
- **NGUYÊN TẮC (K3, bổ sung):** phép "có X nguyên chữ" là phép so chuỗi hai biên, nên cần ca biên TRÁI, biên PHẢI và ký tự nằm trong lớp chữ của mã. Lời hứa "A HOẶC B" cần mỗi vế một ca "phải qua" riêng. Ở vòng này chỉ biên phải và vế nội dung được khoá.
- **NGUYÊN TẮC (K4):** vá "chỉ khác hoa / thường không phải đổi tên" phải áp cho CẢ điều kiện cha (`discount-codes.js:281`), không chỉ nhánh mới. Hai nhánh cách nhau dưới 12 dòng mà trả lời ngược nhau cho cùng một tình huống.

## Vòng sửa 4 (11.12 — LUAT §6.5: hết 3 vòng soát, lần cuối chỉ còn lỗi NHẸ → sửa trong phiếu, KHÔNG gọi agent soát nữa)
| Lỗi soát lần 3 | Chỗ vá | Ca | Đột biến |
|---|---|---|---|
| 1 thiếu ca biên trái / `-` `_` / vế tiêu đề | code đã đúng — thêm ca: M5e (XSALEVO, SALEVO-2, SALEVO_X → 400; mã chỉ ở tiêu đề → 200) · U6 (MỘT bảng 10 chuỗi chạy qua CẢ màn `thieuMaTrongChu` — tiêu đề và nội dung riêng — LẪN máy chủ `coMaTrongChu`) | M5e, U6 (U6 đỏ trên gốc; xanh trên code trước vòng 4 — chỉ thêm khoá) | VS-MA-BIEN-TRAI-MAY · VS-MA-BIEN-TRAI-MAN · VS-MA-GACH-LA-BIEN-MAY · VS-MA-GACH-LA-BIEN-MAN · VS-MA-CHI-NOI-DUNG-MAY · VS-MA-CHI-NOI-DUNG-MAN — đều BẮT |
| 2 nhánh mã bill còn phân biệt hoa / thường | `routes/discount-codes.js`: điều kiện CHA "đổi mã" so không phân biệt hoa / thường; bỏ điều kiện lặp ở nhánh voucher (một chỗ) | M4g g3 (mã bill cũ chữ thường, form gửi chữ hoa → 200) — đỏ trên 82b1fbc: `HTTP 400 · MA_BILL_KHONG_DOI_TEN` | VS-VOUCHER-HOA-THUONG (neo lại vào điều kiện cha) |
| 3 câu hồ sơ ghi thiếu | sửa câu ở mục "Vòng sửa 2" thành "BẮT ở M4g"; chú thích MAU_MA trong `thong_bao/tinh.js` đúng ("chữ không dấu, số, _ -") | — | — |
Không làm: gộp ba regex phía màn (Phát hiện); chữ còn mã cũ khi gõ thêm mã mới (Phát hiện); "SALE10-15%" (Phát hiện).
SOÁT LẦN CUỐI: chat soát thay

## Bài học (bước 11)
Sự cố của việc này:
- **(a)** `npm test` đỏ hai bài cũ (`thu_KHAPI3` C4b, `thu_KHO2a` E6b): bước 085 thêm cột vào `pos_discount_codes` khi kho chỉ có bảng kho. Bước 026 đã có khuôn
  `coBang` — mình không chép.
- **(b)** Soát lần 1 bắt lỗ NẶNG: đổi tên voucher ví (nguồn ≠ khach_moi) rồi bật hiện App → voucher khách lên cửa công khai. Soát bảo mật lần 1 BỎ SÓT lỗ này.
- **(c)** Chọn mã lần hai chữ lệch mã. Vá kiểu đồng bộ một chiều (lấy mã cũ từ `mo`) sót hai đường → vòng 2 thay bằng MỘT vị từ kiểm lúc gửi. Vòng 3 lại bắt
  thiếu ca biên trái / vế tiêu đề.
- **(d)** Đột biến BV-UI-BAO-CAO sống vì ca U1 dò chữ khớp trong chú thích. Ba đột biến vòng 1 HỎNG neo sau vòng 2 (neo bám chuỗi vừa đổi).
- **(e)** Người gác chặn 30+ lệnh. Gồm:
  - B-PHANTICH: lệnh nối sau `node` / python heredoc; `$'…'`.
  - B-CD-VITRI: `cd` giữa lệnh.
  - B-BIMAT-CHU: chạy bài có cụm bí mật khi chưa commit; heredoc có chữ đó.
  - B-CHUONGTRINH: `xargs`.
  - GIT-TUYCHON: `git -C`.
  - GIT-LENH: `git rev-list`.
  - CC-LA: SendMessage.
  - Xử lý: tách lệnh, commit trước khi chạy, mở agent mới, dùng Edit.
- **(f)** Kho nông làm 3 bài cũ đỏ oan → `git fetch --unshallow` (đúng như AM-THANH-SUA-1).

Xếp ngăn:
- **KHOÁ (đã làm, trong Phạm vi):**
  - (b) M4f + M4g + 2 đột biến.
  - (c) M5d / M5e / U5 / U6 + 13 đột biến.
  - (d) U1 dò đúng lời gọi.
  - (a) do bài cũ `thu_KHAPI3` / `thu_KHO2a` khoá sẵn (đã đỏ thật).
- **KHOÁ (đề xuất, ngoài Phạm vi `kiem_tra_truoc_khi_giao.js`):**
  - Thêm `thu_THONGBAOKM1.js` + `thu_THONGBAOKM2.js` vào nhóm S "bài chạy thật".
  - Hai bài đang nằm ngoài `npm test` / cổng. Ca đỏ: chạy nhóm S trên 0a7061d → KM2 sập thiếu bảng.
- **KHOÁ (đề xuất, ngoài Phạm vi `tu_chay/`):**
  - Bộ đột biến đã báo "HỎNG — khớp 0 lần". Nên cho `kiem_neo.py` (HOC-2b) quét cả `viec/THONG-BAO-KM-2/dot_bien.py` trên HEAD trước khi báo số BẮT.
  - Lý do: vòng 2 làm 3 neo lạc, mình chỉ thấy khi chạy cả bộ.
- **NGUYÊN TẮC (đề xuất `KHUON_LOI.md`, ngoài Phạm vi — file đang 119/120 dòng nên GỘP vào câu sẵn, không thêm dòng):**
  - **K4:** "cổng 'đối tượng X không được Y' mà X ĐỔI TÊN được → chặn theo danh tính, không theo chữ; mọi vị từ cùng nghĩa trong một file phải là một
    biểu thức". Ví dụ: (b), và vòng 4 (nhánh cha so hoa / thường khác nhánh con 12 dòng).
    → gộp vào gạch "cổng 'bắt buộc có X' kiểm CÙNG biểu thức…".
  - **K4:** "vá 'hai nguồn sự thật' bằng đồng bộ một chiều phải liệt kê MỌI đường đổi nguồn — không thì thay bằng MỘT vị từ kiểm lúc gửi". Ví dụ: (c).
  - **K3:** "phép 'có X nguyên chữ' cần ca biên TRÁI + PHẢI + ký tự trong lớp chữ; lời hứa 'A HOẶC B' mỗi vế một ca phải qua". Ví dụ: (c) vòng 3.
    → gộp vào gạch "tiền tố → ca chuỗi nằm GIỮA".
  - **K6:** "bước nâng cấp đụng bảng không do chính nó tạo → `coBang` như 026". Ví dụ: (a).
- **BỎ:**
  - (f) môi trường kho nông — đã có tiền lệ, làm theo.
  - (e) lệnh bị chặn — người gác làm đúng việc, không lỗ mới.
- **Dọn:** không đề xuất xoá lời dặn nào lần này.

## Kiểm cuối (đứng ở 8555d72, cây sạch; code cuối ở 86a9a6a)
- `npm test -- --day-du` (ở 86a9a6a): PASS 222 · FAIL 0 · CẢNH BÁO 2 — "dist đã commit KHỚP với src".
- `node cong_cu/thu_THONGBAOKM2.js`: 63 đạt · 0 hỏng. `thu_THONGBAOKM1.js`: 176 / 0. `thu_HOPDONG_KH.js`: 213 / 0.
- `python3 viec/THONG-BAO-KM-2/dot_bien.py`: 71/71 BẮT, đối chứng 63 đạt · 0 hỏng.

## Cổng (`node tu_chay/cong.js chay . 0a7061d^ HEAD viec/THONG-BAO-KM-2`)
✓ CỔNG CHẠY ĐẠT
- Kèm hai CẢNH BÁO A16 (không chặn):
  - `thu_HOPDONG_KH` trên gốc in 210 ca ≠ 213;
  - `thu_THONGBAOKM2` trên gốc in 43 ca ≠ 63.
- Giải thích: trên gốc chưa có cột / bảng / route mới nên khối ca ném lỗi và dừng sớm. Bài vẫn ĐỎ trên gốc, đúng như `bang_chung_do.txt`.

## Nghiệm thu — đếm từng mục (bài `cong_cu/thu_THONGBAOKM2.js`, khối ca theo chữ đầu)
1. Báo cáo theo từng tin (số máy, số mở, %) → khối R (R1–R3); `duLieu.js:126 baoCao`; màn `ThongBaoKhach/index.jsx`, ca U.
2. Gợi ý hôm nay → khối G; `luat/index.js:25 goiY`.
3. Giờ vàng tự gửi khi bắt đầu (B10, `luat/gioVang.js`) → khối V (gửi một lần, không gửi khi tắt Giờ vàng / tắt loại / tắt luật); `luat/index.js:73 chayTuDong`.
4. Nhóm khách mới 30 ngày / sinh nhật trong tháng → khối N; `nhomKhach.js:38-41`.
5. Mã săn sale:
   - ô "Hiện trên App" + cột `hien_app` (bước 085, số TẠM) → khối M (M1–M3) + ca U;
   - `GET /api/kh/ma-san-sale` không lộ mã riêng, không lộ số lượt người khác → M4, M4b–M4g;
   - dùng qua `ma_giam` → máy chủ kiểm như mã thường (xem CHƯA KIỂM);
   - loại tin "Mã săn sale" bật được, mã phải nằm trong chữ → M5, M5b–M5e;
   - hợp đồng v50 → `thu_HOPDONG_KH.js` 213 / 0.
6. B11 xoá tài khoản xoá `tb_km_nhan` cùng giao dịch → khối X; `xoaTaiKhoan.js:255-257`.
7. Bài thử đỏ trước → `bang_chung_do.txt`. Đột biến từng vế → 71/71. `npm test` + build + `--day-du` → 222 / 0. `cong.js chay` → ĐẠT. Thử tay → mục "Thử tay" (3 thao tác).

Đủ 7/7 mục, mỗi mục có bằng chứng.

## Báo cáo 7 mục
```
VIỆC:        THONG-BAO-KM-2 — bước 3–4 của thông báo ưu đãi + mã săn sale + B11 (phần còn lại THONG-BAO-KM-1)
ĐÃ SỬA:      server/routes/kh/index.js:273 — GET /api/kh/ma-san-sale (không token, chung trần /menu, trả {ma, mo_ta, het_han, con_luot})
             server/thong_bao/maSanSale.js — LA_MA_RIENG / DANG_HIEN / dsMa / loiHienApp (một chỗ cho "mã nào được hiện")
             server/routes/discount-codes.js:220, 281-294, 308 — ô hien_app; chặn hiện mã riêng; chặn đổi tên voucher đang nằm trong ví (VOUCHER_KHONG_DOI_TEN), so không phân biệt hoa / thường
             server/thong_bao/duLieu.js:36 — MA_KHONG_CO_TRONG_CHU; :126 baoCao theo từng tin
             server/thong_bao/luat/{index,gioVang,lauChuaGhe,monMoi}.js — gợi ý hôm nay, luật tự gửi, Giờ vàng tự gửi
             server/thong_bao/{gui,duong,mo,nhomKhach,tinh,hangSo}.js — tin tự động, nhóm moi_30 / sinh_nhat_thang, mở 'ma:'
             server/utils/xoaTaiKhoan.js:255-257 — B11 xoá tb_km_nhan cùng giao dịch với tb_thiet_bi
             server/routes/backup.js — tb_km_luat vào sao lưu / xuất
             server/nang_cap/085_thong_bao_km_2.js — hien_app (coBang), tu_dong + UNIQUE, tb_km_luat, bật loại ma_san_sale (sao lưu trước)
             client/src/pages/ThongBaoKhach/{index.jsx,SoanTin.jsx,tinh.js}, DiscountCodes.jsx + client/dist — màn báo cáo, gợi ý, luật, chọn mã, ô Hiện trên App
             HOP_DONG_API_KH.md — PHIEN_BAN 50 (TẠM)
BÀI THỬ:     thu_THONGBAOKM2.js trên gốc → ĐỎ 7 đạt · 36 hỏng (dừng sớm vì thiếu bảng / cột); trước vòng 4 → 62 / 1 (M4g g3); HEAD → XANH 63 / 0.
             thu_HOPDONG_KH trên gốc đỏ (thiếu /ma-san-sale) → 213 / 0. Đột biến 71/71 BẮT, đối chứng xanh.
ĐÃ RÀ K4:    "tb_thiet_bi" trong xoaTaiKhoan.js → 1 vòng xoá, tb_km_nhan đã gộp vào.
             "UPPER(code)" / ".toUpperCase()" trong discount-codes.js PUT → 2 nhánh (mã bill, ví) gộp chung một điều kiện cha.
             "coMaTrongChu" / "thieuMaTrongChu" → máy chủ + màn cùng regex.
             "pos_discount_codes" trong 085 → 1 chỗ đụng, có coBang.
CHƯA KIỂM:   - Đơn App dùng mã săn sale qua ma_giam: không có ca riêng (dựa vào đường mã thường sẵn có, không đổi).
             - thu_SAOLUU2 không chạy trong lượt này.
             - Ca X2 xanh cả trên gốc.
             - Giao diện chưa thử trên điện thoại — chờ chủ quán thử 3 thao tác.
             - Dữ liệu Turso thật chưa chạy bước 085; voucher đã đổi tên TRƯỚC bản này vẫn có thể lệch (ghi Phát hiện).
             - VƯỢT NGÂN SÁCH: code server + client/src +503 / −43 (ngân sách ~350); thử cong_cu +662 (ngân sách ~400) — do 3 vòng soát thêm ca và chặn.
             - thu_THONGBAOKM1 / KM2 nằm ngoài npm test và cổng (đề xuất ở Bài học).
GIT:         8555d72 THONG-BAO-KM-2: trạng thái — soát lần 3 (nguyên văn), vòng sửa 4, đột biến 71/71, bằng chứng đỏ vòng 4, bài học
             86a9a6a THONG-BAO-KM-2 vòng sửa 4: điều kiện đổi mã không phân biệt hoa / thường cho CẢ nhánh mã bill (gộp một chỗ); …
BÀI HỌC:     KHOÁ 6 (4 đã làm trong Phạm vi + 2 đề xuất ngoài Phạm vi) · NGUYÊN TẮC 4 (đề xuất KHUON_LOI.md, gộp vào câu sẵn) · BỎ 2 — chi tiết ở ## Bài học
```

HEAD ĐÃ KIỂM: 8555d72

## Chat POS bàn 50 — ghép nối đuôi + gộp (11.12)
- Bước 085 → **086**; hợp đồng v50 → **v53**; ghép discount-codes với nhật ký Cài đặt (NHATKY-CAIDAT-1).
- Phát hiện: bộ kiểm báo thêm 1 cảnh báo "chú thích trỏ số dòng cứng" ở cong_cu/thu_THONGBAOKM2.js (chú thích V6 có giờ 21:00–08:00) — cảnh báo, không đỏ; làm sau.
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 6e7dcf03
