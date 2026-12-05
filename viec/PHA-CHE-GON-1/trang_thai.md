# PHA-CHE-GON-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/PHA-CHE-GON-1`. HEAD = FETCH_HEAD = `dd64334` (bằng nhau, không kéo).
- `git log --oneline -3`:
  - dd64334 PHIEU: PHA-CHE-GON-1 — Kho › Pha chế the mon xep theo viec can lam, cong thuc & cach pha nhan theo so phan, So cach pha (Sonnet, thuong) — chu quan duyet demo 04.12 16:51 — chat ban 46
  - eb5eab8 Merge pull request #148 from pos-tuquyduong/viec/HUONG-DAN-PHA-1
  - ea3de22 HUONG-DAN-PHA-1: chat ban 46 soat lan cuoi — ghep main, 78/78, dot bien 71/71, HEAD DA KIEM b1a2c827

## Phát hiện
- B1 ghi nút "Thêm công thức →" tới Kho › Món & công thức **đúng món đó**, nhưng `SanPham.jsx` giữ món đang mở trong state riêng (`chon`, dòng 121) và KHÔNG
  nhận prop nào từ ngoài; file đó nằm NGOÀI Phạm vi của phiếu. Làm trong phạm vi: nút mở đúng TAB Món & công thức (chưa tới đúng món). Muốn tới đúng món:
  việc sau cho `SanPham.jsx` nhận prop `moMon` (id) — index.jsx đã sẵn chỗ truyền.
- Sổ cách pha mở hộp KHÔNG có bảng "kho có" (chỉ danh sách "Nguyên liệu cho 1 phần" như cũ): món pha tại chỗ (Cà phê đen) không có tồn trong `kho[]` của GET /kho/pha-che, nên không dựng được cột "kho có". Cần chủ quán / chat chốt nếu muốn bảng đầy đủ cho món làm sẵn trong Sổ.
- Bấm "Đặt mức →" / "Thêm công thức →" rời tab Pha chế nên số đã nhập mất (giống đổi tab bằng tay hôm nay; `coChuaLuu()` không biết `chon`).
- `viec/HUONG-DAN-PHA-1/dot_bien.py`: hai đột biến `BV-NUT-PHA-CHE` và `VS-NUT-PHA-CHE-SAI-ID` neo vào `<NutCachPha …>` trong PhaChe.jsx — dòng này đã bỏ theo thiết kế mới đã duyệt nên hai đột biến đó HỎNG (không khớp neo). Thư mục việc khác, ngoài Phạm vi; ca tương đương nằm ở `viec/PHA-CHE-GON-1/dot_bien.py` (`VS-HOP-SAI-ID`, `BV-NUT-HOP`).
- `.kho-so-nhap { margin-left: auto }` trong `@media (max-width: 420px)` (kho.css) vốn viết cho dòng món cũ; `KhoiCongThuc.jsx` còn dùng `.kho-so-nhap` nên để nguyên; trong thẻ mới chỉ đẩy cụm "− số +" sang phải trên điện thoại hẹp — thử tay B8 xem có ổn không.
- Ba bài `thu_BH2`, `thu_SAOLUUDEM1`, `thu_NDAPI1` đỏ trong container vì kho git "nông" (fetch --unshallow xong thì xanh) — không liên quan việc này.

## Soát độc lập
**Lần 1 — hai agent (agent đầu hết hạn mức giữa chừng, không có báo cáo; chạy lại agent thứ hai). Báo cáo NGUYÊN VĂN:**

