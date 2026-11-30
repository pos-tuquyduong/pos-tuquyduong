# KH-MUA-2 — Khách đặt GIAO AHAMOVE trên App: gợi ý địa chỉ, báo phí, trả đúng phí, theo dõi tài xế

<!-- Phiếu do chat POS soạn 29.11.2026 (bàn 42, main d4f446a9). Máy: Claude Code · OPUS. Việc TIỀN (phí giao khách trả) → "Chờ duyệt kế hoạch".
     TRƯỚC khai trương (chủ quán 30.10: đặt đơn App đủ 5 mục, có giao Ahamove; tổng kết 26.11). App KH làm phần màn sau khi việc này gộp.
     Sổ: TIEN_DO_POS.json KH-MUA-2 · QUYET_DINH_CHU_QUAN.md 27.10 (Ahamove), 02.11 (KHÔNG BAO GIỜ thu hộ; miễn phí giao theo cài đặt, mặc định không;
     giao thất bại do khách → KHÔNG hoàn, ghi rõ trước khi đặt), 04–06.11 (GIAO-1: gợi ý địa chỉ Ahamove; km tối đa; QUẦY bấm tay Nhận đơn / Gọi tài xế).

     CHAT ĐÃ ĐỌC (main d4f446a9):
       - server/utils/donApp.js:113 `docGio`: `cach_nhan === 'giao'` → `CHUA_GIAO` (chỗ mở). Đơn App đi đường phiên giữ chỗ (giuCho) → CÙNG đường tạo đơn
         quầy POST /orders (LUAT §5: không đường tắt).
       - server/routes/orders.js:246–320 đã nhận `giao = { ma_bao_phi, ten, sdt, ghi_chu }`; phí ship = phí báo của MÁY CHỦ (giaoHang.docBaoPhiDon), không từ
         shipping_fee; đơn giao phải thu đủ (GIAO_PHAI_THU_DU); có nhánh `phien` (`boQuaHan: !!phien && !phien.chiTinh`, `kiemNguoiNhan: !phien?.tinhThu`).
       - server/utils/giaoHang.js: goiY (gợi ý địa chỉ) · taoBaoPhi(b, nguoi) → pos_giao_bao_phi · docBaoPhiDon · ghiChuyenDon · capNhatTuAhamove (tài xế
         tai_xe_ten / tai_xe_sdt / tai_xe_bien_so, trạng thái) · giaoTrenHoaDon. GIAO-4: phí 0đ / âm → AHAMOVE_PHI_0 (một chỗ chặn, giữ nguyên).
       - server/routes/giao-hang.js: /dia-chi, /bao-phi (quầy, authenticate nhân viên).
       - HOP_DONG_API_KH.md PHIEN_BAN 21. MATKHAU-1 (Opus làn 1) chạy SONG SONG cũng sửa routes/kh/index.js + hợp đồng → đặt cửa mới của việc này trong
         `server/routes/kh/giao.js` (index.js chỉ thêm 1 dòng mount + chỗ mở docGio); số PHIEN_BAN = số KẾ TIẾP của main lúc gộp (chat ghép). -->

**Chờ duyệt kế hoạch:** viết `viec/KH-MUA-2/ke_hoach.md`, commit, push, rồi DỪNG ở bước 3 của `/lam-viec`.

## Mục tiêu
Khách trên App chọn "Giao tận nơi": gõ địa chỉ (có gợi ý), thấy phí giao do máy chủ báo, trả trước cả tiền món + phí, rồi theo dõi đơn: đang pha → đang tìm
tài xế → tài xế (tên, SĐT, biển số) → đang giao → đã giao / thất bại. Quầy vẫn bấm tay Nhận đơn / Gọi tài xế như GIAO-1. Dùng CHUNG hàm GIAO-1, không làm hệ thứ hai.

## Nghiệm thu
### A. Cửa App (token khách — khách lấy từ token, KHÔNG từ thân)
- A1 `GET /api/kh/giao/dia-chi?q=` → gợi ý địa chỉ (gọi `giaoHang.goiY`); giới hạn lượt theo khách + IP thật (khuôn giuLuotMenu / DANG-NHAP-2). Không có khoá
  gợi ý Ahamove → trả danh sách rỗng + cờ `goi_y: false` (App cho gõ chữ, máy chủ tự phân giải như quầy).
- A2 `POST /api/kh/giao/bao-phi { dia_chi | ma_goi_y, so_mon? }` → `{ ma_bao_phi, phi, km, het_han }` (gọi `taoBaoPhi`, người = "app_kh:<id khách>"). Vượt km tối
  đa / ngoài giờ nhận giao / chưa cài giao / Ahamove lỗi → mã lỗi CÙNG với quầy (KM_VUOT…, AHAMOVE_PHI_0…) — kế hoạch liệt kê. Giới hạn lượt báo phí
  (Ahamove tính tiền theo lượt gọi? — kế hoạch đọc ahamove.js, đặt trần hợp lý, hằng số có tên).
- A3 Báo phí GẮN với khách tạo nó: `POST /don` / `/gio/bao-gia` với `ma_bao_phi` của khách khác hoặc của quầy → 403 / `BAO_PHI_KHONG_HOP_LE`; hết hạn →
  lỗi rõ để App báo phí lại. Mỗi báo phí dùng cho MỘT đơn (giành trong giao dịch như quầy).
