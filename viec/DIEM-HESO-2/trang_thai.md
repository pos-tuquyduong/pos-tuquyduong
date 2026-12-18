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
| `diemThat.js` tienHoanTinhDiem: đền món bật theo hệ số | BV-HE-SO-DEN | M5 / M5b |
| `diemThat.js` heSoHopLe: trần 5 | VS-KIEM-HE-SO-6 | H3a |
| `diemThat.js` heSoHopLe: số nguyên | VS-KIEM-HE-SO-LE | H3a |
| `kho/mon.js` kiemMon không ép chuỗi | VS-KIEM-HE-SO-EP-CHUOI | H3a |
| `kho/mon.js` kiemMon kiểm he_so_diem | BV-KIEM-HE-SO | H3a |
| `kho/mon.js` kiemLuuMon ghi nhật ký he_so_diem | BV-NHAT-KY-HE-SO | H5 |
| `utils/nhatKyCaiDat.js` tên mục "hệ số điểm" | BV-TEN-NHAT-KY | H5 |
| `kho/duLieu.js` docSanPham trả he_so_diem | BV-DOC-HE-SO-KHO | H6 |
| `nang_cap/097_he_so_diem.js` thêm cột | BV-097 | O1a |
| `routes/orders.js` dòng món ghi hệ số lúc bán | BV-CHUP-HE-SO-DONG | D1 |
| `utils/topping.js` dòng topping ghi hệ số của nó | BV-HE-SO-TOPPING | D6 |
| `routes/kh/index.js` /menu he_so_diem | BV-MENU-HE-SO | A1 |
| `routes/kh/index.js` món tắt điểm → 1 | VS-MENU-TAT-THEO-HE-SO | A1 |
| `utils/donApp.js` báo giá diem_du_kien | BV-DIEM-DU-KIEN | A2 |
| `routes/orders.js` diem_du_kien Flash → 0 | VS-DU-KIEN-FLASH | A2 |
| `cong_cu/gia_lap/bat_bien.js` I8 đền theo hệ số | BV-I8-HE-SO-DEN | M11a |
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
