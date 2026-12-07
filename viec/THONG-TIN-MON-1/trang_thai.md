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

## Chỗ vá → đột biến (viec/THONG-TIN-MON-1/dot_bien.py — 50 BẮT / 50; vòng sửa 3 thêm BV-YT-PASSWORD · BV-NUT-LUU-YT; vòng sửa 1 thêm BV-HREF · BV-ONXONG-KHOI · BV-ONXONG-TRUONG; vòng sửa 2 thêm VS-DEM-THO · VS-CRLF-CHI-GT · BV-GET-CHON-KHOA)
| Chỗ vá | Đột biến |
|---|---|
| server/nang_cap/073_gioi_thieu_youtube.js | BV-073-YOUTUBE · VS-073-BO-THEMCOT |
| server/utils/thongTinMon.js — kiểm link | BV-YOUTUBE · VS-YT-HTTP · VS-YT-DAU-TEN-MIEN · VS-YT-DUOI-TEN-MIEN · BV-YT-USERINFO · BV-YT-PASSWORD · BV-YT-CONG · BV-YT-KHOANG-TRANG · BV-YT-GACH-NGUOC · VS-YT-KHONG-CAT · BV-HREF |
| server/utils/thongTinMon.js — độ dài / xuống dòng | VS-DEM-NGUONG · VS-DEM-LENGTH · VS-DEM-THO · VS-TRAN-2001 · VS-TRAN-YT-301 · BV-CRLF · VS-CRLF-CHI-GT · VS-CRLF-CHI-RN |
| server/utils/thongTinMon.js — docThongTin / COT_THONG_TIN | BV-DOC · BV-COT-THONG-TIN |
| server/routes/products.js — GET /:id/thong-tin | BV-GET-DOC · BV-GET-CHON-KHOA · VS-GET-CAN-QUYEN · BV-GET-DANG-NHAP |
| server/routes/kh/index.js — monKhach | BV-MENU · VS-MENU-BO-KHOA-NULL |
| HOP_DONG_API_KH.md | BV-HD-MAY-DOC · BV-HD-PHIEN-BAN |
| client/src/components/ThongTinMon.jsx | VS-FORM-THU-TU · BV-FORM-GIOI-THIEU · VS-FORM-MOT-DONG · VS-FORM-GUI-THIEU · BV-FORM-KHOA-QUA · BV-NUT-LUU-YT · VS-CHIXEM-NUT · BV-CHIXEM-O · BV-ONXONG-TRUONG |
| client/src/utils/thongTinMon.js | VS-GIOI-HAN-GIAO-DIEN |
| client/src/pages/Kho/ThongTinKhach.jsx | BV-KHOI-MON-MOI · VS-KHOI-MO-SAN · BV-KHOI-QUYEN · BV-ONXONG-KHOI · VS-KHOI-FORM-RONG |
| client/src/pages/Kho/SanPham.jsx | BV-SANPHAM-KHOI |
| client/src/utils/api.js | BV-API-DOC |
| client/src/pages/CaiDat/NhomGiaBan.jsx | BV-NHOMGIA-FORM · BV-NHOMGIA-CHI-DUONG |

## Kiểm (bước 6)
- `npm test`: PASS 190 · FAIL 0 · CẢNH BÁO 1 (cảnh báo cũ `packages.js:196` GET có lệnh ghi — không thuộc việc này) — trước khi thêm bài mới vào bộ kiểm.
- `(cd client && npm run build)` rồi `npm test -- --day-du`: PASS 195 · FAIL 0 · CẢNH BÁO 1; "dist đã commit KHỚP với src hiện tại" ✓.
- Ngân sách (đo lại sau vòng sửa 2): code `git diff --shortstat af91d908 HEAD -- server client/src` = +132 −55 / ~180; thử: bài mới
  `cong_cu/thu_THONGTINMON1.js` 423 dòng (`wc -l`) + sửa bài cũ ~20 + `dot_bien.py` 206 dòng / ~250 — VƯỢT phần thử: khoá 12 dạng link sai + 6 dạng
  đúng + 4 dạng chuẩn hoá + ranh giới hai chiều, và các ca thêm sau hai lần soát.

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

## Soát lần 2 (/ra-soat — agent độc lập, HEAD b661cd82) — chép nguyên
```
KHÔNG ĐẠT (chỉ còn lỗi NHẸ — không tiền / điểm / ví / bảo mật / ngoài Phạm vi; theo LUAT §6.5 máy được làm vòng sửa trong phiếu)

Tóm lời thường: hai lỗi chính của lần soát 1 đã sửa đúng (máy chủ nay lưu link dạng chuẩn `u.href`; có ca khoá "lưu → đóng → mở lại"), mình chạy lại đủ 45 đột biến: BẮT 45/45. Còn sót: một lời hứa mới của máy chủ (đếm độ dài link trên dạng chuẩn — chính là thứ giữ "≤ 300" trong hợp đồng) chưa có ca nào khoá, và lỗi 3 (chú thích / tên ca cũ) của lần soát 1 chưa sửa hết.

LỖI TÌM ĐƯỢC:
1. server/utils/thongTinMon.js:48-49 (chú thích dòng 49 "link: đếm trên dạng chuẩn — chính chuỗi được lưu") + trang_thai.md "Vòng sửa 1" gạch 1 + HOP_DONG_API_KH.md Ghi chú v42 "`youtube` (link video, ≤ 300 ký tự)" — KHÔNG có ca nào khoá thứ tự "chuẩn hoá rồi mới đếm". Khuôn K3 (và đúng bài học K1 của chính lần soát 1: "câu hợp đồng phải trỏ tới đúng ca thử").
   Mình dựng đột biến S-DEM-THO (đảo dòng 48↔49 để đếm trên chuỗi thô) → SỐNG (bài 81 · 0; scratch script gọi `ban_sao`/`chay` của dot_bien.py).
   Đo thật: `chuanThongTin({youtube:'https://youtu.be/'+'a'.repeat(270)+'"'.repeat(10)})` → QUA_DAI (thô 297, href 317); dưới đột biến máy chủ lưu 317 ký tự → phá lời "≤ 300" với App.
   B4/B4b (cong_cu/thu_THONGTINMON1.js:198-202) chỉ dùng ký tự không cần mã hoá nên thô = href, không phân biệt được.
   Cần: một ca link thô ≤ 300 mà href > 300 → 400 QUA_DAI, kèm đột biến đảo thứ tự.
   Hệ quả phụ (ghi một dòng báo cáo, hiếm): client/src/components/ThongTinMon.jsx:85 `conLai` đếm trên chuỗi thô → với link loại này màn hiện "còn N ký tự", nút Lưu sáng, máy chủ trả QUA_DAI.
2. Lỗi 3 của lần soát 1 chưa xử lý hết (K4 — cùng khuôn chú thích cũ ở file đang sửa; K1 TU-CHAY-6):
   - cong_cu/thu_NHUCAU1.js:641 tên ca "A3g form Nhập (Kho › Giá bán)" và :234 "[A1c] PUT /thong-tin (Kho › Giá bán › Nhập)" vẫn chỗ cũ. trang_thai.md "Phát hiện (ngoài Phạm vi — không sửa)" xếp hai chỗ này là ngoài Phạm vi — SAI: phieu.md Phạm vi có `cong_cu/thu_*.js`.
   - Cùng khuôn, grep ra thêm 2 chỗ trong file nhánh ĐÃ sửa: client/src/components/ThongTinMon.jsx:2 "KH-SP-1 — thông tin ngắn của món" (dòng 4-5 ngay dưới tả cả giới thiệu dài + video); server/routes/products.js:70 `...docThongTin(p), // KH-SP-1: thông tin ngắn của món` (nay trải cả gioi_thieu, youtube).
   - grep "thông tin ngắn\|Kho › Giá bán\|Cài đặt → Sản phẩm" → 4 chỗ thuộc việc này, 0 đã xử lý (các chỗ khác — HOP_DONG Ghi chú v4, thu_KHSP1:4, nang_cap/005 — là tiêu đề lịch sử, để được).
