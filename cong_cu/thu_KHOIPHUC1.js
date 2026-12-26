#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ KHOIPHUC-1 — khôi phục SỔ TIỀN từ tệp sao lưu vào máy TRỐNG (chủ quán + PIN, một giao dịch, tự kiểm sổ)
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *      node cong_cu/thu_KHOIPHUC1.js [--may-chu <thư mục server>]
 *  Khuôn thu_SAOLUU2.js: database.js thật + libsql thật trên kho TẠM, route backup thật. Máy A (nguồn, dữ liệu dựng bằng SQL đúng sổ — bài
 *  tự kiểm A sạch bằng chính các bất biến trước khi dùng), tệp = /export-all THẬT của A; các máy trống B.. là đích. Ca: viec/KHOIPHUC-1/ke_hoach.md
 *  mục 5 + 11.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_khoiphuc1_'));
const XLSX = require(path.join(GOC, 'node_modules', 'xlsx'));
const express = require(path.join(GOC, 'node_modules', 'express'));
const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
process.env.JWT_SECRET = 'thu_khoiphuc1_' + Date.now();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const moTa = (r) => `HTTP ${r.status}${r.code ? ' · ' + r.code : ''}${r.error ? ' · ' + r.error : ''}`.slice(0, 400);
const LOI_MAY_CO = 'Máy đang có dữ liệu bán hàng — chỉ khôi phục sổ tiền vào máy trống';
const PIN_A = '1111', PIN_B = '2468';
const NGAY = '2026-12-10';   // mọi dòng sổ "mới" — sau mọi mốc AP_DUNG_TU của Đối soát (lệch ở ngày này là ĐỎ)
// Bảng gắn với máy cũ (kế hoạch mục 3 + chủ quán Q3): chế độ sổ tiền LUÔN bỏ, máy nhận giữ của mình. PIN tách riêng (T13b — bộ đếm sai đổi khi qua cổng).
const GAN_MAY = ['pos_pin_chu_quan', 'tb_thiet_bi', 'nv_tb_may', 'pos_man_khach_quay', 'pos_man_khach_may', 'pos_tram_in', 'pos_lenh_in'];

