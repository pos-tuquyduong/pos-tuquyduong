/**
 * BAN-THAT-2 — gom số liệu đang có thành các ĐƠN VỊ để chủ quán chọn Giữ / Xoá (chủ quán 01.01 F2: từng giao dịch hoặc "Tất cả"). Chỉ ĐỌC.
 *
 * Nút = một đơn, một khách (SĐT), hoặc một khoản tiền về chưa rõ đơn. Hai loại dây:
 *  - dây CHẶT (hai chiều): đơn trả bằng ví, đơn nạp, đơn mua / lấy gói, đơn mua thẻ, đơn dùng voucher, gift card đã nhập ví ↔ khách. Tách ra là số dư không còn
 *    khớp sổ → gom thành MỘT đơn vị, giữ hoặc xoá cùng nhau.
 *  - dây MỘT CHIỀU: giữ đơn thì phải giữ khách của đơn (điểm của đơn nằm ở khách); xoá đơn thì khách vẫn giữ được.
 * Đơn vị `an`: không có gì để hỏi (đơn đã huỷ, đơn 0đ, khách không còn số và chưa từng nạp) → xoá, trừ khi một đơn vị được giữ cần tới nó.
 */
const crypto = require('crypto');
const { hanCacHang } = require('../utils/membershipStatus');
const { SQL_MOI_NHAT } = require('../utils/tienVeDaXuLy');

const so = (v) => Number(v || 0);
const dong = (n) => `${Math.round(n).toLocaleString('vi-VN')}đ`;
const ngayVN = (s) => String(s || '').slice(0, 10).split('-').reverse().join('/');
const nutDon = (id) => `d:${Number(id)}`;
const nutKhach = (sdt) => `k:${sdt}`;

/** Mọi dây [đơn, SĐT, chặt?]. Dòng của đơn không còn trong kho (đơn đã xoá ở quầy) bỏ qua ở chỗ nối. */
const CAU_DAY = `
  SELECT order_id AS don, customer_phone AS sdt, 1 AS chat FROM pos_balance_transactions WHERE order_id IS NOT NULL
  UNION SELECT order_id, customer_phone, 1 FROM pos_customer_packages WHERE order_id IS NOT NULL
  UNION SELECT o.id, g.customer_phone, 1 FROM pos_orders o JOIN pos_customer_packages g ON g.id = o.customer_package_id
  UNION SELECT order_id, customer_phone, 1 FROM pos_membership_purchases WHERE order_id IS NOT NULL
  UNION SELECT used_order_id, customer_phone, 1 FROM pos_voucher_grants WHERE used_order_id IS NOT NULL
  UNION SELECT order_id, nhap_sdt, 1 FROM pos_gift_card WHERE nhap_sdt IS NOT NULL AND order_id IS NOT NULL
  UNION SELECT order_id, customer_phone, 0 FROM pos_point_transactions WHERE order_id IS NOT NULL
  UNION SELECT id, customer_phone, 0 FROM pos_orders
  UNION SELECT id, parent_phone, 0 FROM pos_orders
  UNION SELECT order_id, claimed_phone, 0 FROM pos_signup_codes UNION SELECT order_id, diem_nhan_phone, 0 FROM pos_signup_codes UNION SELECT order_id, nhap_phone, 0 FROM pos_signup_codes`;

