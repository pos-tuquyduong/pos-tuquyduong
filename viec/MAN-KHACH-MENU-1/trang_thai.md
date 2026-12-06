# Trạng thái MAN-KHACH-MENU-1

## Bước 1 — đối chiếu bản chụp (03.12.2026)
- Nhánh `viec/MAN-KHACH-MENU-1`; `git fetch origin viec/MAN-KHACH-MENU-1`: HEAD = FETCH_HEAD = `58fefef` (bằng nhau, không cần kéo).
- `git log --oneline -3` lúc mở:
  - `58fefef PHIEU: MAN-KHACH-MENU-1 — chu quan 03.12 07:22 (dong y / trien khai hang muc dang cho) — chat ban 45`
  - `d5717a1 Merge pull request #134 from pos-tuquyduong/viec/KHO-SUA-LOAT-1`
  - `b88fead KHO-SUA-LOAT-1: chat ban 45 soat lan cuoi, HEAD DA KIEM 1a5a288b`
- Có commit `PHIEU: MAN-KHACH-MENU-1`. Kho mở ở dạng nông (shallow): ba bài (thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1) đỏ vì `git log` không thấy mốc cũ; sau `git fetch --unshallow` xanh — không liên quan việc này.
- Không dùng agent phụ soát kế hoạch (việc nhỏ, 3 file); hai lần `/ra-soat` ở bước 8 là soát độc lập.

## Ghi chú
- Phiếu A2 ghi "giữ bộ màu quán" — nền màn khách vẫn là nền tối cũ của `.mk` (ManThu / ghép máy dùng chung, Cấm đổi); ô món dùng `--kem`, `--dat-nhat`, `--do`, `--chu`, tiêu đề `--vang`.
- Người gác buộc: commit bài thử TRƯỚC khi chạy (file chứa chữ khoá `JWT_SECRET`, luật B-BIMAT-CHU); mỗi lệnh chạy script đứng một mình. Không phải sự cố.
- Một lần `thu_gia_lap.js` đỏ ở phép "data/ không đổi (pos_thu.db)" trong một lượt `npm test -- --day-du` (có ai ghi `data/pos_thu.db` giữa lượt, mtime lệch); chạy riêng `node cong_cu/thu_gia_lap.js` → 179 đạt · 0 hỏng, chạy lại cả bộ → 160 / 0. CHƯA RÕ ai ghi file đó lần đỏ (không do việc này: không đụng `data/`, không tạo tiến trình ghi). Ghi lại, không nới ngưỡng.

## Kế hoạch / chỗ vá → đột biến (cổng A17, A18)
Đột biến chạy bằng `python3 viec/MAN-KHACH-MENU-1/dot_bien.py` (đối chứng XANH 43 ca, **38/38 BẮT · SỐNG 0 · HỎNG 0 · LẠC 0**).

