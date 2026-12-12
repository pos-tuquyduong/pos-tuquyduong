#!/usr/bin/env node
/**
 * HIEN-THI-1 — chụp rà soát MỌI màn chính trên điện thoại (390×844, giả lập safe-area trên 47 / dưới 34, bật 2 dải phía trên: trạm in + dải việc
 * (DaiViec của Layout); bật thêm "Đang bán không kiểm kho" — dải này nằm TRONG .bh của màn Bán hàng, không đẩy khung)
 * trên kho tạm của gia_lap, kèm phép đo tự động mỗi màn:
 *   - tràn ngang: trang cuộn ngang được (scrollWidth > bề rộng màn);
 *   - nút / ô cuối trang bị che: cuộn trang tới đáy, phần tử bấm được cuối cùng (button / a / input / select) phải nằm TRÊN vạch an toàn
 *     (đỉnh thanh đáy / nút tròn) — trừ phần tử nằm trong lớp cố định (position fixed: thanh đáy, nút nổi, thông báo).
 * Chạy ở gốc kho:  node viec/HIEN-THI-1/chup_man.js --goc <gốc kho cần chụp> --ra <thư mục ảnh> --nhan <truoc|sau>
 * Không nằm trong npm test (công cụ của việc). Ảnh JPEG cỡ 390×844 (deviceScaleFactor 1).
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const thamSo = (ten, macDinh) => { const i = process.argv.indexOf(ten); return i > 0 ? process.argv[i + 1] : macDinh; };
const GOC = path.resolve(thamSo('--goc', path.join(__dirname, '..', '..')));
const RA = path.resolve(thamSo('--ra', path.join(__dirname, 'anh')));
const NHAN = thamSo('--nhan', 'sau');
// --co WxH: cỡ khác (≥ 769 px = máy tính bảng / máy tính: không giả lập safe-area) · --man a,b: chỉ chụp các màn đó
const [W0, H0] = String(thamSo('--co', '390x844')).split('x').map(Number);
const CO = W0 > 768 ? { w: W0, h: H0, tren: 0, duoi: 0 } : { w: W0, h: H0, tren: 47, duoi: 34 };
const CHI = thamSo('--man', '') ? thamSo('--man', '').split(',') : null;
const DUOI_TEN = W0 === 390 ? '' : `_${W0}`;

const MAN = [
  { ten: 'hom_nay', url: '/hom-nay', chu: 'Hôm nay' },
  { ten: 'ban_hang_mon', url: '/', cho: 'button.bh-mon' },
  { ten: 'ban_hang_gio', url: '/', cho: 'button.bh-mon', lam: async (tr) => { await tr.locator('button.bh-mon:enabled').first().click(); await tr.waitForTimeout(150); const n = tr.locator('.bh-khung').getByRole('button', { name: /^Thêm vào giỏ/ }); if (await n.count()) await n.click(); await tr.locator('.bh-thanh-gio button').click(); await tr.locator('.bh-cot-gio').waitFor(); } },
  { ten: 'don', url: '/orders' },
  { ten: 'khach', url: '/customers' },
  { ten: 'them', url: '/', cho: 'button.bh-mon', lam: async (tr) => { await tr.locator('.bottom-nav button.bottom-nav-item', { hasText: 'Thêm' }).click(); await tr.locator('.mobile-menu').waitFor(); } },
  { ten: 'kho', url: '/kho' },
  { ten: 'cai_dat', url: '/settings' },
  { ten: 'viec', url: '/viec' },
  { ten: 'tram_in', url: '/tram-in' },
  { ten: 'quan_ly', url: '/quan-ly' },
  { ten: 'giao_hang', url: '/giao-hang' },
];

async function chay() {
  fs.mkdirSync(RA, { recursive: true });
  const { main: dungMay } = require(path.join(GOC, 'cong_cu', 'gia_lap', 'chay.js'));   // phép A1 của gia_lap chạy ở dòng này
  const thuMuc = fs.mkdtempSync(path.join(os.tmpdir(), 'chup_man_'));
  process.on('exit', () => fs.rmSync(thuMuc, { recursive: true, force: true }));
  const may = await dungMay({ thuMuc });
  const goc = may.goc.replace(/\/api\/pos$/, '');
  const bcrypt = require(require.resolve('bcryptjs', { paths: [path.join(GOC, 'server')] }));
  const MK = 'chup_man_1357';
  await may.db.run('UPDATE pos_users SET password = ?', [await bcrypt.hash(MK, 4)]);
  const chu = (await may.db.queryOne("SELECT username FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1")).username;
  const r = await may.ctx.goi('chu', 'PUT', '/settings', { settings: { ban_khong_kiem_kho: '1' } });
  if (r.status !== 200) throw new Error('bật bán không kiểm kho: HTTP ' + r.status);

  const { chromium } = require(require.resolve('playwright', { paths: [GOC, __dirname] }));
  const trinh = await chromium.launch({ proxy: { server: 'http://127.0.0.1:9', bypass: '127.0.0.1,localhost' } });
  const nc = await trinh.newContext({ viewport: { width: CO.w, height: CO.h }, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh', hasTouch: true });
  await nc.route('**/*', async (q) => {
    const u = q.request().url();
    if (!/^http:\/\/(127\.0\.0\.1|localhost)/.test(u)) return q.abort();
    if (/\/api\/pos\/viec\/tom-tat/.test(u)) {   // dải 2: DaiViec hiện một dòng kết quả huỷ (khuôn thu_HIENTHI1.js)
      const res = await q.fetch(); const t = await res.json();
      t.ket_qua = [{ id: 990001, trang_thai: 'tu_choi', ma_cuoi: '0001', nguoi_xu_ly: 'Chủ quán', ly_do_tu_choi: 'thử bố cục' }];
      return q.fulfill({ response: res, body: JSON.stringify(t) });
    }
    if (/\/api\/pos\/in\/tom-tat/.test(u)) return q.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, bat: true, tram_song: false, so_cho: 0, so_loi: 0 }) });
    if (/\/assets\/[^/]+\.css$/.test(u)) {
      const res = await q.fetch();
      const body = (await res.text()).replace(/env\(\s*safe-area-inset-top\s*\)/g, CO.tren + 'px').replace(/env\(\s*safe-area-inset-bottom\s*\)/g, CO.duoi + 'px').replace(/env\(\s*safe-area-inset-(left|right)\s*\)/g, '0px');
      return q.fulfill({ response: res, body });
    }
    return q.continue();
  });
  const tr = await nc.newPage();
  tr.setDefaultTimeout(10000);
  tr.on('dialog', (d) => d.accept());
  await tr.goto(goc + '/login');
  await tr.getByPlaceholder('Nhập tên đăng nhập').fill(chu);
  await tr.getByPlaceholder('Nhập mật khẩu').fill(MK);
  await tr.locator('button.login-btn').click();
  await tr.waitForURL((u) => !u.pathname.startsWith('/login'));
  const bao = [];
  for (const m of MAN.filter((x) => !CHI || CHI.includes(x.ten))) {
    try {
      await tr.goto(goc + m.url);
      if (m.cho) await tr.locator(m.cho).first().waitFor();
      await tr.getByText('Trạm in đang tắt').first().waitFor();
      await tr.locator('.dai-viec').first().waitFor();
      await tr.waitForTimeout(800);
      if (m.lam) await m.lam(tr);
      await tr.evaluate(() => window.scrollTo(0, 0));
      await tr.screenshot({ path: path.join(RA, `${NHAN}_${m.ten}${DUOI_TEN}.jpg`), type: 'jpeg', quality: 70 });
      const kq = await tr.evaluate(() => {
        const W = innerWidth;
        const ngang = document.scrollingElement.scrollWidth - W;
        const nav = document.querySelector('.bottom-nav'), tron = document.querySelector('.bottom-nav-giua .tron');
        // thanh đáy là position: fixed → offsetParent LUÔN null (soát lần 2) — xét display của chính nó
        const vach = getComputedStyle(nav).display !== 'none' ? Math.min(nav.getBoundingClientRect().top, tron ? tron.getBoundingClientRect().top : Infinity) : innerHeight;   // máy tính: không có thanh đáy
        const coDinh = (e) => { for (let x = e; x; x = x.parentElement) if (getComputedStyle(x).position === 'fixed') return true; return false; };
        const tranNgang = [...document.querySelectorAll('body *')].filter((e) => {
          const b = e.getBoundingClientRect(); if (!b.width || b.right <= W + 1) return false;
          for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) { const s = getComputedStyle(x); if (/(auto|scroll|hidden|clip)/.test(s.overflowX)) return false; }
          return !coDinh(e);
        }).slice(0, 3).map((e) => `${e.tagName.toLowerCase()}.${String(e.className).split(' ')[0]} phải ${Math.round(e.getBoundingClientRect().right)}`);
        // màn một khung (Bán hàng: .bh tự chia vùng cuộn) — cả trang KHÔNG được cuộn dọc; cuộn được = đáy khung nằm dưới thanh đáy lúc mở màn
        const mc = document.querySelector('.main-content');   // sau HIEN-THI-1 khung chính màn Bán hàng tự cuộn — đo cả nó (soát 3)
        const motKhung = document.querySelector('.bh') ? Math.max(0, document.scrollingElement.scrollHeight - innerHeight, mc.scrollHeight - mc.clientHeight) : 0;
        window.scrollTo(0, document.scrollingElement.scrollHeight);
        const bam = [...document.querySelectorAll('.main-content button, .main-content a, .main-content input, .main-content select')]
          .filter((e) => e.offsetParent && !coDinh(e) && e.getBoundingClientRect().height > 0);
        // phần tử bấm được trong vùng cuộn riêng (overflow auto) — cuộn vùng đó tới đáy trước
        document.querySelectorAll('.main-content, .main-content *').forEach((x) => { const s = getComputedStyle(x); if (/(auto|scroll)/.test(s.overflowY) && x.scrollHeight > x.clientHeight) x.scrollTop = x.scrollHeight; });
        const che = bam.map((e) => ({ e, b: e.getBoundingClientRect() })).filter(({ b }) => b.bottom > vach + 0.5 && b.top < innerHeight)
          .slice(0, 3).map(({ e, b }) => `${e.tagName.toLowerCase()} "${(e.innerText || e.placeholder || '').replace(/\s+/g, ' ').slice(0, 24)}" đáy ${Math.round(b.bottom)}`);
        window.scrollTo(0, 0);
        return { ngang, tranNgang, che, vach: Math.round(vach), motKhung };
      });
      const loi = [kq.ngang > 0 ? `tràn ngang ${kq.ngang} px (${kq.tranNgang.join(' · ')})` : '',
        CO.w <= 768 && kq.vach >= CO.h ? `vạch đo sai: ${kq.vach} ≥ chiều cao màn ${CO.h} ở điện thoại (thanh đáy phải hiện)` : '',
        kq.motKhung > 0 ? `màn một khung mà cả trang cuộn dọc ${kq.motKhung} px — lúc mở màn, đáy khung nằm dưới thanh đáy` : '', kq.che.length ? `bị thanh đáy che khi cuộn tới đáy (vạch ${kq.vach}): ${kq.che.join(' · ')}` : ''].filter(Boolean);
      bao.push(`${loi.length ? '✗' : '✓'} ${m.ten}${loi.length ? ' — ' + loi.join(' | ') : ''}`);
    } catch (e) { bao.push(`✗ ${m.ten} — không mở được: ${String(e.message).split('\n')[0].slice(0, 160)}`); await tr.screenshot({ path: path.join(RA, `${NHAN}_${m.ten}${DUOI_TEN}.jpg`), type: 'jpeg', quality: 70 }).catch(() => {}); }
  }
  await trinh.close();
  const viet = (s) => process.stdout.write(s + '\n');   // gia_lap tắt console.log
  bao.forEach((d) => viet('  ' + d));
  viet(`Chụp ${NHAN}: ${bao.filter((d) => d.startsWith('✓')).length}/${bao.length} màn không thấy lỗi đo được`);
  process.exit(0);
}
chay().catch((e) => { process.stdout.write('SẬP: ' + (e.stack || e).toString().split('\n').slice(0, 3).join(' · ') + '\n'); process.exit(2); });
