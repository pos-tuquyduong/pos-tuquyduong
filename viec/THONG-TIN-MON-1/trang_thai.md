# THONG-TIN-MON-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/THONG-TIN-MON-1 · cây sạch
- HEAD af91d90 · FETCH_HEAD af91d90 (bằng nhau — không kéo)
- git log --oneline -3:
  - af91d90 PHIEU: THONG-TIN-MON-1 — khoi Thong tin cho khach trong trang mon Kho + gioi thieu dai + YouTube (hop dong v42)
  - 4304155 Merge pull request #179 from pos-tuquyduong/viec/LAM-MOI-1
  - bad7c81 LAM-MOI-1: chat ban 48 — HEAD DA KIEM b3582709

## Ghi chú môi trường
- Kho mở ở dạng NÔNG (shallow): 3 bài đọc lịch sử git (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2) đỏ vì thiếu commit cũ → `git fetch -q --unshallow
  origin viec/THONG-TIN-MON-1` (chỉ tải lịch sử, không đổi file) → xanh. Không liên quan code của việc.

## Chỗ vá → đột biến (viec/THONG-TIN-MON-1/dot_bien.py — 45 BẮT / 45; vòng sửa 1 thêm BV-HREF · BV-ONXONG-KHOI · BV-ONXONG-TRUONG)
| Chỗ vá | Đột biến |
|---|---|
| server/nang_cap/073_gioi_thieu_youtube.js | BV-073-YOUTUBE · VS-073-BO-THEMCOT |
| server/utils/thongTinMon.js — kiểm link | BV-YOUTUBE · VS-YT-HTTP · VS-YT-DAU-TEN-MIEN · VS-YT-DUOI-TEN-MIEN · BV-YT-USERINFO · BV-YT-CONG · BV-YT-KHOANG-TRANG · BV-YT-GACH-NGUOC · VS-YT-KHONG-CAT · BV-HREF |
| server/utils/thongTinMon.js — độ dài / xuống dòng | VS-DEM-NGUONG · VS-DEM-LENGTH · VS-TRAN-2001 · VS-TRAN-YT-301 · BV-CRLF · VS-CRLF-CHI-RN |
| server/utils/thongTinMon.js — docThongTin / COT_THONG_TIN | BV-DOC · BV-COT-THONG-TIN |
| server/routes/products.js — GET /:id/thong-tin | BV-GET-DOC · VS-GET-CAN-QUYEN · BV-GET-DANG-NHAP |
| server/routes/kh/index.js — monKhach | BV-MENU · VS-MENU-BO-KHOA-NULL |
| HOP_DONG_API_KH.md | BV-HD-MAY-DOC · BV-HD-PHIEN-BAN |
| client/src/components/ThongTinMon.jsx | VS-FORM-THU-TU · BV-FORM-GIOI-THIEU · VS-FORM-MOT-DONG · VS-FORM-GUI-THIEU · BV-FORM-KHOA-QUA · VS-CHIXEM-NUT · BV-CHIXEM-O · BV-ONXONG-TRUONG |
| client/src/utils/thongTinMon.js | VS-GIOI-HAN-GIAO-DIEN |
| client/src/pages/Kho/ThongTinKhach.jsx | BV-KHOI-MON-MOI · VS-KHOI-MO-SAN · BV-KHOI-QUYEN · BV-ONXONG-KHOI · VS-KHOI-FORM-RONG |
| client/src/pages/Kho/SanPham.jsx | BV-SANPHAM-KHOI |
| client/src/utils/api.js | BV-API-DOC |
| client/src/pages/CaiDat/NhomGiaBan.jsx | BV-NHOMGIA-FORM · BV-NHOMGIA-CHI-DUONG |

## Kiểm (bước 6)
- `npm test`: PASS 190 · FAIL 0 · CẢNH BÁO 1 (cảnh báo cũ `packages.js:196` GET có lệnh ghi — không thuộc việc này) — trước khi thêm bài mới vào bộ kiểm.
- `(cd client && npm run build)` rồi `npm test -- --day-du`: PASS 195 · FAIL 0 · CẢNH BÁO 1; "dist đã commit KHỚP với src hiện tại" ✓.
- Ngân sách: code ≈ 130 dòng (máy chủ ~35, giao diện ~95) / ~180; thử ≈ 300 dòng (bài mới 290 + sửa bài cũ ~20) / ~250 — vượt nhẹ phần thử vì khoá
  12 dạng link sai + 6 dạng link đúng.

