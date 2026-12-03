# KHO-SUA-LOAT-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/KHO-SUA-LOAT-2 · cây sạch · HEAD a4dcb82 · FETCH_HEAD a4dcb82 (bằng nhau — không kéo)
- git log --oneline -3:
  - a4dcb82 PHIEU: KHO-SUA-LOAT-2 — chu quan 03.12 07:22 (dong y / trien khai hang muc dang cho) — chat ban 45
  - d5717a1 Merge pull request #134 from pos-tuquyduong/viec/KHO-SUA-LOAT-1
  - b88fead KHO-SUA-LOAT-1: chat ban 45 soat lan cuoi, HEAD DA KIEM 1a5a288b

## Đối chiếu bản chụp — phiên làm tiếp (/lam-viec tiep, 03.12)
- Nhánh viec/KHO-SUA-LOAT-2 · cây sạch · HEAD 35acbd90 · FETCH_HEAD 35acbd90 (bằng nhau — hook mở phiên đã kéo 48384910 → 35acbd90)
- git log --oneline -3:
  - 35acbd90 PHIEU: KHO-SUA-LOAT-2 — chu quan duyet ke hoach 48384910 (3 diem theo de xuat) — chat ban 45
  - 48384910 KHO-SUA-LOAT-2: ghi trang thai (unshallow, npm test xanh)
  - cd18468d KHO-SUA-LOAT-2: ke hoach (cho chu quan duyet) + trang thai

## Tiến độ
- Bước 3 xong: `ke_hoach.md` viết, agent phụ chỉ đọc soát 4 câu → đã sửa kế hoạch theo soát (bỏ tách `chinhTay`, dò `ma_gui` cả `kho_phieu` lẫn
  `kho_chot`, kiểm lý do ≤ 200 trong nhánh mới, thêm ca giao diện V3–V7, ca phải kèm `thay_doi` để đỏ trên gốc, T17 chỉ là ca K5).
- Chủ quán duyệt kế hoạch 03.12 08:10 (phiếu, commit 35acbd90) — 3 điểm theo đề xuất.
- Bước 4: `cong_cu/thu_KHOSUALOAT2.js` ĐỎ trên gốc (6 · 44; sau khi đổi bài: 7 · 43, cả cây gốc 6 · 44) → `bang_chung_do.txt`. Hai lần đổi bài là lỗi của BÀI
  (K2, truy nguyên trước): giá đặt trước phiếu nhận bị kéo về giá lô; đồng hồ giả đứng yên làm phiếu huỷ ở T11 cùng giây với mốc sau → 409 đúng luật gocCua.
- Bước 5: sửa `kiemKe.js` (chinhTayLoat), `duong.js` (PUT nhánh chinh_ton), `chung.js`, `SuaLoat.jsx`, `NguyenLieu.jsx`, `ChinhTonTay.jsx`, `kho.css`,
  bộ kiểm thêm bài; build `client/dist`. Bài 50 đạt · 0 hỏng.
- Bước 6: `npm test -- --day-du` → PASS 160 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có từ trước). Chụp `chup.js` 390 / 820 / 1.280: 8/8 kiểm hành vi đạt, tràn 0 px.

