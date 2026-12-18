# DIEM-HESO-2 — Hệ số điểm theo món (×1 tới ×5), có ô cài đặt + App thấy hệ số và điểm dự kiến

<!-- Chat POS bàn 51 soạn 18.12.2026 14:40. Luật: QUYET_DINH_CHU_QUAN.md 13.12 15:30 (×1 tới ×5 từng món, có ô cài đặt để chỉnh), 16.12 19:40 (tên trường App `he_so_diem`
     ở món + `diem_du_kien` ở xem trước giỏ). Luật điểm hiện có: DIEM-MON-1 (tích điểm theo dòng, món tắt tích điểm không tính), Flash / Giờ vàng không điểm, LAM-TRON-1
     (điểm trên tiền hàng trước làm tròn), LAM-TRON-1b (nhân điểm từ mã bill × hệ số Cài đặt — hai hệ số nhân với nhau hay không: kế hoạch hỏi), HOAN-TIEN-2 (thu điểm
     theo tỉ lệ khi hoàn). Đọc trước: server/utils/diemThat.js (hoặc chỗ tính điểm đơn), orders.js, bat_bien.js I8, routes/kh (`/menu`, xem trước giỏ), trang món ở Kho.
     Việc ĐIỂM → **CHỜ DUYỆT KẾ HOẠCH**. Model: **Opus**. Không bắt buộc trước khai trương. -->

**CHỜ DUYỆT KẾ HOẠCH** — máy đọc code, viết `ke_hoach.md`, push, DỪNG.

## Nghiệm thu
1. Trang món (Kho › Món & công thức) có ô "Hệ số điểm" ×1 / ×2 / ×3 / ×4 / ×5 (mặc định ×1; món cũ ×1). Chỉ chủ quán / quyền sửa món & giá đổi được; ghi nhật ký Cài đặt.
2. Điểm của đơn = Σ điểm từng dòng × hệ số món (theo đúng cách DIEM-MON-1 chia tiền theo dòng); dòng tắt tích điểm vẫn 0; Flash / Giờ vàng giữ luật hiện có; làm tròn điểm MỘT lần ở
   cuối (số nguyên, ca thử có phân số lẻ so với số tính tay — KHUON_LOI bổ sung 11.11).
3. Mọi đường dùng điểm đơn đi cùng hàm: tạo đơn quầy / App, nhận điểm mã bill (cửa cũ + `/nhap-ma-bill`), huỷ / hoàn (thu lại theo tỉ lệ), đối soát, bất biến I8.
4. `/api/kh`: `/menu` món thêm `he_so_diem` (số nguyên 1–5); xem trước giỏ thêm `diem_du_kien` (máy chủ tính, chỉ THÊM, PHIEN_BAN tăng). Thư App KH.
5. Quầy hiện "×2 điểm" nhỏ trên ô món có hệ số > 1 (không đổi bố cục bản mẫu ngoài nhãn nhỏ — kế hoạch nêu nếu cần sửa bản mẫu).

## Ca thử
Đơn 2 món (A ×1 30.000, B ×3 25.000), 1 điểm / 10.000đ → số tay; món tắt tích điểm ×5 → 0; hoàn một phần dòng B → thu lại đúng tỉ lệ; nhập mã bill ×2 trên đơn có món ×3; I8 đạt;
dữ liệu cũ không cột → ×1. Đột biến mỗi vế.

## Phạm vi
- viec/DIEM-HESO-2/**
- server/**
- client/src/pages/Kho/**
- client/src/pages/BanHang/**
- client/src/utils/**
- client/src/components/**
- client/dist/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- cong_cu/gia_lap/**
- cong_cu/gia_lap/bat_bien.js
- cong_cu/thu_gia_lap.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
Vừa (~700 dòng gồm bài thử).

## Đổi cấu trúc DB
có — bước số trống kế tiếp (GIOVANG-1 giữ 096 → dùng 097).

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không tính điểm theo số màn hình / App gửi. Không xoá / đổi tên trường /api/kh đang dùng.


## Chat duyệt kế hoạch e00c35d7 (18.12.2026 15:05, chat POS bàn 51 — luật chủ quán 13.12 15:30 · 16.12 19:40 · 17.12) — LUẬT

Duyệt Phần 1 A (nhân hệ số vào `tien_hang_diem` lúc bán — một nguồn), Phần 2 A (hệ số dòng ghi vào `pos_order_items.tich_diem` 0 / 1–5, NULL = ×1), Phần 3 A
(`diem_du_kien` trong `taoDon` chiTinh + tinhThu), bước **097**, ca H1–H7 · D1–D8 · M1–M11 · A1–A4 · O1 + K5 như kế hoạch. Trả lời:

1. **CÓ nhân nhau** — chủ quán 13.12: "mã bill ×2 vẫn nhân như nay" (M2 = 20, M3 = 10 + 10).
2. **Đồng ý** — hoàn tiền có duyệt thu điểm theo tỉ lệ SỐ TIỀN (luật 17.12); đền bù gắn món thu theo hệ số dòng (M5 / M5b / M6 / M7 / M7b). Hoàn theo món = việc riêng sau.
3. **Đồng ý trả 1** cho món tắt tích điểm (không nới dải hợp đồng); số thật ở `diem_du_kien`.
4. **KHÔNG làm nhãn "×n điểm" ở ô món màn Bán hàng trong việc này** (bản vẽ màn Bán hàng đã chốt — CLAUDE.md §9: đổi thiết kế phải sửa bản mẫu trước + chủ quán duyệt;
   chủ quán 13.12 không yêu cầu nhãn quầy). Bỏ nghiệm thu 5 của phiếu, bỏ sửa `BanHangMoi.jsx`; ghi Phát hiện "nhãn ×n ở quầy — chờ chủ quán muốn thì mở việc + sửa bản mẫu".
   Ô "Hệ số điểm" ở Kho › Món giữ nguyên (màn Kho ngoài bản mẫu).
5. **Đồng ý** — topping tính hệ số của chính topping (D6 = 4), cùng luật TOPPING-1 Q7.
6. **Đồng ý** — `diem_du_kien` chưa gồm nhân mã bill, coi như không trả bằng quà chào mừng; Flash / nạp / gift / tắt → 0. Thư App ghi rõ "dự kiến".

Hợp đồng: `PHIEN_BAN` 62 (GIOVANG-1 cũng xin 62 — việc gộp sau thì chat đánh lại số lúc gộp, máy không phải lo). Thư App KH `viec/DIEM-HESO-2/THU_APPKH.md` như kế hoạch.

Máy chạy tiếp `/lam-viec DIEM-HESO-2 tiep`.
