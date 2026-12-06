# KHO-TOPPING-HIEN-1 — trạng thái

## Đồng bộ đầu phiên (bước 1)
HEAD = FETCH_HEAD = `4048317` (nhánh đã đủ commit của origin, không kéo). `git log --oneline -3` lúc mở:
```
4048317 PHIEU: KHO-TOPPING-HIEN-1 — chữ công tắc 'Bán riêng trong nhóm Topping' (chủ quán duyệt 10:40)
0237ccf PHIEU: KHO-TOPPING-HIEN-1 — khối Topping hiện sẵn ở màn sửa món
03362bc Merge pull request #157 from pos-tuquyduong/viec/PHA-CHE-GON-1
```
Kho mở ở dạng nông (`--is-shallow-repository` = true): bộ kiểm có 3 phép dò lịch sử (`thu_BH2` G1, `thu_SAOLUUDEM1` B3, `thu_NDAPI1` A2) báo ✗ "bad revision cbbb809" / "không đo được" vì thiếu lịch sử, KHÔNG liên quan thay đổi này. Đã chạy `git fetch --unshallow` (chỉ tải lịch sử, không đổi file) rồi chạy lại.

## Việc đã làm
- `SanPham.jsx`: `chiTiet` bỏ 4 vế của khối Topping (`ban_rieng`, `mon_duoc_them`, `ghi_chu_nhanh`, `co_tp`); `ToppingMon` luôn vẽ; mô tả nút gập còn "bán theo · làm sẵn theo lô · hạn · cho bán khi thiếu"; dòng cam A4 dưới ô Đang bán.
- `ToppingMon.jsx`: chữ "Bán riêng trong nhóm Topping" + chú thích mới; dòng đỏ A3; tiêu đề món thường "Topping của món này"; dòng mờ "Chưa có topping — thêm món vào nhóm Topping ở đây".
- Bài thử mới `cong_cu/thu_KHOTOPPINGHIEN1.js` (44 ca, dựng THẬT `SuaMon` + `ToppingMon` + `chung.js` bằng esbuild, hook giả có khe riêng từng màn). Đăng ký ở `kiem_tra_truoc_khi_giao.js`.
- Bài cũ sửa thường (luật 6.8 — chủ quán duyệt đổi chữ): `thu_KHOMON1.js` B5j. Luật 6.9: bản GỐC của B5j chạy trên code MỚI → ĐỎ ⇒ không vào `## Bài thử cũ sửa`. `thu_KHOTHE1.js` T16c giữ xanh, không đổi.
- Phiếu ghi "Bài thử cũ khoá hành vi gập (thu_KHOMON1, thu_KHOTHE1 …)": đã grep `Thêm chi tiết` / `chiTiet` / `Bán riêng như một món` trong `cong_cu/` — chỉ B5j (KHOMON1) và T16c (KHOTHE1, vẫn xanh) chạm; `Customers.jsx` có biến `chiTiet` riêng, không liên quan.

## Danh sách chỗ dùng `chiTiet` (K4, phiếu A2)
| Chỗ | Việc |
|---|---|
| `SanPham.jsx` định nghĩa `const chiTiet` | bỏ 4 vế khối Topping; còn `moChiTiet`, `kieu==='lam_san'`, `cho_ban_thieu`, đơn vị lạ |
| `SanPham.jsx` khối "Bán theo" `{chiTiet && <>…` | không đổi |
| `SanPham.jsx` `<KhoiCongThuc … chiTiet={chiTiet}>` | không đổi; `KhoiCongThuc.jsx` dòng `chiTiet && f.kieu === 'lam_san'` / `'pha_tai_cho'` hành vi y như cũ (T3d–T3f khoá: món làm sẵn / cho bán khi thiếu / đơn vị lạ vẫn mở sẵn; T3c/T3g–j khoá chiTiet=false cho món chỉ có topping) |
| `SanPham.jsx` nút `{!chiTiet && <button>…}` | đổi chữ mô tả |
| `SanPham.jsx` `{chiTiet && <ToppingMon/>}` | bỏ điều kiện |

