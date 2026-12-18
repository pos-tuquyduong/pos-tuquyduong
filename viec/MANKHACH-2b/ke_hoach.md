# MANKHACH-2b — Kế hoạch (CHỜ DUYỆT)

## 0 · Nói gọn cho chủ quán

Hôm nay màn khách **chỉ hiện hoá đơn khi trả bằng QR**. Trả tiền mặt hay trừ tài khoản thì màn khách vẫn chạy quảng cáo (hoặc màn chọn voucher)
cho tới lúc in xong — khách không thấy mình phải trả bao nhiêu, cũng không thấy "Cảm ơn". Việc này thêm đúng phần đó: nhân viên bắt đầu thu là màn
khách hiện hoá đơn (món, giảm, tổng, cách trả), tiền mặt hiện **số đã làm tròn do máy chủ tính**, khách đưa / trả lại, câu tiền thừa — không bao giờ
SĐT, số dư, điểm, mã bill. Có **5 chỗ bạn cần quyết** (mục 4) — mình ghi sẵn đề xuất, bạn chỉ cần xác nhận hoặc chọn khác.

## 1 · Hiện trạng — ĐÃ CÓ / CÒN THIẾU (đọc code 18.12, số dòng ở HEAD `6f4e7ff`)

| Nghiệm thu | Đã có | Còn thiếu |
|---|---|---|
| 1. Bấm thu → màn khách hiện hoá đơn, mọi cách trả | QR: `server/utils/manKhach.js:203` chỉ coi là "đang thu" khi phiên **có `qr`**; quầy chỉ báo phiên QR (`BanHangMoi.jsx:113`). Món / giảm / tổng do máy chủ dựng (`dungTuThan` :151). Không SĐT / số dư / điểm (bài `thu_MANKHACH1.js` B7). | Tiền mặt: quầy tạo phiên **và chốt ngay** (`BanHangMoi.jsx:386–397`) — không có lúc nào phiên "đang chờ" để màn khách đọc. Trừ tài khoản: PIN rồi tạo + chốt liền. Gift card / nạp: tên dòng rơi về "Món" (`manKhach.js:166` chỉ tra `pos_products`). |
| 2. Tiền mặt: "Phải trả" đã tròn, dòng làm tròn, khách đưa, trả lại, câu tiền thừa | Máy chủ có MỘT hàm làm tròn phiên `giuCho.js:42` `lamTronPhien` / `:44` `tienMatThu`; "Cảm ơn" đã dùng số tròn (`manKhach.js:215`). Vị từ tiền thừa + hạn mã: `routes/hoaDon.js:72` `dungMaNhanDiem` (trả cả `ma` — PHẢI bỏ). | Không có màn tiền mặt. "Khách đưa" chỉ nằm trong state riêng của `ThuTien.jsx:19` (không ai báo lên). "Cảm ơn" không bao giờ hiện cho tiền mặt (phiên tiền mặt không được báo). |
| 3. Lúc giỏ: tổng như hôm nay, không hứa số tròn | Màn chọn voucher hiện `tong` = `tinh.total` chưa tròn (`manKhach.js:219`). | Chỉ cần **khoá** bằng bài thử (không đổi code). |
| 4. Tài khoản một phần: "Trừ tài khoản" trước, phần còn lại sau, không số dư | QR có dòng "Trừ tài khoản" (`ManThu.jsx`, `tru_tai_khoan` = `giu_vi + giu_vi_me`). | Trừ một phần + tiền mặt: chưa hiện gì (xem 1). Câu hỏi Q3 (lộ gián tiếp) + Q5 (lúc hiện — trước / sau PIN). |
| 5. PIN trên màn khách | **CHƯA CÓ.** PIN nhập trên **máy quầy** (`BanHang/ManPin.jsx` — "Xoay máy cho khách tự nhập"); màn khách không có bàn phím PIN, không có cửa nhận PIN. | Câu hỏi Q2. |
| 6. Bản mẫu `ban_mau_pos/` (màn khách) | Bản mẫu **không có màn khách (màn hướng về khách)** — grep `màn khách` trong `ban_mau_pos.html` ra 1 dòng (:867, là màn *Khách hàng*, không liên quan); `thu/thu_mankhach.js` chưa có. Màn khách chỉ có ở `thiet_ke/demo_man_khach.html` (demo đã duyệt 01.11). Bản mẫu hiện 382 phép. | Câu hỏi Q4. |