## Đột biến (cổng A17 / A18) — `python3 viec/KHO-SUA-LOAT-2/dot_bien.py` → 47 đột biến · BẮT 47 · SỐNG 0 · HỎNG 0 · LẠC 0 (sau vòng sửa 4)
| Chỗ vá | Đột biến → ca bắt |
|---|---|
| `duong.js` nhánh `chinh_ton` | BV-CHINH-LOAT → T1 · VS-KHONG-GOI-SUA → T1 |
| quyền chỉnh tay ở đường (hằng CHUA_CHO_CHINH_TAY) | BV-QUYEN → T15 |
| lý do (một hàm ghiNguyenLieu.kiemLyDo) | BV-THIEU-LY-DO → T18 · VS-LY-DO-DAI → T18b · VS-LY-DO-CHEP → T27 |
| lượt chỉ "Đang có" từ màn thật (thay_doi: []) | VS-SUA-KHONG-MANG → T23 |
| thay_doi sai dạng kèm "Đang có" → 400 như đường cũ | VS-THAY-DOI-SAI-DANG → T28 |
| một giao dịch (lỗi ô thông tin rollback tồn) | VS-BO-LOI-SUA → T3 |
| 409 tồn đổi kèm id | BV-TON-DOI → T11 · VS-ID-409 → T11 · VS-GOC-GIO-LUU → T11 (so giờ huỷ với giờ MỞ, không giờ lưu) · BV-HIEN-AM → T25 (ra sau mốc, tồn sẽ âm) |
| gọi gocCua (không chép công thức) | VS-CHEP-CHENH → T20 |
| ma_gui | BV-MA-GUI → T13 · VS-MA-GUI-PHIEU → T24 · BV-CHE-DO → T26 (mã của kiểm kê tối) |
| K5: nguyên liệu ngừng dùng chỉnh được | VS-CHAN-NGUNG-DUNG → K5e |
| dòng không chênh không vào phiếu | VS-KHONG-DOI → T8c |
| dòng trùng / số âm | BV-DONG-TRUNG → T21 · VS-SO-AM → T2 |
| màn: ô gõ theo quyền, số máy chủ dùng | BV-O-GO → V1a · VS-O-GO-KHONG-QUYEN → V1b · BV-MAY-GHI → V2 · VS-DA-DOI-CHU → V3 |
| màn: thân MỘT yêu cầu, nút tải lại | BV-THAN-TON → V5 · BV-TAI-LAI → V6 |
| màn: ma_gui gom một chỗ (useMemo theo sua + tonGo) | VS-MA-GUI-CHI-TON → V8b · BV-MA-GUI-CO-DINH → V8b · VS-MA-GUI-LUON-MOI → V8a |
| chọn tất cả (hàm) | VS-CHON-AN → B1c · BV-MOT-PHAN → B1a · BV-O-CHON-TAT-CA → V7 |
| chọn tất cả (chỗ nối ở màn, chạy SuaLoat thật) | VS-CHON-AN-MAN → V9a · VS-TC-AN-MAN → V9a · BV-ARIA-MIXED → V9b · BV-INDET → V9b |
| đơn vị "Đang có" màn gửi | VS-DV-LUU → V10 |
| kiem từ /kho/ton xuống bảng (NguyenLieu thật) | VS-KIEM-MOC → V11 · BV-KIEM-PROP → V11 · VS-KIEM-TON → V11 |
| sắp theo tên (C1c/V8c chạy NguyenLieu thật) | VS-ZA → C1a · BV-MUI-TEN → C1b · BV-BO-MUI-TEN → C1c · VS-BAM-TEN → C1c · BV-SAP-TEN → C1c · BV-TEN-THOAT → V8c |

Tên đủ: BV-CHINH-LOAT, BV-QUYEN, BV-THIEU-LY-DO, VS-LY-DO-DAI, VS-BO-LOI-SUA, VS-KHONG-GOI-SUA, BV-TON-DOI, VS-ID-409, VS-CHEP-CHENH, BV-MA-GUI,
VS-MA-GUI-PHIEU, VS-KHONG-DOI, BV-DONG-TRUNG, VS-SO-AM, BV-O-GO, VS-O-GO-KHONG-QUYEN, BV-MAY-GHI, VS-DA-DOI-CHU, BV-THAN-TON, BV-TAI-LAI, VS-CHON-AN,
BV-MOT-PHAN, BV-O-CHON-TAT-CA, VS-ZA, BV-MUI-TEN, BV-BO-MUI-TEN, VS-LY-DO-CHEP, VS-SUA-KHONG-MANG, BV-HIEN-AM, BV-CHE-DO, VS-CHAN-NGUNG-DUNG,
VS-MA-GUI-CHI-TON, BV-MA-GUI-CO-DINH, VS-MA-GUI-LUON-MOI, BV-TEN-THOAT, VS-THAY-DOI-SAI-DANG, VS-CHON-AN-MAN, VS-TC-AN-MAN, BV-ARIA-MIXED,
BV-INDET, VS-DV-LUU, VS-BAM-TEN, BV-SAP-TEN, VS-GOC-GIO-LUU, VS-KIEM-MOC, BV-KIEM-PROP, VS-KIEM-TON.

