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

## Soát độc lập — vòng 1 (05.12; lần đầu agent hết hạn mức, chạy lại khi chủ quán bảo "Try again") — chép nguyên văn
```
KHÔNG ĐẠT

Tóm tắt: phần bán, nhập mã, trần khuyến mãi và đối soát chạy đúng như bài thử nói. Mình tự chạy `node cong_cu/thu_QUATANG1.js` được 94 đạt · 0 hỏng, `node kiem_tra_truoc_khi_giao.js --day-du` được PASS 169 · FAIL 0 · CẢNH BÁO 1 (cảnh báo cũ), và dist khớp src. Bản này chưa đạt vì một lỗ bảo mật đụng tới tiền của khách (lỗi 1). Ngoài ra bộ đột biến còn thiếu đúng những chốt quan trọng nhất, và mục E1 của phiếu chưa đủ.

LỖI TÌM ĐƯỢC:
1. server/routes/gift-card.js:102-114 + server/utils/giftCard.js:193-201 — `POST /api/pos/gift-card/in` chỉ cần `authenticate`. Ở đây không kiểm quyền, không buộc thẻ phải thuộc đơn hay khách đang mở, không ghi ai in. Nó trả MÃ ĐẦY ĐỦ (`ma_the` và `link_qr`) cho tối đa 10 id mỗi lần. Id là số tăng dần, nên bất kỳ nhân viên nào cũng gọi được ids 1…N và lấy hết mã chưa nhập của cả quán, kể cả thẻ khách đã mua qua App (khách vốn đã thấy mã trong App, nên quầy không cần in thẻ của họ). Sau đó nhân viên đó nhập mã vào tài khoản App của chính mình, tức là lấy tiền của khách. `lan_in` có tăng nhưng không có cột người in, và App `da-mua` (server/routes/kh/giftCard.js:153-154) không cho khách thấy `lan_in`. Thuộc nhóm bảo mật / tiền. Thuộc khuôn K5 theo chiều ngược: cửa mở quá rộng so với luồng hợp lệ là "in lại thẻ của đơn hoặc khách đang xem". (Hành vi đọc từ code tại hai file trên; mình không gọi thử bằng tay khoản nhân viên.)
2. viec/QUA-TANG-1/dot_bien.py:25-67 (24 tên) — chốt "mã dùng một lần" là chốt tiền quan trọng nhất nhưng không có đột biến nào. Không có đột biến bỏ phép kiểm trạng thái `if (t.tt !== 'chua_nhap')` (giftCard.js:148), không có đột biến cho `AND nhap_luc IS NULL` hay `u.changes !== 1` (giftCard.js:149-151). Kế hoạch mục 5 đã hứa VS-dieu-kien-nhap và BV-changes-nhap, rồi bỏ không ghi lý do. Ca "hai người cùng nhập" (thu_QUATANG1.js:370-376) chỉ cho hai lần nhập chạy lần lượt (dùng mocTruocTx), nên nhánh `changes` không bao giờ được chạy tới. Cũng không có đột biến cho: cổng GIFT_KM_CAN_KHACH và GIFT_KHONG_GOP (orders.js), cổng số lượng 1..10 ở máy chủ, `!giftBan` ở chỗ phát mã bill (orders.js:1412), `donKhongDungQua` thêm gift_card (viKhach.js), `thuong` chia ngăn thưởng (giftCard.js:153), `chiChuQuan`/`quaPin` của route, ô HET trong soLieu. Kế hoạch còn hứa VS-han-thang và BV-giu-ho-gift cũng không có. Vi phạm LUAT §6.2 "đột biến VS- + BV- cho mỗi chỗ vá". Khuôn K3.
3. client/src/pages/DonApp.jsx:93-94 — máy chủ đã thêm `co_gift` (server/utils/donApp.js:572) nhưng màn Đơn App ở quầy không vẽ nó. Grep `co_gift` trong client/src cho 0 chỗ. Đơn App chỉ có gift card vì vậy hiện ra một dòng không món, không nhãn. Đơn nạp tương tự có nhãn `co_nap` và có bài khoá (thu_KHNAP1.js:622). Khuôn K4.
4. client/src/components/ViKhach.jsx:118 — sổ ví ở quầy hiện chữ thô "gift_card" trên nhãn xám. Kế hoạch mục P5 ghi "Màn ví quầy (ViKhach.jsx) hiện tên loại mới" nhưng chưa làm. Khuôn K4, mức nhẹ.
5. server/utils/giftCard.js:203-232 + client/src/components/DoiSoat.jsx (dòng "Đối chiếu…") — phương trình đối soát luôn đúng theo cách dựng, vì mọi số đều tính từ cùng các dòng `pos_gift_card`. Nó không đối chiếu được với tiền thật của đơn gift (cash_amount + transfer_amount) hay với Σ sổ ví loại `gift_card`. Màn còn ghi "chưa nhập đầu kỳ + …" trong khi máy chủ không trả số đầu kỳ, nên chủ quán không tự kiểm được. LUAT §5 đòi tính năng tiền mới phải có quy tắc đối soát thật. Thuộc mục 8 (đơn giản / đối soát).
6. viec/QUA-TANG-1/ke_hoach.md mục 8 (đã duyệt) hứa tách `giu_ho.gift_card` kèm đột biến BV-giu-ho-gift. trang_thai.md (Phát hiện cuối) tự đổi thành "không tách" (doiSoat.js:209 chỉ đổi nhãn ở SoSach.jsx). Đây là lệch kế hoạch đã duyệt ở phần số tiền, chỉ ghi Phát hiện chứ không hỏi lại. Khuôn K1/K6.
7. client/src/components/GiftCardKhach.jsx:60-66 — ô "Nhập mã" hiện cho mọi nhân viên, trong khi máy chủ đòi `topup_balance` (gift-card.js:75) nên nhân viên thường luôn bị 403. Nên ẩn ô theo quyền. Nhẹ.
8. server/routes/gift-card.js:29 — `bat("0")` cho ra 1: chuỗi "0" bật mệnh giá lên. Nhẹ, đã qua cổng chủ quán + PIN.

NGHI NGỜ:
- orders.js (khối gift) — trần thẻ khuyến mãi tính theo `normalizePhone(customer_phone)`, không cần khách có trong pos_customers. Ở quầy, gõ một SĐT khác là có thêm N suất mỗi tháng. Có thể đúng thiết kế (Q3b "theo người mua"), nhưng chưa có ca nào nêu rõ.
- kiem_tra_truoc_khi_giao.js:679-680 đổi phép khoá danh sách trắng LOAI_TINH_VAO_VI từ 7 lên 8 loại; cong_cu/thu_DOISOAT1.js nới trần số câu SQL từ 52 lên 53. CLAUDE.md §6 nói mọi thay đổi bộ kiểm ngoài THÊM hoặc HẠ phải hỏi chủ quán. LUAT 6.7 và tiền lệ chat bàn 45 có thể đã đủ cho phép. Cần chat xác nhận.
- Khi App đặt thẻ khuyến mãi ở hai phiên song song, phiên chốt sau bị GIFT_KM_HET_LUOT và tiền vào ví dạng `topup` (thanh-toan.js:242-283, đường cũ của đơn nạp). Khách trả 95k cho thẻ 100k sẽ nhận 95k tiền nạp. An toàn nhưng chưa có ca và chưa ghi Phát hiện.
- backup.js: file sao lưu xuất cả `pos_gift_card` kèm mã đầy đủ chưa nhập. Ai xuất được file là lấy được mã. Chưa đọc quyền của route xuất.
- K3: bài chạy trên gốc có 7 ca xanh. Ít nhất ca "B1 mọi 4xx ở trên: không thẻ nào được ghi" xanh suông, vì `so()` trả −1 bằng −1 khi chưa có bảng.

NGHIỆM THU: 9/11 mục có bằng chứng (A1, B1, B2, B3, C1, C2, C3, D1, D2 — các mục [A] [B] [T] [P] [C] [H] [D] [K] của thu_QUATANG1.js mình chạy xanh 94/94; D1 chỉ một phần, xem lỗi 5) · mục thiếu:
- E1: chưa có ghi kết quả `/soat-bao-mat` và `node tu_chay/cong.js chay` trong trang_thai.md; đột biến chưa đủ "mỗi chỗ vá" (lỗi 2).
- E2: thử tay của chủ quán chưa có kết quả.

ĐÃ KIỂM TỪ ĐÂY:
- K4: các vị từ loiTienThat và donKhongDungQua được gọi ở giuCho và orders (đủ 2/2 chỗ). coDiem và mã bill đủ 2/2. Trần khuyến mãi kiểm cả trước và trong giao dịch, 2/2. LOAI_TINH_VAO_VI có 4 bản (wallets, bat_bien, kich_ban, kiem_tra), đủ 4/4. Thừa hưởng dải nạp: các chặn huỷ / xoá / hoàn / sự cố ở orders.js:1784/1958, refunds.js:122, damages.js:183 đều có ca thử. Còn thiếu 2 chỗ ở giao diện (lỗi 3, 4).
- K5: các luồng hợp lệ đơn nạp, món tiền mặt, món trả tài khoản, khách lẻ mua thẻ thường đều có ca xanh. Không thấy luồng nào bị chặn oan.
- Đường tiền: máy chủ tự tra giá và mệnh giá. Số lượng 0, 11, lẻ, và giá client gửi lệch đều bị từ chối. Khách lấy từ token. Đua trần khuyến mãi và đua nhập mã đều tuần tự nhờ BEGIN IMMEDIATE.
- P1: `--day-du` báo "dist đã commit KHỚP với src hiện tại". Bundle 1.097.024 byte, khớp trang_thai.
- K1: các con số trong trang_thai (SỐ CA 94, PASS 169, bundle) khớp. Chưa thấy khẳng định sai.

CHƯA SOÁT ĐƯỢC: `node tu_chay/cong.js chay` (không chạy). Không chạy dot_bien.py nên không xác nhận được 24/24 BẮT. client/src/pages/CaiDat/GiftCard.jsx chỉ dựa vào bộ kiểm, chưa đọc từng dòng. Mục G của CHECKLIST_CODE.md chưa đọc. Không chạy được trên Turso thật: nhận định "SELECT đầu giao dịch nằm trong khoá ghi" dựa trên chú thích database.js:1700-1708, chưa đo. Hành vi in qua trình duyệt trên máy thật chưa thử.

BÀI HỌC:
- KHOÁ: cửa trả bí mật mang giá trị tiền (mã đầy đủ) phải kiểm quyền và buộc vào đúng ngữ cảnh (đơn hoặc khách đang xem), có cột ghi ai lấy và lúc nào. Bộ kiểm nên quét mọi route trả trường `ma`/`link_qr` mà chỉ có `authenticate`.
- NGUYÊN TẮC: đột biến kế hoạch đã hứa thì bỏ phải ghi lý do; chốt "một lần" của mọi khoản tiền phải có đột biến gỡ từng vế. Ca đua kiểu "chạy trọn rồi mới mở" không chạy tới nhánh `changes` — ghi CHƯA KIỂM thay vì coi là đã phủ.
- NGUYÊN TẮC: thêm trường nhãn ở máy chủ (`co_*`) thì grep cả client, vì màn tiêu thụ là đường song song (K4).
```

