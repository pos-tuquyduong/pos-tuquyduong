# COMBO-1c — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh `viec/COMBO-1c`, cây sạch. HEAD = `ee35a16`, FETCH_HEAD = `ee35a16` (bằng nhau, không phải kéo).
- `git log --oneline -3`:
```
ee35a16 Merge branch 'viec/COMBO-1b' into viec/COMBO-1c
26189f2 Merge remote-tracking branch 'origin/main' into viec/COMBO-1b
4d8c9e7 Merge pull request #280 from pos-tuquyduong/viec/LICH-HO-2
```
- Commit phiếu: `225ad13 PHIEU: COMBO-1c`.

## Nhật ký
- Bước 1–3 xong; agent phụ soát kế hoạch → 9 điểm bổ sung (ke_hoach.md mục 7).
- Đo code CHƯA sửa: `node cong_cu/khop/chay.js` 45 đơn · 15962 phép · 228 chỗ hỏng (có TRƯỚC việc này — ke_hoach.md mục 1); `thu_KHOPTIEN1` 106 đạt · 0 hỏng.
- Người gác chặn: `[GIT-LENH]` ls-remote và `[GIT-KEO]` fetch nhánh khác → không đọc được nhánh song song KHACH-TQ-1 / DONVI-1b (ghi Phát hiện); `[CC-LA]` công cụ bộ nhớ → làm không cần.
- Bước 4–5: bài thử đỏ trên gốc (`bang_chung_do.txt`), code xanh; phá thử 48/48 BẮT (sau bốn vòng sửa: 56/56).
- Người gác chặn thêm (đều làm theo hướng dẫn, không lách): `[B-MANOI]` lệnh heredoc nhắc tên file được bảo vệ · `[B-PHANTICH]` lệnh chạy script phải đứng một mình ·
  `[SED-I]` sed -i · `[B-BIMAT-CHU]` chạy bài thử chưa commit có cụm bí mật · `[B-CHUONGTRINH]` nproc / sh -c / xargs / env · `[B-CD-VITRI]` cd … ;
- `[CC-LA]` nhắn tiếp người soát lần 1 (SendMessage) bị chặn → lần 2 giao người soát mới.
- Lộ thêm khi dựng danh sách trắng: câu trả lời chốt đơn ở quầy (`orders.js`) mang nguyên `combo_ct` (cấu hình combo: % hạng từng hạng, giá lẻ). Đã bỏ khỏi câu trả lời (ca B1a3).

## Phép tính đã so (C2) — số TÍNH TAY = trọng tài = máy chủ ở mọi nơi, 0 lệch
Mỗi dòng là một đơn cố định trong `cong_cu/khop/don_co_dinh.js`; cột "tay" viết sẵn trong file (`tay: [...]`), cột "máy chủ" là số ĐỌC LẠI từ đơn đã ghi (điểm: hoá đơn máy chủ). `chay.js` so thêm: giỏ, phiên thu, màn khách, đơn, từng
dòng hàng, hoá đơn, tờ in, sổ ví, sổ điểm, Báo cáo ngày + sản phẩm, thực thu (Đối soát), báo giá / đặt / danh sách / chi tiết đơn App. Lệnh: `node cong_cu/khop/chay.js --chi CB` → 21 đơn · 10270 phép · 0 hỏng.
Combo mẫu: K1 59.000 = 33.310 + 25.690 · K2 59.000 (35.000 / 25.000 / 10.000) = 29.501 + 21.071 + 8.428 · K3 61.000 = 34.440 + 26.560 · K4 75.001 (hai ô bằng giá) = 37.501 + 37.500.

| Đơn | Nơi đặt | Tình huống | Tạm tính: tay | máy chủ | Tổng: tay | máy chủ | Điểm: tay | máy chủ | |
|---|---|---|---|---|---|---|---|---|---|
| CB01 | quầy | combo trơn, mọi ô mặc định, khách không hạng | 59.000 | 59.000 | 59.000 | 59.000 | 5 | 5 | khớp |
| CB01 | App | combo trơn, mọi ô mặc định, khách không hạng | 59.000 | 59.000 | 59.000 | 59.000 | 5 | 5 | khớp |
| CB02 | quầy | combo số lượng 3, vãng lai ở quầy | 177.000 | 177.000 | 177.000 | 177.000 | 17 | 0 ghi ngay · hứa 51 ở mã bill (17 × hệ số 3 đơn đầu) | khớp |
| CB03 | quầy | món đổi có chênh (cỡ L, bánh khác) + topping trong combo × 2, hạng Vàng 5 % riêng | 181.500 | 181.500 | 172.024 | 172.024 | 17 | 17 | khớp |
| CB03 | App | món đổi có chênh (cỡ L, bánh khác) + topping trong combo × 2, hạng Vàng 5 % riêng | 181.500 | 181.500 | 172.024 | 172.024 | 17 | 17 | khớp |
| CB04 | quầy | hai combo khác nhau + món lẻ có topping, hạng Kim Cương | 267.500 | 267.500 | 249.204 | 249.204 | 24 | 24 | khớp |
| CB04 | App | hai combo khác nhau + món lẻ có topping, hạng Kim Cương | 267.500 | 267.500 | 249.204 | 249.204 | 24 | 24 | khớp |
| CB05 | quầy | hai dòng CÙNG combo khác lựa chọn | 220.500 | 220.500 | 209.473 | 209.473 | 20 | 20 | khớp |
| CB05 | App | hai dòng CÙNG combo khác lựa chọn | 220.500 | 220.500 | 209.473 | 209.473 | 20 | 20 | khớp |
| CB06 | quầy | % riêng của combo (Kim Cương 8 %) cạnh món lẻ 15 %, làm tròn từng ly | 291.750 | 291.750 | 260.376 | 260.376 | 26 | 26 | khớp |
| CB06 | App | % riêng của combo (Kim Cương 8 %) cạnh món lẻ 15 %, làm tròn từng ly | 291.750 | 291.750 | 260.376 | 260.376 | 26 | 26 | khớp |
| CB07 | quầy | combo TẮT cộng hạng: khách Vàng trả đủ giá combo, topping bên trong vẫn 7 % | 93.500 | 93.500 | 91.085 | 91.085 | 9 | 9 | khớp |
| CB07 | App | combo TẮT cộng hạng: khách Vàng trả đủ giá combo, topping bên trong vẫn 7 % | 93.500 | 93.500 | 91.085 | 91.085 | 9 | 9 | khớp |
| CB08 | quầy | combo tắt điểm lẫn món lẻ có điểm (A × 2) | 151.500 | 151.500 | 151.500 | 151.500 | 16 | 16 | khớp |
| CB08 | App | combo tắt điểm lẫn món lẻ có điểm (A × 2) | 151.500 | 151.500 | 151.500 | 151.500 | 16 | 16 | khớp |
| CB09 | quầy | voucher tiền 10.000đ trên combo + món lẻ | 88.500 | 88.500 | 73.484 | 73.484 | 7 | 7 | khớp |
| CB09 | App | voucher tiền 10.000đ trên combo + món lẻ | 88.500 | 88.500 | 73.484 | 73.484 | 7 | 7 | khớp |
| CB10 | App | mã 10 % với combo: quầy CHẶN, App tự gỡ mã và tính đúng tổng | 97.250 | 97.250 | 97.250 | 97.250 | 9 | 9 | khớp |
| CB11 | quầy | trong Giờ vàng: món lẻ giảm 20 %, combo giữ giá, hạng cả đơn tắt | 156.250 | 156.250 | 148.600 | 148.600 | 0 | 0 | khớp |
| CB11 | App | trong Giờ vàng: món lẻ giảm 20 %, combo giữ giá, hạng cả đơn tắt | 156.250 | 156.250 | 148.600 | 148.600 | 0 | 0 | khớp |
| CB11b | quầy | món của combo đang Giờ vàng nhưng giỏ CHỈ có combo: không Giờ vàng, hạng riêng vẫn áp | 59.000 | 59.000 | 56.049 | 56.049 | 5 | 5 | khớp |
| CB11b | App | món của combo đang Giờ vàng nhưng giỏ CHỈ có combo: không Giờ vàng, hạng riêng vẫn áp | 59.000 | 59.000 | 56.049 | 56.049 | 5 | 5 | khớp |
| CB12 | quầy | trả hết bằng tài khoản | 142.500 | 142.500 | 135.374 | 135.374 | 13 | 13 | khớp |
| CB12 | App | trả hết bằng tài khoản | 142.500 | 142.500 | 135.374 | 135.374 | 13 | 13 | khớp |
| CB13 | quầy | tài khoản một phần + QR phần còn | 118.000 | 118.000 | 118.000 | 118.000 | 11 | 11 | khớp |
| CB13 | App | tài khoản một phần + QR phần còn | 118.000 | 118.000 | 118.000 | 118.000 | 11 | 11 | khớp |
| CB14 | App | App giao hàng có phí 23.000đ | 64.000 | 64.000 | 81.530 | 81.530 | 5 | 5 | khớp |
| CB15 | quầy | giá chia KHÔNG hết: 59.000 cho 35.000 / 25.000 / 10.000, đổi món +4.000 | 122.000 | 122.000 | 122.000 | 122.000 | 12 | 12 | khớp |
| CB15 | App | giá chia KHÔNG hết: 59.000 cho 35.000 / 25.000 / 10.000, đổi món +4.000 | 122.000 | 122.000 | 122.000 | 122.000 | 12 | 12 | khớp |
| CB16 | quầy | hai ô bằng giá lẻ (75.001 cho 45.000 + 45.000): đồng lẻ vào ô đứng trước | 225.003 | 225.003 | 209.253 | 209.253 | 20 | 20 | khớp |
| CB16 | App | hai ô bằng giá lẻ (75.001 cho 45.000 + 45.000): đồng lẻ vào ô đứng trước | 225.003 | 225.003 | 209.253 | 209.253 | 20 | 20 | khớp |
| CB17 | quầy | đợt 15 % "+ Hạng" món C: món lẻ vào đợt, món C trong combo KHÔNG | 147.500 | 147.500 | 126.009 | 126.009 | 12 | 12 | khớp |
| CB17 | App | đợt 15 % "+ Hạng" món C: món lẻ vào đợt, món C trong combo KHÔNG | 147.500 | 147.500 | 126.009 | 126.009 | 12 | 12 | khớp |
| CB18 | App | combo tắt voucher (K4) + voucher tiền: quầy CHẶN, App tự gỡ | 104.501 | 104.501 | 104.501 | 104.501 | 10 | 10 | khớp |
| CB19 | quầy | bán combo rồi HUỶ (ví 30.000đ + tiền mặt, khách đưa dư 200.000đ): tiền về tài khoản, điểm thu lại | 147.500 | 147.500 | 147.500 | 147.500 | 14 | 14 | khớp |
| CB20 | quầy | bán combo rồi HOÀN 60.000đ vào tài khoản | 118.000 | 118.000 | 118.000 | 118.000 | 11 | 11 | khớp |
Đơn chỉ có dòng App (CB10, CB18): ở quầy máy chủ CHẶN đúng luật (mã / voucher không dùng được với combo), nên không có đơn quầy để so.

