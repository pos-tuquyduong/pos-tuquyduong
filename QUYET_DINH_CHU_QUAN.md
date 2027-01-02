# Sổ quyết định của chủ quán — POS · SX · App KH

<!-- Một dòng một quyết định, có ngày. Cả hai chat đọc TRƯỚC khi soạn phiếu. Đổi → sửa đúng dòng, ghi "(đổi dd.mm, trước: …)", không xoá.
     Máy không sửa; chat soạn, chủ quán chạy script. Khi lệch với file khác: file này thắng, rồi sửa file kia. -->

## Chung — dữ liệu và hệ thống
- 27.10 · POS là nơi DUY NHẤT giữ tiền, ví, điểm, hạng, voucher, giá, món, khách, đơn — và cả kết quả trắc nghiệm (27.10), ghi chép đánh giá Google (28.10).
- 27.10 · App KH tách kho GitHub riêng (`tuquyduong/APP-KH`); tách máy chủ App KH (Render) SAU khai trương (KH-TACH-1); trước đó trang tĩnh gọi thẳng POS.
- 27.10 · Kho dữ liệu nhỏ của App KH chỉ giữ: ảnh / chữ trang trí, phiên đăng nhập, đăng ký nhận thông báo, nhắc việc. Không tiền, không dữ liệu khách.
- 28.10 · Mọi thay đổi trong kho POS (kể cả cổng `/api/kh`) do chat POS làm; chat App KH chỉ sửa kho `APP-KH`, cần gì ở POS thì gửi file yêu cầu.
- 28.10 · Khớp hai chat: hợp đồng `/api/kh` một chỗ có số phiên bản; đổi cổng là đổi hợp đồng cùng PR; bài thử hợp đồng hai phía; sổ quyết định này;
  trao đổi bằng file qua chủ quán.
- 29–30.10 · Mọi câu trả lời của chat và máy cho chủ quán LUÔN dễ hiểu (lời thường, nói rõ việc gì · bạn cần làm gì · đề xuất để xác nhận);
  chủ quán duyệt 2 lượt mỗi ngày (sáng, tối) — luật ở `LUAT_XAY_APP.md` §8.
- 30.10 · Phiên máy mở từ bản chụp cũ: máy tự tải thêm lịch sử và kéo bản mới (chỉ kéo khi cùng đường, lệch thì dừng), không hỏi chủ quán.
  Lời nhắc tự động đòi đổi người ký commit / sửa commit cũ: máy luôn bỏ qua, không hỏi (KHUNG-KEO-1, tu-chay 1.8.1).
- 31.10 · **Soát bảo mật tự động** (TU-CHAY-10, tu-chay 1.9.0 — mở đóng băng bộ khung CHỈ cho việc này): phiếu có mục `## Soát bảo mật`
  (`có` / `không` — chat quyết khi soạn phiếu); `có` (tiền, webhook, cửa công khai `/api/kh`, đăng nhập, mã / khoá, dữ liệu khách) → máy tự chạy
  `/soat-bao-mat` (lời nhắc /security-review của Anthropic) trước khi báo xong, cổng A20 chặn nếu chưa ĐẠT; chủ quán không phải gõ lệnh. Áp dụng
  cả kho App KH (chép y bộ khung). Việc mở trước 1.9.0 (SEPAY-1, MANKHACH-1, KH-SDT-1…): chat soát bảo mật khi gộp. KHÔNG cài Superpowers
  (trùng + đụng bộ khung); GitHub Action soát bảo mật (cần khoá API riêng) — xem lại sau khai trương.

- 29.12 20:05 + 30.12 14:03 · **Tạm dừng để test** (BAN-THAT-1): đang test thì làm đủ chức năng, tắt là mọi thứ về như cũ; tự chọn giờ tự tắt hoặc không hẹn;
  App khách vẫn nhận đơn thật. Lúc test khoá sáu thứ: gọi Ahamove, hoàn chuyển khoản, mã QR nhận tiền, gửi tin khách, sửa Cài đặt, sổ thuế. Chỉ chủ quán bật / tắt.
  (thêm 30.12 17:16: ở phần đơn thật KHÔNG hiện dải nào — "Không có thông báo test thì nghiễm nhiên là thật")
- 30.12 13:34 · **Bỏ Replit.** Chat POS được tự cài bộ kiểm (từ `tu_chay/`) thay chủ quán, với ba điều kiện: chỉ chép nguyên byte bản đã soát
  (cổng A8 so lại); không bỏ, không nới người gác hay luật chặn, muốn đổi phải hỏi chủ quán; mỗi lần cài báo một dòng. Máy tự chạy và chat khác vẫn
  KHÔNG được cài. (đổi 30.12, trước: chỉ chủ quán gõ lệnh cài trong Shell Replit)

- 28.10 · Mọi hệ thống (POS, App KH, máy App KH sau này) dùng **giờ Việt Nam (UTC+7)**: giờ lưu, giờ so, giờ hiện đều là giờ VN; "bây giờ"
  lấy từ máy chủ POS, không lấy đồng hồ điện thoại.
- 28.10 · **Giờ hoạt động của quán = giờ hoạt động của App**: cài một chỗ trong POS (từng ngày trong tuần, ngày nghỉ, câu thông báo). Ngoài
  giờ App không đặt đơn được và hiện thông báo; máy chủ POS là bên chặn. Quầy KHÔNG bị chặn (nhân viên vẫn bán khi mở sớm / đóng muộn).

## Khai trương
- 10.12 19:25 · Khai trương **thứ Hai 14.12.2026** (lùi từ T7 12.12) "để hoàn thành tất cả mọi việc". Chat App KH + chat iPhone phải bám lịch này.
- 27.10 · KHÔNG chốt ngày trước: làm nhanh nhất có thể, khai trương theo thời gian hoàn thành mọi việc trong lịch; không dùng phương án dự
  phòng. (đổi 31.10, trước: khai trương T7 07.11.2026, trễ thì lùi ngày)
- 27–28.10 · QR hoá đơn dẫn tới App KH mới: `https://tuquyduong.com/?ma={ma}` (khách quen bỏ phần `?ma=`); địa chỉ đặt trong Cài đặt POS, dán ngày 06.11.

## App KH
- 27–28.10 · App KH là PWA ở `tuquyduong.com` (không tiền tố). Điện thoại trước; máy tính bảng, máy tính, trình duyệt Zalo không vỡ, không méo.
- 27.10 · Giao diện theo demo `app_kh_demo.html` (patch39); số liệu trong demo chỉ minh hoạ — số thật theo POS.
- 28.10 · Giao diện App KH đặt trên Cloudflare (miễn phí, không tính dung lượng); máy App KH sau khai trương đặt trên Render.
- 28.10 · App KH cũ trên Replit (`tuquyduong/TuQuyDuong`) bỏ, dựng mới hoàn toàn.

- 29.10 · Số dư ví hiện trên App = số khách **dùng được ngay** của ví riêng (đã trừ tiền đang tạm giữ khi thanh toán dở), chưa cộng ví gia đình.
- 29.10 · Giờ hoạt động có HAI thông tin: "quán đang mở" (giờ mở thật) và "còn nhận đơn App" (đã trừ ngừng nhận trước giờ đóng); lúc giữa hai mốc
  App báo "Quán mở tới … · đã ngừng nhận đơn qua App".
- 30.10 · **Đặt đơn online trên App KH TỪ KHAI TRƯƠNG**, đủ 5 mục: nhận tại quán + trả QR payOS (KH-MUA-1) · trả ví + PIN (KH-MUA-1) ·
  giao Ahamove (KH-MUA-2, sau GIAO-1) · topping / combo trong giỏ (phần `/api/kh` của TOPPING-1, COMBO-1a) · đổi điểm khi trả (P3b).
  Kịp thì khai trương 07.11, không kịp thì LÙI — không bỏ mục nào. Máy chủ tính lại toàn bộ tiền đơn online bằng CÙNG hàm quầy.
- 30.10 · Chỉ 3 thứ cần đăng nhập ở App KH: Kế hoạch, trắc nghiệm thể chất, tích điểm (điểm, voucher, nhận mã). Mọi thứ khác (menu, combo,
  ưu đãi, Giờ vàng, giá từng hạng) mở cho khách vãng lai. Ngoài giờ: xem được, không đặt được (POS chặn).
- 30.10 · Chia cài đặt: sai thì mất tiền → POS; chỉ hiển thị → phần nội dung App KH. Thông tin NGẮN của món (nhu cầu, thể chất, mô tả,
  công dụng, thành phần — cho nhân viên quầy) ở POS, App KH đọc lại (KH-SP-1, trước khai trương); ảnh món sau khai trương (KH-SP-2).
  "Bán chạy nhất" chủ quán tự chọn ở App KH — POS không đếm ly. (đổi 10.12: nhãn món Mới · Hot · Bán chạy · Đặc biệt TÍCH Ở POS, App chỉ đọc `nhan[]` —
  vẫn không đếm ly; xem đợt 10.12)
- 30.10 · Khách có nhiều địa chỉ, một mặc định (KH-HOSO-1, sau khai trương; `dia_chi` một chuỗi của v3 = địa chỉ mặc định). Địa chỉ dùng
  CHUNG cho quầy và App (khách sửa trong App thì hoá đơn quầy in địa chỉ mới).
- 30.10 · Trắc nghiệm: hỏi khách đồng ý chia sẻ trước khi hiện kết quả; đồng ý hay không đều xem như nhau; chỉ khi đồng ý mới gửi kết quả
  rút gọn về POS, hiện ở chi tiết khách (KH-TN-1, sau khai trương — thông tin sức khoẻ, làm kỹ).
- 30.10 · Xưng hô BẮT BUỘC với khách mới đăng ký App (App bản cũ chỉ có ô Tên sẽ không tạo được khách mới — App KH thêm ô trước khai trương).
- 30.10 · Giờ vàng ở Cài đặt POS: chọn vài món hoặc tất cả; mỗi lựa chọn giảm % HOẶC đặt giá còn lại; giờ bắt đầu / kết thúc. Giờ vàng
  KHÔNG cộng thêm giảm hạng (luật quầy có sẵn). App KH chỉ đọc từ POS (GIOVANG-1, `gia_mon[]`).
- 30.10 · App KH gọi POS ở `https://www.pos-tuquyduong.io.vn` (bản có www). `KH_JWT_SECRET` đã đặt trên Render 30.10.
- 29.10 · Khách chưa đăng nhập LÚC NÀO cũng xem được Trang chủ, Menu, giá, trang món; đăng nhập chỉ khi cần Ưu đãi, Tài khoản, mã thành
  viên, nhận điểm. Đăng ký 3 bước: SĐT → mã (qua Zalo khi có KH-OTP-1) → Tên + Cách xưng hô BẮT BUỘC, Địa chỉ tuỳ chọn (đặt online lần
  đầu thì bắt nhập, lưu làm mặc định). Nhớ đăng nhập 30 ngày, TỰ GIA HẠN mỗi lần mở app (KH-API-3).
- 31.10 · Địa chỉ của khách ở quầy và ở App là MỘT ô (cột address dùng chung — KH-API-3 đã làm): sửa ở đâu thì nơi kia thấy ngay.
- 31.10 · Đặt đơn App (KH-MUA-1): khách trả được bằng QR payOS, ví + PIN, hoặc **ví một phần + QR phần còn lại** (giữ ví trước, như quầy).
  An toàn tiền: MỌI lỗi có mã (4xx) của tạo đơn = chưa tạo đơn, chưa giữ / trừ ví; mỗi lần bấm Đặt có một khoá gửi — gửi lại cùng khoá
  trả đúng đơn cũ, không trừ ví hai lần. Loại giảm trên báo giá: `ma_giam` · `hang` · `gio_vang`.
- 31.10 · Đặt đơn App — duyệt kế hoạch KH-MUA-1: cài đặt chuông (bật / tắt, tiếng, âm lượng) chung cả quán ở Cài đặt, công tắc "Máy ở
  quán" riêng từng máy · chọn ví + QR khi ví 0đ → đi như QR · mã hợp lệ mà giá hạng lợi hơn → App giải thích · huỷ đơn đã huỷ không báo lỗi ·
  tiền QR về sau khi đơn đã huỷ / hết hạn → App báo "Quán đã nhận tiền, nhân viên sẽ liên hệ", hoàn qua Đối soát · món chưa rõ tồn vẫn đặt
  được như quầy · tối đa 10 lần đặt / 10 phút / khách (gửi lại cùng khoá không tính) · mã không áp → đặt theo số báo giá không mã, báo lý do ·
  App gửi "tổng đã xem" (`tong_da_xem`), lệch số máy chủ tính → 409 `GIA_DA_DOI` kèm báo giá mới, KHÔNG tạo gì · lỗi 4xx không giữ khoá gửi.
- 31.10 · Mã thông tin món là mã CHUNG hai hệ (App KH xác nhận): nhu cầu `ngu_ngon dep_da am_bung tinh_tao bo_khi giai_nhiet`; thể chất
  `binh_hoa khi_hu duong_hu am_hu dam_thap thap_nhiet huyet_u khi_uat dac_bam` (KH-TN-1 dùng lại). Thêm mã → báo App trước.
- 31.10 · Chưa có Zalo ZNS: khách MỚI lấy mã đăng nhập App ở quầy theo SĐT, KHÔNG tạo khách trước (để App hỏi tên + xưng hô) — KH-QUAY-2.
- 31.10 → ĐỔI 01.11 · SĐT đăng ký: KHÔNG khoá dữ liệu cũ — khách tạo tài khoản bằng SĐT của mình thì giữ TOÀN BỘ dữ liệu của số đó (đổi số
  là hãn hữu, quán xử lý tay). Dọn dữ liệu thử MỘT lần trước khai trương: máy liệt kê → tải danh sách → tải sao lưu → gõ xác nhận (KH-SDT-1);
  két các ngày thử được phép lệch, két từ ngày bán thật không đổi (Q9); dọn theo ngày kể cả điểm / voucher thử của khách thật (Q8).