## Vòng sửa 1 (sau soát độc lập vòng 1) — 05.12
| Lỗi soát | Sửa | Bằng chứng |
|---|---|---|
| 1 · `/in` trả mã đầy đủ cho id bất kỳ | `server/routes/gift-card.js` `/in`: thân phải nêu ĐÚNG MỘT ngữ cảnh `order_id` hoặc `phone` (không / cả hai → 400); `giftCard.ghiLanIn` chỉ cập nhật thẻ có `order_id` / `mua_sdt` khớp (khác → 409, không lộ mã, lan_in không đổi) + ghi `in_boi`, `in_luc` (2 cột mới trong `056` — bước chưa lên production) | ca M3 ×2 + M2 (soát vòng 1); đột biến BV-IN-NGU-CANH, VS-IN-HAI-NGU-CANH, BV-IN-BOI |
| 2 · thiếu đột biến chốt "một lần" + cổng bán | ca C1 "đọc cũ" TẤT ĐỊNH (giao dịch thấy thẻ "chưa nhập" → UPDATE có điều kiện + changes phải chặn); 19 đột biến mới (bảng dưới) | `dot_bien.py` |
| 3 · Đơn App không vẽ `co_gift` | `client/src/pages/DonApp.jsx` thêm nhãn "… — mã ở "Quà đã mua" của khách, không pha" | CHƯA KIỂM bằng máy (chỉ JSX) — thử tay |
| 4 · sổ ví quầy chữ thô "gift_card" | `client/src/components/ViKhach.jsx` nhãn "Gift card" (xanh như Nạp) | CHƯA KIỂM bằng máy — thử tay |
| 5 · phương trình đối soát tự đúng (vòng 2: CHƯA khoá đủ — xem Vòng sửa 2) | `giftCard.soLieu` (vẫn MỘT câu) trả thêm `dau_ky`, `ban.vao_tk`, `doi_chieu.tien_don` (tiền mặt + CK đơn gift theo ngày ĐƠN) và `doi_chieu.vi_nhap` (Σ sổ ví loại gift_card); `DoiSoat.jsx` hiện 3 dòng "Khớp / LỆCH" (lệch tô đỏ) | ca D1 ×3 (soát vòng 1); VS-DAU-KY, VS-DOI-CHIEU-DON, VS-DOI-CHIEU-VI |
| 6 · giữ hộ không tách gift | KHÔNG sửa — xem `## Câu hỏi` Q-S1 (ví là MỘT túi tiền; tiêu rồi không biết đồng nào là gift) | — |
| 7 · ô Nhập mã hiện cho người không quyền | `GiftCardKhach.jsx`: ô nhập chỉ hiện khi `hasPermission('topup_balance')` | CHƯA KIỂM bằng máy — thử tay |
| 8 · `bat("0")` → bật | `bat`: chỉ `1` / `true` là bật, còn lại tắt | ca A1 (soát vòng 1); VS-BAT-CHUOI |
| nghi ngờ K3 "mọi 4xx… không thẻ nào được ghi" xanh suông | ca đòi `truoc >= 0` (bảng phải có) | gốc: đỏ |
| nghi ngờ backup lộ mã | không lỗi: `/export-all` và `/export/:table` chỉ chủ quán (`server/routes/backup.js:331`, `:392`) | — |

Bài thử: HEAD 102/102 · bản trước vòng sửa (16643a69): 91 đạt · 11 hỏng — mọi ca "(soát vòng 1)" đỏ, TRỪ ca C1 "đọc cũ" (chốt đã có từ trước — ca
này để đột biến BV-NHAP-DIEU-KIEN / BV-NHAP-CHANGES bắt, không đếm là bằng chứng đỏ) · gốc (goc1): 7 đạt · 75 hỏng.

### Đột biến thêm vòng 1 — `python3 viec/QUA-TANG-1/dot_bien.py`: ĐỐI CHỨNG 102/102 xanh · 43/43 bị bắt (24 cũ + 19 mới)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| nhapMa kiểm trạng thái | VS-NHAP-TT | C1 nhập ĐÚNG mốc hạn |
| UPDATE nhập `AND nhap_luc IS NULL` | BV-NHAP-DIEU-KIEN | C1 (soát vòng 1) đọc cũ |
| nhập kiểm `changes` | BV-NHAP-CHANGES | C1 (soát vòng 1) đọc cũ |
| thưởng = vào TK − khách trả | VS-THUONG-GIFT | C1 / Q2 ví +100.000: ngăn thưởng |
| hạn theo cài đặt | VS-HAN-THANG | A1 chủ quán + PIN đổi hạn nhận 6 tháng |
| orders.js thẻ KM cần khách | BV-KM-CAN-KHACH | B1 / Q3a thẻ khuyến mãi cho khách lẻ |
| orders.js đơn riêng | BV-KHONG-GOP | B1 gộp món |
| orders.js số thẻ 1..10 | VS-SO-LUONG | B1 số lượng 11 |
| orders.js không mã bill | BV-MA-BILL-GIFT | B1 đơn mua gift: 0 điểm, không mã bill |
| route chỉ chủ quán | BV-CHU-QUAN | A1 nhân viên / quản lý thêm mệnh giá |
| route PIN chủ quán | BV-PIN | A1 sai PIN |
| `bat` chỉ 1 / true | VS-BAT-CHUOI | A1 (soát vòng 1) is_active chuỗi "0" |
| soLieu hết hạn từ đầu kỳ | VS-HET-SOLIEU | D1 Gift card hết hạn không nhập |
| soLieu đầu kỳ | VS-DAU-KY | D1 (soát vòng 1) chưa nhập ĐẦU KỲ |
| đối chiếu tiền đơn theo kỳ | VS-DOI-CHIEU-DON | D1 (soát vòng 1) đối chiếu tiền THẬT |
| đối chiếu sổ ví chỉ gift_card | VS-DOI-CHIEU-VI | D1 (soát vòng 1) đối chiếu SỔ VÍ |
| in chỉ theo ngữ cảnh | BV-IN-NGU-CANH | M3 (soát vòng 1) thẻ chưa nhập của khách A |
| in đúng MỘT ngữ cảnh | VS-IN-HAI-NGU-CANH | M3 (soát vòng 1) in KHÔNG nêu ngữ cảnh |
| ghi người in | BV-IN-BOI | M2 (soát vòng 1) in theo ĐÚNG đơn |
- Không có đột biến (ghi thẳng): `donKhongDungQua` thêm gift_card — đơn gift bị `loiTienThat` chặn mọi cách trả bằng ví TRƯỚC (`server/routes/orders.js:301-304`, `server/utils/giuCho.js:73`), nên vế này không bao giờ tự
  quyết (phòng thủ lớp hai); ba chỗ chỉ giao diện (lỗi 3, 4, 7) không có bài thử máy — thử tay.
- Kiểm sau vòng 1: `npm test -- --day-du` PASS 169 · FAIL 0 · CẢNH BÁO 1 (cũ) · dist khớp src · thu_DOISOAT1 135/0 · thu_HOPDONG_KH 156/0 · thu_KHNAP1 66/0 · thu_NDAPI1 90/0.

## Câu hỏi (sau soát vòng 1 — không chặn phần đã làm; cần chủ quán chốt)
- Q-S1 · Giữ hộ tách "gift card": kế hoạch mục 8 hứa tách `giu_ho.gift_card`; mình KHÔNG tách vì ví khách là MỘT túi tiền — khách tiêu 50.000 thì không
  biết đồng nào là tiền gift, đồng nào là tiền nạp (sổ chỉ tách ngăn thưởng / quà). Đề xuất: giữ chung dòng "Tiền nạp (gồm gift card đã nhập)"; số gift
  card riêng xem ở Đối soát (bán · đã nhập · chưa nhập). Bạn đồng ý thì xác nhận; muốn tách thì cần thêm "ngăn gift" trong ví (việc riêng).
- Q-S2 (ĐÃ THAY — tả rủi ro SAI, người soát vòng 2 bắt; xem "Câu hỏi Q-S2 (viết lại sau soát vòng 2)") · In lại phiếu ở Hồ sơ khách: nay nhân viên chỉ in được thẻ của ĐÚNG khách đang mở (hoặc ĐÚNG đơn), máy ghi người in + lúc in. Vẫn còn: nhân viên
  mở hồ sơ một khách có thẻ chưa nhập (kể cả thẻ mua qua App) → in được mã đầy đủ. Đề xuất: giữ như bản mẫu M3 đã duyệt (khách lẻ mất phiếu cần in lại),
  thêm sau nếu muốn: "in lại (lần ≥ 2) chỉ chủ quán", hoặc "thẻ mua qua App không in ở quầy". Bạn chọn.
- Q-S3 · Trần thẻ khuyến mãi tính theo SĐT người mua (Q3b) — ở quầy gõ SĐT khác là có thêm suất. Đề xuất: giữ (khách thật mới có thẻ KM; mã vẫn chỉ một lần).

## Phát hiện (thêm sau soát vòng 1)
- App đặt thẻ khuyến mãi ở hai phiên song song: phiên chốt sau bị GIFT_KM_HET_LUOT và tiền QR về vào ví dạng nạp (`thanh-toan.js`, đường cũ của đơn
  nạp) — khách trả 95.000 nhận 95.000 trong ví, không mất tiền. Chưa có ca thử riêng.
- `kiem_tra_truoc_khi_giao.js` (LOAI_TINH_VAO_VI 7 → 8 loại) và `thu_DOISOAT1.js` (trần câu SQL 52 → 53): sửa danh sách trắng theo LUAT 6.7 / tiền lệ
  chat bàn 45 — chat soát xác nhận.

