#!/usr/bin/env node
/**
 * DON-DEP-1 A3 — ĐẾM số lượt gọi kho (libsql) lúc máy chủ khởi động. Chạy ở GỐC kho POS:
 *     node cong_cu/do_khoi_dong.js [--may-chu <thư mục server>] [--chi-tiet]
 * Kho TẠM (file), không đụng data/ hay Turso. Khởi động HAI lần trên cùng kho: lần 1 = kho mới, lần 2 = kho đã có dữ liệu — lần 2 là
 * hình dạng thật trên Render mỗi lần máy ngủ dậy (Turso: mỗi lượt là một chuyến mạng). Đếm mọi execute / batch (1 batch = 1 chuyến) /
 * commit / rollback của client; mở giao dịch không tính (Turso gộp BEGIN với câu đầu).
 * In: `LƯỢT KHO lần 1: N · lần 2: M`; --chi-tiet in thêm các câu lặp nhiều nhất ở lần 2. Là số đo TRƯỚC / SAU của việc gộp câu đọc.
 * Bài thử cong_cu/thu_DONDEP1.js dùng lại `dungMay` (cùng bộ đếm, không chép).
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..');

/**
 * Dựng MỘT máy thử: kho file tạm + bộ đếm gắn vào libsql. Trả { db, khoiDong }; mỗi `khoiDong()` chạy `initDatabase()` một lần trên
 * CÙNG kho và trả { luot, cau } (cau: Map câu → số lần). Gọi MỘT lần mỗi tiến trình (stub ketNoiKho + libsql là của cả tiến trình).
 */
function dungMay(mayChu) {
  const fileKho = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'do_khoi_dong_')), 'kho.db');
  const duongKN = require.resolve(path.join(mayChu, 'ketNoiKho.js'));
  require.cache[duongKN] = {
    id: duongKN, filename: duongKN, loaded: true,
    exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + fileKho } }), diaChiSX: () => '', FILE_THU: fileKho },
  };
  let luot = 0;
  let cau = new Map();
  const ghi = (sql) => { luot++; const k = String(typeof sql === 'string' ? sql : sql?.sql ?? '').replace(/\s+/g, ' ').trim().slice(0, 110); cau.set(k, (cau.get(k) || 0) + 1); };
  const libsql = require(path.join(GOC, 'node_modules', '@libsql', 'client'));
  const taoGoc = libsql.createClient;
  libsql.createClient = (...a) => {
    const c = taoGoc(...a);
    const execGoc = c.execute.bind(c), batchGoc = c.batch.bind(c), txGoc = c.transaction.bind(c);
    c.execute = (s, ...r) => { ghi(s); return execGoc(s, ...r); };
    c.batch = (ds, ...r) => { ghi('BATCH ' + ds.length + ' câu: ' + (typeof ds[0] === 'string' ? ds[0] : ds[0]?.sql)); return batchGoc(ds, ...r); };   // một batch = MỘT chuyến mạng
    c.transaction = async (...r) => {
      const tx = await txGoc(...r);
      const e = tx.execute.bind(tx);
      tx.execute = (s, ...x) => { ghi(s); return e(s, ...x); };   // Turso gộp BEGIN với câu đầu → mở giao dịch không tính riêng
      const cm = tx.commit.bind(tx), rb = tx.rollback.bind(tx);
      tx.commit = (...x) => { ghi('COMMIT'); return cm(...x); };
      tx.rollback = (...x) => { ghi('ROLLBACK'); return rb(...x); };
      return tx;
    };
    return c;
  };
  const db = require(path.join(mayChu, 'database.js'));
  const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
  const khoiDong = async () => {
    luot = 0; cau = new Map();
    console.log = () => {}; console.error = () => {}; console.warn = () => {};
    try { await db.initDatabase(); } finally { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; }
    return { luot, cau };
  };
  return { db, khoiDong };
}

module.exports = { dungMay };

if (require.main === module) {
  (async () => {
    const iMC = process.argv.indexOf('--may-chu');
    const may = dungMay(path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server')));
    const lan1 = await may.khoiDong();
    const lan2 = await may.khoiDong();
    console.log(`LƯỢT KHO lần 1: ${lan1.luot} · lần 2: ${lan2.luot}`);
    if (process.argv.includes('--chi-tiet')) for (const [s, n] of [...lan2.cau].sort((a, b) => b[1] - a[1])) console.log(`${String(n).padStart(4)} × ${s}`);
    process.exit(0);
  })().catch((e) => { console.error('✗ do_khoi_dong sập:', e.message); process.exit(2); });
}