## Giao hàng
- 27.10 · Giao hàng dùng Ahamove (không GHN).

## Đánh giá Google
- 28.10 · Chỉ đánh giá trên Google Maps; không quà / voucher đổi đánh giá; không viết sẵn câu; mời mọi khách như nhau (KHÔNG có điều kiện
  "khiếu nại"); đơn huỷ / hoàn tiền không mời; không chỉ tiêu theo nhân viên.
- 28.10 · Toàn bộ dữ liệu, lịch mời, đọc / trả lời Google, màn quản lý ở POS; App KH chỉ làm giao diện khách + gửi thông báo khi POS nhờ.

## Trắc nghiệm thể trạng
- 27.10 · Lưu bản rút gọn (nhóm thể trạng, ngày) khi khách đồng ý; quán quản lý, theo dõi được (trong POS, theo quyền); khách xoá được.

## Tiền, điểm, quầy (POS)
- (đã chốt trước) Không công nợ. Mọi chuyển khoản qua QR payOS, máy chủ tự xác nhận. Trừ tài khoản khách phải có PIN khách.
- (đã chốt trước) Điểm chỉ tính trên tiền khách trả thật (DIEM-THAT-1). Giá hạng: giá gốc gạch ngang + giá hạng. Combo cố định, giảm hạng
  mức riêng cho combo.
- 24.10 · Hoá đơn 2 tờ GIAO KHÁCH / LƯU QUẦY (mặc định 2, đổi được 1); tem từng ly; khách lẻ có mã nhận điểm in chữ + QR (+N điểm, hạn theo cài đặt).
- 26.10 · Mã giảm và giá hạng: máy chủ chọn cách lợi hơn cho khách theo cài đặt từng loại mã (UUDAI-1).
- 27.10 · Mã gõ sai: bỏ qua mã, vẫn giảm giá hạng, báo "Mã không áp" (UUDAI-1 Q5 = a). Đối soát "máy chọn hạng mà mã vẫn bị tiêu": để sau
  khai trương.
- 27.10 · Trước khai trương có: topping theo món, đổi điểm trong phiên thanh toán (P3b), giao Ahamove ở quầy (GIAO-1).
- 28.10 · Hoá đơn hiện đúng tình trạng thực tế của đơn (chỉ in dòng đơn có); MỌI dòng chữ trên bill và tem sửa được trong Cài đặt; dòng
  tiền / thanh toán không tắt được; số giờ hạn mã trên bill tự lấy từ cài đặt hạn mã.

- 29.10 · **Không có bill chưa trả tiền:** khách luôn trả đủ tại quầy rồi mới in bill. Đơn còn nợ chỉ là dữ liệu CŨ (trước khi bỏ ghi nợ):
  in lại thì in đúng như dữ liệu, KHÔNG in mã nhận điểm / ô ưu đãi / QR mang mã. Máy không hỏi lại về đơn chưa trả.
- 29.10 · Hạn mã nhận điểm / mã ưu đãi khách mới: máy cho đúng số giờ đã cài (bill hứa bao nhiêu giờ thì cho bấy nhiêu), cả quầy lẫn App.
- 29.10 · **Bỏ chiết khấu riêng từng khách:** mọi ưu đãi của khách đi qua hạng thành viên; khách VIP chủ quán cho mã giảm riêng sau.
  KHACH-CK-1: bỏ ô ở màn Khách hàng + máy chủ không áp nữa + đặt về 0 qua bước nâng cấp có sao lưu — xong TRƯỚC khi bật màn Bán hàng mới.
- 31.10 · KHACH-CK-1 (đã gộp): hai cửa ghi chiết khấu chỉ còn lưu "Ghi chú khách" (in trên hoá đơn), mức > 0 bị từ chối. Khôi phục một
  bản sao lưu cũ có thể đem mức giảm riêng trở lại hồ sơ — CHẤP NHẬN (máy chủ không áp, màn không hiện; không sửa backup.js). Khách từng có
  % riêng mua trong Giờ vàng → theo giá Giờ vàng như mọi khách.
- 31.10 · **Bỏ hẳn giảm tay ở quầy:** màn Bán hàng (cũ và mới) KHÔNG có ô giảm tay; ở quầy chỉ giảm qua mã giảm, hạng thành viên, Giờ vàng.
  Máy chủ không nhận mức giảm nào màn hình gửi. Cần giảm cho khách quen / bù món lỗi → quản lý tạo mã giảm (BH-CKTAY-1 bỏ ô ở màn cũ).
- 31.10 · payOS chạy thật (chủ quán thử đơn QR 2.000đ: tiền về, máy tự xác nhận). Màn Bán hàng mới được bật từng máy (`/?man=moi`;
  về màn cũ `/?man=cu`). Huỷ đơn đã chuyển khoản: POS không tự trả tiền — nhân viên chuyển trả tay.
- 31.10 · Chuyển cổng thanh toán QR sang **SePay** (phí thấp hơn), ĐỦ chức năng như payOS (quầy + App: QR tự xác nhận, hết hạn, huỷ, xác nhận
  tay, ví + QR, đối soát). POS tự dựng VietQR, SePay báo tiền về (xác thực HMAC-SHA256). payOS GIỮ làm dự phòng, bật lại bằng công tắc (SEPAY-1). (đổi 06.11: cổng báo tiền là
  **Tingee** — xem đợt 04–06.11.)
- 31.10 · **Màn khách:** một máy tính bảng quay về phía khách, ghép với máy quầy (máy quầy là máy tính bảng / điện thoại). Lúc thu: hiện QR + món
  + tổng; tiền về: "Cảm ơn". Lúc rảnh: chạy nội dung quán TỰ CÀI (menu, Giờ vàng, QR App, giới thiệu, quảng cáo; ảnh khi có chỗ lưu ảnh)
  (MANKHACH-1).
- 31.10 → ĐỔI 01.11 · HOÁ ĐƠN KHÁCH và PHIẾU PHA CHẾ từng đơn chỉ in khổ nhỏ (58mm / 80mm). Phiếu của màn KHO (xuất, đặt hàng, nhận,
  phát sinh) CHỈ A5 hoặc A4, mặc định A5, có phần Cài đặt in phiếu (KHO-IN-1 đã gộp).
- 29.10 · Khoá payOS và Ahamove CHỈ ở biến môi trường Render (không ở màn Cài đặt, không dán vào chat); Quản lý → Cài đặt chỉ hiện
  "payOS: đã cài ✓ / chưa cài ✗ · Ahamove: đã cài ✓ / chưa cài ✗" (làm trong GIAO-1).

## Đợt quyết định 01–02.11.2026 (chi tiết từng màn: thiet_ke/THIET_KE_DOT2.md · demo đã duyệt: thiet_ke/demo_dot2.html, demo_man_khach.html)
- 01.11 · Sổ két / sao kê (pos_doi_soat_ghi) + hai bảng màn khách: có trong sao lưu nhưng CHẶN khôi phục bằng file (gộp MANKHACH-1).
- 01.11 · Màn khách: ghép MỘT lần, mã ghép dùng một lần; hiện như hoá đơn khách nhận, không bao giờ SĐT / số dư / điểm. 02.11: hiện hoá đơn
  khi bấm Thanh toán với MỌI cách trả (không nút riêng); khách nhập PIN trên màn khách; nội dung rảnh = MỘT danh sách phát (ảnh, video, mẫu có
  sẵn), file lưu ở chỗ lưu chung, máy màn khách tải về một lần (MANKHACH-2a / 2b).
- 01.11 · Tiền mặt làm tròn đến 1.000 — phần lẻ TỪ 600 trở lên tròn lên, 500 trở xuống tròn xuống; chữ "Trả lại" (không "tiền thối"); nút mệnh
  giá bấm = 1 tờ. Tài khoản chỉ đủ một phần: trừ tài khoản TRƯỚC rồi mới thu phần còn lại bằng tiền mặt / QR.
- 01.11 · Một cổng QR tại một thời điểm (payOS HOẶC SePay); tắt lọc "bỏ qua giao dịch không mã" trên SePay; máy kiểm số tài khoản nhận (SEPAY-1). (đổi 06.11: SePay → Tingee.)
- 01.11 · Hạng: chủ quán thêm hạng, thứ bậc; Vàng BÁN theo gói (1 / 3 tháng, giá đặt sau, linh động thêm gói), mua thêm thì hạn CỘNG NỐI;
  Kim Cương CHỈ chủ quán CẤP, có hạn tuỳ chọn hoặc không thời hạn; có hạng cao hơn thì không mua hạng thấp hơn; Kim Cương hết hạn → về Vàng
  nếu Vàng còn hạn; chưa bán thẻ nào trước khai trương (HANG-1).
- 01–02.11 · Ví: gói nạp ("khách trả" / "vào tài khoản" sửa được); nạp KHÔNG hoàn; nạp KHÔNG tích điểm, TIÊU tiền tài khoản THÌ tích điểm (đổi
  luật 24.10); khách tự nạp trên App bằng QR — trước khai trương. HAI loại tiền tặng tách hẳn: THƯỞNG NẠP (không hạn, gộp số dư) và QUÀ CHÀO
  MỪNG (mã mở tài khoản lần đầu, một lần, CÓ hạn, đếm ngược); không có điều kiện đơn tối thiểu; trừ quà chào mừng trước (NAP-1, NAP-2, QUA-1).
  Sổ sách: nạp chưa là doanh thu; báo cáo 3 ô (tiền thật vào quán · bán được bao nhiêu với 2 dòng tặng riêng · quán đang giữ hộ khách).
- 01–02.11 · Bán trên nền tảng (Grab / Shopee / Be): bảng giá kênh (% cộng, sửa riêng món), sửa giá từng dòng lúc nhập đơn kênh, số đơn = mã
  nền tảng (không trùng), bill gắn túi (có mã quà chào mừng + QR) + bill nội bộ (phí, thuế, dự kiến về); làm kịp khai trương (KENH-1).
- 02.11 · Ghi chú món LÚC NÀO CŨNG CÓ ở mọi kênh (nút chọn nhanh + gõ tự do) — làm trong TOPPING-1.
- 02.11 · Bản in: ô số bill / mã kênh to, đóng khung góc phải; đầu bill theo ĐƠN VỊ BÁN, không chồng chữ; hoá đơn App lấy ĐÚNG mẫu hoá đơn POS
  (HD-KH-1).
- 02.11 · Giao hàng: KHÔNG BAO GIỜ thu hộ (COD); miễn / hỗ trợ phí giao có cài đặt, mặc định KHÔNG miễn; giao thất bại do khách → KHÔNG hoàn
  tiền (ghi rõ trước khi đặt).
- 01–02.11 · Đơn vị bán (nhiều hộ kinh doanh, đổi theo ca): mỗi đơn vị có tài khoản + cài đặt SePay riêng; đổi đơn vị phải có PIN; hoá đơn theo
  đơn vị — SAU khai trương (DONVI-1); SEPAY-1 làm sẵn nền (lưu số TK nhận).
- 01–02.11 · Chương trình đặc biệt (thẻ Cài đặt riêng): học sinh giỏi (miễn 1 đồ uống, gia đình đi kèm giảm 50% không giới hạn món trong 1 hoá
  đơn); sinh nhật giảm 50% CẢ ĐƠN, một đơn, ĐÚNG ngày, đối chiếu căn cước thật khớp tài khoản (không lưu số căn cước); ngày sinh nhập một lần —
  App có ô ngày sinh + danh sách chương trình trước khai trương (CT-1a, CT-1b).
- 02.11 · Hợp đồng `/api/kh` v7 viết TRƯỚC khi POS code (mục "Đã hẹn") để App KH làm song song.
- 02.11 · Ví trên App KH (duyệt luồng, demo `thiet_ke/demo_app_vi.html`, `THIET_KE_DOT2.md` M4b): ô Số dư ví = tổng dùng được + dòng nhỏ Quà chào mừng
  đếm ngược; một công tắc "Trừ từ số dư ví" (QR / ví / ví + QR); theo dõi đơn đọc lại giữ ví / còn lại; giao diện App tự thiết kế — đơn giản, dễ
  hiểu, thông minh, ít thao tác.

## Đợt quyết định 04–06.11.2026 (chat bàn 32)
- 04.11 · HANG-1: mọi lần sửa Cài đặt → Hạng (%, giá gói, thứ bậc…) phải gõ PIN chủ quán, kể cả quản lý.
- 04–05.11 · Nội dung chuyển khoản ghi luôn số hoá đơn, giữ số ngay lúc tạo QR; QR không thành công thì số đó huỷ (ghi lý do, Đối soát liệt
  kê). Dạng `TQD<tháng 3 chữ tiếng Anh><ngày 2 số> HD<4 số>` ở quầy (vd `TQDNOV05 HD0016`), `… APP<4 số>` cho đơn App; quầy và App dùng CHUNG
  một dãy số mỗi ngày; bill in đúng số đó; không cài "Cấu trúc mã thanh toán" bên SePay; mã giao dịch ngân hàng (FT…) lưu vào đơn
  (CK-NOIDUNG-1).
- 05.11 · App: số khách đọc ở quầy = số hoá đơn POS (`APP0016`), không phải mã ngẫu nhiên của App; quầy, bill, tem, phiếu pha chế và App hiện
  cùng một số (CK-NOIDUNG-1). Lịch sử đơn trên App có tóm tắt thật từng đơn: kênh, cách nhận, các cách đã trả, số món, đã giảm (KH-TOMTAT-1).
- 05.11 · Nạp tay kiểu cũ CHỈ chủ quán (để thử; sau này ẩn / bỏ). Khách nạp theo gói mệnh giá cài sẵn (NAP-1).
- 05.11 · Giao diện (GIAO-DIEN-1, hình mẫu đã duyệt): báo đơn App là DẢI ở đầu mọi màn (kể cả Bán hàng trên điện thoại), chỉ hiện khi có đơn
  mới, không nút nổi che nút; menu có mục "Đơn App" kèm số; Số dư gộp vào trang Khách hàng (khu Ví trong hồ sơ khách); Quản lý thêm ô
  "Khách và tiền".
