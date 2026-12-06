# VI-QUA-2 — kế hoạch (chờ duyệt)

Gốc: `7086f19` (PHIEU: VI-QUA-2). Code đọc trong lượt này — số dòng ở gốc.

## 1. Code thật hôm nay (K1)

| Việc | Chỗ | Ghi chú |
|---|---|---|
| Trừ quà khi trả đơn | `server/routes/wallets.js:126-127` (`ghiVi`) | `khoaQua = soTien<0 && (loai!=='purchase' \|\| khongQua) ? quaVi : 0`; `phanQua = -(khoaQua ? 0 : Math.min(quaVi, -soTien))`; `quaVi` đọc SAU `chotQuaHetHan` (:120) = quà còn hạn |
| Số trừ ví của đơn App | `server/utils/giuCho.js:99-101` | `giu = min(max(0, khaDungVi(tx, sdt, { khongQua: donKhongDungQua(don) })), tong)`; App không có ví mẹ (`thanDon` donApp.js:231 không gửi `parent_phone`) |
| Đơn ghi phần quà | `server/routes/orders.js:1051,1066,1112` | `quaDon -= r.qua` → cột `qua_amount` |
| Vị từ quà còn hạn / đơn không dùng quà | `server/utils/viKhach.js:50,56` | `quaConHan`, `donKhongDungQua` |
| Quà còn hạn của ví | `server/utils/quaChaoMung.js:45-48` | `quaCuaKhach(phone)` → `{ so_tien, het_han } \| null` |
| Báo giá | `server/utils/donApp.js:244-281` (`baoGia`) → `bao` | dùng chung cho `/gio/bao-gia`, `POST /don` và thân lỗi `GIA_DA_DOI` |
| Trả lời POST /don | `donApp.js:305-311` (`traDon`) | đọc `SELECT status FROM pos_orders` theo `p.order_id` |
| GET /don/:ma | `donApp.js:504-519` (`chiTietDon`) → `tomDon(r, ext)`; `ext.o` = `SELECT * FROM pos_orders` (:449) | |
| Khách khác | `server/routes/kh/index.js:364-368` | đơn khách khác → **404 `KHONG_THAY_DON`** (không 403 — "không lộ đơn tồn tại", phiếu F3 của KH-MUA-1). Xem câu hỏi Q2 |

Giỏ App không có gift card (grep `gift` trong `donApp.js`, `routes/kh/index.js`: 0 chỗ) — chỉ món / thẻ / nạp. Ca "gift card" của A1 = không có đường vào.

## 2. Phương án

### A1 — `qua_chao_mung_dung_duoc` ở báo giá
Số = phần quà `ghiVi` sẽ trừ khi chốt khoản `purchase` = `giu` của phiên. Ví App chỉ một (không mẹ).
Công thức: `donKhongDungQua(don) ? 0 : min(quaConHan ? qua : 0, min(max(0, khaDungVi(phone)), tong))`.

- **Phương án A (đề xuất)** — một quy tắc một hàm: thêm hàm thuần `quaKhiTru(quaVi, soTru)` (= `Math.min(quaVi, soTru)`, ≥ 0) vào `viKhach.js`;
  `ghiVi` gọi nó thay biểu thức `Math.min(quaVi, -soTien)` (**1 dòng ở `server/routes/wallets.js` — NGOÀI Phạm vi**, xem Q1); `donApp.js` thêm
  `quaDungDuoc(khach, don, tong)` gọi `khaDungVi` + `quaCuaKhach` + `donKhongDungQua` + `quaKhiTru`. ~4 dòng viKhach + 1 dòng wallets + ~8 dòng donApp.
  Rủi ro: chạm đường trừ ví (thay biểu thức bằng hàm cùng giá trị) — mọi bài VI-QUA-1 / NAP-1 / P26b canh; đột biến đổi `quaKhiTru` phải làm đỏ CẢ
  bài cũ lẫn bài mới.
- **Phương án B (trong Phạm vi)** — `donApp.js` viết `Math.min(...)` tại chỗ, dùng lại `khaDungVi`, `quaCuaKhach`, `donKhongDungQua`; sự bằng nhau
  với `ghiVi` khoá bằng bài thử "báo giá = `qua_amount` đơn thật" (ca biên). ~8 dòng donApp, 0 dòng ngoài phạm vi. Rủi ro: `ghiVi` đổi luật trừ sau
  này thì báo giá lệch — chỉ bài thử bắt.

