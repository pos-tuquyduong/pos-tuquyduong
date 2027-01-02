#!/usr/bin/env node
/**
 * THỬ BAOCAO-KM-1 — tự sửa khung giờ báo cáo · khuyến mãi có hiệu quả không · ba cửa Linh Mai bản 5. BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ.   Chạy ở GỐC kho POS:   node cong_cu/thu_BAOCAOKM1.js
 * Kho TẠM + database.js thật (chỉ thay ketNoiKho), route thật, gieo đơn thẳng vào kho; số mong đợi viết TAY. [A] khung giờ · [B] phép thuần · [C] số hai bên · [D] Linh Mai · [E] câu chữ + vẽ màn · [F] các lỗi soát lần 1 (kho gieo lại từ đầu).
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
// Chạy sát nửa đêm (giờ VN) thì lùi đồng hồ nửa tiếng: bài gieo số theo "hôm nay", sang ngày giữa chừng là đỏ oan
if (new Date(Date.now() + 7 * 36e5).toISOString().slice(11, 16) >= '23:50') { const Goc = Date; globalThis.Date = class extends Goc { constructor(...a) { super(...(a.length ? a : [Goc.now() - 18e5])); } static now() { return Goc.now() - 18e5; } }; }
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
  const bat = (s, e, on = 'true') => ({ flash_enabled: on, flash_start: s, flash_end: e }), nho = (d) => (d ? d.slice(5) : '—');
  /** nhật ký → "khung ngày đầu>ngày cuối [ngày trọn đầu>cuối]" của từng lần chạy */
  const L = (ds, ht, homNay = '2026-10-25', dau = null) => KM.lanGioVang?.(KM.doanGioVang(ds.map(([luc, khoa, cu]) => ({ luc, khoa, cu })), ht, dau), homNay).map((x) => `${x.start}-${x.end} ${nho(x.tu)}>${x.dang_chay ? 'nay' : nho(x.den)} [${nho(x.tron_tu)}>${nho(x.tron_den)}]`);
  k('B1 dựng lại lịch: bật 1/10, đổi giờ 5/10, tắt 9/10, bật lại 20/10', J(L([['2026-10-01T07:00:00', 'flash_enabled', 'false'], ['2026-10-05T07:00:00', 'flash_start', '08:00'], ['2026-10-09T12:00:00', 'flash_enabled', 'true'], ['2026-10-20T07:00:00', 'flash_enabled', 'false']], bat('09:00', '11:00')))
    === J(['09:00-11:00 10-20>nay [10-20>10-24]', '09:00-11:00 10-05>10-09 [10-05>10-09]', '08:00-11:00 10-01>10-04 [10-01>10-04]']));
  k('B2 đang tắt và chưa từng bật: không có; không có nhật ký mà đang bật: tính từ ngày đầu có bán giá Giờ vàng; giờ hỏng: không có', J([L([], bat('09:00', '11:00', 'false')), L([], bat('09:00', '11:00'), '2026-10-25', '2026-10-02'), L([], bat('09:00', '11:00')), L([], bat('09:00', '09:00'), '2026-10-25', '2026-10-02'), L([], bat('', null), '2026-10-25', '2026-10-02')])
    === J([[], ['09:00-11:00 10-02>nay [10-02>10-24]'], [], [], []]));
  const nt = (a, b, s = '10:00', e = '12:00') => L([[a, 'flash_enabled', 'false'], ...(b ? [[b, 'flash_enabled', 'true']] : [])], bat(s, e, b ? 'false' : 'true'), '2026-10-20')[0]?.slice(12);
  const b3 = () => [nt('2026-10-05T10:24:00', '2026-10-09T12:00:00'), nt('2026-10-05T10:25:00', '2026-10-09T11:36:00'), nt('2026-10-05T11:36:00', '2026-10-09T11:35:00'), nt('2026-10-05T11:37:00', '2026-10-09T10:23:00'), nt('2026-10-05T12:00:00', '2026-10-09T10:00:00'), nt('2026-10-05T07:00:00', null),
    nt('2026-10-05T22:00:00', '2026-10-09T01:12:00', '22:00', '02:00'), nt('2026-10-05T22:00:00', '2026-10-09T01:11:00', '22:00', '02:00')];
  k('B3 ngày TRỌN = mở từ 8 phần 10 khung (10–12 giờ: bật 10:24 được, 10:25 không); có mở từ 2 phần 10 là ngày đã giảm giá, ít hơn thì không; đang chạy tới hết hôm qua; qua đêm tính theo ngày mở khung', () => J(b3()) === J(['10-05>10-09 [10-05>10-09]', '10-05>10-09 [10-06>10-09]', '10-05>10-09 [10-06>10-08]', '10-06>10-08 [10-06>10-08]', '10-06>10-08 [10-06>10-08]', '10-05>nay [10-05>10-19]', '10-05>10-08 [10-05>10-08]', '10-05>10-08 [10-05>10-07]']), KM.lanGioVang && J(b3()));
  k('B3b một ngày bị tắt năm phút rồi bật lại: cộng cả hai khúc, vẫn là ngày trọn', J(L([['2026-10-05T07:00:00', 'flash_enabled', 'false'], ['2026-10-09T11:00:00', 'flash_enabled', 'true'], ['2026-10-09T11:05:00', 'flash_enabled', 'false'], ['2026-10-09T12:00:00', 'flash_enabled', 'true']], bat('10:00', '12:00', 'false'))) === J(['10:00-12:00 10-05>10-09 [10-05>10-09]']));
  const ks = (d) => KM.kySo?.('2026-10-10', cn('2026-10-10', d - 1));
  k('B4 kỳ so: 6 ngày → chưa; 7 → 7; 13 → 7; 14 → 14; 60 → 28 ngày đầu; đúng ngần ấy ngày LIỀN trước', J([6, 7, 13, 14, 60].map((d) => ks(d)?.n)) === J([0, 7, 7, 14, 28]) && J(ks(13)) === J({ so_ngay: 13, n: 7, truoc: { tu: '2026-10-03', den: '2026-10-09' }, sau: { tu: '2026-10-10', den: '2026-10-16' } }) && KM.kySo('2026-10-10', '2026-10-09').so_ngay === 0, J(ks(13)));
  const B = (ly, lyN, tien, ngay = 7, giam = 1e6) => ({ ngay_ban: ngay, ly, ly_ngay: lyN, tien, giam }), kl = (a, b, n = 7) => KM.ketLuan?.({ n }, a, b)?.ly_do;
  const KLD = { tot: ['dong_hon'], xau: ['doi_gio', 'giam_nhieu', 'khong_dong'], ngang: ['khong_nho', 'khac_nhieu', 'viec_khac', 'dong_khong_loi', 'khong_doi'], cho: ['moi_chay', 'truoc_it', 'sau_it', 'chua_giam', 'truoc_da_giam'] };
  k('B5 kết luận theo tiền và phần khuyến mãi', J([kl(B(7, 70, 700), B(14, 77, 800)), kl(B(7, 70, 700), B(7, 77, 800)), kl(B(7, 70, 700), B(14, 70, 600)), kl(B(7, 70, 700), B(7, 60, 600)), kl(B(7, 70, 700), B(14, 77, 710)), kl(B(7, 70, 700), B(7, 70, 700)), kl(B(7, 70, 700), B(7.2, 77, 800))]) === J(['dong_hon', 'khong_nho', 'doi_gio', 'khong_dong', 'dong_khong_loi', 'khong_doi', 'khong_nho']));
  k('B6 ngưỡng 3%: đúng 3% là có đổi, 2,9% thì không; cả hai chiều', J([kl(B(7, 70, 1000), B(14, 77, 1030)), kl(B(7, 70, 1000), B(14, 77, 1029)), kl(B(7, 70, 1000), B(14, 77, 970)), kl(B(7, 70, 1000), B(14, 77, 971))]) === J(['dong_hon', 'dong_khong_loi', 'giam_nhieu', 'dong_khong_loi']));
  k('B6b khách dời giờ mà tiền gần như cũ (−2,8%, +1%): vẫn là dời giờ, chưa hiệu quả (phiếu A6)', J([kl(B(14, 280, 1000), B(63, 280, 972)), kl(B(14, 280, 1000), B(63, 280, 1010))]) === J(['doi_gio', 'doi_gio']));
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
  k('D1 cửa /khuyen-mai = đúng số màn đang hiện, từng khuyến mãi', truocCM.length === 6 && truocCM.every((d) => { const x = tatCa[d.ma.replace('km:1:', '')] || {}; return d.ho === 1 && J([d.ten, d.loai, d.gio_tu, d.gio_den, d.dang_chay, d.ket_luan, d.ly_do, d.so_ngay_so, d.ly_truoc, d.ly_sau, d.ly_ngay_truoc, d.ly_ngay_sau, d.tien_ngay_truoc, d.tien_ngay_sau, d.da_giam, d.so_don, d.khach_tra, d.khach_moi, d.tu_ngay, d.den_ngay])
    === J([x.ten, x.loai, x.gio?.[0] ?? null, x.gio?.[1] ?? null, x.dang_chay === undefined ? null : Number(x.dang_chay), x.ket_luan ?? null, x.ly_do ?? null, x.so_ngay_so ?? null, x.ly?.[0] ?? null, x.ly?.[1] ?? null, x.ly_ngay?.[0] ?? null, x.ly_ngay?.[1] ?? null, x.tien_ngay?.[0] ?? null, x.tien_ngay?.[1] ?? null, x.da_giam, x.so_don ?? null, x.khach_tra ?? null, x.khach_moi ?? null, x.tu, x.den]); }) && !/09[01]\d{7}/.test(J(truocCM)), J(truocCM.slice(0, 2)));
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
  k('D4 /ban-gio cộng theo khung = "Khung giờ bán chạy" của màn; tổng ly khớp; mã ổn định', bg.length > 0 && J(theoKhung) === J(mo.khung.map((x) => x.ly)) && bg.filter((d) => d.ho === 1).reduce((t, d) => t + d.so_ly, 0) === mo.ly && bg.some((d) => d.ma === `bg:${N(1)}:1:10` && d.so_ly === 4 && d.tien_mon === 120000) && bg.some((d) => d.ma === `bg:${N(1)}:2:15` && d.so_ly === 7 && d.tien_mon === 210000) && new Set(bg.map((d) => d.ma)).size === bg.length, J([theoKhung, mo.khung, mo.ly]));
  await goi('/reports/khung-gio', chu, { khung: b4 });
  k('D5 /khung-gio = khung chủ quán đang đặt', J(CM['/khung-gio'] && await CM['/khung-gio'](csdl)) === J([{ ma: 'kg:1', thu_tu: 1, ten: 'Sáng sớm', tu: 6, den: 11 }, { ma: 'kg:2', thu_tu: 2, ten: 'Trưa', tu: 11, den: 14 }]));
  const T5 = thuNap('chimai', 'tinh.js'), truong = (c) => T5.CUA?.find((x) => x.cua === c)?.truong || [];
  k('D6 mỗi cửa mới trả ĐỦ và ĐÚNG các trường đã khai', ['/khung-gio', '/ban-gio', '/khuyen-mai'].every((c) => truong(c).length > 0) && J(Object.keys(cm2[0] || {}).sort()) === J([...truong('/khuyen-mai')].sort()) && J(Object.keys(bg[0] || {}).sort()) === J([...truong('/ban-gio')].sort()));
  const duong = fs.readFileSync(path.join(GOC, 'server', 'chimai', 'duong.js'), 'utf8');
  k('D7 cửa thật nối đủ mười sáu cửa', T5.CUA?.length === 16 && (() => { const D = { ...thuNap('chimai', 'duLieu.js').DOC, ...CM }; return T5.CUA.every((c) => typeof D[c.cua] === 'function') && /baoCaoBan'\)\.DOC/.test(duong); })());

  ra('\n[E] Câu chữ và màn');
  const C = await nap('pages/BaoCao/chuKhuyenMai.js'), C0 = await nap('pages/BaoCao/chuMon.js'), LY = ['viec_khac', 'dong_hon', 'doi_gio', 'giam_nhieu', 'khong_dong', 'khong_nho', 'khac_nhieu', 'dong_khong_loi', 'khong_doi', 'moi_chay', 'chua_giam', 'truoc_da_giam', 'truoc_it', 'sau_it'];
  const mau1 = (ly_do, loai = 'gio_vang') => ({ loai, gio: ['14:00', '17:00'], ly: [14, 22], tien_ngay: [1740000, 1890000], so_ngay: 4, ly_do });
  k('E1 mười bốn lý do đều có câu, không undefined / NaN, màu đúng chiều', () => LY.every((x) => ['gio_vang', 'dot_giam'].every((l) => { const c = C.cauKetLuan(mau1(x, l)); return c.dau && c.chu && !/undefined|NaN|null/.test(J(c)); })) && C.cauKetLuan(mau1('dong_hon')).kieu === 'tot' && C.cauKetLuan(mau1('doi_gio')).kieu === 'xau' && C.cauKetLuan(mau1('moi_chay')).kieu === 'cho');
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

  ra('\n[F] Các lỗi soát lần 1');
  const nkF = (ds, ht) => (L(ds, ht, '2026-10-12') || []).map((x) => x.replace('14:00-17:00 ', '')).join(' | '), doiF = (...ds) => ds.map(([l, kh, cu]) => [`2026-10-${l}:00`, kh, cu]), G = bat('14:00', '17:00');
  const moiNgay = (tu, den, ds) => { const r = []; for (let i = tu; i <= den; i++) for (const [g, kh, cu] of ds) r.push([`${String(i).padStart(2, '0')}T${g}`, kh, cu]); return doiF(...r); };
  const f1 = [nkF(doiF(['01T07:00', 'flash_enabled', 'false'], ['10T09:00', 'flash_end', '17:00'], ['10T09:05', 'flash_end', '18:00']), G),          // bấm nhầm giờ kết thúc rồi sửa lại, ngoài giờ vàng
    nkF(doiF(['01T07:00', 'flash_enabled', 'false'], ['10T15:00', 'flash_end', '17:00'], ['10T15:05', 'flash_end', '18:00']), G),                     // y vậy, ngay trong giờ vàng
    nkF(doiF(['01T07:00', 'flash_enabled', 'false'], ['01T21:00', 'flash_enabled', 'true'], ['02T07:00', 'flash_enabled', 'false'], ['02T21:00', 'flash_enabled', 'true'], ['03T07:00', 'flash_enabled', 'false']), G),   // tối tắt sáng bật
    nkF(doiF(['01T07:00', 'flash_enabled', 'false'], ['10T15:00', 'flash_enabled', 'true'], ['10T15:30', 'flash_enabled', 'false']), G),               // tắt nửa tiếng giữa giờ vàng
    nkF(doiF(['01T22:00', 'flash_enabled', 'false'], ['10T12:00', 'flash_enabled', 'true'], ['10T21:00', 'flash_enabled', 'false']), bat('22:00', '02:00'))];
  k('F1 bấm nhầm rồi sửa lại, tối tắt sáng bật, tắt một lúc: vẫn MỘT lần chạy (cả khung qua đêm)', J(f1) === J([...Array(4).fill('10-01>nay [10-01>10-11]'), '22:00-02:00 10-01>nay [10-01>10-11]']), J(f1));
  const f2 = [nkF(doiF(['01T07:00', 'flash_enabled', 'false'], ['09T20:00', 'flash_enabled', 'true'], ['11T07:00', 'flash_enabled', 'false']), G), nkF(doiF(['01T07:00', 'flash_enabled', 'false'], ['10T13:59', 'flash_enabled', 'true'], ['10T17:00', 'flash_enabled', 'false']), G),
    nkF(doiF(['01T07:00', 'flash_enabled', 'false'], ['10T14:01', 'flash_enabled', 'true'], ['11T16:59', 'flash_enabled', 'false']), G)];
  k('F2 có một ngày vắng hẳn Giờ vàng thì là hai lần; ngày bị cắt dở vẫn nối', J(f2) === J(['10-11>nay [10-11>10-11] | 10-01>10-09 [10-01>10-09]', '10-11>nay [10-11>10-11] | 10-01>10-09 [10-01>10-09]', '10-01>nay [10-01>10-09]']), J(f2));
  const f2b = [nkF(moiNgay(1, 11, [['14:05', 'flash_enabled', 'false'], ['17:00', 'flash_enabled', 'true']]), bat('14:00', '17:00', 'false')),      // ngày nào cũng bật tay trễ 5 phút
    nkF(moiNgay(1, 11, [['07:00', 'flash_start', '14:00'], ['07:00', 'flash_end', '17:00'], ['12:00', 'flash_start', '08:00'], ['12:00', 'flash_end', '11:00']]), bat('14:00', '17:00'))];   // sáng một khung, chiều một khung
  k('F2b ngày nào cũng bật tay trễ 5 phút: một lần chạy đủ ngày; mỗi ngày hai khung luân phiên: hai lần chạy liền', J(f2b) === J(['10-01>10-11 [10-01>10-11]', '10-01>nay [10-01>10-11] | 08:00-11:00 10-01>10-11 [10-01>10-11]']), J(f2b));
  k('F3 hai khung có giờ chung', J([[['14:00', '17:00'], ['16:59', '18:00']], [['14:00', '17:00'], ['17:00', '18:00']], [['22:00', '02:00'], ['01:00', '03:00']], [['22:00', '02:00'], ['02:00', '22:00']], [['22:00', '02:00'], ['23:00', '01:00']]].map(([a, b]) => KM.chungGio?.(a, b))) === J([true, false, true, false, true]));
  const kF = (a, b) => { const r = KM.ketLuan?.({ n: 7 }, B(...a), B(b[0], b[1], b[2], 7, b[3] ?? 1e6)); return r && (KLD[r.ket_luan]?.includes(r.ly_do) ? r.ly_do : `SAI MÀU ${r.ket_luan} ${r.ly_do}`); };   // mỗi bên 7 ngày: [ly khuyến mãi, ly cả ngày, tiền, đã giảm]
  k('F4 thu thêm: phần khuyến mãi phải thêm từ nửa ly VÀ 5% một ngày, và góp ít nhất nửa số ly tăng', J([kF([70, 210, 700], [73.5, 213.5, 800]), kF([70, 210, 700], [72.8, 212.8, 800]), kF([140, 280, 700], [147, 287, 800]), kF([140, 280, 700], [146.3, 286.3, 800]), kF([70, 210, 700], [77, 224, 800]), kF([70, 210, 700], [77, 224.7, 800]), kF([70, 210, 700], [72.1, 352.1, 1400]), kF([7, 210, 700], [9.8, 212.8, 800]), kF([98, 210, 700], [102.9, 214.9, 800])])
    === J(['dong_hon', 'khong_nho', 'dong_hon', 'khong_nho', 'dong_hon', 'khac_nhieu', 'khong_nho', 'khong_nho', 'dong_hon']), J([kF([70, 210, 700], [77, 224, 800]), kF([70, 210, 700], [77, 224.7, 800])]));
  k('F5 thu ít đi: chỉ nói "khách dời" khi giờ khác mất ít nhất nửa số ly thêm; không thì là giảm nhiều quá', J([kF([140, 350, 700], [168, 378, 600]), kF([140, 350, 700], [168, 364, 600]), kF([140, 350, 700], [168, 364.7, 600]), kF([140, 350, 700], [140, 300, 600])]) === J(['giam_nhieu', 'doi_gio', 'giam_nhieu', 'khong_dong']));
  k('F5b giờ khác mất hơn gấp đôi số ly thêm, hoặc phần giảm giá không tới nửa số tiền hụt: do chuyện khác, không đổ cho khuyến mãi', J([kF([140, 350, 700], [168, 322, 600]), kF([140, 350, 700], [168, 321.3, 600]), kF([140, 350, 700], [168, 378, 600, 50]), kF([140, 350, 700], [168, 378, 600, 49]), kF([140, 350, 700], [168, 364, 600, 49]), kF([70, 350, 7000], [77, 217, 4000])]) === J(['doi_gio', 'viec_khac', 'giam_nhieu', 'viec_khac', 'viec_khac', 'viec_khac']));

  const sach = async () => { for (const b of ['pos_hoan_tien', 'pos_don_ct', 'pos_voucher_grants', 'pos_order_items', 'pos_orders', 'pos_dot_giam_mon', 'pos_dot_giam', 'pos_customer_packages', 'pos_nhat_ky_cai_dat']) await db.run(`DELETE FROM ${b}`); };
  const gv = async (s, e, on = 'true') => { for (const [kh, v] of [['flash_enabled', on], ['flash_start', s], ['flash_end', e]]) await db.run('UPDATE pos_settings SET value = ? WHERE key = ?', [v, kh]); };
  const xemF = async (ma = '') => { const { j } = await goi(`/reports/khuyen-mai?ma=${encodeURIComponent(ma)}`); return { ds: j.ds || [], chon: j.chon || {} }; },   // code gốc: 404 → rỗng, bài vẫn chạy tới cuối
     tin = (r) => J([r.ds?.map((x) => x.ma), r.chon?.ly_do, r.chon?.so_ngay]);
  const ma14 = (x, e = '17:00') => `gv:${N(x)}:14:00-${e}`, nen = async (tu, den, ly, o) => { for (let i = tu; i >= den; i--) { await don(`${N(i)}T10:00:00`, [['TRA', 4, 30000]]); await don(`${N(i)}T15:00:00`, [['TRA', ly, 30000, o]]); } };
  await db.run('PRAGMA foreign_keys = OFF');
  await sach(); await gv('14:00', '17:00'); await nkGhi(`${N(28)}T07:00:00`, 'flash_enabled', 'false'); await nen(56, 29, 1); await nen(28, 1, 4, { flash: 20000 });
  await nkGhi(`${N(14)}T09:00:00`, 'flash_end', '17:00'); await nkGhi(`${N(14)}T09:05:00`, 'flash_end', '18:00');
  const f6 = await xemF(); k('F6 chạy 28 ngày, ngày thứ 15 bấm nhầm giờ 5 phút: một nút, so đủ 28 ngày, có hiệu quả', tin(f6) === J([[ma14(28)], 'dong_hon', 28]) && f6.chon.so_ngay_so === 28, tin(f6));
  await sach(); await nkGhi(`${N(40)}T07:00:00`, 'flash_enabled', 'false'); await nkGhi(`${N(16)}T20:00:00`, 'flash_enabled', 'true'); await nkGhi(`${N(14)}T07:00:00`, 'flash_enabled', 'false'); await nen(80, 41, 1); await nen(40, 1, 4, { flash: 20000 });
  const f7 = await xemF(), f7b = await xemF(ma14(40));
  k('F7 nghỉ một ngày rồi chạy lại: lần sau không có giá thường để so → chưa nói được, không vẽ số; lần đầu vẫn có kết quả', tin(f7) === J([[ma14(14), ma14(40)], 'truoc_da_giam', 14]) && !f7.chon.ly && f7.chon.ket_luan === 'cho' && f7b.chon.ly_do === 'dong_hon', J([tin(f7), f7b.chon?.ly_do]));
  // chạy 24 ngày, nghỉ `nghi` ngày, chạy lại 28 ngày: kỳ trước chỉ lấy trong quãng nghỉ
  const nghiF = async (nghi) => { await sach(); const a = 28 + nghi; await nkGhi(`${N(a + 24)}T07:00:00`, 'flash_enabled', 'false'); await nkGhi(`${N(a + 1)}T20:00:00`, 'flash_enabled', 'true'); await nkGhi(`${N(28)}T07:00:00`, 'flash_enabled', 'false');
    await nen(a + 24, a + 1, 4, { flash: 20000 }); await nen(a, 29, 1); await nen(28, 1, 4, { flash: 20000 }); const c = (await xemF()).chon; return [c.ly_do, c.so_ngay_so, c.ly?.[0] ?? null, c.truoc?.tu ?? null]; };
  const f7c = [await nghiF(6), await nghiF(7), await nghiF(15)];
  k('F7b nghỉ 6 ngày: chưa đủ tuần giá thường; nghỉ 7 ngày: so 7 ngày; nghỉ 15 ngày: so 14 ngày, toàn ngày giá thường', J(f7c) === J([['truoc_da_giam', 0, null, null], ['dong_hon', 7, 1, N(35)], ['dong_hon', 14, 1, N(42)]]), J(f7c));
  await sach(); await nkGhi(`${N(40)}T07:00:00`, 'flash_enabled', 'false'); await nkGhi(`${N(14)}T13:00:00`, 'flash_end', '18:00'); await nen(80, 41, 1); await nen(40, 1, 4, { flash: 20000 });
  k('F8 nới giờ kết thúc (khung khác nhưng chung giờ): cũng không có giá thường để so', (await xemF()).chon.ly_do === 'truoc_da_giam');
  await sach(); await gv('14:00', '17:00'); for (const [kh, cu] of [['flash_start', '08:00'], ['flash_end', '11:00']]) await nkGhi(`${N(10)}T13:00:00`, kh, cu); await nkGhi(`${N(20)}T07:00:00`, 'flash_enabled', 'false');
  for (let i = 30; i >= 1; i--) await don(`${N(i)}T09:00:00`, [['TRA', 2, 30000, i <= 20 && i >= 10 ? { flash: 20000 } : undefined]]); for (let i = 30; i >= 1; i--) await don(`${N(i)}T15:00:00`, [['TRA', 2, 30000, i <= 10 ? { flash: 25000 } : undefined]]);
  const f9 = await xemF(), f9b = await xemF(`gv:${N(20)}:08:00-11:00`);
  k('F9 ngày đổi khung giờ nằm ở cả hai lần: tiền đã giảm chia đúng theo lúc, không đếm hai lần', f9.chon.da_giam === 10 * 10000 && f9b.chon.da_giam === 11 * 20000, J([f9.chon.da_giam, f9b.chon?.da_giam]));
  await sach(); await nkGhi(`${N(20)}T07:00:00`, 'flash_enabled', 'false'); await nen(40, 21, 1); await nen(20, 1, 4); await don(`${nay}T00:00:01`, [['TRA', 1, 30000, { flash: 20000 }]]); await don(`${N(3)}T15:00:00`, [['TRA', 1, 30000, { flash: 20000 }]], { tt: 'cancelled' });
  const f10 = await xemF(); k('F10 bật mà những ngày đem so chưa giảm đồng nào (đơn huỷ không tính): không khen', f10.chon.ly_do === 'chua_giam' && f10.chon.ket_luan === 'cho' && !f10.chon.ly && f10.chon.da_giam === 10000, J(f10.chon));
  await sach(); await nen(40, 15, 1); await nen(14, 1, 4, { flash: 20000 }); await don(`${N(35)}T15:00:00`, [['TRA', 1, 30000, { flash: 20000 }]], { tt: 'cancelled' }); await don(`${N(36)}T15:00:00`, [['TRA', 1, 30000]], { tt: 'cancelled' });
  k('F11 không có nhật ký: ngày đầu lấy theo đơn còn tính, đơn thử / đơn huỷ không kéo ngày đầu ra xa', tin(await xemF()) === J([[ma14(14)], 'dong_hon', 14]), tin(await xemF()));
  await sach(); await gv('22:00', '02:00'); await nkGhi(`${N(14)}T20:00:00`, 'flash_enabled', 'false');
  for (let i = 28; i >= 1; i--) { await don(`${N(i)}T12:00:00`, [['TRA', 2, 30000]]); const c = await don(`${N(i)}T01:59:59`, [['TRA', i <= 14 ? 3 : 1, 30000, i <= 14 ? { flash: 20000 } : undefined]]); await don(`${N(i)}T22:00:00`, [['TRA', 1, 30000]]); await don(`${N(i)}T02:00:00`, [['TRA', 1, 30000]]);
    await db.run("INSERT INTO pos_order_items (order_id, product_id, product_code, product_name, quantity, unit_price, total_price, dong_cha_id) SELECT order_id, ?, 'SEN', 'SEN', 5, 0, 0, id FROM pos_order_items WHERE order_id = ?", [mon.SEN, c]); }
  const f12 = (await xemF()).chon; k('F12 khung qua đêm 22:00 – 02:00 đếm cả hai đầu; topping không phải ly', J([f12.ly, f12.ly_ngay, f12.ly_do]) === J([[2, 4], [5, 7], 'dong_hon']), J([f12.ly, f12.ly_ngay, f12.ly_do]));
  await sach(); await gv('14:00', '17:00', 'false');
  const dotF = async (ten, tu, den, batD, ds = [mon.CUC]) => { const id = Number((await db.run("INSERT INTO pos_dot_giam (ten, tu_ngay, den_ngay, kenh, bat, tao_luc) VALUES (?, ?, ?, 'ca_hai', ?, 'x')", [ten, N(tu), N(den), batD])).lastInsertRowid); for (const m of ds) await db.run('INSERT INTO pos_dot_giam_mon (dot_id, product_id, pt) VALUES (?, ?, 20)', [id, m]); return id; };
  for (let j = 0; j < 6; j++) await dotF(`Nháp ${j}`, 5 + j, 2, 0); const dA = await dotF('Đợt thật', 20, 11, 1, [mon.CUC, mon.TAU]), dB = await dotF('Nối tiếp', 10, 1, 1), dC = await dotF('Món khác', 10, 1, 1, [mon.TRA]), dD = await dotF('Ba ngày', 60, 58, 1);
  for (let i = 40; i >= 1; i--) { await don(`${N(i)}T12:00:00`, [['CUC', i <= 20 ? 3 : 1, 30000, i <= 20 ? { dot: [i > 10 ? dA : dB, 24000] } : undefined]]); await don(`${N(i)}T13:00:00`, [['TRA', 2, 30000, i <= 10 ? { dot: [dC, 29000] } : undefined]]); }
  const f13 = await xemF(`dot:${dA}`), f13b = (await xemF(`dot:${dB}`)).chon, f13c = (await xemF(`dot:${dC}`)).chon, f13d = (await xemF(`dot:${dD}`)).chon;
  k('F13 sáu đợt nháp đã tắt không đẩy đợt thật khỏi danh sách', J(f13.ds.map((x) => x.ma)) === J([dC, dB, dA, dD].map((x) => `dot:${x}`)) && f13.chon.ly_do === 'dong_hon', J(f13.ds.map((x) => x.ten)));
  k('F14 đợt nối tiếp cùng món: không có giá thường để so; đợt món khác thì vẫn so', f13b.ly_do === 'truoc_da_giam' && f13c.ly_do === 'khong_doi' && J(f13c.tien_ngay) === J([132000, 130000]), J([f13b.ly_do, f13c.ly_do]));
  const C5 = (x) => C.cauKetLuan?.(x)?.chu || '';
  k('F15 đợt đã xong chỉ ba ngày: nói "Chỉ có 3 ngày", không hẹn "đủ 7 ngày"', f13d.ly_do === 'moi_chay' && C5(f13d) === 'Chỉ có 3 ngày giảm giá trọn vẹn. Cần ít nhất 7 ngày mới so được.' && /Mới có 4 ngày giảm giá trọn vẹn\. Đủ 7 ngày/.test(C5({ ...mau1('moi_chay'), dang_chay: true })), C5(f13d));
  // ── soát lần 2
  const dieuGV = async (ds, ht = 'true') => { await sach(); await gv('14:00', '17:00', ht); for (const [x, g, cu] of ds) await nkGhi(`${x === 0 ? nay : N(x)}T${g}:00`, 'flash_enabled', cu); }, C6x = (c) => J([c.ly_do, c.so_ngay, c.so_ngay_so, c.truoc && `${c.truoc.tu}>${c.truoc.den}`, c.sau && `${c.sau.tu}>${c.sau.den}`, c.ly?.[0] ?? null]), ng = (a, b) => `${N(a)}>${N(b)}`;
  await dieuGV([[14, '14:40', 'false']]); await nen(28, 15, 1); await nen(14, 1, 4, { flash: 20000 });
  const lan2_1 = (await xemF()).chon; k('F30 bật lần đầu lúc 14:40 (ngày đó đã giảm giá nhưng chưa trọn): không tính vào bên nào, kỳ trước toàn ngày giá thường', C6x(lan2_1) === J(['dong_hon', 13, 7, ng(21, 15), ng(13, 7), 1]), C6x(lan2_1));
  const cat = async (gio) => { await dieuGV([[40, '07:00', 'false'], [21, gio, 'true'], [14, '07:00', 'false']]); await nen(60, 41, 1); await nen(40, 22, 4, { flash: 20000 }); await nen(21, 15, 1); await nen(14, 1, 4, { flash: 20000 }); return C6x((await xemF()).chon); };
  const lan2_2 = [await cat('16:50'), await cat('14:30')];
  k('F31 lần trước tắt lúc 16:50 thì hôm đó là ngày giảm giá (còn 6 ngày giá thường, chưa so); tắt lúc 14:30 (mở nửa tiếng) thì coi như ngày thường (đủ 7)', J(lan2_2) === J([J(['truoc_da_giam', 14, 0, null, null, null]), J(['dong_hon', 14, 7, ng(21, 15), ng(14, 8), 1])]), J(lan2_2));
  const tay = []; for (let i = 21; i >= 8; i--) tay.push([i, '14:05', 'false'], [i, '17:00', 'true']); tay.push([7, '07:00', 'false']); await dieuGV(tay); await nen(42, 22, 1); await nen(21, 1, 4, { flash: 20000 });
  const lan2_3 = await xemF(); k('F32 hai tuần bật tay trễ 5 phút rồi để bật luôn: một lần chạy 21 ngày, so với trước khi có Giờ vàng', lan2_3.ds.length === 1 && C6x(lan2_3.chon) === J(['dong_hon', 21, 21, ng(42, 22), ng(21, 1), 1]), C6x(lan2_3.chon));
  await dieuGV([[14, '07:00', 'false']]); await nen(28, 15, 1); await nen(14, 2, 4); await nen(1, 1, 4, { flash: 29000 });
  k('F33 mở 14 ngày mà chỉ ngày cuối có giảm giá: chưa khen', C6x((await xemF()).chon).startsWith('["moi_chay",1,0'), C6x((await xemF()).chon));
  const nua = async (so2) => { await dieuGV([[14, '07:00', 'false']]); await nen(28, 15, 1); for (let i = 14; i >= 1; i--) await nen(i, i, 4, i > 14 - so2 ? { flash: 20000 } : undefined); return (await xemF()).chon.ly_do; };
  const lan2_5 = [await nua(7), await nua(6)]; k('F34 ít nhất nửa số ngày bán phải có khách mua giá giảm: 7 / 14 được, 6 / 14 chưa', J(lan2_5) === J(['dong_hon', 'chua_giam']), J(lan2_5));
  const it = async (ban) => { await dieuGV([[21, '07:00', 'false']]); await nen(42, 22, 1); await nen(21, 22 - ban, 4, { flash: 20000 }); return (await xemF()).chon.ly_do; };
  const lan2_6 = [await it(15), await it(14)]; k('F35 mỗi bên phải bán ít nhất 7 phần 10 số ngày: 15 / 21 được, 14 / 21 chưa', J(lan2_6) === J(['dong_hon', 'sau_it']), J(lan2_6));
  await dieuGV([[0, '00:00', 'false']]); await nen(9, 1, 1); const lan2_7 = await xemF(), lan2_7m = CM['/khuyen-mai'] ? (await CM['/khuyen-mai'](csdl, {}))[0] : {};
  k('F36 vừa bật hôm nay: có trong danh sách, ngày cuối để trống, chưa nói được', J([lan2_7.ds[0]?.tu, lan2_7.ds[0]?.den, lan2_7.ds[0]?.dang_chay, lan2_7.chon.ly_do, lan2_7m.den_ngay]) === J([nay, null, true, 'moi_chay', null]) && /Chưa có ngày nào/.test(C.cauKetLuan?.(lan2_7.chon)?.chu || ''), J([lan2_7.chon, lan2_7m]));
  await sach(); await gv('14:00', '17:00', 'false'); const bay = []; for (let j = 0; j < 7; j++) bay.push(await dotF(`Đợt ${j}`, 7 + j * 7, 1 + j * 7, 1));
  for (let i = 60; i >= 1; i--) await don(`${N(i)}T12:00:00`, [['CUC', 2, 30000, i <= 49 ? { dot: [bay[Math.floor((i - 1) / 7)], 24000] } : undefined]]);
  const lan2_8 = await xemF(`dot:${bay[5]}`); k('F37 mỗi loại sáu dòng gần nhất; đợt thứ bảy không hiện nhưng vẫn làm đợt thứ sáu hết giá thường để so', J(lan2_8.ds.map((x) => x.ma)) === J(bay.slice(0, 6).map((x) => `dot:${x}`)) && lan2_8.chon.ma === `dot:${bay[5]}` && lan2_8.chon.ly_do === 'truoc_da_giam', J([lan2_8.ds.map((x) => x.ten), lan2_8.chon.ly_do]));
  await sach(); const dNay = await dotF('Đang chạy', 7, 0, 1); await db.run('UPDATE pos_dot_giam SET den_ngay = ? WHERE id = ?', [cn(nay, 5), dNay]);
  for (let i = 14; i >= 1; i--) await don(`${N(i)}T12:00:00`, [['CUC', i <= 7 ? 3 : 1, 30000, i <= 7 ? { dot: [dNay, 24000] } : undefined]]); await don(`${nay}T00:00:01`, [['CUC', 50, 30000, { dot: [dNay, 24000] }]]);
  const lan2_9 = await xemF(); k('F38 đợt đang chạy: hôm nay vào "đã giảm", không vào số đem so', J([lan2_9.chon.ly, lan2_9.chon.sau, lan2_9.chon.da_giam, lan2_9.chon.dang_chay]) === J([[1, 3], { tu: N(7), den: N(1) }, 7 * 3 * 6000 + 50 * 6000, true]), J(lan2_9.chon));
  await sach(); for (const x of [89, 90]) { const o = await don(`${N(x)}T12:00:00`, [['CUC', 1, 30000]], { giam: 1000, ct: 1000 }); await db.run("INSERT INTO pos_don_ct (order_id, chuong_trinh_id, ten_ct, sdt, ky, luc) VALUES (?, ?, 'Học sinh giỏi', '', ?, 'x')", [o, ctId, `c${o}`]); }
  k('F39 chương trình tính 90 ngày kể cả hôm nay: đơn 89 ngày trước vào, 90 ngày trước không', (await xemF()).chon.so_don === 1);
  const LO = ['mon', 'id', 'tron_tu', 'tron_den', 'sach', 'chan', 'luc', 'ngay_chung', 'cuaMinh']; k('F40 không trường nội bộ nào lọt ra màn', !!r0.j.chon && [...r0.j.ds, r0.j.chon, ...lan2_8.ds, lan2_8.chon].every((x) => !LO.some((y) => y in x)));

  // gói tính khi khách lấy: mua gói 300.000 / 10 ly ngoài kỳ so, lấy 7 ly trong kỳ "sau"
  await sach(); await gv('14:00', '17:00'); await nkGhi(`${N(7)}T07:00:00`, 'flash_enabled', 'false'); for (let i = 14; i >= 1; i--) await don(`${N(i)}T15:00:00`, [['TRA', i <= 7 ? 2 : 1, 30000, i <= 7 ? { flash: 20000 } : undefined]]);
  await db.run("INSERT OR IGNORE INTO pos_packages (id, code, name, price, total_qty) VALUES (77, 'G77', 'Gói 77', 300000, 10)");
  const mua = await don(`${N(30)}T12:00:00`, [[-77, 1, 300000]], { sdt: '0911000005' }), cp = Number((await db.run("INSERT INTO pos_customer_packages (customer_phone, package_id, order_id, total_qty, delivered_qty, status) VALUES ('0911000005', 77, ?, 10, 7, 'active')", [mua])).lastInsertRowid);
  for (let i = 7; i >= 1; i--) { const o = await don(`${N(i)}T12:00:00`, [['TRA', 1, 0]], { sdt: '0911000005' }); await db.run('UPDATE pos_orders SET customer_package_id = ? WHERE id = ?', [cp, o]); }
  const f16 = (await xemF()).chon; k('F16 gói tính tiền khi khách lấy: 30.000 → 40.000 + 30.000 mỗi ngày', J(f16.tien_ngay) === J([30000, 70000]) && J(f16.ly_ngay) === J([1, 3]), J([f16.tien_ngay, f16.ly_ngay]));

  // chương trình / voucher: hoàn tiền, khách mới, hai hộ
  await sach(); await gv('14:00', '17:00', 'false');
  const gan = async (o, sdt, ct2 = ctId) => db.run("INSERT INTO pos_don_ct (order_id, chuong_trinh_id, ten_ct, sdt, ky, luc) VALUES (?, ?, 'Học sinh giỏi', ?, ?, ?)", [o, ct2, sdt, `k${o}`, `${N(5)}T12:00:00`]), hoanF = async (o, tien, tt) => { await db.run("INSERT INTO pos_hoan_tien (order_id, yeu_cau_id, ma_don, ngay_ban, so_tien, cach, nguoi, luc) VALUES (?, ?, 'x', ?, ?, 'tien_mat', 'a', ?)", [o, 1000 + o * 10 + (tien % 10), N(5), tien, `${N(4)}T18:00:00`]); if (tt) await db.run("UPDATE pos_orders SET status = 'refunded' WHERE id = ?", [o]); };
  const donCT = async (sdt, o = {}) => { const id = await don(`${N(5)}T12:00:00`, [['CUC', 1, 30000]], { giam: 10000, ct: 10000, sdt, ...o }); await gan(id, sdt); return id; };
  const h1F = await donCT('0911000011'), h2F = await donCT('0911000012', { ship: 15000 }), h3F = await donCT('0911000013'); await donCT('0911000014', { giam: 30000, ct: 30000 });
  await hoanF(h1F, 20000, true); await hoanF(h2F, 5000); await hoanF(h3F, 19999);
  await don(`${N(9)}T12:00:00`, [['CUC', 1, 30000]], { sdt: '0911000012', ho: 2 }); await don(`${N(9)}T12:00:00`, [['CUC', 1, 30000]], { sdt: '0911000013', tt: 'cancelled' });   // 12 từng mua ở hộ kia → khách cũ; 13 chỉ có đơn huỷ → khách mới
  const f17 = (await xemF(`ct:${ctId}`)).chon; k('F17 trừ tiền đã hoàn: bốn đơn, một đơn hoàn hết không đếm; khách trả 17.143 (hoàn 5.000 của đơn 35.000 gồm phí giao → 2.857 là tiền món) + 1 + 0; đã tặng 50.000; khách mới tính cả quán, đơn huỷ không làm thành khách cũ', J([f17.so_don, f17.khach_tra, f17.da_giam, f17.khach_moi]) === J([3, 17144, 50000, 2]), J(f17));
  const ct2F = Number((await db.queryOne('SELECT id FROM pos_chuong_trinh WHERE id <> ? ORDER BY id LIMIT 1', [ctId]))?.id || ctId + 1), oH2 = await don(`${N(5)}T12:00:00`, [['CUC', 1, 30000]], { ho: 2, ct: 1000, giam: 1000 }); await gan(oH2, '', ct2F);
  const m2F = Number((await db.run("INSERT INTO pos_mau_voucher (ten, kieu, gia_tri, han_ngay, tao_luc) VALUES ('Chỉ hộ hai', 'tien', 10000, 30, 'x')")).lastInsertRowid); await db.run("INSERT INTO pos_voucher_grants (code, customer_phone, status, used_order_id, used_at, mau_id, so_tien_giam) VALUES ('V9', '', 'used', ?, ?, ?, 1000)", [oH2, `${N(5)}T12:00:00`, m2F]);
  k('F18 chương trình, voucher chỉ dùng ở hộ kia: không hiện ở hộ đang bán', J((await xemF()).ds.map((x) => x.ma)) === J([`ct:${ctId}`]), J((await xemF()).ds));
  await db.run('UPDATE pos_ho_kd SET dang_dung = 0 WHERE id = 2'); let dem = 0, dinhF = 0; const sqlF = [];   // dinhF: mấy khuyến mãi đang được tính cùng lúc (mỗi cái đúng một câu này)
  const csdlF = { ...csdl, query: async (...a) => { const dau = /SUM\(o\.flash_discount\) AS n| y\.hoan/.test(a[0]) ? 1 : 0; sqlF.push(a[0]); dem += dau; dinhF = Math.max(dinhF, dem); await new Promise((ok) => setTimeout(ok, 2)); try { return await db.query(...a); } finally { dem -= dau; } } };
  await gv('14:00', '17:00'); await nkGhi(`${N(14)}T07:00:00`, 'flash_enabled', 'false'); await nen(28, 15, 1); await nen(14, 1, 2, { flash: 20000 });
  const f19 = CM['/khuyen-mai'] ? await CM['/khuyen-mai'](csdlF, {}) : [];
  k('F19 Linh Mai: hộ đã tắt vẫn có số; lịch Giờ vàng và đợt giảm đọc MỘT lần cho hai hộ; đọc cùng lúc, có trần', J(f19.map((x) => x.ma)) === J([`km:1:${ma14(14)}`, `km:1:ct:${ctId}`, `km:2:${ma14(14)}`, `km:2:ct:${ct2F}`, `km:2:vc:${m2F}`]) && sqlF.filter((x) => /FROM pos_nhat_ky_cai_dat/.test(x)).length === 1 && sqlF.filter((x) => /FROM pos_dot_giam WHERE he_so/.test(x)).length === 1 && dinhF === 5, J([f19.map((x) => x.ma), dinhF]));
  let cung = 0, maxC = 0; const CL = thuNap('chimai', 'baoCaoBan.js').cungLuc, f20 = CL ? await CL([5, 1, 4, 2, 3, 1, 1, 2, 9, 3], 3, async (x) => { cung++; maxC = Math.max(maxC, cung); await new Promise((ok) => setTimeout(ok, x)); cung--; return x * 2; }) : null;
  k('F20 chạy cùng lúc không quá trần, trả đúng thứ tự; danh sách rỗng', maxC === 3 && J(f20) === J([10, 2, 8, 4, 6, 2, 2, 4, 18, 6]) && J(await CL([], 3)) === '[]', J([maxC, f20]));

  const ten = (x) => kg([{ ten: x, tu: 0, den: 4 }]);
  k('F21 tên buổi chỉ có ký tự vô hình → coi như trống; lẫn vào thì bỏ đi', ['\u200b', '\u2800', '\u3164 \u200d', '\u202e'].every((x) => /phải có tên/.test(ten(x)?.loi || '')) && ten('Kh\u200buya\n muộn\u202e')?.khung?.[0].ten === 'Khuya muộn', J(ten('Kh\u200buya\n muộn\u202e')));
  const TT = thuNap('bao_cao', 'tinh.js'), dongCB = [7, 14, 21, 28].map((d) => ({ ngay: cn('2026-12-30', -d), mon_id: 1, ten: 'Tàu hũ', gio: 2, ly: 8 })), cb = (K) => TT.chuanBi({ mai: '2026-12-30', dong: dongCB, lamSan: new Set([1]), K })[0] || {};
  k('F22 buổi mở từ 0 giờ: không có "trước 0 giờ"; mở từ 1 giờ thì có', cb([{ ten: 'Khuya', tu: 0, den: 4 }]).truoc_gio === null && cb([{ ten: 'Khuya', tu: 1, den: 4 }]).truoc_gio === 1);
  // gợi ý theo khung đã sửa: 28 ngày bán 12 giờ nhiều, 20 giờ ít
  await sach(); await gv('14:00', '17:00', 'false'); for (let i = 28; i >= 1; i--) { await don(`${N(i)}T12:00:00`, [['TRA', 9, 30000]]); await don(`${N(i)}T20:00:00`, [['TRA', 1, 30000]]); }
  await db.run('UPDATE pos_products SET is_active = 1');
  const cot = (await db.query("SELECT name, type, \"notnull\" AS nn, dflt_value AS d FROM pragma_table_info('kho_san_pham')")).filter((c) => c.nn && c.d === null && c.name !== 'id'), gtF = { pos_product_id: mon.TRA, kieu: 'lam_san' }; for (const c of cot) if (!(c.name in gtF)) gtF[c.name] = /INT|REAL/i.test(c.type) ? 1 : 'x';
  await db.run(`INSERT OR REPLACE INTO kho_san_pham (${Object.keys(gtF)}) VALUES (${Object.keys(gtF).map(() => '?')})`, Object.values(gtF));
  await goi('/reports/khung-gio', chu, { khung: [{ ten: 'Cao điểm', tu: 12, den: 13 }, { ten: 'Muộn', tu: 20, den: 21 }] });
  const f23 = (await goi(Q)).j.goi_y || {}; k('F23 gợi ý dùng khung chủ quán đã sửa', J([f23.buoi_vang?.khung, f23.buoi_vang?.ly_gio, f23.buoi_vang?.ly_gio_dong, f23.chuan_bi?.[0]?.khung, f23.chuan_bi?.[0]?.truoc_gio]) === J([1, 1, 9, 0, 12]), J(f23));

  k('F24 ô chương trình: chưa có đơn, khách trả không hơn phần tặng → không xanh', () => C.cauLuot({ so_don: 0 }).kieu === 'cho' && C.cauLuot({ so_don: 1, khach_tra: 0, da_giam: 30000, khach_moi: 0 }).kieu === 'cho' && C.cauLuot({ so_don: 1, khach_tra: 30000, da_giam: 30000, khach_moi: 0 }).kieu === 'cho' && C.cauLuot({ so_don: 1, khach_tra: 30001, da_giam: 30000, khach_moi: 0 }).kieu === 'tot' && ve({ d: { ds: [c5], chon: { ...c5, khach_tra: 0 } }, chon() {} }).includes('km-kl cho'));
  k('F25 câu chữ khớp số đang hiện: bán thêm 0,3 ly thì nói "chỉ bán thêm 0,3 ly", không nói "không bán nhiều hơn"; tăng ở giờ khác / món khác nói đúng chỗ', () => /khung giờ này chỉ bán thêm 0,3 ly/.test(C5({ ...mau1('khong_nho'), ly: [10, 10.3] })) && /khung giờ này không bán được nhiều hơn/.test(C5({ ...mau1('khong_nho'), ly: [10, 9] })) && /chủ yếu ở giờ khác/.test(C5(mau1('khac_nhieu'))) && /chủ yếu ở món khác/.test(C5(mau1('khac_nhieu', 'dot_giam'))) && /không bù được/.test(C5(mau1('giam_nhieu'))) && !/dời|đổi từ/.test(C5(mau1('giam_nhieu'))));
  const rong = thanD && { ...thanD, mon: [], ly: 0, khung: thanD.khung_gio.map(() => ({ ly: 0, tien: 0 })), ngoai: { ly: 0, tien: 0 }, topping: [] };
  k('F26 khoảng ngày chưa bán ly nào: chủ quán vẫn có nút "Sửa giờ"', () => { const a = veSua.than({ d: rong, ky: { nut: '7days', tu: N(3), den: N(1) }, chonKy: '', taiLai() {} }), b = veSua.than({ d: rong, ky: { nut: '7days', tu: N(3), den: N(1) }, chonKy: '' }); return a.includes('chưa bán ly nào') && a.includes('Sửa giờ') && !b.includes('Sửa giờ'); });
  // bấm thật vào cây màn hình: thay hook của React và cửa máy chủ bằng bản giả
  let M = {};
  try {
    const gia = { react: `const R = require(${J(path.join(GOC, 'client', 'node_modules', 'react'))}); const st = (v) => { const x = typeof v === 'function' ? v() : v; return [x === null && globalThis.__d ? globalThis.__d : x, (v2) => { globalThis.__dat?.push(v2); }]; }; module.exports = { ...R, useState: st, useEffect() {}, useLayoutEffect() {}, useRef: (v) => ({ current: v }), useContext: () => ({ user: globalThis.__ai }), useSyncExternalStore: (a, g) => g(), useMemo: (f) => f(), useCallback: (f) => f };`,
      api: 'export const api = {}, authApi = {}; export const reportsApi = { luuKhungGio: async (x) => { globalThis.__gui.push(x); } }; export default {};' };
    const kq = await require(path.join(GOC, 'client', 'node_modules', 'esbuild')).build({ stdin: { contents: `export { default as Sua } from ${J(path.join(SRC, 'pages', 'BaoCao', 'SuaKhung.jsx'))}; export { default as Man } from ${J(path.join(SRC, 'pages', 'BaoCao', 'MonNguoiBan.jsx'))}; export { ThanMon } from ${J(path.join(SRC, 'pages', 'BaoCao', 'MonNguoiBan.jsx'))}; export { default as KM } from ${J(path.join(SRC, 'pages', 'BaoCao', 'KhuyenMai.jsx'))};`, resolveDir: path.join(GOC, 'client'), loader: 'js' },
      bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, logLevel: 'silent', loader: { '.css': 'empty' },
      plugins: [{ name: 'gia', setup(b) { b.onResolve({ filter: /^react$/ }, (a) => (a.namespace === 'gia' ? undefined : { path: 'react', namespace: 'gia' })); b.onResolve({ filter: /utils\/api(\.js)?$/ }, () => ({ path: 'api', namespace: 'gia' })); b.onLoad({ filter: /.*/, namespace: 'gia' }, (a) => ({ contents: gia[a.path], loader: 'js', resolveDir: path.join(GOC, 'client') })); } }] });
    const mo3 = { exports: {} }; new Function('module', 'exports', 'require', 'localStorage', 'window', 'sessionStorage', kq.outputFiles[0].text)(mo3, mo3.exports, require, { getItem: () => null, setItem() {}, removeItem() {} }, { addEventListener() {}, dispatchEvent() {} }, { getItem: () => null, setItem() {} }); M = mo3.exports;
  } catch (e) { M = { loi: e.message }; }
  const duyet = (e, ra2 = []) => { if (Array.isArray(e)) e.forEach((x) => duyet(x, ra2)); else if (e && typeof e === 'object') { ra2.push(e); duyet(e.props?.children, ra2); } return ra2; }, chuCua = (e) => [].concat(e.props?.children ?? []).join('');
  globalThis.__gui = []; const kh2 = [{ ten: 'Sáng', tu: 8, den: 11 }, { ten: 'Khuya', tu: 22, den: 24 }], nut = (ten2) => duyet(M.Sua?.({ khung: kh2, dong() {}, xong() {} })).find((x) => x.type === 'button' && chuCua(x) === ten2);
  await nut('Lưu')?.props.onClick(); await nut('Về như ban đầu')?.props.onClick();
  k('F27 bấm "Lưu" gửi đúng các buổi đang sửa; "Về như ban đầu" mới gửi trống', J(globalThis.__gui) === J([kh2, null]), J([globalThis.__gui, M.loi]));
  const cay = duyet(M.Sua?.({ khung: kh2, dong() {}, xong() {} })), chon = cay.find((x) => x.type === 'select');
  globalThis.__dat = []; cay.find((x) => x.props?.['aria-label'] === 'Bỏ Sáng')?.props.onClick(); nut('Thêm buổi')?.props.onClick(); let taiLaiF = 0, dongF = 0;
  await duyet(M.Sua?.({ khung: kh2, dong() { dongF++; }, xong() { taiLaiF++; } })).find((x) => x.type === 'button' && chuCua(x) === 'Lưu')?.props.onClick();
  k('F27b bỏ đúng buổi được bấm; "Thêm buổi" nối sau buổi cuối; chọn được 0 đến 24 giờ; lưu xong thì đóng bảng và tải lại báo cáo', () => J(globalThis.__dat.filter(Array.isArray).slice(0, 2).map((d) => d.map((x) => [x.ten, x.tu, x.den]))) === J([[['Khuya', 22, 24]], [['Sáng', 8, 11], ['Khuya', 22, 24], ['', 23, 24]]]) && duyet(chon).filter((x) => x.type === 'option').map((x) => x.props.value).join() === Array.from({ length: 25 }, (_, h) => h).join() && taiLaiF === 1 && dongF === 1, J([globalThis.__dat, taiLaiF, dongF]));
  const manCua = (role) => { globalThis.__ai = { role }; globalThis.__d = null; return duyet(M.Man?.()); }, suaDuoc = (role) => !!manCua(role).find((x) => x.type === M.ThanMon)?.props.taiLai;
  k('F28 màn có thẻ Khuyến mãi; chỉ chủ quán có nút sửa (quản lý, nhân viên không)', () => manCua('owner').some((x) => x.type === M.KM) && suaDuoc('owner') && !suaDuoc('manager') && !suaDuoc('staff'), M.loi);
  k('F29 thẻ Khuyến mãi đang tải thì nói đang tải, không để trống', () => JSON.stringify(M.KM()).includes('Đang tải'));
  sv.close();
}
main().catch((e) => k('bài chạy được tới cuối', false, e.stack)).finally(() => { ra(`\nBAOCAO-KM-1: ${dat} đạt · ${hong} hỏng`); process.exit(hong ? 1 : 0); });
