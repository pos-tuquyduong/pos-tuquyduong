# KHO-DON-VI-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/KHO-DON-VI-2 · cây sạch · HEAD e9fc48b · FETCH_HEAD e9fc48b (bằng nhau — không kéo)
- git log --oneline -3:
  - e9fc48b PHIEU: KHO-DON-VI-2 — don vi nguyen lieu thong nhat + o so thong minh (chu quan duyet 05.12 11:08) — chat ban 46
  - eb5eab8 Merge pull request #148 from pos-tuquyduong/viec/HUONG-DAN-PHA-1
  - ea3de22 HUONG-DAN-PHA-1: chat ban 46 soat lan cuoi — ghep main, 78/78, dot bien 71/71, HEAD DA KIEM b1a2c827
- Phiên bị khởi động lại một lần ở bước 2 (đang đọc code, chưa sửa file nào) — làm tiếp, không ảnh hưởng.

## Lệnh chủ quán dặn thêm (05.12 11:18, kèm lệnh /lam-viec)
Rời ô số thì ô tự hiện lại số đã hiểu kèm đơn vị (vd "10.000 g"), bấm vào sửa được như thường; màn "Xem lại & lưu" liệt kê từng dòng "cũ → mới" theo
đơn vị hiện; sai thì quay lại sửa, chưa ghi gì. Có ca thử cho hai điểm này. Làm đúng mẫu tab ④ "Mẫu màn mới đợt B".
- Máy KHÔNG mở được bản mẫu (artifact) — người gác chặn công cụ artifact (CC-LA). Làm theo chữ của phiếu + lời dặn trên; xem `## Câu hỏi`.

## Câu hỏi
- (không chặn việc) Máy không đọc được tab ④ "Mẫu màn mới đợt B" (người gác chặn công cụ artifact). Đã làm theo chữ phiếu (B1–B4) + lời dặn 11:18.
  Nhờ chat soát so màn thật với mẫu; lệch chỗ nào thì ghi vào phiếu vòng sau.

## Tiến độ
- Bước 3: `ke_hoach.md` + agent phụ chỉ đọc soát 4 câu → sửa kế hoạch theo (Phát hiện XemPhieu / DatHang / QuyCach; chốt Number cạnh ô; khôi phục tệp thiếu cột).
- Bước 4: `cong_cu/thu_KHODONVI2.js` ĐỎ trên gốc (5 đạt · 85 hỏng) → `bang_chung_do.txt`. Bài đổi 3 lần sau đó (K2 — lỗi của BÀI: bộ dựng đòi `export default`;
  phần màn dừng sớm khi thiếu file; thêm ca B1-20b, B3g-4) → bằng chứng đỏ chạy lại bằng `dot_bien.py --cay-goc e9fc48b` (ghi trong bang_chung_do.txt).
- Bước 5: sửa xong; bài 112 đạt · 0 hỏng. Một lỗi của mình giữa chừng: chú thích chèn giữa dòng `hienLai` nuốt nửa biểu thức → bài sập, sửa ngay.
- Bước 6: `npm test` lần đầu đỏ 12 mục. Truy nguyên (K2): kho bản chụp nông (BH2 / SAOLUUDEM1 / NDAPI1 — `git fetch --unshallow`); import `soLuong`
  thiếu đuôi `.js` (Node ESM của KHOMON1 / KHOTHE1 / GONMENU1 / KHOSUALOAT1); CSS mã hex (GIAODIEN4b → `var(--do)` / `var(--phu)`); SAOLUU2 B1 / F1 là lỗi
  THẬT của mình — khôi phục đổi cả dòng hệ số 0 (che lỗi CHECK) và cả bản sao lưu ghi SAU 065 → thêm điều kiện hệ số = 1 và mốc ngày 065 (ca A2h, A3f).
  Hai bài cũ đổi vì hành vi ĐƯỢC DUYỆT đổi (luật 6.8 — bài sửa thường, đỏ trên gốc): KHODONVI1 T13d (gửi số đã đọc), KHOSUALOAT2 V2 / V10 ("800 g", số).
