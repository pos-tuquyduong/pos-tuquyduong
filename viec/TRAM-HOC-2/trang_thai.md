# TRAM-HOC-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/TRAM-HOC-2 · cây sạch
- HEAD 98c0c59 · FETCH_HEAD 98c0c59 (bằng nhau — không kéo)
- `git log --oneline -3`:
  - 98c0c59 PHIEU: TRAM-HOC-2 — thêm cách học khổ tem cho Xprinter thật (chủ quán 16:49)
  - 65ad9ea Merge pull request #199 from pos-tuquyduong/viec/ANH-XEM-1
  - de80576 PHIEU: ANH-XEM-1 — bằng chứng cổng GitHub (C6 DONHOP1, SỐ CA ANHXEM1 120)

## Tiến độ
- [x] 1 đối chiếu · [x] 2 đọc · [x] 3 kế hoạch · [x] 4 bài thử đỏ · [x] 5 sửa · [x] 6 kiểm · [x] 8 soát (2 lần + vòng sửa 2) · [ ] 10 báo cáo · [ ] 11 bài học

## Phát hiện
- Sổ lệnh TSPL/TSPL2 (TSC) KHÔNG tải được: máy mây chặn tên miền (người gác chặn curl ra ngoài; agent tải trang báo `ENOTFOUND www.tscprinters.com`,
  `www.mediaform.de`). Phiếu A1 dặn cách "kéo tem tới mép tem kế tiếp" (HOME / FORMFEED) phải đọc sổ, ghi trang, KHÔNG đoán lệnh → máy KHÔNG thêm cách
  này; làm 3 cách phiếu đã ghi rõ lệnh (A3 cho phép 3–4 nút). Muốn thêm cách 4: chat đọc sổ, ghi trang, mở phiếu sau (thêm một mục vào danh sách trắng
  ở trạm + máy chủ + màn).
- `server/nang_cap/059_tram_in.js:14` (ngoài Phạm vi) định nghĩa `so_lan_in` = "số lần đã in bill của đơn LÚC TẠO lệnh". Từ TRAM-HOC-2, với lệnh THỬ
  học khổ cột này mang SỐ CÁCH (server/utils/hangDoiIn.js, chú thích ở hằng HOC_KHO_CACH). Đề xuất: lần sau đụng file nâng cấp thì thêm một dòng
  chú thích (không đổi cấu trúc).
- Neo đột biến cũ lệch do bản vá (ngoài Phạm vi, cổng không chạy các bộ này): viec/TRAM-GON-1/dot_bien.py 6 tên (BV-14, BV-15, BV-16, BV-20, VS-22,
  VS-23) và viec/IN-THU-1/dot_bien.py 4 tên (BV-1, VS-2, VS-20, VS-34) — chuỗi gốc ở hangDoiIn.js / may_in.js đổi (themThu thêm cột so_lan_in,
  tramHieu thành hàm, tsplHocKho có cách). Khi chạy lại hai bộ đó sẽ báo HỎNG. (TRAM-MAC-1 2 tên, TRAM-2MAY-1 5 tên lệch TỪ TRƯỚC — có sẵn trên gốc.)
- Kho nông của máy mây làm 3 bài đọc lịch sử git đỏ (thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1) — không phải lỗi code; `--unshallow` xong thì xanh.
- "Cách 2 — tự đo khe" (`gapdetect`) chính là lệnh ĐÃ HỎNG trên máy thật lúc 16:16 (GAPDETECT không tham số) — giữ vì phiếu A1 liệt kê; chủ quán
  không cần thử lại cách này. Thực chất chỉ có 2 lệnh mới để thử: Cách 1 (GAPDETECT kèm số) và Cách 3 (AUTODETECT).
- "Cách 1" hôm nay trùng nút chính (cùng gapdetect_so). Giữ đủ 3 nút theo phiếu A3 ("Cách 1 · Cách 2 · …") — sau khi chủ quán chọn cách chạy và đổi
  CACH_HOC_KHO_MAC_DINH, Cách 1 vẫn còn ý nghĩa. Muốn gọn: chủ quán quyết bỏ nút trùng mặc định.

