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
- P2 · `server/utils/doiSoat.js` `phepXacNhanTay` (dòng 393) vẫn liệt kê "xác nhận tay chuyển khoản" của đơn thử ở CẦN XEM (vàng, không đỏ) — vô hại; dòng
  mới "Đơn thử (tạo trong kỳ)" giúp chủ quán đối chiếu.
- P3 · `ban_mau_pos/DAC_TA.md` / `ban_mau_pos.html` (bản vẽ đã chốt, CLAUDE.md §9) chưa có nút "Đánh dấu đơn thử" và nhãn "Đơn thử" ở màn Lịch sử đơn —
  ngoài Phạm vi; chat ghi vào bản mẫu khi chủ quán đồng ý.
- P4 · Giới thiệu bạn (Câu 4, chủ quán đồng ý "không xử lý"): đơn thử là đơn đầu của khách được giới thiệu → voucher cảm ơn đã phát vẫn giữ (như huỷ thường).
- P5 · Xoá hẳn một đơn thử (DELETE `/orders/:id`, `orders.js`) xoá dòng đơn nhưng giữ `pos_order_log` → khoản thu nợ tiền mặt / CK của đơn đó (nếu có)
  quay lại két ngày thu (vị từ `sqlKhongThu` cần dòng đơn). Như mọi đơn bị xoá: nhật ký thu giữ có chủ ý. Hiếm (đơn thử + nợ + xoá). Đề xuất việc sau: xoá
  đơn thử thì chặn, hoặc ghi dấu vào nhật ký.
- P6 · Danh sách `orders` của Báo cáo ngày (`reports.js` câu danh sách) và thống kê đầu màn Lịch sử đơn (`orders.js` GET `/`, `todayStats` — đếm cả đơn huỷ,
  có cột `cancelled_count`) vẫn thấy đơn thử như một đơn huỷ — chỉ là danh sách / đếm đơn huỷ, không cộng doanh thu (doanh thu ở đây đã tính cả đơn huỷ từ
  trước, là chuyện cũ của màn đó). `quan_bu` của giao (giaoHang.js) vẫn tính chuyến đơn thử — đúng: tiền ship quán bù là tiền thật đã chi.
- P7 · Đơn thử luôn trả hàng về kho (`huyPhieuBan`, như huỷ), kể cả đơn giao đã giao xong — đúng chữ nghiệm thu "hàng trả về kho". Đồ đã pha thật thì tồn kho
  sẽ dư đúng số đó; chủ quán chỉnh kho tay nếu cần.
- P8 · `dongChuyenKhiHoan` đóng cả chuyến `giao_loi` (chờ trả hàng) — cùng khuôn đường duyệt hoàn có sẵn; kiểm "chuyến còn chạy" đọc trước cổng trạng thái
  (một lệnh gọi xe chen giữa có thể để chuyến sống ở Ahamove) — giống đường duyệt hoàn, để việc sau nếu cần.
