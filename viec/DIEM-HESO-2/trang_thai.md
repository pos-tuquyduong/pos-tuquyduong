# DIEM-HESO-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/DIEM-HESO-2 · cây sạch · HEAD b3a1878 · FETCH_HEAD b3a1878 (bằng nhau → không kéo)
- git log --oneline -3:
  - b3a1878 PHIEU: DIEM-HESO-2 — hệ số điểm theo món ×1–×5 (chờ duyệt kế hoạch)
  - 2d4496a Merge pull request #246 from pos-tuquyduong/viec/KHOIPHUC-1
  - 2ba9e8c KHOIPHUC-1: Phát hiện — cổng GitHub A13 FAIL 1 không tái hiện (kho + cây mới kiểu CI: --day-du 243·0), khoanh vùng + đề xuất in dòng ✗

## Tiến độ
- Bước 1–3: đọc code, viết `ke_hoach.md`. Phiếu ghi **CHỜ DUYỆT KẾ HOẠCH** → push rồi DỪNG.
- Bước 3: `ke_hoach.md` viết xong; agent phụ (chỉ đọc) soát 4 câu → sửa theo soát: bỏ cột hệ số ở dòng đơn (ghi vào `tich_diem` dòng, 0 = tắt,
  1–5 = ×n), bỏ sửa `kich_ban.js`, thêm số tay D5–D8, ca đền một phần M5b + cộng dồn M7b, cửa `POST /products` (H7), danh sách bài thử điểm cũ (K5).
- DỪNG chờ chủ quán duyệt kế hoạch + trả lời 6 câu ở `ke_hoach.md` mục 7.

## Câu hỏi
Xem `ke_hoach.md` mục 7 (6 câu, mỗi câu có đề xuất).

## Phát hiện
- Màn Cài đặt › Điểm & quà (`client/src/pages/CaiDat/TichDiem.jsx`, ngoài Phạm vi) có thể hiện thêm hệ số điểm từng món — để việc sau.
- Nhãn "×n điểm" trên ô món ở màn Bán hàng: KHÔNG làm trong việc này (chat duyệt Q4 — bản vẽ màn Bán hàng đã chốt). Chủ quán muốn thì mở việc riêng + sửa bản mẫu `ban_mau_pos/` trước. Nghiệm thu 5 của phiếu bỏ.
- `diem_du_kien` không biết trước khách sẽ trả bằng quà chào mừng hay nhập mã bill — hợp đồng + thư App ghi rõ "dự kiến" (chủ quán duyệt Q6).

## Làm tiếp (tiep) — đối chiếu
- Nhánh viec/DIEM-HESO-2 · cây sạch · HEAD 37ee611 · FETCH_HEAD 37ee611 (bằng nhau)
- git log --oneline -3:
  - 37ee611 PHIEU: DIEM-HESO-2 — chat duyệt kế hoạch (Q1–Q6; bỏ nhãn quầy, giữ bản mẫu)
  - e00c35d DIEM-HESO-2: kế hoạch (chờ duyệt) + trạng thái
  - b3a1878 PHIEU: DIEM-HESO-2 — hệ số điểm theo món ×1–×5 (chờ duyệt kế hoạch)
- Kế hoạch đã duyệt (phiếu mục "Chat duyệt kế hoạch"): làm Phần 1–3 A; BỎ nhãn quầy (nghiệm thu 5) — không sửa BanHangMoi.jsx.

## Làm tiếp — bước 4–6 (18.12)
- Bài thử `cong_cu/thu_DIEMHESO2.js` viết trước (a44c1f0, 4d88bc1), thêm H8 (ô Kho, 6ae0277). Trên code CHƯA vá: 7 đạt · 31 hỏng (`bang_chung_do.txt`).
  Trên code đã vá: 38 đạt · 0 hỏng. 7 ca xanh trên gốc là ca K5 / hồi quy (D3 món tắt vẫn 0, D4 Flash 0, M5 · M7b đền / hoàn, M9 huỷ, M11a I8 sạch, A3 báo giá
  không ghi điểm) — giữ để canh đường hợp lệ không bị chặn oan.
- Sửa câu sai lúc viết hợp đồng: ghi "điểm dự kiến gồm hệ số hạng / khung giờ" — đọc lại `server/routes/orders.js` `diemTheoCauHinh` (chỉ chia mỗi N đồng,
  không hệ số hạng) → sửa câu ở hợp đồng + thư App (b472131). K1.

