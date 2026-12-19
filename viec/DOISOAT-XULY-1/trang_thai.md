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

## Làm tiếp lần 2 (19.12.2026 — chủ quán trả lời câu hỏi KB26)
- Hook mở phiên kéo e6a03fe → 04392db (đi thẳng, không lệch). HEAD `04392db` · FETCH_HEAD `04392db` — bằng nhau; mọi commit của máy đã có trên origin từ trước
  nên KHÔNG cần rebase (lời dặn "rebase commit của mình lên" không có gì để làm).
- `git log --oneline -3`:
  ```
  04392db PHIEU: DOISOAT-XULY-1 — thêm cong_cu/gia_lap/kich_ban.js vào Phạm vi (KB26 theo P25)
  e6a03fe DOISOAT-XULY-1: trạng thái — báo cáo soát vòng 1 nguyên văn, vòng sửa 1 (34/34 BẮT), bộ kiểm 241 · 5, Câu hỏi KB26
  1fd1482 DOISOAT-XULY-1: bằng chứng đỏ vòng 1 — gốc 5 · 49, HEAD 54 · 0, SỐ CA 54
  ```
- Người gác chặn: `memory_list` (CC-LA); `for` / `until` / `pgrep` (B-CHUONGTRINH — chờ bộ kiểm nền bằng `sleep`); chạy bài thử chưa commit có cụm bí mật của bài
  (B-BIMAT-CHU → commit trước rồi chạy; lệnh ghi trạng thái nhắc tới cụm đó cũng bị chặn → ghi qua file nháp); lệnh gộp python + node (B-PHANTICH → tách lệnh).

## KB26 — sửa theo P25 (c4c8d71) — bài sửa vì hành vi đã duyệt đổi (LUAT §6.8)
- `cong_cu/gia_lap/kich_ban.js:626-632`: câu `c.mong` đổi thành "đối soát khách nợ CHƯA có ví → 200, KHÔNG tạo ví (P25)" —
  `coVi === 0 && ds.status === 200 && ds.balance_before === null && ds.balance_after === null && !vi`.
- Gốc 347e83a + kich_ban mới: `chay.js` ✗ KB26 (`ví {"balance":0}`), "KHÔNG ĐẠT (1 lệch)"; `thu_gia_lap.js` 209 đạt · 1 hỏng → HEAD: ĐẠT; 210 · 0.
  `SỐ CA cong_cu/gia_lap/chay.js: 33` · `SỐ CA cong_cu/thu_gia_lap.js: 210` (`bang_chung_do.txt`).

## Bộ kiểm lần 3 (`npm test -- --day-du`, HEAD b0cfe97, sau KB26) — PASS 243 · FAIL 3 · CẢNH BÁO 2
- Ba dòng ✗ còn lại đều kho nông (thiếu cbbb809): `thu_BH2` G1 ("bad revision 'cbbb809..HEAD'"), `thu_SAOLUUDEM1` B3 ("không đo được"), `thu_NDAPI1` A2 ("cũ 0 khớp 0").
  Giả lập (`chay.js`, `thu_gia_lap.js`) xanh.

