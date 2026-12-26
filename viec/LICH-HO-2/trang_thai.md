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
| `LichHo.jsx` | VS-DOI-NGAY-SAI-HO · BV-HET-NGAY · BV-KHOA-NUT-THU · BV-AN-NUT-LUU · BV-CAU-CHI-NGAY-CU-THE · VS-CAU-CHI-NGAY-NGHI · BV-KHOA-LUU-KHI-THEM-DO · BV-THEM-NGAY-KIEM · BV-THEM-NGAY-XEP · BV-NHAC-CHUA-LUU · VS-O-GIO-TUAN-KHONG-NOI · VS-O-DEN-GHI-VAO-TU · VS-GIO-NGAY-GHI-VAO-TUAN · VS-THEM-THU-MAT-THU-CU |
| `HoKinhDoanh.jsx` dây nối + chọn màn | VS-LUU-LICH-CU · VS-DOI-NGAY-MOT-HO · BV-NGAY-O-MAN-NHIEU-KHUNG · BV-MAN-DUNG-LAI-SAU-LUU · VS-DOI-NGAY-MAT-PHAN-SUA · BV-CAU-CHUA-DAT-GIO · BV-GAN-MAN-GON |
| bộ kiểm chạy bài | BV-BO-KIEM-CHAY-BAI |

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
- Bỏ chọn cả bảy thứ vẫn lưu được (chỉ bán hộ 2 vào các ngày cụ thể); lúc đó câu đọc lại là "Chưa chọn thứ nào: chỉ bán bằng <hộ 2> vào ngày cụ thể ghi dưới đây. Giờ còn lại bán bằng <hộ 1>."
- Ô giờ trong ảnh hiện "12:00 PM" vì trình duyệt chụp đặt tiếng Anh; máy đặt tiếng Việt hiện 24 giờ. Câu đọc lại luôn là 24 giờ.

## Người gác chặn (không lách)
- `CC-LA`: công cụ trí nhớ không trong danh sách cho phép → không dùng.
- `GIT-LENH` `git ls-remote` → không rà được nhánh đang mở (xem Ảnh hưởng).
- `B-BIMAT-CHU`: chạy bài thử có chữ SECRET khi chưa commit → commit trước rồi chạy.
- `B-PHANTICH` / `B-CD-VITRI` / `SED-I` / `B-CHUONGTRINH`: lệnh ghép, `sed -i`, `nproc`, ghi đầu ra bài thử ra file → tách lệnh, dùng Edit / script riêng, chạy nền để môi trường tự lưu đầu ra.

## Phát hiện (ngoài Phạm vi — không sửa)
1. `cong_cu/ban_sao/kich_ban/17_doi_ho.js` (chạy tay trên bản sao, không nằm trong `npm test`) bấm nút của màn cũ ở quán hai hộ: "Đổi hộ ngay" + ô "Đổi sang hộ", "Chưa đặt giờ chuyển nào.", "Thêm giờ chuyển".
   Sau việc này các nút đó chỉ còn khi quán có ba hộ → kịch bản sẽ dừng ở bước đổi hộ. Cách sửa: bấm "Đổi ngay sang <tên hộ>"; đặt lịch bằng ô "Từ" / "Đến" + "Lưu lịch".
2. Lùi về bản code cũ SAU khi đã lưu lịch có thứ / ngày: code cũ không hiểu `thu` / `ngay` nên khung chạy MỌI ngày. Trước khi lùi phải lưu lại lịch đủ bảy thứ, bỏ hết ngày cụ thể.
3. "Đến" muộn nhất là 23:59 và không tính phút đó (luật có từ DONVI-1a) → ngày cụ thể "bán cả ngày" bằng hộ 2 vẫn còn phút cuối 23:59–24:00 thuộc hộ 1. Quán đóng cửa trước giờ đó nên để nguyên.
4. Đổi tay giữ hạn tính theo lịch LÚC BẤM: đổi tay trong một ngày cụ thể rồi bỏ ngày đó thì vẫn bán hộ đổi tay tới hạn cũ. Hành vi có từ trước, màn ghi rõ hạn; muốn về sớm thì bấm "Đổi ngay" lần nữa.
5. Thông báo nổi khi "Đổi ngay" ngoài mọi khung ghi "tới 00:00" (có từ trước), còn màn gọn ghi "hết ngày" — cùng nghĩa, hai cách nói.
6. Nhật ký Cài đặt ghi lịch dạng dữ liệu thô; lịch nhiều ngày cụ thể thì dòng nhật ký dài.

