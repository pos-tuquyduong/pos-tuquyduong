#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ THUE-MAU-1 (phép tính) — doanh thu tính thuế theo ngày × tại chỗ / trên sàn × món; gói tính khi khách lấy; loại hình theo món.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:   node cong_cu/thu_THUEMAU1.js [--hat <số>]
 *  Kho TẠM, giờ giả 26.12.2026. Hai lớp: (1) số TÍNH TAY; (2) nhiều đơn ngẫu nhiên, từng ngày so với Báo cáo (doanhThuKy) − tiền bán gói + lượt gói cộng tay
 *  lúc gieo — trọng tài không gọi hàm nào của server/thue/.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..'), MAY_CHU = path.join(GOC, 'server');
const iHat = process.argv.indexOf('--hat'), HAT = iHat > 0 ? Number(process.argv[iHat + 1]) : crypto.randomInt(1, 2 ** 31);
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_thuemau1_')), FILE_KHO = path.join(THU_MUC, 'kho.db');
process.on('exit', () => { try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ } });
const fKho = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[fKho] = { id: fKho, filename: fKho, loaded: true, exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO } };
process.env.JWT_SECRET = 'thu_' + crypto.randomBytes(12).toString('hex');
process.env.KH_JWT_SECRET = 'thu_kh_' + crypto.randomBytes(12).toString('hex');

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them !== '' ? '  — ' + String(them).slice(0, 700) : ''}`); } };
const muc = (t) => console.log('\n' + t);
const J = (x) => JSON.stringify(x), bang = (ten, a, b) => k(ten, J(a) === J(b), `${J(a)} ≠ ${J(b)}`);
const thuTai = (f) => { try { return require(path.join(MAY_CHU, f)); } catch { return {}; } };   // bản gốc chưa có tệp → ca đỏ, bài không sập
const chay = async (ten, fn) => { try { await fn(); } catch (e) { k(`${ten}: bài chạy hết mục`, false, e.stack?.split('\n').slice(0, 2).join(' ')); } };
const DateGoc = Date, lech = DateGoc.parse('2026-12-26T15:00:00+07:00') - DateGoc.now();
global.Date = class extends DateGoc { constructor(...a) { super(...(a.length ? a : [DateGoc.now() + lech])); } static now() { return DateGoc.now() + lech; } };
let hat = HAT;
const R = (n) => { hat = (hat + 0x6D2B79F5) | 0; let t = Math.imul(hat ^ (hat >>> 15), 1 | hat); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * n); };

async function main() {
  const T = thuTai('thue/tinh.js'), L = thuTai('thue/duLieu.js');
  muc('[A] phép chia, loại hình');
  await chay('A', async () => {
    bang('A1 chia giữ đúng tổng, phần lẻ không mất: 100 cho 1:1:1', T.chiaNguyen(100, [1, 1, 1]), [33, 33, 34]);
    bang('A2 khoản hoàn (âm) chia như số dương', T.chiaNguyen(-8000, [56000, 14000, 10000]), [-5600, -1400, -1000]);
    bang('A3 không có gì để chia theo → null', T.chiaNguyen(5, [0, 0]), null);
    const cd = { quan: 'n4', nhom: { mang_ve: 'n1' }, mon: { 7: 'n2' } };
    bang('A4 món đặt riêng thắng nhóm, nhóm thắng loại chính, còn lại theo loại chính', [T.ngheCuaMon(7, 'mang_ve', cd), T.ngheCuaMon(8, 'mang_ve', cd), T.ngheCuaMon(9, 'tra', cd)], ['n2', 'n1', 'n4']);
    bang('A5 phần chung (phí giao…) theo loại chính, dù có ai đặt "món 0"', T.ngheCuaMon(0, 'mang_ve', { quan: 'n2', mon: { 0: 'n1' }, nhom: { mang_ve: 'n1' } }), 'n2');
    bang('A6 chưa cài gì → nhóm (4); mã lạ → bỏ qua', [T.ngheCuaMon(9, 'tra'), T.ngheCuaMon(9, 'tra', { quan: 'xx', mon: { 9: 'yy' } })], ['n4', 'n4']);
    const kh = [{ san: 0, mon: 7, tien: 100 }, { san: 0, mon: 8, tien: 250 }, { san: 1, mon: 9, tien: 40 }, { san: 0, mon: 9, tien: 500 }, { san: 0, mon: 0, tien: 5 }, { san: 1, mon: 8, tien: 0 }], nh = new Map([[7, 'tra'], [8, 'mang_ve'], [9, 'tra']]);
    bang('A7 số gõ eTax: tại chỗ trước, tiền lớn trước, dòng 0 bỏ', T.bangEtax(kh, nh, cd), [{ san: 0, nghe: 'n4', tien: 505 }, { san: 0, nghe: 'n1', tien: 250 }, { san: 0, nghe: 'n2', tien: 100 }, { san: 1, nghe: 'n4', tien: 40 }]);
    bang('A8 đổi loại hình chỉ chia lại, tổng không đổi', T.bangEtax(kh, nh, { quan: 'n1' }).reduce((s, x) => s + x.tien, 0), 895);
    bang('A9 tỷ lệ bốn loại hình (GTGT / TNCN, phần vạn)', Object.fromEntries((T.LUAT_GOC?.nghe || []).map((x) => [x.ma, [x.gtgt, x.tncn]])), { n4: [300, 150], n1: [100, 50], n2: [500, 200], nk: [200, 100] });
    bang('A10 hạn nộp: 31/01 năm sau; cuối tuần thì dời sang thứ Hai', [2026, 2027, 2028, 2030].map((n) => T.hanNop(n)), ['2027-02-01', '2028-01-31', '2029-01-31', '2031-01-31']);
  });

  const im = [console.log, console.error, console.warn]; console.log = console.error = console.warn = () => {};
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase(); await require('./gia_lap/monThu').dungMonThu(db);
  [console.log, console.error, console.warn] = im;
  const { doanhThuKy } = require(path.join(MAY_CHU, 'utils', 'doanhThuNgay.js')), { xemTheoHo } = require(path.join(MAY_CHU, 'ho', 'loc.js'));
  const ghi = async (bg, o) => Number((await db.run(`INSERT INTO ${bg} (${Object.keys(o).join(', ')}) VALUES (${Object.keys(o).map(() => '?').join(', ')})`, Object.values(o))).lastInsertRowid);
  const mon = (await db.query('SELECT id FROM pos_products ORDER BY id LIMIT 4')).map((x) => Number(x.id)), [A, B, C] = mon;
  const G9 = await ghi('pos_packages', { code: 'THG9', name: 'Gói 9', price: 90000, unit: 'ly', total_qty: 9, is_active: 1 }), G7 = await ghi('pos_packages', { code: 'THG7', name: 'Gói 7', price: 100000, unit: 'ly', total_qty: 7, is_active: 1 });
  const kenh = Number((await db.queryOne('SELECT id FROM pos_kenh ORDER BY id LIMIT 1')).id);
  let n = 0;
  const don = async (luc, dong, cot = {}) => {
    const tien = dong.reduce((s, d) => s + d[1] * d[2], 0), total = tien - (cot.discount || 0) + (cot.shipping_fee || 0);
    const id = await ghi('pos_orders', { code: `TH${++n}`, customer_name: 'Khách Giả', subtotal: tien, discount: 0, shipping_fee: 0, total, payment_method: 'cash', cash_amount: total, transfer_amount: 0, balance_amount: 0, status: 'completed', payment_status: 'paid', created_by: 'chu', ...cot, created_at: luc });
    for (const [p, sl, gia] of dong) await ghi('pos_order_items', { order_id: id, product_id: p, product_code: `M${p}`, product_name: `Món ${p}`, quantity: sl, unit_price: gia, total_price: sl * gia });
    return id;
  };
  const lenSan = (id, gia) => ghi('pos_don_kenh', { order_id: id, kenh_id: kenh, ma_san: `S${id}`, ma_san_chuan: `S${id}`, tong_gia_kenh: gia, giam_quan: 0, phi_pn: 250, thue_pn: 45, phi: 0, thue: 0, du_kien_ve: gia, luc: '2026-12-01T08:00:00' });
  const hoan = (id, tien, luc) => ghi('pos_hoan_tien', { order_id: id, yeu_cau_id: 9000 + (++n), ma_don: `X${id}`, ngay_ban: luc.slice(0, 10), khach_sdt: '0900000000', so_tien: tien, cach: 'tien_mat', nguoi: 'chu', luc });
  const goiKhach = (id, g, tong, daLay, luc, them = {}) => ghi('pos_customer_packages', { customer_phone: '0900000000', package_id: g, order_id: id, total_qty: tong, delivered_qty: daLay, status: 'active', created_at: luc, updated_at: luc, ...them });
  const doc = async (tu, den = tu) => { const { ho, doc: d } = await xemTheoHo(db); return L.khoanThue(db, d, ho && ho.id, { tu, den }); };
  const gon = (ds) => ds.map((x) => [x.ngay.slice(8), x.san, x.mon === 0 ? 'chung' : 'ABCD'[mon.indexOf(x.mon)], x.loai, x.tien]);
  const D = (ng, th = '10') => `2026-${th}-${String(ng).padStart(2, '0')}`;

  muc('[B] số TÍNH TAY');
  await chay('B', async () => {
    // A 60.000 + B 15.000, giảm 5.000, ship 10.000 → khách trả 80.000: A 56.000, B 14.000, phí giao 10.000
    const o1 = await don(`${D(1)}T09:00:00`, [[A, 2, 30000], [B, 1, 15000]], { discount: 5000, shipping_fee: 10000 });
    bang('B1 giảm giá chia vào từng món, phí giao vào phần chung', gon(await doc(D(1))), [['01', 0, 'chung', 'ban', 10000], ['01', 0, 'A', 'ban', 56000], ['01', 0, 'B', 'ban', 14000]]);
    await hoan(o1, 8000, `${D(2)}T10:00:00`);
    bang('B2 hoàn 8.000 hôm sau: trừ ở NGÀY HOÀN, đúng các món của đơn; ngày bán không đổi', [gon(await doc(D(2))), (await doc(D(1))).reduce((s, x) => s + x.tien, 0)], [[['02', 0, 'chung', 'hoan', -1000], ['02', 0, 'A', 'hoan', -5600], ['02', 0, 'B', 'hoan', -1400]], 80000]);
    const o3 = await don(`${D(3)}T09:00:00`, [[A, 1, 50000]], { payment_method: 'san', cash_amount: 0, san_tra: 50000 }); await lenSan(o3, 50000);
    await don(`${D(3)}T09:30:00`, [[A, 1, 40000]], { cash_amount: 0, balance_amount: 40000 });
    bang('B3 đơn sàn đứng riêng; trả bằng số dư (cả thưởng nạp, quà) vẫn là doanh thu', gon(await doc(D(3))), [['03', 0, 'A', 'ban', 40000], ['03', 1, 'A', 'ban', 50000]]);
    await hoan(o3, 5000, `${D(14)}T10:00:00`);
    bang('B3b hoàn đơn sàn: trừ vào phần TRÊN SÀN, không trừ tại chỗ', gon(await doc(D(14))), [['14', 1, 'A', 'hoan', -5000]]);
    // gói 90.000 / 9 lượt + một ly B 20.000, lấy luôn 1 lượt A
    const o4 = await don(`${D(4)}T09:00:00`, [[-G9, 1, 90000], [B, 1, 20000], [A, 1, 0]]), g4 = await goiKhach(o4, G9, 9, 3, `${D(4)}T09:00:00`);
    await db.run('UPDATE pos_orders SET customer_package_id = ? WHERE id = ?', [g4, o4]);
    bang('B4 bán gói 90.000 kèm ly 20.000, lấy luôn 1 lượt: ngày bán tính 20.000 + 10.000, KHÔNG tính 90.000', gon(await doc(D(4))), [['04', 0, 'A', 'goi', 10000], ['04', 0, 'B', 'ban', 20000]]);
    await don(`${D(5)}T09:00:00`, [[A, 1, 0], [C, 1, 0], [B, 1, 7000]], { customer_package_id: g4 });
    bang('B5 hôm sau lấy 2 lượt khác món + mua thêm 7.000: mỗi món một dòng', gon(await doc(D(5))), [['05', 0, 'A', 'goi', 10000], ['05', 0, 'B', 'ban', 7000], ['05', 0, 'C', 'goi', 10000]]);
    await db.run("UPDATE pos_customer_packages SET status = 'cancelled', updated_at = ? WHERE id = ?", [`${D(6)}T10:00:00`, g4]);
    bang('B6 kết thúc gói KHÔNG hoàn: 6 lượt còn lại 60.000 là doanh thu ngày kết thúc', gon(await doc(D(6))), [['06', 0, 'chung', 'goi', 60000]]);
    await ghi('pos_balance_transactions', { customer_phone: '0900000000', customer_name: 'K', type: 'refund', amount: 60000, thuong: 0, qua: 0, order_id: o4, created_at: `${D(6)}T10:00:00` });
    bang('B7 kết thúc CÓ hoàn: phần hoàn không phải doanh thu', gon(await doc(D(6))), []);
    // gói 100.000 / 7 lượt: huỷ đơn mua sau khi lấy 1 lượt cùng đơn + 2 lượt sau → quán giữ tiền 3 lượt = trần(100.000 × 3 / 7) = 42.858
    const o8 = await don(`${D(8)}T09:00:00`, [[-G7, 1, 100000], [A, 1, 0]]), g8 = await goiKhach(o8, G7, 7, 3, `${D(8)}T09:00:00`);
    await db.run('UPDATE pos_orders SET customer_package_id = ? WHERE id = ?', [g8, o8]);
    await don(`${D(9)}T09:00:00`, [[A, 2, 0]], { customer_package_id: g8 });
    const chiTiet = gon(await doc(D(8), D(10))), truoc = (await doc(D(8), D(9))).reduce((s, x) => s + x.tien, 0);
    await db.run("UPDATE pos_orders SET status = 'cancelled', huy_ly_do_ma = 'khach_doi_y', cancelled_at = ? WHERE id = ?", [`${D(10)}T10:00:00`, o8]);
    await db.run("UPDATE pos_customer_packages SET status = 'cancelled', updated_at = ? WHERE id = ?", [`${D(10)}T10:00:00`, g8]);
    const sau = await doc(D(8), D(10));
    bang('B8 huỷ đơn mua gói sau khi khách lấy 3 lượt: vẫn tính đúng 42.858 quán giữ, không tính phần đã hoàn', [truoc, sau.reduce((s, x) => s + x.tien, 0)], [42858, 42858]);
    bang('B8a …và vẫn ở NGÀY LẤY, đúng món: lượt lấy ngay trong đơn mua không nhảy sang ngày huỷ', gon(sau), chiTiet);
    const [bc] = [(await doanhThuKy(db.query, { tu: D(8), den: D(10), dang: '%Y-%m-%d' })).totals.total_doanh_thu_thuan]; bang('B8b (Báo cáo doanh thu không có số này — chỗ duy nhất hai bên khác ngoài gói)', Number(bc), 0);
    await db.run("UPDATE pos_orders SET huy_ly_do_ma = 'don_thu' WHERE id = ?", [o8]);
    bang('B9 đơn mua gói đánh dấu THỬ → không tính đồng nào', gon(await doc(D(8), D(10))), []);
    await don(`${D(11)}T09:00:00`, [[-2000001, 1, 100000]]); await don(`${D(11)}T09:10:00`, [[-3000001, 1, 50000]]); await don(`${D(11)}T09:20:00`, [[A, 1, 30000]], { status: 'cancelled' });
    await don(`${D(11)}T09:30:00`, [[-1000001, 1, 200000]]);
    bang('B10 nạp ví, gift card, đơn huỷ: không tính; thẻ hạng: doanh thu, vào phần chung', gon(await doc(D(11))), [['11', 0, 'chung', 'ban', 200000]]);
    await don(`${D(12)}T09:00:00`, [[A, 1, 33300]], { lam_tron: -300 });
    bang('B11 đơn làm tròn: tổng = tổng đơn như Báo cáo, đồng lẻ vào phần chung', gon(await doc(D(12))), [['12', 0, 'chung', 'ban', 300], ['12', 0, 'A', 'ban', 33000]]);
  });

  muc(`[C] 420 đơn ngẫu nhiên, từng ngày so với Báo cáo − bán gói + lượt gói cộng tay (hạt ${HAT})`);   // giờ đơn tăng dần: lượt lấy của một gói cộng tay đúng thứ tự máy chủ đọc (đồng lẻ rơi vào lượt nào)
  await chay('C', async () => {
    await db.run("INSERT INTO pos_ho_kd (id, ten_ho_kd, ma_so_thue, dang_dung, tao_luc) VALUES (2, 'Hộ Hai Thử', '', 1, '2026-01-01T08:00:00')");
    const goi = [], chenh = {};   // chenh[hộ][ngày] = lượt gói − tiền bán gói
    const cong = (ho, ngay, t) => { (chenh[ho] ??= {})[ngay] = (chenh[ho][ngay] || 0) + t; };
    for (let i = 0; i < 420; i++) {
      const ng = 1 + Math.floor(i / 14), ngay = D(ng, '11'), phut = 420 + (i % 14) * 55 + R(50), luc = `${ngay}T${String(Math.floor(phut / 60)).padStart(2, '0')}:${String(phut % 60).padStart(2, '0')}:00`, ho = 1 + R(2), kieu = R(10);
      if (kieu === 0) {
        const [g, gia, tong] = R(2) ? [G9, 90000, 9] : [G7, 100000, 7], o = await don(luc, [[-g, 1, gia], [mon[R(4)], 1, 1000 * (10 + R(30))]], { ho_id: ho });
        goi.push({ id: await goiKhach(o, g, tong, 0, luc), gia, tong, da: 0 }); cong(ho, ngay, -gia);
      } else if (kieu <= 2 && goi.length) {
        const g = goi[R(goi.length)], sl = Math.min(1 + R(2), g.tong - g.da); if (!sl) continue;
        await don(luc, sl === 2 && R(2) ? [[mon[0], 1, 0], [mon[1], 1, 0]] : [[mon[R(4)], sl, 0]], { ho_id: ho, customer_package_id: g.id });
        const m = (x) => Math.ceil((g.gia * x) / g.tong); cong(ho, ngay, m(g.da + sl) - m(g.da)); g.da += sl;
        await db.run('UPDATE pos_customer_packages SET delivered_qty = ? WHERE id = ?', [g.da, g.id]);
      } else {
        const dong = Array.from({ length: 1 + R(3) }, () => [mon[R(4)], 1 + R(3), 1000 * (10 + R(40)) + (R(4) ? 0 : 300)]), tien = dong.reduce((s, d) => s + d[1] * d[2], 0);
        const o = await don(luc, dong, { ho_id: ho, discount: R(3) ? 0 : 1000 * R(9) + 1, shipping_fee: R(4) ? 0 : 15000, status: R(12) ? 'completed' : 'cancelled' });
        if (kieu === 3) await lenSan(o, tien);
        if (R(9) === 0) await hoan(o, 1 + R(9000), `${D(Math.min(30, ng + R(4)), '11')}T21:00:00`);
      }
    }
    for (const ho of [1, 2]) {
      await db.run("INSERT INTO pos_settings (key, value) VALUES ('ho_mac_dinh', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value", [String(ho)]);
      const { doc: d } = await xemTheoHo(db), bc = (await doanhThuKy(d, { tu: D(1, '11'), den: D(30, '11'), dang: '%Y-%m-%d' })).sales, kh = await doc(D(1, '11'), D(30, '11')), sai = [];
      for (let ng = 1; ng <= 30; ng++) {
        const ngay = D(ng, '11'), mong = Number(bc.find((x) => x.period === ngay)?.doanh_thu_thuan || 0) + (chenh[ho]?.[ngay] || 0), co = kh.filter((x) => x.ngay === ngay).reduce((s, x) => s + x.tien, 0);
        if (mong !== co) sai.push(`${ngay}: mong ${mong}, có ${co}`);
      }
      k(`C${ho} hộ ${ho}: 30 ngày khớp từng đồng, có đủ bán, hoàn, gói, sàn`, !sai.length && ['ban', 'hoan', 'goi'].every((l) => kh.some((x) => x.loai === l)) && kh.some((x) => x.san === 1) && kh.every((x) => Number.isInteger(x.tien)), sai.slice(0, 4).join(' · '));
      const g = (ds) => { const m = new Map(); for (const x of ds) { const h = `${x.ngay}|${x.san}|${x.mon}|${x.loai}`; m.set(h, (m.get(h) || 0) + x.tien); } return J([...m]); };
      k(`C${ho}b đọc hai nửa tháng rồi ghép = đọc cả tháng (gói chia không phụ thuộc khoảng đọc)`, g([...await doc(D(1, '11'), D(15, '11')), ...await doc(D(16, '11'), D(30, '11'))]) === g(kh));
      if (ho === 2) { const nhom = await L.nhomCuaMon(db), t = (cd) => T.bangEtax(kh, nhom, cd).reduce((s, x) => s + x.tien, 0), ca = kh.reduce((s, x) => s + x.tien, 0); bang('C3 số gõ eTax cộng lại = doanh thu tính thuế, dù chọn loại hình nào', [t({}), t({ quan: 'n1', mon: { [A]: 'n4' } })], [ca, ca]); }
    }
  });
  console.log(`\nTHUE-MAU-1: ${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
