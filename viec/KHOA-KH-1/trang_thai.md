# KHOA-KH-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Lượt đầu (kế hoạch): HEAD 79b5f23 = FETCH_HEAD, không kéo.
- Lượt làm (sau duyệt 24.12 21:09): `git pull --ff-only` → HEAD 1b681e8 (chat ghi duyệt vào `phieu.md`). Mốc so bài thử ĐỎ = 1b681e8 (chưa có dòng code nào vá).

## Tiến độ
- Bước 2–3: kế hoạch `ke_hoach.md` — chủ quán DUYỆT 24.12 21:09, mọi câu theo đề xuất (phương án A một bảng nhật ký). Số bước nâng cấp giữ 104 (số tạm).
- Bước 4: bài thử `cong_cu/thu_KHOAKH1.js` viết TRƯỚC (0cf851d), chạy trên code chưa vá → ĐỎ (`bang_chung_do.txt`).
- Bước 5: code máy chủ + hợp đồng v67 + màn quầy + build `client/dist`. Bài thử XANH (xem `## Kết quả`).
- Đột biến `viec/KHOA-KH-1/dot_bien.py` (VS- / BV- cho mỗi chỗ vá, có đối chứng) — kết quả ở `## Kết quả`.
- Ảnh màn thật: `viec/KHOA-KH-1/chup.js` → `viec/KHOA-KH-1/anh/` (10 ảnh, mục `## Ảnh để chủ quán chốt`).
- Soát độc lập: vòng 1 KHÔNG ĐẠT → vòng sửa 1; vòng 2 KHÔNG ĐẠT → vòng sửa 2 (báo cáo chép nguyên ở cuối file).

## Ảnh hưởng (LUAT §9.1) — ĐỔI / GIỮ (rà bằng grep tên thật, bảng đầy đủ ở `ke_hoach.md` mục 1)
- ĐỔI: `middleware/khachAuth.js` (khoá → 403 TRƯỚC so pv) · `routes/kh/index.js` (xin-ma không gửi mã cho SĐT khoá; xác minh: mã đúng mới báo khoá;
  tách `truocKhiXoa` dùng chung — câu trả lời App y cũ) · `routes/kh/matKhau.js` · `routes/kh/quay.js` (cấp mã) · `routes/kh/loi.js` (`TK_BI_KHOA`) ·
  `utils/maKhach.js` (`xinMaGui(…, { khongGui })`, mặc định như cũ) · `routes/orders.js` (`taoDon` + `pay-debt`) · `wallets /topup`, `gift-card /nhap`,
  `signup-codes nhanDiemMaBill + nhanMaUuDai`, `loyalty /redeem + /doi-qua`, `thanh-toan /pin` · `utils/docKhach.js` (`khoa`, `parent_khoa`, mẹ khoá →
  `parent_balance` 0) · `utils/xoaTaiKhoan.js` (đối số tuỳ chọn `{ nguoi, lyDo }`, mặc định = hằng cũ; `CHU_TU_DO` thêm `pos_khoa_khach`) · `routes/backup.js`
  (sao lưu được, không khôi phục vào máy đang bán) · `utils/quyenThem.js` (TÊN hiển thị `qt_xoa_tk_khach`, mã giữ) · `utils/danhSachQuyen.js` · `server/index.js`
  (mount) · `HOP_DONG_API_KH.md` v67 · màn `TheKhach.jsx`, `ThanhKhach.jsx`, `Customers.jsx`, mới `KhoaKhach.jsx`.
- MỚI: `server/nang_cap/104_khoa_khach.js` (bảng chỉ-thêm `pos_khoa_khach`), `server/khoa_khach/{tinh,duLieu,duong}.js`.
- GIỮ (có ca K5): khách không khoá dùng App / quầy như cũ (G1, K5-6a/b/c, N7e, K5-5/5b); khách tự xoá trong App như cũ (K5-3 — sổ ghi `app_kh` /
  "khách tự xoá tài khoản"); huỷ đơn cũ của khách khoá không bị chặn (N12-K5); nhân viên: chủ quán xoá quản lý được, không tự xoá mình (N16, K5-1/2);
  Đối soát: xoá của chủ quán ghi CÙNG loại dòng sổ `xoa_tai_khoan` + `pos_xoa_tai_khoan` (N13b) → `utils/doiSoat.js` không đổi.
- Lệch nhỏ so với kế hoạch (ghi lại, cùng mục đích): kế hoạch viết "xin-ma của SĐT khoá không tạo mã"; code vẫn GHI dòng mã (không gửi, không ai biết mã) để
  trần 429 giống hệt SĐT thường — đóng luôn lỗ "lộ qua trần 429" kế hoạch ghi ở mục 3 (ca N6x3).

## Chỗ vá → đột biến (`python3 viec/KHOA-KH-1/dot_bien.py`)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| `khoa_khach/duong.js` chỉ chủ quán | BV-OWNER · VS-DUOCLAM (mở cho ★ qt_xoa_tk_khach) | N1 |
| PIN chủ quán khoá / mở / xoá | BV-PIN-KHOA · BV-PIN-MO · BV-PIN-XOA | N2 · N15c · N13a2 |
| ô hạn | VS-HAN-BO | N17b |
| xoá dùng hàm chung + người / lý do | VS-XOA-RIENG · BV-XOA-THAM-SO | N13c |
| SĐT trong lý do xoá → `***` / ẩn danh dòng cũ | VS-LO-LYDO · BV-CHU-TU-DO | N13g (+ S3) |
| khách đã xoá → 409 | BV-DA-XOA | N13e |
| vị từ "đang khoá" (dòng mới nhất) | VS-KHOA-TAT-CA | N15a |
| hạn tự hết | VS-HAN-DEN | N3a |
| SĐT chuẩn hoá trước khi so | VS-TAODON-CHUAN | N7b |
| khoá giết phiên cũ (phien_so) | BV-PV | N4 |
| điều kiện "đang khoá" trong câu ghi Mở | VS-MO-DUA | N15g (N15f là ca hành vi, không tất định) |
| `tinh.js` hạn / lý do | VS-HAN-NGAY · VS-HAN-QUA · VS-LYDO | T2 · T4 · T5 |
| App: middleware · đăng nhập mk · mã | BV-AUTH · BV-LOGIN-MK · BV-LOGIN-MA | N5 · N6a · N6c |
| xin-ma không gửi, không lộ | BV-XINMA · BV-XINMA-GUI · VS-XINMA-LO | N6x2 · N6x2 · N6x3 |
| cấp mã quầy | BV-CAPMA | N6e |
| taoDon khách · ví mẹ | BV-TAODON · BV-ME | N7a · N8a |
| 8 đường quầy | BV-PAYDEBT · BV-TOPUP · BV-GIFT · BV-NHANDIEM · BV-CLAIM · BV-REDEEM · BV-DOIQUA · BV-PIN-KHACH | N12-* |
| docKhach | BV-ME-HIEN · BV-KHOA-HIEN | N8c · N18a |
| sao lưu | BV-SAOLUU · BV-KHONG-KHOI-PHUC | S1 · S2 |
| màn (phép tĩnh) | BV-NHAN-THE · BV-CHON-KHOA · VS-HAN-TEN | L6 · L7 · L8 |
| vòng sửa 1: voucher chia sẻ — chặn theo CHỦ voucher đang khoá / không chặn voucher của khách thường | BV-VOUCHER-CHU · VS-VOUCHER-CHAN-HET | N12-VOUCHER · N12-VOUCHER-K5 |
| vòng sửa 1: bảng `pos_khoa_khach` chưa có = chưa ai khoá (câu đọc) | BV-THIEU-BANG · BV-THIEU-BANG-DS | N20 |
| vòng sửa 2: giao quà hiện vật theo CHỦ phiếu · mã voucher riêng | BV-GIAO-QUA · VS-VOUCHER-MA | N12-QUA (K5: N12-QUA-K5) · N12-VOUCHER |

## Ảnh để chủ quán chốt
Màn THẬT (máy chủ + `client/dist` đã build, dữ liệu giả) — `node viec/KHOA-KH-1/chup.js`, mỗi màn hai cỡ: `_390.png` (điện thoại) và `_1024.png` (máy tính bảng / máy tính).
- `anh/1_khach_dang_khoa_*.png` — Khách hàng › bấm khách đang khoá (Lan) › **Thêm…**: nhãn "🔒 đang khoá" ở danh sách + thẻ khách; khối MỚI "Tài khoản (chỉ chủ quán)":
  "Đang khoá tới hết ngày …", lý do, nút Mở khoá / Xoá tài khoản, "Nhật ký khoá" mở ra (khoá → mở → đình chỉ).
- `anh/2_form_khoa_*.png` — (ảnh riêng khối "Tài khoản") Khách hàng › khách thường (Minh) › Thêm… › **🔒 Khoá / đình chỉ**: câu giải thích, ô "Tự mở sau ngày"
  (để trống = khoá tới khi mở), lý do, PIN chủ quán; nút ghi "Cần PIN chủ quán" tới khi đủ lý do + PIN.
- `anh/3_form_xoa_*.png` — (ảnh riêng khối "Tài khoản") Khách hàng › khách thường › Thêm… › **🗑 Xoá tài khoản**: "Xoá là KHÔNG lấy lại được. Khách sẽ mất:
  Tiền trong tài khoản 150.000đ, Điểm 340", "Số đơn và sổ tiền cũ giữ nguyên cho Đối soát", lý do, ô gõ XOA, PIN.
- `anh/4_ban_hang_goi_y_*.png` — Bán hàng › gõ "Lan" ở ô tìm khách: gợi ý ghi "· 🔒 đang khoá".
- `anh/5_ban_hang_bam_chon_*.png` — Bán hàng › bấm chọn khách đang khoá: KHÔNG gắn khách vào đơn, báo "🔒 Nguyễn Thị Lan: Tài khoản đang khoá — bán như khách lẻ".
- Ghi chú ảnh: ảnh 1, 4, 5 chụp cả trang nên thanh dưới / cột trái (cố định) đè lên giữa ảnh — trên máy thật chúng đứng yên khi cuộn. Ô ngày hiện "mm/dd/yyyy" vì
  trình duyệt chụp để tiếng Anh; điện thoại tiếng Việt hiện "dd/mm/yyyy".

**Chủ quán thử tay (điện thoại, tài khoản chủ quán):**
1. Khách hàng › chọn một khách thử › Thêm… › 🔒 Khoá / đình chỉ › chọn ngày mai, gõ lý do, PIN › bấm **Đình chỉ** → thẻ khách hiện "🔒 đang khoá"; App của khách đó bị đăng xuất / báo khoá.
2. Bán hàng › gõ SĐT khách đó › bấm chọn → không gắn vào đơn, báo "bán như khách lẻ".
3. Quay lại Khách hàng › khách đó › Thêm… › 🔓 Mở khoá (PIN) → nhãn mất; khách đăng nhập App lại được.

## Phát hiện (ngoài việc — ghi, không sửa)
- Q4 (chủ quán duyệt): `ban_mau_pos/` chưa có nhãn "🔒 đang khoá" ở ô tìm khách / thẻ khách — bản vẽ đã chốt, máy không sửa; chat cập nhật bản mẫu nếu cần.
- Lúc đọc code: `POST /orders/:id/pay-debt`, `signup-codes /nhan-diem` + `/claim`, `loyalty /doi-qua`, `thanh-toan /pin`, `PUT /customers/:id` chỉ có `authenticate`
  (không `checkPermission`) — việc này chỉ thêm chặn khoá, không đổi phân quyền.
