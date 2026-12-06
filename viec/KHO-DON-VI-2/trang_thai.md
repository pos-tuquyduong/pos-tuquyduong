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

### Vòng 3 — báo cáo người soát (chép nguyên, phần chính)
ĐẠT (chỉ còn lỗi NHẸ, không đụng tiền, kho hay số tồn)

Tóm tắt: cả 6 lỗi của vòng 2 đã được vá đúng. Chạy lại toàn bộ đột biến: bắt 54/54, đối chứng xanh 127·0; 5 đột biến mới vòng 2 bị bắt đúng ca (N4, N4, P0, P1, A3h). `thu_KHODONVI2` 127 đạt · 0 hỏng, dist khớp src. Không tìm thấy lỗi làm sai số ghi.

LỖI TÌM ĐƯỢC (đều NHẸ):
- `NhanHang.jsx:19` + tên ca N1 — chú thích "1.125 nghìn" sai số (thật là 1125). K1.
- `thu_KHODONVI2.js:292-294` ca N4 khoá hai phép (xem trước g + ghi chú) — hai đột biến chung "✗ N4". K3 → tách N4a / N4b.
- `thu_KHODONVI2.js:174` ca B4c dựng dòng công thức thiếu `don_vi_hien` / `don_vi_luu` (máy chủ có đủ, `duLieu.js:55`) → chỉ khoá "1,234", không khoá dạng thật "1,234 g". K3.
- Rườm rà: `PhatSinh.jsx:40-41` đọc một ô hai lần; `:88` `raHien(luongLuu(k), …)` = `daDoc(k).so_hien`; `NhanHang.jsx:22` `nhanHien` = `.so_hien`.

NGHI NGỜ: `GHI_CHU_SO` "Không ghi đơn vị = gam" sai khi chip đang là kg / gói / cái (đọc theo chip — dòng xem trước vẫn đúng); câu là của phiếu B2, mâu thuẫn B3 → chủ quán quyết. `soViet` dựa `toLocaleString('vi-VN')` — máy thiếu dữ liệu vi sẽ ra "1,500" kiểu Anh. FAIL chập chờn của `--day-du` là do hai bộ kiểm chạy song song (hook Stop ghi `data/pos_thu.db`) — chạy riêng 179·0; ngoài phạm vi.

NGHIỆM THU: 9/10 · không mục nào thiếu do máy (C2 là việc chủ quán thử tay).

CHƯA SOÁT ĐƯỢC: không tự chạy `cong.js chay` (dựa kết quả trên b45945c1 + diff chỉ đổi trang_thai); không mở bản mẫu tab ④; không thử điện thoại thật; không biết dữ liệu production; chưa truy bài nào ghi `data/pos_thu.db`.

BÀI HỌC: KHOÁ — ca màn dựng dữ liệu ĐÚNG dạng máy chủ cho MỌI hàm dùng chung nhận "dòng". NGUYÊN TẮC — mỗi đột biến neo một ca riêng. NGUYÊN TẮC — câu hướng dẫn cố định phải đúng ở MỌI chế độ của ô; phiếu ghi cứng một câu thì ghi `## Câu hỏi`. NGUYÊN TẮC — FAIL chập chờn thì soi `ps` trước khi đoán.

### Vòng sửa 4 (luật 6.5 — lần soát cuối chỉ còn lỗi NHẸ: làm luôn, không gọi soát nữa)
- Chú thích "1.125 nghìn" → "1125 (chấm = ngăn nghìn)" ở `NhanHang.jsx` + tên ca N1; `chung.js` "một nghìn" → "1234".
- Tách N4 → N4a (xem trước g) / N4b (ghi chú); neo BV-NHAN-HIEN → N4a, BV-GHI-CHU-NHAN → N4b.
- B4c dùng dòng đúng dạng máy chủ (`...G`): "1,234 g" và bằng đúng `hienLai("1,234 g")` (không "thay đổi" oan). BV-OCUA-VIET vẫn BẮT ở B4c.
- Một lần đọc mỗi ô: PhatSinh bỏ `luongLuu` (khoá nút theo `daDoc(k).so_luu`, phần "= …" và thành phần theo `daDoc(k).so_hien`); NhanHang `nhanHien` = `docSoLuong(...).so_hien ?? NaN`
  (rỗng / lỗi → NaN như cũ — không tô vàng oan dòng trống). Bỏ `luuCua` khỏi import hai màn.
