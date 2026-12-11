#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ THONG-BAO-KM-2 — bước 3–4 của bảng thông báo khách: báo cáo từng tin, gợi ý hôm nay, nhóm khách mới 30 ngày / sinh nhật trong tháng,
 *  Giờ vàng tự gửi (B10), mã săn sale (cột hien_app, GET /api/kh/ma-san-sale, mo = ma:<MÃ>), B11 xoá hộp tin khi xoá tài khoản.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (0a7061d: chưa có /tin/:id/bao-cao, luat/, tb_km_luat, hien_app, /ma-san-sale; xoá TK chưa xoá tb_km_nhan).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_THONGBAOKM2.js     (--may-chu <thư mục server> / --src <thư mục client/src>: chạy trên bản sao —
 *                        viec/THONG-BAO-KM-2/dot_bien.py)
 *
 *  Khuôn thu_THONGBAOKM1.js: database.js thật + libsql thật trên file kho TẠM; APNs GIẢ (h2c) + Web Push GIẢ trên 127.0.0.1 — không gọi Apple / Google.
 *  Ca nhịp truyền giờ vào (gio = () => '2030-01-…'); cửa quầy / App dùng giờ thật (ngày của mã giảm giá tính theo giờ thật).
 *  Ca nào ném lỗi (bảng / hàm chưa có trên gốc) → ✗ ca đó, bài vẫn chạy tiếp và in dòng tổng.
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const http2 = require('http2');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const iSrc = process.argv.indexOf('--src');
const SRC = path.resolve(iSrc > 0 ? process.argv[iSrc + 1] : path.join(GOC, 'client', 'src'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_thongbaokm2_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const KHOA_NV = 'thu_tbkm2_nv_' + Date.now();
const KHOA_KH = 'thu_tbkm2_kh_' + Date.now();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = KHOA_KH;
process.env.POS_SERVICE_API_KEY = 'khoa_dich_vu_thu_tbkm2';
process.env.GUI_MA_KHACH = 'gia';

const P8 = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
const APNS = { APNS_KHOA_P8: P8.privateKey.export({ type: 'pkcs8', format: 'pem' }), APNS_KEY_ID: 'KEYTHU1234', APNS_TEAM_ID: 'TEAMTHU123',
  APNS_BUNDLE_ID: 'vn.tqd.thu', APNS_MOI_TRUONG: 'sandbox' };
const ecVapid = crypto.createECDH('prime256v1'); ecVapid.generateKeys();
const VAPID = { VAPID_KHOA_CONG_KHAI: ecVapid.getPublicKey().toString('base64url'), VAPID_KHOA_BI_MAT: ecVapid.getPrivateKey().toString('base64url'),
  VAPID_LIEN_HE: 'mailto:thu@quan-thu.vn' };
for (const [k2, v] of Object.entries({ ...APNS, ...VAPID })) process.env[k2] = v;

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; logGoc(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; logGoc(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => logGoc(`\n${C.dam}${t}${C.het}`);
const gom = () => {};
const imLang = () => { console.log = gom; console.error = gom; console.warn = gom; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const ca = async (ten, fn) => { try { await fn(); } catch (e) { k(ten + ' (ném lỗi)', false, String(e && e.message).slice(0, 160)); } };
const docTep = (f) => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } };

// ── APNs giả (h2c) + Web Push giả ──────────────────────────────────────────
const apnsNhan = [];
const apnsKieu = new Map();
const apns = http2.createServer();
apns.on('stream', (st, h) => {
  let than = '';
  st.setEncoding('utf8');
  st.on('data', (d) => { than += d; });
  st.on('end', () => {
    const token = String(h[':path'] || '').split('/').pop();
    apnsNhan.push({ token, than });
    if (apnsKieu.get(token) === 410) { st.respond({ ':status': 410 }); return st.end(JSON.stringify({ reason: 'Unregistered' })); }
    st.respond({ ':status': 200, 'apns-id': 'x' }); st.end();
  });
  st.on('error', () => {});
});
apns.on('sessionError', () => {});
const webNhan = [];
const webSv = http.createServer((req, res) => {
  const ph = [];
  req.on('data', (d) => ph.push(d));
  req.on('end', () => { webNhan.push({ duong: req.url, than: Buffer.concat(ph) }); res.statusCode = 201; res.end(); });
});
const nghe = (s) => new Promise((ok) => s.listen(0, '127.0.0.1', () => ok(s.address().port)));

const L = (hm, ngay) => `${ngay}T${hm.length === 5 ? hm + ':00' : hm}`;
const gioCo = (hm, ngay) => () => L(hm, ngay);

async function main() {
  const portApns = await nghe(apns), portWeb = await nghe(webSv);
  process.env.APNS_MAY_CHU = `http://127.0.0.1:${portApns}`;
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  await db.initDatabase();
  const R = (f) => path.join(MAY_CHU, 'routes', f);
  const TBK = (f) => path.join(MAY_CHU, 'thong_bao', f);
  const nap = (f) => { try { return require(f); } catch (e) { gom('nạp lỗi', f, e.message); return null; } };
  const app = express();
  app.use(express.json());
  app.use('/api/pos/thong-bao', nap(TBK('duong.js')) || ((req, res) => res.status(404).json({ code: 'CHUA_CO' })));
  app.use('/api/pos/discount-codes', require(R('discount-codes.js')));
  app.use('/api/pos/backup', require(R('backup.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  const gui = nap(TBK('gui.js')) || {};
  const tinh = nap(TBK('tinh.js')) || {};
  const duLieu = nap(TBK('duLieu.js')) || {};
  const nhom = nap(TBK('nhomKhach.js')) || {};
  const moJs = nap(TBK('mo.js')) || {};
  const luat = nap(TBK(path.join('luat', 'index.js'))) || {};
  const { xoaTaiKhoan } = require(path.join(MAY_CHU, 'utils', 'xoaTaiKhoan.js'));

  const uChu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const tkChu = jwt.sign({ userId: uChu.id }, KHOA_NV, { expiresIn: '1h' });
  const tkVai = async (role, ten) => {
    await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", [ten, ten, role]);
    const u = await db.queryOne('SELECT id FROM pos_users WHERE username = ?', [ten]);
    return jwt.sign({ userId: u.id }, KHOA_NV, { expiresIn: '1h' });
  };
  const tkNv = await tkVai('staff', 'tbkm2_nv');
  const goi = async (method, url, body, tk, them = {}) => {
    const headers = { ...them };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (tk) headers.Authorization = 'Bearer ' + tk;
    const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
    let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
    return { status: r.status, j };
  };
  const moTa = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}${r.j.error ? ' · ' + r.j.error : ''}`;
  const caiDat = (key, v) => (v === null ? db.run('DELETE FROM pos_settings WHERE key = ?', [key])
    : db.run('INSERT INTO pos_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [key, String(v)]));
  let soSdt = 0;
  const khachMoi = async (ten, them = {}) => {
    const sdt = '09' + String(62000000 + (++soSdt)).padStart(8, '0');
    const id = Number((await db.run('INSERT INTO pos_customers (phone, name, ngay_sinh, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
      [sdt, ten, them.ngay_sinh || null, them.tao || getNow(), getNow()])).lastInsertRowid);
    return { sdt, id, tk: jwt.sign({ loai: 'kh', id, pv: 0 }, KHOA_KH, { expiresIn: '1h' }) };
  };
  const hex = (n) => crypto.randomBytes(Math.ceil(n / 2)).toString('hex').slice(0, n);
  let soDuong = 0;
  const themMay = async (khachId, { loai = 'apns', nen_tang = null } = {}) => {
    const luc = getNow();
    if (loai === 'apns') {
      const token = hex(64);
      await db.run(`INSERT INTO tb_thiet_bi (khach_id, loai, dia_chi, cho_phep, uu_dai, nen_tang, luc_tao, luc_dung) VALUES (?, 'apns', ?, 1, 1, ?, ?, ?)`,
        [khachId, token, nen_tang, luc, luc]);
      return { loai, token };
    }
    const duong = `/day/${++soDuong}-${hex(10)}`;
    const e = crypto.createECDH('prime256v1'); e.generateKeys();
    await db.run(`INSERT INTO tb_thiet_bi (khach_id, loai, dia_chi, p256dh, auth, cho_phep, uu_dai, nen_tang, luc_tao, luc_dung) VALUES (?, 'webpush', ?, ?, ?, 1, 1, ?, ?, ?)`,
      [khachId, `http://127.0.0.1:${portWeb}${duong}`, e.getPublicKey().toString('base64url'), crypto.randomBytes(16).toString('base64url'), nen_tang, luc, luc]);
    return { loai, duong };
  };
  const soDay = (m) => apnsNhan.filter((x) => x.token === m.token).length;
  const AI = { nguoi: 'chu' };
  const tao = (b, luc) => duLieu.taoTin(db, { loai: 'mon_moi', tieu_de: 'Món mới', noi_dung: 'Mời bạn thử', mo: 'menu', gui_cho: 'tat_ca', ...b }, AI, luc);
  const tin = (id) => db.queryOne('SELECT * FROM tb_km_tin WHERE id = ?', [id]);
  const tinTuDong = (ngay) => db.query("SELECT * FROM tb_km_tin WHERE loai = 'gio_vang' AND tao_boi = 'tu_dong' AND hen_luc >= ? AND hen_luc < ? ORDER BY id",
    [L('00:00', ngay), L('23:59:59', ngay)]);

  // ── Dữ liệu chung ────────────────────────────────────────────────────────
  await caiDat('tb_bat', '1');
  await caiDat('ban_khong_kiem_kho', '1');   // món thử chưa công thức → App THẤY món (cùng cách thu_THONGBAOKM1.js)
  const A = await khachMoi('Khách A'), B = await khachMoi('Khách B'), Cg = await khachMoi('Khách C gỡ máy'), D = await khachMoi('Khách D không máy');
  const mayA1 = await themMay(A.id, { nen_tang: 'ios' });
  await themMay(A.id, { loai: 'webpush' });
  const mayB = await themMay(B.id);
  const mayC = await themMay(Cg.id);
  apnsKieu.set(mayC.token, 410);
  await db.run(`INSERT INTO pos_products (code, name, category, price, is_active, sx_product_type, sx_product_id, created_at)
    VALUES ('KM2_MOI', 'Trà mới KM2', 'tea', 25000, 1, 'tea', 9401, ?)`, [getNow()]);
  await db.run(`INSERT INTO pos_products (code, name, category, price, is_active, sx_product_type, sx_product_id, created_at)
    VALUES ('KM2_CU', 'Trà cũ KM2', 'tea', 25000, 1, 'tea', 9402, '2020-01-01T00:00:00')`);

  // ═══ Bước 3 · Báo cáo từng tin ══════════════════════════════════════════
  const N1 = '2030-01-10';
  muc('[R] báo cáo theo từng tin: số máy, tới được, gỡ, mở, %, tách nền tảng, khách đẩy / hộp');
  await ca('R1', async () => {
    const t = await tao({ hen_luc: L('09:00', N1) }, L('08:30', N1));
    await gui.chayNhip(gioCo('09:00', N1));
    const id = t.tin.id;
    const ip = { 'cf-connecting-ip': '10.7.7.1' };
    for (const [nen, tu] of [['ios', 'day'], ['android', 'day'], ['web', 'hop']]) await goi('POST', `/kh/thong-bao/${id}/cham`, { nen_tang: nen, tu }, undefined, ip);
    const r = await goi('GET', `/pos/thong-bao/tin/${id}/bao-cao`, undefined, tkChu);
    const j = r.j;
    // tính tay: máy A ios (ok), A web (ok), B apns chưa báo → ios (ok), C apns 410 → gỡ. Mở: ios day 1, android day 1, web hop 1.
    k('R1a 4 máy · 3 tới được · 1 gỡ · 0 lỗi', r.status === 200 && j.may && j.may.tong === 4 && j.may.ok === 3 && j.may.go === 1 && j.may.loi === 0, `${moTa(r)} ${JSON.stringify(j.may)}`);
    k('R1b mở từ màn khoá 2 · từ hộp tin 1 · % = 2/3 → 67', j.mo && j.mo.day === 2 && j.mo.hop === 1 && j.mo.phan_tram === 67, JSON.stringify(j.mo));
    const nt = j.nen_tang || {};
    k('R1c tách nền tảng: iPhone 3 máy / 2 tới / 1 mở · Android 0 / 0 / 1 · trình duyệt 1 / 1 / 1',
      JSON.stringify(nt.ios) === JSON.stringify({ may: 3, ok: 2, mo: 1 }) && JSON.stringify(nt.android) === JSON.stringify({ may: 0, ok: 0, mo: 1 })
      && JSON.stringify(nt.web) === JSON.stringify({ may: 1, ok: 1, mo: 1 }), JSON.stringify(nt));
    const conLai = Number((await db.queryOne("SELECT COUNT(*) AS n FROM pos_customers WHERE phone NOT LIKE 'XOA-%'")).n) - 3;
    k('R1d khách: 3 nhận trên màn khoá · còn lại chỉ vào hộp tin', j.khach && j.khach.day === 3 && j.khach.hop === conLai, JSON.stringify(j.khach) + ' · hộp mong ' + conLai);
    k('R1e báo cáo kèm tin (tiêu đề, trạng thái)', j.tin && j.tin.id === id && j.tin.tieu_de === 'Món mới' && j.tin.trang_thai === 'xong', JSON.stringify(j.tin));
  });
  await ca('R2', async () => {
    await db.run(`INSERT INTO tb_km_tin (loai, nhom, tieu_de, noi_dung, mo, gui_cho, hen_luc, trang_thai, bat_dau_luc, tao_boi, tao_luc)
      VALUES ('mon_moi', 'uu_dai', 'Thử', 'Thử', 'menu', 'thu', ?, 'thu', ?, 'chu', ?)`, [getNow(), getNow(), getNow()]);
    const idThu = Number((await db.queryOne("SELECT MAX(id) AS n FROM tb_km_tin WHERE trang_thai = 'thu'")).n);
    const a = await goi('GET', `/pos/thong-bao/tin/${idThu}/bao-cao`, undefined, tkChu);
    const b = await goi('GET', '/pos/thong-bao/tin/999999/bao-cao', undefined, tkChu);
    const c = await goi('GET', '/pos/thong-bao/tin/1/bao-cao', undefined, tkNv);
    k('R2 tin gửi thử / không có → 404 KHONG_TIM_THAY; nhân viên chưa có quyền → 403', a.status === 404 && a.j.code === 'KHONG_TIM_THAY' && b.status === 404 && c.status === 403,
      `${moTa(a)} | ${moTa(b)} | ${moTa(c)}`);
  });
  await ca('R3', async () => {
    const p = tinh.phanTramMo;
    k('R3 % mở (hàm thuần): 0 máy → null · 0/3 → 0 · 1/3 → 33 · 2/3 → 67 · 5/3 → 100 (trần)',
      typeof p === 'function' && p(0, 0) === null && p(0, 3) === 0 && p(1, 3) === 33 && p(2, 3) === 67 && p(5, 3) === 100);
  });

  // ═══ Bước 3 · Gợi ý hôm nay ═════════════════════════════════════════════
  muc('[G] gợi ý hôm nay: món mới chưa báo · khách lâu chưa ghé · mọi luật qua cùng bộ kiểm');
  await ca('G', async () => {
    await caiDat('tbkm_bo_gio_yen', '1');   // G3b gọi kiemTin "gửi ngay" với giờ THẬT — chạy ban đêm không được 409 giờ yên lặng (bài tất định)
    const goiY = async () => (await goi('GET', '/pos/thong-bao/goi-y', undefined, tkChu)).j.goi_y || [];
    const monMoi = (ds) => ds.filter((g) => g.ma === 'mon_moi');
    let ds = await goiY();
    k('G1a món mới (tạo trong N ngày, có trên App) chưa báo → có gợi ý, chữ điền tên món, mở đúng món, gửi tất cả khách',
      monMoi(ds).some((g) => g.tin.mo === 'mon:tea_9401' && g.tin.tieu_de === 'Món mới: Trà mới KM2' && g.tin.gui_cho === 'tat_ca' && g.tin.loai === 'mon_moi'),
      JSON.stringify(ds));
    k('G1b món cũ (tạo năm 2020) KHÔNG có gợi ý', !monMoi(ds).some((g) => g.tin.mo === 'mon:tea_9402'));
    const chen = (tt) => db.run(`INSERT INTO tb_km_tin (loai, nhom, tieu_de, noi_dung, mo, gui_cho, hen_luc, trang_thai, tao_boi, tao_luc)
      VALUES ('mon_moi', 'uu_dai', 'x', 'x', 'mon:tea_9401', 'tat_ca', ?, ?, 'chu', ?)`, [getNow(), tt, getNow()]);
    await chen('huy');
    k('G1c tin huỷ / tin hẹn chưa gửi không tính "đã báo" — vẫn gợi ý', monMoi(await goiY()).some((g) => g.tin.mo === 'mon:tea_9401'));
    await chen('xong');
    k('G1d đã gửi tin mở món đó → hết gợi ý', !monMoi(await goiY()).some((g) => g.tin.mo === 'mon:tea_9401'));
    const lau = (d) => d.filter((g) => g.ma === 'lau_chua_ghe');
    k('G2a chưa khách nào có đơn ≥ 30 ngày → KHÔNG gợi ý mời quay lại', lau(await goiY()).length === 0);
    const O = await khachMoi('Khách lâu chưa ghé'), Nn = await khachMoi('Khách mới ghé');
    const don = (kh, ngay) => db.run("INSERT INTO pos_orders (code, customer_phone, customer_name, total, payment_method, status, created_at) VALUES (?, ?, 'K', 30000, 'cash', 'completed', ?)",
      ['HD-KM2-' + hex(6), kh.sdt, ngay]);
    await don(O, tinh.congNgay(getNow(), -40));
    await don(Nn, tinh.congNgay(getNow(), -5));
    ds = await goiY();
    k('G2b một khách có đơn cuối 40 ngày trước → gợi ý mời quay lại đúng 1 khách, nhóm lâu chưa ghé 30 ngày',
      lau(ds).length === 1 && lau(ds)[0].so_khach === 1 && lau(ds)[0].tin.gui_cho === 'lau_chua_ghe:30' && lau(ds)[0].tin.loai === 'moi_quay_lai', JSON.stringify(lau(ds)));
    // G3: mọi luật đã đăng ký có đủ trường; tin của từng gợi ý qua CÙNG phép kiểm tin như soạn tay
    const dsLuat = luat.LUAT || [];
    const sai = dsLuat.filter((l) => !(typeof l.ma === 'string' && typeof l.ten === 'string'
      && ((l.loai === 'goi_y' && typeof l.goiY === 'function') || (l.loai === 'tu_dong' && typeof l.tinCanGui === 'function' && l.theMau && typeof l.theMau === 'object'))));
    k('G3a mọi luật đăng ký đủ trường (goi_y: goiY · tu_dong: tinCanGui + theMau) — có ≥ 2 gợi ý + ≥ 1 tự động',
      dsLuat.length >= 3 && sai.length === 0 && dsLuat.filter((l) => l.loai === 'goi_y').length >= 2 && dsLuat.some((l) => l.loai === 'tu_dong'), sai.map((l) => l.ma).join(','));
    await db.run("DELETE FROM tb_km_tin WHERE mo = 'mon:tea_9401'");
    const loiKiem = [];
    for (const g of await goiY()) { const kq = await duLieu.kiemTin(db, g.tin, getNow()); if (!kq || kq.loi) loiKiem.push(`${g.ma}: ${JSON.stringify(kq && kq.loi)}`); }
    k('G3b tin của MỌI gợi ý qua phép kiểm tin soạn tay (kiemTin) — gửi được ngay', (await goiY()).length >= 2 && loiKiem.length === 0, loiKiem.join(' | '));
    const c = await goi('GET', '/pos/thong-bao/goi-y', undefined, tkNv);
    k('G3c nhân viên chưa có quyền bảng → 403', c.status === 403, moTa(c));
    await caiDat('tbkm_bo_gio_yen', null);
  });

  // ═══ Bước 3 · Nhóm khách mới 30 ngày / sinh nhật trong tháng ══════════════
  muc('[N] nhóm khách: moi_30 · sinh_nhat_thang');
  await ca('N', async () => {
    const goc30 = L('09:00', '2030-03-15');
    await khachMoi('Mới 10 ngày', { tao: tinh.congNgay(goc30, -10) });
    await khachMoi('Mới đúng 30 ngày', { tao: tinh.congNgay(goc30, -30) });
    await khachMoi('Mới 31 ngày', { tao: tinh.congNgay(goc30, -31) });
    // created_at kiểu CURRENT_TIMESTAMP cũ ('YYYY-MM-DD HH:MM:SS'), ĐÚNG mốc 30 ngày: so chuỗi thô thì ' ' < 'T' → bị loại oan
    await khachMoi('Mới đúng 30 ngày dạng cũ', { tao: tinh.congNgay(goc30, -30).replace('T', ' ') });
    const d = await duLieu.demNhom(db, 'moi_30', goc30);
    k('N1 khách mới 30 ngày: 10 ngày + đúng 30 ngày + đúng 30 ngày (dạng giờ cũ) → 3; 31 ngày ngoài', d && d.so_khach === 3, JSON.stringify(d));
    await khachMoi('SN tháng 3', { ngay_sinh: '1990-03-25' });
    await khachMoi('SN tháng 4', { ngay_sinh: '1990-04-01' });
    await khachMoi('SN tháng 2', { ngay_sinh: '1991-02-28' });
    const s = await duLieu.demNhom(db, 'sinh_nhat_thang', goc30);
    k('N2 sinh nhật trong tháng (tháng 3): 1 khách; tháng khác / chưa có ngày sinh → ngoài', s && s.so_khach === 1, JSON.stringify(s));
    const ds = await nhom.dsNhom(db);
    const co = (ma) => ds.find((x) => x.ma === ma);
    k('N3 danh sách nhóm có hai nhóm mới, không tham số; kèm tham số → sai (null)', co('moi_30') && co('moi_30').tham_so === null && co('sinh_nhat_thang')
      && co('sinh_nhat_thang').tham_so === null && (await nhom.dieuKienNhom(db, 'moi_30:5', goc30)) === null && (await nhom.dieuKienNhom(db, 'sinh_nhat_thang:1', goc30)) === null,
      JSON.stringify(ds.map((x) => x.ma)));
    const r = await goi('GET', '/pos/thong-bao/dem?gui_cho=moi_30', undefined, tkChu);
    k('N4 cửa đếm nhận nhóm moi_30 (200)', r.status === 200, moTa(r));
  });

  // ═══ B10 · Giờ vàng tự gửi ══════════════════════════════════════════════
  muc('[V] Giờ vàng bắt đầu → POS tự gửi (luật luat/gioVang.js)');
  const flash = async (bat, tu, den) => {
    await caiDat('flash_enabled', bat ? 'true' : 'false');
    await caiDat('flash_start', tu); await caiDat('flash_end', den); await caiDat('flash_percent', '20');
    await caiDat('flash_product_keys', JSON.stringify(['tea_9401']));
  };
  await ca('V', async () => {
    await flash(true, '10:00', '12:00');
    const N2 = '2030-01-11';
    const bTruoc = soDay(mayB);
    await gui.chayNhip(gioCo('10:05', N2));
    let ds = await tinTuDong(N2);
    const t = ds[0] || {};
    k('V1a Giờ vàng đang chạy → MỘT tin tự động: loại gio_vang, mở gio_vang, gửi tất cả khách, hạn = giờ đóng', ds.length === 1 && t.mo === 'gio_vang'
      && t.gui_cho === 'tat_ca' && t.het_han === L('12:00', N2) && t.nhom === 'uu_dai', JSON.stringify(ds));
    k('V1b chữ = mẫu đã điền (% và giờ kết thúc)', t.tieu_de === 'Giờ vàng bắt đầu' && t.noi_dung === 'Giảm 20% tới 12:00', `${t.tieu_de} | ${t.noi_dung}`);
    k('V1c tin đi đúng đường gửi: xong, máy khách nhận đẩy', t.trang_thai === 'xong' && soDay(mayB) === bTruoc + 1, `${t.trang_thai} · B ${bTruoc}→${soDay(mayB)}`);
    await gui.chayNhip(gioCo('10:06', N2));
    await Promise.all([gui.chayNhip(gioCo('10:07', N2)), gui.chayNhip(gioCo('10:07', N2))]);
    ds = await tinTuDong(N2);
    k('V2 nhịp sau + hai nhịp đua cùng lúc → vẫn MỘT tin, máy chỉ nhận một lần', ds.length === 1 && soDay(mayB) === bTruoc + 1, `${ds.length} tin · B ${soDay(mayB)}`);
    const N3 = '2030-01-12';
    await gui.chayNhip(gioCo('09:59', N3));
    await gui.chayNhip(gioCo('12:00', N3));
    k('V3 trước giờ mở (09:59) / đúng giờ đóng (12:00) → không tin', (await tinTuDong(N3)).length === 0);
    const tat = await goi('PUT', '/pos/thong-bao/luat/gio_vang', { bat: false }, tkChu);
    await gui.chayNhip(gioCo('10:05', N3));
    k('V4a tắt "Tự báo khi Giờ vàng bắt đầu" → 200, Giờ vàng chạy mà không gửi', tat.status === 200 && (await tinTuDong(N3)).length === 0, moTa(tat));
    const bat = await goi('PUT', '/pos/thong-bao/luat/gio_vang', { bat: true }, tkChu);
    await gui.chayNhip(gioCo('10:06', N3));
    k('V4b / V9 bật lại → hôm sau (ngày mới) có tin MỚI', bat.status === 200 && (await tinTuDong(N3)).length === 1, moTa(bat));
    const N4 = '2030-01-13';
    await caiDat('tb_bat', '0');
    await gui.chayNhip(gioCo('10:05', N4));
    await caiDat('tb_bat', '1');
    k('V5 công tắc "Gửi thông báo cho khách" tắt → không tạo tin tự động', (await tinTuDong(N4)).length === 0);
    // V6: Giờ vàng 22:00–23:00 rơi vào giờ yên lặng (21:00–08:00 mặc định) → chỉ vào hộp tin, không đẩy, không dời sang sáng
    const N5 = '2030-01-14';
    await flash(true, '22:00', '23:00');
    const b6 = soDay(mayB);
    await gui.chayNhip(gioCo('22:05', N5));
    const t6 = (await tinTuDong(N5))[0];
    const nhan6 = t6 ? await db.query('SELECT trang_thai FROM tb_km_nhan WHERE tin_id = ?', [t6.id]) : [];
    k('V6 giờ yên lặng → tin có, mọi khách chỉ vào hộp tin (hop), không máy nào nhận đẩy, tin xong ngay', !!t6 && t6.trang_thai === 'xong' && t6.hen_luc === L('22:05', N5)
      && nhan6.length > 0 && nhan6.every((n) => n.trang_thai === 'hop') && soDay(mayB) === b6, JSON.stringify({ t6, nhan6: nhan6.length, b: soDay(mayB) - b6 }));
    // V7: tính vào trần ngày (mặc định 2): B đã nhận 2 tin hôm đó → tin Giờ vàng chỉ vào hộp của B
    const N6 = '2030-01-15';
    await flash(true, '10:00', '12:00');
    await tao({ hen_luc: L('09:00', N6) }, L('08:00', N6)); await gui.chayNhip(gioCo('09:00', N6));
    await tao({ hen_luc: L('09:30', N6) }, L('08:00', N6)); await gui.chayNhip(gioCo('09:30', N6));
    const b7 = soDay(mayB);
    await gui.chayNhip(gioCo('10:05', N6));
    const t7 = (await tinTuDong(N6))[0];
    const nB = t7 ? await db.queryOne('SELECT trang_thai FROM tb_km_nhan WHERE tin_id = ? AND khach_id = ?', [t7.id, B.id]) : null;
    k('V7 tin Giờ vàng tính vào trần ngày: khách đã đủ 2 tin → chỉ vào hộp, không đẩy thêm', !!t7 && nB && nB.trang_thai === 'hop' && soDay(mayB) === b7,
      JSON.stringify({ nB, b: soDay(mayB) - b7 }));
    // V8: sửa chữ của luật
    const dai = await goi('PUT', '/pos/thong-bao/luat/gio_vang', { tieu_de: 'a'.repeat(41) }, tkChu);
    const theLa = await goi('PUT', '/pos/thong-bao/luat/gio_vang', { noi_dung: 'Giảm {la}%' }, tkChu);
    const nv = await goi('PUT', '/pos/thong-bao/luat/gio_vang', { bat: false }, tkNv);
    const khongCo = await goi('PUT', '/pos/thong-bao/luat/khong_co', { bat: false }, tkChu);
    k('V8a chữ quá dài / thẻ lạ → 400; nhân viên → 403; luật không có → 404', dai.status === 400 && theLa.status === 400 && nv.status === 403 && khongCo.status === 404,
      `${moTa(dai)} | ${moTa(theLa)} | ${moTa(nv)} | ${moTa(khongCo)}`);
    // V8c: nhân viên ĐƯỢC cấp quyền bảng (dùng màn, xem gợi ý → 200 — K5) vẫn KHÔNG sửa được luật tự động (như Sửa tin: quản lý trở lên)
    await db.run("INSERT INTO pos_permissions (role, permission, allowed) VALUES ('staff', 'gui_thong_bao_khach', 1)");
    const nvGy = await goi('GET', '/pos/thong-bao/goi-y', undefined, tkNv);
    const nvLuat = await goi('PUT', '/pos/thong-bao/luat/gio_vang', { bat: false }, tkNv);
    await db.run("DELETE FROM pos_permissions WHERE role = 'staff' AND permission = 'gui_thong_bao_khach'");
    k('V8c nhân viên có quyền bảng: xem gợi ý 200; sửa luật tự động → 403 PERMISSION_DENIED (luật vẫn bật)', nvGy.status === 200 && nvLuat.status === 403
      && nvLuat.j.code === 'PERMISSION_DENIED' && Number((await db.queryOne("SELECT bat FROM tb_km_luat WHERE ma = 'gio_vang'")).bat) === 1, `${moTa(nvGy)} | ${moTa(nvLuat)}`);
    const sua = await goi('PUT', '/pos/thong-bao/luat/gio_vang', { tieu_de: 'Giờ vàng tới rồi!', noi_dung: 'Giảm {phan_tram}% các món chọn, tới {ket_thuc}' }, tkChu);
    const N7 = '2030-01-16';
    await gui.chayNhip(gioCo('10:05', N7));
    const t8 = (await tinTuDong(N7))[0] || {};
    const dong = await db.queryOne("SELECT * FROM tb_km_luat WHERE ma = 'gio_vang'");
    k('V8b sửa chữ → 200, ghi ai sửa; tin Giờ vàng sau dùng chữ mới', sua.status === 200 && t8.tieu_de === 'Giờ vàng tới rồi!' && t8.noi_dung === 'Giảm 20% các món chọn, tới 12:00'
      && dong && dong.sua_boi && dong.sua_luc, `${moTa(sua)} · ${t8.tieu_de} | ${t8.noi_dung} · ${JSON.stringify(dong)}`);
    const kt = await goi('GET', '/pos/thong-bao/khoi-tao', undefined, tkChu);
    const td = (kt.j.tu_dong || []).find((x) => x.ma === 'gio_vang');
    k('V10 /khoi-tao có khối Tự động: gio_vang bật, chữ đang dùng, danh sách thẻ', !!td && td.bat === true && td.tieu_de === 'Giờ vàng tới rồi!'
      && JSON.stringify(td.the) === JSON.stringify(['phan_tram', 'ket_thuc']), JSON.stringify(kt.j.tu_dong));
    await flash(false, '10:00', '12:00');
  });

  // ═══ Bước 4 · Mã săn sale ═══════════════════════════════════════════════
  muc('[M] mã săn sale: ô Hiện trên App, cửa App không token, mo = ma:<MÃ>, loại tin');
  await ca('M', async () => {
    await caiDat('tbkm_bo_gio_yen', '1');   // M5b/M5c hẹn theo giờ THẬT + 1 ngày — ban đêm không được dời sang sáng (bài tất định)
    const hom = getNow().slice(0, 10);
    const ngay = (n) => tinh.congNgay(`${hom}T00:00:00`, n).slice(0, 10);
    const taoMa = async (b) => goi('POST', '/pos/discount-codes', { discount_type: 'percent', discount_value: 10, ...b }, tkChu);
    const r1 = await taoMa({ code: 'SALE10', usage_limit: 6, valid_to: ngay(3), hien_app: true });
    await db.run("UPDATE pos_discount_codes SET used_count = 1 WHERE code = 'SALE10'");   // còn 6 − 1 = 5 (con_luot trừ lượt đã dùng)
    await taoMa({ code: 'SALEVO', discount_type: 'fixed', discount_value: 15000 , hien_app: true });
    await taoMa({ code: 'TATHIEN' });
    await taoMa({ code: 'HETHAN', valid_to: ngay(-1), hien_app: true });
    await taoMa({ code: 'HOMNAY', valid_from: hom, valid_to: hom, hien_app: true });
    await taoMa({ code: 'CHUATOI', valid_from: ngay(1), hien_app: true });
    await taoMa({ code: 'HETLUOT', usage_limit: 2, hien_app: true });
    await db.run("UPDATE pos_discount_codes SET used_count = 2 WHERE code = 'HETLUOT'");
    await taoMa({ code: 'TATMA', hien_app: true });
    await db.run("UPDATE pos_discount_codes SET is_active = 0 WHERE code = 'TATMA'");
    // mã RIÊNG của khách — ghi thẳng hien_app = 1 (như dữ liệu sửa tay / khôi phục): cửa App vẫn KHÔNG được lộ
    const chenRieng = (code, chinhChu = 0) => db.run(`INSERT INTO pos_discount_codes (code, discount_type, discount_value, usage_limit, used_count, is_active, chinh_chu, hien_app, created_at)
      VALUES (?, 'percent', 10, 1, 0, 1, ?, 1, ?)`, [code, chinhChu, getNow()]);
    await chenRieng('VCRKH1');
    await db.run("INSERT INTO pos_voucher_grants (code, customer_phone, status, granted_at, nguon) VALUES ('VCRKH1', ?, 'available', ?, 'doi_diem')", [A.sdt, getNow()]);
    await chenRieng('BILLKH1');
    await db.run("INSERT INTO pos_signup_codes (code, order_customer_phone, claimed_phone) VALUES ('BILLKH1', ?, ?)", [A.sdt, A.sdt]);
    await chenRieng('CHINHCHU1', 1);
    await db.run("INSERT INTO pos_discount_codes (code, discount_type, discount_value, usage_limit, used_count, is_active, hien_app, created_at) VALUES ('CO CACH', 'percent', 10, 0, 0, 1, 1, ?)",
      [getNow()]);   // mã chung có dấu cách, hien_app ghi thẳng — không đặt được vào ma:<MÃ> → không hiện
    const app = await goi('GET', '/kh/ma-san-sale', undefined, undefined, { 'cf-connecting-ip': '10.6.6.1' });
    const ds = app.j.data || [];
    const theo = Object.fromEntries(ds.map((x) => [x.ma, x]));
    k('M1a cửa App KHÔNG token → 200; mỗi phần tử so BẰNG 4 trường { ma, mo_ta, het_han, con_luot }', r1.status === 200 && app.status === 200 && ds.length > 0
      && ds.every((x) => JSON.stringify(Object.keys(x).sort()) === JSON.stringify(['con_luot', 'het_han', 'ma', 'mo_ta'])), `${moTa(r1)} | ${moTa(app)} ${JSON.stringify(ds)}`);
    k('M1b SALE10: 6 lượt đã dùng 1 → còn 5, hạn = ngày kết thúc, câu mô tả có "10%", không "NaN", không "HSD" (hạn ở het_han)', theo.SALE10 && theo.SALE10.con_luot === 5
      && theo.SALE10.het_han === ngay(3) && /10%/.test(theo.SALE10.mo_ta) && !/NaN|HSD/.test(theo.SALE10.mo_ta), JSON.stringify(theo.SALE10));
    k('M1c mã không giới hạn lượt, không hạn → con_luot null, het_han null, câu không "NaN" / "HSD"', theo.SALEVO && theo.SALEVO.con_luot === null && theo.SALEVO.het_han === null
      && /15\.000đ/.test(theo.SALEVO.mo_ta) && !/NaN|HSD/.test(theo.SALEVO.mo_ta), JSON.stringify(theo.SALEVO));
    const khong = ['TATHIEN', 'HETHAN', 'CHUATOI', 'HETLUOT', 'TATMA', 'VCRKH1', 'BILLKH1', 'CHINHCHU1', 'CO CACH'].filter((m) => theo[m]);
    k('M2 KHÔNG có: mã không bật hiện App · hết hạn · chưa tới ngày · hết lượt · đã tắt · mã voucher của khách · mã bill · mã chính chủ · mã có dấu cách (dữ liệu sửa tay)',
      khong.length === 0, khong.join(','));
    k('M3 biên ngày: mã bắt đầu + hết hạn đúng HÔM NAY vẫn có', !!theo.HOMNAY, JSON.stringify(Object.keys(theo)));
    const idVcr = (await db.queryOne("SELECT id FROM pos_discount_codes WHERE code = 'VCRKH1'")).id;
    const idBill = (await db.queryOne("SELECT id FROM pos_discount_codes WHERE code = 'BILLKH1'")).id;
    const idTat = (await db.queryOne("SELECT id FROM pos_discount_codes WHERE code = 'TATHIEN'")).id;
    const idSale = (await db.queryOne("SELECT id FROM pos_discount_codes WHERE code = 'SALE10'")).id;
    const s1 = await goi('PUT', `/pos/discount-codes/${idVcr}`, { hien_app: true }, tkChu);
    const s2 = await goi('PUT', `/pos/discount-codes/${idBill}`, { hien_app: true }, tkChu);
    const s3 = await taoMa({ code: 'MOIRIENG', hien_app: true });
    await db.run("INSERT INTO pos_voucher_grants (code, customer_phone, status, granted_at, nguon) VALUES ('VCRKH2', ?, 'available', ?, 'doi_diem')", [A.sdt, getNow()]);
    const s4 = await taoMa({ code: 'VCRKH2', hien_app: true });
    k('M4a bật "Hiện trên App" cho mã voucher / mã bill → 400 MA_RIENG_KHONG_HIEN_APP; tạo mã thường có hiện App → 200; tạo mã trùng chữ voucher có hiện App → 400',
      s1.status === 400 && s1.j.code === 'MA_RIENG_KHONG_HIEN_APP' && s2.status === 400 && s3.status === 200 && s4.status === 400, `${moTa(s1)} | ${moTa(s2)} | ${moTa(s3)} | ${moTa(s4)}`);
    const s5 = await goi('PUT', `/pos/discount-codes/${idVcr}`, { notes: 'sửa ghi chú' }, tkChu);
    const s6 = await goi('PUT', `/pos/discount-codes/${idTat}`, { hien_app: true }, tkChu);
    const s7 = await goi('PUT', `/pos/discount-codes/${idSale}`, { is_active: 1 }, tkChu);   // nút Bật/Tắt của màn chỉ gửi is_active
    const dsSau = ((await goi('GET', '/kh/ma-san-sale', undefined, undefined, { 'cf-connecting-ip': '10.6.6.2' })).j.data || []).map((x) => x.ma);
    k('M4b sửa mã voucher KHÔNG đụng hien_app → 200 (không chặn oan); bật hiện App mã thường → có; sửa chỉ is_active → GIỮ hiện App',
      s5.status === 200 && s6.status === 200 && s7.status === 200 && dsSau.includes('TATHIEN') && dsSau.includes('SALE10'), `${moTa(s5)} | ${moTa(s6)} | ${moTa(s7)} | ${dsSau}`);
    const s8 = await goi('PUT', `/pos/discount-codes/${idTat}`, { hien_app: false }, tkChu);
    const dsTat = ((await goi('GET', '/kh/ma-san-sale', undefined, undefined, { 'cf-connecting-ip': '10.6.6.3' })).j.data || []).map((x) => x.ma);
    k('M4c tắt hiện App → mã biến mất khỏi cửa App', s8.status === 200 && !dsTat.includes('TATHIEN'), `${moTa(s8)} | ${dsTat}`);
    // mã có ký tự ngoài A–Z 0–9 _ - (dấu cách, chữ có dấu) không đặt được vào mo = ma:<MÃ> → không cho hiện App; tạo mã đó KHÔNG hiện App vẫn được (K5)
    const s9 = await taoMa({ code: 'SALE 5', hien_app: true });
    const s10 = await taoMa({ code: 'GIẢM5', hien_app: true });
    const s11 = await taoMa({ code: 'GIẢM6' });
    k('M4d mã có dấu cách / chữ có dấu + hiện App → 400 MA_KY_TU_LA; cùng mã không hiện App → 200',
      s9.status === 400 && s9.j.code === 'MA_KY_TU_LA' && s10.status === 400 && s11.status === 200, `${moTa(s9)} | ${moTa(s10)} | ${moTa(s11)}`);
    // M4e: ĐỔI CHỮ mã đang hiện App (không gửi hien_app) → kiểm theo chữ mới: trùng chữ voucher → 400; dòng chính chủ đổi chữ → 400; đổi chữ thường → 200 (K5)
    const idVo = (await db.queryOne("SELECT id FROM pos_discount_codes WHERE code = 'SALEVO'")).id;
    const idCc = (await db.queryOne("SELECT id FROM pos_discount_codes WHERE code = 'CHINHCHU1'")).id;
    const d1 = await goi('PUT', `/pos/discount-codes/${idVo}`, { code: 'VCRKH2' }, tkChu);
    const d2 = await goi('PUT', `/pos/discount-codes/${idCc}`, { code: 'CCMOI' }, tkChu);
    const d3 = await goi('PUT', `/pos/discount-codes/${idVo}`, { code: 'SALEVO2' }, tkChu);
    const d4 = await goi('PUT', `/pos/discount-codes/${idVo}`, { code: 'SALEVO' }, tkChu);
    k('M4e đổi chữ mã đang hiện App thành chữ voucher khách / đổi chữ mã chính chủ → 400 MA_RIENG_KHONG_HIEN_APP; đổi chữ thường → 200',
      d1.status === 400 && d1.j.code === 'MA_RIENG_KHONG_HIEN_APP' && d2.status === 400 && d2.j.code === 'MA_RIENG_KHONG_HIEN_APP' && d3.status === 200 && d4.status === 200,
      `${moTa(d1)} | ${moTa(d2)} | ${moTa(d3)} | ${moTa(d4)}`);
    // M4f (soát lần 1): ĐỔI TÊN chính dòng voucher trong ví (nguồn đổi điểm) rồi bật hiện App → ví trỏ chữ cũ, cổng tra chữ mới không còn thấy là mã riêng
    // → voucher của khách lên cửa công khai. Chặn đổi tên mọi voucher có dòng ví (một bước hay hai bước); mã thường đổi tên vẫn được (M4e d3 / d4).
    const f1 = await goi('PUT', `/pos/discount-codes/${idVcr}`, { code: 'PUBMOI', hien_app: true }, tkChu);
    const f2 = await goi('PUT', `/pos/discount-codes/${idVcr}`, { code: 'PUBMOI' }, tkChu);
    const f3 = await goi('PUT', `/pos/discount-codes/${idVcr}`, { hien_app: true }, tkChu);
    const maVcr = (await db.queryOne('SELECT code FROM pos_discount_codes WHERE id = ?', [idVcr])).code;
    const dsF = ((await goi('GET', '/kh/ma-san-sale', undefined, undefined, { 'cf-connecting-ip': '10.6.6.4' })).j.data || []).map((x) => x.ma);
    k('M4f đổi tên voucher trong ví (đổi điểm) — kèm hoặc không kèm hiện App → 400 VOUCHER_KHONG_DOI_TEN, mã giữ nguyên, cửa App không có',
      f1.status === 400 && f1.j.code === 'VOUCHER_KHONG_DOI_TEN' && f2.status === 400 && f2.j.code === 'VOUCHER_KHONG_DOI_TEN' && f3.status === 400
      && maVcr === 'VCRKH1' && !dsF.includes('PUBMOI') && !dsF.includes('VCRKH1'), `${moTa(f1)} | ${moTa(f2)} | ${moTa(f3)} | ${maVcr} | ${dsF}`);
    // M4g (soát lần 2, K5): form Sửa của màn gửi lại ĐÚNG mã voucher (viết hoa) + hien_app:false + trường khác → 200, KHÔNG bị coi là đổi tên;
    // voucher dữ liệu cũ lưu chữ THƯỜNG, form gửi bản viết hoa → vẫn 200 (khác hoa / thường không phải đổi tên)
    const g1 = await goi('PUT', `/pos/discount-codes/${idVcr}`, { code: 'VCRKH1', hien_app: false, discount_value: 12, notes: 'sửa qua form' }, tkChu);
    await chenRieng('vcrthuong');
    await db.run("UPDATE pos_discount_codes SET hien_app = 0 WHERE code = 'vcrthuong'");
    await db.run("INSERT INTO pos_voucher_grants (code, customer_phone, status, granted_at, nguon) VALUES ('vcrthuong', ?, 'available', ?, 'doi_diem')", [A.sdt, getNow()]);
    const idThuong = (await db.queryOne("SELECT id FROM pos_discount_codes WHERE code = 'vcrthuong'")).id;
    const g2 = await goi('PUT', `/pos/discount-codes/${idThuong}`, { code: 'VCRTHUONG', hien_app: false, notes: 'sửa qua form' }, tkChu);
    // vòng sửa 4 (soát lần 3): mã bill dữ liệu cũ chữ thường — form Sửa gửi chữ hoa → 200 (nhánh MA_BILL cũ cũng không coi khác hoa / thường là đổi tên)
    await chenRieng('billthuong');
    await db.run("UPDATE pos_discount_codes SET hien_app = 0 WHERE code = 'billthuong'");
    await db.run("INSERT INTO pos_signup_codes (code, order_customer_phone, claimed_phone) VALUES ('billthuong', ?, ?)", [A.sdt, A.sdt]);
    const idBillThuong = (await db.queryOne("SELECT id FROM pos_discount_codes WHERE code = 'billthuong'")).id;
    const g3 = await goi('PUT', `/pos/discount-codes/${idBillThuong}`, { code: 'BILLTHUONG', hien_app: false, notes: 'sửa qua form' }, tkChu);
    k('M4g voucher đổi điểm: form Sửa gửi lại đúng mã → 200; voucher cũ / mã bill cũ chữ thường, form gửi chữ hoa → 200 (không coi là đổi tên)',
      g1.status === 200 && g2.status === 200 && g3.status === 200, `${moTa(g1)} | ${moTa(g2)} | ${moTa(g3)}`);
    // M5: mo = ma:<MÃ>
    const luc = getNow();
    const mo1 = await moJs.kiemMo(db, 'ma:SALE10', luc);
    const mo2 = await moJs.kiemMo(db, 'ma:TATHIEN', luc);
    const mo3 = await moJs.kiemMo(db, 'ma:VCRKH1', luc);
    k('M5a mo ma:<MÃ đang hiện> hợp lệ, hạn mặc định = cuối ngày hết hạn; mã không hiện / mã riêng → không hợp lệ',
      !!mo1 && mo1.het_han === `${ngay(3)}T23:59:59` && mo2 === null && mo3 === null, JSON.stringify({ mo1, mo2, mo3 }));
    const tl = await goi('POST', '/pos/thong-bao/tin', { loai: 'ma_san_sale', tieu_de: 'Mã giảm 10%', noi_dung: 'Nhập mã SALE10 khi đặt món', mo: 'ma:SALE10', gui_cho: 'tat_ca',
      hen_luc: tinh.congNgay(luc, 1).slice(0, 16) }, tkChu);
    const tl2 = await goi('POST', '/pos/thong-bao/tin', { loai: 'ma_san_sale', tieu_de: 'Mã TATHIEN', noi_dung: 'Mã TATHIEN', mo: 'ma:TATHIEN', gui_cho: 'tat_ca' }, tkChu);
    k('M5b soạn tin loại Mã săn sale mở mã đang hiện (mã chỉ có trong nội dung) → 200; mở mã không hiện → 400', tl.status === 200 && tl2.status === 400, `${moTa(tl)} | ${moTa(tl2)}`);
    // M5d (soát lần 2): chữ tin và chỗ mở phải cùng MỘT mã — chữ không có mã / có mã khác / chỉ có mã dài hơn (SALEVO2) → 400; chữ thường "salevo" → 200 (K5)
    const tinMa = (tieu, nd) => goi('POST', '/pos/thong-bao/tin', { loai: 'ma_san_sale', tieu_de: tieu, noi_dung: nd, mo: 'ma:SALEVO', gui_cho: 'tat_ca',
      hen_luc: tinh.congNgay(luc, 1).slice(0, 16) }, tkChu);
    const e1 = await tinMa('Mã  giảm 15k', 'Nhập mã khi đặt món');
    const e2 = await tinMa('Mã SALE10 giảm', 'Nhập mã SALE10');
    const e3 = await tinMa('Mã SALEVO2 giảm', 'Nhập SALEVO2');
    const e4 = await tinMa('Giảm 15k', 'nhập salevo khi đặt món');
    k('M5d tin mở ma:SALEVO mà chữ không có SALEVO (trống / mã khác / SALEVO2) → 400 MA_KHONG_CO_TRONG_CHU; chữ thường "salevo" → 200',
      [e1, e2, e3].every((e) => e.status === 400 && e.j.code === 'MA_KHONG_CO_TRONG_CHU') && e4.status === 200, `${moTa(e1)} | ${moTa(e2)} | ${moTa(e3)} | ${moTa(e4)}`);
    if (e4.j.tin) await db.run("UPDATE tb_km_tin SET trang_thai = 'huy' WHERE id = ?", [e4.j.tin.id]);   // không để tin thử này đi cùng nhịp M5c
    // vòng sửa 4 (soát lần 3): biên TRÁI (XSALEVO), ký tự trong lớp chữ của mã (SALEVO-2, SALEVO_X) → 400; mã chỉ ở TIÊU ĐỀ → 200 (vế "hoặc", K5)
    const e5 = await tinMa('Mã XSALEVO', 'Nhập XSALEVO');
    const e6 = await tinMa('Mã SALEVO-2', 'Nhập SALEVO-2');
    const e7 = await tinMa('Mã SALEVO_X', 'Nhập SALEVO_X');
    const e8 = await tinMa('Mã SALEVO giảm 15k', 'Nhập mã khi đặt món');
    k('M5e chuỗi nằm giữa XSALEVO / SALEVO-2 / SALEVO_X → 400 MA_KHONG_CO_TRONG_CHU; mã chỉ ở tiêu đề → 200',
      [e5, e6, e7].every((e) => e.status === 400 && e.j.code === 'MA_KHONG_CO_TRONG_CHU') && e8.status === 200, `${moTa(e5)} | ${moTa(e6)} | ${moTa(e7)} | ${moTa(e8)}`);
    if (e8.j.tin) await db.run("UPDATE tb_km_tin SET trang_thai = 'huy' WHERE id = ?", [e8.j.tin.id]);
    await db.run("UPDATE pos_discount_codes SET used_count = 6 WHERE code = 'SALE10'");
    const idTin = tl.j.tin && tl.j.tin.id;
    await gui.chayNhip(() => tinh.congNgay(luc, 1));
    const t5 = idTin ? await tin(idTin) : {};
    k('M5c tới giờ gửi mà mã đã hết lượt → Lỡ giờ (chỗ mở không còn), không gửi', t5.trang_thai === 'lo_gio' && t5.ly_do === 'cho_mo_khong_con', JSON.stringify(t5));
    const kt = await goi('GET', '/pos/thong-bao/khoi-tao', undefined, tkChu);
    k('M6 loại tin "Mã săn sale" đã bật (có trong /khoi-tao) + /khoi-tao có danh sách mã đang hiện (cùng vị từ cửa App)',
      (kt.j.loai || []).some((l) => l.ma === 'ma_san_sale') && Array.isArray(kt.j.ma_san_sale) && kt.j.ma_san_sale.some((x) => x.ma === 'SALEVO')
      && !kt.j.ma_san_sale.some((x) => x.ma === 'SALE10'), JSON.stringify(kt.j.ma_san_sale));
    let r = { status: 0, j: {} };
    for (let i = 0; i < 400 && r.status !== 429; i++) r = await goi('GET', '/kh/ma-san-sale', undefined, undefined, { 'cf-connecting-ip': '10.6.6.9' });
    k('M7 cửa mã săn sale chung trần lượt / IP với /menu → 429 QUA_NHIEU_LAN', r.status === 429 && r.j.code === 'QUA_NHIEU_LAN', moTa(r));
    await caiDat('tbkm_bo_gio_yen', null);
  });

  // ═══ B11 · xoá tài khoản xoá hộp tin ════════════════════════════════════
  muc('[X] B11: xoá tài khoản xoá tb_km_nhan của khách, cùng giao dịch');
  await ca('X', async () => {
    const X1 = await khachMoi('Khách xoá TK'), X2 = await khachMoi('Khách bị chặn xoá');
    const t = await tao({ hen_luc: L('09:00', '2030-02-01') }, L('08:00', '2030-02-01'));
    await gui.chayNhip(gioCo('09:00', '2030-02-01'));
    await db.run("INSERT INTO tb_km_dong_y (khach_id, loai, nen_tang, don_hang, uu_dai, luc, nguon) VALUES (?, 'apns', 'ios', 1, 1, ?, 'dang_ky_may')", [X1.id, getNow()]);
    const dem = async (id) => Number((await db.queryOne('SELECT COUNT(*) AS n FROM tb_km_nhan WHERE khach_id = ?', [id])).n);
    const truocA = await dem(A.id);
    const kq = await xoaTaiKhoan(await db.queryOne('SELECT * FROM pos_customers WHERE id = ?', [X1.id]));
    const so = Number((await db.queryOne('SELECT COUNT(*) AS n FROM tb_km_dong_y WHERE khach_id = ?', [X1.id])).n);
    k('X1 xoá tài khoản → hộp tin của khách hết; khách khác giữ nguyên; sổ đồng ý GIỮ', kq.daXoa && t.tin && (await dem(X1.id)) === 0 && (await dem(A.id)) === truocA && truocA > 0 && so === 1,
      JSON.stringify({ kq, x1: await dem(X1.id), a: [truocA, await dem(A.id)], so }));
    const ordId = Number((await db.run("INSERT INTO pos_orders (code, customer_phone, customer_name, total, payment_method, status, created_at) VALUES (?, ?, 'K', 1000, 'cash', 'completed', ?)",
      ['HD-X2-' + hex(6), X2.sdt, getNow()])).lastInsertRowid);
    await db.run("INSERT INTO pos_refund_requests (order_id, customer_phone, status) VALUES (?, ?, 'pending')", [ordId, X2.sdt]);
    const truoc2 = await dem(X2.id);
    const kq2 = await xoaTaiKhoan(await db.queryOne('SELECT * FROM pos_customers WHERE id = ?', [X2.id]));
    k('X2 xoá bị chặn (yêu cầu hoàn đang chờ) → hộp tin còn nguyên (cùng giao dịch)', kq2.loi === 'CON_DON_DANG_LAM' && truoc2 > 0 && (await dem(X2.id)) === truoc2,
      JSON.stringify({ kq2, truoc2, sau: await dem(X2.id) }));
  });

  // ═══ Màn quầy (tĩnh) ════════════════════════════════════════════════════
  muc('[U] màn quầy');
  await ca('U', async () => {
    const tep = (...p) => docTep(path.join(SRC, ...p));
    const man = tep('pages', 'ThongBaoKhach', 'index.jsx');
    k('U1 màn Thông báo: Báo cáo gọi /bao-cao · Gợi ý hôm nay gọi /goi-y · Tự động gọi PUT /luat/',
      // dò ĐÚNG lời gọi máy chủ (không dò chữ trơn — chú thích đầu hàm cũng có "/bao-cao", đột biến BV-UI-BAO-CAO sống ở bản dò chữ trơn)
      man.includes('api.get(`/thong-bao/tin/${id}/bao-cao`)') && man.includes("api.get('/thong-bao/goi-y')") && /Gợi ý hôm nay/.test(man)
      && man.includes('api.put(`/thong-bao/luat/${l.ma}`') && /kt\.tu_dong/.test(man));
    const mg = tep('pages', 'DiscountCodes.jsx');
    k('U2 màn Mã giảm giá có ô "Hiện trên App" và gửi hien_app', /Hiện trên App/.test(mg) && /hien_app: formData\.hien_app/.test(mg) && /hien_app: !!code\.hien_app/.test(mg));
    let t = null;
    try { t = await import(require('url').pathToFileURL(path.join(SRC, 'pages', 'ThongBaoKhach', 'tinh.js')).href); } catch { t = null; }
    k('U3 hàm thuần màn: tachMo("ma:SALE10") → kiểu ma; ghép lại đúng; tên chỗ mở đọc được',
      !!t && JSON.stringify(t.tachMo('ma:SALE10')) === JSON.stringify({ kieu: 'ma', ma: 'SALE10' }) && t.ghepMo({ kieu: 'ma', ma: 'SALE10' }) === 'ma:SALE10'
      && t.tenMo('ma:SALE10') === 'Mã SALE10');
    // U4 (soát lần 1): chọn mã A rồi đổi sang B → chữ tin mang B, không còn A (trước đây chỉ thay {ma} một lần: tin in mã A, mở mã B).
    // Chỉ thay đúng MÃ nguyên chữ — SALE100 không bị đụng khi đổi SALE10.
    const sn = tep('pages', 'ThongBaoKhach/SoanTin.jsx');
    k('U4 thayMa: {ma} → mã; mã cũ → mã mới (nguyên chữ, không đụng SALE100); SoanTin chọn mã dùng thayMa cho cả tiêu đề lẫn nội dung',
      !!t && typeof t.thayMa === 'function' && t.thayMa('Mã {ma} nhé', '', 'SALE10') === 'Mã SALE10 nhé'
      && t.thayMa('Nhập SALE10, không SALE100', 'SALE10', 'SALE20') === 'Nhập SALE20, không SALE100' && t.thayMa('SALE10', 'SALE10', 'SALE10') === 'SALE10'
      && /chonMaTin\(x, ma\)/.test(sn), t && t.thayMa ? t.thayMa('Nhập SALE10, không SALE100', 'SALE10', 'SALE20') : 'không có thayMa');
    // U5 (soát lần 2): chạy THẬT hàm chọn mã qua ba đường — A→B · A→"— chọn mã —"→B · A→đổi chỗ mở→quay lại→B. Đường nào chữ lệch mã thì
    // phép "chữ phải có đúng mã" chặn gửi (thieuMaTrongChu), màn và máy chủ cùng một luật.
    const mau = { tieu_de: 'Mã {ma} giảm 10%', noi_dung: 'Nhập {ma} khi đặt món', mo: 'ma:' };
    const chon = (f, ...ds) => ds.reduce((x, m) => (m === '@menu' ? { ...x, mo: 'menu' } : m === '@ma' ? { ...x, mo: 'ma:' } : t.chonMaTin(x, m)), f);
    let u5 = 'không có chonMaTin / thieuMaTrongChu';
    let dung5 = false;
    if (t && typeof t.chonMaTin === 'function' && typeof t.thieuMaTrongChu === 'function') {
      const a = chon(mau, 'SALE10', 'SALE20');
      const b = chon(mau, 'SALE10', '', 'SALE20');
      const c = chon(mau, 'SALE10', '@menu', '@ma', 'SALE20');
      u5 = JSON.stringify({ a, b, c, chanB: t.thieuMaTrongChu(b), chanC: t.thieuMaTrongChu(c) });
      dung5 = a.tieu_de === 'Mã SALE20 giảm 10%' && a.noi_dung === 'Nhập SALE20 khi đặt món' && a.mo === 'ma:SALE20' && !t.thieuMaTrongChu(a)
        && b.mo === 'ma:SALE20' && (!t.thieuMaTrongChu(b) ? /SALE20/.test(b.tieu_de + b.noi_dung) && !/SALE10/.test(b.tieu_de + b.noi_dung) : true)
        && c.mo === 'ma:SALE20' && (t.thieuMaTrongChu(c) || !/SALE10/.test(c.tieu_de + c.noi_dung))
        && t.thieuMaTrongChu({ tieu_de: 'Giảm', noi_dung: 'Nhập SALE100', mo: 'ma:SALE10' }) && !t.thieuMaTrongChu({ tieu_de: 'x', noi_dung: 'nhập sale10', mo: 'ma:SALE10' })
        && !t.thieuMaTrongChu({ tieu_de: 'x', noi_dung: 'y', mo: 'menu' })
        && JSON.stringify(chon(mau, 'SALE10', '')) === JSON.stringify({ tieu_de: 'Mã SALE10 giảm 10%', noi_dung: 'Nhập SALE10 khi đặt món', mo: 'ma:' })   // "— chọn mã —" không xoá chữ
        && /!moThieuMa\(mo\) && !thieuMaTrongChu\(f\);/.test(sn);   // nút Gửi (chuDu) chặn đúng vị từ
    }
    k('U5 chọn mã A→B / A→trống→B / A→đổi chỗ mở→B: chữ mang đúng mã B, hoặc nút Gửi bị chặn (chữ thiếu mã); SALE100 không tính là SALE10', dung5, u5);
    // U6 (vòng sửa 4, soát lần 3): MỘT bảng chuỗi cho cả màn quầy (thieuMaTrongChu) lẫn máy chủ (coMaTrongChu) — hai bên phải trả lời giống nhau và đúng
    const BANG = [['Mã SALE10 nhé', true], ['(sale10)!', true], ['mãSALE10.', true], ['BIGSALE10', false], ['SALE100', false], ['SALE10-2', false],
      ['SALE10_X', false], ['A-SALE10', false], ['X_SALE10', false], ['không có mã', false]];
    let lech6 = 'không có thieuMaTrongChu / coMaTrongChu';
    if (t && typeof t.thieuMaTrongChu === 'function' && typeof tinh.coMaTrongChu === 'function') {
      lech6 = BANG.filter(([chu, co]) => tinh.coMaTrongChu(chu, 'SALE10') !== co
        || t.thieuMaTrongChu({ tieu_de: chu, noi_dung: 'x', mo: 'ma:SALE10' }) === co || t.thieuMaTrongChu({ tieu_de: 'x', noi_dung: chu, mo: 'ma:SALE10' }) === co)
        .map(([chu]) => chu).join(' | ') || '';
    }
    k('U6 cùng bảng 10 chuỗi (biên trái / phải, -, _, hoa thường, dấu câu): màn quầy (tiêu đề hoặc nội dung) và máy chủ trả lời giống nhau, đúng', lech6 === '', lech6);
  });

  // ═══ Sao lưu: bảng luật tự động (soát lần 1 — dòng BANG_TIN_KM chưa có ca) ═══
  muc('[S] sao lưu tb_km_luat: xuất được, khôi phục BỎ QUA (không ghi đè luật đang chạy)');
  await ca('S', async () => {
    const XLSX = require(path.join(GOC, 'node_modules', 'xlsx'));
    await db.run("UPDATE tb_km_luat SET tieu_de = 'Tiêu đề trong tệp' WHERE ma = 'gio_vang'");
    const r = await fetch(goc + '/pos/backup/export-all', { headers: { Authorization: 'Bearer ' + tkChu } });
    let wb = null;
    try { wb = XLSX.read(Buffer.from(await r.arrayBuffer()), { type: 'buffer' }); } catch { /* không phải xlsx */ }
    const trang = 'App - Tin tự động';
    k('S1 sao lưu toàn bộ có trang "App - Tin tự động" có dòng', r.status === 200 && !!wb && !!wb.Sheets[trang] && XLSX.utils.sheet_to_json(wb.Sheets[trang]).length > 0,
      `HTTP ${r.status} · ${wb ? wb.SheetNames.join(',') : ''}`);
    const wb2 = XLSX.utils.book_new();
    for (const s of wb ? wb.SheetNames : []) if (s === '_Metadata' || s === trang) XLSX.utils.book_append_sheet(wb2, wb.Sheets[s], s);
    const tep2 = XLSX.write(wb2, { type: 'buffer', bookType: 'xlsx' });
    await db.run("UPDATE tb_km_luat SET tieu_de = 'Tiêu đề đang chạy' WHERE ma = 'gio_vang'");
    const guiTep = async (duong) => {
      const f = new FormData(); f.append('file', new Blob([tep2]), 'sl.xlsx');
      const x = await fetch(goc + '/pos/backup/' + duong, { method: 'POST', headers: { Authorization: 'Bearer ' + tkChu }, body: f });
      let j = {}; try { j = await x.json(); } catch { /* không phải JSON */ }
      return { status: x.status, j };
    };
    const xt = await guiTep('preview-restore');
    const kp = await guiTep('restore');
    const sau = await db.queryOne("SELECT tieu_de FROM tb_km_luat WHERE ma = 'gio_vang'");
    k('S2 tệp mang trang luật: xem trước bỏ qua (TIN_KM_KHONG_KHOI_PHUC), khôi phục 200 mà luật đang chạy KHÔNG bị ghi đè',
      xt.status === 200 && (xt.j.preview || []).some((m) => m.table === 'tb_km_luat' && m.status === 'skipped' && m.code === 'TIN_KM_KHONG_KHOI_PHUC')
      && kp.status === 200 && !!sau && sau.tieu_de === 'Tiêu đề đang chạy',
      `HTTP ${xt.status} ${JSON.stringify((xt.j.preview || []).map((m) => m.table + ':' + (m.code || m.status)))} | HTTP ${kp.status} ${kp.j.error || ''} | ${sau && sau.tieu_de}`);
  });

  sv.close(); apns.close(); webSv.close();
  return ket();
}

function ket() {
  noiLai();
  console.log(`\n  ${C.dam}${dat} đạt · ${hong} hỏng${C.het}\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => {
  noiLai();
  console.error(`\n${C.do}✖ Bài thử sập: ${e.message}${C.het}\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(2);
});
