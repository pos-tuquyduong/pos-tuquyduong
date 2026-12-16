# BH-3 — Trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh `viec/BH-3`, cây sạch lúc mở. Hai SHA: HEAD `e94d7d1` = FETCH_HEAD `e94d7d1` (bằng nhau — không kéo).
- `git log --oneline -3` lúc mở:
  - `e94d7d1 PHIEU: BH-3 — màn món hiện giá từng hạng thẻ`
  - `f0a7bce Merge pull request #234 from pos-tuquyduong/viec/GIO-O-1`
  - `038b350 Merge pull request #233 from pos-tuquyduong/viec/SO-QUYET-DINH-8`
- Kho mở ở dạng nông (shallow): đã `git fetch --unshallow origin viec/BH-3` (chỉ tải lịch sử) để bài `thu_INCHU1.js` S1 (đọc `git log --grep=^IN-CHU-1:`) không thấy commit rìa liệt kê cả 1906 file.

## Bảng chỗ vá → đột biến (cổng A17 / A18 — `python3 viec/BH-3/dot_bien.py`)
| Chỗ vá | Đột biến |
|---|---|
| `server/routes/products.js` route `GET /:id/gia-hang` — gọi `giaCacHang` | VS-CHEP-CONG-THUC-SV (chép công thức ở máy chủ) |
| — lấy hạng đang bật | VS-QUEN-HANG-AN |
| — xếp theo thứ bậc | VS-THU-TU-THEO-ID |
| — truyền nhóm đặc biệt | BV-NHOM-DAC-BIET |
| — cỡ ly | BV-CO-LY-SV · VS-GIA-CO-GOC |
| — đăng nhập / quyền | BV-DANG-NHAP · VS-QUYEN-QUA-HEP |
| — món chưa giá | VS-GIA-NULL-THANH-0 |
| — danh sách trắng | VS-LO-TRUONG |
| — 404 món lạ / id không phải chữ số / món đang ẩn | BV-KHONG-THAY-MON · BV-BO-SOMON · VS-CHI-MON-DANG-BAN |
| `client/src/pages/Kho/GiaTheoHang.jsx` | VS-KHONG-HOI-LAI-SAU-LUU · VS-TU-TINH-UI · VS-CHEP-CONG-THUC-UI · BV-LOI-IM-LANG · BV-NHAC-LUU · BV-CO-UI · VS-HANG-RONG-VAN-VE |
| `client/src/pages/Kho/SanPham.jsx` gắn dòng dưới ô giá | BV-DONG-GIA-HANG-UI · VS-DONG-SAI-CHO |
| Màn Bán hàng (chỉ kiểm, không đổi mã): `tinh.js` · `BanHangMoi.jsx` | BV-TINH-DOT-CONG-HANG · VS-TINH-DAC-BIET · BV-TINH-HANG-KHONG-DUNG · VS-NUT-CO-BO-DOT · BV-GACH-GIA-GOC |

Tên đột biến (27): VS-CHEP-CONG-THUC-SV, VS-QUEN-HANG-AN, VS-THU-TU-THEO-ID, BV-NHOM-DAC-BIET, BV-CO-LY-SV, VS-GIA-CO-GOC, BV-DANG-NHAP, VS-QUYEN-QUA-HEP,
VS-GIA-NULL-THANH-0, VS-LO-TRUONG, BV-KHONG-THAY-MON, BV-BO-SOMON, VS-CHI-MON-DANG-BAN, BV-DONG-GIA-HANG-UI, VS-KHONG-HOI-LAI-SAU-LUU, VS-TU-TINH-UI, VS-CHEP-CONG-THUC-UI, BV-LOI-IM-LANG,
BV-NHAC-LUU, BV-CO-UI, VS-HANG-RONG-VAN-VE, VS-DONG-SAI-CHO, BV-TINH-DOT-CONG-HANG, VS-TINH-DAC-BIET, BV-TINH-HANG-KHONG-DUNG, VS-NUT-CO-BO-DOT, BV-GACH-GIA-GOC.
Kết quả: 27/27 BẮT (lần đầu 24 BẮT + 1 SỐNG `VS-DONG-SAI-CHO` — phép U7b quá lỏng, đã siết thành `{sp && <GiaTheoHang spId={sp.id} dl={dl}`; vòng sửa 1 thêm `BV-BO-SOMON` + `VS-CHI-MON-DANG-BAN` sau khi người soát gỡ `soMon` / thêm `is_active = 1` mà bài vẫn xanh — cả hai BẮT).

