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
- `--day-du` sau vòng sửa 1 (code 95933538) và sau vòng sửa 2 (code 38ccfd66 — HEAD code mới nhất): mỗi lần PASS 255 · FAIL 0 · CẢNH BÁO 2 (packages.js:201;
  số dòng cứng 6 — cả hai có từ trước, không trong diff) · "dist đã commit KHỚP với src hiện tại".
- Vòng sửa 2 (soát độc lập lần 2 KHÔNG ĐẠT, chỉ lỗi nhẹ — báo cáo nguyên văn ở `## Soát độc lập — lần 2`): hạn in giờ theo dữ liệu (cả nguyên liệu), phiếu tự duyệt →
  ô Quản lý trống, đổi tên ca D4. Bài trước: đỏ trên code trước vòng sửa 42 · 2 → xanh 44/44; gốc 8 · 36. Đột biến 39/39 BẮT.

## Chỗ vá → đột biến (`viec/KHO-IN-2/dot_bien.py`, 39 đột biến · BẮT 39 · SỐNG 0 · HỎNG 0 · LẠC 0; đối chứng 44 đạt · 0 hỏng)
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
| Hạn có giờ in cả giờ (mọi dòng, phần B), hạn gõ theo ngày chỉ ngày (vòng sửa 1, 2) | BV-30-han-bang-dong-mat-gio · VS-31-han-px-phan-B-mat-gio · VS-32-gio-ca-cho-han-go-theo-ngay · VS-37-gio-chi-cho-thanh-pham-tro-lai |
| Phiếu tự duyệt → ô Quản lý trống (vòng sửa 2) | BV-38-o-quan-ly-in-ten-nguoi-tu-duyet · VS-39-tu-duyet-xoa-ca-ten-nguoi-nhan |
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

- (vòng sửa 2) Ô Quản lý của phiếu TỰ DUYỆT nay để trống ký tay — cả khi người tự duyệt là chủ quán. Mẫu `demo_mau.html` (dòng dữ liệu phiếu nhận) in tên chủ quán ở
  cả "Người nhận" lẫn "Quản lý / chủ quán" vì chủ quán tự nhận. Tờ in không biết vai của người duyệt (phiếu chỉ có tên đăng nhập) nên máy chọn cách an toàn: không in
  tên như thể quản lý đã ký. Muốn in tên khi người tự duyệt là chủ / quản lý → việc nhỏ sau: máy chủ trả thêm vai người duyệt.
- (vòng sửa 2) Phiếu dài sang tờ 2: đầu bảng lặp nhưng tờ 2 không có số phiếu / nhãn liên (phiếu việc không đòi). Chủ quán xem khi thử tay.
- (vòng sửa 2) A5: khung mỗi liên cao tối thiểu 186 mm trong vùng in 194 mm (lề 8 mm) để ô ký nằm đáy tờ như mẫu. Trình duyệt / máy in ép lề lớn hơn ~12 mm thì một liên
  có thể tràn sang tờ thứ hai — chỉ thấy khi thử tay trên máy in quầy (mục Thử tay). Có tràn thì hạ con số này.

## Câu hỏi
- **Chưa push được — cần chủ quán (hoặc chat soát) gộp.** Nhánh mây `origin/viec/KHO-IN-2` có commit `cea56a90` (chủ quán chốt thêm vào phiếu việc, 23.12 21:10)
  mà máy chưa có; máy có các commit việc chưa push. `git push -u origin viec/KHO-IN-2` bị GitHub từ chối (không tiến thẳng được); `git rebase` bị người gác chặn
  ([GIT-LENH] "gộp là việc của chủ quán"), `git merge` cấm. Máy KHÔNG lách (không cherry-pick, không đẩy nhánh khác). Nội dung chốt thêm ĐÃ làm theo (mục Bước 3–6).
  Đề xuất: chủ quán cho phép một lần `git pull --no-rebase origin viec/KHO-IN-2` (commit kia chỉ thêm 4 dòng cuối phiếu việc, máy không sửa file đó — không xung đột),
  hoặc chat soát kéo nhánh máy về rồi ghép.

