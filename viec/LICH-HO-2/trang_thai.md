# LICH-HO-2 — trạng thái

## Đối chiếu bản chụp (bước 1, 26.12)
- Nhánh `viec/LICH-HO-2`, cây sạch. HEAD `785a0ab` · FETCH_HEAD `785a0ab`: bằng nhau, không kéo.
```
785a0ab PHIEU: LICH-HO-2 — chủ quán duyệt bản 4 ngày 26.12 (chat bàn 53)
b605c1f Merge pull request #278 from pos-tuquyduong/viec/CONG-HO-1
0fdaa82 CONG-HO-1: trang_thai — HEAD DA KIEM 08454df5
```

## Ảnh hưởng (LUAT §9.1)
- ĐỔI: hộ của đơn / phiên QR / nạp ví / đơn sàn tạo SAU khi chủ quán lưu lịch có thứ hoặc ngày cụ thể (mọi nơi ghi tiền đều gọi `hoLuc` → `hoTheoGio`). Màn Cài đặt › Hộ kinh doanh
  khi quán có đúng hai hộ đang dùng.
- PHẢI GIỮ, có ca khoá: lịch cũ ra cùng kết quả từng phút cả tuần (A6), lời báo + mã lỗi cũ (B4c, B5), luật PIN (B9), phiên QR đã tạo giữ hộ (C5, C5b), dữ liệu cũ nằm sẵn (D1), sao lưu / khôi phục (D3),
  quán một hộ và ba hộ giữ màn đang có (E2b, F8, `chup.js`).
- Không đụng: `backup.js` (chép nguyên chữ `ho_lich`), `settings.js`, `nhatKyCaiDat.js`, `/api/kh` (không trả lịch hộ), cổng thanh toán, CSDL.
- Việc song song: người gác không cho hỏi danh sách nhánh trên GitHub nên CHƯA tự rà được nhánh `viec/*` đang mở; theo phiếu, KHACH-TQ-1 và COMBO-1b không trùng file nguồn. `client/dist` chắc chắn trùng → chat dựng lại lúc gộp.

## Chỗ vá → đột biến (`viec/LICH-HO-2/dot_bien.py`)
| Chỗ vá | Đột biến |
|---|---|
| `tinh.js` `khungCuaNgay` / `khungCuaThu` — khung của ngày D | BV-THU · BV-NGAY-THANG · VS-NGAY-CONG-VOI-TUAN · VS-NGHI-VE-LICH-TUAN · VS-CHU-NHAT-LA-0 · VS-THU-LECH-MOT · VS-THU-THEO-MUI-MAY · VS-DEN-CUNG-TINH |
| `tinh.js` `hoTheoGio`, `hanDoiTay` gọi qua khung của ngày | BV-HO-THEO-NGAY · BV-HAN-THEO-NGAY · VS-HAN-NGOAI-KHUNG-LICH-TUAN |
| `tinh.js` `kiemLich` — kiểm thu / ngay / nghi | BV-THU-RONG · BV-THU-TRUNG · BV-THU-SO-NGUYEN · BV-NGAY-CO-THAT · VS-NGAY-SAI-O-QUA-KHU-BO-QUA · BV-NGAY-TRUNG · BV-THU-LAN-NGAY · BV-NGHI-CAN-NGAY · BV-NGHI-DUNG-SAI |
| `tinh.js` `kiemLich` — ngày đã qua, trần | BV-DON-NGAY-QUA · VS-HOM-NAY-LA-DA-QUA · BV-TRAN-NGAY · VS-TRAN-NGAY-SIET-MOT · VS-TRAN-KHUNG-TINH-CA-NGAY |
| `tinh.js` `kiemLich` — nối liền trong từng ngày, xếp | VS-NOI-LIEN-XET-GOP · VS-NOI-LIEN-CHI-THU-HAI · VS-LOI-LICH-CU-CHEN-THU · BV-XEP-THU · BV-XEP-NGAY |
| `duong.js` — GET ẩn ngày qua, lưu truyền hôm nay, tắt hộ | BV-GET-AN-NGAY-QUA · BV-LUU-TRUYEN-HOM-NAY · BV-TAT-HO-NGAY-QUA |
| `lichHo.js` — câu chữ | VS-GOM-THU-HAI-NGAY · VS-CAU-NGAY-LECH-THU |
| `lichHo.js` `docLichGon` / `ghiLichGon` | BV-GON-MAC-DINH-HO-1 · BV-GON-MOT-KHUNG · VS-GON-DEM-CA-HO-TAT · VS-BAY-THU-GUI-KEM-THU · VS-KHONG-THU-VAN-GUI-KHUNG |
| `lichHo.js` `loiNgay`, `loiLich`, `themKhungTuan`, `suaKhungTuan` | BV-MAN-NGAY-TRUNG · BV-MAN-NGAY-QUA · BV-LUU-KHI-KHONG-THU · BV-THEM-KHUNG-CUNG-THU · BV-SUA-KHUNG-CHAM-NGAY |
| `LichHo.jsx` | VS-DOI-NGAY-SAI-HO · BV-HET-NGAY · BV-KHOA-NUT-THU · BV-AN-NUT-LUU |
| `HoKinhDoanh.jsx` chọn màn · bộ kiểm chạy bài | BV-GAN-MAN-GON · BV-BO-KIEM-CHAY-BAI |

