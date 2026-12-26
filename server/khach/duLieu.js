/**
 * KHACH-TQ-1 — đọc CSDL cho tab Khách (khuôn LUAT §3). Định nghĩa các số ở tinh.js; điều kiện từng nhóm ở thong_bao/nhomKhach.js. Mọi hàm nhận giờ `luc`.
 */
const tinh = require('./tinh');
const nhom = require('../thong_bao/nhomKhach');
const { congNgay } = require('../thong_bao/tinh');
const { timKhach, SO_DU_DUNG } = require('../utils/docKhach');
const { hangNhieuKhach, isTierUsable } = require('../utils/membershipStatus');
const { dsDangKhoa } = require('../khoa_khach/duLieu');

/** Sáu ô (mã = nhóm của nhomKhach.js). Ô cuối theo quyền xem tiền. */
const O_CHUNG = ['sinh_nhat_7', 'lau_chua_ghe:30', 'the_sap_het', 'khach_ruot', 'moi_30'];
const cacO = (xemTien) => [...O_CHUNG, xemTien ? 'co_tien_vi' : 'tat_ca'];

const LUC = "REPLACE(o.created_at, ' ', 'T')";   // đơn rất cũ ghi 'YYYY-MM-DD HH:MM:SS'
const GHE = nhom.DON_GHE('o');
const CO_SDT = "o.customer_phone IS NOT NULL AND o.customer_phone <> ''";
const CON = "c.phone NOT LIKE 'XOA-%'";

const demDk = async (csdl, dk) => Number((await csdl.queryOne(`SELECT COUNT(*) AS n FROM pos_customers c WHERE ${CON} AND (${dk.sql})`, dk.ts)).n) || 0;
const demNhom = async (csdl, ma, luc) => demDk(csdl, await nhom.dieuKienNhom(csdl, ma, luc));

/** Khách từng tuần + tuần này so cùng lúc tuần trước. */
async function docTuan(csdl, luc) {
  const tuan = tinh.cacTuan(luc);
  const [truoc, nay] = tuan.slice(-2);
  const cot = tuan.map((_, i) => `COUNT(DISTINCT CASE WHEN l >= ? AND l < ? THEN p END) AS k${i}, COUNT(DISTINCT CASE WHEN l >= ? AND l < ? AND dau >= ? THEN p END) AS m${i}`).join(', ');
  const ts = tuan.flatMap((d) => { const het = congNgay(d, 7); return [d, het, d, het, d]; });
  const r = await csdl.queryOne(`WITH v AS (SELECT o.customer_phone AS p, ${LUC} AS l FROM pos_orders o WHERE ${GHE} AND ${CO_SDT} AND ${LUC} <= ?),
      d AS (SELECT p, MIN(l) AS dau FROM v GROUP BY p)
    SELECT ${cot}, COUNT(DISTINCT CASE WHEN l >= ? THEN p END) AS nay, COUNT(DISTINCT CASE WHEN l >= ? AND l <= ? THEN p END) AS truoc
    FROM v JOIN d USING (p) WHERE l >= ?`, [luc, ...ts, nay, truoc, congNgay(luc, -7), tuan[0]]);
  const dau = (await csdl.queryOne(`SELECT MIN(${LUC}) AS l FROM pos_orders o WHERE ${GHE}`)).l;
  return {
    ...tinh.soTuan(Number(r.nay) || 0, Number(r.truoc) || 0, !!dau && dau < congNgay(truoc, 1)),
    cot: tuan.map((d, i) => ({ dau: d.slice(0, 10), khach: Number(r['k' + i]) || 0, moi: Number(r['m' + i]) || 0 })),
  };
}

async function docQuayLai(csdl, luc) {
  const q = tinh.QUAY_LAI;
  const r = await csdl.queryOne(`WITH d AS (SELECT o.customer_phone AS p, MIN(substr(o.created_at, 1, 10)) AS dau FROM pos_orders o WHERE ${GHE} AND ${CO_SDT} GROUP BY o.customer_phone)
    SELECT COUNT(*) AS mau, SUM(EXISTS (SELECT 1 FROM pos_orders o WHERE o.customer_phone = d.p AND ${GHE} AND substr(o.created_at, 1, 10) > d.dau
      AND substr(o.created_at, 1, 10) <= date(d.dau, ?))) AS lai FROM d WHERE d.dau >= ? AND d.dau <= ?`,
  [`+${q.trong} days`, congNgay(luc, -q.den).slice(0, 10), congNgay(luc, -q.tu).slice(0, 10)]);
  return tinh.phanTram(Number(r.lai) || 0, Number(r.mau) || 0);
}

async function docCoSdt(csdl, luc) {
  const r = await csdl.queryOne(`SELECT COUNT(*) AS mau, SUM(CASE WHEN ${CO_SDT} THEN 1 ELSE 0 END) AS co FROM pos_orders o WHERE ${GHE} AND ${LUC} >= ? AND ${LUC} <= ?`,
    [tinh.cacTuan(luc)[0], luc]);
  return tinh.phanTram(Number(r.co) || 0, Number(r.mau) || 0);
}

