# XOA-MON-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/XOA-MON-1`. `git status --short` sạch. HEAD = FETCH_HEAD = `17922fd` (bằng nhau, không kéo).
- `git log --oneline -3`:
  - 17922fd PHIEU: XOA-MON-1 — xoá món (khôi phục được) · xoá nhóm kèm món
  - 03362bc Merge pull request #157 from pos-tuquyduong/viec/PHA-CHE-GON-1
  - 4814f7f PHA-CHE-GON-1: chat ban 46 soat lan cuoi, HEAD DA KIEM fcabcf6c

## Tiến độ
- Bước 2 (đọc) xong · bước 3 (kế hoạch `ke_hoach.md`) xong, agent phụ chỉ đọc soát 4 câu: CẦN SỬA 3 điểm (sót tên thành phần đã xoá ở `KhoiCongThuc.jsx`, thiếu vài ca, gọn Q4 / bỏ route số đơn) — đã sửa vào kế hoạch, tóm tắt ở cuối `ke_hoach.md`.
- Kho nông (bản chụp) làm 3 bài `thu_BH2` / `thu_SAOLUUDEM1` / `thu_NDAPI1` đỏ — đã `git fetch --unshallow` (chỉ tải lịch sử).
- Phiếu dặn **Chờ duyệt kế hoạch** → dừng ở đây, chưa viết bài thử / chưa sửa code.

## Câu hỏi
~~Chờ chat POS duyệt `ke_hoach.md` (các câu Q1–Q4 ở mục "Câu hỏi cho chat" trong kế hoạch).~~ ĐÃ GIẢI — xem `## Duyệt kế hoạch`.

## Phát hiện
- `server/routes/products.js:97` chú thích "Không có đường xoá cứng" vẫn đúng sau việc này (xoá mềm) — giữ.
- `server/kho/kiemKe.js:37` (danh sách kiểm kê) và `server/kho/duLieu.js:482` (Tồn kho) hôm nay hiện cả món làm sẵn ĐANG ẨN (không lọc `is_active`) — có chủ ý hay không, chưa rõ; xem Q1.
- Phiếu A5 ghi chữ "🗑 Xoá món" / "🗑 Món đã xoá (N)"; code bỏ emoji vì luật giao diện Kho (`thu_GIAODIEN4b` A4a) — chữ còn "Xoá món" / "Món đã xoá (N)".
- `server/routes/quang-cao.js:141` kiểm món của quảng cáo chỉ theo "mã tồn tại" (không lọc ẩn / đã xoá) — có sẵn với món ẩn; Q2 chốt không đụng quảng cáo.
- `server/kho/duong.js` `PUT /kho/san-pham/:id` và đường giá SX (`/price`, `/batch/prices`, `/thong-tin`), ảnh (`/:id/anh`) vẫn ghi được vào món đã xoá — không ghi `is_active`
  nên không vỡ "đã xoá ⇒ không bán"; màn không mở được món đã xoá. Muốn khoá hẳn thì việc sau.

## Duyệt kế hoạch (06.12.2026 11:45 — chủ quán duyệt mẫu tab ⑨ qua chat POS bàn 47)
Chủ quán đồng ý mẫu tab ⑨ (xoá món / xoá nhóm). Chat duyệt kế hoạch `ke_hoach.md` NGUYÊN như viết, phương án A ở mọi phần, ngân sách ~100 dòng code + ~250 thử.
- **Q1 = đề xuất:** kiểm kê hằng ngày ẨN món đã xoá (một vị từ ở `dsDuocKiem` cho cả danh sách lẫn dòng gửi lên) + ca + đột biến `BV-LOC-KIEM-KE`; Tồn kho GIỮ (lô còn là hàng thật).
- **Q2 = đề xuất:** không chặn xoá, không xoá dữ liệu trỏ tới; THÊM dòng "Đang là thành phần của: A, B" trong hộp hỏi (`trang-thai` trả `thanh_phan_cua`) — có ca.
  Gói / giảm giá / quảng cáo không cảnh báo. Topping đã gỡ KHÔNG tự gắn lại khi khôi phục — hộp hỏi Khôi phục không cần nói thêm.
- **Q3 = A:** giữ `category` = mã nhóm cũ (0 dòng).
- **Q4 = đồng ý, chặn ở CẢ HAI:** `ghiMon` VÀ `ghiLuuMon` (nhánh không đổi thông tin bán ở `mon.js:289` hiện chỉ kiểm "có món") → 409 `MON_DA_XOA`. Lý do: bảng ca A2
  đã có "`PUT /kho/mon/:id` lên món đã xoá → 409" và đột biến `BV-CHAN-LUU-DA-XOA` — mục A2 kế hoạch ghi "KHÔNG chặn" mâu thuẫn với hai chỗ đó; theo bảng ca + đột biến.
  Một vị từ dùng chung (vd `daXoa(tx, id)`), không viết hai câu kiểm khác nhau (K4).