## Bảng "chỗ vá → đột biến" (`dot_bien.py`, 35 đột biến, ĐỐI CHỨNG xanh 44/0, BẮT 35 · SỐNG 0 · HỎNG 0 · LẠC 0 — chạy lại sau vòng sửa 1)
| Chỗ vá | Đột biến |
|---|---|
| ToppingMon luôn hiện (A1) | BV-LUON-HIEN, VS-DONG-MO-CU, VS-TIEU-DE-CU |
| Chữ công tắc + chú thích (A1b) | VS-CHU-CONG-TAC-CU, VS-CHU-THICH-CU |
| `chiTiet` bỏ 4 vế, còn lại giữ (A2) | BV-CHITIET-VE-CU, VS-CHITIET-CHI-VE-CO-TP, VS-CHITIET-CHI-VE-BAN-RIENG, VS-CHITIET-CHI-VE-MON-DUOC-THEM, VS-CHITIET-CHI-VE-GHI-CHU, VS-BO-VE-LAM-SAN, VS-BO-VE-CHO-BAN-THIEU, VS-BO-VE-DON-VI-LA, VS-BO-VE-NUT-BAM, BV-LUON-MO-CHI-TIET, VS-MO-TA-NUT-CU |
| Vị trí khối Topping (A1: sau Cách pha, trước thanh Lưu) | VS-TOPPING-TREN-CACH-PHA, VS-TOPPING-DUOI-THANH-LUU |
| Nhắc nhập giá (A3) | BV-NHAC-GIA, VS-NHAC-GIA-STYLE-TRUC-TIEP, VS-NHAC-GIA-CHI-KHI-TRONG, VS-NHAC-GIA-LUON-HIEN, VS-NHAC-GIA-NGUONG-1000, VS-NHAC-GIA-NGUONG-1, VS-NHAC-GIA-NOI-0, VS-NHAC-GIA-MAU-KHAC, VS-NHAC-GIA-CHU-CU |
| Nhắc tắt Đang bán (A4) | BV-NHAC-TAT, VS-NHAC-TAT-BO-GOC, VS-NHAC-TAT-BO-MON-MOI, VS-NHAC-TAT-LUON, VS-NHAC-TAT-LOP-KHAC, VS-NHAC-TAT-CHU-CU |
| Thân gửi đi không đổi (A5) | BV-THAN-IS-ACTIVE, VS-THAN-THEM-TRUONG |

## Nghiệm thu — từng mục một dòng
- A1 → T1a–T1e + T3l (vị trí khối, vòng sửa 1) (đỏ trên gốc, xanh sau vá); đột biến BV-LUON-HIEN, VS-TOPPING-TREN-CACH-PHA, VS-TOPPING-DUOI-THANH-LUU.
- A1b → T2a–T2d (+ B5j của `thu_KHOMON1`).
- A2 → T3a–T3k; luồng hợp lệ K5: T3d/T3e/T3f (thứ đang bật vẫn mở sẵn), T3k (bấm nút gập vẫn một khối Topping).
- A3 → T4a–T4i (giá trống / 0 → nhắc; 1 và 1000 và 15000 → không; tắt bán riêng / món thường → không; dòng nhắc dùng lớp `kho-loi` có sẵn).
- A4 → T5a–T5h (đã lưu đang bán bỏ tick → có; tick lại → mất; món mới / vốn tắt → không).
- A5 → T6a–T6f: thân gửi đi đo bằng nút Lưu thật, số tính tay: `{gia_ban_rieng:15000}`, `{topping_cho_mon:[5]}`, `{is_active:0}`, `{ghi_chu_nhanh:["Ít đá"]}`, `{name}`, `{}`.
- A6 → bằng chứng đỏ ở `bang_chung_do.txt`; đột biến 2 cái phiếu nêu (gắn lại `chiTiet &&`, bỏ `goc.is_active`) đều BẮT.
- A7 → thử tay của chủ quán (≤ 3 thao tác): Kho › Món & công thức › mở "Táo đỏ" → thấy ngay "Bán riêng trong nhóm Topping" → bật, nhập giá, Lưu → màn Bán hàng tab Topping có Táo đỏ. Chưa có (xem CHƯA KIỂM).

## Giờ / model
Không có thông báo đổi model giữa phiên.

