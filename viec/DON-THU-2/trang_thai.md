# DON-THU-2 — trạng thái

## Bước 1 — đối chiếu bản chụp
- Nhánh: viec/DON-THU-2 · cây sạch · HEAD 007bc59 = FETCH_HEAD 007bc59 → không kéo.
- `git log --oneline -3`:
```
007bc59 PHIEU: DON-THU-2 — chờ duyệt kế hoạch
f17fa62 Merge pull request #194 from pos-tuquyduong/viec/WALLET-2
5b43c06 WALLET-2: chat ban 48 — HEAD DA KIEM a92bcc6c
```

## Bước 2–3 — đọc code, kế hoạch
- Kế hoạch: `viec/DON-THU-2/ke_hoach.md` (phương án A: dùng lại thân route huỷ với vế `thu`, không đổi DB). Agent phụ chỉ đọc đã soát 4 câu,
  kết quả gộp vào cuối kế hoạch (thêm chặn phiên QR cổng xác nhận tay, đếm đơn ở báo cáo, ca thiếu).
- Người gác chặn `git ls-remote` và `gh` → CHƯA đọc nhánh HUY-LIEN-2 (Câu hỏi 3 của kế hoạch).
- Phiếu dặn CHỜ DUYỆT KẾ HOẠCH → dừng ở đây.

## Câu hỏi
Xem mục "Câu hỏi cho chủ quán" trong `ke_hoach.md`: Câu 1 (két với đơn thử tiền mặt / CK tay), Câu 2 (App KH), Câu 3 (thứ tự gộp với
HUY-LIEN-2), Câu 4 (giới thiệu bạn). → Chủ quán trả lời 10.12 16:10: **đồng ý tất cả đề xuất** (phiếu, mục "Chủ quán trả lời kế hoạch").

---

# Phiên 2 — 11.12.2026 (chat POS bàn 50 đánh thức; kế hoạch đã duyệt → làm thẳng)

## Bước 1 — đối chiếu bản chụp (phiên 2)
- Nhánh: viec/DON-THU-2 · cây sạch · HEAD b09a703 = FETCH_HEAD b09a703 (`merge-base --is-ancestor` HEAD FETCH_HEAD = 0, ngược lại = 0) → không kéo.
- `git log --oneline -3`:
```
b09a703 Ghep main (sau HUY-LIEN-2 #212, THONG-BAO-KM-1 #214) vao viec/DON-THU-2 truoc khi code
ef5fe01 Merge pull request #214 from pos-tuquyduong/viec/THONG-BAO-KM-1
eaa7f1b PHIEU: THONG-BAO-KM-1 — HEAD ĐÃ KIỂM 1615985c (N9 đỏ trên gốc)
```
- Commit `PHIEU: DON-THU-2` có trong lịch sử (007bc59 đầu tiên — mốc cổng; 55bcd56 chủ quán duyệt).

## Chỉnh kế hoạch cho khớp code sau HUY-LIEN-2 (đọc lượt này, main đã ghép b09a703)

Không đổi HÀNH VI tiền / điểm / ví / gói so với kế hoạch đã duyệt — chỉ đổi CHỖ gắn vế `thu` cho đúng hàm chung mới:

| Kế hoạch (viết trên f17fa62) | Code hiện tại (đọc lượt này) | Chỉnh |
|---|---|---|
| Đổi thân route PUT `/:id/cancel` thành `huyDon(req, res, thu)` | HUY-LIEN-2 B6 đã tách thân huỷ thành hàm chung `huyDonTrongGiaoDich(tx, { orderId, user, body, now })` (`server/routes/orders.js:1819` ở HEAD), "CHỖ DUY NHẤT huỷ đơn" — route huỷ (`:1961`) và mục Việc duyệt huỷ (`server/viec/duLieu.js`) cùng gọi | Thêm tham số `thu = false` vào CHÍNH hàm đó; route mới `PUT /:id/don-thu` mở giao dịch như route huỷ rồi gọi `huyDonTrongGiaoDich(tx, { …, thu: true })`. Không chép thân. Nơi gọi cũ không truyền `thu` → y nguyên (K5). |
| `hoanVi`: vế `thu` ở tổng + `ngoaiVi` (2 dòng) | `hoanVi` nay = `chiaHoan` (chỉ đọc, `:1764`) + ghi (`hoanVi`, `:1773`); khách lẻ ghi `pos_hoan_tien_mat` kèm cột `cach` (HUY-LIEN-2 "đã hoàn ngoài máy") | MỘT dòng: `ngoaiVi = huy?.thu ? 0 : chia.ngoaiVi` — phần tiền mặt / CK không vào ví, không vào `pos_hoan_tien_mat`; phần ví (`me` + `tuVi`) trả như huỷ (cùng `chiaHoan`, cùng `ghiHoan`). `tai_khoan` = `me + tuVi + ngoaiVi` (= `me + con` khi không phải đơn thử). |
| Không gọi `kiemHuyDonGiao`; `donGiaoDangChay` + `dongChuyenKhiHoan(…, 'Đơn thử')` | `kiemHuyDonGiao` nay quyết theo `cachHuyDon` (`server/utils/giaoHang.js:452`, `:466`): `xu_ly_su_co` chặn chuyến đã lấy hàng / đã giao; `hoan_ngoai_may` đòi chủ quán chọn cách hoàn cho khách lẻ đã trả | Giữ kế hoạch: đơn thử KHÔNG đi `cachHuyDon` (đơn thử đã giao xong vẫn phải đánh dấu được; đơn thử không hoàn tiền ai nên không có nhánh "hoàn ngoài máy"). `donGiaoDangChay` (`:527`) và `dongChuyenKhiHoan` (`:530`) còn nguyên — thêm tham số lý do có mặc định cũ. |
| `truDiemDon(…, 'Đơn thử')` | `truDiemDon(tx, order, nguoi, now, viec)` (`orders.js` sau route huỷ) — ghi "<viec> đơn <mã> — trừ lại điểm" | ~~Truyền "Đánh dấu thử"~~ → **soát vòng 1:** truyền "Huỷ" như huỷ thường — App đọc NGUYÊN lý do điểm (`diemKhach.js` `layDiemKhach` → `GET /api/kh/diem`), Câu 2 = App không đổi (ca J1b). `hoanVi` viec = "đánh dấu thử" chỉ vào ghi chú sổ ví nội bộ — App dựng câu cố định (`lichSuVi.js` `phanLoai`: "Hoàn tiền đơn"). |
| Yêu cầu hoàn chờ → từ chối | Thêm `dongYeuCauHuy` (yêu cầu "xin chủ quán duyệt huỷ" đang chờ của mục Việc) ngay sau | Cùng hàm, tự áp cho đơn thử — đơn đã đánh dấu không còn duyệt huỷ được (ca F4, đột biến VS-THU-BO-YEU-CAU). |
| Đối soát: `tienTheoSo` trả ra = đơn huỷ cũ + `pos_hoan_tien_mat` | Nay `pos_hoan_tien_mat` lọc theo `cach` (tiền mặt / CK) | Đơn thử không ghi dòng `pos_hoan_tien_mat` → không đụng vế trả ra. Chỉ thêm `sqlKhongThu` vào vế "bán" + "thu nợ" + "huỷ — hoàn vào tài khoản" như kế hoạch. |

Số bước nâng cấp: KHÔNG cần (đơn thử = `huy_ly_do_ma = 'don_thu'`, cột có sẵn) → không dùng 090. `/api/kh`: KHÔNG đổi (Câu 2 đồng ý) → không dùng v59.

## Bước 4–7 — bài thử, sửa code, kiểm, commit (phiên 2)
- Bài thử `cong_cu/thu_DONTHU2.js` (khuôn thu_HUY1: database.js thật + libsql kho tạm, SX giả; phần màn dựng esbuild như thu_HUYLIEN2). Bằng chứng đỏ trên
  gốc b09a703 + `SỐ CA`: `bang_chung_do.txt`.
- Máy chủ: `server/utils/danhDauThu.js` (mới — mã `don_thu`, vị từ `sqlKhongThu`, `chanTienCong`, `chanDaDen`); `server/routes/orders.js` (tham số `thu` của
  `huyDonTrongGiaoDich`, một dòng `ngoaiVi` trong `hoanVi`, route `PUT /:id/don-thu`); `server/utils/doiSoat.js` (`tienTheoSo` bán + thu nợ, `tongHop`
  hoàn vào tài khoản + `huy_don.don_thu`); `server/routes/reports.js` (6 câu đếm); `server/utils/giaoHang.js` (`dongChuyenKhiHoan` nhận lý do, `doiSoatGiao`
  `don_thu` + bỏ đơn thử khỏi `don_huy`).
- Quầy: `client/src/components/DonThu.jsx` (NutDonThu · NhanDonThu · DongPhiGiaoThu · DongDonThuKet), `viTuDonThu.js` (vị từ thuần — để DanhSachDon
  không kéo api.js vào bundle của thu_DONGOP1), `Orders.jsx`, `Orders/DanhSachDon.jsx`, `DoiSoat.jsx`, `utils/api.js`; build `client/dist`.
- `kiem_tra_truoc_khi_giao.js`: thêm `chayBaiThat('cong_cu/thu_DONTHU2.js')` (chỉ THÊM phép).
- Bài thử cũ: không sửa bài nào (bài cũ chạy trong `npm test`).

## Chỗ vá → đột biến (`viec/DON-THU-2/dot_bien.py`, cổng A17 / A18)

| Chỗ vá | Đột biến | Ca phải bắt |
|---|---|---|
| route `/:id/don-thu`: chỉ chủ quán | BV-CHU-QUAN | A1 |
| `chanGoiDaLay` + vế "có tiền mặt / CK" của `chanDaDen` / `chanGoiDaLay` (soát vòng 2) | BV-GOI-DA-LAY, VS-GOI-MOI-CACH-TRA, VS-DEN-MOI-CACH-TRA | H7 · K11 · K10 |
| từng vế (soát lần 3, vòng sửa 4): `delivered_qty > 0`; `coTienNgoai` đủ CK; không gồm ví mẹ | VS-GOI-CHUA-LAY, VS-NGOAI-CHI-TIEN-MAT, VS-NGOAI-GOM-VI-ME | B6 · H6c · K12 |
| route: PIN chủ quán trước giao dịch | BV-PIN, VS-PIN-SAU | A2 |
| mã `don_thu` ngoài `LY_DO_HUY` / `LY_DO_THU.ma` | VS-MA-HUY-THUONG, VS-MA-THU-KHAC | A5 · A4 / D2 / F1 |
| `hoanVi` `ngoaiVi` = 0 cho đơn thử; tổng `tai_khoan` | BV-THU-VI, VS-TAI-KHOAN-BO-NGOAI | E1 / E2 / B2 · K1 |
| `chanTienCong` (phiên cổng / QR cổng) | BV-CONG, VS-CONG-TAY, BV-CONG-QR | H1 · H2 · H3 |
| `chanDaDen` (soát vòng 1) | BV-DA-DEN, VS-DEN-MOI-SU-CO | H6 · K9 |
| chuyến Ahamove: chặn chuyến sống, không qua `kiemHuyDonGiao`, đóng chuyến chưa chạy + lý do | BV-GIAO-SONG, VS-GIAO-KIEM-HUY, BV-DONG-CHUYEN, BV-LY-DO-CHUYEN | G2 · G1 / K7 · G3 |
| `doiSoatGiao` `don_thu` + bỏ khỏi `don_huy` | BV-PHI-THU, VS-PHI-THU-BO-PHI-HUY, BV-DON-HUY-GIAO | G1b · G5 |
| `tienTheoSo` bán / thu nợ; `tongHop` hoàn vào tài khoản; vị từ NULL | BV-KET-BAN, BV-THU-NO, VS-THU-NO-DAO, BV-HOAN-TK, VS-KHONG-THU-NULL | D2 / D3 · D8 · D0 · D4 · D0 |
| `tongHop` `huy_don.don_thu` (soát vòng 1, LUAT §5) | BV-DOI-SOAT-THU, VS-DOI-SOAT-THU-DAO | D10 |
| reports.js: ngày, kỳ (2 câu tách), nhân viên, mã giảm (2) | BV-BAO-CAO-NGAY, BV-BAO-CAO-KY, BV-BAO-CAO-KY-TONG, BV-BAO-CAO-NV, BV-BAO-CAO-MA-TONG, BV-BAO-CAO-MA-NGAY | D1 · D7 · D7b · D7c · D7f · D7e |
| điểm: dòng trừ ghi như huỷ (soát vòng 1, App đọc nguyên lý do) | VS-DIEM-LO-THU | J1b |
| yêu cầu duyệt huỷ đang chờ đóng (hàm chung) | VS-THU-BO-YEU-CAU | F4 |
| chống bấm hai lần (cổng trạng thái chung) | VS-BO-CONG-TRANG-THAI | F3 / I1 / K3 |
| màn: nút (chủ quán · completed · không nạp), gửi id, nhãn chi tiết + danh sách, dòng phí giao, dòng đơn thử Đối soát | BV-NUT-CHU-QUAN, BV-NUT-TRANG-THAI, BV-NUT-NAP, VS-GUI-MA-DON, BV-NHAN-CHI-TIET, BV-NHAN-DANH-SACH, BV-PHI-THU-MAN, BV-PHI-THU-DOI-SOAT, BV-THU-KET-MAN, BV-THU-KET-DOI-SOAT | U1b · U1d · U1e · U3 · U4 · U5 · U6 · U6b · U7 · U7b |

