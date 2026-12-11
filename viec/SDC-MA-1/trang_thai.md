# SDC-MA-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh `viec/SDC-MA-1`, cây sạch. HEAD 445fe85 · FETCH_HEAD 445fe85 (bằng nhau — không kéo)
```
445fe85 PHIEU: SDC-MA-1 — sổ địa chỉ quầy tách mã vị trí khi dán (chủ quán chốt 11.12 18:58), chat duyệt kế hoạch thay
96d543b Merge pull request #218 from pos-tuquyduong/viec/NHAN-MON-1
7ec765f PHIEU: NHAN-MON-1 — Phạm vi 085_nhan_mon.js (đánh số lúc gộp), HEAD ĐÃ KIỂM 25fecd48
```

## Tiến độ
- Bước 2 (đọc phiếu, SO-DIA-CHI-1, code thật) · bước 3 (`ke_hoach.md`, agent phụ soát 4 câu — kết luận ghi cuối kế hoạch; chat duyệt thay, làm thẳng).
- Bước 4: bài thử viết TRƯỚC, commit 57a1ee6 + 46f78e6, chạy trên code chưa vá → ĐỎ (`bang_chung_do.txt`).
- Bước 5: vá `server/utils/soDiaChi.js` (kiemDiaChi nhánh chữ), `server/utils/maViTri.js` (MA_NUA_VOI), `client/src/components/TheKhach.jsx` (dòng vị trí ở ô sửa),
  chú thích `server/routes/customers-v2.js`; build `client/dist`.

## Chỗ vá → đột biến (`viec/SDC-MA-1/dot_bien.py`, có ĐỐI CHỨNG; 8/8 BẮT lần 1 · 12/12 sau vòng sửa 1 · 17/17 sau vòng sửa 2 · 19/19 sau vòng sửa 4)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| quầy tách mã đầy đủ làm vị trí (`tachMaViTri`) | BV-TACH-MA | M1 |
| chữ không mã → không đụng vị trí cũ | VS-XOA-VI-TRI-CU | M6 |
| còn dấu mã thiếu / sai → 400 MA_VI_TRI_SAI | BV-MA-NUA-VOI | M5 |
| soi dấu mã SAU khi tách | VS-NUA-TRUOC-TACH | M1 |
| mẫu dấu mã bắt cả mã cụt "XXXXXXXX+" | VS-NUA-HAU-2 | M5 |
| lời riêng quầy "dán đủ mã khách gửi" | VS-LOI-CHUNG | M5 |
| chỉ quầy tách — App giữ bỏ mã (App KH không đổi) | VS-TACH-CA-APP | S6b |
| ô sửa địa chỉ có vị trí báo "Đã xác định được vị trí giao hàng" | BV-GD-VI-TRI-SUA | GD13d |
| (vòng sửa 1) mẫu dấu mã: rút gọn / hụt cần ≥ 4 ký tự trước "+" | VS-NUA-NOI-TRUOC | M9 |
| (vòng sửa 1) mẫu dấu mã: "cụt" chỉ khi đủ 8 ký tự trước "+" | VS-NUA-NOI-CUT | M9 |
| (vòng sửa 1) không chặn mọi dấu "+" | VS-NUA-MOI-CONG | M9 |
| (vòng sửa 1) dòng vị trí CHỈ khi có vị trí (chiều ngược) | VS-VI-TRI-LUON-HIEN | GD13e |
| (vòng sửa 2) rút gọn cụt "XRXQ+R" (4–7 + 1 ký tự) | VS-NUA-HAU-1 | M5 |
| (vòng sửa 2) 7 ký tự cụt "PG7XRXQ+" | VS-NUA-CUT-7 | M5 |
| (vòng sửa 2) biên trước của mẫu dấu mã | VS-NUA-KHONG-TRUOC | M9 |
| (vòng sửa 2) chữ quầy bỏ phẩy / khoảng trắng hai đầu (luật cũ) | BV-PHAY-HAI-DAU | M10 |
| (vòng sửa 2) phép mã nửa vời CHỈ ở quầy (App không đổi) | VS-NUA-CA-APP | M8c |
| (vòng sửa 4) độ dài báo TRƯỚC phép soi mã | VS-SOI-TRUOC-DAI | M11 |
| (vòng sửa 4) mẫu dấu mã không phân biệt hoa thường (cờ `i`) | VS-NUA-BO-CO-I | M5 |

Tên đột biến: BV-TACH-MA, VS-XOA-VI-TRI-CU, BV-MA-NUA-VOI, VS-NUA-TRUOC-TACH, VS-NUA-HAU-2, VS-LOI-CHUNG, VS-TACH-CA-APP, BV-GD-VI-TRI-SUA,
VS-NUA-NOI-TRUOC, VS-NUA-NOI-CUT, VS-NUA-MOI-CONG, VS-VI-TRI-LUON-HIEN, VS-NUA-HAU-1, VS-NUA-CUT-7, VS-NUA-KHONG-TRUOC, BV-PHAY-HAI-DAU, VS-NUA-CA-APP,
VS-SOI-TRUOC-DAI, VS-NUA-BO-CO-I.

Lần chạy đủ (HEAD 27df95ca, `python3 viec/SDC-MA-1/dot_bien.py`): ĐỐI CHỨNG thu_SODIACHI1_GD 54 · 0, thu_SODIACHI1 122 · 0 — `ĐỘT BIẾN SDC-MA-1: 19/19 bị bắt`.

## Nghiệm thu → bằng chứng
1. Thêm / sửa, mã đầu · giữa · cuối → tách, chữ còn lại; báo phí "<mã>, <chữ>": M1 (cuối), M2 (đầu), M3 (giữa, chữ thường → IN HOA), M6b (sửa), M7 (báo phí giả lập), M7c (address mã ĐẦU).
2. Có mã → chữ không bắt buộc; không mã → luật cũ: M3b, M4, M10 (phẩy / khoảng trắng hai đầu bỏ như cũ).
3. Sửa địa chỉ App có vị trí, chữ không mã → giữ vị trí; có mã → thay: M6, M6b.
4. Quầy vẫn không gửi ma_vi_tri / mac_dinh, không đổi mặc định, không xoá: S14 (cũ), M7b; cửa quầy không có route xoá (customers-v2.js chỉ GET / POST / PUT `/:phone/dia-chi`).
5. Màn không hiện mã: M1b, M6b (câu trả quầy), S1 (cũ), GD13d (ô sửa), GD15 (cũ).
6. Mã nửa vời / sai → 400 MA_VI_TRI_SAI "Mã vị trí chưa đúng — dán đủ mã khách gửi (vd 7PG7XRXQ+RC)", không lưu: M5 (rút gọn, 7 ký tự, cụt, 7 ký tự cụt,
   rút gọn cụt "XRXQ+R", chữ thường, hai mã khác nhau — thêm lẫn sửa), M5b. KHÔNG phủ (đánh đổi, đo ở vòng sửa 4): 4–6 ký tự + "+" không đuôi
   ("XRXQ+", "7PG7+"), 3 ký tự + "+" ("XRX+RC"), và dạng mã sai khác (thừa ký tự, dấu cộng toàn khổ, dính chữ…) — xem Phát hiện.