| Chỗ vá | Đột biến |
|---|---|
| manKhach.js layMenu — `nhom` = TÊN từ `pos_nhom_mon` | `BV-TEN-NHOM`, `VS-NHOM-LA-LO-MA` |
| layMenu — `anh` từ docAnhMon | `BV-ANH` |
| noiDung — bỏ topping (kể cả bán riêng) | `BV-BO-TOPPING`, `VS-TOPPING-BAN-RIENG` |
| noiDung — ẩn món hết hàng | `BV-AN-HET`, `VS-HET-CA-NULL`, `VS-AN-HET-O-LAY-MENU` (Giờ vàng vẫn kể món hết) |
| layMenu — thứ tự theo nhóm như quầy (thu_tu, sort_order) | `BV-THU-TU`, `VS-THU-TU-MA-LA-DAU`, `BV-THU-TU-SQL`, `VS-SAP-THEO-TEN` |
| noiDung — chỉ 4 trường | `VS-LO-TRUONG` |
| chiaTrang.js — 8 món / trang, mỗi trang một nhóm | `BV-CHIA-12`, `VS-CHIA-9`, `VS-TRON-NHOM` |
| TrangRanh.jsx — nhánh vẽ lưới, ảnh, chữ cái đầu, tiêu đề, key | `VS-VE-NULL`, `BV-ANH-IMG`, `VS-ANH-DE-LUON`, `VS-ANH-KHONG-LUOI`, `VS-BO-ONERROR`, `VS-CHU-CAI-RONG`, `VS-CHU-CAI-THO`, `VS-CHU-CAI-KHONG-TRIM`, `VS-TIEU-DE-CUNG`, `VS-TIEU-DE-KHONG-DU-PHONG`, `BV-BANG-TEN-NHOM`, `VS-KEY-CHI-SO`, `VS-KEY-CHI-TEN`, `VS-KEY-KEM-CHI-SO`, `BV-LOP-TRANG-MENU` |
| manKhach.css — lưới 4×2 / 2×4, object-fit, màu, khung đều | `VS-LUOI-NGANG-3`, `BV-LUOI-DOC`, `VS-OBJECT-FIT`, `VS-HEX-MOI`, `VS-HEX-TIEU-DE`, `BV-MIN-HEIGHT-TEN`, `VS-LINE-CLAMP-9` |

Tên đủ 38: BV-TEN-NHOM · VS-NHOM-LA-LO-MA · BV-ANH · BV-BO-TOPPING · VS-TOPPING-BAN-RIENG · BV-AN-HET · VS-HET-CA-NULL · VS-AN-HET-O-LAY-MENU · BV-THU-TU · VS-THU-TU-MA-LA-DAU · VS-LO-TRUONG · BV-CHIA-12 · VS-CHIA-9 · VS-TRON-NHOM · VS-VE-NULL · BV-ANH-IMG · VS-ANH-DE-LUON · VS-ANH-KHONG-LUOI · VS-BO-ONERROR · VS-CHU-CAI-RONG · VS-TIEU-DE-CUNG · VS-TIEU-DE-KHONG-DU-PHONG · BV-BANG-TEN-NHOM · BV-THU-TU-SQL · VS-KEY-CHI-SO · VS-KEY-CHI-TEN · VS-HEX-TIEU-DE · BV-LOP-TRANG-MENU · BV-MIN-HEIGHT-TEN · VS-LINE-CLAMP-9 · VS-KEY-KEM-CHI-SO · VS-SAP-THEO-TEN · VS-CHU-CAI-THO · VS-CHU-CAI-KHONG-TRIM · VS-LUOI-NGANG-3 · BV-LUOI-DOC · VS-OBJECT-FIT · VS-HEX-MOI.

Bài cũ đổi theo hành vi chủ quán duyệt (LUAT §6.8 — bản mới ĐỎ trên code gốc, xanh trên code mới, có `SỐ CA` ở `bang_chung_do.txt`): `thu_MANKHACH1.js` C2 (món hết ẩn hẳn), `thu_KHO3a.js` B3b (màn khách ẩn món khi phiên khác giữ chai cuối), `thu_NHOMMON1.js` Q3b (`nhom` là tên, không còn mã). Không có mục `## Bài thử cũ sửa`.

## Vòng sửa
- Vòng sửa 1 (soát lần 1 — 5 lỗi nhẹ): ca M8b đảo `thu_tu` so với `id` + `BV-THU-TU-SQL`; key ô món theo `tên|ảnh` (cờ `hong` không dính theo vị trí) + S6; sửa Q3b `thu_NHOMMON1`; S4 phủ cả `.mk-trang-menu`; S7 khoá khung đều.
- Vòng sửa 2 (soát lần 2 — 3 chỗ khoá lọt + hồ sơ): `sort_order` trong nhóm khác thứ tự tên + `VS-SAP-THEO-TEN`; S6 cấm chỉ số trong biểu thức key + `VS-KEY-KEM-CHI-SO`; ca V4b chữ cái đầu (tên thường / khoảng trắng đầu) + `VS-CHU-CAI-THO`, `VS-CHU-CAI-KHONG-TRIM`; ca U/V không còn bị bỏ qua khi không dựng được (SỐ CA gốc = bản vá = 43); ghi hồ sơ này.

