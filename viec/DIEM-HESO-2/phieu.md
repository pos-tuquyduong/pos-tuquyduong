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
