# BH-3 — Màn món hiện giá từng hạng thẻ

<!-- Chat POS bàn 51 soạn 16.12.2026 17:55. Việc GIAO DIỆN (chỉ hiển thị, không đổi cách tính) → chạy thẳng tới hết. Model: **Sonnet**.
     Đọc trước: server/utils/giaHang.js (giaCacHang — MỘT hàm tính giá hạng, App KH dùng qua /api/kh/menu gia_hang), trang món ở Kho (client/src/pages/Kho/ — form món,
     ô giá, cỡ ly), màn Bán hàng (thẻ món), Layout.jsx (huy hiệu đã có). -->

## Nghiệm thu
1. **Trang món (Kho › Món & công thức, form sửa món):** dưới ô giá hiện dòng chỉ đọc "Giá theo hạng: Vàng 33.250đ · Kim Cương 31.500đ" (mỗi cỡ ly một dòng nếu món có cỡ),
   tính bằng ĐÚNG hàm máy chủ `giaCacHang` (qua route có sẵn hoặc trả kèm dữ liệu món) — KHÔNG chép công thức ở client. Sửa giá → bấm lưu xong dòng cập nhật.
2. **Màn Bán hàng:** khi đã chọn khách có hạng, thẻ món hiện giá hạng của khách (gạch giá gốc) — nếu đã có thì chỉ kiểm lại đúng mọi cỡ ly + đợt giảm (luật B, GIAM-DOT-1).
3. Hạng ẩn / hạng chủ quán đã xoá không hiện. Món nhóm đặc biệt theo tiLeHangMon như hiện nay.
4. Không đổi cách tính tiền, không đổi /api/kh.

## Ca thử
Giá hiện = giaCacHang cho bộ số tay (35.000 Vàng 5% = 33.250; 45.000 KC 10% = 40.500; món 2 cỡ; món có đợt giảm). Đột biến: chép công thức ở client / bỏ dòng → BẮT.

## Phạm vi
- viec/BH-3/**
- server/routes/**
- server/utils/giaHang.js
- client/src/pages/Kho/**
- client/src/pages/BanHang/**
- client/src/components/**
- client/src/utils/api.js
- client/dist/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
Nhỏ (~250 dòng).

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không sửa `ban_mau_pos/` (màn Bán hàng chỉ kiểm, cần đổi bố cục thì ghi Phát hiện).