## Soát độc lập — lần 1 (nguyên văn báo cáo)
```
KHÔNG ĐẠT (chỉ lỗi NHẸ — không đụng tiền / điểm / ví / bảo mật / ngoài Phạm vi). Đúng luật §6.5 LUAT_XAY_APP: đáng làm vòng sửa nhỏ.
Đã chạy tự kiểm: thu_MANKHACHMENU1 39 đạt · 0 hỏng; dot_bien 27/27 BẮT, đối chứng XANH; --day-du PASS 160 · FAIL 0 · CẢNH BÁO 1; thu_NHOMMON1 50 đạt.
LỖI TÌM ĐƯỢC:
1. thu_MANKHACHMENU1.js:125 (M8) + manKhach.js:114 — Thứ tự theo nhóm không được khoá thật: đột biến `ORDER BY thu_tu, id` → `ORDER BY id` SỐNG (dữ liệu thử có thu_tu trùng thứ tự id). Cần ca đổi thu_tu ngược với id + đột biến bỏ thu_tu. — K3.
2. TrangRanh.jsx:14–24 (OMon), dòng 47 (key={j}) — Cờ `hong` gắn theo số thứ tự ô, không theo món; trang số giây dài thì ảnh lỗi tạm thời kẹt ở chữ cái đầu; danh sách đổi thì ô j mang món khác vẫn kẹt hong=true. Cách gọn: key={m.ten + (m.anh || '')}. — K3/K7.
3. thu_NHOMMON1.js:267 (Q3b) — Tên ca và điều kiện còn ghi "nhom giữ là mã"; sau vá nhom là TÊN, ca vẫn xanh chỉ vì bước 035 tạo nhóm với ten = mã cho mã lạ. — K1/K4.
4. thu_MANKHACHMENU1.js:211,214 (S4) — bộ lọc `luat` chỉ lấy dòng `.mk-mon` / `.mk-luoi`; `.mk-trang-menu .mk-to { color }` ngoài; đột biến #f59e0b SỐNG. — K3.
5. Đột biến cách điệu SỐNG: bỏ lớp mk-trang-menu; bỏ min-height 2.4em; line-clamp 2 → 9. Khung đều chỉ canh bằng mắt qua chup.js (không nằm trong npm test). — K3 (nhẹ).
NGHI NGỜ: manKhach.js:111–113 truy vấn riêng pos_nhom_mon dù layMenuQuay có nhom_ten / nhom_thu_tu (nhưng nhom_ten rơi về mã khi nhóm lạ nên dùng lại sẽ lộ mã); layMenu trả het / la_topping / hang chỉ nội bộ (noiDung cắt còn 4 khoá, M1 khoá); ảnh lazy mount mới mỗi trang; chữ "đọc từ 1,5 m" không có bằng chứng máy; CẢNH BÁO 1 của --day-du chưa rõ.
NGHIỆM THU: 6/8 có bằng chứng · A7 và A8 chờ (đúng ghi chú). A1: M0–M9, K1–K4, A4a (thứ tự nhóm chưa khoá đủ, lỗi 1). A2: V1–V5, S3, S4 một phần + ảnh chụp ngang / dọc. A3: S1, V6, S5; diff không đụng ManChay / ManThu / MaGhep / index.jsx; HOP_DONG_API_KH.md không đổi. A4: A4a, V8, U5, S2, chup.js. A5: bang_chung_do.txt + dot_bien 27/27. A6: hai ảnh png + chup.js.
K4: grep TEN_NHOM|MON_MOI_TRANG|mk-menu|mk-het|mk-ten-het|\.het khắp server, client/src, cong_cu → không còn chỗ dùng hành vi cũ; mk-dong còn dùng ở ManThu.jsx:26–33. thu_TOPPING1 T46/T46b, thu_VIME1 vẫn đúng.
K5: tồn null chỉ với món chưa công thức / cho bán thiếu (het=false); món chưa nhóm (M3), chưa ảnh (V4), kho ảnh hỏng (A4a), nhóm tắt ở quầy lọc sẵn trong menuQuay (Q3a), Giờ vàng (K3), dungHien vẫn dùng danh sách rộng.
Bảo mật: noiDung chỉ trả {ten, gia, nhom, anh}; đường ảnh công khai đúng comment; không đụng /api/kh.
P1: dist khớp src (--day-du xanh; dist có mk-luoi, mk-mon-*, loading lazy; không còn mk-menu / mk-het). Phạm vi: mọi file đổi nằm trong Phạm vi.
CHƯA SOÁT ĐƯỢC: hành vi thật trên máy tính bảng (cỡ chữ 1,5 m, độ trễ ảnh); dựng lại client để so băm dist (hook chặn npx); cong.js chay.
BÀI HỌC: KHOÁ — bài "thứ tự theo X" phải có ca X đảo ngược thứ tự tạo kèm đột biến bỏ ORDER BY phụ; bộ lọc dòng CSS phải theo MỌI dòng CSS mới; trạng thái giao diện gắn theo định danh món. NGUYÊN TẮC — đổi nghĩa một trường (nhom: mã → tên) thì grep mọi bài khẳng định nghĩa cũ (thu_NHOMMON1 Q3b).
```

