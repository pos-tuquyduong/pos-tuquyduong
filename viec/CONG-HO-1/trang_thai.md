# CONG-HO-1 — trạng thái

## Đối chiếu bản chụp (bước 1, lượt làm tiếp 26.12)
- Nhánh: `viec/CONG-HO-1`; cây sạch.
- HEAD `c834526` · FETCH_HEAD `c834526`: bằng nhau, không kéo.
```
c834526 PHIEU: CONG-HO-1 — chủ quán duyệt kế hoạch 26.12, Tingee hai tài khoản, xác nhận tay giữ nguyên
33c40df CONG-HO-1: kế hoạch + trạng thái (chờ duyệt kế hoạch)
3a48242 PHIEU: CONG-HO-1 — mỗi hộ kinh doanh một tài khoản nhận chuyển khoản Tingee riêng (chủ quán chốt 26.12)
```
- Lượt trước (lập kế hoạch): HEAD = FETCH_HEAD = `3a48242`.
- Kho mở dạng nông: `--day-du` đỏ 3 bài vì không thấy commit cũ (`bad revision cbbb809`: thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2).
  Đã chạy `git fetch -q --unshallow origin viec/CONG-HO-1`, chỉ tải thêm lịch sử. Chạy lại riêng ba bài: BH2 100/0 · SAOLUUDEM1 40/0 · NDAPI1 90/0.

## Tiến độ
- Bước 3: chủ quán duyệt kế hoạch 26.12 (mục cuối `phieu.md` thắng `ke_hoach.md`).
- Bước 4: bài thử `cong_cu/thu_CONGHO1.js` viết trước. Trên gốc: 12 đạt · 36 hỏng. Bằng chứng ở `bang_chung_do.txt`.
- Bước 5: sửa code xong, bài thử 50 đạt · 0 hỏng.
- Bước 6: build `client/dist`; `npm test -- --day-du` (kết quả ở mục Kiểm). Ảnh 390 + 1024 px đã chụp.
- Bước 7: đã commit từng file.
- Bước 8: `/ra-soat` vòng 1 KHÔNG ĐẠT (báo cáo ở mục Soát độc lập) → vòng sửa 1 (commit 10b9776c), bài thử 53 ca.

## Chủ quán đã trả lời (mục cuối phieu.md, 26.12)
- Câu 1 cũ (xác nhận tay phiên hộ 2): **giữ nguyên**, không sửa `ManQr.jsx`.
- Câu 2 cũ (duyệt kế hoạch): **đã duyệt**. Tingee có hai tài khoản; giữ cả hai kiểu: khoá riêng mỗi hộ, hoặc chung khoá khác số.

## Người gác chặn
- Lượt lập kế hoạch: `git ls-remote` (GIT-LENH) và `gh api` (B-CHUONGTRINH) bị chặn khi định xem nhánh / PR song song (LUAT §9.3).
  Vì vậy không xem được; ghi ở CHƯA KIỂM.
- Lượt này:
  - Lệnh nối `node --check … && git add … && git commit` bị chặn (B-PHANTICH). Đã tách thành từng lệnh.
  - Vòng `for` với `cp` bị chặn (B-CD-VITRI). Đã chép cây gốc bằng `git archive`.
  - Chạy bài thử có chữ SECRET khi chưa commit bị chặn (B-BIMAT-CHU). Đã commit trước rồi mới chạy.
  - Công cụ trí nhớ (`memory_list`) bị chặn (CC-LA). Không dùng.