## Soát độc lập — lần 1 (HEAD 46d507a) · chép báo cáo (mục "Kết quả từng mục" bỏ xuống dòng, bảng nghiệm thu gộp một dòng)
> **ĐẠT**: không có lỗi nặng, không tìm ra tình huống nào ghi tiền sai hộ. Còn 4 lỗi nhẹ. Nên sửa số 1 và số 2 trước khi báo xong; số 3 và 4 là sửa hồ sơ / bài thử.
>
> **LỖI TÌM ĐƯỢC**
> 1. `client/src/pages/CaiDat/LichHo.jsx:75`: câu đọc lại nói sai khi lịch chỉ có ngày cụ thể. Khuôn K4/K3, nhẹ nhưng chủ quán nhìn thấy.
>    - Mình vẽ thật với lịch `[{ngay:'2099-12-30',08:00–22:00,ho 2}]`. Màn in "Chưa chọn ngày nào: **lúc nào cũng** bán bằng Hộ A.", ngay dưới lại có dòng "T4 30/12: 08:00–22:00 bán bằng Hộ B".
>    - Câu này chép từ bản duyệt, nhưng bản duyệt chưa có ngày cụ thể. Trạng thái này là hợp lệ: `trang_thai.md` ghi "Bỏ chọn cả bảy thứ vẫn lưu được", ca E3b và E6 cho qua.
>    - F5 chỉ thử lịch rỗng, nên không bắt được.
>    - Cách sửa: thêm một nhánh khi `l.ngay.length > 0`. Kèm một ca F và một đột biến.
> 2. `cong_cu/thu_LICHHO2.js:451` (F8) chỉ dò chuỗi trong `HoKinhDoanh.jsx`. Khuôn K3, nhẹ. Theo đọc code (chưa chạy đột biến), hai chỗ sau hỏng mà cả `thu_LICHHO2.js` lẫn G3c của `thu_DOCBAOCAO1.js` vẫn xanh:
>    - `HoKinhDoanh.jsx:75`: đổi `luu={(ds) => luuLich(ds, 1)}` thành `luuLich(lich, macDinh)`. Màn gọn sẽ báo "Đã lưu" nhưng gửi lịch CŨ, tiền sau đó đi theo lịch cũ.
>    - `HoKinhDoanh.jsx:119-123`: bỏ nhánh `k.ngay ?`. Màn ba hộ sẽ vẽ ngày cụ thể thành ô giờ trống.
>    - Các thao tác trong `LichHo.jsx` cũng không có ca trong `npm test` và không có đột biến: `themNgay` (46-53), khoá nút Lưu khi đang thêm dở (109), `coDoi` (43).
>    - `chup.js` có bấm thật và so với CSDL, nhưng chạy tay, và `trang_thai.md` không ghi kết quả (bao nhiêu đạt / hỏng).
>    - Cách sửa tối thiểu: thêm ca khoá đúng dây `luuLich(ds, 1)` + nhánh `k.ngay` + đột biến cho từng chỗ; ghi số đạt của `chup.js` vào `trang_thai.md`.
> 3. `viec/LICH-HO-2/bang_chung_do.txt` mục 1 ghi "8 ca đạt là ca 'phải KHÔNG đổi' với lịch cũ — K5": không đúng. Khuôn K1/K3, nhẹ.
>    - Tám ca xanh trên gốc là A1, A5c, A6, B4c, B5, C2, C4, D1. Trong đó A1, A5c, C2, C4 dùng lịch có `thu`, B5 dùng `ngay`. Chúng xanh vì trùng kết quả.
>    - Đáng chú ý là C2 (dòng 351-354): đây là ca đơn thật cho nghiệm thu bắt buộc "CN 23:59 → T2 00:00". Khung T2 00:00–12:00 không phân biệt được "theo thứ" với "mọi ngày". Việc phân biệt chỉ nằm ở A2 (phép thuần).
>    - Cách sửa: thêm vào C2 một đơn CN 09:00 (phải ra hộ 1; code gốc sẽ ra hộ 2), và sửa câu trong hồ sơ.
> 4. `trang_thai.md` thiếu mục Phát hiện mà `ke_hoach.md` mục 5 đã hứa. Khuôn K4 về hồ sơ, nhẹ.
>    - `cong_cu/ban_sao/kich_ban/17_doi_ho.js` (chạy tay, ngoài Phạm vi) hỏng ở quán hai hộ: các bước tìm "Chưa đặt giờ chuyển nào." và "Thêm giờ chuyển" (81-86), và bước "Đổi hộ ngay" (70-74).
>    - Mục "Chỗ khác bản đã duyệt" cũng chưa ghi nút "Lưu lịch": bản duyệt là `#luu{width:100%}`, màn thật là nút nhỏ bên trái.
>
> **KẾT QUẢ TỪNG MỤC SOÁT**
> - **K3:** chạy lại `thu_LICHHO2` 58/0, `thu_DONVI1a` 69/0, `thu_DOCBAOCAO1` 88/0. Hồ sơ ghi 51 ca đỏ trên gốc. Phần máy chủ kiểm bằng hành vi thật, marker suông không làm xanh được. Hàm cũ chép trong A6 (`thu_LICHHO2.js:87-97`) khớp logic `tinh.js` ở `785a0ab^`.
> - **K4:** 4 nơi ghi tiền gọi `hoLuc` (`orders.js:1253`, `wallets.js:221`, `kenh/duLieu.js:97`, `giuCho.js:111`), cộng `duong.js:85,172` gọi `hoTheoGio`. Tất cả đi qua `khungCuaNgay` (`tinh.js:78`). `hanDoiTay`: 1 chỗ gọi (`duong.js:170`). Đọc cấu trúc khung: `duong.js:65,84` và hai màn client, đã xử lý. `backup.js:374,630`, `settings.js:193`, `nhatKyCaiDat.js:100` chỉ dùng tên khoá / chép nguyên giá trị. Chỗ chưa xử lý: chỉ `17_doi_ho.js` ở lỗi 4.
> - **K5:** không thấy luồng nào bị chặn oan hay mất lịch. Đã xét: lịch cũ một khung và nhiều khung, lịch rỗng, lịch chỉ có ngày cụ thể, khung chồng giờ khác thứ; lịch gửi lại có ngày đã qua; tắt hộ khi ngày đã qua; hộ thứ hai mang số 3; hộ thứ ba đang tắt; dòng `nghi` gửi từ màn nhiều khung mang `ho: NaN` → `null`: máy chủ bỏ đi, `tinh.js:52`; tab còn chạy JS cũ gửi lại nguyên `thu` / `ngay`: vẫn giữ.
> - **Đường tiền:** thử ngẫu nhiên 60.000 lịch qua `kiemLich`. 38.068 lịch được nhận, so `hoTheoGio` với phép trọng tài độc lập ở 7 ngày × 10 mốc giờ: 0 sai, 0 khung chồng lọt. Phiên đã tạo giữ hộ của phiên (`orders.js:1253`; ca C5, C5b). Thứ ở màn client đúng với 4.500 ngày liên tiếp.
> - **P1:** `index.html` trỏ `index-CCAKk7Ye.js`, file có thật và chứa chuỗi mới. Commit cuối đụng `src` (`354b0cb`) có luôn `dist`. Chưa so băm.
>
> **NGHI NGỜ**
> - Đổi tay khi lịch bị sửa: đổi tay giữ `het_luc` tính theo lịch LÚC BẤM (`tinh.js:92`). Đổi tay trong ngày cụ thể (hạn 22:00) rồi bỏ ngày đó thì vẫn bán hộ đổi tay tới 22:00. Hành vi có từ trước, màn có ghi hạn, nhưng không có ca nào khoá. Nên ghi CHƯA KIỂM / Phát hiện.
> - Phút cuối ngày: không đặt được hộ 2 cho 23:59:00–23:59:59 vì "Đến" tối đa là 23:59 và không tính.
> - Bài thử có thể đỏ oan khi máy chậm: đồng hồ giả vẫn chạy. B7 (`:272-274`) đặt 23:59:59 rồi cần xong PUT + GET trong 1 giây; C1, C2, C3, C5 cũng đặt :59.
> - Bài thử có hạn dùng: B3c và B4 dùng ngày cứng 2028-02-29, sau ngày đó sẽ đỏ oan.
>
> **ĐƠN GIẢN**
> - Phần máy chủ gọn, đúng chỗ, không thấy code chết.
> - `client/src/utils/lichHo.js:22` khó đọc: `Math.floor(ms/36e5 + 7)/24 + 3`. Ngày thuần nên không cần `floor`. Sửa thì phải đổi neo đột biến VS-CAU-NGAY-LECH-THU.
> - `HoKinhDoanh.jsx:75-87` và `:111`: hai lần rẽ theo `gon`, chấp nhận được vì danh sách hộ nằm giữa.
>
> **NGHIỆM THU:** 11/11 mục có bằng chứng trong phạm vi lượt soát · mục còn chờ theo thứ tự bước, không tính thiếu: `npm test -- --day-du` và `node tu_chay/cong.js chay`.
>
> **CHƯA SOÁT ĐƯỢC:** `npm test -- --day-du` (gồm so băm `dist`), `dot_bien.py`, `cong.js` (để phiên chính chạy) · `chup.js` chỉ đọc · số "51 hỏng trên gốc" đối chiếu với danh sách ca, không dựng lại cây gốc · điện thoại thật (ô giờ iOS / Android); xung đột với các nhánh đang mở (lệnh bị cấm).
>
> **BÀI HỌC**
> - KHOÁ: mỗi dây nối màn cha → màn con có GHI dữ liệu (`luu`, `doiNgay`) phải có ca hoặc đột biến riêng, không chỉ dò tên thành phần (lỗi 2).
> - KHOÁ: ca "xanh trên gốc" phải liệt kê tên từng ca trong `bang_chung_do.txt`. Câu gộp "đều là K5" đã che mất C2 không phân biệt được (lỗi 3).
> - NGUYÊN TẮC: thêm một nguồn luật mới (ngày cụ thể) thì rà lại mọi câu trên màn có chữ tuyệt đối như "lúc nào cũng", "mọi ngày", kể cả câu chép từ bản duyệt (lỗi 1).

