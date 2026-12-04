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
- Bài thử viết trước: `cong_cu/thu_HOSO2.js` (97fdf87c) — trên gốc 97fdf87c **10 đạt · 63 hỏng**; HEAD **76 đạt · 0 hỏng** (`bang_chung_do.txt`, số sau sửa vòng 4).
- Bài cũ sửa danh sách trắng (LUAT §6.7): `thu_KH1.js` E1 (gốc 156/1 → 157/0), `thu_ANHMON2.js` E6 (gốc 25/1 → 26/0) — cả hai đỏ trên gốc → bài sửa thường.
- Bài cũ xanh không đổi: thu_KHSDT1 95/0 · thu_MATKHAU1 95/0 · thu_KHACHAPP1 100/0 · thu_CT1a 75/0 · thu_HOPDONG_KH (qua npm test).
- `npm test` PASS 160 · FAIL 0; `--day-du` PASS 164 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có sẵn, không do việc này).

### Chỗ vá → đột biến (`python3 viec/HO-SO-2/dot_bien.py`, ĐỐI CHỨNG xanh 76/0 → **27/27 BẮT**)
| Chỗ vá | Đột biến |
|---|---|
| `hoSoKhach.chuanEmail` (dạng + trần 120) | BV-EMAIL · VS-EMAIL-121 · VS-EMAIL-119 |
| `hoSoKhach.chuanGioiTinh` | BV-GIOI-TINH |
| `kh/index.js` hồ sơ trả email / gioi_tinh | BV-HOSO-EMAIL |
| `kh/index.js` PUT /toi kiểm hết rồi mới ghi | VS-EMAIL-GHI-TRUOC |
| `customers-v2.js` PUT ho-so quyền manage_users | BV-QUYEN-HO-SO |
| `customers-v2.js` không tạo khách | VS-QUAY-TAO-KHACH |
| công tắc: /api/kh nhận | BV-CONG-TAC-NHAN |
| công tắc: /api/kh trả (GET /toi) | BV-CONG-TAC-TRA |
| công tắc: /api/kh trả (câu trả PUT /toi, bật có / tắt không) | BV-CONG-TAC-TRA-PUT · VS-PUT-BO-HOA-DON |
| công tắc: quầy trả (GET ho-so) | VS-CONG-TAC-QUAY |
| công tắc: quầy trả (câu trả PUT ho-so) | VS-CONG-TAC-QUAY-PUT |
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

