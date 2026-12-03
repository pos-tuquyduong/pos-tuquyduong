# VI-QUA-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (03.12.2026)
- Nhánh: `viec/VI-QUA-1`; cây sạch.
- HEAD `6b369ab` · FETCH_HEAD `6b369ab` — bằng nhau, không kéo.
- `git log --oneline -3`:
  - 6b369ab PHIEU: VI-QUA-1 — qua chao mung trong vi: mot lan, co han, tru truoc, doi soat (Opus, cho duyet ke hoach) — chu quan duyet mau 03.12 14:40 — chat ban 45
  - 883f237 Merge pull request #140 from pos-tuquyduong/viec/BAO-MAT-POS-2
  - e92ff18 Merge pull request #139 from pos-tuquyduong/viec/KHO-SUA-LOAT-2

## Bước 3 — kế hoạch
- `ke_hoach.md` viết xong, agent phụ soát 4 câu (kết quả ghi trong `ke_hoach.md` mục "Soát kế hoạch").
- Phiếu "Chờ duyệt kế hoạch" → commit, push, DỪNG ở bước 3. Câu hỏi mới ở `ke_hoach.md` mục "Câu hỏi" (chép xuống dưới).

## Câu hỏi (bước 3 — ĐÃ TRẢ LỜI)
Q1 CÓ, Q2 CÓ, Q4 chấp nhận — chat duyệt kế hoạch ở a8a670a1 (DUYET-MAU-0312).

## Phiên 03.12 — lệnh "VI-QUA-1 tiep": bước 4–8
### Bước 1 (phiên tiếp)
- HEAD `a8a670a1` · FETCH_HEAD `a8a670a1` — bằng nhau. `git log --oneline -3`: a8a670a1 PHIEU (duyệt kế hoạch) · faf0d978 kế hoạch · 6b369abd PHIEU.
- Kho nông → `git fetch --unshallow origin viec/VI-QUA-1` (bộ kiểm cần lịch sử git).

### Bước 4–6 — bài thử trước, vá sau
- `cong_cu/thu_VIQUA1.js` viết TRƯỚC (f0ccdbbd), chạy trên gốc đỏ; vá server rồi client; số ca cuối 49 (bằng chứng: `bang_chung_do.txt`).
- Chỗ vá chính (file của thay đổi): `server/routes/wallets.js` (ghiVi chia ngăn quà, chotQuaHetHan qua ghiVi, khaDungVi, chotQuaHetHanVi, đối soát giữ ngăn
  quà) · `server/utils/viKhach.js` (phanKhiHoan, quaConHan, sqlQuaHetHan, donKhongDungQua) · `server/utils/quaChaoMung.js` (mới: cài đặt, phatQua, quaCuaKhach)
  · `server/nang_cap/061_qua_chao_mung.js` · `server/utils/khachMoi.js` coDonChuaHuy (Q1: một luật với signup-codes.js) · `server/utils/maKhach.js` gọi
  phatQua sau taoKhach · `server/routes/orders.js` (khaDungVi 3 chỗ kiểm, qua_amount, điểm tính trong giao dịch) · `server/utils/giuCho.js` · `server/utils/
  diemThat.js` · `server/utils/doiSoat.js` soSach · `server/utils/docKhach.js` · `server/utils/lichSuVi.js` · `server/routes/settings.js` (chỉ chủ quán, bật phải
  đủ số) · `server/routes/kh/index.js` (/toi, /vi) · `server/routes/backup.js` · giao diện `client/src/pages/CaiDat/QuaChaoMung.jsx` (mới) + `Settings.jsx`
  + `components/SoSach.jsx`, `client/dist` build lại · `HOP_DONG_API_KH.md` v27 · giả lập `cong_cu/gia_lap/bat_bien.js` (I4 ngăn quà, I8 trừ quà), `kich_ban.js`.
- Bài cũ sửa (danh sách trắng — LUAT §6.7, vẫn so BẰNG): `thu_KH1.js` E1 (/toi 12 trường), `thu_ANHMON2.js` E6, `kiem_tra_truoc_khi_giao.js` danh sách
  LOAI_TINH_VAO_VI 5 → 7 loại; `thu_HOPDONG_KH.js` thêm 2 ca v27. Mỗi bài có dòng đỏ trên gốc + `SỐ CA` trong `bang_chung_do.txt`.