- Màn lúc đầu gửi `den` trong khi máy chủ đọc `den_ngay` → đình chỉ có hạn thành khoá vô hạn. Sửa màn + vế L8 khoá tên trường (đột biến VS-HAN-TEN) — bản sửa
  mới VÀO commit ở vòng sửa 1 (4351432, kèm `client/dist` build lại); trước đó câu này ghi "đã sửa" khi bản sửa còn chưa commit (soát vòng 1 bắt).
- Vòng sửa 1 — voucher chia sẻ (chinh_chu 0) của tài khoản đang khoá: chốt 3 ("không trừ … voucher của tài khoản đó") đã có quyết định của chủ quán, nên
  máy làm đúng chốt đó (không tự chọn luật mới): chặn ở ĐƯỜNG BÁN (`orders.js` `xetMotVoucher` → mã `TK_BI_KHOA`), KHÔNG ở `xetVoucherConDung` (ví khách / xem
  trước xoá vẫn đếm voucher như cũ). Khách lẻ / khách khác / App người khác đều không tiêu được; mở khoá là dùng lại. Chat xác nhận lại với chủ quán nếu
  muốn khác (vd cho người khác dùng voucher đã được tặng lại).
- Vòng sửa 2 — phiếu quà HIỆN VẬT đã đổi bằng điểm của tài khoản đang khoá: cùng chốt 3 như voucher (xoá tài khoản thì phiếu bị huỷ như voucher) →
  quầy không giao (`loyalty.js` `/qua-da-doi/:id/giao`, theo CHỦ phiếu, 403 `TK_BI_KHOA`); mở khoá là giao được. Chat xác nhận lại nếu muốn khác.
- Khách đang khoá vẫn nhận thông báo đẩy ưu đãi (thiết bị đăng ký không bị gỡ lúc khoá) — phiếu không nêu; chat xét có cần tắt không.
- Màn Khách hàng: khoá / mở xong danh sách đổi ngay, nhưng nhãn "🔒" trên THẺ chi tiết đang mở chỉ đổi khi chọn lại khách (khối "Tài khoản" thì đổi ngay).
- Lý do xoá: SĐT khách được thay bằng `***` chỉ khi gõ đúng dạng đã chuẩn hoá (vd "0901…"); gõ "+84 …" thì còn nguyên — cùng giới hạn với ẩn danh có sẵn của XOA-TK-1.
- Thu nợ đơn cũ (`pay-debt`) của khách đang khoá bị chặn (Q2(a) đã duyệt) → quán không ghi được khoản thu tiền mặt khách đang nợ khi chưa mở khoá. Tương tự
  xác nhận TAY phiên chuyển khoản QR ở quầy của khách vừa bị khoá → 403 (tiền đã về ngân hàng, không có đơn, không vào ví vì `thanh-toan.js` chỉ vào ví
  cho phiên App / lỗi kho) → hoàn tay. Đề xuất chat hỏi: cho thu nợ nhưng không cộng điểm; phiên QR quầy dở thì mở khoá rồi xác nhận.
- App giữ thứ tự "khoá TRƯỚC so pv" ở `khachAuth.js` là CHỦ Ý: khoá tăng `phien_so` → mọi token cũ sai pv; nếu so pv trước thì App chỉ nhận 401 và không
  biết để báo "tài khoản bị khoá". Đổi lại: token cũ đã vô hiệu (trước khi đổi mật khẩu) của khách đang khoá nhận 403 + `khoa_den` thay vì 401 — không lộ
  gì ngoài việc chính khách đó đang bị khoá.

## CHƯA KIỂM
- VS-HAN-GE (`den > ?` → `den >= ?`): chỉ khác đúng giây bằng — không dựng được ca tất định; thay bằng ca ±giây N3c (−1 s mở, +5 s khoá).
- Màn quầy chỉ có phép tĩnh (L6–L8) + ảnh màn thật; chưa có bài bấm thử tự động cho `KhoaKhach.jsx`.
- Nhánh `viec/*` / PR song song (OTP-QUAY-2, TIEN-THUA-2, CT-1b, MANKHACH-3, QUYEN-THEM-2, KH-THEM-TT-1, NHAT-KY-1): người gác chặn `git ls-remote` / `gh` → không đọc
  được; số bước 104 và `PHIEN_BAN` 67 có thể trùng — chat đổi khi gộp.
- App KH chưa xử lý `TK_BI_KHOA` (nháp thư `thu_app_kh.md`) — App cũ bị chặn đúng nhưng chưa tự đăng xuất.
- Turso thật (Render): chỉ chạy trên kho libsql file tạm.
- Khe đua mili giây: kiểm khoá ở cuối `taoDon` nằm NGOÀI giao dịch ghi của `taoDonGoc` — chủ quán bấm Khoá đúng khe giữa lúc kiểm và lúc ghi thì đơn đó vẫn
  cộng điểm / trừ ví (không mất tiền quán; đơn tiếp theo bị chặn). Không dựng được ca tất định.
- Thời gian trả lời `xin-ma`: SĐT đang khoá bỏ bước gửi mã → với kênh gửi thật trả lời NHANH hơn; nội dung câu trả lời và trần 429 giống hệt (N6x1–N6x3),
  thời gian thì chưa đo (bài chạy `GUI_MA_KHACH='gia'`).
- Ca N9 (đặt đơn App đúng lúc bị khoá) không có ca riêng: phủ gián tiếp bằng N5 (token bị từ chối ngay) + N10b (tiền chuyển khoản về sau khi khoá → ví).
- Khôi phục sao lưu: S1/S2 chỉ là phép tĩnh trên `backup.js` (bảng sao lưu được, không khôi phục vào máy đang bán) — chưa có ca khôi phục chạy thật.
- N11 / N12-GIFT/NHANDIEM/CLAIM/REDEEM: gửi dữ liệu không đủ để việc ghi thật xảy ra (thẻ / tính năng tắt) — ca khoá đúng mã `TK_BI_KHOA` (đột biến bắt) nhưng
  vế "không ghi" không mạnh.

## Sự cố
- Người gác chặn `git ls-remote` (GIT-LENH) và `gh` (B-CHUONGTRINH) → không đọc được nhánh song song.
- Người gác chặn lệnh có chữ khớp mẫu bí mật (B-BIMAT-CHU) — sửa hợp đồng phần có tên mã lỗi token bằng công cụ Edit; bài thử chạy sau khi đã commit.
- Công cụ nhớ (memory) bị người gác chặn (CC-LA) — bỏ qua.
- Bộ kiểm chung lần đầu đỏ 6, mình chỉ giữ 60 dòng cuối nên chỉ thấy 1 (TANGTAY1) → lần chạy sau (trước vòng 4 xong) lộ thêm: GIOVN1 (màn mới dùng `Date`
  trực tiếp — lỗi THẬT của việc này, sửa bằng `congNgay`), QUYENRA1 + NDAPI1 (khoá đúng số dòng — việc thêm 1 quyền / 1 dòng gắn, LUAT §6.7), BH2 +
  SAOLUUDEM1 + NDAPI1 "không đo được" vì kho NÔNG (thiếu commit mốc `cbbb809`…) → `git fetch -q --unshallow origin viec/KHOA-KH-1` (KHUNG-KEO-1, chỉ tải lịch
  sử) → xanh, không sửa bài.
- Bộ kiểm chung hai lần phải dừng (TaskStop) vì code đổi giữa lúc chạy.

## Soát độc lập vòng 1 (/ra-soat, trên HEAD 5257a03 + cây chưa commit)
(chép nguyên báo cáo người soát độc lập)

KHÔNG ĐẠT

Nói ngắn: phần máy chủ chặn khách bị khoá làm chắc và có bài thử tốt (92/92 xanh trên cây làm việc, mình đã chạy lại `node cong_cu/thu_KHOAKH1.js`). Nhưng còn 4 việc chặn gộp: (1) bản đã commit và `client/dist` vẫn gửi sai tên trường hạn, nên đình chỉ có hạn thành khoá vô hạn; (2) voucher dùng chung được của tài khoản bị khoá vẫn bị người khác tiêu mất; (3) còn thiếu bằng chứng cho vài mục Nghiệm thu; (4) chưa có ảnh để chủ quán chốt.

LỖI TÌM ĐƯỢC:
- client/src/components/KhoaKhach.jsx:38 (bản HEAD 5257a03) + client/dist/assets/index-yPrXNCNT.js — màn gửi `{ den: … }`, còn máy chủ đọc `b.den_ngay` (server/khoa_khach/duong.js:73 `chuanHan(b.den_ngay, …)`). Vậy chọn ngày đình chỉ thì máy chủ khoá VÔ HẠN, không báo lỗi gì. Bản sửa `den_ngay` mới nằm ở cây làm việc (`git diff`), CHƯA commit. `git show HEAD:client/src/components/KhoaKhach.jsx | grep -c den_ngay` → 0. Trong dist vẫn là `{ly_do:d.lyDo,den:d.den||null,pin:d.pin}`. Hệ quả: ca L8 ĐỎ trên commit HEAD; câu "92 ca xanh trên HEAD" chỉ đúng với cây chưa commit. trang_thai.md:57 (đã commit) ghi "đã sửa màn" là sai so với HEAD. Đột biến VS-HAN-TEN (dot_bien.py:78) neo vào chuỗi chưa có trong HEAD. — P1 · K7 (commit chưa thành mà hồ sơ đã ghi xong) · K1.
- server/routes/orders.js:1622-1627 → server/utils/voucherCode.js:126 — voucher chỉ bị chặn khi `chinh_chu = 1`. Mặc định `chinh_chu = 0`, tức chia sẻ được (server/nang_cap/026_voucher.js:3,27). Không chỗ nào hỏi "chủ voucher (`g.customer_phone`) có đang bị khoá không". Hệ quả: voucher dùng chung của tài khoản đang khoá vẫn bị tiêu qua đơn khách lẻ ở quầy, đơn của khách khác, hoặc đơn App của người khác. Trái chốt 3 ("không trừ … voucher của tài khoản đó") và trái mục 3.4 kế hoạch ("voucher … đều đi qua taoDon → MỘT chỗ chặn"): `taoDon` chỉ chặn theo `customer_phone`/`parent_phone` (orders.js:241-242), không theo chủ voucher. Không có ca thử, không có trong danh sách 4B "không chặn" đã duyệt. Đụng voucher nên phải dừng hỏi chủ quán: chặn trong `xetMotVoucher`/`xetVoucherConDung` khi `v.chu` đang khoá, hay chấp nhận. — K4 (chặn theo đối tượng "tài khoản", mới gắn theo một nhánh "khách của đơn").
- Còn thiếu bằng chứng ở Nghiệm thu (chi tiết ở dòng NGHIỆM THU):
  - (a) "Đối soát không lệch": cong_cu/thu_KHOAKH1.js không gọi `utils/doiSoat.js` lần nào (grep `doiSoat|xoa_so_du` → 0). N13b chỉ kiểm dòng sổ ví và `pos_xoa_tai_khoan`; kế hoạch N13 hứa so `xoa_so_du` giữa chủ quán xoá và khách tự xoá. N10b cũng không kiểm Đối soát.
  - (b) Chốt 6 "chủ quán KHOÁ / xoá mọi tài khoản nhân viên kể cả quản lý": N16 (thu_KHOAKH1.js:513-517) chỉ thử XOÁ. Ca "chủ quán khoá quản lý → 200 + vé quản lý 401" mà ke_hoach.md mục 6 hứa thì không có.
  - (c) Ca N9 (đặt đơn App giữa chừng, khoá cùng lúc) mà kế hoạch mục 7 nêu là "ca hai người cùng bấm" thì không có. Chỉ có gián tiếp qua N5 (POST /don thân rỗng) và N10b.
  - — K3/K6.