## Thử tay cho chủ quán (LUAT §6.4 — máy in quầy, khay A5)
1. Kho › mở một **phiếu nhận** đã duyệt › bấm **In** (khổ A5): ra đúng số tờ = số liên trong Cài đặt; mỗi tờ có "LIÊN 1 · GIAO" / "LIÊN 2 · LƯU", bảng có Đơn giá ·
   Thành tiền · Tổng, chữ ĐEN rõ (không xám, không đỏ), ô ký dưới đáy tờ: Người nhận có tên, ô Quản lý / chủ quán TRỐNG để ký tay (phiếu nhận tự duyệt).
2. Mở một **phiếu phát sinh** › bấm **In**: KHÔNG có giá; hạn có cả giờ (vd "07:30 24/12/2026"), trừ hạn gõ theo ngày chỉ in ngày.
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

## Soát độc lập — lần 2 (agent độc lập, `/ra-soat`; báo cáo nguyên văn)
```
KHÔNG ĐẠT (chỉ còn lỗi NHẸ — không lỗi nào đụng tiền, điểm, ví, lộ thông tin, ngoài Phạm vi hay file Cấm)

Tóm tắt: vòng sửa 1 đã sửa đúng 5/6 lỗi của lần soát 1. Mình đo lại bằng Chromium với TOÀN BỘ CSS đã dựng (dist), không chỉ hai file: mọi chữ trên tờ in đều ra rgb(0,0,0). Đường giá đúng, dist khớp src. Còn 4 lỗi nhẹ: (1) lỗi "hạn mất giờ" mới sửa một nửa, nguyên liệu vẫn mất giờ, kèm một chú thích sai; (2) ô "Quản lý / chủ quán" in sẵn tên nhân viên tự duyệt; (3) tên một ca bài cũ nói sai điều nó kiểm; (4) chưa có kết quả `--day-du` trên HEAD.

LỖI TÌM ĐƯỢC:
1. [NHẸ] client/src/pages/Kho/XemPhieu.jsx:46-47, :62 — `hanIn(d.han_dung, d.san_pham_id != null)`: hạn NGUYÊN LIỆU vẫn chỉ in ngày. Đây là cùng khuôn với LỖI 2 lần 1 nhưng mới sửa nửa vời (K4). Căn cứ: hạn nguyên liệu mặc định cũng là "giờ nhận + N ngày, giữ giờ". Xem server/kho/nhapHang.js:76 (`d.han ?? duLieu.hanLo(lucLo, …han_ngay)`) và server/kho/duLieu.js:120 (`hanLo` giữ `String(luc).slice(10)`). Hạn nguyên liệu có thể chỉ 1 ngày (server/kho/ghiNguyenLieu.js:93: 1…3650 ngày). Máy so tới từng giây (server/kho/tinh.js:158-160). Chỉ hạn người dùng gõ theo ngày mới thành 23:59:59 (tinh.js:238). Ví dụ: sữa nhận 15:20, hạn 2 ngày, giấy chỉ ghi ngày, trong khi máy coi là quá hạn từ 15:20. Tờ cũ in `gio()` có giờ (gốc BangDong).
   Hai khẳng định sai cần sửa cùng (K1):
   - chú thích XemPhieu.jsx:46 "nguyên liệu (hạn dài)";
   - ke_hoach.md:79-80.
   Thêm nữa, bài thử V2f (cong_cu/thu_KHOIN2.js:206, :209-212) dùng chính dữ liệu "Cam … 2026-12-30T15:20:00" — một hạn mang giờ thật — rồi KHOÁ việc in "30/12/2026". Tức là bài đang khoá hành vi làm mất thông tin, và đột biến VS-32 bắt người sửa đúng (K3/K5).
   Cách gọn hơn mà vẫn đúng: dùng một vị từ theo dữ liệu, không đoán theo loại dòng — in giờ khi phần giờ ≠ "23:59:59". Như vậy bỏ được tham số `coGio` và nhánh `san_pham_id`. Nếu chủ quán muốn nguyên liệu chỉ in ngày thì phải là quyết định ghi lại, không suy từ dữ liệu giả của demo.
2. [NHẸ] client/src/pages/Kho/XemPhieu.jsx:40-43, :118 — ô "Quản lý / chủ quán" (PN, PS, DH, KK) và ô "Quản lý" (PX) in sẵn `nguoi_duyet`. Nhưng phiếu nhận LUÔN tự duyệt bởi người nhận (server/kho/nhapHang.js:73 `tuDuyet: true`; server/kho/duLieu.js:169 `nguoi_duyet = nguoi`). Phiếu kiểm kê cũng luôn tự duyệt (server/kho/kiemKe.js:103, :112). Phiếu phát sinh và phiếu xuất tự duyệt khi người tạo có quyền XUAT_KHONG_DUYET (server/kho/phatSinh.js:120, server/kho/duong.js:287). Hậu quả: một phiếu nhận do nhân viên tạo sẽ in TÊN NHÂN VIÊN dưới vai "Quản lý / chủ quán", như thể quản lý đã ký duyệt. Demo chỉ có trường hợp chủ quán tự lập, nên không thấy chuyện này. Bài V6 (thu_KHOIN2.js:229) dùng `nguoi_tao: 'nv_nhan'`, `nguoi_duyet: 'ql_ok'` cho PN — một tổ hợp không có trong dữ liệu thật (K3: dữ liệu thử không giống thật; K5). Đề xuất cách an toàn nhất (LUAT §6.6): ô Quản lý chỉ in tên khi `nguoi_duyet !== nguoi_tao`, còn không thì để trống để ký tay. Thêm ca cho "PN tự duyệt → ô Quản lý trống".
3. [NHẸ] cong_cu/thu_KHOIN1.js:232 — tên ca "D4 nội dung phiếu kho không đổi" trong khi nội dung (chữ ký) đã đổi theo LUAT §6.8, và regex mới kiểm hằng `KY`. Tên ca nói một đằng, máy kiểm một nẻo (K3). Nên đổi tên ca theo đúng điều đang kiểm.
4. [NHẸ, quy trình] viec/KHO-IN-2/trang_thai.md:40-42 — kết quả `npm test -- --day-du` là của 1698162c, TRƯỚC vòng sửa 1. Chưa có kết quả trên HEAD ae8e72d5 (LUAT §6.3; KHUON_LOI bổ sung 11.11: "sau mỗi vòng sửa cập nhật lại MỌI số"). Mình chạy `--day-du` nhưng bị dừng vì quá hạn 20 phút của mình, nên không có kết quả. Máy phải chạy lại và ghi số mới.

Trả lời 8 mục:
1. K3 — bài thử:
   - `node cong_cu/thu_KHOIN2.js`: 43/43 đạt. Với `--goc` (bản chưa vá): 8 đạt · 35 hỏng — đỏ thật, và đỏ ở cả các ca máy chủ thật (S1, S2, S2b, S3, S6) lẫn các ca vẽ React thật (V0–V11).
   - Các ca [V] vẽ ToInPhieu bằng React thật, các ca [S] chạy route thật với kho tạm — kiểm hành vi, không phải marker suông.
   - Các ca [C] (C1–C8) là dò chuỗi nguồn, tức kiểm sự CÓ MẶT của bản vá; ghép marker suông vào vẫn làm chúng xanh. C8 chỉ soi index.css tìm `!important`, không đo màu thật. Mình đo bằng Chromium với toàn bộ CSS dist: đen hết (script /tmp/claude-0/s/377159692388/scratchpad/soat2/mau_dist.js).
   - Đột biến: chạy 10 cái (BV-29…BV-36, BV-9, VS-4) → đối chứng XANH 43·0, BẮT 10/10.
   - Bài cũ: KHOIN1 69/69 trên HEAD, đỏ 3 trên gốc (B số bản, B cỡ chữ, D4); GIAODIEN4b 61/61.
   - Lỗ: V2f khoá ngược (LỖI 1), V6 dùng dữ liệu không có thật (LỖI 2).
2. K4 — đường song song:
   - Chỗ in hạn: 2 chỗ (XemPhieu.jsx:62, :85). Phần B và dòng thành phẩm đã có giờ; dòng nguyên liệu chưa (LỖI 1).
   - Đọc trường mới: grep `thanh_tien|tong_thanh_tien|don_vi_gia` → khoá mới chỉ sinh ở duLieu.js:458, :461. Mọi đường đọc phiếu kho đi qua `traPhieu` → `traVe` → `boGia` (duong.js:210, :224-228). `docPhieu(` chỉ được gọi ở duong.js:225.
   - Tên `don_vi_gia` đã có sẵn là trường ĐẦU VÀO (quyCach.js:18, :81; nhapHang.js:51; KhoiNhapLo.jsx:20; suaPhieu.js:26) với cùng nghĩa "đơn vị của giá". `boGia` chỉ áp lên phản hồi, và suaPhieu.js:26 không chép dòng phản hồi vào thân sửa → không xung đột.
   - `dl.tong` ở quầy chỉ XemPhieu.jsx:75, :80, :272 đọc.
   - Mọi chú thích lần 1 nêu đã sửa trong Phạm vi; kho.css:28 nằm ngoài Phạm vi, đã ghi Phát hiện.
3. K5 — các luồng đi qua điều kiện mới:
   - `coGia` (XemPhieu.jsx:54): chủ/quản lý xem PN → có giá; nhân viên → không; PN thiếu giá → "—"; các loại phiếu khác → không giá.
   - `AN_KHAC`: chỉ chèn khi XemPhieu in; In thử (V11) chạy; bảng chốt KiemKe giữ luật cũ (C5).
   - `ganSoLo` giờ luôn được gọi: PX chưa duyệt → mảng rỗng, soLo trả Map rỗng ngay (loNguyenLieu.js:17), không thêm truy vấn.
   - Nút In chỉ hiện khi `daDuyet` (XemPhieu.jsx:360) → phiếu chờ duyệt hay đã huỷ không in được, nên tờ in không cần dòng trạng thái.
   - Không thấy luồng nào bị chặn oan. Chỉ có thông tin trên giấy bị mất hoặc sai: LỖI 1, LỖI 2.
4. K1 — khẳng định không căn cứ: XemPhieu.jsx:46 và ke_hoach.md:79-80 viết "nguyên liệu (hạn dài)" là sai (LỖI 1). trang_thai.md:40 là số của bản cũ (LỖI 4). Các câu khác mình đối chiếu đều khớp code: docPhieu chỉ gọi ở traPhieu; 43 / 8·35; SỐ CA 43 · 69 · 61.
5. Đường tiền:
   - Không trường tiền nào lấy từ client. Thành tiền tính ở máy chủ bằng `tinh.tongTien` (tinh.js:214, duLieu.js:458, :461).
   - KHOA_GIA thêm `thanh_tien`, `tong_thanh_tien`, `don_vi_gia` (tinh.js:73) → nhân viên bị gỡ (S4, BV-9 và BV-36 đều bị BẮT).
   - Phiếu PS/DH/KK/PX của quản lý không in giá hay giá vốn (V4; VS-4 BẮT).
   - Trường mới `lo` của PX chỉ có `{nguyen_lieu_id, lo_id, so_lo}`, không có tiền (duLieu.js:414-417, loNguyenLieu.js:114-118).
   - Không mở thêm quyền: `anGia` dựa vào vai trò (duong.js:209), cùng điều kiện màn hiện `don_gia`.
6. P1 — dist: mình build ra thư mục nháp → `index-C-Odc9iN.js` và `index-D9aAN6pC.css`, TRÙNG với client/dist/assets đã commit. Cây vẫn sạch.
7. Nghiệm thu: xem dòng NGHIỆM THU bên dưới.
8. Đơn giản:
   - (a) `hanIn(luc, coGio)` đoán theo `san_pham_id` → đổi sang một vị từ theo dữ liệu (giờ ≠ 23:59:59). Vừa gọn hơn vừa sửa luôn LỖI 1.
   - (b) inPhieuKho.css:26 `min-height: 186mm` chỉ để đẩy ô ký xuống đáy, nhưng chỉ chừa 8 mm so với vùng in 194 mm (xem NGHI NGỜ). Bỏ min-height thì ô ký nằm ngay dưới bảng, vẫn một tờ mỗi liên, mà hết rủi ro tràn tờ.
   - (c) duLieu.js:461 dùng `tongTien` với `so_luong: 1` hơi khéo, nhưng tác giả giữ để dùng lại một hàm làm tròn: chấp nhận.
   - ToInPhieu, BangIn, PhanPX nằm trong XemPhieu.jsx (trong Phạm vi, dưới 500 dòng): chấp nhận.

Đối chiếu lỗi lần 1:
- LỖI 1 (màu) ĐÃ SỬA: đo Chromium với toàn bộ CSS dist → đen hết.
- LỖI 2 (hạn) SỬA MỘT NỬA → LỖI 1 lần này.
- LỖI 3: KHOIN1 B đã sửa (đỏ trên gốc). A4c ghi Phát hiện đúng theo LUAT §6.9.
- LỖI 4 (code chết) đã bỏ.
- LỖI 5 (chú thích) đã sửa trong Phạm vi.
- LỖI 6 (K1 về lô PX) đã đính chính, và cột Lô PX đã làm (S6, V2g; dựng PDF thấy "Lô 1, 4").
- NGHI NGỜ 3 (`don_vi_gia`) đã xử lý.

NGHI NGỜ:
- inPhieuKho.css:26: A5 `min-height: 186mm` so với vùng in 194 mm (lề @page 8 mm). Nếu trình duyệt hay máy in ở quầy bỏ qua lề @page hoặc ép lề lớn hơn khoảng 12 mm (một số Safari iOS hay driver máy in), mỗi liên sẽ tràn sang tờ thứ hai — đúng cái "phí giấy" chủ quán than. Chromium ra đúng 1 tờ mỗi liên (mình dựng PDF: PN A5 2 liên → 2 trang; A4 2 liên → 2 trang; PN 40 dòng → 2 trang, đầu bảng lặp, ô ký ở trang cuối; PX 6 món 2 liên → 6 trang).
- Trang thứ 2 trở đi của phiếu dài không có số phiếu hay nhãn liên. Phiếu không đòi; chỉ ghi lại để chủ quán xem khi thử tay.
- C8 kiểm nguồn chứ không đo màu thật. Hiện đúng, nhưng một luật CSS sau này có độ ưu tiên cao hơn sẽ không bị bắt.

NGHIỆM THU: 22/24 mục có bằng chứng · mục thiếu: (1) ô ký in đúng tên người duyệt khi phiếu tự duyệt — V6 chỉ thử tổ hợp không có thật, thực tế in sai (LỖI 2); (2) hạn dùng trên giấy đủ thông tin — nguyên liệu mất giờ (LỖI 1).
Mục có bằng chứng, mỗi dòng một mục:
- đầu phiếu và tên đúng loại: V1
- tên quán từ Cài đặt, không viết cứng: V1b
- PX dùng tên "PHIẾU XUẤT PHA CHẾ": V1
- bảng đủ cột: V2, V2c, V2e, V2g
- DH và PX có ô ☐: V2c, V2e
- PX đủ phần A / B bảng con / C "Thực ra": V2e
- PN đơn giá, thành tiền, tổng đúng số máy chủ: S1–S3, V3, V3b
- PS / PX / DH / KK không chữ giá: V4
- giá chỉ cho người xem được giá: S4, S4b, V5
- 2 liên → 2 nhãn: V7b
- 1 liên không nhãn: V7
- "IN LẠI · LẦN n" còn: V8
- khối thông tin 2 cột: V10
- ô ký 3 cột đúng bộ vai theo loại: V6, V6b, V6c, V6d
- mỗi liên một tờ A5, số liên theo Cài đặt: V9, C1, C4, PDF Chromium
- A4 chọn được, giãn theo khổ, không ghép: V9, C4, PDF
- sang trang, đầu bảng lặp, không cắt dòng: C3 + PDF (pdfplumber đếm đầu bảng mỗi trang)
- In thử dùng cùng mẫu: V11
- màn xem phiếu không đổi: diff chỉ gỡ các nhánh `kho &&` + KHOIN1 / GIAODIEN4b xanh
- đột biến bỏ cột / in giá ở PS / mất tên ô ký bị BẮT: có trong dot_bien.py; mình chạy lại VS-4, các cái còn lại theo bảng của tác giả
- bài cũ khoá bố cục in đã đổi: KHOIN1, GIAODIEN4b
- build dist: so tên băm trùng
Ghi nhận, không tính thiếu: thử tay trên máy in quầy (trang_thai.md:88-93 có 3 thao tác cho chủ quán, ghi CHƯA KIỂM) và `node tu_chay/cong.js chay` là việc máy làm sau soát.

CHƯA SOÁT ĐƯỢC:
- In thật trên máy in quầy và trình duyệt của quầy (lề thật, Safari hay Chrome, số tờ).
- `npm test -- --day-du` trên HEAD: chạy quá 20 phút, bị dừng, không có kết quả. Dist thì mình đã so riêng.
- Cả bộ 36 đột biến: chỉ chạy 10.
- `node tu_chay/cong.js chay`.
- Các nhánh `viec/*` chạy song song: `git ls-remote` / `gh` bị người gác chặn.
- Mình không xem được ảnh PDF theo trang (`pdftoppm` bị chặn); chỉ trích chữ từng trang bằng pdfplumber và xem ảnh chụp cả trang.

BÀI HỌC:
- KHOÁ: ca thử hạn trên giấy phải dùng hạn tự tính bằng `hanLo` (giờ ≠ 23:59:59) cho CẢ nguyên liệu, kèm đột biến "cắt giờ". Không viết ca khoá việc mất thông tin.
- KHOÁ: dữ liệu thử ô ký phải lấy từ tổ hợp có thật trên máy chủ: PN, KK luôn `nguoi_duyet = nguoi_tao`. Thêm ca "tự duyệt → ô Quản lý trống".
- NGUYÊN TẮC (K4): sửa lỗi "trường X mất thông tin" thì liệt kê MỌI nguồn sinh ra X (ở đây `hanLo` dùng cho cả thành phẩm lẫn nguyên liệu), không dừng ở các ví dụ người soát nêu.
- NGUYÊN TẮC (K5/K1): in tên vào một vai (Quản lý) thì kiểm người đó có thật giữ vai ấy không. Trường `nguoi_duyet` của phiếu tự duyệt là người tạo, không phải quản lý.
- NGUYÊN TẮC (K3): chiều cao tối thiểu để đẩy ô ký xuống đáy phải chừa khoảng an toàn rộng hơn lề máy in hay trình duyệt có thể ép, hoặc bỏ hẳn. Tràn một chút là thêm nguyên một tờ.

Script mình tạo, tất cả trong thư mục nháp, không sửa file nào trong kho:
- /tmp/claude-0/s/377159692388/scratchpad/soat2/mau_dist.js — đo màu chữ bằng toàn bộ CSS dist
- /tmp/claude-0/s/377159692388/scratchpad/soat2/xem_dist.js — dựng PDF bằng CSS dist, ra /tmp/claude-0/s/377159692388/scratchpad/soat2/to_in2/
- /tmp/claude-0/s/377159692388/scratchpad/soat2/doc_pdf.py — trích chữ từng trang PDF
- /tmp/claude-0/s/377159692388/scratchpad/soat2/dist_thu/ — bản build để so băm
Không dùng gì từ bộ nhớ (memory) của người dùng; không có gì mới cần lưu.
```
Xử lý (vòng sửa 2, commit 98028bea bài trước → 38ccfd66 code): LỖI 1 → `hanIn(luc)` một vị từ theo dữ liệu (giờ ≠ 23:59:59 thì in giờ), bỏ tham số `coGio` và nhánh
`san_pham_id`; V2f đổi (Cam 15:20 → "15:20 30/12/2026", thêm dòng 23:59:59 → chỉ ngày); chú thích XemPhieu + ke_hoach đính chính; đột biến BV-30 (đổi neo), VS-32 (đổi
thành "in giờ cả hạn gõ theo ngày"), VS-37 (cách cũ "giờ chỉ cho thành phẩm" trở lại). LỖI 2 → `tenKy`: ô `nguoi_duyet` trống khi bằng `nguoi_tao`; V6e dữ liệu máy chủ
thật (phiếu nhận của chủ, của nhân viên, phiếu xuất của chủ — đều tự duyệt); BV-38, VS-39. LỖI 3 → đổi tên ca D4 (điều kiện giữ nguyên). LỖI 4 → `--day-du` chạy lại
trên HEAD (ghi ở mục Bước 3–6). Đỏ trên code trước vòng sửa 2 (ae8e72d5): 42 · 2 (V2f, V6e). NGHI NGỜ min-height 186 mm → giữ (mẫu chủ quán duyệt đặt ô ký dưới đáy: `demo_mau.html`
`.ky{margin-top:auto}`; Chromium 1 tờ / liên) và ghi CHƯA KIỂM + thử tay; NGHI NGỜ trang 2 không số phiếu → Phát hiện; C8 dò nguồn → đã đo bằng Chromium 2 lần (vòng 1 và người soát lần 2), ghi CHƯA KIỂM.
