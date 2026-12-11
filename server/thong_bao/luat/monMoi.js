/**
 * Luật gợi ý "Món mới" (THONG-BAO-KM-2 bước 3): món App đang thấy, mang nhãn "Mới" (cùng nhuCau.choApp().laMoi với /api/kh/menu), mà chưa có tin nào
 * mở món đó ĐÃ bắt đầu gửi (tin huỷ / tin hẹn chưa gửi không tính "đã báo") → tin soạn sẵn từ loại "Món mới", gửi Tất cả khách, mở đúng món.
 */
const nhuCau = require('../../utils/nhuCau');
const tinh = require('../tinh');

module.exports = {
  ma: 'mon_moi', ten: 'Món mới chưa báo', loai: 'goi_y', loaiTin: 'mon_moi',
  async goiY(csdl, luc, loai) {
    const { menuApp } = require('../../routes/products');
    const { hienTrenApp } = require('../../routes/kh');
    const [mon, nc, daBao] = await Promise.all([menuApp(), nhuCau.choApp(csdl),
      csdl.query("SELECT DISTINCT mo FROM tb_km_tin WHERE mo LIKE 'mon:%' AND trang_thai IN ('dang_gui', 'xong')")]);
    const da = new Set(daBao.map((t) => t.mo));
    return mon.filter((p) => hienTrenApp(p) && nc.laMoi(p.created_at) && !da.has(`mon:${p.unique_id}`)).map((p) => ({
      tin: { loai: loai.ma, tieu_de: tinh.dienThe(loai.tieu_de_mau, { ten_mon: p.name }), noi_dung: tinh.dienThe(loai.noi_dung_mau, { ten_mon: p.name }),
        mo: `mon:${p.unique_id}`, gui_cho: 'tat_ca' },
    }));
  },
};
