# DOISOAT-XULY-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (18.12.2026)
- Nhánh: `viec/DOISOAT-XULY-1`; cây sạch; kho nông (`is-shallow-repository` = true).
- HEAD `edd008e` · FETCH_HEAD `edd008e` — bằng nhau, không kéo.
- `git log --oneline -3`:
  ```
  edd008e PHIEU: DOISOAT-XULY-1 — nút Đã xử lý cho tiền về không tạo được đơn + P25 + tách ô điểm trừ (chờ duyệt kế hoạch)
  257240e Merge pull request #251 from pos-tuquyduong/viec/DIEM-HESO-2
  2d62552 GOP-DIEM-HESO-2: trạng thái sau ghép main + HEAD ĐÃ KIỂM
  ```
- Commit `PHIEU: DOISOAT-XULY-1` có trong lịch sử (`edd008e`).

## Bước 2–3
- Đã đọc: phiếu, CLAUDE.md, KHUON_LOI.md, LUAT_XAY_APP.md, QUYET_DINH_CHU_QUAN.md (tìm theo từ khoá), code vùng sửa (xem `ke_hoach.md` mục 1).
- Người gác chặn 2 lệnh đọc sổ việc (B-MANOI: `python3 -c` nhắc tới `TIEN_DO_POS.json`; B-PHANTICH: `;` sau `python3 dong_tien_do.py`) → đọc lại bằng `grep` + `sed`.
- Kế hoạch: `ke_hoach.md`. Phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** → commit, push, DỪNG.

## Làm tiếp (19.12.2026, `/lam-viec DOISOAT-XULY-1 tiep`)
- Hook mở phiên kéo f18dbc5 → 347e83a. HEAD `347e83a` · FETCH_HEAD `347e83a` — bằng nhau.
- `git log --oneline -3`:
  ```
  347e83a PHIEU: DOISOAT-XULY-1 — chat duyệt kế hoạch
  f18dbc5 DOISOAT-XULY-1: kế hoạch chờ duyệt (nút Đã xử lý tiền về, tách điểm trừ, P25) + trạng thái bước 1
  edd008e PHIEU: DOISOAT-XULY-1 — nút Đã xử lý cho tiền về không tạo được đơn + P25 + tách ô điểm trừ (chờ duyệt kế hoạch)
  ```
- Phiếu mục "Chat duyệt kế hoạch f18dbc5e": Q1–Q5 ĐỒNG Ý; dòng đã xử lý không tính ĐỎ ở mọi nơi qua CÙNG một vị từ (xepDong).

## Bước 4 — bài thử trước
- `cong_cu/thu_DOISOATXULY1.js` (commit 337d446) trên code CHƯA vá: **4 đạt · 43 hỏng** — `bang_chung_do.txt`. 4 ca xanh trên gốc là ca K5 / "không đổi"
  (A3, E1b, A9, D3). Lượt cổng A11 (`dot_bien.py --cay-goc 347e83a`) đỏ cùng các ca.
- Người gác chặn lệnh lưu kết quả bằng `> file; head` (B-PHANTICH) → chạy bài đứng một mình, ghi `bang_chung_do.txt` bằng công cụ Write.

## Bước 5 — sửa code (đúng phương án A của kế hoạch đã duyệt)
- `server/nang_cap/100_tien_ve_xu_ly.js` (mới): bảng `pos_tien_ve_xu_ly` + chỉ mục (su_kien_id, id).
- `server/utils/tienVeDaXuLy.js` (mới): `CACH_XU_LY` (4 cách, MỘT chỗ), `kiemXuLy`, `ghiXuLy` (PIN sau kiểm dữ liệu; INSERT … SELECT có điều kiện
  loại báo + trạng thái mới nhất — chặn đua, `changes` = 0 → 404 / 409), `phienDaXuLy` (Q3).
- `server/routes/reports.js`: `POST /doi-soat/xu-ly` (authenticate + `checkPermission('adjust_balance')`) → 201.
- `server/utils/doiSoat.js`: câu `ds` của `phepTienVe` LEFT JOIN dòng mới nhất (không thêm câu — H2); mọi dòng báo có `su_kien`; `xu_ly` khi mới nhất
  là xu_ly (bỏ `xac_nhan_tay`); mở lại → nối "mở lại bởi … lúc …: …"; `xepDong(…, daXuLy)` → nhóm `da_xu_ly` (MỘT vị từ — chủ quán chốt);
  `kq.da_xu_ly`, `so_luong.da_xu_ly`, `kq.cach_xu_ly`; điểm: `tru_doi_qua` (redeem) cùng câu, `tru_huy = tru − tru_doi_qua`; sửa chú thích :3 và D2.
