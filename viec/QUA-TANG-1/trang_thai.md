# QUA-TANG-1 — trạng thái

## Bước 1 — đối chiếu bản chụp
- HEAD 7ab8ad2 · FETCH_HEAD 7ab8ad2 (bằng nhau → không kéo)
- git log --oneline -3:
  - 7ab8ad2 PHIEU: QUA-TANG-1 — chat ban 46 soan theo DUYET_TRUOC_10122026 (chu quan 03.12) — mo som theo chu quan 04.12 18:54
  - eb5eab8 Merge pull request #148 from pos-tuquyduong/viec/HUONG-DAN-PHA-1
  - ea3de22 HUONG-DAN-PHA-1: chat ban 46 soat lan cuoi — ghep main, 78/78, dot bien 71/71, HEAD DA KIEM b1a2c827

## Bước 2–3 — đọc + kế hoạch
- Phiếu "Chờ duyệt kế hoạch" → viết `ke_hoach.md` rồi DỪNG (chưa viết bài thử, chưa sửa code).
- Số bước 056 còn trống (thư mục nang_cap có 050, 059; không có 051–058).

## Câu hỏi
Chi tiết + đề xuất ở `ke_hoach.md` mục 6. Tóm tắt:
- Q1 Phạm vi: thêm `server/utils/giuCho.js` + `server/routes/thanh-toan.js` (mỗi file 1 dòng) — đề xuất thêm.
- Q2 Tiền: phần chênh thẻ khuyến mãi khi nhập vào ngăn thưởng nạp (như gói nạp) — đề xuất vậy.
- Q3 Trần KM: thẻ KM bắt buộc có khách; tháng lịch giờ VN, theo người mua, thẻ huỷ không tính; chưa cài = 0 (không bán thẻ KM) — đề xuất vậy.
- Q4 In: hộp in trình duyệt (mẫu M5) + in lại ở Hồ sơ khách / Lịch sử đơn khi chưa nhập — đề xuất; chờ chủ quán chọn (phiếu ghi phải hỏi).
- Q5 Mã lỗi nhập thẻ đã huỷ: 409 GIFT_DA_HUY — đề xuất.
- Q6 Ngân sách ~780 dòng code (phiếu ~450) — đề xuất giữ một phiếu.
- Q7 Ca 403 thay bằng "A gửi SĐT của B → vẫn chỉ thấy thẻ của A" (không có cửa theo id thẻ) — đề xuất.
- Q8 Đơn mua gift không huỷ / xoá / hoàn / sự cố (như đơn nạp) — đề xuất.

## Phát hiện
- Phiếu C2 ghi thứ tự trừ ví "quà → thưởng → tiền nạp"; code (`server/routes/wallets.js` ghiVi) trừ quà trước rồi chia nạp / thưởng theo tỷ lệ. Không sửa.
- `server/routes/damages.js:18` `LOI_DON_NAP` — đơn gift card báo sự cố sẽ nhận câu "Đơn nạp tiền không xử lý sự cố…" (vẫn chặn đúng, chỉ chữ lệch). Ngoài Phạm vi, không sửa.
- Quầy nhập mã gift card vào ví khách dùng quyền `topup_balance` (như nạp tay) — hôm nay chỉ chủ quán có; nhân viên thấy 403. Muốn nhân viên nhập được thì
  chủ quán bật quyền nạp tiền cho nhân viên (Ai được làm gì) — không đổi code.
- `cong_cu/thu_DOISOAT1.js`: nền trần số câu SQL của Đối soát 52 → 53 (một câu cố định của `giftCard.soLieu` trong tongHop; câu đơn gift đã GỘP vào câu đơn nạp
  để không thêm câu thứ hai) — tiền lệ chat bàn 45.
- M1 đặt trong thẻ "Gói nạp tiền" (không thẻ riêng ở Quản lý) vì 4 bài khoá đúng số nút menu — muốn thẻ "Gift card" riêng thì chủ quán duyệt đổi menu.
- Thư mục `server/nang_cap/` nhảy số (050 → 056 → 059): 056 chưa ai dùng ở mọi nhánh lúc làm; việc khác gộp trước mà dùng 056 thì đổi số lúc gộp.
- Giữ hộ (Sổ sách): tiền gift card đã nhập nằm chung dòng "Tiền nạp" (đổi nhãn "gồm gift card đã nhập") — không tách thêm cột; muốn tách thì việc sau.

## Soát kế hoạch
- Agent chỉ đọc soát 4 câu: không có file ngoài Phạm vi chưa hỏi; không có cách ngắn hơn đáng kể; 6 ca hở + 7 đường song song → đã nhận vào `ke_hoach.md` mục 8.

