# MANKHACH-2c — Kế hoạch (CHỜ DUYỆT)

## 0 · Nói gọn cho chủ quán

Hôm nay khi trừ tài khoản, nhân viên **xoay máy quầy** cho khách bấm PIN. Việc này cho khách bấm PIN **ngay trên màn khách** (máy tính bảng quay
về phía khách): màn khách hiện bàn phím, khách bấm xong thì PIN đi lên máy chủ, máy chủ giữ **trong bộ nhớ, một lần, tối đa 60 giây**, máy quầy lấy
về rồi gửi đi thu **đúng như hôm nay** — chỗ kiểm PIN và luật "sai 5 lần khoá 15 phút" **không đổi một dòng**. Máy quầy vẫn có nút
**"Nhập trên máy này"** (màn khách mất mạng / không ghép → nhập như cũ). Có **5 chỗ bạn cần xác nhận** (mục 4) — mình ghi sẵn đề xuất.

## 1 · Hiện trạng (đọc code 18.12, HEAD `aac6ae7`)

| Chỗ | Đã có (file:dòng) |
|---|---|
| Hỏi PIN ở quầy | `BanHangMoi.jsx:437–440` `thu()`: có số trừ tài khoản (`soDuDung + soDuMeDung > 0`) → `setHoiPin({ kieu: 'nhap' })`. Hai bước PIN (khách rồi mẹ) `:442–447` `buocPin` / `nhapPin`. Khách chưa có PIN → `kieu: 'dat'` (đặt 2 lần, `datPinQuay` `:448–456`). Bỏ → `boTruTaiKhoan` `:458` (về cách trả mặc định). |
| Bàn phím quầy | `BanHang/ManPin.jsx:1–47` — "Xoay máy cho khách tự nhập", chấm ●, ⌫, Xác nhận, "Bỏ trừ tài khoản". Dựng lại theo `key={kieu-i-loi}` (`BanHangMoi.jsx:698`). |
| Kiểm PIN (một chỗ) | `giuCho.js:99–103` (trong `taoPhien`, ngoài giao dịch) → `pinKhach.js:50–62` `kiemPin` (băm bcrypt, giữ lượt trước khi so, `PIN_SAI_TOI_DA` 5 / `PIN_KHOA_PHUT` 15). Quầy gửi `pin` / `pin_me` trong thân `POST /thanh-toan/phien` (`tinh.js` `thanPhien`). Lỗi → `xuLyLoiPin` (`tinh.js:435`): `PIN_SAI` nhập lại · `PIN_DANG_KHOA` về giỏ · `CHUA_CO_PIN` đặt PIN. |
| Màn khách | `manKhach.js:228–248` `trangThai`: phiên QR → "Cảm ơn" (8 s) → bước thu `B` (2b) → chọn voucher → rảnh. Bước thu tài khoản chỉ `cho_pin` (`:272`, chủ quán Q5 b). `ManThu.jsx:36–43` vẽ "Thanh toán bằng tài khoản · Mời nhập PIN" — **không có bàn phím**, không có cửa nhận PIN. |
| Cổng màn khách | `routes/man-khach.js:29–39` `canKhoaMan` (khoá `X-Man-Khach-Khoa` → `req.manKhach.quay_id` lấy từ KHOÁ, không từ thân). Nhịp chạm `NHIP_CHAM_MS` 300 ms theo máy (`manKhach.js:46, 393–397`). |
| Log | `index.js` (dòng `Request logging`) chỉ ghi `req.path` (không query, không thân); `database.js:1588` `[CHAM]` bỏ tham số + đoạn có chữ số, không thân. `bao()` trong route chỉ log `err.message`. |
| `manKhach.js` | 473 dòng — thêm ~60 dòng sẽ vượt ~500 → **tách theo việc** sang file mới (LUAT §3). |
| Bản mẫu | `ban_mau_pos.html` **không có** bước trừ tài khoản / PIN ở màn Bán hàng (grep "Trừ tài khoản" → 0); khung Màn khách `:1414–1444` (2b) có giỏ / tiền mặt / QR / Cảm ơn. 421 phép xanh. |

## 2 · Thiết kế — phương án và chọn