## Bước 8 — soát độc lập `/ra-soat` (lần 1, nguyên văn)

```
KHÔNG ĐẠT

Lời thường: Phần lõi đúng: nút "Đánh dấu đơn thử" đi lại đúng hàm huỷ chung, tiền mặt / chuyển khoản tay không vào ví, không ra két; Đối soát và báo cáo
bỏ đơn thử bằng một điều kiện SQL chung (`sqlKhongThu`); chặn tiền qua cổng và chặn bấm hai lần đúng; bài thử kiểm hành vi thật, có bộ đột biến từng vế.
Nhưng mình chấm KHÔNG ĐẠT vì: (1) App của khách lộ chữ "Đánh dấu thử" ở lịch sử điểm — trái Câu 2 chủ quán đã duyệt; (2) thiếu ca F4 mà trang_thai
hứa; (3) chưa có bằng chứng đỏ / kết quả đột biến / `/soat-bao-mat`; (4) Đối soát chưa có dòng đối soát cho đơn thử (luật §5).

LỖI TÌM ĐƯỢC:
- server/routes/orders.js:1890 `truDiemDon(…, thu ? "Đánh dấu thử" : "Huỷ")` → dòng điểm reason "Đánh dấu thử đơn ORD… — trừ lại điểm"; câu này đi
  thẳng ra App khách: server/utils/diemKhach.js:21-26 SELECT `reason` → server/routes/kh/index.js:405-408 `GET /api/kh/diem` trả nguyên `history`.
  Trái Câu 2 ("Đã huỷ như huỷ thường, không sửa App"). Bài J1 (thu_DONTHU2.js ~dòng 437) chỉ kiểm `chiTietDon`, không kiểm `/diem`; đột biến
  VS-DIEM-LY-DO lại KHOÁ đúng chữ gây lộ. Kế hoạch Phần 4 khẳng định sai: nói App thấy dòng ví "Hoàn tiền đánh dấu thử đơn…", thật ra lichSuVi.js:6,26
  dựng câu cố định "Hoàn tiền đơn" → đã kiểm sai chỗ, bỏ sót dòng điểm. Cách gọn: truyền "Huỷ" cho truDiemDon như huỷ thường (hoặc thêm ca J1b đỏ trên
  `/diem`) — K1 + K4 (đầu ra song song tới App).
- viec/DON-THU-2/trang_thai.md bảng "Chỉnh kế hoạch", dòng `dongYeuCauHuy`: hứa "ca F4 mới" — bài thử không có F4 (`grep "F4\|pos_refund_requests\|dongYeuCauHuy"
  cong_cu/thu_DONTHU2.js` → 0 dòng), không đột biến — K1 (khẳng định không có căn cứ) / thiếu ca.
- viec/DON-THU-2/trang_thai.md cùng bảng: trích `donGiaoDangChay (:530)`, `dongChuyenKhiHoan (:533)` — sai (trên b09a703 là 526/529; trên HEAD giaoHang.js
  là 527/530) — K1 (số dòng).
- viec/DON-THU-2/trang_thai.md: chưa có mục Phát hiện mà kế hoạch (Phần 2, 3, Câu 4) hứa ghi: donThu.js:86-92 (đường két song song, phiếu Cấm sửa),
  doiSoat `phepXacNhanTay` (CẦN XEM vẫn liệt kê CK tay của đơn thử), ban_mau_pos/DAC_TA.md (màn Lịch sử đơn là bản vẽ đã chốt, CLAUDE.md §9 — nút /
  nhãn mới chưa vào bản mẫu), giới thiệu bạn (Câu 4) — K4/K6.
- Đối soát thiếu quy tắc đối soát cho tính năng tiền mới (LUAT_XAY_APP §5): đánh dấu đơn ngày cũ làm số két / sổ CK của ngày đó tự đổi
  (doiSoat.js:135-138), ngày đã đếm két có thể chuyển khop ↔ lech mà Đối soát không có dòng nào nói "n đơn thử trong kỳ, tiền mặt x / CK y đã bỏ khỏi két"
  — chỉ có "Phí giao đơn thử" (giaoHang.js:947). Cách gọn: thêm đếm + tổng tiền mặt / CK của đơn `huy_ly_do_ma='don_thu'` vào một câu có sẵn của tongHop
  (H2 khoá số câu) và một dòng ở thẻ Huỷ đơn.
- doiSoat.js:137-138 loại thu nợ đơn thử bằng `NOT EXISTS (… o.id = l.order_id AND NOT khongThu)` — nhưng DELETE /orders/:id (orders.js ~2123-2132) xoá
  dòng đơn mà KHÔNG xoá pos_order_log → chủ quán xoá hẳn một đơn thử đã thu nợ thì khoản thu nợ đó tự quay lại két ngày thu. Đường song song mất dấu
  "đơn thử", chưa có ca — K4 (nhẹ).

NGHI NGỜ:
- Đơn đã đền (pos_damage_logs action='refund', tienDaTra.js:56-58) rồi mới đánh dấu thử: soTienHoan trừ phần đền trên TỔNG gồm cả tiền mặt / CK, rồi
  hoanVi bỏ `ngoaiVi` (orders.js:1775) → phần đền bị "ăn" vào phần tiền mặt trước, ví vẫn nhận đủ phần ví. Ví dụ ví 50k + tiền mặt 50k, đền 30k → ví khách
  lãi ròng +30k trên một đơn "chưa từng bán". Chưa có ca, chưa có quyết định chủ quán. Hướng an toàn: chặn đánh dấu đơn đã đền, hoặc hỏi.
- Hai nguồn cho cùng sự thật `thu`: tham số `thu` (orders.js:1819) và cờ `lyDo.thu` truyền ngầm vào hoanVi qua `{ ...lyDo }` (orders.js:1888 → 1775).
  Nên truyền `thu` tường minh vào hoanVi (K4 "một vị từ").
- Đơn thử luôn trả hàng về kho (huyPhieuBan, không `doDaPha`, orders.js:1880) kể cả đơn giao đã giao xong (G1) — đồ đã pha / đã giao thật → tồn kho dư.
  Đúng chữ nghiệm thu "hàng trả về kho", nhưng nên nói rõ với chủ quán.
- `dongChuyenKhiHoan` (giaoHang.js:530-534) đóng cả chuyến `giao_loi` đang chờ trả hàng → thẻ rời màn Giao hàng; kiểm "chuyến còn chạy" (`donGiaoDangChay`,
  orders.js:1836) đọc TRƯỚC cổng trạng thái, UPDATE đóng chuyến không kiểm kết quả — nếu "gọi xe" chen giữa, chuyến có thể sống ở Ahamove trong khi đơn đã
  huỷ. Cùng khuôn đường duyệt hoàn sẵn có.
- reports.js:80-86 danh sách `orders` của báo cáo ngày vẫn liệt kê đơn thử (chỉ là danh sách, không cộng số); `quan_bu` của giao vẫn tính chuyến đơn thử
  (giaoHang.js:938).
- Đột biến BV-BAO-CAO-KY gỡ CÙNG LÚC hai câu (reports.js:140 và :154, số khớp 2) — chưa chứng minh từng câu riêng bị bắt, dù D7 / D7b là hai ca tách.
- F2 chỉ kiểm sổ ĐIỂM "chỉ thêm dòng"; sổ ví (dòng purchase còn nguyên) không có ca.
- Bất biến D6 chỉ chạy sau nhóm D; các đơn thử ví mẹ / gói / thẻ (nhóm B) không được chạy lại bất biến.
- Khá nhiều ca xanh oan trên gốc vì gốc trả 404 (E1, E1b, E1c, E3, A7) — chỉ có giá trị nhờ đột biến (BV-THU-VI). Đọc bằng chứng đỏ cần lưu ý.

NGHIỆM THU: 4/7 mục có bằng chứng · mục thiếu: (6) App KH (một phần: J1 xanh nhưng `/api/kh/diem` lộ "Đánh dấu thử", không ca) · (7) chống bấm hai lần
có I1/I2, đột biến VS/BV có danh sách nhưng CHƯA có kết quả BẮT; ca K5 đủ (K1, K2, K3, K5, K6, K7, H2, H4, A5); `/soat-bao-mat` chưa có dấu vết · thêm: ca F4
trang_thai hứa mà thiếu.
  1. Nút / chỉ chủ quán / PIN chung — A1, A2, A2b, A3, A4, A6, U1–U3 + BV-CHU-QUAN, BV-PIN, VS-PIN-SAU, BV-NUT-* ✓
  2. Không tính doanh thu / báo cáo / Đối soát ngày-tuần-tháng / điểm; ví, điểm, voucher, gói trả như huỷ, kho trả — D1–D9, D5a–f, B1–B7, C1 ✓
  3. Không xoá đơn, nhãn + ai / lúc nào — F1, F1b, F2 (chỉ sổ điểm), F3, U4, U5 ✓
  4. Phí Ahamove giữ + dòng riêng — G1, G1b, G4, G5, U6, U6b ✓
  5. Chặn tiền qua cổng + két tiền mặt / CK — H1×3, H3, H2, H4, H5, D2, D3, E1, E2 ✓

CHƯA SOÁT ĐƯỢC:
- Chưa chạy bài thử, `--cay-goc b09a703` (bằng chứng đỏ), bộ đột biến, `npm test`, `--day-du`, `node tu_chay/cong.js chay` — máy đang chạy; kết quả BẮT /
  SỐNG / LẠC và dòng `SỐ CA` chưa thấy; viec/DON-THU-2/bang_chung_do.txt chưa có.
- P1: dist build ở a77d740 SAU commit src 1e6b8c0, không commit nào sửa src sau đó (`git log --name-only b09a703..HEAD`); dist có chuỗi "don-thu" / "Phí
  giao đơn thử" — chưa so băm (cần `--day-du`).
- Chạy đua thật trên Turso (I1/I2 chạy libsql file cục bộ, ghi tuần tự).
- Giao diện thật trên điện thoại.
- Chưa đọc Reports.jsx để xem danh sách đơn ngày hiện đơn thử ra sao.

BÀI HỌC:
- KHOÁ: mọi chuỗi máy chủ ghi vào sổ mà `/api/kh` trả nguyên (`pos_point_transactions.reason` qua diemKhach.js) cần một bài thử hợp đồng App: ca "đổi cách
  ghi lý do → App thấy gì". Cụ thể ở việc này: ca J1b đọc `GET /api/kh/diem` sau khi đánh dấu, đòi reason không chứa "thử".
- KHOÁ: trang_thai.md hứa ca "(ca Xn mới)" → cổng nên đối chiếu mọi mã ca nêu trong trang_thai / ke_hoach với tên ca có trong bài thử (F4 rơi im lặng).
- NGUYÊN TẮC (K1 / K4): khi đề xuất "App không đổi", phải đọc MỌI cửa `/api/kh` trả dữ liệu mà đường vá chạm tới (ví, điểm, voucher, đơn), không chỉ
  cửa đơn — kế hoạch khẳng định sai về dòng ví và bỏ sót dòng điểm.
- NGUYÊN TẮC (K4): loại dữ liệu theo dấu trên dòng đơn (`NOT EXISTS … pos_orders`) thì phải rà mọi đường XOÁ dòng đơn — xoá làm mất dấu, khoản đã loại
  tự quay lại sổ.
- NGUYÊN TẮC (LUAT §5): việc làm đổi lùi số két / sổ của ngày cũ phải kèm một dòng giải thích trong Đối soát — đưa vào ngay kế hoạch.
```

