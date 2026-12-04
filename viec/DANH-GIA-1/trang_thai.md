# DANH-GIA-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/DANH-GIA-1` · cây sạch · HEAD = FETCH_HEAD = `9371d6d` (không cần kéo)
- `git log --oneline -3` lúc mở phiên:
  - `9371d6d PHIEU: DANH-GIA-1 — moi danh gia Google lam san, mac dinh TAT (Sonnet, viec thuong) — chu quan duyet mau 03.12 14:40 — chat ban 45`
  - `883f237 Merge pull request #140 from pos-tuquyduong/viec/BAO-MAT-POS-2`
  - `e92ff18 Merge pull request #139 from pos-tuquyduong/viec/KHO-SUA-LOAT-2`
- Mốc `PHIEU: DANH-GIA-1`: `9371d6d`
- Kho mở ở dạng nông (bản chụp cũ): `git fetch --unshallow origin viec/DANH-GIA-1` (skill bước 1.3) — trước đó 3 bài `thu_BH2 / SAOLUUDEM1 / NDAPI1` đỏ oan (`bad revision 'cbbb809..HEAD'`), sau đó `npm test` xanh.
- Stop hook đòi push: đã `git push -u origin viec/DANH-GIA-1`. Không `git config` / `amend` / `rebase` (chủ quán đã quyết 30.10).

## Nhật ký
- 03.12 — đã đọc code vùng sửa; viết `ke_hoach.md` (commit `079cce6`); agent phụ soát kế hoạch (mọi phát hiện đã kiểm lại, đã vào kế hoạch).
- 03.12 — bài thử `cong_cu/thu_DANHGIA1.js` trước: đỏ trên gốc; vá server (`063`, `danhGia.js`, 3 cửa `/api/kh`, nhật ký quầy, `settings.js`, sao lưu); màn quầy; build `client/dist`; hợp đồng `/api/kh` v27.
- 03.12 — bài cũ phải sửa vì thêm nút menu / 3 cửa hợp đồng: `thu_GIAODIEN2`, `thu_GONMENU1`, `thu_GONMENU2`, `thu_HOPDONG_KH` (bản gốc của cả bốn ĐỎ trên code mới → bài sửa thường, không phải "Bài thử cũ sửa").
- 03.12 — `/ra-soat` lần 1 (agent lần đầu chết vì hết hạn mức, chạy lại): KHÔNG ĐẠT, chỉ lỗi nhẹ → vòng sửa 1 (bên dưới).