## 2 · Thiết kế — phương án và chọn

### Phần A — "Bước thu" trước khi có phiên (lõi của việc)

- **PA A1 (chọn): trạng thái hiển thị trong bộ nhớ máy chủ, theo máy quầy** — khuôn QUET-2 (`boNhoChonVc`). Quầy báo `POST /man-khach/quay/thu
  { quay_id, than, thu: { cach, cach_con_lai, dung_tk, dung_me, khach_dua } | null }`. Máy chủ TỰ tính lại tất cả: `dungTuThan` (đúng đường `taoDon`
  chỉ tính — món, giảm, tổng), phần trừ tài khoản, phần còn lại, làm tròn bằng `tienMatThu` của `giuCho.js`, trả lại = khách đưa − số đã tròn.
  Không ghi kho, không giữ ví / hàng / voucher. Sống `SONG_GIAY` (10 s) như QUET-2, quầy nhắc lại mỗi ~4 s khi đang ở bước thu (thân không đổi →
  máy chủ chỉ làm mới giờ, không tính lại). ~45 dòng máy chủ + 1 route.
- **PA A2 (bỏ): tạo phiên ngay lúc bắt đầu thu tiền mặt rồi chốt khi "Đã nhận tiền"** — phiên giữ ví / voucher / hàng 10 phút trong lúc đếm tiền,
  khách đổi ý phải huỷ phiên, đụng đường tiền đang chạy đúng. Ít dòng hơn A1 khoảng 20 dòng nhưng rủi ro tiền cao hơn nhiều → không chọn.
- Thứ tự màn khách (`trangThai`): phiên QR đang chờ → "Cảm ơn" (8 s sau chốt) → **bước thu (mới)** → chọn voucher → rảnh.
- **Một quy tắc — một hàm (sửa sau soát kế hoạch):** phần chia "trừ tài khoản khách → mẹ → còn lại" hôm nay viết trong giao dịch `taoPhien`
  (`giuCho.js:107–109`). Tách thành hàm **thuần** `chiaTaiKhoan(tong, khaDungKhach, khaDungMe)` → `{ giu, giuMe, conLai }` (chỉ phép tính, không đọc
  kho) trong `giuCho.js`; `taoPhien` GIỮ nguyên các câu đọc trong giao dịch (`khaDung` :106), chỉ thay 3 dòng phép tính bằng lời gọi. Bước thu đọc
  khả dụng bằng `khaDungVi` (cùng tuỳ chọn `khongQua: donKhongDungQua(don)`) ngoài giao dịch rồi gọi cùng hàm. Ít rủi ro hơn bản tách cả câu đọc
  (không đổi `tx` / `{query, queryOne}` trong đường tiền). Phương án chép công thức sang `manKhach.js` bị LUAT §2 cấm.

### Phần B — phiên tiền mặt / tài khoản được báo → "Cảm ơn" có khách đưa, trả lại, tiền thừa

- Quầy báo MỌI phiên vừa tạo (không chỉ QR) qua `baoPhien` sẵn có. Phiên tiền mặt / tài khoản là biến cục bộ trong `chayPhien`
  (`BanHangMoi.jsx:373–398`) nên effect :113 không thấy được → báo NGAY SAU `taoPhien` và SAU phép so giá (:387 — nhánh lệch giá `nhaPhien`
  KHÔNG báo), trước `chotPhien` (báo sau chốt thì `dungHien` dựng lại với voucher đã tiêu → danh sách món rỗng). Đường gỡ `xuLyThuHong` → `'xong'`
  (:404–405) đã có phiên báo từ trước. Phiên tiền mặt không có `qr` nên vẫn KHÔNG vào chế độ "thu" từ phiên (giữ nguyên bài `thu_MANKHACH1.js`
  B15); chốt xong → "Cảm ơn" 8 s.
