#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  DIỄN TẬP KHOIPHUC-1b (nghiệm thu 1) — máy A bán THẬT các loại dữ liệu mới → tệp → máy B TRỐNG → khôi phục → MỌI trang B = A,
 *  màn Đối soát B = A ở MỌI kỳ, kiểm sổ của khôi phục liệt kê ĐÚNG như màn Đối soát của A
 * ═══════════════════════════════════════════════════════════════════════════
 *  Chạy ở GỐC kho POS (bộ kiểm chạy ở --day-du):   node cong_cu/thu_KHOIPHUC1b_dien_tap.js
 *  Khuôn thu_KHOIPHUC1_dien_tap.js (bài đó chỉ sửa phép "cần xem" theo chat Q4 a): con A = máy chủ THẬT (gia_lap/chay.js main, index.js) + dữ liệu mẫu, rồi
 *  qua ROUTE THẬT: đơn sàn + tiền sàn chuyển về (KENH-1b) · hoàn tiền mặt + hoàn CK có ảnh biên lai (HOAN-TIEN-2) · mã bill 8 số nhập qua App —
 *  điểm × hệ số + tiền thừa vào ví (LAM-TRON-1b) · đơn App KH trả bằng tài khoản (phiên → đơn) · quán tặng điểm (TANG-TAY-1) · hệ số điểm món
 *  (DIEM-HESO-2) · Giờ vàng từng món (GIOVANG-1) · đổi cách trả CK → tiền mặt (dòng CẦN XEM của Đối soát). Chuyến giao Ahamove: CHÈN SQL (giả lập
 *  không có Ahamove giả — ghi rõ). Con B = máy trống, route sao lưu thật, PIN, khôi phục.
 *  Hộ kinh doanh (DONVI-1a, route thật): tạo hộ 2 + khung giờ cả ngày cho hộ 2 TRƯỚC khi bán → đơn / phiên / dòng ví mang ho_id = 2.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');

