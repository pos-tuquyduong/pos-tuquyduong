#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ GIOI-THIEU-1 — giới thiệu bạn bè qua App: voucher cho người được mời lúc đăng ký (khách mới thật), cho người giới thiệu khi đơn đầu
 *  của bạn hoàn tất (tiền thật > 0, có món), một lần, trong trần tháng; quầy chỉ xem; /toi.gioi_thieu; Đối soát.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_GIOITHIEU1.js [--may-chu <thư mục server>]
 *  --may-chu: chạy trên bản sao server/ (đột biến, viec/GIOI-THIEU-1/dot_bien.py).
 *  Khuôn thu_VIQUA1.js: database.js thật + libsql thật trên kho TẠM, SX giả; đăng ký qua xacMinhMa thật (quầy cấp mã), đơn tiền mặt qua
 *  POST /orders thật, đơn trừ ví / ghi nợ dựng bằng donCu (thân taoDonGoc). co.mocTruocTx chạy TRỌN một lệnh khác trước khi giao dịch kế tiếp
 *  mở (hai người bấm chồng TẤT ĐỊNH). Mục [M] [A1] [A2] [B1] [B2] [B3] [C1] [D1] ánh xạ mục Nghiệm thu cùng tên của viec/GIOI-THIEU-1/phieu.md.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..');
const { donCu } = require('./gia_lap/donCu');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_gioithieu1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
process.on('exit', () => { try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ } });

const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
process.env.JWT_SECRET = 'thu_gioithieu1_nv_' + Date.now();
process.env.KH_JWT_SECRET = 'thu_gioithieu1_kh_' + Date.now();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const thu = async (ten, f) => { try { await f(); } catch (e) { noiLai(); k(`${ten} (bài sập giữa chừng)`, false, e.message); } };

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);
  const duongSX = require.resolve(path.join(MAY_CHU, 'utils', 'sxApi.js'));
  const sxThat = require(duongSX);
  const sxGia = async () => ({ ok: true });
  require.cache[duongSX].exports = { ...sxThat, isSxConfigured: () => true, checkStock: async () => ({ sufficient: true, stock: 999 }),
    outStockFIFO: sxGia, inStockReturn: sxGia, callSxApi: sxGia };

  const co = { mocTruocTx: null, soTx: 0 };
  const txGoc = db.beginTransaction;
  db.beginTransaction = async (...a) => {
    co.soTx++;
    const moc = co.mocTruocTx; co.mocTruocTx = null;
    if (moc) await moc();
    return txGoc(...a);
  };

  const app = express();
  app.use(express.json());
  for (const r of ['orders', 'settings']) app.use('/api/pos/' + r, require(path.join(MAY_CHU, 'routes', r + '.js')));
  app.use('/api/kh', require(path.join(MAY_CHU, 'routes', 'kh', 'index.js')));
  app.use('/api/pos/thanh-toan', require(path.join(MAY_CHU, 'routes', 'thanh-toan.js')));
  app.use('/api/pos/v2/customers', require(path.join(MAY_CHU, 'routes', 'customers-v2.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  const { capMaQuay } = require(path.join(MAY_CHU, 'utils', 'maKhach.js'));
  const vc = require(path.join(MAY_CHU, 'utils', 'voucherCode.js'));
  const doiSoat = require(path.join(MAY_CHU, 'utils', 'doiSoat.js'));
  const { getNow, getToday } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  const gt = () => require(path.join(MAY_CHU, 'utils', 'gioiThieu.js'));   // gốc chưa có file → ca dùng nó ĐỎ (sập trong thu())
  noiLai();

  const mot = (sql, a = []) => db.queryOne(sql, a);
  const so = async (sql, a = []) => { try { return Number(Object.values((await mot(sql, a)) || { x: NaN })[0]); } catch { return NaN; } };
  const chu = await mot("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const ky = (id) => jwt.sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  const THE_CHU = ky(chu.id);
  const THE_QL = ky(Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES ('ql_gt1', 'x', 'ql', 'manager', 1)")).lastInsertRowid));
  await db.run("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'manage_settings', 1)");
  const goi = async (method, url, body, the = THE_CHU) => {
    imLang();
    try {
      const r = await fetch(goc + url, { method, body: body ? JSON.stringify(body) : undefined,
        headers: { 'Content-Type': 'application/json', ...(the ? { Authorization: 'Bearer ' + the } : {}) } });
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return { ...j, status: r.status };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r?.status}${r?.code ? ' · ' + r.code : ''}${r?.error ? ' · ' + r.error : ''}`;
  const datCaiDat = (key, v) => db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [key, String(v)]);
  await datCaiDat('flash_enabled', 'false');
  const sp = await db.query('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 1');
  await db.run('UPDATE pos_products SET price = 21000 WHERE id = ?', [sp[0].id]);
  const mon = () => ({ product_id: sp[0].id, sx_product_type: sp[0].sx_product_type, sx_product_id: sp[0].sx_product_id, quantity: 1 });
  const mau = async (ten, giaTri, bat = 1) => Number((await db.run(`INSERT INTO pos_mau_voucher (ten, kieu, gia_tri, tran, don_toi_thieu, ap_dung, han_ngay,
    chinh_chu, bat, tao_luc) VALUES (?, 'tien', ?, 0, 0, 'tat_ca', 30, 0, ?, ?)`, [ten, giaTri, bat, getNow()])).lastInsertRowid);
  const MAU_MOI = await mau('Bạn được mời', 10000), MAU_THUONG = await mau('Cảm ơn giới thiệu', 20000), MAU_TAT = await mau('Mẫu tắt', 5000, 0);
  let soSdt = 0;
  const sdtMoi = () => '0938' + String(600000 + (++soSdt));
  const dangKy = async (sdt, maGT) => {
    const { ma } = await capMaQuay(sdt, 'thu_gt1', '127.0.0.1');
    return goi('POST', '/kh/dang-nhap/xac-minh', { sdt, ma, ten: 'Khách ' + sdt.slice(-3), xung_ho: 'chi', ...(maGT !== undefined ? { ma_gioi_thieu: maGT } : {}) }, null);
  };
  const ban = (sdt, them = {}) => goi('POST', '/pos/orders', { customer_phone: sdt, customer_name: 'Khách GT', items: [mon()], payment_method: 'cash', cash_amount: 21000, ...them });
  const grant = (sdt, mauId) => so("SELECT COUNT(*) FROM pos_voucher_grants WHERE customer_phone = ? AND nguon = 'gioi_thieu' AND mau_id = ?", [sdt, mauId]);
  const quanHe = (sdt) => mot('SELECT * FROM pos_gioi_thieu WHERE duoc_moi = ?', [sdt]).catch(() => null);
  const caiDat = (o, the = THE_CHU) => goi('PUT', '/pos/settings', { settings: o }, the);
  const BAT = { gioi_thieu_bat: '1', gioi_thieu_mau_moi: String(MAU_MOI), gioi_thieu_mau_thuong: String(MAU_THUONG) };
  // Người giới thiệu: khách App có mã (đọc qua /toi khi công tắc bật).
  const nguoiMoi = async () => {
    const s = sdtMoi(); const r = await dangKy(s);
    const toi = await goi('GET', '/kh/toi', null, r.token);
    return { sdt: s, token: r.token, ma: toi.khach?.gioi_thieu?.ma };
  };
  // Người được mời đã đăng ký bằng mã của R.
  const duocMoi = async (R) => { const s = sdtMoi(); await dangKy(s, R.ma); return s; };

  console.log('\nTHỬ GIOI-THIEU-1 — giới thiệu bạn bè qua App');

  // ═════════════════════════════════════════════════════════════════════════
  muc('[M] Bước 055: bảng quan hệ + cột mã của khách; sao lưu và KHÔNG khôi phục bằng file');
  await thu('M', async () => {
    const cot = async (bang) => (await db.query(`PRAGMA table_info(${bang})`)).map((c) => c.name);
    const ql = await cot('pos_gioi_thieu');
    k('M1 pos_customers.ma_gioi_thieu + bảng pos_gioi_thieu (nguoi_moi, duoc_moi, don_id, chot_luc, ket_qua)',
      (await cot('pos_customers')).includes('ma_gioi_thieu') && ['nguoi_moi', 'duoc_moi', 'don_id', 'chot_luc', 'ket_qua'].every((c) => ql.includes(c)), ql.join(','));
    const { chayNangCap } = require(path.join(MAY_CHU, 'nang_cap', 'chay.js'));
    imLang(); const lai = await chayNangCap(db); noiLai();
    k('M2 chạy lại bộ nâng cấp → không hỏng, bước 055 một lần', !lai.hong && (await so("SELECT COUNT(*) FROM pos_nang_cap WHERE ten = '055_gioi_thieu'")) === 1, JSON.stringify(lai));
    const src = fs.readFileSync(path.join(MAY_CHU, 'routes', 'backup.js'), 'utf8');
    const iKP = src.indexOf('const BANG_KHONG_KHOI_PHUC'), khongKP = iKP >= 0 ? src.slice(iKP, src.indexOf('];', iKP)) : '';
    k('M3 pos_gioi_thieu trong BACKUP_TABLES và BANG_KHONG_KHOI_PHUC (file cũ không xoá được dấu "đã chốt")',
      /name: 'pos_gioi_thieu'/.test(src) && khongKP.includes("'pos_gioi_thieu'"));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A1] Cài đặt: mặc định TẮT + trần 10; chỉ chủ quán đổi; bật cần hai mẫu đang bật; trần số nguyên 1–999');
  await thu('A1', async () => {
    const s0 = sdtMoi(); const r0 = await dangKy(s0);
    const t0 = await goi('GET', '/kh/toi', null, r0.token);
    k('A1a chưa cài gì → /toi.gioi_thieu.bat false, tran_thang 10 (mặc định), ma null', t0.khach?.gioi_thieu?.bat === false
      && t0.khach.gioi_thieu.tran_thang === 10 && t0.khach.gioi_thieu.ma === null, JSON.stringify(t0.khach?.gioi_thieu));
    const sai = [await caiDat({ gioi_thieu_bat: '1' }), await caiDat({ ...BAT, gioi_thieu_mau_thuong: String(MAU_TAT) }),
      await caiDat({ ...BAT, gioi_thieu_mau_moi: '999999' }), await caiDat({ gioi_thieu_bat: '2' }), await caiDat({ gioi_thieu_mau_moi: 'x' })];
    k('A1b bật thiếu mẫu / mẫu đang tắt / mẫu không có / công tắc "2" / mẫu chữ → 400 CAI_DAT_KHONG_HOP_LE, chưa bật',
      sai.every((r) => r.status === 400 && r.code === 'CAI_DAT_KHONG_HOP_LE') && (await so("SELECT COUNT(*) FROM pos_settings WHERE key = 'gioi_thieu_bat'")) === 0,
      sai.map(moTa).join(' | '));
    const tran = [];
    for (const v of ['0', '1.5', 'abc', '1000', '-1']) tran.push(await caiDat({ gioi_thieu_tran_thang: v }));
    const tranDung = [await caiDat({ gioi_thieu_tran_thang: '999' }), await caiDat({ gioi_thieu_tran_thang: '1' }), await caiDat({ gioi_thieu_tran_thang: '' })];
    k('A1c trần 0 / 1.5 / abc / 1000 / -1 → 400; 999, 1 và rỗng (về mặc định) → 200', tran.every((r) => r.status === 400 && r.code === 'CAI_DAT_KHONG_HOP_LE')
      && tranDung.every((r) => r.status === 200), [...tran, ...tranDung].map(moTa).join(' | '));
    const e0 = await caiDat({ voucher_toi_da: '3' }, THE_QL), e1 = await caiDat(BAT, THE_QL), e2 = await caiDat({ gioi_thieu_tran_thang: '5' }, THE_QL);
    k('A1d quản lý (có quyền sửa cài đặt — đối chứng voucher_toi_da 200) đổi khoá gioi_thieu_* → 403 CHI_CHU_QUAN, không ghi',
      e0.status === 200 && [e1, e2].every((r) => r.status === 403 && r.code === 'CHI_CHU_QUAN')
        && (await so("SELECT COUNT(*) FROM pos_settings WHERE key = 'gioi_thieu_bat' OR (key = 'gioi_thieu_tran_thang' AND value = '5')")) === 0,
      [e0, e1, e2].map(moTa).join(' | '));
    const ok = await caiDat(BAT);
    const t1 = await goi('GET', '/kh/toi', null, r0.token);
    k('A1e chủ quán bật + hai mẫu đang bật → 200; /toi.gioi_thieu.bat true', ok.status === 200 && t1.khach?.gioi_thieu?.bat === true, moTa(ok));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A2] Mã giới thiệu riêng: sinh khi cần, không đổi, không phải SĐT, không trùng');
  let R = null;
  await thu('A2', async () => {
    R = await nguoiMoi();
    const R2 = await nguoiMoi();
    const lai = await goi('GET', '/kh/toi', null, R.token);
    k('A2a mã 8 ký tự trong bảng chữ bỏ O/0/I/1/L, không chứa SĐT; đọc lại cùng mã; hai khách khác mã',
      /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{8}$/.test(R.ma || '') && !R.ma.includes(R.sdt.slice(-4)) && lai.khach?.gioi_thieu?.ma === R.ma && R2.ma && R2.ma !== R.ma,
      `${R.ma} · ${lai.khach?.gioi_thieu?.ma} · ${R2.ma}`);
    k('A2b mã lưu ở hồ sơ khách (một nguồn)', (await mot('SELECT ma_gioi_thieu FROM pos_customers WHERE phone = ?', [R.sdt]))?.ma_gioi_thieu === R.ma);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B1] Đăng ký App kèm mã: khách mới thật → quan hệ + voucher người được mời; mọi nhánh sai → vẫn đăng ký, KHÔNG thưởng (K5)');
  await thu('B1', async () => {
    const s = sdtMoi(); const r = await dangKy(s, R.ma);
    const q = await quanHe(s);
    k('B1a mã hợp lệ → 200 + token; MỘT quan hệ (nguoi_moi = R); MỘT voucher mẫu "được mời" cho người được mời, nguon_id = quan hệ',
      r.status === 200 && !!r.token && q?.nguoi_moi === R.sdt && (await grant(s, MAU_MOI)) === 1
        && (await so("SELECT COUNT(*) FROM pos_voucher_grants WHERE customer_phone = ? AND nguon = 'gioi_thieu' AND nguon_id = ?", [s, q?.id])) === 1,
      `${moTa(r)} · ${JSON.stringify(q)}`);
    const sThuong = sdtMoi(); const rT = await dangKy(sThuong, '  ' + R.ma.toLowerCase() + ' ');
    k('B1b mã viết thường + khoảng trắng → vẫn khớp', rT.status === 200 && (await quanHe(sThuong))?.nguoi_moi === R.sdt, moTa(rT));
    const khongThuong = async (ten, sdt, r2) => k(`${ten} → đăng ký 200 + token, KHÔNG quan hệ, KHÔNG voucher giới thiệu`, r2.status === 200 && !!r2.token
      && !(await quanHe(sdt)) && (await so("SELECT COUNT(*) FROM pos_voucher_grants WHERE customer_phone = ? AND nguon = 'gioi_thieu'", [sdt])) === 0, moTa(r2));
    const sSai = sdtMoi(); await khongThuong('B1c mã sai', sSai, await dangKy(sSai, 'ZZZZZZZZ'));
    const sSo = sdtMoi(); await khongThuong('B1d mã không phải chuỗi (số / object)', sSo, await dangKy(sSo, { ma: R.ma }));
    const sCu = sdtMoi();
    await db.run("INSERT INTO pos_customers (phone, name, created_at) VALUES (?, 'Khách quầy', ?)", [sCu, getNow()]);
    await khongThuong('B1e khách cũ (hồ sơ quầy có sẵn)', sCu, await dangKy(sCu, R.ma));
    const sDon = sdtMoi();
    const dDon = await ban(sDon);
    await db.run('DELETE FROM pos_customers WHERE phone = ?', [sDon]);   // mua ở quầy KHÔNG hồ sơ → hồ sơ App tạo mới nhưng SĐT đã có đơn (vị từ VI-QUA-1)
    await khongThuong(`B1f SĐT đã có đơn chưa huỷ (đơn ${dDon.status}), hồ sơ tạo mới lúc đăng ký`, sDon, await dangKy(sDon, R.ma));
    await datCaiDat('gioi_thieu_bat', '0');
    const sTat = sdtMoi(); await khongThuong('B1g công tắc tắt', sTat, await dangKy(sTat, R.ma));
    await datCaiDat('gioi_thieu_bat', '1');
    // Tự giới thiệu: hồ sơ mới không có mã trước lúc đăng ký → không tới được qua HTTP; gọi thẳng hàm (vế "người mời ≠ SĐT").
    const sTu = sdtMoi(); await dangKy(sTu);
    const maTu = await gt().layMa(sTu);
    const tx = await db.beginTransaction();
    const kqTu = await gt().ghiKhiDangKy(tx, sTu, maTu, getNow());
    await tx.commit();
    k('B1h tự giới thiệu (mã của chính SĐT) → không quan hệ, không voucher', kqTu == null && !(await quanHe(sTu)) && (await grant(sTu, MAU_MOI)) === 0);
    // Hai lần ghi cho cùng người được mời (hai đăng ký chồng nhau) → một quan hệ, một voucher.
    const sHai = sdtMoi(); await dangKy(sHai, R.ma);
    const tx2 = await db.beginTransaction();
    const lan2 = await gt().ghiKhiDangKy(tx2, sHai, R.ma, getNow());
    await tx2.commit();
    k('B1i ghi lần hai cho cùng người được mời → vẫn MỘT quan hệ, MỘT voucher', lan2 == null
      && (await so('SELECT COUNT(*) FROM pos_gioi_thieu WHERE duoc_moi = ?', [sHai])) === 1 && (await grant(sHai, MAU_MOI)) === 1);
    // Cùng giao dịch tạo hồ sơ: phát voucher hỏng → cả đăng ký rollback (không hồ sơ, không quan hệ, mã OTP chưa dùng).
    const phatGoc = vc.phatVoucher;
    vc.phatVoucher = async () => { throw new Error('hỏng thử'); };
    const sRb = sdtMoi(); const rRb = await dangKy(sRb, R.ma);
    vc.phatVoucher = phatGoc;
    k('B1j phát voucher hỏng giữa đăng ký → 500, KHÔNG hồ sơ, KHÔNG quan hệ, mã OTP chưa bị chiếm', rRb.status === 500
      && (await so('SELECT COUNT(*) FROM pos_customers WHERE phone = ?', [sRb])) === 0 && !(await quanHe(sRb))
      && (await so('SELECT COUNT(*) FROM pos_kh_ma_dang_nhap WHERE sdt = ? AND dung_luc IS NOT NULL', [sRb])) === 0, moTa(rRb));
    // Mã nhập dài 17 ký tự (quá DAI_NHAP_TOI_DA 16): kể cả khi CSDL có đúng chuỗi đó (sửa tay / khôi phục) → bỏ qua; 16 ký tự → khớp (ngưỡng hai phía).
    const R17 = await nguoiMoi(), R16 = await nguoiMoi();
    await db.run('UPDATE pos_customers SET ma_gioi_thieu = ? WHERE phone = ?', ['ABCDEFGHJKMNPQRS', R16.sdt]);
    await db.run('UPDATE pos_customers SET ma_gioi_thieu = ? WHERE phone = ?', ['ABCDEFGHJKMNPQRST', R17.sdt]);
    const s17 = sdtMoi(), s16 = sdtMoi();
    const r17 = await dangKy(s17, 'ABCDEFGHJKMNPQRST'), r16 = await dangKy(s16, 'ABCDEFGHJKMNPQRS');
    k('B1k mã 17 ký tự → đăng ký 200, KHÔNG quan hệ dù CSDL có mã đó; 16 ký tự → khớp', r17.status === 200 && !!r17.token && !(await quanHe(s17))
      && (await quanHe(s16))?.nguoi_moi === R16.sdt, `${moTa(r17)} · ${JSON.stringify(await quanHe(s17))} · ${JSON.stringify(await quanHe(s16))}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B2] Đơn đầu hoàn tất (tiền thật > 0, có món) → thưởng người giới thiệu MỘT lần, trong trần tháng; không thu hồi');
  await thu('B2', async () => {
    const Ra = await nguoiMoi();
    const s1 = await duocMoi(Ra);
    const d1 = await ban(s1);
    const q1 = await quanHe(s1);
    k('B2a đơn đầu tiền mặt → người giới thiệu MỘT voucher mẫu "cảm ơn"; quan hệ chốt don_id = đơn, ket_qua da_phat',
      d1.status === 200 && (await grant(Ra.sdt, MAU_THUONG)) === 1 && Number(q1?.don_id) === Number(d1.order?.id) && q1?.ket_qua === 'da_phat',
      `${moTa(d1)} · ${JSON.stringify(q1)}`);
    const d2 = await ban(s1);
    k('B2b đơn thứ hai → không thưởng lại (vẫn 1)', d2.status === 200 && (await grant(Ra.sdt, MAU_THUONG)) === 1);
    // Đơn sau của khách ĐÃ chốt mở đúng bằng số giao dịch của đơn khách không được mời (không thêm giao dịch chốt thưởng — soát lần 2).
    const tx0 = co.soTx; await ban(s1); const txDaChot = co.soTx - tx0;
    const tx1 = co.soTx; await ban(sdtMoi()); const txKhongMoi = co.soTx - tx1;
    k('B2s đơn sau của khách đã chốt → không mở thêm giao dịch chốt thưởng (bằng đơn khách không được mời)', txDaChot === txKhongMoi && txKhongMoi > 0,
      `${txDaChot} vs ${txKhongMoi}`);
    // Q1: đơn 0 đồng tiền thật (trả bằng quà chào mừng) và đơn chỉ nạp KHÔNG tính; đơn có tiền sau đó mới chốt.
    const Rb = await nguoiMoi(); const s2 = await duocMoi(Rb);
    const wallets = require(path.join(MAY_CHU, 'routes', 'wallets.js'));
    imLang();
    await wallets.trongGiaoDich((tx) => wallets.ghiVi(tx, { phone: s2, loai: 'qua_chao_mung', soTien: 30000, qua: 30000,
      quaHetHan: getToday() + 'T23:59:59', nguoi: 'thu_gt1', ten: 'K' }));
    const dQua = await donCu(MAY_CHU, { customer_phone: s2, customer_name: 'K', items: [mon()], payment_method: 'balance', cash_amount: 0, balance_amount: 21000 });
    noiLai();
    const goiNap = Number((await db.run(`INSERT INTO pos_goi_nap (ten, khach_tra, vao_tk, is_active, thu_tu, created_at, updated_at)
      VALUES ('Nạp GT', 100000, 100000, 1, 1, ?, ?)`, [getNow(), getNow()])).lastInsertRowid);
    const dNap = await goi('POST', '/pos/orders', { customer_phone: s2, customer_name: 'K', items: [], goi_nap_id: goiNap, payment_method: 'cash', cash_amount: 100000 });
    k('B2c đơn trả trọn bằng quà (tiền thật 0) + đơn chỉ nạp → CHƯA chốt, chưa thưởng', dQua.status === 200 && dNap.status === 200
      && (await quanHe(s2))?.don_id == null && (await grant(Rb.sdt, MAU_THUONG)) === 0, `${dQua.status} · ${moTa(dNap)} · ${JSON.stringify(await quanHe(s2))}`);
    const d3 = await ban(s2);
    k('B2d đơn sau có tiền mặt → chốt đúng đơn đó, thưởng 1', Number((await quanHe(s2))?.don_id) === Number(d3.order?.id) && (await grant(Rb.sdt, MAU_THUONG)) === 1);
    // Trần tháng N = 3: lần 2 (N−1) phát, lần 3 (N) phát, lần 4 (N+1) ghi vuot_tran không phát.
    await datCaiDat('gioi_thieu_tran_thang', '3');
    const Rc = await nguoiMoi(); const ds = [];
    for (let i = 0; i < 4; i++) { const s = await duocMoi(Rc); await ban(s); ds.push((await quanHe(s))?.ket_qua); }
    k('B2e trần 3: lần 1–3 da_phat, lần 4 vuot_tran; người giới thiệu đúng 3 voucher', ds.join(',') === 'da_phat,da_phat,da_phat,vuot_tran'
      && (await grant(Rc.sdt, MAU_THUONG)) === 3, ds.join(','));
    await db.run("UPDATE pos_gioi_thieu SET chot_luc = '2020-01-15T10:00:00' WHERE nguoi_moi = ?", [Rc.sdt]);
    const s5 = await duocMoi(Rc); await ban(s5);
    k('B2f tháng mới (lần cũ thuộc tháng trước) → phát lại', (await quanHe(s5))?.ket_qua === 'da_phat' && (await grant(Rc.sdt, MAU_THUONG)) === 4);
    await datCaiDat('gioi_thieu_tran_thang', '');
    // Hai đơn đầu song song: đơn B chạy TRỌN đúng lúc đơn A sắp mở giao dịch chốt thưởng.
    const Rd = await nguoiMoi(); const s6 = await duocMoi(Rd);
    let dB = null;
    co.mocTruocTx = async () => { co.mocTruocTx = async () => { dB = await ban(s6); }; };
    const dA = await ban(s6);
    co.mocTruocTx = null;
    k('B2g hai đơn đầu song song → cả hai 200, người giới thiệu đúng MỘT voucher', dA.status === 200 && dB?.status === 200 && (await grant(Rd.sdt, MAU_THUONG)) === 1,
      `${moTa(dA)} · ${dB && moTa(dB)} · ${await grant(Rd.sdt, MAU_THUONG)}`);
    // Phiên chuyển khoản huỷ trước khi tiền về → không có đơn → chưa chốt; phiên xác nhận tay → đơn → chốt (lối phiên).
    const Re = await nguoiMoi(); const s7 = await duocMoi(Re);
    const phien = () => goi('POST', '/pos/thanh-toan/phien', { don: { items: [mon()], customer_phone: s7, customer_name: 'K' }, cach: 'ck_tay' });
    const p1 = await phien();
    const h1 = await goi('POST', `/pos/thanh-toan/phien/${p1.phien?.id}/huy`, {});
    k('B2h phiên chuyển khoản huỷ trước khi tiền về → chưa chốt, chưa thưởng', p1.status === 200 && h1.status === 200 && (await quanHe(s7))?.don_id == null
      && (await grant(Re.sdt, MAU_THUONG)) === 0, `${moTa(p1)} · ${moTa(h1)}`);
    const p2 = await phien();
    const x2 = await goi('POST', `/pos/thanh-toan/phien/${p2.phien?.id}/xac-nhan-tay`, { ly_do: 'khách chuyển khoản thử giới thiệu' });
    k('B2i phiên xác nhận tay (tiền về) → chốt, thưởng 1', x2.status === 200 && (await grant(Re.sdt, MAU_THUONG)) === 1, moTa(x2));
    // Huỷ SAU khi đã thưởng → không thu hồi.
    const hHuy = await goi('PUT', `/pos/orders/${d1.order?.id}/cancel`, { ly_do_ma: 'bam_nham' });
    k('B2j huỷ đơn đầu SAU khi đã thưởng → voucher người giới thiệu vẫn còn (available)', hHuy.status === 200
      && (await so("SELECT COUNT(*) FROM pos_voucher_grants WHERE customer_phone = ? AND nguon = 'gioi_thieu' AND status = 'available'", [Ra.sdt])) === 1, moTa(hHuy));
    // Q2: công tắc tắt đúng lúc đơn đầu → tính là đơn đầu nhưng không phát; bật lại không phát bù.
    const Rf = await nguoiMoi(); const s8 = await duocMoi(Rf);
    await datCaiDat('gioi_thieu_bat', '0'); await ban(s8); await datCaiDat('gioi_thieu_bat', '1'); await ban(s8);
    k('B2k công tắc tắt lúc đơn đầu → ket_qua tat, 0 voucher; bật lại + đơn sau → vẫn 0', (await quanHe(s8))?.ket_qua === 'tat' && (await grant(Rf.sdt, MAU_THUONG)) === 0,
      JSON.stringify(await quanHe(s8)));
    // Đơn nợ cũ: chưa trả đủ → chưa chốt; thu đủ (pay-debt) → chốt.
    const Rg = await nguoiMoi(); const s9 = await duocMoi(Rg);
    imLang();
    const dNo = await donCu(MAY_CHU, { customer_phone: s9, customer_name: 'K', items: [mon()], payment_method: 'debt', cash_amount: 0, debt_amount: 21000 });
    noiLai();
    const chua = (await quanHe(s9))?.don_id;
    const thu1 = await goi('POST', `/pos/orders/${dNo.body?.order?.id}/pay-debt`, { payment_method: 'cash', amount: 21000 });
    k('B2l đơn nợ → chưa chốt; thu nợ đủ → chốt, thưởng 1', dNo.status === 200 && chua == null && thu1.status === 200 && (await grant(Rg.sdt, MAU_THUONG)) === 1,
      `${dNo.status} · ${chua} · ${moTa(thu1)}`);
    // K5: chốt thưởng hỏng → đơn VẪN 200 và có trong sổ; đơn sau tự chốt.
    const Rh = await nguoiMoi(); const s10 = await duocMoi(Rh);
    const phatGoc = vc.phatVoucher;
    vc.phatVoucher = async () => { throw new Error('hỏng thử'); };
    const dLoi = await ban(s10);
    vc.phatVoucher = phatGoc;
    const coDon = await so('SELECT COUNT(*) FROM pos_orders WHERE id = ?', [dLoi.order?.id]);
    const dSau = await ban(s10);
    k('B2m (K5) chốt thưởng hỏng → đơn 200 + có trong sổ, chưa chốt; đơn sau chốt + thưởng 1', dLoi.status === 200 && coDon === 1
      && Number((await quanHe(s10))?.don_id) === Number(dSau.order?.id) && (await grant(Rh.sdt, MAU_THUONG)) === 1, `${moTa(dLoi)} · ${coDon}`);
    const dLe = await goi('POST', '/pos/orders', { customer_name: 'Khách lẻ', items: [mon()], payment_method: 'cash', cash_amount: 21000 });
    k('B2n (K5) đơn khách lẻ không SĐT + đơn khách không được mời → 200', dLe.status === 200 && (await ban(sdtMoi())).status === 200, moTa(dLe));
    const napThat = (phone, soTien) => wallets.trongGiaoDich((tx) => wallets.ghiVi(tx, { phone, loai: 'topup', soTien, nguoi: 'thu_gt1', ten: 'K' }));
    // B2o (K5): đơn đầu trả TRỌN bằng tiền nạp thật trong tài khoản (không quà) → là tiền thật → thưởng 1.
    const Rk = await nguoiMoi(); const s11 = await duocMoi(Rk);
    imLang();
    await napThat(s11, 50000);
    const dVi = await donCu(MAY_CHU, { customer_phone: s11, customer_name: 'K', items: [mon()], payment_method: 'balance', cash_amount: 0, balance_amount: 21000 });
    noiLai();
    k('B2o (K5) đơn đầu trả bằng tiền nạp thật trong tài khoản → chốt, thưởng 1', dVi.status === 200 && Number((await quanHe(s11))?.don_id) === Number(dVi.body?.order?.id)
      && (await grant(Rk.sdt, MAU_THUONG)) === 1, `${dVi.status} · ${JSON.stringify(await quanHe(s11))}`);
    // B2p: đơn có tiền thật > 0 (tài khoản 10.000) nhưng còn nợ 11.000 (partial) → CHƯA thu đủ → chưa chốt.
    const Rl = await nguoiMoi(); const s12 = await duocMoi(Rl);
    imLang();
    await napThat(s12, 10000);
    const dMot = await donCu(MAY_CHU, { customer_phone: s12, customer_name: 'K', items: [mon()], payment_method: 'debt', cash_amount: 0, balance_amount: 10000,
      debt_amount: 11000 });
    noiLai();
    const ttMot = (await mot('SELECT payment_status FROM pos_orders WHERE id = ?', [dMot.body?.order?.id]))?.payment_status;
    k('B2p đơn trả một phần (tài khoản 10.000, nợ 11.000 — partial) → CHƯA chốt, chưa thưởng', dMot.status === 200 && ttMot === 'partial'
      && (await quanHe(s12))?.don_id == null && (await grant(Rl.sdt, MAU_THUONG)) === 0, `${dMot.status} · ${ttMot} · ${JSON.stringify(await quanHe(s12))}`);
    // B2q: món trả TRỌN bằng quà, khách chỉ trả tiền mặt phí giao → tiền thật (không tính phí giao) = 0 → chưa chốt.
    const Rm = await nguoiMoi(); const s13 = await duocMoi(Rm);
    imLang();
    await wallets.trongGiaoDich((tx) => wallets.ghiVi(tx, { phone: s13, loai: 'qua_chao_mung', soTien: 30000, qua: 30000,
      quaHetHan: getToday() + 'T23:59:59', nguoi: 'thu_gt1', ten: 'K' }));
    const dShip = await donCu(MAY_CHU, { customer_phone: s13, customer_name: 'K', items: [mon()], payment_method: 'cash', balance_amount: 21000,
      cash_amount: 15000, shipping_fee: 15000 });   // trả linh hoạt: tài khoản (quà) 21.000 + tiền mặt 15.000
    noiLai();
    const oShip = await mot('SELECT total, shipping_fee, qua_amount, cash_amount FROM pos_orders WHERE id = ?', [dShip.body?.order?.id]);
    // B2r (K5): đơn đầu chỉ gồm món TẮT điểm (DIEM-MON-1 → tien_hang_diem 0) vẫn là tiền thật → chốt, thưởng 1 (canh vế tien_hang_diem: null).
    const Rn = await nguoiMoi(); const s14 = await duocMoi(Rn);
    await db.run('UPDATE pos_products SET tich_diem = 0 WHERE id = ?', [sp[0].id]);
    const dTat = await ban(s14);
    await db.run('UPDATE pos_products SET tich_diem = 1 WHERE id = ?', [sp[0].id]);
    const thd = (await mot('SELECT tien_hang_diem FROM pos_orders WHERE id = ?', [dTat.order?.id]))?.tien_hang_diem;
    k('B2r (K5) đơn đầu chỉ món tắt điểm (tien_hang_diem 0), tiền mặt → chốt, thưởng 1', dTat.status === 200 && Number(thd) === 0
      && Number((await quanHe(s14))?.don_id) === Number(dTat.order?.id) && (await grant(Rn.sdt, MAU_THUONG)) === 1, `${moTa(dTat)} · ${thd} · ${JSON.stringify(await quanHe(s14))}`);
    k('B2q món trả trọn bằng quà, tiền mặt chỉ bằng phí giao → CHƯA chốt, chưa thưởng', dShip.status === 200 && Number(oShip?.shipping_fee) === 15000
      && Number(oShip?.qua_amount) === 21000 && Number(oShip?.cash_amount) === 15000 && (await quanHe(s13))?.don_id == null && (await grant(Rm.sdt, MAU_THUONG)) === 0,
      `${dShip.status} ${dShip.body?.code || ''} ${dShip.body?.error || ''} · ${JSON.stringify(oShip)} · ${JSON.stringify(await quanHe(s13))}`);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B3] Quầy: hồ sơ khách hiện người giới thiệu + số đã giới thiệu — chỉ xem');
  await thu('B3', async () => {
    const Ri = await nguoiMoi(); const s1 = await duocMoi(Ri); await duocMoi(Ri);
    const hs = await goi('GET', `/pos/v2/customers/${s1}/ho-so`), hsR = await goi('GET', `/pos/v2/customers/${Ri.sdt}/ho-so`);
    k('B3a hồ sơ người được mời → gioi_thieu.duoc_moi_boi { sdt, ten } của người giới thiệu', hs.status === 200 && hs.gioi_thieu?.duoc_moi_boi?.sdt === Ri.sdt
      && typeof hs.gioi_thieu.duoc_moi_boi.ten === 'string', JSON.stringify(hs.gioi_thieu));
    k('B3b hồ sơ người giới thiệu → da_moi 2, ma = mã App, duoc_moi_boi null', hsR.gioi_thieu?.da_moi === 2 && hsR.gioi_thieu?.ma === Ri.ma
      && hsR.gioi_thieu?.duoc_moi_boi === null, JSON.stringify(hsR.gioi_thieu));
    const ghi = fs.readdirSync(path.join(MAY_CHU, 'routes'), { recursive: true }).filter((f) => f.endsWith('.js'))
      .filter((f) => /INSERT INTO pos_gioi_thieu|UPDATE pos_gioi_thieu|ma_gioi_thieu\s*=/.test(fs.readFileSync(path.join(MAY_CHU, 'routes', f), 'utf8')));
    k('B3c không route nào ghi quan hệ / mã giới thiệu (quầy KHÔNG nhập người giới thiệu — chỉ utils/gioiThieu.js ghi)', ghi.length === 0, ghi.join(', '));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C1] /toi.khach.gioi_thieu — đúng 5 khoá; số của chính khách');
  await thu('C1', async () => {
    const Rj = await nguoiMoi();
    for (let i = 0; i < 2; i++) await ban(await duocMoi(Rj));
    await duocMoi(Rj);
    const t = await goi('GET', '/kh/toi', null, Rj.token);
    const g = t.khach?.gioi_thieu || {};
    k('C1a khoá ĐÚNG { ma, da_moi, da_thuong_thang, tran_thang, bat }', JSON.stringify(Object.keys(g).sort()) === JSON.stringify(['bat', 'da_moi', 'da_thuong_thang', 'ma', 'tran_thang']),
      JSON.stringify(g));
    k('C1b số liệu: da_moi 3, da_thuong_thang 2, tran_thang 10, bat true, ma = mã của khách', g.da_moi === 3 && g.da_thuong_thang === 2 && g.tran_thang === 10
      && g.bat === true && g.ma === Rj.ma, JSON.stringify(g));
    await datCaiDat('gioi_thieu_bat', '0');
    const t2 = await goi('GET', '/kh/toi', null, Rj.token);
    await datCaiDat('gioi_thieu_bat', '1');
    k('C1c công tắc tắt → bat false, ma null (App ẩn mục)', t2.khach?.gioi_thieu?.bat === false && t2.khach.gioi_thieu.ma === null, JSON.stringify(t2.khach?.gioi_thieu));
    const Rb2 = await nguoiMoi();
    const tB = await goi('GET', `/kh/toi?sdt=${Rj.sdt}&phone=${Rj.sdt}`, null, Rb2.token);
    const gB = tB.khach?.gioi_thieu || {};
    k('C1d khách B gọi /toi (kèm SĐT của A trong tham số) → số của B (da_moi 0, mã của B), không phải của A', tB.status === 200 && gB.da_moi === 0
      && gB.da_thuong_thang === 0 && gB.ma === Rb2.ma && gB.ma !== Rj.ma, JSON.stringify(gB));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[D1] Đối soát: voucher giới thiệu đã phát / đã dùng + tiền giảm thật (số tính tay)');
  await thu('D1', async () => {
    const ngay = getToday();
    const truoc = (await doiSoat.tongHop(ngay, ngay)).gioi_thieu || {};
    const Rk = await nguoiMoi(); const s = await duocMoi(Rk);   // +1 phát (người được mời)
    const v = await mot("SELECT code FROM pos_voucher_grants WHERE customer_phone = ? AND nguon = 'gioi_thieu'", [s]);
    const d = await ban(s, { cash_amount: 11000, vouchers: [v?.code] });   // dùng voucher 10.000 → khách trả 11.000; đơn đầu → +1 phát (người giới thiệu)
    const sau = (await doiSoat.tongHop(ngay, ngay)).gioi_thieu || {};
    k('D1a sau một mời + một đơn dùng voucher 10.000: đã phát +2, đã dùng +1, tiền giảm +10.000', d.status === 200 && sau.da_phat - truoc.da_phat === 2
      && sau.da_dung - truoc.da_dung === 1 && sau.tien_giam - truoc.tien_giam === 10000, `${moTa(d)} · ${JSON.stringify(truoc)} → ${JSON.stringify(sau)}`);
    const h = await goi('PUT', `/pos/orders/${d.order?.id}/cancel`, { ly_do_ma: 'bam_nham' });
    const huy = (await doiSoat.tongHop(ngay, ngay)).gioi_thieu || {};
    k('D1b huỷ đơn đó → đã dùng và tiền giảm trở lại như trước (voucher trả về), đã phát giữ nguyên', h.status === 200 && huy.da_dung === truoc.da_dung
      && huy.tien_giam === truoc.tien_giam && huy.da_phat === sau.da_phat, `${moTa(h)} · ${JSON.stringify(huy)}`);
    // Dữ liệu cũ: đơn đã huỷ mà voucher còn gắn đơn (đường huỷ trước khi trả voucher theo grant) → KHÔNG tính "đã dùng" (cùng vị từ Q19).
    const s2 = await duocMoi(Rk);
    const v2 = await mot("SELECT code FROM pos_voucher_grants WHERE customer_phone = ? AND nguon = 'gioi_thieu'", [s2]);
    const d2 = await ban(s2, { cash_amount: 11000, vouchers: [v2?.code] });
    const coDung = (await doiSoat.tongHop(ngay, ngay)).gioi_thieu || {};
    await db.run("UPDATE pos_orders SET status = 'cancelled' WHERE id = ?", [d2.order?.id]);
    const cu = (await doiSoat.tongHop(ngay, ngay)).gioi_thieu || {};
    k('D1c dữ liệu cũ: đơn đã huỷ còn gắn voucher → bớt khỏi "đã dùng" và tiền giảm', d2.status === 200 && coDung.da_dung - cu.da_dung === 1
      && coDung.tien_giam - cu.tien_giam === 10000, `${moTa(d2)} · ${JSON.stringify(coDung)} → ${JSON.stringify(cu)}`);
  });

  console.log(`\n  ${dat} đạt · ${hong} hỏng\n`);
  sv.close();
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.log('SẬP:', e.stack || e.message); process.exit(2); });