- Cổng: `node tu_chay/cong.js chay . e9fc48b^ HEAD viec/KHO-DON-VI-2` → ✓ CỔNG CHẠY ĐẠT (cảnh báo A16: bài mới trên gốc in 103 ca ≠ head vì phần màn SẬP
  khi chưa có soLuong.js — đúng dự kiến) — lần đó chạy trên 7448fea0 (trước vòng sửa 1).
- Cổng sau VÒNG SỬA 2: `node tu_chay/cong.js chay . e9fc48b^ HEAD viec/KHO-DON-VI-2` trên HEAD b45945c1 → ✓ CỔNG CHẠY ĐẠT (cảnh báo A16: gốc in 114 ca ≠ 127 —
  phần màn SẬP trên gốc). Lần chạy giữa chừng trên HEAD cũ đỏ A16 vì hồ sơ ghi 122 ca → đã chép lại 127.
- Vòng sửa 1 (theo soát độc lập dưới): Nhận hàng / Phát sinh dùng `OSoLuong` + điền sẵn `soViet` (không `String(số)`), `hopLe` một phép đọc;
  065 đọc cả `he_so_doi`; `hienLuong` không đổi lên kg / lít (A1 — phiếu nói rõ "công thức HIỆN g"; KHOMON1 C6d sửa theo, đỏ trên gốc); bỏ `.catch(() => [])`
  ở mốc 065; thân cũ giữ đơn vị lưu gửi lên (chỉ cột hiện theo `hienChuan`); bỏ tham số chết `batBuoc`; `nhapHopLe` / `dongGui` đọc một lần.
  Ca mới N0–N3, A1c, A2i, A3g. Bài 122 đạt · 0 hỏng · `npm test --day-du` PASS 170 · FAIL 0 · CẢNH BÁO 1 · đột biến 49 / 49 BẮT.

## Đột biến (cổng A17 / A18) — `python3 viec/KHO-DON-VI-2/dot_bien.py`
| Chỗ vá | Đột biến → ca bắt |
|---|---|
| `soLuong.docSo` dấu phẩy / nghìn / chấm lẻ | BV-PHAY → B1-02 · VS-PHAY-NGHIN → B1-09 · BV-NGHIN → B1-08 · VS-NGHIN-0 → B1-23 · VS-CHAM-LE → B1-10 |
| `docSoLuong` âm / đơn vị gõ / sai loại / bí danh / chữ hoa / chip | BV-AM → B1-20b · BV-DON-VI-GO → B1-01 · VS-SAI-LOAI → B1-18 · BV-BI-DANH → B1-05 · VS-CHU-HOA → B1-16 · VS-CHIP-THANG → B1-42 |
| `soViet` không cắt số lẻ | VS-SO-VIET-CAT → B4b |
| rời ô hiện lại (OSoLuong / hienLai) | BV-ROI-O → D1c · VS-ROI-O-CHIP → D1a |
| dòng xem trước | BV-XEM-TRUOC → B2a |
| SuaLoat khoá / ô đầu / Xem lại theo đơn vị hiện | BV-KHOA-SUA-LOAT → B2c · VS-SO-LOI-TON → B2c-2 · BV-O-HIEN → B4a · BV-XEM-LAI-HIEN → D2b |
| nhập lô chip / gửi số | BV-CHIP-NHAP → B3e · BV-DONG-NHAP → B3i-2 |
| chung.dongSo / oCua | BV-DONG-SO → B3d-5 · BV-OCUA-VIET → B4c |
| chỉnh tồn · kiểm kê · định mức · công thức | BV-CHIP-CHINH-TON → B3g-4 · BV-KHOA-KIEM-KE → B3f-1 · BV-DINH-MUC → B3h · BV-KHOA-DINH-MUC → B3h-2 · BV-LOI-CONG-THUC → B3c-2 |
| đường thêm (A3) | BV-TAO-CHIP → A3a · VS-TAO-MAC-DINH → A3b |
| bước 065 / hienChuan (A2) | BV-065 → A2a · VS-065-LIT → A2a/A3d · VS-065-HIEN-KHAC → A2a/A2f/A2g/A3d · VS-065-MOI-DONG → A2f/A2g · BV-065-SAO-LUU → A2d · BV-065-BAO → A2f |
| khôi phục sao lưu (A3) | BV-KHOI-PHUC → A3d · BV-KHOI-PHUC-COT → A3e · VS-HE-MOT → A2h · BV-MOC-065 → A3f |
| vòng sửa 1 | BV-NHAN-DONG-MOI → N0 · BV-NHAN-DU → N1 · BV-NHAN-HOP-LE → N2 · BV-PHAT-SINH-O → N3 · BV-HIEN-LUONG → A1c · BV-065-HE → A2i · BV-THAN-CU-G → A3g · VS-THAN-CU-HIEN → A3c-2 · BV-THAN-CU-HIEN-CHUAN → A3a |
| (đổi neo) | BV-TAO-CHIP → A3c (đường thẻ chip) · BV-KHOA-SUA-LOAT → B2c-3 (ca B2c chỉ khoá nhờ coDoi — thêm B2c-3) |