## Nghiệm thu — từng mục một dòng bằng chứng
1. **Trang món hiện "Giá theo hạng: Vàng … · Kim Cương …" (mỗi cỡ một dòng), dùng ĐÚNG `giaCacHang`, sửa giá → lưu → cập nhật** — ca S1–S7, S4 (số trả = `giaCacHang` gọi trực tiếp), S6 (2 cỡ), S7 (đổi giá bằng PUT thật), U1–U2, U5 (hỏi lại khi `dl` đổi), U7/U7b (gắn dưới ô giá); số tay 35.000 Vàng 5 % = 33.250, 45.000 Kim Cương 10 % = 40.500, 33.333 → 31.666 / 30.000. `node cong_cu/thu_BH3.js` 38 đạt · 0 hỏng.
2. **Màn Bán hàng: thẻ món hiện giá hạng (gạch giá gốc), đúng mọi cỡ ly + đợt giảm** — ĐÃ CÓ sẵn (`BanHangMoi.jsx:496-525`); chỉ kiểm: B1 lưới 864 bộ client = máy chủ, B2/B2b/B2c số tay luật B, B3 cỡ ly, B4 hạng không dùng được, B5 gạch giá gốc + nút cỡ; khớp 100 % → KHÔNG đổi mã Bán hàng.
3. **Hạng ẩn / hạng đã xoá không hiện; món nhóm đặc biệt theo `tiLeHangMon`** — S8/S8b/S8d (hạng `is_active = 0` biến mất; xoá mềm đúng thứ `DELETE /tiers/:id` ghi), S3/S6c (% riêng nhóm đặc biệt), B4 + B1 phía Bán hàng.
4. **Không đổi cách tính tiền, không đổi /api/kh** — chỉ THÊM một route đọc ở `products.js`; `git diff --stat e94d7d1 HEAD -- server/routes/kh server/utils HOP_DONG_API_KH.md ban_mau_pos server/routes/orders.js` in 0 dòng (đã chạy ở HEAD `62d133a6`); S11 `/api/kh/menu` cho cùng giá hạng với route mới.

