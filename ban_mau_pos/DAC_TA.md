# ĐẶC TẢ GIAO DIỆN POS — bản mẫu đã chốt
**Ngày chốt:** 22–23.09.2026 · Dùng cho **P13 · P14 · P15 · P16 · P18**
Quy ước: `[CHẮC]` = kiểm được bằng file/lệnh · `[ĐOÁN]` = suy luận chưa kiểm.

---

## 0 · CÁCH DÙNG BỘ NÀY

- `ban_mau_pos.html` — **mở bằng trình duyệt, bấm thử được**. Đây là **bản vẽ đã chốt với chủ quán**, không phải gợi ý.
- `thu/` + `chay_thu.sh` — bộ phép thử chạy trên chính bản mẫu (`bash chay_thu.sh`; số phép hiện tại ở mục 7).
- Luật làm việc: **đổi thiết kế thì sửa bản mẫu trước**, chạy lại toàn bộ phép (số không được giảm), rồi mới sửa mã thật. Bản mẫu và mã thật lệch nhau là mất điểm tựa.
- Bản mẫu **chỉ là giao diện**: dữ liệu bên trong là giả, không gọi API. Đừng chép mã của nó vào `client/src` — chép **hành vi**, không chép mã.

## 1 · NĂM MÀN / KHỐI TRONG BẢN MẪU, ỨNG VỚI VIỆC NÀO

| Trong bản mẫu | Việc | Mô tả ngắn |
|---|---|---|
| Dãy thẻ số bill trên giỏ + khung thẻ (thu · in lại · huỷ) | **P13** | Bill "mang ra bàn" thành thẻ; thu 2 chạm; hoàn tác 5 giây |
| Ba nút trả tiền + dãy tờ tiền, thay popup thanh toán | **P13** (đợt 2) | 💵 Tiền mặt · ▦ Chuyển khoản · 🧾 In bill mang ra bàn |
| Nút ghi chú mặc định + ô "ghi chú khác" + nút **tách ly** | **P14** | Hai phần tách hẳn; lưu vẫn một cột |
| Ô khách + 📷 quét thẻ + khối điểm/mã trên bill | **P15** | Khách quen cộng điểm; khách lẻ in mã nhận điểm |
| Màn **Xem trước & In** + **Cài đặt in** + sổ lệnh in | **P16** (in qua trình duyệt) · **P17** (trạm in) | Bill khách · tem cốc · phiếu pha chế |
| Màn **📦 Đơn** (trước là Lịch sử đơn; DON-GOP-1) + ngăn phải + nhật ký + ⇄ đổi cách trả | **P18** · **DON-GOP-1** | Tra cứu, việc sau bán, và đơn App / giao đang chờ |
| Thẻ 📱 đơn app + chuông | *(khi làm App KH)* | Tự in, chuông nhắc 15 giây tới khi mở thẻ |
| Ô mã khuyến mãi + hàng chip voucher + dòng giảm trên giỏ / bill | **VOUCHER-2** | Một mã chung + tối đa N voucher của khách (chủ quán Q14 12.11) |
| **Thẻ khách gọn** (Bán hàng · ngăn Đơn) + **khung giao rút gọn** + khối giao trên bill | **SO-DIA-CHI-1** | Sổ địa chỉ ≤ 5, một mặc định; chủ quán duyệt 10.12 |
| Hàng chip **kênh bán** trên ô khách + khung đơn sàn + bill gắn túi / bill nội bộ + lọc 🛍 Sàn + mục **🛍 Kênh bán** | **KENH-1** | GrabFood · ShopeeFood · beFood · Xanh SM Ngon; chủ quán 01–02.11 + 13.12 |
| Khung **📺 Màn khách** dưới khay máy in (giỏ → tiền mặt / QR → Cảm ơn) | **MANKHACH-2b** | Chỉ hiển thị; giỏ chưa hứa làm tròn, tiền mặt theo số đã tròn + khách đưa / trả lại, tiền thừa không mã (chat duyệt 18.12 Q4) |
| Nút giả lập **▶ Quầy hỏi PIN khách** trong khung 📺 Màn khách + bàn phím PIN trên màn khách | **MANKHACH-2c** | Trừ tài khoản: khách gõ PIN trên màn khách, phím cố định 1–9, 0, chấm thay số, "Xác nhận" khi đủ 4 số; bước mẹ "Mời nhập PIN tài khoản mẹ" không tên; Huỷ / "Nhập trên máy này" → hết bàn phím (chat duyệt 19.12 Q1–Q4) |
| Khung 📺 Màn khách: **chào tên + hạng** (khi bật), **"Đơn này bạn được N điểm"**, **gợi ý ăn kèm** (≤ 3, món hết ẩn, chỉ xem) + **thông điệp**; Cảm ơn: khách thành viên điểm đã cộng, khách lẻ KHÔNG tiền thừa → **QR `<địa chỉ App>/?ma=<mã>`** + mã số | **MANKHACH-3** | Chủ quán chốt demo bản 4 (MK 1B 2A 3A 4B · MK2 1A 2B · MK4 1A 2A 3A) + C2 a (còn tiền thừa → không mã) + C3 (số điểm chính xác, có công tắc) — 23.12 |
| Nút **↻ Làm lại** ở đầu ngăn đơn + hộp làm lại + phiếu pha chế / tem "LÀM LẠI" | **LAM-LAI-1** | Làm lại ly hỏng, không thu tiền, trừ kho như bán; chat duyệt kế hoạch 12.2026 |
| Nút **↩ Hoàn tiền** ở chân ngăn đơn + hộp hoàn + khoản đã hoàn + phiếu chi | **HOAN-TIEN-2b** | Hoàn tiền có duyệt (máy chủ HOAN-TIEN-2); chat duyệt kế hoạch 18.12 |
| Ô nhóm **🍱 Combo** + khung chọn combo + một dòng combo ở giỏ / bill / màn khách + tên combo trên tem | **COMBO-1b** | Combo bán ở quầy; chủ quán chốt bản chạy thử 3.1 + 26.12 |
| Nút **chương trình đặc biệt** (Học sinh giỏi, Sinh nhật…) + giỏ hai phần + bill chương trình | **CT-1c** | Miễn / giảm theo người đang đứng ở quầy; chủ quán chốt bill ở CT-1b (Q12) |
| Dòng **tên hộ · MST · địa chỉ** dưới tên quán trên bill | **DONVI-1b** | Công tắc mặc định TẮT; vẽ vào bản mẫu ở CT-1c |