## Phát hiện (ngoài việc này — không sửa)
- Ô lượng còn `type="number"` (gõ "1,5kg" không được, nhưng KHÔNG đi qua phép đọc mới nên không lệch số): Xem phiếu (`XemPhieu.jsx`), Đặt hàng
  (`DatHang.jsx`), Quy cách / ChonDonVi ("1 gói = ? g"), Pha chế (số phần) — đọc `Number` riêng. Đề xuất: việc sau thay bằng `OSoLuong`.
  (Nhận hàng / Phát sinh đã chuyển ở vòng sửa 1 vì chúng ĐI QUA `luuCua` / `dongSo` mới.)
- `soLuong.js` chép bảng đơn vị cơ bản + bí danh của máy chủ (`tinh.js`) và hai bản lệch nhẹ (màn có "gam" / "gram"; máy chủ có "lit."). Không sai số:
  đường có chip gửi tên chip máy chủ, đường không chip gửi số đã đổi. Đề xuất: máy chủ gửi bảng bí danh kèm `don_vi_chon` ở việc sau.
- `--day-du` người soát chạy 3 lần thấy 1 lần FAIL 1 (không lưu dòng ✗) — máy chạy 3 lần trong phiên đều FAIL 0; chưa truy được phép chập chờn.
- Máy không mở được bản mẫu tab ④ (người gác chặn công cụ artifact) — nhờ chat soát so với mẫu.

## Soát độc lập (/ra-soat)
### Vòng 1 — báo cáo người soát (chép nguyên)
KHÔNG ĐẠT

Tóm tắt: phần lõi chạy đúng. `docSoLuong`, ô `OSoLuong`, rời ô hiện "10.000 g", màn "Xem lại & lưu" theo đơn vị hiện và bước 065 đều có ca thử thật. Mình chạy lại `thu_KHODONVI2`: 115 đạt · 0 hỏng. dist khớp src. Còn 3 việc làm bản này không đạt. (1) Một đường song song chưa vá: màn Nhận hàng điền sẵn số kiểu "1.125", số đó giờ bị đọc thành 1125. (2) Nghiệm thu A1 chưa đủ: màn công thức vẫn hiện kg. (3) C1 thiếu `cong.js chay`.

LỖI TÌM ĐƯỢC:
- `client/src/pages/Kho/NhanHang.jsx:17` (`nhan: String(datHien)`) và `:136` (nút "Nhận đủ tất cả": `nhan: String(d.dat)`) — khuôn K4.
  - Hai chỗ này điền sẵn ô bằng `String(số)`, rồi gửi qua `dongSo(d, d.nhan, d.dv, 'luong')` ở `:64`. `dongSo` / `luuCua` ở `chung.js:24-27` nay đọc chữ bằng `docSoLuong`.
  - Mình chạy thử thật: `docSoLuong("1.125", …)` → `so 1125`. Gốc dùng `veLuu`/`Number` nên ra 1,125. Tức là bấm "Nhận đủ tất cả" với số đặt có đúng 3 chữ số lẻ thì kho ghi gấp 1.000 lần, và màn này không có dòng "→ máy ghi" để người nhận thấy.
  - Tác giả biết đúng khuôn này: đã vá ở `DinhMuc.jsx` (ca B4d) và `chung.oCua` (ca B4c, chú thích ghi "1.234 sẽ bị đọc là một nghìn"). Nhưng sót `NhanHang`, dù nó cũng đi qua `luuCua`/`dongSo` vừa đổi.
