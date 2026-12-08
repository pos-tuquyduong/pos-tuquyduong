# GIAO-VIEC-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/GIAO-VIEC-1 · cây sạch · HEAD 3180f53 · FETCH_HEAD 3180f53 (bằng nhau — không kéo)
- git log --oneline -3:
  - 3180f53 PHIEU: GIAO-VIEC-1 đợt 1 — giao việc, ai xem, cần ảnh, kiểm lại, nhắc, lặp lại (chủ quán trả lời 7 câu 14:31)
  - b2fb2e3 Merge pull request #195 from pos-tuquyduong/viec/QUAN-TT-1
  - 25db2f8 QUAN-TT-1: trang_thai — cổng ĐẠT, HEAD ĐÃ KIỂM 5ddd666b

## Tiến độ
- [x] 1 đối chiếu · [x] 2 đọc · [x] 3 kế hoạch (ke_hoach.md)
- [x] 4 bài thử đỏ (bang_chung_do.txt) · [x] 5 sửa · [ ] 6 kiểm · [ ] 8 soát · [ ] 8b soát bảo mật · [ ] 10 báo cáo · [ ] 11 bài học

## Mặc định máy tự chọn (chủ quán đổi → chat sửa phiếu)
- "Cuối ca" = giờ đóng cửa hôm nay theo Giờ hoạt động; chưa cài lịch → 23:59.
- Việc lặp lại bỏ lỡ hôm qua không kéo sang hôm nay (chỉ bản hôm nay hiện); việc giao một lần chưa xong thì hiện tới khi xong.

## Chỗ vá → đột biến (viec/GIAO-VIEC-1/dot_bien.py — cổng A17 / A18)
| Chỗ vá | Đột biến |
|---|---|
| route POST /viec/giao chỉ chủ / QL (duong.js) | BV-QUYEN-TAO |
| hạn "Trong 1 giờ" máy chủ tính (tinh.tinhHan) | VS-HAN-MOT-GIO |
| ai xem mặc định + Quản lý (tinh.kiemGiao) | VS-AI-XEM-MAC-DINH |
| nút (+) chỉ chủ / QL (pages/Viec/giaoViec.js hienNutThem) | BV-NUT-THEM |
| vị từ xem ba mức (tinh.xemDuoc) | VS-XEM-QL-LUON |
| danh sách lọc theo quyền xem (giaoViec.danhSach) | BV-XEM-LOC |
| ảnh chỉ người xem được (giaoViec.docAnh) | BV-ANH-QUYEN |
| ca chỉ tính khi chọn hôm nay (duong.aiXem ca_ngay) | BV-CA-NGAY |
| nhóm QUÁ HẠN của màn (nhomViec) | BV-NHOM-QUA |
| cần ảnh mới báo xong (giaoViec.xong) | BV-CAN-ANH |
| chỉ người làm báo xong (giaoViec.xong laNguoiLam) | VS-XONG-NGUOI-XEM |
| ảnh thật theo byte đầu (duong POST xong) | BV-ANH-THAT |
| hai người bấm xong một lần ghi (xong_luc IS NULL) | BV-XONG-DUA |
| cần kiểm lại → kiem_tt cho | BV-KIEM-CHO |
| hộp Cần duyệt chỉ người giao / chủ quán (choKiem) | VS-HOP-MOI-VIEC |
| quyền Đạt / Làm lại (giaoViec.kiem) | BV-KIEM-QUYEN |
| người làm không tự kiểm (TU_DUYET + câu ghi) | BV-TU-DUYET |
| Làm lại phải có lý do (duong) | BV-LAM-LAI-LY-DO |
| Làm lại xoá ảnh cũ | VS-LAM-LAI-GIU-ANH |
| Kho xongViec chặn việc giao | BV-KHO-XONG-LACH |
| Kho moLai chặn việc giao | BV-KHO-MO-LAI |
| Kho dsMau không lộ mẫu giao | BV-KHO-MAU-LO |
| Kho suaMau / xoaMau không đụng mẫu giao | BV-KHO-MAU-SUA |
| Kho docViec bỏ việc giao | BV-KHO-DOC-VIEC |
| Kho sinhViec: bản giao không chặn việc Kho | BV-KHO-SINH-CHAN |
| quá hạn: đúng mốc chưa quá (tinh.quaHan) | VS-QUA-HAN-BANG |
| nhắc theo số phút cài đặt (tinh.trangThaiNhac) | BV-NHAC-PHUT |
| mặc định nhắc 15 phút (tinh.LOAI.giao_viec) | VS-NHAC-MAC-DINH |
| quá hạn chỉ báo người giao + chủ quán (giaoViec.nhac) | VS-NHAC-NGUOI-KHAC |
| máy dùng chung không kêu (coTieng) | VS-MAY-CHUNG-KEU |
| thẻ nhắc gắn người (nhacCua) | BV-NHAC-CUA |
| lặp một bản / ngày (sinh, mau_id + INSERT OR IGNORE) | VS-SINH-KHONG-MAU |
| lặp theo thứ (DUNG_THU) | BV-THU-LAP |
| dọn ảnh đúng 30 ngày (<=) | VS-DON-ANH-NHO-HON |
| dọn dòng 12 tháng (đúng mốc giữ) | VS-DON-DONG-BANG |
| dọn chỉ dòng giao, không đụng việc Kho | BV-DON-DONG-KHO |
| ảnh việc không vào sao lưu Excel | BV-SAO-LUU-ANH |

Tên đột biến: BV-QUYEN-TAO, VS-HAN-MOT-GIO, VS-AI-XEM-MAC-DINH, BV-NUT-THEM, VS-XEM-QL-LUON, BV-XEM-LOC, BV-ANH-QUYEN, BV-CA-NGAY, BV-NHOM-QUA, BV-CAN-ANH,
VS-XONG-NGUOI-XEM, BV-ANH-THAT, BV-XONG-DUA, BV-KIEM-CHO, VS-HOP-MOI-VIEC, BV-KIEM-QUYEN, BV-TU-DUYET, BV-LAM-LAI-LY-DO, VS-LAM-LAI-GIU-ANH, BV-KHO-XONG-LACH,
BV-KHO-MO-LAI, BV-KHO-MAU-LO, BV-KHO-MAU-SUA, BV-KHO-DOC-VIEC, BV-KHO-SINH-CHAN, VS-QUA-HAN-BANG, BV-NHAC-PHUT, VS-NHAC-MAC-DINH, VS-NHAC-NGUOI-KHAC,
VS-MAY-CHUNG-KEU, BV-NHAC-CUA, VS-SINH-KHONG-MAU, BV-THU-LAP, VS-DON-ANH-NHO-HON, VS-DON-DONG-BANG, BV-DON-DONG-KHO, BV-SAO-LUU-ANH

## Câu hỏi

## Phát hiện
- Khôi phục một bản sao lưu cũ ghi đè kho_viec (cờ co_anh = 1) mà bảng ảnh không có trong sao lưu → bấm "Ảnh" trả 404 "Không có ảnh" (không sập, không tiền).
- Việc giao một lần chưa có nút "Huỷ / sửa việc" (đợt 1 không có trong Nghiệm thu) — giao nhầm thì để đó hoặc báo xong; đề xuất đợt 2.
- Mẫu giao việc lặp lại chỉ "Ngừng lặp" được ở mục Việc (màn Mẫu việc Kho cố ý không liệt kê vì có quyền xem riêng); sửa mẫu = ngừng rồi giao lại.