- "Cảm ơn" của phiên **trả đủ bằng tài khoản**: hôm nay sẽ hiện "Đã nhận 0đ" (`tienMatThu` = `con_lai` = 0, `manKhach.js:215`) → thêm nhánh
  "Đã thanh toán bằng tài khoản" (không số).
- "Cảm ơn" thêm (chỉ khi phiên tiền mặt): `khach_dua`, `tra_lai` đọc từ đơn đã ghi (`cash_received`, `change_amount`), `tien_thua` + `het_han`
  từ `dungMaNhanDiem(đơn)` (trường thật: `tien_thua`, `het_han_luc` — `hoaDon.js:96`) — chỉ lấy hai trường đó, **bỏ `ma`**. Câu: "Tiền thừa 250đ — nhập mã trên bill trong App trước 10:05 19/12" (giờ thật của
  mã vừa in, cùng `gioHetChu` với bill).
- Màn bước thu (trước khi in) chỉ ghi "Tiền thừa 250đ — nhận bằng mã trên bill trong App" (chưa có mã → chưa có giờ thật; không hứa giờ sai).

### Phần C — giao diện màn khách (`ManThu.jsx`, `ManChay.jsx`)

- Một `ManThu` cho mọi cách: cột trái = QR (như cũ) **hoặc** khung "Thanh toán tiền mặt · Phải trả 43.000đ · Khách đưa · Trả lại" **hoặc**
  "Thanh toán bằng tài khoản"; cột phải = hoá đơn (món, tạm tính, phí giao, dòng giảm, "Trừ tài khoản −X", "Còn lại", "Làm tròn (tiền mặt) ±",
  "Phải trả"). Mọi số lấy NGUYÊN trường máy chủ; màn không cộng / trừ / làm tròn gì (đột biến "màn tự tính làm tròn" phải bị bắt).
- Khách có tài khoản, tròn lên: dòng "Làm tròn (tiền mặt) +750đ · cộng vào tài khoản" — số 750 chính là số làm tròn đã hiện, KHÔNG có số dư trước /
  sau (cách hiện an toàn phiếu hỏi).
- "Cảm ơn": thêm dòng khách đưa / trả lại / tiền thừa. Chữ "Trả lại" (không "tiền thối" — demo cũ ghi "Tiền thối", chủ quán 01.11 đổi).

### Phần D — quầy (`BanHangMoi.jsx`, `ThuTien.jsx`, `tinh.js`, `MaGhep.jsx`, `utils/api.js`)

- `tinh.js`: hàm thuần `buocThuManKhach({ ... })` → `null` hoặc `{ cach, cach_con_lai, dung_tk, dung_me, khach_dua }` theo luật Q1. Có bài thử.
- `ThuTien.jsx`: báo `dua` / bàn phím đang mở lên cha qua `onDua` (state vẫn ở đây). `ThuTien` dựng lại theo key `${tong}-${soDuDung}-…`
  (`BanHangMoi.jsx:637`) làm `dua` về 0 → bản sao ở cha cũng phải về 0 (báo `onDua(0)` khi dựng; ca thử khoá).
- Đầu vào `buocThuManKhach` ghi rõ: `{ coSo, gio, kenhId, cachTra, cachConLai, dungMe, dua, moPhim, hoiPin, qr }`; các nhánh PIN `nhap_lai`,
  `dat_pin`, khoá 15 phút (:409–412) và `boTruTaiKhoan` đi qua `hoiPin` / `cachTra` nên tự về đúng — có ca cho từng nhánh.
- `BanHangMoi.jsx`: một effect báo bước thu (đổi → báo ngay, đang thu → nhắc lại mỗi ~4 s, hết bước → báo `null`); báo phiên cho MỌI cách (sửa
  điều kiện ở :113 thành phiên vừa tạo). Lỗi màn khách nuốt im — không bao giờ chặn bán (CLAUDE.md §5.3).