### Vòng sửa 1 (commit 4baec84)
1. Câu đọc lại có nhánh "Chưa chọn thứ nào: chỉ bán bằng <hộ 2> vào ngày cụ thể ghi dưới đây…" — ca F5b.
2. Bốn ca BẤM THẬT F10–F13 (dựng HoKinhDoanh.jsx + LichHo.jsx, bấm nút, soi đúng thứ gửi lên máy chủ) + 9 đột biến mới.
3. C2 thêm đơn Chủ nhật 09:00 → nay ĐỎ trên gốc; `bang_chung_do.txt` ghi tên từng ca xanh sẵn trên gốc và vì sao.
4. Mục Phát hiện ở trên. Nút "Lưu lịch" rộng hết hàng đúng bản duyệt.
Kèm: đồng hồ giả của bài thử chạy chậm 20 lần (hết đỏ oan ở ranh giây), ngày 29/02 tính theo năm nhuận kế tiếp, công thức thứ gọn lại, dòng "cả ngày hộ 1" gửi lên không còn kèm `ho` rỗng.

## Soát độc lập — lần 2 (soát vòng sửa 1, HEAD 4baec84) · chép báo cáo
> **ĐẠT.** Không thấy lỗi tiền, bảo mật hay lỗi hành vi mới trong code. Còn 2 lỗi nhẹ.
> Đã chạy: `node cong_cu/thu_LICHHO2.js` 63 đạt · 0 hỏng; 11 đột biến tự viết chạy bằng khung `dot_bien.py` trong thư mục tạm: đối chứng XANH, **cả 11 đều SỐNG** khi chỉ chạy `thu_LICHHO2.js`.
>
> **LỖI TÌM ĐƯỢC**
> 1. `cong_cu/thu_LICHHO2.js`, F10–F13: hai thao tác chính của màn chưa có ca nào — K3, nhẹ (code hiện đúng, bài thử hở). Không ca nào gõ ô Từ / Đến, không ca nào bấm THÊM một thứ. Đột biến còn sống: `<HaiGio o={l} sua={() => {}}`
>    (gõ giờ tuần không ăn) · `sua({ tu: … })` (gõ "Đến" ghi vào "Từ") · `<HaiGio o={them} sua={sua}` (gõ giờ của ngày lại sửa giờ tuần) · `[...l.thu, t]` → `[t]` (bấm thêm T7 mất T2–T6). `chup.js` cũng không gõ giờ tuần, không bấm thêm thứ.
> 2. `client/src/pages/CaiDat/HoKinhDoanh.jsx:118`: cùng khuôn lỗi 1 lần trước — K4, nhẹ. Quán ba hộ chỉ có ngày cụ thể: màn ghi "Chưa đặt giờ chuyển nào." ngay trên danh sách ngày. Dùng `!lich.length`.
>
> **a)** Ba lỗi lần 1 sửa đúng gốc; chỗ còn cùng khuôn là lỗi 2. **b)** F10–F13 không xanh oan ở điều chúng ghi; nhưng máy chủ giả luôn trả dữ liệu cũ nên mọi việc SAU khi lưu chưa thử (bỏ `await tai()`, bỏ `key`, đổi `key`
> thành `JSON.stringify(d)` đều sống). Ba đột biến ở phần có từ trước cũng sống trong bài này: bỏ PIN chủ quán của Đổi ngay, hộ mặc định cứng 1 ở màn nhiều khung, ô "Đến" của màn nhiều khung ghi vào "Từ" — không bắt buộc sửa.
> **c)** Đồng hồ giả chạy chậm không làm ca nào mất nghĩa. **d)** Không luồng hợp lệ nào bị chặn; bỏ `ho` ở dòng `nghi` an toàn (`server/ho/tinh.js:52`); `index.html` trỏ đúng bundle mới, khác biệt bundle đúng bằng khác biệt src.
>
> **NGHI NGỜ:** thông báo Đổi ngay ghi "tới 00:00" trong khi màn gọn ghi "hết ngày" (có từ trước) · câu "Giờ còn lại bán bằng <hộ 1>" khi có cả thứ lẫn ngày cụ thể: dòng "thay lịch trên" ngay dưới đã bù, câu đã duyệt, để nguyên.
> **CHƯA SOÁT ĐƯỢC:** so băm `dist`, `npm test`, bộ đột biến chính thức, `cong.js`, `chup.js`; điện thoại thật.
> **BÀI HỌC:** ca "bấm thật" phải liệt kê MỌI ô và nút của màn, mỗi cái theo cả hai chiều (bỏ và thêm); giá trị điền sẵn che mất việc ô nhập không nối dây · máy chủ giả luôn trả dữ liệu cũ thì mọi việc sau khi lưu là chưa thử.

