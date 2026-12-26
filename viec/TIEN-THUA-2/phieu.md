# TIEN-THUA-2 — Quầy không đủ tiền thối: cộng tiền thừa vào tài khoản khách, hoặc in mã trên bill cho khách lẻ (≤ 50.000đ / đơn, mã hạn 7 ngày)

<!-- Chat POS bàn 52 soạn 23.12.2026. Chủ quán hỏi 13:07 ("khách trả tiền mặt mà không có tiền trả lại thì có thể trả phần thừa vào tài khoản của khách không?
     Nếu khách chưa có tài khoản thì kèm vào mã in trên bill được không?"); chat đề xuất (nút ở màn thu tiền mặt, trần 50.000đ, mã hạn 7 ngày, hết hạn thành của quán,
     Đối soát có dòng riêng); chủ quán 17:08 nguyên văn: "TT: đồng ý … Mỗi đơn tối đa 50.000đ, mã có hạn 7 ngày. Đúng là tôi muốn như vậy".
     Việc TIỀN → **CHỜ DUYỆT KẾ HOẠCH** + Bảng tình huống lỗi. Model: **Opus**. Lần chạy đầu: CHỈ đọc + `ke_hoach.md` rồi DỪNG. -->

## Mục tiêu (lời thường)
Khách trả tiền mặt, quầy không đủ tiền lẻ để thối: nhân viên hỏi khách, khách đồng ý thì bấm một nút — khách có tài khoản: tiền thừa vào ví ngay; khách lẻ: tờ bill in mã,
khách nhập mã trong App (trong 7 ngày) để nhận tiền vào ví. Két ghi đúng tiền khách đưa; Đối soát thấy rõ quán đang giữ bao nhiêu tiền của khách.

## Đã chốt (chủ quán 23.12)
1. Nút ở màn thu **tiền mặt**, sau khi nhập "khách đưa" > phải trả: khách có tài khoản → **"Không đủ tiền thối → cộng X vào tài khoản"**; khách lẻ → **"→ in mã trên bill"**.
   Nhân viên hỏi khách trước khi bấm (chữ nhắc trên nút / hộp xác nhận ngắn).
2. **Trần 50.000đ** mỗi đơn (tiền thừa > 50.000đ thì nút không cho, phải thối bằng tiền). Trần là **hằng số có tên trong Cài đặt** (không số cứng — CLAUDE.md §6).
3. Mã cho khách lẻ **hạn 7 ngày**; quá hạn chưa nhận → **thành tiền của quán**, như tiền thừa làm tròn hôm nay.
4. Đối soát: dòng riêng — tiền thừa vào ví, tiền thừa chờ nhận, đã nhận, hết hạn (thành của quán).

## Dùng lại — không viết lại (hôm nay đã có cho tiền lẻ làm tròn — LAM-TRON-1 / 1b)
- Khách có SĐT: "tiền lẻ vào ví" · khách lẻ: "tiền thừa chờ nhận" + ô mã trên bill (`server/routes/hoaDon.js:93-96`, `client/src/utils/hoaDon.js:278-302`),
  nhập mã trong App `POST /api/kh/nhap-ma-bill` (`server/routes/kh/nhapMaBill.js`), Đối soát khối "Làm tròn tiền mặt" (`client/src/components/DoiSoat.jsx:310-311`),
  hoàn tiền đóng tiền thừa chờ nhận (`server/hoan/duLieu.js:111`). Kế hoạch phải chỉ ra: mở rộng cơ chế này (một nguồn sự thật) hay cần trường riêng cho "tiền thối không đủ"
  (hạn 7 ngày khác hạn mã bill hiện nay) — chọn cách ÍT đổi nhất, nói rõ ảnh hưởng tới đơn cũ (LUAT §6.6: dữ liệu cũ giữ nguyên).

