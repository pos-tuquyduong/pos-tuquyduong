# KHO-2c — trạng thái

## Bước 1 — đối chiếu bản chụp (16.12.2026)
- Nhánh: `viec/KHO-2c`; cây sạch.
- `git fetch origin viec/KHO-2c` → HEAD `0bbbfc7` · FETCH_HEAD `0bbbfc7` (bằng nhau → không kéo).
- `git log --oneline -3`:
  ```
  0bbbfc7 PHIEU: KHO-2c — sửa phiếu nhận hàng khi lô đã dùng một phần
  f0a7bce Merge pull request #234 from pos-tuquyduong/viec/GIO-O-1
  038b350 Merge pull request #233 from pos-tuquyduong/viec/SO-QUYET-DINH-8
  ```
- Có commit `PHIEU: KHO-2c` → đi tiếp.

## Bước 2–3
- Đã đọc phiếu, `QUYET_DINH_CHU_QUAN.md` mục Kho (dòng 31.10 KHO-2c, KHO-2b; dòng KHO-THE-1 1A), code `server/kho/duong.js`
  (`/phieu/:id/huy`, `/phieu/:id/sua`), `duLieu.js` (`huyPhieu`, `suaPhieu`, `loThanhPhamDaBiTru`, `conLaiTheoLo`, `ghiKho`, `docPhieu`),
  `nhapHang.js`, `kiemKe.js`, `loNguyenLieu.js`, `theNguyenLieu.js`, `client/src/pages/Kho/XemPhieu.jsx`, bài thử `thu_KHO2b.js` (E6, F6), `thu_KHOTHE1.js` (A5).
- Kế hoạch: `viec/KHO-2c/ke_hoach.md`. Phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** → commit, push, DỪNG.

## Phát hiện
- Phiếu nghiệm thu 5 ghi "không tự đổi giá nhập ở màn Nguyên liệu (luật 31.10)" — luật này đã được chủ quán ĐỔI ngày 01.12 (KHO-THE-1 1A: giá nhập + hạn
  của nguyên liệu theo lô nhận mới nhất — `QUYET_DINH_CHU_QUAN.md` dòng "Kho · KHO-THE-1 1A (đổi 31.10)", `server/kho/nhapHang.js` đầu file,
  `server/kho/loNguyenLieu.js` `capNhatGiaHan`). Sổ quyết định thắng → kế hoạch GIỮ hành vi KHO-THE-1 1A, không đụng. Ghi ở ke_hoach.md mục Q2.

## Soát kế hoạch (agent độc lập, chỉ đọc)
- 1 LỖI: thiếu ca huỷ phiếu ĐÃ sửa khi phần đã dùng nằm ở lô cũ (nghiệm thu 3) → thêm C9b + đột biến `VS-HUY-KHONG-CHUOI`, `phanDaDung` theo chuỗi ở cả huỷ lẫn sửa.
- NHẸ (đã đưa vào ke_hoach.md §9): chuỗi dùng `chuoiDon`; lô của phiếu = `kho_lo.phieu_id`; phiếu chờ giữ lô (phát sinh hết hạn) tính vào "đã dùng"; Q4 nói đủ
  mọi đường trả hàng về lô cũ; `tru_cuoi` lọc dòng chuyển; đăng ký bài mới trong `kiem_tra_truoc_khi_giao.js`; đột biến ranh giới theo biểu thức có sai số;
  ranh giới thành phẩm; thêm đột biến chia khác loại / `da_dung`.
- Không ra ngoài Phạm vi, không phạm Cấm (agent rà).

## Đang chờ
**CHỜ CHỦ QUÁN DUYỆT KẾ HOẠCH** (phiếu dặn). Câu cần xác nhận: Q1–Q4 trong `ke_hoach.md` §1 (Q4 nói đủ ở §9 mục 6).

## Làm tiếp (tiep) — 16.12.2026
- Bước 1: nhánh `viec/KHO-2c`, cây sạch; HEAD `4bdf455` · FETCH_HEAD `4bdf455` (bằng nhau). `git log --oneline -3`:
  ```
  4bdf455 PHIEU: KHO-2c — chat duyệt kế hoạch
  801537b KHO-2c: kế hoạch (chờ duyệt) + trạng thái
  0bbbfc7 PHIEU: KHO-2c — sửa phiếu nhận hàng khi lô đã dùng một phần
  ```
- Kế hoạch đã duyệt (phiếu, mục "Chat POS bàn 51 duyệt kế hoạch"): Q1 luật chung mọi phiếu có lô · Q2 giữ KHO-THE-1 1A · Q3 giữ giá vốn lịch sử · Q4 chấp nhận + Phát hiện.
- Bài thử trước: `cong_cu/thu_KHO2c.js` (31 ca) commit 8e42fb2 TRƯỚC khi vá. Bằng chứng đỏ: `viec/KHO-2c/bang_chung_do.txt` — trên gốc 4bdf455:
  thu_KHO2c 9 đạt · 22 hỏng; thu_KHO2b 77 đạt · 2 hỏng (E6, F6 đổi theo luật 31.10 đã duyệt — bài sửa thường, LUAT §6 mục 8). Sau vá: 31/0 và 79/0.
