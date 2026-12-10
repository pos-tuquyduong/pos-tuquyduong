# CAN-DUYET-2 — trạng thái

## Bước 1 — đối chiếu bản chụp (08.12.2026)
- Nhánh: `viec/CAN-DUYET-2` · cây sạch · `git fetch origin viec/CAN-DUYET-2` → HEAD `4d9c40b` = FETCH_HEAD `4d9c40b` (bằng nhau, không kéo).
- `git log --oneline -3`:
  ```
  4d9c40b PHIEU: CAN-DUYET-2 — chỉnh ví tay, Kim Cương, huỷ gift card qua Cần duyệt (chờ duyệt kế hoạch)
  8a1b696 Merge pull request #200 from pos-tuquyduong/viec/NHU-CAU-BANG-1
  0f5362e PHIEU: NHU-CAU-BANG-1 — chat bàn 49 ghép main 65ad9eaf, HEAD ĐÃ KIỂM e50e1ed5
  ```
- Phiếu dặn "Nếu HUY-LIEN-2 đã gộp lúc làm → ghép main trước": máy **không kiểm được** — người gác chặn `git fetch origin main`
  (GIT-KEO), `git ls-remote` (GIT-LENH) và `gh` (B-CHUONGTRINH). Nhánh đứng trên main `8a1b696f` (đúng mốc chủ quán ghi). Ghép main là việc
  của chủ quán / chat (máy cấm `git merge`) — xem `ke_hoach.md` mục 9.

## Bước 3 — kế hoạch
- `ke_hoach.md` viết xong; phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** → commit, push, DỪNG ở đây.
- Soát kế hoạch bằng agent phụ chỉ đọc (4 câu): nhận cách ngắn hơn cho C3 (quản lý xin + duyệt một giao dịch, 4 route cũ giữ nguyên), thêm ca
  và đường song song sót (ViecNoi, CaiDatViec ô để biết, Customers.jsx, xoá tài khoản) — chi tiết `ke_hoach.md` mục 10.

## Phát hiện
- `server/routes/backup.js:84` (ngoài Phạm vi): nhãn "Yêu cầu duyệt · sổ in gift card" — sau việc này bảng còn chứa yêu cầu ví / hạng / huỷ gift;
  chỉ là chữ hiển thị, không sửa.
- `viec/VIEC-DUYET-1/dot_bien.py` (ngoài Phạm vi): neo `VS-DE-BIET-LUON` (`vaiTro === 'owner' && cd.in_gift.de_biet === 1`) không còn khớp — `tomTat` nay
  đọc "để biết" của MỌI loại (`biet = … loaiYc.filter((ma) => cd[ma].de_biet === 1)`). Bài `thu_VIECDUYET1.js` vẫn xanh 94/94; chỉ bộ đột biến cũ cần neo mới.
- `xoaTaiKhoan` (Q9) đổi yêu cầu chờ sang "Từ chối"; cột `pos_yeu_cau.khach_sdt` của yêu cầu ĐÃ XỬ LÝ vẫn giữ SĐT cũ (bảng không nằm trong
  `BANG_AN_DANH` từ VIEC-DUYET-1 — yêu cầu in gift cũng vậy). Ẩn danh bảng này là việc riêng về dữ liệu khách — không sửa ở đây.
- Kho mây mở NÔNG (shallow): 3 bài đọc lịch sử git (`thu_BH2` G1, `thu_SAOLUUDEM1` B3, `thu_NDAPI1` A2) đỏ "bad revision" — không phải lỗi mã.
  Đã `git fetch --unshallow origin viec/CAN-DUYET-2` (chỉ tải lịch sử, không đổi file) rồi chạy lại.

## Làm tiếp 10.12.2026 (`/lam-viec CAN-DUYET-2 tiep`)
- Bước 1: nhánh `viec/CAN-DUYET-2`, cây sạch, HEAD `6411a6c` = FETCH_HEAD `6411a6c` (bằng nhau, không kéo — hook mở phiên đã kéo d8ea553 → 6411a6c).
  ```
  6411a6c PHIEU: CAN-DUYET-2 — chủ quán duyệt kế hoạch 10.12 (đồng ý tất cả đề xuất)
  d8ea553 CAN-DUYET-2: kế hoạch sửa theo soát kế hoạch (agent phụ chỉ đọc) — chờ chủ quán duyệt
  f346325 CAN-DUYET-2: ke_hoach.md + trang_thai.md — chờ chủ quán duyệt kế hoạch
  ```
