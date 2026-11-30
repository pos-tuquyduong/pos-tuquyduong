# HAO-HUT-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (30.11.2026)
- Nhánh: `viec/HAO-HUT-1`; cây sạch; `git fetch origin viec/HAO-HUT-1` được.
- HEAD `e2101b5` · FETCH_HEAD `e2101b5` — bằng nhau, không kéo.
- `git log --oneline -3`:
  ```
  e2101b5 PHIEU: HAO-HUT-1 — ghi nhanh da ghep KHO-DON-VI-1, buoc 042 — chat ban 43
  2a97df3 Ghep viec/KHO-DON-VI-1 (#118, gom main 10fa29c5) vao viec/HAO-HUT-1 truoc khi may chay — chat ban 43
  6570a0c KHO-DON-VI-1: chat soat lan cuoi + ghep main, HEAD DA KIEM 5b38173a — chat ban 43
  ```
- Có commit `PHIEU: HAO-HUT-1` (e2101b5).

## Bước 3 — kế hoạch
- `ke_hoach.md` đã viết. Phiếu "Chờ duyệt kế hoạch" → commit, push, DỪNG. Chờ chủ quán duyệt + trả lời `## Câu hỏi`.
- Agent phụ (chỉ đọc) soát 4 câu — đã sửa kế hoạch theo: bỏ cột thứ ba `kho_chot.moc` (ghi mốc vào ảnh chốt); thêm đường sửa / huỷ phiếu kỳ trước
  (`duLieu.js:304-308`); hai đột biến D3 tương đương → thay ba đột biến giết được; thêm ca H12c, H12g, H18 (đơn vị hiện, quản lý 200, 7/30 ngày),
  H23, H24, H25; tồn đầu ≠ 800.
- Lệnh bị người gác chặn: `[SED-I]` (lệnh python sửa kế hoạch kèm `sed -i` ở cuối — cả lệnh không chạy) → viết lại file bằng Write.
- Stop hook báo `npm test` đỏ ở thu_BH2.js (G1) và thu_NDAPI1.js (A2): `fatal: bad revision 'cbbb809..HEAD'` — kho NÔNG (phiên mở từ bản chụp),
  không phải do code (việc này chưa đổi file nào ngoài `viec/HAO-HUT-1/`). `git fetch -q --unshallow origin viec/HAO-HUT-1` → `npm test`:
  `ĐẾM: PASS 141 · FAIL 0 · CẢNH BÁO 1`.

## Duyệt kế hoạch (chủ quán 30.11, chat bàn 43) → làm tiếp từ bước 4
- 4 câu trả lời + 2 chỗ ĐỔI (tiền theo GIÁ LÚC KIỂM; cả ba cấp % ở CaiDatKho.jsx, không đụng NguyenLieu.jsx) — ghi đầu `ke_hoach.md`.

## Bước 4–6 — bài thử đỏ trước, sửa, kiểm
- `cong_cu/thu_HAOHUT1.js` viết trước, commit (có `JWT_SECRET` — luật người gác) rồi chạy trên code chưa vá: **19 đạt · 60 hỏng** (bằng chứng ở
  `bang_chung_do.txt`, cây gốc e2101b58 như cổng A11). Lần chạy đầu sập nền (tên chuẩn "nl bd" trùng giữa "NL Bd" và "NL BD") → đổi tên ca thành "Bo".
- Sau vá: **79 đạt · 0 hỏng** · `npm test -- --day-du`: **PASS 146 · FAIL 0 · CẢNH BÁO 1** (cảnh báo có từ trước: `packages.js:196` GET có lệnh ghi).
- Siết H21c trước khi ghi bằng chứng (chỉ một ô khoá là đạt → MỌI ô % phải khoá) — để đột biến VS-O-NL-MO bị bắt.
- Ca H12f (dòng gói `xuat` mang san_pham_id) KHÔNG viết riêng: câu đã dùng lọc `d.nguyen_lieu_id = …` nên dòng gói không thể chạm nguyên liệu —
  không có đột biến hợp lý nào cho nó (ghi CHƯA KIỂM).
- Lệnh bị người gác chặn: `[B-PHANTICH]` (gộp `node --check … && git add …` — lệnh chạy script phải đứng một mình; `$'…'` trong grep),
  `[B-DICHCHU]` (cp tới `$S/…` — đích phải viết thẳng). Làm lại đúng dạng.

## Chỗ vá → đột biến (cổng A17 / A18) — `python3 viec/HAO-HUT-1/dot_bien.py`
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| tinh.haoHutQuaNguong | VS-KHONG-DUNG-BO-QUA · VS-CHI-THIEU · VS-BO-SAI-SO · VS-NHO-HON-KHONG-SAI-SO · BV-TINH | H6 · H4 · H5 · H1 · H1 |
| kiemKe — % trên đã dùng | VS-TREN-TON | H1 |
| haoHut.daDungKy | VS-CONG-PHAT-SINH · VS-BO-CHO-DUYET · VS-KHONG-KY · VS-KHONG-TRU-HUY | H12a · H13c · H14 · H12g |
| haoHut.bangPhanTram / docPhanTram | VS-NHOM-TRUOC · VS-KHONG-KIEM-100 | H8 · H19c |
| duongHaoHut | VS-QUAN-LY-DOI | H19b |
| 042_hao_hut | VS-DE-DA-CAI | H11b |
| kiemKe.luuKiem | BV-KIEM-KE · VS-AP-THANH-PHAM · VS-AP-BAN-GIAO · VS-BO-CHU-TRONG-MUC | B1 · K3 · K2b · H24 |
| haoHut.docBang | VS-GIA-HIEN-TAI · VS-TIEN-KHONG-TRON · VS-TIEN-TUNG-LAN | H26 · H18b · H18b |
| CaiDatKho.jsx / index.jsx | VS-O-NL-MO · BV-TAB | H21c · H21e |

Kết quả: ĐỐI CHỨNG XANH 79 đạt · 0 hỏng · **23 đột biến · BẮT 23 · SỐNG 0 · HỎNG 0 · LẠC 0**.
Hai mục D3 tương đương (≤ → <, bỏ vế không dùng mà lệch) thay bằng VS-BO-SAI-SO, VS-NHO-HON-KHONG-SAI-SO, VS-KHONG-DUNG-BO-QUA (chủ quán duyệt 30.11).

## Ngân sách
Code thêm ~365 dòng (phiếu ~300, kế hoạch ~330): haoHut.js 170 (ước 110 — thêm giá lúc kiểm + cờ giá hiện tại theo quyết định 30.11, chú thích
đầu file), CaiDatKho +53, HaoHut.jsx 57, duongHaoHut 34, 042 20, kiemKe +15, tinh +12, index +3, duong +1. Bài thử 397 dòng (ước ~350).

## Câu hỏi
(đã trả lời 30.11 — không còn câu mở)

## Phát hiện
- (ngoài phạm vi, không sửa) Hai lần kiểm kê tối cùng mốc mà lần đầu KHÔNG lệch dòng nào → không có phiếu KK → `kiemMoc` (`server/kho/kiemKe.js:71`)
  không chặn lần hai; có hai bản chốt cùng tối. Có từ KHO-GON-1, không đổi tiền. Với việc này: lần chốt thứ hai có "đã dùng" ≈ 0 → dòng lệch
  nào cũng bị báo (an toàn — báo thừa, không giấu).