### Vòng sửa 2 (commit 7faefb3)
1. F14 (từ lịch trống: gõ giờ tuần, bấm thêm thứ, gõ giờ riêng của ngày) + 4 đột biến người soát nêu.
2. Máy chủ giả nay NHỚ thứ vừa lưu / vừa đổi; F15 khoá "Đổi ngay giữ phần sửa dở" và "Lưu xong màn hiện đúng lịch máy chủ giữ" + 2 đột biến về `key`.
3. Màn ba hộ: câu "Chưa đặt giờ chuyển nào." chỉ hiện khi lịch trống hẳn — F13b + 1 đột biến.
Hai lỗi đều nhẹ, đã sửa đúng cách người soát nêu và có ca đỏ khi bỏ vá; hai lần soát đều ĐẠT nên không gọi lần 3.

## Kiểm (trên HEAD e2d1dd22, cây sạch)
- `node cong_cu/thu_LICHHO2.js`: 66 đạt · 0 hỏng (trên gốc: 8 đạt · 59 hỏng). `thu_DOCBAOCAO1.js`: 88 · 0 (gốc 87 · 1). `thu_DONVI1a.js` (không sửa): 69 · 0.
- `python3 viec/LICH-HO-2/dot_bien.py`: đối chứng XANH · 67 đột biến · BẮT 67 · SỐNG 0 · HỎNG 0 · LẠC 0.
- `node viec/LICH-HO-2/chup.js` (Chromium, máy chủ thật + kho tạm, cỡ 390 và 1024): 29 đạt · 0 hỏng.
- `node tu_chay/cong.js chay . 785a0ab^ HEAD viec/LICH-HO-2` — phép A13 trong đó chạy NGUYÊN `npm test -- --day-du` (cả so băm `dist`, giả lập quầy):
```
· A13 bỏ chạy trùng `npm test` — bản --day-du của nó (lenh_kiem_day_du) chạy lại toàn bộ
· A13 `node kiem_tra_truoc_khi_giao.js --day-du`: 1407 s / trần 1800 s
· CẢNH BÁO A16: `cong_cu/thu_LICHHO2.js` chạy trên gốc in 67 ca ≠ 66 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
✓ CỔNG CHẠY ĐẠT
```
  Cảnh báo A16 không phải lỗi: ca E0 "dựng được lichHo.js + LichHo.jsx" chỉ in khi dựng hỏng, nên trên gốc thừa đúng một ca (67 so với 66). A13 chạy 1407 s, gần trần 1800 s hơn lần đo 22.12 (1064 s) — ghi để chat biết.
