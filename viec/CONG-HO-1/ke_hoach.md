# CONG-HO-1 — kế hoạch (chờ chủ quán duyệt)

**Lời thường:** mỗi hộ có bộ biến Tingee riêng trên Render (hộ 1 giữ nguyên tên biến cũ, hộ 2 thêm chữ `HO2_`). Khi tạo QR, máy lấy tài khoản của
**hộ lúc tạo phiên**. Khi tiền về, máy biết tin đó của hộ nào nhờ **khoá ký** (chữ ký đúng khoá của hộ nào) và **số tài khoản nhận** (số đó là của hộ
nào); tiền vào tài khoản hộ A cho phiên của hộ B thì KHÔNG chốt đơn, ghi "tiền vào tài khoản khác" — Đối soát xếp CẦN XEM. Chủ quán chỉ dán biến vào
Render, không phải sửa phần mềm. Một địa chỉ webhook dùng chung cho mọi hộ. Không đổi cấu trúc CSDL.

Mọi chỗ trích dưới đây đã đọc trong lượt này (K1).

## 0. Hiện trạng (code đọc ngày 25.12)
- `server/utils/tingee.js:18-21` — `cauHinh()` đọc 5 biến không tiền tố; `daCauHinh()` đủ id + khoá + BIN 6 số + số TK 1–19 ký tự + môi trường hợp lệ.
- `tingee.js:30-39` `kiemBao` — một khoá (`TINGEE_SECRET_TOKEN`), khớp thân thô hoặc bản JSON gọn → `'tho' | 'gon' | null`. Không cần số TK (bài cũ
  `thu_TINGEE1.js` D3 rK5: chưa cài số TK vẫn nhận tin "00").
- `tingee.js:42-48` `docBao` — khoá chống trùng `tingee:<transactionCode>`; so **chỉ `vaAccountNumber`** với `TINGEE_SO_TK` (chủ quán 06.11), khác →
  `tkKhac`.
- `server/utils/giuCho.js:79-80` — cổng QR chưa cài → 503 `PAYOS_CHUA_CAU_HINH` (trước mọi tính toán); `giuCho.js:110-111` — NT4: `payos && ho !== 1` → 503.
  `giuCho.js:173` gọi `cong.taoQr({ id, soTien, noiDung, hetGiay })` — không biết hộ.
- `server/routes/thanh-toan.js:205-213` `xuLyTienVe` — khớp phiên theo `noi_dung` (số hoá đơn đánh số CHUNG cho mọi hộ — `capSoHoaDon`), `tkKhac` →
  `chua_khop` `LY_DO_TK_KHAC …`. KHÔNG xét hộ của phiên. `thanh-toan.js:330-349` webhook Tingee.
- Hộ của phiên khi chốt: `giuCho.js:211` `hoId: hoCuaPhien(phien)`; tiền vào ví: `thanh-toan.js:248` `ho: hoCuaPhien(x)`, `thanh-toan.js:45` (hoàn tay hết
  hàng) — đã đúng "hộ lúc tạo phiên".
- Trạng thái cổng: `server/routes/settings.js:123` `cong_qr: { ten, da_cai }`; `client/src/pages/CaiDat/CongQr.jsx` vẽ một dòng.
- Đối soát: `server/utils/doiSoat.js:467` mô tả nguồn `slice(c.length + 1)` của khoá; `:472-475` đếm `LIKE 'tingee:%'`; `:485` dòng có `LY_DO_TK_KHAC` →
  CẦN XEM.
- Mọi đường tạo phiên QR đều qua `taoPhien` (quầy `thanh-toan.js:78`, App `donApp.js:406` — gồm nạp tiền, thẻ hạng, gói). Không có chỗ thứ hai dựng QR
  (`grep dungVietQr` → chỉ `sepay.js`, `tingee.js`).
