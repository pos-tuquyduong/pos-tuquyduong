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
- Bản GỐC 9da1a55 (git archive ra nháp): `thu_XOATK1.js` lần đầu 18 đạt · 62 hỏng (bản c0680b84) — số MỚI NHẤT ở mục "Vòng sửa 1" dưới;
  `thu_HOPDONG_KH.js` (bản mới + hợp đồng v27) 127 đạt · 3 hỏng → `bang_chung_do.txt`.
- Trên code vá lúc đó: 86/86 và 130/130 (số mới nhất: mục "Vòng sửa 1").

### Lệch so với kế hoạch (đã xét, không cần hỏi)
- Bước nâng cấp số **044** (043 đã thuộc KHO-THE-1 khi ghép main 159e8aed).
- Q4 duyệt → KHÔNG cần cửa riêng ở `routes/kh/quay.js`: công tắc ghi qua `PUT /api/pos/settings` có sẵn, `settings.js` chặn quản lý / nhân viên (403) + chỉ nhận '0' / '1'.
- Kế hoạch mục 10 định cho `customers-v2.js` / `POST /wallets/topup` từ chối `XOA-…`: không cần cho đường THEO SĐT — các đường đó
  chuẩn hoá bằng `normalizePhone` (`helpers.js:153` bỏ dấu `-`), nên `XOA-5` thành `XOA5`, không trúng khoá ẩn danh. Ca X26 khoá điều này (nạp tay → ví K vẫn 0).
  SAI một phần (soát lần 2, lỗi 4): đường THEO ID ở `routes/customers.js` (PUT /:id, POST /:id/children) vẫn đụng dòng `XOA-<id>` — file ngoài Phạm vi → Phát hiện.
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

