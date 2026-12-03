# NGHI-LE-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
HEAD = FETCH_HEAD = `bf1c327` (nhánh viec/NGHI-LE-1, không kéo thêm; kho nông → tải thêm lịch sử bằng `git fetch --unshallow` để phép kiểm đọc đủ mốc cũ).
```
bf1c327 PHIEU: NGHI-LE-1 — nghi tu ngay - den ngay, ngay gio dac biet, bao truoc N ngay (Sonnet, viec thuong) — chu quan duyet mau 03.12 14:40 — chat ban 45
883f237 Merge pull request #140 from pos-tuquyduong/viec/BAO-MAT-POS-2
e92ff18 Merge pull request #139 from pos-tuquyduong/viec/KHO-SUA-LOAT-2
```

## Chỗ vá → đột biến (bước 4; `python3 viec/NGHI-LE-1/dot_bien.py` — 92 đột biến, BẮT 92 · SỐNG 0 · HỎNG 0 · LẠC 0, đối chứng xanh 144 ca; số đột biến lấy từ dòng TỔNG của lệnh, không đếm tay)
| Chỗ vá | Đột biến |
|---|---|
| gioHoatDong.js `caCuaNgay` — khoảng nghỉ tu ≤ ngày ≤ den | BV-NGHI-CHI-NGAY-DAU · VS-NGHI-BO-NGAY-CUOI · VS-NGHI-BO-NGAY-DAU |
| `chuanHoaNghi` / `dongNghiHopLe` — chuẩn hoá, tu ≤ den, 60 ngày, không pha hai dạng | VS-NGHI-NHAN-TU-LON-DEN · VS-NGHI-61-NGAY · VS-NGHI-CHAN-60-NGAY · VS-NGHI-NHAN-PHA-HAI-DANG · BV-NGHI-MAT-DONG-CU |
| `caCuaNgay` — ngày đặc biệt, nghỉ thắng, qua nửa đêm; `dangMo` hom_nay | BV-BO-NGAY-DAC-BIET · VS-DAC-BIET-THANG-NGHI · VS-DAC-BIET-KHONG-QUA-DEM · VS-DAC-BIET-KHONG-HOM-NAY |
| `kiemCaiDat` — ngày đặc biệt | VS-DAC-BIET-NHAN-GIO-HONG · VS-DAC-BIET-TRUNG-NGAY |
| `ngayNghiTuHomNay` — bung từng ngày dạng cũ | BV-BUNG-CA-NGAY-DA-QUA · VS-BUNG-KHONG-SAP-XEP |
| `baoNghi` — khoảng 1…N ngày, chọn kỳ sớm nhất, điền câu | BV-BO-BAO-NGHI · VS-BAO-CA-NGAY-BAT-DAU · VS-BAO-THIEU-MOT-NGAY · VS-BAO-THUA-MOT-NGAY · VS-BAO-KHONG-SAP-XEP · VS-CAU-KHONG-GON-KHOANG-TRANG · VS-CAU-CHI-DIEN-LY-DO-MOT-LAN · VS-CAU-DAO-TU-DEN |
| `docCaiDat` / `kiemCaiDat` — báo trước mặc định 3, tối đa 30, câu ≤ 300 | VS-BAO-MAC-DINH-0 · VS-BAO-NHAN-31 · VS-CAU-BAO-QUA-DAI · VS-BAO-TRUOC-NHAN-CHU |
| seed (database.js ← `CAI_DAT_MOI`) | VS-SEED-BAO-TRUOC-0 · BV-DATABASE-KHONG-SEED |
| HOP_DONG_API_KH.md v27 | BV-HOPDONG-KHONG-GHI-BAO-NGHI · VS-HOPDONG-KHONG-TANG-PHIEN-BAN |
| `gopKyNghi` — gộp ngày nghỉ liền kề thành một kỳ (vòng sửa 1) | VS-GOP-KHONG-LIEN-KE · VS-GOP-NOI-QUA-TAY · VS-GOP-GIU-DEN-DAU · (VS-BAO-KHONG-SAP-XEP chuyển vào đây) |
| ly_do (≤ 200, kiểu chuỗi, đọc / lưu / trùng ngày, cắt khoảng trắng) — vòng sửa 1 | VS-NGHI-LY-DO-100 · VS-DAC-BIET-LY-DO-100 · VS-NGHI-NHAN-THIEU-LY-DO · VS-DAC-BIET-NHAN-THIEU-LY-DO · VS-DOC-LY-DO-UNDEFINED · VS-CAU-KHONG-TRIM · VS-BUNG-DONG-SAU-DE · BV-HOPDONG-CAU-HOM-NAY-CU |
| gioHoatDongDuLieu.js / GioHoatDong.jsx — phần vòng sửa 1 | VS-UI-DAC-BIET-KHONG-BO-DONG-TRONG · VS-UI-DAC-BIET-LY-DO-KHONG-CAT · VS-UI-NGHI-THIEU-TU-KHONG-BAO · VS-UI-DAC-BIET-THIEU-NGAY-KHONG-BAO · VS-UI-DAC-BIET-THIEU-DONG-KHONG-BAO · VS-UI-NGHI-KIEM-CA-DONG-TRONG · VS-UI-DAC-BIET-KIEM-CA-DONG-TRONG · VS-UI-DOC-KHONG-LOC-PHAN-TU-RONG · VS-UI-NGHI-61-NGAY-KHONG-BAO · VS-UI-NGHI-CHAN-60-NGAY · BV-MAN-DEN-KHONG-THEO-TU-DOI · BV-MAN-DEN-KHONG-TU-DIEN |
| gioHoatDongDuLieu.js (nạp ↔ lưu ↔ kiểm ô, hàm thuần — vòng sửa 2) | BV-UI-MAT-DONG-CU · BV-UI-KHONG-BAO-TU-LON-DEN · VS-UI-DAC-BIET-MO-BANG-DONG · VS-UI-DAC-BIET-TRUNG-NGAY · VS-UI-BAO-TRUOC-NGAT-29 · VS-UI-BAO-TRUOC-31 · VS-UI-NAP-THO-DONG-CU · VS-UI-NAP-MAC-DINH-BAO-TRUOC-0 · VS-UI-LUU-THO-NGHI · VS-UI-LUU-THO-DAC-BIET · VS-UI-LUU-BAO-TRUOC-KHONG-CAT · VS-UI-LUU-MAT-CAU-BAO · VS-UI-LOI-KHONG-TACH-O · VS-UI-NGHI-BO-QUA-CHI-CO-LY-DO · VS-UI-DAC-BIET-BO-QUA-CHI-CO-LY-DO · BV-UI-DEN-KHONG-THEO-TU-DOI · BV-UI-DEN-KHONG-TU-DIEN · VS-UI-DEN-LUON-GHI-DE · VS-UI-LUU-CA-DONG-TRONG · VS-UI-DAC-BIET-KHONG-BO-DONG-TRONG · VS-UI-NGHI-KIEM-CA-DONG-TRONG · VS-UI-DAC-BIET-KIEM-CA-DONG-TRONG |
| GioHoatDong.jsx (dây nối màn ↔ hàm thuần, nhãn, báo đỏ) | BV-MAN-KHONG-DUNG-THANLUU · BV-MAN-KHONG-KIEM-TRUOC-KHI-LUU · BV-MAN-KHONG-NAP-DAC-BIET · BV-MAN-KHONG-THEO-DOI-DAC-BIET · BV-MAN-KHONG-SUA-DONG-NGHI · BV-MAN-KHONG-HIEN-LOI-NGHI · BV-MAN-KHONG-HIEN-LOI-DAC-BIET · BV-MAN-KHONG-HIEN-LOI-BAO-TRUOC · BV-MAN-KHONG-BAO-DO · BV-MAN-BO-KHOI-DAC-BIET · BV-MAN-BO-O-BAO-TRUOC · BV-MAN-BO-NHAN-DEN-NGAY |
| gioHoatDong.js — vòng sửa 2 (gộp qua ranh tháng / năm, dữ liệu hỏng, ký tự đặc biệt) | VS-GOP-CONG-NGAY-KIEU-CHUOI · VS-GOP-GHI-DE-CAI-DAT · VS-GOP-TACH-KHI-KHAC-LY-DO · VS-DAC-BIET-NHAN-KHONG-PHAI-DANH-SACH · VS-NGHI-NHAN-KHONG-PHAI-DANH-SACH · VS-DOC-DS-KHONG-PHAI-MANG · VS-DOC-DAC-BIET-PHAN-TU-NULL · VS-CAU-LY-DO-DIEN-KIEU-CHUOI |

