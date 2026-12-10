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

- **Q-A (ý (4) I20 — Phạm vi).** Người gác chặn: `[G-LUAT] file luật chỉ sửa được khi mục Phạm vi ghi ĐÚNG TÊN file (glob chung không tính)`.
  Việc cần: bạn thêm vào mục `## Phạm vi` của phiếu hai dòng đúng tên: `cong_cu/gia_lap/bat_bien.js` và `cong_cu/thu_gia_lap.js`. Phiên sau dán
  code đã viết sẵn ở `viec/VOUCHER-3/I20_cho_pham_vi.md` (bất biến I20 + `server/utils/doiSoat.js` + ca V3-4 + đột biến), chạy lại cổng.
  Đề xuất của mình: gộp phần quầy + máy chủ + App trước (đúng lời bạn dặn "App chưa kịp thì gộp phần quầy + máy chủ trước"), I20 làm ngay phiên
  sau. Lưu ý: tới khi có I20, `thu_gia_lap.js` đỏ 12 ca (`--day-du` và cổng đỏ ở bài này) — vì bài đã có 9 ca I20 mà file luật không cho gỡ.
- **Q-B (chốt phiên, voucher lỗi KHÁC 0đ).** Bạn dặn: phiên chuyển khoản đã nhận tiền → tự bỏ voucher không dùng được, đơn vẫn ghi. Mình chỉ làm
  được với voucher **0đ** (bỏ ra không đổi số tiền). Voucher còn tiền mà lúc chốt bị hết hạn / hết lượt: bỏ ra thì đơn đắt hơn số khách đã chuyển,
  máy chủ đối chiếu tiền (lệch quá 1đ) → 400, phiên báo lỗi như trước VOUCHER-3. Đề xuất: GIỮ như vậy — phiên chuyển 'loi' như hiện nay
  (`server/utils/giuCho.js:199-200` — chốt hỏng vì ĐƠN → phiên 'loi'; chốt muộn hỏng thì không khoá phiên), quán xử lý tay khoản đã nhận (hiếm: voucher đã được giữ chỗ trong giao dịch tạo phiên — ý (3)). Nếu bạn muốn "vẫn ghi đơn", cần quyết thêm: quán chịu
  phần chênh, hay ghi nợ khách phần chênh?
- **Q-C (bỏ voucher 0đ có thể làm voucher khác giảm ít hơn).** Người soát tìm ra bộ số: giỏ hai món 50.000; A 40.000 cho cả hai món, D 49.967 cho
  món 2, B 30.000 cho món 1, Q 1 % cho món 2. Có Q: giảm 40.000 + 49.967 + 10.000 + 0 = 99.967. Q giảm 0đ nên bị bỏ → tính lại không Q: 40.000 +
  10.000 + 30.000 = 80.000 (khách trả thêm 19.967). Lý do: cách chia của ý (5) xét "món nào còn voucher khác đứng sau" — Q (dù 0đ) làm A chọn trừ
  món khác. Cần 4 voucher theo món chồng nhau (N mặc định 3) nên rất hiếm. Đề xuất: GIỮ cách hiện tại (bỏ voucher 0đ rồi tính lại — số khách
  thấy luôn khớp số ghi đơn, không voucher nào "ảo"), ghi Phát hiện. Cách khác: bỏ voucher 0đ nhưng giữ nguyên số của các voucher còn lại (tổng
  không đổi, nhưng số ghi đơn được tính từ một voucher không có trên đơn). Bạn chọn một.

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
7. Người soát vòng 1, chưa làm (không đụng tiền):
   - Chặn chạm theo kết quả xét GẦN NHẤT (`manKhach.js` `S.mo`, `BanHangMoi.jsx` `xetVc`): vừa bỏ một voucher %, các voucher % khác còn mờ cho
     tới lượt tính kế tiếp (thường dưới 1 giây).
   - `xetVoucherVi` xét từng voucher ví: khoảng 3–4 truy vấn mỗi voucher, mỗi lần tính thử. Chưa đo trên Turso thật.
   - Lý do "Đơn chưa có món được áp voucher này" không nêu tên nhóm. Đây là câu của bản mẫu.
   - Chưa có ca thử cho lý do Flash trong V3-X1, và chưa có ca biên voucher giảm đúng 1đ.
