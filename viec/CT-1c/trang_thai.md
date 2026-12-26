# CT-1c — Trạng thái

## Bước 1 — đối chiếu bản chụp
Nhánh `viec/CT-1c`, cây sạch, HEAD = FETCH_HEAD = `4da9bb3`. Ba dòng log đầu phiên:
```
4da9bb3 PHIEU: CT-1c — nút chương trình ở Bán hàng, giỏ hai phần, bill (chat POS bàn 54)
1f521f7 Merge pull request #286 from pos-tuquyduong/viec/DONVI-1b
11247fb DONVI-1b: HEAD ĐÃ KIỂM aa3e4dcc
```
Bản mẫu trên gốc: `bash ban_mau_pos/chay_thu.sh` → 502 đạt · 0 hỏng.

## Ảnh hưởng
Xem `ke_hoach.md` mục 3.

## Sự cố trong phiên
- Người gác chặn công cụ bộ nhớ (`CC-LA`), `git ls-remote` (`GIT-LENH`), `cd` giữa lệnh (`B-CD-VITRI`), `ps -e` (`B-BIMAT-CHU`), `$(( ))` (`B-PHANTICH`) — không lách, làm cách khác hoặc bỏ.

## Bước 3 — agent soát kế hoạch

2 lỗi nặng (voucher ở màn khách; khoá giỏ không theo thứ tự món) + các chỗ thiếu — đã đưa hết vào mục 5 của `ke_hoach.md`.

## Bước 4a — bản mẫu

`bash ban_mau_pos/chay_thu.sh`: gốc 502 đạt · 0 hỏng → 554 đạt · 0 hỏng (thêm `thu_chuongtrinh` 48, `thu_hoquay` 4). Lần chạy đầu của bài mới 47/48: ca tiền thừa chọn sai số
(26.250đ làm tròn XUỐNG nên không có tiền thừa) → sửa số trong ca, không sửa bản mẫu.