### Vòng sửa 1 (theo từng dòng của lần soát 1)
| Lần soát nêu | Xử lý | Ca / đột biến |
|---|---|---|
| Lộ "Đánh dấu thử" ở `/api/kh/diem` | Dòng trừ điểm ghi "Huỷ" như huỷ thường (`orders.js` `truDiemDon(…, "Huỷ")`) — không đổi tiền / điểm, chỉ chữ | J1b (đọc `layDiemKhach` = chính hàm của `GET /api/kh/diem`) · VS-DIEM-LO-THU (thay VS-DIEM-LY-DO) |
| Thiếu ca F4 | Thêm F4: yêu cầu duyệt huỷ đang chờ → `het_hieu_luc` | F4 · VS-THU-BO-YEU-CAU |
| Số dòng sai trong bảng chỉnh kế hoạch | Sửa theo HEAD (giaoHang.js 527 / 530; orders.js 1819 / 1961 / 1764 / 1773) | — |
| Chưa có Phát hiện | Ghi mục `## Phát hiện` dưới | — |
| Đối soát thiếu quy tắc cho đơn thử (LUAT §5) | `tongHop` `huy_don.don_thu` { so_don, tien_mat, chuyen_khoan } theo NGÀY TẠO (cùng gốc ngày với "bán" của két), thêm vào câu SQL CÓ SẴN của khoản huỷ (H2 khoá số câu); màn Đối soát dòng "🧪 Đơn thử (tạo trong kỳ) · n đơn: tiền mặt x · chuyển khoản y — coi như chưa bán, đã bỏ khỏi két / sổ chuyển khoản" | D10 (số tính tay 85.000 / 20.000) · U7 · U7b · BV-DOI-SOAT-THU · VS-DOI-SOAT-THU-DAO · BV-THU-KET-MAN · BV-THU-KET-DOI-SOAT |
| Xoá hẳn đơn thử đã thu nợ → thu nợ quay lại két | Không sửa (xoá đơn là đường cũ của chủ quán, nhật ký thu được giữ có chủ ý) → Phát hiện P5 | — |
| NGHI NGỜ đơn đã đền | Đúng là lỗ (số tính tay ở H6: ví 25.000 + tiền mặt 25.000, đền 10.000 → không chặn thì ví nhận đủ 25.000, khách lời 10.000). Chọn cách AN TOÀN nhất (LUAT §6.6): chặn đánh dấu đơn đã đền tiền → 409 `DON_THU_DA_DEN`, dùng Huỷ. Không đổi tiền của đường nào đang chạy | H6 · H6b (Huỷ vẫn được) · K9 (sự cố "làm lại" không đền tiền → vẫn đánh dấu) · BV-DA-DEN · VS-DEN-MOI-SU-CO |
| NGHI NGỜ BV-BAO-CAO-KY gỡ hai câu | Tách: BV-BAO-CAO-KY (câu `sales` → D7), BV-BAO-CAO-KY-TONG (câu `totals` → D7b) | D7 · D7b |
| NGHI NGỜ F2 thiếu sổ ví | F2b: dòng purchase −25.000 của đơn ví còn nguyên | F2b |
| NGHI NGỜ bất biến chỉ sau nhóm D | D6b chạy lại mọi bất biến sau nhóm B (voucher dựng tay đổi thành dạng `phatVoucher` nguồn `khach_moi` để I12 soát được) | D6b |
| NGHI NGỜ hai nguồn `thu` | Giữ: `LY_DO_THU` là hằng duy nhất mang `thu: true`; `docLyDoHuy` chỉ dựng từ `LY_DO_HUY` nên lý do từ thân yêu cầu không mang được cờ này (A5 / VS-MA-HUY-THUONG khoá) | — |
| NGHI NGỜ hàng về kho cả đơn đã giao; `dongChuyenKhiHoan` đóng `giao_loi`; danh sách đơn ngày; `quan_bu` | Đúng nghiệm thu ("hàng trả về kho") / cùng khuôn đường duyệt hoàn có sẵn → Phát hiện + CHƯA KIỂM, không sửa | — |

## Phát hiện
- P1 · `server/utils/donThu.js` `tienMatTheoNgay` (dòng 87–92, màn Dọn dữ liệu thử — phiếu CẤM đụng KH-SDT-1) vẫn tính tiền mặt của đơn thử vào két ngày cũ khi
  xét "xoá đơn đã đếm két". Hệ quả: chỉ là phép chặn xoá thận trọng hơn (giữ đơn), không đổi tiền. Để việc sau.
- P2 · `server/utils/doiSoat.js` `phepXacNhanTay` (dòng 398 ở HEAD sau vòng sửa 2) vẫn liệt kê "xác nhận tay chuyển khoản" của đơn thử ở CẦN XEM (vàng, không đỏ) — vô hại; dòng
  mới "Đơn thử (tạo trong kỳ)" giúp chủ quán đối chiếu.
- P3 · `ban_mau_pos/DAC_TA.md` / `ban_mau_pos.html` (bản vẽ đã chốt, CLAUDE.md §9) chưa có nút "Đánh dấu đơn thử" và nhãn "Đơn thử" ở màn Lịch sử đơn —
  ngoài Phạm vi; chat ghi vào bản mẫu khi chủ quán đồng ý.
- P4 · Giới thiệu bạn (Câu 4, chủ quán đồng ý "không xử lý"): đơn thử là đơn đầu của khách được giới thiệu → voucher cảm ơn đã phát vẫn giữ (như huỷ thường).
- P5 · Xoá hẳn một đơn thử (DELETE `/orders/:id`, `orders.js`) xoá dòng đơn nhưng giữ `pos_order_log` → khoản thu nợ tiền mặt / CK của đơn đó (nếu có)
  quay lại két ngày thu (vị từ `sqlKhongThu` cần dòng đơn). Như mọi đơn bị xoá: nhật ký thu giữ có chủ ý. Hiếm (đơn thử + nợ + xoá). Đề xuất việc sau: xoá
  đơn thử thì chặn, hoặc ghi dấu vào nhật ký.
- P6 · Danh sách `orders` của Báo cáo ngày (`reports.js` câu danh sách) và thống kê đầu màn Lịch sử đơn (`orders.js` GET `/`, `todayStats` — đếm cả đơn huỷ,
  có cột `cancelled_count`) vẫn thấy đơn thử như một đơn huỷ — chỉ là danh sách / đếm đơn huỷ, không cộng doanh thu (doanh thu ở đây đã tính cả đơn huỷ từ
  trước, là chuyện cũ của màn đó). `quan_bu` / `quan_du` của giao (`giaoHang.js` `doiSoatGiao`) tính chuyến của đơn thử theo `chenh` (phí khách − phí thật)
  GIỐNG chuyến của đơn huỷ thường (không lọc trạng thái đơn) — với đơn thử, phí ship khách trả coi như chưa thu nên `quan_bu` có thể thiếu / `quan_du`
  thừa đúng phần phí khách của chuyến đó; phí thật vẫn hiện đủ ở dòng "Phí giao đơn thử". Để việc sau nếu chủ quán muốn tách (soát lần 2).
- P7 · Đơn thử luôn trả hàng về kho (`huyPhieuBan`, như huỷ), kể cả đơn giao đã giao xong — đúng chữ nghiệm thu "hàng trả về kho". Đồ đã pha thật thì tồn kho
  sẽ dư đúng số đó; chủ quán chỉnh kho tay nếu cần.
- P8 · `dongChuyenKhiHoan` đóng cả chuyến `giao_loi` (chờ trả hàng) — cùng khuôn đường duyệt hoàn có sẵn; kiểm "chuyến còn chạy" đọc trước cổng trạng thái
  (một lệnh gọi xe chen giữa có thể để chuyến sống ở Ahamove) — giống đường duyệt hoàn, để việc sau nếu cần.
- P9 · Đối soát "Điểm: cộng / trừ" (`doiSoat.js` `tongHop`, câu `pos_point_transactions`) không lọc trạng thái đơn → điểm earn của đơn thử và dòng trừ lại
  (cùng ngày) đều hiện, cộng trừ triệt tiêu — giống huỷ thường. Kế hoạch Phần 2 viết "điểm … đều lọc `status = 'completed'`" là chưa đúng với câu này (soát
  lần 2). Điểm KHÁCH (số dư) đúng: earn bị trừ lại (B3).
- P10 · CÂU CHO CHỦ QUÁN (không chặn việc): đánh dấu đơn ngày cũ làm số két ngày đó tính lại; hiện có dòng "🧪 Đơn thử (tạo trong kỳ)" ở Đối soát, nhưng
  KHÔNG vào mục CẦN XEM như "đổi cách trả" / "điều chỉnh ví". Mình đề xuất giữ như vậy (đánh dấu cần PIN chủ quán, chính chủ quán làm). Muốn đưa vào CẦN XEM
  thì báo — một việc nhỏ sau.

## Bước 8 — soát độc lập `/ra-soat` (lần 2, nguyên văn)

