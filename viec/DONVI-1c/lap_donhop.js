/**
 * Chạy lặp cong_cu/thu_DONHOP1.js trên BẢN CHÉP (git archive ra thư mục tạm), lúc máy bận — chứng minh D3 / D4 / D5 hết thất thường.
 *   node viec/DONVI-1c/lap_donhop.js <cây: goc|moi> <bài: cu|moi> <cửa hoá đơn: thuong|rung|cham|sai|hong> <số lần> <số tiến trình ăn máy>
 * goc = 259d5a6^ · moi = HEAD. Cửa hoá đơn (sửa server/routes/hoaDon.js của bản chép): rung = trễ ngẫu nhiên 0–400 ms · cham = trễ 1,5 giây · sai = trễ + đơn không
 * giao mà mang phí 16.000 (màn sẽ hiện dòng thừa) · hong = luôn lỗi 500. Chỉ dừng tiến trình do chính nó mở;
 * tiến trình ăn máy tự hết sau 10 phút (bị dừng ngang cũng không sót).
 */
const { spawn, spawnSync, execFileSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const KHO = path.join(__dirname, '..', '..'), GOC = '259d5a6^', BAI = 'cong_cu/thu_DONHOP1.js';
const [, , cay, bai, cua, n, tai] = process.argv;
const thu = fs.mkdtempSync(path.join(os.tmpdir(), 'lap_donhop_'));
const an = [];
process.on('exit', () => { an.forEach((c) => c.kill()); fs.rmSync(thu, { recursive: true, force: true }); });

const git = (...a) => execFileSync('git', a, { cwd: KHO, maxBuffer: 1 << 28 });
execFileSync('tar', ['-x', '-C', thu], { input: git('archive', cay === 'goc' ? GOC : 'HEAD'), maxBuffer: 1 << 28 });
fs.writeFileSync(path.join(thu, BAI), git('show', `${bai === 'cu' ? GOC : 'HEAD'}:${BAI}`));
fs.cpSync(path.join(KHO, 'node_modules'), path.join(thu, 'node_modules'), { recursive: true });
fs.cpSync(path.join(KHO, 'client/node_modules'), path.join(thu, 'client/node_modules'), { recursive: true });

const duong = path.join(thu, 'server/routes/hoaDon.js');
let ma = fs.readFileSync(duong, 'utf8');
const doi = (a, b) => { if (ma.split(a).length !== 2) throw new Error(`neo khớp ${ma.split(a).length - 1} lần: ${a}`); ma = ma.replace(a, () => b); };
const CUA = "router.get('/:id', authenticate, async (req, res) => {";
if (cua === 'cham' || cua === 'sai') doi(CUA, `${CUA} await new Promise((r) => setTimeout(r, 1500));`);
if (cua === 'rung') doi(CUA, `${CUA} await new Promise((r) => setTimeout(r, Math.random() * 400));`);
if (cua === 'sai') doi('phi_giao: phiGiao,', 'phi_giao: phiGiao || 16000,');
if (cua === 'hong') doi(CUA, `${CUA} return res.status(500).json({ error: 'thử' });`);
fs.writeFileSync(duong, ma);

for (let i = 0; i < Number(tai); i++) an.push(spawn(process.execPath, ['-e', 'const t = Date.now(); while (Date.now() - t < 600000);'], { stdio: 'ignore' }));
console.log(`cây ${cay} · bài ${bai} · cửa hoá đơn ${cua} · máy ${os.cpus().length} nhân, thêm ${an.length} tiến trình ăn máy`);
const dem = {}; let sach = 0;
for (let i = 1; i <= Number(n); i++) {
  const t = Date.now(), r = spawnSync(process.execPath, [BAI], { cwd: thu, encoding: 'utf8', timeout: 200000 });
  const d = `${r.stdout || ''}`.split('\n');
  const hong = d.filter((x) => /^\s+✗ /.test(x)), chua = d.filter((x) => /CHƯA KIỂM/.test(x)), xanhD = d.filter((x) => /^\s*✓ D\d/.test(x)).length;
  hong.forEach((x) => { const k = x.trim().split(' ')[1]; dem[k] = (dem[k] || 0) + 1; });
  if (r.status === 0 && !hong.length && !chua.length) sach++;
  const cat = (x) => `${x.trim().slice(0, 14)} … ${x.trim().slice(-34)}`;
  console.log(`lần ${i}: thoát ${r.status} · ca D xanh ${xanhD} · đỏ ${hong.length} · ${Math.round((Date.now() - t) / 1000)} giây · tải máy ${os.loadavg()[0].toFixed(1)}${hong.length ? ' · ' + hong.slice(0, 2).map(cat).join(' | ') : ''}${chua.length ? ' · ' + chua[0].trim().slice(0, 160) : ''}`);
}
console.log(`SẠCH ${sach}/${n} · đỏ theo ca: ${JSON.stringify(dem)}`);
process.exit(0);   // còn tiến trình ăn máy đang mở thì Node không tự thoát
