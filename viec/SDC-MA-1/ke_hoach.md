# SDC-MA-1 — kế hoạch (ngắn — chủ quán chốt cách sửa 11.12 18:58, chat duyệt thay: làm thẳng)

## Code thật đã đọc (11.12)
- `server/utils/soDiaChi.js` `kiemDiaChi`, nhánh `'chu' in b`: `boMaViTri(c)` — CẮT mã khỏi chữ cho cả App lẫn quầy → địa chỉ quầy dán mã lưu "chưa có vị trí".
- `server/utils/maViTri.js` đã có `tachMaViTri` (một mã ĐẦY ĐỦ → `{ ma IN HOA, chu còn lại }`, rút gọn / 2 mã khác nhau → không tách) + `MA_DAY_DU`.
- `sua()` chỉ UPDATE cột có trong `k.cot` → chữ không mã thì không đụng `ma_vi_tri` (giữ vị trí App ghi) nếu ta KHÔNG đặt `cot.ma_vi_tri`.
- Báo phí `dia_chi_id` → `ghepDiaChi(so)` (mã ĐẦU) — không cần đổi. Cửa quầy `choQuay` không trả mã — không đổi.
- `client/src/components/TheKhach.jsx` form sửa: ô Phường ẩn khi `co_vi_tri`, KHÔNG có dòng báo "đã có vị trí".

## Phương án
- **A (chọn)** — `kiemDiaChi` nhánh `chu`: quầy (`!choViTri`) → `tachMaViTri(c)`; có mã → `cot.ma_vi_tri = mã`; không mã → không đặt (giữ vị trí cũ).
  Chữ còn lại vẫn mang dấu mã (mã rút gọn / cụt / hai mã khác nhau; mẫu chốt ở vòng sửa 2: 4–7 ký tự + "+" + 1–3, hoặc 7–8 + "+" + 0–3 —
  xem `trang_thai.md`) → 400 `MA_VI_TRI_SAI`
  "Mã vị trí chưa đúng — dán đủ mã khách gửi (vd 7PG7XRXQ+RC)". App (`choViTri`) giữ nguyên `boMaViTri` (App KH không đổi, hợp đồng không đổi).
  Mẫu "dấu mã" `MA_NUA_VOI` đặt ở `maViTri.js` cạnh `MA_DAY_DU` (một chỗ cho bộ chữ). Màn: TheKhach form sửa thêm dòng `📍 Đã xác định được vị trí giao hàng`.
  2 file máy chủ (~12 dòng) + 1 file màn (~2 dòng) + build `dist`.
- **B** — tách ở route `customers-v2.js` trước khi gọi `soDiaChi.them/sua` (gửi `ma_vi_tri` vào thân) — phải mở cổng `YEU_CAU_KHONG_HOP_LE` cho quầy
  hoặc thêm cờ; hai chỗ (POST + PUT) → nhiều dòng hơn, dễ sót đường. Loại.

## Ca thử (thêm vào `cong_cu/thu_SODIACHI1.js` mục [M] — dùng khung CSDL thật + Ahamove giả có sẵn; màn: `cong_cu/thu_SODIACHI1_GD.js` GD13d)
| Nghiệm thu | Ca |
|---|---|
| mã cuối (thư thử, ca 4) | M1: quầy THÊM "Số 8 ngách 74/3 ngõ 74 Trường Chinh, Hà Nội, 7PG7XRXQ+RC" → 201, `ma_vi_tri`=MA, chữ không mã; câu trả không có Plus Code, `co_vi_tri` |
| mã đầu (ca 5) | M2: "7PG7XRXQ+RC, 5 Ngách 2 Ngõ 165 Cầu Giấy" → mã + chữ "5 Ngách 2 Ngõ 165 Cầu Giấy" |
| mã giữa, chữ thường | M3: "Số 3 ngõ 5, 7pg7xrxq+rc, Láng Hạ" → MA in hoa, chữ "Số 3 ngõ 5, Láng Hạ"; M3b chỉ mã, không chữ → 201 (chữ không bắt buộc) |
| không mã | M4: luật cũ — "Số 9 Phố Huế" lưu, `ma_vi_tri` NULL; "Phố" → 400 DIA_CHI_CAN_CHU |
| mã nửa vời | M5: rút gọn "XRXQ+RC", 7 ký tự "PG7XRXQ+RC", cụt "7PG7XRXQ+", hai mã khác nhau → 400 MA_VI_TRI_SAI + lời "dán đủ mã"; sổ KHÔNG đổi (thêm lẫn sửa) |
| sửa địa chỉ App có vị trí | M6: quầy SỬA chữ không mã → vị trí giữ MA; M6b chữ có MA2 → vị trí = MA2, chữ tách |
| báo phí | M7: `taoBaoPhi({ dia_chi_id })` của địa chỉ M1 → gửi Ahamove giả "7PG7XRXQ+RC, Số 8 ngách …" (mã ĐẦU); M7b mặc định không đổi khi thêm địa chỉ thứ 2; địa chỉ đầu có mã → address = mã ĐẦU |
| quầy vẫn không gửi `ma_vi_tri` / `mac_dinh` | S14 cũ (giữ) |
| màn không hiện mã | M1 (câu trả quầy) + S1 cũ + GD13d (form sửa có vị trí hiện "Đã xác định được vị trí giao hàng", không Plus Code) |
| K5 — luồng hợp lệ KHÔNG bị chặn / không đổi | M8: "+ Địa chỉ khác" `taoBaoPhi({ dia_chi })` vẫn gửi mã ĐẦU; M8b App thêm chữ có mã KHÔNG `ma_vi_tri` → như cũ (bỏ mã, không vị trí); S6b App (chữ có mã + ma_vi_tri); S28h / S29b đường chuỗi cũ + tạo khách (giữ); M4 chữ thường; quầy sửa chỉ ghi chú (S7b giữ) |