## Chỗ vá → đột biến (bằng chứng cổng A17 / A18 — `python3 viec/DANH-GIA-1/dot_bien.py`: 56/56 BẮT, 0 SỐNG, 0 LẠC, có đối chứng xanh 77 đạt · 0 hỏng)
| Chỗ vá | Đột biến (tên đầy đủ) | Ca bắt |
|---|---|---|
| link chỉ nhận hai dạng Google (`laLinkGoogle`, `kiemCaiDat`) | BV-LINK-TUY-Y · VS-LINK-CHUA-CHUOI · VS-LINK-HOST-DUOI · VS-LINK-GPAGE-TRONG · VS-LINK-WRITEREVIEW-TIEN-TO | S2 |
| bật cần link (trên giá trị gộp kho + yêu cầu) | BV-BAT-KHONG-LINK · VS-BAT-CHI-YEU-CAU · BV-BO-KIEM-TAT-CA | S1 S4e |
| biên giờ / ngày / công tắc / câu mời / khoá lạ | VS-GIO-KHONG-BIEN · VS-NGAY-BIEN-TREN · VS-CAU-QUA-DAI · VS-KHOA-LA-LOT | S5a S6 S7 |
| khoảng trắng đầu/cuối, null, mảng (vòng sửa 1) | BV-BO-KIEM-KHOANG-TRANG · VS-KIEM-QUEN-NULL-MANG · VS-KIEM-CHI-TRIM-DAU · VS-KIEM-LAI-LOI-CU | S9 S9c |
| chỉ chủ quán đổi / xem nhật ký | BV-BO-CHI-CHU-QUAN-SETTINGS · BV-BO-CHI-CHU-QUAN-NHAT-KY | S8 Q4 |
| tắt thì không có gì | BV-TAT-VAN-MOI · BV-TAT-VAN-GHI · VS-BAT-KHONG-KIEM-LINK-KHO · VS-TAT-THEO-LINK | T1 M19 M21 T4 |
| điều kiện mời (giờ, ngày, đơn) | VS-MOC-GIO-SOM · VS-MOC-GIO-TRE · BV-DON-HUY-VAN-MOI · BV-DON-CHUA-THU · VS-DON-THEO-KHACH-DAT · VS-MOC-NGAY-LECH | M1 M2 M6 M7 |
| tối đa 1 lần / N ngày, đã mở, đã đánh giá | BV-MOI-LAI-TRONG-HAN · VS-MO-LINK-MOI-LAI · VS-DA-DG-MOI-LAI · BV-LUOT-MOI-KHONG-CHAN-DUA | M18c M16 M17 |
| thẻ còn tới khi "đã đánh giá" / hết hạn / đơn huỷ | VS-MO-AN-THE · BV-THE-DON-HUY · VS-DA-DG-KHONG-AN-THE | M11 M18 M12 |
| mặc định 2 giờ / 90 ngày, câu mời, ghi một lần | VS-MAC-DINH-GIO · VS-MAC-DINH-NGAY · VS-CAU-MOI-BO-QUA · VS-MO-GHI-DE · VS-LINK-MO-CU | M2 M3 M22 M10 |
| khách chỉ là khách của token | VS-KHACH-TU-THAN · VS-DOC-KHACH-TU-QUERY | C3 C1b |
| nhật ký: danh sách trắng trường, mới nhất trước | BV-NHAT-KY-LO-TRUONG · VS-NHAT-KY-CU-TRUOC | Q2 Q3 |
| bảng 063 UNIQUE đơn · sao lưu | BV-BO-UNIQUE-DON · BV-BO-SAO-LUU | B3 B4 |
| màn quầy | BV-CONG-TAC-KHONG-KHOA · VS-CONG-TAC-CHI-TAT · VS-CONG-TAC-HOAN-VI · BV-LUU-BAT-LUON-1 · VS-LUU-LINK-KHONG-TRIM · VS-LUU-GIO-KHONG-TRIM · VS-HAM-KHONG-TRIM · VS-MENU-AI-CUNG-THAY · VS-THE-QUYEN-QUAN-LY · BV-BO-NHANH-TAB-DANHGIA | G6 G8 G5 G2 G3 G4 |

Mẻ đột biến đầu bắt lộ 3 lỗ của CHÍNH bài thử (sửa trong bài, không đụng code): `VS-LINK-HOST-DUOI` SỐNG (thêm link `https://evilg.page/…` vào S2) · `BV-MOI-LAI-TRONG-HAN` SỐNG (thêm ca M18c) · `VS-DOC-KHACH-TU-QUERY` SỐNG (thêm ca C1b). Hai đột biến LẠC do chính đột biến viết chưa đúng (`VS-DON-THEO-KHACH-DAT` hỏng trạng thái ca, `BV-LUOT-MOI-KHONG-CHAN-DUA` lệch số tham số) → viết lại.

