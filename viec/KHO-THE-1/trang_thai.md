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