- Kết quả: bài 128 đạt · 0 hỏng; `npm test --day-du` PASS 170 · FAIL 0 · CẢNH BÁO 1 (chạy riêng, không song song); đột biến 54 / 54 BẮT (đối chứng 128 · 0);
  bằng chứng đỏ gốc 14 đạt · 101 hỏng; SỐ CA 128.
- SOÁT LẦN CUỐI: chat soát thay.

## Câu hỏi (bổ sung sau soát — không chặn việc)
- Ghi chú cố định (phiếu B2 chép nguyên): "Không ghi đơn vị = gam (ml với chất lỏng)". Ở màn có ô chọn đơn vị (Nhận hàng, nhập lô, chỉnh tồn, kiểm kê, Phát sinh),
  gõ số không đơn vị thì máy đọc theo ô chọn đang bật (vd đang chọn kg → "2" = 2 kg) — dòng "→ máy ghi …" vẫn hiện đúng. Đề xuất của mình: ở màn có ô chọn
  đổi câu thành "Không ghi đơn vị = theo ô đơn vị bên cạnh". Bạn chỉ cần trả lời "đồng ý" hoặc câu bạn muốn.
- (đã có ở trên) bản mẫu tab ④ — máy không mở được; nhờ chat soát so màn.

## Báo cáo
```
VIỆC:        KHO-DON-VI-2 — đơn vị nguyên liệu thống nhất (g / ml) + ô số thông minh
ĐÃ SỬA:      client/src/utils/soLuong.js (mới) — docSoLuong / soViet / hienLai / oHien: phẩy = lẻ, chấm 3 số = nghìn, đơn vị gõ thắng chip
             client/src/components/OSoLuong.jsx (mới) — ô chữ: "→ máy ghi …", báo lỗi, rời ô hiện lại "10.000 g"
             client/src/pages/Kho/chung.js — luuCua / dongSo / daDoiTon đọc qua docSoLuong; oCua "1,234 g"; hienLuong giữ g / ml
             client/src/pages/Kho/{SuaLoat,KhoiNhapLo,TheNguyenLieu,ChinhTonTay,KiemKe,DinhMuc,KhoiCongThuc,NhanHang,PhatSinh}.jsx — dùng OSoLuong, khoá nút khi ô lỗi,
               ghi chú cố định, Xem lại "cũ → mới" theo đơn vị hiện; SanPham.jsx — không Lưu khi công thức có dòng lỗi
             server/kho/tinh.js — hienChuan (một vị từ: 065, khôi phục, thân cũ); ghiNguyenLieu.js — bỏ mặc định kg; duLieu.js — không 'kg' mặc định
             server/nang_cap/065_don_vi_hien.js (mới) — kg → hiện g, lít → ml (chỉ cột hiện), sao lưu bảng trước, báo số đã đổi + danh sách lưu g / ml
             server/routes/backup.js — khôi phục bản sao lưu CŨ (trước 065) đổi cột hiện như 065; bản sau 065 giữ y nguyên; đọc mốc lỗi → báo lỗi
             kiem_tra_truoc_khi_giao.js — THÊM chạy bài thu_KHODONVI2 (không nới phép nào)
BÀI THỬ:     cong_cu/thu_KHODONVI2.js chạy trên gốc e9fc48b → ĐỎ 14 đạt · 101 hỏng (phần màn SẬP vì chưa có soLuong.js); sau vá → XANH 128 · 0.
             Bài cũ đổi vì hành vi được duyệt (luật 6.8): KHODONVI1 T13d, KHOSUALOAT2 V2 / V10, KHOMON1 C6d — mỗi bài đỏ trên gốc, xanh trên HEAD.
             Đột biến 54 / 54 BẮT (đối chứng xanh). npm test --day-du PASS 170 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có sẵn).
ĐÃ RÀ K4:    grep "luuCua|dongSo|daDoiTon|docSoLuong" client/src/pages/Kho → mọi chỗ gọi (ChinhTonTay, KiemKe, NhanHang, PhatSinh, SuaLoat, TheNguyenLieu,
             KhoiNhapLo, KhoiCongThuc, DinhMuc) đã là OSoLuong hoặc số qua soViet; grep 'type="number"' → 18 chỗ còn lại là giá / ngày / % / số phần hoặc màn
             KHÔNG đi qua phép đọc mới (XemPhieu, DatHang, QuyCach, ChonDonVi, PhaChe — ghi Phát hiện); grep "hienChuan" → 3 chỗ gọi đều đọc đủ cột.
CHƯA KIỂM:   - Bản mẫu tab ④ "Mẫu màn mới đợt B": máy KHÔNG mở được (người gác chặn công cụ artifact) — làm theo chữ phiếu + lời dặn 11:18; cần chat soát so màn.
             - Dữ liệu thật: máy không thấy production — không biết bước 065 sẽ đổi bao nhiêu nguyên liệu, có nguyên liệu nào LƯU theo g / ml không (phiếu
               "dừng hỏi khi có"). Sau khi gộp, xem log Render dòng "✓ NÂNG CẤP 065" (số đã đổi) và "⚠ NÂNG CẤP 065" (danh sách lưu g / ml — nếu có, báo chat).
             - Điện thoại thật: bàn phím số (inputMode decimal có dấu phẩy không), trình duyệt hiện số kiểu Việt ("1.500") — chưa thử.
             - Ghi chú cố định ở màn có ô chọn đơn vị chưa khớp hành vi (xem ## Câu hỏi).
GIT:         d94218bf KHO-DON-VI-2: trang thai - soat vong 3, vong sua 4, bao cao
             fa6140dc KHO-DON-VI-2: bang chung do sau vong sua 4 (128 ca)
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 4 · BỎ 0 — chi tiết ở ## Bài học
```

