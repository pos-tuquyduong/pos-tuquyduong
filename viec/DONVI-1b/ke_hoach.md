# DONVI-1b — kế hoạch (ĐÃ DUYỆT 25–26.12.2026)

> **Đọc kèm phần chủ quán duyệt ở cuối `phieu.md` — phần đó THẮNG.** Khác bản dưới: (Q6) đơn hộ khác KHÔNG chặn cứng mà cần quyền `qt_don_ho_khac` + PIN, không quyền thì xin đích
> danh ở mục Việc; (Q7) đơn App / sàn tính cho hộ ĐANG BÁN, không có `HO_ONLINE`; (Q10) tiền đầu két cài sẵn từng hộ, máy tự mở két; (Q2) dải nhắc màu vàng; (Q13) thêm tông
> Xanh thiên thanh cho Sami; lịch sang hộ chưa có cổng chuyển khoản bị từ chối. Đã làm: két chia theo CA KHAY (đổi A → B → A trong ngày vẫn đúng từng khay) thay vì chỉ theo ngày;
> bản mẫu giao diện chưa sửa được (xem `## Câu hỏi` của `trang_thai.md`).

**Lời thường trước:** đổi hộ ở quầy sẽ giống như mở một phần mềm khác: màu đổi theo hộ, trên cùng mọi màn có dải "Đang bán: <tên hộ>", tới giờ đổi mà
quầy còn giỏ dở thì **máy chủ tự chờ** giỏ in xong / trống rồi mới đổi, két hộ cũ tự chuyển sang "Chờ đếm" (không bắt dừng bán). Việc lớn (ước ~1.500
dòng) nên mình đề xuất **chia hai phiếu**: phiếu này (1b) làm phần ở quầy + két + bill; phiếu sau (1c) làm "mọi báo cáo chỉ thấy hộ đang bán" + tab Thuế.
**Bạn cần làm:** đọc mục 1 (chia việc) và mục 2 (13 chỗ phiếu chưa chốt — mỗi chỗ mình đã đề xuất sẵn), trả lời "đồng ý" hoặc sửa từng câu.

Đã đọc trong lượt này (K1): `server/ho/tinh.js`, `server/ho/duLieu.js`, `server/ho/duong.js` (cả 3 file), `server/nang_cap/099_ho_kinh_doanh.js`,
`server/routes/orders.js` 97–130 (GET / Lịch sử đơn) + 1185–1225 (hộ của đơn `hoDon` :1210) + 1490–1495 (gói khách có order_id) + 1524–1528 (thẻ hạng có
order_id) + 1895–1903 (dòng ví `debt_payment` có order_id, không ho_id), `server/utils/giuCho.js` 95–150 (phiên: `ho = hoLuc` :109, chặn payOS hộ ≠ 1 :111),
`server/utils/doiSoat.js` 140–358 (`cauDongTienSo` :149, `tienTheoSo` :178, `tongHop` :185, `soSach` :305, `soKet` :343), `server/routes/wallets.js`
116–120 (`ghiVi(…, ho = null)`), `server/routes/hoaDon.js` 1–25 + 122–126 (đầu bill chỉ đọc `store_name/address/phone`), `server/database.js` 966–978
(`pos_doi_soat_ghi`), `client/src/index.css` :5 `--primary #B91C1C`, :36 `--sidebar-bg`, :841 nút giữa `#c23030`, `client/src/pages/BanHang/banHang.css`
:97 nút "Xem giỏ" `#931c1b→#7f1d1d`, `client/src/components/Layout.jsx` 250–256 (`khu-dai` — chỗ chèn dải), `client/src/pages/BanHang/BanHangMoi.jsx`
258–270 (giỏ `gio` chỉ sống trong màn, không lưu máy), `ban_mau_pos/ban_mau_pos.html` 714–722 (đầu bill bản mẫu), `ban_mau_pos/chay_thu.sh`,
`ban_mau_pos/DAC_TA.md` :217 (444 phép), `QUYET_DINH_CHU_QUAN.md` 147–148, 526–540, 566. Phần còn lại agent phụ chỉ đọc dò (mình kiểm lại các dòng trên):
mọi chỗ ghi `ho_id` (chỉ 3 bảng; KHÔNG báo cáo nào đọc `ho_id` — `grep -rn "ho_id" server` chỉ ra chỗ ghi), các bảng tiền khác đều có `order_id`.

---

## 1. Chia việc (Ngân sách phiếu: > ~700 dòng code thì đề xuất tách)

