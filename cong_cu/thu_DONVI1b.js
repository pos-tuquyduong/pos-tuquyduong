#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ DONVI-1b — đổi hộ ở quầy: lịch tự đổi nhưng CHỜ giỏ dở xong (nhịp quầy), "Đổi hộ ngay" không chờ, két từng hộ một khay (Σ hai khay = cả
 *  quán), dòng hộ trên bill theo hộ của ĐƠN, huỷ / hoàn / đền đơn hộ khác cần quyền + PIN, lịch từ chối hộ chưa có cổng chuyển khoản.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có POST /pos/ho/nhip, server/ho/ket.js, cong.js). Xanh ngay từ đầu = vô giá trị (K3).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_DONVI1b.js
 *
 *  Khuôn thu_DONVI1a.js: database.js + libsql thật trên kho TẠM (ketNoiKho giả, P8); express riêng mount đúng đường như index.js; giờ giả thay Date
 *  toàn cục — một NGÀY chạy từ sáng tới tối, các mục nối nhau theo giờ (két là sổ nối tiếp). Số tiền mong đợi là số TÍNH TAY.
 *  Lịch thử: 06:00–12:00 hộ 1 · 12:00–19:00 hộ 2 · ngoài khung = hộ 1.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_donvi1b_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_dv1b_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_dv1b_kh_' + ngauNhien();
process.env.CONG_QR = 'tingee';
const tenBien = (ho, duoi) => (ho === 1 ? `TINGEE_${duoi}` : `TINGEE_HO${ho}_${duoi}`);
const datCong = (ho) => { for (const [d, v] of [['CLIENT_ID', 'c' + ngauNhien()], ['SECRET_TOKEN', 's' + ngauNhien()], ['SO_TK', `99900012${ho}0`], ['BIN', `97000${ho}`]]) process.env[tenBien(ho, d)] = v; };
const boCong = (ho) => { for (const d of ['CLIENT_ID', 'SECRET_TOKEN', 'SO_TK', 'BIN']) delete process.env[tenBien(ho, d)]; };
boCong(2);
datCong(1);
const PIN = '2468', PIN_QL = '135790';

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = console.error = console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const js = (x) => JSON.stringify(x);
const thuTai = (f) => { try { return require(path.join(GOC, 'server', f)); } catch (e) { return null; } };   // tệp mới của việc: bản gốc chưa có → ca đỏ, bài không sập