## Soát lần 2 (/ra-soat, agent độc lập) — nguyên văn
```
KHÔNG ĐẠT — sửa vòng 1 gây thêm một lỗi NHẸ (không tiền, không bảo mật). Phần máy chủ, bài thử và đột biến đều ổn.

LỖI TÌM ĐƯỢC:
- client/src/pages/CaiDat/AppKhachHang.jsx:26 — sửa vòng 1 làm mọi lỗi tải đều báo lỗi + ẩn công tắc, kể cả 404 "không có dòng cài đặt". Máy chủ coi
  không có dòng = TẮT hợp lệ (062_ho_so.js:7, hoSoKhach.js:42). Dòng hoa_don_hien chỉ bước 062 gieo (062:25-27), chạy một lần (chay.js:76-82), database.js:1114-1122
  không gieo lại. Mất dòng khi (a) khôi phục bản sao lưu làm trước 062 (backup.js:464 xoá-chèn lại pos_settings; pos_nang_cap không khôi phục backup.js:136, 462)
  hoặc (b) kho thử chưa có pos_settings lúc 062 chạy. Khi đó GET /settings/hoa_don_hien 404 (settings.js:94-96) → màn báo lỗi, ẩn công tắc mãi, chủ quán
  không bật được. Trước vòng 1 catch → setHoaDon(false) xử lý đúng. Sửa: 404 → setHoaDon(false); lỗi khác mới báo lỗi + ẩn. Thêm thao tác D4. K5. NHẸ.

NGHI NGỜ:
- client/src/pages/Customers.jsx:306-327 (handleSaveDetail, có từ trước, ngoài việc): form "Sửa thông tin" cũ luôn gửi address — cột App sửa dia_chi qua PUT /toi
  (kh/index.js:42) → đè địa chỉ khách vừa sửa trên App. Cùng khuôn HoSoKhach vòng 1. Đề nghị Phát hiện P-8. Hai nút lưu cùng màn: nút cũ đóng panel
  (Customers.jsx:330) → email/giới tính đang gõ chưa bấm "Lưu hồ sơ" mất, không cảnh báo. Nhẹ.
- HoSoKhach.jsx:35: đổi MỘT ô hoá đơn vẫn gửi cả 4 ô theo giá trị lúc tải — hợp đồng coi hoa_don là một khối nên chấp nhận được; rất hiếm.
- P-7 giữ như phiên chính lý giải. thu_HOSO2 không trong npm test: chờ cong.js.

1. K3: gốc cmp giống HEAD, 10 · 62; ba ca mới đỏ trên gốc; ngưỡng có ca hai phía (300/301, 200/201); tự chạy 4 đột biến mới: đối chứng 73/0 → 4/4 BẮT, neo khớp 1 lần.
   Phần sửa giao diện không có bài thử máy, chỉ D4.
2. K4: .catch(() => còn Customers.jsx:136, :213 (có từ trước, có lý do), :326 (đọc thân lỗi); HoSoKhach.jsx:28 báo lỗi khi tải; hai đường ghi qua docThanHoSo; form đè còn Customers.jsx:322.
3. K5: nap() cập nhật form + goc sau lưu (:24, :39), PUT trả cùng dạng GET (customers-v2.js:168, :192); xoá trắng hoá đơn → null; bỏ giới tính → null; xoá email → null;
   công tắc tắt → không gửi hoa_don; remount theo key (Customers.jsx:449); giới tính lạ ổn (:48). Chặn oan: chỉ AppKhachHang 404.
4. K1: số khớp; hợp đồng khớp hoSoKhach.js:11 + loi.js; chú thích AppKhachHang.jsx:26 sai khi 404; --day-du chưa rõ chạy lại sau vòng 1.
5. Bảo mật: khách từ token (kh/index.js:273-276, T17); tắt không trả/nhận (kh/index.js:46, customers-v2.js:168, hoSoKhach.js:69); lỗi máy chỉ code + lời chung; chỉ chủ quán đổi cả hai chiều (settings.js:138-140).
6. P1: index.html trỏ index-CPoaQfCZ.js / index-C5OAyj42.css có trong assets; bundle có chuỗi mới; dist + src cùng commit 92982148. Sửa AppKhachHang phải build lại.
7. Đơn giản: gọn, mọi file trong Phạm vi.

NGHIỆM THU: 7/8 mục có bằng chứng · mục thiếu: D3 (chờ). D4 nên thêm thao tác công tắc khi không có dòng cài đặt.

CHƯA SOÁT ĐƯỢC: 4/24 đột biến; chưa chạy npm test, --day-du, cong.js; chưa chạy giao diện trên điện thoại; chưa thử thực tế khôi phục trước 062 → 404 (suy từ code); chưa kiểm Turso.

BÀI HỌC:
- NGUYÊN TẮC (K5): đổi catch từ "giá trị mặc định" sang "báo lỗi" thì tách 404 (trạng thái hợp lệ) khỏi lỗi mạng/máy.
- KHOÁ: cài đặt máy chủ hiểu "thiếu dòng = mặc định" thì gieo mỗi lần khởi động (khuôn database.js:1114), không chỉ ở bước nâng cấp một lần.
```

## Sửa vòng 2 (theo soát lần 2)
- `AppKhachHang.jsx`: lỗi 404 (chưa có dòng cài đặt) → công tắc hiện TẮT, bật được (PUT /settings tự tạo dòng); lỗi mạng / máy khác mới báo lỗi + ẩn. Build lại dist.
- KHOÁ "gieo lúc khởi động": KHÔNG làm — màn đã coi 404 = tắt như máy chủ, thêm gieo là hai chỗ giữ một mặc định → P-9.
- NGHI NGỜ Customers.jsx form cũ gửi address → P-8 (có từ trước, ngoài Nghiệm thu). Hai nút lưu → ghi D4 để chủ quán thử.
- `--day-du` đã chạy lại SAU sửa vòng 1 (c679a2bd): PASS 164 · FAIL 0 · CẢNH BÁO 1.