| | **DONVI-1b — phiếu này** | **DONVI-1c — phiếu riêng (chat soạn khi 1b gộp)** |
|---|---|---|
| Nội dung | hộ đang bán do MÁY CHỦ giữ + chờ giỏ (nhịp quầy) · hộ cố định cho App / sàn · tông màu + dải tên · thẻ "Hộ kinh doanh" trong Cài đặt riêng · két theo hộ + "Chờ đếm" + mở két · dòng hộ trên bill (bản mẫu trước) · cổng máy chủ: huỷ / hoàn / đền đơn hộ khác bị chặn · nhật ký đổi hộ | mọi báo cáo (Hàng ngày, Chiết khấu, Gói SP, Đối soát tổng hợp + bất biến, Sổ sách, Kênh bán, Sản phẩm) + Lịch sử đơn lọc hộ đang bán · tab Thuế + xuất Excel |
| Nghiệm thu phủ | gạch 1 (K5 quán một hộ), 2 (chờ giỏ), 3 (két), 5 (bill), 6 (ảnh phần quầy) | gạch 4 (báo cáo lọc + Thuế), 6 (ảnh Thuế, báo cáo) |
| Ước lượng | code ~750 (máy chủ ~330 · màn hình ~380 — riêng rà màu cứng: 97 mã đỏ trong 22 file · bản mẫu ~40) · bài thử ~500 | code ~450 · bài thử ~350 |

**Lý do chia đúng chỗ này:** 1b xong là tiền đã GHI ĐÚNG HỘ và két tách hộ (phần rủi ro tiền); 1c chỉ thêm điều kiện lọc vào câu đọc báo cáo (không ghi gì).
Khoảng giữa hai phiếu, báo cáo vẫn hiện cả quán như HÔM NAY — TRỪ két ở Đối soát (1b đã tách két theo hộ) (DONVI-1a đã cho đổi hộ theo lịch mà báo cáo chưa lọc — không tệ hơn hiện tại), còn cổng
"huỷ / hoàn đơn hộ khác" đã chặn ở máy chủ ngay trong 1b nên tiền két không lẫn.
**Phương án B** (một phiếu ~1.550 dòng): một PR quá lớn để soát độc lập, vượt ngân sách — không chọn.

**Phụ thuộc:** thẻ "Hộ kinh doanh" gắn vào khung **Cài đặt riêng của DOC-BAO-CAO-1** — lúc mở phiên khung này CHƯA có trên main
(`grep -rln "CaiDatRieng\|cai-dat-rieng" client/src server` rỗng). Duyệt xong mà main vẫn chưa có → máy dừng ghi `## Câu hỏi`, không tự dựng khung thứ hai
(LUAT §9.2). Thẻ hộ hiện có (`client/src/pages/CaiDat/HoKinhDoanh.jsx`, ở Thông tin quán) sẽ CHUYỂN vào thẻ mới, không để hai nơi.

---

## 2. Chỗ phiếu chưa chốt — đề xuất để chủ quán duyệt cùng kế hoạch