Ngẫu nhiên (C3), cần `--combo` để sinh combo; chạy lại bằng đúng hạt giống:
- `node cong_cu/khop/chay.js --combo --so 250 --hat 7` → 73965 phép · 4 hỏng; `--hat 8` → 74211 phép · 8 hỏng (tổng 500 đơn). Đã truy từng dòng, 0 dòng do combo: 11 dòng "điểm hiện ở giỏ thấp hơn điểm ghi
  sổ khi khách đang có quà chưa dùng" (báo giá trừ sẵn quà — thiết kế v67, đơn không combo cũng vậy), 1 dòng bất biến I20 của giả lập không trừ đợt ưu đãi (Phát hiện 3).
- Hạt lạ do người soát lần 2 chọn: `--combo --so 120 --hat 4321` → 34505 phép · 4 hỏng, cùng hai loại trên (3 dòng "Trả lại khách" ở S055 là bộ sinh đơn sai, đã sửa — ca C3c).
- `node cong_cu/khop/chay.js` trọn 66 đơn cố định → 26211 phép · 228 hỏng = ĐÚNG 228 dòng đo trước khi làm, đều ở đơn không combo (Phát hiện 2).

## Ảnh hưởng (LUẬT §9) — đã rà bằng grep `combo_so`, `mon_tom`, `gomTopping`, `dungHoaDon`, `pos_order_items`
**ĐỔI (chỉ khi đơn / quán có combo):** `/menu` thêm khoá `combo` · báo giá, đặt, danh sách, chi tiết đơn và bill App · đơn App chờ ở quầy · đơn giao · bill chờ thu · lịch sử đơn ở thẻ khách · báo sự cố (món
trong combo bị chặn) · hàng hỏng khi huỷ đơn giao (không gộp món combo với món lẻ cùng mã) · câu trả lời `POST /orders` bỏ `combo_ct`.
**GIỮ NGUYÊN, có ca khoá:** `/menu` bỏ `combo` ra giống từng byte (A2a) · `/chuong-trinh` (A2b) · báo giá, chi tiết đơn không combo (C5b, C5b2) · băm giỏ App cũ — khoá gửi đang sống (C5b3) · thẻ khách đơn không combo (B7c2) ·
phép cộng của App cũ (B5d) · thẻ hạng, ví, trả một phần + QR (B4c–B4c3) · đền món lẻ (B8b).
**KHÔNG đụng:** cách chia giá, hạng, điểm, voucher, mã của COMBO-1a; `giuCho.js`; đường đơn sàn; cấu trúc CSDL.
Lệch so với phiếu: `customers-v2.js` có sửa 2 dòng (một câu SELECT + một require) — đường `lich su don` của thẻ khách, ngoài phần tab Khách. Không đọc được nhánh KHACH-TQ-1 để đối chiếu → chat xem khi ghép.

- **Bổ sung 26.12 (chờ mở khoá):** ĐỔI: số điểm trừ khi ĐỀN món lẻ trùng mã với món trong combo của cùng đơn, và phép tự kiểm I8 cho đúng các đơn đó. GIỮ NGUYÊN (có ca): đơn không combo (C4f9), combo bật điểm + món lẻ bật
  (C4f8) / tắt (C4f7, C4f7b), hoàn cả đơn (C4b). Năm nơi gọi `truDiemHoan`: damages.js, hoan/duLieu.js, refunds.js, packages.js, signup-codes.js — không đổi lời gọi. Điểm ĐÃ trừ thiếu ở đơn cũ không tự sửa lại.

## Chỗ vá → đột biến (`python3 viec/COMBO-1c/dot_bien.py`, đối chứng XANH) — 56 đột biến · BẮT 56 · SỐNG 0 · HỎNG 0 · LẠC 0
| Chỗ vá | Đột biến |
|---|---|
| `chuong-trinh.js` dsComboApp + `/menu` | BV-A-MENU · BV-A-KENH · VS-A-LO-CAU-HINH · VS-A-MAT-CHENH · VS-A-GIA-HANG-GOP · BV-A-HET-HANG · VS-A-NGUNG-GIU · VS-A-DATA-LAN · BV-A-HET-HANG-GIA · BV-A-MUA-KEM |
| `donApp.js` đọc giỏ, kho, mã, khoá gửi | VS-B-MON-NHOM-AN · VS-B-LE-NHOM-AN · VS-B-TRANG · VS-B-KHO-MON · VS-B-KHO-TOPPING · VS-B-KHO-SUAT · BV-B-MA-GO · BV-B-BAM · VS-B-BAM-LUON · BV-B-LY-DO · VS-B-LY-DO-TEN · VS-B-GIU-MA |
| `donApp.js` báo giá một dòng | VS-B-THIEU-TOPPING · VS-B-GHEP-DAU · BV-B-LE-LAN |
| `orders.js` bỏ `combo_ct` | BV-B-LO-COMBO-CT |
| `donApp.js` đọc lại đơn, danh sách | BV-B5-DOC-DON · VS-B5-SO-MON · VS-B5-MON-DAU · VS-B5-CHENH-NAY · BV-B7-NGUOI-PHA |
| `dongHoaDon.js` bill App | BV-B5-GOM · VS-B5-NHAN-LECH · BV-B5-NHAN-COMBO |
| `giaoHang.js` + `combo.js` gomDongCombo | BV-B7-GIAO · VS-B7-SO-LY · VS-B7-TEN-CHUNG · BV-B7-BO-DI |
| `customers-v2.js` + `donQuay.js` | BV-B7-THE · VS-B7-THE-LAP |
| `don-mo-rong.js` | BV-B7-CHO-THU · VS-B7-LO-KHOA |
| `damages.js` | BV-B8-CHAN · VS-B8-CO · BV-B8-MON · BV-B8-TRAN |
| Lưới tính tiền (code 1a không đổi + trọng tài) | VS-C-TIEN-DU-O-DAU · VS-C-TIEN-LAM-TRON · VS-C-HANG-CHUNG · VS-C-DIEM-TAT · VS-C-TRONG-TAI-CUOI · VS-C-TRONG-TAI-DONG · VS-C-SINH-DUA |
| `client/src/pages/BanHang/combo.js` tienDong (`gia_ct`) | BV-GIA-CT |
| `thu_CT1b.js` ca K8 (code form không đổi) | BV-K8-MON · VS-K8-NUT |

Bổ sung 26.12 — 7 đột biến, chạy trên bản sao đã sửa: BẮT 7 (chưa chạy được trong kho vì code chưa sửa). Tổng danh sách nay 63.
- `diemThat.js` bỏ dòng combo khi gom theo mã → `BV-DIEM-COMBO` (bỏ lọc), `VS-DIEM-THIEU-COT` (lọc mà quên đọc cột), `VS-DIEM-BO-CA-MA` (bỏ cả dòng lẻ cùng mã), `VS-DIEM-BO-TOPPING` (quên topping của ly lẻ).
- `bat_bien.js` I8 → `BV-I8-DEN-TAT`, `BV-I8-DEN-THEM`, `VS-I8-BO-CA-DEN`.

## Câu hỏi — bổ sung 26.12 (sửa trừ điểm): CHỜ PHIẾU GHI THÊM 2 FILE
Chủ quán dán bổ sung phạm vi: `server/utils/diemThat.js` (sửa Phát hiện 1). Ca thử + đột biến đã xong và đã đẩy; CODE CHƯA SỬA ĐƯỢC trong kho vì hai điều:
1. Người gác không cho máy sửa file phiếu (G1) và chỉ mở khoá file nằm trong danh sách ngay dưới tiêu đề `## Phạm vi` (G5) — ghi ở cuối phiếu không mở được.
2. Cần thêm một file nữa: `cong_cu/gia_lap/bat_bien.js`. Phép I8 trong đó tự tính lại điểm mỗi đơn và có CÙNG lỗi (gom món lẻ với món trong combo theo mã; K4). Màn Đối soát và phép kiểm
   khi khôi phục sao lưu dùng chính phép này. Chỉ sửa `diemThat.js` → điểm đúng (0) nhưng I8 đòi 10 → Đối soát đỏ, và khôi phục sao lưu bị từ chối `KHOI_PHUC_SO_LECH` (đo được ở C4d2 / C4e / C5a).
   Code hiện tại cũng đã bị như vậy: chỉ cần một đơn dạng này là C5a đỏ (4 điểm ≠ 10).