K5d (kiểm kê tối ngay sau lượt chỉnh loạt) là ca canh KHÔNG có đột biến: thử VS-CHOT-KIEM-KE (ghi kho_chot che_do 'kiemke') → LẠC (đỏ T7/T8b/T9, K5d vẫn xanh) → đã bỏ.
Mình chưa dựng được bản sửa hợp lý nào của chinhTayLoat làm kiểm kê tối bị chặn (kiểm kê đọc mốc MỚI sau lượt) — ghi CHƯA KIỂM.

- Hook dừng báo bộ kiểm ĐỎ (thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1): kho nông (shallow), thiếu commit `cbbb809`. Đã `git fetch --unshallow`
  (chỉ tải lịch sử, không đổi file) → `npm test` PASS 155 · FAIL 0 · CẢNH BÁO 1.

## Phát hiện
- `server/kho/duong.js` `/chinh-tay` (và `/phieu/:id/tu-choi|huy|sua`) dùng `lyDoCua` = `String(ly_do ?? '')` → nhận ly_do là SỐ, không giới hạn 200 ký tự.
  Đổi luật chinhTay nằm trong Cấm của phiếu → không sửa; việc sau có thể gọi `ghiNguyenLieu.kiemLyDo` (K4).
- Các màn kho khác (NhanHang, PhaChe, PhatSinh, TheNguyenLieu) giữ ma_gui bằng `useState` + `setMaGui` rải rác — cùng khuôn lỗi 1 vòng soát; người soát
  chưa thấy lỗ cụ thể ở đó. Ngoài Phạm vi việc này.
- `QUYET_DINH_CHU_QUAN.md` dòng 403 (01.12) còn ghi "không sửa 'Đang có' trong bảng" — chủ quán đổi 03.12 07:22 (phiếu này). Chat ghi sổ lần sau.

## Soát độc lập — vòng 1 (/ra-soat, agent general-purpose) — báo cáo chép nguyên văn
KHÔNG ĐẠT. Các lỗi đều nhẹ: không lỗi nào đụng tiền, điểm, ví hay lộ thông tin, nên đủ điều kiện sửa nhanh trong phiếu này.

Đã tự chạy: thu_KHOSUALOAT2 50 · 0; --cay-goc a4dcb82a 6 · 44; dot_bien 26/26 BẮT; --day-du PASS 160 · FAIL 0 · CẢNH BÁO 1, dist KHỚP src; 9 đột biến tự thêm → 6 BẮT, 3 SỐNG.

