# CHONG-TRUNG-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (06.12.2026)
- Nhánh: viec/CHONG-TRUNG-1 · cây sạch · kho nông (shallow)
- HEAD 1614d9e · FETCH_HEAD 1614d9e → bằng nhau, không kéo
- git log --oneline -3:
  - 1614d9e PHIEU: CHONG-TRUNG-1 — sua ten tep gift-card.js trong Pham vi
  - 0fa2628 PHIEU: CHONG-TRUNG-1 — chat ban 47 (ma chong bam hai lan cho ghi tien o quay, chu quan dong y)
  - 23454f9 Merge pull request #166 from pos-tuquyduong/viec/BAO-MAT-POS-3

## Bước 2–3 — đọc + kế hoạch (06.12.2026)
- Đã đọc: phieu.md, CLAUDE.md, KHUON_LOI.md, code thật mọi đường ghi tiền (bảng A1 trong ke_hoach.md, kèm file:dòng).
- Đo hành vi bấm hai lần trên code gốc: `node viec/CHONG-TRUNG-1/do_A1.js` (kết quả chép vào bảng A1):
  - POST /wallets/topup tuần tự: 200 · 200 · +2 dòng · ví 20000 (đúng 10000); song song: 200 · 200 · +2 dòng
  - POST /wallets/adjust: 200 · 200 · +2 dòng · ví 10000 (đúng 5000)
  - POST /orders thẳng: 200 · 200 · +2 đơn
  - pay-debt đủ nợ: 200 · 400 DA_THU_ROI · +1; pay-debt một phần 10000: 200 · 200 · +2 · còn nợ 30000 (đúng 40000)
  - POST /damages đền 1 ly: 200 · 200 · +2 dòng · ví 40000 (đúng 20000)
  - cancel: 200 · 400 DON_KHONG_HUY_DUOC · +1 · refunds: 200 · 400 · +1 · approve: 200 · 400 YEU_CAU_DA_XU_LY · +1 · DELETE: 200 · 404 · +1
- Phiếu ghi **CHỜ DUYỆT KẾ HOẠCH** → dừng sau khi commit + push ke_hoach.md.

- Đo thêm (sau soát kế hoạch): gift-card/nhap 200 · 200 · +1 dòng (an toàn) · kết thúc gói 200 · 400 GOI_KHONG_DUNG_DUOC · doi-cach-tra 200 · 400 DA_LA_CACH_NAY.
- Agent phụ soát kế hoạch (4 câu): bắt 1 file ngoài Phạm vi bị sót (backup.js — thu_SAOLUU2 D2c), cách ngắn hơn (một hàm motLan), thiếu ca A1/A3,
  dẫn sai cổng #8 + sót hoanTayHetHang, #23 sai. Đã sửa hết trong ke_hoach.md (mục cuối).
- Kho nông (shallow) làm 3 bài đọc lịch sử git đỏ ở hook dừng (thu_BH2 G1 "bad revision", thu_SAOLUUDEM1 B3, thu_NDAPI1 A2) → đã chạy
  `git fetch -q --unshallow origin viec/CHONG-TRUNG-1` (chỉ tải lịch sử, không đổi file).

## Câu hỏi
1. `server/routes/damages.js` (đền bù sự cố — đo được ghi hai lần, trừ điểm hai lần) ngoài Phạm vi. Đề xuất: thêm vào Phạm vi.
2. `server/routes/backup.js` ngoài Phạm vi — bảng mã mới `pos_chong_trung` phải có tên trong BACKUP_TABLES (thu_SAOLUU2 D2c). Đề xuất: thêm vào Phạm vi (1 dòng).
3. Để sau: thu nợ một phần + `POST /orders` thẳng (không màn nào gửi). Đề xuất: để sau.
(Chi tiết: ke_hoach.md mục "Câu hỏi".)

## Làm tiếp sau duyệt — bước 1 đối chiếu bản chụp (08.12.2026)
- Nhánh: viec/CHONG-TRUNG-1 · cây sạch · kho nông → đã `git fetch -q --unshallow` (chỉ tải lịch sử)
- HEAD 409597c · FETCH_HEAD 409597c → bằng nhau, không kéo
- git log --oneline -3:
  - 409597c PHIEU: CHONG-TRUNG-1 — chu quan duyet ke hoach (co · co · de sau), them damages.js + backup.js vao Pham vi
  - b7143b8 Merge remote-tracking branch 'origin/main' into viec/CHONG-TRUNG-1
  - f17fa62 Merge pull request #194 from pos-tuquyduong/viec/WALLET-2
- Chủ quán duyệt: Câu 1 có (damages.js) · Câu 2 có (backup.js) · Câu 3 để sau. Khuôn A, bước nâng cấp 070.

## Bước 4–6 — bài thử, vá, kiểm (08.12.2026)
- Bài thử `cong_cu/thu_CHONGTRUNG1.js`: trên cây gốc 409597c8 → 14 đạt · 22 hỏng (thoát 1); sau vá → 40 đạt · 0 hỏng. Chi tiết `bang_chung_do.txt`.
- Hai lỗi bài thử tự bắt bằng đột biến (K3): ca Q1 coi `String(undefined)` là mã hợp mẫu (BV-QUAY-GAN-MA LẠC → sửa ca kiểm kiểu chuỗi);
  đột biến VS-LUU-LOI viết sai (trả về trước câu ghi mã → SỐNG) → viết lại đúng nghĩa "lưu mã cả khi lỗi".
- Bản sao đột biến phải chép cả `cong_cu/gia_lap/` (doiSoat.js nạp lười bat_bien.js) — đối chứng đỏ lần đầu.
- Sai lệch so với ke_hoach.md: (1) `NGUONG_FETCH` KHÔNG hạ — sau ghép main (HAN-CHO-1) Orders.jsx đã dùng `fetchCoHan`, không còn `fetch` trần;
  (2) thân lưu trong `pos_chong_trung` là BĂM sha256 (không SĐT / PIN) → không phải thêm bảng vào xoaTaiKhoan.js; (3) không sửa database.js.
- `npm test`: PASS 206 · FAIL 0 · CẢNH BÁO 1 (packages.js:196 "route GET có lệnh ghi" — có sẵn, không do việc này).

### Chỗ vá → đột biến (`python3 viec/CHONG-TRUNG-1/dot_bien.py`: ĐỐI CHỨNG XANH 40 đạt · 27 đột biến · BẮT 27 · SỐNG 0 · HỎNG 0 · LẠC 0)
| Chỗ vá | Đột biến |
|---|---|
| wallets.js nạp gửi mã vào motLan | BV-TOPUP |
| wallets.js điều chỉnh gửi mã vào motLan | BV-ADJUST |
| damages.js đền bù gửi mã vào motLan | BV-DAMAGES |
| chongTrung.js tra mã câu đầu giao dịch | BV-TRA-TRONG-GD |
| chongTrung.js đụng khoá chính → đọc lại | BV-KHI-TRUNG |
| chongTrung.js so thân / người / đường | VS-KHONG-SO-THAN · VS-KHONG-SO-NGUOI · VS-KHONG-SO-DUONG |
| chongTrung.js không lưu mã khi lệnh lỗi | VS-LUU-LOI |
| chongTrung.js thân băm (không SĐT / PIN) | VS-THAN-THO |
| chongTrung.js dọn mã quá hạn | BV-DON-MA · VS-HAN-NGUONG · VS-HAN-SO |
| chongTrung.js mẫu mã {8,64} | VS-MAU-RONG · VS-MAU-DAI · VS-MAU-HEP · BV-MAU |
| 070 khoá chính `ma` | BV-070-KHOA-CHINH |
| api.js walletsApi qua ghiTien | BV-QUAY-GAN-MA |
| api.js giữ mã khi chưa biết đã ghi / bỏ khi xong hoặc 4xx | VS-QUAY-MA-MOI · VS-QUAY-GIU-SAU-THANH-CONG · VS-QUAY-GIU-SAU-400 · VS-QUAY-BO-KHI-MAT-MANG |
| api.js sessionStorage, bỏ PIN | VS-QUAY-LUU-PIN · VS-QUAY-CHI-BO-NHO |
| api.js không tự gửi lại | VS-QUAY-TU-GUI-LAI |
| Orders.jsx đền bù qua api.ghiTien | BV-QUAY-DEN |

## Soát độc lập /ra-soat — lần 1 (08.12.2026, agent general-purpose, diff f17fa62e..1cd318fe)
KHÔNG ĐẠT

Tóm tắt: bài thử có giá trị (đỏ trên gốc, đo bằng kho thật, không dựa vào marker) và phần máy chủ đúng. Nhưng luật giữ/bỏ mã ở quầy (`api.ghiTien`) còn hai lỗ tiền. Mình dựng được cả hai trong bản sao ở thư mục nháp bằng chính khung của `thu_CHONGTRUNG1.js`; một lỗ chạy hoàn toàn trên máy chủ thật, không giả câu trả.

LỖI TÌM ĐƯỢC:
1. client/src/utils/api.js:281 `if (err.status >= 400 && err.status < 500) bo();` — mã bị bỏ khi có lỗi 4xx ở lần bấm LẠI, dù lần bấm trước cùng mã còn chưa rõ kết quả. Lỗi 4xx đó chỉ nói về lần gửi này, không nói gì về lần trước.
   — Đã đo (máy chủ thật, không giả lời): điều chỉnh +5.000 → mất câu trả (máy chủ đã ghi) → chủ quán gõ sai PIN ở lần bấm lại → 400 PIN_CHU_QUAN_SAI → mã bị bỏ → gõ đúng PIN → mã MỚI → **2 dòng sổ, ví 10.000 thay vì 5.000**. Lý do: PIN kiểm TRƯỚC `motLan` (wallets.js:249–250), nên lỗi PIN không cho biết gì về mã.
   — Đã đo (giả lời 409): lần 2 gặp 409 KHO_BAN → mã bị bỏ → lần 3 mã mới → 2 dòng, ví 20.000. Máy chủ trả 409 KHO_BAN đúng lúc lần 1 còn giữ khoá ghi: BEGIN bận thử lại 1,55 s rồi ném (database.js:1730, 1752–1768 → wallets.js loiGhi 409). Kho chậm là đúng cảnh của phiếu ("đã ghi ở giây 21–30").
   — Đi ngược luật đã có: donApp.js:7–9 (chủ quán 31.10) ghi rõ 4xx thì bỏ khoá, TRỪ 409 KHO_BAN ("chưa rõ — gửi lại CÙNG khoá"). api.js:85 cũng xếp KHO_BAN vào nhóm gửi lại cùng mã. 401 hết phiên ở lần bấm lại cũng mắc cùng lỗ.
   — Khuôn: K4 (chép khuôn khoa_gui mà bỏ ngoại lệ của nó) + K5. Cách sửa gọn: đánh dấu mã "đã gửi mà chưa rõ kết quả"; khi đã có dấu này thì chỉ bỏ mã khi thành công hoặc 409 KHOA_GUI_DA_DUNG. Ca Q3 "lần đầu lỗi 400 → mã mới" vẫn giữ nguyên.