- **QR tĩnh / xác nhận tay:** client không tạo phiên `ck_tay` và không vẽ QR tĩnh (`grep ck_tay client/src` → chỉ `ManQr.jsx` nút xác nhận tay,
  `DoiSoat.jsx`). "QR tĩnh của quán" là tấm in dán quầy, ngoài phần mềm — phần mềm KHÔNG hiện số tài khoản hộ 1 khi hộ khác bán. Xác nhận tay một phiên
  hộ 2 → đơn mang hộ của phiên (`giuCho.js:211`) và **không đi qua `xuLyTienVe`** (`thanh-toan.js:129-156`): máy không biết tiền vào tài khoản nào —
  người có quyền `xac_nhan_ck_tay` xem app ngân hàng rồi ghi lý do (nhật ký đơn). Đề xuất GIỮ NGUYÊN (luật 4 nói về máy tự chốt; xác nhận tay là việc của
  người, có lý do) — xem `## Câu hỏi` câu 1 của `trang_thai.md`. Câu báo 503 nói "QR tĩnh **của hộ**" như hôm nay (`giuCho.js:111`).
- Nạp tiền tay ở quầy bằng chuyển khoản (`server/routes/wallets.js:219-220`) ghi `ho: hoLuc` (hộ đang bán, khách quét QR tĩnh của hộ đang bán) — ngoài
  luồng phiên QR, đúng nghĩa; không đổi.

## 1. Biến môi trường — đọc theo hộ (`server/utils/tingee.js`)
- `cauHinh(ho = 1)`: hộ 1 → tên cũ (`TINGEE_CLIENT_ID`…); hộ n ≥ 2 → `TINGEE_HO<n>_CLIENT_ID`, `_SECRET_TOKEN`, `_SO_TK`, `_BIN`, `_MOI_TRUONG`
  (tuỳ chọn, như hộ 1). Một hàm dựng tên biến `tenBien(ho, duoi)` — không chép 5 lần.
- `cacHo()`: id các hộ có cấu hình = `[1]` + mọi n ≥ 2 thấy trong tên biến `^TINGEE_HO([1-9]\d*)_(CLIENT_ID|SECRET_TOKEN|SO_TK|BIN|MOI_TRUONG)$` →
  **thêm hộ 3 không sửa code**. (`TINGEE_HO1_*` bỏ qua — hộ 1 dùng tên cũ, luật 2.)
- `daCauHinh(ho = 1)` = đủ biến như hôm nay **và** (ho ≥ 2) số TK không trùng số của một hộ id nhỏ hơn. Hộ 1 không bao giờ bị hộ khác làm hỏng
  (luật 6); `daCauHinh()` không đối số = hộ 1 = y hệt hôm nay. `loiCauHinh(ho)` → `null | 'chua_cai' | 'trung_so'` cho dòng trạng thái.
- **Hai hộ chung số** (dán nhầm): hộ id lớn hơn = chưa cài → tạo QR 503, dòng trạng thái báo "trùng số tài khoản với <hộ>". Tin vào số đó chỉ thuộc hộ
  id nhỏ hơn. Không âm thầm chạy, không lẫn tiền.
- **Hai hộ chung khoá khác số** (một tài khoản Tingee, hai số nhận): hợp lệ — hộ xác định theo số.

| Phương án | File | Dòng ~ | Rủi ro |
|---|---|---|---|
| **A (chọn)** quét tên biến môi trường | 1 | +20 | thấp; không CSDL |
| B danh sách hộ từ CSDL (`dsHo`) rồi đọc biến | 2 | +25 | `kiemBao` phải chờ CSDL; hộ đã tắt mà Tingee còn gửi thì không nhận ra |

## 2. Tạo phiên / QR (`server/utils/congQr.js`, `server/utils/giuCho.js`)
- **Một hàm `coCongQr(ho)`** trong `congQr.js` (chỗ chọn cổng đã có): `CONG_QR = tingee` → `tingee.daCauHinh(ho)`; cổng khác → `ho === 1 &&
  congQr()?.daCauHinh()` (luật 5: payOS / SePay chỉ hộ 1). DONVI-1b, thẻ Hộ kinh doanh gọi hàm này.
