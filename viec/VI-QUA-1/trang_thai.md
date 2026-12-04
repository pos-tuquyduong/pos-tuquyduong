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

### Bước 8 — soát độc lập lần 3 (LẦN CUỐI, agent phụ, chép nguyên)

KHÔNG ĐẠT

Nói gọn: cả 6 lỗi của lần soát 2 đã sửa đúng. Code tiền, ví và điểm hiện chạy đúng theo những gì mình đọc và chạy. Bộ đột biến của việc bắt đủ 41/41, đối chứng xanh 55/0.

Lần này mình tự dựng 17 đột biến. 10 cái còn SỐNG. Phần lớn là đột biến không đổi hành vi, nhưng có 1 lỗ bằng chứng nằm trên ĐƯỜNG ĐIỂM: ca B5d chỉ dò chữ trong mã nguồn, không thử hành vi. Theo định nghĩa "đụng điểm = NẶNG" nên mình không kết luận ĐẠT. Code hiện đúng — vá chỉ cần thêm một ca thử, không phải sửa code.

**Lỗi của lần soát 2 — đã sửa đúng (có file:dòng):**
- (1) `server/utils/maKhach.js:212` nay là `if (!t.trung) await phatQua(...)`.
  - `khachMoi.js:31` trả `{ trung: true, khach }` khi trùng.
  - Ca A2i dựng đúng cảnh quầy chen giữa lúc App đọc và ghi (`thu_VIQUA1.js:248-257`).
  - Đột biến BV-PHAT-TRUNG đưa lại đúng `if (t.khach)` → BẮT A2i.
- (2) Thêm ca C1f, C1g, C1f2 so với số tính tay. Hai đột biến cũ của mình (đổi `mocHet`) nay đã thành VS-MOC-KY-CU-KHONG-BOT và VS-MOC-BO-DEN, đều BẮT.
- (3) Ca C1h phủ vế hạn NULL; đột biến VS-HAN-NULL BẮT.
- (4) `wallets.js:324` trả `qua_before` / `qua_after`; `wallets.js:366` đếm `fixed` có ngăn quà; ca C1i + BV-DEM-DOI-SOAT-QUA BẮT.
- (5) `trang_thai.md:168` đã ghi kết quả bộ kiểm.
- (6) `doiSoat.js:201` có thêm `AND t.qua <> 0`.

**LỖI TÌM ĐƯỢC:**
1. `cong_cu/thu_VIQUA1.js:412-414` (ca B5d) — K3 (kiểm marker, không kiểm hành vi; mục E11/E12) — NẶNG theo định nghĩa (đường điểm), code hiện đúng.
   - Ca này chỉ dò chuỗi `qua_amount` trong câu SELECT của `signup-codes.js`.
   - Đường này đi tới được thật: đơn có SĐT vẫn được in mã bill (`orders.js:1350-1366`), và khi nhận điểm thì cộng bù theo `tienTinhDiem(don)` (`signup-codes.js:241`).
   - Đột biến mình dựng `tienTinhDiem({ ...don, qua_amount: 0 })` SỐNG. Nghĩa là nếu sau này ai làm lối này bỏ qua phần quà, khách sẽ được cộng bù điểm trên phần trả bằng quà mà bài vẫn xanh.
   - Code hôm nay đúng: `signup-codes.js:54` có đọc `qua_amount`, `diemThat.js:13` trừ phần quà.
   - Cách vá: thêm ca hành vi "đơn quà 15.000 + tiền mặt 6.000, nhận điểm bằng mã bill → chỉ cộng bù theo 6.000" và đột biến trên.
2. `cong_cu/gia_lap/bat_bien.js:89-91` (I4 ngăn quà) và `:172` (I8 trừ `qua`) — K3 — NHẸ (chỉ ảnh hưởng màn Đối soát).
   - Hai đột biến Y-BB-I4-QUA (tắt phép quà của I4) và Y-BB-I8-QUA (bỏ `- so(r.qua)`) đều SỐNG.
   - Lý do: bài chỉ kiểm "0 lệch" (B1d, C1d) và không chạy I8 (`lechBB` chỉ chạy I4 · I5 · I6 · I11).
   - Hậu quả nếu sai: phép quà mới có thể không bao giờ báo, hoặc I8 báo lệch oan cho đơn trả bằng quà trên màn Đối soát thật — chưa ca nào chứng minh. Phiếu E1 đòi "bất biến thêm ngăn quà" mà không có ca nào cho thấy nó bắt được lệch.
   - Kế hoạch còn hứa phép "`qua_het_han` có khi qua > 0" (`ke_hoach.md` mục 3) nhưng I4 không có.
