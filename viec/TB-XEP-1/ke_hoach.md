# TB-XEP-1 — kế hoạch (bước 3)

Trạng thái: **chờ chủ quán trả lời Q1** (xem `trang_thai.md` → `## Câu hỏi`). Phần dưới viết theo cách 1 của Q1 (chuông nổi góc phải trên); đổi cách thì chỉ đổi mục C và D5.

## Code đã đọc lượt này (file:dòng)
- `thongBaoKho.js:5-66` — kho thuần JS: `TG_TU_AN` 4 s, `TOI_DA` 3, `them()` gộp cùng câu, `baoXong/baoLoi/baoLoiTu`, `laySnapshot/dangKy/bo`.
- `ThongBao.jsx:8-27` — vẽ `ds` ở `.thong-bao-khung` (góc trên phải, `index.css:897`).
- `Layout.jsx:167` `<ThongBao />`; `:199-201` `<DaiDonApp>` + `<ThanhTramIn />` + `{coThanhAha && <ThanhLoiAhamove …/>}`; `:129-139` Layout hỏi `giaoHangApi.canhBao()` mỗi 30 s.
- `DonAppNoi.jsx:99-123` `useDonApp` hỏi `/kh/don-app` mỗi 15 s, tập "đã thấy" `don_app_da_thay` (localStorage), `:125-151` `DaiDonApp`; `utils/donAppDai.js` `tomDonApp/hienDai/chuDai`.
- `ThanhTramIn.jsx:14-48` (hỏi 10 s, có chuông `in_loi`), `ThanhLoiAhamove.jsx:10-26` (nhận prop `canhBao`, tự mở/đóng danh sách).
- `server/routes/giao-hang.js:31` `GET /` trả `chuyen` (danh sách chuyến) — đã có chỗ đọc chuyến, KHÔNG cần route mới.
- `utils/api.js:80-110` `loiMatKetNoi` (code `MAT_KET_NOI`, `status 0`) — nguồn cho dải "mất mạng / máy chủ không trả lời".
- `utils/ngayVN.js` `ngayVN()` — "hôm nay" của 🔔 theo giờ VN (GIO-VN-1), không dùng `Date` trần.

## Phần 1 — Kho + thành phần (A1, A4, A5)
- **A (chọn):** mở rộng `thongBaoKho.js` (+~85 dòng) và `ThongBao.jsx` (+~70 dòng). Thêm: (a) hộp giữa dưới `TOI_DA = 1` (cái mới thay cái cũ; xanh vẫn 4 s, đỏ tới khi ×; `baoXong/baoLoi/baoLoiTu` giữ nguyên chữ ký + chữ); (b) `baoGoc({loai,tieuDe,toi,giu})` + `layThe()`/`boThe()`: tối đa 3 thẻ hiện, mới nhất trên, dư → `+n`, tự ẩn `TG_THE_AN = 8000`, `app`/`duyet` mặc định `giu` (không hẹn giờ); (c) sổ 🔔: `layLichSu()`, số chưa xem, `danhDauDaXem()`, lưu localStorage bọc try/catch, khoá theo `ngayVN()`, tối đa 50 dòng/ngày; (d) sổ dải trên: `datDai(id, nang)`, `goDai(id)`, hàm thuần `chonDai(dai, moHet, id)` → `{hien, them}`.
- **B:** tách file mới `thongBaoGoc.js`. Hơn A +1 file; không chọn vì file hiện 66 dòng, thêm ~85 vẫn dưới 500, và một chỗ gọi (`thongBaoKho.js`) dễ nhớ hơn cho `VIEC-DUYET-1`.
- Rủi ro: mọi màn đang gọi `baoXong/baoLoi` — chữ ký không đổi nên không sửa từng màn (A5); nhưng `TOI_DA 3 → 1` làm đỏ cũ bị xanh mới đè → đó là hành vi chủ quán đã duyệt; lỗi cũ vẫn xem lại được ở 🔔 (Q2).