**Cần:** thêm hai dòng `- server/utils/diemThat.js` và `- cong_cu/gia_lap/bat_bien.js` vào danh sách `## Phạm vi`.

Bản sửa đã thử trên BẢN SAO ở thư mục nháp (không phải trong kho):
```
diemThat.js  tienHoanTinhDiem: SELECT … gia_ct, combo_so
             for (const ly of dong.filter((x) => x.dong_cha_id == null && x.combo_so == null)) {
bat_bien.js  I8, câu ctMon: + SUM(name = 'pos_order_items' AND sql LIKE '%combo_so%') AS cb
             const chiLe = (b) => (so(ctMon.cb) ? ` AND ${b}.combo_so IS NULL` : '');
             den_tat:  … AND i.tich_diem = 0${chiLe('i')})
             den_them: WHERE ly.dong_cha_id IS NULL${chiLe('ly')} GROUP BY …
```
Kết quả trên bản sao: thu_COMBO1c 150 · 0 (trong kho, chưa sửa: 138 · 12) · 7 / 7 đột biến mới BẮT · khớp `--chi CB` 21 đơn, 10270 phép, 0 hỏng (chạy khi mới sửa diemThat.js) · giả lập quầy 35 kịch bản ĐẠT.
Xanh trên bản sao có CẢ HAI chỗ sửa: COMBO1a, COMBO1b, KHOPTIEN2, gia_lap, DOISOAT1, DOISOATNHANH, DOISOATXULY1, KHOIPHUC1, KHOIPHUC1b, DIEMMON1, DIEMTHAT1, DIEMHESO2, DIEMHESO3, TOPPING1, HOANTIEN2, NAP1, GOI1, HUY1,
P24, P2223, KENH1b, LAMTRON1b, DONTHU2, VOUCHER2, CT1b, DOIDIEM1, GIOVN1, TANGTAY1, KHTHE1, HANG1, CHONGTRUNG1. Xanh khi mới sửa diemThat.js: KHOPTIEN1, P20, P21, P26a, P26b, P26c, SUATIEN1, VIQUA2, GIOITHIEU1, KHNAP1, GIAO1,
BH2, KENH1a, KHO3a, TIENTHUA2, UUDAI1, QUAYUI1. Đỏ SẴN, cùng số ca hỏng với bản chưa sửa: COLY1 (1), QUATANG1 (4), GIAMDOT1 (15), HOANTIEN2b (13), VIQUA1 (2). SEPAY1: 78 · 0 trong kho; trên bản sao đỏ 4 ca chỉ vì thiếu file hướng dẫn.
Cổng lần trước (`HEAD ĐÃ KIỂM` cuối file) đã CŨ: bài thử đổi sau SHA đó. Chat ghép main rồi chạy lại cổng.

## Phát hiện (ngoài phạm vi — không sửa)
1. **NẶNG (điểm), CÓ TỪ TRƯỚC — cần một việc nhỏ:** `server/utils/diemThat.js` `tienHoanTinhDiem` gom theo `product_code`, không đọc `combo_so`. Đơn vừa có món X trong combo TẮT điểm vừa có X bán lẻ:
   đền X lẻ thì trừ THIẾU điểm. Số đo (người soát chạy, bản gốc cũng y hệt): combo tắt điểm 200.000 (Trà A + Bánh B) + 4 Bánh B lẻ × 25.000 → +10 điểm; đền cả 4 bánh lẻ 100.000 → khách còn 4 điểm, đúng phải 0.
   **26.12: chủ quán cho sửa — ca C4f… + 7 đột biến đã có, code chờ phiếu mở khoá (`## Câu hỏi` ở trên).** Cách sửa: câu SELECT thêm `combo_so`, bỏ dòng có `combo_so` khi dựng `theoMa` (món trong combo không đền riêng được); ca thử = đơn trên + đối chứng đơn chỉ có 4 bánh lẻ. File ngoài Phạm vi nên chưa sửa.
2. 228 dòng lệch có sẵn của bộ khớp tiền ở đơn KHÔNG combo: trọng tài còn làm tròn hạng theo dòng (luật mới: từng ly — SUA-TIEN-1 Q4), món App còn chờ giá sau giảm (v67 trả giá gốc), bill Giờ vàng (P16). Đơn combo đã theo luật mới;
   đề xuất một việc nhỏ bật luật mới cho mọi đơn của trọng tài.
3. Bất biến I20 (`cong_cu/gia_lap/bat_bien.js`) không trừ giảm của đợt ưu đãi → báo oan khi đơn có đợt + voucher.
4. Điểm hiện ở giỏ thấp hơn điểm ghi sổ khi khách đang có quà mà không dùng (báo giá trừ sẵn quà, v67) — có từ trước, ở mọi đơn.
5. Không đọc được nhánh KHACH-TQ-1 / DONVI-1b (người gác chặn) → chat rà xung đột khi ghép.
6. Combo giá thấp tới mức một ô chia ra 0đ (vd combo 1.000đ gồm món 35.000đ và món 1đ): `/menu` vẫn ghi còn bán, đặt thì bị `COMBO_KHONG_HOP_LE`. Đọc code, chưa chạy; giá thật không chạm tới, không mất tiền.
7. `thu_COMBO1a.js`, `thu_COMBO1b.js` chưa từng nằm trong `npm test` → đã đưa vào cùng `thu_COMBO1c.js`.
8. Bộ sinh đơn ngẫu nhiên KHÔNG combo còn báo oan "Trả lại khách" khi tài khoản đủ trả cả đơn mà vẫn nhập tiền khách đưa (3 đơn / 500, hạt 4321) — có từ KHOP-TIEN-1. Sửa sẽ đổi đơn của mọi hạt cũ → để việc riêng, làm cùng Phát hiện 2.
9. `viec/CT-1b/dot_bien.py` đột biến BV-CT-FORM-MIEN-CO-MON-TAT neo vào chuỗi đã đổi từ COMBO-1b → lạc. Ca K8 nay có BV-K8-MON của việc này canh thay.
10. `thu_CT1a` K5g chỉ dò chữ trong 3 file; đường đặt đơn App nay đọc bảng chương trình QUA `utils/combo.js` (chỉ để đổi mã combo ra số), không áp giá — K5f vẫn thử bằng đơn thật.

- **NGHI NGỜ (đọc code 26.12, CHƯA chạy ca nào):** I8 trong `bat_bien.js` tính `den_tat` theo mã của dòng LY nên không trừ phần topping TẮT điểm; `diemThat.js` thì có. Đơn thường (không combo) có ly kèm topping tắt điểm, đền MỘT PHẦN
  → hai bên có thể lệch vài điểm → Đối soát đỏ oan. Có từ trước, không thuộc bổ sung này.

## Soát độc lập — lần 1 (nguyên văn, chỉ hạ bậc tiêu đề)
KHÔNG ĐẠT (HEAD b7fb45a)

Tôi không tìm ra lỗi tiền nào do nhánh này gây ra. Chưa đạt vì ba lý do:
- Một lỗi trừ thiếu điểm NẶNG, có từ trước và nằm ngoài Phạm vi, nhưng hồ sơ ghi như chưa chạm tới được.
- Hai chỗ `/menu` trả sai cho App và một câu sai trong hợp đồng v74. Nên sửa trước khi gửi App KH.
- Dòng nghiệm thu `--day-du` + `cong.js` chưa có kết quả.

#### LỖI TÌM ĐƯỢC

**1. `server/utils/diemThat.js:127-153` (`tienHoanTinhDiem`): trừ THIẾU điểm khi đền món lẻ — NẶNG (điểm), CÓ TỪ TRƯỚC, ngoài Phạm vi — K4 + K1**
- Nguyên nhân: hàm gom theo `product_code`, câu SELECT không đọc `combo_so`.
- Kịch bản đã chạy: đơn có 1 combo TẮT điểm giá 200.000 (Trà A + Bánh B) và 4 Bánh B lẻ × 25.000. Khách được 10 điểm. Đền cả 4 bánh lẻ qua `/damages` = 100.000đ → khách còn 4 điểm, đúng ra phải 0.
- Đối chứng: đơn chỉ có 4 bánh lẻ, đền 100.000 → 10 điểm về 0.
- Bản gốc `goc/` ra y hệt (10 → 4), nên nhánh không gây ra. Nhưng 1c mở bán combo trên App nên sẽ gặp nhiều hơn.
- `trang_thai.md:96` viết "Hiện món trong combo không đền riêng được", người đọc sẽ hiểu là lỗi chưa chạm tới được. SAI: đường đền món LẺ cùng mã (B8b cố ý cho phép) đi thẳng vào lỗi.
- Hướng sửa: thêm `combo_so` vào SELECT và bỏ dòng có `combo_so` khi dựng `theoMa`; ca thử là hai đơn trên. File ngoài Phạm vi → chủ quán / chat quyết. Ít nhất phải sửa câu Phát hiện 1 và ghi số đo.

**2. `server/routes/chuong-trinh.js`, `dsComboApp`, dòng `het_hang:`: App mời một combo không bao giờ mua được — NHẸ — K4**
- Kịch bản đã chạy: món mặc định là Trà cỡ L, quán bỏ cỡ L của món đó.
- `/menu` trả `gia_le: null`, `gia_hang: []`, `mac_dinh.con_hang: false`, nhưng `het_hang: false`.
- Chọn mặc định hay chọn món đổi đều bị 400 `COMBO_KHONG_HOP_LE` "món mặc định của ô "Trà" chưa có giá — báo chủ quán".
- Nguyên nhân: `het_hang` chỉ xét `ngung`, còn `moCombo` chặn cả khi món mặc định không có giá.
- Sửa: thêm `!du ||` vào `het_hang` (biến `du` có sẵn), kèm ca và đột biến. A1d hiện không phủ.

