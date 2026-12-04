#!/usr/bin/env node
/**
 * TỰ THỬ POS NHƯ NGƯỜI (TU-THU-1) — trình duyệt thật bấm các màn chính trên KHO TẠM, chụp ảnh từng bước, báo chỗ hỏng.
 *
 *  Chạy ở GỐC kho:  node cong_cu/tu_thu/chay.js [--chi <chuỗi trong tên file kịch bản>] [--ra <thư mục báo cáo>] [--may-chu <thư mục server>]
 *
 *  AN TOÀN: nạp cong_cu/gia_lap/chay.js — phép A1 ở ĐẦU file đó chạy trước mọi thứ (thấy biến môi trường máy thật → TỪ CHỐI, thoát 3);
 *  máy chủ dựng bằng main({ thuMuc }) của gia_lap: kho tạm, không nạp tệp bí mật của máy, khoá giả. Thêm ở đây (khoá, không lời dặn):
 *   - fetch của tiến trình chỉ được gọi 127.0.0.1 — mọi địa chỉ khác ném lỗi (Ahamove, ngân hàng, Zalo… không bao giờ tới được);
 *   - trình duyệt chặn mọi yêu cầu ra ngoài 127.0.0.1;
 *   - Ahamove là máy GIẢ cục bộ (ahamove_gia.js); biến cổng QR / ngân hàng bị xoá trước khi máy chủ nạp.
 *  Thoát: 0 mọi bước đạt · 1 có bước hỏng · 2 sập · 3 từ chối chạy (A1 của gia_lap).
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..', '..');
const thamSo = (ten, macDinh) => { const i = process.argv.indexOf(ten); return i > 0 ? process.argv[i + 1] : macDinh; };
const viet = (s) => process.stdout.write(s + '\n');
const { main: dungMay } = require('../gia_lap/chay.js');   // A1 của gia_lap chạy NGAY ở dòng này
const { dungAhamoveGia } = require('./ahamove_gia.js');
const { vietBaoCao } = require('./bao_cao.js');

// ── Khoá mạng: chỉ 127.0.0.1 ──────────────────────────────────────────────
const laNoiBo = (u) => { try { return ['127.0.0.1', 'localhost'].includes(new URL(String(u)).hostname); } catch { return false; } };
const fetchGoc = globalThis.fetch;
globalThis.fetch = (u, ...a) => (laNoiBo(u?.url ?? u) ? fetchGoc(u, ...a) : Promise.reject(new Error('tu_thu: chặn gọi ra ngoài ' + String(u?.url ?? u).slice(0, 60))));

const MAT_KHAU = 'tu_thu_1357';
const KHUNG = { may_tinh: { width: 1280, height: 800 }, dien_thoai: { width: 390, height: 844 } };

async function chay() {
  const t0 = Date.now();
  const thuMuc = fs.mkdtempSync(path.join(os.tmpdir(), 'tu_thu_'));
  process.on('exit', () => fs.rmSync(thuMuc, { recursive: true, force: true }));
  const ra = path.resolve(thamSo('--ra', path.join(os.tmpdir(), 'tu_thu_bao_cao')));
  fs.rmSync(ra, { recursive: true, force: true });
  fs.mkdirSync(path.join(ra, 'anh'), { recursive: true });

  const aha = await dungAhamoveGia();   // đặt biến Ahamove của tiến trình này trỏ về máy giả
  const may = await dungMay({ thuMuc });
  const goc = may.goc.replace(/\/api\/pos$/, '');
  const bcrypt = require(require.resolve('bcryptjs', { paths: [path.join(GOC, 'server')] }));
  await may.db.run('UPDATE pos_users SET password = ?', [await bcrypt.hash(MAT_KHAU, 4)]);
  const nguoi = Object.fromEntries((await may.db.query("SELECT role, username FROM pos_users WHERE username IN ('admin', 'nv_gia_lap')")).map((u) => [u.role, u.username]));

  const { chromium } = require('playwright');
  const trinh = await chromium.launch();
  const ketQua = [];   // { kb, khung, buoc: [{ ten, dat, lyDo, anh }] }
  const chi = thamSo('--chi', '');
  const tep = fs.readdirSync(path.join(__dirname, 'kich_ban')).filter((f) => /^\d+_.+\.js$/.test(f) && f.includes(chi)).sort();
  if (!tep.length) throw new Error('không có kịch bản nào khớp --chi ' + chi);
  for (const f of tep) {
    const kb = require(path.join(__dirname, 'kich_ban', f));
    for (const khung of kb.khung || ['may_tinh']) {
      const nguCanh = await trinh.newContext({ viewport: KHUNG[khung], locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' });
      await nguCanh.route('**/*', (r) => (laNoiBo(r.request().url()) ? r.continue() : r.abort()));
      const trang = await nguCanh.newPage();
      trang.setDefaultTimeout(10000);
      const kq = { kb: f.replace(/\.js$/, ''), khung, buoc: [] };
      ketQua.push(kq);
      const loiTrang = [];
      trang.on('pageerror', (e) => loiTrang.push(e.message));
      const t = taoBo({ trang, goc, may, nguoi, kq, ra, loiTrang, aha });
      try { await kb.chay(t); } catch (e) { if (!e.daGhi) await t.ghiHong('(ngoài bước)', e); }
      await nguCanh.close();
      const hong = kq.buoc.filter((b) => !b.dat).length;
      viet(`  ${hong ? '✗' : '✓'} ${kq.kb} [${khung}] ${kq.buoc.length - hong}/${kq.buoc.length}`);
    }
  }
  await trinh.close();
  const tat = ketQua.flatMap((k) => k.buoc);
  const dat = tat.filter((b) => b.dat).length;
  const giay = Math.round((Date.now() - t0) / 1000);
  vietBaoCao(ra, ketQua, { dat, tong: tat.length, giay });
  ketQua.forEach((k) => k.buoc.filter((b) => !b.dat).forEach((b) => viet(`  ✗ ${k.kb} [${k.khung}] · ${b.ten} — ${b.lyDo}`)));
  viet(`Báo cáo: ${path.join(ra, 'index.html')}`);
  viet(`Tự thử: ĐẠT ${dat} / ${tat.length} bước · ${giay} s · ${dat === tat.length ? 'ĐẠT' : 'KHÔNG ĐẠT'}`);
  process.exit(dat === tat.length && tat.length ? 0 : 1);
}