- `giuCho.js:111`: thay `ho !== 1` bằng `!coCongQr(ho)`; câu báo nêu tên hộ + việc nhân viên làm: `Hộ kinh doanh «<tên>» đang bán chưa cài tài khoản
  nhận chuyển khoản tự động — thu tiền mặt, hoặc khách quét QR tĩnh của hộ rồi xác nhận tay` (giữ cụm "Hộ kinh doanh" mà `thu_DONVI1a` E1 dò; mã
  `PAYOS_CHUA_CAU_HINH` giữ nguyên — hợp đồng `/api/kh` chỉ khoá mã, `HOP_DONG_API_KH.md:1184`). Tên hộ: `dsHo` (`server/ho/duLieu.js`), trống → "hộ <n>".
- `giuCho.js:79-80` (chặn sớm "cổng chưa cài") **giữ nguyên** — hộ 1 y cũ, kể cả thứ tự trước kiểm PIN. Hệ quả ghi rõ: hộ 1 chưa cài Tingee thì mọi hộ
  báo "chưa cài cổng QR" (đóng an toàn; thực tế hộ 1 đang chạy).
- `giuCho.js:173`: `cong.taoQr({ …, ho: hoCuaPhien(phien) })`; `tingee.taoQr` dùng `cauHinh(ho)`. payOS / SePay bỏ qua trường thừa. QR luôn trỏ vào
  tài khoản **hộ của phiên** (luật 3) — đọc từ dòng phiên đã ghi, không tính lại theo giờ.

## 3. Webhook — nhận ra tin của hộ nào (`tingee.js`, `server/routes/thanh-toan.js`)
**Một địa chỉ dùng chung** `https://www.pos-tuquyduong.io.vn/api/tingee/webhook` cho mọi hộ (chủ quán chỉ dán một địa chỉ ở mỗi tài khoản Tingee;
không có khoá / số TK trong địa chỉ). Phương án B (mỗi hộ một địa chỉ `/api/tingee/webhook/2`) bị loại: thêm đường, chủ quán dễ dán nhầm, mà địa chỉ
không phải bằng chứng — vẫn phải kiểm khoá.

- `kiemBao(headers, than)` → `{ cach: 'tho'|'gon', hoKy: [id…] }` | `null`. Thử khoá của **mỗi** hộ trong `cacHo()` có khoá (khoá trùng nhau thử một
  lần, gom các hộ dùng chung). Hộ 1: khoá có là thử, như hôm nay (không cần đủ biến — D3 rK5). Không khớp khoá nào → 401 `{code:"09"}` như cũ.
- **Hộ của tin** = hộ h trong `hoKy` mà `khopSo(h, tin)`:
  - **hộ 1 — y như hôm nay** (`tingee.js:47`): `TINGEE_SO_TK` khác rỗng và = `vaAccountNumber` (bỏ khoảng trắng, không phân biệt hoa thường).
    `accountNumber` bỏ qua (chủ quán 06.11 — luật 6). KHÔNG đòi hộ 1 cài đủ biến mới khớp (như hôm nay).
  - **hộ ≥ 2**: `daCauHinh(h)` (đủ biến, không trùng số) và số TK = `vaAccountNumber`, hoặc — khi `vaAccountNumber` rỗng — = `accountNumber` (hộ dùng
    số gốc, tài liệu Tingee mục 7; phiếu "`accountNumber` khi hộ dùng số gốc").
  Hai trường hợp phiếu hỏi:
  - hai tài khoản Tingee (hai khoá): `hoKy` chỉ có hộ ký → số nhận phải là số của chính hộ đó; khoá hộ B ký tin vào số hộ A → không hộ nào → "tài khoản khác".
  - một tài khoản Tingee hai số (cùng khoá): `hoKy = [1, 2]` → hộ chọn theo số.
- `docBao(b, hoKy)` trả thêm `ho` (hộ của tin | null); khi `ho` null → `tkKhac` = VA nhận được hoặc `(trống)` — đúng chữ hôm nay. Quán không có biến
  `TINGEE_HO*`: `hoKy` ⊆ `[1]`, kết quả và chữ y hệt hôm nay.