**3. `HOP_DONG_API_KH.md`, Ghi chú v74 mục 3: "`co_ten` = chữ cỡ ngắn (`null` = cỡ thường)" SAI với món nhiều cỡ — NHẸ — K1**
- Chạy thật: báo giá trả `{ten:"Trà A (M)", co:"thuong", co_ten:"M"}`. `null` chỉ có khi món MỘT cỡ.
- Cùng lựa chọn đó, `/menu combo[]` trả `{ten:"Trà A", co:null}`, nên tên ở màn chọn khác tên ở giỏ và bill. Hợp đồng không nói điều này. Gửi `co:"thuong"` hay `null` đều được 200.
- Sửa câu hợp đồng trước khi gửi thư App KH. Phép v74 trong `thu_HOPDONG_KH` chỉ dò có chữ `co_ten`, không kiểm nghĩa.

**4. `server/routes/chuong-trinh.js`, `dsComboApp`, dòng `mua_kem:`: trả mã App không tìm thấy — NHẸ — K4**
- Chỉ lọc `sellable && nhom_hien_app`, thiếu vị từ `hienTrenApp` (`kh/index.js`: topping chỉ hiện khi có giá bán riêng).
- Đã chạy: combo có `mua_kem` gồm topping T1, cửa quầy nhận. `/menu` trả `mua_kem: ["juice_4", …]` nhưng `juice_4` không có trong `data[]`.

**5. `server/utils/donApp.js`, `LY_DO_NGAN`, dòng `/combo/i`: nhận nhầm theo TÊN — NHẸ — K5**
- `lyDoNgan('HET_HANG: Set Combo mini')` (món LẺ có chữ Combo) → "vì combo trong đơn không còn bán như lúc đặt". `MA_HET_LUOT: Mã COMBO10…` cũng vậy.
- Chỉ thử bằng gọi hàm trực tiếp, chưa dựng luồng tiền về muộn thật.
- Sửa: khớp mã `COMBO_[A-Z_]+` ở đầu chuỗi. Trước khi siết, rà mọi dạng `ly_do` thật của phiên combo.

**6. `ke_hoach.md` mục 5: "16 đơn cố định `CB01…CB16`" — NHẸ, giấy tờ — K1**
- Thật là 21 đơn (CB01…CB20 + CB11b). `trang_thai.md` đã ghi đúng.

#### NGHI NGỜ
- `damages.js:196`: hỏi món ở cỡ KHÔNG có dòng nào trong đơn, mà mã đó có trong combo → báo `COMBO_LAM_LAI` thay vì `CO_KHONG_HOP_LE`. Suy từ code, chưa chạy đúng ca này. Không sai tiền.
- `reports.js:78`: `item_count` đếm mọi dòng (combo thành N), nhưng grep `client/src` không ai đọc. Có từ trước.
- Bill chờ thu gom combo giữ `product_code` / `unit` của món đầu. Chưa lần xem màn nào dùng.

#### TRẢ LỜI 8 MỤC
**1. K3**
- Chạy trên `goc/` (`--chi A1,B4,B5b,B8`): 0 đạt · 27 hỏng. Trên HEAD chạy đủ bài: 135 đạt · 0 hỏng.
- Tự chạy lại 4/48 đột biến (VS-B-GHEP-DAU, BV-A-HET-HANG, VS-B5-NHAN-LECH, BV-B7-BO-DI): đối chứng xanh, BẮT 4/4. 44 cái còn lại lấy theo hồ sơ.

**2. K4**
- Grep `(FROM|JOIN) pos_order_items` trong `server/` (trừ `nang_cap/`): khoảng 53 dòng. Còn một chỗ sai có hậu quả: `diemThat.js` (lỗi 1).
- Đã đọc và thấy đúng: `donQuay`, `giaoHang` (2 chỗ), `don-mo-rong`, `donApp` (3 chỗ), `dongHoaDon`, `damages`, `lamLai`.

**3. K5 — luồng hợp lệ đã chạy, không bị chặn oan**
- Giỏ: chỉ combo · combo + món lẻ · combo + thẻ hạng · hai combo khác nhau · cùng combo khác lựa chọn · combo có hai ô CÙNG món · `chon` đảo thứ tự ô · gửi `co:"thuong"`.
- Trả tiền và giao: ví · ví + QR · giao tận nơi · voucher tiền.
- Khác: món thuộc nhóm ẩn trên App · đền món lẻ trùng mã với món trong combo · đơn không combo.

**4. K1:** các lỗi 1, 3 và 6.

**5. Đường tiền**
- Không trường tiền nào của dòng combo tin client: `gia` / `don_gia` / `unit_price` bị bỏ qua (B1c), `chenh` trong `chon` bị từ chối (B1c2). `tong_da_xem` chỉ để so, lệch → 409.

**6. P1**
- `client/src` chỉ đổi 2 dòng chú thích ở `hoaDon.js`, `client/dist` không đổi. Về lý không cần build lại; so băm chờ `--day-du`.

**7. Nghiệm thu:** xem mục dưới.

**8. Đơn giản**
- Không thấy file ngoài Phạm vi. `customers-v2.js` có sửa, đã khai.
- Thừa ở `donApp.js` `gomMonDon`: lấy `co_ten` bằng regex trên TÊN món trong khi `pos_order_items.co_ten_ngan` có sẵn → thêm cột vào SELECT là bỏ được regex. Chỗ tách rồi ghép lại object chỉ để xếp thứ tự khoá cũng thừa.
- Khi có combo, `/menu` gọi `layMenuQuay` hai lần. Chưa đo thời gian.

#### KỊCH BẢN TỰ DỰNG, KẾT QUẢ ĐÚNG
- `thanh_phan` trong sổ là JSON hỏng / rỗng / `[]` / `null`: `/don/:ma`, `/don`, `/kh/don-app` đều 200, tiền đúng. Mất hẳn dòng sổ combo: chi tiết vẫn đúng tiền, danh sách `so_mon` đếm thiếu. Chỉ là giả định, không tính lỗi.
- Hạng Vàng + voucher 7.001 + combo tắt hạng / điểm + topping: báo giá = đơn = bill = 238.500, điểm 19. Đền 10.000 rồi huỷ → ví về đúng 500.000, `mon[]` không đổi.
- Hai khoá gửi khác nhau song song, ví đủ một đơn → một đơn, một `VI_KHONG_DU`.
- Kho còn 3, hai khách lần lượt đặt 2 suất → khách sau `HET_HANG`.
- Món ngừng bán khi khách đang quét QR → tiền vào ví đủ 50.000, câu báo đúng.
- Hoàn một phần 30.000 → `da_tra_sau_hoan` 70.000, `mon[]` giữ nguyên.

#### TRỌNG TÀI
- `--chi CB`: 21 đơn · 10.265 phép · 0 hỏng, khớp hồ sơ.
- Hạt MỚI `--combo --so 60 --hat 99`: 17.365 phép · 3 hỏng (S013 ×2, S041), đều là điểm báo trước thấp hơn điểm ghi 1 điểm. Cả hai đơn có `qua: 10000` và không trừ ví, khớp loại đã khai ở Phát hiện 4.
- Đọc diff `khop/`: số mong riêng `giaTrenBill` chỉ bật cho đơn combo, có dẫn quyết định P3 / P16. Tôi KHÔNG tìm thấy hai quyết định đó trong `QUYET_DINH_CHU_QUAN.md` (hồ sơ nói nằm ở phiếu SUA-TIEN-1, tôi chưa mở).

#### NGHIỆM THU: 20/21 mục có bằng chứng
Đếm A1–A3, B1–B8, C1–C6, D và 3 dòng Nghiệm thu.
- **Thiếu:** dòng "`npm test -- --day-du`, `node tu_chay/cong.js chay` ĐẠT". Bản `--day-du` vẫn đang chạy lúc tôi nộp, `cong.js` chưa có kết quả.
- **A1 và D** có bằng chứng nhưng còn lỗi 2, 3, 4.
- **C2:** đủ mọi tình huống phiếu nêu (CB01–CB15). Các nơi đều có, riêng Đối soát chỉ so "thực thu" từng đơn; dòng combo của màn Đối soát so tổng ở ca C4e. CB02 (số lượng 3) chỉ chạy quầy; phía App × 3 có ở CB06 và CB16.
- **C3:** 500 đơn = 2 lượt 250 (hạt 7 và 8) theo hồ sơ, tôi không chạy lại.

#### CHƯA SOÁT ĐƯỢC
- Kết quả `--day-du`, so băm `client/dist`, `cong.js`. `thu_COMBO1a`, `thu_COMBO1b`, `thu_KHOPTIEN1`, `thu_KHOPTIEN2`, `thu_HOPDONG_KH` tôi không chạy riêng.
- App KH thật (kho khác), máy in thật, độ trễ trên Turso.
- Xung đột với KHACH-TQ-1 / DONVI-1b.
- Soát bảo mật riêng (`/soat-bao-mat`) mà phiếu yêu cầu: không thuộc lượt này.

Tôi không sửa gì trong kho (`git status` sạch). Script thử ở `/tmp/claude-0/s/907626907492/scratchpad/soat/thu1.js`; bản chạy trên gốc là `thu1_goc.js --chi P7` cùng thư mục.

#### BÀI HỌC
- **KHOÁ:** ca đền món LẺ trùng mã với món trong combo TẮT điểm, đền hết → điểm về 0.
- **KHOÁ:** combo có `gia_le: null` thì phải `het_hang: true`; mọi mã trong `mua_kem[]` phải có trong `data[]`.
- **NGUYÊN TẮC (K1):** ghi Phát hiện "hiện chưa chạm tới được" thì phải thử mọi đường còn mở và kèm số đo.
- **NGUYÊN TẮC (K4):** cờ "còn bán được" trả cho App phải phủ đủ các điều kiện mà đường đặt đơn sẽ chặn.

