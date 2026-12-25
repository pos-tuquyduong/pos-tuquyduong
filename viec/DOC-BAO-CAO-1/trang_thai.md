# DOC-BAO-CAO-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/DOC-BAO-CAO-1` · cây sạch · HEAD `194ef5d` = FETCH_HEAD `194ef5d` (không cần kéo).
- `git log --oneline -3`:
  ```
  194ef5d PHIEU: DOC-BAO-CAO-1 — cửa chỉ đọc cho Chi Mai, Xuất sang Chi Mai, khung Cài đặt riêng (chủ quán chốt 24–25.12)
  92d60eb Merge pull request #265 from pos-tuquyduong/viec/BAN-SAO-1
  cb01c21 BAN-SAO-1: trang_thai — chat ghép main 196cf8a2f, HEAD ĐÃ KIỂM e8a107b60
  ```
- Commit `PHIEU: DOC-BAO-CAO-1` có trong lịch sử.

## Giai đoạn
- 25.12 — bước 2 (đọc) + bước 3 (kế hoạch). Phiếu: việc BẢO MẬT → **CHỜ DUYỆT KẾ HOẠCH** — dừng sau khi push `ke_hoach.md`.
- 25.12 — `ke_hoach.md` viết xong (~640 dòng code + ~450 bài thử + ~150 hợp đồng); agent phụ chỉ đọc soát theo 4 câu (kết quả + sửa: mục "Soát kế hoạch").
- **DỪNG — chờ chủ quán duyệt kế hoạch** (phiếu: việc bảo mật).

## Câu hỏi
Chi tiết + đề xuất ở `ke_hoach.md` mục 7 (Q1–Q8). Tóm tắt:
- Q1 Hộ của tiêu hao không gắn đơn (pha chế, hao hụt, kiểm kê, xuất Chi Mai) → đề xuất `ho: null` = kho chung.
- Q2 Xuất sang Chi Mai: chỉ nguyên liệu, trừ lô còn hạn trước → đề xuất có.
- Q3 Ai ghi phiếu Xuất sang Chi Mai → đề xuất như phát sinh hiện nay, không hạn mức.
- Q4 Làm lại + đồ pha bỏ của đơn huỷ = loại `hao_hut` ở cửa đọc → đề xuất có.
- Q5 Giới hạn: 60 lần / phút / IP, ≤ 366 ngày / lần, 500 dòng / trang.
- Q6 App Chi Mai gọi từ MÁY CHỦ (không CORS cho trình duyệt) → đề xuất giữ.
- Q7 "Doanh thu" theo món = đúng số Báo cáo › Sản phẩm (trước giảm cấp đơn, không trừ hoàn) → đề xuất đồng ý.
- Q8 Làm một phiếu (~640 dòng code) hay tách 1a / 1b → đề xuất một phiếu.

## Soát kế hoạch (agent phụ chỉ đọc, 4 câu)
Không lỗi NẶNG; không file ngoài Phạm vi. Đã sửa `ke_hoach.md` theo các điểm NHẸ:
- Ngắn hơn: bỏ tách `utils/demLuot.js` (bộ đếm ngay trong `chimai/duong.js`, không đụng `khoaSaoLuuPos.js`); `/cong-thuc` gọi thẳng `banHang.canCuaItems`
  (món làm sẵn không ra NL — khỏi cộng đôi); khối Hao hụt `lamLai.js:176` THÊM vế `AND p.su_co <> ?` thay vì viết lại `NOT IN`.
- Neo đột biến việc cũ (ngoài Phạm vi): tránh sửa đúng dòng neo LAM-LAI-1 (`lamLai.js:176`), KHO-2b (`phatSinh.js:17`), SAOLUU-DEM-1 (`khoaSaoLuuPos.js`, `backup.js:469`).
- Bài cũ sẽ đỏ: `thu_NDAPI1.js` A2 (khoá số dòng thêm vào `index.js` = 37) → bài sửa thường, ghi `SỐ CA`; chú thích `index.js` tránh chữ `thu_SAOLUUDEM1` B3 dò.
- Ca thử chặt hơn (K3): B0 mỗi cửa / mỗi loại tiêu hao ≥ 1 dòng + khoá tầng ngoài; C2 501 dòng → 2 trang; C3 dòng mới xếp GIỮA; D3 chốt kiểm kê SAU
  phiếu; D1b chờ duyệt → duyệt, D1c sửa phiếu; E1 truyền `limit`; E7 làm lại qua 0 giờ; H7 + BV-CHI-MUC khoá chỉ mục một phần; H8 cửa được đo.
- Sao lưu: thêm `BANG_CHI_CHU_XEM`; tạo / thu hồi khoá ghi Nhật ký Cài đặt (như khoá sao lưu tự động); `traLoiKho` cho lỗi mạng tới kho.
- Ghi rõ: `bang_noi.js` không thêm nơi (lý do ở kế hoạch mục 5); giá nhập ra ngoài = ngoại lệ chủ quán chốt (LUAT §4); ảnh → mục `## Ảnh để chủ quán chốt`;
  "vào lại phải gõ PIN" phía trình duyệt sẽ ghi CHƯA KIỂM.

## Phát hiện
- Người gác chặn `git ls-remote` (GIT-LENH) → chưa rà được nhánh `viec/*` đang mở (LUAT §9.3); bước CSDL dùng số tạm 110 như phiếu cho.
- Đã có 4 bộ đếm lượt trong bộ nhớ làm cùng một việc (`utils/gioiHanDangNhap.js`, `utils/khoaSaoLuuPos.js`, `utils/khoaTramIn.js`, `server/nd/`) — việc này
  thêm bộ thứ 5 nhỏ trong `server/chimai/duong.js`; đề xuất việc sau gom về một hàm (LUAT §9.2).
- `viec/HOC-2b/kiem_neo.py` chỉ canh neo của 6 bộ đột biến; neo trong `viec/<việc khác>/dot_bien.py` mất thì chết im lặng (vd LAM-LAI-1, KHO-2b, SAOLUU-DEM-1).
