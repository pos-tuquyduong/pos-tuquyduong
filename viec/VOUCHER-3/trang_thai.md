# VOUCHER-3 — trạng thái

## Bước 1 — đối chiếu bản chụp (08.12.2026)
- Nhánh `viec/VOUCHER-3`, cây sạch (hook mở phiên: "đã có đủ commit của origin — không kéo").
- `git fetch origin viec/VOUCHER-3`: HEAD `415b290` · FETCH_HEAD `415b290` — bằng nhau, không kéo.
- `git log --oneline -3`:
  ```
  415b290 PHIEU: VOUCHER-3 — chờ duyệt kế hoạch
  f17fa62 Merge pull request #194 from pos-tuquyduong/viec/WALLET-2
  5b43c06 WALLET-2: chat ban 48 — HEAD DA KIEM a92bcc6c
  ```
- Có commit `PHIEU: VOUCHER-3`. Mốc cổng (chủ quán giao): `node tu_chay/cong.js chay . f17fa62e HEAD viec/VOUCHER-3` (= main, đúng đề xuất ý (8)).

## Bước 2–3 — đọc code, kế hoạch
- Đã đọc: phiếu, `TIEN_DO_POS.json:1592-1599` (mục VOUCHER-3 có 8 ý — phiếu nêu (1)–(6) "và các ý tiếp theo"), báo cáo + Phát hiện của
  `viec/VOUCHER-2/trang_thai.md` (14.11 lần 3, 15.11), code thật (số dòng trong `ke_hoach.md` §1).
- Kế hoạch: `viec/VOUCHER-3/ke_hoach.md`. Việc TIỀN → **DỪNG chờ chủ quán duyệt** (phiếu: CHỜ DUYỆT KẾ HOẠCH).

## Câu hỏi
Q1–Q4 (`ke_hoach.md` §9): chủ quán đã trả lời 10.12 (cuối phiếu). Câu mới của phiên 10.12:
**(11.12) Q-A…Q-D ĐÃ TRẢ LỜI** ở cuối phiếu (commit e8883b95): Q-A mở Phạm vi → I20 đã làm; Q-B, Q-C, Q-D giữ như đề xuất. Không còn câu mở.


- **Q-A (ý (4) I20 — Phạm vi).** Người gác chặn: `[G-LUAT] file luật chỉ sửa được khi mục Phạm vi ghi ĐÚNG TÊN file (glob chung không tính)`.
  Việc cần: bạn thêm vào mục `## Phạm vi` của phiếu hai dòng đúng tên: `cong_cu/gia_lap/bat_bien.js` và `cong_cu/thu_gia_lap.js`. Phiên sau dán
  code đã viết sẵn ở `viec/VOUCHER-3/I20_cho_pham_vi.md` (bất biến I20 + `server/utils/doiSoat.js` + ca V3-4 + đột biến), chạy lại cổng.
  Đề xuất của mình: gộp phần quầy + máy chủ + App trước (đúng lời bạn dặn "App chưa kịp thì gộp phần quầy + máy chủ trước"), I20 làm ngay phiên
  sau. Lưu ý: tới khi có I20, `thu_gia_lap.js` đỏ 12 ca (`--day-du` và cổng đỏ ở bài này) — vì bài đã có 9 ca I20 mà file luật không cho gỡ.
- **Q-B (chốt phiên, voucher lỗi KHÁC 0đ).** Bạn dặn: phiên chuyển khoản đã nhận tiền → tự bỏ voucher không dùng được, đơn vẫn ghi. Mình chỉ làm
  được với voucher **0đ** (bỏ ra không đổi số tiền). Voucher còn tiền mà lúc chốt bị hết hạn / hết lượt: bỏ ra thì đơn đắt hơn số khách đã chuyển,
  máy chủ đối chiếu tiền (lệch quá 1đ) → 400, phiên báo lỗi như trước VOUCHER-3. Đề xuất: GIỮ như vậy — phiên chuyển 'loi' như hiện nay
  (`server/utils/giuCho.js:199-202` — chốt hỏng vì ĐƠN → phiên 'loi'; chốt muộn hỏng thì không khoá phiên), quán xử lý tay khoản đã nhận (hiếm: voucher đã được giữ chỗ trong giao dịch tạo phiên — ý (3)). Nếu bạn muốn "vẫn ghi đơn", cần quyết thêm: quán chịu
  phần chênh, hay ghi nợ khách phần chênh?
- **Q-C (bỏ voucher 0đ có thể làm voucher khác giảm ít hơn).** Người soát tìm ra bộ số: giỏ hai món 50.000; A 40.000 cho cả hai món, D 49.967 cho
  món 2, B 30.000 cho món 1, Q 1 % cho món 2. Có Q: giảm 40.000 + 49.967 + 10.000 + 0 = 99.967. Q giảm 0đ nên bị bỏ → tính lại không Q: 40.000 +
  10.000 + 30.000 = 80.000 (khách trả thêm 19.967). Lý do: cách chia của ý (5) xét "món nào còn voucher khác đứng sau" — Q (dù 0đ) làm A chọn trừ
  món khác. Cần 4 voucher theo món chồng nhau (N mặc định 3) nên rất hiếm. Đề xuất: GIỮ cách hiện tại (bỏ voucher 0đ rồi tính lại — số khách
  thấy luôn khớp số ghi đơn, không voucher nào "ảo"), ghi Phát hiện. Cách khác: bỏ voucher 0đ nhưng giữ nguyên số của các voucher còn lại (tổng
  không đổi, nhưng số ghi đơn được tính từ một voucher không có trên đơn). Bạn chọn một.
- **Q-D (câu lý do voucher nhóm / món).** Bạn ghi ví dụ "Chỉ áp cho nhóm Trà". Hiện máy chủ dùng câu có sẵn từ VOUCHER-2 / bản mẫu: "Đơn chưa có
  món được áp voucher này" (không nêu tên nhóm) — kế hoạch §10 tự chọn giữ. Đề xuất: GIỮ câu hiện tại cho kịp hạn (đổi câu là đổi bản mẫu + hợp
  đồng App); nếu bạn muốn nêu tên nhóm / món, mình làm ở việc sau.

## Phát hiện
(Số dòng ở ba gạch đầu tiên chép từ `ke_hoach.md` §2 (08.12). Phiên này chưa đọc lại.)
1. `ban_mau_pos/ban_mau_pos.html:327` `const VOUCHER_TOI_DA=3` (dòng đọc 10.12) và chip "chọn rồi viền đỏ" (:347, :359). Bản vẽ đã chốt, chủ quán sửa
   theo luật mới: N từ máy chủ; voucher không dùng được thì mờ, không chọn được, lý do ngay dưới.
2. Client màn khách (`client/src/pages/ManKhach*`, ngoài Phạm vi) chưa vẽ mờ. Máy chủ đã chặn chạm (409 + lý do, ca V3-X4) và trả `ly_do`.
3. `traLuotMa` (`server/utils/tienDaTra.js:70-76`): nguồn lệch khi huỷ / hoàn. Vùng huỷ / hoàn CHƯA rà (CLAUDE.md §8).
4. Mã khuyến mãi chung trong phiên CK không được giữ / xét lượt trong `giuCho.js` (tới lúc chốt mới báo hết lượt). `doiQua.js` chỉ xét `status` của voucher.
5. Ý (8) (gốc cổng = main): sửa `tu_chay/skill_lam_viec.md`, bộ khung đóng băng (LUAT §7). Phiên này dùng mốc main như chủ quán giao.
6. `viec/VOUCHER-2/dot_bien.py`: 11 neo bị VOUCHER-3 làm lạc (10 đã neo lại trong `viec/VOUCHER-3/dot_bien.py` tên `-V3-`; `BV-V2-CHIP-AN` đã lạc
   từ trước VOUCHER-3). Đề xuất: khi gộp, chat ghi chú ở VOUCHER-2 rằng các tên đó đã chuyển sang VOUCHER-3.
7. Người soát vòng 1–2, chưa làm (chỉ ảnh hưởng hiển thị hoặc tốc độ — không đổi số tiền, không quyết voucher có bị tiêu):
   - Chặn chạm theo kết quả xét GẦN NHẤT (`manKhach.js` `S.mo`, `BanHangMoi.jsx` `xetVc`): vừa bỏ một voucher %, các voucher % khác còn mờ cho
     tới lượt tính kế tiếp (thường dưới 1 giây).
   - `xetVoucherVi` xét từng voucher ví: khoảng 3–4 truy vấn mỗi voucher, mỗi lần tính thử. Chưa đo trên Turso thật.
   - Lý do "Đơn chưa có món được áp voucher này" không nêu tên nhóm. Đây là câu của bản mẫu.
   - (vòng 2) Xét thử voucher ship CHƯA chọn trên phí đã trừ mã Ahamove (`orders.js` khối `vouchersXet`) và nhánh `if (x.ngoaiVi) continue;` của
     `xetVoucherVi` chưa ca phủ — hỏng thì chỉ vẽ sai chip / App, máy chủ vẫn chặn khi gửi.
   - (vòng 2) Hai biểu thức "N hợp lệ": `settings.js` PUT (regex `^\d+$` + khoảng) và `voucherCode.js` `layToiDaVoucher` (`Number.isInteger`). Chưa
     lệch kết quả. Gọn hơn: một hàm thuần `chuanToiDa(value)` dùng chung (cả GET đỡ đọc lại CSDL).
   - (vòng 2) Tải Cài đặt hỏng (quầy không chặn) mà khách có ≥ 11 voucher và nhân viên chọn cả 11 → `tinh-thu` 400 cứng `VOUCHER_SAI_DANG` (trần
     10), không báo mềm từng mã; bỏ bớt là hết. Gọn: `tinh-thu` trả kèm N đang dùng.
   - (vòng 3) `xetVoucherVi` chỉ tính thử voucher chưa chọn khi thêm vào CUỐI danh sách: một voucher tiền thêm vào có thể làm voucher % đã chọn
     thành 0đ mà vẫn hiện "dùng được" — tinh-thu kế tiếp bỏ voucher % (khách được giảm nhiều hơn), không mất tiền.
   - (vòng 3) `S.mo` / `xetVc` khớp mã IN HOA; dữ liệu cũ có mã chữ thường (mã sinh ra luôn chữ hoa — `voucherCode.js:11`) sẽ không mờ.
   - (vòng 3) Client màn khách (`client/src/pages/ManKhach/ManChonVoucher.jsx`, ngoài Phạm vi) đã vẽ `t.loi` dưới thẻ; chưa vẽ thẻ MỜ.
   - (vòng 2) `uuDai.js` `phu()` nối chuỗi chỉ số rồi so kiểu chữ ("10" < "2") — vẫn tất định, không phụ thuộc thứ tự giỏ; gọn hơn: so mảng số.
8. Q-C ở trên: cách chia theo món của ý (5) là "tham" (trừ theo thứ tự), không tìm cách chia cho khách được giảm nhiều nhất. Ý (5) chỉ đòi "không
   phụ thuộc thứ tự món trong giỏ", và điều đó đã đạt.
9. (soát bảo mật) `manKhach.js` `trangThaiChon().ly_do` khoá theo MÃ voucher, trả cho thiết bị màn khách qua `latTuMan` (`POST /api/pos/man-khach/voucher`).
   VOUCHER-3 thêm khoá của voucher MỜ (`S.mo`). Kiểu này đã có trước nhánh (`chon` là mã, khoá `S.loi`), và đó là ví của chính khách đứng trước màn.
   Nếu muốn giữ chặt lời "không mã nào ra màn khách": đổi khoá sang `id` thẻ (cần sửa cả client màn khách, ngoài Phạm vi).
10. (11.12, chat trả lời Q-C) Bỏ voucher 0đ rồi tính lại có thể làm voucher theo món khác giảm ít hơn. Muốn vậy cần ≥ 4 voucher theo món chồng nhau,
    trong khi N mặc định là 3. Chat chốt GIỮ cách hiện tại: số khách thấy khớp số ghi đơn. Bộ số ví dụ ở Q-C.
11. (11.12) Phát hiện 1 (bản mẫu `ban_mau_pos.html`: N viết cứng + chip viền đỏ) — chat cho phép sửa bản mẫu cho khớp luật "mờ + lý do",
    nhưng `ban_mau_pos/**` KHÔNG có trong `## Phạm vi` của phiếu. Cổng kiểm Phạm vi, nên mình KHÔNG sửa. Muốn sửa trong việc này thì
    thêm `ban_mau_pos/ban_mau_pos.html` (và file bài thử của bản mẫu nếu cần) vào Phạm vi; không thì làm ở việc sau. Phát hiện 2 (màn khách vẽ mờ)
    để sau, theo chat.
12. (11.12) `thu_DOISOAT1.js` H2 khoá số câu SQL đối soát. Mỗi bất biến mới thêm 1 câu cố định → phải nâng nền tay, lần này 53 → 54.
    Đã có 4 lần (DOI-DIEM-1, VI-QUA-1, QUA-TANG-1, VOUCHER-3). Gọn hơn: tính nền = số bất biến + số câu tổng hợp. Đây là việc của bộ kiểm,
    ngoài mục tiêu phiếu.

## Soát kế hoạch (agent phụ chỉ đọc, 08.12)
- Câu 1 (ngoài Phạm vi): ĐẠT — mọi file kế hoạch sửa nằm trong Phạm vi; ý (8) đã loại.
- Câu 2 (ngắn hơn): (5) bỏ khoá món từ orders.js, dùng "chữ ký" dòng trong uuDai.js — ĐÃ NHẬN; (5) "xử lý sau" theo thứ tự tính (tiền trước, %
  sau) — ĐÃ GHI + ca V3-5c; (6) tinhVoucher phải trả `co_so[]` — ĐÃ TÍNH vào ngân sách; (1) bỏ phần quầy — KHÔNG nhận (số cứng phía quầy), ghi lý do.
- Câu 3 (ca thiếu): thêm dòng (7), dòng hợp đồng + thư App KH (số hợp đồng = "kế tiếp lúc gộp", không cố định v45), V3-5d App; ràng buộc đọc hằng
  lúc gọi cho V3-1a; regex `\d{1,2}` của settings.js — ĐÃ SỬA kế hoạch.
- Câu 4 (đường sót): `voucherCode.js:117` → :118 (sửa); `026_voucher.js:51`, `ban_mau_pos.html:327` (Phát hiện); nguồn lệch `traLuotMa`
  (`tienDaTra.js:70-76`), mã chung không giữ trong phiên CK, `doiQua.js` — ghi Phát hiện; `donApp.js:283/292` App giấu voucher 0đ mà vẫn tiêu —
  ĐÃ THÊM; chốt phiên báo 400 sau khi khách đã chuyển tiền — đổi thành MỀM, đưa vào Q1.

## Dừng (08.12) — chờ chủ quán duyệt kế hoạch + trả lời Q1–Q4 (`ke_hoach.md` §9)

## Phiên 10.12 (tiep) — bước 1
- Hook mở phiên kéo `89b96f8 → 6b8c04c`. Nhánh `viec/VOUCHER-3`, cây sạch. HEAD `6b8c04c` · FETCH_HEAD `6b8c04c` — bằng nhau.
  ```
  6b8c04c PHIEU: VOUCHER-3 — chủ quán trả lời bổ sung 10.12 16:26
  89b96f8 VOUCHER-3: ke hoach sau soat (chu ky dong, 0d o chot phien MEM, so hop dong ke tiep) - DUNG cho duyet
  df9ff9d VOUCHER-3: ke hoach + trang thai buoc 1-3 (cho soat ke hoach, cho chu quan duyet)
  ```