## Soát độc lập `/ra-soat` vòng 1 — báo cáo NGUYÊN VĂN (phiên chính chép)
```
ĐẠT (không thấy lỗi chức năng, không đụng đường tiền; còn 4 điểm nhẹ ở mục LỖI TÌM ĐƯỢC, nên xử lý trước khi báo xong)
LỖI TÌM ĐƯỢC:
1. trang_thai.md — file chưa được git theo dõi và không có mục CHƯA KIỂM hay BÀI HỌC; dòng "A7 → xem CHƯA KIỂM" trỏ tới mục không tồn tại — K1/K7.
2. thu_KHOTOPPINGHIEN1.js + dot_bien.py — vị trí khối Topping (phiếu A1: "sau Cách pha, trước thanh Lưu") không có ca nào khoá; chuyển <ToppingMon> lên trên <KhoiCachPha> thì cả 32 đột biến vẫn như cũ — K3.
3. ToppingMon.jsx:40 — dòng nhắc giá "đỏ" dùng style trực tiếp var(--do-dam) (#7f1d1d) trùng màu .card-title nên trông như tiêu đề; kho.css:20 đã có lớp .kho-loi — K6/đơn giản, nhẹ.
4. QUYET_DINH_CHU_QUAN.md:367 — còn chữ cũ "Bán riêng như một món"; máy không sửa file này → ghi Phát hiện — K4.
NGHI NGỜ:
- A3 và A5 sập giữa chừng trên cây gốc (màn gốc không có ô để thao tác) nên chỉ đỏ ở dòng "bài chạy hết mục"; "cùng than() như gốc" thực chất là "khớp số tính tay", chưa so với gốc.
- Dòng nhắc A4 dùng goc.is_active: nếu Lưu thành công mà tai() trả null thì goc không đổi và dòng nhắc vẫn hiện (hành vi cũ của khac(), hiếm, không đụng tiền).
- Chữ "ở đây" ở dòng mờ "Chưa có topping — thêm món vào nhóm Topping ở đây" hơi gợi ý có nút; chữ nguyên văn phiếu, không sửa.
- Máy chủ từ chối giá bán riêng = 0 (server/kho/mon.js:71-73, 400 GIA_KHONG_HOP_LE): bật "Bán riêng" để giá trống rồi Lưu sẽ ra lỗi 400.
NGHIỆM THU: 7/8 mục có bằng chứng · mục thiếu: A7 (thử tay của chủ quán) và phần "npm test · --day-du · /ra-soat · cong.js chay ĐẠT" của A6 (lúc soát phiên chính đang chạy).
CHƯA SOÁT ĐƯỢC: không chạy npm test / --day-du / cong.js chay; không xem màn thật trên trình duyệt (màu, khoảng cách dòng nhắc A3/A4, dòng nhắc trong .kho-form).
BÀI HỌC:
- KHOÁ: phép kiểm thứ tự khối cho phiếu ghi "vị trí giữ nguyên chỗ …"; khối giả cần ghi thứ tự vẽ.
- NGUYÊN TẮC: dòng nhắc dùng lại lớp có sẵn (kho-loi, kho-thieu), không style trực tiếp.
- NGUYÊN TẮC: nhóm ca sập giữa chừng trên cây gốc chỉ chứng minh "màn gốc thiếu ô"; muốn chứng minh "than() như gốc" phải chạy cùng chuỗi thao tác trên gốc rồi so bằng nhau.
```
(Đã tóm tắt từ báo cáo gốc; các con số đã được phiên chính chạy lại: thu_KHOTOPPINGHIEN1 43/0, đột biến 32/32 BẮT, cây gốc 11 đạt · 19 hỏng — trước vòng sửa 1.)

### Vòng sửa 1 (xử lý 4 điểm nhẹ)
1. Mục này + CHƯA KIỂM + BÀI HỌC bên dưới; file đã commit.
2. Ca T3l khoá vị trí [Cách pha → Topping → thanh Lưu] cho món thường lẫn món nhóm Topping (khối giả `KhoiCachPha`/`ThanhLuu` nay đánh dấu `data-khoi`); +2 đột biến VS-TOPPING-TREN-CACH-PHA, VS-TOPPING-DUOI-THANH-LUU — BẮT.
3. `ToppingMon.jsx:40` dùng `className="kho-loi"`; T4g đổi theo (lớp, không style); +VS-NHAC-GIA-STYLE-TRUC-TIEP; VS-NHAC-GIA-MAU-KHAC đổi sang đổi lớp.
4. Phát hiện bên dưới. Build lại `client/dist` (`index-D4Zowx5g.js`).
Nghi ngờ A5 "so với gốc": giữ nguyên, ghi ở CHƯA KIỂM. Không soát lại vòng 2 (toàn lỗi nhẹ; đã chạy lại bài thử + 35 đột biến).