## Bảng chỗ vá → đột biến (`viec/DIEM-HESO-2/dot_bien.py`, bài `thu_DIEMHESO2.js`)
| Chỗ vá | Đột biến | Ca phải bắt |
|---|---|---|
| `diemThat.js` tienHangDiem nhân hệ số dòng | BV-HE-SO-TIEN-HANG | D8 / D1 |
| `diemThat.js` heSoDong: dòng tắt = 0 | VS-HE-SO-DONG-TAT | D8 / D3 |
| `diemThat.js` heSoDong: cờ NULL (dòng cũ) = ×1 | VS-NULL-HE-SO | D8 |
| `diemThat.js` trần tiền hàng chỉ cắt phần gói / thẻ (Q22) | VS-TRAN-CU | D5 |
| `diemThat.js` làm tròn MỘT lần trên tổng (soát 1) | VS-LAM-TRON-TUNG-DONG | D2 |
| `diemThat.js` tienHoanTinhDiem: đền món bật theo hệ số | BV-HE-SO-DEN | M5 / M5b |
| `diemThat.js` heSoDiemHopLe: trần 5 | VS-KIEM-HE-SO-6 | H3a |
| `diemThat.js` heSoDiemHopLe: số nguyên | VS-KIEM-HE-SO-LE | H3a |
| `kho/mon.js` kiemMon không ép chuỗi | VS-KIEM-HE-SO-EP-CHUOI | H3a |
| `kho/mon.js` kiemMon kiểm he_so_diem | BV-KIEM-HE-SO | H3a |
| `kho/mon.js` kiemLuuMon: he_so_diem trong danh sách cột GHI (soát 1 đổi tên) | BV-GHI-HE-SO | H1 |
| `kho/mon.js` chupMon chụp he_so_diem cho nhật ký (soát 1) | BV-CHUP-MON-HE-SO | H5 |
| `utils/nhatKyCaiDat.js` tên mục "hệ số điểm" | BV-TEN-NHAT-KY | H5 |
| `kho/duLieu.js` docSanPham trả he_so_diem | BV-DOC-HE-SO-KHO | H6 |
| `nang_cap/097_he_so_diem.js` thêm cột | BV-097 | O1a |
| `routes/orders.js` dòng món ghi hệ số lúc bán | BV-CHUP-HE-SO-DONG | D1 |
| `utils/topping.js` dòng topping ghi hệ số của nó | BV-HE-SO-TOPPING | D6 |
| `routes/kh/index.js` /menu he_so_diem | BV-MENU-HE-SO | A1 |
| `routes/kh/index.js` món tắt điểm → 1 | VS-MENU-TAT-THEO-HE-SO | A1 |
| `utils/donApp.js` báo giá diem_du_kien | BV-DIEM-DU-KIEN | A2 |
| `routes/orders.js` donCoDiem vế Flash (báo giá + lúc bán) | VS-DU-KIEN-FLASH | A2 (báo giá) · D4 (lúc bán) |
| `routes/orders.js` donCoDiem vế SĐT (soát 1) | BV-DU-KIEN-SDT | A2b (CHỈ báo giá — lúc bán đơn không SĐT không có khách để cộng, A5 xanh cả khi gỡ vế) |
| `routes/orders.js` donCoDiem vế nạp (soát 1) | BV-DU-KIEN-NAP | A2 (báo giá) · A5 (lúc bán, vòng 2) |
| `routes/orders.js` donCoDiem vế gift (soát 1) | BV-DU-KIEN-GIFT | A2b (báo giá) · A5 (lúc bán, vòng 2) |
| `routes/orders.js` diem_du_kien theo cài đặt điểm (tắt → 0) (soát 1) | BV-DU-KIEN-CAI-DAT | A2 |
| `cong_cu/gia_lap/bat_bien.js` I8 đền theo hệ số | BV-I8-HE-SO-DEN | M11a |
| `bat_bien.js` I8 dòng tich_diem ngoài 0 … 5 (soát 1) | BV-I8-HE-SO-LA | M11c |
| `bat_bien.js` I8 tien_hang_diem > 5 × tiền hàng (soát 1) | BV-I8-TRAN-THD, VS-I8-TRAN-BIEN | M11d |
| `bat_bien.js` HE_SO_DIEM_TRAN = trần máy chủ HE_SO_DIEM_TOI_DA (soát 2) | VS-I8-TRAN-LECH | M11e (cả M11c, M11d) |
| `client/src/pages/Kho/chung.js` oCua đọc hệ số | BV-O-KHO-DOC | H8 |
| `client/src/pages/Kho/SanPham.jsx` thân lưu gửi hệ số | BV-O-KHO-GUI | H8 |

### Kết quả đột biến (18.12, `python3 viec/DIEM-HESO-2/dot_bien.py`)
- ĐỐI CHỨNG thu_DIEMHESO2.js (bản chưa đột biến): XANH · 38 đạt · 0 hỏng
- TỔNG 22 đột biến · BẮT 22 · SỐNG 0 · HỎNG 0 · LẠC 0 (mỗi đột biến bắt đúng ca ở bảng trên)

## Bài thử cũ đổi (LUAT §6.7 — danh sách trắng thêm `he_so_diem`, vẫn so BẰNG; ĐỎ trên gốc, `SỐ CA` trong `bang_chung_do.txt`)
- thu_ANHMON1 F2 · thu_KH1 E5 · thu_KHAPI2 E3 · thu_KHSP1 C3 · thu_THONGTINMON1 C3 (khoá món `/api/kh/menu`) · thu_KHOTHE1 T16d (ô của `oCua`) ·
  thu_KHO1 D1 (cột `pos_products`). Không bài nào vào `## Bài thử cũ sửa` (bản mới đều ĐỎ trên gốc).
- Bộ kiểm lần đầu đỏ 13: 7 bài trên + khối máy đọc hợp đồng quên `phien_ban` 62 (thu_HOPDONG_KH, thu_GIOVN1, thu_WALLET2 — sửa aa5ed170) + 3 bài đọc lịch
  sử git (thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1) đỏ vì kho NÔNG (phiên mở từ bản chụp) → `git fetch --unshallow`, chạy lại xanh, không sửa bài.
- Công cụ sửa file làm mất một dấu cách trong tên ca tiếng Việt (thu_ANHMON1 "(27khoá") — F8; soát `git diff --word-diff`, sửa 236679da.

## Soát độc lập — lần 1 (/ra-soat, agent độc lập, 18.12) — chép nguyên văn
Mình đã soát cả nhánh viec/DIEM-HESO-2. Kết luận: **KHÔNG ĐẠT**, nhưng không có lỗi nào làm sai số điểm thật mà khách được cộng hay bị trừ. Phần tính điểm, đền, hoàn và I8 đều đúng với số tính tay. Chỗ chưa đạt: còn thiếu ca thử và đột biến so với kế hoạch đã duyệt, cộng mấy câu sai trong hợp đồng và chú thích. Tất cả đều là lỗi nhẹ, thuộc diện LUAT §6.5 (lỗi nhẹ → làm vòng sửa ngay trong phiếu), không phải dừng hỏi chủ quán.

KHÔNG ĐẠT

