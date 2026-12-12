# ĐẶC TẢ GIAO DIỆN POS — bản mẫu đã chốt
**Ngày chốt:** 22–23.09.2026 · Dùng cho **P13 · P14 · P15 · P16 · P18**
Quy ước: `[CHẮC]` = kiểm được bằng file/lệnh · `[ĐOÁN]` = suy luận chưa kiểm.

---

## 0 · CÁCH DÙNG BỘ NÀY

- `ban_mau_pos.html` — **mở bằng trình duyệt, bấm thử được**. Đây là **bản vẽ đã chốt với chủ quán**, không phải gợi ý.
- `thu/` + `chay_thu.sh` — **156 phép thử** chạy trên chính bản mẫu (`bash chay_thu.sh`).
- Luật làm việc: **đổi thiết kế thì sửa bản mẫu trước**, chạy lại 156 phép, rồi mới sửa mã thật. Bản mẫu và mã thật lệch nhau là mất điểm tựa.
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

**Ghi chú từng ly (P14)**
- `[CHẮC]` Hai phần **không đụng nhau**: bỏ nút mặc định không làm mất chữ đã gõ, và ngược lại.
- `[CHẮC]` Lưu xuống máy chủ vẫn **một cột `notes`**, hai phần cách nhau bằng **dấu xuống dòng**; ô gõ một dòng nên không bao giờ lẫn ranh giới. Máy chủ cắt 200 ký tự (`server/routes/orders.js:363`; màn hình cũng cắt ở `client/src/pages/Sales.jsx:717`).
- `[CHẮC]` **Tách ly**: ly mới **sạch ghi chú**, ô gõ mở sẵn. Chạm thêm món luôn vào **dòng chưa có ghi chú**.
- `[CHẮC]` Giới hạn tem ~**40 ký tự**: quá thì tem cắt kèm "…", bill khách và phiếu pha chế vẫn in đủ, màn xem trước báo trước. *(Con số 40 là **ước lượng**, chưa in thử tem thật.)*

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

## 5 · ĐÃ LOẠI — đừng dựng lại

- `[CHẮC]` **Chọn bàn · gọi thêm vào bàn · thu gộp nhiều bill** — quán không đánh số bàn, khách trả ngay khi cầm bill. Thu gộp còn kéo theo một **đường tiền mới** ở máy chủ.
- `[CHẮC]` **Nút "In lại" trên thanh báo sau khi in** — chủ quán thấy thừa.
- `[CHẮC]` **Hoàn tác kiểu xoá đơn** — hoàn tác phải **quay lại bước chọn cách trả, giữ nguyên giỏ**.
- `[CHẮC]` **Popup thanh toán nhiều bước** — cả vòng cũ tốn 11 lần bấm · 4 popup · 2 lần đổi màn; bản mẫu còn 4 lần bấm · 0 popup.

## 6 · CÒN CHỜ CHỦ QUÁN QUYẾT — không tự quyết thay

- `[CHẮC]` ① Ngưỡng **10 phút** (bill chờ đỏ) và **5 giây** (hoàn tác). ② Có tuỳ chỉnh nào **làm đổi giá** không (cỡ ly, topping)? Có thì P14 phình thành việc lớn. ③ Bao giờ mua máy in (quyết P16 dừng ở đâu, P17 bắt đầu khi nào). ④ Làm trang nhận điểm tạm hay đợi App KH. ⑤ Đơn app có cần nhân viên "nhận đơn" trước khi in.

## 7 · KIỂM BẢN MẪU CÒN NGUYÊN

```bash
bash chay_thu.sh          # phải: TỔNG: 266 đạt · 0 hỏng (DON-GOP-1: 190 → 224; HUY-LIEN-1: 224 → 235; TAM-DUNG-BH-1: +25 → 260; NHAN-MON-1: +6 → 266)
```
- `[CHẮC]` Bài nào **không in ra được kết quả** bị tính là **SẬP = hỏng** — bộ chạy không bao giờ im lặng bỏ qua.
- `[CHẮC]` Sửa bản mẫu xong mà số phép thử **giảm**, hoặc có bài sập, là đã làm hỏng một hành vi đã chốt.