## 2 · API THẬT ĐÃ CÓ (P19 xong) — bản mẫu mô phỏng đúng những đường này

- `[CHẮC]` `GET /api/pos/orders/cho-thu` → dựng **dãy thẻ**. Trả `data[]` gồm `id, code, so_bill, total, debt_amount, created_at, ngay_cu, items[]`. (`server/routes/don-mo-rong.js:22`)
- `[CHẮC]` `GET /api/pos/orders/:id/nhat-ky` → **nhật ký** trong ngăn Lịch sử. Trả `data[]` gồm `luc, loai, noi_dung, nguoi`; `loai` ∈ `tao · thu · doi · huy`. (`:66`)
- `[CHẮC]` `POST /api/pos/orders/:id/doi-cach-tra` body `{ sang: 'cash'|'transfer', ly_do }` → **⇄ Đổi cách trả**. Từ chối kèm mã: `THIEU_LY_DO · DA_LA_CACH_NAY · TRANG_THAI_KHONG_DOI_DUOC · CHUA_THU_XONG · KHONG_TRONG_NGAY · TRA_KET_HOP · VUA_BI_DOI`. (`:112`)
- `[CHẮC]` `POST /api/pos/orders/:id/pay-debt` body `{ payment_method, amount? }` → **thu bill đang chờ**. Đã chặn thu hai lần, trả `409 DA_THU_ROI`. (`server/routes/orders.js:1221`)
- `[CHẮC]` `PUT /api/pos/orders/:id/cancel` body `{ ly_do_ma, ghi_them }` → **huỷ bill** và **huỷ đơn đã thu** (HUY-1), hoàn kho; đơn đã thu
  hoàn TOÀN BỘ đã trả vào tài khoản khách (khách lẻ: trả tiền mặt từ két). Danh sách lý do: `GET /api/pos/orders/ly-do-huy`. Thân cũ
  `{ reason }` vẫn nhận (tính là lý do "khác"). Quyền: quản lý + chủ quán đơn trong ngày, đơn ngày trước chỉ chủ quán. (`orders.js`, `docLyDoHuy`)
- `[CHẮC]` Client đã có sẵn `ordersApi.payDebt` / `.cancel` / `.list` / `.get` / `.create` trong `client/src/utils/api.js`. **Ba đường mới chưa có hàm gọi** — phải thêm vào đúng tệp này, không gọi `fetch` trần (bộ kiểm canh ngưỡng `fetch` trần = 34, chỉ được giảm).
- `[CHẮC]` **Chưa có API** cho: hàng đợi in, cài đặt in, mã QR thành viên mới, tem. P16/P17/P15 phải làm thêm.

## 3 · SÁU LUẬT THIẾT KẾ — bắt buộc, không thương lượng

1. `[CHẮC]` **Bấm In mới ghi đơn.** Màn xem trước là bước kiểm; bấm *Quay lại* thì **chưa có gì được ghi**, giỏ hàng còn nguyên.
2. `[CHẮC]` **Hoàn tác 5 giây chỉ cho thao tác không in giấy**: thu bill, huỷ bill, đổi cách trả. Việc đã in ra giấy thì không hoàn tác — sửa bằng *đổi cách trả* hoặc *huỷ*.
   **Huỷ đơn ĐÃ THU (HUY-1) KHÔNG hoàn tác** — tiền đã hoàn vào tài khoản khách / trả tiền mặt khỏi két.
3. `[CHẮC]` **Mỗi việc một chỗ làm.** Thu tiền bill chưa thu **chỉ** ở màn Bán hàng. Lịch sử đơn chỉ có nút *"Mở ở màn Bán hàng"*, **không có nút thu**. Hai nơi thu được một đơn là hai nơi thu hai lần.
4. `[CHẮC]` **Tờ in lại luôn có dòng "IN LẠI · LẦN n"** — để pha chế không làm thêm ly, thu ngân không thu thêm lần.
5. `[CHẮC]` **Lệnh in không bao giờ mất.** Máy tắt → lệnh **chờ**, bật lại **tự in**. Máy báo lỗi (hết giấy) → **không tự in lại** (có thể đã ra nửa tờ), người bấm in lại.
6. `[CHẮC]` **Không tạo khách ở quầy.** Khách mới tự đăng ký bằng mã in trên bill.

## 4 · CHI TIẾT HÀNH VI (thứ dễ làm sai nếu chỉ nhìn ảnh)

**Dãy thẻ (P13)**
- `[CHẮC]` Thẻ mang **số bill to** = 3 số cuối mã đơn. Xếp **bill ra bàn lâu nhất lên đầu**.
- `[CHẮC]` Chấm màu: xanh → vàng (nửa ngưỡng) → **đỏ từ 10 phút**. *(Ngưỡng 10 phút là tôi đề xuất — chủ quán **chưa chốt**.)*
- `[CHẮC]` **Đang mở một thẻ thì lưới món bị khoá** — chạm món không thêm được, tránh lỡ tay thêm vào bill đã in.
- `[CHẮC]` Thu tiền mặt = 2 chạm: 💵 → chọn tờ khách đưa (*Đúng tiền* đứng đầu, mỗi tờ ghi sẵn tiền thối).
- `[CHẮC]` Huỷ bill **bắt buộc chọn lý do**; nút huỷ khoá cho tới khi chọn.

**Huỷ đơn đã thu (HUY-1, chủ quán 05.11)**
- `[CHẮC]` Nút **✕ Huỷ đơn** ở chi tiết đơn đã thu (Lịch sử đơn) và ở thẻ đơn App. Huỷ **cả đơn**, không huỷ từng món.
- `[CHẮC]` Năm lý do: *Pha nhầm món · Bấm nhầm · Hết nguyên liệu · Khách đổi ý · Khác*, kèm ô ghi thêm — **bắt buộc khi "Khác"** (toàn dấu cách
  không tính). Nút Huỷ đơn khoá cho tới khi đủ.