3. `server/routes/settings.js:143-144` — K3 — NHẸ.
   - Vế "số tiền / số ngày sai dạng khi gửi kèm" và vế "bật phải là '0' hoặc '1'" không có ca riêng: đột biến Y-CD-SO-SAI và Y-CD-BAT-01 SỐNG.
   - A1b chỉ thử khi đang bật, nên vế thứ ba che hai vế này.
   - Hậu quả nhỏ: lưu được số tiền "-5" khi đang tắt, hoặc giá trị bật là "true". Máy chủ coi "true" là tắt (`quaChaoMung.js:22`), tức là an toàn.
4. `server/routes/kh/index.js:79` và `:307` (chốt quà hết hạn ở `/toi` và `/vi`) — K3 — NHẸ.
   - Bỏ từng chỗ đều SỐNG, vì D1c gọi `/toi` trước `/vi` nên chỗ kia che.
   - Nếu App mở thẳng `/vi` mà mất lệnh chốt thì sẽ thiếu dòng "Quà chào mừng hết hạn". Số dư vẫn đúng vì `khaDungVi` tự bớt quà hết hạn.
5. `viec/VI-QUA-1/trang_thai.md` mục Phát hiện ("C17 (App trừ quà qua POST /don) → thay bằng G1") — K1 — NHẸ.
   - Ở `ke_hoach.md` mục 5, C17 là "thẻ / nạp vẫn 400 (loiTienThat)", không phải ca App. Phát hiện đặt nhầm số ca.
   - Phần "không mua thẻ / nạp bằng quà" của E1 không có ca trong `thu_VIQUA1`. Nó chỉ dựa vào `loiTienThat` (`orders.js:284`, `giuCho.js:73`) và các bài cũ (`thu_KHNAP1`, `thu_KHTHE1`…) — nên ghi rõ như vậy.
6. `server/routes/wallets.js:73` (chú thích của `khaDungVi`) — K1 — NHẸ.
   - Chú thích ghi "MỘT hàm cho mọi lối đọc dùng được", nhưng màn quầy (`docKhach.js:19`) tính bằng mẩu SQL riêng, không trừ phần đang giữ và không khoá quà theo loại đơn.
   - Đúng ý đồ (Phát hiện đã ghi chuyện `BanHang/tinh.js`), chỉ là câu chú thích nói quá.

Đột biến SỐNG nhưng KHÔNG đổi hành vi (không phải lỗi):
- Y-GET-VI-KHA-DUNG: GET `/wallets/:phone` chốt quà hết hạn ngay trước khi đọc nên hai cách tính bằng nhau.
- Y-KHOA-DUONG.
- Y-DON-CU-KHONGQUA và Y-ME-KHONGQUA: lớp kiểm trong `ghiVi` vẫn chặn với cùng mã 400.

Đột biến bị BẮT: Y-THUONG-GOC, Y-THUONG-SO (B2a); Y-DIEM-HOAN-N, Y-DIEM-HOAN-R (B5b); Y-HAN-GIO (A2a); Y-HOAN-CHI-REFUND (B4a).

**NGHI NGỜ:**
- `phatQua` chạy trong cùng giao dịch đăng ký (`maKhach.js:212`). Nếu phát quà ném lỗi (ví dụ chưa cấu hình khoá khách, hoặc lỗi ghi ví) thì việc đăng ký App cũng hỏng — lỗi phần quà lan sang luồng chính (CLAUDE.md §5.3). Cách làm này giữ đúng "mỗi SĐT một lần" một cách nguyên khối, nên cần chủ quán chọn.
- Ca Q4 (phát quà lần hai vào cùng ví) và đền bù quy ra quà theo tỷ lệ phần ví — đã ghi trong Phát hiện.
- Hai đường D1 (App chốt trọn phiên và trừ quà) và đơn gói qua `giuCho` vẫn chưa có ca đi hết đường. Đã ghi CHƯA KIỂM.

Đã kiểm, không thấy lỗi:
- K4: `taoKhach` được gọi ở 8 chỗ; chỉ `maKhach.js:212` phát quà, và đã đúng `!t.trung`.
- `ghiVi` được gọi ở 12 chỗ (grep). Mọi khoản trừ không phải trả đơn đều khoá quà. Điều chỉnh âm có `khongAm` (`wallets.js:249-252`). Khoản cộng lại theo đơn đi qua `phanKhiHoan`. Duyệt hoàn (`refunds.js:174-180`) đi cùng nhánh.
- Đường tiền: máy chủ tự chia ngăn trong giao dịch, không tin số nào client gửi. `qua_amount` lấy từ kết quả `ghiVi` (`orders.js:1066`).