## Phần 2 — Dải trên cùng (A1.1)
- **A (chọn):** MỘT bọc `DaiTren({id, nang, children})` trong `ThongBao.jsx`; `ThanhTramIn` và `ThanhLoiAhamove` bọc phần vẽ cũ của mình trong đó (nội dung + nút GIỮ NGUYÊN), tự báo "nặng" lên sổ (`datDai`). Bọc chỉ cho con nặng nhất hiện; dưới nó là dòng "(+n lỗi khác)" bấm → `moHet` hiện cả. Thêm dải "mất mạng": hàm `matMang` đọc `navigator.onLine` + sự kiện online/offline + lỗi `MAT_KET_NOI` của lần hỏi trạm in (10 s) → nặng nhất (4); đỏ trạm in / khoá sai Ahamove = 3; vàng = 2. ~+60 dòng.
- **B:** mỗi thanh đẩy một "mô tả" (chữ + nút) vào kho, một chỗ vẽ chung. Đồng bộ hơn nhưng phải viết lại 2 thanh + danh sách lỗi Ahamove → vượt "GIỮ NGUYÊN nội dung + nút" và vỡ bài `thu_GIAOMATAI1` W8 (vẽ thật `ThanhLoiAhamove`). Bỏ.
- Rủi ro: W8 vẽ `ThanhLoiAhamove` bằng `renderToStaticMarkup` không có kho → bọc phải mặc định HIỆN khi chưa đăng ký (ca K5).

## Phần 3 — Thẻ góc phải: đơn App (A2) + ship (A3)
- **Đơn App:** `useDonApp` (DonAppNoi.jsx) — đơn MỚI (cùng luật "mới": id chưa có trong `don_app_da_thay`, đã trả) → `baoGoc({loai:'app', tieuDe:'Đơn App mới HDxxxx · n món', toi:'/don-app'})`; `DaiDonApp` hết là dải: Layout bỏ `<DaiDonApp>` (số đỏ ở menu `soDo` + chuông + "Máy ở quán" giữ nguyên). Hàm thuần dựng tiêu đề đặt ở `utils/donAppDai.js` (+~15 dòng); `chuDai/hienDai` giữ (còn dùng cho tiêu đề / bài thử A9-A10 cũ). Lần đầu máy chưa có tập → chỉ ghi, không báo dồn (đúng như chuông). Mã đơn + số món: chỉ ghi nếu `/kh/don-app` đã trả hai trường đó — **cần đọc server lượt làm thật**; thiếu thì hiện "n đơn App mới" (nói rõ ở CHƯA KIỂM).
- **Ship:** Layout đã hỏi `giaoHangApi.canhBao()`; thêm hỏi `GET /giao-hang` (đã có, `giao-hang.js:31`) theo nhịp 30 s CHỈ khi có chuyến đang chạy — hàm thuần `suKienShip(truoc, nay)` (+~25 dòng ở `utils/`) so trạng thái từng chuyến với "đã báo" lưu localStorage (như `don_app_da_thay`): đổi sang có tài xế / xong / huỷ / giao lỗi → đúng 1 thẻ 🛵; tải lại không báo lại; lần đầu máy chưa có tập → chỉ ghi. Tên trạng thái chuyến lấy từ `server/giao-hang/` lượt làm thật (chưa đọc — K1).
- Không thêm route (`server/routes/giao-hang.js` trong Phạm vi nhưng không cần sửa).

## Phần 4 — 🔔 + CSS (A1.2, A1.3, A1.4)
- Chuông nổi (cách 1): component `ChuongThongBao` trong `ThongBao.jsx` (+~40 dòng) gắn cùng `<ThongBao />`; danh sách hôm nay, bấm dòng → `navigate(toi)`. CSS `index.css` (+~35 dòng): thẻ rộng ≤ 300 px (`min(300px, calc(100vw - 24px))`), giữa dưới `bottom: calc(var(--chua-duoi) + env(safe-area-inset-bottom) + 8px)` trên điện thoại, `bottom: 16px` ở máy tính; chừa biến `--cao-thanh-hoan-tac` cho thanh Hoàn tác dựng sau. Đo màn thật bằng Playwright ở 3 cỡ (1280×800, 768×1024, 390×844): không đè giỏ hàng + nút In của Bán hàng.