- `[CHẮC]` (HUY-LIEN-1, chủ quán 08.12) Gõ vào ô lý do khi CHƯA chọn ô nào → tự chọn **"Khác"**, nút Huỷ đơn sáng ngay; đã chọn ô khác thì chữ
  chỉ là ghi thêm; xoá hết chữ vẫn giữ "Khác" (nút mờ lại). Gợi ý khi chưa chọn: "Ghi lý do (gõ vào đây hoặc chọn ô trên)". (`thu/thu_hd.js`)
- `[CHẮC]` Hộp báo trước: khách có tài khoản "hoàn X vào tài khoản …"; khách lẻ "trả khách X tiền mặt từ két". Huỷ ngay, **không hoàn tác 5 giây**.
  (`thu/thu_hd.js`)
- `[CHẮC]` (HUY-LIEN-2 B6 — mã thật từ 10.12, chép vào bản mẫu ở QUYEN-THEM-2) Đơn **giao khách CHƯA tài khoản** đã trả, tài xế chưa lấy: hỏi
  "Đã hoàn cho khách bằng: Tiền mặt (từ két) · Chuyển khoản (từ tài khoản quán)". Người tự huỷ được (chủ quán PIN · quản lý khi Cài đặt việc cho) bấm
  **"Huỷ — đã hoàn tiền ngoài máy"**; người khác **"Gửi duyệt"** → "Đã gửi, chờ duyệt (còn n phút)". Nút "🛵 Giả lập: đơn giao khách chưa tài khoản".
- `[CHẮC]` (QUYEN-THEM-2, chủ quán duyệt 24.12) Gửi duyệt huỷ **đích danh**: ô **"Gửi ai duyệt"** (danh sách máy chủ trả, chủ quán đứng đầu = mặc định);
  chỉ người được chọn + chủ quán thấy / duyệt. Chỉ một người duyệt được (Cài đặt việc "Chỉ chủ quán") → một dòng "Gửi … duyệt", không ô chọn.
  Chữ "chủ quán duyệt" của nhánh này đổi thành "cần người duyệt huỷ" / nút "Gửi duyệt" / "Đã gửi <tên> duyệt huỷ đơn …". (`thu/thu_hd.js`)

**Ghi chú từng ly (P14)**
- `[CHẮC]` Hai phần **không đụng nhau**: bỏ nút mặc định không làm mất chữ đã gõ, và ngược lại.
- `[CHẮC]` Lưu xuống máy chủ vẫn **một cột `notes`**, hai phần cách nhau bằng **dấu xuống dòng**; ô gõ một dòng nên không bao giờ lẫn ranh giới. Máy chủ cắt 200 ký tự (`server/routes/orders.js:363`; màn hình cũng cắt ở `client/src/pages/Sales.jsx:717`).
- `[CHẮC]` **Tách ly**: ly mới **sạch ghi chú**, ô gõ mở sẵn. Chạm thêm món luôn vào **dòng chưa có ghi chú**.
- `[CHẮC]` Giới hạn tem ~**40 ký tự**: quá thì tem cắt kèm "…", bill khách và phiếu pha chế vẫn in đủ, màn xem trước báo trước. *(Con số 40 là **ước lượng**, chưa in thử tem thật.)*
- `[CHẮC]` **Tem ly (TEM-LY-2, chủ quán duyệt 02.01.2027):** số đơn to + **"Ly 2/3"** đếm theo CẢ đơn · **"Chị Lan"** (xưng hô khách chọn trong App + tên gọi; chưa có → "Bạn Lan"; không in họ tên đầy đủ;
  bốn số cuối điện thoại chỉ ở đơn giao hàng) · cách nhận (Tại quầy · App, tự lấy · Giao hàng · tên sàn) · ngày giờ · món · ghi chú gạch chân · topping · **dòng cuối sửa được ở Cài đặt**: để trống thì in
  "Ngon nhất trong N giờ" khi nhóm món đã gõ số giờ, chưa gõ thì không in. Chật: gộp topping một dòng → bỏ dòng cuối → chữ nhỏ lại; không bao giờ bỏ món, ghi chú, topping.

**Khách (P15)**
- `[CHẮC]` Khách quen: bill in *"+N điểm · tổng M"*. Khách lẻ/mới: bill in **mã nhận điểm + QR**, ghi rõ được bao nhiêu điểm và hạn 24 giờ.
- `[CHẮC]` **Không in mã** khi đã chọn khách, và **không in mã** khi đơn chưa đủ 1 điểm.
- `[CHẮC]` Quét thẻ: **từ chối mã kiểu cũ** dạng `QR-<số điện thoại>` kèm câu giải thích.

**Mã khuyến mãi + voucher (VOUCHER-2, chủ quán Q14 12.11)** — `thu/thu_voucher.js`
- `[CHẮC]` Giỏ có món → ô **"🏷 Mã khuyến mãi"** (MỘT mã chung). Chọn khách có voucher → **ngay dưới ô mã** hàng chip **"🎟 <câu>"** — câu do
  máy chủ dựng từ mẫu voucher, màn hiện nguyên. Bấm chip = chọn, bấm lại = bỏ; kèm đếm **"n/N voucher"** (N ở Cài đặt → Voucher, mặc định 3).
- `[CHẮC]` Đủ N → chip còn lại **mờ**, bấm không thêm. Máy chủ báo một voucher không dùng được (voucher % thứ hai, voucher giao hàng ở đơn không
  giao, chưa đủ đơn tối thiểu, …) → **không chọn**, chip **viền đỏ + lý do máy chủ**. Giỏ đổi làm voucher đã chọn hết hợp lệ → tự bỏ chọn + viền đỏ.
  Đơn gửi đi không bao giờ mang voucher hỏng.
- `[CHẮC]` Tiền do **máy chủ** tính (bản mẫu giả lập): mã chung → voucher tiền → MỘT voucher % trên phần còn lại; tổng giảm không quá tiền món.
  Giỏ thêm từng dòng **"Ưu đãi <MÃ> −x"**, **"Voucher <MÃ> −x"** (và **"Giảm phí giao −x"** khi đơn giao có voucher ship); dòng tổng = phải trả.
