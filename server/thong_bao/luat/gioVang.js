/**
 * Luật TỰ ĐỘNG "Tự báo khi Giờ vàng bắt đầu" (B10, phương án A — THONG-BAO-KM-2 bước 3): Giờ vàng đang chạy (CÙNG docGioVang với /api/kh/gio-vang)
 * → một tin mỗi lần Giờ vàng mở (khoá `gio_vang:<giờ mở>`), mở `gio_vang`, hạn = giờ đóng. Chữ = mẫu chủ quán sửa (tb_km_luat), thẻ {phan_tram} {ket_thuc}.
 * GIOVANG-1 Q1 (chủ quán 18.12): {phan_tram} = % CAO NHẤT trong các món (mỗi món một mức); mẫu chữ của chủ quán giữ nguyên.
 * Tin đi đúng đường gửi của tin hẹn (gui.js) — tính trần ngày; giờ yên lặng → chỉ vào hộp tin, không dời.
 */
const { tomTatPt } = require('../../utils/flashState');

module.exports = {
  ma: 'gio_vang', ten: 'Tự báo khi Giờ vàng bắt đầu', loai: 'tu_dong', loaiTin: 'gio_vang',
  // thẻ của mẫu + giá trị DÀI nhất có thể — phép kiểm độ dài chữ mẫu lúc chủ quán sửa (duLieu.suaLuat)
  theMau: { phan_tram: '100', ket_thuc: '23:59' },
  async tinCanGui(csdl, luc) {
    const { f, bat, khung } = await require('../../routes/kh').docGioVang(() => luc);
    if (!bat || !f.is_flash_now) return null;
    return { khoa: `gio_vang:${khung.mo}`, the: { phan_tram: String(tomTatPt(f).cao_nhat), ket_thuc: khung.dong.slice(11, 16) }, mo: 'gio_vang', gui_cho: 'tat_ca', het_han: khung.dong };
  },
};