## Thử tay cho chủ quán (điện thoại, sau khi gộp)
1. Kho → Sửa hàng loạt: ô "Báo sắp hết" gõ `10kg`, chạm ra ngoài → ô tự hiện "10.000 g"; bấm "Xem lại & lưu" → thấy "… → 10.000 g"; bấm "Quay lại" → chưa lưu gì.
2. Kho → thẻ một nguyên liệu → Nhập: gõ `1,5kg` → dòng dưới hiện "→ máy ghi 1.500 g"; gõ `abc` → chữ đỏ và nút Lưu mờ.
3. Kho → Nhận hàng → mở một đơn → "Nhận đủ tất cả": số điền sẵn đúng số đặt (vd "1,125") và dòng "→ máy ghi … g" (không "kg").

## Bài học
- KHOÁ 1: đổi một hàm dùng chung từ "đọc số" sang "đọc chữ Việt" (chấm = nghìn) → ca thử ở MỌI chỗ gọi điền sẵn số lẻ 3 chữ số (đã có: N0, N1, B4c, B4d).
- KHOÁ 2: ca màn đi qua OSoLuong / oCua dựng dữ liệu ĐÚNG dạng máy chủ gửi (kg / hiện g / don_vi_chon) — dữ liệu "cái" không chip che lỗi đơn vị (N4a, B4c).
- NGUYÊN TẮC 1: "một vị từ cho nhiều đường" phải đi kèm cùng bộ cột đầu vào; ca thử chạy ở MỖI chỗ gọi (065 thiếu he_so_doi — A2i).
- NGUYÊN TẮC 2: chỗ phiếu nói rõ ("MỌI màn … công thức HIỆN g") thì làm theo phiếu hoặc ghi ## Câu hỏi — không hạ thành Phát hiện.
- NGUYÊN TẮC 3: mỗi đột biến neo một ca riêng; chỗ vá người soát nghi ngờ phải có ca HÀNH VI đỏ khi bỏ vá (không thay bằng dò chuỗi).
- NGUYÊN TẮC 4: không chạy hai bộ kiểm song song (npm test + cổng / hook) — phép "data/ không đổi" đỏ oan; kết quả cổng ghi kèm mã HEAD.