- Chủ quán trả lời (phiếu cuối): Q2, Q4 đồng ý; Q1 + Q3 đổi (mờ, không cho chọn, lý do ngay dưới). Kế hoạch sửa ở `ke_hoach.md` §10, làm luôn.

## Phiên 10.12 — bước 4–7 (bài thử trước, sửa, kiểm, commit)
- Kho nông làm `thu_BH2` / `thu_SAOLUUDEM1` / `thu_NDAPI1` báo "bad revision" → `git fetch -q --unshallow origin viec/VOUCHER-3` (chỉ tải lịch sử).
- Bằng chứng đỏ: `bang_chung_do.txt` (cây gốc 8f3219f, `git archive` vào nháp). Bản lưu trước khi vá: thư mục nháp `goc/`, không trong kho.
- Đã làm: (1) MỘT nguồn N · (3) phiên CK xét lượt của mã · (5) thứ tự theo món không phụ thuộc giỏ · (6) voucher 0đ không bao giờ bị tiêu ·
  mờ + lý do (quầy `ChipVoucher`, App `vouchers_xet` hợp đồng v45, màn khách `manKhach.js`). (2) không đổi code (Q2 đồng ý giữ quyền `manage_settings`).
- **(4) I20 CHƯA làm được** — người gác `[G-LUAT]` chặn sửa `cong_cu/gia_lap/bat_bien.js` và `cong_cu/thu_gia_lap.js` (file luật: Phạm vi phải ghi
  ĐÚNG TÊN, glob `cong_cu/gia_lap/**` / `cong_cu/thu_*.js` không tính). Code I20 đã viết sẵn ở `I20_cho_pham_vi.md`; xem `## Câu hỏi` bên dưới.
  Hệ quả: `cong_cu/thu_gia_lap.js` (đã thêm 9 ca I20 ở commit 25748ff, trước khi biết luật này) ĐỎ ở HEAD 177 đạt · 12 hỏng → `--day-du` và cổng đỏ
  ở bài đó. Không lách, không gỡ được ca (cũng là file luật).
- **Lệch kế hoạch §10 — chốt phiên:** chỉ voucher **0đ** được bỏ mềm ở chốt phiên (đơn vẫn ghi, voucher còn nguyên — ca V3-6g). Voucher lỗi KHÁC
  (hết hạn, hết lượt… lúc chốt) vẫn 400 như trước: bỏ một voucher CÒN TIỀN thì tổng tăng, mà chốt phiên trả đúng `phien.con_lai`
  (`server/utils/giuCho.js:175-178`) và `server/routes/orders.js` đối chiếu `paymentSum` với tổng (lệch > 1đ → 400) — đơn không ghi được dù có bỏ
  voucher. Đây là chỗ máy làm khác chữ chủ quán → `## Câu hỏi` Q-B.
- (7) `thu_gia_lap.js` chập chờn: **CHƯA KIỂM** — bài đang đỏ cố định 12 ca (I20) nên không đo được ca chập chờn; là file luật, không thêm khung đo được.
- (8) đề xuất skill gốc cổng = main: ngoài Phạm vi (bộ khung đóng băng) → `## Phát hiện`.
- Neo lại 10 đột biến của `viec/VOUCHER-2/dot_bien.py` mà VOUCHER-3 làm lạc (viec/VOUCHER-2 ngoài Phạm vi) — trong `viec/VOUCHER-3/dot_bien.py` (tên `-V3-`).
  Ba đột biến kế hoạch KHÔNG dựng: `VS-V3-CHIP-KHONG-MO` (chip chỉ mờ khi đủ N — SỐNG vì máy chủ cũng xét "đủ N" là mờ, hành vi đúng như nhau),
  `VS-V3-GHI-SO-TIEN` (phụ thuộc I20). `VS-V3-0D-TRUOC-AHA` và `VS-V3-HOA-THEO-VI-TRI` đã dựng ở vòng soát 1.

### Chỗ vá → đột biến (`viec/VOUCHER-3/dot_bien.py`, 48 tên)
| Chỗ vá | Đột biến |
|---|---|
| (1) trần MỘT nguồn `VOUCHER_TOI_DA.tran` (orders / donApp / settings) | BV-V3-TRAN-ORDERS · BV-V3-TRAN-DONAPP · BV-V3-TRAN-CAIDAT · VS-V3-TRAN-CONG-MOT |
| (1) mặc định từ máy chủ, GET /settings trả N + trần, Mẫu voucher, quầy | BV-V3-MACDINH-MAY-CHU · BV-V3-GET-N · BV-V3-TRAN-MAUVOUCHER · BV-V3-N-QUAY-MAY-CHU |
| (1) vòng soát 1: N chưa biết (tải Cài đặt hỏng) → quầy không chặn | BV-V3-N-CHUA-BIET-CHIP · BV-V3-N-CHUA-BIET-LAT |
| (3) phiên CK xét `used_count` / `usage_limit` (`voucherDaDung`) | BV-V3-GIU-LUOT · VS-V3-GIU-LUOT-LON-HON |
| (5) thứ tự trừ dòng theo món (số voucher sau phủ, hoà theo danh sách phủ, chỉ voucher theo món tính SAU) | BV-V3-THU-TU · VS-V3-HOA-THEO-VI-TRI · VS-V3-SAU-THEO-GUI |
| (6) voucher 0đ không bao giờ bị tiêu (cả đơn, ship, %, sau mã Ahamove, chốt phiên) | BV-V3-0D-TAO-DON · BV-V3-KHONG-GIAM-CA-DON · BV-V3-KHONG-GIAM-SHIP · VS-V3-0D-TRUOC-AHA · VS-V3-CHOT-PHIEN-CUNG · VS-V3-TAO-PHIEN-MEM · VS-V3-NGUONG-1D · VS-V3-BO-0D-MOT-LAN · VS-V3-PHI-BO-0D · VS-V3-OMA-0D-CUNG |
| (6) câu lý do 0đ (`loiVoucher0d`, `co_so` theo món = tiền món còn) | BV-V3-CAU-0D · BV-V3-HET-MON-CON |
| mờ + lý do: tinh-thu / App / màn khách | BV-V3-XET-TINH-THU · BV-V3-LY-DO-0D · VS-V3-XET-KHONG-DEM · BV-V3-XET-APP · BV-V3-MAN-KHACH-CHAN · BV-V3-MAN-KHACH-LY-DO · BV-V3-MAN-KHACH-THE-LY-DO · VS-V3-XET-NGUONG-1D · VS-V3-XET-BO-DA-CHON-LOI |
| mờ + lý do: màn Bán hàng | BV-V3-CHIP-MO · VS-V3-CHIP-MO-VAN-CHON |
| neo lại đột biến VOUCHER-2 bị lạc | VS-V3-N-NOI · VS-V3-PHAN-TRAM-HAI · VS-V3-SHIP-LA-PHAN-TRAM · VS-V3-PHAN-TRAM-TRUOC · BV-V3-Q24-CON-DONG · VS-V3-Q24-CA-DON-TRU · BV-V3-Q24-BAO · VS-V3-Q24-NGUONG · VS-V3-Q24-TINH-THU-CUNG · VS-V3-GIU-CA-CHINH-NO |

Chạy trọn `python3 viec/VOUCHER-3/dot_bien.py` (sau sửa vòng 1, HEAD 07db9aba): ĐỐI CHỨNG xanh 185 đạt · 0 hỏng → **ĐỘT BIẾN VOUCHER-3: 40/40 bị bắt**
(mỗi tên BẮT ở đúng dòng `✗` của ca ghi trong bảng; không LẠC, không SỐNG, không HỎNG).

## Soát độc lập (/ra-soat) — vòng 1 (báo cáo nguyên văn của agent soát)
```
KHÔNG ĐẠT

Nói ngắn: phần quầy, máy chủ và App của VOUCHER-3 chạy đúng trên các ca đã viết. `thu_VOUCHER2.js` mình chạy lại ở HEAD 6b445fbe được 179 đạt · 0 hỏng, `thu_HOPDONG_KH.js` 186 đạt · 0 hỏng, `client/dist` khớp src (mình build lại ra đúng `index-Nk-mI2ik.js`). Vẫn KHÔNG ĐẠT vì ba lẽ. Một: ý (4) I20 chưa làm, nên `thu_gia_lap.js` còn 12 ca đỏ ở HEAD, mà bài này chạy trong `--day-du` (`kiem_tra_truoc_khi_giao.js:1100`), nên cổng chưa thể đạt. Hai: ý (7) chưa làm, cũng chưa ghi CHƯA KIỂM. Ba: hai nhánh vá chưa có ca thử nào phủ, và một chú thích về tiền là sai (mình đã tính bằng `tinhUuDai` thật).

LỖI TÌM ĐƯỢC:
- `server/routes/orders.js:961-962` (`const loiAha = boVoucher0d(finalShippingFee - giamAha)`): voucher ship thành 0đ sau khi mã Ahamove "cho khách" trừ phí. Chưa ca nào phủ nhánh này. Kế hoạch có ghi ca V3-6e và đột biến `VS-V3-0D-TRUOC-AHA` nhưng cả hai bị bỏ. Trong `thu_VOUCHER2.js` không có `cho_khach`. `thu_GIAOMA1.js:365-375` chỉ có voucher ship còn 8.500đ, không có ca 0đ. Xoá hai dòng này thì voucher ship 0đ lại bị tiêu, mà không bài nào đỏ. Đây là suy từ grep, mình chưa chạy đột biến để xác nhận. — K3
- `server/utils/uuDai.js:491` (xếp hoà theo "chữ ký" dòng): nhánh hoà chưa ca nào phủ. V3-5a/5c (`thu_VOUCHER2.js:1458+`) chỉ có MỘT voucher theo món đứng sau. Kế hoạch có `VS-V3-HOA-THEO-VI-TRI` nhưng bị bỏ. Mình tính tay: A 40.000đ cho {M0 50.000đ, M1 33.333đ}, B 30.000đ cho {M0}, C 30.000đ cho {M1}. Code hiện tại ra [40000, 10000, 30000] ở cả hai thứ tự giỏ, đúng. Nếu nhánh hoà xếp theo vị trí trong giỏ thì giỏ [M1, M0] ra [40000, 30000, 0]. Tức là lỗi (5) quay lại mà không bài nào đỏ. — K3
- `server/routes/orders.js:907-909` và `ke_hoach.md` §10 khẳng định "bỏ voucher 0đ không đổi tổng". Câu này SAI. Mình chạy thật `tinhUuDai`: giỏ [50.000, 50.000]; A 40.000đ {M0,M1}, D 49.967đ {M1}, B 30.000đ {M0}, Q 1 % {M1}.
  - Có Q: [40000, 49967, 10000, 0].
  - Bỏ Q (vòng `boVoucher0d` làm đúng việc này): [40000, 10000, 30000].
  - Tổng giảm tụt từ 99.967đ xuống 80.000đ, tức khách trả thêm 19.967đ chỉ vì một voucher 0đ bị bỏ ra.
  - Nguyên nhân: voucher 0đ vẫn tác động lên thứ tự trừ dòng của voucher đứng trước (`soPhu`).
  - Hệ quả 1: `xetVoucherVi` vẽ Q mờ "0đ", dù chính Q làm voucher khác giảm nhiều hơn.
  - Hệ quả 2: ở chốt phiên, nếu bỏ Q mà tổng đổi thì phép đối chiếu tiền ở `orders.js:1078` trả 400 sau khi khách đã chuyển tiền. Ca này hiếm, vì Q phải biến thành 0đ giữa lúc tạo phiên và lúc chốt.
  - Đây là câu hỏi luật tiền cho chủ quán; chú thích phải sửa. — K1 (chú thích là khẳng định) + tiền
- `client/src/pages/BanHang/BanHangMoi.jsx:155`: `Number(caiDatHoaDon.voucher_toi_da) || 0`. Nếu `GET /settings` hỏng (`:122` có `.catch(() => {})` nuốt lỗi im lặng; Render ↔ Turso từng có "socket hang up") thì N = 0. Khi đó mọi chip voucher bị disabled (`ChipVoucher.jsx`: `chon.length >= toiDa`) và `latTaiCho` không thêm được mã nào, đến khi tải lại trang. Trước đây quầy lùi về 3. Lỗi bên ngoài làm quầy mất khả năng dùng voucher. Cách sửa: chưa có số thì quầy không chặn (máy chủ vẫn chặn N), hoặc lấy N từ kết quả `tinh-thu`. — K5 + ràng buộc §5.3 (lỗi downstream không cascade)
- `server/routes/orders.js:1597-1599` (`loiVoucher0d`): `hetMon` quyết theo `coSo == 0`. Nhưng `coSo = min(con, Σ conDong)` cũng bằng 0 khi voucher CẢ ĐƠN đã ăn hết `con`. Ví dụ V3-5e (`thu_VOUCHER2.js:1467`): voucher thứ ba có `co_so` = 0 trong khi món Y còn nguyên 40.000đ, vậy mà báo "Không còn món để giảm" / `VOUCHER_HET_MON`. Đây đúng là kiểu câu sai mà ý (6) định sửa ("món vẫn còn"). Phải tách `con == 0` (`VOUCHER_KHONG_GIAM`) với `Σ conDong == 0` (`HET_MON`). — K4
- Chốt phiên, voucher lỗi KHÁC 0đ: `orders.js:872` vẫn trả 400 → phiên thành 'loi' (`giuCho.js:194-197`), trong khi khách có thể đã chuyển tiền. Phiếu (phần chủ quán trả lời) ghi: "phiên chuyển khoản đã nhận tiền → tự bỏ voucher đó, đơn vẫn ghi, voucher còn nguyên", áp cho voucher "không dùng được (kể cả 0đ)". Kết luận về lập luận của phiên chính:
  - Lập luận ĐÚNG về kết quả: `giuCho.js:175-178` đặt `transfer_amount`/`cash_amount` = `phien.con_lai`; `orders.js:1071-1083` trả 400 khi |paymentSum − total| > 1. Bỏ một voucher còn tiền ≥ 2đ thì tổng tăng, kiểu gì cũng 400.
  - Ngoại lệ: dung sai 1đ, voucher 1đ bỏ ra vẫn lọt. Không sao vì code không bỏ mềm voucher khác 0đ.
  - Nhưng đây là chỗ máy làm lệch chữ chủ quán: phải ghi vào `## Câu hỏi`, không tự quyết. `trang_thai.md` hiện không có mục này. — K1 / luật "chờ chủ quán quyết"
- `viec/VOUCHER-3/trang_thai.md`: còn thiếu ý (7) (đo hoặc ghi CHƯA KIỂM, kế hoạch §7), danh sách Phát hiện kế hoạch đã hứa (`ban_mau_pos.html:327`, `traLuotMa`, mã chung không được giữ trong phiên CK, ý (8)), và `## Câu hỏi` về Phạm vi của I20. Kế hoạch §2 còn hứa ghi chú một dòng ở `026_voucher.js:51` nhưng chưa có. — K6 (giao nhận)