- viec/KHOA-KH-1/ — chưa có thư mục `anh/`, trang_thai.md chưa có mục `## Ảnh để chủ quán chốt`. Đây là điều kiện bắt buộc ở mục 2 phần duyệt của phiếu: chưa chốt ảnh thì chat không gộp. — K6.
- viec/KHOA-KH-1/bang_chung_do.txt (chưa commit) — chạy trên bài bản 94fc1f5, chỉ 83 ca ("SỐ CA … 83"). Bài hiện có 92 ca: ca mới (N15g …) chưa có bằng chứng đỏ trên gốc. Phiên chính đã nói sẽ chạy lại. — K3 (A11/A16).

NGHI NGỜ:
- Lỗi lan sang chỗ khác (CLAUDE.md §5.3, K6). Chỗ đọc khoá nằm ngay trên đường nóng: mọi cửa App (middleware/khachAuth.js:45), danh sách / tìm khách quầy (utils/docKhach.js:28 `dsDangKhoa()`, không try), mọi đơn có SĐT (orders.js:240-245 → 500). Nếu bảng `pos_khoa_khach` chưa có, ba chỗ này đều 500. Bảng sẽ thiếu khi bất kỳ bước nâng cấp nào ≤ 104 hỏng: nang_cap/chay.js:8 "DỪNG (không chạy bước sau)… quầy vẫn mở". Số 104 lại là số tạm, sẽ đổi khi gộp. Ngay trong khachAuth.js:40-41 đã có luật KH-API-3 "bước chưa chạy thì chỉ thiếu trường, không 500 mọi cửa"; code mới đi ngược luật đó. Chưa đo được các tính năng khác trên đường nóng có cùng phụ thuộc không, nên để NGHI NGỜ. Cách gọn: bảng không có = không ai bị khoá (đúng sự thật), trả null thay vì ném lỗi.
- Đua trong lúc tạo đơn (LUAT §5 "điều kiện chặn đua viết ngay trong câu ghi"): kiểm khoá ở orders.js:240-242 nằm NGOÀI giao dịch của `taoDonGoc`. Khoá rơi đúng khe giữa lúc kiểm và lúc ghi thì đơn vẫn cộng điểm / trừ ví. Khe tính bằng mili giây, không mất tiền, nhưng chưa có ca và chưa ghi CHƯA KIỂM.
- Lộ "SĐT bị khoá" qua thời gian trả lời xin-ma: utils/maKhach.js:133 bỏ `await guiMaKhach` khi `khongGui`. Với kênh gửi thật, SĐT bị khoá trả lời nhanh hơn rõ. N6x1/N6x3 chạy với `GUI_MA_KHACH='gia'` nên không đo được. Lời "không lộ" ở hợp đồng v67 và trang_thai.md đúng về nội dung câu trả lời và trần 429, chưa đúng về thời gian.
- Lộ khoá qua thứ tự kiểm (nhẹ): khachAuth.js:45-47 kiểm khoá TRƯỚC `pv`. Người cầm token cũ đã vô hiệu (vd trước khi đổi mật khẩu) vẫn nhận 403 + `khoa_den` thay vì 401.
- Có thể chặn oan (K5): thu nợ đơn cũ (orders.js:1727) của khách đang khoá bị chặn hẳn, quán không ghi được khoản thu tiền mặt khách đang nợ nếu chưa mở khoá. Đã nằm trong Q2(a) chủ quán duyệt nên không tính lỗi; đề xuất chat hỏi lại: cho thu nợ nhưng không cộng điểm. Tương tự: xác nhận tay phiên QR quầy của khách vừa bị khoá → 403, tiền đã về ngân hàng mà không có đơn, cũng không vào ví (thanh-toan.js:269-294 chỉ vào ví cho phiên App hoặc lỗi kho) → phải hoàn tay. Kế hoạch có ghi cho webhook (N10b), chưa ghi cho xác nhận tay.
- N11 và N12-GIFT/NHANDIEM/CLAIM/REDEEM gửi dữ liệu không hợp lệ hoặc tính năng đang tắt (bằng chứng đỏ: GIFT_KHONG_CO, NHANDIEM_DANG_TAT, UU_DAI_DANG_TAT, QUA_KHONG_CO, THE_MUA_THIEU_THONG_TIN). Ca vẫn khoá đúng mã `TK_BI_KHOA` nên đột biến bị bắt. Nhưng vế "không ghi" là hiển nhiên: không ca nào có đủ điều kiện để việc ghi thật xảy ra (KHUON_LOI K3 "ca phải KHÔNG X phải đủ mọi điều kiện kích hoạt X").
- Khôi phục: ca S1/S2 chỉ dò chuỗi trong backup.js. Hành vi "khôi phục file cũ → khách vẫn khoá" (kế hoạch ca S) không có ca chạy thật.
- Customers.jsx:465: xoá xong `onDoi={loadCustomers}` tải lại danh sách, nhưng khung chi tiết vẫn giữ `selectedCustomer` cũ (tên / SĐT trước khi ẩn danh). Lỗi giao diện nhẹ.

NGHIỆM THU: 18/23 mục có bằng chứng · mục thiếu: (1) Đối soát không lệch — không ca nào gọi doiSoat; (2) chốt 3 — voucher dùng chung của tài khoản khoá vẫn bị tiêu; (3) chốt 6 — chủ quán KHOÁ quản lý không có ca; (4) mục 2 phần duyệt — ảnh 390/1024 px + mục `## Ảnh để chủ quán chốt` chưa có; (5) "đỏ trên gốc → xanh" — bằng chứng cũ (83/92 ca), chưa commit.
Mục có bằng chứng:
- Nghiệm thu:
  - đột biến "không phải owner": N1 + BV-OWNER/VS-DUOCLAM
  - "hết hạn tự mở": N3a/b/c + VS-HAN-DEN; VS-HAN-GE ghi CHƯA KIỂM
  - "token cũ sau khoá": N4/N5 + BV-AUTH/BV-PV
  - "quầy không cộng điểm / không trừ ví": N7a–d, N8a + BV-TAODON/BV-ME
  - App như cũ: K5-1; quầy khách thường như cũ: K5-2; tự xoá như cũ: K5-3
  - xoá dùng chung hàm: N13b/c + VS-XOA-RIENG/BV-XOA-THAM-SO
  - 1–3 thao tác thử tay: ke_hoach.md §7b
- Bảng tình huống:
  - quản lý ★ → 403: N1, N1c
  - App giữa chừng: N5 + N10b (không có N9 riêng)
  - đình chỉ tới hôm qua: N3a
  - ví mẹ / con: N8a–d, Q8 đã duyệt
  - nạp / thẻ / gói nạp ở quầy: N11, N12-TOPUP; gói đang tạm ngưng: orders.js:222
- Chốt:
  - chốt 1: N1, L2
  - chốt 2: N4–N6x3, N17, L4, L5, thư thu_app_kh.md
  - chốt 3 phần nhãn / lý do ẩn: N18a–c, L6, L7
  - chốt 4: N13a–g, N14
  - chốt 5: N15d, N13d, S1–S3

ĐÃ RÀ K4:
- Nơi ký token khách: `grep kyTokenKhach( / tokenXacMinh(` → 5 chỗ: matKhau.js:18,30,50; kh/index.js:171,468. Hai cửa đăng nhập đã chặn; ba chỗ còn lại đứng sau middleware.
- Cửa trước `router.use(xacThucKhach)` (kh/index.js:328): xin-ma, xac-minh, mat-khau, /menu đã xử lý; còn lại là cửa đọc chung, không có token.
- Lối tạo đơn: `grep taoDon` → POST /orders, tinh-thu, giuCho.js:98 (tạo phiên), giuCho.js:202 (chốt), App — đều qua cửa ở orders.js:241.
- File ghi ví / điểm / voucher / gói / thẻ: 38 file. Đường quầy theo Q2(a): đủ 10 chỗ (11 route), khớp ke_hoach.md §4A.
- Chỗ chưa xử lý ngoài danh sách 4B: tiêu voucher theo CHỦ voucher (LỖI ở trên).
- PIN trên màn khách (pinManKhach.js) chỉ chuyển PIN, không ghi → không cần chặn.
- Cửa chủ quán: `chiChuHoac(CHI_CHU)` → `duocLam` chỉ cho owner (quyenThem.js:44,49).
- Sao lưu: `/export-all` và `/export/:table` chỉ owner (backup.js:454,523) → nhân viên không đọc được lý do qua sao lưu.

CHƯA SOÁT ĐƯỢC:
- Chưa chạy `npm test`, `--day-du`, `node tu_chay/cong.js chay`, `dot_bien.py` (phiên chính đang chạy bộ chung).
- Chưa đọc chi tiết CHECKLIST_CODE.md mục G.
- Không đọc được nhánh / PR song song (người gác chặn ls-remote / gh) → chưa biết số bước 104 và PHIEN_BAN 67 có trùng không.
- Chưa đo thời gian trả lời xin-ma với kênh gửi thật.
- Chưa chạy thử trên Turso thật.
- Giao diện chưa bấm thử: KhoaKhach.jsx chỉ có phép dò chuỗi L8, chưa có ảnh.

BÀI HỌC:
- KHOÁ: thêm ca chạy THẬT cho màn — dựng KhoaKhach gọi tới máy chủ thử, hoặc so tên trường màn gửi với trường máy chủ đọc bằng một nguồn tên chung. Lần này dò chuỗi L8 chỉ được thêm SAU khi bug đã được commit.
- KHOÁ: cổng trước commit phải chạy bài của việc trên ĐÚNG cây sẽ commit (stash phần chưa commit) — "92 xanh" đo trên cây bẩn.
- NGUYÊN TẮC (bổ sung K4): chốt "không trừ X của tài khoản A" phải rà mọi đường tiêu X theo CHỦ của X (voucher chia sẻ được, mã quà), không chỉ theo khách của đơn.
- NGUYÊN TẮC (bổ sung K6/§5.3): bảng của bước nâng cấp mới mà đọc trên đường nóng (middleware, danh sách khách, cửa tạo đơn) thì phải chịu được bảng chưa có. Chuỗi nâng cấp dừng giữa chừng là trạng thái hợp lệ theo nang_cap/chay.js:8.
- NGUYÊN TẮC (K3): "không lộ" phải tính cả kênh thời gian khi một nhánh bỏ bớt lời gọi mạng.

Gợi ý đơn giản hoá (không chặn gộp):
- `truocKhiXoa` là quy tắc dùng ở 2 chỗ mà đặt trong file route (routes/kh/index.js:605, bị khoa_khach/duong.js:17 require) → chuyển sang utils/xoaTaiKhoan.js theo LUAT §3.
- khachAuth.js:42-46 chạy 2 câu mỗi lượt gọi App → gộp vị từ khoá vào câu `SELECT` khách sẵn có.
- duong.js:111 thay SĐT bằng `'***'`, trong khi ẩn danh của XOA-TK-1 thay bằng khoá `XOA-<id>` (xoaTaiKhoan.js:153) → dùng cùng khoá cho đồng bộ.

Ghi nhớ: không có gì từ bộ nhớ dùng trong bản soát này (bộ nhớ trống).

