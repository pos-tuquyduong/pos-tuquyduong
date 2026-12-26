#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ LICH-HO-2 — lịch chuyển hộ theo thứ trong tuần + ngày cụ thể (ngày cụ thể THẮNG lịch theo thứ), đổi tay tính trên khung của ngày đó,
 *  lịch cũ chạy y như trước, ngày đã qua tự dọn, màn gọn cho quán đúng hai hộ.
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ. Xanh ngay từ đầu = vô giá trị (K3).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_LICHHO2.js
 *
 *  Khuôn thu_DONVI1a.js: database.js + libsql thật trên kho TẠM (ketNoiKho giả, P8), express riêng gắn đúng đường như index.js, giờ giả thay Date.
 *  `--in-bang` = tiến trình con của ca A7: in kết quả phép thuần cho cả tuần theo TZ của tiến trình rồi thoát (không mở kho).
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..');
const js = (x) => JSON.stringify(x);
const TINH = path.join(GOC, 'server', 'ho', 'tinh.js');

// Tuần thử của phép thuần: CN 27/12/2026 · T2 28 · T3 29 · T4 30 · T5 31 · T6 01/01/2027 · T7 02/01 (lịch thật).
const TUAN_THU = ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03'];
const T2_T6 = { tu: '12:00', den: '19:00', ho: 2, thu: [1, 2, 3, 4, 5] };
const LICH_NGAY = [T2_T6, { ngay: '2026-12-29', tu: '14:00', den: '15:00', ho: 2 }, { ngay: '2026-12-30', tu: '08:00', den: '22:00', ho: 2 },
  { ngay: '2026-12-31', nghi: true }, { ngay: '2027-01-02', tu: '09:00', den: '10:00', ho: 2 }];
const moiPhut = (fn) => { for (const d of TUAN_THU) for (let p = 0; p < 1440; p++) fn(`${d}T${String(Math.floor(p / 60)).padStart(2, '0')}:${String(p % 60).padStart(2, '0')}:00`); };

if (process.argv[2] === '--in-bang') {
  const t = require(TINH);
  const bam = crypto.createHash('sha256');
  const mau = [];
  moiPhut((now) => {
    const d = js([t.hoTheoGio({ lich: LICH_NGAY, macDinh: 1 }, now), t.hanDoiTay(LICH_NGAY, now)]);
    bam.update(d);
    if (now.endsWith('T13:00:00') || now.endsWith('T00:00:00')) mau.push(`${now.slice(5, 13)}=${JSON.parse(d)[0].ho}`);
  });
  console.log(`${bam.digest('hex')} ${mau.join(' ')} lech=${new Date(2026, 11, 28).getTimezoneOffset()}`);
  process.exit(0);
}

const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_lichho2_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_lh2_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_lh2_kh_' + ngauNhien();
const SP = { bin: '970000', soTk: '9990001234', khoa: 'sp_' + ngauNhien() };
process.env.SEPAY_BIN = SP.bin; process.env.SEPAY_SO_TK = SP.soTk; process.env.SEPAY_KHOA_WEBHOOK = SP.khoa;
process.env.CONG_QR = 'sepay';
// DONVI-1b: lịch chỉ nhận hộ đã có cổng chuyển khoản riêng → RIÊNG lúc lưu lịch, hộ 2 + 3 coi như đã cài Tingee; QR trong bài vẫn qua SePay của hộ 1.
let hoCoCong = true, dangLuuLich = 0;
for (const ho of [2, 3]) for (const [d, v] of [['CLIENT_ID', 'c' + ngauNhien()], ['SECRET_TOKEN', 's' + ngauNhien()], ['SO_TK', `99900012${ho}0`], ['BIN', `97000${ho}`]]) process.env[`TINGEE_HO${ho}_${d}`] = v;
const coCong = async (viec) => {
  if (!hoCoCong) return viec();
  dangLuuLich++; process.env.CONG_QR = 'tingee';
  try { return await viec(); } finally { if (!--dangLuuLich) process.env.CONG_QR = 'sepay'; }
};
const PIN = '2468';

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = console.error = console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };

const DateGoc = Date;
const datGio = (ms) => {
  if (ms == null) { global.Date = DateGoc; return; }
  // Đồng hồ giả chạy CHẬM 20 lần: ca đặt đúng 11:59:59 / 23:59:59 không trôi qua ranh khi máy chậm.
  const dau = DateGoc.now(), nay = () => ms + Math.floor((DateGoc.now() - dau) / 20);
  global.Date = class extends DateGoc {
    constructor(...a) { super(...(a.length ? a : [nay()])); }
    static now() { return nay(); }
  };
};
const luc = (ngay, gio) => datGio(DateGoc.parse(`${ngay}T${gio}+07:00`));
const cong = (ngay, n) => new DateGoc(DateGoc.parse(ngay + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const HOM_NAY = new DateGoc().toLocaleString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).slice(0, 10);
// Tuần thử của đơn thật: Thứ Hai đầu tiên SAU hôm nay ít nhất hai ngày (để T7, CN liền trước cũng chưa qua).
const T2 = (() => { let d = cong(HOM_NAY, 2); while (new DateGoc(d + 'T00:00:00Z').getUTCDay() !== 1) d = cong(d, 1); return d; })();
const NHUAN = (() => { let n = Number(HOM_NAY.slice(0, 4)) + 1; while (n % 4 || n % 100 === 0) n++; return `${n}-02-29`; })();   // 29/02 của năm nhuận kế tiếp
const [T7, CN, T3, T4, T5] = [cong(T2, -2), cong(T2, -1), cong(T2, 1), cong(T2, 2), cong(T2, 3)];

// Hàm CŨ (server/ho/tinh.js trước LICH-HO-2) — chép nguyên để so lịch cũ từng phút.
const khungCu = (lich, gio) => lich.find((x) => x.tu <= gio && gio < x.den);
const hoCu = ({ lich = [], macDinh = 1 }, now) => {
  const x = khungCu(lich, now.slice(11, 16));
  return x ? { ho: Number(x.ho), theo: 'lich', den: `${now.slice(0, 10)}T${x.den}:00` } : { ho: Number(macDinh) || 1, theo: 'mac_dinh' };
};
const hanCu = (lich, now) => {
  const gio = now.slice(11, 16), ngay = now.slice(0, 10), dang = khungCu(lich, gio);
  if (dang) return `${ngay}T${dang.den}:00`;
  const ke = lich.filter((x) => x.tu > gio).sort((a, b) => (a.tu < b.tu ? -1 : 1))[0];
  return ke ? `${ngay}T${ke.tu}:00` : `${cong(ngay, 1)}T00:00:00`;
};

/** Dựng một màn bằng React rút gọn (useState / useEffect nhớ theo đường dẫn phần tử) để BẤM THẬT: đọc phần tử, gọi onClick / onChange của nó.
 *  Máy chủ (hoApi), quyền, ô PIN, biểu tượng là đồ giả — cái được thử là dây nối của HoKinhDoanh.jsx + LichHo.jsx. */
function moMan(tep, gia) {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const kq = esbuild.buildSync({ entryPoints: [tep], bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', logLevel: 'silent', define: { 'import.meta.env': '{}' },
    external: ['react', 'react/jsx-runtime', 'lucide-react', '*/AuthContext', '*/utils/api', '*/HoiPin', '*/LoiO', '*/thongBaoKho.js'] });
  const o = new Map(), hen = [];
  let duong = '', i = 0;
  const react = {
    useState(dau) { const kh = `${duong}#${i++}`; if (!o.has(kh)) o.set(kh, typeof dau === 'function' ? dau() : dau); return [o.get(kh), (v) => o.set(kh, typeof v === 'function' ? v(o.get(kh)) : v)]; },
    useEffect(viec) { const kh = `${duong}#${i++}`; if (!o.has(kh)) { o.set(kh, 1); hen.push(viec); } },
  };
  const jsx = (type, p, key) => ({ type, p, key });
  const rong = () => null, pin = {};
  const mac = (fn) => Object.assign(fn, { __esModule: true, default: fn });
  const NHA = { react, 'react/jsx-runtime': { jsx, jsxs: jsx, Fragment: '' }, 'lucide-react': new Proxy({}, { get: () => rong }), AuthContext: { useAuth: () => ({ user: { role: 'owner' }, hasPermission: () => true }) },
    api: { hoApi: gia }, HoiPin: mac((p) => { Object.assign(pin, p); return null; }), LoiO: mac(rong), 'thongBaoKho.js': { baoXong: rong, baoLoiTu: rong, lyDoLoi: String } };
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mod, mod.exports, (t) => NHA[t] || NHA[t.split('/').pop()]);
  const mo = (e, d) => {
    if (Array.isArray(e)) return e.flatMap((x, j) => mo(x, `${d}/${x?.key ?? j}`));
    if (e == null || typeof e === 'boolean') return [];
    if (typeof e !== 'object') return [String(e)];
    if (typeof e.type === 'function') { duong = `${d}/${e.type.name}:${e.key ?? ''}`; i = 0; const d2 = duong; return mo(e.type(e.p), d2); }
    return e.type === '' ? mo(e.p.children, d) : [{ the: e.type, p: e.p, con: mo(e.p.children, `${d}/${e.key ?? ''}`) }];
  };
  const ve = () => mo(jsx(mod.exports.default, {}), '');
  const phang = (ds) => ds.flatMap((n) => (n.the ? [n, ...phang(n.con)] : []));
  const chu = (n) => (n.the ? n.con.map(chu).join('') : n).replace(/\s+/g, ' ');
  const tim = (the, ten) => phang(ve()).filter((n) => n.the === the && (chu(n).trim() === ten || n.p['aria-label'] === ten));
  const xong = async () => { while (hen.length) await hen.shift()(); await new Promise((r) => setTimeout(r, 0)); };
  return {
    xong, tim, chu: () => ve().map(chu).join(' '), dem: (the, loc) => phang(ve()).filter((n) => n.the === the && loc(n.p)).length,
    bam: (ten) => { const n = tim('button', ten); if (n.length !== 1 || n[0].p.disabled) throw new Error(`nút "${ten}": ${n.length} nút${n[0]?.p.disabled ? ', đang khoá' : ''}`); n[0].p.onClick(); },
    go: (ten, v) => { const n = tim('input', ten); if (n.length !== 1) throw new Error(`ô "${ten}": ${n.length}`); n[0].p.onChange({ target: { value: v } }); },
    goPin: async () => { await new Promise((r) => setTimeout(r, 0)); ve(); if (!pin.mo) throw new Error('chưa hỏi PIN'); await pin.chay('2468'); pin.dong(); },
  };
}