| # | Câu | Đề xuất của mình |
|---|---|---|
| Q1 | Chia 1b / 1c (mục 1) | **Đồng ý chia.** |
| Q2 | Trần chờ giỏ | Chờ **không giới hạn**, nhưng quá **15 phút** (hằng số có tên `CHO_DOI_HO_PHUT`) thì mọi quầy hiện dải đỏ "Đã tới giờ đổi sang <hộ B> từ HH:MM — in hoặc xoá giỏ đang dở để đổi". Không tự ép đổi (ép = giỏ bắt đầu ở hộ A bị tính cho hộ B, trái câu "tự chờ"). Cần đổi gấp → "Đổi hộ ngay" (Q3). |
| Q3 | "Đổi hộ ngay" có chờ giỏ không | **Không chờ** — bấm (PIN) là đổi ngay; nếu lúc đó có quầy đang có giỏ dở, hộp xác nhận ghi "Quầy đang có giỏ dở — đơn đó sẽ tính cho <hộ mới>". Lịch thì chờ (Q2). |
| Q4 | Két khi một khay chung | Số két theo hộ chỉ đúng khi **mỗi hộ một khay rời** (đổi hộ thì rút khay) — vì không đếm lúc đổi, máy không thể tách tiền hai hộ trong CÙNG một khay. Đề xuất dùng 2 khay (như chat đề xuất); phần mềm làm theo 2 khay. |
| Q5 | Thu bill chưa thu của hộ cũ sau khi đổi | Vẫn thu ở màn Bán hàng như cũ (khách đang ngồi chờ trả); bill hiện nhãn **"Bill hộ A — bỏ tiền vào khay hộ A"**. Doanh thu + tiền mặt tính vào hộ A (hộ của bill — luật 8). Không bù trừ. Hệ quả: khay A đã đếm rồi mới thu thêm bill A → két A hiện lệch đúng số đó, nhân viên đếm lại (thêm dòng — sổ chỉ thêm, dòng mới nhất là số dùng). |
| Q6 | Huỷ / hoàn / đền đơn của hộ khác | **Máy chủ chặn** `409 DON_HO_KHAC` "Đơn của <hộ A> — đổi về <hộ A> rồi làm" (đơn giản, độc lập — chat đề xuất). **Trừ đơn App / sàn** (hộ cố định): đơn App vào liên tục cả khi quầy đang bán hộ khác, huỷ đơn App ở thẻ đơn App vẫn phải làm được. |
| Q7 | Hộ cố định cho App / sàn | Hôm nay chỉ hộ 1 có cổng nhận chuyển khoản (`giuCho.js:111` chặn QR hộ ≠ 1 → chọn hộ khác thì App mất chuyển khoản), và chân trang web lấy thông tin hộ 1 qua `/api/kh/quan` (`routes/kh/index.js:261` `choWeb` — luật 1, Cấm đổi `/api/kh`). Đề xuất **đơn giản hơn: chưa làm ô chọn** — hằng số có tên `HO_ONLINE = 1` một chỗ, thẻ chỉ HIỆN "Đơn App / web / sàn: luôn tính cho <hộ 1>"; ô chọn làm khi hộ 2 có cổng (lúc đó phải đổi cả chân trang web → việc riêng có hỏi App KH). Nếu chủ quán vẫn muốn ô chọn ngay: lưu được nhưng máy chủ chỉ nhận hộ có cổng (hôm nay = hộ 1). Sàn đổi theo luật 1: hôm nay DONVI-1a cho đơn sàn theo giờ (`kenh/duLieu.js:94`) → hộ cố định. |
| Q8 | Chỗ cứng màu đỏ | Màu **thương hiệu** đổi theo tông (thanh bên, nút chính, "Xem giỏ", nút giữa thanh dưới, dải, viền chọn…). Màu **cảnh báo / lỗi / huỷ** (nút Huỷ đơn, hộp lỗi, số âm) **giữ đỏ** ở mọi tông — đỏ ở đó là nghĩa "nguy hiểm", đổi sang hồng / xanh dễ bấm nhầm. |
| Q9 | Dải "Đang bán" khi quán một hộ | **Không hiện** (quán chỉ một hộ đang dùng → mọi thứ y như trước, ca K5). Hiện khi có ≥ 2 hộ đang dùng. |
| Q10 | Két hộ chưa từng có mốc | Luật 5 đã chốt "tiền đầu nhập được, mặc định 0" — làm đúng như vậy (không hỏi lại). Chỗ chưa chốt chỉ là: hộ CHƯA TỪNG đếm két (chưa có mốc) thì lúc đổi sang hộ đó, quầy hỏi tiền đầu (mặc định 0) → một dòng sổ "mở két" làm mốc. Hộ đã có mốc (lần đếm trước, "để lại") thì không hỏi lại mỗi lần đổi. |
| Q11 | Dòng hộ trên bill in lại | Theo **hộ của ĐƠN**, không theo hộ đang bán: in lại bill hộ A lúc đang bán hộ B vẫn ghi hộ A (tờ in lại phải giống tờ gốc). |
| Q12 | Chữ dòng hộ | `<tên hộ> · MST <mã số thuế> · <địa chỉ>`; ô trống thì bỏ phần đó (không để "MST ·" rỗng). Một dòng chữ nhỏ ngay dưới "TỨ QUÝ ĐƯỜNG". |
| Q13 | Hai tông mới cho các phần chưa có số | Chat đã cho `--primary` + nền thanh bên. Mình suy các sắc còn lại theo cùng tỉ lệ với Đỏ son (nhạt / đậm / rất đậm / nền nhạt) — chủ quán chốt qua ảnh 3 tông ở bước ảnh. |

---

## 3. Thiết kế DONVI-1b

### 3.1 Hộ đang bán do MÁY CHỦ giữ + chờ giỏ (luật 4)
Hôm nay hộ tính thuần theo giờ (`hoTheoGio`, `ho/tinh.js:46`) ngay lúc ghi đơn → không thể "chờ". Đổi thành **trạng thái lưu** + **đích theo lịch**:
- Khoá `pos_settings.ho_dang_ban` = `{ ho, tu_luc, theo }` (trong `KHOA_HO` → PUT /settings đã chặn `KHOA_RIENG`). **Vắng khoá → hành vi cũ y nguyên**
  (`hoTheoGio`) — quán một hộ không bao giờ ghi khoá này (ca K5).