- Bộ kiểm đỏ lần đầu ở 7 phép → đã sửa MÃ (không nới phép, K8): ghi hết hạn trước đây là UPDATE pos_wallets ngoài ghiVi (E12) → nay là một khoản ghiVi loại
  `qua_het_han`; ghiVi đọc `SELECT balance` như phép E12 đòi; tên cột phanKhiHoan theo ngăn (`thuong_tru`) để thu_NAP1 C0b/C0c giữ nguyên; lời gọi
  `tinhDiemDon(tienTinhDiem(` giữ dạng cũ (thu_DIEMTHAT1 A2); điều kiện cộng điểm giữ đúng chữ cũ (neo đột biến M15 của thu_gia_lap).

### Chỗ vá → đột biến (`python3 viec/VI-QUA-1/dot_bien.py`, đối chứng 49/0 xanh)
| Chỗ vá | Đột biến (ca bắt) |
|---|---|
| ghiVi trừ quà TRƯỚC | VS-QUA-SAU (B2a) |
| ghiVi khoá quà với khoản trừ không phải trả đơn / đơn khongQua | VS-KHOA-QUA-CHI-GOI (B6a) · VS-KHONG-AM-CO-QUA (B6a) |
| ghiVi cộng lại theo đơn: phần quà theo tỷ lệ, thưởng kẹp | BV-HOAN-QUA (B4a/b) · VS-HOAN-QUA-NGAN-THUONG (B4a) · VS-HOAN-TRAN (B4d) |
| chốt hết hạn đầu / cuối ghiVi, khi đọc ví | BV-HET-HAN-DAU-GHI (B1e) · BV-HET-HAN-CUOI-GHI (B4c) · BV-HET-HAN-DOC (B1b) |
| khaDungVi bớt quà hết hạn; mốc hạn | BV-KHA-DUNG (B1a) · VS-QUA-HAN-LE (B1a) |
| reconcileWallet giữ ngăn quà | BV-DOI-SOAT-QUA (C1c) |
| đơn gói / thẻ / nạp không dùng quà | VS-GOI-QUA (B3a) · BV-GOI-QUA-HAI-LOP (B3a) |
| đơn lưu qua_amount | BV-QUA-DON-CONG · BV-QUA-DON-GHI (B2b) |
| điểm không tính phần quà (tạo / hoàn / mã bill) | VS-DIEM-QUA (B5a) · VS-DIEM-HOAN-QUA (B5b) · BV-DIEM-BILL (B5d) |
| phát quà khi đăng ký App, khách mới thật, một lần, hạn | BV-PHAT (A2a) · BV-KHACH-DA-MUA (A2b) · VS-DON-HUY-TINH (A2c) · VS-DAU-CHANGES (A2e) · BV-TAT (A2h) · VS-HAN-NGAY (A2a) |
| cài đặt chỉ chủ quán, bật phải đủ số | BV-CAI-DAT-OWNER (A1c) · BV-CAI-DAT-BAT-THIEU (A1b/d) |
| sổ sách: doanh thu thật, giữ hộ bớt quà hết hạn, kỳ cũ | VS-DOANH-THU (C1a) · VS-SO-SACH-HET (C1b) · VS-SO-SACH-KY-CU (C1e) |
| phiên giữ ví (giuCho), số dư màn quầy (docKhach) | BV-GIU-CHO (G1a) · BV-DOC-KHACH (G2a) |
| App /toi, /vi | BV-KH-TOI (D1a) · BV-KH-VI-LOAI (D1b) |
| sao lưu không khôi phục dấu đã nhận; bước 061 | BV-SAO-LUU-KHOI-PHUC (M3) · BV-061-DON (M1) |

