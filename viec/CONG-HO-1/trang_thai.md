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
- Bước 6: build `client/dist`; `npm test -- --day-du` (kết quả ở mục Kiểm). Đột biến 26/26 bắt. Ảnh 390 + 1024 px đã chụp.
- Bước 7: đã commit từng file.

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
  - Không ghi khoá hay số tài khoản vào CSDL, log hay câu trả lời. Ca X1, X2 (dò mọi bảng), M1, đột biến VS-LO-KHOA-NHAT-KY, VS-LO-SO-TK.
- **Nơi đọc cùng thứ, đã rà bằng grep:**
  - `tingee.` / `congQr` / `coCongQr`: chỉ `giuCho.js`, `thanh-toan.js`, `settings.js`, `congQr.js`.
  - `hoCuaPhien` có sẵn ở `thanh-toan.js`.
  - Đối soát đọc `ket_qua = 'chua_khop'` có sẵn. Ca N4 "CẦN XEM".
  - Nạp tay ở quầy (`wallets.js`) ngoài luồng phiên QR, không đổi.

## Chỗ vá → đột biến (`viec/CONG-HO-1/dot_bien.py`)
| Chỗ vá | Đột biến |
|---|---|
| `thanh-toan.js` vế chặn lẫn hộ | BV-VE-HO · VS-VE-HO-THEO-GIO · BV-SEPAY-HO1 |
| `ho/duLieu.js` `tenHo` | VS-TEN-HO |
| `tingee.js` `kiemBao` khoá mọi hộ | VS-KHOA-MOT · BV-GOP-KHOA-CHUNG · VS-LO-KHOA-NHAT-KY |
| `tingee.js` `docBao` nhận hộ | BV-HO-KY · VS-HO1-SO-GOC · BV-HO2-SO-GOC · VS-HO2-GOC-THANG-VA |
| `tingee.js` khoá chống trùng theo hộ | VS-KHOA-TRUNG-CU · VS-KHOA-MAC-DINH-HO1 |
| `tingee.js` trùng số / quét biến hộ | BV-TRUNG-SO · VS-HO-KHONG-QUET-BIEN |
| `giuCho.js` QR theo hộ + NT4 | BV-QR-HO · BV-NT4 · BV-503-TEN |
| `congQr.js` `loiCongQr` | VS-NT4-LO |
| `settings.js` `cac_ho` | BV-CAC-HO · VS-CAC-HO-MOT-HO · VS-LO-SO-TK |
| `CongQr.jsx` vẽ từng hộ | BV-VE-JSX · VS-JSX-TRUNG |
| `kiem_tra_truoc_khi_giao.js` | BV-BO-KIEM-CHAY-BAI |
| `HUONG_DAN_CAI.md` | VS-HUONG-DAN-DAN-CHAT |

Kết quả `python3 viec/CONG-HO-1/dot_bien.py`: đối chứng XANH (50/0) · TỔNG 26 · BẮT 26 · SỐNG 0 · HỎNG 0 · LẠC 0.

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
- Kho mở dạng nông làm 3 bài (BH2, SAOLUUDEM1, NDAPI1) đỏ oan ở `--day-du` cho tới khi unshallow.
