# HAO-HUT-1 — Hao hụt cho phép khi kiểm kê cuối ngày: trong ngưỡng máy tự ghi, vượt ngưỡng mới báo; bảng hao hụt quy ra tiền

<!-- Phiếu do chat POS soạn 29.11.2026 (bàn 42, main d4f446a9). Máy: Claude Code · OPUS. Đụng SỐ TỒN + cảnh báo kiểm kê → "Chờ duyệt kế hoạch".
     LÀM SAU KHO-DON-VI-1 (cùng server/kho/** + client/src/pages/Kho/**): chat ghép main mới vào nhánh này trước khi máy bắt đầu.

     CHỦ QUÁN CHỐT 29.11 (12:37 hỏi cách chuyên nghiệp, 12:43 "để mặc định là 3% và 5% như đề xuất nhưng là phải điều chỉnh được"):
       - Công thức ghi đúng lượng thật cho vào ly; KHÔNG cộng hao hụt vào công thức.
       - Hao hụt lặt vặt (dính, rớt, đổ) đo bằng kiểm kê cuối ngày; ngưỡng cho phép = % của LƯỢNG ĐÃ DÙNG trong kỳ (không phải % số tồn).
       - Mặc định 3% mọi nguyên liệu, Rau củ quả 5%; chủ quán chỉnh được (chung · theo nhóm · từng nguyên liệu).
       - Trong ngưỡng: ghi là hao hụt bình thường, KHÔNG báo. Vượt ngưỡng (thiếu HOẶC dư): báo chủ quán. Kỳ không dùng mà vẫn lệch: luôn báo.
       - Nhận bàn giao sáng GIỮ NGUYÊN (lệch là phải ghi chú — qua đêm không ai dùng).

     CHAT ĐÃ ĐỌC (main d4f446a9):
       - server/kho/kiemKe.js:187 mỗi dòng `lech = thuc - goc` (tối) / `thuc - soChot` (bàn giao); :191 bàn giao lệch phải ghi chú; :206 `lech` = mọi dòng
         |lech| > tinh.SAI_SO; :208–210 `ghiDienBien(... chuY: lech.length > 0 ...)` — HÔM NAY lệch 1 g cũng báo chủ quán.
       - server/kho/tinh.js:72 `SAI_SO = 1e-9`; :125 `lechQuaNguong(chuan, thuc, lechChoPhep)` (% lệch thành phẩm pha chế, theo nhóm công thức
         `kho_nhom_cong_thuc.lech_cho_phep` — 002_kho_pha_che.js:10) — MẪU để chép (cùng kiểu %, NULL = không cảnh báo), KHÔNG dùng lẫn.
       - server/nang_cap/001_kho.js:10–14 kho_nhom_nguyen_lieu (id, ten, ten_sx, thu_tu); :24–41 kho_nguyen_lieu (gia_nhap = đồng / 1 đơn vị lưu).
       - server/kho/viec.js:11–25 khoá Cài đặt kho `kho_so_ca`, `kho_ql_chinh_tay` + docCaiDat / luuCaiDat; duong.js:434–436 GET / PUT /cai-dat-viec (chủ quán ghi).
       - Kiểm kê có cả THÀNH PHẨM (kiemKe.js:165 `san_pham_id`) — phiếu này CHỈ áp ngưỡng cho NGUYÊN LIỆU; thành phẩm giữ như hôm nay. -->

**Chat bàn 43 (30.11):** nhánh đã ghép KHO-DON-VI-1 (#118 — đơn vị / quy cách khi kiểm kê; chưa gộp main) + main 10fa29c5. KHO-MON-1 (đang chạy, sửa
Kho / công thức) gộp sau — chat ghép trước khi máy làm. Bước nâng cấp: 038–040 đã dùng, 041 dành KHO-MON-1 → việc này dùng **042**.

**Chờ duyệt kế hoạch:** viết `viec/HAO-HUT-1/ke_hoach.md`, commit, push, rồi DỪNG ở bước 3 của `/lam-viec`.

## Mục tiêu
Kiểm kê cuối ngày không còn báo chủ quán vì vài gam dính máy: phần hao hụt nhỏ trong mức cho phép được ghi nhận tự động, chỉ lệch bất thường mới báo.
Chủ quán xem được hao hụt từng nguyên liệu quy ra tiền theo ngày / tuần / tháng.

## Nghiệm thu
### A. Ngưỡng (máy chủ — MỘT chỗ tính)
- A1 Hằng số + Cài đặt: khoá `kho_hao_hut_mac_dinh` (% , mặc định 3 khi chưa cài) — đọc / ghi theo mẫu viec.js docCaiDat / luuCaiDat (chủ quán ghi).
  Cột mới (bước nâng cấp số trống kế tiếp, chỉ THÊM): `kho_nhom_nguyen_lieu.hao_hut_cho_phep REAL`, `kho_nguyen_lieu.hao_hut_cho_phep REAL` — NULL = theo cấp trên.
  Thứ tự áp: nguyên liệu → nhóm → mặc định chung. Bước nâng cấp đặt 5 cho nhóm tên chuẩn "rau củ quả" NẾU có và đang NULL (chạy lại không đổi gì).
  Giá trị hợp lệ 0–100 (0 = không cho phép hao hụt: lệch là báo); sai → 400 `CAI_DAT_KHONG_HOP_LE`.
- A2 Hàm thuần `tinh.js` `haoHutQuaNguong({ daDung, lech, phanTram })`: `daDung` = lượng đã ra khỏi kho theo sổ trong kỳ; `|lech| ≤ daDung × phanTram / 100 (+ SAI_SO)`
  → trong ngưỡng; `daDung ≤ SAI_SO` và `|lech| > SAI_SO` → vượt ngưỡng (không dùng mà lệch). Thiếu và dư cùng luật.
- A3 `daDung` (duLieu): tổng lượng nguyên liệu ĐÃ RA theo sổ từ lần kiểm kê cuối ngày trước (hoặc từ lúc có tồn nếu chưa từng kiểm) tới mốc kiểm hôm nay:
  bán trừ thẳng + phiếu xuất pha chế / làm sẵn đã trừ kho. KHÔNG tính phát sinh (hỏng / nội bộ — đã ghi lý do riêng), chỉnh tay, kiểm kê, nhận hàng.
  Kế hoạch ĐỌC banHang.js / phaChe.js / phatSinh.js và liệt kê đúng loại dòng phiếu được cộng (mỗi loại một ca thử).
### B. Kiểm kê cuối ngày (kiemKe.js)
- B1 Tồn vẫn chỉnh về số đếm thật như hôm nay (KHÔNG đổi cách ghi phiếu KK / số tồn). Chỉ đổi PHẦN BÁO: dòng nguyên liệu trong ngưỡng → không tính vào
  "lệch" của `ghiDienBien` (chuY), ghi chú dòng "hao hụt trong mức (x / y cho phép)"; dòng vượt ngưỡng → như hôm nay (chuY, nêu % thực / % cho phép).
- B2 Đếm mù GIỮ NGUYÊN (KHO-GON-1): không hiện số máy, không bắt nhân viên ghi lý do lúc gửi (bắt ghi lý do = lộ dòng nào lệch). Lý do do chủ quán /
  quản lý hỏi sau từ cảnh báo.
- B3 Thành phẩm và nhận bàn giao sáng: KHÔNG đổi (ca K5).
### C. Màn
- C1 Cài đặt kho (CaiDatKho.jsx, chủ quán): ô "Hao hụt cho phép mặc định (%)" (trống = 3). Kho › nhóm nguyên liệu và thẻ / sửa nguyên liệu: ô "Hao hụt cho phép
  (%)" — trống = theo nhóm / theo mặc định, hiện mờ số đang áp ("đang áp 5% theo nhóm"). Gọn điện thoại 390 px.
- C2 Bảng "Hao hụt" (chủ quán / quản lý) trong Kho: chọn 7 ngày / 30 ngày / khoảng ngày → mỗi nguyên liệu: đã dùng · hao hụt (đơn vị hiện) · % · tiền
  (lệch × gia_nhap, số nguyên đồng; chưa có giá → "chưa có giá", không đoán) · số lần vượt ngưỡng; dòng tổng tiền. Dư tính là âm, ghi rõ.
### D. Kiểm
- D1 `cong_cu/thu_HAOHUT1.js` (giả lập máy chủ thật + CSDL thử) ĐỎ trên gốc. Ca bắt buộc (số TÍNH TAY): dùng 800 g, 3% → thiếu 24 g trong ngưỡng / 25 g vượt
  (ngay trên / ngay dưới); dư 24 / 25 g cùng luật; không dùng mà lệch 1 g → báo; nhóm 5% đè mặc định; nguyên liệu 0% đè nhóm (lệch 1 g báo); nguyên liệu NULL
  theo nhóm, nhóm NULL theo mặc định; chưa cài khoá → 3; bước nâng cấp chạy 2 lần không đổi; phát sinh / chỉnh tay / nhận hàng KHÔNG cộng vào daDung
  (mỗi loại một ca); tồn sau kiểm = số đếm (cả trong ngưỡng); tiền bảng hao hụt = 24 g × giá kg (số tính tay, có phân số lẻ); nhân viên đổi % → 403.
- D2 K5 phải KHÔNG bị chặn: kiểm kê đúng hết · nhận bàn giao lệch vẫn bắt ghi chú như cũ · thành phẩm lệch vẫn báo · bài KHO-GON-1 / KHO-GON-2 còn xanh.
- D3 Đột biến (có đối chứng): tính % trên tồn thay vì đã dùng · bỏ vế "không dùng mà lệch" · chỉ xét thiếu bỏ dư · `≤` thành `<` · cộng phát sinh vào daDung ·
  bỏ thứ tự nguyên liệu → nhóm · áp ngưỡng cho thành phẩm · áp ngưỡng cho bàn giao.
- D4 `/soat-bao-mat`, `/ra-soat`, `npm test`, `--day-du`, `node tu_chay/cong.js chay` ĐẠT. Thử tay (báo cáo): (1) Cài đặt kho thấy 3%, nhóm Rau củ quả thấy 5%;
  (2) bán vài ly cà phê, kiểm kê tối gõ thiếu 1–2 g → không có cảnh báo, gõ thiếu nhiều → có cảnh báo; (3) mở bảng Hao hụt 7 ngày thấy dòng cà phê có tiền.

## Phạm vi
- viec/HAO-HUT-1/**
- server/kho/**
- server/nang_cap/*_hao_hut.js
- server/routes/backup.js
- client/src/pages/Kho/**
- client/dist/**
- cong_cu/thu_HAOHUT1.js
- cong_cu/thu_SAOLUU2.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~300 dòng code + ~350 dòng thử. **Phương án đơn giản nhất đã xét:** giữ nguyên cách ghi tồn / phiếu KK, chỉ thêm MỘT hàm thuần quyết "có báo không" +
MỘT hàm đọc lượng đã dùng; ngưỡng ba cấp bằng hai cột NULL + một khoá Cài đặt (chép kiểu `lech_cho_phep`).

## Đổi cấu trúc DB
có — hai cột `hao_hut_cho_phep` (chỉ THÊM). Nếu BACKUP_TABLES / thu_SAOLUU2 khoá danh sách cột thì sửa đúng dòng đó (LUAT §6.7).

## Thư viện mới
không

## Soát bảo mật
có (quyền đổi ngưỡng + cảnh báo kiểm kê)

## Cấm
- KHÔNG sửa server/routes/orders.js, server/kho/banHang.js (chỉ ĐỌC), server/routes/kh/**, server/utils/**.
- KHÔNG đổi cách tính tồn, phiếu KK, đếm mù tối / bàn giao sáng (KHO-GON-1), không đổi `lech_cho_phep` thành phẩm.