### Bước 8 — soát độc lập lần 1 (agent phụ, chép nguyên)
```
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
1. server/utils/doiSoat.js:183-202 (soSach): hetChuaGhi đọc pos_wallets.qua HÔM NAY để bớt quà hết hạn khỏi "giữ hộ" của kỳ cũ — xem lại kỳ cũ sau khi ví
   bị chốt (dòng qua_het_han mang ngày hôm nay) thì số kỳ cũ tăng 30.000. Bài C1b chỉ có kỳ = hôm nay. K3 + K4. NHẸ (chỉ đọc).
2. server/utils/giuCho.js:100-101 và server/utils/docKhach.js:17-19: hai chỗ vá không có ca thử, không có đột biến; bài dùng donCu bỏ qua taoPhien; ca C18 kế hoạch
   bị bỏ không ghi. K3. NẶNG về bằng chứng.
3. viKhach.js quaConHan, docKhach.js:18, doiSoat.js:199: ba biểu thức "quà hết hạn" lệch khi qua > 0 mà qua_het_han NULL (reconcileWallet nhánh INSERT tạo
   được). K4. NHẸ.
4. server/routes/wallets.js:72: chú thích khaDungVi nói ghiVi kiểm khongAm bằng khaDungVi — sai. K1. NHẸ.
5. server/routes/orders.js:1016-1017: chú thích "mọi tính toán NGOÀI transaction" sai sau khi dời phép tính điểm vào giao dịch. K1. NHẸ.
6. HOP_DONG_API_KH.md "Ghi chú v27": ghi thẻ / nạp trả bằng tài khoản thiếu thì SO_DU_KHONG_DU — sai, hai loại đó bị chặn THE_KHONG_TRA_VI /
   NAP_CHI_TIEN_MAT_QR. K1. NHẸ.
7. server/routes/orders.js:26: import dangGiu không còn dùng. NHẸ.
8. trang_thai.md chưa ghi Phát hiện: BanHang/tinh.js không sửa; GET /wallets/:phone không trả qua_chao_mung; ca C17, C18, C21, C31 bỏ; thiếu kết quả
   npm test / --day-du. K6. NHẸ.
NGHI NGỜ: phanKhiHoan tỷ lệ theo phần VÍ (đền bù sau đơn quà + tiền mặt thành toàn quà — đúng khuôn thuongKhiHoan đã duyệt, nên hỏi); ghiVi đọc ví hai câu;
  vòng gọi ghiVi ↔ chotQuaHetHan chặn bằng loai; dấu SĐT dùng chung khoá JWT khách (để /soat-bao-mat xem); quà hết hạn giữa lúc giữ phiên và lúc chốt (kế hoạch
  mục 8 đã chấp nhận); khách chỉ nạp tay (không đơn) vẫn nhận quà (đúng luật VOUCHER-2); sổ sách không có dòng "quà phát / hết hạn trong kỳ".
NGHIỆM THU: 12/14 · thiếu: D1 (thanh toán App trừ quà trước qua phiên), E2 (đột biến cho giuCho.js:101, docKhach.js:18).
CHƯA SOÁT ĐƯỢC: chỉ chạy 4/33 đột biến; không chạy lại bài trên gốc; không chạy thu_KH1, thu_ANHMON2, thu_HUY1, thu_GOI1, thu_DOISOAT1, cong.js; không mở giao
  diện; chưa kiểm Turso thật (bước 061 trên bảng lớn); không thử đường App POST /don có quà.
BÀI HỌC: KHOÁ ca giuCho.taoPhien + đột biến BV-GIU-CHO; KHOÁ ca soSach kỳ cũ trước / sau chốt; KHOÁ đột biến docKhach. NGUYÊN TẮC (K3): bài dựng đơn bằng thân
  hàm bỏ qua lớp giữ chỗ — chỗ vá ở lớp ngoài phải có ca đi đúng lớp đó. NGUYÊN TẮC (K4): luật thời hạn bằng SQL ở nhiều nơi phải là một mẩu dùng chung.
  NGUYÊN TẮC (K3, đối soát): báo cáo theo kỳ không đọc trạng thái hiện tại để sửa số kỳ cũ.
```

### Vòng sửa 1 (theo lần soát 1)
- (1) `doiSoat.js` soSach: quà hết hạn chưa ghi tính TỪ SỔ tới hết `den` (Σ phần quà các dòng ≤ den của ví có hạn ≤ mốc) — ca C1e (đỏ trên c88b18eb,
  xanh sau), đột biến VS-SO-SACH-KY-CU.
