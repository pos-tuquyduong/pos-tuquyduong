# KHO-THE-1 — Mỗi nguyên liệu một thẻ: thêm / sửa / nhập / lô / lịch sử ở MỘT chỗ; đơn vị và nhà cung cấp "thêm một lần thành lựa chọn sẵn"; ảnh nguyên liệu; món tạo nguyên liệu ngay trong công thức

<!-- Phiếu do chat POS soạn 30.11.2026 (bàn 43, main 0acad71f — đã có KHO-DON-VI-1 #118). Máy: Claude Code · OPUS. Đổi cách lưu đơn vị / nhà cung cấp,
     thêm bảng ảnh, đụng màn món → "Chờ duyệt kế hoạch". (01.12: KHO-MON-1 #119 + HAO-HUT-1 #120 ĐÃ GỘP, chat đã ghép main 7e14544c vào nhánh) LÀM SAU KHO-MON-1 (cùng client/src/pages/Kho/**, SanPham.jsx viết lại; phần C dựa trên màn
     KHO-MON-1) và nên SAU HAO-HUT-1 nếu HAO-HUT-1 gộp trước (cùng server/kho/**). Chat ghép main mới vào nhánh TRƯỚC khi chủ quán chạy `/lam-viec`.
     Bước nâng cấp: 041 KHO-MON-1, 042 HAO-HUT-1 → việc này dùng **043** (chat đổi lúc gộp nếu cần).

     BẢN THỬ ĐÃ CHỐT (chủ quán 30.11 18:05: "đồng ý với các đề xuất" = 1A 2A 3A + "có nút sort" + ảnh nguyên liệu):
       https://claude.ai/artifact/RLVpSajf667opThhaJ1J4g — chép ở viec/KHO-THE-1/ban_thu.html. Bản thử = HÀNH VI đã chốt, KHÔNG chép mã.
     LỜI CHỦ QUÁN (30.11, 17:50–18:05):
       - "đang bị lằng nhằng và phức tạp hoá vấn đề … đề xuất cách làm đơn giản hơn". Màn "Thêm nguyên liệu" 10 ô, không biết nhập số lượng ở đâu,
         trong kho đang có bao nhiêu, lô nào nhập ngày nào.
       - "đã là nguyên liệu thì chỉ cần có tên, đơn vị định lượng, đang có sẵn, thêm (nhập), lịch sử lô, hạn sử dụng, giá, nhà cung cấp, nhóm".
       - "nên có số lô, lưu lịch sử nhập vào trong 1 loại nguyên liệu là thấy".
       - "Đơn vị định lượng nên cho thêm vào, cái nào được thêm sẽ thành 1 lựa chọn — hôm nay tôi chọn nhập gói thì sau này gói sẽ là 1 trong những
         lựa chọn sẵn, ngày mai tôi thêm kg thì kg sẽ thành 1 lựa chọn sẵn. Nhà cung cấp cũng vậy."
       - 1A: bỏ "tồn tối thiểu" và "ghi chú" khỏi thẻ (ngưỡng báo sắp hết GIỮ ở Cài đặt kho — danh sách ngưỡng đã có, CaiDatKho.jsx:81, PUT /kho/nguong).
       - 2A: GIỮ luật 17.11 "món chưa có công thức thì không bán" — chỉ thêm dòng báo đỏ / xanh rõ lý do.
       - 3A: danh sách Tồn kho hiện số lô, lô cũ nhất nhập ngày nào, hạn; + Nhập / − Xuất ngay trên dòng (nhân viên chỉ thấy nút được phép).
       - Thêm: nút sắp xếp; một ô ảnh cho mỗi nguyên liệu (chat đề xuất: KHÔNG bắt buộc, ảnh nhỏ cạnh tên, tự giảm dung lượng).
     LUẬT CŨ PHẢI GIỮ: giá nhập quy về trọng lượng / thể tích (đ / kg, đ / lít — 29.11); nhận hàng ai nhận cũng cộng ngay, có log (27.11); xuất cần duyệt
     theo luật 27.11; Nhận hàng nhiều thứ một lúc (27.10) vẫn là tab riêng; kiểm kê mù tối / bàn giao sáng (KHO-GON-1) không đổi.

     CHAT ĐÃ ĐỌC (main 0acad71f):
       - TheNguyenLieu.jsx (130 dòng, KHO-GON-2 D1–D2): thẻ đã có tồn chữ to, lô đang có, lịch sử, nút ＋ Nhận hàng (POST /kho/phieu-nhan), − Xuất / hao hụt
         (POST /kho/phieu-phat-sinh), Chỉnh tồn. Dữ liệu: GET /kho/nguyen-lieu/:id/the (duong.js:404). ChonDonVi.jsx (KHO-DON-VI-1) đã chọn đơn vị khi gõ.
       - NguyenLieu.jsx (233 dòng): form 10 ô :83–91 (MAU :20 — don_vi_luu kg, don_vi_hien g, he_so_doi 0.001); "Nhóm & nhà cung cấp" sửa ở khối riêng :201–229;
         khối quy cách :170–195. TonKho.jsx (84 dòng): sắp xếp đã có "Theo tên / Tồn ít trước" (+ "Hạn gần trước" chỉ thành phẩm) :54–56.
       - Bảng: kho_lo (id, nguyen_lieu_id, so_luong, han_dung, gia_von, phieu_id, tao_luc) — KHÔNG có số lô riêng; nhà cung cấp của lô = kho_phieu.nha_cung_cap_id
         của phiếu nhận. kho_quy_cach (040) + tinh.TEN_QUY_CACH :243 = danh sách CỐ ĐỊNH 9 tên. Ảnh: utils/anhMon.js (kiểm byte đầu, giới hạn) và
         kho/anhPhieu.js (kho_anh_phieu, base64) — dùng lại khuôn này, không viết bộ kiểm ảnh thứ hai. -->

**Chờ duyệt kế hoạch:** viết `viec/KHO-THE-1/ke_hoach.md`, commit, push, rồi DỪNG ở bước 3 của `/lam-viec`.

## Mục tiêu
Chủ quán mở MỘT thẻ là làm hết việc của một nguyên liệu: khai, nhập, xem còn bao nhiêu, lô nào, nhập ngày nào, giá, hạn, mua ở đâu. Không phải nhớ màn nào
làm gì, không phải tự quy đổi đơn vị. Món / topping khai công thức không phải rời màn.

## Nghiệm thu
### A. Thẻ nguyên liệu = chỗ thêm, sửa, nhập, xem
- A1 "+ Thêm nguyên liệu" mở CHÍNH thẻ này ở chế độ mới: Tên (bắt buộc) · Nhóm · Đơn vị định lượng (chip **g · ml · cái** + đơn vị đã thêm trước đó) ·
  Nhà cung cấp hay mua · Ảnh (không bắt buộc) · khối **Nhập lần đầu = "Đang có sẵn"** (không bắt buộc: số · đơn vị · giá · hạn · nhà cung cấp). Lưu = MỘT
  yêu cầu, MỘT giao dịch: tạo nguyên liệu + (nếu có số) một phiếu nhận như Nhận hàng (cùng hàm ghi phiếu nhận, cùng log, cùng phiếu in) → lô số 1.
- A2 Bỏ khỏi màn: 3 ô đơn vị lưu / hiện / tỉ lệ (máy tự đặt từ chip: g → lưu kg / hiện g / 0,001 như MAU hôm nay; ml → lít / ml / 0,001; cái → cái / cái / 1 —
  KẾ HOẠCH đọc và ghi rõ nếu thấy cách khác an toàn hơn), "Giá nhập" của nguyên liệu, "Hạn dùng (ngày)" của nguyên liệu, "Tồn tối thiểu", "Ghi chú".
  Cột trong bảng GIỮ NGUYÊN (không xoá cột, dữ liệu cũ không mất); giá vốn / hạn lô vẫn tính đúng như hôm nay (gia_nhap của nguyên liệu: kế hoạch ghi rõ
  ai còn đọc — vd lấy giá lô mới nhất — và giữ mọi chỗ đang đọc chạy đúng).
- A3 Thẻ đang có (TheNguyenLieu): đầu thẻ = ảnh nhỏ · tên · nhóm · đơn vị · nhà cung cấp hay mua — bấm bút chì sửa tại chỗ (chủ / quản lý). "Đang có N" chữ
  to + **+ Nhập** · − Xuất (· Chỉnh tồn như cũ). **+ Nhập mở ngay trong thẻ** (không chuyển màn): số · đơn vị · giá · hạn · nhà cung cấp → "Lưu lô mới" =
  cùng đường POST /kho/phieu-nhan. Giá, hạn (số ngày → hiện ra ngày), nhà cung cấp, đơn vị **điền sẵn theo lô trước** của nguyên liệu đó.
- A4 Giá ở ô nhập theo đơn vị đang chọn (vd đ / gói) để dễ gõ, nhưng LƯU và HIỆN quy về đ / đơn vị lưu (đ / kg, đ / lít — luật 29.11), có dòng xem trước
  "→ máy ghi 1.000 g · 120.000 đ/kg". (Khác KHO-DON-VI-1 A5 "ô giá luôn đ/kg" — chủ quán 30.11 chọn bản thử này; giá vốn vẫn theo trọng lượng.)
  Đổi giá do MÁY CHỦ làm (một hàm, hằng số làm tròn một chỗ), không tin số màn đã đổi.
- A5 **Lịch sử lô** trong thẻ, mới nhất trên: "Lô số K · nhập dd.mm" · còn x / nhập y · số + đơn vị đã gõ (vd 2 gói) · giá đ/kg · hạn · nhà cung cấp · ai nhập;
  lô hết vẫn hiện (mờ, "dùng hết dd.mm" nếu tính được rẻ). **Số lô** = thứ tự lô của RIÊNG nguyên liệu đó (1, 2, 3…), không đổi khi lô khác hết / sửa;
  kế hoạch chọn lưu cột hay tính từ thứ tự id (phải ổn định khi sửa phiếu nhận — KHO luật sửa phiếu 31.10 / 18.11). Số lô hiện cả ở phiếu nhận in ra.
  Lịch sử xuất / nhập (đã có) giữ dưới lịch sử lô.
- A6 (HAO-HUT-1 đã gộp #120 — Phát hiện của máy, chủ quán 01.12 đồng ý đề xuất chat): đổi NHÓM của một nguyên liệu (thẻ, A3) → ghi một dòng Diễn biến
  (viec.ghiDienBien, chuY khi người đổi KHÔNG phải chủ quán) "Đổi nhóm <tên>: <nhóm cũ> → <nhóm mới> (hao hụt cho phép x% → y%)" — vì % hao hụt theo nhóm,
  quản lý đổi nhóm là nới mức gián tiếp. Ca thử: quản lý đổi nhóm → có dòng chú ý; chủ quán đổi → có dòng, không chú ý.
### B. Đơn vị và nhà cung cấp: thêm một lần thành lựa chọn sẵn
- B1 Ô đơn vị khi nhập (thẻ, Nhận hàng, Phát sinh, Chỉnh tồn — dùng ChonDonVi chung): chip đơn vị cùng loại tự đổi (g ↔ kg, ml ↔ lít — tinh.doiVeLuu sẵn có) +
  quy cách đã có của nguyên liệu + **"+ Thêm"**. Gõ tên mới (≤ 12 ký tự, không trùng) → nếu không phải g / kg / ml / lít thì hỏi MỘT lần "1 <tên> = [số] <đơn vị>"
  → tạo quy cách (kho_quy_cach) → chọn luôn. Lần sau là chip sẵn của nguyên liệu đó.
- B2 Tên đơn vị đã thêm ở BẤT KỲ nguyên liệu nào vào danh sách gợi ý chung (thay TEN_QUY_CACH cố định bằng danh sách lưu — mặc định gồm 9 tên cũ; MỘT chỗ đọc,
  hằng số tên khoá một chỗ). Nguyên liệu khác chọn tên đó vẫn phải khai "1 gói = ?" của riêng nó (gói cà phê ≠ gói trân châu).
- B3 Nhà cung cấp: ô chọn có "+ Thêm" (gõ tên, tuỳ chọn SĐT) → tạo kho_nha_cung_cap → chọn luôn; tên trùng (không dấu, không hoa) → chọn cái có sẵn, không
  tạo hai. Khối "Nhóm & nhà cung cấp" cũ giữ để sửa tên / SĐT.
- B4 Nhóm nguyên liệu: ô chọn cũng có "+ Thêm" như B3.
### C. Món & topping: tạo nguyên liệu ngay trong công thức (trên màn KHO-MON-1)
- C1 Ô "+ Thêm nguyên liệu — gõ tên" của công thức: không tìm thấy → dòng "+ Tạo nguyên liệu mới '<tên>'" → hộp nhỏ chọn đơn vị (g · ml · cái) → tạo (đường
  A1, không nhập lần đầu) → thêm luôn dòng công thức. Không rời màn, không mất phần đang sửa (thay đổi chưa lưu của món giữ nguyên). Chỉ chủ quán (công thức
  chỉ chủ quán — luật 26.10); quản lý không thấy dòng tạo.
- C2 Dòng trạng thái trên cùng màn món: **xanh "Đang bán ở quầy"** / **đỏ "Chưa bán được: <lý do>"** — lý do lấy từ CÙNG vị từ máy chủ đang dùng để ẩn ở quầy
  (banHang.chuaSan / sellable ở products.js — không viết vị từ thứ hai): chưa có giá · chưa chọn cách làm · công thức chưa có nguyên liệu · (làm sẵn) hết thành
  phẩm. Bấm lý do → cuộn tới đúng ô cần sửa. Luật 17.11 GIỮ (2A).
- C3 Món mới (và món vào nhóm Topping) mặc định **Pha khi có đơn**. Các khối ít dùng (bán theo, làm sẵn theo lô, hạn, cho bán khi thiếu, bán riêng, món được
  thêm, ghi chú nhanh) gập dưới "Thêm chi tiết ▸" — KẾ HOẠCH đối chiếu màn KHO-MON-1 vừa gộp, chỉ gập, không đổi hành vi.
- C4 (chủ quán 01.12: "phần thêm món nên có thêm ảnh luôn ở đây") Ô ảnh món (KhoiAnh trong SanPham.jsx — hôm nay chỉ hiện khi món ĐÃ có id) hiện CẢ khi
  "+ Thêm món", ở khối trên cùng cạnh Tên / Nhóm / Giá: chọn / chụp ảnh trước khi lưu (thu nhỏ ngay ở máy như hôm nay, giữ trong màn) → bấm Lưu = tạo món
  (POST /kho/mon) rồi tải ảnh qua đường ảnh có sẵn (PUT /products/:id/anh). Ảnh lỗi → món vẫn tạo, màn mở món vừa tạo, báo "chưa lưu được ảnh — chọn lại";
  không tạo món hai lần. Đổi / xoá ảnh của món đang có giữ như cũ. Ca thử: thêm món kèm ảnh → món có ảnh; ảnh hỏng → món có, không ảnh, không trùng món.
### D. Danh sách: sắp xếp, lô, ảnh
- D1 Tồn kho (nguyên liệu) mỗi thẻ thêm dòng nhỏ: "N lô · cũ nhất nhập dd.mm · hạn dd.mm" (+ "sắp hết hạn" / "quá hạn" theo cờ máy chủ đã có) và nút + Nhập /
  − Xuất ngay trên dòng (mở thẻ ở đúng khối đó; nhân viên chỉ thấy nút quyền cho phép — máy chủ vẫn chặn). Ảnh nhỏ cạnh tên nếu có.
- D2 **Sắp xếp** (Tồn kho + Kho › Thiết lập › Nguyên liệu, ô chọn như TonKho hôm nay): Theo tên · Tồn ít trước · Hạn gần trước (nguyên liệu cũng có) · Nhập gần
  nhất · Theo nhóm. Lựa chọn nhớ theo máy (localStorage, bọc try/catch).
### E. Ảnh nguyên liệu
- E1 Một ảnh / nguyên liệu, KHÔNG bắt buộc. Chọn / chụp từ thẻ (chủ / quản lý). Màn tự thu nhỏ trước khi gửi (dùng lại hàm thu nhỏ của ảnh món / ảnh hoá đơn,
  cạnh dài ≤ 600 px — ảnh chỉ để nhận diện); máy chủ kiểm byte đầu + giới hạn dung lượng bằng utils/anhMon (hằng số có tên riêng cho ảnh nguyên liệu, vd 120 KB).
  Bảng riêng (khuôn kho_anh_phieu), có trong sao lưu (server/routes/backup.js). Xoá / thay ảnh được. Nhân viên XEM được ảnh (để nhận diện), không sửa.
### F. Kiểm
- F1 `cong_cu/thu_KHOTHE1.js` (giả lập máy chủ thật + CSDL thử) ĐỎ trên gốc. Ca bắt buộc: thêm nguyên liệu có "đang có sẵn" → 1 nguyên liệu + 1 phiếu nhận + lô số 1,
  một giao dịch (lỗi giữa chừng → không có gì); không số → không có phiếu; tạo với chip g → đơn vị lưu / hiện / tỉ lệ đúng; nhập 2 gói × 60.000 đ/gói (gói 500 g)
  → lô 1 kg, đơn giá 120.000 đ/kg; điền sẵn trả đúng lô trước; số lô 1, 2, 3 ổn định sau khi sửa phiếu nhận lô 2; đơn vị "+ Thêm" lần 1 tạo quy cách, lần 2 cùng
  tên → không tạo trùng; tên > 12 / rỗng → 400; tên đơn vị mới vào danh sách gợi ý chung; nhà cung cấp trùng tên không dấu → không tạo hai; quản lý tạo
  nguyên liệu từ công thức → 403; chủ quán tạo → có nguyên liệu + dòng công thức; dòng trạng thái món = đúng vị từ quầy (món có giá + 1 dòng công thức
  → "đang bán"; xoá dòng → "chưa bán được" + quầy ẩn); ảnh sai kiểu / quá cỡ → 400, nhân viên gửi ảnh → 403; sắp xếp "hạn gần trước" đúng thứ tự.
- F2 K5 phải KHÔNG bị chặn: Nhận hàng nhiều dòng như cũ · Phát sinh · Chỉnh tồn tay · kiểm kê mù tối / bàn giao sáng · giá vốn pha chế · cảnh báo dưới ngưỡng
  (ngưỡng ở Cài đặt kho) · bài KHO-GON-1 / KHO-GON-2 / KHO-DON-VI-1 / KHO-MON-1 / HAO-HUT-1 xanh · quầy / App không đổi (`thu_HOPDONG_KH.js` xanh).
- F3 Đột biến (có đối chứng): tin số đã đổi từ màn · giá không quy về đ/kg · tạo nguyên liệu và phiếu nhận hai giao dịch · số lô đánh theo toàn kho thay vì
  từng nguyên liệu · quy cách trùng lọt · dòng trạng thái dùng vị từ riêng · bỏ chặn quyền tạo từ công thức.
- F4 `/soat-bao-mat`, `/ra-soat`, `npm test`, `--day-du`, `node tu_chay/cong.js chay` ĐẠT; Chrome chụp thẻ Đào giao (mới + đang có), Tồn kho, màn món Đào giao
  ở 390 / 820 / 1.280 px, scrollWidth = bề rộng màn (không có Chrome → CHƯA KIỂM). Thử tay (báo cáo, điện thoại): (1) + Thêm nguyên liệu "Đào giao", chip g,
  đang có 500 g giá 120.000 đ/kg hạn 7 ngày → Tồn kho thấy 500 g, "1 lô · nhập hôm nay"; (2) mở thẻ, + Nhập 2 gói (thêm "gói" = 500 g) → lô số 2, 1.000 g;
  lần nhập sau "gói" là chip sẵn; (3) mở món Đào giao (topping), gõ "đường phè" → tạo mới → dòng đỏ thành xanh, quầy thấy topping.

## Phạm vi
- viec/KHO-THE-1/**
- client/src/pages/Kho/**
- client/src/utils/api.js
- client/src/utils/anh*.js
- client/dist/**
- server/kho/**
- server/utils/anhMon.js
- server/routes/backup.js
- server/nang_cap/*_the_nguyen_lieu.js
- cong_cu/thu_KHOTHE1.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~650 dòng code + ~450 dòng thử. **Phương án đơn giản nhất đã xét:** thẻ có sẵn (TheNguyenLieu) làm chỗ thêm luôn thay vì màn mới; nhập = đường phiếu nhận có
sẵn; đơn vị = quy cách KHO-DON-VI-1 có sẵn (chỉ đổi danh sách tên cố định thành danh sách lưu); nhà cung cấp lô = nhà cung cấp phiếu nhận (không thêm cột);
ảnh = khuôn kho_anh_phieu + utils/anhMon. Không đổi cách tính tồn, giá vốn, hạn lô.

## Đổi cấu trúc DB
có — bước nâng cấp số trống kế tiếp `*_the_nguyen_lieu.js`: bảng ảnh nguyên liệu, danh sách tên đơn vị (bảng hoặc khoá Cài đặt — kế hoạch chọn), số lô (nếu kế
hoạch chọn lưu cột). Chỉ THÊM, chạy lại không đổi gì, sao lưu bảng trước nếu chép dữ liệu.

## Thư viện mới
không

## Soát bảo mật
có (tải ảnh lên, quyền tạo nguyên liệu từ công thức, đường tạo + nhập một giao dịch)

## Cấm
- KHÔNG sửa server/routes/kh/**, server/utils/donApp.js, server/routes/orders.js, HOP_DONG_API_KH.md; KHÔNG sửa client/src/pages/BanHang/**.
- KHÔNG đổi luật bán (17.11 — chưa công thức không bán), luật duyệt xuất (27.11), cách tính tồn / giá vốn / hạn lô; KHÔNG xoá cột cũ.
- KHÔNG gộp tab Nhận hàng vào thẻ (Nhận hàng nhiều thứ một lúc vẫn là tab riêng).