- Bài cũ `thu_GONMENU1` B5d: bài sửa thường (hành vi đã duyệt đổi), đúng LUAT 6.8–6.9.
- Song song: LOGO-TAI-1 và KHO-TOPPING-HIEN-1 đang chạy cùng lúc. KHO-TOPPING-HIEN-1 đụng `Kho/ToppingMon.jsx` / màn Kho — KHÔNG sửa `ToppingMon.jsx` trong việc này
  (kế hoạch không cần); xung đột `client/dist` chat ghép lúc gộp.
→ Máy làm tiếp từ bước 4 (`/lam-viec XOA-MON-1 tiep`, Opus).


## Đối chiếu bản chụp — phiên 2 (`tiep`, 06.12.2026)
- Nhánh `viec/XOA-MON-1`, cây sạch. HEAD = FETCH_HEAD = `0e1561a0` (bằng nhau, không kéo).
- `git log --oneline -3`: 0e1561a0 (duyệt kế hoạch, chat bàn 47) · ad19a916 · 17922fd0 PHIEU: XOA-MON-1.
- Kho nông: `git fetch -q --unshallow origin viec/XOA-MON-1` (chỉ tải lịch sử).

## Làm (bước 4–7)
- Bài thử `cong_cu/thu_XOAMON1.js` (mới, 70 ca) — trên gốc 0e1561a0: 17 đạt · 45 hỏng (`bang_chung_do.txt`); sau vá 70/70.
- `cong_cu/thu_GONMENU1.js` B5d–f: bài sửa thường (luật 6.8 — "Xoá nhóm" đổi đã duyệt) — gốc đỏ 3 ca, sau vá 79/79.
- Q4 áp ở CẢ HAI chỗ: `ghiMon` và nhánh `ghiLuuMon` không đổi thông tin bán, cùng vị từ `daXoa` (`server/kho/mon.js`).
- Không sửa `Kho/ToppingMon.jsx` (đúng duyệt): ô chọn topping lấy `dl.san_pham` đã lọc ở `docSanPham` nên món đã xoá tự biến mất.

## Chỗ vá → đột biến (`python3 viec/XOA-MON-1/dot_bien.py` — sau vòng sửa 1: 45 đột biến · BẮT 45 · SỐNG 0 · HỎNG 0 · LẠC 0, đối chứng XANH 76)
| Chỗ vá | Đột biến |
|---|---|
| `066_xoa_mon.js` thêm cột | BV-066-COT |
| `mon.js` xoaMon: tắt bán + điều kiện chưa xoá + 404 + gỡ topping + nhật ký | VS-XOA-QUEN-AN · VS-XOA-KHONG-DIEU-KIEN · BV-XOA-KHONG-THAY · BV-GO-TOPPING · BV-NHAT-KY-XOA |
| `mon.js` chặn sửa món đã xoá (ghiMon / ghiLuuMon, vị từ chung) | BV-CHAN-SUA-DA-XOA · BV-CHAN-LUU-DA-XOA · VS-VI-TU-DA-XOA |
| `mon.js` khoiPhucMon: giữ tắt bán, trùng tên, nhật ký | VS-KHOI-PHUC-BAT-BAN · BV-TEN-TRUNG-KP · BV-NHAT-KY-KP |
| `mon.js` trangThaiBan: so_don, thanh_phan_cua | VS-SO-DON-DEM-DONG · BV-THANH-PHAN-LOC-DA-XOA |
| `products.js` route xoa / khoi-phuc + quyền | BV-QUYEN-XOA-KP · VS-XOA-GOI-KHOI-PHUC |
| `duLieu.js` lọc Kho + ngăn đã xoá | BV-LOC-KHO · BV-NGAN-DA-XOA-SV |
| `products.js` thứ tự món nhóm | BV-LOC-THU-TU |
| `kiemKe.js` (Q1) | BV-LOC-KIEM-KE |
| `products.js` xoá nhóm kèm món | BV-QUYEN-KEM-MON · BV-KEM-MON · VS-NHOM-DEM-CA-DA-XOA · VS-NHOM-KHONG-DIEU-KIEN · VS-KEM-MON-HAI-GIAO-DICH |
| `XoaMon.jsx` | VS-XOA-MON-KHONG-HOI · BV-SO-DON-UI · BV-THANH-PHAN-UI · VS-XOA-GOI-SAI · BV-NGAN-RONG · VS-KHOI-PHUC-UI-SAI |
| `DanhSachMon.jsx` / `chung.js` | VS-NHOM-CON-MO · BV-KEM-MON-UI · BV-NHOM-TEN-MON · BV-NGAN-DS |
| `KhoiCongThuc.jsx` | BV-TEN-DA-XOA |
| `SanPham.jsx` | BV-NUT-XOA-SP · BV-MON-DA-XOA-PROP |
| vòng sửa 1 · `mon.js` ghiMonDuocThem bỏ qua món đã xoá | BV-DUOC-THEM-LOC-DA-XOA |
| vòng sửa 1 · `kiemKe.js` vế dòng gửi lên (cùng vị từ dsDuocKiem) | VS-KIEM-KE-GUI-LECH |
| vòng sửa 1 · `mon.js` / `duongThe.js` / `XoaMon.jsx` đếm đơn chỉ khi `?xoa=1` | VS-DEM-MOI-LAN · BV-XOA-QUERY-SV · BV-XOA-QUERY-UI |
| vòng sửa 1 · `utils/topping.js` MA_NHOM_GOC → `duLieu.js` cờ goc → `DanhSachMon.jsx` ẩn Xoá nhóm | BV-NHOM-GOC-SV · BV-NHOM-GOC-UI |