### Phần A — đường đi của PIN (máy chủ)

- **PA A1 (chọn — đúng phiếu): quầy lấy PIN về rồi gửi kèm `taoPhien` như hôm nay.** File mới `server/utils/pinManKhach.js` (~65 dòng), bộ nhớ
  `Map quay_id → R`, `R = { luot, buoc: 'khach'|'me', lai, pin, pinLuc, luc, huy }`:
  - `moPin(quayId, { buoc, lai }, nguoi)` (quầy, JWT): tạo `luot` (bí mật, trả quầy) + `ma_luot` (công khai, màn khách thấy) ngẫu nhiên
    (`crypto.randomBytes`), ghi `nguoi` = tài khoản nhân viên mở; thay R cũ của quầy đó (xoá cả PIN cũ nếu có). `layPin` / `dongPin` chỉ nhận đúng
    `luot` + đúng `nguoi`.
  - `ghiPin(may, { ma_luot, pin, huy })` (màn khách, khoá màn): quầy LẤY TỪ KHOÁ; `ma_luot` phải khớp R đang mở (số gõ cho lượt cũ không rơi vào lượt
    mới — bước mẹ / đơn sau). Huỷ chỉ nhận khi R chưa có PIN và chưa `da_lay`. Nhịp chạm như `latTuMan` (dùng chung hàm nhịp). Chỉ nhận khi R còn sống,
    chưa có PIN, chưa huỷ; `pin` phải `/^\d{4}$/` (chỉ kiểm dạng — KHÔNG so PIN, màn khách không nhận được "đúng / sai"). Ghi một lần: lần 2 → 409.
    `huy: true` → R.huy. Trả `{ ok: true }` — **không bao giờ trả lại PIN**.
  - `layPin(quayId, luot)` (quầy, JWT): `luot` khác / không có R → `{ het: true }`; huỷ → `{ huy: true }` + xoá R; có PIN còn hạn → `{ pin }` rồi **xoá
    PIN ngay** (R chuyển `da_lay` để màn khách hiện "Đang kiểm tra PIN…"); chưa có → `{ cho: true }` (+ làm mới `luc`).
  - `dongPin(quayId, luot)`: xoá R (quầy chuyển nhập tay / bỏ / xong).
  - Hạn: R chết khi quầy không hỏi quá `SONG_GIAY` (10 s, như QUET-2); PIN chết sau `HAN_PIN_GIAY = 60` (đề xuất phiếu) — kiểm lúc đọc **và** một
    `setTimeout(...).unref()` xoá hẳn khỏi bộ nhớ. Tối đa `TOI_DA_QUAY_NHO` quầy (như `boNhoThu`).
  - Routes (`man-khach.js`, +4 dòng): `POST /quay/pin-mo`, `POST /quay/pin-lay` (thêm `Cache-Control: no-store`), `POST /quay/pin-dong` — `authenticate`;
    `POST /pin` — `canKhoaMan`. PIN chỉ đi trong **thân POST** (log ghi đường dẫn, không thân).
  - `trangThai` (`manKhach.js`, ~6 dòng): SAU phiên QR, TRƯỚC "Cảm ơn" hỏi `pinManKhach.trangThaiPin(quayId)` → `{ ma_luot, buoc, lai, da_gui }`
    (KHÔNG có `pin`, `luot`; `ma_luot` là mã CÔNG KHAI khác `luot`) → `che_do: 'thu'`, `thu = B ? dungBuocThu(B) : { cach: 'tai_khoan' }` + `nhap_pin`.
    Trước "Cảm ơn": đơn trước vừa xong < 8 s mà đơn sau trừ tài khoản thì màn khách phải hiện bàn phím ngay; sau QR: R sót (rớt `dongPin`) không che mã QR
    (sửa sau soát kế hoạch, mục 8).
- **PA A2 (bỏ): máy chủ tự thay PIN** — quầy gửi `taoPhien` kèm "lấy PIN từ màn khách lượt X", máy chủ rút PIN từ bộ nhớ (PIN không quay về máy quầy).
  Kín hơn một bước, nhưng phải sửa `giuCho.js` / route thanh toán (đường tiền đang chạy đúng; gửi lại cùng `ma_gui` của KET-NOI-1, đường `PIN_SAI`
  nhập lại đều phải tính lại) — phiếu Cấm đổi chỗ kiểm PIN. Máy quầy hôm nay vốn đã thấy PIN (khách bấm trên máy quầy) nên A1 **không lộ thêm**
  so với hôm nay. Ít dòng hơn A2 ~30 dòng, không đụng đường tiền → chọn A1.