## Soát độc lập — lần 2 (nguyên văn báo cáo)
```
KHÔNG ĐẠT — chỉ còn lỗi NHẸ (không đụng tiền, điểm, ví hay bảo mật; không lộ trường; không ngoài Phạm vi). Cả 5 sửa chữa của vòng 1 đều có thật và đều khoá được lỗi cũ, nhưng 3 chỗ khoá còn lọt đột biến (K3) và hồ sơ trang_thai.md chưa đủ để cổng chạy.
Đã chạy: thu_MANKHACHMENU1 42 đạt · 0 hỏng; thu_NHOMMON1 50 đạt · 0 hỏng; dot_bien đối chứng XANH, 34/34 BẮT. Không chạy npm test / kiem_tra_truoc_khi_giao.
LỖI TÌM ĐƯỢC:
1. thu_MANKHACHMENU1.js S6 — K3, khoá sửa chữa (2) lọt: S6 chỉ dò regex key={`…m.ten…m.anh…`}; đột biến key={`${m.ten}|${m.anh || ''}|${j}`} với map((m, j) SỐNG. Cần regex cấm j / index trong biểu thức key.
2. thu_MANKHACHMENU1.js M8 — K3, "trong nhóm theo sort_order" chưa khoá: đột biến .sort((a,b)=>a.hang-b.hang || a.ten.localeCompare(b.ten,'vi')) SỐNG vì hai món Nước ép sort_order 10 / 20 tình cờ đúng thứ tự chữ cái. Cần cặp món cùng nhóm có sort_order đảo so với thứ tự tên.
3. thu_MANKHACHMENU1.js V4 — K3, chuCaiDau (TrangRanh.jsx:11) gần như không khoá: đột biến `String(ten)[0] || ''` SỐNG vì ca duy nhất kiểm chữ "N" vốn đã viết hoa.
4. trang_thai.md — hồ sơ thiếu, cổng sẽ ĐỎ: không ghi tên đột biến (A17), chưa có dòng cuối "HEAD ĐÃ KIỂM: <SHA>" (A19), chưa có ## Bài học / ## Phát hiện / SỐ CA / kết quả npm test, --day-du, cong.js.
5. K3 nhẹ (cảnh báo A16): thu_MANKHACHMENU1.js bỏ cả khối ca khi if (cc) / if (ve) không dựng được → SỐ CA gốc 34, head 42 (tiền lệ thu_GIAODIEN4b.js:155 giữ số ca không đổi).
Kiểm từng sửa chữa vòng 1: (1) M8b + BV-THU-TU-SQL khoá đúng; (2) key theo tên|ảnh — dist đúng, S6 yếu (lỗi 1); (3) Q3b đặt tên 'Đặc biệt' khoá được `nhom: p.category`; (4) S4 phủ .mk-trang-menu — VS-HEX-TIEU-DE bị bắt; (5) S7 — BV-LOP-TRANG-MENU, BV-MIN-HEIGHT-TEN, VS-LINE-CLAMP-9 bị bắt.
NGHI NGỜ (không chặn): manKhach.js:112-114 tự truy vấn lại pos_nhom_mon trong khi menuQuay trả sẵn nhom_ten / nhom_thu_tu (nhom_ten rơi về mã khi mã lạ nên dùng lại sẽ lộ mã) — thừa một truy vấn nhỏ mỗi lần dungHien; hai nhóm cùng TÊN (cột ten không UNIQUE) bị chiaTrang gộp một trang; hai món cùng tên + cùng anh null trong một trang trùng key (tên món bán được chặn trùng ở kho/mon.js:27); chuCaiDau không chuẩn hoá NFC; chup.js dùng playwright ngoài kho; nhiều nhóm làm vòng menu dài hơn (đúng ý phiếu); không có bài tự động nào bấm được onError của ảnh (A4 dựa S2 + chup.js tay).
K4 / K5 / K1 / bảo mật / P1 / Phạm vi / code chết: không phát hiện lỗi (chi tiết như lần 1; dist có key theo tên|ảnh, const e9=8, mk-trang mk-trang-menu, min-height 2.4em, line-clamp 2).
NGHIỆM THU: 6/8 · A7 chờ, A8 chờ chủ quán. A1–A6 ĐẠT (A4 một phần: ảnh lỗi chỉ khoá bằng S2 + chup.js chạy tay). SỐ CA 43 / 53 / 146 / 50 (42 và 50 người soát đã đối chiếu; 53 và 146 chưa chạy lại).
CHƯA SOÁT ĐƯỢC: thu_KHO3a / thu_MANKHACH1 (nặng); --day-du; dựng lại client; chup.js (ghi đè ảnh); cong.js chay; hành vi trên máy tính bảng / trình duyệt thật.
BÀI HỌC: KHOÁ 3 — (a) bài UI chỉ dò regex cho key phải cấm tường minh chỉ số; (b) ca thứ tự "trong nhóm theo sort_order" phải dùng dữ liệu sort_order ≠ thứ tự tên; (c) hàm chữ cái đầu cần ca tên viết thường, khoảng trắng đầu, emoji. NGUYÊN TẮC 1 — hàm thuần dựng-bằng-esbuild: giữ số ca cố định cả khi không dựng được. BỎ 0.
```
Phản hồi vòng sửa 2: lỗi 1–3 đã khoá (S6 cấm chỉ số, M8 với sort_order đảo, V4b); lỗi 5 đã sửa (số ca gốc = 43); lỗi 4 là mục này. Emoji (c) chưa có ca — ghi Phát hiện.