3. server/utils/thongTinMon.js:47 chuẩn hoá `\r\n?` → `\n` cho CẢ ba ô cũ (mo_ta, cong_dung, thanh_phan) — chủ ý của ke_hoach.md ("áp cả ba ô cũ") nhưng không có ca nào khoá: đột biến S-CRLF-CHI-GT (chỉ chuẩn hoá gioi_thieu) SỐNG. K3, nhẹ. Cần một ca mo_ta có `\r\n` (hoặc bỏ câu hứa trong kế hoạch).
4. trang_thai.md "Kiểm (bước 6)" ghi "thử ≈ 300 dòng (bài mới 290 …)" — cong_cu/thu_THONGTINMON1.js thực 411 dòng (391 ở 32a5afaf, +20 vòng sửa 1), chưa tính dot_bien.py 203 dòng. Số chưa cập nhật sau vòng sửa (K1 bổ sung 11.11 "sau mỗi vòng sửa cập nhật lại MỌI số").

NGHI NGỜ:
- HOP_DONG_API_KH.md Ghi chú v42 và TRA_LOI_APPKH.md §2: "ký tự lạ như `"` `<` `>` đã mã hoá". Đo thật: dấu `'` trong đường dẫn KHÔNG mã hoá (`https://youtu.be/a'onmouseover=alert(1)` lưu nguyên). Hai file có câu "App vẫn thoát ký tự" nên chưa sai, nhưng App đọc "ký tự lạ đã mã hoá" mà nhét vào thuộc tính nháy đơn thì dính. Nên viết rõ: "chỉ `"` `<` `>` khoảng trắng được mã hoá; `'` không".
- server/routes/products.js:458 GET /:id/thong-tin chọn từng khoá trả ra, nhưng B11 không khoá đúng bộ khoá — đột biến S-GET-LO-COT (`...h` trả cả hàng) SỐNG. Rủi ro thấp (pos_products không giá vốn; cửa đòi đăng nhập).
- Nghi ngờ của lần soát 1 (tải nặng ở quầy products.js:70, trùng tên `gioi_thieu`, hai khoá định danh đọc/ghi, products.js 522 dòng) đã ghi Phát hiện — đồng ý giữ (monKhach đọc từ layMenuQuay, bỏ ở quầy là phải tách đường).

NGHIỆM THU: 6/7 mục có bằng chứng · mục thiếu: A7 (chờ báo cáo — không tính; còn `cong.js chay` và `/ra-soat` ở bước 10–11)
- A1 có: A1–A4 (thu_THONGTINMON1.js:159-181); BV-073-YOUTUBE, VS-073-BO-THEMCOT BẮT.
- A2 có: B1–B10c (:183-245), D7 (:366-370) — trừ phần đếm trên dạng chuẩn (lỗi 1).
- A3 có: C1–C9 (:262-293); lý do giữ coThongTin ở client/src/utils/thongTinMon.js:28 + ke_hoach.md; thu_HOPDONG_KH xanh trong --day-du.
- A4 có: D1–D8, T7a–c (thu_KHOTOPPINGHIEN1.js:264-275).
- A5 có: mình chạy lại `--cay-goc af91d90 --bai … --het` → 3 đạt · 66 hỏng (khớp bang_chung_do.txt); 45/45 BẮT, đối chứng XANH 81 · 0 (mình chạy đủ); `node cong_cu/thu_THONGTINMON1.js` 81 · 0; `node kiem_tra_truoc_khi_giao.js --day-du` PASS 195 · FAIL 0 · CẢNH BÁO 1. Còn `cong.js chay` ở bước 10.
- A6 có: viec/THONG-TIN-MON-1/TRA_LOI_APPKH.md; đường đi trên màn khớp chữ thật (SanPham.jsx:232 "Kho › Thiết lập › Món & công thức", :235 "Thông tin bán", ThongTinKhach.jsx:29). Câu ký tự mã hoá xem NGHI NGỜ.

