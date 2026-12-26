/**
 * KHOP-TIEN-1 — TẦNG ĐẦY ĐỦ: sinh N đơn ngẫu nhiên có HẠT (cùng hạt → cùng đơn, máy nào cũng vậy), cùng dạng đơn cố định (don_co_dinh.js), tổ hợp
 * ưu đãi + cách trả mà người khó nghĩ ra (vd Giờ vàng + đợt + voucher + ví cùng một đơn). Lệch thì `rutGon` thử bỏ từng phần, giữ bản nhỏ nhất vẫn lệch.
 * Không vào npm test (phiếu): node cong_cu/khop/chay.js --so 500 --hat 7   ·   thêm --combo: mọi đơn có ít nhất một combo (COMBO-1c; không cờ → y các đơn cũ)
 */
const { voiMa, voiVoucher, tatHet, traChung } = require('./don_co_dinh.js');
const { COMBO } = require('./dung.js');

/** mulberry32 — bộ số giả ngẫu nhiên 32 bit, tất định theo hạt. */
function boSo(hat) {
  let a = hat >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Một đơn từ một "bộ chọn" — các lựa chọn là SỐ (để rút gọn và in lại được). */
function dungDon(ma, c) {
  const tp = (g) => (g.tp ? { topping: [{ mon: g.tp, phan: g.phan }] } : {});
  // COMBO-1c: { cb: 'K1', sl, chon: [{ d: thứ tự món đổi (0 = mặc định), tp, phan }] }
  const mon = (k, i, d) => (d ? { mon: COMBO[k].o[i].doi[d - 1].mon, ...(COMBO[k].o[i].doi[d - 1].co ? { co: 'lon' } : {}) } : {});
  const gio = c.gio.map((g) => (g.cb ? { combo: g.cb, sl: g.sl, chon: (g.chon || []).map((x, i) => ({ ...mon(g.cb, i, x.d), ...tp(x) })) } : { mon: g.mon, sl: g.sl, ...(g.co ? { co: 'lon' } : {}), ...tp(g) }));
  const don = { ma, ten: 'sinh ' + JSON.stringify(c), kenh: c.kenh, gio, chon: c,
    khach: c.khach === 'le' ? null : { ...(c.hang ? { hang: c.hang } : {}), ...(c.vi ? { vi: c.vi } : {}), ...(c.qua ? { qua: c.qua } : {}) } };
  if (c.kenh !== 'app') don.quay = { cach: c.cachQuay, ...(c.truVi ? { tru_vi: true } : {}), ...(c.dua ? { khach_dua: c.dua } : {}) };
  if (c.kenh !== 'quay') don.app = { cach_tra: c.cachApp };
  if (c.gv) don.gv = { A: c.gv };
  if (c.dot) don.dot = { C: c.dot };
  const coMa = c.ma, coVc = c.vc && don.khach;
  if (c.gv || c.dot || coMa || coVc) {
    don.truoc = async (K, kh) => {
      if (c.gv) await K.gioVang({ A: c.gv });
      if (c.dot) await K.dot({ C: c.dot });
      const m = coMa ? await voiMa(c.ma, c.maChung !== false)(K) : {};
      const v = coVc ? await voiVoucher(c.vc)(K, kh) : {};
      return { ma: m.ma, vouchers: v.vouchers, tt: { ma: m.tt?.ma || null, vouchers: v.tt?.vouchers || [] } };
    };
    don.sau = async (K) => { await tatHet(K); await traChung(K); };
  }
  return don;
}

/** Bộ chọn ngẫu nhiên — xác suất chọn để tổ hợp hiếm vẫn xuất hiện trong vài trăm đơn. */
function chonNgauNhien(r, coCombo = false) {
  const mot = (ds) => ds[Math.floor(r() * ds.length)];
  const co = (p) => r() < p;
  const soDong = 1 + Math.floor(r() * 3);
  const gio = [];
  for (let i = 0; i < soDong; i++) {
    const mon = mot(['A', 'A', 'B', 'C']);
    const g = { mon, sl: 1 + Math.floor(r() * 3) };
    if (mon === 'A' && co(0.3)) g.co = 1;
    if (co(0.3)) { g.tp = mot(['T1', 'T2']); g.phan = 1 + Math.floor(r() * 2); }
    gio.push(g);
  }
  if (coCombo) {
    const them = 1 + Math.floor(r() * 2);
    for (let i = 0; i < them; i++) {
      const cb = mot(Object.keys(COMBO));
      gio.splice(Math.floor(r() * (gio.length + 1)), 0, { cb, sl: 1 + Math.floor(r() * 3),
        chon: COMBO[cb].o.map((o) => ({ d: Math.floor(r() * (o.doi.length + 1)), ...(co(0.25) ? { tp: mot(['T1', 'T2']), phan: 1 + Math.floor(r() * 2) } : {}) })) });
    }
    if (co(0.3)) gio.splice(0, gio.length, ...gio.filter((g) => g.cb));   // có đơn CHỈ combo
  }
  const kenh = mot(['quay', 'quay', 'app', 'ca_hai']);
  const khach = kenh === 'quay' && co(0.25) ? 'le' : 'co';
  const c = { gio, kenh, khach };
  if (khach === 'co') {
    if (co(0.5)) c.hang = mot(['vang', 'kc']);
    if (co(0.4)) c.vi = mot([20250, 50000, 100000, 500000]);
    if (co(0.15)) c.qua = mot([10000, 20000]);
  }
  const coVi = khach === 'co' && (c.vi || c.qua);
  c.cachQuay = mot(['tien_mat', 'tien_mat', 'payos', 'ck_tay', 'thang']);
  if (coVi && co(0.6)) { c.truVi = 1; if (c.cachQuay === 'thang' || c.cachQuay === 'ck_tay') c.cachQuay = 'payos'; }
  if (c.cachQuay === 'tien_mat' && co(0.3)) c.dua = 500000;
  c.cachApp = coVi ? mot(['vi_qr', 'qr', 'vi']) : 'qr';
  if (c.cachApp === 'vi' && !(Number(c.vi || 0) >= 500000)) c.cachApp = 'vi_qr';   // ví nhỏ không trả hết được cả đơn
  if (co(0.2)) c.gv = mot([{ pt: 20 }, { gia: 30000 }]);
  if (co(0.2)) c.dot = mot([{ pt: 15, cong_hang: true }, { pt: 30, cong_hang: false }]);
  if (co(0.25)) { c.ma = mot([{ loai: 'percent', gia_tri: 10, tran: 8000 }, { loai: 'fixed', gia_tri: 15000 }, { loai: 'percent', gia_tri: 20, mot_mon: 'A' }]); if (co(0.3)) c.maChung = false; }
  if (khach === 'co' && co(0.25)) c.vc = mot([[{ loai: 'fixed', gia_tri: 10000 }], [{ loai: 'percent', gia_tri: 10 }], [{ loai: 'fixed', gia_tri: 7000 }, { loai: 'percent', gia_tri: 5 }]]);
  if (c.ma && c.ma.mot_mon && !gio.some((g) => g.mon === 'A')) delete c.ma;   // mã một món cần món đó trong giỏ
  if (coCombo) {   // đơn combo tới hơn 500.000đ: tờ tiền / ví phải đủ trả; có trừ tài khoản thì không nhập tiền khách đưa (ví có thể đủ trả hết — trả một phần + đưa dư: CB19)
    if (c.cachApp === 'vi') c.vi = 2000000;
    if (c.truVi) delete c.dua;
    else if (c.dua) c.dua = 2000000;
  }
  return c;
}

function sinh(n, hat, coCombo = false) {
  const r = boSo(hat);
  return Array.from({ length: n }, (_, i) => dungDon(`S${String(i + 1).padStart(3, '0')}`, chonNgauNhien(r, coCombo)));
}

/** Các bản nhỏ hơn của một bộ chọn (bỏ một dòng, bớt số lượng, bỏ một ưu đãi / cách trả phụ) — dùng cho rút gọn. */
function nhoHon(c) {
  const ra = [];
  if (c.gio.length > 1) c.gio.forEach((_, i) => ra.push({ ...c, gio: c.gio.filter((x, j) => j !== i) }));
  c.gio.forEach((g, i) => {
    if (g.sl > 1) ra.push({ ...c, gio: c.gio.map((x, j) => (j === i ? { ...x, sl: 1 } : x)) });
    if (g.tp) ra.push({ ...c, gio: c.gio.map((x, j) => (j === i ? { mon: x.mon, sl: x.sl, ...(x.co ? { co: 1 } : {}) } : x)) });
    if (g.cb) (g.chon || []).forEach((x, k) => { if (x.d || x.tp) ra.push({ ...c, gio: c.gio.map((y, j) => (j === i ? { ...y, chon: y.chon.map((z, t) => (t === k ? { d: 0 } : z)) } : y)) }); });
    if (g.co) ra.push({ ...c, gio: c.gio.map((x, j) => (j === i ? { ...x, co: 0 } : x)) });
  });
  for (const k of ['gv', 'dot', 'ma', 'vc', 'qua', 'hang', 'dua']) if (c[k]) { const x = { ...c }; delete x[k]; ra.push(x); }
  if (c.kenh === 'ca_hai') ra.push({ ...c, kenh: 'quay' }, { ...c, kenh: 'app' });
  return ra;
}

/** Rút gọn: lặp — thử từng bản nhỏ hơn, bản nào vẫn còn `conLech` thì giữ. `conLech(don) → Promise<bool>`. Trả bộ chọn nhỏ nhất tìm được. */
async function rutGon(c, conLech, toiDa = 40) {
  let hien = c;
  for (let lan = 0, doi = true; doi && lan < toiDa; lan++) {
    doi = false;
    for (const x of nhoHon(hien)) {
      if (await conLech(dungDon('RG', x))) { hien = x; doi = true; break; }
    }
  }
  return hien;
}

module.exports = { sinh, boSo, chonNgauNhien, dungDon, nhoHon, rutGon };