## Phát hiện (ngoài Phạm vi / nhẹ — KHÔNG sửa)
- `manKhach.js` layMenu tự truy vấn `pos_nhom_mon` (một truy vấn nhỏ mỗi lần màn khách làm mới và mỗi lần quầy báo phiên): giữ vì `menuQuay().nhom_ten` rơi về MÃ khi nhóm lạ (products.js:65) — nếu sau này `layMenuQuay` trả cờ "có dòng nhóm" thì dùng lại được, bỏ truy vấn riêng.
- Hai nhóm cùng TÊN (cột `pos_nhom_mon.ten` không UNIQUE; đường tạo/sửa đã chặn trùng ở products.js `tenNhomTrung`) sẽ gộp một trang — chỉ ảnh hưởng dữ liệu cũ nhập tay.
- `chuCaiDau` không chuẩn hoá NFC; chưa có ca emoji / chữ ghép — nhẹ.
- Ảnh lỗi (`onError`) chỉ kiểm bằng `chup.js` chạy tay + regex S2: bộ kiểm không có DOM (không jsdom) — nếu sau này kho có trình duyệt không đầu trong `npm test` thì đưa ca bấm `onError` vào bài.
- Nhiều nhóm → vòng menu dài hơn (mỗi nhóm một trang, mỗi trang đủ số giây `man_khach_trang`): đúng đề xuất chat 44, báo chủ quán biết để chỉnh số giây nếu thấy lâu.
- `thu_gia_lap.js` "gần hạn" (CẢNH BÁO 1 của bộ kiểm, có từ trước việc này, 73 s) — báo chủ quán, không nới hạn.