/** F10–F15: bấm thật màn Hộ kinh doanh, soi đúng thứ gửi lên máy chủ (gửi nhầm lịch cũ = tiền đi sai hộ mà màn vẫn báo "Đã lưu"). */
async function bamThu(k, TUAN, { H1, H2, H3 }) {
  const tep = path.join(GOC, 'client', 'src', 'pages', 'CaiDat', 'HoKinhDoanh.jsx');
  // Máy chủ giả NHỚ thứ vừa lưu / vừa đổi (`doc` = máy chủ dọn lịch trước khi ghi) → soi được cả màn SAU khi lưu.
  const mo = async (d, doc = (l) => l) => {
    const gui = [], doi = [], sv = { mac_dinh: 1, dang_ban: { ho: 1, theo: 'mac_dinh' }, ...d };
    const m = moMan(tep, { tai: async () => ({ ...sv }), luuLich: async (b) => { gui.push(b); sv.lich = doc(b.lich); },
      doiTay: async (b) => { doi.push(b); sv.dang_ban = { ho: b.ho, theo: 'doi_tay', den: '2099-12-30T19:00:00' }; return {}; } });
    m.xem = m.chu; m.chu(); await m.xong();
    return Object.assign(m, { gui, doi });
  };
  const ca = async (ten, fn) => { let r; try { r = await fn(); } catch (e) { r = `ném: ${e.message}`; } k(ten, r === true, typeof r === 'string' ? r.slice(0, 400) : js(r)); };
  const N30 = { ngay: '2099-12-30', tu: '12:00', den: '19:00', ho: 2 }, N29 = { ngay: '2099-12-29', nghi: true };

  await ca('F10 bấm thật: bỏ T7, CN → "Có thay đổi chưa lưu." → Lưu lịch + PIN → máy chủ nhận ĐÚNG lịch vừa sửa (không phải lịch cũ), mặc định hộ 1', async () => {
    const m = await mo({ ho: [H1, H2], lich: [TUAN] });
    const truoc = m.xem().includes('chưa lưu');
    m.bam('T7'); m.bam('CN');
    const sau = m.xem().includes('Có thay đổi chưa lưu.');
    m.bam('Lưu lịch'); await m.goPin();
    return (!truoc && sau && js(m.gui) === js([{ lich: [{ ...TUAN, thu: [1, 2, 3, 4, 5] }], mac_dinh: 1, pin: '2468' }])) || `${truoc} ${sau} ${js(m.gui)}`;
  });
  await ca('F11 bấm thật thêm ngày: giờ điền sẵn từ lịch tuần, đang thêm dở thì nút Lưu khoá; ngày thêm sau mà sớm hơn đứng trước; thêm trùng ngày bị báo; Bỏ một ngày → máy chủ nhận đúng phần còn lại', async () => {
    const m = await mo({ ho: [H1, H2], lich: [TUAN] });
    const buoc = [];
    m.bam('Thêm ngày cụ thể');
    buoc.push(m.tim('button', 'Lưu lịch')[0].p.disabled === true, m.tim('input', 'Từ (ngày cụ thể)')[0].p.value === '12:00', m.tim('input', 'Đến (ngày cụ thể)')[0].p.value === '19:00');
    m.go('Ngày cụ thể', N30.ngay); m.bam('Thêm ngày này');
    m.bam('Thêm ngày cụ thể'); m.go('Ngày cụ thể', N29.ngay); m.bam('Cả ngày bán bằng Bốn Mùa'); m.bam('Thêm ngày này');
    m.bam('Lưu lịch'); await m.goPin();
    buoc.push(js(m.gui[0].lich) === js([TUAN, N29, N30]));
    m.bam('Thêm ngày cụ thể'); m.go('Ngày cụ thể', N30.ngay); m.bam('Thêm ngày này');
    buoc.push(m.dem('div', (p) => p.role === 'alert') === 1, m.tim('button', 'Thêm ngày này').length === 1);
    m.bam('Huỷ'); m.bam(`Bỏ ngày ${N30.ngay}`);
    m.bam('Lưu lịch'); await m.goPin();
    buoc.push(js(m.gui[1].lich) === js([TUAN, N29]));
    return buoc.every((x) => x === true) || `${js(buoc)} ${js(m.gui)}`;
  });
  await ca('F12 bấm thật "Đổi ngay sang Nắng 9" + PIN → máy chủ nhận đổi sang hộ 2; đang bán hộ 2 thì nút đổi về hộ 1', async () => {
    const m = await mo({ ho: [H1, H2], lich: [TUAN] }), m2 = await mo({ ho: [H1, H2], lich: [TUAN], dang_ban: { ho: 2, theo: 'lich', den: '2099-12-30T19:00:00' } });
    m.bam('Đổi ngay sang Nắng 9'); await m.goPin(); m2.bam('Đổi ngay sang Bốn Mùa'); await m2.goPin();
    return js([m.doi, m2.doi]) === js([[{ ho: 2, pin: '2468' }], [{ ho: 1, pin: '2468' }]]) || js([m.doi, m2.doi]);
  });
  await ca('F13 quán ba hộ, lịch có thứ + hai ngày: màn nhiều khung chỉ vẽ ô giờ cho khung tuần, hai ngày hiện thành câu; Lưu lại không mất gì, Bỏ một ngày thì chỉ mất ngày đó', async () => {
    const lich = [{ ...TUAN, thu: [1, 2] }, N29, N30];
    const m = await mo({ ho: [H1, H2, H3], lich });
    const o = m.dem('input', (p) => p.type === 'time'), c = m.xem();
    m.bam('Lưu lịch'); await m.goPin();
    m.bam(`Bỏ ngày ${N29.ngay}`); m.bam('Lưu lịch'); await m.goPin();
    return (o === 2 && c.includes('30/12: 12:00–19:00 bán bằng Nắng 9') && c.includes('29/12: cả ngày bán bằng Bốn Mùa') && c.includes('T2, T3') && js(m.gui.map((x) => x.lich)) === js([lich, [lich[0], N30]])) || `${o} ${js(m.gui)} ${c.slice(0, 200)}`;
  });
  await ca('F13b quán ba hộ: chưa có lịch → "Chưa đặt giờ chuyển nào."; chỉ có ngày cụ thể → không nói câu đó', async () => {
    const [a, b] = [await mo({ ho: [H1, H2, H3], lich: [] }), await mo({ ho: [H1, H2, H3], lich: [N30] })].map((m) => m.xem().includes('Chưa đặt giờ chuyển nào.'));
    return (a && !b) || js([a, b]);
  });
  await ca('F14 bấm thật từ lịch trống: gõ Từ 12:00 / Đến 19:00, bấm thêm T3 rồi T2, thêm ngày rồi gõ giờ riêng 08:00–22:00 → máy chủ nhận đúng giờ tuần, đúng hai thứ (đã xếp), đúng giờ của ngày', async () => {
    const m = await mo({ ho: [H1, H2], lich: [] });
    m.go('Từ', '12:00'); m.go('Đến', '19:00'); m.bam('T3'); m.bam('T2');
    m.bam('Thêm ngày cụ thể'); m.go('Ngày cụ thể', N30.ngay); m.go('Từ (ngày cụ thể)', '08:00'); m.go('Đến (ngày cụ thể)', '22:00'); m.bam('Thêm ngày này');
    m.bam('Lưu lịch'); await m.goPin();
    return js(m.gui.map((x) => x.lich)) === js([[{ ...TUAN, thu: [1, 2] }, { ...N30, tu: '08:00', den: '22:00' }]]) || js(m.gui);
  });
  await ca('F15 đang sửa dở mà "Đổi ngay" → hộ đang bán đổi, phần sửa dở CÒN NGUYÊN; Lưu xong → hết "chưa lưu", màn hiện đúng lịch máy chủ giữ (ngày máy chủ đã dọn thì mất khỏi màn)', async () => {
    const m = await mo({ ho: [H1, H2], lich: [TUAN, N29] }, (l) => l.filter((x) => x.ngay !== N29.ngay));
    m.bam('CN'); m.bam('Đổi ngay sang Nắng 9'); await m.goPin();
    const giua = [m.tim('button', 'Đổi ngay sang Bốn Mùa').length === 1, m.tim('button', 'CN')[0].p['aria-pressed'] === false, m.xem().includes('Có thay đổi chưa lưu.')];
    m.bam('Lưu lịch'); await m.goPin();
    const sau = [!m.xem().includes('chưa lưu'), m.tim('button', 'CN')[0].p['aria-pressed'] === false, m.tim('button', `Bỏ ngày ${N29.ngay}`).length === 0];
    return [...giua, ...sau].every((x) => x === true) || js([giua, sau]);
  });
}

