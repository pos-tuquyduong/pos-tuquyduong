# KHO-SUA-LOAT-1 — Sửa nguyên liệu từng cái hoặc cả loạt (bảng kiểu Excel), nhà cung cấp; ai sửa cũng có lý do + nhật ký; quyền Kho gom về "Ai được làm gì"

<!-- Phiếu do chat POS soạn 01.12.2026 (bàn 44, main 7e14544c). Máy: Claude Code · OPUS. Đụng phân quyền + đường ghi dữ liệu kho → "Chờ duyệt kế hoạch".
     LÀM SAU KHO-THE-1 (cùng thẻ nguyên liệu, NguyenLieu.jsx, server/kho/**). Chat ghép main (đã có KHO-THE-1) vào nhánh TRƯỚC khi chủ quán chạy `/lam-viec`.
     Bước nâng cấp: 043 là KHO-THE-1 → việc này dùng số trống kế tiếp (**044** nếu không có việc khác chen; chat đổi lúc gộp nếu cần).

     LỜI CHỦ QUÁN (01.12 10:10): "cần bổ sung nhập sửa nguyên liệu, có thể sửa từng nguyên liệu hoặc hiện ra 1 bảng như excel để điều chỉnh cập nhật 1 loạt
       cho dễ (chỉ có owner và manager, manager phải được cấp quyền), cho dù là ai sửa thì cũng phải có lý do, có log. Bình thường nguyên liệu đi theo đường
       phiếu nhập nhưng có một số trường hợp đặc biệt cần điều chỉnh thì có bảng để thao tác tất cả. Ví dụ điều chỉnh giá một loạt."
     10:34: "Nhà cung cấp thì nhập thông tin ở đâu, thay đổi thế nào?" · "Nhật ký nên hiển thị cả ở trong phần của nguyên liệu đó" · "Phân quyền nên gom hết
       vào trong mục phân quyền" · "còn lại theo đề xuất". 10:52: N1 A · P1 A · P2 A.
     BẢN THỬ ĐÃ CHỐT (bản 2): https://claude.ai/artifact/7KniQwymzMznWXs1ZmTwsK — chép ở viec/KHO-SUA-LOAT-1/ban_thu.html (tab 1–5; tab 6 là việc GIAO-MA-1,
       KHÔNG thuộc phiếu này). Bản thử = HÀNH VI đã chốt, KHÔNG chép mã.

     CHAT ĐÃ ĐỌC (main 7e14544c):
       - duong.js:67 PUT /kho/nguyen-lieu/:id (QUAN_LY) → duLieu.suaNguyenLieu (duLieu.js:37, ghi ĐÈ cả 12 cột COT_NL :34) — KHÔNG lý do, KHÔNG nhật ký.
         POST :61 thêm; DELETE :73 xoá (chỉ khi chưa dùng). Đường SONG SONG ghi cùng bảng: PUT /kho/nguong :421 (ton_toi_thieu, QUAN_LY, không lý do);
         KHO-THE-1 A3 (sửa tại chỗ trên thẻ) và A6 (đổi nhóm ghi Diễn biến) — đọc bản ĐÃ GỘP của KHO-THE-1 trước khi lập kế hoạch.
       - gia_nhap của nguyên liệu = "giá hiện hành", đọc ở: haoHut.js:75/143/157 (tiền hao hụt), kiemKe.js:108–121 (lô kiểm kê thừa), nhapHang.js:31 (ước
         tính đặt hàng), phatSinh.js:72, banHang.js:118, duLieu.js:222. Giá vốn từng lô = kho_lo.gia_von — KHÔNG đổi.
       - Nhà cung cấp: kho_nha_cung_cap (001_kho.js:16 — ten UNIQUE, sdt, ghi_chu, dang_dung); đường chung nhom / nha-cung-cap duong.js:90 (vòng lặp cho 2 bảng);
         khối sửa trong NguyenLieu.jsx :201–232.
       - Hai công tắc kho trong pos_settings: 'kho_ql_chinh_tay' (viec.js:12, đọc duong.js:389 duocChinhTay; dùng :382, :444) và 'kho_px_nv_can_duyet'
         (duLieu.js:101 nvCanDuyet :112 — '0' = nhân viên không cần duyệt; dùng phatSinh.js:111, duong.js:242); màn Cài đặt kho đọc / ghi qua /cai-dat-viec :408.
       - Phân quyền: pos_permissions (role, permission, allowed); danh sách quyền + nhãn + "nhom" ở users.js:157–176; GET :142 / PUT /permissions/:role :193 đều
         checkPermission('manage_permissions'); checkPermission (middleware/auth.js:84) — owner luôn qua, không có dòng = CẤM. Màn: Settings.jsx tab
         'permissions' ("Ai được làm gì", Settings.jsx:44/51). Hạt giống quyền: database.js:1064–1091.
       - Nhật ký: kho_dien_bien (033_viec_kho.js:46 — ngay, luc, loai, viec, chi_tiet, nguoi, chu_y, phieu_id; KHÔNG có cột nguyên liệu) qua viec.ghiDienBien
         (viec.js:30; TEN_LOAI_DB :14). -->

**Chờ duyệt kế hoạch:** viết `viec/KHO-SUA-LOAT-1/ke_hoach.md`, commit, push, rồi DỪNG ở bước 3 của `/lam-viec`.

## Mục tiêu
Những lúc đặc biệt (nhà cung cấp lên giá, xếp lại nhóm, sửa nhập nhầm) chủ quán sửa được một hoặc cả loạt nguyên liệu trong một bảng, nhanh như Excel —
nhưng mọi lần sửa, dù ai sửa, đều có lý do và để lại dấu vết, xem được ngay trong thẻ của nguyên liệu đó. Tồn kho và giá vốn lô vẫn chỉ đổi qua phiếu.

## Nghiệm thu
### A. Một đường sửa duy nhất (máy chủ)
- A1 MỘT hàm sửa (server/kho/, vd `suaNguyenLieu.js` hoặc trong duLieu — kế hoạch chọn) nhận `{ thay_doi: [{ id, <trường>: { cu, moi } }], ly_do }`, chạy MỘT giao
  dịch: kiểm quyền (B1) → mỗi trường so `cu` với giá trị ĐANG CÓ trong CSDL (khác → 409 `DA_CO_NGUOI_SUA` nêu tên nguyên liệu + trường, KHÔNG ghi gì — chống hai
  người cùng sửa ghi đè) → ghi đúng các cột thay đổi (KHÔNG ghi đè cả 12 cột như duLieu.suaNguyenLieu hôm nay) → ghi nhật ký (A4). Lỗi bất kỳ dòng nào →
  không lưu dòng nào, trả `{ error, code, id }` chỉ ra dòng lỗi.
- A2 Trường được sửa: tên · nhóm · nhà cung cấp hay mua · **giá hiện hành** (gia_nhap, đ / đơn vị lưu) · hạn dùng mặc định (ngày) · báo sắp hết dưới
  (ton_toi_thieu) · đang dùng. KHÔNG: đơn vị lưu / hiện / tỉ lệ, tồn ("Đang có"), giá vốn lô, công thức. Gửi trường khác → 400.
  Kiểm như hôm nay (tên không rỗng, không trùng ten_chuan → 409 có tên; số ≥ 0; nhóm / nhà cung cấp phải tồn tại và đang dùng).
- A3 **Lý do bắt buộc** khi SỬA (gõ, đã trim, 1–200 ký tự; thiếu → 400 `THIEU_LY_DO`). THÊM nguyên liệu mới KHÔNG hỏi lý do. XOÁ (đường hôm nay, chỉ khi chưa
  dùng) cũng cần lý do + nhật ký. Không thay đổi nào thực sự (mọi `moi` = giá trị đang có) → 200, không ghi nhật ký.
- A4 **Nhật ký**: bảng mới (bước nâng cấp, chỉ THÊM; có trong sao lưu backup.js) — mỗi trường đổi một dòng: đối tượng (nguyen_lieu | nha_cung_cap) · id · tên lúc
  đó · trường · cũ · mới (chữ hiển thị) · lý do · người · lúc (getNow) · mã lượt (cùng một lần Lưu). Thêm MỘT dòng Diễn biến mỗi lượt (viec.ghiDienBien, loại mới
  `sua_nguyen_lieu` trong TEN_LOAI_DB: "<người> sửa N nguyên liệu — <lý do>"; `chuY` khi người sửa KHÔNG phải chủ quán). Đổi NHÓM giữ nội dung KHO-THE-1 A6
  (% hao hụt cũ → mới) trong cùng dòng — KHÔNG ghi hai dòng cho một lần đổi nhóm.
- A5 Mọi đường đang ghi các trường ở A2 đi qua hàm A1: PUT /kho/nguyen-lieu/:id (sửa một), đường sửa loạt mới, sửa tại chỗ trên thẻ (KHO-THE-1 A3), đổi nhóm
  (KHO-THE-1 A6). **Ngưỡng "báo sắp hết" CHỈ còn ở bảng sửa loạt (chủ quán 01.12 17:20, "mỗi thứ một chỗ"): BỎ danh sách ngưỡng khỏi Cài đặt kho
  (CaiDatKho.jsx) và bỏ / dồn đường PUT /kho/nguong vào hàm A1 — không còn đường ghi ton_toi_thieu thứ hai.** Kế hoạch `grep` liệt kê ĐỦ (K4) — mọi UPDATE kho_nguyen_lieu ngoài hàm
  A1 phải được giải thích (vd KHO-THE-1 tự đặt gia_nhap theo lô mới nhất khi nhập — giữ nguyên, ghi rõ trong kế hoạch, KHÔNG cần lý do vì là việc nhập hàng).
### B. Quyền — gom về "Ai được làm gì" (P1, P2)
- B1 Ba quyền mới nhóm **"Kho"** trong danh sách users.js (nhãn tiếng Việt, `nhom: 'Kho'`):
  `kho_sua_nguyen_lieu` "Sửa thông tin nguyên liệu & nhà cung cấp" · `kho_chinh_tay` "Chỉnh tồn tay" · `kho_xuat_khong_duyet` "Xuất kho không cần duyệt".
  Chủ quán luôn được. Quản lý: theo ô tick (mặc định TẮT cho `kho_sua_nguyen_lieu`). Nhân viên: `kho_sua_nguyen_lieu` và `kho_chinh_tay` KHÔNG BAO GIỜ (máy
  chủ chặn theo vai trò dù có dòng allowed = 1; màn hiện "—", không ô tick); `kho_xuat_khong_duyet` chỉ có nghĩa với nhân viên (quản lý xuất luôn tự duyệt —
  luật 27.11, màn hiện "luôn" ở cột Quản lý).
- B2 Bước nâng cấp CHÉP đúng lựa chọn đang có: 'kho_ql_chinh_tay' = '1' → manager `kho_chinh_tay` = 1 (còn lại 0); 'kho_px_nv_can_duyet' = '0' → staff
  `kho_xuat_khong_duyet` = 1 (còn lại 0). Chạy lại không đổi gì (INSERT OR IGNORE). Sau bước này máy chủ CHỈ đọc pos_permissions (một hàm đọc quyền kho, thay
  duocChinhTay duong.js:389 và nvCanDuyet duLieu.js:112 ở MỌI chỗ gọi: duong.js:242/382/444, phatSinh.js:111 — K4); khoá cũ trong pos_settings giữ nguyên,
  không đọc nữa. Màn Cài đặt kho BỎ 2 công tắc đó (thay bằng một dòng "Quyền kho ở Quản lý › Ai được làm gì" bấm mở được).
- B3 "Ai được làm gì" có nhóm Kho: 3 dòng trên + dòng chữ (không ô tick) "Sửa công thức món · % hao hụt · sửa / huỷ phiếu — chỉ chủ quán".
- B4 (P2) **Chỉ chủ quán lưu "Ai được làm gì"**: PUT /users/permissions/:role → chủ quán (khoá ở máy chủ; người khác 403 `CHI_CHU_QUAN`), dù có quyền
  manage_permissions. GET giữ như cũ. (Mục này lấy ra khỏi BAO-MAT-POS-1 — chat ghi khi viết phiếu đó.)
### C. Bảng sửa loạt (Kho › Thiết lập › Nguyên liệu)
- C1 Nút **"✎ Sửa hàng loạt"** (chỉ người có quyền B1 thấy). Bảng: Tên · Nhóm · Nhà cung cấp · Giá hiện hành (đ / đơn vị lưu, vd đ/kg) · Hạn dùng (ngày) · Báo sắp
  hết dưới · Đang dùng · Đang có (CHỈ XEM, mờ). Lọc nhóm + ô tìm có sẵn vẫn dùng được khi đang sửa. Ô đã đổi tô vàng; đếm "Đã sửa N ô trên M nguyên liệu".
- C2 Tick nhiều dòng → "Giá các dòng đã tick: [±x] % · Áp" — làm tròn theo MỘT hằng số có tên (đề xuất 1.000 đ; kế hoạch ghi rõ), chỉ đổi ô trên màn (chưa lưu).
  "Bỏ hết" trả về như lúc mở.
- C3 "Xem lại & lưu" → danh sách "<tên> · <trường>: cũ → mới" + ô **Lý do** (chip nhanh: Nhà cung cấp đổi giá · Đổi nhà cung cấp · Sửa nhập nhầm · Xếp lại nhóm;
  bấm chip điền chữ, gõ thêm được) → nút Lưu mờ tới khi có lý do → MỘT yêu cầu tới hàm A1. 409 → báo đúng dòng + "tải lại để thấy số mới", không mất ô đang sửa.
- C4 Rời màn / thoát bảng khi còn ô chưa lưu → hỏi (dùng lại cơ chế hỏi khi rời màn của KHO-MON-1 nếu có).
- C5 Điện thoại: bảng cuộn ngang, cột Tên đứng yên; ô gõ ≥ 16 px; không làm cả trang rộng ra (scrollWidth = bề rộng màn).
### D. Thẻ nguyên liệu (trên thẻ KHO-THE-1)
- D1 Sửa tại chỗ (bút chì) → Lưu mở cùng hộp "cũ → mới + Lý do" như C3, gọi hàm A1.
- D2 Mục **"Nhật ký sửa"** trong thẻ, dưới lịch sử lô: mới nhất trên — "<người> · dd.mm hh:mm · Lý do: …" + từng dòng "<trường>: cũ → mới"; 20 lượt gần nhất +
  "Xem thêm". Sửa từ bảng hay từ thẻ đều hiện ở đây. Nhân viên XEM được thẻ (như hôm nay) nhưng không thấy nhật ký sửa giá nếu hôm nay họ không thấy giá
  (KHO-2b: giá ẩn với nhân viên — tinh.KHOA_GIA / anGia; dòng nhật ký trường giá cũng phải ẩn).
### E. Nhà cung cấp (N1)
- E1 Màn riêng **Kho › Thiết lập › Nhà cung cấp** (chuyển khối "Nhà cung cấp" khỏi NguyenLieu.jsx): Tên · SĐT · Ghi chú · số nguyên liệu hay mua · số lô đã nhập ·
  Đang dùng / Ngừng dùng. "＋ Thêm" (tên bắt buộc, SĐT tuỳ chọn) KHÔNG hỏi lý do; "＋ Thêm" ở chỗ chọn nhà cung cấp (KHO-THE-1 B3) giữ nguyên.
- E0 Tab "Nhà cung cấp" đặt trong Kho › Thiết lập, sau "Nguyên liệu" (GON-MENU-2 đã sắp hàng Thiết lập: Món & công thức · Giá bán · Nguyên liệu · Định mức · Hao hụt · Cài
  đặt kho) — chèn đúng một chỗ, không lối tắt từ Quản lý.
- E2 Sửa tên / SĐT / ghi chú / Ngừng dùng → lý do + nhật ký qua cùng cơ chế A1 / A4 (đối tượng nha_cung_cap) + cùng quyền `kho_sua_nguyen_lieu`. Xoá chỉ khi chưa
  nguyên liệu, lô, phiếu nào dùng (+ lý do); đã dùng → chỉ Ngừng dùng (lịch sử lô / phiếu vẫn hiện tên lúc đó). Đường chung duong.js:90 tách cho nha-cung-cap;
  **nhóm nguyên liệu giữ như cũ** (ngoài phạm vi — ghi Phát hiện nếu thấy cần).
### F. Kiểm
- F1 `cong_cu/thu_KHOSUALOAT1.js` (giả lập máy chủ thật + CSDL thử) ĐỎ trên gốc. Ca bắt buộc: sửa một / sửa loạt 3 nguyên liệu → đúng cột, đúng nhật ký (mỗi
  trường một dòng, cùng mã lượt), một dòng Diễn biến; thiếu lý do → 400, không ghi gì; `cu` lệch (người khác vừa sửa) → 409, không ghi gì; dòng thứ 3 lỗi (tên
  trùng) → cả lượt không ghi; trường cấm (don_vi_luu, ton…) → 400; không đổi gì → 200 không nhật ký; quản lý chưa có quyền → 403, có quyền → 200 + Diễn biến
  chú ý; nhân viên có dòng allowed = 1 vẫn 403; chủ quán → không chú ý; Cài đặt kho không còn danh sách ngưỡng + không còn đường ghi ngưỡng ngoài hàm A1 (đường cũ /kho/nguong → 404 hoặc gọi A1 có lý do — kế hoạch chọn); đổi nhóm → MỘT dòng Diễn biến có %
  hao hụt; nhà cung cấp: thêm không lý do OK, sửa thiếu lý do 400, xoá khi đã có lô → 409; nâng cấp chép quyền đúng 4 tổ hợp (ql 1/0 × nv cần duyệt 0/1) và chạy
  lại không đổi; sau nâng cấp chỉnh tồn tay / xuất của nhân viên theo pos_permissions (đổi khoá cũ trong pos_settings KHÔNG còn tác dụng); PUT
  /users/permissions bởi quản lý có manage_permissions → 403, chủ quán → 200; nhân viên xem nhật ký không thấy giá; bảng nhật ký có trong sao lưu.
- F2 K5 phải KHÔNG bị chặn: thêm nguyên liệu (không lý do) · Nhận hàng / nhập ở thẻ (tự đặt giá theo lô nếu KHO-THE-1 làm vậy) · kiểm kê tối / bàn giao sáng ·
  chỉnh tồn tay của chủ quán + quản lý đã được cấp · nhân viên xuất khi đã cho "không cần duyệt" · giá vốn pha chế · hao hụt tính tiền theo giá hiện hành mới ·
  bài KHO-GON-1/2, KHO-DON-VI-1, KHO-MON-1, HAO-HUT-1, KHO-THE-1 xanh · quầy / App không đổi (`thu_HOPDONG_KH.js` xanh).
- F3 Đột biến (có đối chứng; VS- + BV-): bỏ kiểm lý do · bỏ so `cu` (ghi đè) · ghi từng dòng ngoài giao dịch · ghi đè cả 12 cột · bỏ chặn nhân viên theo vai trò ·
  đọc lại khoá pos_settings cũ cho chỉnh tồn tay / xuất · bỏ khoá chỉ-chủ-quán ở PUT permissions · PUT /kho/nguong bỏ lý do · nhật ký giá lộ cho nhân viên.
- F4 `/soat-bao-mat`, `/ra-soat`, `npm test`, `--day-du`, `node tu_chay/cong.js chay` ĐẠT; Chrome chụp bảng sửa loạt (đang sửa, hộp xem lại), thẻ có nhật ký, màn Nhà
  cung cấp, "Ai được làm gì" nhóm Kho ở 390 / 820 / 1.280 px, scrollWidth = bề rộng màn (không có Chrome → CHƯA KIỂM). Thử tay (báo cáo, điện thoại / máy tính
  bảng): (1) Kho › Thiết lập › Nguyên liệu › Sửa hàng loạt: tick 2 nguyên liệu, Áp +5%, Xem lại, chọn "Nhà cung cấp đổi giá", Lưu → mở thẻ một nguyên liệu thấy
  "Nhật ký sửa"; (2) Quản lý › Ai được làm gì: tick "Sửa thông tin nguyên liệu" cho Quản lý → đăng nhập quản lý sửa một giá → Diễn biến có dòng cam;
  (3) Kho › Thiết lập › Nhà cung cấp: sửa SĐT một nhà cung cấp (có lý do) → thấy trong Diễn biến.

## Phạm vi
- viec/KHO-SUA-LOAT-1/**
- client/src/pages/Kho/**
- client/src/pages/Settings.jsx
- client/src/utils/api.js
- client/dist/**
- server/kho/**
- server/routes/users.js
- server/routes/backup.js
- server/nang_cap/*_sua_nguyen_lieu.js
- cong_cu/thu_KHOSUALOAT1.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~700 dòng code + ~500 dòng thử. **Phương án đơn giản nhất đã xét:** MỘT hàm sửa cho thẻ + bảng + ngưỡng (không viết đường thứ hai); quyền dùng pos_permissions +
checkPermission có sẵn (không bảng quyền mới); nhật ký một bảng chung cho nguyên liệu + nhà cung cấp; bảng sửa loạt là màn Nguyên liệu bật chế độ sửa (không màn
mới); không tải / nhận file Excel (Q7 A).

## Đổi cấu trúc DB
có — bước nâng cấp `*_sua_nguyen_lieu.js`: bảng nhật ký sửa; gieo 3 quyền kho vào pos_permissions (chép từ 2 khoá pos_settings). Chỉ THÊM, chạy lại không đổi gì,
không xoá khoá cũ.

## Thư viện mới
không

## Soát bảo mật
có (phân quyền mới + khoá chỉ chủ quán lưu phân quyền, chặn nhân viên theo vai trò, ẩn giá trong nhật ký)

## Cấm
- KHÔNG sửa server/routes/kh/**, server/utils/donApp.js, server/routes/orders.js, HOP_DONG_API_KH.md, client/src/pages/BanHang/**.
- KHÔNG đổi tồn, giá vốn lô, cách tính hao hụt / kiểm kê / giá vốn; KHÔNG đổi luật duyệt xuất 27.11 (chỉ CHUYỂN chỗ cài sang pos_permissions); KHÔNG xoá cột / khoá cũ.
- KHÔNG làm tải / nhận file Excel. KHÔNG đụng nhóm nguyên liệu (chỉ nhà cung cấp).

## Bổ sung — chủ quán đồng ý 01.12.2026 19:10 (Phát hiện của KHO-THE-1, chat bàn 44 chép)
- B-THE-1 (tiền vốn): nhận hàng / nhập lô có giá 0 đ (hàng tặng, hàng thử) KHÔNG kéo giá nhập của nguyên liệu về 0 — giữ giá nhập cũ (KHO-THE-1 1A: giá nhập theo lô mới
  nhất CÓ GIÁ > 0). Ca thử: lô 0 đ sau lô 120.000 đ/kg → giá nhập vẫn 120.000; lô đầu tiên 0 đ → giá nhập 0 (không có gì để giữ). Đột biến: bỏ điều kiện > 0.
- B-THE-2: ảnh nguyên liệu (`ANH_NGUYEN_LIEU`, client/src/pages/Kho/anh.js) dùng cùng vòng hạ chất lượng như ảnh món (`tran` + `ha`), trần = giới hạn máy chủ
  của ảnh nguyên liệu — Safari ra JPEG vượt trần thì tự hạ, không báo lỗi oan. Ca thử: khối giả > trần ở lần đầu → hạ tới khi ≤ trần.
- Huỷ phiếu nhận hàng: GIỮ giá nhập như hiện tại (không đổi — chủ quán đồng ý đề xuất máy KHO-THE-1).
