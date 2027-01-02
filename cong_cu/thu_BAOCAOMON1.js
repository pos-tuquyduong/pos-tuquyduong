#!/usr/bin/env node
/**
 * THỬ BAOCAO-MON-1 — Báo cáo › Món & người bán. BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có cửa /reports/mon).   Chạy ở GỐC kho POS:   node cong_cu/thu_BAOCAOMON1.js
 * Kho TẠM + database.js thật (chỉ thay ketNoiKho), route thật, gieo đơn thẳng vào kho; số mong đợi viết TAY. [A] số một kỳ · [B] so kỳ trước · [C] khớp tab Hàng ngày, báo cáo Sản phẩm ·
 * [D] quyền, hai hộ · [E] gợi ý · [F] câu chữ + vẽ màn thật (react-dom/server).
 */
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');
const { pathToFileURL } = require('url');
const GOC = path.join(__dirname, '..'), SRC = path.join(GOC, 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_baocaomon1_')), FILE_KHO = path.join(THU_MUC, 'kho.db');
process.on('exit', () => { try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ } });
const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO } };
process.env.JWT_SECRET = 'thu_bcm1_' + crypto.randomBytes(12).toString('hex');
const ra = (s) => process.stdout.write(s + '\n');
console.log = console.error = console.warn = console.info = () => {};
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { let d = false; try { d = typeof dung === 'function' ? !!dung() : !!dung; } catch (e) { them = e.message; } if (d) { dat++; ra(`  ✓ ${ten}`); } else { hong++; ra(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 600) : ''}`); } };
const J = (x) => String(JSON.stringify(x));
const nap = async (p) => { try { return await import(pathToFileURL(path.join(SRC, p)).href); } catch (e) { return { loiNap: e.message }; } };
const N1 = '2026-11-03', N2 = '2026-11-04';   // kỳ thử hai ngày; kỳ trước 01–02/11

async function main() {
  const express = require(path.join(GOC, 'node_modules', 'express')), jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(GOC, 'server', 'database.js'));
  const { getToday, getNow, addDaysToDateString: cn } = require(path.join(GOC, 'server', 'utils', 'helpers.js'));
  await db.initDatabase();
  let T = {}; try { T = require(path.join(GOC, 'server', 'bao_cao', 'tinh.js')); } catch { /* code gốc */ }
  const app = express(); app.use('/api/pos/reports', require(path.join(GOC, 'server', 'routes', 'reports.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, '127.0.0.1', () => ok(s)); });
  const chu = Number((await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1")).id);
  const nguoi = async (role) => Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", [`u_${role}`, `Người ${role}`, role])).lastInsertRowid);
  const ql = await nguoi('manager'), nv = await nguoi('staff');
  const ve = (id) => jwt.sign({ userId: id, pv: 0 }, process.env.JWT_SECRET, { expiresIn: '1h' });
  const goi = async (duong, id = chu) => { const r = await fetch(`http://127.0.0.1:${sv.address().port}/api/pos/reports${duong}`, { headers: id ? { Authorization: 'Bearer ' + ve(id) } : {} }); let j = null; try { j = await r.json(); } catch { /* 404 html */ } return { status: r.status, j: j || {} }; };

  const mon = {};
  for (const [ma, ten, them] of [['TRA', 'Trà', {}], ['TAU', 'Tàu hũ', {}], ['EP', 'Nước ép', {}], ['CUC', 'Trà cúc', {}], ['CU', 'Món ngừng bán', { is_active: 0 }], ['SEN', 'Hạt sen', { la_topping: 1 }]])
    mon[ma] = Number((await db.run('INSERT INTO pos_products (code, name, category, price, is_active, la_topping) VALUES (?, ?, ?, 30000, ?, ?)', [ma, ten, 'tra', them.is_active ?? 1, them.la_topping ?? 0])).lastInsertRowid);
  await db.run("DELETE FROM pos_products WHERE code NOT IN ('TRA', 'TAU', 'EP', 'CUC', 'CU', 'SEN')");
  let so = 0;
  /** dong: [mã món, số lượng, thành tiền, { topping: [[mã, sl, tiền]], combo }] */
  const don = async (luc, dong, o = {}) => {
    const tong = o.tong ?? dong.reduce((t, [, , tien, x]) => t + tien + (x?.topping || []).reduce((a, p) => a + p[2], 0), 0);
    const id = Number((await db.run(`INSERT INTO pos_orders (code, subtotal, discount, total, shipping_fee, payment_method, cash_amount, status, payment_status, customer_package_id, created_by, created_at, huy_ly_do_ma, ho_id)
      VALUES (?, ?, ?, ?, ?, 'cash', ?, ?, 'paid', ?, ?, ?, ?, ?)`, [`BCM-${++so}`, tong, o.giam || 0, tong, o.ship || 0, tong, o.tt || 'completed', o.goi || null, o.nguoi || 'Hà', luc, o.thu ? 'don_thu' : null, o.ho || null])).lastInsertRowid);
    for (const [ma, sl, tien, x] of dong) {
      const r = await db.run('INSERT INTO pos_order_items (order_id, product_id, product_code, product_name, quantity, unit_price, total_price, combo_so) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [id, typeof ma === 'number' ? ma : mon[ma], String(ma), `Tên cũ ${ma}`, sl, tien / sl, tien, x?.combo || null]);
      for (const [t, n, p] of x?.topping || []) await db.run('INSERT INTO pos_order_items (order_id, product_id, product_code, product_name, quantity, unit_price, total_price, dong_cha_id, combo_so) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [id, mon[t], t, t, n, p / n, p, Number(r.lastInsertRowid), x?.combo || null]);
    }
    return id;
  };
  // ── kỳ thử 03–04/11 ──
  await don(`${N1}T07:59:59`, [['TRA', 1, 30000]]);                                                     // ngoài giờ (trước 8 giờ)
  await don(`${N1}T08:00:00`, [['TRA', 2, 60000, { topping: [['SEN', 2, 10000]] }]]);                    // sáng, có topping
  await don(`${N1}T10:59:59`, [['EP', 1, 40000]], { nguoi: 'Trang' });                                   // sáng, giây cuối
  await don(`${N1}T11:00:00`, [['TAU', 1, 35000]], { giam: 5000, tong: 30000 });                         // trưa, giây đầu; giảm giá chung 5.000
  await don(`${N1}T14:30:00`, [['TAU', 3, 105000], ['TRA', 1, 30000]], { ship: 20000, tong: 155000, nguoi: 'Trang' });   // chiều, có phí giao
  const oHoan = await don(`${N2}T17:00:00`, [['TRA', 1, 30000]], { nguoi: 'Trang' });                     // tối
  await don(`${N2}T21:59:59`, [['TAU', 1, 0]], { goi: 55, tong: 0 });                                    // tối, lấy từ gói 0đ
  await don(`${N2}T22:00:00`, [['TAU', 1, 35000]]);                                                     // ngoài giờ
  await don(`${N2}T09:00:00`, [['CUC', 9, 270000]], { tt: 'cancelled' });                                // huỷ: không tính
  await don(`${N2}T09:00:00`, [['CUC', 9, 270000]], { tt: 'cancelled', thu: true });                     // đơn thử
  await don(`${N2}T10:00:00`, [[-7, 1, 500000]]);                                                       // bán gói trả trước: có doanh thu, không phải ly
  await don(`${N2}T10:00:00`, [[-2000001, 1, 100000]]);                                                 // nạp tiền: không doanh thu
  await db.run(`INSERT INTO pos_hoan_tien (order_id, yeu_cau_id, ma_don, ngay_ban, khach_sdt, so_tien, cach, nguoi, luc) VALUES (?, 1, 'x', ?, '0900000001', 10000, 'tien_mat', 'admin', ?)`, [oHoan, N2, `${N2}T18:00:00`]);
  // ── kỳ trước 01–02/11 + sát ngoài ──
  await don('2026-10-31T23:59:59', [['EP', 50, 1000]]); await don('2026-11-01T00:00:00', [['TRA', 4, 120000]]); await don('2026-11-02T23:59:59', [['TAU', 2, 70000]]); await don('2026-11-05T00:00:00', [['EP', 50, 1000]]);
  // ── đơn App + đơn sàn ──
  const oApp = await don(`${N1}T15:00:00`, [['EP', 1, 40000]], { nguoi: 'App' });
  const ph = Number((await db.run("INSERT INTO pos_phien_thanh_toan (ma, so_tien, trang_thai, order_id, created_at) VALUES ('P1', 40000, 'da_thu', ?, ?)", [oApp, `${N1}T15:00:00`]).catch(async () => {
    const cot = await db.query("SELECT name, type, \"notnull\" AS nn, dflt_value AS d, pk FROM pragma_table_info('pos_phien_thanh_toan')"), b = cot.filter((c) => c.nn && c.d === null && !c.pk);
    const gt = { order_id: oApp, trang_thai: 'da_thu' }; for (const c of b) if (!(c.name in gt)) gt[c.name] = /INT|REAL/i.test(c.type) ? 1 : `v_${c.name}`;
    return db.run(`INSERT INTO pos_phien_thanh_toan (${Object.keys(gt)}) VALUES (${Object.keys(gt).map(() => '?')})`, Object.values(gt)); })).lastInsertRowid);
  { const cot = await db.query("SELECT name, type, \"notnull\" AS nn, dflt_value AS d, pk FROM pragma_table_info('pos_don_app')"), gt = { phien_id: ph };
    for (const c of cot.filter((x) => x.nn && x.d === null && !x.pk)) if (!(c.name in gt)) gt[c.name] = /INT|REAL/i.test(c.type) ? 1 : `v_${c.name}`;
    await db.run(`INSERT INTO pos_don_app (${Object.keys(gt)}) VALUES (${Object.keys(gt).map(() => '?')})`, Object.values(gt)); }
  const oSan = await don(`${N1}T15:10:00`, [['EP', 1, 40000]]), kenh = await db.queryOne('SELECT id FROM pos_kenh ORDER BY id LIMIT 1');
  await db.run('INSERT INTO pos_don_kenh (order_id, kenh_id, ma_san, ma_san_chuan, tong_gia_kenh, phi_pn, thue_pn, phi, thue, du_kien_ve, luc) VALUES (?, ?, ?, ?, 40000, 0, 0, 0, 0, 40000, ?)', [oSan, Number(kenh.id), 'S1', 'S1', `${N1}T15:10:00`]);

  ra('\n[A] Số một kỳ = số tính TAY');
  const r = await goi(`/mon?tu=${N1}&den=${N2}`), b = r.j, m = (t) => (b.mon || []).find((x) => x.ten === t) || {};
  k('A1 tổng 14 ly (topping, gói trả trước, nạp, đơn huỷ, đơn thử không đếm; ly lấy từ gói CÓ đếm)', r.status === 200 && b.ly === 14 && b.ly_goi === 1, J([r.status, b.ly, b.ly_goi, b.mon]));
  k('A2 khung: sáng 3 · trưa 1 · chiều 6 · tối 2 · ngoài giờ 2 — cộng lại đủ 14', J([...(b.khung || []).map((x) => x.ly), b.ngoai?.ly]) === J([3, 1, 6, 2, 2]), J([b.khung, b.ngoai]));
  k('A3 tiền từng khung: sáng 100.000 · trưa 35.000 · chiều 215.000 · tối 30.000', J((b.khung || []).map((x) => x.tien)) === J([100000, 35000, 215000, 30000]), J(b.khung));
  k('A4 xếp món: Tàu hũ 6 · Trà 5 · Nước ép 3; tên HIỆN NAY của món, không phải tên lúc bán', J((b.mon || []).map((x) => [x.ten, x.ly, x.tien])) === J([['Tàu hũ', 6, 175000], ['Trà', 5, 150000], ['Nước ép', 3, 120000]]), J(b.mon));
  k('A5 một món theo khung: Trà sáng 2, chiều 1, tối 1, ngoài giờ 1', J((m('Trà').khung || []).map((x) => x.ly)) === J([2, 0, 1, 1]) && m('Trà').ngoai?.ly === 1, J(m('Trà')));
  k('A6 bán ở đâu: Nước ép quầy 1 · App 1 · sàn 1', J(m('Nước ép').kenh) === J({ quay: 1, app: 1, san: 1 }), J(m('Nước ép').kenh));
  k('A7 chưa ai mua: chỉ món đang bán (không topping, không món ngừng bán)', J(b.chua_ban) === J(['Trà cúc']), J(b.chua_ban));
  k('A8 topping đếm riêng: Hạt sen 2 phần 10.000', J(b.topping) === J([{ ten: 'Hạt sen', phan: 2, tien: 10000 }]), J(b.topping));
  const rong = (await goi('/mon?tu=2026-01-01&den=2026-01-02')).j;
  k('A9 khoảng chưa bán gì → 0 ly, danh sách rỗng, không lỗi', rong.ly === 0 && J(rong.mon) === '[]' && rong.doanh_thu_thuan === 0, J(rong));

  ra('\n[B] So kỳ trước');
  k('B1 hai ngày → hai ngày liền trước (01–02/11), không lấn 31/10 và 05/11', b.ky_truoc?.tu === '2026-11-01' && b.ky_truoc.den === '2026-11-02' && b.ky_truoc.ly === 6 && m('Trà').ly_truoc === 4 && m('Tàu hũ').ly_truoc === 2 && m('Nước ép').ly_truoc === 0, J(b.ky_truoc));
  const kt = (...a) => T.kyTruoc?.(...a);
  k('B2 trọn một tháng → trọn tháng trước (tháng dài ngắn khác nhau)', J(kt('2026-12-01', '2026-12-31', '2027-01-02T10:00:00')) === J({ tu: '2026-11-01', den: '2026-11-30', tron_thang: true, so_ngay: 31, toi_gio: null }) && kt('2027-03-01', '2027-03-31', '2027-05-01T00:00:00')?.tu === '2027-02-01');
  k('B3 tháng chưa hết → đúng số ngày liền trước', (() => { const x = kt('2027-01-01', '2027-01-30', '2027-02-02T10:00:00'); return x?.tu === '2026-12-02' && x.den === '2026-12-31' && !x.tron_thang; })());
  k('B4 kỳ có hôm nay → chỉ so tới cùng giờ', kt('2027-01-02', '2027-01-02', '2027-01-02T10:30:00')?.toi_gio === '10:30:00' && kt('2027-01-01', '2027-01-01', '2027-01-02T10:30:00')?.toi_gio === null);
  const nay = getToday(), qua = cn(nay, -1), gioNay = getNow().slice(11);
  if (gioNay > '00:02:00' && gioNay < '23:55:00') {
    await don(`${qua}T00:00:30`, [['EP', 3, 3000]]); await don(`${qua}T23:59:00`, [['EP', 40, 4000]]); await don(`${nay}T00:00:10`, [['EP', 5, 5000]]);
    const h = (await goi(`/mon?tu=${nay}&den=${nay}`)).j;
    k('B5 hôm nay 5 ly so với hôm qua TỚI GIỜ NÀY 3 ly (không tính 40 ly bán tối qua)', h.ly === 5 && h.ky_truoc?.ly === 3, J([h.ly, h.ky_truoc]));
    const q2 = (await goi(`/mon?tu=${nay}&den=${cn(nay, 1)}`)).j;
    k('B5b "Đến" chọn quá hôm nay: vẫn so như hôm nay, không lấy trọn tối qua', q2.ky_truoc?.ly === 3 && q2.ky_truoc.tu === qua && q2.ky_truoc.den === qua, J(q2.ky_truoc));
  } else k('B5 (sát nửa đêm: không dựng được hai mốc giờ, chỉ kiểm phép thuần B4)', !!T.kyTruoc), k('B5b (như trên)', !!T.kyTruoc);

  ra('\n[C] Khớp các báo cáo đang có (K1)');
  const ngay = (await goi(`/daily?tu=${N1}&den=${N2}`)).j;
  k('C1 tiền tổng kết = Doanh thu thuần của tab Hàng ngày = số tay 960.000', b.doanh_thu_thuan === ngay.doanh_thu_thuan && b.doanh_thu_thuan === 960000, J([b.doanh_thu_thuan, ngay.doanh_thu_thuan]));
  const sp = (await goi(`/products?from=${N1}&to=${N2}`)).j;
  k('C2 số ly, tiền từng món = báo cáo Sản phẩm', J((b.mon || []).map((x) => [x.id, x.ly, x.tien]).sort()) === J((Array.isArray(sp) ? sp : []).filter((x) => Number(x.product_id) > 0 && Number(x.product_id) !== mon.SEN).map((x) => [Number(x.product_id), Number(x.total_quantity), Number(x.total_revenue)]).sort()), J(sp));
  const st = (await goi(`/staff?from=${N1}&to=${N2}`)).j, ten = (n) => (Array.isArray(st) ? st : []).find((x) => x.staff === n) || {};
  k('C3 /staff giữ nguyên số: Trang 3 đơn 225.000, hoàn 10.000, thuần 215.000', ten('Trang').order_count === 3 && ten('Trang').revenue === 225000 && ten('Trang').hoan_tra === 10000 && ten('Trang').doanh_thu_thuan === 215000 && J(Object.keys(ten('Trang'))) === J(['staff', 'order_count', 'revenue', 'cancelled_count', 'hoan_tra', 'doanh_thu_thuan']), J(st));
  const nb = Object.fromEntries((b.nguoi_ban || []).map((x) => [x.ten, [x.don, x.tien]]));
  k('C4 người bán cộng lại = doanh thu thuần; đơn huỷ / thử không tính', J(nb.Trang) === J([3, 215000]) && J(nb['Hà']) === J([7, 705000]) && (b.nguoi_ban || []).reduce((t, x) => t + x.tien, 0) === b.doanh_thu_thuan, J(b.nguoi_ban));

  ra('\n[D] Quyền, đầu vào, hai hộ');
  for (const q of ['?tu=2026-11-04&den=2026-11-03', '?tu=abc&den=abc', '?tu=2026-11-31&den=2026-12-01']) { const x = await goi(`/mon${q}`); k(`D1 ${q} → 400 DOI_SOAT_KY_SAI`, x.status === 400 && x.j.code === 'DOI_SOAT_KY_SAI', J([x.status, x.j])); }
  const dai = await goi('/mon?tu=2025-11-01&den=2026-11-02'), vua = await goi('/mon?tu=2025-11-02&den=2026-11-02');
  k('D2 367 ngày bị chặn, 366 ngày xem được', dai.status === 400 && dai.j.code === 'BAO_CAO_SAI' && vua.status === 200, J([dai.status, vua.status]));
  await db.run("DELETE FROM pos_permissions WHERE role IN ('manager', 'staff') AND permission = 'view_reports'");
  await db.run("INSERT INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'view_reports', 1), ('staff', 'view_reports', 0)");
  const q = await goi(`/mon?tu=${N1}&den=${N2}`, ql), s = await goi(`/mon?tu=${N1}&den=${N2}`, nv), kh = await goi(`/mon?tu=${N1}&den=${N2}`, null);
  k('D3 quản lý xem được món nhưng KHÔNG nhận người bán', q.status === 200 && q.j.ly === 14 && !('nguoi_ban' in q.j) && !J(q.j).includes('Trang'), J([q.status, Object.keys(q.j)]));
  k('D4 cửa cũ /staff: quản lý → 403 CHI_CHU_QUAN, chủ quán vẫn xem', (await goi('/staff', ql)).j.code === 'CHI_CHU_QUAN' && (await goi('/staff')).status === 200);
  k('D5 không có quyền báo cáo → 403; không đăng nhập → 401', s.status === 403 && kh.status === 401, J([s.status, kh.status]));
  { const cot = (await db.query("SELECT name, type, \"notnull\" AS nn, dflt_value AS d, pk FROM pragma_table_info('pos_ho_kd')")).filter((c) => c.nn && c.d === null && !c.pk), gt = {};
    for (const c of cot) gt[c.name] = /INT|REAL/i.test(c.type) ? 1 : `Hộ hai ${c.name}`;
    if (!(await db.queryOne('SELECT 1 AS co FROM pos_ho_kd WHERE id = 2'))) await db.run(`INSERT INTO pos_ho_kd (id${cot.map((c) => `, ${c.name}`).join('')}) VALUES (2${cot.map(() => ', ?').join('')})`, Object.values(gt));
    const stCu = (await goi(`/staff?from=${N1}&to=${N2}`)).j;
    const o2 = await don(`${N1}T09:00:00`, [['CUC', 20, 20000, { topping: [['SEN', 4, 4000]] }]], { ho: 2, nguoi: 'Người hộ hai' }); await don('2026-11-02T09:00:00', [['TRA', 30, 30000]], { ho: 2 });
    await db.run(`INSERT INTO pos_hoan_tien (order_id, yeu_cau_id, ma_don, ngay_ban, khach_sdt, so_tien, cach, nguoi, luc) VALUES (?, 2, 'y', ?, '0900000002', 7000, 'tien_mat', 'admin', ?)`, [o2, N1, `${N2}T18:30:00`]);
    const h = (await goi(`/mon?tu=${N1}&den=${N2}`)).j;
    k('D6 quán hai hộ: chỉ số của hộ đang bán, kèm tên hộ; 20 ly của hộ kia không lẫn vào', h.ho?.id === 1 && h.ly === 14 && !h.mon.some((x) => x.ten === 'Trà cúc'), J([h.ho, h.ly]));
    const { ho: _, ...khongHo } = h;
    k('D7 MỌI phần khác (kỳ trước, tiền, topping, người bán, chưa ai mua) y hệt lúc chưa có số của hộ kia', J(khongHo) === J(b), J(Object.keys(b).filter((x) => J(b[x]) !== J(h[x])).map((x) => [x, b[x], h[x]])));
    k('D8 cửa /staff cũng chỉ số của hộ đang bán', stCu.length > 0 && J((await goi(`/staff?from=${N1}&to=${N2}`)).j) === J(stCu)); }

  ra('\n[E] Gợi ý');
  k('E1 chưa đủ bốn tuần bán → không gợi ý', b.goi_y === null, J(b.goi_y));
  const mai = cn(nay, 1), ngayMau = (n) => cn(mai, -n);
  await db.run("INSERT OR REPLACE INTO kho_san_pham (pos_product_id, kieu) VALUES (?, 'lam_san')", [mon.TAU]).catch(async () => {
    const cot = (await db.query("SELECT name, type, \"notnull\" AS nn, dflt_value AS d, pk FROM pragma_table_info('kho_san_pham')")).filter((c) => c.nn && c.d === null), gt = { pos_product_id: mon.TAU, kieu: 'lam_san' };
    for (const c of cot) if (!(c.name in gt)) gt[c.name] = /INT|REAL/i.test(c.type) ? 1 : getNow();
    await db.run(`INSERT OR REPLACE INTO kho_san_pham (${Object.keys(gt)}) VALUES (${Object.keys(gt).map(() => '?')})`, Object.values(gt)); });
  await db.run('DELETE FROM pos_order_items WHERE order_id IN (SELECT id FROM pos_orders WHERE DATE(created_at) >= ?)', [cn(nay, -40)]); await db.run('DELETE FROM pos_orders WHERE DATE(created_at) >= ?', [cn(nay, -40)]);
  const coGoiY = [];
  for (let n = 1; n <= 28; n++) { await don(`${cn(nay, -n)}T15:00:00`, [['TRA', 2, 60000]]); await don(`${cn(nay, -n)}T16:00:00`, [['TRA', 1, 30000]]); if (n === 19 || n === 20) coGoiY.push((await goi(`/mon?tu=${N1}&den=${N2}`)).j.goi_y); }                 // ngày nào cũng có bán, buổi chiều
  for (const [n, sl] of [[7, 11], [14, 14], [21, 12], [28, 13]]) await don(`${ngayMau(n)}T14:10:00`, [['TAU', sl, sl * 1000]]);
  for (let n = 1; n <= 12; n++) await don(`${cn(nay, -n)}T09:00:00`, [['EP', 1, 1000], ['CUC', 1, 1000]]);   // 12 đơn mua chung
  k('E1b đúng ngưỡng: 19 ngày có bán → chưa gợi ý, 20 ngày → có', coGoiY[0] === null && coGoiY[1]?.mai === mai, J(coGoiY));
  const g = (await goi(`/mon?tu=${N1}&den=${N2}`)).j.goi_y || {};
  k('E2 mai chuẩn bị: Tàu hũ 14 phần (nhiều nhất trong bốn tuần), bán 11–14, trước khung chiều; Trà không phải món làm sẵn nên không nhắc', J(g.chuan_bi) === J([{ mon_id: mon.TAU, ten: 'Tàu hũ', phan: 14, it: 11, nhieu: 14, tong: 50, so_tuan: 4, khung: 2, truoc_gio: 14 }]) && g.mai === mai && g.thu === new Date(`${mai}T12:00:00Z`).getUTCDay(), J(g));
  k('E3 bán kèm: Nước ép với Trà cúc, 10 trên 10', g.ban_kem?.don === 12 && g.ban_kem.tren_10 === 10 && [g.ban_kem.ten_a, g.ban_kem.ten_b].sort().join() === 'Nước ép,Trà cúc', J(g.ban_kem));
  k('E4 buổi vắng: sáng so với chiều', g.buoi_vang?.khung === 0 && g.buoi_vang.dong === 2, J(g.buoi_vang));
  const them = async (ma, o = {}) => Number((await db.run('INSERT INTO pos_products (code, name, category, price, is_active, da_xoa) VALUES (?, ?, ?, 30000, ?, ?)', [ma, `Món ${ma}`, 'tra', o.ngung ? 0 : 1, o.xoa ? 1 : 0])).lastInsertRowid);
  for (const [ma, o] of [['C1', {}], ['C2', {}], ['G1', {}], ['G2', {}], ['N1', { ngung: 1 }], ['N2', {}], ['X1', {}], ['X2', { xoa: 1 }], ['H1', {}], ['H2', {}], ['L1', { ngung: 1 }], ['L2', { xoa: 1 }]]) mon[ma] = await them(ma, o);
  for (const ma of ['L1', 'L2']) { const c = await db.queryOne('SELECT * FROM kho_san_pham WHERE pos_product_id = ?', [mon.TAU]), dong = { ...c, pos_product_id: mon[ma] }; delete dong.id; await db.run(`INSERT INTO kho_san_pham (${Object.keys(dong)}) VALUES (${Object.keys(dong).map(() => '?')})`, Object.values(dong)); for (const n of [7, 14, 21, 28]) await don(`${ngayMau(n)}T15:20:00`, [[ma, 90, 9000]]); }
  for (let n = 1; n <= 14; n++) {   // 14 đơn mỗi cặp, nhiều hơn cặp thật (12): chỉ cần một phép lọc hỏng là cặp đó thắng
    const luc = `${cn(nay, -n)}T15:30:00`;
    await don(luc, [['C1', 1, 1000, { combo: 1 }], ['C2', 1, 1000, { combo: 1 }]]); await don(luc, [['G1', 1, 0], ['G2', 1, 0]], { goi: 55, tong: 0 });
    await don(luc, [['N1', 1, 1000], ['N2', 1, 1000]]); await don(luc, [['X1', 1, 1000], ['X2', 1, 1000]]); await don(luc, [['H1', 1, 1000], ['H2', 1, 1000]], { ho: 2 });
  }
  for (const n of [7, 14, 21, 28]) await don(`${ngayMau(n)}T08:10:00`, [['TAU', 30, 30000]], { ho: 2 });
  for (let n = 1; n <= 28; n++) { const luc = `${cn(nay, -n)}T09:30:00`; await don(luc, [['EP', 1, 1000], ['CUC', 1, 1000]], { ho: 2 }); for (const ma of ['EP', 'CUC', 'CUC']) await don(luc, [[ma, 1, 1000]], { ho: 2 }); }   // hộ kia bán CHÍNH cặp đó và bán lẻ từng món
  const g2 = (await goi(`/mon?tu=${N1}&den=${N2}`)).j.goi_y || {};
  k('E3b món trong combo, lượt lấy từ gói, món ngừng bán, món đã xoá, đơn của hộ kia: không thành gợi ý bán kèm', J(g2.ban_kem) === J(g.ban_kem) && !!g2.ban_kem, J(g2.ban_kem));
  k('E2b món làm sẵn đã ngừng bán / đã xoá và số của hộ kia không vào gợi ý chuẩn bị', J(g2.chuan_bi) === J(g.chuan_bi) && g2.chuan_bi?.length === 1, J(g2.chuan_bi));
  const gv = (await db.query("SELECT key, value FROM pos_settings WHERE key IN ('flash_enabled', 'flash_start', 'flash_end')"));
  const datGv = async (o) => { for (const [x, v] of Object.entries(o)) await db.run('UPDATE pos_settings SET value = ? WHERE key = ?', [v, x]); };
  await datGv({ flash_enabled: 'true', flash_start: '08:00', flash_end: '11:00' });
  k('E4b buổi vắng đang có Giờ vàng thật trong Cài đặt → không nhắc', gv.length === 3 && !!g2.buoi_vang && (await goi(`/mon?tu=${N1}&den=${N2}`)).j.goi_y?.buoi_vang === null);
  await datGv(Object.fromEntries(gv.map((x) => [x.key, x.value])));
  const bk = (cap, mot, tong) => T.banKem?.({ cap, donMon: new Map(mot), tongDon: tong });
  k('E5 bán kèm cần ≥ 10 đơn chung, ≥ 2 trên 10 khách, hơn hẳn mức tình cờ', bk([{ a: 1, b: 2, don: 9 }], [[1, 10], [2, 10]], 100) === null && bk([{ a: 1, b: 2, don: 10 }], [[1, 50], [2, 15]], 100)?.tren_10 === 2
    && bk([{ a: 1, b: 2, don: 10 }], [[1, 51], [2, 11]], 100) === null && bk([{ a: 1, b: 2, don: 50 }], [[1, 100], [2, 50]], 100) === null);
  const cb = (sl) => T.chuanBi?.({ mai: '2027-01-29', lamSan: new Set([1]), dong: sl.map((ly, i) => ({ ngay: cn('2027-01-29', -7 * (i + 1)), mon_id: 1, ten: 'X', gio: 9, ly })) });
  k('E6 chuẩn bị: bán ba trong bốn tuần mới nói; dưới 3 phần thì thôi; ngày khác thứ không tính', cb([5, 5, 0, 5])?.length === 1 && cb([5, 5, 0, 5])[0].it === 0 && cb([5, 5, 0, 0])?.length === 0 && cb([2, 2, 2, 2])?.length === 0
    && T.chuanBi({ mai: '2027-01-29', lamSan: new Set([1]), dong: [1, 2, 3, 4].map((i) => ({ ngay: cn('2027-01-29', -i), mon_id: 1, ten: 'X', gio: 9, ly: 9 })) }).length === 0);
  const cg = (gio) => T.chuanBi?.({ mai: '2027-01-29', lamSan: new Set([1]), dong: [1, 2, 3, 4].flatMap((i) => gio.map(([h, ly]) => ({ ngay: cn('2027-01-29', -7 * i), mon_id: 1, ten: 'X', gio: h, ly }))) })?.[0];
  k('E6b sáng đã bán thì không bảo "trước 14 giờ"; bán nhiều nhất ngoài khung thì không nói buổi nào', cg([[9, 6], [15, 7]])?.khung === 2 && cg([[9, 6], [15, 7]]).truoc_gio === null && cg([[15, 7], [18, 6]])?.truoc_gio === 14 && cg([[7, 2], [15, 10]])?.khung === 2 && cg([[7, 2], [15, 10]]).truoc_gio === null && cg([[7, 20], [18, 1]])?.khung === null && cg([[7, 20], [18, 1]]).truoc_gio === null, J([cg([[9, 6], [15, 7]]), cg([[7, 20], [18, 1]])]));
  const bv = (ly, gioVang = null) => T.buoiVang?.({ soNgay: 1, gioVang, dong: ly.map((n, i) => ({ gio: [8, 11, 14, 17][i], ly: n })) });
  k('E7 buổi vắng tính theo MỖI GIỜ: tối 20 ly / 5 giờ vắng hơn sáng 15 ly / 3 giờ', bv([15, 30, 30, 20])?.khung === 3 && bv([15, 30, 30, 20]).ly_gio === 4, J(bv([15, 30, 30, 20])));
  k('E8 không chênh nhiều / buổi quán chưa mở (0 ly) → không gợi ý', bv([30, 30, 30, 45]) === null && bv([0, 30, 30, 48]) === null && bv([0.2, 30, 30, 48]) === null && bv([0.33, 30, 30, 48])?.khung === 0, J([bv([30, 30, 30, 45]), bv([0, 30, 30, 48])]));
  k('E9 buổi vắng đã có Giờ vàng (kể cả khung qua nửa đêm) → không nhắc; Giờ vàng buổi khác thì vẫn nhắc', bv([30, 30, 30, 5], { tu: 1260, den: 1320 }) === null && bv([30, 30, 30, 5], { tu: 1380, den: 1080 }) === null && bv([30, 30, 30, 5], { tu: 840, den: 1020 })?.khung === 3);

  ra('\n[F] Câu chữ và màn');
  const C = await nap('pages/BaoCao/chuMon.js');
  k('F1 tên kỳ trước', C.tenKyTruoc?.({ so_ngay: 1, toi_gio: '10:00:00' }) === 'hôm qua tới giờ này' && C.tenKyTruoc({ so_ngay: 1 }) === 'hôm trước đó' && C.tenKyTruoc({ so_ngay: 7 }) === '7 ngày trước đó' && C.tenKyTruoc({ tron_thang: true, tu: '2026-11-01' }) === 'tháng 11');
  k('F1b tên kỳ đang xem: nút bấm sẵn, một ngày, một khoảng (ngày/tháng)', C.tenKy?.({ nut: '7days', tu: N1, den: N2 }) === '7 ngày qua' && C.tenKy({ nut: 'custom', tu: N1, den: N1 }) === 'Ngày 03/11' && C.tenKy({ nut: 'custom', tu: N1, den: N2 }) === 'Từ 03/11 đến 04/11', C.tenKy?.({ nut: 'custom', tu: N1, den: N2 }));
  k('F2 so sánh: tăng / giảm / bằng / gần bằng / kỳ trước chưa bán (không chia 0)', C.soSanh?.(112, 100, 'K') === 'Tăng 12% so với K' && C.soSanh(50, 100, 'K') === 'Giảm 50% so với K' && C.soSanh(5, 5, 'K') === 'Bằng K' && C.soSanh(1001, 1000, 'K') === 'Gần bằng K' && /chưa bán ly nào/.test(C.soSanh(5, 0, 'K')));
  k('F3 tiền gọn', C.tienGon?.(12345678) === '12,3 triệu' && C.tienGon(999999) === '999.999đ', C.tienGon?.(12345678));
  const KG = T.KHUNG_GIO || [], cau = C.cauGoiY?.({ mai: '2027-01-06', thu: 3, chuan_bi: [{ mon_id: 1, ten: 'Tàu hũ', phan: 14, it: 11, nhieu: 14, khung: 2, truoc_gio: 14 }, { mon_id: 2, ten: 'Bánh', phan: 9, it: 9, nhieu: 9, khung: 2, truoc_gio: null }, { mon_id: 3, ten: 'Chè', phan: 5, it: 0, nhieu: 5, khung: null, truoc_gio: null }], ban_kem: { ten_a: 'A', ten_b: 'B', tren_10: 3 }, buoi_vang: { khung: 1, dong: 2, ly_gio: 1.5, ly_gio_dong: 6 } }, KG) || [];
  k('F4 câu gợi ý nói rõ nên làm gì + dựa vào đâu', J(cau.map((x) => [x.chu, x.vi])) === J([['Mai thứ Tư, chuẩn bị 14 phần Tàu hũ trước 14 giờ.', 'Bốn thứ Tư gần đây bán 11 đến 14 phần một ngày, nhiều nhất buổi chiều.'], ['Mai thứ Tư, chuẩn bị 9 phần Bánh.', 'Bốn thứ Tư gần đây bán 9 phần một ngày, nhiều nhất buổi chiều.'], ['Mai thứ Tư, chuẩn bị 5 phần Chè.', 'Bốn thứ Tư gần đây bán 0 đến 5 phần một ngày.'],
    ['Mời thêm B khi khách mua A.', 'Bốn tuần qua, cứ 10 đơn có A thì 3 đơn mua thêm món này. Có thể làm combo.'], ['Buổi trưa vắng nhất, thử Giờ vàng 11 – 14 giờ.', 'Bốn tuần qua mỗi giờ bán 1,5 ly, buổi chiều bán 6 ly.']]), J(cau));
  k('F5 chưa ai mua: dài quá thì gom', C.cauChuaBan?.(['a', 'b', 'c', 'd']) === 'a, b, c, d' && C.cauChuaBan(['a', 'b', 'c', 'd', 'e']) === 'a, b, c và 2 món khác');
  let ve1 = () => '';
  try {
    const kq = require(path.join(GOC, 'client', 'node_modules', 'esbuild')).buildSync({ stdin: { contents: `import { ThanMon } from ${J(path.join(SRC, 'pages', 'BaoCao', 'MonNguoiBan.jsx'))}; import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react'; export const ve = (p) => renderToStaticMarkup(createElement(ThanMon, p));`, resolveDir: path.join(GOC, 'client'), loader: 'js' },
      bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')], define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, logLevel: 'silent', loader: { '.css': 'empty' } });
    const mo = { exports: {} }; new Function('module', 'exports', 'require', 'localStorage', 'window', kq.outputFiles[0].text)(mo, mo.exports, require, { getItem: () => null, setItem() {}, removeItem() {} }, { addEventListener() {} }); ve1 = (p) => mo.exports.ve(p).replace(/<!-- -->/g, '');
  } catch { /* code gốc */ }
  const h1 = b.mon ? ve1({ d: b, ky: { nut: '7days', tu: N1, den: N2 }, chonKy: 'CHON-NGAY' }) : '', h2 = q.j.mon ? ve1({ d: q.j, ky: { nut: '7days', tu: N1, den: N2 }, chonKy: '' }) : '', vt = (c) => h1.indexOf(c);
  k('F6 thứ tự màn: tổng kết → chọn ngày → khung giờ → món → người bán', vt('14 ly') > 0 && vt('14 ly') < vt('CHON-NGAY') && vt('CHON-NGAY') < vt('Khung giờ bán chạy') && vt('Khung giờ bán chạy') < vt('Món bán chạy') && vt('Món bán chạy') < vt('>Người bán<'), h1.slice(0, 300));
  k('F7 quản lý: màn không có phần Người bán; chưa đủ số: không có phần Gợi ý', h2.includes('Món bán chạy') && !h2.includes('>Người bán<') && !h1.includes('Gợi ý cho bạn'));
  k('F8 có dòng "Ngoài các giờ trên" khi bán ngoài khung; câu chạy nhất, đông nhất, chưa ai mua', h1.includes('Ngoài các giờ trên') && /Chạy nhất <b>Tàu hũ<\/b>/.test(h1) && /Đông nhất buổi <b>chiều<\/b>, 14 – 17 giờ/.test(h1) && /Chưa ai mua <b>Trà cúc<\/b>/.test(h1));
  const h3 = b.mon ? ve1({ d: { ...b, ho: { id: 1, ten: 'Hộ A' }, goi_y: { mai: '2027-01-06', thu: 3, chuan_bi: [{ mon_id: 1, ten: 'Tàu hũ', phan: 14, it: 11, nhieu: 14, khung: 2, truoc_gio: 14 }], ban_kem: null, buoi_vang: null } }, ky: { nut: '7days', tu: N1, den: N2 }, chonKy: '' }) : '';
  const h4 = b.mon ? ve1({ d: { ...b, ho: { id: 1, ten: 'Hộ A' }, goi_y: { mai: '2027-01-06', thu: 3, chuan_bi: [], ban_kem: { ten_a: 'A', ten_b: 'B', tren_10: 3 }, buoi_vang: null } }, ky: { nut: '7days', tu: N1, den: N2 }, chonKy: '' }) : '';
  k('F7b có gợi ý thì hiện; quán hai hộ ghi rõ chỉ tính hộ đang bán', h3.includes('Gợi ý cho bạn') && h3.includes('chuẩn bị 14 phần Tàu hũ') && h3.includes('chỉ tính hộ đang bán') && !h4.includes('chỉ tính hộ đang bán') && h4.includes('Mời thêm B'), h3.slice(0, 200));
  const hc = ve1({ d: null, ky: { nut: '7days', tu: N1, den: N2 }, chonKy: 'CHON-NGAY', cho: 'DANG-TAI' });
  k('F7c đang tải: vẫn có ô chọn ngày, chưa có số', hc === 'CHON-NGAYDANG-TAI', hc);
  const hr = rong.mon ? ve1({ d: rong, ky: { nut: 'custom', tu: '2026-01-01', den: '2026-01-02' }, chonKy: 'CHON-NGAY' }) : '';
  k('F9 khoảng chưa bán: nói rõ, vẫn chọn được ngày khác', hr.includes('Khoảng này chưa bán ly nào') && hr.includes('CHON-NGAY') && !/NaN|Infinity|undefined/.test(hr), hr.slice(0, 200));
  const rp = fs.readFileSync(path.join(SRC, 'pages', 'Reports.jsx'), 'utf8');
  k('F10 Báo cáo có tab, mở thẳng được bằng ?tab=mon', /activeTab === 'mon' && <MonNguoiBan \/>/.test(rp) && /\['mon', 'packages'/.test(rp) && /setActiveTab\('mon'\)}>Món & người bán</.test(rp));
  sv.close();
}
main().catch((e) => k('bài chạy được tới cuối', false, e.stack)).finally(() => { ra(`\nBAOCAO-MON-1: ${dat} đạt · ${hong} hỏng`); process.exit(hong ? 1 : 0); });