Chọn: **A nếu chat thêm `server/routes/wallets.js` vào Phạm vi** (phiếu ghi "không chép công thức"); không thì B. Không giữ chỗ, không ghi gì
(chỉ đọc; `quaCuaKhach` đọc thẳng `pos_wallets`, KHÔNG gọi `chotQuaHetHanVi` — đường ghi).
Đặt trong `baoGia` → trường có ở `/gio/bao-gia`, ở `bao_gia` của `GIA_DA_DOI` (cùng một đối tượng — thu_KHMUA1 P5 so khoá theo báo giá sống).

### A2 — `tra_qua_chao_mung`
- `traDon`: `SELECT status, qua_amount` (đang đọc `status`) → `tra_qua_chao_mung: Number(o?.qua_amount || 0)`. Đơn chưa có đơn thật (QR chờ) → 0. 1–2 dòng.
- `chiTietDon`: thêm `tra_qua_chao_mung: r.loai ? Number(ext?.o?.qua_amount || 0) : 0` vào đối tượng trả. 1 dòng. Đơn cũ `qua_amount` NULL → 0.
  Đơn huỷ: cột không đổi khi huỷ (orders.js huỷ không ghi `qua_amount` — grep lại lúc làm) → giữ số đã trừ.
- Phương án B (đặt ở `tomDon` → cả `GET /don`) bị loại: phiếu chỉ hẹn `POST /don` + `GET /don/:ma`; thêm vào danh sách là ngoài nghiệm thu.

### A3 — `HOP_DONG_API_KH.md`
`PHIEN_BAN: 35`, bảng cửa (3 dòng: bao-gia, POST /don, GET /don/:ma), khối JSON canh (`tra` của 3 cửa), "Ghi chú v35", nhật ký cuối. Thêm
`server/utils/viKhach.js` (nếu A) vào dòng 7 danh sách file nếu thu_HOPDONG_KH đòi.

## 3. Bài thử `cong_cu/thu_VIQUA2.js` (khuôn thu_VIQUA1 / thu_KHMUA1: database thật + libsql trên kho tạm, gọi HTTP `/api/kh`)
Đăng ký trong `kiem_tra_truoc_khi_giao.js` (một dòng `chayBaiThat`, cạnh thu_VIQUA1). Tiền so SỐ TÍNH TAY.

| Ca | Nghiệm thu | Nội dung |
|---|---|---|
| B1 | A1 | khách không ví / quà 0 → `qua_chao_mung_dung_duoc === 0` (có trường, số nguyên) |
| B2 | A1 | quà 30.000 còn hạn, nạp đủ, giỏ 45.000 → 30.000 |
| B3–B5 | A1 + A4 biên | giỏ T: quà T−1 → T−1 · quà T → T · quà T+1 → T (mỗi ca đặt `vi` rồi so B6) |
| B6 | A4 | mỗi ca B2–B5: đặt `POST /don cach_tra vi` → `pos_orders.qua_amount` = số báo giá = `tra_qua_chao_mung` POST = GET /don/:ma |
| B7 | A1 | quà hết hạn (đúng mốc hạn = hết) → 0 |
| B8 | A1 | giỏ chỉ thẻ → 0; giỏ chỉ nạp → 0 (khách có quà) |
| B9 | A1 | ví ít hơn tổng (chỉ quà 20.000, giỏ 45.000) → 20.000 (= phần ví `vi_qr` sẽ giữ); phần ví đang giữ cho phiên khác → bớt đúng phần đó |
| B10 | A1 | báo giá không ghi: đếm `pos_wallets`, `pos_balance_transactions`, `pos_phien_thanh_toan` trước = sau, ví (balance, qua) không đổi |
| B11 | A2 | đơn `qr` (không ví) / đơn không quà → `tra_qua_chao_mung === 0`; đơn quầy cũ `qua_amount` NULL → 0 |
| B12 | A2 | huỷ đơn đã trả bằng quà → GET /don/:ma vẫn = số đã trừ, `tien_trinh` da_huy |
| B13 | A4 | hai đơn liên tiếp cùng khách (đơn 1 lấy một phần quà) → báo giá đơn 2 = quà còn lại = `qua_amount` đơn 2; tổng hai đơn ≤ quà gốc |
| B14 | A4 | khách A GET /don/:ma của B → 404 `KHONG_THAY_DON`, thân không có `tra_qua_chao_mung` (xem Q2) |

