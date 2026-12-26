# DONVI-1b — Đổi hộ ở quầy như sang phần mềm khác: tông màu, dải tên, chờ giỏ trống, két chờ đếm, dòng hộ trên bill, mọi báo cáo chỉ hộ đang bán, tab Thuế

<!-- Chat POS bàn 52 soạn 25.12.2026. Chủ quán chốt qua demo ảnh thật 24–25.12 (trang "Đổi hộ kinh doanh" + "Đổi hộ bản 2"):
     25.12 08:19 ("kho chuyển hộ thì giống như sang hệ thống mới hoàn toàn… cái nào chung thì vẫn chung… theme Sami hồng pastel… cài đặt riêng phải có pin"),
     25.12 13:21 (App/web/sàn giữ một hộ; tên quán + logo luôn là Tứ Quý Đường; doanh thu thuế), 25.12 13:41 (HO2: H1 được + lịch đổi, chờ đơn dở, két chờ đếm;
     H2 công tắc mặc định tắt, đổi hộ tự đổi thông tin, công tắc trong PIN chủ quán; H3 đồng ý, báo cáo hộ nào chỉ hộ đó, tổng hợp ở Chi Mai, "nhìn vào POS thấy là
     một phần mềm độc lập"; H4 đồng ý cả, bù trừ làm ở Chi Mai, nguyên liệu không quan trọng; Q1 hồng được + muốn thử tông xanh ngọc phỉ thuý).
     Việc TIỀN (két, báo cáo doanh thu, hộ của đơn) → **CHỜ DUYỆT KẾ HOẠCH**. Model: **Opus**. Lần chạy đầu: đọc + `ke_hoach.md` rồi DỪNG. -->

## Có sẵn — đọc trước, dùng lại, KHÔNG làm bản thứ hai (LUAT §9.2)
- DONVI-1a (main): `server/ho/` (`tinh.js` lịch khung giờ nửa mở + đổi tay, `duLieu.js` `hoLuc(q, now)`, `duong.js` `/api/pos/ho`), bảng `pos_ho_kd`
  (bước 099), `ho_id` ở `pos_orders` / `pos_phien_thanh_toan` / `pos_balance_transactions` (NULL = hộ 1). Lịch tự đổi hộ ĐÃ CÓ — việc này nâng cấp, không viết lại.
- DOC-BAO-CAO-1 (chưa gộp — chat gộp trước khi việc này viết code): khung màn **Cài đặt riêng** (PIN chủ quán mỗi lần vào). Thẻ của việc này gắn vào CÙNG khung.
- Két nhập tay của Đối soát (`server/utils/doiSoat.js`, `TRAN_KET`), công thức tiền mặt một chỗ `cauDongTienSo` (SUA-TIEN-1) — két theo hộ dùng lại, không chép công thức.
- Bill: `server/routes/hoaDon.js` + `client/src/utils/hoaDon.js` (khối "Đầu hoá đơn"). Tông màu: biến CSS `--primary`, `--do`….

## Chủ quán đã chốt (LUẬT — không hỏi lại)
1. **Chỉ đổi hộ ở quầy POS.** App KH, chân trang web, kênh sàn LUÔN tính cho một hộ cố định (mặc định hộ 1 Tứ Quý Đường; chọn trong Cài đặt riêng, PIN).
   Đơn App / web / sàn không đổi theo quầy. Khách không cần biết có đổi hộ.
2. **Tên quán "Tứ Quý Đường" + logo luôn giữ** ở đầu màn và đầu bill, mọi hộ.
3. **Tông màu theo hộ** + **dải trên cùng mọi màn quầy** ghi rõ tên hộ, KHÔNG có chữ "Đang bán:" — vd **"HỘ KINH DOANH SAMI 15"**, **"HỘ KINH DOANH TỨ QUÝ ĐƯỜNG"** (chủ quán 25.12 17:12). Mỗi hộ chọn tông từ danh sách có sẵn (hằng số có tên, một chỗ):
   **Đỏ son** (hiện nay, hộ 1) · **Hồng pastel** (Sami 15 — `--primary #b84a76`, nền thanh bên #d5809f→#b65d86) · **Xanh ngọc phỉ thuý** (`--primary #0a7d55`,
   nền thanh bên #1f9468→#065a3c). · **Xanh thiên thanh** (chủ quán gửi ảnh mẫu 25.12 17:12: `--primary #2a6fb6`, nhạt #4c9fe1, đậm #1a4a7c, nền nhạt #e4f0fb;
   thanh bên #4c9fe1→#2f7cc6→#1f5f9e, góc trên ửng hồng #f3c9d4; dải tên nền xanh, viền dưới vàng #e3c27a, hai bên hoa ✿ hồng #f6c9d6). Màu chủ quán chọn cho Sami: chờ. Đổi hộ → đổi hết: **mọi màu trên màn quầy lấy theo tông của hộ, không còn chỗ nào cứng màu đỏ / cam** (chủ quán 25.12 17:16 "cảm giác màu sắc đồng bộ"). Chỗ đã soi thấy còn cứng (màn Bán hàng): thanh "Xem giỏ" `.bh-nut` (gradient + bóng đỏ), vòng nút giữa `.bottom-nav-giua .tron` (viền cam, bóng đỏ), bóng `.bh-tab.bh-chon` / `.bh-mon`, chữ "Còn …" `.bh-nhan-ton` (nâu), nền ô món chưa ảnh `.bh-hinh` / `.bh-anh` (be — chỉ khi chưa có ảnh), chip kênh đang chọn `.bh-chip` (xám, style dòng), nhãn món `.bh-chip-nhan` (màu cài ở Nhãn món — đề xuất theo tông hộ). Kế hoạch quét MỌI màn quầy tìm màu cứng còn lại (không chỉ Bán hàng) và đưa về biến tông; mỗi tông có bộ biến đủ (chính, nhạt, đậm, nền nhạt, viền, nhấn, bóng). **Chữ trên nền màu tông KHÔNG dùng đen** (chủ quán 25.12 17:24): nút nền tông → chữ trắng; nút phụ nền trắng → chữ màu đậm của tông; nút tắt (vd "Trừ tài khoản" chưa chọn khách) vẫn đọc được; chữ thường dùng màu than của tông thay đen. Cẩn thận lớp dùng chung: `.bh-nut` có ở cả thanh "Xem giỏ" (`.bh-thanh-gio`) lẫn mọi nút giỏ (`.bh-to`, `.bh-phu`, `.bh-xanh` "Đã nhận tiền") — đổi màu thanh giỏ không được lan sang nút giỏ. Có bài thử tương phản (chữ / nền ≥ 4,5 : 1) cho các nút chính ở mỗi tông. Bản thử chủ quán xem: tông xanh thiên thanh đồng bộ — nhấn hồng hoa #fde3ea/#a33a62, vòng vàng mây #e3c27a. Tem ly, màn khách giữ như cũ.
4. **Đổi hộ cài được**: (a) **Đổi hộ ngay** (đã có `POST /ho/doi-tay` — giữ PIN); (b) **lịch** (đã có khung giờ hằng ngày). Tới giờ đổi:
   **quầy đang có giỏ dở thì hệ thống TỰ CHỜ, giỏ in xong / trống thì đổi luôn**. Đơn nào cũng chỉ thuộc MỘT hộ. Bill in trước lúc đổi (kể cả chưa thu) vẫn thuộc hộ cũ.
   Kế hoạch nêu cách làm chắc nhất phía MÁY CHỦ (máy chủ quyết hộ, không tin giờ màn hình gửi), trần chờ (đề xuất 15 phút rồi nhắc), và nhiều máy quầy cùng lúc.
5. **Két khi đổi hộ — KHÔNG bắt dừng bán để đếm.** Lúc đổi, máy tự chốt số két hộ cũ theo số máy tính (tiền mặt hiện hữu), trạng thái **"Chờ đếm"**; nhân viên đếm
   khi rảnh, nhập số → hiện chênh. Mở két hộ mới (tiền đầu ca nhập được, mặc định 0). Hiện ở Đối soát của từng hộ. (Chat đề xuất chủ quán dùng **2 khay két rời** —
   đổi hộ thì rút khay — phần mềm như nhau.)
6. **Dòng thông tin hộ trên bill**: một dòng nhỏ dưới tên quán "tên hộ · MST · địa chỉ" của hộ đang bán, tự đổi theo hộ. **Công tắc bật/tắt trong Cài đặt riêng (PIN)**,
   **mặc định TẮT**. Lấy từ dữ liệu hộ, không gõ lại. Đây là đổi thiết kế bill đã chốt (CLAUDE.md §9) — chủ quán đã duyệt qua demo: sửa `ban_mau_pos` trước,
   `bash ban_mau_pos/chay_thu.sh` số phép không giảm, rồi mới sửa mã thật.
7. **"Nhìn vào POS là một phần mềm độc lập"**: mọi báo cáo (Hàng ngày, Chiết khấu, Gói SP, Đối soát, Sổ sách, Kênh bán, Sản phẩm), Lịch sử đơn, két **chỉ hiện dữ
   liệu của hộ đang bán**; không chọn / không thấy hộ kia. Tổng hợp chung + bù trừ giữa hộ ở app Chi Mai (qua cửa DOC-BAO-CAO-1). Báo cáo ngày có đổi hộ giữa ngày
   → mỗi hộ thấy phần của mình. Hoàn / huỷ bill của hộ khác: kế hoạch đề xuất cách đơn giản, an toàn (chat đề xuất: phải đổi về hộ đó mới hoàn — đơn giản, độc lập).
8. **Luật doanh thu "ở hộ bán món"**: bill in lúc hộ nào bán là doanh thu hộ đó, trả cách nào cũng tính (tiền mặt, CK, ví, sàn); hoàn trừ vào hộ của bill gốc.
   Tiền nạp ví = **tiền nhận trước**, ghi ở hộ nhận tiền, KHÔNG phải doanh thu. Gói trả trước, thẻ quà: như ví. Thẻ hạng Vàng: doanh thu hộ bán thẻ lúc bán.
   Tiền thối khách để lại, làm tròn, phí ship: theo hộ của bill. Điểm đổi quà = giảm giá trên bill, không bù trừ. **POS chỉ GHI ĐÚNG HỘ; không tính bù trừ.**
   Kế hoạch rà dữ liệu hiện có xem chỗ nào CHƯA gắn được hộ đúng theo luật này (gói, thẻ quà, hoàn tiền, thu bill chưa thu sau khi đổi) và nêu cách gắn.
9. **Báo cáo › tab "Thuế"** (hộ đang bán): Doanh thu tính thuế tháng (chia theo cách trả, trừ hoàn) · Luỹ kế năm so với ngưỡng (hằng số có tên, hôm nay 1 tỷ —
   NĐ 141/2026) có thanh đo, nhắc khi ≥ 80 % · Tiền nhận trước (nạp ví trong tháng, số dư ví cuối tháng) · ô Hoá đơn điện tử (chưa dùng — chỗ gắn cho HDDT-SAN-1)
   · nút **Xuất sổ doanh thu (Excel)**. KHÔNG có ô bù trừ (ở Chi Mai). Mọi số từ hàm chung đang có (một quy tắc — một hàm), cùng số với Báo cáo / Đối soát.
10. Thẻ **"Hộ kinh doanh"** trong Cài đặt riêng: hộ đang bán · Đổi hộ ngay · lịch đổi · hộ cố định cho đơn online · danh sách hộ (sửa / thêm — đường DONVI-1a)
    · tông màu từng hộ · công tắc dòng thông tin hộ trên bill. Nhật ký hoạt động ghi mỗi lần đổi (ai / tự theo lịch, lúc, số két chốt).

## Nghiệm thu
- Bài thử đỏ trên gốc → xanh. Ca K5 "phải KHÔNG đổi": quán MỘT hộ (chưa thêm hộ 2) chạy y như trước — không dải, không tab lạ, báo cáo đúng số cũ, bill y cũ.
- Đổi hộ chờ giỏ: ca giỏ dở lúc tới giờ → đơn in sau đó vẫn hộ cũ, rồi đổi; ca trần chờ; ca hai máy quầy. Mỗi đơn đúng một `ho_id`, máy chủ quyết.
- Két: đổi hộ không đòi đếm; "Chờ đếm" có số máy tính; nhập số đếm → chênh đúng; hai hộ không lẫn tiền mặt (đối chứng `cauDongTienSo` từng hộ cộng lại = toàn quán).
- Báo cáo / Lịch sử đơn / Đối soát lọc đúng hộ đang bán (ca: hộ B không thấy đơn hộ A, đổi về A thấy lại). Tab Thuế khớp Báo cáo cùng kỳ (cùng hàm). Ngưỡng ±1 đồng.
- Bill: công tắc tắt → bill y cũ (so bằng); bật → đúng dòng của hộ đang bán; đổi hộ → dòng đổi. `ban_mau_pos/chay_thu.sh` không giảm phép.
- Ảnh màn thật 390 + 1024 (Bán hàng 3 tông, dải tên, Cài đặt riêng › Hộ kinh doanh, popup/khung chờ đổi, Đối soát két chờ đếm, tab Thuế, bill bật dòng hộ) vào
  `viec/DONVI-1b/anh/`, mục `## Ảnh để chủ quán chốt` trong `trang_thai.md`.

## Phạm vi
- viec/DONVI-1b/**
- server/**
- client/src/**
- client/dist/**
- ban_mau_pos/**
- cong_cu/thu_*.js
- cong_cu/khop/bang_noi.js
- kiem_tra_truoc_khi_giao.js

## Việc song song
- DOC-BAO-CAO-1 (khung Cài đặt riêng, cửa Chi Mai — chat gộp TRƯỚC), TIEN-THUA-2 (tiền thối, báo cáo ngày), NHAT-KY-1, OTP-QUAY-2, QUYEN-THEM-2, KH-THEM-TT-1 đang mở.
  Bước nâng cấp CSDL: số tạm 120+ (chat đổi khi gộp nếu trùng). HDDT-SAN-1 làm SAU việc này (gắn vào ô Hoá đơn điện tử của tab Thuế).

## Ngân sách
Kế hoạch tự ước lượng; > ~700 dòng code thì đề xuất tách (vd 1b quầy: tông, dải, Cài đặt riêng, chờ giỏ, két chờ đếm, bill · 1c báo cáo lọc hộ + tab Thuế).

## Đổi cấu trúc DB
có thể (két chờ đếm theo hộ, tông màu hộ, công tắc dòng bill, hộ cố định online). Bước `server/nang_cap/NNN_*.js`, chỉ THÊM.

## Thư viện mới
không (Excel: dùng cách xuất đã có trong kho nếu có; không thì CSV mở được bằng Excel — ghi trong kế hoạch)

## Soát bảo mật
có (PIN, quyền đổi hộ, lọc dữ liệu theo hộ)

## Cấm
- Không tính bù trừ giữa hộ ở POS. Không đổi `/api/kh` (đơn App luôn hộ cố định — nếu cần đổi hợp đồng thì dừng hỏi). Không đổi số tiền / công thức tiền đang có
  (chỉ thêm điều kiện lọc hộ). Chỉ push `git push -u origin viec/DONVI-1b`. Không đụng `main`, không merge, không tạo PR.


## Chủ quán duyệt kế hoạch — 25.12.2026 20:54 (THẮNG các mục trên + ke_hoach.md khi lệch)
Nguyên văn "DV": "1. Ok bạn cứ chọn phương án an toàn / 2. Thường thì giỏ sẽ không bị dở lâu, nếu giỏ hết thì tự chuyển còn không thì hiện dải nhắc như bạn nói / 3. Ok / 4. Ok / 5. Ok /
6. Hoặc trường hợp này đặc biệt riêng huỷ hoàn thì có tuỳ chỉnh chọn hộ để thao tác cho dễ, cần phê duyệt (thêm phần này vào phân quyền) / 7. Vì tất cả các đơn đều báo về app để xuất hoá
đơn nên đúng hộ đang hoạt động / 8. Ok / 9. Sẽ chạy 2 hộ luôn / 10. Sẽ quy định số bắt đầu / 11. Ok / 12. Kiểm tra yêu cầu về nội dung hoá đơn để làm theo / 13. Sắc độ còn lại nào demo luôn
cho dễ quyết". "MAU: Sami xanh thiên thanh".
- **Q1–Q5, Q8, Q11: đồng ý đúng đề xuất** (chia 1b / 1c; giỏ trống là tự đổi, quá 15 phút hiện dải nhắc; đổi ngay không chờ; 2 khay két; bill cũ thu sau vẫn tính hộ cũ; cảnh báo / huỷ
  giữ đỏ; in lại theo hộ của đơn).
- **Q6 — ĐỔI: KHÔNG chặn cứng.** Huỷ / hoàn / đền đơn của hộ KHÁC làm được mà không phải đổi hộ cả quầy, nhưng **phải có phê duyệt**:
  - Thêm MỘT quyền trao được vào `QUYEN_THEM` (`server/utils/quyenThem.js`): `qt_don_ho_khac` — "Huỷ / hoàn / đền đơn của hộ kinh doanh khác", `tien: true`. Chủ quán luôn có.
  - Người có quyền: hộp huỷ / hoàn / đền ghi rõ "Đơn của HỘ KINH DOANH …", người đó xác nhận đúng hộ rồi gõ PIN (chủ quán: PIN chủ quán; quản lý được trao: PIN duyệt). Người không có quyền: gửi
    xin duyệt ĐÍCH DANH một người có quyền, dùng đường xin huỷ / xin hoàn đang có ở mục Việc — không viết đường duyệt thứ hai.
  - `kiemHoDon` vẫn là MỘT cổng ở máy chủ: thiếu quyền / thiếu PIN → `409 DON_HO_KHAC`. Danh sách đường phải đi qua cổng giữ như ke_hoach 3.7.
  - **Tiền luôn trừ vào hộ của BILL GỐC** (luật 8), không phải hộ đang bán; hoàn tiền mặt → màn nhắc "Lấy tiền từ khay HỘ …". Nhật ký ghi hộ của đơn + hộ đang bán + người duyệt.
  - Ô chọn "Đơn của hộ: …" ở màn Đơn (chỉ người có quyền thấy, chỉ để tìm đơn mà huỷ / hoàn / đền) làm ở **1c** cùng lúc lọc danh sách đơn; 1b danh sách chưa lọc nên chưa cần.
  - Ca E1 đổi theo: không quyền → 409, không ghi gì; có quyền + PIN đúng → làm được, tiền vào đúng hộ của bill; PIN sai → từ chối; quản lý chưa được trao → 409; duyệt từ xa → được. Mỗi đường một đột biến.
- **Q7 — ĐỔI: đơn App và đơn sàn tính cho HỘ ĐANG BÁN lúc ghi nhận** (câu này THẮNG luật 1 ở trên phần "luôn tính cho một hộ cố định"). BỎ hằng số `HO_ONLINE`: `giuCho.js` và `kenh/duLieu.js`
  giữ nguyên lời gọi `hoLuc`. Phiên tạo trước lúc đổi, chốt sau → hộ của phiên. Ca B8 / E3 / đột biến `BV-HO-ONLINE` đổi theo. Chân trang web và `/api/kh/quan` giữ hộ 1, `/api/kh` không đổi.
  - **CÒN CHỜ CHỦ QUÁN — chuyển khoản khi hộ đang bán chưa có cổng:** `giuCho.js` (NT4 của DONVI-1a) đang chặn QR tự động khi hộ ≠ 1. **GIỮ NGUYÊN phép chặn đó**, không bao giờ cho tiền hộ khác
    chạy vào tài khoản hộ 1. Thẻ Hộ kinh doanh: hộ chưa có cổng thì hiện cảnh báo ngay chỗ đặt lịch / đổi ngay: "Hộ này chưa có cổng nhận chuyển khoản — trong giờ hộ này khách App không chuyển khoản
    được". Chat ghi câu trả lời của chủ quán vào phiếu trước khi máy viết code.
- **Q9:** quán chạy 2 hộ → dải tên hiện. Ca K5 quán một hộ vẫn giữ (không dải, không đổi gì).
- **Q10 — chủ quán QUY ĐỊNH số tiền đầu két:** mỗi hộ có ô **"Tiền đầu két"** trong thẻ Hộ kinh doanh (Cài đặt riêng, PIN; mặc định 0). Hộ chưa có mốc → máy TỰ lấy số này làm dòng "mở két",
  nhân viên không phải nhập, không hỏi. Hộ đã có mốc (đã đếm két) → dùng mốc. Đổi số chỉ áp cho lần mở két sau, không sửa sổ cũ.
- **Q12 — nội dung dòng hộ theo quy định:** NĐ 254/2026/NĐ-CP Điều 10 khoản 4 đòi hoá đơn máy tính tiền có: (a) **tên, địa chỉ, mã số thuế người bán**; (b) thông tin người mua nếu người mua yêu cầu;
  (c) tên hàng, đơn giá, số lượng, giá thanh toán; (d) thời điểm lập; (đ) mã của cơ quan thuế hoặc dữ liệu để tra cứu. Việc này chỉ lo mục (a): dòng hộ in ĐỦ **tên hộ · MST · địa chỉ** đúng như giấy đăng ký, dài thì
  XUỐNG DÒNG, không cắt "…". Bật công tắc mà hộ còn thiếu MST / địa chỉ → thẻ báo thiếu ô nào. (c), (d): kiểm bill hiện nay đã đủ chưa, thiếu thì ghi Phát hiện. (b), (đ) để HDDT-SAN-1 — bill hiện nay
  CHƯA phải hoá đơn điện tử, không in chữ nào khiến khách hiểu nhầm. Công tắc vẫn mặc định TẮT.
- **Q13 + MAU — Sami 15 dùng tông Xanh thiên thanh** (mã `xanh_thien_thanh`). Bảng màu đủ (chat đã thử trên MỌI màn chính 390 + 1024, đo tương phản):
  | Biến | Sáng | Đậm |
  |---|---|---|
  | chính / nhạt / đậm / rất đậm | #2a6fb6 / #4c9fe1 / #225d9a / #1a4a7c | #225d9a / #3a86cf / #1a4a7c / #143a63 |
  | nút giỏ, nút giữa (trên → dưới) | #2f76bd → #1f5f9e | #2a6fb6 → #1a4a7c |
  | thanh bên | #4c9fe1 → #2f7cc6 → #1f5f9e, góc hồng #f3c9d4 | #2668ad → #225d9a → #173f6b, góc hồng nhạt hơn, chữ #fdf3e4 |
  Dùng chung: nền #f2f8fd · nền nhạt #e4f0fb · viền #cfe2f4 · chữ #1f3550 · chữ phụ #56708c · nút tắt nền #e9f1f9 chữ #56708c · cỡ ly chữ rất đậm · nhãn "Mới" #a33a62 / #fde3ea · dải chờ đổi #7a4b00 / #fff7e0.
  Đo: chữ trắng / nút chính 5,2 (sáng) và 6,8 (đậm); nút "Xem giỏ" phải bắt đầu từ #2f76bd (#3a86cf cũ chỉ 3,8 — KHÔNG đạt). Thanh bên kiểu Sáng: chữ kem ở đầu chỉ 2,2 → chat đề xuất
  **nút Sáng + thanh bên Đậm**; chờ chủ quán chọn ở trang "Duyệt tối 25.12". Bảng này thay số cũ ở luật 3 khi lệch.
  - Chỗ cứng chat thấy khi thử: `.btn-primary` (#c42020 / #a51b1b — nút "Hàng ngày", "Hôm nay", "Thêm khách", "Cấp mã"), `.product-*`, `.card-title` / `h1–h6` khi in, nền mây ở `body`, ô biểu tượng đầu màn.
    `--do-nhat` đang dùng CHUNG cho nền nhấn lẫn nền cảnh báo (nút "Huỷ đơn", `.kho-am`, `.kho-nhan-ton.het`) → tách biến, đừng đổi thẳng: đổi thẳng làm nút "Huỷ đơn" hoá xanh.
- **Thứ tự:** chỉ viết code sau khi DOC-BAO-CAO-1 gộp vào main; `qt_don_ho_khac` + xin duyệt đích danh cần QUYEN-THEM-2 gộp trước. Model: **Opus**.


## Chủ quán trả lời 26.12.2026 04:45 — hết câu chờ
- **1a — tông Sami: "Nút sáng, thanh bên đậm".** Bảng màu ở mục trên: lấy cột **Sáng** cho mọi thứ TRỪ thanh bên; **thanh bên lấy cột Đậm** (#2668ad → #225d9a → #173f6b, góc hồng nhạt, chữ #fdf3e4).
- **1b — được:** nút "Huỷ đơn" + chữ cảnh báo giữ đỏ; dải nhắc quá 15 phút màu vàng (#7a4b00 / #fff7e0); giỏ trống thì tự đổi, không hiện gì.
- **2 — chuyển khoản:** "Mở tài khoản nhận tiền riêng cho Sami trước, xong mới chạy lịch đổi hộ". Ghi chú: "Sami đã có tài khoản riêng, về tôi sẽ cài đặt tingee cho việc này. Làm sẵn hạ tầng".
  → Hạ tầng làm ở việc riêng **CONG-HO-1** (mỗi hộ một bộ Tingee). DONVI-1b KHÔNG tự viết cổng: gọi hàm "hộ này đã có cổng chưa" của CONG-HO-1.
  → Đặt LỊCH đổi sang hộ chưa có cổng: máy chủ **từ chối bật lịch**, báo "Cài tài khoản nhận chuyển khoản cho <hộ> trước". "Đổi hộ ngay" (PIN) vẫn cho, kèm cảnh báo rõ (để thử). Ca thử cho cả hai.
- **Thứ tự gộp trước khi máy viết code:** DOC-BAO-CAO-1 · QUYEN-THEM-2 · CONG-HO-1.

## Chat ghép main 4d8c9e71 — 26.12.2026 19:25 (mở máy được, đủ các việc phải gộp trước)
- Đã có trên main: DOC-BAO-CAO-1 / 2, QUYEN-THEM-2, CONG-HO-1 (mỗi hộ một bộ Tingee), LICH-HO-2 (lịch theo thứ + ngày cụ thể; `khungCuaNgay` trong `server/ho/tinh.js` là chỗ DUY NHẤT đổi lịch thành khung giờ của ngày).
  Màn lịch nay ở `client/src/pages/CaiDat/LichHo.jsx`: không làm lại, chỉ thêm phần còn thiếu. Phần chuyển thẻ Hộ kinh doanh (ke_hoach 3.6) đã làm ở DOC-BAO-CAO-1.
- Song song: COMBO-1b / 1c (Bán hàng, bill, tem, màn khách, `hoaDon.js`, `/api/kh`), KHACH-TQ-1 (tab Khách). Chúng CHƯA gộp: sửa bill / Bán hàng gọn, đúng chỗ, để ghép dễ; không sắp xếp lại mã của chúng.
- Chủ quán 26.12 18:58: "Quan trọng nhất là phải check các phép tính, logic. Dữ liệu rất quan trọng." → mọi chỗ cộng tiền theo hộ có ca so tổng hai hộ = tổng cả quán, và ca đơn cũ chưa có hộ.
- Model: **Opus**. Kế hoạch đã duyệt → chạy thẳng.