Lần chạy đầu: 1 đột biến SỐNG (VS-BAO-KHONG-SAP-XEP — ca "nhiều kỳ" chỉ có một kỳ trong khoảng nên sắp xếp không ảnh hưởng) → sửa ca (cả hai kỳ trong khoảng) → BẮT.

## Quyết định tự chọn (phiếu không nói — chủ quán đổi được)
- Báo trước = 0 nghĩa là TẮT; kỳ nghỉ bắt đầu hôm nay thì KHÔNG báo (quán đã nghỉ, câu ngoài giờ lo).
- Kỳ nghỉ khi BÁO = các ngày nghỉ liền nhau (gộp dòng chồng / sát nhau — vòng sửa 1, vì dữ liệu cũ là mỗi ngày một dòng); lý do lấy của dòng đầu. Chọn kỳ BẮT ĐẦU sớm nhất trong khoảng.
- Gộp khi báo bất kể `ly_do` khác nhau (lý do lấy của dòng đầu): "Giỗ" 10/11 liền "Tết" 11–16/11 → "Quán nghỉ Giỗ từ 10/11 đến 16/11" — rủi ro đọc hơi thiếu; đã khoá bằng ca. Chủ quán muốn tách theo lý do thì đổi (đột biến `VS-GOP-TACH-KHI-KHAC-LY-DO` đang là chốt).
- Dòng chỉ có lý do mà thiếu ngày → báo đỏ ở màn, không bỏ âm thầm.
- Ngày đặc biệt thay lịch tuần kể cả ngày lịch tuần nghỉ; nghỉ thắng đặc biệt (phiếu A2).
- Câu báo mặc định "Quán nghỉ {ly_do} từ {tu} đến {den} — hẹn gặp lại!" (khoá `gio_hd_cau_bao_nghi`); câu trống = không báo.