- `[CHẮC]` **Bill khách**: các dòng giảm nằm dưới danh sách món, "Voucher <MÃ>" dưới dòng ưu đãi; đơn giao có voucher ship thì thêm
  **"Phí giao <gốc>"** + (khi có mã giảm phí Ahamove, chế độ "cho khách" — chủ quán duyệt 05.12) **"Mã Ahamove −x"** + **"Giảm phí giao −x"** (voucher ship tính sau mã). **Tem cốc và phiếu pha chế KHÔNG đổi.** Điểm tính trên tiền khách trả.
- `[CHẮC]` Đổi / bỏ khách hoặc in xong → bỏ hết voucher đã chọn (voucher gắn khách). Voucher ship và mã Ahamove chỉ thử ở tờ in (khung giao của bản mẫu dùng phí giả 23.000đ).
- `[CHẮC]` Luật 6 giữ: màn Bán hàng **không tạo khách**. Ô **"Mã trên bill (nếu có)"** (Q9) nằm ở form *Thêm khách mới* của màn Khách hàng — ngoài bản mẫu.

**In (P16)**
- `[CHẮC]` Ba loại phiếu, mỗi loại chọn được **in ra máy nào · mấy bản · mặc định bật cho luồng nào** (trả tại quầy · mang ra bàn · đơn app).
- `[CHẮC]` Ô chọn máy **chỉ hiện máy đúng khổ giấy** — tem không gửi nhầm ra máy bill.
- `[CHẮC]` Nhân viên bỏ tick ở màn xem trước **chỉ áp cho đơn đó**, không đổi cài đặt.

**Lịch sử (P18)**
- `[CHẮC]` Popup → **ngăn trượt bên phải**, bảng vẫn nhìn thấy.
- `[CHẮC]` Bốn ô chốt ca: **tiền mặt đã thu · chuyển khoản đã thu · còn chờ thu · đã huỷ**. *(Ô "Doanh thu" hiện nay là `SUM(total)` gồm cả đơn chưa thu — `server/routes/orders.js:86`; bốn ô mới thay nó.)*
- `[CHẮC]` Biểu tượng cột Thanh toán phải đọc **tiền thật đã nhận**, không đọc `payment_method` — nay đơn `cho_thu` đã thu xong vẫn hiện ⏳ (`client/src/pages/Orders.jsx:374`).

**Mục "📦 Đơn" (DON-GOP-1, chủ quán duyệt mẫu tab ⑦ 06.12)** — `thu/thu_dg.js`
- `[CHẮC]` MỘT danh sách: đơn quầy + đơn App (đã trả) + đơn giao, theo giờ nhận, mới nhất trên. Menu máy tính chỉ còn "Đơn" (bỏ "Đơn hàng" + "Đơn App"); số đỏ = số đơn App chờ quầy nhận. Link cũ `/don-app` → `/orders?loc=app`.
- `[CHẮC]` Thanh lọc **Tất cả · 🏪 Quầy · 📱 App · 🛵 Giao** (mỗi nút có số đơn) + ô ngày (Hôm nay / Hôm qua / 7 ngày / Chọn ngày) + ô tick **"Chỉ đơn đang chờ"** + ô tìm (mã / SĐT / tên).
  Bộ lọc nguồn **chồng nhau** (chủ quán xác nhận 06.12): 📱 App gồm cả App giao; 🛵 Giao gồm App giao lẫn quầy giao. Đơn App / giao CHƯA XONG của ngày trước vẫn hiện ở "Hôm nay".
- `[CHẮC]` Cột **Bước** ĐÚNG như POS ghi, không thêm trạng thái: App đến lấy 3 bước (Chờ quầy làm → Đang làm → Xong); giao (App lẫn quầy) 6 bước (Chờ quán nhận → Đang pha → Tìm tài xế → Có tài xế → Đang giao → Đã giao,
  quầy giao bắt đầu ở Đang pha); đơn quầy chỉ Đã thu / Chưa thu; đơn huỷ chữ xám "Đã huỷ". Thanh bước nhỏ (đoạn màu) + chữ bước hiện tại.
- `[CHẮC]` Đơn App chờ quầy nhận: dòng tô đỏ nhạt + nút **"Nhận + In"** (trạm in đang tự in đơn App — nút KHÔNG tạo lệnh in mới) hoặc **"Nhận"** + dòng nhỏ "Đang tạm dừng in đơn App (Trạm in)". Bấm trùng → báo đã đổi bước (409 như máy chủ).
- `[CHẮC]` Bấm dòng → ngăn phải: từng bước kèm GIỜ, bước đang ở tô cam; đơn giao có thẻ **🛵 Theo dõi giao** (chưa gọi xe / đang tìm tài xế / tên · biển số · SĐT · 📞 Gọi `tel:`); App lấy ở Đang làm có nút "→ Xong".
- `[CHẮC]` Luật 3 giữ: dòng "Chưa thu" chỉ có "Mở ở Bán hàng", KHÔNG nút thu. Dòng tổng dưới bảng: "N đơn · tiền (không tính đơn huỷ)"; máy thật không cộng đơn mang từ hôm trước (ghi riêng "+ k đơn từ hôm trước").

**Sổ địa chỉ · thẻ khách gọn (SO-DIA-CHI-1, chủ quán duyệt 10.12)**
- `[CHẮC]` Thẻ khách gọn dùng chung ở Bán hàng, ngăn Đơn, màn Khách hàng: tên + chip hạng · SĐT che giữa (`091•••5678`) · ô **Ví** / ô **Điểm** ·
  dòng mặc định `🏠 Nhà: <địa chỉ>` · ba ô mở ▸/▾ **đóng sẵn**: "Địa chỉ (n)", "Thông tin khách" (CHỈ sinh nhật · email · giới tính), "Lịch sử đơn" (3 đơn gần nhất).
- `[CHẮC]` Mã vị trí (Plus Code) KHÔNG bao giờ hiện ra chữ — ở thẻ, khung giao, bill, tem: chỉ câu **"Đã xác định được vị trí giao hàng"** và
  link **"Xem vị trí trên bản đồ ›"**. Quầy KHÔNG xoá địa chỉ, KHÔNG đổi mặc định (việc của khách trong App).