- `hoLuc(q, now)` (một hàm — mọi nơi đang gọi giữ nguyên lời gọi): đọc khoá; có → `ho` của khoá; vắng → `hoTheoGio` như cũ. **Không ghi gì** trong đường bán.
- **Nhịp quầy** `POST /api/pos/ho/nhip { may, co_gio }` — mọi nhân viên đăng nhập. Màn Bán hàng gửi **NGAY lúc giỏ đổi trống ↔ có món** (giỏ bắt đầu ngay sau
  một nhịp vẫn báo kịp — tránh đổi hộ dưới chân một giỏ vừa mở), `Layout.jsx` gửi giữ sống mỗi 30 s (mọi màn — đó cũng là lúc quầy nhận tông / dải mới).
  `co_gio` = giỏ có món hoặc đang chờ phiên thanh toán. Máy chủ giữ nhịp **trong bộ nhớ** (Map máy → { co_gio, luc }; không ghi Turso mỗi nhịp; Render
  một tiến trình). Nhịp cũ quá 75 s (`NHIP_HET_GIAY`) = máy đã tắt, không tính. Còn khe rất nhỏ (giỏ mở đúng lúc nhịp của máy khác đang đổi) — ghi CHƯA KIỂM.
- **Đổi** chỉ xảy ra trong `nhip` (và "Đổi hộ ngay"): đích = `hoTheoGio(cấu hình, now)`; đích ≠ trạng thái **và** không máy nào có giỏ dở (kể cả máy đang
  gửi) **và** tiến trình đã sống ≥ 75 s (vừa khởi động lại thì chưa biết máy nào có giỏ) → trong MỘT giao dịch: `UPDATE pos_settings … WHERE key = 'ho_dang_ban'
  AND value = <cũ>` (kiểm `changes` — hai máy cùng nhịp chỉ một lần đổi), ghi dòng `pos_ho_doi` (3.4). Còn giỏ → trả `cho_doi { ho, tu_luc, qua_tran }`.
- Trả về cho quầy: `{ dang_ban: { ho, ten, tong }, cho_doi, nhieu_ho }` → dải tên + tông màu + dải chờ. Đơn nào cũng ghi hộ lúc GHI đơn ở máy chủ (`orders.js:1210`),
  giỏ dở lúc tới giờ → đơn in sau đó vẫn hộ cũ (trạng thái chưa đổi), rồi nhịp kế tiếp mới đổi. Không tin giờ màn hình.
- "Đổi hộ ngay" (`POST /ho/doi-tay`, giữ PIN chủ quán) ghi luôn trạng thái (không chờ — Q3) cùng giao dịch đang có.

### 3.2 Hộ cố định cho App / sàn (luật 1)
Hằng số `HO_ONLINE` (Q7) trong `server/ho/tinh.js`. `giuCho.js:109`: `kenh === 'APP'` → `HO_ONLINE`, còn lại `hoLuc`. `kenh/duLieu.js:94` (đơn sàn) → `HO_ONLINE`.
`/api/kh` không đổi một chữ (hộ là chuyện bên trong máy chủ; hợp đồng không có trường hộ; chân trang web `choWeb` = hộ 1 = `HO_ONLINE`, giữ nguyên).

### 3.3 Tông màu + dải tên (luật 2, 3, 9)
- Bộ màu MỘT chỗ: khối CSS `:root[data-tong="hong"] { --primary…; --do…; --sidebar-bg…; --nut-gio…; --nut-giua… }` và `[data-tong="xanh_ngoc"]` trong
  `client/src/index.css` (Đỏ son = `:root` hiện có, không khối riêng); `Layout.jsx` chỉ đặt MỘT thuộc tính `document.documentElement.dataset.tong`. Máy chủ chỉ giữ MÃ tông của từng hộ: khoá `ho_tong_mau` = `{"1":"do_son","2":"hong"}` (kiểm mã nằm trong danh sách
  máy chủ `TONG_HOP_LE` — một danh sách mã, chép ở 2 nơi như `KHONG_AN`, có bài thử khớp).
