/**
 * CAI-DAT-GON-1 — trang Cài đặt: bên phải mỗi mục nói đang đặt thế nào. MỘT câu đọc cho các phép đếm; phần có luật riêng thì gọi đúng hàm của phần đó.
 * Trả { <tên mục ở client/src/pages/QuanLy/menu.js, trường tt>: chữ | { chu, xau: true } }. Phần nào đọc hỏng thì thiếu phần đó (ghi log), trang vẫn dùng được.
 * Không trả khoá, PIN, số tài khoản, tên hộ kinh doanh (mục kín của chủ quán).
 */
const { query, queryOne } = require('../database');
const { getNow } = require('./helpers');
const { trangThai: trangThaiDot } = require('./dotGiam');
const gioHd = require('./gioHoatDong');
const danhGia = require('./danhGia');
const giaoHang = require('./giaoHang');
const khoaSaoLuu = require('./khoaSaoLuuPos');
const { coPinChuQuan } = require('./pinChuQuan');
const { docTram, tramSong } = require('./hangDoiIn');
const { phienNay } = require('../ban_that/phien');
const { voiThat } = require('../ban_that/nguCanh');
const { SQL_DANG_CHAY } = require('./chuongTrinh');
const { tienMoiDiem } = require('./diemThat');

const HIEN_TOI_DA = 2;   // tên hiện thẳng; nhiều hơn thì "+n"
const noi = (ds) => (ds.length > HIEN_TOI_DA ? `${ds.slice(0, HIEN_TOI_DA).join(' · ')} +${ds.length - HIEN_TOI_DA}` : ds.join(' · '));
const dem = (n, mau, khong) => (Number(n) > 0 ? `${Number(n)} ${mau}` : khong);
const gio = (s) => String(s || '').slice(11, 16).replace(/^0/, '');

