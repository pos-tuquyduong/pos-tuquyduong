# KHO-IN-2 — trạng thái

## Bước 1 · đối chiếu bản chụp (23.12.2026)
- Nhánh: `viec/KHO-IN-2`, cây sạch. `git fetch origin viec/KHO-IN-2` → HEAD `6f0f522` · FETCH_HEAD `6f0f522` (bằng nhau, không kéo).
- `git log --oneline -3`:
  - `6f0f522 PHIEU: KHO-IN-2 — phiếu kho in đẹp, gọn (chủ quán 23.12: IN 1B A5, 2A giá chỉ phiếu nhận, 3A bố cục)`
  - `5193260 Merge pull request #260 from pos-tuquyduong/viec/KHUNG-GIO-2`
  - `5eaf080 GOP-KHUNG-GIO-2: chủ quán cài khung 8c03d717 + ghép main bc43ad4f + HEAD ĐÃ KIỂM`

## Ảnh hưởng (LUAT §9.1 — rà bằng grep tên thật)
- ĐỔI: khối in của `client/src/pages/Kho/XemPhieu.jsx` (tờ in mới `ToInPhieu`, vẽ qua portal vào `body` chỉ lúc in) · `inPhieuKho.css` (kiểu tờ in mới) ·
  `server/kho/duLieu.js` docPhieuNhap: phiếu nhận trả thêm `thanh_tien` từng dòng + `tong_thanh_tien` + `don_vi_gia` · `server/kho/tinh.js` KHOA_GIA thêm `thanh_tien`, `tong_thanh_tien`
  (tên `tong_tien` bỏ sau soát kế hoạch: trùng nghĩa khác với `tong_tien` của haoHut.js)
  (nhân viên bị gỡ như mọi khoá giá — boGia). Vòng sửa 1: KHOA_GIA + `don_vi_gia`; `docPhieu` PX: dòng `tong` thêm `lo` (lô đã trừ) · `server/kho/duong.js`
  traPhieu: `ganSoLo` gắn số lô cho cả `dong` lẫn `tong[].lo` (cùng hàm, một lời gọi). Rà: `duLieu.docPhieu(` chỉ được gọi ở `duong.js` traPhieu; ở quầy chỉ `XemPhieu.jsx` đọc `dl.tong`
  (grep `.tong` cả `client/src`); trường thêm, không đổi trường cũ.
- PHẢI GIỮ NGUYÊN: màn xem phiếu (khối `noiDung`), nút In / In thử, `POST /kho/phieu/:id/in` (đếm lần in), `docInPhieuKho` / `KHO_PHIEU_KHO` / số bản,
  bảng chốt kiểm kê `KiemKe.jsx` (dùng chung lớp `.kho-in` / `.kho-ban` cũ — các luật CSS cũ giữ nguyên), sổ kho, cách duyệt, giá vốn không ra phiếu xuất / phát sinh.
- Không kiểm được nhánh song song: `git ls-remote` và `gh` bị người gác chặn ([GIT-LENH], [B-CHUONGTRINH]) — ghi Phát hiện.

## Bước 3–6 · kế hoạch, bài thử, sửa, kiểm
- Kế hoạch `ke_hoach.md` (phương án A portal + tờ in riêng, có soát kế hoạch bằng agent chỉ đọc — kết quả ghi cuối file kế hoạch).
- Chủ quán chốt thêm 23.12 21:10 (commit `cea56a90` sửa phiếu việc trên nhánh mây, thấy khi push): thiết kế cho A5, BỎ ghép hai liên một tờ A4.
  Đã làm: bài V9, C4 đổi trước (đỏ trên code cũ 37 · 2), rồi bỏ lớp `doi` + luật CSS ghép; A4 mỗi liên một tờ, chữ 12,5pt, cao 262 mm.