- `Layout.jsx`: đặt `dataset.tong` theo `dang_ban.tong` (quán một hộ → không đặt = đỏ như cũ); chèn `DaiHo` vào `khu-dai` (`Layout.jsx:251`) "Đang bán: <tên hộ>" khi `nhieu_ho`.
  Tên quán + logo (`Layout.jsx:55–56`) giữ nguyên mọi hộ.
- Hai chỗ cứng màu: `banHang.css:97` và `index.css:841` đổi sang biến. Các chỗ cứng `#b91c1c` khác: rà từng chỗ, chỗ là màu thương hiệu → biến, chỗ là
  cảnh báo / huỷ → giữ (Q8). Tem ly, màn khách không đụng (`manKhach.css` có biến riêng).

### 3.4 Két theo hộ + "Chờ đếm" (luật 5)
- Bước `server/nang_cap/120_ho_quay.js` (chỉ THÊM): `pos_doi_soat_ghi.ho_id INTEGER` (NULL = hộ 1, dòng cũ không điền lại); bảng `pos_ho_doi` (id, tu_ho,
  sang_ho, luc, theo `lich|doi_tay`, nguoi, ket_may — số két hộ cũ máy tính lúc đổi). Sao lưu / khôi phục: thêm bảng vào danh sách bảng sao lưu `backup.js:139` VÀ
  danh sách sổ tiền KHÔNG ghi đè `backup.js:254` (cùng khuôn `pos_doi_soat_ghi`). Dọn đơn thử: danh sách "két ngày nào sẽ lệch" (`donThu.js:220`) thêm hộ.
- **Công thức tiền không đổi một chữ:** `cauDongTienSo(cach, loc)` (`doiSoat.js:149`) đã nhận hàm `loc(cotNgay, cotDon, cotSdt)` chèn vào TỪNG câu con.
  `tienTheoSo(tu, den, cach, ho)` thêm vào `loc` điều kiện hộ: nhánh có `cotDon` → `COALESCE((SELECT ho_id FROM pos_orders WHERE id = <cotDon>), 1) = ?`
  (bán, thu nợ, huỷ, hoàn tiền mặt, hoàn có duyệt — đều theo hộ của ĐƠN, đúng luật 8); nhánh nạp tay (`cotSdt`) → `COALESCE(ho_id, 1) = ?`. Không truyền
  `ho` → **không lọc**, câu y cũ (Đối soát toàn quán, dọn đơn thử `donThu.js:90`, cửa Chi Mai không đổi).
- `soKet(ngay, ho)`: mốc + lịch sử đếm lọc `COALESCE(ho_id,1) = ho`, số theo sổ = `tienTheoSo(…, ho)`. **Không truyền → không lọc** (y cũ — `chayDoiSoat`
  `doiSoat.js:630` gọi `soKet(ky.tu)`; màn Đối soát của quầy truyền hộ đang bán qua tham số máy chủ tự gắn, không từ màn hình). Mốc vẫn theo NGÀY
  (`g.ky < ?` :345 — giữ): két theo hộ là sổ theo ngày của từng khay; đổi A → B → A trong ngày thì lần đếm sau cùng của ngày là số dùng (khuôn đang có).
  Hộ chưa có mốc: dòng "mở két" (loai `ket_mo`, tiền đầu — Q10) là mốc tính từ CHÍNH ngày đó; chưa có cả mốc lẫn mở két → trạng thái "chưa có mốc" như hôm nay,
  "Chờ đếm" hiện tiền vào hôm nay của hộ đó thay cho số máy.
- Lúc đổi (3.1): `ket_may = soKet(hôm nay, hộ cũ).so_theo_so` ghi vào `pos_ho_doi`. Đối soát của hộ cũ hiện **"Chờ đếm — máy tính X đ (chốt HH:MM)"** khi
  hôm nay chưa có dòng đếm của hộ đó sau giờ đổi; nhân viên đếm lúc rảnh → `POST /reports/doi-soat/ghi` (đường đang có, thêm `ho_id` = hộ đang bán, KHÔNG
  nhận từ thân) → chênh = đếm − số theo sổ (hàm `soKet` đang có). Hộ mới: tiền đầu theo Q10.
- Đối soát hiện két của **hộ đang bán** + **một thẻ nhỏ "Khay hộ A chờ đếm"** (chỉ số máy + ô nhập — không hiện báo cáo nào khác của hộ A): khay A đã rút
  nên đếm ngay khi rảnh, không phải đổi về hộ A. Cửa ghi nhận hộ của khay chờ đếm chỉ khi hộ đó có dòng `pos_ho_doi` hôm nay chưa đếm (máy chủ kiểm), không nhận
  hộ tuỳ ý từ thân.