- `MaGhep.jsx` + `api.js`: `baoThu` (1 dòng mỗi file). Bài cũ `thu_QUET2b.js` N2 dò ĐÚNG câu `return { q, lamMoi, baoPhien, baoGio, hoiVoucher,
  latVoucher, chotVoucher }` → sẽ đỏ: sửa dòng danh sách trắng đó thêm `baoThu` (LUAT §6.7 — vẫn so bằng), ghi `SỐ CA`.
- Màn cũ (`/?man=cu`, `Sales.jsx`) không ghép màn khách → không đụng.

### Phần E — PIN trên màn khách (tuỳ Q2)

- **PA E1 (đề xuất): tách việc riêng `MANKHACH-2c`** có soát bảo mật riêng. Lý do: đổi đường đi của một BÍ MẬT (PIN đi từ máy tính bảng công khai qua
  máy chủ), cần giới hạn lần thử ở cửa màn khách, khoá phiên PIN một lần — riêng phần này ~180 dòng, vượt ngân sách "Vừa ~600". Trong 2b: khi quầy
  ở bước PIN, màn khách hiện hoá đơn + "Mời quý khách nhập PIN" (chưa có bàn phím trên màn khách — PIN vẫn nhập trên máy quầy như hôm nay).
- **PA E2: làm luôn trong 2b** — màn khách vẽ bàn phím, `POST /man-khach/pin` (khoá màn, nhịp chạm), máy chủ giữ PIN trong bộ nhớ một lần / 60 s
  theo quầy, quầy lấy về rồi gửi kèm `taoPhien` như hôm nay (không đổi `giuCho` kiểm PIN). Ngân sách thành ~800 dòng.

### Phần F — bản mẫu (tuỳ Q4)

- Thêm vào `ban_mau_pos.html` MỘT khung "Màn khách" nhỏ (vẽ từ trạng thái bản mẫu: giỏ → tổng chưa tròn; Tiền mặt mở / xem trước → hoá đơn tiền
  mặt đã tròn + khách đưa + trả lại + tiền thừa; Chuyển khoản → QR không dòng làm tròn; khách có ví đủ một phần → "Trừ tài khoản" rồi phần còn lại
  — bản mẫu chưa có trừ ví nên thêm một nút giả lập "khách có ví 20.000đ"). `thu/thu_mankhach.js` ~70 dòng; `DAC_TA.md` thêm một hàng bảng mục 1
  + số phép mục 7. `chay_thu.sh`: 382 → ~400, 0 hỏng.

## 3 · Bài thử ↔ nghiệm thu

Bài mới `cong_cu/thu_MANKHACH2b.js` (khuôn `thu_MANKHACH1.js`: kho tạm thật, `taoDon` thật, SX tắt; phần giao diện dựng `ManThu.jsx` thật bằng
esbuild + react-dom/server như `thu_QUET2b.js`). Thêm một dòng `chayBaiThat` vào `kiem_tra_truoc_khi_giao.js`. Đỏ trên gốc vì chưa có
`/quay/thu`, chưa có màn tiền mặt.

