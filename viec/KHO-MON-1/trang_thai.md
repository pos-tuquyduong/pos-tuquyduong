# KHO-MON-1 — trạng thái

## Đối chiếu bản chụp (bước 1, 30.11.2026)
- Nhánh: `viec/KHO-MON-1` · cây sạch (chỉ file `??` không có) · kho nông (`--is-shallow-repository` = true) nhưng không cần tải thêm.
- `git fetch origin viec/KHO-MON-1` → HEAD `252cb37` · FETCH_HEAD `252cb37` (bằng nhau, không kéo).
- `git log --oneline -3`:
  ```
  252cb37 PHIEU: KHO-MON-1 — da ghep KH-MUA-2, TOPPING-2 ghep sau, buoc 041 — chat ban 43
  b647fa5 Ghep viec/KH-MUA-2 (#116, gom #114 + #115) vao viec/KHO-MON-1 truoc khi may viet ke hoach — chat ban 43
  b830fd5 KH-MUA-2: chat soat lan cuoi + ghep GIAO-DIEN-4b/MATKHAU-1, buoc 039, v23, HEAD DA KIEM 21529572 — chat ban 43
  ```
- Có commit `PHIEU: KHO-MON-1` (`252cb37`).

## Đang ở
Chủ quán DUYỆT kế hoạch 30.11 (đồng ý cả 6: Q1a · Q1b · Q2 · Q3 · Q4 · Q5 · Q6). Chat bàn 43 ghép TOPPING-2 → nhánh ở `d6a04214`.
Làm tiếp (`tiep`) — bước 1 lần 2: nhánh `viec/KHO-MON-1`, cây sạch, HEAD `d6a04214` = FETCH_HEAD `d6a04214` (hook mở phiên đã kéo 2f4456dd → d6a04214):
```
d6a04214 Ghep viec/TOPPING-2 (#117, f281693b + HEAD DA KIEM) vao viec/KHO-MON-1 truoc khi may lam — chat ban 43
95b11532 TOPPING-2: chat soat lan cuoi + ghep main, v24, HEAD DA KIEM f281693b — chat ban 43
f281693b Ghep main 7aabcfbb (#114 #115 #116) vao viec/TOPPING-2 — chat ban 43: hop dong /api/kh v22 -> v24 (sau MATKHAU-1 v22 + KH-MUA-2 v23), T60 + dot bien BV-hop-dong theo v24, build lai client/dist
```
Bước 4–6 xong; soát lần 1 + 2 KHÔNG ĐẠT → vòng sửa 1, 2 (xem dưới). Số cuối ở mục Vòng sửa 2.

## Chỗ vá → đột biến (viec/KHO-MON-1/dot_bien.py — bảng lượt đầu; vòng sửa 1–2 thêm ở các mục Vòng sửa; số cuối ở mục Vòng sửa 2)
| Chỗ vá | Đột biến (ca bắt) |
|---|---|
| products.js PUT /nhom/:ma — nhóm cố định chặn ten / ma / công tắc | VS-DOI-TEN-TOPPING (B1c) · VS-CONG-TAC-TOPPING (B1e) |
| products.js DELETE /nhom/:ma — nhóm cố định | BV-XOA-TOPPING (B1b) |
| kho/mon.js taoMon — la_topping theo nhóm | VS-QUEN-SUY-POST (B2a) |
| kho/mon.js ghiMon — la_topping theo nhóm | VS-QUEN-SUY-PUT (B2c) |
| kho/mon.js kiemMon — la_topping kiểu cũ = vào / ra nhóm Topping | BV-LA-TOPPING-CU (B2d) |
| kho/mon.js ghiMon — hỏi khi topping RA nhóm | BV-HOI-CHUYEN (B3a) |
| kho/mon.js ghiLuuMon — gỡ cùng giao dịch với các phần sau | VS-GHI-NUA-CHUNG (B3c) — thay VS-GO-NGOAI-GD từ vòng sửa 1 |
| kho/mon.js ghiMon — hỏi khi món có topping VÀO nhóm | BV-HOI-VAO-TOPPING (B3e) |
| kho/mon.js ghiMonDuocThem — bỏ tick thì gỡ | BV-TICK-KHONG-GO (B5b) |
| kho/mon.js ghiMonDuocThem — chỉ món thường | VS-TICK-CHO-TOPPING (B5e) |
| kho/mon.js kiemLuuMon — 403 trước giao dịch, đủ mọi phần công thức | BV-BO-QUYEN-CONG-THUC (C2a) · VS-QUYEN-CHI-CONG-THUC (C2b) |
| kho/mon.js ghiLuuMon — giá qua ghiGia | VS-CHEP-GIA (C2h) |
| kho/mon.js kiemLuuMon — giá nguyên ≥ 0 | VS-GIA-LE (C2f) |
| kho/mon.js donViBan / themDonViBan | VS-DON-VI-13 (C3c) · BV-DON-VI-KHONG-LUU (C3b) |
| products.js PUT /nhom/:ma/thu-tu-mon — đủ món | VS-THU-TU-THIEU (C4b) |
| kho/duong.js POST trien-khai — công thức đang sửa | BV-TRIEN-KHAI-BO-DONG (C6a) |
| KhoiCongThuc.jsx — tự tính qua POST | VS-TINH-GET-DA-LUU (C6e) |
| KhoiCongThuc.jsx — khoá ô với người không phải chủ quán | VS-O-SO-KHONG-KHOA (C2k) |
| kho/duLieu.js lechCuaMon — theo nhóm món | BV-LECH-NHOM-CONG-THUC (A3d) |
| kho/duLieu.js docMonLamSan — Pha chế theo nhóm món | BV-PHA-CHE-NHOM-CU (A3e) |
| 041 — % lệch lấy số nhỏ nhất | VS-LECH-LON-NHAT (NC4) |
| 041 — topping cũ sang nhóm Topping | BV-041-KHONG-DOI-NHOM (NC3) |
| 041 — nhóm "Topping" tự tạo đổi tên | BV-041-KHONG-DOI-TEN-CU (NC2) |
| DanhSachMon.jsx — chip dùng danh sách máy chủ | VS-CHIP-VI-TU-RIENG (D2a) |
| Kho/index.jsx — hỏi khi đổi tab | BV-HOI-DOI-TAB (D1d) |
| SanPham.jsx — beforeunload | BV-BEFOREUNLOAD (C1c) |

Tên đột biến: VS-DOI-TEN-TOPPING · VS-CONG-TAC-TOPPING · BV-XOA-TOPPING · VS-QUEN-SUY-POST · VS-QUEN-SUY-PUT · BV-LA-TOPPING-CU · BV-HOI-CHUYEN · VS-GHI-NUA-CHUNG ·
BV-HOI-VAO-TOPPING · BV-TICK-KHONG-GO · VS-TICK-CHO-TOPPING · BV-BO-QUYEN-CONG-THUC · VS-QUYEN-CHI-CONG-THUC · VS-CHEP-GIA · VS-GIA-LE · VS-DON-VI-13 ·
BV-DON-VI-KHONG-LUU · VS-THU-TU-THIEU · BV-TRIEN-KHAI-BO-DONG · VS-TINH-GET-DA-LUU · BV-LECH-NHOM-CONG-THUC · VS-LECH-LON-NHAT · BV-PHA-CHE-NHOM-CU ·
BV-041-KHONG-DOI-NHOM · BV-041-KHONG-DOI-TEN-CU · VS-CHIP-VI-TU-RIENG · BV-HOI-DOI-TAB · BV-BEFOREUNLOAD · VS-O-SO-KHONG-KHOA

## Ghi chú phiên
- `python3 dong_tien_do.py`: sổ việc cập nhật 16.11, chưa có dòng KHO-MON-1 (chủ quán ghi sau) — việc lấy từ phiếu `viec/KHO-MON-1/phieu.md`.
- Người gác chặn 2 lệnh lúc đọc (B-PHANTICH: lệnh ghép `python3 … 2>/dev/null | grep …; …`; GIT-LENH: `git ls-remote`) → tách lệnh / bỏ, không lách.
- Stop hook báo `npm test` đỏ ở `thu_BH2.js` G1 / `thu_NDAPI1.js` A2 — do kho nông (`bad revision cbbb809`). Đã `git fetch -q --unshallow origin viec/KHO-MON-1`
  (luật bước 1.3, chỉ tải lịch sử) → `npm test`: PASS 139 · FAIL 0 · CẢNH BÁO 1. Không sửa code.
- Agent soát kế hoạch (chỉ đọc) đã chạy; mọi điểm nhận được ghi ở mục "Sau soát kế hoạch" cuối `ke_hoach.md`.

- Commit `51d49419` (sửa 3 ca bài thử) cuốn theo 3 file đã `git rm` từ trước (server/kho/nhapSx.js, Kho/NhapSx.jsx, Kho/ChuaSan.jsx) — tên commit không nói
  việc xoá. Không sửa lịch sử (không amend / rebase); việc xoá đúng phiếu E / D2.
- Người gác chặn: B-BIMAT-CHU (chạy bài thử có cụm bí mật khi chưa commit → commit trước, 3 lần), B-CD-VITRI, B-CHUONGTRINH (`for`), B-PHANTICH (lệnh ghép, 3 lần).
- Bài thử tự sai (K2): B3a đếm 3 thay vì 4 (chép nhóm cũng thêm topping cho Bánh KM1); E1 đòi 404 trong khi /kho trả 403 DUONG_LA cho mọi đường lạ; D2a dò quá thô;
  C2b trùng tên giữa ca máy chủ và ca màn → C2k. Hai ca dò nguồn quá lỏng (C1c, C2k) — siết trước khi viết đột biến (K3).
