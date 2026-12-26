# KH-THEM-TT-1 — Thêm thông tin cho App KH (giá đợt không gồm Giờ vàng, chi tiết đơn) — chỉ THÊM trường

<!-- Chat POS bàn 52 soạn 24.12.2026. Nguồn: thư App KH `TRA_LOI_APPKH_GUI_POS_24122026_HD66.md` (Ghi chú cho POS) và `TRA_LOI_APPKH_GUI_POS_24122026_CTDON.md` (mục 2);
     POS trả lời `TRA_LOI_POS_GUI_APPKH_24122026.md` mục 3 + 5. Chủ quán nguyên văn 24.12 13:15: "App KH: đồng ý gom một phiếu thêm thông tin cho App = làm luôn".
     Đổi cửa `/api/kh` + lộ thêm dữ liệu đơn / tiền cho khách → **CHỜ DUYỆT KẾ HOẠCH** + Bảng tình huống lỗi. Model: **Opus**. Lần chạy đầu: đọc + `ke_hoach.md` rồi DỪNG. -->

## Chủ quán đã chốt (LUẬT — không hỏi lại)
1. **Chỉ THÊM trường** — không xoá / đổi tên / đổi nghĩa trường nào đang có; App bản cũ chạy y nguyên. MỘT lần tăng `PHIEN_BAN` (số kế tiếp của main lúc gộp —
   CT-1b và TIEN-THUA-2 cũng tăng; chat xếp thứ tự), ghi nhật ký cuối `HOP_DONG_API_KH.md`, bài `cong_cu/thu_HOPDONG_KH.js` khớp.
2. **Máy chủ tính sẵn mọi số / chữ** — App chỉ hiển thị (LUAT §2). Dùng lại hàm có sẵn, không chép công thức.
3. **Tờ in và màn quầy KHÔNG đổi** (bill giấy, màn quầy, Đối soát y nguyên) — trường mới chỉ cho App.

## Sáu thứ cần thêm
| # | Cửa | Trường | Ghi chú |
|---|---|---|---|
| 1 | `GET /menu` món + `co[]` | `uu_dai_dot { gia, pt, hang[] { hang_id, gia, pt } } \| null` | cùng dạng `uu_dai`, KHÔNG BAO GIỜ chọn Giờ vàng (= `uuDaiKhach` với mức Giờ vàng null, `server/routes/kh/index.js`). Món không đợt → null |
| 2 | hợp đồng `GET /voucher` | ghi `data[].nguon` vào khối máy đọc (`tra`) | trường đã có trong code — chỉ sửa hợp đồng cho trang Kiểm khớp của App |
| 3 | `GET /don/:ma` `giao` | `nguoi_nhan` (tên), `sdt_nhan_che` (vd `096•••555`) | máy chủ che sẵn; KHÔNG bao giờ trả số đầy đủ |
| 4 | `GET /don/:ma` | `da_tra_sau_hoan` (đồng, ≥ 0) | dùng `daTraSauHoan` (`server/utils/tienDaTra.js`) — đơn không hoàn → bằng số đã trả |
| 5 | `hoa_don[]` của đơn | dòng `loai: "diem_thu_hoi"` (−N điểm) khi đơn đã hoàn và quán thu lại điểm | chỉ khi có; số lấy từ sổ điểm thật |
| 6 | `hoa_don[]` dòng `mon` | `nhan_uu_dai` (chữ sẵn, vd "Giờ vàng −50%") \| không có | theo đúng giá đã bán của dòng (giá lưu trong đơn), không tính lại theo giá hôm nay |

## Kế hoạch phải trả lời (để chủ quán duyệt)
- Từng mục: hàm dùng lại (file:dòng), chỗ thêm, ca thử. Mục 5–6: lấy dữ liệu từ đâu (cột đơn / sổ điểm) cho cả đơn CŨ (không có dữ liệu → không có trường, không đoán).
- Mục 6: những loại ưu đãi nào có nhãn (Giờ vàng, đợt giảm giá, giá hạng, chương trình…) và chữ mẫu — chủ quán duyệt chữ.
- Mục 3: quy tắc che SĐT (giữ 3 số đầu + 3 số cuối?) — một hàm dùng chung nếu đã có hàm che SĐT.
- Ảnh hưởng (LUAT §9): mọi chỗ dựng `hoa_don[]` dùng chung bộ dựng bill quầy (`server/utils/dongHoaDon.js` nạp `client/src/utils/hoaDon.js`) — chứng minh tờ in không đổi.

## Nghiệm thu
- Bài thử đỏ trên gốc → xanh; mỗi trường một ca + ca "đơn cũ / không có → không có trường"; khách A đọc đơn khách B → 403 (LUAT §4).
- Đột biến: `uu_dai_dot` lỡ chọn Giờ vàng; SĐT không che; `da_tra_sau_hoan` lấy tổng đơn thay vì sau hoàn; nhãn lấy giá hôm nay — mỗi cái bị bắt.
- K5: tờ in (quầy + bản in lại) và `hoa_don[]` cũ giữ nguyên từng dòng ngoài các khoá mới; App bản cũ (bỏ qua khoá lạ) không vỡ.
- Thư báo App KH: bản nháp `viec/KH-THEM-TT-1/THU_APPKH.md` (chat chuyển khi gộp).

