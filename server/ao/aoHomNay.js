/**
 * AO-MANKHACH-1 — áo màn khách mặc hôm nay (chủ quán 28.12: đổi áo ở MỘT chỗ — bảng "Áo App" trong cài đặt App khách — thì App và màn khách ở quầy cùng thay).
 * - Nguồn duy nhất: bản nội dung App ĐANG CHẠY (server/nd). Đăng, hẹn giờ, quay lại bản cũ, tắt áo ở đó → màn khách theo ở lần hỏi kế (mỗi phút). POS không có chỗ chọn áo.
 * - "Hôm nay mặc gì" do CHÍNH hàm App đang dùng trả lời (aoApp.gen.js, sinh bằng cong_cu/chep_ao_app.js): ngày, mẫu hình, công tắc, giá trị sai về mặc định — không viết lại ở đây.
 *   Tệp này chỉ thêm ba thứ App không cần: hình riêng của màn khách, dòng nhỏ dưới lời chúc, địa chỉ đầy đủ của ảnh.
 * - Lỗi gì cũng trả null (không áo): màn khách chạy như ngày thường.
 */
const { theoKho } = require('../ban_that/nguCanh');
const { getNow } = require('../utils/helpers');
const nd = require('../nd/duLieu');

const GOC_ANH = 'https://tuquyduong.com';   // ảnh có sẵn của App; ảnh chủ quán tải lên nằm ở kho ảnh của máy chủ này (/api/nd/anh/…)
const LA_ANH_KHO = /^\/api\/nd\/anh\/[0-9a-f]{64}$/, LA_ANH_APP = /^\/anh\/[\w/-]+\.(webp|png|jpe?g|svg)$/;
const CHUYEN_DONG = ['roi', 'bay', 'luon', 'luot', 'lap', 'tuyet', 'khoi'], BANG_RON = ['do', 'vang'];
const diaChi = (u) => (LA_ANH_KHO.test(u || '') ? u : LA_ANH_APP.test(u || '') ? GOC_ANH + u : '');

/** Hình màn khách + dòng nhỏ của áo `h`: ở cùng bộ hình App đang dùng (mẫu gốc, mẫu chủ quán thêm, hoặc dòng áo tự làm). */
function phanRieng(A, h) {
  if (h.dip === 'tet') return { khach: '', nho: '' };
  if (h.dip === 'them') { const x = A.ndDs('dip.ds').find((d) => d.anhMo === h.ao.mo && d.ten === h.ao.nhan) || {}; return { khach: x.anhKhach, nho: x.nho }; }
  const goc = h.dau('anhMo').replace(/\.anhMo$/, ''), hoGuom = goc === 'dip.duongLich';
  const them = hoGuom || A.ndAnh(`${goc}.anhMo`) === h.ao.mo ? null : A.ndDs(`${goc}.mauThem`).find((m) => m.anhMo === h.ao.mo);
  return { khach: them ? them.anhKhach : A.ndAnh(`${goc}.anhKhach`), nho: hoGuom ? h.ao.chao.split(' — ')[1] : A.nd(`${goc}.nho`) };   // Hồ Gươm không có ô dòng nhỏ: lấy phần sau dấu "—" của câu chào
}

/** Áo lúc `now` theo bộ giá trị App đang chạy → dữ liệu màn khách vẽ, hoặc null. `trang_chao` false = chủ quán tắt "màn mở" của áo Tết: chỉ còn hình góc. */
function aoTheo(giaTri, now) {
  const A = require('./aoApp.gen.js');
  A.datBanNoiDung({ so_ban: 1, gia_tri: giaTri }); A.datGio(now);   // đặt rồi đọc liền, không chờ gì ở giữa: hai lời gọi chồng nhau không lẫn bản
  const h = A.dipHienTai();
  if (!h.dip) return null;
  const { ao } = h, { khach, nho } = phanRieng(A, h), cd = ao.cd || 'roi';
  return { ma: h.dau('chuc').split('.')[1], trang_chao: A.tetCo('manMo'), chuc: ao.chuc || '', nho: nho || '', mau: ao.mau, toi: !ao.nenSang, giua: !!ao.giua || !ao.cd, cd: A.tetCo('roi') && CHUYEN_DONG.includes(cd) ? cd : '',
    bang_ron: BANG_RON.includes(ao.bangRon) ? { kieu: ao.bangRon, anh: `${GOC_ANH}/anh/dip/bang_ron_${ao.bangRon}.webp`, duoi: A.nd('brand.slogan') } : null,
    anh_nen: diaChi(khach) || diaChi(ao.ngang), anh_doc: diaChi(ao.mo), anh_goc: A.tetCo('goc') ? diaChi(ao.goc) : '', anh_roi: diaChi(ao.canh), logo: diaChi(A.ndAnh('splash.logo')), chu: diaChi(A.ndAnh('splash.chu')) };
}

const nhoAo = theoKho(() => ({ so_ban: null, gia_tri: {} }));   // theo kho (BAN-THAT-1) — bản nội dung nặng, chỉ đọc lại khi số bản đổi
async function aoHomNay(now = getNow()) {
  try {
    const so = await nd.soBanDangChay();
    const nho = nhoAo();
    if (nho.so_ban !== so) { const b = await nd.banDangChay(); Object.assign(nho, { so_ban: b.so_ban, gia_tri: b.gia_tri || {} }); }
    return aoTheo(nho.gia_tri, now);
  } catch (e) {
    console.error('Màn khách: không đọc được áo —', e && e.message);
    return null;
  }
}

module.exports = { aoHomNay, aoTheo };