**NGHIỆM THU:** 14/14 mục có bằng chứng; có khiếm khuyết ở B3 (thẻ/nạp chỉ dựa bài cũ), B5 (lỗi 1), E1 (lỗi 2) và E3 (cổng chưa xong).
- A1: ca A1a–d.
- A2: ca A2a–i.
- B1: ca B1a–e.
- B2: ca B2a–e.
- B3: ca B3a/b, cộng `loiTienThat` và bài cũ.
- B4: ca B4a–d, có số tính tay.
- B5: ca B5a–c thử hành vi; B5d chỉ là marker (lỗi 1).
- B6: ca B6a.
- C1: ca C1a–i.
- D1: ca D1a–c, G1, hợp đồng v27.
- E1: 55 ca (bất biến chưa thử bắt lệch — lỗi 2).
- E2: 41/41 BẮT.
- E3: mình chạy lại:
  - `npm test` PASS 160 · FAIL 0
  - `--day-du` PASS 164 · FAIL 0
  - `thu_HOPDONG_KH` 126/0
  - `thu_ANHMON2` 26/0
  - `thu_VIQUA1` 55/0
  - `cong.js chay` chưa xong (xem dưới)
- E4: các bước thử tay có trong phiếu, chờ chủ quán.

P1: `client/src` chỉ đổi ở commit 1411d72b, `dist` build cùng commit; `--day-du` so băm `dist`/`src` xanh.

**CHƯA SOÁT ĐƯỢC:**
- `node tu_chay/cong.js chay <kho> 883f2375 abfbd876 viec/VI-QUA-1` mình đã khởi chạy nhưng chưa có kết quả lúc nộp báo cáo (file `/tmp/claude-0/-home-user-pos-tuquyduong/1cef5bf1-9ec8-55fa-9fdf-132de1077fec/tasks/b6j9nbh1n.output` vẫn trống). Máy cần tự chạy cổng và ghi kết quả.
- Chưa chạy `thu_KH1`. Chưa chạy lại bài trên gốc a8a670a1.
- Chưa mở giao diện. Chưa thử bước 061 trên Turso thật.
- Chưa thử ca đua thật của A2i ngoài móc `mocTruocTx`.
- Đơn gói qua `giuCho` vẫn không thử được vì gói đang tạm dừng.

Kịch bản đột biến tự dựng: `/tmp/claude-0/-home-user-pos-tuquyduong/1cef5bf1-9ec8-55fa-9fdf-132de1077fec/scratchpad/db_rieng3.py` (17 đột biến; kết quả: 7 BẮT, 10 SỐNG).

**BÀI HỌC:**
- KHOÁ: thay ca marker B5d bằng ca hành vi nhận điểm mã bill trên đơn có quà, kèm đột biến "tienTinhDiem bỏ qua `qua_amount`".
- KHOÁ: bất biến mới thêm vào `bat_bien.js` phải có ca "dữ liệu lệch → phép báo đúng câu", không chỉ ca "0 lệch". Đồng thời chạy I8 trên đơn có quà.
- NGUYÊN TẮC (K3): điều kiện gồm nhiều vế nối bằng `||` thì mỗi vế cần một ca mà chỉ vế đó vi phạm. Một vế bao trùm (như "bật mà thiếu số") sẽ che các vế còn lại.
- NGUYÊN TẮC (K3): hai chỗ cùng làm một việc (chốt quà ở `/toi` và ở `/vi`) thì mỗi chỗ cần một ca gọi riêng nó; gọi lần lượt cả hai làm chỗ trước che chỗ sau.

## Phát hiện
- `client/src/pages/BanHang/tinh.js` chưa sửa (kế hoạch mục 3): giỏ có GÓI trả trước sẽ đề nghị trừ cả phần quà → máy chủ 400 SO_DU_KHONG_DU (an toàn,
  không mất tiền). Hôm nay gói tạm dừng mọi lối (GOI_TAM_DUNG) nên không xảy ra; sửa khi mở lại gói.
- `GET /api/pos/wallets/:phone` không trả `qua_chao_mung` như kế hoạch ghi — màn quầy chưa dùng; `kha_dung` đã đúng. Thêm khi màn quầy cần hiện dòng quà.
- Ca kế hoạch bỏ / thay: ca App trừ quà qua POST /don → thay bằng G1 (cùng taoPhien mà App gọi). C17 (thẻ / nạp vẫn 400) KHÔNG có ca trong
  thu_VIQUA1 — dựa `loiTienThat` (orders.js, giuCho.js) và bài cũ thu_KHNAP1 / thu_KHTHE1 (soát 3 sửa: trước ghi nhầm số ca); C18 (giữ ví App đơn gói không giữ quà) KHÔNG làm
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
- I4 KHÔNG thêm phép "qua > 0 thì phải có qua_het_han" (kế hoạch mục 3 có hứa): đối soát một ví (nhánh INSERT) đẻ được ví có quà mà hạn NULL, và
  hạn NULL đã được coi là hết hạn ở mọi chỗ (quaConHan, sqlQuaHetHan — ca C1h). Thêm phép đó sẽ báo lệch oan; đề xuất chủ quán xem khi cần.
