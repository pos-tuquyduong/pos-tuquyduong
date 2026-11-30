# KHO-MON-1 — Món & công thức gọn: một loại nhóm, Topping là một nhóm cố định, một màn sửa món một nút Lưu, Kho hai tầng, nút ← ở mọi màn con của Kho

<!-- Phiếu do chat POS soạn 29.11.2026 (bàn 42, main d4f446a9). Máy: Claude Code · OPUS. Đổi cách lưu nhóm / topping (dữ liệu món, giá thêm
     topping) → "Chờ duyệt kế hoạch". LÀM SAU GIAO-DIEN-4b (cùng client/src/pages/Kho/**) và SAU TOPPING-2 (cùng server/utils/topping.js,
     products.js): chat ghép main vào nhánh trước khi máy bắt đầu.

     BẢN THỬ ĐÃ CHỐT (chủ quán 29.11 14:29 trả lời: C1 · C2 · C3 · C3b · C4 · C5 đều "Đồng ý"):
       https://claude.ai/artifact/6KFgiDcinVBsxxyu9KaPa1 (bản 1795936868-5650) — chép ở viec/KHO-MON-1/ban_thu_mon.html (+ logo.png).
       Bản thử = HÀNH VI đã chốt, KHÔNG chép mã (dữ liệu giả, không gọi API). Lời chủ quán kèm theo (29.11):
       - "Bán theo nên có mặc định và cả tuỳ chỉnh"; "có cần thêm Món bán và Topping này không? … làm đơn giản hơn" → bỏ ô Loại, topping = nhóm Topping.
       - "nhóm Topping này nên mặc định không có sửa xoá vì nếu không nhỡ xoá thì sau này tạo topping khác máy không nhận" → khoá ở MÁY CHỦ.
       - Phàn nàn gốc (ảnh 13:33): chưa có nút back, chưa thêm được nhóm, thao tác rườm rà, "Thứ tự" khó hiểu, ô tính "phần" rời với số g,
         topping nên có công tắc rồi tick, ghi chú xuống dưới.

     CHAT ĐÃ ĐỌC (main d4f446a9):
       - client/src/pages/Kho/SanPham.jsx (283 dòng): danh sách xếp theo `nhom_id` (kho_nhom_cong_thuc) :66–71; màn chi tiết = 3 khối 3 nút lưu —
         ThongTinMon :126–159 (PUT /products/:id + PUT /products/price theo sx_product_type/sx_product_id), ToppingMon.jsx (productsApi.update),
         ChiTiet :161–281 (PUT /kho/san-pham/:id: kieu, nhom_id, han_ngay, cong_thuc, cho_ban_thieu, me_ra, me_ghi; công thức chỉ chủ quán).
         "Quay lại" chỉ ở CUỐI màn :278. Ô "Thứ tự" = sort_order :151. Ô tính "Tính cho N phần" + nút Tính :233–240 (GET …/trien-khai).
         Ô "Nhóm (tab ở màn Bán hàng)" = `category` (/products/nhom) :140–142 — KHÁC nhóm của danh sách → Cà Phê Đen ở "Cà phê" (kho) nhưng tab
         "Nước ép" ở quầy (ảnh chủ quán 29.11). `ToppingMon.jsx` chép nhóm hiện mã thô `"${sp.category}"` ("juice").
       - server/routes/products.js:343–430 nhóm món pos_nhom_mon (ma = category, ten, thu_tu, hien_quay, hien_app) — POST /nhom, PUT /nhom-thu-tu,
         PUT /nhom/:ma (tên, công tắc), DELETE /nhom/:ma (MA_NHOM_GOC :345 = ['juice','tea'] không xoá; còn món → 409).
       - Topping: cột `la_topping`, `gia_ban_rieng`, `topping_cho_mon` (products.js:126–187); quầy BanHangMoi.jsx:31 tab ảo `topping_rieng` chỉ hiện topping
         có gia_ban_rieng > 0 (:340–345). server/utils/topping.js (TOPPING-1; TOPPING-2 đổi giới hạn phần).
       - "% lệch cho phép" theo NHÓM CÔNG THỨC: kho_nhom_cong_thuc.lech_cho_phep, sửa ở DinhMuc.jsx:24–35 (PUT /kho/nhom-cong-thuc/:id).
       - Kho/index.jsx:44–58 13 nút tab một hàng; tab 'cs' Chưa sẵn sàng bán (GET /kho/mon-chua-san, duong.js:402 → banHang.monChuaSan); tab 'sx'.
       - Màn con thiếu nút lui ở TRÊN: SanPham chi tiết / thêm món, XemPhieu.jsx:152/269 ("Quay lại" cuối), NguyenLieu.jsx:74/180 (DanhMuc — "Xong" cuối).
       - Nhập từ SX: NhapSx.jsx + server/kho/nhapSx.js + duong.js:174–186 (POST /kho/nhap-sx, chủ quán). Đã nhập thật 28–29.10 (KHO-1, PR #49);
         SX tách hẳn 17.11 (không còn server/utils/sxApi.js). -->

**Chat bàn 43 (30.11):** nhánh đã ghép KH-MUA-2 (gồm GIAO-DIEN-4b + MATKHAU-1; PR #114 → #115 → #116 chờ gộp). TOPPING-2 CHƯA có —
viết kế hoạch trên code hiện tại, ghi rõ chỗ đụng `server/utils/topping.js`; chat ghép TOPPING-2 trước khi máy bắt tay làm.
Bước nâng cấp: 038 MATKHAU-1, 039 KH-MUA-2, 040 KHO-DON-VI-1 → việc này dùng **041** (chat đổi lúc gộp nếu cần).

**Chờ duyệt kế hoạch:** viết `viec/KHO-MON-1/ke_hoach.md`, commit, push, rồi DỪNG ở bước 3 của `/lam-viec`.

## Mục tiêu
Chủ quán / quản lý cài món nhanh, nhìn là hiểu: MỘT loại nhóm (đúng tab ở quầy + App), topping chỉ là nhóm Topping, MỘT màn sửa món với MỘT nút Lưu,
nút ← luôn ở trên cùng; Kho chỉ hiện việc hằng ngày, việc cài đặt gom vào "Thiết lập".

## Nghiệm thu
### A. Một loại nhóm (C2)
- A1 Danh sách món ở Kho xếp theo nhóm món `pos_nhom_mon` (= tab quầy / App), theo `thu_tu`; "Chưa xếp nhóm" cuối. Ô "Nhóm" của màn sửa món là CÙNG danh sách.
- A2 Ngay trong danh sách: "+ Nhóm mới" (POST /nhom sẵn có), bút chì đổi tên (PUT /nhom/:ma), ↑ ↓ thứ tự nhóm (PUT /nhom-thu-tu) — dùng route NHOM-MON-1, không viết route thứ hai.
  Ô chọn nhóm của món có "+ Tạo nhóm mới…" (hộp nhỏ, tạo xong chọn luôn).
- A3 `kho_nhom_cong_thuc` thôi hiện ở màn món. "% lệch cho phép" (DinhMuc, đang theo nhóm công thức): KẾ HOẠCH đề xuất MỘT cách giữ đúng hành vi
  cảnh báo lệch thành phẩm (vd chuyển theo nhóm món, chép giá trị cũ theo tên trùng, bước nâng cấp chỉ THÊM) — chủ quán duyệt ở bước kế hoạch. Dữ liệu cũ
  không mất (bảng cũ giữ nguyên).
### B. Topping = nhóm Topping cố định (C3b)
- B1 Nhóm mã cố định (hằng số có tên, vd `topping`) có sẵn qua bước nâng cấp (chỉ THÊM, chạy lại không đổi gì). MÁY CHỦ chặn: xoá (thêm vào MA_NHOM_GOC),
  đổi tên, đổi mã → 409 `NHOM_CO_DINH` (ca thử gọi THẲNG route, không qua màn). Thứ tự nhóm Topping vẫn đổi được.
- B2 MỘT nguồn sự thật: món là topping ⇔ `category` = mã nhóm Topping. Kế hoạch chọn: bỏ dùng `la_topping` hoặc để máy chủ TỰ đặt `la_topping` theo
  category ở MỌI đường ghi món (POST/PUT /products, thêm món ở Kho, chép nhóm) — không đường nào đặt lệch được (ca thử từng đường, K4). Bước nâng cấp:
  món `la_topping = 1` hiện có → category nhóm Topping (sao lưu bảng trước).
- B3 Chuyển một topping RA khỏi nhóm Topping khi nó đang có trong `topping_cho_mon` của món khác: máy chủ trả số món + tên (không ghi) → màn hỏi "Trân châu
  đen đang được thêm vào 5 món… Vẫn chuyển?" → xác nhận thì gỡ khỏi các món đó TRONG CÙNG giao dịch với đổi nhóm. Chuyển món thường VÀO nhóm Topping
  khi nó đang có danh sách topping riêng → xoá danh sách đó cùng giao dịch (topping không có topping) + hỏi tương tự.
- B4 Quầy / App KHÔNG đổi hành vi: tab quầy vẫn chỉ hiện topping bán riêng (gia_ban_rieng > 0), khung chọn món vẫn như TOPPING-1/2. `/api/kh` (menu, nhóm)
  KHÔNG đổi câu trả — nhóm Topping không lộ thành nhóm món thường ở App. Nếu thấy buộc phải đổi hợp đồng → DỪNG, ghi `## Câu hỏi`.
- B5 Màn topping (bản thử: mở Trân châu đen): giá ghi "Giá thêm vào ly (đồng / phần)"; công tắc **Bán riêng như một món** (tắt = gia_ban_rieng NULL; bật
  = ô giá riêng > 0); khối **Món được thêm topping này** tick được — lưu = cập nhật `topping_cho_mon` của từng món được tick / bỏ tick, MỘT giao dịch;
  không hiện ghi chú nhanh.
### C. Màn sửa món — một màn, một nút Lưu (C3)
- C1 Thanh trên: nút "← Món & công thức" + dòng "Kho › Thiết lập › Món & công thức › <tên>". Đang có thay đổi mà bấm ←, đổi tab, hoặc rời trang → hỏi
  "Chưa lưu thay đổi…" (hộp trong màn, KHÔNG window.alert/confirm). Điện thoại: chỉ mũi tên.
- C2 Thanh Lưu ở đáy (dính) CHỈ hiện khi có thay đổi: "Có thay đổi chưa lưu" · Bỏ thay đổi · Lưu. Lưu = MỘT yêu cầu tới MỘT đường máy chủ ghi tất cả
  (tên, nhóm, giá, bán theo, đang bán, ảnh giữ đường riêng như cũ, cách làm, công thức, hạn, mẻ, cho bán khi thiếu, topping, ghi chú) trong MỘT giao dịch;
  máy chủ kiểm quyền TỪNG PHẦN như hôm nay (công thức / cách làm / hạn: chỉ chủ quán; còn lại manage_settings) — gửi phần không có quyền → 403, KHÔNG ghi gì.
  Màn khoá ô công thức với quản lý (dòng "chỉ chủ quán sửa"). Giá vẫn tự tra / ghi qua hàm giá sẵn có (không chép công thức giá).
- C3 **Bán theo**: chip mặc định `ly · chai · gói · phần` + đơn vị quán đã thêm; "+ Khác" gõ thêm (≤ 12 ký tự) → lưu vào danh sách chung (khoá Cài đặt,
  hằng số tên khoá một chỗ) để món sau chọn lại. Món mới mặc định `ly`; món vào nhóm Topping mặc định `phần` (nếu đang `ly`).
- C4 Bỏ ô "Thứ tự" — thay bằng "Sắp thứ tự" ở danh sách (↑ ↓ trong nhóm, ghi sort_order; quầy / App xếp đúng như cũ).
- C5 Công thức: tiêu đề "Công thức cho 1 <bán theo>"; chip **Pha khi có đơn / Làm sẵn theo lô** (chưa định lượng = chưa chọn, chữ đỏ "quầy chưa bán được");
  dòng nguyên liệu: tên · ô số · đơn vị · ✕ (khối hẹp ~560 px, số đứng sát tên); "+ Thêm nguyên liệu — gõ tên" (tìm trong danh sách, gồm cả món làm sẵn
  dùng làm thành phần như hôm nay). Làm sẵn: hạn dùng, mẻ (me_ra / me_ghi giữ). Pha khi có đơn: công tắc "Vẫn cho bán khi thiếu nguyên liệu".
- C6 **Tính nguyên liệu pha**: [−] N [+] <bán theo> → danh sách lượng tự nhảy khi đổi N hoặc sửa số trong công thức (không nút Tính); g ≥ 1.000 hiện kg,
  ml ≥ 1.000 hiện lít. Có thành phần là món làm sẵn → dùng phép triển khai của máy chủ (tinh.trienKhai, gọi lại sau khi ngừng gõ), không tính lệch hai nơi.
- C7 Món thường: khối **Topping** — công tắc "Cho thêm topping"; tắt = chip mờ không bấm được (và lưu = danh sách rỗng); bật = chip sáng, tick. Bật mà
  chưa tick → dòng nhắc. Khối **Ghi chú nhanh** ở CUỐI; nút "Chép topping & ghi chú cho cả nhóm <TÊN nhóm>" (tên, không mã) — hỏi trước khi chép.
### D. Kho hai tầng (C1)
- D1 Hàng chính: Việc hôm nay · Pha chế · Nhận hàng · Phát sinh · Tồn kho · Phiếu · Đặt hàng · **Thiết lập** (chỉ chủ / quản lý). Thiết lập mở hàng
  con: Món & công thức · Nguyên liệu · Định mức · Cài đặt kho (Nhập từ SX bỏ — xem E). Huy hiệu cũ giữ đúng chỗ.
- D2 Bỏ tab "Chưa sẵn sàng bán" → chip lọc "Chưa sẵn sàng bán N" trong danh sách món, đếm bằng CÙNG vị từ máy chủ đang dùng (`banHang.monChuaSan`) —
  không viết vị từ thứ hai (K4). Lối "Mở món" từ chỗ khác (moId) vẫn mở đúng món.
- D3 Màn con Kho có ← ở TRÊN: món (sửa / thêm), xem phiếu (← Phiếu), Nguyên liệu › danh mục / nhà cung cấp (← Nguyên liệu). Dùng nút lui chung của
  GIAO-DIEN-5 nếu đã gộp (chat ghép main trước); chưa có thì dùng TieuDeMan + một nút, không chép CSS lần hai.
### E. Bỏ hẳn "Nhập từ SX" — CHỌN: A (chủ quán 29.11 14:36)
- Bỏ màn NhapSx.jsx, nút tab, POST /kho/nhap-sx (duong.js), server/kho/nhapSx.js + mọi chỗ chỉ nó dùng (multer cho đường này, THU_MUC_TAM…) và bài thử
  chỉ của nó (bài sửa thường, LUAT §6.8, ghi SỐ CA). Dữ liệu đã nhập GIỮ NGUYÊN (không đụng bảng). Trước khi xoá: grep mọi chỗ gọi nhapSx /
  hằng số của nó (TEN_CHINH_THUC, chuanTenHienThi…) — hàm dùng chung ở tinh.js giữ lại. Ca thử: POST /kho/nhap-sx → 404; Kho không còn nút.
### F. Kiểm
- F1 `cong_cu/thu_KHOMON1.js` (giả lập máy chủ thật + CSDL thử) ĐỎ trên gốc. Ca bắt buộc: nhóm Topping xoá / đổi tên / đổi mã gọi thẳng route → 409
  NHOM_CO_DINH; thứ tự nhóm Topping đổi được; bước nâng cấp chạy 2 lần không đổi, món la_topping cũ sang đúng nhóm; mọi đường ghi món giữ "topping ⇔
  nhóm Topping" (POST, PUT, thêm ở Kho, chép nhóm — mỗi đường một ca); chuyển topping đang dùng ra ngoài: lần 1 trả danh sách không ghi, xác nhận thì gỡ
  khỏi đúng các món, cùng giao dịch (lỗi giữa chừng → không đổi gì); Lưu một lần: quản lý gửi công thức → 403 và KHÔNG ghi phần nào (giá, tên giữ nguyên);
  chủ quán lưu đủ → mọi phần đổi đúng, giá đi qua hàm giá sẵn có; đơn vị "+ Khác" lưu một lần, chuỗi > 12 / rỗng → 400; sắp ↑ ↓ đổi đúng hai món, quầy
  đọc ra đúng thứ tự; chip "Chưa sẵn sàng bán" đếm = /kho/mon-chua-san; tick ngược từ topping = tick ở món (cùng dữ liệu, đọc lại hai phía khớp).
- F2 K5 phải KHÔNG bị chặn: quầy bán món có topping + topping bán riêng (bài TOPPING-1 / TOPPING-2 xanh) · App menu / bao-gia / đơn có topping
  (`thu_HOPDONG_KH.js` xanh, câu trả /api/kh KHÔNG đổi) · cảnh báo lệch thành phẩm pha chế vẫn bắn đúng ngưỡng cũ (ca dữ liệu cũ) · nhóm juice / tea
  vẫn không xoá được · bài KHO-GON-1 / KHO-GON-2 / NHOM-MON-1 / ANH-MON-1 xanh.
- F3 Đột biến (có đối chứng): bỏ chặn đổi tên nhóm Topping · bỏ chặn xoá · một đường ghi món quên đặt topping theo nhóm · gỡ topping khỏi món ngoài giao
  dịch · lưu một lần ghi phần có quyền rồi mới 403 · chip chưa sẵn sàng dùng vị từ riêng · bỏ hỏi khi chuyển topping đang dùng.
- F4 `/soat-bao-mat`, `/ra-soat`, `npm test`, `--day-du`, `node tu_chay/cong.js chay` ĐẠT; Chrome: chụp Món & công thức (danh sách + Cà Phê Đen + Trân
  châu đen) ở 390 / 820 / 1.280 px, scrollWidth = bề rộng màn (không có Chrome → CHƯA KIỂM). Thử tay (báo cáo, điện thoại): (1) Kho › Thiết lập › Món &
  công thức › "+ Nhóm mới" Cà phê, mở Cà Phê Đen chọn nhóm Cà phê, Bán theo "ly", Lưu → quầy thấy ở tab Cà phê; (2) mở Trân châu đen, tick 2 món trà,
  Lưu → mở món trà thấy trân châu đã tick; (3) sửa công thức rồi bấm ← → máy hỏi trước khi bỏ.

## Phạm vi
- viec/KHO-MON-1/**
- client/src/pages/Kho/**
- client/src/components/TieuDeMan.jsx
- client/src/components/NutLui.jsx
- client/src/utils/api.js
- client/dist/**
- server/kho/**
- server/routes/products.js
- server/utils/topping.js
- server/nang_cap/*_nhom_topping.js
- server/routes/backup.js
- cong_cu/thu_KHOMON1.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js
- HOP_DONG_API_KH.md

## Ngân sách
~600 dòng code (chủ yếu SanPham.jsx viết lại + một đường lưu gộp) + ~450 dòng thử. **Phương án đơn giản nhất đã xét:** dùng lại route nhóm NHOM-MON-1,
hàm giá, phép triển khai công thức có sẵn; topping không thêm cột mới (suy từ nhóm); một đường lưu gộp gọi lại các hàm kiểm đang có thay vì viết luật mới.
SanPham.jsx sắp > 500 dòng → tách theo việc (DanhSachMon / SuaMon / KhoiCongThuc / KhoiTopping), không tách theo kích thước.

## Đổi cấu trúc DB
có — bước nâng cấp số trống kế tiếp `*_nhom_topping.js` (nhóm Topping cố định + chuyển món la_topping cũ; + phần A3 nếu kế hoạch cần). Chỉ THÊM, sao lưu bảng trước.

## Thư viện mới
không

## Soát bảo mật
có (khoá nhóm Topping ở máy chủ, quyền từng phần của đường lưu gộp)

## Cấm
- KHÔNG sửa server/routes/kh/**, server/utils/donApp.js, server/routes/orders.js (câu trả App không đổi — buộc đổi thì DỪNG hỏi). Hợp đồng /api/kh: máy không sửa (chat ghi
  dòng bổ sung Q3 lúc ghép — xem Phạm vi).
- KHÔNG sửa client/src/pages/BanHang/** ngoài việc đọc; quầy giữ hành vi TOPPING-1 / TOPPING-2.
- KHÔNG đổi cách tính giá, tồn, phiếu; không tự quyết A3 (chờ duyệt kế hoạch).
