/**
 * DANH-GIA-1 — mời khách đánh giá quán trên Google Maps. MẶC ĐỊNH TẮT (chờ quán có hồ sơ Google Maps): tắt thì không ghi, không trả gì.
 * - Cài đặt: 5 khoá `danh_gia_*` trong pos_settings, chỉ chủ quán ghi (routes/settings.js gọi kiemCaiDat). Link chỉ nhận đúng hai dạng của Google
 *   ("Xin đánh giá" của Google Business Profile) — kiểm bằng URL, không dò chuỗi. KHÔNG gọi API Google, KHÔNG quà đổi đánh giá.
 * - Lời mời tạo LƯỜI khi App đọc (Render ngủ khi idle — không timer, không móc vào orders.js): đơn `completed` + `paid` của CHÍNH SĐT khách, đã quá
 *   sauGio giờ, không quá cachNgay ngày. Khách chỉ được mời khi chưa có lời mời nào trong cachNgay ngày VÀ chưa từng mở link / bấm "đã đánh giá":
 *   một câu INSERT … WHERE NOT EXISTS (hai lượt đọc cùng lúc chỉ ghi được một dòng — đọc lại ra dòng đã ghi).
 * - Thẻ còn tới khi khách bấm "Tôi đã đánh giá" hoặc hết cachNgay ngày (mở link KHÔNG ẩn thẻ — Google không báo đã đánh giá), và ẩn khi đơn bị huỷ / hoàn.
 * - Khách luôn là `khach` của token — không id / SĐT nào từ thân hay query (LUAT_XAY_APP §4). Giờ: getNow (giờ VN), không 'now' của SQLite.
 */
const { query, queryOne, run } = require('../database');
const { getNow } = require('./helpers');

const KHOA = { BAT: 'danh_gia_bat', LINK: 'danh_gia_link', SAU_GIO: 'danh_gia_sau_gio', CACH_NGAY: 'danh_gia_cach_ngay', CAU_MOI: 'danh_gia_cau_moi' };
const MAC_DINH = { SAU_GIO: 2, CACH_NGAY: 90, CAU_MOI: 'Cảm ơn bạn đã ghé quán! Nếu bạn hài lòng, hãy chia sẻ cảm nhận của mình trên Google Maps nhé.' };
const GIOI_HAN = { SAU_GIO_TOI_DA: 168, CACH_NGAY_TOI_DA: 365, CAU_MOI_TOI_DA: 200, LINK_TOI_DA: 300 };
const GIAY = { GIO: 3600, NGAY: 86400 };
const NHAT_KY_TOI_DA = 100;

/** Dịch một giờ VN dạng YYYY-MM-DDTHH:mm:ss đi `giay` giây (âm = lùi). */
const dich = (gio, giay) => new Date(Date.parse(gio + 'Z') + giay * 1000).toISOString().slice(0, 19);
const soTrong = (v, tran) => /^\d+$/.test(String(v ?? '').trim()) && Number(v) >= 1 && Number(v) <= tran;

/** Link "Xin đánh giá" của Google: https://g.page/<đường> hoặc https://search.google.com/local/writereview — host đúng bằng, không userinfo / cổng / khoảng trắng. */
function laLinkGoogle(s) {
  if (typeof s !== 'string' || !s || s.length > GIOI_HAN.LINK_TOI_DA || /\s/.test(s)) return false;
  let u;
  try { u = new URL(s); } catch { return false; }
  if (u.protocol !== 'https:' || u.username || u.password || u.port) return false;
  if (u.hostname === 'g.page') return u.pathname.length > 1;
  return u.hostname === 'search.google.com' && u.pathname === '/local/writereview';
}

async function docTho() {
  return Object.fromEntries((await query("SELECT key, value FROM pos_settings WHERE key LIKE 'danh_gia_%'")).map((r) => [r.key, r.value]));
}

/** Cài đặt đang áp. `bat` = công tắc 1 VÀ link hợp lệ (kho bị ghi đè bởi khôi phục sao lưu cũng không mở được với link bẩn). */
async function docCaiDat() {
  const t = await docTho();
  const so = (khoa, macDinh, tran) => (soTrong(t[khoa], tran) ? Number(t[khoa]) : macDinh);
  return {
    bat: t[KHOA.BAT] === '1' && laLinkGoogle(t[KHOA.LINK]), link: t[KHOA.LINK],
    sauGio: so(KHOA.SAU_GIO, MAC_DINH.SAU_GIO, GIOI_HAN.SAU_GIO_TOI_DA), cachNgay: so(KHOA.CACH_NGAY, MAC_DINH.CACH_NGAY, GIOI_HAN.CACH_NGAY_TOI_DA),
    cauMoi: String(t[KHOA.CAU_MOI] ?? '').trim().slice(0, GIOI_HAN.CAU_MOI_TOI_DA) || MAC_DINH.CAU_MOI,
  };
}

