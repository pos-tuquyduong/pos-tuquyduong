# TANG-TAY-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/TANG-TAY-1 · cây sạch lúc mở phiên.
- HEAD 35219a3 · FETCH_HEAD 35219a3 (bằng nhau, không kéo).
- git log --oneline -3:
  - 35219a3 PHIEU: TANG-TAY-1 — tặng điểm / voucher tay (chờ duyệt kế hoạch)
  - 2d4496a Merge pull request #246 from pos-tuquyduong/viec/KHOIPHUC-1
  - 2ba9e8c KHOIPHUC-1: Phát hiện — cổng GitHub A13 FAIL 1 không tái hiện (kho + cây mới kiểu CI: --day-du 243·0), khoanh vùng + đề xuất in dòng ✗

## Đối chiếu bản chụp — lượt `tiep` (18.12)
- HEAD 1c14070 · FETCH_HEAD ce4433e → HEAD là tổ tiên → `git pull --ff-only` → ce4433e.
- git log --oneline -3:
  - ce4433e PHIEU: TANG-TAY-1 — chat duyệt kế hoạch (Q1–Q7 đồng ý đề xuất)
  - 1c14070 TANG-TAY-1: kế hoạch (chờ duyệt) + trạng thái — đã qua agent soát 4 câu
  - 35219a3 PHIEU: TANG-TAY-1 — tặng điểm / voucher tay (chờ duyệt kế hoạch)

## Bước đang làm
- Kế hoạch đã duyệt (phiếu mục "Chat duyệt kế hoạch 1c14070f"). Bước 4 — bài thử đỏ trước.

## Câu hỏi
- (đã trả lời ở phiếu 18.12 15:10 — Q1–Q7 đồng ý đề xuất) Chờ chủ quán duyệt kế hoạch + 7 đề xuất Q1–Q7 ở `ke_hoach.md` mục 7 (trần 100 điểm / lần; nhân viên không làm thẳng; quản lý gõ mật khẩu;
  khách chỉ thấy "Quán tặng"; giữ nguyên luật hoàn điểm; tặng được cả khi tắt tích điểm; Đối soát là khối riêng "Quán tặng").

## Soát kế hoạch (agent phụ, chỉ đọc — 4 câu)
- Phạm vi: không file ngoài. Cách ngắn hơn: không đáng kể (bỏ ca tĩnh N2j — đã bỏ).
- Lỗi đã sửa trong kế hoạch: (1) `thu_CANDUYET2.js:148,474` khoá danh sách loại / `cach_lam` → thêm vào bảng thay đổi (LUAT §6.7, bài sửa đỏ trên gốc);
  (2) `thu_QUYENRA1.js:131-138` T2b chỉ nhận chữ `checkPermission('…')` → cổng `checkPermission('tang_tay')` ở route; (3) sót `xoaTaiKhoan.js:256-257`
  → thêm `tang_tay` + ca N6g; (4) lý do "khôi phục không mang pos_yeu_cau" sai (`backup.js:273-274` sổ tiền chép cả hai) → sửa lời; (5) Đối soát lấy ba
  nguồn → một nguồn (nhật ký); N3i thiếu đột biến → thêm `VS-mot-gd` + ca chạy thật; N4a số cố định bị ca khác cộng dồn → chạy ngay sau 3 lần tặng
  đầu; N5b chấp nhận 403 → đòi 200 cả hai; Q5 chưa có ca → N6f; nút dùng `kh.id && kh.phone`; Đối soát lệch khuôn "Điều chỉnh ví" → Q7.

## Phát hiện
- `xoaTaiKhoan.js:61` ẩn danh `pos_yeu_cau.du_lieu` chỉ `$.tai_khoan` — tên khách (`du_lieu.ten`) của yêu cầu `chinh_vi` còn lại sau khi khách xoá tài khoản (có sẵn, không sửa).
- Kho hiện có bước nâng cấp tới 095 (`ls server/nang_cap`), phiếu ghi số trống kế tiếp 098 — máy dùng 098 theo phiếu (096 / 097 coi như để việc khác).
- Thư báo App KH (ngoài Phạm vi — chat gửi), nội dung đề xuất: "Hợp đồng `/api/kh` v62 (TANG-TAY-1): `GET /diem` `history[].type` có giá trị MỚI
  `quan_tang` (điểm quán tặng tay — `points` dương, `order_id` null, `reason` = "Quán tặng"); `GET /voucher` `data[].nguon` có giá trị MỚI `quan_tang`
  (voucher quán tặng — hiện như voucher thường, nhãn nguồn "Quán tặng"). Không thêm / đổi / xoá trường."