Đột biến (`viec/VI-QUA-2/dot_bien.py`, chạy được từng tên, có đối chứng): `BV-baoGiaKhongTruong` · `VS-baoGiaLayCaQua` (bỏ `min` với tổng / khả dụng)
· `VS-baoGiaQuaHetHanVanTinh` · `VS-baoGiaBoKhongDungQua` · `VS-baoGiaBoDangGiu` (khaDung không trừ đang giữ) · `BV-traDonKhongQua` · `BV-chiTietKhongQua`
· `VS-chiTietLayGiuVi` (lấy `giu_vi` thay `qua_amount`) · (A) `VS-quaKhiTruCongMot`.

## 4. Đường song song (K4) và luồng hợp lệ (K5)
- Mọi chỗ dựng `bao`: chỉ `baoGia` (grep `bao:` donApp.js). `GIA_DA_DOI` trả `moi.bao` / `kq.bao` → có trường mới, cùng khoá.
- Mọi chỗ trả đơn App: `traDon` (cả nhánh `trung` — gửi lại cùng khoá), `chiTietDon`, `dsDon` (không thêm — ngoài nghiệm thu), `huyDon` (trả `ma_don, tien_trinh`, không thêm).
- Phải KHÔNG bị chặn / KHÔNG đổi: đặt `vi`, `vi_qr`, `qr` như cũ (tổng, trừ ví, điểm) — các bài KH-MUA-1, VI-QUA-1, KH-NAP-1, KH-THE-1 chạy nguyên; báo giá không quà, không token khách khác.
- Không đổi thứ tự / cách trừ ví (phương án A chỉ thay biểu thức bằng hàm cùng giá trị).

## 5. Câu hỏi cho chat duyệt
- **Q1** Thêm `server/routes/wallets.js` vào Phạm vi (1 dòng, để `ghiVi` và báo giá dùng chung `quaKhiTru`)? Đề xuất: **có**. Không thì làm phương án B.
- **Q2** Nghiệm thu A4 ghi "khách A không đọc đơn khách B (403)" — code hiện trả **404 `KHONG_THAY_DON`** có chủ ý (`routes/kh/index.js:364`, hợp đồng :461).
  Đề xuất: giữ 404, bài thử kiểm 404 + không lộ trường.
- **Q3** `qua_chao_mung_dung_duoc` khi ví không đủ trả cả đơn: trả phần quà mà `vi_qr` sẽ giữ (min với khả dụng) — `vi` sẽ báo `SO_DU_KHONG_DU`. Đề xuất: đúng như vậy, ghi rõ ở Ghi chú v35.

## 5b. Bổ sung sau soát kế hoạch (agent phụ chỉ đọc)
- Thêm ca: **B15** giỏ trộn món + thẻ (hoặc món + nạp) → 0 (`donKhongDungQua` áp cả đơn, viKhach.js:56). **B16** (A3) `thu_HOPDONG_KH.js` xanh với 3 trường mới
  trong khối JSON canh; **B17** (A2 hoàn) đơn trả bằng quà được duyệt hoàn (refunds.js) → `tra_qua_chao_mung` không đổi (cột chỉ ghi lúc tạo — grep
  `qua_amount` trong orders.js: chỉ :1097/:1112 INSERT, không UPDATE). Cổng: `npm test`, `--day-du`, `node tu_chay/cong.js chay` ghi ở trang_thai.md.
- Một `luc = getNow()` cho cả `quaCuaKhach` và `khaDungVi` trong một lần báo giá (biên hạn không lệch giữa hai lần đọc).
- Ghi chú v35 nói rõ: số báo giá là ẢNH CHỤP lúc báo — `vi_qr` trừ lúc QR về (≤ hạn phiên), quà hết hạn / phiên khác chốt trước thì số trừ thật
  nhỏ hơn; `POST /don` với `vi_qr` chưa có đơn thật → `tra_qua_chao_mung` 0, đọc lại `GET /don/:ma` sau khi trả.
- **Q4** `GET /don/:ma` cũng trả đơn QUẦY (mã bill); `qua_amount` đơn quầy gộp cả quà của ví MẸ (orders.js:1051-1066, nang_cap/061:5). Đề xuất: trả
  đúng cột như phiếu ghi (A2 "= `pos_orders.qua_amount`"), ghi Phát hiện — App là khách chính chủ, đơn quầy có ví mẹ hiếm; nếu chat muốn chỉ phần ví
  khách thì cần đọc sổ `pos_balance_transactions` (cột `qua`, theo SĐT khách) thay cột — thêm ~3 dòng.

## 6. Ngân sách
A: ~16 dòng code (viKhach 4, wallets 1, donApp ~11) + ~170 dòng thử + ~10 dòng hợp đồng. B: ~14 dòng code. Trong ~60 + ~150 (thử có thể vượt ~20 dòng vì ca biên ×3 phải đặt đơn thật).