**Phiên chính xử lý sau lần 1 (commit d06e29a):** sửa lỗi 2, 3, 4, 5, 6 + nghi ngờ `damages.js` + bỏ regex `co_ten` — ca A1f, A1g, B8a3, C6l2, 4 đột biến mới. Lỗi 1 ngoài Phạm vi → Phát hiện 1 (đã ghi lại đúng số đo).

## Soát độc lập — lần 2 (nguyên văn, chỉ hạ bậc tiêu đề)
ĐẠT: không có lỗi NẶNG. Có 1 lỗi NHẸ, nằm ở công cụ thử, không ở code chạy quầy. Soát trên HEAD d06e29a; không sửa, commit hay push gì trong kho.

LỖI TÌM ĐƯỢC:
1. `cong_cu/khop/sinh.js:90` — NHẸ — K2 (bộ so báo đỏ trong khi máy chủ đúng).
   - Nhánh thêm chỗ gỡ "tiền khách đưa" khi ví trả hết đơn, nhưng điều kiện lại là `c.vi === 2000000` chứ không phải "ví đủ trả cả đơn". Ví 500.000đ trả hết một đơn combo nhỏ hơn thì vẫn còn `khach_dua` 2.000.000, và bộ so báo oan 3 dòng "Trả lại khách".
   - Chạy lại: `node cong_cu/khop/chay.js --combo --so 120 --hat 4321`, đơn S055. Đơn máy chủ ghi 0đ tiền thối, trọng tài đòi 2.000.000đ.
   - Đơn không combo cũng vậy, trên cả bản gốc (`--so 300 --hat 4321`: S149, S243).
   - Dạng lệch này CHƯA có trong `trang_thai.md`: dòng 69–70 chỉ kể hai loại (điểm giỏ do quà, I20). Nên sửa điều kiện hoặc ghi thêm vào Phát hiện.

A. NĂM LỖI VÒNG 1
- Lỗi 1 (`diemThat.js`) chưa sửa, đúng như bạn dặn: có từ trước, ngoài Phạm vi, đã ghi ở Phát hiện 1. Đường khác tôi có rà là đợt nhân điểm (`orders.js:865`): món trong combo và món lẻ cùng mã nhận CÙNG hệ số, nên không lệch thêm. Chỉ lệch khi combo TẮT điểm.
- Các lỗi còn lại đã hết. Tôi tự chạy `thu_COMBO1c.js --chi A1,A2,B8,C6`: 56 đạt · 0 hỏng, gồm A1f, A1g, B8a3, C6l, C6l2.
- Vòng sửa không gây lỗi mới ở các điểm bạn hỏi:
  - `require('./kh')` nằm trong thân `dsComboApp` nên không tạo vòng nạp lúc khởi động.
  - `!du` chỉ đúng khi món mặc định không có giá, và lúc đó `moCombo` cũng chặn (`combo.js:141`), nên không mờ oan.
  - `^COMBO_`: ba chỗ ghi `ly_do` (`giuCho.js:249`, `thanh-toan.js:36` và `:278`) đều đặt mã ở đầu chuỗi, nên không bỏ sót.
  - `co_ten_ngan` ở đơn cũ trả null.

B. TÁM MỤC
- K3: bằng chứng đỏ có đủ. Trên gốc 106 hỏng / 125 ca; ca vòng 1 đỏ 4/13 ở ad4a8ff. Đây là đọc hồ sơ, tôi không tự chạy trên gốc.
- K4: các đường đọc đơn đều đã xét `combo_so`: `donApp`, `dongHoaDon`, `donQuay`, `giaoHang`, `don-mo-rong`, `customers-v2`, `damages`.
- K5: `/menu` và đơn không combo giữ nguyên. So `--so 300 --hat 4321` giữa bản gốc và HEAD: cùng 861 chỗ hỏng; các dòng điểm, bất biến, trả lại khách giống hệt từng dòng. Tôi không so từng dòng phần còn lại của 861.
- K1: `thu_HOPDONG_KH` 246 đạt · 0 hỏng.
- Đường tiền: máy chủ tự tra giá; không thấy chỗ nào tin giá client gửi.
- P1: `client/src` chỉ đổi chú thích (`hoaDon.js` ~276), nên dist không đổi là hợp lý. Việc so băm do phiên chính chạy.
- Đơn giản: xem Nghi ngờ 1.
- `kiem_tra_truoc_khi_giao.js` chỉ THÊM 3 bài thử, không nới phép nào.

C. CÁC GÓC LẦN 1 CHƯA THỬ (máy chủ giả lập, script `/tmp/claude-0/s/907626907492/scratchpad/soat2/thu2.js`) — đều đúng
- **Giao combo rồi huỷ** (mới / đang pha / hãng huỷ, bỏ đi / dùng lại): ví về đủ 500.000đ, điểm về 0, kho đúng. Hàng hỏng cộng đúng 161.000đ.
- **Quà chào mừng:** điểm dự kiến = điểm ghi; huỷ thì về đủ.
- **Voucher tiền, đơn QR, hoàn một nửa rồi hoàn nốt:** 110.000đ và 120.001đ (có combo tắt điểm) về đủ, điểm 11→5→0 và 6→3→0.
- **Đơn quầy có 2 loại combo + món lẻ + voucher, khách Vàng:** đền món lẻ → hoàn 50.000đ → huỷ. Tiền ra đúng bằng 212.000đ đã thu, điểm về 0.
- **Voucher lớn hơn tổng:** đơn 0đ, 0 điểm. Hai voucher rồi huỷ: cả hai trả về dùng được. Voucher phí giao + combo: đúng; combo tắt voucher thì bị gỡ kèm mã lỗi.
- **QR hết hạn, tiền về muộn:** không tạo đơn, tiền vào ví. Món đổi ngừng bán giữa chừng cũng vậy.
- **Cùng món hai ô khác topping, số lượng 99, giá combo > giá lẻ, làm lại ly, Giờ vàng:** App = quầy, khớp số tính tay ở các đơn đã tính.
- **Bộ khớp tiền:**
  - `--chi CB`: 21 đơn · 10265 phép · 0 hỏng, đúng số trong `trang_thai.md`.
  - `--combo --so 120 --hat 4321`: 7 dòng hỏng; `--combo --so 250 --hat 987`: 8 dòng hỏng.
  - 3 dòng là S055 ở trên. Còn lại là "điểm giỏ thấp hơn điểm ghi khi có quà chưa dùng" (Phát hiện 4) và I20 không trừ đợt (Phát hiện 3). Bản gốc cũng có hai loại này ở đơn không combo.
- Lượt cuối có 1 dòng bất biến I12 đỏ do script của tôi tự sửa `nguon` voucher thành `doi_diem` mà không có dòng điểm. Không phải lỗi code; lượt chạy trước đó 0 hỏng.

NGHI NGỜ:
1. `dsQuay()` trong `donApp.js` trả thêm `thanh_phan`, tôi không thấy màn nào ở client đọc. Vô hại nhưng có thể thừa.
2. Combo giá cực thấp làm một ô chia ra 0đ: theo code, `/menu` không báo hết hàng dù đặt bị chặn `COMBO_KHONG_HOP_LE`. Rất hiếm, không mất tiền, chưa chạy thử.

NGHIỆM THU: 3/4 dòng của phiếu có bằng chứng
- Bài thử đỏ → xanh, đột biến 48/48: có trong hồ sơ, tôi không tự chạy đột biến.
- Mỗi mục A–C có ca riêng: có.
- Bảng "Phép tính đã so": có.
- Mục thiếu: `npm test -- --day-du` và `cong.js chay` — phiên chính chạy, không tính là lỗi. `bang_chung_do.txt` và `trang_thai.md` đang có sửa CHƯA commit, nhớ commit.

CHƯA SOÁT ĐƯỢC:
- `npm test`, `--day-du`, `cong.js`, bộ đột biến (phiên chính chạy).
- Trọn `thu_COMBO1c` 139 ca: tôi chỉ chạy 56.
- `thu_COMBO1a`, `thu_COMBO1b`, `thu_KHOPTIEN1`, `thu_KHOPTIEN2`: không tự chạy.
- Đổi điểm lấy voucher qua đúng cửa đổi quà: tôi chỉ giả nguồn voucher.
- Hãng giao thật (huỷ do hãng chỉ mô phỏng bằng đổi trạng thái), màn App KH thật, xung đột với KHACH-TQ-1 / DONVI-1b.

BÀI HỌC:
- K2/K3: bộ so ngẫu nhiên nên chạy thêm hạt KHÁC hạt trong hồ sơ. Hạt 4321 lộ ra loại lệch mà hạt 7 và 8 không ghi nhận.
- K4: điều kiện "ví trả hết" phải so với tổng đơn, không so với một con số cứng.

**Phiên chính xử lý sau lần 2 (commit a3b0a6e, d2eb473):** sửa bộ sinh đơn — đơn combo trừ tài khoản không kèm tiền khách đưa (ca C3c đỏ 12 đơn → xanh, đột biến VS-C-SINH-DUA). Nghi ngờ 1: giữ `thanh_phan` ở danh sách đơn App
(phiếu mục đọc lại đơn: người pha phải thấy từng món). Nghi ngờ 2 → Phát hiện 6.

## Soát độc lập — lần 3 (phạm vi hẹp: a3b0a6e…0304962; nguyên văn, chỉ hạ bậc tiêu đề)
**ĐẠT**: không có lỗi NẶNG, không đổi hành vi tiền. Có 4 lỗi NHẸ, trong đó lỗi 1 nhiều khả năng làm cổng ĐỎ. Soát ở HEAD 0304962; tôi không sửa gì trong kho.

