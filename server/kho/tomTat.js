/**
 * KHO-GON-3 — màn Kho: bên phải mỗi mục nói tình trạng. CHỈ ĐỌC; mỗi con số gọi đúng hàm của màn đó (không tính lại ở đây).
 * Trả { <mã mục ở client/src/pages/Kho/mucKho.js>: chữ | { chu, xau: true } }. Phần nào đọc hỏng thì thiếu phần đó (ghi log), màn Kho vẫn dùng được.
 * Số phiếu chờ duyệt do màn tự đếm (vòng hỏi 30 giây có sẵn). Phần của nhân viên không có số tiền nào.
 */
const { gopPhan, dem } = require('../utils/tomTatCaiDat');
const duLieu = require('./duLieu');
const phaChe = require('./phaChe');
const nhapHang = require('./nhapHang');
const haoHut = require('./haoHut');
const viec = require('./viec');
const banHang = require('./banHang');
const tinh = require('./tinh');

const KHOA_KHO_GIAY = ['px', 'dh', 'pn', 'ps'].map((l) => `in_phieu_${l}_kho`);
const soDem = async (csdl, cau, ts = []) => Number((await csdl.queryOne(cau, ts)).n);
const gioChot = (luc) => luc.slice(11, 16);

/** Ai vào được màn Kho cũng nhận. */
const CHUNG = [
  async (csdl, luc) => {
    const chot = Object.fromEntries((await csdl.query("SELECT che_do, MAX(luc) AS luc FROM kho_chot WHERE ngay = ? AND che_do IN ('bangiao', 'kiemke') GROUP BY che_do", [luc.slice(0, 10)]))
      .map((c) => [c.che_do, c.luc]));
    return { bg: chot.bangiao ? `Đã nhận ${gioChot(chot.bangiao)}` : { chu: 'Chưa nhận', xau: true }, kk: chot.kiemke ? `Đã chốt ${gioChot(chot.kiemke)}` : 'Chưa chốt' };
  },
  async (csdl, luc) => {
    const can = (await phaChe.docPhaChe(csdl, luc.slice(0, 10), luc)).mon.filter((m) => m.can_lam > 0).length;
    return { pc: can ? { chu: `${can} món cần làm`, xau: true } : 'Đã đủ' };
  },
  async (csdl) => ({ nh: dem((await nhapHang.donMo(csdl)).length, 'đơn đang về', '') }),
  async (csdl, luc) => {
    const ton = await duLieu.docTon(csdl, luc), dung = ton.nguyen_lieu.filter((n) => n.dang_dung), het = dung.filter((n) => n.duoi_toi_thieu || n.am).length;
    return { ton: het ? { chu: `${het} thứ sắp hết`, xau: true } : dem(dung.length, 'thứ', 'Chưa có'), tp: dem(ton.thanh_pham.filter((m) => m.ton > tinh.SAI_SO).length, 'món đang có', 'Hết') };
  },
];
/** Chủ quán / quản lý. */
const QUAN_LY = [
  async (csdl, luc) => {
    const b = await haoHut.docBang(csdl, haoHut.khoangNgay({ so_ngay: 7 }, luc.slice(0, 10)));   // cùng khoảng với nút "7 ngày" của màn Hao hụt
    return { haohut: b.nguyen_lieu.length ? `7 ngày: ${b.tong_tien.toLocaleString('vi-VN')}đ` : 'Chưa kiểm kê' };
  },
  async (csdl) => ({ sp: dem(await soDem(csdl, 'SELECT COUNT(*) AS n FROM pos_products WHERE is_active = 1 AND COALESCE(da_xoa, 0) = 0 AND COALESCE(la_topping, 0) = 0'), 'món đang bán', 'Chưa có'),
    dm: dem((await duLieu.docDinhMuc(csdl)).mon.filter((m) => m.dinh_muc.some((d) => d.so_luong > 0)).length, 'món đã đặt', 'Chưa đặt'),
    ncc: dem(await soDem(csdl, 'SELECT COUNT(*) AS n FROM kho_nha_cung_cap WHERE dang_dung = 1'), 'nơi', 'Chưa có'),
    khn: dem(await soDem(csdl, 'SELECT COUNT(*) AS n FROM kho_nguyen_lieu WHERE dang_dung = 1 AND kiem_hang_ngay = 1'), 'thứ', 'Chưa chọn') }),
  async (csdl) => ({ vcd: `${(await viec.dsMau(csdl)).length} việc · ${(await viec.docCaiDat(csdl)).so_ca} ca` }),
  async (csdl) => ({ hhcp: `${String((await haoHut.docCaiDat(csdl)).mac_dinh_ap).replace('.', ',')}%` }),
  async (csdl) => {   // khổ giấy của bốn loại phiếu (chưa cài = A5 — client/src/utils/inPhieu.js)
    const cai = new Map((await csdl.query(`SELECT key, value FROM pos_settings WHERE key IN (${KHOA_KHO_GIAY.map(() => '?').join(', ')})`, KHOA_KHO_GIAY)).map((r) => [r.key, r.value]));
    return { inphieu: [...new Set(KHOA_KHO_GIAY.map((k) => (cai.get(k) === 'a4' ? 'A4' : 'A5')))].join(' · ') };
  },
  async (csdl) => ({ bkk: (await banHang.dangBanKhongKiem(csdl)) ? { chu: 'Đang bật', xau: true } : 'Đang tắt' }),
];

const tomTat = (csdl, { quanLy, luc }) => gopPhan([...CHUNG, ...(quanLy ? QUAN_LY : [])].map((f) => () => f(csdl, luc)), 'Tóm tắt Kho');

module.exports = { tomTat };