## Soát độc lập — vòng 2 (05.12) — chép nguyên văn
```
KHÔNG ĐẠT

Tóm tắt: vòng sửa 1 làm đúng phần lớn những gì đã ghi. Bài thử HEAD được 102/0. Bản trước vòng sửa (git archive 16643a69) được 91 đạt · 11 hỏng, khớp bang_chung_do mục 3. 19 đột biến mới mình tự chạy đều BẮT. `--day-du` được PASS 169 · FAIL 0 · CẢNH BÁO 1, dist khớp src. thu_DOISOAT1 được 135/0. Còn hai chỗ chưa đạt. (1) Lỗ lộ mã của vòng 1 chưa đóng thật: nhân viên vẫn lấy được mọi mã chưa nhập của cả quán, chỉ cần thêm một bước, trong khi chú thích và câu hỏi Q-S2 lại tả rủi ro nhỏ hơn thực tế. (2) Bài thử "đối chiếu" không khoá được điều nó sinh ra để khoá. Mình đã dựng một đột biến tính số đối chiếu từ chính bảng thẻ, và bài thử vẫn xanh 102/102.

LỖI TÌM ĐƯỢC:
1. server/routes/gift-card.js:97-99, :105-115 + server/utils/giftCard.js:187-190, :196-201 — vá "in theo ngữ cảnh" chỉ là đổi tên khoá. Chỗ hở:
   - `GET /api/pos/gift-card/don/:orderId` chỉ cần `authenticate`. Nó trả `id` và `order_id` (cột docThe, giftCard.js:187) của mọi thẻ trong đơn.
   - Vì vậy bất kỳ nhân viên nào cũng làm được: duyệt orderId = 1..N bằng GET /don, rồi `POST /in { ids, order_id }` → nhận mã ĐẦY ĐỦ và `link_qr` của mọi thẻ chưa nhập. Gồm cả thẻ khách mua qua App, cả thẻ khách lẻ. `GET /khach/:phone` cũng trả `order_id` nên đi đường đó cũng được.
   - Sau đó nhân viên nhập mã vào tài khoản App của mình. Đây đúng là kịch bản lỗi 1 vòng 1, chỉ thêm một lời gọi GET.
   - Máy chủ không thể biết "đơn / khách đang mở trên màn". Vì vậy chú thích giftCard.js:193-194 ("không cho gõ id bất kỳ để lấy mã cả quán") và câu Q-S2 trong trang_thai.md ("nhân viên chỉ in được thẻ của ĐÚNG khách đang mở… còn: nhân viên mở hồ sơ một khách…") là khẳng định sai. Chủ quán sẽ quyết Q-S2 dựa trên mức rủi ro bị tả nhẹ đi: không cần mở màn nào, lấy được hàng loạt.
   - Dấu vết cũng yếu. `in_boi` / `in_luc` chỉ giữ lần in GẦN NHẤT (056: "gần nhất"), lần in sau đè lên. App `da-mua` (server/routes/kh/giftCard.js:24-25) không cho khách thấy thẻ đã bị in.
   - Ca M3 (thu_QUATANG1.js:593-599) chỉ thử "nêu sai ngữ cảnh → 409". Không có ca nào cho "dò ngữ cảnh đúng qua GET /don".
   - Khuôn: K1 (khẳng định), K4 (đường song song GET /don, GET /khach), K3 (ca không đúng mối đe doạ). Mức: NẶNG (bảo mật / tiền).
   - Q-S2 cần viết lại đúng rủi ro. Phương án chặn ở máy chủ cũng cần nêu, ví dụ: in lại (lan_in ≥ 1) chỉ chủ quán + PIN; thẻ mua qua App không in ở quầy; sổ in chỉ thêm và cho khách thấy "đã in n lần".
2. cong_cu/thu_QUATANG1.js:511-535 (ca D1 "(soát vòng 1)" đối chiếu tiền THẬT / SỔ VÍ) + server/utils/giftCard.js:232-234 — bài thử đối chiếu không có ca nào để hai nguồn LỆCH nhau.
   - Mình dựng đột biến tự đặt. Bản chép HEAD qua git archive vào scratchpad, sửa bằng /tmp/claude-0/s/956360064362/scratchpad/dotbien_tutham.py: thay `tien_don` bằng `SUM(khach_tra theo mua_luc)` và `vi_nhap` bằng `SUM(vao_tk theo nhap_luc)`, tức là tính lại từ chính bảng thẻ, đúng lỗi 5 vòng 1. Chạy `node cong_cu/thu_QUATANG1.js --may-chu …/dbtu/server` → **102 đạt · 0 hỏng (SỐNG)**.
   - Ca "đối chiếu tiền THẬT" còn tự đồng bộ ngày đơn = ngày mua (`dat`, dòng 498-501).
   - VS-DOI-CHIEU-DON và VS-DOI-CHIEU-VI chỉ đổi bộ lọc ngày / loại, nên không chứng minh số đọc từ nguồn khác.
   - Cần ca: đơn gift có tiền mà dòng thẻ lệch, hoặc thẻ đã nhập mà không có dòng sổ ví → máy chủ trả số khác nhau và màn hiện "LỆCH".
   - Khuôn K3. Mức: NHẸ (đối soát hiển thị, không chuyển tiền). Riêng trang_thai bảng Vòng sửa 1 ghi lỗi 5 "đã khoá" là chưa đúng (K1).
3. client/src/components/DoiSoat.jsx:247-254 — phương trình "đầu kỳ + bán − nhập − hết hạn − huỷ = cuối kỳ" và phép so "Khớp / LỆCH" tính ở MÀN QUẦY. LUAT §2 quy định quy tắc tiền chỉ ở máy chủ, màn chỉ hiển thị. Nên để máy chủ trả `doi_chieu.khop_*`. Khuôn K6. Mức: NHẸ.

NGHI NGỜ:
- server/routes/backup.js:346-363 — `/tu-dong` (khoá `posk_…`, Apps Script mỗi đêm) xuất cùng tệp với `/export-all`, gồm `pos_gift_card` kèm mã đầy đủ chưa nhập, đưa sang Google Drive. trang_thai (Vòng sửa 1, dòng "nghi ngờ backup") chỉ dẫn :331 và :392 rồi kết luận "không lỗi", bỏ sót cửa thứ ba này (K4 / K1). Chủ quán giữ khoá nên chưa xếp là lỗi, nhưng nên ghi Phát hiện: mã gift lưu thô trong DB và trong bản sao lưu.
- cong_cu/thu_QUATANG1.js:219 (B1 / Q3a thẻ KM cho khách lẻ) — lúc chạy ca này trần KM đang là 0. Đột biến BV-KM-CAN-KHACH vẫn bị chặn 400, chỉ khác mã (GIFT_KM_HET_LUOT). Ca bắt được nhờ so mã chứ không phải vì tiền lọt. Chưa có ca trần > 0 cho thấy bỏ cổng thì khách lẻ mua thẻ KM không giới hạn (mua_sdt NULL thì đếm luôn ra 0). Khuôn K3 "mỗi ca chỉ vi phạm đúng một phép".
- K5: luồng khách lẻ (mua_sdt NULL) in phiếu theo `order_id` ở màn kết thúc. Theo code thì chạy: giftCard.js:199 dùng cột `order_id`, ManKetThuc.jsx:56 truyền `order.id`. Nhưng không có ca máy nào; ca M2 :600 dùng đơn của khách có SĐT. Đây là đúng bước thử tay E2(2). Nên thêm một ca "phải KHÔNG bị chặn".
- Câu trong kiem_tra_truoc_khi_giao.js (7 → 8 loại) và thu_DOISOAT1 (52 → 53) vẫn chờ chat xác nhận như vòng 1 ghi.

NGHIỆM THU: 9/11 mục có bằng chứng · mục thiếu:
- A1 có (mục A + VS-BAT-CHUOI, BV-CHU-QUAN, BV-PIN, VS-HAN-THANG).
- B1 có, nhưng cổng KM-cần-khách chỉ bắt qua mã lỗi (xem nghi ngờ).
- B2, B3 có.
- C1 có (ca đọc cũ tất định + BV-NHAP-DIEU-KIEN / BV-NHAP-CHANGES bắt).
- C2, C3, D2 có.
- D1 một phần: số đối soát khớp tay; phần đối chiếu nguồn khác chưa khoá (lỗi 2).
- E1 thiếu: `/soat-bao-mat` và `node tu_chay/cong.js chay` chưa tới bước. Đột biến đối chiếu còn SỐNG (lỗi 2). Lỗi 1 chưa có ca.
- E2 thiếu: thử tay của chủ quán chưa tới bước.

CHƯA SOÁT ĐƯỢC:
- `node tu_chay/cong.js chay`, `npm test` trọn (chỉ chạy `--day-du`), thu_HOPDONG_KH, thu_KHNAP1, thu_NDAPI1 sau vòng sửa.
- 24 đột biến cũ (chỉ chạy 19 tên mới).
- Gọi thử bằng tay chuỗi GET /don → POST /in với khoản nhân viên. Kết luận lỗi 1 dựa trên đọc code tại các dòng nêu trên.
- Ba chỗ chỉ giao diện (DonApp.jsx:94, ViKhach.jsx:118, GiftCardKhach.jsx:24, :61) chỉ đọc JSX, không chạy.
- Chưa đối chiếu được 056 không có trên main: người gác chặn `git ls-tree`, và không có origin/main.
- Chưa đo trên Turso thật.

BÀI HỌC:
- KHOÁ: cửa trả bí mật mang tiền không thể "buộc ngữ cảnh màn hình" ở máy chủ khi chính máy chủ trả ngữ cảnh đó (id, order_id) cho mọi nhân viên. Phép kiểm phải theo người gọi hoặc vai trò, hoặc lần in, chứ không theo tham số client gửi. Bài thử bảo mật phải có ca kẻ tấn công dùng ĐÚNG các cửa đọc sẵn có.
- NGUYÊN TẮC: bài thử của một phép "đối chiếu" phải có ca hai nguồn lệch nhau, và đột biến "tính lại từ cùng nguồn" phải đỏ. Không thế thì đối chiếu là phép tự đúng.
- NGUYÊN TẮC: trả lời một nghi ngờ kiểu "không lỗi" thì grep MỌI cửa cùng loại (ở đây có 3 cửa xuất sao lưu, mới dẫn 2).
```

## Vòng sửa 2 (sau soát độc lập vòng 2) — 05.12
| Lỗi soát | Sửa | Bằng chứng |
|---|---|---|
| 1 · NẶNG — dò id + order_id qua GET /don (hoặc /khach) rồi in → vẫn lấy được mọi mã | Quyền in theo NGƯỜI GỌI, không theo tham số màn hình: `giftCard.ghiLanIn` chỉ cập nhật khi `chuQuanPin` HOẶC (`lan_in = 0` VÀ đơn của thẻ có `pos_orders.created_by` = người gọi). Đơn App do máy tạo (`created_by` = `'app_kh'` — `server/utils/donApp.js:46`, ghi qua `server/utils/giuCho.js:172`) → không nhân viên nào khớp (Phát hiện: đừng đặt tên đăng nhập nhân viên là `app_kh`). Route `/in`: thân có `pin` → chỉ chủ quán (403 CHI_CHU_QUAN) + kiểm PIN. Màn: "In phiếu" chỉ khi chưa in lần nào; "In lại" chỉ chủ quán, qua hộp PIN; nút in hàng loạt chỉ thẻ chưa in | ca M3 (soát vòng 2) ×3 + M2 ×2 (K5: nhân viên in thẻ chính mình bán; khách lẻ); đột biến BV-IN-NGUOI-BAN, VS-IN-LAN-DAU, BV-IN-CHU-QUAN, BV-IN-PIN |
| 1 · chú thích / Q-S2 tả rủi ro sai (K1) | Viết lại chú thích `giftCard.js` + `gift-card.js`; Q-S2 viết lại bên dưới (thay bản vòng 1) | — |
| 2 · đối chiếu không có ca hai nguồn lệch (đột biến "tính từ bảng thẻ" SỐNG); bảng vòng 1 ghi lỗi 5 "đã khoá" là chưa đúng | ca D1 kỳ 2025-03: thẻ "đã nhập" dựng tay không có dòng sổ ví → `vi_nhap` 0, `khop_vi` false; ca sửa tay `khach_tra` 1 thẻ → bán đổi, `tien_don` (pos_orders) KHÔNG đổi, `khop_tien` false | đột biến của người soát (VS-DOI-CHIEU-TU-THAM, VS-DOI-CHIEU-VI-TU-THAM) + VS-KHOP-TIEN, VS-KHOP-VI |
| 3 · phép so Khớp / LỆCH tính ở màn (LUAT §2) | `soLieu` trả `doi_chieu.{cuoi_tinh, khop_tien, khop_vi, khop_phuong_trinh}`; `DoiSoat.jsx` chỉ hiện | ca D1 (soát vòng 2) + ca hôm nay `khop_vi` true |
| nghi ngờ · ca thẻ KM khách lẻ chạy khi trần = 0 | ca đặt trần 9 trước khi thử, trả về 0 sau | BV-KM-CAN-KHACH (chạy lại) |
| nghi ngờ · `/tu-dong` sao lưu | Phát hiện bên dưới (không sửa — cửa chỉ chủ quán giữ khoá) | — |

Bài thử: HEAD 108/108 · bản trước vòng sửa 2 (95f34452): 101 đạt · 7 hỏng — đỏ: M3 dò qua GET /don, M3 người bán in lần đầu (ca sửa: đã nhập + PIN), M3 IN LẠI
không PIN, M3 chủ quán + PIN in lại, D1 ×2 lệch nguồn, D1 sổ ví hôm nay (thêm khop_vi). Xanh trên bản đó (đúng ý — luồng phải KHÔNG bị chặn): M2 nhân viên in thẻ
mình bán, M2 / K5 khách lẻ; ca thẻ KM khách lẻ (cổng có sẵn — để BV-KM-CAN-KHACH bắt đúng phép).