- `server/routes/thanh-toan.js`: xác nhận tay → 409 `TIEN_VE_DA_XU_LY` khi `phienDaXuLy(p.ma_payos)` (Q3).
- `server/routes/wallets.js`: `reconcileWallet` — chưa có ví và sổ / thưởng / quà = 0 → không INSERT, ba cặp trước / sau đều null (P25, Q4).
- `server/routes/backup.js` (BACKUP_TABLES + BANG_KHONG_KHOI_PHUC), `server/utils/xoaTaiKhoan.js` (CHU_TU_DO `ghi_chu`) — đường song song K4.
- `client/src/components/DoiSoat.jsx`: nhóm thứ tư ĐÃ XỬ LÝ (xám), nút Đã xử lý / Mở lại (su_kien + `adjust_balance`), hàng nhập cách / ghi chú /
  PIN (password), chữ "Đã xử lý bởi … lúc … — cách — ghi chú"; điểm tách hai dòng. `npm run build` → `client/dist`.
- `kiem_tra_truoc_khi_giao.js`: đăng ký bài (`chayBaiThat`).
- Sau vá: **47 đạt · 0 hỏng**.

## Đột biến — `viec/DOISOAT-XULY-1/dot_bien.py` (đối chứng XANH 47 · 0; **21/21 BẮT**, 0 SỐNG / HỎNG / LẠC)
- Lần chạy đầu đối chứng ĐỎ (33 · 14): bản sao thiếu `cong_cu/gia_lap` (doiSoat.js nạp lười `bat_bien.js`) — K2, truy nguyên rồi sửa công cụ
  (khuôn CK-NOIDUNG-1), không đụng bài thử.

| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| nhóm da_xu_ly ở `xepDong` | BV-XL-NHOM | A2b |
| cùng vị từ ở mọi kỳ | VS-XL-KYNGAY | E1a |
| `su_kien` trên dòng báo | BV-XL-SUKIEN | A1 |
| dòng "ghi tiền vượt" không nút (Q5) | VS-XL-VUOT | A9 |
| bỏ `xac_nhan_tay` khi đã xử lý | BV-XL-XNTMAN | A10a |
| PIN chủ quán | BV-XL-PIN | A4a |
| quyền `adjust_balance` | VS-XL-QUYEN | A4g |
| ghi chú cắt trắng ≥ 3 | VS-XL-GHICHU | A4c |
| cách trong danh sách | VS-XL-CACH | A4d |
| điều kiện "chưa xử lý" trong câu ghi | BV-XL-HAILAN | A5a |
| dòng MỚI NHẤT (MAX id) | VS-XL-MOINHAT | A6e |
| chỉ loại báo tiền về không tạo đơn | VS-XL-LOAIBAO | A7a |
| không sửa dòng tiền gốc | VS-XL-SUAGOC | A3 |
| chặn xác nhận tay (Q3) | BV-XL-XNT | A12a |
| màn: nhóm thứ tư | BV-XL-MAN | A11a |
| tách điểm: `redeem` | BV-DIEM-TACH · VS-DIEM-TACH | C1 |
| màn: dòng điểm | BV-DIEM-MAN | C2 |
| P25 không đẻ ví 0đ | BV-P25 | D1 |
| P25 ba cặp null | VS-P25-DEM | D2 |
| P25 sổ ≠ 0 vẫn tạo ví (Q4) | VS-P25 | D3 |

Tên đột biến: BV-XL-NHOM, VS-XL-KYNGAY, BV-XL-SUKIEN, VS-XL-VUOT, BV-XL-XNTMAN, BV-XL-PIN, VS-XL-QUYEN, VS-XL-GHICHU, VS-XL-CACH, BV-XL-HAILAN,
VS-XL-MOINHAT, VS-XL-LOAIBAO, VS-XL-SUAGOC, BV-XL-XNT, BV-XL-MAN, BV-DIEM-TACH, VS-DIEM-TACH, BV-DIEM-MAN, BV-P25, VS-P25-DEM, VS-P25.