2. client/src/utils/api.js:270–284 + components/ViKhach.jsx:46–49 — mã cũ chặn lần bấm CÓ CHỦ Ý về sau (K5).
   — Đã đo: nạp 10.000 → mất câu trả (đã ghi). Nhân viên làm đúng lời báo QUA_HAN (api.js:90 "xem lại số dư / lịch sử trước khi bấm lại"): thấy đã nạp nên không bấm lại. Mã vẫn nằm trong sessionStorage (không hạn, chỉ mất khi đóng tab). Lát sau khách nạp THÊM 10.000, cùng ghi chú → cùng vân tay → cùng mã → máy chủ trả `trung:true` → **không ghi**. Màn vẫn báo "Đã nạp 10.000đ … Số dư mới: 10.000đ" vì `xong()` bỏ qua `trung`. Khách đưa tiền mà ví không cộng. Máy chủ còn giữ mã 7 ngày nên cửa sổ rủi ro dài.
   — Cùng lỗ với đền bù: ly thứ hai hỏng cùng món / cùng lý do / cùng số tiền.
   — Bài thử không có ca nào cho cảnh này: Q3 chỉ phủ "lần 1 thành công".
   — Cách sửa (cần chủ quán chọn): màn báo riêng khi `trung` ("lệnh này đã ghi từ lần bấm trước — không ghi thêm"; bấm lại sẽ là mã mới, vì đã bỏ mã sau thành công), hoặc cho mã giữ có hạn bằng một hằng có tên.
3. client/src/utils/api.js:88 — chú thích "nạp ví không có mã chống trùng — việc CHONG-TRUNG-1" nay đã sai. Lời QUA_HAN.ghi ở dòng 90 dặn xem lịch sử trước khi bấm lại, đẩy nhân viên vào lỗ số 2. Đổi lời này có thể nằm ngoài "không đổi giao diện" của phiếu, nên cần hỏi chủ quán. Khuôn K1 (chú thích là khẳng định).
4. viec/CHONG-TRUNG-1/ke_hoach.md:144 có hẹn đột biến `VS-GHI-SAU-COMMIT`, nhưng dot_bien.py không có (grep chỉ ra đúng một chỗ, ở ke_hoach.md) và trang_thai.md:48–50 không ghi đây là sai lệch. Mình đã tự dựng đột biến này (ghi mã sau commit, ngoài giao dịch): **bị BẮT ở X5** (39 đạt · 1 hỏng). Tính chất được khoá, chỉ thiếu hồ sơ. Khuôn K3/K4 (sót đột biến đã hẹn).

NGHI NGỜ:
- thu_CHONGTRUNG1.js:330–332 (ca Q1 Orders.jsx) kiểm chuỗi nguồn: có mặt `api.ghiTien('/damages',` và vắng đúng một dạng `fetchCoHan(... method: 'POST'`. Một chú thích chứa chuỗi đó cộng với lời gọi `api.post('/damages'` vẫn xanh (K3: marker suông). Hành vi đền bù từ quầy không được thử qua bundle.
- `than` lưu dạng băm sha256 của JSON có SĐT, tên, số tiền. Không gian giá trị nhỏ, nên ai đọc được CSDL hoặc bản sao lưu (backup.js:125) có thể dò ngược trong 7 ngày. Câu "không SĐT" ở trang_thai.md:49 đúng chữ nhưng là giả ẩn danh. Nhẹ.
- Ở quầy, khoá sessionStorage là nguyên JSON thân (SĐT, tên, ghi chú) chứ không phải băm. Không có PIN; còn tới khi đóng tab.
- Số dòng trong bảng A1 (wallets.js:199/228, damages.js:148, orders.js:1586) là của nền cũ. Hiện là wallets.js:200/231, damages.js:149, orders.js:1595. Trôi do ghép main, không sai nội dung.
- Thứ tự ở adjust: mã sai dạng chỉ bị từ chối SAU khi đã tiêu một lượt kiểm PIN (wallets.js:249 rồi chongTrung.js:43). Nhẹ.

NGHIỆM THU: 2/5 mục có đủ bằng chứng (A1, A3) · mục thiếu: A2 (giữ nguyên mã khi gửi lại bị phá ở lỗi 1) · A4 (thiếu ca cho lỗi 1 và 2; /ra-soat, /soat-bao-mat, cong.js chay chưa tới bước) · A5 (thử tay chủ quán). A1 ghi chú: 8 dòng bảng chỉ "đọc", không đo (#15, 18, 19, 21, 22, 25, 26, 27).

CHƯA SOÁT ĐƯỢC: Turso thật (BEGIN bận trả gì, có xếp hàng không — nhánh KHO_BAN của lỗi 1 suy từ database.js, phía quầy giả lời 409; nhánh PIN đo thật) · lần chạy --day-du của người soát chưa xong khi nộp · thử tay A5.

BÀI HỌC:
- KHOÁ: thêm vào thu_CHONGTRUNG1.js 3 ca ĐỎ trên HEAD: "mất câu trả → lần 2 sai PIN → lần 3 đúng PIN → MỘT dòng" · "mất câu trả → lần 2 409 KHO_BAN → lần 3 CÙNG mã" · "mất câu trả, không bấm lại → lát sau làm lại có chủ ý → HAI dòng, hoặc màn báo rõ đã ghi". Kèm đột biến gỡ từng ngoại lệ.
- KHOÁ: thay ca Q1 Orders.jsx (dò chuỗi) bằng ca hành vi gọi đền bù qua bundle.
- NGUYÊN TẮC (KHUON_LOI K4/K5): "Mã chống trùng: lỗi 4xx của lần gửi LẠI không nói gì về lần gửi trước cùng mã. Chỉ bỏ mã khi thành công hoặc KHOA_GUI_DA_DUNG; chép khuôn khoa_gui thì chép luôn ngoại lệ KHO_BAN của nó (donApp.js:7–9). Mã giữ ở quầy cần lối ra khi người dùng không bấm lại."

## Vòng sửa 1 (08.12.2026) — theo soát lần 1
- **Lỗi 1 (đã sửa):** `client/src/utils/api.js` ghiTien — mỗi mã mang dấu `chuaRo` (đánh dấu NGAY trước khi gửi: tab đóng / F5 giữa chừng cũng là chưa rõ).
  Bỏ mã chỉ khi: thành công · 409 KHOA_GUI_DA_DUNG · lỗi 4xx ở lần gửi ĐẦU của mã (trước đó chưa có lần gửi chưa rõ). Lỗi 4xx của lần bấm LẠI (PIN sai,
  KHO_BAN, hết phiên) → GIỮ mã (khuôn donApp.js:7–9). Ca mới Q7 (PIN sai ở lần bấm lại), Q8 (KHO_BAN ở lần bấm lại), Q10 (F5 khi đang gửi) — ĐỎ trên
  c895d886, XANH sau vá; Q9 (chưa rõ rồi gặp KHOA_GUI_DA_DUNG → mã mới, không kẹt) là ca K5.
- **Lỗi 3 (phần chú thích, đã sửa):** chú thích LOI_QUA_HAN (api.js) hết nói "nạp ví không có mã chống trùng". Lời báo cho nhân viên KHÔNG đổi (xem Câu hỏi).
- **Lỗi 4 (đã sửa):** thêm đột biến `VS-GHI-SAU-COMMIT` (ghi mã sau commit, ngoài giao dịch — khuôn người soát) → BẮT ở X5.
- **Nghi ngờ Q1 (đã sửa):** ca Q1 Orders.jsx nay soi mã ĐÃ BIÊN DỊCH bằng esbuild (chú thích bị bỏ) và xét mọi chỗ nhắc `/damages` tới dấu `;` kế tiếp.
- **Lỗi 2: CHƯA sửa — cần chủ quán chọn** (mục Câu hỏi bên dưới).
- `npm test -- --day-du` trên HEAD 65834eff (dist đã build lại): PASS 210 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có sẵn packages.js:196), thoát 0.
- Bài thử: 44 đạt · 0 hỏng; trên gốc 409597c8: 14 đạt · 26 hỏng; trên c895d886: 41 đạt · 3 hỏng (Q7, Q8, Q10). Chi tiết `bang_chung_do.txt`.
- Đột biến: ĐỐI CHỨNG XANH 44 đạt · 31 đột biến · BẮT 31 · SỐNG 0 · HỎNG 0 · LẠC 0. Thêm vào bảng "chỗ vá → đột biến":
  | api.js giữ mã khi lần trước chưa rõ (vòng 1) | VS-QUAY-BO-4XX-KHI-CHUA-RO (đưa ĐÚNG lỗi cũ trở lại) · VS-QUAY-CHUA-RO-SAU-GUI |
  | api.js bỏ mã khi 409 KHOA_GUI_DA_DUNG | VS-QUAY-KHONG-BO-DA-DUNG |
  | chongTrung.js ghi mã TRONG giao dịch tiền | VS-GHI-SAU-COMMIT |
- Toàn bộ tên đột biến (31): BV-TOPUP · BV-ADJUST · BV-DAMAGES · BV-TRA-TRONG-GD · BV-KHI-TRUNG · VS-KHONG-SO-THAN · VS-KHONG-SO-NGUOI ·
  VS-KHONG-SO-DUONG · VS-LUU-LOI · VS-THAN-THO · BV-DON-MA · VS-HAN-NGUONG · VS-HAN-SO · VS-MAU-RONG · VS-MAU-DAI · VS-MAU-HEP · BV-MAU ·
  VS-GHI-SAU-COMMIT · BV-070-KHOA-CHINH · BV-QUAY-GAN-MA · VS-QUAY-MA-MOI · VS-QUAY-GIU-SAU-THANH-CONG · VS-QUAY-GIU-SAU-400 ·
  VS-QUAY-BO-KHI-MAT-MANG · VS-QUAY-BO-4XX-KHI-CHUA-RO · VS-QUAY-KHONG-BO-DA-DUNG · VS-QUAY-CHUA-RO-SAU-GUI · VS-QUAY-LUU-PIN ·
  VS-QUAY-CHI-BO-NHO · VS-QUAY-TU-GUI-LAI · BV-QUAY-DEN