Từng mục soát:
1. K3 — bài ĐỎ trên gốc (mình chạy); kiểm hành vi qua HTTP (status + `code`) và màn dựng thật; marker suông không làm xanh được. Lỗi soát 1 sửa đúng: BV-HREF bắt B5b (4 dạng lạ, có so `!/["<>\s]/`), BV-ONXONG-KHOI bắt D4f, BV-ONXONG-TRUONG bắt D2e. Hở: lỗi 1, lỗi 3.
2. K4 — chỗ ghi duy nhất PUT /thong-tin (products.js:254); chỗ trả docThongTin: products.js:70, :281, :458, kh/index.js:66; chỗ vẽ form duy nhất ThongTinKhach.jsx:32 (ca D6c khoá). Chú thích cũ: 4 chỗ chưa xử lý (lỗi 2). Đường ghi nhu_cau thứ hai (NhuCau.jsx, ngoài Phạm vi) đã ghi Phát hiện.
3. K5 — luồng hợp lệ qua điều kiện mới: PUT chỉ trường cũ (B8); link youtu.be / watch / shorts / live / m. / www. (B5); dạng chữ hoa / thiếu // được chuẩn hoá chứ không chặn (B5b); `:443` được nhận rồi bỏ cổng; nhân viên được cấp quyền (B9b); không quyền vẫn đọc (B11b); món tắt bán (B11); dữ liệu cũ NULL (C2); khối Kho chỉ hiện cho quanLy giống trang Giá bán cũ (Kho/index.jsx:58-59, :162-163) → không ai mất chỗ sửa. Không thấy chặn oan.
4. K1 — lỗi 2 (nhãn "ngoài Phạm vi" sai), lỗi 4 (số dòng cũ), NGHI NGỜ 1 (câu mã hoá).
5. Đường tiền — không đụng; PUT chỉ ghi cột chữ (products.js:266-279), không trường tiền mới.
6. P1 — client/src và dist cùng commit db2d3ae2; vòng sửa 1 không đụng client/; chuỗi mới có trong client/dist/assets/index-Bhi_v05m.js, index.html trỏ đúng; --day-du FAIL 0.
8. Đơn giản — server/routes/products.js:12 import `COT_THONG_TIN` không dùng (ke_hoach.md tự ghi "chỉ được import, không dùng") — phiếu đòi mở rộng hằng này nên có thể bỏ import khỏi thành code chết. server/utils/thongTinMon.js:19 chặn `/[\s\\]/` nay thừa về an toàn (href đã mã hoá khoảng trắng, đổi `\` thành `/`) nhưng giữ lời "không khoảng trắng" và cho lỗi rõ hơn — giữ được. Còn lại gọn, đúng chỗ (tách ThongTinKhach.jsx hợp LUAT §3).

CHƯA SOÁT ĐƯỢC:
- `node tu_chay/cong.js chay` (bước 10).
- Giao diện thật 390 px / máy tính bảng.
- App KH đọc và thoát ký tự trường `youtube` ra sao.
- Dữ liệu production có hàng pos_products sx_product_type NULL không (Lưu sẽ 400).
- Trong `--day-du` mình chỉ thấy dòng tổng, không thấy dòng "dist khớp" (đuôi bị tail cắt) — kết luận dựa FAIL 0.

BÀI HỌC:
- KHOÁ (K3): đầu vào được CHUẨN HOÁ rồi mới kiểm giới hạn → phải có ca mà chuỗi thô qua ngưỡng nhưng dạng chuẩn vượt (hoặc ngược lại), kèm đột biến đảo thứ tự "chuẩn hoá ↔ đếm". Ca ranh giới bằng ký tự không đổi khi chuẩn hoá thì không phân biệt được hai thứ tự.
- NGUYÊN TẮC (K1/K4): vòng sửa phải đối chiếu Phạm vi trong phiếu trước khi ghi "ngoài Phạm vi — không sửa"; lỗi soát nêu mà nằm trong Phạm vi thì sửa luôn, không chuyển sang Phát hiện.
- NGUYÊN TẮC (K1): câu "ký tự lạ như X, Y đã mã hoá" trong hợp đồng là danh sách mở — hệ khác sẽ hiểu là "mọi ký tự nguy hiểm"; phải liệt kê ĐÚNG những gì được mã hoá và những gì không (`'`).
```

## Vòng sửa 2 (sau soát lần 2 — vòng 2/3)
- Lỗi 1: ca B4c (thô 297, dạng chuẩn 317 → 400 QUA_DAI) và B4d (thô 301 có `:443`, dạng chuẩn 297 → 200, lưu dạng chuẩn) — khoá HAI chiều; đột biến
  VS-DEM-THO (đếm chuỗi thô) BẮT. Hệ quả phụ ở màn (`conLai` đếm chuỗi thô) ghi vào CHƯA KIỂM.
- Lỗi 2: chú thích `server/routes/products.js` (docThongTin ở quầy) và đầu `client/src/components/ThongTinMon.jsx` đã sửa (build lại: bundle không
  đổi — chú thích bị lược). `thu_NHUCAU1.js:234/:641`: nhận định "ngoài Phạm vi" là SAI, đã sửa ở mục Phát hiện; vẫn CỐ Ý không đổi tên ca (lý do
  ở đó: cổng A11).
- Lỗi 3: ca B2b (ba ô cũ đổi `\r\n`, `\r` → `\n`); đột biến VS-CRLF-CHI-GT BẮT.
- Lỗi 4: số dòng ở "Kiểm (bước 6)" đo lại.
- Nghi ngờ 1: hợp đồng v42 + thư App viết đúng: `"` `<` `>` → `%22` `%3C` `%3E`; nháy đơn `'` trong đường dẫn KHÔNG mã hoá — App PHẢI tự thoát
  (đo bằng `new URL(...).href`: `https://youtu.be/a'b` giữ nguyên `'`).
- Nghi ngờ 2: ca B11d (đúng bộ khoá câu trả lời GET /:id/thong-tin); đột biến BV-GET-CHON-KHOA (`...h`) BẮT.
- Đơn giản: import `COT_THONG_TIN` ở `server/routes/products.js:12` có từ TRƯỚC việc này (gốc af91d90 dòng 12) — không gỡ, ghi Phát hiện.
- Kết quả: bài mới 85 · 0; gốc 3 · 70 (B2b, B4c, B4d, B11d đều đỏ trên gốc); đột biến 48 BẮT · 0 SỐNG · 0 HỎNG (đối chứng 85 · 0).

## Soát lần 3 (/ra-soat — agent độc lập, HEAD 09ded733) — chép nguyên
Tóm lời thường: cả bốn lỗi của lần soát 2 đã được sửa đúng. Mình chạy lại đủ 48 đột biến và máy bắt cả 48. Bộ kiểm đầy đủ `--day-du` báo PASS 195 · FAIL 0, kèm dòng "dist đã commit KHỚP với src hiện tại". Lần này chỉ còn lỗi NHẸ: không đụng tiền, điểm, ví, không lộ thông tin, không ra ngoài Phạm vi. Theo LUAT §6.5, máy làm luôn vòng sửa 4 ngay trong phiếu, không cần hỏi chủ quán.
```
KHÔNG ĐẠT (chỉ còn lỗi NHẸ — LUAT §6.5: làm vòng sửa 4 trong phiếu, không hỏi chủ quán)

LỖI TÌM ĐƯỢC:
1. server/utils/thongTinMon.js:15 — chú thích của linkYoutube vẫn ghi "DẠNG CHUẨN (u.href: chữ thường, đủ "https://", ký tự lạ đã mã hoá)".
   Đây đúng là câu "danh sách mở" mà soát 2 (NGHI NGỜ 1) yêu cầu sửa, và vòng sửa 2 đã sửa ở HOP_DONG_API_KH.md:109 và TRA_LOI_APPKH.md:14,
   nhưng chưa sửa ở chú thích code. Mình đo: new URL("https://youtu.be/a'b").href giữ nguyên dấu '. Chữ "chữ thường" cũng sai:
   "https://youtu.be/AbC?V=X" giữ nguyên chữ hoa ở đường dẫn, chỉ tên máy là chữ thường.
   Cùng khuôn: cong_cu/thu_THONGTINMON1.js:57 gán cho hợp đồng câu "không ký tự thô". Hợp đồng không có câu này, và câu này sai với dấu '.
   grep "ký tự lạ|không ký tự thô" trong các file nhánh sửa → 2 chỗ, 0 chỗ đã xử lý.
   — K4 (sửa một câu tài liệu thì phải grep tìm mọi câu cùng nghĩa) + K1 TU-CHAY-6 (chú thích code cũng là khẳng định) — NHẸ
2. server/utils/thongTinMon.js:22 — vế `!u.password` không có ca thử nào khoá. Mình dựng đột biến S-BO-PASSWORD (bỏ `!u.password && `) → SỐNG (85·0).
   LINK_SAI (thu_THONGTINMON1.js:53-56) chỉ có userinfo có tên người dùng ("youtube.com@evil.vn", "a:b@www.youtube.com").
   Đo thật: new URL('https://:x@youtu.be/abc') → username "", password "x", href "https://:x@youtu.be/abc".
   Nếu vế này mất, máy chủ lưu ":x@" và lời hợp đồng v42 "không tên người dùng" sai, không bài nào đỏ.
   Cần thêm một ca 'https://:x@youtu.be/abc' → 400 YOUTUBE_SAI và một đột biến BV cho vế password.
   — K3 (VI-ME-1: chặn ở máy chủ phải có đột biến cho TỪNG vế) — NHẸ (người ghi chỉ là người có sua_mon_gia, tên máy vẫn là youtu.be)
3. viec/THONG-TIN-MON-1/trang_thai.md, mục Phát hiện "nặng thêm tối đa ~2,3 kB/món": đây là số KÝ TỰ, không phải số byte.
   Giới thiệu 2000 ký tự tiếng Việt theo UTF-8 khoảng 2–3 byte/ký tự, tức tới ~6 kB; ca B3 (2000 ký tự 🍵) là 8 kB + 300 của link.
   — K1 — NHẸ
4. (nhỏ) client/src/components/ThongTinMon.jsx:132 kèm :85 — nút Lưu tính cả youtube theo chuỗi thô. Đột biến S-NUT-LUU-BO-YT
   (bỏ youtube khỏi điều kiện khoá nút) → SỐNG. Hệ quả nhẹ vì máy chủ vẫn chặn. Hai chiều lệch với máy chủ đã được ghi CHƯA KIỂM ở vòng sửa 2:
   link thô 301 ký tự có ":443" (máy chủ nhận, B4d) bị nút Lưu chặn oan; link thô ≤ 300 nhưng dạng chuẩn > 300 thì nút sáng mà máy chủ trả QUA_DAI.
   — K3/K5 — NHẸ

NGHI NGỜ:
- Mất chữ đang gõ mà không có cảnh báo: SanPham.jsx:3 hứa "đang có thay đổi mà lui / đổi tab Kho → hộp hỏi" và có beforeunload (:160-165, :176).
  Nhưng chữ đang gõ trong khối ThongTinKhach không thuộc coDoi (:151), và khi gập khối thì form bị gỡ (ThongTinKhach.jsx:32).
  Gõ 2000 ký tự giới thiệu, quên bấm "Lưu thông tin món" rồi bấm Lưu của món hoặc lui → mất hết, không có hộp hỏi.
  Phiếu A4 đòi nút Lưu riêng nên đây không phải sai phiếu, và form cũ ở Giá bán cũng mất chữ như vậy. Tuy vậy, khối nằm trong một màn đang hứa cảnh báo.
  Nên ghi Phát hiện hoặc để chủ quán thử tay ở A7.
- cong_cu/thu_KHSP1.js:208 tên ca "C3 … 8 cũ + 5 mới + anh, không trường nào khác" đã cũ: thực tế kiểm 23 khoá. Tên này cũ từ trước việc này,
  nhưng nhánh có sửa danh sách KHOA_MENU_MOI ngay trên. Theo K3 thì tên ca phải nói đúng thứ máy kiểm.
- B10b (thu_THONGTINMON1.js:262) kiểm COT_THONG_TIN theo kiểu "có ít nhất" (every…includes), không so BẰNG. COT_THONG_TIN là code chết
  (chỉ products.js:12 import, không dùng — đã ghi Phát hiện). Nhẹ.
- Nghi ngờ cũ của soát 1–2 (quầy tải thêm hai trường, trùng tên gioi_thieu, hai khoá định danh đọc/ghi, products.js 522 dòng) đã ghi Phát hiện — đồng ý giữ.

Từng mục soát:
1. K3 — Bài thử ĐỎ trên gốc: mình chạy `dot_bien.py --cay-goc af91d90 --bai cong_cu/thu_THONGTINMON1.js --het` → 3 đạt · 70 hỏng.
   B2b, B4c, B4d, B11d đều ✗ trên gốc. Sáu bài cũ sửa cũng đỏ trên gốc (mình chạy đủ 6):
   KHSP1 43·1, ANHMON1 80·1, KH1 156·1, KHAPI2 100·1, KHO1 80·1, KHOTOPPINGHIEN1 44·3 (T7a–c).
   Bài kiểm hành vi qua HTTP status + code + giá trị trong CSDL và màn dựng thật (chayMan), không dò marker, nên marker suông không làm xanh được.
   Lỗi soát 2 sửa ĐÚNG, mình chạy lại từng đột biến:
   VS-DEM-THO (dot_bien.py:43, đếm chuỗi thô) BẮT ở B4c; B4c/B4d khoá hai chiều (thu_THONGTINMON1.js:204-209);
   VS-CRLF-CHI-GT (:42) BẮT ở B2b (:189-191); BV-GET-CHON-KHOA (:49) BẮT ở B11d (:243-244).
   Đột biến vòng 1 (BV-HREF, BV-ONXONG-KHOI, BV-ONXONG-TRUONG) vẫn BẮT.
   Đủ bộ: 48 BẮT · 0 SỐNG · 0 HỎNG · 0 LẠC, đối chứng XANH 85·0.
   Hở: lỗi 2 (vế password), lỗi 4 (nút Lưu với youtube).
2. K4 — Chỗ ghi duy nhất là PUT /thong-tin (products.js:254). grep "INSERT INTO pos_products" → 4 đường; không đường nào chép cột thông tin món.
   Chỗ trả docThongTin: products.js:70, :280, :458, kh/index.js:65-66 — đủ. Chỗ vẽ form duy nhất: ThongTinKhach.jsx:32 (ca D6c khoá).
   Chú thích cũ của soát 2: products.js:70 và ThongTinMon.jsx:2 đã sửa. thu_NHUCAU1:234/:641 cố ý không đổi tên ca (lý do cổng A11 ở tu_chay/cong.js:313-314 — đúng).
   Còn lại 2 chỗ chưa xử lý (lỗi 1). Đường ghi nhu_cau thứ hai (NhuCau.jsx) đã ghi Phát hiện.
3. K5 — Các luồng hợp lệ qua điều kiện mới, không thấy luồng nào bị chặn oan ở máy chủ:
   PUT chỉ trường cũ (B8); 6 dạng link thật (B5); dạng chữ hoa / thiếu // / ba gạch / có "<> được chuẩn hoá chứ không chặn (B5b);
   ":443" được nhận và bỏ cổng (B4d); nhân viên được cấp quyền → 200 (B9b); không quyền vẫn đọc (B11b); món tắt bán (B11); dữ liệu cũ NULL (C2).
   Ai tới được khối: Kho/index.jsx:162 (SanPham) và :163 (NhomGiaBan) cùng điều kiện quanLy, nên không ai mất chỗ sửa;
   quản lý không có sua_mon_gia nay xem được ở chế độ chỉ xem.
   Món tạo ở Kho có khoá sx (kho/mon.js:160), nên PUT từ khối không bị 400.
   Chặn oan duy nhất là ở màn (lỗi 4, link ":443" dài 301 ký tự).
4. K1 — lỗi 1 (chú thích code + chú thích bài thử), lỗi 3 (đơn vị kB). Còn lại mình đã đối chiếu:
   số đo ngân sách (+132 −55; 423 / 206 dòng) khớp `git diff --shortstat` / `wc -l`;
   "gốc 3 · 70" khớp; "48 BẮT" khớp;
   Phát hiện: customers-v2.js:183, danhGia.js:25, products.js 522 dòng, import COT_THONG_TIN có từ gốc (af91d90:server/routes/products.js:12) — đúng;
   ThongTinMon.jsx:85 conLai — đúng dòng.
5. Đường tiền — không đụng. PUT chỉ ghi các cột chữ của kq.doi (products.js:266-279, cột lấy từ GIOI_HAN/danhSach của thongTinMon.js:32,42).
   GET /:id/thong-tin chỉ trả khoá món + 7 trường (products.js:458, B11d khoá đúng bộ khoá), không giá vốn.
6. P1 — Commit cuối đụng client/ là 8de48471 (chỉ đổi chú thích); `node kiem_tra_truoc_khi_giao.js --day-du` (mình chạy) báo
   "✓ dist đã commit KHỚP với src hiện tại", "✓ index.html trỏ tới bundle CÓ THẬT", PASS 195 · FAIL 0 · CẢNH BÁO 1 (cảnh báo cũ).
   Chuỗi "Thông tin cho khách (App)" có trong client/dist/assets/index-Bhi_v05m.js.
8. Đơn giản — code gọn, đúng chỗ: +132 −55 so với ngân sách ~180; tách ThongTinKhach.jsx hợp LUAT §3.
   Phần thử vượt ngân sách khoảng 2,5 lần (423 + 206 + ~20 so với ~250), đã tự ghi ở trang_thai — chấp nhận được với 48 đột biến.
   Gọn hơn được: bỏ import COT_THONG_TIN không dùng (products.js:12) ở lần chạm sau (đã ghi Phát hiện).

NGHIỆM THU:    5/7 mục có bằng chứng · mục thiếu: A5 (còn `node tu_chay/cong.js chay` — bước 10), A7 (chờ báo cáo)
  - A1 có: A1–A4 (thu_THONGTINMON1.js:159-181); BV-073-YOUTUBE, VS-073-BO-THEMCOT BẮT; server/nang_cap/073_gioi_thieu_youtube.js:6-10.
  - A2 có: thongTinMon.js:9-11, :18-23, :47-50; LOI_THONG_TIN YOUTUBE_SAI (products.js:245); ca B1–B10c (:183-264), D7 (:404-408).
    Hở vế password (lỗi 2).
  - A3 có: kh/index.js:66; C1–C9 (:268-305); thu_HOPDONG_KH 178·0 (mình chạy); lý do giữ coThongTin: client/src/utils/thongTinMon.js:28 + ke_hoach.md.
  - A4 có: ThongTinKhach.jsx:11-36, SanPham.jsx:275, NhomGiaBan.jsx:86-87; D1–D8, T7a–c (thu_KHOTOPPINGHIEN1 47·0).
    390 px / máy tính bảng: chưa kiểm bằng máy — để thử tay ở A7.
  - A5 một phần: đỏ trên gốc ✓ (7 bài), 48/48 đột biến ✓, --day-du ✓, /ra-soat = lượt này; THIẾU cong.js chay.
  - A6 có: viec/THONG-TIN-MON-1/TRA_LOI_APPKH.md. Đường trên màn khớp chữ thật (Kho/index.jsx:58 "Món & công thức", SanPham.jsx:232, :235;
    ThongTinKhach.jsx:29); câu ký tự mã hoá đã viết đúng.
  - A7: chờ báo cáo.

CHƯA SOÁT ĐƯỢC:
  - `node tu_chay/cong.js chay` (bước 10) — chưa chạy.
  - Giao diện thật ở 390 px / máy tính bảng; bàn phím điện thoại với input type="url".
  - App KH đọc và thoát ký tự trường youtube ra sao (dấu ' không được mã hoá).
  - Dữ liệu production: có hàng pos_products nào sx_product_type NULL không (nếu có thì Lưu sẽ 400).
  Mình đã chạy: thu_THONGTINMON1 85·0; thu_HOPDONG_KH 178·0; thu_NHUCAU1 147·0; thu_KHSP1 44·0; thu_ANHMON1 81·0; thu_KH1 157·0; thu_KHAPI2 101·0;
  thu_KHO1 81·0; thu_KHOTOPPINGHIEN1 47·0; dot_bien.py đủ 48 BẮT; --day-du PASS 195 · FAIL 0.
  Đột biến tự dựng ở /tmp/claude-0/s/758444525159/scratchpad/thu_soat3.py: S-BO-PASSWORD SỐNG, S-NUT-LUU-BO-YT SỐNG, S-YT-CHIXEM BẮT, S-CRLF-BO-R-DON BẮT.

BÀI HỌC:
  - KHOÁ (K3): kiểm userinfo của URL phải có HAI ca riêng — chỉ có tên người dùng ("a@host") và chỉ có mật khẩu (":x@host").
    Mỗi vế `!u.username`, `!u.password` cần một đột biến riêng. Ca "a:b@" làm cả hai vế cùng đúng nên che mất vế password.
  - NGUYÊN TẮC (K4): sửa một câu "lời hứa" trong hợp đồng / thư thì grep CẢ chú thích code và chú thích bài thử tìm câu cùng nghĩa.
    Vòng sửa 2 sửa câu "ký tự lạ đã mã hoá" ở 2 file tài liệu nhưng để sót ở thongTinMon.js:15 và thu_THONGTINMON1.js:57.
  - NGUYÊN TẮC (K1): con số dung lượng ghi rõ đơn vị — ký tự hay byte. Chữ tiếng Việt / emoji theo UTF-8 nặng gấp 2–4 lần số ký tự.
```

## Vòng sửa cuối (sau soát lần 3 — LUAT §6.5: chỉ lỗi NHẸ → sửa trong phiếu, không gọi soát nữa)
Hai lần sửa trước là vòng 1–2; người soát gọi vòng này là "vòng sửa 4" — đây là vòng sửa thứ 3, cũng là vòng cuối (đã dùng đủ 3 lần soát).
- Lỗi 1: chú thích `server/utils/thongTinMon.js:15` nay ghi "tên máy chữ thường, `"` `<` `>` thành `%22` `%3C` `%3E` — dấu `'` trong đường dẫn KHÔNG mã
  hoá"; `cong_cu/thu_THONGTINMON1.js:57-58` bỏ câu "không ký tự thô", ghi đúng như hợp đồng. grep "ký tự lạ\|không ký tự thô\|chữ thường" trên mọi file
  nhánh đổi → các câu còn lại (hợp đồng :109, thư App :14, hai chú thích vừa sửa) nói cùng một điều.
- Lỗi 2: ca B6 "chỉ mật khẩu" (`https://:x@youtu.be/abc` → 400 YOUTUBE_SAI, không ghi); đột biến BV-YT-PASSWORD (bỏ vế `!u.password`) BẮT.
  Đỏ trên gốc.
- Lỗi 3: đơn vị dung lượng ở Phát hiện sửa thành KÝ TỰ + số byte UTF-8.
- Lỗi 4: ca D2f (link 300 ký tự → nút Lưu không khoá; 301 → khoá); đột biến BV-NUT-LUU-YT (bỏ youtube khỏi điều kiện khoá nút) BẮT. Hai chiều lệch
  màn ↔ máy chủ (`:443`; dạng chuẩn dài hơn) giữ như cũ, ghi Phát hiện + CHƯA KIỂM — sửa sẽ phải chuẩn hoá link ở màn, quá phạm vi một lỗi nhẹ.
- Nghi ngờ (mất chữ khi chưa bấm Lưu, tên ca thu_KHSP1 C3, B10b "có ít nhất"): ghi Phát hiện; mất chữ đưa vào thao tác thử tay A7.
- Kết quả: bài mới 87 · 0; gốc 3 · 71 (ca chỉ mật khẩu đỏ; D2f không chạy tới vì D-form gốc sập); đột biến 50 BẮT · 0 SỐNG · 0 HỎNG · 0 LẠC (đối
  chứng 87 · 0); `npm test -- --day-du` PASS 195 · FAIL 0 · CẢNH BÁO 1 (cũ, packages.js:196), dist khớp src (vòng này không đổi client/src).
SOÁT LẦN CUỐI: chat soát thay

## Phát hiện (ngoài Phạm vi — không sửa)
- `client/src/pages/CaiDat/NhuCau.jsx:27-28` có bảng tick nhu cầu theo món — đường ghi `nhu_cau` thứ hai (cùng cột với khối mới ở Kho). Phiếu chỉ gỡ form ở
  NhomGiaBan.jsx; gộp hay giữ bảng tick là việc chủ quán chọn.
- Tên `gioi_thieu` của món trùng chữ với `khach.gioi_thieu` (người giới thiệu — GIOI-THIEU-1, `server/routes/customers-v2.js:183`). Hai bảng khác nhau nên không đụng nhau, nhưng đọc
  code dễ nhầm.
- `GET /api/pos/products` (quầy) nay cũng mang `gioi_thieu`, `youtube` (đọc `SELECT *`) — ca C4 khoá có chủ ý; quầy không dùng, nặng thêm tối đa
  2300 KÝ TỰ/món đã nhập (2000 + 300) — theo UTF-8 là ~6 kB với chữ tiếng Việt, tới ~8,3 kB với emoji (ca B3: 2000 ký tự 🍵 = 8000 byte) (soát lần 3
  sửa đơn vị).
- Khối "Thông tin cho khách (App)" có nút Lưu riêng (phiếu A4): chữ đang gõ trong khối KHÔNG nằm trong `coDoi` của `client/src/pages/Kho/SanPham.jsx:151`
  — gập khối, lui hay đổi tab mà chưa bấm "Lưu thông tin món" thì mất chữ, không có hộp hỏi (form cũ ở Giá bán cũng vậy). Đưa vào thao tác thử tay A7.
- `cong_cu/thu_KHSP1.js:208` tên ca C3 "8 cũ + 5 mới + anh" đã cũ từ trước (thực kiểm 23 khoá) — nhánh chỉ sửa danh sách ngay trên, không đổi tên ca.
- `cong_cu/thu_THONGTINMON1.js` B10b kiểm `COT_THONG_TIN` kiểu "có ít nhất" — hằng này chỉ được import không dùng (`server/routes/products.js:12`).
- Màn nhập đếm link trên chuỗi GÕ, máy chủ đếm dạng chuẩn: link thô 301 có `:443` (máy chủ nhận — B4d) bị nút Lưu khoá; link thô ≤ 300 mà dạng chuẩn
  > 300 thì nút sáng, máy chủ trả QUA_DAI (báo lỗi rõ). Hiếm; D2f khoá hành vi hiện tại của nút.
- Cửa đọc mới `GET /products/:id/thong-tin` theo `id`, cửa ghi cũ `PUT /products/thong-tin` theo khoá `sx_product_type`/`sx_product_id` — hai
  khoá khác nhau cho cùng món (giữ cửa ghi cũ vì phiếu không cho đổi).
- `server/routes/products.js` dài 522 dòng (> ~500, LUAT §3) — tách theo việc ở lần chạm sau.
- `cong_cu/thu_NHUCAU1.js:234` và `:641` tên ca còn ghi "Kho › Giá bán" — chỗ nhập nay ở Kho › Thiết lập › Món & công thức. File NẰM TRONG Phạm vi
  (`cong_cu/thu_*.js` — soát lần 2 sửa lại nhận định cũ), nhưng CỐ Ý không sửa: đổi chữ tên ca làm bài cũ thành "bài sửa" mà vẫn XANH trên gốc → cổng
  A11 đỏ (`tu_chay/cong.js:294`, `:314`) trừ khi phiếu có `## Bài thử cũ sửa` — máy không sửa phiếu. Chỉ là chữ trong tên ca, hành vi đúng; sửa ở lần chạm sau.
- `server/routes/products.js:12` import `COT_THONG_TIN` không dùng — có từ trước việc này (gốc af91d90 dòng 12); dọn ở lần chạm sau.
- `server/utils/danhGia.js:25` `laLinkGoogle` cùng khuôn: kiểm bằng `new URL` nhưng lưu chuỗi thô — nên lưu `u.href` như việc này.

## Cổng (bước 11.4) — `node tu_chay/cong.js chay . af91d908^ HEAD viec/THONG-TIN-MON-1` ở HEAD e8d5168a, cây sạch
```
· CẢNH BÁO A16: `cong_cu/thu_THONGTINMON1.js` chạy trên gốc in 74 ca ≠ 87 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
✓ CỔNG CHẠY ĐẠT
```
Cảnh báo A16 thuộc nhánh "bài dừng sớm trên gốc": trên gốc mục D dừng ở D-form (sập — form gốc không có `data-o`) và D4 (thiếu tệp
`ThongTinKhach.jsx`), nên D2/D2e/D2f/D3/D4a–f không chạy (`bang_chung_do.txt` dòng 13–15). (Mốc người dùng ghi là 4304155b = af91d908^.)

## Nghiệm thu — đếm đủ A1–A7
- A1 (cột `gioi_thieu`, `youtube` bằng bước 073): `server/nang_cap/073_gioi_thieu_youtube.js`; ca A1–A4 `cong_cu/thu_THONGTINMON1.js`; đột biến BV-073-YOUTUBE,
  VS-073-BO-THEMCOT BẮT.
- A2 (chuanThongTin / docThongTin / COT_THONG_TIN; 2000 / 300; `\r\n`; YOUTUBE_SAI; hằng một chỗ, chép client): `server/utils/thongTinMon.js:18`, `:47`;
  `server/routes/products.js:245`; ca B1–B11d, D7, D2f; các đột biến của `server/utils/thongTinMon.js` và `products.js` trong bảng "Chỗ vá → đột biến" đều BẮT.
- A3 (`/api/kh/menu` hai trường, hợp đồng v42): `server/routes/kh/index.js:66`; `HOP_DONG_API_KH.md` PHIEN_BAN 42 + Ghi chú v42 + nhật ký; ca C1–C9;
  `thu_HOPDONG_KH` xanh trong `--day-du`; `coThongTin` giữ nguyên (lý do: `client/src/utils/thongTinMon.js`, ke_hoach.md).
- A4 (khối gập ở trang món Kho, dùng lại FormThongTinMon, gỡ form ở Giá bán, chỉ xem khi không quyền, "Lưu món trước"): `client/src/pages/Kho/ThongTinKhach.jsx`,
  `client/src/pages/Kho/SanPham.jsx:275`, `client/src/pages/CaiDat/NhomGiaBan.jsx:87`; ca D1–D8, T7a–c (`thu_KHOTOPPINGHIEN1`).
- A5 (đỏ trước + đột biến; npm test, --day-du, /ra-soat, cổng; dist): `bang_chung_do.txt` (7 bài đỏ trên gốc, SỐ CA); 50/50 BẮT; `npm test -- --day-du`
  PASS 195 · FAIL 0; /ra-soat 3 lần (chép nguyên ở trên) + vòng sửa cuối; `✓ CỔNG CHẠY ĐẠT`; dist dựng lại ở db2d3ae2, "dist đã commit KHỚP".
- A6 (thư trả App KH): `viec/THONG-TIN-MON-1/TRA_LOI_APPKH.md`.
- A7 (thao tác thử tay trên điện thoại): ba thao tác dưới đây.

## A7 — thử tay trên điện thoại (chủ quán)
1. Kho › Thiết lập › Món & công thức › chọn một món → bấm "Thông tin cho khách (App) ▸" → gõ vài dòng vào "Giới thiệu dài" (có xuống dòng) và dán
   một link YouTube → bấm "Lưu thông tin món" → gập rồi mở lại khối: chữ và link vẫn còn, xuống dòng giữ nguyên. Mở App khách xem món đó: thấy giới thiệu.
2. Ở khối đó dán link không phải YouTube (vd `https://facebook.com/abc`) → Lưu → máy báo "Link video phải là link https của YouTube…", thông tin cũ không đổi.
   Gõ thử vài chữ rồi gập khối KHÔNG bấm Lưu → chữ mất, không có hộp hỏi (đã ghi Phát hiện — bạn xem có cần cảnh báo không).
3. Bấm "Thêm món" → khối báo "Lưu món trước". Mở Kho › Thiết lập › Giá bán → chỉ còn một dòng chỉ đường, không còn ô nhập thông tin món.

## Báo cáo 7 mục
```
VIỆC:        THONG-TIN-MON-1 — thông tin món cho khách: giới thiệu dài + link YouTube, một chỗ nhập ở Kho
ĐÃ SỬA:      server/nang_cap/073_gioi_thieu_youtube.js — thêm cột gioi_thieu, youtube (themCot tự sao lưu)
             server/utils/thongTinMon.js:18 linkYoutube (https, tên máy đúng bằng 4 tên, không userinfo/cổng/khoảng trắng/gạch ngược, lưu u.href);
               :47 đổi \r\n,\r → \n cho mọi ô chữ, đếm độ dài trên chuỗi được lưu; GIOI_HAN + COT_THONG_TIN + docThongTin thêm hai trường
             server/routes/products.js:245 YOUTUBE_SAI; :454 GET /:id/thong-tin (đăng nhập, trả khoá món + 7 trường)
             server/routes/kh/index.js:66 /menu thêm gioi_thieu, youtube; HOP_DONG_API_KH.md v42
             client/src/components/ThongTinMon.jsx (2 ô mới, chiXem, onXong), client/src/pages/Kho/ThongTinKhach.jsx (khối mới),
               SanPham.jsx:275, NhomGiaBan.jsx:87 (gỡ form → dòng chỉ đường), utils/api.js:460, utils/thongTinMon.js; client/dist dựng lại
BÀI THỬ:     cong_cu/thu_THONGTINMON1.js: chạy trên bản chưa vá → ĐỎ 3 đạt · 71 hỏng (A1 thiếu cột, B YEU_CAU_KHONG_HOP_LE, B11 404,
             C5 PHIEN_BAN 40, D-form sập, D4 thiếu tệp…); sau khi vá → XANH 87 · 0. 6 bài cũ sửa (danh sách trắng /menu, cột, khối giả T7) đỏ trên gốc,
             xanh sau vá. Đột biến 50 BẮT · 0 SỐNG (đối chứng 87 · 0). npm test -- --day-du PASS 195 · FAIL 0. ✓ CỔNG CHẠY ĐẠT.
ĐÃ RÀ K4:    grep "docThongTin" → 4 chỗ trả (products.js quầy, PUT, GET mới; kh/index.js) đều có hai trường; grep "FormThongTinMon" trong client →
             1 chỗ vẽ (ThongTinKhach.jsx, ca D6c); grep "ký tự lạ\|không ký tự thô\|chữ thường" → mọi câu về mã hoá đã đồng nhất;
             grep "thông tin ngắn\|Kho › Giá bán" → 2 chú thích đã sửa, 2 tên ca thu_NHUCAU1 cố ý giữ (cổng A11). Đường ghi nhu_cau thứ hai
             (CaiDat/NhuCau.jsx) và laLinkGoogle cùng khuôn: ngoài Phạm vi / ngoài mục tiêu → Phát hiện.
CHƯA KIỂM:   - Giao diện thật trên điện thoại 390 px / máy tính bảng, bàn phím với ô type="url" → A7.
             - App KH đọc và thoát ký tự trường youtube ra sao (dấu ' trong đường dẫn KHÔNG mã hoá — hợp đồng đã ghi App phải tự thoát).
             - Dữ liệu production: có món pos_products thiếu sx_product_type không (nếu có, Lưu ở khối trả 400). Món tạo ở Kho có khoá sx.
             - Bước 073 trên Turso thật: chỉ chạy trên kho thử (libsql tệp) qua bài A1–A4.
             - Màn đếm link trên chuỗi gõ, máy chủ đếm dạng chuẩn: link 301 ký tự có ":443" bị nút khoá oan; link dạng chuẩn > 300 thì máy chủ báo QUA_DAI.
             - Chữ đang gõ trong khối mất khi gập / lui mà chưa bấm "Lưu thông tin món" (không hộp hỏi).
GIT:         e8d5168a THONG-TIN-MON-1: trạng thái — soát lần 3 chép nguyên, vòng sửa cuối, phát hiện
             f014365b THONG-TIN-MON-1: bằng chứng đỏ + số ca sau vòng sửa 3 (87 ca, 50 đột biến bắt)
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 4 · BỎ 2 — chi tiết ở ## Bài học
```

## Bài học
1. **KHOÁ** — chuẩn hoá rồi mới kiểm giới hạn (link `new URL` → `href`): ca ranh giới phải dùng ký tự BỊ ĐỔI khi chuẩn hoá, hai chiều (thô qua / chuẩn
   vượt và ngược lại) + đột biến đảo thứ tự. Đã làm trong Phạm vi: B4c/B4d + VS-DEM-THO, B5b + BV-HREF. Lý do: soát 1 và 2 đều bắt cùng một lỗ.
2. **KHOÁ** — mỗi vế của phép chặn ở máy chủ một ca + một đột biến (userinfo: ca chỉ tên + ca chỉ mật khẩu). Đã làm: B6 "chỉ mật khẩu" + BV-YT-PASSWORD.
   Lý do: ca "a:b@" làm hai vế cùng đúng, che vế password (khuôn VI-ME-1 đã có trong KHUON_LOI.md — lặp lại).
3. **NGUYÊN TẮC (K4)** — sửa một câu "lời hứa" ở hợp đồng / thư → grep CẢ chú thích code và chú thích bài thử tìm câu cùng nghĩa. Ví dụ: vòng sửa 2 sửa
   "ký tự lạ đã mã hoá" ở 2 tài liệu, sót `thongTinMon.js:15` và `thu_THONGTINMON1.js:57`. Đề xuất (ngoài Phạm vi): thêm một dòng vào bổ sung K4 của
   KHUON_LOI.md — gộp với dòng "Sửa / phủ định một câu tài liệu → grep CẢ FILE" để không tăng số mục.
4. **NGUYÊN TẮC (K1)** — trước khi ghi "ngoài Phạm vi — không sửa", đối chiếu mục Phạm vi của phiếu (soát 2: `cong_cu/thu_*.js` nằm trong Phạm vi);
   chọn không sửa thì ghi lý do thật (ở đây: cổng A11 với bài cũ xanh trên gốc). Đề xuất: một câu trong K1 KHUON_LOI.md.
5. **NGUYÊN TẮC (K3)** — khối cha giữ bản sao dữ liệu và nhận lại qua callback (`onXong`) → ca "lưu → đóng → mở lại thấy bản mới" + đột biến bỏ
   callback / bỏ một trường; bài thay con bằng bản giả thì callback không chạy → xanh oan (soát 1). Đề xuất: gộp vào dòng bổ sung K3 "bài thử một
   thành phần giao diện phải khoá nhánh vẽ".
6. **NGUYÊN TẮC (K1)** — con số dung lượng ghi rõ đơn vị (ký tự ≠ byte UTF-8) và mọi con số trong hồ sơ đo lại sau mỗi vòng sửa (soát 2 lỗi 4, soát 3
   lỗi 3). Lời dặn "cập nhật lại MỌI số" đã có (bổ sung 11.11) — chỉ thêm "ghi đơn vị".
7. **BỎ** — 4 neo đột biến lạc sau khi đổi `return false`→`null`, `const`→`let`: bộ `dot_bien.py` đã báo HỎNG "khớp 0 lần" đúng như thiết kế, không lọt.
8. **BỎ** — người gác chặn nhiều lần trong việc này (B-PHANTICH gộp heredoc + chạy script, B-CD-VITRI, GIT-TUYCHON `git -C`, B-MANOI mã viết thẳng nhắc file bảo vệ,
   B-BIMAT-CHU): đều đúng luật đã ghi, sửa bằng tách lệnh / dùng Edit; không cần luật mới.
- Dọn (11.3): không đề xuất xoá lời dặn nào lần này.

HEAD ĐÃ KIỂM: e8d5168a

## Chat POS bàn 48 — ghép main + gộp
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 3c693ecf