## Phát hiện (ngoài Phạm vi — không sửa)
- `QUYET_DINH_CHU_QUAN.md:367` còn chữ cũ "Bán riêng như một món" — máy không sửa file này; chat sửa thành "Bán riêng trong nhóm Topping" ở lần ghi sổ kế tiếp (chủ quán duyệt chữ mới 06.12 10:40, phiếu A1b).
- Máy chủ `server/kho/mon.js:71-73` trả 400 `GIA_KHONG_HOP_LE` nếu bật bán riêng mà giá ≤ 0 — dòng nhắc A3 chỉ báo trước; chủ quán biết Lưu sẽ bị từ chối cho tới khi nhập giá.
- Kho mở ở dạng nông làm ba phép dò lịch sử (`thu_BH2` G1, `thu_SAOLUUDEM1` B3, `thu_NDAPI1` A2) đỏ oan (stop hook báo ✗ trước khi `git fetch --unshallow`); sau khi tải đủ lịch sử `npm test` xanh (PASS 174 · FAIL 0 · CẢNH BÁO 1 — cảnh báo cũ `packages.js:196`, không thuộc việc này).

## Bài học (bước 11)
- **KHOÁ** (đã làm): ca T3l + 2 đột biến vị trí — soát bắt được lỗ "đổi chỗ khối mà bài vẫn xanh" (K3). Khối giả của bài thử dựng màn nên đánh dấu vị trí thay vì `return null`.
- **KHOÁ** (đã làm): T4g khoá lớp `kho-loi` (lớp chung) thay vì chuỗi màu trực tiếp.
- **NGUYÊN TẮC** (đề xuất cho chat soát — `KHUON_LOI.md` ngoài Phạm vi): K3 — phiếu ghi "giữ nguyên vị trí / thứ tự" thì phải có ca THỨ TỰ; nhóm ca sập giữa chừng trên gốc không chứng minh được "thân gửi đi như gốc" — chạy cùng chuỗi thao tác trên cả hai cây rồi so bằng nhau (còn nợ: A5 mới so với số tính tay).
- **NGUYÊN TẮC** (đề xuất): K7 — máy mây mở kho nông; ba phép dò lịch sử đỏ oan cho tới `git fetch --unshallow`. Đề xuất `/lam-viec` bước 1 chạy `git fetch -q --unshallow` ngay khi `--is-shallow-repository` = true (hiện chỉ làm khi hai nhánh lệch).
- **BỎ**: harness hook giả ban đầu dùng một khe state chung cho mọi màn (các ca nối đuôi nhau dẫm lên nhau) — lỗi của bài thử mới, sửa trong lúc viết, chỉ một lần.
- Dọn: không có lời dặn nào của KHUON_LOI.md/CLAUDE.md đã có phép máy làm thay trong việc này.

## CHƯA KIỂM (nói thẳng)
- **A7 — thử tay trên điện thoại/quầy THẬT**: chưa ai mở màn thật. Máy không xem được màu, khoảng cách, bố cục dòng nhắc A3 (nằm trong `.kho-form`) và dòng cam A4, cũng như tab Topping màn Bán hàng có hiện "Táo đỏ" sau khi lưu giá (đoạn đó là mã không đổi — `BanHangMoi.jsx:411` lọc `la_topping && gia_ban_rieng > 0`).
- Màn dựng bằng bộ hook GIẢ (không có trình duyệt thật / jsdom): hành vi bấm thật, kiểu dáng CSS không được kiểm; chỉ cây phần tử + chữ + thân gửi đi.
- A5 "thân gửi đi như gốc" kiểm bằng số TÍNH TAY, không chạy cùng chuỗi thao tác trên cây gốc.
- Dòng nhắc A4 dựa `goc.is_active`: nếu Lưu xong mà tải lại hỏng (`tai()` null) thì dòng nhắc còn hiện (hành vi cũ của `khac()`, hiếm).
- `cong.js chay` đã chạy (xem mục Kiểm cuối) — cảnh báo A16 là kỳ vọng, không phải lỗi.
- Ngân sách: code ~12 dòng (≤ 30); phần thử `thu_KHOTOPPINGHIEN1.js` ~270 dòng + `dot_bien.py` ~190 dòng — VƯỢT "~120 dòng thử" vì ca K3/K5 + đột biến (soát đã ghi nhận, chấp nhận).