- `[CHẮC]` Khung giao: chip địa chỉ trong sổ + "＋ Địa chỉ khác" → thứ tự ô: dòng khoá vị trí → **"Số nhà, ngõ / ngách, tên đường"** →
  **"Phường / Xã"** (chỉ khi chưa có vị trí) → **"Ghi chú cho shipper"** (gợi ý "VD: Toà B tầng 5, gọi trước khi tới"). Chưa có vị trí mà số nhà,
  đường < 5 ký tự → không sang xem trước. Đổi khách / in xong → bỏ khung giao.
- `[CHẮC]` Bill khách đơn giao: **"GIAO HÀNG: <địa chỉ, không mã>"** · **"Giao về: <tên địa chỉ>"** · **"Ghi chú cho shipper: …"**. Tem cốc và
  phiếu pha chế KHÔNG đổi.

**Tạm dừng in đơn App ngay ở Bán hàng (TAM-DUNG-BH-1, chủ quán "ok tạm dừng" 08.12 14:42)** — `thu/thu_td.js`
- `[CHẮC]` Thanh trên màn Bán hàng (không chen tab nhóm, không che giỏ): **MỘT nút duy nhất, hai dòng chữ** (TAM-DUNG-BH-2, chủ quán 12.12 18:46) — dòng to = ĐANG ở trạng thái
  nào, dòng nhỏ = bấm để làm gì: đang in → **"Đang in"** / "bấm để tạm dừng" (nền trắng, viền vàng); đang tạm dừng → **"Đang tạm dừng"** / "bấm để in" (**nền vàng**).
  CÙNG trạng thái với Trạm in (bấm một nơi, nơi kia đổi theo ở lần làm mới kế tiếp). Có `title` / `aria-label` đủ câu ("Đang in đơn App. Bấm để tạm dừng." /
  "Đang tạm dừng in đơn App · n đơn chờ. Bấm để in."). Bấm lúc đang in → hỏi lại một câu "Đơn App mới sẽ KHÔNG tự in cho tới khi bấm lại nút này"; bấm lúc đang tạm dừng
  → in tiếp NGAY, không hỏi. Trạm in chưa bật → không có nút. Đang tạm dừng: đơn App mới không tự in (nằm chờ; thông báo "bấm lại nút \"Đang tạm dừng\" để in"),
  nút Nhận ở 📦 Đơn chỉ "Nhận"; bấm nút → in các đơn chờ.
- `[CHẮC]` Chữ GIỐNG HỆT nhau ở điện thoại, máy tính bảng, máy tính (đã bỏ dạng gọn "⏸ Tạm dừng" / nút xanh "In tiếp" của TAM-DUNG-BH-1); hàng trên vẫn MỘT hàng 46 px, không tràn.
  Nút mang **chấm số đỏ = số đơn chờ** ở góc (chỉ lúc đang tạm dừng và ≥ 1 đơn; 0 đơn thì không có chấm). Nút đọc CHUNG kết quả với thanh trạm in đầu trang — không hỏi
  máy chủ thêm vòng nào.
- `[CHẮC]` Trang **Trạm in** (chủ quán duyệt 12.12 19:56) đổi CÙNG kiểu: một nút hai dòng "Đang in" / "bấm để tạm dừng" ↔ "Đang tạm dừng" / "bấm để in" (nền vàng khi tạm dừng),
  giữ dòng "n đơn App chờ in" khi đang tạm dừng; hành vi KHÔNG đổi (cùng cửa, báo xong như cũ, Trạm in không hỏi lại).

**Nhãn món (NHAN-MON-1, chủ quán chốt 10.12)**
- `[CHẮC]` Chip nhãn (vd *Mới · Hot · Bán chạy · Đặc biệt* — chủ quán đặt tên / màu / thứ tự ở Cài đặt › App khách hàng › Nhãn món) nằm **ngay sau tên món**
  trong ô món. Tối đa **2** chip; máy chủ đã chọn sẵn (chỉ nhãn Hiện, theo thứ tự danh sách, "Mới" tự động khi món mới mà chưa đủ 2 nhãn) — màn chỉ vẽ.
  Không vừa cùng dòng thì cả hàng chip xuống dòng; một chip dài hơn ô (tên tới 20 ký tự) thì **thu gọn bằng "…"** — không bị cắt mép, không đè giá.
- `[CHẮC]` Chip **không có nút riêng**: chạm chip = chạm món (vào giỏ / mở khung topping như thường). Món không nhãn → không có khối chip. Màu nền chip từ
  bộ đỏ / vàng / kem, không đen.

**Bán theo kênh (KENH-1, chủ quán 01–02.11 + trả lời demo 13.12 14:38; chat bàn 51 duyệt kế hoạch 16.12)** — `thu/thu_kenh.js`
- `[CHẮC]` Hàng chip **[🏪 Tại quầy] [GrabFood] …** — CHỈ kênh đang bật (chủ quán bật ở **🛍 Kênh bán**; máy thật 4 kênh làm sẵn, mặc định TẮT; không
  kênh nào bật → không có hàng) — đứng **ngay TRÊN ô "Tìm khách"**, cùng chỗ ở điện thoại, máy tính bảng, máy tính (ý 7 + Q2). Màu chip = màu kênh.
- `[CHẮC]` Chọn kênh: lưới hiện **giá kênh** = giá niêm yết × (1 + % cộng), **tròn 1.000đ** (số nguyên), kèm dòng nhỏ "quầy …"; món có **Giá riêng** (cỡ
  Thường — Q5) thì dùng giá riêng; topping theo %. Ẩn ô khách, mã khuyến mãi, voucher, giao hàng, nút Tiền mặt / Chuyển khoản / mang ra bàn; nhãn đợt giảm không hiện.
  Đổi kênh khi giỏ có món → hỏi một câu ("… sẽ làm trống giỏ") → **Đổi** làm trống giỏ / **Thôi** giữ nguyên.
- `[CHẮC]` Khung đơn sàn dưới giỏ: **Mã đơn <sàn> (bắt buộc)** — nút "Xem trước & In" mờ khi trống / sai dạng (chữ, số, `-`, `#`, ≤ 30 ký tự); **Tên khách**
  (không bắt buộc); **Giảm quán chịu** (số nguyên 0 … tổng giá kênh; mã do sàn chịu thì bỏ qua — KENH-1b: gõ được dấu ngàn "10.000" / "10,000"; "1,5" / "10.00" báo lỗi, không đoán); tóm tắt **Tổng giá kênh · Giảm quán chịu · Khách trả ·
  Phí sàn x% · Thuế sàn trừ y% · Dự kiến về** — phí + thuế tính trên tổng giá kênh TRƯỚC giảm (Q3), làm tròn tới đồng; "Đã thanh toán qua <sàn>".