**LỖI TÌM ĐƯỢC:**
- `cong_cu/thu_DIEMHESO2.js:526-539` (ca A2) — thiếu ca "giỏ gift → `diem_du_kien` 0". Kế hoạch đã duyệt (ke_hoach.md mục 4, dòng A2) ghi "giỏ nạp / gift → 0", và hợp đồng (`HOP_DONG_API_KH.md:86`) cùng thư `THU_APPKH.md:13` đều hứa gift → 0. Nhưng `grep gift` trong bài thử ra 0 chỗ, nên vế `!giftBan` ở `server/routes/orders.js:1084` không có ca nào khoá. — K3 / K4
- `viec/DIEM-HESO-2/dot_bien.py:28-58` — điều kiện `diem_du_kien` ở `orders.js:1084` có 5 vế (`phone`, `!flashApplied`, `!goiNap`, `!giftBan`, cài đặt tắt qua `docCauHinhDiem`) mà chỉ vế Flash có đột biến (VS-DU-KIEN-FLASH). KHUON_LOI bổ sung 11.11 bắt "đột biến cho TỪNG vế kiểm". Ca A2n (nạp) và A2t (tắt điểm) có đó nhưng chưa có đột biến nào chứng minh chúng bắt được. — K3
- `dot_bien.py` thiếu đột biến `VS-lam-tron-tung-dong` mà kế hoạch đã duyệt hứa (ke_hoach.md mục 5: "làm tròn điểm từng dòng → D2 đỏ: 8 thay 9"). Grep "TUNG" trong dot_bien.py và trang_thai.md ra 0 chỗ. Bị bỏ mà không ghi Phát hiện, nên câu "(làm tròn TỪNG dòng ra 2 + 6 = 8)" trong tên ca D2 chưa có đột biến nào đứng sau. — K3 / K1
- `server/kho/mon.js:402` (`chupMon` thêm cột `he_so_diem`, đường ghi nhật ký Cài đặt) chưa có đột biến riêng. Đột biến `BV-NHAT-KY-HE-SO` thực ra sửa danh sách trắng `kiemLuuMon` ở `mon.js:249`, không phải chupMon, nên tên không khớp việc làm (bảng trong trang_thai.md ghi "kiemLuuMon ghi nhật ký"). Đột biến đó còn làm H1 đỏ trước cả H5. — K3 (tên ca nói một đằng, máy kiểm một nẻo)
- `HOP_DONG_API_KH.md:83` và `:1243` ghi "duyệt kế hoạch 16.12". Sai: kế hoạch duyệt 18.12 (phieu.md, mục "Chat duyệt kế hoạch e00c35d7 (18.12.2026 15:05"); 16.12 19:40 chỉ là ngày chốt tên trường (`QUYET_DINH_CHU_QUAN.md:557`). Còn `:84` ghi "chủ quán đặt ở Kho › Sản phẩm", trong khi màn thật và thư App ghi "Kho › Món & công thức". — K1
- `server/utils/diemThat.js:40-41` — chú thích cũ còn nói tien_hang_diem "có thể hơn tổng da_tra các dòng bật ≤ 1đ mỗi dòng". Từ việc này nó lớn tới ×5. — K1 (chú thích cũng là khẳng định)
- `client/src/pages/Kho/chung.js:43-47` — khối chú thích DIEM-HESO-2 và `HE_SO_DIEM` bị chèn vào GIỮA chú thích `/** KHO-MON-1 — dữ liệu món → giá trị các ô… */` (dòng 43) và `export function oCua` (dòng 47). Chú thích của oCua giờ treo trên một hằng số. — K7 (cùng khuôn "chú thích dán giữa" đã gặp ở thu_KHOTHE1)
- `server/routes/orders.js:1084` và `:1147` — cùng một điều kiện "đơn có điểm" (`phone && !flashApplied && !goiNap && !giftBan`) viết hai lần. `tienHangDiem(orderItems, total - phiKhachTra, true)` cũng tính hai lần (`:1085` và `:1141`). K4 "MỘT vị từ cho 'có gì để làm' và 'làm'": sau này ai thêm điều kiện loại trừ vào coDiem thì điểm dự kiến sẽ lệch. Cách gọn: tính `tienHangDiemDon` và một biến `coTheDiem` MỘT lần trước khối `if (phien?.chiTinh)`, cả hai chỗ cùng dùng. — K4 / đơn giản