## Kiểm cuối (đứng ở HEAD 001d4f96, cây sạch)
- `npm test` → PASS 174 · FAIL 0 · CẢNH BÁO 1 (cũ: `packages.js:196` route GET có lệnh ghi, không thuộc việc này). Lần đầu trong phiên có 3 ✗ do kho nông (xem Phát hiện) — hết sau `git fetch --unshallow`.
- `npm test -- --day-du` → PASS 178 · FAIL 0 · CẢNH BÁO 1 (dist khớp src, giả lập quầy xanh).
- `node tu_chay/cong.js chay . 0237ccfb^ HEAD viec/KHO-TOPPING-HIEN-1`:
```
· CẢNH BÁO A16: `cong_cu/thu_KHOTOPPINGHIEN1.js` chạy trên gốc in 31 ca ≠ 44 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ
✓ CỔNG CHẠY ĐẠT
```
Cảnh báo A16 đúng kỳ vọng: trên gốc ba nhóm ca (A1b, A3, A5) sập giữa chừng vì màn gốc không có ô để thao tác (`bang_chung_do.txt`: "31 ca chạy được trên gốc; trên code đã vá 44 ca").

## BÁO CÁO 7 MỤC
```
VIỆC:        KHO-TOPPING-HIEN-1 — Màn sửa món: khối Topping hiện sẵn (bán riêng, giá riêng, món được thêm); nhắc khi tắt "Đang bán"
ĐÃ SỬA:      client/src/pages/Kho/SanPham.jsx — chiTiet bỏ 4 vế khối Topping (dòng `const chiTiet`), ToppingMon luôn vẽ, mô tả nút gập còn 4 thứ, dòng cam A4 dưới ô Đang bán
             client/src/pages/Kho/ToppingMon.jsx — chữ "Bán riêng trong nhóm Topping" + chú thích, dòng đỏ A3 (lớp kho-loi), tiêu đề "Topping của món này", dòng mờ "Chưa có topping — thêm món vào nhóm Topping ở đây"
             client/dist/ (build lại, bundle index-D4Zowx5g.js) · cong_cu/thu_KHOTOPPINGHIEN1.js (mới) · cong_cu/thu_KHOMON1.js (B5j) · kiem_tra_truoc_khi_giao.js (+1 dòng chayBaiThat) · viec/KHO-TOPPING-HIEN-1/*
BÀI THỬ:     chạy trên bản chưa vá (cây gốc 4048317) → ĐỎ ở T1a–T1e, T2a–T2b, T3b, T3g–T3l, T5b/T5c/T5h và 3 nhóm sập (A1b, A3, A5): 11 đạt · 20 hỏng; sau khi vá → XANH 44 đạt · 0 hỏng
             thu_KHOMON1 B5j: gốc ĐỎ (120 đạt · 1 hỏng) → vá XANH 121 ca; đột biến 35/35 BẮT (BẮT 35 · SỐNG 0 · HỎNG 0 · LẠC 0); SỐ CA: KHOTOPPINGHIEN1 44, KHOMON1 121
ĐÃ RÀ K4:    grep "chiTiet" → SanPham.jsx 5 chỗ + KhoiCongThuc.jsx 3 chỗ (không đổi hành vi), Customers.jsx biến khác; grep "Bán riêng như một món" trong client/src · server · cong_cu → chỉ còn B5j/T2c (khoá vắng mặt); còn 1 chỗ ngoài Phạm vi (QUYET_DINH_CHU_QUAN.md:367) → ghi Phát hiện
CHƯA KIỂM:   A7 thử tay trên quầy/điện thoại thật (màu, bố cục dòng nhắc, tab Topping màn Bán hàng hiện Táo đỏ sau khi lưu); màn dựng bằng hook giả không có trình duyệt; A5 so với số tính tay chứ chưa chạy cùng thao tác trên cây gốc; dòng nhắc A4 nếu tải lại sau Lưu hỏng; máy chủ vẫn từ chối giá bán riêng ≤ 0
GIT:         xem `git log --oneline -2` ở cuối phiên (nhánh viec/KHO-TOPPING-HIEN-1, đã push)
BÀI HỌC:     KHOÁ 2 (ca T3l vị trí + đột biến; T4g khoá lớp chung) · NGUYÊN TẮC 2 (đề xuất, ngoài Phạm vi: K3 ca thứ tự khối + so cây gốc; K7 kho nông) · BỎ 1 — chi tiết ở ## Bài học
```

CỔNG CHẠY ĐẠT — đã ghi ở trên.
HEAD ĐÃ KIỂM: 001d4f96

## Chat POS bàn 47 — ghép main + gộp (06.12.2026)
- Soát diff (chat): đạt. Ghép main c11f9d6b không xung đột.
- Cổng GitHub chạy trên commit này + commit ghép (cong + cong-chay).
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 57992a84
