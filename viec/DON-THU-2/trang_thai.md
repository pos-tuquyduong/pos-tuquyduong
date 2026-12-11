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
| Đổi thân route PUT `/:id/cancel` thành `huyDon(req, res, thu)` | HUY-LIEN-2 B6 đã tách thân huỷ thành hàm chung `huyDonTrongGiaoDich(tx, { orderId, user, body, now })` (`server/routes/orders.js:1816`), "CHỖ DUY NHẤT huỷ đơn" — route huỷ (`:1964`) và mục Việc duyệt huỷ (`server/viec/duLieu.js`) cùng gọi | Thêm tham số `thu = false` vào CHÍNH hàm đó; route mới `PUT /:id/don-thu` mở giao dịch như route huỷ rồi gọi `huyDonTrongGiaoDich(tx, { …, thu: true })`. Không chép thân. Nơi gọi cũ không truyền `thu` → y nguyên (K5). |
| `hoanVi`: vế `thu` ở tổng + `ngoaiVi` (2 dòng) | `hoanVi` nay = `chiaHoan` (chỉ đọc, `:1762`) + ghi (`:1771`); khách lẻ ghi `pos_hoan_tien_mat` kèm cột `cach` (HUY-LIEN-2 "đã hoàn ngoài máy") | MỘT dòng: `ngoaiVi = huy?.thu ? 0 : chia.ngoaiVi` — phần tiền mặt / CK không vào ví, không vào `pos_hoan_tien_mat`; phần ví (`me` + `tuVi`) trả như huỷ (cùng `chiaHoan`, cùng `ghiHoan`). `tai_khoan` = `me + tuVi + ngoaiVi` (= `me + con` khi không phải đơn thử). |
| Không gọi `kiemHuyDonGiao`; `donGiaoDangChay` + `dongChuyenKhiHoan(…, 'Đơn thử')` | `kiemHuyDonGiao` nay quyết theo `cachHuyDon` (`server/utils/giaoHang.js:451`, `:465`): `xu_ly_su_co` chặn chuyến đã lấy hàng / đã giao; `hoan_ngoai_may` đòi chủ quán chọn cách hoàn cho khách lẻ đã trả | Giữ kế hoạch: đơn thử KHÔNG đi `cachHuyDon` (đơn thử đã giao xong vẫn phải đánh dấu được; đơn thử không hoàn tiền ai nên không có nhánh "hoàn ngoài máy"). `donGiaoDangChay` (`:530`) và `dongChuyenKhiHoan` (`:533`) còn nguyên — thêm tham số lý do có mặc định cũ. |
| `truDiemDon(…, 'Đơn thử')` | `truDiemDon(tx, order, nguoi, now, viec)` (`orders.js` sau route huỷ) — ghi "<viec> đơn <mã> — trừ lại điểm" | Truyền "Đánh dấu thử" (đọc thành "Đánh dấu thử đơn ORD… — trừ lại điểm"); `hoanVi` viec = "đánh dấu thử" ("Hoàn tiền đánh dấu thử đơn …"). |
| Yêu cầu hoàn chờ → từ chối | Thêm `dongYeuCauHuy` (yêu cầu "xin chủ quán duyệt huỷ" đang chờ của mục Việc) ngay sau | Cùng hàm, tự áp cho đơn thử — đơn đã đánh dấu không còn duyệt huỷ được (ca F4 mới). |
| Đối soát: `tienTheoSo` trả ra = đơn huỷ cũ + `pos_hoan_tien_mat` | Nay `pos_hoan_tien_mat` lọc theo `cach` (tiền mặt / CK) | Đơn thử không ghi dòng `pos_hoan_tien_mat` → không đụng vế trả ra. Chỉ thêm `sqlKhongThu` vào vế "bán" + "thu nợ" + "huỷ — hoàn vào tài khoản" như kế hoạch. |

Số bước nâng cấp: KHÔNG cần (đơn thử = `huy_ly_do_ma = 'don_thu'`, cột có sẵn) → không dùng 090. `/api/kh`: KHÔNG đổi (Câu 2 đồng ý) → không dùng v59.