## Dừng
- Phiếu "Chờ duyệt kế hoạch" → dừng sau bước 3. Chưa viết bài thử, chưa sửa code.

## Bộ kiểm (Stop hook)
- Lần đầu ĐỎ 3 bài (thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1) vì kho NÔNG: `git log cbbb809..HEAD` → bad revision. Không do việc này (chỉ đổi file `viec/QUA-TANG-1/`).
- Xử lý theo /lam-viec bước 1.3: `git fetch -q --unshallow origin viec/QUA-TANG-1` (chỉ tải lịch sử) → `npm test`: PASS 165 · FAIL 0 · CẢNH BÁO 1
  (cảnh báo cũ: route GET có lệnh ghi ở `server/routes/packages.js:196` — file không đụng).

## Làm tiếp (tiep) — 05.12
- Bước 1: HEAD a9e973d3 · FETCH_HEAD a9e973d3 (bằng nhau). git log --oneline -3:
  - a9e973d3 PHIEU: QUA-TANG-1 — chat ban 46 tra loi cau hoi / duyet ke hoach theo DUYET_TRUOC_10122026
  - b383ba6a QUA-TANG-1: ghi bo kiem xanh sau unshallow (165/0)
  - 15783386 QUA-TANG-1: ke hoach (cho duyet) + trang thai, 8 cau hoi
- Phiếu đã duyệt Q1–Q8. Giao diện M1–M5 CHỜ MẪU (chưa có dòng `MẪU ĐÃ DUYỆT: QUA-TANG-1`) → lượt này: máy chủ + bài thử + /api/kh.

## Chủ quán nhắn giữa lượt — 05.12 (sau khi máy chủ đã xanh)
- MẪU M1–M5 ĐÃ DUYỆT (chủ quán 05.12 11:08, qua tin nhắn chat — phiếu chưa có dòng `MẪU ĐÃ DUYỆT`) → làm giao diện theo mục 3 kế hoạch, gọn đẹp.
- Theo thư App KH:
  1. Mã lỗi đổi tên: `GIFT_KHONG_BAN` (mệnh giá không có / tắt — thay GIFT_MENH_GIA_KHONG_CO), `GIFT_KM_HET_LUOT` (vượt trần thẻ KM / tháng — thay
     GIFT_VUOT_TRAN_KM), `GIFT_TRA_TIEN_THAT` (gift chỉ trả tiền thật — thay GIFT_CHI_TIEN_THAT). Đổi ở MỌI hệ (quầy + App cùng mã).
  2. CHÍNH khách đã nhập mã nhập lại → 200 `{ success, vao_tk, so_du_vi, da_nhap_truoc: true }` (ví không cộng lần hai); người khác → 409 GIFT_DA_NHAP như cũ.
     Máy: lần nhập mới trả `da_nhap_truoc: false` (thân ổn định); nhập lại KHÔNG xoá đếm giới hạn thử (không dùng được để xoá đếm khi dò mã).
  3. QR trên phiếu in = link `https://tuquyduong.com/nhanqua?ma=<mã>`; quầy quét nhận cả link lẫn mã trần (App nhập cũng nhận cả hai — cùng hàm chuanMa).
  4. `GET /gift-card` không cần token — đã đúng như vậy.
- Bộ kiểm đỏ 5 phép sau khi code máy chủ → đã truy nguyên và sửa: (a) chèn dòng mount làm trôi chú thích dòng cũ (index.js, backup.js ×2, kh/index.js — lỗi
  của máy, K4 đã rà cả diff); (b) danh sách trắng LOAI_TINH_VAO_VI 7 → 8 loại (luật 6.7, so BẰNG); (c) thu_NDAPI1 số dòng thêm 26 → 27 (bài dặn ghi);
  (d) D14 dọn dữ liệu thử: bảng thẻ vào BANG_KHONG_DON + giữ đơn bán gift; (e) Đối soát: gộp câu đơn gift vào câu đơn nạp, soLieu đọc qua chiDoc;
  thu_DOISOAT1 nền trần số câu 52 → 53 (1 câu cố định của tongHop — tiền lệ chat bàn 45) → npm test PASS 165 · FAIL 0 · CẢNH BÁO 1 (cũ).