Xử lý: vòng sửa 1 = commit 9abbbc1 (bài thử) + 4351432 (code). (1) màn gửi den_ngay + dist build lại. (2) voucher chia sẻ của tài khoản khoá: chặn ở xetMotVoucher theo chốt 3 (ca N12-VOUCHER + K5, đột biến BV-VOUCHER-CHU / VS-VOUCHER-CHAN-HET) — ghi Phát hiện để chat xác nhận. (3a) Đối soát: ca N19 gọi utils/doiSoat.js tongHop (50.000 · 3 khách, số tính tay). (3b) chốt 6: ca N16b chủ quán khoá quản lý → vé 401. (3c) N9: ghi CHƯA KIỂM. (4) ảnh + mục Ảnh: xem dưới. (5) bang_chung_do chạy lại trên bài cuối. NGHI NGỜ: bảng chưa có → câu đọc trả rỗng (ca N20, BV-THIEU-BANG*); khe đua, thời gian xin-ma, N11/N12 ca yếu, S1/S2 tĩnh → CHƯA KIỂM; thứ tự khoá trước pv → giữ, lý do ở Phát hiện; thu nợ / QR tay → Phát hiện; Customers.jsx xoá xong đóng khung chi tiết. 5 bài cũ khoá PHIEN_BAN 66 (TANGTAY1, LOINHO1, GIOVANG1, DIEMHESO2, DIEMHESO3) đỏ ở bộ kiểm chung → sửa đúng dòng đó thành 67 (LUAT §6.8, đỏ trên gốc — bang_chung_do). Gợi ý gọn (truocKhiXoa sang utils, gộp câu khachAuth, khoá XOA-id) chưa làm — không chặn gộp, giữ nhỏ diff.

## Soát độc lập vòng 2 (/ra-soat, trên HEAD 4351432)
(chép nguyên báo cáo người soát độc lập)

KHÔNG ĐẠT

Nói ngắn: phần máy chủ chặn khách bị khoá đã chắc. Mình chạy lại `node cong_cu/thu_KHOAKH1.js`: **97 đạt · 0 hỏng**. Vòng 1 đã sửa đúng các lỗi vòng 1 nêu: màn gửi `den_ngay`, `client/dist` build lại, voucher chia sẻ bị chặn, đọc khoá chịu được bảng chưa có. Còn **1 lỗi NẶNG**: quầy vẫn giao quà hiện vật (đổi bằng điểm) cho tài khoản đang khoá. Đường này không nằm trong danh sách "chặn", cũng không nằm trong danh sách "không chặn" mà chủ quán đã duyệt. Thêm vài lỗi NHẸ ở tài liệu gửi App KH. Ảnh để chủ quán chốt và bằng chứng đỏ mới thì chưa có (phiên chính sẽ làm).

LỖI TÌM ĐƯỢC:
- **server/routes/loyalty.js:113-118** `POST /qua-da-doi/:id/giao` → **server/utils/doiQua.js:182-187** `giaoQua`: chỉ chuyển phiếu quà sang `da_nhan` theo `id`, không kiểm khoá chủ phiếu (`pos_doi_qua.customer_phone`). Màn `client/src/components/DoiQua.jsx:77` gọi cửa này từ trang Khách hàng. Phiếu quà hiện vật là giá trị trong tài khoản: `xoaTaiKhoan.js` huỷ nó "MẤT như voucher", và `truocKhiXoa` đếm nó là `qua_hien_vat_cho_nhan`. Nghĩa là quầy vẫn tiêu được giá trị của tài khoản đang khoá. Trái chốt 3 ("không trừ … voucher của tài khoản đó", "điểm / gói GIỮ NGUYÊN trong lúc khoá"), và trái cách vòng 1 đã áp chốt 3 cho voucher chia sẻ. ke_hoach.md mục 4A không có đường này, mục 4B cũng không. Không có ca thử. Đụng điểm/quà và chưa có quyết định của chủ quán, nên theo LUAT §6.5 phải dừng hỏi: chặn (`chanKhoa` theo `customer_phone` của phiếu, trước câu UPDATE), hay ghi vào 4B "không chặn". — K4 (chặn theo đối tượng "giá trị của tài khoản", mới gắn ví / voucher / điểm, sót phiếu quà) — **NẶNG**
- **viec/KHOA-KH-1/thu_app_kh.md** (mục "App cần làm"): "gặp `TK_BI_KHOA` ở bất kỳ cửa nào → xoá token, về màn đăng nhập". Từ vòng 1, cùng mã `TK_BI_KHOA` còn nằm trong `voucher_loi[]` / `vouchers_xet[]` (HTTP 200) của báo giá, khi một khách KHÔNG bị khoá nhập voucher chia sẻ của người đang khoá (orders.js:1644; hợp đồng mục "Ghi chú v67" + dòng `voucher_loi`). App làm đúng thư thì sẽ đăng xuất oan khách đó. Vòng 1 sửa HOP_DONG_API_KH.md mà không sửa thư (git show 4351432 không đụng thu_app_kh.md). Nhật ký v67 cuối hợp đồng cũng không nhắc ca voucher. Cách gọn: đặt mã riêng cho voucher (vd `VOUCHER_TK_KHOA`), hoặc ghi rõ trong thư + hợp đồng "chỉ khi HTTP 403 với `code` ở cấp ngoài cùng". Dùng một mã cho hai tình huống khác nghĩa là trái LUAT §2 "cùng tình huống → cùng code". — K4/K1 (sửa tài liệu không grep câu cùng nghĩa) — NHẸ (hợp đồng App KH, không mất tiền)
- **viec/KHOA-KH-1/trang_thai.md** dòng "Bước 5: … Bài thử XANH (xem Kết quả)": file không có mục `## Kết quả`. Cũng không ghi kết quả chạy `dot_bien.py` (số BẮT/SỐNG/LẠC, đối chứng) và kết quả `node tu_chay/cong.js chay` (LUAT §6.3). Dòng "Ảnh màn thật: chup.js → anh/" viết như đã có, trong khi `viec/KHOA-KH-1/anh/` chưa tồn tại. — K1 — NHẸ
- **server/khoa_khach/duLieu.js:27,33**: tham số `q = db` của `dangKhoa` / `dangKhoaSdt` không chỗ nào truyền (grep: mọi lời gọi chỉ một đối số). Kế hoạch định dùng trong `lamViec`, nhưng phương án (a) đã bỏ chỗ đó → code chết (LUAT §3). Xuất `MA`, `CAU_QUAY` cũng không file nào nạp. Chú thích đầu file (dòng 5-6) và orders.js:35 kể nơi dùng nhưng thiếu `xetMotVoucher`. — K1/đơn giản — NHẸ

NGHI NGỜ:
- **Lộ "SĐT bị khoá" qua thời gian trả lời** (utils/maKhach.js:133 `if (!khongGui) await guiMaKhach`): với kênh gửi thật, SĐT khoá trả lời nhanh hơn rõ. Đã ghi ở CHƯA KIỂM. Cách gọn: với mọi SĐT, không `await` bước gửi (gửi nền), thì hai nhánh cùng thời gian.
- **Khe đua**: kiểm khoá ở orders.js:241-242 (và voucher :1644) nằm ngoài giao dịch của `taoDonGoc`, trong khi LUAT §5 yêu cầu "điều kiện chặn đua viết ngay trong câu ghi". Đã ghi CHƯA KIỂM. Không mất tiền quán.
- **Xác nhận tay phiên QR ở quầy** của khách vừa bị khoá → 403. Tiền đã về ngân hàng, không có đơn, không vào ví. Đã ghi ở Phát hiện, chủ quán chưa quyết.
- **Ẩn SĐT trong lý do xoá** (khoa_khach/duong.js:230): `split(kh.phone).join('***')` chỉ khớp đúng dạng đã chuẩn hoá. Chủ quán gõ "+84…" hay có dấu cách thì SĐT còn lại trong sổ ví / dòng `xoa`. Chỗ khác của XOA-TK-1 thay bằng khoá `XOA-<id>` chứ không phải `***` (không đồng bộ). Cùng giới hạn với CHU_TU_DO sẵn có.
- **Customers.jsx:465**: khoá / mở xong chỉ `loadCustomers()`. Thẻ chi tiết đang mở giữ `selectedCustomer` cũ, nên nhãn "đang khoá" ở thẻ chi tiết chỉ đổi khi chọn lại (danh sách thì đổi ngay).
- **Thông báo đẩy**: khách đang khoá vẫn nhận tin đẩy ưu đãi (`tb_thiet_bi` không bị xoá lúc khoá). Phiếu không nêu; ghi Phát hiện cho chat xét.

NGHIỆM THU: 20/23 mục có bằng chứng · mục thiếu: (1) "đỏ trên gốc → xanh": `bang_chung_do.txt` hiện là bản cũ (HEAD 94fc1f5, 83 ca; bài nay 97 ca), phiên chính sẽ chạy lại; (2) chốt 3: giao quà hiện vật của tài khoản khoá chưa chặn hay duyệt (lỗi NẶNG ở trên); (3) phần duyệt: ảnh 390 px + 1024 px trong `viec/KHOA-KH-1/anh/` và mục `## Ảnh để chủ quán chốt` — **chưa có**.
Mục có bằng chứng (đã đọc ca trong cong_cu/thu_KHOAKH1.js và mục trong dot_bien.py):
- **Nghiệm thu:**
  - đột biến không phải owner: N1 (:212-218) + BV-OWNER / VS-DUOCLAM
  - hết hạn tự mở: N3a/b/c (:411-427) + VS-HAN-DEN; VS-HAN-GE ghi CHƯA KIỂM
  - token cũ: N4 (:440) / N5 (:270-284) + BV-AUTH / BV-PV
  - quầy không cộng điểm / không trừ ví: N7a–d (:310-322) + BV-TAODON / BV-ME
  - K5 App như cũ: K5-1 (:547-550)
  - K5 quầy như cũ: K5-2 (:551-555)
  - K5 tự xoá như cũ: K5-3 (:490-494)
  - Đối soát không lệch: N19 (:516-522, gọi `doiSoat.tongHop`, 50.000 · 3 khách tính tay)
  - thao tác thử tay: ke_hoach §7b
  - Lưu ý: kết quả chạy đột biến chưa được ghi ở đâu (xem lỗi NHẸ 3).
- **Bảng tình huống:**
  - quản lý ★ → 403: N1, N1c
  - App đặt đơn giữa chừng bị khoá: N5 (POST /don thân rỗng bị chặn ngay ở middleware, trước khi đụng tiền) + N10b. Ca N9 riêng ghi CHƯA KIỂM
  - đình chỉ tới hôm qua: N3a
  - ví mẹ / con: N8a–d, Q8 đã duyệt; không có "thẻ gia đình" trong code (grep `parent` trong membershipStatus / uuDai / giaHang → 0)
  - nạp / gói ở quầy: N11, N12-TOPUP (nạp thật, có ghi trên gốc); gói chặn bằng GOI_TAM_DUNG (orders.js:222-224)
- **Chốt:**
  - chốt 1: N1, N2, L2
  - chốt 2: N4–N6x3, N17, L4, L5
  - chốt 3: N7, N8, N11, N12-*, N12-VOUCHER (+K5), N18a–c, L6, L7 — trừ đường giao quà
  - chốt 4: N13a–g, N14, N8b
  - chốt 5: N15d, N13d, S1–S3 (S1/S2 chỉ là phép tĩnh)
  - chốt 6: N16, N16b

Theo thứ tự soát:
1. **K3:**
   - Ca chặn so cả HTTP status + `code` và vết DB (`vet()` đếm đơn / sổ ví / điểm / voucher / thẻ / phiên).
   - N5 lấy danh sách cửa từ phần máy đọc của hợp đồng (≥ 38 cửa).
   - N15g là ca tất định cho điều kiện nằm trong câu ghi Mở.
   - N20 đổi tên bảng thật để thử trường hợp bảng chưa có.
   - N12-VOUCHER có ca đối chứng K5 (voucher của khách thường vẫn dùng được).
   - Vế "không ghi" của N11 / N12-GIFT / NHANDIEM / CLAIM / REDEEM yếu (dữ liệu không đủ để việc ghi thật xảy ra) — đã ghi CHƯA KIỂM. Bù lại, đột biến xoá dòng chặn ở các route đó vẫn làm ca đỏ.