## Câu hỏi Q-S2 (viết lại sau soát vòng 2 — thay bản vòng 1)
- Q-S2 · In phiếu gift card (mã đầy đủ = tiền). Trước vòng 2: nhân viên nào cũng dò được mọi thẻ chưa nhập của cả quán (GET /don trả id) rồi in ra mã
  đầy đủ — kể cả thẻ khách mua qua App. Máy đã chặn theo cách AN TOÀN NHẤT: nhân viên chỉ in LẦN ĐẦU thẻ do chính mình bán (ngay sau khi bán); in lại
  (khách lẻ mất phiếu) và thẻ người khác / App bán → chủ quán + PIN. Khác bản mẫu M3 đã duyệt ở chỗ: nhân viên KHÔNG còn bấm "In lại" được. Đề xuất: giữ
  như vậy. Muốn nới (vd quản lý cũng in lại được) thì bạn nói, máy làm việc sau.

## Phát hiện (thêm sau soát vòng 2)
- `server/routes/backup.js` `/tu-dong` (khoá sao lưu tự động của chủ quán, Apps Script mỗi đêm) xuất cùng tệp với `/export-all` — gồm `pos_gift_card` kèm MÃ
  ĐẦY ĐỦ chưa nhập, lưu sang Google Drive. Mã cũng lưu thô trong CSDL. Không sửa (cửa chỉ chủ quán giữ khoá); muốn chặt hơn thì việc sau: lưu băm mã.
- `in_boi` / `in_luc` chỉ giữ lần in GẦN NHẤT; App "Quà đã mua" không hiện "đã in n lần". Nay in lại chỉ chủ quán + PIN nên rủi ro thấp; muốn sổ in chỉ thêm
  hoặc cho khách thấy số lần in thì việc sau (đổi hợp đồng /api/kh).

### Đột biến thêm vòng 2 — `python3 viec/QUA-TANG-1/dot_bien.py`: ĐỐI CHỨNG 108/108 xanh · 51/51 bị bắt (43 + 8 mới)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| ghiLanIn: lần đầu chỉ người bán | BV-IN-NGUOI-BAN | M3 (soát vòng 2) nhân viên KHÔNG bán đơn |
| ghiLanIn: chỉ LẦN ĐẦU không PIN | VS-IN-LAN-DAU | M3 (soát vòng 2) IN LẠI không PIN |
| route /in: có PIN chỉ chủ quán | BV-IN-CHU-QUAN | M3 (soát vòng 2) IN LẠI không PIN |
| route /in: kiểm PIN | BV-IN-PIN | M3 (soát vòng 2) IN LẠI không PIN |
| tien_don đọc pos_orders | VS-DOI-CHIEU-TU-THAM (đột biến người soát dựng) | D1 (soát vòng 2) dòng thẻ lệch tiền đơn |
| vi_nhap đọc sổ ví | VS-DOI-CHIEU-VI-TU-THAM (đột biến người soát dựng) | D1 (soát vòng 2) kỳ 2025-03 |
| khop_tien ở máy chủ | VS-KHOP-TIEN | D1 (soát vòng 2) dòng thẻ lệch tiền đơn |
| khop_vi ở máy chủ | VS-KHOP-VI | D1 (soát vòng 2) kỳ 2025-03 |
- BV-IN-BOI đổi neo theo câu ghi mới (lần chạy đầu HỎNG "khớp 0 lần" → sửa neo → BẮT ca M2 (soát vòng 2)); BV-KM-CAN-KHACH nay bắt bằng HTTP 200 (tiền lọt
  thật khi trần còn suất), không còn nhờ khác mã lỗi.
- Kiểm sau vòng 2: `npm test -- --day-du` PASS 169 · FAIL 0 · CẢNH BÁO 1 (cũ) · dist khớp src · thu_DOISOAT1 135/0 · thu_HOPDONG_KH 156/0 · thu_KHNAP1 66/0 ·
  thu_NDAPI1 90/0.

## Soát độc lập — vòng 3 (05.12, vòng cuối) — chép nguyên văn
```
KHÔNG ĐẠT

Tóm lời thường: vòng sửa 2 đã làm đúng những gì nó ghi. Bài thử HEAD 108/0. Bản 95f34452 cho 101 đạt · 7 hỏng, khớp con số trong trang_thai. 14 đột biến mình chạy lại đều BẮT. `--day-du` PASS 169 · FAIL 0 · CẢNH BÁO 1, dist khớp src. Phần đối soát đúng. Nhưng lỗ lộ mã chưa đóng hết. Mã đầy đủ vẫn ra ở kết quả tạo đơn và kết quả "xác nhận tay". Ngoài ra, khi một quản lý xác nhận tay thì `created_by` của đơn thành chính quản lý, kể cả đơn App của khách. Vì vậy câu "đơn App không nhân viên nào khớp" là sai.

LỖI TÌM ĐƯỢC:
1. server/routes/orders.js:1453 (`gift_card: theGift` — theGift do giftCard.taoThe trả `{ ma, vao_tk, het_han_nhap }`, server/utils/giftCard.js:121) + server/utils/giuCho.js:172 (`user: { username: them.nguoi || phien.nguoi_tao }`) + server/routes/thanh-toan.js:140-145 (xác nhận tay: `nguoi: req.user.username`, `tra(res, kq)` trả nguyên thân taoDon, dòng 60). Đây là đường song song với luật in mới.
   - Quản lý có `xac_nhan_ck_tay` (database.js:1109-1111: manager = 1) gọi `POST /thanh-toan/phien/:id/xac-nhan-tay` cho một phiên QR của ĐƠN APP mua gift còn trong hạn. Phiên App chỉ bị chặn khi `muon` (thanh-toan.js:135-138), còn trong hạn thì không.
   - Thân trả về chứa mã ĐẦY ĐỦ của thẻ thuộc khách App. lan_in vẫn 0. Đơn ghi `created_by` = quản lý (orders.js:1155 ghi `req.user.username`), nên quản lý còn in được lần đầu (giftCard.js:200).
   - Quản lý nhập mã đó vào tài khoản App của mình trước khi khách kịp nhập.
   - Cùng khuôn: `POST /orders` và `/phien/:id/chot` cũng trả mã đầy đủ mà không tăng lan_in. Màn quầy không dùng trường này: grep `gift_card` trong client/src chỉ ra DoiSoat/api.js; ManKetThuc.jsx:53-56 chỉ dùng `don.gift` (cờ đúng/sai).
   - Bài thử còn khoá ngược chỗ lộ này: thu_QUATANG1.js:207 và :217 đòi `order.gift_card[].ma`.
   - Các câu sau là khẳng định sai: chú thích gift-card.js:27 ("mã đầy đủ chỉ ra ở phiếu in — POST /in"), GiftCardKhach.jsx:5, giftCard.js:196-197 ("đơn App do máy tạo, không nhân viên nào khớp"), trang_thai "Vòng sửa 2" hàng lỗi 1 và Q-S2 viết lại ("thẻ người khác / App bán → chủ quán + PIN").
   - Cách sửa gợi ý: bỏ `gift_card: theGift` khỏi kết quả đơn. Quyền "in lần đầu" xét theo người tạo phiên (`pos_phien_thanh_toan.nguoi_tao`) hoặc loại đơn có `pos_don_app` khỏi nhánh nhân viên.
   - Khuôn K4 + K1 (cả K3 vì bài thử khoá chỗ lộ). Mức: NẶNG (bảo mật / tiền). Phạm vi hẹp: cần quyền xác nhận tay, có ghi nhật ký.
2. Luồng K5 — người bán bị chặn khi người khác xác nhận tay. Đường đi: phiên QR quầy do NHÂN VIÊN tạo, QR hết hạn hoặc tiền về không khớp, quản lý xác nhận tay (ManQr.jsx:54-60 trên máy quản lý, hoặc DoiSoat.jsx:133). Đơn ghi `created_by` = quản lý (thanh-toan.js:140). Người bán bấm "In phiếu" ở màn kết thúc thì nhận 409 GIFT_KHONG_IN_DUOC (giftCard.js:200). Với khách lẻ, mã chỉ có trên tờ in (GiftCardKhach.jsx:73). Lối vòng: quản lý in ở Lịch sử đơn, nhưng nhân viên không được biết điều này. Không có ca thử. Khuôn K5. Mức: NHẸ.
3. client/src/components/GiftCardKhach.jsx:49-50, :86, :92 — với thẻ chưa in lần nào (lan_in = 0), chủ quán chỉ có nút "In phiếu" (không gửi PIN). Máy chủ chỉ cho in không PIN khi `created_by` = người gọi. Chủ quán không phải người bán thì nhận 409, và màn không có lối "chủ quán + PIN" cho thẻ lan_in = 0. Nút "In lại" có PIN chỉ hiện khi lan_in > 0 (:87). Trường hợp tắc: nhân viên bán đã nghỉ hoặc bị khoá tài khoản, mà khách lẻ chưa có phiếu. Tức là lời hứa ở Q-S2 ("thẻ người khác bán → chủ quán + PIN") không làm được trên màn. Nhân viên ở hồ sơ khách cũng thấy nút "In phiếu" cho thẻ App hoặc thẻ người khác bán, bấm là luôn 409. Khuôn K5/K4. Mức: NHẸ (giao diện; máy chủ có hỗ trợ).
4. cong_cu/thu_QUATANG1.js:250-257 — ca B1 QR chỉ có chủ quán tạo phiên và không in. Không có ca "nhân viên bán QR (phiên payOS → webhook) → in lần đầu ở màn kết thúc → 200". Theo đọc code thì luồng này chạy: webhook không truyền `nguoi` (thanh-toan.js:248), nên giuCho.js:172 lấy `nguoi_tao` = người bán. Nhưng chưa có ca máy khoá nó. Khuôn K5/K3. Mức: NHẸ.

NGHI NGỜ:
- server/routes/backup.js:346-363 `/tu-dong` vẫn xuất mã thô sang Google Drive. Đã ghi Phát hiện, mình không tính là lỗi.
- Trong `ghiLanIn`, `created_by` so khớp đúng chữ hoa/thường với `req.user.username`. Tên đăng nhập là duy nhất và không đổi được (users.js PUT không đổi username), chỉ chủ quán tạo người dùng (manage_users chỉ owner, database.js:1058/1071/1085). Mình không thấy cách giả `created_by` ngoài đường xác nhận tay ở lỗi 1 và chuyện tên `app_kh` (đã ghi Phát hiện).
- Đối soát (b): đếm tham số trong soLieu (giftCard.js:225-226): 16 (8 cặp tu/den) · HET 2×(dau, moc) · CON 3×4 moc · đầu kỳ 2×4 truoc · tu/den ×2. Khớp đúng thứ tự placeholder. Phương trình đúng ở biên: HET `het >= dau` khớp với CON(truoc) `het > truoc`. huyThe không cho huỷ sau hạn, nên vế `huy_luc >= het_han_nhap` vô hại. Có ca hai nguồn lệch (thu_QUATANG1.js:517, :523), đột biến VS-DOI-CHIEU-TU-THAM / VI-TU-THAM / KHOP-TIEN / KHOP-VI đều BẮT. Không tìm thấy lỗi.

NGHIỆM THU: 9/11 mục có bằng chứng · mục thiếu:
- A1, B2, B3, C1, C2, C3, D1, D2 có bằng chứng.
- B1 có, nhưng luồng in sau khi bán QR chưa có ca (lỗi 4), và luồng xác nhận tay chặn nhầm người bán (lỗi 2).
- E1: chưa tới bước (`/soat-bao-mat`, `node tu_chay/cong.js chay`).
- E2: chưa tới bước (thử tay của chủ quán).

CHƯA SOÁT ĐƯỢC:
- Mình đã dựng kịch bản S1–S5 chạy thật (/tmp/claude-0/s/956360064362/scratchpad/thu_soat3.js): QR nhân viên → in; App + quản lý xác nhận tay; quầy QR + quản lý xác nhận tay; kết quả POST /orders; phiên tiền mặt do người khác chốt. Người gác chặn không cho chạy vì file chứa chữ JWT_SECRET chép từ bài gốc. Vì vậy lỗi 1, 2, 3 kết luận theo đọc code tại các dòng đã dẫn, chưa có HTTP thật.
- `node tu_chay/cong.js chay`. `npm test` chỉ chạy qua `--day-du`. thu_HOPDONG_KH / thu_KHNAP1 / thu_NDAPI1 / thu_DOISOAT1 không chạy lại.
- Chỉ chạy lại 14/51 đột biến (10 đột biến vòng 2 + VS-DAU-KY, BV-KM-CAN-KHACH, VS-CHE-MA, VS-SDT-THAN, BV-IN-NGU-CANH, tất cả BẮT).
- Giao diện chỉ đọc JSX, không chạy. Chưa đo trên Turso.

BÀI HỌC:
- KHOÁ: bí mật mang tiền phải có ĐÚNG MỘT cửa ra. Grep mọi chỗ trả biến chứa bí mật (ở đây là `theGift` trong kết quả đơn), không chỉ grep route đọc bảng. Thêm bài thử phủ định: "kết quả POST /orders, /chot, /xac-nhan-tay KHÔNG chứa mã".
- NGUYÊN TẮC: quyền theo "người bán" phải lấy đúng người bán. Khi đơn có thể do người khác chốt (xác nhận tay, chốt phiên, webhook), liệt kê mọi đường ghi `created_by` trước khi dựa vào nó (K4 — thêm cờ hay khoá phải rà mọi đường ghi).
- NGUYÊN TẮC: mỗi lời hứa "chủ quán + PIN làm được X" phải có lối trên màn cho đúng trạng thái đó (ở đây lan_in = 0), kèm một ca "phải KHÔNG bị chặn".
```