- `server/nang_cap/065_don_vi_hien.js:11` — khuôn K4 (cùng vị từ, khác đầu vào).
  - Câu đọc là `SELECT id, ten, don_vi_luu, don_vi_hien`, thiếu `he_so_doi`. Vì vậy điều kiện "hệ số ≠ 1 thì không đổi" của `tinh.hienChuan` (`tinh.js:306`, dùng `Number(r.he_so_doi ?? 1)`) luôn coi hệ số là 1 khi chạy bước 065.
  - Phép chặn đó chỉ có tác dụng ở đường khôi phục sao lưu. Chú thích `tinh.js:302-303` ("MỘT vị từ cho 065 và khôi phục") đúng về tên hàm, nhưng hai nơi nhận dữ liệu khác nhau.
  - Ca A2h chỉ thử hàm thuần, không thử bước 065 với dòng có hệ số ≠ 1, nên nhánh này là K3 xanh oan.
  - Hậu quả: dòng kg có cột hiện trống / 'kg' và hệ số lạ sẽ bị ghi đè thành 0,001. Ít gặp, nhưng trái lời hứa trong chú thích và tên ca.
- `client/src/pages/Kho/chung.js:9` (`hienLuong`), dùng ở `KhoiCongThuc.jsx:146` — nghiệm thu A1.
  - Từ 1.000 g trở lên vẫn hiện "x kg" / "x lít" ở dòng "Tính nguyên liệu" của màn công thức. Phiếu A1 ghi rõ "MỌI màn (… công thức …) HIỆN theo g".
  - Máy tự ghi đây là Phát hiện thay vì làm theo hoặc ghi vào `## Câu hỏi` — khuôn K6 / luật 9 CLAUDE.md "không tự quyết thay".
- `server/routes/backup.js:485` — `.catch(() => [])` nuốt lỗi im lặng (khuôn K4, phần bổ sung 12–14.11).
  - Nếu truy vấn `pos_nang_cap` lỗi (mạng Turso) thì `moc065` rỗng, và bản sao lưu ghi SAU 065 vẫn bị đổi đơn vị hiện. Nhẹ, không đụng số tồn.

NGHI NGỜ:
- `client/src/pages/Kho/PhatSinh.jsx:72,83-84` (ô vẫn `type="number"`): dòng xác nhận hiện `so(chon[k])`, tức là `Number("1.500")` = 1,5. Nhưng `dongSo` ở `:40` gửi 1500. Nếu trình duyệt giữ nguyên chuỗi "1.500" trong ô number thì số hiện và số ghi lệch nhau 1.000 lần. `NhanHang.jsx:75` cũng gặp tương tự khi người dùng tự gõ "1.500". Mình chưa thử trên trình duyệt thật.
- Đường thêm nguyên liệu bằng thân cũ (`ghiNguyenLieu.js:43-45`): thân `don_vi_luu: 'g'` (hoặc 'ml') có kèm `gia_nhap` / `ton_toi_thieu` nay bị đổi sang lưu kg, nhưng số không được chia 1.000. Quầy không còn gửi thân cũ. Không có ca "thân cũ g kèm số".
- `client/src/utils/soLuong.js:8-9` chép lại bảng `DON_VI_CO_BAN` / bí danh của máy chủ, và hai bản đã lệch nhau (màn có `gam`, `gram`; máy chủ có `'lit.'`). Hiện chưa gây sai tiền / kho.
- `kiem_tra_truoc_khi_giao.js --day-du`: chạy 3 lần — lần 1 `PASS 169 · FAIL 1`, lần 2 và 3 `PASS 170 · FAIL 0 · CẢNH BÁO 1`. Một phép chập chờn chưa xác định.

NGHIỆM THU: 7/10 mục có bằng chứng (A1–A3, B1–B4, C1, C2 của phiếu + lời dặn 11:18) · thiếu A1 (màn công thức hiện kg; chỉ có ca máy chủ A1a) · thiếu C1 (không có kết quả `cong.js chay` trong trang_thai.md) · thiếu C2 (chủ quán chưa thử tay).