/** Dòng tổng quan + sáu ô. xemTien = người gọi được xem báo cáo → thêm ô "Có tiền ví" và tổng tiền khách gửi. */
async function tongQuan(csdl, luc, xemTien) {
  const ma = cacO(xemTien);
  const [tuan, quayLai, coSdt, homNay, tong, ...so] = await Promise.all([
    docTuan(csdl, luc), docQuayLai(csdl, luc), docCoSdt(csdl, luc), demNhom(csdl, 'sinh_nhat_nay', luc),
    xemTien ? csdl.queryOne(`SELECT COALESCE(SUM(du), 0) AS t FROM (SELECT ${SO_DU_DUNG} AS du FROM pos_wallets WHERE phone IN (SELECT c.phone FROM pos_customers c WHERE ${CON})) WHERE du > 0`, [luc]) : null,
    ...ma.map((m) => demNhom(csdl, m, luc)),
  ]);
  return { tuan, quay_lai: quayLai, co_sdt: coSdt, o: ma.map((m, i) => ({ ma: m, so: so[i], ...(m === 'sinh_nhat_7' ? { hom_nay: homNay } : {}) })), ...(xemTien ? { tong_vi: Number(tong.t) || 0 } : {}) };
}

/** Một trang khách. { nhom } hoặc { q } (tìm, thắng nhóm); tu = đã tải bao nhiêu dòng. Mặc định 'tat_ca' = vừa ghé quán trước. null = nhóm lạ.
 *  → { khach, tong, con, hom_nay? }. Dòng: id, phone, name, discount_note, khoa, hang, so_ghe, ghe_cuoi, con_ngay? (sinh nhật), balance? (người xem được tiền). */
async function dsKhach(csdl, { nhom: ma = 'tat_ca', q, tu = 0 }, luc, xemTien) {
  const tim = String(q || '').trim();
  let dk, dkCho = [];
  if (tim) {
    const kq = await timKhach(tim);
    dkCho = kq.filter((x) => x.dangKy);
    dk = { sql: 'c.phone IN (SELECT value FROM json_each(?))', ts: [JSON.stringify(kq.filter((x) => !x.dangKy).map((x) => x.phone))] };
  } else dk = await nhom.dieuKienNhom(csdl, ma, luc);
  if (!dk) return null;
  const sinhNhat = !tim && ma.startsWith('sinh_nhat_') ? nhom.ngaySinhToi(luc) : null;
  const conNgay = sinhNhat ? `CASE substr(c.ngay_sinh, 6, 5) ${sinhNhat.map(() => 'WHEN ? THEN ?').join(' ')} END` : 'NULL';
  const tsCon = sinhNhat ? sinhNhat.flatMap((x) => [x.md, x.con]) : [];
  const [tongKhach, ds, vi, hang, khoa, homNay] = await Promise.all([
    demDk(csdl, dk),
    csdl.query(`WITH g AS (SELECT o.customer_phone AS p, COUNT(DISTINCT substr(o.created_at, 1, 10)) AS so_ghe, MAX(${LUC}) AS cuoi FROM pos_orders o WHERE ${GHE} AND ${CO_SDT} GROUP BY o.customer_phone)
      SELECT c.id, c.phone, c.name, c.discount_note, g.so_ghe, substr(g.cuoi, 1, 10) AS ghe_cuoi, ${conNgay} AS con_ngay
      FROM pos_customers c LEFT JOIN g ON g.p = c.phone WHERE ${CON} AND (${dk.sql}) ORDER BY con_ngay, g.cuoi DESC, c.id DESC LIMIT ? OFFSET ?`, [...tsCon, ...dk.ts, tinh.TRANG, tu]),
    xemTien ? csdl.query(`SELECT phone, ${SO_DU_DUNG} AS du FROM pos_wallets`, [luc]) : [],
    hangNhieuKhach(csdl.query, () => luc), dsDangKhoa(), sinhNhat ? demNhom(csdl, 'sinh_nhat_nay', luc) : 0,
  ]);
  const soDu = new Map(vi.map((v) => [v.phone, Number(v.du) || 0]));
  const khach = ds.map((c) => ({
    id: Number(c.id), phone: c.phone, name: c.name, discount_note: c.discount_note || null, khoa: khoa.has(Number(c.id)),
    hang: hang[c.phone]?.tier_name ? hang[c.phone].tier_name + (isTierUsable(hang[c.phone].status) ? '' : ' (hết hạn)') : null, so_ghe: Number(c.so_ghe) || 0, ghe_cuoi: c.ghe_cuoi || null,
    ...(sinhNhat ? { con_ngay: Number(c.con_ngay) } : {}), ...(xemTien ? { balance: soDu.get(c.phone) || 0 } : {}),
  }));
  // đăng ký chưa thành khách: chỉ thấy khi tìm, xếp sau khách
  const them = dkCho.slice(Math.max(0, tu - tongKhach), Math.max(0, tu + tinh.TRANG - tongKhach))
    .map((r) => ({ id: null, phone: r.phone, name: r.name, discount_note: null, khoa: false, hang: null, so_ghe: 0, ghe_cuoi: null, cho_duyet: true }));
  const tong = tongKhach + dkCho.length;
  return { khach: [...khach, ...them], tong, con: tu + khach.length + them.length < tong, ...(sinhNhat ? { hom_nay: homNay } : {}) };
}

module.exports = { tongQuan, dsKhach };
