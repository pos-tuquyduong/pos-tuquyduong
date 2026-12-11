// DON-THU-2 — vị từ thuần của "đơn thử" (không React, không gọi máy chủ): danh sách đơn và chi tiết đơn dùng CHUNG. Máy chủ vẫn kiểm lại.
export const laDonThu = (o) => o?.huy_ly_do_ma === 'don_thu';
/** MỘT vị từ hiện nút "Đánh dấu đơn thử": chủ quán · đơn completed · không phải đơn nạp. */
export const hienNutDonThu = (o, vaiTro, laNap) => vaiTro === 'owner' && o?.status === 'completed' && !laNap;