KHÔNG ĐẠT (lỗi nhẹ–vừa, không đụng tiền / server; còn một lỗ K5 ở giao diện và hồ sơ trang_thai chưa đủ)
- Đã chạy và thấy xanh: `node cong_cu/thu_PHACHEGON1.js` 74/74; `npm test -- --day-du` PASS 170 · FAIL 0 · CẢNH BÁO 1; `dot_bien.py` 74 đột biến · BẮT 74; `git diff dd64334^ HEAD --stat -- server` rỗng; dist build lại sau lần sửa src cuối.
- LỖI TÌM ĐƯỢC:
  1. `phaCheGon.js:26` — món vào "Cần làm" nhờ `soDang(chon,m) > 0`; với món vào bằng "Vẫn làm thêm" (cần làm 0) khi xoá ô số để gõ lại (backspace → '') số về 0 và thẻ nhảy sang "Đã đủ" giữa lúc gõ, ô nhập bị gỡ khỏi cây; bài B1d khoá đúng hành vi này; B1e/B1l không phủ món "Vẫn làm thêm". Khuôn K5 (nhẹ).
  2. `PhaChe.jsx:80` — khi `toi_da = 0` mà người dùng hạ ô số về 0, `tenThieu` rỗng nên hiện chữ XANH "Kho đủ làm tối đa 0 phần" mâu thuẫn thực tế. Chỉ hiển thị. Khuôn K5.
  3. `trang_thai.md` thiếu kết quả `npm test` / `--day-du` / `cong.js chay`, BÀI HỌC, CHƯA KIỂM (LUAT_XAY_APP 6.3, CLAUDE.md §7). K1/K6.
  4. `ke_hoach.md:8` còn liệt kê `toiDaNhap` và "~70 dòng" (thực tế bỏ, 61 dòng; PhaChe.jsx 178 dòng so ~190). K1/K4.
- NGHI NGỜ: B5 so với B4 (hộp từ Sổ không có bảng "kho có" — món pha tại chỗ không có tồn trong kho[]); B1 "Thêm công thức →" chỉ tới tab (đã ghi Phát hiện, chấp nhận được; có thể đổi chữ nút); "Đặt mức →" làm mất số đã nhập (giống đổi tab tay); `/kho/cach-pha` lỗi → món có cách pha vẫn hiện "Chưa có cách pha" (khuôn K4 nhẹ); `thu_KHOGON2.js` A3g/A1c dò chuỗi nhưng đã có bài hành vi che phía sau.
- Luồng K5 đã kiểm, không chặn oan: món định mức>0 cần làm 0 → Đã đủ → "Vẫn làm thêm" gửi được; món nồi; ô rỗng/âm/chữ khoá nút (B6h), rỗng không gửi; số 0 không gửi; "Cho ngày mai" tự điền lại; Sổ → quay lại giữ số; nhân viên chỉ thấy lý do; món chưa công thức không có số.
- K3: đỏ trên gốc dd64334 28 ca hỏng (8 ca xanh là ca bảo vệ luồng hợp lệ); đột biến VS-/BV- đúng ca; còn thiếu đột biến cho lỗi 1–2 vì chưa có ca.
- K4: chỗ gọi HopCachPha/NutCachPha ở DonApp.jsx:98, KhungChonMon.jsx:50, BanHangMoi.jsx:64 đúng chữ ký cũ; không còn dấu vết ô tick / toiDaNhap / vuot / kho-dong-mon / kho-ten-mon.
- Đơn giản: tham số `cls` của `nutHop` (PhaChe.jsx:65) không ai truyền; `kho.css:97-98` `.kho-so-nhap{margin-left:auto}` viết cho `.kho-dong-mon` đã xoá; `loi: () => 0` thừa trong `chayMan` của `thu_PHACHEGON1.js`.
- NGHIỆM THU: 4/8 mục có bằng chứng đầy đủ — B1 (thiếu vế "đúng món đó" đã ghi Phát hiện + ca xoá ô lỗi 1) · B2 đủ trừ lỗi 2 · B3 đủ · B4 đủ · B5 có B5a–B5j nhưng hộp Sổ không phải bảng B4 · B6 đủ · B7 thiếu `cong.js chay` + ghi vào trang_thai · B8 là thử tay của chủ quán.
- CHƯA SOÁT ĐƯỢC: `node tu_chay/cong.js chay`; cảnh báo 1 của `npm test`; hành vi thật trên điện thoại; phần dòng 140–327 của `thu_PHACHEGON1.js` chỉ đọc qua kết quả; GET /kho/pha-che trên dữ liệu thật.
- BÀI HỌC (đề xuất của người soát): KHOÁ — bài "nhóm theo giá trị ô nhập" phải có ca phát lại thao tác "xoá ô → gõ lại"; dòng "đủ" xanh phải kiểm `toi_da > 0`. NGUYÊN TẮC — xoá một phép thì grep `ke_hoach.md` / `trang_thai.md` tìm tên phép; ghi kết quả cổng + BÀI HỌC vào `trang_thai.md` trước khi báo xong.