- Lỗi thật bộ kiểm bắt: bước 041 đọc pos_products khi kho chưa có bảng → thu_KHAPI3 C4b đỏ (K7) → sửa `8b335ca8`.

## Câu hỏi
(đã trả lời 30.11 — chủ quán đồng ý cả 6; không còn câu mở)

## Phát hiện
- Cài đặt › Nhóm món (`client/src/pages/Settings.jsx`, ngoài Phạm vi) vẫn vẽ nút xoá / đổi tên / công tắc cho nhóm Topping — bấm sẽ ra 409 NHOM_CO_DINH (máy chủ khoá).
  Nên ẩn ở việc sau.
- Bấm menu trái khi màn món còn thay đổi chưa lưu: CHƯA hỏi (Q4 — cần sửa App.jsx / router, ngoài Phạm vi).
- `PUT /products/price` cũ vẫn nhận giá lẻ (chỉ chặn < 0) — đường gộp mới siết số nguyên; đường cũ chưa đổi.
- `kho_nhom_cong_thuc` + cột `kho_san_pham.nhom_id` không còn chỗ dùng ở màn (giữ dữ liệu cũ theo phiếu); dọn ở việc sau nếu chủ quán đồng ý.
- Thanh Lưu dùng chung `ThanhLuu` nên nút ghi "Bỏ" (phiếu C2 ghi "Bỏ thay đổi") — dùng lại thành phần có sẵn thay vì vẽ thanh thứ hai.
- `moId` (mở thẳng một món ở Món & công thức) bỏ cùng `ChuaSan.jsx` — đó là chỗ gọi DUY NHẤT (`Kho/index.jsx` d6a04214); chip "Chưa sẵn sàng bán" trong danh sách thay thế.
- Màn gửi cả danh sách tick (phía món: topping_cho_mon; phía topping: mon_duoc_them) → hai người sửa cùng lúc thì người lưu sau ghi đè (soát lần 3). Nếu cần,
  việc sau đổi máy chủ nhận "thêm / bỏ" thay vì cả danh sách.
- "Chép topping & ghi chú cho cả nhóm" (products.js chep-nhom) chép nguyên danh sách thô, kể cả id không còn là topping — quầy / App không bán nhầm (đọc la_topping = 1)
  nhưng dữ liệu hỏng lan; việc sau có thể lọc khi chép hoặc dọn một lần.
- Quyền sửa "% lệch cho phép": trước là vai owner / manager (/kho/nhom-cong-thuc), nay là quyền `manage_settings` (PUT /products/nhom/:ma) — vai nào chủ quán cấp
  manage_settings cũng sửa được ngưỡng cảnh báo (soát bảo mật, 3/10, không phải lỗ hổng).
- Món mới khi không còn nhóm thường nào ngoài Topping: ô nhóm trống → máy chủ đặt juice (nhóm gốc, không xoá được).
- `/kho` trả 403 `DUONG_LA` cho mọi đường lạ (không phải 404) — `POST /kho/nhap-sx` nay ra 403 như vậy; phiếu E ghi "→ 404".

## Soát độc lập — lần 1 (/ra-soat, agent general-purpose, trên HEAD fb09f7ea, so d6a04214) — chép nguyên văn

```
KHÔNG ĐẠT

Nói ngắn: phần máy chủ (khoá nhóm Topping, topping đi theo nhóm, lưu một lần có kiểm quyền từng phần, bước 041) chắc chắn, và các bài thử đều xanh. Nhưng màn sửa món mới có một lỗi chặn nhầm: tắt "Đang bán" một topping (vd hết trân châu) là mọi món có tick topping đó không lưu được nữa, kể cả khi quản lý chỉ đổi giá. Màn cũng không có cách bỏ tick, vì chip của topping đã ẩn không hiện. Lỗi này phải sửa trước khi gộp. Ngoài ra còn thiếu một đột biến mà phiếu F3 đòi, và F4 (soát, cổng, Chrome) chưa chạy.

Đã chạy: `node cong_cu/thu_KHOMON1.js` → 107 đạt · 0 hỏng. `node kiem_tra_truoc_khi_giao.js --day-du` → PASS 145 · FAIL 0 · CẢNH BÁO 1, có dòng "dist đã commit KHỚP với src hiện tại" (P1 đạt). Thử lại 2 đột biến: `dot_bien.py VS-GO-NGOAI-GD VS-QUYEN-CHI-CONG-THUC` → 2 BẮT, đối chứng xanh.

LỖI TÌM ĐƯỢC:
1. Chặn nhầm khi lưu món có topping đã ẩn — K5 (thêm K4), NẶNG.
   - Chỗ sai: `client/src/pages/Kho/SanPham.jsx:92` lấy `topping` thẳng từ `sp.topping_cho_mon` (danh sách thô của `docSanPham`, `server/kho/duLieu.js:59–64`, không lọc). `SanPham.jsx:128` lần Lưu nào cũng gửi `topping_cho_mon`. `server/kho/mon.js:126–128` đòi mọi id phải là topping đang bán, nếu không thì 400 `TOPPING_KHONG_HOP_LE`.
   - Hậu quả: topping T bị tắt "Đang bán" thì mọi món có T không lưu được (đổi giá, đổi tên…). Chip T không hiện (`SanPham.jsx:200` lọc `is_active`) nên không bỏ tick được; lối thoát duy nhất là tắt hẳn "Cho thêm topping", mất cả danh sách.
   - Vì sao là lỗi mới: màn cũ lấy `topping` từ menu đã lọc (`products.js:78`, bản d6a04214 `ToppingMon.jsx` dùng `productsApi.list()`). Chú thích "danh sách cũ có topping đã ẩn không chặn các lần sửa khác" (TOPPING-1 soát vòng 1) bị xoá trong diff `products.js` mà không có ca thay.
   - Chiều ngược cùng khuôn: `SanPham.jsx:95` tính `mon_duoc_them` gồm cả món ĐÃ ẨN, còn `mon.js:256` đòi `is_active = 1` → lưu topping (kể cả chỉ đổi giá thêm) ra 400 khi có một món ẩn đang dùng nó.
   - Nếu chỉ lọc ở màn thì `mon.js:259` duyệt mọi món thường kể cả món ẩn → âm thầm gỡ topping khỏi món ẩn. Phải sửa cả hai phía: máy chủ bỏ qua id ẩn đã có sẵn / không đụng món ẩn.
   - Bài thử không có ca nào cho luồng này (K3).
2. Thanh Lưu vẫn hiện sau khi đã lưu thành công — nhẹ.
   - Chỗ sai: `SanPham.jsx:143` sau Lưu chỉ gọi `tai()`; `goc` được chụp lại (`:100,107`) nhưng `f` không được đặt lại theo dữ liệu máy chủ. `useThayDoi` so `JSON.stringify`.
   - Các trường hợp vẫn còn "Có thay đổi chưa lưu" sau khi lưu xong: tắt "Cho thêm topping" khi còn chip đã tick (`f.topping` ≠ `[]`); tick `mon_duoc_them` khác thứ tự danh sách; dòng công thức để trống (bị `dongGui` bỏ); đổi cách làm khi ô hạn / mẻ còn số; tắt bán riêng khi ô giá riêng còn số.
   - Hệ quả: hỏi oan khi lui / đổi tab, nút "Chép cho cả nhóm" bị khoá (`ToppingMon.jsx:78`). Trái C2 "CHỈ hiện khi có thay đổi".
3. Món mới hỏi oan khi đổi tab — nhẹ (K4). `SanPham.jsx:202` truyền `coDoi || !sp` vào ThanhLuu, nên `thayDoiKho` ghi "có thay đổi" ngay khi mở "+ Thêm món". Đổi tab Kho là hỏi oan, trong khi nút ← (`:121`) không hỏi — hai vị từ lệch nhau.
4. Đột biến bắt đúng nhưng vì lý do khác — K3. `viec/KHO-MON-1/dot_bien.py` VS-GO-NGOAI-GD báo BẮT vì `HTTP 409 · KHO_BAN` (kho bị khoá khi ghi ngoài giao dịch), không phải vì phần gỡ còn lại sau rollback. Ca B3c (`thu_KHOMON1.js:203`) đỏ vì status ≠ 400, chưa chứng minh câu kết luận "gỡ nằm cùng giao dịch".
5. Thiếu đột biến phiếu F3 đòi — K3/K1. Thiếu "lưu một lần ghi phần có quyền rồi mới 403"; kế hoạch có hứa VS-GHI-ROI-403 (`ke_hoach.md:150`). Thiếu cả VS-TICK-DOC-NGOAI (`ke_hoach.md:152`). `trang_thai.md` không ghi lý do bỏ.
6. Kế hoạch hứa ca mà không có — K1.
   - D2 "moId vẫn mở đúng món": `moId` bị bỏ hẳn (`Kho/index.jsx` diff, `SanPham.jsx:63`); kế hoạch `:85` hứa có ca tĩnh, nhưng không có ca nào, cũng không ghi Phát hiện. Thực tế không còn chỗ gọi nào nên chưa hỏng gì.
   - B4: kế hoạch `:115` hứa so ảnh chụp `/api/kh/menu` trước / sau 041, nhưng `thu_KHOMON1.js` không có ca B4.
7. Chú thích sai — K1, nhẹ. `server/kho/mon.js:89` ghi "Món (khác `boId`)" nhưng hàm không có tham số `boId`.
8. Tồn kho hiện tab rỗng — K4, nhẹ. Tồn kho › Thành phẩm vẽ tab cho MỌI nhóm món, kể cả nhóm không có món làm sẵn như Topping (`duLieu.js:502` + `TonKho.jsx:46–49`). Pha chế thì lọc nhóm rỗng (`PhaChe.jsx:66` `nhomCo`); hai màn lệch nhau.

NGHI NGỜ:
- Giá không đổi mà vẫn báo xong. `mon.js:153, 284` `ghiGia` không kiểm `changes`. Món nào có `sx_product_type` NULL (`database.js:160` cho phép) thì Lưu trả 200 mà giá không đổi; đường `/price` cũ thì trả 400. Chưa đọc dữ liệu thật để biết có món như vậy không.
- Đơn vị cũ bị chặn hoặc bị đổi. Màn gửi `unit` mỗi lần Lưu (`SanPham.jsx:126`), mà `donViBan` (`mon.js:40–43`) siết ≤ 12 ký tự và đổi sang chữ thường. Món cũ có đơn vị 13–30 ký tự sẽ không lưu được cho tới khi đổi đơn vị; đơn vị viết hoa bị đổi thành chữ thường.
- Chủ quán lưu là ghi lại cả công thức. Lần Lưu nào của chủ quán cũng gửi lại toàn bộ công thức (`SanPham.jsx:129–133`): xoá rồi chèn lại `kho_cong_thuc`, đặt `han_ngay = null` khi không làm sẵn, `cho_ban_thieu = 0` khi làm sẵn — kể cả khi chỉ đổi tên. Chưa thấy chỗ nào phụ thuộc id dòng công thức, nhưng đây là ghi dư.
- Màn sửa nguyên liệu chưa có ← ở trên. `NguyenLieu.jsx:97` "Sửa / Thêm nguyên liệu" vẫn chỉ có nút "Huỷ" ở cuối. Tên phiếu ghi "← ở mọi màn con", còn D3 chỉ liệt kê màn danh mục.

NGHIỆM THU: 18/23 mục có bằng chứng · mục thiếu: B4, C2, D2, F3, F4
- Có bằng chứng: A1, A2, A3, B1, B2, B3, B5 (có lỗi 1), C1, C3, C4, C5, C6, C7 (chỉ dò nguồn), D1, D3, E (403 thay 404 đã ghi Phát hiện), F1, F2
- Thiếu: B4 (không có ca riêng) · C2 (thanh Lưu "CHỈ khi có thay đổi" không có ca và đang sai — lỗi 2, 3) · D2 (moId) · F3 (đột biến "ghi rồi mới 403") · F4 (/ra-soat, /soat-bao-mat, cong.js chay, Chrome, thử tay chưa làm)

CHƯA SOÁT ĐƯỢC:
- Chưa chạy bài dựng lại lỗi 1 trên máy chủ thật (người gác B-BIMAT-CHU chặn file nháp chưa commit). Kết luận lỗi 1 dựa trên đọc code (`SanPham.jsx:92,95,128` + `mon.js:126–128,256,259`) và đối chiếu bản d6a04214.
- Chưa chạy đủ 29 đột biến (chỉ chạy 2), chưa chạy `node tu_chay/cong.js chay`.
- Không có Chrome / điện thoại để xem màn 390 / 820 / 1.280 px.
- Chưa đọc dữ liệu Turso thật: món có khoá SX NULL, đơn vị > 12 ký tự, topping đang ẩn mà còn nằm trong danh sách của món.
- Chưa đọc `CHECKLIST_CODE.md` mục G.

BÀI HỌC:
- KHOÁ: ca thử "màn gửi thân đầy đủ khi lưu món có topping đã ẩn / topping có món đã ẩn → 200, và món ẩn giữ nguyên danh sách". Ca phải đỏ trên HEAD hiện tại.
- KHOÁ: `dot_bien.py` coi là LẠC khi dòng ✗ chứa `KHO_BAN` hoặc mã lỗi hạ tầng — bắt vì khoá kho không phải bắt đúng câu kết luận.
- NGUYÊN TẮC: đổi từ "lưu từng khối" sang "gửi hết mỗi lần Lưu" thì mọi phép kiểm của mọi trường thành cổng chặn mọi lần lưu. Phải liệt kê K5 cho TỪNG trường luôn gửi theo dữ liệu cũ (id đã ẩn, đơn vị dài, tên trùng) trước khi viết màn.
- NGUYÊN TẮC: hai nơi đọc cùng một danh sách (menu đã lọc và `docSanPham` thô) là đường song song K4 — màn mới phải dùng đúng vị từ lọc của màn cũ.
- NGUYÊN TẮC: lưu xong phải đặt lại ô theo số máy chủ trả (`setF(oCua(...))`), không chỉ chụp lại `goc`.
- BỎ: hằng `MA_TOPPING` chép ở màn (`SanPham.jsx:22`) — dùng cờ `co_dinh` máy chủ đã trả. Hàm `soKhongAm` chép hai nơi (`products.js:281`, `duong.js:81`) — đưa về một hàm dùng chung trong `server/utils/`.
```

