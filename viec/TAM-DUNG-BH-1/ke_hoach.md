# TAM-DUNG-BH-1 — kế hoạch

> **Phần 1–2 dưới là cách làm LƯỢT 1** (nút tự hỏi 10 s, ThanhTramIn ngoài Phạm vi, số đơn chờ đọc ở dải vàng). Chủ quán đồng ý Q1 + Q2
> ngày 10.12 → cách làm đã ĐỔI: xem mục "Lượt 2" ở cuối tệp — mục đó thắng các dòng cũ.

Việc THƯỜNG (giao diện) — phiếu ghi "Không chờ duyệt": chạy thẳng.

## Đã đọc (lượt này)
- Bản mẫu `ban_mau_pos/ban_mau_pos.html`: `S.tamDungApp` (dòng 309) chỉ đổi được bằng ô tích "(giả lập)" ở màn 📦 Đơn (dòng 844); `chuNhan` (816) +
  dòng nhỏ "Đang tạm dừng in đơn App (Trạm in)" (852). Đơn App tới (`donApp`, 475–493) in NGAY dù đang tạm dừng — bản mẫu chưa mô phỏng việc giữ lệnh.
  Thanh đầu màn Bán hàng = `<div class="dau"><h1>🛒 Bán hàng</h1>…ngày…</div>` (927). `chay_thu.sh` tự chạy mọi `thu/*.js` → tệp mới tự vào bộ, không cần sửa.
  Hiện 224 đạt · 0 hỏng.
- Trạm in thật `client/src/pages/TramIn/index.jsx:116–119`: vàng "Tạm dừng in đơn App" / xanh "In tiếp đơn App", "n đơn App chờ in" (`tt.so_app_cho`),
  không hỏi lại; lỗi → `baoLoi('Chưa làm được', lyDoLoi(e))`, xong → `baoXong('Đã tạm dừng in đơn App' | 'Đã in tiếp đơn App')`.
- `inTramApi.tomTat` / `tamDungApp` (`client/src/utils/api.js:565, 571`) → `GET /in/tom-tat`, `POST /in/tam-dung-app` (`server/routes/in.js:108–112`, mọi người bán hàng).
- Màn Bán hàng (`BanHangMoi.jsx:595–610`): thanh trên `bh-hang-quan` = tên quán + 3 nút (Giao · Màn khách · Kiểu màn). Bán hàng **KHÔNG có** tóm tắt trạm
  riêng; tóm tắt duy nhất đang chạy trên màn này là `components/ThanhTramIn.jsx` (gắn ở Layout, hỏi 10 s) — NGOÀI Phạm vi, không lấy state của nó ra được.
- `window.confirm` là cách hỏi lại đang dùng ở quầy (vd `CaiDat/BanKhongKiemKho.jsx:40`).

## Phần 1 — bản mẫu (làm TRƯỚC)
- **A (chọn):** sửa `ban_mau_pos.html`: hàm `nutTD()` vẽ ở thanh `.dau` màn Bán hàng — nút viền vàng "⏸ Tạm dừng in đơn App" → hộp hỏi một câu
  ("Đơn App mới sẽ KHÔNG tự in cho tới khi bấm In tiếp" + Tạm dừng / Thôi) → dải vàng "Đang tạm dừng in đơn App · n đơn chờ" + nút xanh "In tiếp" (không hỏi).
  Mô phỏng giữ lệnh: tách `inDonApp(d)` khỏi `donApp`; đang tạm dừng thì đơn App mới vào `S.giuApp` (không in); In tiếp in hết đơn giữ. Bỏ ô tích giả lập 844.
  ~25 dòng. Thêm `thu/thu_td.js` (~70 dòng, ~15 phép) bấm bằng ĐÚNG chuỗi `onclick` trong HTML. DAC_TA.md: một dòng `[CHẮC]` + số tổng ở mục 7.
- **B:** chỉ thay ô tích bằng nút, không mô phỏng giữ lệnh (n luôn 0). Ít hơn ~8 dòng nhưng "n đơn chờ" và "In tiếp in ra" không thử được → bỏ.

## Phần 2 — màn thật
- **A (chọn):** tệp mới `client/src/pages/BanHang/NutTamDungApp.jsx` (~35 dòng): hỏi `inTramApi.tomTat()` khi mở + mỗi 10 s (cùng nhịp ThanhTramIn);
  `!tt?.bat` → không vẽ; bấm Tạm dừng → `window.confirm(câu)` → `inTramApi.tamDungApp(true)`; In tiếp → `tamDungApp(false)` không hỏi; xong → `baoXong` + đọc lại
  tóm tắt (trạng thái lấy từ máy chủ, không tự đặt); lỗi → `baoLoi('Chưa làm được', lyDoLoi(e))`, trạng thái giữ nguyên. Gắn `<NutTamDungApp />` CUỐI
  `bh-hang-quan` (BanHangMoi.jsx, +2 dòng). CSS `banHang.css` (+3–4 dòng): `.bh-hang-quan` thêm `flex-wrap: wrap` (điện thoại: nút xuống dòng riêng, không
  tràn), nút / dải `min-height: 40px`.
