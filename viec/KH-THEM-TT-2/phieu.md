# KH-THEM-TT-2 — App hiện đúng khoản hoàn một phần và "đã trả thực" (`/api/kh` v75)

<!-- Chat POS bàn 54 soạn 27.12.2026. Nguồn: thư `YEU_CAU_APPKH_GUI_POS_25122026_HENGIO.md` (phần kèm KH-THEM-TT-1), POS nhận lời ở `TRA_LOI_POS_GUI_APPKH_25122026_HENGIO.md` mục 2–3, App đồng ý 26.12.
     Model: **Opus**. CHẠY THẲNG tới hết. CHỈ ĐỌC số tiền, không ghi gì vào sổ, ví, điểm. -->

**Đọc trước:** `HOP_DONG_API_KH.md` ("Ghi chú v60", "v67", "v74"), `server/utils/donApp.js` (`tomDon`, `tomTatDonThat`, `chiTietDon`), `server/utils/tienDaTra.js` (`daTraSauHoan`, `soTienHoan`), `server/routes/damages.js`, `server/hoan/`, `viec/KH-THEM-TT-1/`, `cong_cu/thu_KHTHEMTT1.js` (tên thật thì tra).

## Việc (chỉ THÊM trường; App bản cũ chạy y nguyên)
1. **`hoan_vao_tai_khoan_mot_phan`** ở `GET /don` (mỗi đơn) và `GET /don/:ma`: số nguyên đồng đã HOÀN CÓ DUYỆT vào tài khoản của CHÍNH khách trong đơn CHƯA huỷ; chưa có khoản nào → `0`; đơn đã huỷ → `0` (số của đơn huỷ vẫn ở `hoan_vao_tai_khoan`, giữ nguyên nghĩa, để App không cộng hai lần). Tiền trả về ví mẹ KHÔNG tính vào đây (App không được lộ ví mẹ), như trường cũ.
2. **`den_bu`** ở cùng hai chỗ: tổng tiền quán đã ĐỀN vào tài khoản cho đơn này (báo sự cố, cách "hoàn tiền"); chưa có → `0`. Tiền đền về ví mẹ thì không hiện số. Khoản đền KHÔNG lẫn vào mục 1.
3. **`da_tra_sau_hoan`** ở `GET /don/:ma`: nay trừ thêm phần đền ("Bạn đã trả thực" = đã trả − đã hoàn − đã đền), không âm. **KHÔNG sửa `daTraSauHoan`** (hàm đó là trần hoàn ở quầy): trừ thêm ở chỗ trả cho App. Đơn không có khoản đền → đúng số cũ.
   Đơn đã đền rồi huỷ: phép cộng phải khớp sổ ví của khách, không trừ hai lần (`soTienHoan` đã trừ phần đền khi huỷ).
4. **Hợp đồng** `HOP_DONG_API_KH.md` → `PHIEN_BAN: 75`, "Ghi chú v75" có ví dụ số, nhật ký, khối máy đọc. Soạn `viec/KH-THEM-TT-2/thu_app_kh.md` (chat gửi).

## Nghiệm thu
- Bài thử mới chạy máy chủ thật trên kho tạm, đỏ trên gốc → xanh; đột biến VS- + BV- từng vế, có đối chứng.
- Mỗi ca so ba bên: số TÍNH TAY viết sẵn = App trả = cộng từ sổ ví / sổ hoàn. Ca bắt buộc: chưa hoàn gì · hoàn một phần vào tài khoản · hoàn hai lần · hoàn tiền mặt + tài khoản · đền một món · đền rồi hoàn nốt · đền rồi huỷ · đơn có quà chào mừng · đơn trả một phần bằng ví mẹ · đơn có combo · đơn nợ cũ · đơn App chưa trả (mọi trường `0` / như cũ).
- Đơn không hoàn, không đền: câu trả lời chỉ khác đúng các trường mới (so bằng). Khách A đọc đơn khách B → như cũ (404).
- `npm test -- --day-du`, `node tu_chay/cong.js chay` ĐẠT.

## Phạm vi
- viec/KH-THEM-TT-2/**
- HOP_DONG_API_KH.md
- server/utils/donApp.js
- server/routes/kh/index.js
- cong_cu/thu_*.js
- cong_cu/khop/**
- kiem_tra_truoc_khi_giao.js

## Việc song song
DONVI-1c (báo cáo theo hộ, tab Thuế): không chung tệp, trừ `kiem_tra_truoc_khi_giao.js` (chỉ thêm dòng chạy bài). Chat xếp thứ tự gộp.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- Không sửa công thức tiền, trần hoàn, luật điểm, luật ví. Không xoá / đổi tên trường `/api/kh`. Không trả số tiền, tên, SĐT của ví mẹ.
- Không ghi số điện thoại, tên khách thật. Chỉ push `git push -u origin viec/KH-THEM-TT-2`. Không đụng `main`, không merge, không tạo PR.