- **Chặn lẫn hộ — một vế chung ở `xuLyTienVe`** (ngay sau dòng `tkKhac`, trước mọi nhánh chốt / vào ví / chốt muộn): `(t.ho ?? 1) !== hoCuaPhien(p)` →
  `chua_khop` `"${LY_DO_TK_KHAC} <số nhận> (tài khoản hộ A, phiên hộ B)"`. Mở đầu bằng `LY_DO_TK_KHAC` nên Đối soát xếp CẦN XEM (`doiSoat.js:485`), bị
  loại khỏi `congKiaDaBao` và đếm "ghi vượt" (`thanh-toan.js:198`, `doiSoat.js:475`) — cùng loại dòng như "tiền vào tài khoản khác" hôm nay.
  payOS / SePay không đặt `t.ho` → coi là hộ 1 (tài khoản của chúng là của hộ 1): phiên Tingee hộ 2 mà sau đó chủ quán đổi `CONG_QR` về SePay, tin
  SePay (vào TK hộ 1) mang đúng nội dung phiên hộ 2 → KHÔNG chốt. Một vế cho mọi cổng, không vá riêng từng webhook (K4).

| Phương án chặn | Dòng ~ | Ghi chú |
|---|---|---|
| **A (chọn)** một vế ở `xuLyTienVe` | +2 | phủ mọi cổng, mọi nhánh sau (chốt, chốt muộn, vào ví, hoàn hết hàng) |
| B kiểm trong webhook Tingee trước khi gọi `xuLyTienVe` | +6 | phải tự tra phiên lần hai; sót payOS / SePay |

## 4. Khoá chống trùng
- Hai ngân hàng / hai tài khoản có thể ra cùng `transactionCode` (mã FT do ngân hàng sinh, không có cam kết duy nhất giữa ngân hàng). Giữ khoá cũ thì
  khoản thật thứ hai bị coi là "báo lặp" → trả "02", **mất im lặng** (không đơn, không dòng Đối soát).
- **Chọn:** khoá theo hộ của tin; tin không nhận ra hộ → theo hộ ký nhỏ nhất (`min(hoKy)`). Hộ 1 giữ `tingee:<transactionCode>` — dữ liệu cũ, tin
  gửi lại của giao dịch cũ vẫn trúng khoá, không cộng lần hai. Hộ n ≥ 2: `tingee:ho<n>:<transactionCode>`. Tin lạ không mã giữ `tingee:tin-la:<băm>`.
  (Soát kế hoạch: nếu tin ký khoá hộ 2 không nhận ra hộ mà lấy khoá dạng hộ 1 thì chiếm chỗ, tin thật hộ 1 cùng mã sau đó bị "02" mất im lặng — nên dùng
  hộ ký, không mặc định hộ 1.)
- `congCuaKhoa` (`split(':')[0]` = `tingee`) và Đối soát `LIKE 'tingee:%'` chạy như trước. Mô tả nguồn ở Đối soát (`doiSoat.js:467`) sẽ hiện
  "Tingee giao dịch ho2:FT…" — đọc được, nói rõ hộ; không sửa.
- Hệ quả ghi rõ: đổi cấu hình giữa hai lần Tingee gửi lại (vd tin đầu chưa nhận ra hộ → khoá dạng hộ 1, sửa biến rồi tin gửi lại → khoá hộ 2) thì tin
  gửi lại được xử lý lại. Không cộng tiền hai lần được: lần đầu không xác định hộ → `tkKhac`, không ghi tiền.

## 5. Màn hình — dòng "Cổng QR" (`settings.js`, `CongQr.jsx`)
- `GET /settings` → `cong_qr` thêm `cac_ho: [{ id, ten, da_cai, loi: null|'chua_cai'|'trung_so', trung_voi? }]` **chỉ khi ≥ 2 hộ đang dùng**
  (`dsHo`). Không bao giờ số TK / khoá / Client ID (bỏ cả 4 số cuối — phiếu chỉ cho phép, không bắt; phép trùng số đã bắt lỗi dán nhầm). `CONG_QR` không
  phải tingee → hộ ≥ 2 `chua_cai` (luật 5). Một hộ → không có `cac_ho`, chữ y cũ.