- **B:** viết thẳng trong BanHangMoi.jsx (632 dòng, đã quá ~500 — LUAT §3) và không có bài thử dựng được (màn quá nhiều phụ thuộc). Bỏ.
- Vòng hỏi máy chủ: phiếu cho thêm khi Bán hàng chưa có tóm tắt riêng (đúng tình trạng). Dùng CHUNG cửa + hàm với Trạm in. Gộp với ThanhTramIn để bớt
  một vòng hỏi cần sửa `components/` (ngoài Phạm vi) → ghi Phát hiện.
- `client/src/utils/tramIn.js`, `kiem_tra_truoc_khi_giao.js`: không cần đụng.

## Ca thử ↔ Nghiệm thu
| Nghiệm thu | Ca |
|---|---|
| A1 bản mẫu | `thu_td.js`: T1 nút ở thanh `.dau` (không trong tab nhóm / cột giỏ); T2 bấm → hỏi đúng câu, CHƯA tạm dừng; T3 Thôi → không đổi; T4 đồng ý → dải "Đang tạm dừng in đơn App · 0 đơn chờ" + In tiếp, hết nút Tạm dừng; T5 đơn App tới khi tạm dừng → KHÔNG in, "1 đơn chờ", nút Nhận đổi "Nhận"; T6 In tiếp KHÔNG hỏi → in đơn giữ, dải mất, nút về; T7 không tạm dừng → đơn App in ngay (đối chứng); T8 ô tích giả lập đã bỏ; T9 datLai về đầu. `chay_thu.sh` ≥ 224 + số phép mới, 0 hỏng |
| A2 màn thật | `cong_cu/thu_TAMDUNGBH1.js` [A] dựng `NutTamDungApp.jsx` THẬT (esbuild, React giả, api giả có "máy chủ" giữ cờ): A4 xong → đọc lại tóm tắt; A6 lỗi API → `baoLoi` "Chưa làm được", chữ / nút giữ nguyên; A7 máy chủ đổi cờ từ nơi khác (Trạm in) → nhịp kế tiếp đổi theo; [B] BanHangMoi gắn `<NutTamDungApp />` trong `bh-hang-quan`, import `inTramApi` từ `utils/api` (cùng hàm Trạm in), chữ khớp Trạm in |
| A3 | A1 `bat:false` → không vẽ; A1b chưa tải được tóm tắt → không vẽ; [C] Chromium 390 px: không tràn ngang, nút / dải / In tiếp cao ≥ 40 px (cả hai trạng thái) |
| A4 | A2 hai chữ đúng; A3 bấm Tạm dừng → confirm đúng câu, từ chối → KHÔNG gọi API; A4 đồng ý → gọi đúng `[true]`; A5 In tiếp → gọi `[false]`, KHÔNG confirm; A6 lỗi; A1; đột biến từng vế (dot_bien.py) |
| A5 | thử tay chủ quán — ghi 3 thao tác trong trang_thai.md |

## Đường song song (K4)
- Trạm in (`TramIn/index.jsx`) cũng bật / tắt cờ → bài [A] A7 (nhịp đọc lại); KHÔNG sửa Trạm in.
- Dải vàng ThanhTramIn (Layout) cũng đọc `tam_dung_app` → cùng nguồn máy chủ, không đụng.
- Nút Nhận ở màn Đơn (`Orders/donGop.js:69`) đọc cùng cờ → không đụng; bản mẫu T5 khoá chữ "Nhận" khi tạm dừng bằng nút mới.

## Luồng hợp lệ KHÔNG bị chặn (K5)
- Trạm in chưa bật: màn Bán hàng y như cũ (A1) — không thêm gì.
- In tiếp không bị hỏi (A5); người bán hàng nào cũng bấm được (máy chủ không đổi, B4b).
- Mất mạng lúc hỏi tóm tắt: giữ trạng thái cũ, không báo lỗi lặp mỗi 10 s (ThanhTramIn đã báo mất kết nối) — A6b: tomTat hỏng sau khi đã có → nút vẫn đúng như cũ.
- Bán hàng / giỏ / tab nhóm không đổi: [B] kiểm vị trí, [C] chỉ thêm `flex-wrap` vào hàng tên quán.

