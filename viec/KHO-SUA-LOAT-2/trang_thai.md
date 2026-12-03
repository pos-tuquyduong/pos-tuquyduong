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

## Đột biến (cổng A17 / A18) — `python3 viec/KHO-SUA-LOAT-2/dot_bien.py` → 35 đột biến · BẮT 35 · SỐNG 0 · HỎNG 0 · LẠC 0 (sau vòng sửa 1)
| Chỗ vá | Đột biến → ca bắt |
|---|---|
| `duong.js` nhánh `chinh_ton` | BV-CHINH-LOAT → T1 · VS-KHONG-GOI-SUA → T1 |
| quyền chỉnh tay ở đường (hằng CHUA_CHO_CHINH_TAY) | BV-QUYEN → T15 |
| lý do (một hàm ghiNguyenLieu.kiemLyDo) | BV-THIEU-LY-DO → T18 · VS-LY-DO-DAI → T18b · VS-LY-DO-CHEP → T27 |
| lượt chỉ "Đang có" từ màn thật (thay_doi: []) | VS-SUA-KHONG-MANG → T23 |
| một giao dịch (lỗi ô thông tin rollback tồn) | VS-BO-LOI-SUA → T3 |
| 409 tồn đổi kèm id | BV-TON-DOI → T11 · VS-ID-409 → T11 · BV-HIEN-AM → T25 (ra sau mốc, tồn sẽ âm) |
| gọi gocCua (không chép công thức) | VS-CHEP-CHENH → T20 |
| ma_gui | BV-MA-GUI → T13 · VS-MA-GUI-PHIEU → T24 · BV-CHE-DO → T26 (mã của kiểm kê tối) |
| K5: nguyên liệu ngừng dùng chỉnh được | VS-CHAN-NGUNG-DUNG → K5e |
| dòng không chênh không vào phiếu | VS-KHONG-DOI → T8c |
| dòng trùng / số âm | BV-DONG-TRUNG → T21 · VS-SO-AM → T2 |
| màn: ô gõ theo quyền, số máy chủ dùng | BV-O-GO → V1a · VS-O-GO-KHONG-QUYEN → V1b · BV-MAY-GHI → V2 · VS-DA-DOI-CHU → V3 |
| màn: thân MỘT yêu cầu, nút tải lại | BV-THAN-TON → V5 · BV-TAI-LAI → V6 |
| màn: ma_gui gom một chỗ (useMemo theo sua + tonGo) | VS-MA-GUI-CHI-TON → V8b · BV-MA-GUI-CO-DINH → V8b · VS-MA-GUI-LUON-MOI → V8a |
| chọn tất cả | VS-CHON-AN → B1c · BV-MOT-PHAN → B1a · BV-O-CHON-TAT-CA → V7 |
| sắp theo tên | VS-ZA → C1a · BV-MUI-TEN → C1b · BV-BO-MUI-TEN → C1c · BV-TEN-THOAT → V8c |

Tên đủ: BV-CHINH-LOAT, BV-QUYEN, BV-THIEU-LY-DO, VS-LY-DO-DAI, VS-BO-LOI-SUA, VS-KHONG-GOI-SUA, BV-TON-DOI, VS-ID-409, VS-CHEP-CHENH, BV-MA-GUI,
VS-MA-GUI-PHIEU, VS-KHONG-DOI, BV-DONG-TRUNG, VS-SO-AM, BV-O-GO, VS-O-GO-KHONG-QUYEN, BV-MAY-GHI, VS-DA-DOI-CHU, BV-THAN-TON, BV-TAI-LAI, VS-CHON-AN,
BV-MOT-PHAN, BV-O-CHON-TAT-CA, VS-ZA, BV-MUI-TEN, BV-BO-MUI-TEN, VS-LY-DO-CHEP, VS-SUA-KHONG-MANG, BV-HIEN-AM, BV-CHE-DO, VS-CHAN-NGUNG-DUNG,
VS-MA-GUI-CHI-TON, BV-MA-GUI-CO-DINH, VS-MA-GUI-LUON-MOI, BV-TEN-THOAT.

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