**NGHI NGỜ:**
- **Đối soát (LUAT §5):** I8 (`cong_cu/gia_lap/bat_bien.js:217`) dùng luôn `o.tien_hang_diem` do máy chủ đã lưu, không tự tính lại Σ dòng × hệ số. Hệ số nhân sai lúc bán (hoặc dòng ghi tich_diem bậy) sẽ KHÔNG bị Đối soát bắt; M11b chỉ phá bảng điểm, không phá tien_hang_diem. Tính năng tiền mới này chưa có quy tắc đối soát riêng. Gợi ý thêm phép canh: `tien_hang_diem ≤ HE_SO_TOI_DA × (total − ship)` và mọi dòng `tich_diem ∈ {NULL, 0..5}`, hoặc dòng báo "điểm phát thêm do hệ số" theo ngày.
- **I8 và máy chủ chia khoản đền khác nhau khi cùng một mã có ly TẮT kèm topping BẬT.** Máy chủ (`diemThat.js:115`) tách phần tắt theo tỉ lệ giá; I8 (`bat_bien.js:191-192`, EXISTS `tich_diem = 0`) coi cả khoản đền là tắt. Lệch này có sẵn từ TOPPING-1, không do nhánh này gây ra; nhưng `den_them` mới cộng thêm vào nên khoảng lệch đổi theo hệ số. Bài thử không có ca này.
- **M5 xanh trên gốc chỉ do trùng số** (gốc: 5 điểm, trừ 3, còn 2; số đúng: 10, trừ 8, còn 2). trang_thai.md xếp nó là "ca K5 / hồi quy" là không đúng; ca thật sự phân biệt được là M5b, M6, M7. Đột biến BV-HE-SO-DEN vẫn bắt được nên không ảnh hưởng bằng chứng.
- **H8 dò chuỗi JSX bằng regex** (`thu_DIEMHESO2.js:404`). Một dòng chú thích chép đúng chuỗi đó cũng làm nó xanh (marker suông). Phần `oCua` thì gọi thật nên ổn.
- **Đường hợp lệ (K5) mình đã liệt kê:** sửa món không gửi khoá (H6 xanh); dist cũ không có ô (không gửi khoá); món mới ở màn Kho gửi số 1 (`SanPham.jsx` `khac` → true khi `!sp`, hợp lệ); `POST /products` không nhận khoá này (H7); khôi phục từ nhật ký (`KHOI_PHUC_DUOC.mon` chỉ nhận price / gia_ban_rieng, `nhatKyCaiDat.js:27`); `chep-nhom` (`products.js:140-150`) không đụng cột. Không thấy luồng nào bị chặn oan; client không có chỗ nào gọi `productsApi.update`.
- **Đường tiền (P3/P4):** hệ số lấy từ DB (`orders.js:461-468` SELECT *, `topping.js` traSanPham). Không có `...item` / `...req.body` trộn vào dòng đơn (grep 0 chỗ). `diem_du_kien` do máy chủ tính (`donApp.js` `ct.diem_du_kien ?? 0`). Không thấy trường nào máy chủ tin theo client.
- **K4 các chỗ ghi `tich_diem` của dòng đơn:** grep ra 2 chỗ INSERT (`orders.js:1270`, `kenh/duLieu.js:103`, luôn ghi 0) và 4 chỗ dựng dòng (`orders.js:554` món đã vá; `:588` gói và `:624` hạng giữ 0/1 = ×1; `topping.js:78` đã vá). Chỗ đọc `tich_diem` của dòng: chỉ `diemThat.js` (`batDiem`, `heSoDong`, đã vá) và I8 (`den_tat`, `den_them`, `goi_bat`). Client không có chỗ nào đọc `tich_diem` của dòng đơn (chỉ `CaiDat/TichDiem.jsx` đọc của MÓN). Mọi đường điểm dùng `tienTinhDiem`: orders.js:1192/1749, hoaDon.js:90, signup-codes.js:253, kh/nhapMaBill.js:48 (đều tự nhận hệ số qua tien_hang_diem); gioiThieu.js:99 ép null nên không ảnh hưởng. Mình đã chứng minh trần Q22 mới (`diemThat.js:55`) cho đúng kết quả cũ khi mọi hệ số là 1.
- **trang_thai.md lúc soát chưa có:** kết quả `node tu_chay/cong.js chay` (LUAT §6.3), 1–3 thao tác thử tay cho ô Kho (§6.4), báo cáo 7 mục, `## Bài học`. Có thể phiên chính đang làm.

**NGHIỆM THU:** 4/4 mục có bằng chứng (mục 5 đã bỏ theo chat duyệt Q4) · mục thiếu: không có. Còn thiếu ca / đột biến của kế hoạch, ghi ở LỖI.
1. Ô Hệ số điểm, quyền, nhật ký: O1a/O1b, H1–H8 (`thu_DIEMHESO2.js:346-406`) ✓
2. Điểm = Σ dòng × hệ số, làm tròn một lần: D1–D8 (D2 có phân số lẻ 9,45 → 9, D4 Flash / Giờ vàng) ✓
3. Mọi đường điểm cùng hàm: M1 App · M2/M3b mã bill cửa cũ · M3/M4 `/nhap-ma-bill` · M5–M7b đền / hoàn · M9 huỷ · M10 hoá đơn · M11a/b I8 (đối soát gọi I8 ở `doiSoat.js:340`) ✓
4. `/api/kh`: A1–A4 + `THU_APPKH.md` + `thu_HOPDONG_KH.js` so khoá trả theo khối máy đọc v62 ✓ (riêng vế gift chưa có ca)

**CHƯA SOÁT ĐƯỢC:**
- Không chạy lại được bài trên code CHƯA vá: người gác chặn lệnh giải nén bản gốc ra nháp ("ngoài phạm vi phiếu"). Phần "đỏ trên gốc" mình dựa vào `bang_chung_do.txt` (7 đạt · 31 hỏng) cộng suy luận từ code.
- Trên HEAD mình tự chạy `node cong_cu/thu_DIEMHESO2.js`: 38 đạt · 0 hỏng.
- Không chạy `dot_bien.py` (22/22 là số trang_thai.md tự ghi), không chạy `npm test`, `--day-du` (so băm dist), `cong.js`.
- P1 chỉ kiểm thứ tự commit (dist f155c7a sau src d8f5282) và dist có chuỗi `kho-o-he-so-diem`; chưa so băm.
- Chưa thử trên Turso thật, chưa xem App KH hiển thị.

**BÀI HỌC:**
- **KHOÁ:** phép tự động đối chiếu `dot_bien.py` với danh sách đột biến trong `ke_hoach.md` mục 5, và ca A* với bảng ca của kế hoạch. Đột biến hay ca đã duyệt mà biến mất thì đỏ (ở việc này mất VS-lam-tron-tung-dong và ca gift).
- **KHOÁ:** thêm phép canh I8 / Đối soát độc lập với `tien_hang_diem` đã lưu (trần ×HE_SO_TOI_DA, `tich_diem` dòng trong 0..5).
- **NGUYÊN TẮC (K3):** điều kiện nhiều vế mới viết (như `diem_du_kien`) → mỗi vế một ca và một đột biến; tên đột biến phải nói đúng dòng nó sửa.
- **NGUYÊN TẮC (K1):** trong hợp đồng phân biệt "ngày chủ quán quyết" với "ngày duyệt kế hoạch"; chèn chú thích mới thì không đặt giữa JSDoc và hàm nó mô tả.
- **NGUYÊN TẮC (K4):** "có điểm hay không" chỉ một biến, dùng cho cả báo giá lẫn lúc bán.