- 05.11 · Huỷ đơn (HUY-1): huỷ được ngay từ lúc nhận đơn (trước "xong"); quản lý + chủ quán huỷ đơn trong ngày, đơn ngày trước chỉ chủ quán,
  nhân viên không huỷ; lý do bắt buộc; huỷ là huỷ CẢ đơn (khách muốn thì đặt lại). Khách có tài khoản: TOÀN BỘ tiền đã trả (ví + tiền mặt +
  chuyển khoản) hoàn vào tài khoản, không chuyển tiền thật. Khách lẻ đến quán mua mà huỷ: trả tiền mặt (rất hiếm — ngoại lệ DUY NHẤT của luật
  két không chi tiền mặt), Đối soát ghi riêng.
- 05–06.11 · Tiền chuyển khoản về muộn (QR đã hết hạn / phiên đã đóng): ở quầy nhân viên xác nhận tay, ghi lý do; đơn App thì máy tự cộng vào ví
  khách và báo rõ cho cả quầy lẫn khách; phiên App hỏng vì đơn (vd hết hàng) mà tiền vẫn về cũng tự cộng ví, báo rõ hai bên. Cùng một khoản báo về
  qua HAI cổng → KHÔNG tự cộng, vào nhóm CẦN XEM (CK-NOIDUNG-1). (đổi 14.11 cho đơn App CHỈ thẻ / CHỈ nạp: tiền về muộn vẫn đủ quyền lợi — xem đợt 12–14.11 b)
- 06.11 · Đổi cổng báo tiền SePay → **Tingee** (rẻ hơn; TINGEE-1). Khách chuyển vào số tài khoản ẢO (VA) `VQRQANJMG7944` của MB Bank hộ kinh doanh
  (MB tự thêm mã VA vào ĐẦU nội dung, vd "Qanjmg7944 TQDNOV06 HD0016"); Tingee chỉ báo khoản vào VA. Khoá Tingee chỉ ở biến môi trường Render, khoá
  API chỉ quyền "Ngân hàng & Thanh toán". Đã gỡ Webhook SePay; khi `CONG_QR` chưa là `tingee` thì quầy xác nhận tay. Bật Tingee ngoài giờ bán, thử
  đơn 2.000đ thấy "đã thu" mới giữ.
- 05–06.11 · HANG-1: hạng thành viên KHÔNG khôi phục từ file sao lưu (chỉ sửa ở Cài đặt, có PIN); đổi PIN chủ quán phải gõ PIN cũ.
- 06.11 · Gói nạp (NAP-1): CHỈ chủ quán, gõ PIN chủ quán, mới tạo / sửa gói.
- 06.11 · Thẻ mã QR thương hiệu "Bốn mùa" trên màn hình (GIAO-DIEN-1 mục F, mẫu `viec/GIAO-DIEN-1/mau_the_QR_TQD.png`): chấm tròn, 3 ô góc tô đặc,
  màu theo 4 mảnh logo, logo giữa ≤ 20%, viền trắng, KHÔNG dòng chữ cuối thẻ; bill in nhiệt giữ mã đen vuông. Chủ quán quét thử MB / VCB / TCB /
  MoMo trước khi nhận.
- 04–06.11 · Giao hàng ở quầy (GIAO-1): ô địa chỉ dùng gợi ý địa chỉ của Ahamove (cần khoá riêng — chưa có thì gửi chữ, nhân viên xác nhận);
  khoảng cách giao tối đa đặt trong Cài đặt; quầy bấm tay Nhận đơn / Gọi tài xế (máy gợi ý giờ gọi); màn Giao hàng 4 cột màu, bấm thẻ ra chi
  tiết; huỷ theo từng bước. Khoá Ahamove hiện là khoá thử — xin khoá thật trước khi giao thật.
  (đổi 30.11: Ahamove không có API gợi ý → "cách 2" chữ có cấu trúc + xác nhận là VĨNH VIỄN — xem đợt 17.11–01.12)
- 06.11 · GIAO-1: món đã làm của đơn giao bị huỷ — "Bỏ đi" KHÔNG cộng lại kho (đồ hỏng); "Dùng cho đơn khác" mới hoàn kho trên sổ.
- 06.11 · Tingee CHẠY THẬT: đơn thử 2.000đ máy tự báo "đã thu", nội dung chuyển khoản `TQDNOV06 HD…` đúng (TINGEE-1).
- 06.11 · Khách sinh 29/02: năm không nhuận tính sinh nhật là 28/02 — POS (CT-1b, ưu đãi sinh nhật ở quầy) và App (KH-CT-1) dùng CÙNG luật.
- 03.11 (ghi sổ 06.11) · Khách tạo tài khoản trên App phải hiện ở màn Khách hàng POS và tìm được ở quầy (tên / SĐT / quét QR), ĐỦ trường như khách
  tạo ở quầy; quầy và App tạo khách bằng MỘT hàm chung — TRƯỚC khai trương (KHACH-APP-1).
- 06.11 · Khách chỉ còn MỘT nguồn là POS: chép khách SX còn thiếu một lần (chỉ thêm, không ghi đè), rồi POS thôi đọc khách từ SX (KHACH-APP-1).

## Đợt quyết định 07–08.11.2026 (chat bàn 33)
- 07.11 · KHACH-APP-1: khách chỉ còn MỘT nguồn là POS. "Thêm khách" với SĐT đã có → không lưu, báo "Khách đã có tài khoản — tìm khách ở màn Bán hàng
  để bán gói" (khách đã có thì bán gói / thẻ như bán món). Xoá đăng ký nhập nhầm: xoá luôn khách CHỈ KHI khách còn trắng VÀ do chính đăng ký đó tạo,
  chỉ quản lý trở lên, ghi nhật ký (ai, lúc nào, SĐT, tên, lý do); nhân viên xoá thì chỉ xoá đăng ký.
- 08.11 · Thẻ hạng là SẢN PHẨM: bán ở màn Bán hàng quầy (tab "Thẻ thành viên") và trên App (Menu nhóm "Thẻ thành viên", Ưu đãi nút Mua, Trang chủ
  nhắc gia hạn); chung giỏ với đồ uống, trả một lần. Hạng phải CÓ TRƯỚC thì món mới được giá hạng: đồ uống cùng đơn tính theo hạng đang có, hạng mới
  áp từ đơn sau. Mua thẻ thành công thì hệ thống TỰ ĐỘNG lên hạng NGAY — mọi cách trả (tiền mặt, CK, tài khoản, QR), ở quầy hay App. Hạng "chỉ chủ quán
  cấp" (Kim Cương) vẫn hiện nhưng không mua được (nút mờ) — sau này đổi sang bán chỉ cần đổi cài đặt (KH-THE-1, QUAY-UI-1).
- 08.11 · Tích điểm theo TỪNG MÓN: mỗi món / thẻ hạng / gói có công tắc "Tích điểm", chọn nhiều hoặc từng mục; gói nạp luôn 0 điểm (DIEM-MON-1).
- 08.11 · Cách trả ở quầy: ba nút Tiền mặt / Chuyển khoản / Trừ tài khoản — KHÔNG tự trừ tài khoản; bấm "Trừ tài khoản" mới hiện số có thể trừ,
  phần còn lại và PIN khách (QUAY-UI-1).
- 08.11 · Nạp tiền: khách tự nạp trên App HOẶC nạp tại quầy (KH-NAP-1 sau KH-THE-1).
- 08.11 · Đơn nạp tiền không có "Xử lý sự cố" (tiền nạp không hoàn, không huỷ, không đền); form Thêm khách báo "khách đã có" ngay khi gõ SĐT (QUAY-UI-1).
- 07.11 · Mọi màn Cài đặt báo lưu RÕ: thành công nói đã lưu gì; lỗi đỏ đúng lý do; nút Lưu mờ khi thiếu PIN (CAIDAT-BAO-1).
- 08.11 · Gộp NAP-1 (chat): đơn nạp không kèm giao hàng; tiền nạp về muộn sau khi huỷ phiên → quầy xác nhận tay như đơn thường (CK-NOIDUNG-1) → đúng
  một đơn nạp, ví vào đúng số gói.

## Đợt quyết định 08–09.11.2026 b (chat bàn 34)
- 08.11 · Điểm KHÔNG đổi thành tiền, không trừ thẳng vào đơn: điểm chỉ để đổi voucher. Khách tự đổi trong App, đổi xong là xong (không gắn với đơn
  ở quầy). Bỏ đổi điểm ở quầy (P3b).
- 08.11 · Voucher dùng một lần, không trả lại tiền thừa; một đơn tối đa N voucher (Cài đặt, gợi ý 3); voucher tiền trừ trước, voucher % tính trên
  phần còn lại; tổng giảm không quá tiền món; giờ flash không dùng voucher %; mỗi đơn chỉ MỘT mã khuyến mãi chung (mã quán phát cho mọi người);
  đơn huỷ / không thành công → trả lại mọi voucher đã dùng (điểm đã đổi không hoàn); điểm tính trên phần khách trả thật (VOUCHER-2).
- 08–09.11 · Voucher ship: giảm theo số tiền hoặc theo % (có trần "giảm tối đa"), chỉ giảm dòng phí giao, đơn tự đến lấy không dùng; quán vẫn trả
  Ahamove đủ, Đối soát ghi phần quán bù; tính vào giới hạn N voucher (VOUCHER-2).
- 09.11 · Mã khuyến mãi Ahamove: công tắc "phần giảm của Ahamove: cho khách / quán giữ" — trước mắt CHO KHÁCH; trừ mã Ahamove trước rồi mới trừ
  voucher ship; hiện rõ ở quầy VÀ App KH; mã hỏng lúc gọi xe → khách không trả thêm, quán bù, Đối soát ghi. Kho mã hai kiểu: kho mã dùng một lần
  (dán danh sách) và một mã dùng nhiều lượt (số lượt, hạn); máy dùng theo thứ tự, giữ mã cho đơn đang thanh toán, mã hỏng tự chuyển mã kế, sắp hết
  thì nhắc (GIAO-MA-1).
- 09.11 · Tích điểm theo món (DIEM-MON-1): khoản hoàn biết thuộc dòng nào (kết thúc gói, đền theo dòng) chỉ trừ điểm theo phần dòng BẬT điểm —
  dòng tắt điểm không trừ (Cách 2); khoản hoàn không gắn dòng trừ theo tỉ lệ toàn đơn; duyệt hoàn sau khi đã đền → trừ theo phần CÒN LẠI của đơn
  (hoàn hết thì điểm về 0, không phụ thuộc đền món nào trước — Q4 = a).
- 09.11 · Sản phẩm không pha chế (thẻ hạng, gói nạp, gói trả trước) bán MỌI GIỜ, kể cả ngoài giờ mở cửa; giỏ có đồ uống vẫn theo giờ. Đơn chỉ có
  thẻ / nạp tự chuyển "Xong" khi tiền về (KH-THE-1, KH-NAP-1).
- 09.11 · Mọi thao tác trong POS phải báo rõ, dễ hiểu và luôn nhìn thấy: xanh nói đã làm gì; đỏ nói vì sao + cách sửa (BAO-1a ngoài Cài đặt,
  BAO-1b Cài đặt — gồm CAIDAT-BAO-1).
- 09.11 · Giao diện Cài đặt / Khách hàng / Quản lý tinh gọn theo mẫu chủ quán duyệt TẠM (artifact "Tinh gọn Cài đặt & Khách hàng"); góp ý thêm
  và chốt mẫu lần 2 trước khi làm (GIAO-DIEN-2).
- 09.11 · Máy in bill tự cắt rời từng liên (2 liên → 2 tờ rời, không in dài rồi xé).
- 09.11 · Khai trương phải ĐẦY ĐỦ mọi việc, không cắt bớt — sớm nhất T5 26.11 nếu không thêm việc. (đổi 29.11: khai trương T7 05.12, App KH
  cùng ngày; DOI-DIEM-1 → QUET-2 → GIOI-THIEU-1 → QUA-TANG-1 không chặn khai trương)

## Đợt quyết định 10.11.2026 (chat bàn 35)
- 10.11 · Mã giảm / voucher KHÔNG áp lên thẻ hạng, nạp tiền, gói trả trước, thẻ quà; đơn có thêm món thường thì mã chỉ tính trên món thường
  (VOUCHER-2 — chốt câu chờ 09.11).
- 10.11 · Nạp tiền và thẻ quà CHỈ mua bằng tiền thật (tiền mặt / chuyển khoản): không trừ tiền tài khoản, không mã giảm — chặn vòng lặp "trả 95k nhận
  100k rồi lấy tiền tài khoản mua tiếp"; máy chủ chặn ở cả quầy và App (KH-NAP-1, QUA-TANG-1). Tiền đã vào tài khoản thì khách mua gì cũng được.
- 10.11 · Thẻ quà tặng (QUA-TANG-1, làm SAU CÙNG): mệnh giá + khuyến mãi trong Cài đặt (vd trả 95.000đ nhận 100.000đ, tuỳ chọn tối đa N thẻ
  khuyến mãi / khách / tháng); mỗi thẻ một mã, thuộc người mua tới khi có người nhập. Mua trên App → mã trong "Quà đã mua" + nút Chia sẻ; mua ở
  quầy có tài khoản → mã vào App của khách (in phiếu nếu khách muốn); không tài khoản → in phiếu mã + QR. Không chuyển thẳng theo SĐT lúc bán.
  Người nhận nhập mã trong App hoặc quầy quét mã → tiền vào tài khoản (không hạn); mã dùng một lần, hạn nhận 12 tháng (Cài đặt). Mua 0 điểm,
  tiêu vẫn tích điểm. Mã chưa ai nhập chủ quán huỷ được; đã nhập không hoàn, không đổi tiền mặt.
- 10.11 · Giới thiệu bạn bè (GIOI-THIEU-1, sau khai trương, sau VOUCHER-2): chỉ qua App; thưởng bằng voucher sinh từ "mẫu voucher" trong Cài đặt
  Voucher (mức + hạn trong Cài đặt); người được mời nhận khi đăng ký (khách mới thật), người giới thiệu nhận khi đơn đầu của bạn hoàn tất; trần N
  lần / tháng (mặc định 10).

