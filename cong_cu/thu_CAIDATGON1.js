#!/usr/bin/env node
/**
 * CAI-DAT-GON-1 — trang Cài đặt kiểu danh sách: 8 nhóm, mỗi mục nói đang đặt thế nào, hộ kinh doanh + kết nối Linh Mai là mục kín.
 *   node cong_cu/thu_CAIDATGON1.js [--goc <kho>]
 * BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ. Máy chủ: database.js thật trên kho TẠM (ketNoiKho giả, P8), route Cài đặt thật.
 */
const fs = require('fs'), os = require('os'), path = require('path');
const NHA = path.join(__dirname, '..'), iG = process.argv.indexOf('--goc');
const GOC = path.resolve(iG > 0 ? process.argv[iG + 1] : NHA), SRC = path.join(GOC, 'client', 'src');
const TAM = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_cdg1_')), KHO = path.join(TAM, 'kho.db');
const kn = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[kn] = { id: kn, filename: kn, loaded: true, exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + KHO } }), diaChiSX: () => '', FILE_THU: KHO } };
process.env.JWT_SECRET = 'thu_cdg1_' + process.pid + Date.now(); process.env.KH_JWT_SECRET = process.env.JWT_SECRET + 'k';
let dat = 0, hong = 0;
const ra = console.log.bind(console), loi = [];
console.log = console.warn = () => {}; console.error = (...a) => loi.push(a.join(' '));
const k = (ten, ok, ct = '') => { if (ok) { dat++; ra('  ✓ ' + ten); } else { hong++; ra('  ✗ ' + ten + (ct === '' ? '' : '  — ' + String(typeof ct === 'string' ? ct : JSON.stringify(ct)).slice(0, 320))); } };
const muc = async (ten, f) => { ra('\n' + ten); try { await f(); } catch (e) { k(`${ten}: mục chạy hết`, false, String(e.message).replace(/\n/g, ' | ')); } };
const doc = (...p) => fs.readFileSync(path.join(SRC, ...p), 'utf8');
const KIN = /hộ kinh doanh|đổi hộ|chuyển hộ|linh mai|chi mai/i;
// Mọi đường mở được từ trang Cài đặt TRƯỚC việc này (main eb74654d) + quyền — chép tay, không sinh từ tệp đang thử
const CU = { '/discount-codes': 'manage_promotions', '/settings?the=flash': 'manage_settings', '/settings?the=dotGiam': 'manage_settings', '/settings?the=chuongTrinh': 'manage_promotions', '/settings?the=tiers': 'manage_promotions',
  '/settings?the=loyalty': 'manage_promotions', '/settings?the=goiNap': 'manage_products', '/settings?the=danhGia': 'qt_hoa_don', '/settings?the=appKh': 'chi_chu_quan|qt_hoa_don|qt_ban_khong_kiem|qt_thong_bao|qt_xoa_tk_khach',
  '/settings?the=quangCao': 'manage_settings', '/thong-bao': 'gui_thong_bao_khach', '/settings?the=nhanMon': 'chi_chu_quan|qt_hoa_don', '/settings?the=nhuCau': 'chi_chu_quan', '/settings?the=coLy': 'chi_chu_quan',
  '/settings?the=kenh': 'manage_products', '/invoice-settings': 'manage_settings', '/settings?the=manKhach': 'manage_settings', '/settings?the=amThanh': 'manage_settings', '/settings?the=gioHoatDong': 'manage_settings',
  '/settings?the=giaoHang': 'manage_settings', '/settings?the=users': 'manage_users', '/settings?the=permissions': 'chi_chu_quan', '/nhat-ky-hoat-dong': 'chi_chu_quan', '/nhat-ky-cai-dat': 'xem_nhat_ky_cai_dat',
  '/settings?the=pin': 'chi_chu_quan', '/settings?the=backup': 'export_data', '/trang-thai-quan': 'chi_chu_quan' };   // BAN-THAT-2: '/don-thu' bỏ khỏi trang — nút "Bán thật" ở Trạng thái quán thay
const NHOM = { 'Khuyến mãi': ['Mã giảm giá', 'Giờ vàng', 'Đợt giảm giá', 'Chương trình'], 'Khách & thẻ': ['Hạng thành viên', 'Điểm & quà', 'Gói nạp tiền', 'Đánh giá Google'],
  'App & tin nhắn': ['App khách hàng', 'Quảng cáo', 'Gửi thông báo', 'Chữ gửi khách'], 'Món bán': ['Nhãn món', 'Nhu cầu món', 'Cỡ ly', 'Bán trên sàn'], 'Máy ở quầy': ['In bill & tem', 'Trạm in', 'Màn khách', 'Âm thanh'],
  'Quán': ['Thông tin & giờ mở', 'Trạng thái quán', 'Giao hàng'], 'Nhân viên': ['Tài khoản', 'Ai được làm gì', 'Nhật ký hoạt động', 'Nhật ký Cài đặt'], 'An toàn & dữ liệu': ['PIN chủ quán', 'Sao lưu'] };