## Phát hiện (ngoài phạm vi / để sau)
- Nghỉ đúng một ngày (hoặc kỳ chỉ một ngày) thì câu báo đọc "từ 09/11 đến 09/11" — chủ quán muốn câu riêng cho một ngày thì cần việc sau (một khoá câu nữa).
- `client/src/components/kiemCaiDat.js` (ngoài Phạm vi) giữ `ngungHopLe`; phần kiểm ô mới nằm ở `gioHoatDongDuLieu.js` trong Phạm vi — nếu chủ quán muốn gom về `components/` thì việc sau.
- App KH cần hiển thị `bao_nghi` — chat gửi thư cho chat App KH (phiếu A4).

## Nhật ký
- Phiếu "Soát kế hoạch" bằng agent phụ: không ra Phạm vi, không có đường song song bỏ sót; thêm: dựng lại `client/dist`, ghi `bao_nghi` vào khối máy đọc + PHIEN_BAN 27, kiểm ô báo đỏ nằm trong GioHoatDong.jsx (đã làm).
- Kho nông (`git rev-parse --is-shallow-repository` = true) làm 3 phép kiểm lịch sử đỏ oan (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2 — "bad revision cbbb809"); `git fetch --unshallow` → `npm test` PASS 161 · FAIL 0 · CẢNH BÁO 1.