| NT | Ca (số bằng tay, ghi sẵn — không sinh từ code) |
|---|---|
| 1 | C1 tiền mặt · C2 QR (phiên thật) · C3 trả đủ tài khoản · C4 gift card (đơn riêng, tên dòng = tên thẻ, không làm tròn) · C5 kết hợp ví + TM: mỗi ca `che_do === 'thu'`, có món / giảm / tổng / cách. Mỗi ca quét chuỗi JSON + HTML vẽ: không SĐT, không tên khách (cài đặt tắt), không số dư (số dư chọn KHÁC mọi số tiền trong đơn), không điểm, không `balance|so_du|diem|points|phone`. |
| 2 | Vãng lai 42.750 TM → `phai_tra` 43.000, `lam_tron` +250, `tien_thua` 250; 42.250 → 42.000, −250, không tiền thừa; 42.500 → 42.000 (biên ≤ 500); 42.501 → 43.000 (biên 501); có tài khoản 42.250 → 43.000, +750, cờ `vao_tk`, KHÔNG số dư; khách đưa 50.000 → trả lại 7.000; CK 42.750 → 42.750, không dòng làm tròn; đơn tròn sẵn 42.000 → không dòng. "Cảm ơn" sau chốt TM vãng lai: khách đưa, trả lại, câu tiền thừa có giờ thật = giờ trên bill (`hoaDon` cùng đơn), KHÔNG có mã bill (quét chuỗi mã thật đọc từ `pos_signup_codes`). |
| 3 | Khách có voucher, giỏ 42.250, chưa bắt đầu thu → `chon_voucher.tong === 42250`, không trường làm tròn; bắt đầu thu TM → 43.000; quầy báo `null` → về lại 42.250. |
| 4 | Ví 20.000, đơn 42.750, TM phần còn lại → "Trừ tài khoản" 20.000 rồi còn lại 22.750 → phải trả 23.000 (+250 vào tài khoản), không số dư nào khác; ví 0 khi trả → không dòng trừ. Thứ tự dòng trong HTML vẽ: "Trừ tài khoản" trước "Phải trả". |
| 5 | Theo Q2. E1: quầy ở bước PIN → màn khách hiện hoá đơn + câu mời PIN, không số dư. E2: thêm ca PIN (khoá màn sai → 401, PIN không lọt ra `trang-thai`, dùng một lần, hết 60 s → mất). |
| 6 | `bash ban_mau_pos/chay_thu.sh` số phép tăng, 0 hỏng; `thu_mankhach.js` có ca mỗi mục 1–4 trên bản mẫu. |

**Bảo mật / ranh giới (soát bảo mật CÓ):** `/quay/thu` cần JWT nhân viên; khoá màn khách không gọi được (401/403); quầy A báo không đổi màn quầy B;
`khach_dua` lạ (âm, chữ, > 10 tỷ) → 400; `cach` lạ → 400; thân lỗi giá → màn khách KHÔNG ở "thu" (không hiện số rác).

**Luồng hợp lệ phải KHÔNG bị chặn (K5):** bán tiền mặt / QR / trừ tài khoản khi KHÔNG ghép màn khách (không gọi `/quay/thu`); màn khách mất mạng
hoặc `/quay/thu` lỗi 500 → quầy vẫn thu được (ca: route giả ném lỗi, `chayPhien` vẫn ra đơn — kiểm bằng `tinh.js` thuần + bài cũ `thu_BH2.js`);
`taoPhien` sau khi tách `chiaTaiKhoan`: bài cũ `thu_LAMTRON1.js`, `thu_BH2.js`, `thu_MANKHACH1.js`, `thu_QUET2.js` xanh nguyên.

**Đột biến** (`viec/MANKHACH-2b/dot_bien.py`, từng tên, có đối chứng):
- `VS-man-tu-tron` — `ManThu` tự làm tròn từ `con_lai` thay vì đọc `phai_tra` máy chủ (phiếu dặn).
- `VS-hien-so-du` — trạng thái thu thêm `so_du` khách (phiếu dặn).
- `VS-hien-ma-bill` — "Cảm ơn" chép nguyên kết quả `dungMaNhanDiem` (có `ma`) (phiếu dặn).
- `VS-tron-khong-vao-vi` — bước thu gọi làm tròn không truyền khách có tài khoản (42.250 có TK → 42.000).
- `VS-tron-tong-gio` — làm tròn trên `tong` thay vì phần còn lại sau trừ ví.
- `VS-tron-ca-ck` — làm tròn cả khi `cach` là chuyển khoản.
- `VS-gio-hua-tron` — màn chọn voucher (lúc giỏ) trả số đã tròn.
- `VS-chia-tk-nham-me` — `chiaTaiKhoan` bỏ trừ phần đã giữ của tài khoản khách khi tính phần mẹ (đường `taoPhien`).
- `BV-khong-bao-thu` — gỡ `buocThu` khỏi `trangThai` (về như cũ).
- `BV-khong-bao-phien-tm` — quầy chỉ báo phiên QR như cũ (Cảm ơn tiền mặt mất).
- `BV-tra-lai-quay` — trả lại lấy từ quầy gửi thay vì máy chủ tính.

