# KH-THEM-TT-2 — kế hoạch

## Code hiện tại (đọc trong lượt này)
- `server/utils/donApp.js` `tomTatDonThat`: câu sổ ví `t.type = 'refund'` nối `o.customer_phone = t.customer_phone` (ví mẹ không lọt); câu sổ hoàn `pos_hoan_tien … cach <> 'vao_vi'`.
- `chiTietDon`: `da_tra_sau_hoan = max(0, daTraSauHoan ?? da_tra)`; `daTraSauHoan` (`tienDaTra.js`) KHÔNG trừ phần đền (chú thích của hàm ghi rõ "Chưa trừ phần đã đền").
- Đền: `damages.js` ghi `ghiVi` loại `compensation` vào `order.customer_phone` — nơi DUY NHẤT ghi loại này; không có đường nào đền về ví mẹ.
- Hoàn có duyệt vào tài khoản: `server/hoan/duLieu.js` `thucHien` ghi `pos_hoan_tien` cách `vao_vi` + `ghiHoan` với `me: 0` (luôn vào ví chính khách). Đơn có gói / thẻ bị chặn (`DON_CO_GOI`).
- Huỷ: `soTienHoan` đã trừ `pos_damage_logs.refund_amount` và khoản hoàn có duyệt → ví nhận lúc huỷ = đã trả − đã hoàn − đã đền.

## Phương án
| | A (chọn) | B |
|---|---|---|
| `hoan_vao_tai_khoan_mot_phan` | cộng dòng `vao_vi` của **sổ hoàn** `pos_hoan_tien`, trong câu đọc có sẵn (bỏ lọc `cach`, rẽ nhánh khi gom) | lấy tổng `refund` của **sổ ví** |
| `den_bu` | sổ ví loại `compensation` của chính khách, cùng câu đọc với `refund` (tách bằng CASE) | cộng `pos_damage_logs.refund_amount` (câu đọc thứ 6) |
| `da_tra_sau_hoan` | `max(0, (daTraSauHoan ?? da_tra) − den_bu)` ở chỗ trả App | — |
| File / dòng | 1 file, ~10 dòng, 0 câu đọc thêm | 1 file, ~12 dòng, +1 câu đọc |
| Rủi ro | neo đột biến cũ của HOAN-TIEN-2 / KH-THEM-TT-1 vào hai câu này rữa | B sai với đơn mua gói đã kết thúc gói: tiền trả gói là `refund` nhưng KHÔNG phải hoàn có duyệt và `daTraSauHoan` không trừ → ba số không khớp nhau |

Chọn A: ít dòng nhất, và "hoàn có duyệt" có đúng một sổ là `pos_hoan_tien` — cùng sổ mà `daTraSauHoan` trừ.

**Đơn đã huỷ:** một công thức cho mọi trạng thái (đã trả − đã hoàn CÓ DUYỆT − đã đền). Đơn 55.000 chỉ khách trả, đền 10.000 rồi huỷ → ví nhận thêm 45.000: `hoan_vao_tai_khoan`
45.000 · `den_bu` 10.000 · `da_tra_sau_hoan` 45.000 — không trừ hai lần. KHÔNG hứa "bằng số ví nhận lúc huỷ" cho mọi đơn: đơn có ví mẹ thì phần mẹ về ví mẹ (mẹ 20.000 + tiền mặt 35.000, đền
10.000, huỷ → mẹ 20.000, khách 25.000, `da_tra_sau_hoan` 45.000); đường duyệt hoàn ví cũ (`refunds.js`) chỉ trả phần ví. Hợp đồng v70 đã ghi: đơn huỷ thì số này không trừ khoản hoàn lúc huỷ → App
chỉ hiện "Bạn đã trả thực" khi đơn CHƯA huỷ (nhắc lại ở Ghi chú v75).

