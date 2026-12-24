# KHOP-TIEN-2 — Kế hoạch (CHỜ DUYỆT)

## 0. Lời thường — việc này là gì, bạn cần làm gì

**Việc là gì.** Bộ kiểm "một số tiền mọi nơi" (KHOP-TIEN-1) đang đọc số theo kiểu "nhặt từng trường mình nhớ ra". Bốn lần soát, lần nào cũng lộ thêm vài
con số màn hình / tờ in / App vẽ mà bộ kiểm chưa đọc. Phiếu này đổi cách làm: **mỗi nơi có MỘT danh sách tất cả các trường** của câu trả lời; trường nào
cũng phải được **so với trọng tài** hoặc ghi rõ **"bỏ có chủ ý: lý do"**. Máy chủ thêm một trường mới mà chưa ai xếp → bộ kiểm báo HỎNG ngay, không còn
"xanh oan".

**Đã làm ở lượt này:** chỉ đọc code + chạy một script nháp (chỉ đọc, trên kho tạm) để **đếm thật** các trường số của 17 câu trả lời: 326 trường / dòng tờ in.
Ngoài 10 trường người soát đã nêu, còn **khoảng 60 trường số khác chưa ai đọc** (mục 2). Một agent chỉ đọc đã soát kế hoạch, bắt 9 lỗi nặng (vd hai trường
mình tưởng là "giảm tay" thật ra là tham số của mã → sẽ báo oan mọi đơn có mã) — đã sửa hết, ghi ở mục 12. Chưa sửa code nào.

**Bạn cần làm:** trả lời 3 câu ở mục 11. Mình đã có đề xuất, bạn chỉ cần "đồng ý" hoặc chọn khác. Câu chính:

> **Chia làm 3 đợt** (phần còn lại của KHOP-TIEN-1 ước ~2.100 dòng, cộng danh sách trắng ~1.000 dòng — vượt ngưỡng ~2.000 dòng phiếu đặt):
> - **KHOP-TIEN-2a (phiếu này, làm ngay khi bạn duyệt):** danh sách trắng cho mọi nơi đang đọc + 7 đột biến người soát dựng + 10 trường C6 + sửa L4.
> - **KHOP-TIEN-2b:** đơn bán thường còn thiếu + nơi đọc còn thiếu ở quầy và App (giỏ, thu tiền, màn khách, in lại / liên 2, lịch sử, menu / ví / điểm App…).
> - **KHOP-TIEN-2c:** thao tác sau bán + loại đơn đặc biệt (nạp, gift, thẻ, sàn, hai hộ, đền, làm lại, hoàn cũ, xoá, huỷ gói, két đơn thử) + báo cáo / Đối soát đầy đủ.

C1 (làm tròn số giảm hay giá) và C5 (điểm dự kiến trừ quà) chưa có câu trả lời → trọng tài giữ nguyên như hiện tại (phiếu mục 3).

## 1. Phạm vi file của đợt 2a (đúng mục `## Phạm vi`)

| File | Việc | Ước dòng |
|---|---|---|
| `cong_cu/khop/danh_sach_trang.js` (MỚI) | danh sách trắng 25 nơi (mục 3–4) + hàm quét câu trả lời thô + hàm đọc theo danh sách + sinh `batBuoc` từ danh sách | ~420 |
| `cong_cu/khop/doc_noi.js` | thay phần "nhặt tay" bằng đọc theo danh sách; GIỮ tên và dạng xuất `tuTo`, `diemTo`, `batBuoc`, `soTien`, `taoDoc` và câu "(doc_noi.js batBuoc)" mà `thu_KHOPTIEN1.js:167-207` gọi | −110 / +80 |
| `cong_cu/khop/so.js` | L4 (`canCo` ném khi tên lạ), tên đại lượng mới, số mong mới (mục 5) — tham số `truoc` mặc định, không đổi dạng lời gọi cũ | +45 |
| `cong_cu/khop/chay.js`, `don_co_dinh.js` | đưa `truoc` vào số mong; câu trả lời của thao tác sau bán đi qua danh sách; thêm đơn **D25b** (App trả hết bằng ví, có quà) | +40 |
| `cong_cu/thu_KHOPTIEN2.js` (MỚI) | bài thử (mục 7) — ĐỎ trên gốc vì chưa có `danh_sach_trang.js` | ~300 |
| `kiem_tra_truoc_khi_giao.js` | CHỈ THÊM 1 dòng `chayBaiThat('cong_cu/thu_KHOPTIEN2.js', MT_SACH)` cạnh dòng KHOP-TIEN-1 (dòng 1146) | +1 |
| `viec/KHOP-TIEN-2/dot_bien.py` | đột biến mới (mục 6) + chạy lại 103 đột biến KHOP-TIEN-1 làm hồi quy | ~250 |
| **Tổng 2a** | | **~1.000** |

KHÔNG đụng: `server/`, `client/src/`, `tu_chay/`, `cong_cu/gia_lap/**`, `cong_cu/thu_KHOPTIEN1.js`. Bài cũ phải vẫn **106 đạt** sau khi viết lại phần đọc — đó là
một phép hồi quy, chạy ở bước 6 (nếu buộc phải đổi bài cũ thì dừng hỏi xin mục "Bài thử cũ sửa", không tự sửa).

## 2. Kiểm kê thật (script nháp, kho tạm, 9 đơn cố định × 2 kênh) — trường số CHƯA đọc hôm nay

Chỉ liệt kê phần CHƯA đọc mà đáng so (mã / số lượng / giờ sẽ ghi "bỏ có chủ ý"). Kiểm kê chỉ thấy lá CÓ SỐ ở 9 đơn đó — cột null, khối chỉ có ở đơn
khác (nạp, gift, mã nhận điểm…) không hiện; vì vậy bộ quét thật xếp **MỌI lá** (mục 3.1), và danh sách đủ được lập từ CODE máy chủ, không chỉ từ kiểm kê.

