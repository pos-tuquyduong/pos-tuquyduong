# GIAO-MA-1 — kế hoạch

## Cập nhật 04.12 (sau chat bàn 46 — các mục bên dưới là bản đầu, đọc kèm mục này; chỗ nào lệch thì mục NÀY thắng)
- **Phương án chốt: A + B ghép**, không chờ chạy thử Ahamove. Báo phí hỏi hai lần (không mã / có mã). Chênh > 0 → giảm = chênh (nguồn `ahamove`); chênh = 0 hoặc thiếu số →
  số chủ quán khai trên phí gốc: "X đồng" hoặc "Y %, tối đa Z" (nguồn `khai`), không âm, không vượt phí gốc. Hành vi thật của `promo_code` vẫn CHƯA KIỂM.
- **Phạm vi thêm 4 file** (đã được chat duyệt): `orders.js`, `donApp.js`, `giuCho.js`, `donThu.js`. Bill in (`hoaDon.js` cả hai nơi) vẫn NGOÀI → `trang_thai.md` câu A.
- **Dữ liệu (bước 051):** `pos_ma_ahamove` (kieu mot_lan | nhieu_luot, kieu_giam dong | phan_tram, gia_tri, tran, luot_tong, han, hong, lo) + `pos_ma_ahamove_dung` (giu | dung | tra).
  Còn lượt suy từ dữ liệu, không timer: dòng `giu` chỉ tính khi phiên còn `cho` và chưa hết hạn. Thêm cột trên báo phí / chuyến: `ma_aha_id, giam_aha, nguon_giam` (+ chuyến: `che_do_aha, phi_goc, ma_hong`).
- **Tên trường /api/kh (bản hẹn App KH 04.12 19:10, thay `giam_aha` ở mục 3.6):** `giam_ma_ahamove` ở `/giao/bao-phi` (số | null), phần tử `giam[] { loai: "ma_ahamove", so_tien }` (không có `ma`) đặt TRƯỚC voucher ship; `phi_giao` giữ nghĩa phí gốc + thêm giam_aha khi tính. Hợp đồng v33 (số tạm).
- **Chốt muộn mất mã** (phiên hết hạn, đơn khác lấy mã): đơn VẪN tạo theo giá đã thu, chuyến `ma_hong = 1`, quán bù (mục 3.3).
- **Đã chọn cách ngắn:** MỘT lời gọi `tinhUuDai` (`uuDaiVoiPhi`) dùng hai lần; MỘT hàm `nhaMa` cho ba đường nhả; `chenhRieng` dùng ở `danhSach` + `doiSoatGiao`.
- **Ca thử / đột biến thực tế:** `thu_GIAOMA1.js` 61 ca; `dot_bien.py` 35 đột biến (bảng ở `trang_thai.md`). Bài cũ thêm trường: `thu_KHMUA2` A2a, `thu_GIAOTOADO1` T9/T10.

---

Máy: Claude Code (phiên cấu hình `claude-sonnet-5-5`, phiếu soạn cho Opus — chat soát cân nhắc). Gốc: `viec/GIAO-MA-1` @ `9efbd48` (main `883f237`).

## 0. Tóm tắt lời thường
Quán có một **kho mã giảm phí Ahamove** (dán danh sách mã dùng 1 lần, hoặc một mã nhiều lượt). Đơn GIAO mà tiền món khách thật trả ≥ ngưỡng (mặc định 100.000đ)
thì máy tự gắn một mã: gửi mã cho Ahamove lúc báo phí / gọi xe. Phần Ahamove giảm: hoặc **cho khách** (phí giao khách trả ít đi, hiện dòng "Mã Ahamove −X"),
hoặc **quán giữ** (khách trả đủ, quán trả Ahamove ít đi, Đối soát ghi riêng). Mã hỏng lúc gọi xe → khách không trả thêm, quán bù, Đối soát ghi.
**Cập nhật vòng sửa 3 (04.12):** ba câu hỏi ban đầu đã được chat bàn 46 + chủ quán trả lời (xem phần "Cập nhật 04.12" ở đầu file) và code đã làm xong. Còn mở: `trang_thai.md` › `## Câu hỏi` A–D (bill in, push, ngưỡng có tính gói / thẻ, mã hỏng vĩnh viễn).

