/**
 * DONVI-1c — tab Thuế: doanh thu tính thuế từng tháng của hộ ĐANG bán + sổ doanh thu Excel. CHỈ ĐỌC, không công thức tiền mới:
 * - bán và hoàn theo tháng / ngày = doanhThuKy (cùng hàm với Báo cáo › Doanh thu) — đơn ở ngày bán, khoản hoàn trừ ở ngày hoàn;
 * - tiền nhận trước (nạp ví, gift card) = tienNap của Sổ sách — ghi riêng, chưa phải doanh thu;
 * - tiền bán gói trả trước nằm trong doanh thu ngày bán như Báo cáo; tách ra một cột để kế toán thấy.
 * Doanh thu hai hộ KHÔNG bù trừ, không cộng vào nhau (phiếu DONVI-1b).
 */
const { getToday } = require('../utils/helpers');
const { doanhThuKy } = require('../utils/doanhThuNgay');
const { tienNap, tinhKy, soSach } = require('../utils/doiSoat');
const { xemTheoHo } = require('./loc');
const { dsHo, tenHo } = require('./duLieu');

// Ngưỡng doanh thu năm và chỗ dẫn: theo phiếu DONVI-1b. Đổi luật thì sửa ở ĐÂY. Màn luôn ghi "chủ quán xác nhận với kế toán" — máy không tự khẳng định luật thuế.
const NGUONG_DOANH_THU_NAM = 1_000_000_000;
const NHAC_TU_PHAN_TRAM = 80;
const CAN_CU_NGUONG = 'NĐ 141/2026';
const NAM_DAU = 2020;

const COT = ['tien_mat', 'chuyen_khoan', 'tru_tai_khoan', 'san', 'con_no', 'tong_ban', 'hoan_tra', 'doanh_thu'];
const so = (v) => Number(v || 0);

/** Một dòng của doanhThuKy → các cột thuế. Tiền mặt trừ phần tròn tiền và tiền khách để lại (không phải doanh thu) → năm cách trả cộng lại = tổng bán. */
const dongThue = (r = {}) => ({ tien_mat: so(r.cash) - so(r.lam_tron) - so(r.tien_thoi), chuyen_khoan: so(r.transfer), tru_tai_khoan: so(r.balance), san: so(r.san), con_no: so(r.debt),
  tong_ban: so(r.revenue), hoan_tra: so(r.hoan_tra), doanh_thu: so(r.revenue) - so(r.hoan_tra) });
const congDong = (ds, cot = COT) => Object.fromEntries(cot.map((c) => [c, ds.reduce((t, d) => t + d[c], 0)]));

/** Hộ ghi trên tab / tệp: { id, ten, ma_so_thue } — quán một hộ = hộ 1. */
async function thongTinHo(q, ho) {
  const ds = await dsHo(q), id = ho ? ho.id : 1;
  return { id, ten: tenHo(ds, id), ma_so_thue: String(ds.find((h) => h.id === id)?.ma_so_thue || '') };
}

/** Mức so ngưỡng: 'binh_thuong' | 'sap_toi' (từ 80 %) | 'vuot' (QUÁ ngưỡng) + phần trăm một số lẻ, cắt xuống (79,99 % không hiện thành 80 %). */
function mucNguong(luyKe) {
  const n = Math.max(0, luyKe);
  return { phan_tram: Math.floor((n * 1000) / NGUONG_DOANH_THU_NAM) / 10,
    muc: n > NGUONG_DOANH_THU_NAM ? 'vuot' : n * 100 >= NGUONG_DOANH_THU_NAM * NHAC_TU_PHAN_TRAM ? 'sap_toi' : 'binh_thuong' };
}

const loi = (code, error) => Object.assign(new Error(error), { status: 400, code });