## Soát lần 1 (/ra-soat — agent độc lập, HEAD cc39c63c) — chép nguyên
```
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
  1. server/utils/thongTinMon.js:16-21 + :47-48 (máy chủ lưu `chu` thô, không lưu `u.href`) — HOP_DONG_API_KH.md "Ghi chú v42" và
     TRA_LOI_APPKH.md §2 đều hứa "`youtube` luôn là link `https://`, tên máy ĐÚNG BẰNG …". Code KHÔNG giữ lời hứa này.
     Mình chạy thử `chuanThongTin` và thấy:
       · `https:youtube.com/watch?v=a` → ĐƯỢC LƯU (thiếu "//")
       · `https:///www.youtube.com/watch?v=a` → ĐƯỢC LƯU
       · `HTTPS://WWW.YOUTUBE.COM/watch?v=a` → lưu nguyên chữ hoa
       · `https://youtu.be/a"><svg/onload=alert(1)>` → lưu nguyên dấu `"` `<` `>`
     Lý do: WHATWG `new URL` tự sửa giùm các dạng này, rồi kết quả kiểm lại được áp lên chuỗi thô. App đọc chuỗi theo lời hợp đồng
     (so `https://`, so tên máy chữ thường, nhét vào thuộc tính) thì đọc sai, hoặc dính chèn mã nếu App không tự thoát ký tự.
     Người ghi được chỉ là người có quyền sua_mon_gia nên rủi ro thấp — nhưng câu trong hợp đồng là SAI.
     Sửa gọn: lưu `u.href` thay chuỗi thô, hoặc thêm điều kiện `/^https:\/\//` (phân biệt hoa thường). Danh sách LINK_SAI
     (cong_cu/thu_THONGTINMON1.js:53-56) thiếu đúng các ca này nên bài vẫn xanh. — Khuôn K1 (tài liệu hứa sai code) + K3 (bộ ca link sai
     không phủ "https: không //", chữ hoa, ký tự `"<>`).
  2. client/src/pages/Kho/ThongTinKhach.jsx:32 `onXong={(tt) => setMon({ ...mon, ...tt })}` và client/src/components/ThongTinMon.jsx:94
     (danh sách trường gửi qua onXong, có thêm gioi_thieu, youtube) — KHÔNG có ca thử nào. `grep onXong` trong thu_THONGTINMON1 / thu_NHUCAU1 /
     thu_KHSP1 → 0 chỗ; ca D4 thay FormThongTinMon bằng bản giả nên không bao giờ gọi onXong. Hai dòng này giữ khối đồng bộ sau khi lưu:
     khi đóng khối, form bị gỡ, mở lại thì form dựng từ `mon`. Đột biến kiểu `onXong={() => {}}`, hoặc bỏ gioi_thieu/youtube khỏi
     onXong, sẽ SỐNG. Hậu quả: lưu link → đóng → mở lại → form hiện link CŨ → sửa mô tả rồi Lưu → link cũ GHI ĐÈ link vừa lưu
     (mất dữ liệu, không có báo lỗi). Code hiện tại ĐÚNG; chỉ thiếu khoá. — Khuôn K3 (nhánh vẽ/đồng bộ không có đột biến) + K4 (danh sách
     trắng trường ở onXong là chỗ song song của docThongTin).
  3. (nhẹ — chú thích / nhãn cũ, K1 TU-CHAY-6 + K4):
     · server/routes/kh/index.js:64 — chú thích ngay trên dòng vá vẫn ghi "thông tin ngắn nhập ở màn Sản phẩm POS", trong khi dòng
       65-66 nay có cả giới thiệu dài và chỗ nhập là Kho › Món & công thức.
     · server/utils/thongTinMon.js:2 — đầu file vẫn ghi "thông tin NGẮN của món".
     · cong_cu/thu_NHUCAU1.js:640 — tên ca "A3g form Nhập (Kho › Giá bán)", nhưng form không còn ở Giá bán.
