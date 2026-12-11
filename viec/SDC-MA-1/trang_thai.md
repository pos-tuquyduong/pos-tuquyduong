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

## Chỗ vá → đột biến (`viec/SDC-MA-1/dot_bien.py`, có ĐỐI CHỨNG; 8/8 BẮT lần 1 · 12/12 sau vòng sửa 1 · 17/17 sau vòng sửa 2)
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

Tên đột biến: BV-TACH-MA, VS-XOA-VI-TRI-CU, BV-MA-NUA-VOI, VS-NUA-TRUOC-TACH, VS-NUA-HAU-2, VS-LOI-CHUNG, VS-TACH-CA-APP, BV-GD-VI-TRI-SUA,
VS-NUA-NOI-TRUOC, VS-NUA-NOI-CUT, VS-NUA-MOI-CONG, VS-VI-TRI-LUON-HIEN, VS-NUA-HAU-1, VS-NUA-CUT-7, VS-NUA-KHONG-TRUOC, BV-PHAY-HAI-DAU, VS-NUA-CA-APP.

## Nghiệm thu → bằng chứng
1. Thêm / sửa, mã đầu · giữa · cuối → tách, chữ còn lại; báo phí "<mã>, <chữ>": M1 (cuối), M2 (đầu), M3 (giữa, chữ thường → IN HOA), M6b (sửa), M7 (báo phí giả lập), M7c (address mã ĐẦU).
2. Có mã → chữ không bắt buộc; không mã → luật cũ: M3b, M4, M10 (phẩy / khoảng trắng hai đầu bỏ như cũ).
3. Sửa địa chỉ App có vị trí, chữ không mã → giữ vị trí; có mã → thay: M6, M6b.
4. Quầy vẫn không gửi ma_vi_tri / mac_dinh, không đổi mặc định, không xoá: S14 (cũ), M7b; cửa quầy không có route xoá (customers-v2.js chỉ GET / POST / PUT `/:phone/dia-chi`).
5. Màn không hiện mã: M1b, M6b (câu trả quầy), S1 (cũ), GD13d (ô sửa), GD15 (cũ).
6. Mã nửa vời / sai → 400 MA_VI_TRI_SAI "Mã vị trí chưa đúng — dán đủ mã khách gửi (vd 7PG7XRXQ+RC)", không lưu: M5 (rút gọn, 7 ký tự, cụt, 7 ký tự cụt,
   rút gọn cụt, hai mã khác nhau — thêm lẫn sửa), M5b. Dạng mã sai KHÁC (thừa ký tự, dấu cộng toàn khổ, dính chữ…) — xem Phát hiện.
7. App KH, hợp đồng /api/kh không đổi: M8b, M8c, S6b (cũ), `thu_HOPDONG_KH.js` (npm test). Không đổi hợp đồng — không phải dừng hỏi.
8. Bài thử 6 ca thư thử + K5: M1–M6 · K5: M8 ("+ Địa chỉ khác"), M8b / M8c (App), M9 (chữ hợp lệ có "+"), M10 (chữ không mã), S28h / S29b (đường chuỗi cũ, tạo khách — cũ) · đột biến 17/17.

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
  VS-NUA-HAU-1, VS-NUA-CUT-7. Đánh đổi còn lại: chữ thường dạng "Lô 2345+6" / "Lô 2345+67" (4 ký tự bộ mã + "+" + 1–3) vẫn bị báo — hiếm, lời báo nói cách sửa.
- Lỗi 2: kiemDiaChi — soi MA_NUA_VOI trên chữ đã tách, RỒI `boMaViTri` (App: bỏ mã như cũ; quầy: chỉ còn bỏ phẩy / khoảng trắng hai đầu — mã đầy đủ đã tách,
  mảnh mã đã bị chặn), rồi kiểm độ dài như cũ. Ca M10 (", Số 9 Phố Huế, " → "Số 9 Phố Huế"; ",,,,," → 400 DIA_CHI_CAN_CHU) + đột biến BV-PHAY-HAI-DAU.
- Lỗi 3: ca M8c (App gửi "Số 6 ngõ 5 Láng Hạ, PG7XRXQ+" không ma_vi_tri → 200) + đột biến VS-NUA-CA-APP.
- Nghi ngờ 1: M9 thêm "Nhà 12345+67 Láng Hạ" (qua nhờ biên trước) + đột biến VS-NUA-KHONG-TRUOC. Nghi ngờ 3: chú thích soDiaChi.js:5 xuống dòng.
- Nghi ngờ 2 (đường cũ /address): không đổi — phiếu giữ nguyên đường chuỗi cũ; ghi Phát hiện.

## Phát hiện
- Đường cũ một ô quầy `PUT /:phone/address` (customers-v2.js → soDiaChi.datTuChuoiCu) không có phép mã nửa vời: mã thiếu vẫn lưu im lặng vào chữ. Màn quầy
  hiện không gọi đường này (grep client/src "/address" → 0); phiếu dặn đường chuỗi cũ không đổi → để nguyên.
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
