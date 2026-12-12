# KH-CO-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- nhánh `viec/KH-CO-2`, cây sạch; HEAD d9a9b38 = FETCH_HEAD d9a9b38 → không kéo.
```
d9a9b38 PHIEU: KH-CO-2 — /api/kh v56: co[].uu_dai + mon[].co ở /don/:ma (thư App KH 11.12d), chat duyệt kế hoạch thay
d03494d Merge pull request #223 from pos-tuquyduong/viec/SDC-MA-1
e33ab8a PHIEU: SDC-MA-1 — ghép nối đuôi sau DON-THU-2 (#222), HEAD ĐÃ KIỂM af5a1858
```

## Kế hoạch
`ke_hoach.md` (chat duyệt thay). Agent soát kế hoạch: không ngoài Phạm vi; thiếu ca "đợt KHÔNG + Hạng thẻ" với khách hạng → đã thêm (trường hợp [4]);
nhắc gắn bài vào `kiem_tra_truoc_khi_giao.js` → đã gắn; ca D phải dùng đơn đã trả (đơn chưa trả ghi `don_gia` = giá gốc) → bài dùng đơn ví + PIN.

## Phát hiện
- Topping bán riêng (`la_topping` + `gia_ban_rieng`) nếu có cỡ: `/menu` hiện `co[]` theo giá cỡ, còn đơn tính giá bán riêng (`orders.js` đoạn `giaBanRieng`) —
  lệch này có sẵn từ `co[].gia_hang` (CO-LY-1), không do việc này. Ngoài Phạm vi (orders.js) — ghi để chat xem.