- Kho máy mây là kho nông → đã `git fetch -q --unshallow origin viec/LICH-HO-2` (chỉ tải thêm lịch sử) vì vài bài thử cũ cần commit cũ.

## Nghiệm thu — đếm từng mục
| # | Mục | Bằng chứng |
|---|---|---|
| 1 | Đúng ranh "Từ" và "Đến" | A1, A1b (phép) · C1 (đơn thật 11:59:59 / 12:00:00 / 18:59:59 / 19:00:00) |
| 2 | Chủ nhật 23:59 → thứ Hai 00:00 | A2 · C2 (đơn thật CN 09:00, CN 23:59:59, T2 00:00:00) |
| 3 | Ngày cụ thể thắng thứ | A3, A3b · C3 (đơn thật) |
| 4 | Ngày `nghi` | A4 · C3 |
| 5 | Đổi tay trong / ngoài khung, ngày thường / ngày cụ thể | A5, A5b, A5c · C4, C4b |
| 6 | QR tạo trước giờ chuyển, tiền về sau → giữ hộ của phiên | C5, C5b |
| 7 | Lịch cũ ra cùng kết quả từng phút cả tuần | A6 (4 lịch, 40.320 phút, so hàm cũ) |
| 8 | TZ=UTC và TZ=Asia/Ho_Chi_Minh như nhau | A7 (thêm America/Los_Angeles) |
| 9 | Đỏ trên gốc → xanh | `bang_chung_do.txt` |
| 10 | Đột biến VS- + BV- có đối chứng | 67 / 67 BẮT |
| 11 | `npm test -- --day-du`, `cong.js chay` ĐẠT | mục Kiểm ở trên |
| 12 | Ảnh 390 + 1024 | `anh/` (10 ảnh) + mục "Ảnh để chủ quán chốt" |