async function thueNam(q, namGo) {
  const nay = getToday(), nam = namGo === undefined ? Number(nay.slice(0, 4)) : /^\d{4}$/.test(String(namGo)) ? Number(namGo) : NaN;
  if (!(nam >= NAM_DAU && nam <= Number(nay.slice(0, 4)))) throw loi('NAM_SAI', 'Năm không hợp lệ hoặc ở tương lai');
  const { ho, doc } = await xemTheoHo(q), tu = `${nam}-01-01`, den = `${nam}-12-31`, dang = '%Y-%m';
  const { donMuaGoi } = require('../chimai/duLieu');   // lười: cửa Chi Mai nạp cả kho hàng
  const [ban, nap, goi, sach] = [await doanhThuKy(doc, { tu, den, dang }), await tienNap(doc, tu, den, dang), await donMuaGoi({ query: doc }, 'DATE(created_at) BETWEEN ? AND ?', [tu, den]), await soSach(nay, nay)];
  const thang = Array.from({ length: 12 }, (_, i) => {
    const t = `${nam}-${String(i + 1).padStart(2, '0')}`, n = nap.find((x) => x.ky === t);
    return { thang: t, ...dongThue(ban.sales.find((r) => r.period === t)), trong_do_goi: goi.filter((g) => g.ngay.startsWith(t)).reduce((s, g) => s + g.goi.reduce((x, d) => x + d.da_tra, 0), 0),
      nhan_truoc: { nap: n?.nap ?? 0, gift: n?.gift ?? 0 } };
  });
  const tong = { ...congDong(thang, [...COT, 'trong_do_goi']), nhan_truoc: congDong(thang.map((t) => t.nhan_truoc), ['nap', 'gift']) };
  return { nam, ho: await thongTinHo(q, ho), nguong: NGUONG_DOANH_THU_NAM, nhac_tu: NHAC_TU_PHAN_TRAM, can_cu: CAN_CU_NGUONG, ...mucNguong(tong.doanh_thu), thang, tong, giu_ho_ca_quan: sach.giu_ho.tong };
}

const TIEU_DE = ['Ngày', 'Tiền mặt', 'Chuyển khoản', 'Trừ tài khoản khách', 'Sàn thu hộ', 'Còn nợ', 'Tổng bán', 'Hoàn trả', 'Doanh thu tính thuế'];

/** Sổ doanh thu một tháng: mỗi ngày một dòng (tháng đang chạy: tới hôm nay) + dòng tổng. → { buffer, filename } */
async function soDoanhThu(q, thang) {
  const nay = getToday();
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(String(thang ?? '')) || thang > nay.slice(0, 7) || Number(thang.slice(0, 4)) < NAM_DAU) throw loi('THANG_SAI', 'Chọn tháng dạng YYYY-MM, không ở tương lai');
  const { ho, doc } = await xemTheoHo(q), ky = tinhKy('thang', `${thang}-01`), hoTen = await thongTinHo(q, ho);
  const { sales } = await doanhThuKy(doc, { tu: ky.tu, den: ky.den, dang: '%Y-%m-%d' });
  const ngay = Array.from({ length: Number((nay < ky.den ? nay : ky.den).slice(8)) }, (_, i) => {
    const d = `${thang}-${String(i + 1).padStart(2, '0')}`;
    return { d, ...dongThue(sales.find((r) => r.period === d)) };
  });
  const tong = congDong(ngay), XLSX = require('xlsx');
  const ws = XLSX.utils.aoa_to_sheet([['SỔ DOANH THU BÁN HÀNG'], [`Hộ kinh doanh: ${hoTen.ten}`], [`Mã số thuế: ${hoTen.ma_so_thue}`], [`Tháng: ${thang.slice(5)}/${thang.slice(0, 4)}`], [],
    TIEU_DE, ...ngay.map((x) => [`${x.d.slice(8)}/${x.d.slice(5, 7)}/${x.d.slice(0, 4)}`, ...COT.map((c) => x[c])]), ['Tổng', ...COT.map((c) => tong[c])]]);
  ws['!cols'] = TIEU_DE.map((t) => ({ wch: Math.max(14, t.length + 2) }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'So doanh thu');
  return { buffer: XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }), filename: `so-doanh-thu-ho${hoTen.id}-${thang}.xlsx` };
}

module.exports = { NGUONG_DOANH_THU_NAM, NHAC_TU_PHAN_TRAM, mucNguong, thueNam, soDoanhThu };