| Nơi (câu trả lời thô) | Số trường | Chưa đọc — đáng so |
|---|---|---|
| giỏ quầy (`POST /orders/tinh-thu`) | 22 | `dot[].so_tien` (**N1**), `giam_voucher` (ô tổng) |
| phiên thu (`POST /thanh-toan/phien`) | 6 + chuỗi QR | chuỗi QR mang số tiền (thẻ 54, `vietQr.js:23`) |
| **trả lời chốt** (`/chot`, `/xac-nhan-tay`) + trả lời `POST /orders` thẳng | 31 | **cả nơi**: `order.total`, `so_du_vi_sau`, `balance_after`, `lam_tron`, các cột giảm (`orders.js:1536-1561`), `order.dot[]` (`:1540`), `order.vouchers[]`, khối mã nhận điểm (`:1563-1575`), `nap.*` |
| màn khách đang thu | 11 | `giam[].tien` (C2 H5), `mon[].thanh_tien` |
| màn khách cảm ơn | 5 | — |
| đơn đã ghi (`GET /orders/:id`) | 41 | `discount`, `discount_value`, `debt_amount`, `giam_mon_thuong`, `san_tra`, `items[].total_price` |
| hoá đơn máy chủ (`GET /hoa-don/:id`) | 38 | `diem.truoc` `diem.hien_co` `diem.doi_qua`, `tien.gia_goc` `tien.dot[]` `tien.giam_ma` `tien.vouchers[]` `tien.phi_giao` `tien.giam_ship`, `giao.giam_aha`, `ma_nhan_diem.*`, `lam_tron.thanh_toan` `.so_du_vi_sau`, `mon[].gia_goc` `gia_hang` `thanh_tien_goc` |
| **cây tờ in** (`dungHoaDon` — cột của dòng món) | 11 | `mon[].tien_goc`, `chu_giam`, `gia_goc`, `gia_hang` (`client/src/utils/hoaDon.js:333-335`) |
| tờ in quầy (dòng theo khoá) | 25 khoá | `diem_truoc`, `diem_co` (**N2**) |
| báo cáo ngày (hiệu sau − trước) | 49 | `completed/total/cancelled_orders`, `san_revenue`, `total_discount`, `total_shipping`, `orders_with_discount_code`, `hoan_tra.tong`, `doanh_thu_thuan`, dòng của chính đơn trong `orders[]` |
| sổ ví (hiệu) | 10 | `kha_dung`, `qua`, `thuong`, `dang_giu`, `total_spent`, `total_topup` |
| sổ điểm (hiệu) | 7 | `history[]` dòng của đơn |
| báo giá App | 13 | `qua_chao_mung_dung_duoc` (**N3**), `dong[].thanh_tien` `don_gia` + topping |
| đặt đơn App | 5 + `qr.chuoi` | `tra_qua_chao_mung` (**N3**), chuỗi QR (`donApp.js:96`) |
| danh sách đơn App (`GET /don`) | 9 | `giam` `tra[]` `da_tra` `giao.phi` (**N3**), `tien_ve_da_cong_vi` |
| chi tiết đơn App (`GET /don/:ma`) | 20 | như danh sách + `tra_qua_chao_mung` |
| bill trong App (dòng theo `loai` + cột `gach`) | 23 loại | `diem_truoc`, `diem_co` (**N2**), cột `gach` (giá gạch) |

Mười trường C6 của phiếu (người soát đếm 10, mình tách ra 11): `dot[]` giỏ · điểm trước + hiện có × (tờ in, bill App) · quà báo giá · quà đặt đơn ·
`giam` · `tra[]` · `da_tra` · `giao.phi`. Làm đủ cả 11.

**Hệ quả phải nói trước:** đọc thêm ~60 trường thì tầng nhanh gần như chắc sẽ hiện **thêm dòng lệch** (vd cột giảm / tiền dòng theo P3, P4, P16 đã biết).
Mỗi dòng mới xếp vào đúng một Phát hiện có căn cứ (P-số cũ hoặc mới, kèm file:dòng máy chủ đọc trong lượt + số tính tay) hoặc câu hỏi đang mở (C1/C5).
Dòng không xếp được → coi là lỗi của bộ kiểm (số mong sai), truy trước — KHÔNG ghi là lỗi máy chủ khi chưa tính tay (K8, bài học NGUYÊN TẮC 6–7 của
KHOP-TIEN-1). KHÔNG nới phép nào.

## 3. Cách khai báo — phương án A / B

| | A — danh sách riêng + canh "đã đọc" | B — danh sách CHÍNH LÀ bộ đọc |
|---|---|---|
| Cách | giữ `docDon` nhặt tay; thêm bảng trường; Proxy ghi lại trường nào đã bị truy cập | mỗi dòng: `đường → đại lượng` hoặc `bỏ(lý do)`; số của nơi dựng THẲNG từ danh sách; `batBuoc` sinh từ chính danh sách |
| "Gỡ trường đang so" | Proxy vẫn thấy "đã truy cập" nếu trường chỉ dùng để dò (đúng lỗ N2) → **xanh oan** | gỡ dòng = trường "chưa xếp" → HỎNG |
| Chỗ khai | hai (bảng + `batBuoc` + code nhặt) | MỘT (bảng; `batBuoc` sinh ra — giữ hàm cho bài cũ) |
| Dòng | ~+450 | ~+420 bảng / đọc, −110 code nhặt tay |

**Chọn B** — ít dòng hơn, một chỗ khai, và là cách duy nhất đóng được lỗ "dùng để dò nhưng không so".

### 3.1 Quy ước danh sách trắng (`danh_sach_trang.js`)
- **Một nơi = một bảng** `{ '<đường>': <cách xếp> }`. Đường: `a.b`, `a[].b` (mọi phần tử), `a[loai=x].b` (mảng có **trường phân biệt** khai sẵn cho mảng đó:
  `thanh_toan`→`loai`, `giam`→`loai`, `vouchers`→`ship`, `tra`→`cach`, `orders`/`history` → id đơn đang xét). Giá trị phân biệt mới chưa có trong bảng → "chưa xếp".
- **Cách xếp — mỗi đường trỏ tới ĐÚNG MỘT đại lượng, KHÔNG cộng ngầm:**
  - `'giam_hang'` — so với trọng tài; `'giam_hang?'` / `'vi_sau?tien_le_vi'` — cú pháp bắt buộc / có điều kiện hiện có của `batBuoc` (`so.js canCo`), khai NGAY trên dòng.
    Hai trường cùng nghĩa trong một câu trả lời (vd `discount` và `discount_amount` của đơn đã ghi; `balance` và `kha_dung` của sổ ví) → **hai tên đại lượng**,
    cùng số mong — không bao giờ cộng chồng.
  - `ham('<đại lượng>', [trường…], fn)` — chỉ chỗ cần phép riêng: tiền mặt thu = `cash_amount + lam_tron`; tiền dòng = `(flash || tier || dot || unit) × quantity`;
    Σ giá × số lượng. Mỗi trường trong danh sách của `ham` PHẢI ảnh hưởng kết quả — canh bằng ca W10 (mục 7), không tin lời khai.
  - `bo('<lý do>')` — chỉ sáu lý do có tên: **mã / khoá**, **đếm**, **giờ / hạn**, **chữ**, **cờ đúng / sai**, **đầu vào bộ kiểm tự gửi**; lý do khác → NÉM lúc nạp.
  - `cho('2b' | '2c', '<việc>')` — trường thuộc phần đợt sau mới dựng: **có giá trị khác 0 / rỗng / null thì HỎNG** ("trường chờ đợt sau mà có số"),
    không im lặng.