## Soát kế hoạch (agent phụ chỉ đọc, bước 3)
- Bắt lỗi thật: kế hoạch đầu giữ số cách ở cột `to_so` → `lenhSauCungTo` (`m.to_so = L.to_so OR m.to_so = 0`) không coi lệnh "Cách 2" lỗi là đã
  được thay khi bấm "Cách 3" → đỏ + kêu mãi. ĐỔI sang cột `so_lan_in` (lệnh thử luôn NULL, không nằm trong UNIQUE / lenhSauCungTo / số lần).
- Gợi ý khác đã theo: ca Node gọi onClick (V6) thay vì chỉ Chromium; ca In lại khi trạm cũ (S7); thêm bài vào bộ kiểm.
- Bỏ nhãn "· cách n" ở hàng lệnh (ngoài Nghiệm thu, cần thêm cột ở danhSach).

## Chỗ vá → đột biến (viec/TRAM-HOC-2/dot_bien.py)
| Chỗ vá | Đột biến |
|---|---|
| may_in.js `gapdetect_so` = GAPDETECT cao×8, khe×8 làm tròn | VS-1-x-khong-doi-diem · VS-2-x-la-chieu-rong · VS-3-khe-khong-lam-tron |
| may_in.js danh sách trắng, lạ → cách đầu | VS-4-tra-ten-qua-doi-tuong · VS-5-tram-mac-dinh-gapdetect |
| may_in.js `autodetect` | VS-6-autodetect-thanh-gapdetect |
| tram_in.js HO_TRO báo `hoc_kho_cach` | BV-7-tram-khong-bao-cach |
| tram_in.js truyền `du_lieu.cach` | BV-8-tram-bo-cach |
| hangDoiIn.js HO_TRO nhận `hoc_kho_cach` | BV-9-may-chu-khong-nhan-ho-tro |
| hangDoiIn.js quayGuiThu chặn cách ngoài danh sách / loại khác | VS-10-cach-sai-khong-chan · VS-11-cach-cho-moi-loai |
| hangDoiIn.js tramHieu đòi `hoc_kho_cach` khi có cách | BV-12-tram-cu-nhan-cach |
| hangDoiIn.js tramNhan: lệnh có cách chỉ cho trạm hiểu cách | BV-13-tram-cu-nhan-lenh-co-cach |
| hangDoiIn.js tramNhan vế `l.loai <> ?` (lệnh THẬT không lọc — trạm chưa cài lại vẫn in đơn, S9) | VS-32-loc-cach-ca-lenh-that |
| hangDoiIn.js du_lieu.cach chỉ cho trạm hiểu cách | BV-14-tram-cu-nhan-du-lieu-cach |
| hangDoiIn.js duLieuHocKho số cách → tên | VS-15-luon-gui-mac-dinh |
| hangDoiIn.js themThu lưu số cách | BV-16-khong-luu-cach |
| hangDoiIn.js In lại giữ + kiểm cách | BV-17-in-lai-mat-cach · BV-18-in-lai-khong-kiem-cach |
| hangDoiIn.js tomTat `hoc_kho_cach` | BV-19-tom-tat-luon-co-cach |
| hangDoiIn.js hằng số mặc định / danh sách | VS-20-mac-dinh-may-chu-khac · VS-21-may-chu-thu-tu-lech |
| routes/in.js chuyển `cach` | BV-22-route-bo-cach |
| HocKhoCach.jsx ẩn / gập / nút / FEED / bận | BV-23-dong-gap-luon-hien · VS-24-mo-san · VS-25-nut-gui-sai-cach · BV-26-bo-nhac-feed · VS-27-ban-khong-khoa-nut |
| tramIn.js CACH_HOC_KHO | VS-28-man-thu-tu-lech |
| index.jsx gắn + gọi hocKho | BV-29-man-khong-gan · VS-30-man-goi-nut-chinh |
| api.js hocKho | VS-31-api-sai-loai |