/** Bộ công cụ cho kịch bản. Mỗi bước: chạy, chụp ảnh, ghi đạt / hỏng. Bước hỏng → dừng kịch bản (các bước sau dựa vào nó). */
function taoBo({ trang, goc, may, nguoi, kq, ra, loiTrang, aha }) {
  const anh = async (ten) => {
    const p = `anh/${String(kq.buoc.length + 1).padStart(2, '0')}_${kq.kb}_${kq.khung}.png`;
    try { await trang.screenshot({ path: path.join(ra, p) }); return p; } catch { return ''; }
  };
  const t = {
    trang, goc, db: may.db, aha, ctx: may.ctx, khung: kq.khung,
    q: (sql, a = []) => may.db.query(sql, a),
    so: async (sql, a = []) => Number(Object.values((await may.db.queryOne(sql, a)) || { x: NaN })[0]),
    api: (ai, method, url, body) => may.ctx.goi(ai, method, url, body),
    async ghiHong(ten, e) {
      kq.buoc.push({ ten, dat: false, lyDo: String(e && e.message || e).split('\n')[0].slice(0, 300), anh: await anh(ten) });
    },
    async buoc(ten, fn) {
      const truoc = loiTrang.length;
      try {
        await fn();
        if (loiTrang.length > truoc) throw new Error('lỗi JS trên trang: ' + loiTrang.slice(truoc).join(' · '));
      } catch (e) {
        await t.ghiHong(ten, e);
        e.daGhi = true;
        throw e;
      }
      kq.buoc.push({ ten, dat: true, anh: await anh(ten) });
    },
    /** Đăng nhập qua ô của màn Đăng nhập. vai: 'owner' | 'staff'. */
    async dangNhap(vai) {
      await trang.goto(goc + '/login');
      await trang.getByPlaceholder('Nhập tên đăng nhập').fill(nguoi[vai]);
      await trang.getByPlaceholder('Nhập mật khẩu').fill(MAT_KHAU);
      await trang.locator('button.login-btn').click();
      await trang.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 10000 });
    },
    /** Đăng xuất bằng nút "Đăng xuất" (điện thoại: mở ngăn "Thêm" trước). */
    async dangXuat() {
      const nut = trang.getByRole('button', { name: 'Đăng xuất' });
      if (!(await nut.isVisible())) await trang.getByText('Thêm', { exact: true }).last().click();
      await nut.click();
    },
    /** Chờ chữ hiện trên màn (chuỗi hoặc RegExp). */
    thay: (chu, tuy = {}) => trang.getByText(chu, tuy).first().waitFor({ timeout: 10000 }),
    /** Thông báo XANH có chữ khớp; đồng thời KHÔNG có thông báo đỏ. */
    async baoXanh(chu) {
      await trang.locator('.thong-bao-xong', { hasText: chu }).first().waitFor({ timeout: 10000 });
      await t.khongDo();
    },
    /** Thông báo ĐỎ có chữ khớp. */
    baoDo: (chu) => trang.locator('.thong-bao-loi', { hasText: chu }).first().waitFor({ timeout: 10000 }),
    async khongDo() {
      const n = await trang.locator('.thong-bao-loi').count();
      if (n) throw new Error('có thông báo đỏ: ' + (await trang.locator('.thong-bao-loi').first().innerText()).replace(/\s+/g, ' '));
    },
    /** Màn Bán hàng: chạm thẻ món theo tên. */
    chamMon: (ten) => trang.locator('button.bh-mon', { hasText: ten }).first().click(),
    /** Điện thoại: giỏ ở trang riêng — bấm thanh "Xem giỏ". Máy tính: giỏ luôn hiện. */
    async moGio() {
      const nut = trang.locator('.bh-thanh-gio button');
      if (await nut.count()) await nut.click();
    },
    /** Chờ máy chủ ghi đủ n lần in của đơn (pos_invoice_logs — màn gọi /settings/invoice/log trước khi mở hộp in). */
    async choIn(id, n) {
      for (let i = 0; i < 50; i++) {
        if (await t.so('SELECT COUNT(*) FROM pos_invoice_logs WHERE order_id = ?', [id]) >= n) return;
        await trang.waitForTimeout(200);
      }
      throw new Error(`máy chủ chưa ghi lần in thứ ${n} của đơn ${id}`);
    },
    /** Dữ liệu dùng chung (gọi lại được): topping "Trân châu tu thu" + ghi chú nhanh cho Hồng Tân Sinh — qua API chủ quán như màn Kho. */
    async chuanBiTopping() {
      if (await t.so("SELECT COUNT(*) FROM pos_products WHERE name = 'Trân châu tu thu'")) return;
      const tp = await t.api('chu', 'POST', '/products', { name: 'Trân châu tu thu', category: 'topping', price: 5000 });
      const id = tp.product?.id;
      t.dung(tp.status === 200 || tp.status === 201, 'tạo topping: HTTP ' + tp.status + ' ' + (tp.error || ''));
      const mon = await t.so("SELECT id FROM pos_products WHERE name = 'Hồng Tân Sinh'");
      const r = await t.api('chu', 'PUT', '/products/' + mon, { topping_cho_mon: [id], ghi_chu_nhanh: ['Ít đá', 'Ít ngọt'] });
      t.dung(r.status === 200, 'gắn topping: HTTP ' + r.status + ' ' + (r.error || ''));
      await require(path.join(GOC, 'cong_cu', 'gia_lap', 'monThu.js')).dungMonThu(t.db);   // topping mới: công thức + lô như mọi món thử
    },
    /** "45.000đ" → 45000 */
    soTien: (s) => Number(String(s).replace(/[^\d-]/g, '')),
    bang(a, b, nhan) { if (a !== b) throw new Error(`${nhan}: màn ${a} ≠ máy chủ ${b}`); },
    dung(dk, nhan) { if (!dk) throw new Error(nhan); },
  };
  return t;
}

chay().catch((e) => { viet(`Tự thử: SẬP — ${e && e.stack ? e.stack.split('\n').slice(0, 3).join(' · ') : e}`); process.exit(2); });