#### LỖI TÌM ĐƯỢC
1. **`viec/COMBO-1c/bang_chung_do.txt:4-7` – NHẸ, cần làm trước khi chạy cổng (K6, LUẬT 6.1).**
   - Chỉ có `SỐ CA` cho 4 bài: COMBO1c, COMBO1b, HOPDONG_KH, KHOPTIEN2.
   - Thiếu 6 bài vừa ghim v74: `thu_CT1b`, `thu_DIEMHESO2`, `thu_DIEMHESO3`, `thu_GIOVANG1`, `thu_LOINHO1`, `thu_TANGTAY1`. Bản đang sửa dở trong cây làm việc cũng thiếu.
   - Gốc là hợp đồng v73 nên cả 6 bài đỏ hợp lệ trên gốc. Phép A16 (`tu_chay/cong.js:345-359`) đòi mỗi bài như vậy một dòng `SỐ CA`. Tôi đọc code cổng, chưa chạy. `thu_CT1b` = 132 ca (tôi vừa chạy); 5 bài kia cần chạy để lấy số.
   - `trang_thai.md` cũng chưa nhắc K8, L4b, K5g.

2. **`cong_cu/thu_CT1b.js:997` (K8) – NHẸ, K3: mẫu mới xanh oan một phần.**
   - Vẫn bắt được: bỏ bộ lọc `mon: mon` → đỏ; đảo bộ lọc → đỏ (tôi thử trên chuỗi trong bộ nhớ).
   - Không bắt được: hàng nút "món được miễn" ở `client/src/pages/CaiDat/ChuongTrinh.jsx:199` đổi `nguon.mon.map` thành `nguon.monCombo.map` → K8 vẫn XANH, trong khi món đã bật công tắc lọt vào danh sách.
   - Trước COMBO-1b chỉ có một danh sách nên không có lỗ này. Code hiện tại vẫn đúng.
   - Đề xuất: thêm vế `/\{nguon\.mon\.map\(/.test(fCt) && !/nguon\.monCombo\.map/.test(fCt)`, kèm một đột biến.

3. **`viec/CT-1b/dot_bien.py:126` – NHẸ, K4: neo lạc.**
   - `BV-CT-FORM-MIEN-CO-MON-TAT` neo `.filter((p) => !p.la_topping && !Number(p.khong_vao_ct))`. Chuỗi này không còn từ COMBO-1b.
   - `viec/COMBO-1c/dot_bien.py` không có đột biến nào cho K8, nên mẫu K8 mới hiện không có phá thử canh.
   - Đề xuất: thêm vào bộ COMBO-1c hai đột biến, bỏ lọc `mon` và lỗi 2.

4. **`cong_cu/khop/sinh.js:88-92` – NHẸ, K4: chỉ sửa nhánh `--combo`.**
   - Đơn KHÔNG combo còn đúng lỗi "đòi tiền thối oan", có từ KHOP-TIEN-1. Tôi chạy lại được với `chay.js --chon` (1 món B, ví 500.000, tiền mặt + trừ ví, `dua` 500.000) → **3 chỗ hỏng "Trả lại khách … trọng tài 500.000đ"**.
   - `--so 500 --hat 4321` không combo sinh 3 đơn có ví 500.000 kèm `dua`: S149, S243, S306. Tầng cố định không dính.
   - Sửa `sinh.js` chung sẽ đổi đơn không combo theo hạt cũ, nên ghi Phát hiện là đủ.

#### NGHI NGỜ (không chặn)
- **Phủ ca bị hẹp, đúng điều bạn hỏi.** Đơn combo + tiền mặt + trừ ví MỘT PHẦN + khách đưa dư không còn ở bộ ngẫu nhiên, cũng không có trong CB01–CB20 (CB19 không có `khach_dua`).
  - Tôi chạy tay ca đó (K1, ví 20.250, đưa 100.000) → 330 phép · **0 hỏng**, máy chủ đúng.
  - Vẫn còn 32–35 đơn "tiền mặt + trừ ví" trên 500 đơn combo, và ca không combo ở `don_co_dinh.js:102`.
  - Rẻ nhất là thêm `khach_dua` vào CB19 hoặc một đơn cố định. Chú thích dòng 88 nói "ví trả hết" nhưng code bỏ `dua` cả khi ví trả một phần, nên sửa lời.
- **K5g xanh vì dời file.** Phép chỉ dò chữ `pos_chuong_trinh` trong 3 file, còn `donApp.js` nay đọc gián tiếp qua `combo.js`. Tôi không coi là lách: `combo.js` vốn là nơi giữ combo, và K5f vẫn thử tổng tiền bằng đơn thật. Nên ghi một dòng vào `trang_thai.md`.
- **`tienDong` chỉ giống THỨ TỰ với `giaHang.giaDong`.** Hàm này dùng `??`, còn `giaDong` dùng `||` cho Giờ vàng và hạng, nên khác nhau khi giá bằng 0. Có từ trước, không do đợt này.

#### NGHIỆM THU
- **Dời câu đọc sang `combo.js`: y nguyên hành vi.**
  - SQL giống hệt; `Set` bỏ trùng; danh sách rỗng → `Map` rỗng, không truy vấn; khoá là chuỗi mã; `id` là Number; `tich_diem` là boolean; `combo_so` là Number.
  - Mỗi hàm chỉ có một chỗ gọi (`donApp.js:233`, `:617`), đều truyền `{ query }` đúng thứ tự, cùng `query` như trước. Không thêm `require` vào `combo.js` nên không sinh vòng nạp mới.
- **`tienDong`: không đổi số.** Hàm chỉ được gọi cho dòng combo (`BanHangMoi.jsx:657`) và topping trong combo (`combo.js:64`). `orders.js:311` chặn combo + chương trình (`COMBO_KHONG_GOP`), `orders.js:1208` trả `gia_ct: null` nên rơi về `unit_price`.
- **dist khớp src.** Hai bundle chỉ khác đúng đoạn `??s.gia_ct` (+10 ký tự); `index.html` trỏ đúng `index-BOkw1Hnj.js`; CSS không đổi; thư mục chỉ có một file js.
- **PHIEN_BAN:** không còn bài nào ghim 73. Hợp đồng ghi 74 ở cả đầu file lẫn khối máy đọc; các bài khác dùng `≥`.
- **Bài đã chạy:** `thu_COMBO1c` 140 đạt · 0 hỏng; `thu_CT1b` 132 đạt · 0 hỏng (J2, K8, L4b xanh); `thu_CT1a` 75 đạt · 0 hỏng (K5g xanh).

#### CHƯA SOÁT ĐƯỢC
- Không chạy `npm test`, `cong.js`, bộ đột biến (theo lệnh).
- Không chạy 5 bài ghim v74 còn lại, chỉ đọc diff và grep.
- Không tự build lại client, chỉ so hai bundle trong git.
- Không so được với main vì máy không có `origin/main`.

#### BÀI HỌC
- **K3:** tách một danh sách thành hai thì bài dò chữ phải khoá cả NƠI DÙNG, không chỉ nơi tạo.
- **K4:** đổi mẫu dò của bài cũ thì grep luôn neo trong `viec/*/dot_bien.py` của việc cũ.
- **K4:** sửa bộ sinh đơn ở nhánh mới thì thử cùng lỗi ở nhánh cũ.

**Vòng sửa 4 (LUẬT §6.5 — chỉ lỗi nhẹ, chỉ bài thử và công cụ thử, không đụng `server/`, `client/`; commit e1b79f2):** lỗi 1 đã ghi đủ `SỐ CA` (7eb92d6) · lỗi 2, 3: K8 khoá thêm nơi vẽ nút + đột biến BV-K8-MON, VS-K8-NUT, BV-GIA-CT ·
CB19 thêm khách đưa dư 200.000đ (trả một phần tài khoản) → 10.270 phép · 0 hỏng · lỗi 4 → Phát hiện 8.

SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật
Lần 1 (HEAD d06e29a) · trước lọc 0 lỗi, sau lọc 0 lỗi. Báo cáo nguyên văn (chỉ hạ bậc tiêu đề):

### Soát bảo mật — nhánh `viec/COMBO-1c` (mốc 26189f2 → HEAD d06e29a)

**Kết quả: KHÔNG có lỗ hổng HIGH hoặc MEDIUM nào đủ tin cậy (≥ 0,8) do nhánh này thêm vào. Số lỗ hổng: 0.**

Mình chỉ đọc code, không chạy bài thử, không sửa file. `git diff 26189f2 HEAD` trùng md5 với file `ca_nhanh.diff` được giao.

#### Đã kiểm (file:dòng)

**1. App gửi giá / chiết khấu (tiền lệ "máy chủ không tin số máy khách gửi")**
- **Danh sách khoá:** `server/utils/donApp.js:78` (`TRUONG_CHON`) và `:141-142` (`chonHopLe`) chỉ nhận `o, ma, co, topping` trong từng ô. Gửi `chenh` hoặc `gia` ở ô thì bị từ chối. Khoá lạ ở chính dòng combo bị bỏ, vì `docGio` dựng lại đối tượng từ đầu. `so_luong` là số nguyên 1…99.
- **Dòng gửi sang đường quầy:** `donApp.js:239-277` (`dungItems`) tự dựng, chỉ có `combo_id, quantity, note, chon`. App không chèn được `combo_gia`, `combo_so`, `combo_ct`, `from_package`.
- **Lớp chặn thứ hai:** `server/routes/orders.js:308` gọi `boDauNoi` xoá dấu nội bộ khỏi mọi dòng gửi lên.
- **Giá:** `server/utils/combo.js:118` (`moCombo`) lấy giá combo, chênh và giá lẻ từ CSDL, hoặc từ bản chụp do máy chủ lưu ở phiên. `orders.js:571` chỉ dùng `combo_gia` do `moCombo` gắn. Topping trong combo tra giá ở DB và phải nằm trong danh sách của món (`server/utils/topping.js`, `dongTopping`).
- **Tổng tiền:** `tong_da_xem` chỉ dùng để so khớp (`donApp.js:429`), không dùng để thu tiền.

