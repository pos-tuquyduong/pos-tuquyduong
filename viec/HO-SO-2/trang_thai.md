# HO-SO-2 — trạng thái

## Bước 1 — đối chiếu bản chụp (03.12.2026)
- Nhánh: `viec/HO-SO-2`; cây sạch; `git fetch origin viec/HO-SO-2` → HEAD `5e5ca46` · FETCH_HEAD `5e5ca46` (bằng nhau, không kéo).
- `git log --oneline -3`:
  - `5e5ca46 PHIEU: HO-SO-2 — ho so day du: trac nghiem rut gon, email, gioi tinh; xuat hoa don lam san nhung an (Opus, cho duyet ke hoach) — chu quan duyet mau 03.12 14:40 — chat ban 45`
  - `883f237 Merge pull request #140 from pos-tuquyduong/viec/BAO-MAT-POS-2`
  - `e92ff18 Merge pull request #139 from pos-tuquyduong/viec/KHO-SUA-LOAT-2`
- Có commit `PHIEU: HO-SO-2` (5e5ca46).

## Bước 2–3
- Đã đọc phiếu, code vùng sửa (xem `ke_hoach.md` mục "Đã đọc"), viết `ke_hoach.md`.
- Phiếu dặn **Chờ duyệt kế hoạch** → commit + push kế hoạch, DỪNG ở bước 3.

## Lượt 2 — `/lam-viec HO-SO-2 tiep` (03.12.2026)
- Nhánh `viec/HO-SO-2`, cây sạch; fetch → HEAD `e15201f0` = FETCH_HEAD `e15201f0` (hook mở phiên đã kéo 41f67e7e → e15201f0); `git pull --ff-only` theo lời
  chủ quán: "Already up to date".
- `git log --oneline -3`:
  - `e15201f0 PHIEU: HO-SO-2 — bo han phan trac nghiem (chu quan 17:50: khong gui gi ve quan), chi con email / gioi tinh / hoa don an — chat ban 45`
  - `f25ae2b9 PHIEU: HO-SO-2 — chat duyet thay theo DUYET-MAU-0312: duyet phan ho so 41f67e7e; trac nghiem THAY: phan hoi an danh tren/duoi 80% + thong ke (chu quan 16:40) — chat ban 45`
  - `41f67e7e HO-SO-2: ke hoach (cho duyet) + trang thai; agent soat ke hoach da sua vao`
- Phiếu "Sửa duyệt 18:10": BỎ HẲN trắc nghiệm. Lượt 1 chưa viết dòng code trắc nghiệm nào → chỉ gỡ khỏi `ke_hoach.md` (bản 2).

## Bước 4–7 — làm theo kế hoạch bản 2
- Bài thử viết trước: `cong_cu/thu_HOSO2.js` (97fdf87c) — trên gốc 97fdf87c **10 đạt · 62 hỏng**; HEAD **73 đạt · 0 hỏng** (`bang_chung_do.txt`, số sau sửa vòng 1).
- Bài cũ sửa danh sách trắng (LUAT §6.7): `thu_KH1.js` E1 (gốc 156/1 → 157/0), `thu_ANHMON2.js` E6 (gốc 25/1 → 26/0) — cả hai đỏ trên gốc → bài sửa thường.
- Bài cũ xanh không đổi: thu_KHSDT1 95/0 · thu_MATKHAU1 95/0 · thu_KHACHAPP1 100/0 · thu_CT1a 75/0 · thu_HOPDONG_KH (qua npm test).
- `npm test` PASS 160 · FAIL 0; `--day-du` PASS 164 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có sẵn, không do việc này).

