#!/usr/bin/env node
/**
 * THỬ BAOCAO-KM-1 — tự sửa khung giờ báo cáo · khuyến mãi có hiệu quả không · ba cửa Linh Mai bản 5. BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ.   Chạy ở GỐC kho POS:   node cong_cu/thu_BAOCAOKM1.js
 * Kho TẠM + database.js thật (chỉ thay ketNoiKho), route thật, gieo đơn thẳng vào kho; số mong đợi viết TAY. [A] khung giờ · [B] phép thuần · [C] số hai bên · [D] Linh Mai · [E] câu chữ + vẽ màn.
 */
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');
const { pathToFileURL } = require('url');
const GOC = path.join(__dirname, '..'), SRC = path.join(GOC, 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_baocaokm1_')), FILE_KHO = path.join(THU_MUC, 'kho.db');
process.on('exit', () => { try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ } });
const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO } };
process.env.JWT_SECRET = 'thu_bkm1_' + crypto.randomBytes(12).toString('hex');
const ra = (s) => process.stdout.write(s + '\n');
console.log = console.error = console.warn = console.info = () => {};
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { let d = false; try { d = typeof dung === 'function' ? !!dung() : !!dung; } catch (e) { them = e.message; } if (d) { dat++; ra(`  ✓ ${ten}`); } else { hong++; ra(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 700) : ''}`); } };
const J = (x) => String(JSON.stringify(x));
const nap = async (p) => { try { return await import(pathToFileURL(path.join(SRC, p)).href); } catch (e) { return { loiNap: e.message }; } };
const thuNap = (...p) => { try { return require(path.join(GOC, 'server', ...p)); } catch { return {}; } };

async function main() {
  const express = require(path.join(GOC, 'node_modules', 'express')), jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(GOC, 'server', 'database.js'));
  const { getToday, addDaysToDateString: cn } = require(path.join(GOC, 'server', 'utils', 'helpers.js'));
  await db.initDatabase();
  const KG = thuNap('bao_cao', 'khungGio.js'), KM = thuNap('bao_cao', 'khuyenMai.js'), CM = thuNap('chimai', 'baoCaoBan.js').DOC || {};
  const app = express(); app.use(express.json()); app.use('/api/pos/reports', require(path.join(GOC, 'server', 'routes', 'reports.js'))); app.use('/api/pos/settings', require(path.join(GOC, 'server', 'routes', 'settings.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, '127.0.0.1', () => ok(s)); });
  const chu = Number((await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1")).id);
  const nguoi = async (role) => Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", [`u_${role}`, `Người ${role}`, role])).lastInsertRowid);
  const ql = await nguoi('manager'), nv = await nguoi('staff');
  await db.run("DELETE FROM pos_permissions WHERE role IN ('manager', 'staff') AND permission IN ('view_reports', 'manage_settings')");
  await db.run("INSERT INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'view_reports', 1), ('manager', 'manage_settings', 1), ('staff', 'view_reports', 0)");
  const goi = async (duong, id = chu, than = null) => { const r = await fetch(`http://127.0.0.1:${sv.address().port}/api/pos${duong}`, { method: than ? 'PUT' : 'GET', body: than ? JSON.stringify(than) : undefined,
    headers: { 'Content-Type': 'application/json', ...(id ? { Authorization: 'Bearer ' + jwt.sign({ userId: id, pv: 0 }, process.env.JWT_SECRET, { expiresIn: '1h' }) } : {}) } }); let j = null; try { j = await r.json(); } catch { /* 404 html */ } return { status: r.status, j: j || {} }; };
  const nay = getToday(), N = (x) => cn(nay, -x);
  await db.run('DELETE FROM pos_products');
  const mon = {};
  for (const ma of ['TRA', 'TAU', 'CUC', 'SEN']) mon[ma] = Number((await db.run('INSERT INTO pos_products (code, name, category, price, is_active, la_topping) VALUES (?, ?, ?, 30000, 1, ?)', [ma, `Món ${ma}`, 'tra', ma === 'SEN' ? 1 : 0])).lastInsertRowid);
  let so = 0;
  /** dong: [mã | id âm, số lượng, đơn giá, { flash, dot: [id, giá] }] */
  const don = async (luc, dong, o = {}) => {
    const goc = dong.reduce((t, [, sl, g]) => t + sl * g, 0), flash = dong.reduce((t, [, sl, g, x]) => t + (x?.flash ? sl * (g - x.flash) : 0), 0), dot = dong.reduce((t, [, sl, g, x]) => t + (x?.dot ? sl * (g - x.dot[1]) : 0), 0);
    const tong = goc - flash - dot - (o.giam || 0) + (o.ship || 0);
    const id = Number((await db.run(`INSERT INTO pos_orders (code, subtotal, discount, total, shipping_fee, flash_discount, giam_dot, giam_ct, payment_method, cash_amount, status, payment_status, customer_phone, created_by, created_at, ho_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'cash', ?, ?, 'paid', ?, 'Hà', ?, ?)`, [`BKM-${++so}`, goc, flash + dot + (o.giam || 0), tong, o.ship || 0, flash, dot, o.ct || null, tong, o.tt || 'completed', o.sdt || null, luc, o.ho || null])).lastInsertRowid);
    for (const [ma, sl, g, x] of dong) await db.run('INSERT INTO pos_order_items (order_id, product_id, product_code, product_name, quantity, unit_price, total_price, flash_unit_price, dot_unit_price, dot_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, typeof ma === 'number' ? ma : mon[ma], String(ma), String(ma), sl, g, sl * g, x?.flash ?? null, x?.dot?.[1] ?? null, x?.dot?.[0] ?? null]);
    return id;
  };

  ra('\n[A] Khung giờ');
  const kg = (x) => KG.kiemKhung?.(x), b4 = [{ ten: 'Trưa', tu: 11, den: 14 }, { ten: ' Sáng  sớm ', tu: 6, den: 11 }];
  k('A1 hợp lệ → xếp theo giờ, tên gọn khoảng trắng', J(kg(b4)) === J({ khung: [{ ten: 'Sáng sớm', tu: 6, den: 11 }, { ten: 'Trưa', tu: 11, den: 14 }] }), J(kg(b4)));
  const sai = [[], null, Array(7).fill(0).map((_, i) => ({ ten: `b${i}`, tu: i, den: i + 1 })), [{ ten: ' ', tu: 1, den: 2 }], [{ ten: 'x'.repeat(21), tu: 1, den: 2 }], [{ ten: 'A', tu: 5, den: 5 }], [{ ten: 'A', tu: 8.5, den: 9 }], [{ ten: 'A', tu: -1, den: 9 }], [{ ten: 'A', tu: 1, den: 25 }],
    [{ ten: 'A', tu: 8, den: 12 }, { ten: 'B', tu: 11, den: 14 }], [{ ten: 'A', tu: 8, den: 9 }, { ten: 'a', tu: 11, den: 14 }], [{ ten: 'A', tu: '8', den: 9 }]];
  k('A2 mười hai kiểu sai đều có câu nhắc, không kiểu nào lọt', sai.every((x) => kg(x)?.loi && !kg(x).khung), J(sai.map((x) => kg(x))));
  k('A3 sát biên vẫn được: 6 buổi, 0–24 giờ, tên 20 chữ, buổi liền nhau', !!kg([{ ten: 'x'.repeat(20), tu: 0, den: 24 }])?.khung && !!kg(Array(6).fill(0).map((_, i) => ({ ten: `b${i}`, tu: i, den: i + 1 })))?.khung && /trùng giờ/.test(kg(sai[9])?.loi || ''));
  await don(`${N(200)}T06:30:00`, [['TRA', 2, 30000]]); await don(`${N(200)}T12:00:00`, [['TRA', 3, 30000]]); await don(`${N(200)}T20:00:00`, [['TAU', 1, 30000]]);
  const Q = `/reports/mon?tu=${N(200)}&den=${N(200)}`, khungCua = (r) => J([r.j.khung_gio?.map((x) => x.ten), r.j.khung?.map((x) => x.ly), r.j.ngoai?.ly]);
  k('A4 chưa sửa: bốn buổi ban đầu', khungCua(await goi(Q)) === J([['Sáng', 'Trưa', 'Chiều', 'Tối'], [0, 3, 0, 1], 2]), khungCua(await goi(Q)));
  const p1 = await goi('/reports/khung-gio', chu, { khung: b4 });
  k('A5 chủ quán lưu → cả tab theo khung mới (ly từng buổi, ngoài giờ, từng món)', p1.status === 200 && khungCua(await goi(Q)) === J([['Sáng sớm', 'Trưa'], [2, 3], 1]) && (await goi(Q)).j.mon?.find((x) => x.ten === 'Món TRA')?.khung.length === 2, J(p1.j));
  const nkd = await db.query("SELECT man, ten_muc, moi, ai FROM pos_nhat_ky_cai_dat WHERE khoa = 'bao_cao_khung_gio'");
  k('A6 có một dòng Nhật ký Cài đặt, tên đời thường', nkd.length === 1 && nkd[0].man === 'Báo cáo' && nkd[0].ten_muc === 'khung giờ báo cáo' && /Sáng sớm/.test(nkd[0].moi), J(nkd));
  const p2 = await goi('/reports/khung-gio', ql, { khung: null }), p3 = await goi('/reports/khung-gio', nv, { khung: null }), p4 = await goi('/reports/khung-gio', null, { khung: null });
  k('A7 quản lý, nhân viên → 403; chưa đăng nhập → 401; không đổi gì', p2.status === 403 && p2.j.code === 'CHI_CHU_QUAN' && p3.status === 403 && p4.status === 401 && khungCua(await goi(Q)) === J([['Sáng sớm', 'Trưa'], [2, 3], 1]), J([p2.status, p3.status, p4.status]));
  const p5 = await goi('/settings', ql, { settings: { bao_cao_khung_gio: '[]' } }), p6 = await goi('/reports/khung-gio', chu, { khung: sai[9] }), p7 = await goi('/reports/khung-gio', chu, {});
  k('A8 cửa Cài đặt chung không nhận khoá này (quản lý không đi vòng được); gửi sai / thiếu → 400 KHUNG_GIO_SAI', p5.status === 400 && p6.status === 400 && p6.j.code === 'KHUNG_GIO_SAI' && /A và B/.test(p6.j.error) && p7.status === 400 && khungCua(await goi(Q)) === J([['Sáng sớm', 'Trưa'], [2, 3], 1]), J([p5.j, p6.j, p7.j]));
  for (const hongChu of ['{hỏng', '[{"ten":"A","tu":9,"den":3}]', '"x"']) await db.run("UPDATE pos_settings SET value = ? WHERE key = 'bao_cao_khung_gio'", [hongChu]).then(async () => { if (khungCua(await goi(Q)) !== J([['Sáng', 'Trưa', 'Chiều', 'Tối'], [0, 3, 0, 1], 2])) so = -1e9; });
  k('A9 khoá hỏng trong kho → về bốn buổi ban đầu, báo cáo không sập', so > 0 && !!KG.docKhung); if (so < 0) so = 5000;
  const p8 = await goi('/reports/khung-gio', chu, { khung: null });
  k('A10 "Về như ban đầu" xoá khoá', p8.status === 200 && p8.j.khung_gio?.length === 4 && !(await db.queryOne("SELECT 1 AS co FROM pos_settings WHERE key = 'bao_cao_khung_gio'")));

  ra('\n[B] Phép thuần');
  const L = (ds, ht) => KM.lanGioVang?.(ds.map(([luc, khoa, cu]) => ({ luc, khoa, cu })), ht), bat = (s, e, on = 'true') => ({ flash_enabled: on, flash_start: s, flash_end: e });
  k('B1 dựng lại lịch: bật 1/10, đổi giờ 5/10, tắt 9/10, bật lại 20/10', J(L([['2026-10-01T07:00:00', 'flash_enabled', 'false'], ['2026-10-05T07:00:00', 'flash_start', '08:00'], ['2026-10-09T12:00:00', 'flash_enabled', 'true'], ['2026-10-20T07:00:00', 'flash_enabled', 'false']], bat('09:00', '11:00')))
    === J([{ tu_luc: '2026-10-20T07:00:00', den_luc: null, start: '09:00', end: '11:00' }, { tu_luc: '2026-10-05T07:00:00', den_luc: '2026-10-09T12:00:00', start: '09:00', end: '11:00' }, { tu_luc: '2026-10-01T07:00:00', den_luc: '2026-10-05T07:00:00', start: '08:00', end: '11:00' }]));
  k('B2 tắt rồi bật lại trong ngày: vẫn một lần; đang tắt và chưa từng bật: không có; không có nhật ký mà đang bật: một lần chưa rõ ngày đầu', L([['2026-10-01T07:00:00', 'flash_enabled', 'false'], ['2026-10-03T07:00:00', 'flash_enabled', 'true'], ['2026-10-03T07:05:00', 'flash_enabled', 'false']], bat('09:00', '11:00'))?.length === 1
    && J(L([], bat('09:00', '11:00', 'false'))) === '[]' && J(L([], bat('09:00', '11:00'))) === J([{ tu_luc: null, den_luc: null, start: '09:00', end: '11:00' }]) && J(L([], bat('09:00', '09:00'))) === '[]' && J(L([], bat('', null))) === '[]');
  const nt = (a, b, s = '09:00', e = '11:00') => { const r = KM.ngayTron?.({ tu_luc: a, den_luc: b, start: s, end: e }, '2026-10-20', '2026-10-02'); return r && `${r.tu.slice(8)}-${r.den.slice(8)}`; };
  k('B3 chỉ tính ngày TRỌN: bật đúng giờ bắt đầu thì tính, trễ một phút thì từ hôm sau; tắt đúng giờ kết thúc thì tính, sớm một phút thì tới hôm trước; đang chạy tới hết hôm qua; qua đêm', J([nt('2026-10-05T09:00:59', '2026-10-09T11:00:00'), nt('2026-10-05T09:01:00', '2026-10-09T10:59:00'), nt('2026-10-05T07:00:00', null), nt(null, null), nt('2026-10-05T21:00:00', '2026-10-09T23:00:00', '22:00', '02:00')]) === J(['05-09', '06-08', '05-19', '02-19', '05-08']),
    J([nt('2026-10-05T09:00:59', '2026-10-09T11:00:00'), nt('2026-10-05T09:01:00', '2026-10-09T10:59:00'), nt('2026-10-05T07:00:00', null), nt(null, null), nt('2026-10-05T21:00:00', '2026-10-09T23:00:00', '22:00', '02:00')]));
  const ks = (d) => KM.kySo?.('2026-10-10', cn('2026-10-10', d - 1));
  k('B4 kỳ so: 6 ngày → chưa; 7 → 7; 13 → 7; 14 → 14; 60 → 28 ngày đầu; đúng ngần ấy ngày LIỀN trước', J([6, 7, 13, 14, 60].map((d) => ks(d)?.n)) === J([0, 7, 7, 14, 28]) && J(ks(13)) === J({ so_ngay: 13, n: 7, truoc: { tu: '2026-10-03', den: '2026-10-09' }, sau: { tu: '2026-10-10', den: '2026-10-16' } }) && KM.kySo('2026-10-10', '2026-10-09').so_ngay === 0, J(ks(13)));
  const B = (ly, lyN, tien, ngay = 7) => ({ ngay_ban: ngay, ly, ly_ngay: lyN, tien }), kl = (a, b, n = 7) => KM.ketLuan?.({ n }, a, b)?.ly_do;
  k('B5 kết luận theo tiền và phần khuyến mãi', J([kl(B(7, 70, 700), B(14, 77, 800)), kl(B(7, 70, 700), B(7, 77, 800)), kl(B(7, 70, 700), B(14, 70, 600)), kl(B(7, 70, 700), B(7, 60, 600)), kl(B(7, 70, 700), B(14, 77, 710)), kl(B(7, 70, 700), B(7, 70, 700)), kl(B(7, 70, 700), B(7.2, 77, 800))]) === J(['dong_hon', 'khong_nho', 'doi_gio', 'khong_dong', 'dong_khong_loi', 'khong_doi', 'khong_nho']));
  k('B6 ngưỡng 3%: đúng 3% là có đổi, 2,9% thì không; cả hai chiều', J([kl(B(7, 70, 1000), B(14, 70, 1030)), kl(B(7, 70, 1000), B(14, 70, 1029)), kl(B(7, 70, 1000), B(14, 70, 970)), kl(B(7, 70, 1000), B(14, 70, 971))]) === J(['dong_hon', 'dong_khong_loi', 'doi_gio', 'dong_khong_loi']));
  k('B7 chưa đủ số: chưa đủ tuần; trước / sau bán dưới 7 phần 10 số ngày; trước chưa thu đồng nào', J([KM.ketLuan?.({ n: 0 })?.ly_do, kl(B(7, 7, 7, 9), B(7, 7, 7, 14), 14), kl(B(7, 7, 7, 10), B(7, 7, 7, 9), 14), kl(B(7, 7, 7, 10), B(7, 7, 7, 10), 14), kl(B(7, 7, 0), B(7, 7, 7))]) === J(['moi_chay', 'truoc_it', 'sau_it', 'khong_doi', 'truoc_it']));
  k('B8 chia cho số ngày CÓ BÁN, không phải số ngày lịch', J(KM.ketLuan?.({ n: 14 }, B(14, 140, 1400, 14), B(20, 100, 1500, 10))?.tien_ngay) === J([100, 150]));

  ra('\n[C] Số hai bên = số tính TAY');
  const nkGhi = async (luc, khoa, cu) => db.run("INSERT INTO pos_nhat_ky_cai_dat (luc, man, cua, doi_tuong, khoa, cu, moi) VALUES (?, 'Giờ vàng', 'cai_dat', ?, ?, ?, 'x')", [luc, khoa, khoa, cu]);
  for (const [luc, kh, cu] of [[`${N(63)}T07:00:00`, 'flash_start', '19:00'], [`${N(63)}T07:00:00`, 'flash_end', '20:00'], [`${N(63)}T07:00:00`, 'flash_enabled', 'false'], [`${N(49)}T12:00:00`, 'flash_enabled', 'true'],
    [`${N(14)}T13:00:00`, 'flash_start', '08:00'], [`${N(14)}T13:00:00`, 'flash_end', '11:00'], [`${N(14)}T13:00:00`, 'flash_enabled', 'false'], [`${N(10)}T09:00:00`, 'flash_mon_gia', '{}']]) await nkGhi(luc, kh, cu);
  for (const [kh, v] of [['flash_enabled', 'true'], ['flash_start', '14:00'], ['flash_end', '17:00']]) await db.run('UPDATE pos_settings SET value = ? WHERE key = ?', [v, kh]);
  // lần đang chạy 14–17 giờ, từ N-14: trước 5 ly 150.000 mỗi ngày; sau 7 ly 180.000 mỗi ngày
  for (let i = 15; i <= 28; i++) { await don(`${N(i)}T10:00:00`, [['TRA', 4, 30000]]); await don(`${N(i)}T${i === 15 ? '17:00:00' : i <= 20 ? '14:00:00' : '16:59:59'}`, [['TRA', 1, 30000]]); }   // N-15 bán đúng 17:00: ngoài giờ vàng
  let donHoan; for (let i = 1; i <= 14; i++) { donHoan = await don(`${N(i)}T10:00:00`, [['TRA', 4, 30000]]); await don(`${N(i)}T15:00:00`, [['TAU', 3, 30000, { flash: 20000 }]], { ship: i === 3 ? 20000 : 0 }); }
  await db.run("INSERT INTO pos_hoan_tien (order_id, yeu_cau_id, ma_don, ngay_ban, khach_sdt, so_tien, cach, nguoi, luc) VALUES (?, 1, 'x', ?, '0900000001', 14000, 'tien_mat', 'admin', ?)", [donHoan, N(14), `${N(5)}T18:00:00`]);
  await don(`${N(4)}T11:00:00`, [[-7, 1, 500000]]);                                       // bán gói: không phải tiền món
  await don(`${N(4)}T15:30:00`, [['TAU', 9, 30000]], { tt: 'cancelled' });                // huỷ
  await don(`${nay}T00:00:05`, [['TAU', 1, 30000, { flash: 25000 }]]);                    // hôm nay: vào "đã giảm", chưa vào kỳ so
  // lần cũ 8–11 giờ, N-63 … N-49 (15 ngày trọn): khách chỉ dời giờ
  for (let i = 64; i <= 77; i++) { await don(`${N(i)}T09:00:00`, [['TRA', 1, 30000]]); await don(`${N(i)}T18:00:00`, [['TRA', 5, 30000]]); }
  for (let i = 49; i <= 63; i++) { await don(`${N(i)}T09:00:00`, [['TAU', 3, 30000, { flash: 20000 }]]); await don(`${N(i)}T18:00:00`, [['TRA', 2, 30000]]); }
  const dot = async (ten, tu, den, batD) => { const id = Number((await db.run("INSERT INTO pos_dot_giam (ten, tu_ngay, den_ngay, kenh, bat, tao_luc) VALUES (?, ?, ?, 'ca_hai', ?, ?)", [ten, tu, den, batD, `${tu}T00:00:00`])).lastInsertRowid); await db.run('INSERT INTO pos_dot_giam_mon (dot_id, product_id, pt) VALUES (?, ?, 20)', [id, mon.CUC]); return id; };
  const d1 = await dot('Tuần trà cúc', N(30), N(25), 1), d2 = await dot('Đợt tắt sớm', N(110), N(80), 0), d3 = await dot('Chưa bán đã tắt', N(20), N(2), 0);
  await dot('Sắp tới', cn(nay, 1), cn(nay, 9), 1); await db.run("INSERT INTO pos_dot_giam (ten, tu_ngay, den_ngay, kenh, bat, tao_luc, he_so_diem) VALUES ('Nhân điểm', ?, ?, 'ca_hai', 1, 'x', 2)", [N(9), N(1)]);
  for (let i = 101; i <= 110; i++) await don(`${N(i)}T12:00:00`, [['CUC', 2, 30000, { dot: [d2, 24000] }], ['TRA', 1, 30000]]);      // tới N-101 = 10 ngày → so 7 ngày đầu
  for (let i = 111; i <= 117; i++) await don(`${N(i)}T12:00:00`, [['CUC', 1, 30000], ['TRA', 1, 30000]]);
  const MOT = async (ma, id = chu) => (await goi(`/reports/khuyen-mai?ma=${encodeURIComponent(ma)}`, id)).j.chon || {};
  const r0 = await goi('/reports/khuyen-mai'), ds = r0.j.ds || [], m1 = `gv:${N(14)}:14:00-17:00`, m2 = `gv:${N(63)}:08:00-11:00`;
  k('C1 danh sách: hai lần Giờ vàng (mới trước), hai đợt có bán; không đợt chưa tới, đợt nhân điểm, đợt tắt trước khi bán', J(ds.map((x) => x.ma)) === J([m1, m2, `dot:${d1}`, `dot:${d2}`]) && !J(ds).includes(`dot:${d3}`), J(ds.map((x) => x.ma)));
  const c1 = r0.j.chon || {};
  k('C2 mở ra là cái mới nhất: 14 ngày so 14 ngày liền trước', c1.ma === m1 && c1.so_ngay_so === 14 && J([c1.truoc, c1.sau]) === J([{ tu: N(28), den: N(15) }, { tu: N(14), den: N(1) }]) && c1.dang_chay === true, J(c1));
  k('C3 ly trong giờ vàng 0,9 → 3 (14:00:00 và 16:59:59 tính, 17:00 không), cả ngày 5 → 7', J([c1.ly, c1.ly_ngay]) === J([[0.9, 3], [5, 7]]), J([c1.ly, c1.ly_ngay]));
  k('C4 tiền mỗi ngày 150.000 → 179.000 (trừ giá Giờ vàng, trừ hoàn 14.000; không gồm tiền bán gói, phí giao, đơn huỷ)', J(c1.tien_ngay) === J([150000, 179000]) && c1.ket_luan === 'tot' && c1.ly_do === 'dong_hon', J([c1.tien_ngay, c1.ly_do]));
  k('C5 đã giảm cả lần chạy, kể cả hôm nay: 14 × 30.000 + 5.000', c1.da_giam === 425000, c1.da_giam);
  const c2 = await MOT(m2);
  k('C6 lần cũ: 15 ngày, so 14 ngày đầu; buổi sáng 1 → 3 ly mà mỗi ngày 180.000 → 120.000 → khách chỉ dời giờ', c2.so_ngay === 15 && c2.so_ngay_so === 14 && J([c2.ly, c2.ly_ngay, c2.tien_ngay, c2.ket_luan, c2.ly_do, c2.da_giam]) === J([[1, 3], [6, 5], [180000, 120000], 'xau', 'doi_gio', 450000]), J(c2));
  const c3 = await MOT(`dot:${d1}`), c4 = await MOT(`dot:${d2}`);
  k('C7 đợt sáu ngày → chưa nói được, không có số so', c3.so_ngay === 6 && c3.ly_do === 'moi_chay' && !c3.ly && !c3.truoc, J(c3));
  k('C8 đợt tắt giữa chừng: tới ngày cuối còn bán giá đợt (10 ngày), so 7 ngày đầu; món trong đợt 1 → 2; 60.000 → 78.000; đã giảm 120.000', c4.so_ngay === 10 && J([c4.ly, c4.ly_ngay, c4.tien_ngay, c4.da_giam, c4.ly_do]) === J([[1, 2], [2, 3], [60000, 78000], 120000, 'dong_hon']), J(c4));
  k('C9 nhắc khuyến mãi khác chạy chung thời gian so', J(c1.chay_chung) === J(['Tuần trà cúc']) && J(c2.chay_chung) === '[]' , J([c1.chay_chung, c2.chay_chung]));
  const ctId = Number((await db.queryOne('SELECT id FROM pos_chuong_trinh ORDER BY id LIMIT 1')).id);
  const o1 = await don(`${N(3)}T12:00:00`, [['CUC', 2, 30000]], { giam: 20000, ct: 20000, sdt: '0911000001', ship: 15000 }), o2 = await don(`${N(2)}T12:00:00`, [['CUC', 1, 30000]], { giam: 10000, ct: 10000, sdt: '0911000001' }), o3 = await don(`${N(2)}T12:10:00`, [['CUC', 1, 30000]], { giam: 5000, ct: 5000, tt: 'cancelled', sdt: '0911000009' }), o4 = await don(`${N(100)}T12:10:00`, [['CUC', 1, 30000]], { giam: 5000, ct: 5000 });
  await don(`${N(150)}T12:00:00`, [['CUC', 1, 30000]], { sdt: '0911000003' }); const o5 = await don(`${N(2)}T12:20:00`, [['CUC', 1, 30000]], { giam: 3000, ct: 3000, sdt: '0911000003' });   // khách cũ
  for (const o of [o1, o2, o3, o4, o5]) await db.run("INSERT INTO pos_don_ct (order_id, chuong_trinh_id, ten_ct, sdt, ky, luc) SELECT id, ?, 'Học sinh giỏi', customer_phone, '2026', created_at FROM pos_orders WHERE id = ?", [ctId, o]);
  const mau = Number((await db.run("INSERT INTO pos_mau_voucher (ten, kieu, gia_tri, han_ngay, tao_luc) VALUES ('Giảm 10k', 'tien', 10000, 30, 'x')")).lastInsertRowid);
  const v1 = await don(`${N(1)}T12:00:00`, [['CUC', 1, 30000]], { giam: 20000, sdt: '0911000002' });
  for (const [ma, o] of [['V1', v1], ['V2', v1]]) await db.run("INSERT INTO pos_voucher_grants (code, customer_phone, status, used_order_id, used_at, mau_id, so_tien_giam) VALUES (?, '0911000002', 'used', ?, ?, ?, 10000)", [ma, o, `${N(1)}T12:00:00`, mau]);
  const c5 = await MOT(`ct:${ctId}`), c6 = await MOT(`vc:${mau}`);
  k('C10 chương trình 90 ngày: 3 đơn (không đơn huỷ, không đơn cũ), đã tặng 33.000, khách trả 87.000 không gồm phí giao, 1 khách mới (hai đơn một người; khách cũ không tính)', J([c5.so_don, c5.da_giam, c5.khach_tra, c5.khach_moi]) === J([3, 33000, 87000, 1]), J(c5));
  k('C11 voucher: hai voucher trong MỘT đơn → 1 đơn, tặng 20.000, khách trả 10.000 một lần', J([c6.so_don, c6.da_giam, c6.khach_tra, c6.khach_moi]) === J([1, 20000, 10000, 1]), J(c6));
  const q = await goi('/reports/khuyen-mai', ql), s = await goi('/reports/khuyen-mai', nv), la = await MOT("x' OR 1=1 --");
  k('C12 quyền: quản lý có quyền báo cáo xem được, nhân viên 403; mã lạ → về cái mới nhất; không có số điện thoại trong câu trả lời', q.status === 200 && s.status === 403 && la.ma === m1 && !/09[01]\d{7}/.test(J([q.j, c5, c6])), J([q.status, s.status, la.ma]));

  ra('\n[D] Hai hộ + Linh Mai');
  const csdl = { query: db.query, queryOne: db.queryOne }, truocCM = CM['/khuyen-mai'] ? await CM['/khuyen-mai'](csdl, {}) : [];
  const c1b = await MOT(m1), tatCa = {}; for (const x of [m1, m2, `dot:${d1}`, `dot:${d2}`, `ct:${ctId}`, `vc:${mau}`]) tatCa[x] = await MOT(x);
  k('D1 cửa /khuyen-mai = đúng số màn đang hiện, từng khuyến mãi', truocCM.length === 6 && truocCM.every((d) => { const x = tatCa[d.ma.replace('km:1:', '')] || {}; return d.ho === 1 && J([d.ket_luan, d.ly_do, d.so_ngay_so, d.ly_truoc, d.ly_sau, d.ly_ngay_truoc, d.ly_ngay_sau, d.tien_ngay_truoc, d.tien_ngay_sau, d.da_giam, d.so_don, d.khach_tra, d.khach_moi, d.tu_ngay, d.den_ngay])
    === J([x.ket_luan ?? null, x.ly_do ?? null, x.so_ngay_so ?? null, x.ly?.[0] ?? null, x.ly?.[1] ?? null, x.ly_ngay?.[0] ?? null, x.ly_ngay?.[1] ?? null, x.tien_ngay?.[0] ?? null, x.tien_ngay?.[1] ?? null, x.da_giam, x.so_don ?? null, x.khach_tra ?? null, x.khach_moi ?? null, x.tu, x.den]); }) && !/09[01]\d{7}/.test(J(truocCM)), J(truocCM.slice(0, 2)));
  const coHo = (await db.query("SELECT name, type, \"notnull\" AS nn, dflt_value AS d, pk FROM pragma_table_info('pos_ho_kd')")).filter((c) => c.nn && c.d === null && !c.pk), gt = {};
  for (const c of coHo) gt[c.name] = /INT|REAL/i.test(c.type) ? 1 : `Hộ hai ${c.name}`;
  if (!(await db.queryOne('SELECT 1 AS co FROM pos_ho_kd WHERE id = 2'))) await db.run(`INSERT INTO pos_ho_kd (id${coHo.map((c) => `, ${c.name}`).join('')}) VALUES (2${coHo.map(() => ', ?').join('')})`, Object.values(gt));
  for (let i = 1; i <= 28; i++) await don(`${N(i)}T15:00:00`, [['TRA', 7, 30000, i <= 14 ? { flash: 1000 } : undefined]], { ho: 2 });
  for (let i = 101; i <= 117; i++) await don(`${N(i)}T13:00:00`, [['CUC', 5, 30000, i <= 110 ? { dot: [d2, 1000] } : undefined]], { ho: 2 });
  const oh = await don(`${N(2)}T13:00:00`, [['CUC', 1, 30000]], { ho: 2, giam: 9000, ct: 9000, sdt: '0911000007' }); await db.run("INSERT INTO pos_don_ct (order_id, chuong_trinh_id, ten_ct, sdt, ky, luc) VALUES (?, ?, 'Học sinh giỏi', '0911000007', '2026', ?)", [oh, ctId, `${N(2)}T13:00:00`]);
  await db.run("INSERT INTO pos_voucher_grants (code, customer_phone, status, used_order_id, used_at, mau_id, so_tien_giam) VALUES ('V3', '0911000007', 'used', ?, ?, ?, 9000)", [oh, `${N(2)}T13:00:00`, mau]);
  const lech = []; for (const x of Object.keys(tatCa)) if (J(await MOT(x)) !== J(tatCa[x])) lech.push([x, tatCa[x], await MOT(x)]);
  k('D2 thêm số của hộ hai vào mọi kỳ: sáu kết quả của hộ đang bán y nguyên', !!c1b.ma && !lech.length, J(lech));
  const cm2 = CM['/khuyen-mai'] ? await CM['/khuyen-mai'](csdl, {}) : [], h1 = cm2.filter((x) => x.ho === 1), g2 = cm2.find((x) => x.ma === `km:2:${m1}`) || {};
  k('D3 Linh Mai nhận cả hai hộ, mỗi hộ số riêng, mã không trùng', J(h1) === J(truocCM) && J([g2.ly_truoc, g2.ly_sau, g2.tien_ngay_truoc, g2.tien_ngay_sau, g2.ly_do]) === J([7, 7, 210000, 8500, 'khong_dong']) && new Set(cm2.map((x) => x.ma)).size === cm2.length, J([g2.ly_truoc, g2.ly_sau, g2.tien_ngay_truoc, g2.tien_ngay_sau, g2.ly_do, h1.length, cm2.map((x) => x.ma)]));
  const bg = CM['/ban-gio'] ? await CM['/ban-gio'](csdl, { tu: N(28), den: N(1) }) : [], mo = (await goi(`/reports/mon?tu=${N(28)}&den=${N(1)}`)).j, theoKhung = (mo.khung_gio || []).map((x) => bg.filter((d) => d.ho === 1 && d.gio >= x.tu && d.gio < x.den).reduce((t, d) => t + d.so_ly, 0));
  k('D4 /ban-gio cộng theo khung = "Khung giờ bán chạy" của màn; tổng ly khớp; mã ổn định', bg.length > 0 && J(theoKhung) === J(mo.khung.map((x) => x.ly)) && bg.filter((d) => d.ho === 1).reduce((t, d) => t + d.so_ly, 0) === mo.ly && bg.some((d) => d.ma === `bg:${N(1)}:1:10`) && new Set(bg.map((d) => d.ma)).size === bg.length, J([theoKhung, mo.khung, mo.ly]));
  await goi('/reports/khung-gio', chu, { khung: b4 });
  k('D5 /khung-gio = khung chủ quán đang đặt', J(CM['/khung-gio'] && await CM['/khung-gio'](csdl)) === J([{ ma: 'kg:1', thu_tu: 1, ten: 'Sáng sớm', tu: 6, den: 11 }, { ma: 'kg:2', thu_tu: 2, ten: 'Trưa', tu: 11, den: 14 }]));
  const T5 = thuNap('chimai', 'tinh.js'), truong = (c) => T5.CUA?.find((x) => x.cua === c)?.truong || [];
  k('D6 mỗi cửa mới trả ĐỦ và ĐÚNG các trường đã khai', ['/khung-gio', '/ban-gio', '/khuyen-mai'].every((c) => truong(c).length > 0) && J(Object.keys(cm2[0] || {}).sort()) === J([...truong('/khuyen-mai')].sort()) && J(Object.keys(bg[0] || {}).sort()) === J([...truong('/ban-gio')].sort()));
  const duong = fs.readFileSync(path.join(GOC, 'server', 'chimai', 'duong.js'), 'utf8');
  k('D7 cửa thật nối đủ mười sáu cửa', T5.CUA?.length === 16 && (() => { const D = { ...thuNap('chimai', 'duLieu.js').DOC, ...CM }; return T5.CUA.every((c) => typeof D[c.cua] === 'function') && /baoCaoBan'\)\.DOC/.test(duong); })());

  ra('\n[E] Câu chữ và màn');
  const C = await nap('pages/BaoCao/chuKhuyenMai.js'), C0 = await nap('pages/BaoCao/chuMon.js'), LY = ['dong_hon', 'doi_gio', 'khong_dong', 'khong_nho', 'dong_khong_loi', 'khong_doi', 'moi_chay', 'truoc_it', 'sau_it'];
  const mau1 = (ly_do, loai = 'gio_vang') => ({ loai, gio: ['14:00', '17:00'], ly: [14, 22], tien_ngay: [1740000, 1890000], so_ngay: 4, ly_do });
  k('E1 chín lý do đều có câu, không undefined / NaN, màu đúng chiều', LY.every((x) => ['gio_vang', 'dot_giam'].every((l) => { const c = C.cauKetLuan(mau1(x, l)); return c.dau && c.chu && !/undefined|NaN|null/.test(J(c)); })) && C.cauKetLuan(mau1('dong_hon')).kieu === 'tot' && C.cauKetLuan(mau1('doi_gio')).kieu === 'xau' && C.cauKetLuan(mau1('moi_chay')).kieu === 'cho');
  k('E2 câu tốt nói đủ thêm mấy ly, thêm bao nhiêu tiền', C.cauKetLuan?.(mau1('dong_hon')).chu === 'Khung giờ này bán thêm 8 ly mỗi ngày. Đã giảm giá mà mỗi ngày vẫn thu thêm 150.000đ.' && /thu thêm 194\.000đ/.test(C.cauKetLuan({ ...mau1('dong_hon'), tien_ngay: [1086429, 1280714] }).chu) === false && /thu thêm 195\.000đ/.test(C.cauKetLuan({ ...mau1('dong_hon'), tien_ngay: [1086429, 1280714] }).chu), C.cauKetLuan?.(mau1('dong_hon')).chu);
  k('E3 lượt: cứ tặng 1.000đ; chưa tặng đồng nào thì không chia cho 0; không đơn nào', C.cauLuot?.({ so_don: 18, khach_tra: 640000, da_giam: 270000, khach_moi: 7 }).dau === 'Cứ tặng 1.000đ thì khách trả 2.370đ' && !/Infinity|NaN/.test(J(C.cauLuot({ so_don: 1, khach_tra: 5, da_giam: 0, khach_moi: 0 }))) && C.cauLuot({ so_don: 0 }).dau === 'Chưa có đơn nào dùng');
  const hai = [{ ma: 'a', loai: 'gio_vang', gio: ['14:00', '17:30'], tu: '2026-12-12' }, { ma: 'b', loai: 'gio_vang', gio: ['14:00', '17:30'], tu: '2026-10-01' }, { ma: 'c', loai: 'dot_giam', ten: 'Tết' }];
  k('E4 tên nút; hai lần cùng khung thì kèm ngày', C.tenNut && J(hai.map((x) => C.tenNut(x, hai))) === J(['Giờ vàng 14 – 17:30 giờ, từ 12/12', 'Giờ vàng 14 – 17:30 giờ, từ 01/10', 'Tết']) && C.tenNut(hai[0], [hai[0]]) === 'Giờ vàng 14 – 17:30 giờ');
  k('E5 tên buổi tự đặt đứng giữa câu', C0.tenBuoi && J(['Sáng', 'Sáng sớm', 'Buổi khuya', 'Cao điểm'].map(C0.tenBuoi)) === J(['buổi sáng', 'buổi sáng sớm', 'buổi khuya', 'giờ "Cao điểm"']));
  let ve = () => '', veSua = () => '';
  try {
    const kq = require(path.join(GOC, 'client', 'node_modules', 'esbuild')).buildSync({ stdin: { contents: `import { TheKhuyenMai } from ${J(path.join(SRC, 'pages', 'BaoCao', 'KhuyenMai.jsx'))}; import SuaKhung from ${J(path.join(SRC, 'pages', 'BaoCao', 'SuaKhung.jsx'))}; import { ThanMon } from ${J(path.join(SRC, 'pages', 'BaoCao', 'MonNguoiBan.jsx'))}; import { renderToStaticMarkup as r } from 'react-dom/server'; import { createElement as e } from 'react'; export const ve = (p) => r(e(TheKhuyenMai, p)); export const sua = (p) => r(e(SuaKhung, p)); export const than = (p) => r(e(ThanMon, p));`, resolveDir: path.join(GOC, 'client'), loader: 'js' },
      bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')], define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, logLevel: 'silent', loader: { '.css': 'empty' } });
    const mo2 = { exports: {} }; new Function('module', 'exports', 'require', 'localStorage', 'window', 'sessionStorage', kq.outputFiles[0].text)(mo2, mo2.exports, require, { getItem: () => null, setItem() {}, removeItem() {} }, { addEventListener() {} }, { getItem: () => null, setItem() {} });
    const sach = (f) => (p) => f(p).replace(/<!-- -->/g, ''); ve = sach(mo2.exports.ve); veSua = { sua: sach(mo2.exports.sua), than: sach(mo2.exports.than) };
  } catch { /* code gốc */ }
  const w1 = r0.j.chon ? ve({ d: r0.j, chon() {}, dang: false }) : '', w3 = c3.ma ? ve({ d: { ds, chon: c3 }, chon() {} }) : '', w5 = c5.ma ? ve({ d: { ds: [c5], chon: c5 }, chon() {} }) : '', w0 = ve({ d: { ds: [], chon: null }, chon() {} });
  k('E6 thẻ: kết luận đứng trước số so; đủ bốn phần; nhắc chưa trừ nguyên liệu, khuyến mãi chạy chung', w1.indexOf('Có hiệu quả') > 0 && w1.indexOf('Có hiệu quả') < w1.indexOf('Trước đó') && ['mỗi ngày', 'Cả ngày bán được', 'Cả ngày thu về', '179.000đ', '425.000đ', 'Chưa trừ tiền nguyên liệu', 'Tuần trà cúc', 'km-kl tot'].every((x) => w1.includes(x)), w1.slice(0, 400));
  k('E7 chưa đủ ngày: nói chưa kết luận, không vẽ số so; chương trình: khách trả, đã tặng; chưa có khuyến mãi nào: một câu', w3.includes('Chưa nói được') && !w3.includes('Trước đó') && w5.includes('87.000đ') && w5.includes('33.000đ') && !w5.includes('Trước đó') && w0.includes('Chưa có Giờ vàng') && !/undefined|NaN/.test(w1 + w3 + w5 + w0));
  const thanD = mo.mon ? { ...mo, ky_truoc: mo.ky_truoc } : null, tv = (p) => (veSua.than && thanD ? veSua.than({ d: thanD, ky: { nut: '7days', tu: N(28), den: N(1) }, chonKy: '', ...p }) : '');
  k('E8 nút "Sửa giờ" chỉ khi là chủ quán; bảng sửa có đủ ô', tv({ taiLai() {} }).includes('Sửa giờ') && tv({}).includes('Khung giờ bán chạy') && !tv({}).includes('Sửa giờ') && (veSua.sua?.({ khung: [{ ten: 'Sáng', tu: 8, den: 11 }], dong() {}, xong() {} }) || '').includes('Về như ban đầu'));
  sv.close();
}
main().catch((e) => k('bài chạy được tới cuối', false, e.stack)).finally(() => { ra(`\nBAOCAO-KM-1: ${dat} đạt · ${hong} hỏng`); process.exit(hong ? 1 : 0); });