## Đợt quyết định 11.11.2026 (chat bàn 35)
- 11.11 · Quét QR trên điện thoại khách bằng camera TRƯỚC của màn khách (QUET-1, trước khai trương), không mua máy quét để bàn: máy quầy ra lệnh
  → màn khách tự bật camera; màn rảnh có nút "Quét thẻ thành viên" cho khách tự bấm; quét xong (hoặc 30 giây) màn tự trở lại màn trước.
- 11.11 · Bỏ hẳn màn Bán hàng cũ, chuyển 100% sang màn mới; máy chủ khoá: trừ tiền tài khoản (của khách hay của mẹ) luôn cần PIN chủ tài khoản
  (BO-MAN-CU-1, trước khai trương).
- 11.11 · Đăng nhập App bằng mật khẩu (MATKHAU-1, trước khai trương): quán KHÔNG biết, không xem được mật khẩu khách; quản lý xem được mọi thông
  tin khách trừ mật khẩu; giữ đăng nhập 90 ngày; quầy có nút xoá mật khẩu (chủ quán / quản lý). PIN 4 số giữ riêng để xác nhận tiền, quên PIN
  đặt lại bằng OTP. Màn đăng ký ghi rõ "nhập SĐT có Zalo" vì mã OTP gửi qua Zalo.
- 11.11 · Đổi điểm (DOI-DIEM-1): quà hiện vật đổi ở quầy (khách nhập PIN), voucher đổi ở App hoặc quầy — MỘT cách đổi chung; thay một phần ý 09.11
  "bỏ đổi điểm ở quầy" (P3b vẫn bỏ: không đổi trong phiên thanh toán). Quà hết hạn chưa dùng thì hoàn điểm.
- 11.11 · Cuối danh sách, làm nối tiếp ngay, không chờ — làm hết một lượt: DOI-DIEM-1 → QUET-2 (khách tự quét mã của quán bằng App) →
  GIOI-THIEU-1 → QUA-TANG-1 (sau cùng).
- 11.11 (c) · Kho nội dung App KH cho `/admin` (ND-API-1, TRƯỚC khai trương): nhà riêng ở nhờ máy chủ POS (`/api/nd`, bảng nd_*, hợp đồng
  riêng); ai sửa nằm trong Cài đặt › Phân quyền (mặc định chủ quán); Lưu nháp → Cập nhật toàn bộ thành phiên bản mới, giữ mọi bản, quay lại
  được; khoá sao lưu chỉ đọc cho bản sao thứ hai. Màn nhân viên POS KHÔNG mở sửa chữ; chữ gửi tới khách vào Cài đặt POS (CHU-KHACH-1) và nhật
  ký thay đổi Cài đặt (NHATKY-CAIDAT-1) — cuối danh sách.
- 11.11 (c) · Voucher (VOUCHER-2): HAI loại, chọn ở mẫu — "Chia sẻ được" (ai cầm mã cũng dùng) / "Chỉ chính chủ"; voucher đã phát
  trước đây giữ chia sẻ được; mã khuyến mãi chung ai cũng dùng. Mỗi đơn tối đa MỘT voucher % (áp món / nhóm theo mẫu), voucher tiền nhiều
  cái trong giới hạn N. Mã in trên hoá đơn cho khách mới: chỉ người CHƯA có tài khoản, đăng ký LẦN ĐẦU mới nhập được → phát voucher vào
  tài khoản mới. Bài thử / bất biến cũ chỉ đổi số theo luật, không nới phép kiểm — rà thật kỹ.
- 11.11 (c) · Khách không tài khoản không đặt được đơn giao online; huỷ đơn giao của khách không tài khoản trả tiền mặt / CK vẫn chặn trên
  máy; chỉ khách lẻ đến quầy mới trả tiền mặt từ két (HUY-1 Q8).

## Đợt quyết định 12.11.2026 (chat bàn 36)
- 12.11 · Kết nối kho dữ liệu (KET-NOI-1, TRƯỚC khai trương): xem dữ liệu mà rớt kết nối thì máy tự thử lại; ghi tiền (thu tiền, đơn App,
  nạp tiền) gắn "mã lượt bấm" như Kho — rớt mạng tự gửi lại, bấm hai lần cũng chỉ ra MỘT đơn; ghi khác rớt thì báo lỗi, không tự ghi lại.
- 12.11 · VOUCHER-2 Q7: đơn từ VOUCHER-2 trở đi — gói / thẻ / nạp tính đã trả đủ giá, phần giảm của mã / voucher chỉ chia trên món (đền và hoàn
  tính theo đó); đơn cũ giữ cách cũ. Q9: mã in trên bill cho khách mới — chỉ SĐT có hồ sơ khách tạo SAU lúc in bill (khách quầy đã có SĐT từ
  trước thì không nhận); quầy nhập mã ở form "Thêm khách mới". Q10: voucher ship (tiền hay %) không tính là "voucher giảm %".

## Đợt quyết định 12–14.11.2026 b (chat bàn 36, ghi ở bàn 37)
- 12.11 · VOUCHER-2 Q8 + Q12: đơn CŨ giữ cách tính cũ (bài thử cũ giữ ca cho đơn cũ, thêm ca theo luật mới). Q14: màn Bán hàng có hàng chip voucher
  của khách ngay dưới ô mã (theo demo của chat); bill có dòng "Voucher" / "Giảm phí giao"; tem ly không đổi; số voucher tối đa mỗi đơn N mặc định 3,
  đổi trong Cài đặt.
- 13.11 · VOUCHER-2 Q16: tạo QR chuyển khoản thì voucher được giữ cho đơn đó; huỷ / hết hạn thì nhả lại. Q17: MỘT cách xét "voucher còn dùng được"
  cho cả chip ở quầy lẫn lúc chốt đơn. Q19: Đối soát ngày thêm hai dòng "Tiền voucher đã giảm" và "Giảm phí giao".
- 13–14.11 · VOUCHER-2 Q18 + Q21 + Q23 — khách mới không bị chặn oan: vẫn nhận mã in trên bill khi đủ CẢ BA: (1) đơn in bill là đơn của chính SĐT đó;
  (2) SĐT chưa có đơn nào trước đơn đó (không tính đơn đã huỷ); (3) hồ sơ khách tạo trong vòng 30 phút trước lúc in bill. Thiếu một điều → như Q9.
  Q22 (14.11): điểm của đơn mới tính đúng theo Q7 (gói / thẻ / nạp đủ giá, phần giảm chỉ chia trên món); đơn cũ không đổi.
- 13.11 · Đăng nhập sai (ND-API-1 Q-A, DANG-NHAP-2 — trước khai trương): tối đa 5 lần / 15 phút theo CẶP (tên đăng nhập + IP) và 20 lần / 15 phút
  theo IP; KHÔNG khoá tên đăng nhập trên mọi máy (người lạ gõ sai không khoá được nhân viên); câu báo chung, không lộ tên có tồn tại hay không.
  14.11: lấy IP THẬT của khách sau Cloudflare (Render luôn có Cloudflare đứng trước) — sửa MỘT chỗ ở cửa vào máy chủ, sửa luôn giới hạn lượt của App.