2. **K4:**
   - nơi ký token khách: 5 chỗ (khachAuth.js:27; matKhau.js:18, 30, 50; kh/index.js:468), đã xử lý đủ;
   - cửa dùng middleware khách: chỉ kh/index.js:231 và :328;
   - chỗ chèn đơn: `INSERT INTO pos_orders` chỉ ở orders.js và kenh/duLieu.js (cột customer_phone NULL); mọi lối tạo đơn qua taoDon (giuCho.js:98, :202; manKhach.js:176; donApp.js chiTinh / taoPhien; /tinh-thu);
   - chỗ tiêu voucher: orders.js:1391 / :1407, đều qua xetMotVoucher;
   - chỗ đọc `pos_khoa_khach`: 7 file, đều qua duLieu.js;
   - đường quầy theo Q2(a): đủ 10 chỗ;
   - chỗ còn sót: giao quà hiện vật (NẶNG ở trên).
3. **K5:**
   - luồng hợp lệ vẫn chạy: khách thường App / quầy, khách lẻ, mẹ khoá thì con vẫn mua bằng tài khoản con, huỷ đơn cũ (N12-K5), voucher của khách thường, đăng nhập lại sau mở khoá (K5-5), dữ liệu cũ (K5-6), bảng chưa có (N20) — đều có ca;
   - chặn mà có thể oan, đã nằm trong Q2(a) chủ quán duyệt: thu nợ cũ, phiên QR quầy xác nhận tay.
4. **K1:** xem lỗi NHẸ 2–4.
5. **Đường tiền:**
   - Không trường tiền mới nào lấy từ client.
   - Xoá đi đúng `xoaTaiKhoan` (tham số mặc định, lời gọi của App không đổi — xoaTaiKhoan.js:246); sổ chỉ thêm.
   - `pos_khoa_khach` chỉ INSERT.
   - Đối soát dùng cùng loại dòng `xoa_tai_khoan`, có N19.
6. **P1:**
   - Commit sửa `client/src` cuối cùng = commit build `client/dist` cuối cùng = 4351432.
   - `client/dist/assets/index-9HRwYKZW.js` có `ly_do:d.lyDo,den_ngay:d.den||null`, và `client/dist/index.html` trỏ đúng tệp này.
   - Chưa chạy `--day-du` để so băm.
8. **Đơn giản:**
   - `truocKhiXoa` là quy tắc dùng ở 2 chỗ nhưng nằm trong file route `routes/kh/index.js:605`, lại bị `khoa_khach/duong.js:18` nạp → nên chuyển sang `utils/xoaTaiKhoan.js` (LUAT §3).
   - `khachAuth.js:42-46` chạy 2 câu SQL mỗi lượt gọi App → có thể gộp vị từ khoá vào câu SELECT khách sẵn có.
   - Bỏ tham số `q` thừa (lỗi NHẸ 4).
- **Bảo mật:**
  - cửa chủ quán: `chiChuHoac(CHI_CHU)` → `duocLam` chỉ cho owner (quyenThem.js:44, :49), chặn TRƯỚC khi đọc thân / PIN;
  - nhân viên không thấy lý do: N18b so danh sách trường BẰNG nhau; không màn nào khác đọc `ly_do`;
  - App 403 không kèm lý do;
  - xin-ma: nội dung câu trả lời + trần 429 giống hệt SĐT thường; riêng thời gian trả lời thì xem NGHI NGỜ.

CHƯA SOÁT ĐƯỢC:
- Chưa chạy `npm test`, `--day-du`, `node tu_chay/cong.js chay`, `dot_bien.py`, `chay_tren_goc.py` (theo giới hạn được giao) → không xác nhận được bài cũ (vd bài khoá danh sách trường của /v2/customers khi có thêm `khoa` / `parent_khoa`) và `thu_HOPDONG_KH.js` còn xanh.
- Không đọc được nhánh / PR song song (người gác chặn) → chưa biết số bước 104 và PHIEN_BAN 67 có trùng không.
- Chưa đọc mục G của CHECKLIST_CODE.md.
- Chưa có ảnh màn thật.
- Chưa thử trên Turso thật; chưa đo thời gian trả lời xin-ma.

BÀI HỌC:
- NGUYÊN TẮC (bổ sung K4): chốt "giữ nguyên giá trị của tài khoản" → liệt kê theo BẢNG giá trị mà `xoaTaiKhoan.boGiaTri` bỏ (ví, điểm, voucher, phiếu quà hiện vật, gói, thẻ). Mỗi bảng phải có đường tiêu được xếp vào 4A hoặc 4B. Lần này rà theo route nên sót phiếu quà.
- NGUYÊN TẮC (K4 tài liệu): một mã lỗi đã gán nghĩa "tài khoản CỦA BẠN bị khoá" thì không dùng lại cho tình huống khác nghĩa. Sửa hợp đồng thì grep cả thư gửi App (`thu_app_kh.md`) tìm câu cùng nghĩa.
- Không có gì từ bộ nhớ dùng trong bản soát này (bộ nhớ trống).

Xử lý: vòng sửa 2 = 81b1b90 (bài thử) + ff595da (code). NẶNG — giao quà hiện vật: cùng chốt 3 như voucher (giá trị của tài khoản: xoaTaiKhoan huỷ phiếu quà như voucher) → chặn ở cửa loyalty /qua-da-doi/:id/giao theo CHỦ phiếu (chanKhoa), ca N12-QUA + N12-QUA-K5, đột biến BV-GIAO-QUA; ghi Phát hiện để chat xác nhận. Rà K4 theo BẢNG giá trị xoaTaiKhoan.boGiaTri bỏ: ví / điểm (taoDon theo khách của đơn + các đường quầy), voucher (xetMotVoucher theo chủ), phiếu quà (giao theo chủ phiếu), gói (orders.js buộc chủ gói = khách của đơn, GOI_KHONG_DUNG_CHU, orders.js:402-407), hạng (không tiêu được). NHẸ — mã voucher: đổi sang mã riêng VOUCHER_TK_KHOA (hợp đồng + khối máy đọc + nhật ký v67 + thư App: chỉ HTTP 403 code ngoài cùng TK_BI_KHOA mới đăng xuất), đột biến VS-VOUCHER-MA. NHẸ — trang_thai: thêm Kết quả / đột biến / cổng / Ảnh. NHẸ — bỏ tham số q thừa và xuất MA / CAU_QUAY, chú thích đầu duLieu.js thêm xetMotVoucher + giao quà. NGHI NGỜ: thời gian xin-ma, khe đua, QR tay → giữ CHƯA KIỂM / Phát hiện; '***' vs XOA-id và Customers.jsx giữ thẻ cũ sau khoá / mở → nhẹ, ghi Phát hiện; thông báo đẩy cho khách khoá → Phát hiện.

## Soát bảo mật
(chép nguyên báo cáo người soát độc lập)

# Soát bảo mật KHOA-KH-1 (bước 2: tìm lỗ hổng): không có lỗ hổng

Mình không tìm thấy lỗ hổng nào đạt mức tin cậy ≥ 7/10. Phạm vi soát là `git diff 79b5f23^ HEAD -- server client/src HOP_DONG_API_KH.md`, gồm 19 commit và 27 file; mình bỏ qua `client/dist`, `cong_cu/` và `viec/`. Mình chỉ đọc mã, không chạy bộ kiểm.

## Những gì đã rà (file:dòng đã đọc trong lượt này)

**1. Cửa chủ quán chỉ cho owner.** Đúng.
- `server/khoa_khach/duong.js` dòng 153 (theo diff) gắn `router.use(authenticate, chiChuHoac(CHI_CHU, …))` cho cả router, nên mọi cửa đều bị chặn trước khi đọc `:id`, thân yêu cầu hay PIN.
- Trong `server/utils/quyenThem.js`, `CHI_CHU = 'chi_chu_quan'` không nằm trong `QUYEN_THEM` / `MA_HOP_LE`. Vì vậy `duocLam` chỉ trả true cho `role === 'owner'`: quản lý có ★ quyền thêm cũng bị 403.
- Cửa này mount ở `server/index.js:142`.
- Đổi chữ `qt_xoa_tk_khach` chỉ đổi nhãn. Đường xoá mới không nhận quyền đó.

**2. PIN chủ quán.** Không có lỗ đoán PIN.
- Cả ba cửa ghi (`/khoa`, `/mo`, `/xoa`) đều đi qua `kiemPinChuQuan` (`server/utils/pinChuQuan.js`).
- Lượt thử được giữ chỗ trong một câu `UPDATE` trước bcrypt. Sai 5 lần thì khoá 15 phút (423), gửi song song cũng không vượt trần.
- Hai chỗ kiểm sớm trước PIN chỉ chạy sau cổng owner nên không lộ gì ra ngoài: `KHONG_DANG_KHOA` ở `/mo`, `tinhTrang` ở `/xoa`.

**3. Khách chỉ thấy dữ liệu của mình; khách bị khoá bị chặn ở App.** Đúng.
- `server/middleware/khachAuth.js:44–46` kiểm khoá theo `khach.id` lấy từ token, nên mọi route sau `router.use(xacThucKhach)` (`routes/kh/index.js:328`) đều bị chặn.
- `tuyChonKhach` (`/menu`) có token thì cũng đi qua `xacThucKhach`.
- Đã rà mọi chỗ cấp token (grep `kyTokenKhach(` / `tokenXacMinh(`):
  - `xac-minh` (index.js:169–171) kiểm khoá trước khi cấp token.
  - Đăng nhập mật khẩu (matKhau.js:28–30) cũng kiểm khoá trước khi cấp.
  - `gia-han` (index.js:465) và `PUT /mat-khau` (matKhau.js:50) nằm sau `xacThucKhach`.
- Khoá làm tăng `phien_so` (`duLieu.js` ghiKhoa), nên token cũ chết cả sau khi mở khoá.
- Không có cửa nào lấy khách từ tham số hay thân yêu cầu.

**4. Lộ lý do khoá hoặc SĐT.**
- App chỉ nhận `{error, code: 'TK_BI_KHOA', khoa_den}`, không kèm lý do (`traKhoaApp`).
- Muốn biết SĐT đang bị khoá thì phải có mã đúng hoặc mật khẩu đúng.
- `xin-ma` trả cùng một câu và dùng cùng trần cho SĐT bị khoá, chỉ không gửi mã (`maKhach.js` xinMaGui `khongGui`).
  - Có một chênh lệch thời gian lý thuyết: không gửi mã thì trả lời nhanh hơn. Kênh này vẫn bị trần 429 theo SĐT/IP và chỉ lộ việc "đang bị khoá", nên mình không báo (thuộc loại trừ 8).
- Màn quầy (`utils/docKhach.js`) chỉ nhận cờ `khoa` / `parent_khoa`, không lý do, không hạn.
- Lịch sử khoá (`ly_do`, `nguoi`) chỉ trả ở `GET /api/pos/khoa-khach/:id`, mà cửa này chỉ owner vào được.
- `loiGhi` (`routes/wallets.js:176–183`) trả lỗi chung `LOI_MAY_CHU`, không lộ lỗi nội bộ.
- Khi xoá, SĐT trong lý do được thay bằng `***`. Ngoài ra `pos_khoa_khach.ly_do` đã có trong `CHU_TU_DO` của `xoaTaiKhoan.js:78`, nên lý do của các dòng khoá / mở cũ cũng được ẩn danh.