```
LỖI TÌM ĐƯỢC:
1. client/src/pages/Kho/SuaLoat.jsx:89 (ap) — "Áp ±%" đổi ô giá qua setSua nhưng KHÔNG tạo ma_gui mới (datO :86 và datTon :87 thì có), là đường song song bị quên.
   Kịch bản: lưu lượt có "Đang có", máy chủ đã ghi nhưng mất mạng lúc trả lời. Màn báo lỗi, giữ ô, giữ ma_gui. Người dùng tick dòng, bấm Áp % rồi lưu lại → cùng ma_gui
   → kiemKe.js:271 trả da_co → duong.js:93 bỏ qua thay_doi mới → màn vẫn báo "Đã lưu". Giá vừa áp MẤT ÂM THẦM.
   Sửa: thêm setMaGui(maGuiMoi()) trong ap. — K4 (cùng lỗ với datO/datTon), K3 (không ca nào khoá).
2. server/kho/kiemKe.js:294 — phép `g.hien + d.dc < -SAI_SO → 409 KHO_TON_DOI` KHÔNG có ca thử nào. Đột biến tự thêm X-BO-HIEN-AM (`if (0)`) → bài vẫn xanh trọn (SỐNG).
   Ca này xảy ra được thật: bán ra sau lúc mở màn nhiều hơn số người gõ → tồn có thể bị ghi âm. A3 đòi "tồn đổi → 409" mà chỉ nhánh gocCua (T11) được khoá. — K3.
3. Lượt CHỈ có "Đang có" từ màn thật (D5(2)) không được khoá trong `npm test`: thanLuu (chung.js) LUÔN gửi `thay_doi: []`, còn T23 gửi thân KHÔNG có thay_doi.
   Đột biến X-SUA-KHONG-MANG (duong.js:93 bỏ `.length`) → bài xanh (SỐNG). Chỉ chup.js phủ luồng này, mà chup.js không chạy trong bộ kiểm hay cổng. — K3 / K5.
4. server/kho/kiemKe.js:271 — vế `c.che_do === 'chinhtay'` không có ca (X-BO-CHE-DO SỐNG). Tác hại thấp vì màn sinh UUID, nhưng vẫn là một phép không được khoá. — K3.
5. server/kho/duong.js:90–91 chép lại luật lý do của ghiNguyenLieu.js:128–130, và hai biểu thức đã lệch nhau: duong.js dùng `String(ly_do ?? '')` → chấp nhận
   ly_do không phải chuỗi (vd số 123); ghiNguyenLieu.cong đòi `typeof === 'string'`. Gọn hơn: export một hàm kiểm lý do từ ghiNguyenLieu rồi gọi ở cả hai chỗ.
   Cùng khuôn: câu 403 "Chủ quán chưa cho bạn chỉnh tồn tay…" chép hai nơi (duong.js:89 và :475) → đặt một hằng có tên. — K4, mức nhẹ.

NGHI NGỜ:
- Hai yêu cầu đồng thời cùng ma_gui: cả hai qua bước dò ở kiemKe.js:270 trước khi ghi → lần sau vấp UNIQUE → loiGhiKho có thể báo 409 TEN_TRUNG thay vì da_co.
  Phụ thuộc mức cô lập của trongGiaoDich trên Turso. Chưa đo.
- NguyenLieu.jsx: tenChieu còn giữ sau khi thoát bảng sửa; vào lại thì mũi tên hiện ngay trong khi ô sắp xếp đang chỉ mục khác. Ô chọn sắp xếp không bỏ được mũi
  tên nếu chọn lại đúng mục đang chọn (onChange không chạy). Chỉ là giao diện.
- kiemKe.js:283 truy vấn tên nguyên liệu TRƯỚC khi kiểm số. Không sai, chỉ lệch thứ tự so với chinhTay.
- Hai luồng K5 kế hoạch tự liệt kê chưa có ca riêng: (4) nguyên liệu ngừng dùng chỉnh tồn được; (5) kiểm kê tối chạy ngay sau một lượt chỉnh loạt.
- Ngân sách: diff --stat server + client/src = 148 thêm / 35 bớt (thực tăng 113). Vượt nhẹ ~120 nếu đếm dòng thêm.
- Đường tiền / tồn kho đều ổn: chênh từ gocCua theo mốc; một giao dịch; quyền chỉnh tay ở máy chủ; chinhTay cũ không đổi một dòng.

NGHIỆM THU: 10/12 mục có bằng chứng · 2 mục đang trong tiến trình (D4, D5)
  A1 có · A2 có · A3 có, còn LỖ (lỗi 2) · A4 có · A5 có · B1 có · C1 có ("giữ ô khi đổi thứ tự" chỉ ở chup.js) · D1 có · D2 có · D3 có (3 đột biến tự thêm SỐNG)
  · D4 đang chạy · D5 chờ chủ quán thử tay

CHƯA SOÁT ĐƯỢC: không chạy lại chup.js; không chạy cong.js chay và /soat-bao-mat; không thử Turso thật (cô lập giao dịch, hai yêu cầu cùng ma_gui song song);
  không thử trình duyệt thật cho indeterminate và lỗi mất mạng ở lỗi 1.

BÀI HỌC:
- KHOÁ: mọi chỗ đổi dữ liệu sẽ gửi đi phải đổi ma_gui — gom một chỗ, khỏi phải nhớ từng chỗ (lỗi 1).
- NGUYÊN TẮC: ca "phải KHÔNG bị chặn" phải gửi ĐÚNG thân màn thật gửi (dùng chính thanLuu), không phải thân tự dựng gọn hơn.
- NGUYÊN TẮC: chép một hàm có sẵn (chinhTay → chinhTayLoat) thì mỗi phép chặn được chép phải có một ca + một đột biến.
- NGUYÊN TẮC: luật lý do / câu báo quyền dùng ở ≥ 2 route → một hàm hoặc một hằng (lỗi 5).
```

## Vòng sửa 1 (03.12) — theo đúng 5 lỗi soát vòng 1
1. `SuaLoat.jsx`: `maGui = useMemo(maGuiMoi, [sua, tonGo])` — MỘT chỗ; bỏ 3 lời gọi setMaGui rải rác. Áp % / Bỏ hết / lưu xong đều đổi mã; lỗi mạng giữ mã. Ca V8a/V8b (chạy
   SuaLoat.jsx thật với bộ hook tối giản, bấm thật Áp, gọi onLuu) + 3 đột biến.