Sáu mục `## Việc`: 1 → F1–F7, F10 · 2 → B3, B6, B7, B7b, B7c, E4, E5, F11, F14 · 3 → B1–B6, A7 · 4 → E2, E2b, E7, F13, F13b · 5 → C4, C4b, F12, B9 · 6 → D1–D3.

## Bài học
- **KHOÁ (đã làm):** màn có nút GHI dữ liệu thì bài thử phải BẤM THẬT và soi đúng thứ gửi lên máy chủ, mỗi ô và mỗi nút theo cả hai chiều — F10–F15 của `thu_LICHHO2.js`. Dò chuỗi để lọt lỗi "báo Đã lưu mà gửi lịch cũ" (soát lần 1, lần 2).
- **KHOÁ (đề xuất, ngoài Phạm vi):** đưa hàm `moMan` (dựng màn bằng React rút gọn, ~40 dòng, không thư viện mới) từ `cong_cu/thu_LICHHO2.js` ra `cong_cu/gia_lap/bam_man.js` cho bài thử màn khác dùng chung. Ca đỏ: đột biến VS-LUU-LICH-CU.
- **KHOÁ (đề xuất, ngoài Phạm vi):** kịch bản bản sao 17 bấm theo màn gọn mới (Phát hiện 1).
- **NGUYÊN TẮC (đề xuất cho KHUON_LOI.md, K4):** thêm một nguồn luật mới (ở đây: ngày cụ thể) → rà lại mọi câu trên màn mang nghĩa tuyệt đối ("lúc nào cũng", "chưa đặt … nào", "mọi ngày"), kể cả câu chép từ bản duyệt.
  Đã gây: LICH-HO-2 hai câu nói sai, một ở màn gọn, một ở màn ba hộ.
- **NGUYÊN TẮC (đề xuất cho KHUON_LOI.md, K3):** ca xanh sẵn trên gốc phải ghi TÊN từng ca và vì sao. Câu gộp "đều là phải không đổi" đã che ca C2 không phân biệt được thứ.
- **BỎ:** ảnh 390 px lòi mép vì ô lưới CSS không co (`1fr` thay `minmax(0, 1fr)`) — `chup.js` đã thêm phép đo mép; bài thử giờ `:59` trôi qua ranh khi máy chậm — đã cho đồng hồ giả chạy chậm. Mỗi việc xảy ra một lần.
- Dọn: không có lời dặn cũ nào được phép máy mới thay trọn.