## Kế hoạch phải trả lời (để chủ quán duyệt)
- Tiền thừa vào ví có được **tích điểm** không (đề xuất: KHÔNG — không phải tiền mua hàng; khi khách TIÊU tiền ví sau này thì tích như QĐ 136).
- Một đơn vừa làm tròn vừa tiền thối không đủ: cộng chung hay tách dòng; mã bill khách lẻ: một mã nhận cả điểm + tiền thừa như hôm nay?
- Đổi cách trả / huỷ / hoàn đơn đã cộng tiền thừa vào ví hoặc đang có mã chờ: thu hồi thế nào (K4 — rà MỌI đường hoàn: gói, thẻ, ví, điểm).
- Màn khách (MANKHACH-3 đang làm): màn cảm ơn hiện câu tiền thừa; KHÔNG hiện mã khi có tiền thừa chờ nhận (chờ chủ quán chốt câu C2 của MANKHACH-3 — ghi phụ thuộc).
- Hợp đồng App `/api/kh` nếu đổi trả lời nhập mã (tăng `PHIEN_BAN` theo main lúc gộp) + thư App KH.

## Nghiệm thu
- Bài thử đỏ trên gốc: nút / máy chủ cho tiền thừa > 50.000đ → từ chối; khách lẻ → mã còn hạn 7 ngày nhận được đúng số, ngày 8 → hết hạn, của quán; nhập mã hai lần → lần 2 từ chối
  (chặn đua trong câu ghi, kiểm `changes`); khách có TK → ví +X đúng một lần (bấm hai lần không cộng hai); két = tiền khách đưa; Đối soát khớp (0 lệch);
  đột biến cho từng vế chặn + ca K5 luồng thường (đủ tiền thối, không bấm nút → như hôm nay).
- Máy chủ tự tính tiền thừa = khách đưa − phải trả (không tin số màn hình gửi — CLAUDE.md §5.1).

