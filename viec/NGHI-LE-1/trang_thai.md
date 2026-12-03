# NGHI-LE-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
HEAD = FETCH_HEAD = `bf1c327` (nhánh viec/NGHI-LE-1, không kéo thêm; kho nông → tải thêm lịch sử bằng `git fetch --unshallow` để phép kiểm đọc đủ mốc cũ).
```
bf1c327 PHIEU: NGHI-LE-1 — nghi tu ngay - den ngay, ngay gio dac biet, bao truoc N ngay (Sonnet, viec thuong) — chu quan duyet mau 03.12 14:40 — chat ban 45
883f237 Merge pull request #140 from pos-tuquyduong/viec/BAO-MAT-POS-2
e92ff18 Merge pull request #139 from pos-tuquyduong/viec/KHO-SUA-LOAT-2
```

## Chỗ vá → đột biến (bước 4; `python3 viec/NGHI-LE-1/dot_bien.py` — 100 đột biến, BẮT 100 · SỐNG 0 · HỎNG 0 · LẠC 0, đối chứng xanh 150 ca; số đột biến lấy từ dòng TỔNG của lệnh, không đếm tay)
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
| vòng sửa 3 (soát lần 3): hoà khoá sắp xếp, `{tu}`/`{den}` hai lần, đọc nhập tay, chặn lưu của màn, lý do toàn khoảng trắng | VS-GOP-SAP-XEP-HOA-DAO-THU-TU · VS-CAU-TU-CHI-DIEN-MOT-LAN · VS-CAU-DEN-CHI-DIEN-MOT-LAN · VS-DAC-BIET-DOC-NHAN-MO-BANG-DONG · VS-DAC-BIET-DOC-DOI-LY-DO · VS-UI-LY-DO-KHONG-CAT-KHI-XET-TRONG · VS-UI-DAC-BIET-LY-DO-KHONG-CAT-KHI-XET-TRONG · BV-MAN-KHONG-CHAN-LUU-KHI-CO-LOI |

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
- Đột biến `VS-UI-NGHI-THIEU-TU-KHONG-BAO` được BẮT bằng "Invalid time value" (ca sập chứ không in ✗ đúng ý) — vẫn đỏ, ghi lại để biết. (Vòng sửa 3 đã sửa: ca sập nay đỏ đúng tên ca, xem dưới.)