## Soát lần 3 (/ra-soat, agent độc lập) — nguyên văn
```
KHÔNG ĐẠT — chỉ còn 1 lỗi NHẸ, và đó là lỗ trong bài thử chứ không phải lỗi mã. Không có lỗi về tiền, điểm, ví hay bảo mật. Theo LUAT §6.5, sửa ở vòng 4.

LỖI TÌM ĐƯỢC:
- cong_cu/thu_HOSO2.js (không có ca nào) ↔ server/routes/kh/index.js:276 — khi công tắc TẮT, chưa có ca kiểm câu trả của PUT /toi không chứa hoa_don. Hợp đồng v27 và
  B2 hứa "tắt → /api/kh không trả". T11 (:217), T16 (:269), T0 (:144) chỉ GET; T1 (:150), T20 (:320) gọi PUT /toi lúc tắt nhưng không xem khoá. Đột biến "luôn kèm
  hoa_don" ở :276 sẽ SỐNG (suy từ đọc bài). Hậu quả: khách chỉ thấy lại hoá đơn của CHÍNH mình → NHẸ. Sửa: ca T16 "bật rồi tắt: PUT /toi trả 200 và không có hoa_don",
  ca "bật: PUT /toi trả khach.hoa_don đủ 4 trường", đột biến BV-CONG-TAC-TRA-PUT. K3. NHẸ.

NGHI NGỜ:
- PUT ho-so quầy (customers-v2.js:192) trả qua traHoSo cùng cổng với GET (:168) → không cùng lỗ, nhưng chưa ca nào xem câu trả PUT ho-so khi tắt mà bảng còn dòng.
- P-6, P-7, P-8, P-9: đồng ý cách xử lý.

KIỂM PHẦN SỬA VÒNG 2 — ĐÚNG: api.js:102-108 gán err.status; 404 JSON giữ status (proxy chỉ đổi 502/503/504/52x :99, :104); không bị gửi lại (:89-90).
settings.js:94-96 GET 404 khi không có dòng, :98 có dòng; PUT /settings :202-209 INSERT … ON CONFLICT tạo được dòng; cổng :138, :151 chạy trước; thẻ appKh chỉ chủ quán
(theCaiDat.js:8). dist: index.html trỏ index-CaMaGfEl.js + index-C5OAyj42.css, có trong git; bundle có nhánh 404; dist + src cùng 235763c6; cây sạch.

SOÁT LẠI CẢ NHÁNH: thu_HOSO2 73/0; 4 đột biến (BV-CONG-TAC-TRA, VS-062-DE-CAI-DAT, BV-UPSERT, BV-DON-THU) đối chứng 73/0 → 4/4 BẮT. Bảo mật: khách từ token (kh/index.js:276, T17);
cột UPDATE từ khoá cố định (hoSoKhach.js:59-64; customers-v2.js:184-186); lỗi máy LOI_MAY_CHU (wallets.js:135); quầy sửa cần manage_users (customers-v2.js:75, :177); mọi
SELECT * ra /api/kh qua hoSo (kh/index.js:43, :110, :117, :241, :276; matKhau.js:27). K4: xoá khách chỉ registrations.js:36 (P-6); không đổi SĐT; backup.js:120.
K5: HoSoKhach.jsx:33-35, :48; Customers.jsx:439, :449. K1: 062 khớp donThu.js:216; hợp đồng khớp loi.js:52-56, hoSoKhach.js:11; ke_hoach.md:68.

NGHIỆM THU: 7/8 · mục thiếu: D3 (/soat-bao-mat, cong.js chờ). D4 nên thêm thao tác bật công tắc khi chưa có dòng cài đặt (404).

CHƯA SOÁT ĐƯỢC: 4/24 đột biến lượt này; đột biến đề xuất chưa chạy; không chạy npm test, --day-du, cong.js; chưa thử giao diện điện thoại, Turso, khôi phục trước 062; P-1.

BÀI HỌC:
- NGUYÊN TẮC (K3): công tắc ẩn một trường thì mỗi CÂU TRẢ có trường đó (GET và câu trả PUT/POST) cần một ca "tắt → không có khoá" ở trạng thái "bật rồi tắt, bảng còn dòng".
- KHOÁ: đột biến cổng công tắc neo vào TỪNG chỗ gọi themHoaDon / traHoSo.
```

## Sửa vòng 4 (LUAT §6.5 — lần soát cuối chỉ còn lỗi NHẸ, chat soát thay)
- Ca thêm: T15 "bật: câu trả PUT /toi có khach.hoa_don đủ 4 trường" (ĐỎ trên gốc); T16 "bật rồi tắt: câu trả PUT /toi KHÔNG có khoá hoa_don" và "… câu trả PUT ho-so
  (quầy) KHÔNG có khoá hoa_don" (trên gốc mục B2 sập trước khi tới — chứng bằng đột biến tất định).