- (2) ca G1a/G1b (phiên `POST /thanh-toan/phien` trừ tài khoản — đường quầy + App) và G2a/G2b (`GET /v2/customers/:sđt` — docKhach); đỏ trên gốc a8a670a1
  (G1a, G2a), đột biến BV-GIU-CHO, BV-DOC-KHACH.
- (3) một mẩu SQL `sqlQuaHetHan` (viKhach.js, cạnh quaConHan, cùng nghĩa: hạn NULL = hết) cho docKhach.js + doiSoat.js.
- (4)(5)(6) sửa chú thích wallets.js khaDungVi, orders.js LOY-1, hợp đồng v27 gạch 4. (7) bỏ import dangGiu ở orders.js. (8) ghi Phát hiện dưới.
- Không đổi: ghiVi đọc hai câu — phép E12 của bộ kiểm đòi đúng `tx.queryOne('SELECT balance FROM pos_wallets'`; gộp thì phải sửa bộ kiểm (cấm, §6).
  `tinhDiemDon` tham số thứ ba giữ để lời gọi `tinhDiemDon(tienTinhDiem(` của thu_DIEMTHAT1 A2 còn đúng.

### Bước 8 — soát độc lập lần 2 (agent phụ, chép nguyên)

KHÔNG ĐẠT

Lần soát 2 xác nhận cả 8 lỗi của lần soát 1 đã sửa. Các bài chạy lại đều xanh: `thu_VIQUA1` 49 đạt · 0 hỏng, `--day-du` PASS 164 · FAIL 0, bốn đột biến liên quan bắt đủ 4/4 (VS-SO-SACH-KY-CU, VS-SO-SACH-HET, BV-GIU-CHO, BV-DOC-KHACH). Nhưng lần soát này tìm ra một lỗi mới đụng ví ở chỗ phát quà, và bốn đột biến mình tự dựng vẫn SỐNG. Mình chạy chúng qua hàm `chay` của `dot_bien.py`, kịch bản ở /tmp/claude-0/-home-user-pos-tuquyduong/1cef5bf1-9ec8-55fa-9fdf-132de1077fec/scratchpad/db_rieng.py.

LỖI TÌM ĐƯỢC:
1. server/utils/maKhach.js:212 — `if (t.khach) await phatQua(...)`. Hàm `taoKhach` (khachMoi.js:31) trả `{ khach }` khi tạo mới, và cũng trả `{ trung: true, khach }` khi trùng. Nhánh `loi` thì đã ném lỗi ở dòng 211. Vì vậy `t.khach` luôn đúng, nên điều kiện "chỉ hồ sơ tạo MỚI" mà chú thích hứa không có tác dụng.
   - Hậu quả: quầy tạo hồ sơ cùng SĐT đúng lúc giữa câu đọc `khach` (ngoài giao dịch, dòng ~196) và `taoKhach` → nhánh trùng vẫn phát quà, cho một khách mà ca A2d nói là KHÔNG được nhận.
   - Đột biến bỏ hẳn điều kiện (`await phatQua` trần) SỐNG.
   - Cách sửa: dùng `!t.trung`, thêm ca A2 chạy nhánh trùng.
   - Khuôn K1 + K4 (điều kiện kiểm không cùng biểu thức với điều nó hứa) + K3. Mức NẶNG theo định nghĩa (đụng ví), dù cửa sổ đua rất hẹp.
2. Ca C1e trong cong_cu/thu_VIQUA1.js chỉ so "trước = sau", không so số đúng. Hai đột biến ở server/utils/doiSoat.js:187 SỐNG:
   - `mocHet = den === getToday() ? getNow() : '0000'`: kỳ cũ không bao giờ bớt quà đã hết hạn — giữ hộ hôm qua vẫn tính 30.000 quà đã hết, mà C1e vẫn xanh.
   - `mocHet = getNow()`: bỏ mốc `den`, nên bớt cả quà còn hạn ở cuối kỳ cũ.
   - Vì vậy lỗi 1 của lần soát 1 mới khoá được "ổn định", chưa khoá được "đúng".
   - Cần thêm: (a) ca so giữ hộ kỳ cũ với số tính tay (quà hết hạn trong kỳ thì bị bớt); (b) ca quà còn hạn ở cuối `den` nhưng đã hết hạn lúc xem.
   - Khuôn K3 · NHẸ (báo cáo chỉ đọc).