## Kiểm (bước 6, trước soát lần 1)
- `npm test -- --day-du` lần 1: PASS 213 · FAIL 3 · CẢNH BÁO 1 — 3 bài đọc lịch sử git (thu_BH2 G1 "bad revision cbbb809", thu_SAOLUUDEM1 B3,
  thu_NDAPI1 A2) đỏ vì kho NÔNG (`git rev-parse --is-shallow-repository` = true). `git fetch -q --unshallow origin viec/TRAM-HOC-2` (chỉ thêm lịch sử) →
  ba bài chạy riêng xanh (BH-2 100/0 · 40/0 · 90/0).
- `npm test -- --day-du` lần 2 (HEAD e3ac815): PASS 216 · FAIL 0 · CẢNH BÁO 1.
- `python3 viec/TRAM-HOC-2/dot_bien.py`: ĐỐI CHỨNG XANH 28/0 · TỔNG 31 đột biến · BẮT 31 · SỐNG 0 · HỎNG 0 · LẠC 0.

## Soát lần 1 (/ra-soat, agent độc lập) — chép nguyên văn
```
ĐẠT / KHÔNG ĐẠT: KHÔNG ĐẠT (hồ sơ A4 chưa đủ; code chưa thấy lỗi chặn)

LỖI TÌM ĐƯỢC:
- viec/TRAM-HOC-2/trang_thai.md (Tiến độ "[ ] 6 kiểm") — chưa ghi kết quả npm test / --day-du / `node tu_chay/cong.js chay`.
  grep "cong.js" trong viec/TRAM-HOC-2/ chỉ ra phieu.md:34. Phiếu A4 và LUAT_XAY_APP §6.3 bắt buộc "cong.js chay ĐẠT — ghi vào trang_thai.md".
  Số "PASS 216" phiên chính báo không có trong file nào ở HEAD. — K1/K6.
- server/utils/hangDoiIn.js:313 — câu SQL `AND (l.loai <> ? OR l.so_lan_in IS NULL OR ? = 1)` có vế `l.loai <> ?` để giữ MỌI lệnh bill / tem / pha chế thật
  đi qua trạm chưa cài lại (mọi lệnh thật đều có so_lan_in khác NULL: hangDoiIn.js:91–94 quayGuiIn, :252 themDonApp).
  Vế này KHÔNG có đột biến trong dot_bien.py và KHÔNG có ca trong thu_TRAMHOC2.
  Mình tự đo: gỡ vế đó (nháp dbk5) → thu_TRAMHOC2 vẫn 28/0 (đột biến SỐNG); chỉ thu_TRAMGON1 H5 + H10 bắt (40/2).
  ke_hoach.md mục K5 "bill thật vẫn giao như thường" không trỏ tới ca nào. Luồng nặng nhất (cả quầy ngừng in) đang được canh nhờ bài của việc khác.
  — K5 / K3 (luật "mỗi luồng phải KHÔNG bị chặn → một ca + đột biến gỡ vế đó ra phải BẮT"). Mức nhẹ vì bộ kiểm chung vẫn bắt.
- viec/TRAM-HOC-2/ke_hoach.md:3–9, :31–33 — còn ghi Phương án A "dùng to_so", "api.js thu(loai, cach)", "index.jsx hiện · cách n". Code thật dùng so_lan_in (hangDoiIn.js:105–108),
  hàm riêng hocKho (api.js:605), bỏ nhãn "· cách n". trang_thai.md có ghi lý do đổi nhưng kế hoạch không sửa theo. — K1 (hồ sơ lệch code).
- viec/TRAM-HOC-2/bang_chung_do.txt dòng "Phần TĨNH … đỏ trên gốc: T1–T7" — T4 XANH trên gốc (mình chạy lại thấy vậy). — K1, nhẹ.
- server/nang_cap/059_tram_in.js:14 vẫn định nghĩa so_lan_in = "số lần đã in bill của đơn LÚC TẠO lệnh". Nay với lệnh thử cột này mang SỐ CÁCH (hangDoiIn.js:22–24).
  File ngoài Phạm vi nên không sửa được — cần một dòng Phát hiện, hiện chưa có. — K4 (sửa nghĩa một câu tài liệu thì phải rà mọi câu cùng nghĩa).

NGHI NGỜ:
- tram_in/may_in.js:71 — `GAPDETECT x,y` với x = chiều dài tem (cao×8), y = khe×8. Theo trí nhớ của mình, sổ TSPL ghi x là "paper length", và mình KHÔNG chắc đó là chiều dài tem hay tem cộng khe.
  Lệnh AUTODETECT cũng chưa đối chiếu sổ; Xprinter là máy bắt chước TSC nên có thể không có lệnh này. Chú thích ở :67 đã nói thẳng là chưa đọc được sổ. Không kiểm được nếu không có sổ / máy thật.
- Dùng lại cột so_lan_in làm "số cách" là chọn có chủ ý vì phiếu cấm đổi DB. Hôm nay an toàn: lệnh thử luôn in_lai = 0 (hangDoiIn.js:106–107), nên client/src/utils/tramIn.js:50 bỏ qua;
  danhSach không trả cột này (hangDoiIn.js:417). Nhưng người sau đọc so_lan_in của lệnh thử như "lần in" sẽ hiểu sai. Trạm cũng nhận `so_lan_in` = số cách trong gói lệnh (:320), hôm nay vô hại.

NGHIỆM THU:    3/5 mục có đủ bằng chứng · mục thiếu: A4 (thiếu bằng chứng cong.js chay; npm test / --day-du chưa ghi vào trang_thai) · A5 là thử tay của chủ quán.
- A1 CÓ — T1–T7 (thu_TRAMHOC2.js:50–64), R1–R3 (:113–118), may_in.js:69–78, tram_in.js:30 và :122.
  Bỏ cách "home": CHẤP NHẬN ĐƯỢC. Phiếu A1 cấm đoán lệnh và đòi ghi trang sổ; sổ không tải được (trang_thai.md › Phát hiện); A3 cho phép 3–4 nút. Báo cáo cuối phải nói rõ cho chủ quán.
- A2 CÓ — S1–S8 (:191–239), C2 (:260). Đọc code: hangDoiIn.js:25–28, :115, :121–136, :194, :313–318, :349–357, :409; routes/in.js:92.
- A3 CÓ — V1–V6 (:292–308), D1–D2 Chromium (:342–354), C3 tĩnh (:257–259). Chữ trên màn khớp đúng câu phiếu (HocKhoCach.jsx:16, :23–24).
- A4 MỘT PHẦN — đỏ trên gốc / xanh sau vá đã xác nhận; 31 đột biến (mình chạy mẫu 4/4 BẮT); TRAMGON1 sửa có ghi SỐ CA 42; dist khớp src (mình build lại, trùng tên).
  THIẾU: bằng chứng `cong.js chay` ĐẠT, kết quả npm test / --day-du chưa ghi vào trang_thai; /ra-soat là lượt soát này.
- A5 — máy không làm được (thử tay của chủ quán).

Trả lời 8 mục soát:
1. K3: bài mới đỏ thật trên gốc (3/20), kiểm byte thật trên máy tem giả và chủ / trạm thật — không phải chỉ dò marker. Ca tĩnh C3 neo đúng dạng lời gọi; viết marker suông vào không làm xanh được T, R, S, V.
2. K4: hangDoiIn.js có 2 chỗ gọi themThu (:135, :357) và 2 chỗ gọi tramHieu (:133, :350), cả bốn đều đã mang số cách. duLieuHocKho chỉ có 1 chỗ gọi (:318).
   tsplHocKho chỉ có 1 chỗ gọi (tram_in.js:122). Có 3 danh sách cách và C1 so cả ba bằng nhau. Không còn chỗ nào bỏ sót.
3. K5: các luồng đều qua được — In thử bill / tem / pha chế (S8); nút chính trên trạm cũ (S2); In lại đơn thật (tramHieu trả true khi loai ≠ hoc_kho, :122); gift chặn từ trước (:347);
   lệnh học khổ cũ có so_lan_in NULL (đi nhánh mặc định). Lỗ duy nhất là phần đột biến nêu ở trên.
4. K1: xem LỖI 1, 3, 4, 5.
5. Đường tiền: không chạm. `cach` được kiểm theo danh sách trắng ở cả máy chủ (:131) lẫn trạm (may_in.js:77).
6. P1: commit cuối đổi client/src là 6403d947, cùng commit có build dist. Mình build lại → index-pP5TSQfS.js trùng.
7. Nghiệm thu: như trên.
8. Đơn giản:
   (a) "Cách 1" trùng hẳn nút chính (cùng gapdetect_so, hangDoiIn.js:27). Gọn hơn: dòng gập chỉ liệt kê các cách KHÁC mặc định — đổi nhỏ, tuỳ chủ quán.
   (b) Phần thêm khoảng 125 dòng so với ngân sách ~80, phần lớn là chú thích dài — chấp nhận được.
   Không thấy phần nào lan ra ngoài Phạm vi.

CHƯA SOÁT ĐƯỢC: máy tem Xprinter thật (byte GAPDETECT x,y và AUTODETECT có chạy không); nội dung sổ TSPL; cong.js chay; npm test --day-du toàn bộ (12 phút, không chạy theo dặn);
cổng GitHub; 27 đột biến còn lại (chỉ chạy mẫu 4 tên).

BÀI HỌC:
- KHOÁ: khi một cột được dùng lại với nghĩa khác cho một loại lệnh, mọi vế SQL "chỉ áp cho loại X" (`l.loai <> ?`) phải có đột biến gỡ vế đó ra ngay trong bộ đột biến của việc,
  và ca K5 "lệnh thật trên trạm cũ vẫn được giao" phải nằm trong bài của chính việc — không dựa vào bài việc khác (TRAMGON1 H5) chặn hộ.
- NGUYÊN TẮC (K1): đổi phương án giữa chừng (to_so → so_lan_in) thì sửa ke_hoach.md cùng commit, và ghi Phát hiện cho mọi tài liệu ngoài Phạm vi còn định nghĩa cột theo nghĩa cũ (059_tram_in.js:14).
- NGUYÊN TẮC (K6): trước khi gọi /ra-soat phải có dòng kết quả npm test / --day-du / cong.js chay trong trang_thai.md — người soát không có số nào để đối chiếu.
```