## Đã sửa
| File | Sửa gì |
|---|---|
| `server/utils/tingee.js` | Biến theo hộ: hộ 1 `TINGEE_*` (như cũ), hộ n ≥ 2 `TINGEE_HO<n>_*`. Có `cacHo()` (quét biến), `loiCauHinh(ho)` → `chua_cai` / `trung_so`, `trungVoi`. `taoQr({…, ho})` trỏ số của hộ. `kiemBao` thử khoá mọi hộ, trả `{cach, hoKy}`. `docBao(b, hoKy)` nhận hộ bằng khoá ký + số nhận (hộ 1 chỉ so VA như cũ; hộ ≥ 2 so VA, VA rỗng thì so `accountNumber`). Khoá chống trùng: hộ 1 `tingee:<mã>` (như cũ), hộ n `tingee:ho<n>:<mã>` |
| `server/utils/congQr.js` | `loiCongQr(ho)` + `coCongQr(ho)`: một hàm cho biết hộ nào có cổng. payOS / SePay chỉ hộ 1 |
| `server/ho/duLieu.js` | `tenHo(ds, id)`: tên hộ, rỗng thì "hộ n" |
| `server/utils/giuCho.js` | NT4 theo `coCongQr(ho)`; lời 503 nêu tên hộ; `taoQr` truyền hộ của phiên |
| `server/routes/thanh-toan.js` | Webhook dùng `hoKy`. `xuLyTienVe` có một vế chặn chung cho mọi cổng: hộ của tiền ≠ hộ của phiên → `chua_khop` "tiền vào tài khoản khác (tài khoản của A, phiên của B)" |
| `server/routes/settings.js` | GET `/settings`: `cong_qr` giữ `ten`, `da_cai`; quán ≥ 2 hộ đang dùng thì thêm `cac_ho` (id, tên, đã cài, lỗi, trùng với). Không có số tài khoản |
| `client/src/pages/CaiDat/CongQr.jsx` + `client/dist` | Dòng Cổng QR vẽ từng hộ: "Tứ Quý Đường ✓ · Sami 15: chưa cài ✗" (hoặc "trùng số tài khoản với …"). Một hộ thì vẽ như cũ |
| `kiem_tra_truoc_khi_giao.js` | THÊM một dòng chạy `cong_cu/thu_CONGHO1.js` (MT_SACH) |
| `cong_cu/thu_CONGHO1.js` | Bài thử mới, 50 ca |
| `viec/CONG-HO-1/HUONG_DAN_CAI.md` | Hướng dẫn chủ quán cài tài khoản hộ 2 trên Render, lời thường, không có số tài khoản |

Số dòng code (không kể bài thử): khoảng 114 dòng thêm, 42 dòng bỏ, 7 file. Ngân sách của phiếu là ~500 dòng.

## Ảnh hưởng (LUAT §9)
- **ĐỔI:**
  - QR của phiên hộ ≥ 2 trỏ tài khoản của hộ đó. Trước đây quầy chặn 503 với mọi hộ ≠ 1.
  - Webhook Tingee nhận khoá ký của mọi hộ.
  - Tiền vào nhầm tài khoản hộ → `chua_khop`, Đối soát xếp vào CẦN XEM.
  - Lời 503 nêu tên hộ.
  - GET `/settings` có thêm `cac_ho` khi quán có từ 2 hộ đang dùng.
  - Dòng Cổng QR ở Cài đặt hiện từng hộ.
- **GIỮ NGUYÊN** (mỗi điều một ca "phải KHÔNG đổi"):
  - Hộ 1: tên biến `TINGEE_*`, khoá chống trùng `tingee:<mã>`, chỉ so VA, câu 503 cũ. Ca N1 hộ 1, K5a, N8 hộ 1, N18 hộ 1.
  - Quán một hộ: `cong_qr` y cũ, không có `cac_ho`. Ca N16, đột biến VS-CAC-HO-MOT-HO.
  - payOS / SePay chạy như cũ, chỉ hộ 1. Ca N15, đột biến BV-SEPAY-HO1.
  - `CONG_QR` giữ nguyên. Không đổi `/api/kh`, không đổi bảng hay cột (`ho_id` của phiên đã có sẵn).
  - Xác nhận tay giữ nguyên (không đi qua `xuLyTienVe`). Không sửa `ManQr.jsx`.
  - Không ghi KHOÁ ký (SECRET_TOKEN) hay Client ID vào CSDL, log hay câu trả lời: ca X1, X2 (dò mọi bảng, dò đúng hai giá trị khoá + Client ID của hai hộ —
    `thu_CONGHO1.js` mảng `bi`), đột biến VS-LO-KHOA-NHAT-KY. Dòng Cổng QR ở Cài đặt không có số tài khoản: ca M1, M2, đột biến VS-LO-SO-TK.
  - SỐ TÀI KHOẢN thì CÓ nằm ở chỗ khác, như từ TINGEE-1 (việc này không đổi): QR và câu trả lời tạo phiên (theo thiết kế), `du_lieu` của dòng báo
    (bản tin gốc Tingee, `thanh-toan.js` ghi `t.duLieu`), lý do `chua_khop` "tiền vào tài khoản khác <số nhận>" (Đối soát hiện ra). Xem Phát hiện.