2. Ca T25 (phát sinh ra sau mốc → 409 KHO_TON_DOI id Kỷ tử) + BV-HIEN-AM.
3. T8/T23 gửi đúng thân màn (`thay_doi: []`); T9 giữ thân không có thay_doi. VS-SUA-KHONG-MANG.
4. Ca T26 (ma_gui của kiểm kê tối, cùng người → 409 MA_GUI_TRUNG) + BV-CHE-DO; K5d kiểm kê tối ngay sau lượt chỉnh loạt → 200.
5. `ghiNguyenLieu.kiemLyDo` (export) dùng ở `cong` và ở nhánh chinh_ton của PUT; hằng `CHUA_CHO_CHINH_TAY` cho `/chinh-tay` + bảng. Ca T27 (ly_do 123 → 400).
Thêm theo NGHI NGỜ: K5e (nguyên liệu ngừng dùng) + VS-CHAN-NGUNG-DUNG; NguyenLieu.jsx thoát bảng → `setTenChieu(null)` (V8c, BV-TEN-THOAT — ca này dò chuỗi
nguồn, không chạy màn NguyenLieu).
Kiểm: bài 58 · 0; cây gốc 8 · 50; trước sửa 55 · 3 (đỏ T27, V8b, V8c); đột biến 35/35 BẮT; `npm test -- --day-du` PASS 160 · FAIL 0 · CẢNH BÁO 1, dist khớp src;
`chup.js` 8/8 hành vi, tràn 0 px ở 390/820/1.280.
Chưa xử lý (NGHI NGỜ của soát, ghi lại): hai yêu cầu đồng thời cùng ma_gui trên Turso (có thể 409 TEN_TRUNG thay vì da_co) — chưa đo được ở máy; ô sắp xếp chọn
lại đúng mục đang chọn không bỏ mũi tên (onChange không chạy) — nhẹ, để chủ quán thử tay.

