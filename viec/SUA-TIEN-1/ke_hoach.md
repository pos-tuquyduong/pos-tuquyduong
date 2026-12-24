# SUA-TIEN-1 — Kế hoạch (CHỜ CHỦ QUÁN DUYỆT)

> **Nói gọn cho chủ quán.** Mình đã đọc code thật của cả 5 chỗ. Có **3 chỗ sửa được ngay, gọn** (P1 két dọn dữ liệu thử, P10 giờ chốt phiên QR,
> P3 dòng món App) và **2 chỗ cần bạn chọn** vì "đúng" có hai cách hiểu: **P2** (báo cáo ngày — làm tròn làm Σ cột lệch doanh thu, nên phải có
> một dòng "Làm tròn") và **P4** (giá hạng theo DÒNG — muốn mọi nơi ra cùng số thì phải lưu giá một ly có số lẻ thập phân, hoặc thêm một cột;
> cả hai đều phải đụng vài file ngoài Phạm vi). Câu hỏi + đề xuất của mình ở `trang_thai.md` mục "## Câu hỏi", bạn chỉ cần trả lời "đồng ý đề xuất" hoặc chọn khác.

Mọi số dòng dưới đây đọc ở HEAD `ecfcf98` trong lượt này. Không đọc được `viec/KHOP-TIEN-1/ban_do_so_tien.md` (người gác chặn fetch nhánh khác và `gh`) →
mọi khẳng định dựa trên code POS, không dựa trên bản đồ.

---

## P1 — Két khi dọn dữ liệu thử (`server/utils/donThu.js`) lệch công thức két của Đối soát

**Đọc được:** `donThu.js:90-98` `tienMatTheoNgay` tự viết lại công thức tiền mặt theo ngày; `doiSoat.js:144-168` `tienTheoSo(tu, den, 'cash')` là công
thức két thật (`soKet`, `doiSoat.js:320-324`). Hai chỗ lệch (không phải một):
1. **Nạp ví:** `donThu.js:97` cộng MỌI dòng `topup` tiền mặt của SĐT; `doiSoat.js:153` chỉ cộng `topup` có `order_id IS NULL` (NAP-1: tiền gói nạp
   bán ở quầy đã nằm ở cột tiền của đơn nạp). → đơn gói nạp trả tiền mặt bị đếm HAI lần ('d<id>' + 's<sđt>'): két "sẽ lệch" báo gấp đôi,
   SĐT bị giữ cả số oan ("Nạp ví tiền mặt rơi vào két đã đếm").
2. **Đơn thử (DON-THU-2):** `doiSoat.js:149,151` bỏ đơn thử (`sqlKhongThu`) khỏi `ban` và `thu_no`; `donThu.js:90-92` vẫn cộng tiền mặt của đơn thử
   → đơn đã đánh dấu thử bị coi là "tiền mặt rơi vào két đã đếm" → giữ lại oan, két báo lệch oan.

| | A — gom về MỘT hàm dòng tiền (chọn) | B — chép thêm 2 điều kiện vào donThu |
|---|---|---|
| Cách | `doiSoat.js`: tách phần thân `tienTheoSo` thành `dongTienSo(cach, loc)` (tên khi làm: `cauDongTienSo`, doiSoat.js) trả các câu con `(loai, khoa, ngay, n)` — `loc` chèn điều kiện vào TỪNG câu con (theo ngày cho Đối soát, theo id đơn / SĐT cho dọn thử, không bọc bảng tạm → không đổi tốc độ Đối soát). `tienTheoSo` = cộng theo `loai`; `donThu.tienMatTheoNgay` = gọi `dongTienSo('cash', { idDon, sdt })`, xoá câu SQL riêng | thêm `order_id IS NULL` + `sqlKhongThu` vào câu của donThu |
| File / dòng | 2 file, ~+35 / −25 | 1 file, ~+3 |
| Rủi ro | đụng lõi két Đối soát → mọi bài `thu_DOISOAT*`, giả lập, bất biến phải xanh y nguyên (ca "phải KHÔNG đổi") | vẫn HAI công thức — lần sau một bên đổi là lệch lại (chính lỗi này) |

Chọn **A**: phiếu và LUAT §2 đòi "gọi chung một hàm, không chép"; B là đúng khuôn đã sinh ra lỗi. Ngoài lề: chú thích `donThu.js:86-89` và
`doiSoat.js:143` ("cùng biểu thức ở donThu.js") sửa cùng dòng vá (K1 TU-CHAY-6).

## P2 — Báo cáo ngày: Σ các cách trả ≠ doanh thu (`server/routes/reports.js` + `client/src/pages/Reports.jsx`)

**Đọc được:** mỗi đơn `total = cash_amount + transfer_amount + balance_amount + parent_balance_amount + debt_amount + san_tra` (±1đ — bất biến I6,
`cong_cu/gia_lap/bat_bien.js:115-122`; cổng `orders.js:1117-1128`). `reports.js:37-50` (`/daily`) trả `cash_revenue` = `cash_amount` (chưa cộng
`lam_tron`), `transfer_revenue`, `balance_revenue`, `san_revenue` — **thiếu `parent_balance_amount` (ví mẹ) và `debt_amount` (nợ còn lại, chỉ dữ liệu cũ)**.
Màn (`Reports.jsx:203-223`) chỉ hiện Tiền mặt · Chuyển khoản · Sàn — **không có ô "Trừ tài khoản"** (server có trả `balance_revenue` nhưng màn không vẽ).
`/sales` (`reports.js:144-170`) cùng khuôn (K4) — màn không gọi `/sales` (`client/src/utils/api.js:726`, không chỗ dùng), sửa cùng câu cho khỏi lệch.