- Đột biến thêm: BV-CONG-TAC-TRA-PUT · VS-PUT-BO-HOA-DON · VS-CONG-TAC-QUAY-PUT → **27/27 BẮT**, đối chứng 76/0.
- thu_HOSO2: gốc 10 · 63 → HEAD 76 · 0.
- D4 thêm thao tác 5 (công tắc khi chưa có dòng cài đặt).
SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật
Số lỗ hổng: trước lọc 0 · sau lọc 0 (bước 2 không tìm thấy gì → không chạy bước 3 lọc báo nhầm). Báo cáo nguyên văn:

```
# Soát bảo mật HO-SO-2 (5e5ca46a^..HEAD, không tính client/dist)

**Không tìm thấy lỗ hổng** đạt ngưỡng báo cáo (độ tin ≥ 7/10).

## Đã rà những gì

- PUT /api/kh/toi (server/routes/kh/index.js, khoảng dòng 252–278): chỉ lấy khách từ token (req.khach.phone / req.khach.id). Thân yêu cầu không đổi được khách đích,
  nên khách A không sửa được email, giới tính hay thông tin hoá đơn của khách B. ghiHoaDon cũng dùng req.khach.phone. Câu UPDATE chỉ ghép tên cột từ danh sách trắng
  (name, xung_ho, address, email, gioi_tinh qua hs.cot). Giá trị đi qua tham số ?, nên không có SQL injection.
- GET /api/kh/toi: hoa_don đọc theo SĐT trong token. Khi công tắc hoa_don_hien tắt thì không trả khoá này.
- GET và PUT /api/v2/customers/:phone/ho-so (server/routes/customers-v2.js, khoảng dòng 159–193):
  - GET cần JWT nhân viên. Nhân viên vốn đã xem được hồ sơ khách (SĐT, địa chỉ), nên đây không phải lỗ mới.
  - PUT cần checkPermission('manage_users'), cùng cửa với việc sửa địa chỉ.
  - Câu UPDATE ghép tên cột chỉ từ email / gioi_tinh.
  - Khách chưa có thì trả 404 và không tạo khách mới, đúng luật "không tạo khách ở quầy".
- server/utils/hoSoKhach.js:
  - Mọi truy vấn đều dùng tham số. ON CONFLICT(phone) khớp với ràng buộc UNIQUE của bước 062.
  - Kiểm hết rồi mới ghi; công tắc tắt thì trả HOA_DON_DANG_TAT.
  - Thân yêu cầu không phải đối tượng có thể gây lỗi 500. Đó chỉ là lỗi vặt, không phải lỗ bảo mật.
- Công tắc hoa_don_hien (server/routes/settings.js, khoảng dòng 137–140 và 151):
  - PUT /settings chặn người không phải owner (403 CHI_CHU_QUAN) và chỉ nhận giá trị '0' / '1'.
  - Đã grep các chỗ khác ghi pos_settings (quang-cao, tiers, chuong-trinh, am-thanh, giaoHang, khoaSaoLuuPos): mỗi chỗ chỉ ghi khoá cố định của nó. Không có
    đường nào khác ghi được khoá tuỳ ý.
  - Đọc công tắc qua GET /settings/:key chỉ cần đăng nhập. Giá trị này không bí mật.
- Cột email: grep trong server/ cho thấy cột này không dùng để đăng nhập, khôi phục mật khẩu hay gửi thư, nên khách tự đổi email không mở đường chiếm tài khoản.
- Giao diện HoSoKhach.jsx / AppKhachHang.jsx: dùng React JSX, không có dangerouslySetInnerHTML, không có XSS. Mọi lệnh gọi máy chủ đều qua utils/api, không có fetch trần.
- backup.js / donThu.js: chỉ thêm bảng pos_khach_hoa_don vào danh sách sao lưu và danh sách dọn dữ liệu thử. Cửa sao lưu / khôi phục đã có sẵn, không đổi quyền.

## Ghi chú (dưới ngưỡng, không báo là lỗ)

- Thông tin xuất hoá đơn (tên đơn vị, mã số thuế, địa chỉ) mọi nhân viên đăng nhập đều xem được khi công tắc bật. Điều này giống cách đọc hồ sơ khách hiện có và
  đúng như phiếu mô tả ("Xem: mọi nhân viên"). Đây là mức lộ thông tin cá nhân chấp nhận được theo thiết kế, không phải lỗi phân quyền. Độ tin là lỗ: 2/10.
```
SOÁT BẢO MẬT: ĐẠT