/** Phần cho người có quyền "Cài đặt quán" — chỉ số đếm / tên đang dùng, không có gì riêng của chủ quán. Mỗi phần một hàm → { mục: chữ }. Đếm thứ ĐANG DÙNG ĐƯỢC hôm nay, không đếm thứ hết hạn. */
const CHUNG = [
  async () => {
    const nay = getNow().slice(0, 10);
    const d = await queryOne(`SELECT
      (SELECT COUNT(*) FROM pos_discount_codes WHERE is_active = 1 AND (COALESCE(valid_to, '') = '' OR substr(valid_to, 1, 10) >= ?)
        AND substr(COALESCE(valid_from, ''), 1, 10) <= ? AND (COALESCE(usage_limit, 0) = 0 OR used_count < usage_limit)) AS ma,
      (SELECT COUNT(*) FROM pos_chuong_trinh WHERE ${SQL_DANG_CHAY}) AS ct,
      (SELECT COUNT(*) FROM pos_goi_nap WHERE is_active = 1) AS nap,
      (SELECT COUNT(*) FROM pos_quang_cao WHERE bat = 1 AND (kieu_ngay <> 'khoang' OR den_ngay >= ?)) AS qc,
      (SELECT COUNT(*) FROM pos_nhu_cau WHERE hien = 1) AS nc,
      (SELECT COUNT(*) FROM pos_co_ly WHERE hien = 1) AS co,
      (SELECT COUNT(*) FROM pos_man_khach_may WHERE thu_hoi_luc IS NULL) AS mk`, [nay, nay, nay, nay, nay]);
    return { maGiam: dem(d.ma, 'mã đang bật', 'Chưa có mã'), chuongTrinh: dem(d.ct, 'đang chạy', 'Không có'), goiNap: dem(d.nap, 'gói', 'Chưa có gói'),
      quangCao: dem(d.qc, 'đang bật', 'Chưa có'), nhuCau: dem(d.nc, 'nhu cầu', 'Chưa có'), coLy: dem(d.co, 'cỡ', 'Một cỡ'), manKhach: dem(d.mk, 'máy', 'Chưa ghép máy') };
  },
  async () => {
    const s = Object.fromEntries((await query("SELECT key, value FROM pos_settings WHERE key IN ('flash_enabled', 'flash_start', 'flash_end', 'loyalty_enabled', 'loyalty_earn_per_amount') OR key LIKE 'gio_hd_%'")).map((r) => [r.key, r.value]));
    const cd = gioHd.docCaiDat(s), h = gioHd.dangMo(getNow(), cd), g = h.hom_nay;
    return { flash: s.flash_enabled === 'true' ? `${s.flash_start} – ${s.flash_end}` : 'Đang tắt', loyalty: tienMoiDiem(s) ? 'Đang tích điểm' : 'Đang tắt',
      gioHoatDong: g ? `Hôm nay ${gio(g.mo)} – ${gio(g.dong)}` : cd.lich || !h.dang_mo ? 'Hôm nay nghỉ' : 'Chưa đặt giờ' };
  },
  async () => {
    const tt = (await query('SELECT ten, bat, tu_ngay, den_ngay FROM pos_dot_giam')).map((d) => ({ ten: d.ten, tt: trangThaiDot(d) }));
    const chay = tt.filter((d) => d.tt === 'dang_chay').map((d) => d.ten);
    return { dotGiam: chay.length ? noi(chay) : tt.some((d) => d.tt === 'sap_chay') ? 'Sắp chạy' : 'Không có đợt nào' };
  },
  async () => ({ tiers: noi((await query('SELECT name FROM pos_membership_tiers WHERE is_active = 1 ORDER BY sort_order, id')).map((r) => r.name)) || 'Chưa có hạng' }),
  async () => ({ nhanMon: noi((await query('SELECT ten FROM pos_nhan_mon WHERE hien = 1 ORDER BY thu_tu, id')).map((r) => r.ten)) || 'Đang ẩn hết' }),
  async () => ({ kenh: noi((await query('SELECT ten FROM pos_kenh WHERE bat = 1 ORDER BY thu_tu, id')).map((r) => r.ten)) || 'Chưa bật' }),
  async () => ({ danhGia: (await danhGia.docCaiDat()).bat ? 'Đang mời' : 'Đang tắt' }),
  async () => ({ giaoHang: (await giaoHang.docCaiDat()).diem_lay ? 'Đã đặt điểm lấy' : 'Chưa đặt điểm lấy' }),
  async () => {
    const t = await docTram();
    return { tramIn: !t.ma_bam ? 'Chưa bật' : tramSong(t) ? 'Đang chạy' : { chu: 'Đang tắt', xau: true } };
  },
];
/** Chỉ chủ quán. */
const CHU_QUAN = [
  async () => ({ users: dem((await queryOne('SELECT COUNT(*) AS n FROM pos_users WHERE is_active = 1')).n, 'người', '') }),
  async () => ({ pin: (await coPinChuQuan()) ? 'Đã đặt' : { chu: 'Chưa đặt', xau: true } }),
  async () => {
    const s = await voiThat(() => khoaSaoLuu.trangThai());   // lúc test Google vẫn lấy bản sao ở kho thật
    if (!s.co_khoa) return { backup: { chu: 'Chưa tự sao lưu', xau: true } };
    if (s.tre) return { backup: { chu: 'Trễ, xem lại', xau: true } };
    return { backup: s.lay_luc ? `${s.lay_luc.slice(8, 10)}/${s.lay_luc.slice(5, 7)} lúc ${gio(s.lay_luc)}` : 'Chờ đêm đầu' };
  },
  async () => ({ trangThaiQuan: phienNay() ? { chu: 'Đang test', xau: true } : 'Đang bán thật' }),
];

/** Chạy song song từng phần, gộp kết quả; phần nào hỏng thì ghi log rồi bỏ riêng phần đó (màn Kho dùng chung — KHO-GON-3). */
async function gopPhan(ds, nhan) {
  const kq = await Promise.allSettled(ds.map((f) => f()));
  for (const k of kq) if (k.status === 'rejected') console.error(`${nhan}:`, k.reason?.message);
  return Object.assign({}, ...kq.map((k) => k.value));
}
const tomTat = (laChu) => gopPhan([...CHUNG, ...(laChu ? CHU_QUAN : [])], 'Tóm tắt Cài đặt');

module.exports = { tomTat, noi, dem, gopPhan };
