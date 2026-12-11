/**
 * THONG-BAO-KM-1 — `mo` (chỗ App mở khi khách chạm tin) = danh sách MỘT chỗ (luật cấu trúc 4; hợp đồng ghi: App gặp `mo` lạ → mở Trang chủ).
 *   trang_chu · menu · vi · uu_dai · gio_vang · mon:<mã món đang có trên menu App> · ct:<mã chương trình đang chạy>
 *   ma:<MÃ săn sale đang hiện trên App> (maSanSale.js — cùng vị từ với GET /api/kh/ma-san-sale)
 *   don:<mã đơn> chỉ máy chủ tự dựng cho tin đơn trong hộp tin — tin soạn tay KHÔNG dùng.
 * kiemMo kiểm lúc soạn VÀ lại lúc tới giờ gửi (món ngừng bán / chương trình hết giữa chừng → không gửi).
 */
const H = require('./hangSo');
const tinh = require('./tinh');

const CO_DINH = ['trang_chu', 'menu', 'vi', 'uu_dai', 'gio_vang'];
const MAU_MA = new RegExp(`^[A-Za-z0-9_-]{1,${H.MA_MO_TOI_DA}}$`);

/** Mã món khách THẤY trên App (cùng menuApp + cùng vị từ hienTrenApp với /api/kh/menu). */
async function coMon(ma) {
  const { menuApp } = require('../routes/products');
  const { hienTrenApp } = require('../routes/kh');
  return (await menuApp()).some((p) => p.unique_id === ma && hienTrenApp(p));
}
/** Chương trình đang chạy (cùng hàm dsCongKhai với /api/kh/chuong-trinh) → ngày kết thúc | undefined khi không chạy. */
async function ctDangChay(csdl, ma) {
  const ct = require('../routes/chuong-trinh');
  if (!(await ct.dsCongKhai()).some((c) => c.ma === ma)) return undefined;
  return (await csdl.queryOne('SELECT ket_thuc FROM pos_chuong_trinh WHERE ma = ?', [ma]))?.ket_thuc || null;
}
/** Giờ vàng hôm nay (cùng readFlashState với /api/kh/gio-vang) → giờ kết thúc hôm nay | null. */
async function ketThucGioVang(csdl, luc) {
  const { readFlashState } = require('../utils/flashState');
  const f = await readFlashState(csdl.query, () => luc);
  if (!f.enabled || !/^\d\d:\d\d$/.test(f.end || '')) return null;
  const kt = `${luc.slice(0, 10)}T${f.end}:00`;   // luc = giờ tính hạn (giờ gửi); kết thúc đã qua trong ngày (hẹn sau giờ vàng hôm nay, giờ vàng qua nửa đêm) → hôm sau
  return kt > luc ? kt : tinh.congNgay(kt, 1);
}

/** → { het_han: <hạn mặc định | null> } nếu `mo` hợp lệ; null nếu không. */
async function kiemMo(csdl, mo, luc) {
  if (typeof mo !== 'string') return null;
  if (CO_DINH.includes(mo)) return { het_han: mo === 'gio_vang' ? await ketThucGioVang(csdl, luc) : null };
  const [loai, ma, thua] = mo.split(':');
  if (thua !== undefined || !MAU_MA.test(ma || '')) return null;
  if (loai === 'mon') return (await coMon(ma)) ? { het_han: null } : null;
  if (loai === 'ct') {
    const kt = await ctDangChay(csdl, ma);
    if (kt === undefined) return null;
    return { het_han: kt ? `${kt}T23:59:59` : null };
  }
  if (loai === 'ma') {   // hạn mặc định = cuối ngày hết hạn của mã; mã hết lượt / tắt / thôi hiện giữa chừng → lúc gửi lo_gio cho_mo_khong_con
    const [m] = await require('./maSanSale').dsMa(csdl, { ma, ngay: luc.slice(0, 10) });
    return m ? { het_han: m.het_han ? `${m.het_han}T23:59:59` : null } : null;
  }
  return null;
}

module.exports = { kiemMo, CO_DINH, MAU_MA };