- **Nơi đọc cùng thứ, đã rà bằng grep:**
  - `tingee.` / `congQr` / `coCongQr`: chỉ `giuCho.js`, `thanh-toan.js`, `settings.js`, `congQr.js`.
  - `hoCuaPhien` có sẵn ở `thanh-toan.js`.
  - Đối soát đọc `ket_qua = 'chua_khop'` có sẵn. Ca N4 "CẦN XEM".
  - Nạp tay ở quầy (`wallets.js`) ngoài luồng phiên QR, không đổi.

## Chỗ vá → đột biến (`viec/CONG-HO-1/dot_bien.py`)
| Chỗ vá | Đột biến |
|---|---|
| `thanh-toan.js` vế chặn lẫn hộ | BV-VE-HO · VS-VE-HO-THEO-GIO · BV-SEPAY-HO1 · VS-VE-HO-BO-SDT (soát v1) |
| `ho/duLieu.js` `tenHo` | VS-TEN-HO |
| `tingee.js` `kiemBao` khoá mọi hộ | VS-KHOA-MOT · BV-GOP-KHOA-CHUNG · VS-LO-KHOA-NHAT-KY |
| `tingee.js` `docBao` nhận hộ | BV-HO-KY · VS-HO1-SO-GOC · BV-HO2-SO-GOC · VS-HO2-GOC-THANG-VA · VS-KHOP-BO-DU-BIEN (soát v1) |
| `tingee.js` khoá chống trùng theo hộ | VS-KHOA-TRUNG-CU · VS-KHOA-MAC-DINH-HO1 |
| `tingee.js` trùng số / quét biến hộ | BV-TRUNG-SO · VS-HO-KHONG-QUET-BIEN |
| `giuCho.js` QR theo hộ + NT4 (một phép chặn cổng) | BV-QR-HO · BV-NT4 · BV-503-TEN · VS-HAI-PHEP-CONG (soát v1) |
| `congQr.js` `loiCongQr` | VS-NT4-LO |
| `settings.js` `cac_ho` | BV-CAC-HO · VS-CAC-HO-MOT-HO · VS-LO-SO-TK |
| `CongQr.jsx` vẽ từng hộ | BV-VE-JSX · VS-JSX-TRUNG |
| `kiem_tra_truoc_khi_giao.js` | BV-BO-KIEM-CHAY-BAI |
| `HUONG_DAN_CAI.md` | VS-HUONG-DAN-DAN-CHAT |

Kết quả `python3 viec/CONG-HO-1/dot_bien.py` trước soát: đối chứng XANH (50/0) · TỔNG 26 · BẮT 26 · SỐNG 0 · HỎNG 0 · LẠC 0.
Sau vòng sửa 1: ba đột biến mới chạy riêng, đối chứng XANH (53/0) · TỔNG 3 · BẮT 3 (N22, N20, N21). Cả bộ chạy lại: xem mục Kiểm.

## Ảnh để chủ quán chốt
`viec/CONG-HO-1/anh/` (chụp màn thật `/quan-ly`, script `chup.js`, 5 đạt · 0 hỏng, không tràn ngang, không lỗi JS):
- `sami_chua_cai_390.png`, `sami_chua_cai_1024.png`: Tứ Quý Đường đã cài ✓, Sami 15 chưa cài ✗.
- `hai_ho_da_cai_390.png`, `hai_ho_da_cai_1024.png`: hai hộ đều ✓.
- Ở 390 px, dấu ✗ rơi xuống dòng sau: chấp nhận, không tràn ngang.