/** Còn gì của từng khách: Map SĐT → { chu: [câu], nap }. */
async function conGi(q, now) {
  const ra = new Map();
  const o = (sdt) => { if (!ra.has(sdt)) ra.set(sdt, { chu: [], nap: 0 }); return ra.get(sdt); };
  const [vi, nap, diem, voucher, goi, the, qua] = [
    await q.query('SELECT phone AS sdt, balance AS n FROM pos_wallets WHERE balance <> 0 OR thuong <> 0 OR qua <> 0'),
    await q.query("SELECT customer_phone AS sdt, SUM(amount) AS n FROM pos_balance_transactions WHERE type IN ('topup', 'gift_card') GROUP BY customer_phone"),
    await q.query('SELECT customer_phone AS sdt, SUM(points) AS n FROM pos_point_transactions WHERE expires_at IS NULL OR expires_at > ? GROUP BY customer_phone HAVING SUM(points) <> 0', [now]),
    await q.query("SELECT customer_phone AS sdt, COUNT(*) AS n FROM pos_voucher_grants WHERE status = 'available' AND (expires_at IS NULL OR expires_at > ?) GROUP BY customer_phone", [now]),
    await q.query(`SELECT g.customer_phone AS sdt, p.name AS ten, SUM(g.total_qty - COALESCE(g.delivered_qty, 0)) AS n FROM pos_customer_packages g LEFT JOIN pos_packages p ON p.id = g.package_id
      WHERE g.status = 'active' AND COALESCE(g.delivered_qty, 0) < g.total_qty GROUP BY g.customer_phone, g.package_id`),
    await q.query('SELECT * FROM pos_membership_purchases ORDER BY purchased_at, id'),
    await q.query("SELECT customer_phone AS sdt, COUNT(*) AS n FROM pos_doi_qua WHERE loai = 'hien_vat' AND trang_thai = 'chua_nhan' AND hoan_luc IS NULL GROUP BY customer_phone"),
  ];
  for (const r of vi) o(r.sdt).chu.push(`Ví ${dong(so(r.n))}`);
  for (const r of diem) o(r.sdt).chu.push(`${so(r.n).toLocaleString('vi-VN')} điểm`);
  const theo = new Map();
  for (const r of the) theo.set(r.customer_phone, [...(theo.get(r.customer_phone) || []), r]);
  for (const [sdt, ds] of theo) for (const { han, ten } of hanCacHang(ds).values()) if (han && han > now) o(sdt).chu.push(han.startsWith('9999') ? `Thẻ ${ten}` : `Thẻ ${ten} tới ${ngayVN(han)}`);
  for (const r of voucher) o(r.sdt).chu.push(`${so(r.n)} voucher chưa dùng`);
  for (const r of goi) o(r.sdt).chu.push(`${r.ten || 'Gói'} còn ${so(r.n)}`);
  for (const r of qua) o(r.sdt).chu.push(`${so(r.n)} quà chưa nhận`);
  for (const r of nap) o(r.sdt).nap = so(r.n);
  return ra;
}

/** Bảng theo khách: mọi SĐT có dòng. */
const dsSdt = async (q, theoKhach) => (await q.query(Object.entries(theoKhach).map(([t, c]) => `SELECT ${c} AS sdt FROM ${t}`).join(' UNION '))).map((r) => r.sdt).filter((s) => s != null && s !== '');

/**
 * → { donVi: [{ id, nhom: 'khach' | 'ngan_hang' | 'tien_mat' | null, ten, mo_ta, tien, luc, so_don, can: [id đơn vị phải giữ theo], an }], trong: Map id → { don: [id], sdt: [..], tienVe: [..] }, ma }
 * `q` = kho hoặc giao dịch (query).
 */
