# Kế hoạch NGHI-LE-1 (đọc code thật ở lượt này: server/utils/gioHoatDong.js, routes/kh/index.js:149, utils/donApp.js:187, routes/settings.js:162, database.js:1119, client/src/pages/CaiDat/GioHoatDong.jsx, HOP_DONG_API_KH.md:390)

## Một nguồn, một hàm
Mọi chỗ đọc giờ (`/api/kh/gio-hoat-dong` routes/kh/index.js:151 và `kiemGio` donApp.js:188) đều đi qua `docCaiDat` → `dangMo`. Sửa MỘT file
`gioHoatDong.js` là cả hai đường (nhận đơn App + báo App) đúng; không có đường song song (grep `gio_hd_` ra đúng 7 file: gioHoatDong, donApp, kh/index, settings, database + màn GioHoatDong.jsx và gioHoatDongDuLieu.js mới).

## Phương án
| Phần | A (chọn) | B | Lý do |
|---|---|---|---|
| Kỳ nghỉ | `docCaiDat` chuẩn hoá MỌI dòng về `{ tu, den, ly_do }` (dòng cũ `{ngay}` → tu = den = ngay); `caCuaNgay` hỏi `tu ≤ ngày ≤ den` | giữ hai dạng tới tận `caCuaNgay` | A: một dạng duy nhất sau khi đọc, ~8 dòng; dữ liệu cũ vẫn đúng |
| Ngày đặc biệt | `caCuaNgay`: nghỉ → null; có dòng đặc biệt → `khungGio(ngày, mo, dong)`; không thì lịch tuần | thêm hàm riêng | A: tái dùng `khungGio` (luật qua nửa đêm của lịch tuần); `dongThat` / `moLai` / `nhan_don` tự đúng vì đều gọi `caCuaNgay` |
| Trả App | `ngay_nghi` bung từng ngày (dạng cũ `{ngay, ly_do}`), từ hôm nay tới hết `den` của từng dòng (mỗi dòng ≤ 60 ngày nên bị chặn sẵn), bỏ trùng; THÊM `bao_nghi` (chuỗi, `''` khi không báo) | trả `{tu, den}` | A: App đang đọc dạng cũ (A3) |
| Báo trước | `baoNghi(bayGio, cd)`: kỳ nghỉ = các dòng chồng / liền kề GỘP thành một (vòng sửa 1: dữ liệu cũ ở production là mỗi ngày một dòng `{ngay}` — không gộp thì Tết 7 ngày báo "từ 28/01 đến 28/01"), có `tu` cách hôm nay từ 1 tới N ngày; lấy kỳ BẮT ĐẦU sớm nhất | mỗi dòng một kỳ (bản đầu, bị soát lần 1 bác) | gộp thêm ~8 dòng nhưng báo đúng; ngày `tu` = hôm nay thì quán đã nghỉ → `thong_bao` ngoài giờ lo (không báo trùng) |
| Cài đặt | 3 khoá mới `gio_hd_ngay_dac_biet`, `gio_hd_bao_truoc_ngay` (mặc định 3, 0–30), `gio_hd_cau_bao_nghi` (mặc định "Quán nghỉ {ly_do} từ {tu} đến {den} — hẹn gặp lại!") seed ở database.js, kiểm ở `kiemCaiDat` | | |
| Màn | `GioHoatDong.jsx` thêm hai khối + ô "Báo trước" + ô câu báo | file mới | A: màn đã có state / lưu / thanh "chưa lưu" |

Giả định (không có trong phiếu, chọn an toàn, ghi lại cho chủ quán): **báo trước = 0 nghĩa là tắt**; `{ly_do}` rỗng thì câu tự bỏ khoảng trắng thừa; câu báo để trống = không báo.

Ước lượng: `gioHoatDong.js` ~+60 dòng, `database.js` +3, `GioHoatDong.jsx` ~+70, hợp đồng +6, bài thử ~250. Thực tế đo sau vòng sửa 4 bằng `git diff --numstat bf1c327^ HEAD`: code ròng 173 dòng (server 65 + màn 47 + hàm thuần màn 60 + database 1; ngân sách ~150, vượt 15%),
bài thử `thu_NGHILE1.js` 426 dòng (ngân sách ~250, vượt 70%) + `dot_bien.py` 247 dòng. Vượt vì: ca ngưỡng ngay-trên / ngay-dưới (K3), luồng dữ liệu cũ production (K5),
ba vòng soát đòi thêm ca gộp kỳ / dữ liệu hỏng / hàm thuần của màn; mỗi ca thêm ở các vòng sửa có đột biến gỡ ra là BẮT (xem bảng ở `trang_thai.md`); phần giao diện thuần (nút, ô nhập) không có ca — xem CHƯA KIỂM.

## Ca thử ↔ Nghiệm thu (bài `cong_cu/thu_NGHILE1.js`)
- A1: kỳ nghỉ đầu / giữa / cuối / ngày sau (mở lại đúng giờ), tu = den (một ngày), qua nửa đêm (tối trước kỳ nghỉ còn mở tới 02:00), dòng cũ `{ngay}` y nguyên, hai dòng chồng nhau; kiểm: tu > den, 60 ngày OK · 61 ngày bị chặn, ngày không có thật, dòng pha hai dạng.
- A2: đặc biệt mở muộn (trước giờ mở mới / sau), đóng sớm, qua nửa đêm, nghỉ thắng đặc biệt, đặc biệt mở ngày lịch tuần nghỉ, không lịch tuần; kiểm: giờ sai, mo = dong, trùng ngày.
- A3: `nhan_don` với "ngừng trước N phút" trên ngày đặc biệt, `mo_lai_luc` + `thong_bao`; `/api/kh/gio-hoat-dong` còn đủ trường cũ, `ngay_nghi` bung từng ngày dạng cũ.
- A4: đúng N / N+1 ngày (ngay trên, ngay dưới), ngày `tu` = hôm nay không báo, N=0 tắt, không truyền → 3, câu có `{tu}{den}{ly_do}`, kỳ đã qua / đang nghỉ không báo, chọn kỳ sớm nhất.
- A5: máy chủ chấp nhận / từ chối qua `PUT /settings`; màn có hai khối + ô báo trước (dò đúng nhánh vẽ).
- A6: quầy không chặn — đã có ca J5 của thu_KHAPI2 (giữ xanh).
- Luồng hợp lệ KHÔNG bị chặn (K5): dữ liệu cũ `{ngay}`, kho chưa có khoá mới (docCaiDat không truyền → mặc định), chưa cài lịch, lưu từ màn cũ chỉ gồm 4 khoá cũ.
- Đột biến (`dot_bien.py`): VS- và BV- cho từng vế (tu ≤ ngày, ≤ den, nghỉ-thắng, đặc biệt, khoảng N, mặc định 3).