const DateGoc = Date;
const datGio = (ms) => {
  if (ms == null) { global.Date = DateGoc; return; }
  const lech = ms - DateGoc.now();
  global.Date = class extends DateGoc {
    constructor(...a) { super(...(a.length ? a : [DateGoc.now() + lech])); }
    static now() { return DateGoc.now() + lech; }
  };
};
const HOM_NAY = new DateGoc().toLocaleString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).slice(0, 10);
const msCua = (gio, ngay = HOM_NAY) => DateGoc.parse(`${ngay}T${gio}+07:00`);
const luc = (gio, ngay) => datGio(msCua(gio, ngay));
const ngayCach = (n) => new DateGoc(DateGoc.parse(`${HOM_NAY}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
const LICH = [{ tu: '06:00', den: '12:00', ho: 1 }, { tu: '12:00', den: '19:00', ho: 2 }];
const TEN1 = 'HỘ KINH DOANH TỨ QUÝ ĐƯỜNG', TEN2 = 'HỘ KINH DOANH SAMI 15';

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  const db = require(path.join(GOC, 'server', 'database.js'));
  const { getNow } = require(path.join(GOC, 'server', 'utils', 'helpers.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);

  const R = (f) => path.join(GOC, 'server', 'routes', f);
  const app = express();
  app.use(express.json());
  for (const [duong, f] of [['orders', 'don-mo-rong.js'], ['orders', 'orders.js'], ['wallets', 'wallets.js'], ['settings', 'settings.js'], ['hoa-don', 'hoaDon.js'],
    ['reports', 'reports.js'], ['refunds', 'refunds.js'], ['damages', 'damages.js'], ['packages', 'packages.js'], ['thanh-toan', 'thanh-toan.js'], ['backup', 'backup.js']]) {
    app.use('/api/pos/' + duong, require(R(f)));
  }
  for (const [duong, f] of [['kenh', 'kenh/duong.js'], ['viec', 'viec/duong.js'], ['hoan', 'hoan/duong.js'], ['ho', 'ho/duong.js']]) app.use('/api/pos/' + duong, require(path.join(GOC, 'server', f)));
  const nhip = thuTai('ho/nhip.js'), ket = thuTai('ho/ket.js'), hoDuLieu = require(path.join(GOC, 'server', 'ho', 'duLieu.js')), hoTinh = require(path.join(GOC, 'server', 'ho', 'tinh.js'));
  const doiSoat = require(path.join(GOC, 'server', 'utils', 'doiSoat.js'));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  // ── Dữ liệu nền ──────────────────────────────────────────────────────────
  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const ky = (id) => jwt.sign({ userId: id }, KHOA_NV, { expiresIn: '30d' });
  const tkChu = ky(chu.id);
  const themNguoi = async (ten, vai, quyen = '') => {
    const id = Number((await db.run('INSERT INTO pos_users (username, password, display_name, role, is_active, created_at) VALUES (?, ?, ?, ?, 1, ?)', [ten, 'x', ten, vai, getNow()])).lastInsertRowid);
    if (vai === 'manager') await db.run('UPDATE pos_users SET quyen_them = ?, pin_duyet_bam = ? WHERE id = ?', [quyen, bcrypt.hashSync(PIN_QL, 4), id]);
    return ky(id);
  };
  const tkNv = await themNguoi('nv_dv1b', 'staff');
  const tkQl = await themNguoi('ql_thuong', 'manager', 'qt_hoan_tien');            // quản lý CHƯA được trao quyền hộ khác
  const tkQlHo = await themNguoi('ql_ho', 'manager', 'qt_don_ho_khac,qt_hoan_tien');   // quản lý ĐƯỢC trao
  const datCaiDat = (key, value) => db.run(`INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [key, String(value), getNow()]);
  for (const [a, b] of [['loyalty_enabled', 'false'], ['flash_enabled', 'false'], ['signup_enabled', '0'], ['thanh_toan_payos_bat_buoc', '0'],
    ['store_ten_ho_kd', TEN1], ['store_ma_so_thue', '0123456789'], ['store_address', 'LK4 - 129 Trương Định']]) await datCaiDat(a, b);
  await db.run("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu_dv1b', ?)", [bcrypt.hashSync(PIN, 4), getNow()]);
  for (const q of ['refund_package', 'manage_orders', 'approve_refund', 'cancel_order']) {
    await db.run("INSERT INTO pos_permissions (role, permission, allowed, created_at) VALUES ('manager', ?, 1, ?) ON CONFLICT(role, permission) DO UPDATE SET allowed = 1", [q, getNow()]);
  }
  const sp = await db.queryOne('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 1');
  await db.run('UPDATE pos_products SET price = 1000, ton_gan_nhat = NULL WHERE id = ?', [sp.id]);   // giá 1.000 → số lượng = số nghìn
  const mon = (sl = 1) => ({ product_id: sp.id, sx_product_type: sp.sx_product_type, sx_product_id: sp.sx_product_id, quantity: sl });

  const goi = async (method, url, body, tk = tkChu) => {
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers: { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(tk ? { Authorization: 'Bearer ' + tk } : {}) },
        body: body !== undefined ? JSON.stringify(body) : undefined });
      const tho = await r.text();
      let j = {}; try { j = JSON.parse(tho); } catch { /* không phải JSON */ }
      return { status: r.status, j: j ?? {}, tho };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}${r.j.error ? ' · ' + r.j.error : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const mot = (sql, p = []) => db.queryOne(sql, p).catch((e) => ({ loi: e.message }));
  const nhieu = (sql, p = []) => db.query(sql, p).catch(() => []);
  const dem = async (sql, p = []) => Number((await db.queryOne(sql, p).catch(() => null))?.n ?? -1);
  const hoDon = async (id) => (await mot('SELECT ho_id FROM pos_orders WHERE id = ?', [id]))?.ho_id;
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.message); } finally { datGio(null); } };

  /** Đơn `nghin` nghìn đồng. cach: 'cash' | 'transfer'. → id đơn. */
  const ban = async (nghin, cach = 'cash', them = {}) => {
    const t = nghin * 1000;
    if (cach === 'transfer') {   // chuyển khoản chỉ vào qua phiên (QR / xác nhận tay)
      const p = (await goi('POST', '/pos/thanh-toan/phien', { don: { items: [mon(nghin)] }, cach: 'ck_tay' })).j.phien || {};
      const x = await goi('POST', `/pos/thanh-toan/phien/${p.id}/xac-nhan-tay`, { ly_do: 'khách chuyển khoản QR tĩnh' });
      const id = (await mot('SELECT order_id FROM pos_phien_thanh_toan WHERE id = ?', [p.id]))?.order_id;
      if (!id) throw new Error('không chốt được phiên chuyển khoản: ' + moTa(x));
      return id;
    }
    const r = await goi('POST', '/pos/orders', { items: [mon(nghin)], payment_method: cach, ...(cach === 'cash' ? { cash_amount: t, cash_received: t, change_amount: 0 } : {}),
      ...them });
    if (r.status !== 200 && r.status !== 201) throw new Error('không tạo được đơn: ' + moTa(r));
    return r.j.order?.id;
  };
  const nhipQuay = (may, coGio = false, tk = tkNv) => goi('POST', '/pos/ho/nhip', { may, co_gio: coGio }, tk);
  const lenTuoi = () => nhip?.khoiDong(Date.now() - 3600000);   // máy chủ đã chạy từ một giờ trước, chưa máy nào báo
  const doiTay = (ho, them = {}, tk = tkChu) => goi('POST', '/pos/ho/doi-tay', { ho, pin: PIN, ...them }, tk);
  const lich = (l, them = {}) => goi('PUT', '/pos/ho/lich', { lich: l, mac_dinh: 1, pin: PIN, ...them });
  const tuyChinh = (b, tk = tkChu) => goi('PUT', '/pos/ho/tuy-chinh', { pin: PIN, ...b }, tk);
  const demKet = (so, deLai, them = {}) => goi('POST', '/pos/reports/doi-soat/ghi', { loai: 'ket', ky: HOM_NAY, so_tien: so, de_lai: deLai, ...them });
  const demKhay = (ho, so, deLai, tk = tkChu) => goi('POST', '/pos/reports/doi-soat/ghi', { loai: 'ket', ky: getNow().slice(0, 10), khay: ho, so_tien: so, de_lai: deLai }, tk);
  const soDoi = () => dem('SELECT COUNT(*) AS n FROM pos_ho_doi');
  const doiCuoi = () => mot('SELECT * FROM pos_ho_doi ORDER BY id DESC LIMIT 1');
  const xemKet = async (ngay = HOM_NAY) => {
    imLang();
    try { return doiSoat.ketNgay ? await doiSoat.ketNgay(ngay) : { ket: (await doiSoat.chayDoiSoat({ kieu: 'ngay', ngay })).ket }; } finally { noiLai(); }
  };
  const khayCua = (kq, ho) => (kq.ket_ho || []).find((x) => x.ho === ho) || {};
  const dsHo = () => goi('GET', '/pos/ho');
  /** Σ tiền mặt hai khay trong [tu, den] = tienTheoSo cả quán (công thức cũ, không hộ); cả CK. → { lech, chi tiết }. */
  const soSanhTong = async (tu, den, hetNgay = ngayCach(1)) => {
    const ra = {};
    for (const cach of ['cash', 'transfer']) {
      const caQuan = (await doiSoat.tienTheoSo(tu, den, cach)).rong;
      if (!ket) { ra[cach] = 'chưa có'; continue; }
      const moc = await ket.mocHaiKhay(db.query);
      const cuoi = `${hetNgay}T00:00:00`;
      const hai = [];
      for (const ho of [1, 2]) hai.push(await ket.tienKhay(db.query, { ho, tu: `${tu}T00:00:00`, den: cuoi, moc }, cach));
      ra[cach] = { caQuan, hai, dung: hai[0] + hai[1] === caQuan };
    }
    return ra;
  };

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A] quán MỘT hộ — không đổi gì (K5)');
  await chay('A', async () => {
    luc('09:00:00', ngayCach(-1));
    const cu = await ban(5);
    await db.run('UPDATE pos_orders SET ho_id = NULL WHERE id = ?', [cu]);   // đơn trước DONVI-1a: chưa có hộ
    lenTuoi();
    const a1 = await nhipQuay('may-a', false);
    k('A1 nhịp ở quán một hộ → 200 { nhieu_ho: false }, không trả hộ / màu nào', la(a1, 200) && a1.j.nhieu_ho === false && a1.j.dang_ban === undefined && a1.j.cho_doi === undefined, js(a1.j));
    k('A2 … và không ghi trạng thái, không ghi nhật ký đổi hộ', (await dem("SELECT COUNT(*) AS n FROM pos_settings WHERE key = 'ho_dang_ban'")) === 0 && (await soDoi()) === 0, `${await soDoi()}`);
    const dk = await goi('POST', '/pos/reports/doi-soat/ghi', { loai: 'ket', ky: ngayCach(-1), so_tien: 5000, de_lai: 5000 });
    const dong = await mot("SELECT * FROM pos_doi_soat_ghi WHERE loai = 'ket' ORDER BY id DESC LIMIT 1");
    k('A3 đếm két quán một hộ → ghi như trước, ho_id trống', la(dk, 201) && dong.ho_id === null && dong.de_lai === 5000, `${moTa(dk)} ${js(dong)}`);
    const kq = await xemKet(ngayCach(-1));
    k('A4 két quán một hộ: đúng các ô và số như trước (ngày đếm đầu tiên — chưa có mốc), không có khay theo hộ', js(Object.keys(kq.ket).sort()) === js(['ky', 'trang_thai', 'so_dem', 'de_lai', 'nguoi', 'luc', 'moc', 'so_theo_so', 'chenh', 'lich_su'].sort())
      && kq.ket.trang_thai === 'chua_co_moc' && kq.ket.so_dem === 5000 && kq.ket.so_theo_so === null && kq.ket_ho === undefined && kq.khay_rut === undefined, js(kq.ket));
    const kqN = await xemKet();
    k('A4b hôm nay chưa đếm: mốc hôm qua 5.000, sổ 5.000', kqN.ket.trang_thai === 'chua_dem' && kqN.ket.so_theo_so === 5000 && kqN.ket.moc?.ky === ngayCach(-1), js(kqN.ket));
    const hd = await goi('GET', `/pos/hoa-don/${cu}`);
    k('A5 bill khi công tắc TẮT (mặc định): không có dòng hộ', la(hd, 200) && !('dong_ho' in (hd.j.hoa_don?.quan || {})) && !!hd.j.hoa_don?.quan, js(hd.j.hoa_don?.quan));
    const r = await dsHo();
    k('A6 GET /pos/ho: hộ 1 tông đỏ son, tiền đầu két 0, dòng bill tắt, đủ bốn tông', la(r, 200) && r.j.ho?.[0]?.tong === 'do_son' && r.j.ho[0].tien_dau_ket === 0 && r.j.dong_bill === false
      && js((r.j.cac_tong || []).map((t) => t.ma)) === js(['do_son', 'hong_pastel', 'xanh_ngoc', 'xanh_thien_thanh']), js(r.j).slice(0, 300));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[H] cài đặt hộ — lịch chỉ nhận hộ đã có cổng chuyển khoản; tông, tiền đầu két, công tắc bill: chủ quán + PIN');
  await chay('H', async () => {
    luc('07:00:00');
    const t = await goi('POST', '/pos/ho', { ten_ho_kd: TEN2, nguoi_dai_dien: 'Trần B', ma_so_thue: '012345678912', dia_chi: '12 Phố Huế', pin: PIN });
    k('H0 thêm hộ 2', t.status === 200 || t.status === 201, moTa(t));
    const h1 = await lich(LICH);
    const h1b = await lich([], { mac_dinh: 2 });
    k('H1 hộ 2 chưa có cổng: lưu lịch có hộ 2 → 400 HO_CHUA_CO_CONG, câu nêu tên hộ', la(h1, 400, 'HO_CHUA_CO_CONG') && h1.j.error === `Cài tài khoản nhận chuyển khoản cho ${TEN2} trước`, moTa(h1));
    k('H1b … đặt hộ 2 làm hộ mặc định cũng bị từ chối, lịch và mặc định giữ nguyên', la(h1b, 400, 'HO_CHUA_CO_CONG') && js((await dsHo()).j.lich) === '[]' && (await dsHo()).j.mac_dinh === 1, moTa(h1b));
    const h2 = await lich([{ tu: '06:00', den: '12:00', ho: 1 }]);
    k('H2 lịch chỉ có hộ 1 → vẫn lưu được (không chặn oan)', la(h2, 200), moTa(h2));
    datCong(2);
    const h3 = await lich(LICH);
    k('H3 cài cổng cho hộ 2 rồi → lưu lịch được', la(h3, 200), moTa(h3));
    const truoc = await dem("SELECT COUNT(*) AS n FROM pos_nhat_ky_cai_dat WHERE khoa = 'ho_tien_dau_ket'");
    const h4 = await tuyChinh({ ho: 2, tien_dau_ket: 300000, tong: 'xanh_thien_thanh' });
    const r = await dsHo();
    const ho2 = r.j.ho?.find((h) => h.id === 2) || {};
    k('H4 chủ quán + PIN đặt tiền đầu két 300.000 và tông cho hộ 2 → đọc lại đúng, hộ 1 không đổi, có nhật ký Cài đặt', la(h4, 200) && ho2.tien_dau_ket === 300000 && ho2.tong === 'xanh_thien_thanh'
      && r.j.ho[0].tong === 'do_son' && r.j.ho[0].tien_dau_ket === 0 && ho2.co_cong === true && (await dem("SELECT COUNT(*) AS n FROM pos_nhat_ky_cai_dat WHERE khoa = 'ho_tien_dau_ket'")) === truoc + 1, `${moTa(h4)} ${js(ho2)}`);
    const sai = [await tuyChinh({ ho: 2, tong: 'tim_mong_mo' }), await tuyChinh({ ho: 2, tien_dau_ket: -1 }), await tuyChinh({ ho: 2, tien_dau_ket: 1000.5 }), await tuyChinh({ ho: 9, tong: 'do_son' }),
      await tuyChinh({ dong_bill: 'co' }), await tuyChinh({ ho: 2 })];
    k('H5 tông lạ · tiền âm · tiền lẻ · hộ không có · công tắc không phải bật/tắt · thân trống → 400 TUY_CHINH_HO_SAI', sai.every((x) => la(x, 400, 'TUY_CHINH_HO_SAI')), sai.map(moTa).join(' | '));
    const q = [await tuyChinh({ dong_bill: true }, tkNv), await tuyChinh({ dong_bill: true }, tkQl), await goi('PUT', '/pos/ho/tuy-chinh', { dong_bill: true }), await tuyChinh({ dong_bill: true, pin: '0000' })];
    k('F2 tuỳ chỉnh: nhân viên 403 · quản lý 403 · thiếu PIN 403 CAN_PIN_CHU_QUAN · sai PIN 400 — công tắc vẫn tắt', q[0].status === 403 && q[1].status === 403 && la(q[2], 403, 'CAN_PIN_CHU_QUAN')
      && la(q[3], 400, 'PIN_CHU_QUAN_SAI') && (await dsHo()).j.dong_bill === false, q.map(moTa).join(' | '));
    const f1 = [];
    for (const khoa of ['ho_dang_ban', 'ho_tong_mau', 'ho_dong_bill', 'ho_tien_dau_ket']) {
      const x = await goi('PUT', '/pos/settings', { [khoa]: '1' });
      f1.push([khoa, x.status, (await mot('SELECT value FROM pos_settings WHERE key = ?', [khoa]))?.value === '1']);
    }
    k('F1 khoá hộ mới không ghi được qua cửa Cài đặt chung (PUT /settings)', f1.every(([, s, ghi]) => s >= 400 && s < 500 && !ghi), js(f1));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B] tới giờ thì đổi — nhưng chờ mọi máy bán xong giỏ đang dở');
  await chay('B', async () => {
    luc('08:00:00');
    lenTuoi();
    const b0 = await nhipQuay('may-1', false);
    k('B0 nhịp đầu tiên khi quán có hai hộ: trạng thái = hộ của lịch (hộ 1) + tên + tông; KHÔNG tính là một lần đổi, chưa mở két', la(b0, 200) && b0.j.nhieu_ho === true && b0.j.dang_ban?.ho === 1
      && b0.j.dang_ban.ten === TEN1 && b0.j.dang_ban.tong === 'do_son' && !b0.j.cho_doi && (await soDoi()) === 0 && (await dem("SELECT COUNT(*) AS n FROM pos_doi_soat_ghi WHERE loai = 'ket_mo'")) === 0, js(b0.j));
    await ban(100);   // sáng, hộ 1: +100.000 tiền mặt
    luc('11:59:50');
    await nhipQuay('may-1', true);
    luc('12:00:05');
    const b1 = await nhipQuay('may-2', false);
    const donCho = await ban(20);
    k('B1 12:00:05 máy 1 còn giỏ dở → chưa đổi: máy 2 vẫn thấy hộ 1, có cho_doi hộ 2 (chưa quá hạn)', b1.j.dang_ban?.ho === 1 && b1.j.cho_doi?.ho === 2 && b1.j.cho_doi.qua_tran === false && b1.j.cho_doi.ten === TEN2, js(b1.j));
    k('B1b đơn bán lúc giỏ còn dở (sau 12:00) vẫn tính hộ 1', (await hoDon(donCho)) === 1, String(await hoDon(donCho)));
    luc('12:15:04');
    await nhipQuay('may-1', true);
    const b2a = await nhipQuay('may-2', false);
    luc('12:15:06');
    const b2b = await nhipQuay('may-2', false);
    k('B2 chờ 14 phút 59 → chưa quá hạn; 15 phút 01 → quá hạn (hiện dải nhắc) nhưng KHÔNG tự ép đổi', b2a.j.cho_doi?.qua_tran === false && b2b.j.cho_doi?.qua_tran === true && b2b.j.dang_ban?.ho === 1
      && b2b.j.cho_doi.tu_luc?.startsWith(`${HOM_NAY}T12:00:0`), `${js(b2a.j.cho_doi)} ${js(b2b.j.cho_doi)}`);
    // hết nhịp: máy 1 báo giỏ dở lúc 12:15:04 rồi tắt máy
    luc('12:16:18');
    const b3a = await nhipQuay('may-2', false);
    k('B3 máy có giỏ dở im 74 giây → vẫn chặn', b3a.j.dang_ban?.ho === 1, js(b3a.j));
    luc('12:16:20');
    const n0 = await soDoi();
    const [x, y] = await Promise.all([nhipQuay('may-2', false), nhipQuay('may-3', false)]);
    k('B4 im 76 giây → máy đó coi như tắt: đổi sang hộ 2. Hai máy nhịp cùng lúc → ĐÚNG MỘT lần đổi', x.j.dang_ban?.ho === 2 && y.j.dang_ban?.ho === 2 && !x.j.cho_doi && n0 === 0 && (await soDoi()) === 1,
      `${js(x.j)} ${js(y.j)} · ${await soDoi()} lần`);
    const d = await doiCuoi();
    k('G1 nhật ký đổi hộ: 1 → 2, "Lịch tự đổi", đúng giờ', Number(d?.tu_ho) === 1 && Number(d?.sang_ho) === 2 && d.theo === 'lich' && d.nguoi === 'Lịch tự đổi' && String(d.luc).startsWith(`${HOM_NAY}T12:16:2`), js(d));
    k('C1 máy tính tiền khay hộ 1 lúc rút = để lại hôm qua 5.000 + bán sáng 100.000 + 20.000 = 125.000', Number(d?.ket_may) === 125000, js(d));
    const mo = await nhieu("SELECT * FROM pos_doi_soat_ghi WHERE loai = 'ket_mo'");
    k('C9 mở két hộ 2: máy tự ghi MỘT dòng "mở két" = tiền đầu két 300.000 (không hỏi nhân viên); hộ 1 có mốc rồi nên không ghi', mo.length === 1 && Number(mo[0].ho_id) === 2 && mo[0].de_lai === 300000 && mo[0].so_tien === 300000, js(mo));
    const sau = await ban(50);
    k('B5 đơn sau khi đổi → hộ 2', (await hoDon(sau)) === 2, String(await hoDon(sau)));
    const b6 = [await nhipQuay('x'.repeat(5000), true), await goi('POST', '/pos/ho/nhip', { may: 'z', co_gio: false }, null)];
    k('F4 tên máy dài 5.000 ký tự vẫn 200 (máy chủ cắt); không đăng nhập → 401', la(b6[0], 200) && b6[1].status === 401, b6.map(moTa).join(' | '));
    lenTuoi();
    for (let i = 0; i < 130; i++) nhip?.ghi('may-rac-' + i, false);
    nhip?.ghi('co-gio', true);
    for (let i = 0; i < 130; i++) nhip?.ghi('may-rac2-' + i, false);
    k('F4b gửi 260 tên máy lạ → trần số máy giữ được, máy ĐANG có giỏ không bị đẩy ra', nhip?.coGioDo() === true, String(nhip?.coGioDo()));
  });
  await chay('B-nhịp', async () => {
    // Vừa khởi động lại: chưa nghe hết các máy → chưa đổi. Dùng đổi tay về hộ 1 hết hạn → lịch lại là hộ 2.
    luc('12:30:00');
    k('B8 vừa khởi động (< 75 giây) mà hôm nay đã bán → chưa đổi; 76 giây → đổi được', !!nhip && await (async () => {
      nhip.khoiDong(Date.now() - 74000);
      const a = await hoDuLieu.duocDoi(db, getNow());
      nhip.khoiDong(Date.now() - 76000);
      const b = await hoDuLieu.duocDoi(db, getNow());
      nhip.khoiDong(Date.now() - 1000);
      const c = await hoDuLieu.duocDoi(db, `${ngayCach(2)}T06:00:00`);   // ngày chưa có đơn nào → không phải chờ
      return a === false && b === true && c === true;
    })());
    lenTuoi();
    const nay = Date.now();
    nhip?.ghi('m', true, nay);
    k('B3b ngưỡng nhịp: 75 giây còn tính, 75,001 giây thì không', nhip?.coGioDo(nay + 75000) === true && nhip?.coGioDo(nay + 75001) === false);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C] két: mỗi hộ một khay — tiền theo hộ của BILL; hai khay cộng lại đúng bằng cả quán');
  let billCho, donHo1, donHo1b, donHo1c, donVi, donGoi, sdtVi;
  await chay('C', async () => {
    lenTuoi();
    luc('12:40:00');
    const gan = async (id) => { await db.run('UPDATE pos_orders SET ho_id = 1 WHERE id = ?', [id]); return id; };   // như đơn của phiên hộ 1 chốt sau lúc đổi
    billCho = await ban(30);   // bill mang ra bàn chưa thu (cửa bán mới không tạo ghi nợ nữa — dựng như dữ liệu đang có)
    await db.run("UPDATE pos_orders SET ho_id = 1, created_at = ?, payment_method = 'cho_thu', payment_status = 'pending', cash_amount = 0, debt_amount = 30000 WHERE id = ?", [`${HOM_NAY}T11:00:00`, billCho]);
    const rut0 = (await xemKet()).khay_rut?.[0] || {};
    k('C10 khay hộ 1 đã rút: chờ đếm, máy tính 125.000, tên hộ', rut0.ho === 1 && rut0.cho_dem === true && rut0.ket_may === 125000 && rut0.so_hien_tai === 125000 && rut0.ten_ho === TEN1, js(rut0));
    luc('12:41:00');
    const thu = await goi('POST', `/pos/orders/${billCho}/pay-debt`, { amount: 30000, cash_amount: 30000, payment_method: 'cash' }, tkNv);
    const kq = await xemKet();
    k('C5 thu bill hộ 1 lúc quầy đang bán hộ 2 → tiền vào khay HỘ 1 (155.000), khay hộ 2 không đổi (300.000 + 50.000)', la(thu, 200) && kq.khay_rut?.[0]?.so_hien_tai === 155000
      && khayCua(kq, 2).so_theo_so === 350000 && kq.ket?.ho === 2, `${moTa(thu)} ${js(kq.khay_rut)} · hộ 2 ${khayCua(kq, 2).so_theo_so}`);
    k('E6 thu bill hộ khác không bị cổng hộ khác chặn (Q5)', la(thu, 200) && (await hoDon(billCho)) === 1, moTa(thu));
    // đếm khay rút: thiếu 5.000
    luc('12:45:00');
    const d1 = await demKhay(1, 150000, 100000);
    const s1 = khayCua(await xemKet(), 1);
    k('C2 đếm khay hộ 1 được 150.000 → lệch −5.000 (sổ 155.000)', la(d1, 201) && s1.trang_thai === 'lech' && s1.chenh === -5000 && s1.so_theo_so === 155000 && s1.so_dem === 150000, `${moTa(d1)} ${js(s1)}`);
    luc('12:46:00');
    await demKhay(1, 156000, 100000);
    const s1b = khayCua(await xemKet(), 1);
    luc('12:47:00');
    await demKhay(1, 155000, 100000);
    const s1c = khayCua(await xemKet(), 1);
    const dongDem = await mot("SELECT * FROM pos_doi_soat_ghi WHERE loai = 'ket' ORDER BY id DESC LIMIT 1");
    k('C2b đếm lại 156.000 → +1.000; đếm lại 155.000 → khớp; dòng sau đè dòng trước, đủ 3 dòng lịch sử; dòng ghi hộ 1', s1b.chenh === 1000 && s1c.trang_thai === 'khop' && s1c.chenh === 0 && s1c.lich_su?.length === 3
      && Number(dongDem.ho_id) === 1 && dongDem.ky === HOM_NAY, `${js(s1b.chenh)} ${js(s1c)}`);
    k('C10b đếm xong thì khay hộ 1 hết "chờ đếm"', (await xemKet()).khay_rut?.[0]?.cho_dem === false, js((await xemKet()).khay_rut));
    const soDong = () => dem("SELECT COUNT(*) AS n FROM pos_doi_soat_ghi WHERE loai = 'ket'");
    const n0 = await soDong();
    const saiHo = [await demKhay(7, 1000, 0), await demKhay('abc', 1000, 0), await demKhay('2', 1000, 0), await demKhay(null, 1000, 0)];
    k('C11 đếm khay của hộ chưa có khay → 409 KHAY_KHONG_CO; mã lạ / chữ / trống → 409 KHAY_CHUA_RO; không ghi', la(saiHo[0], 409, 'KHAY_KHONG_CO') && saiHo.slice(1).every((x) => la(x, 409, 'KHAY_CHUA_RO')) && (await soDong()) === n0, saiHo.map(moTa).join(' | '));
    const khongQuyen = await demKhay(1, 1000, 0, tkNv);
    k('F3 nhân viên không có quyền báo cáo đếm khay → 403', khongQuyen.status === 403, moTa(khongQuyen));

    // Tiền phát sinh sau đổi: bán, CK, huỷ, hoàn tiền mặt, nạp tay — cả hai hộ
    luc('13:00:00');
    donHo1 = await gan(await ban(7));           // hộ 1, +7.000
    donHo1b = await gan(await ban(9));
    donHo1c = await gan(await ban(11));
    await ban(40, 'transfer');                  // hộ 2 CK
    const huy2 = await ban(8);
    const x1 = await goi('PUT', `/pos/orders/${huy2}/cancel`, { ly_do_ma: 'bam_nham', ghi_them: 'thử' });
    k('E5 huỷ đơn CÙNG hộ đang bán: không hỏi gì thêm (đường cũ)', la(x1, 200), moTa(x1));
    sdtVi = '0962000001';
    await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdtVi, 'Khách ví', getNow()]);
    const nap = await goi('POST', '/pos/wallets/topup', { phone: sdtVi, amount: 60000, payment_method: 'cash' });
    const dongNap = await mot("SELECT ho_id FROM pos_balance_transactions WHERE customer_phone = ? AND type = 'topup' ORDER BY id DESC LIMIT 1", [sdtVi]);
    k('C12 nạp tay sau khi đổi → dòng ví mang hộ 2', la(nap, 200) && Number(dongNap?.ho_id) === 2, `${moTa(nap)} ${js(dongNap)}`);
    const kq2 = await xemKet();
    k('C13 sổ khay hộ 2 lúc này = 300.000 + 50.000 + (8.000 − 8.000) + nạp 60.000 = 410.000', khayCua(kq2, 2).so_theo_so === 410000, js(khayCua(kq2, 2)));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[E] huỷ / xoá / hoàn / đền đơn của hộ KHÁC — cần quyền + PIN; không quyền thì gửi xin đích danh');
  const LY_DO = { ly_do_ma: 'bam_nham', ghi_them: 'thử' };
  const anh = async (id) => js([await mot('SELECT status, cash_amount, balance_amount FROM pos_orders WHERE id = ?', [id]), await dem('SELECT COUNT(*) AS n FROM pos_order_log WHERE order_id = ?', [id]),
    await dem('SELECT COUNT(*) AS n FROM pos_damage_logs WHERE order_id = ?', [id]), await dem('SELECT COUNT(*) AS n FROM pos_hoan_tien WHERE order_id = ?', [id]),
    await dem('SELECT COUNT(*) AS n FROM pos_refund_requests WHERE order_id = ?', [id]), await dem('SELECT COUNT(*) AS n FROM pos_yeu_cau WHERE doi_tuong_id = ?', [id])]);
  const chanDu = async (ten, id, lam) => {   // không quyền · có quyền thiếu PIN · PIN sai → từ chối, không ghi gì
    const truoc = await anh(id);
    const a = await lam(tkQl, { pin_duyet: PIN_QL });
    const b = await lam(tkQlHo, {});
    const c = await lam(tkQlHo, { pin_duyet: '000000' });
    const d = await lam(tkChu, {});
    k(`${ten}: quản lý chưa được trao (dù gõ đúng PIN) → 409 DON_HO_KHAC duoc_lam=false · được trao mà chưa gõ PIN → 409 duoc_lam=true · PIN sai → từ chối · chủ quán chưa gõ PIN → 409; KHÔNG ghi gì`,
      la(a, 409, 'DON_HO_KHAC') && a.j.ho_khac?.duoc_lam === false && a.j.ho_khac.ten === TEN1 && la(b, 409, 'DON_HO_KHAC') && b.j.ho_khac?.duoc_lam === true && b.j.ho_khac.xac_nhan === 'mat_khau' && c.status >= 400 && c.j.code !== 'DON_HO_KHAC'
      && la(d, 409, 'DON_HO_KHAC') && d.j.ho_khac?.duoc_lam === true && d.j.ho_khac.xac_nhan === 'pin' && (await anh(id)) === truoc, `${moTa(a)} | ${moTa(b)} | ${moTa(c)} | ${moTa(d)} · ${truoc} → ${await anh(id)}`);
  };
  await chay('E', async () => {
    lenTuoi();
    luc('13:10:00');
    await nhipQuay('may-1', false);
    const huy = (id) => (tk, them) => goi('PUT', `/pos/orders/${id}/cancel`, { ...LY_DO, ...them }, tk);
    await chanDu('E1-huỷ', donHo1, huy(donHo1));
    const truoc = khayCua(await xemKet(), 2).so_theo_so;
    const t1 = (await xemKet()).khay_rut?.[0]?.so_hien_tai;
    const e1 = await huy(donHo1)(tkQlHo, { pin_duyet: PIN_QL });
    const kq = await xemKet();
    k('E1b quản lý được trao + PIN đúng → huỷ được; 7.000 trừ vào khay HỘ 1 (hộ của bill), khay hộ 2 không đổi', la(e1, 200) && (await mot('SELECT status FROM pos_orders WHERE id = ?', [donHo1])).status === 'cancelled'
      && kq.khay_rut?.[0]?.so_hien_tai === t1 - 7000 && khayCua(kq, 2).so_theo_so === truoc, `${moTa(e1)} khay 1: ${t1} → ${kq.khay_rut?.[0]?.so_hien_tai} · khay 2 ${truoc} → ${khayCua(kq, 2).so_theo_so}`);
    const nk = await mot("SELECT * FROM pos_order_log WHERE order_id = ? AND loai = 'ho_khac'", [donHo1]);
    k('E1c nhật ký đơn: hộ của đơn, hộ đang bán, người duyệt', !!nk && nk.noi_dung?.includes(TEN1) && nk.noi_dung.includes(TEN2) && nk.nguoi === 'ql_ho' && js(JSON.parse(nk.chi_tiet || '{}')) === js({ ho: 1, dang_ban: 2 }), js(nk));

    // xoá hẳn (chủ quán)
    const xoa = (id) => (them) => goi('DELETE', `/pos/orders/${id}`, them);
    const tx = await anh(donHo1b);
    const x0 = await xoa(donHo1b)({}), x1 = await xoa(donHo1b)({ pin: '0000' });
    k('E2-xoá: chủ quán chưa gõ PIN → 409 DON_HO_KHAC; PIN sai → 400; đơn còn nguyên', la(x0, 409, 'DON_HO_KHAC') && la(x1, 400, 'PIN_CHU_QUAN_SAI') && (await anh(donHo1b)) === tx, `${moTa(x0)} | ${moTa(x1)}`);
    const x2 = await xoa(donHo1b)({ pin: PIN });
    k('E2b chủ quán gõ đúng PIN → xoá được', la(x2, 200) && !(await mot('SELECT id FROM pos_orders WHERE id = ?', [donHo1b])), moTa(x2));

    // đền
    const den = (tk, them) => goi('POST', '/pos/damages', { order_id: donHo1c, product_code: `${sp.sx_product_type}_${sp.sx_product_id}`, quantity: 1, reason: 'quality', action: 'none', ma_gui: 'dv1b-den-' + ngauNhien(), ...them }, tk);
    const maMon = (await mot('SELECT product_code FROM pos_order_items WHERE order_id = ? LIMIT 1', [donHo1c])).product_code;
    const den2 = (tk, them) => den(tk, { product_code: maMon, ...them });
    await chanDu('E3-đền', donHo1c, den2);
    const d1 = await den2(tkQlHo, { pin_duyet: PIN_QL });
    k('E3b được trao + PIN → ghi sự cố được', d1.status < 300 && (await dem('SELECT COUNT(*) AS n FROM pos_damage_logs WHERE order_id = ?', [donHo1c])) === 1, moTa(d1));

    // hoàn tiền có duyệt (đường /hoan)
    const hoan = (tk, them) => goi('POST', '/pos/hoan', { order_id: donHo1c, so_tien: 4000, cach: 'tien_mat', ly_do: 'khách trả lại', ma_gui: 'dv1b-hoan-' + ngauNhien(), ...them }, tk);
    const h0 = await anh(donHo1c);
    const r1 = await hoan(tkQl, { pin_duyet: PIN_QL });
    k('E4-hoàn: quản lý có quyền hoàn thẳng nhưng CHƯA có quyền hộ khác → 409 DON_HO_KHAC, không ghi', la(r1, 409, 'DON_HO_KHAC') && (await anh(donHo1c)) === h0, moTa(r1));
    const xem = await goi('GET', `/pos/hoan/don/${donHo1c}`, undefined, tkQl);
    k('E4a hộp hoàn: báo đơn của hộ nào, người duyệt chỉ gồm người có quyền hộ khác', la(xem, 200) && xem.j.ho_khac?.ho === 1 && xem.j.ho_khac.duoc_lam === false && (xem.j.nguoi_duyet || []).some((n) => n.username === 'ql_ho')
      && !(xem.j.nguoi_duyet || []).some((n) => n.username === 'ql_thuong'), js(xem.j).slice(0, 300));
    const xemNv = await goi('GET', `/pos/hoan/don/${donHo1c}`, undefined, tkNv);
    k('E4a2 nhân viên mở hộp hoàn: quản lý chưa được trao không có trong danh sách người duyệt', !(xemNv.j.nguoi_duyet || []).some((n) => n.username === 'ql_thuong') && (xemNv.j.nguoi_duyet || []).some((n) => n.username === 'ql_ho'), js(xemNv.j.nguoi_duyet));
    const rSai = await hoan(tkNv, { nguoi_duyet: 'ql_thuong' });
    k('E4b xin hoàn chỉ định người chưa được trao → từ chối', rSai.status >= 400 && (await anh(donHo1c)) === h0, moTa(rSai));
    const t2 = (await xemKet()).khay_rut?.[0]?.so_hien_tai;
    const r2 = await hoan(tkNv, { nguoi_duyet: 'ql_ho' });
    const y = await mot("SELECT id, trang_thai FROM pos_yeu_cau WHERE loai = 'hoan_tien' AND doi_tuong_id = ? ORDER BY id DESC LIMIT 1", [donHo1c]);
    const duyet = await goi('POST', `/pos/viec/yeu-cau/${y?.id}/duyet`, { pin_duyet: PIN_QL, ma_gui: 'dv1b-duyet-' + ngauNhien() }, tkQlHo);
    const k2 = await xemKet();
    k('E4c xin đích danh → duyệt từ xa → hoàn 4.000 trừ khay HỘ 1; nhật ký đơn ghi người duyệt', r2.status < 300 && la(duyet, 200) && k2.khay_rut?.[0]?.so_hien_tai === t2 - 4000
      && !!(await mot("SELECT id FROM pos_order_log WHERE order_id = ? AND loai = 'ho_khac' AND nguoi = 'ql_ho' AND id > (SELECT MIN(id) FROM pos_order_log WHERE order_id = ?)", [donHo1c, donHo1c])), `${moTa(r2)} ${moTa(duyet)} ${t2} → ${k2.khay_rut?.[0]?.so_hien_tai}`);

    // hoàn ví (refunds.js): đơn trả bằng ví của hộ 1
    luc('13:20:00');
    const taoVi = async () => {
      const id = await ban(5);
      await db.run("UPDATE pos_orders SET ho_id = 1, customer_phone = ?, cash_amount = 0, balance_amount = 5000, payment_method = 'balance' WHERE id = ?", [sdtVi, id]);
      return id;
    };
    donVi = await taoVi();
    await chanDu('E7-hoàn ví (gửi)', donVi, (tk, them) => goi('POST', '/pos/refunds', { order_id: donVi, reason: 'thử', ...them }, tk));
    const v1 = await goi('POST', '/pos/refunds', { order_id: donVi, reason: 'thử', pin_duyet: PIN_QL }, tkQlHo);
    const yc = await mot("SELECT id FROM pos_refund_requests WHERE order_id = ? AND status = 'pending'", [donVi]);
    k('E7b được trao + PIN → gửi được yêu cầu hoàn ví', v1.status < 300 && !!yc?.id, moTa(v1));
    await chanDu('E7c-hoàn ví (duyệt)', donVi, (tk, them) => goi('POST', `/pos/refunds/${yc?.id}/approve`, them, tk));
    const v2 = await goi('POST', `/pos/refunds/${yc?.id}/approve`, { pin: PIN }, tkChu);
    k('E7d chủ quán + PIN → duyệt được', la(v2, 200) && (await mot('SELECT status FROM pos_refund_requests WHERE id = ?', [yc?.id])).status === 'approved', moTa(v2));

    // kết thúc gói bán ở hộ 1
    donGoi = await ban(6);
    await db.run('UPDATE pos_orders SET ho_id = 1, customer_phone = ? WHERE id = ?', [sdtVi, donGoi]);
    const mauGoi = Number((await db.run("INSERT INTO pos_packages (code, name, price, unit, total_qty, is_active) VALUES ('GOI-DV1B', 'Gói thử', 6000, 'ly', 6, 1)")).lastInsertRowid);
    const goiId = Number((await db.run("INSERT INTO pos_customer_packages (customer_phone, package_id, order_id, total_qty, delivered_qty, status, created_at, updated_at) VALUES (?, ?, ?, 6, 1, 'active', ?, ?)",
      [sdtVi, mauGoi, donGoi, getNow(), getNow()])).lastInsertRowid);
    const ketThuc = (tk, them) => goi('PUT', `/pos/packages/customer-packages/${goiId}/cancel`, { reason: 'thử', hoan: false, ...them }, tk);
    await chanDu('E8-kết thúc gói', donGoi, ketThuc);
    const g1 = await ketThuc(tkQlHo, { pin_duyet: PIN_QL });
    k('E8b được trao + PIN → kết thúc gói được', la(g1, 200) && (await mot('SELECT status FROM pos_customer_packages WHERE id = ?', [goiId])).status === 'cancelled', moTa(g1));

    // xin huỷ ở mục Việc
    const don = await ban(12);
    await db.run('UPDATE pos_orders SET ho_id = 1 WHERE id = ?', [don]);
    const xin = (them, tk = tkQl) => goi('POST', '/pos/viec/yeu-cau', { loai: 'huy_ho_khac', order_id: don, ...LY_DO, ma_gui: 'dv1b-xin-' + ngauNhien(), ...them }, tk);
    const nd = await goi('GET', '/pos/viec/nguoi-duyet?loai=huy_ho_khac', undefined, tkQl);
    const dsNd = (nd.j.data || []).map((n) => n.username);
    const ndChu = ((await goi('GET', '/pos/viec/nguoi-duyet?loai=huy_ho_khac', undefined, tkChu)).j.data || []).map((n) => n.username);   // chủ quán hỏi: danh sách không tự loại ql_thuong
    k('E9a người duyệt xin huỷ đơn hộ khác: có quản lý được trao, KHÔNG có quản lý chưa trao', la(nd, 200) && dsNd.includes('ql_ho') && ndChu.includes('ql_ho') && !ndChu.includes('ql_thuong'), `${js(dsNd)} ${js(ndChu)}`);
    const s0 = await xin({ nguoi_duyet: 'nv_dv1b' });
    const s1 = await xin({ nguoi_duyet: 'ql_ho' }, tkNv);
    k('E9b chỉ định người không có quyền → từ chối; nhân viên không có quyền Huỷ đơn → 403', s0.status >= 400 && s1.status === 403 && (await dem('SELECT COUNT(*) AS n FROM pos_yeu_cau WHERE doi_tuong_id = ?', [don])) === 0, `${moTa(s0)} | ${moTa(s1)}`);
    const s2 = await xin({ nguoi_duyet: 'ql_ho' });
    const yh = await mot("SELECT * FROM pos_yeu_cau WHERE doi_tuong_id = ? AND loai = 'huy_ho_khac'", [don]);
    k('E9c gửi xin đích danh → một yêu cầu chờ, đơn chưa đổi', s2.status < 300 && yh?.trang_thai === 'cho' && yh.nguoi_duyet_chon === 'ql_ho' && (await mot('SELECT status FROM pos_orders WHERE id = ?', [don])).status === 'completed', `${moTa(s2)} ${js(yh)}`);
    const ds1 = await goi('POST', `/pos/viec/yeu-cau/${yh?.id}/duyet`, { pin_duyet: '000000', ma_gui: 'dv1b-d1-' + ngauNhien() }, tkQlHo);
    const ds2 = await goi('POST', `/pos/viec/yeu-cau/${yh?.id}/duyet`, { pin_duyet: PIN_QL, ma_gui: 'dv1b-d2-' + ngauNhien() }, tkQl);
    k('E9d duyệt sai PIN / người chưa được trao → từ chối, đơn chưa đổi', ds1.status >= 400 && ds2.status >= 400 && (await mot('SELECT status FROM pos_orders WHERE id = ?', [don])).status === 'completed', `${moTa(ds1)} | ${moTa(ds2)}`);
    const t3 = (await xemKet()).khay_rut?.[0]?.so_hien_tai;
    const ds3 = await goi('POST', `/pos/viec/yeu-cau/${yh?.id}/duyet`, { pin_duyet: PIN_QL, ma_gui: 'dv1b-d3-' + ngauNhien() }, tkQlHo);
    const k3 = await xemKet();
    k('E9e duyệt từ xa đúng người đúng PIN → đơn huỷ, 12.000 trừ khay HỘ 1', la(ds3, 200) && (await mot('SELECT status FROM pos_orders WHERE id = ?', [don])).status === 'cancelled' && k3.khay_rut?.[0]?.so_hien_tai === t3 - 12000,
      `${moTa(ds3)} ${t3} → ${k3.khay_rut?.[0]?.so_hien_tai}`);
    const cungHo = await ban(3);
    const s3 = await goi('POST', '/pos/viec/yeu-cau', { loai: 'huy_ho_khac', order_id: cungHo, ...LY_DO, nguoi_duyet: 'ql_ho', ma_gui: 'dv1b-xin-' + ngauNhien() }, tkQl);
    k('E9f xin huỷ đơn CÙNG hộ (tự huỷ được) → từ chối', s3.status >= 400 && s3.status < 500, moTa(s3));
    // đơn SÀN của hộ khác: "Sàn huỷ" + "đã pha — bỏ đi" phải còn nguyên tới lúc duyệt (mất chữ bỏ đi = nguyên liệu đã dùng lại cộng về kho)
    await db.run("UPDATE pos_kenh SET bat = 1 WHERE tien_to = 'GF'");
    const gfE = await mot("SELECT id FROM pos_kenh WHERE tien_to = 'GF'");
    const rs = await goi('POST', '/pos/kenh/don', { kenh_id: gfE.id, ma_san: 'GF0901', items: [mon(2)], ma_gui: 'dv1b-sanE-' + ngauNhien() });
    const donSan = rs.j.order?.id ?? rs.j.data?.order?.id;
    await db.run('UPDATE pos_orders SET ho_id = 1 WHERE id = ?', [donSan]);
    const xs = await goi('POST', '/pos/viec/yeu-cau', { loai: 'huy_ho_khac', order_id: donSan, ly_do_ma: 'san_huy', do_da_pha: 'bo_di', nguoi_duyet: 'ql_ho', ma_gui: 'dv1b-xsan-' + ngauNhien() }, tkQl);
    const ys = await mot("SELECT id, do_da_pha FROM pos_yeu_cau WHERE doi_tuong_id = ? AND loai = 'huy_ho_khac'", [donSan]);
    const dsan = await goi('POST', `/pos/viec/yeu-cau/${ys?.id}/duyet`, { pin_duyet: PIN_QL, ma_gui: 'dv1b-dsan-' + ngauNhien() }, tkQlHo);
    const ph = await mot('SELECT trang_thai, ghi_chu FROM kho_phieu WHERE don_hang_id = ?', [donSan]);
    k('E9g đơn sàn hộ khác xin huỷ "Sàn huỷ · đã pha bỏ đi" → duyệt xong ghi hao hụt, KHÔNG cộng lại kho', xs.status < 300 && la(dsan, 200) && ys?.do_da_pha === 'bo_di' && ph?.trang_thai === 'da_duyet'
      && /hao hụt/.test(ph.ghi_chu || '') && (await mot('SELECT status FROM pos_orders WHERE id = ?', [donSan])).status === 'cancelled', `${moTa(xs)} | ${moTa(dsan)} | ${js(ys)} ${js(ph)}`);
    k('E9h lời lý do của yêu cầu đơn sàn hiện "Sàn huỷ", không hiện mã', /^Sàn huỷ/.test(xs.j.yeu_cau?.ly_do || ''), String(xs.j.yeu_cau?.ly_do));
    k('E10 loại xin huỷ dùng đúng mã quyền thêm', require(path.join(GOC, 'server', 'viec', 'tinh.js')).LOAI.huy_ho_khac?.quyenThem === require(path.join(GOC, 'server', 'utils', 'quyenThem.js')).QT_DON_HO_KHAC
      && require(path.join(GOC, 'server', 'utils', 'quyenThem.js')).QUYEN_THEM.some((q) => q.ma === 'qt_don_ho_khac' && q.tien === true));
    // hai lưới TRONG giao dịch (khe giữa lúc kiểm và lúc ghi): hộ vừa đổi mà người bấm chưa gõ PIN → chặn; trạng thái cũ đã đổi → câu đổi không ghi gì
    const cong = thuTai('ho/cong.js'), hamDoi = thuTai('ho/doi.js'), { trongGiaoDich } = require(path.join(GOC, 'server', 'routes', 'wallets.js'));
    const luoi = {};
    await trongGiaoDich(async (tx) => {
      const o = { id: donSan, ho_id: 1 }, chu = { role: 'owner', username: 'admin' };
      luoi.chuaPin = await cong?.kiemHoDon(tx, o, chu, undefined); luoi.daPin = cong ? await cong.kiemHoDon(tx, o, chu, true) : 'chưa có';
      const c = await hoDuLieu.docCauHinh(tx);
      luoi.doiCu = await hamDoi?.doi(tx, { ...c, dangBanTho: '{"ho":9}' }, { sang: 1, theo: 'doi_tay', nguoi: 'thu', now: getNow() });
      luoi.van = (await hoDuLieu.docCauHinh(tx)).dangBan?.ho;
      return { huy: true };
    });
    k('E11 hộ quầy đổi đúng giữa lúc kiểm PIN và lúc ghi → giao dịch chặn 409 DON_HO_KHAC; đã gõ PIN thì qua', luoi.chuaPin?.status === 409 && luoi.chuaPin.body.code === 'DON_HO_KHAC' && luoi.daPin === null, js(luoi));
    k('B11 máy khác vừa đổi hộ (trạng thái đọc được đã cũ) → câu đổi không ghi gì, hộ đang bán giữ nguyên', luoi.doiCu === false && luoi.van === 2, js(luoi));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C2] đổi hộ ngay (không chờ giỏ), khay mở lại, tổng hai khay');
  await chay('C2', async () => {
    lenTuoi();
    luc('15:00:00');
    await nhipQuay('may-1', true);
    const kq0 = await xemKet();
    const so2 = khayCua(kq0, 2).so_theo_so, so1 = kq0.khay_rut?.[0]?.so_hien_tai;
    const [a, b] = await Promise.all([doiTay(1), doiTay(1)]);
    const r = [a, b].find((x) => x.status === 200) || a;
    k('B7 "Đổi hộ ngay" khi quầy đang có giỏ → đổi luôn, báo có giỏ dở; hai người bấm cùng lúc chỉ MỘT lần đổi', r.status === 200 && r.j.gio_do === true && r.j.dang_ban?.ho === 1 && (await soDoi()) === 2, `${moTa(a)} | ${moTa(b)} · ${await soDoi()} lần · ${js(r.j)}`);
    const d = await doiCuoi();
    k('B7b nhật ký: 2 → 1, đổi tay, tên người bấm, tiền máy tính khay hộ 2 đúng sổ', d?.theo === 'doi_tay' && Number(d.tu_ho) === 2 && Number(d.sang_ho) === 1 && !!d.nguoi && d.nguoi !== 'Lịch tự đổi' && Number(d.ket_may) === so2, `${js(d)} sổ ${so2}`);
    const donNgay = await ban(25);
    k('B7c đơn ngay sau đó tính hộ 1 (dù lịch còn là giờ hộ 2)', (await hoDon(donNgay)) === 1, String(await hoDon(donNgay)));
    const kq = await xemKet();
    k('C14 khay hộ 1 mở lại: sổ = số hiện có lúc trước + 25.000; khay hộ 2 chờ đếm', khayCua(kq, 1).dang_ban === true && kq.khay_rut?.length === 1 && kq.khay_rut[0].ho === 2 && kq.khay_rut[0].cho_dem === true && kq.khay_rut[0].so_hien_tai === so2, js(kq.khay_rut));
    luc('15:05:00');
    const [e, f] = await Promise.all([demKhay(2, so2, 200000), demKhay(2, so2, 200000)]);
    const s2 = khayCua(await xemKet(), 2);
    k('C8 hai người cùng đếm khay hộ 2 → cả hai ghi (sổ chỉ thêm), dòng sau là số dùng, két vẫn KHỚP (không cộng hai lần)', la(e, 201) && la(f, 201) && s2.trang_thai === 'khop' && s2.lich_su?.length === 2, `${moTa(e)} ${moTa(f)} ${js(s2)}`);
    luc('18:00:00');
    const chot = await demKet(so1 + 25000, 80000, { ho_id: 2, khay: 1 });
    const kq3 = await xemKet();
    const dong = await mot("SELECT ho_id FROM pos_doi_soat_ghi WHERE loai = 'ket' ORDER BY id DESC LIMIT 1");
    k('C7 đếm két cuối ngày: máy chủ tự gắn hộ ĐANG bán (hộ 1), bỏ qua ho_id gửi kèm; ca chiều hộ 1 khớp, ca sáng vẫn khớp', la(chot, 201) && Number(dong?.ho_id) === 1 && khayCua(kq3, 1).trang_thai === 'khop'
      && khayCua(kq3, 1).cac_ca?.length === 2 && khayCua(kq3, 1).de_lai === 80000, `${moTa(chot)} ${js(dong)} ${js(khayCua(kq3, 1).cac_ca)}`);
    const tong = await soSanhTong(ngayCach(-1), HOM_NAY);
    k('C4 Σ hai khay = cả quán (công thức cũ) — tiền mặt và chuyển khoản, sau đủ: bán, CK, thu bill cũ, huỷ, xoá, hoàn, nạp, đơn cũ chưa có hộ', tong.cash?.dung === true && tong.transfer?.dung === true
      && tong.cash.hai[0] !== 0 && tong.cash.hai[1] !== 0 && tong.transfer.hai[1] === 40000, js(tong));
    k('C4c Σ "tiền mặt hôm nay" của các khay trên màn = tiền mặt hôm nay cả quán', (kq3.ket_ho || []).reduce((s, x) => s + x.tien_mat, 0) === (await doiSoat.tienTheoSo(HOM_NAY, HOM_NAY, 'cash')).rong && (kq3.ket_ho || []).length === 2,
      js((kq3.ket_ho || []).map((x) => x.tien_mat)));
    imLang();
    const ds = await doiSoat.chayDoiSoat({ kieu: 'ngay', ngay: HOM_NAY }).catch((er) => ({ loi: er.message }));
    noiLai();
    k('C4d màn Đối soát ngày: có đủ hai khay, không báo KÉT lệch oan', (ds.ket_ho || []).length === 2 && !js(ds).includes('"bat_bien":"KET"'), ds.loi || js(ds.ket_ho).slice(0, 200));
    const hq = await xemKet(ngayCach(-1));
    k('C15 xem lại ngày TRƯỚC khi có hộ 2: chỉ khay hộ 1, đúng số đã đếm 5.000', hq.ket_ho?.length === 1 && hq.ket_ho[0].ho === 1 && hq.ket_ho[0].so_dem === 5000, js(hq.ket_ho));
    const t2 = await tuyChinh({ ho: 2, tien_dau_ket: 999000 });
    k('C9b đổi "Tiền đầu két" sau khi hộ đã mở két → sổ khay không đổi', la(t2, 200) && khayCua(await xemKet(), 2).so_theo_so === s2.so_theo_so && khayCua(await xemKet(), 2).trang_thai === 'khop', moTa(t2));
    const kt = [await doiTay(2, { pin: undefined }), await doiTay(2, {}, tkNv)];
    k('F2b đổi ngay: thiếu PIN 403 · nhân viên 403 — không đổi', la(kt[0], 403, 'CAN_PIN_CHU_QUAN') && kt[1].status === 403 && (await soDoi()) === 2, kt.map(moTa).join(' | '));
    boCong(2);
    const h5 = await doiTay(2);
    datCong(2);
    k('H6 "Đổi hộ ngay" sang hộ chưa có cổng → vẫn đổi, kèm cảnh báo khách App không chuyển khoản được', la(h5, 200) && /chưa có cổng nhận chuyển khoản/.test(h5.j.canh_bao || '') && h5.j.dang_ban?.ho === 2, `${moTa(h5)} ${h5.j.canh_bao}`);
    const h6 = await doiTay(1);
    k('H6b hộ có cổng → không cảnh báo', la(h6, 200) && h6.j.canh_bao === undefined, js(h6.j));
    await doiTay(2);
    const dem2 = await demKet(1000, 0, { khay: 2 });
    const dong2 = await mot("SELECT ho_id FROM pos_doi_soat_ghi WHERE loai = 'ket' ORDER BY id DESC LIMIT 1");
    k('C7b đếm két lúc hộ 2 đang bán → máy chủ gắn hộ 2', la(dem2, 201) && Number(dong2?.ho_id) === 2, `${moTa(dem2)} ${js(dong2)}`);
    const tat = await goi('PUT', '/pos/ho/2', { dang_dung: false, pin: PIN });
    k('H7 không tắt được hộ đang bán ở quầy', la(tat, 400, 'HO_DANG_DUNG'), moTa(tat));
    const nk = await goi('GET', '/pos/ho/nhat-ky');
    const nkNv = await goi('GET', '/pos/ho/nhat-ky', undefined, tkNv);
    k('G1b nhật ký đổi hộ: mỗi lần đổi một dòng, mới nhất trước; nhân viên không có quyền Cài đặt → 403', la(nk, 200) && nk.j.data?.length === (await soDoi()) && nk.j.data[0].sang_ho === 2 && nkNv.status === 403, `${moTa(nk)} ${nk.j.data?.length}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[D] bill, App / sàn, phiên thanh toán');
  await chay('D', async () => {
    lenTuoi();
    luc('18:30:00');   // đang bán hộ 2
    await nhipQuay('may-1', false);
    const donH1 = billCho;
    const donH2 = await ban(2);
    const quan = async (id) => (await goi('GET', `/pos/hoa-don/${id}`)).j.hoa_don?.quan || {};
    k('D1 công tắc tắt → bill không có dòng hộ dù quán hai hộ', !('dong_ho' in await quan(donH2)) && !('dong_ho' in await quan(donH1)));
    await tuyChinh({ dong_bill: true });
    const q2 = await quan(donH2), q1 = await quan(donH1);
    k('D2 bật → đủ tên hộ · MST · địa chỉ của hộ 2', q2.dong_ho === `${TEN2} · MST 012345678912 · 12 Phố Huế`, js(q2));
    k('D4 in lại bill hộ 1 lúc đang bán hộ 2 → dòng của HỘ 1', q1.dong_ho === `${TEN1} · MST 0123456789 · LK4 - 129 Trương Định`, js(q1));
    const du = require(path.join(GOC, 'server', 'utils', 'hangDoiIn.js'));
    const ve = du.duLieuVe ? await du.duLieuVe(donH1).catch((e) => ({ loi: e.message })) : null;
    k('D4b lệnh in của trạm in cũng mang dòng hộ của đơn', js(ve || {}).includes(`${TEN1} · MST 0123456789`), js(ve || {}).slice(0, 200));
    const appHd = await require(R('hoaDon.js')).dungHoaDon(await db.queryOne('SELECT * FROM pos_orders WHERE id = ?', [donH1]));
    k('D6 bill trong App KH (dungHoaDon) không có dòng này', !('dong_ho' in appHd.quan));
    await db.run('UPDATE pos_orders SET ho_id = NULL WHERE id = ?', [donH1]);
    k('D5 đơn cũ chưa có hộ → dòng của hộ 1', (await quan(donH1)).dong_ho === q1.dong_ho);
    await db.run('UPDATE pos_orders SET ho_id = 1 WHERE id = ?', [donH1]);
    const doi = await ban(1, 'cash', { ho_id: 1 });
    k('C6 thân đơn gửi kèm ho_id → bỏ qua, tính hộ đang bán', (await hoDon(doi)) === 2, String(await hoDon(doi)));

    // App / sàn / phiên: theo hộ đang bán LÚC GHI
    await db.run("UPDATE pos_kenh SET bat = 1 WHERE tien_to = 'GF'");
    const gf = await mot("SELECT id FROM pos_kenh WHERE tien_to = 'GF'");
    const san = async (ma) => { const r = await goi('POST', '/pos/kenh/don', { kenh_id: gf.id, ma_san: ma, items: [mon(1)], ma_gui: `dv1b-san-${ma}-${ngauNhien().slice(0, 6)}` }); return hoDon(r.j.order?.id ?? r.j.data?.order?.id); };
    const s1 = await san('GF1001');
    const p = (await goi('POST', '/pos/thanh-toan/phien', { don: { items: [mon(1)] }, cach: 'tien_mat' })).j.phien || {};
    await doiTay(1);
    const s2 = await san('GF1002');
    const c = await goi('POST', `/pos/thanh-toan/phien/${p.id}/chot`, { cash_received: 1000 });
    const donP = await mot('SELECT o.ho_id FROM pos_phien_thanh_toan p JOIN pos_orders o ON o.id = p.order_id WHERE p.id = ?', [p.id]);
    k('B9 đơn sàn = hộ đang bán lúc ghi: trước đổi hộ 2, sau đổi hộ 1 (cùng giờ lịch hộ 2)', s1 === 2 && s2 === 1, `${s1} ${s2}`);
    k('C16 phiên thanh toán tạo trước lúc đổi, chốt sau → vẫn hộ của phiên (hộ 2)', la(c, 200) && Number(donP?.ho_id) === 2, `${moTa(c)} ${js(donP)}`);
    k('B9b hộ gắn cho phiên App (hoLuc) = hộ đang bán', (await hoDuLieu.hoLuc(db, getNow())) === 1);
    // quầy tắt hết, lịch sang khung khác → đơn App theo lịch
    luc('19:30:00');
    lenTuoi();
    await db.run("DELETE FROM pos_settings WHERE key = 'ho_doi_tay'");
    await db.run("UPDATE pos_settings SET value = ? WHERE key = 'ho_dang_ban'", [js({ ho: 2, tu_luc: `${HOM_NAY}T18:00:00`, theo: 'lich' })]);
    k('B10 mọi quầy tắt, khung hộ 2 đã hết mà chưa máy nào nhịp → đơn App tính hộ của lịch (hộ 1), không kẹt hộ 2', (await hoDuLieu.hoLuc(db, getNow())) === 1);
    nhip?.ghi('may-1', true);
    k('B10b còn máy có giỏ dở → vẫn hộ 2 cho tới khi xong', (await hoDuLieu.hoLuc(db, getNow())) === 2);
    // hai máy cùng thấy "tới giờ đổi": máy B đổi XONG giữa lúc máy A đọc và mở giao dịch → máy A không ghi thêm lần đổi nào
    lenTuoi();
    const doiMay = thuTai('ho/doi.js'), { trongGiaoDich } = require(path.join(GOC, 'server', 'routes', 'wallets.js')), d0 = await soDoi();
    const rA = await doiMay?.nhipQuay(db, async (viec) => { await doiMay.nhipQuay(db, trongGiaoDich, { may: 'may-b', coGio: false }); return trongGiaoDich(viec); }, { may: 'may-a', coGio: false });
    k('B12 máy B đổi xong đúng lúc máy A sắp đổi → ĐÚNG MỘT dòng nhật ký 2 → 1, không có dòng "1 → 1"; máy A thấy hộ 1', rA?.dang_ban?.ho === 1 && (await soDoi()) === d0 + 1 && (await dem('SELECT COUNT(*) AS n FROM pos_ho_doi WHERE tu_ho = sang_ho')) === 0, `${js(rA)} ${d0} → ${await soDoi()}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[G] sao lưu, tông màu, dọn đơn thử');
  await chay('G', async () => {
    const bk = fs.readFileSync(R('backup.js'), 'utf8');
    k('G4 pos_ho_doi có trong sao lưu và trong danh sách không khôi phục đè', /name: 'pos_ho_doi'/.test(bk) && /'pos_ho_doi',\s+\/\//.test(bk.slice(bk.indexOf('BANG_KHONG_KHOI_PHUC'))));
    const css = ['client/src/index.css', 'client/src/tong.css'].map((f) => path.join(GOC, f)).filter((f) => fs.existsSync(f)).map((f) => fs.readFileSync(f, 'utf8')).join('\n');
    const maMay = (hoTinh.TONG || []).map((t) => t.ma).filter((m) => m !== 'do_son').sort();
    const maCss = [...new Set([...css.matchAll(/\[data-tong=["']([a-z_]+)["']\]/g)].map((m) => m[1]).filter((m) => m !== 'do_son'))].sort();
    k('G3 mã tông ở máy chủ = mã tông trong CSS của quầy (đỏ son là mặc định, không cần khối riêng)', maMay.length === 3 && js(maMay) === js(maCss), `${js(maMay)} | ${js(maCss)}`);
    const donThu = require(path.join(GOC, 'server', 'utils', 'donThu.js'));
    const chot = ket?.docChot ? await ket.docChot(db.query) : null;
    k('G5 "két sẽ lệch" khi dọn đơn thử xét đúng khay: tiền hộ 2 sau mốc → khay 2, tiền trước mốc → khay 1 dù đơn ghi hộ 2', !!chot && chot({ ho: 2, luc: `${HOM_NAY}T14:00:00` }).khay === 2 && chot({ ho: 2, luc: `${HOM_NAY}T09:00:00` }).khay === 1
      && chot({ ho: 1, luc: `${HOM_NAY}T14:00:00` }).khay === 1 && chot({ ho: 2, luc: `${HOM_NAY}T14:00:00` }).chot.length >= 2 && !!donThu, js(chot?.({ ho: 2, luc: `${HOM_NAY}T14:00:00` })));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[K] đếm két nối tiếp: mỗi số dưới đây TÍNH TAY theo tiền thật trong khay (ngày mới, khay hộ 1 bắt đầu 100.000)');
  await chay('K', async () => {
    const N1 = ngayCach(1), N2 = ngayCach(2);
    const dem1 = (so, deLai, them = {}) => demKet(so, deLai, { ky: N1, khay: 1, ...them });
    const khay = async (ho, ngay = N1) => khayCua(await xemKet(ngay), ho);
    const cuoi = async (ho, ngay = N1) => (await khay(ho, ngay)).cac_ca?.slice(-1)[0] || {};
    const rut = async (ho) => ((await xemKet(getNow().slice(0, 10))).khay_rut || []).find((x) => x.ho === ho) || {};
    const banHo = async (ho, nghin) => { const id = await ban(nghin); await db.run('UPDATE pos_orders SET ho_id = ? WHERE id = ?', [ho, id]); return id; };
    const vua = (c, dem, soSach) => c.so_dem === dem && c.so_theo_so === soSach && c.chenh === dem - soSach;
    luc('07:00:00', N1); lenTuoi();
    await doiTay(1);
    luc('07:01:00', N1); await dem1(100000, 100000);
    luc('08:00:00', N1); await banHo(1, 5);
    luc('08:10:00', N1); await dem1(105000, 100000);   // cất 5.000 → khay còn 100.000
    k('K1 đếm lúc đang bán: 105.000 / sổ 105.000', vua(await cuoi(1), 105000, 105000), js(await cuoi(1)));
    luc('08:20:00', N1); await doiTay(2);
    const r0 = await rut(1);
    k('K2 đếm xong rồi mới rút khay, không có tiền ở giữa → KHÔNG đòi đếm lần nữa; trong khay 100.000 (đã cất 5.000)', r0.cho_dem === false && r0.so_hien_tai === 100000, js(r0));
    luc('08:30:00', N1); const bill = await banHo(1, 30);   // như bill cũ của hộ 1 thu sau khi rút khay → khay thật 130.000
    const r1 = await rut(1);
    k('K3 thu thêm bill hộ 1 sau lần đếm → lại "chờ đếm", phải có 130.000', r1.cho_dem === true && r1.so_hien_tai === 130000, js(r1));
    luc('08:40:00', N1); const l1 = await demKhay(1, 130000, 130000);
    k('K4 đếm lại 130.000 → KHỚP (sổ 130.000), khay còn đúng 130.000 — khoản 30.000 không bị tính hai lần', la(l1, 201) && vua(await cuoi(1), 130000, 130000) && (await rut(1)).so_hien_tai === 130000 && (await rut(1)).cho_dem === false,
      `${js(await cuoi(1))} ${js(await rut(1))}`);
    luc('08:50:00', N1); await goi('PUT', `/pos/orders/${bill}/cancel`, { ly_do_ma: 'bam_nham', ghi_them: 'thử', pin: PIN });   // khách lẻ: trả lại 30.000 tiền mặt từ khay hộ 1
    luc('09:00:00', N1); await demKhay(1, 100000, 100000);
    k('K5 trả lại khách 30.000 từ khay sau lần đếm, đếm 100.000 → khớp', vua(await cuoi(1), 100000, 100000), js(await cuoi(1)));
    // quầy đổi hộ đúng lúc đang đếm
    luc('09:10:00', N1); await doiTay(1); await banHo(1, 7);
    const so2 = (await khay(2)).cac_ca?.length || 0;
    luc('09:20:00', N1); await doiTay(2);   // màn vẫn hiện khay hộ 1
    const l2 = await dem1(107000, 20000);
    const dongCuoi = await mot("SELECT ho_id FROM pos_doi_soat_ghi WHERE loai = 'ket' ORDER BY id DESC LIMIT 1");
    k('K6 bấm Lưu khay hộ 1 ngay sau khi quầy đổi sang hộ 2 → ghi vào khay HỘ 1 (107.000 khớp), khay hộ 2 không có lần đếm nào thêm', la(l2, 201) && Number(dongCuoi?.ho_id) === 1 && vua(await cuoi(1), 107000, 107000)
      && ((await khay(2)).cac_ca?.length || 0) === so2, `${moTa(l2)} ${js(dongCuoi)} ${js(await cuoi(1))}`);
    const soDem = () => dem("SELECT COUNT(*) AS n FROM pos_doi_soat_ghi WHERE loai = 'ket'");
    const n0 = await soDem();
    const thieu = [await demKet(1000, 0, { ky: N1 }), await demKet(1000, 0, { ky: ngayCach(-1), khay: 2 }), await dem1(1000, 0, { khay: 9 })];
    k('K7 không nói khay nào (tab cũ) → 409 KHAY_CHUA_RO · khay hộ 2 của ngày quán còn một khay, khay lạ → 409 KHAY_KHONG_CO; không ghi gì', la(thieu[0], 409, 'KHAY_CHUA_RO') && la(thieu[1], 409, 'KHAY_KHONG_CO')
      && la(thieu[2], 409, 'KHAY_KHONG_CO') && (await soDem()) === n0, thieu.map(moTa).join(' | '));
    // sửa số vừa ghi (khay còn 20.000, bán thêm 1.000 → 21.000)
    const soCa = (await khay(1)).cac_ca.length;
    luc('09:29:00', N1); await banHo(1, 1);
    luc('09:30:00', N1); await demKhay(1, 200000, 21000);
    const nham = await cuoi(1);
    luc('09:30:30', N1); await demKhay(1, 21000, 0);
    const k8 = await khay(1);
    k('K8 gõ nhầm 200.000 (sổ 21.000 → +179.000), đếm lại ngay 21.000 → THAY lần gõ nhầm, khớp; dòng nhầm còn trong lịch sử', vua(nham, 200000, 21000) && k8.cac_ca.length === soCa + 1
      && vua(k8.cac_ca.slice(-1)[0], 21000, 21000) && k8.lich_su.some((x) => x.so_tien === 200000), `${js(nham)} ${js(k8.cac_ca)}`);
    luc('09:31:00', N1); await banHo(1, 1);
    luc('09:32:00', N1); await demKhay(1, 22000, 22000);
    const k8b = await khay(1);
    k('K8b khai để lại 0 mà chưa cất, bán thêm 1.000 rồi đếm lại 22.000 → sửa lần trước, khớp (không báo thừa 21.000)', k8b.cac_ca.length === soCa + 1 && vua(k8b.cac_ca.slice(-1)[0], 22000, 22000), js(k8b.cac_ca));
    luc('09:33:00', N1); await banHo(1, 1);
    luc('09:33:30', N1); await demKhay(1, 28000, 23000);
    luc('09:34:00', N1); await banHo(1, 1);
    luc('09:35:00', N1); await demKhay(1, 24000, 24000);
    const k8c = await khay(1);
    k('K8c thừa thật 5.000 (đếm 28.000 / sổ 23.000), cất phần thừa, bán thêm rồi đếm khớp → dòng THỪA 5.000 vẫn còn, ngày vẫn báo lệch', k8c.cac_ca.length === soCa + 3 && k8c.trang_thai === 'lech'
      && vua(k8c.cac_ca.slice(-2)[0], 28000, 23000) && vua(k8c.cac_ca.slice(-1)[0], 24000, 24000), js(k8c.cac_ca));
    luc('09:40:00', N1); await demKhay(1, 23500, 10000);
    const k9 = await khay(1);
    k('K9 đếm lại không có tiền ở giữa, số khác → sửa lần trước (thiếu 500), không thành lần mới', k9.cac_ca.length === soCa + 3 && vua(k9.cac_ca.slice(-1)[0], 23500, 24000), js(k9.cac_ca));
    luc('09:45:00', N1); await demKhay(1, 9000, 9000);
    const k9b = await khay(1);
    k('K9b đã cất tiền, để lại 10.000, đếm phần còn lại được 9.000 → thiếu 1.000 (không so với sổ trước khi cất: −15.000)', k9b.cac_ca.length === soCa + 4 && vua(k9b.cac_ca.slice(-1)[0], 9000, 10000), js(k9b.cac_ca));
    // gõ nhầm rồi có khách, gõ nhầm hai lần, hai người đếm (khay thật 10.000 → 11.000)
    luc('09:46:00', N1); await banHo(1, 1);
    luc('09:47:00', N1); await demKhay(1, 1000, 1000);
    luc('09:47:30', N1); await demKhay(1, 1000, 1000);
    const k9c = await khay(1);
    k('K9c lưu cùng một số hai lần → MỘT dòng −9.000, không thành dòng "khớp" thứ hai', k9c.cac_ca.length === soCa + 5 && vua(k9c.cac_ca.slice(-1)[0], 1000, 10000), js(k9c.cac_ca));
    luc('09:48:00', N1); await banHo(1, 1);
    luc('09:49:00', N1); await demKhay(1, 5000, 5000);
    const giua = await khay(1);
    luc('09:50:00', N1); await demKhay(1, 11000, 11000);
    const k9d = await khay(1);
    k('K9d gõ nhầm, bán thêm, gõ nhầm nữa, rồi đếm đúng 11.000 → khớp; hai lần nhầm chỉ còn trong lịch sử (không để lại −9.000 và +6.000 oan)', giua.cac_ca.length === soCa + 6 && k9d.cac_ca.length === soCa + 5
      && vua(k9d.cac_ca.slice(-1)[0], 11000, 11000) && k9d.lich_su.length === giua.lich_su.length + 1, js(k9d.cac_ca));
    luc('09:51:00', N1); await demKhay(1, 10500, 10500);
    luc('09:52:00', N1); await demKhay(1, 10800, 10800);
    const k9e = await khay(1);
    k('K9e không cất tiền: đếm 10.500 rồi đếm lại 10.800 → một dòng thiếu 200, không phải −500 và +300', k9e.cac_ca.length === soCa + 5 && vua(k9e.cac_ca.slice(-1)[0], 10800, 11000), js(k9e.cac_ca));
    // khay đang bán: đếm rồi còn bán tiếp
    await banHo(2, 60);
    const b2 = await khay(2);
    const goc2 = b2.sau_dem ?? b2.so_theo_so;
    luc('10:00:00', N1); await demKet(goc2, 50000, { ky: N1, khay: 2 });
    k('K10 đếm khay đang bán xong → khớp, chưa có gì sau lần đếm', (await cuoi(2)).chenh === 0 && (await khay(2)).sau_dem === null, js(await khay(2)));
    luc('10:05:00', N1); await banHo(2, 3);
    k('K11 bán thêm 3.000 sau lần đếm → báo trong khay phải có 53.000', (await khay(2)).sau_dem === 53000, js((await khay(2)).sau_dem));
    luc('19:00:00', N1); await doiTay(1);
    luc('19:30:00', N1); await demKhay(2, 53000, 53000);
    const toi = js((await khay(2)).cac_ca);
    // sáng hôm sau: thu bill cũ của hộ 2 rồi đếm
    luc('08:00:00', N2); await banHo(2, 50);
    luc('08:30:00', N2); await demKhay(2, 103000, 53000);
    k('K12 sáng hôm sau đếm khay hộ 2 → thuộc ngày hôm sau (103.000 khớp); sổ hôm qua giữ nguyên từng số', vua(await cuoi(2, N2), 103000, 103000) && js((await khay(2)).cac_ca) === toi, `${js(await cuoi(2, N2))} | ${toi} → ${js((await khay(2)).cac_ca)}`);
    luc('08:45:00', N2); await banHo(1, 4);
    luc('08:50:00', N2); await doiTay(2);
    luc('09:00:00', N2); const bu = await demKet(10800, 10800, { ky: N1, khay: 1 });
    k('K13 sáng nay đang bán hộ 2, đếm bù khay hộ 1 cho hôm qua → được, tính tới HẾT hôm qua (sổ 11.000); 4.000 bán sáng nay không lẫn vào', la(bu, 201) && vua(await cuoi(1), 10800, 11000) && (await khay(1, N2)).so_theo_so === 14800,
      `${moTa(bu)} ${js((await khay(1)).cac_ca)} ${js((await khay(1, N2)).so_theo_so)}`);
    const tong = await soSanhTong(ngayCach(-1), N2, ngayCach(3));
    k('K14 Σ hai khay vẫn đúng bằng cả quán', tong.cash?.dung === true && tong.transfer?.dung === true, js(tong));
    // ngày của thời MỘT khay đã đếm nhiều lần: số phải y như trước khi quán có hộ 2 (dòng cuối so với sổ hết ngày)
    const T0 = ngayCach(-3), T1 = ngayCach(-2);
    for (const [ky, gio, so, deLai] of [[T0, '21:00:00', 1000, 1000], [T1, '12:00:00', 1500, 200], [T1, '21:00:00', 300, 300]]) {
      await db.run("INSERT INTO pos_doi_soat_ghi (loai, ky, so_tien, de_lai, nguoi, luc) VALUES ('ket', ?, ?, ?, 'cu', ?)", [ky, so, deLai, `${ky}T${gio}`]);
    }
    const cu = await khay(1, T1);
    k('K16 ngày cũ thời một khay đếm hai lần: một dòng, −700 (300 so sổ 1.000) như trước', cu.cac_ca?.length === 1 && vua(cu.cac_ca[0], 300, 1000) && cu.lich_su.length === 2, js(cu.cac_ca));
    // nhịp ĐẦU TIÊN rơi vào giờ của hộ 2 (đưa bản mới lên giữa buổi) — dựng trong giao dịch rồi bỏ
    const { trongGiaoDich } = require(path.join(GOC, 'server', 'routes', 'wallets.js')), hamDoi = thuTai('ho/doi.js');
    const kq = {};
    await trongGiaoDich(async (tx) => {
      await tx.run("DELETE FROM pos_settings WHERE key IN ('ho_dang_ban', 'ho_doi_tay')"); await tx.run('DELETE FROM pos_ho_doi'); await tx.run("DELETE FROM pos_doi_soat_ghi WHERE loai = 'ket_mo' OR ho_id = 2");
      const now = `${N2}T14:00:00`;
      await hamDoi.batDau(tx, await hoDuLieu.docCauHinh(tx), now);
      const q = (sql, a) => tx.query(sql, a);
      kq.ban = (await hoDuLieu.docCauHinh(tx)).dangBan; kq.doi = await tx.query('SELECT tu_ho, sang_ho, theo FROM pos_ho_doi');
      kq.rut = await ket.khayRut(q, { dangBan: 2, now, moc: await ket.mocHaiKhay(q) });
      return { huy: true };
    });
    k('K15 nhịp đầu tiên đã là giờ hộ 2 → đang bán hộ 2, khay hộ 1 thành khay đã rút (đếm được), một dòng nhật ký 1 → 2', kq.ban?.ho === 2 && js(kq.doi) === js([{ tu_ho: 1, sang_ho: 2, theo: 'lich' }]) && kq.rut?.length === 1 && kq.rut[0].ho === 1, js(kq));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[M] két: giả lập tiền THẬT trong khay — hàm thật ketHo, sổ trong bộ nhớ, dãy ngẫu nhiên cố định (cùng hạt giống → cùng dãy)');
  await chay('M', async () => {
    const D = '2026-12-26', gio = (m) => `${D}T${String(7 + Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}:00`, MOC = '2026-12-20T12:00:00';
    let tien, dong;
    const doc = async (sql, a) => {
      if (sql.startsWith('SELECT * FROM pos_doi_soat_ghi')) return dong.map((g) => ({ ...g })).reverse();
      const [tu, den] = a.slice(-3), x = tien.filter((y) => y.luc >= tu && y.luc < den);
      return [{ n: x.reduce((s, y) => s + y.n, 0), dong: x.length }];
    };
    const dau = (so) => { tien = []; dong = [{ id: 1, loai: 'ket', ky: '2026-12-25', luc: '2026-12-25T21:00:00', so_tien: so, de_lai: so }]; };
    const ghi = (m, so, deLai) => dong.push({ id: dong.length + 1, loai: 'ket', ky: D, luc: gio(m), so_tien: so, de_lai: deLai });
    const xem = () => ket.ketHo(doc, { ho: 1, ky: D, moc: MOC });
    const gon = (kq) => kq.cac_ca.map((c) => [c.so_dem, c.so_theo_so]);
    // số tính tay: 5 triệu, cất 4 triệu, gõ dư số 0, đếm đúng 1 triệu
    const day = [];
    for (const them of [0, 50000]) {
      dau(5000000); ghi(1, 5000000, 1000000); ghi(2, 10000000, 10000000);
      if (them) tien.push({ luc: gio(3), n: them });
      ghi(4, 1000000 + them, 1000000 + them); day.push(gon(await xem()));
      ghi(5, 1000000 + them, 1000000 + them); day.push(gon(await xem()));
    }
    const dung = (them) => [[5000000, 5000000], [1000000 + them, 1000000 + them]];
    k('M1 cất tiền rồi gõ dư số 0, đếm lại đúng (có / không có khách ở giữa, lưu một / hai lần) → khớp, không báo thiếu 4.000.000 oan', js(day) === js([dung(0), dung(0), dung(50000), dung(50000)]), js(day));
    // L1, L2 (soát lần 4) — số tính tay, đơn vị nghìn: [đếm, để lại] sau sổ đầu ngày 5.000
    const chenh = async (ds) => { dau(5000); let m = 0; for (const [a, c] of ds) { m += 2; if (c === undefined) tien.push({ luc: gio(m), n: a }); else ghi(m, a, c); } return (await xem()).cac_ca.map((c) => c.chenh); };
    const nhe = [];
    for (const ds of [[[5000, 1000], [10000, 10000], [950, 950]], [[5000, 1000], [10000, 10000], [950, 950], [950, 950]], [[5000, 1000], [10000, 10000], [1020, 1020]],
      [[5000, 1000], [3000], [4000, 1000], [10000, 10000], [950, 950]], [[4950, 1000], [10000, 10000], [980, 980]]]) nhe.push(await chenh(ds));
    k('M1b cất tiền, gõ dư số 0, đếm lại mà thiếu / thừa nhẹ THẬT → chênh đúng −50 / +20, không phải −4.050; dòng −50 của lần trước còn nguyên',
      js(nhe) === js([[0, -50], [0, -50], [0, 20], [0, 0, -50], [-50, -20]]), js(nhe));
    const tron = [];
    for (const ds of [[[5000, 500], [5000, 5000], [500, 500]], [[5000, 500], [5000, 5000], [-60], [440, 440]], [[5000, 500], [5000, 5000], [60], [560, 560]]]) tron.push(await chenh(ds));
    k('M1c cất tiền, gõ dư số 0 trúng đúng sổ trước khi cất, rồi đếm đúng → khớp, không báo thiếu cả khoản đã cất', js(tron) === js([[0, 0], [0, 0], [0, 0]]), js(tron));
    let hat = 20261226;
    const R = (n) => { hat = (hat + 0x6D2B79F5) | 0; let t = Math.imul(hat ^ (hat >>> 15), 1 | hat); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * n); };
    const khac = new Set(), hopLe = () => dong.every((g) => g.so_tien >= 0 && g.de_lai <= g.so_tien);   // máy chủ không nhận số khác (soat loại két)
    const dem1 = { khongMat: 0, oan: 0, mat: 0, giau: 0, saiTong: 0 }, vd = [];
    for (let v = 0; v < 12000; v++) {
      dau(1000);
      let that = 1000, m = 0, mat = 0, nham = false, coNham = false;
      for (let b = 2 + R(5); b > 0; b--) {
        m += 1 + R(20);
        const viec = R(10);
        if (viec < 4) { const x = (1 + R(40)) * 5 * (R(5) ? 1 : -1); that += x; tien.push({ luc: gio(m), n: x }); }
        else if (viec === 4) { const x = (1 + R(6)) * 5; that -= x; mat += x; }
        else if (viec < 7) { const x = [Math.floor(that / 10), that * 10, that + 90, Math.max(0, that - 180)][R(4)]; ghi(m, x, x); nham = coNham = true; }
        else { const deLai = nham || R(2) ? that : R(Math.max(1, that)); ghi(m, that, deLai); that = deLai; nham = false; }
      }
      if (that <= 0) continue;
      ghi(m + 5, that, that);
      if (!hopLe()) continue;
      khac.add(js([dong, tien]));
      const kq = await xem(), tong = kq.cac_ca.reduce((s, c) => s + c.chenh, 0);
      if (mat) dem1.mat++; else dem1.khongMat++;
      if (!mat && kq.trang_thai !== 'khop') { dem1.oan++; vd.push(js(gon(kq))); }
      if (mat && kq.trang_thai !== 'lech') { dem1.giau++; vd.push(`mất ${mat}: ${js(gon(kq))}`); }
      if (!coNham && tong !== -mat) { dem1.saiTong++; vd.push(`mất ${mat}: ${js(gon(kq))}`); }
    }
    k('M0 bộ sinh số thật sự ra ngày KHÁC nhau (bản đầu lặp vòng: 12.000 lượt chỉ có 894 ngày)', khac.size > 10000, `${khac.size} ngày khác nhau`);
    k('M2 12.000 ngày giả lập có gõ nhầm, cất tiền, thu / hoàn: không mất tiền thì KHÔNG ngày nào báo lệch', dem1.khongMat > 5000 && dem1.oan === 0, `${js(dem1)} ${vd.slice(0, 3).join(' ; ')}`);
    k('M3 … có mất tiền thật thì KHÔNG ngày nào hiện khớp; không gõ nhầm thì tổng chênh = đúng số mất', dem1.mat > 2000 && dem1.giau === 0 && dem1.saiTong === 0, `${js(dem1)} ${vd.slice(0, 3).join(' ; ')}`);
    // số tiền kiểu quán (nghìn): ba ca, bán 25–400, lệch 5–50, cất gần hết; gõ nhầm = dư số 0 / thiếu số 0 / đảo hai chữ số — đòi TỔNG đúng cả khi có gõ nhầm
    const nhamSo = (x) => { const s = String(x).split(''), i = R(s.length - 1); [s[i], s[i + 1]] = [s[i + 1], s[i]]; return [x * 10, Math.floor(x / 10), Number(s.join(''))][R(3)]; };
    const quan = { ngay: 0, coNham: 0, mat: 0, sai: 0 }, vd2 = [];
    for (let v = 0; v < 12000; v++) {
      let that = 500 + 50 * R(20), m = 0, mat = 0, nham = false;
      dau(that);
      const caMat = R(6);   // 0–2: ca ấy mất tiền; 3–5: ngày không mất
      for (let ca = 0; ca < 3; ca++) {
        for (let i = R(5); i > 0; i--) { const x = 5 * (5 + R(76)) * (R(12) ? 1 : -1); if (that + x >= 100) { that += x; m += 1 + R(9); tien.push({ luc: gio(m), n: x }); } }
        if (ca === caMat) { const x = 5 * (1 + R(10)); that -= x; mat += x; }
        if (!R(3)) { const x = nhamSo(that); m += 1; ghi(m, x, x); nham = true; }
        const deLai = that > 1500 && R(4) ? 500 + 50 * R(11) : that;
        m += 1; ghi(m, that, deLai); that = deLai;
      }
      const kq = await xem(), tong = kq.cac_ca.reduce((s, c) => s + c.chenh, 0);
      quan.ngay++; if (nham) quan.coNham++; if (mat) quan.mat++;
      if (tong !== -mat || (kq.trang_thai === 'khop') !== !mat) { quan.sai++; vd2.push(`mất ${mat}: ${js(dong.slice(1).map((g) => [g.so_tien, g.de_lai]))} → ${js(gon(kq))}`); }
    }
    k('M4 12.000 ngày số tiền kiểu quán, 2/3 có gõ nhầm: tổng chênh ĐÚNG BẰNG số mất thật, không ngày nào báo oan hay hiện khớp khi mất', quan.coNham > 6000 && quan.mat > 4000 && quan.sai === 0, `${js(quan)} ${vd2.slice(0, 2).join(' ; ')}`);
  });

  sv.close();
}

main().then(() => {
  console.log(`\n${C.dam}DONVI-1b: ${dat} đạt · ${hong} hỏng${C.het}`);
  fs.rmSync(THU_MUC, { recursive: true, force: true });
  process.exit(hong ? 1 : 0);
}).catch((e) => { noiLai(); datGio(null); console.error('Bài thử sập:', e); console.log(`DONVI-1b: ${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