## Câu hỏi — DỪNG sau 3 vòng soát (LUAT §6.5: lỗi cuối còn NẶNG — bảo mật / tiền → không làm vòng 4, hỏi chủ quán)
- Q-S4 · Mã gift card đầy đủ còn lộ ở KẾT QUẢ TẠO ĐƠN (`server/routes/orders.js:1453` `gift_card: theGift`) — ra ở `POST /orders`, chốt phiên, và "xác nhận
  tay" chuyển khoản (`server/routes/thanh-toan.js:140`). Quản lý có quyền xác nhận tay một phiên QR của ĐƠN APP mua gift (còn trong hạn) sẽ thấy mã đầy đủ
  của thẻ thuộc khách App, và vì đơn ghi người tạo = quản lý nên còn in được lần đầu. Màn quầy KHÔNG dùng trường này (chỉ dùng cờ `don.gift`), App KH cũng
  không (hợp đồng v33 không có `gift_card` trong kết quả đơn — `HOP_DONG_API_KH.md:724`).
  Đề xuất (vòng sửa 4, mình làm khi bạn duyệt):
  1. Bỏ mã khỏi kết quả tạo đơn — kết quả chỉ báo "có N thẻ"; mã đầy đủ CHỈ ra ở cửa in (`POST /gift-card/in`). Sửa 2 ca bài thử đang đòi mã trong kết quả
     (`thu_QUATANG1.js:207`, `:217`) + thêm ca phủ định "kết quả /orders, /chot, /xac-nhan-tay KHÔNG chứa mã".
  2. "Người bán" lấy đúng người bán: đơn có phiên thanh toán → người TẠO PHIÊN (`pos_phien_thanh_toan.nguoi_tao`), không phải người xác nhận tay; đơn App
     (`pos_don_app`) → không nhân viên nào in lần đầu, chỉ chủ quán + PIN. (Sửa luôn lỗi 2: nhân viên bán QR mà quản lý xác nhận tay vẫn in được.)
  3. Màn: chủ quán có nút "In (PIN)" cho cả thẻ chưa in lần nào mà mình không bán (lỗi 3); nhân viên chỉ thấy "In phiếu" ở thẻ đã có thể in. Thêm ca
     "nhân viên bán QR → webhook → in lần đầu → 200" (lỗi 4).
  Bạn chỉ cần trả lời: "duyệt vòng sửa 4 Q-S4" (hoặc nêu chỗ muốn khác). Kèm trả lời Q-S1, Q-S2 (bản viết lại), Q-S3 ở trên nếu tiện.

## Tình trạng khi dừng
- Đã xong: máy chủ + giao diện M1–M5, mã lỗi + nhập lại + link QR theo thư App KH. Bài thử QUA-TANG-1 108/108 (gốc 6 · 76 · 82), đột biến 51/51,
  `npm test -- --day-du` PASS 169 · FAIL 0 · CẢNH BÁO 1, thu_DOISOAT1 135/0, thu_HOPDONG_KH 156/0, thu_KHNAP1 66/0, thu_NDAPI1 90/0.
- CHƯA làm (vì dừng theo luật): `/soat-bao-mat` (bước 8b — chưa chạy, CHƯA có dòng kết luận soát bảo mật), `node tu_chay/cong.js chay`, báo cáo 7 mục,
  Bài học, dòng HEAD ĐÃ KIỂM — làm sau vòng sửa 4.
- CHƯA KIỂM bằng máy: nhãn Đơn App (`co_gift`), nhãn sổ ví "Gift card", ẩn ô nhập mã theo quyền, nút In / In lại trên màn — chỉ đọc JSX; chưa chụp màn hình
  thật (người gác chặn biến bí mật cần để chạy máy chủ đầy đủ); chưa đo trên Turso.

## Đối chiếu bản chụp — vòng sửa 4 (05.12, /lam-viec QUA-TANG-1 tiep)
HEAD = dcba9e28 · FETCH_HEAD = dcba9e28 (bằng nhau, không kéo)
- dcba9e28 PHIEU: QUA-TANG-1 — chat ban 46: duyet vong sua 4 Q-S4, tra loi Q-S1..Q-S3, MAU DA DUYET
- 59066b0a QUA-TANG-1: trang thai — soat vong 3 (KHONG DAT, loi nang con lai) — dung, cau hoi Q-S4
- 1da81080 QUA-TANG-1: trang thai + bang chung — vong sua 2 (108 ca, dot bien 51/51, Q-S2 viet lai)