- **Quét MỌI lá** (số, chuỗi, đúng / sai, null) theo đường — không chỉ lá kiểu số, không dò mẫu chuỗi. Chuỗi / cờ phần lớn là `bo('chữ' | 'cờ')`, nhưng phải
  được xếp từng cái. Chuỗi QR (`phien.qr`, `dat.qr.chuoi`) → `cho('2b', 'H3: giải thẻ 54 so với còn phải trả')` + ghi CHƯA KIỂM.
- **Tờ in / bill App:** xếp theo **khoá dòng** (`khoa` / `loai`) VÀ theo **cột** của dòng (cây `dungHoaDon`: `mon[].tien_goc`, `chu_giam`, `gia_goc`, `gia_hang`;
  bill App: `phai`, `gach`, `trai`). Khoá lấy đủ từ code `client/src/utils/hoaDon.js` (dòng tiền, mục điểm, chân `cam_on` `chinh_sach` `ghi_chu` :308-310) và
  `server/utils/dongHoaDon.js` — KHÔNG lấy khoá MẪU xem trước (`hoan`, `huy`, `in_lai` ở `hoaDon.js:420-426`).
- **Nơi cộng dồn** (báo cáo, ví, điểm): bảng áp lên **hiệu sau − trước** từng đường; null ở một phía = 0 (như `chup` hôm nay, `doc_noi.js:94`); khối chỉ có
  ở "sau" → "trước" coi là 0; mảng theo đơn (`orders[]`, `history[]`) lọc đúng đơn đang xét, không lấy hiệu.
- **Câu hỏng cố định:** `✗ D05 quầy · Trường chưa xếp · hoá đơn máy chủ: tien.giam_moi (danh_sach_trang.js)`. Đại lượng không có trong `TEN` → NÉM lúc nạp.
- `status` (mã HTTP do hàm gọi gắn vào) ghi `bo('đầu vào bộ kiểm')` — khai tường minh, không lọc ngầm.

### 3.2 Tên 25 nơi (W8 so BẰNG đúng danh sách này)
Đơn quầy / App: `giỏ quầy` · `phiên thu` · `trả lời chốt` · `trả lời tạo đơn thẳng` · `màn khách đang thu` · `màn khách cảm ơn` · `đơn đã ghi` · `hoá đơn máy chủ` ·
`cây tờ in` · `tờ in quầy` · `báo cáo ngày` · `sổ ví` · `sổ điểm` · `báo giá App` · `đặt đơn App` · `danh sách đơn App` · `chi tiết đơn App` · `bill trong App`.
Thao tác sau bán / đơn tự chạy: `trả lời huỷ` · `trả lời hoàn` · `trả lời đổi cách trả` · `đơn sau đổi cách trả` · `trả lời nhập mã bill` · `trả lời thu nợ` ·
`trả lời bị từ chối` (`status`, `code`, `error` — lần chốt thứ hai bị chặn ở D30, lần gửi thứ hai 503 ở D31).

## 4. Danh sách trắng ban đầu — đại lượng mỗi nơi so (rút gọn; bản đủ nằm trong file, mỗi dòng "bỏ" có lý do)

- **giỏ quầy:** tam_tinh, giam_gv, giam_hang, giam_ma, giam_voucher (ô tổng `giam_voucher`) và giam_voucher_dong (`ham`: Σ `vouchers[ship=false].so_tien`),
  giam_dot (ô) và giam_dot_dong (`ham`: Σ `dot[].so_tien` — N1), giam_ship, giam_aha, phi_khach, tong, diem, tien_mon (`ham` trên `items[]`).
  Bỏ: `product_id` `quantity` `cha` `so_phan` (mã / đếm), `ma_aha_id` (mã), chữ (`cach`, `cau_ghi`, `ma_loi*`, `ten_dot`…), `vouchers_xet[]` (chữ / cờ).
- **phiên thu:** như hôm nay; `qr` → `cho('2b')`.
- **trả lời chốt** (MỚI; cả `trả lời tạo đơn thẳng` cùng bảng): đọc NGHĨA từng cột ở `orders.js:1536-1575` — `discount_amount` ở đây là **giảm mã + ô mã**
  (`:1543`), KHÔNG phải tổng giảm như ở `GET /orders/:id` (`:1243`) → không chép bảng của đơn đã ghi. tong, tam_tinh, giam_gv, giam_hang, giam_dot, giam_dot_dong
  (`order.dot[]`), giam_ma (`discount_amount`), giam_tong (`discount`), ma_gia_tri (`discount_value` = tham số của mã, `:1243`/`:1536` — so với mã bộ kiểm TỰ
  cài, 0 khi không mã), giam_voucher (`order.vouchers[]`), no (`debt_amount`, mong 0), lam_tron, vi_sau_le (`so_du_vi_sau?tien_le_vi` — chỉ có khi tiền lẻ vào
  ví, `:1140`/`:1267`), vi_sau_tk (`balance_after` — 0 khi đơn không động tới ví, `:1011`; số mong theo đúng điều kiện đó, đọc lại lúc làm), tien_mon; khối
  mã nhận điểm (`:1563-1575`) → diem_ma / tien_thua; `nap.*` → `cho('2c')`. Bỏ: `khach_dua` (đầu vào), `so_gift_card` (đếm), mã, chữ.
- **màn khách đang thu:** như hôm nay + giam_man (`ham`: Σ `giam[].tien`; số mong theo đúng thành phần `manKhach.js:192-203` vẽ: có voucher ship, KHÔNG có mã
  Ahamove — đọc lại lúc làm, ghi file:dòng) + tien_mon (`mon[].thanh_tien`, nghĩa đọc ở `manKhach.js`). Bỏ: `con_giay` (giờ), `so_luong` (đếm), `giam[].ten` (chữ).
- **đơn đã ghi:** như hôm nay + giam_tong_cu (`discount` — cùng số mong với giam_tong `discount_amount`, `:1242-1243`), ma_gia_tri (`discount_value`), no,
  `giam_mon_thuong` (nghĩa đọc ở `orders.js` lúc làm), san_tra `cho('2c')`, tam_tinh_dong (`ham`: Σ `items[].total_price` — nghĩa đọc lúc làm). Bỏ: id, `ho_id`
  (`cho('2c')` hộ), `cash_received` (đầu vào), `tien_hang_diem` (xem Q3).
