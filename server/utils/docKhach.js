/**
 * KHACH-APP-1 (A) — MỘT hàm đọc khách cho bốn đường GET /v2/customers (danh sách, tìm, hồ sơ, hồ sơ đầy đủ). Nguồn DUY NHẤT pos_customers
 * (mọi dòng — chủ quán Q3 07.11) + đăng ký chưa thành khách; KHÔNG gọi SX. Mỗi SĐT một dòng (dòng khách thắng đăng ký). Ghép ví, điểm còn
 * hạn, hạng (hangNhieuKhach — cùng hàm quầy), tên + số dư mẹ. Không trả cột bí mật (password, pin_code): chọn trường, không rải dòng.
 * dangKy: 'cho' (danh sách — chỉ đăng ký pending, như trước) | 'tat_ca' (tìm / hồ sơ — mọi trạng thái, như trước).
 * Dạng trả ra giữ của đường SX cũ (source 'sx', is_synced) để màn quầy không đổi; thêm xung_ho.
 * KHACH-TQ-1: sdt = [số…] → chỉ đọc (và chỉ trả) các khách đó kèm người thân đứng ví — tìm khách và mở một khách không còn đọc cả sổ khách.
 */
const { query } = require('../database');
const { getNow } = require('./helpers');
const { hangNhieuKhach } = require('./membershipStatus');
const { sqlQuaHetHan } = require('./viKhach');
const { dsDangKhoa } = require('../khoa_khach/duLieu');   // KHOA-KH-1
const { tenKhongDau } = require('../kho/tinh');

const theoSdt = (ds, khoa = 'phone') => Object.fromEntries(ds.map((d) => [d[khoa], d]));

/** VI-QUA-1: số dư DÙNG ĐƯỢC của ví = bớt quà đã hết hạn mà chưa ghi dòng sổ (một dấu ? = bây giờ). MỘT biểu thức cho danh sách khách, ô "Có tiền ví", tổng tiền ví. */
const SO_DU_DUNG = `balance - CASE WHEN qua > 0 AND ${sqlQuaHetHan()} THEN qua ELSE 0 END`;

/** Điều kiện "chỉ các số này" (null = mọi dòng). */
const chi = (cot, ds) => (ds ? { sql: ` WHERE ${cot} IN (SELECT value FROM json_each(?))`, ts: [JSON.stringify(ds)] } : { sql: '', ts: [] });

async function docDong(sdt, dangKy) {
  const l = chi('phone', sdt);
  const cho = dangKy === 'cho' ? `${l.sql ? ' AND' : ' WHERE'} status = 'pending'` : '';
  return Promise.all([query(`SELECT * FROM pos_customers${l.sql} ORDER BY id`, l.ts), query(`SELECT * FROM pos_registrations${l.sql}${cho} ORDER BY id`, l.ts)]);
}