- Bài thử mới `cong_cu/thu_KHOIN2.js` (39 ca: máy chủ thật S · vẽ thật bằng React V · nguồn C) — đỏ trên gốc 8 đạt · 31 hỏng, xanh 39/39 (`bang_chung_do.txt`).
- Bài cũ sửa theo LUAT §6.8: `thu_KHOIN1.js` (ca B, D4) · `thu_GIAODIEN4b.js` (A4b) — đỏ trên gốc, xanh trên code vá.
- Kiểm mắt bằng Chromium thật (kịch bản nháp, dữ liệu giả, in PDF `preferCSSPageSize`):
  - PN A5 2 liên → 2 tờ, mỗi tờ một liên: đầu phiếu · LIÊN 1 · GIAO / LIÊN 2 · LƯU · IN LẠI · LẦN 2 · bảng Đơn giá / Thành tiền / Tổng · ô ký có tên dưới đáy.
  - PN A4 2 liên → (bản đầu: 1 tờ hai nửa có đường cắt; sau chủ quán chốt 23.12 bỏ ghép) 2 tờ, mỗi liên giãn cả tờ A4, ô ký dưới đáy. PN A4 1 liên → 1 tờ. PX A5 1 liên → 1 tờ (A, B, C, ô ký).
  - Phiếu 40 dòng A5 → đầu bảng lặp mỗi tờ, không dòng nào bị cắt, Tổng ở dòng cuối.
  - Lần dựng đầu phát hiện tờ PHÍ GIẤY: `overflow-wrap: anywhere` ở gốc tờ in cho trình duyệt bóp cột hẹp tới từng chữ — "Lô 2", "22/06/2027", số "10",
    tiêu đề "Thực ra" gãy dòng, mỗi dòng cao gấp đôi; phiếu 40 dòng 4 tờ, PX lấn sang tờ 2. Sửa: gốc `break-word`, ô lô / hạn `.n` một dòng, cột tên `th.t`
    nhận chỗ thừa, chữ bảng 0,9em → phiếu 40 dòng 3 tờ (ô ký cùng tờ cuối), PX 1 tờ. Khoá bằng ca C7 + đột biến VS-26, BV-27, BV-28.
  - (Kịch bản dựng ban đầu in PDF sau khi trả media về `screen` nên 4 tệp sau là bản màn hình — lỗi của kịch bản nháp, đã sửa, không phải của tờ in.)
  - Kiểm mắt trên chỉ nạp `inPhieuKho.css`, KHÔNG nạp `index.css` của app → không thấy chữ xám / đỏ (soát độc lập bắt, vòng sửa 1). Sau vòng sửa 1 đo lại bằng
    Chromium chế độ in, nạp cả hai file như app: tên quán, TÊN PHIẾU, nhãn, tiêu đề A/B/C, th, td, vai ô ký, tên ký đều rgb(0, 0, 0).
- Vòng sửa 1 (soát độc lập lần 1 KHÔNG ĐẠT — báo cáo nguyên văn ở `## Soát độc lập`): bài trước (S6, V2f, V2g, C8, S4 + KHOIN1 "B cỡ chữ") đỏ trên code
  trước vòng sửa 38 · 5, rồi sửa: chữ in đen mọi thẻ · hạn thành phẩm có giờ · cột Lô phiếu xuất (lô đã trừ, từ máy chủ) · nhân viên không nhận `don_vi_gia` ·
  bỏ code chết `.kho-in-a5/a4` · chú thích còn ý cũ (bài thử, bộ kiểm, CSS, kế hoạch, bằng chứng). Xanh 43/43; gốc 8 · 35.
- `npm test -- --day-du` (bản trước vòng sửa 1, 1698162c): PASS 255 · FAIL 0 · CẢNH BÁO 3 — cả 3 không do nhánh này: GET có lệnh ghi `packages.js:201`;
  chú thích số dòng cứng 6 > 5 (`server/kho/tinh.js:246` là chú thích "00:00–23:59" có từ trước, không nằm trong diff); `thu_gia_lap` 110,6 s > 80 % hạn
  (máy đang chạy soát song song — đo riêng lần soát: 98,3 s). Báo chủ quán, không nới hạn.