## Bộ kiểm chung (bước 6)
- `npm test -- --day-du` trên `f9e69ed3` + dist `79e3b6d5` (sau khi sửa 4 mục đỏ lần đầu): `ĐẾM PASS 177 · FAIL 0 · CẢNH BÁO 1` (cảnh báo có sẵn từ trước, không thuộc việc này).
- Lần đầu (`eb6affbc`) đỏ 4 mục — đã sửa ở `f9e69ed3`:
  - `thu_KHAPI3` C4b · `thu_KHO2a` E6b: bước 066 chạy trên kho thử không có `pos_products` → thêm "bảng chưa có → bỏ qua" (khuôn bước 024).
  - `thu_KHO1` D1: danh sách trắng cột `pos_products` → thêm đúng 3 cột (LUAT 6.7, vẫn so BẰNG; đỏ trên gốc — `bang_chung_do.txt`).
  - `thu_GIAODIEN4b` A4a: emoji 🗑 trong `Kho/*` → bỏ emoji. Lệch chữ phiếu A5 ("🗑 Xoá món", "🗑 Món đã xoá (N)") có lý do: luật giao diện Kho có phép máy canh.
- Sau vòng sửa 1: chạy lại ở mục `## Vòng sửa 1`.

## Soát độc lập — lần 1 (hai agent, cùng HEAD 79e3b6d5; agent thứ nhất mất liên lạc lúc máy khởi động lại rồi vẫn nộp — chép CẢ HAI nguyên văn)
### Báo cáo agent 1
KHÔNG ĐẠT

Tóm lại: phần máy chủ cơ bản là đúng: xoá mềm, khôi phục, xoá nhóm kèm món trong một giao dịch, và chặn sửa món đã xoá. Bài thử có giá trị (`thu_XOAMON1` 70/70; 2 đột biến tôi chạy lại đều BẮT). Nhưng còn 1 lỗi K4 làm mất dữ liệu của món đã xoá. Còn 4 khẳng định không khớp code hoặc bài thử. Hồ sơ chưa ghi `npm test`, `--day-du`, `cong.js` ĐẠT, và có 3 mục nghiệm thu thiếu bằng chứng.

Lưu ý: nhánh đã đổi HEAD trong lúc tôi soát. Lúc bắt đầu HEAD là eb6affbc, sau đó có thêm f9e69ed3 và 79e3b6d5 (bỏ emoji, `066` bỏ qua khi chưa có bảng, `thu_KHO1` thêm 3 cột). Tôi đã đọc diff của cả hai commit mới. Kết luận dưới đây là cho HEAD 79e3b6d5.

LỖI TÌM ĐƯỢC:
- `server/kho/mon.js:272-283` (`ghiMonDuocThem`) cùng `client/src/pages/Kho/chung.js:53` — khuôn K4 (đường song song bị bỏ sót khi lọc `docSanPham`).
  - Danh sách "món được thêm" ban đầu ở màn lấy từ `dl.san_pham`, mà danh sách này giờ không còn món đã xoá (`duLieu.js:61`).
  - Máy chủ lại duyệt MỌI món thường, kể cả món đã xoá (`mon.js:272` không lọc `da_xoa`).
  - Hậu quả: chủ quán mở topping T và đổi tick món được thêm, thì T bị gỡ âm thầm khỏi `topping_cho_mon` của mọi món ĐÃ XOÁ đang có T (có ghi `updated_at` vào món đã xoá). Khôi phục món đó sau này thì mất topping.
  - Điều này trái bảng A0.4 của `ke_hoach.md` ("`topping_cho_mon` của chính món bị xoá: giữ nguyên → khôi phục về nguyên"). Nó cũng phá ý K5 "tick cũ giữ dù đang ẩn" ghi ở `mon.js:274`: trước việc này món ẩn vẫn nằm trong `dl.san_pham` nên tick cũ được giữ.
  - Cách sửa 1 dòng: `mon.js:272` thêm `AND COALESCE(da_xoa, 0) = 0`. Kèm ca "món D đã xoá có T → lưu món được thêm của T → D vẫn còn T" và đột biến gỡ vế đó.
