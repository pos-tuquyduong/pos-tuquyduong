# OTP-QUAY-2 — Siết cấp mã đăng nhập App ở quầy (chống mở trộm tài khoản khách)

<!-- Chat POS bàn 52 soạn 24.12.2026. Chủ quán phát hiện 24.12 17:12: "nếu để cấp otp dễ dàng nhân viên có thể lợi dụng và mở trộm tài khoản của khách vì chỉ cần biết
     số điện thoại là xong". Chủ quán chốt 19:09 (nguyên văn): "OTP: đồng ý (số mới NV cấp được; số đã có TK chỉ quản lý + PIN; báo khách trên App; giới hạn lần/ngày)
     (trường hợp đặc biệt bị quá giới hạn, có thể xin owner override, owner làm được hết)".
     Việc BẢO MẬT → **CHỜ DUYỆT KẾ HOẠCH** + Bảng tình huống lỗi. Model: **Opus**. Lần chạy đầu: đọc + `ke_hoach.md` rồi DỪNG. -->

## Hiện trạng (chat đọc code main 28c4dbfb2)
- `POST /api/pos/kh/cap-ma` (`server/routes/kh/quay.js`) chỉ cần đăng nhập quầy (`authenticate` + `canCauHinhKhach`) — MỌI nhân viên cấp được cho MỌI SĐT, không giới hạn
  (ghi chú Q7 "mã quầy không bị giới hạn lượt xin"), không báo khách. `capMaQuay` (`server/utils/maKhach.js`) có ghi `cap_boi`, `ip` vào `pos_kh_ma_dang_nhap` nhưng không màn nào xem.
- Chưa có kênh gửi mã (`server/utils/guiMaKhach.js` chỉ `quay` / `gia`) → MỌI lần khách đăng nhập App đều cần mã quầy.
- Giao diện: `client/src/components/MaDangNhapApp.jsx`, `MaAppSoMoi.jsx` (màn Khách hàng + Bán hàng).

## Chủ quán đã chốt (LUẬT — không hỏi lại)
1. **SĐT chưa có tài khoản App** (số mới, chưa có tiền / điểm / ví / gói): mọi nhân viên cấp được như hôm nay (trong giới hạn luật 3).
2. **SĐT đã có tài khoản**: chỉ **quản lý trở lên**, và phải nhập **PIN duyệt** (dùng lại `server/utils/xacNhanDuyet.js` + PIN duyệt quản lý của QUYEN-THEM-1; chủ quán dùng PIN chủ quán).
   Nhân viên thường gọi thẳng API cho số đã có tài khoản → 403. "Đã có tài khoản" = MỘT vị từ dùng chung (kế hoạch nêu định nghĩa chính xác: có khách / có ví / đã từng đăng nhập App…).
3. **Giới hạn số lần mỗi ngày** theo người cấp (và theo SĐT — kế hoạch đề xuất số, đặt ở Cài đặt có tên, không viết cứng). Quá giới hạn → không cấp; người cấp **xin chủ quán
   duyệt vượt** (đích danh chủ quán, đi qua hộp Cần duyệt có sẵn — dùng lại đường `server/viec/`, không làm đường thứ hai). Chủ quán tự cấp: không bị giới hạn ("owner làm được hết").
4. **Báo khách trên App** mỗi lần mã quầy được dùng để đăng nhập (hoặc khi cấp — kế hoạch chọn, nêu lý do): "Tài khoản của bạn vừa đăng nhập bằng mã cấp tại quầy lúc HH:mm dd/mm."
   Dùng lại đường thông báo có sẵn (`server/utils/thongBao.js` / hộp tin App). Đổi cửa `/api/kh` (nếu có) → sửa `HOP_DONG_API_KH.md` + `PHIEN_BAN` + nháp thư App KH.
5. **Mọi lần cấp đều ghi** (ai, lúc nào, SĐT nào, số mới / đã có TK, có duyệt vượt không, IP) — dùng bảng `pos_kh_ma_dang_nhap` đã có (thêm cột nếu cần). Màn xem gộp ở việc NHAT-KY-1.

## Nghiệm thu
- Bài thử đỏ trên gốc → xanh; đột biến TỪNG vế: nhân viên + số đã có TK; quản lý không PIN; quá giới hạn; chủ quán vượt giới hạn; số mới.
- K5: nhân viên cấp số mới vẫn được; quản lý + PIN cấp số cũ được; khách nhập mã quầy đăng nhập như cũ; luồng App tự xin mã (`xinMaGui`) không đổi.
- Ghi 1–3 thao tác chủ quán thử tay trên điện thoại.