### Phần B — máy quầy (`ManPin.jsx`, `BanHangMoi.jsx`, `MaGhep.jsx`, `utils/api.js`, `tinh.js`)

- **PA B1 (chọn): chờ màn khách nằm TRONG `ManPin`** (thêm prop tuỳ chọn `manKhach`; không truyền = y như hôm nay). `ManPin` vốn dựng lại theo
  `key` mỗi bước / mỗi lần sai → vòng đời tự đúng: dựng (`kieu === 'nhap'` + có màn khách ghép) → `moPin` → hỏi `layPin` mỗi ~1 s → có PIN gọi
  `onXong(pin)` (đường `nhapPin` cũ, không đổi) · `huy` gọi `onBo` (= `boTruTaiKhoan`, về bước chọn cách trả) · lỗi mạng / `het` → tự chuyển
  bàn phím quầy. Gỡ (đổi bước, sai PIN — `key` có đếm lần, mục 8 — xong) → `dongPin`. Hiện: "Đang chờ khách nhập PIN trên màn khách" + nút **"Nhập trên máy này"** (gọi
  `dongPin`, vẽ bàn phím cũ) + "Bỏ trừ tài khoản". Lần sai: dựng lại (`lan` mới) → `moPin({ lai: true })` → màn khách "PIN chưa đúng — mời nhập lại".
  `kieu === 'dat'` (khách chưa có PIN) → **giữ bàn phím quầy** (Q2). ~40 dòng `ManPin`; `BanHangMoi` ~5 dòng: truyền `manKhach` (khi `coManKhach`),
  `buoc` (`buocPin[hoiPin.i]`), `lai` (chỉ khi PIN SAI — cờ riêng, không suy từ chữ `loi`), và **đếm lần** `lan` trong `hoiPin` + `key` (mục 8, lỗi nặng).
- Hàm thuần `xetLayPin(r)` trong `tinh.js` (`'nhan' | 'huy' | 'cho' | 'tay'`) — có bài thử (lỗi mạng / `het` → `'tay'`).
- `MaGhep.jsx` `useQuayManKhach`: thêm `moPin`, `layPin`, `dongPin` (qua `goi` sẵn có — lỗi nuốt im). `api.js` `manKhachApi`: 4 dòng (`moPin`,
  `layPin`, `dongPin`, `guiPin` cho màn khách).
- **PA B2 (bỏ):** vòng hỏi đặt ở `BanHangMoi` (effect theo `hoiPin`) — phải tự làm lại vòng đời mà `key` của `ManPin` đã cho sẵn; file 703 dòng thêm
  ~25 dòng. B1 ít dòng hơn.

### Phần C — màn khách (`BanPhimPin.jsx` mới, `ManThu.jsx`, `api.js`)

- `BanPhimPin.jsx` (~45 dòng): "Mời quý khách nhập PIN" (bước mẹ: "Mời nhập PIN tài khoản mẹ" — **không tên**, Q3) · chấm ● theo số đã gõ (không bao giờ
  vẽ chữ số đã gõ) · phím **cố định** 1–9, 0 (Q1) · ⌫ Xoá · **Huỷ** · **Xác nhận** khi đủ 4 số (Q4). PIN chỉ ở state của thành phần (không
  `localStorage`, không log), gửi xong xoá state. `lai` → "PIN chưa đúng — mời nhập lại". `da_gui` → "Đang kiểm tra PIN…" (ẩn phím).
- `ManThu.jsx` nhánh `tai_khoan`: có `thu.nhap_pin` → cột trái là `BanPhimPin` thay câu "Mời nhập PIN"; hoá đơn chỉ vẽ khi có `thu.mon` / `thu.tong`
  (R sống mà không có bước thu → chỉ bàn phím). Không `nhap_pin` → y như 2b (giữ bài `thu_MANKHACH2b.js`).
