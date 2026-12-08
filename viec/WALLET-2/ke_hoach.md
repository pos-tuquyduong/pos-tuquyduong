# WALLET-2 — kế hoạch

Phiếu: thêm `khach.the_vi` (true | false) vào `GET /api/kh/toi`, MỘT hàm `theViDungDuoc()` dùng chung với cửa `/the-vi`. Chỉ thêm trường đọc, không tiền → chạy thẳng.

## Code đã đọc (lượt này)
- `server/utils/theVi.js:26-43` `docChungChi()` (null khi thiếu biến / .p12 hỏng / WWDR rác) · `:45` `daCai()` · `:46` `theViBat()` (pos_settings `the_vi_bat` = '1') · `:63` exports.
- `server/routes/kh/index.js:263-276` `GET /toi` (khach = `themHoaDon({ ...hoSo, qr, hang, so_du_vi, qua_chao_mung, co_mat_khau, co_pin, gioi_thieu, dong_y_phien_ban })`)
  · `:291-302` `cuaTheVi`: `theViBat()` → 404 · `docChungChi()` → 503 · `giuLuotTheVi` → 429 · `dungThe(…, cc)`.
- Người dùng khác của theVi: `server/routes/kh/quay.js:43` (`daCai()`, `theViBat()` — cửa trạng thái nhân viên, KHÔNG đổi), `server/routes/settings.js:20` (`KHOA_BAT`).
- Bài thử khoá ĐÚNG danh sách khoá `khach` của `/toi` (so BẰNG): `cong_cu/thu_KH1.js:442` (16 khoá), `cong_cu/thu_ANHMON2.js:213` (16 khoá) → LUAT §6.7: sửa
  đúng dòng danh sách thêm `the_vi`, vẫn so BẰNG; bản mới đỏ trên gốc (gốc không có `the_vi`) → bài sửa thường, có `SỐ CA`.
  `thu_HOSO2.js:143` chỉ kiểm có / không `hoa_don` — không đổi. `thu_HOPDONG_KH.js` tự kiểm `khach.the_vi` có mặt khi khối máy đọc ghi nó (`coDuong`: `dau in o`).

## Phần 1 — hàm chung `theViDungDuoc()` (server/utils/theVi.js)
- **A (chọn):** `async theViDungDuoc()` → `{ cc }` khi dùng được · `{ loi: 'KHONG_TIM_THAY' }` khi tắt (xét TRƯỚC, không đọc chứng chỉ) · `{ loi: 'THE_VI_CHUA_CAI' }`
  khi bật mà chưa cài. Trả kèm `cc` để `/the-vi` ký thẻ không phải đọc chứng chỉ lần hai (A1 "không đọc hai lần thừa"). `/toi`: `the_vi = !!kq.cc`. ~6 dòng.
- **B:** `theViDungDuoc()` trả boolean, `/the-vi` vẫn tự gọi `theViBat()` + `docChungChi()` để biết 404 hay 503 → hai vị từ lệch được nhau, và đọc chứng chỉ hai lần
  nếu `/the-vi` gọi cả hàm boolean lẫn `docChungChi()`. Trái A1 ("cửa /the-vi dùng chính hàm này để quyết 404 / 503"). Loại.

## Phần 2 — cửa (server/routes/kh/index.js)
- `cuaTheVi`: hai dòng `theViBat()` / `docChungChi()` → `const { cc, loi } = await theVi.theViDungDuoc(); if (loi) return bao(res, loi);` — thứ tự 404 → 503 → 429 giữ nguyên.
- `/toi`: thêm `the_vi: await coTheVi()` sau `dong_y_phien_ban` (trước `hoa_don` của themHoaDon). `coTheVi` = `theViDungDuoc().then((t) => !!t.cc, lỗi → log + false)`.
  Không gọi `giuLuotTheVi`, không `dungThe`. ~5 dòng.
- **B (loại):** tính `the_vi` trong `hoSo()` → lan sang xác minh / PUT /toi (phiếu chỉ cho /toi) và hoSo là hàm đồng bộ.

## Phần 3 — hợp đồng v44 (HOP_DONG_API_KH.md)
PHIEN_BAN 44 + NGAY; dòng bảng `GET /toi` thêm `the_vi` (v44); mục "### Ghi chú v44 — `khach.the_vi`"; khối máy đọc `phien_ban: 44`, `/toi` `tra` thêm `"khach.the_vi"`;
nhật ký `- v44 · 07.12.2026 · WALLET-2 …` (ghi rõ v43 = ANH-APP-1 đang gộp). Không đổi cửa `/the-vi`, không mã lỗi mới.

## Phần 4 — bài thử `cong_cu/thu_WALLET2.js` (mới, ~150 dòng) + đăng ký trong `kiem_tra_truoc_khi_giao.js` (thêm `chayBaiThat`)
Khuôn `thu_WALLET1.js` (kho tạm, chứng chỉ GIẢ tự sinh, `--may-chu` cho bản sao đột biến). Hợp đồng đọc ở `<thư mục cha của --may-chu>/HOP_DONG_API_KH.md`.
Đếm lần đọc chứng chỉ: bọc `forge.pkcs12.pkcs12FromAsn1` (một bản node-forge chung). Lỗi đọc cài đặt: bọc `db.queryOne` TRƯỚC khi nạp route, ném khi tham số là `the_vi_bat`.