- Sổ sách chưa có dòng "quà đã phát trong kỳ" / "quà hết hạn trong kỳ" để khép vòng phát = dùng + hết hạn + còn — đề xuất việc sau (ngoài nghiệm thu C1).

## Câu hỏi (soát lần 3 — ĐÃ TRẢ LỜI)
Chủ quán trả lời 03.12: "Câu 1 CÓ, câu 2 GIỮ" → làm vòng sửa 4 (ghi dưới); phát quà giữ chung giao dịch đăng ký.

Soát lần 3 (lần cuối theo LUAT_XAY_APP §6.5) KHÔNG ĐẠT. Người soát xếp lỗi 1 là NẶNG vì nằm trên đường ĐIỂM. Theo luật, máy DỪNG ở đây,
không tự làm vòng sửa 4. Code hôm nay tính đúng. Thứ còn thiếu là bằng chứng: chưa có bài thử nào chứng minh chuyện đó.
Các lỗi 2–6 đều nhẹ (bài thử còn hở, chú thích ghi quá, ghi nhầm số ca); không có lỗi tiền nào trong code.

1. **Cho máy làm vòng sửa 4 không?** Vòng này chỉ thêm bài thử và sửa chữ, KHÔNG đổi cách tính tiền / điểm:
   - (a) Thay ca B5d bằng ca chạy thật: đơn 21.000 = quà 15.000 + tiền mặt 6.000; khách nhận điểm bằng mã bill → chỉ được cộng điểm của 6.000.
     Kèm một đột biến "bỏ qua phần quà".
   - (b) Thêm ca "dữ liệu lệch → bất biến I4 (ngăn quà) và I8 báo đúng câu", và cho bài chạy cả I8.
   - (c) Mỗi vế kiểm cài đặt quà một ca riêng; `/vi` một ca riêng không gọi `/toi` trước.
   - (d) Sửa chú thích `khaDungVi` và dòng Phát hiện ghi nhầm C17.

   Đề xuất của máy: **CÓ** — cả bốn mục trong phiếu này, rồi chạy soát bảo mật, cổng, báo cáo 7 mục.
2. **Phát quà lỗi thì đăng ký App có hỏng theo không?** Hôm nay phát quà nằm CHUNG giao dịch với tạo hồ sơ App (`maKhach.js`). Nếu ghi quà ném lỗi
   (ví dụ chưa cài khoá khách) thì khách không đăng ký được.

   Đề xuất của máy: **GIỮ NHƯ VẬY**. Gộp chung thì không bao giờ có cảnh "có hồ sơ mà mất quà" hay "nhận quà hai lần". Lỗi này cũng chỉ xảy ra khi máy chủ
   cài thiếu, và khi đó thì đăng nhập App cũng đã hỏng rồi, vì dùng chung khoá đó.

### Vòng sửa 4 (theo soát lần 3 — chủ quán duyệt "Câu 1 CÓ")
Chỉ thêm bài thử + sửa chữ; KHÔNG đổi code tính tiền / điểm (code đã đúng, soát 3 xác nhận).
- (1) B5d thay ca dò chữ bằng đường thật: nhân điểm ×2, đơn quà 15.000 + tiền mặt 6.000 → nhận mã cộng bù 6, tổng 12 (tính tay; nếu tính cả quà:
  42). Đột biến BV-DIEM-MA-BILL-QUA (`tienTinhDiem({ ...don, qua_amount: 0 })`, đúng đột biến soát 3 dựng) → BẮT B5d.
- (2) B5e chạy I8 trên hai đơn có quà → 0 lệch; đột biến BV-BB-I8-QUA (bỏ `- so(r.qua)`) → BẮT. C1j ngăn quà sửa 30.000 → 20.000 → I4 báo đúng
  một dòng, đối soát xong hết; đột biến BV-BB-I4-QUA → BẮT.