**Vòng sửa 1 (đã làm):**
- Lỗi 1 → `phaCheGon.js:26` ô RỖNG (`chon[id] === ''`) giữ thẻ ở "Cần làm"; ca mới `B1d2` (hàm) + `B1u` (mount: Vẫn làm thêm → xoá ô); B1d sửa lại (đổi từ "ô rỗng → Đã đủ" thành "số 0 chữ / không khoá → Đã đủ"). Số `0` chữ vẫn đưa món về Đã đủ — đúng phiếu "0 = không làm". Đột biến mới `BV-O-RONG-GIU-NHOM`, `VS-O-RONG-MOI-MON`.
- Lỗi 2 → `PhaChe.jsx` `toi_da === 0` hiện đỏ "Kho chưa đủ làm phần nào"; dòng xanh chỉ khi `toi_da > 0`; ca `B2h`; đột biến `BV-KHO-HET-DO`.
- Lỗi 4 → `ke_hoach.md` sửa. Lỗi 3 → mục dưới. Đơn giản: bỏ tham số `cls`, bỏ `loi: () => 0` ở bài thử. Giữ `.kho-so-nhap` (có màn khác dùng; ghi ở Phát hiện).
- Chưa làm (cần chủ quán chốt, không tự quyết): bảng "kho có" trong Sổ cách pha; đổi chữ nút "Thêm công thức →".
- Bằng chứng đỏ → xanh của ba ca mới: `bang_chung_do.txt` mục "Vòng sửa 1".

## Kết quả chạy (trên cây `22898733`, sạch, sau vòng sửa 1 — chỉ ghi điều ĐÃ thấy)
- `node cong_cu/thu_PHACHEGON1.js`: 77/77 (đối chứng bản chưa đột biến: XANH · 77 · 0).
- `python3 viec/PHA-CHE-GON-1/dot_bien.py`: TỔNG 77 đột biến · BẮT 77 · SỐNG 0 · HỎNG 0 · LẠC 0.
- `npm test -- --day-du`: PASS 170 · FAIL 0 · CẢNH BÁO 1 (cảnh báo cũ của kho, không phải của việc này).
- `node tu_chay/cong.js chay . dd64334^ HEAD viec/PHA-CHE-GON-1`: **✓ CỔNG CHẠY ĐẠT**, kèm một CẢNH BÁO A16 đã giải thích: bài `thu_PHACHEGON1.js` trên cây gốc in 37 ca (≠ 77 ở head)
  vì `phaCheGon.js` chưa có trên gốc nên 40 ca không chạy được; số ca đỏ trên gốc ghi ở `bang_chung_do.txt`.
- `git diff dd64334^ HEAD --stat -- server` rỗng (máy chủ không đổi). Nhánh đã đẩy lên `origin/viec/PHA-CHE-GON-1`.