## Đường song song (K4)
- `grep boMaViTri server/` → `kiemDiaChi` (sửa), `choQuay` (đọc — giữ bỏ mã), `tachMaViTri` (dùng). `datTuChuoiCu` / `themKhiTaoKhach` / bước 079 đã đi `tachMaViTri` — không đổi.
- Cửa quầy ghi sổ: chỉ `POST /:phone/dia-chi` + `PUT /:phone/dia-chi/:id` (customers-v2.js) → cả hai qua `kiemDiaChi`. App `routes/kh/diaChi.js` → `choViTri: true` — không đổi.

## Đột biến (`viec/SDC-MA-1/dot_bien.py`, khuôn SO-DIA-CHI-1)
BV-TACH-MA (quay về boMaViTri) · VS-XOA-VI-TRI-CU (đặt ma_vi_tri = null khi chữ không mã) · BV-MA-NUA-VOI (bỏ báo mã sai) ·
VS-NUA-TRUOC-TACH (soi dấu mã TRƯỚC khi tách → mã đúng cũng bị chặn) · VS-TACH-CA-APP (tách cả nhánh App) · BV-GD-VI-TRI-SUA (bỏ dòng ô sửa).

## Không đổi
Hợp đồng `/api/kh` (App không đổi; lời `MA_VI_TRI_SAI` riêng chỉ ở cửa quầy `/api/pos/v2`), bản mẫu (thẻ khách bản mẫu không có form sửa), CSDL.

## Agent phụ soát kế hoạch (11.12, chỉ đọc) — kết luận và cách xử lý
1. Ngoài Phạm vi: không. 2. Ngắn hơn: không đáng kể (mẹo "boMaViTri(c) !== c" sót mã 7 ký tự và mã cụt "XXXXXXXX+") → giữ `MA_NUA_VOI`.
3. Bổ sung: (a) "KHÔNG xoá địa chỉ" — cửa quầy không có route xoá, việc này không thêm (customers-v2.js chỉ GET / POST / PUT); (b) "ô giỏ" không hiện mã —
   khung giao đọc cùng cửa quầy `choQuay` (S1 + GD cũ khoá); (c) SỐ CA: hai bài sửa (`thu_SODIACHI1.js`, `thu_SODIACHI1_GD.js`) ghi ở `bang_chung_do.txt`;
   không bài cũ nào khoá "quầy bỏ mã" (grep `quayThem(` / `quaySua(`: không ca nào gửi chữ có mã) — 0 ca cũ phải đổi.
   (d) Phiếu "giữ cách hiện tại (bỏ mã) NHƯNG báo": hiểu là trả 400 `MA_VI_TRI_SAI` và KHÔNG lưu — báo trước khi lưu thì nhân viên dán lại đủ mã; lưu
   rồi mới báo sẽ để lại một địa chỉ "chưa có vị trí" im lặng đúng như lỗi gốc.
4. Song song: không sót. Độ dài: `DIA_CHI_QUA_DAI` kiểm TRƯỚC `MA_NUA_VOI` (chữ > 200 không tới phép soi) — vòng sửa 2 lỡ đảo thứ tự,
   vòng sửa 4 đặt lại, ca M11 + đột biến VS-SOI-TRUOC-DAI khoá.
   ~~Chặn nhầm chỉ khi chữ có 4–8 chữ số 2–9 dính "+"~~ — SAI (soát lần 1): mẫu có cờ `i` và bộ chữ CFGHJMPQRVWX nên "Toà CFGH+", "Căn 2229+ 2230"
   cũng bị chặn. Vòng sửa 1 siết mẫu: 4–7 ký tự + "+" + 2–3, hoặc 8 ký tự + "+" + 0–3; ca K5 M9 khoá 5 chữ hợp lệ có "+".
   ĐÃ THAY ở vòng sửa 2 (mẫu vòng 1 để lọt "PG7XRXQ+", "XRXQ+R"): 4–7 + "+" + 1–3, hoặc 7–8 + "+" + 0–3. Hai danh sách đo được (mã sai còn lọt;
   chữ hợp lệ bị chặn) ghi ở `trang_thai.md` mục Vòng sửa 4.