### Chỗ vá → đột biến (`python3 viec/HO-SO-2/dot_bien.py`, ĐỐI CHỨNG xanh 73/0 → **24/24 BẮT**)
| Chỗ vá | Đột biến |
|---|---|
| `hoSoKhach.chuanEmail` (dạng + trần 120) | BV-EMAIL · VS-EMAIL-121 · VS-EMAIL-119 |
| `hoSoKhach.chuanGioiTinh` | BV-GIOI-TINH |
| `kh/index.js` hồ sơ trả email / gioi_tinh | BV-HOSO-EMAIL |
| `kh/index.js` PUT /toi kiểm hết rồi mới ghi | VS-EMAIL-GHI-TRUOC |
| `customers-v2.js` PUT ho-so quyền manage_users | BV-QUYEN-HO-SO |
| `customers-v2.js` không tạo khách | VS-QUAY-TAO-KHACH |
| công tắc: /api/kh nhận | BV-CONG-TAC-NHAN |
| công tắc: /api/kh trả | BV-CONG-TAC-TRA |
| công tắc: quầy trả | VS-CONG-TAC-QUAY |
| `settings.js` chỉ chủ quán đổi (cả bật lẫn tắt) | VS-CONG-TAC-QUAN-LY · VS-CONG-TAC-CHI-CHAN-BAT |
| `settings.js` chỉ nhận 0/1 | BV-CONG-TAC-01 |
| bước 062: mặc định tắt, không đè | VS-CONG-TAC-MAC-DINH · VS-062-DE-CAI-DAT |
| `hoSoKhach.chuanHoaDon` MST | BV-MST · VS-MST-11 |
| `hoSoKhach.chuanHoaDon` trần tên 200 / địa chỉ 300 | VS-TEN-DON-VI-199 · VS-DIA-CHI-299 · VS-DIA-CHI-3000 |
| `hoSoKhach.ghiHoaDon` UPSERT | BV-UPSERT |
| `backup.js` sao lưu bảng mới | BV-SAO-LUU |
| `donThu.js` dọn dữ liệu thử | BV-DON-THU |