## Bảng tình huống lỗi phải giả lập (tối thiểu — kế hoạch thêm)
| Tình huống | Phải đúng |
|---|---|
| Món có đợt + Giờ vàng rẻ hơn đang chạy | `uu_dai` = Giờ vàng, `uu_dai_dot` = giá đợt (bằng `gia_dot` từng đồng ở hạng 0) |
| Món chỉ có Giờ vàng, không đợt | `uu_dai_dot` = null |
| Đơn giao không có tên / SĐT người nhận | trường null, không lỗi |
| Đơn hoàn nhiều lần / hoàn ngoài máy | `da_tra_sau_hoan` đúng hàm có sẵn, không âm |
| Đơn không thu lại điểm | không có dòng `diem_thu_hoi` |

## Phạm vi
- viec/KH-THEM-TT-1/**
- server/**
- HOP_DONG_API_KH.md
- client/src/utils/hoaDon.js
- client/dist/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

- cong_cu/khop/bang_noi.js  (Q6 — CHỈ xếp 5 trường mới + dời chú thích dòng 291 ra cuối dòng, LUAT §6.7)
## Việc song song
- TIEN-THUA-2 sửa `nhapMaBill.js`, `hoaDon.js` (khoá `hoa_don[]` mới) và tăng `PHIEN_BAN`; CT-1b tăng `PHIEN_BAN`. Lấy số tạm, chat chốt số khi gộp.

## Ngân sách
Kế hoạch tự ước lượng; > ~600 dòng thì đề xuất tách.

## Đổi cấu trúc DB
không (nếu thấy cần → hỏi trong kế hoạch).

## Thư viện mới
không

## Soát bảo mật
có — khách chỉ thấy đơn của mình; SĐT người nhận luôn che; không lộ giá vốn / dữ liệu khách khác.

## Cấm
- KHÔNG đổi tờ in, màn quầy, Đối soát. KHÔNG xoá / đổi tên trường `/api/kh`.
- Chỉ push `git push -u origin viec/KH-THEM-TT-1`. Không đụng `main`, không merge, không tạo PR.

## Chủ quán duyệt kế hoạch (24.12.2026 21:09, qua chat POS bàn 52)
Lời chủ quán: "Phần tôi đã chốt thì triển khai · Các phần mới cần demo hình ảnh thực tế để chốt".
1. **Kế hoạch `viec/KH-THEM-TT-1/ke_hoach.md` ĐƯỢC DUYỆT, mọi câu hỏi theo ĐÚNG đề xuất của máy.** Làm tiếp tới hết phiếu.
2. **Màn mới / chỗ nhìn thấy được thay đổi:** dựng màn thật (bản dựng thử, dữ liệu giả) và chụp ảnh khung điện thoại 390 px + máy tính bảng 1024 px,
   lưu `viec/KH-THEM-TT-1/anh/`, liệt kê trong `trang_thai.md` mục `## Ảnh để chủ quán chốt` (mỗi ảnh một dòng: màn nào, bấm từ đâu, thay đổi gì).
   Chat gom ảnh thành trang demo cho chủ quán; **chưa chốt ảnh thì chat không gộp**.
3. Số bước nâng cấp CSDL: các nhánh QUYEN-THEM-2 · KH-THEM-TT-1 · OTP-QUAY-2 · KHOA-KH-1 · NHAT-KY-1 chạy song song — giữ số tạm như kế hoạch,
   chat đổi số khi gộp nếu trùng (LUAT §9.3). Không chờ hỏi.


## Chat trả lời Q6, Q7 (25.12.2026, theo lời chủ quán 24.12 21:09 "Phần tôi đã chốt thì triển khai")
- **Q6: ĐỒNG Ý** — đã thêm `cong_cu/khop/bang_noi.js` vào Phạm vi. Máy dời chú thích ra cuối dòng (trả lại hai lá `hoan_ngoai[].cach`, `hoan_ngoai[].luc`),
  thêm đột biến cho 5 lá mới + phép tĩnh nếu làm được trong Phạm vi, chạy lại bài thử / cổng, ghi HEAD ĐÃ KIỂM.
- **Q7:** chat gửi thư cho App KH nhờ chụp bill 390 px có dòng "Điểm quán thu lại"; chủ quán xem ảnh trước khi gộp. Máy không cần chờ — làm Q6 xong là dừng.

## Chủ quán 25.12 08:19 — K được (ảnh App KH chụp) + đổi ghi chú theo đề xuất App KH
- Đổi `ghi_chu` của dòng `hoa_don[]` `loai: "diem_thu_hoi"` thành đúng chữ: **"Đã trừ sẵn trong số Cộng đơn này"** (cả hợp đồng `HOP_DONG_API_KH.md` + bài thử khoá chữ).
- App KH đã sửa phía App (dòng nằm trong khối Điểm). Xong: chạy bài thử, cổng, HEAD ĐÃ KIỂM, push, dừng — chat gộp.