**5. SQL ghép chuỗi.**
- `DK_DANG_KHOA(cot)` (`duLieu.js:36`) chỉ nhận tên cột cố định trong mã: `'kk.khach_id'`, `'c.id'`.
- Mọi giá trị từ người dùng đều đi qua tham số `?`.
- `xoaTaiKhoan` chỉ thêm `{nguoi, lyDo}` làm tham số; tên bảng vẫn là hằng như cũ.

**6. Khôi phục sao lưu.**
- `pos_khoa_khach` được sao lưu nhưng nằm trong `BANG_KHONG_KHOI_PHUC` (`routes/backup.js`), nên nạp lại một file cũ không mở khoá ngầm khách đang bị khoá.
- Trạng thái khoá chỉ nằm ở bảng nhật ký này, không có cột trên `pos_customers` có thể bị ghi đè khi khôi phục.

**7. Tiền và các đường quầy.**
- Chặn ở `taoDon` cho cả `customer_phone` lẫn `parent_phone` (`orders.js:243–244`), nên mọi lối tạo đơn đều bị chặn, kể cả phiên payOS chốt sau khi khoá.
- Voucher chia sẻ bị chặn theo chủ voucher (`xetMotVoucher`).
- Các đường sau đều có `chanKhoa` trước câu ghi: thu nợ, nạp ví, nhập gift card, đổi / giao quà, nhận điểm / mã bill, đặt PIN ở quầy, cấp mã App.
- Bản vá không nhận thêm số tiền nào từ máy khách gửi lên.

**8. Client** (`KhoaKhach.jsx`, `ThanhKhach.jsx`, `TheKhach.jsx`, `Customers.jsx`). Không có `dangerouslySetInnerHTML`; mọi lời gọi máy chủ đều qua `utils/api.js`.

## Chưa kiểm
- Mình không chạy bài thử hay bộ kiểm nào, theo đúng hạn chế môi trường.
- Mình không rà hết mọi đường quầy khác có nhận SĐT khách (ví dụ mua gói hay mua thẻ ngoài `taoDon`) để xem đã chặn đủ chưa. Đó là chỗ đủ / thiếu của tính năng do nhân viên quầy thao tác, không phải cửa mà người ngoài khai thác được.

Không có gì cần ghi vào memory.

Xử lý: số lỗ hổng trước lọc: 0 · sau lọc: 0 (bước 2 không tìm được gì → không cần bước 3 lọc báo nhầm). Kênh thời gian xin-ma người soát loại theo loại trừ 8 — vẫn giữ ở CHƯA KIỂM.

## Soát độc lập vòng 3 (/ra-soat, trên HEAD d18373c — lần soát cuối)
(chép nguyên báo cáo người soát độc lập)

KHÔNG ĐẠT (chỉ còn lỗi NHẸ, không có lỗi NẶNG. Theo LUAT §6.5, phiên chính làm luôn vòng sửa 4, không cần hỏi chủ quán.)

Nói ngắn: phần máy chủ chặn đúng ở mọi chỗ mình rà lại. Hai sửa đổi của vòng 2 (giao quà theo chủ phiếu, mã voucher riêng VOUCHER_TK_KHOA) đúng và không sinh lỗi mới. Mình chạy lại `node cong_cu/thu_KHOAKH1.js`: **99 đạt · 0 hỏng**. `bang_chung_do.txt` đã có bản mới: bài chạy trên gốc 1b681e8 cho 21 đạt · 69 hỏng; trên HEAD d18373c cho 99 đạt; có đủ 6 dòng SỐ CA. Còn 4 lỗi nhẹ. Lỗi đáng sửa nhất: ảnh `3_form_xoa_1024.png` không hiện màn xoá, trong khi chủ quán cần ảnh này để chốt trước khi gộp.

LỖI TÌM ĐƯỢC:
1. `viec/KHOA-KH-1/anh/3_form_xoa_1024.png` — Ảnh chụp khách Minh với khối "Tài khoản (chỉ chủ quán) ✓ Đang hoạt động", KHÔNG có bảng "Xoá là KHÔNG lấy lại được…", không có ô lý do / gõ XOA / PIN. Mình đã mở ảnh bằng Read.
   - `trang_thai.md:63-64` lại ghi ảnh này hiện đủ "tiền 150.000đ, điểm 340, lý do, gõ XOA, PIN".
   - Bản 390 (`3_form_xoa_390.png`) có bảng số sẽ mất, nhưng ô gõ XOA, ô PIN và nút bị thanh điều hướng dưới che. Chỉ còn thấy mờ chữ "Cần lý do".
   - Hệ quả: chủ quán không có ảnh màn xoá ở cỡ 1024, và không thấy bước XOA/PIN ở cỡ nào. Trái mục 2 phần duyệt của phiếu ("chưa chốt ảnh thì chat không gộp").
   - Nguyên nhân chưa rõ: `chup.js:95-97` có bấm nút xoá và chờ chữ "Xoá là KHÔNG lấy lại được", nhưng ảnh 1024 vẫn không có form. Cần chụp lại, và cuộn hoặc ẩn thanh dưới để thấy ô XOA/PIN.
   - Khuôn K1/K6 — NHẸ.
2. `viec/KHOA-KH-1/trang_thai.md:10-11` ghi "xem `## Kết quả`", nhưng file không có mục đó (mình grep `^## ` ra 10 mục, không có "Kết quả").
   - Cũng chưa ghi số BẮT/SỐNG/LẠC + đối chứng của `dot_bien.py`, chưa ghi kết quả `node tu_chay/cong.js chay` (LUAT §6.3).
   - Dòng "Xử lý" của vòng 2 (`trang_thai.md:302`) lại ghi "trang_thai: thêm Kết quả / đột biến / cổng / Ảnh" — mới thêm phần Ảnh.
   - Có thể phiên chính đang chờ bộ chạy nền. Nếu vậy chỉ cần ghi vào trước khi báo xong.
   - Khuôn K1 — NHẸ.
3. `server/routes/orders.js:35` — chú thích "chặn ở taoDon + thu nợ" thiếu `xetMotVoucher` (`dangKhoaSdt` được dùng ở dòng 1645). Vòng 2 đã nêu đúng chỗ này; vòng sửa 2 chỉ sửa đầu file `duLieu.js`, quên `orders.js`.
   - Khuôn K4 (sửa tài liệu không grep câu cùng nghĩa) / K1 — NHẸ.
4. Tên mới trùng tên cũ khác nghĩa (LUAT §9.2; CHECKLIST mục G "Tên hàm/route mới có trùng gì có sẵn không? grep phải = 0"):
   - `server/khoa_khach/duLieu.js:46` `dangKhoa(id)` = tài khoản khách đang khoá. Trong khi `server/nd/duLieu.js:169` đã có `dangKhoa(cacKhoa)` = khoá lượt đăng nhập sai (được gọi ở `server/nd/xacThuc.js:22`).
   - `server/khoa_khach/duong.js:156` hàm cục bộ `docKhach(req,res)` trùng tên với `utils/docKhach.js` `docKhach()` (đọc cả danh sách khách).
   - Khuôn K6 — NHẸ.

NGHI NGỜ:
- Khe đua (chưa có ca tất định, đã ghi CHƯA KIỂM):
  - `orders.js:241-242`: kiểm khoá nằm ngoài giao dịch của `taoDonGoc`.
  - `orders.js:1645` `khoaChu`: chỉ đọc lúc xét, không kiểm lại trong câu tiêu voucher (`orders.js:1405-1407`).
  - `loyalty.js:116-120`: đọc chủ phiếu rồi mới gọi `giaoQua` (UPDATE riêng, không điều kiện khoá).
  - LUAT §5 đòi "điều kiện chặn đua viết ngay trong câu ghi". Khe cỡ mili giây, quán không mất tiền.
- Lộ "SĐT bị khoá" qua thời gian trả lời `xin-ma`: `utils/maKhach.js` bỏ `await guiMaKhach` khi `khongGui` → SĐT khoá trả lời nhanh hơn. Đã ghi CHƯA KIỂM.
- `khoa_khach/duong.js:134` nạp cả router `routes/kh` (index.js) để lấy `truocKhiXoa`: một quy tắc dùng ở 2 chỗ mà nằm trong file route (LUAT §3). Người soát gợi ý chuyển sang `utils/xoaTaiKhoan.js` từ vòng 1, vẫn chưa làm.
- E12: ca L6/L7 dò chữ "Tài khoản đang khoá" / "bán như khách lẻ" mà chính việc này viết trong JSX. Người soát trước đã chấp nhận; có đột biến BV-NHAN-THE / BV-CHON-KHOA che.
- N12-VOUCHER chỉ thử khách lẻ. "Khách khác" và "App người khác" dùng voucher của người đang khoá đi cùng hàm `xetMotVoucher`, nhưng không có ca riêng.
- Hợp đồng ghi "`POST /don` từ chối như mọi voucher không dùng được". Theo `orders.js:900`, thật ra là HTTP 400 với `code: VOUCHER_TK_KHOA` ở cấp ngoài. Thư App không nói rõ trường hợp 400 này. Không gây đăng xuất oan, chỉ là tài liệu chưa đủ.

NGHIỆM THU: 22/23 mục có bằng chứng · mục thiếu: ảnh 390/1024 của màn xoá (`3_form_xoa_1024` không có form; bản 390 bị che ô XOA/PIN).
Mục có bằng chứng (đã đọc ca hoặc file):
- Nghiệm thu:
  - đỏ trên gốc → xanh: `bang_chung_do.txt`, 99 ca
  - không phải owner: N1, BV-OWNER, VS-DUOCLAM
  - hết hạn tự mở: N3, VS-HAN-DEN
  - token cũ: N4/N5, BV-AUTH/BV-PV
  - quầy không cộng điểm / không trừ ví: N7/N8, BV-TAODON/BV-ME
  - K5 App như cũ: K5-1; K5 quầy như cũ: K5-2; K5 tự xoá như cũ: K5-3
  - Đối soát không lệch: N19
  - xoá dùng chung hàm: N13b/c
  - 1–3 thao tác thử tay: `trang_thai.md:75-78`
- Bảng tình huống: cả 5 dòng. Riêng N9 (đặt đơn App giữa chừng bị khoá) chỉ phủ gián tiếp qua N5 + N10b, đã ghi CHƯA KIỂM.
- Chốt 1–6 đều có ca. Chốt 3 gồm cả N12-VOUCHER (+K5) và N12-QUA (+K5); trên gốc hai ca này đỏ ("HTTP 200 · used", "HTTP 200 · da_nhan").
- Mục `## Ảnh để chủ quán chốt`: có. 9/10 ảnh đúng mô tả (mình đã xem 1_390, 1_1024, 2_1024, 3_390, 5_390, 5_1024).