**Kết thúc gói:** đơn mua gói vẫn chưa huỷ, tiền trả gói vào ví là dòng `/vi` riêng, không phải hoàn có duyệt → một phần = 0, `da_tra_sau_hoan` như cũ. Ghi rõ ở v75.

## Ca thử (`cong_cu/thu_KHTHEMTT2.js`, nguyên `server/index.js` trên kho tạm, khuôn thu_COMBO1c) — ánh xạ Nghiệm thu
Mỗi ca so BA bên: số tính tay = App (`/don` và `/don/:ma`) = cộng từ sổ ví / sổ hoàn; mọi trường mới là số nguyên.
| Nghiệm thu | Ca |
|---|---|
| chưa hoàn gì · so bằng, chỉ khác trường mới | A1 (nguyên câu trả lời viết tay, so BẰNG), A2 (mọi đơn một trang đều có hai trường, số nguyên) |
| hoàn một phần vào tài khoản · hai lần · tiền mặt + CK + tài khoản | B1 · B2 · B3; B4 hoàn hết vào tài khoản → đơn huỷ, một phần về 0 |
| đền một món · đền rồi hoàn nốt · đền rồi huỷ | C1 · C2 (hoàn thêm một phần), C3 (hoàn nốt) · C4, C5 (đền + hoàn + huỷ) |
| quà chào mừng · ví mẹ · combo · nợ cũ · App chưa trả | D1 · D2 + D3 (ví mẹ: hoàn; đền → huỷ; đền LỚN HƠN phần khách trả → huỷ; trường mới không chứa số ví mẹ) · D4 · D5 · D6 (chưa trả, rồi khách tự huỷ) |
| thêm | D7 số lẻ từng đồng · D8 kết thúc gói KHÔNG tính là hoàn có duyệt · D10 không âm · D9 duyệt hoàn ví cũ (`refunds.js`) có / không đền · E1 nhiều đơn một trang không lẫn số |
| khách A đọc đơn khách B | S1 404 + S2 danh sách không có |
| hợp đồng v75 | `thu_HOPDONG_KH.js` + 6 bài ghim số |

"Hai người cùng bấm": không áp dụng — việc chỉ ĐỌC, không ghi (đường ghi đền / hoàn không đổi, đã có ca ở thu_HOANTIEN2 / thu_P26b).

## Luồng hợp lệ phải KHÔNG đổi (K5)
Đơn không hoàn không đền; đơn nợ cũ; đơn App chưa trả; đơn huỷ không đền; đơn có `hoan_ngoai`; đơn có quà / combo / ví mẹ — đều có ca ở trên. App cũ bỏ qua trường lạ.

## Đường song song (K4)
Danh sách và chi tiết dùng chung `tomDon` → một chỗ. `da_tra_sau_hoan` chỉ có ở chi tiết. `cong_cu/khop/bang_noi.js` `luatDonApp` dùng chung cho hai nơi. Hợp đồng: dòng bảng `/don`, `/don/:ma`, khối máy
đọc, câu `da_tra_sau_hoan` ở Ghi chú v70 (thành cũ → trỏ v75).

## Việc kèm
`thu_app_kh.md` (thư cho App KH) · `dot_bien.py` có VS- / BV- từng vế + đối chứng · `npm test -- --day-du` · `node tu_chay/cong.js chay`.

## Agent phụ soát kế hoạch (4 câu)
Trong phạm vi; không có cách ngắn hơn. Đã sửa theo lời soát: hai câu khái quát sai về đơn huỷ có ví mẹ / duyệt hoàn ví cũ; thêm ca ví mẹ + đền → huỷ, duyệt hoàn ví cũ; ghi rõ kết thúc gói. Lưu ý giữ các
cụm chữ `thu_HOPDONG_KH.js` ghim ở Ghi chú v70. Số tiền phần ví mẹ vốn đã có ở `tra[]` (`tai_khoan_me`, hợp đồng cũ) — việc này không thêm số nào mới của ví mẹ.