## Chỗ vá → đột biến (`viec/KHO-IN-2/dot_bien.py`, 36 đột biến · BẮT 36 · SỐNG 0 · HỎNG 0 · LẠC 0; đối chứng 43 đạt · 0 hỏng)
| Chỗ vá | Đột biến |
|---|---|
| Bảng cột Lô / Hạn dùng (chỉ khi có dữ liệu) | BV-1-bo-cot-han-dung · BV-2-bo-cot-lo · VS-3-in-cot-lo-han-rong-o-DH |
| Giá chỉ phiếu nhận, chỉ khi máy chủ trả | VS-4-gia-theo-co-don-gia-in-ca-PS · VS-5-gia-chi-khi-tong-co-so |
| Máy chủ: tổng chỉ PN, thành tiền làm tròn, tổng null khi thiếu giá | VS-6-tong-cho-moi-loai-phieu · VS-7-thanh-tien-khong-lam-tron · VS-8-tong-bo-dong-thieu-gia |
| Máy chủ: khoá giá gỡ cho nhân viên / trả thành tiền | BV-9-nhan-vien-thay-thanh-tien · BV-10-may-chu-khong-tra-thanh-tien |
| Đầu phiếu (tên quán Cài đặt, tên loại PX) | VS-11-ten-quan-viet-cung · VS-12-px-dung-ten-loai-chung |
| Khối thông tin | BV-13-bo-ly-do |
| Nhãn liên | BV-14-bo-nhan-lien · VS-15-nhan-lien-ca-khi-1-lien |
| IN LẠI · LẦN n | VS-16-in-lai-tu-lan-1 |
| Ô ký có tên | BV-17-mat-ten-o-ky · VS-18-o-ky-PN-dung-bo-chung · VS-19-ten-chu-null |
| Khổ A5 / A4 — mỗi liên một tờ, không ghép | VS-20-ghep-hai-lien-A4-tro-lai |
| In qua portal, ẩn phần khác | BV-21-bo-an-phan-khac-khi-in · VS-22-to-in-luon-ve-tren-man |
| CSS lặp đầu bảng / A4 giãn cả tờ | BV-23-bo-lap-dau-bang · BV-24-A4-khong-gian-ca-to |
| PX bảng con định lượng | VS-25-px-mat-bang-con |
| Tờ gọn (không bóp cột, lô / hạn một dòng, cột tên nhận chỗ thừa) | VS-26-goc-tro-lai-anywhere · BV-27-bo-mot-dong-o-lo-han · BV-28-cot-ten-mon-px-khong-nhan-cho-thua |
| Chữ in đen mọi thẻ (vòng sửa 1) | BV-29-bo-mau-den-to-in |
| Hạn thành phẩm có giờ, nguyên liệu chỉ ngày (vòng sửa 1) | BV-30-han-thanh-pham-mat-gio · VS-31-han-px-phan-B-mat-gio · VS-32-gio-ca-cho-nguyen-lieu |
| Lô phiếu xuất: máy chủ trả + gắn số lô + cột Lô (vòng sửa 1) | BV-33-may-chu-khong-tra-lo-px · VS-34-khong-gan-so-lo-cho-px · BV-35-px-khong-cot-lo |
| Nhân viên không nhận đơn vị giá (vòng sửa 1) | BV-36-nhan-vien-thay-don-vi-gia |

## Phát hiện
- Không đọc được nhánh `viec/*` đang mở / PR chưa gộp: `git ls-remote` ([GIT-LENH]) và `gh` ([B-CHUONGTRINH]) bị người gác chặn. Chat xếp thứ tự gộp nếu có
  việc khác cùng đụng `XemPhieu.jsx` / `inPhieuKho.css` / `server/kho/duLieu.js`.
- (Đính chính sau soát độc lập — K1: câu cũ "lô PX ngoài mục đích phiếu này" SAI, Phạm vi cho `server/kho/**` trả thêm trường để in.) Đã làm ở vòng sửa 1.
  Còn lại: PX CHƯA duyệt chưa trừ lô (lô chỉ chọn lúc duyệt) → tờ in lúc đó không có cột Lô; dòng gói thành phần (san_pham_id) không có số lô (ganSoLo chỉ cho nguyên liệu).