- (3) A1e đang TẮT: số tiền −5 / số ngày "abc" / bật "true" mỗi cái 400 riêng; K5 xoá trống khi tắt → 200. Đột biến VS-CD-SO-SAI, VS-CD-BAT-01 → BẮT.
- (4) D1d mở thẳng /vi (không /toi) → có dòng hết hạn; D1e chỉ /toi → sổ có dòng hết hạn. Đột biến BV-VI-CHOT, BV-TOI-CHOT → BẮT.
- (5) sửa chú thích khaDungVi (wallets.js), dòng Phát hiện ghi nhầm C17; ghi Phát hiện vì sao I4 không thêm phép "quà phải có hạn".
- Trên gốc a8a670a1: 10 đạt · 44 hỏng — A1e, B5d, D1d, D1e đỏ; C1j không tới (khối C1 sập ở ca mới vòng 2); B5e xanh (gốc không quà, I8 khớp
  điểm gốc) — ca "bất biến đồng ý" khoá bằng đột biến BV-BB-I8-QUA. Trên HEAD trước vòng 4 (= code hiện tại): 60/0 — đúng, code không đổi.
- SOÁT LẦN CUỐI: chat soát thay (LUAT §6.5 — không gọi agent soát nữa).
- Bộ kiểm sau vòng sửa 4 (04.12.2026): `npm test` PASS 160 · FAIL 0 · CẢNH BÁO 1; `--day-du` PASS 164 · FAIL 0 · CẢNH BÁO 1; `thu_VIQUA1` 60 đạt · 0 hỏng;
  `python3 viec/VI-QUA-1/dot_bien.py` đối chứng 60/0 xanh, 48/48 BẮT.

## Soát bảo mật
Bước 8b — `/soat-bao-mat` (subagent độc lập, chỉ đọc, lời nhắc security-review của Anthropic + tiền lệ của kho). Số lỗi trước lọc: 0 · sau lọc: 0
(bước 2 không tìm được lỗ hổng nào ≥ 7/10 nên không cần bước 3 lọc báo nhầm). Nguyên văn:

## Kết quả soát bảo mật VI-QUA-1 (chỉ đọc; diff `6b369abd^..HEAD`, phần server/ và client/src)

**Không tìm thấy lỗ hổng.** Không có phát hiện nào đạt mức tin cậy 7/10 trở lên. Không sửa file nào, không commit.

### Những gì đã kiểm (file:dòng)

**1. Có nhận quà hai lần được không**
- `server/utils/maKhach.js:209-212`: quà chỉ phát khi hồ sơ được tạo MỚI ở bước đăng ký App (`!t.trung`), và nằm trong cùng giao dịch với bước chiếm mã đăng nhập (`dung_luc IS NULL` + kiểm `changes`).
- `server/utils/quaChaoMung.js:36-41`: có thêm dấu "đã nhận" `pos_qua_da_nhan` (khoá chính, `ON CONFLICT DO NOTHING`, kiểm `changes !== 1`). Vì vậy hai lần đăng ký chồng nhau, hoặc xoá tài khoản rồi đăng ký lại, đều chỉ nhận một lần.
- Số điện thoại đã chuẩn hoá trước khi lưu mã đăng nhập (`maKhach.js:52`), nên các cách viết khác nhau của cùng một số vẫn ra cùng một dấu.
- Khách đã có hồ sơ ở quầy thì không vào nhánh tạo mới, nên không nhận quà.
- Thêm điều kiện "SĐT chưa từng mua" qua `coDonChuaHuy` (`server/utils/khachMoi.js:39-42`, tham số hoá).

**2. Khoá HMAC dùng lại (`pos_qua_da_nhan`)**
- `quaChaoMung.js:29` tính HMAC-SHA256 bằng `KH_JWT_SECRET` trên chuỗi `'qua_chao_mung:'+sdt`.
- Không dùng được để giả chữ ký JWT: dữ liệu ký của JWT luôn bắt đầu bằng phần đầu base64url, không bao giờ bắt đầu bằng `qua_chao_mung:`.
- Giá trị băm không trả cho khách. Nó chỉ có trong file sao lưu, và bảng này nằm trong danh sách không khôi phục (`backup.js:183`), nên file sao lưu cũ không xoá được dấu để nhận lại quà. Không lộ số điện thoại.

**3. Ai đổi được cài đặt quà**
- `server/routes/settings.js:138-149`: mọi khoá `qua_chao_mung_*` bắt buộc `role === 'owner'`, ngoài `manage_settings`; số được kiểm bằng `soDuong`.
- Không có route nào khác ghi `pos_settings` mà nhận khoá tuỳ ý từ người dùng (đã grep: chỉ có `kho/*` ghi khoá cố định và các bước gieo dữ liệu).