## Kết quả kiểm (HEAD sau vòng sửa 2, trước khi ghi hồ sơ cuối)
- `node cong_cu/thu_MANKHACHMENU1.js` → 43 đạt · 0 hỏng · `node cong_cu/thu_NHOMMON1.js` → 50 đạt · `thu_KHO3a.js` 146 đạt · `thu_MANKHACH1.js` 53 ca (đạt hết khi chạy trong `npm test`).
- `dot_bien.py` → 38/38 BẮT. `chup.js` → ngang 1.280×720: 8 ô, 4 cột × 2 hàng, không tràn; dọc 720×1.280: 8 ô, 2 × 4, không tràn; ô ảnh 404 rơi về chữ cái đầu (ảnh: `chup_ngang_1280x720.png`, `chup_doc_720x1280.png`).

## Bài học
Sự cố của việc này: (a) soát 1 bắt 5 chỗ khoá lọt (thứ tự nhóm dữ liệu thử trùng id; key theo vị trí; Q3b còn khẳng định "nhom là mã"; S4 lọc thiếu dòng CSS; khung đều chỉ canh bằng mắt); (b) soát 2 bắt 3 chỗ khoá lọt tiếp (S6 cho phép chỉ số kèm tên, sort_order trùng thứ tự tên, chữ cái đầu chỉ có ca tên đã hoa) + số ca gốc ≠ bản vá; (c) người gác buộc commit bài thử trước khi chạy (file có cụm chữ khoá của bài thử, luật B-BIMAT-CHU) và tách lệnh; (d) kho nông làm 3 bài đỏ oan; (e) một lần `thu_gia_lap` đỏ phép "data/ không đổi", chạy lại xanh.
- **KHOÁ** (đã làm trong Phạm vi, có ca đỏ trước): M8 / M8b dùng dữ liệu `thu_tu` đảo `id` và `sort_order` đảo thứ tự tên (+ `BV-THU-TU-SQL`, `VS-SAP-THEO-TEN`); S6 cấm chỉ số trong biểu thức key (+ `VS-KEY-KEM-CHI-SO`); V4b chữ cái đầu (+ `VS-CHU-CAI-THO`, `VS-CHU-CAI-KHONG-TRIM`); S4 phủ MỌI dòng CSS mới của việc, S7 khoá khung đều; ca U / V không biến mất khi không dựng được (stub → đỏ, SỐ CA gốc = bản vá = 43); sửa Q3b / C2 / B3b theo hành vi mới.
- **NGUYÊN TẮC** (đề xuất cho `KHUON_LOI.md`, ngoài Phạm vi — chat soát duyệt): (1) K3 — ca "thứ tự theo X" phải có dữ liệu thử mà thứ tự X ĐẢO thứ tự tạo (id) và thứ tự chữ cái; ca "chữ cái đầu / định dạng chữ" phải có tên viết thường, khoảng trắng đầu; (2) K4 — đổi NGHĨA một trường (`nhom`: mã → tên) thì grep MỌI bài thử khẳng định nghĩa cũ và sửa tên ca cùng lúc dù ca vẫn xanh (Q3b xanh oan vì bước 035 đặt tên = mã); (3) K3 — bài UI dựng bằng esbuild + render tĩnh không thấy `key` / sự kiện: key khoá bằng regex CẤM chỉ số, sự kiện (`onError`) ghi CHƯA KIỂM TỰ ĐỘNG hoặc kiểm bằng trình duyệt không đầu.
- **BỎ**: kho nông làm 3 bài đỏ oan (môi trường, hết sau `git fetch --unshallow`); lần `thu_gia_lap` đỏ một lần (không lặp lại, không do việc này).
- Dọn `KHUON_LOI.md` / `CLAUDE.md`: không đề xuất xoá lời dặn nào lần này.