## Vòng sửa 1 (sau soát lần 1)
| Lỗi soát | Xử lý | Ca · đột biến |
|---|---|---|
| 1 chặn nhầm topping / món đã ẩn | Màn chỉ gửi phần ĐÃ ĐỔI (`khac`) — đổi giá không gửi danh sách; chip topping đã ẩn mà đang tick vẫn hiện ("· đã ẩn") để bỏ tick. Máy chủ GIỮ luật TOPPING-1 (gửi danh sách có topping ẩn → 400, T05e) — lần đầu mình nới ở máy chủ thì TOPPING-1 T05e đỏ → trả lại (K8). Phía "món được thêm": máy chủ giữ món ĐÃ có topping dù món đang ẩn, tick MỚI chỉ món đang bán | B5k · B5k2 · B5l · B5m · B5n · C2m — BV-CHIP-TOPPING-AN · VS-GUI-CA-TOPPING · VS-GUI-CA-DON-VI · BV-GIU-AN-MON · VS-GIU-AN-CA-MOI |
| 2 thanh Lưu còn sau khi lưu | Lưu xong `setF(oCua(...))` theo số máy chủ | C2l — BV-DAT-LAI-O |
| 3 món mới hỏi oan | ThanhLuu nhận đúng `coDoi` | C2l |
| 4 đột biến bắt vì KHO_BAN | VS-GO-NGOAI-GD thay bằng VS-GHI-NUA-CHUNG (nuốt lỗi phần sau → commit nửa chừng) | B3c |
| 5 thiếu đột biến F3 | VS-GHI-ROI-403 (kiểm quyền dời vào giao dịch sau khi ghi tên). VS-TICK-DOC-NGOAI KHÔNG làm: hai giao dịch ghi trên libsql nối tiếp nhau nên đọc ngoài giao dịch không cho kết quả lỗi TẤT ĐỊNH (K3) — B5f ghi CHƯA KIỂM bằng đột biến | C2a |
| 6 moId · B4 | moId bỏ cùng ChuaSan.jsx (chỗ gọi duy nhất) — Phát hiện; B4: ca B4a (/api/kh/menu) | B4a |
| 7 chú thích boId | sửa | — |
| 8 Tồn kho tab rỗng | máy chủ chỉ trả nhóm CÓ thành phẩm | A3i — BV-TON-TAB-RONG |
| Nghi ngờ: giá không ghi | `ghiGia` kiểm `changes` → 409 KHONG_GHI_DUOC_GIA, huỷ cả lần lưu | C2n — BV-GIA-KHONG-KIEM |
| Nghi ngờ: đơn vị cũ dài / chủ quán ghi lại công thức | chỉ gửi khi đổi | C2m |
| Nghi ngờ: form sửa nguyên liệu chưa có ← | thêm ThanhLui | D3c — BV-LUI-NGUYEN-LIEU |

Sau vòng 1: thu_KHOMON1 118 đạt · 0 hỏng; npm test -- --day-du PASS 145 · FAIL 0 · CẢNH BÁO 1; đột biến đối chứng xanh 118 · 39 đột biến · BẮT 39.
Đột biến thêm ở vòng 1: VS-GHI-NUA-CHUNG · VS-GHI-ROI-403 · BV-GIU-AN-MON · VS-GIU-AN-CA-MOI · BV-GIA-KHONG-KIEM · BV-TON-TAB-RONG · BV-DAT-LAI-O · VS-GUI-CA-TOPPING ·
BV-CHIP-TOPPING-AN · VS-GUI-CA-DON-VI · BV-LUI-NGUYEN-LIEU (bỏ VS-GO-NGOAI-GD).

## Soát độc lập — lần 2 (/ra-soat, agent general-purpose, trên HEAD sau vòng sửa 1, so d6a04214) — chép nguyên văn

