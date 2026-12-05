# Tự thử POS như người (TU-THU-1)

Máy mở **trình duyệt thật**, đăng nhập như nhân viên / chủ quán, bấm các màn chính của POS trên **kho tạm**, chụp ảnh từng bước,
đối chiếu số trên màn với máy chủ, rồi báo bước nào hỏng.

## Chạy — một lệnh, ở gốc kho

```bash
node cong_cu/tu_thu/chay.js
```

- In mỗi kịch bản một dòng `✓ / ✗ <kịch bản> [khung] đạt/tổng`, rồi từng bước hỏng kèm lý do, cuối cùng dòng
  `Tự thử: ĐẠT x / y bước · s · ĐẠT | KHÔNG ĐẠT`.
- Báo cáo HTML: `<thư mục tạm>/tu_thu_bao_cao/index.html` (đường dẫn in ở dòng `Báo cáo:`) — mỗi bước một ảnh, bước hỏng viền đỏ + lý do.
- Mã thoát: `0` đạt hết · `1` có bước hỏng · `2` bộ sập · `3` từ chối chạy (thấy biến môi trường máy thật — phép A1 của `gia_lap`).
- Tuỳ chọn: `--chi <chuỗi>` chỉ chạy kịch bản có chuỗi đó trong tên file (vd `--chi 04`) · `--ra <thư mục>` nơi ghi báo cáo — thư mục
  chưa có, rỗng, hoặc báo cáo tự thử cũ (có dấu `.tu_thu_bao_cao`); thư mục có file khác thì bộ TỪ CHỐI, không xoá gì (báo cáo do bản
  trước 04.12 tạo không có dấu → xoá tay một lần) · `--may-chu <thư mục server>` dựng máy chủ từ thư mục khác (tham số của `gia_lap`).
- Cần sẵn `client/dist` (đã nằm trong git; sửa `client/src` thì `cd client && npm run build` trước) và Playwright: `npm ci` cài THƯ VIỆN,
  KHÔNG tải trình duyệt — máy chưa có Chromium đúng bản thì `npx playwright install chromium` (máy Claude Code có sẵn; máy cát chat POS chưa kiểm).
- Cả bộ ~1 phút. **Không** nằm trong `npm test` / cổng PR (máy cổng không có trình duyệt); `npm test` chỉ chạy bài thử khung
  `thu_tu_thu.js` (không trình duyệt).

## An toàn — khoá, không lời dặn

- Nạp `cong_cu/gia_lap/chay.js` đầu tiên: phép A1 của nó từ chối chạy nếu thấy biến kết nối của máy thật. Máy chủ dựng bằng
  `main({ thuMuc })` của gia_lap — kho tạm, dữ liệu mẫu, khoá giả; xong thì xoá kho tạm.
- Tiến trình: `fetch` chỉ gọi được `127.0.0.1` / `localhost`; phân giải tên (`dns`, đường của `http` / `https` / `net`) chỉ cho `localhost`.
- Trình duyệt: mỗi trang `route()` chặn yêu cầu ra ngoài; thêm proxy CHẾT `127.0.0.1:9` (miễn 127.0.0.1 / localhost) cho mọi kết nối khác —
  preconnect phông chữ, service worker, proxy của máy. Kịch bản `00_chan_mang.js` kiểm điều này trước mọi kịch bản.
- Ahamove là máy giả cục bộ (`ahamove_gia.js` — trước đó xoá mọi biến `AHAMOVE_ / SEPAY_ / TINGEE_ / PAYOS_ / CONG_QR / GUI_MA_KHACH` và khoá
  App KH `KH_JWT_* / KH_HOST`).
- Chuyển khoản: cổng QR SePay với số tài khoản + khoá webhook GIẢ (`ngan_hang_gia.js`); "khách chuyển khoản" = tin báo tiền về có
  chữ ký gửi tới chính máy chủ tự thử.

## Các kịch bản hiện có