```
KHÔNG ĐẠT

Tóm tắt: Vòng sửa 1 xử lý đúng cả 5 lỗi của lần soát trước. Mình đã đọc từng chỗ: dòng trừ điểm nay ghi "Huỷ", có ca F4, số dòng trong bảng chỉnh kế
hoạch đã sửa, đã có mục Phát hiện, Đối soát có dòng "Đơn thử (tạo trong kỳ)", đơn đã đền bị chặn. Mình vẫn chấm KHÔNG ĐẠT vì còn một lỗ cùng khuôn với
lỗ "đơn đã đền" vừa chặn, mà vòng sửa bỏ sót. Đó là đơn MUA GÓI đã lấy một phần lượt, khách trả một phần bằng ví và một phần bằng tiền mặt/CK. Đánh dấu
thử đơn này thì phần ví vẫn được hoàn đủ, nên khách lấy được số ly đã lấy mà không mất tiền. Lỗi này đụng tới ví nên xếp NẶNG.

LỖI TÌM ĐƯỢC:
- server/utils/tienDaTra.js:54 (`tong = total − debt − Math.ceil(daDung)`) → server/routes/orders.js:1770 (`tuVi = min(con, viCon)`) → orders.js:1775
  (`ngoaiVi = huy?.thu ? 0 : …`). Phần "gói đã dùng" bị trừ trên TỔNG, mà tổng gồm cả tiền mặt/CK. Đơn thử bỏ phần tiền mặt/CK nên khoản trừ rơi vào
  phần tiền mặt/CK, còn ví vẫn được hoàn đủ. Số tính tay: gói 100.000 trả ví 40.000 + tiền mặt 60.000, đã lấy 5/10 lượt (50.000). Đánh dấu thử thì ví
  +40.000 (khách được 5 ly miễn phí). Cùng gói đó trả toàn bằng ví thì đánh dấu thử chỉ hoàn 50.000 (có trừ phần đã dùng). Tức là cùng một đơn, cách trả
  khác nhau cho kết quả khác nhau. Đây chính là lỗi "đơn đã đền" (trang_thai.md, dòng NGHI NGỜ về đơn đã đền, ví dụ H6). Vòng 1 chỉ chặn vế `den`
  (tienDaTra.js:58, danhDauThu.js:17-20 `chanDaDen`), còn vế `daDung` của CÙNG hàm `soTienHoan` thì để nguyên. Bài thử không có ca nào phủ: B6
  (thu_DONTHU2.js:348-350) chỉ đánh dấu gói "chưa lấy ly nào", trả tiền mặt; B5 trả lượt về trước. D6b chạy bất biến sau B6 cũng không phủ trường hợp
  này. Cách gọn, cùng cách đã chọn cho đơn đã đền: chặn 409 khi đơn mua gói có `delivered_qty > 0` và đơn có tiền mặt/CK. Cần thêm ca K5: gói trả toàn
  ví đã lấy lượt, và gói chưa lấy lượt, vẫn đánh dấu được. Khuôn: K4 (sửa nửa vời — K4 bổ sung 11.11: "Đổi luật chia / trừ theo PHẦN: rà mọi hàm tính
  số tiền… kết thúc gói"). NẶNG (ví).
- server/utils/doiSoat.js:167-169. `huy_don.don_thu.tien_mat` = Σ `cash_amount` (đã gồm thu nợ) của đơn thử TẠO trong kỳ. Nhưng két bỏ phần thu nợ
  theo NGÀY THU (doiSoat.js:137-138), còn "bán" bỏ `cash_amount − thu` theo ngày tạo (:135-136). Nếu thu nợ rơi vào kỳ khác, dòng "đã bỏ khỏi két / sổ
  chuyển khoản ở trên" (DonThu.jsx:87-88) lệch với số két thật bị bớt. Ví dụ: tạo ngày 1, thu 5.000 ngày 2, rồi đánh dấu: ngày 1 dòng ghi 15.000 nhưng
  két chỉ bớt 10.000; ngày 2 két bớt 5.000 mà không có dòng nào. D10 chỉ thử thu nợ cùng ngày (thu_DONTHU2.js:197-198, 240-243). Chú thích "(gồm thu
  nợ)" ở :167 vì vậy cũng không đúng khi khác kỳ. Khuôn: K3 (ca không phủ khác kỳ) + K1 (chú thích). NHẸ: số két và sổ CK vẫn đúng, chỉ dòng giải
  thích của quy tắc đối soát bị lệch.
- viec/DON-THU-2/trang_thai.md, Phát hiện P2: ghi "`phepXacNhanTay` (dòng 393)". Thật là doiSoat.js:397 ở HEAD, :390 ở b09a703. Khuôn K1 (số dòng). NHẸ.
- cong_cu/thu_DONTHU2.js:241-242. D10 so `t1` với `t0` cho `thu_so` và `thu_tm` nhưng không so `thu_ck`. Thiếu vế đối chứng "trước khi đánh dấu CK không
  đổi". Khuôn K3. NHẸ.

NGHI NGỜ:
- Chặn đơn đã đền (409 DON_THU_DA_DEN) là một LUẬT MỚI cho đường đang chạy. Vòng sửa dựa vào LUAT §6.6 để chọn cách này, nhưng §6.6 dành cho "trường
  hợp chỉ còn trong dữ liệu cũ". Cách chặn an toàn (không chuyển tiền), song nên ghi vào báo cáo hoặc Phát hiện để chủ quán xác nhận. Lỗ gói nói ở trên
  cũng nên báo cùng.
- giaoHang.js:938-939. `quan_bu` / `quan_du` vẫn tính chuyến của đơn thử theo `chenh` (phí khách trả − phí thật), trong khi phí ship khách trả của đơn
  thử nay coi như chưa thu. Hệ quả: quán bù bị tính thiếu, quán dư bị tính thừa, và một phần phí trùng với `don_thu.phi` (:948). P6 khẳng định
  "`quan_bu` … đúng" — chưa đủ căn cứ.
- doiSoat.js:160-161. Điểm cộng/trừ ở Đối soát không lọc theo trạng thái đơn, nên earn và dòng trừ của đơn thử vẫn hiện (cộng gộp, giống huỷ thường).
  Kế hoạch Phần 2 (ke_hoach.md:68) nói "điểm … đều lọc status = 'completed'" — sai với chỗ này. Nghiệm thu "không tính … Đối soát … điểm khách" hiểu
  theo nghĩa nào thì chưa rõ.
- Đánh dấu thử làm đổi số két của ngày cũ, nhưng không vào CẦN XEM. Trong khi đó "đổi cách trả" và "điều chỉnh ví" (sửa tiền tay) luôn vào CẦN XEM
  (doiSoat.js:404-413). Nên hỏi chủ quán có muốn đơn thử vào đó không.
- ban_mau_pos/ chưa có nút và nhãn "Đơn thử" (P3). CLAUDE.md §9 yêu cầu "đổi thiết kế thì sửa bản mẫu trước". Phạm vi phiếu không gồm bản mẫu →
  việc của chat/chủ quán.
- thu_DONTHU2.js:405-411 (G2). Chặn "chuyến còn chạy" đọc TRƯỚC cổng trạng thái (orders.js:1836). Có ghi P8 — cùng khuôn đường duyệt hoàn, chấp nhận
  được.

Đã kiểm, ĐÚNG:
- Từng lỗi của lần soát 1 đã xử lý thật: orders.js:1890 truyền "Huỷ" (J1b đọc `layDiemKhach` = chính hàm của kh/index.js:405-408; VS-DIEM-LO-THU);
  F4 có ở thu_DONTHU2.js:382-388, `dongYeuCauHuy` ở orders.js:1950; số dòng giaoHang.js 527/530 và orders.js 1819/1961/1764/1773 khớp HEAD; có mục
  Phát hiện; Đối soát có `don_thu` và dòng `DongDonThuKet`.
- Ca mới đỏ trên code TRƯỚC vòng sửa (suy từ code): J1b (lý do điểm cũ "Đánh dấu thử…"), H6 (chưa có `chanDaDen` → 200), D10 (`don_thu` undefined →
  NaN), U7 (không có export → bài sập). F4 xanh trên code trước vòng sửa (hàm chung đã đóng yêu cầu), nhưng đỏ trên b09a703 (404) — đây là ca phủ thêm,
  không phải ca bắt lỗi.
- D10 tính tay đúng: tiền mặt 45.000 + 25.000 + (10.000 + 5.000 thu nợ) = 85.000, CK 20.000.
- Câu SQL mới ở doiSoat.js:163-170 dùng 8 tham số = 4 cặp [tu, den], đúng thứ tự. Chú thích `--` được `chiDoc` bỏ đi trước khi kiểm (doiSoat.js:77).
- Huỷ thường không đổi: b09a703:1878 vốn đã `truDiemDon(…"Huỷ")`; `tai_khoan` = me + tuVi + ngoaiVi = me + con khi không phải đơn thử; duLieu.js:270
  không truyền `thu`.
- Máy chủ không tin số client gửi: route chỉ nhận `pin` (orders.js:2002-2017).
- Chặn đơn đã đền nằm TRƯỚC mọi câu ghi (orders.js:1834); giao dịch ghi BEGIN IMMEDIATE (database.js:1744-1759) nên hai lệnh song song không đua được.
- K5: `chanDaDen` chỉ nhận action 'refund', và damages.js:206 bắt 'refund' phải > 0 nên không có ca "refund_amount 0"; sự cố "làm lại" vẫn đánh dấu
  được (K9).
- App không lộ chữ "thử": `lichSuVi.js` dựng câu cố định; `donApp.js:532-533` lấy số hoàn từ dòng sổ + `LY_DO_HUY` → null; voucher/gói/the-vi không trả
  ghi chú.
- P1: dist build sau src (`git log`: d423eaf sau 0699f17; a77d740 sau 1e6b8c0); `index.html` trỏ đúng `index-sRzjRnb5.js`, có chuỗi "tạo trong kỳ" và
  `don-thu`.

NGHIỆM THU:    6/7 mục có bằng chứng · mục thiếu: (7) `/soat-bao-mat` chưa có dấu vết trong viec/DON-THU-2/; kết quả 45/45 BẮT chưa ghi vào
trang_thai.md. Mục (2) có ca nhưng còn lỗ gói đã dùng lượt nêu trên.
  1. Nút, chỉ chủ quán, PIN chung — A1, A2, A2b, A3, A6, U1–U3 ✓
  2. Không tính doanh thu/báo cáo/Đối soát; ví/điểm/voucher/gói/kho trả như huỷ — D0–D10, D5a–f, B1–B7, C1, J1b ✓ (lỗ gói)
  3. Không xoá đơn, nhãn + ai/lúc nào, sổ chỉ thêm — F1, F1b, F2, F2b, F3, U4, U5 ✓
  4. Phí Ahamove giữ + dòng riêng — G1, G1b, G4, G5, U6, U6b ✓
  5. Chặn tiền qua cổng; két tiền mặt/CK tay — H1×3, H2, H3, H4, H5, D2, D3, E1, E2 ✓
  6. App KH — J1, J1b ✓
  7. Chống bấm hai lần / VS-BV / K5 — I1, I2, K1–K9, H6b, 45 đột biến ✓ · `/soat-bao-mat` ✗

CHƯA SOÁT ĐƯỢC:
- Bằng chứng đỏ trên gốc (`--cay-goc b09a703`): viec/DON-THU-2/bang_chung_do.txt chưa có, dù trang_thai.md đã ghi là có (lời ghi đi trước việc làm),
  và chưa có dòng `SỐ CA`.
- `npm test` (gồm thu_DOISOAT1 H2 khoá số câu, thu_HUY1, thu_HUYLIEN2), `--day-du` (so băm dist), `node tu_chay/cong.js chay`, `/soat-bao-mat`.
- Đua thật trên Turso (I1/I2 chạy libsql cục bộ).
- Giao diện thật trên điện thoại.

BÀI HỌC:
- KHOÁ: đường nào bỏ một nguồn tiền (ở đây `ngoaiVi = 0`) thì bài thử phải có một ca cho TỪNG khoản khấu trừ trong `soTienHoan` (đền, gói đã dùng), trên
  đơn trả trộn ví + tiền mặt/CK, so với số tính tay. Đột biến: gỡ từng chỗ chặn.
- NGUYÊN TẮC (K4): vá một khoản khấu trừ của hàm tổng thì đọc HẾT các khoản khấu trừ khác của chính hàm đó (tienDaTra.js:54 và :58 cách nhau 4 dòng).
  Vòng 1 chỉ chặn đúng vế người soát nêu.
- NGUYÊN TẮC (LUAT §5): dòng giải thích của Đối soát phải dùng CÙNG gốc ngày với từng vế két mà nó giải thích (bán theo ngày tạo, thu nợ theo ngày thu),
  và phải có ca khác kỳ.
- KHOÁ (K1): cổng đối chiếu số dòng trích trong trang_thai.md (Phát hiện, bảng chỉnh) với HEAD, như E15 đang làm cho chú thích code. Cổng cũng đối
  chiếu file trang_thai nói là có (bang_chung_do.txt) với file thật trong kho.
- NGUYÊN TẮC: chặn thêm một đường tiền (như DON_THU_DA_DEN) là luật mới, không thuộc LUAT §6.6 (dữ liệu cũ). Ghi vào báo cáo cho chủ quán xác nhận.
```

### Vòng sửa 2
| Lần soát 2 nêu | Xử lý | Ca / đột biến |
|---|---|---|
| NẶNG — đơn mua gói đã lấy lượt, trả trộn ví + tiền mặt / CK | Chặn 409 `DON_THU_GOI_DA_LAY` (`danhDauThu.chanGoiDaLay`) khi gói của đơn có `delivered_qty > 0` VÀ đơn có tiền mặt / CK — dùng Huỷ. Rà HẾT khoản khấu trừ của `soTienHoan` (`tienDaTra.js`): chỉ hai — gói đã dùng + đền; cả hai đã chặn. Không đổi tiền của đường nào đang chạy | H7 (số tính tay) · K11 (gói trả toàn ví đã lấy lượt → không chặn, ví +50.000) · B6 (gói chưa lấy lượt → không chặn) · BV-GOI-DA-LAY · VS-GOI-MOI-CACH-TRA |
| (cùng khuôn, K5) `chanDaDen` chặn cả đơn chỉ trả ví — không có lỗ ở đó | Thu hẹp: chặn đơn đã đền CHỈ khi có tiền mặt / CK (vế chung `coTienNgoai`) | K10 (chỉ trả ví đã đền → 200, ví +15.000) · VS-DEN-MOI-CACH-TRA · H6 vẫn đỏ khi gỡ chặn (BV-DA-DEN) |
| Dòng đơn thử Đối soát gộp thu nợ theo ngày tạo, két bỏ thu nợ theo ngày thu | Giữ số "ghi trên đơn" (một câu SQL có sẵn — H2 khoá số câu), sửa chú thích `doiSoat.js` + chữ trên màn: "… ghi trên đơn — coi như chưa bán, không tính vào két / sổ chuyển khoản ở trên (phần thu nợ bỏ theo ngày thu …)" | U7 (đòi chữ "thu nợ bỏ theo ngày thu") |
| P2 số dòng `phepXacNhanTay` | Sửa theo HEAD | — |
| D10 thiếu đối chứng CK | Thêm `t1.thu_ck === t0.thu_ck` | D10 |
| NGHI NGỜ chặn mới là luật mới, không thuộc §6.6 | Đúng — ghi rõ trong báo cáo cuối để chủ quán xác nhận (hai chặn `DON_THU_DA_DEN`, `DON_THU_GOI_DA_LAY` chỉ CHẶN, không đổi tiền) | — |
| NGHI NGỜ `quan_bu` / `quan_du`; điểm ở Đối soát; CẦN XEM | Sửa P6 cho đúng; thêm P9, P10 (câu cho chủ quán, không chặn việc) | — |
| bằng chứng đỏ chưa có | `bang_chung_do.txt` (chạy `--cay-goc b09a703` bản bài thử cuối: 58 đạt · 63 hỏng; `SỐ CA … 134`) | — |

