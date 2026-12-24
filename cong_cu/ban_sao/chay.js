#!/usr/bin/env node
/**
 * BAN-SAO-1 · BẢN SAO TOÀN HỆ — một lệnh dựng nguyên hệ trên máy tạm, cho trình duyệt đóng vai nhân viên / màn khách, so mọi con số với trọng tài
 * KHOP-TIEN-1, chạy một ngày bán giả, rồi ra MỘT trang `tong_duyet.html` (xanh / đỏ + ảnh từng bước).
 *
 *   node cong_cu/ban_sao/chay.js [--nhanh | --day-du] [--hat N] [--ra <thư mục>] [--so-voi <ket_qua.json cũ>] [--may-chu <thư mục server>] [--chi <a,b>]
 *
 * Gồm: kịch bản trình duyệt kich_ban/NN_*.js (trong tiến trình này) · tự thử 10 màn (tiến trình con cong_cu/tu_thu/chay.js) · khớp tiền các đơn cố
 * định (con cong_cu/khop/chay.js) · một ngày bán (con khop --so N --hat H: báo cáo ngày = Σ đơn + 21 bất biến). --day-du: ngày 300 đơn, thêm khớp 500
 * đơn, kịch bản chạy cả khung điện thoại.
 * AN TOÀN: tiến trình này và MỌI tiến trình con chạy qua `--require khoa.js` (chỉ nghe / nối 127.0.0.1); A1 + A2 của gia_lap chạy khi nạp tự thử
 * (biến máy thật / thư mục tạm trong data/ → TỪ CHỐI, thoát 3); kho tạm, khoá giả; không đọc tệp bí mật nào.
 * Thoát: 0 mọi tình huống xanh · 1 có đỏ · 2 sập · 3 từ chối chạy.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn, spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const KHOA = path.join(__dirname, 'khoa.js');
const viet = (s) => process.stdout.write(s + '\n');
const CO = { '--nhanh': 0, '--day-du': 0, '--hat': 1, '--ra': 1, '--so-voi': 1, '--may-chu': 1, '--chi': 1 };
const CACH = 'Cách chạy: node cong_cu/ban_sao/chay.js [--nhanh | --day-du] [--hat N] [--ra <thư mục>] [--so-voi <ket_qua.json>] [--may-chu <server>] [--chi <a,b>]';

function docThamSo(argv) {
  const ts = {};
  for (let i = 0; i < argv.length; i++) {
    if (!(argv[i] in CO) || (CO[argv[i]] && (argv[i + 1] === undefined || argv[i + 1].startsWith('--')))) return null;
    ts[argv[i]] = CO[argv[i]] ? argv[++i] : true;
  }
  if (ts['--nhanh'] && ts['--day-du']) return null;
  if (ts['--hat'] !== undefined && !/^\d+$/.test(ts['--hat'])) return null;
  return ts;
}
const TS = docThamSo(process.argv.slice(2));
if (!TS) { viet(`Bản sao: TỪ CHỐI — đối số không hợp lệ: ${process.argv.slice(2).join(' ')}\n${CACH}`); process.exit(3); }
const RA = path.resolve(TS['--ra'] ?? path.join(os.tmpdir(), 'tong_duyet'));
// Mốc --so-voi đọc NGAY, trước mọi việc dọn --ra (soát vòng 1: mốc nằm trong --ra bị xoá rồi mới đọc → SẬP sau ~5 phút chạy)
const docMoc = (p) => {
  if (p === RA || p.startsWith(RA + path.sep)) throw new Error(`--so-voi ${p} nằm trong --ra ${RA} (sẽ bị dọn) — chép tệp ra chỗ khác hoặc chọn --ra khác`);
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { throw new Error(`--so-voi ${p}: không đọc được (${e.code || e.message})`); }
};
let MOC = null;
try { MOC = TS['--so-voi'] ? docMoc(path.resolve(TS['--so-voi'])) : null; } catch (e) { viet(`Bản sao: TỪ CHỐI — ${e.message}`); process.exit(3); }

// Chưa nạp khoá → tự gọi lại chính mình qua --require khoa.js (không tiến trình nào của bản sao chạy ngoài khoá). Tiến trình trong chạy ở gốc kho
// (cwd: GOC) → đường dẫn đối số đổi sang TUYỆT ĐỐI theo chỗ người gọi đứng (soát vòng 2: --so-voi tương đối bị đọc lại theo gốc kho → từ chối oan).
const CO_DUONG = new Set(['--ra', '--so-voi', '--may-chu']);
if (!global[Symbol.for('ban_sao.khoa')]) {
  const doiSo = process.argv.slice(2).map((a, i, ds) => (CO_DUONG.has(ds[i - 1]) ? path.resolve(a) : a));
  const r = spawnSync(process.execPath, ['--require', KHOA, __filename, ...doiSo], { stdio: 'inherit', cwd: GOC });
  process.exit(r.status ?? 2);
}
// Môi trường lúc khởi động, TRƯỚC khi dựng máy chủ trong tiến trình này (dungMay gán biến khoá GIẢ cho máy chủ tạm): tiến trình con dùng bản chụp này —
// thừa hưởng biến giả thì giả lập của tự thử tưởng là máy thật và TỪ CHỐI chạy (lần chạy trọn đầu: tu_thu "không đọc được báo cáo").
const MOI_TRUONG_GOC = { ...process.env };

const tuThu = require('../tu_thu/chay.js');   // A1 + A2 của gia_lap chạy NGAY ở dòng này (TỪ CHỐI → thoát 3); khoá fetch / dns
const T = require('./tong_duyet.js');

const DAY_DU = !!TS['--day-du'];
const HAT = Number(TS['--hat'] ?? 7);
const CHI = TS['--chi'] ? TS['--chi'].split(',').filter(Boolean) : null;
const coChi = (ten) => !CHI || CHI.some((c) => ten.includes(c));
const MAY_CHU = TS['--may-chu'] ? ['--may-chu', path.resolve(TS['--may-chu'])] : [];

const HAN_CON_PHUT = 30;   // một tiến trình con quá hạn → dừng nó, mục đó đỏ "không có dòng tổng"
const HAN_TONG_PHUT = 50;  // cả lệnh quá hạn → SẬP (thoát 2), dừng mọi con — dưới hạn 60 phút của nút GitHub (tong_duyet.yml), chừa chỗ cài đặt
const CON_SONG = new Set();
/** Tiến trình con qua khoá; đầu ra ghi vào nhat_ky/<ten>.txt trong thư mục Tổng duyệt. */
function con(ten, tep, args) {
  return new Promise((xong) => {
    const p = spawn(process.execPath, ['--require', KHOA, path.join(GOC, tep), ...args, ...MAY_CHU], { cwd: GOC, env: MOI_TRUONG_GOC });
    CON_SONG.add(p);
    let ra = '';
    const han = setTimeout(() => { ra += `\nBản sao: tiến trình con ${ten} quá ${HAN_CON_PHUT} phút — đã dừng\n`; p.kill('SIGKILL'); }, HAN_CON_PHUT * 60e3);
    p.stdout.on('data', (d) => { ra += d; });
    p.stderr.on('data', (d) => { ra += d; });
    p.on('close', (ma) => { clearTimeout(han); CON_SONG.delete(p); fs.writeFileSync(path.join(RA, 'nhat_ky', `${ten}.txt`), ra); xong({ ma, ra }); });
  });
}