Từng câu soát: K3 — bài đo hành vi thật, đỏ trên gốc, hai bài cũ đỏ trên gốc đúng luật 6.8; lỗ duy nhất: hệ số ≠ 1 của bước 065. K4 — 20 ô `type="number"` trong `pages/Kho`; NhanHang và PhatSinh đã đổi cách đọc mà ô chưa đổi. K5 — các luồng hợp lệ đã soi đều không bị chặn oan. K1 — chú thích `tinh.js:302-303` hứa một vị từ nhưng 065 thiếu cột. Đường tiền: không đụng. P1: dist khớp src. Đơn giản: `batBuoc` (`soLuong.js:34,37`) code chết; `dongGui` / `nhapHopLe` đọc hai lần; bảng đơn vị chép ở màn.

CHƯA SOÁT ĐƯỢC: chưa chạy `dot_bien.py` và `cong.js chay`; không mở được bản mẫu tab ④; chưa xem trình duyệt thật giữ "1.500" trong ô number; không biết dữ liệu production; phép chập chờn của `--day-du` chưa truy ra.

BÀI HỌC: KHOÁ — đổi hàm dùng chung từ "đọc số" sang "đọc chữ Việt" thì grep mọi chỗ đưa `String(số JS)` / giá trị ô `type=number` vào nó (ca điền sẵn 1.125 ở Nhận hàng). NGUYÊN TẮC — "một vị từ cho hai đường" phải đi kèm cùng bộ cột đầu vào; ca thử chạy ở MỖI chỗ gọi. NGUYÊN TẮC — chỗ phiếu nói rõ mà máy thấy chưa nên làm thì ghi `## Câu hỏi`, không hạ thành Phát hiện.

### Vòng 1 — máy xử lý
- NhanHang `:17` / `:136` → `soViet` + ô `OSoLuong`; `hopLe` bỏ `Number(d.nhan)` (cũng lệch: `Number("1,125")` = NaN khoá nút) — ca N0, N1, N2. PhatSinh → `OSoLuong`, dòng xác nhận đọc
  `docSoLuong`, phần món nhân theo số đã đọc — ca N3 (vắng mẫu `type="number"` / `Number(chon[k])`).
- 065 đọc cả `he_so_doi` — ca A2i chạy THẬT bước 065 với dòng hệ số 0,5.
- `hienLuong` giữ g / ml (phiếu A1 nói rõ — làm theo phiếu, không hỏi) — ca A1c; KHOMON1 C6d sửa theo (đỏ trên gốc).
- `backup.js` bỏ `.catch(() => [])` — lỗi đi về `try` ngoài của route (trả lỗi, không khôi phục nửa vời).
- Thân cũ: giữ đơn vị lưu gửi lên, cột hiện mặc định = lưu, kg / lít theo `hienChuan` — ca A3g (g + ngưỡng 500 + giá 120 giữ nguyên).
- Đơn giản: bỏ `batBuoc` (B1-22 sửa theo), `nhapHopLe` / `dongGui` đọc một lần. Bảng đơn vị chép → Phát hiện (việc sau).
- C1: cổng — xem dòng "Cổng sau VÒNG SỬA 2" ở mục Tiến độ (mã HEAD ghi ở đó).

### Vòng 2 — báo cáo người soát (chép nguyên, phần chính)
KHÔNG ĐẠT

Tóm tắt: cả 4 lỗi vòng 1 đã được vá đúng. Chạy lại 8 đột biến của vòng sửa 1: bắt được cả 8, bản đối chứng xanh 122·0. `thu_KHODONVI2` ra 122 đạt · 0 hỏng. `--day-du` ra PASS 170 · FAIL 0 · CẢNH BÁO 1, dist khớp src. Vẫn không đạt vì một lỗi mới cùng khuôn với lỗi vòng 1: ở màn Nhận hàng, dòng xem trước hiện **kg** thay vì g ("→ máy ghi 0,001125 kg"). Ca N chỉ dùng nguyên liệu "cái", không chip. Ngoài ra hai chỗ vá vòng 1 chưa có ca đỏ khi bỏ vá.