- NT4: sau PIN đúng không đổi gì — "Trừ tài khoản −X" vẫn chỉ ở "Cảm ơn" sau chốt (`dungCamOn`, 2b).

### Phần D — bản mẫu (NT5, chat duyệt thay theo 18.12 Q4)

- **PA D1 (chọn):** bản mẫu chưa có bước trừ tài khoản → thêm vào khung **📺 Màn khách** một nút giả lập "▶ Quầy hỏi PIN khách" (chỉ khung này, không
  đổi hành vi nào khác của màn Bán hàng trong bản mẫu): khung vẽ bàn phím cố định + chấm + Xoá / Huỷ / Xác nhận; dưới khung dòng quầy "Đang chờ khách
  nhập PIN trên màn khách · [Nhập trên máy này]". Huỷ → về giỏ; "Nhập trên máy này" → khung về "Mời nhập PIN" không phím. `thu/thu_mankhach.js`
  +~7 phép (421 → ~428, 0 hỏng); `DAC_TA.md` sửa hàng Màn khách + số phép. ~45 dòng html + ~40 dòng thử.
- **PA D2:** không sửa bản mẫu, chỉ ghi `DAC_TA.md`. Ít dòng hơn nhưng trái luật CLAUDE.md §9 (đổi màn Bán hàng → sửa bản mẫu trước) → không chọn.

## 3 · Bài thử ↔ nghiệm thu

Bài mới `cong_cu/thu_MANKHACH2c.js` (khuôn `thu_MANKHACH2b.js`: kho tạm thật, route thật, `taoPhien` thật; `ManPin.jsx` / `BanPhimPin.jsx` / `ManThu.jsx`
THẬT dựng bằng esbuild + react-dom/server; `tinh.js` thuần). + 1 dòng `chayBaiThat` trong `kiem_tra_truoc_khi_giao.js`. Đỏ trên gốc: chưa có
`/pin`, `/quay/pin-*`, `BanPhimPin.jsx`, `xetLayPin`.

| NT | Ca |
|---|---|
| 1 | A1 `moPin` → `trang-thai` màn khách: `che_do 'thu'`, `nhap_pin.buoc 'khach'`, HTML `ManThu` có 10 phím số + "Mời quý khách nhập PIN" · A2 `ManPin` có `manKhach` → HTML "Đang chờ khách nhập PIN trên màn khách" + "Nhập trên máy này" + KHÔNG phím số · A3 `ManPin` không `manKhach` / `kieu 'dat'` → bàn phím quầy như cũ (K5) · A4 `xetLayPin(lỗi mạng)` / `{het}` → `'tay'` (màn khách mất kết nối → quầy nhập tay) |
| 2 | B1 màn khách gửi 4 số → quầy `layPin` đúng `luot` nhận đúng PIN · B2 lấy lần 2 → không có PIN · B3 quá 60 s (đồng hồ giả) → `het`/không PIN · B4 màn khách quầy A gửi khi chỉ quầy B mở → 409, `layPin` quầy B không có · B5 `luot` sai (cùng quầy) → không PIN · B6 khoá màn sai / thu hồi → 401 · B7 không JWT → 401 cho `/quay/pin-*` · B8 quét **mọi** câu trả lời của luồng (`/pin`, `trang-thai`, `/quay/gio`, `/quay/thu`, `/quay/voucher`, `pin-mo`, `pin-dong`) + toàn bộ console bắt được: không chứa chuỗi PIN (PIN chọn `7391` — khác mọi số tiền / id) · B9 `pin-lay` có `Cache-Control: no-store` · B10 không bảng / dòng kho nào chứa PIN (quét mọi bảng kho tạm) · B11 PIN qua màn khách → `taoPhien` thật: đúng → phiên tạo, sai → `PIN_SAI`; 4 lần sai qua màn khách + 1 lần sai gõ quầy → lần sau `PIN_DANG_KHOA` 423 (đếm chung) · B12 dạng lạ (`'12345'`, `'12a4'`, số) → 400, không ghi · B13 ghi lần 2 đè → 409, PIN lần 1 giữ nguyên · B14 chạm < 300 ms → 429 |
| 3 | C1 HTML `BanPhimPin` thứ tự phím cố định `1…9,0` · C2 gõ 3 số → 3 chấm ●, KHÔNG chữ số đã gõ trong HTML · C3 có Xoá, Huỷ; Xác nhận tắt khi < 4 số · C4 Huỷ (`/pin {huy}`) → `layPin` `huy` → `xetLayPin` `'huy'` → quầy gọi `onBo` (về chọn cách trả — dò chuỗi `onBo={boTruTaiKhoan}` giữ nguyên) |
| 4 | D1 sau PIN đúng, phiên tài khoản chốt → `trang-thai` "Cảm ơn" có `tru_tai_khoan`; TRƯỚC đó (nhap_pin / da_gui) không có số trừ, còn lại, số dư (số dư chọn khác mọi số tiền) |
| 5 | E1 `bash ban_mau_pos/chay_thu.sh` ≥ 428 đạt · 0 hỏng; phép mới trong `thu_mankhach.js`: nút giả lập → bàn phím cố định + dòng quầy "Đang chờ khách nhập PIN trên màn khách"; Huỷ → giỏ; "Nhập trên máy này" → không phím |