- A4 `POST /api/kh/gio/bao-gia` và `POST /api/kh/don` nhận `cach_nhan: 'giao'` + `giao { ma_bao_phi, ten, sdt, ghi_chu? }`: phí giao vào đơn từ báo phí của máy chủ
  (App gửi số phí → bỏ qua); tổng = tiền món + phí; mã giảm / hạng / voucher KHÔNG giảm phí giao trừ voucher ship đã có (VOUCHER-2 — giữ luật cũ, chỉ nối đúng
  chỗ). Không thu hộ: đơn giao App chỉ trả trước (QR / ví như KH-MUA-1); không có cách "trả khi nhận".
- A5 `GET /api/kh/don/:ma` (+ `/don` danh sách) thêm khối `giao { trang_thai, dia_chi, phi, tai_xe: { ten, sdt, bien_so } | null, cap_nhat_luc }` CHỈ cho đơn
  của chính khách; trạng thái dùng đúng giá trị pos_giao_chuyen (kế hoạch ghi bảng đổi sang chữ cho App). Không trả lat / lng, phí thật Ahamove, chênh lệch.
- A6 `GET /api/kh/gio-hoat-dong` hoặc cửa cài đặt giao: App biết "giao có mở không", km tối đa, giờ nhận giao, lời "giao thất bại do khách không hoàn tiền" (chữ
  đặt MỘT chỗ ở Cài đặt / hằng số có tên — chủ quán sửa được sau).

### B. Quầy
- B1 Đơn App giao hiện ở màn Giao hàng như đơn quầy (cột "Đang pha", nút Nhận đơn / Gọi tài xế), có nhãn "App". Không đổi hành vi quầy.
- B2 Huỷ: đơn App giao chưa trả → khách huỷ như KH-MUA-1; đã trả → chỉ quầy huỷ theo bước GIAO-1 (hoàn theo luật đã có). Kế hoạch đọc đường huỷ / hoàn và nói
  rõ chỗ nào đơn App giao đi qua (vùng CHƯA rà của CLAUDE.md §8 — đụng thì rà).

### C. Hợp đồng + thư App
- C1 `HOP_DONG_API_KH.md`: cửa A1–A2, trường A4–A6, mã lỗi; bỏ `CHUA_GIAO` khỏi danh sách đang trả (giữ trong nhật ký); tăng PHIEN_BAN (số kế tiếp lúc gộp).
  `cong_cu/thu_HOPDONG_KH.js` xanh.
- C2 `viec/KH-MUA-2/BAO_APPKH.md`: luồng màn App (chọn giao → địa chỉ → phí → trả → theo dõi), các lỗi và lời gợi ý, điều App phải hiện trước khi đặt (không
  hoàn khi giao thất bại do khách).

### D. Kiểm
- D1 `cong_cu/thu_KHMUA2.js` (giả lập máy chủ thật + Ahamove giả như thu_GIAO*.js): ĐỎ trên d4f446a9. Bắt buộc: khách A dùng ma_bao_phi của khách B → chặn;
  App gửi phí 0 / phí thấp → máy chủ vẫn lấy phí báo; báo phí dùng hai lần (hai đơn cùng lúc) → một đơn; báo phí hết hạn; km vượt; đơn giao chưa thu đủ không gọi
  xe được (luật cũ); /don/:ma của khách khác → 404 / 403; khối giao không lộ lat / lng / phí thật.
- D2 K5 phải KHÔNG bị chặn: đơn App nhận tại quán (KH-MUA-1) · đơn quầy có giao (GIAO-1) · đơn nạp / thẻ (không giao) · voucher ship (VOUCHER-2) · App cũ chưa
  cập nhật gửi `tai_quan`.
- D3 Đột biến: bỏ kiểm chủ báo phí · lấy phí từ thân App · bỏ giành báo phí trong giao dịch · lộ lat / lng · bỏ trần lượt báo phí. Có đối chứng.
- D4 `/soat-bao-mat`, `/ra-soat`, `npm test`, `--day-du`, `node tu_chay/cong.js chay` ĐẠT. 3 thao tác thử tay (quầy thấy đơn App giao; Ahamove bản thử — chỉ
  khi chủ quán cho, theo LUAT_THU_AHAMOVE).

## Phạm vi
- viec/KH-MUA-2/**
- server/routes/kh/giao.js
- server/routes/kh/index.js
- server/routes/kh/loi.js
- server/utils/donApp.js
- server/utils/giaoHang.js
- server/utils/giuCho.js
- server/routes/orders.js
- server/routes/giao-hang.js
- server/nang_cap/*_giao_app.js
- client/src/pages/GiaoHang/**
- client/dist/**
- HOP_DONG_API_KH.md
- cong_cu/thu_KHMUA2.js
- cong_cu/thu_HOPDONG_KH.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~350 dòng code + ~450 dòng thử. **Phương án đơn giản nhất đã xét:** App gọi ĐÚNG hàm quầy (goiY, taoBaoPhi, docBaoPhiDon, ghiChuyenDon) qua một file
route mỏng; orders.js chỉ sửa nếu đường phiên chưa đủ cho giao (kế hoạch chứng minh bằng ca thử trước khi sửa). Không làm sổ nhiều địa chỉ (sau khai trương).

## Đổi cấu trúc DB
có thể — gắn báo phí với khách (cột người / khách trên pos_giao_bao_phi nếu chưa đủ); bước nâng cấp chỉ THÊM. Kế hoạch nói rõ.

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG sửa server/middleware/khachAuth.js, server/utils/pinKhach.js, server/utils/maKhach.js (MATKHAU-1 đang sửa).
- KHÔNG gọi Ahamove thật trong bài thử; KHÔNG đổi luật GIAO-4 (phí 0đ chặn).
- KHÔNG đổi hành vi quầy (GIAO-1) ngoài nhãn "App" ở màn Giao hàng.