## Soát độc lập — vòng 2 (/ra-soat, agent general-purpose) — báo cáo chép nguyên văn
```
KHÔNG ĐẠT — mọi lỗi NHẸ (không lỗi nào làm sai tồn kho / tiền / điểm / ví, không lộ thông tin, không ngoài Phạm vi). Cả 5 lỗi vòng 1 đã sửa thật; còn lại là lỗ của bài
thử ở phần NỐI giao diện (6 đột biến tự thêm SỐNG theo 3 cặp) + một chỗ máy chủ nuốt im lặng thân sai dạng.

Đã tự chạy: thu 58 · 0; --cay-goc 35acbd90 8 · 50; dot_bien 35/35 BẮT (đối chứng 58 · 0); --day-du PASS 160 · FAIL 0 · CẢNH BÁO 1, dist KHỚP src;
12 đột biến tự thêm → 3 BẮT, 9 SỐNG (3 tương đương: X-DOITON-QUYEN, X-GOC-TON, X-INDET riêng lẻ).

Kiểm lại 5 lỗi vòng 1 — cả 5 đã sửa thật: (1) SuaLoat.jsx:38 useMemo(maGuiMoi, [sua, tonGo]) + V8a/V8b chạy thật, 3 đột biến BẮT ✓ (2) kiemKe.js:294 T25 + BV-HIEN-AM ✓
(3) T23 thay_doi: [] + VS-SUA-KHONG-MANG ✓ (4) kiemKe.js:271 T26 + BV-CHE-DO ✓ (5) ghiNguyenLieu.kiemLyDo (123-129) dùng ở cong + duong.js:90; CHUA_CHO_CHINH_TAY
(duong.js:423), grep 1 chỗ; T27 + VS-LY-DO-CHEP ✓

LỖI TÌM ĐƯỢC:
1. SuaLoat.jsx:144-145 — ô "Chọn tất cả" nối vào ds chỉ kiểm qua hàm thuần; X-CHON-AN (chonTatCa(dl.nguyen_lieu, s)) và X-TC-AN SỐNG 58 · 0. D3 nêu đích danh đột biến
   "tick cả dòng ẩn"; VS-CHON-AN chỉ phá chung.js. Mã hiện tại đúng. — K3 / K4 — NHẸ
2. SuaLoat.jsx:144 — trạng thái "một phần" chỉ kiểm bằng dò chuỗi (V7b). X-ARIA-MIXED, X-INDET SỐNG. D2 đòi khoá nhánh vẽ đủ 3 trạng thái. — K3 — NHẸ
3. NguyenLieu.jsx:45-46 — bamTen và áp thứ tự không có ca chạy thật (C1c, V8c regex nguồn). X-BAMTEN, X-SAP-BO SỐNG; chỉ chup.js phủ (ngoài bộ kiểm). — K3 — NHẸ
4. SuaLoat.jsx:108 — đơn vị chinh_ton màn dựng không được khoá trong npm test; X-DV-LUU (gửi don_vi_luu: 2000 kg thay vì 2000 g) SỐNG vì tonMan thiếu don_vi_chon.
   Mã hiện tại đúng (tinh.js:319); đường TỒN KHO nên chốt khoá. — K3 — NHẸ
5. duong.js:93 — nhánh chinh_ton kèm thay_doi sai dạng (object) bỏ qua im lặng: ghi tồn, trả 200; đường cũ trả 400 THAY_DOI_SAI. Màn thật không gửi dạng này.
   Sửa: chỉ bỏ qua sua khi thay_doi thiếu hoặc mảng rỗng. — K4 — NHẸ
6. SuaLoat.jsx:86-87 — datO / datTon còn cặp { ...; } thừa. — Đơn giản — NHẸ

NGHI NGỜ: hai yêu cầu cùng ma_gui song song trên Turso → TEN_TRUNG thay vì da_co (chưa đo; đã ghi) · useMemo không phải lời hứa cache của React — bỏ cache thì
gửi lại có mã mới → 409 KHO_DA_KIEM (phía an toàn, không ghi đôi) · ô sắp xếp chọn lại đúng mục đang chọn không bỏ mũi tên (đã ghi) · mayCua(n) gọi 4 lần/dòng (thừa,
không sai) · chinhTayLoat chép khung chinhTay (kế hoạch duyệt cho phép; phần tính chênh gọi gocCua/kiemMoc/ghiKK/boDoi — VS-CHEP-CHENH BẮT).

K5: thân cũ K5a · quản lý chỉ ô thông tin K5c · chỉ "Đang có" T23 · cả hai T1 · ngừng dùng K5e · phiếu chờ T20 · kiểm kê tối sau lượt K5d · /chinh-tay K5b · gửi lại T13/V8a
· quản lý được tick T16 — không bị chặn oan. K1: số liệu khớp lần chạy lại. Tồn/tiền: chênh từ gocCua theo mốc, quyền ở máy chủ, một giao dịch; không trường tiền mới.
P1: dist KHỚP. Ngân sách server + client/src: +160 / −42.

NGHIỆM THU: 10/10 mục tới lượt có bằng chứng · D4, D5 đang trong tiến trình
  A1 có · A2 có · A3 có · A4 có · A5 có · B1 có (phần nối chỉ chup.js — lỗi 1–2) · C1 có (nút đổi chiều chỉ chup.js — lỗi 3) · D1 có · D2 có (3 trạng thái vẽ thật 1)
  · D3 có (6 đột biến tự thêm SỐNG ở phần nối) · D4 đang · D5 chờ chủ quán

CHƯA SOÁT ĐƯỢC: không chạy lại chup.js · không chạy cong.js chay, /soat-bao-mat · không thử Turso thật · không thử trình duyệt thật cho "–" và mất mạng thật.

BÀI HỌC:
- KHOÁ: mỗi phép chặn phía màn phải có ca CHẠY THẬT SuaLoat.jsx / NguyenLieu.jsx qua chayMan — không dò chuỗi nguồn (chọn tất cả theo dòng hiện, "–", bấm Tên hai lần,
  đơn vị chinh_ton).
- KHOÁ: dữ liệu giả của bài thử màn phải có đủ trường máy chủ thật trả (don_vi_chon) — thiếu thì nhánh dự phòng che lỗi đơn vị.
- NGUYÊN TẮC (K3): đột biến phiếu nêu đích danh phải phá ở CHỖ NỐI trên màn, không chỉ ở hàm thuần.
- NGUYÊN TẮC (K4): thêm nhánh mới vào route cũ thì đầu vào sai dạng phải bị từ chối giống nhánh cũ, không bỏ qua im lặng.
(Script đột biến tự thêm của người soát: <nháp>/dotbien_soat.py — ngoài kho.)
```

