# KHO-THE-1 — trạng thái

## Đối chiếu bản chụp (bước 1, 01.12.2026)
- Nhánh: viec/KHO-THE-1 · cây sạch · HEAD 6603a11 = FETCH_HEAD 6603a11 → không kéo.
- git log --oneline -3:
  - 6603a11 PHIEU: KHO-THE-1 — them A6 (doi nhom nguyen lieu ghi Dien bien, sau HAO-HUT-1) — chat ban 43
  - 383f1d8 Ghep main (#120 HAO-HUT-1) vao viec/KHO-THE-1 truoc khi may chay — chat ban 43
  - 7e14544 Merge pull request #120 from pos-tuquyduong/viec/HAO-HUT-1

## Tiến độ
- Bước 1–2 xong. Bước 3: kế hoạch ở `ke_hoach.md` — phiếu "Chờ duyệt kế hoạch" → DỪNG chờ chủ quán duyệt.
- Soát kế hoạch (agent độc lập chỉ đọc, 4 câu): góp ý ghi ở `ke_hoach.md` mục 12 (số lô tính lúc đọc thay vì cột; đường ghi tách file; khoá giá theo
  KHOA_GIA; D1 dùng khuôn lô thành phẩm; sửa đúng vị từ tenQuyCachThemDuoc; trần ảnh 23 KB; ca bổ sung cho C1–C3, D1, B1, E1, F4).
- Stop hook báo `npm test` đỏ (thu_BH2 G1 "bad revision cbbb809", thu_NDAPI1 A2): do kho NÔNG (phiên mở thiếu lịch sử). Đã `git fetch --unshallow`
  (chỉ tải lịch sử, không đổi file) → `npm test` PASS 143 · FAIL 0.

- 01.12 (tiep): chủ quán DUYỆT 1A 2A 3A 4A 5A + mục 12 + ngân sách ~730 (ghi đầu ke_hoach.md). Đồng bộ: HEAD 54362560 = FETCH_HEAD 54362560.
  - 54362560 KHO-THE-1: ke hoach (cho duyet) + trang thai
  - 6603a11a PHIEU: KHO-THE-1 — them A6 (doi nhom nguyen lieu ghi Dien bien, sau HAO-HUT-1) — chat ban 43
  - 383f1d89 Ghep main (#120 HAO-HUT-1) vao viec/KHO-THE-1 truoc khi may chay — chat ban 43
- Bước 4–6 (01.12): bài mới `cong_cu/thu_KHOTHE1.js` đỏ trên gốc (17 đạt · 73 hỏng), xanh sau vá (90 đạt · 0 hỏng); 5 bài cũ sửa theo hành vi chủ
  quán đã duyệt (BAO1a, KHO2b, KHODONVI1, KHOGON2, KHOMON1 — LUAT §6.8, bản gốc mỗi bài đỏ trên code mới). Bằng chứng: `bang_chung_do.txt`.
  `npm test -- --day-du` PASS 148 · FAIL 0. Đột biến: 28 / 28 BẮT (đối chứng xanh). F4 Chrome: `node viec/KHO-THE-1/chup_f4.js <thư mục>` —
  12 ảnh (thẻ mới, thẻ đang có + khối nhập, Tồn kho, món Đào giao × 390 / 820 / 1.280 px), tràn ngang 0 px ở cả 12.

## Đột biến (cổng A17 / A18) — `python3 viec/KHO-THE-1/dot_bien.py`
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| giá theo đơn vị (quyCach.boDoi .gia) | VS-TIN-GIA-MAN | T8a |
| tinh.giaVeLuu | VS-GIA-KHONG-QUY-KG | T8a |
| tạo + nhập một giao dịch (ghiNguyenLieu.tao) | VS-HAI-GIAO-DICH | T3 |
| số lô theo nguyên liệu (loNguyenLieu.soLo) | VS-SO-LO-TOAN-KHO | T18a |
| vị từ tên quy cách (tinh.tenQuyCachHopLe) | VS-QUY-CACH-TRUNG | T12d |
| trạng thái món = menu quầy (mon.trangThaiBan) | VS-TRANG-THAI-RIENG | T15b |
| quyền công thức (mon.kiemLuuMon) | BV-QUYEN-CONG-THUC | T14b |
| bấm Lưu hai lần (ma_gui) | BV-MA-GUI-A1 | T1g |
| 1A giá / hạn theo lô mới nhất (ghiKhoNhan) | BV-GIA-NHAP-LO-MOI | T1f |
| hạn theo số ngày | VS-HAN-BO-NGAY | T1c |
| PUT chỉ ô có gửi | VS-PUT-GHI-DE | T5 |
| khoá đổi đơn vị | BV-DON-VI-DA-DUNG | T6b |
| A6 Diễn biến đổi nhóm | BV-DIEN-BIEN-NHOM · VS-CHU-Y-SAI | T10a |
| số lô kế thừa khi sửa phiếu | VS-SO-LO-KHONG-KE-THUA · VS-SO-LO-BO-HUY | T9b |
| số lô trên phiếu in | BV-SO-LO-PHIEU | T9g |
| huỷ phiếu nhận → giá lùi về lô còn lại | BV-HUY-GIA | T9i |
| nhà cung cấp / nhóm trùng không dấu | VS-NCC-CO-DAU | T13a |
| gợi ý tên đơn vị chung | VS-GOI-Y-CHUNG | T12a |
| lô ở Tồn kho | BV-LO-TOM | T18a |
| sắp xếp hạn gần | VS-SAP-XEP-HAN | T19a |
| thêm món kèm ảnh không tạo hai lần | VS-ANH-GUI-LAI-MON | T17b |
| ảnh: byte đầu · quyền trước khi đọc · quyền ghi · nhân viên xem · xoá kèm nguyên liệu | BV-ANH-BYTE · VS-ANH-DOC-TRUOC-QUYEN · BV-ANH-QUYEN · BV-ANH-NV · BV-XOA-ANH-NL | T20b · T20c2 · T20c · T20a · T20g |

Tên đột biến: VS-TIN-GIA-MAN · VS-GIA-KHONG-QUY-KG · VS-HAI-GIAO-DICH · VS-SO-LO-TOAN-KHO · VS-QUY-CACH-TRUNG · VS-TRANG-THAI-RIENG · BV-QUYEN-CONG-THUC ·
BV-MA-GUI-A1 · BV-GIA-NHAP-LO-MOI · VS-HAN-BO-NGAY · VS-PUT-GHI-DE · BV-DON-VI-DA-DUNG · BV-DIEN-BIEN-NHOM · VS-CHU-Y-SAI · VS-SO-LO-KHONG-KE-THUA ·
VS-SO-LO-BO-HUY · BV-SO-LO-PHIEU · BV-HUY-GIA · VS-NCC-CO-DAU · VS-GOI-Y-CHUNG · BV-LO-TOM · VS-SAP-XEP-HAN · VS-ANH-GUI-LAI-MON · BV-ANH-BYTE ·
VS-ANH-DOC-TRUOC-QUYEN · BV-ANH-QUYEN · BV-ANH-NV · BV-XOA-ANH-NL
Kết quả: TỔNG 28 đột biến · BẮT 28 · SỐNG 0 · HỎNG 0 · LẠC 0 (ĐỐI CHỨNG XANH · 90 đạt · 0 hỏng).
Đổi tên so với kế hoạch: VS-HAN-THEO-MAY → VS-HAN-BO-NGAY (đồng hồ giả một mốc — lệch múi giờ chỉ lộ gần nửa đêm, không dựng được đỏ tất định).

## Soát độc lập — vòng 1 (/ra-soat, agent general-purpose, 01.12) — chép nguyên văn
KHÔNG ĐẠT

Nói ngắn: phần máy chủ (tạo nguyên liệu kèm lô trong một giao dịch, giá quy về đ/kg, số lô, ảnh, quyền) làm chắc và bài thử 90/90 có giá trị thật. Nhưng có MỘT lỗi nặng ở màn món đã nằm sẵn trong bản build (client/dist): sửa công thức của một món "làm sẵn" sẽ âm thầm XOÁ "hạn dùng thành phẩm" và "mỗi mẻ ra". Bài thử không bắt được lỗi này. Cần sửa rồi mới gộp.

LỖI TÌM ĐƯỢC:
1. client/src/pages/Kho/chung.js:45 — NẶNG. Chú thích `// KHO-THE-1 C3: …` dán vào giữa dòng nên nuốt mất hai trường `han_ngay` và `me_ra` của oCua. Đã chạy oCua thật: món lam_san có han_ngay 3, me_ra 10 → `'han_ngay' in o` = false, cả hai undefined. Hậu quả:
   - SanPham.jsx:183 gửi `Number(undefined)` = NaN, JSON đổi thành null.
   - Máy chủ hiểu null là "bỏ hạn" / "bỏ mẻ" (mon.js:171-176) → chủ quán sửa bất kỳ ô nào trong phần công thức của món làm sẵn (dòng công thức, me_ghi, cách làm…) là hạn thành phẩm và mẻ ra bị xoá.
   - Ô hạn / mẻ ở màn mở ra trống, dù món đã có số.
   - Lỗi đã vào bundle: đã soát `client/dist/assets/index-BPnZ4yvM.js`, chuỗi "pha_tai_cho",me_ghi:… liền nhau, không còn han_ngay.
   Khuôn: K7 (dán chú thích đè code), K3 (thu_KHOTHE1 T16a và thu_KHOMON1 C2o chạy oCua thật nhưng chỉ kiểm kieu / topping, không khoá đủ danh sách trường), K4 (cùng lỗi ở mục dưới).
2. server/kho/duong.js:108-109 — cùng khuôn dán chú thích: chú thích "HAO-HUT-1: /hao-hut …" rời khỏi dòng duongHaoHut, nay treo đuôi dòng duongThe. Không hỏng hành vi; là chú thích sai chỗ. K1 / K7.
3. server/kho/duong.js:332-337 (POST /phieu/:id/sua, phiếu nhận) — K4 với 1A. Đường huỷ (duong.js:306-310) có gọi capNhatGiaHan cho nguyên liệu của phiếu cũ, đường sửa thì không. Đường sửa chỉ cập nhật nguyên liệu nằm trong phiếu MỚI (qua ghiKhoNhan). Phiếu sửa bỏ hẳn một dòng nguyên liệu X → gia_nhap / han_ngay của X vẫn theo lô của phiếu đã huỷ, trái 1A "theo lô mới nhất còn lại". Không có ca thử cho trường hợp này.
4. client/src/pages/Kho/KhoiNhapLo.jsx:13-14 và :31 — đường tiền (giá vốn). Giá điền sẵn là giá theo đơn vị của lô trước (vd 60.000 đ/gói). Đổi chip đơn vị (gói → kg) thì ô giá giữ nguyên số mà máy chủ hiểu là đ/kg → lô ghi 60.000 đ/kg thay vì 120.000; 1A còn chép giá sai đó vào gia_nhap. Dòng xem trước có hiện con số này, nhưng không chặn, không đổi giá theo đơn vị, không xoá ô giá. Khuôn K5 / K4 (phép giá theo đơn vị chưa tính luồng đổi đơn vị sau khi đã điền sẵn).

NGHI NGỜ:
- mon.js:510 (trangThaiBan) chép lại vế giá `typeof p.price === 'number' && p.price > 0` của products.js:63 để ra lý do CHUA_GIA. ban_duoc vẫn lấy từ sellable nên màu xanh / đỏ đúng; nhưng lý do là vị từ thứ hai, có thể lệch nếu products.js đổi. Đột biến VS-TRANG-THAI-RIENG chỉ canh ban_duoc.
- Cùng một luật "nguyên liệu đã có dữ liệu" viết hai câu SQL EXISTS ba vế: ghiNguyenLieu.js:52-53 (daDung, máy chủ chặn) và theNguyenLieu.js:41-43 (co_du_lieu, màn khoá). Trái luật "một vị từ" (K4, BAN-HANG-1).
- ghiNguyenLieu.timTrung (ghiNguyenLieu.js:103-107) chỉ chặn trùng không dấu ở POST. PUT đổi tên nhóm / nhà cung cấp (duong.js, vòng lặp nhóm / ncc) vẫn so đúng chữ → vẫn tạo được "Cô Lan" và "co lan" qua đường sửa tên (K4, đường song song).
- Khôi phục sao lưu cũ (chưa có trang kho_anh_nguyen_lieu) chỉ xoá / chèn bảng có trong file (backup.js:228). Ảnh cũ ở lại theo nguyen_lieu_id và có thể gắn nhầm nguyên liệu khác cùng id. Cùng khuôn kho_quy_cach trước đây. T20h chỉ dò BACKUP_TABLES; kế hoạch mục 12.10 hứa ca "khôi phục đưa bảng ảnh về" nhưng không có ca đó.
- loNguyenLieu.loCon gọi soLo(csdl) trên MỌI lô của mọi nguyên liệu (cả lô đã hết) ở mỗi lần GET /kho/ton. Ngày càng chậm theo lịch sử; chưa đo.

NGHIỆM THU: 19/20 mục có bằng chứng (A1–A6, B1–B4, C1–C4, D1, D2, E1, F1–F3 trong thu_KHOTHE1.js T1–T20, K5a–d và bảng 28/28 đột biến). Đã tự chạy lại BV-HUY-GIA: BẮT, đối chứng xanh.
- Mục thiếu: F4. trang_thai.md không ghi kết quả /soat-bao-mat, `node tu_chay/cong.js chay`, cũng không có 3 thao tác thử tay. Chỉ có ảnh chụp Chrome 12 ảnh, tràn ngang 0.
- C3 / C4 có ca nhưng lỗi 1 nằm đúng trong hàm C3 sửa → C3 trên thực tế KHÔNG ĐẠT ("chỉ gập, không đổi thân gửi đi" bị vi phạm).

CHƯA SOÁT ĐƯỢC: không chạy `node tu_chay/cong.js chay`; không chụp Chrome lại; chưa thử tay điện thoại; chưa đọc hết TonKho.jsx, AnhNguyenLieu.jsx, QuyCach.jsx, kho.css, các bài cũ đã sửa, chup_f4.js; chưa soát bảo mật sâu đường ảnh (express.raw sau bộ đọc JSON chung).

BÀI HỌC:
- KHOÁ: ca chạy thật oCua với món lam_san có han_ngay / me_ra, so danh sách khoá BẰNG với bản gốc, kèm ca "sửa một dòng công thức món làm sẵn → han_ngay / me_ra gửi đi giữ nguyên".
- KHOÁ (người gác / bộ kiểm): dò dòng mã mà chú thích `//` nằm GIỮA dòng rồi theo sau là mã có dạng `khoa: giá trị,` — dấu hiệu chú thích nuốt code. Lần này dính 2 chỗ (chung.js:45, duong.js:109).
- KHOÁ: ca 1A cho đường sửa phiếu nhận bỏ một nguyên liệu → giá nhập lùi về lô còn lại.
- NGUYÊN TẮC (K4): ô giá điền sẵn theo đơn vị X thì đổi đơn vị phải đổi giá theo hoặc xoá ô — giá và đơn vị là MỘT cặp.
- NGUYÊN TẮC (K7): chèn chú thích bằng script vào cuối dòng có sẵn là nguy hiểm — thêm chú thích trên dòng riêng.

## Vòng sửa 1 (01.12) — theo báo cáo soát vòng 1
| Lỗi soát | Sửa | Ca đỏ trước | Đột biến |
|---|---|---|---|
| 1 chung.js:45 chú thích nuốt han_ngay / me_ra | chú thích lên dòng riêng | T16d (khoá ĐỦ 17 trường oCua, so BẰNG) | VS-CHU-THICH-NUOT |
| 2 duong.js chú thích HAO-HUT-1 lạc dòng | trả về dòng duongHaoHut | (chú thích, không hành vi) | — |
| 3 sửa phiếu nhận bỏ nguyên liệu → giá không lùi | `capNhatGiaPhieu` chung cho huỷ + sửa (duong.js) | T9j | BV-SUA-GIA (+ BV-HUY-GIA đổi neo) |
| 4 đổi đơn vị sau khi điền sẵn giá | `chung.giaKhiDoiDonVi` — giá đổi theo đơn vị (KhoiNhapLo) | T21 | BV-GIA-DOI-DV |
| nghi ngờ: đổi tên NCC / nhóm trùng không dấu | PUT cũng kiểm timTrung (dòng KHÁC → 409) | T13d (+ T13e K5: giữ tên mình → 200) | BV-DOI-TEN-TRUNG |
| nghi ngờ: hai vị từ "đã có dữ liệu" | theNguyenLieu dùng ghiNguyenLieu.daDung | (dò chung) | — |
Trong lúc sửa mình lặp lại ĐÚNG khuôn lỗi 1 ở theNguyenLieu.js (chú thích nuốt `anh:`) — bài thử bắt ngay (router không nạp, 73 hỏng); đã quét mọi dòng thêm
trong diff tìm `//` theo sau là mã: 0 chỗ còn lại.
Chưa sửa (ghi Phát hiện): CHUA_GIA ở mon.trangThaiBan là lý do giải thích (đỏ / xanh vẫn từ sellable); khôi phục sao lưu cũ không có trang ảnh → ảnh cũ ở lại
(cùng khuôn kho_quy_cach, đường khôi phục chung của backup.js); loCon tính số lô trên mọi lô mỗi lần /ton (chưa đo).
Tên đột biến thêm: VS-CHU-THICH-NUOT · BV-SUA-GIA · BV-GIA-DOI-DV · BV-DOI-TEN-TRUNG. Tổng 32 / 32 BẮT. `npm test -- --day-du` PASS 148 · FAIL 0.

## Phát hiện
- Khôi phục sao lưu cũ (trước bước 043) không có trang kho_anh_nguyen_lieu → ảnh đang có giữ theo nguyen_lieu_id, có thể gắn nhầm nguyên liệu khác cùng id sau
  khôi phục. Cùng khuôn kho_quy_cach (KHO-DON-VI-1). Đề xuất việc sau: khôi phục kho khi máy trống thì xoá cả bảng con không có trong file.
- loNguyenLieu.loCon tính số lô trên MỌI lô mỗi lần GET /kho/ton — đo khi lịch sử dài (vài nghìn lô); nếu chậm, giới hạn soLo theo nguyên liệu có lô còn.
- mon.trangThaiBan: lý do "chưa có giá" viết lại vế giá của products.js:63 (chỉ để giải thích; màu đỏ / xanh lấy từ sellable). Nếu products.js đổi luật giá thì
  lý do có thể lệch — gom vế giá thành hàm chung khi chạm products.js.
- 1A: giá nhập tự đổi theo lô mới nhất CHƯA có quy tắc / màn đối soát (LUAT §5) — gom vào việc KHO-SUA-LOAT-1 hoặc màn Đối soát.

## Soát độc lập — vòng 2 (/ra-soat, 01.12) — chép nguyên văn
KHÔNG ĐẠT

Nói ngắn: bốn lỗi vòng 1 đã được sửa đúng. Mình chạy lại thấy 4 đột biến mới đều bị bắt, đối chứng xanh 95 đạt · 0 hỏng. `--day-du` ra PASS 148 · FAIL 0, `dist` khớp `src`. Soát lại toàn bộ thì ra 4 lỗi mới, trong đó 1 lỗi đúng khuôn của lỗi 4 vòng 1 (giá và đơn vị phải đi một cặp) còn sót ở chỗ đổi chip của "Thêm nguyên liệu". Lỗi đáng sửa trước nhất là sửa phiếu nhận làm lệch hạn dùng và ngày nhập của lô.

LỖI TÌM ĐƯỢC:
1. server/kho/loNguyenLieu.js:61 và :87 + nhapHang.js:85 + duong.js:337 + XemPhieu.jsx:99 — NHẸ (hạn / ngày, không tiền; lệch dữ liệu thẻ). Sửa phiếu nhận tạo lô mới với `tao_luc` = giờ SỬA; màn sửa gửi lại `han_dung` cũ → 1A tính `han_ngay` = han_dung − tao_luc tụt (nhận 01.12 hạn 7 ngày, sửa 05.12 → 3), `lo_truoc.han_ngay` điền sẵn 3; "Lô số 2 · nhập dd.mm", "cũ nhất nhập" và sắp xếp "Nhập gần nhất" hiện ngày sửa. Khuôn: K4 — đường sửa phiếu xuất giữ giờ làm thật (`duLieu.suaPhieu` dùng `lucLam: cu.duyet_luc`, duLieu.js:313-317), đường sửa phiếu nhận thì không. K3 — T9b chỉ kiểm số lô và lượng. Căn cứ: đọc code (người gác chặn file nháp chạy ca thật).
2. client/src/pages/Kho/TheNguyenLieu.jsx:41 (`doiChip` của "Thêm nguyên liệu") — NẶNG theo thang (giá vốn ghi vào lô, rồi 1A chép sang `gia_nhap`). Dễ xảy ra thấp, dòng xem trước có hiện số sai. Đổi chip đơn vị (g → ml / cái) đặt lại đơn vị của khối "Đang có sẵn" nhưng GIỮ NGUYÊN ô giá (120.000 đ/kg → 120.000 đ/ml → 120.000.000 đ/lít). K4 — đúng khuôn lỗi 4 vòng 1, mới sửa ở KhoiNhapLo, chưa sửa ở chip của TheMoi. Chưa có ca thử.
3. server/kho/duong.js:106-107 + ghiNguyenLieu.js:102-106 — NHẸ. Đã có sẵn hai dòng trùng không dấu từ trước (UNIQUE chỉ so đúng chữ) → PUT dòng thứ hai giữ nguyên tên vẫn 409 TEN_TRUNG (`timTrung` dùng `.find`, trả id dòng kia) → không sửa được SĐT, không ngừng dùng được. Cùng lỗi ở nhóm. K5 (dữ liệu cũ). Cách gọn: chỉ chặn khi tên không dấu MỚI khác tên không dấu hiện tại của chính dòng đó, hoặc tìm mọi dòng khớp có id khác.
4. client/src/pages/Kho/chung.js:56 — NHẸ. JSDoc "C3: chuyển món CHƯA định lượng vào nhóm Topping…" thuộc `kieuSauDoiNhom` nhưng `giaKhiDoiDonVi` chèn vào giữa nên nằm lạc. K7 / K1.

NGHI NGỜ:
- Huỷ phiếu nhận DUY NHẤT có giá (loNguyenLieu.js:59-62 chỉ ghi khi còn lô có giá): `gia_nhap` giữ giá của lô đã huỷ; A2 đã bỏ ô sửa giá nhập nên giá gõ nhầm kẹt tới lần nhận sau, kéo sai giá vốn pha chế và tiền hao hụt. Cần chủ quán chọn: trả về trống hay giữ số.
- T21 khoá nối dây KhoiNhapLo chỉ bằng dò chuỗi `/giaKhiDoiDonVi\(/`: đảo đối số vẫn xanh (K3). T16c dò suông (nay T16d bù phần trường của oCua).
- Ảnh (anh.js:35-36, AnhNguyenLieu.jsx:45-48): máy không xuất được WebP (Safari) → JPEG 320 px 0,6 có thể vượt 23 KB → 413; màn không tự hạ chất lượng, không kiểm cỡ trước khi gửi. Chưa đo.
- KhoiCongThuc.jsx:56 (taoNL): dùng `f.dong` chụp trước hai lần `await` — sửa ô số dòng khác trong lúc chờ sẽ bị ghi đè.
- Quản lý thêm món mới: màn hiện chip "Pha khi có đơn" (oCua) nhưng `than()` không gửi phần công thức vì không phải chủ (SanPham.jsx:182) → máy chủ tạo món "chưa định lượng", dòng trạng thái chỉ báo sau khi Lưu.
- Kế hoạch mục 12.10 hứa ca "khôi phục sao lưu đưa bảng ảnh về": không có ca (T20h chỉ dò BACKUP_TABLES); trang_thai không nói đã bỏ ca đã hứa (K1).
- Hiệu năng (chưa đo): loCon gọi soLo trên mọi lô mỗi GET /ton; AnhNho tải ảnh JSON base64 từng nguyên liệu, chỉ nhớ trong bộ nhớ trang; URL.createObjectURL không thu hồi.

TRẢ LỜI 8 MỤC (tóm): K3 — ca vòng sửa đỏ trước vòng sửa, 4/4 đột biến mới BẮT, đối chứng 95/0; điểm yếu T21 / T16c dò chuỗi, T9b không kiểm hạn / ngày nhập. K4 — cập nhật giá theo lô đủ 3 đường ghi + huỷ + sửa; "giá + đơn vị" 2 chỗ đổi đơn vị, TheNguyenLieu:41 chưa (lỗi 2); trùng không dấu lệch dữ liệu cũ (lỗi 3); chú thích dán giữa dòng 0 chỗ, lạc dòng 1 chỗ (chung.js:56). K5 — PUT nhóm / ncc giữ tên, đổi hoa thường qua; dữ liệu cũ trùng không dấu BỊ CHẶN (lỗi 3); DON_VI_DA_DUNG, han_ngay sai, tên quy cách tự do, thêm thân cũ, duyệt phiếu cũ đều qua. K1 — chung.js:56; loNguyenLieu.js:53-54 kể nơi gọi chưa đủ (thiếu huỷ / sửa qua capNhatGiaPhieu); kế hoạch 12.10. Đường tiền — máy chủ không tin số màn đã đổi (quyCach giaVeLuu); 1A đủ đường; lệch hạn / ngày sau sửa (lỗi 1) và huỷ lô có giá duy nhất (nghi ngờ); nhân viên gỡ khoá giá theo KHOA_GIA. P1 — dist khớp src. Đơn giản — theNguyenLieu.js:42-43 đọc kho_nguyen_lieu lần hai; loCon xếp số lô toàn kho; ảnh JSON base64 có thể theo khuôn ảnh món (chủ quán quyết).

NGHIỆM THU: 20/21 mục có bằng chứng (A1–A6, B1–B4, C1–C4, D1–D2, E1, F1–F3 — T1–T21, K5a–d; 32 đột biến). Mục thiếu: F4 — chờ bước sau (/soat-bao-mat, cổng, 3 thao tác thử tay). Có bằng chứng nhưng hành vi chưa đúng: A5 (lỗi 1), A1 (lỗi 2), E1 (thiếu ca khôi phục kế hoạch 12.10 hứa).

CHƯA SOÁT ĐƯỢC: không chạy ca thật cho lỗi 1 và 3 (người gác chặn file nháp có chữ khoá ký giả); chỉ chạy 4/32 đột biến; không chạy cổng; không chụp lại Chrome; không thử điện thoại; không đo JPEG dự phòng trên Safari; chưa soát bảo mật sâu (đã đọc: quyền kiểm trước khi đọc byte ảnh, kiểm byte đầu, giới hạn 23 KB, nhân viên chỉ xem).

BÀI HỌC:
- KHOÁ: ca "sửa phiếu nhận ngày D+4 giữ hạn cũ → han_ngay nguyên liệu, lo_truoc.han_ngay và ngày nhập của lô KHÔNG đổi", kèm đột biến bỏ giờ nhận thật.
- KHOÁ: ca đổi đơn vị (cả chip của "Thêm nguyên liệu") thì giá đổi theo hoặc ô giá trống — không dò chuỗi.
- KHOÁ: ca "hai nhà cung cấp trùng không dấu có sẵn → PUT SĐT dòng thứ hai → 200".
- NGUYÊN TẮC (K4): sửa một chỗ "giá + đơn vị" thì grep MỌI chỗ đổi đơn vị trong cả thư mục màn; đường sửa phiếu (huỷ + tạo mới) phải giữ giờ làm thật của phiếu cũ cho MỌI loại phiếu.
- NGUYÊN TẮC (K7): thêm hàm mới thì đặt SAU khối chú thích + hàm cũ, không chèn vào giữa.

## Vòng sửa 2 (01.12) — theo báo cáo soát vòng 2
| Lỗi soát | Sửa | Ca đỏ trước | Đột biến |
|---|---|---|---|
| 1 sửa phiếu nhận lệch ngày nhập / hạn | `taoPhieuNhan({ lucLo })` — sửa phiếu nhận truyền giờ nhận thật (MIN tao_luc lô của phiếu cũ); hạn mặc định + lô + 1A theo giờ đó | T9k (lô 2 giữ 04.12) · T9l (sửa D+4 giữ hạn → han_ngay 7, điền sẵn 7, nhập 05.12) | BV-LUC-LO · VS-LUC-LO-KHO |
| 2 đổi chip "Thêm nguyên liệu" giữ giá | `chung.nhapKhiDoiChip` — ô giá trống khi đổi chip | T21b | BV-DOI-CHIP-GIA |
| 3 dữ liệu cũ trùng không dấu không sửa được SĐT | `ghiNguyenLieu.trungKhac` — giữ khoá tên của chính dòng thì qua | T13f | BV-TRUNG-CU |
| 4 JSDoc C3 lạc chỗ | `giaKhiDoiDonVi` dời xuống SAU `kieuSauDoiNhom` | (chú thích) | — |
| nghi ngờ T21 dò suông | T21 kiểm ĐÚNG thứ tự đối số `giaKhiDoiDonVi(f.gia, ds, f.dv, v)` | T21 | BV-GIA-DOI-DV |
| nghi ngờ taoNL ghi đè | `doi` nhận hàm cập nhật; taoNL thêm dòng bằng `doi((x) => …)` | T21c | — |
| K1 loNguyenLieu chú thích nơi gọi | thêm huỷ / sửa (capNhatGiaPhieu) | — | — |
Neo đột biến đổi theo code: VS-HAN-BO-NGAY (lucLo), VS-NCC-CO-DAU (khoa trong timTrung). Tổng 36 / 36 BẮT. `npm test -- --day-du` PASS 148 · FAIL 0.
Không sửa (ghi Phát hiện): huỷ phiếu nhận DUY NHẤT có giá → giá nhập giữ số của lô đã huỷ (chờ chủ quán: trống hay giữ — luật §6.6: giữ = an toàn hơn cho giá vốn,
không về trống); ảnh JPEG dự phòng (máy không ra WebP) có thể > 23 KB → máy chủ trả 413 rõ lý do, chưa đo trên Safari; quản lý thêm món mới tạo "chưa định lượng"
(phần công thức chỉ chủ quán — luật 26.10, dòng trạng thái báo đỏ sau khi Lưu); ca khôi phục sao lưu kế hoạch 12.10 hứa đã thay bằng phép tĩnh T20h (bảng ở
BACKUP_TABLES, không ở danh sách không xuất Excel, base64 vừa ô) + Phát hiện khôi phục cũ — đường khôi phục chung của backup.js đã có bài thu_SAOLUU2.

## Soát độc lập — vòng 3 (/ra-soat, 01.12) — chép nguyên văn
ĐẠT (chỉ còn lỗi NHẸ: không đụng tiền, điểm, ví, không lộ thông tin, không ngoài Phạm vi → theo LUAT §6.5 phiên chính tự làm vòng sửa 4)

Nói ngắn: bảy chỗ sửa của vòng 2 đều đúng. Mình chạy lại 7 đột biến (BV-LUC-LO, VS-LUC-LO-KHO, BV-TRUNG-CU, BV-DOI-CHIP-GIA, BV-GIA-DOI-DV, VS-NCC-CO-DAU, VS-CHU-THICH-NUOT): bắt cả 7, bản đối chứng xanh 100 đạt · 0 hỏng. `node kiem_tra_truoc_khi_giao.js --day-du` ra PASS 148 · FAIL 0 (1 cảnh báo cũ ở packages.js:196, không thuộc việc này), dist khớp src, cây sạch, nhánh đã push. Mình tự dựng thêm 5 đột biến trong thư mục nháp: 1 con SỐNG. Bản vá vòng 2 tuyên bố "hạn mặc định theo giờ nhận thật" nhưng chưa có ca thử nào khoá điều đó.

LỖI TÌM ĐƯỢC:
1. server/kho/nhapHang.js:76 (`duLieu.hanLo(lucLo, …)`). Bảng "Vòng sửa 2" ghi "hạn mặc định + lô + 1A theo giờ đó", nhưng chưa ca nào khoá vế hạn mặc định. Đổi `hanLo(lucLo` thành `hanLo(luc` → thu_KHOTHE1 vẫn 100 đạt · 0 hỏng (SỐNG). T9l gửi lại `han_dung` cũ nên nhánh "hạn trống → giờ nhận + hạn nguyên liệu" không chạy. Cần ca: sửa phiếu nhận 4 ngày sau, bỏ trống hạn → hạn lô = ngày nhận thật + han_ngay. — K3 / K1 — NHẸ.
2. client/src/pages/Kho/KhoiCongThuc.jsx:100 (`!goiY.length && tim.trim() && …`). Dòng "+ Tạo nguyên liệu mới" chỉ hiện khi KHÔNG có gợi ý nào; gợi ý so chuỗi con (dòng 48) → đã có "Sữa đặc" / "Đường phèn" thì không tạo được "Sữa" / "Đường" trong công thức. Phiếu C1 hứa "không tìm thấy → tạo". Nên hiện dòng tạo khi không có tên trùng KHỚP ĐÚNG (không dấu). — K5 — NHẸ.
3. client/src/pages/Kho/TheNguyenLieu.jsx:41 + :63. Bấm lại chip đơn vị ĐANG chọn ở "Thêm nguyên liệu" vẫn gọi `doiChip` → ô giá xoá trắng, đơn vị khối "Đang có sẵn" quay về mặc định (kg → g). Nên bỏ qua khi `c === f.chip`. — K5 — NHẸ.
4. client/src/pages/Kho/ChonDonVi.jsx:31 — `ds.push(…)` sửa thẳng mảng nhận từ màn cha (props). Nên báo lên màn cha hoặc tải lại. — K7 — NHẸ.

NGHI NGỜ:
- duong.js:338 lucLo = MIN(tao_luc) của lô phiếu cũ: sửa phiếu nhận mà THÊM nguyên liệu mới → lô đó mang ngày cũ nhưng số lô lớn nhất; 1A lấy giá của nó làm "mới nhất". Hiếm; giá vẫn là giá thật của một lô.
- 1A + giá 0: lô khuyến mãi 0 đồng đặt gia_nhap = 0 tới lần nhận sau. Đúng chữ 1A; nên ghi Phát hiện.
- XemPhieu.jsx:99: sửa phiếu nhận chỉ gửi `luong` → lịch sử lô của lô sửa mất "2 gói"; điền sẵn về đơn vị hiện (giá vẫn đúng).
- T21b / T21c phần nối dây vẫn dò chuỗi.
- trungKhac (ghiNguyenLieu.js:109) đọc ngoài giao dịch rồi mới UPDATE: hai người đổi tên cùng lúc có thể lọt. Rất hiếm.

TRẢ LỜI 8 MỤC (tóm): K3 — ca vòng 2 đỏ trước vòng sửa; đột biến tự dựng: trungKhac dùng chuanHoaTen → T13d bắt; bỏ khoá tên chính dòng → T13d bắt; bỏ capNhatGiaPhieu ở sửa → T9j bắt; hanLo(luc) → SỐNG (lỗi 1). K4 — 3 chỗ tạo lô (nhapHang, duLieu:228, kiemKe:113); sửa phiếu xuất giữ lucLam, sửa phiếu nhận giữ lucLo; 2 chỗ đổi đơn vị đã xử lý; trùng không dấu POST timTrung, PUT trungKhac; chú thích nuốt code 0. K5 — T13e, T13f, K5a–d qua; còn lỗi 2, 3. K1 — lỗi 1. Đường tiền — máy chủ không tin giá màn đã đổi; 1A ở mọi đường (nhận, duyệt cũ, huỷ, sửa); nhân viên không nhận giá. P1 — dist khớp src. Đơn giản — nhapKhiDoiChip chấp nhận; timTrung + trungKhac gộp được (không bắt buộc).

NGHIỆM THU: 20/21 mục có bằng chứng — A1–A6, B1–B4, C1–C4, D1–D2, E1, F1, F2, F3. Thiếu: F4 — chờ bước sau (/soat-bao-mat, cổng, 3 thao tác thử tay).

CHƯA SOÁT ĐƯỢC: không chạy đủ 36 đột biến; không chạy cổng; không chụp lại Chrome; không thử điện thoại; chưa đọc lại các bài cũ đã sửa, chup_f4.js, kho.css; chưa đo JPEG dự phòng Safari; chưa soát bảo mật sâu.

BÀI HỌC:
- KHOÁ: mỗi dòng trong bảng "Vòng sửa" khẳng định một hành vi phải trỏ tới một ca + một đột biến bắt được ("hạn mặc định theo lucLo" không có ca, đột biến SỐNG).
- NGUYÊN TẮC (K5): "không tìm thấy thì cho tạo" phải so KHỚP ĐÚNG tên, không so chuỗi con của danh sách gợi ý.
- NGUYÊN TẮC (K7): thành phần dùng chung không được sửa thẳng mảng nhận qua props; báo lên màn cha hoặc tải lại.

## Vòng sửa 4 (01.12 — LUAT §6.5: soát vòng 3 chỉ còn lỗi NHẸ → phiên chính sửa đúng các lỗi lần soát nêu, không gọi agent soát nữa)
| Lỗi soát vòng 3 | Sửa | Ca | Đột biến |
|---|---|---|---|
| 1 hạn mặc định theo giờ nhận thật chưa có ca | (code vòng 2 đã đúng) thêm ca khoá | T9m (sửa D+4 bỏ trống hạn → hạn lô 12.12) | VS-HAN-THEO-SUA (trước SỐNG, nay BẮT) |
| 2 dòng "+ Tạo nguyên liệu mới" chỉ khi không có gợi ý | `chung.choTaoNL` — so KHỚP ĐÚNG tên không dấu | T14e | BV-TAO-KHOP-DUNG |
| 3 bấm lại chip đang chọn xoá giá | `doiChip` bỏ qua khi `c === f.chip` | T21d | BV-CHIP-LAI |
| 4 ChonDonVi `ds.push` sửa mảng của màn cha | báo `onThem(x)`; Nhận hàng · Phát sinh · Chỉnh tồn · thẻ (nhập + xuất) tự nối vào bản của mình | T22 | VS-DS-PUSH |
Tổng 40 / 40 BẮT (đối chứng 104 · 0). `npm test -- --day-du` PASS 148 · FAIL 0, dist khớp src. Chrome chụp lại 12 ảnh (390 / 820 / 1.280): tràn ngang 0 px cả 12.
Nghi ngờ vòng 3 ghi Phát hiện (không sửa — không phải lỗi lần soát nêu):
- sửa phiếu nhận THÊM nguyên liệu mới → lô mang ngày nhận cũ nhưng số lô lớn nhất → 1A lấy giá lô đó làm "mới nhất" (giá vẫn là giá thật của một lô; hiếm).
- 1A + lô giá 0 đồng (khuyến mãi) đặt giá nhập = 0 tới lần nhận sau — đúng chữ 1A, chủ quán xem có muốn bỏ qua lô 0 đồng không.
- sửa phiếu nhận ở XemPhieu chỉ gửi lượng → lô sửa mất "2 gói" ở lịch sử lô (giá vẫn đúng).
- trungKhac đọc ngoài giao dịch rồi mới ghi — hai người đổi tên cùng lúc có thể lọt (rất hiếm; không tiền).
SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật
/soat-bao-mat (01.12, HEAD sau vòng sửa 4): bước 2 — một subagent độc lập (lời nhắc /security-review + "Tiền lệ của kho này"). Số lỗ hổng trước lọc: 0 ·
sau lọc: 0 (bước 3 lọc báo nhầm không cần chạy). Báo cáo nguyên văn:

Không tìm thấy lỗ hổng.

Phạm vi đã đọc: `git diff 6603a11a HEAD -- server/` (cả file mới anhNguyenLieu.js, duongThe.js, ghiNguyenLieu.js, loNguyenLieu.js, 043_the_nguyen_lieu.js và
file sửa), thêm `server/kho/duong.js` dòng 36–58 và 375–392, `server/kho/tinh.js` dòng 73 và 183–187, `server/kho/duLieu.js` dòng 26–38.
- Xác thực và thứ tự gắn đường: duongThe gắn ở duong.js:88, sau `router.use(authenticate, …)` (duong.js:45), trước "đường lạ → 403" (duong.js:470). Gắn / xoá
  ảnh `checkRole('owner','manager')`, vai trò kiểm TRƯỚC khi đọc thân; xem ảnh mọi vai trò. `/mon/:id/trang-thai` `checkPermission('manage_settings')`. Mọi `:id` qua `/^\d+$/`.
- Tải ảnh: `express.raw` giới hạn 23 KB; kiểu theo byte đầu (`loaiAnh`); lưu base64 trong CSDL, trả JSON — không chạm hệ thống file. Màn Kho không dùng
  `dangerouslySetInnerHTML`.
- SQL: `timTrung` / `trungKhac` chỉ chèn tên bảng từ danh sách cố định; `sua` chỉ ghi cột do `cotSua` tạo từ danh sách khoá cố định; mọi giá trị khác qua `?`.
- Lộ giá vốn cho nhân viên: thẻ (duong.js:383) qua `tinh.boGia`; `KHOA_GIA` (tinh.js:73) có `gia_von`, `don_gia` → `lich_su_lo[].gia_von`, `lo_truoc.don_gia` bị
  gỡ; `lo` mới trong `/ton` không có trường giá.
- Giá tính ở máy chủ: giá theo đơn vị đổi qua `tinh.giaVeLuu`, bỏ qua `don_gia` màn gửi; thêm nguyên liệu kèm phiếu nhận dùng chung `taoPhieuNhan` + `sauTaoPhieu`
  một giao dịch, chỉ chủ / quản lý.
- Sao lưu: `kho_anh_nguyen_lieu` trong BACKUP_TABLES; không bí mật, không thông tin khách.
Cân nhắc nhưng không đủ mức báo (tin cậy < 5/10): (1) `ghiNguyenLieu.daTao` tra `ma_gui` trên mọi phiếu — chủ / quản lý gửi trùng `ma_gui` của phiếu khác thì nhận lại
id phiếu / nguyên liệu đó (lộ id nội bộ cho người vốn có quyền xem); (2) 1A — người nhận hàng ảnh hưởng giá nhập (chủ quán đã duyệt; không phải giá bán).

SOÁT BẢO MẬT: ĐẠT

## Cổng
`node tu_chay/cong.js chay . 9b8f1d1a^ HEAD viec/KHO-THE-1` (HEAD 8448c125, cây sạch): ✓ CỔNG CHẠY ĐẠT
· CẢNH BÁO A16: `cong_cu/thu_KHOMON1.js` chạy trên gốc in 113 ca ≠ 121 ca ở head — cây gốc 9b8f1d1a^ có trước KHO-MON-1 (ghép main) nên bài dừng sớm trên gốc; không phải bài việc này đổi số ca.

## Thử tay (chủ quán, điện thoại)
1. Kho › Thiết lập › Nguyên liệu › + Thêm: tên "Đào giao", chip g, đang có 500 g · giá 120.000 đ/kg · hạn 7 ngày → Lưu → Tồn kho thấy 500 g, "1 lô · cũ nhất nhập hôm nay".
2. Mở thẻ Đào giao → bút chì không cần; bấm "+ Nhập" → chip "+ Thêm" gõ "gói" → "1 gói = 500 g" → nhập 2 gói, giá 60.000 (đ/gói) → dòng "→ máy ghi 1.000 g · 120.000 đ/kg" →
   Lưu lô mới → Lịch sử lô có "Lô số 2 · 2 gói"; lần nhập sau "gói" là chip sẵn, giá điền sẵn 60.000.
3. Thiết lập › Món & công thức › Đào giao (nhóm Topping) → "+ Thêm nguyên liệu — gõ tên" gõ "đường phè" → "+ Tạo nguyên liệu mới" → chip g → Tạo và thêm → gõ 10 g →
   Lưu → dòng đỏ "Chưa bán được" thành xanh "Đang bán ở quầy"; quầy thấy topping.

## Báo cáo
VIỆC:        KHO-THE-1 — Mỗi nguyên liệu một thẻ: thêm / sửa / nhập / lô / lịch sử ở MỘT chỗ; đơn vị và nhà cung cấp "thêm một lần"; ảnh nguyên liệu; món tạo nguyên liệu ngay trong công thức
ĐÃ SỬA:      máy chủ — server/kho/ghiNguyenLieu.js (mới: tao A1 một giao dịch + ma_gui, sua chỉ ô gửi + A6 Diễn biến, timTrung / trungKhac, daDung) ·
             server/kho/loNguyenLieu.js (mới: soLo tính lúc đọc theo lô gốc, capNhatGiaHan 1A, lichSuLo + lo_truoc, loCon cho /ton, ganSoLo) ·
             server/kho/anhNguyenLieu.js + duongThe.js (mới: ảnh 23 KB, quyền trước byte, trạng thái món) · server/nang_cap/043_the_nguyen_lieu.js (so_go, don_vi_go, bảng ảnh) ·
             nhapHang.taoPhieuNhan (don_vi_gia → tinh.giaVeLuu, han_ngay, lucLo, so_go) · quyCach (boDoi.gia, goiYTen, tên đơn vị tự do) · tinh (donViTuChip, giaVeLuu,
             tenQuyCachHopLe, tenKhongDau) · mon.trangThaiBan (menuQuay sellable) · duong.js (POST / PUT nguyên liệu, nhóm / ncc trùng không dấu, /ton lô + ảnh, phiếu
             in số lô, capNhatGiaPhieu khi huỷ / sửa, sửa phiếu nhận giữ giờ nhận) · backup.js (bảng ảnh) · anhMon (GIOI_HAN_ANH_NGUYEN_LIEU) · haoHut / viec / banHang (xuất hàm).
             màn — client/src/pages/Kho: TheNguyenLieu (thêm mới, sửa tại chỗ, nhập trong thẻ, lịch sử lô), KhoiNhapLo, ChonDonVi (chip + "+ Thêm"), ChonCo, AnhNguyenLieu,
             QuyCach (tách), NguyenLieu (bỏ form 10 ô), TonKho (lô, nút, sắp xếp, ảnh), SanPham (trạng thái, Thêm chi tiết, ảnh khi thêm), KhoiCongThuc (tạo nguyên liệu),
             chung (SAP_XEP_NL, nhớ sắp xếp, luuMonKemAnh, kieuSauDoiNhom, giaKhiDoiDonVi, nhapKhiDoiChip, choTaoNL), index, NhanHang / PhatSinh / ChinhTonTay (onThem),
             XemPhieu (Lô số), kho.css; client/dist build. Bộ kiểm: phép "chú thích cuối dòng không nuốt mã".
BÀI THỬ:     cong_cu/thu_KHOTHE1.js mới — chạy trên gốc 9b8f1d1a^ → ĐỎ 19 đạt · 85 hỏng (✗ T1a … T22); sau khi vá → XANH 104 đạt · 0 hỏng. Bài cũ sửa theo hành vi
             duyệt (BAO1a, KHO2b, KHODONVI1, KHOGON2, KHOMON1) — đỏ trên gốc, xanh sau vá (bang_chung_do.txt). Đột biến 40 / 40 BẮT, đối chứng xanh.
             Bộ kiểm: phép mới ĐỎ trên cây nháp chứa dòng lỗi thật (chung.js:45 của c288d13d) → xanh trên HEAD; `npm test -- --day-du` PASS 149 · FAIL 0.
ĐÃ RÀ K4:    grep "INSERT INTO kho_lo" server → 3 chỗ (nhapHang ghiKhoNhan, kiemKe kiểm kê thừa, duLieu thành phẩm) — số lô tính lúc đọc phủ cả 3; grep
             "capNhatGiaHan|capNhatGiaPhieu" → nhận, duyệt phiếu cũ (ghiKhoNhan), huỷ, sửa — đủ; grep "gia_nhap|han_ngay" server → 8 chỗ đọc, công thức không đổi;
             grep "<ChonDonVi" client/src/pages/Kho → 6 chỗ (thẻ nhập + xuất, NhanHang, PhatSinh, ChinhTonTay, KiemKe — KiemKe không "+ Thêm"); "đổi đơn vị + giá" 2 chỗ
             (KhoiNhapLo, chip TheMoi) đã xử lý; trùng không dấu POST + PUT nhóm / ncc; dòng mới có `//` theo sau là mã → 0 (bộ kiểm canh từ nay).
CHƯA KIỂM:   thử tay trên điện thoại (3 thao tác ở trên); máy in thật (dòng "Lô số" mới chỉ xem trên màn); ảnh JPEG dự phòng trên Safari (máy không ra WebP) có thể
             > 23 KB → máy chủ trả 413 rõ lý do, chưa đo; tốc độ /kho/ton khi lịch sử dài (loCon tính số lô mọi lô — chưa đo); khôi phục sao lưu CŨ (trước 043) để lại
             ảnh theo id (Phát hiện); 1A với lô giá 0 đồng; Turso thật (bài chạy libsql tệp tạm) — số lô tính trong JS không phụ thuộc hàm SQL riêng.
GIT:         8448c125 KHO-THE-1: bo kiem — chu thich cuoi dong khong nuot ma (KHOA bai hoc soat vong 1-2); ket qua soat bao mat
             8a88ad62 KHO-THE-1: vong sua 4 — bang chung + trang thai
BÀI HỌC:     KHOÁ 1 · NGUYÊN TẮC 3 · BỎ 2 — chi tiết ở ## Bài học

## Nghiệm thu — đếm đủ
A1 T1a–T1g, T2, T3, T3b, T4, T4b · A2 T5, T5b, K5a, K5b · A3 T6a–T6d, T7, T7b · A4 T8a–T8f, T21, T21b · A5 T9a–T9m, T18a · A6 T10a, T10b ·
B1 T11a–T11d, T22, KHODONVI1 T5b/T13i–k · B2 T12a–T12d · B3 T13a, T13d–T13f · B4 T13b, T13c · C1 T14a–T14e, T21c · C2 T15a–T15f · C3 T16a–T16d ·
C4 T17a–T17d · D1 T18a–T18c · D2 T19a–T19c · E1 T20a–T20i · F1 bang_chung_do.txt (đỏ 19 · 85 → xanh 104 · 0) · F2 K5a–K5d + npm test --day-du 149 / 0 ·
F3 dot_bien.py 40 / 40 BẮT · F4 /soat-bao-mat ĐẠT, /ra-soat 3 vòng + vòng sửa 4, cổng ĐẠT, Chrome 12 ảnh (390 / 820 / 1.280) tràn 0 px, thử tay = CHƯA KIỂM (ở trên).
21 / 21 mục có bằng chứng (thử tay điện thoại của F4 là việc của chủ quán).

## Bài học
- KHOÁ — chú thích dán cuối dòng nuốt mã (2 lần trong việc này: chung.js oCua mất han_ngay / me_ra; theNguyenLieu mất `anh:`): ĐÃ làm — phép trong
  kiem_tra_truoc_khi_giao.js, ca đỏ = 2 dòng lỗi thật, đỏ trên cây có lỗi, xanh trên HEAD.
- NGUYÊN TẮC (K4, đề xuất KHUON_LOI.md — ngoài Phạm vi): "giá và đơn vị là MỘT cặp" — sửa một chỗ đổi đơn vị thì grep MỌI chỗ đổi đơn vị (chip, ô chọn, "+ Thêm")
  trong cả thư mục màn. Đã gây: lỗi 4 vòng 1 (KhoiNhapLo) rồi lỗi 2 vòng 2 (chip TheMoi) cùng khuôn.
- NGUYÊN TẮC (K4, đề xuất): đường "sửa = huỷ + tạo mới" phải giữ giờ làm / giờ nhận THẬT của phiếu cũ cho MỌI loại phiếu (phiếu xuất có lucLam, phiếu nhận thiếu tới vòng 2).
- NGUYÊN TẮC (K3, đề xuất): mỗi dòng khẳng định hành vi trong bảng vòng sửa phải trỏ tới một ca + một đột biến BẮT (vòng 3: "hạn mặc định theo lucLo" không ca → đột biến SỐNG).
- BỎ — người gác chặn lệnh chạy file có cụm bí mật chưa commit (B-BIMAT-CHU ×4): đã có luật trong skill (commit trước / Edit) — làm đúng luật là đủ.
- BỎ — cây nông lúc mở phiên (npm test đỏ "bad revision"): đã có bước 1.3 unshallow — một lần.
HEAD ĐÃ KIỂM: 8448c125

## Chat bàn 44 soát lần cuối (01.12.2026)
- Duyệt chủ quán 1A–5A + mục 12 + ngân sách ~730 (chat soát kế hoạch 11:50). Máy xong: soát 3 vòng + vòng sửa 4, soát bảo mật ĐẠT, đột biến 40/40, cổng chạy ĐẠT.
- Ghép main 00ce1438 (#121 sổ, #122 ANH-MON-2, #123 GIAO-TOA-DO-1, #124 GON-MENU-1): xung đột anh.js (giữ ANH_NGUYEN_LIEU + ANH_MON của ANH-MON-2 có tran/ha),
  chung.js (giữ cả hàm KHO-THE-1 lẫn hàm GON-MENU-1), SanPham.jsx (chú thích đầu file — lấy dòng ảnh của ANH-MON-2), dist build lại.
- Chạy trên head: KHOTHE1 104/0 · KHOMON1 121/0 · KHOGON2 95/0 · KHODONVI1 62/0 · KHO2b 79/0 · BAO1a 101/0 · GONMENU1 77/0 · ANHMON1 80/0 · ANHMON2 26/0 ·
  GIAOTOADO1 38/0 (SỐ CA không đổi). `--day-du` PASS 151 · FAIL 1 (thu_NDAPI1 — môi trường hộp cát chat, y trên main). Cổng tĩnh ĐẠT sau dòng dưới.
- Phát hiện chat: ANH_NGUYEN_LIEU chưa dùng vòng hạ chất lượng của ANH-MON-2 (tran 23 KB) — Safari JPEG có thể vượt 23 KB (máy đã ghi CHƯA KIỂM) → đưa vào
  KHO-SUA-LOAT-1 hoặc việc sau. Máy hỏi: huỷ phiếu nhận giữ giá (chat đồng ý giữ) · lô 0đ không kéo giá nhập về 0 → KHO-SUA-LOAT-1.

HEAD ĐÃ KIỂM: 55152893
