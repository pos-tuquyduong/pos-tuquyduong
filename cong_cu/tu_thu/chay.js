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
 *   - Ahamove là máy GIẢ cục bộ (ahamove_gia.js — xoá trước mọi biến cổng QR / ngân hàng / Ahamove của máy); cổng QR là SePay với tài
 *     khoản + khoá GIẢ (ngan_hang_gia.js) — "khách chuyển khoản" = tin báo tiền về có chữ ký gửi tới chính máy chủ tự thử.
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
const { datNganHangGia } = require('./ngan_hang_gia.js');
const { vietBaoCao } = require('./bao_cao.js');

// ── Khoá mạng: chỉ 127.0.0.1 ──────────────────────────────────────────────
const laNoiBo = (u) => { try { return ['127.0.0.1', 'localhost'].includes(new URL(String(u)).hostname); } catch { return false; } };
const fetchGoc = globalThis.fetch;
globalThis.fetch = (u, ...a) => (laNoiBo(u?.url ?? u) ? fetchGoc(u, ...a) : Promise.reject(new Error('tu_thu: chặn gọi ra ngoài ' + String(u?.url ?? u).slice(0, 60))));
// Đường song song của fetch (http / https / net theo TÊN máy): khoá phân giải tên — chỉ localhost (địa chỉ IP viết thẳng không qua đây).
const dns = require('dns');
const tenNoiBo = (ten) => ten === 'localhost' || ten === '127.0.0.1';
const loiTen = (ten) => Object.assign(new Error('tu_thu: chặn phân giải ' + String(ten).slice(0, 60)), { code: 'ENOTFOUND' });
const lookupGoc = dns.lookup;
dns.lookup = (ten, ...a) => (tenNoiBo(ten) ? lookupGoc(ten, ...a) : process.nextTick(a[a.length - 1], loiTen(ten)));
const lookupHuaGoc = dns.promises.lookup;
dns.promises.lookup = (ten, ...a) => (tenNoiBo(ten) ? lookupHuaGoc(ten, ...a) : Promise.reject(loiTen(ten)));

const MAT_KHAU = 'tu_thu_1357';
const PIN_CHU = '9753';   // PIN chủ quán của kho tạm (đặt lúc dựng — nhiều thao tác Cài đặt / gói / cấp hạng đòi PIN)
const KHUNG = { may_tinh: { width: 1280, height: 800 }, dien_thoai: { width: 390, height: 844 } };

/** Thư mục báo cáo (--ra): chưa có → tạo; rỗng hoặc mang dấu báo cáo tự thử → dọn rồi tạo lại; có file khác → TỪ CHỐI (không bao giờ xoá
 *  thư mục của người dùng — vd `--ra .` là gốc kho). Cùng ý khoá `--kho` của gia_lap. */
const DAU_BAO_CAO = '.tu_thu_bao_cao';
// Các LỚP chữ lỗi đỏ của client/src (grep className "-loi" + "login-error" + "alert-danger"): thông báo nổi, LoiO, Kho, Bán hàng, Giao hàng,
// Màn khách, Đăng nhập, hộp Khách hàng. GIỚI HẠN: lỗi tô đỏ bằng style không có lớp riêng (vd "Mã không áp", loiTinh ở BanHangMoi.jsx,
// lý do voucher ở ChipVoucher.jsx, SoSach / DoiSoat / DonApp) KHÔNG được phép này thấy — kịch bản kiểm bằng chữ + số máy chủ.
const LOP_LOI = '.thong-bao-loi, .loi-o, .kho-loi, .bh-loi, .bh-loi-nho, .gh-loi, .mk-loi, .login-error, .alert-danger';
function datThuMucBaoCao(ra) {
  if (fs.existsSync(ra)) {
    const co = fs.readdirSync(ra);
    if (co.length && !co.includes(DAU_BAO_CAO)) throw new Error(`--ra ${ra}: thư mục có sẵn file không phải báo cáo tự thử — KHÔNG xoá; chọn thư mục mới / rỗng`);
    fs.rmSync(ra, { recursive: true, force: true });
  }
  fs.mkdirSync(path.join(ra, 'anh'), { recursive: true });
  fs.writeFileSync(path.join(ra, DAU_BAO_CAO), '');
}