**Chỗ phiếu chưa khép:** làm tròn (`lam_tron`, ± — `server/utils/lamTron.js`) KHÔNG nằm trong `total`. Nếu ô "Tiền mặt" = tiền mặt thực thu (gồm làm tròn)
thì Σ các ô = doanh thu + Σ làm tròn, KHÔNG bằng doanh thu. Muốn cả hai điều phiếu đòi cùng đúng thì phải có một dòng "Làm tròn ±X" để cộng–trừ ra
đúng doanh thu. → Câu hỏi Q1.

**Đề xuất (A):** một hằng số SQL các cột cách trả dùng chung cho `/daily`, `/sales` (rows + totals):
`cash_revenue` = Σ `cash_amount + COALESCE(lam_tron,0)` (thực thu, như "Thực thu"); thêm `lam_tron_revenue` (Σ `lam_tron`), `parent_balance_revenue`,
`debt_revenue`. Màn thêm ô **"Trừ tài khoản"** = ví khách + ví mẹ (dòng nhỏ "trong đó ví mẹ X" khi > 0), ô **"Còn nợ"** chỉ hiện khi > 0 (đơn cũ),
dòng nhỏ dưới Tiền mặt **"gồm làm tròn ±X"** khi ≠ 0, và một dòng chú thích: *Tiền mặt + Chuyển khoản + Trừ tài khoản + Sàn + Còn nợ − Làm tròn = Doanh thu*.
~+15 dòng server, ~+20 dòng màn, `npm run build`.
**B:** giữ `cash_revenue` cột thô (Σ ô = doanh thu đúng từng đồng), thêm ô riêng "Làm tròn" — nhưng ô Tiền mặt khi đó KHÔNG phải tiền thực thu (trái phiếu).
Mình đề xuất **A**.

## P3 — App `GET /api/kh/don/:ma` `mon[]`: `don_gia × so_luong ≠ thanh_tien` (`server/utils/donApp.js`)

**Đọc được:** đơn đã có đơn thật — `donApp.js:572,574`: `don_gia = flash || tier || unit_price` (giá SAU giảm), `thanh_tien = total_price`
(= `unit_price × quantity`, giá GỐC — `orders.js:538,549`). Đơn App chưa trả — `donApp.js:575` đọc thân lưu từ báo giá, `donApp.js:303-308`:
`don_gia = unit_price`, `thanh_tien = unit_price × quantity` (gốc — khớp). `tam_tinh − Σ giam` mô hình chung: `giam` của đơn đã trả đã gồm hạng +
Giờ vàng + mã (`donApp.js:492-495`, `tinhGiam`). Hợp đồng hiện ghi HAI nghĩa (`HOP_DONG_API_KH.md:799` "đơn đã trả là giá đã giảm", `:681` topping cũng vậy).

| | A — `don_gia` = giá GỐC mọi trạng thái (chọn) | B — `thanh_tien` = giá SAU giảm |
|---|---|---|
| Cách | `donApp.js:572,574` đổi `don_gia` (dòng + topping) thành `d.unit_price` / `t.unit_price` | đổi `thanh_tien` đơn đã trả thành giá sau giảm × SL |
| Hệ quả | một nghĩa cho mọi trạng thái, khớp báo giá + đơn chưa trả + `tam_tinh − Σ giam`; không trường mới | App đang làm `Σ thanh_tien − giam` sẽ trừ giảm HAI lần; với P4 (giảm theo dòng) giá một ly sau giảm có thể lẻ → lại lệch 1–2đ |
| File | `donApp.js` 2 dòng + hợp đồng (bảng, ghi chú v5/v19, khối JSON không đổi trường, `PHIEN_BAN` 66 → 67, nhật ký v67) + 5 bài khoá `PHIEN_BAN 66` + thư App `viec/SUA-TIEN-1/thu_app_kh.md` | như A + rủi ro trên |

Chọn **A**. Đổi NGHĨA một trường đang dùng (không đổi tên) → báo App bằng thư; nếu App đang hiện `don_gia` của đơn đã trả như "giá đã giảm"
thì cần một trường giữ nghĩa cũ song song (LUAT §2) → Câu hỏi Q3.
Bài khoá `PHIEN_BAN: 66` có **5** bài, không phải 3: `thu_GIOVANG1.js:453`, `thu_TANGTAY1.js:419`, `thu_DIEMHESO2.js:379`, `thu_DIEMHESO3.js:380`,
`thu_LOINHO1.js:327-328` (hai bài sau nằm trong Phạm vi qua dòng "cong_cu/thu_*.js — bài cũ phải đổi vì hành vi được duyệt đổi", LUAT §6.8).

## P10 — Phiên thu QR: hạng và hạn mã tính theo giờ CHỐT (`server/routes/orders.js`)

**Đọc được:** `giuCho.js:95-98` tính giá phiên với `taoLuc: now`; `giuCho.js:202-205` chốt truyền `taoLuc: phien.tao_luc`. Trong `taoDon` đã theo
`phien.taoLuc`: đợt (`orders.js:810`), Giờ vàng (`:824`), hạn voucher (`:881`). CÒN theo giờ chốt:
- **Hạn mã giảm:** `orders.js:726` `const today = getToday()` → so `valid_from / valid_to`.
- **Hạng:** `orders.js:795` `getMembershipStatus(query, queryOne, getNow, phone)` (`membershipStatus.js:79-81` dùng `getNow()`).