**Đường song song cần canh (K4):** (1) `chon_voucher` và "thu" cùng dựng từ `dungTuThan` — sửa tên dòng gift / nạp phải đúng cả hai; (2) "Cảm ơn"
QR và "Cảm ơn" tiền mặt — một chỗ dựng; (3) `taoPhien` và bước thu — một hàm `chiaTaiKhoan`, một hàm `tienMatThu`; (4) `lat()` đang chặn khi
`dangThu` (phiên QR) — bước thu tiền mặt có cần chặn lật voucher không: KHÔNG (quầy lật chip → thân đổi → bước thu tính lại), ca thử khoá điều này;
(5) đơn App chốt ở `donApp.js` không qua màn khách — không đụng.

## 4 · Câu hỏi cho chủ quán (đề xuất sẵn — chỉ cần xác nhận)

- **Q1 · "Bấm Thanh toán" ở quầy là lúc nào?** Quầy thật không có nút "Thanh toán" riêng; khối thu tiền luôn hiện dưới giỏ và **Tiền mặt là mặc định**.
  Nếu coi "đang chọn Tiền mặt" là đã bắt đầu thu thì màn khách hứa số tròn ngay lúc giỏ — trái nghiệm thu 3.
  **Đề xuất:** màn khách chuyển sang hoá đơn khi nhân viên **chạm một nút thu**: chạm tờ tiền / "Đúng tiền" / "Số tiền khác…" (tiền mặt), "Trừ tài khoản",
  "Hiện mã QR" (chuyển khoản). Đổi giỏ / đổi khách / bỏ chọn → về lại giỏ.
- **Q2 · PIN trên màn khách chưa có** (đang nhập trên máy quầy). **Đề xuất E1:** tách việc `MANKHACH-2c` (đổi đường đi của PIN — cần soát bảo mật
  riêng, ~180 dòng). Chọn E2 nếu muốn làm luôn (ngân sách ~800 dòng).
- **Q3 · Trừ tài khoản một phần lộ gián tiếp số dư:** khi tài khoản không đủ, số "Trừ tài khoản" CHÍNH LÀ số dư (người đứng sau thấy được). QR hôm
  nay đã hiện như vậy; nghiệm thu 4 cũng yêu cầu hiện. **Đề xuất:** giữ hiện "Trừ tài khoản −X" (khách cần biết còn phải đưa bao nhiêu); không hiện
  số dư trước / sau, không chữ "hết tiền". Muốn che thì chỉ hiện "Còn lại phải trả" — nhưng tổng vẫn hiện nên trừ ra vẫn biết.
- **Q5 · Số trừ tài khoản hiện trước PIN?** QR hôm nay chỉ hiện "Trừ tài khoản" SAU khi PIN đúng. Tiền mặt + trừ một phần thì khác: quầy hỏi PIN
  SAU khi chọn tờ, rồi tạo phiên và chốt ngay trong một lần bấm — không có lúc nào "sau PIN, trước khi đưa tiền". Hai cách:
  (a) **đề xuất:** hiện "Trừ tài khoản −X · Còn lại · Phải trả" ngay khi nhân viên chạm "Trừ tài khoản" (trước PIN) — khách biết phải đưa bao nhiêu;
  người đứng cạnh nhìn thấy số trừ khi nhân viên chọn tài khoản của ai đó (cùng mức lộ như Q3). (b) trước PIN chỉ hiện hoá đơn + "Thanh toán bằng
  tài khoản — mời nhập PIN", không số trừ / còn lại; nhân viên đọc số tiền mặt cho khách từ màn quầy.
