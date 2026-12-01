# XOA-TK-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (01.12.2026)
- Nhánh: `viec/XOA-TK-1`; cây sạch; `git fetch origin viec/XOA-TK-1` → HEAD `5b6a434` = FETCH_HEAD `5b6a434` (bằng nhau, không kéo).
- `git log --oneline -3`:
  ```
  5b6a434 PHIEU: XOA-TK-1 — phieu (chat ban 44, 01.12)
  00ce143 Merge pull request #124 from pos-tuquyduong/viec/GON-MENU-1
  d11f633 GON-MENU-1: chat ban 44 soat lan cuoi, HEAD DA KIEM 974b29d7
  ```

## Bước 2–3
- Đã đọc phiếu, CLAUDE.md, KHUON_LOI.md, code vùng sửa (file + dòng ghi trong `ke_hoach.md` mục 1).
- KHÔNG đọc được bản chốt "Đã hẹn" của hợp đồng (PR #125, nhánh `viec/SO-QUYET-DINH-2`): người gác chỉ cho `git fetch origin viec/XOA-TK-1`
  và chặn `gh`. Bản `HOP_DONG_API_KH.md` trên nhánh này (main 00ce143) chưa có mục XOA-TK-1. Kế hoạch dùng tên / trường / mã lỗi ghi trong phiếu.
- Phiếu "Chờ duyệt kế hoạch" → viết `ke_hoach.md`, commit, push, DỪNG ở bước 3.

## Câu hỏi
Xem `ke_hoach.md` mục 6 (Q1–Q6) và mục 10 (Q7–Q9) — cần chủ quán trả lời cùng lúc duyệt kế hoạch.

## Ghi chú môi trường
- Kho mở NÔNG (shallow): `npm test` đỏ ở thu_BH2 G1 (`bad revision cbbb809..HEAD`) và thu_NDAPI1 A2 (so với gốc không có trong lịch sử) — chưa đổi
  dòng code nào. Đã chạy `git fetch -q --unshallow origin viec/XOA-TK-1` (chỉ tải lịch sử, không đổi file) rồi chạy lại `npm test` → PASS 146 · FAIL 0 · CẢNH BÁO 1.
- Soát kế hoạch: agent chỉ đọc theo 4 câu — kết quả đã đưa vào `ke_hoach.md` mục 10.


## Phiên làm tiếp (tiep) — 01.12.2026, sau khi chủ quán duyệt kế hoạch 19:10
- Bước 1: nhánh `viec/XOA-TK-1`, cây sạch; `git fetch origin viec/XOA-TK-1` → HEAD `9da1a55` = FETCH_HEAD `9da1a55` (bằng nhau, không kéo).
  (Lệnh `git rev-parse --short HEAD FETCH_HEAD` in "Needed a single revision" — chạy riêng từng SHA.)
- `git log --oneline -3`:
  ```
  9da1a55 PHIEU: XOA-TK-1 — chu quan duyet ke hoach 01.12 19:10 (Q1–Q9 dong y, theo hop dong chot), them Pham vi 6 file — chat ban 44
  d6d7521 Ghep main 159e8aed (#125 hop dong Da hen iPhone, #126 KHO-THE-1) vao viec/XOA-TK-1 khi may dang dung — chat ban 44
  159e8ae Merge pull request #126 from pos-tuquyduong/viec/KHO-THE-1
  ```
- Hợp đồng "Đã hẹn — XOA-TK-1" đã có trên nhánh (HOP_DONG_API_KH.md :440–451) — làm theo đó (Q6): `XAC_NHAN_SAI` 400, `the { hang_ten, het_han }`,
  `goi_tra_truoc_con [{ ten, con_lai }]`, `qua_chao_mung { so_tien, het_han } | null`.

### Bước 4–5 — bài thử trước, rồi sửa (01.12)
- Bài thử `cong_cu/thu_XOATK1.js` (máy chủ thật + kho tạm, quét TOÀN CSDL). Người gác (B-BIMAT-CHU) bắt commit bài thử trước khi chạy (file có cụm khoá thử) →
  commit `c0680b84`, sửa gieo khoá ngoại + chụp "file cũ" ngay trước khi xoá → `a3212af0`.
- Bản GỐC 9da1a55 (git archive ra nháp): `thu_XOATK1.js` 18 đạt · 62 hỏng; `thu_HOPDONG_KH.js` (bản mới + hợp đồng v27) 127 đạt · 3 hỏng → `bang_chung_do.txt`.
- Trên code vá: 86/86 và 130/130.

### Lệch so với kế hoạch (đã xét, không cần hỏi)
- Bước nâng cấp số **044** (043 đã thuộc KHO-THE-1 khi ghép main 159e8aed).
- Q4 duyệt → KHÔNG cần cửa riêng ở `routes/kh/quay.js`: công tắc ghi qua `PUT /api/pos/settings` có sẵn, `settings.js` chặn quản lý / nhân viên (403) + chỉ nhận '0' / '1'.
- Kế hoạch mục 10 định cho `customers-v2.js` / `POST /wallets/topup` từ chối `XOA-…`: KHÔNG cần — mọi đường quầy chuẩn hoá SĐT bằng `normalizePhone`
  (`helpers.js:153` bỏ dấu `-`), nên `XOA-5` thành `XOA5`, không bao giờ trúng khoá ẩn danh `XOA-5`. Ca X26 khoá điều này (nạp tay vào "XOA-<id>" → ví K vẫn 0).
- Thêm cột `phien_so` vào nhật ký xoá (không phải dữ liệu cá nhân): khôi phục file cũ mang số phiên NHỎ hơn → token cũ có thể khớp lại; chạy lại ẩn danh đặt
  `phien_so ≥ số lúc xoá + 1` (ca X16c, đột biến VS-PHIEN-KHOI-PHUC).
- `voucher_chua_dung` là số đếm; `goi_tra_truoc_con[] { ten, con_lai }` (không `gia_tri` — theo hợp đồng chốt); giá trị gói còn lại chỉ vào nhật ký + Đối soát.
- Hợp đồng: bài `thu_HOPDONG_KH.js` gọi cửa xoá bằng một khách RIÊNG (khách mẫu còn dùng cho mục [I3] dò mã lỗi) — 3 dòng thêm.

### Bước 6 — kiểm (01.12)
- `npm test` lần 1: ĐỎ 3 bài cũ — thu_KHAPI3 C4b / thu_KHO2a E6b (bước 044 giả định có `pos_settings`; kho thử dựng dở không có) và thu_NDAPI1 S1
  (phép khoá dạng `tab === 'appKh' ? ( <AppKhachHang />`). Sửa MÃ của mình, không đụng bài cũ: 044 chỉ chèn khoá khi bảng có; công tắc vẽ ở dòng riêng
  `{!loading && tab === 'appKh' && <CongTacXoaTK />}`. Ba bài xanh lại (67 · 89 · 86 đạt).
- `(cd client && npm run build)` sau mọi sửa client/src; `npm test -- --day-du`: **PASS 152 · FAIL 0 · CẢNH BÁO 1** (cảnh báo có sẵn từ trước).
- Đột biến lần 1: 36/41 — 5 SỐNG là 5 lỗ của BÀI THỬ (K3): VS-TEN-CON (chưa có đơn mà A chỉ là ví mẹ), VS-GOI-DK (chưa có gói lấy hết còn 'active'),
  BV-CHI-CHU-QUAN (quản lý trong bài thiếu quyền manage_settings nên 403 vì lý do khác), VS-PHIEN-KHOI-PHUC (file cũ chụp sau khi đặt mật khẩu),
  BV-NHAT-KY-KHONG-KHOI-PHUC (chưa ca khôi phục trang nhật ký). Thêm ca X11f, X13g, X7a0, X16 (tiền đề pv), X17b → 91 ca; chạy lại gốc (19 đạt · 61 hỏng).
- Đột biến lần 2 (đủ): **ĐỐI CHỨNG xanh 91/91 · ĐỘT BIẾN XOA-TK-1: 41/41 bị bắt**.
- Soát độc lập lần 1: agent dừng giữa chừng vì hết hạn mức (báo cáo KHÔNG về); người gác không cho gửi tiếp → khởi chạy lại agent mới.

### Bảng chỗ vá → đột biến (cổng A17 / A18)
| Chỗ vá | Đột biến |
|---|---|
| xoaTaiKhoan.js BANG_AN_DANH / bản _sao_luu_ / CHU_TU_DO / giao / mã đăng nhập / tên chỉ của chủ dòng | VS-SOT-BANG-DIEM · VS-SOT-SAO-LUU · VS-SOT-CHU-TU-DO · BV-GIAO-NHAN · BV-MA-DANG-NHAP · VS-TEN-CON |
| xoaTaiKhoan.js chặn B1 (từng vế + trong câu ghi) | BV-CHAN-PHIEN · BV-CHAN-APP · BV-CHAN-GIAO · BV-CHAN-HOAN · BV-CHAN-ME · BV-CHAN-CON · VS-CHAN-NGOAI-CAU |
| xoaTaiKhoan.js bỏ giá trị (ví / điểm / voucher / gói / thẻ / nhật ký / giao dịch) | VS-VI-UPDATE-THANG · VS-DIEM-MOT-DONG · BV-VOUCHER · BV-GOI · BV-THE · BV-NHAT-KY · VS-NGOAI-GIAO-DICH |
| wallets.js LOAI_TINH_VAO_VI · bat_bien.js I8 · packages.js DK_GOI_CON_DUNG | BV-LOAI-VI · BV-I8-EXPIRE · VS-GOI-DK |
| xoaTaiKhoan.js phien_so · kh/index.js xác thực lại / XOA / khách từ token / công tắc | BV-THU-HOI-TOKEN · BV-DEM-LUOT · VS-MA-THAY-MK · VS-XAC-NHAN · VS-TOKEN-TU-THAN · BV-CONG-TAC |
| settings.js chỉ chủ quán + '0'/'1' | BV-CHI-CHU-QUAN · BV-CONG-TAC-01 |
| doiSoat.js | VS-THUC-THU · BV-DONG-DOI-SOAT · VS-DIEM-DOI-SOAT |
| backup.js / khoiPhuc.js / chayLaiAnDanh | BV-KHOI-PHUC · BV-THIEU-KHACH · VS-PHIEN-KHOI-PHUC · BV-NHAT-KY-KHONG-KHOI-PHUC |
| nd/duong.js CORS | VS-CORS-MO · BV-CORS-IPHONE |
| customers-v2.js /da-xoa chỉ chủ quán | BV-DA-XOA-CHU |