Sửa (một cách, ~4 dòng): cả hai đọc `phien?.taoLuc` khi có phiên, đơn quầy không phiên giữ y giờ hiện tại — CÙNG khuôn ba dòng đã có
(`String(phien?.taoLuc || getNow())`). Áp cho mọi đường chốt vì đều qua `chotPhien → taoDon`: quầy (route chốt), App (`donApp.js` chốt phiên đơn App),
webhook cổng, xác nhận tay, tiền về muộn (`muon`).

K4 — mọi chỗ đọc "bây giờ" trong đường chốt (grep `getNow\|getToday` ở `orders.js`, `voucherCode.js`, `membershipStatus.js`, `wallets.js`):
| Chỗ | Xử lý |
|---|---|
| `orders.js:726` hạn mã, `:795` hạng | SỬA |
| `:810` đợt, `:824` Giờ vàng, `:881` voucher | đã theo giờ tạo — giữ |
| `:608` kiểm "khách đang có hạng cao hơn" khi BÁN thẻ | giữ giờ hiện tại — không phải giá / ưu đãi, chặn bán thẻ thấp hơn hạng đang có lúc ghi |
| `:1095` điểm dự kiến (chỉ hiển thị), `:1150` giờ ghi đơn | giữ — giờ ghi đơn đúng là lúc chốt |
| `usage_limit` / `used_count` của mã (`:731-735`) | không phải giờ — Phát hiện (mã hết LƯỢT giữa tạo và chốt vẫn thành phiên lỗi) |
| Quà chào mừng hết hạn (`wallets.js:78-81` `khaDungVi` + `chotQuaHetHan` ghi sổ ví) | KHÔNG sửa trong việc này — đụng sổ ví (vùng CHƯA rà, CLAUDE.md §8); ghi Phát hiện |

## P4 — Giá hạng làm tròn hai kiểu (`server/utils/uuDai.js` `banGia`)

**Đọc được:** `uuDai.js:86` `hangTren = round(nen × SL × % / 100)` → `giamHang` theo DÒNG (vào tổng đơn, `:91`); `uuDai.js:93` `gia[i] = round(nen × (1 − %))`
theo LY → `orders.js:954` ghi vào `tier_unit_price`. Năm nơi đọc "giá dòng" = `(flash || tier || unit) × SL`: `diemThat.js:63` và `:129` (điểm),
`tienDaTra.js:19` (hoàn / đền / huỷ), `hoaDon.js:165-169` (bill: `thanh_tien = hang × sl`), `donApp.js:572` (P3). Quầy hiển thị: `BanHangMoi.jsx:583,610,621`
(`hienTai × SL`), `Orders.jsx:237` (gợi ý đền), `InvoicePrint.jsx:293` (bản in dự phòng). Ví dụ 3 × 38.250đ hạng 7 %: tổng trừ 8.033đ (đơn
106.717đ) nhưng `tier_unit_price` = 35.573 → bill / điểm / hoàn đọc 106.719đ.

Chủ quán chốt **theo DÒNG**. Khó: cột `tier_unit_price` là giá MỘT ly, mà 106.717 / 3 không chia hết → không có giá một ly số nguyên nào cho đúng dòng.
| | A — lưu giá ly CHÍNH XÁC (số lẻ) + một hàm `tienDong` | B — thêm cột tiền dòng | C — tính theo LY |
|---|---|---|---|
| Cách | `banGia`: `gia[i] = (nen×SL − hangTren) / SL` (cột đã là REAL — `database.js:341`); hàm mới `tienDong(d) = round((flash‖tier‖unit) × SL)` trong `server/utils/` — 4 nơi đọc server gọi hàm này (gom luôn công thức đang chép 4 lần); bill hiện giá ly làm tròn, `thanh_tien = tienDong` | bước nâng cấp `nang_cap/NNN` thêm cột `tien_dong`; nơi đọc dùng `COALESCE(tien_dong, cũ)` | `giamHang = Σ (nen − gia_ly) × SL` |
| Dữ liệu cũ | giá cũ là số nguyên → `round(x × SL)` ra y như cũ | cột NULL → công thức cũ | đơn cũ không đổi |
| File ngoài Phạm vi | `server/routes/hoaDon.js`; quầy `BanHangMoi.jsx` (`vnd` hiện "35.572,333đ" — phải làm tròn), `InvoicePrint.jsx` | như A + đổi cấu trúc DB (phiếu ghi "không") | không |
| Dòng | ~+15 / −8 server, ~4 dòng quầy | ~+40 | 2 dòng |
| Rủi ro | số lẻ thập phân đi qua API quầy (`tinh-thu` items, `GET /orders`) — mọi chỗ hiện phải làm tròn | đổi DB khi phiếu cấm | **trái quyết định 22.12** (khách trả thêm ≤ 0,5đ × SL so với hôm nay) |

Mình đề xuất **A** (đúng quyết định "theo DÒNG", không đổi DB, gom luôn 4 bản chép công thức "giá dòng" về một hàm) — cần bạn cho thêm 3 file vào
Phạm vi → Câu hỏi Q4. Phép % "làm tròn nửa lên tới 1đ": `Math.round` của JS làm tròn .5 LÊN cho số dương (8.032,5 → 8.033) — giữ, ca thử tính tay
có bộ số rơi đúng .5. Đơn cũ đã lưu không sửa (LUAT §6.6).
Quầy `tinh.js` (`client/src/pages/BanHang/tinh.js:83`) có bản sao giá ly để hiện trước khi máy chủ trả số — chỉ hiển thị tạm, máy chủ quyết; ghi Phát hiện, không sửa.