async function docKhach({ dangKy = 'cho', sdt = null } = {}) {
  const [khach, dk] = await docDong(sdt, dangKy);
  const me = sdt ? [...new Set([...khach, ...dk].map((d) => d.parent_phone).filter((p) => p && !sdt.includes(p)))] : [];
  const [khachMe, dkMe] = me.length ? await docDong(me, dangKy) : [[], []];
  const moiKhach = [...khach, ...khachMe];
  // `balance` trả quầy = số dùng được — màn Bán hàng đề nghị số trừ ví từ số này (BanHang/tinh.js chiaTra).
  const lVi = chi('phone', sdt && [...sdt, ...me]), lDiem = chi('customer_phone', sdt);
  const [dsVi, dsDiem, hang, khoa] = await Promise.all([
    query(`SELECT phone, ${SO_DU_DUNG} AS balance, total_topup, total_spent FROM pos_wallets${lVi.sql}`, [getNow(), ...lVi.ts]),
    query(`SELECT customer_phone, COALESCE(SUM(points), 0) AS points FROM pos_point_transactions${lDiem.sql || ' WHERE 1 = 1'}
      AND (expires_at IS NULL OR expires_at > ?) GROUP BY customer_phone`, [...lDiem.ts, getNow()]),
    hangNhieuKhach(query, getNow), dsDangKhoa()]);
  const vi = theoSdt(dsVi), diem = theoSdt(dsDiem, 'customer_phone');
  const ten = { ...Object.fromEntries([...dk, ...dkMe].map((r) => [r.phone, r.name])), ...Object.fromEntries(moiKhach.map((c) => [c.phone, c.name])) };
  // KHOA-KH-1: nhãn khoá cho quầy (KHÔNG lý do / hạn / người khoá). Mẹ đang khoá → dòng con thấy ví mẹ 0 (màn Thu tiền tự không mời trừ ví mẹ —
  // máy chủ vẫn chặn ở taoDon) + parent_khoa.
  const khoaSdt = new Set(moiKhach.filter((c) => khoa.has(Number(c.id))).map((c) => c.phone));

  const chung = (d) => {
    const me = d.parent_phone || null;
    const meKhoa = !!me && khoaSdt.has(me);
    return {
      name: d.name, phone: d.phone, notes: d.notes ?? null, parent_phone: me, parent_name: me ? ten[me] || null : null,
      relationship: d.relationship ?? null, balance: vi[d.phone]?.balance || 0, total_topup: vi[d.phone]?.total_topup || 0,
      total_spent: vi[d.phone]?.total_spent || 0, parent_balance: me && !meKhoa ? vi[me]?.balance || 0 : 0, parent_khoa: meKhoa, points: diem[d.phone]?.points || 0,
      membership: hang[d.phone] || null,
    };
  };
  const ra = new Map();
  for (const c of khach) {
    ra.set(c.phone, { id: c.id, ...chung(c), khoa: khoaSdt.has(c.phone), status: 'active', subscriptions: [], source: 'sx', is_synced: true, xung_ho: c.xung_ho ?? null,
      discount_type: c.discount_type || null, discount_value: c.discount_value || 0, discount_note: c.discount_note || null,
      address: c.address || null, ngay_sinh: c.ngay_sinh || null, customer_type: c.customer_type || null });
  }
  for (const r of dk) {
    if (ra.has(r.phone)) continue;
    ra.set(r.phone, { ...chung(r), khoa: false, source: 'pos', is_synced: false, is_pending: r.status === 'pending', registration_id: r.id,
      requested_product: r.requested_product, xung_ho: null, discount_type: null, discount_value: 0, discount_note: null,
      address: null, ngay_sinh: null, customer_type: null });
  }
  return [...ra.values()];
}

/** Phép so tên / số cho ô tìm (tab Khách và Bán hàng): gõ không dấu khớp mọi dấu; gõ có dấu khớp đúng dấu; số bỏ khoảng trắng, +84 → 0. */
function khopTim(q) {
  const s = String(q || '').trim().toLowerCase().normalize('NFC');
  let so = /^[\d\s.+-]+$/.test(s) ? s.replace(/\D/g, '') : s;
  if (/^84\d{9,}$/.test(so)) so = '0' + so.slice(2);
  const coDau = tenKhongDau(s) !== s;
  return ({ name, phone }) => {
    const ten = String(name || '').toLowerCase().normalize('NFC');
    return ten.includes(s) || (!coDau && tenKhongDau(ten).includes(s)) || (!!so && String(phone || '').includes(so));
  };
}

/** Khách + đăng ký (mọi trạng thái) khớp ô tìm → [{ phone, name, dangKy }]: khách trước, theo thứ tự tạo. MỘT hàm cho tìm ở Bán hàng (v2 /search) và tab Khách. */
async function timKhach(q) {
  const khop = khopTim(q);
  const [khach, dk] = await Promise.all([query('SELECT phone, name FROM pos_customers ORDER BY id'), query('SELECT phone, name FROM pos_registrations ORDER BY id')]);
  const co = new Set(khach.map((c) => c.phone));
  return [...khach.map((c) => ({ ...c, dangKy: false })), ...dk.filter((r) => !co.has(r.phone)).map((r) => ({ ...r, dangKy: true }))].filter(khop);
}

module.exports = { docKhach, timKhach, SO_DU_DUNG };