async function docDonVi(q, { now, theoKhach }) {
  const don = new Map((await q.query(`SELECT o.id, o.code, o.created_at, o.customer_name, o.customer_phone, o.total, o.status, COALESCE(o.transfer_amount, 0) AS ck, COALESCE(o.cash_amount, 0) AS tm, COALESCE(o.san_tra, 0) AS san,
      EXISTS (SELECT 1 FROM pos_phien_thanh_toan p JOIN pos_don_app a ON a.phien_id = p.id WHERE p.order_id = o.id) AS app,
      (SELECT COUNT(*) FROM pos_gift_card g WHERE g.order_id = o.id AND g.nhap_luc IS NULL AND g.huy_luc IS NULL) AS gift
    FROM pos_orders o`)).map((r) => [Number(r.id), r]));
  const tienVe = await q.query(`SELECT s.id, s.so_tien, s.luc FROM pos_payos_su_kien s WHERE s.ket_qua IN ('chua_khop', 'khong_phien') AND s.so_tien > 0 AND COALESCE((SELECT y.hanh_dong FROM pos_tien_ve_xu_ly y WHERE y.id = ${SQL_MOI_NHAT}), '') <> 'xu_ly'`);
  const sdt = new Set(await dsSdt(q, theoKhach)), con = await conGi(q, now);
  const ten = new Map((await q.query('SELECT phone, name FROM pos_customers')).map((r) => [r.phone, r.name]));

  // gom theo dây chặt
  const cha = new Map();
  const goc = (x) => { let g = x; while (cha.get(g) !== g) g = cha.get(g); cha.set(x, g); return g; };
  for (const id of don.keys()) cha.set(nutDon(id), nutDon(id));
  for (const s of sdt) cha.set(nutKhach(s), nutKhach(s));
  const day = (await q.query(CAU_DAY)).filter((r) => don.has(Number(r.don)) && sdt.has(r.sdt));
  for (const r of day) if (so(r.chat)) { const a = goc(nutDon(r.don)), b = goc(nutKhach(r.sdt)); if (a !== b) cha.set(a, b); }
  const cum = new Map();
  for (const x of cha.keys()) { const g = goc(x); if (!cum.has(g)) cum.set(g, { don: [], sdt: [] }); cum.get(g)[x[0] === 'd' ? 'don' : 'sdt'].push(x[0] === 'd' ? Number(x.slice(2)) : x.slice(2)); }

  const trong = new Map(), idCua = new Map(), donVi = [];
  for (const [g, c] of cum) {
    c.don.sort((a, b) => a - b); c.sdt.sort();
    const id = c.sdt.length ? nutKhach(c.sdt[0]) : nutDon(c.don[0]);
    idCua.set(g, id); trong.set(id, { ...c, tienVe: [] });
  }
  for (const [id, c] of trong) {
    const song = c.don.map((i) => don.get(i)).filter((o) => o.status === 'completed' && so(o.total) > 0);
    if (c.sdt.length) {
      const chu = c.sdt.flatMap((s) => con.get(s)?.chu || []), nap = c.sdt.reduce((t, s) => t + (con.get(s)?.nap || 0), 0);
      donVi.push({ id, nhom: 'khach', ten: c.sdt.map((s) => (ten.get(s) ? `${ten.get(s)} · ${s}` : s)).join(' + '), mo_ta: chu.join(' · ') || (nap > 0 ? `Không còn số · đã nạp ${dong(nap)}` : 'Không còn số'),
        tien: song.reduce((t, o) => t + so(o.total), 0), luc: null, so_don: song.length, an: !chu.length && !nap && !song.length });
    } else {
      const o = don.get(c.don[0]), nganHang = so(o.ck) > 0 || so(o.san) > 0 || so(o.app) === 1;
      donVi.push({ id, nhom: nganHang ? 'ngan_hang' : 'tien_mat', ten: o.customer_name || 'Khách lẻ', so_don: 1, tien: so(o.total), luc: o.created_at, ma_don: o.code, an: !song.length,
        mo_ta: [so(o.app) ? 'App' : so(o.san) > 0 ? 'Sàn' : '', so(o.ck) > 0 ? 'Chuyển khoản' : '', so(o.tm) > 0 ? 'Tiền mặt' : '', so(o.gift) ? `${so(o.gift)} gift card chưa nhập` : ''].filter(Boolean).join(' · ') });
    }
  }
  for (const s of tienVe) {
    const id = `t:${Number(s.id)}`;
    trong.set(id, { don: [], sdt: [], tienVe: [Number(s.id)] });
    donVi.push({ id, nhom: 'ngan_hang', ten: 'Tiền về chưa rõ của đơn nào', mo_ta: 'Chuyển khoản', tien: so(s.so_tien), luc: s.luc, so_don: 0, an: false });
  }
  const can = new Map();
  for (const r of day) {
    const a = idCua.get(goc(nutDon(r.don))), b = idCua.get(goc(nutKhach(r.sdt)));
    if (a !== b) { if (!can.has(a)) can.set(a, new Set()); can.get(a).add(b); }
  }
  for (const d of donVi) d.can = [...(can.get(d.id) || [])].sort();
  donVi.sort((a, b) => (String(b.luc || '') > String(a.luc || '') ? 1 : String(b.luc || '') < String(a.luc || '') ? -1 : a.id < b.id ? -1 : 1));
  const ma = crypto.createHash('sha256').update(JSON.stringify([donVi, [...trong]])).digest('hex');
  return { donVi, trong, ma };
}

/** Giữ `ids` thì phải giữ thêm những đơn vị nào: đi hết dây một chiều. → Set id */
function keoTheo(donVi, ids) {
  const theo = new Map(donVi.map((d) => [d.id, d.can])), ra = new Set(), cho = [...ids];
  while (cho.length) { const x = cho.pop(); if (!ra.has(x)) { ra.add(x); cho.push(...(theo.get(x) || [])); } }
  return ra;
}

module.exports = { docDonVi, keoTheo };
