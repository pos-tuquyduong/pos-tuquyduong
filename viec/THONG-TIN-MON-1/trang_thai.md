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

## Chỗ vá → đột biến (viec/THONG-TIN-MON-1/dot_bien.py — 48 BẮT / 48; vòng sửa 1 thêm BV-HREF · BV-ONXONG-KHOI · BV-ONXONG-TRUONG; vòng sửa 2 thêm VS-DEM-THO · VS-CRLF-CHI-GT · BV-GET-CHON-KHOA)
| Chỗ vá | Đột biến |
|---|---|
| server/nang_cap/073_gioi_thieu_youtube.js | BV-073-YOUTUBE · VS-073-BO-THEMCOT |
| server/utils/thongTinMon.js — kiểm link | BV-YOUTUBE · VS-YT-HTTP · VS-YT-DAU-TEN-MIEN · VS-YT-DUOI-TEN-MIEN · BV-YT-USERINFO · BV-YT-CONG · BV-YT-KHOANG-TRANG · BV-YT-GACH-NGUOC · VS-YT-KHONG-CAT · BV-HREF |
| server/utils/thongTinMon.js — độ dài / xuống dòng | VS-DEM-NGUONG · VS-DEM-LENGTH · VS-DEM-THO · VS-TRAN-2001 · VS-TRAN-YT-301 · BV-CRLF · VS-CRLF-CHI-GT · VS-CRLF-CHI-RN |
| server/utils/thongTinMon.js — docThongTin / COT_THONG_TIN | BV-DOC · BV-COT-THONG-TIN |
| server/routes/products.js — GET /:id/thong-tin | BV-GET-DOC · BV-GET-CHON-KHOA · VS-GET-CAN-QUYEN · BV-GET-DANG-NHAP |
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
- `cong_cu/thu_NHUCAU1.js:234` và `:641` tên ca còn ghi "Kho › Giá bán" — chỗ nhập nay ở Kho › Thiết lập › Món & công thức. File NẰM TRONG Phạm vi
  (`cong_cu/thu_*.js` — soát lần 2 sửa lại nhận định cũ), nhưng CỐ Ý không sửa: đổi chữ tên ca làm bài cũ thành "bài sửa" mà vẫn XANH trên gốc → cổng
  A11 đỏ (`tu_chay/cong.js:294`, `:314`) trừ khi phiếu có `## Bài thử cũ sửa` — máy không sửa phiếu. Chỉ là chữ trong tên ca, hành vi đúng; sửa ở lần chạm sau.
- `server/routes/products.js:12` import `COT_THONG_TIN` không dùng — có từ trước việc này (gốc af91d90 dòng 12); dọn ở lần chạm sau.
- `server/utils/danhGia.js:25` `laLinkGoogle` cùng khuôn: kiểm bằng `new URL` nhưng lưu chuỗi thô — nên lưu `u.href` như việc này.