```
KHÔNG ĐẠT (chỉ còn lỗi NHẸ — không lỗi nào đụng tiền, điểm, ví, lộ thông tin hay file Cấm)

Nói ngắn: vòng sửa 1 đã sửa đúng gần hết 8 lỗi lần 1, và phần máy chủ vững. Còn hai việc cần làm trước khi coi là xong:
- Lỗi 1 (chặn nhầm khi lưu topping) mới bịt được một nhánh. Nhánh "id trong danh sách topping của món không còn là topping" vẫn kẹt, và người dùng không thấy chip để bỏ tick.
- Bài thử B5k được viết lại sau khi ghi bằng chứng đỏ. Bản B5k hiện tại xanh cả trên bản chưa vá, nên lỗi 1 thực chất chỉ được khoá bằng dò chuỗi.
Hồ sơ còn vài số và tên đã cũ.

Đã chạy trong lượt này:
- `node cong_cu/thu_KHOMON1.js` → 118 đạt · 0 hỏng.
- `node kiem_tra_truoc_khi_giao.js --day-du` → PASS 145 · FAIL 0 · CẢNH BÁO 1, có dòng "dist đã commit KHỚP với src hiện tại" (P1 đạt).
- `dot_bien.py` với 11 đột biến thêm ở vòng 1 → đối chứng xanh 118, BẮT 11/11.

KIỂM LẠI 8 LỖI LẦN 1:
1. Chặn nhầm topping / món đã ẩn — SỬA MỘT PHẦN. Màn chỉ gửi phần đã đổi (`SanPham.jsx:129–148`). Chip topping đã ẩn vẫn hiện để bỏ tick (`SanPham.jsx:216` + `ToppingMon.jsx:24`). Máy chủ giữ món ẩn ở phía "món được thêm" (`mon.js:260`). Còn sót nhánh song song, xem LỖI 1 bên dưới.
2. Thanh Lưu còn sau khi lưu — ĐÃ SỬA: `SanPham.jsx:160` có `setF(oCua(...))`.
3. Món mới hỏi oan — ĐÃ SỬA: `SanPham.jsx:218` truyền `coDoi`.
4. Đột biến bắt vì KHO_BAN — ĐÃ SỬA: VS-GHI-NUA-CHUNG bắt đúng câu kết luận của B3c (dữ liệu đổi khi trả 400).
5. Thiếu đột biến F3 — ĐÃ SỬA: VS-GHI-ROI-403 bắt C2a vì tên đã đổi, không vì mã trả. Lý do bỏ VS-TICK-DOC-NGOAI đã ghi.
6. moId · B4 — B4a có. Nhưng bảng vòng sửa ghi "moId … — Phát hiện" mà mục `## Phát hiện` (`trang_thai.md:76–83`) không có dòng moId (lỗi 4 bên dưới).
7. Chú thích boId — ĐÃ SỬA (`mon.js:89`).
8. Tồn kho tab rỗng — ĐÃ SỬA (`duLieu.js` `docTon` lọc nhóm có thành phẩm; A3i + BV-TON-TAB-RONG BẮT).
- Nghi ngờ "giá không ghi" — ĐÃ SỬA (`mon.js:286–289` → 409 KHONG_GHI_DUOC_GIA; C2n đúng cả phần tên giữ nguyên).
- Nghi ngờ "đơn vị cũ / ghi lại công thức" — ĐÃ SỬA (chỉ gửi khi đổi).
- Nghi ngờ "nguyên liệu thiếu ←" — ĐÃ SỬA (D3c).

LỖI TÌM ĐƯỢC:
1. `client/src/pages/Kho/SanPham.jsx:95` + `:216` + `:141`, `server/kho/mon.js:127–128` — topping trong danh sách đã KHÔNG CÒN là topping thì chặn mọi lần sửa topping của món, và người dùng không bỏ được — K4/K5 (cùng khuôn lỗi 1 lần 1) — NHẸ.
   - `oCua` lấy `topping` thô từ `sp.topping_cho_mon`.
   - `dsTopping` lọc `p.la_topping && …`, nên id của món đã bị bỏ cờ topping không có chip.
   - Người dùng tick / bỏ tick bất kỳ topping nào → thân gửi cả id vô hình → 400 TOPPING_KHONG_HOP_LE. Lối thoát duy nhất là tắt hẳn "Cho thêm topping" rồi tick lại từ đầu.
   - Dữ liệu này có thể đã có trên production: đường TOPPING-1 cũ (bỏ tick "Đây là topping", `la_topping: 0`) không gỡ khỏi các món khác, và bước 041 không dọn.
   - Màn cũ (d6a04214 `ToppingMon.jsx`) lấy `m.topping` từ menu ĐÃ LỌC (`products.js:78`) nên tự rơi id hỏng. Đây là hồi quy.
   - Bài thử không có ca cho nhánh này.
   - Cách đơn giản: vẽ chip cho MỌI id trong `goc.topping` (ghi "không còn là topping"), hoặc lọc `f.topping` ban đầu theo danh sách topping.
2. `viec/KHO-MON-1/bang_chung_do.txt:29` và `cong_cu/thu_KHOMON1.js:296–298` (B5k) — bằng chứng đỏ đã cũ, ca hiện tại không đỏ trên bản chưa vá — K3 (A16: đổi bài sau khi ghi bằng chứng) — NHẸ.
   - Dòng 29 ghi "✗ B5k (400 — màn gửi lại danh sách)". Đó là bản B5k CŨ, gửi lại danh sách; commit c89e64ed đã đổi B5k thành chỉ gửi `{ price }`.
   - B5k mới gọi thẳng máy chủ. Máy chủ ở fb09f7ea vốn đã cho 200 khi không có danh sách, nên ca này XANH cả trước lẫn sau vá.
   - Lỗi 1 lần 1 (NẶNG) nay chỉ còn được khoá bằng dò chuỗi: C2m (regex `khac(...)`) và phần regex của B5k2. Đột biến VS-GUI-CA-TOPPING / BV-CHIP-TOPPING-AN bắt được, nhưng cũng chỉ qua regex.
   - Cần ghi lại bằng chứng đúng: B5k mới xanh trên cả gốc lẫn fb09f7ea. Ca thực sự khoá lỗi là C2m, B5k2 (ở fb09f7ea C2m đỏ).
3. `viec/KHO-MON-1/trang_thai.md:22, 24, 33, 54–57` — số và tên đã cũ — K1/K4 ("sau mỗi vòng sửa cập nhật lại MỌI số") — NHẸ.
   - Còn ghi "đối chứng xanh 107 ca; 29 đột biến · BẮT 29".
   - Bảng vẫn có dòng `VS-GO-NGOAI-GD (B3c)`, và danh sách tên vẫn có VS-GO-NGOAI-GD, trong khi đột biến này đã bỏ.
   - Số đúng: 118 ca · 39 đột biến.
4. `viec/KHO-MON-1/trang_thai.md:149` so với `:76–83` — bảng vòng sửa hứa ghi Phát hiện moId nhưng mục Phát hiện không có — K1 — NHẸ.
   - Thực tế: moId chỉ có một chỗ gọi là `ChuaSan.jsx` (d6a04214 `index.jsx:134–135`), đã bỏ cùng tab. Chip lọc thay thế, nên chưa hỏng gì.
5. `server/routes/products.js:280` trùng nguyên văn `server/kho/duong.js:81` (`soKhongAm`) — LUAT §2 "một quy tắc — một hàm"; lần 1 đã ghi ở mục BỎ mà vòng sửa không xử lý, cũng không ghi lý do — NHẸ.

NGHI NGỜ:
- `mon.js:253–268` (`ghiMonDuocThem`) cho tick món vào một topping ĐANG ẨN. Món đó sẽ mang topping ẩn và chỉ sửa danh sách được khi bỏ tick. Luật hai phía lệch nhau (phía món: chỉ topping đang bán). Có chip "· đã ẩn" nên không kẹt, nhưng nên một vị từ.
- `SanPham.jsx:160`: nếu `tai()` lỗi (trả undefined) thì không đặt lại ô, thanh Lưu vẫn hiện sau khi đã lưu thật.
- Khôi phục bản sao lưu trước 041 (`server/routes/backup.js`, không đổi) sẽ đưa lại cặp `la_topping=1` / category khác `topping`. Menu đọc theo `la_topping`, `ghiMon` có `truocTp` đỡ, nhưng chưa có ca.
- Ca thử màn (C1c, C2k, C2l, C2m, C7a, D3c, B5k2) đều là dò chuỗi nguồn, kể cả chữ mình viết (`' · đã ẩn'` — CHECKLIST G/E12). K3 bổ sung 11.11 đòi khoá nhánh vẽ.

K5 — các luồng hợp lệ đã rà (đọc code):
- 409 NHOM_CO_DINH: DinhMuc chỉ gửi `lech_cho_phep` → qua; thứ tự nhóm qua `/nhom-thu-tu`; DanhSachMon ẩn bút chì khi `co_dinh` (`DanhSachMon.jsx:93`). Settings.jsx vẫn vẽ nút (đã ghi Phát hiện).
- 403 CHI_CHU_QUAN: quản lý không gửi phần công thức vì `SanPham.jsx:144` chỉ gửi khi `chuQuan`.
- 409 CAN_XAC_NHAN: topping chỉ đổi giá không bị hỏi (B3g).
- 409 KHONG_GHI_DUOC_GIA: chỉ khi có gửi giá.
- 400 DON_VI: chỉ khi đổi đơn vị.
- CAN_CHON_NHOM: chỉ thân kiểu cũ `la_topping: 0` không kèm `category`.
- thu-tu-mon: màn gửi đủ món của nhóm, cả món ẩn (`DanhSachMon.jsx:52`).
- mon_duoc_them với món ẩn: B5l / B5m.
- TOPPING-1 T05e: giữ, trừ lỗi 1 ở trên.