### 3.5 Dòng hộ trên bill (luật 6) — bản mẫu TRƯỚC
- `ban_mau_pos/ban_mau_pos.html` 714–716: dòng nhỏ dưới "TỨ QUÝ ĐƯỜNG" khi `S.dongHo` bật; `ban_mau_pos/thu/thu_hoquay.js` (bài mới: tắt → y cũ, bật → đúng dòng,
  đổi hộ → dòng đổi, in lại theo hộ của đơn); `DAC_TA.md` thêm mục; `chay_thu.sh` 444 → 444 + n (không giảm).
- Máy chủ: `dungHoaDon` (`routes/hoaDon.js:122`) DÙNG CHUNG với bill App (`:121`, `utils/dongHoaDon.js`) → KHÔNG thêm vào `dungHoaDon`; chỉ cửa quầy
  `GET /hoa-don/:id` gắn `quan.dong_ho` = chuỗi Q12 của **`o.ho_id`** khi khoá `ho_dong_bill = '1'`; tắt → không có trường (bill y cũ, so bằng). Bill App
  không đổi (ca D6). Dữ liệu hộ từ `dsHo` (`ho/duLieu.js:29` — hộ 1 = Thông tin quán), không gõ lại.
- Màn hình: `client/src/utils/hoaDon.js` `dungHoaDon` (:228; khối `dau` :327) đưa `dau.dong_ho`; `InvoicePreview.jsx` (:692–693) vẽ dòng. Không thêm vào `KHONG_AN` (bật / tắt
  bằng công tắc PIN, không phải chữ Cài đặt hoá đơn).

### 3.6 Thẻ "Hộ kinh doanh" trong Cài đặt riêng (luật 10)
Chuyển `HoKinhDoanh.jsx` vào khung Cài đặt riêng (DOC-BAO-CAO-1), thêm: hộ đang bán + đang chờ đổi, Đổi hộ ngay (đang có), lịch (đang có), dòng "Đơn App / web / sàn: <hộ cố định>"
(Q7), tông từng hộ (3 ô màu), công tắc dòng hộ trên bill, **nhật ký đổi hộ** (đọc `pos_ho_doi`: lúc · từ → sang · ai / "theo lịch" · số két chốt). Các khoá mới (`ho_tong_mau`, `ho_dong_bill`)
ghi qua cửa `server/ho/duong.js` (chủ quán + PIN, `nk.ghi` nhật ký Cài đặt — khuôn đang có).

### 3.7 Cổng huỷ / hoàn / đền đơn hộ khác (Q6)
MỘT hàm `kiemHoDon(q, order)` trong `server/ho/duLieu.js` → `409 DON_HO_KHAC` khi `COALESCE(o.ho_id,1) ≠ hộ đang bán` và đơn không phải App / sàn. Gọi ở
**route** (không trong `huyDonTrongGiaoDich` :2034 — hàm này còn được gọi từ duyệt huỷ ở mục Việc `viec/duLieu.js:354` và đánh dấu đơn thử PUT /:id/don-thu
`orders.js:2223`; hai đường đó KHÔNG chặn: duyệt huỷ đã qua cổng lúc XIN ở quầy, đơn thử là việc dọn của chủ quán — ca K5 E5, E6). Mọi đường trả tiền ra ở
quầy (K4): huỷ `orders.js` PUT /:id/cancel + xin huỷ ở mục Việc + DELETE /:id (:2260 — xoá hẳn dòng đơn nên phải chặn TRƯỚC; dòng tiền mồ côi của đơn đã xoá
rơi về hộ 1, tổng toàn quán không đổi — ca C3); huỷ gói khách `packages.js:257` (hoàn vào ví theo đơn mua gói); hoàn có duyệt — thêm vào cổng ĐÃ CÓ `chanDon`
(`hoan/duLieu.js:30`, gọi ở :56 xem, :69 xin, :109 thực hiện — dùng lại, không viết cổng thứ hai); yêu cầu hoàn cũ `refunds.js` POST / (:114) + duyệt (:154);
đền `damages.js` POST / (:150). Thu bill chưa thu (`pay-debt` :1780) **không** chặn (Q5).

---

## 4. Ca thử ↔ Nghiệm thu (bài `cong_cu/thu_DONVI1b.js` + `ban_mau_pos/thu/thu_hoquay.js`)