- `[CHẮC]` **✎ giá** CHỈ trên dòng của đơn sàn (đơn quầy không có nút): gõ giá mới một ly (số nguyên ≥ 0; nhận dấu ngàn "28.000" / "28,000" như ô giảm — KENH-1b) → dòng "đã sửa · giá <sàn> ~~gốc~~ → mới (người sửa)".
- `[CHẮC]` Xem trước 4 tờ: **bill gắn túi** (ô số **tiền tố + mã đơn sàn** đóng khung góc phải — 10 ký tự cuối, Q6; số nội bộ `GF0014` in nhỏ; tổng theo giá
  kênh; "ĐÃ THANH TOÁN QUA <SÀN>"; QR trang App + câu "quà chào mừng", **KHÔNG mã nhận điểm** — Q4; không phí / thuế) · **bill nội bộ "KHÔNG ĐƯA KHÁCH"**
  (tổng giá kênh, giảm quán chịu, khách trả, phí, thuế, **DỰ KIẾN VỀ**, dòng sửa giá kèm người sửa) · **phiếu pha chế** + **tem** (ô số tiền tố + mã sàn; **số nội bộ `GF0014` in nhỏ ngay dưới** — Q6, chủ quán duyệt 17.12, KENH-1b) —
  tick mặc định theo Cài đặt in như đơn quầy. **Bấm In mới ghi** (luật 1); Quay lại = chưa ghi gì.
- `[CHẮC]` Mã đơn sàn **không trùng trong cùng kênh** (so sau khi bỏ khoảng trắng + chữ hoa; máy thật chặn trong câu ghi — 409): trùng → ở lại màn xem trước,
  báo đỏ "đã nhập lúc … (đơn …)", không ghi đơn thứ hai. Cùng mã ở kênh khác → được. In xong → về **Tại quầy**.
- `[CHẮC]` Đơn sàn: không khách, không điểm, không mã, không ví / voucher; **không vào két** (ô tiền mặt / CK không cộng); 📦 Đơn có nút lọc **🛍 Sàn** (đếm
  riêng — 🏪 Quầy không đếm đơn sàn), dòng có chip màu kênh + mã, cột Bước "🛍 Qua <sàn>", dòng "Đơn sàn (sàn trả sau): n đơn · tiền · dự kiến về".
- `[CHẮC]` Ngăn đơn sàn: không ⇄ Đổi cách trả, không ↩ Hoàn tiền. **✕ Huỷ đơn** thêm lý do **"Sàn huỷ"** (CHỈ đơn sàn — đơn quầy / App không có) và hỏi
  **"Đã pha chưa?"**: chưa pha → trả hàng về kho; đã pha → đồ bỏ đi (hao hụt). Không hoàn tiền (sàn giữ tiền), không tính doanh thu.
- `[CHẮC]` Mục **🛍 Bán trên sàn** (Cài đặt, trước là "Kênh bán"): bảng điều khiển sàn — chọn sàn, nút bật / tắt, ba phần **1 Món · 2 Mức giá · 3 Báo cáo** + khối gập "Phí, thuế, tên sàn" (tiền tố, màu, phí, thuế) + nút
  **🖨 In bảng giá kênh**. Máy thật: chỉ chủ quán sửa, hỏi PIN, ghi Nhật ký Cài đặt; đổi % không làm đổi đơn đã bán. Tắt kênh đang chọn → về Tại quầy.

**Làm lại ly hỏng (LAM-LAI-1, chat duyệt kế hoạch — phiếu mục "Chat duyệt kế hoạch")** — `thu/thu_lamlai.js`
- `[CHẮC]` Nút **↻ Làm lại** CHỈ ở màn **📦 Đơn**, nằm ở **đầu ngăn đơn** (cạnh số đơn). Có ở mọi đơn chưa huỷ / chưa hoàn tiền — kể cả bill chưa thu đang
  pha; đơn App chỉ có SAU khi bấm "Nhận" (chưa nhận = chưa pha gì). Không có ở màn Pha chế.
- `[CHẮC]` Hộp làm lại liệt kê mọi món của đơn: tích món · **−/+** số ly (từ 1 tới số ly của dòng **trừ số ly đã làm lại**; dòng đã làm lại hết thì không tích
  được) · lý do từng món: **Pha nhầm · Làm đổ · Khách đổi ý · Khác** — "Khác" bắt ghi chú (≤ 80 ký tự). Nút **🖨 In phiếu làm lại** mờ tới khi mọi món đã tích
  có lý do. Dòng "Không thu thêm tiền · tiền và điểm của đơn không đổi".
- `[CHẮC]` Bấm In = **một** phiếu pha chế (dải "↻ LÀM LẠI · người · giờ", chỉ các ly làm lại, lý do từng món, chân "Không thu thêm tiền") + **mỗi ly một
  tem** có dòng "↻ LÀM LẠI · lý do". Không bill khách, không thêm đơn, tổng tiền đơn không đổi; nhật ký đơn một dòng "Làm lại N ly · …". Hộp đóng ngay —
  bấm lần hai không in thêm. Tờ làm lại **không** tính vào "IN LẠI · LẦN n" của đơn (máy thật: lệnh in mang `to_so` âm).
- `[CHẮC]` Vượt **hạn mức dùng nội bộ trong ngày** (chung với Phát sinh dùng nội bộ, ở Cài đặt kho): nút thành **Gửi quản lý duyệt** + ô **Người duyệt** do
  người gửi chọn (chủ quán + quản lý đang làm, trừ người gửi). Gửi = KHÔNG in; nhật ký "Gửi duyệt làm lại N ly · chờ … duyệt". Số ly đã gửi giữ chỗ trong trần.
  Duyệt xong (ở Cần duyệt) mới trừ kho + in. Chủ quán làm lại thì không qua hạn mức.
