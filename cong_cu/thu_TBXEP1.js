#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ TB-XEP-1 — xếp thông báo: mỗi loại một chỗ cố định, không chồng lên nhau + 🔔 xem lại
 * ═══════════════════════════════════════════════════════════════════════════
 *  PHẢI ĐỎ TRÊN CODE CHƯA VÁ. Chạy ở GỐC kho POS:   node cong_cu/thu_TBXEP1.js [--goc <thư mục gốc bản sao>]   (in "n đạt · m hỏng")
 *  Dựng MỘT bản đóng gói (esbuild) gồm kho + thành phần + hàm thuần CÙNG MỘT bản sao kho thông báo (hai bản đóng gói riêng sẽ là hai kho khác nhau),
 *  giờ giả (setTimeout giả — ca "ngay trước / ngay sau 8 giây" không phải ngủ thật), localStorage giả, đồng hồ giả (ngày VN ≠ ngày UTC).
 *  [A] giữa dưới: chỉ MỘT · [B] thẻ góc phải: tối đa 3, +n, 8 giây, đơn App / duyệt đứng tới khi bấm · [C] dải trên cùng: tối đa MỘT + (+n)
 *  [D] 🔔 sổ hôm nay · [E] thành phần vẽ thật · [F] hàm thuần ship + đơn App · [G] nối Layout / DonAppNoi / route / CSS (tĩnh)
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const path = require('path');

const iG = process.argv.indexOf('--goc');
const REPO = path.resolve(path.join(__dirname, '..'));
const GOC = path.resolve(iG > 0 ? process.argv[iG + 1] : REPO);
const SRC = path.join(GOC, 'client', 'src');
const DOC = (...p) => { try { return fs.readFileSync(path.join(GOC, ...p), 'utf8'); } catch { return ''; } };
const sach = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
const SX = (...p) => sach(DOC('client', 'src', ...p));

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 220) : ''}`); }
};
const muc = (t) => console.log('\n' + t);
// Mỗi ca chạy trong try: ca ném lỗi (hàm chưa có) = ✗ có lý do, không làm sập cả bài.
const thu = async (ten, f) => { try { const kq = await f(); k(ten, kq === true, kq === true ? '' : String(kq)); } catch (e) { k(ten, false, 'ném: ' + (e && e.message)); } };

const THAT = { st: globalThis.setTimeout, ct: globalThis.clearTimeout };
const gia = { now: 0, n: 0, ds: new Map() };
const vi = () => new Promise((r) => THAT.st(r, 0));   // cho lượt microtask của kho chạy
function tien(ms) {   // chạy các hẹn giờ giả tới hạn, theo thứ tự giờ
  const dich = gia.now + ms;
  for (;;) {
    let tot = null;
    for (const [id, t] of gia.ds) if (t.at <= dich && (!tot || t.at < tot[1].at)) tot = [id, t];
    if (!tot) break;
    gia.ds.delete(tot[0]); gia.now = tot[1].at; tot[1].fn();
  }
  gia.now = dich;
}
const dong = new Map();
const lsGia = { getItem: (x) => (dong.has(x) ? dong.get(x) : null), setItem: (x, v) => { dong.set(x, String(v)); }, removeItem: (x) => { dong.delete(x); } };

function dung() {   // đóng gói; tệp chưa có (code gốc) thì bỏ khỏi bản đóng gói — ca dùng nó đỏ có lý do
  const esbuild = require(path.join(REPO, 'client', 'node_modules', 'esbuild'));
  const co = (...p) => fs.existsSync(path.join(SRC, ...p));
  const nap = (ten, ...p) => (co(...p) ? `import * as ${ten} from ${JSON.stringify(path.join(SRC, ...p))};\n` : `const ${ten} = {};\n`);
  const noi = nap('K', 'components', 'thongBaoKho.js') + nap('TB', 'components', 'ThongBao.jsx') + nap('S', 'utils', 'shipBao.js') + nap('D', 'utils', 'donAppDai.js')
    + nap('AHA', 'components', 'ThanhLoiAhamove.jsx')
    + `import { renderToStaticMarkup } from 'react-dom/server'; import { createElement as h } from 'react'; import { MemoryRouter } from 'react-router-dom';