- **đơn sau đổi cách trả** (D35): bảng riêng — cột tiền theo số mong của thao tác (tiền mặt = tổng, CK = 0), không dùng số mong của đơn thường.
- **hoá đơn máy chủ:** như hôm nay + tam_tinh (`tien.gia_goc`), giam_dot_dong (`tien.dot[]`), giam_ma, giam_voucher (`tien.vouchers[ship=false]`), phi_goc,
  giam_ship, giam_aha (`giao.giam_aha`), **diem_truoc**, **diem_co**, diem_doi_qua (0), diem_ma / tien_thua (`ma_nhan_diem`), thanh_toan / vi_sau_le
  (`lam_tron.*`), tam_tinh_ly (`ham`: Σ `mon[].gia_goc × so_luong`), tam_tinh_dong (`ham`: Σ `thanh_tien_goc`). Bỏ / chờ: `so_lan_in` `cho('2b')`, `han_gio*`
  (giờ), `khach.phan_tram` (so với % hạng của dữ liệu mẫu nếu suy được, không thì `bo` + CHƯA KIỂM).
- **cây tờ in:** `mon[].tien` (tien_mon, có sẵn), `mon[].tien_goc` → tam_tinh_dong (`ham`), `gia_goc × sl` → tam_tinh_ly (`ham`), `gia_hang`, `chu_giam` → đọc
  nghĩa ở `client/src/utils/hoaDon.js:333-335` lúc làm (giá sau hạng một ly → so được qua Σ × sl).
- **tờ in quầy:** như hôm nay + **diem_truoc**, **diem_co** (N2). Khoá chữ (`tieu_de_tt`, `tieu_de_diem`, `ma_gd`, `cam_on`, `chinh_sach`, `ghi_chu`) → bỏ.
  Khoá có trong code mà tầng nhanh chưa gặp (`ma_ahamove`, `tu_tk_me`, `giam_quan`, `san`…) → có đại lượng thì đọc, thuộc đơn chưa dựng thì `cho`.
- **báo cáo ngày** (hiệu): như hôm nay + so_don_xong (`completed_orders` 1), so_don_tat (`total_orders` 1), so_don_huy (`cancelled_orders` 0), san 0,
  giam_tong (`total_discount`), phi_khach (`total_shipping`), co_ma (`orders_with_discount_code` 1 / 0), hoan_tra 0, doanh_thu_thuan (nghĩa đọc ở `reports.js`)
  + **dòng của đơn** trong `orders[]` (cột như đơn đã ghi — cùng nghĩa vì cùng `SELECT o.*`, `reports.js:87-92`). `top_products[]`, `package_stats`,
  `balance_stats` → `cho('2c')` (H12 của 2c) — mỗi đơn thường phải ra hiệu 0 ở `package_stats` / `balance_stats`, `top_products` lọc theo món thì `cho`.
- **sổ ví** (hiệu): vi_doi (`balance`), kha_dung_doi (`kha_dung`, cùng số mong), qua_doi (−qua_dung), thuong 0, dang_giu 0, `total_spent` / `total_topup`
  (nghĩa đọc ở `wallets.js`).
- **sổ điểm** (hiệu): diem (`points`) + diem_dong (`history[đơn].points`).
- **báo giá App:** như hôm nay + **qua_dung_duoc** (N3) + tam_tinh_dong (`ham`: Σ `dong[].thanh_tien` + topping) + tam_tinh_ly (`ham`: Σ `don_gia × so_luong`).
  `vouchers_xet[]`, `voucher_loi[]` → chữ / cờ.
- **đặt đơn App:** như hôm nay + **qua_dat** (`tra_qua_chao_mung`); `qr.chuoi` → `cho('2b')`.
- **danh sách / chi tiết đơn App:** như hôm nay + giam_tong (`giam` = `tinhGiam`, `hoaDon.js:112-117`: hạng + Giờ vàng + đợt + mã / voucher món — KHÔNG gồm phí
  giao; lời gọi `donApp.js:493`), **da_tra**, trả theo cách (`tra[cach=…]`), phi_khach (`giao.phi`), tien_ve_vi_app 0 (`tien_ve_da_cong_vi`), qua_dat (chi tiết).
  `hoan_*` (chỉ đơn huỷ) → `cho('2c')`.
- **bill trong App:** như hôm nay + **diem_truoc**, **diem_co** (N2), cột `gach` (giá gạch của dòng món → tam_tinh_dong qua `ham`, đọc nghĩa lúc làm); khoá chữ bỏ.
- **Thao tác sau bán:** mỗi câu trả lời (huỷ, hoàn, đổi cách trả, nhập mã bill, thu nợ, bị từ chối) một bảng nhỏ; D43 đọc `GET /orders/:id`, `/hoa-don/:id` bằng
  CÙNG bảng của đơn thường với trọng tài của D43 (cột `debt_amount` ≠ 0 trước khi thu là số mong của D43, không phải "mong 0").

## 5. Đại lượng / số mong mới (`so.js mong`) — trọng tài không hỏi máy chủ

| Đại lượng | Số mong | Nguồn / giới hạn |
|---|---|---|
| diem_truoc | `truoc.diem` (ảnh chụp của bộ kiểm) + điểm đổi quà trong đơn (0) | `hoaDon.js:68` `truoc + doi`. **Giới hạn:** `hoaDon.js:62-66` bỏ điểm hết hạn và tính theo `created_at ≤` — khách mẫu không có điểm hết hạn; CHƯA KIỂM, chuyển 2c |
| diem_co | `truoc.diem + tt.diem` | `hoaDon.js:68` `truoc + cong` |
| vi_sau_le | `truoc.vi + vi_doi` khi tiền lẻ vào ví | `orders.js:1140`, `:1267` |
| vi_sau_tk | có trừ ví → `truoc.vi + vi_doi`; không → 0 | `orders.js:1011` (đọc lại lúc làm) |
| ma_gia_tri | `gia_tri` của mã bộ kiểm tự cài (`dung.js:76-84`); không mã → 0 | `orders.js:1243` |
| qua_dung_duoc | `min(qua, min(kha_dung, tong))` (`kha_dung` đã gồm quà — `dung.js:63`) | `donApp.js:267-271 quaDungDuoc` |
| qua_dat | trọng tài `con_lai == 0` (ví đủ — đúng lúc `datApp` đổi `vi_qr`→`vi`, `dat.js:86-88`) → `qua_dung`; còn phải QR → 0 (**CHÉP TỪ CODE**, `donApp.js:348` "chưa có đơn thật → 0" — ghi rõ tại hàm) | |
| giam_man | `giam_tong + giam_ship` (theo `manKhach.js:192-203`, đọc lại lúc làm) | |
| giam_tong_cu, kha_dung_doi, giam_dot_dong, giam_voucher_dong, tam_tinh_dong, tam_tinh_ly, diem_dong | bằng số mong của đại lượng gốc | hai trường cùng nghĩa — so riêng |
| da_tra | `tong` (đơn đã thu đủ) | `donApp.js:541` |
| no, diem_doi_qua, tien_ve_vi_app, san, hoan_tra (đơn thường), so_don_huy | 0 | bỏ ghi nợ; đơn thường |
| so_don_xong, so_don_tat, co_ma | 1 / 1 / (1 nếu đơn có mã) | |