## Phạm vi
- viec/TIEN-THUA-2/**
- server/**
- client/src/pages/BanHang/**
- client/src/utils/hoaDon.js
- client/src/components/DoiSoat.jsx
- client/src/pages/CaiDat/**
- client/dist/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js
- client/src/pages/Settings.jsx
- client/src/pages/ManKhach/ManThu.jsx
- client/src/pages/Reports.jsx

- cong_cu/khop/bang_noi.js  (chat ghép main 24.12 — CHỈ xếp trường tiền trả lại, LUAT §6.7)
## Ngân sách
Kế hoạch tự ước lượng; > ~1.000 dòng thì đề xuất tách.

## Đổi cấu trúc DB
có thể — nếu cần trường mới: một bước `server/nang_cap/NNN_*.js` chỉ THÊM, số kế tiếp của main lúc gộp, tự sao lưu bảng đụng tới.

## Thư viện mới
không

## Soát bảo mật
có — mã nhận tiền là chìa khoá tiền: không đoán được, không lộ ra màn khách / log, giới hạn số lần thử nhập mã (dùng chung trần lượt nhập mã hiện có), khách chỉ nhận vào ví của mình.

## Cấm
- KHÔNG đổi luật làm tròn tiền mặt hiện có ngoài đúng chỗ cần dùng chung. KHÔNG tự đổi trần / hạn (đã chốt).
- Chỉ push `git push -u origin viec/TIEN-THUA-2`. Không đụng `main`, không merge, không tạo PR.

## Chủ quán duyệt kế hoạch — 24.12.2026 (THẮNG các mục trên khi lệch)
Nguyên văn 08:11: "Các ý còn lại đồng ý hết"; 09:15: "5. Đây là đoạn nào tại sao lại cố định 2 số này? 6. Làm luôn";
09:19: "Câu 2. Theo tôi đây là cùng 1 số chứ nhỉ sao phải tính làm 2? Đã không đủ tiền trả lại thì bao gồm cả tiền lẻ chứ? Câu 5. Làm ô để tự sửa được luôn".
- **Q1, Q3, Q4, Q7, Q8:** đồng ý đúng đề xuất.
- **Q2 — MỘT số, không tách:** đơn mà nhân viên bấm nút "không đủ tiền thối" thì **KHÔNG làm tròn** — tiền thừa X = khách đưa − tổng đơn CHÍNH XÁC
  (vd đơn 42.501đ, khách đưa 80.000đ → X = 37.499đ, một dòng trên bill, một dòng Đối soát). Trần 50.000đ so với X này. Đơn KHÔNG bấm nút: luật làm tròn
  y như hôm nay. Khách lẻ: một mã; tiền X nhận trong 7 ngày; điểm của đơn giữ hạn 24 giờ như luật điểm hiện có (chat chọn — không đổi luật điểm).
  Mục Cấm "không đổi luật làm tròn" vẫn đúng cho mọi đơn không bấm nút; đơn bấm nút bỏ làm tròn là quyết định chủ quán (không phải máy tự đổi).
- **Q5 — làm ô sửa trên Cài đặt:** thẻ "Tiền thối không đủ" (trần, số ngày hạn) CHỈ chủ quán sửa; đổi số chỉ áp đơn mới (hạn ghi theo từng đơn — bill đã in giữ hạn).
  Thêm `client/src/pages/Settings.jsx` vào Phạm vi. Giá trị hợp lệ do máy đề xuất trong kế hoạch bổ sung (vd trần 1.000–200.000đ, hạn 1–30 ngày).
- **Q6 — làm luôn:** vẽ câu "Tiền thừa …đ đã vào tài khoản" (khách có tài khoản) trên màn khách. Thêm `client/src/pages/ManKhach/ManThu.jsx` vào Phạm vi.
  MANKHACH-3 đang sửa file này → chat gộp MANKHACH-3 TRƯỚC, ghép main vào nhánh này rồi máy mới sửa ManThu.jsx.
- Kho nông (Phát hiện lượt 1): máy được tải đủ lịch sử (`git fetch --unshallow origin`) để bộ kiểm đo được — không đổi code, không merge.
- Máy: cập nhật kế hoạch theo Q2 / Q5 / Q6 (phần đổi, ước lượng dòng, ca thử thêm: đơn bấm nút không làm tròn; ô Cài đặt chỉ chủ quán, ngoài khoảng → 400;
  màn khách có TK), ghi vào `ke_hoach.md` mục "Bổ sung sau duyệt 24.12" rồi LÀM TIẾP (không dừng chờ duyệt lại, trừ khi gặp điều luật chưa có câu trả lời).


## Chat ghép main + trả lời C1, C2 (24.12.2026 22:00, chủ quán "Phần tôi đã chốt thì triển khai")
- **Phạm vi thêm:** `cong_cu/khop/bang_noi.js` (CHỈ xếp trường tiền trả lại, LUAT §6.7).
- **C1: ĐÃ LÀM** trong commit ghép d0053d826: `COT_DON` + `tien_thoi` SUY, `tien_thoi_trang_thai` CHU, `tien_thoi_het_han` GIO; `CHOT` + `tien_thoi` SUY,
  `tien_thoi_trang_thai` CHU; `MAN_CAM_ON` + `cam_on.tien_thoi_vao_tk` SUY. KHOPTIEN1 106/0 · KHOPTIEN2 109/0.
- **C2: MANKHACH-3 ĐÃ GỘP** (main e054d9380) → làm ManThu.jsx: khách có tài khoản thấy dòng "đã vào tài khoản"; đơn bấm nút hiện chữ "tiền trả lại" (không "tiền thừa").
- **Chỗ ghép `dungCamOn` (server/utils/manKhach.js):** chat gộp hai bên — giữ dòng TIEN-THUA-2 (so_tien chính xác, tien_thoi_vao_tk) TRƯỚC nhánh khách thành viên
  của MANKHACH-3 (diem_da_cong, return); khách lẻ: tiền thừa + tiền trả lại chờ nhận → KHÔNG mã (MK3 C2 a); không có tiền chờ → mã nhận điểm + url như MK3.
  **Máy thêm ca khoá chỗ ghép** (LUAT §9.6): (1) khách thành viên bấm nút → có CẢ `tien_thoi_vao_tk` lẫn `diem_da_cong`; (2) khách lẻ bấm nút còn tiền chờ →
  `tien_thua` = tiền thừa + tiền trả lại, KHÔNG `nhan_diem`; (3) khách lẻ không tiền chờ → `nhan_diem` như MK3. Mỗi ca một đột biến.


## Chủ quán duyệt ô "Tiền mặt" ở Báo cáo › Hàng ngày — 25.12.2026 20:54 ("BC: A+B") — THẮNG các mục trên khi lệch
Nguồn lỗi: soát độc lập PR #269 — `reports.js` cột `cash` chưa cộng tiền khách để lại, trong khi két Đối soát (`doiSoat.js cauDongTienSo`) đã cộng.
1. **Ô "Tiền mặt" = tiền THẬT trong két** = `cash_amount + lam_tron + tien_thoi` (cùng biểu thức `cauDongTienSo`). Sửa `COT_CACH_TRA` ở `server/routes/reports.js`
   (dùng chung `/daily` và `/sales`): cột `cash` cộng `COALESCE(tien_thoi, 0)`; thêm MỘT cột `tien_thoi` để màn hình có số tách.
2. **Màn Báo cáo › Hàng ngày** (`client/src/pages/Reports.jsx`): số lớn = tiền trong két; khi `tien_thoi > 0` thì ngay dưới có hai dòng nhỏ
   "gồm 527.000đ bán hàng" và "+ 255.000đ khách để lại tiền thối" (số ví dụ của demo: tổng 782.000đ). KHÔNG làm ô riêng. Không có tiền để lại → màn y như cũ (K5).
   Đơn có cả làm tròn: dòng "gồm làm tròn" giữ nguyên.
3. **Câu công thức cuối khối** khi `tien_thoi > 0`: "(Tiền mặt − tiền thối khách để lại) + Chuyển khoản + Trừ tài khoản + Sàn + Còn nợ − Làm tròn = Doanh thu".
   Bằng 0 → câu cũ. **Doanh thu KHÔNG đổi** (tiền để lại không phải doanh thu).
4. Chú thích cũ ngay trên `cauDongTienSo` (`server/utils/doiSoat.js`) còn nói tiền mặt thật = cash_amount + lam_tron → sửa cho đúng; chữ `104_tien_thoi` trong
   `trang_thai.md` → `105_tien_thoi`.
5. Rà MỌI nơi dùng `cash_revenue` / `COT_CACH_TRA` (grep server + client + `cong_cu/khop`) — nơi nào hiện tổng theo cách trả phải cùng luật này (K4).
6. **Chỉ ghi Phát hiện, không sửa:** `client/src/pages/Orders.jsx` dòng "Tiền mặt" ở chi tiết đơn cũng chưa kể tiền để lại — làm việc riêng sau.
- **Phạm vi thêm** (đã ghi vào mục Phạm vi): `client/src/pages/Reports.jsx`.
- **Ca thử:** ngày có đơn bấm nút → ô Tiền mặt = két Đối soát cùng ngày (so BẰNG); tổng theo công thức = doanh thu; ngày không có đơn bấm nút → số + chữ y cũ; đơn vừa làm tròn
  (đơn khác) vừa để lại trong một ngày; đơn huỷ / đơn thử không vào. Đột biến: bỏ `tien_thoi` khỏi cột `cash`; cộng `tien_thoi` vào doanh thu; bỏ dòng tách.
- **Chat đã ghép main 446a6a5c6** (KH-THEM-TT-1 lấy v70) → hợp đồng **v71**; 9 bài chạy lại xanh: HOPDONG_KH 226 · CT1b 132 · DIEMHESO2 43 · DIEMHESO3 93 · GIOVANG1 67 · LOINHO1 46 ·
  TANGTAY1 57 · TIENTHUA2 68 · KHTHEMTT1 51. Máy: chạy lại bằng chứng ĐỎ trên gốc 446a6a5c6 cho 6 bài ghim v71 + ghi `bang_chung_do.txt`, sửa "v70" → "v71" ở hồ sơ của việc.
- Cổng PR #269 đỏ A13 lần trước (một bài trong `--day-du`): chạy `--day-du`, ghi TÊN bài đỏ nếu còn; đỏ do môi trường phải chứng minh bằng bản gốc.
- Neo đột biến `VS-CAM-ON-TIEN-THUA-VAN-MA` ở `viec/MANKHACH-3/dot_bien.py` đã cũ → ghi Phát hiện, không sửa (ngoài Phạm vi).
- Model: **Opus**. Làm thẳng tới hết (kế hoạch đã duyệt), không dừng hỏi lại.
