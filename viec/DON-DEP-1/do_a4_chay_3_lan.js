// Chạy MỘT bài thử N lần nối tiếp, in thoát + giây + dòng ✗ / dòng tổng. Dùng: node chay_3_lan.js <bài> <số lần> [--may-chu x]
const { spawnSync } = require('child_process');
const [bai, n, ...them] = process.argv.slice(2);
const GOC = '/home/user/pos-tuquyduong';
for (let i = 1; i <= +n; i++) {
  const t0 = Date.now();
  const r = spawnSync(process.execPath, [bai, ...them], { cwd: GOC, encoding: 'utf8', timeout: 400000, maxBuffer: 1 << 26 });
  const ra = (r.stdout || '') + (r.stderr || '');
  const dong = ra.split('\n').filter((l) => /✗|\d+ đạt · \d+ hỏng|Bài thử sập/.test(l)).map((l) => l.trim().slice(0, 200));
  console.log(`lần ${i}: thoát ${r.status} · ${((Date.now() - t0) / 1000).toFixed(1)} s · ${dong.join(' | ')}`);
}