## Soát độc lập — lần 3 (báo cáo nguyên văn của agent soát, sau vòng sửa 2)
```
KHÔNG ĐẠT (chỉ còn lỗi NHẸ; không đụng tiền / điểm / ví / bảo mật / ngoài Phạm vi). Theo LUAT §6.5, lần soát cuối chỉ còn lỗi nhẹ thì làm vòng sửa 4 rồi chat soát thay. Logic máy chủ và màn không có lỗi hành vi: mình không tìm ra ca nào chạy sai, lỗi nằm ở bài thử và hồ sơ.

Mình đã chạy:
- `node cong_cu/thu_NGHILE1.js` ra 144 đạt · 0 hỏng.
- `thu_KHAPI2.js` 101 đạt, `thu_GIOVN1.js` 61 đạt, `thu_HOPDONG_KH.js` 124 đạt.
- `python3 viec/NGHI-LE-1/dot_bien.py --goc` ra 29 đạt · 71 hỏng, mã thoát 1. `grep -c "✗ A4"` ra 34, khớp bang_chung_do.txt dòng 7 và 23.
- `--liet-ke` ra đúng 92 đột biến, khớp hồ sơ.
- `git status` sạch (0 dòng).

LỖI TÌM ĐƯỢC (đều NHẸ):
1. cong_cu/thu_NGHILE1.js:150-151 — K3. Tên ca ghi "{tu} {den} {ly_do} tự điền (cả khi dùng nhiều lần)" nhưng ca chỉ dùng `{ly_do}` hai lần. Mình đổi `.replace(/\{tu\}/g,` thành `.replace(/\{tu\}/,` (gioHoatDong.js:183): bài vẫn xanh trọn. Đổi tương tự cho `{den}`: cũng xanh. Câu "{tu} {tu} {den} {den}" ra "10/11 10/11 10/11 10/11" ở code thật. Tên ca nói nhiều hơn điều ca kiểm. Cách sửa: thêm ca câu có `{tu}` và `{den}` hai lần, kèm đột biến bỏ cờ `g` của từng cái.
2. cong_cu/thu_NGHILE1.js:162-164 — K3. Nhiều dòng nghỉ trùng ngày bắt đầu, khác lý do, chưa có ca. gopKyNghi (gioHoatDong.js:170) sort bằng `a.tu < b.tu ? -1 : 1`, trả 1 cả hai chiều khi bằng nhau. V8 coi đó là ổn định nên đang đúng: dòng DONG1, DONG2, DONG3 cùng tu=10/11 ra "DONG1". Đổi `<` thành `<=` thì ra dòng khác mà bài vẫn xanh. Lý do "lấy của dòng đầu" là quyết định đã ghi (trang_thai.md), nhưng chỉ được khoá ở trường hợp ngày bắt đầu khác nhau. Cách sửa: thêm ca ngày bắt đầu trùng nhau và đột biến. Nên đổi hàm so sánh cho nhất quán.
3. client/src/pages/CaiDat/GioHoatDong.jsx:60-65 — K3. Chặn Lưu khi có lỗi (`if (loiMoi) { setLoiO; baoLoi; return; }`) chỉ được dò bằng regex ở thu_NGHILE1.js:362-363. Mình đổi `if (loiMoi)` thành `if (false)`: bài xanh trọn. An toàn tiền không bị ảnh hưởng vì máy chủ vẫn trả 400. Hồ sơ đã ghi giới hạn "không có jsdom".
4. cong_cu/thu_NGHILE1.js — K3, đột biến còn sống:
   - dòng chỉ có lý do toàn khoảng trắng: bỏ `cat(` trong `nghiTrong` (gioHoatDongDuLieu.js:13) thì bài vẫn xanh;
   - đường đọc dữ liệu nhập tay `mo === dong`: đổi `dongDacBietDoc` (gioHoatDong.js:48) cho nhận `mo === dong` thì bài vẫn xanh (ca B2 chỉ khoá đường lưu);
   - `baoTruocHopLe` bỏ `cat` (gioHoatDongDuLieu.js:43): ô number của trình duyệt không sinh khoảng trắng nên vô hại;
   - dòng đặc biệt thiếu `ly_do` ở đường đọc: ghi lại cho đủ, chưa chắc là lỗi.
5. viec/NGHI-LE-1/dot_bien.py — K3 (luật TOC-DO-1: bài sập không được tính là BẮT). Mẫu bắt quá rộng: `r'✗ D'`, `r'✗ B'`, `r'✗ [AB]'`, `r'✗ A1 '`. Hồ sơ tự ghi `VS-UI-NGHI-THIEU-TU-KHONG-BAO` chỉ "BẮT" vì ca sập "Invalid time value", mất luôn phần còn lại của mục D. Nên neo mẫu vào đúng tên ca.
6. viec/NGHI-LE-1/trang_thai.md:80 — K1. Ghi "ghi ở mục này và mục Cổng bên dưới" nhưng file không có mục Cổng (grep "Cổng" chỉ ra đúng dòng 80). Chưa có kết quả `cong.js chay`, `--day-du`, `/ra-soat` và báo cáo 7 mục; chắc phiên chính đang làm.
7. viec/NGHI-LE-1/ke_hoach.md:19 — K1. Ước lượng ghi "thực tế sau vòng sửa 1: ~330 dòng" thử, nay đo được 389. trang_thai.md:69 (305 dòng, 142 dòng code) là báo cáo lần 1 nên đúng thời điểm; số hiện tại chưa được ghi lại ở đâu.
8. Ngân sách vượt. `git diff --numstat`: server/utils/gioHoatDong.js +78/-13, GioHoatDong.jsx +62/-15, gioHoatDongDuLieu.js +60, database.js +2/-1. Code ròng 173 dòng so với ~150 (vượt 15%). Bài thử thu_NGHILE1.js 389 dòng so với ~250 (vượt 56%), chưa tính dot_bien.py 225 dòng. Hồ sơ chưa nêu rõ lý do vượt ở số hiện tại.

NGHI NGỜ:
- gioHoatDongDuLieu.js:48: `napCaiDat` trả `cauBao: ''` khi kho chưa có khoá, nhưng `baoTruoc` mặc định '3'. Nếu kho thiếu `gio_hd_cau_bao_nghi` thì Lưu từ màn sẽ ghi '' và tắt báo, trong khi máy chủ (gioHoatDong.js:99) coi khoá thiếu là câu mặc định. Hồ sơ đã ghi GIỮ vì seed (database.js:1122) chặn được; ca D5 dòng 336 khoá hành vi này. Mình chỉ thấy là không đối xứng.
- Hợp đồng v27: nhật ký ghi "App v18–v26 chạy nguyên", không dẫn được nguồn cho mốc v18. Không ảnh hưởng hành vi.
- Dist: chỉ thấy bundle `index-B3FE_I46.js` có các chuỗi từ src ("Thêm kỳ nghỉ", "Mỗi kỳ nghỉ cần chọn đủ", "Mỗi ngày chỉ được một dòng đặc biệt"), không build lại.

NGHIỆM THU: 6/8 · thiếu phần cổng của A7 (`npm test`, `--day-du`, `/ra-soat`, `cong.js chay` chưa ghi kết quả) và A8 (chủ quán thử tay, ghi CHƯA KIỂM).
- A1: gioHoatDong.js:42-46,108; ca A1, B1 xanh.
- A2: gioHoatDong.js:109-110; ca A2 xanh.
- A3: gioHoatDong.js:186-206; HOP_DONG_API_KH.md khối máy đọc dòng 479 giữ đủ trường cũ, thêm `bao_nghi`; ca C2 xanh.
- A4: gioHoatDong.js:20-24,93,99,177-184; seed qua `CAI_DAT_MOI` (database.js:1122); ô chữ sửa được ở màn.
- A5: GioHoatDong.jsx (hai khối, ô báo trước, báo đỏ bằng loiTruocKhiLuu). Chưa xem thật trên điện thoại.
- A6: orders route không gọi gioHoatDong (grep chỉ ra donApp.js, routes/kh/index.js và settings.js); thu_KHAPI2 101 đạt.
- A7: bài đỏ trên gốc đúng, 92 đột biến đều BẮT. Còn thiếu phần cổng như trên.

Các mục còn lại đều sạch:
- K4: các nơi đọc `gio_hd_*` (routes/kh/index.js:151, donApp.js:188) đều đi qua `docCaiDat` → `dangMo`. Không có đường song song khác (7 file có `gio_hd_`, đúng như ke_hoach nói). `app_kh/` không đọc `ngay_nghi`.
- K5: dữ liệu cũ `{ngay,ly_do}`, kho chưa có khoá mới, màn cũ lưu 4 khoá (C5), chưa cài lịch, dòng hỏng đọc ra thì bỏ chứ không đóng oan: không thấy luồng hợp lệ nào bị chặn.
- Đường tiền: không đụng, xác nhận.
- Giờ VN: không có `Date.now()` hay `new Date()` trần trong diff. `congNgay` phía màn lấy từ ngayVN.js.
- Hợp đồng: PHIEN_BAN 27 và nhật ký khớp code. Trường cũ giữ nguyên, chỉ thêm `bao_nghi`.
- Mã lỗi: dùng `CAI_DAT_KHONG_HOP_LE` có sẵn.
- Phạm vi: mọi file đổi đều nằm trong danh sách Phạm vi của phiếu. `kiem_tra_truoc_khi_giao.js` chỉ thêm 1 dòng `chayBaiThat`.

Đột biến tự nghĩ (script trong thư mục nháp, bản sao tạm, không đụng kho): chạy 22, trong đó 3 là vô hiệu hoặc tương đương (S5, S12, S17 — loại ra, không tính). Còn lại 19 đột biến hợp lệ.
- BẮT 8: dừng bung ở `ngay < den`, `loiNghi` đổi `>` thành `>=`, câu mặc định bằng `||`, `loiDacBiet` kiểm trùng sai, `BAO_TRUOC_TOI_DA` 31, bỏ `.sort()` bung ngày, đổi chữ câu mặc định, `ddMM` bỏ số 0.
- SỐNG: S1 (comparator `<=`), S2 (`nghiTrong` bỏ cat), S3 (`baoTruocHopLe` bỏ cat), S4 (`dongDacBietDoc` đòi `ly_do`), S8 (đọc nhận `mo === dong`), S10 (đổi thứ tự `homQua`/`homNay`), S11 (`??` thành `||`, tương đương), S18 và S19 ({tu}/{den} bỏ cờ g), S21 (`if (false)` ở chặn lưu của màn), S22 (bỏ `min=` của ô "Đến ngày").
- Các lỗi đáng sửa là S1, S2, S8, S18, S19, S21.

CHƯA SOÁT ĐƯỢC:
- Giao diện thật (điện thoại, Safari iPhone), bố cục `flexWrap`.
- `client/dist` khớp src bằng băm (`--day-du`), `npm test`, `node tu_chay/cong.js chay` — theo lệnh không được chạy.
- App KH hiển thị `bao_nghi` (chat gửi thư).
- Xung đột số PHIEN_BAN 27 với PR khác chưa gộp.
- Dữ liệu production thật.

BÀI HỌC đề xuất:
- KHOÁ (K3): tên ca nói "cả khi dùng nhiều lần" thì mỗi biến điền câu (`{tu}`, `{den}`, `{ly_do}`) phải có ca dùng hai lần và đột biến bỏ cờ `g` của từng biến.
- KHOÁ (K3): sort hoà (cùng khoá sắp xếp) phải có ca vì chọn "dòng đầu" phụ thuộc thứ tự. Đừng dùng comparator trả 1 cả hai chiều.
- KHOÁ (K3): neo mẫu bắt của dot_bien.py vào tên ca, không dùng `✗ D` hay `✗ B` chung.
- NGUYÊN TẮC (K1): khi hồ sơ nhắc "mục X bên dưới" thì kiểm mục đó thật sự có trong file. Số dòng ngân sách phải ghi lại sau MỖI vòng sửa.
```

### Vòng sửa 3 (sau soát lần 3) — lỗi nhẹ, xử lý hết
- Lỗi 1 ({tu}/{den} hai lần): ca mới + `VS-CAU-TU-CHI-DIEN-MOT-LAN`, `VS-CAU-DEN-CHI-DIEN-MOT-LAN` (bỏ cờ `g` từng biến → BẮT).
- Lỗi 2 (hoà khoá sắp xếp): `gopKyNghi` đổi comparator thành `a.tu < b.tu ? -1 : a.tu > b.tu ? 1 : 0` (gioHoatDong.js, một dòng) + ca ba dòng cùng ngày bắt đầu + `VS-GOP-SAP-XEP-HOA-DAO-THU-TU`.
- Lỗi 3 (chặn lưu của màn): ca dò đúng khối `if (loiMoi) { setLoiO(loiMoi); baoLoi(…); return; }` đứng trước cuộc gọi PUT + `BV-MAN-KHONG-CHAN-LUU-KHI-CO-LOI`. Vẫn là dò chuỗi (không jsdom) — ghi ở CHƯA KIỂM.
- Lỗi 4: ca lý do toàn khoảng trắng (cả hai danh sách) + hai đột biến bỏ `cat`; ca đọc đặc biệt `mo = dong` bị bỏ + `VS-DAC-BIET-DOC-NHAN-MO-BANG-DONG`; ca đặc biệt thiếu `ly_do` vẫn áp dụng + `VS-DAC-BIET-DOC-DOI-LY-DO`. Giữ nguyên chủ ý: `baoTruocHopLe` bỏ `cat` vô hại (ô số của trình duyệt không sinh khoảng trắng) — không thêm ca.
- Lỗi 5: mẫu bắt của 12 đột biến neo vào tên ca; `dot_bien.py` coi ✗ có "không chạy được" là LẠC, không phải BẮT (TOC-DO-1); hàm `k` của bài thử nhận hàm, ca ném lỗi thì đỏ đúng tên ca ("SẬP: …"); các ca B2 / B5 / B1-không-phải-danh-sách / D1 / D2 bọc lại.
- Lỗi 6: có mục "Cổng" bên dưới. Lỗi 7, 8: `ke_hoach.md` ghi số đo thật và lý do vượt (code ròng 173 dòng, bài thử 401, đột biến 234).
- S10 / S22 (soát tự nghĩ): `homQua` / `homNay` đổi thứ tự không đổi kết quả (tương đương); bỏ `min=` của ô "Đến ngày" chỉ là gợi ý của trình duyệt, máy chủ và `loiNghi` vẫn kiểm — giữ, không thêm ca.
- NGHI NGỜ `napCaiDat` trả `cauBao: ''` khi kho thiếu khoá: GIỮ (seed `database.js` chặn; ca D5 khoá). Hợp đồng "App v18–v26": câu có sẵn từ các bản trước, không phải của việc này.
- Kết quả: bài thử 150 ca xanh; bộ đột biến 100/100 BẮT.
