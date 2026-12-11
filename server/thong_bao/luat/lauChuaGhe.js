/**
 * Luật gợi ý "Mời quay lại" (THONG-BAO-KM-2 bước 3): có khách lâu chưa ghé (nhóm lau_chua_ghe, số ngày mặc định của hangSo) → tin soạn sẵn từ loại
 * "Mời quay lại" kèm số khách. Đếm bằng CÙNG demNhom của ô Gửi cho (một câu chọn khách cho đếm và lập danh sách).
 */
const H = require('../hangSo');

module.exports = {
  ma: 'lau_chua_ghe', ten: 'Khách lâu chưa ghé', loai: 'goi_y', loaiTin: 'moi_quay_lai',
  async goiY(csdl, luc, loai) {
    const guiCho = `lau_chua_ghe:${H.LAU_CHUA_GHE.mac_dinh}`;
    const d = await require('../duLieu').demNhom(csdl, guiCho, luc);
    if (!d || !d.so_khach) return [];
    return [{ so_khach: d.so_khach, tin: { loai: loai.ma, tieu_de: loai.tieu_de_mau, noi_dung: loai.noi_dung_mau, mo: loai.mo_mac_dinh, gui_cho: guiCho } }];
  },
};