## Cổng cuối
`node tu_chay/cong.js chay . e9fc48b^ HEAD viec/KHO-DON-VI-2` trên HEAD d94218bf → ✓ CỔNG CHẠY ĐẠT (cảnh báo A16: gốc in 115 ca ≠ 128 — phần màn SẬP trên gốc,
đúng dự kiến). Lần chạy trước trên fa6140dc bị dừng giữa chừng vì máy đặt giới hạn 10 phút — không có kết quả, đã chạy lại.

HEAD ĐÃ KIỂM: d94218bf

## Trả lời chủ quán (duyệt tab ⑥ câu 2 lúc 06.12.2026 13:32 — chat POS bàn 47 ghi) — VÒNG SỬA NHỎ
- Mẫu chủ quán duyệt: dòng nhắc dưới ô số là **"Gõ được 1,5kg, 500g, 1.500. Không ghi đơn vị = theo ô đơn vị bên cạnh."** (câu cũ của phiếu "Không ghi đơn vị = gam" SAI
  với màn có ô chọn đơn vị).
- Hành vi code đã đúng (`client/src/utils/soLuong.js:4` — không ghi đơn vị → chip đang chọn, hoặc đơn vị hiện), nhưng chữ `GHI_CHU_SO` (`soLuong.js:7`) vẫn ghi "= gam".
  Sửa: màn CÓ ô / chip đơn vị → "Gõ được 1,5kg, 500g, 1.500. Không ghi đơn vị = theo ô đơn vị bên cạnh."; màn KHÔNG có ô → "Gõ được 1,5kg, 500g, 1.500. Không ghi đơn vị = gam
  (ml với chất lỏng)." (một hàm chọn câu theo có / không ô — không hai hằng rời rạc dễ lệch). Ca thử cho cả hai màn + đột biến đổi lẫn câu. Build dist, `--day-du`, cổng.
- Câu hỏi "so màn thật với mẫu tab ④": chat đối chiếu khi gộp; ngoài dòng nhắc trên chưa thấy lệch.
→ `/lam-viec KHO-DON-VI-2 tiep` (Opus).


## Phiên tiếp (06.12 — /lam-viec KHO-DON-VI-2 tiep) — đối chiếu bản chụp
- Nhánh viec/KHO-DON-VI-2 · cây sạch · HEAD 571305b1 · FETCH_HEAD 571305b1 (bằng nhau; hook mở phiên đã kéo 90c96e63 → 571305b1)
- git log --oneline -3:
  - 571305b1 KHO-DON-VI-2: chat ban 47 tra loi chu quan — sua dong nhac don vi theo mau tab 6
  - 90c96e63 KHO-DON-VI-2: HEAD DA KIEM d94218bf - cong dat
  - d94218bf KHO-DON-VI-2: trang thai - soat vong 3, vong sua 4, bao cao
- Việc: vòng sửa nhỏ theo "Trả lời chủ quán" trên — dòng nhắc theo có / không ô đơn vị.
- Bài thử trước: 8 ca đổi theo câu chủ quán duyệt (B2-ghi-chu, B2d, B2e ×3, N4b, P0, B3c-3) — ĐỎ trên bản chưa sửa (120 đạt · 8 hỏng, ghi `bang_chung_do.txt`).
- Sửa: `soLuong.js` bỏ hằng `GHI_CHU_SO`, thêm MỘT hàm `ghiChuSo(coO = false)` → "Gõ được 1,5kg, 500g, 1.500. Không ghi đơn vị = theo ô đơn vị bên cạnh." / "… = gam
  (ml với chất lỏng)."; 8 màn gọi theo có / không ô: KhoiNhapLo (luôn có) · ChinhTonTay / TheNguyenLieu (có khi nguyên liệu có `don_vi_chon`) · KiemKe /
  NhanHang / PhatSinh (có khi một dòng có ô) · SuaLoat / KhoiCongThuc (không ô). Build dist.