3. server/utils/viKhach.js:52 — vế `qua_het_han IS NULL` của `sqlQuaHetHan` không có ca nào phủ. Đột biến bỏ vế này SỐNG. Ca ví có quà mà hạn NULL tạo được qua nhánh INSERT của reconcileWallet (wallets.js ~320). K3 · NHẸ.
4. server/routes/wallets.js:366 — `fixed` của reconcile-all chỉ đếm số dư và thưởng, chưa đếm ngăn quà. Ví chỉ lệch ngăn quà sẽ báo "0 ví sửa", và kết quả trả về cũng không có qua_before / qua_after. K4 (khuôn thêm ngăn thưởng của NAP-1) · NHẸ.
5. viec/VI-QUA-1/trang_thai.md vẫn chưa ghi kết quả `npm test` / `--day-du` (grep "PASS" chỉ khớp dòng chép báo cáo lần 1). Mục 8 của lần soát 1 mới sửa một nửa. K6 · NHẸ.
6. server/utils/doiSoat.js:200 — câu `hetChuaGhi` JOIN mọi ví có hạn NULL (tức mọi ví không quà) nên quét cả sổ mỗi lần mở Sổ sách. Thêm `AND t.qua <> 0` thì cùng kết quả mà nhẹ hơn. Mục "đơn giản" · NHẸ.

NGHI NGỜ:
- Chú thích soSach ở doiSoat.js:185 ghi "mỗi SĐT một lần quà nên hạn của ví là hạn của quà". Ca Q4 đã chấp nhận (đổi khoá) có thể phát lần hai vào CÙNG ví, khi đó `COALESCE(qua_het_han)` ghi đè hạn cũ và kỳ cũ tính sai. Hôm nay không có route xoá khách (grep `router.delete` trong customers*.js = 0), nên hiện chưa xảy ra. Khi XOA-TK-1 gộp cần xem lại.
- bang_chung_do.txt: G1a đỏ trên gốc vì "HTTP 400 CACH_KHONG_KHOP", không đỏ đúng câu kết luận. Đột biến BV-GIU-CHO trên HEAD đã bắt đúng G1a nên vẫn đủ căn cứ.
- D1 "thanh toán App trừ quà trước": G1 chỉ thử phần giữ ví (taoPhien), không chốt trọn phiên App rồi xem dòng trừ quà. Hai đường dùng chung ghiVi/taoDonGoc với B2 nên mình suy là đúng, nhưng chưa có ca đi hết đường.

Đã kiểm, không thấy lỗi:
- K4 với `sqlQuaHetHan`: grep `qua_het_han|quaConHan|sqlQuaHetHan` cho thấy chỉ docKhach.js:19 và doiSoat.js:201 dùng SQL. Các lối đọc số dư thô còn lại đều đã ghi trong Phát hiện: reports.js /balance, refunds.js:98, customers-v2.js:168/188, customers.js:172.
- Sổ sách kỳ cũ đúng với các ca: nhiều dòng quà, quà hoàn về rồi chốt hết hạn ngay (dòng refund +X và qua_het_han −X cùng lúc, cộng lại 0), `den` trong tương lai và `den` = hôm nay (mocHet = bây giờ). `chotQuaHetHan` không xoá `qua_het_han` (wallets.js:90, 132 COALESCE), nên câu JOIN vẫn có hạn cũ để so.
- Mọi lối trừ điểm khi hoàn đều đọc `SELECT *` nên có `qua_amount`: refunds.js:172, damages.js:180, packages.js (tienDaTra.js:90), pay-debt orders.js:1528, hoaDon.js:157.
- K5 cài đặt: mọi chỗ client gọi PUT /settings chỉ gửi khoá của nó, không gửi `qua_chao_mung_*`, nên quản lý lưu cài đặt khác không bị 403 oan. `isAdmin` = owner (AuthContext.jsx:75), khớp máy chủ.
- Đường tiền: máy chủ tự tính phần quà trong ghiVi, trong giao dịch, có `khongAm`. Điểm tính trong giao dịch sau khi trừ ví (orders.js:1068–1073), bọc try/catch. Không tin số client gửi.
- P1: client/dist build cùng commit với client/src (1411d72b); `--day-du` so băm dist/src xanh.

