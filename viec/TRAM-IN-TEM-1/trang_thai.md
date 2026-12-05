# TRAM-IN-TEM-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (05.12.2026)
- Nhánh: `viec/TRAM-IN-TEM-1`. Cây sạch. `HEAD` = `d191817`, `FETCH_HEAD` = `d191817` (bằng nhau, không kéo).
- Có commit `PHIEU: TRAM-IN-TEM-1`.
```
d191817 PHIEU: TRAM-IN-TEM-1 — kho tem cai duoc, mac dinh 50x30 (cuon tem chu quan mua 04.12) — chat ban 46
eb5eab8 Merge pull request #148 from pos-tuquyduong/viec/HUONG-DAN-PHA-1
ea3de22 HUONG-DAN-PHA-1: chat ban 46 soat lan cuoi — ghep main, 78/78, dot bien 71/71, HEAD DA KIEM b1a2c827
```

## Đã làm tới đâu
Đọc xong code thật vùng tem (`tram_in/may_in.js`, `tram_in.js`, `ve.js`, `thu_tram.js`; `client/src/pages/TramIn/VeTrang.jsx`, `index.jsx`; `client/src/utils/inPhieu.js`;
`client/src/components/InPhieu.jsx`; `server/routes/in.js`; `server/utils/hangDoiIn.js`; bước 059). Kế hoạch ở `ke_hoach.md`. **Chưa sửa dòng code nào** — dừng ở câu hỏi dưới.

## Câu hỏi
**Việc này là gì:** đổi tem từ 40 × 30 cứng sang khổ cài được (mặc định 50 × 30, khe 2). **Vì sao mình dừng:** muốn tem ra ĐÚNG khổ thì phải sửa 2 file mà Phạm vi của phiếu không liệt kê, nên mình không tự sửa.

1. **Phạm vi thiếu 2 file (cần chủ quán / chat soát duyệt thêm):**
   - `client/src/components/InPhieu.jsx` — **bắt buộc**. Đây là nơi vẽ tờ tem: `:43` `width: '40mm', height: '29.5mm'` viết cứng, `:10` `KHO_GIAY['40x30']`, `:88` lề theo `kho === '40x30'`.
     Không sửa file này thì tem vẫn rộng 40 mm: trạm chụp rồi **kéo giãn** ra 400 chấm (chữ méo) và đường in qua trình duyệt (A3) vẫn in 40 mm. Phiếu ghi
     `VeTrang.jsx` và `inPhieu.js` nhưng chưa nhắc file vẽ này (nó nằm ở `components/`, không phải `utils/`).
   - `client/src/pages/InvoiceSettings.jsx` — nên có. `:470` `KHO_THEO_LOAI.tem = KHO_TEM` đang hiện ô chọn "Khổ" của tem ở Cài đặt hoá đơn; sau khi khổ cài ở Trạm in, ô này
     vừa thừa vừa nói sai (K4: hai chỗ cài cùng một thứ). Sửa nhỏ: bỏ ô chọn, thêm dòng chữ trỏ sang Trạm in.
   - **Mình đề xuất:** thêm hai dòng `- client/src/components/InPhieu.jsx` và `- client/src/pages/InvoiceSettings.jsx` vào mục Phạm vi của phiếu.
2. **Lưu khổ tem ở đâu (phiếu A2 nói "cùng chỗ với chế độ / IP của trạm", tức `pos_tram_in`):**
   - **Đề xuất A:** lưu thành một khoá trong `pos_settings` (`invoice_tem_kho`). Lý do: trạm đã nhận sẵn mọi khoá `invoice_%` kèm lệnh in (`hangDoiIn.js:118`) và đường in qua trình duyệt
     đã đọc cùng bảng cài đặt đó (`InvoicePrint.jsx:174`) → A3 chạy mà **không thêm lượt gọi mạng**, không đổi cấu trúc DB (khỏi bước 066), ít dòng hơn khoảng 40.
   - Phương án B (đúng chữ phiếu): 3 cột mới ở `pos_tram_in`, bước 066, đường trình duyệt phải hỏi máy chủ thêm → thêm `InvoicePrint.jsx` vào Phạm vi và ~+40 dòng.
   - Mình cần chủ quán / chat xác nhận **A** (mình đã ghi sẵn trong `ke_hoach.md` mục 2). Không đụng tiền / giá nên không cần "chờ duyệt kế hoạch" của phiếu — chỉ cần hai gật đầu trên.
3. **Bài thử cũ phải đổi (đã tính, không phải câu hỏi mới):** các chỗ khoá "40x30" (liệt kê ở `ke_hoach.md` mục 1, dòng 4 và 7) ở `cong_cu/thu_P16.js` · `thu_KHOIN1.js` · `thu_KHQUAY2.js` và `tram_in/thu_tram.js` (M6, E5) đổi vì hành vi **do chủ quán duyệt đổi**
   → bài sửa thường (LUAT_XAY_APP §6 mục 8: bản mới ĐỎ trên code gốc, XANH trên code mới), KHÔNG ghi vào `## Bài thử cũ sửa`. Phiếu hiện không có mục `## Bài thử đỏ` / `## Bài thử cũ sửa` — nếu cổng A12 đòi mục `## Bài thử đỏ`,
   nhờ chat thêm khi sửa Phạm vi (mình sẽ chạy `node tu_chay/cong.js tinh` để đối chiếu lúc có bài đỏ thật).

**Bạn cần làm:** trả lời "đồng ý thêm 2 file + chọn A" (hoặc chọn B), rồi cho chạy `/lam-viec TRAM-IN-TEM-1 tiep`. Mình sẽ làm tiếp từ bước 4 (bài thử đỏ trước).

## Phát hiện (ngoài phạm vi, không sửa)
- `client/src/components/InPhieu.jsx:43` — `Tem` cao `29.5mm` trong khổ giấy 30 mm (chừa 0,5 mm); khi đổi khổ cần giữ cùng quy ước "cao − 0,5 mm", chưa biết đây là chủ ý hay may rủi — hỏi khi thử tay (A5).
- `tram_in/may_in.js:12` — `TSPL_BIT_DEN` vẫn ghi "CHƯA thử trên Q361U thật"; tem 50 × 30 là lần thử tay đầu trên cuộn thật, A5 cũng là bài kiểm âm bản.

## Bài học
(chưa tới bước 11)