- `viec/XOA-MON-1/ke_hoach.md`, bảng A0.1, dòng "Món được thêm topping (ghi) … tick cũ trên món đã xoá vô hại" — K1: khẳng định sai, xem lỗi trên.
- `server/kho/mon.js:300` có chú thích "không ghi giá / công thức / cách pha vào món đã xoá" — K1/K4: chỉ đúng cho `ghiLuuMon`.
  - `PUT /kho/san-pham/:id` (`server/kho/duong.js:166-174`) gọi thẳng `mon.ghiCongThuc`, vẫn ghi công thức vào món đã xoá.
  - `PUT /products/price` (`products.js` ~150-180), `/batch/prices`, `/thong-tin` và `/:id/anh` (`products.js:450`) vẫn ghi giá, thông tin, ảnh vào món đã xoá.
  - Chưa vỡ bất biến "đã xoá ⇒ không bán" vì không đường nào trong số này ghi `is_active`. Nhưng chú thích hứa quá phạm vi: sửa chú thích, hoặc ghi rõ các đường ngoại lệ.
- Kế hoạch hứa ca mà bài thử không có — K3/K1 (`grep "/orders|quang-cao|pha-che|reports|chep-nhom" cong_cu/thu_XOAMON1.js` ra 0 dòng):
  - A3 "tạo đơn với món đã xoá → bị từ chối".
  - A3 "đơn cũ → `GET /orders/:id`, lịch sử gói, `/reports/products` vẫn đọc ra tên".
  - A3 quảng cáo `mon` và `/kho/pha-che`.
  - K5 "bật hiện lại món ẨN (chưa xoá) vẫn được" và "chép topping cả nhóm vẫn chạy".
  - Q1 "gửi dòng kiểm kê của món đã xoá → bị từ chối" (`ke_hoach.md`, mục Kiểm chung).
- Ca A2i (`thu_XOAMON1.js:233`, "đơn cũ giữ nguyên tên món") chỉ đọc lại `pos_order_items` từ CSDL. Không có đường nào ghi bảng này, nên ca xanh với mọi bản vá và mọi đột biến — K3 xanh oan. Nó không chứng minh được "đơn cũ / báo cáo / lịch sử khách vẫn đọc ra tên" (phiếu A3 và A6).
- Hồ sơ thiếu bước kiểm chung (LUAT 6.3, phiếu A6): `grep "npm test|day-du|cong.js|build" viec/XOA-MON-1/trang_thai.md` ra 0 dòng. Chưa có kết quả `npm test`, `--day-du`, `node tu_chay/cong.js chay`. Có thể máy chưa tới bước này, nhưng chưa thể báo xong.

NGHI NGỜ:
- `--day-du`: tôi chạy một lần (HEAD lúc đó có thể là eb6affbc hoặc f9e69ed3, nhánh đang được commit song song) ra PASS 173 · FAIL 4 · CẢNH BÁO 1. Có thể đó chính là các lỗi f9e69ed3 vừa sửa (`thu_KHO1` D1, emoji GIAODIEN4b, bảng `066`). Lần chạy lại trên 79e3b6d5 bị treo vì tranh máy với phiên khác, tôi đã dừng. Phải chạy lại trên HEAD.
- `trangThaiBan` (`mon.js:341-344`) giờ chạy thêm `COUNT(DISTINCT order_id)` trên `pos_order_items` và một JOIN mỗi lần MỞ màn sửa món (`SanPham.jsx:41`). Kết quả chỉ dùng khi bấm "Xoá món", mà `XoaMon.jsx:17` lại gọi `trang-thai` lần nữa. `grep "ON pos_order_items" server/` không ra chỉ mục nào trên `product_id`, nên đây là quét cả bảng trên Turso mỗi lần mở món. Chưa đo được.
- Kiểm kê (`kiemKe.js:37-38`): nhân viên đang mở danh sách kiểm kê lúc món làm sẵn bị xoá thì lúc gửi có dòng của món đó. Nếu phép kiểm `KHO_DONG_LA` từ chối nguyên phiếu (chưa đọc nhánh này), nhân viên phải tải lại. Đây là luồng K5 hiếm, không có ca thử.
- `bang_chung_do.txt` dùng gốc 0e1561a0 (commit duyệt kế hoạch, sau mốc 17922fd0). Gốc này hợp lệ vì 0e1561a0 và ad19a916 chỉ sửa hồ sơ, nhưng nên ghi lý do.

ĐƯỜNG TIỀN (P3/P4): không có trường tiền mới nào máy chủ tin số từ màn hình gửi lên.
- Tạo đơn vẫn đòi `is_active = 1` (`orders.js:443,448`, `utils/topping.js:45-46`), nên món đã xoá không bán được, kể cả lấy từ gói.
- Đơn cũ, gói, báo cáo đọc theo id, không bị đổi.
- Lấy món đã xoá từ gói hay mã giảm giá sẽ không áp được, giống món ẩn hôm nay; Q2 đã duyệt hướng này.

P1 (`client/dist`): commit src cuối cùng là f9e69ed3, dist build lại ở 79e3b6d5 (sau đó). Không kiểm được băm vì `--day-du` không chạy xong.