NGHI NGỜ:
- `server/utils/manKhach.js:419-421` và `BanHangMoi.jsx:172`: chặn chạm dựa trên kết quả xét gần nhất (`S.mo` / `xetVc`). Vừa bỏ chọn một voucher % (hoặc bớt xuống dưới N) xong, các voucher % khác vẫn bị chặn "Mỗi đơn chỉ dùng một voucher giảm %" / "đủ N" cho tới khi lượt tính mới về. Đây là chặn oan tạm thời. Lý do "đủ N" còn trùng phép đồng bộ `S.chon.length >= toiDa` (`:422`); bỏ được VUOT_SO_VOUCHER khỏi phép chặn dựa trên `S.mo`.
- `orders.js:1611-1625` (`xetVoucherVi`): mỗi voucher trong ví gọi `xetMotVoucher` riêng, tức ~3–4 truy vấn nối tiếp (voucher, `maBillCuaVoucher`, `voucherDangGiu`, nhóm). Ví 10 voucher → ~40 lượt đi về Turso cho MỖI lần tính thử (mỗi lần đổi giỏ, mỗi lần màn khách dựng lại). Báo giá App có thể gọi `chiTinh` hai lần (`donApp.js:270-272`). Chưa đo; cách gọn hơn: một câu đọc ví JOIN mã + một lần `voucherDangGiu` cho cả danh sách.
- Lý do "Đơn chưa có món được áp voucher này" không nêu tên nhóm, trong khi phiếu lấy ví dụ "Chỉ áp cho nhóm Trà". Kế hoạch §10 chọn giữ câu cũ của bản mẫu; chưa chắc chủ quán chấp nhận.
- V3-X1 không có ca lý do Flash (`VOUCHER_PHAN_TRAM_FLASH`) dù kế hoạch §10 có liệt kê. Thiếu ca K5 "voucher giảm 1đ vẫn qua và bị tiêu" ngay sát ngưỡng `> 0` (kế hoạch §8). Đột biến `VS-V3-Q24-NGUONG` dùng ngưỡng 10.000 nên không thay được ca biên 0/1đ.
- `HOP_DONG_API_KH.md:4`: `NGAY` vẫn là 2026-12-07 và `DOC_TU_CODE` không nhắc VOUCHER-3, dù đã lên v45.
- `ChipVoucher` so khoá theo `x.ma` (máy chủ trả `UPPER(code)` cho voucher chưa chọn). Mã sinh ra luôn viết hoa (`voucherCode.js:11`), chỉ dữ liệu cũ viết thường mới lệch.

ĐỐI CHIẾU TỪNG MỤC (K1–K5, đường tiền, P1):
- K3: bài thử là bài hành vi (HTTP, trạng thái DB, màn thật), không dò marker, nên marker suông không làm xanh được. Bằng chứng đỏ trên gốc 8f3219f: 151 đạt · 28 hỏng (`bang_chung_do.txt`). Q14c cũ đổi đúng luật §6.8 (đỏ trên gốc). Lỗ: hai nhánh không ca nào phủ (Aha, xếp hoà) như ở trên.
- K4: vị từ `voucherDaDung` đã gom về một chỗ (`voucherCode.js:126`), dùng ở `giuCho.js:126` và `:136`. Chỗ tiêu voucher duy nhất `orders.js:1326-1329`. Chỗ gọi `boVoucher0d`: 2/2. Khối `sai` (`kiemVoucherDon`) chỉ còn MỘT bản (`xetMotVoucher`). Còn sót: câu HET_MON / KHONG_GIAM như đã nêu.
- K5: các ca "phải KHÔNG mờ" V3-X2, V3-1d, V3-3c, V3-6f đều có. Chặn oan: `|| 0` khi `/settings` hỏng; chặn tạm thời theo kết quả xét cũ.
- Đường tiền: không có trường tiền mới nào máy chủ tin từ máy khách. `vouchers_xet` chỉ để hiển thị; N đọc từ CSDL; trần là hằng số của máy chủ.
- P1: dist khớp src.

NGHIỆM THU: 14/21 mục đủ bằng chứng.
- Đủ bằng chứng: (1) một nguồn N (V3-1/1a/1b/1c/1d, V3-X5 "0/4") · (2) quyền (Q2 giữ nguyên, không sửa code) · (3) phiên CK xét lượt (V3-3a/b/c) · số tiền nguyên, so số tính tay có phân số lẻ (V3-5a 4.999,95; V3-6a 0,33) · quầy và App cùng hàm (V3-5d, V3-X3) · hợp đồng v45 + thư nháp App KH (`thu_HOPDONG_KH` 186/0) · MỘT hàm xét `xetMotVoucher` · lý do 0đ trong cùng hàm (V3-X1 0đ) · chip mờ + không chọn được + lý do (V3-X5, Q14c) · App `vouchers_xet` (V3-X3) · chưa thu tiền → 400 kèm `ly_do`, voucher không bị tiêu (V3-6a/b/c) · mã lỗi `VOUCHER_KHONG_GIAM` · ca "phải KHÔNG mờ" từng loại (V3-X2) · hai đột biến phiếu đòi (`BV-V3-LY-DO-0D`, `VS-V3-CHIP-MO-VAN-CHON`; danh sách có, mình chưa chạy).
- Chưa đủ:
  - (4) I20: chưa có trong `bat_bien.js` / `doiSoat.js`; `thu_gia_lap.js` đỏ 12 ca ở HEAD; `thu_DOISOAT1` đã trả về bản gốc.
  - (5): thiếu ca cho nhánh xếp hoà.
  - (6): thiếu ca Ahamove 0đ, thiếu ca biên 1đ.
  - Chốt phiên "đơn vẫn ghi": chỉ làm cho voucher 0đ, phần còn lại lệch phiếu và chưa có câu hỏi.
  - (7) chập chờn: không đo, không ghi.
  - (8): chưa ghi Phát hiện.
  - Hạn "cổng ĐẠT": hiện không thể đạt vì `thu_gia_lap.js` đỏ.
- Tính năng tiền mới (voucher 0đ không bị tiêu, cách chia mới của ý (5)) chưa có quy tắc đối soát: I20 vẫn đang chờ.

CHƯA SOÁT ĐƯỢC: chưa chạy `dot_bien.py` (dựa vào lời phiên chính "25/25 + 9/10"), `--day-du`, `node tu_chay/cong.js chay`, `thu_gia_lap.js`. Chưa đo độ trễ `xetVoucherVi` trên Turso thật. Chưa xem phía App KH và client màn khách (ngoài Phạm vi). Hai lỗ K3 (Aha, xếp hoà) mình suy từ grep và phép tính tay bằng `tinhUuDai`, chưa dựng đột biến chạy thật.

BÀI HỌC:
- KHOÁ: mỗi đột biến kế hoạch đã hứa phải có trong `dot_bien.py`. Một phép người gác, hoặc bước cổng, so tên đột biến giữa `ke_hoach.md` và `dot_bien.py` sẽ bắt được `VS-V3-HOA-THEO-VI-TRI` và `VS-V3-0D-TRUOC-AHA` bị bỏ.
- KHOÁ: ca thử "bỏ voucher 0đ không đổi số của voucher khác" (bộ số A/D/B/Q ở trên). Hiện bộ số này làm đỏ, nên chủ quán cần chọn luật trước.
- NGUYÊN TẮC (K3): thứ tự xếp có nhánh hoà thì phải có ca mà nhánh hoà quyết định kết quả, và ca đó phải có ≥ 2 voucher đứng sau với chữ ký khác nhau.
- NGUYÊN TẮC (K5): con số cấu hình quầy lấy từ máy chủ không được lùi về 0 hay "chặn hết" khi tải hỏng. Không có số thì quầy không chặn, máy chủ là chốt.
- NGUYÊN TẮC (K1): phép tính có thứ tự phụ thuộc vào phần tử khác thì mọi câu "bỏ phần tử X không đổi Y" phải thử bằng một bộ số trước khi ghi vào chú thích hay kế hoạch.
```

### Sửa vòng 1 (bài thử đỏ trước — commit df3401c6; bằng chứng gốc 153 đạt · 32 hỏng, HEAD 185 · 0)
| Lỗi soát báo | Sửa | Ca (đỏ trên gốc) | Đột biến (đã chạy: BẮT) |
|---|---|---|---|
| Nhánh Aha 0đ chưa ca | không đổi code (code đúng) — thêm ca | V3-6e + V3-6e K5 | VS-V3-0D-TRUOC-AHA |
| Nhánh hoà chưa ca | không đổi code — thêm ca bộ số A/B/C của người soát | V3-5f | VS-V3-HOA-THEO-VI-TRI |
| `co_so` theo món lấy min với phần đơn → câu "hết món" sai | `uuDai.js`: `co_so` theo món = tiền món còn; số giảm tính trên min(phần đơn, co_so) | V3-6h (trên code trước vòng 1 cũng ĐỎ) | BV-V3-HET-MON-CON · BV-V3-CAU-0D |
| `|| 0` khi tải Cài đặt hỏng chặn hết voucher | N = 0 nghĩa "chưa biết": chip và lật tại chỗ không chặn; đếm chỉ hiện số đã chọn; máy chủ vẫn chặn N | V3-X6 (đỏ trên code trước vòng 1; xanh trên gốc vì gốc lùi về 3 — ca K5 canh hồi quy) | BV-V3-N-CHUA-BIET-CHIP · BV-V3-N-CHUA-BIET-LAT |
| Chú thích "bỏ 0đ không đổi tổng" sai | sửa chú thích `orders.js` (nói đúng: có thể đổi tổng) — luật tiền → Câu hỏi Q-C | — | — |
| Chốt phiên voucher lỗi khác 0đ | không đổi code — Câu hỏi Q-B | — | — |
| `HOP_DONG_API_KH.md` NGAY / DOC_TU_CODE | NGAY 2026-12-10, DOC_TU_CODE thêm VOUCHER-3 | `thu_HOPDONG_KH` 186 · 0 | — |
| `026_voucher.js:51` ghi chú hứa | thêm một dòng chú thích | — | — |
| (7), Phát hiện, Câu hỏi I20 | ghi ở trên và dưới | — | — |
- Không làm ở vòng 1 (ghi Phát hiện): chặn tạm thời theo kết quả xét cũ; số truy vấn `xetVoucherVi`; câu lý do nhóm không nêu tên nhóm (vòng 2 →
  Câu hỏi Q-D). Ca Flash và ca biên 1đ: vòng 1 xếp nhầm vào "không đụng tiền" — SAI (ngưỡng 0đ / 1đ quyết voucher có bị tiêu); đã làm ở vòng 2.

## Soát độc lập (/ra-soat) — vòng 2 (báo cáo nguyên văn của agent soát)
```
KHÔNG ĐẠT

**Nói ngắn:** Các sửa của vòng 1 đúng và đủ. Đổi `co_so` trong `uuDai.js` không làm lệch số tiền nào: mình so 200.000 bộ số ngẫu nhiên giữa HEAD và bản ngay trước sửa, ra 0 khác biệt. Quầy khi N chưa biết (= 0) không còn chặn voucher, và đột biến bị bắt. Vẫn KHÔNG ĐẠT vì ba lẽ. Một: ý (4) I20 vẫn chờ chủ quán (Q-A), mà code I20 viết sẵn còn một lỗi báo lệch oan. Hai: hai luồng tiền mà kế hoạch / phiếu đã hứa chưa có ca thử — đột biến sống: tạo phiên với voucher 0đ phải trả 400, và voucher giảm đúng 1đ phải qua. Ba: trang_thai xếp ca 1đ vào loại "không đụng tiền", xếp vậy là sai. Mọi lỗi tìm được đều nhẹ, sửa được trong phiếu: thêm ca thử, sửa I20 viết sẵn, không đổi code tiền đang chạy.

Lệnh mình chạy lại ở HEAD 14bb53ca:
- `thu_VOUCHER2.js`: 185 đạt · 0 hỏng.
- `thu_HOPDONG_KH.js`: 186 · 0.
- `npm test`: PASS 205 · FAIL 0 · 1 cảnh báo cũ (`packages.js:196`, ngoài nhánh).
- Build `client` ra thư mục nháp được `index-CSzk4TXe.js`, trùng `client/dist/assets` (P1 đạt).
- Đột biến của vòng 1 qua `dot_bien.py` (đối chứng xanh 185/0): 6/6 BẮT — VS-V3-0D-TRUOC-AHA, VS-V3-HOA-THEO-VI-TRI, BV-V3-HET-MON-CON, BV-V3-CAU-0D, BV-V3-N-CHUA-BIET-CHIP, BV-V3-N-CHUA-BIET-LAT.
- Đột biến mình tự dựng (`/tmp/claude-0/s/842574891099/scratchpad/soat2/dot_bien_soat.py`): 3 BẮT, 6 SỐNG, chi tiết ở dưới.
- Cây kho: `viec/VOUCHER-3/trang_thai.md` đang có sửa chưa commit của phiên chính (dòng "40/40 bị bắt"). Không phải mình sửa.

LỖI TÌM ĐƯỢC:
- **Tạo phiên chuyển khoản với voucher 0đ phải trả 400, nhưng chưa ca nào canh** — `server/routes/orders.js:917` (`else if (!phien || phien.chiTinh) return l;`).
  - Đột biến VS-SOAT-TAO-PHIEN-MEM đổi thành `else if (!phien) return l;` → SỐNG (bài xanh trọn).
  - Khi đó tạo phiên lặng lẽ bỏ voucher 0đ rồi vẫn tạo phiên, trái lời chủ quán "chưa thu tiền → 400 kèm ly_do" và trái kế hoạch §10 ("POST quầy / tạo phiên → 400").
  - Cần một ca tạo phiên (`phienV3`) với ba voucher cả đơn trên đơn 20.000 → 400 VOUCHER_KHONG_GIAM, 0 phiên chờ. — K3
- **Ngưỡng 0đ / 1đ chưa có ca sát ngưỡng** — `orders.js:912` (`!(uuDai.giam_voucher[j] > 0)`) và `orders.js:1626` (`u.giam_voucher[i] > 0 ? null`).
  - Đột biến `> 0` → `> 1` ở cả hai chỗ (VS-SOAT-NGUONG-1D, VS-SOAT-XET-NGUONG-1D) → SỐNG.
  - Kế hoạch §8 đã hứa ca K5 "voucher giảm 1đ vẫn qua và tiêu".
  - Ví dụ dựng ca: món 150đ, voucher 1 % → 1,5 → 2đ (mình chạy `tinhUuDai` ra [2]). Muốn đúng 1đ thì chọn bộ số làm tròn ra 1.
  - `trang_thai.md` (Phát hiện 7, và dòng "Không làm" dưới bảng Sửa vòng 1) ghi việc này "không đụng tiền". Sai: ngưỡng này quyết voucher có bị tiêu hay không. — K3 + K5 + K1
- **Code I20 viết sẵn sẽ báo lệch oan trên đơn đã hoàn** — `viec/VOUCHER-3/I20_cho_pham_vi.md` §1.
  - Câu lọc `WHERE o.status <> 'cancelled'` vẫn lấy đơn `refunded`.
  - Nhưng duyệt hoàn (`server/routes/refunds.js:166` đổi đơn sang 'refunded', `:181` gọi `traLuotMa`) đã gỡ voucher khỏi đơn: `server/utils/tienDaTra.js:76` đặt `used_order_id = NULL`.
  - Còn cột `giam_ship` của đơn thì giữ nguyên. Kết quả: mọi đơn giao có voucher ship đã được duyệt hoàn sẽ bị báo "giảm phí giao … không có voucher ship" trên production và màn Đối soát.
  - Bộ dữ liệu tay trong `thu_gia_lap.js` chỉ có đơn 'cancelled' (D4), nên không bắt được.
  - Sửa: chỉ xét `o.status = 'completed'` (hoặc loại cả 'refunded'), thêm một ca đơn 'refunded' còn `giam_ship`. — K2 (phép báo đỏ oan) + K4