## Soát độc lập `/ra-soat` — lần 1 (báo cáo agent soát, tóm lược trung thực; lần soát đầu chết vì hết hạn mức, không có kết luận)
KHÔNG ĐẠT — chỉ lỗi NHẸ (không đụng tiền / điểm / ví, không lộ dữ liệu, không ngoài Phạm vi, không file Cấm) → theo LUAT_XAY_APP §6.5: vòng sửa trong phiếu, không hỏi chủ quán.
1. `settings.js:206` ghi `String(value)` nguyên, còn `danhGia.js` kiểm trên giá trị đã trim → qua API trực tiếp, link / công tắc có khoảng trắng lưu được rồi tắt im lặng; `null` lưu thành chuỗi "null" (K4). **Đã sửa:** `kiemCaiDat` chỉ nhận chữ / số, từ chối khoảng trắng đầu/cuối (ca S9, S9b; đỏ trên bản trước, 3 đột biến).
2. Ca G6 tên một đằng, regex một nẻo (K3). **Đã sửa:** regex khớp đúng `disabled={!bat && !chiBatDuoc(link)}`; thêm 2 đột biến hoán vị.
3. Logic Lưu của màn quầy chỉ được kiểm "có chuỗi danh_gia_*" (K3). **Đã sửa:** thêm ca G8 (quét cấu trúc `bat ? '1' : '0'`, trim) + 3 đột biến. Không dựng React ở máy này — ghi rõ ở CHƯA KIỂM.
4. `trang_thai.md` thiếu hồ sơ. **Đã sửa:** tệp này.
5. (nhẹ, thiết kế) màn Lưu gửi đủ 5 khoá nên lần Lưu đầu ghim 2 / 90 vào kho. **Không đổi** — chủ quán thấy số 2 / 90 trên màn rồi bấm Lưu = chủ động chốt; ghi vào Phát hiện (l).
NGHIỆM THU agent soát lần 1: 7/8 có bằng chứng; A7 còn thiếu kết quả `npm test` / `cong.js chay` → xem dưới.
Nghi ngờ agent nêu, đã ghi vào Phát hiện: đơn nạp ví / mua thẻ vẫn được mời · bật lần đầu thì mọi khách có đơn 90 ngày gần nhất có thẻ ngay · đơn đang chờ duyệt hoàn tiền vẫn `completed` nên vẫn mời · khôi phục sao lưu cũ có thể ra dòng mồ côi.

## Soát lại sau vòng sửa 1 — agent độc lập (cùng quy trình)
ĐẠT, không lỗi mới. Bản vá `bay` che đủ đường vào (`settings.js:175` kiểm trước vòng ghi ở `:197-205`, ghi đúng `String(value)` đã kiểm); không luồng hợp lệ nào bị chặn oan (số `24` dạng number, chuỗi rỗng để xoá link, màn quầy luôn gửi chuỗi đã trim: S3 S4a/c/e S5a S9b). Chạy 2 đột biến (VS-KIEM-QUEN-NULL-MANG → S9, BV-LUU-BAT-LUON-1 → G8) BẮT.
Nghi ngờ nhẹ đã xử lý: vài mục của S9 bị 400 cả trên mã cũ (bat `'1 '` khi chưa có link, bat null, link mảng) nên không chứng minh gì → thêm **S9c** (kho ĐÃ có link, công tắc `'1 '` → 400) + đột biến **VS-KIEM-LAI-LOI-CU** (đưa ĐÚNG lỗi vòng soát 1 trở lại; lần viết đầu SỐNG vì bản đó không còn trim nên kiểm giá trị 0/1 vẫn chặn → viết lại cho đúng lỗi cũ, BẮT ở S9c). Còn nhận xét: G6 / G8 chỉ quét cấu trúc (đã ghi trong tên ca); thiếu ca "xoá câu mời bằng chuỗi rỗng" — theo mã vẫn qua (không phải lỗi).