**2. Mã combo lạ, `combo_id` 0, `product_id` 0**
- **Mã lạ:** `donApp.js:229` (`docMaCombo`) trả `combo_id: 0`. `laDongCombo` vẫn nhận (0 khác null), rồi `combo.js:76` (`docComboChay`) trả null → `COMBO_KHONG_HOP_LE`. Không rơi về nhánh món thường.
- **Combo chỉ bán ở quầy, đang tắt, hết hạn:** bị chặn ở `docComboChay` theo kênh `app` (`orders.js:312-313`; kênh do máy chủ đặt, `server/utils/giuCho.js` `taoPhien`).
- **Món lạ:** `khoaSx` (`donApp.js:265`) cho `product_id: 0` hoặc khoá SX không khớp. `combo.js:108` (`timMon`) không ra món, hoặc ra món ngoài ô → `COMBO_MON_KHONG_DOI`. Món ngừng bán → `COMBO_MON_NGUNG`.
- **Món của nhóm ẩn trên App:** chỉ mua được khi chủ quán đã đưa vào ô combo. Topping của nhóm ẩn vẫn bị chặn.

**3. Mã giảm / voucher với combo**
- Báo giá gỡ mã mềm (`donApp.js:332`). Tạo phiên và chốt đơn vẫn chặn cứng ở `orders.js:961-971`. Gỡ mã chỉ làm khách trả nhiều hơn, không lách được luật.

**4. Khách A xem đơn khách B**
- `donApp.js:497` (`CAU_DON`), `:641` (`chiTietDon`) và `dsDon` luôn lọc theo SĐT của token.
- `:550` (`tomTatDonThat`) và `:622` (`gomMonDon`) chỉ đọc `pos_don_combo` theo `order_id` đã qua bộ lọc đó. Không có tham số mới từ client.

**5. Lộ dữ liệu ở `/api/kh/menu`**
- `server/routes/chuong-trinh.js:217-250` (`dsComboApp`) lọc `kenh IN ('app','ca_hai')` cộng vị từ đang chạy. Bản chụp `ct` và mảng `phan` bị tách bỏ trước khi trả (`:250`).
- Món ra bằng mã App. Không có id sản phẩm, giá vốn, số tồn (chỉ `con_hang` đúng / sai / null) hay bảng % hạng; `gia_hang` là giá, cùng loại dữ liệu đã công khai cho món lẻ. Đường dẫn ảnh theo cùng khuôn với danh sách chương trình đã công khai trước đây.
- `orders.js:1699` bỏ thêm `combo_ct` khỏi câu trả lời tạo đơn, tức giảm lộ so với trước.

**6. Tiêm SQL**
- Các chuỗi `IN (...)` mới đều chỉ ghép dấu `?`, giá trị đi bằng tham số: `donApp.js:229-234`, `combo.js:176-181`, `server/routes/don-mo-rong.js:42`, `server/utils/giaoHang.js:848`.
- `${bi}` trong `server/utils/donQuay.js` (`COT_MON`, `COT_MON_THE`, `TU_COMBO`) chỉ nhận hằng `'o'` từ code: `donQuay.js:84`, `orders.js:116`, `server/routes/customers-v2.js:310`.

**7. Đền tiền — `server/routes/damages.js:193-222`**
- Route vẫn cần đăng nhập và quyền `manage_orders`.
- Dòng trong combo bị loại khỏi số lượng, giá trị hàng hỏng và trần đền (`trongCombo` theo `id`; `id` có trong `COT_DONG` của `server/utils/tienDaTra.js`). Món chỉ có trong combo → `COMBO_LAM_LAI`.
- Thay đổi này siết lại, không mở thêm đường đền quá. Trần theo lần, theo tổng và theo đơn vẫn giữ nguyên.

**8. Quyền ở các cửa quầy bị sửa**
- `/cho-thu` (`don-mo-rong.js`) và `/:phone/full` (`customers-v2.js`) vẫn có `authenticate`. Nhánh không thêm route nào, không bỏ middleware nào.
- `giaoHang.js:503` chỉ đổi cách gom dòng ghi hàng hỏng, với khoản hoàn bằng 0.

**9. XSS**
- `client/src/utils/hoaDon.js` chỉ đổi chú thích. `server/utils/dongHoaDon.js` trả JSON. Nhánh không thêm `dangerouslySetInnerHTML` hay `document.write`.

**10. Khoá gửi**
- `donApp.js:86` (`bamGio`) băm cả `chon`. Đổi món trong combo mà dùng lại khoá cũ thì nhận `KHOA_GUI_DA_DUNG`, không nhận nhầm đơn cũ.

#### Giới hạn của lần soát
- Đọc kỹ toàn bộ thay đổi trong `server/` và `client/`.
- **Chưa đọc từng dòng:** `cong_cu/thu_COMBO1c.js` (chỉ dò từ khoá token, http, spawn), phần cuối `cong_cu/khop/trong_tai.js`, và phần văn bản của `HOP_DONG_API_KH.md` và `viec/COMBO-1c/`. Đây là bài thử và tài liệu, thuộc loại trừ 11 và 16 của lời nhắc.
- Mọi kết luận đến từ đọc code, không có bước khai thác thử.

### Soát bảo mật lần 2: `viec/COMBO-1c`, HEAD `0304962` (mốc `26189f2`) — trước lọc 0 lỗi, sau lọc 0 lỗi (nguyên văn, chỉ hạ bậc tiêu đề)

**Kết quả: KHÔNG có lỗ hổng HIGH / MEDIUM đủ tin cậy (0 lỗi trước lọc).** Phần đổi từ `d06e29a` không mở thêm mặt tấn công nào.

#### Phần đổi từ lần 1 (`d06e29a..0304962`)
- **`server/utils/combo.js:193` `docMaCombo`**: chỉ số dấu `?` được ghép vào câu SQL, mọi mã đi qua tham số.
  - Mảng rỗng: trả Map rỗng, không chạy câu SQL. Mã trùng: gộp bằng `Set`.
  - Nơi gọi duy nhất là `donApp.js:233`. `docGio` đã buộc `ma` là chuỗi không rỗng.
  - Mã lạ hoặc mã không phải combo: không có trong Map, thành `combo_id: 0`, `moCombo` từ chối bằng `COMBO_KHONG_HOP_LE`.
- **`server/utils/combo.js:200` `docMaComboDon`**: `order_id = ?` có tham số. Nơi gọi duy nhất là `gomMonDon` (`donApp.js:614`), với `r.oid` lấy từ câu đã lọc theo SĐT token.
- **`client/src/pages/BanHang/combo.js:57`**: thêm vế `d.gia_ct` chỉ để hiển thị, đọc từ dữ liệu máy chủ trả. Không gửi giá lên, không thêm HTML thô.
- **`client/dist`**: chỉ đổi tên bundle `index-BYXymDTt.js` → `index-BOkw1Hnj.js` và dòng `<script>` tương ứng trong `index.html`.

#### Đã kiểm trong ngữ cảnh cả nhánh
- **Giá do máy khách gửi:**
  - Lựa chọn của ô chỉ nhận khoá `o, ma, co, topping` (`donApp.js:141`), gửi thêm giá hay chênh thì bị từ chối. Khoá lạ ở dòng combo không được chép tiếp (`docGio`, `donApp.js:144`).
  - Dấu nội bộ `combo_so / combo_gia / combo_ct` bị xoá ở `orders.js:308`.
  - Giá và chênh do `moCombo` (`combo.js:118`) tính từ Cài đặt hoặc bản chụp của phiên. `tong_da_xem` chỉ dùng để so, lệch thì trả `GIA_DA_DOI`.
- **Chọn sai ô hoặc sai món:** ô trùng, thiếu, ngoài khoảng, hoặc món không thuộc ô đều bị `moCombo` chặn. Vì vậy việc cho món của nhóm tắt trên App vào combo không mở đường mua món ngoài cấu hình.
- **Kênh bán:** `'APP'` là tham số nội bộ (`giuCho.js:73-74, 102`), không đọc từ thân yêu cầu. Combo chỉ bán ở quầy không đặt được từ App.
- **Mã giảm / voucher với combo:** `COMBO_CHI_VOUCHER_TIEN` do máy chủ quyết. `donApp.js:324` chỉ bỏ mã đã bị từ chối, không tạo thêm giảm giá.
- **Đơn của khách khác:** `chiTietDon` (`donApp.js:632`) lọc theo SĐT token trong `CAU_DON` (`:489-498`) trước điều kiện mã đơn. Đơn của người khác trả như không có (`kh/index.js:550-553`). Báo giá và đặt đơn lấy khách từ `req.khach`, đứng sau `xacThucKhach` (`kh/index.js:335`).
- **`/menu` công khai:** `dsComboApp` (`chuong-trinh.js:217`) trả theo danh sách trắng. Bản chụp `ct` và phần chia `phan` bị tách ra trước khi trả; không có id món nội bộ hay % hạng.
- **SQL khác:** `docComboNhieu` (`combo.js:176`) có tham số. `COT_MON_THE` (`donQuay.js:28`) chỉ ghép bí danh hằng `'o'` (`customers-v2.js:310`).
- **Đền bù:** `damages.js:193, 210, 221` loại dòng combo khỏi số lượng, giá trị và trần hoàn. Route giữ nguyên `authenticate` + `manage_orders`.
- **XSS:** thay đổi ở client không thêm `dangerouslySetInnerHTML`. Tên và ghi chú combo đi qua dữ liệu JSON.

#### Giới hạn
Chỉ đọc code, không chạy bài thử, không đọc nội dung bundle. Cây làm việc có 3 file chưa commit trong `viec/COMBO-1c/` (`bang_chung_do.txt`, `dot_bien.py`, `trang_thai.md`), nằm ngoài phạm vi soát; không file nào thuộc `server/` hay `client/`.