export { K, TB, S, D, AHA, renderToStaticMarkup, h, MemoryRouter };`;
  const kq = esbuild.buildSync({ stdin: { contents: noi, resolveDir: path.join(REPO, 'client'), loader: 'js' }, bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic',
    nodePaths: [path.join(REPO, 'client', 'node_modules')], define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'silent' });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports;
}

(async () => {
  globalThis.localStorage = lsGia;
  globalThis.setTimeout = (fn, ms = 0) => { const id = ++gia.n; gia.ds.set(id, { at: gia.now + ms, fn }); return id; };
  globalThis.clearTimeout = (id) => { gia.ds.delete(id); };
  let B;
  try { B = dung(); } catch (e) { k('0 dựng được bản đóng gói (kho + thành phần + hàm thuần)', false, e.message); B = null; }
  if (!B) { globalThis.setTimeout = THAT.st; globalThis.clearTimeout = THAT.ct; console.log(`\n${dat} đạt · ${hong} hỏng`); process.exit(1); }
  const { K, TB, S, D, AHA, renderToStaticMarkup, h, MemoryRouter } = B;
  const ve = (C, p, duong = '/orders') => renderToStaticMarkup(h(MemoryRouter, { initialEntries: [duong] }, h(C, p)));   // mặc định KHÔNG phải Bán hàng ('/') — Bán hàng không có thẻ góc
  const dem = (s, re) => (s.match(re) || []).length;
  const NGAY_VN_6 = (z) => () => new Date(z);   // đồng hồ giả
  const sach_ = async () => {   // đưa kho về rỗng giữa các ca
    if (typeof K.datDongHo === 'function') K.datDongHo(NGAY_VN_6('2026-12-06T05:00:00Z'));
    for (const t of [...(K.laySnapshot?.() || [])]) K.bo(t.id);
    for (const t of [...(K.layThe?.() || [])]) K.boThe(t.id);
    for (const d of [...(K.layDai?.().ds || [])]) K.goDai(d.id);
    if (K.layDai?.().moHet) K.bamMoHet();
    if (K.datMang) { K.datMang('offline', false); K.datMang('loi_hoi', false); }
    tien(100000);
    dong.clear();
    K.napLichSu?.();
    await vi();
  };
  const ten = (ds) => ds.map((x) => x.tieuDe);

  muc('A · giữa dưới — chỉ MỘT, cái mới thay cái cũ (A1.3, A5)');
  await sach_();
  await thu('A1 TOI_DA = 1 (hộp giữa dưới)', () => K.TOI_DA === 1 || String(K.TOI_DA));
  await thu('A2 đỏ rồi xanh → còn đúng MỘT, là xanh (cái mới thay cái cũ)', async () => {
    await sach_(); K.baoLoi('Chưa lưu khách được', 'Số điện thoại đã có'); K.baoXong('Đã lưu khách A');
    const s = K.laySnapshot(); return (s.length === 1 && s[0].loai === 'xong' && s[0].tieuDe === 'Đã lưu khách A') || JSON.stringify(s);
  });
  await thu('A3 xanh rồi đỏ → còn đúng MỘT, là đỏ', async () => {
    await sach_(); K.baoXong('Đã lưu'); K.baoLoi('Chưa thu được', 'Mạng yếu');
    const s = K.laySnapshot(); return (s.length === 1 && s[0].loai === 'loi' && s[0].lyDo === 'Mạng yếu') || JSON.stringify(s);
  });
  await thu('A4 lỗi đỏ đứng tới khi bấm × (60 giây sau vẫn còn; bo(id) mới mất)', async () => {
    await sach_(); const id = K.baoLoi('Lỗi X'); tien(60000);
    const con = K.laySnapshot().length === 1; K.bo(id); return (con && K.laySnapshot().length === 0) || 'con=' + con;
  });
  await thu('A5 xanh tự ẩn: còn ở TG_TU_AN−1 ms, mất ở TG_TU_AN (ngay trước / ngay sau)', async () => {
    await sach_(); K.baoXong('Đã thu'); tien(K.TG_TU_AN - 1); const truoc = K.laySnapshot().length; tien(1);
    return (truoc === 1 && K.laySnapshot().length === 0 && K.TG_TU_AN === 4000) || `truoc=${truoc} sau=${K.laySnapshot().length} TG=${K.TG_TU_AN}`;
  });
  await thu('A6 cùng một câu xanh nhắc lại thì tính lại giờ ẩn (không chất thêm)', async () => {
    await sach_(); K.baoXong('Đã lưu'); tien(3000); K.baoXong('Đã lưu'); tien(3000);
    return (K.laySnapshot().length === 1) || 'mất sớm: ' + K.laySnapshot().length;
  });
  await thu('A7 chữ ký + chữ y như cũ: baoXong() rỗng → "Đã xong"; baoLoiTu → "Chưa <việc> được" + câu chung', async () => {
    await sach_(); K.baoXong(''); const a = K.laySnapshot()[0]?.tieuDe; K.baoLoiTu('lưu khách', new Error('HTTP 500')); const l = K.laySnapshot()[0];
    return (a === 'Đã xong' && l.tieuDe === 'Chưa lưu khách được' && l.lyDo === 'Thử lại; vẫn lỗi thì báo chủ quán.') || JSON.stringify([a, l]);
  });

  muc('B · thẻ góc phải — tối đa 3, +n, 8 giây, đơn App / duyệt đứng tới khi bấm (A1.2, A4)');
  await thu('B1 hằng số: TG_THE_AN = 8000, TOI_DA_THE = 3', () => (K.TG_THE_AN === 8000 && K.TOI_DA_THE === 3) || `${K.TG_THE_AN}/${K.TOI_DA_THE}`);
  await thu('B2 baoGoc đủ 4 loại trả id; loại lạ / thiếu đối số trả null, không ném, không thêm thẻ', async () => {
    await sach_();
    const ids = ['app', 'ship', 'viec', 'duyet'].map((l, i) => K.baoGoc({ loai: l, tieuDe: 'T' + i }));
    const lac = [K.baoGoc({ loai: 'xyz', tieuDe: 'Lạ' }), K.baoGoc(), K.baoGoc({ loai: 'app' })];
    return (ids.every((x) => x != null) && lac.every((x) => x === null) && K.layThe().length === 4) || JSON.stringify([ids, lac, K.layThe().length]);
  });
  await thu('B3 3 thẻ: hiện đủ, mới nhất TRÊN, không có "+n"', async () => {
    await sach_(); for (const t of ['t1', 't2', 't3']) K.baoGoc({ loai: 'ship', tieuDe: t });
    const r = K.theHien(K.layThe()); return (JSON.stringify(ten(r.hien)) === '["t3","t2","t1"]' && r.them === 0) || JSON.stringify([ten(r.hien), r.them]);
  });
  await thu('B4 thẻ MỚI đẩy thẻ cũ nhất ra: thẻ thứ 4 hiện, t1 không còn trong 3 thẻ hiện, "+1"', async () => {
    await sach_(); for (const t of ['t1', 't2', 't3', 't4']) K.baoGoc({ loai: 'ship', tieuDe: t });
    const r = K.theHien(K.layThe()); return (JSON.stringify(ten(r.hien)) === '["t4","t3","t2"]' && r.them === 1) || JSON.stringify([ten(r.hien), r.them]);
  });
  await thu('B5 "+n" đếm đúng: 6 thẻ → hiện 3, +3', async () => {
    await sach_(); for (let i = 1; i <= 6; i++) K.baoGoc({ loai: 'viec', tieuDe: 'v' + i });
    const r = K.theHien(K.layThe()); return (r.hien.length === 3 && r.them === 3) || `${r.hien.length}/${r.them}`;
  });
  await thu('B6 thẻ thường tự ẩn: còn ở 7 999 ms, mất ở 8 000 ms', async () => {
    await sach_(); K.baoGoc({ loai: 'ship', tieuDe: 'Tài xế đã nhận' }); tien(K.TG_THE_AN - 1); const truoc = K.layThe().length; tien(1);
    return (truoc === 1 && K.layThe().length === 0) || `truoc=${truoc} sau=${K.layThe().length}`;
  });
  await thu('B7 thẻ "app" và "duyet" KHÔNG tự ẩn (sau 8 giây và sau 1 giờ vẫn còn)', async () => {
    await sach_(); K.baoGoc({ loai: 'app', tieuDe: 'Đơn App mới HD1' }); K.baoGoc({ loai: 'duyet', tieuDe: 'Cần duyệt' }); tien(8000); const a = K.layThe().length; tien(3600000);
    return (a === 2 && K.layThe().length === 2) || `${a}/${K.layThe().length}`;
  });
  await thu('B8 giu:true giữ cả thẻ ship; giu:false cho phép thẻ app tự ẩn (tham số ghi đè mặc định theo loại)', async () => {
    await sach_(); K.baoGoc({ loai: 'ship', tieuDe: 'S', giu: true }); K.baoGoc({ loai: 'app', tieuDe: 'A', giu: false }); tien(8000);
    return (JSON.stringify(ten(K.layThe())) === '["S"]') || JSON.stringify(ten(K.layThe()));
  });
  await thu('B9 boThe(id) bỏ đúng một thẻ; thẻ giữ cũ bị đẩy ra khỏi 3 thẻ hiện vẫn còn, hiện lại khi các thẻ trên bị bỏ', async () => {
    await sach_(); K.baoGoc({ loai: 'app', tieuDe: 'cu' }); const ids = ['a', 'b', 'c'].map((t) => K.baoGoc({ loai: 'ship', tieuDe: t, giu: true }));
    const r1 = K.theHien(K.layThe()); K.boThe(ids[0]); K.boThe(ids[1]); const r2 = K.theHien(K.layThe());
    return (!ten(r1.hien).includes('cu') && r1.them === 1 && ten(r2.hien).includes('cu') && r2.them === 0) || JSON.stringify([ten(r1.hien), r1.them, ten(r2.hien)]);
  });
  await thu('B10 cùng loại + cùng tiêu đề đang hiện thì không chất thêm, nhưng tính lại giờ ẩn', async () => {
    await sach_(); K.baoGoc({ loai: 'ship', tieuDe: 'Tài xế nhận HD7' }); tien(5000); K.baoGoc({ loai: 'ship', tieuDe: 'Tài xế nhận HD7' });
    const ngay = K.layThe().length;   // nhắc lại ngay: vẫn MỘT thẻ (không chất thêm)
    tien(5000);   // 10 000 ms: hẹn cũ (8 000) đã qua — còn thẻ vì đã tính lại giờ ẩn
    const sau5 = K.layThe().length;
    tien(3000);   // 13 000 ms = 5 000 + 8 000: hết hạn mới
    const sau8 = K.layThe().length;
    return (ngay === 1 && sau5 === 1 && sau8 === 0) || `${ngay}/${sau5}/${sau8}`;
  });
  await thu('B11 thẻ mang đường dẫn `toi` (bấm → mở đúng chỗ)', async () => {
    await sach_(); K.baoGoc({ loai: 'app', tieuDe: 'Đơn App mới', toi: '/don-app' }); return K.layThe()[0]?.toi === '/don-app' || JSON.stringify(K.layThe());
  });

  await thu('B12 bấm thẻ (moThe): thẻ có `toi` → gọi navigate đúng đường dẫn VÀ thẻ mất (thẻ đơn App đứng tới khi bấm); thẻ không `toi` → chỉ mất, không navigate; dòng 🔔 (moToi) chỉ navigate', async () => {
    await sach_(); const goi = []; const nav = (p) => goi.push(p);
    const a = K.baoGoc({ loai: 'app', tieuDe: 'Đơn App mới HD9', toi: '/don-app' }); const b = K.baoGoc({ loai: 'viec', tieuDe: 'Việc mới' });
    K.moThe(K.layThe().find((t) => t.id === a), nav); const sauA = JSON.stringify([goi, K.layThe().map((t) => t.id)]);
    K.moThe(K.layThe().find((t) => t.id === b), nav); K.moToi({ toi: '/giao-hang' }, nav); K.moToi({}, nav);
    return (sauA === JSON.stringify([['/don-app'], [b]]) && K.layThe().length === 0 && JSON.stringify(goi) === '["/don-app","/giao-hang"]') || `${sauA} ${JSON.stringify(goi)}`;
  });

  muc('C · dải trên cùng — tối đa MỘT + "(+n lỗi khác)" (A1.1)');
  await thu('C1 chưa đăng ký (rỗng) → mặc định HIỆN, không "+n" (K5: bài cũ vẽ thanh một mình)', async () => {
    await sach_(); const r = K.chonDai(K.layDai(), 'x'); return (r.hien === true && r.them === 0) || JSON.stringify(r);
  });
  await thu('C2 hai dải: nặng (3) hiện + "+1"; nhẹ (2) ẩn', async () => {
    await sach_(); K.datDai('in', 3); K.datDai('aha', 2); const a = K.chonDai(K.layDai(), 'in'), b = K.chonDai(K.layDai(), 'aha');
    return (a.hien && a.them === 1 && !b.hien) || JSON.stringify([a, b]);
  });
  await thu('C3 hoà nặng → dải vào trước thắng', async () => {
    await sach_(); K.datDai('a', 3); K.datDai('b', 3); return (K.chonDai(K.layDai(), 'a').hien && !K.chonDai(K.layDai(), 'b').hien) || 'sai';
  });
  await thu('C4 dải nặng hơn đến SAU thì thắng', async () => {
    await sach_(); K.datDai('v', 2); K.datDai('d', 3); return (K.chonDai(K.layDai(), 'd').hien && !K.chonDai(K.layDai(), 'v').hien) || 'sai';
  });
  await thu('C5 ba dải → "+2"', async () => {
    await sach_(); K.datDai('a', 4); K.datDai('b', 3); K.datDai('c', 2); return K.chonDai(K.layDai(), 'a').them === 2 || JSON.stringify(K.chonDai(K.layDai(), 'a'));
  });
  await thu('C6 bấm "(+n)" mở hết (cả hai hiện); bấm lần nữa thu gọn', async () => {
    await sach_(); K.datDai('a', 3); K.datDai('b', 2); K.bamMoHet(); const m = K.chonDai(K.layDai(), 'b').hien; K.bamMoHet(); const g = K.chonDai(K.layDai(), 'b').hien;
    return (m === true && g === false) || `${m}/${g}`;
  });
  await thu('C7 bỏ dải nặng → dải còn lại hiện; chỉ còn MỘT dải thì tự thu gọn (moHet về false)', async () => {
    await sach_(); K.datDai('a', 3); K.datDai('b', 2); K.bamMoHet(); K.goDai('a');
    return (K.chonDai(K.layDai(), 'b').hien && K.layDai().moHet === false) || JSON.stringify(K.layDai());
  });
  await thu('C8 đăng ký lại cùng mức không đổi tham chiếu (tránh vòng vẽ lại vô tận)', async () => {
    await sach_(); K.datDai('a', 3); const t = K.layDai(); K.datDai('a', 3); return K.layDai() === t || 'đổi tham chiếu';
  });
  await thu('C10 dangKyDai (việc DaiTren làm trong useEffect): đăng ký vào kho; hàm trả về GỠ đúng dải đó (dải trạm in hết lỗi thì dải Ahamove hiện lại)', async () => {
    await sach_(); const goTram = K.dangKyDai('in', 3); K.dangKyDai('aha', 2);
    const co = K.layDai().ds.map((d) => d.id).join(',');
    const aAn = K.chonDai(K.layDai(), 'aha').hien; goTram();
    return (co === 'in,aha' && aAn === false && K.layDai().ds.map((d) => d.id).join(',') === 'aha' && K.chonDai(K.layDai(), 'aha').hien === true) || `${co}/${aAn}/${JSON.stringify(K.layDai().ds)}`;
  });
  await thu('C9 mất mạng: nhiều nguồn — chỉ hết khi MỌI nguồn hết', async () => {
    await sach_(); K.datMang('offline', true); K.datMang('loi_hoi', true); const a = K.layMang(); K.datMang('offline', false); const b = K.layMang(); K.datMang('loi_hoi', false);
    return (a === true && b === true && K.layMang() === false) || `${a}/${b}/${K.layMang()}`;
  });

  muc('D · 🔔 sổ hôm nay — theo máy, cả thẻ đã tự ẩn (A1.4)');
  await thu('D1 vào sổ: thẻ góc + lỗi đỏ; KHÔNG vào sổ: "Đã lưu…" (Q2 chủ quán đồng ý)', async () => {
    await sach_(); K.baoGoc({ loai: 'app', tieuDe: 'Đơn App mới HD1' }); K.baoLoi('Chưa thu được', 'Mạng yếu'); K.baoXong('Đã lưu khách A');
    return (JSON.stringify(ten(K.layLichSu())) === '["Chưa thu được","Đơn App mới HD1"]' && K.soChuaXem() === 2) || JSON.stringify([ten(K.layLichSu()), K.soChuaXem()]);
  });
  await thu('D2 thẻ đã tự ẩn vẫn nằm trong sổ', async () => {
    await sach_(); K.baoGoc({ loai: 'ship', tieuDe: 'Giao xong HD2' }); tien(8000);
    return (K.layThe().length === 0 && ten(K.layLichSu()).includes('Giao xong HD2')) || JSON.stringify([K.layThe().length, ten(K.layLichSu())]);
  });
  await thu('D3 lỗi đỏ bị cái mới thay mất khỏi giữa dưới nhưng vẫn xem lại được ở sổ', async () => {
    await sach_(); K.baoLoi('Lỗi cũ'); K.baoXong('Đã lưu'); return (K.laySnapshot().every((t) => t.tieuDe !== 'Lỗi cũ') && ten(K.layLichSu()).includes('Lỗi cũ')) || 'mất';
  });
  await thu('D4 danhDauDaXem → số về 0; thẻ mới sau đó → 1', async () => {
    await sach_(); K.baoGoc({ loai: 'ship', tieuDe: 'a' }); K.baoGoc({ loai: 'ship', tieuDe: 'b' }); K.danhDauDaXem(); const a = K.soChuaXem(); K.baoGoc({ loai: 'ship', tieuDe: 'c' });
    return (a === 0 && K.soChuaXem() === 1 && K.layLichSu().length === 3) || `${a}/${K.soChuaXem()}`;
  });
  await thu('D5 lưu theo máy: nạp lại từ localStorage còn nguyên dòng + cờ đã xem', async () => {
    await sach_(); K.baoGoc({ loai: 'ship', tieuDe: 'a' }); K.danhDauDaXem(); K.baoGoc({ loai: 'ship', tieuDe: 'b' });
    const luu = dong.size > 0; K.napLichSu();
    return (luu && JSON.stringify(ten(K.layLichSu())) === '["b","a"]' && K.soChuaXem() === 1) || JSON.stringify([luu, ten(K.layLichSu()), K.soChuaXem()]);
  });
  await thu('D10 tải lại trang (bộ đếm id về 0, sổ nạp lại mang id cũ) rồi ghi thêm → MỌI id dòng sổ khác nhau (key React không trùng)', async () => {
    await sach_();
    const p = K.baoGoc({ loai: 'viec', tieuDe: 'thăm dò' });   // id đang đếm tới đâu (bộ đếm dùng chung)
    // sổ "của phiên trước" mang đúng những id mà bộ đếm của phiên mới sẽ cấp lại (p+1 … p+6): chưa đặt lại bộ đếm thì sẽ trùng
    dong.set('thong_bao_lich_su', JSON.stringify({ ngay: '2026-12-06', ds: [3, 6, 1, 5, 2, 4].map((i) => ({ id: p + i, gio: '10:00', xem: false, toi: '', lyDo: '', loai: 'ship', tieuDe: 'cũ' + i })) }));
    K.napLichSu(); K.baoGoc({ loai: 'viec', tieuDe: 'mới 1' }); K.baoGoc({ loai: 'viec', tieuDe: 'mới 2' });
    const ids = K.layLichSu().map((x) => x.id);
    return (ids.length === 8 && new Set(ids).size === 8) || JSON.stringify(ids);
  });
  await thu('D6 sang ngày VN khác thì sổ về rỗng — 23:59:59 VN (16:59:59Z) còn, 00:00:00 VN (17:00:00Z) rỗng; UTC cùng ngày 06/12 cả hai', async () => {
    await sach_(); K.datDongHo(NGAY_VN_6('2026-12-06T16:30:00Z')); K.baoGoc({ loai: 'ship', tieuDe: 'Đêm' });
    K.datDongHo(NGAY_VN_6('2026-12-06T16:59:59Z')); const truoc = K.layLichSu().length;
    K.datDongHo(NGAY_VN_6('2026-12-06T17:00:00Z')); const sau = K.layLichSu().length, chua = K.soChuaXem();
    return (truoc === 1 && sau === 0 && chua === 0) || `${truoc}/${sau}/${chua}`;
  });
  await thu('D7 thẻ mới sang ngày VN mới vào sổ ngày mới (sổ cũ không lẫn)', async () => {
    await sach_(); K.datDongHo(NGAY_VN_6('2026-12-06T16:30:00Z')); K.baoGoc({ loai: 'ship', tieuDe: 'Hôm qua' });
    K.datDongHo(NGAY_VN_6('2026-12-06T17:30:00Z')); K.baoGoc({ loai: 'ship', tieuDe: 'Hôm nay' });
    return (JSON.stringify(ten(K.layLichSu())) === '["Hôm nay"]') || JSON.stringify(ten(K.layLichSu()));
  });
  await thu('D8 localStorage ném lỗi / chứa chữ rác: không ném, sổ trong bộ nhớ vẫn đúng', async () => {
    await sach_(); const cu = lsGia.setItem; lsGia.setItem = () => { throw new Error('đầy'); };
    try { K.baoGoc({ loai: 'ship', tieuDe: 'x' }); } finally { lsGia.setItem = cu; }
    const a = K.layLichSu().length; dong.set('thong_bao_lich_su', '{rác'); K.napLichSu(); const b = K.layLichSu().length; dong.clear(); K.napLichSu();
    return (a === 1 && b === 0) || `${a}/${b}`;
  });
  await thu('D9 sổ giữ tối đa 50 dòng, mới nhất trên', async () => {
    await sach_(); for (let i = 1; i <= 60; i++) K.baoGoc({ loai: 'viec', tieuDe: 'v' + i });
    return (K.layLichSu().length === 50 && K.layLichSu()[0].tieuDe === 'v60' && K.layLichSu()[49].tieuDe === 'v11') || `${K.layLichSu().length}/${K.layLichSu()[0]?.tieuDe}`;
  });

  muc('E · thành phần vẽ thật (react-dom/server)');
  await thu('E1 ThongBao: 4 thẻ → vẽ đúng 3 thẻ + dòng "+1 thông báo khác — xem ở 🔔"', async () => {
    await sach_(); for (const t of ['t1', 't2', 't3', 't4']) K.baoGoc({ loai: 'ship', tieuDe: t });
    const m = ve(TB.default, {}); return (dem(m, /class="[^"]*\bthe-goc\b/g) === 3 && m.includes('+1 thông báo khác — xem ở 🔔') && !m.includes('>t1<')) || m.slice(0, 300);
  });
  await thu('E2 ThongBao: thẻ đơn App có chữ tiêu đề; giữa dưới vẽ ở khung RIÊNG (thong-bao-giua), không lẫn thẻ góc', async () => {
    await sach_(); K.baoGoc({ loai: 'app', tieuDe: 'Đơn App mới HD0123 · 3 món', toi: '/don-app' }); K.baoXong('Đã thu đơn HD9');
    const m = ve(TB.default, {}); return (m.includes('Đơn App mới HD0123 · 3 món') && /thong-bao-giua[\s\S]*Đã thu đơn HD9/.test(m) && !/the-goc[^>]*>[^<]*Đã thu/.test(m)) || m.slice(0, 400);
  });
  await thu('E3 ThongBao rỗng → không vẽ gì', async () => { await sach_(); return ve(TB.default, {}) === '' || ve(TB.default, {}).slice(0, 200); });
  await thu('E4 DaiTren: dải nặng hiện kèm "(+1 lỗi khác)"; dải nhẹ ẩn; id chưa đăng ký (SSR) hiện', async () => {
    await sach_(); K.datDai('in', 3); K.datDai('aha', 2);
    const a = ve(TB.DaiTren, { id: 'in', nang: 3, children: h('p', null, 'Máy in lỗi') }), b = ve(TB.DaiTren, { id: 'aha', nang: 2, children: h('p', null, 'Ahamove lỗi') });
    const c = ve(TB.DaiTren, { id: 'z', nang: 1, children: h('p', null, 'Một mình') });
    return (a.includes('Máy in lỗi') && a.includes('(+1 lỗi khác)') && b === '' && c.includes('Một mình') && !c.includes('lỗi khác')) || JSON.stringify([a, b, c]).slice(0, 300);
  });
  await thu('E5 ThanhLoiAhamove thật: có dải nặng hơn đứng trước → ẩn; một mình → vẽ đủ chữ cũ', async () => {
    await sach_(); const cb = { phut: 15, so_lan: 3, so_khach: 2, khoa_sai: false, loai: ['Ahamove bận'], ds: [] };
    const mot = ve(AHA.default, { canhBao: cb }); K.datDai('in', 3); K.datDai('aha', 2); const nhuong = ve(AHA.default, { canhBao: cb });
    return (mot.includes('Ahamove lỗi 3 lần · 2 khách trong 15 phút qua — Ahamove bận') && nhuong === '') || JSON.stringify([mot.slice(0, 80), nhuong]);
  });
  await thu('E6 DaiMang: mất mạng → chữ "Mất kết nối"; còn mạng → không vẽ', async () => {
    await sach_(); const a = ve(TB.DaiMang, {}); K.datMang('offline', true); const b = ve(TB.DaiMang, {});
    return (a === '' && b.includes('Mất kết nối')) || JSON.stringify([a, b.slice(0, 120)]);
  });
  await thu('E7 NutChuong: số chưa xem hiện ở nút; 0 thì không có số', async () => {
    await sach_(); const a = ve(TB.NutChuong, {}); K.baoGoc({ loai: 'ship', tieuDe: 'a' }); K.baoGoc({ loai: 'ship', tieuDe: 'b' }); const b = ve(TB.NutChuong, {});
    return (!/chuong-so/.test(a) && /chuong-so[^>]*>2</.test(b)) || JSON.stringify([a.slice(0, 160), b.slice(0, 220)]);
  });
  await thu('E8 NutChuong mở: danh sách hôm nay gồm cả thẻ đã tự ẩn; lỗi đỏ có lý do', async () => {
    await sach_(); K.baoGoc({ loai: 'ship', tieuDe: 'Giao xong HD2', toi: '/giao-hang' }); tien(8000); K.baoLoi('Chưa in được', 'Máy in tắt');
    const m = ve(TB.NutChuong, { moBanDau: true }); return (m.includes('Giao xong HD2') && m.includes('Chưa in được') && m.includes('Máy in tắt')) || m.slice(0, 300);
  });
  await thu('E9 NutChuong mở mà hôm nay chưa có gì → câu "Hôm nay chưa có thông báo"', async () => {
    await sach_(); return ve(TB.NutChuong, { moBanDau: true }).includes('Hôm nay chưa có thông báo') || 'thiếu câu';
  });

  muc('H · Bán hàng: KHÔNG thẻ nổi — MỘT viên ở thanh tiêu đề (chủ quán chọn phương án c, Q3)');
  await thu('H1 chonVien: không thẻ → không viên (the null, +0)', async () => {
    await sach_(); const r = K.chonVien(K.layThe()); return (r.the === null && r.them === 0) || JSON.stringify(r);
  });
  await thu('H2 chonVien: đơn App (đứng tới khi bấm) lên TRƯỚC dù cũ hơn; "+n" = số cái còn lại', async () => {
    await sach_(); K.baoGoc({ loai: 'app', tieuDe: 'Đơn App mới HD0200 · 3 món', toi: '/don-app' }); K.baoGoc({ loai: 'ship', tieuDe: 'Tài xế nhận HD1' }); K.baoGoc({ loai: 'viec', tieuDe: 'Việc mới' });
    const r = K.chonVien(K.layThe()); return (r.the?.loai === 'app' && r.them === 2) || JSON.stringify(r);
  });
  await thu('H3 chonVien: chỉ ship + việc → cái MỚI nhất; app cũ + duyệt mới → duyệt (mới nhất trong loại đứng-tới-khi-bấm)', async () => {
    await sach_(); K.baoGoc({ loai: 'ship', tieuDe: 'S1' }); K.baoGoc({ loai: 'viec', tieuDe: 'V1' });
    const a = K.chonVien(K.layThe()); await sach_();
    K.baoGoc({ loai: 'app', tieuDe: 'A1' }); K.baoGoc({ loai: 'duyet', tieuDe: 'D1' }); const b = K.chonVien(K.layThe());
    return (a.the?.tieuDe === 'V1' && a.them === 1 && b.the?.tieuDe === 'D1' && b.them === 1) || JSON.stringify([a, b]);
  });
  await thu('H4 viên: đơn App KHÔNG tự ẩn, ship tự ẩn sau 8 s — còn ở 7 999 ms, mất ở 8 000 ms; sau 1 giờ viên vẫn là đơn App', async () => {
    await sach_(); K.baoGoc({ loai: 'app', tieuDe: 'Đơn App mới HD1' }); K.baoGoc({ loai: 'ship', tieuDe: 'Tài xế nhận HD2' });
    tien(7999); const a = K.chonVien(K.layThe()); tien(1); const b = K.chonVien(K.layThe()); tien(3600000); const c = K.chonVien(K.layThe());
    return (a.the?.loai === 'app' && a.them === 1 && b.the?.loai === 'app' && b.them === 0 && c.the?.loai === 'app' && c.them === 0) || JSON.stringify([a, b, c]);
  });
  await thu('H5 laManBanHang: chỉ "/" là Bán hàng ("/orders", "/giao-hang", "/don-app", "/x", "" không)', async () => {
    const d = ['/', '/orders', '/giao-hang', '/don-app', '/x', '/invoice-settings', ''].map((p) => K.laManBanHang(p));
    return (JSON.stringify(d) === '[true,false,false,false,false,false,false]') || JSON.stringify(d);
  });
  await thu('H6 ThongBao ở Bán hàng ("/"): KHÔNG vẽ thẻ góc dù có 3 thẻ; báo giữa dưới vẫn hiện; màn khác vẫn thẻ góc', async () => {
    await sach_(); for (const t of ['t1', 't2', 't3']) K.baoGoc({ loai: 'ship', tieuDe: t }); K.baoXong('Đã lưu khách A');
    const bh = ve(TB.default, {}, '/'), kh = ve(TB.default, {}, '/orders');
    return (!bh.includes('thong-bao-khung') && !bh.includes('the-goc') && bh.includes('thong-bao-giua') && bh.includes('Đã lưu khách A') && dem(kh, /class="[^"]*\bthe-goc\b/g) === 3) || bh.slice(0, 200);
  });
  await thu('H7 Vien (thuần): đơn App → viên đỏ có chữ đầy đủ + "+2" + title; chỉ 1 thẻ → không "+n"; không có → rỗng', async () => {
    await sach_(); K.baoGoc({ loai: 'app', tieuDe: 'Đơn App mới HD0200 · 3 món' }); K.baoGoc({ loai: 'ship', tieuDe: 'S1' }); K.baoGoc({ loai: 'viec', tieuDe: 'V1' });
    const r = K.chonVien(K.layThe()); const m = ve(TB.Vien, { the: r.the, them: r.them }, '/');
    await sach_(); K.baoGoc({ loai: 'ship', tieuDe: 'Chỉ một' }); const r1 = K.chonVien(K.layThe()); const m1 = ve(TB.Vien, { the: r1.the, them: r1.them }, '/');
    const m0 = ve(TB.Vien, { the: null, them: 0 }, '/');
    return (m.includes('vien-tb-app') && m.includes('Đơn App mới HD0200 · 3 món') && m.includes('title="Đơn App mới HD0200 · 3 món"') && /class="vien-so"[^>]*>\+2</.test(m)
      && m1.includes('Chỉ một') && !m1.includes('vien-so') && m0 === '') || [m, m1, m0].join(' | ').slice(0, 400);
  });
  // Vien không dùng hook → gọi thẳng, đi dọc cây phần tử trả về, bấm ĐÚNG onClick của từng nút (react-dom/server không chạy onClick, nên đây là cách chạy thật)
  const cay = (e, ra = []) => { if (Array.isArray(e)) e.forEach((x) => cay(x, ra)); else if (e && typeof e === 'object' && e.props) { ra.push(e); cay(e.props.children, ra); } return ra; };
  const nutVien = (el, lop) => cay(el).find((x) => String(x.props.className || '').split(' ').includes(lop));
  await thu('H8 Vien bấm thật: nút chính → mở đúng chỗ (`toi`) + thẻ mất; "+n" → moChuong, thẻ vẫn còn; × → CHỈ bỏ đúng thẻ đó (không navigate); role="status"; "+n" có aria-label', async () => {
    await sach_(); const goi = []; const dh = (p) => goi.push(p); const mc = () => goi.push('CHUONG');
    const dung = () => { const r = K.chonVien(K.layThe()); return TB.Vien({ the: r.the, them: r.them, dieuHuong: dh, moChuong: mc }); };
    const a = K.baoGoc({ loai: 'app', tieuDe: 'Đơn App mới HD7', toi: '/don-app' }); const s = K.baoGoc({ loai: 'ship', tieuDe: 'S1' });
    const goc = dung(); const vaiTro = goc.props.role;
    nutVien(goc, 'vien-so').props.onClick(); const saoSo = JSON.stringify([goi.slice(), K.layThe().length, nutVien(goc, 'vien-so').props['aria-label']]);
    nutVien(goc, 'vien-dong').props.onClick(); const saoX = JSON.stringify([goi.slice(), K.layThe().map((t) => t.id)]);
    K.baoGoc({ loai: 'app', tieuDe: 'Đơn App mới HD8', toi: '/don-app' }); nutVien(dung(), 'vien-chu').props.onClick();
    const saoChinh = JSON.stringify([goi.slice(), K.layThe().map((t) => t.loai)]);
    return (vaiTro === 'status' && saoSo === JSON.stringify([['CHUONG'], 2, 'Còn 1 thông báo khác — mở sổ hôm nay']) && saoX === JSON.stringify([['CHUONG'], [s]])
      && saoChinh === JSON.stringify([['CHUONG', '/don-app'], ['ship']]) && typeof a === 'number') || [vaiTro, saoSo, saoX, saoChinh].join(' | ');
  });
  await thu('H9 coChoVien: cần CẢ chỗ gắn lẫn thông báo — thiếu hàng (null / undefined) hoặc không có thẻ thì KHÔNG vẽ viên (createPortal(…, null) ném lỗi, sập Layout)', () => {
    const hang = {}; const the = { id: 1 };
    const d = [K.coChoVien(null, the), K.coChoVien(undefined, the), K.coChoVien(hang, null), K.coChoVien(hang, the)];
    return (JSON.stringify(d) === '[false,false,false,true]') || JSON.stringify(d);
  });
  await thu('H10 ganDauVien: có viên → hàng nhận data-co-vien, hàm trả về GỠ đúng dấu đó; không viên / không hàng → không đụng gì, không ném', () => {
    const goi = []; const hang = { setAttribute: (a, v) => goi.push(['set', a, v]), removeAttribute: (a) => goi.push(['rm', a]) };
    const khong = K.ganDauVien(hang, false); const khongHang = K.ganDauVien(null, true); const sauKhong = goi.length;
    const go = K.ganDauVien(hang, true); const sauGan = JSON.stringify(goi); go();
    return (khong === undefined && khongHang === undefined && sauKhong === 0 && sauGan === '[["set","data-co-vien",""]]' && JSON.stringify(goi) === '[["set","data-co-vien",""],["rm","data-co-vien"]]') || JSON.stringify([sauKhong, sauGan, goi]);
  });
  await thu('H11 bamChuongDangHien: bấm đúng cái 🔔 ĐANG HIỆN (offsetParent ≠ null), không bấm cái ẩn; không cái nào hiện → không bấm', () => {
    const goi = []; const nut = (ten, hien) => ({ offsetParent: hien ? {} : null, click: () => goi.push(ten) });
    const a = K.bamChuongDangHien([nut('an1', false), nut('hien1', true), nut('hien2', true)]); const sau = JSON.stringify(goi);
    const b = K.bamChuongDangHien([nut('an2', false)]); const c = K.bamChuongDangHien([]);
    return (a === true && sau === '["hien1"]' && b === false && c === false && JSON.stringify(goi) === '["hien1"]') || JSON.stringify([a, sau, b, c, goi]);
  });

  muc('F · hàm thuần: ship (A3) + đơn App (A2)');
  const c = (id, tt, o = {}) => ({ id, code: 'HD' + (100 + id), trang_thai: tt, tai_xe_ten: null, ...o });
  await thu('F1 lần đầu (máy chưa có tập đã báo) chỉ ghi, KHÔNG báo dồn', () => {
    const r = S.suKienShip([c(1, 'xong'), c(2, 'doi_tai_xe')], null); return (r.suKien.length === 0 && r.daBao['2'] === 'doi_tai_xe') || JSON.stringify(r);
  });
  await thu('F2 đổi sang có tài xế → đúng 1 thẻ loại ship, chữ có mã đơn + tên tài xế, bấm mở /giao-hang', () => {
    const r = S.suKienShip([c(1, 'doi_tai_xe', { tai_xe_ten: 'Anh Nam' })], { 1: 'tim_xe' });
    const e = r.suKien[0]; return (r.suKien.length === 1 && e.loai === 'ship' && /HD101/.test(e.tieuDe) && /Anh Nam/.test(e.tieuDe) && e.toi === '/giao-hang') || JSON.stringify(r.suKien);
  });
  await thu('F3 xong · chuyến huỷ · giao lỗi · huỷ → mỗi loại đúng 1 thẻ, chữ khác nhau', () => {
    const tt = ['xong', 'chuyen_huy', 'giao_loi', 'huy'], ra = tt.map((t) => S.suKienShip([c(1, t)], { 1: 'dang_giao' }).suKien);
    const chu = ra.map((x) => (x[0] ? x[0].tieuDe : '')); return (ra.every((x) => x.length === 1) && new Set(chu).size === 3 && chu[1] === chu[3]) || JSON.stringify(chu);   // chuyen_huy và huy cùng chữ "bị huỷ"
  });
  await thu('F4 trạng thái không đáng báo (moi · dang_pha · dang_giao) → 0 thẻ', () => {
    const r = ['dang_pha', 'dang_giao', 'moi'].map((t) => S.suKienShip([c(1, t)], { 1: 'moi' }).suKien.length); return r.every((x) => x === 0) || JSON.stringify(r);
  });
  await thu('F5 không đổi → 0; tải lại trang (dùng tập daBao đã ghi) → 0, không báo lại', () => {
    const l1 = S.suKienShip([c(1, 'doi_tai_xe')], { 1: 'tim_xe' }); const l2 = S.suKienShip([c(1, 'doi_tai_xe')], l1.daBao);
    return (l1.suKien.length === 1 && l2.suKien.length === 0) || `${l1.suKien.length}/${l2.suKien.length}`;
  });
  await thu('F6 chuyến mới xuất hiện (máy đã có tập) và đã có tài xế → báo (không sót), chuyến mới còn "moi" → không', () => {
    const r = S.suKienShip([c(1, 'moi'), c(2, 'doi_tai_xe')], { 9: 'xong' }); return (r.suKien.length === 1 && /HD102/.test(r.suKien[0].tieuDe)) || JSON.stringify(r.suKien);
  });
  await thu('F7 hai chuyến cùng đổi → 2 thẻ (không nuốt)', () => S.suKienShip([c(1, 'xong'), c(2, 'xong')], { 1: 'dang_giao', 2: 'dang_giao' }).suKien.length === 2 || 'sai');
  await thu('F8 dữ liệu hỏng: tập đã báo là chữ / mảng, chuyến không phải mảng → không ném; chuyến hỏng → giữ tập cũ', () => {
    const a = S.suKienShip([c(1, 'xong')], 'rác'), b = S.suKienShip(null, { 1: 'moi' });
    return (a.suKien.length === 0 && b.suKien.length === 0 && b.daBao['1'] === 'moi') || JSON.stringify([a, b]);
  });
  await thu('F9 tập đã báo chỉ giữ chuyến còn trong danh sách (không phình mãi)', () => {
    const r = S.suKienShip([c(2, 'moi')], { 1: 'xong', 2: 'moi' }); return (Object.keys(r.daBao).join() === '2') || JSON.stringify(r.daBao);
  });
  await thu('F10 tieuDeDonApp: "Đơn App mới HDxxxx · n món" (n = tổng số lượng); thiếu so_hd dùng ma_bill; không món bỏ phần "· n món"', () => {
    const a = D.tieuDeDonApp({ so_hd: 'HD0123', mon: [{ so_luong: 2 }, { so_luong: 1 }, { so_luong: null }] }), b = D.tieuDeDonApp({ ma_bill: 'HD0124', mon: [] });
    return (a === 'Đơn App mới HD0123 · 3 món' && b === 'Đơn App mới HD0124') || JSON.stringify([a, b]);
  });
  await thu('F11 theDonAppMoi: máy chưa có tập → 0; đơn đã thấy → 0; chỉ đơn "da_tra" mới → thẻ (không vao_vi / dang_lam / xong); cũ → mới', () => {
    const ds = [{ id: 3, tien_trinh: 'da_tra', so_hd: 'HD3', mon: [] }, { id: 2, tien_trinh: 'vao_vi', so_hd: 'HD2' }, { id: 1, tien_trinh: 'da_tra', so_hd: 'HD1', mon: [] }, { id: 0, tien_trinh: 'dang_lam', so_hd: 'HD0' }];
    const a = D.theDonAppMoi(ds, null), b = D.theDonAppMoi(ds, new Set([3, 2, 1, 0])), cc = D.theDonAppMoi(ds, new Set([1, 0]));
    return (a.length === 0 && b.length === 0 && cc.length === 1 && cc[0].loai === 'app' && cc[0].toi === '/don-app' && /HD3/.test(cc[0].tieuDe)
      && JSON.stringify(D.theDonAppMoi(ds, new Set([0])).map((x) => x.tieuDe.slice(-3))) === '["HD1","HD3"]') || JSON.stringify([a, b, cc]);
  });

  muc('G · nối Layout / DonAppNoi / route / CSS (tĩnh)');
  const lay = SX('components', 'Layout.jsx'), noi = SX('components', 'DonAppNoi.jsx'), tram = SX('components', 'ThanhTramIn.jsx'), aha = SX('components', 'ThanhLoiAhamove.jsx');
  const tb = SX('components', 'ThongBao.jsx'), css = sach(DOC('client', 'src', 'index.css')), api = SX('utils', 'api.js'), route = sach(DOC('server', 'routes', 'giao-hang.js'));
  k('G1 Layout: hết dải đơn App (không <DaiDonApp, không import DaiDonApp); gắn <DaiMang /> một lần', !/DaiDonApp/.test(lay) && dem(lay, /<DaiMang\s*\/>/g) === 1);
  k('G2 Layout: <NutChuong đúng 3 chỗ (thanh trái máy tính + nút nổi điện thoại + trong dải tên hộ ở màn Bán hàng — BH-GON-1); <ThongBao /> vẫn MỘT lần', dem(lay, /<NutChuong\b/g) === 3 && dem(lay, /<ThongBao\s*\/>/g) === 1, String(dem(lay, /<NutChuong\b/g)));
  k('G3 Layout giữ nguyên neo thanh Ahamove (W9) + thanh trạm in: {coThanhAha && <ThanhLoiAhamove canhBao={canhBaoAha} />}, <ThanhTramIn />',
    lay.includes('{coThanhAha && <ThanhLoiAhamove canhBao={canhBaoAha} />}') && /<ThanhTramIn\s*\/>/.test(lay));
  k('G4 ThanhTramIn + ThanhLoiAhamove bọc phần vẽ cũ trong <DaiTren id=… nang=…>', /<DaiTren\b[^>]*\bid=/.test(tram) && /<DaiTren\b[^>]*\bnang=/.test(tram) && /<DaiTren\b[^>]*\bid=/.test(aha) && /<DaiTren\b[^>]*\bnang=/.test(aha));
  k('G5 nội dung + nút thanh giữ nguyên: nút "Trạm in" → /tram-in; chữ "Ahamove lỗi"', /navigate\('\/tram-in'\)/.test(tram) && />\s*Trạm in\s*</.test(tram) && /Ahamove lỗi/.test(aha));
  k('G6 ThanhTramIn báo mất kết nối: lần hỏi lỗi MAT_KET_NOI → datMang(…, true); hỏi được → false', /MAT_KET_NOI['"]\s*\)\s*datMang\([^)]*true\)/.test(tram) && /datMang\([^)]*false\)/.test(tram));
  k('G7 DonAppNoi: đơn mới → baoGoc (theDonAppMoi); chuông / "Máy ở quán" / tập đã thấy còn nguyên; hết DaiDonApp', /theDonAppMoi\(/.test(noi) && /baoGoc\(/.test(noi) && /keuViec\('don_app'\)/.test(noi) && /mayOQuan\(\)/.test(noi) && /KHOA_DA_THAY/.test(noi) && !/DaiDonApp/.test(noi));
  k('G8 đơn App: thẻ dựng TRƯỚC câu kiểm "Máy ở quán" (máy nào cũng thấy thẻ, chỉ chuông cần Máy ở quán)', /theDonAppMoi\(/.test(noi) && noi.indexOf('theDonAppMoi(') < noi.indexOf('!mayOQuan()'), String(noi.indexOf('theDonAppMoi(')));
  k('G9 Layout hỏi chuyến giao qua giaoHangApi.trangThai + suKienShip + baoGoc (không fetch trần); nhịp riêng', /giaoHangApi\.trangThai\(/.test(lay) && /suKienShip\(/.test(lay) && /docDaBao\(\)/.test(lay) && /ghiDaBao\(kq\.daBao\)/.test(lay) && /baoGoc/.test(lay) && !/\bfetch\(/.test(lay) && /NHIP_SHIP_MS/.test(lay));
  k('G10 api.js: giaoHangApi.trangThai gọi GET /giao-hang/trang-thai', /trangThai: \(\) => api\.get\('\/giao-hang\/trang-thai'\)/.test(api));
  const cua = (route.split("router.get('/trang-thai'")[1] || '').split('\nrouter.')[0];
  k('G11 route GET /giao-hang/trang-thai: có authenticate, CHỈ ĐỌC kho (SELECT pos_giao_chuyen), không gọi Ahamove (gh./aha.), không ghi (UPDATE/INSERT/DELETE)',
    cua.length > 0 && /authenticate/.test(cua) && /SELECT[\s\S]*pos_giao_chuyen/.test(cua) && !/\b(gh|aha)\./.test(cua) && !/\b(UPDATE|INSERT|DELETE)\b/i.test(cua), cua.slice(0, 120));
  k('G12 ThongBao.jsx: khung giữa dưới + thẻ góc + dải + chuông; role alert / status; nút đóng ×; useSyncExternalStore có getServerSnapshot (vẽ thử ở máy chủ không ném)',
    /export function DaiTren/.test(tb) && /export function DaiMang/.test(tb) && /export function NutChuong/.test(tb) && /thong-bao-giua/.test(tb) && /the-goc/.test(tb) && /aria-label="Đóng thông báo"/.test(tb)
    && !/useSyncExternalStore\(\w+, \w+\)/.test(tb));
  k('G13 CSS: .thong-bao-giua cố định, đáy chừa thanh dưới; thẻ góc ≤ 300 px; có .dai-them, .chuong-noi (điện thoại), .chuong-so',
    /\.thong-bao-giua\s*\{[^}]*position:\s*fixed[^}]*bottom:/.test(css) && /\.thong-bao-khung\s*\{[^}]*(width|max-width):\s*min\(300px/.test(css)
    && /\.dai-them\b/.test(css) && /\.chuong-noi\b/.test(css) && /\.chuong-so\b/.test(css));
  k('G14 CSS: chuông nổi chỉ hiện ở điện thoại (≤ 768 px), thanh trái máy tính ẩn ở đó — một biến --chuong-top để dời xuống khi đè nút', /--chuong-top/.test(css) && /@media \(max-width: 768px\)[\s\S]*\.chuong-noi/.test(css));
  k('G14b Bán hàng điện thoại: Layout gắn lớp o-ban-hang theo đường "/", CSS hạ chuông xuống dưới hàng chip bằng --chuong-top; thẻ góc đo dải qua --cao-dai',
    /laManBanHang\(location\.pathname\) \? 'app-layout o-ban-hang'/.test(lay) && /\.o-ban-hang\s*\{\s*--chuong-top:/.test(css) && /--cao-dai/.test(lay) && /var\(--cao-dai/.test(css)
    && /@media \(max-width: 768px\)[\s\S]*\.thong-bao-giua\s*\{\s*bottom: calc\(var\(--chua-duoi\) \+ 64px/.test(css));   // 64 = thanh "Xem giỏ" 48 + 16: báo thao tác nằm TRÊN thanh giỏ
  k('G12b ThongBao.jsx nối đúng hàm đã thử: DaiTren dùng dangKyDai trong useEffect; bấm thẻ → moThe; bấm dòng 🔔 → moToi (hành vi chạy thật ở B12 / C10 — đây chỉ khoá phần dây nối)',
    /useEffect\(\(\) => dangKyDai\(id, nang\), \[id, nang\]\)/.test(tb) && /moThe\(t, navigate\)/.test(tb) && /onClick=\{\(\) => mo\(t\)\}/.test(tb) && /moToi\(x, navigate\)/.test(tb) && !/navigate\(t\.toi\)|navigate\(x\.toi\)/.test(tb));
  const banHang = SX('pages', 'BanHang', 'BanHangMoi.jsx');
  k('G17 dây nối viên Bán hàng: Layout gắn <VienBanHang /> chỉ khi laManBanHang; TheGoc ẩn bằng CÙNG vị từ; viên portal vào `.bh-hang-quan` (BanHangMoi.jsx còn vẽ hàng đó); bấm viên → moThe; "+n" mở 🔔; CSS có data-co-vien',
    /laManBanHang\(location\.pathname\) && <VienBanHang \/>/.test(lay) && dem(lay, /<VienBanHang\s*\/>/g) === 1
    && /!laManBanHang\(pathname\)/.test(tb) && /querySelector\('\.bh-hang-quan'\)/.test(tb) && /createPortal\(<Vien [^>]*\/>, hang\)/.test(tb)
    && /const co = coChoVien\(hang, chon\);/.test(tb) && /useEffect\(\(\) => ganDauVien\(hang, co\), \[co, hang\]\);/.test(tb)
    && /bamChuongDangHien\(document\.querySelectorAll\('\.chuong-nut'\)\)/.test(tb) && /doi\.observe\(document\.body, \{ childList: true, subtree: true \}\)/.test(tb) && /doi\.disconnect\(\)/.test(tb)
    // QUAN-TT-1: viên đi qua moTheHoi (hỏi khi còn chưa lưu)
    && /onClick=\{\(\) => moTheHoi\(the, dieuHuong\)\}/.test(tb) && /onClick=\{moChuong\}/.test(tb) && /onClick=\{\(\) => boThe\(the\.id\)\}>×/.test(tb)
    && /@media \(max-width: 768px\) \{[\s\S]*\.bh-hang-quan\[data-co-vien\] \.bh-ten-quan \{ display: none/.test(css)   // điện thoại: viên thay chỗ chữ tiêu đề
    && /className="bh-hang-quan"/.test(banHang) && /\.bh-hang-quan\[data-co-vien\] \.bh-ten-quan \{ order: -2; flex: 0 0 auto; \}/.test(css) && /\.bh-hang-quan \.vien-tb\s*\{[^}]*flex: 1 1 0;/.test(css) && /\.vien-tb \.vien-chu \{[^}]*overflow: hidden; text-overflow: ellipsis;/.test(css));
  // Q3 "đơn App / cần duyệt: ĐỎ": luật màu của biến thể phải CÙNG độ đặc hiệu với luật nền `.bh-hang-quan .vien-tb {` và đứng SAU nó (đã gây: `.vien-tb-app` (0,1,0) thua (0,2,0) → viên kem, không đỏ; chỉ đo getComputedStyle mới thấy)
  const iNen = css.indexOf('.bh-hang-quan .vien-tb {'), iApp = css.indexOf('.bh-hang-quan .vien-tb-app {'), iDuyet = css.indexOf('.bh-hang-quan .vien-tb-duyet {');
  k('G18 viên đơn App ĐỎ / cần duyệt VÀNG: luật màu `.bh-hang-quan .vien-tb-app|duyet` cùng độ đặc hiệu với luật nền, đứng sau nó, có nền + viền + chữ; không còn luật `.vien-tb-app` / `-duyet` trần (độ đặc hiệu thấp, mã chết)',
    iNen >= 0 && iApp > iNen && iDuyet > iNen
    && /\.bh-hang-quan \.vien-tb-app \{[^}]*border-color: [^;]+; background: [^;]+; color: [^;]+;/.test(css) && /\.bh-hang-quan \.vien-tb-duyet \{[^}]*border-color: [^;]+; background: [^;]+; color: [^;]+;/.test(css)
    && !/^\s*\.vien-tb-(app|duyet)\b/m.test(css));
  k('G19 vùng bấm của viên: cao 40 px; nút chính và × kéo giãn hết chiều cao viên (không còn nút 18 px — bấm trượt 8 px là không mở đơn)',
    /\.bh-hang-quan \.vien-tb\s*\{[^}]*height: 40px;/.test(css) && /\.vien-tb \.vien-chu \{[^}]*align-self: stretch;/.test(css) && /\.vien-tb \.vien-dong \{[^}]*align-self: stretch;/.test(css));
  k('G15 không fetch trần / alert( trong các tệp mới đổi', ![lay, noi, tram, aha, tb, SX('utils', 'shipBao.js'), SX('utils', 'donAppDai.js')].some((s) => /(^|[^.\w])(fetch|alert)\(/.test(s)));
  k('G16 kiem_tra_truoc_khi_giao.js chạy bài này', /chayBaiThat\('cong_cu\/thu_TBXEP1\.js'\)/.test(DOC('kiem_tra_truoc_khi_giao.js')));

  globalThis.setTimeout = THAT.st; globalThis.clearTimeout = THAT.ct;
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})();