## Vòng sửa 4 (chủ quán duyệt Q-S4 — chat bàn 46, commit dcba9e28) — 05.12
Trả lời chủ quán đã ghi ở phiếu: Q-S1 ĐỒNG Ý (Giữ hộ không tách gift card; thẻ chưa nhập là dòng riêng) · Q-S2 GIỮ (luồng "nhân viên xin in lại → chủ quán
duyệt từ xa" = việc sau GIFT-IN-LAI-1, KHÔNG làm ở đây) · Q-S3 GIỮ, không đổi code · backup `/tu-dong` xuất mã: việc sau, KHÔNG sửa ở đây.
| Điểm duyệt | Sửa | Bằng chứng |
|---|---|---|
| 1 · bỏ mã khỏi kết quả `/orders`, chốt phiên, xác nhận tay | `server/routes/orders.js`: `theGift` (danh sách mã) → `soGift` (số thẻ); kết quả đơn trả `so_gift_card: N`, KHÔNG còn `gift_card`. Chốt phiên + xác nhận tay trả nguyên kết quả taoDon (`giuCho.chotPhien` → `thanh-toan.js` `tra`) nên cùng một chỗ vá. Mã đầy đủ chỉ ra ở `POST /gift-card/in` | ca B1 (vòng sửa 4) /orders · B1 khách lẻ (sửa) · M2 (vòng sửa 4) CHỐT PHIÊN · M2 (vòng sửa 4) XÁC NHẬN TAY; đột biến BV-KET-QUA-MA |
| 2 · người bán = người TẠO phiên; đơn App → không ai | `server/utils/giftCard.js`: một đoạn SQL `NGUOI_BAN` — đơn có phiên → `pos_phien_thanh_toan.nguoi_tao`; phiên nối `pos_don_app` → NULL; đơn không phiên → `pos_orders.created_by`. `IN_LAN_DAU` = `lan_in = 0 AND NGUOI_BAN = người gọi` — MỘT vị từ dùng cho cả quyền in (`ghiLanIn`) lẫn cờ màn (`docThe` → `in_lan_dau`) | ca M3 (vòng sửa 4) phiên CK nhân viên TẠO / quản lý XÁC NHẬN TAY · đơn App ×2 · M2 / K5 nhân viên bán QR → webhook → in 200; đột biến BV-NGUOI-TAO-PHIEN, VS-NGUOI-XAC-NHAN, BV-DON-APP |
| 3 · màn: chủ quán "In (PIN)"; nhân viên chỉ thấy nút in được (soát vòng 4: lúc ghi bảng này CHỈ /don có ca — /khach thêm ở "Vòng sửa sau soát vòng 4") | `GET /gift-card/don/:id`, `/khach/:phone` trả `in_lan_dau` theo NGƯỜI XEM (`server/routes/gift-card.js`); `GiftCardKhach.jsx`: "In phiếu" khi `in_lan_dau === 1`; còn lại chỉ chủ quán: "In (PIN)" (chưa in lần nào) / "In lại" — cùng hộp PIN; nút in hàng loạt chỉ thẻ `in_lan_dau` | ca M3 (vòng sửa 4) danh sách báo in_lan_dau · M3 (vòng sửa 4) màn gift card; đột biến VS-CO-IN-LAN-DAU, BV-CO-NGUOI-XEM, VS-NUT-IN |
| chú thích sai (K1, soát vòng 3) | Sửa chú thích `giftCard.js` (ghiLanIn: "đơn App do máy tạo, không nhân viên nào khớp" — sai khi quản lý xác nhận tay), `gift-card.js` (choQuay "mã đầy đủ chỉ ra ở phiếu in" — nay đúng), `GiftCardKhach.jsx` dòng đầu, `orders.js` (`soGift`). Bảng Vòng sửa 2 ở trên còn câu cũ "Đơn App … không nhân viên nào khớp" — SAI, thay bằng dòng này | — |
| K4 — đường song song | grep `gift_card?.[` / `order.gift_card` toàn kho (trừ node_modules, dist): còn `cong_cu/thu_HOPDONG_KH.js` đọc mã từ kết quả đơn → sửa đọc bảng thẻ (bài đỏ khi chạy `npm test` trên HEAD trước khi sửa). Webhook payOS / SePay / Tingee chỉ trả `{ success }`; chốt lặp (`lap_lai`) chỉ trả `{ id, code }`; App nhận qua `donApp.traDon` (danh sách trắng, không có mã). Người gọi `theCuaKhach` của App (`routes/kh/giftCard.js`) không truyền người xem → `in_lan_dau` 0 và không nằm trong danh sách trắng trả App | npm test --day-du |

Bài thử: HEAD 117/117 · bản trước vòng 4 (dcba9e28): 108 đạt · 9 hỏng (8 đỏ thật + 1 đỏ kéo theo — xem bang_chung_do.txt mục 5) · gốc 6/76/82.

### Đột biến thêm vòng 4 — `python3 viec/QUA-TANG-1/dot_bien.py`: ĐỐI CHỨNG 117/117 xanh · 58/58 bị bắt (51 + 7 mới)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| orders.js: kết quả đơn chỉ so_gift_card | BV-KET-QUA-MA | B1 (vòng sửa 4) kết quả POST /orders |
| NGUOI_BAN: người tạo phiên, không phải created_by | BV-NGUOI-TAO-PHIEN | M3 (vòng sửa 4) phiên CK nhân viên TẠO |
| NGUOI_BAN: không lấy người xác nhận tay | VS-NGUOI-XAC-NHAN | M3 (vòng sửa 4) phiên CK nhân viên TẠO |
| NGUOI_BAN: đơn App → NULL | BV-DON-APP | M3 (vòng sửa 4) đơn App: người gọi trùng tên |
| docThe: cờ in_lan_dau theo người xem | VS-CO-IN-LAN-DAU | M3 (vòng sửa 4) danh sách báo in_lan_dau |
| route /don truyền người xem | BV-CO-NGUOI-XEM | M3 (vòng sửa 4) danh sách báo in_lan_dau |
| màn: nút in theo in_lan_dau | VS-NUT-IN | M3 (vòng sửa 4) màn gift card |
- Đổi neo theo câu mới: BV-IN-NGUOI-BAN (`(? = 1 OR ${IN_LAN_DAU})`), VS-IN-LAN-DAU (bỏ `lan_in = 0` trong `IN_LAN_DAU`) — vẫn BẮT đúng ca cũ.
- Kiểm sau vòng 4: `npm test -- --day-du` PASS 169 · FAIL 0 · CẢNH BÁO 1 (cũ) · dist khớp src · thu_DOISOAT1 135/0 · thu_HOPDONG_KH 156/0 · thu_KHNAP1 66/0 ·
  thu_NDAPI1 90/0.
- CHƯA KIỂM bằng máy: nút "In (PIN)" / "In lại" / "In phiếu" trên màn thật (chỉ phép dò mã nguồn JSX + cờ máy chủ); quầy đang mở màn kết thúc cũ (bản build trước) sẽ
  không còn thấy mã trong kết quả — màn kết thúc đã đọc qua GET /gift-card/don từ trước, không đổi.
- Thử tay cho chủ quán (điện thoại): (1) đăng nhập NHÂN VIÊN, bán 1 gift card tiền mặt → màn kết thúc có "In phiếu", bấm in được; (2) đăng nhập CHỦ QUÁN, mở Lịch sử
  đơn của đơn vừa rồi → thấy "In lại" (đã in), gõ PIN → tờ "IN LẠI · LẦN 2"; đơn gift nhân viên bán mà CHƯA in → thấy "In (PIN)"; (3) đăng nhập NHÂN VIÊN, mở đơn gift do người khác bán → KHÔNG có nút in.

## Soát độc lập — vòng 4 (sau vòng sửa 4, 05.12) — báo cáo agent chép nguyên văn
Tóm tắt dễ hiểu: Mình soát vòng sửa 4 và cả nhánh. Code vòng 4 làm đúng 3 điểm chủ quán duyệt, mình không thấy lỗi nặng nào (không lộ tiền, không lộ mã). Có 2 lỗi nhẹ về bài thử. Nhánh vẫn KHÔNG ĐẠT vì nghiệm thu E1 chưa đủ: chưa chạy `/soat-bao-mat` và chưa chạy `node tu_chay/cong.js chay`. E2 là phần chủ quán thử tay.

```
KHÔNG ĐẠT  (lý do: nghiệm thu E1 thiếu bước bắt buộc; lỗi code tìm được đều NHẸ)

LỖI TÌM ĐƯỢC:
1. server/routes/gift-card.js:91 (`G.theCuaKhach(sdt, req.user.username)`) — K3/K4 · NHẸ.
   Cờ `in_lan_dau` của hồ sơ khách không có ca thử nào khoá. Đột biến BV-CO-NGUOI-XEM chỉ phủ đường /don (dot_bien.py, dòng BV-CO-NGUOI-XEM).
   Mình đã chạy thử: bỏ đối số `req.user.username` ở dòng 91 (bản sao /tmp/claude-0/s/956360064362/scratchpad/dbk, chạy `node cong_cu/thu_QUATANG1.js --may-chu …/dbk/server`).
   Kết quả: không ca M3 / D2 nào đỏ. Chỉ 2 ca M5 đỏ, do bản sao thiếu client/node_modules, không liên quan đột biến.
   Hậu quả: nhân viên bán thẻ có SĐT, mở hồ sơ khách thì mất nút "In phiếu", mà không bài thử nào báo.
   Máy chủ vẫn chặn đúng ở ghiLanIn, nên không lộ mã → NHẸ.
   Ca duy nhất đọc /khach (thu_QUATANG1.js:593-596) không kiểm `in_lan_dau`.
   Cần: 1 ca `in_lan_dau` qua GET /pos/gift-card/khach (người bán → 1, người khác → 0) và 1 đột biến BV-CO-NGUOI-XEM-KHACH.
   trang_thai.md (bảng vòng 4, điểm 3) ghi "/don/:id, /khach/:phone trả in_lan_dau theo NGƯỜI XEM" như đã có bằng chứng. Thật ra chỉ /don có ca → K1 nhẹ.
2. cong_cu/thu_QUATANG1.js:742-745 (ca "M3 (vòng sửa 4) màn gift card") — K3 · NHẸ.
   Ca này chỉ dò chuỗi trong JSX bằng regex `[^\n]*` trên một dòng. Một dòng chú thích chứa đúng mẫu đó (marker suông) cũng làm ca xanh, dù nút thật vẽ sai.
   Điều này trái với bổ sung K3 11.11 trong KHUON_LOI.md: bài thử một thành phần giao diện phải khoá nhánh vẽ, không chỉ dò chuỗi.
   Đột biến VS-NUT-IN bắt được, nhưng chỉ vì nó đổi đúng chuỗi được dò.

NGHI NGỜ:
- K5, phiên tiền mặt do người khác chốt: nhân viên A tạo phiên, nhân viên B gọi `/phien/:id/chot` (thanh-toan.js:101-112 không kiểm người tạo).
  Theo NGUOI_BAN (giftCard.js:190-191), người bán là A, nên B ở màn kết thúc không có nút in.
  Với khách lẻ, màn vẫn hiện "Khách lẻ: phải in phiếu — mã chỉ có trên tờ này" (GiftCardKhach.jsx khachLe) mà không có nút nào → phải gọi chủ quán + PIN.
  Đúng quyết định Q-S4(2), không chặn oan theo luật, nhưng câu chữ trên màn hứa điều nhân viên không làm được. Chưa có ca cho luồng này.
- Đơn App có cửa sổ hiếm: donApp.js:388-392 tạo phiên với người tạo 'app_kh' rồi mới gắn `pos_don_app.phien_id`. Nếu UPDATE hỏng, finally xoá dòng pos_don_app (dòng 410-411).
  Nếu sau đó tiền về muộn và quản lý xác nhận tay theo kiểu phiên quầy, NGUOI_BAN = 'app_kh'.
  Vẫn an toàn (không nhân viên nào khớp, trừ khi có tài khoản tên 'app_kh'). Chỉ ghi lại, không phải lỗi.
- NGUOI_BAN (giftCard.js:190-192) là câu con tương quan, tham chiếu `pos_gift_card.order_id` không bí danh, dùng trong cả UPDATE (ghiLanIn :209-211) và SELECT (docThe :195-196).
  Chạy đúng trên SQLite cục bộ (117/0). Trên Turso chưa đo.

KIỂM THEO MỤC:
1. K3 — bài thử có giá trị không: mình chạy lại HEAD → 117/0.
   bang_chung_do.txt mục 5 ghi bản trước vòng 4 là 108/9, đỏ ở 8 ca thật + 1 ca đỏ kéo theo (đã nói rõ, không đếm). Mình không chạy lại bản truoc_v4.
   Các ca kiểm sự VẮNG MẶT của mẫu nguy hiểm: `!('gift_card' in order)` và `!coMa(j, ds)` (thu_QUATANG1.js:210-211, 220-221, 657-658, 662-663, 673-675) dò chuỗi mã thật trong toàn bộ JSON → marker suông không làm xanh được.
   Ngoại lệ: lỗi 1 và lỗi 2 ở trên.
2. K4 — đường song song:
   - Đường trả mã: kết quả taoDon chỉ còn `so_gift_card` (orders.js:1079, 1214, 1453). Chốt phiên và xác nhận tay trả nguyên kết quả taoDon qua giuCho.chotPhien (giuCho.js:171-198 → thanh-toan.js:112, 141). Chốt lặp chỉ trả {id, code} (giuCho.js:160). Webhook chỉ trả {success} (thanh-toan.js:256).
   - Mọi chỗ đọc pos_gift_card ngoài giftCard.js: chỉ có backup.js:79/203. Backup `/tu-dong` xuất mã thô là việc chủ quán đã cho làm sau.
   - App: routes/kh/giftCard.js:23-25 trả theo danh sách trắng, không có `in_lan_dau`.
   - Lời gọi theCuaKhach / theCuaDon / ghiLanIn: 4 chỗ (gift-card.js:91, 98, 117; kh/giftCard.js:23) — đều đúng. Chỗ :91 chưa có ca (lỗi 1).
   - Client: không còn chỗ nào đọc order.gift_card (grep client/src). ManKetThuc.jsx:53 dùng cờ `don.gift`.
   - thu_HOPDONG_KH.js:356-359 đã chuyển sang đọc bảng thẻ.
3. K5 — luồng hợp lệ:
   - Bán tiền mặt thẳng, không phiên → created_by = req.user.username (orders.js:1157) ✓
   - Phiên QR + webhook → người tạo phiên, có ca 200 (thu_QUATANG1.js:645-651) ✓
   - Phiên CK, quản lý xác nhận tay → nhân viên tạo phiên in được ✓ (ca :668-671)
   - Chủ quán tự bán → in_lan_dau 1, không cần PIN ✓
   - Đơn App → chỉ chủ quán + PIN ✓
   - Khách lẻ (ca :640-643) ✓
   - Dữ liệu cũ: không có (tính năng mới, chưa lên main).
   - Phiên tiền mặt người khác chốt: xem NGHI NGỜ.
4. K1 — khẳng định: chú thích mới ở giftCard.js:186-189 đúng ("họ là created_by" khớp giuCho.js:172). Câu sai: trang_thai.md bảng vòng 4 điểm 3 (lỗi 1).
5. Đường tiền: giá vẫn do máy chủ tra (orders.js:625-642, menhGiaBan). Vòng 4 không thêm trường tiền nào lấy từ client.
6. P1 — client/dist: index.html trỏ index-Bzj8cbfn.js; bundle có `in_lan_dau===1&&…button` và `in_lan_dau!==1&&x&&…` khớp GiftCardKhach.jsx:87-88.
   Lần chạy `--day-du` của mình chưa xong khi nộp báo cáo, nên phần so băm dựa vào kết quả máy báo (PASS 169), mình chưa tự xác nhận.
8. Đơn giản: một vị từ IN_LAN_DAU dùng chung cho quyền in và cờ màn — gọn, đúng "một quy tắc một chỗ". Không thấy phần thừa. Đối soát gift card đã có (giftCard.soLieu, DoiSoat.jsx:239-249).

NGHIỆM THU: 9/11 mục có bằng chứng · mục thiếu:
- E1: chưa có kết quả `/soat-bao-mat` và `node tu_chay/cong.js chay` trong trang_thai.md (grep: chỉ có dòng ghi "chưa làm", :381-382). `/ra-soat` là bản soát này.
- E2: thử tay của chủ quán (máy không làm được; trang_thai.md đã ghi 3 thao tác).
- A1, B1, B2, B3, C1, C2, C3, D1, D2 có bằng chứng theo các vòng trước + 117 ca.

CHƯA SOÁT ĐƯỢC:
- `node kiem_tra_truoc_khi_giao.js --day-du`: lần chạy của mình chưa xong khi nộp (quá 400 giây).
- Không chạy lại dot_bien.py (58/58 là số máy báo) và không chạy lại bản truoc_v4 (108/9 là số máy báo).
- Không chạy giao diện thật. Chưa chạy trên Turso.
- Chưa đọc lại toàn bộ diff các vòng 1–3; vòng này tập trung vào thay đổi vòng 4 và những chỗ nó chạm tới.

BÀI HỌC:
- KHOÁ: thêm một cờ / tham số "theo người xem" cho N route thì cần N ca + N đột biến, mỗi route một cặp. Ở đây /don có, /khach không (K4 + K3).
- NGUYÊN TẮC: bài thử nút trên màn dò chuỗi JSX bằng regex một dòng thì marker suông (chú thích) qua được. Phải dựng thành phần và kiểm nhánh vẽ, hoặc bỏ chú thích trước khi dò.
- NGUYÊN TẮC: câu chữ trên màn (vd "phải in phiếu") phải đi cùng quyền thật của người đang xem. Quyền đổi thì grep lại mọi câu hứa trên màn (K4, đổi cách báo).
```

## Vòng sửa sau soát vòng 4 (LUAT §6.5 — lần soát cuối chỉ còn lỗi NHẸ: không tiền / điểm / ví, không lộ mã, không ngoài Phạm vi) — 05.12
| Lỗi soát | Sửa | Bằng chứng |
|---|---|---|
| 1 · NHẸ — cờ `in_lan_dau` của GET /khach không có ca, BV-CO-NGUOI-XEM chỉ phủ /don; bảng vòng 4 điểm 3 nói như đã có bằng chứng (K1) | ca "M3 (soát vòng 4) hồ sơ khách (GET /khach) báo in_lan_dau theo NGƯỜI XEM" (nhân viên tạo phiên 1, quản lý xác nhận tay 0); đột biến BV-CO-NGUOI-XEM-KHACH; sửa câu bảng vòng 4 | đỏ trên truoc_v4 (undefined / undefined); BV-CO-NGUOI-XEM-KHACH BẮT |
| 2 · NHẸ — ca màn gift card dò chuỗi JSX, chú thích chép mẫu (marker suông) làm xanh được | bỏ MỌI chú thích (`/* */`, `//`) khỏi mã nguồn trước khi dò; đột biến VS-NUT-IN-CHU-THICH: nút thật đổi sang `t.lan_in < 1` (né phép cấm `lan_in === 0`) + thêm dòng chú thích chép đúng mẫu cũ — bài cũ (không bỏ chú thích) xanh với đột biến này, bài mới BẮT | VS-NUT-IN-CHU-THICH BẮT. CHƯA KIỂM: vẫn là phép dò mã nguồn, chưa dựng thành phần React để kiểm nhánh vẽ |
| nghi ngờ · phiên tiền mặt A tạo, B chốt → B không có nút in, màn khách lẻ vẫn ghi "phải in phiếu" | KHÔNG sửa — đúng quyết định Q-S4(2) (người bán = người tạo phiên). Ghi Phát hiện bên dưới | — |
| nghi ngờ · NGUOI_BAN là câu con tương quan, chưa đo trên Turso | CHƯA KIỂM (máy không có Turso) | — |

SOÁT LẦN CUỐI: chat soát thay
- Bài thử HEAD 118/118 · bản trước vòng 4: 108 đạt · 10 hỏng · gốc 6/76/82. Đột biến `python3 viec/QUA-TANG-1/dot_bien.py`: 60/60 bị bắt (58 + 2 mới).
- `npm test -- --day-du` PASS 169 · FAIL 0 · CẢNH BÁO 1 (cũ) · dist khớp src.

## Phát hiện (thêm sau soát vòng 4)
- Phiên tiền mặt do nhân viên A tạo mà nhân viên B bấm chốt: B không có nút in (người bán = A, theo Q-S4), nhưng màn kết thúc khách lẻ vẫn ghi "Khách lẻ: phải in phiếu —
  mã chỉ có trên tờ này" (`GiftCardKhach.jsx`, `khachLe`). Muốn đổi câu (vd "Gọi người bán hoặc chủ quán in phiếu") thì việc sau — cần chủ quán chọn câu.

## Soát bảo mật
Bước 2 (subagent tìm lỗ hổng): 0 lỗ hổng → bước 3 (lọc báo nhầm) không cần. Trước lọc 0 · sau lọc 0. Báo cáo chép nguyên văn:

Không tìm thấy lỗ hổng nào đạt ngưỡng tin cậy ≥ 8 (mức Cao / Trung bình) trên nhánh viec/QUA-TANG-1 (so với 7ab8ad29^). Mình chỉ đọc code, không sửa file và không chạy bài thử nào.

**1. Giá và tiền bán thẻ: máy chủ tự tra, không tin số máy khách gửi**
- `server/routes/orders.js` ~619–647: số khách trả và số vào tài khoản lấy từ `giftCard.menhGiaBan(id)`, chỉ lấy mệnh giá đang bật. Số thẻ phải là số nguyên từ 1 đến 10 (~297).
- Đơn gift bị từ chối khi có:
  - ghi nợ, phí ship, mã giảm, voucher (~290–293);
  - trừ ví, kể cả ví mẹ (~301–303, qua `loiTienThat`);
  - quà trong ví (`donKhongDungQua`, `viKhach.js:58`).
- Giảm theo hạng thẻ (~811) và mã / voucher (`khongGiam`, ~697) đều bỏ qua dòng `is_nap_item`. Giảm giờ vàng không khớp vì dòng gift có `sx_product_type` là null.
- Lối thẳng `POST /orders` chỉ nhận tiền mặt (`taoDon`, ~198–216).
- Đơn App đi qua `donApp.js` vào đúng đường bán của quầy; thân đơn chỉ mang mã mệnh giá và số lượng.

**2. Nhập mã vào ví**
- Thẻ được chiếm bằng một câu UPDATE có điều kiện (chưa nhập, chưa huỷ, còn hạn) và kiểm `changes` trước khi cộng ví, tất cả trong một giao dịch (`server/utils/giftCard.js:142–156`).
- Cột `ma` có ràng buộc UNIQUE (`056_gift_card.js:30`).
- Bên App, SĐT lấy từ token (`kh/giftCard.js:438`); hai cửa `/gift-card/da-mua` và `/gift-card/nhap` nằm sau `router.use(xacThucKhach)` (`kh/index.js:227–231`).
- Ở quầy, nhập mã cần quyền `topup_balance` (đúng quyết định c).
- Mã sinh bằng `crypto.randomInt`, 31¹² ≈ 7,9·10¹⁷ khả năng, có giới hạn 5 lần sai cho mỗi cặp (nơi gõ, SĐT) và 20 lần cho mỗi nơi gõ (`gioiHanDangNhap.js`). Không dò được.
- Hàm `nhapLai` chạy trước khi tính lượt thử, nhưng chỉ khớp mã mà chính SĐT đó đã nhập, nên không cho biết gì về mã của người khác.

**3. Lộ mã**
- Màn quầy chỉ thấy mã che giữa (`choQuay`, `routes/gift-card.js` khoảng dòng 27).
- Kết quả tạo đơn chỉ báo số thẻ (`so_gift_card`), không mang mã.
- Mã đầy đủ chỉ ra ở `POST /in`, theo đúng quyết định (b):
  - không có PIN: điều kiện `IN_LAN_DAU` buộc chưa in lần nào và người gọi phải là người bán, so bằng username (phiên dùng `nguoi_tao`, đơn dùng `created_by`; đơn App ra NULL nên không nhân viên nào khớp);
  - có PIN: chỉ chủ quán, qua `kiemPinChuQuan`.
- App chỉ trả mã đầy đủ cho thẻ chưa nhập mà chính khách đó đã mua (`mua_sdt` = SĐT trong token).
- Sổ ví chỉ ghi 4 ký tự cuối của mã.
- Không có `console.log` nào in mã. Lỗi 500 chỉ trả `error` + `code`.

**4. Phân quyền**
- Sửa mệnh giá, sửa cài đặt, huỷ mã: chỉ chủ quán (`role === 'owner'`) và phải qua PIN chủ quán.
- Các bảng gift không khôi phục được từ file sao lưu (`backup.js`, danh sách `BANG_KHONG_KHOI_PHUC`).
- Việc xuất sao lưu kèm mã đầy đủ là quyết định (a) — không tính.

**5. Chèn mã độc**
- Mọi câu SQL đều truyền tham số.
- Phần nội suy SQL chỉ dùng hằng số trong code (`ID_GIFT_TU`, `sqlTrangThai`, `NGUOI_BAN`) hoặc tên cột chọn bằng toán tử ba ngôi.
- Phiếu in dựng bằng chuỗi HTML nhưng tên quán và mã đều qua hàm `thoat()` (`phieuGiftCard.js:26`); phần còn lại là số hoặc chuỗi ngày.
- Các màn React không dùng `dangerouslySetInnerHTML` hay `innerHTML`.

**6. Tiền về muộn**
- `chiTheNap` (`thanh-toan.js:68`) chốt đơn chỉ-gift theo đúng khuôn đơn chỉ-nạp; đơn tạo lại qua `taoDon` nên giá vẫn do máy chủ tra.

**Ghi nhận, không xếp thành lỗ** (độ tin cậy khoảng 3/10): một nhân viên có thể tạo đơn gift trả tiền mặt mà không thu tiền thật, rồi tự nhập mã. Đây là cùng lỗ đã có sẵn với đơn nạp tiền mặt, được che bằng đối soát tiền mặt cuối ca; nhánh này không thêm loại lỗ mới.

SOÁT BẢO MẬT: ĐẠT

## Báo cáo 7 mục (sau vòng sửa 4)
```
VIỆC:        QUA-TANG-1 — Gift card (mệnh giá, bán quầy / App, mã một lần vào ví, in phiếu, huỷ mã, Đối soát, /api/kh v33)
ĐÃ SỬA:      vòng 4 — server/routes/orders.js (theGift → soGift; kết quả đơn `so_gift_card`, không còn mã) ·
             server/utils/giftCard.js (NGUOI_BAN = người tạo phiên / created_by khi không phiên / NULL với đơn App; IN_LAN_DAU dùng chung cho ghiLanIn + docThe → in_lan_dau) ·
             server/routes/gift-card.js (GET /khach, /don truyền người xem) · client/src/components/GiftCardKhach.jsx ("In phiếu" theo in_lan_dau; "In (PIN)" / "In lại" chỉ chủ quán) +
             client/dist build · cong_cu/thu_HOPDONG_KH.js đọc mã ở bảng thẻ. Toàn việc: xem các mục Vòng sửa 1/2/4 và kế hoạch ở trên.
BÀI THỬ:     cong_cu/thu_QUATANG1.js — gốc 6 đạt · 76 hỏng · 82 ca (ĐỎ); trước vòng 4 (dcba9e28) 108 · 10 hỏng (ĐỎ ở 9 ca vòng 4 thật + 1 ca kéo theo);
             HEAD 118/118 (XANH). Đột biến 60/60 bị bắt (đối chứng xanh). thu_HOPDONG_KH gốc 146/1 → HEAD 156/0. npm test --day-du PASS 169 · FAIL 0 · dist khớp src;
             thu_DOISOAT1 135/0 · thu_KHNAP1 66/0 · thu_NDAPI1 90/0.
ĐÃ RÀ K4:    grep "gift_card?.[ | order.gift_card | order?.gift_card" toàn kho (trừ node_modules, dist) → 1 chỗ ngoài bài việc (thu_HOPDONG_KH.js) — đã sửa; đường trả mã:
             taoDon (orders.js) → chốt phiên / xác nhận tay đi qua giuCho.chotPhien (cùng chỗ vá), chốt lặp {id, code}, webhook {success}, App qua donApp.traDon (danh sách trắng);
             lời gọi theCuaKhach / theCuaDon / ghiLanIn: 4 chỗ (gift-card.js ×3, kh/giftCard.js) — mỗi route quầy một ca + một đột biến.
CHƯA KIỂM:   nút In / In (PIN) / In lại trên màn thật (chỉ dò mã nguồn JSX đã bỏ chú thích + cờ máy chủ; chưa dựng thành phần React); câu con NGUOI_BAN trên Turso;
             nhãn Đơn App / sổ ví "Gift card"; ẩn ô nhập theo quyền; chụp màn hình thật (máy không chạy máy chủ đầy đủ); thử tay E2 của chủ quán.
GIT:         (xem dòng git log ở cuối mục này khi commit — HEAD ĐÃ KIỂM ở dòng cuối file)
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 3 · BỎ 3 — chi tiết ở ## Bài học
```
Nghiệm thu — đếm từng mục:
- A1 — mục [A] thu_QUATANG1.js (chỉ chủ quán + PIN, không xoá cứng, hạn mặc định 12 tháng, is_active "0"); đột biến BV-CHU-QUAN, BV-PIN, VS-BAT-CHUOI, VS-HAN-THANG.
- B1 — mục [B] + [T] + [G] (tiền thật, không mã / voucher / điểm / ví, khách lẻ in phiếu; tab Gift card màn Bán hàng); BV-TIEN-THAT-GIFT, BV-DIEM-GIFT, BV-GIU-CHO-GIFT…
- B2 — mục [P] + B2 (App dòng `loai: "gift"`, QR, tiền về muộn); BV-CHI-THE-NAP-GIFT.
- B3 — B3 mã 12 ký tự bảng 31 ký tự; trần KM dưới / bằng / trên + hai đơn cùng lúc; VS-TRAN-KM, BV-TRAN-KM-TX.
- C1 — mục [C] (App + quầy, một lần, hai người cùng nhập, đọc cũ, hết hạn đúng mốc, sai mã, giới hạn SĐT + IP); BV-NHAP-*, VS-NHAP-*, BV-GIOI-HAN-THU.
- C2 — ca "C2 khách tiêu 50.000 tiền gift card … → 5 điểm (tính tay)".
- C3 — mục [H] huỷ chưa nhập (chủ quán + PIN + lý do), không huỷ đã nhập, đơn gift không hoàn; BV-HUY-DA-NHAP, VS-DAI-GIFT.
- D1 — mục [D] phương trình + đầu kỳ + đối chiếu tiền đơn / sổ ví (khop_*); VS-DOI-SOAT-*, VS-DOI-CHIEU-*, VS-KHOP-*.
- D2 — mục [K] + D2 (3 cửa, khách B không thấy mã A, che mã, GET /vi loai gift_card) + thu_HOPDONG_KH v33 156/0.
- E1 — bài đỏ trên gốc (bang_chung_do.txt), đột biến 60/60 + đối chứng, npm test + --day-du xanh, /ra-soat (4 vòng + chat soát thay vòng cuối theo §6.5), /soat-bao-mat ĐẠT,
  cong.js chay — dòng kết quả ngay dưới.
- E2 — thử tay chủ quán: CHƯA (máy không làm được). 3 thao tác ở mục Vòng sửa 4.

## Bài học
1. KHOÁ (đã làm, trong Phạm vi) — thêm cờ "theo người xem" cho N route → N ca + N đột biến (soát vòng 4 lỗi 1): ca "M3 (soát vòng 4) hồ sơ khách" + BV-CO-NGUOI-XEM-KHACH,
   đỏ trên truoc_v4.
2. KHOÁ (đã làm, trong Phạm vi) — ca màn dò JSX bỏ chú thích trước khi dò + đột biến VS-NUT-IN-CHU-THICH (marker suông trong chú thích). Đề xuất ngoài Phạm vi: đưa hàm
   "bỏ chú thích rồi dò" thành tiện ích chung trong `cong_cu/` cho mọi bài dò JSX (chat soát duyệt).
3. NGUYÊN TẮC (đề xuất cho `KHUON_LOI.md` K3 — ngoài Phạm vi, máy không sửa) — "Bài thử ĐÒI dữ liệu nhạy cảm có mặt ở một cửa (mã gift trong kết quả đơn) là khoá NGƯỢC chỗ
   lộ. Đã gây: QUA-TANG-1 B1 đòi `order.gift_card[].ma` → soát vòng 3 NẶNG (mã đầy đủ ra ở /orders, chốt phiên, xác nhận tay cho người không được in). Chặn: dữ liệu = tiền chỉ ra
   ở MỘT cửa có quyền; các cửa khác có ca phủ định (không trường, không chuỗi giá trị thật trong toàn JSON)."
4. NGUYÊN TẮC (đề xuất K4, ngoài Phạm vi) — "Quyền 'ai làm được' phải xác định theo NGƯỜI KHỞI TẠO nghiệp vụ, không theo cột 'người ghi' của bản ghi cuối. Đã gây: QUA-TANG-1
   lấy `pos_orders.created_by` làm người bán — đơn xác nhận tay mang tên quản lý, đơn App quản lý xác nhận thì quản lý in được mã. Chặn: liệt kê MỌI đường tạo bản ghi (thẳng,
   phiên + chốt, webhook, xác nhận tay, App) và cột nào giữ người khởi tạo ở từng đường."
5. NGUYÊN TẮC (đề xuất K4, ngoài Phạm vi; từ soát vòng 4) — câu chữ trên màn ("phải in phiếu") phải đi cùng quyền THẬT của người xem; đổi quyền → grep mọi câu hứa trên màn.
6. BỎ — bản sao đỏ / đột biến thiếu `client/node_modules` → 2 ca M5 đỏ do bản sao (lần chạy đầu vòng 4). Đã có cách: nối symlink như các vòng trước; ghi rõ trong bằng chứng.
   (Nếu lặp nữa: đề xuất `cong_cu/ban_sao_goc.py` tự nối `client/node_modules`.)
7. BỎ — thu_HOPDONG_KH đọc mã từ kết quả đơn, bị bỏ sót khi bỏ trường; `npm test` bắt ngay (bộ kiểm chạy bài thật) và K4 hiện có đã dặn "grep khắp nơi" — không cần luật mới.
8. BỎ — người gác chặn 4 lệnh (cd giữa lệnh `B-CD-VITRI`, cú pháp `$'…'` / heredoc + chạy script `B-PHANTICH`, `git add` thư mục `GIT-ADD`): luật đã có, máy viết sai;
   làm lại đúng dạng ngay. Không có bài học mới.

## Cổng chạy (`node tu_chay/cong.js chay . 7ab8ad29^ HEAD viec/QUA-TANG-1`)
Lần 1 (HEAD ce4a995e):
✗ [A11] bài thử `cong_cu/thu_DOISOAT1.js` XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá
✗ [A16] viec/QUA-TANG-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_NDAPI1.js: <N>"
✗ CỔNG ĐỎ (CHẠY) — 2 lý do
Xử lý (LUAT §6.7–6.9, không hỏi): chạy bản GỐC thu_DOISOAT1 trên code mới → ĐỎ (69 câu > trần 68) → bài sửa thường; thêm ca F3 (QUA-TANG-1 D1) đỏ trên gốc;
ghi `SỐ CA` cho thu_DOISOAT1 (136) và thu_NDAPI1 (90) + bằng chứng đỏ trên gốc (bang_chung_do.txt mục 7).
Lần 2 (HEAD 7fbb79b5, cây sạch):
· CẢNH BÁO A16: `cong_cu/thu_HOPDONG_KH.js` chạy trên gốc in 147 ca ≠ 156 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
· CẢNH BÁO A16: `cong_cu/thu_QUATANG1.js` chạy trên gốc in 82 ca ≠ 118 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
✓ CỔNG CHẠY ĐẠT
(Hai cảnh báo: cả hai bài DỪNG SỚM trên gốc vì gốc chưa có bảng / cửa gift card — mục D / K của thu_QUATANG1 sập "no such table: pos_gift_card"; ca v33 của
thu_HOPDONG_KH đỏ sớm — đã ghi ở bang_chung_do.txt mục 1–2.)
- Báo cáo 7 mục ở trên: BÀI THỬ bổ sung thu_DOISOAT1 gốc 135/1 → HEAD 136/0, thu_NDAPI1 gốc 89/1 → HEAD 90/0. GIT: 7fbb79b5 QUA-TANG-1: cong chay lan 1 (A11, A16) …;
  1e50bcdf QUA-TANG-1: thu_DOISOAT1 them ca khoi gift_card ….
- Bài học thêm (BỎ): cổng `chay` lần đầu chỉ chạy ở cuối việc nên A11 / A16 của hai bài cũ sửa từ vòng đầu mới lộ — luật đã có (bước 4 dặn tự xét A11 / A16 trước khi hỏi);
  máy bỏ sót khi sửa hai bài này ở vòng đầu. Không thêm luật mới.

HEAD ĐÃ KIỂM: 7fbb79b5

## Chat bàn 46 soát lần cuối (06.12.2026 00:40)
- Ghép main (sau #150–#154). Xung đột: client/dist (build lại); `server/utils/donApp.js` (gộp import cả hai: gift + quaKhiTru/khaDungVi/quaCuaKhach); `server/utils/viKhach.js`
  (`donKhongDungQua` = gói / thẻ / nạp / **gift card** — báo giá VI-QUA-2 `quaDungDuoc` dùng CÙNG vị từ qua `thanDon` có `gift_card` → đơn gift báo 0 quà, khớp lúc chốt);
  hợp đồng /api/kh: số tạm v33 → **v35** (sau GIAO-MA-1 v33, VI-QUA-2 v34) — bảng cửa (gộp dòng báo giá cả gift lẫn `qua_chao_mung_dung_duoc`), "Ghi chú v35", mã lỗi, nhật ký;
  thu_HOPDONG_KH.js / thu_QUATANG1.js chỉ đổi số phiên bản mong đợi 33 → 35.
- thu_QUATANG1 118·0 · thu_HOPDONG_KH 156·0 · VIQUA2 34·0 · VIQUA1 60·0 · GIAOMA1 101·0 · DOISOAT1 136·0 · KHNAP1 66·0. `--day-du` PASS 175 · FAIL 1 (thu_NDAPI1 — môi trường máy chat) · CẢNH BÁO 1.
- Q-S1..Q-S4 chủ quán đã trả lời (phiếu dcba9e28). Việc sau: GIFT-IN-LAI-1 → gộp vào VIEC-DUYET-1 (mục "Việc"); backup `/tu-dong` xuất kèm mã gift; câu màn khách lẻ "phải in phiếu".
HEAD ĐÃ KIỂM: 493a01a8