const GOC = path.join(__dirname, '..');
const MAY_CHU = path.join(GOC, 'server');
const thamSo = (ten) => { const i = process.argv.indexOf(ten); return i > 0 ? process.argv[i + 1] : null; };
const ra = (s) => process.stdout.write(s + '\n');   // giả lập tắt console.log của tiến trình con
const PIN = '2468';
const J = JSON.stringify;
// Loại dữ liệu → câu đếm (chạy CÙNG câu trên A và B — B phải bằng A, A phải > 0)
const LOAI = {
  don_san: ['đơn sàn', 'SELECT COUNT(*) AS n FROM pos_don_kenh'],
  san_chuyen: ['tiền sàn chuyển về', 'SELECT COUNT(*) AS n FROM pos_kenh_chuyen'],
  hoan_tm: ['hoàn tiền mặt', "SELECT COUNT(*) AS n FROM pos_hoan_tien WHERE cach = 'tien_mat'"],
  hoan_ck: ['hoàn CK', "SELECT COUNT(*) AS n FROM pos_hoan_tien WHERE cach = 'chuyen_khoan'"],
  ma_bill_app: ['mã bill nhập qua App', 'SELECT COUNT(*) AS n FROM pos_signup_codes WHERE nhap_phone IS NOT NULL AND nhap_kq IS NOT NULL'],
  thua_vao_vi: ['tiền thừa vào ví', "SELECT COUNT(*) AS n FROM pos_balance_transactions WHERE type = 'tien_thua' AND customer_phone = '0905000001'"],
  don_app: ['đơn App KH', 'SELECT COUNT(*) AS n FROM pos_don_app'],
  phien_app: ['phiên trả bằng tài khoản', "SELECT COUNT(*) AS n FROM pos_phien_thanh_toan WHERE order_id IS NOT NULL AND cach = 'tai_khoan'"],
  giao: ['chuyến giao (chèn SQL)', 'SELECT COUNT(*) AS n FROM pos_giao_chuyen'],
  tang: ['quán tặng điểm', "SELECT COUNT(*) AS n FROM pos_point_transactions WHERE type = 'quan_tang'"],
  he_so: ['món hệ số điểm 2', 'SELECT COUNT(*) AS n FROM pos_products WHERE he_so_diem = 2'],
  gio_vang: ['món bán Giờ vàng', 'SELECT COUNT(*) AS n FROM pos_order_items WHERE flash_unit_price IS NOT NULL AND flash_unit_price < unit_price'],
  doi_cach: ['đổi cách trả', "SELECT COUNT(*) AS n FROM pos_order_log WHERE loai = 'doi'"],
  // DONVI-1a: hộ kinh doanh 2 + khung giờ tự đổi hộ; tiền vào sau khi đặt lịch gắn hộ 2
  ho_kd: ['hộ kinh doanh 2', 'SELECT COUNT(*) AS n FROM pos_ho_kd WHERE id = 2'],
  lich_ho: ['lịch hộ', "SELECT COUNT(*) AS n FROM pos_settings WHERE key = 'ho_lich' AND value LIKE '%\"ho\":2%'"],
  tong_ho: ['tông + tiền đầu két hộ 2 (DONVI-1b)', "SELECT COUNT(*) AS n FROM pos_ho_kd WHERE id = 2 AND tong = 'xanh_ngoc' AND tien_dau_ket = 300000"],
  don_ho: ['đơn hộ 2', 'SELECT COUNT(*) AS n FROM pos_orders WHERE ho_id = 2'],
  phien_ho: ['phiên hộ 2', 'SELECT COUNT(*) AS n FROM pos_phien_thanh_toan WHERE ho_id = 2'],
  vi_ho: ['dòng ví hộ 2', 'SELECT COUNT(*) AS n FROM pos_balance_transactions WHERE ho_id = 2'],
};
const demLoai = async (db) => {
  const t = {};
  for (const [x, [, sql]] of Object.entries(LOAI)) t[x] = Number((await db.queryOne(sql).catch(() => ({ n: 0 }))).n);   // thiếu cột / bảng = 0 → ca đỏ (A phải > 0)
  return t;
};
// Màn Đối soát rút gọn để so A = B: mọi dòng (nhóm, phép, mô tả) — so từng chữ.
const gon = (ds) => ['do', 'can_xem', 'cu'].flatMap((n) => (ds[n] || []).map((l) => `${n}|${l.bat_bien}|${l.mo_ta}`)).sort();
const thuHai = (ngay) => { const d = new Date(ngay + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };

/** Con A: bán thật qua route, chụp màn Đối soát mọi kỳ, xuất tệp vào thư mục `d`. */
async function conA(d) {
  process.env.KH_JWT_SECRET = 'dien_tap_kp1b_kh_' + crypto.randomBytes(8).toString('hex');   // khoá ký token App (khác khoá quầy — khachAuth.khoaKhach)
  const { main } = require('./gia_lap/chay.js');   // phép an toàn A1 của giả lập chạy ngay đây (biến máy thật → thoát 3)
  const A = await main({ thuMuc: d });
  const c = A.ctx, db = A.db;
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  const { kyTokenKhach } = require(path.join(MAY_CHU, 'middleware', 'khachAuth.js'));
  const { getNow, getToday } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  const hong = (ten, r) => { if (!(r && (r.status === 200 || r.status === 201))) ra(`  ✗ A ${ten}: ${c.ma(r || { status: 0 })}`); return r; };
  await db.run(`INSERT INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'chu', ?)
    ON CONFLICT(id) DO UPDATE SET pin_bam = excluded.pin_bam, sai = 0, khoa_den = NULL`, [bcrypt.hashSync(PIN, 4), getNow()]);
  for (const [k, v] of [['nhandiem_enabled', '1'], ['nhandiem_he_so', '2'], ['nhandiem_han_gio', '24'], ['dong_y_bat_buoc', '0'], ['gio_hd_lich', '']]) {
    await db.run('INSERT INTO pos_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [k, v]);
  }
  const GIA = [];   // giá hiện hành (c.sp là bản đọc TRƯỚC khi dungDuLieu đặt giá)
  for (const p of c.sp) GIA.push(Number((await db.queryOne('SELECT price FROM pos_products WHERE id = ?', [p.id])).price));
  // 0. DONVI-1a: hộ kinh doanh 2 (chủ + PIN) + khung giờ cả ngày cho hộ 2 → mọi đơn / phiên / nạp ví dưới đây gắn ho_id = 2 (dữ liệu mẫu trước đó: hộ 1)
  const ho2 = hong('tạo hộ 2', await c.goiThang('chu', 'POST', '/ho', { ten_ho_kd: 'HỘ KINH DOANH DIỄN TẬP', ma_so_thue: '0123456780', pin: PIN }));
  // DONVI-1b: tông màu + tiền đầu két của hộ 2 (phải theo tệp sang máy mới); lịch chỉ nhận hộ đã có cổng chuyển khoản → riêng lúc lưu lịch, hộ 2 coi như đã cài Tingee
  hong('tuỳ chỉnh hộ', await c.goiThang('chu', 'PUT', '/ho/tuy-chinh', { ho: Number(ho2.ho?.id), tong: 'xanh_ngoc', tien_dau_ket: 300000, pin: PIN }));
  const congCu = process.env.CONG_QR, bienHo2 = { CLIENT_ID: 'c-dien-tap', SECRET_TOKEN: crypto.randomBytes(8).toString('hex'), SO_TK: '9990001220', BIN: '970002' };
  for (const [d, v] of Object.entries(bienHo2)) process.env[`TINGEE_HO2_${d}`] = v;
  process.env.CONG_QR = 'tingee';
  hong('lịch hộ', await c.goiThang('chu', 'PUT', '/ho/lich', { lich: [{ tu: '00:00', den: '23:59', ho: Number(ho2.ho?.id) }], mac_dinh: 1, pin: PIN }));
  for (const d of Object.keys(bienHo2)) delete process.env[`TINGEE_HO2_${d}`];
  if (congCu === undefined) delete process.env.CONG_QR; else process.env.CONG_QR = congCu;
  const mon = (i, sl = 1) => { const { from_package, ...m } = c.mon(i, sl); return m; };   // KENH: thân đơn sàn không nhận from_package
  const khGoc = A.goc.replace(/\/pos$/, '') + '/kh';
  const app = async (tk, url, body) => {
    const r = await fetch(khGoc + url, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk }, body: J(body) });
    let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
    return { ...j, status: r.status };
  };

  // 1. KENH-1b: bật kênh (chủ + PIN) → đơn sàn → tiền sàn chuyển về tuần này (lần 0đ rồi lần đúng số dự kiến — sổ chỉ thêm)
  const kenh = await db.queryOne('SELECT id FROM pos_kenh ORDER BY id LIMIT 1');
  hong('bật kênh', await c.goiThang('chu', 'PUT', `/kenh/${kenh.id}`, { bat: 1, pin: PIN }));
  hong('đơn sàn', await c.goiThang('nv', 'POST', '/kenh/don', { ma_gui: 'dt-kp1b-san-0001', kenh_id: Number(kenh.id), ma_san: 'GF-0001', giam_quan: 0, items: [mon(0, 2)] }));
  const tuan = thuHai(getToday());
  const ck0 = hong('tiền sàn chuyển về (lần 1)', await c.goiThang('chu', 'POST', '/kenh/doi-soat', { kenh_id: Number(kenh.id), tuan_tu: tuan, so_tien: 0, ma_gui: 'dt-kp1b-chuyen-01' }));
  hong('tiền sàn chuyển về (lần 2)', await c.goiThang('chu', 'POST', '/kenh/doi-soat', { kenh_id: Number(kenh.id), tuan_tu: tuan, so_tien: Number(ck0.du_kien_ve) || 0, ma_gui: 'dt-kp1b-chuyen-02' }));

  // 2. HOAN-TIEN-2: hoàn tiền mặt + hoàn chuyển khoản (chủ quán làm thẳng bằng PIN) + ảnh biên lai CK
  const donHoan = await c.taoDon('đơn để hoàn', { items: [mon(1, 2)], payment_method: 'cash', cash_amount: 2 * GIA[1] }, 'nv');
  hong('hoàn tiền mặt', await c.goiThang('chu', 'POST', '/hoan', { order_id: donHoan.id, so_tien: 5000, cach: 'tien_mat', ly_do: 'Diễn tập: ly đổ', ma_gui: 'dt-kp1b-hoan-tm-01', pin: PIN }));
  const hck = hong('hoàn CK', await c.goiThang('chu', 'POST', '/hoan', { order_id: donHoan.id, so_tien: 5000, cach: 'chuyen_khoan', ly_do: 'Diễn tập: thiếu topping',
    ma_gui: 'dt-kp1b-hoan-ck-01', pin: PIN, tai_khoan: { so_tk: '0123456789', ngan_hang: 'VCB', ten: 'KHACH DIEN TAP' } }));
  const jpg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01]), Buffer.alloc(64, 1), Buffer.from([0xff, 0xd9])]);
  const anh = await fetch(A.goc + `/hoan/${hck.hoan?.id}/anh`, { method: 'POST', headers: { 'Content-Type': 'image/jpeg', Authorization: 'Bearer ' + c.token.chu }, body: jpg });
  hong('ảnh biên lai hoàn CK', { status: anh.status });

  // 3. LAM-TRON-1b: đơn vãng lai tiền lẻ chờ (42.501 → làm tròn) → khách nhập mã bill 8 số qua App: điểm × hệ số + tiền thừa vào ví
  const SDT = '0905000001';
  const kId = Number((await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [SDT, 'Khách diễn tập App', getNow()])).lastInsertRowid);
  const tk = kyTokenKhach(kId);
  await db.run('UPDATE pos_products SET price = 42501 WHERE id = ?', [c.sp[3].id]);
  const le = await c.taoDon('làm tròn — mã bill', { items: [mon(3, 1)], payment_method: 'cash', cash_amount: 42501, cash_received: 50000 }, 'nv');
  hong('nhập mã bill qua App', await app(tk, '/nhap-ma-bill', { ma: le.ma }));

  // 4. đơn App KH trả bằng tài khoản: nạp ví → PIN khách → báo giá → đặt (phiên tai_khoan chốt ngay thành đơn); chuyến giao Ahamove: CHÈN SQL
  hong('nạp ví khách App', await c.goiThang('chu', 'POST', '/wallets/topup', { phone: SDT, amount: 200000, customer_name: 'Khách diễn tập App', payment_method: 'cash' }));
  hong('PIN khách App', await c.goiThang('chu', 'POST', '/thanh-toan/pin', { phone: SDT, pin: '1357', pin_lai: '1357' }));
  const gio = { mon: [{ ma: `${c.sp[4].sx_product_type}_${c.sp[4].sx_product_id}`, so_luong: 1 }], cach_nhan: 'tai_quan' };
  const bg = hong('báo giá App', await app(tk, '/gio/bao-gia', gio));
  hong('đơn App', await app(tk, '/don', { ...gio, khoa_gui: 'dt-kp1b-app-00000001', cach_tra: 'vi', pin: '1357', tong_da_xem: bg.tong }));
  const donApp = await db.queryOne('SELECT id FROM pos_orders WHERE customer_phone = ? ORDER BY id DESC LIMIT 1', [SDT]);
  await db.run(`INSERT INTO pos_giao_chuyen (order_id, ten_nhan, sdt_nhan, dia_chi, loai_xe, trang_thai, nhan_luc, xong_luc, tao_luc)
    VALUES (?, 'Khách diễn tập App', ?, '1 Phố Diễn Tập, Hà Nội', 'HAN-BIKE', 'xong', ?, ?, ?)`, [donApp?.id ?? le.id, SDT, getNow(), getNow(), getNow()]);

  // 5. TANG-TAY-1: chủ quán tặng điểm (PIN)
  hong('quán tặng điểm', await c.goiThang('chu', 'POST', '/viec/yeu-cau', { loai: 'tang_tay', phone: SDT, kieu: 'diem', so_diem: 20, ly_do: 'Diễn tập: khách quen',
    pin: PIN, ma_gui: 'tt1-dtkp1b00000001' }));

  // 6. DIEM-HESO-2: món hệ số 2 → đơn có SĐT tích điểm theo hệ số
  hong('hệ số điểm món', await c.goiThang('chu', 'PUT', `/kho/mon/${c.sp[2].id}`, { he_so_diem: 2 }));
  await c.taoDon('đơn món hệ số 2', { items: [mon(2, 2)], payment_method: 'cash', cash_amount: 2 * GIA[2], customer_phone: SDT,
    customer_name: 'Khách diễn tập App' }, 'nv');

  // 7. GIOVANG-1: Giờ vàng từng món (giờ thật của máy, khung 2 giờ quanh bây giờ) → đơn có món giảm
  const gioVN = Number(getNow().slice(11, 13)), hh = (x) => String(x % 24).padStart(2, '0') + ':00';
  const khoa = `${c.sp[1].sx_product_type}_${c.sp[1].sx_product_id}`;
  hong('cài Giờ vàng', await c.goiThang('chu', 'PUT', '/settings', { settings: { flash_enabled: 'true', flash_start: hh(gioVN), flash_end: hh(gioVN + 2),
    flash_percent: '20', flash_product_keys: J([khoa]), flash_mon_gia: J({ [khoa]: { gia: GIA[1] - 5000 } }) } }));
  const gv = await c.taoDon('đơn Giờ vàng', { items: [mon(1, 1)], payment_method: 'cash', cash_amount: GIA[1] - 5000 }, 'nv');
  hong('đơn Giờ vàng có giảm', { status: Number(gv.flash_discount) > 0 ? 200 : 0 });

  // 8. đổi cách trả CK → tiền mặt (Đối soát: DC CẦN XEM)
  const ck = await c.taoDon('đơn CK để đổi cách trả', { items: [mon(0, 1)], payment_method: 'transfer', transfer_amount: GIA[0] }, 'nv');
  hong('đổi cách trả', await c.doi(ck.id, 'cash', 'Diễn tập: khách trả lại bằng tiền mặt'));

  // màn Đối soát THẬT của A ở mọi kỳ chứa dữ liệu (ngày, tuần, tháng)
  const doiSoat = require(path.join(MAY_CHU, 'utils', 'doiSoat.js'));
  const man = {};
  for (const kieu of ['ngay', 'tuan', 'thang']) man[kieu] = gon(await doiSoat.chayDoiSoat({ kieu, ngay: getToday() }));
  const r = await fetch(A.goc + '/backup/export-all', { headers: { Authorization: 'Bearer ' + c.token.chu } });
  fs.writeFileSync(path.join(d, 'tep.xlsx'), Buffer.from(await r.arrayBuffer()));
  fs.writeFileSync(path.join(d, 'a.json'), J({ tom: await demLoai(db), man, hom_nay: getToday(), xuat: r.status }));
}