K5 (chặn nhầm): 409 `MON_DA_XOA` ở `ghiMon` / `ghiLuuMon` chỉ chạm món đã xoá; món mới hay đổi tên trùng tên món đã xoá vẫn qua (K5a, K5b). Xoá nhóm có ca K5 nhóm rỗng (A4e) và nhóm chỉ còn món đã xoá (A4d). Không thấy luồng hợp lệ bị chặn oan, trừ nghi ngờ kiểm kê ở trên.

ĐƠN GIẢN / NGÂN SÁCH:
- Code server + `client/src`: +190 / −30 dòng, so với ~100 dòng chat duyệt (phiếu ~150). `XoaMon.jsx` 64 dòng trong khi kế hoạch ước ~15. Bài thử 468 dòng trong khi ngân sách ~250.
- Chỗ gọn hơn mà vẫn đúng: chỉ tính `so_don` và `thanh_phan_cua` khi được hỏi (vd `?hoi_xoa=1` trên `trang-thai`, hoặc đưa vào `POST` xem trước). Như vậy mỗi lần mở màn sửa món không phải chạy 2 câu đọc thừa.
- Phần còn lại đặt đúng chỗ: luật ở `kho/mon.js`, route mỏng; `goTopping` dùng chung cho `ghiMon` và `xoaMon`; `xoaMon` dùng chung cho route xoá và nhánh `kem_mon`.

NGHIỆM THU: 5/8 mục có bằng chứng · mục thiếu: A3, A6, (A0 một phần)
- A0: có bảng ở `ke_hoach.md`, nhưng dòng "món được thêm" sai (xem lỗi ở trên) → một phần.
- A1: có (A1a–d, BV-066-COT).
- A2: có (A2a–u, A6a–c; đột biến dòng 26–42).
- A3: THIẾU một phần. Có quầy, App, xem trước App, Kho, tích điểm, cách pha, thứ tự món. Ô chọn gói / combo / voucher / quảng cáo / màn khách chỉ suy ra được vì dùng chung `layMenuQuay`. Không có ca quảng cáo hay màn khách, và phần "đơn cũ / báo cáo đọc tên" chỉ có A2i xanh oan.
- A4: có (A4a–i; VS-KEM-MON-HAI-GIAO-DICH tôi chạy lại: BẮT).
- A5: có (A5a–r cùng `thu_GONMENU1` B5d–g).
- A6: THIẾU. Chưa có kết quả `npm test`, `--day-du`, `cong.js`, `/ra-soat`; ca "đơn cũ đọc ra tên" không có giá trị; ca hứa ở kế hoạch bị thiếu.
- A7: CHƯA KIỂM được bằng máy (chủ quán thử tay), không tính là thiếu.

CHƯA SOÁT ĐƯỢC:
- `--day-du` và `npm test` trên HEAD 79e3b6d5 (treo vì phiên khác đang chạy cùng lúc).
- `cong.js chay`.
- Chỉ chạy lại 2/38 đột biến (VS-KEM-MON-HAI-GIAO-DICH, VS-XOA-QUEN-AN — cả hai BẮT, đối chứng xanh 70).
- Nhánh `KHO_DONG_LA` khi gửi kiểm kê có dòng của món đã xoá.
- Hiệu năng của `COUNT DISTINCT` trên Turso thật.

BÀI HỌC:
- KHOÁ: thêm ca và đột biến "lưu món được thêm của topping không đụng món đã xoá". Bài thử ghi kiểu "danh sách đầy đủ" (máy chủ đặt lại theo tập màn gửi) phải có ca "phần tử màn không thấy vẫn giữ nguyên".
- NGUYÊN TẮC (K4, đề xuất cho KHUON_LOI.md): lọc bớt một nguồn đọc mà màn dùng để dựng danh sách gửi lên thì grep mọi đường GHI nhận danh sách đó và duyệt "mọi dòng". Màn không còn thấy phần tử nào thì máy chủ sẽ coi phần tử đó là "bỏ tick". Đã gây: XOA-MON-1, `docSanPham` ↔ `ghiMonDuocThem`.
- NGUYÊN TẮC (K3): ca "dữ liệu cũ giữ nguyên" chỉ đọc lại bảng mà không đường nào ghi tới là ca không thể đỏ. Phải đọc qua đường người dùng thật (route đơn, báo cáo).
- BỎ: kế hoạch liệt kê ca ở bảng "Ca thử ↔ Nghiệm thu" thì máy phải đối chiếu đủ trước khi báo xong. Ở việc này thiếu 7 ca đã hứa.

### Báo cáo agent 2
KHÔNG ĐẠT. Phần code không có lỗi nặng; đường tiền và bảo mật sạch. Lý do không đạt: A6 thiếu bằng chứng các cổng chung. trang_thai.md không ghi kết quả `npm test`, `--day-du`, `cong.js chay`, `/ra-soat`, mà LUẬT 6.3 bắt ghi. Ghi xong và đều xanh thì phần còn lại chỉ là lỗi nhẹ.

