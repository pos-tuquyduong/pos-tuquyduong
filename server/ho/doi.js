/**
 * DONVI-1b — ĐỔI hộ đang bán. Máy chủ giữ trạng thái (khoá ho_dang_ban); lịch / đổi tay chỉ là ĐÍCH. Mọi lần đổi đi qua `doi`, MỘT giao dịch:
 * câu đổi có điều kiện "giá trị cũ còn nguyên" (hai máy cùng nhịp chỉ một lần đổi) → tính tiền khay hộ cũ → mở két hộ chưa có mốc → một dòng pos_ho_doi.
 * Lịch thì CHỜ giỏ (duLieu.duocDoi); "Đổi hộ ngay" (duong.js, PIN chủ quán) không chờ (Q3).
 */
const { getNow } = require('../utils/helpers');
const { hoTheoGio } = require('./tinh');
const duLieu = require('./duLieu');
const ket = require('./ket');
const nhip = require('./nhip');

const NGUOI_LICH = 'Lịch tự đổi';
const trangThai = (ho, now, theo) => JSON.stringify({ ho, tu_luc: now, theo });

/** Quán đang dùng từ hai hộ trở lên (một hộ → không giữ trạng thái, không đổi gì — K5). */
const nhieuHo = async (q) => (await q.query('SELECT 1 AS co FROM pos_ho_kd WHERE dang_dung = 1 LIMIT 1')).length > 0;

/** Lần đầu có trạng thái (chưa phải một lần đổi). Lịch lúc này là hộ khác hộ 1 → đổi luôn từ hộ 1 sang: từ đây tiền của hộ ấy vào khay riêng, khay hộ 1 thành
 *  khay đã rút, chờ đếm. Hai máy cùng tới → một dòng. */
async function batDau(tx, c, now) {
  const d = hoTheoGio(c, now), dau = trangThai(1, now, d.theo);
  const r = await tx.run('INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO NOTHING', [duLieu.KHOA_DANG_BAN, dau, now]);
  if (r.changes === 1 && d.ho !== 1) await doi(tx, { ...c, dangBan: { ho: 1 }, dangBanTho: dau }, { sang: d.ho, theo: d.theo === 'doi_tay' ? 'doi_tay' : 'lich', nguoi: NGUOI_LICH, now });
  return r.changes === 1;
}

/** Đổi sang `sang` trong giao dịch `tx`. `c` = docCauHinh(tx) có dangBan. → true | false (máy khác vừa đổi — không ghi gì). */
async function doi(tx, c, { sang, theo, nguoi, now }) {
  const tu = c.dangBan.ho;
  const u = await tx.run('UPDATE pos_settings SET value = ?, updated_at = ? WHERE key = ? AND value = ?', [trangThai(sang, now, theo), now, duLieu.KHOA_DANG_BAN, c.dangBanTho]);
  if (u.changes !== 1) return false;
  for (const h of [tu, sang]) await ket.moKet(tx, h, c.dauKet, now);
  const doc = (sql, ts) => tx.query(sql, ts);
  const ketMay = await ket.soTai(doc, { ho: tu, den: now + ket.HET_GIAY, moc: await ket.mocHaiKhay(doc) });
  await tx.run('INSERT INTO pos_ho_doi (tu_ho, sang_ho, luc, theo, nguoi, ket_may) VALUES (?, ?, ?, ?, ?, ?)', [tu, sang, now, theo, nguoi, ketMay]);
  return true;
}

/** Một nhịp quầy: ghi nhịp → tới giờ mà không còn giỏ dở thì đổi. → { nhieu_ho, dang_ban?: { ho, ten, tong, tu_luc }, cho_doi?: { ho, ten, tu_luc, qua_tran } } */
async function nhipQuay(csdl, trongGiaoDich, { may, coGio }) {
  nhip.ghi(may, coGio);
  if (!(await nhieuHo(csdl))) return { nhieu_ho: false };
  const now = getNow();
  let c = await duLieu.docCauHinh(csdl);
  const dich = hoTheoGio(c, now);
  if (!c.dangBan) {
    await trongGiaoDich((tx) => batDau(tx, c, now));
    c = await duLieu.docCauHinh(csdl);
  } else if (dich.ho !== c.dangBan.ho && await duLieu.duocDoi(csdl, now)) {
    await trongGiaoDich(async (tx) => {
      const moi = await duLieu.docCauHinh(tx);
      const d = hoTheoGio(moi, now);
      if (d.ho === moi.dangBan?.ho) return { huy: true };   // máy khác vừa đổi xong
      return await doi(tx, moi, { sang: d.ho, theo: d.theo === 'doi_tay' ? 'doi_tay' : 'lich', nguoi: NGUOI_LICH, now }) ? {} : { huy: true };
    });
    c = await duLieu.docCauHinh(csdl);
  }
  const ds = await duLieu.dsHo(csdl);
  const ho = c.dangBan.ho;
  const cho = hoTheoGio(c, now).ho;
  if (cho === ho) nhip.thoiCho();
  return { nhieu_ho: true, dang_ban: { ho, ten: duLieu.tenHo(ds, ho), tong: duLieu.tongCua(c, ho), tu_luc: c.dangBan.tu_luc },
    ...(cho !== ho ? { cho_doi: { ...nhip.dangCho(cho, now), ten: duLieu.tenHo(ds, cho) } } : {}) };
}

/** Nhật ký đổi hộ, mới nhất trước (thẻ Hộ kinh doanh). */
const nhatKy = (csdl, soDong = 30) => csdl.query('SELECT id, tu_ho, sang_ho, luc, theo, nguoi, ket_may FROM pos_ho_doi ORDER BY id DESC LIMIT ?', [soDong]);

module.exports = { NGUOI_LICH, nhieuHo, batDau, doi, nhipQuay, nhatKy };