NGHIỆM THU: 14/14 mục có bằng chứng, có khiếm khuyết · mục thiếu: không có.
- A1: ca A1a–d; settings.js:140–149; QuaChaoMung.jsx.
- A2: ca A2a–h. Khiếm khuyết lỗi 1.
- B1: ca B1a–e.
- B2: ca B2a–e.
- B3: ca B3a/b. Thẻ / nạp đã chặn bằng loiTienThat (viKhach.js:74–75). Thẻ quà (gift card) chưa có trong code — đã ghi Phát hiện.
- B4: ca B4a–d, có số tính tay.
- B5: ca B5a–d.
- B6: ca B6a. "Xoá tài khoản → quà mất" chỉ thử bằng giả lập A2f.
- C1: ca C1a–e. Khiếm khuyết lỗi 2–3.
- D1: ca D1a–c, G1; hợp đồng v27.
- E1: 49 ca; bằng chứng đỏ trên gốc 8 đạt · 41 hỏng.
- E2: 36 đột biến, nhưng 4 đột biến tự dựng SỐNG (lỗi 1–3).
- E3: phần đã tới lượt (`npm test`, `--day-du`, `/ra-soat`) — `--day-du` mình chạy lại PASS 164 · FAIL 0. `/soat-bao-mat` và `cong.js` chưa tới lượt.
- E4: các bước thử tay có ở phiếu, chờ chủ quán.

CHƯA SOÁT ĐƯỢC:
- Chưa chạy lại toàn bộ 36 đột biến (chỉ 4 liên quan + 4 tự dựng); chưa chạy lại bài trên gốc a8a670a1.
- Chưa chạy `thu_KH1`, `thu_ANHMON2`, `thu_HOPDONG_KH` riêng (chỉ qua `--day-du`), và chưa chạy `cong.js chay`.
- Chưa dựng được ca đua thật cho lỗi 1 (chỉ chứng minh bằng đọc code + đột biến sống).
- Chưa mở giao diện; chưa thử bước 061 trên Turso thật; chưa thử đơn gói giữ ví (gói đang tạm dừng).

BÀI HỌC:
- KHOÁ: ca "trùng hồ sơ lúc đăng ký App (quầy vừa tạo) → KHÔNG quà" + đột biến bỏ điều kiện phát quà.
- KHOÁ: ca sổ sách kỳ cũ so với SỐ TÍNH TAY (quà hết hạn giữa kỳ bị bớt; quà còn hạn ở cuối `den` nhưng đã hết lúc xem thì không bị bớt), không chỉ so "trước = sau".
- NGUYÊN TẮC (K3): ca "ổn định" (A trước = A sau) không khoá được giá trị. Mỗi ca ổn định phải đi kèm một ca so số tuyệt đối, nếu không đột biến "không bao giờ làm gì" vẫn xanh.
- NGUYÊN TẮC (K4/K1): điều kiện gác trên kết quả hàm phải dùng đúng trường phân biệt mà hàm trả (`trung`), không dùng trường có ở mọi nhánh (`khach`). Đọc kiểu trả của hàm được gọi trước khi viết điều kiện.

### Vòng sửa 2 (theo lần soát 2)
- (1) `maKhach.js`: `if (!t.trung) await phatQua(...)` — ca A2i (quầy chèn hồ sơ bằng `co.mocTruocTx` giữa lúc App đọc và ghi; đỏ trên abe95a70:
  quà 30.000), đột biến BV-PHAT-TRUNG đưa lại đúng `if (t.khach)`.
- (2) ca C1f (kỳ −40: quà hết hạn giữa kỳ → giữ hộ {10.000 · nạp 10.000 · quà 0}), C1g (kỳ −50: quà còn hạn hết `den`, nay đã quá → không bớt,
  {30.000 · quà 30.000}), C1f2 (ba kỳ cũ cùng số sau khi chốt hết hạn hôm nay) — số TÍNH TAY; đột biến VS-MOC-KY-CU-KHONG-BOT, VS-MOC-BO-DEN.