Thử tay trên điện thoại, sau khi cài biến cho hộ 2 theo `HUONG_DAN_CAI.md`:
1. Mở Cài đặt, xem dòng Cổng QR: hai hộ đều có dấu ✓, không thấy số tài khoản nào.
2. Ngoài giờ bán, chuyển sang giờ của Sami 15, bán một món 2.000đ bằng QR. QR phải ghi tên tài khoản Sami. Chuyển 2.000đ, đơn tự chốt.
3. Thử lại với hộ Tứ Quý Đường: vẫn như hôm nay.

## Phát hiện
- `viec/TINGEE-1/dot_bien.py` neo vào chuỗi cũ của `tingee.js` (`cauHinh`, `kiemBao`, `docBao`). Nay các neo đó LẠC. Đây là bộ đột biến của việc đã xong, không ai chạy lại.
  Nếu cần chạy lại thì phải sửa neo; ngoài Phạm vi nên chưa sửa.
- Không xem được nhánh `viec/*` và PR đang mở (người gác chặn `git ls-remote` / `gh api`). Chat ghép kiểm xung đột với `server/utils/tingee.js`, `thanh-toan.js`, `giuCho.js`, `settings.js`.
- Số tài khoản nhận (VA) nằm trong lý do `chua_khop` "tiền vào tài khoản khác <số>", và Đối soát hiện lý do đó. Có từ TINGEE-1 (06.11). Việc này thêm vài trường hợp
  ghi số đó (hộ 2 cài thiếu biến; tin ký khoá hộ 2 ghi số hộ 1). Phiếu chỉ cấm số tài khoản ở dòng Cổng QR, nên mình không đổi. Nếu bạn muốn Đối soát cũng giấu
  số thì mở việc riêng.
- Chế độ chung khoá: nếu dán nhầm số tài khoản GỐC của hộ 1 vào `TINGEE_HO2_SO_TK` (hộ 1 đang dùng số VA), máy không báo trùng, vì nó chỉ so `SO_TK` với nhau và
  không biết số gốc của hộ 1. Khi đó khách chuyển thẳng vào số gốc với nội dung phiên hộ 2 thì sẽ chốt cho hộ 2. Chỉ xảy ra khi cài nhầm; `HUONG_DAN_CAI.md` dặn dán
  số của tài khoản hộ 2. Chưa có phép chặn.
- Đối soát chưa tách tổng tiền Tingee theo hộ (LUAT §5). Dòng hộ 2 có khoá `tingee:ho2:…` vẫn vào phép so Tingee chung (`doiSoat.js` `LIKE 'tingee:%'`); dòng lẫn hộ
  vào CẦN XEM. Muốn có tổng riêng từng hộ thì mở việc sau.
- `GET /settings` đọc thêm danh sách hộ (`dsHo`) mỗi lần gọi (người soát v1 gợi ý lấy tên hộ 1 từ `settingsObj` cho gọn). Chưa đo trên Turso, chưa đổi.
- Kho mở dạng nông làm 3 bài (BH2, SAOLUUDEM1, NDAPI1) đỏ oan ở `--day-du` cho tới khi unshallow.

## Kiểm
- Trước soát (HEAD a1c7577d, sau unshallow): `npm test -- --day-du` → `ĐẾM (không đoán):  PASS 260  ·  FAIL 0  ·  CẢNH BÁO 2`.
- `node tu_chay/cong.js tinh . 3a48242^ HEAD viec/CONG-HO-1` (HEAD f7acbf23): chỉ đỏ hai dòng chờ bước sau: `✗ [A20]` (chưa soát bảo mật) và `✗ [A19]` (chưa ghi HEAD ĐÃ KIỂM).
- Vòng sửa 1 (10b9776c):
  - `thu_CONGHO1.js` 53 đạt · 0 hỏng; trên gốc 12 · 39.
  - Bài cũ đụng phép chặn 503 vẫn xanh: TINGEE1 75/0 · P3 102/0 · SEPAY1 78/0 · DONVI1a 69/0.
  - `python3 viec/CONG-HO-1/dot_bien.py` (cả bộ): đối chứng XANH 53/0 · TỔNG 29 · BẮT 29 · SỐNG 0 · HỎNG 0 · LẠC 0.