8. Q-C ở trên: cách chia theo món của ý (5) là "tham" (trừ theo thứ tự), không tìm cách chia cho khách được giảm nhiều nhất. Ý (5) chỉ đòi "không
   phụ thuộc thứ tự món trong giỏ", và điều đó đã đạt.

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

### Chỗ vá → đột biến (`viec/VOUCHER-3/dot_bien.py`, 40 tên)
| Chỗ vá | Đột biến |
|---|---|
| (1) trần MỘT nguồn `VOUCHER_TOI_DA.tran` (orders / donApp / settings) | BV-V3-TRAN-ORDERS · BV-V3-TRAN-DONAPP · BV-V3-TRAN-CAIDAT · VS-V3-TRAN-CONG-MOT |
| (1) mặc định từ máy chủ, GET /settings trả N + trần, Mẫu voucher, quầy | BV-V3-MACDINH-MAY-CHU · BV-V3-GET-N · BV-V3-TRAN-MAUVOUCHER · BV-V3-N-QUAY-MAY-CHU |
| (1) vòng soát 1: N chưa biết (tải Cài đặt hỏng) → quầy không chặn | BV-V3-N-CHUA-BIET-CHIP · BV-V3-N-CHUA-BIET-LAT |
| (3) phiên CK xét `used_count` / `usage_limit` (`voucherDaDung`) | BV-V3-GIU-LUOT · VS-V3-GIU-LUOT-LON-HON |
| (5) thứ tự trừ dòng theo món (số voucher sau phủ, hoà theo danh sách phủ, chỉ voucher theo món tính SAU) | BV-V3-THU-TU · VS-V3-HOA-THEO-VI-TRI · VS-V3-SAU-THEO-GUI |
| (6) voucher 0đ không bao giờ bị tiêu (cả đơn, ship, %, sau mã Ahamove, chốt phiên) | BV-V3-0D-TAO-DON · BV-V3-KHONG-GIAM-CA-DON · BV-V3-KHONG-GIAM-SHIP · VS-V3-0D-TRUOC-AHA · VS-V3-CHOT-PHIEN-CUNG |
| (6) câu lý do 0đ (`loiVoucher0d`, `co_so` theo món = tiền món còn) | BV-V3-CAU-0D · BV-V3-HET-MON-CON |
| mờ + lý do: tinh-thu / App / màn khách | BV-V3-XET-TINH-THU · BV-V3-LY-DO-0D · VS-V3-XET-KHONG-DEM · BV-V3-XET-APP · BV-V3-MAN-KHACH-CHAN · BV-V3-MAN-KHACH-LY-DO |
| mờ + lý do: màn Bán hàng | BV-V3-CHIP-MO · VS-V3-CHIP-MO-VAN-CHON |
| neo lại đột biến VOUCHER-2 bị lạc | VS-V3-N-NOI · VS-V3-PHAN-TRAM-HAI · VS-V3-SHIP-LA-PHAN-TRAM · VS-V3-PHAN-TRAM-TRUOC · BV-V3-Q24-CON-DONG · VS-V3-Q24-CA-DON-TRU · BV-V3-Q24-BAO · VS-V3-Q24-NGUONG · VS-V3-Q24-TINH-THU-CUNG · VS-V3-GIU-CA-CHINH-NO |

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
- Không làm (nghi ngờ của người soát, ghi Phát hiện): chặn tạm thời theo kết quả xét cũ; số truy vấn `xetVoucherVi`; câu lý do nhóm không nêu tên nhóm;
  ca Flash trong V3-X1; ca biên 1đ.