LỖI TÌM ĐƯỢC (đều NHẸ — số ghi đúng, không đụng tiền):
- `NhanHang.jsx:18-20` (`dongMoi`) thiếu `don_vi_hien` → `dvHienCua` trả 'kg' → xem trước "→ máy ghi 0,5 kg" (máy chủ luôn gửi `don_vi_chon` — đường thật). Đột biến SOAT-NH-PREVIEW-KG SỐNG. K4 + K3.
- `PhatSinh.jsx:87` dòng xác nhận vá đúng nhưng KHÔNG có ca (đột biến `so(chon[k])` xanh trọn; N3 chỉ dò chuỗi). K3.
- `backup.js:485` bỏ `.catch(() => [])` đúng nhưng không có ca (đột biến đưa lại vẫn xanh). K3.
- NhanHang / PhatSinh thiếu ghi chú cố định `GHI_CHU_SO` (B2). K4.
- Chú thích sai sau vòng sửa 1: `ghiNguyenLieu.js:4-5`, `duLieu.js:26`, `tinh.js:303` (thân cũ). K1.
- `trang_thai.md:30` và `:107` trỏ vòng vào nhau; kết quả `cong.js chay` duy nhất là lần TRƯỚC vòng sửa 1. K1.

NGHI NGỜ: 065 chỉ in `console.warn` danh sách nguyên liệu lưu g / ml lên log Render — trang_thai không ghi vào CHƯA KIỂM / Câu hỏi; `dvHienCua` đoán đơn vị theo hình dạng object (gốc lỗi NhanHang); thân cũ kg + hiện g không kèm hệ số → hệ số 1 (gốc cũng vậy, quầy không gửi thân cũ).

NGHIỆM THU: 6/10 · thiếu A1, B2 (Nhận hàng xem trước kg; thiếu ghi chú), C1 (cổng trên HEAD sau vòng 1). C2 là việc chủ quán.

CHƯA SOÁT ĐƯỢC: không chạy `cong.js chay` (ghi tạm vào kho); không mở bản mẫu tab ④; không xem điện thoại thật; không biết dữ liệu production; chỉ chạy 8/49 + 3 đột biến.

BÀI HỌC: KHOÁ — ca thử màn đi qua `OSoLuong` dùng dữ liệu ĐÚNG DẠNG máy chủ gửi (kg/g có `don_vi_chon`). NGUYÊN TẮC — hàm dùng chung nhận object "nl" thì mọi chỗ gọi truyền đủ `don_vi_hien` / `don_vi_luu`; vá một chỗ thiếu trường thì grep MỌI chỗ dựng object cho cùng hàm. NGUYÊN TẮC — chỗ vá người soát nghi ngờ phải có ca HÀNH VI đỏ khi bỏ vá. NGUYÊN TẮC — kết quả cổng ghi kèm mã HEAD đã chạy.

### Vòng 2 — máy xử lý (vòng sửa 2)
- `dongMoi` thêm `don_vi_hien` — ca N4 (dòng Đường kg / g / chip: "→ máy ghi 1,125 g", không "kg"), N5 (gửi { so 1,125, g }).
- Ghi chú cố định ở Nhận hàng và Phát sinh bước 3 — ca N4 / P0.
- Ca hành vi dựng màn PhatSinh thật: P1 (gõ "1.500" → xem phiếu "1.500 g", không "1,5 g").
- Ca A3h: đổi tên bảng `pos_nang_cap` → khôi phục BÁO LỖI, không ghi gì (đột biến đưa `.catch` lại → BẮT).
- Sửa 3 chú thích (thân cũ giữ đơn vị lưu; `hienChuan` dùng ở 3 chỗ).
- Đột biến mới: BV-NHAN-HIEN → N4 · BV-GHI-CHU-NHAN → N4 · BV-GHI-CHU-PS → P0 · BV-PS-XAC-NHAN → P1 · BV-BK-CATCH → A3h. Toàn bộ: 54 / 54 BẮT.
- Bài 127 đạt · 0 hỏng; `npm test --day-du` PASS 170 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có sẵn từ trước).
- Danh sách nguyên liệu lưu g / ml: máy không thấy dữ liệu thật → ghi vào CHƯA KIỂM của báo cáo (chủ quán xem dòng "⚠ NÂNG CẤP 065" trong log Render sau khi gộp).