## Ảnh để chủ quán chốt
Chụp màn thật (Chromium, kho thử tạm, dữ liệu giả lập hai hộ), mỗi ảnh hai cỡ 390 và 1024, trong `viec/LICH-HO-2/anh/`:
1. `1_quan_mot_ho_390.png` · `1_quan_mot_ho_1024.png` — quán một hộ: màn như cũ.
2. `2_lich_tuan_390.png` · `2_lich_tuan_1024.png` — lịch T2 đến T6.
3. `3_them_ngay_cu_the_390.png` · `3_them_ngay_cu_the_1024.png` — đang thêm ngày.
4. `4_danh_sach_ngay_390.png` · `4_danh_sach_ngay_1024.png` — danh sách ngày.
5. `5_quan_ba_ho_390.png` · `5_quan_ba_ho_1024.png` — quán ba hộ: màn nhiều khung, không mất thứ / ngày.

Chỗ khác bản đã duyệt, xin chủ quán xem:
- Câu khi đổi tay ghi rõ giờ: "tới 19:00 tự về lịch" (bản duyệt nói chung "hết khung").
- Danh sách hộ bên dưới giữ nút Sửa / Tắt / Thêm hộ như đang có.
- Thêm dòng nhắc "Có thay đổi chưa lưu." cạnh nút Lưu; đang thêm dở một ngày thì nút Lưu chờ.
- Bỏ chọn cả bảy thứ vẫn lưu được (chỉ bán hộ 2 vào các ngày cụ thể).
- Ô giờ trong ảnh hiện "12:00 PM" vì trình duyệt chụp đặt tiếng Anh; máy đặt tiếng Việt hiện 24 giờ. Câu đọc lại luôn là 24 giờ.

## Người gác chặn (không lách)
- `CC-LA`: công cụ trí nhớ không trong danh sách cho phép → không dùng.
- `GIT-LENH` `git ls-remote` → không rà được nhánh đang mở (xem Ảnh hưởng).
- `B-BIMAT-CHU`: chạy bài thử có chữ SECRET khi chưa commit → commit trước rồi chạy.
- `B-PHANTICH` / `B-CD-VITRI` / `SED-I` / `B-CHUONGTRINH`: lệnh ghép, `sed -i`, `nproc`, ghi đầu ra bài thử ra file → tách lệnh, dùng Edit / script riêng, chạy nền để môi trường tự lưu đầu ra.