Thêm: F1 `trang-thai` có R sống + "Cảm ơn" đơn trước còn trong 8 s → bàn phím thắng · F2 bước mẹ → "tài khoản mẹ", không tên mẹ / tên khách
(cài đặt hiện tên tắt) · F3 R không ai hỏi > 10 s → màn khách về bước thu (không kẹt bàn phím).

**Luồng hợp lệ phải KHÔNG bị chặn (K5):** không ghép màn khách → `ManPin` y cũ (A3) · màn khách lỗi / `pin-mo` 500 → quầy nhập tay (A4) · "Nhập trên
máy này" → `nhapPin` cũ · khách chưa có PIN → đặt PIN ở quầy (A3) · khách không tài khoản / ví 0 / ví không đủ → không hỏi PIN (đường `thu()` không
đổi — dò chuỗi `:439`) · bài cũ xanh nguyên: `thu_MANKHACH1.js`, `thu_MANKHACH2b.js` (nhánh `tai_khoan` không `nhap_pin`), `thu_BH2.js`, `thu_QUET2.js`.
`thu_QUET2b.js` N2 dò ĐÚNG danh sách trả của `useQuayManKhach` → sửa dòng danh sách trắng thêm `moPin, layPin, dongPin` (LUAT §6.7, vẫn so bằng);
bản sửa ĐỎ trên gốc → là bài sửa thường (§6.8–6.9), ghi `SỐ CA`, không vào `## Bài thử cũ sửa`.

**Đột biến** (`viec/MANKHACH-2c/dot_bien.py`, từng tên, có đối chứng):

| Chỗ vá | Đột biến |
|---|---|
| R trong `trangThai` | `BV-KHONG-BAN-PHIM` (bỏ nhánh R) · `VS-PIN-RA-TRANG-THAI` (trả cả `pin`) · `VS-CAM-ON-THANG` (R đặt sau "Cảm ơn") |
| `layPin` | `VS-LAY-HAI-LAN` (không xoá PIN) · `VS-KHONG-KIEM-LUOT` · `VS-KHONG-HAN-60` · `BV-KHONG-NO-STORE` |
| `ghiPin` / `/pin` | `VS-QUAY-TU-THAN` (quầy từ thân yêu cầu) · `BV-KHONG-KHOA-MAN` (bỏ `canKhoaMan`) · `VS-GHI-DE` · `VS-TRA-PIN-CHO-MAN` · `VS-KHONG-KIEM-DANG` · `BV-KHONG-NHIP-CHAM` · `VS-LOG-PIN` (console in thân) |
| `/quay/pin-*` | `BV-QUAY-KHONG-JWT` |
| quầy | `BV-QUAY-KHONG-CHO` (`ManPin` bỏ nhánh chờ) · `VS-HUY-KHONG-VE` (`xetLayPin` huỷ → `'cho'`) · `VS-MAT-MANG-KET` (lỗi mạng → `'cho'`) |
| màn khách | `VS-HIEN-SO-GO` (vẽ chữ số thay chấm) · `VS-PHIM-XAO` (xáo phím khi Q1 = cố định) |

