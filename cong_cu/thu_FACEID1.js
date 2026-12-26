#!/usr/bin/env node
/**
 * THỬ FACEID-1 — đăng nhập App bằng Face ID / vân tay: bật, đăng nhập, tắt, quầy gỡ, khoá / xoá tài khoản, thử thách dùng một lần, giới hạn lượt, sao lưu.
 * PHẢI ĐỎ trên code chưa vá (mốc = cha của `PHIEU: FACEID-1`: chưa có bảng, chưa có cửa).
 * Chạy ở GỐC kho POS:  node cong_cu/thu_FACEID1.js
 * database.js + libsql thật trên kho TẠM (chỉ thay ketNoiKho — P8), TZ=UTC. Chữ ký do cong_cu/may_passkey_gia.js ký THẬT (P-256), máy chủ kiểm bằng thư viện thật.
 * Mã ca khớp mục Nghiệm thu A–F, K5 của viec/FACEID-1/phieu.md.
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { mayGia } = require('./may_passkey_gia');

const GOC = path.join(__dirname, '..');
const MC = path.join(GOC, 'server');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_faceid1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MC, 'ketNoiKho.js'));
require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO } };
const KHOA_NV = 'thu_faceid1_nv_' + crypto.randomBytes(8).toString('hex');
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_faceid1_kh_' + crypto.randomBytes(8).toString('hex');
process.env.GUI_MA_KHACH = 'gia';

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log('  ✓ ' + ten); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); } };
const chay = async (ten, fn) => { console.log('\n' + ten); try { await fn(); } catch (e) { k(`${ten}: bài chạy hết mục`, false, e.message); } };
const doc = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const PIN = '2468';

async function main() {
  const im = console.log; console.log = () => {};
  const express = require('express'), jwt = require('jsonwebtoken'), bcrypt = require('bcryptjs');
  const db = require(path.join(MC, 'database.js'));
  const { getNow } = require(path.join(MC, 'utils', 'helpers.js'));
  await db.initDatabase();
  console.log = im;
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json());
  app.use('/api/pos/customers', require(path.join(MC, 'routes', 'customers.js')));
  try { app.use('/api/pos/customers', require(path.join(MC, 'passkey', 'duong.js'))); } catch { /* bản chưa vá */ }
  app.use('/api/pos/kh', require(path.join(MC, 'routes', 'kh', 'quay.js')));
  app.use('/api/pos/khoa-khach', require(path.join(MC, 'khoa_khach', 'duong.js')));
  app.use('/api/pos/backup', require(path.join(MC, 'routes', 'backup.js')));
  app.use('/api/kh', require(path.join(MC, 'routes', 'kh')));
  app.use('/api/kh', require(path.join(MC, 'routes', 'kh', 'loi.js')).loiTangKh);
  const sv = await new Promise((ok) => { const s = app.listen(0, '127.0.0.1', () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  let soIp = 0;
  const goi = async (pt, url, than, o = {}) => {
    const r = await fetch(goc + url, { method: pt, body: than === undefined ? undefined : JSON.stringify(than), headers: { ...(than === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(o.tk ? { Authorization: 'Bearer ' + o.tk } : {}), 'X-Forwarded-For': o.ip || `10.7.${Math.floor(++soIp / 250)}.${soIp % 250 + 1}`, 'User-Agent': o.ua || 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)' } });
    const j = await r.json().catch(() => ({}));
    return { s: r.status, j, code: j.code };
  };
  const mt = (r) => `HTTP ${r.s} ${r.code || ''}`;
  const la = (r, s, code) => r.s === s && r.code === code;
  const so = async (sql, p = []) => Number((await db.queryOne(sql, p).catch(() => ({ n: -1 })))?.n ?? -1);

  const taoNv = async (ten, vai) => {
    const id = Number((await db.run('INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, ?, ?, ?, 1)', [ten, bcrypt.hashSync('x', 4), ten, vai])).lastInsertRowid);
    return jwt.sign({ userId: id, pv: 0 }, KHOA_NV, { expiresIn: '1h' });
  };
  const chu = await taoNv('chu', 'owner'), nv = await taoNv('nv', 'staff');
  await db.run(`INSERT INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'chu', ?)
    ON CONFLICT(id) DO UPDATE SET pin_bam = excluded.pin_bam, sai = 0, khoa_den = NULL`, [bcrypt.hashSync(PIN, 4), getNow()]);
  const pinSach = () => db.run('UPDATE pos_pin_chu_quan SET sai = 0, khoa_den = NULL WHERE id = 1');

  let soKh = 0;
  const MK = 'matkhau-thu-1';
  const khach = async () => {
    const sdt = '09' + String(71000000 + (++soKh));
    const ma = String((await goi('POST', '/pos/kh/cap-ma', { sdt }, { tk: nv })).j.ma);
    const t0 = (await goi('POST', '/kh/dang-nhap/xac-minh', { sdt, ma, ten: 'Khách ' + soKh, xung_ho: 'chi' })).j.token;
    const tk = (await goi('PUT', '/kh/mat-khau', { mat_khau_moi: MK }, { tk: t0 })).j.token;
    return { sdt, tk, id: Number((await db.queryOne('SELECT id FROM pos_customers WHERE phone = ?', [sdt])).id) };
  };
  const xinBat = async (kh) => (await goi('POST', '/kh/passkey/dang-ky/bat-dau', {}, { tk: kh.tk })).j.tuy_chon || {};
  const xongBat = (kh, traLoi, o = {}) => goi('POST', '/kh/passkey/dang-ky/xong', { tra_loi: traLoi }, { tk: kh.tk, ...o });
  const bat = async (kh, may = mayGia(), o) => { const r = await xongBat(kh, may.tao(await xinBat(kh)), o); return { r, may, id: r.j.passkey?.id }; };
  const xinVao = async () => (await goi('POST', '/kh/dang-nhap/passkey/bat-dau', {})).j.tuy_chon || {};
  const xongVao = (traLoi, o = {}) => goi('POST', '/kh/dang-nhap/passkey/xong', { tra_loi: traLoi }, o);
  const vao = async (may, sua, o) => xongVao(may.vao(await xinVao(), sua), o);
  const soDong = (kh) => so('SELECT COUNT(*) AS n FROM pos_kh_passkey WHERE khach_id = ?', [kh.id]);
  const soNk = (kh, viec) => so('SELECT COUNT(*) AS n FROM pos_nhat_ky_pin WHERE phone = ? AND viec = ?', [kh.sdt, viec]);
  let T = null; try { T = require(path.join(MC, 'passkey', 'tinh.js')); } catch { /* bản chưa vá */ }

  const A = await khach(), B = await khach();

  await chay('[A] bật', async () => {
    const tc = await xinBat(A);
    k('A1 xin bật: đúng tên miền, bắt xác nhận người dùng, khoá trong máy này, KHÔNG lộ mã khách ở mã người dùng', tc.rp?.id === 'tuquyduong.com' && tc.authenticatorSelection?.userVerification === 'required'
      && tc.authenticatorSelection?.residentKey === 'required' && tc.authenticatorSelection?.authenticatorAttachment === 'platform' && tc.user?.name === A.sdt
      && Buffer.from(tc.user?.id || '', 'base64url').length === 16 && tc.attestation === 'none', JSON.stringify(tc).slice(0, 300));
    A.m = await bat(A);
    k('A2 bật xong → passkey { id, ten_may iPhone, bat_luc giờ VN, dung_luc null }', A.m.r.s === 200 && A.m.id > 0 && A.m.r.j.passkey.ten_may === 'iPhone' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/.test(A.m.r.j.passkey.bat_luc)
      && A.m.r.j.passkey.dung_luc === null && JSON.stringify(Object.keys(A.m.r.j.passkey)) === '["id","ten_may","bat_luc","dung_luc"]', JSON.stringify(A.m.r.j));
    k('A3 ghi MỘT dòng sổ passkey_bat, người app_kh', await soNk(A, 'passkey_bat') === 1);
    k('A4 lần xin sau kê khoá đang có ở excludeCredentials (máy không bật đôi)', (await xinBat(A)).excludeCredentials?.[0]?.id === A.m.may.ma);
    const cu = mayGia(), tcB = await xinBat(B);
    k('A5 thử thách của khách B dùng cho khách A → PASSKEY_HET_HAN, không thêm máy', la(await xongBat(A, cu.tao(tcB)), 400, 'PASSKEY_HET_HAN') && await soDong(A) === 1);
    k('A6 thử thách ĐĂNG NHẬP dùng để bật → PASSKEY_HET_HAN', la(await xongBat(A, mayGia().tao(await xinVao())), 400, 'PASSKEY_HET_HAN'));
    const m7 = mayGia(), tl7 = m7.tao(await xinBat(B)), r7 = await xongBat(B, tl7);
    const tat7 = await goi('DELETE', `/kh/passkey/${r7.j.passkey?.id}`, undefined, { tk: B.tk });
    k('A7 bật → tắt → gửi lại ĐÚNG câu trả lời cũ → PASSKEY_HET_HAN, máy không sống lại', r7.s === 200 && tat7.s === 200 && la(await xongBat(B, tl7), 400, 'PASSKEY_HET_HAN') && await soDong(B) === 0);
    k('A8 sai địa chỉ App → PASSKEY_SAI', la(await xongBat(B, mayGia().tao(await xinBat(B), { origin: 'https://tuquyduong.com.lua.vn' })), 400, 'PASSKEY_SAI'));
    k('A9 sai tên miền → PASSKEY_SAI', la(await xongBat(B, mayGia().tao(await xinBat(B), { rpId: 'lua.vn' })), 400, 'PASSKEY_SAI'));
    k('A10 máy CHƯA xác nhận khuôn mặt / vân tay → PASSKEY_SAI', la(await xongBat(B, mayGia().tao(await xinBat(B), { co: 1 })), 400, 'PASSKEY_SAI'));
    k('A11 thân thiếu / rác → 400 YEU_CAU_KHONG_HOP_LE; rác đúng dạng ngoài → 400 (không 500)', la(await goi('POST', '/kh/passkey/dang-ky/xong', {}, { tk: B.tk }), 400, 'YEU_CAU_KHONG_HOP_LE')
      && (await xongBat(B, { id: 'x', response: {} })).s === 400 && (await xongBat(B, { id: 'x', response: { clientDataJSON: 'AAAA', attestationObject: 5 } })).s === 400);
    k('A12 không token → 401', la(await goi('POST', '/kh/passkey/dang-ky/bat-dau', {}), 401, 'KH_TOKEN_SAI'));
    const trung = await xongBat(B, A.m.may.tao(await xinBat(B)));
    k('A13 khoá đã thuộc khách A không gắn sang khách B', la(trung, 400, 'PASSKEY_SAI') && await soDong(B) === 0, mt(trung));
    k('A14 các lần bị từ chối không ghi sổ', await soNk(B, 'passkey_bat') === 1);
  });

  await chay('[A-10] tối đa 10 máy', async () => {
    const M = await khach();
    let ok = 0, du = null;
    for (let i = 0; i < 9; i++) if ((await bat(M)).r.s === 200) ok++;
    const t1 = await xinBat(M), t2 = await xinBat(M);   // hai lượt xin lúc còn 9 máy → chỉ một lượt vào được máy thứ 10
    const [r1, r2] = await Promise.all([xongBat(M, mayGia().tao(t1)), xongBat(M, mayGia().tao(t2))]);
    du = [r1, r2].map((r) => r.s).sort().join();
    k('A15 9 máy + hai lượt cùng lúc → đúng 10 máy, lượt thừa PASSKEY_QUA_SO', ok === 9 && du === '200,409' && await soDong(M) === 10, `${ok} · ${du}`);
    k('A16 đủ 10 máy: xin bật → 409 PASSKEY_QUA_SO ngay', la(await goi('POST', '/kh/passkey/dang-ky/bat-dau', {}, { tk: M.tk }), 409, 'PASSKEY_QUA_SO'));
    let cuoi = null; for (let i = 0; i < 9; i++) cuoi = await goi('POST', '/kh/passkey/dang-ky/bat-dau', {}, { tk: M.tk });
    k('A17 xin bật quá 20 lần / 15 phút → 429; khách khác không bị vạ', la(cuoi, 429, 'QUA_NHIEU_LAN') && !!(await xinBat(A)).challenge, mt(cuoi));
  });

  await chay('[A-ghi] câu ghi tự giữ điều kiện', async () => {
    k('A18 bật không hỏi lại mật khẩu, với token thường (chủ quán chốt 25.12)', (await bat(await khach())).r.s === 200);
    // xin bật xong thì tài khoản đổi phiên / bị xoá giữa lúc đang kiểm chữ ký: câu ghi tự từ chối
    const D = T && require(path.join(MC, 'passkey', 'duLieu.js'));
    const them = (id, pv) => D.themMay(id, { pv, maKhoa: 'k' + crypto.randomBytes(6).toString('hex'), khoaCongKhai: 'x', dem: 0, truyen: '[]', tenMay: 'iPhone' });
    const Q = await khach(), pvQ = Number((await db.queryOne('SELECT phien_so FROM pos_customers WHERE id = ?', [Q.id])).phien_so);
    const lech = D && await them(Q.id, pvQ - 1), dung = D && await them(Q.id, pvQ);
    await db.run("UPDATE pos_customers SET phone = 'XOA-' || id WHERE id = ?", [Q.id]);
    k('A24 đổi phiên / xoá tài khoản giữa chừng → không thêm khoá; đúng phiên → thêm', lech === null && dung?.ten_may === 'iPhone' && await them(Q.id, pvQ) === null);
    const R = await khach(), mR = await bat(R);
    await db.run("UPDATE pos_customers SET phone = 'XOA-' || id WHERE id = ?", [R.id]);
    k('A25 còn sót khoá của tài khoản đã xoá → PASSKEY_KHONG_CON, không token', la(await vao(mR.may), 400, 'PASSKEY_KHONG_CON'));
  });

  await chay('[B] đăng nhập', async () => {
    const tc = await xinVao();
    k('B1 xin đăng nhập: không kê khoá nào (không lộ), bắt xác nhận người dùng', tc.rpId === 'tuquyduong.com' && tc.userVerification === 'required' && !(tc.allowCredentials || []).length);
    const tl = A.m.may.vao(tc), r = await xongVao(tl);
    const tt = r.j.token ? jwt.decode(r.j.token) : {};
    k('B2 đúng → token + hồ sơ như mật khẩu + passkey_id', r.s === 200 && r.j.khach?.sdt === A.sdt && r.j.passkey_id === A.m.id
      && JSON.stringify(Object.keys(r.j.khach)) === JSON.stringify(Object.keys((await goi('POST', '/kh/dang-nhap/mat-khau', { sdt: A.sdt, mat_khau: MK })).j.khach)), mt(r));
    k('B3 token dùng được, KHÔNG mang quyền "vừa xác minh mã"', (await goi('GET', '/kh/toi', undefined, { tk: r.j.token })).s === 200 && !!r.j.token && tt.xm === undefined
      && la(await goi('PUT', '/kh/mat-khau', { mat_khau_moi: 'moi-hon-nua' }, { tk: r.j.token }), 400, 'CAN_MAT_KHAU_CU'));
    k('B4 dung_luc ghi giờ dùng', (await goi('GET', '/kh/passkey', undefined, { tk: A.tk })).j.data?.[0]?.dung_luc?.length === 19);
    k('B5 gửi lại ĐÚNG câu trả lời cũ → PASSKEY_HET_HAN', la(await xongVao(tl), 400, 'PASSKEY_HET_HAN'));
    const t2 = A.m.may.vao(await xinVao()), hai = await Promise.all([xongVao(t2), xongVao(t2)]);
    k('B6 hai yêu cầu cùng lúc với một câu trả lời → đúng MỘT cái vào', hai.map((x) => x.s).sort().join() === '200,400', hai.map(mt).join(' | '));
    k('B7 sai địa chỉ App → PASSKEY_SAI', la(await vao(A.m.may, { origin: 'https://lua.vn' }), 400, 'PASSKEY_SAI'));
    k('B8 http thường → PASSKEY_SAI', la(await vao(A.m.may, { origin: 'http://tuquyduong.com' }), 400, 'PASSKEY_SAI'));
    k('B9 sai tên miền → PASSKEY_SAI', la(await vao(A.m.may, { rpId: 'lua.vn' }), 400, 'PASSKEY_SAI'));
    k('B10 máy chưa xác nhận người dùng → PASSKEY_SAI', la(await vao(A.m.may, { co: 1 }), 400, 'PASSKEY_SAI'));
    k('B11 chữ ký của khoá KHÁC → PASSKEY_SAI', la(await vao(A.m.may, { khoa: mayGia().khoa }), 400, 'PASSKEY_SAI'));
    k('B12 thử thách BẬT dùng để đăng nhập → PASSKEY_HET_HAN', la(await xongVao(A.m.may.vao(await xinBat(A))), 400, 'PASSKEY_HET_HAN'));
    const sua = Buffer.from((await xinVao()).challenge || '', 'base64url'); if (sua.length) sua[20] ^= 1;
    k('B13 thử thách bị sửa một byte / tự bịa → PASSKEY_HET_HAN', la(await xongVao(A.m.may.vao({ challenge: sua.toString('base64url') })), 400, 'PASSKEY_HET_HAN')
      && la(await xongVao(A.m.may.vao({ challenge: crypto.randomBytes(65).toString('base64url') })), 400, 'PASSKEY_HET_HAN'));
    k('B14 máy chưa bật bao giờ → PASSKEY_KHONG_CON', la(await vao(mayGia()), 400, 'PASSKEY_KHONG_CON'));
    k('B15 thân rác → 400, không 500', (await goi('POST', '/kh/dang-nhap/passkey/xong', { tra_loi: 'x' })).code === 'YEU_CAU_KHONG_HOP_LE' && (await xongVao({ id: A.m.may.ma, response: {} })).s === 400
      && (await xongVao({ id: A.m.may.ma, response: { clientDataJSON: 'e30', authenticatorData: null, signature: [] } })).s === 400);
    if (!T) return k('B16 có server/passkey/tinh.js', false);
    const moc = 1800000000000, th = T.taoThach(T.LOAI.VAO, 0, moc).toString('base64url');
    k('B16 thử thách: đúng 5 phút còn nhận, quá 1 ms thì không', T.docThach(th, T.LOAI.VAO, 0, moc + 300000)?.luc === moc && T.docThach(th, T.LOAI.VAO, 0, moc + 300001) === null);
    k('B17 hai thử thách cùng lúc vẫn khác nhau', T.taoThach(2, 0, moc).toString('hex') !== T.taoThach(2, 0, moc).toString('hex'));
    k('B20 thử thách loại BẬT không đọc được như ĐĂNG NHẬP dù cùng khách (và ngược lại)', T.docThach(T.taoThach(1, 7, moc).toString('base64url'), 2, 7, moc) === null
      && T.docThach(T.taoThach(2, 7, moc).toString('base64url'), 1, 7, moc) === null && !!T.docThach(T.taoThach(1, 7, moc).toString('base64url'), 1, 7, moc));
    k('B18 tên máy theo điện thoại', ['iPhone', 'iPad', 'Android', 'Máy Mac / iPad', 'Máy tính Windows', 'Máy khác'].join() === ['(iPhone; CPU', '(iPad; CPU', '(Linux; Android 14; K)', '(Macintosh; Intel', '(Windows NT 10', ''].map(T.tenMay).join());
  });

  await chay('[B-429] giới hạn lượt', async () => {
    let dau = 0, r = null;
    for (let i = 0; i < 300; i++) if ((await xongVao({ id: 'khong-co', response: {} }, { ip: '9.9.9.9' })).s === 400) dau++;
    r = await xongVao(A.m.may.vao(await xinVao()), { ip: '9.9.9.9' });
    k('B19 300 lần / IP rồi 429 kể cả câu đúng; IP khác vẫn vào', dau === 300 && la(r, 429, 'QUA_NHIEU_LAN') && (await vao(A.m.may)).s === 200, `${dau} · ${mt(r)}`);
  });

  await chay('[C] khoá, đổi mật khẩu, xoá tài khoản', async () => {
    const X = await khach(), m = await bat(X);
    const doi = await goi('PUT', '/kh/mat-khau', { mat_khau_moi: 'matkhau-doi-2', mat_khau_cu: MK }, { tk: X.tk });
    const sau = await vao(m.may);
    k('C1 đổi mật khẩu → token cũ chết, Face ID vẫn vào được', doi.s === 200 && la(await goi('GET', '/kh/toi', undefined, { tk: X.tk }), 401, 'KH_TOKEN_SAI') && sau.s === 200, mt(sau));
    X.tk = sau.j.token;
    const xoaMk = await goi('POST', `/pos/customers/phone/${X.sdt}/xoa-mat-khau`, {}, { tk: chu });
    k('C2 quầy xoá mật khẩu App → Face ID giữ', xoaMk.j.da_xoa === true && (await vao(m.may)).s === 200);
    await goi('POST', `/pos/khoa-khach/${X.id}/khoa`, { pin: PIN, ly_do: 'thử' }, { tk: chu });
    k('C3 tài khoản bị khoá → 403 TK_BI_KHOA, không token', la(await vao(m.may), 403, 'TK_BI_KHOA'));
    k('C4 bị khoá + chữ ký sai → PASSKEY_SAI (không lộ tài khoản bị khoá)', la(await vao(m.may, { khoa: mayGia().khoa }), 400, 'PASSKEY_SAI'));
    await goi('POST', `/pos/khoa-khach/${X.id}/mo`, { pin: PIN }, { tk: chu });
    const lai = await vao(m.may);
    k('C5 mở khoá → vào lại được', lai.s === 200);
    const xoa = await goi('POST', '/kh/toi/xoa-tai-khoan', { xac_nhan: 'XOA', mat_khau: MK }, { tk: lai.j.token });
    const xoaChu = xoa.s === 200 ? xoa : await goi('POST', `/pos/khoa-khach/${X.id}/xoa`, { pin: PIN, ly_do: 'thử', xac_nhan: 'XOA' }, { tk: chu });
    k('C6 xoá tài khoản → không còn dòng khoá nào, Face ID cũ → PASSKEY_KHONG_CON', xoaChu.s === 200 && await soDong(X) === 0 && la(await vao(m.may), 400, 'PASSKEY_KHONG_CON'), mt(xoaChu));
    k('C7 máy của khách khác còn nguyên', await soDong(A) === 1);
  });

  await chay('[D] của ai nấy thấy', async () => {
    const ds = await goi('GET', '/kh/passkey', undefined, { tk: A.tk });
    k('D1 GET: đúng 4 trường, không mã khoá / khoá công khai', JSON.stringify(Object.keys(ds.j.data?.[0] || {})) === '["id","ten_may","bat_luc","dung_luc"]' && !JSON.stringify(ds.j).includes(A.m.may.ma));
    k('D2 khách B: danh sách rỗng, tắt máy của A → 404, máy A còn', JSON.stringify((await goi('GET', '/kh/passkey', undefined, { tk: B.tk })).j.data) === '[]'
      && la(await goi('DELETE', `/kh/passkey/${A.m.id}`, undefined, { tk: B.tk }), 404, 'PASSKEY_KHONG_CO') && await soDong(A) === 1);
    const m2 = await bat(A, mayGia(), { ua: 'Mozilla/5.0 (Linux; Android 14; K)' });
    const tat = await goi('DELETE', `/kh/passkey/${m2.id}`, undefined, { tk: A.tk });
    k('D3 A tắt máy thứ hai → máy đó hết vào được, máy đầu vẫn vào; sổ ghi passkey_tat', tat.s === 200 && la(await vao(m2.may), 400, 'PASSKEY_KHONG_CON') && (await vao(A.m.may)).s === 200 && await soNk(A, 'passkey_tat') === 1);
    k('D4 id rác → 404', la(await goi('DELETE', '/kh/passkey/abc', undefined, { tk: A.tk }), 404, 'PASSKEY_KHONG_CO'));
  });

  await chay('[E] quầy', async () => {
    const xem = await goi('GET', `/pos/customers/${A.id}/passkey`, undefined, { tk: nv });
    k('E1 nhân viên xem được máy, không mã khoá', xem.s === 200 && xem.j.data?.length === 1 && xem.j.data[0].ten_may === 'iPhone' && !JSON.stringify(xem.j).includes(A.m.may.ma), mt(xem));
    k('E2 không đăng nhập / token KHÁCH → 401', (await goi('GET', `/pos/customers/${A.id}/passkey`)).s === 401 && (await goi('GET', `/pos/customers/${A.id}/passkey`, undefined, { tk: A.tk })).s === 401);
    const go = (pin, tk = chu, kh = A.id, id = A.m.id) => goi('DELETE', `/pos/customers/${kh}/passkey/${id}`, { pin }, { tk });
    k('E3 nhân viên thường gỡ → 403 kể cả đúng PIN', (await go(PIN, nv)).s === 403 && await soDong(A) === 1);
    k('E4 sai / thiếu PIN chủ quán → 400 PIN_CHU_QUAN_SAI, máy còn', la(await go('0000'), 400, 'PIN_CHU_QUAN_SAI') && la(await go(undefined), 400, 'PIN_CHU_QUAN_SAI') && await soDong(A) === 1);
    await pinSach();
    k('E5 id máy không thuộc khách trên đường dẫn → 404, máy còn', la(await go(PIN, chu, B.id), 404, 'PASSKEY_KHONG_CO') && await soDong(A) === 1);
    const r = await go(PIN);
    k('E6 đúng PIN → gỡ, Face ID máy đó hết vào được', r.s === 200 && await soDong(A) === 0 && la(await vao(A.m.may), 400, 'PASSKEY_KHONG_CON'), mt(r));
    const d = await db.queryOne("SELECT * FROM pos_nhat_ky_pin WHERE viec = 'passkey_go'").catch(() => null);
    k('E7 sổ ghi ai gỡ, máy nào, lúc nào', d?.nguoi === 'chu' && d?.ly_do === 'iPhone' && d?.phone === A.sdt && d?.luc?.length === 19, JSON.stringify(d));
    k('E8 gỡ lần hai → 404, không tốn lượt PIN', la(await go('9999'), 404, 'PASSKEY_KHONG_CO') && await so('SELECT sai AS n FROM pos_pin_chu_quan WHERE id = 1') === 0);
    k('E8b quán gỡ → App của khách đăng xuất (máy mất đang mở sẵn App không tự bật lại được); khách khác không sao', la(await goi('GET', '/kh/toi', undefined, { tk: A.tk }), 401, 'KH_TOKEN_SAI') && (await goi('GET', '/kh/toi', undefined, { tk: B.tk })).s === 200);
    const lai = await goi('POST', '/kh/dang-nhap/mat-khau', { sdt: A.sdt, mat_khau: MK }); A.tk = lai.j.token;
    k('E9 khách vẫn đăng nhập bằng mật khẩu và bật lại được (K5)', lai.s === 200 && (await bat(A)).r.s === 200);
  });

  await chay('[E2] quầy xoá mật khẩu + gỡ máy (chủ quán 25.12 21:20)', async () => {
    const Y = await khach(), m1 = await bat(Y), m2 = await bat(Y, mayGia(), { ua: 'Mozilla/5.0 (Linux; Android 14; K)' });
    const xoa = (than, tk = chu, kh = Y) => goi('POST', `/pos/customers/phone/${kh.sdt}/xoa-mat-khau`, than, { tk });
    const coMk = async (kh) => !!(await db.queryOne('SELECT mat_khau_bam AS b FROM pos_customers WHERE id = ?', [kh.id])).b;
    const sai = [await xoa({ go_may: true }), await xoa({ go_may: true, pin: '0000' })]; await pinSach();
    k('E10 gỡ luôn máy mà thiếu / sai PIN → 400, CHƯA xoá gì (mật khẩu + 2 máy còn nguyên)', sai.every((r) => la(r, 400, 'PIN_CHU_QUAN_SAI')) && await coMk(Y) && await soDong(Y) === 2, sai.map(mt).join());
    k('E11 nhân viên thường → 403 kể cả đúng PIN', (await xoa({ go_may: true, pin: PIN }, nv)).s === 403 && await coMk(Y) && await soDong(Y) === 2);
    const truocA = await soDong(A), r = await xoa({ go_may: true, pin: PIN });
    k('E12 đúng PIN → xoá mật khẩu + gỡ cả 2 máy, mỗi máy một dòng sổ, máy cũ hết vào được', r.s === 200 && r.j.da_xoa === true && r.j.so_may_go === 2 && !(await coMk(Y)) && await soDong(Y) === 0 && await soNk(Y, 'passkey_go') === 2
      && la(await vao(m1.may), 400, 'PASSKEY_KHONG_CON') && la(await vao(m2.may), 400, 'PASSKEY_KHONG_CON'), mt(r));
    k('E13 máy của khách khác không bị gỡ', await soDong(A) === truocA && truocA > 0);
    const Z = await khach(), mz = (await bat(Z)).may; const rz = await xoa({}, chu, Z);
    k('E14 chỉ xoá mật khẩu (không go_may) → như cũ: không hỏi PIN, máy giữ, câu trả lời không thêm trường', rz.s === 200 && JSON.stringify(rz.j) === '{"success":true,"da_xoa":true}' && await soDong(Z) === 1);
    Z.tk = (await vao(mz)).j.token; const dangDo = mayGia().tao(await xinBat(Z));   // máy bị mất: đang mở sẵn App, còn thử thách bật xin từ trước
    const rz2 = await xoa({ go_may: true, pin: PIN }, chu, Z);
    k('E15 khách không còn mật khẩu mà còn máy → vẫn gỡ được', rz2.j.da_xoa === false && rz2.j.so_may_go === 1 && await soDong(Z) === 0);
    k('E16 ... và App đăng xuất: máy bị mất không tự bật lại được', la(await goi('GET', '/kh/toi', undefined, { tk: Z.tk }), 401, 'KH_TOKEN_SAI') && (await xongBat(Z, dangDo)).s === 401 && await soDong(Z) === 0);
    const L = await khach(); await bat(L); await db.run("CREATE TRIGGER fd_chan BEFORE DELETE ON pos_kh_passkey BEGIN SELECT RAISE(ABORT, 'thử'); END");
    const hong1 = await xoa({ go_may: true, pin: PIN }, chu, L); await db.run('DROP TRIGGER fd_chan');
    k('E17 gỡ máy hỏng giữa chừng → mật khẩu cũng còn nguyên (một giao dịch)', hong1.s >= 500 && await coMk(L) && await soDong(L) === 1, mt(hong1));
    k('E18 SĐT không là khách → 404, không đụng máy ai', (await xoa({ go_may: true, pin: PIN }, chu, { sdt: '0999999990' })).s === 404 && await soDong(L) === 1);
  });

  await chay('[H] nút "Xoá mật khẩu App" hỏi gỡ máy', async () => {
    const { moi, S } = await dungNutXoa(), J = JSON.stringify;
    const HAI = [{ id: 1, ten_may: 'iPhone' }, { id: 2, ten_may: 'Android' }];
    let n = moi(HAI); await n.bam('Xoá mật khẩu App');
    k('H1 khách còn 2 máy → hỏi, nêu tên máy + "vẫn vào được App", CHƯA gửi gì, không dùng ô xác nhận cũ', n.co('2 máy') && n.co('iPhone, Android') && n.co('vẫn vào được App') && !S.post.length && !S.hoi);
    await n.bam('Xoá mật khẩu và gỡ 2 máy'); const pin = n.pin();
    k('H2 chọn gỡ → mở ô PIN chủ quán, vẫn CHƯA gửi', pin.mo === true && !S.post.length);
    await pin.chay('1234'); k('H3 gõ PIN → đúng MỘT POST { go_may, pin }, báo số máy, khối Face ID tải lại', J(S.post) === J([['/customers/phone/0912345678/xoa-mat-khau', { go_may: true, pin: '1234' }]]) && /gỡ 2 máy/.test(S.bao.join()) && S.go === 1);
    n = moi(HAI); await n.bam('Xoá mật khẩu App'); await n.bam('Chỉ xoá mật khẩu');
    k('H4 "Chỉ xoá mật khẩu" → một POST thân rỗng, đóng ô hỏi', J(S.post) === J([['/customers/phone/0912345678/xoa-mat-khau', {}]]) && !n.co('vẫn vào được App') && S.go === 0);
    n = moi(HAI); await n.bam('Xoá mật khẩu App'); await n.bam('Huỷ'); k('H5 Huỷ → không gửi gì, đóng', !S.post.length && !n.co('vẫn vào được App'));
    n = moi([]); await n.bam('Xoá mật khẩu App'); k('H6 không máy nào → hỏi xác nhận như cũ rồi POST thân rỗng', S.hoi === 1 && S.post.length === 1 && J(S.post[0][1]) === '{}');
    k('H6b không máy nào → câu hỏi không nhắc Face ID', !/Face ID/.test(S.cau));
    n = moi(null); await n.bam('Xoá mật khẩu App'); k('H7 không đọc được danh sách máy → vẫn xoá được mật khẩu, câu hỏi báo rõ chưa kiểm được máy', S.hoi === 1 && S.post.length === 1 && /Chưa kiểm được máy đang bật Face ID/.test(S.cau));
  });

  await chay('[F] sao lưu, gắn dây, màn quầy', async () => {
    const bk = doc('server/routes/backup.js');
    // khôi phục RIÊNG trang Khách hàng (chế độ danh mục): mã khách đổi SĐT → bỏ khoá; đúng SĐT cũ → giữ
    const [G, H] = [await khach(), await khach()], mG = await bat(G), mH = await bat(H);
    const XLSX = require('xlsx'), dong = await db.query('SELECT * FROM pos_customers'), wb = XLSX.utils.book_new(), sdtLa = '0900000999';
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(dong.map((d) => (Number(d.id) === G.id ? { ...d, phone: sdtLa } : d))), 'Khách hàng');
    const fd = new FormData(); fd.append('file', new Blob([XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })]), 'kh.xlsx');
    const kp = await fetch(goc + '/pos/backup/restore', { method: 'POST', body: fd, headers: { Authorization: 'Bearer ' + chu } });
    const doiSdt = (await db.queryOne('SELECT phone FROM pos_customers WHERE id = ?', [G.id]))?.phone;
    k('F8 khôi phục riêng danh sách khách: khoá của mã khách đã thành người khác → bỏ; khách không đổi → giữ', kp.status === 200 && doiSdt === sdtLa && await soDong(G) === 0 && la(await vao(mG.may), 400, 'PASSKEY_KHONG_CON')
      && await soDong(H) === 1 && (await vao(mH.may)).s === 200, `${kp.status} ${doiSdt} ${(await kp.text()).slice(0, 200)}`);
    k('F1 sao lưu bỏ cột mã khoá + khoá công khai; không khôi phục bằng file, kể cả chế độ sổ tiền', /name: 'pos_kh_passkey'[^\n]*boCot: \['ma_khoa', 'khoa_cong_khai'\]/.test(bk)
      && /BANG_KHONG_KHOI_PHUC = \[[\s\S]*?'pos_kh_passkey'[\s\S]*?\];/.test(bk) && /LUON_BO_SO_TIEN = \[[^\]]*'pos_kh_passkey'/.test(bk));
    const ix = doc('server/index.js');
    k('F2 server/index.js gắn cửa quầy SAU customers.js', ix.indexOf("require('./passkey/duong')") > ix.indexOf("app.use('/api/pos/customers', customerRoutes)"));
    const dungTV = require('child_process').execFileSync('grep', ['-rnE', '--include=*.js', "(require\\(|from |import\\()['\"]@simplewebauthn", MC], { encoding: 'utf8' }).trim().split('\n');
    k('F3 cả máy chủ chỉ MỘT chỗ nạp thư viện, nạp lúc gọi (hỏng thư viện không sập quầy)', dungTV.length === 1 && /routes\/kh\/passkey\.js:\d+:const thuVien = \(\) => require\(/.test(dungTV[0]), dungTV.join(' | '));
    const { bang } = await dungKhoi();
    k('F4 khối quầy: không máy → không vẽ gì', bang.rong === '');
    k('F5 khối quầy: 2 máy → tiêu đề "đang bật 2 máy", loại máy, ngày bật, dùng gần nhất, chưa dùng, nút Gỡ, câu ghi chú', ['đang bật 2 máy', 'iPhone', 'Android', 'Bật 25/12/2026', 'dùng gần nhất 26/12 08:00',
      'chưa dùng lần nào', 'Khách mất máy hoặc nhờ quán tắt → bấm Gỡ (cần PIN chủ quán)'].every((x) => bang.hai.includes(x)) && (bang.hai.match(/>Gỡ</g) || []).length === 2, bang.hai.slice(0, 400));
    k('F6 không có quyền → không nút Gỡ', bang.nv.includes('đang bật 2 máy') && !bang.nv.includes('>Gỡ<'));
    k('F7 trang Khách hàng gắn khối SAU danh sách đơn', /<FaceIdKhach key=/.test(doc('client/src/pages/Customers.jsx')) && doc('client/src/pages/Customers.jsx').indexOf('<FaceIdKhach') > doc('client/src/pages/Customers.jsx').indexOf('Chưa có đơn nào'));
  });

  console.log(`\nFACEID-1: ${dat} đạt · ${hong} hỏng`);
  sv.close();
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

/** Dựng FaceIdKhach.jsx THẬT bằng esbuild + react-dom/server; chỉ thay api / quyền / thông báo. useEffect không chạy ở máy chủ → thay useState lần đầu bằng danh sách mẫu. */
async function dungKhoi() {
  const MAU = [{ id: 1, ten_may: 'iPhone', bat_luc: '2026-12-25T18:00:00', dung_luc: '2026-12-26T08:00:00' }, { id: 2, ten_may: 'Android', bat_luc: '2026-12-25T18:05:00', dung_luc: null }];
  const CL = path.join(GOC, 'client'), nm = path.join(CL, 'node_modules');
  const ra = path.join(THU_MUC, 'khoi.cjs');
  await require(path.join(nm, 'esbuild')).build({ entryPoints: [path.join(CL, 'src/components/FaceIdKhach.jsx')], bundle: true, format: 'cjs', platform: 'node', outfile: ra, jsx: 'automatic', logLevel: 'silent',
    plugins: [{ name: 'gia', setup(b) {
      b.onResolve({ filter: /AuthContext$|utils\/api$|thongBaoKho\.js$|HoiPin$/ }, (a) => ({ path: a.path, namespace: 'gia' }));
      b.onLoad({ filter: /.*/, namespace: 'gia' }, () => ({ contents: 'export const useAuth = () => ({ hasPermission: () => globalThis.__quyen }); export const api = {}; export const baoXong = () => {}; export const baoLoiTu = () => {}; export default () => null;' }));
      b.onResolve({ filter: /^react$/ }, () => ({ path: 'react-gia', namespace: 'rg' }));
      b.onLoad({ filter: /.*/, namespace: 'rg' }, () => ({ resolveDir: CL, contents: 'const R = globalThis.__R; module.exports = { ...R, useState: (v) => R.useState(Array.isArray(v) ? globalThis.__ds : v) };' }));
    } }] });
  const R = globalThis.__R = require(path.join(nm, 'react')), Khoi = require(ra).default, S = require(path.join(nm, 'react-dom/server'));
  const ve = (ds, quyen) => { globalThis.__ds = ds; globalThis.__quyen = quyen; return S.renderToStaticMarkup(R.createElement(Khoi, { id: 1 })); };
  return { bang: { rong: ve([], true), hai: ve(MAU, true), nv: ve(MAU, false) } };
}

/** Dựng XoaMatKhauApp.jsx THẬT với hook tối giản giữ trạng thái; bấm nút theo chữ. api / thông báo / HoiPin là vỏ ghi lại. */
async function dungNutXoa() {
  const CL = path.join(GOC, 'client'), ra = path.join(THU_MUC, 'nut_xoa.cjs'), S = globalThis.__S = {};
  const VO = { react: 'const t = (type, props) => ({ type, props: props || {} }); module.exports = { jsx: t, jsxs: t, Fragment: "f", useState: (d) => globalThis.__S.st(d), useRef: (d) => globalThis.__S.st({ current: d })[0] };',
    api: 'module.exports = { api: { get: async () => { if (!globalThis.__S.ds) throw new Error("mất mạng"); return { data: globalThis.__S.ds }; }, post: async (...a) => { globalThis.__S.post.push(a); return { da_xoa: true, so_may_go: (globalThis.__S.ds || []).length }; } } };',
    bao: 'module.exports = { baoXong: (c) => globalThis.__S.bao.push(c), baoLoiTu: () => {} };', pin: 'const P = () => null; P.laPin = true; module.exports = P;' };
  await require(path.join(CL, 'node_modules/esbuild')).build({ entryPoints: [path.join(CL, 'src/components/XoaMatKhauApp.jsx')], bundle: true, format: 'cjs', platform: 'node', outfile: ra, jsx: 'automatic', logLevel: 'silent',
    plugins: [{ name: 'gia', setup(b) {
      for (const [re, t] of [[/^react(\/jsx-runtime)?$/, 'react'], [/utils\/api$/, 'api'], [/thongBaoKho\.js$/, 'bao'], [/HoiPin$/, 'pin']]) b.onResolve({ filter: re }, () => ({ path: t, namespace: 'gia' }));
      b.onLoad({ filter: /.*/, namespace: 'gia' }, (a) => ({ contents: VO[a.path], loader: 'js' }));
    } }] });
  const Nut = require(ra).default;
  const moi = (ds) => {
    const o = []; let i = 0;
    Object.assign(S, { ds, post: [], bao: [], go: 0, hoi: 0, st: (d) => { const j = i++; if (!(j in o)) o[j] = d; return [o[j], (v) => { o[j] = v; }]; } });
    globalThis.window = { confirm: (c) => { S.hoi += 1; S.cau = c; return true; } };
    const ve = () => { i = 0; return Nut({ sdt: '0912345678', id: 5, khiGo: () => { S.go += 1; } }); };
    const di = (x, f) => { if (Array.isArray(x)) x.forEach((y) => di(y, f)); else if (x && typeof x === 'object') { f(x); di(x.props?.children, f); } else if (x || x === 0) f(x); };
    const chu = (x) => { let c = ''; di(x, (y) => { if (typeof y !== 'object') c += y; }); return c; };
    return { co: (c) => chu(ve()).includes(c), pin: () => { let p; di(ve(), (y) => { if (y.type?.laPin) p = y.props; }); return p; },
      bam: async (c) => { let b; di(ve(), (y) => { if (y.type === 'button' && chu(y) === c) b = y; }); if (!b) throw new Error(`không có nút "${c}"`); Promise.resolve(b.props.onClick()).catch(() => {}); await new Promise((r) => setTimeout(r, 20)); } };
  };
  return { moi, S };
}

main().catch((e) => { console.error('✖ Bài thử sập:', e.stack || e.message); process.exit(2); });