- **Lời hợp đồng chưa có ca canh** — `HOP_DONG_API_KH.md` Ghi chú v45 hứa "Voucher ĐÃ chọn mà không dùng được → `dung_duoc: false` + cùng lý do như `voucher_loi[]`" (`orders.js:1617`).
  - Đột biến VS-SOAT-XET-BO-DA-CHON-LOI (bỏ vòng `kv.loi`) → SỐNG. V3-X1 chỉ có hai voucher đã chọn và cả hai đều dùng được. — K3
- **Ca Flash hứa trong kế hoạch vẫn thiếu** — kế hoạch §10, V3-X1 liệt kê lý do "% lúc Flash"; bài chưa có. Vòng 1 đã báo; phiên chính dời sang Phát hiện mà không có lý do. — K3

NGHI NGỜ:
- `orders.js:1057` — xét thử voucher ship CHƯA chọn tính trên phí đã trừ mã Ahamove; nhánh này chưa ca nào phủ (đột biến VS-SOAT-XET-AHA → SỐNG).
  - Hỏng thì chỉ sai phần hiển thị (chip / App vẽ "dùng được" một voucher sẽ ra 0đ); máy chủ vẫn chặn. Không mất tiền.
- `orders.js:1623` (`if (x.ngoaiVi) continue;`) chưa ca nào phủ (VS-SOAT-NGOAI-VI → SỐNG). Chỉ ảnh hưởng hiển thị.
- **Ghép "N chưa biết" (sửa vòng 1) với trần 10 (ý 1) — mình suy từ code, chưa dựng ca chạy:**
  - Khi `/settings` tải hỏng, quầy cho chọn không giới hạn (`BanHangMoi.jsx:161`).
  - Khách có ≥ 11 voucher mà nhân viên chọn 11 → `tinh-thu` trả 400 cứng `VOUCHER_SAI_DANG` (`orders.js:711`), không báo mềm từng mã.
  - Quầy hiện "Danh sách voucher không hợp lệ" (`tinh.js:417`); bỏ bớt voucher thì hết. Rất hiếm.
  - Cách gọn: `tinh-thu` trả kèm N đang dùng để quầy dùng khi chưa tải được Cài đặt.
- Câu lý do nhóm "Đơn chưa có món được áp voucher này" (`orders.js:1593`) không nêu tên nhóm, trong khi chủ quán ghi ví dụ "Chỉ áp cho nhóm Trà" ("ly_do theo điều kiện cài trong Mẫu voucher").
  - Kế hoạch §10 tự chọn giữ câu cũ, chủ quán chưa duyệt lại. Đây là chỗ lệch lời chủ quán, nên đưa vào `## Câu hỏi`, không để ở Phát hiện.
- Chặn tạm theo kết quả xét cũ (`BanHangMoi.jsx:158,173`): `xetVc` lấy `mayChu.vouchers_xet` mà không so `khoa`; tương tự `manKhach.js` `S.mo`. Đã ghi Phát hiện — đồng ý là nhẹ.
- Số dòng trích trong Q-B: `giuCho.js:199-200` là hai dòng chú thích; câu ghi 'loi' thật ở `:201-202`. Lệch nhỏ (K1).

ĐỐI CHIẾU TỪNG MỤC:
1. **K3 — bài thử có giá trị không?**
   - Bài hành vi thật (HTTP, trạng thái CSDL, màn React thật), không dò marker. Riêng ca "V3-1 `TD?.mac_dinh === 3`" là ca dò hằng số, nhưng V3-1a/b/c/d khoá hành vi nên marker suông không làm xanh được.
   - Đỏ trên gốc: `bang_chung_do.txt` ghi 153 · 32; HEAD 185 · 0, khớp lần chạy của mình.
   - Từng sửa vòng 1 có ca đỏ trước sửa, đã kiểm bằng đột biến đưa đúng lỗi cũ trở lại (BV-V3-HET-MON-CON khôi phục `Math.min(con, …)` → BẮT ở V3-6h).
   - Lỗ còn lại: bốn chỗ nêu ở LỖI (tạo phiên 0đ, ngưỡng 1đ, đã chọn mà lỗi, Flash).
2. **K4 — đường song song.**
   - `grep "voucher_toi_da|VOUCHER_TOI_DA"` trong `server` + `client/src`: mọi chỗ đọc N đi qua `layToiDaVoucher` hoặc GET /settings. `026_voucher.js:52` giữ '3' có chú thích, chủ ý.
   - Chỗ tiêu voucher: 2 (`orders.js:1313` phòng thủ, `:1329` thật).
   - Chỗ gọi `boVoucher0d`: 2/2 (`:921`, `:960`).
   - `co_so` chỉ dùng ở `loiVoucher0d` (`orders.js:914`, `:1626`).
   - Còn hai biểu thức "N hợp lệ": `settings.js:260` (regex `/^\d+$/` + Number) và `voucherCode.js:110` (`Number.isInteger`). Chưa lệch kết quả, nhưng trái K4 "MỘT vị từ" và trái kế hoạch §2 ("dùng `Number.isInteger`").
3. **K5 — chặn nhầm.** Luồng hợp lệ có ca:
   - voucher chưa chọn dùng được không mờ (V3-X2, gồm ship ở đơn giao);
   - bỏ chọn luôn được (`ChipVoucher.jsx` `!dangChon`, `manKhach.js` bỏ chọn trước phép mờ);
   - N chưa biết không chặn (V3-X6);
   - N = 10 với 10 mã (V3-1d);
   - mã nhiều lượt còn lượt (V3-3c);
   - ba voucher cả đơn còn tiền (V3-6f);
   - Aha + ship 17.000 (V3-6e K5).

   Thiếu: ca voucher giảm 1đ (xem LỖI). Chặn tạm theo kết quả xét cũ: đã ghi Phát hiện.
4. **K1 — khẳng định không có căn cứ.**
   - Đúng: Q-C (mình chạy `tinhUuDai` ra đúng [40000, 49967, 10000, 0] với Q, [40000, 10000, 30000] khi bỏ Q); Q-B về kết quả (`giuCho.js:176`, `orders.js:1079`).
   - Sai: "ca biên 1đ… không đụng tiền" (Phát hiện 7). Lệch số dòng Q-B như ở NGHI NGỜ.
5. **Đường tiền (P3/P4).** Không có trường tiền mới nào máy chủ tin từ máy khách. `vouchers_xet` chỉ để hiển thị; N đọc CSDL; trần là hằng số máy chủ; App đặt đơn chỉ gửi voucher báo giá đã nhận (`donApp.js:293`).
   - Thay đổi `co_so` (`uuDai.js:86-87`): `tren = min(con, co_so)` đúng bằng `coSo` cũ.
   - So 200.000 bộ số ngẫu nhiên (`/tmp/claude-0/s/842574891099/scratchpad/soat2/fuzz.js`; có giá lẻ 33.333 / 12.345 / 1đ, %, trần, hạng, Flash, ship, mã chung): `giam_voucher` và `giam_ship` khác bản trước vòng 1 **0 lần**.
   - Cùng lần chạy: hoán vị ngẫu nhiên dòng giỏ đổi kết quả 0 lần; không số âm / số lẻ.
   - Khác gốc 415b290f^ chỉ khi có ≥ 2 voucher theo món (1.731 lần), đúng phạm vi ý (5).
   - Tính tay bộ lẻ: giỏ 33.333, voucher cả đơn 30.000, rồi 15 % cho món → 15 % × 3.333 = 499,95 → 500. HEAD ra [30000, 500].
   - Đột biến bỏ `Math.min(con, …)` ở `tren` (VS-SOAT-TREN-BO-MIN): BẮT ở V3-5e.
6. **P1 — `client/dist/`.** Đạt: build lại ra `index-CSzk4TXe.js`, trùng dist đã commit (499a6d9d sau commit src cuối 0f647586).
7. **Nghiệm thu:** xem dòng NGHIỆM THU.
8. **Đơn giản:**
   - `uuDai.js:95-96`: `phu()` nối chuỗi rồi `soPhu()` tách lại, và so chuỗi chỉ số kiểu từ điển ("10" < "2"). Gọn hơn: tính sẵn mảng voucher phủ mỗi dòng, so độ dài rồi so từng phần tử số. Kết quả vẫn không phụ thuộc thứ tự giỏ.
   - `settings.js:102`: `layToiDaVoucher()` đọc lại CSDL trong khi `settingsObj` vừa đọc xong. Nên tách hàm thuần `chuanToiDa(value)` trong `voucherCode.js`, dùng chung cho GET, PUT (`:260`) và `layToiDaVoucher` — gỡ luôn chỗ hai vị từ ở mục 2.
   - `xetVoucherVi` (`orders.js:1614`): mỗi voucher ví gọi riêng `xetMotVoucher` (3–4 truy vấn). Đã ghi Phát hiện.
   - Quy tắc đối soát cho tính năng tiền mới (voucher 0đ không tiêu, cách chia ý 5) là I20 — vẫn chờ Q-A.

NGHIỆM THU: 15/22 mục có bằng chứng · mục thiếu:
- (4) I20 — **chờ chủ quán Q-A**. Chấp nhận được là câu hỏi, nhưng code viết sẵn phải sửa lỗi đỏ oan đơn 'refunded' trước khi dán.
- (6) / luồng 0đ — thiếu ca biên 1đ (kế hoạch §8).
- Máy chủ chốt chặn "chưa thu tiền → 400": POST quầy có ca (V3-6a/b/c/e); **tạo phiên chưa có ca**.
- `ly_do` theo điều kiện cài: thiếu ca lý do Flash; câu nhóm không nêu tên nhóm (nên hỏi chủ quán).
- Chốt phiên đã nhận tiền → bỏ voucher lỗi, đơn vẫn ghi: chỉ voucher 0đ (V3-6g); voucher lỗi khác **chờ chủ quán Q-B** — chấp nhận được, lập luận đúng.
- Hạn "cổng ĐẠT trước 18:00 11.12": chưa thể đạt (`thu_gia_lap.js` đỏ 12 ca vì Q-A).
- Phiếu "Soát bảo mật: có": `trang_thai.md` chưa ghi đã chạy `/soat-bao-mat`.

Mục có đủ bằng chứng: (1) một nguồn N · (2) quyền · (3) phiên CK xét lượt · (5) thứ tự giỏ · (7) ghi CHƯA KIỂM (chấp nhận) · (8) Phát hiện · số nguyên + tính tay + phân số lẻ · quầy = App cùng hàm · hợp đồng v45 + thư nháp App KH · MỘT hàm xét + lý do 0đ · chip mờ, không chọn, lý do dưới · App `vouchers_xet` · mã lỗi `VOUCHER_KHONG_GIAM` · ca "phải KHÔNG mờ" · hai đột biến phiếu đòi (có trong danh sách; mình không chạy lại hai tên này).

Q-C (bỏ voucher 0đ có thể đổi tổng): chờ chủ quán. Số liệu đã kiểm lại đúng.

CHƯA SOÁT ĐƯỢC:
- Không chạy `--day-du`, `node tu_chay/cong.js chay`, `thu_gia_lap.js` (đã biết đỏ 12 ca vì Q-A).
- Không chạy lại trọn 40 đột biến của `dot_bien.py` — chỉ 6 tên của vòng 1, cộng 9 đột biến tự dựng.
- Độ trễ `xetVoucherVi` trên Turso thật.
- Client màn khách và App KH (ngoài Phạm vi).
- Ca "11 voucher khi N chưa biết" mình suy từ code, chưa dựng chạy.
- Phép so ngẫu nhiên chỉ phủ `tinhUuDai`, không phủ cả đường `taoDon`.

BÀI HỌC:
- **KHOÁ:** mỗi luồng K5 kế hoạch liệt kê ("voucher giảm 1đ vẫn qua") và mỗi đường trả 400 kế hoạch hứa ("tạo phiên → 400") phải trỏ tới một ca + một đột biến trong `dot_bien.py`. Một phép người gác so danh sách K5 / đường của `ke_hoach.md` với tên ca trong bài sẽ bắt được hai lỗ lần này.
- **KHOÁ:** bất biến đọc đơn theo `status` phải có ca dữ liệu tay cho MỌI trạng thái mà đường hoàn / huỷ gỡ voucher ('cancelled' và 'refunded') — I20 viết sẵn chỉ có 'cancelled'.
- **NGUYÊN TẮC (K1):** ngưỡng quyết "có tiêu / có tính tiền hay không" luôn là đường tiền. Không được xếp ca biên của nó vào loại "không đụng tiền" để hoãn.
- **NGUYÊN TẮC (K3):** lời hứa trong hợp đồng API ("voucher đã chọn mà lỗi → `dung_duoc: false`") cũng là khẳng định — mỗi câu hứa cần một ca, như chú thích code.
- **NGUYÊN TẮC (K4):** sửa "chưa biết thì không chặn" ở máy khách (vòng 1) phải rà lại mọi trần máy chủ mà trước đây phép chặn ở máy khách che đi (trần dạng 10 ở `orders.js:711`).
```

### Sửa vòng 2 (chỉ thêm ca + sửa hồ sơ — không đổi code chạy thật; bài commit b55d1872; bằng chứng gốc 154 đạt · 36 hỏng, HEAD 190 · 0)
| Lỗi soát báo | Sửa | Ca (đỏ trên gốc) | Đột biến (đã chạy, đối chứng 190 · 0: BẮT) |
|---|---|---|---|
| Tạo phiên 0đ → 400 chưa ca | thêm ca (code đúng sẵn) | V3-7a | VS-V3-TAO-PHIEN-MEM |
| Ngưỡng 0đ / 1đ chưa ca sát ngưỡng | thêm ca bộ số tính tay: 33.333 − 33.233 = 100đ × 1 % = 1đ | V3-7b (xét) · V3-7c (POST 200, tổng 99, B used) | VS-V3-XET-NGUONG-1D · VS-V3-NGUONG-1D |
| Hợp đồng "voucher ĐÃ chọn mà lỗi → dung_duoc false" chưa ca | thêm ca voucher đã dùng được chọn lại | V3-7d | VS-V3-XET-BO-DA-CHON-LOI |
| Ca Flash hứa trong kế hoạch | thêm ca giờ flash: voucher % chưa chọn mờ đúng câu | V3-7e | — (phép % lúc Flash là khối `sai` cũ của VOUCHER-2; ca canh lý do, đỏ trên gốc vì gốc chưa có `vouchers_xet`) |
| I20 viết sẵn báo oan đơn 'refunded' | `I20_cho_pham_vi.md`: lọc `NOT IN ('cancelled', 'refunded')` + ghi ca 'refunded' và đột biến `VS-V3-I20-HOAN` phải thêm khi làm I20 | (chờ Q-A — file luật) | (chờ Q-A) |
| "ca 1đ không đụng tiền" sai (K1) | sửa Phát hiện 7 + dòng "Không làm" | — | — |
| Câu lý do nhóm lệch lời chủ quán | đưa vào `## Câu hỏi` Q-D | — | — |
| Số dòng Q-B | `giuCho.js:199-202` | — | — |
- Nghi ngờ khác của vòng 2 (xét Aha / ngoaiVi chỉ ảnh hưởng hiển thị; hai vị từ N; ≥ 11 voucher khi N chưa biết; `phu()` so chuỗi) → `## Phát hiện` mục 7.
- Soát bảo mật: chạy ở bước 8b — mục `## Soát bảo mật` ở cuối file.