## 1. Code thật đã đọc (lượt này — file:dòng)
| Khẳng định | Nguồn |
|---|---|
| Phí ship của đơn giao lấy từ `pos_giao_bao_phi.phi`, KHÔNG từ số màn hình gửi | `server/routes/orders.js:794`, `server/utils/giaoHang.js:159-161` |
| Chuỗi tính: `uuDai` (hàm thuần) nhận `phiGiao: finalShippingFee`, trả `giam_ship` → `phiKhachTra = finalShippingFee − giamShip` → `total` | `orders.js:835-856`, `server/utils/uuDai.js:26,65,98` |
| Cột `shipping_fee` = phần khách trả; `giam_ship` = phần quán bù (voucher ship) | `orders.js:855,982` |
| Chuyến ghi `phi_khach = phiKhachTra` (đơn giao: `bp: {...baoPhiGiao, phi: phiKhachTra}`) | `orders.js:1115`, `giaoHang.js:189-196` |
| Gọi xe: `taoChuyenMoi` gọi `aha.baoPhi` rồi `aha.taoChuyen`; `chenh = phi_that − phi_khach` (dương = quán bù) | `giaoHang.js:370-374` |
| `ahamove.js` hiện KHÔNG gửi trường mã khuyến mãi nào (baoPhi :80, taoChuyen :94); lỗi 4xx → `AHAMOVE_TU_CHOI` | `ahamove.js:80-99,41-43` |
| Phiên thanh toán giữ hàng / voucher theo "phiên `cho` còn hạn" (hết hạn tự nhả, không cron) | `voucherCode.js:87-93`, `giuCho.js:1-11` |
| Đối soát giao: `quan_bu` / `quan_du` cộng theo `chenh` của chuyến ĐÃ CHẠY (`daChay`) | `giaoHang.js:618-634` (doiSoatGiao), `doiSoat.js:173` |
| Đường nhả chuyến chưa gọi xe: huỷ đơn `chotHuyGiao` :224, xoá đơn `xoaDonGiao` :236, duyệt hoàn `dongChuyenKhiHoan` :249 | `giaoHang.js` |
| App: báo giá đã có `giam[]` loại `voucher_ship`, `phi_giao = shipping_fee + giam_ship` | `donApp.js:259,277-278` |
| Quầy hiện "Phí giao Ahamove" + "Giảm phí giao" | `client/src/pages/BanHang/BanHangMoi.jsx:468-469`; hoá đơn `client/src/utils/hoaDon.js:183-188` |
| Cài đặt giao hàng: màn `CaiDat/GiaoHang.jsx` (91 dòng), kiểm khoá `giao_*` ở `giaoHang.js:54-68` | đã đọc |
| `grep promo_code / ma_giam` trong `giaoHang.js` / `ahamove.js` = 0 (phiếu cũng ghi) | đã chạy |

## 2. Ahamove nhận mã thế nào — **CHƯA đọc được tài liệu thật**
Máy mây KHÔNG mở được `developers.ahamove.com` (tác tử đọc trang báo `getaddrinfo ENOTFOUND` — host ngoài danh sách mạng của phiên). Chỉ có **bản tóm tắt tìm kiếm**:
- `promo_code`: chuỗi, TÙY CHỌN, ở cấp cao nhất thân `POST /v3/orders/estimates` và `POST /v3/orders` ("Promo code to discount shipping fee"; ví dụ `AHMKM`).
- **Không tìm thấy:** trường phản hồi nào cho thấy phí sau/trước mã (`total_price` có phải đã trừ mã? `total_fee` là trước mã? — GIAO-3 chỉ ghi "total fee trước khuyến mãi", chưa đối chiếu thật);
  mã sai / hết hạn thì **báo lỗi 4xx hay lặng lẽ bỏ qua**; báo phí (estimates) có áp mã hay chỉ lúc tạo chuyến.
→ Theo phiếu B2: không đọc được → `## Câu hỏi` (`trang_thai.md`, câu 1). Kế hoạch dưới đây làm sẵn theo giả định "estimates áp mã và `total_price` là phí sau mã", **mọi giả định ghi CHƯA KIỂM**, tên trường nằm ở MỘT chỗ (`ahamove.js`) để đổi khi có tài liệu.

