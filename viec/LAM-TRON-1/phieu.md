# LAM-TRON-1 — Làm tròn tiền mặt tới 1.000đ + tiền thừa vào ví (ngay, hoặc qua mã voucher trên bill)

<!-- Phiếu do chat POS bàn 51 soạn 16.12.2026 17:40 (main f0a7bce, hợp đồng v57; ANH-O-2 #235 sẽ là v58). Việc TIỀN + VÍ + ĐIỂM → **CHỜ DUYỆT KẾ HOẠCH**.
     Model: **Opus**. Chủ quán chốt 16.12 17:18–17:34 (chat bàn 51 — luật dưới là lời chủ quán, không đổi).
     Thay việc LAMTRON-HANG-1 (ô "Làm tròn giá hạng" chỉ để xem trước, máy chủ không dùng — tiers.js đầu file).
     Đọc trước: server/routes/orders.js (đường thu tiền: payment_method, cash_received, change_amount, total), server/utils/uuDai.js (tinhUuDai — giá
     sau mọi giảm), ví (grep pos_balance_transactions, utils ví / wallets.js), mã bill: server/routes/signup-codes.js (nhanDiemMaBill, docCauHinhNhanDiem
     — nhandiem_he_so / nhandiem_han_gio / nhandiem_chi_lan_dau / nhandiem_enabled), server/utils/nhanDiem.js, routes/kh/index.js (/nhan-diem, /nhan-ma-bill),
     client/src/pages/BanHang/ThuTien.jsx + BanHangMoi.jsx + ManKetThuc.jsx, màn khách (ManKhach), client/src/utils/hoaDon.js + components/InvoicePreview.jsx,
     đối soát (grep doiSoat), routes/tiers.js + CaiDat/HangThe.jsx (ô round_to / round_mode). Vùng huỷ / hoàn của orders.js CHƯA rà (CLAUDE.md §8) — rà trước. -->

**CHỜ DUYỆT KẾ HOẠCH** — máy đọc code, viết `ke_hoach.md` (lời thường + bảng ca), push, DỪNG.
Code chỉ bắt đầu SAU khi KENH-1a gộp (cùng `orders.js` / màn Bán hàng) — kế hoạch ghi rõ chỗ đè.

## Nghiệm thu — luật chủ quán đã chốt (không đổi)
1. **Chỉ áp khi trả TIỀN MẶT.** Chuyển khoản / QR / ví / gift card thu đúng số lẻ, không làm tròn. Đơn trả kết hợp: chỉ làm tròn PHẦN tiền mặt cuối cùng.
   Làm tròn MỘT lần trên số tiền mặt phải thu cuối cùng, SAU mọi giảm (hạng, đợt, Giờ vàng, mã, ví…), không bao giờ từng món.
2. **Đơn vị 1.000đ.** Phần lẻ = (số tiền mặt phải thu) mod 1.000.
3. **Khách có tài khoản gắn đơn (chọn khách ở quầy):** luôn làm tròn LÊN tới 1.000đ; phần dư (1–999đ) **cộng vào ví khách** trong CÙNG giao dịch với đơn
   (sổ ví chỉ thêm, loại riêng, ghi mã đơn). Quầy có nút "Không cộng ví" → đơn đó xử lý như khách vãng lai (mục 4). (Đề xuất của chat, chủ quán đi tiếp không phản đối —
   kế hoạch nêu lại để chủ quán xác nhận khi duyệt.)
4. **Khách vãng lai:** lẻ **1–500đ → làm tròn XUỐNG** (quán bớt, ghi "làm tròn −xđ"); lẻ **501–999đ → làm tròn LÊN**, phần dư là **"tiền thừa chờ nhận"** gắn với
   **mã voucher trên bill** (mã bill hiện có — pos_signup_codes).
5. **Bill có 2 thứ, vai trò TÁCH:** **QR = quét để TẢI APP** (QR-TAI-1, không đổi); **mã voucher (số)** = khách NHẬP trong tài khoản App để nhận **điểm thưởng
   × hệ số** (cài đặt có sẵn: Điểm & quà › Nhân điểm từ mã bill) **và tiền thừa**. Hạn nhận = **24 giờ** (dùng chung `nhandiem_han_gio`, chủ quán: "chỉ nên để 24h").
   - Nhập mã → máy chủ làm trong MỘT giao dịch: điểm (luật hiện nay) + tiền thừa vào ví + đánh dấu đã nhận (chống nhận 2 lần, khuôn `… IS NULL` + kiểm changes).
   - **Tiền thừa nhận được kể cả khi** điểm không được cộng (chỉ lần đầu đã dùng, nhân điểm đang tắt, đơn Giờ vàng 0 điểm) — đó là tiền của khách.
   - Đơn có tiền thừa chờ nhận thì bill **luôn in mã voucher** (kể cả khi nhân điểm đang tắt).
   - Quá hạn không nhận → khoản đó thành "làm tròn" của quán (ghi Đối soát), không xoá dấu vết.
6. **Bill tiền mặt** (khoá bằng ca): "Tổng tiền hàng 42.750" · "Làm tròn (tiền mặt) +250" hoặc "−250" · "THANH TOÁN 43.000" · tiền khách đưa · trả lại;
   khách có tài khoản: "Tiền lẻ cộng vào ví +250" + "Số dư ví sau đơn"; vãng lai làm tròn lên: "Tiền thừa +250đ — nhập mã voucher trong App để nhận vào ví (24 giờ)".
   Tổng tròn sẵn → KHÔNG in dòng làm tròn. Bill CK / QR: như hôm nay.
7. **Màn quầy + màn khách:** chọn "Tiền mặt" là hiện ngay số đã làm tròn ("Tiền mặt: 43.000đ (làm tròn +250đ)") trước khi thu.
8. **Lưu đơn:** tổng tiền hàng (chưa làm tròn), số làm tròn (±), số tiền mặt thực thu, phần vào ví / chờ nhận. Doanh thu báo cáo = tổng tiền hàng; làm tròn là dòng
   điều chỉnh tiền mặt riêng. Két tiền mặt = số thực thu.
9. **Đối soát (ngày / tuần / tháng):** dòng "Làm tròn tiền mặt (±)", "Tiền lẻ vào ví", "Tiền thừa chờ nhận / đã nhận / hết hạn". Két khớp từng đồng.
10. **Huỷ / hoàn:** tổng khách nhận lại (tiền mặt + ví) = đúng số khách đã trả; phần đã vào ví / chờ nhận phải thu hồi / huỷ trong cùng giao dịch — không ai được hai lần
    (K4: mọi đường hoàn, kể cả HOAN-TIEN-2 sắp làm). Kế hoạch đề xuất cách, chủ quán duyệt.
11. **Bỏ ô "Làm tròn tới" / "Cách làm tròn"** ở Cài đặt › Hạng thẻ (tier_round_to / tier_round_mode): màn chỉ hiện đúng số khách trả; khoá cũ để nguyên trong CSDL.
12. Hợp đồng `HOP_DONG_API_KH.md`: kết quả nhập mã có thêm số tiền thừa đã vào ví; lịch sử ví có loại mới (tiền lẻ / tiền thừa đơn #…). Chỉ THÊM; số PHIEN_BAN tạm, chat
    đánh lại lúc gộp + thư App KH.

## Nhập mã voucher trong App — UI và logic chuẩn (chủ quán 16.12 17:41: "cần UI và logic chuẩn")
Chủ quán 17:31: quà khách mới = **nhân x điểm đơn đầu** (KHÔNG còn mã khuyến mãi khách mới từ QR); QR = tải App; MỘT mã số trên bill cho mọi thứ.
- **MỘT cửa** cho App: `POST /api/kh/nhap-ma-bill` `{ ma }` (tên chính xác máy đề xuất), SĐT lấy từ token. Trong MỘT giao dịch: điểm × hệ số (luật hiện nay của
  nhanDiemMaBill) + tiền thừa vào ví + đánh dấu đã nhận. Cửa cũ `/nhan-diem`, `/nhan-ma-bill` giữ chạy song song ít nhất một đợt (luật hợp đồng), ghi "sắp bỏ".
- **Thành công một phần là THÀNH CÔNG:** điểm bị chặn (chỉ lần đầu, nhân điểm tắt, đơn Giờ vàng) mà có tiền thừa → 200, `diem_cong: 0` + `ly_do_diem` (mã + câu
  tiếng Việt), tiền thừa vẫn vào ví. Chỉ lỗi khi KHÔNG có gì để nhận.
- **Gửi lại an toàn (mạng chập chờn):** cùng khách nhập lại mã MÌNH đã nhận → 200 với đúng số đã nhận lần trước (`da_nhan_truoc: true`), không cộng lần hai.
  Khách KHÁC nhập mã đã nhận → 409 `MA_DA_DUNG`.
- **Trả về:** `diem_cong`, `he_so`, `ly_do_diem?`, `tien_thua`, `so_du_vi`, `diem_hien_co`, `ma_don` (hiện "#…"), `da_nhan_truoc`.
- **Lỗi có `code` + câu dễ hiểu:** mã sai / không có · quá 24 giờ (câu nói rõ giờ hết hạn) · mã đã dùng · đơn đã huỷ / hoàn · thử quá nhiều lần (429, nói số phút) · chưa đồng ý
  chính sách (cổng có sẵn). Giữ giới hạn lượt thử theo SĐT + IP (giuLuotNhanMa). Mã phải đủ khó đoán — kế hoạch ghi độ dài / số tổ hợp và trần thử.
- **Bill:** in mã thành nhóm dễ đọc (vd `4821 7730`) + câu "Nhập mã trong App › Nhập mã bill — trước HH:MM DD/MM" (giờ hết hạn THẬT, không ghi "24 giờ").
  Có dòng tiền thừa / điểm chờ nhận khi có. QR in kèm chữ "Quét để tải App".
- Ca thử thêm: thành công một phần; gửi lại cùng khách → cùng kết quả, ví / điểm không đổi; khách khác → MA_DA_DUNG; 429; mã đúng định dạng nhưng không có.

### App KH trả lời 16.12 18:05 (`claude/TRA_LOI_APPKH_GUI_POS_16122026.md`) — chat POS ĐỒNG Ý cả 7 điểm, máy làm theo
1. **Dạng mã ghi trong hợp đồng + máy chủ trả cấu hình** (vd trong `GET /api/kh/quan` hoặc cửa cấu hình: `ma_bill { do_dai, nhom: [4,4] }`) — App không ghi cứng.
   Đề xuất mã mới **8 chữ số, in 2 nhóm 4** (`4821 7730`); kế hoạch tính xác suất đoán trúng với trần thử. **Mã cũ chữ + số (bill đã in) vẫn nhập được** trong đợt chuyển tiếp.
2. **QR bill mới = `tuquyduong.com/tai` KHÔNG kèm `?ma=`** (chủ quán: QR chỉ để tải App). Bill cũ còn `?ma=` thì App tự điền sẵn ô mã — POS không phải làm gì.
3. **429 trả thêm `thu_lai_sau`** (số giây, số nguyên) bên cạnh `error`.
4. **`ly_do_diem`:** liệt kê ĐỦ các `code` có thể có + câu tiếng Việt trong hợp đồng.
5. **`het_han_luc`** dạng giờ VN `YYYY-MM-DDTHH:mm:ss` (getNow); **`tien_thua`** số nguyên đồng, `0` khi không có (không null); **`he_so`** = `1` khi không nhân.
6. **Câu mô tả lịch sử do máy chủ ghi sẵn:** "Tiền thừa đơn #…", "Tiền lẻ đơn #…", "Điểm đơn #… (×2)" trong `GET /vi/lich-su` và lịch sử điểm (App không tự ghép).
7. Ảnh bill mẫu (che SĐT) — chat POS gửi App KH SAU khi gộp (không phải việc của máy).
- Cửa cũ `/nhan-diem`, `/nhan-ma-bill` giữ song song (App bỏ nút "Nhận ưu đãi khách mới" CÙNG lúc POS gộp). Đổi chữ bill / App đồng thời lúc gộp.

## Ca thử bắt buộc (số mong đợi viết TAY)
- Bộ số lẻ: 42.750 / 42.250 / 42.500 / 42.501 / 42.000 / 999 / 1.000 — cả vãng lai lẫn có tài khoản; ca ngay trên + ngay dưới 500 và 501 (K3 ngưỡng).
- CK / QR / ví: không làm tròn (đột biến "làm tròn mọi cách trả" phải BẮT).
- Đơn trả kết hợp ví + tiền mặt: chỉ phần tiền mặt làm tròn.
- Nhập mã: điểm + tiền thừa một lần; nhập lại → từ chối, ví không đổi; quá 24 giờ → từ chối, khoản sang làm tròn; chỉ-lần-đầu chặn điểm nhưng tiền thừa vẫn vào; đua 2 lần cùng lúc.
- Huỷ / hoàn đơn đã làm tròn (có ví / chờ nhận / làm tròn xuống): tổng trả lại = đã trả.
- Đối soát khớp két trên ngày có đủ các loại.
- K5: đơn tiền mặt tròn sẵn, đơn không tiền mặt, đơn cũ trước bản này — y như hôm nay.

## Phạm vi
- viec/LAM-TRON-1/**
- cong_cu/gia_lap/**
- server/**
- client/src/pages/BanHang/**
- client/src/pages/CaiDat/**
- client/src/pages/Settings.jsx
- client/src/pages/ManKhach/**
- client/src/pages/DoiSoat/**
- client/src/pages/Orders.jsx
- client/src/components/**
- client/src/utils/**
- client/dist/**
- ban_mau_pos/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js
- cong_cu/gia_lap/bat_bien.js
- ban_mau_pos/ban_mau_pos.html
- ban_mau_pos/thu/thu_lamtron.js
- cong_cu/thu_gia_lap.js

## Ngân sách
Vừa (ước ~900 dòng gồm bài thử). Vượt 1.500 → dừng, đề xuất chia.

## Đổi cấu trúc DB
có — bước nâng cấp số kế tiếp (chỉ THÊM cột / loại ví; tự sao lưu bảng cũ).

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không tính tiền theo số màn hình gửi (máy chủ tự tính làm tròn). Không đổi luật điểm hiện có. Không tạo khách ở quầy.
- `ban_mau_pos/` là bản vẽ đã chốt: kế hoạch nêu thay đổi bản mẫu cần có; KHÔNG sửa bản mẫu trước khi chủ quán duyệt kế hoạch.

## Chủ quán DUYỆT kế hoạch dc2e73a2 (16.12.2026 19:50, chat POS bàn 51 ghi) — LUẬT
- **Bỏ nút "Không cộng ví" (chủ quán 19:49):** khách có tài khoản trả tiền mặt LUÔN làm tròn lên, phần lẻ vào ví ngay — không ngoại lệ. Bỏ mọi nhánh `cho` của khách có SĐT
  (kế hoạch mục 6: ca `refunds.js:166` "đơn cho của khách bấm Không cộng ví" không còn). Thay mục 3 phiếu.
- X1 ngưỡng 501 lên (theo phiếu) · X3 điểm trên tổng tiền hàng · X4 huỷ: phần đã vào ví để nguyên, hoàn phần còn lại · X5 · X6 đơn thử thu hồi phần lẻ đã vào ví (ví có thể âm)
  · X7 CK → TM không làm tròn · X8 · X9 nạp / gift card KHÔNG làm tròn · X11 mã 8 số · X12 xoá đơn giữ như cũ · X13 in mã cho mọi đơn (trừ nạp / gift).
- **X10:** thêm `cong_cu/gia_lap/**` vào Phạm vi (đã thêm trên) + bất biến I21; **chủ quán đồng ý đổi phép đếm loại ví 9 → 11** trong `kiem_tra_truoc_khi_giao.js` (CLAUDE.md §6 — đã hỏi).
- **X14 chia việc:** phiếu này làm **LAM-TRON-1a** (làm tròn + ví + bill + két + màn quầy / khách + huỷ / hoàn + đối soát + bỏ ô làm tròn giá hạng). **LAM-TRON-1b** (cửa
  `POST /api/kh/nhap-ma-bill`, mã 8 số, hợp đồng) là phiếu riêng sau khi 1a gộp. 1a vẫn ghi `tien_le_trang_thai = cho` cho vãng lai lẻ ≥ 501 để 1b nhận.
- **Code chỉ bắt đầu SAU khi KENH-1a gộp vào main** — chat gửi `tiep` lúc đó; khi bắt đầu, ghép `origin/main` vào nhánh trước.


## Chat duyệt Q2 (17.12.2026 09:20, chat POS bàn 51) — LUẬT
- **Q2:** thêm đúng tên 3 file luật vào Phạm vi (đã thêm trên). Căn cứ: X10 chủ quán đã duyệt bất biến I21 + đổi đếm loại ví; dòng bill "Làm tròn (tiền mặt) ±" và màn
  tiền mặt là luật chủ quán đã duyệt 16.12 (sổ SO-QUYET-DINH-9) nên bản mẫu được sửa đúng phần đó, không thêm gì khác. Áp `de_xuat_file_luat.patch` bằng Edit; bài
  bản mẫu `thu_lamtron.js` phải chạy ĐỎ trên bản mẫu GỐC trước rồi mới áp; `chay_thu.sh` phải đạt hết, số phép không giảm.
- **Gộp 1a trước 1b — được:** quán chưa khai trương (21.12), chưa có bill thật của khách vãng lai. Chat mở LAM-TRON-1b ngay khi 1a gộp; 1b phải gộp trước 21.12.
  Không cần đổi bill tạm.
- **Màn khách lúc giỏ chưa hiện số đã tròn:** để nguyên như máy đề xuất (chỉ màn "cảm ơn"); ghi Phát hiện, làm ở MANKHACH-2b (màn khách khi thu).

## Chat duyệt Q3 (17.12.2026 10:10, chat POS bàn 51) — LUẬT
- **Q3:** thêm `cong_cu/thu_gia_lap.js` vào Phạm vi (đã thêm trên). Chỉ đổi số bất biến 19 → 20 ở đúng các chỗ khoá, vẫn so BẰNG (LUAT_XAY_APP §6.7 — I21 là
  bất biến chủ quán đã duyệt X10). Không sửa gì khác trong file. Ghi `SỐ CA`.