- (3) ca C1h (ngăn quà 30.000, hạn NULL → giữ hộ 0, cùng nghĩa quaConHan); đột biến VS-HAN-NULL.
- (4) `wallets.js` reconcileWallet trả `qua_before` / `qua_after`; reconcile-all `fixed` đếm cả ví chỉ lệch ngăn quà — ca C1i, đột biến BV-DEM-DOI-SOAT-QUA.
- (5) kết quả bộ kiểm ghi ở dưới. (6) `doiSoat.js` hetChuaGhi thêm `AND t.qua <> 0` (chỉ cho nhẹ, cùng kết quả — không có đột biến hành vi; neo
  VS-SO-SACH-KY-CU sửa theo chuỗi mới).
- Bộ kiểm sau vòng sửa 2 (03.12.2026, chạy trên code vá): `npm test` PASS 160 · FAIL 0 · CẢNH BÁO 1; `--day-du` PASS 164 · FAIL 0 · CẢNH BÁO 1;
  `thu_VIQUA1` 55 đạt · 0 hỏng; `thu_KH1` 157/0; `thu_HOPDONG_KH` 126/0; `python3 viec/VI-QUA-1/dot_bien.py` đối chứng 55/0 xanh, 41/41 BẮT.

## Phát hiện
- `client/src/pages/BanHang/tinh.js` chưa sửa (kế hoạch mục 3): giỏ có GÓI trả trước sẽ đề nghị trừ cả phần quà → máy chủ 400 SO_DU_KHONG_DU (an toàn,
  không mất tiền). Hôm nay gói tạm dừng mọi lối (GOI_TAM_DUNG) nên không xảy ra; sửa khi mở lại gói.
- `GET /api/pos/wallets/:phone` không trả `qua_chao_mung` như kế hoạch ghi — màn quầy chưa dùng; `kha_dung` đã đúng. Thêm khi màn quầy cần hiện dòng quà.
- Ca kế hoạch bỏ / thay: C17 (App trừ quà qua POST /don) → thay bằng G1 (cùng taoPhien mà App gọi); C18 (giữ ví App đơn gói không giữ quà) KHÔNG làm
  được — gói tạm dừng ở taoDon chiTinh trước khi tới khaDung (CHƯA KIỂM); C21, C31 gộp vào B4 / C1.
- `server/routes/reports.js` /balance, `customers-v2.js` nhánh ví không hồ sơ, `refunds.js:98` hiển thị số dư thô (gồm quà đã hết hạn chưa ghi) — chỉ hiển
  thị; ví có quà luôn có hồ sơ App (đi nhánh docKhach đã sửa).
- `server/utils/donThu.js` (dọn dữ liệu thử) không sửa — bên an toàn.
- Thẻ quà (gift card) chưa có trong code — B3 phần "gift card" chưa có gì để chặn.
- XOA-TK-1 chưa gộp: "xoá tài khoản → quà mất" và "đăng ký lại không nhận lần hai" chỉ thử bằng giả lập đổi SĐT ẩn danh (A2f).
- Nghi ngờ của người soát chuyển chủ quán: đền bù / hoàn một phần đơn trả quà + tiền mặt → phần quà tính theo tỷ lệ phần VÍ đã trừ (khuôn thuongKhiHoan đã
  duyệt), nên đền bù 6.000 cho đơn quà 15.000 + tiền mặt 6.000 vào ví thành quà (có hạn). Đúng kế hoạch đã duyệt; ghi để chủ quán biết.
- (soát 2, nghi ngờ) Q4 đổi khoá có thể phát quà lần hai vào CÙNG ví → `COALESCE(qua_het_han)` ghi đè hạn cũ, Sổ sách kỳ cũ dùng hạn mới. Hôm nay
  không có lối xoá khách; xem lại khi gộp XOA-TK-1.
- (soát 2, nghi ngờ) D1 "App trừ quà trước": G1 thử phần giữ ví (taoPhien), chưa có ca chốt trọn phiên App rồi xem dòng trừ quà (cùng ghiVi /
  taoDonGoc với B2) — CHƯA KIỂM đi hết đường.
- Sổ sách chưa có dòng "quà đã phát trong kỳ" / "quà hết hạn trong kỳ" để khép vòng phát = dùng + hết hạn + còn — đề xuất việc sau (ngoài nghiệm thu C1).