SOÁT BẢO MẬT: ĐẠT

## Kiểm lần cuối
- `npm test -- --day-du` lần 1 (HEAD d06e29a): 266 đạt · 5 hỏng. Đã truy từng cái: 3 bài (BH2, SAOLUUDEM1, NDAPI1) hỏng vì kho tải về thiếu lịch sử git (`bad revision`) → tải đủ lịch sử là đo được; CT1a K5g bắt ĐÚNG (đường đặt đơn tự đọc
  bảng chương trình) → dời hai câu đọc về `utils/combo.js`, không sửa bài; TANGTAY1 N5d ghim số hợp đồng 73 → ghim lại 74.
- Rà thêm 42 bài thử KHÔNG nằm trong bộ kiểm: 5 bài khác cũng ghim số hợp đồng 73 → ghim lại 74. CT1b còn hai ca đỏ từ COMBO-1b (K8 mẫu dò cũ, L4b `tienDong` thiếu `gia_ct`) → sửa cả hai. 37 bài còn lại cho kết quả giống hệt bản gốc
  từng dòng ✗ (chỉ khác giờ, mã ngẫu nhiên và vài file bản gốc trong nháp không có).
- Cổng đầy đủ (`cong.js chay`, trong đó có `npm test -- --day-du`): kết quả ở cuối file.

## Đếm nghiệm thu (bài thử `cong_cu/thu_COMBO1c.js` trừ khi ghi khác)
| Mục phiếu | Bằng chứng |
|---|---|
| A1 đọc combo | A1a, A1a2, A1b, A1c–A1c4, A1d–A1d4, A1e, A1f, A1g |
| A2 App cũ y như trước | A2a (giống từng byte), A2a2, A2a3, A2b |
| A3 cỡ cố định, trần topping | A3a, A3b, A3c + Ghi chú v74 (`thu_HOPDONG_KH` ca v74) |
| B1 dòng giỏ, không đọc giá App | B1a–B1a3, B1b, B1b2, B1c, B1c2 |
| B2 tồn cộng chung | B2a, B2a2, B2b |
| B3 voucher / mã | B3a, B3b, B3b2, B3c (2 ca), B3c2, B3d, B3e |
| B4 một dòng `mon[]` | B4a, B4a2, B4b–B4b3, B4c–B4c3 |
| B5 đọc lại đơn, bill | B5a, B5a2, B5b, B5b2, B5c–B5c5, B5d, B5d2, B5e, B5e2 |
| B6 phiên giữ giá lúc đặt | B6a0, B6a, B6b |
| B7 bốn nơi còn ghi từng món | B7a, B7b0, B7b, B7b2, B7e, B7c, B7c2, B7d |
| B8 chặn đền riêng món trong combo | B8a, B8a2, B8a3, B8b, B8b2 |
| C1 trọng tài độc lập | C1a–C1e (3.000 bộ giá ngẫu nhiên khớp từng ô; trọng tài không nạp code máy chủ) |
| C2 đơn cố định mọi nơi | C2a–C2d; 21 đơn CB01…CB20 + CB11b, 10.270 phép, 0 lệch; bảng "Phép tính đã so"; dòng combo ở Đối soát: C4e |
| C3 ≥ 500 đơn ngẫu nhiên | C3a–C3c; hạt 7 và 8 = 500 đơn, 148.176 phép, 0 lệch do combo |
| C4 vòng đời | C4a–C4a3, C4b, C4b2, C4c, C4d, C4d2, C4e |
| C5 dữ liệu | C5a (4 ca), C5b–C5b3, C5c–C5c3 |
| C6 gửi sai cố ý | C6a–C6i (28 ca), C6z, C6z2, C6l, C6l2 |
| D hợp đồng v74, sửa chữ v73, thư, gói mẫu | `thu_HOPDONG_KH` 246 đạt · 0 hỏng; `thu_app_kh.md`; C2d (`--xuat`) |
| Nghiệm thu 1: đỏ → xanh, VS- + BV- | `bang_chung_do.txt`; 56 đột biến, BẮT 56, đối chứng xanh |
| Nghiệm thu 2: 5 bài + `--day-du` + cổng | COMBO1a 79 · COMBO1b 88 · KHOPTIEN1 106 · KHOPTIEN2 109 · HOPDONG_KH 246, đều 0 hỏng; cổng: mục "Kiểm lần cuối" |
| Nghiệm thu 3: bảng "Phép tính đã so" | có, 36 dòng |

## Báo cáo 7 mục
```
VIỆC:        COMBO-1c — Bán combo trên App khách (hợp đồng v74) + trọng tài tính tiền combo
ĐÃ SỬA:      server/routes/chuong-trinh.js dsComboApp, kh/index.js — /menu thêm khoá `combo`
             server/utils/donApp.js — nhận giỏ combo, tồn, gỡ mã / voucher, một dòng combo ở báo giá + đọc lại đơn
             server/utils/combo.js, dongHoaDon.js, giaoHang.js, donQuay.js, routes/don-mo-rong.js, customers-v2.js — bill, đơn giao, bill chờ thu, thẻ khách
             server/routes/damages.js — chặn đền riêng món trong combo; orders.js — không trả combo_ct
             client/src/pages/BanHang/combo.js — tienDong đọc cả gia_ct (dist đã dựng lại)
             cong_cu/khop/* — trọng tài, đơn mẫu, bộ sinh biết combo; 6 bài cũ ghim lại hợp đồng v74; HOP_DONG_API_KH.md v74
             Đường tiền COMBO-1a: không đổi dòng công thức nào
BÀI THỬ:     bản chưa vá → ĐỎ 107 ca (thu_COMBO1c); sau khi vá → 140 đạt · 0 hỏng. Phá thử 56/56 bị bắt
ĐÃ RÀ K4:    grep "pos_order_items" trong server/ → ~53 chỗ, mọi chỗ đọc món của đơn đã xét combo_so; còn 1 chỗ ngoài Phạm vi (Phát hiện 1)
             grep "PHIEN_BAN 73" trong cong_cu/ → 6 bài, ghim lại hết. KHÔNG đổi: /menu data[], /chuong-trinh, đơn không combo, thẻ hạng, ví, giuCho.js, đơn sàn, CSDL
CHƯA KIỂM:   App KH thật vẽ combo (kho khác) · in giấy thật · hãng giao thật · tốc độ trên Turso · xung đột với KHACH-TQ-1 / DONVI-1b (không đọc được nhánh)
             · combo giá cực thấp (Phát hiện 6, chỉ đọc code)
GIT:         684f564 hồ sơ soát lần 3, vòng sửa 4, báo cáo và bài học · e1b79f2 vòng sửa 4 (sau đó chỉ thêm một commit ghi kết quả cổng)
BÀI HỌC:     KHOÁ 5 · NGUYÊN TẮC 3 · BỎ 2 — chi tiết ở ## Bài học
```

## Bài học
**KHOÁ (đã làm trong việc này)**
1. Cờ "còn bán" và danh sách mua kèm trả cho App phải khớp đúng điều kiện đường đặt đơn sẽ chặn → ca A1f, A1g.
2. Đơn ngẫu nhiên: trừ tài khoản không kèm tiền khách đưa → ca C3c (hạt lạ của người soát lộ ra, hạt 7 / 8 không thấy).
3. `thu_COMBO1a`, `1b`, `1c` đưa vào `npm test` (1a, 1b trước đó không nằm trong bộ kiểm nên CT1b, CT1a đỏ mà không ai biết).

4. Tách một danh sách thành hai → bài dò chữ khoá cả nơi TẠO lẫn nơi VẼ → ca K8 + VS-K8-NUT.

**KHOÁ (đề xuất, ngoài Phạm vi)**
5. `diemThat.js`: ca đền món LẺ trùng mã với món trong combo TẮT điểm, đền hết → điểm về 0 (hôm nay 10 → 4) — Phát hiện 1.

**NGUYÊN TẮC (đề xuất cho KHUON_LOI.md, máy không tự sửa)**
1. K1 — ghi Phát hiện "hiện chưa chạm tới được" thì phải thử MỌI đường còn mở và kèm số đo. Đã gây: hồ sơ ghi lỗi trừ điểm là chưa chạm tới, người soát chạm được qua đường đền món lẻ.
2. K4 — tăng `PHIEN_BAN` hợp đồng → grep `PHIEN_BAN` trong MỌI `cong_cu/thu_*.js`, kể cả bài không nằm trong `npm test`. Đã gây: 6 bài ghim số 73, chỉ 1 bài lộ ở bộ kiểm.
3. K7 — phiên mở từ kho tải thiếu lịch sử: chạy `git fetch -q --unshallow` TRƯỚC `--day-du`, nếu không ba bài so với gốc đỏ oan và mất ~20 phút.

**BỎ**
1. Phép bắt đột biến nhận nhầm dòng ✓ có chữ "✗" trong tên ca — chỉ một lần, đã sửa ngay trong `dot_bien.py`.
2. Lệnh bị người gác chặn vì viết ghép (cd … ;, heredoc + chạy) — đã có lời hướng dẫn trong chính câu chặn.

## Kết quả cổng (HEAD 684f564, cây sạch)
`node tu_chay/cong.js chay . 26189f2 HEAD viec/COMBO-1c` (gốc = đỉnh COMBO-1b, theo phiếu); `--day-du` chạy trong cổng 1069 s:
- CẢNH BÁO A16: `cong_cu/thu_COMBO1c.js` chạy trên gốc in 126 ca ≠ 140 ca ở head — bài dừng sớm trên gốc (App chưa đặt được combo), đúng như ghi ở `bang_chung_do.txt`.

✓ CỔNG CHẠY ĐẠT

HEAD ĐÃ KIỂM: 684f5646
