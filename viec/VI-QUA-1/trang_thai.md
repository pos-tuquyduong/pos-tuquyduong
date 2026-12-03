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
- Sổ sách chưa có dòng "quà đã phát trong kỳ" / "quà hết hạn trong kỳ" để khép vòng phát = dùng + hết hạn + còn — đề xuất việc sau (ngoài nghiệm thu C1).