`mong(tt, giao, truoc = {})` — tham số mặc định, không đổi lời gọi cũ.

## 6. Đột biến (`viec/KHOP-TIEN-2/dot_bien.py`, cùng khuôn KHOP-TIEN-1: từng tên, đối chứng hai lần, BẮT = cặp mới đúng đại lượng)

Mỗi đột biến chỉ vi phạm đúng một phép (K3); neo chốt khi viết, `kiem_neo` đếm đúng số lần khớp.

| Đột biến | Chỗ đổi (bản sao) | Đơn · câu phải thấy |
|---|---|---|
| `VS-TINH-THU-DOT` | `orders.js:1104` `dot: tongTheoDot(orderItems)` → mỗi `so_tien` +1.000 — CHỈ cửa tinh-thu (hàm `dotGiam.js:141` còn dùng ở `orders.js:1540`, `hoaDon.js:145`; đổi ở hàm thì tờ in bắt sẵn, không chứng minh N1) | D10 quầy · giam_dot_dong · giỏ quầy |
| `VS-DIEM-TRUOC-TO-IN` / `VS-DIEM-CO-TO-IN` | `client/src/utils/hoaDon.js:289` / `:292` (dòng tờ in) | D05 quầy · Điểm trước / hiện có · tờ in quầy |
| `VS-DIEM-TRUOC-BILL-APP` / `VS-DIEM-CO-BILL-APP` | `server/utils/dongHoaDon.js` (dòng `diem_truoc` / `diem_co` của bill App — neo khi viết) | D05 App · bill trong App |
| `VS-DIEM-TRUOC-MAY-CHU` | `hoaDon.js:68` `truoc + doi + 1` — chứng minh JSON `/hoa-don` (bắt ở cả tờ in là đúng, mẫu BẮT ghi "hoá đơn máy chủ") | D05 quầy · hoá đơn máy chủ |
| `VS-APP-QUA-DUNG-DUOC` | `donApp.js:314` +1.000 | D25 App · báo giá App |
| `VS-APP-DAT-QUA` | `donApp.js:348` +1 | **D25b** App (trả hết bằng ví, có quà) · đặt đơn App |
| `VS-APP-CT-QUA` | `donApp.js:579` +1 | D25b App · chi tiết đơn App |
| `VS-APP-DS-GIAM` | `donApp.js:493` lời gọi `tinhGiam` (KHÔNG neo `giamCuaThan` `:466` — chỉ chạy cho đơn chưa có đơn thật; KHÔNG neo `hoaDon.js:112` — hoá đơn bắt trước) | D17 App · danh sách đơn App |
| `VS-APP-DS-TRA` | `donApp.js:491` `so_tien` của một cách lấy nhầm | D08 App · danh sách đơn App |
| `VS-APP-DA-TRA` | `donApp.js:541` `da_tra` +1.000 (bỏ "− no" thì đơn không nợ không đổi số → SỐNG oan, không dùng) | D08 App · danh sách đơn App |
| `VS-APP-GIAO-PHI` | `donApp.js:525-532 giaoChoApp` phí gốc thay phí khách trả | D34 App · chi tiết đơn App |
| `VS-SO-DU-SAU-LE` | `orders.js` `so_du_vi_sau` +1.000 (neo khi viết) | D03 quầy · trả lời chốt |
| `VS-BALANCE-AFTER` | `orders.js` `balance_after` +1.000 | D07 quầy · trả lời chốt |
| `VS-THEM-TRUONG-MOI-JSON` | MỘT đột biến ở bản sao máy chủ: mọi câu trả lời JSON thêm `x_moi: 1` | mẫu BẮT đòi **đủ** dòng "Trường chưa xếp" ở mọi nơi JSON của 3.2 có trong lượt chạy (gồm nơi đọc qua hiệu: báo cáo / ví / điểm) |
| `VS-THEM-KHOA-TO-IN` | `client/src/utils/hoaDon.js` thêm một dòng tiền khoá mới | Trường chưa xếp · tờ in quầy |
| `VS-THEM-COT-CAY-TO-IN` | `client/src/utils/hoaDon.js:334` dòng món thêm một cột số | Trường chưa xếp · cây tờ in |
| `VS-THEM-LOAI-THANH-TOAN` | `thanh_toan[]` THÊM một loại mới (0đ) — không đổi tên loại cũ (đổi tên thì vi phạm hai phép một lúc) | Trường chưa xếp · hoá đơn máy chủ: thanh_toan[loai=…] |
| BAI: `BV-TRANG-TAT` · `VS-TRANG-MANG-BO-PHAN-BIET` · `VS-TRANG-CHO-KHONG-SO` · `VS-TRANG-HAI-TRUONG-CONG-CHONG` · `VS-TRANG-HAM-BO-TRUONG` · `VS-TRANG-BO-LY-DO-LA` · `VS-KHAI-BAO-TEN-LA` (L4) | sửa `danh_sach_trang.js` / `so.js` | ca W1 · W4 · W5 · W6 · W10 · W11 · W3 |
| K5 gỡ vế (phải ĐỎ = luồng hợp lệ có thật đi qua): `VS-K5-HOI-THANH-BAT-BUOC` (đổi `ma_nhan_diem.*?` thành bắt buộc) · `VS-K5-NULL-KHONG-LA-0` (hiệu báo cáo không coi null = 0) | `danh_sach_trang.js` | D03 · Thiếu số; tầng nhanh · báo cáo ngày (đơn đầu ngày) |

Bảng "chỗ vá → đột biến" + mọi tên ghi vào `trang_thai.md` (cổng A17/A18).

**Hồi quy:** đợt 2a viết lại phần đọc → chạy lại 103 đột biến KHOP-TIEN-1 (nạp danh sách từ `viec/KHOP-TIEN-1/dot_bien.py` — file có `if __name__`, nạp được
bằng `importlib`; chỉ khai lại neo ở `doc_noi.js` / `so.js` / `chay.js` mà 2a đổi: hiện 1 + 10 + 3 neo). Phải BẮT ≥ 102 + chiều ngược ĐÚNG 1 như cũ — ít
hơn = 2a làm mất khả năng bắt, sửa trước khi báo xong.