## Đếm nghiệm thu A1–A8 (bằng chứng — bài `cong_cu/thu_DANHGIA1.js`, 77 ca)
- **A1** ✓ link chỉ hai dạng Google (S2 15 link lạ, S3 hai dạng hợp lệ) · công tắc không bật khi trống link (S1, S1b, S4b, S4d; màn: G5 G6 G8) · mời sau N giờ mặc định 2, tối đa 1 lần / N ngày mặc định 90 (M0 khoá bằng ca KHÔNG gửi hai số; M1 M2 ±30 giây; M7 M14 biên 90 ngày; S5a S5b biên cài đặt) · đã mở link thì không mời lại (M16; đã bấm "đã đánh giá" M17).
- **A2** ✓ tắt: GET `moi: null`, POST 404, không ghi dòng (T1–T4, M19, M21), /toi · /don · /voucher · /diem không nhắc đánh giá (T5), ba cửa không token 401 (T6).
- **A3** ✓ đơn hoàn tất + đã thu của khách có tài khoản sau N giờ → ghi bảng (M2–M5b, M6 loại huỷ / hoàn / chưa thu / khách khác / không SĐT); thẻ còn tới khi bấm "đã đánh giá" hoặc hết N ngày (M11–M14b); đơn huỷ / hoàn sau khi mời → thẻ ẩn (M18, M18b). Không có code đẩy thông báo (THONG-BAO-1 chưa gộp — đúng phiếu).
- **A4** ✓ nhật ký quầy (khách, mời lúc, mở link, đã bấm): Q1–Q4; App báo qua `/api/kh`, khách lấy từ token: C1–C4 (kể cả kèm SĐT + id người khác ở thân và query), M10–M12.
- **A5** ✓ câu mời lấy từ Cài đặt: S6 (≤ 200), M22 (mặc định không viết sẵn nội dung đánh giá), M23.
- **A6** ✓ `HOP_DONG_API_KH.md` PHIEN_BAN 27 + "Ghi chú v27" + khối máy đọc 3 cửa + nhật ký v27 + dòng "Đã hẹn" cũ đã sửa; `thu_HOPDONG_KH.js` (134 ca) đòi cả bốn thứ; `ke_hoach.md` có mục "Bản hẹn /api/kh" cho KH-GOOGLE-1.
- **A7** ✓ đỏ trên gốc (`bang_chung_do.txt`: 11 đạt · 66 hỏng, thoát 1) · 56 đột biến 56/56 BẮT · `npm test` / `--day-du` / `cong.js chay` — kết quả cuối ghi ở mục cuối tệp · `/ra-soat` đã chạy (mục trên).
- **A8** ⏳ thử tay của chủ quán (xem CHƯA KIỂM).