async function main() {
  // ═════════════════════════════════════════════════════════════════════════
  muc('[A] phép tính thuần — khung của NGÀY: ngày cụ thể thắng thứ; ranh "Từ" tính, "Đến" không tính; không theo múi giờ máy');
  const tinh = require(TINH);
  const ho = (lich, now, macDinh = 1) => tinh.hoTheoGio({ lich, macDinh }, now).ho;
  const bon = (lich, ngay, gio) => gio.map((g) => ho(lich, `${ngay}T${g}`));
  {
    const a1 = bon([T2_T6], '2026-12-28', ['11:59:59', '12:00:00', '18:59:59', '19:00:00']);
    const a1c = ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03'].map((d) => ho([T2_T6], `${d}T13:00:00`));
    k('A1 lịch T2–T6 12:00–19:00 hộ 2 — thứ Hai 11:59:59 / 12:00:00 / 18:59:59 / 19:00:00 → 1 2 2 1', js(a1) === '[1,2,2,1]', js(a1));
    k('A1b 13:00 từng ngày T2…CN → 2 2 2 2 2 1 1 (thứ Bảy, Chủ nhật không có trong thu → hộ mặc định)', js(a1c) === '[2,2,2,2,2,1,1]', js(a1c));
    const r = tinh.hoTheoGio({ lich: [T2_T6], macDinh: 1 }, '2026-12-28T13:00:00'), r2 = tinh.hoTheoGio({ lich: [T2_T6], macDinh: 1 }, '2027-01-02T13:00:00');
    k('A1c kết quả giữ dạng cũ: trong khung { ho, theo: lich, den }, ngoài { ho, theo: mac_dinh }', js(r) === js({ ho: 2, theo: 'lich', den: '2026-12-28T19:00:00' })
      && js(r2) === js({ ho: 1, theo: 'mac_dinh' }), js([r, r2]));
    const dau2 = [{ tu: '00:00', den: '12:00', ho: 2, thu: [1] }], cuoiCn = [{ tu: '12:00', den: '23:59', ho: 2, thu: [7] }];
    k('A2 Chủ nhật 23:59:59 → thứ Hai 00:00:00: khung thứ Hai 00:00–12:00 → 1 rồi 2; khung Chủ nhật 12:00–23:59 → 23:58:59 hộ 2, thứ Hai 00:00:00 và 13:00 hộ 1',
      ho(dau2, '2026-12-27T23:59:59') === 1 && ho(dau2, '2026-12-28T00:00:00') === 2 && ho(cuoiCn, '2026-12-27T23:58:59') === 2
      && ho(cuoiCn, '2026-12-28T00:00:00') === 1 && ho(cuoiCn, '2026-12-28T13:00:00') === 1);
    const a3 = [...bon(LICH_NGAY, '2026-12-30', ['07:59:59', '08:00:00', '19:30:00', '21:59:59', '22:00:00']), ...bon(LICH_NGAY, '2026-12-29', ['12:30:00', '14:00:00', '15:00:00'])];
    k('A3 ngày cụ thể THẮNG lịch theo thứ: T4 30/12 08:00–22:00 → 1 2 2 2 1; T3 29/12 14:00–15:00 → 12:30 hộ 1 (khung tuần không chạy), 14:00 hộ 2, 15:00 hộ 1',
      js(a3) === '[1,2,2,2,1,1,2,1]', js(a3));
    k('A3b ngày cụ thể rơi vào thứ KHÔNG có trong lịch tuần (T7 02/01 09:00–10:00) → 09:00 hộ 2, 10:00 hộ 1; T4 tuần sau (06/01) về lịch tuần 13:00 hộ 2, 09:00 hộ 1',
      ho(LICH_NGAY, '2027-01-02T09:00:00') === 2 && ho(LICH_NGAY, '2027-01-02T10:00:00') === 1 && ho(LICH_NGAY, '2027-01-06T13:00:00') === 2 && ho(LICH_NGAY, '2027-01-06T09:00:00') === 1);
    k('A4 ngày nghi (T5 31/12) → cả ngày hộ mặc định: 00:00, 13:00, 23:59 → 1; mặc định 2 thì ra 2', js(bon(LICH_NGAY, '2026-12-31', ['00:00:00', '13:00:00', '23:59:59'])) === '[1,1,1]'
      && ho([{ tu: '12:00', den: '19:00', ho: 1 }, { ngay: '2026-12-31', nghi: true }], '2026-12-31T13:00:00', 2) === 2);
    const han = (now) => tinh.hanDoiTay(LICH_NGAY, now);
    const a5 = { '2026-12-28T13:00:00': '2026-12-28T19:00:00', '2026-12-28T09:00:00': '2026-12-28T12:00:00', '2026-12-28T20:00:00': '2026-12-29T00:00:00' };
    const a5b = { '2027-01-03T09:00:00': '2027-01-04T00:00:00', '2026-12-30T09:00:00': '2026-12-30T22:00:00', '2026-12-30T07:00:00': '2026-12-30T08:00:00',
      '2026-12-30T22:30:00': '2026-12-31T00:00:00', '2026-12-31T09:00:00': '2027-01-01T00:00:00', '2026-12-29T12:30:00': '2026-12-29T14:00:00' };
    const lechHan = (bang) => Object.entries(bang).filter(([n, m]) => han(n) !== m).map(([n, m]) => `${n}: ${han(n)} ≠ ${m}`).join(' | ');
    k('A5 hạn đổi tay ngày thường: trong khung → hết khung; trước khung → đầu khung; sau khung → hết ngày', lechHan(a5) === '', lechHan(a5));
    k('A5b hạn đổi tay theo khung CỦA NGÀY ĐÓ: Chủ nhật không khung → hết ngày (không phải 12:00) · ngày cụ thể trong / trước / sau khung · ngày nghi → hết ngày', lechHan(a5b) === '', lechHan(a5b));
    const dt = { ho: 2, het_luc: '2026-12-28T00:00:00' };
    k('A5c đổi tay Chủ nhật hạn 00:00 thứ Hai: 23:59:59 → hộ 2 (đổi tay thắng), 00:00:00 → về lịch hộ 1; đổi tay thắng cả ngày nghi',
      tinh.hoTheoGio({ lich: LICH_NGAY, macDinh: 1, doiTay: dt }, '2026-12-27T23:59:59').ho === 2 && tinh.hoTheoGio({ lich: LICH_NGAY, macDinh: 1, doiTay: dt }, '2026-12-28T00:00:00').ho === 1
      && tinh.hoTheoGio({ lich: LICH_NGAY, macDinh: 1, doiTay: { ho: 2, het_luc: '2027-01-01T00:00:00' } }, '2026-12-31T13:00:00').ho === 2);
    let soPhut = 0;
    const lech = [];
    const lichCu = [[[{ tu: '12:00', den: '19:00', ho: 2 }], 1], [[{ tu: '06:00', den: '12:00', ho: 1 }, { tu: '12:00', den: '19:00', ho: 2 }], 1],
      [[{ tu: '06:00', den: '12:00', ho: 1 }, { tu: '12:00', den: '19:00', ho: 2 }], 2], [[], 2]];
    for (const [l, md] of lichCu) moiPhut((now) => {
      soPhut++;
      if (js(tinh.hoTheoGio({ lich: l, macDinh: md }, now)) !== js(hoCu({ lich: l, macDinh: md }, now)) || tinh.hanDoiTay(l, now) !== hanCu(l, now)) lech.push(now);
    });
    k('A6 lịch CŨ (không thu, không ngay) ra CÙNG kết quả với hàm cũ từng phút cả tuần — hộ đang bán + hạn đổi tay, 4 lịch (40.320 phút)', soPhut === 40320 && lech.length === 0, `${soPhut} phút, lệch ${lech.length}: ${lech[0]}`);
    const bang = ['UTC', 'Asia/Ho_Chi_Minh', 'America/Los_Angeles'].map((TZ) => {
      const r7 = spawnSync(process.execPath, [__filename, '--in-bang'], { env: { PATH: process.env.PATH, TZ }, encoding: 'utf8' });
      return (r7.stdout || r7.stderr || '').trim();
    });
    const phan = bang.map((b) => b.split(' lech='));
    k('A7 chạy với TZ=UTC, TZ=Asia/Ho_Chi_Minh, TZ=America/Los_Angeles (múi giờ tiến trình khác nhau thật) → bảng cả tuần như nhau, 13:00 T2…CN = 2 1 2 1 2 1 1',
      new Set(phan.map((p) => p[0])).size === 1 && js(phan.map((p) => p[1])) === js(['0', '-420', '480'])
      && ['12-28T13=2', '12-29T13=1', '12-30T13=2', '12-31T13=1', '01-01T13=2', '01-02T13=1', '01-03T13=1'].every((x) => bang[0].includes(x)), bang.map((b) => b.slice(-230)).join(' ‖ '));
  }

  // ── Máy chủ thật trên kho tạm ────────────────────────────────────────────
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  const XLSX = require(path.join(GOC, 'node_modules', 'xlsx'));
  const db = require(path.join(GOC, 'server', 'database.js'));
  const { getNow } = require(path.join(GOC, 'server', 'utils', 'helpers.js'));
  await db.initDatabase();
  await require('./gia_lap/monThu').dungMonThu(db);
  const R = (f) => path.join(GOC, 'server', 'routes', f);
  const app = express();
  app.use('/api/sepay/webhook', express.raw({ type: '*/*', limit: '100kb' }));
  app.use(express.json());
  app.use('/api/pos/orders', require(R('don-mo-rong.js')));
  app.use('/api/pos/orders', require(R('orders.js')));
  app.use('/api/pos/backup', require(R('backup.js')));
  const tt = require(R('thanh-toan.js'));
  app.use('/api/pos/thanh-toan', tt);
  app.use('/api/sepay/webhook', tt.webhookSepay);
  app.use('/api/pos/ho', require(path.join(GOC, 'server', 'ho', 'duong.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const tkChu = jwt.sign({ userId: chu.id }, KHOA_NV, { expiresIn: '60d' });
  const datCaiDat = (key, value) => db.run(`INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [key, String(value), getNow()]);
  for (const [a, b] of [['loyalty_enabled', 'false'], ['flash_enabled', 'false'], ['signup_enabled', '0'], ['thanh_toan_payos_bat_buoc', '0'],
    ['store_ten_ho_kd', 'Hộ kinh doanh Bốn Mùa']]) await datCaiDat(a, b);
  await db.run("INSERT INTO pos_ho_kd (id, ten_ho_kd, dang_dung, tao_luc) VALUES (2, 'Hộ kinh doanh Nắng 9', 1, ?)", [getNow()]);
  await db.run("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu_lh2', ?)", [bcrypt.hashSync(PIN, 4), getNow()]);
  const sp = await db.queryOne('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 1');
  await db.run('UPDATE pos_products SET price = 25000, ton_gan_nhat = NULL WHERE id = ?', [sp.id]);
  await db.run('UPDATE kho_lo SET han_dung = NULL').catch(() => {});   // đồng hồ thử chạy tới tuần sau: lô thử không được hết hạn giữa bài

  const goi = async (method, url, body, them = {}) => {
    const headers = { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), Authorization: 'Bearer ' + tkChu, ...them.headers };
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: them.tho ?? (body !== undefined ? js(body) : undefined) });
      const tho = await r.text();
      let j = {}; try { j = JSON.parse(tho); } catch { /* không phải JSON */ }
      return { status: r.status, j };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}${r.j.error ? ' · ' + r.j.error : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const mot = (sql, p = []) => db.queryOne(sql, p).catch((e) => ({ loi: e.message }));
  const dem = async (sql, p = []) => Number((await db.queryOne(sql, p).catch(() => null))?.n ?? -1);
  const lich = (l, them = {}) => coCong(() => goi('PUT', '/pos/ho/lich', { lich: l, mac_dinh: 1, pin: PIN, ...them }));
  const xem = () => goi('GET', '/pos/ho');
  const luuTho = async () => JSON.parse((await mot("SELECT value FROM pos_settings WHERE key = 'ho_lich'"))?.value || 'null');
  const hoDon = async (id) => (await mot('SELECT ho_id FROM pos_orders WHERE id = ?', [id]))?.ho_id;
  const ban = async () => {
    const r = await goi('POST', '/pos/orders', { items: [{ product_id: sp.id, sx_product_type: sp.sx_product_type, sx_product_id: sp.sx_product_id, quantity: 1 }],
      payment_method: 'cash', cash_amount: 25000, cash_received: 25000, change_amount: 0 });
    return la(r, 200) ? hoDon(r.j.order?.id) : moTa(r);
  };
  const banLuc = async (ds) => { const ra = []; for (const [d, g] of ds) { luc(d, g); ra.push(await ban()); } return ra; };
  const boDoiTay = () => db.run("DELETE FROM pos_settings WHERE key = 'ho_doi_tay'");
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.stack.slice(0, 300)); } finally { datGio(null); } };
  const TUAN = { tu: '12:00', den: '19:00', ho: 2 };

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B] cửa PUT /ho/lich — nhận thu / ngay / nghi, từ chối lịch sai bằng lời dễ hiểu, dọn ngày đã qua');
  await chay('B', async () => {
    luc(T7, '10:00:00');
    hoCoCong = false;
    const b10 = [await lich([{ ngay: T4, tu: '08:00', den: '22:00', ho: 2 }]), await lich([{ ...TUAN, thu: [1] }]), await lich([{ ngay: T5, nghi: true }])];
    hoCoCong = true;
    k('B10 DONVI-1b: ngày cụ thể / khung theo thứ của hộ 2 chưa cài cổng chuyển khoản → 400 HO_CHUA_CO_CONG; ngày nghỉ (hộ mặc định) vẫn lưu được', la(b10[0], 400, 'HO_CHUA_CO_CONG') && la(b10[1], 400, 'HO_CHUA_CO_CONG') && la(b10[2], 200), b10.map(moTa).join(' | '));
    const b1 = await lich([{ ngay: T5, nghi: true, tu: '08:00', den: '09:00', ho: 2 }, { ngay: T4, tu: '08:00', den: '22:00', ho: 2 }, { ...TUAN, thu: [5, 1, 3] }]);
    const mong = [{ ...TUAN, thu: [1, 3, 5] }, { ngay: T4, tu: '08:00', den: '22:00', ho: 2 }, { ngay: T5, nghi: true }];
    k('B1 lưu lịch tuần thu [5,1,3] + hai ngày cụ thể (gửi ngược thứ tự) → 200; đọc lại: thu xếp tăng, ngày xếp theo ngày, dòng nghi chỉ còn ngày', la(b1, 200)
      && js((await xem()).j.lich) === js(mong) && js(await luuTho()) === js(mong), `${moTa(b1)} ${js((await xem()).j.lich)}`);
    const saiCa = async (ds, code = 'LICH_HO_SAI') => {
      const ra = [];
      for (const l of ds) { const r = await lich(l); if (!la(r, 400, code) || !r.j.error) ra.push(`${js(l)} → ${moTa(r)}`); }
      return ra.join(' | ');
    };
    const b2 = await saiCa([[], [1, 1], [0], [8], ['1'], [1.5], 'T2', null].map((thu) => [{ ...TUAN, thu }]));
    k('B2 thu rỗng · trùng · 0 · 8 · chữ "1" · 1.5 · không phải mảng · null → 400 LICH_HO_SAI', b2 === '', b2);
    const N = { tu: '08:00', den: '09:00', ho: 2 };
    const b3 = await saiCa([[{ ...N, ngay: '2027-02-30' }], [{ ...N, ngay: '30/12/2027' }], [{ ...N, ngay: '2027-1-5' }], [{ ...N, ngay: 20271230 }], [{ ...N, ngay: null }], [{ ...N, ngay: '' }],
      [{ ...N, ngay: '2027-13-01' }], [{ ngay: '2027-02-30', nghi: true }], [{ ngay: '2026-02-30', nghi: true }]]);
    k('B3 ngay không có thật (30/02) · sai dạng · số · null · rỗng · tháng 13 · dòng nghi có ngày sai · ngày không có thật nằm ở QUÁ KHỨ (không được lặng lẽ bỏ) → 400 LICH_HO_SAI', b3 === '', b3);
    const b3b = await saiCa([[{ ...N, ngay: T4 }, { ngay: T4, tu: '10:00', den: '11:00', ho: 2 }], [{ ...N, ngay: T4 }, { ngay: T4, nghi: true }], [{ ...N, ngay: T4, thu: [1] }], [{ ...N, nghi: true }],
      [{ ngay: T4, nghi: 1 }], [{ ...N, ngay: T4, nghi: 'có' }]]);
    k('B3b một ngày hai dòng (hai khung · khung + nghi) · vừa thu vừa ngay · nghi không ngay · nghi không phải true / false → 400 LICH_HO_SAI', b3b === '', b3b);
    const trung = await lich([{ ...N, ngay: NHUAN }, { ngay: NHUAN, nghi: true }]);
    k('B3c lời báo ngày trùng nêu đúng ngày kiểu Việt Nam (29/02 của năm nhuận kế tiếp)', la(trung, 400, 'LICH_HO_SAI') && trung.j.error.includes(`29/02/${NHUAN.slice(0, 4)}`), moTa(trung));
    k('B3d sau mọi lần bị từ chối, lịch đã lưu KHÔNG đổi', js(await luuTho()) === js(mong), js(await luuTho()));

    const dung = async (l) => { const r = await lich(l); return la(r, 200) ? '' : `${js(l)} → ${moTa(r)}`; };
    const b4 = [await dung([{ ...TUAN, thu: [1, 2, 3, 4, 5] }, { tu: '08:00', den: '14:00', ho: 2, thu: [6] }]), await dung([{ tu: '06:00', den: '12:00', ho: 1 }, { ...TUAN, thu: [1] }]),
      await dung([{ ...TUAN }, { ngay: T4, tu: '18:00', den: '22:00', ho: 2 }]), await dung([{ ngay: T4, tu: '18:00', den: '22:00', ho: 2 }]), await dung([{ ngay: NHUAN, ...N }]),
      await dung([{ ...TUAN, thu: [1, 2, 3, 4, 5, 6, 7] }]), await dung([{ ngay: T4, ...N, nghi: false }]), await dung([])].filter(Boolean);
    k('B4 (K5 — không chặn oan) khung chồng giờ nhưng KHÁC ngày · khung mọi ngày + khung một thứ nối liền · ngày cụ thể chồng giờ lịch tuần · chỉ ngày cụ thể · 29/02 năm nhuận · đủ bảy thứ · nghi: false · lịch rỗng → 200',
      b4.length === 0, b4.join(' | '));
    const h1 = await lich([{ ...TUAN, thu: [1, 2, 3, 4, 5] }, { tu: '20:00', den: '22:00', ho: 2, thu: [5, 6] }]);
    const h2 = await lich([{ tu: '06:00', den: '12:00', ho: 1 }, { tu: '13:00', den: '19:00', ho: 2, thu: [3] }]);
    const h3 = await lich([{ ...TUAN, thu: [1, 7] }, { tu: '18:00', den: '20:00', ho: 1, thu: [7] }]);
    k('B4b hở / chồng xét TRONG từng ngày: T6 hở 19:00→20:00 → LICH_HO_HO nêu "T6"; khung mọi ngày + T4 hở → LICH_HO_HO nêu "T4"; Chủ nhật chồng → LICH_HO_CHONG nêu "CN"',
      la(h1, 400, 'LICH_HO_HO') && /T6/.test(h1.j.error) && la(h2, 400, 'LICH_HO_HO') && /T4/.test(h2.j.error) && la(h3, 400, 'LICH_HO_CHONG') && /CN/.test(h3.j.error), [h1, h2, h3].map(moTa).join(' | '));
    const cu = await lich([{ tu: '06:00', den: '12:00', ho: 1 }, { tu: '12:01', den: '19:00', ho: 2 }]);
    k('B4c lịch cũ hở 1 phút: mã và lời báo y như trước (không chen tên thứ)', la(cu, 400, 'LICH_HO_HO') && cu.j.error === 'Khung 2 bắt đầu 12:01 nhưng khung 1 kết thúc 12:00 — các khung phải nối liền: giờ "Đến" của khung trước'
      + ' = giờ "Từ" của khung sau (vd 06:00–12:00 rồi 12:00–19:00; đúng 12:01 là của khung sau)', moTa(cu));
    const b5 = await lich([{ ngay: T4, tu: '22:00', den: '08:00', ho: 2 }]);
    const b5b = await lich([{ ngay: T4, tu: '08:00', den: '22:00', ho: 9 }]);
    const b5c = await lich([{ ngay: T4, tu: '8:00', den: '22:00', ho: 2 }]);
    k('B5 ngày cụ thể: giờ Đến trước giờ Từ → LICH_HO_QUA_DEM · hộ không có → HO_KHONG_DUNG · giờ sai dạng → LICH_HO_SAI', la(b5, 400, 'LICH_HO_QUA_DEM') && la(b5b, 400, 'HO_KHONG_DUNG') && la(b5c, 400, 'LICH_HO_SAI'),
      [b5, b5b, b5c].map(moTa).join(' | '));

    const ngay = (n, tu = 1) => Array.from({ length: n }, (_, i) => ({ ngay: cong(T7, tu + i), ...N }));
    const phut = (i) => `00:${String(i).padStart(2, '0')}`;
    const khung = (n) => Array.from({ length: n }, (_, i) => ({ tu: phut(i), den: phut(i + 1), ho: i % 2 ? 2 : 1 }));
    const b6 = [await lich(ngay(60)), await lich(ngay(61)), await lich([...khung(24), ...ngay(60)]), await lich(khung(25))];
    k('B6 60 ngày cụ thể → 200 · 61 → 400 LICH_HO_SAI nêu 60 · 24 khung tuần + 60 ngày → 200 · 25 khung tuần → 400 LICH_HO_SAI',
      la(b6[0], 200) && la(b6[1], 400, 'LICH_HO_SAI') && /60/.test(b6[1].j.error) && la(b6[2], 200) && la(b6[3], 400, 'LICH_HO_SAI'), b6.map(moTa).join(' | '));

    luc(T3, '23:59:59');
    const b7 = await lich([{ ...TUAN, thu: [1] }, { ngay: T3, ...N }, { ngay: T4, nghi: true }]);
    const b7a = (await xem()).j.lich;
    luc(T4, '00:00:00');
    const b7b = (await xem()).j.lich;
    const b7t = await luuTho();
    k('B7 ngày hôm nay lúc 23:59:59 còn hiện; qua 00:00:00 tự ẩn khỏi màn (GET), chưa lưu thì dữ liệu còn đó', la(b7, 200) && b7a?.length === 3 && js(b7b) === js([{ ...TUAN, thu: [1] }, { ngay: T4, nghi: true }])
      && b7t?.length === 3, `${moTa(b7)} ${js(b7a)} → ${js(b7b)}`);
    const b7c = await lich([{ ...TUAN, thu: [1] }, { ngay: T3, tu: '09:00', den: '08:00', ho: 9 }, { ngay: T4, nghi: true }]);
    k('B7b màn mở từ hôm qua gửi lại cả ngày đã qua (kể cả hộ nay không còn) → 200, dòng đã qua bị dọn khỏi dữ liệu', la(b7c, 200) && js(await luuTho()) === js([{ ...TUAN, thu: [1] }, { ngay: T4, nghi: true }]),
      `${moTa(b7c)} ${js(await luuTho())}`);
    const b7d = await lich([...ngay(3, -3), ...Array.from({ length: 60 }, (_, i) => ({ ngay: cong(T4, i), ...N }))]);
    k('B7c ngày đã qua không tính vào trần 60: 3 ngày đã qua + 60 ngày từ hôm nay → 200, lưu đúng 60', la(b7d, 200) && (await luuTho())?.length === 60, `${moTa(b7d)} ${(await luuTho())?.length}`);

    await lich([{ ngay: T4, ...N }]);
    const tat = () => goi('PUT', '/pos/ho/2', { dang_dung: false, pin: PIN });
    const b8 = await tat();
    luc(T5, '00:00:00');
    const b8b = await tat();
    const b8c = await goi('PUT', '/pos/ho/2', { dang_dung: true, pin: PIN });
    k('B8 tắt hộ 2 khi còn ngày cụ thể hôm nay → 400 HO_DANG_DUNG; ngày đó đã qua → tắt được 200 (màn không còn thấy dòng đó để bỏ)', la(b8, 400, 'HO_DANG_DUNG') && la(b8b, 200) && la(b8c, 200), [b8, b8b, b8c].map(moTa).join(' | '));
    const pin = [await lich([{ ...TUAN, thu: [1] }], { pin: undefined }), await lich([{ ...TUAN, thu: [9] }], { pin: '0000' })];
    k('B9 luật PIN giữ nguyên: lịch theo thứ không PIN → 403 CAN_PIN_CHU_QUAN; lịch sai + PIN sai → báo lịch sai trước (không ăn lượt PIN)', la(pin[0], 403, 'CAN_PIN_CHU_QUAN') && la(pin[1], 400, 'LICH_HO_SAI')
      && Number((await mot('SELECT sai FROM pos_pin_chu_quan WHERE id = 1'))?.sai) === 0, pin.map(moTa).join(' | '));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C] tiền thật vào đúng hộ — đơn, đổi tay, phiên QR, hai người cùng lưu');
  await chay('C', async () => {
    luc(T7, '10:00:00');
    const r = await lich([{ ...TUAN, thu: [1, 2, 3, 4, 5] }, { ngay: T4, tu: '08:00', den: '22:00', ho: 2 }, { ngay: T5, nghi: true }]);
    const c1 = await banLuc([[T7, '13:00:00'], [CN, '13:00:00'], [T2, '11:59:59'], [T2, '12:00:00'], [T2, '18:59:59'], [T2, '19:00:00']]);
    k('C1 đơn tiền mặt: T7 13:00 · CN 13:00 · T2 11:59:59 / 12:00:00 / 18:59:59 / 19:00:00 → 1 1 1 2 2 1', la(r, 200) && js(c1) === '[1,1,1,2,2,1]', `${moTa(r)} ${js(c1)}`);
    const c3 = await banLuc([[T4, '07:59:59'], [T4, '08:00:00'], [T4, '21:59:59'], [T4, '22:00:00'], [T5, '13:00:00']]);
    k('C3 đơn ngày cụ thể: T4 07:59:59 / 08:00:00 / 21:59:59 / 22:00:00 → 1 2 2 1; ngày nghi T5 13:00 → 1', js(c3) === '[1,2,2,1,1]', js(c3));

    const doi = async (d, g, h) => { luc(d, g); return goi('POST', '/pos/ho/doi-tay', { ho: h, pin: PIN }); };
    const p = await doi(CN, '09:00:00', 2);
    const sau = await banLuc([[CN, '12:30:00'], [CN, '23:59:59'], [T2, '00:00:00']]);
    k('C4 đổi tay Chủ nhật 09:00 (ngoài thứ của lịch) → hạn 00:00 thứ Hai; đơn CN 12:30 và 23:59:59 hộ 2; T2 00:00:00 về hộ 1', p.j.doi_tay?.het_luc === `${T2}T00:00:00` && js(sau) === '[2,2,1]', `${js(p.j)} ${js(sau)}`);
    const q = await doi(T4, '09:00:00', 1);
    const sauQ = await banLuc([[T4, '21:59:59']]);
    const q2 = await doi(T4, '07:00:00', 2);
    const q3 = await doi(T5, '09:00:00', 2);
    const sauQ3 = await banLuc([[T5, '13:00:00']]);
    await boDoiTay();
    k('C4b đổi tay ở ngày cụ thể: trong khung 09:00 → hạn 22:00, 21:59:59 vẫn hộ đổi tay; trước khung 07:00 → hạn 08:00; ngày nghi → hạn hết ngày, 13:00 hộ 2', q.j.doi_tay?.het_luc === `${T4}T22:00:00` && js(sauQ) === '[1]'
      && q2.j.doi_tay?.het_luc === `${T4}T08:00:00` && q3.j.doi_tay?.het_luc === `${cong(T5, 1)}T00:00:00` && js(sauQ3) === '[2]', js([q.j.doi_tay, sauQ, q2.j.doi_tay, q3.j.doi_tay, sauQ3]));

    const taoPhien = (cach) => goi('POST', '/pos/thanh-toan/phien', { don: { items: [{ product_id: sp.id, sx_product_type: sp.sx_product_type, sx_product_id: sp.sx_product_id, quantity: 1 }] }, cach });
    const donPhien = async (id) => (await mot('SELECT o.ho_id FROM pos_phien_thanh_toan p JOIN pos_orders o ON o.id = p.order_id WHERE p.id = ?', [id]))?.ho_id;
    luc(T2, '11:59:59');
    const pq = (await taoPhien('payos')).j.phien || {};
    luc(T2, '12:00:01');
    const b = js({ id: 910001, gateway: 'Vietcombank', transactionDate: getNow().replace('T', ' '), accountNumber: SP.soTk, subAccount: '', code: null, content: `${pq.noi_dung || ''} chuyen tien`,
      transferType: 'in', description: 'chuyen tien', transferAmount: pq.con_lai, accumulated: 0, referenceCode: 'FT910001' });
    const ts = String(Math.floor(Date.now() / 1000));
    const w = await goi('POST', '/sepay/webhook', undefined, { tho: b, headers: { 'Content-Type': 'application/json', 'X-SePay-Timestamp': ts,
      'X-SePay-Signature': 'sha256=' + crypto.createHmac('sha256', SP.khoa).update(`${ts}.${b}`).digest('hex') } });
    const luc12 = await ban();
    luc(T2, '18:59:59');
    const pk = (await taoPhien('ck_tay')).j.phien || {};
    luc(T2, '19:00:01');
    const x = await goi('POST', `/pos/thanh-toan/phien/${pk.id}/xac-nhan-tay`, { ly_do: 'khách chuyển khoản QR tĩnh' });
    const luc19 = await ban();
    k('C5 QR tạo T2 11:59:59 (hộ 1), tiền về 12:00:01 → đơn hộ 1 trong khi đơn mới lúc đó hộ 2; phiên tạo 18:59:59 (hộ 2) chốt 19:00:01 → đơn hộ 2, đơn mới hộ 1', w.status === 200 && la(x, 200)
      && js([await donPhien(pq.id), luc12, await donPhien(pk.id), luc19]) === '[1,2,2,1]', `${moTa(w)} ${moTa(x)} ${js([await donPhien(pq.id), luc12, await donPhien(pk.id), luc19])}`);
    luc(T2, '13:00:00');
    const pt = (await taoPhien('tien_mat')).j.phien || {};
    const doiLich = await lich([{ ngay: T2, nghi: true }]);
    const chot = await goi('POST', `/pos/thanh-toan/phien/${pt.id}/chot`, { cash_received: 25000 });
    k('C5b phiên tạo 13:00 (hộ 2), chủ quán đặt hôm đó thành ngày nghi rồi mới chốt → đơn giữ hộ 2 của phiên, đơn mới về hộ 1', la(doiLich, 200) && la(chot, 200) && (await donPhien(pt.id)) === 2 && (await ban()) === 1,
      `${moTa(doiLich)} ${moTa(chot)} ${await donPhien(pt.id)}`);
    const la1 = [{ ...TUAN, thu: [1] }, { ngay: T4, nghi: true }], la2 = [{ tu: '08:00', den: '10:00', ho: 2, thu: [2] }];
    const nk0 = await dem("SELECT COUNT(*) AS n FROM pos_nhat_ky_cai_dat WHERE khoa = 'ho_lich'");
    const [m, n] = await Promise.all([lich(la1), lich(la2)]);
    const cuoi = js(await luuTho());
    k('C6 hai người cùng bấm Lưu hai lịch khác nhau → cả hai 200, nhật ký đủ hai dòng, dữ liệu là TRỌN một trong hai (không trộn)', la(m, 200) && la(n, 200) && [js(la1), js(la2)].includes(cuoi)
      && (await dem("SELECT COUNT(*) AS n FROM pos_nhat_ky_cai_dat WHERE khoa = 'ho_lich'")) === nk0 + 2, `${moTa(m)} ${moTa(n)} ${cuoi}`);
    luc(T7, '10:00:00');
    await lich([{ tu: '00:00', den: '12:00', ho: 2, thu: [1] }]);
    const c2 = await banLuc([[CN, '09:00:00'], [CN, '23:59:59'], [T2, '00:00:00']]);
    k('C2 đơn Chủ nhật 09:00 (đúng giờ của khung nhưng khác thứ) và 23:59:59 → hộ 1; thứ Hai 00:00:00 → hộ 2 (khung thứ Hai 00:00–12:00)', js(c2) === '[1,1,2]', js(c2));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[D] dữ liệu cũ, sao lưu / khôi phục, nhật ký');
  await chay('D', async () => {
    luc(T7, '10:00:00');
    await datCaiDat('ho_lich', js([TUAN]));   // đúng chuỗi bản cũ lưu / tệp sao lưu cũ mang về
    const cu = await banLuc([[T7, '12:00:00'], [CN, '18:59:59'], [CN, '19:00:00']]);
    k('D1 lịch dạng cũ đang nằm trong dữ liệu (không thu) → chạy mọi ngày: T7 12:00 hộ 2, CN 18:59:59 hộ 2, CN 19:00 hộ 1; GET trả nguyên dạng cũ', js(cu) === '[2,2,1]' && js((await xem()).j.lich) === js([TUAN]), js(cu));
    luc(T7, '10:00:00');
    const moi = [{ ...TUAN, thu: [1, 2] }, { ngay: T4, nghi: true }];
    await lich(moi);
    const nk = await mot("SELECT moi, man, cua FROM pos_nhat_ky_cai_dat WHERE khoa = 'ho_lich' ORDER BY id DESC LIMIT 1");
    k('D2 nhật ký Cài đặt: một dòng ho_lich, cửa ho_kd, giá trị mới là đúng lịch vừa lưu', nk?.cua === 'ho_kd' && js(JSON.parse(nk.moi).map((x) => x.thu ?? x.ngay)) === js([[1, 2], T4]), js(nk));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([{ key: 'ho_lich', value: js([TUAN]), updated_at: getNow() }, { key: 'store_slogan', value: 'thử LH2', updated_at: getNow() }]), 'Cài đặt');
    const f = new FormData();
    f.append('file', new Blob([XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })]), 'sl.xlsx');
    const kp = await goi('POST', '/pos/backup/restore', undefined, { tho: f });
    k('D3 khôi phục tệp cũ vào máy đang bán → khoá khác theo tệp, lịch theo thứ / ngày đang dùng GIỮ NGUYÊN', kp.status === 200 && (await mot("SELECT value FROM pos_settings WHERE key = 'store_slogan'"))?.value === 'thử LH2'
      && js(await luuTho()) === js(moi), `${moTa(kp)} ${js(await luuTho())}`);
  });
  datGio(null);
  sv.close();

  // ═════════════════════════════════════════════════════════════════════════
  muc('[E] màn quầy — phép thuần client/src/utils/lichHo.js');
  let L = {}, ve = null;
  try {
    const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
    const u = path.join(GOC, 'client', 'src', 'utils', 'lichHo.js'), m = path.join(GOC, 'client', 'src', 'pages', 'CaiDat', 'LichHo.jsx');
    const kq = esbuild.buildSync({
      stdin: { contents: `export * as L from ${js(u)}; import M from ${js(m)}; import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react'; export const ve = (p) => renderToStaticMarkup(createElement(M, p));`,
        resolveDir: path.join(GOC, 'client'), loader: 'js' },
      bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', logLevel: 'silent', define: { 'import.meta.env': '{}' },
    });
    const mod = { exports: {} };
    new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mod, mod.exports, require);
    L = mod.exports.L; ve = mod.exports.ve;
  } catch (e) { k('E0 dựng được lichHo.js + LichHo.jsx', false, String(e.message).split('\n')[0].slice(0, 200)); }
  const thu = (fn) => { try { return fn(); } catch (e) { return `ném: ${e.message}`; } };
  const H1 = { id: 1, ten_ho_kd: 'Hộ kinh doanh Bốn Mùa', dang_dung: true, co_cong: true }, H2 = { id: 2, ten_ho_kd: 'HỘ KINH DOANH Nắng 9', dang_dung: true, co_cong: true }, H3 = { id: 3, ten_ho_kd: 'Ba', dang_dung: true, co_cong: true };
  const D = (l, them = {}) => ({ ho: [H1, H2], lich: l, mac_dinh: 1, ...them });
  {
    const g = thu(() => [[1, 2, 3, 4, 5, 6, 7], [1, 2, 3, 4, 5], [6, 7], [1, 3, 5, 6, 7], [7]].map(L.gomThu));
    k('E1 đọc thứ: đủ bảy → "Mọi ngày" · T2–T6 → "T2 đến T6" · "T6…" hai ngày liền → "T7, CN" · rời → "T2, T4, T6 đến CN" · "CN"', js(g) === js(['Mọi ngày', 'T2 đến T6', 'T7, CN', 'T2, T4, T6 đến CN', 'CN']), js(g));
    const gon = (d) => thu(() => { const x = L.docLichGon(d); return x && [x.ho1.id, x.ho2.id, x.tu, x.den, x.thu.join(''), x.ngay.length].join(' '); });
    const e2 = [gon(D([TUAN])), gon(D([{ ...TUAN, thu: [2, 4] }, { ngay: T4, nghi: true }])), gon(D([])), gon(D([{ ngay: T4, tu: '08:00', den: '09:00', ho: 2 }])), gon(D([TUAN], { ho: [H1, H2, { ...H3, dang_dung: false }] })), gon(D([{ ...TUAN, ho: 3 }], { ho: [H1, { ...H2, dang_dung: false }, H3] }))];
    k('E2 vào màn gọn: lịch cũ một khung → đủ bảy thứ · khung theo thứ + ngày · chưa có lịch · chỉ có ngày · có hộ thứ ba ĐANG TẮT · hộ thứ hai mang số 3 (hộ 2 đã tắt)', js(e2) === js(['1 2 12:00 19:00 1234567 0', '1 2 12:00 19:00 24 1', '1 2    0', '1 2    1', '1 2 12:00 19:00 1234567 0', '1 3 12:00 19:00 1234567 0']), js(e2));
    const giu = [D([TUAN], { ho: [H1, H2, H3] }), D([TUAN], { ho: [H1] }), D([{ tu: '06:00', den: '12:00', ho: 1 }, TUAN]), D([TUAN], { mac_dinh: 2 }), D([{ ...TUAN, ho: 1 }]), D([TUAN, { ngay: T4, tu: '08:00', den: '09:00', ho: 1 }]),
      D([TUAN], { ho: [H1, { ...H2, dang_dung: false }] })].map(gon);
    k('E2b giữ màn đang có: ba hộ · một hộ · hai khung · mặc định hộ 2 · khung của hộ 1 · ngày cụ thể ghi giờ hộ 1 · hộ 2 đang tắt → null', giu.every((x) => x === null), js(giu));
    const vong = [[TUAN], [{ ...TUAN, thu: [2, 4] }, { ngay: T4, tu: '08:00', den: '09:00', ho: 2 }, { ngay: T5, nghi: true }], [], [{ ngay: T5, nghi: true }]].map((l) => thu(() => js(L.ghiLichGon(L.docLichGon(D(l)))) === js(l)));
    k('E3 mở rồi lưu lại không đổi gì → gửi ĐÚNG lịch cũ từng chữ (lịch cũ không tự mọc thu, không sinh nhật ký thừa)', vong.every((x) => x === true), js(vong));
    const bo7 = thu(() => js(L.ghiLichGon({ ...L.docLichGon(D([TUAN, { ngay: T4, nghi: true }])), thu: [] })));
    k('E3b bỏ chọn cả bảy thứ → gửi lịch KHÔNG có khung tuần (máy chủ từ chối thu rỗng), ngày cụ thể vẫn còn', bo7 === js([{ ngay: T4, nghi: true }]), bo7);
    const nk = [{ tu: '06:00', den: '12:00', ho: 1, thu: [1, 2] }, { ...TUAN, thu: [1, 2] }, { ngay: T4, tu: '08:00', den: '09:00', ho: 3 }, { ngay: T5, nghi: true }];
    const e7 = thu(() => [L.themKhungTuan(nk, 1), L.themKhungTuan([], 1), L.suaKhungTuan(nk, 0, 'den', '11:00'), L.suaKhungTuan(nk, 1, 'den', '20:00')]);
    k('E7 màn nhiều khung giữ lịch đã cài: thêm khung nối 19:00 cùng các thứ, đứng trước ngày cụ thể · lịch rỗng → 06:00 · đổi "Đến" khung 1 kéo "Từ" khung 2, đổi khung tuần cuối KHÔNG chạm ngày cụ thể',
      js(e7) === js([[nk[0], nk[1], { tu: '19:00', den: '', ho: 1, thu: [1, 2] }, nk[2], nk[3]], [{ tu: '06:00', den: '', ho: 1 }],
        [{ ...nk[0], den: '11:00' }, { ...nk[1], tu: '11:00' }, nk[2], nk[3]], [nk[0], { ...nk[1], den: '20:00' }, nk[2], nk[3]]]), js(e7));
    const ten = (id) => (id === 2 ? 'Nắng 9' : 'Bốn Mùa');
    const cau = thu(() => [{ ngay: '2026-12-30', tu: '08:00', den: '22:00', ho: 2 }, { ngay: '2027-01-03', nghi: true }, { ngay: '2026-12-28', nghi: true }].map((x) => L.cauNgay(x, ten)));
    k('E4 câu một ngày: "T4 30/12: 08:00–22:00 bán bằng Nắng 9" · "CN 03/01: cả ngày bán bằng Bốn Mùa" · "T2 28/12: …"', js(cau) === js(['T4 30/12: 08:00–22:00 bán bằng Nắng 9', 'CN 03/01: cả ngày bán bằng Bốn Mùa', 'T2 28/12: cả ngày bán bằng Bốn Mùa']), js(cau));
    const co = [{ ngay: T4, nghi: true }], N = { tu: '08:00', den: '09:00', ho: 2 };
    const loi = thu(() => [{ ngay: '', ...N }, { ngay: CN, ...N }, { ngay: T4, ...N }, { ngay: T5, ...N, den: '08:00' }, { ngay: T5, ...N, tu: '' }].map((x) => L.loiNgay(x, co, T2)));
    const on = thu(() => [L.loiNgay({ ngay: T5, ...N }, co, T2), L.loiNgay({ ngay: T2, nghi: true }, co, T2)]);
    k('E5 thêm ngày: chưa chọn ngày · ngày đã qua · ngày đã có dòng · Đến không sau Từ · thiếu giờ → có lời báo; ngày mới / hôm nay nghi → không lỗi', Array.isArray(loi) && loi.every((x) => typeof x === 'string' && x.length > 5) && new Set(loi).size === 4
      && js(on) === js(['', '']), js([loi, on]));
    const g6 = thu(() => [['12:00', '19:00', [1]], ['19:00', '12:00', [1]], ['12:00', '12:00', []], ['', '', []], ['', '', [1]]].map(([tu, den, t]) => !!L.loiLich({ tu, den, thu: t })));
    k('E6 nút Lưu: giờ đúng → được · Đến ≤ Từ → khoá · chưa chọn thứ và để trống giờ → được (chỉ dùng ngày cụ thể) · chọn thứ mà trống giờ → khoá', js(g6) === '[false,true,true,false,true]', js(g6));
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[F] màn quầy — vẽ thật LichHo.jsx, nối vào HoKinhDoanh.jsx');
  {
    const chu = (h) => String(h).replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
    const vong = (l, dangBan, them = {}) => thu(() => ve({ gon: L.docLichGon(D(l)), dangBan, duocSua: true, luu: () => {}, doiNgay: () => {}, ...them }));
    const h = vong([{ ...TUAN, thu: [1, 2, 3, 4, 5] }, { ngay: '2099-12-30', tu: '08:00', den: '22:00', ho: 2 }, { ngay: '2099-12-31', nghi: true }], { ho: 2, theo: 'lich', den: `${T2}T19:00:00` });
    const c = chu(h);
    k('F1 theo lịch: "Đang bán bằng" + tên đầy đủ hộ 2, "Theo lịch, tới 19:00 tự về Bốn Mùa", nút "Đổi ngay sang Bốn Mùa", tiêu đề "Lịch bán bằng Nắng 9"', ['Đang bán bằng HỘ KINH DOANH Nắng 9', 'Theo lịch, tới 19:00 tự về Bốn Mùa',
      'Đổi ngay sang Bốn Mùa', 'Lịch bán bằng Nắng 9'].every((x) => c.includes(x)), c.slice(0, 260));
    k('F2 câu đọc lại "T2 đến T6, từ 12:00 đến 19:00 bán bằng Nắng 9. Giờ còn lại bán bằng Bốn Mùa."', c.replace(/ ([,.])/g, '$1').includes('T2 đến T6, từ 12:00 đến 19:00 bán bằng Nắng 9. Giờ còn lại bán bằng Bốn Mùa.'), c.slice(200, 620));
    const nut = [...String(h).matchAll(/<button[^>]*aria-pressed="(true|false)"[^>]*>(T\d|CN)<\/button>/g)].map((x) => x[2] + (x[1] === 'true' ? '+' : '-')).join(' ');
    k('F3 đúng bảy nút thứ T2…CN, bấm sẵn T2–T6', nut === 'T2+ T3+ T4+ T5+ T6+ T7- CN-', nut);
    k('F4 danh sách ngày: hai câu + hai nút Bỏ, nút "Thêm ngày cụ thể", MỘT nút Lưu lịch', c.includes('30/12: 08:00–22:00 bán bằng Nắng 9') && c.includes('31/12: cả ngày bán bằng Bốn Mùa') && (String(h).match(/aria-label="Bỏ ngày /g) || []).length === 2
      && c.includes('Thêm ngày cụ thể') && (c.match(/Lưu lịch/g) || []).length === 1, c.slice(400));
    const t0 = chu(vong([], { ho: 1, theo: 'mac_dinh' }));
    k('F5 chưa có lịch: "Ngoài giờ của Nắng 9", "Chưa chọn ngày nào: lúc nào cũng bán bằng Bốn Mùa.", nút đổi sang Nắng 9', ['Ngoài giờ của Nắng 9', 'Đổi ngay sang Nắng 9'].every((x) => t0.includes(x)) && t0.replace(/ ([,.])/g, '$1').includes('Chưa chọn ngày nào: lúc nào cũng bán bằng Bốn Mùa.'), t0.slice(0, 400));
    const tn = [[{ ngay: '2099-12-30', tu: '08:00', den: '22:00', ho: 2 }], [{ ngay: '2099-12-30', nghi: true }]].map((l) => chu(vong(l, { ho: 1, theo: 'mac_dinh' })).replace(/ ([,.])/g, '$1'));
    k('F5b chưa chọn thứ nào mà có ngày cụ thể của hộ 2 → câu đọc lại nói đúng "chỉ bán bằng Nắng 9 vào ngày cụ thể ghi dưới đây", không nói "lúc nào cũng"; chỉ có ngày nghỉ → vẫn "lúc nào cũng bán bằng Bốn Mùa"',
      tn[0].includes('Chưa chọn thứ nào: chỉ bán bằng Nắng 9 vào ngày cụ thể ghi dưới đây. Giờ còn lại bán bằng Bốn Mùa.') && !tn[0].includes('lúc nào cũng') && tn[1].includes('lúc nào cũng bán bằng Bốn Mùa.'), tn[0].slice(200, 460));
    const t1 = chu(vong([TUAN], { ho: 1, theo: 'doi_tay', den: `${T2}T19:00:00` })), t2 = chu(vong([TUAN], { ho: 2, theo: 'doi_tay', den: `${T3}T00:00:00` }));
    k('F6 đổi tay: nói rõ lúc tự về lịch — "tới 19:00 tự về lịch" / hạn 00:00 → "hết ngày tự về lịch"', t1.includes('Bạn vừa đổi tay, tới 19:00 tự về lịch') && t2.includes('Bạn vừa đổi tay, hết ngày tự về lịch'), `${t1.slice(0, 130)} ‖ ${t2.slice(0, 130)}`);
    const xem2 = vong([{ ...TUAN, thu: [1] }, { ngay: '2099-12-30', nghi: true }], { ho: 1, theo: 'mac_dinh' }, { duocSua: false });
    k('F7 quản lý không được trao quyền: không nút Lưu / Thêm ngày / Bỏ, ô giờ và nút thứ bị khoá; nút Đổi ngay vẫn có (luật hôm nay)', !/Lưu lịch|Thêm ngày cụ thể|Bỏ ngày/.test(xem2) && (String(xem2).match(/<input[^>]*disabled/g) || []).length === 2
      && (String(xem2).match(/<button[^>]*disabled[^>]*aria-pressed|<button[^>]*aria-pressed[^>]*disabled/g) || []).length === 7 && xem2.includes('Đổi ngay sang'), chu(xem2).slice(0, 200));
    const doc = (...p) => { try { return fs.readFileSync(path.join(GOC, ...p), 'utf8'); } catch { return ''; } };
    const hk = doc('client', 'src', 'pages', 'CaiDat', 'HoKinhDoanh.jsx'), lh = doc('client', 'src', 'pages', 'CaiDat', 'LichHo.jsx') + doc('client', 'src', 'utils', 'lichHo.js');
    k('F8 HoKinhDoanh.jsx chọn màn bằng docLichGon, vẽ <LichHo khi có, KHÔNG thì giữ màn đang có (Thêm giờ chuyển, Hộ mặc định, Đổi hộ ngay còn đó)', /docLichGon\(d\)/.test(hk) && /<LichHo\b/.test(hk) && ['Thêm giờ chuyển', 'Hộ mặc định (ngoài các giờ trên)', 'Đổi hộ ngay'].every((x) => hk.includes(x)));
    k('F9 tên hộ không viết cứng trong màn mới, không fetch trần / localStorage', lh.length > 500 && !/sami|tứ quý/i.test(lh.replace(/\/\/.*|\/\*[\s\S]*?\*\//g, '')) && !/\bfetch\(|localStorage/.test(lh));
    await bamThu(k, TUAN, { H1, H2, H3 });
    k("G1 kiem_tra_truoc_khi_giao.js chạy bài này", /^chayBaiThat\('cong_cu\/thu_LICHHO2\.js'/m.test(doc('kiem_tra_truoc_khi_giao.js')));
  }

  console.log(`\n${C.dam}LICH-HO-2: ${dat} đạt · ${hong} hỏng${C.het}`);
  fs.rmSync(THU_MUC, { recursive: true, force: true });
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); datGio(null); console.error('Bài thử sập:', e); console.log(`LICH-HO-2: ${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