## Soát độc lập (/ra-soat) — vòng 3 (báo cáo nguyên văn của agent soát)
```
KHÔNG ĐẠT

Nói ngắn: mình không tìm ra lỗi nào làm sai tiền ở code chạy thật. Các sửa vòng 2 đúng và đủ: 4 đột biến vòng 2 đều bị bắt, `thu_VOUCHER2.js` ở HEAD được 190 đạt · 0 hỏng, `thu_HOPDONG_KH.js` 186 · 0, `client/dist` khớp src. Mình kiểm lại số Q-C bằng `tinhUuDai` thật và ra đúng như ghi.

Vẫn KHÔNG ĐẠT vì ba lẽ:
- **Màn khách không hiện lý do voucher mờ.** Đây là lỗi mới hai vòng trước bỏ sót. Kế hoạch, Phát hiện và ca V3-X4 đều nói khách thấy lý do, nhưng ca thử đọc ở cửa của quầy chứ không phải cửa màn khách đọc.
- **Ba nhánh trên đường "voucher 0đ không bao giờ bị tiêu" không ca nào canh.** Mình dựng đột biến và cả ba SỐNG.
- **Cổng chưa thể ĐẠT** vì I20 còn chờ Q-A.

Mọi lỗi tìm được là NHẸ: code tiền đang đúng, chỉ cần thêm ca thử, sửa một dòng hiển thị trong `server/` và sửa hồ sơ.

**LỖI TÌM ĐƯỢC:**

1. **Màn khách không hiện lý do voucher mờ.** `server/utils/manKhach.js:213` (`trangThai`): `the[].loi = S.loi[v.code] || null`, còn lý do voucher mờ nằm trong `S.mo` (:237) thì không có ở đây.
   - Màn khách đọc `GET /man-khach/trang-thai` (`server/routes/man-khach.js:53` → `trangThai`) và vẽ `t.loi` dưới thẻ (`client/src/pages/ManKhach/ManChonVoucher.jsx:22`).
   - `S.mo` chỉ đi vào `trangThaiChon().ly_do` (:226). Hàm đó trả qua `hoiChon` ở `GET /quay/voucher` — cửa của nhân viên quầy (`man-khach.js:43`).
   - Hệ quả: khách thấy voucher mờ như voucher thường, không có lý do. Chạm vào chỉ hiện thông báo thoáng qua do 409 (`ManChay.jsx:35`). Trái lời chủ quán "lý do NGAY DƯỚI".
   - `ke_hoach.md:193` ghi "`ly_do` trả cho màn khách… đã hiện `ly_do` dưới thẻ" — câu này SAI.
   - Ca `thu_VOUCHER2.js:1636` tên "V3-X4 màn khách: ly_do… (khách thấy ngay dưới thẻ)" nhưng lại kiểm `mk.hoiChon(quay)` — tên ca nói một đằng, máy kiểm một nẻo.
   - Sửa trong Phạm vi, một dòng: `loi: S.loi[v.code] || S.mo?.[v.code]?.ly_do || null`, kèm ca kiểm `mk.trangThai(quay).chon_voucher.the[...].loi` và một đột biến. Vẽ mờ trên màn khách là phần client ngoài Phạm vi → ghi Phát hiện.
   - Khuôn: K3 + K1. NHẸ (máy chủ vẫn chặn chạm).

2. **Vòng lặp bỏ voucher 0đ chưa ca nào canh.** `server/routes/orders.js:912-921` (`boVoucher0d`).
   - Đột biến S3-BO-0D-MOT-LAN (thêm `break;` sau `uuDai = uuDaiVoiPhi(phi);` ở :919, tức chỉ bỏ MỘT voucher 0đ) → SỐNG, 190/0.
   - Mọi ca chỉ có đúng một voucher 0đ.
   - Nếu lỗi này quay lại: ở chốt phiên, voucher 0đ thứ hai bị TIÊU với 0đ. Ở tinh-thu / báo giá App, voucher 0đ thứ hai còn trong `vouchers`, nên App gửi nó đi khi đặt đơn.
   - Cần ca: tinh-thu bốn voucher cả đơn 10.000 trên đơn 20.000 → `voucher_loi` 2 mục, `vouchers` 2. Thêm ca chốt phiên có hai voucher thành 0đ.
   - Khuôn: K3. NHẸ (code đúng, thiếu ca trên đường tiêu voucher).

3. **Tính lại sau mã Ahamove chưa ca nào canh đúng phí.** `server/routes/orders.js:919` + `:960`.
   - Đột biến S3-PHI-BO-0D (`uuDaiVoiPhi(phi)` → `uuDaiVoiPhi(finalShippingFee)`) → SỐNG.
   - Ca V3-6e chỉ chạy POST (trả 400 trước khi tính lại có tác dụng), và voucher S1 = 17.000 bằng đúng phí sau mã nên không lộ.
   - Mình tính bằng `tinhUuDai` thật: phí 25.000, mã Ahamove 8.000, S1 20.000, S2 5.000. Đúng: S1 17.000, bỏ S2. Đột biến: S1 20.000 → phí khách trả −3.000, tinh-thu tổng thấp hơn 3.000đ.
   - Cần ca tinh-thu (và chốt phiên) với S1 > phí còn lại.
   - Khuôn: K3. NHẸ.

4. **Voucher ở ô mã cũ giảm 0đ chưa ca nào canh.** `server/routes/orders.js:915`.
   - Đột biến S3-OMA-0D-CUNG (bỏ nhánh này, để ô mã cũ 0đ cũng trả 400 như voucher khác) → SỐNG.
   - Kế hoạch §10 hứa "ô mã cũ MỀM (`ma_loi`)", và §8 liệt kê "voucher ở ô mã cũ" là luồng phải KHÔNG bị chặn. Hiện chưa có ca ô mã cũ giảm 0đ.
   - Khuôn: K5 + K3. NHẸ.

5. **Ca V3-7a đỏ nhưng kịch bản không tạo được phiên.** `cong_cu/thu_VOUCHER2.js:1564`.
   - Đơn 20.000 với 10.000 + 10.000 + 0 → tổng 0. Nên trên gốc và cả khi đột biến VS-V3-TAO-PHIEN-MEM, ca đều đỏ vì `CACH_KHONG_KHOP` ("Tài khoản đã trả đủ"). Mình chạy đột biến, dòng ✗ in đúng `HTTP 400 · CACH_KHONG_KHOP · … · ly_do undefined`.
   - Vế "không thêm phiên chờ" luôn đúng sẵn: tổng 0 thì kiểu gì cũng không tạo được phiên. Ca vẫn bắt được đột biến nhờ so `code`, nhưng không dựng được mối nguy thật: phiên tạo ra, tổng > 0, đang giữ voucher 0đ.
   - Nên đổi bộ số sang tổng > 0, ví dụ bộ V3-6a: M1 33.333, A 33.300, B 1 %.
   - Khuôn: K3 (ca "phải X" thiếu điều kiện kích hoạt). NHẸ.

6. **Câu soát bảo mật trỏ tới mục không có.** `viec/VOUCHER-3/trang_thai.md:331` ghi "Soát bảo mật: chạy ở bước 8b (dưới)" nhưng không có mục bước 8b nào. Phiếu ghi "Soát bảo mật: có"; vòng 2 đã nêu mà vẫn chưa có bằng chứng.
   - Khuôn: K1 / K6. NHẸ.

7. **Giá trị `co_so` của voucher ship không ai đọc.** `server/utils/uuDai.js:105` (`co_so[i] = phi;`): `loiVoucher0d` (`orders.js`) chỉ dùng `coSo` khi `!v.ship`. Đột biến S3-SHIP-COSO xoá dòng này → SỐNG, đúng như dự đoán vì không ai đọc.
   - Chú thích `uuDai.js` ("ship = phí còn lại") hứa một giá trị không ai dùng. Bỏ dòng và bỏ vế ship trong chú thích.
   - Khuôn: đơn giản. NHẸ.

**NGHI NGỜ:**
- `trang_thai.md:121` ghi lần chạy trọn đột biến cuối là "40/40" ở 07db9aba, trong khi danh sách nay có 44 tên (mình đếm `--liet-ke` = 44). 4 tên vòng 2 mới chạy riêng. Mình chạy lại 3 tên (NGUONG-1D, XET-NGUONG-1D, XET-BO-DA-CHON-LOI): 3/3 BẮT; tên thứ tư (TAO-PHIEN-MEM) mình chạy qua script riêng: đỏ đúng ở V3-7a. Theo bổ sung K1 11.11 ("sau mỗi vòng sửa cập nhật lại MỌI số"), cần số trọn 44/44 ở HEAD. Phiên chính nói đang chạy trọn bộ ở nền.
- `xetVoucherVi` chỉ tính thử khi thêm voucher chưa chọn vào cuối danh sách. Một voucher tiền thêm vào có thể làm voucher % ĐÃ chọn thành 0đ (tiền tính trước %), mà voucher tiền vẫn hiện "dùng được". Không mất tiền: tinh-thu kế tiếp bỏ voucher % ra, khách được giảm nhiều hơn. Chỉ là hiển thị.
- `S.mo` / `xetVc` khớp theo mã IN HOA, còn `v.code` của ví giữ nguyên chữ. Chỉ lệch với dữ liệu cũ có mã chữ thường (`voucherCode.js:11` luôn sinh chữ hoa).

**NGHIỆM THU:** 15/22 mục có bằng chứng · mục thiếu: (6) 0đ phủ chưa đủ — thiếu ca, LỖI 2, 3, 4 · chưa thu tiền → 400 — có ca, nhưng V3-7a yếu (LỖI 5) · màn khách lý do dưới thẻ · (4) I20 · chốt phiên voucher lỗi khác 0đ · hạn cổng ĐẠT · soát bảo mật. Từng mục, mỗi mục một dòng:
- (1) Một nguồn N: CÓ — V3-1, 1a, 1b, 1c, 1d, V3-X5 "0/4", V3-X6.
- (2) Quyền lưu N: CÓ — Q2 chủ quán đồng ý giữ, không sửa code.
- (3) Phiên chuyển khoản xét lượt của mã: CÓ — V3-3a/b/c, BV-V3-GIU-LUOT. Đột biến riêng S3-GIU-JOIN-BO bị bắt ở V3-3a.
- (4) I20: CHỜ CHỦ QUÁN (Q-A). Chấp nhận được. Code viết sẵn đã lọc 'refunded'. Mình rà các chỗ gọi `traLuotMa` (`refunds.js:181`, `orders.js:1925`, `:2067`, `donThu.js:313`): đều là huỷ / hoàn / xoá cả đơn → bộ lọc `NOT IN ('cancelled','refunded')` đủ. Không thấy lỗi mới.
- (5) Thứ tự giỏ: CÓ — V3-5a/b/c/d/f.
- (6) Voucher 0đ: THIẾU MỘT PHẦN — V3-6a…h, V3-7a/b/c có; thiếu ca cho vòng lặp nhiều voucher 0đ, cho phí sau mã Ahamove ở nhánh mềm, cho ô mã cũ 0đ.
- (7) Bài thử chập chờn: CÓ — ghi CHƯA KIỂM có lý do, chấp nhận.
- (8) Gốc cổng = main: CÓ — đã ghi Phát hiện.
- Số tiền là số nguyên, so số tính tay, có phân số lẻ: CÓ.
- Quầy và App cùng một hàm: CÓ — V3-5d, V3-X3.
- Hợp đồng v45 + thư App KH: CÓ — `thu_HOPDONG_KH` 186/0, `THU_APPKH_nhap.md`.
- MỘT hàm xét (`xetMotVoucher`): CÓ.
- Lý do 0đ trong cùng hàm xét: CÓ — V3-X1 0đ, BV-V3-LY-DO-0D.
- Quầy vẽ chip mờ, không chọn được, lý do dưới chip: CÓ — V3-X5.
- App `vouchers_xet`: CÓ — V3-X3, V3-7d.
- Chưa thu tiền → 400 kèm `ly_do`, voucher không bị tiêu: CÓ — V3-6a/b/c/e. V3-7a yếu (LỖI 5).
- Mã lỗi giữ mã sẵn có, 0đ dùng `VOUCHER_KHONG_GIAM`: CÓ.
- Ca "phải KHÔNG mờ" cho từng loại: CÓ — V3-X2, V3-7b.
- Hai đột biến phiếu đòi (bỏ lý do 0đ · chip mờ mà vẫn chọn được): CÓ.
- Màn khách — lý do ngay dưới thẻ: THIẾU (LỖI 1).
- Chốt phiên đã nhận tiền → tự bỏ voucher lỗi: CHỜ CHỦ QUÁN (Q-B) cho voucher lỗi khác 0đ. Chấp nhận được: lập luận đúng, số dòng `giuCho.js:176` và `:199-202`, `orders.js:1079` đã đọc lại, khớp.
- Câu lý do nhóm / món: CHỜ CHỦ QUÁN (Q-D) — chấp nhận.
- Hạn cổng ĐẠT trước 18:00 11.12: KHÔNG thể đạt khi Q-A chưa trả lời (`thu_gia_lap.js` đỏ 12 ca).
- Soát bảo mật: THIẾU bằng chứng (LỖI 6).
- Q-C (bỏ voucher 0đ có thể đổi tổng): CHỜ CHỦ QUÁN. Số kiểm lại bằng `tinhUuDai` thật: có Q [40000, 49967, 10000, 0], bỏ Q [40000, 10000, 30000] — đúng.

**Đối chiếu từng mục được hỏi:**
- **K3:** bài thử là bài hành vi, không dò marker. Bằng chứng gốc 154 · 36, HEAD 190 · 0; mình chạy lại HEAD được 190 · 0. V3-7b/d/e đỏ trên gốc vì gốc chưa có `vouchers_xet`; V3-7c là ca K5, xanh trên gốc là được. Lỗ còn lại: LỖI 1, 2, 3, 4, 5.
- **K4:** chỗ tiêu voucher có 2 (`orders.js:1313` phòng thủ, `:1329`). Chỗ gọi `boVoucher0d` 2/2. `traLuotMa` 4 chỗ gọi. grep `voucher_toi_da` — mọi chỗ đọc N đi qua `layToiDaVoucher` hoặc GET `/settings`. Đường song song CHƯA xử lý: màn khách `trangThai` (LỖI 1).
- **K5:** luồng hợp lệ có ca: voucher 1đ, ba voucher còn tiền, Aha + voucher ship 17.000, mã nhiều lượt còn lượt, N = 10, Q24d/e, ô mã cũ còn tiền (`thu_VOUCHER2.js:706`, `:750`, `:912`). Thiếu ca ô mã cũ 0đ (LỖI 4). Phép mới `voucherDaDung` ở `giuCho.js` không chặn oan thêm dữ liệu cũ: tạo phiên đã chạy `xetVoucherConDung` với cùng điều kiện trước giao dịch.
- **Đường tiền:** không có trường tiền nào máy chủ tin từ client. `vouchers_xet` chỉ để hiển thị. N đọc CSDL. Ở App, `phone` lấy từ token (`donApp.js:247`).
- **P1:** build lại ra `index-CSzk4TXe.js`, trùng `client/dist/assets`. Không có commit `client/src` nào sau 499a6d9d.

**CHƯA SOÁT ĐƯỢC:**
- `npm test`: mình lỡ chạy bộ kiểm nhanh `kiem_tra_truoc_khi_giao.js` qua một lệnh có `| head`; lúc nộp vẫn chưa ra kết quả. Mình không có số. Vòng 2 báo PASS 205 · FAIL 0, và từ đó chỉ đổi bài thử + hồ sơ.
- Chưa chạy `--day-du`, `node tu_chay/cong.js chay`, `thu_gia_lap.js` (đã biết đỏ 12 ca), trọn 44 đột biến.
- Chưa chạy `/soat-bao-mat`.
- Độ trễ `xetVoucherVi` trên Turso thật.
- Client App KH và cách màn khách vẽ — ngoài Phạm vi.
- Script đột biến riêng của mình nằm ở `/tmp/claude-0/s/842574891099/scratchpad/soat3/dot_bien_soat3.py`, script kiểm số Q-C / Aha ở `/tmp/claude-0/s/842574891099/scratchpad/soat3/qc.js`. Kết quả: S3-TAO-PHIEN-MEM đỏ (CACH_KHONG_KHOP); S3-BO-0D-MOT-LAN, S3-PHI-BO-0D, S3-OMA-0D-CUNG, S3-SHIP-COSO SỐNG; S3-GIU-JOIN-BO và S3-XET-PT-0 đỏ; S3-MO-GOM-DA-CHON SỐNG, mình đánh giá là đột biến tương đương nên không tính.

**BÀI HỌC:**
- KHOÁ: ca có chữ "màn khách / khách thấy" phải đọc đúng cửa màn khách đọc (`/man-khach/trang-thai` → `trangThai`), không đọc cửa của quầy (`hoiChon`). Một phép soi tên ca "màn khách" mà thân ca gọi `hoiChon` sẽ bắt được LỖI 1.
- NGUYÊN TẮC (K3): hàm "lặp tới khi hết X" (vòng `boVoucher0d`) phải có ca với ≥ 2 phần tử X, kèm đột biến `break` sau lần đầu. Tham số truyền vào lần tính lại (`phi`) phải có ca mà giá trị khác giá trị mặc định làm đổi số.
- NGUYÊN TẮC (K3 / K5): ca "phải 400 và không tạo X" phải dựng được bối cảnh mà X tạo được nếu bỏ phép chặn (tổng > 0). Đỏ vì một lỗi khác (`CACH_KHONG_KHOP`) không chứng minh được phép đang thử.
- NGUYÊN TẮC (K1): câu kế hoạch "client đã hiện …" phải dẫn file:dòng của client VÀ đường dữ liệu tới đó. Câu §10 về màn khách là sai.
```

