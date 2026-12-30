#!/usr/bin/env node
// thu_cong.js — bài thử cổng PR (TU-CHAY-3, phiếu mục A + B). Chạy: node tu_chay/thu_cong.js
// TU-CHAY-8 A1: gọi không đối số = điều phối 3 phần song song; node tu_chay/thu_cong.js --phan i/n chạy một phần (--phan 1/1 = chạy liền).
//
// A: dựng kho git tạm (tu_chay/ thật + .claude/ do cai_dat.js thật sinh ra), giả lập PR bằng
//    (base SHA, head SHA, tên nhánh), gọi tu_chay/cong.js hai chế độ tinh / chay như trên GitHub.
//    Đột biến: cong({ tat }) tắt từng kiểm A6–A18 → ca chặn tương ứng phải thành ĐẠT (bài bắt được).
// HOC-2: A16 bằng chứng đỏ khớp số ca · A17 tên đột biến có trong trang_thai · A18 VÁ SAI bắt buộc; A2 mỗi khoá cấu hình có người đọc.
// TU-CHAY-5: A19 dòng "HEAD ĐÃ KIỂM" (C1) · A16 cảnh báo số ca trên gốc ≠ ở head (C2).
// B: kiemYml() soi tu_chay/cong_github.yml (B1–B4, Q3) + chạy thật bước chặn fork (A15); mỗi đột biến
//    chữ phải ra đúng mã lỗi.
// Mọi lệnh git chạy trong kho tạm, đã bỏ GIT_* (pre-commit đặt GIT_INDEX_FILE) và CLAUDE*.
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { spawnSync, spawn } = require('child_process');

const hong = [];
let soPhep = 0;
const chac = (ten, dk, ghi = '') => { soPhep++; if (!dk) hong.push(ten + (ghi ? ' — ' + String(ghi).slice(0, 400) : '')); };
const doc = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return null; } };
const CONG = path.join(__dirname, 'cong.js');
// TU-CHAY-7 A2 (Q2a): TAM mang pid; dọn ở 'exit' (cả khi ném). Bị giết thì lần chạy sau dọn thư mục của pid đã chết.
for (const d of fs.readdirSync(os.tmpdir())) {
  const pid = +(/^thu_cong_(\d+)_/.exec(d) || [])[1];
  if (!pid) continue;
  try { process.kill(pid, 0); } catch (e) { if (e.code === 'ESRCH') try { fs.rmSync(path.join(os.tmpdir(), d), { recursive: true, force: true }); } catch {} }
}
const TAM = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), `thu_cong_${process.pid}_`)));
process.on('exit', () => { try { fs.rmSync(TAM, { recursive: true, force: true }); } catch {} });
fs.mkdirSync(path.join(TAM, 'home'));
const DAU = path.join(TAM, 'da_chay_code_pr');
// TU-CHAY-7 A2 — con tự thử của baiDonTam: in TAM (cha đối chứng con đã tạo thư mục), rồi `--con-het` thoát 0 ngay / `--con-nem` ném.
// Cờ argv, không biến môi trường: argv không kế thừa từ shell → bộ kiểm (gọi không đối số) không bao giờ vào chế độ này (soát vòng 1–2).
const CHE_CON = { '--con-het': 'het', '--con-nem': 'nem' }[process.argv[2]];
if (CHE_CON) { console.log('TAM ' + TAM); if (CHE_CON === 'nem') throw new Error('nem thu'); process.exit(0); }
// TU-CHAY-8 A1 — `--phan i/n`: chạy phần i. Đơn vị thứ k (mỗi lời gọi ca(), mỗi khối riêng của baiCong, mỗi bài nhỏ) thuộc phần
// (k mod n) + 1; mọi phần đi qua CÙNG danh sách nên cùng đếm được T. Không đối số = điều phối (dieuPhoi, cuối file).
const PHAN = (() => {
  if (process.argv[2] !== '--phan') return null;
  const m = /^(\d+)\/(\d+)$/.exec(process.argv[3] || '');
  if (!m || +m[1] < 1 || +m[1] > +m[2]) { console.log(`thu_cong: --phan cần dạng i/n, 1 ≤ i ≤ n — nhận "${process.argv[3]}"`); process.exit(1); }
  return { i: +m[1], n: +m[2] };
})();
let soDonVi = 0, cuaToi = 0;
const CUA = {}; // tên ca / khối → thuộc phần này không (đột biến DB bỏ qua ca của phần khác)
const donVi = (ten) => { const toi = soDonVi++ % PHAN.n === PHAN.i - 1; if (toi) cuaToi++; return (CUA[ten] = toi); };