## Soát lần 1 (/ra-soat, agent độc lập) — nguyên văn
```
KHÔNG ĐẠT (không có lỗi NẶNG; còn 1 lỗ bài thử, 1 mục nghiệm thu thiếu, vài lỗi NHẸ)

LỖI TÌM ĐƯỢC:
- server/utils/hoSoKhach.js:11 và :37 — giới hạn TOI_DA.DIA_CHI 300 không có ca thử nào khoá: đổi 300 → 3000, thu_HOSO2 70/0, đột biến SỐNG. Hợp đồng v27 hứa "dia_chi (≤ 300)". TEN_DON_VI 200 chỉ có ca 201, thiếu ca đúng 200. Cần ca 300/301, ca 200 + đột biến. K3. NHẸ.
- server/routes/settings.js:138 — chặn quản lý đổi hoa_don_hien cả hai chiều, nhưng T13 (thu_HOSO2.js:224) chỉ thử quản lý BẬT. Đột biến "chỉ chặn bật" sẽ sống. K3. NHẸ.
- client/src/pages/CaiDat/AppKhachHang.jsx:26 — .catch(() => setHoaDon(false)) nuốt lỗi tải: mạng lỗi thì chủ quán thấy công tắc TẮT dù đang BẬT. K4 (bổ sung 12–14.11). NHẸ.
- client/src/components/HoSoKhach.jsx:35 — công tắc bật thì quầy luôn gửi hoa_don (trống = null = xoá) dù không đụng ô hoá đơn → lưu đè xoá hoá đơn khách vừa nhập trên App; email/giới tính cũng luôn gửi kèm (đè bản cũ). Chỉ gửi khoá đã đổi. K5/K7. NHẸ.
- client/src/components/HoSoKhach.jsx:44 — GIOI_TINH.find(...)[1] ném TypeError nếu gioi_tinh lạ (chỉ vào được qua khôi phục sao lưu). Dùng ?.[1] ?? hs.gioi_tinh. K7. NHẸ.
- HOP_DONG_API_KH.md:4 — NGAY: 2026-12-01 không đổi theo v27; DOC_TU_CODE (dòng 5) chưa ghi utils/hoSoKhach.js, nang_cap/062_ho_so.js. K1/K4. NHẸ.
- viec/HO-SO-2/ke_hoach.md:29 — ghi phone TEXT PRIMARY KEY, code dùng id INTEGER PRIMARY KEY + phone UNIQUE; tên đột biến VS-EMAIL-120 khác dot_bien.py (VS-EMAIL-121/-119). K1. NHẸ.

NGHI NGỜ:
- kh/index.js:270–275, customers-v2.js:185–189: UPDATE email/giới tính và ghiHoaDon là hai lệnh ghi không chung giao dịch; ghiHoaDon ném (mất kết nối) thì email đã ghi mà trả 500. Hợp đồng hứa "một trường sai thì không trường nào được sửa" — đúng với lỗi kiểm 400, không với lỗi máy.
- settings.js:138: quản lý gửi kèm hoa_don_hien không đổi giá trị trong lần lưu nhiều khoá vẫn 403 — grep mọi api.put('/settings' trong client/src: màn nào cũng chỉ gửi khoá của nó → hôm nay không luồng nào bị chặn oan. Cùng khuôn kho_*.
- cong_cu/thu_HOSO2.js không nằm trong danh sách bài chạy thật của kiem_tra_truoc_khi_giao.js:495.

1. K3: gốc 10/59 (tệp bài giống HEAD), HEAD 70/0; VS-CONG-TAC-QUAY BẮT, đối chứng 70/0. Lỗ: hai đột biến trên.
2. K4: trả khach ra /api/kh 4 chỗ đều qua hoSo; ghi email/giới tính 2 đường; xoá theo SĐT: donThu đã xử lý, registrations.js:36 chưa (P-6); không đường đổi SĐT; sao lưu backup.js:120; Excel client không dính.
3. K5: T20 xanh; thu_KH1/KHAPI2/KHAPI3/HOPDONG_KH trong --day-du PASS 164 · FAIL 0; không luồng hợp lệ bị chặn oan ngoài HoSoKhach.jsx:35.
4. K1: ke_hoach.md:29, HOP_DONG:4–5. P-3 khớp grep.
5. Bảo mật: khách lấy từ token; T17 xanh; công tắc tắt không trả/không nhận (T11, T16); lỗi máy chỉ LOI_MAY_CHU.
6. P1: --day-du PASS 164 · FAIL 0 · CẢNH BÁO 1, so băm dist qua.
7. Trắc nghiệm: grep rỗng → không sót.
8. Đơn giản: ~275 dòng, mọi file trong Phạm vi; chỉ HoSoKhach.jsx:35 nên gọn hơn.

NGHIỆM THU: 6/7 mục có bằng chứng · mục thiếu: D4 (trang_thai chưa có thao tác thử tay; D4(1) "Xem thể trạng" đã bỏ).

CHƯA SOÁT ĐƯỢC: chỉ chạy 1/20 đột biến; không chạy npm test, cong.js; không thử giao diện trên điện thoại; không kiểm trên Turso thật; không đọc được chính sách riêng tư; thư mục nháp scratchpad/db1 còn lại (ngoài kho).

BÀI HỌC:
- KHOÁ: mỗi hằng TOI_DA hợp đồng hứa phải có đột biến neo vào.
- NGUYÊN TẮC (K3): cổng "chỉ X được đổi khoá K" thử CẢ HAI chiều giá trị.
- NGUYÊN TẮC (K5/K7): form quầy sửa chung dữ liệu với App chỉ gửi trường đã đổi.
```

## Sửa vòng 1 (theo soát lần 1)
- Ca thử thêm (`thu_HOSO2.js`): T13 quản lý TẮT công tắc → 403; T14 địa chỉ 301 → 400; T14 đúng trần tên 200 + địa chỉ 300 → 200. Cả ba ĐỎ trên gốc.
- Đột biến thêm: VS-CONG-TAC-CHI-CHAN-BAT, VS-DIA-CHI-3000, VS-DIA-CHI-299, VS-TEN-DON-VI-199 → 24/24 BẮT, đối chứng 73/0.
- `HoSoKhach.jsx`: chỉ gửi ô đã đổi so với lúc tải (không đè / xoá hoá đơn khách vừa nhập trên App); không có gì đổi → báo "Chưa có gì thay đổi", không gọi máy chủ.
  Giới tính lạ → hiện nguyên giá trị, không sập.