Theo thứ tự soát:
1. K3:
   - N12-QUA và N12-VOUCHER đỏ trên gốc, xanh trên HEAD.
   - N12-VOUCHER kiểm cả "có `VOUCHER_TK_KHOA`" lẫn "không có `TK_BI_KHOA"`", nên đột biến VS-VOUCHER-MA (`dot_bien.py:64`) bị bắt.
   - BV-GIAO-QUA neo đúng một chuỗi ở `loyalty.js:120`.
   - Ca K5 đối chứng đủ điều kiện để việc ghi thật xảy ra: phiếu `hien_vat`, `chua_nhan`, hạn 2099.
2. K4:
   - Mọi chỗ ghi voucher (`pos_voucher_grants SET`, `used_count`) — `orders.js:1384/1391/1405-1407` — đều đi sau `kiemVoucherDon` → `xetMotVoucher`. Voucher gửi ở ô mã cũ cũng được đưa vào danh sách voucher (`orders.js:706-710`).
   - `discount-codes.js:396` là mã chung, không phải voucher của khách.
   - `giaoQua` chỉ được gọi từ `loyalty.js:113`.
   - Lối tạo đơn: `taoDon` được gọi ở giuCho.js:98/202, manKhach.js:176, donApp.js; `INSERT pos_orders` chỉ có ở orders.js và kenh/duLieu.js.
   - Nơi ký token khách: 5 chỗ (matKhau.js:18,30,50; kh/index.js:171,468), đều đã xử lý. Mọi cửa có token đứng sau `kh/index.js:328`.
   - Chỗ đọc `pos_khoa_khach`: chỉ ở `duLieu.js`; các file khác nạp qua nó.
   - Ví mẹ: client chỉ gửi `parent_phone` khi dùng ví mẹ (`client/src/pages/BanHang/tinh.js:423`, `giuCho.js:84-87`) → mẹ bị khoá thì con không bị chặn oan.
   - `doi-cach-tra`, `doiTienTrinh` không đụng giá trị tài khoản.
3. K5: không thấy chặn oan mới. Thu nợ và xác nhận tay phiên QR ở quầy đã nằm trong Q2(a) chủ quán duyệt, có ghi Phát hiện.
4. K1: lỗi 2 và 3 ở trên.
5. Đường tiền: không trường tiền nào lấy từ client; `pos_khoa_khach` chỉ INSERT; xoá đi đúng `xoaTaiKhoan` (tham số mặc định, App gọi như cũ).
6. P1: commit cuối đụng `client/src` = commit cuối đụng `client/dist` = 4351432; `client/dist/index.html` trỏ tới `index-9HRwYKZW.js`, trong đó có `den_ngay:d.den||null`. Các commit vòng 2 không đụng client.
7. Nghiệm thu: xem trên.
8. Đơn giản:
   - `khachAuth.js:45` chạy thêm một câu SQL mỗi lần App gọi.
   - `truocKhiXoa` nằm trong file route (xem NGHI NGỜ).

CHƯA SOÁT ĐƯỢC:
- Theo giới hạn được giao, không chạy `npm test`, `--day-du`, `tu_chay/cong.js chay`, `dot_bien.py`, `chay_tren_goc.py`. Vì vậy chưa xác nhận `thu_HOPDONG_KH.js` chấp nhận `VOUCHER_TK_KHOA` trong `ma_loi` (mã này không nằm trong `kh/loi.js`), cũng chưa biết bài cũ khoá danh sách trường `/v2/customers` / `BACKUP_TABLES` có xanh không.
- Không đọc được nhánh / PR song song (người gác chặn) → số bước 104 và PHIEN_BAN 67 có thể trùng.
- Chưa chạy trên Turso thật; chưa đo thời gian trả lời `xin-ma` với kênh gửi thật.
- Chưa tìm ra vì sao `chup.js` chụp 1024 thiếu form xoá.

BÀI HỌC:
- KHOÁ: kịch bản chụp ảnh tự kiểm nội dung TRONG ảnh (vd đếm phần tử form hiện trong khung chụp, hoặc chụp đúng phần tử form thay vì cả trang), để ảnh sai không lọt vào hồ sơ. Lần này `waitFor` qua nhưng ảnh không có form.
- NGUYÊN TẮC (K4 tài liệu): người soát nêu một chú thích sai ở N chỗ thì vòng sửa grep cả câu đó khắp nơi; dòng "Xử lý" chỉ ghi "đã thêm" khi `grep '^## <mục>'` ra kết quả.
- NGUYÊN TẮC (CHECKLIST G): đặt tên hàm mới thì grep tên đó trong cả `server/` (kể cả hàm cục bộ) trước khi dùng.

Không dùng gì từ bộ nhớ (bộ nhớ trống). Không sửa file nào trong kho.

Xử lý: chỉ còn lỗi NHẸ → vòng sửa 4 trong phiếu (LUAT §6.5), đúng 4 lỗi: (1) chup.js chụp riêng khối Tài khoản cho form khoá / xoá (không đổi cỡ khung, ẩn thanh dưới, kiểm ô XOA / PIN còn hiện + chiều cao khối) — ảnh 2_ và 3_ chụp lại, đã xem đủ số sẽ mất / lý do / gõ XOA / PIN ở cả 390 và 1024 (commit 4eaeceb, 551d22a + ảnh). (2) thêm mục ## Kết quả (bài thử, bằng chứng đỏ, đột biến, --day-du, cổng). (3) orders.js:35 chú thích thêm xetMotVoucher. (4) đổi tên trùng: khoa_khach/duLieu dangKhoa / dangKhoaSdt → khoaTaiKhoan / khoaTaiKhoanSdt (nd/duLieu.js đã có dangKhoa khác nghĩa), duong.js docKhach cục bộ → layKhachTheoMa (utils/docKhach.js) — grep tên mới = 0 trước khi đổi; bài thử + neo đột biến đổi theo (commit e522120). NGHI NGỜ của vòng 3 (khe đua, thời gian xin-ma, truocKhiXoa nằm trong route, ca khách khác / App dùng voucher, hợp đồng POST /don 400) không thuộc 4 lỗi → giữ CHƯA KIỂM / Phát hiện, không sửa thêm.

SOÁT BẢO MẬT: ĐẠT
(Soát bảo mật chạy trên HEAD afeea49-trước; sau đó code chỉ đổi: tên hàm `dangKhoa` → `khoaTaiKhoan` / `docKhach` cục bộ → `layKhachTheoMa`, chú thích
orders.js, ngày hiển thị `ngayHet` bằng `congNgay` — không đổi phân quyền, PIN, dữ liệu trả ra, câu SQL.)

SOÁT LẦN CUỐI: chat soát thay (vòng 3 chỉ còn lỗi NHẸ → vòng sửa 4 trong phiếu, LUAT §6.5 — không gọi agent soát nữa)

## Kết quả
- Bài thử `node cong_cu/thu_KHOAKH1.js`: **99 đạt · 0 hỏng** (chạy lại trên HEAD 8416dcb — lần chạy cuối của chay_tren_goc.py, phần "Đã vá").
- Bằng chứng đỏ (`bang_chung_do.txt`, bài HEAD chạy trên gốc 1b681e8): KHOAKH1 gốc 21 đạt · 69 hỏng → vá 99/99; năm bài cũ khoá PHIEN_BAN (TANGTAY1 57,
  LOINHO1 46, GIOVANG1 67, DIEMHESO2 43, DIEMHESO3 93) — mỗi bài đỏ đúng MỘT dòng `PHIEN_BAN 67` trên gốc, xanh trên HEAD. Đủ 6 dòng `SỐ CA`.
  (Vòng 4 chỉ đổi tên hàm + chú thích, bài thử chỉ đổi một chú thích — số ca không đổi.)
- Sau vòng 4, bộ kiểm chung lộ 5 bài cũ đỏ (mục Sự cố): GIOVN1 → sửa màn (`congNgay`); QUYENRA1 (6 → 7 dòng chỉ-chủ-quán) và NDAPI1 (37 → 38 dòng index.js
  thêm) → sửa đúng dòng đếm (LUAT §6.7), đều có trong `bang_chung_do.txt` (8 bài, đủ 8 dòng `SỐ CA`): QUYENRA1 gốc đỏ đúng T1g + V1d (thiếu dòng khoá khách).
  NDAPI1 trên bản gốc tạm đỏ 6 dòng nhưng NHIỄU (thư mục tạm không phải kho git → `cũ 0`; thiếu tài liệu nd / bộ kiểm) — dòng A2 đỏ không vì số 38; bằng chứng
  thay thế: bài gốc khoá `=== 37` và xanh trên 1b681e8 (bộ kiểm chung của main), việc chỉ thêm đúng 1 dòng (`git diff 1b681e8 HEAD -- server/index.js` = 1
  dòng `+`) → bài mới `=== 38` đỏ trên gốc. BH2 + SAOLUUDEM1 đỏ vì kho nông → unshallow → xanh, không sửa.
- Đột biến `python3 viec/KHOA-KH-1/dot_bien.py` (chạy lại trên HEAD 7e5d8115 — code cuối): ĐỐI CHỨNG xanh 99/99 · **49/49 bị BẮT** · 0 SỐNG · 0 LẠC.
- Hợp đồng `node cong_cu/thu_HOPDONG_KH.js`: 225 đạt · 0 hỏng. Bài cũ chạy riêng: XOATK1 111/111, TANGTAY1 57/57, LOINHO1 46/46, GIOVANG1 67/67,
  DIEMHESO2 43/43, DIEMHESO3 93/93.
- Bộ kiểm chung `node kiem_tra_truoc_khi_giao.js --day-du` (HEAD 8416dcbc, code cuối): **PASS 256 · FAIL 0 · CẢNH BÁO 3** — 3 cảnh báo có từ trước, không thuộc file việc này (packages.js:201 GET ghi; 6 chú thích số dòng cứng ở kho/tinh.js, thu_P20, thu_P26c, thu_THONGBAOKM2; thu_gia_lap.js 96 s / hạn 120 s — báo chủ quán, KHÔNG nới). `dist` khớp `src`.
- Ảnh: 10 ảnh `viec/KHOA-KH-1/anh/` (đã xem từng ảnh — mục `## Ảnh để chủ quán chốt`).

## Bài học
Sự cố gom từ việc này: soát vòng 1 (màn gửi sai tên trường còn chưa commit; voucher chia sẻ; thiếu ca Đối soát / khoá quản lý; bảng chưa có), vòng 2 (phiếu quà
hiện vật; một mã lỗi cho hai nghĩa; hồ sơ ghi "xem Kết quả" khi chưa có), vòng 3 (ảnh form xoá 1024 không có form; tên trùng; chú thích thiếu), bộ kiểm chung
đỏ 5 bài cũ khoá đúng PHIEN_BAN; người gác chặn: B-BIMAT-CHU (chạy bài chưa commit có chữ bí mật — phải commit trước), B-PHANTICH (lệnh gộp nhiều bước / `$'…'`),
B-CD-VITRI, B-MANOI (heredoc nhắc file được bảo vệ), CC-LA (công cụ nhớ).

- **KHOÁ 1 (đã làm, trong Phạm vi):** `chup.js` tự kiểm nội dung ảnh — chụp đúng khối, chụp xong kiểm ô XOA / PIN còn hiện và khối đủ cao; ảnh sai thì sập, không
  lọt vào hồ sơ (vòng 3: `waitFor` qua mà ảnh 1024 không có form).
- **KHOÁ 2 (đề xuất, ngoài Phạm vi — `tu_chay/` / `kiem_tra_truoc_khi_giao.js` nhóm hồ sơ):** cổng A11/A16 chạy bài của việc trên ĐÚNG cây sẽ commit
  (stash phần chưa commit) — "92 xanh" từng đo trên cây bẩn, HEAD thì đỏ L8. Ca đỏ: commit màn gửi `den`, sửa `den_ngay` để ngoài commit → cổng phải ĐỎ.
- **KHOÁ 3 (đề xuất, ngoài Phạm vi):** phép kiểm `trang_thai.md`: mọi "xem `## X`" phải có `^## X` trong file (vòng 2 bắt "xem Kết quả" khi chưa có mục).
- **NGUYÊN TẮC 1 (đề xuất cho `KHUON_LOI.md` K4):** chốt "giữ nguyên / không trừ giá trị của tài khoản A" → liệt kê theo BẢNG giá trị mà
  `xoaTaiKhoan.boGiaTri` bỏ (ví, điểm, voucher, phiếu quà hiện vật, gói, hạng) và rà mọi đường tiêu từng bảng theo CHỦ của giá trị, không chỉ theo khách
  của đơn. Đã gây: voucher chia sẻ (vòng 1) rồi phiếu quà (vòng 2) — mỗi vòng bắt một bảng vì rà theo route.