---

## Ca thử (bài mới `cong_cu/thu_SUATIEN1.js` — khuôn `thu_DONTHU2.js`: database.js thật + libsql trên kho tạm; số mong đợi viết TAY)

| Mục nghiệm thu / tình huống phiếu | Ca | Phải ĐỎ trên gốc ở |
|---|---|---|
| P1 Gói nạp trả tiền mặt → két trừ đúng một lần | P1a đơn gói nạp khách trả 200.000đ tiền mặt, vào TK 220.000đ (dòng `topup` gắn đơn ghi `vao_tk` — `orders.js:1310-1312`) ngày D (két D+1 đã đếm, mốc D−1) → `lietKe({ sdt })`: tiền mặt của khoá = 200.000 (gốc tính 420.000 = cột tiền đơn + dòng nạp gồm cả thưởng); SĐT KHÔNG bị giữ vì "Nạp ví tiền mặt" | `giu_lai.ly_do_sdt` = "Nạp ví tiền mặt rơi vào két…" |
| P1 đơn thử | P1b đơn 50.000đ tiền mặt ngày D đã đánh dấu đơn thử (két D+1 đã đếm) → `lietKe` KHÔNG giữ đơn vì "Tiền mặt của đơn rơi vào két" | đơn bị giữ |
| P1 cùng một hàm | P1c đối chứng: Σ dòng `dongTienSo('cash', {idDon, sdt})` (code: `cauDongTienSo`) theo ngày = `tienTheoSo(D,D,'cash').rong` trên cùng kho (mọi loại dòng: bán, thu nợ, nạp tay, huỷ cũ, hoàn tiền mặt) | — (bài mới, gốc chưa có hàm → đỏ) |
| P2 Σ cột = doanh thu | P2a ngày có: đơn tiền mặt tròn lên vào ví (+250), tròn xuống vãng lai (−300), đơn ví mẹ 30.000, đơn hoàn, đơn sàn → `/daily`: `cash_revenue` = Σ (cash+lam_tron) tính tay; `parent_balance_revenue` = 30.000; Tiền mặt + CK + TK + ví mẹ + Sàn + Nợ − Làm tròn = `total_revenue` | thiếu `parent_balance_revenue`, `cash_revenue` chưa gồm làm tròn |
| P2 khớp Đối soát | P2b ngày chỉ tiền mặt / CK, không hoàn, không nạp: `cash_revenue + transfer_revenue` = `thuc_thu` | lệch đúng Σ làm tròn |
| P2 `/sales` (K4) | P2c `/sales` cùng ngày cho cùng số với `/daily` (rows + totals) | — |
| P2 màn | P2d `Reports.jsx` có ô "Trừ tài khoản" đọc `balance_revenue + parent_balance_revenue`, dòng "Làm tròn", "Còn nợ" chỉ khi > 0 (đột biến "luôn ẩn" → BẮT) | — |
| P3 trước khi trả | P3a đơn App Giờ vàng + hạng + topping chưa trả: mọi dòng `don_gia × so_luong = thanh_tien`, topping `don_gia × so_phan × SL ly = thanh_tien` | (đã đúng — ca giữ, K5) |
| P3 sau khi trả | P3b cùng đơn sau khi trả: như P3a, `don_gia` = giá gốc, `tam_tinh − giam` khớp | `don_gia` = giá sau giảm |
| P3 khách khác | P3c token khách B đọc mã đơn của khách A → 404 (Soát bảo mật) | (đã đúng — giữ) |
| P10 hạng hết hạn | P10a tạo phiên QR lúc hạng còn, đổi đồng hồ qua hạn hạng, chốt (webhook) → đơn ra đúng `tong` phiên, phiên `da_thu`, ví không tăng | phiên `loi`, tiền vào ví |
| P10 mã hết hạn | P10b như trên với mã `valid_to` = ngày tạo, chốt ngày sau | phiên `loi` |
| P10 Giờ vàng hết | P10c Giờ vàng hết giữa tạo và chốt → đúng giá QR | (đã đúng — giữ, khoá khỏi hồi quy) |
| P10 tiền về muộn / App / xác nhận tay | P10d cùng P10a qua `muon: true` và qua chốt đơn App | phiên lỗi / 4xx |
| P4 3 ly 38.250đ hạng 7 % | P4a `tier_discount` = 8.033, `total` = 106.717 (tính tay), `tienDong(dòng)` = 106.717, bill `thanh_tien` = 106.717, điểm tính trên 106.717, `tier_unit_price × 3` làm tròn = 106.717 | bill 106.719 |
| P4 hoàn một phần | P4b huỷ / hoàn đơn P4a: `tienDaTraTheoDong` dòng = 106.717 (đơn không mã), điểm thu lại theo cùng số | 106.719 |
| P4 làm tròn .5 | P4c bộ số rơi đúng .5 (8.032,5 → 8.033) và bộ dưới / trên .5 (K3 ngưỡng) | — |