## Báo cáo
```
VIỆC:        PHA-CHE-GON-1 — Kho › Pha chế gọn: thẻ món xếp theo việc cần làm, hộp "Công thức & cách pha" nhân theo số nhập, tab "Sổ cách pha"
ĐÃ SỬA:      client/src/pages/Kho/phaCheGon.js (MỚI, 61 dòng — phần tính thuần: chiaNhom, tuDien, tenThieu, bangNhan, locSo…)
             client/src/pages/Kho/PhaChe.jsx (viết lại, ~180 dòng — ba nhóm, thẻ món, bỏ ô tick, hộp nhân, nút Sổ cách pha)
             client/src/components/CachPha.jsx (HopCachPha thêm tham số `bang = null`, lời gọi cũ không đổi) · useCachPha.js (trả thêm ds/theoId/theoTen)
             client/src/pages/Kho/index.jsx (truyền moTab + quanLy) · kho.css (thêm .kho-pc-*, bỏ .kho-dong-mon/.kho-ten-mon) · client/dist/** (build lại)
             cong_cu/thu_PHACHEGON1.js (MỚI, 77 ca) · kiem_tra_truoc_khi_giao.js (THÊM một dòng chayBaiThat) · thu_KHOGON2.js A1c/A2k/A3g/A4l + thu_HUONGDANPHA1.js A2p/A2p2 (sửa theo hành vi đã duyệt)
BÀI THỬ:     chạy trên cây gốc dd64334 → ĐỎ: 29 ca hỏng (B1i–k, B2a–e, B3c, B4h–n, B5, B6e, CSS, index…; 8 ca xanh là ca bảo vệ luồng hợp lệ); thu_KHOGON2 4 ca đỏ, thu_HUONGDANPHA1 2 ca đỏ
             sau khi vá → XANH 77/77; đột biến 77/77 BẮT; --day-du PASS 170 · FAIL 0; cổng cong.js ĐẠT. Vòng sửa 1: ba ca mới B1d2, B1u, B2h đỏ trên bản trước, xanh sau
ĐÃ RÀ K4:    grep HopCachPha / NutCachPha / useCachPha khắp client/src → 3 chỗ dùng ngoài Pha chế (DonApp.jsx:98, KhungChonMon.jsx:50, BanHangMoi.jsx:64) giữ đúng chữ ký cũ
             grep toiDaNhap / vuot / kho-dong-mon / kho-ten-mon / checkbox ô tick → không còn dấu vết; `.kho-so-nhap` giữ vì KhoiCongThuc.jsx còn dùng
CHƯA KIỂM:   B8 — thử tay trên điện thoại của chủ quán (máy không bấm được màn thật); GET /kho/pha-che trên dữ liệu thật của quán; hành vi lưới thẻ trên màn hẹp thật (chỉ kiểm chuỗi CSS)
             "Thêm công thức →" mới tới đúng TAB, chưa tới đúng món (SanPham.jsx ngoài Phạm vi); Sổ cách pha chưa có cột "kho có" (cần chủ quán chốt); đổi tab mất số đã nhập (như hôm nay)
             /kho/cach-pha lỗi thì món hiện "Chưa có cách pha" (nhẹ); hai đột biến cũ của HUONG-DAN-PHA-1 (BV-NUT-PHA-CHE, VS-NUT-PHA-CHE-SAI-ID) không còn khớp neo (thư mục việc khác)
GIT:         22898733 PHA-CHE-GON-1: ghi bao cao soat + vong sua 1, sua ke hoach, bang chung
             29fb108c PHA-CHE-GON-1: ca B1d2 B1u B2h + dot bien cho loi soat vong 1   (git log --oneline -2 trước commit ghi báo cáo này)
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 3 · BỎ 2 — chi tiết ở "## Bài học" bên dưới
```
Nghiệm thu: B1 đủ trừ vế "đúng món" (ghi Phát hiện) · B2 đủ · B3 đủ · B4 đủ · B5 có (hộp Sổ không có bảng "kho có", ghi Phát hiện) · B6 đủ · B7 đủ (cổng ĐẠT) · B8 chờ chủ quán.

## Bài học
- KHOÁ 1: bài "nhóm theo giá trị ô nhập" phải có ca phát lại thao tác "xoá ô → gõ lại" (B1d2 hàm, B1u mount) — soát bắt được lỗi thẻ nhảy nhóm giữa lúc gõ.
- KHOÁ 2: dòng báo "đủ" xanh phải kiểm `toi_da > 0`, kho hết thì đỏ (B2h + đột biến BV-KHO-HET-DO).
- NGUYÊN TẮC 1: xoá một hàm / phép (toiDaNhap, "vượt") thì grep `ke_hoach.md` và `trang_thai.md` tìm tên đó cùng lúc (soát bắt kế hoạch còn ghi hàm đã bỏ).
- NGUYÊN TẮC 2: khung bài thử giả lập hook dùng chung một trạng thái — mỗi nhóm ca phải dựng màn riêng, đừng dùng lại một màn đã bấm.
- NGUYÊN TẮC 3: đột biến `>=` đứng cạnh dung sai (SAI_SO) là tương đương — đột biến vào chính dung sai (bỏ / nới) và thêm ca số thực (0,1 × 3 so 0,3).
- BỎ 1: kho git "nông" trong container làm ba bài (BH2, SAOLUUDEM1, NDAPI1) đỏ oan — chạy `git fetch --unshallow` trước khi chạy `--day-du`.
- BỎ 2: không thêm quy tắc mới vào KHUON_LOI.md (bài học trên là ca cụ thể, đã có ca thử khoá).