## Soát độc lập — lần 1 (báo cáo nguyên văn; lần soát đầu bị cắt vì hết giới hạn dùng → khởi chạy lại, báo cáo dưới là của lần chạy lại)
```
KHÔNG ĐẠT (cần một vòng sửa). Không thấy lỗi hành vi trong logic máy chủ; có 4 chỗ lệch: đột biến còn sống, một câu hợp đồng sai, báo nghỉ sai với dữ liệu nghỉ cũ, thiếu ghi chép cổng.

LỖI TÌM ĐƯỢC
1. cong_cu/thu_NGHILE1.js — K3 — 18 đột biến tự nghĩ còn SỐNG. Trần ly_do 200 (gioHoatDong.js:46,:77 đổi <= 200 thành <= 100 vẫn xanh — chỉ có ca 201 bị từ chối);
   bỏ typeof d.ly_do === 'string' vẫn xanh; bỏ .trim() vẫn xanh; "ngày trùng giữ lý do dòng đầu" đổi thành "dòng sau đè" vẫn xanh; ly_do: d.ly_do (thiếu → "undefined") vẫn xanh;
   gioHoatDongDuLieu.js luuDacBiet bỏ .filter vẫn xanh (kỳ nghỉ có ca, đặc biệt không); bỏ !d.tu / !d.ngay / !d.dong vẫn xanh; bỏ bộ lọc dòng trống ở loiNghi / loiDacBiet vẫn xanh;
   GioHoatDong.jsx tự điền "Đến ngày" bỏ vẫn xanh. Cách vá: ca ly_do đúng 200 (nhận), dòng đặc biệt trống, thiếu tu/ngay/dong, dòng thiếu ly_do, lý do trùng ngày, {ly_do} rỗng đầu câu; mỗi ca kèm đột biến.
2. HOP_DONG_API_KH.md:392 — K4/K1 — câu "hom_nay … chưa cài lịch / nghỉ → null" sai một phần: ngày đặc biệt + chưa cài lịch tuần thì hom_nay khác null.
3. viec/NGHI-LE-1/ke_hoach.md — K1 — dòng 12 ghi bung ngày "tới hôm nay + SO_NGAY_DO" nhưng code chỉ chặn bằng d.den; dòng 5 ghi "đúng 5 file" (thực tế 7); dòng 19 ước lượng bài thử ~250, thực tế 305.
4. trang_thai.md — thiếu bằng chứng cổng (cong.js chay, --day-du, /ra-soat, hai thao tác thử tay A8, báo cáo 7 mục).
NGHI NGỜ
- K5 dữ liệu cũ: mọi dòng nghỉ production đều là một ngày {ngay}; baoNghi không gộp dòng liền kề → Tết 7 dòng liền nhau báo "từ 28/01 đến 28/01" — sai kỳ nghỉ thật.
- GioHoatDong.jsx: đổi "Từ ngày" sang ngày muộn hơn sau khi "Đến ngày" đã tự điền thì giữ ngày cũ, Lưu báo đỏ.
- loiNghi không kiểm trần 60 ngày: 61 ngày → máy chủ từ chối bằng câu chung chung, không đúng ô.
- GioHoatDong.jsx: khoá gio_hd_cau_bao_nghi chưa có trong kho → ô trống → Lưu ghi '' = tắt báo (seed chặn được, hiếm).
- Đường song song: không phát hiện (kh/index.js:151 và donApp.js:188 đều qua docCaiDat → dangMo; settings.js:163 kiemCaiDat; database.js seed).
K5 — luồng hợp lệ: không thấy chặn nhầm (dữ liệu cũ {ngay,ly_do}, màn cũ lưu 4 khoá, chưa cài lịch tuần, ngày đặc biệt trên ngày nghỉ, nghỉ thắng, kho chưa seed).
GIỜ VN: không có Date.now / new Date() trần trong code mới.
ĐƠN GIẢN / NGÂN SÁCH: code thêm ròng 142 dòng (trong ~150); bài thử 305 dòng (vượt ~55). inGioMoLai viết lại dd/MM (dùng được ddMM); .map dựng lại object ngayDacBiet bỏ được.
NGHIỆM THU: 6/8 · thiếu: A7 (ghi kết quả cong.js chay / --day-du / ra-soat; đột biến sống) và A8 (thử tay).
CHƯA SOÁT ĐƯỢC: giao diện thật (điện thoại / Safari iPhone); cong.js chay; App KH hiển thị bao_nghi; hợp đồng v27 có đụng số phiên bản của PR khác không.
BÀI HỌC: KHOÁ — đột biến "nới trần" cho mọi ràng buộc độ dài phải có cả ca nhận ngay trên ngưỡng lẫn ca từ chối (K3); cặp hàm đọc/lưu của màn phải có ca đối xứng từng danh sách (K4).
         NGUYÊN TẮC — tính năng gộp / báo trước dựa trên dữ liệu đã có ở production phải thử với dạng dữ liệu cũ thật (nhiều dòng một ngày liền nhau) (K5); sửa hành vi thì grep hợp đồng tìm câu mô tả hành vi cũ (K4).
```

