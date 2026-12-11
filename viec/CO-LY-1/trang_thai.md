# CO-LY-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/CO-LY-1` · cây sạch lúc mở phiên.
- HEAD = `342f11d` · FETCH_HEAD (origin/viec/CO-LY-1) = `342f11d` → bằng nhau, không kéo.
- `git log --oneline -3`:
```
342f11d PHIEU: CO-LY-1 — chủ quán chốt qua demo 11.12 12:28 (chat POS bàn 50)
1ea7b8c Merge pull request #209 from pos-tuquyduong/viec/CAN-DUYET-2
9cbd0c9 PHIEU: CAN-DUYET-2 — đánh lại bước 078, HEAD ĐÃ KIỂM 98f51100
```
- Có commit `PHIEU: CO-LY-1` (342f11d).

## Tiến độ
- 11.12 — bước 2 (đọc) + bước 3 (kế hoạch) xong: `ke_hoach.md`. Agent soát kế hoạch (chỉ đọc, 4 câu) — mọi phát hiện máy đọc lại code xác
  nhận và đã sửa vào kế hoạch (mục 10 dòng đầu); bản đầu trích sai số dòng `orders.js` (481 → thật 521) — đã đo lại mọi số trích. Phiếu "CHỜ DUYỆT KẾ HOẠCH" → commit, push, **DỪNG chờ chat duyệt**.

## Câu hỏi
- Bốn câu MỚI (chưa có trong phiếu) ở `ke_hoach.md` mục 9 — mỗi câu có đề xuất của máy; chat duyệt kế hoạch là duyệt luôn đề xuất,
  hoặc ghi lại câu trả lời khác.

## Phát hiện
- Chương trình đặc biệt "miễn món" (học sinh giỏi…) CHƯA nối vào tính tiền đơn (`server/routes/orders.js` chỉ nhắc ở dòng 1491, phần in) →
  nhánh "chương trình miễn món: trần trên cỡ khách chọn" của nghiệm thu D không có code để sửa.
- Đường đền tiền `server/routes/damages.js` 187–216 gom theo `product_code` + `MAX(unit_price)` — vô hại hôm nay (một món một giá), sẽ đền lố
  khi một đơn có hai cỡ cùng món → đã đưa vào kế hoạch (mục 3j), không để làm sau.
- Giờ vàng hiện CHỈ có kiểu giảm % (`server/utils/flashState.js` dòng 47–48 đọc `flash_percent`, không có khoá "giá còn lại"); quầy và App đều
  chỉ áp % (`server/routes/orders.js` 659–693, `client/src/pages/BanHang/tinh.js` 76–77). Nhánh "Giờ vàng đặt giá còn lại" của nghiệm thu D
  KHÔNG có code để sửa — nếu GIAM-DOT-1 hay việc khác thêm kiểu này thì luật "giữ chênh lệch cỡ" phải làm ở đó.
- Quầy đang chặn mọi đơn có gói (`orders.js` 211–213, `GOI_TAM_DUNG`); App không bán gói. Luật "gói chỉ cỡ Thường" chỉ chạy được qua
  `taoDonGoc` gọi thẳng (đơn cũ / giả lập) — vẫn khoá bằng một phép, xem kế hoạch D3.
- `bash ban_mau_pos/chay_thu.sh` trên 342f11d: `TỔNG: 235 đạt · 0 hỏng` — CLAUDE.md §3 / §9 còn ghi "186 phép" (số cũ; máy không sửa CLAUDE.md).
- `npm test` lần 1: FAIL 3 (thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1 — "git lỗi / không đo được": kho NÔNG, thiếu commit cũ `cbbb809`). Đã
  `git fetch -q --unshallow origin viec/CO-LY-1` (chỉ tải lịch sử) → lần 2: `PASS 216 · FAIL 0 · CẢNH BÁO 1` (cảnh báo có sẵn trên gốc; việc
  này mới thêm hai file trong `viec/CO-LY-1/`).