## Câu hỏi (sau soát lần 1 — chờ chủ quán)
**Câu 4 — Mã cũ chặn một lần nạp CÓ CHỦ Ý về sau (lỗi 2 của người soát, đường tiền).**
Chuyện xảy ra: bấm Nạp 10.000đ → mạng rớt, máy chủ ĐÃ nạp nhưng quầy không biết. Nhân viên làm đúng lời báo ("xem lại số dư / lịch sử trước khi bấm
lại"), thấy đã nạp nên KHÔNG bấm lại. Mã lượt bấm vẫn nằm trong máy quầy (tới khi đóng tab). Lát sau khách nạp THÊM 10.000đ, cùng ghi chú → quầy gửi lại
ĐÚNG mã cũ → máy chủ hiểu là "bấm lại" → KHÔNG nạp, mà màn vẫn báo "Đã nạp" (`ViKhach.jsx` hàm `xong` không xem cờ `trung`). Khách đưa tiền mà ví không
cộng. Đền bù cũng vậy (ly thứ hai hỏng cùng món, cùng lý do, cùng số tiền). Máy không tự chọn vì đây là cách quầy làm việc + đổi giao diện.
- **Cách B (mình đề xuất):** khi máy chủ trả "trùng", màn hiện lời VÀNG: "Lệnh này ĐÃ ghi từ lần bấm trước — không ghi thêm. Số dư: …đ. Nếu khách
  muốn nạp THÊM, bấm Nạp lần nữa." và quầy bỏ mã (lần bấm sau là lệnh mới). Không có ngưỡng thời gian; mọi trường hợp đều nhìn thấy được.
  Cần thêm `client/src/components/ViKhach.jsx` vào Phạm vi (màn Đơn hàng `pages/Orders.jsx` đã trong Phạm vi). Lời báo hết hạn chờ (HAN-CHO-1) giữ nguyên.
- Cách A: mã "chưa rõ" chỉ giữ trong N phút (vd 10 phút, hằng có tên); quá hạn thì lần bấm sau là lệnh mới. Không đổi màn, nhưng trong N phút đó lần nạp
  thêm cùng số + cùng ghi chú vẫn bị nuốt IM LẶNG.
- Bạn chỉ cần trả lời: "Câu 4: B" (và cho thêm ViKhach.jsx vào Phạm vi) — hoặc chọn A kèm số phút.

## Phát hiện (thêm, sau soát lần 1 — không sửa)
- `than` ở `pos_chong_trung` là băm sha256 không muối — người đọc được CSDL / bản sao lưu có thể dò ngược SĐT + số tiền (không gian nhỏ) trong 7 ngày.
  Nhẹ; nếu cần thì băm có khoá máy chủ (HMAC) — để `/soat-bao-mat` xét.
- Khoá sessionStorage ở quầy là nguyên JSON thân (SĐT, tên, ghi chú — không PIN), còn tới khi đóng tab.
- Ở adjust, mã sai dạng chỉ bị từ chối SAU một lượt kiểm PIN (PIN kiểm trước motLan, wallets.js) — nhẹ.
- Bảng A1: số dòng trôi sau ghép main (wallets.js:200/231, damages.js:149, orders.js:1595); 8 dòng chỉ "đọc", không đo (#15, 18, 19, 21, 22, 25, 26, 27).
- `npm test` CẢNH BÁO có sẵn: route GET có lệnh ghi — packages.js:196.

## Làm tiếp sau Câu 4 — bước 1 đối chiếu bản chụp (08.12.2026)
- Nhánh: viec/CHONG-TRUNG-1 · cây sạch
- HEAD 074376b · FETCH_HEAD 074376b → bằng nhau, không kéo
- git log --oneline -3:
  - 074376b PHIEU: CHONG-TRUNG-1 — chủ quán chọn Câu 4: B; thêm client/src/components/ViKhach.jsx vào Phạm vi
  - 6199ac0 CHONG-TRUNG-1: ghi ket qua --day-du vong sua 1
  - 6d7afe8 CHONG-TRUNG-1: vong sua 1 — bang chung, trang thai, Cau hoi 4 (ma cu chan lan nap co chu y)

## Vòng sửa 2 — Câu 4 cách B (08.12.2026)
- Kế hoạch: `ke_hoach.md` mục "Câu 4 — cách B". Chọn ô vàng NGAY TRONG hộp đang mở (3 file trong Phạm vi, ~25 dòng) thay vì thêm loại "vàng" vào
  kho thông báo (`thongBaoKho.js` / `ThongBao.jsx` / CSS — ngoài Phạm vi).
- `client/src/utils/api.js` `cauDaGhi(sdt, cauThem)` — MỘT câu cho cả ba màn: "Lệnh này ĐÃ ghi từ lần bấm trước — không ghi thêm. Số dư: …đ. " + câu riêng.
  Số dư đọc LẠI lúc này (`walletsApi.get`), không lấy số trong câu trả lần đầu (có thể đã cũ — ca V1 đổi ví giữa hai lần bấm); đọc hỏng → bỏ vế số dư.
- `client/src/components/ViKhach.jsx` nạp + điều chỉnh: `trung` → ô vàng trong hộp, KHÔNG báo xanh, hộp không đóng (ô PIN tự đóng). Câu riêng:
  nạp = nguyên văn chủ quán "Nếu khách muốn nạp THÊM, bấm Nạp lần nữa."; điều chỉnh = "Nếu cần điều chỉnh THÊM, bấm Xác nhận điều chỉnh lần nữa."
- `client/src/pages/Orders.jsx` đền bù: như trên, câu riêng "Nếu cần đền THÊM, bấm Xác nhận lần nữa." (nút thật của hộp); số dư ví của khách trên đơn.
- "Quầy bỏ mã": `ghiTien` đã `dat(null)` khi 200 (kể cả `trung`) — không đổi code, thêm ca khoá V2 / V4b + đột biến VS-VANG-GIU-MA.
- Bài thử: nhóm [V] (V1–V5) màn THẬT gói esbuild + máy chủ thật. Trên 074376b: 45 đạt · 5 hỏng; trên cây gốc 409597c8: 15 đạt · 31 hỏng; sau vá
  50 đạt · 0 hỏng. Chi tiết `bang_chung_do.txt`.
- Đột biến: ĐỐI CHỨNG XANH 50 đạt · 39 đột biến · BẮT 39 · SỐNG 0 · HỎNG 0 · LẠC 0. Thêm vào bảng "chỗ vá → đột biến":
  | ViKhach.jsx nhánh `trung` → ô vàng | BV-VANG-VI |
  | Orders.jsx nhánh `trung` → ô vàng | BV-VANG-DEN |
  | ô vàng: số dư đọc lại lúc này | VS-VANG-SO-DU-CU · VS-VANG-BO-SO-DU · VS-VANG-DEN-KHONG-SDT |
  | hộp vẫn mở sau ô vàng | VS-VANG-DONG-HOP · VS-VANG-DEN-DONG-HOP |
  | quầy bỏ mã sau `trung` | VS-VANG-GIU-MA |
- Toàn bộ tên đột biến (39): BV-TOPUP · BV-ADJUST · BV-DAMAGES · BV-TRA-TRONG-GD · BV-KHI-TRUNG · VS-KHONG-SO-THAN · VS-KHONG-SO-NGUOI ·
  VS-KHONG-SO-DUONG · VS-LUU-LOI · VS-THAN-THO · BV-DON-MA · VS-HAN-NGUONG · VS-HAN-SO · VS-MAU-RONG · VS-MAU-DAI · VS-MAU-HEP · BV-MAU ·
  VS-GHI-SAU-COMMIT · BV-070-KHOA-CHINH · BV-QUAY-GAN-MA · VS-QUAY-MA-MOI · VS-QUAY-GIU-SAU-THANH-CONG · VS-QUAY-GIU-SAU-400 ·
  VS-QUAY-BO-KHI-MAT-MANG · VS-QUAY-BO-4XX-KHI-CHUA-RO · VS-QUAY-KHONG-BO-DA-DUNG · VS-QUAY-CHUA-RO-SAU-GUI · VS-QUAY-LUU-PIN ·
  VS-QUAY-CHI-BO-NHO · VS-QUAY-TU-GUI-LAI · BV-QUAY-DEN · BV-VANG-VI · BV-VANG-DEN · VS-VANG-SO-DU-CU · VS-VANG-DONG-HOP ·
  VS-VANG-DEN-DONG-HOP · VS-VANG-DEN-KHONG-SDT · VS-VANG-BO-SO-DU · VS-VANG-GIU-MA
- K4: `grep -rn "walletsApi\.\(topup\|adjust\)\|ghiTien(" client/src` → 3 chỗ gọi ghi tiền (ViKhach nạp, ViKhach điều chỉnh, Orders đền) — đủ cả 3.
- Câu 4: đã trả lời (B) — xong.

## Soát độc lập /ra-soat — lần 2 (08.12.2026, agent general-purpose, trọng tâm vòng sửa 2: 2961c18^..1b9b57a4)
KHÔNG ĐẠT — chỉ còn lỗi NHẸ

Nói gọn: phần code của vòng sửa 2 đúng. Ô vàng hiện ra đúng lúc, số dư được đọc lại mới, quầy bỏ mã sau khi máy chủ trả `trung`, và `dist` khớp `src`. Bài thử đỏ trên bản gốc, xanh 50/50 sau vá; mình chạy lặp 18 lần đều xanh, kể cả lúc máy đang chạy `npm test` song song. 39/39 đột biến bị bắt. Hai chỗ chưa đạt: (1) hướng dẫn thử tay A5 trong `ke_hoach.md` còn tả hành vi cũ, và vòng sửa 2 chưa ghi kết quả `npm test` / `--day-du`; (2) bài thử chưa khoá 6 nhánh của ô vàng — mình gỡ từng nhánh ra mà bài vẫn xanh. Không lỗi nào đụng đường tiền ở máy chủ. Theo LUAT §6.5 máy làm luôn vòng sửa, không cần hỏi chủ quán.

LỖI TÌM ĐƯỢC:
1. `viec/CHONG-TRUNG-1/ke_hoach.md:151–154` (mục "A5 — Thử tay") — bước 2 vẫn ghi "bấm Nạp lại (cùng số) → báo 'Đã nạp'". Sau Câu 4 (B), nếu lần 1 đã ghi thì lần bấm lại hiện Ô VÀNG "Lệnh này ĐÃ ghi…", không hiện "Đã nạp" (`ViKhach.jsx:50`). Nút trong hộp cũng tên là "Xác nhận nạp tiền" (`ViKhach.jsx:92`), không phải "Nạp". Chủ quán làm A5 theo hướng dẫn này sẽ tưởng ô vàng là lỗi. Mục "Vòng sửa 2" trong `trang_thai.md` cũng chưa có 1–3 thao tác thử tay cho ô vàng ở cả ba nơi: nạp, điều chỉnh, đền (LUAT §6.4). — K4: đổi hành vi mà không grep tài liệu tìm câu cùng nghĩa.
2. `viec/CHONG-TRUNG-1/trang_thai.md`, mục "Vòng sửa 2" — không có dòng kết quả `npm test` / `--day-du` trên HEAD. Lần ghi cuối là ở vòng 1, trên 65834eff (dòng 116); LUAT §6.3 bắt buộc ghi. Mình đã tự chạy `npm test` trên 1b9b57a4: PASS 206 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có sẵn ở packages.js:196). Mình cũng tự dựng lại client vào thư mục nháp: ra đúng `index-C-VSawC7.js`, khớp `dist`. Nhưng `--day-du` đầy đủ chưa ai chạy cho vòng này. — K6.
3. `cong_cu/thu_CHONGTRUNG1.js` (nhóm [V], dòng 373–479) — 6 đột biến mình tự dựng đều SỐNG (chạy hai lần, cùng kết quả). Script ở `/tmp/claude-0/s/029565176328/scratchpad/dot_them.py`, dùng lại `ban_sao` / `chay` của `dot_bien.py`:
   - S1: bỏ `setDaGhi('')` trong `mo` (`ViKhach.jsx:42`).
   - S4: bỏ `setDaGhiDen('')` trong `openDamageModal` (`Orders.jsx:240`).
   - S1 và S4 là hai chỗ đáng lo nhất. Mất dòng xoá thì mở lại hộp Nạp / Đền sẽ còn câu vàng cũ "ĐÃ ghi — không ghi thêm" cho một lệnh MỚI. Nhân viên có thể tin là đã nạp rồi và không nạp, trong khi khách đã đưa tiền.
   - S5: bỏ dòng xoá ô vàng khi bấm gửi trong `gui` (`ViKhach.jsx:62`).
   - S6: bỏ dòng xoá ô vàng khi bấm gửi trong `submitDamage` (`Orders.jsx:249`). S5 và S6 làm câu vàng cũ nằm cạnh lời báo lỗi của lần bấm sau.
   - S2: bỏ `onDoi?.()` ở nhánh `trung` (`ViKhach.jsx:50`) — bài thử truyền `onDoi: () => {}` (dòng 387) nên không thấy.
   - S3: dùng `w.kha_dung` thay `w.balance` (`api.js:382`) — trong kho thử hai số bằng nhau.
   Code hiện tại đúng ở cả 6 chỗ; chỉ là chưa có khoá. Cách sửa: thêm ca "Hủy → mở lại hộp → KHÔNG có ô vàng" (nạp + đền), ca "ô vàng rồi lần bấm sau lỗi → ô vàng mất", và `onDoi` đếm số lần gọi. — K3 (nhánh vẽ chưa khoá, Bổ sung 11.11 BAO-1a).

NGHI NGỜ:
- Câu nạp: chủ quán chốt nguyên văn "bấm Nạp lần nữa", nhưng nút thật là "Xác nhận nạp tiền". Hai câu kia (điều chỉnh, đền) máy lại dùng tên nút thật — ba màn không đồng nhất. Máy giữ đúng lời chủ quán là đúng luật; chỉ nên báo để chủ quán biết.
- `ke_hoach.md:189–193`: bảng ghi "A (chọn) / B" ngay dưới tiêu đề "Câu 4 — cách B". Hai chữ A/B mang hai nghĩa khác nhau, dễ đọc nhầm là máy chọn ngược ý chủ quán.
- `Orders.jsx:258–261`: khi `trung`, hộp chi tiết đơn bên dưới không tải lại, nên vẫn hiện trạng thái trước lần đền đầu. ViKhach thì có gọi `onDoi`. Nhẹ.
- Ô vàng chép cùng một khối style ở hai nơi (`ViKhach.jsx:75`, `Orders.jsx:923`). `index.css:1030` (`.dg-vi`) gần như cùng kiểu, nhưng `index.css` nằm ngoài Phạm vi.
- Chú thích cũ còn nguyên: `chongTrung.js:9`, `070_chong_trung.js:3`, `backup.js:125` ghi "không SĐT", trong khi băm sha256 không muối của JSON có SĐT + số tiền dò ngược được. Đã có trong Phát hiện, để `/soat-bao-mat` xét.

Trả lời 8 mục:
1. K3: CÓ GIÁ TRỊ, trừ 6 nhánh ở lỗi 3. Trên gốc 074376b: 45 đạt · 5 hỏng (V1–V4b đỏ đúng câu kết luận, V5 là ca K5 xanh trên gốc). Trên cây gốc 409597c8: 15 đạt · 31 hỏng — khớp `bang_chung_do.txt`. Bài không dò marker: dựng màn thật bằng esbuild, `api.js` thật (chỉ bare import bị thay, plugin dòng 528–530), máy chủ + kho thật. Khung chạy hook không xanh oan được: oVang khớp `role=status` + `vang-nhat` + đúng câu; `bao('xong')` ghi lại qua `thongBaoKho` giả. 39/39 đột biến BẮT. Bài chạy lặp 18 lần đều 50/50.
2. K4: `grep "walletsApi\.(topup|adjust)|ghiTien("` → 3 chỗ gọi (`ViKhach.jsx:57`, `ViKhach.jsx:67`, `Orders.jsx:251`), cả 3 đọc `trung` (`ViKhach.jsx:50`, `Orders.jsx:258`). `api.js:497–498` là hàm chết, đã có trong Phát hiện. Chỗ chưa xử lý duy nhất là tài liệu A5 (lỗi 1).
3. K5 — không luồng nào bị chặn oan: nạp bình thường V5; bấm có chủ ý sau ô vàng → mã mới V2, V4b; sau thành công Q3; đơn khách lẻ không SĐT → bỏ vế số dư (`api.js:382`); đọc số dư hỏng → bỏ vế số dư; adjust có PIN: HoiPin đóng ô PIN (`HoiPin.jsx:20`), V3.
4. K1: số dòng trích đều đúng; con số trong `trang_thai.md` (45/5, 15/31, 50/0, 39 đột biến) khớp lần chạy lại. Câu sai là `ke_hoach.md:153` (lỗi 1) và chú thích "không SĐT".
5. Đường tiền: vòng 2 không đụng máy chủ. Máy chủ không tin trường tiền mới nào; trần đền giữ nguyên (`damages.js:208–214`, ca A3b). Số dư ô vàng đọc LẠI từ `GET /wallets/:phone` (`wallets.js:39–52`, trường `balance`). Đọc hỏng thì bỏ vế số dư — không bịa số (§5.8).
6. P1: `index.html` trỏ `index-C-VSawC7.js`; file chứa "Lệnh này ĐÃ ghi" và "Nếu cần đền THÊM…"; dựng lại từ `src` ra đúng tên băm → dist KHỚP.
8. Đơn giản: `cauDaGhi` một câu cho ba màn — tốt. Có thể gọn hơn: tách ô vàng thành thành phần dùng chung; `xong` (`ViKhach.jsx:49–54`) gọi `onDoi` ở cả hai nhánh, có thể gom.

NGHIỆM THU: 4/6 mục có bằng chứng · mục thiếu: A4 (một phần), A5.
- A1: bảng rà + `do_A1.js`. A2: `motLan` + `ghiTien`; X1–X12, Q1–Q10. A3: 3 đường; A3a/A3b. Câu 4 (B): V1–V5, 8 đột biến VANG BẮT.
- A4 thiếu một phần: vòng 2 chưa ghi `npm test` / `--day-du` (lỗi 2); 6 nhánh chưa khoá (lỗi 3); `/soat-bao-mat` và `cong.js chay` chưa tới bước.
- A5: thử tay của chủ quán, hướng dẫn đang sai (lỗi 1).

CHƯA SOÁT ĐƯỢC: `--day-du` đầy đủ · Turso thật · hiển thị thật trên điện thoại · Customers.jsx với `onDoi` thật (đọc code: `Customers.jsx:363` chỉ thay danh sách, ViKhach không bị gỡ — chưa chạy thử).

BÀI HỌC:
- KHOÁ: bài thử thành phần có câu báo tạm (ô vàng / lỗi) phải có ca "đóng rồi mở lại hộp → không còn câu cũ" và "lần bấm sau → câu cũ mất", kèm đột biến gỡ từng dòng xoá trạng thái (khuôn BAO-1a).
- NGUYÊN TẮC (K4): vòng sửa đổi hành vi giao diện → grep `ke_hoach.md` / `trang_thai.md` tìm mọi câu tả hành vi cũ, nhất là hướng dẫn thử tay A5.
- NGUYÊN TẮC (K6): mỗi vòng sửa ghi lại dòng `npm test` / `--day-du` trên HEAD mới.

## Vòng sửa 3 (08.12.2026) — theo soát lần 2 (chỉ lỗi nhẹ, không đụng máy chủ)
- **Lỗi 1 (đã sửa):** `ke_hoach.md` mục "A5 — Thử tay" viết lại theo Câu 4 (B): bấm lại sau mất mạng → ô VÀNG, không "Đã nạp"; tên nút thật
  "Xác nhận nạp tiền"; thêm thử tay cho Điều chỉnh và Đền bù. Nhãn bảng phương án đổi "A/B" → "Ô trong hộp (chọn) / Loại vàng trong kho thông báo"
  (tránh lẫn với "cách B" của chủ quán). grep "Đã nạp" trong ke_hoach.md / trang_thai.md: các câu còn lại tả đúng (lịch sử lỗi hoặc hành vi vẫn đúng).
- **Lỗi 2 (đã sửa):** kết quả bộ kiểm vòng 2 + 3 ghi dưới đây.
- **Lỗi 3 (đã sửa):** bài thử khoá 6 nhánh ô vàng (S1–S6 người soát dựng) — ca mới V6 (Hủy → mở lại hộp Nạp → không câu vàng cũ), V7 (bấm lần sau lỗi → câu
  vàng mất), V8 / V9 (như V6 / V7 ở hộp sự cố), "V1 … onDoi ĐÚNG một lần", V1 số dư phải là SỐ DƯ 7.000 khi khả dụng 5.000 (phiên giữ 2.000). Đột biến
  mới: VS-VANG-CON-KHI-MO-LAI · VS-VANG-CON-KHI-GUI · VS-VANG-DEN-CON-KHI-MO-LAI · VS-VANG-DEN-CON-KHI-GUI · VS-VANG-KHONG-TAI-LAI · VS-VANG-KHA-DUNG.
  Code `client/src/` KHÔNG đổi ở vòng này (6 nhánh vốn đúng, chỉ thiếu khoá).
- Sự cố bài thử: bản đầu V6/V7 làm V5 (ca K5) đỏ OAN trên gốc 074376b — câu trả giả của V7 sót lại khi hộp đã đóng, lọt sang V5. Sửa: dọn F.gia / F.sau
  mỗi lần mở màn (K3: ca "phải KHÔNG bị chặn" phải xanh trên gốc).
- Bài thử: 55 đạt · 0 hỏng; trên 074376b: 46 đạt · 9 hỏng; trên cây gốc 409597c8: 16 đạt · 35 hỏng (`bang_chung_do.txt`).
- Đột biến: ĐỐI CHỨNG XANH 55 đạt · 45 đột biến · BẮT 45 · SỐNG 0 · HỎNG 0 · LẠC 0.
- Bảng "chỗ vá → đột biến" thêm:
  | ViKhach.jsx `mo` / `gui` xoá câu vàng | VS-VANG-CON-KHI-MO-LAI · VS-VANG-CON-KHI-GUI |
  | Orders.jsx `openDamageModal` / `submitDamage` xoá câu vàng | VS-VANG-DEN-CON-KHI-MO-LAI · VS-VANG-DEN-CON-KHI-GUI |
  | ViKhach.jsx nhánh `trung` gọi `onDoi` | VS-VANG-KHONG-TAI-LAI |
  | api.js `cauDaGhi` dùng `balance` (không `kha_dung`) | VS-VANG-KHA-DUNG |
- Toàn bộ tên đột biến (45): BV-TOPUP · BV-ADJUST · BV-DAMAGES · BV-TRA-TRONG-GD · BV-KHI-TRUNG · VS-KHONG-SO-THAN · VS-KHONG-SO-NGUOI ·
  VS-KHONG-SO-DUONG · VS-LUU-LOI · VS-THAN-THO · BV-DON-MA · VS-HAN-NGUONG · VS-HAN-SO · VS-MAU-RONG · VS-MAU-DAI · VS-MAU-HEP · BV-MAU ·
  VS-GHI-SAU-COMMIT · BV-070-KHOA-CHINH · BV-QUAY-GAN-MA · VS-QUAY-MA-MOI · VS-QUAY-GIU-SAU-THANH-CONG · VS-QUAY-GIU-SAU-400 ·
  VS-QUAY-BO-KHI-MAT-MANG · VS-QUAY-BO-4XX-KHI-CHUA-RO · VS-QUAY-KHONG-BO-DA-DUNG · VS-QUAY-CHUA-RO-SAU-GUI · VS-QUAY-LUU-PIN ·
  VS-QUAY-CHI-BO-NHO · VS-QUAY-TU-GUI-LAI · BV-QUAY-DEN · BV-VANG-VI · BV-VANG-DEN · VS-VANG-SO-DU-CU · VS-VANG-DONG-HOP ·
  VS-VANG-DEN-DONG-HOP · VS-VANG-DEN-KHONG-SDT · VS-VANG-BO-SO-DU · VS-VANG-GIU-MA · VS-VANG-CON-KHI-MO-LAI · VS-VANG-CON-KHI-GUI ·
  VS-VANG-DEN-CON-KHI-MO-LAI · VS-VANG-DEN-CON-KHI-GUI · VS-VANG-KHONG-TAI-LAI · VS-VANG-KHA-DUNG
- Bộ kiểm: `npm test -- --day-du` trên cadd2d05 (code vòng 2, kho đã bỏ nông): PASS 210 · FAIL 0 · CẢNH BÁO 1; trên 0f821cc7 (vòng 3): PASS 210 · FAIL 0 ·
  CẢNH BÁO 1 (cảnh báo có sẵn packages.js:196). Lần chạy đầu vòng 2 FAIL 3 = ba bài đọc lịch sử git (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2) vì kho
  NÔNG lại trong phiên mới → `git fetch -q --unshallow` rồi chạy lại xanh.
- Nghi ngờ của soát lần 2 không sửa: câu nạp giữ NGUYÊN VĂN chủ quán "bấm Nạp lần nữa" (nút thật "Xác nhận nạp tiền") — báo chủ quán; hộp chi tiết đơn không
  tải lại khi `trung` — [sửa ở vòng sửa 4 theo soát lần 3: câu cũ "không có gì mới để tải" là SAI — màn chi tiết nạp TRƯỚC lần ghi đầu, lần đầu đã ghi rồi mất câu trả nên màn có thể đang cũ; nhẹ, không đụng tiền — ghi Phát hiện, không sửa code]; style ô vàng chép ở hai file (`index.css` ngoài Phạm vi — Phát hiện).

## Soát độc lập /ra-soat — lần 3 (08.12.2026, agent general-purpose, HEAD fa35ec4f)
KHÔNG ĐẠT. Còn 1 lỗi đụng tiền ví ở phía quầy và vài lỗi nhẹ. Máy chủ không ghi sai ở chỗ nào. Vì lỗi 1 đụng tiền ví nên LUAT §6.5 không cho làm "vòng sửa 4" tại chỗ: phải ghi `## Câu hỏi` cho chủ quán.

Người soát tự chạy lại trên HEAD fa35ec4f: bài thử 55 đạt · 0 hỏng; trên 074376b 46 đạt · 9 hỏng; trên cây gốc 409597c8 16 đạt · 35 hỏng; đột biến đối chứng xanh 55 · 45 · BẮT 45 · SỐNG 0 · HỎNG 0 · LẠC 0; `node kiem_tra_truoc_khi_giao.js --day-du` PASS 210 · FAIL 0 · CẢNH BÁO 1; dựng lại client ra đúng `index-C-VSawC7.js` + `index.html`, `cmp` trùng từng byte với `client/dist`. Mọi con số trong trang_thai.md và bang_chung_do.txt khớp.

LỖI TÌM ĐƯỢC:
1. client/src/utils/api.js:282 + server/utils/chongTrung.js:19,27 + client/src/contexts/AuthContext.jsx:46–56
   — Lệnh ĐÃ ghi mà bị báo nhầm là "mã dùng cho thao tác khác", nhân viên làm theo lời báo thì ví bị cộng hai lần.
   — Ở quầy, 409 KHOA_GUI_DA_DUNG chỉ xảy ra khi ĐỔI NGƯỜI ĐĂNG NHẬP trong cùng tab: vân tay = đường + toàn thân trừ pin (api.js:148), ánh xạ tất định sang `than` máy chủ; cùng vân tay thì cùng thân và cùng đường; chỉ còn `nguoi` là khác được (chongTrung.js:27). logout không xoá sessionStorage `pos_ma_ghi_tien` (AuthContext.jsx:46–56; grep "sessionStorage" client/src chỉ ra api.js:143–150).
   — Diễn biến: A nạp 10.000 → mất câu trả (máy chủ đã ghi, mã ở trạng thái chưa rõ) → B đăng nhập cùng tab, làm lại đúng lệnh đó → cùng mã → máy chủ trả 409 "Mã lượt bấm đã dùng cho thao tác khác — bấm lại" → api.js:282 bỏ mã → B bấm lại → mã MỚI → ghi lần hai. Lẽ ra phải là ô vàng "ĐÃ ghi" của Câu 4.
   — Bằng chứng: ghép hai ca có sẵn, cả hai đang xanh — X7 (thu_CHONGTRUNG1.js:132–135: khác nhân viên → 409) và Q9 (:349–356: chưa rõ gặp KHOA_GUI_DA_DUNG → bỏ mã, lần sau mã mới ghi được). Chưa chạy được một ca liền mạch: người gác chặn file nháp vì có chuỗi JWT_SECRET.
   — K4: chép khuôn khoa_gui nhưng bỏ ý của nó. donApp.js:8 mời "có thể đã có đơn: xem Lịch sử đơn"; chongTrung.js:19 lại mời "bấm lại". Câu 4 (B) chỉ phủ nhánh `trung`, sót nhánh cùng thân khác người.
   — Đụng tiền ví (đường quầy; máy chủ không tự ghi đôi) · không lộ thông tin · trong Phạm vi. Xác suất thấp (đổi tài khoản giữa lúc lệnh chưa rõ).
   — Hai cách sửa, cần chủ quán chọn: (a) cùng đường + cùng thân mà khác người → máy chủ trả `trung`; (b) quầy coi KHOA_GUI_DA_DUNG là "có thể đã ghi" → hiện câu vàng, đổi lời 409.
2. thu_CHONGTRUNG1.js:427 (ca "V1 nạp: ô vàng → tải lại danh sách khách (onDoi) ĐÚNG một lần") — XANH trên gốc 074376b. Tên ca nói "ô vàng → onDoi" nhưng chỉ kiểm `__CT1_DOI === 1`; trên gốc, nhánh xanh "Đã nạp" cũng gọi onDoi một lần. Vẫn bắt được VS-VANG-KHONG-TAI-LAI, nhưng tên một đằng kiểm một nẻo. Nên thêm `m.oVang() === cauV1`. — K3 · nhẹ.
3. viec/CHONG-TRUNG-1/ke_hoach.md:98 — vẫn ghi "**màn ViKhach.jsx không đổi**", sai sau Câu 4 (ViKhach.jsx đổi 15 dòng). Vòng sửa 3 nói đã grep tài liệu nhưng sót câu này. — K1/K4 tài liệu · nhẹ.
4. trang_thai.md (dòng cuối mục Vòng sửa 3) — "hộp chi tiết đơn không tải lại khi `trung` (không có gì mới để tải — lệnh không ghi thêm)" là khẳng định sai: màn chi tiết được nạp TRƯỚC lần ghi đầu; lần đầu đã ghi rồi mất câu trả, nên với màn này vẫn có thay đổi mới. Ảnh hưởng nhỏ (Orders.jsx:258–261). — K1 · nhẹ.

NGHI NGỜ:
- Orders.jsx:259 — với phương án "Chỉ ghi nhận" (DAMAGE_ACTIONS 'none', Orders.jsx:222), câu vàng vẫn nói "Số dư: …đ. Nếu cần đền THÊM…" dù không có khoản đền nào. Lời hơi lệch, không sai tiền.
- chongTrung.js:37 nạp lười `require('../routes/wallets')` — utils gọi ngược vào routes, ngược bố trí LUAT §3. Chạy đúng.
- A1: 8 dòng bảng (#15, 18, 19, 21, 22, 25, 26, 27) chỉ "đọc", không đo — đã nằm trong Phát hiện.
- Trong sessionStorage, khoá là nguyên JSON thân (SĐT, tên, ghi chú); còn qua cả lúc đổi người đăng nhập trong cùng tab (liên quan lỗi 1).
- Bước 070: trên nhánh số 070 còn trống (071–074 đã có từ main); không fetch được nên không biết main hiện có 070 khác chưa (phiếu hẹn chat đánh lại số lúc gộp).

NGHIỆM THU: 5/7 mục có bằng chứng · mục thiếu: A4 (một phần), A5
- A1 có · A2 có (nhưng lỗi 1 hở lời hứa "không ghi thêm" khi đổi người) · A3 có · A4 một phần (/soat-bao-mat, cong.js chay chưa tới bước) · A5 thử tay chủ quán (hướng dẫn ke_hoach.md:151–157 nay đúng code) · Câu 4 (B) có — V1–V9 + 14 đột biến VANG BẮT.

CHƯA SOÁT ĐƯỢC: ca liền mạch cho lỗi 1 · Turso thật · hiển thị thật trên điện thoại + A5 · main hiện tại · /soat-bao-mat và cong.js chay.

BÀI HỌC:
- KHOÁ: ca "mất câu trả → đổi người đăng nhập cùng tab → làm lại đúng lệnh → KHÔNG ghi lần hai (ô vàng hoặc trung)", kèm đột biến đưa lại nhánh 409 → bỏ mã.
- NGUYÊN TẮC (K4): mã chống trùng mà so thêm danh tính người gửi thì "cùng thân, khác người" cũng là ĐÃ GHI, không phải "thao tác khác"; lời báo nhánh đó không được mời "bấm lại" (khuôn donApp.js:8). Trạng thái phía quầy gắn với phiên đăng nhập phải xoá hoặc tách theo người lúc logout.
- NGUYÊN TẮC (K3): ca khoá chống đột biến mà xanh trên gốc thì phải kiểm thêm điều kiện của chính tên ca, để ca đỏ trên gốc.

Mức độ theo LUAT §6.5: lỗi 1 đụng tiền ví ở quầy (không ở máy chủ), không lộ thông tin, trong Phạm vi; lỗi 2–4 nhẹ.

## Phiên chính kiểm lại lỗi 1 (08.12.2026)
- `client/src/contexts/AuthContext.jsx:46–56` `logout`: chỉ `api.setToken(null)`, `setUser(null)`, `setPermissions({})` — KHÔNG xoá `pos_ma_ghi_tien`.
- `server/routes/wallets.js:214`, `:252`: `nguoi = req.user.username` → vào `motLan`; `chongTrung.js:27` khác người → `LOI_MA_DA_DUNG` (409, lời "bấm lại").
- `client/src/utils/api.js:282`: 409 KHOA_GUI_DA_DUNG → bỏ mã (kể cả khi mã đang "chưa rõ") → lần bấm sau mã MỚI → ghi.
→ Lỗi có thật. Đã hết 3 vòng sửa (vòng 1 · vòng 2 Câu 4 · vòng 3) và lỗi đụng tiền ví → KHÔNG tự sửa, ghi Câu 5, DỪNG (skill bước 8, LUAT §6.5).
Lỗi nhẹ 2–4 cũng chưa sửa (gom vào cùng vòng sửa sau khi chủ quán trả lời Câu 5).

## Câu hỏi (sau soát lần 3 — chờ chủ quán)
**Câu 5 — Đổi người đăng nhập giữa chừng có thể làm nạp / điều chỉnh / đền HAI lần (lỗi 1 soát lần 3, đường tiền ví ở quầy).**
Chuyện xảy ra (hiếm): nhân viên A bấm "Xác nhận nạp tiền" 10.000đ → mạng rớt, máy chủ ĐÃ nạp nhưng quầy không biết → A đăng xuất, B đăng nhập TRÊN CÙNG
máy, cùng tab, làm lại ĐÚNG lệnh đó → máy chủ thấy cùng mã nhưng khác người nên báo "Mã lượt bấm đã dùng cho thao tác khác — bấm lại" → B bấm lại →
nạp lần HAI. Đáng lẽ phải hiện ô vàng "ĐÃ ghi" như Câu 4.
- **Cách A (mình đề xuất):** máy chủ coi "cùng thao tác (cùng đường + cùng nội dung), khác người" là ĐÃ GHI → trả như lần bấm lại → quầy hiện đúng ô vàng
  Câu 4 (có số dư). Sửa `server/utils/chongTrung.js` (bỏ so người khi nội dung trùng khớp) + ca thử + đột biến. Người B vốn có quyền xem ví khách nên không
  lộ gì thêm. Đổi ca X7 hiện có (khác nhân viên → 409) thành "khác nhân viên → trùng, không ghi".
- Cách B: giữ máy chủ như cũ; quầy gặp lời 409 này khi lệnh đang "chưa rõ" thì hiện ô vàng "Lệnh này CÓ THỂ đã ghi từ lần bấm trước — xem Lịch sử ví
  trước khi bấm lại." (không có số dư chắc chắn), rồi bỏ mã. Lời 409 máy chủ đổi bỏ chữ "bấm lại".
- Bạn chỉ cần trả lời: "Câu 5: A" (hoặc B). Sau đó máy làm một vòng sửa gồm Câu 5 + 3 lỗi nhẹ (ca onDoi đỏ trên gốc, ke_hoach.md:98, câu sai trong
  trang_thai.md), rồi soát lại, soát bảo mật, chạy cổng.

## Làm tiếp sau Câu 5 — bước 1 đối chiếu bản chụp (08.12.2026)
- Nhánh: viec/CHONG-TRUNG-1 · cây sạch · kho nông → đã `git fetch -q --unshallow` (chỉ tải lịch sử)
- HEAD 5e9465b · FETCH_HEAD 5e9465b → bằng nhau, không kéo
- git log --oneline -3:
  - 5e9465b PHIEU: CHONG-TRUNG-1 — chủ quán chọn Câu 5: A (cùng nội dung khác người = đã ghi)
  - 7357ce8 CHONG-TRUNG-1: soat lan 3 (bao cao) + Cau hoi 5 (doi nguoi dang nhap giua chung) — dung cho chu quan
  - fa35ec4 CHONG-TRUNG-1: trang thai vong sua 3
- Câu 5: đã trả lời (A).

## Vòng sửa 4 (08.12.2026) — Câu 5 cách A + 3 lỗi nhẹ của soát lần 3
- **Lỗi 1 / Câu 5 (đã sửa):** `server/utils/chongTrung.js` `daCo` — bỏ so người: cùng đường + cùng thân (băm) → 200 `trung` + kết quả lần đầu, DÙ khác người
  (đổi người đăng nhập cùng tab). Khác đường / thân → vẫn 409 KHOA_GUI_DA_DUNG. Cột `nguoi` vẫn ghi (người ghi lần đầu), chỉ không dùng để so. Chú thích
  đầu file sửa theo. Quầy KHÔNG đổi: nhánh `trung` đã hiện ô vàng (Câu 4) và bỏ mã → `client/src/`, `client/dist/` không đổi ở vòng này.
- **Lỗi 2 (đã sửa):** ca "V1 nạp: ô vàng → tải lại danh sách khách (onDoi) ĐÚNG một lần" kiểm thêm `m.oVang() === cauV1` → ĐỎ trên 074376b.
- **Lỗi 3 (đã sửa):** `ke_hoach.md` câu "màn ViKhach.jsx không đổi" → ghi rõ sau Câu 4 có đổi. K4 grep cùng nghĩa: thêm 3 câu tả so người (dòng tra mã
  "cùng đường + người + thân", bảng ca X7, đột biến VS-KHONG-SO-NGUOI) — sửa theo Câu 5.
- **Lỗi 4 (đã sửa):** câu sai "không có gì mới để tải" ở mục Vòng sửa 3 → sửa tại chỗ, ghi rõ sửa theo soát lần 3; hộp chi tiết đơn không tải lại khi
  `trung` (Orders.jsx) → Phát hiện (nhẹ, không đụng tiền).
- Bài thử: X7 đổi (khác nhân viên → 200 trung, MỘT dòng, ví 10.000), X7b mới (khác nhân viên + khác số tiền → 409), Q11 mới (quầy: `api.js` THẬT, người A ghi
  rồi mất câu trả → `setToken` người B cùng tab, sessionStorage giữ mã → làm lại đúng lệnh → CÙNG mã, trung, MỘT dòng). Trên 5e9465b: 55 đạt · 2 hỏng
  (X7, Q11); trên 074376b: 45 đạt · 12 hỏng (thêm ca onDoi); trên cây gốc 409597c8: 15 đạt · 38 hỏng; sau vá 57 đạt · 0 hỏng (`bang_chung_do.txt`).
- Đột biến: ĐỐI CHỨNG XANH 57 đạt · 46 đột biến · BẮT 46 · SỐNG 0 · HỎNG 0 · LẠC 0. `VS-KHONG-SO-NGUOI` BỎ (nay chính là bản vá). Bảng "chỗ vá → đột biến" thêm:
  | chongTrung.js không so người (Câu 5 A) | BV-SO-NGUOI (đưa ĐÚNG lỗi cũ trở lại — X7, Q11) |
  | chongTrung.js khác người vẫn so đường + thân | VS-KHAC-NGUOI-BO-SO-THAN (X7b) |
- Toàn bộ tên đột biến (46): BV-TOPUP · BV-ADJUST · BV-DAMAGES · BV-TRA-TRONG-GD · BV-KHI-TRUNG · VS-KHONG-SO-THAN · BV-SO-NGUOI ·
  VS-KHAC-NGUOI-BO-SO-THAN · VS-KHONG-SO-DUONG · VS-LUU-LOI · VS-THAN-THO · BV-DON-MA · VS-HAN-NGUONG · VS-HAN-SO · VS-MAU-RONG · VS-MAU-DAI ·
  VS-MAU-HEP · BV-MAU · VS-GHI-SAU-COMMIT · BV-070-KHOA-CHINH · BV-QUAY-GAN-MA · VS-QUAY-MA-MOI · VS-QUAY-GIU-SAU-THANH-CONG · VS-QUAY-GIU-SAU-400 ·
  VS-QUAY-BO-KHI-MAT-MANG · VS-QUAY-BO-4XX-KHI-CHUA-RO · VS-QUAY-KHONG-BO-DA-DUNG · VS-QUAY-CHUA-RO-SAU-GUI · VS-QUAY-LUU-PIN · VS-QUAY-CHI-BO-NHO ·
  VS-QUAY-TU-GUI-LAI · BV-QUAY-DEN · BV-VANG-VI · BV-VANG-DEN · VS-VANG-SO-DU-CU · VS-VANG-DONG-HOP · VS-VANG-DEN-DONG-HOP · VS-VANG-DEN-KHONG-SDT ·
  VS-VANG-BO-SO-DU · VS-VANG-GIU-MA · VS-VANG-CON-KHI-MO-LAI · VS-VANG-CON-KHI-GUI · VS-VANG-DEN-CON-KHI-MO-LAI · VS-VANG-DEN-CON-KHI-GUI ·
  VS-VANG-KHONG-TAI-LAI · VS-VANG-KHA-DUNG
- K4: `grep -n "nguoi" server/utils/chongTrung.js` → so người chỉ ở `daCo` (đã bỏ); ba đường gọi `motLan` (wallets.js topup / adjust, damages.js) dùng chung
  hàm → cả ba cùng theo Câu 5. Lời 409 "bấm lại" giữ: nay chỉ còn cho mã trùng mà KHÁC nội dung / đường — quầy không gửi được (mã theo vân tay đường + thân).
- K5 (luồng hợp lệ không bị chặn): khác mã → hai dòng (X2) · không mã → như cũ (X3) · cùng người bấm lại → trung (X1) · khác người khác nội dung → 409,
  không ghi (X7b) · sau ô vàng bấm có chủ ý → mã mới (V2).
- Thử tay thêm cho chủ quán (A5, Câu 5): (1) nhân viên A bấm "Xác nhận nạp tiền" 10.000đ, tắt mạng lúc bấm; (2) bật mạng, A đăng xuất, B đăng nhập
  TRÊN CÙNG tab; (3) B mở lại đúng khách, nạp 10.000đ cùng ghi chú → phải hiện ô VÀNG "Lệnh này ĐÃ ghi…", Lịch sử ví chỉ MỘT dòng nạp.

## Phát hiện (thêm, vòng sửa 4 — không sửa)
- `Orders.jsx` nhánh `trung` của đền bù: hộp chi tiết đơn bên dưới không tải lại (màn nạp trước lần ghi đầu → có thể đang cũ). Nhẹ, không đụng tiền.
- `Orders.jsx` phương án "Chỉ ghi nhận" (không đền tiền) mà gặp `trung`: câu vàng vẫn nói "Số dư … Nếu cần đền THÊM" — lời hơi lệch, không sai tiền (soát lần 3).
- `chongTrung.js` nạp lười `require('../routes/wallets')` (utils gọi ngược routes) — chạy đúng, lệch bố trí LUAT §3 (soát lần 3).

## Soát độc lập /ra-soat — lần 4 (08.12.2026, agent general-purpose, vòng sửa 4: 5e9465b..095ce1a2)
ĐẠT — vòng sửa 4 đúng hướng Câu 5 A. Mình không thấy lỗi tiền hay bảo mật nào. Mình tự chạy lại toàn bộ bằng chứng và con số khớp với hồ sơ. Còn 3 lỗi nhẹ, toàn là chuyện ghi chép và một dòng code thừa.

Những gì mình tự chạy lại trên HEAD 095ce1a2:
- `node cong_cu/thu_CHONGTRUNG1.js`: 57 đạt · 0 hỏng.
- Trên bản 5e9465b (trước vòng sửa 4): 55 đạt · 2 hỏng (X7, Q11).
- Trên bản 074376b: 45 đạt · 12 hỏng, có cả ca "V1 … onDoi" với ghi chú "(không ô vàng)". Như vậy ca này nay đỏ trên bản gốc.
- Trên cây gốc 409597c8: 15 đạt · 38 hỏng · tổng 53 ca. X7, X7b, Q11 đều đỏ (X7b: 200 · 3 dòng).
- Đột biến chạy đủ: đối chứng xanh 57 · 46 đột biến · BẮT 46 · SỐNG 0 · HỎNG 0 · LẠC 0.
- `node kiem_tra_truoc_khi_giao.js --day-du`: PASS 210 · FAIL 0 · CẢNH BÁO 1.

ĐẠT
LỖI TÌM ĐƯỢC:
1. viec/CHONG-TRUNG-1/trang_thai.md:326–355 (mục "Vòng sửa 4") — không có dòng kết quả `npm test` / `--day-du` trên HEAD mới. Đây là lỗi lặp lại: soát lần 2 đã bắt đúng lỗi này (trang_thai.md:190) và đã ghi bài học "mỗi vòng sửa ghi lại dòng npm test / --day-du" (trang_thai.md:227). Mình chạy thay thì xanh (PASS 210 · FAIL 0 · CẢNH BÁO 1), nhưng hồ sơ vẫn thiếu dòng này. — K6 — nhẹ.
2. server/utils/chongTrung.js:45 — `const theo = { ma, duong, nguoi, than: bam(than) }` vẫn mang `nguoi`. Nhưng `daCo` (dòng 25) nay chỉ đọc `{ ma, duong, than }`, còn câu INSERT (dòng 54–55) dùng biến `nguoi` riêng. Vậy `theo.nguoi` là code chết (trái LUAT §3 "không để code chết"). Nó chỉ còn để hai đột biến BV-SO-NGUOI và VS-KHAC-NGUOI-BO-SO-THAN (dot_bien.py:35–40) chạy được, vì hai đột biến này thêm lại `nguoi` vào chữ ký `daCo`. Cách gọn: bỏ `nguoi` khỏi `theo`; hai đột biến thì thêm một cặp thay chuỗi `const theo = { ma, duong, than` → `const theo = { ma, duong, nguoi, than`. — đơn giản / K1 nhẹ — nhẹ.
3. viec/CHONG-TRUNG-1/ke_hoach.md:151–157 (mục "A5 — Thử tay") — chưa có bước thử Câu 5 (A đăng xuất, B đăng nhập cùng tab, làm lại đúng lệnh → ô vàng). Bước này chỉ nằm ở trang_thai.md:352–354. Chủ quán làm theo mục A5 của kế hoạch sẽ bỏ sót. — K4 (tài liệu) — nhẹ.

NGHI NGỜ:
- Ca khác người chỉ phủ đường nạp ví (owner → owner: X7, X7b, Q11). Điều chỉnh số dư và đền bù dùng chung `daCo`/`motLan` nên chạy giống nhau. Riêng đường điều chỉnh: người B vẫn phải qua quyền adjust_balance và nhập đúng PIN chủ quán TRƯỚC khi tới `motLan` (wallets.js:228, :248–249), nên cũng không lọt.
- Không có ca nào cho "khác người + khác đường + cùng thân" → phải 409. Hiện vô hại vì code không còn đọc `nguoi`, nhưng nếu sau này ai thêm lại phép so người thì không bài nào chặn.
- Mã "chưa rõ" không có hạn ở quầy (đúng Câu 4: không ngưỡng thời gian), nay áp cả khi khác người. Ví dụ: ca sáng A mất câu trả; ca chiều B nạp THẬT cho cùng khách, cùng số tiền, cùng ghi chú → B thấy ô vàng "ĐÃ ghi" và phải bấm thêm một lần. Ô vàng có nói rõ chuyện này nên không sai tiền. Điểm cũ chưa có ca: tab mở quá HAN_MA_GUI_NGAY = 7 ngày, máy chủ đã dọn mã → gửi lại cùng mã thì ghi mới. Ca này rất hiếm.
- Bảo mật: người B nhận `ket_qua` của người A gồm: nạp/chỉnh là {success, balance, amount|adjusted}, đền là {success, message}. B đã qua cùng cổng quyền với A: topup_balance (wallets.js:199), adjust_balance + PIN, owner/manager (damages.js:152). Số dư B vốn xem được qua GET /:phone/transactions (wallets.js, chỉ cần authenticate). Mã là UUID nằm trong sessionStorage của cùng tab. Mình kết luận không lộ gì thêm và không tạo đường ghi tiền nào mới. Riêng sessionStorage `pos_ma_ghi_tien` vẫn giữ SĐT, tên, ghi chú của lệnh dở qua lúc đổi người đăng nhập (api.js:143–150), mức thấp.
- trang_thai.md:349 viết "quầy không gửi được" mã trùng mà khác thân. Mình kiểm bằng cách đọc code: vân tay = đường + thân trừ pin (api.js:148), và thân máy chủ tính tất định từ thân yêu cầu (wallets.js:215, :253; damages.js:180). Câu này đúng theo suy luận, nhưng không có ca thử chạy.

NGHIỆM THU: 5/7 mục có bằng chứng · mục thiếu: A4 (một phần), A5
- A1 có — ke_hoach.md:18–, bảng rà kèm số đo.
- A2 có — chongTrung.js:25–63 + api.js:271–286; ca X1–X12, Q1–Q11.
- A3 có — wallets.js:216, :254; damages.js:181; ca BV-TOPUP / ADJUST / DAMAGES BẮT.
- A4 một phần — đủ ca: cùng mã (X1), khác mã (X2), thiếu mã (X3), song song (X4), mỗi đường; đột biến 46/46 BẮT; đối soát D1 xanh; npm test / --day-du xanh khi mình chạy nhưng chưa ghi trong trang_thai (lỗi 1). /soat-bao-mat và cong.js chay chưa tới bước — bình thường ở bước này.
- A5 — thử tay của chủ quán, bình thường ở bước này (hướng dẫn Câu 5 thiếu trong ke_hoach, lỗi 3).
- Câu 4 (B) có — V1–V9; ca onDoi nay kiểm cả ô vàng (thu_CHONGTRUNG1.js:426) và đỏ trên 074376b.
- Câu 5 (A) có — chongTrung.js:25–28; X7 (thu_CHONGTRUNG1.js:136), X7b (:139), Q11 (:370–378); BV-SO-NGUOI và VS-KHAC-NGUOI-BO-SO-THAN đều BẮT.
- P1: vòng 4 không đụng client/ (`git diff 5e9465b HEAD --stat` chỉ 6 file: server/utils/chongTrung.js, cong_cu/thu_CHONGTRUNG1.js và hồ sơ viec/CHONG-TRUNG-1/) → dist không cần dựng lại. --day-du (gồm so băm dist) xanh.

CHƯA SOÁT ĐƯỢC: Turso thật (đua khoá chính) · đổi người đăng nhập thật trên trình duyệt / điện thoại — Q11 dựng lại bằng setToken trên một bản module mới, chưa đi qua màn Login và AuthContext.logout thật · /soat-bao-mat · cong.js chay · main hiện tại (chưa fetch).

BÀI HỌC:
- KHOÁ: cổng hoặc người gác kiểm mỗi mục "Vòng sửa N" trong trang_thai.md phải có dòng "PASS … FAIL 0" của --day-du, ghi sau commit code cuối. Lời dặn ở trang_thai.md:227 đã bị bỏ qua lần thứ hai.
- NGUYÊN TẮC (K4 / LUAT §3): bỏ một phép so thì xoá luôn trường chỉ phục vụ phép đó; đột biến tự mang trường của nó vào, không giữ code chết trong mã thật cho đột biến dùng.
- NGUYÊN TẮC (K4 tài liệu): chủ quán chốt thêm một hành vi mới cần thử tay thì ghi bước thử vào mục A5 của ke_hoach.md (nơi chủ quán đọc), không chỉ ở trang_thai.md.

Phiên chính: `npm test -- --day-du` trên 095ce1a2 (cùng code chongTrung.js đã vá, chạy trước khi soát): PASS 210 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có sẵn packages.js:196), thoát 0.

## Vòng sửa nhẹ sau soát lần 4 (08.12.2026) — LUAT §6.5: lần soát cuối chỉ còn lỗi nhẹ → làm luôn, không gọi agent soát nữa
- **Lỗi 1 (đã sửa):** dòng `npm test -- --day-du` của vòng sửa 4 đã ghi ở cuối mục soát lần 4; kết quả trên HEAD cuối ghi ở mục "Kiểm cuối" bên dưới.
- **Lỗi 2 (đã sửa):** `server/utils/chongTrung.js` `theo` bỏ trường `nguoi` thừa (code chết sau Câu 5). Đột biến BV-SO-NGUOI / VS-KHAC-NGUOI-BO-SO-THAN tự mang
  `nguoi` vào `theo` (thêm một cặp thay chuỗi). Hành vi không đổi → không ca mới; bài thử 57 đạt · 0 hỏng; đột biến ĐỐI CHỨNG XANH 57 · 46 đột biến · BẮT 46 ·
  SỐNG 0 · HỎNG 0 · LẠC 0.
- **Lỗi 3 (đã sửa):** `ke_hoach.md` mục "A5 — Thử tay" thêm bước 4 thử Câu 5 (A đăng xuất, B đăng nhập cùng tab, làm lại → ô vàng, một dòng).
- Nghi ngờ soát lần 4 không sửa: "khác người + khác đường + cùng thân → 409" chưa có ca riêng (X6b đã phủ khác đường cùng người; code không còn đọc `nguoi`);
  mã "chưa rõ" ở quầy không hạn, nay áp cả khi khác người (đúng Câu 4: không ngưỡng; ô vàng nói rõ) — ghi để chủ quán biết.
SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật
Lần 1 (08.12.2026, `/soat-bao-mat`, subagent general-purpose chỉ đọc, HEAD fa080182, phần việc `git diff 409597c8 HEAD -- server client/src kiem_tra_truoc_khi_giao.js`).
Số lỗ hổng: trước lọc 0 · sau lọc 0 (bước 2 không tìm được gì → không cần bước 3 lọc báo nhầm).

Báo cáo nguyên văn:

Mình không tìm thấy lỗ hổng bảo mật mới nào do phần CHONG-TRUNG-1 đưa vào. Mình chỉ đọc code; không sửa file nào và không commit.

Phạm vi đã đọc: `git diff 409597c8 HEAD -- server client/src kiem_tra_truoc_khi_giao.js` và toàn bộ `server/utils/chongTrung.js`. Mình không soát `cong_cu/thu_CHONGTRUNG1.js` vì đó là bài thử, và không soát `client/dist` vì đó là bản dựng ra từ `client/src`.

Những gì đã xét, mỗi ý một chỗ:

- **`server/routes/wallets.js:200-224` (nạp ví):** đường này vẫn qua `authenticate` và `checkPermission('topup_balance')`. SĐT và số tiền được chuẩn hoá và kiểm trước khi gọi `motLan`. Số tiền do máy chủ tự `parseInt`, không tin số khác của máy khách. Gửi lại cùng mã chỉ trả `{balance, amount}` của lần đầu và không ghi gì thêm. Người gửi lại phải có cùng quyền và phải biết mã UUID ngẫu nhiên, nên không có lối leo quyền hay lộ dữ liệu.
- **`server/routes/wallets.js:244-262` (điều chỉnh số dư):** PIN chủ quán (`kiemPinChuQuan`) được kiểm ở dòng 248-249, tức là trước `motLan` và trên mọi lượt gọi. Vì vậy gửi lại cùng mã không thể bỏ qua PIN. PIN không nằm trong `than` và không được lưu.
- **`server/routes/damages.js:149-235` (đền bù sự cố):** kiểm vai trò owner/manager, quyền `manage_orders` và kiểm dữ liệu đều chạy trước `motLan`. Trần tiền đền vẫn do máy chủ tính trong giao dịch. Khi gửi lại có mã, các phép kiểm bên trong được bỏ qua, nhưng khi đó cũng không ghi gì, chỉ trả lại câu thông báo của lần đầu.
- **`server/utils/chongTrung.js:43-62` (`motLan`):**
  - Mã bị buộc là chuỗi khớp `/^[A-Za-z0-9_-]{8,64}$/`, nên không lọt kiểu dữ liệu lạ.
  - Mọi câu SQL đều có tham số, không có chỗ chèn câu lệnh (SQL injection).
  - `ket_qua` chỉ là câu trả lời do chính máy chủ tạo, nên `JSON.parse` lúc đọc lại là an toàn.
  - Khác đường hoặc khác thân thì trả 409 `KHOA_GUI_DA_DUNG`, không trả nhầm kết quả của lệnh khác.
  - Lần ghi lỗi (`huy`) thì rollback và không lưu mã.
  - Cho phép khác người đăng nhập nhận lại kết quả lần đầu là quyết định của chủ quán (Câu 5 A). Người đó vẫn phải qua `checkPermission` của route và phải biết UUID, nên không lộ gì đáng kể.
- **`server/utils/chongTrung.js:29-31` (`donMaCu`):** câu xoá mã cũ dùng tham số và `strftime`, không có chỗ chèn câu lệnh.
- **`server/nang_cap/070_chong_trung.js`:** chỉ thêm bảng mới. Bảng chỉ lưu băm sha256 của thân, không lưu SĐT hay PIN dạng thường.
- **`server/routes/backup.js:125`:** thêm bảng `pos_chong_trung` vào bản sao lưu. Bảng chỉ có băm và kết quả (số dư, câu thông báo) vốn đã có trong các bảng ví, nên không lộ thêm gì.
- **`server/utils/giuCho.js:22,46`:** chỉ chuyển `MAU_MA_GUI` về một chỗ dùng chung. Mẫu không đổi, hành vi không đổi.
- **`client/src/utils/api.js` (`ghiTien`, `vanTay`, `cauDaGhi`):** `vanTay` bỏ `pin` ở mọi tầng trước khi lưu vào sessionStorage, nên PIN không bị lưu. Mã sinh bằng `crypto.randomUUID`. `cauDaGhi` đọc số dư qua API có xác thực.
- **`client/src/components/ViKhach.jsx` và `client/src/pages/Orders.jsx`:** chỉ hiển thị chữ qua React (`{daGhi}`, `{daGhiDen}`), không dùng `dangerouslySetInnerHTML`, nên không có lỗ chèn mã vào trang (XSS). `Orders.jsx` bỏ một chỗ `fetch` trực tiếp và chuyển sang `api.ghiTien`.
- **`kiem_tra_truoc_khi_giao.js:563`:** chỉ thêm một bài thử vào bộ kiểm, không đụng phép kiểm nào khác.

(Phiên chính ghi thêm: điều đã ghi ở Phát hiện — băm sha256 không muối của thân có SĐT + số tiền dò ngược được nếu ai đọc được CSDL / bản sao lưu — thuộc loại trừ "dữ liệu lưu trên đĩa" của lời nhắc; người soát không nêu thành lỗ hổng.)

SOÁT BẢO MẬT: ĐẠT

## Bài học (vòng sửa 4 + vòng sửa nhẹ, 08.12.2026)
Sự cố gom lại: (a) soát lần 3 bắt lỗi tiền "đổi người đăng nhập giữa chừng → ghi hai lần" — phải dừng hỏi chủ quán (Câu 5); (b) ca onDoi xanh trên gốc (tên
ca nói một đằng, kiểm một nẻo); (c) tài liệu còn câu tả hành vi cũ (ke_hoach.md:98) và câu khẳng định sai trong trang_thai.md; (d) soát lần 4: vòng sửa
thiếu dòng `--day-du` LẦN THỨ HAI, code chết `theo.nguoi`, hướng dẫn thử tay chỉ ở trang_thai.md; (e) người gác chặn 3 lệnh: [B-CD-VITRI] `cd … &&
cp … && python3 - <<EOF` (cd giữa lệnh + heredoc), [B-PHANTICH] `python3 file && cd … && grep` (lệnh chạy script phải đứng một mình), [B-CHUONGTRINH]
`until … sleep` (chờ nền) → làm lại bằng file script riêng trong nháp + chờ thông báo nền.

- **KHOÁ** (ngoài Phạm vi — đề xuất, máy không tự làm): `tu_chay/cong.js` thêm phép: mỗi mục `## Vòng sửa N` trong `viec/<MÃ>/trang_thai.md` phải có
  một dòng `PASS <n> · FAIL 0` (kết quả `--day-du`) nằm sau mục đó. Ca đỏ: trang_thai.md của CHONG-TRUNG-1 ở commit 095ce1a2 (Vòng sửa 4 không có dòng
  PASS) → đỏ; ở 22127bf9 → xanh. Lý do KHOÁ: lời dặn (soát lần 2, trang_thai.md "mỗi vòng sửa ghi lại dòng npm test / --day-du") bị bỏ qua lần hai.
- **NGUYÊN TẮC** (K4 — đề xuất thêm vào `KHUON_LOI.md`, ngoài Phạm vi): "Mã chống trùng mà so thêm danh tính người gửi: cùng đường + cùng thân, khác
  người cũng là ĐÃ GHI, không phải 'thao tác khác'; lời báo nhánh trùng không được mời 'bấm lại'. Bỏ một phép so thì xoá luôn trường chỉ phục vụ phép
  đó — đột biến tự mang trường vào. Đã gây: CHONG-TRUNG-1 soát lần 3 (đổi người đăng nhập cùng tab → nạp hai lần), soát lần 4 (`theo.nguoi` chết)."
- **NGUYÊN TẮC** (K4 tài liệu — đề xuất gộp vào dòng K4 "Sửa / phủ định một câu tài liệu → grep CẢ FILE" của `KHUON_LOI.md`, không mở mục mới để giữ trần):
  "chủ quán chốt thêm hành vi cần thử tay → bước thử ghi vào mục A5 của `ke_hoach.md` (nơi chủ quán đọc), không chỉ ở `trang_thai.md`." Đã gây: soát lần 2
  (A5 tả hành vi cũ), soát lần 4 (thiếu bước Câu 5).
- **BỎ** — ca khoá đột biến xanh trên gốc vì chỉ kiểm một vế (onDoi): đã có trong K3 ("tên ca nói một đằng, máy kiểm một nẻo") — không thêm lời dặn mới.
- Dọn: không đề xuất xoá lời dặn nào lần này.

## Báo cáo 7 mục (vòng sửa 4 + vòng sửa nhẹ)
```
VIỆC:        CHONG-TRUNG-1 — Mã chống bấm hai lần cho mọi lệnh GHI TIỀN ở quầy (vòng sửa 4: Câu 5 cách A + lỗi nhẹ soát lần 3 và 4)
ĐÃ SỬA:      server/utils/chongTrung.js:24–29 — daCo bỏ so người: cùng đường + thân, khác người → 200 trung (Câu 5 A); :45 theo bỏ trường nguoi thừa;
             chú thích đầu file :4–6 sửa theo. Client KHÔNG đổi (nhánh trung → ô vàng có từ Câu 4) → client/dist không đổi.
             cong_cu/thu_CHONGTRUNG1.js — X7 đổi, X7b, Q11 mới, ca "V1 … onDoi" kiểm thêm ô vàng. dot_bien.py — BV-SO-NGUOI, VS-KHAC-NGUOI-BO-SO-THAN
             (bỏ VS-KHONG-SO-NGUOI). ke_hoach.md — câu "ViKhach.jsx không đổi", 3 câu so người, A5 bước 4 (Câu 5). trang_thai.md — câu sai "không có gì mới để tải".
BÀI THỬ:     chạy trên bản chưa vá 5e9465b → ĐỎ ở X7 (200 · 409 KHOA_GUI_DA_DUNG), Q11 (KHOA_GUI_DA_DUNG, mã cũ) — 55 đạt · 2 hỏng; trên 074376b ĐỎ thêm ca
             onDoi "(không ô vàng)" — 45 · 12; cây gốc 409597c8 15 · 38; sau vá → XANH 57 đạt · 0 hỏng. Đột biến ĐỐI CHỨNG XANH 57 · 46 · BẮT 46 · SỐNG 0.
ĐÃ RÀ K4:    grep "nguoi" server/utils/chongTrung.js → so người chỉ ở daCo (đã bỏ) + theo (đã bỏ); INSERT vẫn ghi cột nguoi (người ghi lần đầu).
             grep "motLan" server/routes → 3 chỗ gọi (wallets.js topup / adjust, damages.js) cùng hàm → cả ba theo Câu 5. grep tài liệu "người + thân /
             khác nhân viên" trong ke_hoach.md → 3 câu, đã sửa hết.
CHƯA KIỂM:   Turso thật (đua khoá chính, BEGIN bận); đổi người đăng nhập THẬT qua màn Login + AuthContext.logout (Q11 dựng bằng setToken trên module
             mới); hiển thị thật trên điện thoại + thử tay A5 (chủ quán); main hiện tại (chưa fetch main — phiếu hẹn chat đánh lại số bước 070 lúc gộp);
             ca riêng "khác người + khác đường + cùng thân → 409" (code không còn đọc nguoi; X6b phủ khác đường cùng người).
GIT:         xem dòng git log --oneline -2 ở mục "Kiểm cuối"
BÀI HỌC:     KHOÁ 1 · NGUYÊN TẮC 2 · BỎ 1 — chi tiết ở ## Bài học
```

Nghiệm thu — đếm đủ:
- A1 có — bảng rà ke_hoach.md mục A1 + `viec/CHONG-TRUNG-1/do_A1.js` (8 dòng chỉ "đọc" — đã ghi Phát hiện).
- A2 có — `server/utils/chongTrung.js` motLan + `client/src/utils/api.js` ghiTien; ca X1–X12, X6b, X7b, Q1–Q11.
- A3 có — wallets.js topup / adjust, damages.js qua motLan; ca BV-TOPUP / BV-ADJUST / BV-DAMAGES BẮT; để sau: thu nợ một phần + POST /orders thẳng (Câu 3).
- A4 có — cùng mã (X1), khác mã (X2), thiếu mã (X3), song song (X4) cho mỗi đường; đối soát [DS]; đột biến 46/46; `--day-du`, `/ra-soat` lần 4 ĐẠT,
  `/soat-bao-mat` ĐẠT, `cong.js chay` — mục "Kiểm cuối".
- A5 thử tay của chủ quán — hướng dẫn ke_hoach.md mục "A5 — Thử tay" (bước 1–4); máy không làm được.
- Câu 4 (B) có — V1–V9, 14 đột biến VANG. Câu 5 (A) có — X7, X7b, Q11; BV-SO-NGUOI, VS-KHAC-NGUOI-BO-SO-THAN BẮT.

## Kiểm cuối (08.12.2026)
- `npm test -- --day-du` trên 22127bf9 (code giống HEAD — commit sau chỉ đổi trang_thai.md): PASS 210 · FAIL 0 · CẢNH BÁO 1 (có sẵn packages.js:196), thoát 0.
- `node tu_chay/cong.js chay . f17fa62e HEAD viec/CHONG-TRUNG-1` trên 5931f1d5, cây sạch:
  · CẢNH BÁO A16: `cong_cu/thu_CHONGTRUNG1.js` chạy trên gốc in 53 ca ≠ 57 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
  ✓ CỔNG CHẠY ĐẠT
  (Cảnh báo A16 đúng như bằng chứng: trên cây gốc nhóm [S] ném lỗi "no such table: pos_chong_trung" → một dòng ✗ thay cho 5 ca của nhóm, nên 53 ≠ 57.)
- GIT (git log --oneline -2):
  5931f1d5 CHONG-TRUNG-1: bai hoc + bao cao 7 muc (vong sua 4)
  22127bf9 CHONG-TRUNG-1: soat bao mat (DAT, 0 lo hong) + vong sua nhe sau soat lan 4
HEAD ĐÃ KIỂM: 5931f1d5

## Chat POS bàn 49 — ghép main 0510d94e + gộp
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 8f5495b1