| File | Màn | Khung |
|---|---|---|
| `00_chan_mang.js` | an toàn: trang không `route()` không ra được ngoài, máy tự thử vẫn mở | máy tính |
| `01_dang_nhap.js` | sai mật khẩu, nhân viên, chủ quán, đăng xuất | máy tính + điện thoại |
| `02_ban_hang_tien_mat.js` | món + topping + ghi chú + mang về, tiền mặt trả lại, In hoá đơn, In lại (LẦN 2) | máy tính + điện thoại |
| `03_khach.js` | tạo khách, nạp gói, trừ tài khoản + đặt PIN, đổi quà → voucher, bán dùng voucher | máy tính |
| `04_ban_hang_ck_ma_hang.js` | mã khuyến mãi, chuyển khoản (ngân hàng giả), bán thẻ Vàng, đơn sau giảm hạng | máy tính + điện thoại |
| `05_don_hang.js` | tìm đơn, chi tiết, huỷ có lý do, sự cố + hoàn 1 ly | máy tính + điện thoại |
| `06_kho.js` | nhận hàng, pha chế, kiểm kê tối, sửa hàng loạt nguyên liệu | máy tính |
| `07_giao_hang.js` | điểm lấy hàng, giao Ahamove giả (gợi ý địa chỉ, phí giao), màn Giao hàng | máy tính |
| `08_cai_dat.js` | Giờ hoạt động (ô sai → đỏ, không ghi; đúng → lưu), tắt / bật tích điểm | máy tính |
| `09_man_khach.js` | ghép màn khách bằng mã, màn khách lúc thu, Cảm ơn, thu hồi | máy tính |

Các kịch bản chạy **theo thứ tự số trên CÙNG một kho tạm** (kịch bản sau thấy dữ liệu kịch bản trước để lại — vd 04 đặt giá thẻ Vàng).

## Thêm kịch bản cho việc mới

1. Tạo `kich_ban/<số>_<tên_không_dấu>.js` (số lớn hơn số cuối; tên chữ thường, số, `_`):

   ```js
   /** <Màn>: <làm gì, kiểm gì>. */
   module.exports = {
     khung: ['may_tinh', 'dien_thoai'],   // bỏ dòng này = chỉ máy tính 1280 px; điện thoại là 390 px
     async chay(t) {
       const { trang } = t;   // trang Playwright
       await t.buoc('nhân viên → Bán hàng → <thao tác> → <kết quả thấy được>', async () => {
         await t.dangNhap('staff');
         await t.themMon('Lục Tân Khí');
         await t.moGio();
         await t.choSo(t.dongTien('Phải trả'), 20000, 'phải trả trên màn');   // neo đúng dòng, so cả số
         const truoc = await t.so('SELECT COALESCE(MAX(id), 0) FROM pos_orders');
         await t.thuTienMat('Đúng tiền');
         await t.thay(/Đã thanh toán · đơn #/);
         const d = await t.db.queryOne('SELECT * FROM pos_orders WHERE id > ? ORDER BY id DESC LIMIT 1', [truoc]);   // đúng đơn VỪA tạo
         t.dung(d, 'máy chủ không có đơn mới');
         t.bang(20000, Number(d.total), 'tổng đơn máy chủ');
       });
     },
   };
   ```

2. Mỗi `t.buoc(tên, fn)` là một bước: chạy, chụp ảnh, ghi đạt / hỏng. Bước ném lỗi (hoặc trang có lỗi JS) → hỏng, các bước sau
   của kịch bản đó **dừng** (chúng dựa vào bước trước). Tên bước viết như người làm: "ai → bấm gì → thấy gì".
   Cuối MỖI bước bộ tự gọi `t.khongDo()` (không còn chữ lỗi đỏ thuộc các lớp `LOP_LOI` trong `chay.js` đang hiện — lỗi tô đỏ bằng style
   không có lớp riêng thì phép này KHÔNG thấy, kiểm bằng chữ + số máy chủ); bước CỐ Ý ra lỗi đỏ khai `t.buoc(ten, fn, { choDo: true })`.