## Thử tay cho chủ quán (D4)
1. Cài đặt › App khách hàng → thấy ô "Hiện thông tin xuất hoá đơn" đang TẮT. (Chỉ tài khoản chủ quán đổi được.)
2. Khách hàng → mở một khách thử → "Sửa thông tin" → thấy khối email + giới tính; nhập email, chọn giới tính, bấm "Lưu hồ sơ" → báo "Đã lưu hồ sơ khách".
3. Bật ô ở bước 1 → mở lại khách đó → thấy thêm 4 ô xuất hoá đơn (tên đơn vị, MST 10 số, địa chỉ, email nhận). Thử xong thì TẮT lại.
4. Lưu ý màn khách có HAI nút lưu: "Lưu hồ sơ" (email, giới tính, hoá đơn) và nút lưu cũ (tên, địa chỉ…). Nút cũ không lưu email / giới tính đang gõ.
5. (Chỉ khi vừa khôi phục bản sao lưu cũ) Cài đặt › App khách hàng vẫn hiện ô "Hiện thông tin xuất hoá đơn" ở trạng thái TẮT và bật được — không báo lỗi.
(Mục D4 cũ về quyền "Xem thể trạng" bỏ theo "Sửa duyệt 18:10".)

## Kiểm cuối (HEAD b1d89ae3)
- `npm test` PASS 160 · FAIL 0 (sau sửa vòng 1; vòng 2 chỉ đổi client, vòng 4 chỉ bài thử + hồ sơ — `--day-du` dưới chạy lại toàn bộ).
- `node kiem_tra_truoc_khi_giao.js --day-du` → **PASS 164 · FAIL 0 · CẢNH BÁO 1** (cảnh báo có sẵn).
  - Ba lần trước đó (11:17, 11:50, 14:58) đỏ 1 phép: `thu_gia_lap.js` "data/ không đổi". Đã truy nguyên (K2): tiến trình ghi `data/pos_thu.db` là
    `server/index.js ← cong_cu/thu_KHNHANHPOS1.js ← kiem_tra_truoc_khi_giao.js ← móc dừng kiem_truoc_khi_dung.cjs` — MÓC DỪNG tự chạy bộ kiểm mỗi
    khi phiên kết thúc lượt, rơi trúng cửa sổ của `thu_gia_lap` đang chạy nền (dấu giờ ghi 15:07:38 = giờ phép kiểm thấy). Chạy riêng `thu_gia_lap` 3/3 sạch
    (179 đạt · 0 hỏng). Chạy lại `--day-du` mà giữ lượt mở (không để móc dừng chen) → xanh. Không do code nhánh này → P-10.
- `node tu_chay/cong.js chay . 5e5ca46a^ HEAD viec/HO-SO-2`:
  - lần 1: ✗ [A16] thiếu dòng "SỐ CA cong_cu/thu_ANHMON2.js / thu_HOSO2.js / thu_KH1.js" (ghi thiếu tiền tố `cong_cu/`) → sửa b1d89ae3.
  - lần 2: · CẢNH BÁO A16: `cong_cu/thu_HOSO2.js` chạy trên gốc in 73 ca ≠ 76 ca ở head — bài dừng sớm trên gốc (mục B2 sập, `bang_chung_do.txt` mục 1) → bỏ qua đúng lời cổng.
  - ✓ CỔNG CHẠY ĐẠT

## Bài học
- KHOÁ (đề xuất, ngoài Phạm vi — móc dừng kiem_truoc_khi_dung.cjs / `cong_cu/thu_gia_lap.js`): móc dừng chạy bộ kiểm có bài bật máy chủ thật trên
  `data/pos_thu.db` (thu_KHNHANHPOS1 dùng REPL_ID) CHUNG lúc với `--day-du` / `cong.js` chạy nền → `thu_gia_lap` A2 đỏ oan, mất ~1 giờ truy. Đề xuất: móc dừng
  bỏ qua (in một dòng) khi đang có tiến trình `kiem_tra_truoc_khi_giao.js` / `cong.js` khác chạy; hoặc các bài REPL_ID dùng kho tạm. Ca đỏ: chạy `--day-du`
  nền rồi bật móc dừng giữa chừng → A2 đỏ; sau vá → xanh.