## Phát hiện (không sửa — ngoài việc này hoặc cần chủ quán biết)
- (a) "Mời lúc" = lần ĐẦU App đọc sau N giờ (lười, không timer vì Render ngủ). Lời mời không kèm thông báo đẩy → khi THONG-BAO-1 gộp cần một bộ quét hoặc gọi từ chỗ đã có.
- (b) Tắt → `GET /api/kh/danh-gia` trả 200 `{success:true, moi:null}` (App hỏi mỗi lần mở, không nên lỗi); POST trả 404 `KHONG_TIM_THAY`. Khác khuôn XOA-TK-1; không thêm mã lỗi mới.
- (c) "A↔B → 403" của phiếu: ba cửa không nhận id / SĐT nào nên không có cửa để A nhắm B; làm thành 404 `KHONG_TIM_THAY` + dòng của B không đổi (C2, C3).
- (d) Chỉ tính đơn `completed` + `paid` (đơn ghi nợ chưa thu không mời).
- (e) Dọn đơn / dữ liệu thử có thể để lại dòng lời mời mồ côi: vẫn đếm vào "đã mời trong N ngày"; nhật ký dùng JOIN nên không hiện.
- (f) Đơn nạp ví / mua thẻ (không có món) vẫn là đơn hoàn tất → vẫn được mời.
- (g) Khôi phục sao lưu cũ: `pos_danh_gia_moi` khôi phục được còn `pos_orders` thì không (`BANG_KHONG_KHOI_PHUC`, `backup.js`) → có thể reset cờ "đã mở / đã đánh giá". Khoá `danh_gia_*` khôi phục với link bẩn vẫn không mở được nhờ `docCaiDat` kiểm lại link (M21).
- (h) Quản lý (không phải chủ quán) không thấy / không sửa màn này — hiểu "chỉ chủ quán thấy khi đang tắt" thành luôn chỉ chủ quán.
- (i) Đẩy thông báo cần THONG-BAO-1.
- (j) "Đã mở link thì không mời lại" hiểu là mãi mãi (kể cả quá 90 ngày).
- (k) Đơn đang chờ duyệt hoàn tiền (`refund_requested_at`) vẫn `completed` tới khi duyệt → vẫn mời; chấp nhận được.
- (l) Lần Lưu đầu ghim 2 / 90 hiện trên màn vào kho (sau đó đổi `MAC_DINH` trong code không còn tác dụng với quán này).
- (m) Bật lần đầu: mọi khách có đơn đủ điều kiện trong 90 ngày gần nhất có thẻ ngay ở lần mở App kế — chủ quán nên biết trước khi bật.
- (n) `GET /settings` trả mọi khoá cho nhân viên đã đăng nhập (kể cả `danh_gia_link`; link không bí mật).
- (p) Cùng khuôn "kiểm trên bản trim, ghi bản thô" còn ở `settings.js` cho khoá khác (agent soát lần 2 báo): `kho_han_muc_*` (~:153), `voucher_toi_da` (~:179), `signup_mau_voucher_id` (~:183), `KHOA_TOI_DA_PHAN` (~:187). Ngoài Phạm vi DANH-GIA-1 (chỉ phần `danh_gia_*` của `settings.js`), chưa bài thử nào canh — đề xuất một việc riêng.
- (o) Bộ kiểm có "CẢNH BÁO 1" sẵn từ trước việc này: `route GET có lệnh ghi (1) — packages.js:196` (file không nằm trong diff của nhánh; có ở lượt `npm test` đầu phiên). Ngoài Phạm vi, không đụng.

## Ngân sách (phiếu: ~180 dòng code + ~250 dòng test)
- Máy chủ ≈ 170 dòng (`danhGia.js` 108, `063` 18, route / settings / sao lưu ≈ 45) — trong ngân sách.
- Màn quầy ≈ 125 dòng (`DanhGiaGoogle.jsx` 109 + `danhGia.js` + dây nối) — **vượt** vì ngân sách 180 chỉ tính phần máy chủ; màn có nhật ký + công tắc khoá + lưu 5 khoá là điều A1 / A4 / A8 đòi. Không cắt được mà vẫn đạt nghiệm thu.
- Bài thử ≈ 430 dòng (`thu_DANHGIA1.js`) — **vượt** 250: 77 ca + K3 ca biên ±30 giây, 8 lượt đọc song song, quét cấu trúc quầy; mỗi ca ánh xạ một dòng nghiệm thu / luồng hợp lệ K5.

