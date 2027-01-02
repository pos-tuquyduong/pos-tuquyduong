# Soát độc lập lần 1 (bản a384fdc4f, 02.01.2027): KHÔNG ĐẠT · bảo mật ĐẠT
Không có lỗi NẶNG, 6 VỪA, 10 NHẸ. Số đúng: bộ tính riêng 300 vòng, 1.200 kết quả, 0 lệch. Đồ nghề của người soát: `do_nghe/soat/`.

## VỪA (phải sửa)
- V1 `khuyenMai.js` lanGioVang: đổi giờ rồi đổi lại (ngoài giờ vàng) tách một lần chạy thành hai → lần sau so Giờ vàng với Giờ vàng, "Gần như không đổi". Cùng gốc: tối tắt sáng bật 20 ngày ra toàn lần 0–1 ngày; nghỉ đúng 1 ngày cũng sai. Sửa: bỏ đoạn không có ngày trọn, nối hai đoạn cùng khung khi giữa chúng không mất ngày trọn nào; kỳ "trước" có Giờ vàng cùng khung → `cho`.
- V2 ketLuan / chuKhuyenMai: "khách chỉ dời từ giờ khác sang" nói cả khi ly ngoài khung không giảm (giờ khác giữ 30 ly, khung vàng 20 → 24, nửa giá). Sửa: chỉ nói "dời" khi ly ngoài phần khuyến mãi (`ly_ngay − ly`) giảm; còn lại thêm lý do "bán thêm nhưng giảm nhiều quá" + ghi hợp đồng. Đợt giảm giá chung nhánh.
- V3 "Có hiệu quả" dù phần tăng từ giờ khác (khung 10 → 10,3 ly, sáng 20 → 40 ly). Sửa: ngưỡng đáng kể cho mức tăng ly, so với mức tăng ngoài khuyến mãi.
- V4 Giờ vàng bật mà `da_giam = 0` (không chọn món nào) vẫn khen. Sửa: "Chưa giảm cho khách đồng nào", không kết luận.
- V5 chương trình / voucher không trừ tiền đã hoàn (2 đơn 20.000, một đơn hoàn hết → ghi khách trả 40.000, đúng là 20.000). Sửa: trừ tổng `pos_hoan_tien` của đơn; chốt đơn hoàn hết có đếm không (đề xuất: không đếm).
- V6 cửa Linh Mai `/khuyen-mai` 267 câu nối đuôi, trễ 200 ms → 50 giây (màn POS 21 câu, 3,2 giây). Sửa: `baoCaoBan.js` chạy song song có giới hạn 4–6, chung danh sách cho hai hộ, hoặc đọc ly + tiền một lần cho cả khoảng.

## NHẸ
1. Đợt đã xong vẫn bảo "Đủ 7 ngày máy mới so". 2. Ngày đầu khi không có nhật ký tính cả đơn thử / huỷ (cần `DT_O`). 3. `LIMIT 6` chạy trước khi bỏ đợt đã tắt. 4. Ngày đổi khung bị tính `da_giam` hai lần. 5. Ô chương trình luôn xanh kể cả khách trả 0đ / chưa có đơn. 6. Không có nút "Sửa giờ" khi khoảng ngày chưa bán ly nào. 7. Lần tải đầu để trống, thiếu "Đang tải". 8. Tên buổi nhận ký tự vô hình. 9. Hợp đồng `/ban-gio`: `tien_mon` là giá gốc, chưa trừ cả Giờ vàng lẫn đợt. 10. Khung từ 0 giờ ra "chuẩn bị 8 phần trước 0 giờ".
Bài thử: E1 ném lỗi ngoài hàm bọc nên gốc chạy 38 / 45 ca. Đột biến còn sống, cần ca: gói tính khi khách lấy; ly qua đêm, topping; tiền giảm của đơn huỷ; lọc hộ ở danh sách chương trình / voucher; gợi ý theo khung mới; khách mới tính cả quán / cả đơn huỷ; hộ đã tắt ở Linh Mai; nút Lưu gửi null, thẻ không gắn vào màn, quản lý thấy nút sửa, ô luôn xanh.
Chưa kiểm: trễ thật Render → Turso, hạn chờ của Linh Mai; đơn App đặt trong giờ vàng mà chốt sau giờ (tiền giảm có tính, ly có thể ngoài khung); khôi phục sao lưu thật.

## Bộ kiểm đầy đủ (bản 575a91280): 300 PASS · 1 FAIL
T1o ở `thu_NHATKYCAIDAT1.js`: cửa `PUT /reports/khung-gio` chưa xếp vào bảng cửa → đã thêm một dòng, chưa chạy lại đầy đủ.