## Bộ kiểm lần 1 (`npm test -- --day-du`, HEAD c43d18c) — 239 đạt · 7 hỏng
- Người gác: lệnh `grep` gộp nhiều mẫu bị chặn (B-PHANTICH `$'…'`); `git add -u client/dist` bị chặn (GIT-ADD) → kê tên từng file.
- Lượt đầu in qua `| tail -40` nên mất dòng ✗ phía trên → chạy lại chỉ giữ dòng ✗ (K1: không đoán phần bị cắt).
- Lỗi DO NHÁNH, đã sửa: `thu_KENH1b` B26b (chú thích bước 100 nêu tên bảng sổ sàn → 77a2ba0) · `thu_GIOVN1` A1 M4 (mô tả mở lại dựng giờ dấu cách → ba4d7e4).
  Bài học: đã giao `/ra-soat` TRƯỚC khi bộ kiểm chung chạy xong (người soát bắt — lỗi 3).
- Lỗi MÔI TRƯỜNG (kho nông, `git rev-parse --is-shallow-repository` = true, `git cat-file -t cbbb809` → "Not a valid object name"): `thu_BH2` G1,
  `thu_SAOLUUDEM1` B3, `thu_NDAPI1` A2 — cả ba đọc lịch sử git / so `server/index.js` với commit gốc không có trong bản chụp; nhánh không đụng
  `server/index.js`, `Sales.jsx` hay file của các bài đó. Người gác cấm `git fetch` ngoài bước 1 → không tải thêm lịch sử. CHƯA KIỂM được ở đây.
- Lỗi NGOÀI PHẠM VI: `cong_cu/gia_lap/chay.js` + `thu_gia_lap.js` — kịch bản KB26 → mục `## Câu hỏi` dưới.