Ghi chú: mình không ghi gì vào kho, cũng không dùng dữ liệu nào từ memory (memory trống).

## Vòng sửa 1 (theo soát lần 1)
| Lỗi soát nêu | Sửa | Ca / đột biến |
|---|---|---|
| A2 thiếu ca gift; vị từ diem_du_kien chỉ có đột biến vế Flash | ca A2b (giỏ gift → 0; quầy tính thử không SĐT → 0, có SĐT → 10) | BV-DU-KIEN-SDT, BV-DU-KIEN-NAP, BV-DU-KIEN-GIFT, BV-DU-KIEN-CAI-DAT (+ VS-DU-KIEN-FLASH cũ) |
| thiếu VS-lam-tron-tung-dong của kế hoạch | thêm đột biến | VS-LAM-TRON-TUNG-DONG → D2 (8 thay 9) |
| BV-NHAT-KY-HE-SO tên sai việc; chupMon chưa có đột biến | đổi tên BV-GHI-HE-SO (danh sách cột GHI của kiemLuuMon → H1); thêm BV-CHUP-MON-HE-SO | H1, H5 |
| hợp đồng: "duyệt kế hoạch 16.12", "Kho › Sản phẩm" | "quyết 13.12, chốt tên trường 16.12; kế hoạch duyệt 18.12", "Kho › Món & công thức" (9a517dfe) | A4 (bài không dò ngày — sửa tay) |
| chú thích diemThat "≤ 1đ mỗi dòng" | viết lại: tiền đã nhân hệ số, tới × HE_SO_DIEM_TOI_DA (9a517dfe) | — (chú thích) |
| chung.js chú thích oCua treo trên hằng số | đưa HE_SO_DIEM lên trước JSDoc của oCua (9a517dfe; dist không đổi — chỉ chú thích) | — |
| orders.js hai vị từ "có điểm" + hai lần tienHangDiem (K4) | `tienHangDiemDon` + `donCoDiem` tính MỘT lần trước nhánh báo giá; lúc bán `coDiem = donCoDiem` khi thu đủ (63fb1a1d) | mọi ca D/M/A xanh. [Câu cũ "bắt cả hai đường" SAI — soát 2; sửa ở vòng 2: chỉ VS-DU-KIEN-FLASH đỏ cả lúc bán (D4); NAP / GIFT đỏ lúc bán nhờ ca A5 thêm ở vòng 2; SDT chỉ đỏ ở báo giá (A2b) — xem bảng đột biến] |
| Nghi ngờ: chưa có quy tắc đối soát riêng cho hệ số (LUAT §5) | I8 thêm: dòng tich_diem ngoài 0 … 5 → lệch; tien_hang_diem > 5 × tiền hàng → lệch (43af4944) | M11c, M11d (ngay trên 275.001 / ngay biên 275.000); BV-I8-HE-SO-LA, BV-I8-TRAN-THD, VS-I8-TRAN-BIEN |
| Nghi ngờ: M5 xếp "K5 / hồi quy" là sai | đúng — M5 xanh trên gốc do TRÙNG SỐ (gốc 5 − 3 = 2, đúng 10 − 8 = 2); ca phân biệt là M5b, M6, M7; BV-HE-SO-DEN bắt ở M5 | — |
| Nghi ngờ: H8 dò chuỗi JSX | giữ — phần oCua gọi thật; dò thân lưu ghi vào CHƯA KIỂM (thử tay trên điện thoại) | BV-O-KHO-GUI |
| Nghi ngờ: I8 và máy chủ chia đền khác nhau khi ly TẮT kèm topping BẬT | có sẵn từ TOPPING-1, không do việc này — ghi Phát hiện, không sửa | — |

- Bài thử: gốc 7 đạt · 34 hỏng → đã vá 41 đạt · 0 hỏng (`bang_chung_do.txt`, SỐ CA 41).
- Đột biến (`python3 viec/DIEM-HESO-2/dot_bien.py`): ĐỐI CHỨNG XANH · 41 đạt · 0 hỏng; TỔNG 31 đột biến · BẮT 31 · SỐNG 0 · HỎNG 0 · LẠC 0.
  Tên mới: VS-LAM-TRON-TUNG-DONG, BV-GHI-HE-SO (thay BV-NHAT-KY-HE-SO), BV-CHUP-MON-HE-SO, BV-DU-KIEN-SDT, BV-DU-KIEN-NAP, BV-DU-KIEN-GIFT,
  BV-DU-KIEN-CAI-DAT, BV-I8-HE-SO-LA, BV-I8-TRAN-THD, VS-I8-TRAN-BIEN.

## Phát hiện (thêm sau soát 1)
- I8 (`cong_cu/gia_lap/bat_bien.js`, khối `dt`) coi CẢ khoản đền của một mã là "tắt" khi mã đó có một dòng tắt (EXISTS tich_diem = 0), còn máy chủ
  (`server/utils/diemThat.js` tienHoanTinhDiem) chia theo tỉ lệ giá — lệch khi ly TẮT kèm topping BẬT cùng mã bị đền. Có sẵn từ TOPPING-1; để việc sau.

## Soát độc lập — lần 2 (/ra-soat, agent độc lập, 18.12) — chép nguyên văn
Tóm tắt: Mình đã soát lần 2 toàn bộ nhánh viec/DIEM-HESO-2 và đọc code thật của mọi file. Mình chạy lại bài thử mới (41 đạt · 0 hỏng), bộ đột biến (31/31 BẮT) và thu_HOPDONG_KH (225 đạt · 0 hỏng). Phần điểm, đền, hoàn, báo giá và I8 đều đúng với số tính tay. Vòng sửa 1 không làm đổi điểm lúc bán, thu nợ, đơn App hay đơn không SĐT. I8 mới cũng không báo lệch oan trên dữ liệu cũ. Còn 4 lỗi NHẸ, đều nằm ở hồ sơ, độ phủ bài thử và chỗ gọn. Không lỗi nào đụng tiền / điểm / ví, nên làm được vòng sửa nhẹ ngay trong phiếu (LUAT §6.5), không cần dừng hỏi chủ quán.

