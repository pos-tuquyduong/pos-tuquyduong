#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ LAM-TRON-1a — làm tròn TIỀN MẶT tới 1.000đ (chủ quán 16.12): khách có tài khoản luôn tròn LÊN, phần lẻ vào ví (loại `tien_le`, gắn đơn)
 *  CÙNG giao dịch; khách vãng lai lẻ 1–500 tròn XUỐNG (quán bớt), 501–999 tròn LÊN = "tiền thừa chờ nhận" (`cho`, mã bill in sẵn). Chỉ phần tiền
 *  mặt cuối cùng; CK / QR / ví / nạp / gift không làm tròn. Huỷ: khách nhận lại đúng số đã trả (phần đã vào ví để nguyên). Két = tiền thật thu.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có utils/lamTron.js, cột lam_tron / tien_le_trang_thai, loại ví tien_le). Xanh ngay từ đầu = vô giá trị (K3).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_LAMTRON1.js [--may-chu <thư mục server>]
 *  --may-chu: chạy trên bản sao (viec/LAM-TRON-1/dot_bien.py) — phần quầy đọc <may-chu>/../client/src.
 *  Khuôn thu_HUYLIEN2.js (database.js + libsql thật trên kho TẠM, SX giả). Mọi số mong đợi viết TAY (42.750 → 43.000 …) — không chép công thức (K3).
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const CLIENT = path.join(MAY_CHU, '..', 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_lamtron1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');

const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
process.env.JWT_SECRET = 'thu_lamtron1_' + Date.now();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const khong = (...ten) => ten.forEach((t) => k(`${t} (không có đơn / hàm để soi)`, false));
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const J = (x) => String(JSON.stringify(x) ?? 'undefined');
const PIN = '4826';
const nap = async (p) => { try { return await import(pathToFileURL(p).href); } catch (e) { return { loiNap: e.message }; } };
const napCjs = (p) => { try { return require(p); } catch (e) { return { loiNap: e.message }; } };

// Bảng làm tròn viết TAY: [tiền mặt, vào ví?, lam_tron, trạng thái]
const BANG = [
  [42750, true, 250, 'vao_vi'], [42250, true, 750, 'vao_vi'], [42500, true, 500, 'vao_vi'], [42501, true, 499, 'vao_vi'], [999, true, 1, 'vao_vi'],
  [42000, true, 0, null], [1000, true, 0, null],
  [42750, false, 250, 'cho'], [42250, false, -250, null], [42500, false, -500, null], [42501, false, 499, 'cho'], [42499, false, -499, null],
  [999, false, 1, 'cho'], [500, false, -500, null], [501, false, 499, 'cho'], [1, false, -1, null], [42000, false, 0, null], [1000, false, 0, null],
];

async function main() {
  // ── [A] Hàm thuần: máy chủ + bản sao quầy cho cùng kết quả trên bảng viết tay ──
  muc('[A] lamTronTienMat — máy chủ (utils/lamTron.js) và quầy (BanHang/tinh.js) đúng bảng viết tay');
  const LT = napCjs(path.join(MAY_CHU, 'utils', 'lamTron.js'));
  const T = await nap(path.join(CLIENT, 'pages', 'BanHang', 'tinh.js'));
  const hamMC = typeof LT.lamTronTienMat === 'function' ? LT.lamTronTienMat : null;
  const hamQ = typeof T.lamTronTienMat === 'function' ? T.lamTronTienMat : null;
  k('A0 nạp được hàm máy chủ + hàm quầy', !!hamMC && !!hamQ, `${LT.loiNap || ''} ${T.loiNap || ''} mc=${!!hamMC} q=${!!hamQ}`);
  if (hamMC && hamQ) {
    const sai = BANG.filter(([tm, vi, lt, tt]) => { const a = hamMC(tm, { vaoVi: vi }), b = hamQ(tm, { vaoVi: vi });
      return a.lam_tron !== lt || a.trang_thai !== tt || b.lam_tron !== lt || b.trang_thai !== tt; });
    k(`A1 ${BANG.length} ca (ngưỡng 500 / 501, 999, 1.000, tròn sẵn) — máy chủ = quầy = số viết tay`, sai.length === 0, J(sai.slice(0, 3)));
    const md = hamMC(42750);
    k('A2 không truyền vaoVi = khách vãng lai (+250 chờ nhận) — giá trị mặc định khoá', md.lam_tron === 250 && md.trang_thai === 'cho', J(md));
    k('A3 tiền mặt 0 → không làm tròn', hamMC(0, { vaoVi: true }).lam_tron === 0 && hamMC(0).lam_tron === 0, J(hamMC(0)));
    k('A4 hằng số có tên một chỗ: DON_VI_LAM_TRON 1000, NGUONG_TRON_XUONG 500', LT.DON_VI_LAM_TRON === 1000 && LT.NGUONG_TRON_XUONG === 500, J([LT.DON_VI_LAM_TRON, LT.NGUONG_TRON_XUONG]));
    const tmQ = typeof T.tienMatQuay === 'function' ? T.tienMatQuay : null;
    const to = tmQ && typeof T.danhSachTo === 'function' ? T.danhSachTo(tmQ(42750, { vaoVi: true })).map((t) => t.dua) : null;
    k('A5 tiền mặt quầy: 42.750 có TK → tờ [43.000 đúng tiền, 50.000, 100.000, 200.000]; vãng lai 42.250 → 42.000; nạp / gift (khongTron) 42.750 giữ nguyên',
      J(to) === J([43000, 50000, 100000, 200000]) && tmQ(42250) === 42000 && tmQ(42750, { khongTron: true }) === 42750, J([to, tmQ && tmQ(42250), tmQ && tmQ(42750, { khongTron: true })]));
    const thuTien = fs.readFileSync(path.join(CLIENT, 'pages', 'BanHang', 'ThuTien.jsx'), 'utf8');
    k('A6 ThuTien.jsx: tờ tiền / đủ tiền / trả lại theo số đã tròn (tienMatQuay → tm), không còn theo phaiTra thô',
      /tienMatQuay\(phaiTra/.test(thuTien) && /danhSachTo\(tm\)/.test(thuTien) && !/(danhSachTo|duDuoc|traLai|conThieu)\(phaiTra/.test(thuTien), (thuTien.match(/.{0,20}(danhSachTo|duDuoc)\([a-zA-Z]+.{0,10}/g) || []).join(' | '));
  } else khong('A1', 'A2', 'A3', 'A4', 'A5', 'A6');

  // ── Dựng máy chủ thật trên kho tạm ──
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);
  const { getNow, addDaysToDateString } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  const duongSX = require.resolve(path.join(MAY_CHU, 'utils', 'sxApi.js'));
  const sxThat = require(duongSX);
  const sxGia = async () => ({ ok: true });
  require.cache[duongSX].exports = { ...sxThat, isSxConfigured: () => true, checkStock: async () => ({ sufficient: true, stock: 999 }),
    outStockFIFO: sxGia, inStockReturn: sxGia, callSxApi: sxGia };
  const app = express();
  app.use(express.json());
  for (const [u, f] of [['orders', 'orders'], ['wallets', 'wallets'], ['thanh-toan', 'thanh-toan'], ['hoa-don', 'hoaDon'], ['tiers', 'tiers']]) {
    app.use('/api/pos/' + u, require(path.join(MAY_CHU, 'routes', f + '.js')));
  }
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos`;
  const doiSoat = require(path.join(MAY_CHU, 'utils', 'doiSoat.js'));
  const { tienDaTraTheoDong } = require(path.join(MAY_CHU, 'utils', 'tienDaTra.js'));
  const manKhach = require(path.join(MAY_CHU, 'utils', 'manKhach.js'));
  noiLai();

  const mot = (sql, a = []) => db.queryOne(sql, a);
  const tk = {};
  tk.owner = jwt.sign({ userId: (await mot("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1")).id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  for (const v of ['manager', 'staff']) {
    const id = Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", ['lt1_' + v, 'lt1_' + v, v])).lastInsertRowid);
    tk[v] = jwt.sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  }
  await db.run(`INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu', ?)`, [await bcrypt.hash(PIN, 4), getNow()]);
  const goi = async (method, url, body, the = tk.staff) => {
    imLang();
    try {
      const r = await fetch(goc + url, { method, body: body ? JSON.stringify(body) : undefined, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + the } });
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return { ...j, status: r.status };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r?.status}${r?.code ? ' · ' + r.code : ''}${r?.error ? ' · ' + r.error : ''}`;
  for (const [key, v] of [['loyalty_enabled', 'false'], ['flash_enabled', 'false'], ['thanh_toan_payos_bat_buoc', '0'], ['signup_enabled', '0'],
    ['nhandiem_enabled', '0'], ['nhandiem_han_gio', '24']]) {
    await db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [key, v]);
  }
  const sp = await mot('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 1');
  const gia = (g) => db.run('UPDATE pos_products SET price = ? WHERE id = ?', [g, sp.id]);
  const mon = () => [{ product_id: sp.id, sx_product_type: sp.sx_product_type, sx_product_id: sp.sx_product_id, quantity: 1 }];
  let soSdt = 0;
  const khach = async (napVi = 0) => {
    const sdt = '0937' + String(700000 + (++soSdt));
    await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Khách ' + sdt, getNow()]);
    if (napVi) await goi('POST', '/wallets/topup', { phone: sdt, amount: napVi }, tk.owner);
    await goi('POST', '/thanh-toan/pin', { phone: sdt, pin: '1357', pin_lai: '1357' });
    return sdt;
  };
  const soDu = async (sdt) => Number((await mot('SELECT balance FROM pos_wallets WHERE phone = ?', [sdt]))?.balance || 0);
  const don = (id) => mot('SELECT * FROM pos_orders WHERE id = ?', [id]);
  const dongLe = (id) => db.query("SELECT type, amount, balance_after, customer_phone FROM pos_balance_transactions WHERE order_id = ? AND type IN ('tien_le', 'tien_thua') ORDER BY id", [id]);
  const soMa = async (id) => Number((await mot('SELECT COUNT(*) AS n FROM pos_signup_codes WHERE order_id = ?', [id])).n);
  /** Bán một ly giá `g` qua phiên quầy. o: { sdt, cach ('tien_mat' | 'ck_tay' | 'tai_khoan'), truTK, khachDua (undefined = không gửi) } → { phien, chot, order }. */
  const ban = async (g, o = {}) => {
    await gia(g);
    const cach = o.cach || 'tien_mat';
    const p = await goi('POST', '/thanh-toan/phien', { cach, don: { customer_name: 'Khách LT', ...(o.sdt ? { customer_phone: o.sdt } : {}), items: mon() },
      ...(o.truTK ? { tru_tai_khoan: true, pin: '1357' } : {}) });
    if (p.status !== 200) return { phien: p, chot: null, order: null };
    let c;
    if (cach === 'ck_tay') c = await goi('POST', `/thanh-toan/phien/${p.phien.id}/xac-nhan-tay`, { ly_do: 'Khách CK, đã thấy tiền về tài khoản' }, tk.manager);
    else c = await goi('POST', `/thanh-toan/phien/${p.phien.id}/chot`, o.khachDua === undefined ? {} : { cash_received: o.khachDua });
    return { phien: p, chot: c, order: c?.order?.id ? await don(c.order.id) : null };
  };

  // ── [B] Bán ──
  muc('[B] Bán qua phiên quầy — làm tròn phần tiền mặt, ghi đơn + ví cùng giao dịch');
  const homNay = getNow().slice(0, 10);
  const ky = async () => (await doiSoat.tongHop(homNay, homNay).catch((e) => ({ loi: e.message })));
  const ds0 = await ky();

  // B1 vãng lai 42.750 → +250 chờ nhận, chốt KHÔNG gửi cash_received
  const v1 = await ban(42750);
  k('B1 vãng lai 42.750: /phien báo con_lai 42.750 + lam_tron +250 (quầy vẽ 43.000)', v1.phien.phien?.con_lai === 42750 && v1.phien.phien?.lam_tron === 250, J(v1.phien.phien));
  k('B1b đơn: total 42.750, cash_amount 42.750, lam_tron +250, trạng thái cho', v1.order?.total === 42750 && v1.order?.cash_amount === 42750
    && v1.order?.lam_tron === 250 && v1.order?.tien_le_trang_thai === 'cho', moTa(v1.chot) + ' ' + J(v1.order && { t: v1.order.total, c: v1.order.cash_amount, l: v1.order.lam_tron, s: v1.order.tien_le_trang_thai }));
  k('B1c chốt không gửi tiền khách đưa → khách đưa 43.000, trả lại 0 (không âm)', v1.order?.cash_received === 43000 && v1.order?.change_amount === 0,
    J(v1.order && [v1.order.cash_received, v1.order.change_amount]));
  k('B1d đơn chờ nhận có ĐÚNG một mã bill', v1.order && (await soMa(v1.order.id)) === 1, String(v1.order && await soMa(v1.order.id)));
  k('B1e kết quả chốt mang lam_tron + tien_le_trang_thai cho quầy in', v1.chot?.order?.lam_tron === 250 && v1.chot?.order?.tien_le_trang_thai === 'cho', J(v1.chot?.order && { l: v1.chot.order.lam_tron, s: v1.chot.order.tien_le_trang_thai }));

  // B2 vãng lai 42.250 → −250, khách đưa đúng 42.000 phải QUA
  const v2 = await ban(42250, { khachDua: 42000 });
  k('B2 vãng lai 42.250, khách đưa 42.000 → chốt 200 (gốc chặn TIEN_KHACH_DUA_THIEU)', v2.chot?.status === 200, moTa(v2.chot));
  k('B2b đơn: cash_amount 42.250, lam_tron −250, trạng thái null, không mã thêm, trả lại 0', v2.order?.cash_amount === 42250 && v2.order?.lam_tron === -250
    && v2.order?.tien_le_trang_thai === null && v2.order?.change_amount === 0, J(v2.order && [v2.order.cash_amount, v2.order.lam_tron, v2.order.tien_le_trang_thai, v2.order.change_amount]));
  // B3 ngưỡng ngay trên / dưới 501
  const v3 = await ban(42501), v4 = await ban(42499, { khachDua: 42000 });
  k('B3 vãng lai 42.501 → +499 chờ; 42.499 → −499 (ngưỡng ngay trên / dưới)', v3.order?.lam_tron === 499 && v3.order?.tien_le_trang_thai === 'cho'
    && v4.order?.lam_tron === -499 && v4.order?.tien_le_trang_thai === null, J([v3.order?.lam_tron, v3.order?.tien_le_trang_thai, v4.order?.lam_tron, moTa(v4.chot)]));
  // B4 khách đưa thiếu theo số tròn
  await gia(42750);
  const p5 = await goi('POST', '/thanh-toan/phien', { cach: 'tien_mat', don: { customer_name: 'Khách LT', items: mon() } });
  const c5 = await goi('POST', `/thanh-toan/phien/${p5.phien?.id}/chot`, { cash_received: 42750 });
  k('B4 vãng lai 42.750, khách đưa 42.750 (thiếu so với 43.000) → 400 TIEN_KHACH_DUA_THIEU', c5.status === 400 && c5.code === 'TIEN_KHACH_DUA_THIEU', moTa(c5));
  const c5b = await goi('POST', `/thanh-toan/phien/${p5.phien?.id}/chot`, { cash_received: 50000 });
  const o5 = c5b.order?.id ? await don(c5b.order.id) : null;
  k('B4b cùng phiên, khách đưa 50.000 → 200, trả lại 7.000', c5b.status === 200 && o5?.change_amount === 7000 && o5?.cash_received === 50000, moTa(c5b) + ' ' + J(o5 && [o5.cash_received, o5.change_amount]));

  // B5 khách có tài khoản: tròn LÊN, lẻ vào ví cùng giao dịch
  const a1 = await khach();
  const t1 = await ban(42750, { sdt: a1, khachDua: 50000 });
  const dl1 = t1.order ? await dongLe(t1.order.id) : [];
  k('B5 có TK 42.750: lam_tron +250 vao_vi, ví +250, MỘT dòng tien_le +250 gắn đơn', t1.order?.lam_tron === 250 && t1.order?.tien_le_trang_thai === 'vao_vi'
    && (await soDu(a1)) === 250 && dl1.length === 1 && dl1[0].type === 'tien_le' && dl1[0].amount === 250 && dl1[0].customer_phone === a1,
  moTa(t1.chot) + ' ' + J([t1.order?.lam_tron, t1.order?.tien_le_trang_thai, await soDu(a1), dl1]));
  k('B5b có TK: trả lại 7.000 (50.000 − 43.000), không mã bill tiền thừa bắt buộc', t1.order?.change_amount === 7000, J(t1.order?.change_amount));
  k('B5c kết quả chốt mang so_du_vi_sau = 250', t1.chot?.order?.so_du_vi_sau === 250, J(t1.chot?.order?.so_du_vi_sau));
  const lsv = napCjs(path.join(MAY_CHU, 'utils', 'lichSuVi.js'));
  const ls = typeof lsv.lichSuVi === 'function' ? await lsv.lichSuVi(a1, 1).catch((e) => ({ loi: e.message })) : { loi: lsv.loiNap };
  const ls1 = (ls.data || []).filter((d) => d.so_tien === 250);
  // LAM-TRON-1b (chủ quán duyệt): câu lịch sử ví máy chủ viết sẵn "Tiền lẻ đơn #<số bill>" (số bill = đuôi mã đơn)
  k('B5d GET /vi (lichSuVi) của khách: MỘT dòng loai tien_le +250 "Tiền lẻ đơn #<số bill>", ma_don = mã đơn', ls1.length === 1 && ls1[0].loai === 'tien_le'
    && !!t1.order?.code && ls1[0].ghi_chu === `Tiền lẻ đơn #${t1.order.code.split('-').pop()}` && ls1[0].ma_don === t1.order.code, J(ls.loi || ls.data));
  for (const [g, lt] of [[42250, 750], [42500, 500], [42501, 499], [999, 1]]) {
    const a = await khach();
    const t = await ban(g, { sdt: a });
    k(`B6 có TK ${g.toLocaleString('vi-VN')} → +${lt} vào ví (ví = ${lt})`, t.order?.lam_tron === lt && t.order?.tien_le_trang_thai === 'vao_vi' && (await soDu(a)) === lt,
      moTa(t.chot) + ' ' + J([t.order?.lam_tron, await soDu(a)]));
  }
  // B7 tròn sẵn
  const a7 = await khach();
  const t7 = await ban(42000, { sdt: a7 }), v7 = await ban(42000);
  k('B7 tròn sẵn 42.000 (có TK + vãng lai): lam_tron 0, không dòng ví, ví 0', t7.order?.lam_tron === 0 && v7.order?.lam_tron === 0 && t7.order?.tien_le_trang_thai === null
    && (await dongLe(t7.order?.id)).length === 0 && (await soDu(a7)) === 0, J([t7.order?.lam_tron, v7.order?.lam_tron, await soDu(a7)]));
  // B8 ví + tiền mặt: chỉ phần tiền mặt làm tròn
  const a8 = await khach(30000);
  const t8 = await ban(42750, { sdt: a8, truTK: true });
  k('B8 ví 30.000 + tiền mặt 12.750 → làm tròn +250 trên phần tiền mặt; ví sau = 250', t8.phien.phien?.con_lai === 12750 && t8.phien.phien?.lam_tron === 250
    && t8.order?.cash_amount === 12750 && t8.order?.lam_tron === 250 && (await soDu(a8)) === 250, moTa(t8.phien) + ' ' + moTa(t8.chot) + ' ' + J([t8.order?.cash_amount, t8.order?.lam_tron, await soDu(a8)]));
  // B9 không tiền mặt: CK xác nhận tay, trả đủ tài khoản
  const a9 = await khach();
  const t9 = await ban(42750, { sdt: a9, cach: 'ck_tay' });
  k('B9 CK (xác nhận tay) 42.750: phiên lam_tron 0, đơn lam_tron NULL, ví không đổi', t9.chot?.status === 200 && t9.order?.lam_tron == null
    && !t9.phien.phien?.lam_tron && (await soDu(a9)) === 0, moTa(t9.chot) + ' ' + J([t9.order?.lam_tron, t9.phien.phien?.lam_tron]));
  const a10 = await khach(50000);
  const t10 = await ban(42750, { sdt: a10, cach: 'tai_khoan', truTK: true });
  k('B10 trả đủ tài khoản 42.750: lam_tron NULL, ví còn 7.250 (K5)', t10.chot?.status === 200 && t10.order?.lam_tron == null && (await soDu(a10)) === 7250,
    moTa(t10.chot) + ' ' + J([t10.order?.lam_tron, await soDu(a10)]));
  // B11 đường thẳng POST /orders (tiền mặt) đi CÙNG chỗ làm tròn
  await gia(42750);
  const r11 = await goi('POST', '/orders', { customer_name: 'Khách LT', items: mon(), payment_method: 'cash', cash_amount: 42750, cash_received: 43000 });
  const o11 = r11.order?.id ? await don(r11.order.id) : null;
  k('B11 POST /orders thẳng, vãng lai 42.750 → lam_tron +250 cho, trả lại 0', o11?.lam_tron === 250 && o11?.tien_le_trang_thai === 'cho' && o11?.change_amount === 0,
    moTa(r11) + ' ' + J(o11 && [o11.lam_tron, o11.tien_le_trang_thai, o11.change_amount]));
  // B11b đường thẳng cùng cổng "khách đưa đủ số ĐÃ TRÒN" của chốt phiên (soát vòng 1: trả lại −250); B11c (K5) đưa đúng số tròn xuống thì qua
  const soDon = async () => Number((await mot('SELECT COUNT(*) AS n FROM pos_orders')).n);
  const truocB11b = await soDon();
  const r11b = await goi('POST', '/orders', { customer_name: 'Khách LT', items: mon(), payment_method: 'cash', cash_amount: 42750, cash_received: 42750 });
  k('B11b POST /orders vãng lai 42.750, khách đưa 42.750 (thiếu so với 43.000) → 400 TIEN_KHACH_DUA_THIEU, không đơn nào ghi',
    r11b.status === 400 && r11b.code === 'TIEN_KHACH_DUA_THIEU' && (await soDon()) === truocB11b, moTa(r11b));
  // B11d ngưỡng (soát vòng 2): thiếu ĐÚNG 1đ so với số đã tròn vẫn chặn (B11 = đưa đúng bằng 43.000 → qua)
  const r11d = await goi('POST', '/orders', { customer_name: 'Khách LT', items: mon(), payment_method: 'cash', cash_amount: 42750, cash_received: 42999 });
  k('B11d POST /orders vãng lai 42.750, khách đưa 42.999 (thiếu 1đ so với 43.000) → 400 TIEN_KHACH_DUA_THIEU, không đơn nào ghi',
    r11d.status === 400 && r11d.code === 'TIEN_KHACH_DUA_THIEU' && (await soDon()) === truocB11b, moTa(r11d));
  await gia(42250);
  const r11c = await goi('POST', '/orders', { customer_name: 'Khách LT', items: mon(), payment_method: 'cash', cash_amount: 42250, cash_received: 42000 });
  const o11c = r11c.order?.id ? await don(r11c.order.id) : null;
  k('B11c (K5) POST /orders vãng lai 42.250, khách đưa 42.000 (đúng số tròn xuống) → 200, trả lại 0', r11c.status === 200 && o11c?.lam_tron === -250 && o11c?.change_amount === 0,
    moTa(r11c) + ' ' + J(o11c && [o11c.lam_tron, o11c.change_amount]));
  // B12 đơn nạp tiền mặt không làm tròn (X9)
  const nId = Number((await db.run("INSERT INTO pos_goi_nap (ten, khach_tra, vao_tk, is_active, thu_tu, created_at, updated_at) VALUES ('Nạp lẻ', 100500, 100500, 1, 0, ?, ?)", [getNow(), getNow()])).lastInsertRowid);
  const a12 = await khach();
  const r12 = await goi('POST', '/orders', { customer_name: 'Khách LT', customer_phone: a12, goi_nap_id: nId, items: [], payment_method: 'cash', cash_amount: 100500 });
  const o12 = r12.order?.id ? await don(r12.order.id) : null;
  k('B12 (K5) nạp 100.500 tiền mặt: đơn tạo, lam_tron NULL, ví = 100.500 đúng gói', r12.status === 200 && o12?.lam_tron == null && (await soDu(a12)) === 100500,
    moTa(r12) + ' ' + J([o12?.lam_tron, await soDu(a12)]));
  // B12b / B12c (X9, soát vòng 1): PHIÊN tiền mặt bán gói nạp / gift card giá lẻ — không làm tròn ở phiên (cùng vị từ donKhongLamTron với taoDonGoc)
  const banPhien = async (d, khachDua) => {
    const p = await goi('POST', '/thanh-toan/phien', { cach: 'tien_mat', don: d });
    const c = p.status === 200 ? await goi('POST', `/thanh-toan/phien/${p.phien.id}/chot`, { cash_received: khachDua }) : null;
    return { phien: p, chot: c, order: c?.order?.id ? await don(c.order.id) : null };
  };
  const a12b = await khach();
  const p12b = await banPhien({ customer_name: 'Khách LT', customer_phone: a12b, goi_nap_id: nId, items: [] }, 100500);
  k('B12b (X9) phiên tiền mặt nạp 100.500 (có TK): /phien lam_tron 0, khách đưa 100.500 → chốt 200, đơn lam_tron NULL, ví 100.500',
    p12b.phien.phien?.lam_tron === 0 && p12b.chot?.status === 200 && p12b.order?.lam_tron == null && (await soDu(a12b)) === 100500,
    moTa(p12b.chot || p12b.phien) + ' ' + J([p12b.phien.phien?.lam_tron, p12b.order?.lam_tron, await soDu(a12b)]));
  const mgId = Number((await db.run("INSERT INTO pos_gift_card_menh_gia (ten, khach_tra, vao_tk, is_active, thu_tu, created_at, updated_at) VALUES ('Gift lẻ', 100500, 100500, 1, 0, ?, ?)",
    [getNow(), getNow()])).lastInsertRowid);
  const p12c = await banPhien({ customer_name: 'Khách LT', gift_card: { menh_gia_id: mgId, so_luong: 1 }, items: [] }, 100500);
  k('B12c (X9) phiên tiền mặt gift card 100.500 (vãng lai): /phien lam_tron 0, khách đưa 100.500 → chốt 200, đơn lam_tron NULL',
    p12c.phien.phien?.lam_tron === 0 && p12c.chot?.status === 200 && !!p12c.order && p12c.order.lam_tron == null,
    moTa(p12c.chot || p12c.phien) + ' ' + J([p12c.phien.phien?.lam_tron, p12c.order?.lam_tron]));
  // B13 đơn cũ (trước làm tròn) đọc như cũ
  await gia(42750);
  // đơn ghi trước làm tròn: hai cột mới NULL (dựng bằng đơn thường rồi xoá hai cột — gốc chưa có cột thì bỏ qua)
  const r13 = await goi('POST', '/orders', { customer_name: 'Khách cũ', items: mon(), payment_method: 'cash', cash_amount: 42750 });
  if (r13.order?.id) await db.run('UPDATE pos_orders SET lam_tron = NULL, tien_le_trang_thai = NULL, change_amount = 0 WHERE id = ?', [r13.order.id]).catch(() => {});
  const o13 = r13.order?.id ? await don(r13.order.id) : null;

  // ── [C] Hoá đơn ──
  muc('[C] Hoá đơn — dòng làm tròn, THANH TOÁN, tiền lẻ vào ví / tiền thừa, ô mã luôn in khi có tiền thừa');
  const hd = async (id) => (await goi('GET', `/hoa-don/${id}`)).hoa_don || {};
  const H = await nap(path.join(CLIENT, 'utils', 'hoaDon.js'));
  const to = (h) => (typeof H.dungHoaDon === 'function' ? H.dungHoaDon(h, {}, { lien: 'khach' }) : null);
  const dongCo = (t, khoa) => [...(t?.tien || []), ...(t?.thanh_toan || [])].find((d) => d.khoa === khoa);
  if (v1.order) {
    const h = await hd(v1.order.id), t = to(h);
    k('C1 máy chủ: vãng lai +250 → lam_tron { so_tien 250, thanh_toan 43.000, trang_thai cho }, ô mã tien_thua 250', h.lam_tron?.so_tien === 250
      && h.lam_tron?.thanh_toan === 43000 && h.lam_tron?.trang_thai === 'cho' && h.ma_nhan_diem?.tien_thua === 250, J([h.lam_tron, h.ma_nhan_diem]));
    // LAM-TRON-1b (chủ quán duyệt): dòng tiền thừa ghi giờ hết hạn thật "trước HH:mm dd/mm"; ô mã in 2 nhóm 4 số
    k('C1b tờ: "Làm tròn (tiền mặt) +250đ", "THANH TOÁN 43.000đ", tiền mặt 43.000đ, dòng tiền thừa (giờ hết hạn), ô mã in dù không điểm / không ưu đãi', !!t
      && dongCo(t, 'lam_tron')?.tien === '+250đ' && /Làm tròn \(tiền mặt\)/.test(dongCo(t, 'lam_tron')?.ten || '') && dongCo(t, 'phai_tra')?.tien === '43.000đ'
      && dongCo(t, 'tm')?.tien === '43.000đ' && /Tiền thừa \+250đ/.test(dongCo(t, 'tien_thua')?.ten || '') && /trước \d{2}:\d{2} \d{2}\/\d{2}/.test(dongCo(t, 'tien_thua')?.ten || '')
      && String(t.ma_diem?.ma).replace(' ', '') === h.ma_nhan_diem?.ma, J(t && { tien: t.tien, tt: t.thanh_toan, ma: t.ma_diem }));
  } else khong('C1', 'C1b');
  if (v2.order) {
    const h = await hd(v2.order.id), t = to(h);
    k('C2 vãng lai −250: "Làm tròn (tiền mặt) −250đ", THANH TOÁN 42.000đ, tiền mặt 42.000đ, không dòng tiền thừa', h.lam_tron?.so_tien === -250 && !!t
      && dongCo(t, 'lam_tron')?.tien === '−250đ' && dongCo(t, 'phai_tra')?.tien === '42.000đ' && dongCo(t, 'tm')?.tien === '42.000đ' && !dongCo(t, 'tien_thua'),
    J([h.lam_tron, t?.tien, t?.thanh_toan]));
  } else khong('C2');
  if (t1.order) {
    const h = await hd(t1.order.id), t = to(h);
    k('C3 có TK: "Tiền lẻ cộng vào ví +250đ" + "Số dư ví sau đơn 250đ"', h.lam_tron?.trang_thai === 'vao_vi' && h.lam_tron?.so_du_vi_sau === 250 && !!t
      && dongCo(t, 'tien_le_vi')?.tien === '+250đ' && dongCo(t, 'so_du_vi')?.tien === '250đ', J([h.lam_tron, t?.thanh_toan]));
  } else khong('C3');
  for (const [ten, o] of [['tròn sẵn 42.000', v7.order], ['CK', t9.order], ['đơn cũ', o13]]) {
    if (!o) { k(`C4 (K5) ${ten}: có đơn để soi`, false, 'không tạo được đơn'); continue; }
    const h = await hd(o.id), t = to(h);
    k(`C4 (K5) ${ten}: không khoá lam_tron, tờ không dòng làm tròn / THANH TOÁN`, !('lam_tron' in h) && !!t && !dongCo(t, 'lam_tron') && !dongCo(t, 'phai_tra'), J(h.lam_tron));
  }

  // ── [D] Đối soát két ──
  muc('[D] Đối soát — két tiền mặt = tiền thật thu; khối làm tròn');
  const ds1 = await ky();
  // Tiền mặt bán từ ds0 tới đây (viết tay): v1 43.000 + v2 42.000 + v3 43.000 + v4 42.000 + o5 43.000 + t1 43.000 + B6 (43.000 + 43.000 + 43.000 + 1.000)
  //   + t7 42.000 + v7 42.000 + t8 13.000 + B11 43.000 + B11c 42.000 + B12 100.500 + B12b 100.500 + B12c 100.500 + đơn cũ 42.750 (không cột lam_tron) = 936.250
  //   (B11b bị chặn — không đơn)
  const banTay = 43000 + 42000 + 43000 + 42000 + 43000 + 43000 + 43000 + 43000 + 43000 + 1000 + 42000 + 42000 + 13000 + 43000 + 42000 + 100500 + 100500 + 100500
    + 42750;
  k('D1 két tiền mặt "bán" tăng đúng tổng tiền thật thu (viết tay)', !ds0.loi && !ds1.loi && ds1.tien_mat.ban - ds0.tien_mat.ban === banTay,
    J([ds0.loi || ds1.loi, ds1.tien_mat?.ban - ds0.tien_mat?.ban, banTay]));
  // Khối làm tròn (viết tay): quán bớt 250 + 499 + B11c 250 = 999; vào ví 250+750+500+499+1+250 = 2.250; chờ nhận v1 250 + v3 499 + o5 250 + B11 250 = 1.249
  // + B11c quán bớt 250 → quan_bot 999; tong (±, đơn còn bán) = vào ví 2.250 + chờ 1.249 − quán bớt 999 = 2.500
  k('D2 khối lam_tron: tong 2.500, quan_bot 999, vao_vi 2.250, cho 1.249, het_han 0, da_nhan 0', ds1.lam_tron?.tong === 2500 && ds1.lam_tron?.quan_bot === 999
    && ds1.lam_tron?.vao_vi === 2250 && ds1.lam_tron?.cho === 1249 && ds1.lam_tron?.het_han === 0 && ds1.lam_tron?.da_nhan === 0, J(ds1.lam_tron));
  for (const kieu of ['tuan', 'thang']) {
    const kk = doiSoat.tinhKy(kieu, homNay);
    const d = await doiSoat.tongHop(kk.tu, kk.den).catch((e) => ({ loi: e.message }));
    k(`D3 kỳ ${kieu}: khối lam_tron cùng số của ngày (mọi đơn bán hôm nay)`, d.lam_tron?.vao_vi === 2250 && d.lam_tron?.cho === 1249, J(d.lam_tron || d.loi));
  }
  // hết hạn: đẩy giờ tạo của o5 lùi 25 giờ (hạn 24 giờ) — đọc kỳ 2 ngày
  if (o5) {
    await db.run("UPDATE pos_orders SET created_at = strftime('%Y-%m-%dT%H:%M:%S', created_at, '-25 hours') WHERE id = ?", [o5.id]);
    const d = await doiSoat.tongHop(addDaysToDateString(homNay, -2), homNay).catch((e) => ({ loi: e.message }));
    k('D4 tiền thừa quá 24 giờ chưa nhận → "hết hạn" 250 (thành làm tròn của quán), "chờ nhận" còn 999', d.lam_tron?.het_han === 250 && d.lam_tron?.cho === 999, J(d.lam_tron || d.loi));
    await db.run("UPDATE pos_orders SET created_at = strftime('%Y-%m-%dT%H:%M:%S', created_at, '+25 hours') WHERE id = ?", [o5.id]);
  } else khong('D4');

  // ── [E] Huỷ / đơn thử / đền ──
  muc('[E] Huỷ — khách nhận lại đúng số đã trả; đơn thử thu hồi phần lẻ; trần đền theo tiền thật');
  const huy = (id, the = tk.manager) => goi('PUT', `/orders/${id}/cancel`, { ly_do_ma: 'khach_doi_y' }, the);
  const hoanTM = async (id) => Number((await mot("SELECT COALESCE(SUM(so_tien), 0) AS n FROM pos_hoan_tien_mat WHERE order_id = ? AND cach = 'tien_mat'", [id])).n);
  const dsH0 = await ky();
  if (v1.order) {
    const r = await huy(v1.order.id);
    const o = await don(v1.order.id);
    k('E1 huỷ vãng lai +250 chờ nhận → hoàn két 43.000, trạng thái cho → huy', r.status === 200 && (await hoanTM(v1.order.id)) === 43000 && o.tien_le_trang_thai === 'huy',
      moTa(r) + ' ' + J([await hoanTM(v1.order.id), o.tien_le_trang_thai]));
  } else khong('E1');
  if (v4.order) {   // −499 (không dùng đơn −250: cặp +250 / −250 bù nhau làm E4 xanh oan khi chưa vá huỷ)
    const r = await huy(v4.order.id);
    k('E2 huỷ vãng lai 42.499 tròn −499 → hoàn két 42.000 (đúng số khách đưa)', r.status === 200 && (await hoanTM(v4.order.id)) === 42000, moTa(r) + ' ' + J(await hoanTM(v4.order.id)));
  } else khong('E2');
  if (t1.order) {
    const r = await huy(t1.order.id);
    k('E3 huỷ có TK +250 vào ví → hoàn 42.750 vào ví, ví = 250 + 42.750 = 43.000; trạng thái vẫn vao_vi', r.status === 200 && (await soDu(a1)) === 43000
      && (await don(t1.order.id)).tien_le_trang_thai === 'vao_vi', moTa(r) + ' ' + J([await soDu(a1), r.hoan]));
  } else khong('E3');
  const dsH1 = await ky();
  k('E4 két "trả ra" tăng 43.000 + 42.000 = 85.000 (huỷ có TK không ra két)', !dsH1.loi && dsH1.tien_mat.tra_ra - dsH0.tien_mat.tra_ra === 85000,
    J([dsH1.loi, dsH1.tien_mat?.tra_ra - dsH0.tien_mat?.tra_ra]));
  // đơn thử có TK: phần lẻ đã vào ví bị thu hồi (ví có thể âm), tiền mặt coi như chưa thu
  const aT = await khach();
  const tT = await ban(42750, { sdt: aT });
  const rT = tT.order ? await goi('PUT', `/orders/${tT.order.id}/don-thu`, { pin: PIN }, tk.owner) : { status: 0 };
  const dlT = tT.order ? await dongLe(tT.order.id) : [];
  k('E5 đơn thử có TK +250: thu hồi bằng dòng tien_le −250 → ví 0, tổng dòng lẻ của đơn = 0, trạng thái huy', rT.status === 200 && (await soDu(aT)) === 0
    && dlT.length === 2 && dlT[1].amount === -250 && (await don(tT.order.id)).tien_le_trang_thai === 'huy', moTa(rT) + ' ' + J([await soDu(aT), dlT]));
  const vT = await ban(42750);
  const rT2 = vT.order ? await goi('PUT', `/orders/${vT.order.id}/don-thu`, { pin: PIN }, tk.owner) : { status: 0 };
  k('E6 đơn thử vãng lai chờ nhận → trạng thái huy, không hoàn két', rT2.status === 200 && (await don(vT.order.id)).tien_le_trang_thai === 'huy' && (await hoanTM(vT.order.id)) === 0,
    moTa(rT2) + ' ' + J(vT.order && (await don(vT.order.id)).tien_le_trang_thai));
  // trần đền / hoàn theo dòng: vãng lai −250 chỉ trả 42.000
  if (v4.order) {
    const dt = await tienDaTraTheoDong(db, await don(v4.order.id));
    const tong = dt.reduce((s, d) => s + d.da_tra, 0);
    k('E7 tienDaTraTheoDong đơn vãng lai 42.499 tròn −499 → đã trả 42.000 (trần đền)', tong === 42000, String(tong));
  } else khong('E7');
  if (v3.order) {
    const dt = await tienDaTraTheoDong(db, await don(v3.order.id));
    k('E8 (K5) đơn tròn LÊN 42.501 → đã trả theo dòng vẫn 42.501 (phần lẻ không phải tiền hàng)', dt.reduce((s, d) => s + d.da_tra, 0) === 42501, J(dt.map((d) => d.da_tra)));
  } else khong('E8');
  if (v3.order) {   // cùng đơn 42.501 (+499) nhưng như thể có giảm 1.000: tổng 41.501 < giá dòng 42.501 → trần không che phần lẻ (K3)
    const dt = await tienDaTraTheoDong(db, { ...(await don(v3.order.id)), total: 41501 });
    k('E8b đơn tròn LÊN +499 có giảm 1.000 (tổng 41.501) → đã trả theo dòng 41.501 (phần lẻ không cộng vào tiền hàng)', dt.reduce((s, d) => s + d.da_tra, 0) === 41501,
      J(dt.map((d) => d.da_tra)));
  } else khong('E8b');

  // ── [F] Màn khách: màn cảm ơn hiện số thật thu ──
  muc('[F] Màn khách — màn cảm ơn phiên tiền mặt = số đã tròn');
  {
    await gia(42750);
    const p = await goi('POST', '/thanh-toan/phien', { cach: 'tien_mat', don: { customer_name: 'Khách LT', items: mon() } });
    await db.run("INSERT INTO pos_man_khach_quay (id, ma, ma_het_han, phien_id, hien, tao_luc) VALUES ('lt1', '000000', ?, ?, '{}', ?)", [getNow(), p.phien?.id, getNow()]);
    await goi('POST', `/thanh-toan/phien/${p.phien?.id}/chot`, {});
    const tt = await manKhach.trangThai('lt1').catch((e) => ({ loi: e.message }));
    k('F1 màn cảm ơn: so_tien 43.000 (không phải 42.750)', tt.che_do === 'cam_on' && tt.cam_on?.so_tien === 43000, J(tt));
  }

  // ── [G] Cài đặt › Hạng thẻ: bỏ ô làm tròn, khoá cũ để nguyên ──
  muc('[G] Hạng thẻ — PUT /tiers không ghi đè khoá làm tròn cũ');
  {
    await db.run("INSERT OR REPLACE INTO pos_settings (key, value) VALUES ('tier_round_to', '1000')");
    await db.run("INSERT OR REPLACE INTO pos_settings (key, value) VALUES ('tier_round_mode', 'down')");
    const g = await goi('GET', '/tiers', undefined, tk.owner);
    const r = await goi('PUT', '/tiers', { tiers: g.data?.tiers || [], pin: PIN }, tk.owner);
    const rt = (await mot("SELECT value FROM pos_settings WHERE key = 'tier_round_to'"))?.value, rm = (await mot("SELECT value FROM pos_settings WHERE key = 'tier_round_mode'"))?.value;
    k('G1 lưu hạng (không gửi round_to) → 200, khoá cũ vẫn 1000 / down', r.status === 200 && rt === '1000' && rm === 'down', moTa(r) + ' ' + J([rt, rm]));
    const man = fs.readFileSync(path.join(CLIENT, 'pages', 'CaiDat', 'HangThe.jsx'), 'utf8');
    k('G2 màn Hạng thẻ không còn ô "Làm tròn" (round_to / round_mode)', !/round_to|round_mode|Làm tròn/.test(man), (man.match(/.{0,30}(round_to|round_mode|Làm tròn).{0,30}/) || [''])[0]);
  }

  // ── [H] Bất biến đối soát + loại ví ──
  muc('[H] Loại ví mới + bất biến I21');
  {
    const loai = napCjs(path.join(MAY_CHU, 'routes', 'wallets.js')).LOAI_TINH_VAO_VI || [];
    k('H1 sổ ví tính tiền giữ hộ có tien_le + tien_thua', loai.includes('tien_le') && loai.includes('tien_thua'), J(loai));
    const i21 = doiSoat.BAT_BIEN?.I21;
    const q = (sql, a = []) => db.query(sql, a);
    k('H2 có bất biến I21 (|lam_tron| ≤ 999; dòng ví lẻ của đơn = lam_tron khi vao_vi / da_nhan, = 0 khi khác)', typeof i21 === 'function', J(Object.keys(doiSoat.BAT_BIEN || {})));
    if (typeof i21 === 'function') {
      const sai = await i21(q, {}).catch((e) => ['loi ' + e.message]);
      k('H3 I21 sạch trên toàn bộ đơn của bài (kể cả huỷ, đơn thử)', Array.isArray(sai) && sai.length === 0, J(sai));
      await db.run("INSERT INTO pos_balance_transactions (customer_phone, type, amount, balance_before, balance_after, order_id, created_at) VALUES (?, 'tien_le', 1, 0, 1, ?, ?)",
        [a7, t7.order?.id, getNow()]);
      const sai2 = await i21(q, {}).catch((e) => ['loi ' + e.message]);
      k('H4 I21 bắt dòng ví lẻ gắn đơn tròn sẵn (lam_tron 0) — đúng một dòng lệch nêu mã đơn', Array.isArray(sai2) && sai2.length === 1 && sai2[0].includes(t7.order?.code), J(sai2));
      await db.run("UPDATE pos_orders SET lam_tron = 1000 WHERE id = ?", [v7.order?.id]);
      const sai3 = await i21(q, {}).catch((e) => ['loi ' + e.message]);
      k('H5 I21 bắt lam_tron ngoài −999…999', Array.isArray(sai3) && sai3.some((x) => x.includes(v7.order?.code)), J(sai3));
    } else khong('H3', 'H4', 'H5');
  }

  // ── [I] Mã bill trong giao dịch · dọn đơn thử theo két ──
  muc('[I] Mã bill tiền thừa sinh CÙNG giao dịch đơn; dọn dữ liệu thử tính két theo tiền thật');
  {
    // Không ghi được mã bill (giả lỗi kho bằng trigger) — đơn chờ nhận tiền thừa phải KHÔNG tạo (mã là chìa khoá nhận tiền)
    await db.run("CREATE TRIGGER thu_ma_hong BEFORE INSERT ON pos_signup_codes BEGIN SELECT RAISE(ABORT, 'thu ma hong'); END");
    const moCoi = "SELECT COUNT(*) AS n FROM pos_orders o WHERE o.tien_le_trang_thai = 'cho' AND NOT EXISTS (SELECT 1 FROM pos_signup_codes s WHERE s.order_id = o.id)";
    await gia(42750);
    const rI1 = await goi('POST', '/orders', { customer_name: 'Khách LT', items: mon(), payment_method: 'cash', cash_amount: 42750, cash_received: 43000 });
    const moCoiSau = Number((await mot(moCoi).catch(() => ({ n: -1 }))).n);
    k('I1 vãng lai 42.750 (+250 chờ nhận) mà ghi mã bill hỏng → đơn KHÔNG tạo, không đơn "cho" nào thiếu mã', rI1.status !== 200 && moCoiSau === 0,
      moTa(rI1) + ' · đơn cho thiếu mã ' + moCoiSau);
    await gia(42000);
    const rI2 = await goi('POST', '/orders', { customer_name: 'Khách LT', items: mon(), payment_method: 'cash', cash_amount: 42000, cash_received: 42000 });
    k('I2 (K5) cùng lỗi mã bill, đơn tròn sẵn 42.000 → vẫn tạo (mã ngoài giao dịch: lỗi chỉ ghi log như cũ)', rI2.status === 200 && !!rI2.order?.id, moTa(rI2));
    await db.run('DROP TRIGGER thu_ma_hong');

    // Dọn đơn thử: đơn vãng lai +250 đã huỷ (két: bán +43.000, hoàn −43.000 = 0) ở ngày đã đếm két → dọn được, không giữ vì "két đã đếm"
    const { lietKe } = napCjs(path.join(MAY_CHU, 'utils', 'donThu.js'));
    await gia(42750);
    const rI3 = await goi('POST', '/orders', { customer_name: 'Khách LT', items: mon(), payment_method: 'cash', cash_amount: 42750, cash_received: 43000 });
    const idI3 = rI3.order?.id;
    if (idI3 && typeof lietKe === 'function' && (await huy(idI3)).status === 200) {
      const cu = addDaysToDateString(homNay, -5), sdtThu = '0937999001';
      await db.run('UPDATE pos_orders SET customer_phone = ?, created_at = ?, cancelled_at = ? WHERE id = ?', [sdtThu, cu + 'T10:00:00', cu + 'T11:00:00', idI3]);
      await db.run('UPDATE pos_hoan_tien_mat SET luc = ? WHERE order_id = ?', [cu + 'T11:00:00', idI3]);
      // két đếm TRƯỚC ngày đơn (mốc) + két đếm SAU (két chứa tiền ngày đơn) — ketBiDoi chỉ tính két có mốc trước nó
      for (const lui of [-7, -3]) await db.run("INSERT INTO pos_doi_soat_ghi (loai, ky, so_tien, nguoi, luc) VALUES ('ket', ?, 0, 'thu', ?)", [addDaysToDateString(homNay, lui), getNow()]);
      const kq = await lietKe({ sdt: [sdtThu] });
      const ma = (await don(idI3)).code;
      k('I3 dọn đơn thử: đơn vãng lai +250 đã huỷ ở ngày két đã đếm (két +43.000 − 43.000 = 0) → được dọn, không giữ',
        !kq.loi && (kq.don || []).some((d) => d.code === ma) && !(kq.giu_lai?.don || []).some((d) => d.code === ma), J(kq.loi || kq.giu_lai?.don));
    } else khong('I3');

    // Dòng "Làm tròn tiền mặt (±)" (lam_tron.tong) chỉ tính đơn còn bán, không đơn thử — đo CHÊNH quanh từng thao tác (số viết tay)
    const tongLT = async () => (await ky()).lam_tron?.tong;
    await gia(42750);
    const t0 = await tongLT();
    const rI4 = await goi('POST', '/orders', { customer_name: 'Khách LT', items: mon(), payment_method: 'cash', cash_amount: 42750, cash_received: 43000 });
    const t1 = await tongLT();
    const hI4 = rI4.order?.id ? await huy(rI4.order.id) : { status: 0 };
    const t2 = await tongLT();
    k('I4 lam_tron.tong: bán vãng lai 42.750 → +250; huỷ đơn đó → về như trước (đơn huỷ không tính)', t1 - t0 === 250 && hI4.status === 200 && t2 === t0,
      J([t0, t1, t2, hI4.status]));
    const rI5 = await goi('POST', '/orders', { customer_name: 'Khách LT', items: mon(), payment_method: 'cash', cash_amount: 42750, cash_received: 43000 });
    const dI5 = rI5.order?.id ? await goi('PUT', `/orders/${rI5.order.id}/don-thu`, { pin: PIN }, tk.owner) : { status: 0 };
    const t3 = await tongLT();
    k('I5 lam_tron.tong: bán vãng lai +250 rồi đánh dấu đơn thử → không đổi (đơn thử không tính)', dI5.status === 200 && typeof t3 === 'number' && t3 === t2, J([t2, t3, dI5.status]));

    // màn kết thúc: "còn" = hàm thuần soDuSauDon (BanHang/tinh.js) — chạy thật với bộ số viết tay; màn gọi đúng hàm này (soát vòng 2: không chỉ dò chuỗi)
    const TQ = await nap(path.join(CLIENT, 'pages', 'BanHang', 'tinh.js'));
    const sd = typeof TQ.soDuSauDon === 'function' ? TQ.soDuSauDon : null;
    const bhm = fs.readFileSync(path.join(CLIENT, 'pages', 'BanHang', 'BanHangMoi.jsx'), 'utf8');
    const kq6 = sd && [sd({ kh: { balance: 30000 }, soDuDung: 30000, soDuMeDung: 0, dong: { tien_le_trang_thai: 'vao_vi', lam_tron: 250 } }),
      sd({ kh: { balance: 50000 }, soDuDung: 30000, soDuMeDung: 0, dong: { tien_le_trang_thai: 'vao_vi', lam_tron: 750 } }),
      sd({ kh: { balance: 30000 }, soDuDung: 30000, soDuMeDung: 0, dong: { tien_le_trang_thai: null, lam_tron: null } })];
    k('I6 màn kết thúc đơn ví + tiền mặt: "còn" = số dư sau trừ + phần lẻ vào ví — 30.000 trừ hết +250 → 250; 50.000 trừ 30.000 +750 → 20.750; không lẻ → 0',
      J(kq6) === J([250, 20750, 0]) && /balanceAfter: soDuSauDon\(\{ kh, soDuDung: anh\.soDuDung, soDuMeDung: anh\.soDuMeDung, dong \}\)/.test(bhm), J(kq6));
    k('I6b (K5) không trừ tài khoản → không vẽ "còn" (undefined), kể cả có lẻ vào ví',
      !!sd && sd({ kh: { balance: 30000 }, soDuDung: 0, soDuMeDung: 0, dong: { tien_le_trang_thai: 'vao_vi', lam_tron: 250 } }) === undefined);
    k('I6c chỉ trừ ví mẹ 20.000 (ví khách 30.000 không trừ) + lẻ vào ví 250 → vẫn vẽ "còn" = 30.250 (vế soDuMeDung riêng — soát vòng 3)',
      !!sd && sd({ kh: { balance: 30000 }, soDuDung: 0, soDuMeDung: 20000, dong: { tien_le_trang_thai: 'vao_vi', lam_tron: 250 } }) === 30250,
      J(sd && sd({ kh: { balance: 30000 }, soDuDung: 0, soDuMeDung: 20000, dong: { tien_le_trang_thai: 'vao_vi', lam_tron: 250 } })));

    // VẼ THẬT thành phần quầy bằng esbuild + react-dom/server (khuôn thu_SODIACHI1_GD napThat) — khoá nhánh vẽ, không dò chuỗi
    const veThat = async (tep) => {
      try {
        const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
        const kqb = await esbuild.build({ stdin: { resolveDir: path.join(CLIENT, '..'), loader: 'js', contents: `import C from ${J(tep)};
          import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react'; export const ve = (p) => renderToStaticMarkup(createElement(C, p));` },
          bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')], logLevel: 'silent',
          define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, loader: { '.css': 'empty', '.png': 'empty', '.svg': 'empty' } });
        const mo = { exports: {} };
        globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
        new Function('module', 'exports', 'require', kqb.outputFiles[0].text)(mo, mo.exports, require);
        return mo.exports.ve;
      } catch (e) { console.log(`  (không vẽ được ${path.basename(tep)} — ${String(e.message).split('\n')[0]})`); return null; }
    };
    const nhanDong = (h, nhan) => (h.match(new RegExp(`${nhan}</span><span>([^<]*)</span>`)) || [])[1] || '(không có)';

    // tờ in dự phòng: điểm vào thật InvoicePrint (hoá đơn máy chủ chưa về → InvoicePreview)
    const veIP = await veThat(path.join(CLIENT, 'components', 'InvoicePrint.jsx'));
    const veIn = veIP && ((o) => veIP({ order: { id: 1, code: 'ORD-LT', created_at: '2026-12-17T10:00:00', created_by: 'nv', customer_name: 'Khách lẻ',
      items: [{ product_name: 'Trà', quantity: 1, unit_price: o.cash_amount }], subtotal: o.cash_amount, total: o.cash_amount, payment_method: 'cash', ...o }, settings: {} }));
    if (veIn) {
      const h7 = veIn({ cash_amount: 42750, lam_tron: 250, tien_le_trang_thai: 'cho', cash_received: 50000, change_amount: 7000 });
      const h7b = veIn({ cash_amount: 42250, lam_tron: -250, cash_received: 50000, change_amount: 8000 });
      const h7c = veIn({ cash_amount: 42000, lam_tron: null, cash_received: 50000, change_amount: 8000 });
      const h7d = veIn({ cash_amount: 42000, lam_tron: 0, cash_received: 50000, change_amount: 8000 });
      const h7e = veIn({ customer_name: 'Chị Lan', customer_phone: '0937000111', cash_amount: 42750, lam_tron: 250, tien_le_trang_thai: 'vao_vi', cash_received: 43000, change_amount: 0 });
      const LT7 = 'Làm tròn \\(tiền mặt\\):', TM7 = 'Tiền mặt thu:', VI7 = 'Tiền lẻ cộng vào ví:';
      k('I7 tờ in dự phòng (InvoicePrint → InvoicePreview) vãng lai 42.750: "Làm tròn (tiền mặt): +250" + "Tiền mặt thu: 43.000" (cộng khớp trả lại 7.000)',
        /^\+250/.test(nhanDong(h7, LT7)) && /^43\.000/.test(nhanDong(h7, TM7)), J([nhanDong(h7, LT7), nhanDong(h7, TM7)]));
      k('I7b tờ dự phòng tròn xuống 42.250: "Làm tròn (tiền mặt): −250" + "Tiền mặt thu: 42.000"',
        /^−250/.test(nhanDong(h7b, LT7)) && /^42\.000/.test(nhanDong(h7b, TM7)), J([nhanDong(h7b, LT7), nhanDong(h7b, TM7)]));
      k('I7c (K5) đơn cũ (lam_tron NULL) → không dòng làm tròn, tờ vẫn vẽ (có "Trà")',
        !h7c.includes('Làm tròn (tiền mặt)') && !h7c.includes('Tiền mặt thu:') && h7c.includes('Trà'));
      k('I7d (K5) đơn tròn sẵn 42.000 (máy chủ ghi lam_tron 0) → không dòng làm tròn (không in "−0"), tờ vẫn vẽ',
        !h7d.includes('Làm tròn (tiền mặt)') && !h7d.includes('Tiền mặt thu:') && h7d.includes('Trà'));
      k('I7e tờ dự phòng có TK +250 vào ví: "Tiền lẻ cộng vào ví: +250" (cùng chữ tờ HD-1); vãng lai chờ nhận (I7) KHÔNG có dòng này',
        /^\+250/.test(nhanDong(h7e, VI7)) && !h7.includes('Tiền lẻ cộng vào ví'), J([nhanDong(h7e, VI7), h7.includes('Tiền lẻ cộng vào ví')]));
    } else khong('I7', 'I7b', 'I7c', 'I7d', 'I7e');

    // màn Thu tiền (ThuTien) — dòng "Tiền mặt 43.000đ (làm tròn +250đ · vào ví khách / · tiền thừa chờ nhận)" như bản mẫu đã chốt (ban_mau_pos.html #tm-tron)
    const veTT = await veThat(path.join(CLIENT, 'pages', 'BanHang', 'ThuTien.jsx'));
    const thu8 = veTT && ((p) => veTT({ coSo: true, tong: p.phaiTra, phaiTra: p.phaiTra, khach: p.khach || null, soDuDung: 0, soDuMeDung: 0, cachTra: 'tien_mat',
      onCachTra: () => {}, cachConLai: 'tien_mat', onCachConLai: () => {}, laNap: !!p.laNap, laThe: false, laGift: false, dungMe: false, onDungMe: () => {}, dangGui: false, onThu: () => {} }));
    if (thu8) {
      const dongTM = (h) => (h.match(/<span>Tiền mặt<\/span><span>([^<]*)<small>([^<]*)<\/small>/) || []).slice(1).join('|') || '(không có)';
      const a = dongTM(thu8({ phaiTra: 42750, khach: { name: 'Chị Lan', phone: '0937000111', balance: 0 } }));
      const b = dongTM(thu8({ phaiTra: 42750 })), c = dongTM(thu8({ phaiTra: 42250 })), d = dongTM(thu8({ phaiTra: 42750, laNap: true }));
      k('I8 ThuTien có TK 42.750: "Tiền mặt 43.000đ (làm tròn +250đ · vào ví khách)"', /^43\.000đ \|\(làm tròn \+250đ · vào ví khách\)$/.test(a), a);
      k('I8b ThuTien vãng lai 42.750: "Tiền mặt 43.000đ (làm tròn +250đ · tiền thừa chờ nhận)"', /^43\.000đ \|\(làm tròn \+250đ · tiền thừa chờ nhận\)$/.test(b), b);
      k('I8c ThuTien vãng lai 42.250 tròn xuống: "Tiền mặt 42.000đ (làm tròn −250đ)" — không đuôi', /^42\.000đ \|\(làm tròn −250đ\)$/.test(c), c);
      k('I8d (K5) ThuTien giỏ nạp 42.750 → không dòng làm tròn', d === '(không có)', d);
    } else khong('I8', 'I8b', 'I8c', 'I8d');
  }

  sv.close();
  console.log(`\nSỐ CA thu_LAMTRON1: ${dat + hong}`);
  console.log(`LAM-TRON-1: ${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.log('  ✗ bài thử sập: ' + (e && e.stack || e)); console.log(`LAM-TRON-1: ${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