## 3. Thiết kế — phương án A / B cho từng phần

### 3.1 Số tiền giảm lấy ở đâu (quyết định lớn nhất)
- **A (đề xuất): hỏi Ahamove hai lần lúc báo phí** (không mã / có mã, song song) → `giam_aha = phí_không_mã − phí_có_mã`, lưu vào báo phí cùng mã đã thử. Số khách thấy = số Ahamove thật sự giảm. ~+60 dòng, +1 lời gọi Ahamove mỗi báo phí khi bật + còn mã.
  Báo phí có mã mà Ahamove TỪ CHỐI (4xx) trong khi báo phí không mã đã qua → mã hỏng: đánh dấu hỏng, thử mã kế (tối đa 3), hết → không mã. BẬN / mất mạng ở lần có mã → không gắn lần này, KHÔNG đánh dấu hỏng (mã tốt không bị đốt oan — K5). Giảm = 0 → không gắn, không đánh dấu hỏng, ghi log.
- **B (dự phòng nếu estimates không áp mã): chủ quán nhập "giảm X đồng" cho từng lô mã**; máy tin số đó, lúc gọi xe Ahamove tính thật, chênh vào `chenh` như hôm nay. Ít gọi Ahamove, nhưng số khách thấy có thể lệch số thật → quán gánh. Chỉ dùng khi chủ quán / chat thử xác nhận estimates bỏ qua mã.

### 3.2 Dữ liệu — bước `051_ma_ahamove.js` (chỉ THÊM, `themCot` / `CREATE TABLE IF NOT EXISTS`)
- `pos_ma_ahamove` (id, ma UNIQUE, luot_tong, han, hong, tao_luc, nguoi_tao, lo) — `luot_tong = 1` cho kiểu "dán danh sách"; kiểu "nhiều lượt" = số lượt. MỘT mô hình cho cả hai kiểu (hàm chọn một chỗ).
- `pos_ma_ahamove_dung` (id, ma_id, phien_id NULL, order_id NULL UNIQUE-khi-có, trang_thai 'giu' | 'dung' | 'tra', luc) — lượt đang giữ cho phiên (còn hiệu lực khi phiên `cho` + còn hạn, như voucher) hoặc đã dùng cho đơn.
- Cột mới: `pos_giao_bao_phi.ma_aha_id, phi_ma` · `pos_giao_chuyen.ma_aha_id, giam_aha, che_do_aha, ma_hong`.
- Cài đặt (khoá `giao_*`, kiểm ở `KIEM` của `giaoHang.js`): `giao_ma_bat` (0/1), `giao_ma_nguong` (mặc định 100000), `giao_ma_che_do` (`cho_khach` | `quan_giu`, mặc định `cho_khach`). Hằng số `MA_SAP_HET = 5` có tên.
- Bảng mới vào `BACKUP_TABLES` (`backup.js:120` — sổ tiền → thêm cả danh sách bảng tiền không khôi phục ở `:187`), và phân loại ở `donThu.js` (`BANG_KHONG_DON` / `THU_TU_XOA`) để dọn dữ liệu thử không sót. `donThu.js` không có trong Phạm vi → **ghi `## Phát hiện`, xin thêm** (câu 3 ở `trang_thai.md`).
- Mã là bí mật thương mại (A3): API danh sách trả mã CHE giữa cho nhân viên thường, đủ cho owner / manager; mã KHÔNG vào log, KHÔNG vào thân trả cho App KH, KHÔNG vào bản sao lưu gửi ra ngoài ngoài chính bảng backup hiện có.