- `AppKhachHang.jsx`: lỗi tải công tắc → báo lỗi, ẩn công tắc (không vẽ "tắt" sai).
- `HOP_DONG_API_KH.md`: NGAY 2026-12-03; DOC_TU_CODE thêm HO-SO-2 (utils/hoSoKhach.js, nang_cap/062_ho_so.js). `ke_hoach.md`: sửa câu bảng (id + phone UNIQUE), tên đột biến.
- NGHI NGỜ "hai lệnh ghi không chung giao dịch": KHÔNG sửa (không phải tiền, LUAT §5 không buộc; PUT /toi cũ vốn đã ghi ngày sinh trong giao dịch riêng
  trước UPDATE — cùng kiểu) → P-7. NGHI NGỜ settings gửi kèm khoá không đổi: không luồng nào hôm nay (người soát đã grep) — giữ.
  NGHI NGỜ thu_HOSO2 không trong npm test: cổng PR (`tu_chay/cong.js`) chạy bài thử đổi của nhánh — kiểm ở bước cổng.

## Thử tay cho chủ quán (D4)
1. Cài đặt › App khách hàng → thấy ô "Hiện thông tin xuất hoá đơn" đang TẮT. (Chỉ tài khoản chủ quán đổi được.)
2. Khách hàng → mở một khách thử → "Sửa thông tin" → thấy khối email + giới tính; nhập email, chọn giới tính, bấm "Lưu hồ sơ" → báo "Đã lưu hồ sơ khách".
3. Bật ô ở bước 1 → mở lại khách đó → thấy thêm 4 ô xuất hoá đơn (tên đơn vị, MST 10 số, địa chỉ, email nhận). Thử xong thì TẮT lại.
(Mục D4 cũ về quyền "Xem thể trạng" bỏ theo "Sửa duyệt 18:10".)

## Câu hỏi
(chưa có — các chỗ máy chọn khác chữ phiếu ghi ở `ke_hoach.md` mục "Chỗ chọn cần chat xác nhận", đều nằm trong Nghiệm thu)

## Phát hiện
- P-1 Chính sách riêng tư `CHINH_SACH_RIENG_TU_v1` KHÔNG có trong kho POS (`find . -name "CHINH_SACH_RIENG_TU*"` → rỗng) — máy không đối chiếu được
  văn bản đã nêu dữ liệu trắc nghiệm / email / giới tính / thông tin hoá đơn chưa. Chat nhờ App KH kiểm và bổ sung nếu thiếu (C1).
- P-2 XOA-TK-1 (đã hẹn trong `HOP_DONG_API_KH.md`, chưa có code ở main: `grep -rn "xoa-tai-khoan" server` rỗng) ẩn danh hoá khách: khi làm cần
  xoá luôn email, giới tính, thông tin hoá đơn (`pos_khach_hoa_don`) của khách — HO-SO-2 thêm dữ liệu riêng tư mới.
- P-3 Cột `pos_customers.email` ĐÃ CÓ sẵn từ bảng gốc (`server/database.js:94`), không đường nào ghi (`grep -rln "email" server/routes` rỗng) —
  dữ liệu cũ (nếu có từ khôi phục) hiện đúng như đang lưu, không kiểm dạng lại (LUAT §6.6).
- P-4 Khôi phục sao lưu (`backup.js:446`, chỉ owner) ghi được `hoa_don_hien` (trang pos_settings) — chỉ chủ quán làm được, giữ luật khôi phục đang có (ngoài Nghiệm thu).
- P-5 Bản hẹn iPhone (XOA-TK-1 / THONG-BAO-1 / WALLET-1) cũng lấy "PHIEN_BAN kế tiếp sau v26" → ai gộp sau phải lấy số kế tiếp lúc gộp.
- P-6 Xoá khách "trắng" khi xoá đăng ký chờ (`server/routes/registrations.js:36`, ngoài Phạm vi) không xoá dòng `pos_khach_hoa_don` của SĐT đó → mồ côi
  (chỉ xảy ra khi công tắc bật và quầy đã nhập hoá đơn cho khách vừa đăng ký nhầm). Việc sau: thêm DELETE theo SĐT trong cùng giao dịch.
- P-7 PUT /toi và PUT ho-so ghi email/giới tính rồi mới ghi hoá đơn — hai lệnh, không chung giao dịch: mất kết nối giữa chừng thì phần đầu đã lưu, trả 500
  (lỗi kiểm 400 thì không ghi gì — đúng hợp đồng). Không phải tiền; cùng kiểu ngày sinh có sẵn. Nếu cần chặt: gói cả hai lệnh trong `beginTransaction`.