## Vòng sửa 2 (03.12) — theo đúng 6 lỗi soát vòng 2
1–2. Ca V9a / V9b chạy SuaLoat.jsx THẬT (chayMan): dl có Kỷ tử ẩn, bấm "Chọn tất cả" → aria-checked true, Áp 10 % chỉ đổi 2 dòng hiện; bỏ một dòng → checked false ·
     aria-checked "mixed" · ref đặt indeterminate true. Đột biến VS-CHON-AN-MAN, VS-TC-AN-MAN, BV-ARIA-MIXED, BV-INDET (= X-CHON-AN, X-TC-AN, X-ARIA-MIXED, X-INDET).
3. `chayMan` tổng quát (file màn + vỏ thay file con + chạy useEffect một lần); C1c / V8c CHẠY NguyenLieu.jsx thật (SuaLoat thay vỏ rỗng để đọc props): bấm Tên Z→A → A→Z,
   chọn ô sắp xếp → null, đang sắp khác bấm Tên → az, thoát rồi vào lại → null. Đột biến VS-BAM-TEN, BV-SAP-TEN (= X-BAMTEN, X-SAP-BO) + BV-BO-MUI-TEN, BV-TEN-THOAT.
4. Ca V10: ton có don_vi_chon như /kho/ton trả → màn gửi { so "2000", don_vi "g" }. VS-DV-LUU (= X-DV-LUU).
5. `duong.js`: chỉ bỏ qua `sua` khi thay_doi thiếu hoặc mảng rỗng; sai dạng → sua trả 400 THAY_DOI_SAI. Ca T28 (ĐỎ trước sửa: HTTP 200) + VS-THAY-DOI-SAI-DANG.
6. `SuaLoat.jsx` datO / datTon về dạng biểu thức.
Kiểm: bài 62 · 0; trước sửa 61 · 1 (đỏ T28); cây gốc 9 · 53; đột biến 43/43 BẮT; script đột biến của người soát chạy lại trên HEAD: 11/12 BẮT, còn X-DOITON-QUYEN SỐNG
(người soát đã xếp tương đương — tonGo chỉ có khi ô hiện); `npm test -- --day-du` PASS 160 · FAIL 0 · CẢNH BÁO 1, dist khớp src; `chup.js` 8/8, tràn 0 px.
Không làm (NGHI NGỜ, không phải lỗi): gộp mayCua(n) lặp — đổi thêm mã màn chỉ để bớt `find` trên vài chục dòng, không đáng rủi ro.

