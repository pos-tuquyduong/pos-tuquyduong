#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ THUE-MAU-1 (sổ + cửa) — chốt sổ tháng, điều chỉnh sau chốt, mã đối chiếu, số gõ eTax, loại hình, luật theo năm, đánh dấu nộp.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:   node cong_cu/thu_SOTHUE1.js [--hat <số>]
 *  Kho TẠM, đồng hồ giả tự vặn. Trọng tài: số TÍNH TAY, và (mục N) mỗi tháng ngẫu nhiên huỷ / phục hồi / sửa đơn cũ rồi so Σ sổ với SUM thẳng từ bảng đơn.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..'), MAY_CHU = path.join(GOC, 'server');
const iHat = process.argv.indexOf('--hat'), HAT = iHat > 0 ? Number(process.argv[iHat + 1]) : crypto.randomInt(1, 2 ** 31);
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_sothue1_')), FILE_KHO = path.join(THU_MUC, 'kho.db');
process.on('exit', () => { try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ } });
const fKho = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[fKho] = { id: fKho, filename: fKho, loaded: true, exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO } };
process.env.JWT_SECRET = 'thu_' + crypto.randomBytes(12).toString('hex');
process.env.KH_JWT_SECRET = 'thu_kh_' + crypto.randomBytes(12).toString('hex');
const PIN = '2468';

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them !== '' ? '  — ' + String(them).slice(0, 700) : ''}`); } };
const muc = (t) => console.log('\n' + t);
const J = (x) => JSON.stringify(x), bang = (ten, a, b) => k(ten, J(a) === J(b), `${J(a)} ≠ ${J(b)}`);
const thuTai = (f) => { try { return require(path.join(MAY_CHU, f)); } catch { return null; } };   // bản gốc chưa có tệp → ca đỏ, bài không sập
const chay = async (ten, fn) => { try { await fn(); } catch (e) { k(`${ten}: bài chạy hết mục`, false, e.stack?.split('\n').slice(0, 2).join(' ')); } };
const DateGoc = Date;
const datGio = (luc) => {
  const lech = DateGoc.parse(`${luc}+07:00`) - DateGoc.now();
  global.Date = class extends DateGoc { constructor(...a) { super(...(a.length ? a : [DateGoc.now() + lech])); } static now() { return DateGoc.now() + lech; } };
};
let hat = HAT;
const R = (n) => { hat = (hat + 0x6D2B79F5) | 0; let t = Math.imul(hat ^ (hat >>> 15), 1 | hat); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * n); };
const cong = (ds) => ds.reduce((a, b) => a + b, 0);

async function main() {
  const S = thuTai('thue/soThue.js') || {}, T = thuTai('thue/tinh.js') || {};
  datGio('2026-10-20T08:00:00');
  const cu = [console.log, console.error, console.warn]; const im = () => { console.log = console.error = console.warn = () => {}; }, noi = () => { [console.log, console.error, console.warn] = cu; };
  im();
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase(); await require('./gia_lap/monThu').dungMonThu(db);
  const nm = (m) => require(path.join(GOC, 'node_modules', m)), express = nm('express'), jwt = nm('jsonwebtoken'), bcrypt = nm('bcryptjs');
  const app = express(); app.use(express.json());
  const cuaThue = thuTai('thue/duong.js'); if (cuaThue) app.use('/thue', cuaThue);
  const sv = await new Promise((ok) => { const s = app.listen(0, '127.0.0.1', () => ok(s)); });
  noi();
  const ghi = async (bg, o) => Number((await db.run(`INSERT INTO ${bg} (${Object.keys(o).join(', ')}) VALUES (${Object.keys(o).map(() => '?').join(', ')})`, Object.values(o))).lastInsertRowid);
  const datCaiDat = (khoa, v) => db.run('INSERT INTO pos_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [khoa, String(v)]);
  await datCaiDat('store_ten_ho_kd', 'Hộ Một Thử'); await datCaiDat('store_ma_so_thue', '0101010101'); await datCaiDat('ho_mac_dinh', '1');
  await db.run("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu', '2026-10-01T08:00:00')", [bcrypt.hashSync(PIN, 4)]);
  const the = (id) => jwt.sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: '3650d' });
  const nguoi = async (ten, vai) => the(await ghi('pos_users', { username: ten, password: 'x', display_name: ten, role: vai, is_active: 1, created_at: '2026-10-01T08:00:00' }));
  const tkChu = the(Number((await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1")).id)), tkQl = await nguoi('ql_thue', 'manager'), tkNv = await nguoi('nv_thue', 'staff');
  await db.run("INSERT INTO pos_permissions (role, permission, allowed, created_at) VALUES ('manager', 'view_reports', 1, '2026-10-01') ON CONFLICT(role, permission) DO UPDATE SET allowed = 1");
  await db.run("DELETE FROM pos_permissions WHERE role = 'staff' AND permission = 'view_reports'");
  app.use('/sl', require(path.join(MAY_CHU, 'routes', 'backup.js')));
  const goi = async (method, url, body, tk = tkChu) => {
    im();
    try { const r = await fetch(`http://127.0.0.1:${sv.address().port}/thue${url}`, { method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk }, ...(body ? { body: J(body) } : {}) }); return { ma: r.status, b: await r.json().catch(() => ({})) }; } finally { noi(); }
  };
  const KHOA_DC = require(path.join(MAY_CHU, 'utils', 'thongTinQuan.js')).KHOA_QUAN.dia_chi;
  const mon = await db.query('SELECT id, category FROM pos_products ORDER BY id LIMIT 4'), [A, B, C] = mon.map((x) => Number(x.id));
  let n = 0;
  const don = async (luc, dong, cot = {}) => {
    const total = dong.reduce((s, d) => s + d[1], 0);
    const id = await ghi('pos_orders', { code: `SO${++n}`, customer_name: 'Khách Giả', subtotal: total, discount: 0, shipping_fee: 0, total, payment_method: 'cash', cash_amount: total, transfer_amount: 0, balance_amount: 0, status: 'completed', payment_status: 'paid', created_at: luc, ...cot });
    for (const [p, tien] of dong) await ghi('pos_order_items', { order_id: id, product_id: p, product_code: `M${p}`, product_name: `Món ${p}`, quantity: 1, unit_price: tien, total_price: tien });
    return id;
  };
  const huy = (id) => db.run("UPDATE pos_orders SET status = 'cancelled' WHERE id = ?", [id]), phucHoi = (id) => db.run("UPDATE pos_orders SET status = 'completed' WHERE id = ?", [id]);
  /** Dòng sổ đọc thẳng từ kho, ghép điều chỉnh vào noi_dung. */
  const so = async (ho = 1) => Promise.all((await db.query('SELECT id, thang, tong, ma, chot_luc, noi_dung FROM pos_thue_so WHERE ho_id = ? ORDER BY thang', [ho])).map(async ({ id, ...x }) => ({ ...x,
    noi_dung: J({ ...JSON.parse(x.noi_dung), dieu_chinh: (await db.query('SELECT thang, tien, phan FROM pos_thue_so_dc WHERE so_id = ? ORDER BY thang', [id])).map((d) => ({ thang: d.thang, tien: Number(d.tien), phan: JSON.parse(d.phan) })) }) })));
  const gon = async (ho = 1) => (await so(ho)).map((x) => [x.thang, Number(x.tong), JSON.parse(x.noi_dung).dieu_chinh.map((d) => [d.thang, d.tien])]);
  const ho1 = async () => (await S.cacHo(db))[0];
  const mo = async (nam) => (await S.namThue(db, await ho1(), nam)).thang.filter((x) => x.trang_thai === 'mo').map((x) => [x.thang, x.tong]);

  muc('[S] chốt sổ tháng, điều chỉnh sau chốt (tính tay)');
  let a1, a2, b1;
  await chay('S', async () => {
    a1 = await don('2026-10-20T09:00:00', [[A, 50000], [B, 30000]]); a2 = await don('2026-10-20T10:00:00', [[A, 20000]]); await don('2026-10-31T23:59:30', [[C, 7000]]);
    await ghi('pos_don_kenh', { order_id: a2, kenh_id: Number((await db.queryOne('SELECT id FROM pos_kenh ORDER BY id LIMIT 1')).id), ma_san: 'S1', ma_san_chuan: 'S1', tong_gia_kenh: 20000, giam_quan: 0, phi_pn: 0, thue_pn: 0, phi: 0, thue: 0, du_kien_ve: 20000, luc: '2026-10-20T10:00:00' });
    datGio('2026-10-31T23:59:50'); bang('S1 còn trong tháng 10: chưa chốt gì', await S.chotBu(db), 0);
    datGio('2026-11-01T00:04:30'); bang('S2 0 giờ 04 ngày 1: chưa tới giờ chốt; tháng 10 vẫn mở', [await S.chotBu(db), await mo(2026)], [0, [['2026-10', 107000], ['2026-11', 0]]]);
    datGio('2026-11-01T00:05:01'); bang('S3 0 giờ 05: chốt đúng một sổ, chạy lại không chốt nữa', [await S.chotBu(db), await S.chotBu(db), await gon()], [1, 0, [['2026-10', 107000, []]]]);
    bang('S3b mép giờ chốt: 00:04:59 chưa, đúng 00:05:00 thì được; ngày khác không xét giờ', ['2026-11-01T00:04:59', '2026-11-01T00:05:00', '2026-11-02T00:00:00', '2027-01-01T00:00:00'].map(S.thangChotDuoc), ['2026-09', '2026-10', '2026-10', '2026-11']);
    const x = await S.motSo(db, await ho1(), '2026-10');
    bang('S4 sổ ghi từng ngày: [ngày, số đơn, tiền, trong đó sàn, hoàn]', [x.trang_thai, x.ngay, x.tong, x.ho.ten], ['chot', [['2026-10-20', 2, 100000, 20000, 0], ['2026-10-31', 1, 7000, 0, 0]], 107000, 'Hộ Một Thử']);
    k('S5 mã đối chiếu 8 ký tự dạng XXXX-XXXX', /^[0-9A-F]{4}-[0-9A-F]{4}$/.test(x.ma), x.ma);
    const goc = { ho: 1, thang: '2026-10', tong: 107000, noi_dung: { ho: x.ho, ngay: x.ngay, dieu_chinh: [] } }, doi = (f) => { const y = JSON.parse(J(goc)); f(y); return T.maDoiChieu(y); };
    const ds = [doi((y) => { y.ngay = 0; }), doi((y) => { y.noi_dung.ngay[0][2]++; }), doi((y) => { y.noi_dung.ngay[1][1]++; }), doi((y) => { y.tong++; }), doi((y) => { y.ho = 2; }), doi((y) => { y.thang = '2026-11'; }), doi((y) => { y.noi_dung.dieu_chinh.push({ thang: '2026-09', tien: 1 }); })];
    k('S6 mã tính lại từ tờ sổ = mã đã ghi; sửa bất cứ ô nào trên tờ → mã khác', ds[0] === x.ma && new Set(ds).size === 7, J(ds));

    const cu1 = x.ho.dia_chi; await datCaiDat(KHOA_DC, 'Số 1 Phố Thử'); await datCaiDat('store_ten_ho_kd', 'Tên Mới');
    const x2 = await S.motSo(db, await ho1(), '2026-10'); await datCaiDat('store_ten_ho_kd', 'Hộ Một Thử');
    bang('S6b điền địa chỉ sau khi chốt: tờ sổ có địa chỉ, mã giữ nguyên; tên đã có lúc chốt thì không đổi theo', [cu1, x2.ho.dia_chi, x2.ho.ten, x2.ma], ['', 'Số 1 Phố Thử', 'Hộ Một Thử', x.ma]);
    datGio('2026-11-10T09:00:00');
    const truoc = J(await so());
    b1 = await don('2026-11-05T09:00:00', [[A, 40000]]); await huy(a1);
    bang('S7 huỷ đơn tháng 10 sau chốt: tháng 11 đang mở = 40.000 − 80.000, có dòng điều chỉnh', [await mo(2026), (await S.motSo(db, await ho1(), '2026-11')).dieu_chinh], [[['2026-11', -40000]], [{ thang: '2026-10', tien: -80000 }]]);
    k('S8 sổ tháng 10 không đổi một ký tự', J(await so()) === truoc);
    await phucHoi(a1); bang('S9 phục hồi đơn đó: dòng điều chỉnh tự mất', [await mo(2026), (await S.motSo(db, await ho1(), '2026-11')).dieu_chinh], [[['2026-11', 40000]], []]);
    await huy(a1);
    const d12 = await don('2026-12-15T09:00:00', [[B, 9000]]), nopDuoc = async () => (await S.namThue(db, await ho1(), 2026)).nop_duoc;
    datGio('2027-01-01T00:02:00'); const np1 = await nopDuoc(); datGio('2027-01-02T09:00:00'); const np2 = await nopDuoc();
    bang('S10 máy ngủ qua hai tháng: chốt bù tháng 11 rồi 12, điều chỉnh chỉ ghi MỘT lần', [await S.chotBu(db), await gon()], [2, [['2026-10', 107000, []], ['2026-11', -40000, [['2026-10', -80000]]], ['2026-12', 9000, []]]]);
    bang('S10b năm 2026 chỉ nộp được khi đủ sổ tháng 12: đang mở tháng 12 / chưa chốt bù → chưa', [np1, np2, await nopDuoc()], [false, false, true]);
    await phucHoi(a1); await huy(b1);
    bang('S11 đổi ý sau khi điều chỉnh đã chốt: tháng 1 cộng lại 80.000 của tháng 10, trừ 40.000 của tháng 11', (await S.motSo(db, await ho1(), '2027-01')).dieu_chinh, [{ thang: '2026-10', tien: 80000 }, { thang: '2026-11', tien: -40000 }]);
    await db.run('UPDATE pos_order_items SET product_id = ? WHERE order_id = ? AND product_id = ?', [C, a1, B]);
    const doiMon = (tu, den) => db.run('UPDATE pos_order_items SET product_id = ? WHERE order_id = ? AND product_id = ?', [den, d12, tu]);
    await doiMon(B, C); await S.datNghe(db, 1, { loai: 'mon', khoa: String(C), nghe: 'n1' }, 'chu'); const m = await S.motSo(db, await ho1(), '2027-01'), y = await S.namThue(db, await ho1(), 2027);
    bang('S12 đơn cũ chỉ đổi MÓN: không có dòng 0 đồng trên tờ, tổng không đổi', [m.dieu_chinh.length, m.tong, y.tong], [2, 40000, 40000]);
    // năm 2027: tháng 10 cộng lại A 50.000 + C 30.000; tháng 11 trừ A 40.000; tháng 12 chênh 0 đồng nhưng B −9.000, C +9.000 → C 39.000 hàng bán lại, còn lại 1.000
    bang('S12b …nhưng tiền vẫn chuyển sang loại hình của món mới', y.etax.map((d) => [d.san, d.nghe, d.tien]), [[0, 'n1', 39000], [0, 'n4', 1000]]);
    await S.datNghe(db, 1, { loai: 'mon', khoa: String(C), nghe: null }, 'chu'); await doiMon(C, B);
    bang('S13 cả ba năm-tháng cộng lại = doanh thu đang tính', cong((await gon()).map((r) => r[1])) + m.tong, 80000 + 20000 + 7000 + 9000);
    datGio('2027-02-03T09:00:00');
    const kq = await Promise.all([S.chotBu(db), S.chotBu(db), S.chotBu(db)]);
    bang('S14 ba lượt chốt chồng nhau: một sổ tháng 1', [(await gon()).filter((r) => r[0] === '2027-01').length, cong(kq)], [1, 1]);
    const loi = async (t) => { try { await S.motSo(db, await ho1(), t); return 'có'; } catch (e) { return [e.status, e.code]; } };
    bang('S15 tháng gõ sai / tương lai / trước khi bán: từ chối đúng mã', [await loi('2026-13'), await loi('2027-03'), await loi('2026-09'), await loi('2025-12')], [[400, 'THANG_SAI'], [404, 'CHUA_CO_SO'], [404, 'CHUA_CO_SO'], [400, 'NAM_SAI']]);
  });

  muc('[C] cửa: quyền, loại hình, luật theo năm, đánh dấu nộp');
  await chay('C', async () => {
    const [n1, n2, n3] = [await goi('GET', '/?nam=2026', null, tkNv), await goi('GET', '/?nam=2026', null, tkQl), await goi('PUT', '/loai-hinh', { loai: 'quan', nghe: 'n1', pin: PIN }, tkQl)];
    bang('C1 nhân viên không xem được; quản lý xem được nhưng không đổi được, dù gõ đúng PIN', [n1.ma, n2.ma, n3.ma, n3.b.code], [403, 200, 403, 'CHI_CHU_QUAN']);
    const cuaDoc = ['/?nam=2026', '/so?thang=2026-11', '/so/pdf?thang=2026-11', '/so/excel?thang=2026-11', '/loai-hinh'], maDoc = async (tk, them = '') => { const r = []; for (const u of cuaDoc) r.push((await goi('GET', them ? `${u}${u.includes('?') ? '&' : '?'}${them}` : u, null, tk)).ma); return r; };
    bang('C1b CẢ NĂM cửa đọc: nhân viên 403, quản lý có quyền báo cáo 200', [await maDoc(tkNv), await maDoc(tkQl)], [cuaDoc.map(() => 403), cuaDoc.map(() => 200)]);
    const e = (b) => b.etax.map((d) => [d.san, d.nghe, d.tien]);
    bang('C2 chưa cài gì: mọi món là đồ uống, món làm tại quán; tổng = Σ sổ', [e(n2.b), n2.b.tong, n2.b.etax[0].goi], [[[0, 'n4', 56000], [1, 'n4', 20000]], 76000, 'Đồ uống, món làm tại quán']);
    const thieu = await goi('PUT', '/loai-hinh', { loai: 'mon', khoa: String(A), nghe: 'n1' }), saiPin = await goi('PUT', '/loai-hinh', { loai: 'mon', khoa: String(A), nghe: 'n1', pin: '0000' });
    bang('C3 thiếu PIN / sai PIN: không ghi gì', [thieu.ma, thieu.b.code, saiPin.ma !== 200, (await db.query('SELECT * FROM pos_thue_nghe')).length], [403, 'CAN_PIN_CHU_QUAN', true, 0]);
    const soTruoc = J(await so()), dA = await goi('PUT', '/loai-hinh', { loai: 'mon', khoa: String(A), nghe: 'n1', pin: PIN }), sau = (await goi('GET', '/?nam=2026')).b;
    // 2026: A 50.000 (a1) + 40.000 (b1) − 80.000 điều chỉnh (A 50.000 + B 30.000) = 40.000 tại chỗ, 20.000 trên sàn; B −30.000 + 30.000 + 9.000; C 7.000
    bang('C4 món A là hàng bán lại: chỉ chia lại số eTax, tổng và sổ giữ nguyên', [dA.ma, e(sau), sau.tong, J(await so()) === soTruoc], [200, [[0, 'n1', 40000], [0, 'n4', 16000], [1, 'n1', 20000]], 76000, true]);
    const nk = await db.query("SELECT ten_muc, cu, moi FROM pos_nhat_ky_cai_dat WHERE cua = 'thue_loai_hinh'");
    k('C5 vào Nhật ký Cài đặt, ghi tên đời thường', nk.length === 1 && /Hàng mua về bán lại/.test(nk[0].moi), J(nk));
    const cuaGhi = [['PUT', '/loai-hinh', { loai: 'quan', nghe: 'n1' }], ['PUT', '/luat', { tu_nam: 2027, moc: 5, nghe: [{ goi: 'x', gtgt: 1, tncn: 1 }] }], ['DELETE', '/luat/2027', {}], ['POST', '/nop', { nam: 2026, tong: 76000, ngay_nop: '2027-01-20' }], ['DELETE', '/nop/2026', {}]];
    const anhThue = async () => J(await Promise.all(['pos_thue_nghe', 'pos_thue_luat', 'pos_thue_nop'].map((x) => db.query(`SELECT * FROM ${x}`)))), anh0 = await anhThue(), tung = [];
    for (const [m, u, b] of cuaGhi) tung.push([(await goi(m, u, { ...b, pin: PIN }, tkQl)).b.code, (await goi(m, u, b)).b.code, (await goi(m, u, { ...b, pin: '0000' })).ma >= 400]);
    bang('C5b CẢ NĂM cửa ghi: quản lý dù đúng PIN → CHI_CHU_QUAN; chủ quán thiếu PIN → CAN_PIN_CHU_QUAN; sai PIN → từ chối; kho không đổi', [tung, await anhThue() === anh0], [cuaGhi.map(() => ['CHI_CHU_QUAN', 'CAN_PIN_CHU_QUAN', true]), true]);
    await db.run('UPDATE pos_pin_chu_quan SET sai = 0, khoa_den = NULL');
    const xau = [];
    for (const b of [{ loai: 'mon', khoa: '999999', nghe: 'n1' }, { loai: 'mon', khoa: `${A} OR 1=1`, nghe: 'n1' }, { loai: 'nhom', khoa: 'khong_co', nghe: 'n1' }, { loai: 'quan', nghe: 'zz' }, { loai: 'quan', nghe: null }, { loai: 'kia', nghe: 'n1' }]) xau.push((await goi('PUT', '/loai-hinh', b)).b.code);
    bang('C6 dữ liệu sai: từ chối TRƯỚC khi hỏi PIN', xau, ['MON_KHONG_CO', 'MON_KHONG_CO', 'NHOM_KHONG_CO', 'LOAI_HINH_SAI', 'LOAI_HINH_SAI', 'LOAI_SAI']);
    await goi('PUT', '/loai-hinh', { loai: 'mon', khoa: String(A), nghe: null, pin: PIN }); bang('C7 bỏ đặt riêng → về mặc định', e((await goi('GET', '/?nam=2026')).b), [[0, 'n4', 56000], [1, 'n4', 20000]]);
    await goi('PUT', '/loai-hinh', { loai: 'nhom', khoa: String(mon[0].category), nghe: 'n2', pin: PIN });
    k('C7b đặt theo nhóm món có tác dụng', e((await goi('GET', '/?nam=2026')).b).some((d) => d[1] === 'n2')); await goi('PUT', '/loai-hinh', { loai: 'nhom', khoa: String(mon[0].category), nghe: null, pin: PIN });

    const L0 = (await goi('GET', '/loai-hinh')).b.luat[0], moi = { tu_nam: 2027, moc: 2000, nghe: [...L0.nghe.filter((x) => x.ma !== 'n2'), { goi: 'Cho thuê chỗ', gtgt: 500, tncn: 500 }], pin: PIN };
    const l1 = await goi('PUT', '/luat', moi), y26 = (await goi('GET', '/?nam=2026')).b, y27 = (await goi('GET', '/?nam=2027')).b;
    bang('C8 luật mới từ 2027: 2026 giữ mốc cũ, 2027 theo mốc mới; loại hình tự thêm có mã riêng', [l1.ma, y26.moc, y27.moc, l1.b.luat?.[1].nghe.at(-1)], [200, 1000000000, 2000, { ma: 'm1', ten: 'Cho thuê chỗ', goi: 'Cho thuê chỗ', gtgt: 500, tncn: 500 }]);
    await goi('PUT', '/loai-hinh', { loai: 'quan', nghe: 'm1', pin: PIN });
    bang('C9 loại hình chỉ có từ 2027: 2027 dùng, 2026 không biết mã đó → về mặc định', [e((await goi('GET', '/?nam=2027')).b).map((d) => d[1]), [...new Set(e((await goi('GET', '/?nam=2026')).b).map((d) => d[1]))]], [['m1'], ['n4']]);
    bang('C10 mốc: vượt chỉ khi QUÁ mốc', [y27.vuot, y26.vuot, y26.phan_tram], [true, false, 0]);
    const muc2 = []; for (const moc of [y27.tong, y27.tong - 1]) { await goi('PUT', '/luat', { ...moi, moc, nghe: l1.b.luat[1].nghe }); const y = (await goi('GET', '/?nam=2027')).b; muc2.push([y.vuot, y.phan_tram]); }
    bang('C10b đúng bằng mốc: chưa vượt; quá 1 đồng: vượt', muc2, [[false, 100], [true, 100]]);
    const loiLuat = [];
    for (const b of [{ ...moi, tu_nam: 2025 }, { ...moi, moc: 0 }, { ...moi, nghe: [] }, { ...moi, nghe: [{ goi: 'x', gtgt: 10001, tncn: 0 }] }, { ...moi, nghe: [{ goi: 'x', gtgt: 1.5, tncn: 0 }] }, { ...moi, nghe: [{ goi: ' ', gtgt: 1, tncn: 0 }] }, { ...moi, nghe: [L0.nghe[0], L0.nghe[0]] }, { ...moi, nghe: [{ ma: 'la', goi: 'x', gtgt: 1, tncn: 1 }] }]) loiLuat.push((await goi('PUT', '/luat', b)).b.code);
    bang('C11 luật sai: từ chối', loiLuat, ['NAM_SAI', 'MOC_SAI', 'LOAI_HINH_TRONG', 'LOAI_HINH_SAI', 'LOAI_HINH_SAI', 'LOAI_HINH_SAI', 'LOAI_HINH_SAI', 'LOAI_HINH_SAI']);
    bang('C12 luật ban đầu không phải dòng đặt → không có gì để bỏ; đặt đè năm đầu rồi bỏ → về luật ban đầu', [(await goi('DELETE', '/luat/2026', { pin: PIN })).b.code,
      (await goi('PUT', '/luat', { ...moi, tu_nam: 2026, moc: 5 })).b.luat[0].moc, (await goi('DELETE', '/luat/2026', { pin: PIN })).b.luat[0].moc], ['LUAT_KHONG_CO', 5, 1000000000]);

    await goi('PUT', '/loai-hinh', { loai: 'mon', khoa: String(A), nghe: 'm1', pin: PIN }); await goi('DELETE', '/luat/2027', { pin: PIN });
    const l2 = await goi('PUT', '/luat', { ...moi, nghe: [...L0.nghe, { goi: 'Bán vé', gtgt: 500, tncn: 200 }] }); await goi('PUT', '/loai-hinh', { loai: 'mon', khoa: String(A), nghe: null, pin: PIN });
    bang('C12b bỏ luật rồi thêm loại hình khác: mã mới, món còn gán mã cũ không tự nhảy sang loại vừa thêm', l2.b.luat?.[1].nghe.at(-1).ma, 'm2');
    const nop = (b) => goi('POST', '/nop', { nam: 2026, tong: 76000, ngay_nop: '2027-01-20', pin: PIN, ...b }), sai = [];
    for (const b of [{ nam: 2027 }, { tong: 76001 }, { tong: '76000' }, { ngay_nop: '2027-02-04' }, { ngay_nop: '2026-12-31' }, { ngay_nop: '2027-02-31' }]) { const r = await nop(b); sai.push([r.ma, r.b.code]); }
    bang('C13 năm chưa hết / tổng lệch 1 đồng / ngày sai: không đánh dấu', sai, [[409, 'CHUA_NOP_DUOC'], [409, 'TONG_KHONG_KHOP'], [409, 'TONG_KHONG_KHOP'], [400, 'NGAY_NOP_SAI'], [400, 'NGAY_NOP_SAI'], [400, 'NGAY_NOP_SAI']]);
    const tr = (await goi('GET', '/?nam=2026')).b, truoc = J([tr.etax, tr.tong]);   // ảnh chụp TRƯỚC khi bấm nộp
    const [d1, d2] = (await Promise.all([nop({}), nop({})])).sort((x, y) => x.ma - y.ma);
    await goi('PUT', '/loai-hinh', { loai: 'quan', nghe: 'n1', pin: PIN });
    const y = (await goi('GET', '/?nam=2026')).b;
    bang('C14 đã nộp: số đã khai giữ nguyên dù đổi loại hình; hai máy bấm nộp cùng lúc chỉ một lần được', [d1.ma, d2.b.code, tr.etax.length > 0 && J([y.etax, y.tong]) === truoc && J([d1.b.etax, d1.b.tong]) === truoc, y.nop?.ngay_nop, y.nop_duoc], [200, 'DA_DANH_DAU_NOP', true, '2027-01-20', false]);
    const lan2 = await S.danhDauNop(db, await ho1(), { nam: 2026, tong: 76000, ngay_nop: '2027-01-20' }, 'chu').then(() => 'ghi', (e_) => e_.code); bang('C14b giao dịch ghi tự kiểm lại, không dựa vào lần kiểm trước khi hỏi PIN', lan2, 'DA_DANH_DAU_NOP');
    bang('C15 luật áp dụng cho năm đã nộp: không sửa được; năm sau vẫn sửa được', [(await goi('PUT', '/luat', { ...moi, tu_nam: 2026 })).b.code, (await goi('PUT', '/luat', { ...moi, moc: 3000, nghe: L0.nghe })).ma], ['NAM_DA_NOP', 200]);
    const bo = await goi('DELETE', '/nop/2026', { pin: PIN });
    bang('C16 bỏ đánh dấu: số tính lại theo loại hình đang đặt, dòng cũ còn làm vết', [bo.ma, bo.b.nop, bo.b.etax[0].nghe, (await db.query('SELECT huy_luc, huy_nguoi FROM pos_thue_nop')).map((r) => !!(r.huy_luc && r.huy_nguoi)), (await goi('DELETE', '/nop/2026', { pin: PIN })).b.code], [200, null, 'n1', [true], 'CHUA_DANH_DAU_NOP']);
    bang('C17 nộp lại được sau khi bỏ', (await nop({})).ma, 200);
  });

  muc(`[N] hai hộ, 14 tháng ngẫu nhiên: huỷ / phục hồi / sửa / XOÁ HẲN đơn cũ, hoàn tiền, gói mua hộ này lấy hộ kia, Σ sổ luôn = số cộng tay lúc gieo (hạt ${HAT})`);
  await chay('N', async () => {
    await ghi('pos_ho_kd', { id: 2, ten_ho_kd: 'Hộ Hai Thử', ma_so_thue: '0202020202', dang_dung: 1, tao_luc: '2027-02-04T08:00:00' });
    bang('N0 hộ mới chưa bán đơn nào: không có sổ nào', [await S.chotBu(db), (await so(2)).length], [0, 0]);
    const G7 = await ghi('pos_packages', { code: 'THG7', name: 'Gói 7', price: 100000, unit: 'ly', total_qty: 7, is_active: 1 });
    // Trọng tài: chỉ dùng các biến gieo dưới đây, không đọc kho, không gọi server/thue. Đơn cũ của mục S / C = 116.000 của hộ 1 (a1 80.000 + a2 20.000 + 7.000 + 9.000)
    const ds = [], goiDs = [], m7 = (x) => Math.ceil((100000 * x) / 7), DAU = 116000;
    const thuc = (ho) => {
      let t = ho === 1 ? DAU - boDau : 0;
      for (const d of ds) if (d.ho === ho && !d.xoa && !d.huy) t += d.total - d.hoan;
      for (const g of goiDs) {
        if (g.ho === ho && !g.huy) t += g.kem;
        let lay = 0;
        for (const l of g.luot) if (!l.xoa) { if (l.ho === ho) t += m7(lay + l.sl) - m7(lay); lay += l.sl; }
        if (g.ho === ho && g.ket === 'giu') t += 100000 - m7(lay);
      }
      return t;
    };
    let boDau = 0;
    const sai = [], coDc = [0, 0, 0], cuDoi = [], dem = {}, anh = new Map(), co = (k_) => { dem[k_] = (dem[k_] || 0) + 1; };
    let thang = '2027-02';
    for (let i = 0; i < 14; i++) {
      for (let j = 0; j < 12; j++) {
        const ho = 1 + R(2), luc = `${thang}-${String(4 + j * 2).padStart(2, '0')}T${String(8 + R(12)).padStart(2, '0')}:00:00`, kieu = i === 0 ? [0, 1, 0, 1, 0, 1, 2, 2, 2, 2, 2, 2][j] : R(5), g = goiDs.filter((x) => !x.ket && !x.huy && x.luot.reduce((s, l) => s + (l.xoa ? 0 : l.sl), 0) < 6);
        if (kieu === 0) {   // mua gói kèm một ly, có khi lấy ngay 1 lượt trong chính đơn mua
          const ngay = R(2), id = await don(luc, [[-G7, 100000], [B, 20000], ...(ngay ? [[A, 0]] : [])], { ho_id: ho }), gid = await ghi('pos_customer_packages', { customer_phone: '0900000000', package_id: G7, order_id: id, total_qty: 7, delivered_qty: ngay, status: 'active', created_at: luc, updated_at: luc });
          if (ngay) await db.run('UPDATE pos_orders SET customer_package_id = ? WHERE id = ?', [gid, id]);
          goiDs.push({ id: gid, don: id, ho, kem: 20000, luot: ngay ? [{ ho, sl: 1, don: id }] : [], ket: null }); co('mua gói');
        } else if (kieu === 1 && g.length) {
          const x = g[i === 0 ? g.length - 1 : R(g.length)], id = await don(luc, [[[A, B, C][R(3)], 0]], { ho_id: ho, customer_package_id: x.id });
          x.luot.push({ ho, sl: 1, don: id }); await db.run('UPDATE pos_customer_packages SET delivered_qty = delivered_qty + 1 WHERE id = ?', [x.id]); co('lấy gói');
        } else { const dong = [[A, 1000 * (1 + R(50))], [[B, C][R(2)], 500 * R(9)]]; ds.push({ id: await don(luc, dong, { ho_id: ho }), ho, total: dong[0][1] + dong[1][1], hoan: 0 }); }
      }
      const luc = `${thang}-28T21:00:00`;
      for (let j = 0; j < 7; j++) {
        // tháng đầu ép đủ từng loại việc, lấy đúng dòng làm được — hạt nào cũng có đủ, bài không đỏ oan (soát lần 2, lỗi 1)
        const kieu = i === 0 ? [3, 4, 7, 6, 5, 0, 2][j] : R(8), chon = (m, dk) => { const v = i === 0 ? m.filter(dk) : m; return v.length ? v[R(v.length)] : null; };
        const d = chon(ds, (x) => !x.xoa && !x.hoan && !x.huy), g = chon(goiDs, (x) => !x.ket && !x.huy && (kieu === 5 || x.luot.some((l) => !l.xoa && l.don !== x.don)));
        if (kieu < 5 && (d.xoa || d.hoan)) continue;
        if (kieu === 0) { await huy(d.id); d.huy = true; } else if (kieu === 1) { await phucHoi(d.id); d.huy = false; }
        else if (kieu === 2) { await db.run('UPDATE pos_orders SET total = total + 777, subtotal = subtotal + 777 WHERE id = ?', [d.id]); d.total += 777; }
        else if (kieu === 3) { await db.run('DELETE FROM pos_order_items WHERE order_id = ?', [d.id]); await db.run('DELETE FROM pos_orders WHERE id = ?', [d.id]); d.xoa = true; co('xoá hẳn'); }
        else if (kieu === 4 && !d.huy) { d.hoan = 500; await ghi('pos_hoan_tien', { order_id: d.id, yeu_cau_id: 7000 + (++n), ma_don: `X${d.id}`, ngay_ban: `${thang}-04`, khach_sdt: '0900000000', so_tien: 500, cach: 'tien_mat', nguoi: 'chu', luc }); co('hoàn'); }
        else if (kieu === 5 && g && !g.ket && !g.huy) {   // kết thúc gói: nửa số lần có hoàn phần chưa lấy
          g.ket = R(2) ? 'giu' : 'hoan'; await db.run("UPDATE pos_customer_packages SET status = 'cancelled', updated_at = ? WHERE id = ?", [luc, g.id]); co('kết thúc gói');
          if (g.ket === 'hoan') await ghi('pos_balance_transactions', { customer_phone: '0900000000', customer_name: 'K', type: 'refund', amount: 1000, thuong: 0, qua: 0, order_id: g.don, created_at: luc });
        } else if (kieu === 6 && g && !g.ket && !g.huy && g.luot.some((l) => !l.xoa)) { g.huy = true; await db.run("UPDATE pos_orders SET status = 'cancelled', huy_ly_do_ma = 'khach_doi_y' WHERE id = ?", [g.don]); await db.run("UPDATE pos_customer_packages SET status = 'cancelled', updated_at = ? WHERE id = ?", [luc, g.id]); co('huỷ mua gói'); }
        else if (kieu === 7 && g && !g.ket && !g.huy) { const l = g.luot.find((x) => !x.xoa && x.don !== g.don); if (l) { l.xoa = true; await db.run('DELETE FROM pos_order_items WHERE order_id = ?', [l.don]); await db.run('DELETE FROM pos_orders WHERE id = ?', [l.don]); await db.run('UPDATE pos_customer_packages SET delivered_qty = delivered_qty - 1 WHERE id = ?', [g.id]); co('xoá đơn lấy gói'); } }
      }
      thang = S.congThang(thang, 1); datGio(`${thang}-01T00:06:00`);
      if (i % 4 === 2) continue;   // đôi khi máy ngủ qua đầu tháng, chốt bù ở tháng sau
      await S.chotBu(db);
      for (const h of [1, 2]) {
        const t = cong((await so(h)).map((x) => Number(x.tong)));
        if (t !== thuc(h)) sai.push(`${thang} hộ ${h}: sổ ${t}, đơn ${thuc(h)}`);
        for (const x of await so(h)) { const kh = `${h}|${x.thang}`; if (anh.has(kh) && anh.get(kh) !== J(x)) cuDoi.push(kh); anh.set(kh, J(x)); if (JSON.parse(x.noi_dung).dieu_chinh.length) coDc[h]++; }
      }
    }
    k('N1 mỗi lần chốt, mỗi hộ: Σ sổ = số cộng tay, từng đồng; có đủ mọi loại việc', !sai.length && coDc[1] > 5 && coDc[2] > 5 && ['mua gói', 'lấy gói', 'xoá hẳn', 'hoàn', 'kết thúc gói', 'huỷ mua gói', 'xoá đơn lấy gói'].every((x) => dem[x]), `${sai.slice(0, 4).join(' · ')} dc ${coDc} ${J(dem)}`);
    bang('N2 không sổ đã chốt nào đổi một ký tự', cuDoi, []);
    await huy(a2); boDau += 20000; const cuoi1 = (await so(1)).at(-1).thang; datGio(`${S.congThang(cuoi1, 1)}-15T09:00:00`);
    const chuaThay = (await S.motSo(db, (await S.cacHo(db))[0], S.congThang(cuoi1, 1))).dieu_chinh.length; datGio(`${S.congThang(cuoi1, 2)}-02T09:00:00`);
    await S.chotBu(db); const cuoiCung = JSON.parse((await so(1)).at(-1).noi_dung).dieu_chinh.find((d) => d.thang === '2026-10');
    bang('N6 huỷ đơn từ hơn một năm trước: tháng đang mở chưa hiện, tới lúc chốt thì vào điều chỉnh, Σ sổ khớp', [chuaThay, cuoiCung?.tien, cong((await so(1)).map((x) => Number(x.tong)))], [0, -20000, thuc(1)]);
    const lech = [];
    for (const ho of [1, 2]) for (const x of await so(ho)) {
      const nd = JSON.parse(x.noi_dung), tn = cong(nd.ngay.map((d) => d[2])), tp = cong(nd.phan.map((d) => d[2])), td = cong(nd.dieu_chinh.map((d) => d.tien));
      if (tn !== tp || tn + td !== Number(x.tong) || nd.dieu_chinh.some((d) => cong(d.phan.map((p) => p[2])) !== d.tien) || T.maDoiChieu({ ho, thang: x.thang, tong: Number(x.tong), noi_dung: nd }) !== x.ma) lech.push(`${ho} ${x.thang}`);
    }
    bang('N3 mỗi sổ: Σ ngày = Σ món; Σ ngày + điều chỉnh = tổng; mã đối chiếu tính lại khớp', lech, []);
    const cotHoan = (await Promise.all([1, 2].map((h) => so(h)))).flat().flatMap((x) => JSON.parse(x.noi_dung).ngay.map((d) => d[4]));
    k('N3b cột "đã trừ hoàn" là số dương, có thật', cotHoan.every((x) => x >= 0) && cotHoan.some((x) => x > 0), J(cotHoan.filter((x) => x < 0).slice(0, 5)));
    await datCaiDat('ho_mac_dinh', '2');
    const [h2, h1] = [(await goi('GET', '/?nam=2027')).b, (await datCaiDat('ho_mac_dinh', '1'), await goi('GET', '/?nam=2027')).b];
    k('N4 cửa trả số của hộ ĐANG bán, hộ kia không lẫn; Σ số eTax = tổng', h2.ho.id === 2 && h1.ho.id === 1 && h2.tong !== h1.tong && [h1, h2].every((h) => cong(h.etax.map((d) => d.tien)) === h.tong && cong(h.thang.map((x) => x.tong)) === h.tong), J([h2.ho, h1.ho, h2.tong, h1.tong]));
    k('N5 loại hình hộ 1 cài không dính sang hộ 2', h1.etax.every((d) => d.nghe === 'n1') && h2.etax.every((d) => d.nghe === 'n4'), J([h1.etax, h2.etax]));
  });
  muc('[H] màn gửi kèm hộ đang hiện; hộ đã tắt');
  await chay('H', async () => {
    const ghi2 = await goi('PUT', '/loai-hinh', { loai: 'quan', nghe: 'n2', ho: 2, nam: 2027, pin: PIN }), dat = async (h) => (await db.query("SELECT nghe FROM pos_thue_nghe WHERE ho_id = ? AND loai = 'quan'", [h]))[0]?.nghe;
    bang('H1 quầy đang bán hộ 1 mà màn đang hiện hộ 2: ghi đúng hộ 2, hộ 1 không đổi; nhật ký có tên hộ', [ghi2.b.ho?.id, await dat(2), await dat(1), (await db.query("SELECT ten_muc FROM pos_nhat_ky_cai_dat WHERE cua = 'thue_loai_hinh' ORDER BY id DESC LIMIT 1"))[0].ten_muc.includes('Hộ Hai Thử')], [2, 'n2', 'n1', true]);
    bang('H2 hộ không có: từ chối', (await goi('GET', '/?nam=2027&ho=9')).b.code, 'HO_KHONG_CO');
    await db.run('UPDATE pos_ho_kd SET dang_dung = 0 WHERE id = 2');
    const m = (await goi('GET', '/?nam=2027')).b, t = (await goi('GET', '/?nam=2027&ho=2')).b, s = await goi('GET', '/so?thang=2027-03&ho=2'), n_ = await goi('POST', '/nop', { nam: 2027, tong: t.tong, ngay_nop: '2028-01-05', ho: 2, pin: PIN });
    bang('H3 hộ đã tắt vẫn xem được số, mở được sổ, đánh dấu nộp được; màn của hộ đang bán chỉ đường sang', [m.ho.id, m.ho_da_tat, t.ho.id, t.ho.da_tat, s.ma, n_.ma, n_.b.nop?.ngay_nop], [1, [{ id: 2, ten: 'Hộ Hai Thử' }], 2, true, 200, 200, '2028-01-05']);
    const nopHo = async (h) => (await goi('GET', `/?nam=2027&ho=${h}`)).b.nop?.ngay_nop ?? null, n1a = await nopHo(1), n1b = await goi('POST', '/nop', { nam: 2027, tong: m.tong, ngay_nop: '2028-01-06', ho: 1, pin: PIN }), hai = [await nopHo(1), await nopHo(2)];
    const bo2 = await goi('DELETE', '/nop/2027', { ho: 2, pin: PIN }), sauBo = [await nopHo(1), await nopHo(2)]; await goi('DELETE', '/nop/2027', { ho: 1, pin: PIN });
    bang('H3b nộp / bỏ nộp của hai hộ tách nhau: hộ này đổi, hộ kia y nguyên', [n1a, n1b.ma, hai, bo2.ma, sauBo], [null, 200, ['2028-01-06', '2028-01-05'], 200, ['2028-01-06', null]]);
    const { QT_DON_HO_KHAC } = require(path.join(MAY_CHU, 'utils', 'quyenThem.js')), cuaDoc = ['/?nam=2027&ho=2', '/so?thang=2027-03&ho=2', '/so/pdf?thang=2027-03&ho=2', '/so/excel?thang=2027-03&ho=2', '/loai-hinh?ho=2'], maDoc = async () => { const r = []; for (const u of cuaDoc) { const x = await goi('GET', u, null, tkQl); r.push(x.b.code || x.ma); } return r; };
    const chua = await maDoc(), minh = await goi('GET', '/?nam=2027&ho=1', null, tkQl); await db.run("UPDATE pos_users SET quyen_them = ? WHERE username = 'ql_thue'", [QT_DON_HO_KHAC]); const roi = await maDoc(); await db.run("UPDATE pos_users SET quyen_them = '' WHERE username = 'ql_thue'");
    bang('H6 quản lý chưa được trao quyền "đơn của hộ khác": cả năm cửa đọc chặn hộ kia, hộ đang bán vẫn xem, không thấy đường sang hộ đã tắt; được trao thì xem được', [chua, minh.ma, minh.b.ho_da_tat, roi], [cuaDoc.map(() => 'KHONG_DUOC_XEM_HO_KHAC'), 200, [], cuaDoc.map(() => 200)]);
 await db.run('UPDATE pos_ho_kd SET dang_dung = 1 WHERE id = 2'); await goi('PUT', '/loai-hinh', { loai: 'quan', nghe: 'n4', ho: 2, pin: PIN });
    const lh = (await goi('GET', '/loai-hinh?nam=2027')).b; bang('H4 máy chủ trả sẵn từng món đang tính loại nào', [lh.quan, lh.mon.length > 3 && lh.mon.every((x) => x.nghe === 'n1')], ['n1', true]);
    let dem = 0; const q = { query: (x, ...r) => { if (/pos_orders/.test(x)) dem++; return db.query(x, ...r); } }; const cuoiSo = (await so(1)).at(-1).thang; await S.motSo(q, (await S.cacHo(db))[0], cuoiSo);
    bang('H5 mở sổ tháng đã chốt của năm nay: không đọc lại đơn nào', [dem, cuoiSo.slice(0, 4) === new Date().toISOString().slice(0, 4)], [0, true]);
  });

  muc('[T] tờ S1a-HKD: dòng trên tờ, PDF, Excel');
  await chay('T', async () => {
    const To = thuTai('thue/to.js'), XLSX = nm('xlsx'), PDF = require(require.resolve('pdfkit', { paths: [MAY_CHU] }));
    const s1 = (await goi('GET', '/so?thang=2026-11')).b;
    bang('T1 cửa trả sẵn các dòng của tờ, có dòng điều chỉnh, chân tờ có ngày chốt + mã', [s1.dong, s1.chan, s1.ten_tep],
      [[{ ngay: '05/11/2026', dien_giai: 'Bán hàng trong ngày, 1 đơn', tien: 40000 }, { ngay: '', dien_giai: 'Điều chỉnh tháng 10/2026 (đơn đổi sau khi chốt sổ)', tien: -80000 }], `Sổ chốt 02/01/2027 · Mã đối chiếu ${s1.ma} · Trang 1/1`, 'SoDoanhThu_HoMotThu_2026-11']);
    const mau = (o) => ({ thang: '2026-10', trang_thai: 'mo', ma: null, chot_luc: null, tong: 0, ho: { ten: 'Hộ Kinh Doanh Đường Phố', dia_chi: '', ma_so_thue: '' }, ngay: [], dieu_chinh: [], ...o });
    bang('T2 diễn giải: sàn + hoàn · ngày chỉ hoàn · ngày chỉ có gói', To.dongTo(mau({ ngay: [['2026-10-01', 3, 1234567, 200000, 35000], ['2026-10-02', 0, -8000, 0, 8000], ['2026-10-03', 0, 60000, 0, 0]] })).map((d) => d.dien_giai),
      ['Bán hàng trong ngày, 3 đơn (trên sàn 200.000), đã trừ hoàn 35.000', 'Hoàn tiền cho khách 8.000', 'Doanh thu gói trả trước']);
    bang('T3 sổ chưa chốt: tên tệp có TAM, chân tờ ghi bản tạm', [To.tenTep(mau()), To.chanTo(mau())], ['SoDoanhThu_DuongPho_2026-10_TAM', 'BẢN TẠM, CHƯA CHỐT SỔ · Trang 1/1']);
    const goc = PDF.prototype.text, ve = []; PDF.prototype.text = function (c, x, y, ...r) { ve.push([String(c), y]); return goc.call(this, c, x, y, ...r); };
    const day = Array.from({ length: 31 }, (_, i) => [`2026-10-${String(i + 1).padStart(2, '0')}`, 999, 99999999, 9999999, 9999999]), dc = Array.from({ length: 24 }, (_, i) => ({ thang: S.congThang('2026-09', -i), tien: -1 }));
    const lon = mau({ ngay: day, dieu_chinh: dc, tong: 31 * 99999999 - 24, ho: { ten: 'Hộ Kinh Doanh Tên Rất Dài Của Một Quán Trà Thảo Mộc', dia_chi: 'Nhà liền kề 4, ngõ 129D Trương Định, Phường Tương Mai, Thành phố Hà Nội, Việt Nam', ma_so_thue: '0101010101' } });
    let p; try { p = await To.tepPdf(lon); } finally { PDF.prototype.text = goc; }
    const trang = (p.buffer.toString('latin1').match(/\/Type \/Page\b/g) || []).length, y = ve.filter((v) => typeof v[1] === 'number').map((v) => v[1]);
    k('T4 PDF: tháng 31 ngày + 24 dòng điều chỉnh vẫn MỘT trang, không chữ nào rơi khỏi tờ, đủ mọi dòng và tổng', p.buffer.slice(0, 5).toString() === '%PDF-' && trang === 1 && Math.max(...y) < 825 && To.dongTo(lon).every((d) => ve.some((v) => v[0] === d.dien_giai)) && ve.some((v) => v[0] === '3.099.999.945'), J([trang, Math.max(...y)]));
    k('T4b số âm trên tờ PDF có dấu trừ', ve.filter((v) => v[0] === '-1').length === 24, J(ve.filter((v) => /^-?1$/.test(v[0])).length));
    const ve2 = []; PDF.prototype.text = function (c, x, y, ...r) { ve2.push([String(c), y, this._fontSize]); return goc.call(this, c, x, y, ...r); };
    try { await To.tepPdf(mau({ ho: { ten: 'Hộ Kinh Doanh Trà Thảo Mộc Dưỡng Sinh Và Nước Ép Rau Củ Quả Tươi Tứ Quý Đường Thử', dia_chi: 'Tầng 1 và tầng 2, số nhà 1234, ngách 56, ngõ 789 đường Tên Rất Dài Của Một Con Phố, Phường Tên Cũng Dài, Quận Tên Dài, Thành phố Hà Nội, Việt Nam', ma_so_thue: '0101010101' } })); } finally { PDF.prototype.text = goc; }
    const o2 = (c) => ve2.find((v) => v[0].startsWith(c)); k('T4c tên + địa chỉ rất dài: dòng Mã số thuế vẫn nằm trên tên sổ, không đè', o2('Mã số thuế')[1] + o2('Mã số thuế')[2] * 1.2 <= o2('SỔ DOANH THU')[1], J([o2('Mã số thuế'), o2('SỔ DOANH THU')]));
    const viTri = (c) => ve.find((v) => v[0] === c)?.[1]; k('T5 chỗ ký nằm dưới dòng tổng, trên chân tờ', viTri('Tổng cộng') < viTri('CÁ NHÂN KINH DOANH') && viTri('CÁ NHÂN KINH DOANH') < viTri('BẢN TẠM, CHƯA CHỐT SỔ · Trang 1/1'));
    const tai = async (u, tk = tkChu) => { im(); try { const r = await fetch(`http://127.0.0.1:${sv.address().port}/thue${u}`, { headers: { Authorization: 'Bearer ' + tk } }); return { ma: r.status, kieu: r.headers.get('content-type'), ten: r.headers.get('content-disposition'), b: Buffer.from(await r.arrayBuffer()) }; } finally { noi(); } };
    const f1 = await tai('/so/pdf?thang=2026-11'), f2 = await tai('/so/excel?thang=2026-11'), f3 = await tai('/so/pdf?thang=2026-11', tkNv), f4 = await tai('/so/excel?thang=2031-01');
    bang('T6 tải PDF / Excel đúng loại, đúng tên; nhân viên không tải được; tháng sai bị từ chối', [f1.ma, f1.kieu, f1.ten, f1.b.slice(0, 4).toString(), f2.ma, f2.ten, f3.ma, f4.ma], [200, 'application/pdf', 'attachment; filename="SoDoanhThu_HoMotThu_2026-11.pdf"', '%PDF', 200, 'attachment; filename="SoDoanhThu_HoMotThu_2026-11.xlsx"', 403, 400]);
    const o = XLSX.utils.sheet_to_json(XLSX.read(f2.b).Sheets['S1a-HKD'], { header: 1, defval: '' }), tu = o.findIndex((r) => r[0] === 'Ngày tháng') + 1, den = o.findIndex((r) => r[1] === 'Tổng cộng');
    bang('T7 mở lại Excel: Σ các dòng = tổng = tổng của sổ, là số chứ không phải chữ', [cong(o.slice(tu, den).map((r) => r[2])), o[den][2], den - tu], [s1.tong, s1.tong, 2]);
    const n27 = (await goi('GET', '/?nam=2027')).b, n26 = (await goi('GET', '/?nam=2026')).b;
    bang('T8 hạn nộp + nhắc năm trước chưa nộp: 2027 vừa qua chưa nộp thì xem năm nay vẫn thấy nhắc, xem chính 2027 thì không', [n26.han_nop, n26.den, n27.con_no, n26.con_no?.nam], ['2027-02-01', '2026-12-31', null, 2027]);
  });

  muc('[D] gửi sổ vào Google Drive bằng khoá sao lưu');
  await chay('D', async () => {
    const K = require(path.join(MAY_CHU, 'utils', 'khoaSaoLuuPos.js')), khoa = await K.taoKhoa('chu');
    const lay = (u, k_ = khoa) => goi('GET', u, null, k_);
    const mongDoi = (await db.query('SELECT id, ho_id, thang, ma FROM pos_thue_so ORDER BY id')).map((x) => [Number(x.id), Number(x.ho_id), x.thang, x.ma]);
    const s1 = await lay('/tu-dong?sau=' + (mongDoi.at(-8)[0])), cuoi = s1.b.so?.at(-1)?.id, s2 = await lay('/tu-dong?sau=' + cuoi), s3 = await lay('/tu-dong?sau=' + mongDoi.at(-1)[0]);
    bang('D1 còn 7 sổ: lần đầu 6 sổ + báo còn nữa, lần sau 1 sổ, hết thì rỗng — không sót, không trùng', [[...(s1.b.so || []), ...(s2.b.so || [])].map((x) => [x.id, x.ho_id, x.thang, x.ma]), s1.b.con_nua, s2.b.con_nua, s3.b.so], [mongDoi.slice(-7), true, false, []]);
    const ca = [...(s1.b.so || []), ...(s2.b.so || [])];
    k('D2 mỗi sổ một tệp PDF của đúng hộ, tên tệp không trùng nhau, có cả hai hộ', ca.length === 7 && ca.every((x) => Buffer.from(x.pdf, 'base64').slice(0, 5).toString() === '%PDF-' && x.ten_tep === `SoDoanhThu_${x.ho_id === 2 ? 'HoHaiThu' : 'HoMotThu'}_${x.thang}.pdf`) && new Set(ca.map((x) => x.ten_tep)).size === 7 && new Set(ca.map((x) => x.ho_id)).size === 2, J(ca.map((x) => x.ten_tep)));
    const sai = await lay('/tu-dong', 'posk_sai'), ve = await lay('/tu-dong', tkChu), chu = await lay('/tu-dong?sau=1%20OR%201=1');
    bang('D3 khoá sai, vé đăng nhập của quầy: 401; tham số lạ: 400', [sai.ma, ve.ma, chu.ma], [401, 401, 400]);
    bang('D4 gọi quá 6 lần một giờ: 429', (await lay('/tu-dong')).ma, 429); k('D5 lượt gọi sổ thuế không ăn vào lượt của sao lưu đêm', !K.chanLuot('127.0.0.1') && !K.chanLuot('::ffff:127.0.0.1'));
  });

  muc('[L] ai chốt sổ: nhịp máy chủ và từng cửa');
  await chay('L', async () => {
    const dem = async () => Number((await db.queryOne('SELECT COUNT(*) AS n FROM pos_thue_so')).n), du = await dem();
    const xoaCuoi = async () => { const id = (await db.queryOne('SELECT id FROM pos_thue_so WHERE ho_id = 1 ORDER BY thang DESC LIMIT 1')).id; await db.run('DELETE FROM pos_thue_so_dc WHERE so_id = ?', [id]); await db.run('DELETE FROM pos_thue_so WHERE id = ?', [id]); };
    const cho = async () => { for (let i = 0; i < 100 && await dem() !== du; i++) await new Promise((ok) => { setTimeout(ok, 50); }); return await dem() === du; };
    await xoaCuoi(); const hong_ = { query: db.query, beginTransaction: async () => { const tx = await db.beginTransaction(); return { ...tx, run: (s, ...r) => (/pos_thue_so_dc/.test(s) ? Promise.reject(new Error('kho hỏng')) : tx.run(s, ...r)) }; } };
    const ne = await S.chotBu(hong_).then(() => 'xong', (e) => e.message); bang('L1 ghi dòng điều chỉnh hỏng giữa chừng: cả sổ không được ghi', [ne, await dem()], ['kho hỏng', du - 1]);
    const H = require(path.join(MAY_CHU, 'thue', 'hen.js')), g = global.setInterval; let nhip = null; im();
    try { global.setInterval = (f, ms) => { nhip = [f, ms]; return 1; }; H.batNhip(); } finally { global.setInterval = g; }
    const mo_ = await cho(); await xoaCuoi(); nhip?.[0](); const deu = await cho(); noi();
    bang('L2 máy vừa bật: chốt bù ngay; rồi mỗi 10 phút một nhịp cũng chốt', [mo_, nhip?.[1], deu], [true, 600000, true]);
    const kq = []; for (const [m, u, b, tk] of [['GET', '/?nam=2027', null, tkChu], ['GET', '/so?thang=2026-11', null, tkChu], ['POST', '/nop', { nam: 2027, tong: -1, pin: PIN }, tkChu], ['GET', '/tu-dong?sau=999999999', null, 'khoa']]) {
      await xoaCuoi(); if (tk === 'khoa') datGio(new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 19));   // sang giờ khác: hết trần lượt gọi của mục D
      await goi(m, u, b, tk === 'khoa' ? await require(path.join(MAY_CHU, 'utils', 'khoaSaoLuuPos.js')).taoKhoa('chu') : tk); kq.push(await dem() === du); await S.chotBu(db);
    }
    bang('L3 mở màn, mở sổ, đánh dấu nộp, gửi Drive: cửa nào cũng chốt bù trước', kq, [true, true, true, true]);
  });

  muc('[K] sao lưu → khôi phục');
  await chay('K', async () => {
    const XLSX = nm('xlsx'), KP = require(path.join(MAY_CHU, 'utils', 'khoiPhuc.js')), BANG = ['pos_thue_luat', 'pos_thue_nghe', 'pos_thue_so', 'pos_thue_so_dc', 'pos_thue_nop'];
    const chup = async () => J(await Promise.all(BANG.map((b) => db.query(`SELECT * FROM ${b} ORDER BY rowid`)))), truoc = await chup();
    im(); let wb; try { wb = XLSX.read(Buffer.from(await (await fetch(`http://127.0.0.1:${sv.address().port}/sl/export-all`, { headers: { Authorization: 'Bearer ' + tkChu } })).arrayBuffer())); } finally { noi(); }
    const ds = ['Thuế - luật theo năm', 'Thuế - loại hình', 'Thuế - sổ đã chốt', 'Thuế - điều chỉnh sau chốt', 'Thuế - số đã khai'].map((label, i) => ({ name: BANG[i], label }));
    for (const b of BANG) await db.run(`DELETE FROM ${b}`);
    const kh = await KP.lapKeHoach({ ...wb, SheetNames: wb.SheetNames.filter((s) => ds.some((d) => KP.tenTrang(d) === s)) }, ds);
    await KP.thucHien(kh);
    k('K1 xoá sạch năm bảng thuế rồi khôi phục từ tệp sao lưu: y nguyên từng ký tự', kh.length === 5 && await chup() === truoc && JSON.parse(truoc).every((x) => x.length), J(kh.map((m) => [m.table, m.status, m.fileRows])));
    const src = fs.readFileSync(path.join(MAY_CHU, 'routes', 'backup.js'), 'utf8'), i = src.indexOf('const BANG_KHONG_KHOI_PHUC');
    k('K2 tệp cũ không đè được vào máy đang bán', BANG.every((b) => src.slice(i, src.indexOf('];', i)).includes(`'${b}'`)));
  });
  console.log(`\nTHUE-MAU-1 (sổ): ${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