- Kho nông: `npm test` lần đầu đỏ 4 bài (thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1, thu_INCHU1) vì thiếu commit cbbb809 trong lịch sử → `git fetch -q --unshallow
  origin viec/KHO-2c` (chỉ tải lịch sử), chạy lại: BH2 100/0 · SAOLUUDEM1 40/0 · NDAPI1 90/0 · INCHU1 15/0. Không do bản vá.

## Lệch so với kế hoạch (đã xét, ghi rõ)
- §9 mục 7 (`tru_cuoi` lọc dòng chuyển) KHÔNG làm: dòng chuyển là lần trừ thật làm lô về 0 lúc sửa; lọc đi thì lô cũ có `dung_het` rỗng dù đã hết. Giữ như sổ ghi.
- Ô số lượng KHÔNG đặt `min` (một phiếu có thể nhiều dòng cùng nguyên liệu, phần đã dùng tính theo nguyên liệu) — chỉ hiện "đã dùng X"; máy chủ chặn (409 DUOI_PHAN_DA_DUNG, ca C4).
- Đột biến VS-LO-THEO-DONG bỏ: vô hại vì `phanDaDung` lọc `luong > SAI_SO` (ghi ở đầu `dot_bien.py`).

## Phát hiện
- (Q4, chủ quán chấp nhận) Sau khi sửa, phần đã dùng đã chuyển sang lô mới; nếu sau đó huỷ / sửa phiếu đã dùng (vd phiếu xuất) thì hàng trả về LÔ CŨ (theo dòng
  gốc của phiếu xuất), không về lô mới — lô cũ có lại số dương, tồn tổng vẫn đúng. Mọi đường trả hàng về lô cũ (huỷ phiếu xuất, huỷ phát sinh, sửa phiếu xuất,
  huỷ đơn bán) đều như vậy. Không sửa trong việc này.

## Chỗ vá → đột biến (`viec/KHO-2c/dot_bien.py`, chạy từng tên được, có ĐỐI CHỨNG)
| Chỗ vá | Đột biến (ca bắt) |
|---|---|
| `tinh.js` `chiaPhanDaDung` — chặn số mới < đã dùng (ranh giới bằng / sai số) | VS-CHAN-CA-BANG (C3) · VS-SAI-SO-RONG (C4) · BV-CHAN-DUOI (C4) |
| `tinh.js` `chiaPhanDaDung` — chia đúng nguyên liệu | VS-CHIA-KHAC-LOAI (C6) |
| `loDaDung.js` `chuyenPhanDaDung` — ghi dòng chuyển (+ lô cũ, − lô mới) | BV-CHUYEN (C2) · VS-CHI-BU-LO-CU (C2) |
| `loDaDung.js` — lô mới theo hạn gần trước (FEFO) | VS-LO-MOI-SAI-THU-TU (C8) |
| `loDaDung.js` `phanDaDung` — theo cả chuỗi sửa | VS-BO-CHUOI (C7) |
| `loDaDung.js` — cả thành phẩm | VS-CHI-NGUYEN-LIEU (C12) |
| `loDaDung.js` — phiếu chờ duyệt giữ lô | VS-KHONG-TINH-GIU (C23) |
| `duLieu.js` `huyPhieu` — lô đã dùng không huỷ (mọi phiếu có lô, theo chuỗi) | BV-CHAN-HUY (C9) · VS-HUY-CHI-THANH-PHAM (C9) · VS-HUY-KHONG-CHUOI (C9b) |
| `duong.js` sửa DH/PN/PS — không chặn khi sửa + chuyển phần đã dùng | VS-SUA-CUNG-CHAN (C1) · BV-CHUYEN-PN (C2) |
| `duLieu.js` `suaPhieu` (PX/làm) — không chặn khi sửa + chuyển | VS-SUA-PX-CUNG-CHAN (C12) · BV-CHUYEN-PX (C12) |
| `duLieu.js` `docPhieu` — ẩn dòng chuyển | BV-LOC-DONG (C17) |
| `duong.js` xem phiếu — `phan_da_dung` | BV-DA-DUNG-DOC (C17) |
| `XemPhieu.jsx` — ẩn nút Huỷ, ô hạn kiểu ngày | BV-AN-NUT-HUY (C21) · BV-O-HAN (C21) |

Đủ 21 tên: VS-CHAN-CA-BANG · VS-SAI-SO-RONG · BV-CHAN-DUOI · VS-CHIA-KHAC-LOAI · BV-CHUYEN · VS-CHI-BU-LO-CU · VS-LO-MOI-SAI-THU-TU · VS-BO-CHUOI ·
VS-CHI-NGUYEN-LIEU · VS-KHONG-TINH-GIU · BV-CHAN-HUY · VS-HUY-CHI-THANH-PHAM · VS-HUY-KHONG-CHUOI · VS-SUA-CUNG-CHAN · BV-CHUYEN-PN · VS-SUA-PX-CUNG-CHAN ·
BV-CHUYEN-PX · BV-LOC-DONG · BV-DA-DUNG-DOC · BV-AN-NUT-HUY · BV-O-HAN.
Kết quả `python3 viec/KHO-2c/dot_bien.py`: ĐỐI CHỨNG (bản chưa đột biến) XANH 31 đạt · 0 hỏng · TỔNG: 21/21 BẮT.