## Kiểm sau vòng sửa 1 (HEAD 986fac0e)
- `python3 viec/TRAM-HOC-2/dot_bien.py`: ĐỐI CHỨNG XANH 29/0 · TỔNG 32 đột biến · BẮT 32 · SỐNG 0 · HỎNG 0 · LẠC 0.
- `node cong_cu/thu_TRAMHOC2.js`: 29 đạt · 0 hỏng · Chromium [D] 2/2 · trên gốc 4 đạt · 20 hỏng. `thu_TRAMGON1.js`: 42 đạt · 0 hỏng · [D] 10/10.
- `npm test -- --day-du`: PASS 216 · FAIL 0 · CẢNH BÁO 1 — nguyên văn: `! route GET có lệnh ghi (1)  — packages.js:196 — đổi method, hoặc ghi // GET-ghi: <lý do>`
  (server/routes/packages.js — việc này không đụng; có sẵn).
- `node tu_chay/cong.js chay . 65ad9eaf HEAD viec/TRAM-HOC-2`: ✓ CỔNG CHẠY ĐẠT (CHỈ phần `chay` — phần `tinh` lúc đó đỏ A17, soát lần 2 bắt; sửa ở vòng sửa 2)

## Soát lần 2 (/ra-soat, agent độc lập) — chép nguyên văn
```
KHÔNG ĐẠT. Code chưa thấy lỗi chặn. Lý do: cổng GitHub phần TĨNH đang ĐỎ ở HEAD a9fa7aa4. Mình chạy `node tu_chay/cong.js tinh . 65ad9eaf HEAD viec/TRAM-HOC-2` và đo được.

LỖI TÌM ĐƯỢC:
- viec/TRAM-HOC-2/trang_thai.md:30–57, bảng "Chỗ vá → đột biến" thiếu dòng cho đột biến mới VS-32-loc-cach-ca-lenh-that (dot_bien.py:40).
  - Cổng tĩnh báo: `✗ [A17] tên đột biến trong viec/TRAM-HOC-2/dot_bien.py chưa ghi vào viec/TRAM-HOC-2/trang_thai.md: VS-32-loc-cach-ca-lenh-that`.
  - .github/workflows/cong.yml:51 chạy `cong.js tinh` nên PR sẽ đỏ. Vòng sửa 1 thêm đột biến nhưng không thêm hàng "hangDoiIn.js tramNhan vế `l.loai <> ?` (lệnh thật không lọc) | VS-32-…" vào bảng. — K4 (thêm đột biến mà không rà mọi chỗ ghi nó).
- viec/TRAM-HOC-2/trang_thai.md (mục "Kiểm sau vòng sửa 1") và commit a9fa7aa4 ghi "cổng ĐẠT". Thật ra chỉ chạy phần `chay`; phần `tinh` đỏ A17.
  - Thêm nữa: A19 (thiếu dòng `HEAD ĐÃ KIỂM: <SHA>`) cũng đỏ. Dòng này ghi ở bước 11 nên đỏ lúc này là đúng tiến trình, nhưng không được quên.
  - Câu "cổng ĐẠT" là khẳng định quá phạm vi đã đo. — K1.
- viec/TRAM-HOC-2/ke_hoach.md:15 ghi danh sách trắng ở trạm dùng "Object.hasOwn". Code thật tram_in/may_in.js:75–78 dùng `CACH_HOC_KHO = Object.keys(LENH_HOC_KHO)` + `.includes(cach)`. Hồ sơ còn lệch code sau vòng sửa (c). Nhẹ. — K1.
- viec/TRAM-HOC-2/trang_thai.md:12 Tiến độ vẫn "[ ] 6 kiểm" dù đã ghi kết quả kiểm. ke_hoach.md:28/:30/:32 liệt kê "T1–T6", "S1–S8", "V1–V4 + V6", thiếu T3b/T7, S9, V5 (S9 chỉ có ở :44). Rất nhẹ. — K1.

Kiểm từng điểm của lần soát 1:
- (a) ĐÃ SỬA, nhưng xem lỗi 2. trang_thai "Kiểm sau vòng sửa 1" có npm test --day-du 216/0, đột biến 32/32, cong.js chay ĐẠT.
- (b) ĐÃ SỬA ĐÚNG. Ca S9 ở thu_TRAMHOC2.js:241–252 tạo đơn thật, lệnh bill có so_lan_in khác NULL, trạm CŨ vẫn nhận. Đột biến VS-32 (dot_bien.py:40) gỡ đúng vế `l.loai <> ?` và giữ đủ số tham số. Mình chạy: BẮT ở "✗ S9". S9 XANH trên gốc, đúng vì đây là ca K5.
- (c) Phần lớn đã sửa: ke_hoach :3–9 nay ghi so_lan_in, :35 hocKho, bỏ nhãn "· cách n". Còn lệch nhỏ ở :15 (xem trên).
- (d) ĐÃ SỬA. bang_chung_do.txt:7 ghi T4, R3, S8, S9 xanh trên gốc. Mình chạy bài trên gốc 98c0c59 (git archive): đúng "4 đạt · 20 hỏng", T4 / R3 / S8 / S9 ✓, còn lại ✗, V sập. Khớp từng dòng.
- (e) ĐÃ SỬA. Mục Phát hiện của trang_thai có dòng về server/nang_cap/059_tram_in.js:14. Mình đọc :14 và :34: cột `so_lan_in INTEGER` không có mặc định, nên lệnh thử cũ là NULL.

Trả lời 8 mục:
1. K3 — bài thử có giá trị:
   - Đỏ thật trên gốc (20 hỏng, tự chạy).
   - Bài kiểm byte thật ở máy tem giả (R2), máy chủ thật và trạm thật, không dò marker. Phần T / S / V không thể làm xanh bằng marker suông.
   - Riêng C3 (thu_TRAMHOC2.js:270–272) là dò chuỗi tĩnh: chú thích chứa đúng chuỗi sẽ qua C3. Phần gắn thật chỉ D2 (Chromium, ngoài dòng tổng) bắt.
   - Mình thử thêm 4 đột biến từng vế không có trong bộ, đều BẮT:
     - X1 bỏ vế `l.so_lan_in IS NULL` → S2
     - X2 vế `? = 1` → S4
     - X3 tramHieu bỏ `!soCach ||` → S2
     - X4 `cach == null` → S3
   - X5 (bỏ `l.nguon === 'thu' ?` ở hangDoiIn.js:349) SỐNG, nhưng là đột biến tương đương: tramHieu trả true cho loại khác hoc_kho, themMot không dùng soCach. Không phải lỗ.
2. K4 — đường song song:
   - themThu: 2 chỗ gọi (hangDoiIn.js:135, :357), cả hai mang soCach.
   - tramHieu: 2 chỗ (:133, :350).
   - duLieuHocKho: 1 chỗ (:318).
   - tsplHocKho: 1 chỗ (tram_in.js:122).
   - Đọc so_lan_in: grep server / client/src / tram_in ra hangDoiIn.js:70, 106, 252, 313, 318, 320, 349 và client/src/utils/tramIn.js:50. tramIn.js:50 bỏ qua vì lệnh thử có in_lai = 0.
   - Code không còn chỗ sót. Chỗ sót duy nhất là hồ sơ (A17).
3. K5 — các luồng hợp lệ qua điều kiện mới, mỗi luồng có ca + đột biến:
   - In thử tem không gửi cach: S8. In thử bill / pha chế đi cùng nhánh `cach === undefined` nhưng không có ca riêng.
   - Nút chính trên trạm cũ: S2, bắt bởi X1 / X3 / BV-14.
   - Lệnh có cách trên trạm mới: S4 / S6, bắt bởi X2.
   - Bill đơn thật trên trạm cũ: S9 + VS-32.
   - In lại lệnh Cách n: S7 + BV-17 / BV-18.
   - Lệnh học khổ cũ (NULL) và lệnh thử cũ: cột không có mặc định (059:34), nên đi nhánh mặc định.
   - Không thấy luồng nào bị chặn oan.
4. K1: các lỗi 2–4 ở trên. Chú thích may_in.js:61–69 nói thẳng là chưa đọc được sổ TSPL, trung thực.
5. Đường tiền: không chạm. `cach` qua danh sách trắng ở máy chủ (hangDoiIn.js:131–132) và ở trạm (may_in.js:77). DB chỉ lưu số nguyên.
6. P1: mình build lại vào thư mục nháp ra `index-pP5TSQfS.js`. `cmp` với client/dist/assets/index-pP5TSQfS.js: giống từng byte. index.html trỏ đúng tên này.
7. Nghiệm thu: ở dòng NGHIỆM THU bên dưới.
8. Đơn giản:
   - "Cách 2 — tự đo khe" (`gapdetect`) chính là chuỗi byte đã HỎNG trên máy thật lúc 16:16. Cách 1 trùng nút chính. Thực chất chỉ có 2 lệnh mới: GAPDETECT x,y và AUTODETECT.
   - Phiếu A1 đòi đủ các cách nên đây không phải lỗi code. Nhưng Phát hiện chỉ nêu "Cách 1 trùng nút chính", chưa nói Cách 2 là cách đã hỏng. Báo cáo cho chủ quán nên nói rõ để chủ quán khỏi thử lại vô ích.
   - Ngoài ra code gọn, đặt đúng chỗ, không ra ngoài Phạm vi.

NGHI NGỜ:
- tram_in/may_in.js:71 dùng x = chiều dài tem (cao × 8), không cộng khe. Sổ TSPL ghi x là "paper length", có thể là tem + khe. AUTODETECT có trên Xprinter Q361U hay không cũng chưa chắc. Không kiểm được nếu không có sổ / máy thật.
- Màn Trạm in khi trạm CŨ (hoc_kho true, hoc_kho_cach false) không có dòng nào nhắc "cài lại trạm để thấy Thử cách khác" (index.jsx:143 chỉ nhắc khi !hoc_kho). Đúng phiếu A3 ("chỉ hiện khi…"), nhưng chủ quán phải làm theo hướng dẫn A5 mới biết cần cài lại.
- Hàng lệnh không ghi cách nào (đã bỏ "· cách n"). Bấm nhiều cách liền nhau thì chủ quán khó biết tờ nào ra từ cách nào. Chấp nhận được vì phải chờ: một lệnh học khổ một lúc (S4).

NGHIỆM THU:    4/5 mục có bằng chứng · mục thiếu: A5 (thử tay chủ quán) · A4 bằng chứng chưa trọn (cổng tĩnh đỏ A17, A19 chờ bước 11)
- A1 CÓ: T1–T7 + T3b (thu_TRAMHOC2.js:50–64), R1–R3 (:113–118); code may_in.js:70–79, tram_in.js:30, :122. Bỏ cách "home": chấp nhận như lần 1.
- A2 CÓ: S1–S9 (:191–252), C2 (:273); code hangDoiIn.js:25–28, :115, :121–136, :313, :349–357, :409; routes/in.js:92.
- A3 CÓ: V1–V6 (:305–321), D1–D2 (:355–367), C3 (:270); HocKhoCach.jsx:12–27, index.jsx:144–145.
- A4 MỘT PHẦN: đỏ trên gốc 4/20 (tự chạy), xanh 29/0 (tự chạy 3 lần), TRAMGON1 42/0 + [D] 10/10 (tự chạy), INTHU1 53/0 (tự chạy), dist khớp. Còn thiếu: cổng tĩnh đỏ A17 và A19.
- A5: chủ quán thử tay.

CHƯA SOÁT ĐƯỢC:
- `cong.js chay` mình tự chạy bị timeout 900 s cắt giữa chừng (thoát 143) nên không xác nhận được. Số "npm test 216/0" và "cổng CHẠY ĐẠT" trong trang_thai là số của phiên chính, mình không tự đo. Hai số này nhất quán với số ca và với mục ## Phát hiện.
- 24 / 32 đột biến của bộ: mình chỉ chạy VS-4, BV-13, BV-14, VS-32 (đều BẮT, đối chứng xanh 29/0) và 5 đột biến tự thêm X1–X5.
- Máy tem Xprinter thật, sổ TSPL, cổng GitHub thật.

BÀI HỌC:
- KHOÁ: sau mỗi vòng sửa, trước khi ghi "cổng ĐẠT", chạy CẢ `cong.js tinh` lẫn `cong.js chay`, vì cong.yml:51 / :87 chạy cả hai. Lần này tĩnh đỏ A17 mà hồ sơ ghi ĐẠT.
- NGUYÊN TẮC (K4): thêm một đột biến vào dot_bien.py thì cùng commit thêm hàng "chỗ vá → đột biến" vào trang_thai.md (A17 đòi tên đầy đủ).
- NGUYÊN TẮC: khi giữ một "cách" đã biết là hỏng trên máy thật (theo phiếu), báo cáo cho chủ quán phải nói rõ cách đó là cách cũ đã hỏng.
```