### Vòng sửa 1 (sau soát lần 1) — a40fec0c + các commit kế
- Lỗi 1: thêm ca + 23 đột biến mới (bảng trên) — 70/70 BẮT. Sống sót tự nghĩ nay đều bị bắt.
- Lỗi 2: HOP_DONG_API_KH.md thêm ngoại lệ ngày giờ đặc biệt vào câu hom_nay; ca E1 khoá câu đó.
- Lỗi 3: ke_hoach.md sửa ba chỗ lệch.
- Lỗi 4: ghi ở mục này và mục Cổng bên dưới; A8 là việc của chủ quán (CHƯA KIỂM).
- NGHI NGỜ #1 (K5 dữ liệu cũ): GỘP ngày nghỉ liền kề thành MỘT kỳ khi báo (`gopKyNghi`), ca 7 dòng cũ liền nhau → "từ 10/11 đến 16/11"; ca đỏ trước khi vá ("đến 10/11").
- NGHI NGỜ #2, #3: màn: "Đến ngày" tự theo khi còn trống hoặc đang bằng "Từ ngày" cũ; `loiNghi` báo đỏ 61 ngày đúng ô (dùng `congNgay` của utils/ngayVN.js vì GD4 cấm `Date.parse` ngoài ngayVN.js).
- NGHI NGỜ #4 (cau_bao_nghi thiếu khoá): GIỮ nguyên — seed chặn; ghi vào CHƯA KIỂM.
- Đơn giản: `inGioMoLai` dùng `ddMM`; bỏ `.map` dựng lại `ngayDacBiet`.

## Soát độc lập — lần 2 (KHÔNG ĐẠT, chỉ lỗi NHẸ) và vòng sửa 2
Báo cáo nguyên văn của lần soát 2 không còn nguyên trong ngữ cảnh làm việc (phiên bị cắt vì hết giới hạn dùng, rồi nén) — đây là TÓM LƯỢC các điểm soát nêu và cách xử lý;
báo cáo lần soát SAU vòng sửa này (lần 3) được chép nguyên văn ở mục kế.
- Dây nối màn ↔ máy chủ chỉ được khoá bằng dò chuỗi regex (K3) → chuyển nạp / lưu / kiểm / sửa dòng của màn thành hàm thuần (`napCaiDat`, `thanLuu`, `loiTruocKhiLuu`, `suaDongNghi`
  trong `gioHoatDongDuLieu.js`); bài thử gọi thẳng và so hành vi; phần dây nối còn dò chuỗi (không có jsdom ở kho này).
- Dòng nghỉ / đặc biệt chỉ có LÝ DO (chưa chọn ngày) từng bị bỏ âm thầm khi lưu → nay báo đỏ, không mất chữ.
- Thiếu ca gộp kỳ qua ranh tháng / năm / năm nhuận (cộng ngày kiểu chuỗi lọt) → thêm 3 ca + đột biến `VS-GOP-CONG-NGAY-KIEU-CHUOI`.
- Thiếu ca lý do có ký tự đặc biệt (`a$&b`, `{den}`) → ca + đột biến `VS-CAU-LY-DO-DIEN-KIEU-CHUOI`.
- Dữ liệu cài đặt hỏng (không phải danh sách, phần tử null) ở máy chủ và màn → ca + 4 đột biến.
- `baoNghi` không được đổi danh sách nghỉ của cài đặt → ca + `VS-GOP-GHI-DE-CAI-DAT`.
- Quyết định gộp khi lý do KHÁC nhau được khoá bằng ca (xem Quyết định bên dưới) + `VS-GOP-TACH-KHI-KHAC-LY-DO`.
- Tên ca khó hiểu được viết lại; `ke_hoach.md` chạy lại lệnh đếm: `gio_hd_` có ở 7 file (gồm `gioHoatDongDuLieu.js` vì `thanLuu` chứa tên khoá).
- Kết quả: bộ đột biến 92/92 BẮT (hai đột biến mới sống ở lần chạy đầu — `VS-UI-NAP-MAC-DINH-BAO-TRUOC-0`, `VS-UI-LUU-MAT-CAU-BAO` — nên thêm hai ca "kho chưa có khoá mới" và "câu báo giữ nguyên văn").
- Đột biến `VS-UI-NGHI-THIEU-TU-KHONG-BAO` được BẮT bằng "Invalid time value" (ca sập chứ không in ✗ đúng ý) — vẫn đỏ, ghi lại để biết.