NGHI NGỜ:
  - Quầy tải thêm chữ không dùng: server/routes/products.js:70 (`...docThongTin(p)` trong layMenuQuay) nay đưa cả gioi_thieu (tới 2000 ký tự)
    + youtube vào GET /api/pos/products. Màn Bán hàng tự làm mới mỗi 60 s (client/src/utils/lamMoiKhiQuayLai.js:6 CHU_KY_LAM_MOI_MS = 60000).
    Ca C4 (thu_THONGTINMON1.js:270-272) còn KHOÁ hành vi này như chủ ý. Gọn hơn: bỏ hai trường này ở xuLyMenu (quầy); monKhach
    (/api/kh/menu) vẫn có. Chưa đo dung lượng thật.
  - Tên `gioi_thieu` trong /api/kh đã có nghĩa khác: HOP_DONG_API_KH.md:39 và :150 — `khach.gioi_thieu` là đối tượng mời bạn (GIOI-THIEU-1),
    nguồn voucher `gioi_thieu`. Nay `data[].gioi_thieu` ở /menu lại là chữ giới thiệu món. Phiếu A2 đặt tên này nên máy không sai, nhưng
    lệch LUAT §1.4 ("cùng tên" nghĩa một thứ) — chủ quán/chat nên biết.
  - Cửa đọc tìm món theo `id` (products.js:454-460), cửa ghi tìm theo (sx_product_type, sx_product_id) (products.js:254-283). Hai cách định danh
    cho cùng một món. Hàng có sx_product_type NULL (cột cho phép NULL — server/database.js:178) thì đọc được nhưng Lưu → 400 "Thiếu thông
    tin món". Mọi đường tạo món hiện đều gán khoá (database.js:1159, kho/mon.js:16 'pos'), nên chỉ đáng ngại nếu production còn hàng cũ
    như vậy — chưa kiểm được dữ liệu thật.
  - ke_hoach.md:77 hứa "ghi Phát hiện" (bảng tick nhu cầu ở Cài đặt › App khách hàng là đường ghi nhu_cau thứ hai), nhưng trang_thai.md
    chưa có mục Phát hiện.
  - server/routes/products.js đã 522 dòng (> ~500, LUAT §3) — cửa GET mới làm file dài thêm. Nhẹ, không chặn.
NGHIỆM THU:    5/7 mục có bằng chứng · mục thiếu: A5 (thiếu bằng chứng `node tu_chay/cong.js chay` ĐẠT — phiếu A5 đòi, LUAT §6.3 đòi ghi vào
               trang_thai.md, mà trang_thai.md chưa có dòng nào; /ra-soat là lượt này) · A7 chờ báo cáo (không tính thiếu)
  - A1 có: ca A1–A4 (thu_THONGTINMON1.js:155-181); đột biến BV-073-YOUTUBE, VS-073-BO-THEMCOT.
  - A2 có: ca B1–B10c (:183-245) — ngay trên/dưới 2000 và 300, chữ ngoài BMP, \r\n → \n, 6 link đúng, 13 link sai, 403/401, có quyền → 200;
    D7 so GIOI_HAN hai nguồn (:366-370).
  - A3 có: ca C1–C9 (:261-284); thu_HOPDONG_KH.js mình chạy: 178 đạt · 0 hỏng. Lý do giữ coThongTin: ke_hoach.md "coThongTin — KHÔNG đổi"
    + client/src/utils/thongTinMon.js:28.
  - A4 có: ca D1–D8 (:286-373), T7a–c (thu_KHOTOPPINGHIEN1.js:264-275). Vừa 390 px / máy tính bảng: CHƯA KIỂM bằng máy — để thử tay ở A7.
  - A5 một phần: bài ĐỎ trên gốc (mình chạy lại `dot_bien.py --cay-goc af91d908 --bai …` → 3 đạt · 62 hỏng); 42 đột biến có trong bảng (mình chạy
    thử 3 cái VS-YT-HTTP, BV-CRLF, VS-KHOI-FORM-RONG → BẮT 3/3, đối chứng XANH 75·0); `--day-du` mình chạy → PASS 195 · FAIL 0 · CẢNH BÁO 1,
    "dist đã commit KHỚP với src hiện tại" ✓; THIẾU cong.js chay.
  - A6 có: viec/THONG-TIN-MON-1/TRA_LOI_APPKH.md — nhưng §2 chép câu "luôn là link https://" sai (lỗi 1).
  - A7: chờ báo cáo.
CHƯA SOÁT ĐƯỢC:
  - `node tu_chay/cong.js chay` — chưa chạy.
  - Chỉ chạy 3/42 đột biến (máy báo 42 BẮT).
  - Giao diện thật trên điện thoại 390 px / máy tính bảng.
  - Dữ liệu production: có hàng pos_products nào mang sx_product_type NULL không.
  - App KH đọc trường youtube ra sao (có tự thoát ký tự không).
  Các bài mình chạy và kết quả: thu_THONGTINMON1 75/0 · thu_HOPDONG_KH 178/0 · thu_NHUCAU1 147/0 · thu_KHSP1 44/0.
  Mục 5 — đường tiền: không có. Không trường tiền nào bị đụng; PUT /thong-tin chỉ ghi các cột chữ (products.js:266-279).
  Mục 6 — P1 (dist): src và dist cùng commit db2d3ae2; `git diff db2d3ae2 HEAD -- client/` rỗng; chữ mới có trong bundle; --day-du xác nhận khớp.