## Danh sách ca thử ↔ Nghiệm thu (`cong_cu/thu_TBXEP1.js`)
| Nghiệm thu | Ca |
|---|---|
| A1.2 thẻ | tối đa 3 (**ca thẻ MỚI đẩy thẻ cũ nhất ra**, K3 bổ sung 11.11); "+n"; mới nhất trên; thẻ thường ẩn ở 7 999 ms KHÔNG / 8 000 ms CÓ (ca ngay trước / ngay sau); `app`/`duyet` KHÔNG ẩn sau 8 s (cả sau 60 s); `giu:true` giữ loại khác; bấm = bỏ + trả `toi`; × = ẩn |
| A1.3 giữa dưới | chỉ 1; cái mới thay cái cũ (đỏ bị xanh đè, xanh bị đỏ đè); xanh tự ẩn 4 s; đỏ đứng tới ×; cùng câu không chất thêm |
| A1.1 dải trên | tối đa 1 hiện; nặng nhất thắng; hoà → vào trước; "(+n)" đúng số; `moHet` hiện cả; rỗng → không hiện; chưa đăng ký (SSR) → mặc định hiện (K5) |
| A1.4 🔔 | đếm chưa xem; danh sách có cả thẻ đã tự ẩn + lỗi đỏ bị thay; mở = đã xem; sang ngày VN khác thì sổ về 0 (ngay trước / sau 00:00 VN, K3 bổ sung: UTC khác ngày VN); localStorage lỗi / thiếu không ném |
| A2 | tiêu đề thẻ "Đơn App mới HDxxxx · n món"; đơn đã thấy không báo lại; lần đầu máy chưa có tập không báo; Layout không còn `<DaiDonApp>`; chuông / `mayOQuan` / số đỏ menu còn nguyên (grep) |
| A3 | `suKienShip`: đổi trạng thái → đúng 1 thẻ; không đổi → 0; tải lại (tập đã báo) → 0; chuyến mới tinh đã ở trạng thái xong → 0 (không báo dồn); các loại: nhận · xong · huỷ · lỗi |
| A4 | `baoGoc` có đủ 4 loại; loại lạ → bỏ qua không ném; chữ ký `{loai,tieuDe,toi,giu}` |
| A5 | `baoXong/baoLoi/baoLoiTu` chữ ký + chữ y như cũ; `thu_BAO1a` C1–C5, B1–B8, D chạy lại xanh |
| A6 đột biến | `dot_bien.py`: **VS-** ẩn cả thẻ app sau 8 s · bỏ giới hạn 3 · đếm 🔔 theo UTC thay vì ngày VN · giữa dưới trở lại 3; **BV-** gỡ `datDai` khỏi ThanhTramIn · gỡ `baoGoc` khỏi `useDonApp` · gỡ nhớ "đã báo" của ship |

## Bài cũ phải sửa theo hành vi đã duyệt (luật §6.8 — bài SỬA thường, có `SỐ CA`)
- `thu_BAO1a.js` A1 A2 A6 A9 A11 A12 A13 (số "tối đa 3" → 1), B5 (CSS "góc trên phải" → thẻ góc), B8.
- `thu_GIAODIEN1.js` A13 (`<DaiDonApp` đầu `<main>` → không còn dải; thẻ), A16 (dải có nút "Xem" → thẻ bấm mở `/don-app`).
- `thu_GIAODIEN4b.js` E1d2 (còn khớp `.thong-bao-khung` `top` + `env(safe-area-inset-top)` — giữ khung thẻ).
- Phải chạy bản GỐC từng bài trên code MỚI trước khi kết luận (§6.9) — khi làm thật.

## Đường song song / luồng hợp lệ (K4, K5)
- Mọi nơi gọi `baoXong/baoLoi/baoLoiTu` (grep `\bbao(Xong|Loi|LoiTu)\(` — hàng trăm chỗ) phải chạy y cũ → bài D2 của BAO1a canh.
- Mọi nơi có `<ThanhTramIn`/`<ThanhLoiAhamove`/`<DaiDonApp` (Layout là chỗ duy nhất) + `thu_P17` C4, `thu_GIAOMATAI1` W8/W9/W9c (neo nguyên chuỗi Layout: giữ `{coThanhAha && <ThanhLoiAhamove canhBao={canhBaoAha} />}`).
- Luồng hợp lệ KHÔNG được chặn: lỗi in đỏ + Ahamove khoá sai cùng lúc (nặng nhất thắng, bấm "(+n)" thấy cả hai); thu tiền xong xanh KHÔNG bị lỗi đỏ cũ đè mất mà không còn xem lại (đỏ cũ vào 🔔); đơn App gom nhiều đơn mới cùng lượt (nhiều thẻ, không nuốt); chuông kêu đơn App giữ nguyên.

## Ngân sách
~250 dòng code (kho 85 + ThongBao 110 + donAppDai 15 + ship 25 + Layout/DonAppNoi/Thanh* 30) vượt nhẹ vì thêm chuông + dải mất mạng; thử ~200 + sửa bài cũ ~40. Nếu vượt quá 300 dòng code thì ghi `## Phát hiện` vượt ngân sách, không cắt ca.