## Báo cáo 7 mục
```
VIỆC:        MAN-KHACH-MENU-1 — Màn khách lúc rảnh: trang "Thực đơn" đẹp, có ảnh món; sửa lỗi chân màn in mã nhóm; bỏ topping, ẩn món hết hàng
ĐÃ SỬA:      server/utils/manKhach.js (layMenu: nhom = TÊN từ pos_nhom_mon, anh từ docAnhMon, xếp theo thứ tự nhóm; noiDung: menu chỉ ten · gia · nhom · anh, bỏ topping + món hết hàng, Giờ vàng giữ nguyên) ·
             client/src/pages/ManKhach/chiaTrang.js (MỚI: 8 món / trang, mỗi trang một nhóm) · TrangRanh.jsx (lưới ô món OMon: ảnh lười, ảnh lỗi / chưa có → chữ cái đầu; bỏ TEN_NHOM) ·
             manKhach.css (lưới 4×2 ngang / 2×4 dọc, biến màu quán, khung đều) · client/dist (build lại) ·
             cong_cu/thu_MANKHACHMENU1.js (MỚI, 43 ca) + kiem_tra_truoc_khi_giao.js (thêm 1 dòng chayBaiThat) · sửa theo hành vi mới: thu_MANKHACH1 C2, thu_KHO3a B3b, thu_NHOMMON1 Q3b
BÀI THỬ:     chạy trên bản chưa vá (cây gốc 58fefef) → ĐỎ: thu_MANKHACHMENU1 11 đạt · 32 hỏng (M1–M6, M8, M8b, M9, A4a, U0–U8, V1–V7, S1–S4, S6, S7); thu_MANKHACH1 C2; thu_KHO3a B3b; thu_NHOMMON1 Q3b.
             Sau khi vá → XANH: 43 / 53 / 146 / 50 ca; đột biến 38/38 BẮT (đối chứng xanh); npm test -- --day-du PASS 160 · FAIL 0; node tu_chay/cong.js chay → ✓ CỔNG CHẠY ĐẠT.
ĐÃ RÀ K4:    grep "TEN_NHOM|MON_MOI_TRANG|mk-menu|mk-het|mk-ten-het|\.het" trong server/, client/src, cong_cu/ → không còn chỗ dùng hành vi cũ (mk-dong còn dùng ở ManThu.jsx là đúng); layMenu có 2 chỗ gọi (dungHien, noiDung) — dungHien và Giờ vàng vẫn dùng danh sách rộng, T46/T46b (thu_TOPPING1) và thu_VIME1 vẫn xanh; bài khác khẳng định `nhom` là mã: thu_NHOMMON1 Q3b → đã sửa (1 chỗ).
CHƯA KIỂM:   (1) hành vi trên máy tính bảng / trình duyệt thật, cỡ chữ đọc từ 1,5 m, độ trễ tải ảnh — chỉ có ảnh chụp 1.280×720 và 720×1.280 bằng Chromium; (2) sự kiện `onError` của ảnh: bộ kiểm không có DOM — chỉ kiểm regex (S2) và `chup.js` chạy tay (không nằm trong npm test); khung đều chỉ khoá bằng CSS (S7), không đo pixel trong bộ kiểm; (3) A8 thử tay của chủ quán; (4) một lần thu_gia_lap đỏ "data/ không đổi" không rõ nguyên nhân (chạy lại xanh); (5) CẢNH BÁO 1 của bộ kiểm (có từ trước, nghi là bài gần hạn) — chưa xác nhận; (6) emoji / chữ ghép NFC ở chữ cái đầu.
GIT:         7e259b74 hồ sơ trang_thai (đã đẩy lên origin/viec/MAN-KHACH-MENU-1) · 076838b3 vòng sửa 2 — HEAD ĐÃ KIỂM ở dòng cuối file
BÀI HỌC:     KHOÁ 5 · NGUYÊN TẮC 3 (đề xuất, ngoài Phạm vi) · BỎ 2 — chi tiết ở ## Bài học phía trên
```