## 7. Bài thử `cong_cu/thu_KHOPTIEN2.js` ↔ nghiệm thu (đếm 1–1)

Số ca CỐ ĐỊNH, viết tay trong bài (không sinh từ nội dung `danh_sach_trang.js` — K3 TU-CHAY-5). In qua `process.stdout.write` (khung giả lập tắt `console.log`
— `cong_cu/gia_lap/chay.js:183`, Phát hiện F2).

| Mục nghiệm thu của phiếu | Ca / bằng chứng |
|---|---|
| Thêm một trường số giả vào câu trả lời của **từng nơi** → HỎNG đúng câu | **W1** × 25 nơi (tên viết tay = 3.2) + **W1b** trường giả trong mảng (nơi có mảng) + `VS-THEM-TRUONG-MOI-JSON` (máy chủ thật, chứng minh `docDon` đưa câu trả lời THÔ vào bộ quét, kể cả nơi đọc qua hiệu) + `VS-THEM-KHOA-TO-IN`, `VS-THEM-COT-CAY-TO-IN` |
| Gỡ một trường đang đọc khỏi phần so → HỎNG | **W2** × 25 (mỗi nơi một trường chọn tay, gỡ khỏi bản sao bảng) + `BV-TRANG-TAT` |
| Danh sách khớp đúng tập nơi | **W8** tập tên nơi = BẰNG 25 tên ở 3.2 |
| L4 | **W3** `k?xx` và đại lượng lạ trong bảng → ném lỗi; `VS-KHAI-BAO-TEN-LA` |
| Trường phân biệt / `cho()` / hai trường cùng nghĩa / `bo` | **W4** loại thanh toán MỚI → HỎNG · **W5** `cho` có số 1 → HỎNG, 0 / null → qua · **W6** hai trường cùng nghĩa so RIÊNG (một trường lệch → đúng một dòng) · **W11** `bo` lý do lạ → ném |
| Lỗ "khai là đã đọc mà không so" (N2 qua `ham`) | **W10** lấy câu trả lời thô ghi lại của D05 / D25 / D34 (từ W7), cộng 1 vào TỪNG lá đã xếp đọc (trừ `bo` / `cho`) → số so ở nơi đó phải đổi; `VS-TRANG-HAM-BO-TRUONG` |
| Số mong mới | **W9** số tính tay: diem_truoc 120 / diem_co 120 + 8 = 128 · vi_sau_le · qua_dung_duoc (quà 20.000, khả dụng 50.000 gồm quà, tổng 45.000 → 20.000; quà 20.000, khả dụng 50.000, tổng 12.000 → 12.000) · qua_dat (ví đủ → quà đã dùng; còn QR → 0) · giam_man · ma_gia_tri |
| 7 + 11 trường C6 | bảng mục 6, mỗi trường một đột biến BẮT, có đối chứng |
| Tầng nhanh chỉ đỏ ở lệch thật đã xếp (P-số); ca K5 không báo oan | **W7** chạy thật `--chi D05,D25,D25b,D34` → 0 dòng "Trường chưa xếp / Chưa khai báo / **Thiếu số / Thiếu nơi**"; tầng nhanh 44 đơn + tầng đầy đủ 500 đơn hạt 7: mọi dòng mới xếp vào P-số / C1 / C5 |
| `git diff origin/main -- server/ client/src/` rỗng | lệnh, ghi vào báo cáo |
| Hồi quy | `thu_KHOPTIEN1.js` 106 đạt; 103 đột biến KHOP-TIEN-1 BẮT ≥ 102 |

**Luồng hợp lệ phải KHÔNG bị chặn (K5)** — mỗi luồng một đơn / ca, luồng có đột biến gỡ vế thì ghi tên:
- trường chỉ có ở một số đơn (`ma_nhan_diem` chỉ vãng lai, `so_du_vi_sau` chỉ khi lẻ vào ví, `giao` chỉ đơn giao, `dot[]` chỉ khi có đợt) — vắng không hỏng
  (D01, D03, D34, D10; `VS-K5-HOI-THANH-BAT-BUOC`); có thì phải đúng.
- mọi đơn có mã (D12–D16, D40): `discount_value` = tham số mã, so với mã tự cài — không báo oan.
- đơn đầu ngày: cột báo cáo null → 0 (`VS-K5-NULL-KHONG-LA-0`).
- đơn chặn đúng luật (D20, D42) không có câu trả lời đọc → không báo oan.
- `cho('2c')` ở đơn thường = 0 → qua (mọi đơn); dữ liệu cũ D43 qua cùng bảng với trọng tài của D43.
- hai người cùng bấm: D30 — lần chốt thành công qua bảng "trả lời chốt"; lần thứ hai **có thể** trả đơn đã ghi (qua bảng chốt) **hoặc** bị chặn (qua bảng
  "trả lời bị từ chối") — không đòi "cùng tổng"; D31 tương tự (503 hợp lệ, `donApp.js:358`). Phép "một đơn, ví trừ một lần" giữ như cũ.

**Đường song song phải canh (K4):** điểm trước / hiện có ở BA nơi (`/hoa-don` JSON, tờ in client, bill App máy chủ) — ba dòng bảng, ba đột biến riêng; danh
sách / chi tiết đơn App dùng chung `tomDon` → hai bảng; lối chốt quầy (`/chot`, `/xac-nhan-tay`, `POST /orders` thẳng; QR tiền về không có câu trả lời cho quầy
— ghi rõ); `tongTheoDot` trả `dot[]` ở BA cửa (`orders.js:1104` tinh-thu, `orders.js:1540` câu trả lời tạo / chốt đơn, `hoaDon.js:145`) — cả ba có trong bảng;
cùng tên khác nghĩa (`discount_amount` ở chốt = giảm mã, ở đơn đã ghi = tổng giảm) — hai bảng, không chép; đơn đọc lại sau thao tác (D35) — bảng riêng.
**Ngoài 2a (ghi CHƯA KIỂM):** số "còn X" ở màn xong là `soDuSauDon` phía client (`BanHang/tinh.js:40`, `BanHangMoi.jsx:366`) — không lấy từ trả lời chốt; chuyển 2b
(H3/H4).

## 8. Bảng tình huống lỗi (việc đụng tiền)

