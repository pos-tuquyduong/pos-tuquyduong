# GIAM-CHO-1 — `/api/kh` đơn App CHƯA trả: `giam` đúng số đã giảm (đang luôn 0)

<!-- Phiếu do chat POS bàn 47 soạn 07.12.2026 11:20 (main sau DON-GOP-1). Máy: Claude Code · SONNET. Việc thường (chỉ số HIỂN THỊ cho App, không ghi tiền) → chạy thẳng.
     Nguồn: thư App KH `YEU_CAU_APPKH_GUI_POS_07122026.md` — App thêm dòng "Đã giảm −giam" ở Theo dõi đơn chờ trả để món + phí giao − giảm = tong.
     CHAT ĐÃ ĐỌC (main):
     - server/utils/donApp.js tomTat (~dòng 456–469): nhánh `!r.loai` (đơn App chưa có đơn thật) trả `giam: 0` CỨNG; trong khi `tong` của dòng đó = p.tong = tổng báo giá
       ĐÃ trừ mã giảm / hạng / giờ vàng (datDon lưu `than.tong = kq.bao.tong`, ~dòng 381) → App thấy "Đã giảm 0" mà tổng đã giảm → lệch.
     - than lưu `dong[] { ma, ten, so_luong, don_gia, thanh_tien, ghi_chu }` (thanh_tien = giá GỐC, tam_tinh báo giá = Σ thanh_tien) và `giao { dia_chi, phi: phiKhach }`
       (phiKhach = shipping_fee = phần khách trả SAU mã Ahamove + voucher ship — donApp.js ~293/302). giaoChoApp (~495) trả `giao.phi` = số đó.
     - Đơn đã trả: giam = tinhGiam(o).tong (routes/hoaDon.js) = hạng + Flash + mã/quà; KHÔNG gồm mã Ahamove / voucher ship (hai khoản trừ thẳng vào phí giao). Hợp đồng
       HOP_DONG_API_KH.md "Ghi chú v12" (~dòng 416) định nghĩa đúng như vậy. -->

**Không chờ duyệt** — làm hết, giữ đúng Nghiệm thu.

## Nghiệm thu
- A1 Nhánh đơn App chưa có đơn thật trong tomTat: `giam` = max(0, Σ `than.dong[].thanh_tien` + (`than.giao?.phi` || 0) − `than.tong`), số nguyên; than thiếu số / hỏng → `null`
  (không đoán, như luật "Thiếu dữ liệu → null" của tomTat). Đơn App đã huỷ trước khi trả: cùng công thức (số đã giảm của báo giá) — ghi lý do trong trang_thai.md.
  Đơn đã trả / đơn quầy: KHÔNG đổi.
- A2 Bất biến cho App (ca thử khoá): với MỌI đơn chờ trả, Σ `mon[].thanh_tien` + (`giao.phi` || 0) − `giam` = `tong`. Ca: không giảm (giam 0) · mã giảm % · hạng · giờ vàng ·
  đơn giao có voucher ship · đơn giao có mã Ahamove "cho khách" (giam KHÔNG gồm mã Ahamove — đã nằm trong giao.phi) · than đơn cũ thiếu `giao` / thiếu `tong` → null.
  Số tính TAY trong ca (không chép công thức — K3).
- A3 Hợp đồng `HOP_DONG_API_KH.md`: KHÔNG thêm / đổi tên trường, KHÔNG tăng PHIEN_BAN (chỉ sửa giá trị cho đúng định nghĩa v12 đã ghi). Thêm câu vào "Ghi chú v12":
  "Đơn App chưa trả: `giam` = số đã giảm của báo giá (trước đây trả 0 — sửa 07.12 GIAM-CHO-1); mã Ahamove / voucher ship không nằm trong `giam` mà đã trừ trong `giao.phi`"
  + một dòng nhật ký "Bổ sung 07.12.2026 · GIAM-CHO-1" dưới dòng phiên bản hiện hành (như "Bổ sung 30.11 · KHO-MON-1"). `cong_cu/thu_HOPDONG_KH.js` xanh.
- A4 Bài thử ĐỎ trên gốc `cong_cu/thu_GIAMCHO1.js` (dựng đơn App chưa trả qua đường thật datDon / báo giá như các bài App KH có sẵn), đột biến: trả 0 cứng · bỏ phí giao ·
  cộng mã Ahamove vào giam · không chặn âm. `npm test`, `--day-du`, `/ra-soat`, `cong.js chay` ĐẠT.

## KHÔNG làm
- Không đổi cách tính tiền / báo giá / ghi đơn. Không thêm trường mới cho App.

## Phạm vi
- viec/GIAM-CHO-1/**
- server/utils/donApp.js
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~15 dòng code + ~150 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main.