**4. Có rút quà ra tiền được không**
- Điều chỉnh âm: `wallets.js:123-124,128` — mọi khoản trừ không phải `purchase` đều khoá phần quà (`khoaQua`, `phanQua = 0`), và `khongAm` tính trên số đã bớt quà. Route điều chỉnh (`wallets.js:250-252`) còn cần PIN chủ quán.
- Gói / thẻ / nạp: `donKhongDungQua` (`viKhach.js`) được truyền vào `khaDungVi` và `ghiVi` ở cả ba chỗ kiểm của `orders.js` (dòng 916, 928, 945, 1059) và ở phiên giữ ví `giuCho.js:98-99`.
- Hoàn tiền: phần đã trả bằng ví luôn về lại ví, không ra tiền mặt — `refunds.js:174-180` và `ghiHoan` (`wallets.js:155-166`). Phần quà trả lại theo tỷ lệ (`phanKhiHoan`) và bị chốt hết hạn ngay nếu đã quá hạn (`wallets.js:147`).
- Thu nợ (`pay-debt`): không có lối trừ ví mới.

**5. Tiền và điểm do máy chủ tự tính**
- Số tiền quà đọc từ cài đặt, không lấy từ yêu cầu gửi lên.
- `qua_amount` máy chủ tự tính từ kết quả `ghiVi` (`orders.js:1066`), không nhận từ màn hình; điểm tính trên tiền trả trừ phần quà (`diemThat.js:518`).

**6. `/api/kh/toi` và `/api/kh/vi` có lộ dữ liệu khách khác không**
- Không. `server/routes/kh/index.js:238,307-308` chỉ dùng `req.khach.phone` lấy từ token khách. Trả thêm `{so_tien, het_han}` của chính ví đó.
- Phía quầy, `GET /wallets/:phone` vẫn đòi đăng nhập nhân viên (`authenticate`) như trước.

**7. SQL ghép bằng chuỗi mẫu có nhận dữ liệu người dùng không**
- Không. `viKhach.js` `phanKhiHoan` có danh sách trắng `cot ∈ {thuong, qua}` và ném lỗi nếu khác. `sqlQuaHetHan(b)` chỉ nhận tiền tố hằng (`'w.'`). `coDonChuaHuy` chỉ ghép mẩu SQL cố định; giá trị đều đi qua tham số `?`. Các câu trong `doiSoat.js:192-201` và `docKhach.js:550` đều dùng tham số.

**8. Phía giao diện (client/src)**
- Diff không có `dangerouslySetInnerHTML`, `innerHTML` hay `fetch` trần (đã grep).

### Ghi chú nhỏ, không xếp là lỗ hổng
- Khôi phục bảng `pos_settings` từ file sao lưu (cách có sẵn từ trước) về lý thuyết có thể bật hoặc đổi cài đặt quà mà không qua cổng chủ quán của `settings.js`. Điều này phụ thuộc quyền khôi phục sao lưu đã có từ trước, không do nhánh này thêm vào. Tin cậy 3/10.

### CHƯA KIỂM
- Chỉ đọc code, không chạy bài thử hay thử khai thác thật.
- Chưa đọc toàn bộ nhánh huỷ / xoá đơn trong `orders.js` (quanh dòng 1705); chỉ đọc đường đi qua `ghiHoan` và `refunds.js`.

Kết luận: 0 lỗ hổng (trước lọc 0 · sau lọc 0).
SOÁT BẢO MẬT: ĐẠT