**K5 — luồng hợp lệ phải KHÔNG đổi số** (mỗi luồng một ca):
- K5a đơn không giảm (không hạng, không Giờ vàng): mọi số `/daily`, bill, điểm, App `mon[]` y như gốc.
- K5b đơn tiền mặt chẵn (không làm tròn): `cash_revenue` y gốc.
- K5c đơn không ví mẹ: `parent_balance_revenue` = 0, ô TK = `balance_revenue` gốc.
- K5d phiên chốt ngay (hạng / mã còn hạn lúc chốt): đơn y gốc; đơn quầy không phiên vẫn kiểm hạn mã theo HÔM NAY (mã hết hạn hôm qua → `MA_KHONG_AP_DUNG`).
- K5e dữ liệu cũ: dòng `tier_unit_price` số nguyên → `tienDong` = giá × SL như cũ; két Đối soát trên kho giả lập (mọi bất biến) y gốc; dọn thử ngày chỉ có
  đơn thường không gói nạp / không đơn thử → `ket_se_lech` y gốc.
- K5f giá hạng 3 ly chia hết (vd 40.000đ × 10 %) → y gốc.
- Đụng tiền → ca hai người cùng bấm: P10e hai lệnh chốt cùng một phiên (webhook + xác nhận tay) sau khi hạng hết hạn → đúng MỘT đơn, phiên `da_thu` một lần (cổng câu ghi `giuCho.js:209-211` không đổi).

**Đột biến (`viec/SUA-TIEN-1/dot_bien.py`, mỗi chỗ vá ≥ 1 VS + 1 BV, tên chuỗi đầy đủ):**
`BV-P1-TOPUP` (bỏ `order_id IS NULL` trong dòng nạp) · `BV-P1-THU` (bỏ `sqlKhongThu` ở dòng bán) · `VS-P1-CHEP` (donThu dùng lại câu SQL riêng) ·
`BV-P2-LAMTRON` · `BV-P2-VIME` · `VS-P2-SALES` (chỉ sửa /daily) · `BV-P3-DONGIA` · `VS-P3-TOPPING` (chỉ sửa dòng món, quên topping) ·
`BV-P10-MA` · `BV-P10-HANG` · `VS-P10-LUON-TAOLUC` (đơn quầy không phiên cũng dùng mốc cố định → K5d bắt) · `BV-P4-GIA` (giá ly làm tròn lại) ·
`VS-P4-DIEM` (một nơi đọc quên `tienDong`) · `VS-P4-NUALEN` (làm tròn xuống). Bảng "chỗ vá → đột biến" ghi ở `trang_thai.md`.

**Bài cũ có thể phải đổi** (LUAT §6.7–6.9; chạy bản GỐC trên code mới trước khi xếp loại): 5 bài khoá `PHIEN_BAN 66`; bài khoá danh sách trường
`/daily` (`thu_GIAO3.js:440`, `thu_NAP1.js:723`, `thu_KENH1a.js:557-558` — `thu_KENH1a:558` đang khoá Σ `cash+transfer+balance+san = total`, sẽ phải
thêm ví mẹ / nợ / làm tròn); bài đọc `don_gia` đơn đã trả (grep `don_gia` trong `cong_cu/thu_*.js` lúc làm).

**Ngân sách:** P1 ~35 · P2 ~30 · P3 ~4 + hợp đồng · P10 ~4 · P4 ~45 (gồm `uuDai.js:37,69`, `tinh.js`) → ~120 dòng code + bài thử ~350 dòng. Trong khoảng phiếu (150–300 dòng code + thử).

**Sau khi gộp:** tầng nhanh KHOP-TIEN-1 (`node cong_cu/khop/chay.js`) — (lúc lập kế hoạch chưa có; KHOP-TIEN-1 ĐÃ gộp vào nhánh — đo được 132 chỗ hỏng, xem trang_thai "Kiểm sau vòng sửa 1".)

## Ảnh hưởng (LUAT §9.1)
- ĐỔI: `tienTheoSo` (thân tách thành `dongTienSo` — tên khi làm `cauDongTienSo` —, kết quả y hệt), `donThu.tienMatTheoNgay`, `/reports/daily` + `/sales` (thêm trường, `cash_revenue` gồm làm tròn),
  `Reports.jsx` daily (`balance_revenue` gồm ví mẹ), giá menu App ở ca .5 (35.573 → 35.572 = số khách thật trả), `/api/kh/don/:ma` `mon[].don_gia` (đơn đã trả), `taoDon` (hạn mã + hạng theo giờ tạo phiên khi có phiên), `banGia` giá ly hạng + nơi đọc giá dòng.
- (Sửa 23.12 sau Q4 — câu gốc dưới đây viết cho phương án theo DÒNG, ĐÃ CŨ: Q4 theo LY + C1 ĐỔI `tier_discount` và `total` ở dòng hạng nhiều ly (cũ làm tròn giảm
  hạng theo DÒNG → lệch với MỌI phần lẻ) và dòng đợt % / Giờ vàng % có số giảm rơi đúng ,5 — 3 ly 38.250đ hạng 7 %: 8.033 → 8.034, 106.717 → 106.716; một ly khác ≤ 1đ, tổng đơn ≤ 1đ × số ly. Phiên QR tạo TRƯỚC khi triển khai, chốt
  SAU, có thể lệch > 1đ → bị cổng `orders.js:1127` từ chối như phiên lỗi — nay có ca F6 / F7 và câu hỏi Q8 ở trang_thai `## Câu hỏi (vòng 3)`.)
- GIỮ NGUYÊN — CÒN HIỆU LỰC: két / sổ CK Đối soát (ca đối chứng), mã lỗi, cửa quầy, sao lưu – khôi phục (không cột mới), đơn cũ đã lưu; P1 / P2 / P3 / P10 không đổi
  số tiền đơn.