- NGUYÊN TẮC (K3, đề xuất cho `KHUON_LOI.md`): công tắc ẩn một trường thì MỖI câu trả có trường đó (GET và câu trả PUT/POST) cần ca "tắt → không có khoá" ở trạng
  thái "bật rồi tắt, bảng còn dòng" + đột biến neo từng chỗ gọi (soát 3: câu trả PUT /toi chưa có ca). Cổng "chỉ X đổi khoá K" thử CẢ HAI chiều (soát 1: T13 chỉ bật).
- NGUYÊN TẮC (K5/K7, đề xuất): form quầy sửa chung dữ liệu với App chỉ gửi ô đã đổi (soát 1: HoSoKhach gửi cả form → xoá hoá đơn khách vừa nhập);
  đổi `catch` từ "mặc định" sang "báo lỗi" thì tách 404 = trạng thái hợp lệ (soát 2: công tắc bị ẩn mãi sau khôi phục sao lưu cũ).
- NGUYÊN TẮC (K2, đề xuất): bộ kiểm đỏ chập chờn mà chạy riêng xanh → canh `/proc` ai ghi file (mtime + fd + chuỗi cha) trước khi kết luận; nhìn cả móc của phiên.
- BỎ: dòng `SỐ CA` thiếu tiền tố `cong_cu/` — cổng A16 đã bắt, sửa một lần. Người gác chặn `grep -r .`, `sed -i`, `git stash`, chạy bài có chữ bí mật trước khi
  commit, `pgrep`/`env`/vòng `while`, mã viết thẳng nhắc file móc — đều theo đúng luật, đã đi đường được phép.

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
- P-8 Form "Sửa thông tin" cũ của quầy (`client/src/pages/Customers.jsx` handleSaveDetail, có từ trước HO-SO-2) luôn gửi `address` → đè địa chỉ khách vừa
  sửa trên App (PUT /toi `dia_chi`). Việc sau: chỉ gửi ô đã đổi (cách HoSoKhach.jsx làm). Cùng màn có hai nút lưu — cân nhắc gộp.
- P-9 `hoa_don_hien` chỉ gieo ở bước 062; khôi phục bản sao lưu cũ hơn 062 làm mất dòng → máy chủ và màn Cài đặt đều coi là TẮT (đúng mặc định), bật lại
  được. Không gieo lúc khởi động để giữ một chỗ.
- P-10 Móc dừng kiem_truoc_khi_dung.cjs chạy bộ kiểm mỗi lần kết thúc lượt; nếu `--day-du` / `cong.js` đang chạy nền thì bài thu_KHNHANHPOS1 (và
  các bài REPL_ID) ghi `data/pos_thu.db` giữa cửa sổ `thu_gia_lap` → A2 đỏ oan (xem "Kiểm cuối"). Ngoài Phạm vi; đề xuất ở `## Bài học`.
- P-11 Thân yêu cầu PUT /toi / PUT ho-so không phải đối tượng có thể ra 500 (soát bảo mật ghi chú, không phải lỗ) — kiểm kiểu thân ở cửa khi chạm tới.
HEAD ĐÃ KIỂM: b1d89ae3

## Chat bàn 45 soát lần cuối (04.12)
- Gộp main sau NGHI-LE-1 (#141), GIAO-MA-TAI-1 (#142), DANH-GIA-1 (#143): xung đột hợp đồng + dist. Hợp đồng đánh lại v27 → **v30** (PHIEN_BAN, DOC_TU_CODE thêm utils/hoSoKhach.js + 062, khối máy đọc, "Ghi chú v30 — email", nhật ký, chú thích email/gioi_tinh/hoa_don); dist dựng lại.
- Chạy lại trên bản ghép: thu_HOSO2 76 · 0; thu_KH1 157 · 0; thu_ANHMON2 26 · 0; thu_HOPDONG_KH 134 · 0; cùng bài của 4 việc kia đều xanh.
- --day-du trên bản ghép đủ 5 việc: PASS 167 · FAIL 1 — FAIL duy nhất thu_NDAPI1 (lỗi môi trường máy soát, y hệt main).
HEAD ĐÃ KIỂM: 276f5925