## Báo cáo 7 mục (CLAUDE.md §7)
```
VIỆC:        DANH-GIA-1 — Mời đánh giá Google: làm sẵn hạ tầng, mặc định TẮT
ĐÃ SỬA:      server/utils/danhGia.js (mới: link, cài đặt, lời mời lười, nhật ký) · server/nang_cap/063_danh_gia.js (mới: bảng pos_danh_gia_moi)
             · server/routes/settings.js:138-141,174-176 (chỉ chủ quán + kiểm cài đặt) · server/routes/kh/index.js (3 cửa /danh-gia, /danh-gia/mo, /danh-gia/da-danh-gia)
             · server/routes/kh/quay.js (GET /danh-gia/nhat-ky, chỉ chủ quán) · server/routes/backup.js:114 (sao lưu)
             · client/src/pages/CaiDat/DanhGiaGoogle.jsx + danhGia.js (mới), theCaiDat.js:8, QuanLy/menu.js:77, Settings.jsx (thẻ "Đánh giá Google") · client/dist (build)
             · HOP_DONG_API_KH.md (v27) · 4 bài cũ (GIAODIEN2, GONMENU1, GONMENU2, HOPDONG_KH) · kiem_tra_truoc_khi_giao.js (đăng ký thu_DANHGIA1)
BÀI THỬ:     cong_cu/thu_DANHGIA1.js (77 ca): chạy trên bản chưa vá → ĐỎ (11 đạt · 66 hỏng, thoát 1) ở S1 S2 S5 S8 S9 T1 M2 Q1 B1 B4 G1–G8; sau khi vá → XANH 77/77.
             Đột biến: 56/56 BẮT (viec/DANH-GIA-1/dot_bien.py). 4 bài cũ: bản gốc ĐỎ trên code mới, bản mới XANH.
ĐÃ RÀ K4:    grep "danh_gia" trong server/ → chỉ danhGia.js, settings.js, kh/index.js, kh/quay.js, backup.js (5 file, đã xử lý); ghi pos_settings ngoài PUT /settings
             (chuong-trinh.js, quang-cao.js, tiers.js, giaoHang.js, khoaSaoLuuPos.js, am-thanh.js, database.js) → 7 chỗ, không chỗ nào ghi khoá danh_gia_*;
             đường song song duy nhất = khôi phục sao lưu (Phát hiện g). Cổng kiểm vs chỗ ghi: S9 (vòng sửa 1).
CHƯA KIỂM:   (1) link Google THẬT có mở đúng trang đánh giá không (không gọi Google; bài thử chỉ dựng link giả hợp lệ về dạng);
             (2) màn Quản lý › Đánh giá Google trên iPhone / trình duyệt thật — không dựng React ở đây, chỉ quét cấu trúc + hàm thuần dựng bằng esbuild;
             (3) đua song song THẬT: 8 lượt đọc song song (M5, M5b) xanh nhưng cũng xanh khi gỡ cả ba vế NOT EXISTS trong một lần — đột biến BV-LUOT-MOI-KHONG-CHAN-DUA chỉ bị bắt ở M16, nên "nguyên tử dưới tải" chưa chứng minh được (dựa vào UNIQUE don_id + một câu INSERT … WHERE NOT EXISTS);
             (4) hành vi trên Turso thật (chỉ file libsql tạm); (5) không có thông báo đẩy (THONG-BAO-1 chưa gộp — đúng phiếu);
             (6) A8 thử tay của chủ quán: bấm Quản lý › Cài đặt quán › Đánh giá Google → thấy màn, ô công tắc xám khi chưa dán link; dán link g.page/… → công tắc bấm được; để TẮT cho tới khi có hồ sơ Google Maps.
GIT:         2f7ea630 DANH-GIA-1: đột biến VS-KIEM-LAI-LOI-CU, soát lại vòng sửa 1, số ca 77
             38781a38 DANH-GIA-1: ca S9c (công tắc thừa dấu cách khi kho đã có link) + đột biến VS-KIEM-BO-QUA-CONG-TAC   (tên đột biến sau đó viết lại thành VS-KIEM-LAI-LOI-CU)
             đã push `viec/DANH-GIA-1`; không merge, không PR
BÀI HỌC:     xem mục "## Bài học"
```