- **NGUYÊN TẮC 2 (đề xuất cho `KHUON_LOI.md` K6 / CLAUDE.md §5.3):** bảng của bước nâng cấp mới mà đọc trên đường nóng (middleware App, danh sách khách, cửa
  tạo đơn) phải chịu được bảng chưa có — chuỗi nâng cấp dừng giữa chừng là trạng thái hợp lệ (`nang_cap/chay.js`). Đã gây: vòng 1 NGHI NGỜ, khoá bằng N20.
- **NGUYÊN TẮC 3 (đề xuất cho `KHUON_LOI.md` K4 / LUAT §2):** một mã lỗi đã mang nghĩa "tài khoản CỦA BẠN bị khoá" (App đăng xuất) không dùng lại cho
  tình huống khác nghĩa; sửa hợp đồng thì grep cả thư gửi App tìm câu cùng nghĩa. Đã gây: `TK_BI_KHOA` trong `voucher_loi[]` (vòng 2) → `VOUCHER_TK_KHOA`.
- **NGUYÊN TẮC 4 (đã có — CHECKLIST mục G "tên mới grep = 0"):** không thêm luật; ghi ví dụ thật: `dangKhoa` trùng `nd/duLieu.js` (vòng 3).
- **BỎ 1:** đổi PHIEN_BAN làm 5 bài cũ khoá đúng số đỏ — đúng luật §6.8 (sửa đúng dòng, đỏ trên gốc); chỉ là việc phải nhớ khi tăng hợp đồng, bộ kiểm
  chung đã bắt.
- **BỎ 2:** bộ kiểm chung chạy ~30 phút; hai lần phải dừng vì code đổi giữa chừng — chạy bộ chung SAU khi hết vòng sửa (một lần).

## Báo cáo 7 mục
```
VIỆC:        KHOA-KH-1 — chủ quán khoá / đình chỉ / mở / xoá tài khoản khách
ĐÃ SỬA:      server/nang_cap/104_khoa_khach.js (MỚI, số tạm) — bảng chỉ-thêm pos_khoa_khach (nhật ký khoá / mở / xoá)
             server/khoa_khach/{tinh,duLieu,duong}.js (MỚI) — phép tính hạn / lý do; vị từ "đang khoá" một chỗ (DK_DANG_KHOA), đọc chịu bảng chưa có;
               cửa /api/pos/khoa-khach (chỉ chủ quán + PIN): xem, khoá / đình chỉ, mở, xoá (gọi xoaTaiKhoan dùng chung)
             server/middleware/khachAuth.js, routes/kh/{index,matKhau,quay,loi}.js, utils/maKhach.js — App: 403 TK_BI_KHOA mọi cửa có token + đăng nhập
               (mã / mật khẩu đúng mới báo); xin-ma của SĐT khoá trả như thường, không gửi mã; quầy không cấp mã
             server/routes/orders.js — taoDon (khách + ví mẹ), pay-debt; xetMotVoucher chặn voucher chia sẻ theo CHỦ đang khoá (VOUCHER_TK_KHOA)
             server/routes/{wallets,gift-card,signup-codes,loyalty,thanh-toan}.js — chanKhoa ở 9 đường quầy, gồm giao quà hiện vật theo CHỦ phiếu
             server/utils/{docKhach,xoaTaiKhoan,quyenThem,danhSachQuyen}.js, routes/backup.js, index.js — nhãn khoa / parent_khoa; xoá nhận người + lý do;
               sao lưu được, không khôi phục; một dòng gắn cửa
             client/src/components/{KhoaKhach,TheKhach}.jsx, pages/{Customers,BanHang/ThanhKhach}.jsx + client/dist — khối "Tài khoản (chỉ chủ quán)",
               nhãn 🔒, bấm chọn khách khoá ở Bán hàng → bán như khách lẻ
             HOP_DONG_API_KH.md v67 (TK_BI_KHOA, VOUCHER_TK_KHOA) + thư viec/KHOA-KH-1/thu_app_kh.md
BÀI THỬ:     cong_cu/thu_KHOAKH1.js — gốc 1b681e8: 21 đạt · 69 hỏng (ĐỎ ở N1…N20, L, S); HEAD: 99/99 XANH. Bài cũ sửa đúng dòng khoá số (LUAT §6.7–6.8):
             TANGTAY1 · LOINHO1 · GIOVANG1 · DIEMHESO2 · DIEMHESO3 (PHIEN_BAN 67), QUYENRA1 (7 dòng chỉ-chủ-quán), NDAPI1 (38 dòng index.js) — đỏ trên gốc,
             xanh trên HEAD (bang_chung_do.txt, 8 dòng SỐ CA). Đột biến 49/49 BẮT (đối chứng xanh). --day-du 256/256. Cổng: xem dòng CỔNG cuối file.
ĐÃ RÀ K4:    theo BẢNG giá trị xoaTaiKhoan bỏ: ví / điểm (taoDon + 9 đường quầy), voucher (xetMotVoucher theo chủ), phiếu quà (giao theo chủ phiếu), gói
             (orders.js GOI_KHONG_DUNG_CHU — chủ gói = khách đơn), hạng (không tiêu được). Token khách: 5 nơi ký (matKhau ×3, kh/index ×2) — 2 cửa đăng nhập chặn,
             3 nơi sau middleware. Lối tạo đơn: POST /orders, tinh-thu, giuCho (tạo + chốt phiên), manKhach, donApp — đều qua taoDon. Chỗ đọc pos_khoa_khach:
             chỉ khoa_khach/duLieu.js. GIỮ NGUYÊN (có ca K5): khách thường App / quầy, khách tự xoá (sổ app_kh), huỷ đơn cũ, voucher / quà của khách thường,
             bảng chưa có (N20), Đối soát (N19 — cùng loại dòng sổ), nhân viên (N16 / N16b).
CHƯA KIỂM:   khe đua mili giây (kiểm khoá ngoài giao dịch taoDonGoc / câu tiêu voucher / giao quà); thời gian trả lời xin-ma với kênh gửi thật; ca N9
             riêng (đặt đơn App đúng lúc khoá); khôi phục sao lưu chạy thật (S1/S2 tĩnh); N11 / N12-GIFT… vế "không ghi" yếu; VS-HAN-GE (bằng giây);
             Turso thật; App KH chưa xử lý TK_BI_KHOA (thư nháp); nhánh / PR song song (người gác chặn) — số bước 104, PHIEN_BAN 67 có thể trùng;
             giao diện chỉ có phép tĩnh + ảnh màn thật, chưa có bài bấm tự động; thu_gia_lap.js 96 s / hạn 120 s (gần hạn — báo chủ quán, không nới).
GIT:         (xem git log --oneline -2 ở cuối phiên)
BÀI HỌC:     KHOÁ 3 (1 đã làm) · NGUYÊN TẮC 4 (đề xuất) · BỎ 2 — chi tiết ở ## Bài học
```

Nghiệm thu (đếm từng mục — phiếu `## Nghiệm thu`, bảng tình huống, chốt 1–6, phần duyệt):
- đỏ trên gốc → xanh: `bang_chung_do.txt` (8 bài)
- không phải owner → 403 (cả quản lý ★): N1, N1c + BV-OWNER / VS-DUOCLAM
- hết hạn đình chỉ tự mở: N3a–c + VS-HAN-DEN
- token cũ hết hiệu lực sau khoá: N4, N5 + BV-AUTH / BV-PV
- quầy không cộng điểm / không trừ ví khách khoá: N7a–d, N8a–d + BV-TAODON / BV-ME
- App như cũ cho khách thường: K5-1 · quầy như cũ: K5-2 · khách tự xoá như cũ: K5-3
- xoá của chủ quán dùng chung hàm XOA-TK-1: N13a–g + VS-XOA-RIENG / BV-XOA-THAM-SO
- Đối soát không lệch: N19 (doiSoat.tongHop, 50.000 · 3 khách tính tay)
- 1–3 thao tác thử tay: `## Ảnh để chủ quán chốt`
- bảng tình huống: quản lý ★ (N1c) · App giữa chừng (N5 + N10b; N9 riêng CHƯA KIỂM) · đình chỉ tới hôm qua (N3a) · ví mẹ / con (N8) · nạp / thẻ / gói ở quầy
  (N11, N12-TOPUP, GOI_TAM_DUNG)
- chốt 1 (chỉ chủ quán + PIN): N1, N2, N13a2, N15c · chốt 2 (App chặn, không lộ): N4–N6x3, N17 · chốt 3 (giữ giá trị, nhãn quầy, lý do ẩn): N7, N8, N11,
  N12-*, N12-VOUCHER (+K5), N12-QUA (+K5), N18a–c, L6, L7 · chốt 4 (xoá): N13a–g, N14 · chốt 5 (nhật ký, sao lưu): N15d, N13d, S1–S3 · chốt 6 (nhân viên):
  N16, N16b
- phần duyệt — ảnh 390 + 1024 + mục ảnh: 10 ảnh `anh/`, mục `## Ảnh để chủ quán chốt`

## Cổng
`node tu_chay/cong.js chay . 79b5f23^ HEAD viec/KHOA-KH-1` trên HEAD 5276f02c, cây sạch:
- A13 `--day-du`: 1057 s / trần 1800 s
- CẢNH BÁO A16: `thu_KHOAKH1.js` trên gốc in 90 ca ≠ 99 ở head — bài DỪNG SỚM trên gốc (vài khối `chay(...)` sập vì cửa / bảng chưa có, mỗi khối sập tính
  một ca ✗ thay cho các ca bên trong) → theo lời cổng thì bỏ qua; SỐ CA ghi 99 = số ca trên code đã vá (A16).
✓ CỔNG CHẠY ĐẠT

HEAD ĐÃ KIỂM: 5276f02c


## Chat ghép main 92d60eb2f + HEAD ĐÃ KIỂM: 1d3a618ba (25.12.2026) — chủ quán chốt ảnh "H: được" (25.12 08:07)
Ghép main 92d60eb2f (MANKHACH-3, KHO-IN-2, SUA-TIEN-1, BAN-SAO-1). Xung đột: `client/dist` (dựng lại) + hợp đồng `/api/kh`: SUA-TIEN-1 đã lấy v67 → KHOA-KH-1 đánh lại
**v68** (PHIEN_BAN, khối máy đọc, Ghi chú v68, nhật ký, các chỗ nhắc TK_BI_KHOA / VOUCHER_TK_KHOA); 5 bài cũ khoá số phiên bản 67 → 68 (LUAT §6.7) — chat CHẠY bản mới
trên code gốc main: mỗi bài đỏ đúng một ca số phiên bản (bằng chứng ở bang_chung_do.txt). Bước nâng cấp 104 không trùng main (main tới 103).
Sau ghép: KHOAKH1 99/0 · HOPDONG_KH 225/0 · KHOPTIEN1 106/0 · KHOPTIEN2 109/0 · SUATIEN1 58/0 · LOINHO1 46 · DIEMHESO2 43 · DIEMHESO3 93 · GIOVANG1 67 · TANGTAY1 57.
`npm test` trên 1d3a618ba: PASS 250 · FAIL 1 (thu_NDAPI1 — môi trường máy chat) · CẢNH BÁO 2.
HEAD ĐÃ KIỂM: 1d3a618ba