| Tình huống | Hậu quả nếu bộ kiểm không bắt | Bắt bằng |
|---|---|---|
| máy chủ thêm trường tiền mới / đổi tên trường | số mới sai thoải mái, bộ kiểm xanh | W1, `VS-THEM-TRUONG-MOI-JSON` |
| người sau gỡ một dòng đọc của bộ kiểm | lỗ âm thầm | W2, `BV-TRANG-TAT` |
| khai một trường trong `ham` mà hàm không dùng | "đã xếp" mà không ai so (lỗ N2) | W10, `VS-TRANG-HAM-BO-TRUONG` |
| giảm đợt từng dòng ở giỏ quầy sai | thu ngân thấy số sai | `VS-TINH-THU-DOT` |
| điểm trước / hiện có in sai | khách thấy điểm sai trên tờ in / App | `VS-DIEM-*-TO-IN`, `VS-DIEM-*-BILL-APP`, `VS-DIEM-TRUOC-MAY-CHU` |
| quà chào mừng App báo / trừ sai | khách tưởng được trừ quà | `VS-APP-QUA-DUNG-DUOC`, `VS-APP-DAT-QUA`, `VS-APP-CT-QUA` |
| lịch sử đơn App: giảm / đã trả / trả theo cách / phí giao sai | khách thấy tiền sai | `VS-APP-DS-*`, `VS-APP-DA-TRA`, `VS-APP-GIAO-PHI` |
| số dư ví trên câu trả lời chốt sai | bill / màn xong dựa vào sai | `VS-SO-DU-SAU-LE`, `VS-BALANCE-AFTER` |
| tờ in thêm dòng / cột tiền mới | không ai so | `VS-THEM-KHOA-TO-IN`, `VS-THEM-COT-CAY-TO-IN` |
| loại thanh toán mới | tiền theo cách mới không ai so | W4, `VS-THEM-LOAI-THANH-TOAN` |
| trường "chờ đợt sau" bỗng có số | lỗ giữa hai đợt | W5 |
| viết sai tên đại lượng / lý do bỏ | điều kiện không bao giờ bật | W3, W11 |
| hai người cùng bấm | lần thứ hai lọt qua không ai đọc | bảng "trả lời bị từ chối" + D30 / D31 |

## 9. Ảnh hưởng (LUAT §9)

- **ĐỔI:** chỉ `cong_cu/khop/**`, file mới `danh_sach_trang.js`, `thu_KHOPTIEN2.js`, `viec/KHOP-TIEN-2/**`; thêm 1 dòng `kiem_tra_truoc_khi_giao.js`.
- **PHẢI GIỮ NGUYÊN (lệnh ghi vào báo cáo):** `git diff origin/main --stat -- server/ client/ cong_cu/gia_lap/ cong_cu/tu_thu/ tu_chay/ cong_cu/thu_KHOPTIEN1.js`
  rỗng; `thu_KHOPTIEN1.js` vẫn 106 đạt (dạng xuất của `doc_noi.js` giữ nguyên); hợp đồng `/api/kh` + `PHIEN_BAN` không đổi (chỉ GỌI).
- **Chồng chéo:** không thêm bộ đọc thứ hai — danh sách trắng THAY phần nhặt tay; `batBuoc` sinh từ danh sách (một chỗ khai). `viec/KHOP-TIEN-1/dot_bien.py`
  giữ nguyên làm hồ sơ; `dot_bien.py` của 2a là bản kế nhiệm (nạp danh sách, khai lại neo).
- **Song song (§9.3):** CHƯA KIỂM — người gác chặn `git ls-remote` và `gh` (Phát hiện F1). Điểm đụng có thể: dòng đăng ký ở `kiem_tra_truoc_khi_giao.js`.
- **Tương thích (§9.4):** không đổi dữ liệu, cửa, mã lỗi nào. Bộ kiểm chỉ chạy trên kho tạm.
- **Thời gian:** tầng nhanh hôm nay 16,3 s; thêm D25b và ~2 lời gọi / đơn → ước < 22 s. `thu_KHOPTIEN2.js` ~6 s (W7 dựng một máy chủ). Đo thật CHẠY RIÊNG.

## 10. Đề xuất chia đợt cho phần C2 (bảng đầy đủ ở `viec/KHOP-TIEN-1/trang_thai.md` "Câu hỏi (lượt 2)")

Mỗi đơn / nơi mới của 2b, 2c dựng THẲNG trên danh sách trắng (khai bảng trước, đọc sau) — vì vậy 2a phải đi trước. Mỗi đợt một phiếu, có kế hoạch riêng
(ngắn, theo khung này) và chờ duyệt như việc tiền.

**KHOP-TIEN-2b — bán thường: đơn + nơi đọc còn thiếu** (ước ~1.000 dòng)
- Trọng tài: chiết khấu tay (màn gửi kèm → không vào tiền / bị chặn), mã Ahamove, ví mẹ (`kha_dung_me`), đợt nhân điểm, thưởng theo tỉ lệ.
- Đơn: D01 vãng lai QR · D03 mốc **501** · D05 topping TRONG Giờ vàng (cả `sinh.js`) · D09 mã sai → bỏ mã, giữ hạng · D12 hai voucher theo món + voucher thứ N+1 ·
  D13 mã Ahamove + voucher ship % chạm trần · D14 thưởng tỉ lệ · D16 ví mẹ · D18 đợt nhân điểm · D29 vế 2 (hết sau tạo phiên QR) · D33 món tắt giảm · D36 hai vế
  còn thiếu · D38 chiết khấu tay · D40 tiền mặt → CK · D44 tổ hợp dày (GV + ví + tiền mặt lẻ).
- Nơi: H1 lưới món quầy (`BanHang/tinh.js giaLuatB` trên số menu, theo LY) · H2 `tinhGio` · H3 `chiaTra` / `tienMatQuay` / `soDuSauDon` ("còn X" màn xong) +
  chuỗi QR (giải thẻ 54) · H5 `/quay/gio` (chọn voucher) + `/quay/thu` · H6 liên 2, "IN LẠI · LẦN n" (`danhSachTo`, `soLanInLai`), ô "MÃ NHẬN TIỀN THỪA" · H7
  `tienDuPhong` · H9–H11 `GET /orders`, `/:id/nhat-ky`, `donGop.tongHien` · H17–H18 `/menu` `/toi` `/vi` `/diem` · H19 thông báo tiền về · H20 `/kh/don-app` ·
  gói mẫu App (`menu`, `toi`, `vi`, `diem`, `dong_bill`).
- Đột biến (mục 7 cũ): `VS-GV-TOPPING-NGOAI`, `VS-QUAY-LUAT-B`, `VS-PHI-APP-BO-AHA`, `VS-NHAN-GIAM-TAY`, `VS-VI-ME-TRU-TONG`, `VS-LAM-TRON-501`, `VS-MAN-KHACH-PHI` + một
  đột biến mỗi nơi mới.