7. App KH, hợp đồng /api/kh không đổi: M8b, M8c, S6b (cũ), `thu_HOPDONG_KH.js` (npm test). Không đổi hợp đồng — không phải dừng hỏi.
8. Bài thử 6 ca thư thử + K5: M1–M6 · K5: M8 ("+ Địa chỉ khác"), M8b / M8c (App), M9 (chữ hợp lệ có "+"), M10 (chữ không mã), S28h / S29b (đường chuỗi cũ, tạo khách — cũ), M11 (độ dài báo như luật cũ) · đột biến 19/19.

## Soát độc lập lần 1 (/ra-soat, agent general-purpose) — chép nguyên báo cáo
```
KHÔNG ĐẠT  (mức NHẸ: không đụng tiền / điểm / ví / bảo mật, không ra ngoài Phạm vi → theo LUAT §6.5 là vòng sửa thường)

LỖI TÌM ĐƯỢC:
1. cong_cu/thu_SODIACHI1_GD.js:268-269 (GD13d) — K3, nhánh vẽ chỉ khoá một chiều (bài học BAO-1a).
   - Không ca nào kiểm form THÊM, hoặc form sửa địa chỉ CHƯA có vị trí, KHÔNG hiện "Đã xác định được vị trí giao hàng".
   - Đột biến mình dựng `{(sua.co_vi_tri || true) && <div className="dc-khoa">` (TheKhach.jsx:128) → SỐNG, bài xanh trọn 53/53.
   - Hậu quả nếu lỗi này xảy ra: nhân viên thấy "đã có vị trí" trên một địa chỉ chưa có vị trí.
   - Thêm nữa, nửa sau của GD13d ("KHÔNG chuỗi Plus Code") không bao giờ đỏ được:
     · m3.chu chỉ gom chuỗi con (thu_SODIACHI1_GD.js:77-78), không đọc value của ô nhập;
     · dữ liệu giả SO()[0].chu = "Toà B tầng 5" không chứa mã (dòng 149).
     Tên ca nói một đằng, máy kiểm một nẻo.
2. server/utils/maViTri.js:41 (MA_NUA_VOI) + soDiaChi.js:60 — K5, không có ca "phải KHÔNG bị chặn" cho chữ hợp lệ có dấu "+".
   - Hai đột biến mình dựng đều SỐNG (bài 118/118 xanh):
     · nới cận dưới {4,8} → {1,8};
     · thay cả mẫu bằng /\+/ (mọi dấu "+" trong chữ → 400).
   - Nghĩa là bài không giữ được luồng hợp lệ nào có "+". Bản HEAD hiện tại đã chặn oan thật (đo bằng kiemDiaChi):
     · "Lô 2345+" → 400 MA_VI_TRI_SAI
     · "Căn 2229+ 2230 chợ" → 400
     · "Toà CFGH+ Hà Nội" → 400
     ("Km 9+500 QL1A" và "Ki ốt 2223+2224" thì qua.) Ít gặp, nhưng phải có ca khoá.
3. viec/SDC-MA-1/ke_hoach.md mục "Agent phụ soát" câu 4 — K1.
   - Kế hoạch ghi "chặn nhầm chỉ khi chữ có 4–8 CHỮ SỐ 2–9 dính +". Sai: mẫu có cờ 'iu' và bộ chữ CFGHJMPQRVWX, nên chữ cái cũng dính ("Toà CFGH+" → 400, đo được).
4. viec/SDC-MA-1/trang_thai.md — thiếu hồ sơ theo LUAT §6.
   - Chưa ghi kết quả `npm test`, `--day-du`, `node tu_chay/cong.js chay` (§6.3).
   - Chưa ghi 1–3 thao tác cho chủ quán thử tay trên điện thoại, dù việc có đổi giao diện (§6.4).
   - Chưa có báo cáo 7 mục (CLAUDE.md §7), nên chưa có mục CHƯA KIỂM.

NGHI NGỜ:
- Còn vài dạng mã sai lọt qua cả tách lẫn MA_NUA_VOI. Chúng được lưu im lặng vào chữ, và quầy HIỆN nguyên mã ra chữ (boMaViTri không bỏ). Đo bằng kiemDiaChi:
    "Số 8, 7PG7XRXQ+RCXX" (thừa ký tự) · "7PG7XRXQ＋RC" (dấu cộng toàn khổ) · "7PG7XRXQ+RCSố 8" và "HàNội7PG7XRXQ+RC" (mã dính chữ)
    · "7PG7XRXQ + RC" · "7PG7XRXA+RC" (ký tự ngoài bộ chữ)
  Phiếu chỉ định nghĩa "mã sai" là "không đủ 10 ký tự", nên mấy dạng này nằm ngoài chữ phiếu. Nhưng chúng trái luật "màn quầy không bao giờ hiện mã ra chữ". Đề nghị ghi Phát hiện, hoặc ít nhất thêm ca dạng "thừa ký tự".
- Mã đầy đủ cùng mã rút gọn của cùng chỗ ("7PG7XRXQ+RC XRXQ+RC Hà Nội") → 400 MA_VI_TRI_SAI, dù đã có mã đầy đủ. Phiếu ghi "mã đầy đủ thì không lỗi". Khách gửi cả hai dạng là có thể xảy ra. Không có ca nào chốt cách xử lý này.
- Dữ liệu cũ: chữ trong CSDL có mã cụt hoặc mã 7 ký tự (boMaViTri không bỏ) hiện ra ô sửa. Nhân viên sửa ô chữ là gặp 400 cho tới khi tự xoá mã đi. Sửa riêng ghi chú thì không sao, vì TheKhach.jsx:68 chỉ gửi trường đã đổi. Chưa có ca cho dữ liệu cũ này.

NGHIỆM THU:    9/9 mục có bằng chứng (mục 5 bằng chứng yếu — một chiều; ca K5 của mục 8 thiếu chữ có "+")
CHƯA SOÁT ĐƯỢC: chưa chạy `node tu_chay/cong.js chay` và `npm test` riêng; `--day-du` PASS 222 · FAIL 3 (thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1 — bài so
  lịch sử git, chạy riêng đều xanh); chưa thử trên điện thoại / Ahamove thật; chưa soát bảo mật riêng.
BÀI HỌC:
- KHOÁ: GD13 ca ngược (form không vị trí KHÔNG có dòng "Đã xác định…") + đột biến "luôn hiện"; ca K5 chữ hợp lệ có "+" + đột biến siết MA_NUA_VOI;
  ca "mã thừa ký tự": chốt báo lỗi hoặc ghi Phát hiện.
- NGUYÊN TẮC (K3): kiểm "không hiện X" trên cây màn phải đọc cả value / props của ô nhập — hàm gom chữ con bỏ qua ô nhập, phép âm thành phép suông.
- NGUYÊN TẮC (K5): mẫu bắt "dấu vết" (regex nới để bắt đầu vào sai) luôn cần một ca đầu vào hợp lệ chứa ký tự neo của mẫu (ở đây là "+").
```

## Vòng sửa 1 (sau soát lần 1)
- Lỗi 1: GD13d bỏ nửa suông "KHÔNG chuỗi Plus Code" (ô chữ lấy `chu` từ cửa quầy `choQuay` đã bỏ mã — khoá ở máy chủ M1b / S1); thêm GD13e chiều ngược
  (form sửa địa chỉ chưa vị trí + form Thêm KHÔNG có dòng vị trí) + đột biến VS-VI-TRI-LUON-HIEN → BẮT.
- Lỗi 2: siết `MA_NUA_VOI` (maViTri.js): 4–7 ký tự + "+" + 2–3, hoặc 8 ký tự + "+" + 0–3 (8 + 2–3 = mã đầy đủ còn sót sau tách = ≥ 2 mã khác nhau →
  vẫn báo). Ca K5 M9: 5 chữ hợp lệ có "+" ("Km 9+500 QL1A, Hà Nội", "Toà CFGH+ Hà Nội", "Căn 2229+ 2230 chợ Mơ", "Ki ốt 2223+2224 chợ Mơ",
  "Ngõ 22+24 Láng Hạ") → 201, lưu nguyên, không vị trí. M9 ĐỎ trên code vòng 0 (2/5 bị 400), XANH sau siết. Đột biến VS-NUA-NOI-TRUOC, VS-NUA-NOI-CUT,
  VS-NUA-MOI-CONG → BẮT. Biên hai bên `TRUOC` / `SAU` dùng chung cho MA và MA_NUA_VOI (gợi ý mục 8).
- Lỗi 3: câu sai trong ke_hoach.md gạch đi, ghi lại đúng.
- Lỗi 4: hồ sơ bổ sung ở các mục dưới.
- Nghi ngờ — không sửa, ghi Phát hiện (ngoài chữ phiếu "không đủ 10 ký tự").

## Soát độc lập lần 2 (/ra-soat, agent general-purpose) — chép nguyên báo cáo
```
KHÔNG ĐẠT  (NHẸ — không tiền / điểm / ví / bảo mật, không ngoài Phạm vi)
(Vòng sửa 1 đã xử lý đúng cả 4 lỗi lần 1: GD13e + VS-VI-TRI-LUON-HIEN BẮT; M9 + 3 đột biến BẮT; biên TRUOC/SAU dùng chung — nguồn MA giống từng chữ
 bản 445fe85^, maViTriLenDau / boMaViTri / tachMaViTri gốc vs HEAD lệch 0 trên 10 chuỗi biên; câu kế hoạch đã sửa.)

LỖI TÌM ĐƯỢC:
1. server/utils/maViTri.js:43 — siết MA_NUA_VOI ở vòng sửa 1 làm lọt mất các dạng "4–7 ký tự + '+' + 0–1 ký tự" mà vòng 0 vẫn bắt.
   Đo trực tiếp bằng bản vòng 0 (git show 1755f185) so với HEAD; cả 4 chuỗi dưới đây vòng 0 = true, HEAD = false:
     "Số 8, PG7XRXQ+" (vừa 7 ký tự vừa cụt) · "Số 8, PG7XRXQ+R" · "Số 8, XRXQ+R" (rút gọn bị cụt) · "Số 8, 7PG7XRX+"
   kiemDiaChi của quầy nhận cả 4 (201): lưu im lặng vào chữ. choQuay (soDiaChi.js:203) chỉ bỏ mã đúng mẫu MA, nên màn quầy HIỆN nguyên mảnh mã ra chữ.
   Cả 4 đều là mã "không đủ 10 ký tự", tức đúng thứ phiếu đòi phải báo. Hồ sơ không ghi phần đã đánh đổi này. Khuôn K4/K1.
   Cách sửa gọn: thêm một vế `${KY_TU}{7}\\+${KY_TU}{0,1}` kèm ca M5 và một đột biến — hoặc ghi Phát hiện và sửa câu Nghiệm thu 6.
2. server/utils/soDiaChi.js:58,61 — chữ quầy KHÔNG có mã đã đổi hành vi, trái câu phiếu "Không mã → luật cũ".
   Bản gốc đi qua boMaViTri (bỏ khoảng trắng / phẩy ở đầu và cuối, maViTri.js:32); bản mới đi qua tachMaViTri, chỉ trim khi không có mã (maViTri.js:48,51).
   quầy "Số 9 Phố Huế," → lưu "Số 9 Phố Huế," → ghepDiaChi ra "Số 9 Phố Huế,, Láng Hạ" gửi Ahamove + address; "," → lưu "," (gốc null);
   ",,,,," → đủ luật ≥ 5 ký tự (gốc: DIA_CHI_CAN_CHU). Đột biến R-PHAY (khôi phục bỏ phẩy hai đầu) SỐNG. Lỗi có từ vòng 0, soát lần 1 bỏ sót. Khuôn K5/K4.
   Cách sửa gọn: `cot.chu = (t.chu && boMaViTri(t.chu)) || null` SAU phép MA_NUA_VOI; ca "Số 9 Phố Huế," và ",,,,," → 400.
3. server/utils/soDiaChi.js:60 — vế `!choViTri &&` (App không bị soi MA_NUA_VOI) không có ca nào khoá: đột biến R-APP-NUA (xoá vế) SỐNG 119/119.
   Nếu bỏ vế này App gửi "Số 8, 7PG7XRXQ+" nhận 400 MA_VI_TRI_SAI kèm lời quầy — hợp đồng /api/kh đổi mà không bài nào báo. Khuôn K3 (VI-ME-1).
   Cách sửa: ca M8c + đột biến VS-NUA-CA-APP.

NGHI NGỜ:
- MA_NUA_VOI bỏ biên TRUOC (R-NUA-KHONG-TRUOC) → SỐNG: không ca nào có mẫu mã dính sau chữ số / chữ cái, kiểu "Nhà 12345+67".
- Đường cũ quầy PUT /:phone/address (customers-v2.js:89-106 → datTuChuoiCu) không có MA_NUA_VOI — client/src không gọi, phiếu ghi "đường chuỗi cũ
  không đổi" → không tính là lỗi.
- soDiaChi.js:5 chú thích dài hơn 200 ký tự trên một dòng.

NGHIỆM THU:    9/9 mục có bằng chứng (chạy lại: thu_SODIACHI1 119·0, thu_SODIACHI1_GD 54·0, đột biến 12/12 BẮT có đối chứng xanh) — YẾU: mục 2 (lỗi 2),
  mục 6 (lỗi 1), mục 7 (lỗi 3). P1: dist build ngay sau sửa src, `git diff 6f2f2b25 HEAD -- client/src` rỗng. Đường tiền: không trường tiền mới.
CHƯA SOÁT ĐƯỢC: npm test, --day-du, `node tu_chay/cong.js chay` (theo dặn không chạy chồng); không thử điện thoại / Ahamove thật.
BÀI HỌC:
- KHOÁ: ca M5 mảnh mã 7 ký tự cụt + ca phẩy hai đầu chữ quầy + ca App có mảnh mã (vế !choViTri), mỗi ca một đột biến.
- NGUYÊN TẮC (K4): siết một mẫu "dấu vết" để hết chặn oan thì phải liệt kê cả những đầu vào sai mà mẫu CŨ bắt còn mẫu MỚI bỏ lọt — chạy hai bản trên
  cùng bộ chuỗi rồi ghi vào hồ sơ.
- NGUYÊN TẮC (K5): thay hàm làm sạch (boMaViTri → tachMaViTri) trên một luồng "giữ luật cũ" thì phải so hai hàm trên đầu vào KHÔNG có mã.
```

## Vòng sửa 2 (sau soát lần 2)
- Lỗi 1: MA_NUA_VOI = 4–7 ký tự + "+" + 1–3, hoặc 7–8 ký tự + "+" + 0–3. Bắt lại "PG7XRXQ+", "PG7XRXQ+R", "XRXQ+R", "7PG7XRX+" (vòng 0 bắt, vòng 1
  lọt); vẫn KHÔNG chặn "Toà CFGH+", "Căn 2229+ 2230" (4 ký tự + "+" + 0). M5 thêm "PG7XRXQ+" và "XRXQ+R" (12 lần gửi: thêm + sửa). Đột biến
  VS-NUA-HAU-1, VS-NUA-CUT-7. Đánh đổi: chữ thường dạng "Lô 2345+6" / "Lô 2345+67" (4 ký tự bộ mã + "+" + 1–3) bị báo — hiếm, lời báo nói cách sửa.
  [Sửa ở vòng 4 — câu cũ viết "vẫn bị báo" là SAI: vòng 1 chỉ báo "Lô 2345+67", còn "Lô 2345+6" là chặn oan MỚI của vòng 2. Danh sách đo đủ ở Vòng sửa 4.]
- Lỗi 2: kiemDiaChi — soi MA_NUA_VOI trên chữ đã tách, RỒI `boMaViTri` (App: bỏ mã như cũ; quầy: chỉ còn bỏ phẩy / khoảng trắng hai đầu — mã đầy đủ đã tách,
  mảnh mã đã bị chặn), rồi kiểm độ dài như cũ. Ca M10 (", Số 9 Phố Huế, " → "Số 9 Phố Huế"; ",,,,," → 400 DIA_CHI_CAN_CHU) + đột biến BV-PHAY-HAI-DAU.
- Lỗi 3: ca M8c (App gửi "Số 6 ngõ 5 Láng Hạ, PG7XRXQ+" không ma_vi_tri → 200) + đột biến VS-NUA-CA-APP.
- Nghi ngờ 1: M9 thêm "Nhà 12345+67 Láng Hạ" (qua nhờ biên trước) + đột biến VS-NUA-KHONG-TRUOC. Nghi ngờ 3: chú thích soDiaChi.js:5 xuống dòng.
- Nghi ngờ 2 (đường cũ /address): không đổi — phiếu giữ nguyên đường chuỗi cũ; ghi Phát hiện.

## Soát độc lập lần 3 (/ra-soat, agent general-purpose) — chép nguyên báo cáo
```
KHÔNG ĐẠT  (mức NHẸ: không lỗi nào đụng tiền / điểm / ví / bảo mật, không lỗi nào ra ngoài Phạm vi. Theo LUAT §6.5 đây là trường hợp "lần soát cuối chỉ còn lỗi nhẹ" → làm vòng sửa 4)

Vòng sửa 2 đã xử lý đúng cả 3 lỗi của lần soát 2. Mình đã đo lại:
- Lỗi 1: "PG7XRXQ+", "PG7XRXQ+R", "XRXQ+R", "7PG7XRX+" đều bị bắt trở lại. Bản vòng 0 (1755f185) bắt, vòng 1 (42ed3293) lọt, HEAD bắt.
- Lỗi 2: so kiemDiaChi gốc (445fe85^) với HEAD trên 40 đầu vào KHÔNG có mã (độ dài 200/201/300/301, phẩy hai đầu, toàn phẩy, emoji, NUL, null), chạy cho cả App, quầy sửa và quầy thêm. Lệch 0 chỗ, trừ hai đầu vào dài hơn 300 ký tự (xem lỗi 1 bên dưới).
- Lỗi 3: có ca M8c.
- Chạy lại: thu_SODIACHI1 121 đạt · 0 hỏng; thu_SODIACHI1_GD 54 đạt · 0 hỏng; 8 đột biến vòng 1–2 BẮT 8/8, đối chứng xanh. Chạy bài HEAD trên code vòng 1 (git archive 119bf10a) ra 118 · 3 (✗ M5, M5b, M10), khớp bang_chung_do.txt:9-10.

LỖI TÌM ĐƯỢC:
1. server/utils/soDiaChi.js:60-62 — vòng sửa 2 đổi thứ tự hai phép kiểm: phép soi mã nửa vời (dòng 60) nay chạy TRƯỚC phép kiểm độ dài (dòng 62). Vòng 1 (42ed3293:59-60) làm ngược lại. Khuôn K4/K5. Không đụng tiền / bảo mật.
   - Hậu quả đã đo: quầy gửi chữ dài 302 ký tự kèm mã ĐẦY ĐỦ ("a"×290 + " 7PG7XRXQ+RC"). tachMaViTri bỏ qua chuỗi dài hơn 300 (maViTri.js:49) nên không tách mã, rồi MA_NUA_VOI khớp mã đầy đủ. Kết quả là 400 MA_VI_TRI_SAI "Mã vị trí chưa đúng — dán đủ mã khách gửi", tức lời báo sai vì nhân viên ĐÃ dán đủ mã. Gốc, vòng 0 và vòng 1 đều trả DIA_CHI_QUA_DAI.
   - Chữ dài 201–300 ký tự có mảnh mã cũng bị đổi mã lỗi theo.
   - Màn quầy không gửi được chuỗi dài như vậy (TheKhach.jsx:129 đặt maxLength 200), chỉ đi qua API được.
   - Không ca nào khoá thứ tự này: đột biến R-DAI-TRUOC (trả lại thứ tự vòng 1) SỐNG, bài xanh trọn 121/121.
   - Hồ sơ lệch theo: ke_hoach.md:74 vẫn ghi "DIA_CHI_QUA_DAI kiểm TRƯỚC MA_NUA_VOI (chữ > 200 không tới phép soi)" — nay SAI. Khuôn K1.
   - Cách sửa gọn: `const chu = t.chu && boMaViTri(t.chu); if (chu && dai(chu) > GIOI.CHU) return QUA_DAI;` rồi mới đến `if (!choViTri && t.chu && MA_NUA_VOI.test(t.chu)) …`. Phép soi vẫn chạy trên t.chu (chưa bỏ mã), nên lý do ghi ở chú thích dòng 60 vẫn giữ. Kèm một ca chữ quá 200 / 300 có mã và một đột biến.
2. server/utils/maViTri.js:43 — cờ `i` của MA_NUA_VOI không có ca nào khoá. Khuôn K3. Không đụng tiền / bảo mật.
   - Đột biến R-BO-CO-I (bỏ `i`, chỉ giữ `u`) SỐNG, 121/121.
   - Cả 6 chuỗi của M5 (thu_SODIACHI1.js:681) đều IN HOA. Trong khi đó M3 khẳng định quầy nhận mã chữ thường.
   - Nếu bỏ cờ `i`, "số 8, pg7xrxq+" sẽ được lưu im lặng và mảnh mã hiện ra quầy như chữ.
   - Sửa: thêm một chuỗi chữ thường vào M5 và một đột biến.
3. viec/SDC-MA-1/trang_thai.md:47-48, 149-151 và mục Phát hiện 158-167 — hồ sơ chưa ghi đủ những gì vòng sửa 2 đã đánh đổi. Bài học K4 của chính lần soát 2 (trang_thai.md:143-144) đã đòi ghi việc này. Khuôn K4/K1. Không đụng tiền / bảo mật.
   (a) Mã sai mà HEAD bỏ lọt (vòng 0 thì bắt): 4–6 ký tự + "+" không có đuôi, vd "Số 8 ngõ 5, XRXQ+", "Số 8, 7PG7+".
       - kiemDiaChi của quầy nhận các chuỗi này (201), lưu im lặng, và màn quầy hiện mảnh mã ra như chữ.
       - Chuỗi chỉ 5 ký tự, tức "không đủ 10 ký tự" — đúng thứ Nghiệm thu 6 đòi phải báo. Vậy mà trang_thai:47 liệt kê "rút gọn cụt" như đã phủ.
       - Phát hiện có nhắc dạng "thừa ký tự" (dòng 161) nhưng không có dạng này. "XRX+RC" (3 + 2) cũng lọt, cũng không ghi.
       - Đánh đổi này là cần (không phân biệt được với "Toà CFGH+") nhưng phải ghi ra.
   (b) Chặn oan MỚI so với vòng 1: "Nhà 9999+9 phố X", "Số 2345+3 Ngõ 5", "Lô 23456+7", "Căn 2222222+ x", "Lô 2345+6".
       - Ở vòng 1 các chuỗi này qua; HEAD trả 400.
       - trang_thai:151 viết "Lô 2345+6 … VẪN bị báo", nhưng vòng 1 không báo dòng này. Câu đó che mất việc vòng 2 đã mở lại chặn oan.
   (c) ke_hoach.md:35 ("4–8 ký tự … + 0–3") và :76 ("4–7 + 2–3, hoặc 8 + 0–3") mô tả mẫu cũ. Đề nghị thêm một dòng "đã thay ở vòng 2" trỏ tới trang_thai:149.

NGHI NGỜ:
- maViTri.js:43: vế `${KY_TU}{4,7}` thừa phần 7 ký tự, vì "7 + 1–3" đã nằm trong vế sau `{7,8}\+{0,3}`. Mình suy luận ra hai mẫu tương đương; đột biến thử {4,7}→{4,6} không áp được vì neo sai (HỎNG, không phải BẮT), nên tương đương CHƯA đo bằng máy. Viết `{4,6}` sẽ rõ hơn; chú thích dòng 41 "hụt" khi đó chỉ thuộc vế sau. Chỉ là chuyện dễ đọc, không phải lỗi.
- Mục 1 chỉ chạm tới được qua API (màn quầy có maxLength 200), nên ảnh hưởng thật lúc bán hàng gần như bằng 0. Nhưng hồ sơ sai và thứ tự không có khoá.

NGHIỆM THU:    9/9 mục có bằng chứng (đếm theo phiếu: tách mã · chữ không bắt buộc · giữ / thay vị trí · không ma_vi_tri / mac_dinh / xoá · màn không hiện mã · mã nửa vời · App và hợp đồng không đổi · bài thử 6 ca + K5 + đột biến · SỐ CA).
- Mục 6 yếu: dạng "XRXQ+" lọt mà không ghi (lỗi 3a), cờ `i` không khoá (lỗi 2).
- P1 đạt: `git diff 6f2f2b25 HEAD -- client` rỗng; lần sửa client/src cuối là 32d3b7a8, có build ngay sau.
- Đường tiền: không có trường tiền mới. Phí giao vẫn do máy chủ tự ghép từ sổ (soDiaChi.js:36 ghepDiaChi), không tin số màn hình gửi.
- Đơn giản: cách đặt chỗ hợp lý — phép soi nằm ở maViTri.js cạnh MA_DAY_DU, một hàm kiểm cho App và quầy. Chỉ có điểm nhỏ ở NGHI NGỜ.

CHƯA SOÁT ĐƯỢC:
- Không chạy npm test, --day-du hay `node tu_chay/cong.js chay` (theo dặn — --day-du đang chạy nền).
- Chỉ chạy lại 8 đột biến vòng 1–2, không chạy đủ 17.
- Không thử trên điện thoại hay Ahamove thật.
- Mục 1: chưa đo xem body JSON tối đa của Express làm MA_NUA_VOI chạy chậm tới đâu trên chuỗi rất dài. Mình suy luận là tuyến tính (mẫu có giới hạn độ dài, không có cờ g), chưa đo.
- Đột biến R-* là của mình, chạy bằng bản chép dot_bien.py ở /tmp/claude-0/s/066459940242/scratchpad/dot_bien_soat3.py (đối chứng xanh 121·0). Kho không bị sửa.

BÀI HỌC:
- KHOÁ: ca "chữ quầy > 300 ký tự có mã đầy đủ → DIA_CHI_QUA_DAI" + đột biến đảo thứ tự phép soi / phép độ dài. Ca M5 thêm mảnh mã chữ thường + đột biến bỏ cờ `i`.
- NGUYÊN TẮC (K4): đổi THỨ TỰ hai phép kiểm (lỗi nào báo trước) là đổi hành vi. Phải grep hồ sơ tìm câu nói về thứ tự đó, và có một ca ở vùng hai phép chồng nhau (ở đây: chữ quá dài có mã).
- NGUYÊN TẮC (K4, nhắc lại lần 2 vì vòng 2 chưa làm đủ): mỗi lần sửa một mẫu "dấu vết", chạy CẢ BA bản (vòng 0, vòng trước, HEAD) trên cùng một bộ chuỗi gồm mã sai và chữ hợp lệ. Ghi vào hồ sơ hai danh sách: mã sai còn lọt, và chữ hợp lệ bị chặn mới. Không viết "vẫn" khi bản ngay trước không làm vậy.
```

## Vòng sửa 4 (LUAT §6.5 — lần soát 3 chỉ còn lỗi nhẹ; chat soát thay, không gọi agent soát nữa)
- Lỗi 1: bài thử viết trước (8dbebe79 — M11: chữ quầy 302 ký tự có mã đủ và 207 ký tự có mảnh mã → 400 DIA_CHI_QUA_DAI), chạy trên code vòng 2 → 121 · 1
  ✗ M11. Vá 535990bf: `soDiaChi.js` kiểm độ dài (trên chữ đã bỏ mã) TRƯỚC phép soi `MA_NUA_VOI` (soi trên `t.chu` như cũ). Đột biến VS-SOI-TRUOC-DAI (✗ M11).
  `ke_hoach.md` câu 4 ghi lại lịch sử thứ tự.
- Lỗi 2: M5 thêm "số 8 ngõ 74, pg7xrxq+" (chữ thường; 14 lần gửi: thêm + sửa) + đột biến VS-NUA-BO-CO-I (✗ M5).
- Lỗi 3: hai danh sách dưới đây đo bằng `so_ba_ban.js` (nháp, chạy `MA_NUA_VOI` của ba bản trên cùng bộ chuỗi, sau `tachMaViTri` như quầy):
  v0 = vòng 0 (1755f185), v1 = vòng 1 (42ed3293), HEAD. 1 = bị báo MA_VI_TRI_SAI, 0 = lưu.
  | Mã SAI (phải báo) | v0 | v1 | HEAD |   | Chữ HỢP LỆ (phải lưu) | v0 | v1 | HEAD |
  |---|---|---|---|---|---|---|---|---|
  | XRXQ+RC | 1 | 1 | 1 | | Km 9+500 | 0 | 0 | 0 |
  | PG7XRXQ+RC | 1 | 1 | 1 | | Toà CFGH+ | 1 | 0 | 0 |
  | 7PG7XRXQ+ | 1 | 1 | 1 | | Căn 2229+ 2230 | 1 | 0 | 0 |
  | PG7XRXQ+ | 1 | 0 | 1 | | Ki ốt 2223+2224 | 0 | 0 | 0 |
  | PG7XRXQ+R | 1 | 0 | 1 | | Ngõ 22+24 | 0 | 0 | 0 |
  | XRXQ+R | 1 | 0 | 1 | | Nhà 12345+67 | 0 | 0 | 0 |
  | 7PG7XRX+ | 1 | 0 | 1 | | Nhà 9999+9 phố X | 1 | 0 | 1 |
  | XRXQ+ | 1 | 0 | **0** | | Số 2345+3 Ngõ 5 | 1 | 0 | 1 |
  | 7PG7+ | 1 | 0 | **0** | | Lô 23456+7 | 1 | 0 | 1 |
  | XRX+RC | 0 | 0 | **0** | | Căn 2222222+ x | 1 | 0 | 1 |
  | 7PG7XRXQ+RCXX | 0 | 0 | **0** | | Lô 2345+6 | 1 | 0 | 1 |
  | | | | | | Lô 2345+67 | 1 | 1 | 1 |
  - **Mã sai HEAD còn LỌT** (lưu im lặng, hiện ra màn quầy như chữ): 4–6 ký tự + "+" không đuôi ("XRXQ+", "7PG7+"), 3 ký tự + "+" ("XRX+RC"),
    thừa ký tự ("7PG7XRXQ+RCXX"). Hai dạng đầu là đánh đổi có chủ ý: không phân biệt được với chữ "Toà CFGH+" / "Căn 2229+ 2230" (ca K5 M9).
  - **Chữ hợp lệ HEAD chặn oan** (MỚI so với vòng 1): "Nhà 9999+9 phố X", "Số 2345+3 Ngõ 5", "Lô 23456+7", "Căn 2222222+ x", "Lô 2345+6"
    (vòng 1 chỉ chặn "Lô 2345+67"). Đổi lấy việc bắt lại 4 dạng mã cụt / rút gọn cụt. Chặn oan thì nhân viên thấy lời báo, sửa chữ ("Lô 2345 + 6") là
    lưu được; mã lọt thì im lặng — nên nghiêng về chặn.
  - `ke_hoach.md` dòng phương án A và câu 4: thêm "đã thay ở vòng 2" trỏ về đây.
- Nghi ngờ `{4,7}` → `{4,6}`: chỉ dễ đọc, hai mẫu tương đương (vế sau phủ 7 + 1–3) — không sửa, để khỏi đổi neo đột biến khi không đổi hành vi.
- Chạy: thu_SODIACHI1 122 · 0, thu_SODIACHI1_GD 54 · 0; gốc 111 · 11 (`bang_chung_do.txt`); đột biến 19/19.

SOÁT LẦN CUỐI: chat soát thay

## Phát hiện
- Đường cũ một ô quầy `PUT /:phone/address` (customers-v2.js → soDiaChi.datTuChuoiCu) không có phép mã nửa vời: mã thiếu vẫn lưu im lặng vào chữ. Màn quầy
  hiện không gọi đường này (grep client/src "/address" → 0); phiếu dặn đường chuỗi cũ không đổi → để nguyên.
- Mã sai còn lọt (đo ở Vòng sửa 4): mảnh 4–6 ký tự + "+" không đuôi ("XRXQ+", "7PG7+") và 3 ký tự + "+" ("XRX+RC") — đánh đổi để không chặn oan chữ
  "Toà CFGH+" / "Căn 2229+ 2230"; lưu im lặng như dạng dưới đây.
- Mã sai dạng khác (thừa ký tự "7PG7XRXQ+RCXX", dấu cộng toàn khổ "＋", mã dính chữ, "7PG7XRXQ + RC", ký tự ngoài bộ chữ) không bị tách cũng không bị
  báo: lưu nguyên vào chữ và HIỆN ra màn quầy như chữ thường (boMaViTri chỉ bỏ mã đúng mẫu — có từ SO-DIA-CHI-1, cũng đúng với "+ Địa chỉ khác"). Phiếu
  chỉ định nghĩa mã sai là "không đủ 10 ký tự" → không tự mở rộng; nếu chủ quán muốn chặn cả các dạng này thì một phiếu nhỏ: mở rộng MA_NUA_VOI + ca.
- Mã đầy đủ CÙNG mã rút gọn trong một lần dán ("7PG7XRXQ+RC XRXQ+RC Hà Nội") → 400 MA_VI_TRI_SAI (tachMaViTri coi là 2 mã khác nhau). An toàn (không lưu
  sai), lời báo bảo dán đủ mã — nhân viên xoá mã rút gọn là qua. Chủ quán muốn "có mã đầy đủ thì lấy mã đầy đủ" thì chốt thêm.
- Dữ liệu cũ: chữ đã lưu có mã cụt / 7 ký tự (boMaViTri không bỏ) hiện trong ô sửa; sửa ô chữ mà không xoá phần đó → 400 cho tới khi xoá. Sửa ghi chú
  thì không sao (TheKhach.jsx chỉ gửi trường đã đổi).

## Soát bảo mật
/soat-bao-mat (subagent general-purpose, chỉ đọc, diff 445fe85^..0a68ebe9). Lỗ hổng trước lọc: 0 · sau lọc: 0 (bước 3 lọc báo nhầm không cần chạy). Báo cáo nguyên văn:

# Soát bảo mật SDC-MA-1 (445fe85^..0a68ebe9): Không có lỗ hổng

Mình đã đọc toàn bộ diff `server` và `client/src`, cùng hai file `server/utils/soDiaChi.js` (dòng 1–200) và `server/utils/maViTri.js` (dòng 1–55) ở HEAD, và các route sổ địa chỉ của quầy trong `server/routes/customers-v2.js`. Không có phát hiện nào đạt ngưỡng tin cậy từ 7 trở lên.

Những chỗ đã rà, kèm lý do không phải lỗ hổng:

1. **Quyền ghi `ma_vi_tri` từ quầy** (`soDiaChi.js:58-62`). Chỉ hai cửa POST và PUT `/:phone/dia-chi` gọi tới, và cả hai có `authenticate` + `checkPermission('sua_khach')` (`customers-v2.js`, các route `router.post/put("/:phone/dia-chi"...)`). Đây là hành vi chủ quán đã duyệt ngày 11.12. Quyền này cũng không mới: đường cũ `PUT /:phone/address` → `datTuChuoiCu` (`soDiaChi.js:161,179`) vốn đã tách mã vị trí bằng `tachMaViTri` rồi ghi vào `ma_vi_tri`. Chặn gửi `ma_vi_tri` riêng hoặc `mac_dinh` từ quầy (`soDiaChi.js:42`) vẫn giữ nguyên.
2. **Chèn SQL.** Câu `UPDATE` ở `soDiaChi.js:132` ghép tên cột lấy từ `Object.keys(k.cot)`. Các khoá này chỉ do `kiemDiaChi` đặt từ một bộ tên cố định (ten, ma_vi_tri, chu, phuong, ghi_chu), còn mọi giá trị đều đi qua tham số `?`. Không có đường chèn.
3. **Kiểm giá trị mã.** `tachMaViTri` chỉ trả `ma` khi khớp `MA_DAY_DU` (`maViTri.js:51`), mã đã viết hoa. Bộ ký tự Plus Code không chứa ký tự HTML hay SQL đặc biệt.
4. **Một khách sửa địa chỉ của khách khác.** Câu đọc và câu ghi vẫn theo cặp `(id, khach_id)` (`soDiaChi.js:129`). App KH (`choViTri`) không đổi hành vi: nhánh `choViTri` vẫn bỏ mã như trước.
5. **Biểu thức `MA_NUA_VOI`** (`maViTri.js:43`). Đây là biểu thức cố định, không ghép đầu vào. Rủi ro làm chậm máy chủ bằng biểu thức nằm trong loại trừ. Chữ vào đã bị giới hạn bởi `lamSachChu` và trần độ dài.
6. **Lộ dữ liệu.** Thông báo lỗi `LOI_MA_QUAY` là chuỗi tĩnh, không lộ gì. Câu trả về cho quầy vẫn qua `dsChoQuay`, không có `ma_vi_tri`.
7. **Màn hình `TheKhach.jsx`.** Chỉ thêm một dòng chữ tĩnh `{VI_TRI_CHU}` hiện bằng React, không dùng `dangerouslySetInnerHTML`. Không có nguy cơ XSS.

CHƯA KIỂM: mình không chạy bài thử nào, và không soát bản build `client/dist` (chỉ đọc `client/src`). Cả hai bài thử `cong_cu/thu_SODIACHI1*.js` chỉ dùng cho kiểm thử nên nằm ngoài phạm vi soát.

SOÁT BẢO MẬT: ĐẠT

## Soát bảo mật — lần 2 (sau vòng sửa 2 đổi code máy chủ)
/soat-bao-mat (subagent general-purpose, chỉ đọc, diff 445fe85^..535c20db, chú ý 0a68ebe9..535c20db). Lỗ hổng trước lọc: 0 · sau lọc: 0. Báo cáo nguyên văn:

Không có lỗ hổng.

Đây là lần soát thứ hai, phủ toàn bộ diff `445fe85^..535c20db` trong `server` và `client/src`, đọc kỹ phần đổi mới so với `0a68ebe9`.

Các điểm đã kiểm (đọc code trong lượt này):
- `server/utils/soDiaChi.js:56-65` (`kiemDiaChi`)
  - **Đường App** (`choViTri: true`, gọi từ `server/routes/kh/diaChi.js:33,35`, `khachId` lấy từ `req.khach.id` của token): hành vi tương đương bản gốc. Chữ vẫn chỉ qua `boMaViTri`. `ma_vi_tri` chỉ đến từ khoá riêng và vẫn phải qua `MA_DAY_DU` (dòng 50-54). Không có đường mới nào cho khách chạm sổ của khách khác.
  - **Đường quầy:** `ma_vi_tri` tách từ chữ bằng `tachMaViTri` (`server/utils/maViTri.js:47-53`), chỉ nhận đúng MỘT mã đầy đủ khớp `MA_DAY_DU`, in hoa. Không có cách đưa giá trị tuỳ ý vào cột vị trí. Khoá `ma_vi_tri` / `mac_dinh` gửi riêng vẫn bị chặn (dòng 43).
  - Quầy ghi được vị trí là đổi hành vi có chủ đích (chủ quán chốt 11.12). Đường này vẫn sau `authenticate` + `checkPermission('sua_khach')` (`server/routes/customers-v2.js:237,246`).
- Câu `UPDATE` động trong `sua` (`soDiaChi.js`) lấy tên cột từ khoá của `k.cot`. Các khoá đó do `kiemDiaChi` gán cố định (`ten`, `ma_vi_tri`, `chu`, `phuong`, `ghi_chu`), còn giá trị đi qua tham số `?`. Không có SQL injection.
- Câu trả của quầy vẫn đi qua `dsChoQuay` (bỏ `ma_vi_tri`). Lời lỗi mới `LOI_MA_QUAY` là chuỗi cố định, không lộ dữ liệu.
- `MA_NUA_VOI` và `boMaViTri` sau phép soi: đổi regex và thứ tự xử lý chỉ ảnh hưởng chuyện chặn / nhận chữ (tính đúng), không mở đường vượt quyền hay chèn mã. Regex DoS nằm trong nhóm loại trừ.
- `client/src/components/TheKhach.jsx`: chỉ thêm một dòng hiện hằng `VI_TRI_CHU` trong JSX, React tự thoát ký tự, không dùng `dangerouslySetInnerHTML`.

Không gặp dạng nào trong các tiền lệ của kho: không webhook, không tiền / giá / điểm, không lộ khoá / PIN / token, không mã ngắn đoán được.

Chưa kiểm: không chạy bài thử hay lệnh nào ngoài `git diff` / `sed` / `grep` (theo yêu cầu chỉ đọc). `client/dist` không soát vì là bản build.

SOÁT BẢO MẬT: ĐẠT

## Soát bảo mật — ghi chú sau vòng sửa 4
Vòng sửa 4 (535990bf) đổi code máy chủ SAU soát bảo mật lần 2: chỉ đảo thứ tự hai phép kiểm trong `kiemDiaChi` (độ dài báo trước phép soi mã) — trở về
thứ tự của bản đã soát lần 1. Không thêm đường ghi, không đổi quyền, không đổi giá trị lưu (cả hai phép trả 400 trước khi ghi). Đã dùng hết 2 lần soát
bảo mật (bước 8b, tối đa 2) nên không chạy lần 3; kết luận lần 2 giữ nguyên.

## Kiểm (bước 6 — HEAD c10bb17d, không chạy song song việc khác)
- `node kiem_tra_truoc_khi_giao.js --day-du`: PASS 225 · FAIL 0 · CẢNH BÁO 1 — "✓ Qua hết" (client/src không đổi từ 6f2f2b25 — bản build cùng commit).
  Lần chạy này mất 15 phút 44 giây ở container (đo bằng giờ tạo / sửa file đầu ra).
- Bài riêng: thu_SODIACHI1 122 · 0, thu_SODIACHI1_GD 54 · 0; đột biến 19/19 BẮT (đối chứng xanh).
- Ngân sách: mã máy chủ + màn ~39 dòng (+ / −, kể chú thích; phiếu ~60), bài thử +104 dòng (phiếu ~150).

## Cổng
- `node tu_chay/cong.js chay . 445fe85^ HEAD viec/SDC-MA-1` lần 1 (HEAD c10bb17d): `✗ [A13] \`node kiem_tra_truoc_khi_giao.js --day-du\` đỏ:` (đầu ra rỗng) ·
  `✗ CỔNG ĐỎ (CHẠY) — 1 lý do`. Truy nguyên: cổng cho mỗi lệnh trần 900 s (`tu_chay/cong.js:322`); cùng lệnh chạy riêng ở container ngay trước đó xanh nhưng
  mất 944 s, không tiến trình nào khác chiếm máy → bị ngắt vì quá giờ, không phép nào đỏ. Các phép khác (A11 đỏ gốc / xanh HEAD, A16, A17…) không báo ✗.
- CỔNG: máy lần 2 quá giờ 900 s phía container — chat gộp qua cổng GitHub. (Chat POS bàn 50 dặn dừng lần 2; chat đã ghép SDC-MA-1 nối đuôi main sau #222,
  `--day-du` PASS 225 · 0 ở máy chat.)

## Thử tay trên điện thoại (chủ quán)
1. Bán hàng → chọn một khách → mở thẻ khách → ▸ Địa chỉ → ＋ Thêm địa chỉ → dán "Số 8 ngách 74/3 ngõ 74 Trường Chinh, Hà Nội, 7PG7XRXQ+RC" → Lưu:
   địa chỉ hiện KHÔNG có mã, có nhãn xanh "đã xác định vị trí".
2. Bấm Sửa địa chỉ vừa lưu: thấy dòng "📍 Đã xác định được vị trí giao hàng"; đổi chữ (không dán mã) → Lưu → nhãn "đã xác định vị trí" vẫn còn.
3. Ở màn giao hàng chọn địa chỉ đó → tính phí: số km khớp vị trí thật. Ở ô địa chỉ thử dán "Số 8, XRXQ+RC" (thiếu phần đầu mã) → máy báo
   "Mã vị trí chưa đúng — dán đủ mã khách gửi (vd 7PG7XRXQ+RC)".

## Bài học
- KHOÁ (đã làm, trong Phạm vi): M9 (chữ hợp lệ có "+"), M10 (luật cũ phẩy hai đầu), M11 (độ dài báo trước phép soi), M8c (App không bị phép mới), M5 chữ
  thường, GD13e (chiều ngược "không hiện") — mỗi cái kèm đột biến BẮT; đều do soát độc lập bắt được, không phải tự thấy.
- NGUYÊN TẮC (đề xuất, `KHUON_LOI.md` ngoài Phạm vi): K4 — sửa một mẫu "dấu vết" (regex nhận diện thứ gần giống) thì chạy CẢ BA bản (gốc, vòng trước,
  HEAD) trên cùng bộ chuỗi mã sai + chữ hợp lệ, ghi hai danh sách "còn lọt" / "chặn oan mới"; không viết "vẫn" khi bản trước không làm vậy (vòng 2 tự viết
  sai "Lô 2345+6 vẫn bị báo"). Ví dụ thật: SDC-MA-1 vòng 1 nới mẫu làm lọt 4 dạng mã cụt, vòng 2 siết lại mở 5 chặn oan mới.
- NGUYÊN TẮC (đề xuất): K4 — đổi THỨ TỰ hai phép kiểm là đổi hành vi (lỗi nào báo trước); cần một ca ở vùng hai phép chồng nhau (SDC-MA-1 M11).
- NGUYÊN TẮC (đề xuất): K5 — thay hàm làm sạch trên luồng phải giữ luật cũ (tachMaViTri thay boMaViTri) → so hàm cũ / mới trên đầu vào KHÔNG có thứ mới
  (SDC-MA-1 vòng 1 bỏ mất luật bỏ phẩy hai đầu).
- KHOÁ (đề xuất, `tu_chay/` ngoài Phạm vi, khung đóng băng): cổng A13 in rõ "quá giờ N s" khi `r.status === null` thay vì "đỏ:" với đầu ra rỗng — lần này
  phải tự đo giờ file mới biết là quá giờ, không phải phép đỏ (K2/K8).
- BỎ: người gác chặn vài lệnh ghép (cd giữa lệnh, heredoc + chạy file, `sed -i`, `git -C`, chạy bài có cụm SECRET trước khi commit) — luật đã có, đã làm
  theo hướng dẫn; kho nông làm 3 bài đỏ ở lần npm test đầu → `git fetch --unshallow` (bước 1.3 đã có cách xử lý).

## Báo cáo 7 mục
VIỆC:        SDC-MA-1 — sổ địa chỉ quầy: dán chữ có mã vị trí thì tách mã làm vị trí (không xoá mất), mã thiếu → báo
ĐÃ SỬA:      server/utils/soDiaChi.js:59-64 — kiemDiaChi nhánh chữ: quầy `tachMaViTri` → `ma_vi_tri` (IN HOA), chữ còn lại; không mã → giữ vị trí cũ;
             độ dài báo trước; còn dấu mã → 400 MA_VI_TRI_SAI (`LOI_MA_QUAY` :27). App giữ nguyên.
             server/utils/maViTri.js:9,43 — biên chung TRUOC/SAU, mẫu MA_NUA_VOI. client/src/components/TheKhach.jsx:128 — ô sửa có vị trí hiện
             "📍 Đã xác định được vị trí giao hàng"; build client/dist. server/routes/customers-v2.js:220 — chú thích.
BÀI THỬ:     cong_cu/thu_SODIACHI1.js — gốc 111 đạt · 11 hỏng (✗ M1 M1b M7c M7 M2 M7b M3 M3b M5 M5b M6b) → HEAD 122 · 0;
             cong_cu/thu_SODIACHI1_GD.js — gốc 53 · 1 (✗ GD13d) → HEAD 54 · 0; đột biến 19/19 BẮT; --day-du PASS 225 · 0.
ĐÃ RÀ K4:    grep "boMaViTri\|tachMaViTri" server/ → kiemDiaChi (sửa), choQuay (giữ bỏ mã), datTuChuoiCu / themKhiTaoKhach / bước 079 (đã tách sẵn);
             cửa quầy ghi sổ chỉ POST + PUT /:phone/dia-chi → cả hai qua kiemDiaChi; App routes/kh/diaChi.js choViTri — không đổi.
CHƯA KIỂM:   chưa thử trên điện thoại thật và Ahamove thật (ca phí dùng Ahamove giả); cổng chạy ở máy quá giờ 900 s (chat gộp qua cổng GitHub);
             vòng sửa 4 sau soát bảo mật lần 2 không soát bảo mật lại (hết 2 lần); mã sai dạng "XRXQ+", "7PG7+", "XRX+RC", thừa ký tự vẫn lưu im lặng;
             đường cũ PUT /:phone/address không soi mã thiếu (Phát hiện).
GIT:         c10bb17d SDC-MA-1 vòng sửa 4: hồ sơ — soát lần 3, hai danh sách đánh đổi, đột biến 19/19, soát lần cuối chat soát thay
             0de3184c SDC-MA-1 vòng sửa 4: bằng chứng đỏ M11, gốc 111·11, SỐ CA 122
BÀI HỌC:     KHOÁ 2 (6 ca đã làm · đề xuất A13 báo quá giờ) · NGUYÊN TẮC 3 (đề xuất) · BỎ 1 — chi tiết ở ## Bài học

HEAD ĐÃ KIỂM: c10bb17d

## Chat POS bàn 50 — ghép nối đuôi + gộp (11.12)
- Ghép main sau #222 (NHATKY, NHAN, KM-2, GIAM, CO-LY, DON-THU): không xung đột code; dist dựng lại. Ở 76ba3a30 (code = HEAD): SODIACHI1 122/0 · SODIACHI1_GD 54/0 · GIAO2 30/0 · GIAOMADAU1 59/0 · HOPDONG_KH 218/0 · chay_thu.sh 266/0 · npm test -- --day-du PASS 225 · FAIL 0.
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: af5a1858