BÀI HỌC:
  - KHOÁ: kiểm link bằng `new URL` thì bài thử phải có ca "dạng WHATWG tự sửa giùm" (https: thiếu //, ba gạch, chữ hoa, ký tự `"<>`),
    và máy chủ lưu `u.href` (đã chuẩn hoá) chứ không lưu chuỗi thô. Cùng khuôn với laLinkGoogle (utils/danhGia.js:25-32 — cũng kiểm `u`
    nhưng dùng chuỗi thô) → nên rà cả chỗ đó.
  - NGUYÊN TẮC (K3): khối giao diện cha giữ bản sao dữ liệu (state `mon`) và nhận lại qua callback (onXong) — phải có ca "lưu → đóng → mở lại
    → thấy giá trị MỚI" + đột biến bỏ callback / bỏ một trường khỏi callback. Bài thử thay con bằng bản giả (stub) thì callback không bao
    giờ chạy → xanh oan.
  - NGUYÊN TẮC (K1): câu hợp đồng kiểu "luôn là …" viết cho hệ khác đọc phải trỏ tới ĐÚNG ca thử khoá nó; không có ca thì đừng dùng chữ "luôn".
```

## Vòng sửa 1 (sau soát lần 1)
- Lưu link dạng chuẩn: `linkYoutube` (server/utils/thongTinMon.js) trả `u.href` thay vì chuỗi thô; `chuanThongTin` gán lại `chu` rồi mới đếm
  độ dài → đếm đúng chuỗi được lưu. Ca mới B5b (chữ hoa, thiếu `//`, ba gạch, ký tự `"<>` → `%22%3E%3C`). Đột biến BV-HREF.
- Ca khoá callback: D2e (`onXong` nhận `gioi_thieu`, `youtube` của máy chủ), D4f (lưu → đóng → mở lại khối thấy bản mới, không đọc lại máy chủ).
  Đột biến BV-ONXONG-KHOI, BV-ONXONG-TRUONG.
- Chú thích cũ: `server/routes/kh/index.js` (chỗ nhập thông tin món) và đầu `server/utils/thongTinMon.js` đã sửa.
- Neo đột biến: 4 đột biến (BV-YT-KHOANG-TRANG, BV-YT-GACH-NGUOC, BV-CRLF, VS-CRLF-CHI-RN) HỎNG "khớp 0 lần" sau khi đổi `return false`→`null`,
  `const chu`→`let chu` — sửa neo, chạy lại: 45 BẮT · 0 SỐNG · 0 HỎNG (đối chứng xanh 81 · 0).
- Hợp đồng v42 (Ghi chú v42) và `TRA_LOI_APPKH.md` §2: nói rõ POS lưu dạng `URL.href`, App vẫn thoát ký tự khi đưa vào HTML.
- Kiểm lại sau vòng sửa 1 (HEAD 767879ad): `npm test` qua hết; `npm test -- --day-du` PASS 195 · FAIL 0 · CẢNH BÁO 1 (cũ, packages.js:196), dist khớp src.

## Phát hiện (ngoài Phạm vi — không sửa)
- `client/src/pages/CaiDat/NhuCau.jsx:27-28` có bảng tick nhu cầu theo món — đường ghi `nhu_cau` thứ hai (cùng cột với khối mới ở Kho). Phiếu chỉ gỡ form ở
  NhomGiaBan.jsx; gộp hay giữ bảng tick là việc chủ quán chọn.
- Tên `gioi_thieu` của món trùng chữ với `khach.gioi_thieu` (người giới thiệu — GIOI-THIEU-1, `server/routes/customers-v2.js:183`). Hai bảng khác nhau nên không đụng nhau, nhưng đọc
  code dễ nhầm.
- `GET /api/pos/products` (quầy) nay cũng mang `gioi_thieu`, `youtube` (đọc `SELECT *`) — ca C4 khoá có chủ ý; quầy không dùng, nặng thêm tối đa
  ~2,3 kB/món đã nhập.
- Cửa đọc mới `GET /products/:id/thong-tin` theo `id`, cửa ghi cũ `PUT /products/thong-tin` theo khoá `sx_product_type`/`sx_product_id` — hai
  khoá khác nhau cho cùng món (giữ cửa ghi cũ vì phiếu không cho đổi).
- `server/routes/products.js` dài 522 dòng (> ~500, LUAT §3) — tách theo việc ở lần chạm sau.
- `cong_cu/thu_NHUCAU1.js:234` và `:641` tên ca còn ghi "Kho › Giá bán" — chỗ nhập nay ở Kho › Thiết lập › Món & công thức (chỉ là chữ trong tên ca).
- `server/utils/danhGia.js:25` `laLinkGoogle` cùng khuôn: kiểm bằng `new URL` nhưng lưu chuỗi thô — nên lưu `u.href` như việc này.