## Soát độc lập — vòng 3 (/ra-soat, agent general-purpose, vòng cuối) — báo cáo chép nguyên văn
```
KHÔNG ĐẠT — mọi lỗi NHẸ (không sai tồn kho / tiền / điểm / ví, không lộ thông tin, không ngoài Phạm vi). Cả 6 lỗi vòng 2 đã sửa thật. Còn 2 chỗ bài thử chưa khoá
(tìm bằng đột biến tự thêm; mã hiện tại đúng).
Đã tự chạy: thu 62 · 0; --cay-goc 35acbd90 9 · 53; dot_bien 43/43 BẮT; --day-du PASS 160 · FAIL 0 · CẢNH BÁO 1, dist KHỚP src; 9 đột biến tự thêm → 6 BẮT, 3 SỐNG.
Kiểm lại 6 lỗi vòng 2 — đã sửa cả 6: (1–2) V9a/V9b; (3) C1c/V8c chạy NguyenLieu thật; (4) V10; (5) duong.js:93 + T28; (6) datO/datTon.

LỖI TÌM ĐƯỢC:
1. cong_cu/thu_KHOSUALOAT2.js:263-268 (T11) + server/kho/kiemKe.js:291 — phép "phiếu bị huỷ sau lúc mở màn → 409 KHO_TON_DOI" (gocCua so huy_luc >= moc_luc) KHÔNG
   được khoá. Đột biến X5 gocCua(tx, d.m, mc.moc, mocLuc) → gocCua(tx, d.m, mc.moc, luc) → bài vẫn 62 · 0 (SỐNG). Lý do: đồng hồ giả đứng yên ở 08:00 nên lúc huỷ
   = moc_luc = luc. Mã hiện tại đúng. Sửa: T11 đặt giờ mở màn < giờ huỷ < giờ lưu. — K3 — NHẸ (nhưng nằm trên đường tồn kho)
2. client/src/pages/Kho/NguyenLieu.jsx:35 và :66 — phần NỐI kiem từ /kho/ton vào bảng sửa không có ca khoá. X14 bỏ moc, moc_luc khỏi setKiem (mọi lượt "Đang có" →
   400 KHO_MOC_SAI); X15 bỏ prop kiem={kiem} (cột "Đang có" không thành ô gõ); X16 ton_kiem: [] (ô không tính phiếu chờ) — cả ba SỐNG. Chỉ chup.js phủ (không
   nằm trong bộ kiểm). Sửa: ca C1c dùng api giả trả /kho/ton đủ duoc_chinh_tay/ton_kiem/moc/moc_luc → so props.kiem SuaLoat nhận, kèm 3 đột biến. — K3 — NHẸ
NGHI NGỜ: chưa đo trên Turso độ trễ nhiều dòng trong MỘT giao dịch (≈3 truy vấn/dòng + ghiKK; luuKiem đã chạy kiểu này trên production) · hai yêu cầu cùng ma_gui
song song → TEN_TRUNG thay vì da_co (không ghi đôi, chưa đo) · ô number gõ lại đúng số hiện lệch ≤1e-13, daDoiTon coi là không đổi — đúng.
NGHIỆM THU: 10/10 mục tới lượt có bằng chứng · D4, D5 đang trong tiến trình (A3: nhánh 409 do huỷ khoá yếu — lỗi 1; D3: 3 đột biến SỐNG ở phần nối NguyenLieu, 1 ở T11)
CHƯA SOÁT ĐƯỢC: chup.js · cong.js chay, /soat-bao-mat · Turso thật · trình duyệt thật cho "–" và mất mạng thật · câu "script đột biến của người soát 11/12 BẮT" (nháp).
BÀI HỌC:
- KHOÁ: ca "tồn đổi do huỷ / từ chối sau lúc mở" phải đặt ba mốc giờ KHÁC nhau (mở < huỷ < lưu).
- NGUYÊN TẮC (K3): dữ liệu màn cha truyền xuống (props từ phản hồi máy chủ) là một chỗ nối — cần ca chạy màn cha thật so props con nhận.
K4/K5/K1/tồn kho/ranh giới phiếu: đọc theo code thật, không lỗi thêm. Đơn giản: kiemKe.js:283 SELECT tên từng dòng gộp được bằng IN (…); thứ tự KHO_SO_AM trước
KHONG_THAY ngược chinhTay — không đáng sửa ở vòng cuối. Ngân sách +159 / −41.
```

## Vòng sửa 4 (03.12) — chat soát thay (hết 3 vòng, lần soát cuối chỉ còn lỗi NHẸ — LUAT_XAY_APP §6.5)
Chỉ đúng 2 lỗi soát vòng 3 nêu; mã chạy thật không đổi, chỉ bài thử + đột biến:
1. T11 đặt ba mốc giờ: mở màn 08:10 < huỷ 08:20 < lưu 08:30 → phép gocCua so huy_luc với moc_luc (không với giờ lưu) được khoá. VS-GOC-GIO-LUU (= X5) BẮT.
2. Ca V11: NguyenLieu.jsx thật, api giả trả /kho/ton đủ duoc_chinh_tay / ton_kiem (gồm phiếu chờ) / moc / moc_luc (+ một trường lạ) → props kiem SuaLoat nhận ĐÚNG
   4 trường. VS-KIEM-MOC, BV-KIEM-PROP, VS-KIEM-TON (= X14, X15, X16) BẮT.
Kiểm: bài 63 · 0; cây gốc 9 · 54 (T11, V11 đỏ trên gốc); đột biến 47/47 BẮT; script đột biến người soát vòng 3: 9/9 BẮT.
Không làm (gợi ý "đơn giản" của soát, người soát ghi "không đáng sửa ở vòng cuối"): gộp SELECT tên thành IN (…); đảo thứ tự KHO_SO_AM / KHONG_THAY.
SOÁT LẦN CUỐI: chat soát thay