Đường tiền: không đổi (orders.js không có trong diff). Giá món là quản lý cài, đi qua `ghiGia` (`mon.js:154`), cổng manage_settings, chỉ nhận số nguyên ≥ 0 (`mon.js:221–223`). Quầy bán vẫn tự tra giá trong CSDL.

NGHIỆM THU: 22/23 · mục thiếu: F4 (chưa tới lượt — /soat-bao-mat, `node tu_chay/cong.js chay`, Chrome, thử tay; không tính là lỗi của vòng sửa).
- Có bằng chứng: A1, A2, A3, B1, B2, B3, B4 (B4a + thu_HOPDONG_KH trong npm test), B5, C1, C2, C3, C4, C5, C6, C7, D1, D2, D3, E, F1, F2, F3.
- Chất lượng còn yếu: B5 / C2: lỗi 1 + lỗi 2 ở trên. C1, C7: chỉ dò nguồn. E: trả 403 DUONG_LA thay vì 404 (đã ghi Phát hiện). F3: "gỡ ngoài giao dịch" đổi thành "nuốt lỗi phần sau", lý do đã ghi.

CHƯA SOÁT ĐƯỢC:
- Chưa chạy lại 28 đột biến cũ của lượt đầu (chỉ chạy 11 đột biến mới của vòng 1).
- Chưa chạy `npm test` riêng (chỉ có `--day-du` xanh), chưa chạy `node tu_chay/cong.js chay`.
- Chưa đọc dữ liệu Turso thật: có món nào mang id topping đã bị bỏ cờ không (điều kiện của lỗi 1), có món nào khoá giá NULL không.
- Chưa có Chrome / điện thoại.
- Chưa đọc kỹ toàn bộ `KhoiCongThuc.jsx` (C5/C6) và `Kho/index.jsx` ngoài phần hỏi khi đổi tab.

BÀI HỌC:
- KHOÁ: sửa một ca thử sau khi đã ghi bằng chứng đỏ thì phải chạy lại bản MỚI trên bản chưa vá và ghi lại dòng bằng chứng (B5k).
- KHOÁ: ca "dữ liệu cũ không chặn lần lưu" phải phủ MỌI dạng id hỏng trong danh sách: đã ẩn, không còn là topping, trỏ chính nó.
- NGUYÊN TẮC: chip chỉ vẽ cho id còn hợp lệ thì mọi id còn lại trong state là thứ người dùng không gỡ được. Ô chọn phải vẽ ĐỦ mọi id đang nằm trong giá trị, hoặc lọc giá trị ngay lúc nạp, bằng cùng vị từ với máy chủ.
- BỎ: hai bản `soKhongAm` → một hàm trong `server/utils/`.
```

## Vòng sửa 2 (sau soát lần 2)
| Lỗi soát lần 2 | Xử lý | Ca · đột biến |
|---|---|---|
| 1 id không còn là topping kẹt trong danh sách | Màn rơi id đó ngay lúc nạp (`dsLaTopping` — cùng vị từ `la_topping` của máy chủ / quầy); topping đã ẩn vẫn giữ + chip "· đã ẩn" | C2o — BV-LOC-TOPPING-HONG |
| 2 bằng chứng B5k cũ | ghi lại ở bang_chung_do.txt: B5k mới là ca K5 (xanh cả trước lẫn sau vá); lỗi khoá bằng C2m + B5k2 | — |
| 3 số / tên cũ trong hồ sơ | cập nhật (bảng chỗ vá: VS-GHI-NUA-CHUNG thay VS-GO-NGOAI-GD; số cuối ở dưới) | — |
| 4 Phát hiện moId | đã ghi ở `## Phát hiện` | — |
| 5 soKhongAm hai bản | một hàm ở `server/kho/tinh.js` (trong Phạm vi; `server/utils/` ngoài Phạm vi), duong.js + products.js dùng chung | L1 — VS-SO-KHONG-AM-CHEP |
| Nghi ngờ: tick món vào topping đang ẩn | GIỮ: phía topping, người sửa đang ở chính màn của topping đó (thấy nó đã ẩn); món mang topping ẩn có chip "· đã ẩn" để bỏ tick — ghi lại, không đổi luật | — |
| Nghi ngờ: khôi phục sao lưu trước 041 | `ghiMon` coi `la_topping = 1` HOẶC nhóm topping là "đang là topping" (truocTp) — không ca riêng; CHƯA KIỂM | — |

Bằng chứng vòng 2: bản bài mới trên HEAD trước vá (7fcab022, cây chép ra nháp) → 118 đạt · 2 hỏng (✗ C2o · ✗ L1 — [1,0,1]); sau vá 120 đạt · 0 hỏng.
Sau vòng 2: thu_KHOMON1 120 đạt · 0 hỏng; trên GỐC d6a04214: 7 đạt · 105 hỏng · 112 ca; npm test -- --day-du PASS 145 · FAIL 0 · CẢNH BÁO 1;
đột biến đối chứng xanh 120 · 41 đột biến · BẮT 41 · SỐNG 0 · HỎNG 0 · LẠC 0.

## Soát độc lập — lần 3 (/ra-soat, agent general-purpose, trên HEAD 9b48ee16, so d6a04214) — chép nguyên văn