- `client/src/pages/Kho/kho.css` dòng chú thích GIAO-DIEN-4b còn ghi ".kho-muc / .kho-mon nằm trong khối IN phiếu kho (XemPhieu .kho-in)" — nay phiếu kho in bằng
  `.kho-to-in`, màn xem bị ẩn khi in; file ngoài Phạm vi → không sửa. Theo đó ca A4c của `thu_GIAODIEN4b.js` (luật in của `.kho-muc` / `.kho-mon`) vẫn xanh nhưng
  không còn tác dụng cho tờ phiếu kho (không ai in `.kho-muc` nữa) — sửa ca đó là "bài cũ xanh trên gốc" → cần chủ quán thêm `## Bài thử cũ sửa`; đề xuất gom việc sau.
- Phiếu nhận: Số lượng in theo đơn vị hiện ("500 g"), Đơn giá theo đơn vị lưu ("370.000đ/kg") — đúng phép tính (S1, V3) nhưng hai đơn vị cạnh nhau; màn sửa phiếu
  dùng giá theo đơn vị hiện. Chủ quán xem tờ thật, muốn đổi thì việc sau.
- Hai cách cộng tổng khác nhau: đơn đặt (DH) `tong_uoc_tinh` làm tròn TỔNG; phiếu nhận `tong_thanh_tien` cộng các dòng ĐÃ làm tròn (để tổng khớp số in trên
  giấy). Lệch tối đa vài đồng giữa hai loại phiếu — chỉ ghi lại, không đổi DH.
- Kho mây mở nông (shallow): `thu_BH2`, `thu_SAOLUUDEM1`, `thu_NDAPI1` đỏ vì thiếu commit `cbbb809` trong lịch sử; `git fetch -q --unshallow origin viec/KHO-IN-2`
  xong thì cả ba xanh khi chạy riêng (100 / 40 / 90 đạt). Không phải lỗi mã.

## Câu hỏi
- **Chưa push được — cần chủ quán (hoặc chat soát) gộp.** Nhánh mây `origin/viec/KHO-IN-2` có commit `cea56a90` (chủ quán chốt thêm vào phiếu việc, 23.12 21:10)
  mà máy chưa có; máy có các commit việc chưa push. `git push -u origin viec/KHO-IN-2` bị GitHub từ chối (không tiến thẳng được); `git rebase` bị người gác chặn
  ([GIT-LENH] "gộp là việc của chủ quán"), `git merge` cấm. Máy KHÔNG lách (không cherry-pick, không đẩy nhánh khác). Nội dung chốt thêm ĐÃ làm theo (mục Bước 3–6).
  Đề xuất: chủ quán cho phép một lần `git pull --no-rebase origin viec/KHO-IN-2` (commit kia chỉ thêm 4 dòng cuối phiếu việc, máy không sửa file đó — không xung đột),
  hoặc chat soát kéo nhánh máy về rồi ghép.

## Thử tay cho chủ quán (LUAT §6.4 — máy in quầy, khay A5)
1. Kho › mở một **phiếu nhận** đã duyệt › bấm **In** (khổ A5): ra đúng số tờ = số liên trong Cài đặt; mỗi tờ có "LIÊN 1 · GIAO" / "LIÊN 2 · LƯU", bảng có Đơn giá ·
   Thành tiền · Tổng, chữ ĐEN rõ (không xám, không đỏ), ô ký có tên dưới đáy tờ.
2. Mở một **phiếu phát sinh** › bấm **In**: KHÔNG có giá; nếu là thành phẩm thì hạn có cả giờ (vd "07:30 24/12/2026").
3. Mở một **phiếu xuất pha chế** đã duyệt › bấm **In**: bảng A có cột Lô (vd "Lô 1, 2"), có ô ☐, phần B hạn có giờ, phần C "Thực ra ____", ô ký Người lấy hàng ·
   Người pha · Quản lý.