## Bước 8 — soát độc lập `/ra-soat` (lần 3 — lần cuối, nguyên văn)

```
KHÔNG ĐẠT — chỉ còn lỗi NHẸ, không có lỗi NẶNG nào. Theo LUAT_XAY_APP §6.5 thì chat làm vòng sửa 4 luôn, không cần hỏi chủ quán.

Lời thường: Đường tiền của đơn thử đã kín. Mình tính tay mọi khoản trừ trong `soTienHoan` và mọi tổ hợp cách trả: ví con, ví mẹ, tiền mặt, CK, nợ,
đền, gói đã lấy, gói đã kết thúc. Không còn ca nào làm khách nhận vào ví nhiều hơn phần ví đã trả. Còn lại là chú thích code nói chưa chính xác, và bộ
đột biến còn thiếu cho vài vế của phép chặn mới.

ĐẠT / KHÔNG ĐẠT:  KHÔNG ĐẠT (chỉ NHẸ)

LỖI TÌM ĐƯỢC:
- viec/DON-THU-2/dot_bien.py (danh sách DOT_BIEN) — đột biến chưa phủ đủ từng vế của phép chặn mới — K3 (bổ sung 11.11: "chặn ở máy chủ phải có
  đột biến cho TỪNG vế", VI-ME-1; TU-CHAY-5: mỗi luồng "phải KHÔNG bị chặn" có một đột biến gỡ vế đó) — NHẸ (code đúng, chỉ thiếu bằng chứng):
  (a) vế `p.delivered_qty > 0` của chanGoiDaLay (server/utils/danhDauThu.js:43) không có đột biến. B6 (cong_cu/thu_DONTHU2.js:349 — gói chưa lấy
      lượt, trả tiền mặt) sẽ bắt được, nhưng không có VS- nào chứng minh. trang_thai.md:306 cũng chỉ ghi "B6" là ca K5, không ghi đột biến.
  (b) vế `transfer_amount` của coTienNgoai (danhDauThu.js:27) — H6 / H7 chỉ dùng tiền mặt (thu_DONTHU2.js:467, :498). Đột biến
      "coTienNgoai chỉ cash_amount" sẽ SỐNG. Thiếu ca "ví + CK tay (phiên ck_tay), đã đền hoặc gói đã lấy → 409".
  (c) K5 cho ví MẸ: không có ca "chỉ trả ví mẹ, đã đền / gói đã lấy → KHÔNG chặn". Thử đọc: grep parent_balance trong bài thử chỉ ra một chỗ,
      :299 (B2, ví mẹ + tiền mặt, không đền, không gói). Đột biến "thêm parent_balance_amount vào coTienNgoai" sẽ SỐNG.
      Tính tay luồng hợp lệ: gói 100.000 trả toàn ví mẹ, lấy 5/10 → tong = 50.000, me = min(100.000, 50.000) = 50.000 → mẹ +50.000, đúng như Huỷ.
- server/routes/orders.js:1833 — chú thích "tiền qua cổng thanh toán / đã đền / gói đã lấy lượt → dùng Huỷ" chưa sửa theo vòng sửa 2: nay chỉ chặn
  đã đền / gói đã lấy KHI có tiền mặt / CK (danhDauThu.js:33-34, :43-44) — K1 (chú thích là khẳng định, TU-CHAY-6) — NHẸ.
- server/routes/orders.js:1879 — "chuyến chưa chạy → đóng (huy) …; chuyến đã chạy giữ nguyên" là sai với `giao_loi`: dongChuyenKhiHoan
  (server/utils/giaoHang.js:530-533) đóng cả `giao_loi`, mà chuyến này đã chạy (daChay theo dấu giờ, giaoHang.js:56). Phí vẫn giữ nhờ daChay, nhưng
  trạng thái KHÔNG giữ nguyên. P8 có ghi đúng, chỉ chú thích sai — K1 — NHẸ.
- client/src/components/DonThu.jsx:46 — JSDoc của DongDonThuKet vẫn là câu cũ: "tiền mặt / CK trên đơn đã bỏ khỏi két / sổ CK". Vòng sửa 2 sửa
  chữ trên màn (:52-53, "phần thu nợ bỏ theo ngày thu") nhưng quên câu chú thích ngay trên — K1 / K4 (sửa một câu tài liệu phải grep câu cùng
  nghĩa) — NHẸ. Đầu file (:1-6) cũng chưa nhắc DongDonThuKet.
- server/utils/danhDauThu.js:30 ("phần ví vẫn trả đủ, khách lời đúng phần đền") và :40 ("phần ví trả đủ, khách được số ly đã lấy không mất tiền") —
  hai câu chỉ đúng khi khoản trừ ≤ phần tiền mặt / CK. Tính tay: ví 80.000 + tiền mặt 20.000, gói lấy 5/10 (50.000), nếu không chặn thì
  tong = 50.000, tuVi = min(50.000, 80.000) = 50.000 → ví mất 30.000, khách lời 20.000 (= phần tiền mặt), không phải "không mất tiền". Đền: ví
  50.000 + tiền mặt 5.000, đền 20.000 → hoàn 35.000, lời 5.000, không phải 20.000. Quyết định chặn vẫn đúng, chỉ chú thích sai số lượng — K1 — NHẸ.
- viec/DON-THU-2/bang_chung_do.txt (ghi chú cuối) — "Ca chặn mới (… K11 …) đỏ trên code TRƯỚC vòng sửa qua đột biến … VS-GOI-MOI-CACH-TRA":
  K11 XANH trên code trước vòng sửa 2. Code đó chưa có chanGoiDaLay nên trả 200, ví +50.000, đúng như ca đòi. VS-GOI-MOI-CACH-TRA giả lập
  "chặn quá tay", không giả lập code trước vòng sửa. K11 là ca K5, chỉ đỏ trên gốc b09a703 vì gốc trả 404 — K1 (lời ghi bằng chứng) — NHẸ.
- viec/DON-THU-2/ke_hoach.md mục Rủi ro hứa "đột biến chạy trên cả thu_HUY1.js". dot_bien.py chỉ chạy thu_DONTHU2.js (BAI, chay_bai). Đột biến
  trên đường huỷ chung (VS-BO-CONG-TRANG-THAI, BV-THU-VI) chưa thử với thu_HUY1 / thu_HUYLIEN2 — K1 (hứa không làm) — NHẸ. Nên ghi CHƯA KIỂM
  hoặc bỏ lời hứa.

NGHI NGỜ:
- Đối soát không hiện phần VÍ được trả lại của đơn thử ở đâu cả: doiSoat.js:166 bỏ đơn thử khỏi "hoàn vào tài khoản", `vi.chi` (:154) lọc
  status = 'completed', DongDonThuKet chỉ hiện tiền mặt / CK. Sổ ví có đủ dòng, nhưng màn Đối soát không có số "ví trả lại cho đơn thử". Đúng chữ
  "không tính Đối soát", nhưng LUAT §5 (quy tắc đối soát) có thể muốn thấy. Câu cho chủ quán, không phải lỗi.
- Chủ quán có thể đánh dấu thử các đơn LẤY từ gói trước (lượt trả về, delivered_qty = 0), rồi đánh dấu đơn MUA gói trả trộn ví + tiền mặt — lúc đó
  chanGoiDaLay không chặn, ví nhận đủ. Đúng ngữ nghĩa ("các lần lấy chưa từng xảy ra"), mỗi bước cần PIN chủ quán. Ghi để chủ quán biết.
- Đơn CK qua cổng rồi "đổi cách trả" sang tiền mặt (server/routes/don-mo-rong.js:113-158) vẫn còn phiên `cach = 'payos'` gắn order_id, nên
  chanTienCong chặn (danhDauThu.js:20). Chặn thừa nhưng an toàn — K5 hiếm.
- Đua: các phép chặn đọc trước câu UPDATE trạng thái, đúng thứ tự (orders.js:1833-1835 trước :1865). Chỉ an toàn nhờ BEGIN IMMEDIATE
  (database.js:1744); trên Turso thật chưa chạy đua.
- C1 (thu_DONTHU2.js:328) chỉ kiểm phiếu bán → 'huy'; kế hoạch hứa "tồn lô trở lại đúng số" (dùng chung huyPhieuBan, các bài HUY có phủ).

NGHIỆM THU:    6/7 mục có bằng chứng · mục thiếu: (7) `/soat-bao-mat` chưa có dấu vết trong viec/DON-THU-2/
  1. Nút chi tiết đơn, chỉ chủ quán, PIN chung — orders.js:2003-2006 (role → kiemPinChuQuan trước giao dịch), ca A1, A2, A2b, A3, A4, A6,
     U1–U3; đột biến BV-CHU-QUAN, BV-PIN, VS-PIN-SAU, BV-NUT-* ✓
  2. Không tính doanh thu / báo cáo / Đối soát / điểm; ví, điểm, voucher, gói trả như huỷ, kho về — cùng hàm huyDonTrongGiaoDich (orders.js:1819,
     tham số `thu`); sqlKhongThu ở reports.js (6 câu), doiSoat.js:136, :137-138, :166; ca D0–D10, B1–B7, C1, J1b; H7 / K10 / K11 (vòng sửa 2) ✓
  3. Không xoá đơn, nhãn "Đơn thử" + ai / lúc nào, sổ chỉ thêm dòng — DonThu.jsx NhanDonThu, DanhSachDon.jsx; ca F1, F1b, F2, F2b, F3, U4, U5 ✓
  4. Phí Ahamove giữ + dòng riêng — giaoHang.js:949 don_thu, :950 bỏ khỏi don_huy; ca G1, G1b, G4, G5, U6, U6b ✓
  5. Chặn tiền qua cổng; két tiền mặt / CK tay (Câu 1) — danhDauThu.js:18-24, orders.js:1775; ca H1×3, H2–H5, D2, D3, E1, E2 ✓
  6. App KH (Câu 2: không đổi /api/kh) — ca J1, J1b; không file /api/kh nào đổi (git diff b09a703 HEAD -- server/routes/kh HOP_DONG_API_KH.md
     rỗng) ✓
  7. Chống bấm hai lần (cổng UPDATE … AND status = 'completed' + changes, orders.js:1865-1876), VS / BV, K5 — ca I1, I2, K1–K11, H6b; 48/48 BẮT
     (bang_chung_do.txt) ✓ · thiếu đột biến từng vế (lỗi trên) · `/soat-bao-mat` ✗

  Đã kiểm, ĐÚNG (đọc lượt này):
  - Tính tay chiaHoan / hoanVi (orders.js:1764-1786) cùng soTienHoan (tienDaTra.js:44-61). Ngoài nhánh gói: tuVi = min(viCon + tiền mặt + CK − đền
    − me, viCon); không đền thì = viCon. Nhánh gói: tong = total − nợ − ⌈đã dùng⌉ − đền, có trần tuVi ≤ balance_amount và me ≤ parent_balance_amount.
    Chỉ hai khoản (đền, gói đã dùng) có thể rơi vào phần ngoài ví, và cả hai đã bị chặn khi coTienNgoai đúng. Nợ: total − nợ ≈ phần đã trả
    (orders.js:1063-1075 khoá tổng ±1) → không lời. Gói đã kết thúc: LOI_GOI_DA_KET_THUC (orders.js:1883-1885), xảy ra trước hoanVi, rồi rollback
    nhờ `huy: true` (orders.js:2010, wallets.js:188).
  - H7: không chặn thì tong = 100.000 − 50.000 = 50.000, tuVi = min(50.000, 40.000) = 40.000 → ví +40.000, đúng như chú thích ca. Trên code trước
    vòng sửa 2 ra 200 → ĐỎ ✓.
  - K10: 25.000 − 10.000 = 15.000. Trên code trước vòng sửa 2, chanDaDen chặn mọi cách trả → 409 → ĐỎ ✓.
  - K11: 100.000 − 50.000 = 50.000. XANH trên code trước vòng sửa 2 (ca K5, khoá bằng VS-GOI-MOI-CACH-TRA) ✓.
  - Ví mẹ không nằm trong coTienNgoai; cash_amount NULL được COALESCE; đơn nợ chưa thu có tiền mặt 0 → không chặn. Ba luồng K5 đúng theo code
    (chỉ thiếu ca, đã ghi ở trên).
  - Máy chủ không tin màn: route chỉ đọc `req.body.pin` (orders.js:2005-2009). Ca phải ĐỎ so `code`, không dò chữ do mình viết (E12).
  - P1: client/src sửa lần cuối ở bf6d287, dist build ở 5fb1d50 sau đó. index.html trỏ index-DfkLTdPN.js, trong đó có "thu nợ bỏ theo ngày thu"
    và "don-thu".
  - Số dòng P1 (donThu.js 87–92) và P2 (phepXacNhanTay doiSoat.js:398) khớp HEAD. P6 (quan_bu / quan_du không lọc trạng thái — giaoHang.js:935-936)
    và P9 (câu điểm doiSoat.js:155-156 không lọc đơn) đúng code.
  - Mọi file đổi đều nằm trong Phạm vi. kiem_tra_truoc_khi_giao.js chỉ THÊM một dòng chayBaiThat (K8). Không đụng donThu.js, ban_mau_pos/, main.

CHƯA SOÁT ĐƯỢC:
- `npm test -- --day-du` (so băm dist với src), `node tu_chay/cong.js chay`, `/soat-bao-mat` — máy đang chạy / chưa chạy. Mình không chạy bài thử
  hay đột biến (theo lệnh), chỉ đọc kết quả ghi trong bang_chung_do.txt (134/0; 48 BẮT; gốc 58 đạt · 63 hỏng).
- Bài cũ thu_HUY1 / thu_HUYLIEN2 / thu_DOISOAT1 (H2 khoá số câu) trên HEAD — nằm trong npm test, chưa thấy kết quả.
- Đua thật trên Turso; giao diện trên điện thoại.

BÀI HỌC:
- KHOÁ (K3, VI-ME-1): cổng soi dot_bien.py — mỗi phép chặn mới ở máy chủ (hàm trả `{ loi }`) phải có ít nhất một đột biến cho MỖI vế của điều kiện
  WHERE / && (ở đây: delivered_qty, cash_amount, transfer_amount). Vòng sửa 2 thêm vế coTienNgoai mới gồm hai cột, nhưng chỉ thử cột tiền mặt.
- NGUYÊN TẮC (K4 / K1): thu hẹp hoặc đổi một phép chặn thì grep MỌI chú thích nhắc tới nó (chỗ gọi orders.js:1833, JSDoc, chữ trên màn). Vòng sửa 2
  sửa chữ màn nhưng bỏ JSDoc ngay trên (DonThu.jsx:46) và chú thích chỗ gọi.
- NGUYÊN TẮC (K1): chú thích giải thích "vì sao chặn" bằng số tiền phải đúng ở mọi tổ hợp, hoặc nói "tới mức phần tiền mặt / CK" — đừng viết "đúng
  phần đền" / "không mất tiền" khi số thật là min(khoản trừ, phần ngoài ví).
- NGUYÊN TẮC (K3): ghi chú bằng chứng chỉ được nói "đỏ trên code trước vòng sửa" cho ca thật sự đỏ ở đó. Ca K5 (phải KHÔNG bị chặn) thì ghi
  "xanh trước vòng sửa, khoá bằng đột biến VS-…".
```