**KHOP-TIEN-2c — sau bán + đơn đặc biệt + cuối ngày** (ước ~1.100 dòng)
- Trọng tài: hoàn ví cũ (`/refunds` + duyệt), đền, làm lại, nạp, gift, thẻ hạng ("hạng có TRƯỚC"), đơn kênh sàn, hộ của đơn; điểm hết hạn ở `diem_truoc`.
- Đơn: D19 `/nhan-diem` · D20 thẻ hạng · D21 gói nạp · D22 gift card · D23 đơn sàn · D24 hoàn một phần tiền mặt rồi huỷ · D26 đền · D27 huỷ trả lại voucher + lượt mã ·
  D28 làm lại · D32 hai hộ · D35 huỷ đơn App · D37 hoàn kiểu cũ · D39 két đơn thử (H14) · D41 xoá đơn · D42 huỷ gói · D43 phần thiếu (ví một phần / ví mẹ / chờ thu
  kiểu cũ) · D45 lịch sử + Đối soát đầy đủ · tầng đầy đủ sinh thao tác sau bán + sàn.
- Nơi: H12 `/sales` `/products` `/balance` `/staff` `/discounts` `/so-sach` · H13 Đối soát (bảng sổ, tổng hợp, luật đỏ) · H15 `/:phone/transactions` · H17
  `/nhan-diem` `/gift-card/da-mua` `/the-vi` · "DB thêm 4 phép chưa có bất biến". Mọi trường `cho('2c')` của 2a được chuyển thành đọc.
- Đột biến: `VS-HOAN-VI-CU`, `VS-DEN-TRAN`, `VS-LAM-LAI-TRU-TIEN`, `VS-GIFT-THUONG`, `VS-NAP-LAM-TRON`, `VS-THE-GIA`, `VS-KENH-PHI`, `VS-HO-THEO-GIO-CHOT`.
- Có thể cần mở rộng `cong_cu/gia_lap/**` (vd dựng đơn sàn / hộ thứ hai) — kế hoạch 2c chỉ rõ từng chỗ, không đụng A1/A2.

Ước lượng 2b / 2c dựa trên cỡ KHOP-TIEN-1 (1.940 dòng cho khoảng nửa kế hoạch, và từng vượt ước); là ƯỚC, đo lại sau 2a.

## 11. Câu hỏi cho chủ quán (có đề xuất — bạn chỉ cần xác nhận)

- **Q1 — Chia đợt:** **đề xuất** 3 đợt 2a → 2b → 2c như mục 10. Phương án khác: **2 đợt** (2a + 2b trong phiếu này ~2.000 dòng, 2c riêng) — bớt một vòng kế hoạch +
  soát, nhưng KHOP-TIEN-1 từng vượt ước nên dễ quá ngưỡng. Bạn đồng ý 3 đợt thì mình làm 2a ngay; 2b, 2c chat soạn phiếu riêng sau khi 2a gộp.
- **Q2 — Dòng lệch mới lộ ra:** **đề xuất** như KHOP-TIEN-1 (bạn đã chọn Q1 = B) — không có danh sách "đã biết"; mỗi dòng ghi Phát hiện có căn cứ (tính tay + file:dòng
  máy chủ) cho SUA-TIEN-1; tầng nhanh vẫn là lệnh riêng, chưa vào bộ kiểm chặn commit.
- **Q3 — Trường không suy được số mong độc lập** (vd `tien_hang_diem` — cột nội bộ máy chủ làm cơ sở điểm): **đề xuất** ghi `bỏ có chủ ý` kèm lý do + CHƯA KIỂM;
  KHÔNG chép công thức máy chủ vào trọng tài (giữ trọng tài độc lập). Muốn so cả cột nội bộ thì mình chép công thức và ghi "CHÉP TỪ CODE".

## 12. Soát kế hoạch (agent chỉ đọc, 4 câu) — đã sửa gì

Kết luận người soát: không ra ngoài Phạm vi; 9 lỗi NẶNG + 14 NHẸ. Mình kiểm lại trong code các khẳng định chính (`orders.js:1240-1244` — `discount_value` =
`maGhiDon?.gia_tri`; `hoaDon.js:110-117 tinhGiam`; `orders.js:1536-1561`) rồi sửa:
- **NẶNG:** (1) `discount_value` không phải giảm tay — là tham số mã → so với mã tự cài, thêm luồng K5 D12–D16; (2) `giam_het` sai thành phần → `giam_tong` cho App
  (`tinhGiam`, không phí giao), `giam_man` cho màn khách; (3) bỏ luật CỘNG ngầm — hai trường cùng nghĩa = hai đại lượng (sổ ví, số dư sau đơn, số đơn báo cáo,
  `discount` / `discount_amount`); (4) `so_du_vi_sau` (chỉ khi lẻ vào ví, D03) tách khỏi `balance_after` (0 khi không động ví, D07); bỏ câu sai "còn X lấy từ
  trả lời chốt" → chuyển 2b; (5) điểm trước / hiện có: thêm đột biến ở client tờ in và ở bill App máy chủ, chạy trên D05 (hai kênh); (6) `VS-APP-DS-GIAM` neo đúng
  lời gọi `donApp.js:493`; (7) thêm nơi "cây tờ in" và cột `gach` bill App; (8) ca W10 + đột biến chống lỗ "khai trong `ham` mà không so"; (9) quét MỌI lá
  (chuỗi, cờ, null), chuỗi QR `cho('2b')`.
- **NHẸ:** giữ dạng xuất `doc_noi.js` cho bài cũ + sinh `batBuoc` từ danh sách; tách `VS-APP-DAT-QUA` / `VS-APP-CT-QUA` + đơn D25b; sửa ca W9 không thể xảy ra;
  gộp đột biến "thêm trường" thành một đột biến mọi câu trả lời JSON; đột biến gỡ vế cho luồng K5 + ca `bo` lý do lạ; thêm loại thanh toán thay vì đổi tên; W7
  đếm cả "Thiếu số / Thiếu nơi"; liệt kê đủ khối của trả lời chốt và nghĩa `discount_amount` ở đó; bảng "trả lời bị từ chối" cho D30 / D31; quy ước null → 0
  cho hiệu báo cáo; bỏ khoá mẫu xem trước, thêm khoá chân tờ in; viết tay đủ 25 tên nơi; ghi giới hạn điểm hết hạn của `diem_truoc`; bảng riêng cho đơn sau đổi
  cách trả.
- **Không theo:** gợi ý gộp 2a + 2b — ghi thành phương án thứ hai ở Q1 cho bạn chọn.