**Đã chạy trong lượt này:**
- `node cong_cu/thu_XOAMON1.js` → 70 đạt · 0 hỏng.
- Bài thử trên cây gốc 0e1561a0 (tự tách bằng git archive vào thư mục nháp) → 17 đạt · 45 hỏng · 62 ca, khớp `bang_chung_do.txt`.
- Hai đột biến `VS-KEM-MON-HAI-GIAO-DICH` và `VS-NHOM-KHONG-DIEU-KIEN` → BẮT cả hai, đối chứng 70/0.
- Dựng tay bản `VS-KEM-MON-HAI-GIAO-DICH` rồi chạy lại: A4b xanh, A4h đỏ (món thứ nhất đã bị xoá), A4i đỏ. Vậy nó bắt đúng lỗi "tách hai giao dịch", không phải bắt oan vì khoá CSDL.

```
ĐẠT / KHÔNG ĐẠT: KHÔNG ĐẠT

LỖI TÌM ĐƯỢC:
- client/src/pages/Kho/DanhSachMon.jsx:123 (khối 123–133) — Nút "Xoá nhóm" giờ bật cho cả nhóm GỐC juice/tea (products.js:285 MA_NHOM_GOC). Nhóm gốc đang có món thì hiện "Xoá nhóm và N món", bấm luôn ra 409 NHOM_GOC. Trước đây nút mờ khi còn món, nên nhóm gốc có món không bấm được. Không mất dữ liệu (máy chủ chặn trước giao dịch, products.js:414), nhưng là nút chắc chắn lỗi trước mặt chủ quán. `nhom_mon` mới đánh dấu `co_dinh`, chưa có dấu "gốc". Khuôn K5 (giao diện) / K4 (gốc và cố định là hai đường song song, mới chặn một).
- viec/XOA-MON-1/bang_chung_do.txt:17 — Câu "Trên gốc ít hơn 8 ca vì nhóm A1 sập" SAI. Chạy thật trên gốc: A1 sập chỉ mất ca A1d; 8 ca thiếu chủ yếu do A5-xoa (6 → 1) và A5-ngan (3 → 1) sập vì "Build failed", thêm A5-nhom. Khuôn K1.
- viec/XOA-MON-1/ke_hoach.md:1 và mục A2 — Đầu file vẫn ghi "(CHỜ DUYỆT)". A2 vẫn ghi "`ghiLuuMon` … KHÔNG chặn", trái với Q4 đã duyệt và trái code (mon.js:298–302). Mục "Đột biến" dùng tên dự kiến (BV-QUYEN-XOA / BV-QUYEN-KP, BV-NHAT-KY, BV-NUT-XOA-MON, VS-XOA-MON-CONFIRM, BV-NGAN-DA-XOA), không có trong dot_bien.py. Có thể vướng cổng A17 (tên đột biến trong hồ sơ). Khuôn K1 / K4 (sửa một câu tài liệu thì grep cả file).
- cong_cu/thu_XOAMON1.js:291–301 (Q1) — Kế hoạch mục "Kiểm chung" hứa thêm ca "gửi dòng kiểm kê của món đã xoá → bị từ chối"; bài chỉ kiểm danh sách. Vế "dòng gửi lên" của vị từ dsDuocKiem (kiemKe.js:35–41) chưa có ca, chưa có đột biến. Khuôn K3.
- cong_cu/thu_XOAMON1.js:244–245 (A2i) — "Đơn cũ vẫn đọc ra tên" chỉ kiểm hàng trong pos_order_items không đổi; ca này xanh cả trên gốc (vô nghĩa). Kế hoạch bảng A3 hứa `GET /orders/:id`, `goiKhach.js:16`, `/reports/products`, "tạo đơn với món đã xoá → bị từ chối", quảng cáo, `/kho/pha-che` — đều không có ca. Rủi ro thật thấp (các chỗ đó không lọc is_active, orders.js:443,448 có lọc), nhưng hồ sơ hứa mà máy không kiểm. Khuôn K3 / E6.

NGHI NGỜ:
- server/kho/mon.js:342 — `so_don` (COUNT DISTINCT trên pos_order_items) chạy MỖI lần mở màn sửa món (SanPham.jsx:41 gọi trang-thai), không chỉ lúc bấm Xoá. Không tìm thấy index nào trên pos_order_items(product_id) (grep "CREATE INDEX" trong server/ ra rỗng) → quét cả bảng trên Turso mỗi lần mở món. Gọn hơn: chỉ tính khi có `?xoa=1` (XoaMon.jsx:18), hoặc để XoaMon tự đếm. Chưa đo trên dữ liệu thật.
- server/kho/mon.js:272–282 ghiMonDuocThem — quét mọi món thường, kể cả món đã xoá. Lưu "món được thêm" của một topping sẽ lặng lẽ gỡ topping đó khỏi `topping_cho_mon` của món đã xoá (và ghi updated_at). Hợp với "khôi phục không gắn lại topping" nhưng là đường ghi thứ hai vào món đã xoá, không ghi trong kế hoạch. Khuôn K4.
- Q3 (giữ category mồ côi): chưa đọc cách sinh mã nhóm. Nếu tạo lại nhóm cùng tên ra cùng mã, món đã xoá / đã khôi phục sẽ tự "về" nhóm mới.
- Kiểm kê: thiết bị khác đang mở phiếu kiểm có dòng món vừa bị xoá → cả phiếu bị từ chối (KHO_DONG_LA). Đúng thiết kế Q1, nhưng là luồng hợp lệ bị chặn ngay sau khi xoá.
- Đơn App đang chờ trả có món vừa bị xoá → phiên thành 'loi' (donApp.js:93). Đã có sẵn từ trước với món ẩn, việc này không làm mới.
- Gói của khách còn lượt cho món bị xoá → không lấy được nữa. Q2 đã duyệt không cảnh báo — ghi lại để chủ quán biết.
- Ngân sách: code thêm 193 dòng, bớt 30 (server 100 thêm, client 90 thêm) so với ~100 chat duyệt (phiếu ~150). Bài thử 468 dòng so với ~250. Lệch không do phần thừa rõ rệt; XoaMon.jsx 64 dòng là phần lớn nhất. Chỗ gọn được: `so_don` ở trên; viecMon (products.js:131–138) đã gọn.
- Phiếu A5 ghi chữ "🗑 Xoá món" / "🗑 Món đã xoá (N)"; code bỏ emoji theo luật GIAODIEN4b A4a. Lệch phiếu có lý do, nhưng chỉ ghi trong commit, chưa vào mục Phát hiện của trang_thai.md.

NGHIỆM THU: 6/8 mục có bằng chứng · mục thiếu: A6 (bài thử + 38 đột biến có, nhưng kết quả `npm test`, `--day-du`, `/ra-soat`, `cong.js chay` chưa ghi), A7 (thử tay — CHƯA KIỂM được bằng máy)
- A0 ✓ ke_hoach.md mục A0.1–A0.4. Phía client/src liệt kê chưa đủ, nhưng tôi grep `san_pham` ở client: chỉ KhoiCongThuc tra tên theo id, và đã vá.
- A1 ✓ A1a–d + BV-066-COT. Nhánh "bỏ qua khi chưa có bảng" (066:7) không có ca riêng; cùng khuôn bước 024.
- A2 ✓ A2a–v, A6a–c, A2p (bấm cùng lúc), MON_DA_XOA ở cả ghiMon và ghiLuuMon (mon.js:111, 301).
- A3 ✓ A3a–i cho quầy / App / xem trước / Kho / tích điểm / cách pha / thứ tự. Màn khách, gói, combo, voucher, quảng cáo dựa vào quy tắc "đã xoá thì tắt bán" (đã kiểm: chỉ xoaMon và ghiMon ghi is_active của món đã có; /price, /batch/prices, /thong-tin chỉ INSERT món mới) + đột biến VS-XOA-QUEN-AN. "Đơn cũ giữ tên" chỉ kiểm ở mức CSDL.
- A4 ✓ A4a–i, đột biến tách giao dịch BẮT đúng chỗ.
- A5 ✓ A5a–r (dựng màn thật; A5p–r chỉ dò chuỗi mã nguồn — kiểm "có mặt" theo E13, quyền ở giao diện không được dựng thật vì bài giả hasPermission luôn true).
- A6 ✗ thiếu ghi kết quả bốn cổng.
- A7 CHƯA KIỂM.

CHƯA SOÁT ĐƯỢC:
- Không chạy `npm test`, `--day-du`, `cong.js chay` (theo lệnh). Kiểm dist chỉ bằng grep: client/dist có `kem_mon=1`, 0 emoji 🗑; commit dist 79e3b6d5 sau lần sửa src cuối f9e69ed3. Chưa so băm dist với src.
- Chỉ chạy 2/38 đột biến; 36 còn lại tin theo trang_thai.md.
- Chưa xem trang mẫu tab ⑨ (artifact ngoài kho) để so giao diện.
- Chưa đọc hết CHECKLIST_CODE.md, chỉ đối chiếu các mục E11–E13 và P1.
- Chưa đo Turso thật.
- Còn sót hai thư mục tạm: /tmp/dotbien_xoamon1_ji7rwhk2 (bản sao đột biến tôi dựng tay; người gác không cho xoá ngoài thư mục nháp) và /tmp/claude-0/s/790864707881/scratchpad/goc (cây gốc 0e1561a0). Không đụng file nào trong kho.

BÀI HỌC:
- KHOÁ: thêm ca "nhóm gốc còn món: bút chì KHÔNG mời xoá" — hoặc gắn cờ `goc` vào nhom_mon giống `co_dinh` — để nút không bao giờ dẫn tới 409 chắc chắn.
- KHOÁ: mỗi vế của "MỘT vị từ cho danh sách và dòng gửi lên" phải có ca + đột biến riêng (Q1 mới khoá vế danh sách).
- NGUYÊN TẮC (K1): câu giải thích chênh số ca giữa gốc và bản vá phải lấy từ lần chạy thật (đếm nhóm sập), không suy ra.
- NGUYÊN TẮC (K1/K4): kế hoạch đã duyệt có quyết định đảo lại một câu trong kế hoạch (Q4) thì sửa luôn câu đó và nhãn "CHỜ DUYỆT"; tên đột biến trong kế hoạch phải khớp dot_bien.py.
- NGUYÊN TẮC: thêm trường đắt (quét bảng lớn) vào route đang được gọi thường xuyên thì phải nêu chi phí trong kế hoạch, hoặc chỉ tính khi cần.
```