/** Một máy chủ trên kho tạm riêng (khuôn thu_SAOLUU2.dungMay). moc: hàm chạy MỘT lần ngay trước giao dịch ghi kế tiếp (khuôn giả lập KB11). */
async function dungMay(ten) {
  const file = path.join(THU_MUC, ten + '.db');
  for (const m of Object.keys(require.cache)) if (m.startsWith(MAY_CHU + path.sep)) delete require.cache[m];
  const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
  require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
    exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + file } }), diaChiSX: () => '', FILE_THU: file } };
  imLang();
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  const may = { moc: null, sauDoc: null };
  const txGoc = db.beginTransaction;
  db.beginTransaction = async (...a) => { const m = may.moc; may.moc = null; if (m) await m(); return txGoc(...a); };   // TRƯỚC khi route nạp
  // sauDoc(sql): chạy sau MỖI câu đọc qua kết nối NGOÀI giao dịch (db.query) — ca T10b chen câu ghi ngay sau một phép đo ngoài giao dịch
  const qGoc = db.query;
  db.query = async (...a) => { const kq = await qGoc(...a); if (may.sauDoc) await may.sauDoc(String(a[0])); return kq; };
  const app = express();
  app.use(express.json());
  app.use('/api/pos/backup', require(path.join(MAY_CHU, 'routes', 'backup.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const doiSoat = require(path.join(MAY_CHU, 'utils', 'doiSoat.js'));
  const diemKhach = require(path.join(MAY_CHU, 'utils', 'diemKhach.js'));
  noiLai();
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos/backup`;
  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const them = async (role) => Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)",
    [`${role}_${ten}`, role, role])).lastInsertRowid);
  const the = { chu: jwt.sign({ userId: chu.id }, process.env.JWT_SECRET), ql: jwt.sign({ userId: await them('manager') }, process.env.JWT_SECRET),
    nv: jwt.sign({ userId: await them('staff') }, process.env.JWT_SECRET) };
  const goi = async (method, url, body, ai = 'chu') => {
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers: { Authorization: 'Bearer ' + the[ai] }, body });
      const kieu = r.headers.get('content-type') || '';
      if (!kieu.includes('json')) return { status: r.status, tep: Buffer.from(await r.arrayBuffer()) };
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return { ...j, status: r.status };
    } finally { noiLai(); }
  };
  const gui = (tep, { duong = '/restore', ai = 'chu', pin = PIN_B, ten: tenTep = 'POS-backup-2026-12-10.xlsx' } = {}) => {
    const f = new FormData();
    f.append('file', new Blob([tep]), tenTep);
    if (pin != null) f.append('pin', pin);
    return goi('POST', duong, f, ai);
  };
  const bam = async (bo = []) => {   // băm MỌI bảng (trừ sqlite_* và bảng trong `bo`) — "không đổi gì"
    const h = crypto.createHash('sha1');
    for (const { name } of await db.query("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name")) {
      if (bo.includes(name)) continue;
      h.update(name + JSON.stringify(await db.query(`SELECT * FROM ${name} ORDER BY rowid`)));
    }
    return h.digest('hex');
  };
  const datPin = async (pin) => db.run(`INSERT INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'chu', ?)
    ON CONFLICT(id) DO UPDATE SET pin_bam = excluded.pin_bam, sai = 0, khoa_den = NULL`, [bcrypt.hashSync(pin, 4), NGAY + 'T08:00:00']);
  return { ten, db, sv, may, goi, gui, bam, datPin, doiSoat, diemKhach };
}

/** Máy A — sổ nhỏ ĐÚNG luật (bài tự kiểm bằng bất biến ở [A0]): khách + ví nạp, khách cũ (sổ ví ngày cũ), đơn vãng lai có mã bill đã dùng, đơn
 *  vãng lai tiền thừa CHỜ (hết hạn — tạo trước hôm nay > 24 giờ), đơn khách có điểm, khách đã tự xoá TK, vài trang LUÔN BỎ có dòng. */
async function dungDuLieuA(A) {
  const r = (sql, a = []) => A.db.run(sql, a);
  const t = (gio) => `${NGAY}T${gio}`;
  await A.datPin(PIN_A);
  await r("UPDATE pos_settings SET value = 'true' WHERE key = 'loyalty_enabled'");
  await r("UPDATE pos_settings SET value = '10000' WHERE key = 'loyalty_earn_per_amount'");
  await r("INSERT INTO pos_customers (phone, name, created_at) VALUES ('0901000001', 'Khách Một', ?)", [t('08:00:00')]);
  await r("INSERT INTO pos_customers (phone, name, created_at) VALUES ('0901000002', 'Khách Cũ', '2026-09-01T08:00:00')");
  const xoa = Number((await r("INSERT INTO pos_customers (phone, name, created_at, phien_so) VALUES ('tam', 'tam', ?, 1)", [t('08:00:00')])).lastInsertRowid);
  await r('UPDATE pos_customers SET phone = ?, name = ? WHERE id = ?', [`XOA-${xoa}`, `Khách đã xoá #${xoa}`, xoa]);
  await r(`INSERT INTO pos_xoa_tai_khoan (khach_id, luc, so_du_bo, diem_bo, so_voucher, so_goi, gia_tri_goi, so_the, phien_so)
    VALUES (?, ?, 0, 0, 0, 0, 0, 0, 1)`, [xoa, t('09:00:00')]);
  // ví: Khách Một nạp 50.000 (mới); Khách Cũ nạp 20.000 ngày 01.09 (trước mốc I4 của Đối soát → lệch ở đây là LỆCH CŨ)
  for (const [sdt, tien, luc] of [['0901000001', 50000, t('09:00:00')], ['0901000002', 20000, '2026-09-01T09:00:00']]) {
    await r(`INSERT INTO pos_wallets (phone, balance, total_topup, total_spent, created_at, updated_at, thuong, qua) VALUES (?, ?, ?, 0, ?, ?, 0, 0)`, [sdt, tien, tien, luc, luc]);
    await r(`INSERT INTO pos_balance_transactions (customer_phone, customer_name, type, amount, balance_before, balance_after, payment_method, created_by, created_at, thuong, qua)
      VALUES (?, 'Khách', 'topup', ?, 0, ?, 'cash', 'chu', ?, 0, 0)`, [sdt, tien, tien, luc]);
  }
  const don = async (code, gio, them = {}) => Number((await r(`INSERT INTO pos_orders (code, customer_phone, customer_name, subtotal, discount, total, payment_method,
      cash_amount, transfer_amount, balance_amount, status, payment_status, debt_amount, created_by, created_at, lam_tron, tien_le_trang_thai)
    VALUES (?, ?, ?, ?, 0, ?, 'cash', ?, 0, 0, 'completed', 'paid', 0, 'chu', ?, ?, ?)`,
  [code, them.sdt ?? null, them.ten ?? null, them.tong, them.tong, them.tong, t(gio), them.lamTron ?? null, them.tt ?? null])).lastInsertRowid);
  const o1 = await don('KP-A1', '10:00:00', { tong: 45000 });
  await don('KP-A2', '10:30:00', { tong: 45400, lamTron: 600, tt: 'cho' });   // tiền thừa 600 CHỜ nhận — tạo 10.12, hạn 24 giờ → đã hết hạn
  const o3 = await don('KP-A3', '11:00:00', { tong: 30000, sdt: '0901000001', ten: 'Khách Một' });
  await r("INSERT INTO pos_point_transactions (customer_phone, type, points, order_id, created_by, created_at) VALUES ('0901000001', 'earn', 3, ?, 'chu', ?)", [o3, t('11:00:00')]);
  // điểm ĐÃ HẾT HẠN (không đơn — thưởng tay): tóm tắt "điểm còn hạn" phải lọc nó ra — số tính tay vẫn 3 (soát vòng 1, lỗi 2)
  await r(`INSERT INTO pos_point_transactions (customer_phone, type, points, reason, created_by, created_at, expires_at)
    VALUES ('0901000001', 'earn', 5, 'thưởng tay đã hết hạn', 'chu', ?, '2026-12-05T00:00:00')`, [t('08:30:00')]);
  await r(`INSERT INTO pos_signup_codes (code, order_id, issued_at, claimed_at, claimed_phone) VALUES ('KPMA01', ?, ?, ?, '0903000003')`, [o1, t('10:00:00'), t('10:05:00')]);
  // trang LUÔN BỎ có dòng (bảng mục 3 kế hoạch) + một dòng sổ tin đã gửi (Q3: CHÉP)
  await r(`INSERT INTO tb_thiet_bi (khach_id, loai, dia_chi, cho_phep, luc_tao, luc_dung, uu_dai) VALUES (1, 'webpush', 'https://may.thu/x', 1, ?, ?, 0)`, [t('09:00:00'), t('09:00:00')]);
  await r(`INSERT INTO tb_da_gui (ma_don, loai_tin, luc, so_may, so_thanh_cong) VALUES ('KP-A3', 'xong', ?, 1, 1)`, [t('11:05:00')]);
  // nguyên liệu lưu kg mà chủ quán CHỌN hiện kg (sau bước 065) — khôi phục vào máy mới phải giữ y nguyên (không đổi sang g)
  await r(`INSERT INTO kho_nguyen_lieu (ten, ten_chuan, don_vi_luu, don_vi_hien, he_so_doi, tao_luc) VALUES ('Bột kg', 'bot kg', 'kg', 'kg', 1, ?)`, [t('07:00:00')]);
  // mã Ahamove + một lượt đã dùng hết — tên trang > 31 ký tự (Excel cắt): trang phải được nhận ra và chép (mã đã dùng không sống lại)
  const aha = (await r(`INSERT INTO pos_ma_ahamove (ma, kieu, kieu_giam, gia_tri, luot_tong, tao_luc) VALUES ('KPAHA1', 'ship', 'tien', 10000, 1, ?)`, [t('08:00:00')])).lastInsertRowid;
  await r(`INSERT INTO pos_ma_ahamove_dung (ma_id, order_id, trang_thai, luc, che_do) VALUES (?, ?, 'da_dung', ?, 'quan_giu')`, [aha, o1, t('10:00:02')]);
  await r(`INSERT INTO pos_lenh_in (order_id, loai, to_so, so_lien, lan, in_lai, nguon, trang_thai, tao_luc, tao_boi) VALUES (?, 'hoa_don', 1, 1, 1, 0, 'quay', 'cho', ?, 'chu')`, [o1, t('10:00:01')]);
  // soát vòng 2 lỗi 1: MỖI bảng gắn máy cũ một dòng — bảng rỗng thì trang bị bỏ vì TRANG_TRONG, che mất phép "luôn bỏ"
  await r(`INSERT INTO nv_tb_may (user_id, dia_chi, p256dh, auth, ten_may, luc_tao, luc_dung) VALUES (1, 'https://nv.thu/a', 'p', 'a', 'Máy NV A', ?, ?)`, [t('07:00:00'), t('07:00:00')]);
  await r(`INSERT INTO pos_man_khach_quay (id, ma, ma_het_han, tao_luc) VALUES ('QA', '111111', ?, ?)`, [t('07:10:00'), t('07:00:00')]);
  await r(`INSERT INTO pos_man_khach_may (quay_id, ten, khoa_bam, tao_luc) VALUES ('QA', 'Màn A', 'bam_man_A', ?)`, [t('07:00:00')]);
  await r(`INSERT INTO pos_tram_in (id, che_do, tao_luc, tao_boi) VALUES (1, 1, ?, 'chu') ON CONFLICT(id) DO UPDATE SET che_do = 1`, [t('07:00:00')]);
  return { xoa };
}

/** Lệch của A theo ĐÚNG lời gọi của Đối soát (ctx.thuc, bỏ BO_QUA = I7) — gốc phải sạch thì các ca mới có nghĩa. */
async function lechCua(M) {
  const BB = M.doiSoat.BAT_BIEN;
  const q = (sql, a = []) => M.db.query(sql, a);
  const ra = [];
  for (const ten of Object.keys(BB)) if (ten !== 'I7') for (const l of await BB[ten](q, { thuc: true })) ra.push(`${ten}: ${l}`);
  return ra;
}

const docTep = (tep) => XLSX.read(tep, { type: 'buffer' });
const ghiTep = (wb) => XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
/** Chép tệp rồi sửa: sua(wb, dongCua(nhãn), datDong(nhãn, dòng)). */
function sua(tep, fn) {
  const wb = docTep(tep);
  const dongCua = (nhan) => XLSX.utils.sheet_to_json(wb.Sheets[nhan], { defval: null });
  const datDong = (nhan, dong) => { wb.Sheets[nhan] = XLSX.utils.json_to_sheet(dong); };
  fn(wb, dongCua, datDong);
  return ghiTep(wb);
}
const boTrang = (tep, ...nhan) => sua(tep, (wb) => { for (const n of nhan) { wb.SheetNames = wb.SheetNames.filter((s) => s !== n); delete wb.Sheets[n]; } });
const oCua = (wb, s) => JSON.stringify(XLSX.utils.sheet_to_json(wb.Sheets[s] || {}, { header: 1, defval: '∅' }));

async function main() {
  console.log('\nTHỬ KHOIPHUC-1 — khôi phục sổ tiền vào máy trống');
  const A = await dungMay('a');
  const { xoa } = await dungDuLieuA(A);

  muc('[A0] máy A sạch sổ (điều kiện để mọi ca dưới có nghĩa)');
  const lechA = await lechCua(A);
  k('A0 máy A: 0 lệch bất biến (ctx.thuc, bỏ I7 như Đối soát)', !lechA.length, lechA.join(' | '));
  const xa = await A.goi('GET', '/export-all');
  const TEP = xa.tep;
  k('A0b /export-all của A ra tệp', xa.status === 200 && !!TEP, moTa(xa));
  const wbA = docTep(TEP);

  // ═════════════════════════════════════════════════════════════════════════
  muc('[K5] máy ĐANG BÁN (A) — như hôm nay');
  {
    const truoc = await A.bam();
    const x = await A.gui(TEP, { pin: null });
    k('T11b tệp có trang tiền, máy đang bán, KHÔNG gửi PIN → 400 KHOI_PHUC_TRANG_TIEN_BI_CHAN (không hỏi PIN trước), còn trường bang, lời "Máy đang có dữ liệu…"',
      x.status === 400 && x.code === 'KHOI_PHUC_TRANG_TIEN_BI_CHAN' && Array.isArray(x.bang) && x.bang.length > 0 && String(x.error).includes(LOI_MAY_CO)
      && (await A.bam()) === truoc, moTa(x));
    const x2 = await A.gui(TEP, { pin: PIN_A });
    k('T2 máy có đơn + PIN đúng → vẫn 400 "Máy đang có dữ liệu…", kho không đổi', x2.status === 400 && x2.code === 'KHOI_PHUC_TRANG_TIEN_BI_CHAN'
      && String(x2.error).includes(LOI_MAY_CO) && (await A.bam()) === truoc, moTa(x2));
    const xp = await A.gui(TEP, { duong: '/preview-restore', pin: null });
    k('T12b xem trước trên máy có dữ liệu → 400 cùng lời', xp.status === 400 && xp.code === 'KHOI_PHUC_TRANG_TIEN_BI_CHAN' && String(xp.error).includes(LOI_MAY_CO), moTa(xp));
    const danhMuc = sua(TEP, (wb) => { wb.SheetNames = wb.SheetNames.filter((s) => ['_Metadata', 'Sản phẩm', 'Cài đặt'].includes(s)); });
    const x3 = await A.gui(danhMuc, { pin: null });
    const conDon = Number((await A.db.queryOne('SELECT COUNT(*) AS n FROM pos_orders')).n);
    k('T11 tệp chỉ danh mục (Sản phẩm, Cài đặt), máy đang bán, KHÔNG PIN → 200 như hôm nay; đơn giữ nguyên', x3.status === 200 && conDon === 3, `${moTa(x3)} · đơn ${conDon}`);
    // tên trang bị Excel cắt (31 ký tự) vẫn là trang tiền: máy đang bán + tệp danh mục kèm trang mã Ahamove có dòng → chặn, không lặng lẽ bỏ qua
    const truoc2 = await A.bam();
    const x4 = await A.gui(sua(TEP, (wb) => { wb.SheetNames = wb.SheetNames.filter((s) => ['_Metadata', 'Sản phẩm', 'Giao hàng - Kho mã giảm phí Aha'].includes(s)); }), { pin: null });
    k('T11c tệp danh mục + trang "Giao hàng - Kho mã giảm phí Aha" (tên cắt 31 ký tự) có dòng, máy đang bán → 400, bang nêu trang đó, kho không đổi',
      x4.status === 400 && x4.code === 'KHOI_PHUC_TRANG_TIEN_BI_CHAN' && (x4.bang || []).includes('Giao hàng - Kho mã giảm phí Aha') && (await A.bam()) === truoc2, moTa(x4));
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B] máy TRỐNG — các ca bị chặn (máy B phải còn y nguyên)');
  const B = await dungMay('b');
  await B.datPin(PIN_B);
  await B.db.run("INSERT INTO pos_settings (key, value, updated_at) VALUES ('khoa_sao_luu_pos', 'bam_khoa_cua_B', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value", [NGAY + 'T07:00:00']);
  await B.db.run("INSERT INTO pos_wallets (phone, balance, total_topup, total_spent, created_at, updated_at, thuong, qua) VALUES ('0988000000', 0, 0, 0, ?, ?, 0, 0)", [NGAY + 'T07:00:00', NGAY + 'T07:00:00']);   // ví rỗng: vẫn là máy trống (K5)
  // B có đồ gắn máy của MÌNH (máy NV, màn khách, trạm in) — vẫn là máy trống; khôi phục phải giữ y (T13e)
  const tB = NGAY + 'T07:00:00';
  await B.db.run(`INSERT INTO nv_tb_may (user_id, dia_chi, p256dh, auth, ten_may, luc_tao, luc_dung) VALUES (1, 'https://nv.thu/b', 'p', 'b', 'Máy NV B', ?, ?)`, [tB, tB]);
  await B.db.run(`INSERT INTO pos_man_khach_quay (id, ma, ma_het_han, tao_luc) VALUES ('QB', '222222', ?, ?)`, [tB, tB]);
  await B.db.run(`INSERT INTO pos_man_khach_may (quay_id, ten, khoa_bam, tao_luc) VALUES ('QB', 'Màn B', 'bam_man_B', ?)`, [tB]);
  await B.db.run(`INSERT INTO pos_tram_in (id, che_do, tao_luc, tao_boi) VALUES (1, 3, ?, 'chu') ON CONFLICT(id) DO UPDATE SET che_do = 3`, [tB]);
  const ganMay = async () => JSON.stringify(await Promise.all(GAN_MAY.filter((b) => b !== 'pos_pin_chu_quan').map((b) => B.db.query(`SELECT * FROM ${b} ORDER BY rowid`))));
  const bamB0 = await B.bam();
  const giu = async (ten, x, dk) => k(ten, dk(x) && (await B.bam()) === bamB0, moTa(x));
  await giu('T4 quản lý → 403 (khôi phục)', await B.gui(TEP, { ai: 'ql' }), (x) => x.status === 403);
  await giu('T4b nhân viên → 403 (khôi phục)', await B.gui(TEP, { ai: 'nv' }), (x) => x.status === 403);
  await giu('T4c quản lý → 403 (xem trước)', await B.gui(TEP, { duong: '/preview-restore', ai: 'ql' }), (x) => x.status === 403);
  // sai PIN: cổng PIN tự đếm lần sai (khoá sau 5 lần) — đó là việc của cổng; mọi bảng KHÁC phải y nguyên, bộ đếm tăng đúng 1
  const bamB0KhongPin = await B.bam(['pos_pin_chu_quan']);
  const sai = async () => Number((await B.db.queryOne('SELECT sai FROM pos_pin_chu_quan WHERE id = 1')).sai);
  for (const [ten, pin, n] of [['T5 thiếu PIN → 400 PIN_CHU_QUAN_SAI (cổng PIN chủ quán)', null, 1], ['T5b sai PIN → 400 PIN_CHU_QUAN_SAI', '9999', 2]]) {
    const x = await B.gui(TEP, { pin });
    k(`${ten}, bộ đếm sai = ${n}, bảng khác y nguyên`, x.status === 400 && x.code === 'PIN_CHU_QUAN_SAI' && (await sai()) === n
      && (await B.bam(['pos_pin_chu_quan'])) === bamB0KhongPin, moTa(x));
  }
  await B.db.run('UPDATE pos_pin_chu_quan SET sai = 0');
  // mỗi vế của "máy trống" một ca: thêm ĐÚNG một thứ, chặn, gỡ ra
  const veTrong = [
    ['T3a 0 đơn, 1 dòng sổ ví', "INSERT INTO pos_balance_transactions (customer_phone, type, amount, created_at, thuong, qua) VALUES ('0977', 'topup', 0, '2026-12-01T00:00:00', 0, 0)", 'pos_balance_transactions'],
    ['T3b 0 đơn 0 sổ, 1 ví số dư ≠ 0', "UPDATE pos_wallets SET balance = 1000 WHERE phone = '0988000000'", null],
    ['T3b2 0 đơn 0 sổ, 1 ví số dư ÂM (−1000 — ngưỡng hai phía của "≠ 0")', "UPDATE pos_wallets SET balance = -1000 WHERE phone = '0988000000'", null],
    ['T3c chỉ 1 dòng điểm', "INSERT INTO pos_point_transactions (customer_phone, type, points, created_at) VALUES ('0977', 'earn', 1, '2026-12-01T00:00:00')", 'pos_point_transactions'],
    ['T3d chỉ 1 đơn', "INSERT INTO pos_orders (code, total, payment_method, status, payment_status, created_at) VALUES ('KP-B1', 0, 'cash', 'completed', 'paid', '2026-12-01T00:00:00')", 'pos_orders'],
    ['T3e (Q4) chỉ 1 voucher đã phát', "INSERT INTO pos_voucher_grants (code, customer_phone, status, granted_at, nguon) VALUES ('KPVC', '0977', 'active', '2026-12-01T00:00:00', 'gioi_thieu')", 'pos_voucher_grants'],
    ['T3f (Q4) chỉ 1 gói khách', ["INSERT INTO pos_packages (id, code, name, tich_diem) VALUES (901, 'KPG', 'Gói thử', 0)",
      "INSERT INTO pos_customer_packages (customer_phone, package_id, total_qty, created_at) VALUES ('0977', 901, 1, '2026-12-01T00:00:00')"], 'pos_customer_packages', 'DELETE FROM pos_packages WHERE id = 901'],
    ['T3g (Q4) chỉ 1 dòng mua thẻ', "INSERT INTO pos_membership_purchases (customer_phone, tier_id, tier_name, price_paid, purchased_at, expires_at, loai) VALUES ('0977', 1, 'Vàng', 0, '2026-12-01T00:00:00', '2027-12-01T00:00:00', 'mua')", 'pos_membership_purchases'],
    ['T3h (Q4) chỉ 1 gift card đã bán', "INSERT INTO pos_gift_card (ma, menh_gia_id, ten, khach_tra, vao_tk, khuyen_mai, order_id, mua_luc, het_han_nhap, lan_in) VALUES ('KPGC', 1, 'Thẻ', 100000, 100000, 0, 1, '2026-12-01T00:00:00', '2027-12-01T00:00:00', 0)", 'pos_gift_card'],
  ];
  for (const [ten, sql, bang, don] of veTrong) {
    let chen = null;
    try { for (const c of [].concat(sql)) await B.db.run(c); chen = true; } catch (e) { chen = e.message; }
    if (chen !== true) { k(`${ten} → (dựng ca hỏng: ${String(chen).slice(0, 120)})`, false); continue; }
    const truoc = await B.bam();
    const x = await B.gui(TEP);
    k(`${ten} → 400 "Máy đang có dữ liệu…", kho không đổi`, x.status === 400 && x.code === 'KHOI_PHUC_TRANG_TIEN_BI_CHAN' && String(x.error).includes(LOI_MAY_CO)
      && (await B.bam()) === truoc, moTa(x));
    if (bang) await B.db.run(`DELETE FROM ${bang}`); else await B.db.run("UPDATE pos_wallets SET balance = 0 WHERE phone = '0988000000'");
    if (don) await B.db.run(don);
  }
  k('T3 sau các ca vế: máy B về y trạng thái đầu', (await B.bam()) === bamB0);

  const tepLech = sua(TEP, (wb, dong, dat) => { const d = dong('Giao dịch số dư'); d.find((x) => x.customer_phone === '0901000001').amount = 40000; dat('Giao dịch số dư', d); });
  {
    const x = await B.gui(tepLech);
    await giu('T6 tệp sửa tay 1 dòng sổ ví (mới) lệch số dư → 400 KHOI_PHUC_SO_LECH nêu I4, máy vẫn trống', x,
      (y) => y.status === 400 && y.code === 'KHOI_PHUC_SO_LECH' && (y.lech || []).some((l) => l.bat_bien === 'I4' && /0901000001/.test(l.mo_ta)));
  }
  const tepTrung = sua(TEP, (wb, dong, dat) => { const d = dong('Đơn hàng'); d.push({ ...d[0] }); dat('Đơn hàng', d); });
  await giu('T6b dòng hỏng (trùng khoá) ở trang Đơn hàng → 400 KHOI_PHUC_DONG_HONG nêu trang + dòng, không ghi gì', await B.gui(tepTrung),
    (x) => x.status === 400 && x.code === 'KHOI_PHUC_DONG_HONG' && x.trang === 'Đơn hàng' && Number(x.dong) > 1);
  const tepHongDM = sua(TEP, (wb, dong, dat) => { const d = dong('Sổ nợ kho'); d.push({ id: 1 }, { id: 1 }); dat('Sổ nợ kho', d); });
  await giu('T6c dòng hỏng ở trang SAU các trang tiền (Sổ nợ kho) → 400, không còn dòng tiền nào (tất cả hoặc không)', await B.gui(tepHongDM),
    (x) => x.status === 400 && x.code === 'KHOI_PHUC_DONG_HONG' && x.trang === 'Sổ nợ kho');
  await giu('T18 tệp MỘT bảng (khuôn /export/:table — Đơn hàng) → 400 KHOI_PHUC_TEP_KHONG_DU',
    await B.gui(sua(TEP, (wb) => { wb.SheetNames = ['Đơn hàng', '_Metadata']; wb.Sheets._Metadata = XLSX.utils.json_to_sheet([{ backup_date: NGAY + 'T12:00:00', tables: 'pos_orders' }]); })),
    (x) => x.status === 400 && x.code === 'KHOI_PHUC_TEP_KHONG_DU');
  await giu('T18b tệp toàn bộ bị xoá trang "Giao dịch số dư" → 400 KHOI_PHUC_TEP_KHONG_DU nêu trang thiếu', await B.gui(boTrang(TEP, 'Giao dịch số dư')),
    (x) => x.status === 400 && x.code === 'KHOI_PHUC_TEP_KHONG_DU' && JSON.stringify(x.thieu || []).includes('Giao dịch số dư'));
  const tepKhachLo = sua(TEP, (wb, dong, dat) => { const d = dong('Khách hàng'); d.find((x) => Number(x.id) === xoa).phone = '0909999999'; dat('Khách hàng', d); });
  await giu('T14b tệp đưa SĐT thật trở lại cho khách đã tự xoá → 400 KHOI_PHUC_KHACH_DA_XOA', await B.gui(tepKhachLo),
    (x) => x.status === 400 && x.code === 'KHOI_PHUC_KHACH_DA_XOA');
  // soát vòng 2 lỗi 3: xem trước dùng CÙNG cổng — chủ quán biết tệp hỏng ngay lúc xem, không phải sau khi gõ PIN
  await giu('T14c xem trước tệp đó → 400 KHOI_PHUC_KHACH_DA_XOA (cùng cổng với khôi phục)', await B.gui(tepKhachLo, { duong: '/preview-restore', pin: null }),
    (x) => x.status === 400 && x.code === 'KHOI_PHUC_KHACH_DA_XOA');
  // soát vòng 2 lỗi 4 (K5): tệp ghi bằng code CŨ chưa có một bảng tiền — _Metadata không kê bảng đó, trang cũng không có → KHÔNG bị "tệp không đủ"
  const tepCodeCu = sua(TEP, (wb, dong, dat) => {
    const m = dong('_Metadata'); m[0].tables = String(m[0].tables).split(',').filter((b) => b.trim() !== 'tb_da_gui').join(','); dat('_Metadata', m);
    wb.SheetNames = wb.SheetNames.filter((s) => s !== 'App - Tin đã gửi'); delete wb.Sheets['App - Tin đã gửi'];
  });
  await giu('T18c tệp code cũ (_Metadata không kê "App - Tin đã gửi", trang không có) → xem trước 200, không KHOI_PHUC_TEP_KHONG_DU',
    await B.gui(tepCodeCu, { duong: '/preview-restore', pin: null }), (x) => x.status === 200);
  // soát vòng 3 lỗi 1 (K5): máy NGUỒN có bước nâng cấp hỏng nên thiếu một bảng tiền (bangDangCo bỏ qua khi xuất) — _Metadata phải kê đúng bảng
  // ĐÃ XUẤT, không phải danh sách cố định; máy mới có đủ bảng thì tệp đó vẫn khôi phục được (không "tệp không đủ" oan)
  {
    const M = await dungMay('m');
    await M.db.run("INSERT INTO pos_customers (phone, name, created_at) VALUES ('0905000001', 'Khách M', ?)", [NGAY + 'T08:00:00']);
    await M.db.run(`INSERT INTO pos_wallets (phone, balance, total_topup, total_spent, created_at, updated_at, thuong, qua) VALUES ('0905000001', 10000, 10000, 0, ?, ?, 0, 0)`,
      [NGAY + 'T09:00:00', NGAY + 'T09:00:00']);
    await M.db.run('DROP TABLE nv_tb_da_gui');
    const xm = await M.goi('GET', '/export-all');
    M.sv.close();
    const keM = String(XLSX.utils.sheet_to_json(docTep(xm.tep).Sheets._Metadata)[0]?.tables).split(',').map((s) => s.trim());
    await giu('T18d máy nguồn thiếu bảng tiền (nv_tb_da_gui — bước nâng cấp hỏng) → _Metadata KHÔNG kê bảng đó (vẫn kê pos_orders), xem trước trên B 200',
      await B.gui(xm.tep, { duong: '/preview-restore', pin: null }),
      (x) => x.status === 200 && !keM.includes('nv_tb_da_gui') && keM.includes('pos_orders') && keM.includes('pos_wallets'));
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B] xem trước + khôi phục thành công');
  {
    const xp = await B.gui(TEP, { duong: '/preview-restore', pin: null });
    const t = xp.tom_tat || {};
    // soát vòng 3 lỗi 4: ngày sao lưu = ĐÚNG backup_date của tệp (không chỉ "có") — chủ quán nhận ra "tệp của ngày nào" bằng ô này
    const ngayA = XLSX.utils.sheet_to_json(wbA.Sheets._Metadata)[0]?.backup_date;
    k('T12 xem trước máy trống → 200 + tóm tắt = số TÍNH TAY: 3 đơn · ví 70.000 · điểm còn hạn 3 · ngày đơn cuối 10.12 11:00 · ngày sao lưu = backup_date của tệp',
      xp.status === 200 && t.so_don === 3 && t.tong_vi === 70000 && t.tong_diem === 3 && t.ngay_don_cuoi === NGAY + 'T11:00:00'
      && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/.test(String(ngayA)) && t.ngay_sao_luu === ngayA, `${moTa(xp)} · ${JSON.stringify(t)} · tệp ${ngayA}`);
    const tepNgay = sua(TEP, (wb, dong, dat) => { const m = dong('_Metadata'); m[0].backup_date = '2026-12-09T23:30:00'; dat('_Metadata', m); });
    const tg = (await B.gui(tepNgay, { duong: '/preview-restore', pin: null })).tom_tat;
    k('T12g tệp ghi backup_date 2026-12-09T23:30:00 → tóm tắt ngày sao lưu đúng chuỗi đó (tính tay)', tg?.ngay_sao_luu === '2026-12-09T23:30:00', JSON.stringify(tg));
    k('T12c xem trước không ghi gì', (await B.bam()) === bamB0);
    // soát vòng 2 lỗi 3: xem trước báo ĐÚNG trạng thái từng trang như khôi phục — trang gắn máy cũ "bỏ", không phải "sẽ khôi phục"
    const xemGan = GAN_MAY.map((b) => (xp.preview || []).find((m) => m.table === b));
    k('T12f xem trước: 7 trang gắn máy cũ (PIN, máy App, máy NV, màn khách ×2, trạm in, lệnh in) đều skipped GAN_VOI_MAY_CU',
      xemGan.every((m) => m?.status === 'skipped' && m?.code === 'GAN_VOI_MAY_CU'), JSON.stringify(xemGan.map((m) => [m?.table, m?.status, m?.code])));
    // soát vòng 2 lỗi 6: "Tổng ví" = số khách DÙNG ĐƯỢC — quà chào mừng đã hết hạn (chưa chốt) không tính (cùng vị từ quaConHan của ví)
    const quaVi = (han) => sua(TEP, (wb, dong, dat) => { const d = dong('Số dư'); Object.assign(d.find((x) => x.phone === '0901000001'), { qua: 5000, qua_het_han: han }); dat('Số dư', d); });
    const tv = async (han) => (await B.gui(quaVi(han), { duong: '/preview-restore', pin: null })).tom_tat?.tong_vi;
    const [het, con] = [await tv('2026-12-01T00:00:00'), await tv('2099-01-01T00:00:00')];
    k('T12d ví có quà 5.000 ĐÃ HẾT HẠN → Tổng ví 65.000 (tính tay: 50.000 + 20.000 − 5.000)', het === 65000, String(het));
    k('T12e cùng ví, quà CÒN HẠN → Tổng ví 70.000 (quà còn hạn là tiền khách dùng được)', con === 70000, String(con));
  }
  const pinB0 = (await B.db.queryOne('SELECT pin_bam FROM pos_pin_chu_quan WHERE id = 1')).pin_bam;
  const ganB0 = await ganMay();
  // FACEID-1: máy B "trống" theo sổ tiền nhưng đã có khách bật Face ID (khách id 1) — tệp thay danh sách khách → khoá cũ không được mở nhầm sang khách cùng id
  const cam = await B.db.run("INSERT INTO pos_kh_passkey (khach_id, ma_khoa, khoa_cong_khai, dem, truyen, ten_may, bat_luc) VALUES (1, 'khoa-cu-may-b', 'x', 0, '[]', 'iPhone', '2026-12-25T10:00:00')").catch(() => null);
  const x1 = await B.gui(TEP, { ten: 'POS-backup-2026-12-10.xlsx' });
  k('T13f (FACEID-1) khôi phục sổ tiền → không còn khoá Face ID cũ nào trên máy', x1.status === 200 && !!cam && Number((await B.db.queryOne('SELECT COUNT(*) AS n FROM pos_kh_passkey').catch(() => ({ n: -1 }))).n) === 0, moTa(x1));
  k('T1 máy trống + tệp đủ + PIN → 200', x1.status === 200 && x1.success === true, moTa(x1));
  k('T1b kiểm sổ: 0 dòng ĐỎ (so_sach.do = 0)', x1.so_sach && x1.so_sach.do === 0, JSON.stringify(x1.so_sach));
  {
    const xb = await B.goi('GET', '/export-all');
    const wbB = docTep(xb.tep);
    const daChep = (x1.results || []).filter((r) => r.status === 'restored').map((r) => r.sheet);
    const lech = daChep.filter((s) => s !== 'Cài đặt' && oCua(wbA, s) !== oCua(wbB, s));
    const can = ['Khách hàng', 'Số dư', 'Đơn hàng', 'Giao dịch số dư', 'Giao dịch điểm thưởng', 'Mã ưu đãi khách mới', 'Khách tự xoá tài khoản', 'App - Tin đã gửi',
      'Giao hàng - Kho mã giảm phí Aha', 'Giao hàng - Lượt dùng mã Ahamov'];   // hai tên trang đã bị Excel cắt ở 31 ký tự
    k(`T1c các trang tiền + khách được chép và BẰNG máy A từng ô (${can.length} trang chính)`, can.every((s) => daChep.includes(s)) && !lech.length,
      `thiếu: ${can.filter((s) => !daChep.includes(s)).join(', ')} · lệch: ${lech.join(', ')}`);
    const nl = await B.db.queryOne("SELECT don_vi_hien, he_so_doi FROM kho_nguyen_lieu WHERE ten = 'Bột kg'");
    k('T20 tệp mới (sổ nâng cấp trong tệp có bước 65) vào máy mới → nguyên liệu "hiện kg" giữ kg / hệ số 1 (không đổi oan sang g)',
      nl?.don_vi_hien === 'kg' && Number(nl?.he_so_doi) === 1, JSON.stringify(nl));
    const lechB = await lechCua(B);
    k('T1d bất biến trên B sau khôi phục: 0 lệch', !lechB.length, lechB.join(' | '));
    const kq = Object.fromEntries((x1.results || []).map((r) => [r.sheet, r]));
    const kqGan = GAN_MAY.map((b) => (x1.results || []).find((r) => r.table === b));
    k('T13 7 trang LUÔN BỎ (PIN, máy App, máy NV, màn khách ×2, trạm in, lệnh in — mỗi trang có dòng ở A) → skipped GAN_VOI_MAY_CU, không chặn cả tệp',
      kqGan.every((r) => r?.status === 'skipped' && r?.code === 'GAN_VOI_MAY_CU'), JSON.stringify(kqGan.map((r) => [r?.table, r?.status, r?.code])));
    k('T13e máy NV / màn khách / trạm in / lệnh in / máy App của B giữ y của B (không lấy của A)', (await ganMay()) === ganB0);
    const pinB1 = (await B.db.queryOne('SELECT pin_bam FROM pos_pin_chu_quan WHERE id = 1'))?.pin_bam;
    const dem = async (b) => Number((await B.db.queryOne(`SELECT COUNT(*) AS n FROM ${b}`)).n);
    k('T13b PIN của B giữ nguyên; máy nhận thông báo / lệnh in của A không sang B', pinB1 === pinB0 && (await dem('tb_thiet_bi')) === 0 && (await dem('pos_lenh_in')) === 0);
    const khoa = await B.db.queryOne("SELECT value FROM pos_settings WHERE key = 'khoa_sao_luu_pos'");
    k('T13c khoá sao lưu tự động của B giữ nguyên', khoa?.value === 'bam_khoa_cua_B', JSON.stringify(khoa));
    const km = (x1.results || []).filter((r) => /^tb_km_/.test(r.table));
    k('T13d chế độ sổ tiền vẫn BỎ trang tin ưu đãi App (tin hẹn giờ không sống lại): có trang tb_km_* bỏ với TIN_KM_KHONG_KHOI_PHUC, không trang nào được chép',
      km.some((r) => r.code === 'TIN_KM_KHONG_KHOI_PHUC') && km.every((r) => r.status === 'skipped'), JSON.stringify(km.map((r) => [r.table, r.status, r.code])));
    const kh = await B.db.queryOne('SELECT phone, phien_so FROM pos_customers WHERE id = ?', [xoa]);
    k('T14 khách đã tự xoá vẫn ẩn danh (XOA-), phien_so = tệp; nhật ký xoá chép theo', kh?.phone === `XOA-${xoa}` && Number(kh?.phien_so) === 1
      && (await dem('pos_xoa_tai_khoan')) === 1, JSON.stringify(kh));
    const ma = await B.db.queryOne("SELECT claimed_at, claimed_phone FROM pos_signup_codes WHERE code = 'KPMA01'");
    k('T15 mã bill đã dùng vẫn là đã dùng', ma?.claimed_at === NGAY + 'T10:05:00' && ma?.claimed_phone === '0903000003', JSON.stringify(ma));
    imLang();
    const diemA = await A.diemKhach.layDiemKhach('0901000001'), diemB = await B.diemKhach.layDiemKhach('0901000001');
    const lt = (await B.doiSoat.tongHop(NGAY, NGAY)).lam_tron;
    noiLai();
    k('T16 điểm đọc bằng hàm của /api/kh (layDiemKhach) trên B = A', diemB?.points === 3 && diemA?.points === 3, `${JSON.stringify(diemA?.points)} / ${JSON.stringify(diemB?.points)}`);
    k('T19 tiền thừa CHỜ nhận đã quá hạn trong tệp vẫn quá hạn ở B (Đối soát: hết hạn 600đ, chờ 0đ)', lt?.het_han === 600 && lt?.cho === 0, JSON.stringify(lt));
    const nk = await B.db.query("SELECT ai, moi FROM pos_nhat_ky_cai_dat WHERE cua = 'khoi_phuc_so_tien'");
    k('T17 nhật ký: đúng MỘT dòng "Khôi phục sổ tiền từ tệp POS-backup-2026-12-10.xlsx (ngày đơn cuối …)", người = chủ quán', nk.length === 1
      && /Khôi phục sổ tiền từ tệp POS-backup-2026-12-10\.xlsx \(ngày đơn cuối 2026-12-10/.test(String(nk[0].moi)) && !!nk[0].ai, JSON.stringify(nk));
  }
  {
    const truoc = await B.bam();
    const x = await B.gui(TEP);
    k('T8 khôi phục lần 2 (máy đã có dữ liệu) → 400, không đổi gì', x.status === 400 && x.code === 'KHOI_PHUC_TRANG_TIEN_BI_CHAN' && (await B.bam()) === truoc, moTa(x));
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C] hai lần bấm cùng lúc');
  {
    const C = await dungMay('c');
    await C.datPin(PIN_B);
    const [p, q] = await Promise.all([C.gui(TEP), C.gui(TEP)]);
    const ma = [p.status, q.status].sort();
    const n = Number((await C.db.queryOne('SELECT COUNT(*) AS n FROM pos_orders')).n);
    k('T9 đua: đúng MỘT 200, lần kia 400 / 409; đơn = 3 (không nhân đôi)', ma[0] === 200 && [400, 409].includes(ma[1]) && n === 3, `${moTa(p)} | ${moTa(q)} · đơn ${n}`);
  }

  muc('[D] máy trống lúc xem, có đơn chen vào TRƯỚC giao dịch ghi');
  {
    const D = await dungMay('d');
    await D.datPin(PIN_B);
    D.may.moc = () => D.db.run("INSERT INTO pos_orders (code, total, payment_method, status, payment_status, created_at) VALUES ('KP-CHEN', 0, 'cash', 'completed', 'paid', '2026-12-11T00:00:00')");
    const x = await D.gui(TEP);
    const n = Number((await D.db.queryOne('SELECT COUNT(*) AS n FROM pos_orders')).n);
    k('T10 đo máy trống TRONG giao dịch: đơn chen vào sau phép đo sớm → 400, chỉ còn đúng đơn chen', x.status === 400 && x.code === 'KHOI_PHUC_TRANG_TIEN_BI_CHAN' && n === 1, `${moTa(x)} · đơn ${n}`);
    // soát vòng 1 lỗi 1: đo bằng kết nối NGOÀI sau khi mở giao dịch (BEGIN lười chưa giữ khoá) để hở một khe — đơn ghi vào khe đó bị lệnh xoá của khôi phục
    // xoá mất, không ai biết. Móc chen một đơn NGAY SAU mọi lần đo "máy trống" qua kết nối ngoài kể từ lúc mở giao dịch ghi.
    const H = await dungMay('h');
    await H.datPin(PIN_B);
    let moGD = false, daChen = false;
    H.may.moc = async () => { moGD = true; };
    H.may.sauDoc = async (sql) => {
      if (!moGD || daChen || !/pos_membership_purchases/.test(sql)) return;
      daChen = true;
      await H.db.run("INSERT INTO pos_orders (code, total, payment_method, status, payment_status, created_at) VALUES ('KP-CHEN2', 0, 'cash', 'completed', 'paid', '2026-12-11T00:00:00')");
    };
    const xh = await H.gui(TEP);
    H.may.sauDoc = null;
    const ma = (await H.db.query('SELECT code FROM pos_orders ORDER BY id')).map((d) => d.code);
    k('T10b phép đo quyết định là câu ĐẦU của chính giao dịch ghi (không đo qua kết nối ngoài sau khi mở giao dịch — đơn chen vào khe sẽ bị xoá mất) → 200, đúng 3 đơn của tệp',
      xh.status === 200 && !daChen && ma.length === 3 && !ma.includes('KP-CHEN2'), `${moTa(xh)} · đo ngoài sau BEGIN: ${daChen} · đơn ${ma.join(',')}`);
    H.sv.close();
  }

  muc('[E] tệp cũ ghi trước GIO-VN-1 (giờ UTC đuôi Z)');
  {
    const E = await dungMay('e');
    await E.datPin(PIN_B);
    const tepCu = sua(TEP, (wb, dong, dat) => {
      const m = dong('_Metadata'); m[0].backup_date = '2026-12-10T05:00:00.000Z'; dat('_Metadata', m);
      const d = dong('Đơn hàng'); for (const o of d) o.created_at = '2026-12-10T03:00:00.000Z'; dat('Đơn hàng', d);
    });
    const x = await E.gui(tepCu);
    const gio = (await E.db.query('SELECT DISTINCT created_at FROM pos_orders')).map((r) => r.created_at);
    k('T7 tệp cũ → 200; giờ đơn đổi như bước 012 (03:00Z → 2026-12-10T10:00:00)', x.status === 200 && gio.length === 1 && gio[0] === '2026-12-10T10:00:00', `${moTa(x)} · ${gio}`);
    // K5 của bản vá T20: tệp ghi TRƯỚC bước 065 (sổ nâng cấp trong tệp chưa có 65, ngày sao lưu cũ) vẫn đổi đơn vị hiện như bước 065 (KHO-DON-VI-2 A3)
    const G = await dungMay('g');
    await G.datPin(PIN_B);
    const tepTruoc065 = sua(TEP, (wb, dong, dat) => {
      const m = dong('_Metadata'); m[0].backup_date = '2026-01-02T08:00:00'; dat('_Metadata', m);
      dat('Nâng cấp dữ liệu', dong('Nâng cấp dữ liệu').filter((d) => Number(d.so) < 65));
    });
    const xg = await G.gui(tepTruoc065);
    const nl = await G.db.queryOne("SELECT don_vi_hien, he_so_doi FROM kho_nguyen_lieu WHERE ten = 'Bột kg'");
    k('T20b tệp ghi trước bước 065 (sổ nâng cấp trong tệp chưa có 65) → 200, nguyên liệu "hiện kg" đổi sang g / hệ số 0,001 như bước 065 (K5)',
      xg.status === 200 && nl?.don_vi_hien === 'g' && Number(nl?.he_so_doi) === 0.001, `${moTa(xg)} · ${JSON.stringify(nl)}`);
    G.sv.close();
  }

  muc('[F] lệch CŨ (Q1 = b): vẫn khôi phục, liệt kê');
  {
    const F = await dungMay('f');
    await F.datPin(PIN_B);
    const tepCuLech = sua(TEP, (wb, dong, dat) => { const d = dong('Giao dịch số dư'); d.find((x) => x.customer_phone === '0901000002').amount = 15000; dat('Giao dịch số dư', d); });
    const x = await F.gui(tepCuLech);
    const nk = await F.db.query("SELECT moi FROM pos_nhat_ky_cai_dat WHERE cua = 'khoi_phuc_so_tien'");
    // tính tay: sổ ví 0901000002 còn 15.000 ≠ số dư 20.000 (I4) và ≠ tổng nạp 20.000 (I18) — cả hai mốc sau 01.09 → đúng 2 dòng LỆCH CŨ, 0 cần xem
    const cu = (x.so_sach?.cu || []).map((l) => l.bat_bien).sort().join(',');
    k('T6d sổ ví ngày 01.09 (trước mốc I4 / I18) lệch → 200, so_sach.cu = I4 + I18 của ví 0901000002, nhật ký "lệch cũ 2, cần xem 0"', x.status === 200
      && x.so_sach?.do === 0 && cu === 'I18,I4' && (x.so_sach.cu || []).every((l) => /0901000002/.test(l.mo_ta))
      && /lệch cũ 2, cần xem 0\b/.test(String(nk[0]?.moi)) && nk.length === 1, `${moTa(x)} · ${JSON.stringify(x.so_sach)} · ${JSON.stringify(nk)}`);
    F.sv.close();
    // soát vòng 2 lỗi 2: Q1 = b hứa HAI nhóm không chặn — LỆCH CŨ (T6d) và CẦN XEM. Mã chiết khấu ngày 10.12 đã dùng 2/1 lượt (I13, nhóm CẦN XEM;
    // ngày sau mốc I13 14.10 nên không phải lệch cũ) → tính tay: đúng 1 dòng cần xem, 0 lệch cũ, 0 đỏ.
    const J = await dungMay('j');
    await J.datPin(PIN_B);
    const tepCanXem = sua(TEP, (wb, dong, dat) => dat('Mã chiết khấu', [{ id: 1, code: 'KPCX', discount_type: 'percent', discount_value: 10, usage_limit: 1,
      used_count: 2, is_active: 1, created_by: 'chu', created_at: NGAY + 'T08:00:00' }]));
    // soát vòng 3 lỗi 2: tên tệp do người dùng đặt đi vào nhật ký — có ký tự điều khiển và dài 128 ký tự → nhật ký giữ 80 ký tự đầu SAU khi bỏ
    // ký tự điều khiển (tính tay: 'POS-' + 76 chữ x). Dùng TAB: busboy (multipart.js FIELD_VCHAR) chỉ nhận TAB trong nhóm 0–31 — BEL / ESC làm
    // hỏng phần đầu tệp ("Malformed part header", 500 trước khi vào route — đo ở vòng sửa 4)
    const xj = await J.gui(tepCanXem, { ten: 'POS\t\t-' + 'x'.repeat(117) + '.xlsx' });
    const nkJ = await J.db.query("SELECT moi FROM pos_nhat_ky_cai_dat WHERE cua = 'khoi_phuc_so_tien'");
    k('T6e mã chiết khấu dùng quá lượt (I13 — CẦN XEM) → 200, so_sach.can_xem = I13 của mã KPCX, so_can_xem 1, cu 0, nhật ký "lệch cũ 0, cần xem 1"',
      xj.status === 200 && xj.so_sach?.do === 0 && xj.so_sach?.so_can_xem === 1 && xj.so_sach?.so_cu === 0 && xj.so_sach.can_xem[0]?.bat_bien === 'I13'
      && /KPCX/.test(xj.so_sach.can_xem[0]?.mo_ta) && /lệch cũ 0, cần xem 1\b/.test(String(nkJ[0]?.moi)), `${moTa(xj)} · ${JSON.stringify(xj.so_sach)} · ${JSON.stringify(nkJ)}`);
    k('T17b tên tệp có ký tự điều khiển (TAB) + dài 128 ký tự → nhật ký ghi đúng "POS-" + 76 chữ x (bỏ ký tự điều khiển, cắt 80)',
      nkJ.length === 1 && String(nkJ[0]?.moi).includes(`từ tệp ${'POS-' + 'x'.repeat(76)} (ngày đơn cuối`), JSON.stringify(nkJ));
    J.sv.close();
  }

  for (const m of [A, B]) m.sv.close();
  console.log(`\n  ${dat} đạt · ${hong} hỏng\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => {
  noiLai();
  console.error(`\n✖ Bài thử sập: ${e.stack || e.message}\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(2);
});