(async () => {
  let sv;
  await muc('A. Máy chủ: GET /settings/tom-tat', async () => {
    const express = require(path.join(NHA, 'node_modules', 'express')), jwt = require(path.join(NHA, 'node_modules', 'jsonwebtoken'));
    const db = require(path.join(GOC, 'server', 'database.js')); await db.initDatabase();
    const { getNow, truGiay } = require(path.join(GOC, 'server', 'utils', 'helpers.js'));
    const app = express(); app.use(express.json()); app.use('/s', require(path.join(GOC, 'server', 'routes', 'settings.js'))); app.use('/ho', require(path.join(GOC, 'server', 'ho', 'duong.js')));
    sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
    const dt = (key, v) => db.run('INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [key, v, getNow()]);
    const chu = (await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' LIMIT 1")).id;
    const them = async (ten, role) => (await db.run('INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, ?, ?, ?, 1)', [ten, 'x', ten, role]), (await db.queryOne('SELECT id FROM pos_users WHERE username = ?', [ten])).id);
    const ql = await them('ql_cdg1', 'manager'), nv = await them('nv_cdg1', 'staff');
    await db.run("DELETE FROM pos_permissions WHERE role IN ('manager', 'staff') AND permission = 'manage_settings'");
    await db.run("INSERT INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'manage_settings', 1), ('staff', 'manage_settings', 0)");
    const goi = async (id) => { const r = await fetch(`http://127.0.0.1:${sv.address().port}/s/tom-tat`, { headers: id ? { Authorization: 'Bearer ' + jwt.sign({ userId: id }, process.env.JWT_SECRET) } : {} }); const tho = await r.text(); return { st: r.status, tho, d: JSON.parse(tho).data }; };
    let r = await goi(null); k('A1 không đăng nhập → 401', r.st === 401, r);
    r = await goi(nv); k('A2 không có quyền Cài đặt quán → rỗng (trang vẫn mở được)', r.st === 200 && JSON.stringify(r.d) === '{}', r);
    const CHUNG = ['maGiam', 'chuongTrinh', 'goiNap', 'quangCao', 'nhuCau', 'coLy', 'manKhach', 'flash', 'loyalty', 'gioHoatDong', 'dotGiam', 'tiers', 'nhanMon', 'kenh', 'danhGia', 'giaoHang', 'tramIn'], RIENG = ['users', 'pin', 'backup', 'trangThaiQuan'];
    const ten = (d) => Object.keys(d || {}).sort().join();
    r = await goi(ql); k('A3 quản lý có quyền: đúng 17 phần chung, KHÔNG có bốn phần của chủ quán', ten(r.d) === [...CHUNG].sort().join(), ten(r.d));
    r = await goi(chu); k('A4 chủ quán: 17 phần chung + 4 phần riêng', ten(r.d) === [...CHUNG, ...RIENG].sort().join(), ten(r.d));
    k('A5 quán mới dựng: PIN chưa đặt, chưa tự sao lưu → đánh dấu cần để ý; trạm in chưa bật thì không', r.d.pin.xau === true && r.d.backup.chu === 'Chưa tự sao lưu' && r.d.backup.xau === true && r.d.tramIn === 'Chưa bật', r.d);
    k('A5b giờ mở: chưa đặt → nói chưa đặt, không bịa giờ', r.d.gioHoatDong === 'Chưa đặt giờ' && r.d.flash === 'Đang tắt' && r.d.trangThaiQuan === 'Đang bán thật', r.d);

    await dt('flash_enabled', 'true'); await dt('flash_start', '14:00'); await dt('flash_end', '16:00'); await dt('loyalty_enabled', 'true'); await dt('loyalty_earn_per_amount', '10000');
    await db.run('DELETE FROM pos_discount_codes'); const ma = (c, bat, den, tu = null, tran = 0, dung = 0) => db.run("INSERT INTO pos_discount_codes (code, discount_type, discount_value, is_active, valid_to, valid_from, usage_limit, used_count) VALUES (?, 'percent', 10, ?, ?, ?, ?, ?)", [c, bat, den, tu, tran, dung]);
    const nay = getNow().slice(0, 10), mai = truGiay(-86400).slice(0, 10), qua = truGiay(86400).slice(0, 10);
    await ma('A', 1, null); await ma('B', 1, nay); await ma('B2', 1, mai + 'T00:00:00'); await ma('C', 1, qua); await ma('D', 0, null);
    await ma('E', 1, null, nay); await ma('F', 1, null, mai); await ma('V1', 1, null, null, 1, 1); await ma('V2', 1, null, null, 2, 1);
    await db.run('UPDATE pos_nhan_mon SET hien = 0'); await db.run('UPDATE pos_nhan_mon SET hien = 1 WHERE id IN (SELECT id FROM pos_nhan_mon ORDER BY thu_tu, id LIMIT 3)');
    const nhan = (await db.query('SELECT ten FROM pos_nhan_mon WHERE hien = 1 ORDER BY thu_tu, id')).map((x) => x.ten);
    await db.run('INSERT OR IGNORE INTO pos_tram_in (id) VALUES (1)'); await db.run("UPDATE pos_tram_in SET ma_bam = 'BAM_BI_MAT', bao_luc = ? WHERE id = 1", [getNow()]);
    await dt('khoa_sao_luu_pos', JSON.stringify({ ma_bam: 'BAM_BI_MAT', tao_luc: getNow(), tao_boi: 'x', lay_luc: getNow(), lay_co: 1 }));
    r = await goi(chu); let d = r.d;
    k('A6 giờ vàng bật → đúng khung giờ; tích điểm bật', d.flash === '14:00 – 16:00' && d.loyalty === 'Đang tích điểm', d);
    await dt('loyalty_earn_per_amount', '0'); const d0 = (await goi(chu)).d.loyalty; await dt('loyalty_earn_per_amount', '10000'); await dt('loyalty_enabled', 'false');
    k('A6b "tiền mỗi điểm" = 0, hoặc tắt công tắc → Đang tắt (cùng luật với lúc bán)', d0 === 'Đang tắt' && (await goi(chu)).d.loyalty === 'Đang tắt', d0);
    k('A7 mã: không hạn, hết hạn HÔM NAY / ngày mai, bắt đầu hôm nay, còn lượt thì đếm; hết hạn hôm qua, đã tắt, mai mới bắt đầu, voucher dùng hết lượt thì không → 5', d.maGiam === '5 mã đang bật', d.maGiam);
    k('A8 nhãn: hai tên đầu rồi "+n"', d.nhanMon === `${nhan[0]} · ${nhan[1]} +1`, d.nhanMon);
    k('A9 trạm in đang báo → Đang chạy; sao lưu vừa lấy → ngày giờ, không đỏ', d.tramIn === 'Đang chạy' && /^\d\d\/\d\d lúc \d{1,2}:\d\d$/.test(d.backup), d);
    await db.run('UPDATE pos_tram_in SET bao_luc = ? WHERE id = 1', [truGiay(3600)]); await dt('khoa_sao_luu_pos', JSON.stringify({ ma_bam: 'BAM_BI_MAT', tao_luc: truGiay(9e5), tao_boi: 'x', lay_luc: truGiay(5e5), lay_co: 1 }));
    await db.run("UPDATE pos_ho_kd SET ten_ho_kd = 'HO_KIN_MOT'"); await db.run("INSERT INTO pos_pin_chu_quan (id, pin_bam, sai, dat_boi, dat_luc) VALUES (1, '$2b$10$BAM_BI_MAT', 0, 'x', ?) ON CONFLICT(id) DO UPDATE SET pin_bam = excluded.pin_bam", [getNow()]);
    r = await goi(chu); d = r.d;
    const lich = (x) => dt('gio_hd_lich', JSON.stringify(Object.fromEntries([2, 3, 4, 5, 6, 7, 8].map((t) => [t, x]))));
    await lich({ mo: '07:30', dong: '22:00' }); const gio1 = (await goi(chu)).d.gioHoatDong; await lich({ nghi: true }); const gio2 = (await goi(chu)).d.gioHoatDong;
    await dt('gio_hd_lich', '{hong'); const gio3 = (await goi(chu)).d.gioHoatDong; await dt('gio_hd_lich', ''); await dt('gio_hd_ngay_nghi', JSON.stringify([{ ngay: nay, ly_do: 'x' }])); const gio4 = (await goi(chu)).d.gioHoatDong;
    await dt('gio_hd_ngay_nghi', '[]');
    k('A9b giờ mở hôm nay theo lịch; ngày nghỉ nói nghỉ (cả khi chưa đặt lịch); lịch hỏng = chưa đặt, không nói nghỉ', gio1 === 'Hôm nay 7:30 – 22:00' && gio2 === 'Hôm nay nghỉ' && gio3 === 'Chưa đặt giờ' && gio4 === 'Hôm nay nghỉ', [gio1, gio2, gio3, gio4]);

    // A14 — từng phần: một thứ đang dùng + một thứ đã tắt / đã hết → chỉ nói thứ đang dùng
    for (const [b, c] of [['pos_chuong_trinh', 'dang_bat'], ['pos_goi_nap', 'is_active'], ['pos_quang_cao', 'bat'], ['pos_nhu_cau', 'hien'], ['pos_co_ly', 'hien'], ['pos_membership_tiers', 'is_active'], ['pos_kenh', 'bat'], ['pos_dot_giam', 'bat']]) await db.run(`UPDATE ${b} SET ${c} = 0`);
    d = (await goi(chu)).d;
    k('A14 tắt hết: mỗi phần nói không có', d.chuongTrinh === 'Không có' && d.goiNap === 'Chưa có gói' && d.quangCao === 'Chưa có' && d.nhuCau === 'Chưa có' && d.coLy === 'Một cỡ' && d.tiers === 'Chưa có hạng' && d.kenh === 'Chưa bật' && d.dotGiam === 'Không có đợt nào'
      && d.manKhach === 'Chưa ghép máy' && d.danhGia === 'Đang tắt' && d.giaoHang === 'Chưa đặt điểm lấy', d);
    const now = getNow(), ct = (await db.query('SELECT id FROM pos_chuong_trinh ORDER BY id LIMIT 3')).map((x) => x.id);
    await db.run('UPDATE pos_chuong_trinh SET dang_bat = 1, bat_dau = NULL, ket_thuc = NULL WHERE id = ?', [ct[0]]); await db.run('UPDATE pos_chuong_trinh SET dang_bat = 1, bat_dau = NULL, ket_thuc = ? WHERE id = ?', [qua, ct[1]]);
    for (const a of [1, 1, 1, 0]) await db.run("INSERT INTO pos_goi_nap (ten, khach_tra, vao_tk, is_active, created_at, updated_at) VALUES ('G', 1000, 1000, ?, ?, ?)", [a, now, now]);
    for (const [kieu, den, b] of [['hang_ngay', null, 1], ['khoang', nay, 1], ['khoang', qua, 1], ['hang_ngay', null, 0]]) await db.run("INSERT INTO pos_quang_cao (chu_dai, kieu_ngay, tu_ngay, den_ngay, bat, created_at, updated_at) VALUES ('Q', ?, ?, ?, ?, ?, ?)", [kieu, den && qua, den, b, now, now]);
    await db.run('UPDATE pos_nhu_cau SET hien = 1 WHERE id IN (SELECT id FROM pos_nhu_cau ORDER BY id LIMIT 4)'); await db.run('UPDATE pos_co_ly SET hien = 1 WHERE ma = (SELECT ma FROM pos_co_ly ORDER BY thu_tu LIMIT 1)');
    for (const [b, th] of [['a', null], ['b', now]]) await db.run("INSERT INTO pos_man_khach_may (quay_id, ten, khoa_bam, tao_luc, thu_hoi_luc) VALUES ('q', 'M', ?, ?, ?)", [b, now, th]);
    for (const [t, tu, den, b] of [['DOT_CHAY', qua, nay, 1], ['DOT_TAT', qua, nay, 0]]) await db.run('INSERT INTO pos_dot_giam (ten, tu_ngay, den_ngay, bat, tao_luc) VALUES (?, ?, ?, ?, ?)', [t, tu, den, b, now]);
    await db.run("INSERT INTO pos_membership_tiers (name, sort_order, is_active) VALUES ('HANG_MOT', 1, 1), ('HANG_TAT', 2, 0)"); await db.run("INSERT INTO pos_kenh (ten, tien_to, mau, bat) VALUES ('KENH_MOT', 'KM', '#000000', 1), ('KENH_TAT', 'KT', '#000000', 0)");
    await dt('danh_gia_link', 'https://g.page/r/abc/review'); await dt('danh_gia_bat', '1'); await dt('giao_diem_lay', JSON.stringify({ dia_chi: 'x', lat: 21, lng: 105 })); await db.run('UPDATE pos_users SET is_active = 0 WHERE id = ?', [nv]);
    d = (await goi(chu)).d; const nguoi = (await db.queryOne('SELECT COUNT(*) AS n FROM pos_users')).n - 1;
    k('A14b chương trình, gói nạp, quảng cáo: chỉ đếm thứ đang chạy', d.chuongTrinh === '1 đang chạy' && d.goiNap === '3 gói' && d.quangCao === '2 đang bật', d);
    k('A14c nhu cầu, cỡ ly, màn khách (không đếm máy đã thu hồi), tài khoản (không đếm người đã khoá)', d.nhuCau === '4 nhu cầu' && d.coLy === '1 cỡ' && d.manKhach === '1 máy' && d.users === `${nguoi} người`, d);
    k('A14d đợt giảm, hạng, kênh: tên thứ đang chạy, không tên thứ đã tắt', d.dotGiam === 'DOT_CHAY' && d.tiers === 'HANG_MOT' && d.kenh === 'KENH_MOT', d);
    k('A14e đánh giá Google, giao hàng: bật / đã đặt', d.danhGia === 'Đang mời' && d.giaoHang === 'Đã đặt điểm lấy', d);
    await db.run('UPDATE pos_dot_giam SET tu_ngay = ?, den_ngay = ? WHERE ten = ?', [mai, mai, 'DOT_CHAY']); k('A14f đợt chưa tới ngày → Sắp chạy', (await goi(chu)).d.dotGiam === 'Sắp chạy');
    k('A10 trạm in im một giờ → Đang tắt, đỏ; sao lưu quá hạn → Trễ, đỏ', d.tramIn.chu === 'Đang tắt' && d.tramIn.xau && /^Trễ/.test(d.backup.chu) && d.backup.xau, d);
    k('A11 PIN đã đặt chỉ nói "Đã đặt"; không lộ băm khoá / PIN / tên hộ', d.pin === 'Đã đặt' && !/BAM_BI_MAT|HO_KIN|\$2[aby]\$/.test(r.tho), r.tho);
    await db.run('ALTER TABLE pos_kenh RENAME TO pos_kenh_x'); loi.length = 0; r = await goi(chu); await db.run('ALTER TABLE pos_kenh_x RENAME TO pos_kenh');
    k('A12 một phần đọc hỏng: 200, chỉ thiếu đúng phần đó, máy chủ có ghi lỗi', r.st === 200 && ten(r.d) === [...CHUNG, ...RIENG].filter((x) => x !== 'kenh').sort().join() && loi.some((x) => /Tóm tắt Cài đặt.*pos_kenh/.test(x)), [ten(r.d), loi]);
    // A16 — mục kín khoá cả ở máy chủ
    await db.run("INSERT INTO pos_ho_kd (id, ten_ho_kd, dang_dung, tao_luc) VALUES (2, 'HO_KIN_HAI', 1, ?)", [getNow()]);
    const xem = async (id, u) => { const x = await fetch(`http://127.0.0.1:${sv.address().port}${u}`, { headers: { Authorization: 'Bearer ' + jwt.sign({ userId: id }, process.env.JWT_SECRET) } }); return { st: x.status, tho: await x.text() }; };
    await dt('ho_lich', '[]'); await dt('ho_tien_dau_ket', '{"1":777000}');
    const ho = [await xem(ql, '/ho'), await xem(ql, '/ho/nhat-ky'), await xem(ql, '/s'), await xem(chu, '/ho'), await xem(chu, '/ho/nhat-ky'), await xem(chu, '/s')], qr = [JSON.parse(ho[2].tho).cong_qr, JSON.parse(ho[5].tho).cong_qr];
    k('A16 quản lý có "Cài đặt quán" mà không được trao quyền hộ: /ho và nhật ký đổi hộ → 403; cửa Cài đặt chỉ nói hộ đang bán, không tên', ho[0].st === 403 && ho[1].st === 403 && !/HO_KIN/.test(ho[0].tho + ho[1].tho) && ho[2].st === 200 && qr[0].cac_ho.length === 1 && qr[0].cac_ho[0].id === qr[0].dang_ban && !('ten' in qr[0].cac_ho[0]) && !/HO_KIN/.test(JSON.stringify(qr[0])), [ho[0].st, ho[1].st, qr[0]]);
    k('A16b chủ quán: vẫn đủ hai hộ, có tên', ho[3].st === 200 && /HO_KIN_HAI/.test(ho[3].tho) && ho[4].st === 200 && qr[1].cac_ho.length === 2 && /HO_KIN_HAI/.test(JSON.stringify(qr[1])), qr[1]);
    const mot = [await xem(ql, '/s/ho_tien_dau_ket'), await xem(ql, '/s/flash_start'), await xem(chu, '/s/ho_tien_dau_ket')];
    k('A16d cửa Cài đặt không đưa lịch hộ, tiền đầu két cho người khác (cả lô lẫn từng khoá); khoá thường và chủ quán vẫn đủ', !/"ho_|777000/.test(ho[2].tho) && mot[0].st === 404 && mot[1].st === 200 && /777000/.test(ho[5].tho) && mot[2].st === 200 && /"flash_start"/.test(ho[2].tho), mot.map((x) => x.st));
    await db.run("UPDATE pos_users SET quyen_them = 'qt_ho_kenh' WHERE id = ?", [ql]);
    const trao = await xem(ql, '/ho'); k('A16c quản lý ĐƯỢC TRAO quyền hộ: vẫn mở được', trao.st === 200 && /HO_KIN_HAI/.test(trao.tho), trao);

    // A15 — đang test thật (phiên + bản sao thật): trang nói Đang test, sao lưu vẫn đọc ở kho thật
    const phien = require(path.join(GOC, 'server', 'ban_that', 'phien.js')), { voiKho } = require(path.join(GOC, 'server', 'ban_that', 'nguCanh.js')), { tomTat } = require(path.join(GOC, 'server', 'utils', 'tomTatCaiDat.js'));
    await phien.bat('chu', null); const p = phien.phienNay(); await p.xong;
    await dt('khoa_sao_luu_pos', JSON.stringify({ ma_bam: 'x', tao_luc: getNow(), tao_boi: 'x', lay_luc: getNow(), lay_co: 1 }));   // Google lấy ở kho thật SAU lúc chép
    d = await voiKho(p.kho, () => tomTat(true)); await phien.tat('chu', 'xong');
    k('A15 lúc test: "Đang test" đỏ; sao lưu đọc kho thật, không báo trễ oan', d.trangThaiQuan?.chu === 'Đang test' && d.trangThaiQuan.xau && /^\d\d\/\d\d lúc/.test(d.backup), d);
    k('A13 mọi phần màn có đọc (tt) đều có máy chủ trả', (() => { const tt = [...doc('pages', 'QuanLy', 'menu.js').matchAll(/ tt: '(\w+)'/g)].map((x) => x[1]); return tt.length === 21 && tt.every((x) => [...CHUNG, ...RIENG].includes(x)); })());
  });
  sv?.close();

  const esbuild = require(path.join(NHA, 'client', 'node_modules', 'esbuild'));
  const nap = async (noiDung, vo = {}) => {
    const kq = await esbuild.build({ stdin: { contents: noiDung, loader: 'jsx', resolveDir: path.join(NHA, 'client') }, bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', logLevel: 'silent', define: { 'import.meta.env': '{}' }, nodePaths: [path.join(NHA, 'client', 'node_modules')],
      plugins: [{ name: 'vo', setup(b) { b.onResolve({ filter: /.*/ }, (x) => { const c = Object.keys(vo).find((t) => x.path === t || (t.startsWith('/') && x.path.endsWith(t))); return c ? { path: c, namespace: 'vo' } : undefined; }); b.onLoad({ filter: /.*/, namespace: 'vo' }, (x) => ({ contents: vo[x.path], loader: 'jsx', resolveDir: path.join(NHA, 'client') })); } }] });
    const m = { exports: {} }; new Function('module', 'exports', 'require', kq.outputFiles[0].text)(m, m.exports, require); return m.exports;
  };
  const js = (...p) => JSON.stringify(path.join(SRC, ...p));
  const menu = await nap(`export * from ${js('pages', 'QuanLy', 'menu.js')}`);

  await muc('B. Nhóm, đường, quyền', async () => {
    const g = menu.luoiQuanLy(() => true), nut = g.flatMap((x) => x.nut);
    k('B1 đúng 8 nhóm, đúng mục, đúng thứ tự, đúng tên như bản chủ quán duyệt', JSON.stringify(Object.fromEntries(g.map((x) => [x.ten, x.nut.map((n) => n.ten)]))) === JSON.stringify(NHOM), g.map((x) => x.ten));
    const moi = Object.fromEntries(nut.map((n) => [n.to, [].concat(n.quyen || '').join('|')]));
    for (const [to, q] of Object.entries(CU)) if (moi[to] !== q) k(`B2 giữ đường ${to} quyền ${q}`, false, moi[to] ?? 'mất');
    k('B2 27 đường cũ còn đủ, đúng quyền; mỗi đường một chỗ; không còn mục dọn dữ liệu thử kiểu cũ', !moi['/don-thu'] && Object.entries(CU).every(([t, q]) => moi[t] === q) && Object.keys(moi).length === nut.length);
    k('B3 mỗi mục một biểu tượng, không trùng', nut.every((n) => n.icon) && new Set(nut.map((n) => n.icon)).size === nut.length);
    const { QUYEN_THE } = await nap(`export * from ${js('pages', 'CaiDat', 'theCaiDat.js')}`);
    k('B4 quyền của nút = quyền của thẻ nó mở', nut.filter((n) => /the=/.test(n.to)).every((n) => [].concat(n.quyen).join() === [].concat(QUYEN_THE[n.to.split('the=')[1]]).join()));
    const st = doc('pages', 'Settings.jsx');
    k('B5 tiêu đề trong thẻ = chữ trên nút', nut.filter((n) => /the=/.test(n.to)).every((n) => st.includes(`${n.to.split('the=')[1]}: '${n.ten}'`)), nut.filter((n) => /the=/.test(n.to) && !st.includes(`${n.to.split('the=')[1]}: '${n.ten}'`)).map((n) => n.ten));
  });

  await muc('C. Mục kín: hộ kinh doanh, kết nối Linh Mai', async () => {
    k('C1 tên nhóm, tên nút, từ khoá: không nhắc', !KIN.test(JSON.stringify(menu.luoiQuanLy(() => true))));
    k('C2 gõ tìm không ra gì, kể cả chủ quán', ['hộ kinh doanh', 'ho kinh doanh', 'đổi hộ', 'chuyển hộ', 'linh mai', 'chi mai', 'sami'].every((x) => menu.timMuc(x, () => true).length === 0), ['ho kinh doanh', 'doi ho', 'chuyen ho', 'linh mai', 'chi mai'].filter((x) => menu.timMuc(x, () => true).length));
    k('C3b tên cũ của mục đổi tên vẫn tìm ra', [['nhân viên', 'users'], ['tài khoản nhân viên', 'users'], ['quảng cáo trên app', 'quangCao']].every(([x, t]) => menu.timMuc(x, () => true).some((g) => g.nut.some((n) => n.to.endsWith(t)))) && menu.timMuc('thông báo cho khách', () => true)[0]?.nut[0].to === '/thong-bao');
    k('C3 vẫn tìm được mục khác: giờ mở cửa, máy in, PIN', menu.timMuc('giờ mở cửa', () => true)[0]?.nut[0].to === '/settings?the=gioHoatDong' && menu.timMuc('may in', () => true).length === 1 && menu.timMuc('pin', () => true).some((g) => g.nut.some((n) => n.to === '/settings?the=pin')));
    const bo = (s) => s.replace(/\{?\/\*[\s\S]*?\*\/\}?/g, '').replace(/(^|[^:'"])\/\/[^\n]*/g, '$1').replace(/^import .*$/gm, '');
    k('C4 trang PIN chủ quán không nhắc tên trước khi gõ PIN', !KIN.test(bo(doc('pages', 'CaiDat', 'PinChuQuan.jsx'))));
    k('C5 Thông tin quán: khối hộ chỉ vẽ cho người không phải chủ quán mà ĐƯỢC TRAO quyền; chủ quán không thấy chữ nào', /\{toi\?\.role !== 'owner' && hasPermission\('qt_ho_kenh'\) && <HoKinhDoanh \/>\}/.test(doc('pages', 'Settings.jsx')) && !KIN.test(bo(doc('pages', 'Settings.jsx'))));
    k('C6 dòng Cổng QR không nêu tên hộ', !/ten_ho|ten_ho_kd|\.ten_/.test(doc('pages', 'CaiDat', 'CongQr.jsx')));
    k('C7 hai mục vẫn nằm trong Cài đặt riêng', /<HoKinhDoanh \/>/.test(doc('pages', 'CaiDat', 'CaiDatRieng.jsx')) && /<KetNoiChiMai/.test(doc('pages', 'CaiDat', 'CaiDatRieng.jsx')));
  });

  await muc('D. Vẽ trang', async () => {
    // React thật; useState / useEffect của riêng trang này chạy bằng kho nhỏ để có lượt vẽ SAU khi máy chủ trả
    const hook = "const R = require('react'); let o = [], i = 0; export const batDau = () => { i = 0; }; export const xoa = () => { o = []; i = 0; };"
      + " export const useState = (x) => { const c = i++; if (!(c in o)) o[c] = x; return [o[c], (v) => { o[c] = typeof v === 'function' ? v(o[c]) : v; }]; }; export const useEffect = (f) => { const c = i++; if (!o[c]) { o[c] = 1; f(); } };";
    const ma = `import * as h from 'hook'; import { renderToStaticMarkup as v } from 'react-dom/server'; import { MemoryRouter } from 'react-router-dom'; import Q from ${js('pages', 'QuanLy', 'QuanLy.jsx')};
      const mot = () => { h.batDau(); return v(<MemoryRouter><Q /></MemoryRouter>); };
      export const ve = async (q, tra) => { h.xoa(); globalThis.__q = q; globalThis.__tra = tra; const a = mot(); await new Promise((r) => setTimeout(r, 5)); return [a, mot()]; };`;
    const goc = fs.readFileSync(path.join(SRC, 'pages', 'QuanLy', 'QuanLy.jsx'), 'utf8');
    const V = await nap(ma, { hook, '/contexts/AuthContext': "export const useAuth = () => ({ hasPermission: globalThis.__q, user: { role: 'owner' } });",
      '/utils/api': "export const api = { get: (u) => { globalThis.__duong = u; return globalThis.__tra(); } };", '/CaiDat/CongQr': 'export default () => <i>CONGQR</i>;', '/components/NutLui': 'export default () => null;',
      '/components/TieuDeMan': 'export default ({ ten }) => <h1>{ten}</h1>;', [path.join(SRC, 'pages', 'QuanLy', 'QuanLy.jsx')]: goc.replace("from 'react'", "from 'hook'").replace(/from '\.\/menu'/, `from ${js('pages', 'QuanLy', 'menu.js')}`).replace(/from '\.\/NhomMuc'/, `from ${js('pages', 'QuanLy', 'NhomMuc.jsx')}`) });
    let [a, b] = await V.ve(() => true, () => Promise.resolve({ data: { flash: '14:00 – 16:00', backup: { chu: 'Trễ, xem lại', xau: true }, la: 'KHONG_CO_CHO' } }));
    k('D1 gọi đúng một cửa; chưa có trả lời vẫn vẽ đủ 29 mục, bên phải trống', globalThis.__duong === '/settings/tom-tat' && (a.match(/class="ql-nut"/g) || []).length === 29 && !/ql-tt/.test(a));
    k('D2 có trả lời: chữ nằm đúng mục của nó', /Giờ vàng<\/span><span class="ql-tt">14:00 – 16:00<\/span>/.test(b) && (b.match(/class="ql-tt/g) || []).length === 2, b.match(/Giờ vàng.{0,120}/)?.[0]);
    k('D3 chỗ cần để ý tô đỏ, chỗ thường không', /Sao lưu<\/span><span class="ql-tt ql-tt-xau">Trễ, xem lại<\/span>/.test(b) && (b.match(/ql-tt-xau/g) || []).length === 1);
    k('D4 mọi biểu tượng vẽ được, không mục nào rơi về hình dự phòng (chỉ tên lạ mới rơi)', (a.match(/lucide-layout-grid/g) || []).length === 0 && (a.match(/class="ql-nut-o"[^>]*><svg/g) || []).length === 29, (a.match(/lucide-layout-grid/g) || []).length);
    k('D5 không còn thẻ rời: Trạng thái quán là mục trong nhóm, không còn Dọn dữ liệu thử', !/class="btn btn-outline"/.test(a) && /href="\/trang-thai-quan" class="ql-nut"|class="ql-nut" href="\/trang-thai-quan"/.test(a) && !/"\/don-thu"/.test(a));
    k('D6 cả trang không nhắc mục kín', !KIN.test(b));
    [a, b] = await V.ve(() => true, () => Promise.reject(new Error('mất mạng')));
    k('D7 đọc hỏng: trang vẫn đủ 29 mục, không chữ lỗi', (b.match(/class="ql-nut"/g) || []).length === 29 && !/mất mạng|ql-tt/.test(b));
    [, b] = await V.ve(() => false, () => Promise.resolve({ data: {} }));
    k('D8 không quyền nào: không mục, không cổng QR, có câu giải thích', !/ql-nut|CONGQR/.test(b) && /chưa có mục nào ở đây/.test(b));
    k('D10 thẻ nhóm vẽ bằng thành phần dùng chung với màn Kho (NhomMuc.jsx — KHO-GON-3), QuanLy.jsx không giữ bản riêng', /<NhomMuc key=\{g\.ten\} g=\{g\} tt=\{tt\} \/>/.test(goc) && !/className="ql-nut"/.test(goc));
    k('D9 cửa tóm tắt khai TRƯỚC /:key (không thì bị nuốt)', (() => { const s = fs.readFileSync(path.join(GOC, 'server', 'routes', 'settings.js'), 'utf8'); const x = s.indexOf("router.get('/tom-tat'"); return x > 0 && x < s.indexOf("router.get('/:key'"); })());
  });

  await muc('E. Các màn lệch kiểu', async () => {
    const T = ['index', 'HocKhoCach', 'DaXong', 'MayInMac'].map((t) => doc('pages', 'TramIn', `${t}.jsx`)).join('\n');
    k('E1 Trạm in, Giao hàng: dùng khối tiêu đề chung', /<TieuDeMan\b/.test(doc('pages', 'TramIn', 'index.jsx')) && /<TieuDeMan\b/.test(doc('pages', 'GiaoHang', 'index.jsx')));
    k('E2 Trạm in: không còn mã màu viết cứng', !/#[0-9a-fA-F]{6}\b/.test(T.replace(/\/\/[^\n]*/g, '')), T.match(/#[0-9a-fA-F]{6}\b/)?.[0]);
    k('E3 nút Hoàn tiền nằm trong tiêu đề màn Đơn, App.jsx không còn bọc hàng riêng', /<header className="page-header">\s*<div className="tieu-de-hang"><TieuDeMan icon=\{Package\} ten="Đơn" \/><LoiThem man="orders" \/><\/div>/.test(doc('pages', 'Orders.jsx')) && !/<ThanhLoi\b/.test(doc('App.jsx')));
    k('E4 Hoàn tiền vẫn đòi đúng quyền', menu.loiThem('orders', (q) => q === 'approve_refund').length === 1 && menu.loiThem('orders', (q) => q !== 'approve_refund').length === 0);
    const css = doc('index.css'), cam = css.slice(css.indexOf('@media (pointer: coarse) and (min-width: 769px)')).split('\n}')[0];
    k('E5 ô nhập .form-input có bo góc; nút canh lề và cỡ giấy ở In bill ≥ 40 px trên máy tính bảng', /:where\(\.form-input:not\(\[type=color\]\)\) \{[^}]*border-radius/.test(css) && /\.align-btn, \.size-btn, \.preset-btn \{ min-height: 40px; min-width: 40px; \}/.test(cam));
  });

  ra(`\n${dat} đạt · ${hong} hỏng`);
  fs.rmSync(TAM, { recursive: true, force: true }); process.exit(hong ? 1 : 0);
})();