/** PNG chụp từng bước → JPEG nhỏ (chất lượng 55, rộng ≤ 640) nhúng vào trang — nén bằng chính trình duyệt, không thư viện mới. */
function boNen(moTrinh) {
  let p = null;
  return async (tep) => {
    const b = fs.readFileSync(tep);
    const rong = Math.min(b.readUInt32BE(16), 640);
    const cao = Math.max(1, Math.round((b.readUInt32BE(20) * rong) / b.readUInt32BE(16)));
    p = p || (await (await moTrinh()).newPage());
    await p.setViewportSize({ width: rong, height: cao });
    await p.setContent(`<body style="margin:0"><img style="display:block;width:${rong}px;height:${cao}px" src="data:image/png;base64,${b.toString('base64')}">`);
    await p.locator('img').evaluate((i) => i.decode());
    return 'data:image/jpeg;base64,' + (await p.screenshot({ type: 'jpeg', quality: 55 })).toString('base64');
  };
}

/** Kịch bản trình duyệt kich_ban/NN_*.js trên bản sao dựng trong tiến trình này. */
async function chayKichBan(moTrinh) {
  const tep = fs.readdirSync(path.join(__dirname, 'kich_ban')).filter((f) => /^\d+_.+\.js$/.test(f) && coChi(f)).sort();
  if (!tep.length) return [];
  const trinh = await moTrinh();
  const { dungBanSao, moBo } = require('./dung.js');
  const ban = await dungBanSao();
  const muc = [];
  for (const f of tep) {
    const kb = require(path.join(__dirname, 'kich_ban', f));
    for (const khung of (kb.khung || ['may_tinh']).filter((k) => DAY_DU || k === 'may_tinh')) {
      const loiTrang = [];
      const dsNguCanh = [];
      const moTrang = async () => {   // mỗi máy quầy một ngữ cảnh riêng (phiên đăng nhập riêng), cùng chặn mạng ngoài
        const nc = await trinh.newContext({ viewport: tuThu.KHUNG[khung], locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' });
        dsNguCanh.push(nc);
        await nc.route('**/*', (r) => (tuThu.laNoiBo(r.request().url()) ? r.continue() : r.abort()));
        const tr = await nc.newPage();
        tr.setDefaultTimeout(10000);
        tr.on('dialog', (d) => d.accept());
        tr.on('pageerror', (e) => loiTrang.push(e.message));
        return tr;
      };
      const trang = await moTrang();
      const kq = { kb: f.replace(/\.js$/, ''), khung, buoc: [] };
      const t = moBo({ ban, trang, kq, ra: RA, loiTrang });
      t.nguCanh = dsNguCanh[0];
      t.mayThuHai = async () => moBo({ ban, trang: await moTrang(), kq, ra: RA, loiTrang });   // kịch bản 15: máy quầy thứ hai, ghi chung bước / ảnh
      try { await kb.chay(t); } catch (e) { if (!e.daGhi) await t.ghiHong('(ngoài bước)', e); }
      for (const nc of dsNguCanh) await nc.close();
      const m = { id: `kb:${kq.kb}[${khung}]`, nhom: 'kich_ban', ten: `${kq.kb} · ${khung} — ${kb.ten}`, buoc: kq.buoc };
      viet(`  ${T.laDo(m) ? '✗' : '✓'} ${m.id} ${m.buoc.filter((b) => !T.laDo(b)).length}/${m.buoc.length}`);
      muc.push(m);
    }
  }
  return muc;
}

async function chay() {
  const t0 = Date.now();
  setTimeout(() => sap(new Error(`quá ${HAN_TONG_PHUT} phút — dừng`)), HAN_TONG_PHUT * 60e3).unref();
  try { tuThu.datThuMucBaoCao(RA); } catch (e) { viet(`Bản sao: TỪ CHỐI — ${e.message}`); process.exit(3); }
  fs.mkdirSync(path.join(RA, 'nhat_ky'));
  const soNgay = DAY_DU ? 300 : 100;
  const khop = [   // chạy song song với kịch bản trình duyệt — mỗi bộ một máy chủ + kho tạm riêng
    coChi('khop') && con('khop', 'cong_cu/khop/chay.js', []).then((r) => T.docKhop(r.ra, { id: 'khop:co_dinh', nhom: 'khop', ten: 'Khớp tiền — các đơn cố định (mọi cách trả, quầy + App)' })),
    coChi('mot_ngay') && con('mot_ngay', 'cong_cu/khop/chay.js', ['--so', String(soNgay), '--hat', String(HAT)])
      .then((r) => T.docKhop(r.ra, { id: 'mot_ngay', nhom: 'mot_ngay', ten: `Một ngày bán giả — ${soNgay} đơn, hạt ${HAT} (báo cáo ngày = Σ đơn, 21 bất biến)` })),
    DAY_DU && coChi('khop_500') && con('khop_500', 'cong_cu/khop/chay.js', ['--so', '500', '--hat', String(HAT + 1)])
      .then((r) => T.docKhop(r.ra, { id: 'khop:500', nhom: 'khop', ten: `Khớp tiền — 500 đơn ngẫu nhiên, hạt ${HAT + 1}` })),
  ].filter(Boolean);
  const { chromium } = require('playwright');
  // Mở trình duyệt khi CẦN (kịch bản trình duyệt, nén ảnh vào trang): --chi khop / mot_ngay và lượt không tình huống nào khớp chạy được ở máy
  // không có trình duyệt Playwright (máy chạy cổng của GitHub — PR #265, 25.12). Nạp playwright vẫn ở đây: không cần trình duyệt.
  let trinh = null;
  const moTrinh = async () => trinh || (trinh = await chromium.launch({ proxy: { server: 'http://127.0.0.1:9', bypass: '127.0.0.1,localhost' } }));
  const muc = [];
  try {
    muc.push(...(await chayKichBan(moTrinh)));
    for (const m of await Promise.all(khop)) { viet(`  ${T.laDo(m) ? '✗' : '✓'} ${m.id} · ${m.tong || 'không có dòng tổng'}`); muc.push(m); }
    if (coChi('tu_thu')) {   // sau cùng: tự thử mở trình duyệt riêng — không tranh máy với kịch bản bên trên
      await con('tu_thu', 'cong_cu/tu_thu/chay.js', ['--ra', path.join(RA, 'tu_thu')]);
      const tt = T.docTuThu(fs.existsSync(path.join(RA, 'tu_thu', 'index.html')) ? fs.readFileSync(path.join(RA, 'tu_thu', 'index.html'), 'utf8') : '', 'tu_thu');
      for (const m of tt) viet(`  ${T.laDo(m) ? '✗' : '✓'} ${m.id}`);
      muc.push(...tt);
    }
    if (!muc.length) throw new Error(`không có tình huống nào khớp --chi ${TS['--chi']}`);
    const kq = { luc: new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 19), giay: Math.round((Date.now() - t0) / 1000), che_do: DAY_DU ? 'day_du' : 'nhanh', hat: HAT, muc };
    T.kiemBangChung(kq);
    if (MOC) T.soVoi(kq, MOC);
    await T.vietTrang(RA, kq, boNen(moTrinh));
    const d = T.demDo(kq);
    viet(T.tomTat(kq));
    viet(`Tổng duyệt: ${path.join(RA, 'tong_duyet.html')}`);
    viet(`Bản sao: ${d.tinhHuong} tình huống · ${d.mucDo} đỏ · ${kq.giay} s · ${d.mucDo ? 'KHÔNG ĐẠT' : 'ĐẠT'}`);
    return d.mucDo ? 1 : 0;
  } finally {
    if (trinh) await trinh.close();
  }
}

function sap(e) {
  viet(`Bản sao: SẬP — ${e && e.stack ? e.stack.split('\n').slice(0, 4).join(' · ') : e}`);
  for (const p of CON_SONG) p.kill('SIGKILL');   // không để tiến trình con chạy mồ côi
  process.exit(2);
}
chay().then((ma) => process.exit(ma), sap);