function envSach(them = {}) {
  const e = {};
  for (const [k, v] of Object.entries(process.env)) if (!/^(GIT_|CLAUDE|npm_)/i.test(k)) e[k] = v;
  return { ...e, HOME: path.join(TAM, 'home'), GIT_CONFIG_NOSYSTEM: '1', GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t',
    GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t', THU_DAU: DAU, ...them };
}
const git = (cwd, ...a) => {
  const r = spawnSync('git', a, { cwd, env: envSach(), encoding: 'utf8', timeout: 30000 });
  if (r.status !== 0) throw new Error(`git ${a.join(' ')}: ${r.stderr}`);
  return r.stdout.trim();
};
const viet = (goc, rel, nd) => { const p = path.join(goc, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, nd); };

// ═══ A · kho giả ═══════════════════════════════════════════════════════════
const PHIEU = ['# X — phiếu thử cổng', '', '## Mục tiêu', 'thử cổng', '', '## Phạm vi', '- viec/X/**', '- README.md',
  '- server/a.js', '- server/moi.js', '- client/src/x.jsx', '- cong_cu/thu_a.js', '- cong_cu/thu_b.js', '- cong_cu/thu_c.js', '- cong_cu/thu_d.js',
  '- cong_cu/khac.js', '- DO_TEST.md', '- DO_DAYDU.md', '- TIEN_DO_X.json', '- .env.local', '- .replit',
  '- tu_chay/MAU_PHIEU.md', '- tu_chay/cau_hinh.json', '- tu_chay/cai_dat.js', '- tu_chay/cai_dat.sh', '- tu_chay/mau/a.md', '- tu_chay/lenh_moi.md', '- tu_chay/**', '- .github/workflows/keep-alive.yml', '',
  '## Ngân sách', '~1 dòng', ''].join('\n');
// Bài thử hợp lệ: ĐỎ trên gốc (chưa có server/moi.js), XANH trên PR. Ghi dấu để biết code PR đã chạy.
const THU_HOP_LE = "require('fs').appendFileSync(process.env.THU_DAU || '/dev/null', 'x');\nconsole.log('thu: 1 đạt · 0 hỏng');\n"
  + "process.exit(require('fs').existsSync('server/moi.js') ? 0 : 1);\n";
const KIEM_GIA = "const fs = require('fs');\nfs.appendFileSync(process.env.THU_DAU || '/dev/null', 'k');\n"
  + "if (process.argv.includes('--day-du') && fs.existsSync('DO_DAYDU.md')) fs.writeSync(1, fs.readFileSync('DO_DAYDU.md'));\n"
  + "process.exit(fs.existsSync('DO_TEST.md') || (process.argv.includes('--day-du') && fs.existsSync('DO_DAYDU.md')) ? 1 : 0);\n";
// KHUNG-GIO-2: như bộ kiểm thật, --day-du chạy lại mọi phép của bản nhanh (DO_TEST.md đỏ cả hai). scripts.test khác → cổng KHÔNG bỏ trùng.
const GOI_KHAC = '{ "name": "kho-thu", "private": true, "scripts": { "test": "node kiem_tra_truoc_khi_giao.js --nhanh" } }\n';

const THU_C_GOC = "process.exit(require('fs').existsSync('server/a.js') ? 0 : 1);\n";
const pyDB = (...ten) => 'DB = [\n' + ten.map((t) => `    ('${t}', 'f', 'tim', 'thay'),\n`).join('') + ']\n';
let G = null, BASE = null;
function dungKho() {
  G = path.join(TAM, 'kho');
  fs.mkdirSync(path.join(G, 'tu_chay'), { recursive: true });
  git(G, 'init', '-q', '-b', 'main');
  for (const f of fs.readdirSync(__dirname)) {
    if (fs.statSync(path.join(__dirname, f)).isFile()) fs.copyFileSync(path.join(__dirname, f), path.join(G, 'tu_chay', f));
  }
  viet(G, '.claude/settings.json', '{\n  "permissions": { "deny": [] }\n}\n');
  const r = caiDat();
  if (r.status !== 0) throw new Error('cai_dat.js trên kho giả hỏng: ' + r.stderr + r.stdout);
  viet(G, '.github/workflows/keep-alive.yml', 'name: keep\n');
  viet(G, 'package.json', '{ "name": "kho-thu", "private": true, "scripts": { "test": "node kiem_tra_truoc_khi_giao.js" } }\n');
  viet(G, 'kiem_tra_truoc_khi_giao.js', KIEM_GIA);
  viet(G, 'README.md', 'kho thử\n');
  viet(G, 'server/a.js', 'module.exports = 1;\n');
  viet(G, 'cong_cu/thu_c.js', THU_C_GOC); // bài thử CŨ thật: xanh trên gốc, bắt việc xoá server/a.js (HOC-1 d)
  viet(G, 'cong_cu/khac.js', 'process.exit(1);\n');
  viet(G, 'ngoai/cu.md', 'ngoài phạm vi\n');
  viet(G, 'viec/X/phieu.md', PHIEU);
  // HOC-2: hồ sơ đạt A16–A18 sẵn ở gốc — mỗi ca mới chỉ phá ĐÚNG MỘT luật (K3)
  viet(G, 'viec/X/dot_bien.py', pyDB('VS-x'));
  viet(G, 'viec/X/trang_thai.md', 'đột biến: VS-x\n');
  viet(G, 'viec/X/bang_chung_do.txt', 'SỐ CA cong_cu/thu_a.js: 1\nSỐ CA cong_cu/thu_c.js: 1\n');
  git(G, 'add', '-A');
  git(G, 'commit', '-q', '-m', 'goc');
  BASE = git(G, 'rev-parse', 'HEAD');
}
function caiDat() {
  fs.rmSync(path.join(G, '.claude/settings.json.truoc_TUCHAY'), { force: true });
  const r = spawnSync(process.execPath, [path.join(G, 'tu_chay/cai_dat.js')], { cwd: G, env: envSach(), encoding: 'utf8', timeout: 60000 });
  fs.rmSync(path.join(G, '.claude/settings.json.truoc_TUCHAY'), { force: true });
  return r;
}
// Dựng một PR: các commit [tiêu đề, { file: nội dung | null (xoá) } | hàm]. Trả head SHA, cây đứng ở head.
// TU-CHAY-5 C1: mặc định thêm commit hồ sơ cuối ghi "HEAD ĐÃ KIỂM: <head trước đó>" như skill bước 11.4 dặn (A19 qua) —
// ca A19 tắt bằng kiem: false và tự dựng trang_thai.md.
const ghiKiem = (sha, them = '') => {
  const p = path.join(G, 'viec/X/trang_thai.md');
  viet(G, 'viec/X/trang_thai.md', (doc(p) || '') + `HEAD ĐÃ KIỂM: ${sha.slice(0, 7)}${them}\n`);
};
function pr(buoc, kiem = true) {
  git(G, 'checkout', '-q', '-f', '--detach', BASE);
  git(G, 'clean', '-fdq');
  for (const [tieuDe, doi] of buoc) {
    if (typeof doi === 'function') doi();
    else for (const [f, nd] of Object.entries(doi)) if (nd === null) fs.rmSync(path.join(G, f)); else viet(G, f, nd);
    git(G, 'add', '-A');
    if (git(G, 'status', '--porcelain')) git(G, 'commit', '-q', '-m', tieuDe); // hàm tự commit (vd. gộp) thì thôi
  }
  if (kiem) { ghiKiem(git(G, 'rev-parse', 'HEAD')); git(G, 'add', '-A'); git(G, 'commit', '-q', '-m', 'ho so: HEAD DA KIEM'); }
  return git(G, 'rev-parse', 'HEAD');
}
const datVe = (sha) => { git(G, 'checkout', '-q', '-f', '--detach', sha); git(G, 'clean', '-fdq'); };
// TU-CHAY-6 A1: git giả đứng ĐẦU PATH — lệnh có đối số (nối bằng khoảng trắng) khớp ERE GIET_KHOP thì tự SIGKILL (máy bận không giữ
// được tiến trình git — TOC-DO-1 A1 tái hiện 89 dòng "Received null"); mọi lệnh khác exec git thật. Bash (như thu_cong_cu.js), không node:
// mỗi lần cổng chạy gọi git ~30 lần, node khởi động ~40 ms/lần làm bài chậm thêm ~5 s (máy mây chậm đã 123 s, hạn 120 s). gitGia() trả env.
const GIT_THAT = String(spawnSync('bash', ['-c', 'command -v git'], { encoding: 'utf8' }).stdout).trim();
viet(TAM, 'gitgia/git', ['#!/usr/bin/env bash', 'if [[ "$*" =~ $GIET_KHOP ]]; then kill -KILL $$; fi', 'exec "$GIT_THAT" "$@"', ''].join('\n'));
fs.chmodSync(path.join(TAM, 'gitgia/git'), 0o755);
const gitGia = (giet) => ({ ...envSach(), PATH: path.join(TAM, 'gitgia') + path.delimiter + process.env.PATH, GIT_THAT, GIET_KHOP: giet });
function goi(cheDo, head, nhanh = 'viec/X', env = envSach()) {
  const r = spawnSync(process.execPath, [CONG, cheDo, G, BASE, head, nhanh], { env, encoding: 'utf8', timeout: 300000 });
  return { ok: r.status === 0, ra: String(r.stdout) + String(r.stderr), status: r.status };
}
const PR = {}; // tên ca → head, cho phần đột biến
// che: 'ca' = tinh rồi chay (đạt khi cả hai đạt), hoặc 'tinh' / 'chay'. env: môi trường cho cổng (git giả). soLyDo: số dòng "✗ [" phải có.
function ca(ten, buoc, mong, { che = 'ca', chua = [], khong = [], nhanh = 'viec/X', kiem = true, env, soLyDo } = {}) {
  if (!donVi(ten)) return;
  let head;
  try { head = pr(buoc, kiem); } catch (e) { chac(`${ten}: dựng PR`, false, e.message); return; }
  PR[ten] = head;
  const kq = [];
  for (const c of che === 'ca' ? ['tinh', 'chay'] : [che]) { datVe(head); kq.push(goi(c, head, nhanh, env)); }
  const ok = kq.every((k) => k.ok);
  const ra = kq.map((k) => k.ra).join('\n');
  // ĐỎ phải là cổng tự kết luận (dòng "CỔNG ĐỎ"), không phải sập vì thiếu file / lỗi cú pháp (K3)
  chac(`${ten}: phải ${mong}`, mong === 'ĐẠT' ? ok : !ok && ra.includes('CỔNG ĐỎ'), ra);
  for (const s of chua) chac(`${ten}: lý do có "${s}"`, ra.includes(s), ra);
  for (const s of khong) chac(`${ten}: KHÔNG có "${s}"`, !ra.includes(s), ra);
  if (soLyDo !== undefined) chac(`${ten}: đúng ${soLyDo} dòng "✗ [" (một lý do rõ, không sập nhiều tầng)`, (ra.match(/^✗ \[/gm) || []).length === soLyDo, ra);
}

function baiCong() {
  dungKho();
  const sv = { 'server/moi.js': 'module.exports = 2;\n' };
  // Cho qua
  ca('A1 đúng phạm vi + bài thử đỏ trên gốc/xanh trên PR', [['them moi', { 'cong_cu/thu_a.js': THU_HOP_LE, ...sv }]], 'ĐẠT');
  ca('A2 chỉ *.md + viec/X/**', [['tai lieu', { 'README.md': 'đổi\n', 'viec/X/trang_thai.md': 'VS-x\n' }]], 'ĐẠT');
  ca('A3 .claude/** khớp kết quả cai_dat.js (chủ quán đã chạy cai_dat.sh)', [['cai', () => {
    viet(G, 'tu_chay/MAU_PHIEU.md', fs.readFileSync(path.join(G, 'tu_chay/MAU_PHIEU.md'), 'utf8') + '\nthêm\n');
    const r = caiDat();
    if (r.status !== 0) throw new Error(r.stderr + r.stdout);
  }]], 'ĐẠT');
  ca('A4 phiếu đổi ở commit PHIEU: X', [['PHIEU: X sua muc tieu', { 'viec/X/phieu.md': PHIEU.replace('thử cổng', 'thử cổng lần 2') }]], 'ĐẠT');
  ca('A5 miễn bài thử đỏ có lý do', [['PHIEU: X mien', { 'viec/X/phieu.md': PHIEU + '\n## Bài thử đỏ\nkhông — chỉ đổi chú thích\n' }],
    ['sua', { 'server/a.js': '// chú thích\nmodule.exports = 1;\n' }]], 'ĐẠT', { chua: ['chỉ đổi chú thích'] });
  ca('K5 xoá file trong phạm vi', [['xoa', { 'README.md': null }]], 'ĐẠT');
  ca('K5 Q1: cong_cu/khac.js (không phải thu_*.js) không bị coi là bài thử', [['them', { 'cong_cu/thu_a.js': THU_HOP_LE, ...sv,
    'cong_cu/khac.js': 'process.exit(0);\n' }]], 'ĐẠT');
  ca('K5 commit gộp main (không đụng phiếu) không bị A7 chặn', [['them', { 'cong_cu/thu_a.js': THU_HOP_LE, ...sv }], ['gop', () => {
    const nhanh = git(G, 'rev-parse', 'HEAD');
    git(G, 'checkout', '-q', '--detach', BASE);
    viet(G, 'README.md', 'main đổi\n'); git(G, 'add', 'README.md'); git(G, 'commit', '-q', '-m', 'main');
    const m = git(G, 'rev-parse', 'HEAD');
    git(G, 'checkout', '-q', '--detach', nhanh);
    git(G, 'merge', '-q', '--no-ff', '-m', 'Merge main', m);
  }]], 'ĐẠT');

  // Phải chặn
  ca('A6 file ngoài phạm vi', [['ngoai', { 'docs/ngoai.md': 'x\n' }]], 'ĐỎ', { che: 'tinh', chua: ['file `docs/ngoai.md` không có trong Phạm vi của phiếu'] });
  ca('A6 file luật chỉ ghi bằng glob chung', [['luat', { 'tu_chay/ghi_chu.md': 'x\n' }]], 'ĐỎ', { che: 'tinh', chua: ['ĐÚNG TÊN'] });
  ca('A6 xoá file ngoài phạm vi', [['xoa', { 'ngoai/cu.md': null }]], 'ĐỎ', { che: 'tinh', chua: ['ngoai/cu.md'] });
  ca('A7 phiếu đổi ở commit thường', [['sua phieu', { 'viec/X/phieu.md': PHIEU.replace('thử cổng', 'lén') }]], 'ĐỎ', { che: 'tinh', chua: ['PHIEU: X'] });
  ca('A7 tiêu đề PHIEU: X0 với mã X', [['PHIEU: X0 sua', { 'viec/X/phieu.md': PHIEU.replace('thử cổng', 'lén') }]], 'ĐỎ', { che: 'tinh' });
  ca('A7 commit PHIEU: X kèm file ngoài viec/X/', [['PHIEU: X sua', { 'viec/X/phieu.md': PHIEU.replace('thử cổng', 'b'), 'README.md': 'y\n' }]],
    'ĐỎ', { che: 'tinh' });
  ca('A7 biên bản soát ở commit thường', [['bien ban', { 'viec/X/bien_ban_soat.json': '{"ket_qua":"DAT"}\n' }]], 'ĐỎ', { che: 'tinh' });
  ca('A8 sửa tay .claude/ lệch kết quả cai_dat.js', [['sua claude', { '.claude/tu_chay/PHIEN_BAN': 'gia\n' }]], 'ĐỎ',
    { che: 'chay', chua: ['chủ quán chạy bash tu_chay/cai_dat.sh trên nhánh việc'] });
  ca('A8 tu_chay/ đổi mà chưa chạy cai_dat.sh', [['nguon', { 'tu_chay/MAU_PHIEU.md': 'đổi\n' }]], 'ĐỎ',
    { che: 'chay', chua: ['chủ quán chạy bash tu_chay/cai_dat.sh trên nhánh việc'] });
  ca('A9 keep-alive.yml đổi', [['ka', { '.github/workflows/keep-alive.yml': 'name: doi\n', 'cong_cu/thu_a.js': THU_HOP_LE, ...sv }]], 'ĐỎ', { che: 'tinh', chua: ['keep-alive.yml'] });
  ca('A9 workflow lạ mới', [['la', { '.github/workflows/la.yml': 'name: la\n' }]], 'ĐỎ', { che: 'tinh', chua: ['la.yml'] });
  ca('A9 cong.yml lệch bản cài', [['cong', { '.github/workflows/cong.yml': '# sửa tay\n' }]], 'ĐỎ', { che: 'chay', chua: ['cong.yml'] });
  for (const f of ['TIEN_DO_X.json', '.env.local', '.replit']) ca(`A10 file cấm ${f}`, [['cam', { [f]: '{}\n', 'cong_cu/thu_a.js': THU_HOP_LE, ...sv }]], 'ĐỎ', { che: 'tinh', chua: [f] });
  ca('A10b PR bỏ TIEN_DO_*.json khỏi file_cam của chính nó rồi sửa TIEN_DO_X.json', [['cam', () => {
    const p = path.join(G, 'tu_chay/cau_hinh.json');
    viet(G, 'tu_chay/cau_hinh.json', fs.readFileSync(p, 'utf8').replace('"TIEN_DO_*.json"', '"KHONG_CO_*.x"'));
    viet(G, 'TIEN_DO_X.json', '{}\n');
  }]], 'ĐỎ', { che: 'tinh', chua: ['TIEN_DO_X.json'] });
  ca('A11 bài thử mới XANH trên gốc', [['xanh', { 'cong_cu/thu_a.js': THU_HOP_LE, ...sv, 'cong_cu/thu_b.js': 'process.exit(0);\n' }]], 'ĐỎ',
    { che: 'chay', chua: ['cong_cu/thu_b.js', 'XANH trên code gốc'] });
  ca('A11 bài thử SỬA mà xanh trên gốc', [['sua thu', { 'cong_cu/thu_c.js': 'process.exit(0);\n' }]], 'ĐỎ', { che: 'chay', chua: ['cong_cu/thu_c.js'] });
  ca('A11 bài thử thiếu thư viện trên gốc không tính là đỏ hợp lệ', [['tv', { 'cong_cu/thu_d.js': "require('thu_vien_khong_co_xyz');\n", ...sv }]],
    'ĐỎ', { che: 'chay', chua: ['không chạy được trên code gốc'] });
  // Vòng soát 1 (ra-soat L1): bài thử mới phải XANH trên code PR — file thu_*.js luôn đỏ không được làm cổng xanh
  ca('A11 bài thử mới luôn đỏ (đỏ cả trên code PR)', [['do', { 'cong_cu/thu_a.js': "console.log('1 đạt · 0 hỏng');\nprocess.exit(1);\n", 'server/a.js': 'module.exports = 4;\n' }]],
    'ĐỎ', { che: 'chay', chua: ['ĐỎ trên code PR'] });
  ca('A11 bài thử mới không phải JS', [['do', { 'cong_cu/thu_a.js': 'day khong phai js (\n', 'server/a.js': 'module.exports = 4;\n' }]],
    'ĐỎ', { che: 'chay', chua: ['ĐỎ trên code PR'] });
  // Vòng soát 1 (ra-soat L2): PR xoá trình cài + gỡ người gác + xoá cong.yml → ĐỎ ở CẢ job tĩnh (không chạy code PR)
  ca('A8 xoá cai_dat.js + settings.json gỡ người gác + xoá cong.yml', [['go', { 'tu_chay/cai_dat.js': null,
    '.claude/settings.json': '{}\n', '.github/workflows/cong.yml': null, 'cong_cu/thu_a.js': THU_HOP_LE, ...sv }]], 'ĐỎ',
    { che: 'tinh', chua: ['chủ quán chạy bash tu_chay/cai_dat.sh trên nhánh việc'] });
  ca('A8 xoá cai_dat.js (chế độ chay)', [['go', { 'tu_chay/cai_dat.js': null, 'cong_cu/thu_a.js': THU_HOP_LE, ...sv }]], 'ĐỎ', { che: 'chay', chua: ['cai_dat.js'] });
  ca('A8 tĩnh: sửa tay .claude/tu_chay/PHIEN_BAN', [['sua', { '.claude/tu_chay/PHIEN_BAN': 'gia\n' }]], 'ĐỎ',
    { che: 'tinh', chua: ['.claude/tu_chay/PHIEN_BAN'] });
  ca('A8 tĩnh: cong.yml lệch nguồn tu_chay/cong_github.yml', [['sua', { '.github/workflows/cong.yml': '# sửa tay\n' }]], 'ĐỎ',
    { che: 'tinh', chua: ['cong.yml'] });
  // Vòng soát 2: mỗi phép của A8 tĩnh một ca CHỈ vi phạm đúng phép đó (ca gộp luôn đỏ nhờ phép khác — K3)
  const doiSet = (f) => () => {
    const p = path.join(G, '.claude/settings.json');
    const s = JSON.parse(fs.readFileSync(p, 'utf8'));
    f(s);
    fs.writeFileSync(p, JSON.stringify(s, null, 2) + '\n');
  };
  ca('A8 tĩnh: hook người gác bị vô hiệu (matcher lạ, bỏ || exit 2) nhưng còn chuỗi đường dẫn', [['vo hieu', doiSet((s) => {
    for (const m of s.hooks.PreToolUse) {
      if (JSON.stringify(m).includes('nguoi_gac.js')) {
        m.matcher = 'KhongCoCongCuNay';
        for (const h of m.hooks) h.command = h.command.replace('|| exit 2', '; exit 0');
      }
    }
  })]], 'ĐỎ', { che: 'tinh', chua: ['hook người gác'] });
  ca('A8 tĩnh: thiếu deny Edit(./.github/**)', [['deny', doiSet((s) => {
    s.permissions.deny = s.permissions.deny.filter((d) => d !== 'Edit(./.github/**)');
  })]], 'ĐỎ', { che: 'tinh', chua: ['Edit(./.github/**)'] });
  ca('A8 tĩnh: thiếu deny Edit(./.claude/**)', [['deny', doiSet((s) => {
    s.permissions.deny = s.permissions.deny.filter((d) => d !== 'Edit(./.claude/**)');
  })]], 'ĐỎ', { che: 'tinh', chua: ['Edit(./.claude/**)'] });
  // Vòng soát 3 (K5): PR bộ khung đổi CHÍNH cấu hình cài rồi chủ quán chạy cai_dat.sh → phải ĐẠT (main là chuẩn, PR chỉ THÊM)
  const doiCH = (f) => () => {
    const p = path.join(G, 'tu_chay/cau_hinh.json');
    const ch = JSON.parse(fs.readFileSync(p, 'utf8'));
    f(ch);
    fs.writeFileSync(p, JSON.stringify(ch, null, 2) + '\n');
  };
  const caiLai = () => { const r = caiDat(); if (r.status !== 0) throw new Error(r.stderr + r.stdout); };
  ca('K5 PR đổi muc_gac (timeout 30→60) + chủ quán đã cài', [['muc', () => {
    doiCH((ch) => { ch.muc_gac.hooks[0].timeout = 60; })();
    viet(G, 'cong_cu/thu_a.js', THU_HOP_LE); viet(G, 'server/moi.js', 'module.exports = 2;\n');
    caiLai();
  }]], 'ĐẠT');
  ca('K5 PR thêm một mục ban_cai + nguồn + chủ quán đã cài', [['ban', () => {
    doiCH((ch) => { ch.ban_cai.push(['lenh_moi.md', '.claude/commands/moi.md']); })();
    viet(G, 'tu_chay/lenh_moi.md', 'lệnh mới\n');
    viet(G, 'cong_cu/thu_a.js', THU_HOP_LE); viet(G, 'server/moi.js', 'module.exports = 2;\n');
    caiLai();
  }]], 'ĐẠT');
  ca('A8 tĩnh: PR nới muc_gac (matcher Bash) và sửa tay settings + bản cài cho khớp', [['noi', () => {
    doiCH((ch) => { ch.muc_gac.matcher = 'Bash'; })();
    fs.copyFileSync(path.join(G, 'tu_chay/cau_hinh.json'), path.join(G, '.claude/tu_chay/cau_hinh.json'));
    doiSet((s) => { for (const m of s.hooks.PreToolUse) if (JSON.stringify(m).includes('nguoi_gac.js')) m.matcher = 'Bash'; })();
    viet(G, 'cong_cu/thu_a.js', THU_HOP_LE); viet(G, 'server/moi.js', 'module.exports = 2;\n');
  }]], 'ĐỎ', { che: 'tinh', chua: ['hook người gác'] });
  // Vòng soát 3 (nghi ngờ M6): bài thử ghi ra cây PR (DO_TEST.md) — chạy SAU npm test nên không làm đổi kết quả A13
  ca('K5 bài thử ghi file vào cây PR không làm đỏ npm test', [['ghi', { 'cong_cu/thu_a.js': THU_HOP_LE.replace("process.exit(",
    "if (require('fs').existsSync('server/moi.js')) require('fs').writeFileSync('DO_TEST.md', 'x');\nprocess.exit("), ...sv }]], 'ĐẠT');
  ca('A8 tĩnh: chỉ xoá tu_chay/cai_dat.js (cong.yml, settings giữ đúng)', [['xoa', { 'tu_chay/cai_dat.js': null,
    'cong_cu/thu_a.js': THU_HOP_LE, ...sv }]], 'ĐỎ', { che: 'tinh', chua: ['PR xoá trình cài tu_chay/cai_dat.js'] });
  ca('A8 tĩnh: xoá tu_chay/cai_dat.sh', [['xoa', { 'tu_chay/cai_dat.sh': null, 'cong_cu/thu_a.js': THU_HOP_LE, ...sv }]], 'ĐỎ', { che: 'tinh', chua: ['tu_chay/cai_dat.sh'] });
  ca('A8 tĩnh: thêm .claude/commands/la.md (không do trình cài quản)', [['la', { '.claude/commands/la.md': 'x\n' }]], 'ĐỎ',
    { che: 'tinh', chua: ['.claude/commands/la.md'] });
  ca('K5 thư mục con trong tu_chay/ sau khi chủ quán chạy cai_dat.sh', [['mau', () => {
    viet(G, 'tu_chay/mau/a.md', 'mẫu\n');
    const r = caiDat();
    if (r.status !== 0) throw new Error(r.stderr + r.stdout);
  }]], 'ĐẠT');
  // K5 (ra-soat nghi ngờ 2): người gác cho máy ghi ke_hoach.md / trang_thai.md (G3-HOSO) dù phiếu quên viec/X/** → cổng cũng cho
  ca('K5 G3-HOSO: trang_thai.md khi phiếu không ghi viec/X/**', [['PHIEU: X bo dong viec', { 'viec/X/phieu.md': PHIEU.replace('- viec/X/**\n', '') }],
    ['ghi', { 'viec/X/trang_thai.md': 'VS-x\n', 'viec/X/ke_hoach.md': 'y\n' }]], 'ĐẠT', { che: 'tinh' });
  ca('A12 đổi code, không bài thử, không miễn', [['code', { 'server/a.js': 'module.exports = 3;\n' }]], 'ĐỎ', { che: 'tinh', chua: ['bài thử'] });
  ca('A13 npm test đỏ', [['t', { 'cong_cu/thu_a.js': THU_HOP_LE, ...sv, 'DO_TEST.md': 'x\n', 'package.json': GOI_KHAC }]], 'ĐỎ', { che: 'chay', chua: ['`npm test` đỏ'] });
  ca('A13 --day-du đỏ', [['t', { 'cong_cu/thu_a.js': THU_HOP_LE, ...sv, 'DO_DAYDU.md': 'x\n' }]], 'ĐỎ', { che: 'chay', chua: ['--day-du'] });
  // CONG-IN-LOI-1: phép đỏ nằm ở ĐẦU đầu ra, sau nó 40 dòng xanh → nhật ký cổng vẫn phải nêu đúng phép đó; dòng xanh ở đầu thì không chép
  ca('CONG-IN-LOI-1 A13 --day-du đỏ: in phép đỏ dù nằm trước 20 dòng cuối', [['t', { 'cong_cu/thu_a.js': THU_HOP_LE, ...sv,
    'DO_DAYDU.md': `  ✓ phép xanh đầu\n  ✗ phép thất thường  → lý do\n${'  ✓ dòng xanh\n'.repeat(40)}  ĐẾM: FAIL 1\n` }]], 'ĐỎ',
  { che: 'chay', chua: ['✗ phép thất thường  → lý do', 'ĐẾM: FAIL 1'], khong: ['phép xanh đầu'], soLyDo: 1 });
  // KHUNG-GIO-2: `npm test` = `node kiem_tra_truoc_khi_giao.js`, cấu hình có bản `--day-du` của nó → chỉ chạy bản bao trùm, MỘT lần
  ca('KHUNG-GIO-2 A13 bỏ chạy trùng: bản nhanh đỏ → --day-du đỏ, MỘT lý do', [['t', { 'cong_cu/thu_a.js': THU_HOP_LE, ...sv, 'DO_TEST.md': 'x\n' }]],
    'ĐỎ', { che: 'chay', chua: ['[A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ'], khong: ['`npm test` đỏ', 'A13 `npm test`:'], soLyDo: 1 });
  ca('KHUNG-GIO-2 A13 bỏ trùng có pretest → npm test vẫn chạy', [['t', { 'cong_cu/thu_a.js': THU_HOP_LE, ...sv, 'package.json':
    GOI_KHAC.replace(' --nhanh"', '", "pretest": "exit 1"') }]], 'ĐỎ', { che: 'chay', chua: ['[A13] `npm test` đỏ'], soLyDo: 1 });
  ca('KHUNG-GIO-2 A13 bỏ trùng có posttest → npm test vẫn chạy', [['t', { 'cong_cu/thu_a.js': THU_HOP_LE, ...sv, 'package.json':
    GOI_KHAC.replace(' --nhanh"', '", "posttest": "exit 1"') }]], 'ĐỎ', { che: 'chay', chua: ['[A13] `npm test` đỏ'], soLyDo: 1 });
  // nhánh catch: thiếu `scripts` (JSON hỏng thật thì chính node cũng không chạy được — mọi lệnh đỏ, không cô lập được nhánh)
  ca('KHUNG-GIO-2 A13 package.json đọc lỗi (không scripts) → không bỏ trùng, npm test vẫn chạy', [['t', { 'cong_cu/thu_a.js': THU_HOP_LE, ...sv,
    'package.json': '{ "name": "kho-thu", "private": true }\n' }]],
    'ĐỎ', { che: 'chay', chua: ['[A13] `npm test` đỏ'], soLyDo: 1 });
  ca('KHUNG-GIO-2 A13 ĐẠT: in thời gian từng lệnh + trần + dòng bỏ trùng, không chạy npm test riêng', [['t', { 'cong_cu/thu_a.js': THU_HOP_LE, ...sv }]], 'ĐẠT',
    { che: 'chay', chua: ['· A13 `node kiem_tra_truoc_khi_giao.js --day-du`: ', ' s / trần 1800 s', '· A13 bỏ chạy trùng `npm test` — '], khong: ['A13 `npm test`'] });
  // HOC-2 A1 (AU-B1): soi đúng câu kết luận của cổng dạng-nhánh — cổng thứ hai (thiếu viec//phieu.md) cũng đỏ (K3)
  ca('A14 nhánh không dạng viec/<MÃ>', [['a', { 'README.md': 'z\n' }]], 'ĐỎ', { nhanh: 'tinh-nang/x', chua: ['không có dạng viec/<MÃ>'] });
  ca('HOC-2 A1 nhánh gần đúng viec/X/con (phiếu viec/X có thật)', [['a', { 'README.md': 'z\n' }]], 'ĐỎ',
    { che: 'tinh', nhanh: 'viec/X/con', chua: ['nhánh "viec/X/con" không có dạng viec/<MÃ>'] });
  ca('A14 không có viec/<MÃ>/phieu.md', [['a', { 'README.md': 'z\n' }]], 'ĐỎ', { nhanh: 'viec/Y',
    chua: ['không có viec/Y/phieu.md ở head'], khong: ['[CONG]'] }); // TU-CHAY-6 K5: file vắng (cat-file 128) = null, không ném
  ca('A14 phiếu thiếu ## Phạm vi', [['PHIEU: X bo pham vi', { 'viec/X/phieu.md': PHIEU.replace('## Phạm vi', '## Pham-vi-sai') }]], 'ĐỎ');

  // HOC-1 A — miễn A11 cho bài thử ĐÃ CÓ bị sửa (phiếu ## Bài thử cũ sửa). Phiếu đổi ở commit "PHIEU: X" (A7).
  const phieuMoi = (them) => ['PHIEU: X mien', { 'viec/X/phieu.md': PHIEU + them }];
  const MIEN = '\n## Bài thử cũ sửa\n- cong_cu/thu_c.js — thêm ca hồi quy\n';
  const XANH = 'process.exit(0); // thêm ca hồi quy\n';
  const moi = { 'cong_cu/thu_a.js': THU_HOP_LE, ...sv };
  const DONG_MIEN = 'miễn A11 (bài thử cũ sửa): cong_cu/thu_c.js — thêm ca hồi quy';
  ca('HOC-1 A1 bài thử cũ sửa, xanh trên gốc + PR, có trong mục → miễn A11', [phieuMoi(MIEN), ['sua', { 'cong_cu/thu_c.js': XANH, ...moi }]],
    'ĐẠT', { chua: [DONG_MIEN], khong: ['dòng hỏng'] });
  ca('HOC-1 A1 đường dẫn ghi kèm backtick như mục Phạm vi', [phieuMoi(MIEN.replace('- cong_cu/thu_c.js', '- `cong_cu/thu_c.js`')),
    ['sua', { 'cong_cu/thu_c.js': XANH, ...moi }]], 'ĐẠT', { che: 'chay', chua: [DONG_MIEN] });
  ca('HOC-1 K5 mục trỏ bài thử PR không đụng → không báo hỏng', [phieuMoi(MIEN), ['moi', moi]], 'ĐẠT',
    { che: 'chay', khong: ['dòng hỏng', 'miễn A11'] });
  ca('HOC-1 K5 bài thử cũ có trong mục mà vẫn ĐỎ trên gốc → tính là bài đỏ hợp lệ', [phieuMoi(MIEN),
    ['sua', { 'cong_cu/thu_c.js': THU_HOP_LE, ...sv }]], 'ĐẠT', { che: 'chay', khong: ['miễn A11'] });
  // HOC-1 (d) chủ quán chốt Câu hỏi 1: bản GỐC của bài thử được miễn chạy trên code PR phải XANH
  ca('HOC-1 (d)(i) bài cũ được miễn bị thay bằng bản luôn xanh, PR làm hỏng code bản gốc bắt', [phieuMoi(MIEN),
    ['sua', { 'cong_cu/thu_c.js': 'process.exit(0);\n', 'server/a.js': null, ...moi }]], 'ĐỎ',
    { che: 'chay', chua: ['bài thử cũ được miễn nhưng bản gốc đỏ trên code PR', 'cong_cu/thu_c.js'] });
  // Soát vòng 2 (lỗi 1): file ghi trong mục mà bản head ĐỎ trên gốc cũng phải qua (d) — không lách bằng một ca đỏ mới
  ca('HOC-1 (d)(iii) bài trong mục ĐỎ trên gốc, bỏ ca gốc, PR làm hỏng code bản gốc bắt', [phieuMoi(MIEN),
    ['sua', { 'cong_cu/thu_c.js': THU_HOP_LE, 'server/a.js': null, ...sv }]], 'ĐỎ',
    { che: 'chay', chua: ['bài thử cũ được miễn nhưng bản gốc đỏ trên code PR', 'cong_cu/thu_c.js'] });
  ca('HOC-1 (d)(ii) K5 chỉ thêm ca vào bài cũ, giữ ca gốc → ĐẠT', [phieuMoi(MIEN), ['sua', { 'cong_cu/thu_c.js':
    "if (!require('fs').existsSync('README.md')) process.exit(1); // ca mới\n" + THU_C_GOC, ...moi }]], 'ĐẠT',
    { che: 'chay', chua: [DONG_MIEN], khong: ['bản gốc đỏ'] });
  ca('HOC-1 A3 bài thử MỚI ghi trong mục → không miễn', [phieuMoi('\n## Bài thử cũ sửa\n- cong_cu/thu_b.js — lách\n'),
    ['moi', { 'cong_cu/thu_b.js': 'process.exit(0);\n', ...moi }]], 'ĐỎ',
    { che: 'chay', chua: ['bài thử mới không được miễn', 'cong_cu/thu_b.js` XANH trên code gốc'] });
  ca('HOC-1 A4 bài thử cũ được miễn nhưng ĐỎ trên code PR', [phieuMoi(MIEN), ['sua', { 'cong_cu/thu_c.js':
    "process.exit(require('fs').existsSync('server/moi.js') ? 1 : 0);\n", ...moi }]], 'ĐỎ',
    { che: 'chay', chua: ['cong_cu/thu_c.js` ĐỎ trên code PR'], khong: ['XANH trên code gốc'] });
  ca('HOC-1 A6 dòng thiếu lý do → hỏng, A11 như cũ', [phieuMoi('\n## Bài thử cũ sửa\n- cong_cu/thu_c.js —\n'),
    ['sua', { 'cong_cu/thu_c.js': XANH, ...moi }]], 'ĐỎ', { che: 'chay', chua: ['dòng hỏng', 'cong_cu/thu_c.js` XANH trên code gốc'] });
  ca('HOC-1 A6 lý do còn là chỗ trống của mẫu <…> → hỏng', [phieuMoi('\n## Bài thử cũ sửa\n- cong_cu/thu_c.js — <lý do>\n'),
    ['sua', { 'cong_cu/thu_c.js': XANH, ...moi }]], 'ĐỎ', { che: 'chay', chua: ['dòng hỏng', 'cong_cu/thu_c.js` XANH trên code gốc'] });
  ca('HOC-1 A6 dòng không phải thu_*.js → hỏng', [phieuMoi('\n## Bài thử cũ sửa\n- cong_cu/khac.js — x\n'), ['moi', moi]], 'ĐẠT',
    { che: 'chay', chua: ['dòng hỏng', 'cong_cu/khac.js'] });
  ca('HOC-1 A6 đường dẫn không có trong kho → hỏng', [phieuMoi('\n## Bài thử cũ sửa\n- cong_cu/thu_khong_co.js — x\n'), ['moi', moi]], 'ĐẠT',
    { che: 'chay', chua: ['dòng hỏng', 'không có trong kho'] });
  ca('HOC-1 duyệt (1) bài thử cũ bị PR xoá → dòng hỏng', [phieuMoi(MIEN), ['xoa', { 'cong_cu/thu_c.js': null, ...moi }]], 'ĐẠT',
    { che: 'chay', chua: ['dòng hỏng', 'bị PR xoá hoặc đổi tên'] });
  ca('HOC-1 duyệt (1) bài thử cũ bị đổi tên → cả hai tên đều hỏng, tên mới A11', [phieuMoi(
    '\n## Bài thử cũ sửa\n- cong_cu/thu_c.js — đổi tên\n- cong_cu/thu_d.js — đổi tên\n'),
  ['doi ten', () => { git(G, 'mv', 'cong_cu/thu_c.js', 'cong_cu/thu_d.js'); viet(G, 'cong_cu/thu_d.js', XANH); for (const [f, nd] of Object.entries(moi)) viet(G, f, nd); }]],
  'ĐỎ', { che: 'chay', chua: ['bị PR xoá hoặc đổi tên', 'bài thử mới không được miễn', 'cong_cu/thu_d.js` XANH trên code gốc'] });
  ca('HOC-1 A7 chỉ có bài thử cũ được miễn, đổi code, không ## Bài thử đỏ → A12', [phieuMoi(MIEN),
    ['sua', { 'cong_cu/thu_c.js': XANH, 'server/a.js': 'module.exports = 5;\n' }]], 'ĐỎ', { che: 'chay', chua: [DONG_MIEN, 'A12'] });
  ca('HOC-1 K5 mục miễn đứng trước ## Bài thử đỏ → cả hai cùng đọc được', [phieuMoi(MIEN + '\n## Bài thử đỏ\nkhông — chỉ thêm ca hồi quy\n'),
    ['sua', { 'cong_cu/thu_c.js': XANH, 'server/a.js': 'module.exports = 5;\n' }]], 'ĐẠT', { chua: [DONG_MIEN, 'chỉ thêm ca hồi quy'], khong: ['dòng hỏng'] });
  // HOC-1 B4 — package.json là file luật: glob chung không mở được, ghi đúng tên thì được
  const goiMoi = '{ "name": "kho-thu", "private": true, "description": "b4", "scripts": { "test": "node kiem_tra_truoc_khi_giao.js" } }\n';
  ca('HOC-1 B4 package.json chỉ ghi glob chung *.json', [['PHIEU: X json', { 'viec/X/phieu.md': PHIEU.replace('- README.md', '- README.md\n- *.json') }],
    ['goi', { 'package.json': goiMoi, ...moi }]], 'ĐỎ', { che: 'tinh', chua: ['package.json` phải ghi ĐÚNG TÊN'] });
  ca('HOC-1 B4 K5 package.json ghi đúng tên', [['PHIEU: X json', { 'viec/X/phieu.md': PHIEU.replace('- README.md', '- README.md\n- package.json') }],
    ['goi', { 'package.json': goiMoi, ...moi }]], 'ĐẠT', { che: 'tinh' });

  // HOC-2 A3 (A16): mỗi bài đỏ hợp lệ trên gốc có dòng "SỐ CA <bài>: <N>" trong viec/<MÃ>/bang_chung_do.txt, N = số ca ở head
  const thuIn = (dong) => `console.log(${JSON.stringify(dong)});\n` + "process.exit(require('fs').existsSync('server/moi.js') ? 0 : 1);\n";
  const BC = (nd) => ({ 'viec/X/bang_chung_do.txt': nd });
  const MIEN_DO = '\n## Bài thử đỏ\nkhông — chỉ đổi chú thích\n';
  ca('HOC-2 A16 thêm 1 ca vào bài thử, giữ bằng chứng cũ (1 ca)', [['them ca', { 'cong_cu/thu_a.js': thuIn('thu: 2 đạt · 0 hỏng'), ...sv }]], 'ĐỎ',
    { che: 'chay', chua: ['[A16]', 'SỐ CA cong_cu/thu_a.js: 1', '2 ca ở head', 'khi chạy trên code đã vá'] });
  // Soát vòng 1: bài ĐỎ trên gốc in số ca khác trên head (dừng sớm / sập) — N lấy theo head, ghi số head thì qua (K5)
  ca('HOC-2 A16 K5 số ca trên gốc (2) khác trên head (3), bằng chứng ghi số head', [['a', { 'cong_cu/thu_a.js':
    "const v = require('fs').existsSync('server/moi.js');\nconsole.log(v ? '3 đạt · 0 hỏng' : '1 đạt · 1 hỏng');\nprocess.exit(v ? 0 : 1);\n",
    ...sv, ...BC('SỐ CA cong_cu/thu_a.js: 3\n') }]], 'ĐẠT', { che: 'chay' });
  // Soát của chat (fa7c18d): đột biến `n > ghi` sống — bớt ca sau khi ghi bằng chứng cũng phải đỏ
  ca('HOC-2 A16 bằng chứng ghi 2 ca, bài ở head chỉ có 1 ca (bớt ca sau khi ghi)', [['bot ca', { ...moi,
    ...BC('SỐ CA cong_cu/thu_a.js: 2\nSỐ CA cong_cu/thu_c.js: 1\n') }]], 'ĐỎ',
    { che: 'chay', chua: ['[A16]', 'SỐ CA cong_cu/thu_a.js: 2', '≠ 1 ca ở head'] });
  ca('HOC-2 A16 không có bang_chung_do.txt', [['xoa', { 'viec/X/bang_chung_do.txt': null, ...moi }]], 'ĐỎ',
    { che: 'chay', chua: ['[A16]', 'không có viec/X/bang_chung_do.txt'] });
  ca('HOC-2 A16 thiếu dòng SỐ CA của một bài đỏ', [['b', { 'cong_cu/thu_b.js': THU_HOP_LE, ...moi }]], 'ĐỎ',
    { che: 'chay', chua: ['[A16]', 'thiếu dòng "SỐ CA cong_cu/thu_b.js: <N>"'], khong: ['cong_cu/thu_a.js'] });
  ca('HOC-2 A16 bài đỏ không in dòng tổng', [['a', { 'cong_cu/thu_a.js': "process.exit(require('fs').existsSync('server/moi.js') ? 0 : 1);\n", ...sv }]],
    'ĐỎ', { che: 'chay', chua: ['[A16]', 'cong_cu/thu_a.js', 'không in dòng tổng'] });
  ca('HOC-2 A16 K5 dạng "N phép · M chỗ hỏng" kèm mã màu, bằng chứng khớp', [['a', { 'cong_cu/thu_a.js': thuIn('\x1b[32mthu: \x1b[1m3\x1b[0m phép · 0 chỗ hỏng\x1b[0m'),
    ...sv, ...BC('SỐ CA cong_cu/thu_a.js: 3\n') }]], 'ĐẠT', { che: 'chay' });
  ca('HOC-2 A16 K5 dạng "a/B ca người gác … · C phép khác", lấy dòng tổng CUỐI', [['a', { 'cong_cu/thu_a.js': "console.log('9 đạt · 9 hỏng');\n"
    + thuIn('thu_nguoi_gac: 5/5 ca người gác đúng mã · 2 phép khác'), ...sv, ...BC('SỐ CA cong_cu/thu_a.js: 7\n') }]], 'ĐẠT', { che: 'chay' });
  ca('HOC-2 A16 K5 phiếu miễn ## Bài thử đỏ → không đòi bằng chứng', [phieuMoi(MIEN_DO), ['xoa', { 'viec/X/bang_chung_do.txt': null, ...moi }]], 'ĐẠT');
  ca('HOC-2 A16 K5 bài thử cũ được miễn (xanh trên gốc) không cần dòng SỐ CA', [phieuMoi(MIEN),
    ['sua', { 'cong_cu/thu_c.js': XANH, ...moi, ...BC('SỐ CA cong_cu/thu_a.js: 1\n') }]], 'ĐẠT', { che: 'chay', chua: [DONG_MIEN] });
  // HOC-2 A4 (A17): mọi tên đột biến trong viec/<MÃ>/dot_bien.py có trong trang_thai.md (ranh giới: M2 ≠ M20)
  ca('HOC-2 A17 tên đột biến M2 chưa ghi (trang_thai chỉ có M20)', [['db', { 'viec/X/dot_bien.py': pyDB('VS-x', 'M2'),
    'viec/X/trang_thai.md': 'VS-x · M20\n' }]], 'ĐỎ', { che: 'tinh', chua: ['[A17]', 'chưa ghi vào viec/X/trang_thai.md: M2'], khong: ['M20'] });
  ca('HOC-2 A17 K5 tên có dấu cách, đủ trong trang_thai', [['db', { 'viec/X/dot_bien.py': pyDB('VS-x', 'M9 cai_dat bỏ phép'),
    'viec/X/trang_thai.md': 'VS-x\nM9 cai_dat bỏ phép → BẮT\n' }]], 'ĐẠT', { che: 'tinh' });
  ca('HOC-2 A17 K5 không có dot_bien.py, không đổi server/', [['xoa', { 'viec/X/dot_bien.py': null, 'README.md': 'a17\n' }]], 'ĐẠT', { che: 'tinh' });
  // HOC-2 A5 (A18): PR đổi server/ hoặc client/src/ (kể cả xoá) → dot_bien.py có ≥ 1 đột biến VS- (vá sai)
  ca('HOC-2 A18 đổi server/ mà không có dot_bien.py', [['sv', { 'viec/X/dot_bien.py': null, ...moi }]], 'ĐỎ',
    { che: 'tinh', chua: ['[A18]', 'VS-', 'server/moi.js'] });
  // Soát của chat (fa7c18d): đột biến `includes('VS')` sống — VS phải ở ĐẦU tên
  ca('HOC-2 A18 dot_bien.py chỉ có tên chứa VS ở giữa (M-VS-x, BV-VS-y)', [['sv', { 'viec/X/dot_bien.py': pyDB('M-VS-x', 'BV-VS-y'),
    'viec/X/trang_thai.md': 'M-VS-x · BV-VS-y\n', ...moi }]], 'ĐỎ', { che: 'tinh', chua: ['[A18]', 'không có tên nào mở đầu VS-'] });
  ca('HOC-2 A18 dot_bien.py chỉ có BV-', [['sv', { 'viec/X/dot_bien.py': pyDB('BV-x'), 'viec/X/trang_thai.md': 'BV-x\n', ...moi }]], 'ĐỎ',
    { che: 'tinh', chua: ['[A18]'] });
  ca('HOC-2 A18 đổi client/src/ cũng áp', [['cl', { 'viec/X/dot_bien.py': null, 'client/src/x.jsx': 'x\n', 'cong_cu/thu_a.js': THU_HOP_LE }]], 'ĐỎ',
    { che: 'tinh', chua: ['[A18]', 'client/src/x.jsx'] });
  ca('HOC-2 A18 xoá file server/ cũng áp', [['xoa', { 'viec/X/dot_bien.py': null, 'server/a.js': null, 'cong_cu/thu_a.js': THU_HOP_LE }]], 'ĐỎ',
    { che: 'tinh', chua: ['[A18]', 'server/a.js'] });
  ca('HOC-2 A18 K5 chỉ đổi cong_cu/ (không phải server/, client/src/)', [['cc', { 'viec/X/dot_bien.py': null,
    'cong_cu/khac.js': 'process.exit(0);\n', 'cong_cu/thu_a.js': THU_HOP_LE }]], 'ĐẠT', { che: 'tinh' });
  ca('HOC-2 A18 K5 (Q4) phiếu miễn ## Bài thử đỏ', [phieuMoi(MIEN_DO), ['sv', { 'viec/X/dot_bien.py': null,
    'server/a.js': '// chú thích\nmodule.exports = 1;\n' }]], 'ĐẠT', { chua: ['chỉ đổi chú thích'] });

  // A14 chế độ chay: cây đang đứng không phải head
  if (donVi('A14 HEAD ≠ head')) {
    const head = pr([['a', { 'README.md': 'chỉ tài liệu\n' }]]); // không bài thử: đột biến A14 cô lập được
    PR['A14 HEAD ≠ head'] = head;
    datVe(BASE);
    const k = goi('chay', head);
    chac('A14 chay: thư mục không đứng ở head → ĐỎ', !k.ok && k.ra.includes('CỔNG ĐỎ'), k.ra);
  }
  // tinh KHÔNG chạy code PR; chay thì có
  if (donVi('tách chế độ tinh / chay')) {
    const head = pr([['a', { 'cong_cu/thu_a.js': THU_HOP_LE, ...sv }]]);
    fs.rmSync(DAU, { force: true });
    const t = goi('tinh', head);
    chac('tách chế độ: tinh ĐẠT mà KHÔNG chạy bài thử / npm test của PR', t.ok && !fs.existsSync(DAU), t.ra);
    datVe(head);
    const c = goi('chay', head);
    chac('tách chế độ: chay có chạy bài thử + bộ kiểm (đối chứng)', c.ok && /x/.test(doc(DAU) || '') && /k/.test(doc(DAU) || ''), c.ra);
  }
  // tinh đọc phiếu qua git show: sửa phiếu trên đĩa mà không commit → cổng không thấy
  if (donVi('tinh đọc phiếu bằng git show')) {
    const head = pr([['ngoai', { 'docs/ngoai.md': 'x\n' }]]);
    viet(G, 'viec/X/phieu.md', PHIEU.replace('- README.md', '- README.md\n- docs/**'));
    const t = goi('tinh', head);
    chac('tinh đọc phiếu bằng git show: phiếu sửa trên đĩa (chưa commit) mở thêm phạm vi → vẫn ĐỎ', !t.ok && t.ra.includes('docs/ngoai.md'), t.ra);
  }

  // TU-CHAY-5 C1 (A19): trang_thai.md ở head có "HEAD ĐÃ KIỂM: <SHA>" không cũ hơn commit cuối đổi file ngoài viec/<MÃ>/
  // (trừ .claude/ và cong.yml — chủ quán cài sau lần kiểm). Mỗi ca phá đúng một vế; README.md: đổi ngoài viec/X mà không phải code (A12).
  const sha = () => git(G, 'rev-parse', 'HEAD');
  const R = (n) => ({ 'README.md': `a19 ${n}\n` });
  let c0 = null, c1 = null;
  const nho = (f) => () => { f(); git(G, 'add', '-A'); git(G, 'commit', '-q', '-m', 'buoc'); };
  const A19 = { che: 'tinh', kiem: false };
  ca('TU-CHAY-5 A19 thiếu dòng HEAD ĐÃ KIỂM', [['r', R(1)]], 'ĐỎ', { ...A19, chua: ['[A19]', 'thiếu dòng "HEAD ĐÃ KIỂM'] });
  ca('TU-CHAY-5 A19 SHA cũ hơn commit đổi code', [['r1', R(1)], ['k', () => ghiKiem(sha())], ['r2', R(2)]], 'ĐỎ',
    { ...A19, chua: ['[A19]', 'cũ hơn'] });
  ca('TU-CHAY-5 A19 SHA không thuộc PR (SHA gốc)', [['r', R(1)], ['k', () => ghiKiem(BASE)]], 'ĐỎ',
    { ...A19, chua: ['[A19]', 'không thuộc PR'] });
  ca('TU-CHAY-5 A19 K5 SHA = commit đổi code cuối', [['r', R(1)], ['k', () => ghiKiem(sha())]], 'ĐẠT', A19);
  ca('TU-CHAY-5 A19 K5 commit hồ sơ sau lần kiểm', [['r', R(1)], ['k', () => ghiKiem(sha())], ['ke', { 'viec/X/ke_hoach.md': 'sau\n' }]],
    'ĐẠT', A19);
  ca('TU-CHAY-5 A19 K5 "+ commit này" (chat soát thay: đổi code + trang_thai cùng commit)', [['r0', R(0)],
    ['r1', () => { ghiKiem(sha(), ' + commit này'); viet(G, 'README.md', 'a19 1\n'); }]], 'ĐẠT', A19);
  ca('TU-CHAY-5 A19 "+ commit này" ghi ở commit hồ sơ SAU commit code', [['r0', R(0)], ['r1', nho(() => { c0 = sha(); viet(G, 'README.md', 'x\n'); })],
    ['k', () => ghiKiem(c0, ' + commit này')]], 'ĐỎ', { ...A19, chua: ['[A19]', 'commit này'] });
  // đúng MỘT commit đổi code sau SHA, dòng xuất hiện ở chính commit đó, nhưng cha của nó là commit hồ sơ ≠ SHA ghi
  ca('TU-CHAY-5 A19 "+ commit này" cha sai', [['r0', R(0)], ['h', nho(() => { c0 = sha(); viet(G, 'viec/X/ke_hoach.md', 'h\n'); })],
    ['r2', () => { ghiKiem(c0, ' + commit này'); viet(G, 'README.md', 'c\n'); }]], 'ĐỎ', { ...A19, chua: ['[A19]', 'commit này'] });
  ca('TU-CHAY-5 A19 K5 PR chỉ hồ sơ viec/X/ → không áp', [['h', { 'viec/X/ke_hoach.md': 'k\n' }]], 'ĐẠT', A19);
  // máy sửa tu_chay/ (bản cài .claude/ lệch), ghi HEAD ĐÃ KIỂM, rồi chủ quán chạy cai_dat.sh → commit đổi .claude/ sau lần kiểm
  ca('TU-CHAY-5 A19 K5 chủ quán cài .claude/ sau lần kiểm', [
    ['m', () => viet(G, 'tu_chay/MAU_PHIEU.md', doc(path.join(G, 'tu_chay/MAU_PHIEU.md')) + 'x\n')], ['k', () => ghiKiem(sha())],
    ['cai_dat.sh', () => { const r = caiDat(); if (r.status !== 0) throw new Error(r.stderr + r.stdout); }]], 'ĐẠT', A19);
  // Soát vòng 2: kiểm lại sau soát → thêm dòng mới; cổng đọc dòng CUỐI (đọc dòng đầu thì đỏ oan)
  ca('TU-CHAY-5 A19 K5 hai dòng HEAD ĐÃ KIỂM: dòng đầu cũ, dòng cuối đúng', [['r1', R(1)], ['k1', () => ghiKiem(sha())], ['r2', R(2)],
    ['k2', () => ghiKiem(sha())]], 'ĐẠT', A19);
  // Soát vòng 2: chủ quán cài làm đổi cả .github/workflows/cong.yml (nguồn tu_chay/cong_github.yml đổi) sau lần kiểm
  ca('TU-CHAY-5 A19 K5 chủ quán cài đổi cả cong.yml sau lần kiểm', [
    ['PHIEU: X yml', { 'viec/X/phieu.md': PHIEU.replace('- README.md', '- README.md\n- tu_chay/cong_github.yml') }],
    ['y', () => { // cong_github.yml là code (A12) → kèm bài thử như mọi ca đổi code; ca chỉ phá vế A19
      viet(G, 'tu_chay/cong_github.yml', doc(path.join(G, 'tu_chay/cong_github.yml')) + '# a19\n');
      for (const [f, nd] of Object.entries(moi)) viet(G, f, nd);
    }], ['k', () => ghiKiem(sha())],
    ['cai_dat.sh', () => { const r = caiDat(); if (r.status !== 0) throw new Error(r.stderr + r.stdout); }]], 'ĐẠT', A19);
  const gopMain = () => {
    const cu = sha();
    git(G, 'checkout', '-q', '--detach', BASE);
    viet(G, 'tu_chay/mau/a.md', 'main mới\n'); git(G, 'add', '-A'); git(G, 'commit', '-q', '-m', 'main moi');
    const m = sha();
    git(G, 'checkout', '-q', '--detach', cu);
    git(G, 'merge', '-q', '--no-ff', '-m', 'gop main', m);
    c1 = sha();
  };
  ca('TU-CHAY-5 A19 gộp main SAU lần kiểm', [['r', R(1)], ['k', () => ghiKiem(sha())], ['gop', gopMain]], 'ĐỎ',
    { ...A19, chua: ['[A19]', 'cũ hơn'] });
  ca('TU-CHAY-5 A19 K5 SHA = commit gộp main', [['r', R(1)], ['gop', gopMain], ['k', () => ghiKiem(c1)]], 'ĐẠT', A19);
  // TU-CHAY-5 C2 (A16 thêm, chủ quán chốt Q5): số CA trên gốc ≠ ở head → CẢNH BÁO (không đỏ). Chỉ so phần số ca:
  // "a đạt · b hỏng" → a + b; "x/B ca người gác" → B (bỏ "phép khác"); "N phép · M chỗ hỏng" không tách được số ca → không so.
  const hai = (goc, head) => `const v = require('fs').existsSync('server/moi.js');\nconsole.log(v ? ${JSON.stringify(head)} : ${JSON.stringify(goc)});\n`
    + 'process.exit(v ? 0 : 1);\n';
  const C2 = (ten, goc, head, n, mong) => ca('TU-CHAY-5 C2 ' + ten, [['a', { 'cong_cu/thu_a.js': hai(goc, head), ...sv,
    ...BC(`SỐ CA cong_cu/thu_a.js: ${n}\n`) }]], 'ĐẠT', { che: 'chay', ...mong });
  C2('gốc 2 ca, head 3 ca → cảnh báo nêu cả hai số', '1 đạt · 1 hỏng', '3 đạt · 0 hỏng', 3,
    { chua: ['CẢNH BÁO A16', 'cong_cu/thu_a.js', 'gốc in 2 ca', '3 ca ở head'] });
  C2('K5 gốc 3 ca, head 3 ca → không cảnh báo', '1 đạt · 2 hỏng', '3 đạt · 0 hỏng', 3, { khong: ['CẢNH BÁO'] });
  C2('K5 gốc không in dòng tổng → không cảnh báo', 'sập giữa chừng', '3 đạt · 0 hỏng', 3, { khong: ['CẢNH BÁO'] });
  C2('K5 dạng "phép · chỗ hỏng" không tách được số ca → không so', 'thu: 2 phép · 1 chỗ hỏng', 'thu: 3 phép · 0 chỗ hỏng', 3,
    { khong: ['CẢNH BÁO'] });
  C2('dạng người gác: ca gốc 7 ≠ ca head 8 → cảnh báo', 'thu: 5/7 ca người gác đúng mã · 2 phép khác',
    'thu: 8/8 ca người gác đúng mã · 3 phép khác', 11, { chua: ['CẢNH BÁO A16', 'gốc in 7 ca', '8 ca ở head'] });
  // Soát vòng 3: ba vế của soCa(…, true) mà sáu ca trên không giết — bỏ mã màu · dòng tổng CUỐI · dạng phép → không so
  C2('gốc in kèm mã màu → vẫn đọc được số ca, cảnh báo', '\x1b[32mthu: \x1b[1m1\x1b[0m đạt · 1 hỏng\x1b[0m', '3 đạt · 0 hỏng', 3,
    { chua: ['CẢNH BÁO A16', 'gốc in 2 ca'] });
  C2('gốc in hai dòng tổng → lấy dòng CUỐI', '9 đạt · 9 hỏng\n1 đạt · 1 hỏng', '3 đạt · 0 hỏng', 3,
    { chua: ['CẢNH BÁO A16', 'gốc in 2 ca'], khong: ['gốc in 18 ca'] });
  C2('K5 gốc in dòng "đạt · hỏng" rồi dòng "phép · chỗ hỏng" (cuối) → không so', '1 đạt · 1 hỏng\nthu: 2 phép · 1 chỗ hỏng', '3 đạt · 0 hỏng',
    3, { khong: ['CẢNH BÁO'] });
  C2('K5 dạng người gác: chỉ số phép khác đổi → không cảnh báo', 'thu: 5/8 ca người gác đúng mã · 2 phép khác',
    'thu: 8/8 ca người gác đúng mã · 3 phép khác', 11, { khong: ['CẢNH BÁO'] });
  // ═══ TU-CHAY-6 A1 · git KHÔNG CHẠY ĐƯỢC (bị giết / không có) → blob() ném "git cat-file hỏng", cổng in MỘT dòng ✗ nêu lý do,
  // không "Received null" (gốc: blob trả null → writeFileSync(null) ở chỗ ghi bài thử vào cây gốc → TypeError). File KHÔNG CÓ ở sha (128) vẫn null.
  const A1_PR = [['them moi', { 'cong_cu/thu_a.js': THU_HOP_LE, ...sv }]];
  ca('TU-CHAY-6 A1 git giả tự giết ở cat-file cong_cu/thu_a.js (chế độ chay — chỗ ghi bài thử vào cây gốc)', A1_PR, 'ĐỎ',
    { che: 'chay', env: gitGia('^cat-file blob [^ ]+:cong_cu/thu_a[.]js$'), chua: ['cong_cu/thu_a.js'], khong: ['Received null'], soLyDo: 1 });
  ca('TU-CHAY-6 A1 git giả tự giết ở cat-file tu_chay/cau_hinh.json (chế độ tinh — A8 đọc cấu hình, ném không bị try/catch nuốt)', A1_PR, 'ĐỎ',
    { che: 'tinh', env: gitGia('^cat-file blob [^ ]+:tu_chay/cau_hinh[.]json$'), chua: ['tu_chay/cau_hinh.json'], soLyDo: 1 });
  // Chỗ CHỈ đọc qua try/catch (A8 đọc .claude/settings.json): lỗi git phải ném ra thành [CONG], không bị nuốt thành [A8] "mất hook người gác"
  ca('TU-CHAY-6 A1 git giả tự giết ở cat-file .claude/settings.json (chế độ tinh — chỉ A8 đọc, qua try/catch) → một dòng ✗ [CONG], không [A8]', A1_PR, 'ĐỎ',
    { che: 'tinh', env: gitGia('^cat-file blob [^ ]+:[.]claude/settings[.]json$'), chua: ['.claude/settings.json'], khong: ['[A8]'], soLyDo: 1 });
  // A1b: git archive (dựng cây gốc, không đường dẫn) hỏng → gốc dựng cây RỖNG, bài thử đỏ trên cây rỗng được tính "đỏ hợp lệ" → cổng ĐẠT oan
  ca('TU-CHAY-6 A1b git giả tự giết ở archive không đường dẫn (dựng cây gốc) → cổng ĐỎ nêu "git archive", không ĐẠT oan', A1_PR, 'ĐỎ',
    { che: 'chay', env: gitGia('^archive --format=tar [^ ]+$'), chua: ['git archive'], soLyDo: 1 });
  // ═══ TU-CHAY-10 A20 · phiếu có "## Soát bảo mật": dòng đầu không rỗng bắt đầu có / không; "có" → dòng CUỐI "SOÁT BẢO MẬT:" của
  // trang_thai.md ở head phải là "ĐẠT" (skill bước 8b). Phiếu không có mục → không kiểm (mọi ca ở trên). PR chỉ hồ sơ viec/X/ → mỗi ca
  // chỉ phá đúng A20 (A12/A18/A19 không áp — K3).
  const BM = (dau, tt) => [phieuMoi(`\n## Soát bảo mật\n${dau}\n`), ['tt', { 'viec/X/trang_thai.md': 'đột biến: VS-x\n' + tt }]];
  const DAT = 'SOÁT BẢO MẬT: ĐẠT\n', KDAT = 'SOÁT BẢO MẬT: KHÔNG ĐẠT — 2\n';
  const DO20 = (che, ...chua) => ({ che, chua: ['[A20]', ...chua], soLyDo: 1 });
  ca('TU-CHAY-10 A20 có + trang_thai thiếu dòng (tinh)', BM('có — webhook', ''), 'ĐỎ', DO20('tinh', 'SOÁT BẢO MẬT: ĐẠT'));
  ca('TU-CHAY-10 A20 có + trang_thai thiếu dòng (chay)', BM('có — webhook', ''), 'ĐỎ', DO20('chay', 'SOÁT BẢO MẬT: ĐẠT'));
  ca('TU-CHAY-10 A20 có + KHÔNG ĐẠT', BM('có — tiền', KDAT), 'ĐỎ', DO20('tinh', 'SOÁT BẢO MẬT: ĐẠT'));
  ca('TU-CHAY-10 A20 K5 có + ĐẠT', BM('có — tiền', DAT), 'ĐẠT');
  ca('TU-CHAY-10 A20 ĐẠT rồi lần soát sau KHÔNG ĐẠT → dòng cuối thắng', BM('có — tiền', DAT + KDAT), 'ĐỎ', DO20('tinh'));
  ca('TU-CHAY-10 A20 K5 KHÔNG ĐẠT rồi soát lại ĐẠT', BM('có — tiền', KDAT + DAT), 'ĐẠT', { che: 'tinh' });
  ca('TU-CHAY-10 A20 giá trị lạ', BM('chưa rõ — xem sau', DAT), 'ĐỎ', DO20('tinh', 'có hoặc không'));
  ca('TU-CHAY-10 A20 chữ dính "cóthể"', BM('cóthể', DAT), 'ĐỎ', DO20('tinh', 'có hoặc không'));
  ca('TU-CHAY-10 A20 mục rỗng tới tiêu đề kế', [phieuMoi('\n## Soát bảo mật\n\n## Cấm\n- có\n'),
    ['tt', { 'viec/X/trang_thai.md': 'đột biến: VS-x\n' + DAT }]], 'ĐỎ', DO20('tinh', 'có hoặc không'));
  // Soát vòng 1: tiêu đề lệch chữ từng bị coi là "không có mục" → bỏ qua im lặng (cổng mở cửa). Mỗi ca chỉ lệch tiêu đề (có + ĐẠT).
  for (const td of ['## Soát Bảo Mật', '### Soát bảo mật', '## Soát bảo mật: có — tiền']) {
    ca(`TU-CHAY-10 A20 tiêu đề lệch "${td}"`, [phieuMoi(`\n${td}\ncó — tiền\n`), ['tt', { 'viec/X/trang_thai.md': 'đột biến: VS-x\n' + DAT }]],
      'ĐỎ', DO20('tinh', 'phải viết đúng "## Soát bảo mật"'));
  }
  // Soát vòng 2: hai tiêu đề đúng dạng — cổng từng lấy cái ĐẦU ("không") rồi bỏ qua cái sau ("có") → phải đỏ, chỉ được MỘT mục
  ca('TU-CHAY-10 A20 hai tiêu đề ## Soát bảo mật (đầu không, sau có)', [phieuMoi('\n## Soát bảo mật\nkhông — x\n\n## Soát bảo mật\ncó — tiền\n'),
    ['tt', { 'viec/X/trang_thai.md': 'đột biến: VS-x\n' }]], 'ĐỎ', DO20('tinh', 'chỉ được MỘT mục ## Soát bảo mật', 'xoá tiêu đề thừa'));
  ca('TU-CHAY-10 A20 K5 không — …, trang_thai không có dòng', BM('không — chỉ sửa khung', ''), 'ĐẠT');
  ca('TU-CHAY-10 A20 K5 "- Có — tiền" (gạch đầu dòng, hoa) + ĐẠT', BM('- Có — tiền', DAT), 'ĐẠT', { che: 'tinh' });
  ca('TU-CHAY-10 A20 K5 PR thêm mục ban_cai lenh_soat_bao_mat.md + nguồn + chủ quán đã cài', [['PHIEU: X lenh', { 'viec/X/phieu.md':
    PHIEU.replace('- tu_chay/lenh_moi.md', '- tu_chay/lenh_moi.md\n- tu_chay/lenh_soat_bao_mat.md') }], ['ban', () => {
    const DICH = '.claude/commands/soat-bao-mat.md';
    doiCH((ch) => { if (!ch.ban_cai.some((c) => c[1] === DICH)) ch.ban_cai.push(['lenh_soat_bao_mat.md', DICH]); })();
    viet(G, 'tu_chay/lenh_soat_bao_mat.md', (doc(path.join(G, 'tu_chay/lenh_soat_bao_mat.md')) || '') + 'lệnh soát bảo mật\n');
    viet(G, 'cong_cu/thu_a.js', THU_HOP_LE); viet(G, 'server/moi.js', 'module.exports = 2;\n');
    caiLai();
  }]], 'ĐẠT');

  // Đột biến: tắt từng kiểm → ca chặn tương ứng thành ĐẠT (nghĩa là bài thử ở trên bắt được kiểm đó)
  let mod = null;
  try { mod = require(CONG); } catch (e) { chac('nạp được tu_chay/cong.js', false, e.message); }
  const DB = [['A6', 'A6 file ngoài phạm vi', 'tinh'], ['A7', 'A7 phiếu đổi ở commit thường', 'tinh'],
    ['A8', 'A8 sửa tay .claude/ lệch kết quả cai_dat.js', 'chay'], ['A9', 'A9 keep-alive.yml đổi', 'tinh'],
    ['A10', 'A10 file cấm TIEN_DO_X.json', 'tinh'], ['A11', 'A11 bài thử mới XANH trên gốc', 'chay'],
    ['A11', 'A11 bài thử mới luôn đỏ (đỏ cả trên code PR)', 'chay'], ['A8', 'A8 tĩnh: sửa tay .claude/tu_chay/PHIEN_BAN', 'tinh'],
    ['A8', 'A8 xoá cai_dat.js (chế độ chay)', 'chay'],
    ['A8', 'A8 tĩnh: hook người gác bị vô hiệu (matcher lạ, bỏ || exit 2) nhưng còn chuỗi đường dẫn', 'tinh'],
    ['A8', 'A8 tĩnh: thiếu deny Edit(./.github/**)', 'tinh'], ['A8', 'A8 tĩnh: thiếu deny Edit(./.claude/**)', 'tinh'],
    ['A8', 'A8 tĩnh: PR nới muc_gac (matcher Bash) và sửa tay settings + bản cài cho khớp', 'tinh'],
    ['A8', 'A8 tĩnh: chỉ xoá tu_chay/cai_dat.js (cong.yml, settings giữ đúng)', 'tinh'],
    ['A8', 'A8 tĩnh: xoá tu_chay/cai_dat.sh', 'tinh'], ['A8', 'A8 tĩnh: thêm .claude/commands/la.md (không do trình cài quản)', 'tinh'],
    ['A12', 'A12 đổi code, không bài thử, không miễn', 'tinh'], ['A13', 'A13 npm test đỏ', 'chay'], ['A13', 'KHUNG-GIO-2 A13 bỏ chạy trùng: bản nhanh đỏ → --day-du đỏ, MỘT lý do', 'chay'],
    ['A14', 'A14 HEAD ≠ head', 'chay'],
    ['A16', 'HOC-2 A16 thêm 1 ca vào bài thử, giữ bằng chứng cũ (1 ca)', 'chay'], ['A16', 'HOC-2 A16 bài đỏ không in dòng tổng', 'chay'],
    ['A17', 'HOC-2 A17 tên đột biến M2 chưa ghi (trang_thai chỉ có M20)', 'tinh'],
    ['A18', 'HOC-2 A18 đổi server/ mà không có dot_bien.py', 'tinh'], ['A18', 'HOC-2 A18 đổi client/src/ cũng áp', 'tinh'],
    ['A19', 'TU-CHAY-5 A19 thiếu dòng HEAD ĐÃ KIỂM', 'tinh'], ['A19', 'TU-CHAY-5 A19 SHA cũ hơn commit đổi code', 'tinh'],
    ['A19', 'TU-CHAY-5 A19 SHA không thuộc PR (SHA gốc)', 'tinh'],
    ['A19', 'TU-CHAY-5 A19 "+ commit này" ghi ở commit hồ sơ SAU commit code', 'tinh'],
    ['A19', 'TU-CHAY-5 A19 "+ commit này" cha sai', 'tinh'], ['A19', 'TU-CHAY-5 A19 gộp main SAU lần kiểm', 'tinh'],
    ['A20', 'TU-CHAY-10 A20 có + trang_thai thiếu dòng (tinh)', 'tinh'], ['A20', 'TU-CHAY-10 A20 có + trang_thai thiếu dòng (chay)', 'chay'],
    ['A20', 'TU-CHAY-10 A20 giá trị lạ', 'tinh'], ['A20', 'TU-CHAY-10 A20 tiêu đề lệch "## Soát Bảo Mật"', 'tinh'],
    ['A20', 'TU-CHAY-10 A20 hai tiêu đề ## Soát bảo mật (đầu không, sau có)', 'tinh']];
  // Gọi thẳng cong() với môi trường envSach() (giữ PATH như khi gọi cổng làm tiến trình con); cong() ném → kết quả ĐỎ, không sập cả bài
  // (TU-CHAY-6: blob ném nhầm 128). envSach() đọc process.env → gọi TRƯỚC khi xoá (soát vòng 1: gọi sau thì mất PATH, TMPDIR…).
  const congMod = (o) => {
    const moi = envSach(), cu = { ...process.env };
    for (const k of Object.keys(process.env)) delete process.env[k];
    Object.assign(process.env, moi);
    try { return mod.cong({ thuMuc: G, base: BASE, nhanh: 'viec/X', ...o }); }
    catch (e) { return { ok: false, lyDo: ['cong() văng lỗi: ' + e.message], ghi: [] }; }
    finally {
      for (const k of Object.keys(process.env)) delete process.env[k];
      Object.assign(process.env, cu);
    }
  };
  if (mod && typeof mod.cong === 'function') {
    for (const [ma, ten, cheDo] of DB) {
      if (CUA[ten] === false) continue; // ca thuộc phần khác — phần đó chạy đột biến của nó
      if (!PR[ten]) { chac(`đột biến ${ma}: thiếu ca "${ten}"`, false); continue; }
      if (ma === 'A14') datVe(BASE); else datVe(PR[ten]);
      const kq = congMod({ cheDo, head: PR[ten], tat: new Set([ma]) });
      chac(`đột biến tắt ${ma} → ca "${ten}" thành ĐẠT (bài thử bắt được kiểm ${ma})`, !!kq && kq.ok === true, kq && kq.lyDo.join(' | '));
    }
  } else chac('cong.js xuất hàm cong({ cheDo, thuMuc, base, head, nhanh, tat })', false);
  // KHUNG-GIO-2: lệnh A13 quá trần → lý do nói rõ "quá trần N s" (bộ kiểm chỉ in lúc xong — bị giết là đầu ra rỗng). Trần nhỏ qua tham số
  // tranA13 (CHỈ bài thử dùng, như tat); bộ kiểm giả ghi PATH rồi ngủ 8 s. Gốc bỏ qua tranA13 (trần 900 s) → ĐẠT → ca đỏ.
  if (donVi('KHUNG-GIO-2 A13 quá trần') && mod && typeof mod.cong === 'function') {
    const P_PATH = path.join(TAM, 'path_a13');
    const head = pr([['cham', { 'cong_cu/thu_a.js': THU_HOP_LE, ...sv, 'kiem_tra_truoc_khi_giao.js':
      `require('fs').writeFileSync(${JSON.stringify(P_PATH)}, String(process.env.PATH));\n`
      + 'Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 8000);\n' }]]);
    datVe(head);
    fs.rmSync(P_PATH, { force: true });
    const kq = congMod({ cheDo: 'chay', head, tranA13: 2 });
    // soát vòng 1: congMod từng xoá process.env TRƯỚC khi gọi envSach() → lệnh A13 chạy không có PATH (node lấy theo PATH mặc định của bash)
    chac('KHUNG-GIO-2 congMod: lệnh A13 chạy với PATH của bài thử (envSach giữ PATH)', doc(P_PATH) === envSach().PATH, `${doc(P_PATH)} ≠ ${envSach().PATH}`);
    const ly = kq.lyDo.join(' | ');
    chac('KHUNG-GIO-2 A13 quá trần: ĐỎ, đúng MỘT lý do "`node kiem_tra_truoc_khi_giao.js --day-du` quá trần 2 s"', !kq.ok && kq.lyDo.length === 1
      && ly.startsWith('[A13] `node kiem_tra_truoc_khi_giao.js --day-du` quá trần 2 s — '), ly);
    chac('KHUNG-GIO-2 A13 quá trần: dòng thời gian "A13 … : M s / trần 2 s"',
      (kq.ghi || []).some((g) => /^A13 `node kiem_tra_truoc_khi_giao\.js --day-du`: [2-4] s \/ trần 2 s$/.test(g)), (kq.ghi || []).join(' | '));
  }

  // Dùng lại hàm của người gác (K4), lấy cấu hình + người gác từ thư mục của chính cổng (= BASE trên GitHub)
  if (donVi('cong.js dùng lại người gác, cấu hình BASE')) {
    const src = doc(CONG) || '';
    chac('cong.js dùng lại xetPhamVi / khop / phamViTuChu của nguoi_gac.js, không tự viết globRe',
      /require\(path\.join\(__dirname, 'nguoi_gac\.js'\)\)/.test(src) && /xetPhamVi\(/.test(src) && /phamViTuChu\(/.test(src)
      && !/function globRe|new RegExp\(/.test(src));
    chac('cong.js đọc cau_hinh.json từ __dirname (BASE), không từ thư mục PR', /path\.join\(__dirname, 'cau_hinh\.json'\)/.test(src)
      && !/thuMuc, 'tu_chay', 'cau_hinh/.test(src));
  }
}

// ═══ B · tu_chay/cong_github.yml ═══════════════════════════════════════════
const SHA40 = /^[0-9a-f]{40}$/;
function khoiJob(t) { // { tên: chuỗi khối }
  const i = t.search(/^jobs:\s*$/m);
  if (i < 0) return {};
  const ra = {};
  let ten = null;
  for (const d of t.slice(i).split('\n').slice(1)) {
    const m = /^ {2}([\w-]+):\s*$/.exec(d);
    if (m) { ten = m[1]; ra[ten] = ''; } else if (/^\S/.test(d)) break; else if (ten) ra[ten] += d + '\n';
  }
  return ra;
}
const cacBuoc = (job) => job.split(/^ {6}- /m).slice(1);
function chayCua(buoc) { // nội dung run: (một dòng hoặc khối |)
  const m = /^ {8}run: \|\s*\n((?: {10}.*\n?)*)/m.exec(buoc) || /^ {8}run: (.+)$/m.exec(buoc);
  return m ? m[1].replace(/^ {10}/gm, '') : null;
}
function kiemYml(t) {
  const loi = [];
  const L = (ma, ghi) => loi.push(ma + ' ' + ghi);
  const on = (/^on:\s*\n((?:\s+.*\n)*)/m.exec(t) || [])[1] || '';
  if (!/^ {2}pull_request_target:\s*$/m.test(on) || on.split('\n').filter((d) => /^ {2}\S/.test(d)).length !== 1) L('B1', 'trigger phải đúng một: pull_request_target');
  if (!/^ {4}branches: \[main\]\s*$/m.test(on)) L('B1', 'branches phải là [main]');
  if (!/^ {4}types: \[opened, synchronize, reopened\]\s*$/m.test(on)) L('B1', 'types phải là [opened, synchronize, reopened]');
  if (!/^permissions:\s*\n {2}contents: read\s*\n(?!\s)/m.test(t) || (t.match(/permissions:/g) || []).length !== 1) L('B3', 'permissions chỉ contents: read, một chỗ');
  if (/write/.test(t.replace(/^\s*#.*$/gm, ''))) L('B3', 'không quyền write');
  if (/secrets\./.test(t)) L('B3', 'không dùng secrets.');
  if (/^\s+cache:/m.test(t)) L('B3', 'không cache');
  if (/allow-unsafe-pr-checkout/.test(t)) L('B3', 'không allow-unsafe-pr-checkout');
  for (const m of t.matchAll(/uses: (\S+)/g)) {
    const [ten, sha] = m[1].split('@');
    if (!/^actions\/(checkout|setup-node)$/.test(ten) || !SHA40.test(sha || '')) L('B3', 'action phải actions/* ghim SHA 40 ký tự: ' + m[1]);
  }
  const jobs = khoiJob(t);
  if (JSON.stringify(Object.keys(jobs)) !== '["cong","cong-chay"]') L('B4', 'đúng hai job cong, cong-chay: ' + Object.keys(jobs));
  for (const [ten, job] of Object.entries(jobs)) {
    if (!/^ {4}runs-on: ubuntu-24\.04\s*$/m.test(job)) L('Q3', ten + ': runs-on ubuntu-24.04');
    const phut = ten === 'cong-chay' ? PHUT_CONG_CHAY : 20;   // cong (tĩnh, < 1 phút) giữ 20
    if (!new RegExp(`^ {4}timeout-minutes: ${phut}\\s*$`, 'm').test(job)) L('Q3', ten + ': timeout-minutes ' + phut);
    if (/^ {4}(if|needs|continue-on-error|strategy):/m.test(job)) L('B4', ten + ': không if / needs / continue-on-error ở mức job');
    const b = cacBuoc(job);
    const cua = b[0] && chayCua(b[0]);
    if (!b[0] || !/^name: Chặn PR từ fork/.test(b[0]) || !/HEAD_REPO: \$\{\{ github\.event\.pull_request\.head\.repo\.full_name \}\}/.test(b[0])
      || !/BASE_REPO: \$\{\{ github\.repository \}\}/.test(b[0]) || !cua || !/exit 1/.test(cua)) L('A15', ten + ': bước đầu phải chặn PR từ fork');
    const co = b.filter((x) => /uses: actions\/checkout@/.test(x));
    const goc = co.find((x) => /^ {10}path: goc\s*$/m.test(x));
    const prb = co.find((x) => /^ {10}path: pr\s*$/m.test(x));
    if (co.length !== 2 || !goc || !prb) L('B2', ten + ': đúng hai checkout path goc và pr');
    if (co.some((x) => !/^ {10}persist-credentials: false\s*$/m.test(x))) L('B3', ten + ': mọi checkout persist-credentials: false');
    if (goc && /^ {10}(ref|repository):/m.test(goc)) L('B2', ten + ': checkout goc không có ref/repository (= commit cuối main)');
    if (prb && !/^ {10}ref: \$\{\{ github\.event\.pull_request\.head\.sha \}\}\s*$/m.test(prb)) L('B2', ten + ': checkout pr ref = head.sha');
    const sn = b.filter((x) => /uses: actions\/setup-node@/.test(x));
    if (sn.length !== 1 || !/^ {10}node-version: 22\s*$/m.test(sn[0]) || !/^ {10}package-manager-cache: false\s*$/m.test(sn[0])) {
      L('Q3', ten + ': một setup-node, node-version 22, package-manager-cache: false');
    }
    const cuoi = b[b.length - 1] || '';
    const cheDo = ten === 'cong' ? 'tinh' : 'chay';
    if ((chayCua(cuoi) || '').trim() !== `node goc/tu_chay/cong.js ${cheDo} pr "$BASE" "$HEAD_SHA" "$NHANH"`) L('B2', ten + ': bước cuối chạy cong.js ' + cheDo + ' lấy từ goc');
    if (!/BASE: \$\{\{ github\.event\.pull_request\.base\.sha \}\}/.test(cuoi) || !/HEAD_SHA: \$\{\{ github\.event\.pull_request\.head\.sha \}\}/.test(cuoi)
      || !/NHANH: \$\{\{ github\.event\.pull_request\.head\.ref \}\}/.test(cuoi)) L('B2', ten + ': env BASE / HEAD_SHA / NHANH');
    for (const x of b) if (/\$\{\{/.test(chayCua(x) || '')) L('B-CHEN', ten + ': không ${{ }} trong run:');
  }
  return loi;
}
// KHUNG-GIO-1 (chủ quán cho phép 07.12): cong-chay 30 phút. KHUNG-GIO-2 (chủ quán đồng ý 22.12): trần MỘT lệnh A13 ở cong.js 1800 s,
// cong-chay = trần + 15 phút (npm ci, cai_dat, bài thử A11 trên gốc + PR) — so BẰNG (hằng số tất định); số phút SUY RA từ trần (soát vòng 1).
const TRAN_A13 = 1800, PHUT_CONG_CHAY = TRAN_A13 / 60 + 15;
const kiemTran = (src) => [[`const TRAN_LENH_A13_GIAY = ${TRAN_A13};`, 'hằng số TRAN_LENH_A13_GIAY'],
  ['tranA13 = TRAN_LENH_A13_GIAY', 'tham số tranA13 mặc định = hằng số'], ['{ cwd: thuMuc, timeout: tranA13 * 1000 }', 'lệnh A13 chạy với trần tranA13']]
  .filter(([c]) => !src.includes(c)).map(([, t]) => t);
function baiYml() {
  const t = doc(path.join(__dirname, 'cong_github.yml'));
  chac('B có tu_chay/cong_github.yml', t !== null);
  if (t === null) return;
  const loi = kiemYml(t);
  chac('B1–B4, Q3: kiemYml trên file thật không có lỗi', loi.length === 0, loi.join(' | '));
  const DB = [
    [/^ {2}pull_request_target:/m, '  pull_request:', 'B1'], ['on:\n', 'on:\n  push:\n', 'B1'], [', reopened]', ']', 'B1'],
    ['branches: [main]', 'branches: [main, dev]', 'B1'],
    ['contents: read', 'contents: write', 'B3'], ['  contents: read\n', '  contents: read\n  pull-requests: write\n', 'B3'],
    ['persist-credentials: false', 'persist-credentials: true', 'B3'], ['package-manager-cache: false', 'package-manager-cache: true', 'B3|Q3'],
    ['          node-version: 22\n', '          node-version: 22\n          cache: npm\n', 'B3'],
    ['          path: pr\n', '          path: pr\n          allow-unsafe-pr-checkout: true\n', 'B3'],
    [/actions\/checkout@[0-9a-f]{40}/, 'actions/checkout@v7', 'B3'], [/actions\/setup-node@[0-9a-f]{40}/, 'someone/setup-node@' + 'a'.repeat(40), 'B3'],
    ['BASE_REPO: ${{ github.repository }}', 'BASE_REPO: ${{ github.repository }}\n          T: ${{ secrets.X }}', 'B3'],
    ['ref: ${{ github.event.pull_request.head.sha }}', 'ref: ${{ github.event.pull_request.head.ref }}', 'B2'],
    ['node goc/tu_chay/cong.js tinh', 'node pr/tu_chay/cong.js tinh', 'B2'],
    ['          path: goc\n', '          path: goc\n          ref: main\n', 'B2'],
    ['    runs-on: ubuntu-24.04\n', '    runs-on: ubuntu-24.04\n    if: false\n', 'B4'],
    ['  cong-chay:', '  cong-khac:', 'B4'],
    [/ {6}- name: Chặn PR từ fork[\s\S]*?(?= {6}- name:)/, '', 'A15'],
    ['runs-on: ubuntu-24.04', 'runs-on: ubuntu-latest', 'Q3'], ['timeout-minutes: 20', 'timeout-minutes: 60', 'Q3'], ['timeout-minutes: 45', 'timeout-minutes: 60', 'Q3'], ['timeout-minutes: 45', 'timeout-minutes: 20', 'Q3'],
    ['timeout-minutes: 45', 'timeout-minutes: 30', 'Q3'],
    ['node-version: 22', 'node-version: 20', 'Q3'],
    ['"$NHANH"', '"${{ github.event.pull_request.head.ref }}"', 'B-CHEN|B2'],
  ];
  for (const [tim, thay, ma] of DB) {
    const d = t.replace(tim, thay);
    const l = kiemYml(d);
    chac(`B6 đột biến ${String(tim).slice(0, 40)} → ${String(thay).slice(0, 30)} bị bắt (${ma})`, d !== t
      && l.some((x) => ma.split('|').includes(x.split(' ')[0])), d === t ? 'đột biến không đổi gì' : l.join(' | '));
  }
  // KHUNG-GIO-2: trần A13 trong cong.js (giá trị + chỗ dùng) — đột biến đưa trần cũ / số viết thẳng trở lại phải bị bắt
  const sc = doc(CONG) || '';
  chac(`KHUNG-GIO-2 trần A13: cong.js TRAN_LENH_A13_GIAY = ${TRAN_A13}, là mặc định của tranA13, lệnh A13 chạy với nó`, kiemTran(sc).length === 0, kiemTran(sc).join(' | '));
  for (const [tim, thay] of [[`TRAN_LENH_A13_GIAY = ${TRAN_A13};`, 'TRAN_LENH_A13_GIAY = 900;'], ['timeout: tranA13 * 1000 }', 'timeout: 900000 }'],
    ['tranA13 = TRAN_LENH_A13_GIAY', 'tranA13 = 900']]) {
    const d = sc.replace(tim, thay);
    chac(`KHUNG-GIO-2 trần A13: đột biến ${tim} → ${thay} bị bắt`, d !== sc && kiemTran(d).length === 1, d === sc ? 'đột biến không đổi gì' : kiemTran(d).join(' | '));
  }
  // A15 chạy thật: bước chặn fork của từng job
  for (const [ten, job] of Object.entries(khoiJob(t))) {
    const cua = chayCua(cacBuoc(job)[0] || '') || 'exit 0';
    const r1 = spawnSync('bash', ['-c', cua], { env: { PATH: process.env.PATH, HEAD_REPO: 'ke-la/pos', BASE_REPO: 'pos-tuquyduong/pos' }, encoding: 'utf8' });
    const r2 = spawnSync('bash', ['-c', cua], { env: { PATH: process.env.PATH, HEAD_REPO: 'pos-tuquyduong/pos', BASE_REPO: 'pos-tuquyduong/pos' }, encoding: 'utf8' });
    chac(`A15 ${ten}: PR từ fork → bước đầu thoát ĐỎ; cùng kho → qua`, r1.status !== 0 && r2.status === 0, `${r1.status}/${r2.status}`);
  }
  // B5: keep-alive.yml không đổi một byte (băm lúc lập TU-CHAY-3, 01.10.2026)
  const ka = path.join(__dirname, '..', '.github', 'workflows', 'keep-alive.yml');
  let bam = '';
  try { bam = crypto.createHash('sha256').update(fs.readFileSync(ka)).digest('hex'); } catch {}
  chac('B5 keep-alive.yml không đổi byte nào', bam === 'b68d4b9453f7607bb44e5306f5af6920e7f988555a08899da28da9a380492ff5', bam);
}

// ═══ HOC-2 A2 · mỗi khoá của cau_hinh.json có người đọc ═══════════════════════
// NGUOI_DOC: khoá → các file CODE đọc nó; mỗi file phải còn nhắc tên khoá (từ nguyên, bỏ dòng chú thích // của .js).
// TAI_LIEU: khoá chỉ đọc bằng mắt trong tài liệu (skill bước 8). Khoá không ở bảng nào = không ai đọc → xoá khỏi cấu hình.
const NGUOI_DOC = { lenh_bai_thu: ['tu_chay/cong.js'], lenh_kiem_day_du: ['tu_chay/cong.js'], thu_muc_bai_thu: ['tu_chay/cong.js'],
  file_cam: ['tu_chay/nguoi_gac.js', 'tu_chay/cong.js'], file_luat: ['tu_chay/nguoi_gac.js'], file_bi_mat: ['tu_chay/nguoi_gac.js'],
  chuong_trinh_them: ['tu_chay/nguoi_gac.js'], tep_bash_them: ['tu_chay/nguoi_gac.js'], ten_mien_production: ['cong_cu/gia_lap/chay.js'],
  khuon_loi_toi_da: ['tu_chay/thu_cong_cu.js'], muc_gac: ['tu_chay/cai_dat.js', 'tu_chay/cong.js'],
  ban_cai: ['tu_chay/cai_dat.js', 'tu_chay/cong.js'] };
const TAI_LIEU = { so_vong_sua_toi_da: ['tu_chay/skill_lam_viec.md'] };
function kiemKhoa(ch, docF) { // docF(đường dẫn từ gốc kho) → chuỗi | null (không có file) | undefined (bản sao không có để soi)
  const loi = [];
  for (const k of Object.keys(ch)) {
    const ds = NGUOI_DOC[k] || TAI_LIEU[k];
    if (!ds) { loi.push(`khoá ${k} không ai đọc (không có trong NGUOI_DOC / TAI_LIEU của thu_cong.js) — xoá khoá hoặc khai người đọc`); continue; }
    for (const f of ds) {
      const s = docF(f);
      if (s === undefined) continue;
      const than = s === null ? null : /\.js$/.test(f) ? s.split('\n').filter((d) => !/^\s*\/\//.test(d)).join('\n') : s;
      if (than === null) loi.push(`khoá ${k}: file đọc ${f} không có`);
      else if (!new RegExp(`(^|[^A-Za-z0-9_])${k}([^A-Za-z0-9_]|$)`).test(than)) loi.push(`khoá ${k}: ${f} không còn nhắc tên khoá`);
    }
  }
  return loi;
}
function baiKhoaCauHinh() {
  const GOC = path.join(__dirname, '..');
  // Bản sao chỉ có tu_chay/ (đột biến AUDIT-1 kiểu 'tu', HOC-1) không có file ngoài tu_chay/ để soi → bỏ qua đúng các file đó
  const coKho = fs.existsSync(path.join(GOC, 'server'));
  const docF = (f) => (!coKho && !f.startsWith('tu_chay/') ? undefined : doc(path.join(GOC, f)));
  let ch = null;
  try { ch = JSON.parse(doc(path.join(__dirname, 'cau_hinh.json'))); } catch {}
  const loi = ch ? kiemKhoa(ch, docF) : ['không đọc được tu_chay/cau_hinh.json'];
  chac('HOC-2 A2 mọi khoá của cau_hinh.json thật có người đọc (code còn nhắc tên, hoặc khoá chỉ-tài-liệu)', !loi.length, loi.join(' | '));
  const gia = (f) => ({ 'tu_chay/cong.js': '// lenh_kiem_day_du chỉ ở chú thích\nCH.lenh_bai_thu_cu; CH.lenh_bai_thu;\n' }[f] ?? null);
  const l1 = kiemKhoa({ khoa_la: 1 }, gia);
  chac('HOC-2 A2 thêm khoá lạ khoa_la → lỗi nêu khoa_la', l1.length === 1 && l1[0].includes('khoa_la'), l1.join(' | '));
  const l2 = kiemKhoa({ lenh_kiem_day_du: [] }, gia);
  chac('HOC-2 A2 khoá có người đọc mà file đọc chỉ còn nhắc trong chú thích // → lỗi', l2.length === 1 && l2[0].includes('không còn nhắc'), l2.join(' | '));
  const l3 = kiemKhoa({ lenh_bai_thu: [] }, gia);
  chac('HOC-2 A2 K5 file đọc còn nhắc tên khoá → không lỗi', l3.length === 0, l3.join(' | '));
  const l4 = kiemKhoa({ lenh_bai_thu: [] }, () => 'CH.lenh_bai_thu_cu;\n');
  chac('HOC-2 A2 tên khoá chỉ là phần của tên dài hơn → không tính là đọc', l4.length === 1, l4.join(' | '));
  const l5 = kiemKhoa({ muc_gac: {} }, (f) => (f === 'tu_chay/cong.js' ? 'CH.muc_gac' : null));
  chac('HOC-2 A2 một trong các file đọc không còn → lỗi nêu file', l5.length === 1 && l5[0].includes('tu_chay/cai_dat.js'), l5.join(' | '));
}

// ═══ HOC-1 D2 · cong.js dừng ngay khi cau_hinh.json (bản main) thiếu khoá (đột biến M10) ═══
function baiNapCauHinh() {
  const d = path.join(TAM, 'nap');
  fs.mkdirSync(d);
  for (const f of ['cong.js', 'nguoi_gac.js']) fs.copyFileSync(path.join(__dirname, f), path.join(d, f));
  const that = JSON.parse(fs.readFileSync(path.join(__dirname, 'cau_hinh.json'), 'utf8'));
  const nap = (ch) => {
    fs.writeFileSync(path.join(d, 'cau_hinh.json'), JSON.stringify(ch));
    return spawnSync(process.execPath, ['-e', `require(${JSON.stringify(path.join(d, 'cong.js'))})`], { env: envSach(), encoding: 'utf8', timeout: 30000 });
  };
  const r0 = nap(that);
  chac('D2 đối chứng (K5): cấu hình đủ → cong.js nạp được', r0.status === 0, r0.stderr);
  for (const k of ['ban_cai', 'muc_gac', 'thu_muc_bai_thu']) {
    const thieu = { ...that };
    delete thieu[k];
    const r = nap(thieu);
    chac(`D2 cau_hinh.json thiếu ${k} → cong.js dừng khi nạp, báo rõ`, r.status !== 0 && /cau_hinh\.json \(bản main\) thiếu/.test(r.stderr), r.stderr);
  }
}

// ═══ TU-CHAY-7 A2 · thư mục tạm: dọn khi thoát / ném; đầu lần chạy dọn thư mục của pid ĐÃ CHẾT, giữ của pid còn sống ═══
// Bài đồng bộ: hàm nghe SIGINT/SIGTERM không chạy kịp (còn gỡ chết-ngay → nới hạn của bộ kiểm) — lần chạy sau dọn thay (chủ quán chốt Q2a).
function baiDonTam() {
  // soát vòng 3 lỗi 5: chế độ con vào bằng biến môi trường thì biến lọt từ shell làm bài thoát 0 sớm (bộ kiểm gọi với môi trường kế thừa)
  chac('TU-CHAY-7 A2 chế độ con chỉ vào bằng cờ argv — bài không đọc biến môi trường *_CON',
    !/process\.env\.\w*_CON\b/.test(fs.readFileSync(__filename, 'utf8')));
  const T = path.join(TAM, 'tmp_con');
  const chet = spawnSync(process.execPath, ['-e', '']).pid;   // đã thoát khi spawnSync trả về
  const cu = `thu_cong_${chet}_x`, song = `thu_cong_${process.pid}_x`;
  for (const [che, ma] of [['het', 0], ['nem', 1]]) {
    for (const d of [cu, song]) fs.mkdirSync(path.join(T, d), { recursive: true });
    const r = spawnSync(process.execPath, [__filename, '--con-' + che], { env: envSach({ TMPDIR: T }), encoding: 'utf8', timeout: 20000 });
    const tam = /^TAM (.+)$/m.exec(r.stdout || '');
    const con = fs.readdirSync(T).filter((d) => d.startsWith('thu_cong_')).sort();   // node có thể tạo thư mục khác trong TMPDIR
    chac(`TU-CHAY-7 A2 con ${che}: thoát ${ma}, đã tạo TAM (thu_cong_<pid con>_ trong TMPDIR) rồi dọn nó + thư mục pid chết, giữ thư mục pid sống`,
      r.status === ma && !!tam && path.dirname(tam[1]) === T && path.basename(tam[1]).startsWith(`thu_cong_${r.pid}_`) && con.join() === song,
      `thoát ${r.status}${r.signal ? ' (' + r.signal + ')' : ''} · TAM con: ${tam ? tam[1] : '(không in)'} · còn: ${con.join(', ') || '(rỗng)'}`);
  }
}

// ═══ TU-CHAY-8 A1 · điều phối: SO_PHAN phần chạy CÙNG LÚC, mỗi phần hạn 120 s (hạn cũ của cả bài). Chép nguyên đầu ra từng phần, rồi
// dòng tổng chung in SAU CÙNG (cong.js soCa lấy dòng tổng cuối). Phần quá giờ / sập / không in dòng phần → chỗ hỏng. Bộ kiểm không tin
// dòng tổng này — tự đếm dòng phần (kiemPhanThuCong của kiem_tra_truoc_khi_giao.js).
const SO_PHAN = 3;
function dieuPhoi() {
  const con = Array.from({ length: SO_PHAN }, (_, k) => new Promise((xong) => {
    const p = spawn(process.execPath, [__filename, '--phan', `${k + 1}/${SO_PHAN}`], { timeout: 120000, killSignal: 'SIGKILL' });
    let ra = '';
    for (const s of [p.stdout, p.stderr]) { s.setEncoding('utf8'); s.on('data', (d) => { ra += d; }); }
    p.on('error', (e) => { ra += '\n' + e.message; });
    p.on('close', (ma, tin) => xong({ k: k + 1, ra, ma, tin }));
  }));
  Promise.all(con).then((kq) => {
    let phep = 0, soHong = 0;
    for (const { k, ra, ma, tin } of kq) {
      process.stdout.write(ra && !ra.endsWith('\n') ? ra + '\n' : ra);
      const m = new RegExp(`^thu_cong phần ${k}/${SO_PHAN}: \\d+/\\d+ đơn vị · (\\d+) phép · (\\d+) chỗ hỏng`, 'm').exec(ra);
      if (m) { phep += +m[1]; soHong += +m[2]; }
      if (!m || (ma !== 0 && !+m[2])) hong.push(`phần ${k}/${SO_PHAN}: ${tin ? `bị dừng ${tin} (quá hạn 120 s?)` : `thoát ${ma}`}${m ? '' : ', không in dòng phần'}`);
    }
    for (const h of hong) console.log('  ✗ ' + h);
    soHong += hong.length;
    console.log(`thu_cong: ${phep} phép · ${soHong} chỗ hỏng`);
    if (soHong) { console.log(`  ĐỎ — ${soHong} chỗ hỏng`); process.exit(1); }
    console.log(`  ✓ XANH — ${SO_PHAN} phần: cổng (A), file workflow (B) đều đạt`);
    process.exit(0);
  });
}
if (!PHAN) dieuPhoi();
else {
  for (const bai of [baiYml, baiCong, baiNapCauHinh, baiKhoaCauHinh, baiDonTam]) {
    if (bai !== baiCong && !donVi(bai.name)) continue; // baiCong tự chia theo ca() và khối riêng
    try { bai(); } catch (e) { hong.push(`${bai.name} sập: ` + String(e && e.message || e).split('\n')[0]); }
  }
  console.log(`thu_cong phần ${PHAN.i}/${PHAN.n}: ${cuaToi}/${soDonVi} đơn vị · ${soPhep} phép · ${hong.length} chỗ hỏng`);
  if (hong.length) {
    for (const h of hong) console.log('  ✗ ' + h);
    console.log(`  ĐỎ — ${hong.length} chỗ hỏng`);
    process.exit(1);
  }
  console.log(`  ✓ XANH — phần ${PHAN.i}/${PHAN.n} đạt`);
  process.exit(0);
}