## Báo cáo 7 mục
```
VIỆC:        VI-QUA-1 — Quà chào mừng trong ví: một lần / SĐT, có hạn, trừ trước, không gói / thẻ / nạp, không điểm, đối soát
ĐÃ SỬA:      server/nang_cap/061_qua_chao_mung.js — ngăn quà ví + sổ (qua, qua_het_han), pos_orders.qua_amount, bảng dấu pos_qua_da_nhan (HMAC, không SĐT)
             server/utils/quaChaoMung.js (mới) — đọc cài đặt, phatQua (bật · chưa có đơn chưa huỷ · dấu ON CONFLICT + changes · ghiVi), quaCuaKhach
             server/routes/wallets.js — khaDungVi, chotQuaHetHan / chotQuaHetHanVi qua ghiVi, ghiVi chia quà trước (khoá quà cho mọi khoản trừ trừ trả
               đơn thường), đối soát ngăn quà + qua_before/after, reconcile-all đếm ngăn quà
             server/utils/viKhach.js — phanKhiHoan (hoàn quà theo tỷ lệ), quaConHan, sqlQuaHetHan, donKhongDungQua
             server/routes/orders.js — kiểm đủ bằng khaDungVi (3 chỗ), qua_amount, điểm tính trong giao dịch trừ phần quà
             server/utils/maKhach.js — phát quà khi hồ sơ App tạo MỚI (!t.trung); khachMoi.js — coDonChuaHuy
             server/utils/{giuCho,docKhach,doiSoat,diemThat,lichSuVi}.js, routes/{settings,kh/index,signup-codes,backup}.js
             client/src/pages/CaiDat/QuaChaoMung.jsx (mới), Settings.jsx, components/SoSach.jsx; client/dist build lại
             HOP_DONG_API_KH.md v27 (qua_chao_mung ở /toi, /vi)
BÀI THỬ:     cong_cu/thu_VIQUA1.js 60 ca — gốc a8a670a1: 10 đạt · 44 hỏng (ĐỎ); HEAD 60 đạt · 0 hỏng (XANH). Ca vòng sửa đỏ trên bản trước vòng sửa:
               C1e (c88b18eb), A2i + C1i (abe95a70). Bài cũ sửa thường: thu_HOPDONG_KH 126, thu_KH1 157, thu_ANHMON2 26 (đỏ gốc, xanh HEAD).
             Đột biến: python3 viec/VI-QUA-1/dot_bien.py → đối chứng 60/0, 48/48 BẮT.
             npm test PASS 160 · FAIL 0; --day-du PASS 164 · FAIL 0; soát độc lập 3 lần + vòng sửa 4; soát bảo mật 0 lỗ hổng.
ĐÃ RÀ K4:    grep "ghiVi(" server/ → 12 chỗ gọi, mọi khoản trừ không phải trả đơn khoá quà; grep "taoKhach(" → 8 chỗ, chỉ maKhach.js phát quà;
             lối đọc số dư: GET /wallets, App, orders, giuCho, docKhach đã bớt quà hết hạn; reports.js /balance, customers-v2 nhánh không hồ sơ,
             refunds.js hiển thị thô — ghi Phát hiện (chỉ hiển thị).
CHƯA KIỂM:   bước 061 trên Turso thật; giao diện chưa mở trên điện thoại (thử tay dưới); thanh toán App chốt TRỌN phiên rồi trừ quà (chỉ thử phần giữ
             ví G1); đơn gói giữ ví (gói đang tạm dừng — C18); ca đua A2i chỉ bằng móc mocTruocTx, chưa đua thật; XOA-TK-1 chưa gộp (A2f giả lập);
             thẻ quà (gift card) chưa có trong code; thẻ / nạp không mua bằng quà chỉ dựa loiTienThat + bài cũ thu_KHNAP1 / thu_KHTHE1.
             Thử tay cho chủ quán: (1) Cài đặt → Quà chào mừng: nhập 30.000 · 14 ngày, bật; (2) đăng ký App bằng SĐT mới → ví hiện 30.000 quà kèm
             hạn; (3) Sổ sách hôm nay có dòng "Quà chào mừng còn hạn".
GIT:         git log --oneline -2 — ghi trong câu trả lời cuối phiên (commit này chưa có mã lúc viết)
BÀI HỌC:     KHOÁ 6 · NGUYÊN TẮC 4 · BỎ 2 — chi tiết ở ## Bài học
```

## Bài học
Nguồn: lỗi agent soát bắt (3 lần soát), lệnh bị người gác chặn (.tu_chay_nhat_ky.jsonl: B-PHANTICH 6, B-BIMAT-CHU 6, B-CHUONGTRINH 4, B-CD-VITRI 4,
B-DICHCHU 1, B-MANOI 1), bộ kiểm đỏ oan khi chạy chồng.

KHOÁ (đã làm trong Phạm vi, có ca đỏ trước + đột biến):
1. A2i hồ sơ trùng lúc đăng ký App → không quà (BV-PHAT-TRUNG) — soát 2 lỗi 1.
2. C1f / C1g / C1h kỳ cũ so SỐ TÍNH TAY, hạn NULL (VS-MOC-KY-CU-KHONG-BOT, VS-MOC-BO-DEN, VS-HAN-NULL) — soát 2 lỗi 2–3.
3. C1i đối soát toàn bộ đếm ngăn quà (BV-DEM-DOI-SOAT-QUA) — soát 2 lỗi 4.
4. B5d nhận điểm mã bill chạy thật thay ca dò chữ (BV-DIEM-MA-BILL-QUA) — soát 3 lỗi 1.
5. B5e / C1j bất biến I8 / I4 có ca "dữ liệu lệch → báo đúng câu" (BV-BB-I8-QUA, BV-BB-I4-QUA) — soát 3 lỗi 2.
6. A1e từng vế cài đặt; D1d / D1e từng chỗ chốt hết hạn gọi riêng (VS-CD-*, BV-VI-CHOT, BV-TOI-CHOT) — soát 3 lỗi 3–4.