## Soát độc lập `/ra-soat` — vòng 2 (agent soát tới HEAD b0cfe97) — báo cáo nguyên văn
```
Vòng soát 2 cho nhánh viec/DOISOAT-XULY-1, soát tới HEAD b0cfe97: KHÔNG ĐẠT, nhưng chỉ còn lỗi nhẹ. Năm lỗi của vòng 1 đã sửa thật (mình đọc code từng chỗ). Mình tự cài thêm đột biến thì có 2 chỗ trên màn và 1 vế của P25 vẫn sống. Không có lỗi tiền hay bảo mật mới.

KHÔNG ĐẠT

**Năm lỗi vòng 1 — mình đọc code, không dựa vào trang_thai**
1. Bài thử màn: đã vẽ thật `DoiSoat.jsx` (`cong_cu/thu_DOISOATXULY1.js:62-95`, các ca A11a–g và C2). ĐÃ SỬA. Phần xử lý khi bấm nút thì chưa phủ (lỗi 1 dưới).
2. Q3 (chặn xác nhận tay khi tiền về đã xử lý): đã kiểm TRONG giao dịch chốt, qua móc `suKien` (`thanh-toan.js:144-148`).
   - Mình đối chiếu `giuCho.js:201-207` và `orders.js:1174`: câu chốt phiên chạy trước phần trừ kho (`orders.js:1295`).
   - Khi bị chặn: lỗi ném ra → `orders.js:1465-1469` huỷ giao dịch → route trả 409.
   - Ca A12c dùng trigger để giả cảnh đánh dấu xen giữa, đỏ tất định. ĐÃ SỬA.
3. trang_thai đã ghi `npm test` (lỗi do nhánh sửa ở 77a2ba0 và ba4d7e4). Phần còn lại vẫn mở — xem lỗi 4.
4. `doiSoat.js:432` nay dùng chung danh sách loại báo `${LOAI_BAO}`. ĐÃ SỬA.
5. Chú thích `tienVeDaXuLy.js:1-7` nay khớp code. ĐÃ SỬA.

**Mình tự chạy**
- `node cong_cu/thu_DOISOATXULY1.js`: 54 đạt · 0 hỏng.
- `python3 viec/DOISOAT-XULY-1/dot_bien.py`: đối chứng xanh 54 · 0, BẮT 34/34.
- `node kiem_tra_truoc_khi_giao.js --day-du`: PASS 243 · FAIL 3 · CẢNH BÁO 2.
  - FAIL 3 đều do kho nông: BH2 G1, SAOLUUDEM1 B3, NDAPI1 A2. Mình đọc `thu_BH2.js:255-265`: G1 chỉ xét commit có tiêu đề "BH-2:", và nhánh không đụng `server/index.js`.
  - D5 "dist đã commit KHỚP với src" ✓; `thu_gia_lap` ✓ (83,6 s); `gia_lap/chay.js` ✓; KB26 xanh.
  - Hai cảnh báo nằm ở file nhánh không đụng (`packages.js:201`, các chú thích số dòng cứng).
- `node tu_chay/cong.js tinh . edd008e^ HEAD viec/DOISOAT-XULY-1`: chỉ còn ✗ A19 và A20 — đúng ở bước này.

LỖI TÌM ĐƯỢC:
1. `client/src/components/DoiSoat.jsx:176` (nút "Đã xử lý" / "Mở lại") và `:193` (nút "Ghi") — phần xử lý khi bấm không có ca nào khoá — K3 (bổ sung 11.11, BAO-1a: phải khoá nhánh vẽ).
   - Mình tự cài đột biến bằng chính hàm `chay()` của `dot_bien.py` (script ở `/tmp/claude-0/s/701984655832/scratchpad/soat2/db2.py`):
     - S-NUT-HANHDONG: đổi `hanh_dong: l.xu_ly ? 'mo_lai' : 'xu_ly'` thành `hanh_dong: 'xu_ly'` → bài xanh trọn (SỐNG). Hậu quả thật: bấm "Mở lại" gửi `xu_ly`, máy chủ trả 409, chủ quán không mở lại được từ màn — đây là một vế của NT1.
     - S-NUT-GHI: đổi `onClick={luuXuLy}` thành `onClick={() => {}}` → SỐNG.
   - Cách gọn: tách hàm thuần `moHang(l)` (như `thanXuLy` đã làm), bài thử gọi thẳng hàm đó, kèm đột biến. Phép dò chuỗi `ghi(thanXuLy(xl)…)` ở `thu_DOISOATXULY1.js:399` cũng không bảo đảm nút Ghi gọi `luuXuLy`.
2. `server/routes/wallets.js:325` — vế `!thuongSum && !quaSum` của P25 không có ca, không có đột biến — K3 (VI-ME-1: chặn ở máy chủ phải có đột biến cho từng vế). Phiếu cũng ghi "Đột biến mỗi vế".
   - Đột biến S-P25-THUONG: thay điều kiện bằng `!Number(ledgerSum)` → SỐNG.
   - Hậu quả: khách chưa có ví, tổng sổ 0 nhưng ngăn thưởng hoặc ngăn quà ≠ 0, sẽ không được tạo ví — trái Q4 ("sổ lệch thật thì vẫn tạo đúng số").
   - Vá: thêm một ca vào D3 (chưa ví, `amount` 0, `thuong` ≠ 0 → phải tạo ví) và một đột biến. Đây là đường ví nên không xếp nhẹ hẳn.
3. `server/utils/tienVeDaXuLy.js:31` — `ghiChu.slice(0, GHI_CHU_TOI_DA)` không có ca — K3 nhẹ. Đột biến bỏ phần cắt 200 ký tự → SỐNG.
4. `viec/DOISOAT-XULY-1/trang_thai.md` đã cũ so với HEAD — K1 / LUAT §6.3. Bên gọi đã nói sẽ làm phần này sau, mình vẫn ghi để không sót.
   - `## Câu hỏi` KB26 vẫn để như chưa trả lời, dù 04392db đã thêm `kich_ban.js` vào Phạm vi và c4c8d71 đã sửa.
   - Mục bộ kiểm còn ghi `chay.js` / `thu_gia_lap.js` ✗ và "PASS 241 · FAIL 5"; thực tế nay 243 · 3.
   - Chưa có dòng nào về sửa KB26 (bằng chứng chỉ nằm ở `bang_chung_do.txt`).
   - Chưa có kết quả `node tu_chay/cong.js chay`, chưa có "SOÁT BẢO MẬT", chưa có báo cáo 7 mục.
   - Nghi ngờ NT5 của vòng 1 (kế hoạch K5#1, `ke_hoach.md:106`: "băm `tien` + danh sách dòng trước / sau bước nâng cấp") không có trong bài thử, cũng không được chép sang `## Phát hiện`. trang_thai lại nói "các nghi ngờ còn lại → Phát hiện".
5. `server/utils/tienVeDaXuLy.js:18` — chú thích "cùng mức CAN_LY_DO của /wallets/adjust" chỉ đúng phần tối thiểu 3 ký tự. Adjust không có trần 200 (`wallets.js:258`). Quy tắc "≥ 3 ký tự" bị chép lại chứ không gọi chung một hàm — K1 nhẹ, LUAT §2 "một quy tắc một hàm".

NGHI NGỜ:
- `tienVeDaXuLy.js:52`: vế `s.ket_qua IN ${LOAI_BAO}` trong `phienDaXuLy` thừa.
  - Đột biến bỏ vế này → SỐNG, nhưng đúng là không đổi hành vi: dòng xử lý chỉ ghi được cho báo thuộc LOAI_BAO (`:42`), và không chỗ nào `UPDATE pos_payos_su_kien` (grep server = 0).
  - Không sai, chỉ rườm. Hoặc bỏ đi, hoặc ghi rõ là lưới phòng.
- `thanh-toan.js:146`: chặn bằng cách ném lỗi, nên mỗi lần chặn sẽ in "Create order error" kèm stack (`orders.js:1574`) vào log Render như một lỗi thật. Gây nhiễu log, không sai tiền.
- Ca K5 Q3 (phiên có một khoản lệch đã trả lại, sau đó khoản đúng về mà webhook lỡ → phải "Mở lại" dòng đã xử lý đúng) đã ghi ở Phát hiện, đúng chữ chủ quán Q3, nhưng không có ca thử.
- Chưa vá thêm gì cho hai Phát hiện cũ: `phienDaXuLy` không ghép `cach = 'payos'`; cửa `/doi-soat/xu-ly` không đòi thêm `view_reports`. Cả hai đã được ghi lại.
- Ngân sách phiếu "Vừa (~600 dòng gồm bài thử)": phần code + bài thử + `dot_bien.py` khoảng 850 dòng (bài thử 460, `dot_bien.py` 191).

NGHIỆM THU:    5/5 mục có bằng chứng · mục thiếu: không có mục trắng (NT1 có lỗ ở phần bấm nút trên màn — lỗi 1)
- NT1 (nút Đã xử lý / Mở lại, chủ quán + PIN, xám, mở lại, sổ chỉ thêm): A1, A2a–c, A3, A4a–i, A5a–b, A6a–g, A7a–c, A8a–b, A10a, A12a–e, E1a, A11a–g (`thu_DOISOATXULY1.js:203-392`). Đột biến 34/34 BẮT. Lỗ: phần xử lý khi bấm nút (lỗi 1).
- NT2 (không cộng lần hai): B1 (`:346-357`).
- NT3 (tách điểm trừ, sửa chú thích): C1 với số tính tay 5 + 20 = 25 (`:361-370`), C2 vẽ thật (`:403-405`), C3 (`:371-373`). Chú thích `doiSoat.js:498` đã sửa.
- NT4 (P25): D1, D2, D3 (`:409-436`) và KB26 (`kich_ban.js:626-632`, đỏ trên gốc / xanh trên HEAD theo `bang_chung_do.txt`; giả lập xanh trong lượt `--day-du` của mình). Vế thưởng / quà chưa khoá (lỗi 2).
- NT5 (bài cũ xanh, tổng không đổi trên dữ liệu cũ):
  - `--day-du` của mình: mọi bài Đối soát cũ xanh; E1b (`:249-250`).
  - Phần so trực tiếp gốc với mới không có trong bài. Mình tự đo: gieo dữ liệu đủ loại dòng tiền về (chưa khớp payOS / SePay / Tingee / tay, không thuộc phiên, vào ví, khớp, thất bại) + điểm cộng / huỷ / đổi quà / hết hạn + ví, bảng xử lý để RỖNG.
  - Chạy cây gốc 347e83a và HEAD, 12 kỳ (ngày / tuần / tháng × 4 ngày), so JSON của tiền, các nhóm dòng và số lượng (bỏ hai trường điểm mới) → GIỐNG HỆT.
  - Script ở `/tmp/claude-0/s/701984655832/scratchpad/soat2/gieo.js` và `/tmp/claude-0/s/701984655832/scratchpad/soat2/so_ds.js`. Đây là bằng chứng của mình, chưa phải ca của bài.

Các mục soát khác:
- K4: grep danh sách loại báo viết cứng còn `doiSoat.js:478` (`soHoaDonNgay`) và `donApp.js:441` (`CO_TIEN_VE`). Cả hai là tập khác (không có `khong_phien`), chỉ đọc "có tiền về" để gắn chữ, không xếp nhóm ĐỎ — không cần đổi.
  - `lechToanSo` (`doiSoat.js:534-545`) chỉ chạy bất biến, không chạy phép CK; `bat_bien.js` không đọc `pos_payos_su_kien` (grep = 0) → "một vị từ cho mọi nơi đọc ĐỎ" đúng hôm nay.
  - Đường song song khác đã được xử lý: `backup.js` có trong cả danh sách sao lưu lẫn danh sách không khôi phục; `xoaTaiKhoan.js` có `CHU_TU_DO`.
- K5: các luồng xác nhận tay hợp lệ (phiên chưa có báo, báo chưa xử lý, báo đã mở lại, hết hàng mà chưa xử lý) đều có ca (A12b, A12e). Reconcile khách có ví hoặc sổ ≠ 0 có D3. Không thấy chặn oan mới.
- Đường tiền (P3/P4): cửa xử lý không nhận trường tiền nào; người ghi lấy từ token (`reports.js:467`); PIN chủ quán kiểm sau phần kiểm dữ liệu, trước câu ghi.
- P1: `client/src` sửa lần cuối ở fc0cbab, dist build ở f4d9005; D5 của `--day-du` ✓. (Người gác chặn `npx` nên mình không build riêng ra thư mục tạm được.)

CHƯA SOÁT ĐƯỢC:
- `node tu_chay/cong.js chay` (bản chạy đầy đủ) — chưa chạy, chỉ chạy bản tĩnh `tinh`.
- Soát bảo mật riêng theo phiếu — không thuộc lượt này.
- Đua trên Turso thật — A5b và A12c chỉ chạy trên libsql file cục bộ.
- Màn trên điện thoại thật; tương tác bấm thật — vẽ tĩnh (`renderToStaticMarkup`) không chạy được phần xử lý khi bấm.
- Ba bài kho nông trên kho đầy đủ: mình chỉ đọc code (BH2 G1 chỉ xét commit "BH-2:"), không chạy trên kho đủ lịch sử.
- Bằng chứng đỏ KB26 trên gốc: mình kiểm bằng đọc code (gốc không có nhánh P25 → luôn INSERT ví), không chạy lại `chay.js` trên cây gốc.

BÀI HỌC:
- KHOÁ: bài thử màn vẽ tĩnh phải kèm hàm thuần cho MỌI phần xử lý khi bấm có rẽ nhánh (vd `hanh_dong` theo `l.xu_ly`), cộng đột biến "đổi phần xử lý thành rỗng / hằng". Vòng 1 mới khoá nhánh vẽ và thân gửi, chưa khoá thứ nút gửi đi.
- KHOÁ: ở bước đột biến, đếm số vế của mỗi điều kiện mới thêm và đòi đủ một đột biến cho từng vế. Lần này vế thưởng / quà của P25 lọt, dù phiếu ghi "Đột biến mỗi vế".
- NGUYÊN TẮC (K4 / K1): sau mỗi vòng sửa phải cập nhật lại TOÀN BỘ trang_thai (Câu hỏi đã trả lời, số bộ kiểm, danh sách bài đỏ). Mọi nghi ngờ của vòng soát hoặc mục hứa trong kế hoạch phải hoặc thành ca, hoặc thành một dòng Phát hiện có tên — K5#1 "băm trước / sau" rơi mất cả hai chiều.
- NGUYÊN TẮC (LUAT §2): quy tắc kiểm lý do hoặc ghi chú ≥ 3 ký tự (`CAN_LY_DO`) đã có ở `kiemChinhVi`. Chỗ mới nên gọi chung một hằng hoặc một hàm, không chép số kèm chú thích "cùng mức" (đó là lời dặn, không phải khoá — C16).
```
(Báo cáo còn một đoạn cuối "thông tin về dự án gặp trong lượt này" — ghi chú cho phiên chính về người gác, không phải kết luận soát; không chép.)

## Vòng sửa 2 (sau `/ra-soat` vòng 2)
- Lỗi 1 → bài thử BẤM thật: lượt vẽ ghi lại mọi `<button>` (jsx-runtime thay), mọi lần đặt trạng thái và mọi lời gọi api; bài gọi `onClick` của nút.
  A11h: "Đã xử lý" (báo #5) mở hàng `{su_kien 5, xu_ly}`, "Mở lại" (báo #6) mở `{su_kien 6, mo_lai}`. A11i: "Ghi" → MỘT `api.post('/reports/doi-soat/xu-ly', thân)`;
  mở lại không gửi cách. A11d bỏ phép dò chuỗi mã nguồn (A11i thay, mạnh hơn). Không cần tách hàm `moHang` — bấm thật phủ luôn `onClick={luuXuLy}`.
- Lỗi 2 → D4: chưa ví, sổ tiền 0, ngăn thưởng 3.000 / ngăn quà 4.000 → vẫn tạo ví đúng số (K5, xanh cả trên gốc — gốc tạo mọi ví); đột biến từng vế.
- Lỗi 3 → A6h: ghi chú 282 ký tự sau khi cắt trắng → lưu đúng 200 ký tự đầu.
- Lỗi 4 → mục này + các mục "Làm tiếp lần 2", "KB26", "Bộ kiểm lần 3 / 4", "Soát bảo mật"; Câu hỏi KB26 đánh dấu đã trả lời; NT5 → `## Phát hiện`.
- Lỗi 5 → chú thích `tienVeDaXuLy.js:18` nói đúng nguồn từng mức (tối thiểu theo `kiemChinhVi`, tối đa theo ô nhập). Gom hằng chung → Phát hiện (đụng `wallets.js` ngoài mục tiêu).
- Bài thử: gốc 6 đạt · 52 hỏng → HEAD 58 đạt · 0 hỏng (`SỐ CA cong_cu/thu_DOISOATXULY1.js: 58`). Lần chạy gốc đầu tiên dừng khối A ở A6h (câu đọc sổ thiếu
  `.catch` trên gốc chưa có bảng) → thêm `.catch` như A6e, chạy lại đủ 58 ca. `dot_bien.py --cay-goc` nay luôn in dòng tổng.
- Đột biến (đối chứng XANH 58 · 0): **39/39 BẮT**.

| Chỗ vá (thêm ở vòng 2) | Đột biến | Ca bắt |
|---|---|---|
| nút "Đã xử lý" / "Mở lại" mở hàng đúng hành động | VS-MAN-NUT-HANHDONG | A11h |
| nút "Ghi" gọi luuXuLy | BV-MAN-GHI | A11i |
| cửa gửi đúng `/reports/doi-soat/xu-ly` | VS-MAN-URL (nay bắt ở A11i) | A11i |
| cắt ghi chú 200 ký tự | VS-XL-CAT200 | A6h |
| P25 vế ngăn thưởng / ngăn quà | VS-P25-THUONG · VS-P25-QUA | D4 · D4 |

Tên đột biến (đầy đủ, sau vòng 2): BV-XL-NHOM, VS-XL-KYNGAY, BV-XL-SUKIEN, VS-XL-VUOT, BV-XL-XNTMAN, BV-XL-PIN, VS-XL-QUYEN, VS-XL-GHICHU, VS-XL-CAT200,
VS-XL-CACH, BV-XL-HAILAN, VS-XL-MOINHAT, VS-XL-LOAIBAO, VS-XL-SUAGOC, BV-XL-XNT, VS-XL-XNT-NGOAI-GD, VS-XL-XNT-CHI-GIUA, VS-XL-CACH-KIEU, BV-XL-MAN, BV-MAN-NUT,
VS-MAN-NUT-MOI-DONG, VS-MAN-QUYEN, BV-MAN-NHAN, BV-MAN-HANG, VS-MAN-HANG-MOI-DONG, VS-MAN-PIN-CHU, VS-MAN-CACH, BV-MAN-PIN, VS-MAN-URL, VS-MAN-NUT-HANHDONG,
BV-MAN-GHI, BV-DIEM-TACH, VS-DIEM-TACH, BV-DIEM-MAN, BV-P25, VS-P25-DEM, VS-P25, VS-P25-THUONG, VS-P25-QUA.

## Soát bảo mật (`/soat-bao-mat`, agent soát tới HEAD b0cfe97) — trước lọc 0 lỗ hổng · sau lọc 0 (không cần bước lọc báo nhầm)
```
# Soát bảo mật nhánh `viec/DOISOAT-XULY-1` (edd008e^..b0cfe97, 41 commit)

**Kết luận: Không tìm thấy lỗ hổng** (không có lỗi HIGH hay MEDIUM nào đạt độ tin cậy ≥ 0,8). Mình chỉ đọc code, không sửa file, không commit, không push.

## Những gì đã soát

1. **Cửa mới `POST /api/pos/reports/doi-soat/xu-ly`** (`server/routes/reports.js:223-231`)
   - Cửa yêu cầu `authenticate` và `checkPermission('adjust_balance')`, lại phải có PIN chủ quán (`kiemPinChuQuan`, `server/utils/tienVeDaXuLy.js:39`). PIN chỉ được kiểm sau khi dữ liệu gửi lên đã hợp lệ, theo cùng cách làm của `/wallets/adjust`.
   - Đoán PIN không được: `server/utils/pinChuQuan.js:57-68` giữ chỗ lượt thử bằng một câu ghi có điều kiện. Sai 5 lần thì khoá 15 phút; gửi nhiều lượt cùng lúc cũng chỉ được so tối đa 5 lượt. Vì vậy không phạm tiền lệ "mã ngắn không giới hạn số lần sai".
   - Người ghi (`nguoi`) lấy từ `req.user.username`, không lấy từ thân yêu cầu.
   - Lỗi trả về chỉ có `{error, code}`. Lỗi 500 đi qua `loiDoiSoat` (`reports.js:408-412`) và trả lời chung, không lộ lỗi nội bộ.
   - Cửa này không đụng tiền, ví, đơn hay báo gốc: chỉ INSERT vào sổ chỉ-thêm `pos_tien_ve_xu_ly`.

2. **SQL injection** (`server/utils/tienVeDaXuLy.js`, `server/utils/doiSoat.js:339-340`)
   - Mọi giá trị người dùng (`su_kien_id`, `hanh_dong`, `cach`, `ghi_chu`, `ma_payos`) đều đi qua tham số `?`.
   - Các chỗ chèn thẳng vào câu SQL (`LOAI_BAO`, `SQL_MOI_NHAT`, `SQL_HANH_DONG`) đều là hằng số viết sẵn trong code, không có dữ liệu người dùng.
   - `cach` chỉ được nhận nếu nằm trong danh sách `CACH_XU_LY`, kiểm bằng `Object.hasOwn` nên không lọt khoá kiểu `__proto__`. `hanh_dong` chỉ nhận `xu_ly` / `mo_lai`. `su_kien_id` phải là số nguyên dương.

3. **Chặn xác nhận tay (Q3)** (`server/routes/thanh-toan.js:141-148` cùng `server/utils/giuCho.js:198-207`)
   - Phép kiểm chạy trong cùng giao dịch chốt, qua `vaoGiaoDich` và `them.suKien(tx)`. Nó ném lỗi thì cả giao dịch huỷ và trả 409 `TIEN_VE_DA_XU_LY`.
   - Quyền `xac_nhan_ck_tay` vẫn như cũ. Thay đổi này chỉ siết thêm, không nới quyền nào.

4. **P25 `reconcileWallet`** (`server/routes/wallets.js:320-327`)
   - Chỉ thêm một nhánh trả sớm, không ghi gì, khi khách chưa có ví và sổ ví, thưởng, quà đều bằng 0. Quyền của hai cửa `/:phone/reconcile` và `/reconcile-all` (`adjust_balance`) không đổi. Thay đổi không đụng tới số tiền nào máy khách gửi lên.

5. **Sao lưu / khôi phục** (`server/routes/backup.js:191, 248`)
   - Bảng mới xuất được trong bản sao lưu và nằm trong danh sách KHÔNG khôi phục. Vì vậy không ai dùng được file cũ để xoá dấu "đã xử lý" hay làm sống lại dấu đã mở lại.

6. **Xoá tài khoản** (`server/utils/xoaTaiKhoan.js:497`)
   - `ghi_chu` của bảng mới đã được thêm vào danh sách chữ tự do cần ẩn danh, nên SĐT khách ghi trong ghi chú cũng bị ẩn.

7. **Lộ dữ liệu ở `GET /doi-soat`** (`server/utils/doiSoat.js:349-351, 419-420`)
   - Câu trả lời giờ có thêm `su_kien`, `xu_ly {cach, cach_ten, ghi_chu, nguoi, luc}` và `cach_xu_ly`. Cửa này vẫn đòi quyền `view_reports`. Trong đó không có PIN, khoá hay token nào.
   - Dòng điểm trừ được tách thành `tru_huy` / `tru_doi_qua`. Phần này chỉ đọc và chỉ ra tổng số.

8. **Màn quầy** (`client/src/components/DoiSoat.jsx`)
   - Dùng React, không có `dangerouslySetInnerHTML`, nên `ghi_chu` và `nguoi` hiện ra đều được escape.
   - Ô PIN là `type="password"`, có `autoComplete="off"`. Việc ẩn nút chỉ là ẩn trên màn; máy chủ vẫn tự kiểm quyền thật.
   - `client/dist` là bản build của chính file nguồn này. Mình chưa so băm từng dòng bundle.

9. **`cong_cu/gia_lap/kich_ban.js`, `cong_cu/thu_DOISOATXULY1.js`, `kiem_tra_truoc_khi_giao.js`**: chỉ là bài thử và bộ kiểm, thuộc loại trừ #11. Mình có đọc, không thấy bí mật nào bị ghi cứng.

10. **`server/nang_cap/100_tien_ve_xu_ly.js`**: chỉ chạy `CREATE TABLE/INDEX IF NOT EXISTS`, không có dữ liệu người dùng.

## Ghi chú, không tính là lỗ hổng
- Người có quyền `adjust_balance` cố tình gõ sai PIN 5 lần thì khoá được PIN chủ quán 15 phút. Bộ đếm này dùng chung cho mọi cửa đòi PIN chủ quán. Đây là chặn dịch vụ (loại trừ #1), và chuyện này đã có từ trước nhánh này.
- Chặn xác nhận tay (Q3) chỉ dò các báo tiền về theo `ma_payos` của phiên. Đây là chuyện đúng sai nghiệp vụ chứ không phải lỗ hổng bảo mật, vì cửa vẫn đòi quyền `xac_nhan_ck_tay` như trước.
```
- Sau lần soát này, mã chạy thật chỉ đổi đúng MỘT dòng chú thích (`git diff --stat b0cfe97 HEAD -- server client` → `server/utils/tienVeDaXuLy.js | 2 +-`);
  phần còn lại của vòng sửa 2 là bài thử / đột biến (loại trừ #11) → không soát lại.

SOÁT BẢO MẬT: ĐẠT

## Bộ kiểm lần 4 (`npm test -- --day-du`, HEAD 9a44bb8, sau vòng sửa 2) — PASS 243 · FAIL 3 · CẢNH BÁO 2
- Ba dòng ✗ đều kho nông (BH2 G1, SAOLUUDEM1 B3, NDAPI1 A2 — như lần 3). Không lỗi do nhánh.

## Soát độc lập `/ra-soat` — vòng 3 (agent soát tới HEAD 4e3e02f) — báo cáo nguyên văn
```
Vòng soát 3 (cuối), soát tới HEAD 4e3e02f. Kết luận: KHÔNG ĐẠT.

Năm lỗi vòng 2 đều đã sửa thật: mình đọc code từng chỗ và chạy lại đủ 39 đột biến, BẮT 39/39. Bài thử đỏ trên gốc (6 đạt · 52 hỏng), xanh trên HEAD (58 · 0). Bản build `client/dist` khớp mã nguồn.

Mình tự cài thêm 13 đột biến thì 10 cái sống. Đáng kể nhất:
- **P25:** vế `!wallet` không có ca nào khoá. Đây là đúng loại lỗi vòng 2 đã chỉ ra.
- **Màn Đối soát:** bài thử không khoá ô chọn cách, ô ghi chú, ô PIN.

Code chạy thật không có lỗi tiền mới. Mọi lỗi dưới đây đều là thiếu khoá trong bài thử hoặc hồ sơ sai.

KHÔNG ĐẠT

LỖI TÌM ĐƯỢC:
1. server/routes/wallets.js:325 — P25: vế `!wallet` không có ca, không có đột biến — K3 (VI-ME-1 "đột biến cho TỪNG vế"; bài học KHOÁ vòng 2 "đếm vế").
   - Mình tự cài S3-P25-BO-VI: đổi điều kiện thành `if (!Number(ledgerSum) && !thuongSum && !quaSum)` (script /tmp/claude-0/s/701984655832/scratchpad/soat3/db4.py).
   - Kết quả: thu_DOISOATXULY1 58·0, thu_P26b 104·0, thu_NAP1 91·0 → SỐNG.
     thu_VIQUA1 đỏ 2 ca B4d/B5d nhưng đỏ y hệt cả trên HEAD lẫn cây gốc 347e83a → không phải bị đột biến bắt.
   - Hậu quả nếu vế này mất: khách CÓ ví, tổng sổ / thưởng / quà = 0 mà số dư lưu bị trôi → reconcile trả sớm, không sửa, reconcile-all không đếm.
     Trái nghiệm thu 4 ("khách có ví → như cũ"). D3 (thu_DOISOATXULY1.js:466-475) chỉ có ví sổ 50.000.
   - Cùng chỗ: S3-P25-LEDGER-AM (`!(Number(ledgerSum) > 0)`) SỐNG — không có ca "chưa ví, sổ âm".
   - Vá gọn: thêm ca D5 (topup 10.000 + adjust −10.000, ví có sẵn, rồi UPDATE balance = 5000 → reconcile phải về 0) + đột biến S3-P25-BO-VI.
   - MỨC: NẶNG theo chữ luật (đường ví). Code hiện đúng, chỉ thiếu khoá.

2. client/src/components/DoiSoat.jsx:184 (select cách), :190 (ô ghi chú), :192 (ô PIN), :194 (nút Thôi), :121 (`if (xong) setXl(null)`) — bài thử bấm nút không phủ onChange / đóng hàng nhập — K3 (BAO-1a; KHOÁ vòng 2 "MỌI phần xử lý khi bấm").
   - Đột biến tự cài (/tmp/claude-0/s/701984655832/scratchpad/soat3/db3.py), cả năm SỐNG (bài xanh trọn):
     - S3-SELECT-ONCHANGE: `onChange={() => {}}` trên select. Hậu quả: không chọn được cách → máy chủ trả 400 TIEN_VE_CACH_SAI → chủ quán KHÔNG BAO GIỜ đánh dấu "Đã xử lý" được từ màn.
     - S3-GHICHU-VAO-PIN: ô ghi chú ghi vào pin.
     - S3-PIN-ONCHANGE, S3-THOI, S3-KHONG-DONG.
   - Vá gọn: thu_DOISOATXULY1.js:88 ghi cả `select` / `input` (không chỉ `button`), gọi `onChange({ target: { value } })` rồi so phần tử đặt vào `__dat`.
   - MỨC: NHẸ (giao diện; máy chủ vẫn tự kiểm).

3. server/utils/tienVeDaXuLy.js:30 — ngưỡng ghi chú ≥ 3 chỉ có ca dưới ngưỡng (A4c "  ab "), thiếu ca đúng 3 ký tự — K3 ("so NGƯỠNG → ca ngay trên + ngay dưới").
   - Đột biến S3-TOITHIEU: `GHI_CHU_TOI_THIEU = 6` → SỐNG.
   - MỨC: NHẸ.

4. viec/DOISOAT-XULY-1/trang_thai.md:324 — K1. MỨC: NHẸ.
   - Câu "các mục … 'Bộ kiểm lần 3 / 4'" sai: trong file không có mục "Bộ kiểm lần 4" (grep "Bộ kiểm lần" → chỉ dòng 80, 199, 226).
   - Sau vòng sửa 2 không có dòng `npm test` / `--day-du` nào.
   - Vẫn chưa có `node tu_chay/cong.js chay` (LUAT §6.3) và báo cáo 7 mục.

5. cong_cu/thu_DOISOATXULY1.js:280-281 và tên ca A12c (:288) — K1 (TU-CHAY-6: chú thích là khẳng định). MỨC: NHẸ.
   - Còn nói "đánh dấu XEN GIỮA lúc kiểm sớm và lúc chốt". Phép kiểm sớm đã BỎ ở vòng sửa 1 (trang_thai.md:174; thanh-toan.js:141-148 chỉ còn kiểm trong giao dịch).
   - :14 còn ghi "D1–D3" trong khi đã có D4, A6h, A11h, A11i.

NGHI NGỜ:
- thu_VIQUA1 B4d / B5d đỏ HÔM NAY (12:55 giờ VN 19.12) trên cả HEAD lẫn cây gốc 347e83a (`dot_bien.py --cay-goc 347e83a --bai cong_cu/thu_VIQUA1.js` → 58·2).
  Không do nhánh (nhánh không đụng file của bài). Có vẻ phụ thuộc giờ / ngày. Bộ kiểm toàn bộ chạy lúc này sẽ đỏ thêm 1 bài, ngoài 3 bài kho nông. Chưa truy nguyên.
- S3-PHIEN-LOAIBAO (bỏ `s.ket_qua IN ${LOAI_BAO}` ở tienVeDaXuLy.js:55) SỐNG. Đã ghi là lưới phòng (trang_thai.md:409); không đổi hành vi hôm nay.
- S3-NULL-MOLAI-CACH (dòng mo_lai lưu cả `cach` nếu máy khách gửi) SỐNG. Không ảnh hưởng hiển thị (doiSoat.js:450 không dùng cách của dòng mo_lai).

NGHIỆM THU:    4/5 mục có bằng chứng đủ · mục thiếu: NT4 (một phần)
- NT1 nút Đã xử lý / Mở lại + cách + ghi chú + chủ quán / PIN + xám + mở lại + sổ chỉ thêm: có.
  A1, A2a–c, A3, A4a–i, A5a–b, A6a–h, A7a–c, A8a–b, A10a, A12a–e, E1a, A11a–i (thu_DOISOATXULY1.js:216-445). Lỗ ở giao diện: lỗi 2.
- NT2 không cộng lần hai: có — B1 (:371-381).
- NT3 tách điểm trừ + sửa chú thích: có — C1 số tính tay 5 / 20 / 25 (:385-393), C2 vẽ thật (:442-444), C3 (:394-396).
- NT4 P25 không tạo ví 0đ (+ reconcile-all), khách có ví như cũ: phần chính có (D1, D2, D4, KB26 kich_ban.js:630-632).
  THIẾU phần "khách có ví → như cũ" cho ví có sổ = 0 — lỗi 1.
- NT5 bài Đối soát cũ xanh, tổng không đổi: có.
  - Mình chạy trên HEAD: thu_DOISOAT1 140·0, thu_CKNOIDUNG1 113·0, thu_KHOIPHUC1 61·0; E1b (:262-263).
  - Phần so trực tiếp gốc với mới vẫn chỉ là phép đo của người soát vòng 2 (đã ghi Phát hiện trang_thai.md:406).
- Ca thử "Đột biến mỗi vế": chưa đủ — vế `!wallet` của P25 (lỗi 1).
- Các mục chủ quán duyệt: Q1 (A4f/g, A11e), Q2 (B1, không nút nạp), Q3 (A12a–e), Q4 (D3, D4), Q5 (A9) đều có ca.
  "Một vị từ ĐỎ" = xepDong (doiSoat.js:521-527) + VS-XL-KYNGAY; lechToanSo (:534-545) không chạy phép CK.
  KB26 có bằng chứng đỏ / xanh (bang_chung_do.txt).

Các mục soát khác:
- K3 đã kiểm:
  - `node cong_cu/thu_DOISOATXULY1.js` HEAD 58·0.
  - `dot_bien.py --cay-goc 347e83a` 6·52. Sáu ca xanh trên gốc đều là ca K5, mỗi ca có đột biến riêng bắt.
  - `dot_bien.py`: đối chứng 58·0, BẮT 39/39 (VS-XL-CAT200→A6h, VS-MAN-NUT-HANHDONG→A11h, BV-MAN-GHI→A11i, VS-P25-THUONG / QUA→D4).
  - Cách bấm nút: jsx-runtime thay ở thu_DOISOATXULY1.js:81,86-89; setState ghi lại ở :84-85; api ghi lại ở :92.
    Đã gọi onClick thật và so thân gửi đầy đủ → marker suông không xanh được.
  - Lời gọi api.post nằm trước await nên ghi lại được ngay trong onClick (DoiSoat.jsx:86-90).
- K4: grep `slice(0, GHI_CHU_TOI_DA)` → 1 chỗ. P25 có 4 vế (wallet, ledger, thưởng, quà) → 3 vế có đột biến, vế `!wallet` thiếu (lỗi 1).
  Phần xử lý khi bấm trên màn: 3 nút có khoá, 3 onChange + Thôi + đóng hàng không (lỗi 2).
  Đường đọc nhóm ĐỎ: chỉ chayLuot (doiSoat.js:567-574) chạy phép CK.
- K5: các luồng hợp lệ qua điều kiện mới:
  - Xác nhận tay phiên chưa xử lý (A12e), đã mở lại (A12b), phiên không có ma_payos (tienVeDaXuLy.js:54 trả false).
  - Đánh dấu lại sau khi mở lại (A6g). Đánh dấu dòng CẦN XEM / vao_vi (A8b, B1).
  - Reconcile chưa ví sổ ≠ 0 (D3), thưởng / quà ≠ 0 (D4), ví có sổ ≠ 0 (D3).
  - Không thấy chặn oan mới. Luồng "ví có sổ 0" không có ca (lỗi 1).
- Đường tiền (P3/P4): cửa /doi-soat/xu-ly không nhận trường tiền; người ghi lấy từ req.user.username (reports.js:467); P25 không dùng số từ máy khách. Đạt.
- P1: client/src sửa lần cuối ở fc0cbab, dist ở f4d9005. Mình build ra thư mục tạm → index-CP-2MF8T.js / index-BiKnV3fR.css, TRÙNG client/dist/assets. Đạt.
- Cổng tĩnh `node tu_chay/cong.js tinh . edd008e^ HEAD viec/DOISOAT-XULY-1`: chỉ còn ✗ A19 (HEAD ĐÃ KIỂM — đúng ở bước này). A20 đã qua.
- Đơn giản:
  - DoiSoat.jsx:32 `export const thanXuLy` + ca A11d (thu_DOISOATXULY1.js:424-428) nay thừa: A11i bấm thật và so đúng cùng thân gửi cho cả hai hành động; BV-MAN-PIN cũng làm A11i đỏ.
    Gọn hơn: viết thẳng thân gửi trong luuXuLy, bỏ export và A11d, chuyển mẫu BV-MAN-PIN sang A11i.
  - Vá lỗi 2 chỉ cần mở rộng `ghiNut` (:88) sang select / input, không cần dựng khung mới.
  - Ngân sách ~900 dòng so với ~600 của phiếu: đã ghi Phát hiện.
  - Không có luồng tiền mới cần quy tắc đối soát riêng (việc này chính là Đối soát).

CHƯA SOÁT ĐƯỢC:
- `node tu_chay/cong.js chay` (bản đầy đủ) và `npm test -- --day-du` toàn bộ trên HEAD: không chạy (nặng; máy có thể đang chạy bộ kiểm khác). Mình chỉ chạy riêng 5 bài liên quan + build dist.
- Ba bài kho nông (BH2, SAOLUUDEM1, NDAPI1) trên kho đủ lịch sử.
- Đua trên Turso thật (A5b, A12c chỉ chạy libsql file).
- Màn trên điện thoại thật; tương tác thật của trình duyệt (chỉ có lượt vẽ tĩnh + gọi onClick).
- Nguyên nhân VIQUA1 B4d / B5d đỏ hôm nay.

BÀI HỌC:
- KHOÁ: P25 có 4 vế mà vòng sửa 2 chỉ thêm 2 đột biến. Cổng đột biến nên tự đếm vế của mỗi điều kiện mới thêm (&& / ||) và đòi đủ đột biến "bỏ vế i".
  Đã sót hai vòng liên tiếp (vòng 2: thưởng / quà; vòng 3: `!wallet`).
- KHOÁ: bộ khung bấm màn ghi lại MỌI phần tử có onClick / onChange (button, select, input), mỗi cái một ca.
  "Phủ phần xử lý khi bấm" mà chỉ tính nút thì bỏ sót ô nhập — chính ô nhập quyết định nút Ghi gửi gì.
- NGUYÊN TẮC (K3): ngưỡng độ dài / số lượng ở máy chủ phải có ca đúng ngưỡng được nhận, không chỉ ca dưới ngưỡng bị chặn.
- NGUYÊN TẮC (K1): sau khi bỏ một phép (vd kiểm sớm ngoài giao dịch), grep tên ca + chú thích bài thử còn nhắc tới nó. Trong trang_thai đừng liệt kê mục chưa viết ("lần 4").
```
(Báo cáo còn đoạn cuối "gặp trong lượt này, cho phiên chính" — ghi chú về người gác, không phải kết luận soát; không chép.)

## Vòng sửa 3 (sau `/ra-soat` vòng 3) — vòng sửa cuối được phép (`so_vong_sua_toi_da` = 3)
- Lỗi 1 (thiếu khoá đường ví; code đúng) → D5: khách CÓ ví, sổ topup 10.000 + adjust −10.000, số dư lưu 5.000 → reconcile về 0 (trước 5.000 · sau 0); chưa ví
  mà sổ −3.000 → vẫn tạo ví −3.000. Đột biến VS-P25-BO-VI (bỏ vế `!wallet`), VS-P25-SO-AM (`!(ledger > 0)`). Đủ 4 vế P25 có đột biến: BV-P25 / VS-P25 (sổ tiền),
  VS-P25-THUONG, VS-P25-QUA, VS-P25-BO-VI (+ VS-P25-DEM cho phần trả về).
- Lỗi 2 → lượt vẽ ghi lại cả `select` / `input`; bài gọi `onChange` của từng ô (A11j: chọn cách / gõ ghi chú / gõ PIN — mỗi ô chỉ đổi đúng trường của nó);
  A11k: "Thôi" đặt null; "Ghi" khi api TRẢ VỀ → đặt null (đóng hàng); khi api BÁO LỖI → không đặt null (giữ hàng). Đột biến VS-MAN-CHON-CACH,
  VS-MAN-GHICHU-VAO-PIN, BV-MAN-PIN-NHAP, BV-MAN-THOI, BV-MAN-DONG, VS-MAN-DONG-LUON.
- Lỗi 3 → A4j: lần đánh dấu lại (A6g) gửi ghi chú "  abc  " → nhận 201, lưu "abc" (cặp với A4c "  ab " bị chặn). Đột biến VS-XL-TOITHIEU (3 → 4).
- Lỗi 4 → mục này; mục "Bộ kiểm lần 4" nay có thật (trên); câu "Bộ kiểm lần 3 / 4" ở vòng sửa 2 đúng sau khi thêm. `cong.js chay` + báo cáo 7 mục: cuối file.
- Lỗi 5 → chú thích + tên ca A12c: "xen giữa lúc bắt đầu xác nhận tay và câu chốt" (không còn "kiểm sớm"); đầu bài liệt kê đủ ca thêm sau soát.
- Nghi ngờ VIQUA1 → `## Phát hiện`. Gợi ý "bỏ export thanXuLy + A11d" — KHÔNG làm: đổi `client/src` phải build lại dist cho một việc chỉ gọn bài thử;
  A11d (hàm thuần) vẫn đúng và rẻ — ghi Phát hiện.
- Bài thử: gốc 7 đạt · 55 hỏng → HEAD 62 đạt · 0 hỏng (`SỐ CA cong_cu/thu_DOISOATXULY1.js: 62`). Đột biến (đối chứng XANH 62 · 0): **48/48 BẮT**.

| Chỗ vá (thêm ở vòng 3) | Đột biến | Ca bắt |
|---|---|---|
| P25 vế "chưa có ví" | VS-P25-BO-VI | D5 |
| P25 sổ âm vẫn tạo ví | VS-P25-SO-AM | D5 |
| ô chọn cách / ghi chú / PIN | VS-MAN-CHON-CACH · VS-MAN-GHICHU-VAO-PIN · BV-MAN-PIN-NHAP | A11j |
| nút Thôi / đóng hàng sau khi ghi | BV-MAN-THOI · BV-MAN-DONG · VS-MAN-DONG-LUON | A11k |
| ngưỡng ghi chú 3 ký tự | VS-XL-TOITHIEU | A4j |

Tên đột biến (đầy đủ, sau vòng 3): BV-XL-NHOM, VS-XL-KYNGAY, BV-XL-SUKIEN, VS-XL-VUOT, BV-XL-XNTMAN, BV-XL-PIN, VS-XL-QUYEN, VS-XL-GHICHU, VS-XL-CAT200,
VS-XL-TOITHIEU, VS-XL-CACH, BV-XL-HAILAN, VS-XL-MOINHAT, VS-XL-LOAIBAO, VS-XL-SUAGOC, BV-XL-XNT, VS-XL-XNT-NGOAI-GD, VS-XL-XNT-CHI-GIUA, VS-XL-CACH-KIEU,
BV-XL-MAN, BV-MAN-NUT, VS-MAN-NUT-MOI-DONG, VS-MAN-QUYEN, BV-MAN-NHAN, BV-MAN-HANG, VS-MAN-HANG-MOI-DONG, VS-MAN-PIN-CHU, VS-MAN-CACH, BV-MAN-PIN, VS-MAN-URL,
VS-MAN-NUT-HANHDONG, BV-MAN-GHI, VS-MAN-CHON-CACH, VS-MAN-GHICHU-VAO-PIN, BV-MAN-PIN-NHAP, BV-MAN-THOI, BV-MAN-DONG, VS-MAN-DONG-LUON, BV-DIEM-TACH,
VS-DIEM-TACH, BV-DIEM-MAN, BV-P25, VS-P25-DEM, VS-P25, VS-P25-THUONG, VS-P25-QUA, VS-P25-BO-VI, VS-P25-SO-AM.

## Phát hiện
- `congCuaKhoa` gắn nhãn dòng báo `tay:<phiên>` là "payOS mã …" (đã ghi ở kế hoạch) — ngoài mục tiêu phiếu, không sửa.
- Q3 chặn khi BẤT KỲ báo nào của phiên đang "Đã xử lý" (người soát vòng 1): phiên có một khoản lệch đã trả lại, rồi khoản đúng về mà webhook lỡ →
  phải "Mở lại" dòng đã xử lý mới xác nhận tay được. Đúng chữ chủ quán Q3 ("muốn tạo đơn thì Mở lại trước"); ghi để chủ quán biết.
- `phienDaXuLy` không ghép `cach = 'payos'` như câu đọc Đối soát: một báo `khong_phien` trùng mã với phiên thật chặn oan — hiếm (người soát), chưa có ca.
- Cửa `/doi-soat/xu-ly` chỉ đòi `adjust_balance` (Q1), không đòi thêm `view_reports` — mặc định chỉ chủ quán có quyền này.
- "Trừ do huỷ / hoàn đơn" = tổng trừ − đổi quà: gồm mọi điểm âm không phải đổi quà (hôm nay: 'adjust' của huỷ đơn, hoàn, đền, kết thúc gói). Loại điểm
  âm mới sau này sẽ tự rơi vào dòng này.
- NT5 "tổng không đổi trên dữ liệu cũ" — kế hoạch K5#1 hứa so băm `tien` + danh sách dòng trước / sau bước nâng cấp; bài thử chỉ có E1b (trước / sau đánh dấu
  trên code mới). Người soát vòng 2 tự đo: gieo đủ loại dòng tiền về + điểm + ví, chạy cây gốc 347e83a và HEAD, 12 kỳ, so JSON tiền + nhóm dòng + số lượng
  (bỏ hai trường điểm mới) → GIỐNG HỆT (`/tmp/claude-0/s/701984655832/scratchpad/soat2/gieo.js`, `so_ds.js` — nháp, không vào kho). Chưa thành ca của bài.
- `phienDaXuLy`: vế `s.ket_qua IN ${LOAI_BAO}` không đổi hành vi hôm nay (dòng xử lý chỉ ghi được cho báo thuộc LOAI_BAO; không chỗ nào sửa `ket_qua`) — giữ làm lưới phòng.
- Chặn Q3 bằng ném lỗi trong giao dịch → mỗi lần chặn, `orders.js` ghi "Create order error" kèm stack vào log Render như lỗi thật (nhiễu log, không sai tiền).
- Mức "ghi chú ≥ 3 ký tự" chép số ở `tienVeDaXuLy.js` thay vì dùng chung một hằng với `kiemChinhVi` (`wallets.js:258`) — gom hằng chung để việc sau.
- Ngân sách phiếu "~600 dòng gồm bài thử": thực tế code + bài thử + `dot_bien.py` ≈ 900 dòng (phần lớn là bài thử vẽ / bấm màn và đột biến theo yêu cầu soát).
- `thu_VIQUA1` B4d / B5d đỏ trên cả HEAD lẫn cây gốc 347e83a khi người soát vòng 3 chạy lúc 12:55 giờ VN 19.12 (58 · 2) — nhánh không đụng file của bài; các lượt
  bộ kiểm toàn bộ của máy (lần 3, 4) không thấy đỏ → có vẻ phụ thuộc giờ / ngày. Chưa truy nguyên (ngoài mục tiêu phiếu).
- `export const thanXuLy` (DoiSoat.jsx) + ca A11d nay trùng một phần với A11i (bấm thật so cùng thân gửi). Giữ: bỏ phải đổi `client/src` + build lại dist chỉ để gọn bài thử.
- Dòng `mo_lai` lưu `cach` = null (`tienVeDaXuLy.js` kiemXuLy: `cach = hanhDong === 'xu_ly' ? b.cach : null`), nhưng không ca nào khoá điều đó — đột biến
  "lưu cả cách máy khách gửi" của người soát vòng 3 sống. Không ảnh hưởng hiển thị (Đối soát không đọc cách của dòng mở lại); không thêm ca.

## Câu hỏi (đã trả lời — chủ quán đồng ý thêm `kich_ban.js` vào Phạm vi, commit 04392db; đã sửa ở c4c8d71)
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
