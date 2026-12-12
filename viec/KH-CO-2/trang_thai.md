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

## Chỗ vá → đột biến (`viec/KH-CO-2/dot_bien.py`, đối chứng XANH 28/28, BẮT 7/7)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| `server/routes/kh/index.js` monKhach `co[].uu_dai` | `VS-CO-GIA-MON` (giá món thay giá cỡ) | M1 |
| như trên | `VS-CO-BO-GV` (bỏ `gv`) | M2 |
| như trên | `BV-CO-UUDAI` (gỡ trường) | M1 |
| `server/utils/donApp.js` chiTietDon nhánh đơn thật `co: d.co_ma ?? null` | `BV-DON-CO-THAT` | O1 |
| như trên | `VS-DON-CO-AN-NULL` (bỏ khoá khi null) | O2 |
| chiTietDon nhánh đơn chưa trả `co: d.co ?? null` | `BV-DON-CO-THAN` | O4 |
| topping con KHÔNG có `co` | `VS-TOPPING-CO` | O3 |

Tên đột biến: VS-CO-GIA-MON · VS-CO-BO-GV · BV-CO-UUDAI · BV-DON-CO-THAT · BV-DON-CO-THAN · VS-DON-CO-AN-NULL · VS-TOPPING-CO

## Soát độc lập (/ra-soat) — vòng 1 (báo cáo người soát, chép nguyên phần kết luận)
```
ĐẠT
LỖI TÌM ĐƯỢC:  không có lỗi chặn. Hai lỗi nhẹ tài liệu:
  - HOP_DONG_API_KH.md:85 — "Cỡ Thường: co[0].uu_dai luôn bằng uu_dai của món" + "đơn giá dòng máy chủ ghi đúng bằng số này" sai ở biên: món có cỡ
    rồi chuyển sang nhóm Topping (pos_mon_co còn dòng — kho/mon.js:321 chỉ ghiCoMon khi thân có co; coLy.js:83 chỉ chặn lúc GHI); index.js:107
    monKhach({ ...p, price: p.gia_ban_rieng }) → uu_dai món theo giá bán riêng, co[0].gia = p.price (coLy.js:46); đơn tính giá bán riêng (orders.js:532).
    Lệch có sẵn từ co[].gia_hang (CO-LY-1, đã ở Phát hiện); chữ "luôn" là khẳng định mới → nói rõ trừ topping bán riêng — K1.
  - HOP_DONG_API_KH.md:4 — NGAY: 2026-12-11 chưa đổi theo v56.
NGHI NGỜ:
  - Ca D so don_gia (cột máy chủ ghi) + số tay, chưa so tong báo giá / đơn (tiền thật) — thêm vế tong sẽ bắt lệch "hiện" với "thu".
  - O3 (topping không co) chỉ phủ đơn đã trả; O4 đơn chưa trả không có topping.
  - Thẻ / nạp / gift co: null đúng code nhưng không có ca trong thu_KHCO2 (chỉ I2 của thu_HOPDONG_KH kiểm khoá có mặt).
  - Cỡ Thường của món nhiều cỡ trả "thuong" (không null) — đúng hợp đồng, không có ca khoá.
  - Khối máy đọc /menu không có data[].co[].uu_dai — lý do ở ke_hoach.md đúng (co null ở món một cỡ → phép "mảng không rỗng" đỏ oan); chat nên biết.
NGHIỆM THU:    8/8 mục có bằng chứng · mục thiếu: không
CHƯA SOÁT ĐƯỢC: npm test / --day-du / cong.js chay (phiên chính chạy); đỏ trên gốc của thu_COLY1 H1b + thu_HOPDONG_KH v56 chỉ đọc bang_chung_do.txt;
  Turso / production; App KH thật ("Đặt lại" khi cỡ cũ đã ẩn → 400 CO_KHONG_BAN).
BÀI HỌC:  KHOÁ — bài đối chiếu "giá App hiện = quầy thu" so cả tong báo giá + đơn; KHOÁ — O4 có topping;
  NGUYÊN TẮC (K1) — câu hợp đồng có "luôn" / "đúng bằng" phải rà mọi đường dựng ra số đó (kể cả nhánh ghi đè giá như topping bán riêng),
  không rà được thì ghi phạm vi.
```
**Đã xử lý ngay (vòng sửa nhẹ, commit fe5dbff):** ca D1–D5 so thêm `bg.j.tong` và `don.tong` = số tay; O4 có topping và khoá "topping không `co`" ở nhánh
đơn chưa trả; hợp đồng bỏ chữ "luôn", ghi rõ ngoại lệ món `nhom: "topping"` bán riêng; NGAY 2026-12-12. Chạy lại: thu_KHCO2 28/28 xanh, trên gốc 5 đạt ·
23 hỏng; dot_bien.py đối chứng XANH · BẮT 7/7; thu_HOPDONG_KH 219/0. Ca thẻ / nạp / gift và "thuong" không thêm (đúng code, ngoài nghiệm thu — ghi đây).

## Soát bảo mật (/soat-bao-mat)
Bước 2 (subagent tìm lỗ hổng, đọc diff d9a9b38^..HEAD): **Không tìm thấy lỗ hổng.** Trước lọc: 0 · sau lọc: 0 (không cần bước 3).
Trích báo cáo: `/menu` `co[].uu_dai` dùng cùng uuDaiKhach — chỉ giá sau ưu đãi / % / giá theo hạng, không lộ giá vốn / mã nội bộ / dữ liệu khách, máy chủ
không đọc lại khi tạo đơn; `/don/:ma` thêm cột `oi.co_ma` vào câu SELECT có sẵn (không ghép chuỗi); phân quyền giữ nguyên — `chiTietDon(req.khach.phone, …)`
lấy SĐT từ token, `CAU_DON` lọc `o.customer_phone = ?` / `a.phone = ?` → khách A không đọc được đơn khách B (ca O6 404); không route mới, không đổi xác
thực, không đường ghi tiền mới.
SOÁT BẢO MẬT: ĐẠT