HEAD ĐÃ KIỂM: 22898733 + commit này

## Chat bàn 46 soát lần cuối (06.12.2026 02:10)
- Ghép main (sau #150–#156). Xung đột: client/dist (build lại); kiem_tra_truoc_khi_giao.js giữ mọi dòng đăng ký bài thử.
- thu_PHACHEGON1 77·0 · thu_HUONGDANPHA1 79·0 · thu_KHOGON2 95·0. `--day-du` PASS 176 · FAIL 1 (thu_NDAPI1 — môi trường máy chat) · CẢNH BÁO 1.
- Câu hỏi đã trả lời ở phiếu (dbba30f6): không cần máy chạy lại.
- Chat chạy lại `python3 viec/PHA-CHE-GON-1/dot_bien.py` trên HEAD ghép: TỔNG 77 đột biến · BẮT 77 · SỐNG 0 · HỎNG 0 · LẠC 0 — tên: VS-SO-GUI-NOI-BO, VS-GUI-SO-0, VS-TUDIEN-LAM-TRON-XUONG, VS-TUDIEN-CONG-THUC-BO, VS-TUDIEN-CAN-LAM-0, BV-TU-DIEN, VS-NHOM-MUC-NOI, VS-NHOM-NHAP-BO, VS-NHOM-CAN-LAM-BO, VS-NHOM-DAT-0-RA, VS-NHOM-LY-DO-DAO, VS-NHOM-CONG-THUC-BO, BV-O-RONG-GIU-NHOM, VS-O-RONG-MOI-MON, VS-XEP-TANG-DAN, BV-XEP, VS-THIEU-SIET-1, VS-THIEU-NOI-1, VS-THIEU-BO-SAI-SO, VS-THIEU-KHONG-NOI, BV-THIEU-LIET-KE-HET, VS-BANG-KHONG-NHAN, VS-BANG-0-KHONG-LA-1, VS-BANG-0-NOI-LA-1-NOI, VS-BANG-DON-VI-LUU, VS-BANG-KHO-DON-VI-LUU, VS-BANG-THIEU-SIET-1, VS-BANG-THIEU-NOI-1, VS-BANG-BO-SAI-SO, BV-BANG-THIEU, BV-BANG-GHI-ME, VS-LOC-KHONG-BO-DAU, VS-LOC-TIEN-TO, VS-LOC-KHONG-TRIM, VS-KHOA-BO-DANG-GUI, VS-KHOA-BO-KHONG-MON, VS-KHOA-BO-O-SAI, VS-KHOA-BO-THIEU, VS-GUI-SO-NOI-SAI, BV-MA-GUI, VS-DA-DU-MO-SAN, VS-CHUA-LAM-GAP-SAN, VS-VAN-LAM-DAT-0, VS-NUT-MUC-AI-CUNG-THAY, VS-MO-TAB-DAO, VS-LOC-NHOM-BO, BV-NUT-HOP, VS-THANH-NGUOC, VS-DANG-CO-DAO, VS-KHO-KHONG-DO, BV-KHO-HET-DO, VS-NOI-KHONG-QUY-PHAN, VS-HOP-KHONG-BANG, VS-HOP-BANG-1-PHAN, VS-HOP-SAI-ID, VS-HOP-THIEU-BUOC-NULL, BV-HOP-DONG, BV-SO-VAO, BV-SO-NUT-TEN, VS-SO-CO-CHAN, VS-SO-MAT-SO-DA-NHAP, BV-SO-LOC, VS-SO-MO-SAI-MON, BV-SO-DANH-SACH, VS-HOP-CU-CHEN-BANG, BV-HOP-BANG, BV-HOP-CHUA-CO-CACH-PHA, VS-HOP-LUON-OL, VS-HOP-THIEU-KHONG-DO, VS-HOP-DO-TAT-CA, BV-HOP-KHO-CO, BV-INDEX-MO-TAB, BV-INDEX-QUAN-LY, VS-CSS-LUOI-2-COT, VS-CSS-LUOI-TRAN-DIEN-THOAI, VS-CSS-NUT-40PX, VS-CSS-NUT-THIEU-CAO.
HEAD ĐÃ KIỂM: fcabcf6c