- 13.11 · Khoá sao lưu nội dung App (ND-API-1): không dán vào chat nào, cất thẳng vào GitHub Secret (chủ quán đã tạo + thử 14.11).
- 14.11 · **Thẻ hạng KHÔNG trả bằng số dư tài khoản** — cả tiền nạp, thưởng nạp, ví mẹ — ở quầy và trên App ("tránh gian lận vì nạp tiền được
  cộng tiền thưởng"). Đơn có thẻ thì CẢ ĐƠN không trừ số dư (muốn trả đồ uống bằng số dư thì tách đơn); thẻ chỉ trả tiền mặt (quầy) hoặc chuyển
  khoản. Đơn thẻ đã trả bằng số dư trước đó giữ nguyên. Máy chủ chặn (KH-NAP-1 — cùng luật "chỉ tiền thật" với nạp tiền 10.11).
- 14.11 · **Mua trên App chỉ thẻ hạng hoặc chỉ nạp tiền: tiền về muộn vẫn ĐỦ quyền lợi như tiền về đúng hạn** (QR đã hết hạn / đơn đã huỷ mà khách
  vẫn chuyển ĐÚNG số): nạp → cộng đủ cả thưởng nạp; thẻ → vẫn lên hạng — máy tự làm (KH-NAP-1). Không làm được (gói đã tắt, khách đã có hạng cao
  hơn, tiền lệch số) → tiền vào tài khoản như cũ, báo rõ quầy + khách. Đơn có đồ uống giữ như cũ. Thay luật KH-THE-1 09.11 (thẻ về muộn chỉ vào
  tài khoản, khách mua lại).
- 14.11 · VOUCHER-2 Q24: hai voucher "giảm theo món" cùng một món — voucher sau chỉ giảm trên phần CÒN LẠI của món đó; voucher không còn gì để giảm
  thì máy báo rõ, không lưu đơn (bỏ bớt voucher rồi lưu). Voucher giảm cả đơn giữ như cũ.

## Đợt quyết định 15.11.2026 (chat bàn 37)
- 15.11 · **Sao lưu tự động bằng Google Apps Script chạy TRONG tài khoản Google của quán** (thay "máy chủ đẩy lên Drive": "tài khoản máy" bị Drive của
  Gmail thường từ chối — lần thử trước của chủ quán). Script "TQD Sao Lưu Tự Động" ĐÃ CHẠY từ 15.11: mỗi đêm ~2–3 giờ sáng lấy nội dung App (khoá ndk_
  mới; khoá cũ ở GitHub đã thu hồi) → Drive TQD-SAO-LUU / App KH, mỗi app giữ 30 bản gần nhất; lỗi thì Google gửi email. POS thêm vào CÙNG script bằng
  một khoá riêng (SAOLUU-DEM-1, làm TRƯỚC khai trương) → TQD-SAO-LUU / POS. App KH bỏ KH-SL-1; không tạo kho GitHub sao lưu. Không xoá / đổi tên thư
  mục TQD-SAO-LUU và dự án "TQD Sao Lưu Tự Động" trên Drive.
- 15.11 · App SX không dùng cho quán nữa (chủ quán chuyển sang việc cá nhân) — không sao lưu SX, không làm phần SX.
- 15.11 · DANG-NHAP-2 gộp, chủ quán thử đạt (gõ sai 6 lần bị chặn; máy khác dùng 4G vẫn vào bình thường).
- 15.11 · VOUCHER-2 gộp (PR #95). Q24: hai voucher "theo món" cùng một món → voucher sau chỉ giảm phần CÒN LẠI của món đó; hết → báo "không còn món để
  giảm", không lưu đơn. Việc dọn VOUCHER-3 làm SAU khai trương (không lệch tiền).
- 15.11 · KH-NAP-1 duyệt kế hoạch: đơn App chỉ thẻ / chỉ nạp tiền về muộn → máy tự chốt, đủ quyền lợi (thẻ có hạng, nạp có thưởng), không thêm mục
  CẦN XEM ở Đối soát; xác nhận tay phiên App muộn vẫn chặn (tránh tạo đơn hai lần cho một khoản).
- 15.11 · Sao lưu bản 2: chat App KH giữ mã Apps Script; mọi bản sao lưu (dữ liệu, mã nguồn mỗi Chủ nhật, thiết kế) về Drive TQD-SAO-LUU;
  giữ theo tầng (7 ngày + 4 tuần + 12 tháng; mã nguồn 4 tuần + 6 tháng); lỗi thì Google tự email; chat POS soát phần khoá + phần POS (ĐẠT, 2 chỗ sửa).

## Đợt quyết định 16.11.2026 (chat bàn 38)
- 16.11 · KH-NAP-1 gộp (PR #96): khách tự nạp trên App bằng QR; thẻ hạng và gói nạp chỉ trả tiền mặt / chuyển khoản (quầy và App); đơn App chỉ thẻ /
  chỉ nạp tiền về muộn → máy tự chốt, đủ quyền lợi. Hợp đồng /api/kh v17 (thư App 16.11).
- 16.11 · Chat POS được đọc kết quả cổng GitHub và đẩy bản sửa lên nhánh `viec/*` khi máy ĐÃ DỪNG; tự sửa chỗ đỏ do thủ tục, đỏ do code thì báo chủ quán.
  Merge vẫn do chủ quán bấm; không bao giờ dùng "bypass rules". Sổ trên main vẫn đi bằng script chủ quán chạy (main chỉ nhận PR).
- 16.11 · Thử Ahamove ở một chat riêng (Opus) điều khiển Chrome qua Claude in Chrome, theo `claude/LUAT_THU_AHAMOVE.md` (Project): chỉ bản thử
  (khoá `sk_test_`, POS hiện "bản thử"), không nhập khoá / mật khẩu / OTP, không bấm Go-live, chỉ khách thử, bước có tiền hỏi chủ quán từng lần,
  không sửa code. Lỗi tìm được → chat POS mở phiếu. Bản thật chỉ mở sau khi chạy đạt tab Kiểm thử của Ahamove. (đổi 16.11 sau: bỏ chạy tab Kiểm thử — không phải điều kiện có khoá thật)

## Đợt quyết định 17.11–01.12.2026 (chat bàn 39–43, ghi ở bàn 44 — SO-QUYET-DINH-1)
Dòng cũ bị thay đã ghi "(đổi …)" tại chỗ. Bản thử chủ quán duyệt nằm trong `viec/<MÃ>/` của từng việc.

### Kho — bán, pha chế, nhận / xuất, kiểm kê
- 17.11 · Tách hẳn SX: POS chủ động hoàn toàn bằng kho của POS; từ SX chỉ lấy DANH SÁCH (nguyên liệu, món, công thức), không lấy tồn.
- 17.11 · Không đủ hàng thì KHÔNG bán (thay 26.10 "ghi âm"): món làm sẵn phải có thành phẩm mới bán; món chưa có công thức không bán; món pha
  tại chỗ có công tắc theo từng món cho / không cho bán khi thiếu nguyên liệu. Bán online cũng vậy; lỡ bán thì POS cảnh báo, hoàn vào ví khách,
  App báo khách. Topping cũng làm sẵn, quản lý trong kho POS (thay "qua kho SX" 22.10).
- 18.11 · Sửa phiếu pha chế khi lô đã bán: có lý do + chủ quán duyệt (hoặc chủ quán cấp quyền cho quản lý), ghi nhật ký. Cà Phê Đen tạm 16 g / ly.
  Chấp nhận KHO-3a làm số câu CSDL mỗi lần thu tăng ~65 %.
- 26.11 · Kho gọn (KHO-GON-1/2): "Việc hôm nay" ở đầu Kho — việc cố định có thứ tự + giờ hạn + Sửa, việc phát sinh; quán 1 ca (bật 2 ca sau);
  chủ / quản lý thấy "Diễn biến hôm nay" + chấm đếm tin mới; bàn giao ghi chú từng dòng + ghi chú chung; ảnh hoá đơn nhận hàng tự thu nhỏ.
- 26.11 · **Kiểm kê: TỐI ĐẾM MÙ, SÁNG THẤY SỐ** (thay 26.10 "đếm mù + quản lý duyệt"): tối không hiện số máy; sáng nhận bàn giao thấy số tối qua
  chốt để so; lệch có hiệu lực ngay + cảnh báo cam cho chủ quán. Số ca / cho quản lý chỉnh tay: chỉ chủ quán đổi.
- 27.11 · **Nhận hàng: AI nhận cũng cộng kho NGAY** (người nhận chịu trách nhiệm, có nhật ký / Diễn biến) — thay "phiếu nhận cần người KHÁC duyệt".
  **Xuất:** chủ / quản lý ngay; nhân viên chờ duyệt, TRỪ KHI bật công tắc "Nhân viên xuất kho không cần duyệt" (mặc định tắt, chỉ chủ quán đổi).
  Thẻ nguyên liệu: thấy tồn + Nhập / Xuất tại chỗ, nút quay lại về đúng chỗ đang làm.
- 28.11 · KHO-GON-1 Q13–Q14: khoá kết quả pha chế MỘT luật theo MÓN + giờ cho mọi lần chốt (kiểm kê, bàn giao, chỉnh tay); chỉnh tay luôn để dấu
  vết theo món, kể cả gõ đúng số máy.
- 28.11 · KHO-GON-2: thiếu nguyên liệu → CHẶN phiếu pha chế (màn + máy chủ, lúc tạo / duyệt; chủ quán sửa phiếu cũ không chặn) — thay KHO-2a
  "ghi âm". Pha món Làm sẵn trừ lô. Gói trà định lượng = thành phẩm làm sẵn: làm gói xuất thảo dược ra lô gói; pha từ gói chỉ trừ gói.
- 29.11 · Giữ tên "Điều chỉnh tồn tay" (ghi rõ để làm gì). Gõ số kho chọn được đơn vị (g / kg, ml / lít, gói / chai theo quy cách đóng gói); thùng gõ
  theo gam; kiểm kê tối / bàn giao sáng có ô chọn đơn vị. **Giá nhập theo trọng lượng** (đ / kg, đ / lít) dù nhận theo gói (KHO-DON-VI-1).
- 29–30.11 · Hao hụt (HAO-HUT-1): công thức ghi đúng lượng thật (không cộng hao hụt); ngưỡng 3 % chung, nhóm Rau củ quả 5 %, % ba cấp (chung /
  nhóm / từng nguyên liệu) đặt ở Cài đặt kho, CHỈ chủ quán đổi; % tính trên LƯỢNG ĐÃ DÙNG, trong ngưỡng không báo; đồ pha bỏ đi tính là đã dùng;
  bảng hao hụt ra tiền theo GIÁ LÚC KIỂM (ghi vào ảnh chốt); chỉnh tay giữa ngày giữ như cũ. Hao hụt vào màn Đối soát: SAU khai trương.
- 29.11 · Bỏ hẳn "Nhập từ SX" (dữ liệu đã nhập giữ nguyên).
- 30.11 · Thẻ nguyên liệu gọn (KHO-THE-1, bản thử RLVpSajf667opThhaJ1J4g): một thẻ = tên · nhóm · đơn vị · nhà cung cấp · ảnh · đang có + Nhập
  (giá / hạn / NCC theo từng lô, điền sẵn theo lô trước) · lịch sử lô có SỐ LÔ ngay trong thẻ; đơn vị và nhà cung cấp gõ một lần thành lựa chọn sẵn
  (gói / hộp hỏi một lần "1 gói = ? g"); bỏ 3 ô đơn vị, tồn tối thiểu (về Cài đặt kho), ghi chú khỏi thẻ; GIỮ luật 17.11 chưa công thức không bán
  (dòng đỏ / xanh ở màn món); tạo nguyên liệu ngay trong công thức (chỉ chủ quán); Tồn kho hiện lô / hạn + nút; nút sắp xếp; ảnh mỗi nguyên liệu.
- 01.12 · Màn "Thêm món" có ô ảnh ngay tại đó (không phải lưu xong mới thêm ảnh).

### Món, nhóm, topping
- 26.11 · TOPPING-1: **bán topping riêng = CÓ**; **mã giảm / voucher % áp cả topping**; Flash chỉ giảm topping khi topping có trong Flash; voucher
  theo nhóm gồm topping của ly, "giảm 1 món" chỉ tính ly; đền theo ly gồm topping.
- 29.11 · Món & công thức (bản thử 6KFgiDcinVBsxxyu9KaPa1, KHO-MON-1): Kho hai tầng (việc hằng ngày + "Thiết lập"); chỉ MỘT loại nhóm (= nhóm màn
  Bán hàng); một màn sửa món một nút Lưu, thanh Lưu chỉ hiện khi có sửa; "Bán theo" mặc định ly · chai · gói · phần + "Khác" tuỳ chỉnh; bỏ ô Thứ
  tự (dùng ↑ ↓); "Tính nguyên liệu pha: N <đơn vị>" đi liền số gam; ghi chú nhanh xuống cuối.
- 29.11 · **Topping chỉ là nhóm Topping** (bỏ ô Loại): nhóm Topping cố định, không xoá / đổi tên (khoá ở máy chủ); máy hỏi trước khi chuyển topping
  đang dùng ra nhóm khác; topping có "Bán riêng như một món" + tick "Món được thêm topping này".
- 29.11 · Số phần mỗi topping trong một ly: mặc định tối đa 10, chỉnh 1–20 ở Cài đặt (chặn gõ nhầm); trường `topping_toi_da_phan` luôn là số.
- 30.11 · KHO-MON-1 Q1a–Q6: "% lệch cho phép" theo nhóm món · tab Pha chế / Tồn kho xếp theo nhóm món · khoá công tắc nhóm Topping · topping bán
  riêng nằm dưới nhóm Topping · hỏi khi rời màn chưa lưu · nhân viên không có tab Nguyên liệu · nhóm cũ đổi thành "Topping (cũ)".
- 27.11 · Ảnh món chỉ ở Turso, KHÔNG vào sao lưu Excel; 28.11 ảnh hoá đơn nhận hàng cũng không vào Excel.

### Giao diện
- 28.11 · Mọi màn luôn vừa khít điện thoại / máy tính bảng / máy tính. GIỮ màu đỏ / vàng / kem; hướng "sơn mài + bill giấy"; khẩu hiệu Tứ Quý
  Đường = "Đông Y Dưỡng Thể". Làm đẹp chia đợt: đợt 1 phần nhìn (trước khai trương) · đợt 2 bố cục từng màn (sau khai trương, sửa bản mẫu trước).
- 29.11 · Nút ← ở trên cùng mọi màn con; rà chụp mọi trang ở 3 cỡ màn, sửa một lượt.
- 30.11 · Điện thoại: "Bán hàng" ở giữa thanh dưới, menu "Thêm" bên phải (bản thử 8SLZBjCqGTuP78HA2RZkM9, GIAO-DIEN-5 mục D).
- 30.11 · Quản lý chỉ còn người · tiền · khuyến mãi · cài đặt quán; thứ thuộc kho (món, nhóm & giá bán, nguyên liệu, định mức, cài đặt kho, in
  phiếu kho) về Kho › Thiết lập (bản thử Nagp8AgsDguP5LEKRo4eX3, GON-MENU-1).
- Bản thử cho chủ quán luôn là MỘT trang HTML bấm được (không dùng phần thiết kế); câu hỏi đặt ngay dưới hình liên quan.

### Tài khoản App, đặt đơn, giao hàng
- 29.11 · MATKHAU-1 Q1–Q5 theo `viec/MATKHAU-1/trang_thai.md` (Q4 sao lưu bỏ cột băm mật khẩu; Q5 che băm trong nhật ký dọn).
- 29.11 · KH-MUA-2: "Nhận đơn" = "Đang làm" (Cách 1); giữ câu "không hoàn" cho giao thất bại do khách.
- 30.11 · Ahamove KHÔNG có API gợi ý địa chỉ → địa chỉ giao làm "cách 2" VĨNH VIỄN (thay 04–06.11): ô có cấu trúc (số nhà + ngõ / ngách + đường ·
  phường · quận Hà Nội), số nhà và ngõ PHẢI nằm trong địa chỉ gửi Ahamove (tòa / tầng / lời dặn vào ghi chú), khách / nhân viên xác nhận chữ
  Ahamove hiểu + km + phí rồi mới thanh toán (`TRA_LOI_POS_30112026c.md`). Sau khai trương: máy chủ tự nối ", Hà Nội" khi thiếu; dọn mã chờ khoá gợi ý.
  (đổi 01.12 cho QUẦY: màn xác nhận hiện "Cách quán X km · phí" thay dòng "Ahamove hiểu" — GIAO-LOI-1; App KH giữ nguyên)
- 16.11 · Thử Ahamove chỉ để xem quán thao tác thật có mượt; các bài trong tab Kiểm thử của Ahamove KHÔNG phải điều kiện có khoá thật — bỏ chạy.
- 18–26.11 · GIAO-4: Ahamove báo phí 0đ (kể cả `total_price` 0 mà `total_fee` > 0) → chặn, quầy báo phí lại.

### Thứ tự việc, hạ tầng
- 29.11 · Khai trương T7 05.12.2026, App KH ra mắt cùng ngày. Đổi quà (DOI-DIEM-1) KHÔNG chặn khai trương — "cứ làm theo thứ tự công việc để hoàn
  thành app nhanh nhất": DOI-DIEM-1 → QUET-2 → GIOI-THIEU-1 → QUA-TANG-1 khi có làn rảnh.
- 19.11 · POS chạy kho Turso `pos-tqd` (Virginia), bỏ kho Tokyo. Nâng Render Starter + Turso Developer trước chạy thử. Đổi biến môi trường Render
  chỉ có hiệu lực sau một lần TRIỂN KHAI ("Save and deploy"). UptimeRobot + SUC-KHOE-1 để CUỐI danh sách (nhắc khi xong hết việc khác).
- 01.12 · Làn Sonnet: GON-MENU-1 trước GIAO-DIEN-5 (gọn đúng chỗ chủ quán dùng hằng ngày), rồi BAO-MAT-POS-1.

## Đợt quyết định 01.12.2026 chiều (chat bàn 44 — SO-QUYET-DINH-2)
- Kho · KHO-THE-1 1A (đổi 31.10): nhận hàng có giá → giá nhập + hạn dùng của nguyên liệu tự theo lô mới nhất; ảnh nguyên liệu 320 px ≤ 23 KB (nằm trong sao lưu);
  quản lý không tạo nguyên liệu trong công thức; chỉ chủ / quản lý thêm đơn vị · nhà cung cấp · nhóm khi nhập; món hết hàng có dòng vàng riêng.
- Kho · KHO-SUA-LOAT-1 (bản thử 7KniQwymzMznWXs1ZmTwsK): sửa nguyên liệu từng cái hoặc cả loạt (bảng trong POS); AI sửa cũng có lý do + nhật ký (một lý do / lượt;
  nhật ký hiện trong thẻ); không sửa "Đang có" trong bảng (tồn chỉ đổi qua phiếu / kiểm kê / chỉnh tồn tay) (đổi 03.12: SỬA được "Đang có" trong bảng = chỉnh tồn hàng loạt — KHO-SUA-LOAT-2,
  xem đợt 02.12 chiều – 03.12); sửa giá = "giá hiện hành", lô giữ giá lúc mua; không cột
  đơn vị; nhà cung cấp có màn riêng, sửa cũng lý do + nhật ký; quyền kho (sửa nguyên liệu & NCC, chỉnh tồn tay, xuất không cần duyệt) gom về "Ai được làm gì";
  CHỈ chủ quán lưu "Ai được làm gì". Ngưỡng "báo sắp hết" chỉ ở bảng sửa loạt (bỏ khỏi Cài đặt kho).
- Gọn chỗ (mỗi thứ một chỗ — GON-MENU-2): nhóm món CHỈ quản lý ở Kho › Món & công thức (công tắc hiện quầy / App + số phần topping vào nút sửa nhóm); tab "Nhóm &
  giá bán" → "Giá bán"; bỏ lối tắt "Ở Kho và Khách hàng" khi tìm trong Quản lý; Báo cáo / Đối soát chỉ ở "Hôm nay"; Hoàn tiền chỉ ở Đơn hàng; `/settings` không thẻ →
  Quản lý; Quản lý còn 4 khối (Khách & thẻ · Khuyến mãi · Nhân viên · Cài đặt quán). Kho: nút ⚙ Thiết lập rõ, ở Thiết lập ẩn hàng việc hằng ngày + "← Việc hằng
  ngày". Mọi màn theo kiểu giao diện mới (không chỉ sửa chỗ vỡ).
- Giao hàng: địa chỉ App = chữ "<số nhà, ngõ, đường>, <Phường MỚI>, Hà Nội" + nút GPS "Lấy địa chỉ giao hàng bằng vị trí của tôi" (Plus Code đầy đủ ở CUỐI `dia_chi`);
  KHÔNG bản đồ kéo ghim, ô gợi ý, "báo phí 2 phường", "quán gọi xác nhận". Ahamove: mã giảm phí ship tự gắn vào đơn giao khi tiền món khách thật trả ≥ X (GIAO-MA-1,
  SAU khai trương, cài trong Cài đặt › Giao hàng).
- App iPhone (KH-IOS) 1a 2a 3a: XOA-TK-1 (Opus, chờ duyệt kế hoạch) · THONG-BAO-1 (Opus) · WALLET-1 (Sonnet) — nhánh riêng, gộp sớm nhất tối CN 06.12; nộp Apple
  07.12 với XOA-TK-1. Hợp đồng ở mục "Đã hẹn" của HOP_DONG_API_KH.md. Nguồn `capacitor://localhost` thêm vào CORS `/api/nd` (cùng PR XOA-TK-1).

## Đợt quyết định 01.12 tối – 02.12.2026 sáng (chat bàn 44 — SO-QUYET-DINH-3)
- 01.12 17:32 · Lỗi Ahamove ở quầy: Ahamove bận / mất kết nối → "Máy chủ Ahamove đang bận — đợi 1 phút rồi bấm lại"; chỉ khi Ahamove không nhận địa chỉ mới bảo sửa
  địa chỉ (GIAO-LOI-1, #127).
- 01.12 19:10 · Duyệt kế hoạch ba việc iPhone ("đồng ý hết"): XOA-TK-1 Q1–Q9 (còn yêu cầu hoàn đang chờ → chặn xoá bằng `CON_DON_DANG_LAM`; tiền về SAU khi xoá
  vẫn ghi sổ, quán xử lý tay nếu khách liên hệ; sự kiện ngân hàng chỉ thay SĐT; công tắc xoá tài khoản chỉ chủ quán đổi) · THONG-BAO-1: NGOẠI LỆ §2 — bảng máy nhận
  thông báo ở nhờ CSDL POS (khuôn /api/nd), chuyển đi khi App có máy chủ; `{ma}` trong tin = số bill; chỉ nhận 4 dịch vụ đẩy · WALLET-1 thư viện passkit-generator,
  THONG-BAO-1 thư viện web-push (chat cài vào package.json vì người gác chặn máy cài).
- 01.12 19:10 · KHO-THE-1 Phát hiện: huỷ phiếu nhận GIỮ giá nhập; lô 0 đ KHÔNG kéo giá nhập về 0; ảnh nguyên liệu tự hạ chất lượng như ảnh món (đưa vào KHO-SUA-LOAT-1).
- 02.12 07:38 · XOA-TK-1 Q10 = a: chấp nhận ca hiếm (khôi phục file sao lưu chụp đúng lúc SĐT mới đang đăng ký có thể đưa SĐT khách đã xoá trở lại), ghi theo dõi.
- 02.12 07:38 · Đơn App giao tận nơi: nhân viên rà và bấm "Xong" lúc rảnh giữa ca / cuối ca → giữ luật "đơn chưa Xong chặn khách xoá tài khoản".
- 02.12 07:38 · GIỮ tạo nhóm nhanh ngay trong form thêm món (cùng màn Món & công thức).
- 02.12 07:54 · Ngày nghỉ lễ / Tết: dùng "Ngày nghỉ đặc biệt" ở Giờ mở cửa. CUỐI DANH SÁCH (sau khai trương): thêm "từ ngày – đến ngày" (một dòng) và "ngày giờ đặc
  biệt" (mở muộn / đóng sớm một ngày). Điều kiện: máy chủ POS tự tính quán mở / nghỉ và trả theo dạng App đang đọc → App web và App iPhone đúng mà KHÔNG phải ra bản App mới.
- 02.12 07:54 · Mọi việc đụng App phải tính App iPhone: thứ App iPhone nhận qua dữ liệu POS / gói tự cập nhật thì không cần bản mới; thứ cần "ruột" App (micro, tiếng
  thông báo riêng…) đi theo bản App Store kế tiếp.
- 02.12 08:07 · Âm thanh: làm TIẾNG QUẦY trước (AM-THANH-1 — Quản lý › Âm thanh: tải tiếng ngắn ≤ 100 KB, tối đa 12, gán cho từng việc ở quầy; chuông đơn App dời vào
  đây). Tiếng trên App khách + khách tự ghi âm làm chuông (tệp chỉ trên iPhone khách, không tốn dung lượng quán; trình duyệt không đổi được tiếng thông báo) → bản cập nhật
  sau, đi cùng bản App iPhone có thông báo.

## Đợt quyết định 02.12 chiều – 03.12.2026 trưa (chat bàn 45 — SO-QUYET-DINH-4)
- 02.12 14:55 · Màn khách lúc rảnh: trang Thực đơn phải đẹp, có ảnh. 03.12 07:22 ("triển khai hạng mục đang chờ" — theo đề xuất bàn 44): món hết hàng ẨN HẲN · 8 món /
  trang (ngang 4×2, dọc 2×4), mỗi trang một nhóm, tiêu đề = tên nhóm · bỏ topping · món chưa có ảnh = khung kem + chữ cái đầu · làm trước khai trương (MAN-KHACH-MENU-1, #137).
- 02.12 · Tiếng báo tải lên: tệp quá nặng báo "Tệp nặng n KB, tối đa 100 KB…"; câu "Tiếng dài quá" giữ "dưới 5 giây" (máy nhận tới 6 giây, chừa 1 giây) (#133).
- 02.12 · Bảng tiến độ chung POS · App KH · App iPhone: MỘT link cố định; chức năng ghi lời thường, có %, việc đã xong, nút "Đã làm" của chủ quán, mục cuối "Để sau khai
  trương" kèm biểu đồ; chat phụ trách cập nhật ngay sau mỗi bước.
- 02.12 17:12 · Chính sách riêng tư (NĐ 356/2025): làm ô đồng ý lúc đăng ký App; trang chính sách viết đúng sự thật; xoá tài khoản là xoá THẬT (địa chỉ, toạ độ, tên / SĐT
  người nhận trên đơn giao cũ — XOA-TK-1 đã đủ); GIỮ nút lấy vị trí giao hàng (App báo "vị trí là dữ liệu nhạy cảm" trước khi lấy).
- 02.12 17:27 · DONG-Y-1 (đồng ý đề xuất POS): POS lưu "khách đồng ý bản số mấy, lúc nào" trong sổ CHỈ THÊM DÒNG (id khách, không SĐT / tên) · KHÔNG ghi đồng ý ở quầy
  (nhân viên không đồng ý thay khách) — khách quầy tạo hộ được hỏi khi mở App lần đầu · xoá tài khoản GIỮ dòng đồng ý · App KH giữ nguyên văn mọi bản chính sách, POS chỉ
  ghi số · lúc đầu TUỲ CHỌN (App bản cũ vẫn đăng ký được), ~1 tuần sau bật bắt buộc (`CHUA_DONG_Y`), ngày bật do chủ quán chốt · App gộp TRƯỚC, POS gộp DONG-Y-1 sau.
  Duyệt kế hoạch 19:15: chỉ ghi khi số bản LỚN HƠN số đã lưu (cả ba cửa); không trigger CSDL.
- 03.12 06:46 · Trùng số bước nâng cấp ("đơn giản hoá và triệt để"): bộ kiểm chặn trước khi gộp + máy chủ báo lỗi (kho 503, quầy vẫn bán) thay vì bỏ qua im lặng
  (BUOC-KHOA-1, #136). Số bước đã dùng / dành: 044–049; việc mới từ 050.
- 03.12 07:22 · Bảng sửa hàng loạt nguyên liệu (KHO-SUA-LOAT-2): SỬA được "Đang có" = gõ SỐ THẬT, máy tính chênh, ghi như "Chỉnh tồn tay" (phiếu KK, Diễn biến, lý do);
  lưu chung một nút + một lý do, một dòng lỗi thì cả lượt không lưu; quyền = "Chỉnh tồn tay" (chủ quán luôn, quản lý khi được tick, nhân viên không) — không quyền thì
  chỉ xem; tồn đổi giữa chừng → báo đúng dòng. Ô "Chọn tất cả" = tick mọi dòng ĐANG HIỆN. Bấm chữ "Tên" đảo A→Z / Z→A. Duyệt kế hoạch 08:10: ô "Đang có" hiện số
  máy dùng (gồm phiếu chờ, có chữ nhỏ); gõ bằng số đang hiện = không sửa; gõ theo đơn vị đang hiện (gói / chai dùng Chỉnh tồn tay ở thẻ).
- 03.12 08:10 · Tài khoản mặc định (BAO-MAT-POS-2): chỉ tạo admin / admin123 khi máy MỚI TINH (chưa có tài khoản nào) — quầy đã có người dùng không bao giờ tự thêm tài
  khoản; bỏ dòng in "admin / admin123" mỗi lần khởi động. Dữ liệu lạ gửi lên chỉ bị báo lỗi, không làm sập máy chủ.
- 03.12 11:06 · GitHub chặn mặc định `pull_request_target` trên kho công khai từ 02.12 → chủ quán tạo Settings › Actions › Policies › "Cho phep cong PR" (Active, mọi
  workflow, cho phép mọi sự kiện kể cả pull_request_target). Cổng PR tự chặn PR từ fork; chỉ chủ quán có quyền ghi kho.

## Đợt quyết định 10.12.2026 (chat bàn 50 — SO-QUYET-DINH-5b)
- 10.12 19:25 · Khai trương T2 14.12 (lịch ở `LICH_KHAI_TRUONG.md`, mục "Lịch 10.12.2026"). Việc đang làm đều gộp TRƯỚC khai trương, không cắt phần.
- 10.12 15:53 · Nhãn món (NHAN-MON-1): bộ ban đầu Mới · Hot · Bán chạy · Đặc biệt, chủ quán thêm / bớt / sửa tên, màu ở Cài đặt; mỗi món tối đa 2 nhãn; tích ở trang
  món; hiện ở màn Bán hàng (quầy), App và web. "Mới" vẫn tự bật theo số ngày món mới.
- 10.12 16:10–16:18 · Thông báo ưu đãi (THONG-BAO-KM-1): chỉ chủ quán "Gửi thử", ô SĐT điền sẵn số quán, sửa được · ô chỉnh "tối đa n tin / khách / ngày" (1–5, mặc
  định 2) + giờ không gửi (mặc định 21:00–08:00) + tích "Bỏ giới hạn giờ gửi" — chỉ chủ quán sửa · máy chủ lỡ giờ hẹn thì gửi bù dù trễ, TRỪ tin có giờ kết thúc
  (Giờ vàng) đã qua; rơi vào giờ yên lặng thì chờ · tin hẹn giờ có nút Sửa (quản lý trở lên; sửa chữ, giờ, nhóm khách — trước lúc bắt đầu gửi) · tới giờ mà công tắc
  "Gửi thông báo cho khách" tắt thì không gửi, bật lại không tự gửi · "Tin quán" có tính vào giới hạn · bảng tin vào file sao lưu Excel, khôi phục không ghi đè.
- 10.12 16:26 · Mã săn sale làm luôn: tích "Hiện trên App" ở màn Mã giảm giá; App hiện mã còn hạn, còn lượt (hết thì tự ẩn); khách dùng qua ô mã giảm sẵn có — mọi
  điều kiện và đếm lượt giữ ở máy chủ.
- 10.12 16:26 · Voucher (VOUCHER-3): voucher chưa đủ điều kiện / giảm 0đ thì MỜ, KHÔNG cho chọn, ghi lý do ngay dưới theo điều kiện cài trong Mẫu voucher (vd "Áp dụng
  cho đơn từ 100.000đ") — ở quầy và App; máy chủ vẫn không tiêu voucher không giảm được. Hai voucher theo món chồng nhau: trừ trước ở món ít voucher sau dùng tới
  (kết quả không phụ thuộc thứ tự bấm món). Ô "Tối đa N voucher / đơn" giữ quyền "Cài đặt quán".
- 10.12 18:52 · Đồng ý Chính sách (DONG-Y-2): khách cũ chưa đồng ý bị chặn TRONG APP ở đặt đơn, nhận điểm bằng mã bill, nhận ưu đãi khách mới, đổi điểm lấy quà, nạp
  gift card (đúng câu Chính sách bản 3 Điều 3); khi khách bấm, App giải thích "cần đồng ý Chính sách để tiếp tục" và mở màn đồng ý, đồng ý xong làm lại thao tác.
  Quầy không đổi. Khách mới phải tích ô đồng ý lúc đăng ký (chặn ở bước nhập mã 6 số).
- 10.12 16:10 · Duyệt kế hoạch theo đề xuất: HUY-LIEN-2 (người có quyền Huỷ đơn gửi chủ quán duyệt; đơn đổi giữa chừng → yêu cầu hết hiệu lực) · CAN-DUYET-2 (mọi nhân
  viên gửi xin duyệt chỉnh ví / Kim Cương / huỷ gift card; tự hết hạn 4 giờ; sổ ghi người duyệt kèm "xin: <tên>"; quản lý được cho duyệt thay dùng mật khẩu đăng nhập) ·
  NHATKY-CAIDAT-1 (nhật ký mọi chỗ cài đặt; nút Khôi phục 8 chỗ; Giờ vàng khôi phục từng mục) · DON-THU-2 (đơn thử như chưa từng bán, App hiện "Đã huỷ"; làm sau
  HUY-LIEN-2) · TAM-DUNG-BH-1 (nút gọn trên điện thoại, dùng chung kết quả thanh trạm in) · SO-DIA-CHI-1 (12 câu theo đề xuất; bill / tem không in mã vị trí; Phường /
  Xã không bắt buộc; quầy chỉ thêm / sửa chữ địa chỉ, không đổi mặc định).
- 10.12 15:06 · Chính sách bản 3: chỗ nói thiết bị chung dùng "máy" (áp cả máy tính), giữ "điện thoại" khi nói đúng điện thoại.

## Đợt quyết định 11.12.2026 (chat bàn 50 — SO-QUYET-DINH-6)
- 11.12 12:28 · **Cỡ ly (CO-LY-1, làm trước khai trương):** chủ quán tự đặt danh sách cỡ (mặc định Thường + Lớn), từng món chọn cỡ bán; giá riêng từng cỡ
  từng món; kho trừ theo MỘT hệ số mỗi món (vd Lớn = 1,4 × công thức Thường); quầy: thẻ món có nút M / L bấm là vào giỏ (đổi bản mẫu được). Chat chọn
  cách an toàn (chủ quán không phản đối): Giờ vàng "giá còn lại" → cỡ Thường = giá GV, cỡ khác giữ chênh lệch; lấy món từ gói chỉ cỡ Thường.
- 11.12 12:28 · **Giảm giá theo đợt (GIAM-DOT-1, làm trước khai trương):** đợt có tên, từ ngày – đến ngày, Quầy / App / cả hai; mỗi món % 1–90; ô
  "+ Hạng thẻ" MẶC ĐỊNH TÍCH (chủ quán: "thường thì hạng thẻ áp chồng lên khuyến mãi, trừ khuyến mãi quá cao như flash sale / sale 40–50%" — % ≥ 40
  màn nhắc, không tự bỏ). Có tích: hạng giảm tiếp trên giá đợt. Không tích: khách có hạng được mức lợi hơn (đợt HOẶC hạng, không cộng). Trùng Giờ vàng:
  giá thấp hơn, không cộng. Mã / voucher tính tiếp trên giá sau đợt. Một món hai đợt → đợt giảm nhiều hơn, màn cảnh báo. App "Ưu đãi nhiều nhất": chỉ
  món đang giảm (đợt hoặc Giờ vàng), xếp theo % giảm THẬT theo hạng của khách đang đăng nhập. Chat duyệt kế hoạch 13:10: topping vào đợt được (như
  Giờ vàng); không xoá đợt, chỉ Tắt; nút ở nhóm Khuyến mãi ngay sau Giờ vàng.
- 11.12 12:55 · **Điều kiện giao dịch chung — bản chốt** (`claude/DIEU_KIEN_GIAO_DICH_CHUNG_v4_CHOT.md`, 13 Điều): Điều 4 "không phải là thuốc" giữ; Kim
  Cương "hiện do quán cấp theo chính sách từng thời kỳ" + 7.5 quán được thêm / bớt / đổi hạng, mở / ngừng bán, đổi quyền lợi (khách không mất hạng
  đang có); MỌI khoản hoàn: vào tài khoản, hoặc tiền mặt / chuyển khoản theo thoả thuận với quán (khách không tài khoản: tiền mặt hoặc chuyển khoản).
  Khai trương hoàn theo cách máy đang có; sau khai trương làm việc POS chọn tiền mặt / chuyển khoản có ghi sổ, chủ quán hoặc quản lý duyệt.
- 11.12 12:55 · Chính sách riêng tư bản 3 mục 2.6: thêm đoạn "mã nhận thông báo gắn với máy" (máy dùng chung — chủ quán chọn A: máy chuyển sang người
  đăng nhập sau ở trạng thái TẮT thông báo; POS không cần việc mới — UNIQUE (loai, dia_chi) đã chuyển chủ).
- 11.12 09:50 · Chân trang web: thông tin hộ kinh doanh đầy đủ chỉ ở Trang chủ; trang khác bỏ chân trang (App KH làm, không đổi `/api/kh`).

## Đợt quyết định 11.12 chiều – 12.12.2026 (chat bàn 50 — SO-QUYET-DINH-7)
- 11.12 16:11 · **Câu "Không phải thuốc"** (App KH làm): trang món — ô vàng ngắn ngay dưới nhãn, không "Xem thêm": «Nhãn tham khảo theo dưỡng sinh.
  Không phải thuốc, không thay việc chữa bệnh.» Trắc nghiệm — chỉ ở màn kết quả: «Kết quả để tham khảo, không phải chẩn đoán bệnh.»
  (18:50: App hiện ô này ở cả món có "Hợp: thể…" hoặc "Công dụng:", không chỉ món có nhãn.)
- 11.12 16:15 · **Nhãn món (NHAN-MON-1):** giữ 4 nhãn Mới · Hot · Bán chạy · Đặc biệt; tối đa 2 nhãn / món; có chip ở màn Bán hàng; làm trước khai trương.
- 11.12 18:58 · **Sổ địa chỉ quầy (SDC-MA-1):** quầy dán mã vị trí khách gửi → tách mã, lưu làm vị trí của địa chỉ (không bị xoá), báo phí theo đúng km.
- 11.12 · Chat tự quyết khi ghép (ghi để chủ quán biết): % đợt giảm áp cho MỌI cỡ của món; giá từng cỡ ở quầy và App tính theo luật B (đợt + hạng).
- 12.12 07:54 · **Màn Bán hàng trên điện thoại (HIEN-THI-1):** thanh "Xem giỏ" và mọi nút cuối màn không bị thanh điều hướng đáy / nút giỏ tròn che; rà soát
  hiển thị mọi màn chính trên điện thoại.
- 12.12 18:46 · **Nút tạm dừng in đơn App (TAM-DUNG-BH-2):** ghi rõ trạng thái + việc khi bấm — "Đang in · bấm để tạm dừng" / "Đang tạm dừng · bấm để in"
  (đổi bản mẫu `ban_mau_pos/` cho đúng nút này). 19:56: **đổi luôn** chữ nút ở trang Trạm in cho khớp.

## Đợt quyết định 13.12 – 14.12.2026 (chat bàn 51 — SO-QUYET-DINH-8)
- 13.12 15:15 · **Lùi khai trương 1 tuần → thứ Hai 21.12.** Các việc trước để "sau khai trương" làm luôn; xong việc nào gộp ngay việc đó.
- 13.12 15:30 · **Việc còn lại sau khai trương (trả lời 10 câu):** hết lượt dùng thì chờ lượt mới (thứ Tư 16:00) rồi tự chạy tiếp mọi việc
  đang chờ · KENH-1 (bán trên sàn) chạy từ thứ Tư, 10 câu K2–K11 chọn theo đề xuất A.
- 13.12 15:30 · **Hoàn tiền (HOAN-TIEN-2, DIEMHOAN-1):** thu lại điểm theo tỉ lệ phần tiền hoàn, không bao giờ âm, có ghi nhật ký · yêu cầu hoàn
  vào "Cần duyệt" + PIN; người gửi CHỌN người duyệt (không phải mọi quản lý cùng thấy), chủ quán thấy hết.
- 13.12 15:30 · **Tặng điểm / voucher bằng tay (TANG-TAY-1):** quản lý làm được nếu được trao quyền tự quyết; không có quyền thì gửi yêu cầu tới
  chủ quán; mọi lần đều ghi nhật ký.
- 13.12 15:30 · **Hệ số điểm theo món (DIEM-HESO-2):** ×1 tới ×5 từng món, có ô cài đặt để chỉnh.
- 13.12 15:30 · **Giờ vàng hiện trước (GV-TRUOC-1):** App cho khách thấy món sắp có giá Giờ vàng, hiện mờ + "Mở lúc HH:MM"; KHÔNG làm nút "Nhắc
  tôi". Tới giờ chỉ món còn hàng sáng lên, món đã hết hiện mờ "Đã bán hết" (theo số còn thật lúc đó). Đồng bộ quầy · App KH · iPhone.
- 13.12 15:30 · **Mã trên bill (P20d):** giữ như hiện tại; bỏ luật ghi 02.10.
- 13.12 15:30 · **Nhiều hộ kinh doanh (DONVI-1):** làm sẵn (sau này chỉ điền thông tin) + cài đặt tự đổi hộ theo khung giờ (vd 06:00–11:59 hộ 1,
  12:00–19:00 hộ 2), nối liền nhau, không có khoảng trống.
- 13.12 15:39 · **Tên trong quầy (GIAO-DIEN-6):** tab "Quản lý" đổi thành tab **"Cài đặt"**; nút "Giờ mở cửa" thành **"Thông tin quán & giờ mở
  cửa"**; bảng "Gắn nhu cầu cho món" giữ hàng tiêu đề đứng yên khi kéo trang.
- 13.12 16:26 · **Địa chỉ trong Chính sách riêng tư và Điều kiện giao dịch chung** theo giấy chứng nhận ATTP: "Nhà liền kề 4, ngõ 129D đường
  Trương Định, phường Tương Mai, thành phố Hà Nội".
- 13.12 17:12 · **Ô "Hiện trên web" của Thông tin quán (thông báo website online.gov.vn):** Tên hộ kinh doanh CÓ · Địa chỉ quán CÓ (đúng chữ trên
  giấy ĐKHKD) · Mã số thuế CÓ (chấp nhận đây là số định danh 12 số của chủ hộ) · Số GCN ĐKHKD KHÔNG (cùng số với mã số thuế, không hiện hai
  lần) · Ngày cấp, Nơi cấp CÓ (chủ quán muốn thì tắt) · Người đại diện (tên chủ hộ) KHÔNG — Sở Công Thương yêu cầu thì chủ quán tích lại, không
  sửa code. Web / App không bao giờ hiện ngày sinh, ảnh giấy tờ hay thông tin cá nhân khác của chủ hộ. Ô bỏ tích thì web không để chỗ trống.
- 13.12 17:12 · **Sửa Thông tin quán sau khi website đã được xác nhận** (bật thêm ô hiện web hoặc đổi nội dung): chat nhắc chủ quán làm thủ tục
  sửa đổi thông báo trên online.gov.vn trong 20 ngày làm việc.

## Đợt quyết định 16.12 – 17.12.2026 (chat bàn 51 — SO-QUYET-DINH-9)
- 16.12 17:18–19:50 · **Làm tròn tiền mặt (LAM-TRON-1):** chỉ khi trả TIỀN MẶT (CK / QR / ví / gift card thu đúng số lẻ; đơn nạp và mua gift card không làm tròn); làm tròn MỘT lần
  trên tổng cuối (sau mọi giảm) tới 1.000đ. Khách có tài khoản: luôn làm tròn LÊN, phần lẻ vào ví ngay — **không có nút "Không cộng ví"** (bỏ 19:49). Khách vãng lai: lẻ 1–500đ làm tròn
  xuống (quán bớt), lẻ 501–999đ làm tròn lên → phần dư là tiền thừa của khách, nhận qua mã bill trong 24 giờ, quá hạn thành làm tròn của quán. Doanh thu + điểm tính trên tổng tiền
  hàng (trước làm tròn); két theo tiền mặt thực thu; bill có dòng "Làm tròn (tiền mặt) ±"; Đối soát có dòng làm tròn / tiền lẻ vào ví / tiền thừa chờ – đã nhận – hết hạn.
  Huỷ: khách nhận lại đúng số đã trả, phần lẻ đã vào ví để nguyên; đơn thử thu hồi phần lẻ đã cộng ví. Bỏ ô "Làm tròn giá hạng" (chỉ để xem trước, gây nhầm).
- 16.12 17:31–17:34 · **Bill có 2 thứ:** QR = quét để TẢI APP; **mã số 8 chữ số** (in 2 nhóm, kèm giờ hết hạn thật) = khách NHẬP trong App để nhận điểm × hệ số (Cài đặt › Điểm & quà ›
  Nhân điểm từ mã bill) + tiền thừa vào ví; hạn **24 giờ**. Quà khách mới = nhân x điểm đơn đầu (không còn mã khuyến mãi khách mới qua QR bill). Chủ quán: "cần UI và logic chuẩn" —
  chuẩn màn nhập mã: `THONG_BAO_POS_GUI_APPKH_16122026.md` mục 3 + 7 điểm App KH (`TRA_LOI_APPKH_GUI_POS_16122026.md`).
- 17.12 03:38–07:56 · **Hoàn tiền (HOAN-TIEN-2):** 3 cách — Tiền mặt (trừ két lúc duyệt, phiếu chi khách ký) · Chuyển khoản (số TK khách + ảnh biên lai không bắt buộc) · **Vào tài khoản**
  (chỉ khi khách có tài khoản, két không trừ). Phần khách trả bằng ví chỉ hoàn về ví. Chủ quán tự hoàn bằng PIN; quản lý / nhân viên gửi yêu cầu và chọn người duyệt; chủ quán thấy hết.
  Trả lượt mã giảm chỉ khi hoàn hết / huỷ. Điểm thu lại theo tỉ lệ tiền hoàn, không âm. App thấy dòng "đã hoàn". **Doanh thu: trừ vào NGÀY HOÀN** (Tiền bán · Hoàn trả · Doanh thu thuần),
  ngày bán đã chốt không sửa.
- 17.12 07:40–07:56 · **Nút "Làm lại" (LAM-LAI-1):** pha nhầm / làm đổ / khách đổi ý không phải hoàn tiền — một nút ở đầu đơn, tích món + số ly + lý do từng món, in một phiếu pha chế
  + tem có chữ "LÀM LẠI", kho tự trừ nguyên liệu (phiếu phát sinh), tiền / điểm đơn không đổi; hạn mức dùng chung hạn mức nội bộ 50.000đ giá vốn / người / ngày, vượt thì gửi duyệt;
  Đối soát có dòng "Làm lại" theo lý do và theo người, cùng khối hao hụt kho.
- 16.12 19:05 · Chat duyệt theo luật: **KHO-2c** — một luật "lô đã dùng thì không huỷ" cho mọi phiếu có lô, giữ KHO-THE-1 1A (giá nhập theo lô nhận mới nhất), giá vốn lịch sử giữ nguyên;
  **MANKHACH-2a** — ảnh / video là dòng trong danh sách màn khách, YouTube tắt tiếng, ảnh hiện trọn, tải / xoá ảnh chỉ chủ quán, tối đa 20 mục.
- 16.12 19:40 · Tên trường App (chat POS nhận đề nghị App KH): GV-TRUOC-1 `uu_dai_gv_sap`; DIEM-HESO-2 `he_so_diem` + `diem_du_kien` ở xem trước giỏ.

## Đợt quyết định 19.12 – 21.12.2026 (chat bàn 52 — SO-QUYET-DINH-10)
- 20.12 18:55 · **DOISOAT-XULY-1:** đồng ý vòng sửa 4 (chỉ thêm bài kiểm khoá làm mờ ghi chú khi xoá tài khoản khách và sổ "đã xử lý" không khôi phục từ file). Đã gộp #255 (21.12).
- 20.12 18:55 · **DIEM-HESO-3 (hệ số điểm lẻ + đợt nhân điểm)**, duyệt qua bản chạy thử: hệ số món ×1 – ×10 bậc 0,5, **KHÔNG có ô "hệ số cao nhất"** (1B — chỉ trần cứng ×10 của máy);
  nút "+ Tất cả món" trong đợt (2A); hai nút riêng "+ Đợt giảm giá" / "+ Đợt nhân điểm" (3A); món có hệ số riêng nằm trong đợt → lấy số LỚN hơn, không nhân dồn (4A);
  **bill in "×k" cạnh tên món** được nhân điểm, chữ sửa / ẩn được ở Cài đặt hoá đơn (5B); màn Món hiện phép tính "45.000đ × 2 ÷ 10.000đ = 9 điểm" (điểm làm tròn xuống MỘT lần cuối
  đơn — 4,5 điểm in 4, ×2 = 9 là đúng). **Điểm âm giữ luật cũ:** chỉ hoàn có duyệt dừng ở 0; đền / huỷ được âm. Đã gộp #256 (21.12).
- 20.12 19:35 · **Chi tiết đơn trong App (phương án gọn):** duyệt; BỎ dòng "Cần in lại hoá đơn? Báo quầy…" và "Có thắc mắc… báo quầy" — "khách phải tự có trách nhiệm giữ hoá đơn";
  không hiện hộ kinh doanh / MST / QR / mã nhận điểm. Thư `THONG_BAO_POS_GUI_APPKH_20122026.md`.
- 20.12 – 21.12 · **Đơn chương trình đặc biệt ở quầy (CT-1b):** một nút riêng mỗi chương trình đang bật; món chọn ĐẦU TIÊN = món của người được miễn, đúng số món cài đặt; không tích
  điểm; không bắt buộc SĐT (có SĐT thì đếm lượt theo kỳ); bill theo mẫu "Ok" 20.12. **(e) = A** gộp "Giảm % cả đơn" + "Giảm % phần còn lại" thành MỘT ô "Giảm % các món còn lại (sau
  món miễn)" (Sinh nhật = miễn 0 + giảm 50%). **(a)** một đơn một ưu đãi · **(b)** hoàn = số khách đã trả từng món, món miễn hoàn 0đ · **(c)** Đối soát mỗi chương trình một dòng ·
  **(d)** chỉ tại quán, App không đặt · **(f)** người được miễn đi một mình gọi 2 món: món 2 giảm % như người đi cùng.
  21.12 21:15 · **Topping trên món miễn cũng được MIỄN** (đổi đề xuất Q1 của kế hoạch CT-1b — các câu Q2–Q15 chờ chủ quán duyệt).
- 21.12 · **Bản sao POS để chat tự thử** (chạy trong máy của chat, dữ liệu giả, không đụng quầy thật): chủ quán đồng ý; kết quả `claude/KET_QUA_THU_BAN_SAO_21122026.md`.
  21.12 21:15 · sửa 5 lỗi tìm được (việc LOI-NHO-1) "làm cẩn thận để không có lỗi gì".
- 21.12 21:15 · **Gộp PR:** chat CHỦ ĐỘNG gộp khi đã kiểm cẩn thận (ghép main, chạy lại bài, cổng `cong` + `cong-chay` xanh đúng HEAD, main không đổi từ lúc kiểm) — không chờ chủ quán nhắn.
- 21.12 21:15 · **Luật mới LUAT_XAY_APP.md §9 "Không làm ảnh hưởng hệ thống đang chạy"** (rà vùng ảnh hưởng, không chồng chéo, không xung đột việc song song, giữ tương thích,
  hồi quy, ghép theo ý nghĩa).

## Đợt quyết định 29.12.2026 – 01.01.2027 (chat bàn 55 — CAI-DAT-GON-1)
- 30.12 · **Bỏ Replit.** Việc cài bộ kiểm (`tu_chay/` → `.claude/`) do chat POS tự làm, ba điều kiện: chỉ chép nguyên byte bản đã soát; không bỏ, không nới người gác hay luật
  chặn (muốn đổi phải hỏi); mỗi lần cài báo một dòng. Máy tự chạy và chat khác KHÔNG được.
- 30.12 · Không có dải "đơn thật": không thấy thông báo test thì nghiễm nhiên là bán thật.
- 01.01 · **Cảnh báo của hộ nào chỉ hiện khi quầy đang bán bằng hộ đó.** Cổng QR cài xong thì không nhắc; có lỗi mới hiện một dòng vàng đầu trang Cài đặt.
- 01.01 · **Hộ kinh doanh và Kết nối Linh Mai là mục riêng tư kín:** chỉ nằm trong PIN chủ quán › Cài đặt riêng; trang Cài đặt, ô tìm, màn khác không nhắc tên. Quản lý chỉ còn thấy
  khối hộ ở Thông tin quán khi được chủ quán trao quyền hộ.
- 01.01 · **Trang Cài đặt** (duyệt bản bấm thử 3: E1 kiểu 2, E2 hợp, E3 làm luôn): danh sách 8 nhóm trên mọi máy, mỗi mục một biểu tượng, bên phải nói đang đặt thế nào; Trạm in, In bill & tem,
  Giao hàng, nút Hoàn tiền, ô nhập cùng một kiểu với các màn khác.
- 01.01.2027 19:09 · Màn Kho (KHO-GON-3): một trang bốn nhóm kiểu danh sách như trang Cài đặt (Làm hằng ngày · Xem kho · Món bán · Cài đặt kho); Tồn kho và Nguyên liệu gộp thành MỘT danh sách
  "Nguyên liệu"; mỗi mục một màn, một mũi tên lùi đúng một bước.
- 01.01.2027 19:25 · Nút "Bán thật (xoá số liệu thử)" (BAN-THAT-2): danh sách xoá gì, giữ gì ĐỒNG Ý; chủ quán không nhớ đã có khách trả tiền thật chưa → phải chọn được TỪNG giao dịch hoặc "Tất cả" để giữ / xoá;
  nhật ký hoạt động lúc chạy thử thì xoá.
- 02.01.2027 13:06 · Tem dán ly mới (TEM-LY-2), duyệt trang bấm thử "G1: Hợp, làm luôn": gọi khách "Chị Lan" theo xưng hô khách đã chọn, chưa có xưng hô thì "Bạn Lan"; số ly đếm cả đơn
  ("Ly 2/3"); ghi rõ Tại quầy / App, tự lấy / Giao hàng / tên sàn. Dòng cuối tem phải sửa được trong Cài đặt. Số giờ "Ngon nhất trong N giờ" từng nhóm món: làm sẵn ô, để trống, chủ quán gõ sau.
- 29.12.2026 20:06 – 30.12 14:03 · Báo cáo "Món & người bán" (BAOCAO-MON-1), duyệt bản bấm thử 3: tổng kết trên cùng, chọn ngày, khung giờ bán chạy (sáng 8–11, trưa 11–14, chiều 14–17, tối 17–22) và món bán chạy
  bấm vào ra danh sách; số theo người bán CHỈ chủ quán xem; ba gợi ý (mai chuẩn bị bao nhiêu, mời mua kèm, buổi vắng), chưa đủ bốn tuần bán thì ẩn, chỉ gợi ý chứ không tự làm.
  Muốn thêm: tự cài khung giờ, chọn Giờ vàng / khuyến mãi để xem hiệu quả → làm sau, có bản bấm thử trước.
- 02.01.2027 18:34 · Tự sửa khung giờ + "Khuyến mãi có hiệu quả không?" (BAOCAO-KM-1), duyệt trang bấm thử D6, D7; D8 = A: "có hiệu quả" tính theo tiền bán thu về đã trừ giảm giá, chưa trừ nguyên liệu (ghi rõ trên màn).
  Khách chỉ dời giờ thì là chưa hiệu quả. Chưa đủ 7 ngày thì không kết luận. "Nhớ đảm bảo dữ liệu cũng được gọi sang" Linh Mai → ba cửa mới, hợp đồng Linh Mai bản 5.

## Kho (POS)
- 26–27.10 · Bỏ app SX: mọi thứ về POS (nhập nguyên liệu → pha chế / sản xuất → thành phẩm → bán). Chỉ nhập DANH MỤC từ SX (nguyên liệu,
  nhóm, món, công thức) — không lấy tồn, khách, gói. Tồn POS bắt đầu từ kiểm kê đầu kỳ. App SX tắt khi POS tự trừ kho (KHO-3).
- 26.10 · Công thức ghi cho 1 đơn vị; món pha tại chỗ trừ thẳng nguyên liệu, món làm sẵn trừ thành phẩm (lô, hạn); hết hàng làm sẵn vẫn
  bán, ghi âm, báo đỏ. Nhân viên xuất kho luôn cần duyệt (công tắc Cài đặt); phiếu nhận cần người KHÁC duyệt; kiểm kê đếm mù, quản lý
  duyệt chênh lệch có lý do; số tồn chỉ đổi qua phiếu; sửa / huỷ phiếu chỉ chủ quán, có lý do, phiếu cũ giữ.
  (đổi 17.11–27.11: không đủ hàng thì KHÔNG bán; nhận hàng ai nhận cũng cộng ngay; nhân viên xuất cần duyệt trừ khi bật công tắc; kiểm kê
  "tối đếm mù, sáng thấy số", lệch có hiệu lực ngay — xem đợt 17.11–01.12)
- 28.10 · 32 nguyên liệu chính thức sau gộp trùng tên SX (Táo đỏ ≠ Táo tươi; Củ dền = Dền đỏ). Nhóm nguyên liệu: Rau củ quả · Dược liệu
  (theo loại, không theo món dùng).
- 28.10 · Món SX chưa có giá ở POS: tạo với tên + nhóm, giá trống — đặt giá là bán được. Món không nối được với SX: thêm mới
  trong POS sau (bản 09.10 không có món nào như vậy — Cà Phê Đen CÓ nối, nhập bình thường). (đổi 29.10, trước: ghi nhầm Cà Phê Đen
  không nối được)
- 28.10 · Giá nhập nguyên liệu với nhân viên: TẠM ẨN (chủ quán đang cân nhắc).
- 28.10 · Nâng cấp dữ liệu: bước đánh số, chỉ thêm, chạy trọn gói, không bao giờ chạy đôi; bước lỗi thì quầy vẫn bán, chỉ màn Kho báo lỗi.
- 29.10 · Pha chế (KHO-2a): chỉ cài "% lệch cho phép" theo nhóm món (lệch quá → cảnh báo vàng, không chặn); "sắp hết hạn" = còn ≤ 1 ngày;
  công tắc "nhân viên xuất kho cần duyệt" chỉ chủ quán bật / tắt; lô nguyên liệu quá hạn KHÔNG trừ khi xuất (xử lý bằng phiếu phát sinh);
  "cho ngày mai" chỉ tính thành phẩm còn hạn lúc 00:00 ngày mai; qua ngày đã tự chốt thì không điền kết quả nữa (sai → chủ quán sửa phiếu);
  huy hiệu phiếu chờ duyệt tạm chỉ trong màn Kho.
- 31.10 · KHO-2b (duyệt kế hoạch): hoãn chụp ảnh hoá đơn nhập tới việc lưu ảnh sau khai trương — tạm ghi số hoá đơn vào ghi chú · hạn mức
  dùng nội bộ theo NGƯỜI theo NGÀY, tính bằng giá vốn, mặc định 50.000đ (Cài đặt, chỉ chủ quán đổi), món chưa có giá coi như vượt · chủ quán
  sửa phiếu nhận đã duyệt → phiếu mới tự duyệt (như phiếu xuất) · nhận hàng KHÔNG tự đổi giá nhập (sửa tay ở màn Nguyên liệu).
  (đổi 26–28.11: ảnh hoá đơn nhận hàng đã làm ở KHO-GON-2, tự thu nhỏ, không vào Excel — xem đợt 17.11–01.12)
- 31.10 · Khôi phục sao lưu phải an toàn trước khai trương: không mất cột / dòng, hỏng thì không đổi gì; bảng mới nào cũng phải nằm trong
  sao lưu (SAOLUU-2 — KHO-2b phát hiện lỗi mất dữ liệu khi khôi phục vào máy trống).
- 31.10 · Chỉ khôi phục sao lưu khi quán đã ĐÓNG CỬA (lúc khôi phục, dữ liệu bị khoá ghi). Trang trống trong file sao lưu → bỏ qua, KHÔNG xoá
  bảng.
- 31.10 · Sửa phiếu nhận khi lô đã bị dùng bớt: VẪN cho sửa (số lượng, giá, hạn dùng, ghi chú); sửa xong số liệu phải KHỚP thực tế — còn lại = số
  mới − phần đã dùng, không cho số nhỏ hơn phần đã dùng (báo "đã dùng X"); lô đã dùng thì KHÔNG huỷ được phiếu nhận. Cả nguyên liệu và thành
  phẩm (KHO-2c).

## Bảo vệ dữ liệu (POS)
- 28.10 · Sổ kho không chép đè: khôi phục Excel bỏ qua bảng kho khi kho đang có dữ liệu, chỉ khôi phục kho khi máy trống. Sai số kho sửa
  bằng phiếu kiểm kê có duyệt.
- 28.10 · Lên gói Turso Developer (quay lại 10 ngày) trước khai trương, cùng lúc nâng Render; sau khai trương thêm sao lưu tự động hằng
  đêm ra Google Drive. (đổi 15.11: Google Apps Script trong tài khoản của quán, POS làm TRƯỚC khai trương — xem đợt 15.11)
