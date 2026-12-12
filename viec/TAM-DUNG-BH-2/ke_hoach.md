# TAM-DUNG-BH-2 — kế hoạch (viết 12.12.2026, việc THƯỜNG — không chờ duyệt)

## Hiện tại (đọc lượt này)
- `client/src/pages/BanHang/NutTamDungApp.jsx`: hai nhánh — đang in: `<button className="bh-nut-td">⏸ Tạm dừng…</button>`; đang tạm dừng: dải `bh-tam-dung` + nút xanh "In tiếp" + chấm số.
- `client/src/pages/BanHang/banHang.css:31–44`: luật `.bh-nut-td`, `.bh-tam-dung`, `@media (max-width:1024px)` ẩn chữ `bh-an-dt`, chấm số chỉ hiện ở dạng gọn.
- Bản mẫu `ban_mau_pos/ban_mau_pos.html` (~221–225 kiểu, ~525–545 hàm `nutTD`, `donApp`), bài `ban_mau_pos/thu/thu_td.js`; bài mã thật `cong_cu/thu_TAMDUNGBH1.js`.
- Chỗ khác nhắc "In tiếp": `grep "In tiếp"` trong `client/src` → chỉ `pages/TramIn/index.jsx:121` (nút của Trạm in — phiếu dặn KHÔNG đổi) ; bản mẫu: câu hỏi `CAU_TD`, thông báo đơn App lúc tạm dừng (dòng ~545), nhật ký `'In tiếp đơn App'` (lịch sử đơn, giữ).

## Phương án
- **A (chọn)**: MỘT `<button>` hai dòng (`<b>` + `<small>`), lớp `bh-td-dung` cho nền vàng, chấm số `bh-nut-bd-so bh-so-td` ở góc (khuôn chấm nút Màn khách) chỉ khi tạm dừng và > 0, `title` + `aria-label` một câu. Bỏ hẳn `bh-tam-dung`, `bh-an-dt` của nút này, `@media 1024`. ~ −25 / +25 dòng JSX + CSS. Rủi ro: hàng trên hẹp ở 360 px → đo bằng Chromium thật (phần [C] của bài).
- B: giữ hai phần tử (nút + dải) nhưng đổi chữ — không đạt "MỘT nút duy nhất" của phiếu → bỏ.

## Ca thử ↔ mục Nghiệm thu
| Nghiệm thu | Bài / ca |
|---|---|
| một nút, "Đang in" / "bấm để tạm dừng" | thu_TAMDUNGBH1 A2, C1b · bản mẫu T1 |
| "Đang tạm dừng" / "bấm để in", nền vàng, chấm số khi > 0 | A4c, A4d, A4e, A4g, C5, C7 · T4, T4d, T5b, T4c |
| chữ giống nhau mọi cỡ màn | C1b, C4, C6b · T11b, T11c |
| title + aria-label đủ câu | A2a, A4h, A4i · T1d, T4e, T5e |
| bấm khi đang in vẫn hỏi một câu (đổi chữ "bấm lại nút này"); bấm khi đang tạm dừng in tiếp ngay | A3, A3b, A5, B6 · T2b, T6b |
| mọi câu còn nói "bấm In tiếp" | B6 (nguồn thật) · T5d, T12 (bản mẫu) |
| hàng trên không tràn / không xuống dòng, cao 46 px (K5: luồng hợp lệ — có/không viên thông báo, 360/390 px, tablet có menu) | C1, C2, C3, C6 (hàng trên do bài này canh; `thu_HIENTHI1.js` chỉ đo thanh dưới / giỏ — vẫn chạy xanh, soát vòng 1 R3) |
| bản mẫu ≥ 266 phép | `bash ban_mau_pos/chay_thu.sh` |
Luồng hợp lệ KHÔNG được chặn (K5): lỗi mạng lúc bấm (A6*), đọc lại hỏng (A6e), đồng bộ Trạm in (A7), khoá khi đang gửi (A8), trạm chưa bật không vẽ (A1).
Đường song song (K4): Trạm in `TramIn/index.jsx` (không đổi — đã grep); thông báo đơn App lúc tạm dừng chỉ có ở bản mẫu; `DAC_TA.md` ngoài Phạm vi → ghi Phát hiện.

## Lượt 2 (phiếu mở rộng 12.12 19:56 — Trạm in + DAC_TA.md)
- Phương án A (chọn): tách `pages/TramIn/NutTamDungTram.jsx` (~25 dòng, một nút hai dòng + dòng "n đơn App chờ in"), `index.jsx` chỉ gọi nó — bài thử bundle được thành phần thật, đúng khuôn Bán hàng (`NutTamDungApp.jsx`). Phương án B: sửa thẳng JSX trong `index.jsx` (ít file hơn nhưng bài thử phải bundle cả trang Trạm in với mọi phụ thuộc) — bỏ.
- Ca thử mới (`thu_TAMDUNGBH1.js` phần [D]): D0 có tệp · D1/D1b đang in: hai dòng chữ + title/aria · D2/D2b bấm lúc đang in: báo xong đúng chữ, KHÔNG hỏi (K5: Trạm in vốn không hỏi), gọi `tamDungApp(true)` · D3/D3b/D3c/D3d đang tạm dừng: hai dòng chữ, title/aria, dòng "n đơn App chờ in" nằm ngoài nút, 0 đơn vẫn hiện như cũ · D4 bấm lúc tạm dừng: in tiếp ngay, `tamDungApp(false)` · D5/D5b khoá khi đang gửi / không khoá lúc rảnh · D6 nền vàng khác nền in · D7 bốn chữ khớp ở cả hai tệp (Bán hàng + Trạm in) · D8/D8b/D8c `index.jsx` gắn đúng, không còn nút cũ, cùng cửa api. Lỗi mạng đi qua `lam` của `index.jsx` (không đổi, không ca riêng).
- Đường song song (K4): `grep "In tiếp|Tạm dừng in đơn App"` trong `client/src` sau sửa → không còn nút cũ ở Trạm in; DAC_TA.md mục TAM-DUNG-BH-1 viết lại (chỉ mục đó).