### Vòng sửa 4 — hết 3 vòng soát, lần soát cuối chỉ còn lỗi NHẸ (LUAT_XAY_APP §6.5): phiên chính sửa đúng các lỗi vòng 3 nêu, không gọi agent soát nữa
Bài thử commit 73ce5efa. Chạy trên cây trước vòng 4 (b6e033df, `git archive` vào nháp): 193 đạt · 1 hỏng — đỏ đúng V3-X4 màn khách (trangThai); bốn ca
khác (V3-7a bộ số mới, V3-7f, V3-7h, V3-6i) là ca canh code đã đúng → chứng minh bằng đột biến. Sau sửa: 194 đạt · 0 hỏng.
| Lỗi vòng 3 | Sửa | Ca | Đột biến (đối chứng 194 · 0: BẮT) |
|---|---|---|---|
| 1 màn khách không có lý do dưới thẻ | `manKhach.js` `trangThai`: `loi: S.loi[…] \|\| S.mo?.[maIn(v.code)]?.ly_do \|\| null`; ca cũ đổi tên đúng cửa nó đọc ("quầy hỏi chọn") | V3-X4 màn khách (trangThai) | BV-V3-MAN-KHACH-THE-LY-DO (+ BV-V3-MAN-KHACH-LY-DO neo theo tên mới) |
| 2 vòng bỏ 0đ chỉ có ca một voucher | thêm ca bốn voucher cả đơn 10.000 trên đơn 20.000 | V3-7f | VS-V3-BO-0D-MOT-LAN |
| 3 tính lại sau mã Ahamove chưa ca đúng phí | thêm ca tinh-thu S1 20.000 > phí còn 17.000 (tổng 50.000 tính tay) | V3-6i | VS-V3-PHI-BO-0D |
| 4 ô mã cũ 0đ chưa ca | thêm ca K5: voucher 10 % ở ô mã thành 0đ → 200, voucher ô mã còn available | V3-7h | VS-V3-OMA-0D-CUNG |
| 5 V3-7a không tạo được phiên (tổng 0) | đổi bộ số tổng 33 > 0 (bộ V3-6a) | V3-7a | VS-V3-TAO-PHIEN-MEM (BẮT ở đúng V3-7a, không còn CACH_KHONG_KHOP) |
| 6 câu soát bảo mật trỏ mục không có | thêm mục `## Soát bảo mật` (dưới) | — | — |
| 7 `co_so` ship không ai đọc | `uuDai.js` bỏ dòng + sửa chú thích | (không đổi hành vi — 194 · 0) | — |
- Ca "chốt phiên có hai voucher thành 0đ" (lỗi 2 gợi ý thêm): KHÔNG thêm — đường chốt phiên dùng CÙNG vòng `boVoucher0d` (nhánh bỏ mềm khi `phien` có id); V3-6g canh nhánh đó, V3-7f canh vòng bỏ hết. Ghi CHƯA KIỂM riêng ca ghép.
- Nghi ngờ vòng 3 (`xetVoucherVi` chỉ thử thêm vào cuối; mã chữ thường dữ liệu cũ) → hiển thị, không tiền — `## Phát hiện` mục 7.
- `ke_hoach.md` §10 câu "màn khách đã hiện ly_do dưới thẻ" (sai khi viết) — nay đúng sau sửa lỗi 1; kế hoạch giữ nguyên làm hồ sơ.
- Chạy trọn `python3 viec/VOUCHER-3/dot_bien.py` sau vòng sửa 4 (HEAD b9c81bd7): ĐỐI CHỨNG xanh 194 đạt · 0 hỏng → **ĐỘT BIẾN VOUCHER-3: 48/48 bị bắt**.
  (Lần chạy trọn trước: 44/44 ở 8891c98d sau vòng 2; 40/40 ở 07db9aba sau vòng 1.)
SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật
`/soat-bao-mat` (bước 8b) ở HEAD b9c81bd7, mốc 415b290f^. Bước 2 (subagent tìm lỗ hổng, chỉ đọc): **0 lỗ hổng** → không có lỗ hổng nào cần bước 3
(lọc báo nhầm). Số lỗi trước lọc: 0 · sau lọc: 0. Báo cáo nguyên văn:

```
Không tìm thấy lỗ hổng nào đạt ngưỡng tin cậy ≥ 0.8 trong nhánh `viec/VOUCHER-3` (HEAD b9c81bd7, so với 415b290f^). Mình chỉ đọc, không sửa hay ghi file nào.

## Những gì đã soi (kèm file:dòng đọc trong lượt này)

**1. `vouchers_xet` ở quầy — `POST /api/pos/orders/tinh-thu`** (`server/routes/orders.js` ~1637–1641, `xetVoucherVi` ~1617–1630)
- `phone` lấy từ thân yêu cầu `customer_phone`. Cửa này là của nhân viên (`authenticate`), nên lấy phone từ thân là đúng thiết kế.
- Không lộ thêm gì: nhân viên vốn đã đọc được ví voucher (kèm mã) của bất kỳ SĐT nào qua `GET /api/pos/loyalty/vouchers/:phone` (`server/routes/loyalty.js:53`, `authenticateServiceOrUser`).
- Câu SQL dùng tham số `?`, không bị chèn SQL.

**2. `vouchers_xet` ở App — `POST /api/kh/gio/bao-gia`** (`server/routes/kh/index.js:455`, `server/utils/donApp.js:247–256` và `:314`)
- `customer_phone: khach.phone` lấy từ token. `thanDon` không ghép thêm trường nào từ thân yêu cầu, nên khách không đổi được SĐT.
- `xetVoucherVi` chỉ đọc `pos_voucher_grants WHERE customer_phone = ?` theo đúng SĐT đó. Đầu ra chỉ gồm `{ma, dung_duoc, ly_do}`.
- Mã lạ (của người khác) mà khách tự gõ vào `vouchers` hay `ma_giam` chỉ được trả lại kèm lý do. Thông tin này `voucher_loi` đã trả từ trước, không phải lộ mới.
- `ly_do` chỉ là lời cố định (`sai[1]` trong `xetMotVoucher`, `loiVoucher0d`, các câu của `xetVoucherConDung` / `kiemDonCuaMa`). Không chứa SĐT hay mã đơn.

**3. Màn khách** (`server/utils/manKhach.js`)
- `trangThai` → `the`: chỉ có `id`, `mo_ta`, `chon` và `loi`. `loi` lấy từ `S.loi` hoặc `S.mo[].ly_do`, đều là lời không chứa mã. Mã và SĐT không ra `GET /trang-thai`.
- `lat` với voucher mờ trả `loi(409, mo.code, mo.ly_do)`: chỉ mã lỗi và lời, không có mã voucher.
- Ghi chú (không báo thành lỗi):
  - `trangThaiChon` giờ đưa thêm các khoá `S.mo` vào `ly_do`. Khoá chính là mã voucher.
  - Hàm này được trả cho thiết bị màn khách qua `POST /api/pos/man-khach/voucher` (`latTuMan`, `server/routes/man-khach.js:55`).
  - Nhưng kiểu này đã có từ trước nhánh: bản gốc vẫn trả `chon` (mã) và khoá `S.loi`. Ai giữ khoá màn vốn đã gom được mọi mã của khách đang đứng ở quầy bằng cách lật từng thẻ. Đó cũng là ví của chính khách đang đứng trước màn.
  - Nhánh này không mở thêm khả năng nào mới, nên không báo. Nếu muốn giữ chặt lời "không mã nào ra màn khách" thì có thể đổi khoá của `ly_do` sang `id` thẻ. Việc này nằm ngoài phạm vi soát.

**4. Cài đặt** (`server/routes/settings.js`)
- `GET` chỉ trả thêm `voucher_toi_da` (số N) và `voucher_toi_da_tran` (hằng số 10). Không phải bí mật.
- `PUT` vẫn qua `checkPermission('manage_settings')`. Phép kiểm `/^\d+$/` cộng 1 ≤ N ≤ `VOUCHER_TOI_DA.tran` đúng.
- `layToiDaVoucher` (`server/utils/voucherCode.js`) tự chặn giá trị sai trong CSDL về mặc định.

**5. Tiền — máy chủ có tin số máy khách gửi không**
- Đường tiền không đọc số tiền nào từ máy khách.
- `tinhVoucher` (`server/utils/uuDai.js`): số giảm luôn ≤ `min(con, co_so)`, và `con` / `conDong` trừ đơn điệu. Thứ tự trừ mới theo món không làm tổng giảm vượt trần.
- `boVoucher0d` (`orders.js` ~916–931): ở `POST /` và lúc tạo phiên thì trả 400. Ở `tinhThu` chỉ báo mềm. Lúc chốt phiên thì bỏ voucher 0đ ra, không ghi tiêu.
- `xetVoucherVi` chỉ đọc, không có lệnh ghi nào.

**6. Giữ phiên chuyển khoản** (`server/utils/giuCho.js` ~111–116)
- Câu SQL dùng tham số. `voucherDaDung` đọc đúng tên cột đã đặt (`g.status AS trang_thai`, `usage_limit`, `used_count`).
- Thay đổi này chặn chặt hơn trước (mã hết lượt thì không giữ), không nới.

**7. Phần giao diện** (`BanHangMoi.jsx`, `ChipVoucher.jsx`, `MauVoucher.jsx`)
- Không có `dangerouslySetInnerHTML` hay `innerHTML`, không thêm `fetch` trần.

**8. `server/nang_cap/026_voucher.js` và `server/utils/donApp.js`**
- Bước nâng cấp 026 chỉ thêm một dòng chú thích. Ở `docGio`, trần độ dài danh sách `vouchers` giờ lấy từ một nguồn chung, vẫn bằng 10.

**CHƯA KIỂM:**
- Mình không chạy bài thử nào; theo yêu cầu, chỉ đọc code.
- Chưa soi client màn khách (`ManChonVoucher`) xem có hiện khoá `ly_do` lên màn không. Theo ghi chú ở mục 3, phần này không đổi về bản chất so với trước nhánh.
```
- Ghi chú mục 3 (khoá `ly_do` của `trangThaiChon` là mã voucher, trả cho thiết bị màn khách qua `latTuMan`) → `## Phát hiện` mục 9.
SOÁT BẢO MẬT: ĐẠT

## Cổng (bước 11.4) — `node tu_chay/cong.js chay . 415b290f^ HEAD viec/VOUCHER-3`

- Lần 1, ở HEAD ce81451c: 4 lý do. Ba lý do đầu giống lần 2. Lý do thứ tư là hai dòng `✗ [A16] … thiếu dòng "SỐ CA cong_cu/…"`, vì dòng SỐ CA ghi tên file mà thiếu thư mục `cong_cu/`. Đã sửa ở cb934bc1.
- Lần 2, ở HEAD cb934bc1, cây sạch. Kết quả chép nguyên văn bên dưới. Các dòng dài bị cắt ở 400 ký tự vì lệnh có `| cut -c1-400`.

```
✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:
  ✗ bài chạy thật cong_cu/thu_gia_lap.js xanh (79.4 s)  → ✗ thoát 0, dòng tổng đúng "Giả lập: 33 kịch bản · 19 bất biến · ĐẠT"  — thoát 0 · Giả lập: 33 kịch bản · 18 bất biến · ĐẠT | ✗ T0 --den-kb 0 (lượt rỗng: khởi động + dựng dữ liệu, đo khởi động) → thoát 0, "Giả lập: 0 kịch bản · 19 bất biến · ĐẠ
  ✗ CÓ LỖI — sửa xong rồi commit. Đọc CHECKLIST_CODE.md.
✗ [A11] bài thử `cong_cu/thu_gia_lap.js` ĐỎ trên code PR (thoát 1) — bài thử phải xanh sau khi vá:
  ✗ I20 ô mã cũ là voucher của đơn → so BẰNG (7.001 lệch) — SẬP: BAT_BIEN[bb] is not a function  — null
  ✗ I20 giảm phí giao không có voucher ship — SẬP: BAT_BIEN[bb] is not a function  — null
  ✗ I20 số voucher âm (tổng không đổi: −5 và +5) — SẬP: BAT_BIEN[bb] is not a function  — null
✗ CỔNG ĐỎ (CHẠY) — 2 lý do
```

- Cả hai lý do đều do bất biến I20, đang chờ **Q-A**. Bài `thu_gia_lap.js` đã thêm ba ca I20 và đòi 19 bất biến, nhưng `cong_cu/gia_lap/bat_bien.js` mới có 18. Người gác chặn sửa file luật này (G-LUAT): Phạm vi chưa ghi đúng tên file.
- Chủ quán thêm `cong_cu/gia_lap/bat_bien.js` và `cong_cu/thu_gia_lap.js` vào Phạm vi thì làm tiếp được theo nháp `I20_cho_pham_vi.md`.
- Phần quầy, máy chủ và App xanh: thu_VOUCHER2 194/0, đột biến 48/48, thu_HOPDONG_KH 186/0.

## Báo cáo 7 mục (10.12, sau vòng sửa 4 — chat soát thay)