### Đếm nghiệm thu (mỗi mục một dòng, kèm bằng chứng)
- A1 máy chủ: `thu_MANKHACHMENU1.js` M0–M9, M8b, K1–K4, A4a (nhóm = tên · anh · bỏ topping · bỏ món hết · thứ tự · đúng 4 trường) + đột biến BV-TEN-NHOM … VS-LO-TRUONG.
- A2 trang Thực đơn: V1–V5, V7, V9, U1–U4, S3, S4, S7 + `chup.js` 8 ô ngang 4×2 / dọc 2×4, ảnh `chup_*.png`; "đọc từ 1,5 m": CHƯA KIỂM bằng máy (cỡ chữ clamp 3,6–4 vmin, xem ảnh chụp).
- A3: S1 (hết TEN_NHOM), V6 (chân màn không mã), S5 (ManChay/ManThu giữ nguyên), U7–U8 (trang khác giữ nguyên); `git diff` không đụng ManChay / ManThu / MaGhep / index.jsx.
- A4: A4a (kho ảnh hỏng → 200, anh null), V4 (ô chưa ảnh), V8 + U5 (không món → bỏ trang), S2 + `chup.js` (404 → chữ "T").
- A5: `bang_chung_do.txt` (đỏ trên 58fefef, SỐ CA 43 / 53 / 146 / 50), 38/38 đột biến.
- A6: `chup_ngang_1280x720.png`, `chup_doc_720x1280.png`, `chup.js` (không tràn, 8 ô).
- A7: `npm test -- --day-du` PASS 160 · FAIL 0; `/ra-soat` hai lần (nguyên văn ở trên); `node tu_chay/cong.js chay` ✓ CỔNG CHẠY ĐẠT.
- A8: chờ chủ quán thử tay trên máy — (1) mở Màn khách lúc không có đơn → trang Thực đơn có ảnh, 8 món / trang, tiêu đề là tên nhóm; (2) đặt một món "hết hàng" → món biến khỏi thực đơn ở lượt làm mới sau (≤ 1 phút).

✓ CỔNG CHẠY ĐẠT
HEAD ĐÃ KIỂM: 7e259b74

## Chat bàn 45 soát lần cuối (03.12.2026 11:05)
- Nhánh đứng trên main d5717a18 — không cần ghép; ghép thử với viec/BUOC-KHOA-1 (PR #136) êm (kiem_tra_truoc_khi_giao.js khác dòng).
- Đọc diff manKhach.js: layMenu đổi mã nhóm → TÊN (pos_nhom_mon), xếp theo thu_tu nhóm, thêm `anh` (products.js:60 anhMon), noiDung trả thực đơn BỎ topping + món hết
  (menu rộng giữ cho tên món Giờ vàng). Trả ra đúng 4 trường { ten, gia, nhom, anh } — không giá vốn / tồn. Đúng phiếu A1–A4.
- Xem ảnh chụp chup_ngang_1280x720.png: lưới 4×2, tiêu đề "Nước ép", khung đều; món không ảnh → nền kem + chữ cái đầu; tên dài cắt "…" hai dòng.
- Trên head: SỐ CA khớp — KHO3a 146 · MANKHACH1 53 · MANKHACHMENU1 43 · NHOMMON1 50; dist build khớp bản commit. `--day-du` PASS 159 · FAIL 1 (thu_NDAPI1 — môi trường
  máy cát, y hệt main).
HEAD ĐÃ KIỂM: 7fa0a228