- Chủ quán đồng ý cả 9 câu (phiếu mục "Chủ quán trả lời kế hoạch"). Hạn: cổng ĐẠT trước 18:00 11.12.
- Bước 4: `cong_cu/thu_CANDUYET2.js` 76 ca — đỏ trên gốc 8 đạt · 68 hỏng (`bang_chung_do.txt`, chạy lại lần 2 sau khi siết T6 · T7 · C4 hộp).
- Bước 5: máy chủ (076 · viec/tinh · viec/duLieu · viec/duong · wallets · membership · giftCard · gift-card · amThanh · xoaTaiKhoan) + quầy (api ·
  xinDuyet mới · HoiPin · ViKhach · CapHang · GiftCardKhach · ViecNoi · HopDuyet · CaiDatViec) + build dist → 76/76 xanh.
- Bài cũ sửa (hành vi chủ quán duyệt đổi — LUAT §6 mục 7–9, KHÔNG thuộc `## Bài thử cũ sửa`): `thu_AMTHANH1` E2 (danh sách trắng + duyet_tien),
  `thu_BAO1b` D2c (điều kiện ô mật khẩu) + ca mới D2c2 đỏ trên gốc. `thu_TIENKHOA2` A2i giữ nguyên — sửa ViKhach cho đúng khuôn cũ (cờ `hoiPin` boolean).
- Bài tự soát mình bắt: bài C3 để `huy_gift` ở "ql" làm nhóm gift sau đỏ oan (43e3c7a); đột biến `VS-HOP-DOC-THE-MOI-LOAI` SỐNG → C4 hộp cho số đối
  tượng của yêu cầu ví TRÙNG id thẻ gift có thật (6eaaf9ea); T6 / T7 dò chuỗi lỏng → khoá đúng nhánh vẽ (9b68ab2f).

## Đột biến (`python3 viec/CAN-DUYET-2/dot_bien.py` — đối chứng 76/76 xanh, 34/34 BẮT)
| Chỗ vá | Đột biến |
|---|---|
| tinh.gopCaiDat — Kim Cương đọc luôn "chu" | BV-KHOA-KIM-CUONG-DOC |
| tinh.kiemCaiDat — không lưu Kim Cương ≠ chu | BV-KHOA-KIM-CUONG-LUU |
| tinh.cachLam — quản lý chỉ mat_khau khi cài ql | VS-CACH-LAM-QL-BO-CAI-DAT |
| amThanh — tiếng duyet_tien | BV-AM-DUYET-TIEN |
| duLieu.xinViec — chủ quán / quản lý (ql) không xin | BV-TU-LAM-DUOC |
| 076 — một yêu cầu chờ / khách | BV-UNIQUE-SDT |
| duLieu.kiemViec — trừ quá khả dụng lúc xin | BV-SO-DU-XIN |
| wallets.kiemChinhVi — lý do ≥ 3 ký tự | BV-KIEM-LY-DO-VI |
| membership.kiemHang — thu hồi khi không giữ | BV-THU-HOI-KHONG-CO-HANG |
| duong + duLieu — làm thẳng bằng mật khẩu chỉ khi cài ql | BV-QL-MAT-KHAU-QUYEN |
| duong — kiểm mật khẩu | BV-MAT-KHAU-XIN |
| duLieu.xinViec — làm thẳng khi đang có yêu cầu chờ | BV-DANG-CHO-DUYET |
| duLieu.duyet — việc thật trong giao dịch duyệt | BV-LAM-VIEC-KHI-DUYET |
| duLieu.lamViec — số dư đổi từ lúc xin | BV-SO-DU-DA-DOI · VS-SO-DU-DA-DOI-MOT-CHIEU |
| wallets.chinhVi — trừ không quá khả dụng | BV-CHINH-VI-KHONG-AM |
| duLieu.lamViec — sổ ghi người duyệt + ghi chú người xin | VS-SO-VI-NGUOI-XIN · VS-GHI-CHU-THIEU-NGUOI-XIN |
| duLieu.lamViec — hạng đổi / thôi chỉ cấp từ lúc xin | BV-HANG-DA-DOI · BV-HANG-KIEM-LAI |
| duLieu.lamViec — huỷ gift qua huyThe | BV-HUY-GIFT-LAM |
| xoaTaiKhoan — tự từ chối yêu cầu chờ | BV-XOA-TK-TU-CHOI |
| duLieu.tomTat — kêu mọi loại · để biết mọi loại · cach_lam cả nhân viên | VS-TOM-TAT-CHI-GIFT · BV-DE-BIET-LOAI-MOI · BV-CACH-LAM-NHAN-VIEN |
| duLieu.hop — chỉ loại gift đọc thẻ | VS-HOP-DOC-THE-MOI-LOAI |
| api.js · ViKhach · CapHang · GiftCardKhach · HoiPin · HopDuyet · CaiDatViec · ViecNoi | BV-API-XIN · VS-VI-NUT-CHI-QUYEN · BV-CAP-HANG-XIN · VS-GIFT-HUY-CHI-CHU · BV-HOI-PIN-MAT-KHAU · BV-HOP-MO-TA · BV-CAI-DAT-KHOA · VS-VIEC-NOI-KEU-GIFT |