/** Kiểm các khoá danh_gia_* của PUT /settings (sai một khoá thì không ghi khoá nào). Kiểm "bật cần link" trên giá trị GỘP kho + yêu cầu. Trả câu lỗi hoặc null. */
async function kiemCaiDat(settings) {
  const co = Object.keys(settings).filter((x) => x.startsWith('danh_gia_'));
  if (!co.length) return null;
  const la = co.find((x) => !Object.values(KHOA).includes(x));
  if (la) return `Cài đặt ${la} không có`;
  // Cổng kiểm và chỗ GHI (settings.js ghi String(value) nguyên) phải cùng một giá trị: chỉ nhận chữ / số, không thừa khoảng trắng đầu cuối (màn quầy luôn trim).
  const bay = co.find((x) => !['string', 'number'].includes(typeof settings[x]) || String(settings[x]) !== String(settings[x]).trim());
  if (bay) return `Cài đặt ${bay} chỉ nhận chữ hoặc số, không thừa khoảng trắng đầu / cuối`;
  const gui = Object.fromEntries(co.map((x) => [x, String(settings[x])]));
  if (KHOA.BAT in gui && !['0', '1'].includes(gui[KHOA.BAT])) return 'Công tắc đánh giá Google chỉ nhận 0 hoặc 1';
  if (KHOA.LINK in gui && gui[KHOA.LINK] !== '' && !laLinkGoogle(gui[KHOA.LINK])) {
    return 'Link phải là link "Xin đánh giá" của Google (https://g.page/… hoặc https://search.google.com/local/writereview…)';
  }
  if (KHOA.SAU_GIO in gui && !soTrong(gui[KHOA.SAU_GIO], GIOI_HAN.SAU_GIO_TOI_DA)) return `Số giờ phải là số nguyên từ 1 đến ${GIOI_HAN.SAU_GIO_TOI_DA}`;
  if (KHOA.CACH_NGAY in gui && !soTrong(gui[KHOA.CACH_NGAY], GIOI_HAN.CACH_NGAY_TOI_DA)) return `Số ngày phải là số nguyên từ 1 đến ${GIOI_HAN.CACH_NGAY_TOI_DA}`;
  if (KHOA.CAU_MOI in gui && gui[KHOA.CAU_MOI].length > GIOI_HAN.CAU_MOI_TOI_DA) return `Câu mời tối đa ${GIOI_HAN.CAU_MOI_TOI_DA} ký tự`;
  const gop = { ...(await docTho()), ...gui };
  if (gop[KHOA.BAT] === '1' && !laLinkGoogle(gop[KHOA.LINK])) return 'Chưa có link "Xin đánh giá" của Google — dán link rồi mới bật được';
  return null;
}

/** Lời mời còn sống của khách: trong cachNgay ngày (moi_luc > han), chưa "đã đánh giá", đơn VẪN completed. */
const conSong = (khachId, han) => queryOne(`SELECT g.id, g.moi_luc, g.mo_luc FROM pos_danh_gia_moi g JOIN pos_orders o ON o.id = g.don_id
  WHERE g.khach_id = ? AND g.moi_luc > ? AND g.da_danh_gia_luc IS NULL AND o.status = 'completed' ORDER BY g.id DESC LIMIT 1`, [khachId, han]);

/** Thẻ "Đánh giá quán" của khách (tạo lời mời nếu đủ điều kiện) — null khi tắt / chưa đủ điều kiện / đã đánh giá / hết hạn. */
async function loiMoiCua(khach) {
  const cd = await docCaiDat();
  if (!cd.bat) return null;
  const nay = getNow(), han = dich(nay, -cd.cachNgay * GIAY.NGAY);
  let g = await conSong(khach.id, han);
  if (!g) {
    const don = await queryOne(`SELECT id FROM pos_orders WHERE customer_phone = ? AND status = 'completed' AND payment_status = 'paid' AND created_at <= ? AND created_at > ?
      AND id NOT IN (SELECT don_id FROM pos_danh_gia_moi) ORDER BY created_at DESC LIMIT 1`, [khach.phone, dich(nay, -cd.sauGio * GIAY.GIO), han]);
    if (!don) return null;
    await run(`INSERT INTO pos_danh_gia_moi (khach_id, don_id, moi_luc) SELECT ?, ?, ? WHERE NOT EXISTS
      (SELECT 1 FROM pos_danh_gia_moi WHERE khach_id = ? AND (moi_luc > ? OR mo_luc IS NOT NULL OR da_danh_gia_luc IS NOT NULL))`, [khach.id, don.id, nay, khach.id, han]);
    g = await conSong(khach.id, han);   // changes = 0 (lượt đọc khác vừa ghi, hoặc khách đã mở link / đã đánh giá) → đọc lại ra đúng dòng đang sống hoặc null
  }
  return g && { link: cd.link, cau_moi: cd.cauMoi, moi_luc: g.moi_luc, het_han: dich(g.moi_luc, cd.cachNgay * GIAY.NGAY), da_mo: g.mo_luc != null };
}

/** Ghi giờ khách bấm (cột chỉ nhận mo_luc / da_danh_gia_luc, ghi MỘT lần — đã có giờ thì giữ). Trả cài đặt đang áp, hoặc null khi tắt / không có lời mời sống. */
async function ghiTuongTac(khach, cot) {
  const cd = await docCaiDat();
  if (!cd.bat) return null;
  const g = await conSong(khach.id, dich(getNow(), -cd.cachNgay * GIAY.NGAY));
  if (!g) return null;
  await run(`UPDATE pos_danh_gia_moi SET ${cot} = ? WHERE id = ? AND ${cot} IS NULL`, [getNow(), g.id]);
  return cd;
}
const ghiMo = (khach) => ghiTuongTac(khach, 'mo_luc');
const ghiDaDanhGia = (khach) => ghiTuongTac(khach, 'da_danh_gia_luc');

/** Nhật ký cho quầy: 100 lời mời mới nhất, danh sách trắng trường. */
const nhatKy = () => query(`SELECT c.name AS ten, c.phone AS sdt, o.code AS ma_don, g.moi_luc, g.mo_luc, g.da_danh_gia_luc FROM pos_danh_gia_moi g
  JOIN pos_customers c ON c.id = g.khach_id JOIN pos_orders o ON o.id = g.don_id ORDER BY g.moi_luc DESC, g.id DESC LIMIT ?`, [NHAT_KY_TOI_DA]);

module.exports = { kiemCaiDat, loiMoiCua, ghiMo, ghiDaDanhGia, nhatKy, docCaiDat, MAC_DINH };