- Sau thư App KH: ca "4 sai → nhập lại mã của mình → lần sai thứ 5" ĐỎ (429) — `giuLuot` giữ lượt TRƯỚC khi tra, nên lần nhập lại bị tính là một lần sai
  (`gioiHanDangNhap.js` ngoài Phạm vi, không có hàm trả lượt riêng). Sửa: `nhapCoGioiHan` tra "mã này đã do CHÍNH SĐT này nhập" (hàm `nhapLai`, chỉ đọc, khớp
  `ma` + `nhap_sdt`) TRƯỚC khi giữ lượt → nhập lại không tính sai, không xoá đếm. Không dùng `dangNhapDung` (xoá đếm cặp → nhập lại mã của mình xen giữa các lần
  dò sẽ mở dò không giới hạn theo SĐT). → thu_QUATANG1 83/83, thu_HOPDONG_KH 156/156, npm test PASS 165 · FAIL 0 · CẢNH BÁO 1 (cũ).
- Hợp đồng v33 thêm: `da_nhap_truoc` (bảng cửa + `tra` máy đọc), nhập lại 200, nhận link QR. Bằng chứng đỏ chạy lại trên gốc: 6 · 63 hỏng · 69 ca; SỐ CA 83 / 156.
- Phần máy chủ commit từng file 8534ce59 … 84f0c4d1. Tiếp: giao diện M1–M5.

## Giao diện M1–M5 — 05.12 (mẫu chủ quán duyệt 11:08)
- M1 Cài đặt: khối "Gift card" (luật chung: trần thẻ KM / khách / tháng, hạn nhận mã · bảng mệnh giá: nhãn Khuyến mãi, Bật/Tắt, Sửa, không Xoá) — đặt
  TRONG thẻ "Gói nạp tiền" (cùng bản chất "khách trả X → vào tài khoản Y", cùng quyền). Không thêm nút / thẻ mới ở Quản lý: 4 bài khoá đúng số nút + tên
  (thu_GIAODIEN2 A1c, thu_GONMENU1 A3b/A3f, thu_GONMENU2 B2c/B3a) — đổi menu là đổi thiết kế đã chốt → ghi Phát hiện, chủ quán quyết nếu muốn thẻ riêng.
  Từ khoá tìm "gift card" thêm vào nút Gói nạp tiền. Người không phải chủ quán: ô khoá, chữ "Chỉ chủ quán sửa".
- M2 Bán hàng: tab "Gift card" (chỉ khi có mệnh giá bật — đọc GET /gift-card/menh-gia bằng `api.get` sẵn có, không thêm import API: thu_GIAODIEN4 D5d);
  nút "Tên · Trả X · Nhận Y" + nhãn KM; chạm → MỘT dòng giỏ, − / + 1–10 thẻ, chạm mệnh giá khác = thay dòng; giỏ có món → báo; thẻ KM chưa chọn khách → báo
  (Q3a); giỏ gift ẩn ô mã / voucher / giao, nút "Trừ tài khoản" mờ "Gift card chỉ trả tiền mặt hoặc chuyển khoản". Màn kết thúc: danh sách mã (che giữa)
  + In phiếu; khách lẻ dòng đỏ "phải in phiếu — mã chỉ có trên tờ này". Phép tính thuần ở tinh.js (chamGift, doiSoGift, layGift, layDonRieng, thanTinhThu).
- M3 Hồ sơ khách: tab "Gift card" — ô nhập mã (gõ / quét QR: nhận link …/nhanqua?ma= lẫn mã trần), "Quà đã mua" (chip trạng thái, hạn nhập, In / In lại
  thẻ chưa nhập, Huỷ mã chỉ chủ quán: lý do + PIN, câu "Tiền KHÔNG tự hoàn"). MỘT thành phần `components/GiftCardKhach.jsx` dùng chung cho màn kết thúc,
  hồ sơ khách và Lịch sử đơn (Q4: khách lẻ mất phiếu → in lại ở chi tiết đơn khi CHƯA nhập).
- M4 Đối soát: khối "Gift card" 5 dòng + dòng phương trình (số từ tongHop.gift_card); Sổ sách thêm "Trong đó bán gift card", nhãn "Tổng bán (không gồm nạp,
  gift card)", "Tiền nạp (gồm gift card đã nhập)" (giữ hộ không tách riêng — tiền gift đã nhập là tiền khách trong ví như tiền nạp).