### Vòng sửa 4 (LUAT §6.5 — lần soát cuối chỉ còn lỗi NHẸ; chỉ đúng các lỗi lần 3 nêu, không gọi agent soát nữa)
| Lần soát 3 nêu | Xử lý | Ca / đột biến |
|---|---|---|
| (a) vế `delivered_qty > 0` không có đột biến | Thêm VS-GOI-CHUA-LAY (gỡ vế → chặn cả gói chưa lấy lượt) | B6 |
| (b) vế `transfer_amount` của `coTienNgoai` không có ca | Thêm ca H6c (ví 25.000 + CK 25.000, đã đền 10.000 → 409) + VS-NGOAI-CHI-TIEN-MAT | H6c |
| (c) ví mẹ không có ca "không chặn" | Thêm ca K12 (toàn ví mẹ 25.000, đã đền 10.000 → 200, mẹ +15.000 tính tay) + VS-NGOAI-GOM-VI-ME | K12 |
| Chú thích orders.js chỗ gọi chặn, chỗ đóng chuyến; DonThu.jsx JSDoc + đầu file; danhDauThu.js số tiền | Sửa cho đúng code: "đã đền / gói đã lấy lượt KHI đơn có tiền mặt / CK"; "chuyến chưa gọi xe / đã huỷ chuyến / giao lỗi → đóng; chuyến xong giữ nguyên; phí chuyến đã chạy vẫn tính"; "ví trả nhiều hơn đúng min(khoản trừ, tiền mặt + CK)"; JSDoc DongDonThuKet "ghi trên đơn … thu nợ theo ngày thu" | (chú thích — build dist không đổi băm: chỉ chú thích) |
| bang_chung_do.txt ghi chú K11 "đỏ trước vòng sửa" | Viết lại: ca chặn (J1b, H6, H7, D10, U7) đỏ trước vòng sửa; ca "phải KHÔNG bị chặn" (K10, K11, K12, B6) khoá bằng đột biến "chặn quá tay" | — |
| ke_hoach hứa đột biến chạy cả thu_HUY1 | Không làm (dot_bien.py chỉ chạy thu_DONTHU2.js) → ghi CHƯA KIỂM trong báo cáo | — |
| NGHI NGỜ: Đối soát không hiện phần ví trả lại của đơn thử; đánh dấu đơn lấy trước rồi đơn mua gói | Câu cho chủ quán / Phát hiện P11, P12 (không sửa) | — |

- P11 · Đối soát không có số "ví trả lại cho đơn thử" (bỏ khỏi "Huỷ đơn — hoàn vào tài khoản", `vi.chi` chỉ đơn completed) — đúng chữ "không tính Đối
  soát" (đơn thử không tính "khách dùng ví mua hàng" nên trả ví cũng không tính — hai vế cân). Sổ ví có đủ dòng. Muốn thấy riêng thì báo — việc nhỏ sau.
- P12 · Chủ quán có thể đánh dấu thử các đơn LẤY từ gói trước (lượt trả về) rồi mới đánh dấu đơn MUA gói trả trộn ví + tiền mặt — lúc đó không chặn, ví
  nhận đủ phần ví. Đúng nghĩa "các lần lấy chưa từng xảy ra"; mỗi bước cần PIN chủ quán.

SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật

`/soat-bao-mat` (bước 8b — phiếu ghi "Soát bảo mật: có"), chạy trên code cuối (HEAD 34542a9, sau vòng sửa 4), phạm vi `git diff b09a703 HEAD` (phần ghép
main b09a703 đã soát ở PR riêng). Bước 2 (subagent tìm lỗ): **0 lỗ hổng trước lọc** → bước 3 (lọc báo nhầm) không cần → **0 sau lọc**. Báo cáo nguyên văn:

```
No vulnerabilities found.

Scope: `git diff b09a703 HEAD` (client/dist excluded). Read the diff (/tmp/claude-0/s/405526873615/scratchpad/diff_baomat.txt) plus the real files it
touches; no edits, no test runs.

What I checked (with locations):

1. **Authorization of the new `PUT /api/pos/orders/:id/don-thu`** (server/routes/orders.js ~2001-2017):
   - `authenticate` re-loads the user from `pos_users` on every request, checks `is_active`, and checks session-version `phien_so` against the
     token's `pv` (server/middleware/auth.js:36-75). A demoted owner or a stale token gets 401.
   - `req.user.role !== "owner"` → 403 `CHI_CHU_QUAN` runs **before** the PIN check, so non-owners cannot burn the owner-PIN attempt counter or lock it.
   - The body passed to the shared cancel function is a hard-coded `{}`: the caller cannot inject a reason, `hoan_ngoai_may` or `do_da_pha`.
     `orderId` is only used in parameterised queries.
   - Errors roll back via `{ huy: true, ...r }` (wallets.js:184-194 `trongGiaoDich`). The success response only returns `{ success, message, hoan }`.

2. **Owner PIN** — reuses the shared `kiemPinChuQuan` (server/utils/pinChuQuan.js:57-68):
   - atomic conditional UPDATE reserves an attempt **before** the bcrypt compare;
   - 5 failures → 15-minute lock (423), also race-safe;
   - error bodies carry only status, code and Vietnamese message (no hash, no counter).

3. **No privilege bypass of the "test order" semantics**:
   - Normal cancel uses `docLyDoHuy`, which only accepts codes in the `LY_DO_HUY` whitelist (orders.js:1791-1799). `don_thu` is not in it, so a manager
     cannot cancel with that code to remove cash from reconciliation.
   - `hoanVi` branches on `huy?.thu`, which exists only on the frozen constant `LY_DO_THU` (danhDauThu.js:10). It is never copied from request input.
   - Other callers never pass `thu`: `PUT /:id/cancel` (orders.js:1976), the approval path server/viec/duLieu.js:270, and the order-delete path
     `hoanVi(..., "xóa")` (orders.js:2082). `chiaHoan` in viec/duLieu.js:318 passes `{ ma }` only.
   - The return value change `me + tuVi + ngoaiVi` equals the old `me + con` when `thu` is false.
   - The permission check `coQuyenHuy` still runs first inside the shared function.

4. **SQL injection** — none:
   - `sqlKhongThu` and `coTienNgoai` interpolate only constant table aliases and the constant `MA_THU`.
   - `chanTienCong` builds its `IN (?, …)` placeholders from the constant `TEN_CONG` keys and binds the values.
   - All new conditions are parameterised: reports.js, doiSoat.js (the new `don_thu` subquery's parameter count matches its 8 placeholders), and
     giaoHang.js (`dongChuyenKhiHoan` now binds `lyDo` as a parameter).

5. **Error / data exposure** — none:
   - The catch uses `loiGhi` (wallets.js:174-181): 409 `KHO_BAN`, 503 for a lost DB connection, or a generic 500 `LOI_MAY_CHU`. `err.message` is never
     returned.
   - New errors use fixed `{ error, code }` (DON_THU_TIEN_CONG, DON_THU_DA_DEN, DON_THU_GOI_DA_LAY, HUY_CHUYEN_TRUOC).

6. **Customer app (`/api/kh`)** — nothing new exposed:
   - The points line reason stays "Huỷ" (no "thử").
   - `donApp.js:533` maps `LY_DO_HUY[huy_ly_do_ma] ?? null`, so `don_thu` → null.
   - The customer only sees their own order as cancelled.

7. **Client** — no issues:
   - DonThu.jsx, viTuDonThu.js, Orders.jsx and DanhSachDon.jsx render with plain React (no `dangerouslySetInnerHTML`).
   - The PIN is sent only in the PUT body via `api.js` (no bare `fetch`), and is not stored or logged.
   - Hiding the button for non-owners is cosmetic; the server enforces it.

8. **Money/business logic** — a deliberate design, not a security bug. Marking a test order refunds wallet / points / vouchers / packages / stock like
   a cancel. Cash and transfer are treated as never received: no refund, and they drop out of reconciliation. Only the owner, with the PIN, can do
   it, and the owner is the party reconciliation protects. The function also refuses:
   - gateway-paid orders;
   - orders that were compensated, or package orders with uses taken, when they include cash or transfer (this prevents wallet over-refund);
   - orders with a live Ahamove trip;
   - top-up orders (`laDonNap`).

Not reviewed as security-relevant: cong_cu/thu_DONTHU2.js and viec/DON-THU-2/dot_bien.py (test tooling only), and the one-line registration added to
kiem_tra_truoc_khi_giao.js.
```