- `[CHẮC]` Máy chủ: trừ kho như bán (thiếu nguyên liệu thì chặn như bán, trừ món được phép bán khi thiếu); huỷ đơn **không** trả kho phần đã làm lại; khối
  **Hao hụt** ở Đối soát (làm lại theo lý do, theo người, từng ly + kiểm kê + phát sinh khác). Màn không thấy giá vốn.

**Hoàn tiền có duyệt (HOAN-TIEN-2b, chat duyệt kế hoạch 18.12)** — `thu/thu_hoantien.js`
- `[CHẮC]` Nút **↩ Hoàn tiền** ở **chân ngăn đơn** (màn 📦 Đơn): chỉ đơn **đã thu**, không phải đơn sàn, và **máy chủ báo còn hoàn được** (> 0). Bill chưa
  thu, đơn huỷ, đơn đã hoàn hết → không có nút. Máy thật: đơn không hoàn được thì chi tiết đơn hiện nguyên lời máy chủ (vd đơn sàn).
- `[CHẮC]` Hộp hoàn: dòng **"Còn hoàn được tối đa …"** (số máy chủ) · ô số tiền gõ kiểu **25.000** · lý do (bắt buộc) · cách: **Tiền mặt · Chuyển khoản**, thêm
  **Vào tài khoản** CHỈ khi khách có tài khoản. Chuyển khoản bắt **số tài khoản + ngân hàng** của khách (tên chủ tài khoản không bắt buộc). Màn **không tự chặn
  trần**: gõ quá thì hiện nguyên lời máy chủ "Chỉ hoàn được tối đa …", không ghi gì.
- `[CHẮC]` **Chủ quán** gõ **PIN** → nút **Hoàn ngay** (tiền ra ngay). **Người khác** chọn **Người duyệt** → nút **Gửi duyệt**: yêu cầu vào hộp Cần duyệt,
  **duyệt xong tiền mới ra**; nhật ký "Gửi duyệt hoàn … · chờ … duyệt". Nút gửi mờ khi còn thiếu ô; đang gửi thì khoá (bấm hai lần không ghi hai lần — máy
  thật: một hộp một mã lượt bấm).
- `[CHẮC]` **Tổng đơn KHÔNG đổi**: khoản hoàn trừ ở **ngày hoàn** — dòng **"Hoàn trả"** + **"Doanh thu thuần"** ở Báo cáo "Hôm nay", dòng "Hoàn trả (theo
  ngày hoàn)" ở Sổ sách, dòng "Hoàn tiền có duyệt" ở Đối soát (số máy chủ).
- `[CHẮC]` Chi tiết đơn có mục **Đã hoàn**: mỗi khoản "giờ · cách · số tiền · duyệt: ai" — **không bao giờ hiện số tài khoản khách** (số TK chỉ ở thẻ Cần duyệt
  cho người duyệt). Tiền mặt → **🖨 In phiếu chi** (in qua trình duyệt khổ 80 mm — chưa qua hàng đợi máy in): tờ "PHIẾU CHI", số tiền, lý do, người duyệt,
  hai chỗ ký **Khách nhận / Nhân viên chi**; lần 2 trở đi có **"IN LẠI · LẦN n"** (máy chủ đếm lần in trước khi in). Chuyển khoản → **📷 Gắn ảnh biên lai**
  (một lần) rồi **Xem ảnh** — CHỈ người duyệt khoản / quản lý / chủ quán thấy nút (cờ máy chủ). Duyệt xong ở Cần duyệt cũng hiện ngay nút phiếu chi / ảnh.

**Combo ở quầy (COMBO-1b, chủ quán chốt bản chạy thử 3.1 + 26.12)** — `thu/thu_combo.js`
- `[CHẮC]` Ô nhóm **Combo** chỉ hiện khi có combo đang chạy ở quầy; đang bán đơn sàn thì chỉ hiện combo chủ quán đã bật ở sàn đó (COMBO-1d). Mỗi combo: ảnh, tên, món mặc định nối " + ", giá lẻ gạch ngang (khi cao hơn),
  giá combo. Món mặc định ngừng bán → mờ, "Hết hàng", không bấm được.
- `[CHẮC]` Bấm combo → khung chọn: mỗi ô một hàng nút, món mặc định chọn sẵn ("mặc định"), món đổi ghi "+10.000đ" hoặc "đổi miễn phí"; ô không có món đổi ghi "(cố định)".
  Dưới món đang chọn là topping của CHÍNH món đó (giá topping thường, cùng giới hạn phần); đổi món thì topping món cũ bỏ. Có ghi chú và số lượng cho cả combo.
- `[CHẮC]` Dòng nền xanh "Combo 59.000đ + chênh 10.000đ − hạng Vàng 5% → 65.550đ": **máy chủ tính** (`POST /orders/tinh-thu`), màn không tự tính.
- `[CHẮC]` **Mua kèm** = món lẻ thường, giá thường. Giỏ: combo **một dòng** (tên, SL, tiền) + món bên trong thụt vào; chạm dòng để sửa; cùng combo cùng lựa chọn → cộng số lượng.
- `[CHẮC]` Đã chọn mã / voucher % rồi mới thêm combo → **tự gỡ** và báo "Đã gỡ …: <lý do máy chủ>. Mã chưa bị tính là đã dùng."; voucher tiền giữ.
- `[CHẮC]` Bill: một dòng combo + món bên trong (không ghi tiền; món đổi ghi chênh; topping có tiền). Combo tắt tích điểm: dòng "KHÔNG TÍCH ĐIỂM" ngay dưới dòng combo.
  Tem: mỗi ly bên trong một tem, chữ nhỏ tên combo; món không cần tem thì không in. Làm lại: từng món, nhãn "trong combo"; hoàn / huỷ chỉ theo cả đơn.