### 3.3 Chọn + giữ mã (MỘT hàm `server/utils/giaoHang.js`, dùng chung quầy / App)
Câu giành một lệnh: `INSERT INTO pos_ma_ahamove_dung (...) SELECT ... WHERE (đếm lượt giữ còn hiệu lực + đã dùng) < luot_tong AND chưa hết hạn AND hong = 0` → kiểm `changes` (điều kiện chặn đua nằm TRONG câu ghi — LUAT_XAY_APP mục 5). Thứ tự: hết hạn trước dùng trước, rồi id nhỏ trước.
- **Báo phí** chỉ THỬ mã (không giữ); `ma_aha_id` ứng viên lưu trên báo phí.
- **Tạo phiên / tạo đơn:** `taoDon` tính `tienMon` (sau hạng, mã, voucher món, KHÔNG gồm phí) từ chính kết quả `uuDai` lượt đầu (hàm thuần, gọi lại lượt hai với `phiGiao` mới nếu gắn mã). `tienMon ≥ ngưỡng` + đơn giao (có `baoPhiGiao`) + báo phí có ứng viên → giành lượt (phiên: trạng thái `giu` gắn `phien_id`; đơn: `dung` gắn `order_id`, trong cùng giao dịch tạo đơn). Giành thua (người khác lấy trước) → ROLLBACK + 409 `MA_AHA_DA_HET` để quầy / App tính lại (cùng khuôn `BAO_PHI_DA_DUNG` ở `orders.js:1115-1117`) — KHÔNG đổi `total` giữa chừng vì `total` + kiểm tiền đã tính trước giao dịch (soát: `orders.js:883-1006` rồi mới `beginTransaction` :1033). Không gọi Ahamove trong giao dịch.
- **Chốt từ phiên:** dùng đúng lượt phiên đã giữ (không chọn lại) → số tiền phiên đã thu không đổi. **Chốt MUỘN** (cờ `muon`, `giuCho.js:164-177`: tiền QR về sau khi phiên hết hạn — lượt giữ đã nhả kiểu lười, có thể bị đơn khác lấy): giành lại được thì dùng; không được thì đơn VẪN lập theo số phiên đã thu (tiền khách đã về) và chuyến đánh dấu `ma_hong = 1` — đúng khuôn B4 (quán bù, Đối soát ghi), không từ chối đơn đã thu tiền.
- **Thứ tự trừ:** `finalShippingFee` ← `phi_gốc − giam_aha` (cho khách) rồi mới vào `uuDai` (voucher ship tính trên phần còn lại); quán giữ: `finalShippingFee = phi_gốc`, `giam_aha` chỉ ghi lên chuyến.
- **Nhả mã:** huỷ đơn trước khi gọi xe (`chotHuyGiao` khi `ma_ahamove` còn rỗng), xoá đơn (`xoaDonGiao` — nhả TRƯỚC câu `DELETE` ở :241, nếu không mất `ma_aha_id`), duyệt hoàn khi chuyến chưa gọi xe (`dongChuyenKhiHoan` :249 — một câu UPDATE trần áp cả `chuyen_huy` / `giao_loi` đã có `ma_ahamove`, nên `nhaMa` kiểm `ma_ahamove IS NULL`, KHÔNG dựa vào trạng thái) → lượt về `tra`. Đã từng gọi xe → mã coi như đã tiêu (Ahamove đã nhận mã).
  K4: ba đường này CÙNG khuôn "chuyến chưa gọi xe" — dùng MỘT hàm `nhaMa(tx, orderId)`; ba chỗ gọi, mỗi chỗ một ca thử.

### 3.4 Gọi xe (B4)
`taoChuyenMoi` đọc `ma_aha_id` của chuyến → truyền `promo_code` cho `baoPhi` + `taoChuyen`. Ahamove TỪ CHỐI (4xx, tức chưa tạo chuyến) → thử lại KHÔNG mã (cùng mã theo dõi — không tạo trùng), thành công → `ma_hong = 1`, `phi_that` = phí thật → `chenh` tự ra phần quán bù (khách không trả thêm); mã đánh dấu hỏng. Thử lại không mã mà vẫn lỗi → đường lỗi như hôm nay (không đổi). "Gọi lại / Tìm lại / tài xế huỷ tự tìm lại" dùng lại mã của đơn (CHƯA KIỂM: Ahamove có tính mã lần hai không — nếu từ chối thì rơi đúng nhánh `ma_hong` ở trên).

### 3.5 Đối soát (K) — `doiSoatGiao`
Thêm trường, giữ nguyên trường cũ khi không có mã (K5): `giam_aha_khach` (cho khách, đã chạy) · `quan_duoc_giam_aha` (quán giữ, đã chạy, mã không hỏng) · `quan_bu_ma_hong` (trong đó của `quan_bu`). Với "quán giữ", `chenh` âm do mã không được lẫn vào `quan_du`: `quan_du` / `quan_bu` tính trên `chenh + (quán giữ && !ma_hong ? giam_aha : 0)`. MỘT hàm `chenhRieng(c)` dùng ở HAI chỗ: `doiSoatGiao` và `danhSach` (`giaoHang.js:568` đang hiện `chenh` thô → quán giữ sẽ hiện "quán dư" sai); cột `chenh` (ghi ở :354, :373, :456) KHÔNG đổi. Màn Đối soát hiện 3 dòng mới chỉ khi > 0.