**Đường song song (K4):** (1) `DoiQua.jsx` (màn Khách hàng › đổi quà) cũng dùng `ManPin` + `kiemPin` (`doiQua.js:130`) — prop `manKhach` tuỳ chọn nên
không truyền = không đổi; có làm hay không: Q5. (2) Hai bước PIN khách → mẹ: mỗi bước một R (`key` của `ManPin` đổi theo `i`). (3) PIN chủ quán
(`HoiPin`, `pinChuQuan.js`) — KHÔNG phải PIN khách, không đụng. (4) App KH đổi PIN (`kh/matKhau.js`) — không đụng (`/api/kh` Cấm). (5) Màn cũ
`/?man=cu` không ghép màn khách — không đụng.

**Soát bảo mật CÓ** — các điểm cho `/soat-bao-mat` đọc kỹ: không oracle PIN ở cửa màn khách (B12–B13: màn khách không biết đúng / sai); `luot` không đoán
được; không đường nào đưa PIN vào kho / log / câu trả lời khác `pin-lay`; màn khách bị lấy cắp khoá chỉ chèn được ≤ 1 PIN mỗi lần quầy mở (→ rủi ro 3).

## 4 · Câu hỏi cho chủ quán (đề xuất sẵn — chỉ cần xác nhận)

- **Q1 · Bàn phím cố định hay xáo trộn?** **Đề xuất: cố định** (1–9, 0 như máy quầy / máy ATM). Lý do: khách lớn tuổi bấm nhanh, quen tay; xáo phím
  chỉ chống người nhìn TAY từ xa, không chống người nhìn thấy phím; đã có chặn "sai 5 lần khoá 15 phút" và màn khách không bao giờ biết PIN đúng /
  sai (không dò được). Chọn xáo nếu bạn lo người đứng sau nhìn vị trí ngón tay.
- **Q2 · Khách CHƯA có PIN (đặt PIN lần đầu):** **đề xuất giữ ở máy quầy** như hôm nay (gõ 2 lần, nhân viên xoay máy). Đặt PIN trên màn khách là đổi
  đường GHI PIN — việc khác, soát riêng.
- **Q3 · Bước PIN tài khoản mẹ** trên màn khách ghi **"Mời nhập PIN tài khoản mẹ"**, không tên ai (người đứng sau không biết tên). Đề xuất như vậy.
- **Q4 · Gửi PIN khi nào?** **Đề xuất: nút "Xác nhận"** khi đủ 4 số (khách kịp sửa, giống máy quầy) — không tự gửi khi đủ 4 số.
- **Q5 · Đổi quà ở màn Khách hàng** (`DoiQua.jsx`) cũng hỏi PIN khách bằng xoay máy quầy. **Đề xuất: để sau** — màn Khách hàng không giữ mã ghép màn
  khách; việc này chỉ làm màn Bán hàng (NT1 "Trừ tài khoản"). Nếu bạn muốn làm luôn: +~10 dòng (truyền `manKhach` vào `DoiQua`), +2 ca thử.

## 5 · Ngân sách (ước)

| Phần | File | Dòng |
|---|---|---|
| A | `server/utils/pinManKhach.js` (mới) · `routes/man-khach.js` · `manKhach.js` `trangThai` | ~65 · ~5 · ~6 |
| B | `ManPin.jsx` · `BanHangMoi.jsx` · `MaGhep.jsx` · `api.js` · `tinh.js` | ~45 · ~5 · ~4 · ~4 · ~14 |
| C | `ManKhach/BanPhimPin.jsx` (mới) · `ManThu.jsx` · `manKhach.css` | ~45 · ~8 · ~10 |
| D | `ban_mau_pos.html` · `thu/thu_mankhach.js` · `DAC_TA.md` | ~45 · ~40 · ~2 |
| Thử | `cong_cu/thu_MANKHACH2c.js` + 1 dòng `kiem_tra_truoc_khi_giao.js` + `thu_QUET2b.js` N2 | ~280 · 1 · 2 |
| | **Tổng** | **~590** (sau soát kế hoạch, mục 8) + `client/dist` build |