## Soát độc lập — lần 1 (agent độc lập, `/ra-soat`; báo cáo nguyên văn)
```
KHÔNG ĐẠT

Tóm tắt: phần giá và phần quyền làm đúng. Mình chạy lại: bài thử mới đỏ trên bản gốc và xanh trên bản vá, 28/28 đột biến bị bắt, bộ kiểm đầy đủ xanh. Nhưng tờ in thật có 2 lỗi mà bài thử không thấy: chữ trong bảng ra màu xám, chữ đậm ra màu đỏ; và hạn dùng mất giờ. Thêm vào đó còn thiếu 2 mục nghiệm thu.

LỖI TÌM ĐƯỢC:
1. client/src/pages/Kho/inPhieuKho.css:24-52 (bị client/src/index.css:1002-1009 đè) — Khi in, luật in chung toàn app `td, th { color: #78716C }`, `strong, b { color: #991B1B }`, `h1–h6 { color: #B91C1C }` gắn thẳng vào thẻ. Nó đè `color:#000` mà `.kho-to-in` chỉ đặt ở khung ngoài (chữ con thừa hưởng, nên thua luật gắn thẳng). Mình đã đo bằng Chromium thật, chế độ in, nạp đúng hai file CSS như app (/tmp/claude-0/s/377159692388/scratchpad/mau_in.js):
   - ô bảng th/td = rgb(120,113,108), tức xám;
   - tên quán, TÊN PHIẾU, nhãn "Người lập:", vai ô ký, chữ "Tổng" = rgb(153,27,27), tức đỏ sẫm;
   - tiêu đề A/B/C (h4.kho-to-muc) = rgb(185,28,28), tức đỏ.
   Chỉ chữ thường ngoài bảng ra đen. Máy in đen trắng sẽ in bảng thành chữ xám lợt, trái mục tiêu "in đẹp" của phiếu. Không ca C nào kiểm màu. trang_thai.md ghi đã "kiểm mắt Chromium" mà không nêu chuyện này. Khuôn: K4 (đường song song: luật in chung ở index.css), K3 (không có phép nào bắt). Sửa gọn: trong khối @media print của inPhieuKho.css thêm `.kho-to-in th, .kho-to-in td, .kho-to-in b, .kho-to-in h4 { color: #000; }`, kèm một ca kiểm (đo màu bằng Chromium hoặc dò nguồn) và một đột biến gỡ dòng đó.
2. client/src/pages/Kho/XemPhieu.jsx:63 (`ngay(d.han_dung)`) và :80 (`ngay(m.han_dung)`) — Tờ in mới chỉ in ngày (dd/mm/yyyy). Tờ cũ in bằng `gio()` ra "HH:MM dd/mm" (bản gốc XemPhieu.jsx, BangDong và khối B). Hạn lô thật có giờ: server/kho/duLieu.js:120 `hanLo` = giờ làm + N ngày, cùng giờ; server/kho/tinh.js:158-160 `trangThaiHan` so tới từng giây. Ví dụ trà pha 07:30, hạn 1 ngày: giấy chỉ ghi "24/12/2026", người đọc dễ hiểu là dùng được cả ngày 24 trong khi máy coi là quá hạn từ 07:30. Lỗi ở cả phần B của phiếu xuất pha chế (PX) và dòng thành phẩm của phiếu phát sinh (PS). Dữ liệu V2e có `han_dung: '2026-12-24T07:30:00'` nhưng không ca nào kiểm chữ hạn. Khuôn: K5 (thông tin giấy cũ có, nay mất), K4 (cả hai chỗ in hạn cùng dùng `ngay`).
3. cong_cu/thu_KHOIN1.js:184 và cong_cu/thu_GIAODIEN4b.js (ca A4c) — Bài cũ vẫn khoá luật in `.kho-in-a5/.kho-in-a4 { font-size }` và `.kho-muc/.kho-mon` "trong .kho-in". Tờ in phiếu kho giờ không còn dùng các lớp này (XemPhieu bỏ wrapper `.kho-in`; chỉ KiemKe.jsx:57 còn dùng `.kho-in` mà không có lớp a5/a4). Hai ca vẫn xanh, nhưng xanh trên luật đã chết: tên ca nói về tờ in phiếu kho, máy lại kiểm một luật không còn tác dụng. Khuôn: K3, K4 (đã sửa B/D4 của KHOIN1 mà bỏ sót các ca cùng loại).
4. client/src/pages/Kho/inPhieuKho.css:18-19 — `.kho-in-a5`, `.kho-in-a4` thành code chết (LUAT §3). Bỏ đi thì phải sửa luôn KHOIN1:184 (mục 3).
5. Chú thích và tài liệu còn ý cũ sau phần chủ quán chốt thêm (K1: chú thích cũng là khẳng định; K4: phủ định một câu thì grep cả file):
   - kiem_tra_truoc_khi_giao.js:1050 ghi "A5 mỗi liên / A4 hai liên";
   - cong_cu/thu_KHOIN2.js:4 ghi "(A4 ≥ 2 liên: hai liên một tờ có đường cắt)";
   - inPhieuKho.css:1 ghi "chỉ khối .kho-in ra giấy";
   - client/src/pages/Kho/kho.css:28 ghi "khối IN phiếu kho (XemPhieu .kho-in)";
   - thu_GIAODIEN4b.js:12 và :78 ghi "ô ☐ của khối IN … tờ in không đổi" (hai ô ☐ ở XemPhieu.jsx:175 và :269 giờ chỉ hiện trên màn);
   - ke_hoach.md Phần 1–2 và bảng ca còn `tong_tien`, lớp `doi`, "V9 a4 2 liên doi";
   - bang_chung_do.txt còn "C4 CSS liên / đường cắt A4".
6. viec/KHO-IN-2/trang_thai.md, mục Phát hiện về Lô của PX — câu "ngoài mục đích 'chỉ thêm trường để in' của phiếu này" không đúng. Phạm vi trong phiếu cho phép rõ `server/kho/**` "CHỈ nếu cần trả thêm trường để in"; trả lô cho bảng A của PX chính là việc đó. Khuôn: K1.

NGHI NGỜ:
- Bảng A của PX không có cột Lô / Hạn dùng (XemPhieu.jsx:74). Phiếu ("Đã chốt" 2) ghi bảng có cột Lô, chủ quán chọn 3A "làm như mẫu", và mẫu PX (demo_mau.html:70) có cột Lô. Nhưng một dòng tổng có thể ứng với nhiều lô, nên chưa rõ cách hiện. Việc này cần chủ quán quyết, máy không nên tự bỏ.
- Phiếu nhận: Số lượng in theo đơn vị hiện (vd "500 g"), Đơn giá in theo đơn vị lưu (vd "370.000đ/kg"). Phép tính đúng (thu_KHOIN2 S1/V3), nhưng đặt hai đơn vị cạnh nhau có thể khó đối chiếu. Màn sửa phiếu lại dùng giá theo đơn vị hiện (suaPhieu.js `giaHien`).
- Nhân viên vẫn nhận trường `don_vi_gia` (chỉ là đơn vị, không có tiền; thấy ở đầu ra BV-9). Không lộ tiền, nhưng là trường giá thừa.
- V4 và S4 xanh "suông" trên bản gốc, vì chưa có ToInPhieu / chưa có trường mới. Đột biến VS-4 và BV-9 đã chứng minh hai ca này có tác dụng, nên chấp nhận được.

NGHIỆM THU: 17/20 mục có bằng chứng · mục thiếu:
(a) Bảng đủ cột: PX thiếu Lô / Hạn dùng (xem NGHI NGỜ).
(b) Thử tay in 1 phiếu nhận + 1 phiếu phát sinh trên máy in quầy A5: chưa làm, và trang_thai.md không có 1–3 thao tác cho chủ quán thử (LUAT §6.4).
(c) LUAT §6.3: trang_thai.md chưa ghi kết quả `node tu_chay/cong.js chay` và `npm test`/`--day-du`; chưa có báo cáo 7 mục / CHƯA KIỂM.
Ghi thêm (không tính là thiếu): mục "Bài cũ khoá bố cục in phải đổi" chỉ làm một phần (LỖI 3).
Mục có bằng chứng, mình đã chạy lại:
- thu_KHOIN2: đỏ trên gốc 8 đạt · 31 hỏng; xanh 39/39.
- Đầu phiếu V1/V1b; giá phiếu nhận S1–S3, V3, V3b; phiếu khác không giá V4; nhân viên không thấy giá S4, S4b, V5; ô ký V6–V6d; nhãn liên V7–V7c; IN LẠI V8; khổ A5/A4 không ghép V9, C4; khối thông tin V10; In thử V11; thead lặp / dòng không cắt C3.
- Đột biến: chạy lại cả bộ `dot_bien.py` → đối chứng xanh, 28 BẮT · 0 SỐNG · 0 LẠC.
- Bài cũ: KHOIN1 69/69, GIAODIEN4b 61/61.
- `kiem_tra_truoc_khi_giao.js --day-du`: PASS 255 · FAIL 0 · 3 cảnh báo (packages.js:201, số dòng cứng 6 — tinh.js:246 không do nhánh này đổi, thu_gia_lap 98,3 s); "dist đã commit KHỚP với src hiện tại".
- Màn xem phiếu: các bài cũ trong bộ kiểm xanh.

Trả lời 8 mục soát:
1. K3: bài mới có giá trị. Chạy máy chủ thật + React vẽ thật, đỏ 31 ca trên gốc, đột biến đều bị bắt. Lỗ: không ca nào kiểm màu chữ in, không ca nào kiểm chữ hạn có giờ; KHOIN1:184 và GIAODIEN4b A4c xanh trên luật chết.
2. K4: grep chỗ cùng khuôn.
   - Chỗ in hạn: 2/2 cùng mất giờ (XemPhieu.jsx:63, :80).
   - Màu: 4 nhóm thẻ bị index.css đè (th, td, b, h4) — chưa xử lý.
   - Lớp `.kho-in*` cũ: KiemKe.jsx:57 còn dùng (giữ đúng); `.kho-in-a5/a4` không còn ai dùng.
   - Khoá giá: ngoài server/kho/duLieu.js:455/458 (nơi sinh khoá mới), `thanh_tien` / `tong_thanh_tien` chỉ có ở server/routes/hoaDon.js, server/utils/donApp.js, hangDoiIn.js, manKhach.js — không qua `boGia`, nên không bị ảnh hưởng. Mọi đường đọc phiếu kho đều qua `traPhieu` → `traVe` → `boGia` (duong.js:224-228, 210).
3. K5: liệt kê luồng qua điều kiện mới.
   - `coGia` (XemPhieu.jsx:52): chủ / quản lý xem phiếu nhận → có giá; nhân viên → không giá; phiếu nhận thiếu giá → "—"; DH / PS / KK / PX → không giá.
   - `AN_KHAC` (XemPhieu.jsx:36) chỉ chèn lúc in phiếu kho: In thử ở Cài đặt chạy (V11); bảng chốt KiemKe không bị đụng (C5); hoá đơn in qua iframe riêng.
   - Không thấy luồng bán hàng hay kho nào bị chặn oan. Luồng "đọc hạn theo giờ trên giấy" bị mất (LỖI 2).
4. K1: LỖI 5, LỖI 6. Câu "kiểm mắt Chromium" trong trang_thai.md không nêu màu xám / đỏ.
5. Đường tiền: không có trường tiền nào lấy từ màn gửi lên. Thành tiền tính ở máy chủ, dùng lại `tinh.tongTien` (tinh.js:214). KHOA_GIA thêm `thanh_tien`, `tong_thanh_tien` (tinh.js:73), nhân viên bị gỡ — đã kiểm bằng S4 và BV-9. Phiếu khác không lộ giá hay giá vốn (V4, S5). Đây chỉ là hiển thị, không phải tính năng tiền mới, nên không cần quy tắc đối soát.
6. P1: dist khớp src (`--day-du`, mục D).
7. Nghiệm thu: như trên.
8. Đơn giản:
   - Bỏ code chết inPhieuKho.css:18-19 cùng ca KHOIN1:184.
   - Không trả `don_vi_gia` cho nhân viên: cho vào KHOA_GIA, hoặc chỉ gửi khi có giá.
   - Chỗ tính tổng duLieu.js:458 (`tongTien` với `so_luong: 1`) hơi khéo quá; viết `ds.every(d => d.thanh_tien != null) ? Σ : null` dễ đọc hơn. Nhẹ.
   - ToInPhieu, BangIn, PhanPX nằm chung trong XemPhieu.jsx (373 dòng, dưới 500, trong Phạm vi): chấp nhận được.

CHƯA SOÁT ĐƯỢC:
- In thật trên máy in quầy (khay A5, trình duyệt của quầy): số tờ, ô ký có nằm đáy tờ không, phiếu dài có sang trang đúng không. Mình chỉ đo màu bằng Chromium, chưa dựng lại PDF đếm tờ.
- `node tu_chay/cong.js chay` chưa chạy.
- Nhánh `viec/*` song song: không kiểm được, `git ls-remote` / `gh` bị người gác chặn.
- Commit cea56a90 của chủ quán chưa gộp vào nhánh máy. Mình chỉ đọc nó qua `git show`.

BÀI HỌC:
- KHOÁ: bài thử tờ in phải đo màu chữ tính được khi in (Chromium, `emulateMedia('print')`) với đủ CSS chung của app — tối thiểu luật `.kho-to-in td/th/b/h4 { color:#000 }`, kèm đột biến gỡ.
- KHOÁ: ca kiểm hạn in có giờ khi hạn mang giờ (V2e đã có dữ liệu 07:30 mà không kiểm).
- NGUYÊN TẮC (K4): làm khối in mới trên chính trang thì grep `@media print` toàn app (index.css), vì luật in chung gắn thẳng vào thẻ sẽ đè màu đặt ở khung ngoài.
- NGUYÊN TẮC (K3/K4): khi chuyển một khối sang lớp mới, rà cả các ca CŨ còn khoá lớp cũ. Ca cũ xanh trên luật chết là xanh oan, phải sửa theo LUAT §6.8 hoặc gỡ cùng code chết.
- NGUYÊN TẮC (K5): đổi định dạng hiển thị của một trường (giờ → ngày) là đổi thông tin. Liệt kê trường nào mang giờ có nghĩa trước khi rút gọn.

Ghi chú: không dùng gì từ bộ nhớ (memory) của người dùng; không có gì mới cần lưu. Mình không sửa file nào trong kho; chỉ tạo một script đo màu trong thư mục nháp.
```
Xử lý (vòng sửa 1): LỖI 1 → `.kho-to-in, .kho-to-in *` màu đen + C8 + BV-29 (chọn `*` thay vì liệt kê 4 thẻ: phủ cả thẻ thêm sau). LỖI 2 → hạn thành phẩm có giờ
(nguyên liệu giữ ngày như mẫu chủ quán duyệt `demo_mau.html`) + V2f + BV-30, VS-31, VS-32. LỖI 3 → KHOIN1 "B cỡ chữ" sửa theo tờ mới (đỏ trên gốc); A4c của
GIAODIEN4b xanh trên gốc → không tự sửa, ghi Phát hiện. LỖI 4 → bỏ. LỖI 5 → sửa mọi chỗ trong Phạm vi (`kho.css` ngoài Phạm vi → Phát hiện). LỖI 6 → đính chính +
làm cột Lô PX (NGHI NGỜ 1 / nghiệm thu (a): phiếu việc ghi PX "chỉ cần tên, lô, lượng" → làm; nhiều lô hiện "Lô 1, 2"). NGHI NGỜ 3 → `don_vi_gia` vào KHOA_GIA + S4 +
BV-36. NGHI NGỜ 2 → Phát hiện. Đơn giản "tongTien với so_luong: 1" → giữ: dùng lại MỘT hàm làm tròn / luật thiếu giá → null (LUAT §2 một quy tắc một hàm).
Nghiệm thu (b) → mục "Thử tay cho chủ quán" trên + CHƯA KIỂM; (c) → ghi ở báo cáo cuối.