## Báo cáo 7 mục
VIỆC:        BH-3 — Màn món hiện giá từng hạng thẻ
ĐÃ SỬA:      server/routes/products.js (import `giaCacHang` ở dòng 23; route `GET /:id/gia-hang` ngay trước `PUT /:id/anh`) — trả giá từng hạng đang bật + từng cỡ ly bằng `giaCacHang` · client/src/pages/Kho/GiaTheoHang.jsx (mới, 31 dòng) — dòng chữ chỉ đọc, số do máy chủ trả · client/src/pages/Kho/SanPham.jsx (import + 1 dòng dưới ô giá) · client/dist/** (build) · kiem_tra_truoc_khi_giao.js (THÊM một dòng nối `thu_BH3.js`) · cong_cu/thu_BH3.js (mới, 38 ca) · viec/BH-3/dot_bien.py (27 đột biến). Màn Bán hàng: không đổi mã (đã đúng).
BÀI THỬ:     chạy trên bản chưa vá (cây f0a7bce) → ĐỎ ở S1–S10 (route 404) + U0 (chưa có GiaTheoHang.jsx): 7 đạt · 20 hỏng; sau khi vá → XANH 38 đạt · 0 hỏng (SỐ CA 38). `--day-du` (chạy tay, trước vòng sửa 1 — vòng sửa chỉ đổi bài thử): PASS 230 · FAIL 0 · CẢNH BÁO 2. Đột biến 27/27 BẮT.
ĐÃ RÀ K4:    grep "giaCacHang" trong server/ → giaHang.js:24 (định nghĩa), kh/index.js:82,86,104 (App — giữ nguyên), products.js (route mới) · grep "giaLuatB|phanTramHang|discount_percent" trong client/src → tinh.js, BanHangMoi.jsx:250,521 (Bán hàng — đã kiểm B1), HangThe.jsx:108 (ngoài Phạm vi — ghi Phát hiện) · grep `catch(() => {})` trong phần mới → 0 (lỗi tải hiện chữ "Chưa tải được giá theo hạng", ca U6)
CHƯA KIỂM:   (1) Thử tay trên trình duyệt thật: dòng chữ có vừa khung ở điện thoại / máy tính bảng không (bài thử dựng cây React giả, không vẽ pixel) (2) `SuaMon` trong SanPham.jsx không dựng được trong bài — vị trí dòng chỉ kiểm bằng quét cấu trúc U7/U7b (đột biến bắt cả bỏ dòng lẫn `{false && …}`), chưa chạy React thật (3) "Sửa giá → bấm Lưu → dòng cập nhật" ở trình duyệt: ca U5 chứng minh thành phần hỏi lại khi `dl` đổi, ca S7 chứng minh máy chủ trả số mới; chưa chạy cả chuỗi bấm thật (4) Giá trong Kho là giá NIÊM YẾT theo hạng (không đợt, không Giờ vàng) — phiếu ghi "món có đợt giảm" chỉ ở phần Bán hàng; nếu chủ quán muốn dòng ở Kho cũng hiện giá đợt thì cần quyết (5) Nút cỡ ly ở Bán hàng chỉ hiện giá hạng, KHÔNG gạch giá gốc, thẻ món nhiều cỡ không hiện giá ở thẻ (`BanHangMoi.jsx` nhánh `coGia(s) && s.co ? null`): phiếu dặn màn Bán hàng chỉ KIỂM, đổi bố cục thì ghi Phát hiện; grep `ban_mau_pos/` không thấy bản mẫu quy định nút cỡ; căn cứ đúng cho 'chờ chủ quán' là `ban_mau_pos/DAC_TA.md:152` ② ('tuỳ chỉnh nào làm đổi giá (cỡ ly, topping)' — CHƯA CHỐT) (6) Cổng `node tu_chay/cong.js chay` KHÔNG đạt trên máy mây này — xem mục `## Cổng` (nguyên văn); nguyên nhân `--day-du` quá hạn 900 s chỉ là SUY ĐOÁN (thông báo cổng không in tín hiệu) (7) Hai CẢNH BÁO của bộ kiểm — tên đầy đủ ở mục Phát hiện; so với cây gốc chưa làm
GIT:         `git log --oneline -2` ở HEAD đã kiểm: `62d133a6 BH-3: vòng sửa 1 — bằng chứng đỏ nguyên văn, trang_thai (cổng, soát lần 1)` · `d675f108 BH-3: vòng sửa 1 — S8 tên ca, S9b id hệ 16 trỏ món thật, S9c món ẩn, +2 đột biến` (commit ghi trạng thái cuối chỉ đổi file trong viec/BH-3/; xem cuối file)
BÀI HỌC:     KHOÁ 2 (1 làm trong Phạm vi, 1 đề xuất ngoài Phạm vi) · NGUYÊN TẮC 1 (đề xuất, ngoài Phạm vi) · BỎ 2 — chi tiết ở mục `## Bài học`

## Phát hiện (không sửa — ngoài Phạm vi hoặc chờ chủ quán)
- `client/src/pages/CaiDat/HangThe.jsx:108` tự tính giá hạng xem trước bằng số cứng `50500 * (1 - discount_percent / 100)` — một chỗ chép công thức nữa (chỉ để xem trước ở Cài đặt hạng). Đề xuất việc sau: cho trang này gọi cùng nguồn máy chủ.
- Trang Kho hiện giá niêm yết theo hạng, không cộng đợt giảm / Giờ vàng (quyết định mặc định của máy; ghi ở CHƯA KIỂM 4).
- Nghiệm thu 2 'gạch giá gốc' mới có ở thẻ món MỘT cỡ; món nhiều cỡ chỉ có nút cỡ in giá hạng (không gạch giá gốc) — cần chủ quán quyết có thêm gạch ở nút cỡ không (đổi bố cục; phiếu cấm tự làm).
- `--day-du` báo CẢNH BÁO 2 (nguyên văn): (1) `route GET có lệnh ghi (1) — packages.js:201`; (2) `chú thích trỏ số dòng cứng ≤ 5 — đếm được 6`: server/kho/tinh.js:232, cong_cu/thu_P20.js:493, cong_cu/thu_P26c.js:12, :388, :1020, cong_cu/thu_THONGBAOKM2.js:327. Cả sáu file ở (2) và packages.js KHÔNG nằm trong diff của BH-3; route mới không có lệnh ghi. Chưa chạy lại trên cây gốc f0a7bce để so số cảnh báo — CHƯA KIỂM.
- Kho môi trường mây mở dạng nông: bài `thu_INCHU1.js` S1 đỏ oan cho tới khi `--unshallow` (đã làm, chạy lại xanh).

## Bài học
- **KHOÁ 1 (đã làm, trong Phạm vi)**: `cong_cu/thu_BH3.js` khoá "bản xem trước giá hạng ở quầy (tinh.js) = hàm máy chủ" trên lưới 864 bộ (trước đây rải rác ở thu_KHAPI2), 5 đột biến riêng. Lý do: lệch một đồng là khách thấy giá khác bill. Và ca S9b (id `0x<hex món có thật>` → 404) + S9c (món ẩn vẫn ra giá hạng) khoá hai lớp mà vòng 1 bỏ sót (`soMon`, lọc `is_active`) — mỗi lớp có đột biến BV-BO-SOMON / VS-CHI-MON-DANG-BAN.
- **KHOÁ 2 (ĐỀ XUẤT, ngoài Phạm vi — chat soát duyệt)**: file `tu_chay/cong.js:321-324` — thông báo `A13 … đỏ:` phải in tín hiệu / "quá hạn" khi `r.status === null` (hiện in 20 dòng cuối RỖNG vì `kiem_tra_truoc_khi_giao.js:30-47` gom mọi dòng vào mảng `dong` rồi mới in). Ca đỏ: lệnh ngủ vượt `timeout` → cổng phải ghi "quá hạn", không ghi "đỏ:" trống. Lý do: BH-3 mất hai lượt cổng + cả giờ chỉ để SUY ĐOÁN nguyên nhân.
- **NGUYÊN TẮC 1 (ĐỀ XUẤT, `KHUON_LOI.md` ngoài Phạm vi)**, bổ sung K3: "ca TỪ CHỐI phải tới được nhánh bị khoá — id lạ / không tồn tại pass oan khi lớp bảo vệ bị gỡ (BH-3 S9b: `0x9` vẫn 404 dù gỡ `soMon`); dùng id đổi dạng nhưng trỏ vào bản ghi CÓ THẬT, kèm đột biến gỡ lớp đó". Cùng đợt: mục báo cáo 'xem dòng bên dưới' thì dòng đó phải có trong cùng commit; bằng chứng đỏ dán nguyên văn, không sửa tay; lý do 'bản mẫu quy định' kèm file:dòng.
- **BỎ**: phép U7b quá lỏng lần đầu (SỐNG) — một lần, đã siết trong việc. **BỎ**: `thu_INCHU1.js` đỏ oan do kho nông — lỗi môi trường mây, `--unshallow` là hết.
- Chưa có điều gì cần mở khuôn K9.

## Cổng `node tu_chay/cong.js chay . f0a7bce HEAD viec/BH-3` — lần 1 (chạy ở HEAD `f47a42c5`, bài thử còn 37 ca), NGUYÊN VĂN
```
· CẢNH BÁO A16: `cong_cu/thu_BH3.js` chạy trên gốc in 26 ca ≠ 37 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:

✗ CỔNG ĐỎ (CHẠY) — 1 lý do
```
- Thông báo A13 KHÔNG kèm 20 dòng cuối nào (rỗng) và không in tín hiệu. `tu_chay/cong.js:322` chạy lệnh bằng `spawnSync` với `timeout: 900000` cho từng lệnh; `--day-du` chạy tay hai lần ở máy mây này đều mất khoảng 19 phút (đo bằng thời gian chờ, không có đồng hồ riêng) và cả hai lần ra `ĐẾM: PASS 230 · FAIL 0 · CẢNH BÁO 2`. Vì vậy NGHI A13 đỏ do quá hạn — là SUY ĐOÁN, chưa chứng minh. Không nới hạn (K8): báo chủ quán, nên chạy cổng ở GitHub Actions (máy mạnh hơn) để có kết quả thật.
- A16 (26 ≠ 37): đúng dự đoán — trên gốc nhóm [S] sập giữa chừng nên bài in ít ca hơn; bằng chứng đỏ đã dán nguyên văn ở `bang_chung_do.txt`.

## Soát độc lập — lần 1 (báo cáo nguyên văn của agent soát)
KHÔNG ĐẠT (nhẹ: mã và dist đúng, nhưng thiếu kết quả cổng và có một ca thử rỗng)

Đã chạy: `node cong_cu/thu_BH3.js` (37 đạt, 0 hỏng) · `dot_bien.py` 5 đột biến (VS-DONG-SAI-CHO, VS-QUYEN-QUA-HEP, VS-THU-TU-THEO-ID, BV-NHOM-DAC-BIET, VS-CHEP-CONG-THUC-UI; đối chứng xanh, cả 5 BẮT đúng ca) · `--cay-goc f0a7bce --het` (7 đạt · 19 hỏng, khớp bang_chung_do.txt). Không chạy `npm test` / `--day-du`. Tôi viết thêm 5 đột biến riêng trong thư mục nháp, dùng lại hàm của dot_bien.py; không đụng kho.

LỖI TÌM ĐƯỢC:
1. viec/BH-3/trang_thai.md:43 (mục CHƯA KIỂM (6)) — ghi "Cổng `node tu_chay/cong.js chay` — xem dòng cổng bên dưới", nhưng ở HEAD KHÔNG có dòng cổng nào. Luật §6.3 của LUAT_XAY_APP.md bắt "cong.js chay ĐẠT, ghi kết quả vào trang_thai.md". Khẳng định "A13 đỏ vì quá hạn 900 s" chưa nằm trong kho. — K1.
2. cong_cu/thu_BH3.js:S9b (ca `idChu`, '/pos/products/0x9/gia-hang') — ca xanh oan (K3). Gỡ `soMon` khỏi route thì bài vẫn "xanh trọn" (SỐNG) vì id 9 không có món trong kho thử. Không có đột biến nào cho `soMon`, trong khi trang_thai khai "25/25 BẮT". Sửa: dùng id hệ 16 trỏ vào món CÓ thật, cộng một đột biến BV-SO-MON.
3. viec/BH-3/bang_chung_do.txt dòng `✗ S8 trước khi xoá` — không phải nguyên văn đầu ra (tên ca thiếu dấu cách `✗ S8trước khi xoá`), file bằng chứng bị sửa tay, còn một dòng chú thích tay. Nhẹ; nên sửa tên ca và dán lại nguyên văn.

NGHI NGỜ:
- K1 / CẢNH BÁO 2: trang_thai.md:51 viết "không do việc này" mà không nêu tên hai cảnh báo hay số cảnh báo trên cây gốc. Các việc cùng kho ghi baseline CẢNH BÁO 1 (`route GET có lệnh ghi — packages.js:196`). Cần ghi tên hai cảnh báo và so với cây gốc.
- K1 / A13 (tu_chay/cong.js:321-324): `chayLenh` là `spawnSync` với `timeout: 900000` cho TỪNG lệnh; quá hạn thì `r.status === null` → `doLy('A13', ...)`, thông báo không in `signal`. "A13 đỏ vì timeout" là cơ chế CÓ THẬT nhưng chưa đủ căn cứ nếu chỉ dựa vào mã: cần (a) 20 dòng cuối không có dòng `ĐẾM`, (b) thời gian chạy thực ≥ 900 s, (c) chạy riêng từng lệnh ngoài cổng cho ra PASS/FAIL 0. Cổng vẫn ĐỎ thì luật §6.3 vẫn chưa đạt, phải chạy lại cho tới ĐẠT hoặc báo chủ quán.
- Nghiệm thu 2, "gạch giá gốc": BanHangMoi.jsx:~497-523: món nhiều cỡ thẻ KHÔNG hiện giá, nút cỡ chỉ in giá hạng, không gạch giá gốc. trang_thai đổ cho "bố cục bản mẫu — cấm sửa ban_mau_pos/", nhưng grep trong ban_mau_pos/ không thấy nút cỡ hay thẻ gạch giá nào. Lý do "bản mẫu quy định" không dẫn được; cần chủ quán quyết.
- K5, món đang tắt bán (`is_active = 0`): route không lọc (products.js:500) và đúng; nhưng không có ca khoá luồng này (đột biến thêm `AND is_active = 1` vẫn xanh).
- K3, `coDoi` chỉ được khoá tới `dl={dl}` bằng regex U7b; đột biến bỏ `|| khac('co_nhieu') || khac('co')` → SỐNG; gỡ cờ `if (con)` ở GiaTheoHang.jsx → SỐNG. Cả hai nhẹ.
- GiaTheoHang.jsx:24 `if (!kq?.hang?.length) return null` ẩn cả dòng theo cỡ khi giá món gốc rỗng nhưng có cỡ có giá (hiếm; form buộc nhập giá gốc).
- VS-DONG-SAI-CHO thực chất là `{false && …}`; tên hơi lệch nghĩa, vô hại.

K4 (đã grep): server chỉ còn kh/index.js:82,86,104 (không đổi), orders.js:32,803 (không đổi), products.js:102 và route mới; client: tinh.js, BanHangMoi.jsx:250,521 (khoá bởi nhóm B), ThanhKhach.jsx:58 (chỉ hiện "-x%"), CaiDat/HangThe.jsx:108 (ngoài Phạm vi, đã ghi Phát hiện). Không thấy chỗ bỏ sót trong Phạm vi.
K5: món một cỡ → `co: null`; chưa giá → `hang: []`; nhân viên không có `sua_mon_gia` vẫn 200; nhóm đặc biệt; topping khớp orders.js:803; id lạ 404 `{error,code}`.
Đường tiền: route trả danh sách trắng, không giá vốn, không nhận gì từ client ngoài `:id`; không đụng server/routes/kh/**, utils/**, orders.js, HOP_DONG_API_KH.md, ban_mau_pos/.
P1 (dist): index.html trỏ `/assets/index-BbIiA_pM.js`; bundle có "Giá theo hạng" và "gia-hang"; không phình dạng NODE_ENV=development.
Đơn giản: 17 dòng route + 31 dòng client là gọn; không lan ngoài phiếu.

NGHIỆM THU: 3/4 mục có bằng chứng đầy đủ · mục thiếu: mục 2 (gạch giá gốc ở món nhiều cỡ / nút cỡ).
CHƯA SOÁT ĐƯỢC: `npm test`, `--day-du`, `cong.js chay`; hai CẢNH BÁO là gì; không dựng React thật cho `SuaMon`; chưa so băm dist.

BÀI HỌC (của agent soát): KHOÁ — lớp bảo vệ "chỉ chữ số" (soMon) cần ca id đổi dạng nhưng trỏ vào món CÓ thật + đột biến gỡ lớp đó; ca từ chối phải tới được nhánh bị khoá. NGUYÊN TẮC — "xem dòng bên dưới" thì dòng phải nằm cùng commit; ghi nguyên văn kết quả cổng, không ghi nguyên nhân suy đoán như sự thật; bằng chứng đỏ dán nguyên văn; lý do "bản mẫu quy định" phải kèm file:dòng, không có thì nói chờ chủ quán.

## Vòng sửa 1 (sau soát lần 1)
- Lỗi 1: thêm hai mục `## Cổng` ở trên (nguyên văn, nguyên nhân ghi rõ là SUY ĐOÁN).
- Lỗi 2: `thu_BH3.js` S9b dùng `0x<id hệ 16 của món có thật>`; thêm đột biến `BV-BO-SOMON` (BẮT, ca S9b); thêm ca S9c món đang ẩn vẫn ra giá hạng + đột biến `VS-CHI-MON-DANG-BAN` (BẮT, ca S9c). Bài: 38 ca xanh; đột biến 27/27 BẮT (đã chạy riêng hai đột biến mới + lần chạy đầu 25).
- Lỗi 3: sửa tên ca S8 (dấu cách); `bang_chung_do.txt` chạy lại và dán nguyên văn (7 đạt · 20 hỏng trên gốc; SỐ CA 38).
- Nghi ngờ nhận: CẢNH BÁO 2 đã nêu tên; nghiệm thu 2 ghi lại đúng (chờ chủ quán, không đổ cho bản mẫu); `coDoi` cỡ và cờ `if (con)` chưa khoá — NHẸ, ghi nhận, không sửa thêm (ngoài nghiệm thu).

## Cổng lần 2 — chạy ở HEAD `62d133a6` (bài thử 38 ca), NGUYÊN VĂN
```
· CẢNH BÁO A16: `cong_cu/thu_BH3.js` chạy trên gốc in 27 ca ≠ 38 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:

✗ CỔNG ĐỎ (CHẠY) — 1 lý do
```
- Kết quả y hệt lần 1. Cơ chế nghi ngờ (có căn cứ cấu trúc, chưa có tín hiệu trực tiếp): `tu_chay/cong.js:322` `spawnSync(... timeout: 900000)` cho từng lệnh; `kiem_tra_truoc_khi_giao.js:30-47` chỉ in sau cùng nên bị kill giữa chừng thì phần đuôi trống — khớp thông báo trống. Con số "~19 phút" là đo bằng thời gian chờ, không có đồng hồ riêng.
- CỔNG KHÔNG ĐẠT trên máy này → theo `LUAT_XAY_APP.md` §6.3 CHƯA đủ điều kiện "ĐẠT". Cần chủ quán: chạy cổng ở GitHub Actions (cong.yml) hoặc cho phép nới hạn 900 s — mình KHÔNG tự nới (K8). Chưa chạy `--day-du` kèm đồng hồ nên chưa loại được khả năng A13 đỏ vì lý do khác; nhưng hai lần chạy tay đều PASS 230 · FAIL 0 — cả hai TRƯỚC vòng sửa 1; sau vòng sửa 1 KHÔNG chạy lại `--day-du` bằng tay (vòng sửa chỉ đổi `thu_BH3.js`, `dot_bien.py`, đã chạy riêng `thu_BH3.js` 38 xanh + 27 đột biến BẮT).

## Soát độc lập — lần 2 (báo cáo nguyên văn rút gọn phần chi tiết đã nêu ở lần 1)
ĐẠT (về mã, bài thử, đột biến, dist). Còn 3 việc giấy tờ và cổng. Đã chạy `thu_BH3.js` 38/0; toàn bộ 27 đột biến chia 3 đợt (mỗi đợt đối chứng xanh 38/0): 27 BẮT · 0 SỐNG · 0 LẠC; `--cay-goc f0a7bce --het` khớp từng dòng với `bang_chung_do.txt` (20 dòng ✗, 7 đạt · 20 hỏng, SỐ CA 38).
- Ba lỗi lần 1 sửa đúng: S9b (BV-BO-SOMON làm S9b đỏ), S9c (VS-CHI-MON-DANG-BAN làm S9c đỏ), mục Cổng có.
- NGHI NGỜ: (1) cổng chưa ĐẠT, chưa chạy lại sau vòng sửa 1 [đã chạy lại: lần 2 ở trên]; nên dẫn `cong.js:322` và `kiem_tra_truoc_khi_giao.js:30-47` [đã dẫn]. (2) mục GIT là chỗ giữ chỗ [đã điền]. (3) mục Bài học chưa cập nhật [đã cập nhật]. (4) nhẹ, không sửa: `coDoi` chỉ khoá tới `dl={dl}`; `if (con)` chưa có đột biến; route không lọc `da_xoa` (chỉ đọc, không lộ giá vốn); `key={d.nhan}` trùng nếu hai cỡ cùng `ten_ngan` (SuaMon có `key={chon}` nên không lẫn).
- NGHIỆM THU 4/4. Mục 2 chấp nhận được (phiếu cho "chỉ kiểm lại"); nên dẫn `ban_mau_pos/DAC_TA.md:152` ② làm căn cứ 'chờ chủ quán' [đã dẫn].
- CHƯA SOÁT ĐƯỢC: `npm test` / `--day-du` / `cong.js chay` (không được chạy); so băm dist với bản build lại; hai CẢNH BÁO so với cây gốc; dòng chữ vừa khung điện thoại; con số "~19 phút".
- BÀI HỌC: khoá đủ; sau mỗi vòng sửa phải chạy lại cổng, giữ lần cũ có nhãn; mục GIT / BÀI HỌC điền xong trước khi báo xong; dẫn file:dòng chứng minh cơ chế thay vì chỉ ghi "nghi".

## Soát bảo mật
Không áp dụng (phiếu `## Soát bảo mật: không`).

## Nghiệm thu — đếm lần cuối
1 ✔ S1–S7, U1–U2, U5, U7/U7b · 2 ✔ (kiểm lại) B1–B5, và 'gạch giá gốc ở nút cỡ' chờ chủ quán · 3 ✔ S8–S8d, S3, S6c, B4 · 4 ✔ diff 0 dòng, S11, S10. → 4/4 có bằng chứng; điểm chờ chủ quán ở mục 2 nêu trên.

Chat POS bàn 51 (17.12): gộp origin/main (#235 ANH-O-2, #236 KENH-1a) — chỉ xung đột client/dist, build lại. Bộ kiểm đầy đủ giao cổng cong-chay.

HEAD ĐÃ KIỂM: c0dc160b