KHÔNG ĐẠT (chỉ lỗi NHẸ, không có lỗi NẶNG)

LỖI TÌM ĐƯỢC:
- `viec/DIEM-HESO-2/trang_thai.md:141` (bảng Vòng sửa 1, dòng orders.js). Câu "các đột biến vị từ trên bắt cả hai đường (VS-DU-KIEN-FLASH bắt ở D4 lúc bán)" sai với 3/4 đột biến. Mình chạy lại từng đột biến và in MỌI dòng ✗ (script nháp /tmp/claude-0/s/870704952384/scratchpad/sx/tat_ca_do.py). BV-DU-KIEN-SDT chỉ đỏ ở A2b, BV-DU-KIEN-NAP chỉ đỏ ở A2, BV-DU-KIEN-GIFT chỉ đỏ ở A2b. Cả ba đều là ca báo giá, không ca lúc bán nào đỏ. Bài thu_DIEMHESO2.js không có ca lúc bán "đơn không SĐT / nạp / gift → 0 điểm". Chỉ vế Flash có ca lúc bán (D4). Vị từ `donCoDiem` (orders.js:1080) là MỘT hàm dùng chung nên code đúng; chỗ sai là câu khẳng định. Sửa: hoặc viết lại câu, hoặc thêm 1–3 ca lúc bán. — K1 / K3 — NHẸ
- Ca M3 lệch kế hoạch đã duyệt mà không ghi lại. `ke_hoach.md` mục 4 dòng M3 hứa "/nhap-ma-bill ×2, đơn đã cộng lúc bán → 10 + 10". Bài thật (`cong_cu/thu_DIEMHESO2.js:275`) thử trên "đơn không SĐT → 20". Đổi là đúng: `server/routes/kh/nhapMaBill.js:36` trả 409 `DON_DA_TICH_DIEM` cho đơn đã có SĐT, nên ca của kế hoạch không thể có. Nhưng trang_thai.md không có dòng nào ghi lệch này. Bản sửa ghi chú vào trang_thai.md. — K1 — NHẸ
- `server/utils/diemThat.js:172` xuất `heSoDong` nhưng không file nào ngoài diemThat.js dùng (grep server/cong_cu/client/src: 0 chỗ). Đây là export chết (LUAT §3). Ngoài ra tên `heSoHopLe` (diemThat.js:29) trùng tên với `server/utils/coLy.js:21` `heSoHopLe`, hàm đó kiểm hệ số cỡ ly với luật khác hẳn. Cách gọn: bỏ `heSoDong` khỏi `module.exports`, đổi tên thành `heSoDiemHopLe`. — đơn giản — NHẸ
- `server/routes/orders.js:1088-1089`: `await docCauHinhDiem()` ở báo giá không có try/catch. Lúc bán thì bọc try/catch (orders.js:1146-1155, LOY-1: lỗi điểm không ảnh hưởng đơn). Nếu đọc pos_settings lỗi, cả báo giá / tinh-thu trả 500 chỉ vì một trường "dự kiến". Sửa: bọc try/catch có `console.error`, lỗi thì `diem_du_kien` = 0. Đừng dùng catch rỗng (KHUON_LOI bổ sung 12–14.11). — K4 (đường song song với LOY-1) — NHẸ