async function chay() {
  const t0 = Date.now();
  const thuMuc = fs.mkdtempSync(path.join(os.tmpdir(), 'tu_thu_'));
  process.on('exit', () => fs.rmSync(thuMuc, { recursive: true, force: true }));
  const ra = path.resolve(thamSo('--ra', path.join(os.tmpdir(), 'tu_thu_bao_cao')));
  datThuMucBaoCao(ra);

  const aha = await dungAhamoveGia();   // đặt biến Ahamove của tiến trình này trỏ về máy giả
  const nganHang = datNganHangGia();
  const may = await dungMay({ thuMuc });
  const goc = may.goc.replace(/\/api\/pos$/, '');
  const bcrypt = require(require.resolve('bcryptjs', { paths: [path.join(GOC, 'server')] }));
  await may.db.run('UPDATE pos_users SET password = ?', [await bcrypt.hash(MAT_KHAU, 4)]);
  const datPin = await may.ctx.goi('chu', 'POST', '/membership/pin-chu-quan', { mat_khau: MAT_KHAU, pin: PIN_CHU, pin_lai: PIN_CHU });
  if (datPin.status !== 200) throw new Error('đặt PIN chủ quán: HTTP ' + datPin.status + ' ' + (datPin.error || ''));
  const nguoi = Object.fromEntries((await may.db.query("SELECT role, username FROM pos_users WHERE username IN ('admin', 'nv_gia_lap')")).map((u) => [u.role, u.username]));

  const { chromium } = require('playwright');
  // trình duyệt: mọi kết nối ngoài 127.0.0.1 / localhost đi qua proxy CHẾT (cổng 9, không ai nghe) → hỏng ngay — chặn cả preconnect (phông chữ),
  // service worker và proxy của máy (máy có proxy thì luật phân giải tên vô tác dụng: proxy tự phân giải — đã đo), ngoài route() từng trang
  const trinh = await chromium.launch({ proxy: { server: 'http://127.0.0.1:9', bypass: '127.0.0.1,localhost' } });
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
      trang.on('dialog', (d) => d.accept());   // hộp xác nhận của trình duyệt: người dùng bấm OK
      const t = taoBo({ trang, goc, may, nguoi, kq, ra, loiTrang, aha, nganHang });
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
function taoBo({ trang, goc, may, nguoi, kq, ra, loiTrang, aha, nganHang }) {
  const anh = async (ten) => {
    const p = `anh/${String(kq.buoc.length + 1).padStart(2, '0')}_${kq.kb}_${kq.khung}.png`;
    try { await (t.chup || trang).screenshot({ path: path.join(ra, p) }); return p; } catch { return ''; }   // t.chup: kịch bản chụp trang khác (vd màn khách)
  };
  const t = {
    trang, goc, db: may.db, aha, ctx: may.ctx, khung: kq.khung, PIN_CHU, loiTrang, chup: null, kq,
    q: (sql, a = []) => may.db.query(sql, a),
    so: async (sql, a = []) => Number(Object.values((await may.db.queryOne(sql, a)) || { x: NaN })[0]),
    api: (ai, method, url, body) => may.ctx.goi(ai, method, url, body),
    async ghiHong(ten, e) {
      kq.buoc.push({ ten, dat: false, lyDo: String(e && e.message || e).split('\n')[0].slice(0, 300), anh: await anh(ten) });
    },
    /** tuy.choDo: bước CỐ Ý dẫn tới lỗi đỏ (vd lưu ô sai) — không tự kiểm "không đỏ" ở cuối bước. */
    async buoc(ten, fn, tuy = {}) {
      const truoc = loiTrang.length;
      try {
        await fn();
        if (!tuy.choDo) await t.khongDo();   // MỌI bước: cuối bước không còn lỗi đỏ nào đang hiện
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
    /** Không có lỗi đỏ đang hiện (có chữ) thuộc các lớp LOP_LOI — nhìn đúng lúc gọi, không chờ (lỗi về muộn: kiểm bằng số máy chủ). */
    async khongDo() {
      const loi = trang.locator(LOP_LOI).filter({ hasText: /\S/, visible: true });
      if (await loi.count()) throw new Error('có lỗi đỏ: ' + (await loi.first().innerText()).replace(/\s+/g, ' ').slice(0, 200));
    },
    /** Màn Bán hàng: chạm thẻ món theo tên. */
    async chamMon(ten) {
      const the = trang.locator('button.bh-mon', { hasText: ten }).first();
      if (!(await the.isVisible())) await trang.locator('button.bh-tab', { hasText: 'Tất cả' }).click();
      await the.click();
    },
    /** Thêm 1 ly không tuỳ chọn: chạm món; món có tuỳ chọn mở khung → bấm "Thêm vào giỏ". */
    async themMon(ten) {
      await t.chamMon(ten);
      await trang.waitForTimeout(150);
      const nut = trang.locator('.bh-khung').getByRole('button', { name: /^Thêm vào giỏ/ });
      if (await nut.count()) await nut.click();
    },
    /** Điện thoại: giỏ ở trang riêng — bấm thanh "Xem giỏ". Máy tính: giỏ luôn hiện. */
    async moGio() {
      const nut = trang.locator('.bh-thanh-gio button');
      if (await nut.count()) await nut.click();
    },
    /** Màn Bán hàng: gõ SĐT vào ô tìm khách, chạm gợi ý đúng SĐT. */
    async chonKhach(sdt) {
      if (await trang.locator('.bh-dai-khach').count()) await trang.locator('.bh-dai-khach').getByRole('button', { name: 'Đổi' }).click();   // khách đơn trước còn giữ
      await trang.getByPlaceholder('Tìm khách: SĐT hoặc tên').fill(sdt);
      await trang.locator('.bh-goi-y button', { hasText: sdt }).first().click();
      await trang.locator('.bh-dai-khach').waitFor();
    },
    /** Tiền mặt → chạm tờ tiền (vd "Đúng tiền", "100.000đ") → Đã nhận tiền. */
    async thuTienMat(to) {
      await trang.getByRole('button', { name: 'Tiền mặt' }).click();
      await trang.locator('.bh-to button', { hasText: to }).first().click();
      await trang.getByRole('button', { name: 'Đã nhận tiền' }).click();
    },
    /** Bàn phím PIN của khách: 4 số rồi nút xác nhận (Tiếp / Đặt PIN / Xác nhận). */
    async bamPin(pin, nut) {
      for (const so of pin) await trang.locator('.bh-phim button', { hasText: new RegExp(`^${so}$`) }).click();
      await trang.getByRole('button', { name: nut, exact: true }).click();
    },
    /** Khách chuyển khoản (giả): ngân hàng giả báo tiền về cho phiên QR mới nhất — đúng đường webhook SePay của máy chủ. */
    async tienVe() {
      const phien = await may.db.queryOne("SELECT * FROM pos_phien_thanh_toan WHERE noi_dung IS NOT NULL ORDER BY id DESC LIMIT 1");
      t.dung(phien, 'máy chủ chưa có phiên QR');
      const ma = await nganHang.tienVe(goc, phien);
      t.dung(ma === 200, 'webhook tiền về: HTTP ' + ma);
    },
    /** Chờ ô tiền (locator) hiện ĐÚNG số mong — so cả số, không chuỗi con ("127.000đ" ≠ 27.000) — tối đa 10 s. */
    async choSo(o, mong, nhan) {
      let so = NaN;
      for (let i = 0; i < 50; i++) {
        try { so = t.soTien(await o.first().innerText({ timeout: 1000 })); } catch { /* chưa hiện */ }
        if (so === mong) return;
        await trang.waitForTimeout(200);
      }
      t.bang(mong, so, nhan);
    },
    /** Ô số tiền (ô cuối) của dòng tiền màn Bán hàng có nhãn khớp — vd 'Phải trả', 'Tạm tính', 'Giảm hạng Vàng'. */
    dongTien: (nhan) => trang.locator('.bh-tien-dong', { hasText: nhan }).locator('span').last(),
    vi: async (sdt) => t.so('SELECT balance FROM pos_wallets WHERE phone = ?', [sdt]),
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
    /** "45.000đ" → 45000 · "−1.000đ" (dấu trừ U+2212 của màn) → -1000 · ô không có chữ số → NaN (không thành 0) */
    soTien: (s) => { const so = String(s).replace(/\u2212/g, '-').replace(/[^\d-]/g, ''); return /\d/.test(so) ? Number(so) : NaN; },
    /** So BẰNG: mong (số / chữ tính tay) với thật (máy chủ hoặc màn). */
    bang(mong, that, nhan) { if (mong !== that) throw new Error(`${nhan}: mong ${mong}, thật ${that}`); },
    dung(dk, nhan) { if (!dk) throw new Error(nhan); },
  };
  return t;
}

if (require.main === module) chay().catch((e) => { viet(`Tự thử: SẬP — ${e && e.stack ? e.stack.split('\n').slice(0, 3).join(' · ') : e}`); process.exit(2); });
else module.exports = { laNoiBo, datThuMucBaoCao, DAU_BAO_CAO, taoBo, KHUNG, MAT_KHAU, PIN_CHU };   // cho cong_cu/tu_thu/thu_tu_thu.js (nạp = khoá mạng đã cài)