| Nghiệm thu | Ca |
|---|---|
| A1 một hàm, /the-vi dùng nó, thứ tự 404 → 503 | T1 `theVi.js` xuất `theViDungDuoc`; `index.js` gọi nó ở `/toi` và `cuaTheVi`, không còn gọi trực tiếp `theViBat()` / `docChungChi()` · T4 bảng 404/503/200 (dưới) |
| A1 không đọc chứng chỉ hai lần | T5 bật + cài: `/the-vi` 200 đọc .p12 ĐÚNG 1 lần; `/toi` đọc ĐÚNG 1 lần; tắt + cài: `/toi` đọc 0 lần |
| A2 `the_vi` boolean luôn có | T2 bảng chân lý 5 trạng thái (chưa đặt + cài · tắt + chưa cài · tắt + cài · bật + chưa cài · bật + cài): `typeof === 'boolean'`, chỉ ca cuối `true` |
| A2 không tốn lượt | T6 bật + cài: 10 lần `/toi` rồi `/the-vi` → 200 (đủ 10 lượt nếu /toi có đếm thì lượt này là thứ 11 → 429) |
| A2 lỗi đọc cài đặt → false | T7 queryOne(`the_vi_bat`) ném: `/toi` 200 + `the_vi === false` + các khoá khác vẫn đủ |
| A4 K5 /the-vi như cũ | T4 cùng 5 trạng thái: 404 · 404 · 404 · 503 · 200 (tắt + chưa cài → 404, không 503) |
| A4 /toi không token | T3 → 401 KH_TOKEN_SAI |
| A4 khoá khach | T8 khoá `khach` của /toi = ĐÚNG 16 khoá cũ + `the_vi` (so BẰNG, công tắc hoá đơn tắt) |
| A3 hợp đồng | T9 PHIEN_BAN ≥ 44, khối máy đọc `/toi` có `khach.the_vi`, dòng bảng `/toi` có `the_vi`, có "Ghi chú v44", nhật ký `- v44 · … WALLET-2`; khối máy đọc `/the-vi` không đổi (token true, tep pkpass) |
| A3 `thu_HOPDONG_KH.js` khớp | chạy trong `npm test` (tự kiểm `khach.the_vi` có mặt) |
| A4 đột biến | `viec/WALLET-2/dot_bien.py` (dưới) |
| A5 thư App KH | `viec/WALLET-2/TRA_LOI_APPKH.md` |

Bài sửa (§6.7): `thu_KH1.js:442`, `thu_ANHMON2.js:213` thêm `the_vi` vào danh sách → đỏ trên gốc, `SỐ CA` cho cả ba bài.

## Đột biến (dot_bien.py — khuôn viec/WALLET-1/dot_bien.py, chép server/ + HOP_DONG ra thư mục tạm)
BV-WALLET2-TOI (bỏ trường) · VS-WALLET2-BO-VE-BAT (`/toi` dùng `daCai()`) · VS-WALLET2-BO-VE-CAI (`/toi` dùng `theViBat()`) · VS-WALLET2-HAM-BO-VE-BAT (bỏ dòng công tắc
trong hàm) · VS-WALLET2-HAM-BO-VE-CAI (hàm coi bật = dùng được) · VS-WALLET2-DAO-THU-TU (chứng chỉ trước công tắc) · VS-WALLET2-DOC-KHI-TAT (đọc chứng chỉ trước rồi mới
xét công tắc — thứ tự lỗi giữ) · VS-WALLET2-DOC-HAI-LAN (`/the-vi` đọc lại chứng chỉ) · VS-WALLET2-TOI-TON-LUOT · BV-WALLET2-BAT-LOI (bỏ bắt lỗi → /toi 500) ·
VS-WALLET2-CHUOI (`'true'` thay boolean) · BV-WALLET2-CUA-HAM-CHUNG (`/the-vi` quay về hai dòng cũ) · BV-WALLET2-HD-MAY-DOC · BV-WALLET2-HD-PHIEN-BAN.

## Đường song song (K4)
- `quay.js:43` cửa trạng thái nhân viên dùng `daCai()` / `theViBat()` riêng — đó là hai thông tin riêng cho Cài đặt (đã cài? đã bật?), không phải "dùng được"; giữ.
- `hoSo()` dùng cho xác minh / mật khẩu / PUT /toi — KHÔNG thêm `the_vi` (phiếu chỉ /toi; danh sách trắng của các cửa đó trong thu_HOSO2 / thu_KH1 giữ).
- Neo đột biến cũ `viec/WALLET-1/dot_bien.py` (BV-WALLET-CONG-TAT, BV-WALLET-503, VS-WALLET-DEM-CA-503) trỏ vào hai dòng của `cuaTheVi` sẽ đổi → sau vá chúng
  thành HỎNG (neo không khớp). Đó là hồ sơ việc cũ (ngoài Phạm vi `viec/WALLET-2/**`) → ghi Phát hiện; các vế đó được đột biến mới của WALLET-2 phủ lại.

## Luồng hợp lệ phải KHÔNG bị chặn (K5)
- `/the-vi` 200 / 404 / 503 / 429 y như trước → `thu_WALLET1.js` chạy nguyên (`npm test`) + T4.
- `/toi` mọi khoá cũ giữ (T8, thu_KH1, thu_ANHMON2, thu_HOPDONG_KH); lỗi cài đặt không làm `/toi` 500 (T7).
- Cửa trạng thái nhân viên không đổi (thu_WALLET1 [G]).

## Ngân sách
~10 dòng code (phiếu ~25) · ~150 dòng thử (phiếu ~120 — thêm vì phần dựng chứng chỉ giả + server chép từ WALLET1).