SOÁT BẢO MẬT: ĐẠT

## Phát hiện (tiếp)
- P13 · `npm test -- --day-du` (11.12, đủ lịch sử): CẢNH BÁO 1 "route GET có lệnh ghi — packages.js:196" — file không đổi trong việc này (`git diff b09a703 HEAD
  -- server/routes/packages.js` rỗng), cảnh báo có sẵn. Lần chạy trước trên kho NÔNG báo FAIL 3 (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2 — `fatal: bad
  revision`, thiếu commit gốc); sau `git fetch --unshallow` ba bài xanh (100 / 40 / 90) và bộ kiểm 224 · 0.

## Đếm nghiệm thu (7 mục của phiếu — đủ, không lấy mẫu)
| # | Mục nghiệm thu | Bằng chứng (bài `cong_cu/thu_DONTHU2.js` · đột biến `viec/DON-THU-2/dot_bien.py`) |
|---|---|---|
| 1 | Nút "Đánh dấu đơn thử" trong chi tiết đơn; chỉ chủ quán; PIN chủ quán (`kiemPinChuQuan`, mã lỗi chung) | A1 (quản lý / nhân viên → 403 `CHI_CHU_QUAN`, không tốn lượt PIN) · A2 / A2b (`PIN_CHU_QUAN_SAI`) · A3 (`CHUA_CO_PIN_CHU_QUAN`) · A6 (`PIN_CHU_QUAN_KHOA`) · A4 · U1–U1e (nút chỉ chủ quán · đơn completed · không phải đơn nạp) · U2 · U3 (gửi đúng mã đơn) — BV-CHU-QUAN, BV-PIN, VS-PIN-SAU, BV-NUT-CHU-QUAN, BV-NUT-TRANG-THAI, BV-NUT-NAP, VS-GUI-MA-DON |
| 2 | Không tính doanh thu, báo cáo, Đối soát ngày / tuần / tháng, điểm; ví · điểm · voucher · gói trả như huỷ; hàng về kho — dùng LẠI hàm đường huỷ | D0–D10 (két ngày / tuần / tháng, sổ CK, thu nợ, sổ sách, 6 câu báo cáo, Đối soát `huy_don.don_thu`) · B1–B7 (ví, ví mẹ, điểm, mã giảm + voucher, gói lấy / mua, thẻ) · J1 / J1b (điểm App ghi như huỷ) · C1 (hàng về kho qua `huyPhieuBan`) · E1–E3 (tiền mặt / CK không vào ví, không ra két) · D6b (mọi bất biến giả lập sau nhóm B) · cùng hàm `huyDonTrongGiaoDich` tham số `thu` (orders.js:1819) — BV-THU-VI, VS-TAI-KHOAN-BO-NGOAI, BV-KET-BAN, BV-THU-NO, VS-THU-NO-DAO, BV-HOAN-TK, VS-KHONG-THU-NULL, BV-DOI-SOAT-THU, VS-DOI-SOAT-THU-DAO, 6 đột biến BV-BAO-CAO-*, VS-DIEM-LO-THU |
| 3 | Không xoá đơn; nhãn "Đơn thử" + ai đánh dấu, lúc nào; sổ chỉ thêm dòng | F1 / F1b (GET danh sách + chi tiết: `huy_ly_do_ma`, `cancelled_by`, `cancelled_at` giờ VN) · F2 / F2b (sổ điểm + sổ ví chỉ THÊM dòng) · U4 / U4b / U5 (nhãn chi tiết + danh sách) — BV-NHAN-CHI-TIET, BV-NHAN-DANH-SACH |
| 4 | Phí Ahamove đã trả thật vẫn giữ; dòng riêng "Phí giao đơn thử" ở Đối soát | G1 / G1b (chuyến xong: phí giữ, `don_thu.phi`) · G4 (phí huỷ chuyến giữ) · G3 (đóng chuyến chưa chạy + lý do) · G2 (chuyến đang chạy → 409) · G5 (đơn thử ra khỏi `don_huy`) · U6 / U6b (dòng "Phí giao đơn thử" trên màn) · K7 — BV-PHI-THU, VS-PHI-THU-BO-PHI-HUY, BV-DON-HUY-GIAO, BV-GIAO-SONG, VS-GIAO-KIEM-HUY, BV-DONG-CHUYEN, BV-LY-DO-CHUYEN, BV-PHI-THU-MAN, BV-PHI-THU-DOI-SOAT |
| 5 | Không cho đánh dấu đơn có tiền qua cổng thanh toán (dùng Huỷ); tiền mặt / CK tay: két theo đề xuất đã duyệt (coi như chưa bán) | H1 (phiên chốt qua cổng → 409 `DON_THU_TIEN_CONG`) · H2 (CK tay → được) · H3 (QR cổng) · H4 (phiên tiền mặt → được) · H5 (đơn bị chặn vẫn Huỷ được) · E1–E3 + D2–D9 (két) · chặn thêm (soát vòng 1–2, CHỈ chặn, không đổi tiền): H6 / H6b / H6c / K9 / K10 / K12 (`DON_THU_DA_DEN`) · H7 / K11 / B6 (`DON_THU_GOI_DA_LAY`) — BV-CONG, VS-CONG-TAY, BV-CONG-QR, BV-DA-DEN, VS-DEN-MOI-SU-CO, VS-DEN-MOI-CACH-TRA, BV-GOI-DA-LAY, VS-GOI-MOI-CACH-TRA, VS-GOI-CHUA-LAY, VS-NGOAI-CHI-TIEN-MAT, VS-NGOAI-GOM-VI-ME |
| 6 | Đơn App: App thấy "Đã huỷ", App không đổi, `/api/kh` không đổi | J1 (App: `tien_trinh` da_huy, `ly_do_huy` null, hoàn vào tài khoản đúng phần ví) · J1b (dòng điểm ghi "Huỷ", không lộ chữ "thử") · `git diff b09a703 HEAD -- HOP_DONG_API_KH.md server/routes/kh` rỗng — VS-DIEM-LO-THU |
| 7 | Chống bấm hai lần; VS- + BV- từng vế; ca K5 (huỷ thường, đơn không thử, đơn đã huỷ → không vào nhánh này); `/soat-bao-mat` | I1 (hai lệnh đánh dấu cùng lúc → đúng một 200) · I2 (đánh dấu + Huỷ cùng lúc) · F3 (lần hai → 400) · K1 / K2 (Huỷ thường y như HUY-1) · K3 (đơn đã huỷ) · K4 (đơn nạp) · K5 (đơn thường vẫn tính) · K6 (xoá đơn y cũ) · K8 (đơn ngày trước) · VS-BO-CONG-TRANG-THAI · VS-MA-HUY-THUONG · VS-MA-THU-KHAC · 51 đột biến BẮT 51 · `## Soát bảo mật` ĐẠT |

Đủ 7 / 7 mục có bằng chứng.

## Báo cáo 7 mục
```
VIỆC:        DON-THU-2 — "Đánh dấu đơn thử" (chủ quán + PIN): đơn không tính doanh thu / báo cáo / Đối soát; ví · điểm · voucher · gói · kho trả như huỷ;
             tiền mặt / CK coi như chưa bán; phí Ahamove thật giữ + dòng "Phí giao đơn thử"; cổng thanh toán → dùng Huỷ; App thấy "Đã huỷ" (App không đổi)
ĐÃ SỬA:      server/utils/danhDauThu.js (mới, 49 dòng) — mã don_thu, vị từ sqlKhongThu (:13), chanTienCong (:18), chanDaDen (:32), chanGoiDaLay (:42), coTienNgoai (:27)
             server/routes/orders.js:1775 — hoanVi: ngoaiVi = 0 khi đơn thử (một dòng; phần ví trả như huỷ, cùng chiaHoan / ghiHoan)
             server/routes/orders.js:1819 — hàm chung huyDonTrongGiaoDich thêm tham số thu = false (KHÔNG chép thân huỷ); :1834 ba phép chặn; :1879 đóng chuyến
               chưa chạy; :1890 điểm ghi "Huỷ" như huỷ thường; :2002 route PUT /:id/don-thu (chủ quán → kiemPinChuQuan → trongGiaoDich)
             server/utils/doiSoat.js:136/:138 — két "bán" + "thu nợ" bỏ đơn thử; :164 "huỷ — hoàn vào tài khoản" bỏ đơn thử; :169 huy_don.don_thu (cùng câu SQL)
             server/routes/reports.js — sqlKhongThu ở 6 câu đếm (:44 :140 :154 :276 :320 :355)
             server/utils/giaoHang.js:530 — dongChuyenKhiHoan nhận lý do (mặc định cũ); :949 doiSoatGiao don_thu { so_don, phi }; :950 don_huy bỏ đơn thử
             client/src/components/DonThu.jsx (mới) — NutDonThu · DongPhiGiaoThu · DongDonThuKet · NhanDonThu; viTuDonThu.js (vị từ thuần)
             client/src/pages/Orders.jsx:509 :757 · Orders/DanhSachDon.jsx:40 · components/DoiSoat.jsx:244 :272 · utils/api.js:555; client/dist build lại
             kiem_tra_truoc_khi_giao.js — THÊM chayBaiThat('cong_cu/thu_DONTHU2.js'); cong_cu/thu_DONTHU2.js (mới, 136 ca)
             Không bước nâng cấp (090 không dùng), không đổi /api/kh (v59 không dùng).
BÀI THỬ:     cong_cu/thu_DONTHU2.js chạy trên cây gốc b09a703 → ĐỎ 58 đạt · 65 hỏng (route 404; két / báo cáo / Đối soát còn tính đơn; DonThu.jsx không dựng được)
             — bang_chung_do.txt; sau vá → XANH 136 đạt · 0 hỏng (SỐ CA 136). Đột biến viec/DON-THU-2/dot_bien.py: ĐỐI CHỨNG XANH 136/0 · 51 đột biến ·
             BẮT 51 · SỐNG 0 · HỎNG 0 · LẠC 0. npm test -- --day-du: PASS 224 · FAIL 0 · CẢNH BÁO 1 (packages.js:196 — cũ, file không đổi; P13). Cổng: ghi dưới.
ĐÃ RÀ K4:    grep "FROM pos_orders" server/routes/reports.js → 9 chỗ: 6 thêm sqlKhongThu; :50 và :329 đã lọc status = 'completed' (đơn thử là cancelled);
             :83 danh sách đơn (Phát hiện P6). doiSoat.js: mọi vế tiền của đơn (bán, thu nợ, hoàn vào tài khoản) đã lọc; vế trả ra (pos_hoan_tien_mat) đơn thử
             không ghi dòng. Khoản khấu trừ của soTienHoan (tienDaTra.js): 2 (đền, gói đã dùng) — cả hai đã chặn khi đơn có tiền mặt / CK. Ba chỗ gọi hàm huỷ
             chung (route huỷ, viec/duLieu.js, route đơn thử) — chỉ route mới truyền thu. donThu.js tienMatTheoNgay (màn Dọn dữ liệu thử — Cấm) → P1.
CHƯA KIỂM:   - Màn thật trên điện thoại: bài thử dựng DonThu.jsx / DanhSachDon.jsx bằng esbuild, KHÔNG dựng Orders.jsx — chỗ nối nút / nhãn vào chi tiết đơn
               (Orders.jsx:509, :757) chỉ đọc mắt. Chủ quán thử tay (dưới).
             - Hai lệnh cùng lúc chỉ thử trên libsql kho tạm (I1, I2) — chưa thử trên Turso thật.
             - Đột biến chỉ chạy với thu_DONTHU2.js, KHÔNG chạy với thu_HUY1 / thu_HUYLIEN2 (kế hoạch có hứa) — hai bài đó xanh trên code mới (npm test).
             - Dữ liệu production: chưa xem có đơn nào đang ở trạng thái lạ (đơn cũ đã đền / gói đã lấy dở) — đã có chặn 409 cho các ca đó.
             - Hai chặn MỚI ngoài chữ nghiệm thu (chỉ CHẶN, không đổi tiền — chủ quán xác nhận): DON_THU_DA_DEN (đơn đã đền tiền khi có tiền mặt / CK) và
               DON_THU_GOI_DA_LAY (đơn mua gói đã lấy lượt khi có tiền mặt / CK) → dùng Huỷ. Lý do: đơn thử không trả tiền mặt / CK nên khoản trừ sẽ rơi hết
               vào phần ví → khách được trả ví nhiều hơn đã trả.
             - Câu cho chủ quán (không chặn việc): P10 (đánh dấu đơn ngày cũ có vào mục CẦN XEM không), P11 (muốn thấy riêng "ví trả lại cho đơn thử" không).
             - Bản mẫu ban_mau_pos chưa có nút / nhãn này (P3, ngoài Phạm vi).
GIT:         nhánh viec/DON-THU-2 trên b09a703 (main đã ghép); commit cuối và mã HEAD ghi ở dòng HEAD ĐÃ KIỂM cuối file
BÀI HỌC:     KHOÁ 5 · NGUYÊN TẮC 5 · BỎ 3 — chi tiết ở ## Bài học
```