- `CongQr.jsx`: có `cac_ho` → `Cổng QR: Tingee — Tứ Quý Đường ✓ · Sami 15: chưa cài ✗` (lỗi `trung_so` → "Sami 15: trùng số tài khoản với Tứ Quý
  Đường ✗"). Không có → y cũ.
- Dựng lại `client/dist`. Ảnh 390 + 1024 → `viec/CONG-HO-1/anh/`.

## 6. Ca thử — `cong_cu/thu_CONGHO1.js` (bài mới, máy chủ thật + webhook ký thật, khoá giả ngẫu nhiên) + một dòng `chayBaiThat` trong `kiem_tra_truoc_khi_giao.js`
Dựng theo khuôn `thu_TINGEE1.js` (kho tạm, express thật, `CONG_QR=tingee`, hộ 2 trong `pos_ho_kd`, lịch đổi giờ như `thu_DONVI1a.js`).

| Mục nghiệm thu | Ca |
|---|---|
| hộ 2 tạo QR → số TK hộ 2 | N1: giờ hộ 2, tạo phiên QR → 200, QR (giải TLV) mang BIN + số TK hộ 2; giờ hộ 1 → số TK hộ 1 |
| tiền về đúng → đơn hộ 2 chốt, `ho_id` = 2 | N2: tin ký khoá hộ 2, VA hộ 2 → "00", phiên `da_thu`, `pos_orders.ho_id = 2` |
| tin ký khoá hộ 2 cho phiên hộ 1 → không chốt | N3a: khoá hộ 2 + số hộ 2 + nội dung phiên hộ 1 → `chua_khop` "tiền vào tài khoản khác", phiên `cho`; N3b: khoá hộ 2 + số hộ 1 → không chốt |
| tin vào số hộ 1 cho phiên hộ 2 → không chốt, CẦN XEM | N4: khoá hộ 1 + số hộ 1 + phiên hộ 2 → `chua_khop`, phiên `cho`, Đối soát (`phepTienVe`) dòng `canXem` |
| sai chữ ký cả hai → 401 | N5: ký khoá lạ → 401 `09`, không ghi dòng |
| báo lặp → một lần | N6: gửi lại N2 → "02", một dòng báo, một đơn |
| hộ 2 thiếu MỘT biến → 503, không QR | N7: lần lượt bỏ từng biến `TINGEE_HO2_{CLIENT_ID,SECRET_TOKEN,SO_TK,BIN}` → 503 `PAYOS_CHUA_CAU_HINH`, lời nêu tên hộ 2, không thêm phiên |
| hai hộ chung khoá khác số | N8: `TINGEE_HO2_SECRET_TOKEN` = khoá hộ 1, số khác → phiên hộ 2 chốt theo số hộ 2 (ho_id 2); tin số hộ 1 cho phiên hộ 2 → không chốt |
| hai hộ chung số → báo cấu hình sai | N9: số hộ 2 = số hộ 1 → tạo QR hộ 2 503; `GET /settings` `cac_ho` hộ 2 `loi = 'trung_so'`; hộ 1 vẫn tạo QR 200 |
| phiên tạo ở hộ 2, đổi về hộ 1 rồi mới về tiền → vẫn hộ 2 | N10: tạo phiên 13:00 (hộ 2), đổi giờ 09:00 (hộ 1), tin vào số hộ 2 → chốt, `ho_id` = 2 |
| phiên App hộ 2 | N11: `/api/kh` đặt đơn QR lúc hộ 2 bán → QR số hộ 2; tin hộ 2 → đơn `ho_id` 2 |
| tiền muộn vào ví ghi hộ 2 | N12: phiên App hộ 2 hết hạn, tin hộ 2 về muộn → `vao_vi`, dòng ví `ho_id = 2` |
| khoá dạng mới hộ 2 / trùng mã giữa hai hộ | N13: cùng `transactionCode` cho phiên hộ 1 (số hộ 1) và phiên hộ 2 (số hộ 2) → CẢ HAI chốt (khoá `tingee:` và `tingee:ho2:`) |
| K5 tin gửi lại giao dịch cũ (khoá dạng cũ) | N14: dòng `tingee:<mã>` có sẵn; tin hộ 1 cùng mã → "02", không cộng |
| K5 payOS / SePay lẫn hộ | N15: phiên Tingee hộ 2, đổi `CONG_QR=sepay`, tin SePay (TK hộ 1) đúng nội dung → không chốt, "tài khoản khác"; CONG_QR=sepay giờ hộ 2 → 503 (chỉ Tingee nhiều hộ) |
| K5 hộ 1 + quán một hộ y cũ | `thu_TINGEE1.js`, `thu_SEPAY1.js`, `thu_P3.js`, `thu_DONVI1a.js` chạy nguyên, không sửa; N16: không biến `TINGEE_HO*` → `GET /settings` không có `cac_ho`, `coCongQr(1)` = như cũ |
| `coCongQr(ho)` | N17: gọi thẳng — tingee hộ 1/2 đủ biến → true; hộ 2 thiếu → false; `CONG_QR=sepay` hộ 2 → false, hộ 1 → `sepay.daCauHinh()`; hộ 3 thêm bằng biến `TINGEE_HO3_*` → true, không sửa code |
| Không lộ khoá | X1: mọi log + mọi thân trả về (tạo phiên, webhook, `/settings`, `/api/kh`) không chứa khoá / Client ID / số TK đầy đủ hộ 2 (trừ QR — QR mang số TK là bắt buộc); X2: dò MỌI bảng trong kho thử (mọi cột chữ, gồm `ly_do`, `du_lieu`, nhật ký đơn / cài đặt) không chứa khoá / Client ID của hai hộ |
| Màn hình | M1 `cac_ho` khi ≥ 2 hộ, không khi 1 hộ (N16); M2 ảnh 390 + 1024 (`anh/`) + mục `## Ảnh để chủ quán chốt` trong `trang_thai.md` |
| Đỏ trên gốc | chạy `thu_CONGHO1.js` trên code CHƯA vá (bản sao cây gốc trong nháp) → ĐỎ, chép vào `bang_chung_do.txt` + dòng `SỐ CA` |
| hộ 1 khớp chỉ theo VA | N18: hộ 2 đã cài; tin khoá hộ 1, VA rỗng, `accountNumber` = `TINGEE_SO_TK` → KHÔNG chốt (như D3 rK2); hộ 2 số gốc, VA rỗng, `accountNumber` = số hộ 2 → chốt |
| khoá chống trùng của tin không nhận ra hộ | N19: tin khoá hộ 2 (hai tài khoản Tingee) vào số lạ, mã M → khoá `tingee:ho2:M`; sau đó tin hộ 1 thật cùng mã M → chốt phiên hộ 1 |

**Đột biến (`dot_bien.py`, có đối chứng — bản không đột biến xanh)** — mỗi vế khớp hộ một cặp:
- `BV-VE-HO` bỏ vế `t.ho !== hoCuaPhien(p)` → N3a, N4 BẮT. `VS-VE-HO-THEO-GIO` so với hộ đang bán (`hoLuc`) thay hộ của phiên → N10 BẮT.
- `BV-HO-KY` bỏ điều kiện "hộ trong hoKy" (chỉ so số) → N3b BẮT. `VS-KHOA-MOT` chỉ thử khoá hộ 1 → N2 BẮT.
- `BV-QR-HO` `taoQr` bỏ `ho` (luôn hộ 1) → N1 BẮT. `VS-NT4-LO` `coCongQr` cho hộ ≥ 2 với cổng SePay → N15 BẮT.
- `BV-TRUNG-SO` bỏ phép trùng số → N9 BẮT. `VS-KHOA-TRUNG-CU` hộ 2 dùng khoá cũ `tingee:<mã>` → N13 BẮT.
- `BV-SEPAY-HO1` bỏ mặc định `?? 1` (payOS/SePay không xét hộ) → N15 BẮT.
- `VS-HO1-SO-GOC` hộ 1 cũng khớp `accountNumber` → N18 BẮT. `VS-KHOA-MAC-DINH-HO1` tin không nhận ra hộ lấy khoá dạng hộ 1 → N19 BẮT.

**Hai người cùng bấm:** tin hộ 2 gửi hai lần cùng lúc (`Promise.all`) → một đơn, một dòng khop (khoá UNIQUE + câu ghi phiên đã có — chỉ khẳng định lại).

**Luồng hợp lệ phải KHÔNG bị chặn (K5):** quán một hộ (không biến HO*) · hộ 1 với Tingee · hộ 1 với SePay / payOS · tin hộ 1 VA đúng mà `accountNumber`
bất kỳ (D3 rK3) · tin hộ 1 khi chưa cài số TK vẫn "00" (D3 rK5) · tiền mặt / tài khoản ở hộ 2 · xác nhận tay phiên hộ 2 · tin gửi lại sau nhiều giờ.

**Hộ 1 không đổi hành vi:** khớp số chỉ theo VA, khoá ký thử như cũ, khoá chống trùng dạng cũ, câu 503 cổng chưa cài (`giuCho.js:80`) giữ nguyên,
dòng trạng thái một hộ y cũ. Câu 503 NT4 (`giuCho.js:111`, chỉ hộ ≠ 1) đổi chữ: nêu tên hộ.

## 7. Hướng dẫn `viec/CONG-HO-1/HUONG_DAN_CAI.md`
(1) Tingee: liên kết tài khoản Sami (cùng tài khoản Tingee hay tài khoản Tingee riêng — cả hai chạy), lấy Client ID + Secret Token, số nhận (VA hoặc số
gốc) + BIN, điền **cùng địa chỉ webhook** đang dùng (`https://www.pos-tuquyduong.io.vn/api/tingee/webhook`), Kiểu chứng thực API Credentials; (2) Render:
thêm `TINGEE_HO<id Sami>_CLIENT_ID / _SECRET_TOKEN / _SO_TK / _BIN` — id xem ở thẻ Hộ kinh doanh; (3) Cài đặt: dòng Cổng QR hiện "Sami 15: Tingee ✓
··<4 số>"; (4) thử 2.000đ ngoài giờ bán (đổi tay sang Sami, QR, chuyển, thấy đơn; Đối soát không có dòng đỏ). Chỗ không chắc giao diện → "xem trên màn".

## 8. Ngân sách
Code chạy thật ≈ 85 dòng (tingee.js +35, congQr.js +10, giuCho.js +6, thanh-toan.js +8, settings.js +10, CongQr.jsx +12, kiem_tra +1). Bài thử ≈ 380
dòng, `dot_bien.py` ≈ 60. Dưới mức ~500 — không tách.

## 9. Phạm vi / việc song song / CHƯA KIỂM
- Mọi file trên nằm trong Phạm vi (`server/**`, `client/src/pages/CaiDat/**`, `client/dist/**`, `cong_cu/thu_*.js`, `kiem_tra_truoc_khi_giao.js`, `viec/CONG-HO-1/**`).
- Không đổi `/api/kh` (chỉ câu `error` của mã sẵn có `PAYOS_CHUA_CAU_HINH`, hợp đồng khoá mã — `HOP_DONG_API_KH.md:968,1184`). Không đổi CSDL.
- Việc song song (phiếu): người gác chặn `git ls-remote` / `gh` nên máy CHƯA xem được nhánh `viec/*` khác đụng `thanh-toan.js`, `giuCho.js`,
  `settings.js` không — chat xếp thứ tự gộp.
- Không biết chắc Tingee có cho hai tài khoản Tingee cùng địa chỉ webhook không, và hai ngân hàng có ra trùng mã FT không — kế hoạch chạy được cả hai.