- (ĐÃ CŨ — chỉ đúng cho phương án theo DÒNG, thay bằng câu (Sửa 23.12) ở trên: "P4-A không đổi `tier_discount`; `total` chỉ có thể đổi ≤ 1đ ở đơn có mã 1 món /
  voucher theo món trên dòng hạng rơi đúng .5".)
- Chưa đọc được nhánh `viec/*` đang mở (người gác chặn `ls-remote`) → xung đột song song (LUAT §9.3) CHƯA KIỂM; `PHIEN_BAN` 67 có thể trùng việc khác đổi
  `/api/kh` cùng lúc — chat xếp thứ tự gộp.

## Soát kế hoạch (agent phụ chỉ đọc — 4 câu, 22.12) → đã chỉnh
Agent soát đọc bản trước khi sửa con trỏ "Câu hỏi" (nay trỏ `trang_thai.md` ## Câu hỏi). Điểm đúng đã nhận, kèm bằng chứng tự kiểm lại:

**Câu 1 (ngoài Phạm vi).**
- P4-A còn đụng `client/src/pages/BanHang/tinh.js` (bản xem trước giá hạng ở quầy, `:83-97`) và `cong_cu/gia_lap/bat_bien.js:191` (trọng tài chép
  riêng `giaDong = COALESCE(… tier_unit_price …) * quantity`, không làm tròn) → thêm vào Q4. Lý do `tinh.js`: ngay cả 1 ly đã lệch ở ca .5 —
  38.250đ hạng 7 %: dòng `round(2.677,5) = 2.678` → khách trả 35.572đ, mà giá ly `round(35.572,5) = 35.573` (menu App, quầy hiện 35.573). A làm giá menu /
  `giaHangMon` (`giaHang.js:18-21`) ra 35.572 = đúng số khách trả; `tinh.js` phải đổi theo, không thì xem trước ở quầy lệch máy chủ mà bài khoá
  client = máy chủ (`thu_KHAPI2.js`, `thu_BH3.js`) không trúng ca .5 nên không đỏ → bài mới thêm ca .5 cho cặp này.
- Hàm `tienDong` đặt ở file nào: `server/utils/giaHang.js` (đã là "MỘT hàm giá hạng" — `giaHang.js:1-3`); sửa `diemThat.js`, `tienDaTra.js` theo điều khoản
  "server/utils/** chỉ khi gom về hàm chung" của Phạm vi — đổi 4 bản chép `(flash||tier||unit) × SL` sang gọi `tienDong`.

**Câu 2 (ngắn hơn).** P2: nhận — gộp ví mẹ thẳng vào `balance_revenue` (`balance_amount + COALESCE(parent_balance_amount, 0)`) thay vì thêm trường riêng
(phiếu cho "gộp vào Trừ tài khoản"); bỏ dòng "trong đó ví mẹ". Q1 đã đổi theo. P1, P3, P10: giữ. P4: ngân sách nâng ~25 → ~45.

**Câu 3 (ca còn thiếu) — thêm:**
- P1d gói nạp tiền mặt rồi ĐÁNH DẤU ĐƠN THỬ (đúng tình huống gộp của phiếu): két trừ đúng một lần — nếu đường đánh dấu chặn đơn nạp thì ca khoá câu chặn đó và ghi lại.
- P2e ngày đủ loại (tiền mặt lẻ lên / xuống + ví mẹ + đơn hoàn + nạp tay): `cash_revenue + transfer_revenue` − hoàn tiền mặt / CK + nạp = `thuc_thu` (khớp Đối soát, tính tay).
- P4d `hoa_don[]` của `GET /api/kh/don/:ma` (`dongHoaDon.js:61` → `hoaDon.dungHoaDon`) dòng = 106.717; P4e giá menu App `giaHangMon(38.250, 7)` = 35.572
  và `tinh.js` cùng số; P4f đơn có mã 1 món / voucher theo món trên dòng hạng lẻ (xem câu 4); P4g hoàn MỘT PHẦN (một dòng / một phần dòng) theo cùng giá dòng.
- Bảng K4 cho P1 / P3 / P4: ở dưới.
- Thao tác chủ quán thử tay (ghi vào báo cáo khi xong): (1) Báo cáo → ngày có đơn làm tròn + ví mẹ: cộng các ô theo dòng chú thích ra đúng Doanh thu;
  (2) App → mở đơn đã trả có hạng: đơn giá × SL = thành tiền mọi dòng; (3) quầy → 3 ly 38.250đ khách hạng 7 %: dòng giỏ, bill, tổng cùng 106.716đ (sửa 23.12 theo Q4 — bản cũ ghi 106.717đ của phương án theo dòng).
- Cuối: `npm test`, `(cd client && npm run build)`, `node kiem_tra_truoc_khi_giao.js --day-du`, `node tu_chay/cong.js chay …` xanh.

**Câu 4 (đường song song) — thêm:**
- `uuDai.js:37` mã 1 món tính trên `B.gia[mot_mon]` và `uuDai.js:69` voucher theo món lấy `(flash ?? B.gia[i] ?? unit) × SL`: với A giá ly lẻ → giảm mã lẻ →
  `total` lẻ. Sửa: voucher theo món dùng thẳng tiền DÒNG (số nguyên, `nen×SL − hangTren`) — đúng nghĩa hơn; mã 1 món dùng giá một ly làm tròn
  `Math.round(tiền dòng / SL)`. Hệ quả nói thẳng: ở ca rơi đúng .5, đơn có mã 1 món / voucher theo món trên dòng hạng có thể đổi `total` ≤ 1đ so với hôm nay
  → câu "P4-A không đổi total" ở mục Ảnh hưởng sửa lại (đơn KHÔNG có mã 1 món / voucher theo món: không đổi).
- `orders.js:976` `signup_unit_price` (→ `InvoicePrint.jsx:294`), `orders.js:1108` (`tier_unit_price` trả cho tinh-thu / quầy), `hoaDon.js:132` (% hạng suy từ giá
  ly — có ca giữ %), `giaHang.js:18-21`, `bat_bien.js:191`: thêm vào bảng K4 P4.
- `kiemDonCuaMa` (`signup-codes.js:50-75`) xét đơn gốc của voucher mã bill LÚC CHỐT — không phải giờ; ghi Phát hiện cùng dòng "hết lượt".
- `Orders.jsx:242` đã `Math.round` → không cần xin file này.

### K4 — bảng rà (grep chạy trong lượt này)
| Mục | Lệnh / chỗ | Kết quả |
|---|---|---|
| P1 tiền mặt theo ngày | `grep -rn "cash_amount +\|SUM(.*cash_amount" server` | `donThu.js:90-93` (SỬA), `doiSoat.js:145` (nguồn), `doiSoat.js:196-197` (dòng đơn thử — đã có `lam_tron`, khớp), `doiSoat.js:291-293` (`trong_do_nap`, đơn nạp không làm tròn — khớp); không chỗ thứ ba tính két theo ngày |
| P2 báo cáo cộng cách trả | `grep -n "cash_amount\|balance_amount" server/routes/reports.js` | `/daily` `:41-44`, `/sales` `:148-151`, totals `:164-167` (SỬA); `/staff`, `/discounts`, `kenh/` không cộng cách trả; `doiSoat.js:177` đã gồm ví mẹ |
| P3 đầu ra `/api/kh` có dòng món | `grep -n "don_gia\|thanh_tien" server/utils/donApp.js server/routes/kh/*.js` | `donApp.js:572,574` (SỬA); báo giá / POST /don `:303-308` (gốc — khớp); `traDon` `:347`, `tomTat` `:481-495` không có dòng món; `hoa_don[]` `:579` → `hoaDon.js:165-170` (đổi theo P4) |
| P4 nơi đọc giá hạng | `grep -rn "tier_unit_price" server client/src cong_cu/gia_lap` | server: `diemThat.js:63,125-129`, `tienDaTra.js:17-19`, `hoaDon.js:132,165`, `donApp.js:568-574`, `orders.js:954,976,1108,1289-1294`, `giaHang.js:16`; quầy: `BanHangMoi.jsx:583`, `Orders.jsx:237` (đã round), `InvoicePrint.jsx:293`; giả lập: `bat_bien.js:191`; trong `uuDai.js`: `B.gia` ở `:37,69,93` |
| P10 | bảng ở mục P10 | — |

---

## BỔ SUNG 23.12 — theo chủ quán trả lời (Q1–Q3 đồng ý; Q4 đổi THEO TỪNG LY; C1; C5) — không dừng chờ duyệt lại

Thay mục P4 cũ (phương án A/B/C theo dòng — BỎ). Phần P1, P2 (gộp ví mẹ vào `balance_revenue`), P3, P10 giữ như trên.

### P4' — giảm hạng THEO TỪNG LY + C1 (làm tròn SỐ GIẢM)
Một hàm thuần mới `giamPhanTram(gia, pt) = Math.round(gia × pt / 100)` (số tiền giảm của MỘT đơn vị, làm tròn nửa lên tới 1đ — giá dương nên `Math.round` = nửa lên)
đặt ở `server/utils/uuDai.js` (file trong Phạm vi; xuất ra cho nơi khác dùng). `banGia` (`uuDai.js:80-96`):
- đợt: `gd = g − giamPhanTram(g, dot_pt)` (thay `round(g × (1 − pt))` — C1);
- hạng: `giamLy(nen) = giamPhanTram(nen, h)`; `giamHang += giamLy(nen) × SL`; `gia[i] = nen − giamLy(nen)` (thay `hangTren` theo dòng + `round(nen×(1−h))` theo ly);
- so đợt / hạng khi không tích "+ Hạng": `g − giamLy(g) < gd` (theo ly — cùng số với so theo dòng vì cả hai vế × SL).
Hệ quả: `tier_unit_price × SL` = phần hạng của `total` ĐÚNG từng đồng → điểm (`diemThat.js`), hoàn / đền (`tienDaTra.js`), bill (`hoaDon.js:165-170`), App tự khớp mà
không đổi các file đó. Mã một món (`uuDai.js:37`) và voucher theo món (`:69`) lấy `B.gia` số nguyên mới → hết lệch P19 (KHOP-TIEN-1). Giá menu App / `giaHangMon`
(`giaHang.js:18-21`) gọi `tinhUuDai` → tự ra cùng số. Mã % (`uuDai.js:40`), voucher % (`:116, :133`), mã 1 món % (`itemScopeDiscount.js:46`) ĐÃ làm tròn số giảm — giữ.
"Mọi nơi đọc giá hạng dùng CÙNG một hàm": gom công thức "tiền dòng" `(flash‖tier‖unit) × SL` chép 3 nơi máy chủ (`diemThat.js:63, :129`, `tienDaTra.js:19` — P13 của
KHOP) về MỘT hàm `tienDong(d)` trong `server/utils/giaHang.js` (điều khoản "server/utils/** khi gom về hàm chung"). Kết quả số không đổi (gom thuần).

Ca tính tay (bài `thu_SUATIEN1.js`, phần P4):
| Ca | Tính tay | Gốc ra |
|---|---|---|
| P4a 3 ly 38.250đ hạng 7 % (chủ quán đã xem) | giảm/ly = round(2.677,5) = 2.678 → 35.572/ly → dòng 106.716; `tier_discount` 8.034; `tier_unit_price` 35.572 | 8.033 / 35.573 |
| P4b 1 ly 38.250đ hạng 7 % | 35.572 (đúng số khách trả; menu App cùng số) | 35.573 (menu) |
| P4c 3 ly 40.000đ hạng 10 % (chia hết — K5) | 36.000/ly, giảm 12.000 | như mới |
| P4d giá ly hạng 7 % 38.240đ (2.676,8 → 2.677, dưới .5) và 38.260đ (2.678,2 → 2.678) | 35.563 / 35.582 | như mới (ngưỡng K3) |
| C1a đợt 15 % trên 38.250đ | giảm round(5.737,5) = 5.738 → 32.512 | 32.513 |
| C1b đợt 15 % + "+ Hạng" 7 % trên 38.250đ | đợt 32.512; hạng round(2.275,84) = 2.276 → 30.236 | 32.513 → 30.237 |
| P19 ly 38.250đ Kim Cương 15 %, mã 20 % một món | hạng 5.738 → 32.512; mã round(6.502,4) = 6.502 | 32.513 → 6.503 |
| P4e hoàn một phần (đền / huỷ một dòng) đơn P4a | `tienDaTraTheoDong` dòng = 106.716 (đơn không mã); điểm trừ cùng số | 106.719 |
| P4f bill (`dungHoaDon`) + `hoa_don[]` App đơn P4a | dòng `thanh_tien` 106.716 = Σ phần hạng của tổng | 106.719 |

Không làm (ghi Phát hiện): Giờ vàng % (`giaHang.js:36` `round(gia × (1 − pt))`, + bản quầy `client/src/utils/gioVang.js:7`) — C1 nói mọi phép %, nhưng phiếu chỉ cho
sửa đường hạng / mã / đợt; bản sao quầy `client/src/pages/BanHang/tinh.js:83-101` (`giaHang`, `giaLuatB` — xem trước, máy chủ quyết; quầy so phiên với số máy chủ trước
khi thu) và mã Ahamove % (`giaoHang.js:205` làm tròn XUỐNG) — ngoài Phạm vi.

**Đính chính khi làm (23.12):** Giờ vàng % ĐÃ sửa ở máy chủ — `giaGioVang` nằm trong `server/utils/giaHang.js`, chỉ đổi sang gọi `giamPhanTram` (gom về
hàm chung, đúng điều kiện dòng `server/utils/**`); chủ quán liệt kê Giờ vàng % trong C1. Bản sao quầy (`tinh.js`, `client/src/utils/gioVang.js`) làm bài
`thu_BH3.js` B1 (khoá client = máy chủ) đỏ → câu Q7 trong `trang_thai.md` xin thêm hai file này vào Phạm vi. Ahamove giữ ở Phát hiện.

Đột biến P4': `BV-P4-HANG-DONG` (giảm hạng lại theo dòng), `VS-P4-GIA-LY-TRON` (giá ly làm tròn giá sau giảm), `BV-C1-DOT` (đợt làm tròn giá), `VS-P4-TIENDONG`
(một nơi đọc bỏ `tienDong` dùng giá gốc).

### C5 — điểm dự kiến trừ sẵn phần quà chào mừng
Chỗ: `orders.js:1092-1095` (`diemDuKien` của tinh-thu / báo giá App / màn khách) đang gọi `tienTinhDiem({ cash_amount: total, … })` — coi như không trả bằng quà. Sửa: thêm
`qua_amount: <phần quà sẽ trừ>` — CÙNG cách tính với `qua_chao_mung_dung_duoc` của App (`donApp.js:267-271` `quaDungDuoc`): đơn không dùng được quà → 0, không thì
`quaKhiTru(quà còn hạn, min(khả dụng ví, total))`. Gom thân `quaDungDuoc` về MỘT hàm `quaSeTru(phone, khongQua, tong, luc)` trong `server/utils/quaChaoMung.js`
(gom về hàm chung), `donApp.quaDungDuoc` và `orders.js` cùng gọi. Chỉ ví KHÁCH (ví mẹ chưa biết lúc báo giá — giữ như `qua_chao_mung_dung_duoc` hiện nay).
Ca: C5a khách có quà 20.000 còn hạn, ví 20.000, giỏ 50.000, 1.000đ/điểm: `diem_du_kien` = 30 (gốc 50); C5b quà hết hạn → 50; C5c đơn nạp / gói → 0 điểm như cũ;
C5d không quà → như gốc (K5); C5e App báo giá cùng số `diem_du_kien` = 30 và `qua_chao_mung_dung_duoc` = 20.000. Đột biến `BV-C5-QUA` (bỏ `qua_amount`),
`VS-C5-QUA-HET-HAN` (không xét hạn quà).

### P3 — chốt theo Q3
`don_gia` = giá GỐC mọi trạng thái; KHÔNG thêm trường. `PHIEN_BAN`: số kế tiếp của main (67) — chủ quán: ai gộp sau ghép main rồi lấy số kế tiếp.

### Ngân sách mới
P1 ~35 · P2 ~30 · P3 ~4 + hợp đồng · P10 ~4 · P4'+C1 ~15 · gom `tienDong` ~10 · C5 ~12 → ~110 dòng code.