## Bảng tình huống lỗi phải giả lập (tối thiểu)
| Tình huống | Phải đúng |
|---|---|
| Nhân viên gửi `sdt` của khách có ví / điểm | 403, không sinh mã, có dòng ghi "bị chặn" (kế hoạch quyết có ghi không) |
| Quản lý sai PIN nhiều lần | khoá tạm theo bộ đếm có sẵn |
| Gửi dồn 20 yêu cầu cùng lúc khi còn 1 lượt | chỉ 1 mã được cấp (điều kiện chặn đua trong câu ghi, LUAT §5) |
| Chủ quán duyệt vượt rồi nhân viên dùng lại lượt vượt lần 2 | không được — một lần duyệt = một mã |
| SĐT viết khác dạng (+84, có dấu cách) | cùng một số (dùng `chuanSdt`) |

## Phạm vi
- viec/OTP-QUAY-2/**
- server/**
- client/src/components/**
- client/src/pages/Customers.jsx
- client/src/pages/Settings.jsx
- client/dist/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Việc song song
- QUYEN-THEM-2 sửa `server/viec/` (loại chọn người duyệt); KHOA-KH-1 sửa `server/middleware/khachAuth.js`; TIEN-THUA-2 / KH-THEM-TT-1 / CT-1b tăng `PHIEN_BAN`. Ghi Phát hiện, chat xếp thứ tự gộp.

## Ngân sách
Kế hoạch tự ước lượng; > ~600 dòng thì đề xuất tách.

## Đổi cấu trúc DB
có thể (cột mới ở `pos_kh_ma_dang_nhap`) — bước `server/nang_cap/NNN_*.js`, chỉ THÊM.

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- Không bỏ / nới giới hạn của luồng App tự xin mã. Không lộ mã trong log / nhật ký (chỉ ghi băm như hôm nay).
- Chỉ push `git push -u origin viec/OTP-QUAY-2`. Không đụng `main`, không merge, không tạo PR.

## Chủ quán duyệt kế hoạch (24.12.2026 21:09, qua chat POS bàn 52)
Lời chủ quán: "Phần tôi đã chốt thì triển khai · Các phần mới cần demo hình ảnh thực tế để chốt".
1. **Kế hoạch `viec/OTP-QUAY-2/ke_hoach.md` ĐƯỢC DUYỆT, mọi câu hỏi theo ĐÚNG đề xuất của máy.** Làm tiếp tới hết phiếu.
2. **Màn mới / chỗ nhìn thấy được thay đổi:** dựng màn thật (bản dựng thử, dữ liệu giả) và chụp ảnh khung điện thoại 390 px + máy tính bảng 1024 px,
   lưu `viec/OTP-QUAY-2/anh/`, liệt kê trong `trang_thai.md` mục `## Ảnh để chủ quán chốt` (mỗi ảnh một dòng: màn nào, bấm từ đâu, thay đổi gì).
   Chat gom ảnh thành trang demo cho chủ quán; **chưa chốt ảnh thì chat không gộp**.
3. Số bước nâng cấp CSDL: các nhánh QUYEN-THEM-2 · KH-THEM-TT-1 · OTP-QUAY-2 · KHOA-KH-1 · NHAT-KY-1 chạy song song — giữ số tạm như kế hoạch,
   chat đổi số khi gộp nếu trùng (LUAT §9.3). Không chờ hỏi.

## Chủ quán xem ảnh 25.12 08:07 — "G: không nhất thiết chủ quán, quản lý cũng được; xin đích danh những người có quyền cấp (cần phân quyền)" — chủ quán đồng ý đề xuất 08:19
Đổi trước khi gộp (việc bảo mật → máy viết phần kế hoạch đổi vào ke_hoach.md mục mới rồi LÀM LUÔN — chủ quán đã chốt hướng):
1. **Quyền mới "Cấp mã App"** (trong Cài đặt › Ai được làm gì, cùng khuôn quyền thêm đích danh của QUYEN-THEM-1 — dùng lại `server/utils/quyenThem.js`): người có quyền
   cấp được mã cho SỐ ĐÃ CÓ TÀI KHOẢN (vẫn hỏi PIN duyệt 6 số của chính họ; chủ quán: PIN chủ quán). Số mới: nhân viên cấp như cũ.
2. **Quá trần ngày** → nhân viên "Xin cấp thêm" và **chọn đích danh** một người CÓ quyền "Cấp mã App" (danh sách chỉ gồm người có quyền + chủ quán đứng đầu). Dùng lại
   hộp chọn người duyệt của QUYEN-THEM-2 (`HopGuiDuyet` / `chonNguoiDuyet`) — nếu QUYEN-THEM-2 chưa gộp thì dùng đúng thành phần đang có ở main
   (QUYEN-THEM-1 `LOAI_CHON`), ghi Phát hiện để chat ghép.
3. Người được chọn thấy ở Việc › Cần duyệt, duyệt bằng PIN của họ. Chủ quán vẫn duyệt được mọi yêu cầu.
4. Ca thử: người không có quyền gọi thẳng API cấp số đã có TK → 403; người có quyền → ra mã; xin đích danh người KHÔNG có quyền → 400; mỗi vế một đột biến; K5 luồng cũ.
5. Chụp lại ảnh màn (390 + 1024): Ai được làm gì (quyền mới), hộp xin cấp thêm có ô chọn người, Cần duyệt của người được chọn.