### 3.6 Giao diện + App
- **Cài đặt › Giao hàng** (`CaiDat/GiaoHang.jsx`): công tắc bật, ngưỡng, công tắc "Cho khách / Quán giữ", ô dán danh sách (mỗi dòng một mã, hạn chung), form "một mã nhiều lượt" (mã + lượt + hạn), bảng mã / kiểu / còn / hạn (che giữa với người không phải quản lý), dải vàng "sắp hết" khi còn ≤ 5 (cũng hiện ở màn Giao hàng). Dán trùng mã → báo, không ghi đè. Xoá / vô hiệu một mã chỉ cho owner / manager.
- **Quầy** `BanHangMoi.jsx:468`: dòng "Phí giao Ahamove" phải hiện PHÍ GỐC (`shipping_fee + giam_ship + giam_aha`) — hiện đang là `shipping_fee + giam_ship` (soát) nên nếu chỉ thêm dòng "Mã Ahamove −X" thì khách bị trừ hai lần trên màn hình. Thứ tự dòng: phí gốc → "Mã Ahamove −X" → "Giảm phí giao −Y". `giam_aha` đi theo câu trả `taoDon` / tinh-thu (như `giam_ship`).
- **Hoá đơn** `client/src/utils/hoaDon.js:183-188`: cùng thứ tự; số liệu qua `giaoTrenHoaDon` (`giaoHang.js:614`, trong Phạm vi) vì `routes/hoaDon.js` ngoài Phạm vi.
- `donApp.js:437` (`cach_nhan` suy từ `shipping_fee > 0 || giam_ship > 0`): thêm `giam_aha > 0`, nếu không mã Ahamove giảm hết phí thì đơn giao bị coi là `tai_quan`.
- **Bản hẹn /api/kh (C1):** báo giá (`donApp.js:278`) giữ `phi_giao` = phí GỐC (hợp đồng :91 — KHÔNG đổi nghĩa) và thêm một dòng vào `giam[]` loại mới `ma_ahamove` (khuôn `voucher_ship`; hợp đồng :312 dặn App hiện nguyên mã lạ) + trường `giam_aha` (số nguyên đồng | `null`, đúng phiếu C1); công thức `tong = tam_tinh − Σ giam + phi_giao` GIỮ NGUYÊN. `giam_aha = null` khi quán giữ. Lưu ý: phiếu C1 nói "báo phí" nhưng tiền món chưa biết ở `/giao/bao-phi` (`kh/giao.js:49-56`) → trường đặt ở BÁO GIÁ; chat soát xác nhận. Mã KHÔNG bao giờ ra App. CÙNG PR: sửa `HOP_DONG_API_KH.md` + `PHIEN_BAN` 26 → 27 + nhật ký + khối máy đọc; `thu_HOPDONG_KH.js` phải xanh. App cũ không hiểu trường mới vẫn đúng tiền (chỉ không hiện dòng).

## 4. Chọn phương án (ít dòng nhất mà đạt nghiệm thu)
Ước lượng A: server ~230 dòng (giaoHang.js ~150, ahamove.js ~15, orders.js ~25, nang_cap ~40) + client ~120 + bài thử ~400 → vượt "~300 dòng code" của phiếu ~ +50. Cắt được: bảng một mô hình (không hai bảng kiểu), một hàm chọn+giữ, một hàm nhả. B ít hơn ~40 dòng nhưng số khách thấy không còn là số Ahamove thật → **chọn A**, B chỉ khi câu 1 trả lời "estimates bỏ qua mã".