`manKhach.css` nằm trong `client/src/pages/**` (Phạm vi). `thu/thu_mankhach.js` nằm dưới `ban_mau_pos/thu/` — Phạm vi chỉ ghi `ban_mau_pos/ban_mau_pos.html`,
`DAC_TA.md`, `chay_thu.sh` → **xin thêm `ban_mau_pos/thu/thu_mankhach.js` vào Phạm vi** (2b đã sửa đúng file này cho khung Màn khách).

## 6 · Rủi ro

1. Sau khi quầy lấy PIN, màn khách có thể hiện "Thanh toán bằng tài khoản · Mời nhập PIN" (bước thu 2b) khoảng ≤ 1 s trong lúc chốt, rồi sang "Cảm ơn"
   — giống hôm nay của 2b; R giữ `da_lay` ("Đang kiểm tra PIN…") tới khi quầy `dongPin` để thu ngắn khoảng này.
2. Máy chủ khởi động lại giữa chừng → R mất → quầy `layPin` nhận `het` → tự về bàn phím quầy (A4); PIN khách vừa gõ mất (không ghi đâu cả — đúng ý).
3. Ai có khoá màn khách (đã ghép, chưa thu hồi) chèn được PIN sai vào lượt đang mở → tính một lần sai của khách (khoá 15 phút nếu đủ 5). Cần mã ghép
   một lần trên màn quầy + chủ quán thu hồi được (`/may/:id/thu-hoi`). Không có đường dò PIN (màn khách không biết đúng / sai). Ghi vào soát bảo mật.
4. Quầy hỏi `pin-lay` mỗi ~1 s khi chờ: mỗi lần một câu kho của `authenticate` (`middleware/auth.js` đọc `pos_users`) — như nhịp `hoiVoucher` 1,5 s của
   QUET-2; `layPin` tự nó không truy vấn kho. POST nên chạm `quetSau` (thông báo nhân viên) — hàm đó tự giãn nhịp `QUET_NHIP_MS`.

## 7 · Phát hiện (ngoài Phạm vi — không sửa)

- `ban_mau_pos/DAC_TA_BAN_HANG_2410.md:36` mục 12 ghi "khách nhập PIN 4 số (nhân viên xoay máy)" — sau việc này sẽ cũ một phần (có màn khách thì khách
  bấm trên màn khách). File không nằm trong Phạm vi.

## 8 · Sau soát kế hoạch (agent độc lập chỉ đọc, 18.12) — đã đưa vào kế hoạch

Agent kết luận: không ra ngoài Phạm vi (trừ `thu_mankhach.js` đã xin), không phạm Cấm, không thấy cách ngắn hơn đủ nghiệm thu. Sửa theo soát:

- **NẶNG — sai PIN hai lần liên tiếp kẹt.** Mình kiểm lại: `BanHangMoi.jsx:428` đặt lại `{ i: 0, kieu: 'nhap', loi: 'PIN không đúng — nhập lại' }` — y hệt
  lần trước → `key` `:698` không đổi → `ManPin` KHÔNG dựng lại, không `moPin` mới; R nằm `da_lay`, hai màn cùng "chờ". (Hôm nay chạy được nhờ
  `setPin('')` ở `ManPin.jsx:21`.) Câu "dựng lại theo key mỗi lần sai" của bản đầu là SAI. Sửa: `hoiPin` có `lan` tăng mỗi lần đặt (hàm thuần
  `hoiPinMoi(truoc, {...})` trong `tinh.js`, có bài thử), `key` gồm `lan`. Ca **G1**: sai 2 lần liên tiếp (cả bước mẹ) → mỗi lần một `moPin` mới,
  màn khách "PIN chưa đúng" lại có phím. Đột biến `BV-KEY-KHONG-LAN`.
- **`lai` báo nhầm sau khi đặt PIN** (`:455` đặt `loi: 'Đã đặt PIN — nhập lại…'`): `lai` là cờ riêng chỉ bật ở nhánh `PIN_SAI`. Ca **G2**: đặt PIN xong →
  màn khách KHÔNG "PIN chưa đúng". Đột biến `VS-LAI-SUY-TU-LOI`.