3. Mỗi bước nên kiểm **cả hai**: chữ trên màn (`t.thay`, `t.baoXanh`, `t.baoDo`) và dữ liệu máy chủ (`t.db`, `t.so`, `t.bang`).
   Số / chữ phải **neo vào vùng của màn đang thử** (dòng tiền, hộp chi tiết) — tìm khắp trang dễ khớp nhầm danh sách phía sau; số tiền so
   CẢ số bằng `t.choSo`, không so chuỗi con ("127.000đ" chứa "27.000đ"). Lấy đơn vừa tạo bằng `id > <MAX(id) trước khi bấm>`.
4. Bấm theo chữ người thấy (`getByRole('button', { name: 'Lưu' })`, `getByPlaceholder`, `getByLabel`) — không theo vị trí.
5. Chạy riêng: `node cong_cu/tu_thu/chay.js --chi <số>`; rồi chạy cả bộ (kịch bản sau có thể phụ thuộc dữ liệu).
6. Chạy `node cong_cu/tu_thu/thu_tu_thu.js` (ca K1 kiểm tên file + `chay` + khung).

### Bộ công cụ `t`

| Gọi | Làm gì |
|---|---|
| `t.buoc(ten, fn, { choDo })` | một bước có ảnh + đạt / hỏng; cuối bước tự kiểm không đỏ (trừ `choDo: true`) |
| `t.dangNhap('staff' \| 'owner')`, `t.dangXuat()` | đăng nhập bằng màn Đăng nhập (mật khẩu kho tạm), đăng xuất (điện thoại mở "Thêm") |
| `t.thay(chu)` | chờ chữ (chuỗi / RegExp) hiện trên màn |
| `t.baoXanh(chu)`, `t.baoDo(chu)`, `t.khongDo()` | thông báo xanh có chữ (và không có đỏ) / thông báo đỏ có chữ / không lỗi đỏ đang hiện (các lớp `LOP_LOI`; nhìn đúng lúc gọi, không chờ) |
| `t.choSo(o, mong, nhan)`, `t.dongTien(nhan)` | chờ ô tiền hiện ĐÚNG số (cả số) / ô số của dòng tiền Bán hàng có nhãn |
| `t.chamMon`, `t.themMon`, `t.moGio`, `t.chonKhach(sdt)`, `t.thuTienMat('Đúng tiền' \| '100.000đ')` | thao tác màn Bán hàng |
| `t.bamPin(pin, nut)`, `t.tienVe()` | bàn phím PIN; ngân hàng giả báo tiền về cho phiên QR mới nhất |
| `t.vi(sdt)`, `t.choIn(id, n)`, `t.chuanBiTopping()` | số dư ví; chờ máy chủ ghi n lần in; món có topping + ghi chú nhanh |
| `t.db`, `t.q(sql)`, `t.so(sql)` | đọc kho tạm (dòng / danh sách / một số) |
| `t.api(ai, method, url, body)` | gọi API thật của máy chủ để CHUẨN BỊ dữ liệu (ai: `'chu'` / `'nv'`) |
| `t.bang(mong, that, nhan)`, `t.dung(dk, nhan)` | so bằng / điều kiện — sai thì bước hỏng với lý do |
| `t.aha`, `t.ctx`, `t.khung`, `t.PIN_CHU`, `t.chup` | Ahamove giả · ngữ cảnh gia_lap · khung đang chạy · PIN chủ quán kho tạm · trang chụp ảnh khác (vd màn khách) |

## Bài thử của chính công cụ

- `node cong_cu/tu_thu/thu_tu_thu.js` — khung (không trình duyệt): gia_lap trao máy, khoá mạng, Ahamove / ngân hàng giả, báo cáo,
  danh sách kịch bản. Chạy trong `npm test`.
- `python3 viec/TU-THU-1/dot_bien.py` — làm hỏng từng chỗ trên BẢN SAO (vd nút "Đã nhận tiền" không gọi máy chủ, máy chủ bỏ qua tiền
  về) → bộ tự thử phải ĐỎ đúng bước; bản sao không hỏng (đối chứng) phải xanh.