- M5 Phiếu in 80 mm qua hộp in trình duyệt (khung in sẵn có InPhieu.jsx + QR sẵn có veQr.js — không thư viện mới): tên quán · GIFT CARD · "IN LẠI · LẦN n"
  (lần ≥ 2) · trị giá · mã to · QR = `link_qr` máy chủ trả (https://tuquyduong.com/nhanqua?ma=<mã>) · lời dặn · hạn nhập. Nội dung thuần ở
  components/phieuGiftCard.js (bài thử gọi thẳng), in ở inGiftCard.js (POST /gift-card/in ghi lần in TRƯỚC rồi mới mở hộp in).
- Bộ kiểm lần 1 sau giao diện ĐỎ 7 phép → đã sửa đúng lỗ, KHÔNG đụng bài: (a) biểu tượng 🎁 trong mã màn (thu_GIAODIEN4b C1a, GIAODIEN5 E1b) → icon lucide;
  (b) thêm import giftCardApi vào BanHangMoi (GIAODIEN4 D5d) → `api.get`; (c) KHNAP1 B5 khoá `chiTienThat = laNap || laThe` + lời gọi lyDoKhongTru cũ →
  giữ nguyên, gift thêm phía sau / hằng KHONG_TRU_GIFT; (d) nút menu mới (4 bài) → khối trong thẻ Gói nạp (xem M1). → npm test --day-du PASS 169 · FAIL 0.
- Bài thử mục [G] (11 ca: M2 ×9, M5 ×2) — gốc (client/src a9e973d3): 10 ✗; HEAD: 94/94. Bundle 1.080.526 → 1.097.024 byte (+16 kB, không thư viện mới).

## Đột biến — `python3 viec/QUA-TANG-1/dot_bien.py` (24 tên, có ĐỐI CHỨNG: bản sao chưa đột biến 94/94)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| giftCard.js sqlTrangThai mốc hạn `<=` | VS-HET-HAN-BE | C1 nhập ĐÚNG mốc hạn |
| giftCard.js nhapCoGioiHan giữ lượt | BV-GIOI-HAN-THU | C1 5 lần sai cùng SĐT + IP |
| nhập lại không xoá đếm | VS-NHAP-LAI-XOA-DEM | C1 4 lần sai → nhập lại |
| nhapLai chỉ khớp ĐÚNG SĐT | VS-NHAP-LAI-NGUOI-KHAC | C1 NGƯỜI KHÁC nhập mã đã dùng |
| nhập lại → 200 da_nhap_truoc | BV-NHAP-LAI | C1 (thư App 05.12) CHÍNH người |
| chuanMa nhận link `?ma=` | BV-LINK-QR | C1 quầy quét link QR |
| kiemTranKm so `<=` trần | VS-TRAN-KM | B3 trần 2 |
| huyThe chỉ thẻ chưa nhập | BV-HUY-DA-NHAP | C3 thẻ đã nhập |
| soLieu "chưa nhập" tại mốc | VS-DOI-SOAT-CHUA-NHAP | D1 phương trình |
| orders.js trần KM trong giao dịch | BV-TRAN-KM-TX | B3 hai đơn KM cùng lúc |
| orders.js đơn gift 0 điểm | BV-DIEM-GIFT | B1 đơn mua gift: 0 điểm |
| viKhach loiTienThat gift | BV-TIEN-THAT-GIFT | B1 mã giảm |
| viKhach dải con của nạp | VS-DAI-GIFT | C3 / Q8 đơn mua gift |
| route quầy che mã | VS-CHE-MA | D2 / M3 danh sách ở quầy CHE mã |
| App da-mua SĐT từ token | VS-SDT-THAN | D2 / Q7 khách B |
| giuCho TRUONG_DON gift_card | BV-GIU-CHO-GIFT | B1 quầy bán gift trả QR |
| thanh-toan chiTheNap gift | BV-CHI-THE-NAP-GIFT | B2 tiền QR về muộn |
| wallets LOAI_TINH_VAO_VI gift_card | BV-LOAI-VI | D2 GET /vi |
| tinh.js gift không giảm hạng | BV-GIFT-HANG | M2 giỏ gift không nhận giảm hạng |
| tinh.js trần 10 thẻ | VS-GIFT-TRAN | M2 − / + |
| tinh.js thân gift_card | BV-GIFT-THAN | M2 thân gửi máy chủ |
| tinh.js thẻ KM cần khách | BV-GIFT-KM-KHACH | M2 thẻ khuyến mãi không có khách |
| phieuGiftCard "IN LẠI" lần ≥ 2 | BV-IN-LAI, VS-IN-LAI-LAN1 | M5 phiếu |
- Lần chạy đầu: đối chứng ĐỎ (ca D2 hợp đồng đọc `<may-chu>/../HOP_DONG_API_KH.md` — bản sao chưa chép) → chép thêm; rồi 23/24, BV-TIEN-THAT-GIFT LẠC: mục B
  SẬP ("Cannot read properties of null") vì máy chủ trả thân `null` → bài thử `goi()` đổi `JSON.parse(..) || {}` → BẮT đúng ca "B1 mã giảm".