- `[CHẮC]` **Combo trên sàn (COMBO-1d, chủ quán 26.12)** — `thu/thu_combosan.js`. **Một chỗ sửa** (bản bấm thử chủ quán duyệt 27.12 20:40): mục **Bán trên sàn** là bảng điều khiển. *Món*: nhóm mở ra, đánh dấu từng món hoặc cả nhóm; món tick sẵn, combo để trống; bỏ tick thì biến mất khỏi lưới của sàn đó.
  *Mức giá*: một % cho cả sàn (tròn 1.000đ), hoặc gõ thẳng vào ô giá của món — ô nào cũng gõ được, gõ rồi thì đổi % không đổi giá đó, xoá trống là về theo %. *Báo cáo*: số đơn, tổng, phí, thuế, dự kiến về của sàn. Bật sàn là hiện ngay ở màn Bán hàng và lưu luôn phần đang sửa. Lưu một lần, PIN một lần. Form món và form combo không có phần này. Tiền chênh và topping cũng + % sàn. Giỏ đơn sàn: combo một dòng, ✎ sửa giá CẢ combo (gồm chênh, chưa gồm topping). Bill túi: một dòng + món bên trong, không dòng "không tích điểm".

**Chương trình đặc biệt ở quầy (CT-1c, chủ quán chốt Q1–Q14 ở CT-1b)** — `thu/thu_chuongtrinh.js`
- `[CHẮC]` Mỗi chương trình đang chạy = một nút ảnh + tên, nằm CÙNG HÀNG với các nhóm món trên thực đơn, kéo ngang để tìm; chương trình đang bật nhảy lên đầu hàng (BH-GON-1, chủ quán 29.12). Không có chương trình → không vẽ nút. Chỉ đơn Tại quầy: đơn sàn, đơn giao, giỏ có combo / gói nạp / thẻ /
  gift card → nút mờ kèm một câu lý do.
- `[CHẮC]` Bấm → hỏi "Đã xem <giấy tờ>?" (chương trình không cần giấy thì bật ngay). Bấm lại = bỏ, về giá thường. Bỏ khách, đổi sang khách khác, đổi kênh, đơn mới → tự bỏ.
  Bật rồi mới chọn khách thì giữ.
- `[CHẮC]` Giỏ hai phần: "Học sinh — miễn 1 món" (món đầu giỏ) và "Người đi cùng — giảm 50%". Chương trình không miễn món nào (Sinh nhật): một phần "Giảm 50% cả đơn".
  Chưa đủ món miễn thì thực đơn chỉ bấm được món hợp lệ. Xoá món miễn → món kế lên thay.
- `[CHẮC]` Món đầu không hợp lệ → nhãn đỏ "Món này không được miễn", khoá nút thu, món hợp lệ có nút "↑ Món học sinh" để đưa lên đầu.
- `[CHẮC]` Chương trình không cho mã / voucher → bật là gỡ, ô mã và chip ẩn. **Mọi số tiền do máy chủ tính** (`tinh-thu`); màn khách cùng số, cùng tên chương trình.
- `[CHẮC]` Bill: "CHƯƠNG TRÌNH: …" + "Đã xem … · NV …" dưới tên khách; tiêu đề hai phần; giá gạch → giá trả; Giá gốc → Miễn → Giảm → TỔNG. Tắt tích điểm: "ĐƠN CHƯƠNG TRÌNH —
  KHÔNG TÍCH ĐIỂM", không khối điểm, không ô mã nhận điểm — ô mã TIỀN THỪA vẫn in. Màn Đơn ghi 🎓 tên chương trình trước danh sách món.

**Dòng hộ kinh doanh trên bill (DONVI-1b)** — `thu/thu_hoquay.js`
- `[CHẮC]` Công tắc ở Cài đặt, mặc định TẮT. Bật → "tên hộ · MST · địa chỉ" ngay dưới tên quán, chỉ bill khách; phần nào trống thì bỏ, không để dấu thừa.

## 5 · ĐÃ LOẠI — đừng dựng lại

- `[CHẮC]` **Chọn bàn · gọi thêm vào bàn · thu gộp nhiều bill** — quán không đánh số bàn, khách trả ngay khi cầm bill. Thu gộp còn kéo theo một **đường tiền mới** ở máy chủ.
- `[CHẮC]` **Nút "In lại" trên thanh báo sau khi in** — chủ quán thấy thừa.
- `[CHẮC]` **Hoàn tác kiểu xoá đơn** — hoàn tác phải **quay lại bước chọn cách trả, giữ nguyên giỏ**.
- `[CHẮC]` **Popup thanh toán nhiều bước** — cả vòng cũ tốn 11 lần bấm · 4 popup · 2 lần đổi màn; bản mẫu còn 4 lần bấm · 0 popup.

## 6 · CÒN CHỜ CHỦ QUÁN QUYẾT — không tự quyết thay

- `[CHẮC]` ① Ngưỡng **10 phút** (bill chờ đỏ) và **5 giây** (hoàn tác). ② Có tuỳ chỉnh nào **làm đổi giá** không (cỡ ly, topping)? Có thì P14 phình thành việc lớn. ③ Bao giờ mua máy in (quyết P16 dừng ở đâu, P17 bắt đầu khi nào). ④ Làm trang nhận điểm tạm hay đợi App KH. ⑤ Đơn app có cần nhân viên "nhận đơn" trước khi in.

## 7 · KIỂM BẢN MẪU CÒN NGUYÊN

```bash
bash chay_thu.sh          # phải: TỔNG: 574 đạt · 0 hỏng (COMBO-1d: +20 bán trên sàn, 554 → 574; CT-1c: +48 chương trình, +4 dòng hộ, 502 → 554; DON-GOP-1: 190 → 224; HUY-LIEN-1: 224 → 235; TAM-DUNG-BH-1: +25 → 260; NHAN-MON-1: +6 → 266; … → 273 (đo 13.12); KENH-1: +53 → 326; LAM-LAI-1: +25 → 351; LAM-TRON-1: +19 → 370; KENH-1b: +11 → 381 — chat đo lúc ghép 17.12; LAM-TRON-1b: +1 → 382 — chat đo lúc ghép 18.12; HOAN-TIEN-2b: +26 → 408; MANKHACH-2b: +13 → 421 — chat đo lúc ghép 18.12; MANKHACH-2c: +11 → 432; MANKHACH-3: +12 → 444; đo lại trước COMBO-1b: 460; COMBO-1b: +42 → 502)
```
- `[CHẮC]` Bài nào **không in ra được kết quả** bị tính là **SẬP = hỏng** — bộ chạy không bao giờ im lặng bỏ qua.
- `[CHẮC]` Sửa bản mẫu xong mà số phép thử **giảm**, hoặc có bài sập, là đã làm hỏng một hành vi đã chốt.