```
ĐẠT. Còn 2 lỗi NHẸ, không lỗi nào đụng tiền, điểm, ví, lộ thông tin, ngoài Phạm vi hay file Cấm. Nếu sửa thì sửa ở vòng 4 theo LUAT §6.5.

Nói ngắn: vòng sửa 2 đã sửa đúng cả 5 lỗi của lần soát 2. Phần máy chủ vững, mọi bài thử, đột biến và bộ kiểm `--day-du` đều xanh khi mình chạy lại trong lượt này. Còn lại chỉ là hai chỗ nhẹ: một ca thử mới vẫn chỉ dò chữ trong mã nguồn, và một nghi ngờ của lần 2 chưa được trả lời. Không còn gì chặn việc gộp.

Đã chạy trong lượt này (HEAD 9b48ee16):
- `node cong_cu/thu_KHOMON1.js` → 120 đạt · 0 hỏng · 120 ca.
- `python3 viec/KHO-MON-1/dot_bien.py` (cả 41 đột biến) → đối chứng xanh 120 · BẮT 41 · SỐNG 0 · HỎNG 0 · LẠC 0.
- `node kiem_tra_truoc_khi_giao.js --day-du` → PASS 145 · FAIL 0 · CẢNH BÁO 1. Phép so dist với src nằm trong bộ này, FAIL 0 nên P1 đạt. Mình chỉ xem phần cuối kết quả, không thấy riêng dòng "KHỚP".
- Chạy riêng các bài K5 và bài cũ, tất cả xanh: thu_TOPPING1 104/0 · thu_TOPPING2 98/0 · thu_HOPDONG_KH 122/0 · thu_NHOMMON1 50/0 · thu_KHOGON1 145/0 · thu_KHOGON2 94/0 · thu_ANHMON1 77/0 · thu_KHO1 80/0 · thu_KHO2a 86/0 · thu_KHO3a 146/0 · thu_BAO1a 98/0
- `git diff d6a04214 HEAD` không đụng `server/routes/kh/**`, `utils/donApp.js`, `routes/orders.js`, `HOP_DONG_API_KH.md`, `client/src/pages/BanHang/**`.

KIỂM LẠI 5 LỖI LẦN 2:
1. Id không còn là topping kẹt trong danh sách — ĐÃ SỬA. `SanPham.jsx:91–92` bỏ id đó ngay lúc nạp, cùng điều kiện `la_topping` mà máy chủ dùng (`mon.js:128`). Topping đã ẩn vẫn giữ và hiện chip "· đã ẩn" (`SanPham.jsx:220`, `ToppingMon.jsx:24`). Danh sách lấy từ `docSanPham` có đủ mọi món kể cả món ẩn (`duLieu.js:55–64`), nên id trỏ chính nó hoặc trỏ món đã xoá cũng bị bỏ.
2. Bằng chứng B5k cũ — ĐÃ GHI LẠI ở `bang_chung_do.txt`.
3. Số và tên cũ trong hồ sơ — ĐÃ SỬA. `trang_thai.md:24` ghi rõ bảng là của lượt đầu; số cuối 120 ca / 41 đột biến khớp với lần mình chạy.
4. moId — ĐÃ GHI ở Phát hiện (`trang_thai.md:83`). Đúng như hồ sơ: ở d6a04214 chỉ có `ChuaSan.jsx:32` và `index.jsx:134–135` dùng nó; HEAD không còn chỗ nào.
5. `soKhongAm` hai bản — ĐÃ SỬA. Giờ chỉ còn một định nghĩa ở `tinh.js:239`; `duong.js:81` và `products.js:280` dùng chung. Ca L1 và đột biến VS-SO-KHONG-AM-CHEP bắt được.

LỖI TÌM ĐƯỢC:
1. `cong_cu/thu_KHOMON1.js:332–334` (ca C2o) — K3 — NHẸ. Ca khoá lỗi 1 của lần 2 chỉ dò đúng chuỗi mã trong `SanPham.jsx`, không chạy thật hàm `oCua`.
   - Đây đúng là điều lần 2 đã nêu ở NGHI NGỜ, và bổ sung 11.11 của KHUON_LOI đòi khoá nhánh vẽ chứ không chỉ dò chuỗi.
   - Một cách viết khác mà đúng sẽ làm ca đỏ oan; một lỗi viết đúng chuỗi đó thì ca không bắt được.
   - Cách sửa đơn giản: dời `oCua` sang `chung.js` (file thuần JS) rồi gọi thật với dữ liệu có id hỏng, như ca C6 đang làm với `hienLuong`.
2. `client/src/pages/Kho/SanPham.jsx:162–164` — nghi ngờ của lần 2 chưa xử lý, cũng chưa ghi lý do — K1/K4 — NHẸ.
   - Nếu `tai()` lỗi thì nó trả `undefined` (`:75`), nên không đặt lại ô. Thanh Lưu vẫn hiện "Có thay đổi chưa lưu" dù đã lưu thật.
   - `setLoi` chỉ hiện khi `!dl` (`:78`), nên người dùng không thấy báo lỗi tải lại.
   - Bảng vòng sửa 2 (`trang_thai.md:249–257`) không có dòng nào cho nghi ngờ này.

NGHI NGỜ:
- Ghi đè khi hai người sửa cùng lúc (K4, nhẹ). Màn gửi cả danh sách: `mon_duoc_them` lấy theo ảnh chụp lúc nạp (`SanPham.jsx:102,143`), `topping_cho_mon` cũng vậy (`:145`). Ví dụ: A mở Trân châu, B tick trân châu cho món X từ màn món X, rồi A lưu sau khi đổi tick khác → X mất trân châu (`mon.js:261–267`). B5f chỉ phủ trường hợp hai topping khác nhau trên cùng một món. Thuộc thiết kế gửi cả danh sách; nên ghi lại thành Phát hiện.
- Id hỏng chỉ bị bỏ ở màn, trong CSDL vẫn còn. "Chép cho cả nhóm" (`products.js:122`) chép nguyên danh sách thô, gồm cả id hỏng, sang các món cùng nhóm. Quầy không bị gì vì menu lọc theo `la_topping = 1` (`products.js:53`), nhưng dữ liệu hỏng lan rộng thêm.
- Món mới khi không còn nhóm nào ngoài Topping: `f.category = ''` (`SanPham.jsx:94`) → `taoMon` tự lấy `'juice'` (`mon.js:141` `chuNgan(..., 'juice')`), không báo thiếu nhóm. Hiếm gặp.

K5 — các luồng hợp lệ đã đọc code:
- 409 NHOM_CO_DINH chỉ chặn `ten / hien_* / ma khác` (`products.js:355`). DinhMuc chỉ gửi `lech_cho_phep` (`DinhMuc.jsx:36`), nên đi qua. Bút chì ẩn với nhóm cố định (`DanhSachMon.jsx:93`).
- 409 CAN_XAC_NHAN chỉ khi topping RA khỏi nhóm mà đang được dùng, hoặc món có danh sách topping VÀO nhóm Topping (`mon.js:109–124`). Màn hỏi lại rồi gửi kèm `xac_nhan_go` (`SanPham.jsx:166–167`).
- 403 CHI_CHU_QUAN: màn chỉ gửi phần công thức khi là chủ quán và phần đó có đổi (`SanPham.jsx:148`).
- 409 KHONG_GHI_DUOC_GIA chỉ khi có gửi giá (`mon.js:286`). 400 DON_VI chỉ khi đổi đơn vị (`SanPham.jsx:138`). CAN_CHON_NHOM chỉ với thân kiểu cũ `la_topping: 0` không kèm `category` (`mon.js:68,107`).
- thu-tu-mon: màn gửi đủ món của nhóm, kể cả món ẩn (`DanhSachMon.jsx:52`).
- mon_duoc_them với món ẩn: món đã có topping được giữ, tick mới chỉ cho món đang bán (`mon.js:260`, ca B5l/B5m).
- TOPPING-1 T05e giữ nguyên ở máy chủ (`mon.js:127–129`), thu_TOPPING1 xanh.
- Dữ liệu cũ có id hỏng: bỏ lúc nạp (`SanPham.jsx:92`).

Đường tiền: máy chủ không tin giá client gửi. Giá món do quản lý cài, qua cổng `manage_settings` (`duong.js:146`), chỉ nhận số nguyên ≥ 0 (`mon.js:222`), ghi qua `ghiGia` có kiểm `changes` (`mon.js:154,286–288`). `orders.js` không nằm trong diff; quầy vẫn tự tra giá trong CSDL. Giá thêm topping và giá bán riêng nằm trong CSDL, không lấy từ client.

K4 — các chỗ ghi song song đã rà: Mọi câu ghi `pos_products` (grep `UPDATE|INSERT INTO pos_products` trong `server/`): category chỉ đổi ở `mon.js:131` (có đặt `la_topping`) và bước 041. `/price`, `/batch/prices`, `/thong-tin` chỉ chèn món mới vào juice / tea, nên `la_topping` mặc định 0 là đúng. `chep-nhom` không đổi category. Chỗ đọc nhóm công thức đã chuyển hết sang `pos_nhom_mon`: `duLieu.js:127–130, 320–322, 486–487, 503`, `phaChe.js:62`.

NGHIỆM THU: 22/23 · mục thiếu: F4 (chưa tới lượt, không tính là lỗi).
- Có bằng chứng: A1, A2, A3, B1, B2, B3, B4 (B4a + thu_HOPDONG_KH), B5, C1, C2, C3, C4, C5, C6, C7, D1, D2, D3, E, F1, F2, F3.
- E trả 403 DUONG_LA thay vì 404 như phiếu ghi; đã ghi Phát hiện.
- F4 còn: /soat-bao-mat, `node tu_chay/cong.js chay`, Chrome 390 / 820 / 1.280 px, thử tay trên điện thoại.

CHƯA SOÁT ĐƯỢC:
- Chưa chạy `node tu_chay/cong.js chay`, chưa chạy /soat-bao-mat.
- Không có Chrome / điện thoại để xem bề rộng màn và scrollWidth.
- Chưa đọc dữ liệu Turso thật: có món nào mang id topping hỏng không, có món nào thiếu khoá giá không.
- Chưa đọc mục G của CHECKLIST_CODE.md.
- Trường hợp khôi phục sao lưu từ trước bước 041 (`la_topping = 1` mà category khác `topping`) vẫn CHƯA KIỂM, như hồ sơ đã ghi.

BÀI HỌC:
- KHOÁ: hàm thuần nằm trong file JSX mà quyết định dữ liệu gửi máy chủ (`oCua`, `than`) thì đưa sang file JS thuần và gọi thật trong bài thử. Dò chuỗi chỉ dùng cho chữ hiện ra màn.
- NGUYÊN TẮC: mỗi nghi ngờ của lần soát trước phải có một dòng trong bảng vòng sửa (sửa / giữ + lý do), không được im lặng bỏ qua.
- NGUYÊN TẮC: màn gửi cả danh sách tick (cả hai phía món ↔ topping) là ghi đè theo người lưu sau. Phải ghi Phát hiện, hoặc máy chủ nhận "thêm / bỏ" thay vì cả danh sách.
```

## Vòng sửa 3 (sau soát lần 3 — ĐẠT, còn 2 lỗi nhẹ; vẫn trong giới hạn 3 vòng sửa)
| Lỗi / nghi ngờ lần 3 | Xử lý | Ca · đột biến |
|---|---|---|
| 1 C2o chỉ dò chuỗi | `oCua` + `laNhomTopping` + `DON_VI_MON_MOI` dời sang `Kho/chung.js` (JS thuần); bài thử `import()` và GỌI THẬT với danh sách [topping, món thường, topping ẩn, chính nó, id không có] | C2o — BV-LOC-TOPPING-HONG · VS-LOC-THEO-DANG-BAN |
| 2 tải lại lỗi sau Lưu | không có số mới thì `chup(f)` (ô = số vừa lưu) + báo lỗi tải lại | C2p — BV-TAI-LOI-IM |
| bài cũ thu_KHOGON2 D5 (dò `soGon(d.luong_hien)` trong SanPham.jsx) | đọc SanPham + chung.js; thêm D5c đỏ trên gốc (LUAT §6.9) | D5c |
| Nghi ngờ: ghi đè khi hai người sửa danh sách tick | GIỮ thiết kế (bản thử đã chốt "tick ở đây hay ở từng món đều như nhau") — ghi Phát hiện | — |
| Nghi ngờ: chép nhóm chép id hỏng | GIỮ (quầy / App đọc theo la_topping = 1 nên không bán nhầm) — ghi Phát hiện | — |
| Nghi ngờ: món mới khi không còn nhóm thường | GIỮ (hiếm; máy chủ đặt juice — nhóm gốc không xoá được nên luôn có) — ghi Phát hiện | — |

Bằng chứng vòng 3: bài mới trên HEAD trước vá (b3af871e, cây chép ra nháp) → 119 đạt · 2 hỏng (✗ C2o — [null, …] · ✗ C2p); thu_KHOGON2 bản mới trên GỐC d6a04214 → 94 đạt · 1 hỏng (✗ D5c).
Sau vòng 3: thu_KHOMON1 121 đạt · 0 hỏng; trên GỐC: 7 đạt · 106 hỏng · 113 ca; thu_KHOGON2 95 đạt · 0 hỏng; npm test -- --day-du PASS 145 · FAIL 0 · CẢNH BÁO 1;
đột biến đối chứng xanh 121 · 43 đột biến · BẮT 43 · SỐNG 0 · HỎNG 0 · LẠC 0. Đột biến thêm vòng 2–3: BV-LOC-TOPPING-HONG · VS-SO-KHONG-AM-CHEP · VS-LOC-THEO-DANG-BAN · BV-TAI-LOI-IM.
SOÁT LẦN CUỐI: lần 3 ĐẠT (còn 2 lỗi nhẹ → đã sửa ở vòng 3, không gọi agent soát thêm — LUAT §6.5).

## Soát bảo mật
/soat-bao-mat — subagent general-purpose độc lập, chỉ đọc, diff `d6a04214..HEAD` (bỏ client/dist/assets), lời nhắc tiếng Anh + "Tiền lệ của kho này" nguyên văn.
Số lỗ hổng trước lọc: 0 · sau lọc: 0 (không có lỗ hổng nên không chạy bước 3 lọc báo nhầm). Báo cáo chép nguyên văn:

```
Kết quả soát bảo mật nhánh viec/KHO-MON-1 (thay đổi `git diff d6a04214 HEAD`, bỏ qua client/dist/assets): **Không tìm thấy lỗ hổng** đạt ngưỡng tin cậy (≥ 8/10, mức HIGH/MEDIUM).

Mình chỉ đọc code, không sửa file, không commit. Các điểm đã kiểm:

1. **Quyền của đường lưu món mới `POST /kho/mon` và `PUT /kho/mon/:id`** (server/kho/duong.js:146-176)
   - Cả router có `authenticate` (duong.js:41). Sau đó qua cổng `checkPermission('manage_settings')`, giống POST/PUT `/products` và PUT `/products/price` cũ. Không có đường nào cho làm nhiều hơn trước.
   - Phần công thức (`kieu`, `cong_thuc`, `han_ngay`, `cho_ban_thieu`, `me_ra`, `me_ghi`) bị chặn 403 nếu không phải `owner`. Lệnh chặn nằm trong `kiemLuuMon` (mon.js:217-218) và chạy trước khi mở giao dịch.
   - `nhom_id` bị bỏ khỏi thân yêu cầu (mon.js:239), nên người không phải chủ quán không sửa được nhóm công thức qua đường này.
   - `role` lấy từ `req.user` (JWT), không lấy từ thân yêu cầu.

2. **Giá** (mon.js:153-155, 220-224, 286-289)
   - Giá ghi qua cùng hàm `ghiGia` mà PUT `/products/price` đang dùng, cùng quyền `manage_settings`. Kiểm số nguyên ≥ 0.
   - Đây là việc quản trị đặt giá danh mục, không phải máy khách tự khai giá đơn hàng. Máy chủ vẫn tự tra giá khi bán.

3. **Chèn SQL**
   - Các câu `UPDATE ... SET ${Object.keys(doi)...}` (mon.js:131) chỉ dùng tên cột cố định do `kiemMon` đặt, không lấy khoá từ thân yêu cầu.
   - `IN (?, ...)` đều dùng tham số. `req.params.ma` ở `/products/nhom/:ma/thu-tu-mon` cũng đi qua tham số.
   - Bước 041 chỉ ghép tên bảng cố định.

4. **Khoá nhóm Topping** (products.js:359, 377): chỉ thêm điều kiện chặn (409 NHOM_CO_DINH), không mở thêm quyền. PUT `/nhom/:ma/thu-tu-mon` dùng cùng cổng `manage_settings`.

5. **`POST /kho/san-pham/:id/trien-khai`** (duong.js:80-85): chỉ đọc và tính, cổng `QUAN_LY` giống GET cũ, dòng công thức được kiểm bằng `docDong`. Không ghi gì, không lộ thêm dữ liệu.

6. **Bỏ Nhập từ SX (multer)**: đây là gỡ bớt chỗ nhận file từ ngoài vào, tức là bớt bề mặt tấn công, không thêm lỗ.

7. **Màn quầy `client/src/pages/Kho/*`**: không có `dangerouslySetInnerHTML`, `innerHTML` hay `eval`. Thay đổi ở `api.js` chỉ chép thêm trường `ten` của lỗi.

8. **Dữ liệu trả ra**: GET `/kho/san-pham` (QUAN_LY) trả thêm `la_topping`, `gia_ban_rieng`, `topping_cho_mon`, `ghi_chu_nhanh`, `don_vi_ban`. Không có giá vốn, khoá, token hay dữ liệu khách.

Một ghi chú, không phải lỗ hổng (điểm 3/10):
- Trước đây sửa "% lệch cho phép" cần vai `owner`/`manager` (qua `/kho/nhom-cong-thuc`). Nay sửa ở PUT `/products/nhom/:ma` với quyền `manage_settings`, nên vai nào được chủ quán cấp `manage_settings` cũng sửa được ngưỡng cảnh báo lệch.
- Con số này chỉ là ngưỡng hiện cảnh báo, không đụng tiền hay dữ liệu khách, và quyền do chủ quán cấp. Mình không xếp nó vào lỗ hổng.

CHƯA KIỂM: mình không chạy máy chủ hay thử tấn công thật, chỉ đọc code. Cũng không rà các đường ghi `category` cũ (`/price`, `/batch/prices`, `/thong-tin`) vì việc này không đổi chúng.
```
Ghi chú quyền % lệch (điểm 3/10) chép sang Phát hiện.

SOÁT BẢO MẬT: ĐẠT

## Nghiệm thu — đếm từng mục
| Mục | Bằng chứng |
|---|---|
| A1 một loại nhóm, danh sách theo pos_nhom_mon | thu_KHOMON1 A1a · A1b · A1c |
| A2 + Nhóm mới / ✎ / ↑↓ / + Tạo nhóm mới… (route NHOM-MON-1) | A2a · A2b |
| A3 % lệch theo nhóm món (Q1a) + Pha chế / Tồn kho theo nhóm món (Q1b) | A3a–A3i · NC4 · NC5 · thu_KHO2a A0–A0d · F3 · F3c · F7b |
| B1 nhóm Topping cố định khoá ở máy chủ (cả công tắc — Q2) | B1a–B1i |
| B2 topping ⇔ nhóm ở mọi đường ghi + nâng cấp | B2a–B2k · NC1–NC8 |
| B3 chuyển ra / vào — hỏi, cùng giao dịch | B3a–B3h |
| B4 quầy / App không đổi hành vi (Q3: giá trị nhom_ten / nhom_thu_tu của topping bán riêng đổi theo — chủ quán duyệt) | B4a · thu_TOPPING1 · thu_TOPPING2 · thu_HOPDONG_KH (npm test) |
| B5 màn topping: giá thêm, bán riêng, món được thêm | B5a–B5n · B5j |
| C1 ← + đường dẫn, hỏi khi bỏ thay đổi (Q4: menu trái chưa) | C1a–C1d · D1d |
| C2 một nút Lưu, một đường, quyền từng phần, giá qua hàm giá | C2a–C2p · B3c |
| C3 Bán theo + "+ Khác" | C3a–C3c · C3a(màn) |
| C4 bỏ ô Thứ tự, Sắp thứ tự | C4a–C4c · C4a(màn) |
| C5 công thức: tiêu đề, chip cách làm, gõ tên, mẻ, cho bán thiếu | C5a · C5b · C2k |
| C6 tự tính, kg / lít, triển khai máy chủ | C6a–C6e |
| C7 khối topping món thường + ghi chú cuối + chép theo TÊN nhóm | C7a |
| D1 Kho hai tầng (Q5) | D1a–D1d · thu_KHO2b G1 · thu_KHOGON1 E2a · E2b · thu_KHO2a K2 |
| D2 chip Chưa sẵn sàng bán = /kho/mon-chua-san | D2a · D2b (moId bỏ cùng ChuaSan — Phát hiện) |
| D3 ← ở trên các màn con | D3a · D3b · D3c |
| E bỏ Nhập từ SX | E1–E3 · thu_KHO1 A1b · thu_BAO1a D2z |
| F1 thu_KHOMON1 đỏ trên gốc | bang_chung_do.txt (gốc: 7 đạt · 106 hỏng · 113 ca; HEAD 121 · 0) |
| F2 K5 không bị chặn | npm test -- --day-du PASS 145 · FAIL 0 (TOPPING-1/2, HOPDONG_KH, KHO-GON-1/2, NHOM-MON-1, ANH-MON-1) |
| F3 đột biến có đối chứng | dot_bien.py: đối chứng 121 · 43 đột biến · BẮT 43 |
| F4 soát / cổng / Chrome / thử tay | /ra-soat 3 lần (lần 3 ĐẠT) · /soat-bao-mat ĐẠT · cổng chay (dưới) · Chrome: CHƯA KIỂM · thử tay: chủ quán |

## Bài học
| Sự cố | Ngăn | Lý do / việc |
|---|---|---|
| Đột biến "gỡ ngoài giao dịch" BẮT vì 409 KHO_BAN, không vì câu kết luận (soát lần 1) | KHOÁ — làm luôn | `dot_bien.py`: dòng ✗ chứa KHO_BAN không tính là BẮT (835ce59e); đột biến đổi sang VS-GHI-NUA-CHUNG |
| Màn đổi từ "lưu từng khối" sang "gửi cả thân" → phép kiểm của mọi trường thành cổng chặn mọi lần lưu (topping ẩn, đơn vị dài, tên trùng) | NGUYÊN TẮC (đề xuất, KHUON_LOI.md ngoài Phạm vi) | K5 bổ sung: "Gộp nhiều nút Lưu thành một → màn chỉ gửi phần ĐÃ ĐỔI, và liệt kê K5 cho từng trường theo dữ liệu cũ trước khi viết màn" — ví dụ KHO-MON-1 soát lần 1 |
| Ô chọn chỉ vẽ chip cho id hợp lệ → id còn lại trong state không gỡ được (soát lần 2) | NGUYÊN TẮC (đề xuất) | K4: "giá trị của ô chọn phải lọc lúc nạp bằng CÙNG vị từ máy chủ, hoặc vẽ đủ mọi id" — ví dụ id không còn là topping |
| Hàm thuần trong JSX quyết định dữ liệu gửi máy chủ chỉ bị dò chuỗi (soát lần 3) | KHOÁ — làm luôn | oCua dời sang chung.js, bài gọi thật (C2o). Đề xuất kiem_tra: ngoài Phạm vi việc này — ghi để chat xét |
| Nới luật máy chủ để sửa lỗi màn → thu_TOPPING1 T05e đỏ | BỎ (đã có K8) | trả lại luật cũ, sửa ở màn |
| Sửa ca sau khi ghi bằng chứng đỏ (B5k) mà không ghi lại | BỎ (cổng A16 đã canh) | đã ghi lại |
| Commit bài thử cuốn theo file `git rm` từ trước (51d49419) | NGUYÊN TẮC (đề xuất) | K7: "`git rm` là đã stage — commit tiếp theo cuốn theo; xoá file thì commit ngay trong bước đó" |
| Bước 041 đọc pos_products khi kho chưa có bảng (thu_KHAPI3 C4b bắt) | BỎ | lỗi một lần, bộ kiểm đã bắt |
| Cổng `tinh` với mốc PHIEU đầu tiên kéo file của các việc chat ghép vào (A6 ×70) | KHOÁ (đề xuất, tu_chay/ ngoài Phạm vi) | skill bước 4 / ra-soat: khi nhánh có commit "Ghep … vao viec/<MÃ>" thì mốc = lần ghép cuối; việc này dùng d6a04214 |
| Người gác chặn lệnh ghép (B-PHANTICH ×6, B-BIMAT-CHU ×3, B-CHUONGTRINH, B-CD-VITRI, GIT-LENH) | BỎ | làm theo hướng dẫn, tách lệnh / commit trước |
| Vượt ngân sách (~1.000 dòng code thay ~600) | BỎ | đã nêu ở kế hoạch, chủ quán duyệt Q1b |
Dọn: không đề xuất xoá lời dặn nào lần này.

## Báo cáo 7 mục
```
VIỆC:        KHO-MON-1 — Món & công thức gọn: một loại nhóm, Topping là nhóm cố định, một màn sửa món một nút Lưu, Kho hai tầng, nút ← ở mọi màn con
ĐÃ SỬA:      server/kho/mon.js (mới) — luật ghi món MỘT chỗ: kiemMon / ghiMon (la_topping theo nhóm, 409 CAN_XAC_NHAN khi chuyển ra / vào nhóm Topping, gỡ cùng
             giao dịch), taoMon, ghiGia (kiểm changes), kiemCongThuc / ghiCongThuc, đơn vị "Bán theo", kiemLuuMon (403 CHI_CHU_QUAN trước giao dịch) / ghiLuuMon
             server/kho/duong.js — POST / PUT /kho/mon, POST /san-pham/:id/trien-khai, PUT /san-pham/:id gọi mon.js; bỏ /nhap-sx + multer + /nhom-cong-thuc
             server/routes/products.js — POST / PUT /products gọi mon.js; /price qua ghiGia; nhóm cố định 409 NHOM_CO_DINH (xoá, tên, mã, công tắc); % lệch;
             PUT /nhom/:ma/thu-tu-mon
             server/kho/duLieu.js, phaChe.js — % lệch, Pha chế, Tồn kho, Định mức theo nhóm món; luuSanPham giữ nhom_id khi không gửi
             server/utils/topping.js — MA_NHOM_TOPPING, MA_NHOM_CO_DINH, laToppingTheoNhom · server/kho/tinh.js — soKhongAm một hàm
             server/nang_cap/041_nhom_topping.js — cột lech_cho_phep, nhóm Topping, topping cũ sang nhóm, "Topping (cũ)", chép % lệch (số nhỏ nhất)
             xoá server/kho/nhapSx.js, Kho/NhapSx.jsx, Kho/ChuaSan.jsx
             client/src/pages/Kho/ — index.jsx hai tầng + hỏi khi đổi tab; DanhSachMon.jsx, KhoiCongThuc.jsx, ThanhLui.jsx, HopHoi.jsx (mới); SanPham.jsx viết lại
             (một nút Lưu, chỉ gửi phần đổi); ToppingMon.jsx viết lại; chung.js (hienLuong, oCua); DinhMuc, XemPhieu, NguyenLieu (← ở trên); kho.css · api.js err.ten · dist build
BÀI THỬ:     cong_cu/thu_KHOMON1.js — gốc d6a04214 → ĐỎ 7 đạt · 106 hỏng · 113 ca; HEAD → XANH 121 · 0. Bài cũ sửa thường (đỏ trên gốc, xanh HEAD): thu_KHO1 80,
             thu_KHO2a 86, thu_KHO2b 79, thu_KHO3a 146, thu_KHOGON1 145, thu_KHOGON2 95, thu_BAO1a 98. Đột biến: đối chứng 121 · 43 · BẮT 43.
             npm test -- --day-du PASS 145 · FAIL 0 · CẢNH BÁO 1
ĐÃ RÀ K4:    grep "category" / "la_topping" / "topping_cho_mon" trong server → mọi câu ghi category đi qua mon.js (đặt la_topping) hoặc chèn juice / tea (cờ 0)
             hoặc 041; grep "kho_nhom_cong_thuc" / "nhom_id" → mọi chỗ đọc chuyển sang pos_nhom_mon (duLieu ×4, phaChe ×1), chỉ còn ghi kho cũ;
             grep "nhapSx" → 0; "soKhongAm" → 1 định nghĩa; nút "Quay lại" / "Xong" cuối màn Kho → 0
CHƯA KIỂM:   Chrome 390 / 820 / 1.280 px + scrollWidth (chưa dựng máy chủ + đăng nhập thật trong phiên này) · thử tay trên điện thoại (chủ quán) · bấm menu trái
             khi chưa lưu chưa hỏi (Q4) · hai người cùng sửa danh sách tick: người lưu sau ghi đè · khôi phục sao lưu từ trước 041 · dữ liệu Turso thật
             (món id topping hỏng, món thiếu khoá giá, đơn vị > 12 ký tự) · B5f "hai người cùng bấm" chỉ có ca, không có đột biến tất định ·
             POST /kho/nhap-sx trả 403 DUONG_LA (như mọi đường lạ của /kho), phiếu ghi 404
GIT:         (xem dòng git log ở câu trả lời cuối phiên; nhánh viec/KHO-MON-1 đã push)
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 3 · BỎ 5 — chi tiết ở ## Bài học
```
Thử tay cho chủ quán (điện thoại): (1) Kho › Thiết lập › Món & công thức › "+ Nhóm mới" Cà phê → mở Cà Phê Đen, chọn nhóm Cà phê, Bán theo "ly", Lưu → quầy thấy ở tab Cà phê;
(2) mở Trân châu đen (nhóm Topping), tick 2 món trà ở "Món được thêm topping này", Lưu → mở món trà thấy trân châu đã tick; (3) sửa một dòng công thức rồi bấm ← → máy hỏi trước khi bỏ.

## Cổng
`node tu_chay/cong.js chay . d6a04214 HEAD viec/KHO-MON-1` (mốc = lần chat ghép cuối d6a04214; mốc PHIEU đầu 29432173 kéo theo file của 3 việc chat ghép vào — A6 ×70, xem Bài học):
· CẢNH BÁO A16: `cong_cu/thu_KHOMON1.js` chạy trên gốc in 113 ca ≠ 121 ca ở head — bài dừng sớm trên gốc thì bỏ qua (đúng: gốc thiếu bước 041 nên mục NC chỉ chạy NC0)
✓ CỔNG CHẠY ĐẠT

## Chat bàn 43 soát lần cuối + ghép main (30.11 tối)
- Ghép main 0acad71f (#118 KHO-DON-VI-1) → 1649f6e2. Xung đột 3 file giải tay: duong.js (giữ bản KHO-MON-1 bỏ /nhom-cong-thuc, soKhongAm từ tinh + gắn
  lại `router.use(require('./duongQuyCach')(loiGhiKho))` của KHO-DON-VI-1), tinh.js (soKhongAm + khối đơn vị KHO-DON-VI-1, export cả hai), NguyenLieu.jsx
  (import ThanhLui + soGon). client/dist build lại. Bước nâng cấp: 040 quy cách (main) · 041 nhóm Topping (việc này) — không trùng.
- HOP_DONG_API_KH.md: chat ghi dòng "Bổ sung 30.11.2026 · KHO-MON-1" dưới v24 (Q3, KHÔNG tăng PHIEN_BAN); phiếu thêm file này vào Phạm vi (chỉ chat sửa).
  Báo App KH: claude/TRA_LOI_POS_30112026d.md (Project).
- `npm test` / `--day-du` trên 1649f6e2: 145 đạt · 1 hỏng = thu_NDAPI1 (lỗi riêng hộp cát — phiên bản express; hỏng y hệt trên main) · dist KHỚP src.
- `node tu_chay/cong.js tinh . origin/main HEAD viec/KHO-MON-1` trước khi sửa phiếu: A6 HOP_DONG_API_KH.md (đã thêm Phạm vi) + A19 (dòng dưới).

HEAD ĐÃ KIỂM: 1649f6e2