### Soát độc lập lần 2 (/ra-soat, agent mới) — chép NGUYÊN báo cáo
```
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
1. server/utils/xoaTaiKhoan.js:144-168 (và :64) — bản chép `_sao_luu_` CHỈ được ẩn danh cho bảng trong BANG_AN_DANH / CHU_TU_DO; các câu riêng (giao chuyến,
   báo phí, mã đăng nhập, lượt thử) chỉ chạy trên bảng thật. Bước 030 (030_giao_tra_hang.js:11 themCot('pos_giao_chuyen'…)) và 039 (039_giao_app.js:8
   themCot('pos_giao_bao_phi'…)) đều qua themCot → nang_cap/chay.js:27 chép cả bảng sang `_sao_luu_030_pos_giao_chuyen` / `_sao_luu_039_pos_giao_bao_phi`
   khi bảng có dòng → production có thể còn ten_nhan / sdt_nhan / dia_chi / khach_id của khách đã xoá. Bài thử X11b chỉ gieo `_sao_luu_004_pos_customers`
   + `_sao_luu_099_pos_orders` (thu_XOATK1.js:236-237) nên xanh oan. Chú thích đầu file (xoaTaiKhoan.js:5) "bản chép … cũng được ẩn danh" sai một phần (K1).
   — K4 + K3 — NHẸ (dữ liệu riêng tư còn trong CSDL; không lộ qua cửa nào: _sao_luu_ không có trong BACKUP_TABLES).
2. server/utils/xoaTaiKhoan.js:239-241 — sau khôi phục, chayLaiAnDanh BỎ QUA khách đã xoá nếu trang Khách hàng trong file KHÔNG có dòng id đó (kh null)
   (file chụp lúc SĐT mới là đăng ký chờ duyệt / trước khi tạo khách) → SĐT / tên cũ trong pos_registrations / pos_promotions / pos_kh_ma_dang_nhap /
   pos_kh_lan_thu vừa khôi phục ở lại nguyên. thieuTrangKhach (xoaTaiKhoan.js:229-231) chỉ chặn khi thiếu HẲN trang, không khi trang thiếu dòng. Không ca thử
   nào phủ. — K4 — NHẸ (riêng tư, ca hiếm).
3. server/utils/xoaTaiKhoan.js:241 + :127-128 — không kiểm `p` rỗng: dòng khôi phục có phone '' → cauChu khớp mọi dòng (LIKE '%%'), cauAnh đổi mọi dòng
   cột SĐT = '', chuyến giao `sdt_nhan = ''` bị xoá trắng. Cần `if (!p) continue`. — K7 — NHẸ (dữ liệu file cũ, khả năng thấp).
4. server/routes/customers.js:537 (POST /:id/children) và :384 (PUT /:id) — quầy vẫn đụng dòng `XOA-<id>` theo id: tạo "người nhận" cho khách đã xoá → con
   parent_phone = 'XOA-5' (lấy nguyên parent.phone, không qua normalizePhone); PUT /:id ghi lại tên / ghi chú lên dòng đã ẩn danh. Duyệt đăng ký con có
   parent_phone đã đổi thành K cũng nối vào K. (Tiền không chảy được — orders.js:730-734 chuẩn hoá parent thành 'XOA5'.) Câu trang_thai.md:48-49 "mọi đường quầy
   chuẩn hoá SĐT bằng normalizePhone" vì thế SAI — đường theo id không qua hàm đó. — K4 / K1 — NHẸ.
5. server/utils/xoaTaiKhoan.js:70-72 — vế "đơn App đang làm" dùng LEFT JOIN pos_orders + COALESCE, khác màn quầy (donApp.js:546-547 dsQuay) và nút Xong
   (donApp.js:573-575) dùng INNER JOIN + DON_CON (donApp.js:55) → phiên 'da_thu' không có order_id sẽ chặn xoá MÃI mà quầy không thấy đơn để bấm Xong. Dùng lại
   DON_CON + JOIN như dsQuay. — K4 (hai vị từ lệch nhau) — NHẸ.
6. server/utils/xoaTaiKhoan.js:181-186 — chép lại vị từ "điểm còn hạn" `(expires_at IS NULL OR expires_at > ?)` của BALANCE_SQL (diemKhach.js:10-14) thay vì
   xuất ra dùng chung; tương tự voucher huỷ theo status='available' (dòng 187) trong khi xem trước đếm theo xetVoucherConDung (kh/index.js:385) → so_voucher
   nhật ký có thể khác số App đã báo khách. — "một quy tắc một hàm" — NHẸ.
7. orders.js:1055, orders.js:1679, packages.js:277 — tên khách con ghi vào ghi chú sổ ví của ví MẸ ("Trừ cho KH: <tên>", "(KH: <tên>)"); CHU_TU_DO chỉ
   thay SĐT, không thay tên → khách từng là con (đã gỡ khỏi ví gia đình) tự xoá thì tên còn. Bài thử không gieo tên vào cột chữ tự do. — K4 — NHẸ (riêng tư).
8. viec/XOA-TK-1/trang_thai.md:42-43 — số cũ "18 đạt · 62 hỏng", "86/86" chưa cập nhật; bằng chứng hiện là 19 · 61 và 91/91 (bang_chung_do.txt:8, :84). — K1 — NHẸ.
NGHI NGỜ:
- Đột biến VS-NGOAI-GIAO-DICH (dot_bien.py:48-49) có lẽ bị bắt vì kho đang khoá ghi (bài sập), không phải vì bài thử phát hiện ghi lẻ — không chứng minh "một giao dịch".
- Trang khôi phục chỉ có Khuyến mãi (pos_promotions) hoặc chỉ pos_kh_lan_thu bị chặn mãi bằng KHOI_PHUC_THIEU_KHACH sau lần xoá đầu tiên (backup.js:466-470,
  BANG_CO_KHACH) — K5 chặn hơi rộng; lời báo "bỏ các trang khách" — chủ quán có thể không nghĩ Khuyến mãi là trang khách.
- `than` của phiên thanh toán: chỉ 4 đường JSON bị thay + REPLACE theo SĐT; chưa đọc hết hình thân đơn (giuCho.js:120 thanDon) để biết còn trường tên / ghi chú cá nhân.
- Ghi chú tay có SĐT viết khác dạng ("0901 234 567", "+84…") không bị REPLACE.
- Đường mã (kh/index.js:402) dùng mã xong TRƯỚC khi vào giao dịch; giao dịch sau trả CON_DON_DANG_LAM (đua) → khách mất mã, xin lại. Ảnh hưởng nhỏ.
- `goi_tra_truoc_con[].ten` có thể null khi gói đã bị xoá (LEFT JOIN, xoaTaiKhoan.js:92-93).
Đã soát, không thấy lỗi: khách A không xoá được B (khách từ token kh/index.js:395-404, X20); số tham số khớp `?` câu xoá (xoaTaiKhoan.js:207-210: 3+2+2+6) và
  câu đọc lại (:212); cột NOT NULL đặt '' (pos_ngay_sinh_sua.moi, pos_giao_*); json_replace có json_valid chắn; token không sống lại (phien_so tăng, khôi phục
  đặt ≥ số lúc xoá + 1); hai lần bấm: chặn trong câu ghi, X21; 'xoa_tai_khoan' không lọt Thực thu / két / total_spent (doiSoat.js:136, :194; donThu.js:87
  chỉ lọc type='topup'), I18 không tính loại mới; công tắc chỉ chủ quán settings.js:137-140; khôi phục chỉ owner backup.js:442; dist khớp src (index.html trỏ
  assets/index-Bh2dTmDR.js + index-DdTbX90m.css, cả hai trong git).
NGHIỆM THU: 14/15 mục có bằng chứng. Đủ: A1 (X1a-h), A2 (X2-X5), A3 (X6, X7), A4 (hợp đồng v27, thu_HOPDONG 130/130, BAO_APPKH.md), B1 (X8a-c, X8d, X9, X10,
  X10b, X27), B2 (X11a-f — lỗ ở lỗi 1, 7), B3 (X13a-g), B4 (X14a-g), B5 (X15, X25, X16-X17b), B6 (X18a-c), C1 (X22a-c, X23), D1 (bang_chung_do.txt), D2 (X24,
  X18c, npm test), D3 (41/41). Thiếu: D4 — chưa có kết quả `node tu_chay/cong.js chay`, /soat-bao-mat, các bước thử tay.
CHƯA SOÁT ĐƯỢC: production có thật `_sao_luu_030_pos_giao_chuyen` / `_sao_luu_039_pos_giao_bao_phi` không (máy không đọc Turso); dữ liệu khách ở SX và kho App KH
  (phiên, máy nhận thông báo — THONG-BAO-1); không chạy bài thử / đột biến — số dựa vào bang_chung_do.txt; hình đầy đủ `than` phiên và nội dung thật cột chữ tự do.
BÀI HỌC:
- KHOÁ: bài thử quét toàn CSDL phải gieo bản `_sao_luu_<NNN>_<bảng>` cho MỌI bảng themCot / bước dữ liệu từng chép mà có cột cá nhân — danh sách bằng grep
  `themCot('` trong nang_cap, không chọn tay.
- KHOÁ: hàm ẩn danh từ chối khoá SĐT rỗng (`if (!p) return`), có đột biến bỏ dòng này.
- NGUYÊN TẮC: câu "mọi đường X đi qua hàm Y" phải kể cả đường theo id (route `/:id`, duyệt đăng ký), không chỉ đường theo SĐT (K4).
- NGUYÊN TẮC: vị từ "đang làm" / "điểm còn hạn" dùng lại hằng / hàm có sẵn (DON_CON, BALANCE_SQL), không viết lại câu SQL.
```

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

### Vòng sửa 1 (theo soát lần 2)
| Lỗi soát | Xử lý | Ca thử | Đột biến |
|---|---|---|---|
| 1 bản _sao_luu_ của câu riêng | `xoaTrang`: chọn id trên bảng thật, xoá trắng đúng id ở bảng thật + mọi bản chép; mã đăng nhập / lượt thử: bản chép đổi SĐT. Bài thử nay chép MỌI bảng sang `_sao_luu_098_*` (không chọn tay) | X11b | BV-SAO-LUU-RIENG |
| 2 trang Khách hàng thiếu dòng | `thieuTrangKhach(bang, idsKhach)`: chặn khi khách đã xoá có id ≤ id lớn nhất của trang mà trang thiếu dòng; lời báo nêu tên trang. Lần sửa đầu chặn MỌI id thiếu → X16a đỏ (khách tạo sau ngày chụp cũng bị chặn — K5) → siết theo id | X17c · X17d · X16e/X16a | BV-THIEU-DONG · VS-THIEU-DONG-MOI |
| 3 SĐT rỗng | `if (!p) return` sau câu đổi dòng khách theo id | X17e | BV-SDT-RONG |
| 5 vị từ đơn App lệch màn quầy | JOIN pos_orders + `o.status NOT IN ('cancelled','refunded')` như dsQuay | X8b2 | VS-APP-LEFT-JOIN |
| 4, 6, 7 | ngoài Phạm vi / file Cấm → Phát hiện (dưới) | — | — |
| 8 số cũ trong trang_thai | sửa câu, trỏ về mục này | — | — |

Nghi ngờ của soát: VS-NGOAI-GIAO-DICH bị bắt bằng 409 KHO_BAN — đúng là ghi ngoài giao dịch đụng khoá ghi của giao dịch đang mở (libsql file), đó chính là dấu hiệu "không cùng
giao dịch"; trên Turso thật hành vi khoá có thể khác → ghi CHƯA KIỂM. Trang Khuyến mãi bị chặn khi thiếu khách: lời báo nay nêu đúng tên trang. Mã App dùng trước giao dịch
(đua với đơn mới) → khách xin mã lại — chấp nhận, ghi CHƯA KIỂM. `goi_tra_truoc_con[].ten` null khi gói bị xoá khỏi danh mục — giữ (dữ liệu thật), App hiện "Gói".

## Phát hiện (ngoài Phạm vi — không sửa)
- `server/routes/customers.js` PUT /:id và POST /:id/children (theo id) vẫn sửa / gắn con vào dòng `XOA-<id>`; duyệt đăng ký con có parent_phone = K cũng nối vào K.
  Tiền không chảy (orders.js chuẩn hoá parent → `XOA5`). Đề xuất việc sau: các đường theo id từ chối dòng có phone `XOA-%` (400 `KHACH_DA_XOA`).
- ~~`diemKhach.js` BALANCE_SQL không xuất~~ — SAI (soát lần 3 lỗi 2: diemKhach.js:85 CÓ xuất). Vòng sửa 2: `diem_bo` đọc bằng BALANCE_SQL. Câu nhóm theo hạn
  (INSERT … GROUP BY expires_at) vẫn chép vế "còn hạn" (không dùng lại được câu tổng). `donApp.js` DON_CON đúng là không xuất (donApp.js:579-580, file Cấm) →
  chép dạng JOIN của dsQuay. Đề xuất việc sau: xuất DON_CON.
- Voucher huỷ theo `status = 'available'`; xem trước đếm theo xetVoucherConDung → `so_voucher` nhật ký có thể lệch số App báo (mã tắt / hết hạn vẫn 'available').
- Tên khách con trong ghi chú sổ ví của ví MẸ ("Trừ cho KH: <tên>" — orders.js:1055, :1679, packages.js:277) không bị thay (chỉ thay SĐT) — chỉ còn khi khách
  từng là con rồi được gỡ khỏi gia đình. Đề xuất: ghi chú sổ mẹ ghi id khách thay vì tên.
- Danh sách khách ở quầy (docKhach) hiện dòng "Khách đã xoá #id" (bấm vào: phone `XOA-…` bị normalizePhone thành `XOA5` → không mở được chi tiết).

### Vòng sửa 1 — kiểm
- `thu_XOATK1.js` HEAD: 96 đạt · 0 hỏng; gốc 9da1a55 vẫn 19 đạt · 61 hỏng (`bang_chung_do.txt`, SỐ CA 96).
- Đột biến lần đủ: ĐỐI CHỨNG xanh 96/96 · 43/46 BẮT + 3 HỎNG (BV-GIAO-NHAN, BV-MA-DANG-NHAP, BV-THIEU-KHACH — neo cũ lạc sau khi gom câu riêng thành `xoaTrang`,
  khuôn K4 TU-CHAY-5) → sửa neo, chạy riêng 3 cái: 3/3 BẮT ⇒ **46/46**.

### Soát độc lập lần 3 (sau vòng sửa 1) — chép NGUYÊN báo cáo
```
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
1. server/utils/xoaTaiKhoan.js:229-238 (chú thích :231, logic :236-237) + :246-248 — lỗi 2 mới sửa một phần. Phép chặn mới chỉ chặn khi id ≤ id lớn nhất của
   trang Khách hàng; khách id lớn hơn bỏ qua với lý do "file không có dòng khách / đăng ký của họ". Lý do đó SAI: đăng ký chờ duyệt có trước khi tạo khách
   (pos_registrations thêm ở registrations.js:126, khách tạo về sau); mã đăng nhập App có trước khách (maKhach.js:209 gọi taoKhach SAU khi đã có dòng mã trong
   pos_kh_ma_dang_nhap); cả ba trang Đăng ký mới, Mã đăng nhập App KH, Lần thử App KH đều khôi phục được (backup.js:61-62, :68). File chụp lúc SĐT mới chỉ là
   đăng ký chờ duyệt / mới xin mã: trang Khách hàng thay cả bảng nên không có dòng khách đó → kh null → chayLaiAnDanh bỏ qua (:248) → SĐT, tên thật còn trong
   pos_registrations / pos_kh_ma_dang_nhap / pos_kh_lan_thu, không bị chặn, không ca thử. X16a chỉ dùng dkTruoc. Vòng sửa 1 (trang_thai.md:141) báo lỗi 2 đã
   xử lý, không ghi CHƯA KIỂM / Câu hỏi. Giằng co với K5 của X16a → cần chủ quán chọn: chặn (X16a bị chặn), hay chấp nhận + Phát hiện. — K1 + K4 + K3 — NHẸ.
2. viec/XOA-TK-1/trang_thai.md:154 — "diemKhach.js BALANCE_SQL không xuất" SAI: server/utils/diemKhach.js:85 có xuất BALANCE_SQL (cả ở gốc 9da1a55),
   loyalty.js:25, :94 đang dùng → phần điểm của lỗi 6 KHÔNG ngoài Phạm vi; xoaTaiKhoan.js:183-184 nên gọi tx.queryOne(BALANCE_SQL, [k, now]). Voucher cũng
   sửa được trong xoaTaiKhoan.js: voucherCode.js:130 xuất xetVoucherConDung. Riêng DON_CON đúng là không xuất (donApp.js:579-580, file Cấm). — K1 + "một quy
   tắc một hàm" — NHẸ.
3. viec/XOA-TK-1/dot_bien.py:76 — BV-SAO-LUU-RIENG chỉ đưa lỗi cũ trở lại cho xoaTrang; nhánh bản chép mã đăng nhập / lượt thử (xoaTaiKhoan.js:167-169,
   `UPDATE ${ten} SET sdt = ?`) không có đột biến. Luật K3 TACH-GL. — K3 — NHẸ.
4. server/utils/xoaTaiKhoan.js:146 — `if (!p) return` chỉ chặn '' và null; phone ' ', '0', chuỗi ngắn vẫn lọt (khuôn SO-LUONG-1) → cauChu REPLACE(' ' / '0'
   → XOA-<id>) trên mọi ô ghi chú của bảng vừa khôi phục, cauAnh khớp nhầm. Chặn theo dạng SĐT hợp lệ + ca thử. — K4 — NHẸ.
5. server/routes/backup.js:469 + xoaTaiKhoan.js:236 — dòng Khách hàng có ô id trống → Number(null) = NaN → Math.max(0, …) = NaN → `id <= NaN` luôn sai: phép
   chặn tắt im lặng cả file. Lọc Number.isInteger trước khi lấy lớn nhất. — K7 — NHẸ.
NGHI NGỜ:
- Chặn oan (K5): quầy xoá đăng ký 'pending' của khách đã tự xoá (registrations.js:213-227; CAU_XOA_KHACH_TRANG xoá hẳn dòng pos_customers 'XOA-<id>' khi không còn
  dấu vết) → mọi file sao lưu chụp sau đó thiếu dòng id ≤ lớn nhất → thieuTrangKhach chặn MÃI mọi khôi phục có trang khách, dù file không chứa SĐT thật nào.
- Đơn App có giao: nhanDon chỉ đưa tien_trinh_quay lên 'dang_lam' (giaoHang.js:576); lên 'xong' chỉ khi quầy bấm Xong (DonApp.jsx:102-103), không tự xong khi giao
  xong → quán không bấm Xong cho đơn giao thì khách bị CON_DON_DANG_LAM mãi. Vị từ khớp dsQuay nên quầy vẫn thấy đơn; cần hỏi thói quen ở quầy.
- Math.max(0, ...idsKhach) (xoaTaiKhoan.js:236) dàn cả Set thành đối số — trang Khách hàng ~>100 nghìn dòng có thể RangeError → 500.
- Lỗi 7 (tên con trong ghi chú sổ ví mẹ) "ngoài Phạm vi" vì chỗ GHI ở orders.js (Cấm); nhưng thay tên lúc xoá làm được trong xoaTaiKhoan.js — là quyết định thiết
  kế (rủi ro REPLACE tên trùng), không phải ngoài Phạm vi.
- `IN (...)` của xoaTrang (xoaTaiKhoan.js:158): id TEXT ở pos_man_khach_quay gắn tham số đúng kiểu; rỗng đã chặn bằng `ids.length ?`; rất dài chạm giới hạn biến
  SQLite / Turso (32766), khó xảy ra với một khách.
- Bản chép `_sao_luu_` chỉ xoá trắng id còn ở bảng thật; dòng đã xoá khỏi bảng thật mà còn trong bản chép thì không.
Đã soát, không thấy lỗi: lỗi 3 cũ ('' / null, X17e), lỗi 5 cũ (vị từ đơn App trùng dsQuay: donApp.js:546-547 vs xoaTaiKhoan.js:73-74), lỗi 8 cũ (trang_thai.md:42-44)
  sửa đúng; lỗi 4 cũ (customers.js ngoài Phạm vi) đúng; đột biến BV-THIEU-DONG / VS-THIEU-DONG-MOI / BV-SDT-RONG / VS-APP-LEFT-JOIN đưa đúng lỗi cũ trở lại; vòng
  sửa không chạm boGiaTri; khôi phục chỉ owner (backup.js:442), pos_xoa_tai_khoan trong BANG_KHONG_KHOI_PHUC; vòng sửa không đụng client/src.
NGHIỆM THU: 14/15 · thiếu D4 (cổng, /soat-bao-mat, thử tay — việc bước sau). Riêng B5 còn lỗ ở lỗi 1, B2 còn lỗ ở lỗi 7 cũ (Phát hiện).
CHƯA SOÁT ĐƯỢC: không chạy bài thử / đột biến / --day-du (số lấy từ bang_chung_do.txt); không so băm dist; production có bản _sao_luu_ nào; App KH / SX.
BÀI HỌC:
- KHOÁ: phép chặn khôi phục dựa vào "id > lớn nhất = chưa có dữ liệu" phải có ca gieo dữ liệu CÓ TRƯỚC khi tạo khách (đăng ký chờ duyệt, mã đăng nhập).
- KHOÁ: mỗi nhánh vá theo lỗi người soát báo có một đột biến riêng, kể cả nhánh phụ (mã đăng nhập bản chép).
- NGUYÊN TẮC: trước khi ghi "X không xuất / file Cấm → Phát hiện", grep `module.exports` của file đó trong lượt này (K1).
- NGUYÊN TẮC: chặn SĐT rỗng theo dạng SĐT hợp lệ, không chỉ chuỗi rỗng (K4 SO-LUONG-1).
```

### Vòng sửa 2 (theo soát lần 3)
| Lỗi soát lần 3 | Xử lý | Ca thử | Đột biến |
|---|---|---|---|
| 1 đăng ký chờ duyệt / mã đăng nhập có TRƯỚC khi tạo khách | KHÔNG tự chọn — chú thích code sửa cho đúng (còn lỗ), ghi CHƯA KIỂM + `## Câu hỏi` Q10 | — | — |
| 2 BALANCE_SQL có xuất | `diem_bo` = BALANCE_SQL; câu Phát hiện sửa. Voucher: giữ "huỷ MỌI 'available'" (không để mã nào sống); nhật ký đếm số đã huỷ — có thể khác số App báo (Phát hiện) | X15 | VS-DIEM-BO-TU-CHEP |
| 3 nhánh bản chép mã đăng nhập không có đột biến | thêm | X11b | BV-SAO-LUU-MA |
| 4 chặn theo dạng SĐT hợp lệ | `isValidPhone` thay cho `!p` | X17e · X17f (' ') | BV-SDT-RONG · VS-SDT-KHONG-RONG |
| 5 id không đọc được → NaN (tiền đề "ô trống → NaN" của soát SAI: ô trống → null → 0) | lấy lớn nhất bằng `reduce` (không dàn Set — gỡ nghi ngờ RangeError); CHƯA đủ — sửa tiếp ở vòng 3 | X17h | (VS-MAX-NAN — bỏ ở vòng 3) |
| Nghi ngờ K5: dòng XOA-<id> bị quầy xoá hẳn → chặn mãi | chỉ xét khách đã xoá mà dòng còn trong bảng | X17g | VS-CON-DONG |
- `thu_XOATK1.js` HEAD 99/99; gốc 9da1a55 vẫn 19 đạt · 61 hỏng (ca mới trong mục B5 sập trên gốc).
- Đột biến lượt đủ sau vòng 2: 49/51 — 2 SỐNG là lỗ BÀI THỬ: VS-THIEU-DONG-MOI (các lần khôi phục X17d/X17g chạy TRƯỚC X16 đã xoá dòng khách tạo sau ngày
  chụp → vế "id > lớn nhất" không được thử) và VS-MAX-NAN (ô id TRỐNG đọc ra null → Number = 0, không NaN; NaN khi id là chữ HOẶC thiếu hẳn cột id — soát lần 4). Dời cụm X17c–X17g ra sau X16,
  X16e đòi dòng XOA-<id> còn trong bảng, X17h dùng id 'x' → chạy lại: ĐỐI CHỨNG 99/99 · **51/51 bị bắt** (một lượt đủ).

## Câu hỏi
- **Q10 (dữ liệu khách, khôi phục sao lưu — máy không tự chọn):** khôi phục một file sao lưu chụp ĐÚNG lúc một SĐT mới chỉ có "đăng ký chờ duyệt" hoặc vừa xin mã
  đăng nhập App (chưa thành khách) — mà sau đó người đó đăng ký, rồi tự xoá tài khoản — thì SĐT / tên trong trang "Đăng ký mới", "Mã đăng nhập App KH", "Lần thử
  App KH" của file đó sẽ quay lại, máy không nhận ra để ẩn danh lại (nhật ký xoá không lưu SĐT). Hai cách: **(a) đề xuất: chấp nhận + ghi Phát hiện** — ca rất hiếm
  (file phải chụp đúng vài phút giữa xin mã và đăng ký; mã / lượt thử là dữ liệu sống vài phút, thường không cần khôi phục); **(b) chặn**: có khách đã tự xoá thì
  mọi lần khôi phục có ba trang đó đều bị chặn (chủ quán phải bỏ ba trang đó khỏi file) — an toàn hơn nhưng khôi phục phiền hơn. Bạn chỉ cần trả lời "a" hoặc "b".
- Nghi ngờ của soát lần 3 về thói quen quầy (không phải lỗi code): đơn App GIAO tận nơi chỉ thành "xong" khi quầy bấm Xong trên màn Đơn App — quán không bấm thì khách
  có đơn giao cũ bị "Bạn còn đơn đang xử lý" mãi, không xoá được tài khoản. Quầy có luôn bấm Xong cho đơn giao không? (Nếu không: việc sau cho giao xong tự "xong".)

### Soát độc lập lần 4 (sau vòng sửa 2) — chép NGUYÊN báo cáo
```
KHÔNG ĐẠT (còn 1 lỗi NHẸ, không có lỗi NẶNG)
LỖI TÌM ĐƯỢC:
- server/utils/xoaTaiKhoan.js:239-240 + server/routes/backup.js:469 — lỗi 5 của soát lần 3 mới sửa một phần. Trang "Khách hàng" KHÔNG có cột `id` → mọi
  Number(d.id) = Number(undefined) = NaN → reduce bỏ qua NaN → lonNhat = 0 → vế `id <= lonNhat` luôn sai: phép chặn tắt im lặng. lapKeHoach vẫn nhận trang (cột =
  cột trang ∩ cột bảng, khoiPhuc.js:48-50); dòng chèn với id tự tăng MỚI (database.js:86 AUTOINCREMENT) → dòng SĐT thật của khách đã xoá sống lại dưới id mới;
  trang "Đăng ký mới" khôi phục cũng mang SĐT + tên thật; chayLaiAnDanh tra theo khach_id cũ, không thấy (kh null, xoaTaiKhoan.js:250-251) → bỏ qua. X17h chỉ thử
  id = 'x' — nhánh đó dù không chặn cũng hỏng khi chèn (INTEGER PRIMARY KEY gặp 'x' → datatype mismatch → 400 KHOI_PHUC_DONG_HONG) → bài canh một đường vốn không
  bao giờ khôi phục thành công; đường NaN khôi phục THÀNH CÔNG thật (thiếu cột id) không có ca thử. Câu trang_thai.md:222 "NaN chỉ khi id là chữ" sai (thiếu hẳn
  cột id cũng NaN); hàng :218 vẫn ghi tiền đề sai "id trống → NaN" (ô trống → null → Number(null) = 0). Đề xuất: đã có khách tự xoá mà trang Khách hàng có dòng id
  không phải số nguyên dương (kể cả thiếu cột id) → coi như thiếu, chặn KHOI_PHUC_THIEU_KHACH; ca "trang Khách hàng bỏ cột id + Đăng ký mới → 400" + đột biến.
  — K3 + K4 + K1 — NHẸ (riêng tư; chỉ chủ quán khôi phục được, file phải sửa tay; tiền không sống lại — ví / điểm / đơn vẫn gắn XOA-<id>, pos_wallets trong
  BANG_KHONG_KHOI_PHUC; token cũ không sống lại — khachAuth tra theo id cũ).
NGHI NGỜ:
- xoaTaiKhoan.js:240 vế `!bangKhoiPhuc.includes('pos_customers')` vẫn theo daXoa.length, không theo conDong — dù quầy xoá hẳn mọi dòng XOA-<id>, file có trang
  khách mà thiếu trang Khách hàng vẫn bị chặn mãi. Thiết kế Q5, lời báo nêu tên trang → không coi là lỗi; ghi lại vì X17g chỉ gỡ "chặn mãi" ở vế thiếu dòng.
- X17f, X17g, X17h chưa từng chạy riêng trên gốc 9da1a55 (mục B5 sập trên gốc); bằng chứng đỏ là đột biến (VS-SDT-KHONG-RONG, VS-CON-DONG, VS-MAX-NAN) — cùng khuôn
  các vòng trước, không coi là lỗi.
- X17g xoá dòng bằng db.run trực tiếp (thu_XOATK1.js:627), không qua đường quầy thật (registrations.js:224 CAU_XOA_KHACH_TRANG) — chưa chứng minh đường quầy thật xoá
  được dòng XOA-<id>.
ĐÃ SOÁT, KHÔNG THẤY LỖI: isValidPhone trong anDanh (xoaTaiKhoan.js:147) không chặn nhầm (K5) — khách App luôn SĐT chuẩn 0 + 9–10 số (maKhach.js:50-53, kh/matKhau.js:23,
  khachMoi.js:19); không đường nào đổi pos_customers.phone (grep SET phone chỉ ra xoaTaiKhoan; PUT /:id không có phone customers.js:403-413). BALANCE_SQL xuất ở
  diemKhach.js:85, dùng đúng [k, now], đọc cột points (xoaTaiKhoan.js:184); câu nhóm theo hạn còn chép vế "còn hạn" (:183) — đã Phát hiện. BV-SAO-LUU-MA đưa đúng lỗi
  cũ trở lại. conDong (xoaTaiKhoan.js:238) JOIN đúng; reduce hết RangeError. Số tham số khớp `?` (:211 3+2+6, :213 [id, p, id]). Tên bảng ghép SQL chỉ từ hằng /
  sqlite_master. Vòng 2 không đụng client/src (dist khớp, 54e4719f). Mọi file đổi trong Phạm vi (phieu.md:67-92); không đụng donApp.js, orders.js, BanHang. Đường tiền
  vòng 2 chỉ đổi cách đọc diem_bo. bang_chung_do.txt SỐ CA 99 / 130 khớp trang_thai.
NGHIỆM THU: 14/15 — đủ A1–A4, B1–B6, C1, D1–D3; thiếu D4 (/soat-bao-mat, cổng chạy, thử tay — bước sau). B5 còn lỗ ở lỗi trên + Q10 (chờ chủ quán).
CHƯA SOÁT ĐƯỢC: không chạy bài thử / đột biến / --day-du / so băm dist (số lấy từ hồ sơ); production có file sao lưu sửa tay / bản _sao_luu_ nào; SX, App KH;
  khoá ghi trên Turso thật.
BÀI HỌC:
- KHOÁ: phép chặn dựa vào id trong file phải có ca "thiếu hẳn cột id" — ca id chữ không đủ (dòng đó vốn hỏng khi chèn). Ca chặn phải là ca mà nếu KHÔNG chặn thì
  khôi phục THÀNH CÔNG.
- NGUYÊN TẮC: sửa lỗi người soát báo theo đúng chữ ("lọc Number.isInteger") vẫn phải hỏi: giá trị bị lọc là "an toàn bỏ qua" hay "không biết → phải chặn"? Với dữ
  liệu dùng để chặn, không biết thì phải chặn (K4 · K3).
```

### Vòng sửa 3 (theo soát lần 4 — vòng cuối được phép, LUAT §6.5)
- `thieuTrangKhach`: trang Khách hàng có id không phải số nguyên dương (thiếu cột id → NaN, chữ, ô trống → 0) = KHÔNG BIẾT → chặn (`idHong`). Ca X17i (bỏ hẳn cột id
  + Đăng ký mới → 400, không ghi gì — không chặn thì khôi phục THÀNH CÔNG). Đột biến BV-ID-HONG (thay VS-MAX-NAN: `reduce` không còn là chỗ chặn).
- `thu_XOATK1.js` HEAD 100/100; gốc 9da1a55 vẫn 19 đạt · 61 hỏng. Đột biến sau vòng 3 (lượt đủ): ĐỐI CHỨNG 100/100 · **51/51 bị bắt**.
- Nghi ngờ "X17g xoá bằng db.run, không qua đường quầy": cố ý — ca canh phép chặn khôi phục, không canh đường xoá đăng ký của quầy (registrations.js ngoài Phạm vi).

### Soát độc lập lần 5 (sau vòng sửa 3) — chép NGUYÊN báo cáo
```
KHÔNG ĐẠT (1 lỗi NHẸ mới, cùng khuôn với lỗi vòng 3 vừa sửa; không có lỗi NẶNG)
LỖI TÌM ĐƯỢC:
- server/utils/xoaTaiKhoan.js:234-235 so với :240-241 — `idHong` chỉ có tác dụng SAU dòng `if (!bangKhach.length) return null` (bangKhach bỏ riêng pos_customers ra).
  Vì vậy file CHỈ có trang "Khách hàng" mà thiếu hẳn cột id (hoặc ô id trống ở dòng của khách đã xoá) thì không bị chặn. Đường đi: khoiPhuc.js:47-53 lấy cột = cột
  trang ∩ cột bảng → chèn không có id → id tự tăng MỚI (database.js:86 AUTOINCREMENT, bảng đã xoá hết trước khi chèn). Sau đó chayLaiAnDanh (xoaTaiKhoan.js:250-252)
  tra theo khach_id cũ, không thấy dòng (kh null) nên bỏ qua. Kết quả: SĐT, tên, địa chỉ, ngày sinh thật của khách đã tự xoá quay lại trong pos_customers. Đúng lỗ
  soát lần 4 đã báo, chỉ khác đi qua nhánh "chỉ một trang Khách hàng". X17i (thu_XOATK1.js:625-629) luôn kèm trang "Đăng ký mới" nên không phủ nhánh này. X17d
  (:636-637) chỉ thử "thiếu dòng A", không thử "có dòng A nhưng không có id". Hướng sửa: xét idHong (có khách đã xoá + pos_customers nằm trong file) TRƯỚC khi return
  sớm; ca "chỉ trang Khách hàng, bỏ cột id → 400, không ghi gì"; đột biến dời idHong ra sau return phải bị bắt. — K4 + K3 — NHẸ (cùng thang soát lần 4).
- cong_cu/thu_XOATK1.js:619 — chú thích X17h "ô trống đọc ra null → 0, vô hại" sau vòng 3 thì sai: ô trống → 0 → idHong → CHẶN (xoaTaiKhoan.js:240 tự ghi "0" là
  hỏng). — K1 (chú thích là khẳng định, TU-CHAY-6) — NHẸ.
- server/utils/xoaTaiKhoan.js:229-232 (chú thích đầu hàm thieuTrangKhach) chưa nêu vế idHong; backup.js:474 báo "trang Khách hàng thiếu (hoặc thiếu khách đã tự xoá)"
  cho cả ca thiếu cột id → chủ quán được bảo "bỏ các trang đó" trong khi lỗi thật là cột id. — K1 / lời báo lệch hành vi — NHẸ.
- viec/XOA-TK-1/trang_thai.md:270-276 (mục Vòng sửa 3) chưa ghi kết quả đột biến sau vòng 3 (51/51 + đối chứng 100/100); số đột biến cuối trong hồ sơ vẫn của vòng 2
  (:223); báo cáo 7 mục chưa cập nhật số sau vòng 3. — K1 (cập nhật MỌI số sau mỗi vòng) — NHẸ.
NGHI NGỜ:
- xoaTaiKhoan.js:241 — idHong theo daXoa.length, không theo conDong: quầy đã xoá hẳn mọi dòng XOA-<id> mà file chỉnh tay có ô id trống vẫn bị chặn. Ít gặp, an toàn
  ("không biết thì chặn"). Không coi là lỗi.
- K5 của idHong: file máy xuất LUÔN có cột id số nguyên dương — readTablePaged SELECT * (backup.js:34-44), chỉ bỏ cột mat_khau_bam (backup.js:60); export-all lẫn
  export/:table đều qua docBang (:275, :387); pos_customers.id INTEGER PRIMARY KEY AUTOINCREMENT (database.js:86); XLSX ghi số, đọc lại ra số; dòng trống bị
  sheet_to_json bỏ qua (khoiPhuc.js:14) → không luồng hợp lệ nào bị chặn oan; chỉ file sửa tay (ô id trống / chữ / thiếu cột) bị chặn, đúng chủ ý.
NGHIỆM THU: 14/15 · thiếu D4 (cổng, /soat-bao-mat, thử tay — bước sau). Đủ A1–A4, B1–B6, C1, D1–D3. Riêng B5(b) còn lỗ ở lỗi 1 + Q10 (chờ chủ quán).
Đã soát, không thấy lỗi mới: đường tiền — boGiaTri (xoaTaiKhoan.js:174-198) không đổi ở vòng 3; ghiVi / LOAI_TINH_VAO_VI (wallets.js:252-253), Đối soát xoa_tk
  (doiSoat.js:170-179), điểm `type <> 'expire'` như cũ. Bảo mật — /da-xoa chỉ chủ quán (customers-v2.js:52-55), đặt trước /:phone (:173); isAdmin = role owner
  (AuthContext.jsx:75); công tắc chỉ chủ quán, chỉ 0/1 (settings.js:137-152); xác thực lại: soMatKhau giữ lượt trước bcrypt (matKhauKhach.js:41-48), xacMinhMa đếm lượt
  (maKhach.js:173-201); req.ip ghi đè IP thật ở cửa vào (index.js:59), cùng cách đăng nhập (kh/matKhau.js:25); khách từ token, không đọc thân (kh/index.js:395-406).
  SQL: tên bảng chỉ từ hằng / sqlite_master / PRAGMA; tham số khớp `?` (:211, :213). Vòng 3 chỉ đổi 2 dòng code + 1 ca + 1 đột biến; BV-ID-HONG (dot_bien.py:82) gỡ
  đúng vế idHong; X17i là ca nếu không chặn thì khôi phục thành công. P1: client/src chỉ đổi ở 54e4719f, commit đó có build dist. Mọi file đổi trong Phạm vi; không
  đụng donApp.js / orders.js / BanHang.
CHƯA SOÁT ĐƯỢC: không chạy bài thử / đột biến / --day-du / so băm dist (số lấy từ hồ sơ); lỗi 1 kết luận bằng đọc code, CHƯA chạy ca để thấy đỏ; production có file sao
  lưu sửa tay / bản _sao_luu_ nào; SX, App KH, Turso thật.
BÀI HỌC:
- KHOÁ: phép chặn thêm vào hàm có `return` sớm → ca thử phải đi qua NHÁNH return sớm đó (file chỉ có đúng trang bị loại khỏi danh sách xét); đột biến "dời phép chặn
  ra sau return" phải bị bắt.
- NGUYÊN TẮC: phép chặn gắn theo ĐỐI TƯỢNG mà nó bảo vệ (dòng khách đã xoá trong trang Khách hàng), không theo điều kiện có sẵn của hàm ("có trang khách khác"). Sửa xong
  một vị từ thì đọc lại mọi `return` phía trước nó (K4).
```

### Vòng sửa 4 — chat soát thay (LUAT §6.5: hết 3 vòng, lần soát cuối chỉ còn lỗi NHẸ → máy làm vòng 4, không gọi agent soát nữa)
| Lỗi soát lần 5 | Xử lý | Ca | Đột biến |
|---|---|---|---|
| 1 idHong sau return sớm | `thieuTrangKhach` xét idHong NGAY sau khi biết có khách đã xoá, TRƯỚC `if (!bangKhach.length) return null`; trả `{ bang, ly_do }` | X17j (chỉ trang Khách hàng, bỏ cột id → 400, không ghi gì) · X17i | BV-ID-HONG · VS-ID-HONG-SAU-RETURN |
| 2 chú thích X17h | sửa: ô trống → 0 → cũng là id hỏng → chặn | — | — |
| 3 chú thích hàm + lời báo | chú thích nêu đủ hai vế; lời báo riêng cho cột id ("Trang Khách hàng có dòng không đọc được mã khách…") | X17j (dò chữ "mã khách") | — |
| 4 số đột biến sau vòng 3 | đã ghi ở mục Vòng sửa 3 (51/51, đối chứng 100/100) | — | — |
- `thu_XOATK1.js` HEAD 101/101; gốc 9da1a55 vẫn 19 đạt · 61 hỏng.

SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật
Bước 2 (một agent độc lập, chỉ đọc, lời nhắc security-review nguyên văn + "Tiền lệ của kho này") — số lỗ hổng trước lọc: 0 · sau lọc: 0 (bước 3 không cần chạy).
Báo cáo chép NGUYÊN VĂN:
```
# Soát bảo mật XOA-TK-1 (diff `9da1a55..HEAD`, không tính client/dist)

**Không tìm thấy lỗ hổng nào đạt ngưỡng.**

## Đã kiểm gì (file + dòng đọc trong lượt này)
- Xác thực hai cửa mới: cả GET /toi/truoc-khi-xoa và POST /toi/xoa-tai-khoan nằm sau router.use(xacThucKhach) (server/routes/kh/index.js:216; hai route mới
  từ khoảng dòng 380). Khách lấy từ req.khach (hàng pos_customers theo id trong token — server/middleware/khachAuth.js); thân chỉ đọc xac_nhan, mat_khau, ma →
  khách A không xoá / xem trước được của khách B.
- Xác thực lại trước khi xoá (index.js:402): có mật khẩu → soMatKhau (server/utils/matKhauKhach.js:41-48, giữ lượt SĐT + IP trước bcrypt); chưa có → xacMinhMa
  (server/utils/maKhach.js:173-220: so hằng thời gian timingSafeEqual, trần lượt mỗi mã, trần sai mỗi giờ theo SĐT, chiếm dung_luc IS NULL — dùng một lần) →
  trộm token mà không có mật khẩu / OTP thì không xoá được tài khoản.
- Phiên sau khi xoá: câu xoá đổi pos_customers + tăng phien_so trong cùng câu, kèm điều kiện chặn (server/utils/xoaTaiKhoan.js:208-216) → token cũ 401 (khachAuth.js
  so pv với phien_so). Khôi phục file cũ đặt phien_so lớn hơn số lúc xoá (chayLaiAnDanh, xoaTaiKhoan.js:254-260) → token cũ không sống lại. Khoá XOA-<id> không
  đăng nhập được (đăng nhập chuẩn hoá + kiểm dạng SĐT).
- SQL injection: tên bảng / cột trong câu dựng động (cauAnh, cauChu, xoaTrang, PRAGMA table_info) chỉ từ hằng trong code hoặc sqlite_master; mọi giá trị qua `?`.
- Công tắc (server/routes/settings.js): chỉ chủ quán (role !== 'owner' → 403), chỉ '0' / '1'; PUT / là cửa ghi cài đặt chung duy nhất (grep router.put/post).
- GET /api/pos/v2/customers/da-xoa (server/routes/customers-v2.js): authenticate + chỉ chủ quán; chỉ trả id và số đã bỏ, không SĐT / tên.
- CORS: capacitor://localhost chỉ thêm vào /api/nd (server/nd/duong.js). /api/kh dùng Bearer, không cookie → không mở đường CSRF.
- Khôi phục sao lưu (server/routes/backup.js, server/utils/khoiPhuc.js): pos_xoa_tai_khoan trong BANG_KHONG_KHOI_PHUC; ẩn danh lại cùng giao dịch khôi phục;
  anDanh bỏ qua SĐT không hợp lệ (xoaTaiKhoan.js:147). File sửa tay chỉ định SĐT tuỳ ý — nhưng chỉ nhân viên đã đăng nhập (owner) khôi phục được, người đó vốn ghi đè
  được cả bảng khách; PR không cấp thêm quyền.
- Đăng ký lại SĐT cũ để nhận lại ưu đãi khách mới (claimed_phone… đổi sang XOA-<id>): chủ quán đã chấp nhận (phiếu B6, quyết định 16.11) → không tính là lỗi.
- Màn quầy (Customers.jsx, Settings.jsx, DoiSoat.jsx): không dangerouslySetInnerHTML.

## Không báo lại
Mục đã ghi trong viec/XOA-TK-1/trang_thai.md: bản chép _sao_luu_; đường theo id trong customers.js; lỗ khôi phục Q10; vị từ DON_CON; tên con trong ghi chú sổ ví mẹ.

## Chưa kiểm
- Không chạy bài thử (chỉ đọc code theo yêu cầu).
- Chưa đi hết mọi cột SĐT mà các bước themCot thêm vào bảng ngoài BANG_AN_DANH / CHU_TU_DO — chỉ liên quan dữ liệu riêng tư còn sót, không phải lỗ truy cập.
```
SOÁT BẢO MẬT: ĐẠT

## Bước 11.4 — cổng
- Lần 1 (HEAD e92808d1): ĐỎ — `✗ [A11] bài thử cong_cu/thu_HOPDONG_KH.js XANH trên code gốc` + 6 × `✗ [A16] … thiếu dòng "SỐ CA cong_cu/thu_{BAO1a,KHO2b,KHODONVI1,
  KHOGON2,KHOMON1,KHOTHE1}.js"`. A11: cổng chạy bài MỚI trên cây gốc 5b6a434^ (hợp đồng v26) → bản GỐC của bài chạy trên code mới đỏ (LUAT §6.9) → bài sửa thường →
  thêm ca "v27" đỏ trên gốc (124 đạt · 1 hỏng). A16: sáu bài của KHO-THE-1 đi vào qua commit ghép main d6d7521 nằm trong khoảng mốc → đo lại số ca trên HEAD (khớp
  viec/KHO-THE-1/bang_chung_do.txt), ghi dòng SỐ CA kèm nguồn.
- `npm test -- --day-du` sau đó: PASS 152 · FAIL 0 · CẢNH BÁO 1 (một lần đỏ `thu_gia_lap.js` "data/ không đổi" khi agent soát bảo mật chạy SONG SONG — chạy riêng
  179 đạt · 0 hỏng, chạy lại cả bộ khi không có gì chạy cùng: xanh; khuôn K3 "ca thời gian không chạy chung đợt nặng").
- Lần 2 (HEAD d981e5bf, cây sạch): `✓ CỔNG CHẠY ĐẠT` (hai dòng CẢNH BÁO A16: thu_HOPDONG_KH 125 ≠ 131, thu_XOATK1 80 ≠ 101 — bài sập / dừng sớm trên gốc, cổng
  ghi "bỏ qua").

## Nghiệm thu — đếm đủ (mỗi mục một dòng)
- A1 xem trước đúng số, đúng hàm: X1a–X1h (cong_cu/thu_XOATK1.js) · hợp đồng `GET /toi/truoc-khi-xoa` 9 trường (thu_HOPDONG_KH).
- A2 XOA + xác thực lại + giới hạn lượt: X2, X2b, X3a–X3d (mật khẩu, SĐT + IP), X4a–X4d (mã), X5a–X5c.
- A3 công tắc chỉ chủ quán, tắt → 404: X6a–X6c, X7a0, X7a–X7c.
- A4 hợp đồng v27 + BAO_APPKH: HOP_DONG_API_KH.md "Ghi chú v27", thu_HOPDONG_KH 131/131 (đỏ trên gốc: 3 hỏng / ca v27), viec/XOA-TK-1/BAO_APPKH.md.
- B1 chặn trong cùng giao dịch: X8a, X8a2, X8b, X8b2 (K5), X8c, X27, X8d (trong câu ghi), X8e (K5), X9, X10, X10b.
- B2 ẩn danh mọi bảng: X11a–X11f (quét TOÀN CSDL kể cả `_sao_luu_098_*` của MỌI bảng), X12 (tiền / điểm / giờ / mã đơn không đổi).
- B3 tiền / điểm / voucher / gói / thẻ: X13a–X13g, X28, X28b.
- B4 Đối soát: X14a–X14g (ngày, tháng, Thực thu, giữ hộ, ĐỎ / CẦN XEM không thêm, ngày cũ không đổi).
- B5 nhật ký + khôi phục: X15, X25a–b, X16a–e, X17, X17b–X17j. (Lỗ cố ý Q10 — chờ chủ quán.)
- B6 đăng ký lại = khách mới: X18a–c.
- C1 CORS: X22a–c, X23 (server/index.js thật, tiến trình con).
- D1 bài đỏ trên gốc: bang_chung_do.txt (thu_XOATK1 19 đạt · 61 hỏng; thu_HOPDONG_KH 3 hỏng / 1 hỏng trên gốc cổng); X19, X19b, X20, X21, X24, X26 có ở bài.
- D2 K5: X24, X24b, X24c, X8b2, X8e, X17d, X17g, X18c, X22c, X7a0; `npm test --day-du` PASS 152 (gồm TIEN-KHOA / DOI-SOAT / KH-* / MATKHAU-1 / KH-MUA-2 / GIAO-TOA-DO-1).
- D3 đột biến: viec/XOA-TK-1/dot_bien.py **52/52** bị bắt (lượt đủ cuối, đối chứng 101/101).
- D4 soát + cổng: /ra-soat (5 lần, vòng sửa 4 chat soát thay), /soat-bao-mat ĐẠT, `npm test --day-du` xanh, cổng ĐẠT. Thử tay: CHƯA (máy không có điện thoại / App
  iPhone) — 3 thao tác cho chủ quán ở báo cáo dưới.

## Bài học
1. **K3 · bài thử chọn tay bảng `_sao_luu_` → xanh oan** (soát lần 2 lỗi 1). KHOÁ (trong Phạm vi, đã làm): thu_XOATK1.js chép MỌI bảng sang `_sao_luu_098_*` rồi quét;
   đột biến BV-SAO-LUU-RIENG, BV-SAO-LUU-MA. Đề xuất KHUON_LOI (ngoài Phạm vi): K3 thêm "bài quét toàn CSDL gieo bản chép cho MỌI bảng, không chọn tay".
2. **K4 · phép chặn khôi phục sửa nửa vời qua 4 vòng** (id ≤ lớn nhất → K5 chặn oan; NaN; thiếu cột id; return sớm). NGUYÊN TẮC đề xuất (KHUON_LOI K4, ngoài Phạm
   vi): "phép chặn dựa vào dữ liệu không đọc được → KHÔNG BIẾT thì CHẶN; ca thử phải đi qua MỌI `return` sớm phía trước phép chặn; ca chặn phải là ca mà nếu KHÔNG chặn
   thì thao tác THÀNH CÔNG" (soát lần 4 + 5).
3. **K1 · khẳng định "không xuất" / "mọi đường" không grep** (BALANCE_SQL; "mọi đường quầy normalizePhone"). NGUYÊN TẮC đề xuất K1: "trước khi ghi 'X không xuất
   / file Cấm → Phát hiện', grep `module.exports`; câu 'mọi đường X' phải kể cả đường theo id".
4. **K3 · 5 + 2 đột biến SỐNG là lỗ bài thử** (tên con, gói lấy hết, quyền quản lý, file cũ số phiên, trang nhật ký; thứ tự ca khôi phục, ô trống ≠ NaN). BỎ — luật
   "đột biến có đối chứng" đã bắt đúng việc; không cần luật mới.
5. **Neo đột biến lạc sau khi gom câu** (3 HỎNG). BỎ — đã có K4 TU-CHAY-5, dot_bien.py báo HỎNG đúng.
6. **Người gác B-BIMAT-CHU 7 lần** (chạy bài thử có cụm khoá chưa commit; heredoc chứa tên mã lỗi `KH_TOKEN_…`). BỎ — luật skill đã nói "commit trước / dùng
   Edit"; máy làm theo.
7. **3 bài cũ đỏ do bước 044 giả định có `pos_settings`** + phép S1 khoá dạng vẽ Settings.jsx. BỎ — khoá có sẵn đã bắt, sửa mã mình không sửa bài.
8. **`npm test` đỏ oan khi chạy song song agent** (thu_gia_lap "data/ không đổi"). BỎ — đã có K3 "ca thời gian không chạy chung đợt nặng".

## Báo cáo 7 mục
```
VIỆC:        XOA-TK-1 — Khách tự xoá tài khoản trên App (Apple 5.1.1): xem trước → xác nhận lại → ẩn danh hoá mọi bảng; Đối soát dòng riêng
ĐÃ SỬA:      server/utils/xoaTaiKhoan.js (mới) — ẩn danh MỘT giao dịch (bảng ánh xạ + chữ tự do + câu riêng + bản _sao_luu_), chặn B1 trong câu ghi, bỏ ví / điểm /
               voucher / gói / thẻ bằng dòng sổ, nhật ký, chặn + chạy lại ẩn danh khi khôi phục
             server/nang_cap/044_xoa_tai_khoan.js (mới) — bảng pos_xoa_tai_khoan (không SĐT / tên, có phien_so) + công tắc '1'
             server/routes/kh/index.js — GET /toi/truoc-khi-xoa, POST /toi/xoa-tai-khoan · kh/loi.js — XAC_NHAN_SAI, CON_DON_DANG_LAM, TK_GIA_DINH
             server/routes/wallets.js — LOAI_TINH_VAO_VI + 'xoa_tai_khoan' (Q1) · packages.js — DK_GOI_CON_DUNG + ketThucGoi · membership.js — ghiDongThe (Q9)
             server/routes/settings.js — công tắc chỉ chủ quán, '0'/'1' (Q4) · backup.js + utils/khoiPhuc.js — chặn KHOI_PHUC_THIEU_KHACH, sauKhi (Q5), nhật ký
               không khôi phục · customers-v2.js — GET /da-xoa (chủ quán) · utils/doiSoat.js — tien.xoa_tk, điểm bỏ 'expire' · nd/duong.js — capacitor://localhost
             cong_cu/gia_lap/bat_bien.js — danh sách ví + I8 'expire' của XOA- · kiem_tra_truoc_khi_giao.js — 5 → 6 loại ví (Q1)
             client: Settings.jsx (công tắc), Customers.jsx (Khách đã xoá), DoiSoat.jsx (dòng mới), api.js; dist build lại · HOP_DONG_API_KH.md v27 (tạm)
BÀI THỬ:     cong_cu/thu_XOATK1.js chạy trên bản chưa vá (9da1a55) → ĐỎ 19 đạt · 61 hỏng (404 hai cửa, chưa bảng nhật ký, chưa ẩn danh, CORS); sau vá → XANH
             101/101. thu_HOPDONG_KH.js: gốc ĐỎ (3 hỏng; gốc cổng 1 hỏng ca v27) → 131/131. Đột biến 52/52 BẮT. npm test --day-du PASS 152 · FAIL 0. Cổng ĐẠT.
ĐÃ RÀ K4:    lược đồ thật (86 bảng, mọi cột SĐT / tên / địa chỉ) → 17 bảng ánh xạ + 18 bảng chữ tự do + 6 câu riêng + mọi `_sao_luu_*`; bài quét toàn CSDL = 0 chỗ còn
             SĐT / tên / địa chỉ / ngày sinh / email / QR cũ. Ngoài Phạm vi → Phát hiện: customers.js theo id, tên con trong ghi chú sổ mẹ, DON_CON không xuất.
CHƯA KIỂM:   - Q10 (chờ chủ quán): đăng ký chờ duyệt / mã đăng nhập App có TRƯỚC khi tạo khách nằm trong file sao lưu cũ → không ẩn danh lại được.
             - Turso thật: thời gian giao dịch xoá (~45 câu) và hành vi khoá ghi (bài chạy libsql file); khôi phục nhiều khách đã xoá có thể chậm.
             - Tên khách trong chữ tự do của NGƯỜI KHÁC (ghi chú sổ ví mẹ "KH: <tên>"); SĐT viết khác dạng trong ghi chú tay ("0901 234 567", "+84…"); sync_logs
               don_thu_chup cắt SĐT ngang hai ô.
             - Dữ liệu ở SX và kho App KH (phiên, máy nhận thông báo — THONG-BAO-1 nối lúc gộp).
             - Giao diện quầy (công tắc, danh sách Khách đã xoá, dòng Đối soát) không có bài thử vẽ — chỉ build + thử tay.
             - Thói quen quầy: đơn App GIAO chỉ "xong" khi bấm Xong (câu hỏi kèm).
             - Thử tay chủ quán: chưa làm. 1) Cài đặt › App khách hàng: thấy ô "Cho khách tự xoá tài khoản" đang tick. 2) Tạo khách thử trên App, nạp 10.000, xoá tài
               khoản trên App (gõ XOA + mật khẩu / mã) → Báo cáo › Đối soát hôm nay có "Số dư khách bỏ khi xoá tài khoản: 10.000đ"; Khách hàng › "Khách đã tự xoá
               tài khoản" có dòng mới. 3) Đăng ký lại cùng SĐT trên App → số dư 0, không thấy đơn cũ.
GIT:         d981e5bf XOA-TK-1: bang chung — do HOPDONG v27 tren goc cong, SO CA cac bai KHO-THE-1 ghep main
             08b5d43b XOA-TK-1: thu_HOPDONG_KH — ca v27 (do tren goc: hop dong v26 chua co hai cua)
BÀI HỌC:     KHOÁ 1 · NGUYÊN TẮC 2 · BỎ 5 — chi tiết ở ## Bài học
```

HEAD ĐÃ KIỂM: d981e5bf

## Chat POS bàn 47 — VÒNG GHÉP MAIN (06.12.2026 17:15) — máy làm, không phải chat
Việc đã ĐẠT từ 01.12 nhưng main đã đi thêm ~5 ngày (VI-QUA-1/2 quà chào mừng trong ví, QUA-TANG-1 gift card, DOI-DIEM-1 hoàn điểm quà `hoan_qua`, GIOI-THIEU-1 voucher giới thiệu,
HO-SO-2, GIAO-MA-1, KHO-DON-VI-2…). Chat thử ghép: xung đột ở 9 tệp, nhiều chỗ là LUẬT TIỀN (wallets.js LOAI_TINH_VAO_VI, doiSoat.js, bat_bien.js, backup.js, settings.js,
kh/index.js, kh/loi.js, HOP_DONG_API_KH.md, kiem_tra_truoc_khi_giao.js) → chat KHÔNG tự ghép (đường tiền + xoá dữ liệu khách). Máy làm:
1. `git merge origin/main` — giữ ĐỦ cả hai phía: LOAI_TINH_VAO_VI = 9 loại (… qua_chao_mung, qua_het_han, gift_card, xoa_tai_khoan) ở wallets.js + bat_bien.js + phép
   kiểm nhóm S (kiem_tra_truoc_khi_giao.js); backup.js giữ pos_xoa_tai_khoan + 3 bảng gift card + khối KHO-DON-VI-2 A3; settings.js giữ mọi cổng chủ quán; loi.js giữ cả mã cũ.
   doiSoat.js: DOI-SOAT-1 H2 khoá SỐ CÂU SQL của đối soát — gộp câu xoa_tk sao cho bài H2 vẫn xanh (hoặc sửa đúng dòng khoá như luật §6.7, ghi SỐ CA).
2. **K4 — xoá tài khoản với tiền / điểm MỚI** (đọc lại `utils/xoaTaiKhoan.js` trên main mới): quà chào mừng còn hạn (VI-QUA-1: nằm trong so_du_vi) · gift card đã mua chưa nhập
   (QUA-TANG-1: pos_gift_card — người mua xoá TK thì thẻ chưa nhập ra sao?) · voucher giới thiệu (GIOI-THIEU-1: mã giới thiệu của khách, người đã mời) · phiếu đổi quà / `hoan_qua`
   (DOI-DIEM-1) · hồ sơ HO-SO-2 (email, giới tính, thông tin hoá đơn — phải ẩn danh) · DANH-GIA-1 (lời mời / ghi chép đánh giá theo SĐT). Mỗi thứ: ẩn danh / bỏ / giữ theo
   đúng nguyên tắc đã chủ quán duyệt ở Q1–Q5 của việc này; chỗ nào nguyên tắc cũ KHÔNG trả lời được (vd gift card chưa nhập) → ghi `## Câu hỏi` + đề xuất, DỪNG.
   Thêm ca thử cho từng thứ (đỏ trên bản ghép chưa vá nếu có lỗ) + đột biến; Đối soát dòng "Số dư bỏ khi xoá" có tính phần quà chào mừng không — ghi rõ.
3. Hợp đồng: số phiên bản chat đánh lúc gộp (main hiện v36) — ghi tạm v37 trong nhánh. Build dist, `npm test`, `--day-du`, `/ra-soat`, `/soat-bao-mat`, `cong.js chay` ĐẠT,
   HEAD ĐÃ KIỂM, báo cáo, push, DỪNG.
Hạn: tối nay CN 06 (App KH chờ để gộp KH-IOS-WEB-2; nộp Apple T3 08).


## Phiên làm tiếp (tiep) — 06.12.2026, vòng ghép main của chat bàn 47
- Bước 1: nhánh `viec/XOA-TK-1`, cây sạch; `git fetch origin viec/XOA-TK-1` → HEAD `8919279` = FETCH_HEAD `8919279` (bằng nhau, không kéo).
- `git log --oneline -3`:
  ```
  8919279 XOA-TK-1: chat ban 47 giao vong ghep main cho may (xung dot luat tien)
  c0976cc XOA-TK-1: cong DAT, nghiem thu, bai hoc, bao cao 7 muc, HEAD DA KIEM d981e5bf
  d981e5b XOA-TK-1: bang chung — do HOPDONG v27 tren goc cong, SO CA cac bai KHO-THE-1 ghep main
  ```
- Bước 1 của vòng ghép (`git merge origin/main`) KHÔNG làm được: người gác chặn ngay lệnh kéo main —
  `[GIT-KEO] người gác chặn: kéo nhánh chỉ đúng hai dạng: git fetch [-q] origin viec/<MÃ> và git pull --no-rebase --ff-only [-q] origin viec/<MÃ> … (merge, rebase vẫn cấm) · phải đúng: git fetch origin viec/XOA-TK-1 — nhận được: origin main`.
  Kho máy không có sẵn `origin/main` (`git branch -a` chỉ có `viec/XOA-TK-1`). CLAUDE.md §6 cũng ghi "không `git merge`". Máy không lách (không tải tệp main bằng
  đường khác), không đổi dòng code nào. Phần 2 (K4 tiền mới: quà chào mừng, gift card, voucher giới thiệu, `hoan_qua`, HO-SO-2, DANH-GIA-1) cần code của main mới
  → cũng chưa làm được.

## Câu hỏi
- **Q11 (vòng ghép main — máy bị người gác chặn, cần chủ quán / chat chọn cách):** chat bàn 47 giao máy `git merge origin/main`, nhưng người gác chỉ cho máy
  kéo đúng nhánh việc của mình, cấm merge (luật này đúng ý chủ quán: CLAUDE.md §6). Ba cách:
  **(a) đề xuất — chat ghép, máy rà:** chat ghép main vào `viec/XOA-TK-1` như các lần trước (d6d7521 bàn 44), giải xung đột theo ĐÚNG danh sách "giữ đủ cả hai phía"
  bàn 47 đã viết ở mục 1 (LOAI_TINH_VAO_VI 9 loại ở wallets.js + bat_bien.js + nhóm S; backup.js giữ pos_xoa_tai_khoan + 3 bảng gift card + khối KHO-DON-VI-2 A3;
  settings.js giữ mọi cổng; loi.js giữ cả mã cũ; hợp đồng ghi v37 tạm). Chỗ chat không chắc (doiSoat.js số câu SQL H2) cứ để bên nào cũng được — máy sửa sau.
  Push nhánh, rồi chạy lại `/lam-viec XOA-TK-1 tiep`: máy rà TỪNG khối xung đột (`git show --remerge-diff <commit ghép>`), sửa chỗ sai, làm phần 2 (K4 tiền mới
  + ca thử + đột biến), build dist, `npm test --day-du`, `/ra-soat`, `/soat-bao-mat`, cổng. Như vậy chat không phải tự quyết chỗ tiền — máy kiểm bằng bài thử.
  **(b)** chủ quán mở ngoại lệ người gác cho phiên này (cho `git fetch origin main` + `git merge`) — đụng bộ khung đang đóng băng (LUAT §7), nên không đề xuất.
  **(c)** không ghép; gộp XOA-TK-1 sau khai trương — trễ hạn Apple (T3 08), không đề xuất.
  Bạn chỉ cần trả lời "a" (và nhờ chat ghép), hoặc chọn cách khác.

**Q11 — ĐÃ TRẢ LỜI:** chủ quán / chat bàn 47 chọn (a) — chat ghép main ed47b492 (commit 07db21c7), máy gỡ xung đột + làm phần 2.

## Phiên làm tiếp (tiep) — 06.12.2026 tối, sau Q11 = a
- Bước 1: `git pull --ff-only origin viec/XOA-TK-1` → bde39174 → 07db21c7 (commit ghép của chat). `git log --oneline -3`:
  ```
  07db21c7 Ghep main ed47b492 vao viec/XOA-TK-1 — con xung dot, may go (chat ban 47)
  bde39174 XOA-TK-1: vong ghep main — nguoi gac chan fetch/merge main, ghi Cau hoi Q11, dung
  89192792 XOA-TK-1: chat ban 47 giao vong ghep main cho may (xung dot luat tien)
  ```
  Kho nông (shallow) làm `npm test` đỏ → `git fetch -q --unshallow origin viec/XOA-TK-1`.

### Phần 1 — gỡ xung đột (commit 4ac3e2aa), giữ ĐỦ hai phía
- `wallets.js` + `cong_cu/gia_lap/bat_bien.js`: LOAI_TINH_VAO_VI = 9 loại (topup, purchase, refund, adjust, compensation, qua_chao_mung, qua_het_han, gift_card,
  xoa_tai_khoan); nhóm S `kiem_tra_truoc_khi_giao.js` mong đúng 9 loại (sửa danh sách trắng đúng dòng — LUAT §6.7). bat_bien khối 2: giữ phép hoan_qua của main + câu
  `la` loại `earn, redeem, hoan_qua` + bỏ dòng expire của khách XOA-.
- `backup.js`: BANG_KHONG_KHOI_PHUC giữ pos_xoa_tai_khoan + pos_goi_nap + 3 bảng gift card; khối `thieuTrangKhach` (XOA) đứng trước khối KHO-DON-VI-2 A3.
- `settings.js`: giữ mọi cổng chỉ-chủ-quán (KHOA_XOA_TK, HO-SO-2, DANH-GIA-1, VI-QUA-1, GIOI-THIEU-1); phép 0/1 gồm KHOA_HOA_DON_HIEN + KHOA_XOA_TK; bỏ TIENG_CHUONG cũ
  (thu_AMTHANH1 H3 đỏ vì nó).
- `kh/loi.js`, `kh/index.js`: giữ cả hai (xoaTK + hoSoKhach; cửa xoá + cửa đánh giá).
- `doiSoat.js`: DOI-SOAT-1 H2 khoá SỐ CÂU SQL → bỏ câu `xoa` riêng, gộp 5 câu con xoa_* vào câu voucher (`vc`), tham số 10 cặp [tu, den]; trả thêm `gift_card` của main.
  H2 xanh, không đụng dòng khoá.
- Bước nâng cấp **044 → 046**: main đã có 044_am_thanh (số bước là khoá chính pos_nang_cap — trùng số bị BỎ QUA im lặng). Đổi tên tệp + chú thích ở Settings.jsx,
  backup.js, xoaTaiKhoan.js.
- Hợp đồng: PHIEN_BAN **37** (tạm, sau v36 GIOI-THIEU-1), mọi "Ghi chú v27" của XOA → v37; `thu_HOPDONG_KH.js` ca v27 → v37. client/dist build lại.
- Sau ghép đỏ: thu_AMTHANH1 H3 (TIENG_CHUONG), thu_GIAOLOI1 M3 (dist cũ), thu_HOPDONG_KH (v27) — đã sửa hết.

### Phần 2 — K4 tiền / dữ liệu MỚI của main khi xoá tài khoản (commit 3623ff62; bài B7 9b5c9e26 · 5f008a44 · 5bbd8391)
Bài viết TRƯỚC, chạy trên bản ghép CHƯA vá (4ac3e2aa) → **102 đạt · 9 hỏng** (X29a, c, d, e, f, g, h, i, j); sau vá → **111 / 111** (bang_chung_do.txt).
| Thứ mới của main | Xử lý (nguyên tắc Q1–Q5: tiền / điểm MẤT, dữ liệu cá nhân ẩn danh) | Ca | Đột biến |
|---|---|---|---|
| Quà chào mừng còn hạn (VI-QUA-1, ngăn `qua` của ví) | MẤT cùng số dư: dòng `xoa_tai_khoan` mang đủ 3 ngăn (thuong, qua ghi rõ — ghiVi tự chia thì khoản trừ khác 'purchase' không lấy vào quà → ngăn quà KẸT, lỗi thật) | X29c, X29f | VS-DONG-XOA-TU-CHIA, VS-DONG-XOA-THIEU-QUA, VS-VI-UPDATE-THANG |
| Quà đã hết hạn, sổ chưa chốt | `chotQuaHetHan` TRƯỚC khi đọc số dư (đọc trước → trừ cả phần đã hết hạn → ví ÂM −20.000, lỗi thật) | X29d | BV-CHOT-QUA |
| Xem trước xoá | `qua_chao_mung` = quaCuaKhach (như /toi), đọc SAU soDuVi (chốt trước); trước đây null cứng | X29a | BV-XEM-TRUOC-QUA |
| Phiếu quà hiện vật chưa nhận (DOI-DIEM-1) | MẤT như voucher → `huy`, quà về kho (con + 1), đếm vào so_voucher; phiếu đã nhận / đã hoàn điểm GIỮ (không trả kho lần hai). Phiếu quá hạn chưa hoàn KHÔNG còn hoàn điểm vào tài khoản đã xoá (lỗi thật: doiQua.js hoàn khi đọc) | X29e, X29h | BV-PHIEU-HUY, BV-QUA-VE-KHO, VS-PHIEU-DA-NHAN, VS-PHIEU-DA-HOAN, BV-AN-DANH-DOI-QUA |
| Phiếu loại voucher của đổi điểm | đi theo voucher (pos_voucher_grants → `huy` có sẵn); vế `loai = 'hien_vat'` là thừa (phiếu voucher có trang_thai NULL — doiQua.js:150) → không đột biến riêng | — | — |
| `hoan_qua` (dòng điểm) | ẩn danh cùng pos_point_transactions (đã có); bất biến B5 bat_bien giữ | X29j | (BV có sẵn VS-SOT-BANG-DIEM) |
| Giới thiệu (GIOI-THIEU-1) | pos_gioi_thieu `duoc_moi` + `nguoi_moi` → XOA-id; `ma_gioi_thieu` xoá trắng (mã cũ không mời được nữa). **Hệ quả cần chủ quán quyết → Q13** | X29i, X29j | BV-AN-DANH-GIOI-THIEU, VS-GIOI-THIEU-MOT-COT, BV-COT-HO-SO |
| Gift card (QUA-TANG-1) | `mua_sdt` + `nhap_sdt` → XOA-id, `huy_ly_do` (chữ tự do) thay SĐT; TRẠNG THÁI thẻ KHÔNG đổi — **chờ Q12** | X29i, X29j | BV-AN-DANH-GIFT, VS-GIFT-MOT-COT, BV-CHU-TU-DO-GIFT |
| HO-SO-2 | `gioi_tinh` xoá trắng; pos_khach_hoa_don (mã số thuế, địa chỉ, email hoá đơn) XOÁ ở bảng thật, bản chép đổi SĐT | X29i, X29j | BV-COT-HO-SO, BV-HOA-DON |
| DANH-GIA-1 | pos_danh_gia_moi chỉ có `khach_id` + `don_id` + giờ (063_danh_gia.js:9–16) — không SĐT / tên → GIỮ (khách_id trỏ hồ sơ đã ẩn danh) | X29j quét | — |
| VI-QUA-1 dấu "đã nhận quà" | pos_qua_da_nhan = HMAC SĐT (061_qua_chao_mung.js:5) — GIỮ, đúng ý VI-QUA-1 "kể cả xoá rồi đăng ký lại" | — | — |

**Đối soát "Số dư khách bỏ khi xoá" CÓ tính phần quà chào mừng còn hạn** (và thưởng nạp): = −Σ dòng sổ `xoa_tai_khoan`, dòng này mang đủ 3 ngăn. Quà đã hết hạn
KHÔNG vào dòng này (đã thành dòng `qua_het_han` trước đó). X29g khoá: tăng đúng 90.000 = 80.000 của Q (40.000 tiền nạp + 10.000 thưởng + 30.000 quà còn hạn)
+ 10.000 của QH (quà 20.000 đã hết hạn KHÔNG tính); số dòng ĐỎ không tăng. Sổ giữ hộ giảm đúng từng ngăn (X29f).

**Lỗi NHẸ soát lần 4 (xoaTaiKhoan.js cột id NaN)** — đã vá từ vòng sửa 3–4 (01.12): `idHong` trong `thieuTrangKhach`, ca X17i / X17j, đột biến BV-ID-HONG /
VS-ID-HONG-SAU-RETURN — vẫn BẮT ở lần chạy dưới.

### Đột biến — sửa neo + phần 2 (dot_bien.py 45045a93; cổng A17 / A18)
Sau ghép, 6 neo LẠC vì chữ đổi (K4 TU-CHAY-5): BV-MA-DANG-NHAP, BV-SAO-LUU-MA (vòng lặp nay dùng `${sdt}`), VS-VI-UPDATE-THANG (dòng ghiVi thêm thuong/qua), BV-LOAI-VI
(danh sách 9 loại), BV-CONG-TAC-01 (phép 0/1 thêm KHOA_HOA_DON_HIEN), BV-DONG-DOI-SOAT (`AS xoa_so_du`) → sửa neo, giữ nguyên ý. Thêm 16 đột biến B7.
`python3 viec/XOA-TK-1/dot_bien.py` (68 tên, máy rảnh): ĐỐI CHỨNG xanh 111 đạt · 0 hỏng → **ĐỘT BIẾN XOA-TK-1: 68/68 bị bắt** (52 cũ vẫn BẮT sau
ghép + 16 mới: BV-CHOT-QUA X29d · VS-DONG-XOA-TU-CHIA X29c · VS-DONG-XOA-THIEU-QUA X29c · BV-PHIEU-HUY X29e · BV-QUA-VE-KHO X29h · VS-PHIEU-DA-NHAN X29h ·
VS-PHIEU-DA-HOAN X29h · BV-AN-DANH-DOI-QUA X29h · BV-AN-DANH-GIOI-THIEU X29i · VS-GIOI-THIEU-MOT-COT X29i · BV-AN-DANH-GIFT X29i · VS-GIFT-MOT-COT X29i ·
BV-CHU-TU-DO-GIFT X29j · BV-COT-HO-SO X29i · BV-HOA-DON X29i · BV-XEM-TRUOC-QUA X29a).

### Chưa làm (chờ trả lời Q12 / Q13 — chat bàn 47: "chỗ nào nguyên tắc cũ KHÔNG trả lời được → ## Câu hỏi + đề xuất, DỪNG")
`/ra-soat`, `/soat-bao-mat`, `node tu_chay/cong.js chay`, HEAD ĐÃ KIỂM, báo cáo 7 mục. Đã chạy: `npm test` PASS 178 · FAIL 0 · CẢNH BÁO 1 (trước commit 3623ff62) · `--day-du` PASS 182 · FAIL 0 · CẢNH BÁO 1 (HEAD 45045a93, dist khớp src).

## Câu hỏi
- **Q12 — gift card người mua đã xoá tài khoản mà thẻ CHƯA ai nhập (QUA-TANG-1).** Thẻ là MÃ IN TRÊN GIẤY, ai cầm mã cũng nhập được (thường mua để tặng người
  khác). Hiện máy chỉ đổi SĐT người mua / người nhập sang "đã xoá", thẻ VẪN DÙNG ĐƯỢC.
  **(a) đề xuất — giữ thẻ dùng được:** tiền thẻ khách đã trả cho món quà tặng người khác; huỷ thì người được tặng cầm thẻ chết. Khách muốn lấy lại thì tự nhập trước
  khi xoá. Màn xem trước KHÔNG cần báo thêm. **(b)** huỷ thẻ chưa nhập khi người mua xoá (như voucher) — người được tặng mất quà.
  Phát hiện kèm (không sửa): trần "thẻ khuyến mãi / tháng" đếm theo `mua_sdt` (giftCard.js:102) → xoá rồi đăng ký lại thì trần về 0. Ca hiếm, giống Q10.
- **Q13 — giới thiệu bạn (GIOI-THIEU-1) sau khi xoá tài khoản — cần thêm `server/utils/gioiThieu.js` vào Phạm vi.**
  (1) **Ẩn danh mở lỗ "mời lại chính mình":** khách được mời → nhận voucher "bạn được mời" → xoá → đăng ký lại cùng SĐT với mã giới thiệu → lại được voucher, người mời
  lại được thưởng khi đơn đầu xong. Lý do: chặn "mỗi SĐT chỉ được mời một lần" là UNIQUE `duoc_moi` (gioiThieu.js:85) + "chưa từng mua" `coDonChuaHuy` (khachMoi.js:39)
  — cả hai so SĐT thật, mà xoá đã đổi SĐT thành XOA-id. Nếu KHÔNG ẩn danh pos_gioi_thieu thì lỗ đóng nhưng SĐT thật của khách đã xoá còn trong kho (trái Q1–Q5,
  Apple 5.1.1). **Đề xuất:** ẩn danh như máy đang làm + lúc xoá ghi dấu HMAC của SĐT (khuôn pos_qua_da_nhan của VI-QUA-1, không lưu SĐT); `ghiKhiDangKy` bỏ qua nếu
  SĐT đã có dấu. Một bước nâng cấp nhỏ (bảng dấu) + ~5 dòng gioiThieu.js + ca thử.
  (2) **Người MỜI đã xoá:** bạn được mời mua đơn đầu sau đó → `chotDonDau` vẫn phát voucher "cảm ơn" cho "XOA-id" (gioiThieu.js:128) — voucher chết, Đối soát vẫn đếm.
  **Đề xuất:** `chotDonDau` ghi `ket_qua = 'tat'` khi người mời là XOA- (không phát). ~1 dòng + ca thử.
- **Q14 — màn xem trước xoá chưa báo phiếu quà hiện vật chưa nhận.** Phiếu này nay MẤT khi xoá (như voucher), nhưng `voucher_chua_dung` chỉ đếm dòng `/voucher`
  (kh/index.js xem trước dùng layVoucherKhach) — khách không được báo trước. **Đề xuất:** thêm trường `qua_hien_vat_chua_nhan` (số phiếu) vào
  `GET /toi/truoc-khi-xoa`, ghi trong Ghi chú v37 (v37 chưa phát hành, App KH chưa làm màn này) + ca thử. Hoặc: gộp số phiếu vào `voucher_chua_dung` (không đổi
  hợp đồng nhưng số lệch với `/voucher`) — không đề xuất.
  Nếu bạn muốn khoá ngay hôm nay để kịp nộp Apple: trả lời "Q12 a, Q13 + Q14 đồng ý đề xuất, thêm gioiThieu.js (+ bước nâng cấp 0xx) vào Phạm vi". Nếu muốn gộp trước,
  làm Q13 sau: trả lời "Q13 để việc sau" — lỗ (1) chỉ mở khi công tắc giới thiệu BẬT.

## Phiên làm tiếp (tiep) — 07.12.2026, vòng ghép main 872e600e của chat bàn 47 (máy gỡ xung đột)
- Bước 1: nhánh `viec/XOA-TK-1`, cây sạch (dấu xung đột nằm TRONG commit ghép của chat). HEAD `31dde94` = FETCH_HEAD `31dde94` (bằng nhau, không kéo).
  Kho nông → `git fetch -q --unshallow origin viec/XOA-TK-1`. `git log --oneline -3`:
  ```
  31dde94 Ghep main 872e600e vao viec/XOA-TK-1 — con xung dot, may go: HOP_DONG_API_KH.md client/src/pages/Settings.jsx server/routes/backup.js server/routes/settings.js  (+ client/dist: build lai)
  872e600 Merge pull request #171 from pos-tuquyduong/viec/TB-XEP-1
  ffcea10 Merge pull request #173 from pos-tuquyduong/viec/KHO-CHAM-1
  ```
  Có commit `PHIEU: XOA-TK-1` (9da1a55) trong lịch sử.
- Người gác chặn `git worktree` (GIT-LENH) khi máy định dựng bản sao của 31dde94c để chạy bài đỏ — máy KHÔNG lách, lấy bằng chứng đỏ bằng `git show` + `grep` (bang_chung_do.txt).
- Người gác chặn B-BIMAT-CHU: chạy bài thử / `dot_bien.py` đang sửa mà chưa commit (có cụm khoá bí mật) → commit trước rồi chạy, đúng luật skill; ghi sổ này cũng phải đi qua Write.

### Gỡ xung đột — giữ ĐỦ cả hai phía (commit 3e319f39)
| File | Khối | Cách gỡ |
|---|---|---|
| `server/routes/backup.js` | BANG_KHONG_KHOI_PHUC | giữ `pos_xoa_tai_khoan` (XOA-TK-1) + `tb_thiet_bi`, `tb_da_gui` (THONG-BAO-1) |
| `server/routes/settings.js` | cổng chỉ-chủ-quán | giữ cả cổng `KHOA_XOA_TK` (Q4) và `KHOA_BAN_KHONG_KIEM` (BAN-THU-1) |
| `server/routes/settings.js` | phép khoá chỉ nhận '0' / '1' | đủ 2 khoá `KHOA_BAN_KHONG_KIEM` và `KHOA_XOA_TK` (cùng KHOA_HOA_DON_HIEN, uudai_chung_hang_*, kho_px_nv_can_duyet) |
| `client/src/pages/Settings.jsx` | hai khối nằm đè nhau | giữ hàm `CongTacXoaTK` (đóng `}` riêng) + `anNutTaiKhoan`, `anNutSua`, `vaiTroChonDuoc`, `doiMatKhauCuaToi` của BAO-MAT-POS-3 |
| `HOP_DONG_API_KH.md` | đầu file | `PHIEN_BAN: 40`; DOC_TU_CODE giữ XOA-TK-1 + GIOI-THIEU-1 + thêm NHU-CAU-1 của main |
| | bảng cửa + ghi chú | 2 hàng cửa xoá + 3 hàng `/thiet-bi`; "Ghi chú v40" (XOA) đứng TRƯỚC v39 / v38 / v37 của main |
| | mục "Đã hẹn" | khối XOA-TK-1 chi tiết → một dòng "đã xong ở v40"; giữ dòng "THONG-BAO-1 đã xong ở v38" của main |
| | khối máy đọc + nhật ký | `phien_ban: 40`; nhật ký giữ v37 / v38 / v39 của main, thêm dòng v40 XOA-TK-1; mọi chỗ XOA ghi "v37" → "v40" (bảng cửa, mục mã lỗi) |
| `client/dist/` | index.html | build lại (`npm run build`); 1 bản JS mới thay hai bản cũ |
| `cong_cu/thu_HOPDONG_KH.js` | (git tự ghép, không dấu) | khối XOA: `ghiV37` / `cuaV37` trùng tên với khối DONG-Y-1 của main (khai báo hai lần = SyntaxError — K7) → đổi thành `ghiV40` / `cuaV40`, kiểm "Ghi chú v40" → "v39", nhật ký + PHIEN_BAN ≥ 40 |

`viec/XOA-TK-1/dot_bien.py` (33ff6331): neo `BV-CONG-TAC-01` lạc vì dòng phép 0/1 nay có thêm `KHOA_BAN_KHONG_KIEM` → sửa neo, giữ nguyên ý (chỉ gỡ vế `KHOA_XOA_TK`).

### Kết quả chạy trên HEAD (231a9420)
- `thu_HOPDONG_KH.js` 178 đạt · 0 hỏng (SỐ CA đổi: 163 → 178; main một mình 172 — XOA thêm 6) · `thu_XOATK1.js` 111 · 0 hỏng (không đổi) · `thu_DONGY1.js` 39 · 0 hỏng · `thu_SAOLUU2.js` 40 · 0 hỏng.
- `npm test` PASS 186 · FAIL 0 · CẢNH BÁO 1 · `node kiem_tra_truoc_khi_giao.js --day-du` PASS 190 · FAIL 0 · CẢNH BÁO 1 (dist khớp src, giả lập quầy xanh).
- Đột biến XOA-TK-1: 67/68 bắt ở lượt đầy đủ + `BV-CONG-TAC-01` bắt khi chạy riêng sau sửa neo (X7b) → **68/68**; đối chứng 111/111 xanh. (Lượt đầy đủ chưa chạy lại sau sửa neo — chỉ sửa MỘT neo, tên đó chạy riêng.)
- Cổng `node tu_chay/cong.js chay . 872e600e HEAD viec/XOA-TK-1`:
  ```
  · CẢNH BÁO A16: `cong_cu/thu_HOPDONG_KH.js` chạy trên gốc in 172 ca ≠ 178 ca ở head — …
  · CẢNH BÁO A16: `cong_cu/thu_XOATK1.js` chạy trên gốc in 85 ca ≠ 111 ca ở head — …
  ✓ CỔNG CHẠY ĐẠT
  ```
  Hai cảnh báo A16 là bình thường: "gốc" của lần chạy này là main 872e600e (chưa có hai cửa xoá / ca B7) nên bài chạy ra ít ca hơn — không phải lỗi.
- `/ra-soat`, `/soat-bao-mat`: KHÔNG chạy lại trong lượt này — chat bàn 47 chỉ giao gỡ xung đột + chạy lại bài thử / cổng. Các lần soát ĐẠT ở trên là trên mã TRƯỚC khi ghép main.

## Phát hiện (ngoài lệnh lượt này — không sửa)
- **THONG-BAO-1 đã lên main** (bảng `tb_thiet_bi`, khoá `khach_id`, chứa mã máy nhận thông báo). Phiếu mục B2 và ghi chú "chat nối lúc gộp" yêu cầu xoá tài khoản **gỡ máy nhận thông báo của khách**; `server/utils/xoaTaiKhoan.js` hiện CHƯA có câu xoá `tb_thiet_bi` theo `khach_id` (grep `tb_thiet_bi` trong file đó → 0 chỗ). Hậu quả: mã máy của khách đã xoá còn trong bảng (không phải SĐT / tên nên bài quét toàn CSDL X11 / X29j vẫn xanh; tin "Đơn sẵn sàng" không bắn nhầm vì khách xoá không còn đơn đang làm và SĐT đăng ký lại là khách MỚI, id mới). Đề xuất: thêm một câu DELETE trong giao dịch xoá + ca thử đỏ trên gốc + đột biến — cần chủ quán / chat cho phép vì lệnh lượt này chỉ giao gỡ xung đột.
- `pos_kh_dong_y` (DONG-Y-1) khoá theo id khách, không SĐT → giữ nguyên đúng hợp đồng v39 ("Xoá tài khoản giữ các dòng đồng ý"); bài quét toàn CSDL vẫn xanh.
- **Q12 / Q13 / Q14 (mục `## Câu hỏi` phía trên) CHƯA được trả lời** — lượt này không đụng tới: gift card chưa nhập của người mua đã xoá, giới thiệu bạn sau xoá (lỗ "mời lại chính mình" khi công tắc giới thiệu BẬT), và trường `qua_hien_vat_chua_nhan` ở màn xem trước. Cần chủ quán trả lời nếu muốn đóng các lỗ đó.

## Bài học (lượt ghép 07.12)
1. **K7 · hai khối git tự ghép cùng khai báo `const ghiV37` trong một hàm (thu_HOPDONG_KH.js)** — không báo xung đột nhưng bài không khởi động. `npm test` đã bắt (bài chạy thật là một phép của nó). BỎ — một lần, khoá có sẵn đủ.
2. **K4 · số hợp đồng đổi (v37 → v40) phải rà MỌI chỗ nhắc** (bảng cửa, mục mã lỗi, nhật ký, bài thử, chú thích) — đã grep `v37` trước và sau. BỎ — thu_HOPDONG_KH đã khoá ("Ghi chú vN", "nhật ký vN", PHIEN_BAN ≥ N).
3. **Neo đột biến lạc sau ghép (BV-CONG-TAC-01)** — dot_bien.py báo HỎNG "khớp 0 lần" (K4 TU-CHAY-5) đúng như thiết kế; sửa đúng một neo. BỎ.
4. **Người gác chặn `git worktree` + chạy bài chưa commit** — đúng luật; máy lấy bằng chứng đỏ bằng `git show | grep`. BỎ.
KHOÁ 0 · NGUYÊN TẮC 0 · BỎ 4.

## Báo cáo 7 mục (lượt ghép main 872e600e)
```
VIỆC:        XOA-TK-1 — Khách tự xoá tài khoản trên App: gỡ xung đột ghép main 872e600e, hợp đồng v40
ĐÃ SỬA:      server/routes/backup.js:217 — giữ pos_xoa_tai_khoan + tb_thiet_bi, tb_da_gui
             server/routes/settings.js:164–175, 218–222 — giữ cổng KHOA_XOA_TK + KHOA_BAN_KHONG_KIEM; phép '0'/'1' đủ hai khoá
             client/src/pages/Settings.jsx:36–72 — giữ CongTacXoaTK + 4 hàm BAO-MAT-POS-3; client/dist build lại
             HOP_DONG_API_KH.md — PHIEN_BAN 40, "Ghi chú v40", nhật ký v40, khối máy đọc phien_ban 40, "Đã hẹn" cập nhật; mọi "v37" của XOA → v40
             cong_cu/thu_HOPDONG_KH.js:165–171 — khối XOA đổi sang v40 (ghiV40 / cuaV40 — bỏ trùng tên với khối DONG-Y-1)
             viec/XOA-TK-1/dot_bien.py:64 — sửa neo BV-CONG-TAC-01
BÀI THỬ:     bản ghép chưa gỡ 31dde94c → ĐỎ (bài không khởi động: `const ghiV37` khai báo 2 lần; 5 file còn dấu xung đột — bang_chung_do.txt);
             sau gỡ → XANH: thu_HOPDONG_KH 178 · thu_XOATK1 111 · thu_DONGY1 39 · thu_SAOLUU2 40 · npm test 186 · --day-du 190 · đột biến 68/68 · cổng ĐẠT
ĐÃ RÀ K4:    grep "^<<<<<<<|^>>>>>>>" toàn kho → 0 chỗ; grep "v37" trong HOP_DONG_API_KH.md + thu_HOPDONG_KH.js → còn lại là v37 của NHU-CAU-1 / THONG-BAO-1 / chú thích của main;
             grep "const ghiV37" thu_HOPDONG_KH.js → 1 chỗ (khối DONG-Y-1 của main)
CHƯA KIỂM:   - /ra-soat và /soat-bao-mat KHÔNG chạy lại trên bản đã ghép (lệnh lượt này không giao) — các lần soát ĐẠT của 01.12 là trên mã trước ghép.
             - Xoá tài khoản chưa gỡ máy nhận thông báo (tb_thiet_bi) của THONG-BAO-1 — xem Phát hiện.
             - Q12 / Q13 / Q14 chưa có câu trả lời của chủ quán.
             - Lượt đột biến đầy đủ chưa chạy lại sau khi sửa neo BV-CONG-TAC-01 (chỉ tên đó chạy riêng, BẮT).
             - Giao diện quầy (công tắc xoá TK, Khách đã xoá, dòng Đối soát) không có bài vẽ — chỉ build; thử tay chủ quán chưa làm (3 thao tác ở báo cáo 01.12).
             - Turso thật, SX, App KH: như báo cáo 01.12.
GIT:         231a9420 XOA-TK-1: bang chung ghep main 872e600e — do tren goc 31dde94c, SO CA thu_HOPDONG_KH 178
             33ff6331 XOA-TK-1: dot_bien.py — sua neo BV-CONG-TAC-01 (dong phep 0/1 co them KHOA_BAN_KHONG_KIEM cua main)
BÀI HỌC:     KHOÁ 0 · NGUYÊN TẮC 0 · BỎ 4 — chi tiết ở ## Bài học (lượt ghép 07.12)
```

HEAD ĐÃ KIỂM: 231a9420

## Chat POS bàn 47 — ghép main + gộp (06.12.2026)
- Soát diff (chat): đạt. Ghép main 1bc8479d không xung đột.
- Cổng GitHub chạy trên commit này + commit ghép (cong + cong-chay).
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: f2c5cd83