## Soát độc lập — vòng 1 (agent độc lập, nguyên văn)
```
KHÔNG ĐẠT

Lời thường: nhìn chung việc làm chắc. Bài thử thật sự đỏ trên code gốc, 50/50 xanh sau khi vá, bài cũ `thu_TINGEE1.js` vẫn 75/0 và `thu_DONVI1a.js` 69/0 (mình tự chạy). Còn 1 lỗi trong code: hộ 1 thiếu cấu hình Tingee thì hộ 2 cũng bị chặn QR, dù hộ 2 đã cài đủ. Thêm 2 vế kiểm chưa có bài thử khoá: mình tự cài đột biến cho mỗi vế, bài vẫn xanh. Hồ sơ cũng có câu khẳng định sai so với code, và thiếu kết quả `--day-du` / `cong.js`.

LỖI TÌM ĐƯỢC:
1. `server/utils/giuCho.js:79-80` — khuôn K4 + K5. Chỗ này còn phép chặn cũ `if (cach === 'payos' && !cong?.daCauHinh())`, chạy TRƯỚC NT4 mới ở dòng 112 (`!coCongQr(ho)`). Với Tingee, `cong.daCauHinh()` lấy hộ mặc định = 1 (`tingee.js` `daCauHinh = (ho = 1)`).
   - Hậu quả: hộ 1 thiếu hoặc sai một biến (vd `TINGEE_MOI_TRUONG` gõ nhầm) mà hộ 2 đã cài đủ → phiên của hộ 2 (cả quầy lẫn App) bị 503 với câu "Chưa cài cổng QR chuyển khoản — dùng QR tĩnh của quán". Trong khi đó webhook vẫn nhận khoá hộ 2 (kiemBao bỏ qua khoá rỗng).
   - Thành ra có hai vị từ cho cùng câu hỏi "hộ này có cổng chưa", trái với phiếu ("Một hàm coCongQr(ho)") và với chú thích `congQr.js:20` ("MỘT hàm…").
   - Bài thử không có ca "hộ 1 chưa cài, hộ 2 đủ → hộ 2 ra QR". K5a (`thu_CONGHO1.js:204-208`) chỉ khoá câu cũ cho hộ 1.
   - Sửa gọn: bỏ dòng 80 (chỉ giữ chặn khi `!cong`), để `coCongQr(ho)` ở dòng 112 làm phép duy nhất. Lời 503 chọn theo hộ: `ho === 1` → câu cũ, hộ khác → câu nêu tên hộ.
2. `server/utils/tingee.js` (docBao, `khopSo`: vế `daCauHinh(h) && …`) — khuôn K3 (VI-ME-1: mỗi vế chặn ở máy chủ phải có đột biến). Đột biến bỏ vế này: SỐNG, bài vẫn 50/0. Không có ca webhook nào chạy khi hộ 2 cài thiếu biến.
   - Vế này còn có thể chặn oan: phiên hộ 2 tạo lúc đã cài đủ, sau đó một biến bị sửa hỏng, tiền thật vào tài khoản hộ 2 → thành `chua_khop` thay vì chốt.
   - Hướng xử lý: hoặc thêm ca khoá, hoặc bỏ vế (vì `trung_so` đã có `hoKy` + thứ tự `find` lo).
3. `server/routes/thanh-toan.js:215-221` (vế chặn lẫn hộ) — khuôn K3. Chú thích ghi "trước mọi nhánh chốt / chốt muộn / vào ví / hoàn hết hàng". Vị trí code hiện đúng, nhưng không ca nào khoá các nhánh có SĐT (App, vào ví).
   - Đột biến `if (hoTien !== hoPhien && !(p.phone))`: SỐNG, bài 50/0. N4 chỉ dùng phiên không SĐT.
   - Thiếu ca: "đơn App hộ 2 đã huỷ, tiền vào tài khoản hộ 1 → chua_khop tài khoản khác, KHÔNG cộng ví".
4. `viec/CONG-HO-1/trang_thai.md` mục Ảnh hưởng/GIỮ NGUYÊN — khuôn K1. Câu "Không ghi khoá hay số tài khoản vào CSDL, log hay câu trả lời. Ca X1, X2 (dò mọi bảng), M1" sai:
   - X1/X2 chỉ dò khoá + Client ID (`thu_CONGHO1.js:426` `bi = [TG1.khoa, TG1.id, TG2.khoa, TG2.id]`), không dò số tài khoản.
   - Code vẫn ghi số tài khoản vào CSDL: `thanh-toan.js:214` ghi `ly_do = "tiền vào tài khoản khác <VA>"`; `thanh-toan.js:353` ghi `du_lieu` gồm `vaAccountNumber` / `accountNumber`. Cột `qr` của phiên và câu trả lời tạo phiên chứa số tài khoản theo thiết kế.
5. `viec/CONG-HO-1/trang_thai.md` "Bước 6 … `npm test -- --day-du` (kết quả ở mục Kiểm)" — khuôn K1/K6. File không có mục "Kiểm", cũng không có kết quả `node tu_chay/cong.js chay` (LUAT §6.3 bắt ghi vào trang_thai.md).

NGHI NGỜ:
- Bảo mật, có từ TINGEE-1 nhưng việc này kéo rộng thêm: lý do `chua_khop` chứa nguyên số VA, và Đối soát hiện lý do này ra màn hình. Nay thêm trường hợp: hộ 2 cài thiếu biến → số VA của Sami hiện ở Đối soát; tin ký khoá hộ 2 ghi số hộ 1 (N3b) → số VA của Tứ Quý Đường hiện ra. Phiếu chỉ cấm số tài khoản ở dòng trạng thái, nhưng lời nhắc soát cấm cả CSDL / màn hình → chủ quán cần quyết.
- `tingee.js` `trungVoi` chỉ so bằng chuỗi `SO_TK`:
  - Chế độ chung khoá: chủ quán dán số tài khoản GỐC của Tứ Quý Đường vào `TINGEE_HO2_SO_TK` (hộ 1 đang dùng VA trên chính tài khoản gốc đó) → không bị báo trùng. Khách chuyển thẳng vào số gốc (VA rỗng) với nội dung phiên hộ 2 → `khopSo(2)` khớp `accountNumber` → chốt đơn hộ 2 bằng tiền nằm trong tài khoản Tứ Quý Đường. Chỉ xảy ra khi cài nhầm, nhưng đó đúng là loại "dán nhầm" phiếu yêu cầu phát hiện.
  - Ngược lại: hai ngân hàng khác BIN mà cùng số → báo trùng oan.
- Khoá chống trùng phụ thuộc cấu hình lúc tin về: chung khoá, hộ 2 cài thiếu biến → khoá `tingee:<mã>`; sửa biến xong mà Tingee gửi lại → khoá `tingee:ho2:<mã>` → một giao dịch thành hai dòng (một CẦN XEM, một khop). Ít khả năng (đã trả "00" thì Tingee thôi gửi), nhưng nhân viên có thể cộng tay dòng CẦN XEM lần hai.
- `bang_chung_do.txt`: N4 / N5 / N8 đỏ trên gốc vì gốc không tạo được phiên hộ 2, chưa phải vì đúng lỗi lẫn hộ. Bằng chứng thật của vế lẫn hộ nằm ở đột biến BV-VE-HO (mình không chạy lại 26 đột biến của máy).

NGHIỆM THU: 20/22 mục có bằng chứng · mục thiếu: (15) payOS y cũ — `thu_CONGHO1` không có ca payOS (N15 chỉ SePay), trang_thai không ghi kết quả bộ kiểm; (18) "Đột biến VS-/BV- cho từng vế khớp hộ" — vế `daCauHinh` trong khopSo và vế lẫn hộ cho phiên có SĐT / vào ví không có đột biến bắt (lỗi 2, 3).
Các mục có bằng chứng:
- Đỏ gốc → xanh: `bang_chung_do.txt` 12/36 → 50/0, mình chạy lại 50/0.
- Ca theo từng mục: N1 (176) · N2 (218) · N3a/b (234-240) · N4 + CẦN XEM (246-249) · N5 401 (257) · N6/N6b (223-229) · N7 thiếu từng biến (190) · N8 (266-273) · N9 (201-202) · N10 (278) · N11 (319-321) · N12 (331) · N14 khoá cũ (290) · X1/X2 khoá (428-435).
- K5 hộ 1 / một hộ: N1 hộ 1, K5a, N16, N18 hộ 1; `thu_TINGEE1.js` không sửa, mình chạy 75/0.
- SePay: N15.
- Màn hình: M1/M2 (dòng từng hộ, không số tài khoản), N7 (câu báo nêu tên hộ + thu tiền mặt).
- Hướng dẫn: `HUONG_DAN_CAI.md` + F1.
- Ảnh: `anh/*_390.png`, `*_1024.png` + mục "## Ảnh để chủ quán chốt".

Các mục soát khác:
- K3: bài thử kiểm hành vi thật (máy chủ thật, webhook ký HMAC thật), không kiểm marker. Riêng T1 / F1 là dò chuỗi trong file (chấp nhận được). Marker suông không làm bài xanh được.
- K4: mọi chỗ gọi `congQr()` / `daCauHinh` / `taoQr` / `kiemBao` / `docBao` chỉ ở giuCho.js:79-80, 112, 177 · settings.js:122-125 · thanh-toan.js:341, 347 · congQr.js. Mọi đường tạo phiên QR (quầy `thanh-toan.js:79`, App `donApp.js:406`) đi qua `taoPhien`. Còn sót 1 chỗ: giuCho.js:80 (lỗi 1). Các key `tingee:ho<n>:` vẫn khớp `congCuaKhoa` (split ':') và `doiSoat.js:472` (`LIKE 'tingee:%'`).
- K5: hộ 1 quán một hộ — `docBao(b,[1])` cho khoá / tkKhac y cũ. Phiên cũ `ho_id` NULL → `hoCuaPhien` = 1 (`ho/tinh.js:63`). payOS/SePay: `t.ho ?? 1`. Xác nhận tay không qua `xuLyTienVe`. Chỉ chặn oan ở lỗi 1 (và có thể vế ở lỗi 2).
- Đường tiền: không trường tiền nào lấy từ client. Số tiền so với `p.con_lai` trong CSDL, hộ lấy từ `ho_id` của phiên / khoá ký + số nhận.
- P1: bundle `index-CYyH3fYC.js` có chuỗi mới ("trùng số tài khoản với ${…trung_voi}"), `index.html` trỏ đúng bundle mới.
- Đơn giản / đặt chỗ:
  - giuCho.js có hai phép chặn cổng cho một câu hỏi → gộp về `coCongQr(ho)` (cũng chính là cách sửa lỗi 1).
  - settings.js:123: mỗi lần GET /settings (nhiều màn gọi) thêm 2 câu đọc qua `dsHo`, trong đó đọc lại các khoá `store_*` đã có sẵn trong `settingsObj`. Gọn hơn: tên hộ 1 lấy từ `settingsObj`, chỉ đọc thêm `pos_ho_kd`.
  - Tiền chảy về tài khoản hộ 2 chưa có quy tắc đối soát riêng theo hộ (vd tổng tiền Tingee về tài khoản hộ 2 = đơn hộ 2 chốt bằng Tingee — LUAT §5). Hiện chỉ có dòng lẫn hộ vào CẦN XEM.

CHƯA SOÁT ĐƯỢC:
- Không chạy `npm test` / `--day-du` (so băm dist với src) và `node tu_chay/cong.js chay` — theo lệnh. Cũng không chạy lại 26 đột biến của `dot_bien.py`.
- Chỉ chạy 2 đột biến bổ sung trong thư mục tạm (dùng hàm `chay` của `dot_bien.py`), không ghi gì vào kho.
- Không xem nhánh / PR song song.
- Không kiểm giao diện Tingee / Render thật trong HUONG_DAN.
- Không đo hiệu năng GET /settings trên Turso.

BÀI HỌC:
- KHOÁ (thêm ca vào `thu_CONGHO1.js` + đột biến):
  - "hộ 1 thiếu biến, hộ 2 đủ → hộ 2 tạo QR 200, trỏ số hộ 2".
  - "đơn App hộ 2 đã huỷ, tiền vào tài khoản hộ 1 → chua_khop, không cộng ví" (đột biến `&& !p.phone` phải bị bắt).
  - Webhook khi hộ 2 thiếu biến (hoặc bỏ vế `daCauHinh` trong khopSo).
  - X2 dò cả số tài khoản nếu hồ sơ hứa không ghi số tài khoản.
- NGUYÊN TẮC (KHUON_LOI): thêm vào K4 — "đổi một phép chặn sang có tham số (hộ, kênh…) → grep mọi phép chặn CŨ trả lời cùng câu hỏi trong cùng hàm; phép cũ chạy trước sẽ chặn trước phép mới (giuCho:80 vs :112)". Thêm vào K1 — "câu 'Ca X chứng minh Y' trong trang_thai phải khớp đúng danh sách giá trị ca X dò (X2 dò khoá, không dò số tài khoản)".
- BỎ: không có.
```

## Vòng sửa 1 — xử lý từng điểm
1. **Lỗi 1 (giuCho hai phép chặn):** bỏ phép cũ theo hộ 1. `coCongQr(ho)` là phép chặn cổng DUY NHẤT; hộ 1 giữ câu cũ (K5a xanh), hộ khác câu nêu tên hộ. Ca N21 + đột biến
   VS-HAI-PHEP-CONG (đưa phép cũ trở lại → BẮT). Cũng gộp `settings.js` top-level `da_cai` về `coCongQr(1)` (cùng giá trị; một vị từ). Sửa chú thích `congQr.js`: bỏ câu sai
   "DONVI-1b chặn bật lịch" (không có chỗ gọi nào — grep `coCongQr` chỉ ra giuCho.js, settings.js).
   - Đổi thứ tự kèm theo: hộ 1 chưa cài giờ nhận 503 SAU phần tính đơn và kiểm PIN (như NT4 của hộ khác từ DONVI-1a), không còn trước. Bài P3 A3, TINGEE1 A2, SEPAY1 A2/A3 vẫn xanh.
2. **Lỗi 2 (vế `daCauHinh` trong khopSo):** GIỮ vế, đúng kế hoạch đã duyệt ("hộ chưa cài đủ → vẫn chặn"; tạo QR cũng chặn hộ đó). Tiền vào hộ cài thiếu → CẦN XEM, người xem và
   xử lý tay; không tự chốt khi cấu hình hộ đang hỏng. Ca N20 + đột biến VS-KHOP-BO-DU-BIEN.
3. **Lỗi 3 (vế lẫn hộ với phiên có SĐT):** ca N22 (đơn App hộ 2 đã huỷ, tiền vào tài khoản hộ 1 → chua_khop, không cộng ví) + đột biến VS-VE-HO-BO-SDT.
4. **Lỗi 4 (K1 X1/X2):** sửa câu ở mục Ảnh hưởng: X1/X2 dò khoá + Client ID. Số tài khoản có trong QR, `du_lieu`, lý do `chua_khop` từ TINGEE-1 → ghi Phát hiện.
5. **Lỗi 5:** thêm mục Kiểm; `cong.js chay` ghi ở bước 11.
- Nghiệm thu (15) payOS y cũ: bài sẵn `thu_P3.js` (payOS, 102/0) + `thu_SEPAY1.js` chạy lại sau vòng sửa, xanh; `thu_CONGHO1` không đụng payOS.
- Nghi ngờ (số VA ở Đối soát, chung khoá dán nhầm số gốc, Đối soát theo hộ) → Phát hiện. Khoá chống trùng đổi theo cấu hình lúc tin về: chỉ khi cài thiếu, đã trả "00" thì
  Tingee thôi gửi → ghi CHƯA KIỂM ở báo cáo.