```
VIỆC:        VOUCHER-3 — dọn voucher (1)–(8) + voucher không dùng được thì MỜ, không cho chọn, lý do ngay dưới (chủ quán 10.12)
ĐÃ SỬA:      server/utils/voucherCode.js:106 — MỘT nguồn VOUCHER_TOI_DA {mac_dinh 3, tran 10}; :108 layToiDaVoucher; :113 voucherDaDung (một vị từ "đã dùng" — trạng thái + lượt mã)
             server/routes/orders.js:711 — trần mảng vouchers = VOUCHER_TOI_DA.tran (bỏ 20 cứng); :911 boVoucher0d (voucher 0đ: POST / tạo phiên → 400 VOUCHER_KHONG_GIAM, tinh-thu / ô mã cũ mềm, chốt phiên bỏ voucher vẫn ghi đơn, chạy lại sau giảm Ahamove); :1062 vouchers_xet; :1568 xetMotVoucher, :1603 loiVoucher0d, :1614 xetVoucherVi (MỘT hàm quyết dùng được / lý do)
             server/utils/uuDai.js:83–86 — tinhVoucher: cố định trước %, theo món trừ dòng ít voucher sau phủ nhất trước (hoà → chuỗi phu), co_so = tiền còn của món / con; ship không ghi co_so
             server/utils/donApp.js:134 — trần vouchers App = VOUCHER_TOI_DA.tran; :307 vouchers_xet[] { ma, dung_duoc, ly_do } cho App
             server/utils/giuCho.js:111–116 — phiên CK xét cả lượt mã (voucherDaDung)
             server/utils/manKhach.js:214 — thẻ màn khách có loi = lý do mờ; :238 S.mo; :290 chọn thẻ mờ → 409 (máy chủ là chốt chặn)
             server/routes/settings.js:102–103, 260–261 — GET trả voucher_toi_da + tran; PUT kiểm 1 ≤ N ≤ tran
             server/nang_cap/026_voucher.js — chú thích '3' = VOUCHER_TOI_DA.mac_dinh
             client/src/pages/BanHang/ChipVoucher.jsx:15,21 — chip mờ (disabled), N = 0 (chưa tải Cài đặt) không chặn; BanHangMoi.jsx:161,173 — bấm chip mờ không chọn; lý do vẽ ngay dưới chip
             client/src/pages/CaiDat/MauVoucher.jsx:90 — max={tran} lấy từ máy chủ; client/dist build lại (index-CSzk4TXe.js)
             HOP_DONG_API_KH.md — PHIEN_BAN 45 (TẠM), ghi chú v45 + nhật ký v45; viec/VOUCHER-3/THU_APPKH_nhap.md — thư nháp cho App KH
BÀI THỬ:     cong_cu/thu_VOUCHER2.js — gốc (8f3219f) 155 đạt · 39 hỏng (ĐỎ ở V3-1…V3-7, V3-X2…X6); cây trước vòng 4 (b6e033df) 193 · 1 (V3-X4 màn khách); HEAD 194 · 0. SỐ CA 194.
             Đột biến viec/VOUCHER-3/dot_bien.py: 48/48 BẮT, đối chứng 194/0 (b9c81bd7). thu_HOPDONG_KH 186 · 0.
             npm test -- --day-du: PASS 208 · FAIL 1 (thu_gia_lap 18 bất biến — I20 chờ Q-A) · CẢNH BÁO 1 (packages.js:196, có từ trước nhánh).
ĐÃ RÀ K4:    grep "VOUCHER_TOI_DA\|voucher_toi_da\|20\b" trong orders.js / donApp.js / settings.js / MauVoucher.jsx → 4 chỗ dùng hằng, không còn số cứng; grep "voucherDaDung" → voucherCode.js + giuCho.js (đường bán + giữ phiên cùng một vị từ); grep "boVoucher0d(" → 2 lần gọi (phí gốc + sau giảm Ahamove), đã có ca V3-6e/6i; grep "ly_do" màn khách → quầy hỏi chọn (hoiChon) + thẻ màn khách (trangThai) đều có ca V3-X4.
CHƯA KIỂM:   (4) bất biến I20 — chưa làm: bat_bien.js / thu_gia_lap.js là file luật, người gác chặn (G-LUAT) → Q-A; bản nháp ở viec/VOUCHER-3/I20_*.
             (7) thu_gia_lap thất thường — không đo được khi bài đang đỏ vì I20.
             Tốc độ xetVoucherVi trên Turso thật (mỗi voucher ví một lần tính thử) — chỉ đo trên SQLite.
             Client màn khách (ManChonVoucher) chưa vẽ trạng thái mờ — máy chủ đã trả loi + chặn 409 (Phát hiện 2).
             Chốt phiên khi voucher lỗi KHÁC 0đ vẫn 400 (Q-B); bỏ voucher 0đ có thể đổi tổng (Q-C).
             Phía App KH (vẽ vouchers_xet) — chưa làm, chờ App KH đọc thư; số hợp đồng v45 TẠM.
             Chưa thử tay trên điện thoại. Thao tác cho chủ quán: (1) giỏ 20.000đ, chọn voucher 10.000đ ×2 rồi xem voucher thứ ba mờ có chữ lý do dưới; (2) bấm chip mờ — không được chọn; (3) Cài đặt → Mẫu voucher đổi N = 2, quay lại Bán hàng thấy "x/2 voucher".
GIT:         cb934bc1 VOUCHER-3: bằng chứng — dòng SỐ CA ghi đủ đường dẫn cong_cu/ (cổng A16)
             ce81451c VOUCHER-3: trạng thái — báo cáo soát vòng 3 nguyên văn, vòng sửa 4, đột biến 48/48, soát bảo mật ĐẠT
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 4 · BỎ 2 — chi tiết ở ## Bài học
```

### Nghiệm thu — đếm từng mục
| Mục | Bằng chứng |
|---|---|
| (1) một nguồn số voucher / đơn | V3-1, V3-1a–d, V3-X5, V3-X6; đột biến BV-V3-N-CHUA-BIET-CHIP / -LAT |
| (2) quyền lưu N | Q2 chủ quán đồng ý (manage_settings như cũ) — không đổi code; settings.js:260 kiểm khoảng |
| (3) phiên CK xét lượt mã | V3-3a/b/c |
| (4) bất biến I20 | CHƯA — chờ Q-A (file luật); nháp viec/VOUCHER-3/I20_cho_pham_vi.md + .patch |
| (5) theo món không phụ thuộc thứ tự giỏ | V3-5a–f (số tính tay, mọi thứ tự giỏ); VS-V3-HOA-THEO-VI-TRI |
| (6) % ra 0đ | V3-6a–i, V3-7a/c/f/h; VOUCHER_KHONG_GIAM; VS-V3-BO-0D-MOT-LAN, VS-V3-PHI-BO-0D, VS-V3-OMA-0D-CUNG |
| (7) gia_lap thất thường | CHƯA KIỂM (bài đỏ vì I20) |
| (8) | Phát hiện mục 5 |
| Tiền nguyên, số tính tay, phân số lẻ | V3-5f (40000/10000/30000), V3-7b/c (ngưỡng 1đ: 33233 + 1% → 99) |
| Quầy = App cùng hàm | V3-5d, V3-X3 (vouchers_xet App = quầy) |
| Mờ + không chọn + lý do ngay dưới | V3-X1, V3-X5 (chip), V3-X6, V3-7d, V3-7e (Flash), V3-X4 (quầy hỏi chọn + màn khách thẻ) |
| Máy chủ chốt chặn | V3-6h/e (400 VOUCHER_KHONG_GIAM), V3-7a (tạo phiên 400), phiên đã nhận tiền → bỏ voucher vẫn ghi đơn (V3-6g) |
| K5 — luồng hợp lệ không bị chặn | V3-X2, V3-7b (1đ vẫn dùng), V3-6e K5 (ship 17000 một mình → 200), V3-7h (ô mã cũ mềm) |
| Hợp đồng số kế tiếp + thư App KH | HOP_DONG_API_KH.md PHIEN_BAN 45, thu_HOPDONG_KH 186/0; THU_APPKH_nhap.md |

## Bài học

Sự cố của việc này:
- Lần soát 1 KHÔNG ĐẠT:
  - nhánh hoà và nhánh Ahamove 0đ chưa có ca;
  - `|| 0` chặn hết voucher khi Cài đặt tải hỏng;
  - chú thích nói sai về tổng tiền.
- Lần soát 2 KHÔNG ĐẠT (nhẹ):
  - thiếu ca tạo phiên 0đ, biên 1đ, voucher đã chọn mà lỗi, Flash;
  - bản nháp I20 báo nhầm 'refunded'.
- Lần soát 3 KHÔNG ĐẠT (nhẹ):
  - ca "màn khách" thật ra đọc cửa quầy;
  - V3-7a đỏ vì CACH_KHONG_KHOP chứ không vì 0đ;
  - vòng lặp bỏ 0đ chưa có ca ≥ 2 voucher.
- Người gác chặn:
  - G-LUAT khi sửa `cong_cu/gia_lap/bat_bien.js`, vì Phạm vi chỉ ghi `cong_cu/gia_lap/**` mà không ghi đích danh file → Q-A;
  - SED-I và B-PHANTICH khi chạy lệnh ghép → tách lệnh;
  - B-CHUONGTRINH chặn `until` trong Monitor → chờ thông báo nền.
- Cổng lần 1 đỏ A16: dòng `SỐ CA` ghi tên file thiếu `cong_cu/` → sửa trong `bang_chung_do.txt`.

**KHOÁ (2)** — đều ngoài Phạm vi, chỉ là đề xuất, máy không tự làm:
1. Đột biến hứa trong `ke_hoach.md` phải có trong `dot_bien.py`.
   - Đề xuất `tu_chay/cong.js`: phép mới, mỗi tên `VS-…`/`BV-…` trong ke_hoach.md phải có đúng một dòng `('<tên>'` trong dot_bien.py.
   - Ca đỏ: kế hoạch ghi `VS-X` mà dot_bien.py không có.
   - Lý do: soát vòng 1 bắt thiếu đột biến nhánh hoà.
2. A16 báo sớm hơn khi dòng `SỐ CA` sai đường dẫn.
   - Đề xuất `tu_chay/cong.js` lệnh `tinh` (bước 4 chạy được) đã đọc `SỐ CA` thì báo ngay `SỐ CA thu_X.js` thiếu thư mục.
   - Ca đỏ: dòng `SỐ CA thu_VOUCHER2.js: 194`.
   - Lý do: chỉ lộ ra ở cổng cuối, phải chạy cổng thêm một lần.

**NGUYÊN TẮC (4)** — đề xuất thêm vào `KHUON_LOI.md` (ngoài Phạm vi):
1. **K3 · nhánh hoà / vòng "tới khi hết".**
   - Đã gây: VOUCHER-3 vòng 1 chưa có ca cho nhánh hoà; vòng 3 chỉ có ca 1 voucher cho vòng lặp bỏ 0đ.
   - Chặn:
     - thứ tự có nhánh hoà → một ca hoà, chạy với mọi thứ tự giỏ;
     - vòng lặp bỏ tới khi hết → ca ≥ 2 phần tử, kèm đột biến "chỉ chạy một lần".
2. **K3 · ca "phải 400, không tạo X".**
   - Đã gây: V3-7a đỏ vì lý do khác (CACH_KHONG_KHOP), nên xanh mà không chứng minh gì.
   - Chặn: dựng ngữ cảnh mà X CÓ THỂ được tạo, rồi so đúng `code` của phép đang thử.
3. **K5 · số cấu hình tải từ máy chủ.**
   - Đã gây: `toiDa || 0` chặn hết voucher khi GET /settings hỏng (vòng 1).
   - Chặn: tải hỏng = "chưa biết" = không chặn; máy chủ là chốt chặn. Ca bắt buộc: fetch bị từ chối.
4. **K1 · tên ca phải đúng cửa nó đọc.**
   - Đã gây: ca "V3-X4 màn khách" thật ra đọc `GET /quay/voucher`.
   - Chặn: ca mang tên một màn → đọc đúng endpoint màn đó. Ngưỡng 0đ / 1đ là đường tiền: viết ca biên ngay trên và ngay dưới.

**BỎ (2):**
1. B-CHUONGTRINH chặn `until` trong Monitor — một lần, đã có thông báo nền thay thế.
2. Script nháp ghi sai tiêu đề "vòng soát 1" — lỗi chép tay một lần, đã sửa bằng Edit.

Dọn: không đề xuất xoá lời dặn nào — chưa phép nào mới làm thay một lời dặn có sẵn.

HEAD ĐÃ KIỂM: cb934bc1

## Phiên 11.12 (tiep) — bước 1
- `git branch --show-current` → viec/VOUCHER-3; `git status --short` → sạch.
- `git fetch origin viec/VOUCHER-3`: HEAD e8883b95 · FETCH_HEAD e8883b95 → BẰNG NHAU, không kéo thêm (hook mở phiên đã kéo 995f6094 → e8883b95).
- `git log --oneline -3`:
  - e8883b95 PHIEU: VOUCHER-3 — Phạm vi thêm 2 file giả lập (Q-A) + chat trả lời Q-B…Q-D
  - 995f6094 VOUCHER-3: trạng thái — kết quả cổng (đỏ do I20 chờ Q-A), báo cáo 7 mục, bài học, HEAD ĐÃ KIỂM
  - cb934bc1 VOUCHER-3: bằng chứng — dòng SỐ CA ghi đủ đường dẫn cong_cu/ (cổng A16)

## Phiên 11.12 — làm I20 (ý (4)); Q-B / Q-C / Q-D giữ, không đổi code
Theo `I20_cho_pham_vi.md`, kế hoạch §11.

**Bài thử trước (đỏ trên gốc — `bang_chung_do.txt`):**
- `thu_gia_lap.js`: thêm ca "đơn đã hoàn (refunded) → KHÔNG báo". Gốc 177/13 → vá 190/0.
- `thu_DOISOAT1.js`: A1 19 bất biến, dòng C4 I20 (theo bản vá nháp). Gốc 136/2 → vá 138/0.
- `thu_VOUCHER2.js`: ca V3-4 — I20 chạy trên MỌI đơn thật của bài (43 đơn có voucher), ≥ 10 đơn để không xanh suông. Gốc 155/40 → vá 195/0.

**Sửa:**
- `cong_cu/gia_lap/bat_bien.js`: thêm `I20`; chữ đầu "18" → "19 bất biến"; chú thích "CÒN (chưa huỷ, chưa hoàn)" cho khớp điều kiện `NOT IN ('cancelled','refunded')`.
- `server/utils/doiSoat.js`: `AP_DUNG_TU.I20 = '2026-11-15'` và `KHOA.I20` (khoá theo đơn, như I19).

**Kéo theo:** `thu_DOISOAT1` H2 đỏ "70 câu SQL > trần 69".
- Đo trước: trên gốc sạch 60 / lệch 69; có I20 sạch 61 / lệch 70. I20 thêm đúng 1 câu cố định, không thêm câu theo dòng.
- Nâng nền trần 53 → 54, ghi lý do ngay dòng đó. Bài đã có tiền lệ này 3 lần (DOI-DIEM-1, VI-QUA-1, QUA-TANG-1).
- Đây KHÔNG phải nới phép "không một câu mỗi dòng": đo cùng 3000 dòng, số câu không đổi theo dòng.