## Vòng sửa 1 (theo hai báo cáo soát lần 1)
| Lỗi soát báo | Xử lý | Bằng chứng |
|---|---|---|
| `ghiMonDuocThem` gỡ topping khỏi món đã xoá (K4) | `mon.js` chỉ duyệt món chưa xoá | ca A0d ĐỎ trước vá (59c7491d: `M2 []`), xanh sau; BV-DUOC-THEM-LOC-DA-XOA |
| nút "Xoá nhóm" mời xoá nhóm gốc (409 chắc chắn) | `MA_NHOM_GOC` dời về `utils/topping.js` (một nguồn); `docSanPham.nhom_mon` thêm `goc`; `DanhSachMon` ẩn Xoá nhóm khi `goc` | A3j, A5s; BV-NHOM-GOC-SV · BV-NHOM-GOC-UI |
| `so_don` quét bảng đơn mỗi lần mở món | `trang-thai?xoa=1` mới thêm `so_don` / `thanh_phan_cua` (tham số mặc định — lời gọi cũ không đổi); XoaMon gửi `?xoa=1` | A2w (không ?xoa=1 → không có trường); VS-DEM-MOI-LAN · BV-XOA-QUERY-SV · BV-XOA-QUERY-UI |
| Q1 vế "dòng gửi lên" chưa có ca | Q1c gửi ĐỦ dòng + L → 400 KHO_DONG_LA; Q1d K5 không L → 200 | Q1c ĐỎ trên gốc (HTTP 200); VS-KIEM-KE-GUI-LECH (hai vị từ lệch) |
| `bang_chung_do.txt` câu chênh số ca sai (K1) | viết lại từ lần chạy `--het` (thêm cờ `--het` cho dot_bien.py) | `bang_chung_do.txt` |
| `ke_hoach.md` nhãn CHỜ DUYỆT, A2 "ghiLuuMon KHÔNG chặn", dòng A0.1 "tick cũ vô hại", tên đột biến dự kiến | sửa ba câu; danh sách đột biến trỏ về bảng thật ở trang_thai | `ke_hoach.md` |
| chú thích `mon.js` "không ghi giá / công thức… vào món đã xoá" hứa quá | ghi đúng: chỉ màn sửa món; đường giá SX / ảnh / `PUT /kho/san-pham` không chặn vì không ghi `is_active` | `mon.js` nhánh else `ghiLuuMon` |
| ca kế hoạch hứa mà không có (đơn cũ / báo cáo / tạo đơn / quảng cáo / pha chế / chép nhóm / bật lại món ẩn) | KHÔNG thêm ca (bài thử đã ~500 dòng, gấp đôi ngân sách 250): thay bằng căn cứ đọc code dưới đây + ghi CHƯA KIỂM | grep bên dưới |