## 5. Ca thử `cong_cu/thu_GIAOMA1.js` ↔ Nghiệm thu (đều ĐỎ trên gốc — hôm nay không có bảng, không có `promo_code`)
| Nghiệm thu | Ca |
|---|---|
| A1 | cài đặt bật / ngưỡng / chế độ: giá trị sai → 400; mặc định 100000 + cho khách; chỉ owner / manager sửa |
| A2 | dán 3 mã → còn 3; dán trùng → báo; một mã 4 lượt → còn 4; nhắc "sắp hết" đúng ở 5 / 6 mã (ngay dưới / bằng / ngay trên) |
| A3 | nhân viên thường thấy mã che giữa; owner thấy đủ; mã không có trong log / câu trả App |
| B1 | tiền món 99.999 / 100.000 / 100.001 (ngay dưới / bằng / ngay trên); đơn tự lấy KHÔNG gắn; hai đơn cùng lúc mã 1 lần → chỉ một đơn có mã; mã nhiều lượt trừ đúng lượt; hết hạn trước dùng trước; phiên `cho` hết hạn → lượt nhả; huỷ / xoá / duyệt hoàn trước gọi xe → nhả (3 ca); sau gọi xe huỷ → KHÔNG nhả |
| B2 | Ahamove giả: nhận `promo_code`; từ chối mã ở báo phí → mã kế; BẬN ở báo phí → mã KHÔNG bị đánh hỏng; hết mã → đơn như hôm nay |
| B3 | cho khách: dòng −X + `total` đúng + thứ tự Aha trước voucher ship (số tính tay qua phân số lẻ); quán giữ: khách trả đủ, Đối soát ghi `quan_duoc_giam_aha`, `quan_du` không lẫn |
| B4 | từ chối mã lúc gọi xe → khách không trả thêm, `ma_hong`, `quan_bu_ma_hong` = chênh, không tạo hai chuyến |
| C1 | báo giá App có `giam_aha` (số / null), mã không lộ, hợp đồng khớp |
| K5 (đường hợp lệ) | kho trống / tắt / ngưỡng không đạt: đơn giao chạy y như hôm nay — MỌI `thu_GIAO*.js` + `thu_KHMUA2.js` xanh; đơn tự lấy; voucher ship một mình |
| Hai người cùng bấm (đụng tiền) | hai phiên song song cùng ứng viên mã 1 lượt → đúng một thắng; hai máy gọi xe cùng lúc không tiêu hai lượt |

**Đột biến** (`dot_bien.py`, mỗi cái một dòng tên nguyên): `BV-` gỡ điều kiện lượt khi giành (hai đơn cùng mã) · `BV-` gỡ nhả mã khi huỷ / xoá / hoàn (3 cái) · `BV-` bỏ kiểm ngưỡng · `BV-` áp mã cho đơn tự lấy · `VS-` so `>` thay `≥` · `VS-` trừ voucher ship trước mã Aha · `VS-` đánh dấu mã hỏng khi chỉ BẬN · `VS-` không thử lại không-mã khi mã từ chối lúc gọi xe · `VS-` `quan_du` lẫn phần quán giữ · `BV-` bỏ che mã. Có đối chứng (bản chưa đột biến xanh).

## 6. Đường song song cần canh (K4) — grep trước khi sửa
`finalShippingFee` / `phiKhachTra` (orders.js: 794, 797, 835, 855, 982, 1026, 1115, 1382 — mọi chỗ tính điểm / tiền đã trả đọc `shipping_fee`: `diemThat.js:13,50`, `tienDaTra.js:23` đều trừ `shipping_fee` nên **đúng tự nhiên** vì cột = phần khách thật trả — kiểm bằng ca "đơn có mã → điểm / hoàn đúng"); tạo đơn quầy vs tinh-thu vs phiên vs App (`donApp.js`) cùng đi qua `taoDon`; ba đường nhả (3.3); hai chỗ gọi `aha.baoPhi` (`taoBaoPhi` :150, `taoChuyenMoi` :370) và hai chỗ gọi `aha.taoChuyen`; hủy đơn / hoàn tiền / xoá đơn đối với mã đã dùng; `.catch(() => {})` rỗng trong vùng sửa (K4 bổ sung 12.11).

## 7. Luồng hợp lệ phải KHÔNG bị chặn (K5)
Đơn giao khi tắt công tắc · kho trống · mã hết hạn · mã hỏng hết · tiền món < ngưỡng · đơn tự lấy · đơn App chưa có mã · đơn có voucher ship (số giữ nguyên khi không có mã) · dữ liệu cũ trên production (chuyến cũ không cột mới → `COALESCE`/mặc định 0) · báo phí của đơn cũ chưa dùng (`ma_aha_id` NULL) · mua gói / thẻ / nạp (không giao) · Ahamove chưa cài.

