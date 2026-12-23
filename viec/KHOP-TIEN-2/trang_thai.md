# KHOP-TIEN-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/KHOP-TIEN-2`. Cây sạch (không dòng sửa dở).
- `git fetch origin viec/KHOP-TIEN-2` → HEAD `6a2063d` · FETCH_HEAD `6a2063d` (bằng nhau, không kéo).
- `git log --oneline -3`:
```
6a2063d PHIEU: KHOP-TIEN-2 — danh sách trắng trường số + phần còn thiếu của KHOP-TIEN-1 (chủ quán 23.12: C2 C6)
bc43ad4 Merge pull request #259 from pos-tuquyduong/viec/KHOP-TIEN-1
3c49102 PHIEU: KHOP-TIEN-1 — chủ quán trả lời C2 C3 C4 đồng ý, C6 KHOP-TIEN-2 (gộp phần đã làm); C1 C5 hỏi lại
```
- Có commit `PHIEU: KHOP-TIEN-2` → đi tiếp.

## Lượt 1 — đọc + kế hoạch (CHỜ DUYỆT)
Phiếu dặn: lần chạy đầu CHỈ đọc + `ke_hoach.md` rồi DỪNG. Không sửa code nào ngoài `viec/KHOP-TIEN-2/`.

Đã đọc trong lượt: `phieu.md`; `viec/KHOP-TIEN-1/` (phiếu, kế hoạch, bản đồ, trạng thái — bảng C2, lần soát cuối N1–N3 / L1–L4, bài học); toàn bộ
`cong_cu/khop/*.js`; đầu `cong_cu/thu_KHOPTIEN1.js` và `viec/KHOP-TIEN-1/dot_bien.py`; máy chủ: `orders.js:1083-1110` (chiTiet của tinh-thu),
`dotGiam.js:141-149`, `hoaDon.js:68`, `donApp.js:267-348, 466-579`; client `BanHang/tinh.js`, `utils/hoaDon.js` (danh sách hàm xuất).

**Kiểm kê thật** (script nháp chỉ đọc, chạy trên kho tạm của giả lập, 9 đơn cố định D02 D03 D07 D09 D21 D25 D34 D38 D40 cả hai kênh — không phải
bài thử, không vào kho): 17 nơi / câu trả lời thô, tổng 326 trường số + khoá dòng. Danh sách nằm ở `ke_hoach.md` mục 2.

## Phát hiện
- **F1 (§9.3 — CHƯA KIỂM):** không đọc được các nhánh `viec/*` đang mở / PR chưa gộp — người gác chặn `git ls-remote` (GIT-LENH) và `gh` (B-CHUONGTRINH).
  Việc chỉ đụng `cong_cu/khop/**`, file mới và một dòng đăng ký `kiem_tra_truoc_khi_giao.js` → chat ghép kiểm lúc gộp.
- **F2 (ghi để khỏi vấp lại):** script kiểm kê lần đầu không in gì — `cong_cu/gia_lap/chay.js:183` `main()` tắt `console.log / warn / error` cho máy chủ
  im lặng. Mọi dòng in sau khi dựng máy phải đi qua `process.stdout.write` (như `viet` của `cong_cu/khop/chay.js`). Lúc đầu mình đoán là do ống dẫn —
  đoán sai, đã đo lại bằng `grep` (K1).

## Soát kế hoạch
Agent chỉ đọc soát theo 4 câu: không ra ngoài Phạm vi; 9 lỗi NẶNG + 14 NHẸ — đã kiểm lại trong code và sửa hết (chi tiết `ke_hoach.md` mục 12).

## Câu hỏi
- **CHỜ DUYỆT KẾ HOẠCH** (phiếu dặn). Ba câu ở `ke_hoach.md` mục 11:
  - Q1 chia 3 đợt (2a danh sách trắng → 2b bán thường → 2c sau bán / đơn đặc biệt / cuối ngày), hay 2 đợt;
  - Q2 dòng lệch mới lộ ra ghi Phát hiện, không danh sách "đã biết";
  - Q3 cột nội bộ không suy được số mong độc lập → "bỏ có chủ ý" + CHƯA KIỂM.
- Ghi chú: lượt này không đổi code nên không chạy `npm test` (~990 s trên máy mây); chỉ commit `viec/KHOP-TIEN-2/`.