## Soát độc lập `/ra-soat` — vòng 1 (agent soát tới HEAD ba4d7e4) — báo cáo nguyên văn
```
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
1. cong_cu/thu_DOISOATXULY1.js:317-327 (A11a–d) và :308-310 (C2) — bài thử màn chỉ dò chuỗi trong mã nguồn (kiểm bản vá CÓ MẶT), không vẽ màn thật.
   Mình đã chạy thử: đổi `{xl && xl.su_kien === l.su_kien && (` → `{false && (` (hàng nhập PIN không bao giờ hiện), `{l.xu_ly && (` → `{false && (`
   (ẩn dòng "Đã xử lý bởi…"), `pin: xl.pin` → `pin: ""` → cả bốn phép A11a–d vẫn ĐÚNG (true,true,true,true).
   Kho đã có tiền lệ vẽ chính màn này: thu_KENH1b.js:565 `veTep('components/DoiSoat.jsx')`. Không đột biến nào phủ hàng nhập, dòng nhãn, thân gửi đi.
   — K3 / E13 / bổ sung 11.11 của KHUON_LOI (BAO-1a: bài thử thành phần giao diện phải khoá nhánh vẽ).
2. server/routes/thanh-toan.js:142-143 — cổng Q3 kiểu "kiểm rồi mới làm": `phienDaXuLy` đọc NGOÀI giao dịch của `chotPhien` (dòng 143).
   Nếu chủ quán bấm "Đã xử lý / đã hoàn ngoài máy" lọt vào giữa hai dòng → vẫn tạo đơn cho khoản đã trả lại.
   LUAT §5 đòi điều kiện chặn đua nằm ngay trong câu ghi. Cách gọn: `chotPhien` đã có móc `suKien: async (tx)` chạy trong giao dịch
   (xuLyTienVe dùng ở thanh-toan.js:251) → kiểm lại `SQL_HANH_DONG = 'xu_ly'` trong đó rồi ném lỗi để huỷ.
   Không có ca thử / đột biến cho đua. Mức: thấp (khe hở vài ms, cần hai người) nhưng nằm trên đường tạo đơn = đường tiền.
   — LUAT §5 / K4 (cổng ghi ở cửa B mà cửa A chỉ đọc ngoài giao dịch).
3. viec/DOISOAT-XULY-1/trang_thai.md — chưa ghi kết quả `npm test`, `--day-du`, `node tu_chay/cong.js chay` (LUAT §6.3), soát bảo mật
   (phiếu ghi "Soát bảo mật: có"), báo cáo 7 mục. Commit 1789dd1 giao soát khi `npm test` còn ĐỎ do chính nhánh:
   - thu_GIOVN1 A1: doiSoat.js:450 mẫu M4 `.replace('T', ' ')` — mình thấy tận mắt trong lượt chạy bộ kiểm.
   - thu_KENH1b B26b: biết qua thông điệp commit 77a2ba0.
   Hai chỗ đã vá trong lúc soát (77a2ba0, ba4d7e4). Trên HEAD: GIOVN1 chạy riêng 61 đạt · 0 hỏng.
   — K6 (không chạy `npm test` trước khi giao) / K1.
4. server/utils/doiSoat.js:432 viết cứng `('chua_khop', 'khong_phien', 'vao_vi')`, trùng tienVeDaXuLy.js:14 `LOAI_BAO`.
   `LOAI_BAO` được export (tienVeDaXuLy.js:56) mà KHÔNG nơi nào import (grep chỉ ra file của nó). Hai nơi giống nhau chỉ nhờ một dòng
   chú thích ("cùng loại với câu ds") = lời dặn, không phải khoá. Thêm loại thứ tư vào Đối soát thì nút hiện ra mà cửa trả 404.
   Cách gọn: doiSoat.js đã require module này (dòng 23) → dùng `IN ${LOAI_BAO}`.
   — C16 / LUAT §2 "một quy tắc một chỗ" / K4.
5. server/utils/tienVeDaXuLy.js:4-5 — chú thích ghi `SQL_HANH_DONG` là "MỘT vị từ cho Đối soát đọc, câu ghi và chặn xác nhận tay".
   Thật ra Đối soát đọc bằng `LEFT JOIN … x.id = ${SQL_MOI_NHAT}` (doiSoat.js:431) rồi so `x_hd === 'xu_ly'` bằng JS (doiSoat.js:449).
   Hành vi giống nhau vì cùng gốc `SQL_MOI_NHAT`, nhưng câu chú thích sai.
   — K1 (nhẹ).

NGHI NGỜ:
- tienVeDaXuLy.js:25 `Object.hasOwn(CACH_XU_LY, cach)` nhận cả giá trị không phải chuỗi (vd `['khac']` → khoá 'khac' → true) rồi đưa mảng
  vào câu INSERT. Có thể ra 500 DOI_SOAT_LOI sau khi đã kiểm PIN — mình CHƯA chạy để xác nhận libsql ném lỗi. Thêm `typeof cach === 'string'`.
- K5 Q3: tienVeDaXuLy.js:52 chặn xác nhận tay nếu BẤT KỲ báo nào của phiên đang "xu_ly".
  - Luồng bị chặn: khách chuyển lệch tiền, đã trả lại, sau đó chuyển đúng mà webhook lỡ → phải "Mở lại" một dòng đã xử lý đúng (đỏ lại)
    mới tạo được đơn. Chủ quán Q3 đã chấp nhận "Mở lại trước", nhưng danh sách K5 của kế hoạch không liệt kê luồng này, không có ca thử.
  - Câu `phienDaXuLy` không ghép `p.cach = 'payos'` như doiSoat.js:430. Một báo payOS `khong_phien` trùng mã với phiên thật sẽ chặn oan —
    hiếm, chưa kiểm.
- reports.js `/doi-soat/xu-ly` chỉ đòi `adjust_balance`, không đòi `view_reports` → ai có quyền chỉnh số dư mà không xem được báo cáo vẫn
  đánh dấu được qua API. Mặc định chỉ chủ quán có quyền này → rủi ro thấp.
- NT5 "tổng không đổi trên dữ liệu cũ": kế hoạch K5#1 hứa so "băm tien + danh sách dòng trước / sau bước nâng cấp" — CHƯA làm.
  Bằng chứng hiện chỉ là E1b (trước / sau đánh dấu, trên code mới) và các bài Đối soát cũ vẫn xanh.
- `tru_huy = tru − tru_doi_qua` là phần còn lại (doiSoat.js, khối return của tongHop).
  - Hôm nay điểm âm chỉ có hai loại: 'adjust' (huỷ đơn orders.js:2151; hoàn / đền / kết thúc gói diemThat.js:166) và 'redeem' (doiQua.js:144).
    Nhãn "huỷ / hoàn đơn" gộp cả đền bù và kết thúc gói.
  - Sau này có loại âm mới thì nó tự rơi vào nhãn này, không ai biết.

NGHIỆM THU:    5/5 mục có bằng chứng (hai mục kèm điểm yếu) · mục thiếu: không có mục trắng
  NT1 nút Đã xử lý / Mở lại — A1, A2a-c, A3, A4a-h, A5a-b, A6a-g, A7a-c, A8a-b, A10a, A12a-b, E1a (thu_DOISOATXULY1.js:161-281).
      Phần màn A11 chỉ dò chuỗi (lỗi 1).
  NT2 không cộng lần hai — B1 (:285-295).
  NT3 tách điểm trừ — C1 số tính tay 5 / 20 / 25 (:299-307), C3 chú thích (:311-313). C2 chỉ dò chuỗi.
  NT4 P25 — D1, D2, D3 (:331-358) + BV-P25 / VS-P25-DEM / VS-P25 đều BẮT.
  NT5 bài Đối soát cũ xanh — E1b. Các bài DOISOAT1, DOISOATNHANH, P3, SEPAY1, TINGEE1, CKNOIDUNG1, KENH1b, KHOIPHUC1 xanh trong lượt
      bộ kiểm của mình; GIOVN1 xanh khi chạy riêng trên HEAD. Thiếu phép so trực tiếp gốc với mới (NGHI NGỜ).

CHƯA SOÁT ĐƯỢC:
- `node tu_chay/cong.js chay` — chưa chạy.
- `npm test` trên HEAD còn 3 FAIL: thu_BH2 ("bad revision cbbb809"), thu_SAOLUUDEM1, thu_NDAPI1. Ba bài này dựa vào lịch sử git / server/index.js,
  mà kho là bản nông (`is-shallow-repository` = true) và nhánh không đụng index.js. Mình CHƯA chạy chúng trên bản gốc để chắc chắn là lỗi môi trường.
- Lượt bộ kiểm cuối của mình chạy trước ba4d7e4. Sau commit đó chỉ chạy riêng GIOVN1, chưa chạy lại toàn bộ.
- `--day-du` đầy đủ: chỉ so tên băm dist bằng một lần build tay.
- Chưa soát bảo mật riêng (phiếu đòi).
- Hành vi trên Turso thật (đua A5b chỉ thử trên libsql file cục bộ).
- Chưa thử màn trên điện thoại.
- Chưa kiểm `api.post` có tự gửi lại khi lỗi mạng không (nếu có thì lần gửi lại báo 409 dù đã ghi xong).

BÀI HỌC:
- KHOÁ: bài thử màn (A11 / C2) phải vẽ DoiSoat.jsx thật theo khuôn veTep của KENH1b, kèm đột biến "nhánh vẽ luôn false" cho từng điều kiện
  (nút, hàng nhập, nhãn) và cho thân yêu cầu gửi đi.
- KHOÁ: trước khi gọi /ra-soat phải có dòng `npm test` xanh trong trang_thai.md — lần này giao soát khi GIOVN1 / KENH1b còn đỏ.
- NGUYÊN TẮC (bổ sung K4 / LUAT §5): cổng ở cửa A dựa trên trạng thái do cửa B ghi → kiểm lại TRONG giao dịch ghi của A (móc suKien),
  có ca + đột biến cho kiểu "kiểm ngoài giao dịch".
- NGUYÊN TẮC (C16): đã export hằng SQL làm vị từ chung thì mọi nơi đọc phải nội suy hằng đó; grep "export mà không ai import" là dấu hiệu
  hai vị từ đang lệch nhau.
```

## Vòng sửa 1 (sau `/ra-soat` vòng 1)
- Lỗi 1 → bài thử VẼ THẬT `DoiSoat.jsx` (esbuild + React, khuôn `veTep` của KENH1b, thêm thay trạng thái đầu theo giá trị khởi tạo): A11a nhóm, A11b nhãn,
  A11c nút đúng dòng, A11e không quyền thì không nút, A11f hàng nhập ngay dưới dòng + cách từ `kq.cach_xu_ly` + ô PIN password, A11g chỉ dòng đang bấm / Mở
  lại không chọn cách, A11d thân gửi (hàm thuần `thanXuLy` export từ màn) + C2 vẽ tháng. Đột biến BV-MAN-NUT, VS-MAN-NUT-MOI-DONG, VS-MAN-QUYEN, BV-MAN-NHAN,
  BV-MAN-HANG, VS-MAN-HANG-MOI-DONG, VS-MAN-PIN-CHU, VS-MAN-CACH, BV-MAN-PIN, VS-MAN-URL.
- Lỗi 2 → Q3 kiểm TRONG giao dịch chốt (móc `suKien` của chotPhien, cờ `chanGiua` → 409). Ca A12c: trigger SQLite ghi dòng "xu_ly" đúng lúc câu chốt phiên
  chạy (đua tất định). Kiểm sớm ngoài giao dịch đã BỎ: đột biến bỏ nó vẫn xanh cả A12d (phiên đã xử lý + hết hàng thật — lô tạm hết hạn) với đối chứng A12e
  (phiên chưa xử lý + hết hàng → hoàn tay như cũ) — câu chốt phiên chạy trước phần trừ kho, nên một phép trong giao dịch phủ cả hai đường. Đột biến
  BV-XL-XNT (bỏ phép) → A12a, VS-XL-XNT-NGOAI-GD (đọc ngoài giao dịch) → A12c, VS-XL-XNT-CHI-GIUA (bỏ trả 409) → A12a.
- Lỗi 3 → mục này + bộ kiểm chạy lại (dưới).
- Lỗi 4 → `doiSoat.js` nội suy `LOAI_BAO` (một danh sách loại báo). Lỗi 5 → sửa chú thích `tienVeDaXuLy.js`.
- Nghi ngờ `cach` không phải chuỗi → kiểm `typeof cach === 'string'`; ca A4i (trước vá: 400 THAM_SO_SQL_SAI sau khi đã tốn lượt PIN — đột biến
  VS-XL-CACH-KIEU cho thấy). Các nghi ngờ còn lại → `## Phát hiện`.
- Bài thử: gốc 5 đạt · 49 hỏng → HEAD 54 đạt · 0 hỏng (`bang_chung_do.txt`, SỐ CA 54).
- Đột biến (đối chứng XANH 54 · 0): **34/34 BẮT** — 21 cũ (BV-XL-XNT nay là phép trong giao dịch) + VS-XL-CACH-KIEU, VS-XL-XNT-NGOAI-GD, VS-XL-XNT-CHI-GIUA
  và 10 đột biến màn ở trên.

Tên đột biến (đầy đủ, sau vòng 1): BV-XL-NHOM, VS-XL-KYNGAY, BV-XL-SUKIEN, VS-XL-VUOT, BV-XL-XNTMAN, BV-XL-PIN, VS-XL-QUYEN, VS-XL-GHICHU, VS-XL-CACH,
BV-XL-HAILAN, VS-XL-MOINHAT, VS-XL-LOAIBAO, VS-XL-SUAGOC, BV-XL-XNT, VS-XL-XNT-NGOAI-GD, VS-XL-XNT-CHI-GIUA, VS-XL-CACH-KIEU, BV-XL-MAN, BV-MAN-NUT,
VS-MAN-NUT-MOI-DONG, VS-MAN-QUYEN, BV-MAN-NHAN, BV-MAN-HANG, VS-MAN-HANG-MOI-DONG, VS-MAN-PIN-CHU, VS-MAN-CACH, BV-MAN-PIN, VS-MAN-URL, BV-DIEM-TACH,
VS-DIEM-TACH, BV-DIEM-MAN, BV-P25, VS-P25-DEM, VS-P25.

| Chỗ vá (thêm ở vòng 1) | Đột biến | Ca bắt |
|---|---|---|
| Q3 kiểm trong giao dịch chốt | BV-XL-XNT · VS-XL-XNT-NGOAI-GD · VS-XL-XNT-CHI-GIUA | A12a · A12c · A12a |
| cách phải là chuỗi | VS-XL-CACH-KIEU | A4i |
| nút chỉ dòng có su_kien + quyền | BV-MAN-NUT · VS-MAN-NUT-MOI-DONG · VS-MAN-QUYEN | A11c · A11c · A11e |
| nhãn "Đã xử lý bởi…" | BV-MAN-NHAN | A11b |
| hàng nhập đúng dòng, PIN password, cách từ máy chủ | BV-MAN-HANG · VS-MAN-HANG-MOI-DONG · VS-MAN-PIN-CHU · VS-MAN-CACH | A11f |
| thân gửi + cửa | BV-MAN-PIN · VS-MAN-URL | A11d |

## Bộ kiểm lần 2 (`npm test -- --day-du`, HEAD 2cb366e, sau vòng sửa 1) — PASS 241 · FAIL 5 · CẢNH BÁO 2
- Không còn lỗi do nhánh. Năm dòng ✗ còn lại, nguyên văn:
  - `thu_BH2` G1 — `fatal: bad revision 'cbbb809..HEAD'` (kho nông, môi trường).
  - `thu_SAOLUUDEM1` B3 — "không đo được" (kho nông, môi trường).
  - `thu_NDAPI1` A2 — "cũ 0 khớp 0" (không có bản gốc để so, môi trường; nhánh không đụng `server/index.js`).
  - `cong_cu/gia_lap/chay.js` + `cong_cu/thu_gia_lap.js` — KB26 → `## Câu hỏi`.
- `node tu_chay/cong.js tinh . edd008e^ HEAD viec/DOISOAT-XULY-1`: chỉ còn ✗ [A19] (chưa tới 11.4) và ✗ [A20] (chưa tới bước 8b soát bảo mật) — bình thường ở bước này.
- CHƯA chạy: `node tu_chay/cong.js chay`, `/ra-soat` vòng 2, `/soat-bao-mat` — làm sau khi chủ quán trả lời câu hỏi KB26 (sửa KB26 đổi bài thử, phải soát lại).

## Phát hiện
- `congCuaKhoa` gắn nhãn dòng báo `tay:<phiên>` là "payOS mã …" (đã ghi ở kế hoạch) — ngoài mục tiêu phiếu, không sửa.
- Q3 chặn khi BẤT KỲ báo nào của phiên đang "Đã xử lý" (người soát vòng 1): phiên có một khoản lệch đã trả lại, rồi khoản đúng về mà webhook lỡ →
  phải "Mở lại" dòng đã xử lý mới xác nhận tay được. Đúng chữ chủ quán Q3 ("muốn tạo đơn thì Mở lại trước"); ghi để chủ quán biết.
- `phienDaXuLy` không ghép `cach = 'payos'` như câu đọc Đối soát: một báo `khong_phien` trùng mã với phiên thật chặn oan — hiếm (người soát), chưa có ca.
- Cửa `/doi-soat/xu-ly` chỉ đòi `adjust_balance` (Q1), không đòi thêm `view_reports` — mặc định chỉ chủ quán có quyền này.
- "Trừ do huỷ / hoàn đơn" = tổng trừ − đổi quà: gồm mọi điểm âm không phải đổi quà (hôm nay: 'adjust' của huỷ đơn, hoàn, đền, kết thúc gói). Loại điểm
  âm mới sau này sẽ tự rơi vào dòng này.

## Câu hỏi
**KB26 của giả lập khoá hành vi cũ mà P25 (chủ quán đã duyệt) đổi — file nằm NGOÀI Phạm vi.**
- `cong_cu/gia_lap/kich_ban.js:626-631` (kịch bản "đối soát ví khách chưa có ví…") đòi: khách CHỈ CÓ NỢ, chưa có ví → `/wallets/:sdt/reconcile`
  trả 200 **và ví được tạo** = tổng sổ (0đ). P25 + Q4 của phiếu (đã duyệt) làm đúng điều ngược lại: không đẻ ví 0đ. Kết quả: `cong_cu/gia_lap/chay.js`
  và `cong_cu/thu_gia_lap.js` đỏ đúng một lệch — `KB26 → … có ví trước: 0 · HTTP 200 · ví null · sổ 0`.
- Phạm vi chỉ có `cong_cu/gia_lap/bat_bien.js` + `cong_cu/thu_gia_lap.js`, không có `cong_cu/gia_lap/kich_ban.js` → máy không tự sửa.
- **Đề xuất:** thêm `cong_cu/gia_lap/kich_ban.js` vào Phạm vi. Máy chỉ sửa đúng một câu `c.mong` của KB26 thành: khách nợ chưa có ví → 200 và **KHÔNG**
  tạo ví (`ds.balance_before === null && ds.balance_after === null && !vi`). Đây là bài sửa vì hành vi đã được duyệt đổi (LUAT §6.8): bản mới đỏ trên gốc
  (gốc tạo ví), xanh trên code mới; ghi `SỐ CA` như luật. Bạn chỉ cần trả lời "đồng ý thêm kich_ban.js".

## Câu hỏi (cũ — đã trả lời ở phiếu)
Xem `ke_hoach.md` mục 7 (Q1–Q5) — mỗi câu có đề xuất của máy; chủ quán chỉ cần xác nhận hoặc chọn khác.