## Bài học
- **KHOÁ 1** (đã làm trong Phạm vi) — cổng kiểm và chỗ ghi cùng một giá trị: ca S9 / S9b / S9c + 4 đột biến (`kiemCaiDat` từ chối khoảng trắng đầu/cuối, null, mảng). Lỗi do agent soát bắt: kiểm trên bản `trim` mà settings.js ghi bản thô.
- **KHOÁ 2** (đã làm) — ca quét cấu trúc giao diện phải khớp ĐÚNG biểu thức mã đang dùng: G6 siết, G8 thêm; 5 đột biến phía quầy mới.
- **KHOÁ 3** (đã làm) — đột biến SỐNG mách chỗ hở của bài thử, không phải của code: 3 ca thêm (S2 host đuôi, M18c, C1b) sau mẻ đột biến đầu.
- **NGUYÊN TẮC 1** (đề xuất, ngoài Phạm vi — `KHUON_LOI.md`) — K4: thêm câu "ca 'giá trị có khoảng trắng đầu/cuối, null, mảng' cho MỌI khoá cài đặt có kiểm dạng; cổng kiểm và chỗ ghi dùng chung một giá trị đã chuẩn hoá (DANH-GIA-1)". Chưa có phép máy canh khuôn này.
- **NGUYÊN TẮC 2** (đề xuất, ngoài Phạm vi) — K3: đột biến kiểu "nới phạm vi" (bỏ điều kiện lọc theo khách) phải viết sao cho ca đích còn nguyên trạng thái tới lúc đo (VS-DON-THEO-KHACH-DAT lần 1 đỏ ở ca khác, báo LẠC). Ca "đua song song" chỉ là phép khi đột biến gỡ chỗ chặn làm nó ĐỎ — ở đây không: ghi CHƯA KIỂM, đừng đếm.
- **BỎ** — kho mở ở dạng nông làm 3 bài đỏ oan: đã có luật trong skill (bước 1.3 `--unshallow`), chỉ xảy ra khi phiên mở từ bản chụp cũ.
- **BỎ** — người gác chặn chạy file có chữ TOKEN / SECRET chưa commit và `rm` trong kho: đã có trong skill, làm theo (commit trước, chuyển file nháp bằng `mv`).
- **BỎ** — agent soát chết vì hết hạn mức: sự cố hạ tầng, chạy lại.

## Kết quả kiểm cuối (đứng ở HEAD `2f7ea630`, cây sạch)
- `npm test` → PASS 161 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có sẵn: `packages.js:196` route GET có lệnh ghi — Phát hiện o).
- `node kiem_tra_truoc_khi_giao.js --day-du` → PASS 165 · FAIL 0 · CẢNH BÁO 1; "dist đã commit KHỚP với src hiện tại" ✓.
- `node tu_chay/cong.js chay . 9371d6d^ HEAD viec/DANH-GIA-1`:
  · CẢNH BÁO A16: `cong_cu/thu_HOPDONG_KH.js` chạy trên gốc in 125 ca ≠ 134 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
  ✓ CỔNG CHẠY ĐẠT
  (Cảnh báo A16 của cổng chỉ để người xem: số ca trên gốc 125 ≠ 134 ở head. Mình CHƯA kiểm vì sao (nghi bài dừng sớm trên gốc vì thiếu ba cửa mới); bản head chạy đủ 134 ca, xanh.)

HEAD ĐÃ KIỂM: 2f7ea630

## Chat bàn 45 soát lần cuối (04.12)
- Gộp main sau NGHI-LE-1 (#141) + GIAO-MA-TAI-1 (#142): xung đột hợp đồng + dist. Hợp đồng đánh lại v27 → **v29** (PHIEN_BAN, khối máy đọc, "Ghi chú v29", nhật ký); thu_HOPDONG_KH sửa phép v27 → v29 (≥ 29); dist dựng lại.
- Chạy lại trên bản ghép: thu_DANHGIA1 77 · 0; thu_GIAODIEN2 111 · 0; thu_GONMENU1 79 · 0; thu_GONMENU2 63 · 0; thu_HOPDONG_KH 134 · 0; thu_GIAOMATAI1 59 · 0; thu_NGHILE1 159 · 0.
- --day-du trên bản ghép đủ 5 việc (NGHI-LE-1 + GIAO-MA-TAI-1 + DANH-GIA-1 + HO-SO-2 + P17): PASS 167 · FAIL 1 — FAIL duy nhất thu_NDAPI1 (lỗi môi trường máy soát, y hệt main).
- dot_bien.py chưa chạy lại sau khi đổi số v27 → v29.
HEAD ĐÃ KIỂM: 3c943a31