**Đột biến** — `dot_bien.py` thêm đường chạy `thu_gia_lap` (`--gia-lap <bản sao> --chi-du-lieu-tay`) và `thu_DOISOAT1` (`--may-chu <bản sao>/server`), có đối chứng theo từng bài.

| Chỗ vá (11.12) | Đột biến |
|---|---|
| (4) I20 so voucher ship = giam_ship | BV-V3-I20-SHIP |
| (4) I20 không mã chung: BẰNG | BV-V3-I20-MON · VS-V3-I20-NOI-BANG |
| (4) I20 có mã chung: ≤ | BV-V3-I20-MA-CHUNG |
| (4) I20 đơn không voucher mà có giam_ship | BV-V3-I20-KHONG-VOUCHER |
| (4) I20 số âm / lẻ | VS-V3-I20-AM |
| (4) I20 bỏ đơn huỷ VÀ đơn hoàn | VS-V3-I20-HOAN |
| (4) I20 trên đơn thật — ghi `so_tien_giam` lệch 1đ | VS-V3-I20-GHI-SHIP · VS-V3-I20-GHI-MON |
| (4) đối soát: khoá ngày + mốc 15.11 | BV-V3-I20-KHOA · BV-V3-I20-MOC |

- Chạy trọn `python3 viec/VOUCHER-3/dot_bien.py` ở HEAD 02a954bf:
  - ĐỐI CHỨNG xanh cả ba bài: thu_DOISOAT1 138/0 · thu_gia_lap (dữ liệu tay) 122/0 · thu_VOUCHER2 195/0;
  - **ĐỘT BIẾN VOUCHER-3: 59/59 bị bắt** (48 cũ + 11 mới).

**Ý (7) `thu_gia_lap` chập chờn** — đo theo kế hoạch §7, chưa đủ 5 lần:
- 4 lần chạy bài, mọi lần 190 đạt · 0 hỏng. Hai lần chạy song song với bộ đột biến (4 tiến trình thu_VOUCHER2 / thu_gia_lap cùng lúc).
- Chưa tái hiện được lỗi → theo K3, ghi **CHƯA KIỂM**: không đếm là phép, không sửa mò.

**Soát độc lập:** đã hết 3 vòng; phần I20 làm đúng bản nháp đã qua soát vòng 2 (lỗi 'refunded' đã vá). Theo LUAT §6.5 không gọi agent soát nữa — chat soát thay.

## Soát bảo mật — lần 2 (11.12, chỉ phần thêm 995f6094..HEAD: I20 + doiSoat)
Số lỗi: trước lọc 0 · sau lọc 0 (không lỗi nào cần lọc). Báo cáo nguyên văn của subagent:

```
# Security review: VOUCHER-3, the 11.12 increment (995f6094..HEAD)

**No vulnerabilities found.** Nothing in this increment reaches confidence 8 or higher.

This was a read-only review: no files were edited and no git write commands were run.

## What I checked

1. **SQL injection in the new I20 check** (`cong_cu/gia_lap/bat_bien.js`, the I20 function added at about lines 438–461).
   - The SELECT is a fixed string with no interpolation and no request input. It only joins `pos_orders`, `pos_voucher_grants` and `pos_discount_codes`.
   - Values from the database (`r.code`, `r.discount_code`, amounts) appear only in the JavaScript description strings, never in SQL.

2. **The database stays read-only when this runs on production.**
   - `doiSoat.js` runs every check through `chiDoc` (`server/utils/doiSoat.js:76-85`). `chiDoc` refuses anything that does not start with SELECT/WITH, and anything containing a write keyword.
   - I20 is a plain SELECT, so it passes that guard and writes nothing.

3. **The date-lookup step for I20** (`server/utils/doiSoat.js:293`, `I20: [[/^đơn (\S+): /, 'ky', donMoiNhat]]`).
   - The order code pulled out of the description goes into `donMoiNhat` (`doiSoat.js:261`). That lookup uses the `lo()` helper (`doiSoat.js:252-259`), which builds `?` placeholders and passes the keys as bound parameters.
   - So no injection, even if an order code contained odd characters.
   - The `AP_DUNG_TU.I20` date at `doiSoat.js:52` is a fixed string.

4. **Who can call it.** The only caller of `chayDoiSoat` is `GET /api/pos/reports/doi-soat` (`server/routes/reports.js:383`), which requires `authenticate` and `checkPermission('view_reports')`. This increment adds no new route and changes no permissions.

5. **Stored XSS through descriptions that include `discount_code`.** The reconciliation screen shows descriptions as React text: `{l.mo_ta}` in `client/src/components/DoiSoat.jsx:152`. There is no `dangerouslySetInnerHTML` on this path; the only uses in `client/src` are QR SVGs and print `innerHTML` code, none of which this change touches.

6. **Data exposure.** The new descriptions show only the order code, amounts and the discount code to staff who already have `view_reports`. Existing checks I3, I8 and I19 already show order codes the same way. There are no secrets, PINs, tokens or customer phone numbers.

7. **Everything else in the diff is outside runtime code:**
   - `cong_cu/thu_DOISOAT1.js`, `cong_cu/thu_VOUCHER2.js` and `cong_cu/thu_gia_lap.js` are tests. The fixed SQL in them runs against temporary test databases.
   - `viec/VOUCHER-3/dot_bien.py` is a mutation-test script that copies files to a temp folder and runs local tests, with no untrusted input.
   - `viec/VOUCHER-3/*.md` and `bang_chung_do.txt` are documents.
   - Under the review rules, none of these are in scope.

## Not checked

- I did not run the code. All of the above comes from reading it.
- Whether I20's arithmetic is correct as reconciliation logic is a correctness question, not a security one, so it was not reviewed here.
```
SOÁT BẢO MẬT: ĐẠT

## Cổng (bước 11.4, 11.12) — `node tu_chay/cong.js chay . 415b290f^ HEAD viec/VOUCHER-3`
- HEAD 369b6bea, cây sạch. `npm test -- --day-du` ngay trước đó: PASS 209 · FAIL 0 · CẢNH BÁO 1 (`packages.js:196` — route GET có lệnh ghi, có từ trước nhánh).

```
✓ CỔNG CHẠY ĐẠT
```

## Báo cáo 7 mục (11.12 — sau khi làm I20; thay báo cáo 10.12 ở trên)

```
VIỆC:        VOUCHER-3 — dọn voucher (1)–(8) + voucher không dùng được thì MỜ, không cho chọn, lý do ngay dưới (chủ quán 10.12) + I20 (Q-A 11.12)
ĐÃ SỬA:      (10.12, không đổi — chi tiết ở báo cáo 10.12 trên) voucherCode.js:106,108,113 · orders.js:711,911,1062,1568,1603,1614 · uuDai.js:83–86
               · donApp.js:134,307 · giuCho.js:111–116 · manKhach.js:214,238,290 · settings.js:102–103,260–261 · nang_cap/026 · ChipVoucher.jsx:15,21
               · BanHangMoi.jsx:161,173 · MauVoucher.jsx:90 · client/dist · HOP_DONG_API_KH.md v45 (TẠM)
             (11.12) cong_cu/gia_lap/bat_bien.js — I20 (voucher từng đơn khớp cột tiền), chữ đầu 19 bất biến
             (11.12) server/utils/doiSoat.js:52 AP_DUNG_TU.I20 '2026-11-15' · :293 KHOA.I20 (khoá theo đơn)
BÀI THỬ:     thu_VOUCHER2 gốc 155/40 → HEAD 195/0 (SỐ CA 195) · thu_gia_lap gốc 177/13 → 190/0 (SỐ CA 190) · thu_DOISOAT1 gốc 136/2 → 138/0 (SỐ CA 138)
             Đột biến 59/59 BẮT, đối chứng xanh cả ba bài. thu_HOPDONG_KH 186/0. --day-du: PASS 209 · FAIL 0 · CẢNH BÁO 1 (packages.js:196, có từ trước nhánh)
             Cổng (HEAD 369b6bea, cây sạch): ✓ CỔNG CHẠY ĐẠT
ĐÃ RÀ K4:    I20 cùng khuôn I19: AP_DUNG_TU + KHOA đủ hai chỗ (đột biến BV-V3-I20-KHOA / -MOC); mọi bài khoá số bất biến: grep "18 bất biến\|=== 18"
             → thu_gia_lap (DONG_DAT, T0, T9c) + thu_DOISOAT1 A1 đã đổi; thu_BAOMATPOS2:223 là số khác (18 câu chặn), không liên quan;
             đơn bị gỡ voucher: grep "used_order_id = NULL" → tienDaTra.js:76 (huỷ + hoàn) → I20 bỏ cả 'cancelled' và 'refunded' (ca + VS-V3-I20-HOAN)
CHƯA KIỂM:   (7) thu_gia_lap chập chờn: 4 lần xanh (2 lần song song bộ đột biến) — chưa tái hiện lỗi, không đếm là phép.
             I20 trên dữ liệu production (Turso) — chỉ chạy trên kho thử; đơn trước 15.11 vào nhóm "cũ" theo AP_DUNG_TU.
             Tốc độ xetVoucherVi trên Turso thật. Client màn khách chưa vẽ thẻ mờ (máy chủ chặn 409 — Phát hiện 2, để sau).
             Bản mẫu ban_mau_pos chưa sửa (ngoài Phạm vi — Phát hiện 11). Phía App KH (vẽ vouchers_xet) chưa làm; hợp đồng v45 TẠM.
             Chưa thử tay trên điện thoại: (1) giỏ 20.000đ, chọn hai voucher 10.000đ → voucher thứ ba mờ, có lý do dưới; (2) bấm chip mờ → không chọn
             được; (3) Cài đặt đổi N = 2 → Bán hàng hiện "x/2 voucher"; (4) Báo cáo → Đối soát: không có dòng I20 đỏ trên đơn sau 15.11.
GIT:         369b6bea VOUCHER-3: trạng thái phiên 11.12 — I20 xong, đột biến 59/59, soát bảo mật lần 2 ĐẠT, Phát hiện 10–12
             02a954bf VOUCHER-3: bằng chứng đỏ I20 — thu_VOUCHER2 155/40 → 195/0, thu_gia_lap 177/13 → 190/0, thu_DOISOAT1 136/2 → 138/0
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 5 · BỎ 2 — chi tiết ở ## Bài học (11.12) dưới
```

### Nghiệm thu — đếm từng mục (11.12)
| Mục | Bằng chứng |
|---|---|
| (1) một nguồn số voucher / đơn | V3-1, V3-1a–d, V3-X5, V3-X6; BV-V3-TRAN-*, BV-V3-N-CHUA-BIET-CHIP / -LAT |
| (2) quyền lưu N | Q2 chủ quán đồng ý — không đổi code; settings.js:260 kiểm khoảng |
| (3) phiên CK xét lượt mã | V3-3a/b/c; BV-V3-GIU-LUOT, VS-V3-GIU-LUOT-LON-HON |
| (4) bất biến I20 | thu_gia_lap 10 ca I20 (sạch, ship, ±1 không mã chung, mã chung, ô mã cũ, không voucher, số âm, đơn hoàn); thu_DOISOAT1 A1 + C4; V3-4 trên đơn thật; 11 đột biến I20 BẮT |
| (5) theo món không phụ thuộc thứ tự giỏ | V3-5a–f (số tính tay, mọi thứ tự giỏ); VS-V3-HOA-THEO-VI-TRI, BV-V3-THU-TU |
| (6) % ra 0đ | V3-6a–i, V3-7a/c/f/h; VOUCHER_KHONG_GIAM; VS-V3-BO-0D-MOT-LAN, VS-V3-PHI-BO-0D, VS-V3-OMA-0D-CUNG |
| (7) gia_lap chập chờn | CHƯA KIỂM — 4/4 xanh, không tái hiện |
| (8) | Phát hiện 5 |
| Tiền nguyên, số tính tay, phân số lẻ | V3-5a (4.999,95 → 5.000), V3-5f, V3-7b/c (ngưỡng 1đ: tổng 99) |
| Quầy = App cùng hàm | V3-5d, V3-X3 |
| Mờ + không chọn + lý do ngay dưới | V3-X1, V3-X5, V3-X6, V3-7d, V3-7e, V3-X4 (quầy hỏi chọn + thẻ màn khách) |
| Máy chủ chốt chặn | V3-6a/b/c/e/h (400 VOUCHER_KHONG_GIAM), V3-7a (tạo phiên 400), V3-6g (chốt phiên bỏ voucher 0đ, đơn vẫn ghi), V3-X4 (409) |
| K5 — luồng hợp lệ không bị chặn | V3-X2, V3-7b, V3-6e K5, V3-6f, V3-7h, V3-1d, V3-3c, K1–K5 |
| Hợp đồng số kế tiếp + thư App KH | HOP_DONG_API_KH.md PHIEN_BAN 45, thu_HOPDONG_KH 186/0; THU_APPKH_nhap.md |

## Bài học (11.12 — bổ sung cho mục 10.12 ở trên)
Sự cố thêm của phiên 11.12:
- Người gác chặn `git apply` (GIT-LENH): bản vá nháp `.patch` không dán được bằng git → phải chép tay bằng Python, theo từng khối của bản vá
  (mỗi khối khớp đúng 1 lần).
- Người gác chặn chạy bài kèm `> file` (B-PHANTICH): chuyển sang chạy nền rồi đọc file đầu ra của máy.
- Người gác chặn lệnh nhắc thu_DOISOAT1.js khi file có cụm SECRET (B-BIMAT-CHU): commit bài trước rồi mới chạy.
- `thu_DOISOAT1` H2 đỏ bất ngờ (70 > 69 câu SQL) khi thêm một bất biến. Kế hoạch §5 đã liệt kê A1 mà không nghĩ tới H2.

**KHOÁ (2)** — đã đề xuất ở mục 10.12, giữ nguyên.

**NGUYÊN TẮC (+1, tổng 5)** — đề xuất cho `KHUON_LOI.md` (ngoài Phạm vi):
5. **K4 · thêm một phần tử vào danh sách mà bài thử khác đếm.**
   - Đã gây: VOUCHER-3 thêm I20 → A1 (số bất biến) đã tính trong kế hoạch, nhưng H2 (số câu SQL của đối soát) đỏ bất ngờ.
   - Chặn: trước khi thêm bất biến / route / câu cố định → grep mọi bài khoá theo SỐ LƯỢNG (`length ===`, `≤ trần`, "N bất biến") và chạy chúng
     trên bản có phần tử mới TRƯỚC khi viết kế hoạch xong.

**BỎ (+0, tổng 2)** — GIT-LENH chặn `git apply` là luật đúng (gộp / vá là việc chủ quán). Bản nháp sau nên viết dạng "chuỗi cũ → chuỗi mới"
cho Python, không dạng `.patch`. Mình không xếp thành KHOÁ vì đây chỉ là cách viết nháp.

Dọn: không đề xuất xoá lời dặn nào.

HEAD ĐÃ KIỂM: 369b6bea

## Chat POS bàn 50 — ghép nối đuôi + gộp (11.12)
- Hợp đồng v45 → **v51**. Chạy ở HEAD: VOUCHER2 195/0 · DOISOAT1 138/0 · gia_lap 190/0 · HOPDONG_KH 212/0 · CHUKHACH1 42/0.
- Q-A…Q-D: chat trả lời 11.12 11:50 (phieu.md).
- Ghép lại sau DONG-Y-2 mới: VOUCHER2 195/0 · HOPDONG_KH 212/0 · DONGY2 44/0.
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 0943712e