/** Con B: máy trống (initDatabase mới, route sao lưu thật), khôi phục tệp của A, so. */
async function conB(d) {
  const XLSX = require(path.join(GOC, 'node_modules', 'xlsx'));
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  process.env.JWT_SECRET = 'dien_tap_khoiphuc1b_' + Date.now();
  const kn = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
  const file = path.join(d, 'b.db');
  require.cache[kn] = { id: kn, filename: kn, loaded: true,
    exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + file } }), diaChiSX: () => '', FILE_THU: file } };
  console.log = () => {}; console.warn = () => {}; console.error = () => {};
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  const app = express();
  app.use('/api/pos/backup', require(path.join(MAY_CHU, 'routes', 'backup.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos/backup`;
  const the = jwt.sign({ userId: (await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1")).id }, process.env.JWT_SECRET);
  await db.run("INSERT INTO pos_pin_chu_quan (id, pin_bam, sai, dat_boi, dat_luc) VALUES (1, ?, 0, 'chu', '2026-12-17T08:00:00')", [bcrypt.hashSync(PIN, 4)]);
  const k1 = (ten, dung, them = '') => ra(`  ${dung ? '✓' : '✗'} ${ten}${!dung && them ? '  — ' + them : ''}`);
  const a = JSON.parse(fs.readFileSync(path.join(d, 'a.json'), 'utf8'));

  const tepA = fs.readFileSync(path.join(d, 'tep.xlsx'));
  const f = new FormData();
  f.append('file', new Blob([tepA]), 'POS-backup-dien-tap.xlsx');
  f.append('pin', PIN);
  const r = await fetch(goc + '/restore', { method: 'POST', headers: { Authorization: 'Bearer ' + the }, body: f });
  const j = await r.json().catch(() => ({}));
  // trọng tài: màn Đối soát THÁNG của A (mọi dữ liệu diễn tập nằm trong hôm nay) — KET / SAN là phép theo kỳ ngày / tuần, không ở kiểm sổ (Q1 b)
  const thang = a.man.thang;
  const nhom = (n) => thang.filter((x) => x.startsWith(n + '|')).map((x) => x.slice(n.length + 1)).sort();
  const ss = j.so_sach || {};
  const ssNhom = (ds) => (ds || []).map((l) => `${l.bat_bien}|${l.mo_ta}`).sort();
  k1('B khôi phục tệp của A vào máy trống → 200', r.status === 200, `HTTP ${r.status} ${j.code || ''} ${String(j.error || '').slice(0, 300)}`);
  k1(`B kiểm sổ của khôi phục liệt kê ĐÚNG như màn Đối soát tháng của A: 0 đỏ · cần xem ${nhom('can_xem').length} dòng · lệch cũ ${nhom('cu').length} dòng (cùng phép, cùng mô tả)`,
    !nhom('do').length && ss.do === 0 && J(ssNhom(ss.can_xem)) === J(nhom('can_xem').slice(0, 20)) && ss.so_can_xem === nhom('can_xem').length
    && J(ssNhom(ss.cu)) === J(nhom('cu').slice(0, 20)) && ss.so_cu === nhom('cu').length && nhom('can_xem').some((x) => x.startsWith('DC|')),
    `màn A: đỏ ${J(nhom('do')).slice(0, 200)} · xem ${J(nhom('can_xem')).slice(0, 300)} — so_sach: ${J(ss).slice(0, 300)}`);

  const xb = await fetch(goc + '/export-all', { headers: { Authorization: 'Bearer ' + the } });
  const wbA = XLSX.read(tepA, { type: 'buffer' }), wbB = XLSX.read(Buffer.from(await xb.arrayBuffer()), { type: 'buffer' });
  const o = (wb, s) => J(wb.Sheets[s] ? XLSX.utils.sheet_to_json(wb.Sheets[s], { defval: null }) : null);
  const chep = (j.results || []).filter((x) => x.status === 'restored').map((x) => x.sheet);
  const lech = chep.filter((s) => o(wbA, s) !== o(wbB, s));
  k1(`B ${chep.length} trang được chép — trang nào cũng BẰNG máy A từng ô`, chep.length > 0 && !lech.length, `lệch: ${lech.join(', ')}`);

  const tomB = await demLoai(db);
  const thieu = Object.keys(LOAI).filter((x) => !(a.tom[x] > 0));
  const khac = Object.keys(LOAI).filter((x) => tomB[x] !== a.tom[x]);
  k1(`B đủ loại dữ liệu mới, B = A: ${Object.entries(LOAI).map(([x, [t]]) => `${t} ${a.tom[x]}`).join(' · ')}`, !thieu.length && !khac.length,
    `A thiếu: ${thieu.map((x) => LOAI[x][0]).join(', ')} · B khác A: ${khac.map((x) => `${LOAI[x][0]} ${a.tom[x]}→${tomB[x]}`).join(', ')}`);

  const doiSoat = require(path.join(MAY_CHU, 'utils', 'doiSoat.js'));
  for (const kieu of ['ngay', 'tuan', 'thang']) {
    const b = gon(await doiSoat.chayDoiSoat({ kieu, ngay: a.hom_nay }));
    k1(`B màn Đối soát ${kieu} ${a.hom_nay} = máy A (${a.man[kieu].length} dòng, từng chữ)`, J(b) === J(a.man[kieu]),
      `A ${J(a.man[kieu]).slice(0, 200)} · B ${J(b).slice(0, 200)}`);
  }
  sv.close();
}

/** Cha: con A rồi con B (gia_lap/chay.js main() chỉ dựng được MỘT máy mỗi tiến trình). */
function chayCon(vai, d) {
  return new Promise((ok) => {
    const p = spawn(process.execPath, [__filename, '--vai', vai, '--thu-muc', d], { cwd: GOC, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    p.stdout.on('data', (b) => { out += b; });
    p.stderr.on('data', (b) => { out += b; });
    const han = setTimeout(() => p.kill('SIGKILL'), 240000);
    p.on('close', (ma) => { clearTimeout(han); ok({ ma, out }); });
  });
}

async function cha() {
  ra('DIỄN TẬP KHOIPHUC-1b — máy A bán thật các loại dữ liệu mới → tệp → máy B trống → khôi phục → so trang + màn Đối soát');
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'dien_tap_kp1b_'));
  let dat = 0, hong = 0;
  const dem = (s) => { for (const l of s.split('\n')) { if (/^\s*✓/.test(l)) dat++; if (/^\s*✗/.test(l)) hong++; } };
  const a = await chayCon('A', d);
  const dongA = a.out.split('\n').filter((l) => /^\s*✗/.test(l)).join('\n');
  if (dongA) { ra(dongA); dem(dongA); }
  if (!fs.existsSync(path.join(d, 'a.json'))) { const s = `  ✗ A sập (thoát ${a.ma}): ${a.out.trim().split('\n').slice(-3).join(' · ').slice(0, 400)}`; ra(s); dem(s); }
  else {
    const s = `  ${dongA ? '✗' : '✓'} A mọi bước hộ kinh doanh / bán / hoàn / App / tặng / Giờ vàng / đổi cách trả qua route thật đều 200`;
    ra(s); dem(s);
    const b = await chayCon('B', d);
    const bd = b.out.split('\n').filter((l) => /^\s*[✓✗]/.test(l)).join('\n');
    const s2 = bd || `  ✗ B sập (thoát ${b.ma}): ${b.out.trim().split('\n').slice(-3).join(' · ').slice(0, 400)}`;
    ra(s2); dem(s2);
  }
  ra('\n  CHƯA KIỂM chuyến giao Ahamove qua route THẬT: giả lập không có Ahamove giả — một dòng chèn SQL, chép + so từng ô');
  ra('  CHƯA KIỂM giờ 23:59–24:00: khung giờ hộ 2 của diễn tập là 00:00–23:59 — chạy đúng phút cuối ngày thì tiền vào gắn hộ mặc định, phép "đơn hộ 2" đỏ');
  fs.rmSync(d, { recursive: true, force: true });
  ra(`\n  ${dat} đạt · ${hong} hỏng\n`);
  process.exit(hong || !dat ? 1 : 0);
}

const vai = thamSo('--vai');
if (!vai) cha().catch((e) => { ra('✖ Diễn tập sập: ' + (e && e.stack)); process.exit(2); });
else (vai === 'A' ? conA : conB)(thamSo('--thu-muc'))
  .then(() => process.exit(0)).catch((e) => { ra(`  ✗ ${vai} sập: ${String(e && e.stack).slice(0, 600)}`); process.exit(1); });