- **Q4 · Bản mẫu chưa có màn khách.** Nghiệm thu 6 + Phạm vi (`thu_mankhach.js`) cho thêm. Bản mẫu là bản vẽ đã chốt (CLAUDE.md §9) nên xin xác
  nhận: **đề xuất** thêm MỘT khung "Màn khách" nhỏ cạnh màn Bán hàng, vẽ theo demo đã duyệt `thiet_ke/demo_man_khach.html` (chữ "Trả lại", số tròn,
  câu tiền thừa), không đổi hành vi nào của màn Bán hàng trong bản mẫu.

## 5 · Ngân sách (ước, theo E1)

| Phần | File | Dòng |
|---|---|---|
| A | `server/utils/manKhach.js` (+ `routes/man-khach.js` 1 dòng) · `giuCho.js` tách hàm | ~70 · ~8 |
| B | `manKhach.js` "Cảm ơn" | ~12 |
| C | `ManThu.jsx`, `ManChay.jsx` | ~40 |
| D | `tinh.js`, `ThuTien.jsx`, `BanHangMoi.jsx`, `MaGhep.jsx`, `api.js` | ~40 |
| F | `ban_mau_pos.html`, `DAC_TA.md`, `thu/thu_mankhach.js` | ~120 |
| Thử | `cong_cu/thu_MANKHACH2b.js` + 1 dòng `kiem_tra_truoc_khi_giao.js` | ~300 |
| | **Tổng** | **~590** + `client/dist` build |

## 6 · Sau soát kế hoạch (agent độc lập, 18.12) — đã đưa vào kế hoạch

- **Bài cũ phải giữ xanh (khoá hành vi kế hoạch chạm tới):** `thu_QUET2b.js` T14l vẽ `ManThu` với `thu` KHÔNG có `cach` → `ManThu` mới mặc định
  nhánh QR; `thu_GIAODIEN1.js` F14 (`ManThu` còn `<TheQr` + `dinhDangDemNguoc`); `thu_LAMTRON1.js` F1 (`cam_on.so_tien` 43.000 phiên tiền mặt);
  `thu_MANKHACH1.js` B10 ("Cảm ơn" phiên QR xác nhận tay), B15 (phiên không QR → rảnh). Chỉ `thu_QUET2b.js` N2 phải sửa (mục D).
- **Ca thêm:** C6 nối dây — dựng `ThuTien.jsx` thật (esbuild) chạm một tờ → `onDua` nhận đúng số; dựng lại theo key → `onDua(0)`. C7 HTML có "Trả lại",
  KHÔNG chữ "thối" (cả bước thu lẫn "Cảm ơn"). C8 "Cảm ơn" phiên trả đủ tài khoản không ghi "Đã nhận 0đ". C9 thứ tự hiện số trừ theo Q5.
- **Công thức min(khả dụng, tổng) ở chỗ khác:** `donApp.js:270` (`quaDungDuoc` — quà chào mừng App) và `tinh.js:352 chiaTra` (bản hiển thị quầy) —
  không đụng (ngoài mục đích / quầy chỉ hiện); ghi lại để người sau biết ba chỗ.
- **Q5 (mới) — xem mục 4.** Số trừ tài khoản hiện TRƯỚC khi khách nhập PIN (QR hôm nay chỉ hiện SAU PIN). C9 khoá theo câu trả lời.

## 7 · Rủi ro

- Bước thu gọi `taoDon` chỉ tính mỗi lần thân đổi (không mỗi nhịp) — như `baoGio` hôm nay; quầy chạm tờ tiền liên tục chỉ đổi `khach_dua` → máy chủ
  giữ bản hiển thị món, chỉ tính lại trả lại (không gọi `taoDon`).
- Số dư đổi giữa lúc bước thu hiện và lúc tạo phiên → màn khách có thể lệch tối đa một nhịp; tiền thật vẫn do phiên quyết (quầy đã so `con_lai`
  với số đang hiện, `BanHangMoi.jsx:387`).
- Bộ nhớ bước thu: tối đa `TOI_DA_QUAY_NHO` quầy như QUET-2; khởi động lại máy chủ → mất, quầy nhắc lại sau ≤ 4 s.