## 8. Ngoài Phạm vi / chưa kiểm — ghi trước
- `server/utils/donThu.js` (dọn dữ liệu thử) không có trong Phạm vi nhưng phân loại mọi bảng (`donThu.js:52-57`) — bài thử bộ kiểm có thể đỏ nếu bảng mới không được phân loại → câu 3 ở `trang_thai.md`.
- Chưa chạy bất cứ thứ gì trên Ahamove thật / thử; mọi hành vi `promo_code` là CHƯA KIỂM tới khi có câu 1.
- Nhắc "sắp hết" ở màn Giao hàng: nếu `Giao hàng` (màn thẻ) nằm ngoài `client/src/pages/**` thì chỉ làm ở Cài đặt — ghi Phát hiện.

## 9. Sửa sau soát bằng agent phụ (04.12, chỉ đọc — kết quả đầy đủ ở `trang_thai.md`)
- **Phạm vi thiếu 4 file** (xin thêm ở `## Câu hỏi` câu 3): `server/routes/orders.js` (tiền món chỉ có sau `tinhUuDai` :833-855; giữ ≤ ~25 dòng, dồn logic về `giaoHang.js`), `server/utils/donApp.js` (:259, :278, :437), `server/utils/giuCho.js` (tạo phiên :95-120, chốt :151-177), `server/utils/donThu.js` (bảng mới có cột `order_id` → có thể thuộc `BANG_THEO_DON` :36 chứ không phải `BANG_KHONG_DON`; đọc lại khi làm).
- **Có thể rút ngắn (chọn khi duyệt):** (i) bỏ bảng `pos_ma_ahamove_dung`: lượt giữ suy từ phiên `cho` còn hạn (khuôn `voucherDangGiu`, cần cột mã ở phiên), lượt đã dùng = `pos_giao_chuyen.ma_aha_id` — bớt 1 bảng + trạng thái `tra`, đổi lại câu giành phải đếm hai nguồn; (ii) nếu câu 1 xác nhận `total_fee` = phí trước mã, `total_price` = phí sau mã thì MỘT lời gọi estimates đủ (`giam = total_fee − total_price`, `ahamove.js:67-69,86`) — tránh nhân đôi lời gọi, trần App 20 lượt / giờ (`kh/giao.js:20`) giữ nghĩa.
- **Ca thử thêm vào bảng mục 5:** A2 hạn chung + mã hết hạn không tính "còn" + dòng rỗng / sai khi dán + sắp hết theo LƯỢT (5/6) + dải vàng ở màn Giao hàng; A3 manager thấy đủ, nhân viên thường không lấy được mã đủ qua API; B1 "thanh toán xong → mã thuộc đơn", huỷ phiên (khác hết hạn), ngưỡng tính trên tiền món SAU hạng / mã / voucher món, App đi trọn báo giá → phiên → chốt, chốt muộn phiên hết hạn; B2 đường mã tốt (`promo_code` đi cả `baoPhi` lẫn `taoChuyen` lúc gọi xe), thử tối đa 3 mã rồi chạy không mã; B3 dòng "Mã Ahamove −X" trên màn quầy + bill, quán giữ KHÔNG hiện dòng cho khách; B4 thử lại không mã mà vẫn lỗi → đường lỗi như hôm nay; C1 quán giữ → `giam_aha = null`; D3 / D4: `npm test`, `--day-du`, `/ra-soat`, `/soat-bao-mat`, cổng chạy và hai bước thử tay ghi ở báo cáo cuối.
- **Đường song song thêm:** `taoChuyenMoi` đi qua 3 đường (`goiXe` :331, tự tìm lại sau tài xế huỷ :439, nhận lại chuyến cũ :354); "Tìm lại" huỷ chuyến cũ (:308) rồi tạo chuyến mới cùng mã → Ahamove có thể tính mã hai lần (CHƯA KIỂM — nếu từ chối thì rơi nhánh `ma_hong`); App huỷ đơn → huỷ phiên (`donApp.js:304,394,535`) → mã nhả kiểu lười, cần ca.
