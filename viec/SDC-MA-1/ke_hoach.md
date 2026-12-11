# SDC-MA-1 — kế hoạch (ngắn — chủ quán chốt cách sửa 11.12 18:58, chat duyệt thay: làm thẳng)

## Code thật đã đọc (11.12)
- `server/utils/soDiaChi.js` `kiemDiaChi`, nhánh `'chu' in b`: `boMaViTri(c)` — CẮT mã khỏi chữ cho cả App lẫn quầy → địa chỉ quầy dán mã lưu "chưa có vị trí".
- `server/utils/maViTri.js` đã có `tachMaViTri` (một mã ĐẦY ĐỦ → `{ ma IN HOA, chu còn lại }`, rút gọn / 2 mã khác nhau → không tách) + `MA_DAY_DU`.
- `sua()` chỉ UPDATE cột có trong `k.cot` → chữ không mã thì không đụng `ma_vi_tri` (giữ vị trí App ghi) nếu ta KHÔNG đặt `cot.ma_vi_tri`.
- Báo phí `dia_chi_id` → `ghepDiaChi(so)` (mã ĐẦU) — không cần đổi. Cửa quầy `choQuay` không trả mã — không đổi.
- `client/src/components/TheKhach.jsx` form sửa: ô Phường ẩn khi `co_vi_tri`, KHÔNG có dòng báo "đã có vị trí".

## Phương án
- **A (chọn)** — `kiemDiaChi` nhánh `chu`: quầy (`!choViTri`) → `tachMaViTri(c)`; có mã → `cot.ma_vi_tri = mã`; không mã → không đặt (giữ vị trí cũ).
  Chữ còn lại vẫn mang dấu mã (4–8 ký tự bộ Plus Code + "+" + 0–3 ký tự: mã rút gọn / cụt / hai mã khác nhau) → 400 `MA_VI_TRI_SAI`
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