## Báo cáo 7 mục
```
VIỆC:        LICH-HO-2 — Lịch chuyển hộ gọn: giờ + thứ trong tuần, thêm ngày cụ thể
ĐÃ SỬA:      server/ho/tinh.js:39 kiemLich (nhận thu / ngay / nghi, kiểm trong từng ngày, dọn ngày qua) · :78 khungCuaNgay (chỗ duy nhất đổi lịch thành khung của ngày) · :91 hoTheoGio, :99 hanDoiTay dùng nó
             server/ho/duong.js:65,74,84 — ngày đã qua không giữ hộ, dọn khi lưu, ẩn khi đọc
             client/src/pages/CaiDat/LichHo.jsx (mới) màn gọn · client/src/utils/lichHo.js (mới) phép thuần của màn
             client/src/pages/CaiDat/HoKinhDoanh.jsx:49,75 chọn màn gọn / màn nhiều khung; màn nhiều khung giữ thứ + ngày
             kiem_tra_truoc_khi_giao.js:1170 thêm bài thử · cong_cu/thu_DOCBAOCAO1.js:707 (G3c theo màn mới) · client/dist dựng lại
BÀI THỬ:     thu_LICHHO2.js trên bản chưa vá → ĐỎ 59 ca; sau khi vá → XANH 66 / 66. thu_DOCBAOCAO1.js gốc ĐỎ G3c → XANH 88 / 88. Đột biến 67 / 67 BẮT.
ĐÃ RÀ K4:    grep "hoLuc|hoTheoGio|hanDoiTay|ho_lich" trong server/ + client/src → 4 nơi ghi tiền (orders.js, wallets.js, kenh/duLieu.js, giuCho.js) và duong.js đều đi qua khungCuaNgay; backup.js, settings.js, nhatKyCaiDat.js
             chỉ chép nguyên giá trị. Khẳng định KHÔNG đổi: lịch cũ (A6), PIN / quyền (B9), hộ của phiên đã tạo (C5, C5b), sao lưu / khôi phục (D3), /api/kh, cổng thanh toán, CSDL.
CHƯA KIỂM:   Điện thoại thật (ô chọn giờ / ngày của iPhone và Android) · dữ liệu lịch thật trên máy đang bán · nhánh viec/* khác đang mở có đụng file không (người gác không cho hỏi GitHub; theo phiếu thì không) ·
             đổi tay còn hạn rồi sửa lịch (hành vi có từ trước, không có ca riêng) · ba thao tác cũ của màn nhiều khung không có ca bấm thật: PIN chủ quán của "Đổi hộ ngay", chọn hộ mặc định, gõ "Đến".
GIT:         xem git log --oneline -2 trong câu trả lời
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 2 · BỎ 2 — chi tiết ở ## Bài học
```

Thử tay trên điện thoại (sau khi gộp): (1) Cài đặt › PIN chủ quán › Cài đặt riêng › Hộ kinh doanh: bỏ T7, CN, đọc câu vàng, bấm Lưu lịch + PIN; (2) Thêm ngày cụ thể cho ngày mai, "Cả ngày bán bằng <hộ 1>", Thêm ngày này, Lưu lịch;
(3) bấm "Đổi ngay sang …" + PIN, xem khối trên cùng đổi tên hộ, rồi bấm đổi về.

HEAD máy kiểm trước khi chat ghép: e2d1dd22

## Chat POS bàn 53 — soát + ghép main 9f92ca91 (26.12)
- Chat đọc lại `server/ho/tinh.js`, `duong.js`: một chỗ đổi lịch thành khung của ngày, ngày cụ thể thắng thứ, thứ tính từ chuỗi ngày; lịch cũ chạy như trước; hộ của đơn / phiên đã tạo không đổi. Không thấy lỗi.
- Ghép main không xung đột, dựng lại dist không đổi. Chạy lại, 0 hỏng: LICHHO2 66 · DONVI1a 69 · CONGHO1 56 · DOCBAOCAO1 92 · DOCBAOCAO2 69 · GIAODIEN2 127.
- Cổng GitHub lần 1 đỏ vì SỐ CA của thu_DOCBAOCAO1.js còn ghi 88 (trước khi ghép main); chạy lại 26.12 19:0x trên bản ghép ra 92 đạt, 0 hỏng → sửa số trong bang_chung_do.txt. Không đổi code.
- Chủ quán xem ảnh, trả lời 26.12 18:58: "LH: Được, đưa lên quầy".
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 00253c9b