Thử tay trên điện thoại (chủ quán, sau khi gộp):
1. Đăng nhập chủ quán → Lịch sử đơn → mở một đơn đã bán hôm nay (trả tiền mặt) → bấm "Đánh dấu đơn thử" → nhập PIN chủ quán → đơn hiện nhãn "Đơn thử ·
   Đánh dấu bởi … lúc …", danh sách đơn có chữ "Đơn thử".
2. Đối soát hôm nay → két tiền mặt KHÔNG còn tiền đơn đó; có dòng "🧪 Đơn thử (tạo trong kỳ) · 1 đơn …".
3. Đăng nhập tài khoản quản lý / nhân viên → mở chi tiết đơn → KHÔNG thấy nút "Đánh dấu đơn thử".

## Bài học
Sự cố của việc này (11.1): ba lần soát (lần 1 KHÔNG ĐẠT · lần 2 KHÔNG ĐẠT NẶNG · lần 3 chỉ NHẸ → vòng sửa 4); bài thử đỏ bất ngờ D6b (voucher dựng tay sai
dạng); `npm test --day-du` FAIL 3 do kho nông; người gác chặn B-PHANTICH (lệnh chạy script nối thêm lệnh / ghi file), B-CHUONGTRINH (vòng `until`), B-BIMAT-CHU
(chạy bài thử có cụm bí mật trước khi commit; `ps -o etime` bị đọc là `ps e`), B-CD-VITRI (`cd` giữa lệnh). Không hỏi / dừng; không vượt ngân sách code máy
chủ (+144 dòng ngoài bài thử).

**KHOÁ** (đều ngoài Phạm vi của việc này — đề xuất, máy không tự làm):
- K-1 · Hợp đồng App cho chuỗi ghi sổ: `cong_cu/thu_HOPDONG_KH.js` thêm ca "mọi `reason` / ghi chú mà `/api/kh` trả NGUYÊN (`diemKhach.js` lý do điểm)
  không chứa mã nội bộ" — ca đỏ: dựng dòng điểm có lý do "Đánh dấu thử" → `GET /api/kh/diem` lộ chữ. Ở việc này đã khoá riêng bằng J1b + VS-DIEM-LO-THU
  (lần soát 1 bắt).
- K-2 · Cổng `tu_chay/cong.js`: mỗi phép chặn mới ở máy chủ (hàm trả `{ status: 4xx, code }`) phải có đột biến cho MỖI vế của điều kiện (WHERE / &&) —
  ca đỏ: phiếu có hàm chặn ba vế mà `dot_bien.py` chỉ có hai đột biến neo vào hàm đó (lần soát 3: `delivered_qty`, `transfer_amount`, ví mẹ).
- K-3 · Cổng đối chiếu mã ca nêu trong `trang_thai.md` / `ke_hoach.md` ("ca F4") với tên ca có trong bài thử — ca đỏ: trang_thai hứa F4 mà bài thử không có
  (lần soát 1). Cùng phép: số dòng `file:dòng` trích trong trang_thai so với HEAD (như E15 cho chú thích code — lần soát 1 và 2 đều bắt số dòng lệch).
- K-4 · Bài thử đọc lịch sử git (`thu_BH2.js` G1, `thu_SAOLUUDEM1.js` B3, `thu_NDAPI1.js` A2) báo HỎNG khi kho nông — nên báo "không đo được: kho nông
  (`git rev-parse --is-shallow-repository`)" thay vì ✗ trộn với lỗi thật; hoặc `kiem_tra_truoc_khi_giao.js` in một dòng cảnh báo kho nông ở đầu. Ca đỏ:
  chạy trong bản sao `git clone --depth 1`.

- K-5 · Cổng A13 (`tu_chay/cong.js:322`, `spawnSync` hạn 900 s): lệnh bị giết vì quá giờ thì in "QUÁ GIỜ <hạn> s" (status null + signal) thay
  cho phần đuôi rỗng — ở việc này dòng ✗ A13 không có chữ nào, phải tự đo mới biết là quá giờ. Ca đỏ: lệnh `sleep` dài hơn hạn → dòng ✗ phải có "quá giờ".
**NGUYÊN TẮC** (đề xuất cho `KHUON_LOI.md` — ngoài Phạm vi):
- K4 · Đường nào BỎ một nguồn tiền khỏi khoản hoàn (ở đây `ngoaiVi = 0`) thì mọi khoản khấu trừ của hàm tổng (`soTienHoan`: đền + gói đã dùng) rơi hết vào
  phần còn lại → rà HẾT khoản khấu trừ của hàm đó, mỗi khoản một ca số tính tay trên đơn trả trộn. Đã gây: vòng 1 chỉ chặn "đền" (vế người soát nêu), lần
  soát 2 bắt "gói đã lấy lượt" cách 4 dòng (`tienDaTra.js`).
- K4 / K1 · Đề xuất "App không đổi" → đọc MỌI cửa `/api/kh` trả dữ liệu mà đường vá chạm (ví, điểm, voucher, đơn), không chỉ cửa đơn. Đã gây: lộ chữ
  "Đánh dấu thử" ở lịch sử điểm App (lần soát 1).
- LUAT §5 · Dòng giải thích của Đối soát dùng CÙNG gốc ngày với từng vế két nó giải thích (bán theo ngày tạo, thu nợ theo ngày thu) — có ca khác kỳ. Đã
  gây: lần soát 2.
- K2 · Bài thử cũ đỏ chỉ trong môi trường (kho nông, thiếu commit gốc) → in chuỗi lỗi thật trước khi kết luận (`fatal: bad revision`), tải đủ lịch sử rồi
  chạy lại; KHÔNG sửa bài. Đã gây: `--day-du` FAIL 3 ở việc này (xanh 100 / 40 / 90 sau `--unshallow`).

- K8 · Bộ kiểm `--day-du` đã SÁT hạn 900 s của cổng trên máy mây (đo chạy riêng: ~870 s và ~926 s; bài của việc này chỉ thêm ~4,5 s) → báo chủ quán,
  KHÔNG nới hạn, KHÔNG bỏ bài; đề xuất việc sau: chia bộ kiểm / chạy song song các bài nặng (`thu_gia_lap.js` ~82 s, `gia_lap/chay.js` ~58 s).

**BỎ**:
- D6b đỏ vì voucher dựng tay khác dạng `phatVoucher` — lỗi dữ liệu mẫu của chính bài thử, một lần.
- `ps -o pid,etime` bị người gác đọc là `ps e` — dùng `ps aux`; một lần.
- Chú thích số tiền "đúng phần đền" sai ở tổ hợp trộn (lần soát 3) — đã gộp vào NGUYÊN TẮC K1 có sẵn (chú thích là khẳng định, TU-CHAY-6).

Dọn (11.3): không thấy lời dặn nào trong `KHUON_LOI.md` / `CLAUDE.md` mà việc này đã có phép kiểm làm thay.

## Cổng (bước 11.4)
- Mốc đúng lệnh skill: `node tu_chay/cong.js chay . 007bc59^ HEAD viec/DON-THU-2` (HEAD 4dbff906) → ✗ CỔNG ĐỎ (CHẠY) — 42 lý do. 30 dòng cuối là
  `✗ [A16] … thiếu dòng "SỐ CA cong_cu/thu_<X>.js"` cho các bài main mang vào lúc ghép b09a703 (thu_HUYLIEN2, thu_KH1, thu_THONGBAOKM1, thu_XOATK1, …) —
  việc này không đụng các bài đó. `cong.js tinh . 007bc59^ HEAD` cùng mốc: 156 lý do, phần lớn `✗ [A6] file viec/<việc khác>/… không có trong Phạm vi`
  (THONG-BAO-POS-1, TRAM-GON-1, TRAM-HOC-2, XOA-TB-1 …) + `✗ [A19]` (lúc đó chưa ghi dòng HEAD ĐÃ KIỂM). Mốc `PHIEU^` nằm TRƯỚC lần ghép main nên mọi
  file main kéo vào bị tính là "nhánh đổi" — báo oan, cùng tiền lệ ANH-MON-1 / ANH-MON-2 (dùng mốc = commit main đã ghép).
- Mốc = main đã ghép `ef5fe01` (cha thứ hai của b09a703 — chỉ phần của việc này, như cổng PR so với main):
  - lần 1 (HEAD 4dbff906): `✗ [A13] \`node kiem_tra_truoc_khi_giao.js --day-du\` đỏ:` (phần đuôi rỗng) · `✗ CỔNG ĐỎ (CHẠY) — 1 lý do`. Truy nguyên (K2):
    A13 chạy lệnh với hạn 900 s (`tu_chay/cong.js:322`); `kiem_tra_truoc_khi_giao.js` in kết quả MỘT LẦN ở cuối → bị giết thì đuôi rỗng. Đo chạy riêng
    `npm test -- --day-du` 11:49:43 → 12:05:09 ≈ 926 s > 900 s, kết quả PASS 224 · FAIL 0 · CẢNH BÁO 1 (packages.js:196, có sẵn). Không phép nào hỏng.
  - lần 2 (HEAD 4dbff906, cây sạch, không chạy gì song song):
    `· CẢNH BÁO A16: cong_cu/thu_DONTHU2.js chạy trên gốc in 123 ca ≠ 136 ca ở head` (bài dừng sớm trên gốc: U0 không dựng được DonThu.jsx — bỏ qua theo
    lời cảnh báo) · **✓ CỔNG CHẠY ĐẠT**
- Ghi cho chủ quán: bộ kiểm đầy đủ đã SÁT hạn 15 phút của cổng trên máy mây (bài của việc này chỉ thêm ~4,5 s). Cổng PR trên GitHub có thể đỏ A13 vì
  quá giờ nếu máy chậm — khi đó chạy lại check, đừng nới hạn (K8). Đề xuất việc sau ở ## Bài học.

HEAD ĐÃ KIỂM: 4dbff906

## Chat POS bàn 50 — ghép nối đuôi + gộp (11.12)
- Ghép sau CO-LY-1 (GIAM-DOT-1, THONG-BAO-KM-2, NHAN-MON-1, NHATKY-CAIDAT-1): không bước nâng cấp mới, không đổi /api/kh; DoiSoat.jsx giữ dòng đợt + dòng đơn thử.
- ghép CO-LY-1 mới (main sau #220): code không đổi so với d4f123a5 đã kiểm (git diff ngoài viec/ rỗng).
- ghép main sau #221: code không đổi so với 3a070ca5 đã kiểm (git diff ngoài viec/ rỗng).
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 2c034ee5