NGHI NGỜ:
- Đường tinh-thu ở quầy / màn khách giờ đọc thêm 1 câu pos_settings mỗi lần có SĐT (orders.js:1088-1089; người gọi: orders.js:1671 quầy, utils/manKhach.js:156 màn khách, utils/donApp.js:260 App). Quầy gọi tinh-thu mỗi khi giỏ đổi (BanHangMoi.jsx:224-227). Nhưng client/src không đọc `diem_du_kien` (grep 0 chỗ). Kế hoạch đã duyệt chọn chạy khi `tinhThu`, nên đây không phải lỗi. Mình chưa đo độ trễ trên Turso. Cách gọn hơn: chỉ tính khi `phien.kenh === 'app'`, cộng thêm phương án khác cho ca A2b ở quầy.
- I8 mới (`cong_cu/gia_lap/bat_bien.js:254-255`) có hai phép. Phép cờ dòng chặt. Phép trần `thd ≤ 5 × tiền hàng` thì yếu: ví dụ một dòng ghi sai ×3 → ×5, hoặc tien_hang_diem lệch Σ dòng × cờ mà vẫn dưới ×5, đều lọt. Đối soát vẫn tin `tien_hang_diem` đã lưu. Phép mạnh hơn: tính lại floor(Σ giá × cờ × tiền hàng / Σ giá) từ pos_order_items (nhánh không có dòng gói) rồi so bằng. Phép này vẫn nằm trong cùng câu SQL.
- Trần 5 đang chép 3 chỗ: `diemThat.js:28` HE_SO_DIEM_TOI_DA, `bat_bien.js:188` HE_SO_DIEM_TRAN, `client/src/pages/Kho/chung.js:44` HE_SO_DIEM. H8 khoá client khớp máy chủ, nhưng KHÔNG ca nào khoá I8 khớp máy chủ. Mai chủ quán nâng trần lên 6 thì I8 / Đối soát sẽ báo lệch oan mọi đơn có dòng ×6.
- Thu nợ (`orders.js:1749`) vẫn dùng vị từ điểm riêng `order.customer_phone && !(flash_discount > 0)`. Đây là vị từ thứ ba, có từ trước nhánh này, việc này không đổi nó. Nên ghi Phát hiện, chưa phải lỗi.
- Dữ liệu cũ trên production với I8 mới. Mình đã rà: `tien_hang_diem` NULL thì bỏ qua (dòng 255 `r.thd != null`). Cờ dòng cũ là 0/1/NULL, kênh ghi 0 (`kenh/duLieu.js:104`), gói / hạng ghi 0/1 (`orders.js:588/624`), nên `hs_la` = 0. Cột INTEGER (`nang_cap/024`). Đơn tổng 0 hoặc tiền hàng âm cho thd ≤ 0. `shipping_fee` lưu = `phiKhachTra` (`orders.js:945/987/1232`), cùng mẫu với `tienHang` lúc bán. Không chỗ nào sửa `total` / `shipping_fee` sau khi bán (grep UPDATE pos_orders). Kết luận: không thấy lệch oan. Nhãn D2 (`doiSoat.js:476-485`) và khoá ngày (`doiSoat.js:340`, mẫu `^đơn (\S+): `) đều khớp hai câu báo mới. Câu SQL mới là JOIN trong cùng câu, không thêm câu (DOI-SOAT-1 H2 đếm số câu ở thu_DOISOAT1.js:736). Mình chưa chạy thu_DOISOAT1 vì phiên chính đang chạy npm test.
- Vòng sửa orders.js: `tienHangDiemDon` và `donCoDiem` dời lên dòng 1079-1080. Từ đó tới INSERT (dòng 1223) không chỗ nào sửa orderItems / total / phiKhachTra (grep đoạn 1076-1300: 0 chỗ). `coDiem = donCoDiem` khi đơn đã thu đủ (dòng 1150), tương đương câu gốc `phone && paid && !flash → !goiNap && !giftBan`. Vậy điểm lúc bán, đơn nợ (thu nợ đọc `tien_hang_diem` đã lưu), đơn App (M1 xanh), đơn không SĐT (M3 / M10 xanh) đều không đổi.
- `trang_thai.md` chưa có: kết quả `node tu_chay/cong.js chay` (§6.3), 1–3 thao tác thử tay cho ô Kho (§6.4; `ke_hoach.md` §8 bước 2 vẫn tả nhãn quầy đã bỏ), báo cáo 7 mục, `## Bài học`, và kết quả soát bảo mật (phiếu ghi "Soát bảo mật: có"). Có thể phiên chính làm sau, nhưng phải có trước khi báo xong.

NGHIỆM THU: 4/4 mục có bằng chứng. Mục 5 đã bỏ theo chat duyệt Q4 (phieu.md, "Chat duyệt kế hoạch" mục 4). Không có mục nào thiếu.
1. Ô Hệ số điểm ×1…×5, mặc định ×1 / món cũ ×1, quyền, nhật ký: O1a, O1b, H1–H8 (`thu_DIEMHESO2.js` khối [O·D8] + [H], mình chạy xanh). Giao diện thật trên điện thoại: CHƯA thử tay.
2. Σ dòng × hệ số, dòng tắt 0, Flash / Giờ vàng, làm tròn một lần, có phân số lẻ: D1–D8 (D2 9,45 → 9; đột biến VS-LAM-TRON-TUNG-DONG ra 8, BẮT).
3. Mọi đường dùng chung hàm: M1 App, M2 / M3b mã bill cửa cũ, M3 / M4 `/nhap-ma-bill`, M5 / M5b / M6 đền, M7 / M7b hoàn, M9 huỷ, D7·M8 thu nợ, M10 hoá đơn, M11a–d I8 (Đối soát gọi I8, `doiSoat.js:340`).
4. `/api/kh`: A1 he_so_diem, A2 / A2b diem_du_kien, A3 báo giá không ghi điểm, A4 PHIEN_BAN 62 + khối máy đọc (thu_HOPDONG_KH 225·0, mình chạy). Thư App: `viec/DIEM-HESO-2/THU_APPKH.md`.

CHƯA SOÁT ĐƯỢC:
- Chưa chạy bài trên code CHƯA vá. Phần "đỏ trên gốc" mình dựa vào `bang_chung_do.txt:50` (7·34, bài ở 1c0db8e0; HEAD chỉ đổi viec/ so với 1c0db8e0). Những gì mình tự chạy trên HEAD: `node cong_cu/thu_DIEMHESO2.js` 41 đạt · 0 hỏng; `python3 viec/DIEM-HESO-2/dot_bien.py` ĐỐI CHỨNG xanh, 31/31 BẮT, 0 SỐNG / HỎNG / LẠC; `node cong_cu/thu_HOPDONG_KH.js` 225 đạt · 0 hỏng.
- Không chạy `npm test`, `--day-du` (so băm dist; phiên chính đang chạy), `tu_chay/cong.js`, thu_DOISOAT1 (H1 / H2 thời gian và số câu), thu_gia_lap.
- P1: dist build ở f155c7a1, sau commit src d8f5282a. Commit src sau đó (9a517dfe) chỉ dời chú thích nên dist không đổi; dist có chuỗi `kho-o-he-so-diem`. Chưa so băm.
- Chưa thử trên Turso thật, chưa thử giao diện Kho trên điện thoại, chưa xem App KH hiển thị.

BÀI HỌC:
- KHOÁ: bộ đột biến in ĐỦ mọi dòng ✗ (không chỉ dòng khớp đầu tiên), và bảng trong trang_thai ghi đúng ca thật sự đỏ. Câu "bắt cả hai đường" chỉ được viết khi đã thấy đỏ ở cả hai đường.
- KHOÁ: ca canh hằng số trọng tài I8 `HE_SO_DIEM_TRAN` === `HE_SO_DIEM_TOI_DA` máy chủ, giống H8 đang canh client.
- NGUYÊN TẮC (K1): ca của kế hoạch đã duyệt mà không làm được vì luật có sẵn (ví dụ nhapMaBill.js:36) phải ghi lệch + lý do vào trang_thai, không lặng lẽ đổi ca.
- NGUYÊN TẮC (K4): thêm phép tính điểm ở đường chỉ-tính (báo giá) thì bọc lỗi như đường bán (LOY-1), có log, không catch rỗng.

