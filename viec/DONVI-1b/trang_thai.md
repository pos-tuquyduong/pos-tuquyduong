# DONVI-1b — trạng thái

Mở phiên (25.12.2026): nhánh `viec/DONVI-1b`, HEAD = FETCH_HEAD = `f1d92b0` (bằng nhau — không kéo; hook mở phiên: "đã có đủ commit của origin").
```
f1d92b0 PHIEU: DONVI-1b — đổi hộ ở quầy như phần mềm độc lập (chủ quán chốt HO2 25.12)
1389194 Merge pull request #268 from pos-tuquyduong/viec/CT-1b
5775562 CT-1b: trang_thai — chat ghép main 032a62e17, HEAD ĐÃ KIỂM ae29bc850
```

## Đang ở bước
Bước 3 xong — kế hoạch `ke_hoach.md` đã viết + soát; **DỪNG chờ duyệt kế hoạch** (phiếu: việc TIỀN; lần chạy đầu đọc + kế hoạch rồi DỪNG).

## Phát hiện
- Người gác chặn `git ls-remote` (`[GIT-LENH]`) → không đọc được các nhánh `viec/*` đang mở (LUAT §9.3); đối chiếu việc song song theo phiếu + thư mục `viec/` trên main.
- DOC-BAO-CAO-1 (khung Cài đặt riêng) CHƯA có trên main lúc mở phiên (`grep -rln "DOC-BAO-CAO\|CaiDatRieng" server client/src` rỗng; không có `viec/DOC-BAO-CAO-1/`).

## Soát kế hoạch (agent phụ chỉ đọc, 25.12)
Agent bắt, mình kiểm lại từng dòng rồi sửa kế hoạch: `soKet()` không truyền hộ phải là KHÔNG lọc (`doiSoat.js:630` gọi `soKet(ky.tu)`); Q10 hỏi lại luật 5
đã chốt (tiền đầu mặc định 0) → bỏ; `dungHoaDon` dùng chung với bill App (`hoaDon.js:121`) → dòng hộ chỉ gắn ở cửa quầy; chân trang web `/api/kh/quan`
(`kh/index.js:261`) → Q7 đề xuất hằng số `HO_ONLINE`; khe giỏ mở ngay sau nhịp → gửi nhịp tức thời lúc giỏ đổi trống ↔ có món; cổng hộ khác thiếu
`packages.js:257`; cổng không đặt trong `huyDonTrongGiaoDich` (còn gọi từ `viec/duLieu.js:354` và `orders.js:2223`); sao lưu `backup.js:139`; `donThu.js:220`;
DELETE xoá hẳn dòng đơn; thêm 9 ca thiếu (mở két, ghi đếm hộ không chờ, thân đơn gửi ho_id, phiên trước/sau đổi, nạp tay sau đổi, nhật ký, quán một hộ giữ đỏ,
khớp mã tông, khôi phục file cũ).

## Câu hỏi
Kế hoạch `viec/DONVI-1b/ke_hoach.md` **chờ chủ quán duyệt** (phiếu: việc TIỀN): mục 1 (chia 1b / 1c) và mục 2 (Q1–Q13). Thêm: khung Cài đặt riêng
(DOC-BAO-CAO-1) phải gộp vào main trước khi máy viết code.