NGUYÊN TẮC (file tám khuôn lỗi ngoài Phạm vi — ĐỀ XUẤT, máy không tự sửa):
1. K3 — ca "ổn định" (trước = sau) không khoá giá trị: mỗi ca ổn định đi kèm một ca so SỐ TUYỆT ĐỐI tính tay (C1e: đột biến "không bao giờ bớt"
   vẫn xanh).
2. K4/K1 — điều kiện gác trên kết quả hàm dùng ĐÚNG trường phân biệt hàm trả (`trung`), không trường có ở mọi nhánh (`khach`): đọc kiểu trả của hàm
   trước khi viết điều kiện (maKhach.js).
3. K3 — điều kiện nhiều vế `||`: mỗi vế một ca mà CHỈ vế đó vi phạm; hai chỗ cùng làm một việc (chốt ở /toi và /vi): mỗi chỗ một ca gọi riêng —
   gọi lần lượt thì chỗ trước che chỗ sau (A1b, D1c).
4. K3 — bất biến mới trong bộ bất biến giả lập phải có ca "dữ liệu lệch → phép báo đúng câu", không chỉ ca "0 lệch".

BỎ:
1. Bộ kiểm đỏ oan (thu_NDAPI1 "máy chủ không lên", "data/ không đổi") khi npm test chạy CHỒNG với cong.js — chạy riêng thì xanh (160/0). Lời dặn
   "đo lúc chạy riêng" đã có; không thêm.
2. Lệnh bị người gác chặn (biến làm đích ghi, heredoc trong lệnh ghép, cd giữa lệnh, pgrep, $'…', file có cụm bí mật chưa commit, script nhắc file
   được bảo vệ) — đều đúng luật đã ghi; làm theo hướng dẫn, không cần luật mới.

## Cổng
`node tu_chay/cong.js chay . 6b369abd^ HEAD viec/VI-QUA-1` trên e7ffa930, cây sạch (04.12.2026):
✓ CỔNG CHẠY ĐẠT
(Lần chạy trước trên a241e283 đỏ đúng một lý do ✗ [A20] — dòng "SOÁT BẢO MẬT: …" sai dạng; đã sửa thành đúng "SOÁT BẢO MẬT: ĐẠT".)

HEAD ĐÃ KIỂM: e7ffa930


## Chat bàn 45 soát lần cuối (04.12)
- Gộp main sau NGHI-LE-1, GIAO-MA-TAI-1, DANH-GIA-1, HO-SO-2, P17 (#141–#145) + DOI-DIEM-1 (#146). Xung đột: hợp đồng (đánh lại v27 → **v32**: PHIEN_BAN, DOC_TU_CODE, dòng /toi + /vi, khối máy đọc /toi, "Ghi chú v32", Đã hẹn, nhật ký), `server/routes/kh/index.js` GET /toi (giữ `qua_chao_mung` TRONG `themHoaDon` của HO-SO-2), thu_KH1 E1 (14 trường: thêm email, gioi_tinh của HO-SO-2 + qua_chao_mung), thu_ANHMON2 E6 (cùng danh sách), thu_HOPDONG_KH (khối VI-QUA-1 đổi tên biến thieuV32 / ghiV32, phép ≥ 32), dist dựng lại.
- thu_DOISOAT1 H2: trần câu SQL nền 50 → 52 — DOI-DIEM-1 và VI-QUA-1 mỗi việc thêm 1 câu CỐ ĐỊNH (lượt sạch 57 → 59, mỗi nhánh riêng 66 ≤ 66, ghép 68). Không phải câu theo dòng.
- Chạy lại trên bản ghép: thu_VIQUA1 60 · 0; thu_ANHMON2 26 · 0; thu_KH1 157 · 0; thu_HOPDONG_KH 146 · 0; thu_HOSO2 76 · 0; thu_DOIDIEM1 65 · 0; thu_gia_lap 179 · 0; thu_KHNAP1 66 · 0; thu_P26c 160 · 0; thu_DOISOAT1 134 · 0.
- --day-du trên bản ghép main + DOI-DIEM-1 + VI-QUA-1: PASS 167 · FAIL 1 — FAIL duy nhất thu_NDAPI1 (lỗi môi trường máy soát, y hệt main). Cảnh báo mới: thu_gia_lap 97 s > 80 % hạn 120 s — không nới.
- dot_bien.py chưa chạy lại sau khi ghép.
HEAD ĐÃ KIỂM: 84b60b82