- Đột biến thêm: VS-GHI-CHU-DAO → B2-ghi-chu · VS-GHI-CHU-MAC-DINH → B2-ghi-chu · BV-GHI-CHU-O-NHAP → B2e (khối nhập) · BV-GHI-CHU-O-CHINH-TON → B2e (chỉnh tồn) ·
  BV-GHI-CHU-O-KIEM-KE → B2e (kiểm kê) · BV-GHI-CHU-O-NHAN → N4b · BV-GHI-CHU-O-PS → P0 · VS-GHI-CHU-BANG → B2d · VS-GHI-CHU-CONG-THUC → B3c-3;
  neo BV-GHI-CHU-NHAN / BV-GHI-CHU-PS đổi theo chữ mới. Toàn bộ: 63 / 63 BẮT (đối chứng 128 · 0).
- Kết quả: bài 128 đạt · 0 hỏng (SỐ CA giữ 128); `npm test --day-du` PASS 170 · FAIL 0 · CẢNH BÁO 1 (chạy riêng).
- CHƯA KIỂM: dòng nhắc ở thẻ nguyên liệu (khối "Ghi phát sinh" của `TheNguyenLieu.jsx`) không có ca dựng màn — cùng hàm, cùng điều kiện với ChinhTonTay (có ca);
  chưa thử điện thoại thật.
- Cổng sau vòng sửa dòng nhắc: `node tu_chay/cong.js chay . e9fc48b^ HEAD viec/KHO-DON-VI-2` trên HEAD 05566433 → ✓ CỔNG CHẠY ĐẠT (cảnh báo A16: gốc in 115 ca ≠ 128 — phần màn
  SẬP trên gốc, đúng dự kiến).
- GIT: 05566433 KHO-DON-VI-2: trang thai - vong sua dong nhac 06.12 · f831bf89 KHO-DON-VI-2: dong nhac duoi o so theo co / khong o don vi (mau chu quan duyet 06.12)
- Bài học vòng này: BỎ 1 — câu nhắc cố định của phiếu không khớp chế độ có ô đơn vị; đã có NGUYÊN TẮC tương ứng ở vòng soát 3 ("câu hướng dẫn phải đúng ở MỌI chế độ của ô"), không thêm.

HEAD ĐÃ KIỂM: 05566433

## Ghép main (06.12.2026 — chat POS bàn 47)
- Xung đột `KhoiCongThuc.jsx` (dòng công thức: main thêm tên món đã xoá `(đã xoá)` của XOA-MON-1 · việc này đổi ô sang `OSoLuong`) → giữ cả hai. `kiem_tra_truoc_khi_giao.js`: giữ cả hai dòng
  `chayBaiThat`. Build lại dist.
- `thu_KHOTOPPINGHIEN1.js` (đã gộp, giả `/KhoiCongThuc` chỉ có `dongGui`) SẬP vì `SanPham.jsx` nay nhập `coLoiCongThuc` từ `KhoiCongThuc`. Không sửa bài cũ (cổng A11): dời
  `docDong` + `coLoiCongThuc` sang `Kho/chung.js` (nguyên văn), `KhoiCongThuc.jsx` nhập lại và xuất tiếp `coLoiCongThuc` (bài B3c-2 vẫn đọc `KC.coLoiCongThuc`); `SanPham.jsx`
  nhập từ `chung`. Neo đột biến `BV-LOI-CONG-THUC` trong `dot_bien.py` đổi file sang `chung.js` (cùng chuỗi).
- Chạy ở máy chat: KHOTOPPINGHIEN1 44/44 · XOAMON1 79/79 · KHOMON1 121/121 · KHOTHE1 104/104 · KHO2a 86/86 · ANHMON1/2, KHOGON2, NHOMMON1, BAO1a xanh. `thu_KHODONVI2.js` 107 đạt + 1 sập
  vì máy chat thiếu thư viện `xlsx` (không tải được) — cổng GitHub chạy đủ.


## Chat POS bàn 47 — ghép main + gộp (06.12.2026)
- Soát diff (chat): đạt. Ghép main 35fc471c không xung đột.
- Cổng GitHub chạy trên commit này + commit ghép (cong + cong-chay).
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 7c4bab9f