| Nghiệm thu | Ca (đỏ trên gốc trước) |
|---|---|
| K5 quán một hộ y như trước | A1 không khoá `ho_dang_ban` → `hoLuc` = `hoTheoGio` (so bằng nhiều giờ); A2 nhịp ở quán một hộ KHÔNG ghi khoá, `nhieu_ho = false`; A3 `tienTheoSo` không `ho` = câu cũ (so số với gốc trên cùng dữ liệu); A4 `soKet` không `ho` = gốc; A5 bill tắt công tắc = JSON bill gốc (so bằng); A6 GET /orders, báo cáo không đổi (1c mới lọc) |
| Chờ giỏ | B1 tới giờ, máy M có giỏ → đơn ghi lúc đó `ho_id` = hộ cũ; nhịp `co_gio=0` → đổi, đơn kế tiếp hộ mới; B2 trần: quá 15' vẫn chờ, `qua_tran = true` (ngay dưới 15' → false); B3 hai máy: máy 1 trống, máy 2 có giỏ → không đổi; máy 2 trống → đổi; B4 hai nhịp cùng lúc → đúng MỘT dòng `pos_ho_doi`; B5 nhịp cũ 76 s không chặn, 74 s vẫn chặn; B6 vừa khởi động < 75 s không đổi; B6b giỏ mở (nhịp tức thời) ngay sau nhịp giữ sống → không đổi; B7 "Đổi hộ ngay" đổi khi có giỏ; B8 đơn App / sàn = `HO_ONLINE` dù quầy đang hộ B (nếu chủ quán chọn có ô chọn ở Q7: thêm B9 chọn hộ chưa có cổng → 400) |
| Két | C1 đổi hộ không đòi đếm, `pos_ho_doi.ket_may` = `soKet(hộ cũ).so_theo_so`; C2 đếm hộ cũ → chênh đúng (bộ số có lệch dương / âm / 0); C3 đối chứng: Σ `tienTheoSo(ho)` các hộ = `tienTheoSo` toàn quán, cả tiền mặt lẫn CK, dữ liệu có bán / thu nợ sau đổi / nạp tay / huỷ / hoàn tiền mặt / hoàn có duyệt; C4 thu bill hộ A sau khi đổi sang B → tiền vào két A, không vào B; C5 cửa ghi đếm không nhận `ho_id` từ thân; C6 hai người cùng ghi đếm → hai dòng sổ, dòng sau là số dùng (khuôn đang có); C7 mở két hộ chưa có mốc: tiền đầu nhập → mốc từ chính ngày đó, không nhập → 0; C8 ghi đếm cho hộ KHÔNG có khay chờ đếm hôm nay → từ chối; C9 thân POST /orders / phiên gửi `ho_id` / `ho` → bị bỏ qua (máy chủ quyết); C10 phiên tạo trước lúc đổi, chốt sau → hộ của phiên; C11 nạp tay sau khi đổi → hộ mới |
| Bill | D1 tắt → bill y cũ (so bằng); D2 bật → đúng chuỗi Q12 của hộ đơn (MST trống → bỏ phần MST); D3 đổi hộ → đơn mới dòng mới; D4 in lại đơn hộ A lúc đang hộ B → dòng hộ A; D5 bản mẫu `chay_thu.sh` ≥ 444 + n, 0 hỏng; D6 bill App (`utils/dongHoaDon.js`) bật công tắc vẫn y cũ |
| Cổng hộ khác (Q6) | E1 huỷ / hoàn / đền đơn quầy hộ A lúc đang hộ B → 409 `DON_HO_KHAC`, không ghi gì; E2 cùng đơn đổi về A → làm được (K5); E3 đơn App hộ cố định huỷ được lúc đang hộ B (K5); E4 thu bill chưa thu hộ A lúc đang B → được (K5); E5 duyệt huỷ ở mục Việc + E6 đánh dấu đơn thử đơn hộ khác → không bị chặn; E7 huỷ gói khách của đơn hộ khác → 409 |
| Bảo mật | F1 khoá mới (`ho_dang_ban`, `ho_tong_mau`, `ho_dong_bill`) PUT /settings từ chối; F2 lưu khoá mới thiếu PIN → 403 `CAN_PIN_CHU_QUAN`, sai PIN → từ chối, nhân viên thường → 403; F3 nhịp không đăng nhập → 401; nhịp không đổi được hộ đích (thân chỉ `may`, `co_gio`; `may` dài / số máy quá trần → cắt) |
| Khác | G1 nhật ký đổi hộ: một dòng `pos_ho_doi` (từ → sang · `lich` / tên người · số két) cho CẢ đổi theo lịch lẫn Đổi hộ ngay; G2 quán một hộ không đặt `data-tong` (đỏ như cũ); G3 danh sách mã tông máy chủ = khối CSS màn hình (đọc file, so bằng); G4 khôi phục file sao lưu cũ (không cột `ho_id` ở sổ đối soát, không bảng `pos_ho_doi`) chạy như trước |
| Ảnh | 390 + 1024: Bán hàng 3 tông, dải tên, thẻ Hộ kinh doanh, dải chờ đổi, Đối soát "Chờ đếm", bill bật dòng hộ → `viec/DONVI-1b/anh/` |