## Sau soát kế hoạch (agent phụ chỉ đọc) — đã đổi
- **Bỏ `flex-wrap` ở `.bh-hang-quan`**: bài cũ `thu_GIAODIEN5.js` D2c khoá hàng trên KHÔNG xuống dòng, và chuông nổi điện thoại
  (`index.css` `.o-ban-hang --chuong-top: 176px`) canh theo chiều cao hàng này. Cách mới: nút / dải nằm TRONG hàng, cao ĐÚNG 46 px như
  `.bh-nut-bd`; điện thoại (≤ 768 px) ẩn chữ dài bằng lớp có sẵn `bh-an-dt` (khuôn nút "Quét thẻ"): còn "⏸ Tạm dừng" / nút xanh "In tiếp";
  số đơn chờ ở điện thoại đọc trên dải vàng trạm in đầu trang (`utils/tramIn.js:24` — "n đơn App chờ in (đang tạm dừng)"). Bài [C] đo cả
  khi có viên thông báo (`index.css` `.bh-hang-quan .vien-tb`, cùng hàng) ở 360 / 390 px — lần đo đầu ĐỎ thật (tràn 7–47 px) khi còn chữ "n đơn chờ".
- Bản mẫu: `donGiao(false)` gọi `donApp()` rồi mới đổi nguồn → đơn QUẦY giao bị giữ sai khi tạm dừng → vá + ca T10.
- Thêm ca A8: đang gửi thì nút khoá (`disabled={ban}` như Trạm in).
- Chữ: theo đúng phiếu ("⏸ Tạm dừng in đơn App", "Đang tạm dừng in đơn App · n đơn chờ", "In tiếp"); phần trùng Trạm in = "Tạm dừng in đơn App"
  + hai câu báo "Đã tạm dừng in đơn App" / "Đã in tiếp đơn App" (ca B5).
- Vòng hỏi thứ hai + dải vàng trùng ý với ThanhTramIn: phiếu đòi dải ở Bán hàng; gộp nguồn với ThanhTramIn cần sửa `components/` (ngoài Phạm vi)
  → ghi Phát hiện, không dừng.
- Ý "Phần 1 chọn B" (không mô phỏng giữ lệnh): giữ A — "n đơn chờ" và "In tiếp" phải có nghĩa trong bản mẫu (ca T5, T6c).

## Ngân sách
Code ~45 dòng (bản mẫu ~25, NutTamDungApp ~35, BanHangMoi +2, CSS +4 — vượt ~60 một chút vì phần bản mẫu mô phỏng giữ lệnh) · thử ~70 + ~200.

## Lượt 2 (10.12 — chủ quán đồng ý Q1 + Q2, phiếu 486f1dec) — cách làm hiện tại
- **Một nguồn tóm tắt trạm** (`client/src/utils/tramIn.js` `ganTomTat` / `ngheTomTat`): thanh trạm in (`components/ThanhTramIn.jsx`, Phạm vi thêm 10.12)
  là nơi DUY NHẤT hỏi `GET /in/tom-tat` theo nhịp 10 s và gán vào nguồn chung; CẢ thanh lẫn nút Bán hàng đều vẽ từ nguồn đó (soát vòng 2: thanh không giữ
  bản riêng). Nút bấm xong đọc lại máy chủ một lần và gán vào nguồn chung → nút + dải đầu trang đổi cùng lúc. Gỡ Layout (đăng xuất) → xoá nguồn.
  Phương án B (nút đọc qua props / context từ Layout) bị loại: phải sửa Layout.jsx (ngoài Phạm vi) và đi xuyên BanHangMoi — nhiều dòng hơn.
- **Điện thoại** (bản mẫu sửa trước): chữ gọn "⏸ Tạm dừng" / nút xanh "In tiếp" mang chấm số (`bh-nut-bd-so bh-so-td`, chỉ hiện ở ≤ 768 px, 0 thì không chấm);
  máy tính đủ chữ, không chấm.
- Ca mới: A2b (một vòng), A2d (hiện ngay khi thanh đã có tóm tắt), A4d/A4e/A4g (chấm 5 / không chấm 0 / chấm 1), A4f (dải đầu trang đổi cùng lúc),
  A6e/A6f (POST được, đọc lại hỏng), A8c (khoá nút Tạm dừng), A9 (thôi nghe), A10 (gỡ Layout xoá nguồn), [C] C5 (chấm trong màn, trong hàng 46 px), C4 (chấm ẩn
  ở máy tính); bản mẫu T4c, T11–T11d.
- Đường song song (K4): `inTramApi.tomTat` còn ở `Orders.jsx:105–107` (vòng 60 s, ngoài Phạm vi — Phát hiện) và `InvoicePrint.jsx:205` (một lần khi mở hộp in).