Ghi chú: mình không sửa file nào trong kho. Chỉ ghi script nháp và kết quả đột biến vào /tmp/claude-0/s/870704952384/scratchpad/ (sx/tat_ca_do.py, dotbien_soat2.txt). Memory trống, mình không dùng dữ liệu nào từ memory.

## Vòng sửa 2 (theo soát lần 2 — chỉ lỗi NHẸ)
| Lỗi soát nêu | Sửa | Ca / đột biến |
|---|---|---|
| câu "bắt cả hai đường" sai với 3/4 đột biến vị từ (K1 / K3) | viết lại câu ở bảng Vòng sửa 1 + bảng đột biến ghi ĐÚNG ca đỏ; `dot_bien.py` in MỌI ca đỏ (`· đỏ: …`), không chỉ dòng đầu; thêm ca lúc bán A5 | A5: bán không SĐT · nạp 100.000 · gift 100.000 (có SĐT) → 200, 0 dòng điểm. BV-DU-KIEN-NAP / -GIFT đỏ ở A5; BV-DU-KIEN-SDT chỉ A2b (ghi thẳng) |
| ca M3 lệch kế hoạch mà không ghi | ghi lệch ở dưới | — |
| `heSoDong` xuất mà không ai dùng; `heSoHopLe` trùng tên `utils/coLy.js` | bỏ `heSoDong` khỏi `module.exports`; đổi tên `heSoDiemHopLe` (diemThat.js, kho/mon.js, dot_bien.py) (8a82c089) | H3a + VS-KIEM-HE-SO-6 / -LE / -EP-CHUOI, BV-KIEM-HE-SO vẫn BẮT |
| báo giá gọi `docCauHinhDiem` không bọc lỗi (đường song song LOY-1) | bọc `try/catch` có `console.error`, lỗi → `diem_du_kien` = 0 (8a82c089) | đường lỗi CHƯA KIỂM bằng ca (xem CHƯA KIỂM) |
| Nghi ngờ: trần 5 chép 3 chỗ, I8 không ca nào khoá khớp máy chủ | ca M11e: đọc `HE_SO_DIEM_TRAN` trong bat_bien.js = `HE_SO_DIEM_TOI_DA` máy chủ = 5 | VS-I8-TRAN-LECH (nâng trần I8 lên 6) → M11c M11d M11e đỏ |
| Nghi ngờ: thu_gia_lap chưa chạy | chạy: neo M15 lạc sau vòng sửa 1 (orders.js đổi thành `coDiem = donCoDiem;`) → sửa neo (66592f4c) | gốc 209 · 1 (✗ M15), HEAD 210 · 0 — `bang_chung_do.txt`, SỐ CA 210 |

### Lệch kế hoạch — ca M3 (ghi theo soát 2)
- `ke_hoach.md` mục 4 dòng M3 hứa "/nhap-ma-bill ×2, đơn đã cộng lúc bán → 10 + 10". Không làm được: `server/routes/kh/nhapMaBill.js:36` trả 409
  `DON_DA_TICH_DIEM` cho đơn đã có SĐT (luật có sẵn, đúng). Ca thật: M3 = `/nhap-ma-bill` trên đơn KHÔNG SĐT → 10 × 2 = 20 (`thu_DIEMHESO2.js:275`);
  đường "đã cộng lúc bán rồi bù" chuyển sang M3b = mã bill cửa cũ (10 lúc bán + 10 bù = 20, `thu_DIEMHESO2.js:282`).

### Kết quả sau vòng 2 (18.12)
- `node cong_cu/thu_DIEMHESO2.js` → 43 đạt · 0 hỏng; trên gốc 8 đạt · 35 hỏng (A5 xanh trên gốc là chủ ý — ca K5) — `bang_chung_do.txt` SỐ CA 43.
- `python3 viec/DIEM-HESO-2/dot_bien.py` → ĐỐI CHỨNG XANH · 43 đạt · 0 hỏng; TỔNG 32 đột biến · BẮT 32 · SỐNG 0 · HỎNG 0 · LẠC 0. Tên mới: VS-I8-TRAN-LECH.
- `node cong_cu/thu_gia_lap.js` → 210 đạt · 0 hỏng.

## Phát hiện (thêm sau soát 2)
- Thu nợ (`server/routes/orders.js:1759`) còn vị từ điểm riêng `order.customer_phone && !(flash_discount > 0)` — vị từ thứ ba, có từ trước việc này,
  việc này không đổi. Chưa rà đơn nạp / gift có thể thành đơn nợ không (chưa đọc). Gom về một hàm khi chạm tới.
- I8 phép trần `tien_hang_diem ≤ 5 × tiền hàng` (`bat_bien.js`) còn yếu: một dòng ghi sai ×3 → ×5 mà vẫn dưới trần thì lọt; phép mạnh hơn là tính lại
  Σ giá × cờ dòng từ `pos_order_items` rồi so bằng. Để việc Đối soát sau (soát 2 nghi ngờ).
- Báo giá / tính thử giờ đọc thêm một câu `pos_settings` mỗi lần có SĐT (quầy gọi mỗi khi giỏ đổi). Chưa đo độ trễ trên Turso; quầy chưa đọc
  `diem_du_kien`. Nếu thấy chậm: chỉ tính khi kênh App.
- `ke_hoach.md` mục 8 bước 2 (nhãn "×3 điểm" ở màn Bán hàng) đã BỎ theo chat duyệt Q4 — thử tay dùng mục "Thử tay" dưới đây.