Đột biến dự kiến (`dot_bien.py`): `VS-HO-DOI-KHI-CO-GIO` (bỏ điều kiện giỏ), `VS-HO-DOI-KHONG-CAS` (bỏ `AND value = cũ`), `VS-KET-HO-THEO-DANG-BAN` (thu nợ tính
theo hộ đang bán thay vì hộ đơn), `VS-BILL-HO-DANG-BAN` (dòng bill theo hộ đang bán), `VS-NHIP-HET-76` (ngưỡng nhịp lệch 1 s), `VS-SOKET-MAC-DINH-HO1` (không truyền hộ mà lọc hộ 1), `BV-HO-ONLINE` (App lại theo giờ),
`BV-DON-HO-KHAC` (gỡ cổng ở từng đường — một đột biến mỗi đường), `BV-KET-LOC-HO`, `BV-CONG-TAC-BILL`.

## 5. Đường song song phải canh (K4)
- Mọi chỗ gọi `hoLuc` (đúng 4): `orders.js:1210`, `giuCho.js:109`, `wallets.js:221` (nạp tay theo hộ đang bán), `kenh/duLieu.js:94` (→ `HO_ONLINE`).
  Tiền về muộn vào ví dùng `hoCuaPhien` (`thanh-toan.js:49`, `:241`) — giữ. Gói / thẻ quà / thẻ Vàng / hoàn / đền / thu nợ đều có `order_id` → theo hộ của đơn.
- Mọi nhánh của `cauDongTienSo` (6 câu con) — bộ lọc hộ đi qua `loc` nên phủ đủ; ca C3 đối chứng tổng.
- Mọi đường trả tiền ra (3.7) — mỗi đường một đột biến.
- Hai bản danh sách mã tông (máy chủ / màn hình) — bài thử khớp, như `KHONG_AN` ↔ `KHONG_AN_DUOC`.
- Sao lưu / khôi phục: `pos_ho_doi` + cột mới; khôi phục file cũ (không có cột / bảng) chạy như trước (K5).

## 6. Luồng hợp lệ phải KHÔNG bị chặn (K5)
Quán một hộ (mọi ca A) · đơn App / sàn lúc quầy đang hộ khác · thu bill chưa thu của hộ cũ · đổi hộ khi quầy trống (không chờ oan) · máy đã tắt có giỏ (nhịp cũ)
không chặn mãi · phiên chuyển khoản tạo trước lúc đổi chốt sau lúc đổi vẫn hộ của phiên (`giuCho.js:214`, giữ nguyên) · đơn thử / dọn đơn thử (`donThu.js` gọi
`cauDongTienSo` không `ho` — không đổi) · Đối soát toàn quán ở cửa Chi Mai (DOC-BAO-CAO-1) không bị lọc.

## 7. Ảnh hưởng (LUAT §9.1)
**ĐỔI:** cách chọn hộ (trạng thái + chờ) ở 4 chỗ gọi `hoLuc`; đơn sàn → hộ cố định (DONVI-1a Q6 cũ — luật 1 mới thắng); két Đối soát của hộ đang bán; bill có
thể có thêm một dòng (mặc định tắt); màu ở chế độ nhiều hộ; 5 đường huỷ / hoàn / đền thêm cổng hộ. **GIỮ NGUYÊN:** mọi công thức tiền (`cauDongTienSo` không
sửa thân), `/api/kh` + `HOP_DONG_API_KH.md` (không đổi `PHIEN_BAN`), mã lỗi cũ, chữ bill khi tắt công tắc, tem ly, màn khách, báo cáo (tới 1c), sổ việc.
Bước nâng cấp 120 (phiếu: tạm 120+, chat đổi khi gộp nếu trùng).

## 8. Không làm trong 1b
Báo cáo lọc hộ, Lịch sử đơn lọc hộ, tab Thuế, Excel (1c — Excel dùng thư viện `xlsx` ĐÃ có ở máy chủ, `routes/backup.js:9`, không thêm thư viện). Không tính bù trừ.