Căn cứ thay cho ca hứa (đọc trong lượt này):
- Đơn cũ / báo cáo: `grep -n "JOIN pos_products" server/routes/orders.js server/routes/reports.js` → 0 dòng — tên đọc từ `pos_order_items.product_name`, xoá món không đụng bảng này
  (A2i chỉ là ca bảo vệ "xoá không ghi pos_order_items", không chứng minh màn đọc — đúng như soát nói).
- Tạo đơn món đã xoá: `orders.js:443,448` đòi `is_active = 1`; món đã xoá luôn `is_active = 0` (A2d, VS-XOA-QUEN-AN) và không bật lại được (A2l–n).
- Chép topping cả nhóm: `products.js` `/:id/chep-nhom` chỉ đọc / ghi món `is_active = 1` → món đã xoá không bị chép vào.
- Quảng cáo: `quang-cao.js:141` kiểm "mã món tồn tại" không lọc → tạo quảng cáo trỏ món đã xoá vẫn được (như món ẩn hôm nay) — Q2 chốt không đụng quảng cáo → ghi Phát hiện.
- `/kho/pha-che` (`phaChe.js:23`) chỉ đọc tên theo id của dòng phiếu — món đã xoá vẫn có tên.

### Sau vòng sửa 1 — kiểm chung
- `node cong_cu/thu_XOAMON1.js` → 76 đạt · 0 hỏng · 76 ca. `python3 viec/XOA-MON-1/dot_bien.py` → 45 đột biến · BẮT 45 · SỐNG 0 · HỎNG 0 · LẠC 0 (đối chứng XANH 76).
- `(cd client && npm run build)` sau sửa `client/src/` cuối (adcd27f2) → dist ở 933f6956.
- `npm test -- --day-du` trên 933f6956 → `ĐẾM PASS 177 · FAIL 0 · CẢNH BÁO 1`.