- **Huỷ lúc đang gửi:** máy chủ từ chối huỷ khi R đã có PIN / `da_lay` (409); quầy bỏ qua `huy` khi `dangGui`. Ca **G3** (máy chủ) + **G4** (`xetLayPin`
  có `dangGui` → `'cho'`). Đột biến `VS-HUY-SAU-PIN`, `VS-HUY-KHI-GUI`.
- **Thứ tự `trangThai`:** R sau phiên QR, trước "Cảm ơn" (Phần A đã sửa). Ca **F1** giữ; thêm **G5**: phiên QR đang chờ + R sót → hiện QR. Đột biến
  `VS-R-CHE-QR`.
- **`ManPin` cần `buoc`:** prop riêng `buoc` (`'khach' | 'me'`), không đọc từ `tieuDe` có tên người. Đột biến `VS-NHAN-ME` (bước mẹ gửi `'khach'`) — ca F2.
- **Chiếm lượt của quầy khác** (`quay_id` đi trong thân; `/may` trả `quay_id` cho người có `manage_settings`, `manKhach.js:123`): R ghi `nguoi` mở,
  `layPin` / `dongPin` chỉ nhận đúng `luot` + đúng tài khoản. Tài khoản khác mở `pin-mo` cho quầy đó vẫn THAY được R (quầy thật nhận `het` → về bàn phím
  quầy, không lộ PIN cho người mở sau trừ khi khách vẫn gõ trên màn khách) → ghi **Rủi ro 5**, đưa cho `/soat-bao-mat`. Ca **G6**: nhân viên B gọi
  `pin-lay` với `luot` đúng của A → không PIN. Đột biến `VS-KHONG-KIEM-NGUOI`.
- **Màn khách gửi cho lượt cũ:** `ma_luot` công khai (Phần A đã sửa). Ca **G7**: gõ cho `ma_luot` cũ sau khi R bị thay → 409, R mới không có PIN. Đột biến
  `VS-KHONG-KIEM-MA-LUOT`.
- **`chayPhien` thoát im** (`:385–386`: đang gửi / chưa có số / chờ phí giao) sau khi đã lấy PIN: `ManPin` thấy `dangGui` không bật trong ~1 s sau
  `onXong` → tự `moPin` lại; nút "Nhập trên máy này" luôn bấm được. Ca **G8**.
- **Ca còn thiếu:** **A5** màn khách im, quầy có mạng → `layPin` `cho` mãi → bấm "Nhập trên máy này" (dựng `ManPin` THẬT bằng React tối giản như
  `ThuTien` ở 2b, bấm nút trên cây vẽ) → bàn phím quầy hiện + có lời gọi `dongPin`. **A6** khách không tài khoản / ví 0: dò chuỗi `thu()` `:439` (giới
  hạn: không chạy màn Bán hàng thật — ghi CHƯA KIỂM phần chạy thật). **B8** chạy qua app THẬT `server/index.js` (bộ ghi log đường dẫn + `[CHAM]`) nếu
  dựng được trên kho tạm; không được thì ghi giới hạn vào CHƯA KIỂM, không đếm là phép log. **B3b** sau 61 s (đồng hồ giả) bộ nhớ R không còn chuỗi PIN
  (đọc Map xuất ra như `boNhoThu`) — bắt việc bỏ hẹn giờ xoá. **F3** R không ai hỏi > 10 s → về bước thu.
- **Đột biến thêm:** `VS-DONG-KHONG-KIEM-LUOT` · `BV-KHONG-HEN-GIO-XOA` (B3b) · `VS-R-SONG-MAI` (F3) · cùng các tên trên.

Rủi ro thêm:
5. Nhân viên có JWT + biết `quay_id` của quầy khác gọi `pin-mo` → thay lượt đang mở của quầy đó; nếu khách cứ gõ trên màn khách thì người mở sau nhận
   PIN. Cần: tài khoản nhân viên + `quay_id` (chỉ ở `localStorage` máy quầy và `/may` cho người có `manage_settings`). Hôm nay nhân viên đứng quầy vốn
   thấy PIN khi xoay máy. Đưa vào `/soat-bao-mat`; nếu soát coi là lỗi thật thì chặn `pin-mo` khi R của người khác còn sống.
