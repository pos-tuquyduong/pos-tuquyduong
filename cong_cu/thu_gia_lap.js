#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ GIẢ LẬP QUẦY (TU-CHAY-4) — bài phá thử của cong_cu/gia_lap/
 * ═══════════════════════════════════════════════════════════════════════════
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_gia_lap.js [--gia-lap <thư mục giả lập>]
 *
 *  E1  giả lập trên code thật → ĐẠT, đúng dòng tổng.
 *  E2  15 đột biến trên BẢN SAO server/ (không đụng bản thật), mỗi đột biến bỏ
 *      một chặn có thật → đúng bất biến tương ứng lệch. Chuỗi đột biến không
 *      khớp đúng số lần → HỎNG (không bao giờ đếm là đạt — K3).
 *  E3  A1: từ chối khi có khoá thật / tên miền production; cho qua biến vô hại.
 *  A2  data/ CẠNH bản chép server/ của bài không đổi (kể cả khi không có data/) — DON-DEP-1 A4: không còn chụp data/ DÙNG CHUNG của kho (bài khác
 *      dựng máy chủ thật ghi data/pos_thu.db cùng lúc → đỏ oan); thư mục tạm dọn sạch kể cả khi giả lập sập.
 *  --chi-kiem-data  CHỈ chạy phép A2 trên bản chép (vài giây) — cho cong_cu/thu_DONDEP1.js.
 *  I2  không có đột biến máy chủ tự nhiên → thử câu SQL bằng kho dữ liệu tay.
 *  --chi-du-lieu-tay  CHỈ chạy I2 + LUOI-1 (vài giây) — dùng cho đột biến "nới phép" của bat_bien.js (viec/LUOI-1/dot_bien.py).
 *  LUOI-1  I7 mở rộng, I8 vế đổi điểm, I12–I17 trên kho dữ liệu tay: bộ SẠCH → 0 lệch (K5); mỗi ca lệch ĐÚNG MỘT
 *      phép, cả hai phía (bắt đột biến "nới phép" của bat_bien.js), khớp câu kết luận.
 *  E4  (đột biến vào chính giả lập) chạy tay: --gia-lap <bản sao đã phá>.
 *  T1–T5 (TACH-GL) giả lập chia lượt: các lượt chạy CÙNG LÚC, mỗi KB đúng một lần, cha bị SIGTERM / một lượt sập / cha
 *      bị SIGKILL → không sót tiến trình con, không sót gia_lap_*; dòng cuối luôn là dòng kết luận (cuoi() đọc dòng cuối).
 *      T6: SIGTERM mọi lượt ngay lúc kho vừa tạo → không sót kho (cha tạo + dọn kho từng lượt). T7–T9: --kho / --luot lạ → TỪ CHỐI.
 *  D1–D3 (TU-CHAY-5) --kho chỉ qua kênh IPC · lượt con TỪ CHỐI → cha dừng mọi lượt, thoát 3 · đầu ra con đọc bằng utf8.
 *  C3  (HOC-2b) hàm chayBaiThat THẬT cắt từ kiem_tra_truoc_khi_giao.js: xanh mà
 *      quá 80 % hạn → CẢNH BÁO, chỉ khi lời gọi bật cờ (giả lập + bài này + thu_cong.js — TU-CHAY-7 A1).
 *  DON (TU-CHAY-7 A2, chủ quán chốt Q3c — như thu_cong.js) TAM mang pid, dọn ở exit (cả khi ném); bị giết thì lần chạy sau dọn
 *      thư mục thu_gl_<pid ĐÃ CHẾT>_*, giữ của pid còn sống. Không bắt tín hiệu (bắt = chờ con → hạn thật quá 120 s). Con tự thử: cờ argv.
 *  banSao chép server/ THẬT (dereference) và chỉ ghi khi đích nằm trong thư mục
 *      tạm — server/ là liên kết về kho thật thì từng ghi XUYÊN (HOC-2b, 08.10).
 *
 *  Mọi giả lập con chạy với môi trường ĐÃ LỌC SẠCH, đúng như bộ kiểm gọi.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn, spawnSync } = require('child_process');
const { Worker } = require('worker_threads');

const GOC = path.join(__dirname, '..');
const iGL = process.argv.indexOf('--gia-lap');
const GL = path.resolve(iGL > 0 ? process.argv[iGL + 1] : path.join(__dirname, 'gia_lap'));
const CHAY = path.join(GL, 'chay.js');
// TU-CHAY-7 A2 (Q3c, như thu_cong.js): TAM mang pid; dọn ở 'exit' (cả khi ném). Bị giết thì lần chạy sau dọn thư mục của pid đã chết.
for (const d of fs.readdirSync(os.tmpdir())) {
  const pid = +(/^thu_gl_(\d+)_/.exec(d) || [])[1];
  if (!pid) continue;
  try { process.kill(pid, 0); } catch (e) { if (e.code === 'ESRCH') try { fs.rmSync(path.join(os.tmpdir(), d), { recursive: true, force: true }); } catch {} }
}
const TAM = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), `thu_gl_${process.pid}_`)));
process.on('exit', () => { try { fs.rmSync(TAM, { recursive: true, force: true }); } catch {} });
// Con tự thử của ca DON: in TAM rồi `--con-het` thoát 0 / `--con-nem` ném. Cờ argv — biến môi trường thì lọt từ shell / cổng (soát vòng 3).
const CHE_CON = { '--con-het': 'het', '--con-nem': 'nem' }[process.argv[2]];
if (CHE_CON) { console.log('TAM ' + TAM); if (CHE_CON === 'nem') throw new Error('nem thu'); process.exit(0); }
const SO_KB = 35;   // P26c: + KB30–KB32 · UUDAI-1: + KB33 · DIEM-HESO-3: + KB34 (món ×2,5 + đợt nhân điểm ×1,5, đền món hệ số lẻ) · CT-1b: + KB35 (đơn chương trình)
const DONG_DAT = `Giả lập: ${SO_KB} kịch bản · 22 bất biến · ĐẠT`;

let dat = 0;
const hong = [];
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong.push(ten); console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const ket = () => {
  console.log(`\n  ${dat} đạt · ${hong.length} hỏng\n`);
  process.exit(hong.length ? 1 : 0);
};

// Môi trường sạch (Q1 b, chủ quán chốt 02.10.2026). TMPDIR riêng để đếm được thư mục tạm của giả lập.
const SACH = Object.fromEntries(Object.entries(process.env).filter(([t]) => /^(PATH|HOME|LANG|LC_ALL|SYSTEMROOT)$/.test(t)));
SACH.TMPDIR = TAM;
const chayGL = (args = [], them = {}, tep = CHAY, stdio = undefined) => new Promise((xong) => {
  const c = spawn(process.execPath, [tep, ...args], { cwd: GOC, env: { ...SACH, ...them }, ...(stdio ? { stdio } : {}) });
  let ra = '';
  c.stdout.setEncoding('utf8');   // TU-CHAY-5 D3: Buffer cộng từng khúc cắt đôi ký tự nhiều byte (→ \uFFFD)
  c.stderr.setEncoding('utf8');
  c.stdout.on('data', (d) => { ra += d; });
  c.stderr.on('data', (d) => { ra += d; });
  const hen = setTimeout(() => c.kill('SIGKILL'), 110000);
  c.on('close', (status) => { clearTimeout(hen); xong({ status, ra: ra.replace(/\x1b\[[0-9;]*m/g, '') }); });
});
const cuoi = (r) => r.ra.trim().split('\n').pop();
// TACH-GL: chạy giả lập ĐỦ, theo dõi dòng `lượt k/L pid P` của cha. viec: null (chạy hết) · 'SIGTERM cha' · 'SIGTERM con' ·
// 'SIGKILL cha' — làm khi mọi lượt đã mở kho (đủ L thư mục gia_lap_* có kho.db: con đã cài xử lý tín hiệu). cungLuc = lúc đó
// đủ L pid còn sống — lượt chạy tuần tự thì lượt trước đã xoá kho → không bao giờ đủ L (không dùng ngưỡng giờ). TMPDIR riêng.
const song = (pid) => {
  try { process.kill(pid, 0); } catch { return false; }
  try { return !/^\d+ \(.*\) Z/.test(fs.readFileSync(`/proc/${pid}/stat`, 'utf8')); } catch { return true; }   // xác chết (zombie) = đã chết
};
const chayTheoDoi = (ten, viec, tep = CHAY) => new Promise((xong) => {
  const tmp = path.join(TAM, ten);
  fs.mkdirSync(tmp);
  const c = spawn(process.execPath, [tep], { cwd: GOC, env: { ...SACH, TMPDIR: tmp } });
  const pid = [];
  let ra = '', L = 0, daXet = false, cungLuc = false;
  const doc = (d) => { ra += d; for (const m of ra.matchAll(/lượt \d+\/(\d+) pid (\d+)/g)) if (!pid.includes(+m[2])) { pid.push(+m[2]); L = +m[1]; } };
  c.stdout.setEncoding('utf8');   // TU-CHAY-5 D3 (K4): cùng khuôn với chayGL
  c.stderr.setEncoding('utf8');
  c.stdout.on('data', doc);
  c.stderr.on('data', doc);
  const gl = () => fs.readdirSync(tmp).filter((f) => f.startsWith('gia_lap_'));
  const nhin = setInterval(() => {
    if (daXet || viec === 'SIGTERM sớm' || !L || pid.length < L || gl().filter((f) => fs.existsSync(path.join(tmp, f, 'kho.db'))).length < L) return;
    daXet = true;
    cungLuc = pid.every(song);
    if (viec === 'SIGTERM cha') c.kill('SIGTERM');
    if (viec === 'SIGTERM con') process.kill(pid[0], 'SIGTERM');
    if (viec === 'SIGKILL cha') c.kill('SIGKILL');
  }, 100);
  // T6: SIGTERM MỌI con ngay khi thư mục kho đầu tiên xuất hiện (cha tạo kho trước khi sinh con) — con chết trước khi cài xử lý tín
  // hiệu thì không tự dọn được: cha phải dọn.
  const som = viec === 'SIGTERM sớm' && setInterval(() => {
    if (daXet || !L || pid.length < L || !gl().length) return;
    daXet = true;
    pid.forEach((p) => { try { process.kill(p, 'SIGTERM'); } catch { /* đã chết */ } });
  }, 5);
  const hen = setTimeout(() => c.kill('SIGKILL'), 110000);
  c.on('close', async (status, tin) => {
    clearInterval(nhin); clearInterval(som); clearTimeout(hen);
    const het = Date.now() + (viec === 'SIGKILL cha' ? 15000 : 0);   // con mồ côi tự thoát khi mất kênh với cha
    let sot = gl(), conSong = pid.filter(song);
    while ((sot.length || conSong.length) && Date.now() < het) { await new Promise((ok) => setTimeout(ok, 200)); sot = gl(); conSong = pid.filter(song); }
    xong({ status, tin, ra: ra.replace(/\x1b\[[0-9;]*m/g, ''), L, pid, daXet, cungLuc, sot, conSong });
  });
});
const moTaT = (r) => `thoát ${r.status ?? r.tin} · ${r.L} lượt · pid ${r.pid.join(',') || '(không có)'} · đã làm ${r.daXet} · cùng lúc ${r.cungLuc} · `
  + `con còn sống ${r.conSong.join(',') || 0} · sót ${r.sot.join(',') || 0} · ${cuoi(r)}`;
const SAP = /^Giả lập: SẬP — /;
const moTa = (r) => `thoát ${r.status} · ${cuoi(r)}`;

// Đột biến: [mã, file trong server/, chuỗi gốc, chuỗi thay, số lần phải khớp, kịch bản, bất biến phải lệch]
const DOT_BIEN = [
  ['M1 pay-debt bỏ chặn thu hai lần', 'routes/orders.js',
    "WHERE id = ? AND debt_amount = ? AND payment_status != 'paid' AND status = 'completed'`", 'WHERE id = ? AND ? IS NOT NULL`', 1, 10, 'I6'],
  ['M2 mã bill bỏ điều kiện đã thanh toán', 'routes/signup-codes.js',
    ' && don.payment_status === TRANG_THAI_DUNG_MA.payment_status', '', 1, 7, 'I1'],
  ['M3 đối soát ví cộng debt_payment (lỗi P21)', 'routes/wallets.js',
    "const LOAI_TINH_VAO_VI = ['topup',", "const LOAI_TINH_VAO_VI = ['debt_payment', 'topup',", 1, 8, 'I4'],
  // KHO-3a: SX đã ngắt (không còn vân tay kho SX) — M4 cũ "vân tay hoàn kho trùng chiều bán" thay bằng lỗi cùng chỗ của kho POS: huỷ đơn không trả kho.
  ['M4 huỷ đơn không trả kho POS (phiếu bán giữ da_duyet)', 'routes/orders.js',
    'await banHang.huyPhieuBan(tx, order.id, { doDaPha: huyGiao?.doDaPha,', 'false && banHang.huyPhieuBan(tx, order.id, { doDaPha: huyGiao?.doDaPha,', 1, 5, 'I7'],
  ['M5 nhận điểm bỏ chiếm mã', 'routes/signup-codes.js',
    'WHERE id = ? AND diem_nhan_luc IS NULL', 'WHERE id = ?', 1, 11, 'I8'],
  ['M6 pay-debt bỏ nhật ký thu', 'routes/orders.js',
    'await nhatKyDon.ghiNhatKy(Number(id), "thu",', 'false && nhatKyDon.ghiNhatKy(Number(id), "thu",', 1, 3, 'I9'],
  ['M7 đổi cách trả bỏ nhật ký', 'routes/don-mo-rong.js',
    "await ghiNhatKy(id, 'doi',", "false && ghiNhatKy(id, 'doi',", 1, 2, 'I9'],
  ['M8 pay-debt đảo paid/partial', 'routes/orders.js',
    'remainingDebt <= 0 ? "paid" : "partial"', 'remainingDebt <= 0 ? "partial" : "paid"', 1, 3, 'I3'],
  ['M9 loại dòng thu nợ lạ', 'routes/orders.js',
    "'debt_payment', ?, 0, 0", "'tra_no', ?, 0, 0", 1, 4, 'I5'],
  ['M10 báo hỏng hoàn ví ghi loại dòng ngoài danh sách trắng', 'routes/damages.js',
    "loai: 'compensation'", "loai: 'den_bu'", 1, 6, 'I4'],
  ['M11 huỷ đơn bỏ cổng trạng thái (huỷ được đơn đã hoàn)', 'routes/orders.js',
    "WHERE id = ? AND status = 'completed'`,\n          [lyDo.chu,", "WHERE id = ? AND 1`,\n          [lyDo.chu,", 1, 13, 'I11'],
  ['M12 xoá đơn hoàn ví bất kể trạng thái', 'routes/orders.js',
    'if (order.status === "completed") {', 'if (true) {', 1, 14, 'I11'],
  ['M13 duyệt hoàn trả phần ví mẹ vào ví con (Q9)', 'routes/refunds.js',
    'await ghiVi(tx, { phone: don.parent_phone,', 'await ghiVi(tx, { phone: refund.customer_phone,', 1, 17, 'I11'],
  // P22-23: nợ mẫu (KH.no) thu đủ ở KB4 → phải có điểm; đơn nợ KB31 để nguyên chưa thu → phải 0 điểm.
  ['M14 thu đủ nợ bỏ cộng điểm', 'routes/orders.js', 'if (diemThu) {', 'if (false) {', 1, 4, 'I8'],
  ['M15 tạo đơn cộng điểm cả đơn chưa thu đủ', 'routes/orders.js',
    "if (finalPaymentStatus === 'paid') coDiem = donCoDiem;", 'coDiem = donCoDiem;', 1, 31, 'I8'],   // DIEM-HESO-2: vị từ chung donCoDiem (SĐT, Flash, nạp, gift) — bỏ vế thu đủ
];

function banSao(ma, file, goc, thay, soLan) {
  const thu = path.join(TAM, 'dot_bien_' + ma.split(' ')[0]);
  fs.cpSync(path.join(GOC, 'server'), path.join(thu, 'server'), { recursive: true, dereference: true });
  fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(thu, 'node_modules'));
  if (!file) return { mayChu: path.join(thu, 'server') };   // DON-DEP-1 A4: bản chép SẠCH (không đột biến) cho kiemData — dùng chung phần chép an toàn ở trên
  const p = path.join(thu, 'server', file);
  // HOC-2b: server/ (hay file con) là liên kết về kho thật thì writeFileSync ghi XUYÊN vào code thật (đã xảy ra 08.10).
  if (!fs.realpathSync(p).startsWith(TAM + path.sep)) return { loi: `bản chép ${file} trỏ ra ngoài thư mục tạm — không ghi` };
  const nd = fs.readFileSync(p, 'utf8');
  const co = nd.split(goc).length - 1;
  if (co !== soLan) return { loi: `chuỗi gốc khớp ${co} lần, cần ${soLan} — đột biến không áp được` };
  fs.writeFileSync(p, nd.split(goc).join(thay));
  return { mayChu: path.join(thu, 'server') };
}

// C3: chạy hàm cắt ra trong worker (spawnSync chặn luồng) để bốn ca chạy cùng lúc, không cộng dồn thời gian.
const C3_WORKER = `const { workerData: w, parentPort } = require('worker_threads');
const ghi = { chac: [], canh: [], ly: [] };
try {
  const fn = new Function('spawnSync', 'path', 'GOC', 'chac', 'canhBao', w.khoi + '\\nreturn chayBaiThat;')(require('child_process').spawnSync,
    require('path'), w.goc, (t, dung, g) => { ghi.chac.push(!!dung); if (!dung) ghi.ly.push(String(g)); }, (t, l) => ghi.canh.push(t + ' — ' + l));
  fn(w.bai, undefined, ...w.thamSo);
} catch (e) { ghi.loi = e.message; }
parentPort.postMessage(ghi);`;
const chayC3 = (khoi, goc, bai, thamSo) => new Promise((xong) => {
  const w = new Worker(C3_WORKER, { eval: true, workerData: { khoi, goc, bai, thamSo } });
  w.on('message', xong);
  w.on('error', (e) => xong({ chac: [], canh: [], loi: e.message }));
});

/** DON-DEP-1 A4 — giả lập không được ghi vào data/ cạnh server/ mà nó chạy trên. Chạy trên BẢN CHÉP server/ trong TAM: `../data` của bản chép là
 *  thư mục RIÊNG, không tiến trình nào khác ghi vào. (Chụp data/ dùng chung của kho từng đỏ oan khi bài khác — thu_KHUI1, thu_DANGNHAP2… — dựng máy
 *  chủ thật ghi data/pos_thu.db cùng lúc.) Giả lập thật chạy môi trường đã lọc (không REPL_ID / TURSO) nên ketNoiKho không chọn được data/. */
async function kiemData() {
  const { mayChu } = banSao('ban_sach');
  const DATA = path.join(path.dirname(mayChu), 'data');
  const chup = () => (fs.existsSync(DATA)
    ? fs.readdirSync(DATA).sort().map((f) => `${f}:${fs.statSync(path.join(DATA, f)).mtimeMs}`).join('|') || '(data/ rỗng)'
    : '(không có data/)');
  const truoc = chup();
  const r = await chayGL(['--may-chu', mayChu, '--den-kb', '0']);
  k('giả lập chạy trên bản chép server/ (--den-kb 0) → thoát 0', r.status === 0, moTa(r));
  k(`data/ của bản chép KHÔNG đổi (${truoc.slice(0, 40)})`, chup() === truoc, chup().slice(0, 80));
}

async function main() {
  console.log('\nTHỬ GIẢ LẬP QUẦY (TU-CHAY-4)');
  if (!fs.existsSync(CHAY)) {
    k(`E1 có giả lập ${path.relative(GOC, CHAY)}`, false, 'không thấy giả lập — chưa viết hoặc sai đường dẫn');
    return ket();
  }
  if (process.argv.includes('--chi-du-lieu-tay')) return duLieuTay();
  if (process.argv.includes('--chi-kiem-data')) { await kiemData(); return ket(); }
  const rong = path.join(TAM, 'may_chu_rong');
  fs.mkdirSync(rong);

  // ── C3 (HOC-2b): TRƯỚC các giả lập con song song — đo thời gian lúc máy rảnh ─────
  console.log('\n[C3] chayBaiThat thật (cắt từ kiem_tra_truoc_khi_giao.js): xanh mà quá 80 % hạn → CẢNH BÁO');
  let kt = '';
  try { kt = fs.readFileSync(path.join(GOC, 'kiem_tra_truoc_khi_giao.js'), 'utf8'); } catch { /* ca C3e đỏ */ }
  const a3 = kt.indexOf('function chayBaiThat(');
  const khoi = a3 < 0 ? '' : kt.slice(a3, kt.indexOf('\n}\n', a3) + 2);
  const goc3 = path.join(TAM, 'c3');
  fs.mkdirSync(goc3);
  // Hạn giả 5 s → ngưỡng 4 s; bài ngủ 4,5 s: dư ~0,5 s mỗi phía cho node khởi động (bốn worker chạy cùng lúc).
  // TU-CHAY-8 (Q1): bài giả xanh in dòng tổng — chayBaiThat đòi dòng tổng khi thoát 0 (A4); C3i: bài im lặng thoát 0 → FAIL
  fs.writeFileSync(path.join(goc3, 'ngu.js'), "console.log('1 đạt · 0 hỏng');\nsetTimeout(() => {}, 4500);\n");
  fs.writeFileSync(path.join(goc3, 'hong.js'), 'setTimeout(() => process.exit(1), 4500);\n');   // ĐỎ mà CHẬM: đủ điều kiện cảnh báo trừ "xanh"
  fs.writeFileSync(path.join(goc3, 'ngu70.js'), "console.log('1 đạt · 0 hỏng');\nsetTimeout(() => {}, 3500);\n");   // 70 % hạn giả: ngay DƯỚI ngưỡng (C3a ngay TRÊN, 90 %)
  fs.writeFileSync(path.join(goc3, 'im_lang.js'), 'process.exit(0);\n');
  const c3 = await Promise.all([['ngu.js', [5000, true]], ['ngu.js', [120000, true]], ['hong.js', [5000, true]], ['ngu.js', [5000, false]],
    ['ngu70.js', [5000, true]], ['ngu.js', [5000]], ['im_lang.js', [5000, true]]].map(([b, t]) => chayC3(khoi, goc3, b, t)));
  const mo3 = (g) => `chac ${JSON.stringify(g.chac)} · ${g.canh.length} cảnh báo${g.canh.length ? ' (' + g.canh[0] + ')' : ''}${g.loi ? ' · lỗi: ' + g.loi : ''}`;
  k('C3e cắt + dựng được hàm chayBaiThat từ kiem_tra_truoc_khi_giao.js', !!khoi && c3.every((g) => !g.loi), khoi ? c3.map(mo3).join(' | ') : 'không thấy function chayBaiThat(');
  k('C3a bài xanh 4,5 s, hạn giả 5 s (80 % = 4 s), cờ bật → xanh + đúng 1 cảnh báo', c3[0].chac.join() === 'true' && c3[0].canh.length === 1, mo3(c3[0]));
  k('C3b cùng bài, hạn thật 120 s, cờ bật → xanh, 0 cảnh báo', c3[1].chac.join() === 'true' && !c3[1].canh.length, mo3(c3[1]));
  k('C3c bài thoát 1 sau 4,5 s (quá 80 % hạn giả 5 s), cờ bật → FAIL, 0 cảnh báo', c3[2].chac.join() === 'false' && !c3[2].canh.length, mo3(c3[2]));
  k('C3d bài xanh quá 80 % hạn giả nhưng cờ TẮT (bài khác của bộ kiểm) → xanh, 0 cảnh báo', c3[3].chac.join() === 'true' && !c3[3].canh.length, mo3(c3[3]));
  // C3g + C3a kẹp tỉ lệ ngưỡng trong (70 %, 90 %); C3h khoá cờ MẶC ĐỊNH bằng hành vi (gọi 3 đối số, không truyền cờ).
  k('C3g bài xanh 3,5 s (70 % hạn giả 5 s, dưới ngưỡng 80 %), cờ bật → xanh, 0 cảnh báo', c3[4].chac.join() === 'true' && !c3[4].canh.length, mo3(c3[4]));
  k('C3h bài xanh 4,5 s, hạn giả 5 s, KHÔNG truyền cờ (mặc định) → xanh, 0 cảnh báo', c3[5].chac.join() === 'true' && !c3[5].canh.length, mo3(c3[5]));
  k('C3i (TU-CHAY-8 A4) bài thoát 0 KHÔNG in dòng tổng → FAIL "bài không in dòng tổng", 0 cảnh báo',
    c3[6].chac.join() === 'false' && String(c3[6].ly) === 'bài không in dòng tổng' && !c3[6].canh.length, mo3(c3[6]) + ' · lý do: ' + c3[6].ly);
  // C3f: lời gọi THẬT trong bộ kiểm — đúng ba lời gọi bật cờ (giả lập + bài này + thu_cong.js), mặc định cờ TẮT. Đối số đọc theo ngoặc cân
  // (lồng ngoặc, xuống dòng đều được); đối số cờ (thứ tư) chỉ được là chữ true/false viết thẳng — bật qua biến là ĐỎ.
  const doiSo = (i) => { // đối số cấp ngoài của lời gọi mở ngoặc tại i
    const ra = ['']; let sau = 0;
    for (let j = i + 1; j < kt.length; j++) {
      const c = kt[j];
      if (c === '(' || c === '[' || c === '{') sau++;
      else if ((c === ')' || c === ']' || c === '}') && sau-- === 0) return ra.map((x) => x.trim());
      else if (c === ',' && sau === 0) { ra.push(''); continue; }
      ra[ra.length - 1] += c;
    }
    return null;
  };
  const goi = [...kt.matchAll(/(function\s+)?\bchayBaiThat\s*\(/g)].filter((m) => !m[1]).map((m) => doiSo(m.index + m[0].length - 1));
  const lech = goi.filter((a) => !a || (a.length > 3 && !/^(true|false)$/.test(a[3])));
  const bat = goi.filter((a) => a && a[3] === 'true').map((a) => a[0]).sort().join(' ');
  // Ngưỡng đúng chữ `han * 0.8` (chủ quán chốt 80 %): C3a/C3g chỉ kẹp tỉ lệ trong (70 %, 90 %) — soát chat 08.10 cài 0,75 / 0,85 vẫn SỐNG.
  const nguong80 = (khoi.match(/\bhan \* 0\.8(?![\d.])/g) || []).length;
  k('C3f bộ kiểm: CHỈ giả lập + thu_gia_lap + thu_cong bật cờ (chữ true viết thẳng), mặc định canhGan = false, ngưỡng đúng han * 0.8',
    bat === "'cong_cu/gia_lap/chay.js' 'cong_cu/thu_gia_lap.js' 'tu_chay/thu_cong.js'" && !lech.length && /function chayBaiThat\([^)]*canhGan = false\)/.test(kt)
      && nguong80 === 1,
    `bật: ${bat || '(không)'} · ${goi.length} lời gọi · cờ không phải chữ true/false: ${lech.map((a) => (a || ['?'])[0]).join(', ') || '(không)'} · chữ han * 0.8: ${nguong80} lần`);

  // ── E3 / A1 ─────────────────────────────────────────────────────────────
  const TU_CHOI = [['TURSO_DATABASE_URL', 'libsql://gia-tri-1'], ['TURSO_AUTH_TOKEN', 'gia-tri-2'], ['DATABASE_URL', 'gia-tri-3'],
    ['SX_API_URL', 'gia-tri-4'], ['SX_API_URL_THU', 'gia-tri-5'], ['SX_API_KEY', 'gia-tri-6'], ['JWT_SECRET', 'gia-tri-7'],
    ['POS_SERVICE_API_KEY', 'gia-tri-8'], ['BIEN_VO_HAI_A', 'https://KHO.TURSO.IO/x'], ['BIEN_VO_HAI_B', 'https://pos-tuquyduong.io.vn/api']];
  const CHO_QUA = [['NODE_ENV', 'development'], ['GHI_CHU', 'turso cuc bo khong ten mien'], ['npm_package_name', 'pos-system-turso']];
  const hong1 = path.join(TAM, 'hong.json'); fs.writeFileSync(hong1, '{');
  const hong2 = path.join(TAM, 'rong.json'); fs.writeFileSync(hong2, '{"ten_mien_production": []}');
  const [tuChoi, choQua, chHong, chRong] = await Promise.all([
    Promise.all(TU_CHOI.map(([t, g]) => chayGL([], { [t]: g }))),
    Promise.all(CHO_QUA.map(([t, g]) => chayGL(['--chi-kiem-an-toan'], { [t]: g }))),
    chayGL(['--cau-hinh', hong1]), chayGL(['--cau-hinh', hong2]),
  ]);
  console.log('\n[E3] A1 — từ chối khi thấy máy thật, nêu tên biến, không in giá trị');
  TU_CHOI.forEach(([t, g], i) => k(`${t} → thoát 3, kết luận TỪ CHỐI nêu ${t}, không lộ giá trị`,
    tuChoi[i].status === 3 && /TỪ CHỐI/.test(cuoi(tuChoi[i])) && cuoi(tuChoi[i]).includes(t) && !tuChoi[i].ra.includes(g), moTa(tuChoi[i])));
  k('cau_hinh.json hỏng → thoát 3', chHong.status === 3 && /TỪ CHỐI/.test(cuoi(chHong)), moTa(chHong));
  k('ten_mien_production rỗng → thoát 3', chRong.status === 3 && /TỪ CHỐI/.test(cuoi(chRong)), moTa(chRong));
  console.log('\n[E3] K5 — biến vô hại phải KHÔNG bị chặn');
  CHO_QUA.forEach(([t], i) => k(`${t} → qua phép an toàn`, choQua[i].status === 0 && /an toàn: qua/.test(cuoi(choQua[i])), moTa(choQua[i])));

  // ── E1 + A2 + E2 chạy song song (mỗi lần một tiến trình, kho tạm, cổng riêng) ──
  const saos = DOT_BIEN.map(([ma, file, goc, thay, soLan]) => banSao(ma, file, goc, thay, soLan));
  fs.writeFileSync(path.join(rong, 'giu.txt'), 'không được xoá');
  const NGOAI = path.join(TAM, 'ngoai', 'gia_lap_abcdef');   // tên đúng, thư mục cha KHÔNG phải TMPDIR của con (TAM)
  const T8 = path.join(TAM, 't8');                          // TMPDIR riêng của ca T8: kho lạ không lẫn vào phép A2 đếm gia_lap_* ở TAM
  const KHAC = path.join(T8, 'gia_lap_KHAC01');             // hợp lệ mọi vế — chỉ sai ở chỗ người gọi đưa cho CHA
  for (const d of [NGOAI, KHAC]) { fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'giu.txt'), 'không được xoá'); }
  const IPC = ['pipe', 'pipe', 'pipe', 'ipc'];   // TU-CHAY-5 D1: lượt do cha sinh luôn có kênh IPC — T7a/T7b chỉ sai vế tên / thư mục
  const [e1, sap, rongKb, khoLa, khoNgoai, khoCha, ...dotBien] = await Promise.all([
    chayTheoDoi('e1', null), chayGL(['--may-chu', rong]), chayGL(['--den-kb', '0']), chayGL(['--luot', '1', '--kho', rong], {}, CHAY, IPC),
    chayGL(['--luot', '1', '--kho', NGOAI], {}, CHAY, IPC), chayGL(['--kho', KHAC, '--den-kb', '0'], { TMPDIR: T8 }),
    ...saos.map((s, i) => (s.loi ? null : chayGL(['--may-chu', s.mayChu, '--den-kb', String(DOT_BIEN[i][5])]))),
  ]);
  // T3–T6 chạy SAU đợt nặng (chat soát thay vòng 4): chạy chung ~20 giả lập thì lượt con kẹt khởi động (nạp máy chủ đồng bộ, vài % CPU
  // mỗi tiến trình) quá 10 s mới đáp SIGTERM → cha SIGKILL mọi lượt → T3/T4 ĐỎ OAN (máy chat 1 lõi: 1/3 lần; máy mây 4 lõi hiếm).
  const [t3, t4, t5, t6] = await Promise.all([
    chayTheoDoi('t3', 'SIGTERM cha'), chayTheoDoi('t4', 'SIGTERM con'), chayTheoDoi('t5', 'SIGKILL cha'), chayTheoDoi('t6', 'SIGTERM sớm'),
  ]);
  // ── DON (TU-CHAY-7 A2, Q3c): khuôn baiDonTam của tu_chay/thu_cong.js — con chạy với TMPDIR riêng có sẵn thư mục của pid chết + pid sống ──
  console.log('\n[DON] TU-CHAY-7 A2 — thư mục tạm: dọn ở exit / ném; lần chạy sau dọn thư mục của pid đã chết');
  k('DON chế độ con chỉ vào bằng cờ argv — bài không đọc biến môi trường *_CON', !/process\.env\.\w*_CON\b/.test(fs.readFileSync(__filename, 'utf8')));
  {
    const T = path.join(TAM, 'tmp_con');
    const chet = spawnSync(process.execPath, ['-e', '']).pid;   // đã thoát khi spawnSync trả về
    const cu = `thu_gl_${chet}_x`, song = `thu_gl_${process.pid}_x`;
    for (const [che, ma] of [['het', 0], ['nem', 1]]) {
      for (const d of [cu, song]) fs.mkdirSync(path.join(T, d), { recursive: true });
      const r = spawnSync(process.execPath, [__filename, '--con-' + che], { cwd: GOC, env: { ...SACH, TMPDIR: T }, encoding: 'utf8', timeout: 20000 });
      const tam = /^TAM (.+)$/m.exec(r.stdout || '');
      const con = fs.readdirSync(T).filter((d) => d.startsWith('thu_gl_')).sort();
      k(`DON con ${che}: thoát ${ma}, đã tạo TAM (thu_gl_<pid con>_ trong TMPDIR) rồi dọn nó + thư mục pid chết, giữ thư mục pid sống`,
        r.status === ma && !!tam && path.dirname(tam[1]) === T && path.basename(tam[1]).startsWith(`thu_gl_${r.pid}_`) && con.join() === song,
        `thoát ${r.status}${r.signal ? ' (' + r.signal + ')' : ''} · TAM con: ${tam ? tam[1] : '(không in)'} · còn: ${con.join(', ') || '(rỗng)'}`);
    }
  }
  console.log('\n[E1] giả lập trên code thật');
  k(`thoát 0, dòng tổng đúng "${DONG_DAT}"`, e1.status === 0 && cuoi(e1) === DONG_DAT,
    moTa(e1) + (e1.status ? '\n' + e1.ra.split('\n').filter((l) => / → /.test(l)).slice(0, 8).join('\n') : ''));
  const tongs = e1.ra.split('\n').filter((l) => /Giả lập: \d+ kịch bản/.test(l));
  k('đúng MỘT dòng "Giả lập: … kịch bản" (bánh cóc của bộ kiểm lấy dòng khớp ĐẦU TIÊN)', tongs.length === 1, tongs.join(' | ') || '(không có)');
  console.log('\n[T] giả lập chia lượt (TACH-GL)');
  // `|| []`: bằng chứng đỏ chạy bài này trên gia_lap GỐC (chưa có LUOT) — đỏ đúng ca, không sập cả bài (A16).
  const SO_LUOT = (require(path.join(GL, 'kich_ban.js')).LUOT || []).length;
  const luotHong = await Promise.all([['--luot', '0'], ['--luot', 'x'], ['--luot']].map((a) => chayGL(a)));
  const [luotVuot, luotBien] = await Promise.all([String(SO_LUOT + 1), String(SO_LUOT)].map((n) => chayGL(['--luot', n, '--den-kb', '0'])));
  k('T1 các lượt chạy CÙNG LÚC: khi mọi lượt đã mở kho, đủ L ≥ 2 pid còn sống', e1.daXet && e1.cungLuc && e1.L >= 2, moTaT(e1));
  const daChay = [...e1.ra.matchAll(/^Lượt \d+: KB ([\d,]+)/gm)].flatMap((m) => m[1].split(',').map(Number)).sort((a, b) => a - b);
  k(`T2 mỗi KB 1…${SO_KB} chạy đúng một lần (gộp dòng "Lượt k: KB …")`, daChay.join() === Array.from({ length: SO_KB }, (_, i) => i + 1).join(),
    daChay.join(',') || '(không có dòng Lượt)');
  for (const [ten, r] of [['T3 cha bị SIGTERM', t3], ['T4 một lượt bị SIGTERM (sập)', t4]]) {
    // Mọi lượt bị DỪNG (đóng ≠ 0) — không được chạy hết rồi mới thoát: cha in `lượt k đóng: <mã | tín hiệu>` khi mỗi con đóng.
    // Ít nhất một lượt tự thoát nhờ SIGTERM (đóng 2): cha chỉ SIGKILL sau 10 s thì mọi lượt đóng SIGKILL (cha vẫn dọn kho — vế
    // "không sót" không phân biệt được). Không đòi CẢ L lượt đóng 2: máy tải nặng có lượt quá 10 s mới đáp → SIGKILL là đúng.
    const dong = [...r.ra.matchAll(/lượt \d+ đóng: (\S+)/g)].map((m) => m[1]);
    k(`${ten} → cha thoát 2, dòng cuối là dòng SẬP, mọi lượt bị dừng (đóng ≠ 0, ít nhất một lượt tự thoát nhờ SIGTERM), mọi con đã chết, không sót gia_lap_*`,
      r.daXet && r.status === 2 && SAP.test(cuoi(r)) && dong.length === r.L && !dong.includes('0') && dong.includes('2')
      && !r.conSong.length && !r.sot.length,
    `${moTaT(r)} · đóng: ${dong.join(',') || '(không có)'}`);
  }
  k('T0 --den-kb 0 (lượt rỗng: khởi động + dựng dữ liệu, đo khởi động) → thoát 0, "Giả lập: 0 kịch bản · 22 bất biến · ĐẠT"',
    rongKb.status === 0 && cuoi(rongKb) === 'Giả lập: 0 kịch bản · 22 bất biến · ĐẠT', moTa(rongKb));
  k('T5 cha bị SIGKILL (như hẹn 110 s) → mọi con tự thoát trong 15 s, không sót gia_lap_*', t5.daXet && !t5.conSong.length && !t5.sot.length, moTaT(t5));
  k('T6 SIGTERM mọi lượt ngay khi kho đầu tiên vừa tạo → cha thoát 2, dòng cuối là dòng SẬP, mọi con đã chết, không sót gia_lap_*',
    t6.daXet && t6.status === 2 && SAP.test(cuoi(t6)) && !t6.conSong.length && !t6.sot.length, moTaT(t6));
  // T7–T9 (soát vòng 3): mỗi ca vi phạm ĐÚNG MỘT vế; thư mục bị từ chối phải còn nguyên (con xoá --kho lúc thoát).
  // Chat soát thay vòng 4: mọi ca từ chối so ĐÚNG câu của phép đang thử (phép khác từ chối thay thì đỏ).
  const KHO_SAI = /TỪ CHỐI chạy — --kho không phải kho tạm gia_lap_/;
  k('T7a lượt nhận --kho tên đúng gia_lap_xxxxxx nhưng NGOÀI thư mục tạm → thoát 3, TỪ CHỐI (--kho không phải kho tạm), thư mục còn nguyên', khoNgoai.status === 3
    && KHO_SAI.test(cuoi(khoNgoai)) && fs.existsSync(path.join(NGOAI, 'giu.txt')), moTa(khoNgoai));
  k('T7b lượt nhận --kho TRONG thư mục tạm nhưng tên sai → thoát 3, TỪ CHỐI (--kho không phải kho tạm), thư mục còn nguyên', khoLa.status === 3
    && KHO_SAI.test(cuoi(khoLa)) && fs.existsSync(path.join(rong, 'giu.txt')), moTa(khoLa));
  k('T8 CHA nhận --kho hợp lệ (kho gia_lap_ của giả lập khác cùng thư mục tạm) → thoát 3, TỪ CHỐI (--kho chỉ dành cho lượt), kho đó còn nguyên', khoCha.status === 3
    && /TỪ CHỐI chạy — --kho chỉ dành cho tiến trình lượt/.test(cuoi(khoCha)) && fs.existsSync(path.join(KHAC, 'giu.txt')), moTa(khoCha));
  // Chat soát thay vòng 4: khoá CÁCH từ chối — đúng lý do --luot, và KHÔNG sinh lượt nào (chế độ chọn theo giá trị thì --luot hỏng
  // rơi về cha, cha sinh con, con lại bị phép --kho chặn hộ → vẫn thoát 3 · TỪ CHỐI nhưng đã có dòng `lượt k/L pid`).
  const tuChoiLuot = (r) => r.status === 3 && /TỪ CHỐI.*--luot/.test(cuoi(r)) && !/ pid \d+/.test(r.ra);
  ['0', 'x', '(thiếu)'].forEach((g, i) => k(`T9 --luot ${g} → thoát 3, TỪ CHỐI nêu --luot, không sinh lượt nào (không rơi về chế độ cha)`,
    tuChoiLuot(luotHong[i]), moTa(luotHong[i])));
  k(`T9b --luot ${SO_LUOT + 1} (vượt ${SO_LUOT} lượt) → thoát 3, TỪ CHỐI nêu --luot, không sinh lượt nào`, tuChoiLuot(luotVuot), moTa(luotVuot));
  k(`T9c --luot ${SO_LUOT} --den-kb 0 (biên) → thoát 0, "Lượt ${SO_LUOT}: KB  · 22 bất biến · ĐẠT"`,
    luotBien.status === 0 && cuoi(luotBien) === `Lượt ${SO_LUOT}: KB  · 22 bất biến · ĐẠT`, moTa(luotBien));
  // T10 (chat soát thay vòng 4): kich_ban.js nạp hỏng → SẬP thoát 2 như mọi lỗi nạp — không văng thô (node thoát 1 = nhầm KHÔNG ĐẠT).
  const GL_HONG = path.join(TAM, 'gl_hong');
  fs.cpSync(GL, GL_HONG, { recursive: true });
  fs.appendFileSync(path.join(GL_HONG, 'kich_ban.js'), '\nconst x = ;\n');
  const kbHong = await chayGL(['--may-chu', path.join(GOC, 'server'), '--cau-hinh', path.join(GOC, 'tu_chay', 'cau_hinh.json')], {},
    path.join(GL_HONG, 'chay.js'));
  k('T10 kich_ban.js hỏng cú pháp → thoát 2, dòng cuối là dòng SẬP (không văng thô thoát 1)', kbHong.status === 2 && SAP.test(cuoi(kbHong)), moTa(kbHong));
  console.log('\n[D] TU-CHAY-5');
  // D1: lượt gọi thẳng (KHÔNG kênh IPC) với --kho HỢP LỆ mọi vế khác (gia_lap_ ngay trong TMPDIR riêng của ca) → TỪ CHỐI, kho còn nguyên.
  // TMPDIR riêng: kho bị giữ lại không lẫn vào phép "mọi gia_lap_* trong TAM đã xoá".
  const T7C = path.join(TAM, 't7c'), KHO7 = path.join(T7C, 'gia_lap_T7C001');
  fs.mkdirSync(KHO7, { recursive: true }); fs.writeFileSync(path.join(KHO7, 'giu.txt'), 'không được xoá');
  // D2: cha đọc --cau-hinh /dev/fd/3 = file cấu hình thật (qua A1); con nhận nguyên đối số nhưng fd 3 của con là kênh IPC → đọc lỗi
  // → mọi lượt TỪ CHỐI thoát 3. Không cửa sau trong chay.js (chủ quán duyệt Q2).
  const TD2 = path.join(TAM, 'd2');
  fs.mkdirSync(TD2);
  const fdCH = fs.openSync(path.join(GOC, 'tu_chay', 'cau_hinh.json'), 'r');
  // D3: con giả in 'Lượt' cắt giữa 3 byte của 'ợ' thành hai lần ghi cách 300 ms (chủ quán duyệt Q3: khe, không tất định tuyệt đối).
  const GIA = path.join(TAM, 'con_cat_doi.js');
  fs.writeFileSync(GIA, "const b = Buffer.from('Lượt\\n');\nprocess.stdout.write(b.subarray(0, 4));\n"
    + 'setTimeout(() => process.stdout.write(b.subarray(4)), 300);\n');
  const [khoIpc, d2, d3a, d3b] = await Promise.all([
    chayGL(['--luot', '1', '--kho', KHO7, '--den-kb', '0'], { TMPDIR: T7C }),
    chayGL(['--cau-hinh', '/dev/fd/3'], { TMPDIR: TD2 }, CHAY, ['pipe', 'pipe', 'pipe', fdCH]),
    chayGL([], {}, GIA), chayTheoDoi('d3', null, GIA),
  ]);
  fs.closeSync(fdCH);
  k('T7c lượt KHÔNG có kênh IPC nhận --kho hợp lệ → thoát 3, TỪ CHỐI (--kho chỉ nhận từ tiến trình cha), kho còn nguyên', khoIpc.status === 3
    && /TỪ CHỐI chạy — --kho chỉ nhận từ tiến trình cha \(kênh IPC\)/.test(cuoi(khoIpc)) && fs.existsSync(path.join(KHO7, 'giu.txt')), moTa(khoIpc));
  const dongD2 = [...d2.ra.matchAll(/lượt \d+ đóng: (\S+)/g)].map((m) => m[1]), soLuotD2 = [...d2.ra.matchAll(/lượt \d+\/\d+ pid/g)].length;
  // Lượt nào cũng tự từ chối (fd 3 = IPC) — vòng SIGTERM của dungHet do T3/T4/T6 canh, ca này canh lối `ma === 3` → thoát 3.
  k('D2 lượt con TỪ CHỐI (cấu hình đọc lỗi) → cha thoát 3, dòng cuối là dòng TỪ CHỐI của con, mọi lượt đóng ≠ 0, không sót gia_lap_*',
    d2.status === 3 && /^Giả lập: TỪ CHỐI chạy — không đọc được ten_mien_production trong \/dev\/fd\/3$/.test(cuoi(d2)) && soLuotD2 >= 2
    && dongD2.length === soLuotD2 && !dongD2.includes('0') && !fs.readdirSync(TD2).length,
    `${moTa(d2)} · ${soLuotD2} lượt · đóng: ${dongD2.join(',') || '(không có)'} · sót ${fs.readdirSync(TD2).join(',') || 0}`);
  k("D3 chayGL: con in 'Lượt' cắt đôi ký tự qua hai lần ghi → đọc đúng 'Lượt'", d3a.ra === 'Lượt\n', JSON.stringify(d3a.ra));
  k("D3 chayTheoDoi (cùng khuôn): đọc đúng 'Lượt'", d3b.ra === 'Lượt\n', JSON.stringify(d3b.ra));
  console.log('\n[A2] kho tạm, data/');
  k('máy chủ hỏng (--may-chu thư mục rỗng) → giả lập sập, thoát 2, dòng cuối là dòng SẬP', sap.status === 2 && SAP.test(cuoi(sap)), moTa(sap));
  await kiemData();
  const sot = fs.readdirSync(TAM).filter((f) => f.startsWith('gia_lap_'));
  k('mọi thư mục gia_lap_* đã xoá, kể cả lần sập', sot.length === 0, sot.join(', '));
  console.log('\n[E2] đột biến trên bản sao server/ — đúng bất biến phải lệch');
  DOT_BIEN.forEach(([ma, file, , , , kb, bb], i) => {
    if (saos[i].loi) return k(`${ma} (${file})`, false, saos[i].loi);
    const r = dotBien[i];
    k(`${ma} → KB${kb} → ${bb}`, r.status === 1 && new RegExp(`KB${kb} → ${bb}:`).test(r.ra),
      moTa(r) + ' · ' + (r.ra.split('\n').filter((l) => / → I\d/.test(l)).join(' | ') || 'không có dòng lệch bất biến'));
  });

  return duLieuTay();
}

async function duLieuTay() {
  // ── I2: kho dữ liệu tay (không có chặn máy chủ nào để bỏ) ───────────────
  console.log('\n[I2] câu SQL mã bill mồ côi trên kho dữ liệu tay');
  const { createClient } = require(require.resolve('@libsql/client', { paths: [GOC] }));
  const kho = createClient({ url: 'file:' + path.join(TAM, 'i2.db') });
  const q = async (sql, a = []) => (await kho.execute({ sql, args: a })).rows;
  await q('CREATE TABLE pos_orders (id INTEGER PRIMARY KEY, code TEXT)');
  await q('CREATE TABLE pos_signup_codes (id INTEGER PRIMARY KEY, code TEXT, order_id INTEGER, claimed_at TEXT, diem_nhan_luc TEXT, nhap_luc TEXT)');   // nhap_luc: bước 095
  await q("INSERT INTO pos_orders (id, code) VALUES (1, 'D1')");
  await q("INSERT INTO pos_signup_codes (code, order_id) VALUES ('MA1', 1)");
  // P26c (H5): xoá đơn giữ mã ĐÃ dùng làm vết — không tính mồ côi (đã claim / đã nhân điểm).
  await q("INSERT INTO pos_signup_codes (code, order_id, claimed_at) VALUES ('DUNG1', 98, '2026-10-12')");
  await q("INSERT INTO pos_signup_codes (code, order_id, diem_nhan_luc) VALUES ('DUNG2', 98, '2026-10-12')");
  // LAM-TRON-1b: mã chỉ nhận tiền thừa qua App (nhap_luc, không diem_nhan_luc) — xoá đơn cũng giữ làm vết
  await q("INSERT INTO pos_signup_codes (code, order_id, nhap_luc) VALUES ('DUNG3', 98, '2026-12-17T10:05:30')");
  const { BAT_BIEN, DIEM_KHI_THU_TU: MOC, HUY_TRU_DIEM_TU: MOC_HUY, DIEM_THAT_TU: MOC_THAT } = require(path.join(GL, 'bat_bien.js'));
  const sach = await BAT_BIEN.I2(q, {});
  k('mã gắn đơn có thật; mã ĐÃ dùng của đơn đã xoá → I2 ra 0 dòng', sach.length === 0, JSON.stringify(sach));
  await q("INSERT INTO pos_signup_codes (code, order_id) VALUES ('MA2', NULL), ('MA3', 99)");
  const moCoi = await BAT_BIEN.I2(q, {});
  k('mã order_id NULL + mã trỏ đơn không có → I2 ra đúng 2 dòng', moCoi.length === 2, JSON.stringify(moCoi));
  kho.close();

  // ── LUOI-1: bất biến mới / mở rộng trên kho dữ liệu tay. [tên, bất biến, khung, SQL lệch thêm (null = bộ sạch), mẫu kết luận, ctx] ──
  console.log('\n[LUOI-1] I7 mở rộng · I8 đổi điểm · I12–I17 trên kho dữ liệu tay');
  const KHUNG = {
    // KHO-3a: I7 = phiếu bán kho POS. Bộ sạch: đơn D1 bán 2 món làm sẵn #5 — lô #1 (pha chế +5), phiếu bán #11 da_duyet trừ 2 từ lô #1.
    I7: ['CREATE TABLE pos_orders (id INTEGER PRIMARY KEY, code TEXT, status TEXT)',
      'CREATE TABLE pos_order_items (id INTEGER PRIMARY KEY, order_id INTEGER, product_id INTEGER, quantity REAL)',
      'CREATE TABLE kho_san_pham (pos_product_id INTEGER PRIMARY KEY, kieu TEXT)',
      'CREATE TABLE kho_phieu (id INTEGER PRIMARY KEY, loai TEXT, trang_thai TEXT, su_co TEXT, don_hang_id INTEGER, ghi_chu TEXT)',
      'CREATE TABLE kho_phieu_dong (id INTEGER PRIMARY KEY, phieu_id INTEGER, san_pham_id INTEGER, lo_id INTEGER, so_luong REAL)',
      'CREATE TABLE kho_lo (id INTEGER PRIMARY KEY, san_pham_id INTEGER)',
      "INSERT INTO pos_orders VALUES (1, 'D1', 'completed')", 'INSERT INTO pos_order_items VALUES (1, 1, 5, 2)', "INSERT INTO kho_san_pham VALUES (5, 'lam_san')",
      'INSERT INTO kho_lo VALUES (1, 5)', "INSERT INTO kho_phieu VALUES (10, 'PX', 'da_duyet', NULL, NULL, NULL)", 'INSERT INTO kho_phieu_dong VALUES (1, 10, 5, 1, 5)',
      "INSERT INTO kho_phieu VALUES (11, 'PS', 'da_duyet', 'ban_hang', 1, 'Đơn #1')", 'INSERT INTO kho_phieu_dong VALUES (2, 11, 5, 1, -2)'],
    I8: ["CREATE TABLE pos_settings (key TEXT, value TEXT)", "INSERT INTO pos_settings VALUES ('loyalty_enabled', 'true'), ('loyalty_earn_per_amount', '10000')",
      'CREATE TABLE pos_orders (id INTEGER PRIMARY KEY, code TEXT, total REAL, customer_phone TEXT, flash_discount REAL, payment_status TEXT, created_at TEXT, status TEXT, cancelled_at TEXT,'
        + ' cash_amount REAL, transfer_amount REAL, shipping_fee REAL, balance_amount REAL, parent_balance_amount REAL)',
      'CREATE TABLE pos_signup_codes (id INTEGER PRIMARY KEY, order_id INTEGER, diem_nhan_luc TEXT)',
      'CREATE TABLE pos_point_transactions (id INTEGER PRIMARY KEY, customer_phone TEXT, type TEXT, points INTEGER, order_id INTEGER)',
      'CREATE TABLE pos_voucher_grants (id INTEGER PRIMARY KEY, code TEXT, customer_phone TEXT, reward_id INTEGER, point_tx_id INTEGER)',
      'CREATE TABLE pos_reward_catalog (id INTEGER PRIMARY KEY, points_cost INTEGER, discount_type TEXT, discount_value REAL, max_discount REAL)',
      "INSERT INTO pos_point_transactions VALUES (1, 'S', 'redeem', -3, NULL)", "INSERT INTO pos_reward_catalog VALUES (1, 3, 'fixed', 5000, 2000)",
      "INSERT INTO pos_voucher_grants VALUES (1, 'MA1', 'S', 1, 1)"],
    I13: ['CREATE TABLE pos_discount_codes (code TEXT, usage_limit INTEGER, used_count INTEGER, discount_type TEXT, discount_value REAL)',
      "CREATE TABLE pos_orders (id INTEGER PRIMARY KEY, discount_code TEXT, discount_type TEXT, discount_value REAL, discount_amount REAL, status TEXT DEFAULT 'completed')",
      "INSERT INTO pos_discount_codes VALUES ('A', 1, 1, 'percent', 10), ('B', 5, 2, 'fixed', 5000), ('C', 0, 2, 'fixed', 3000)",
      "INSERT INTO pos_orders (id, discount_code, discount_type, discount_value, discount_amount) VALUES (7, 'C', 'fixed', 3000, 3000), (8, 'C', 'fixed', 3000, 3000)",
      "INSERT INTO pos_orders (id, discount_code, discount_type, discount_value, discount_amount) VALUES (1, 'a', 'percent', 10, 2500), (2, 'A', NULL, 0, 0), (3, 'B', 'fixed', 5000, 5000), (4, 'A', 'percent', 5, 1250), (6, 'A', 'fixed', 10, 10)",
      // P26c (H7): đơn đã huỷ / đã hoàn đã TRẢ lượt — không tính.
      "INSERT INTO pos_orders VALUES (9, 'B', 'fixed', 5000, 5000, 'cancelled'), (10, 'B', 'fixed', 5000, 5000, 'refunded')"],
    I14: ['CREATE TABLE pos_customer_packages (id INTEGER PRIMARY KEY, status TEXT, total_qty INTEGER, delivered_qty INTEGER, order_id INTEGER)',
      'CREATE TABLE pos_orders (id INTEGER PRIMARY KEY, code TEXT, status TEXT, customer_package_id INTEGER)',
      'CREATE TABLE pos_order_items (id INTEGER PRIMARY KEY, order_id INTEGER, product_id INTEGER, unit_price REAL, quantity INTEGER)',
      "INSERT INTO pos_customer_packages VALUES (1, 'active', 5, 3, 10), (2, 'active', 10, 1, NULL), (3, 'cancelled', 3, 2, 13), (7, 'active', 3, 0, 17)",
      "INSERT INTO pos_orders VALUES (10, 'MUA', 'completed', 1), (11, 'LAY', 'completed', 1), (12, 'LAYHUY', 'cancelled', 1), (13, 'MUAHUY', 'cancelled', 3), (16, 'LE', 'completed', NULL), (17, 'MUA0', 'completed', NULL)",
      'INSERT INTO pos_order_items VALUES (1, 10, -1, 300000, 1), (2, 10, 5, 0, 1), (3, 11, 5, 0, 2), (4, 12, 5, 0, 1), (5, 11, 6, 25000, 1), (6, 11, -1000001, 0, 1), (7, 16, 5, 25000, 1), (8, 17, -1, 300000, 1)'],
    I15: ['CREATE TABLE pos_orders (id INTEGER PRIMARY KEY, code TEXT, status TEXT, customer_phone TEXT)',
      'CREATE TABLE pos_order_items (id INTEGER PRIMARY KEY, order_id INTEGER, product_id INTEGER)',
      'CREATE TABLE pos_membership_purchases (id INTEGER PRIMARY KEY, order_id INTEGER)',
      "INSERT INTO pos_orders VALUES (1, 'THE', 'completed', 'S'), (2, 'THEHUY', 'cancelled', 'S'), (3, 'THEKHONGSDT', 'completed', NULL), (4, 'THUONG', 'completed', 'S'), (5, 'THESDTRONG', 'completed', '')",
      'INSERT INTO pos_order_items VALUES (1, 1, -1000001), (2, 2, -1000001), (3, 3, -1000001), (4, 4, 5), (5, 5, -1000001)', 'INSERT INTO pos_membership_purchases VALUES (1, 1)'],
    I16: ['CREATE TABLE pos_orders (id INTEGER PRIMARY KEY, code TEXT, cash_amount REAL, transfer_amount REAL)',
      'CREATE TABLE pos_order_log (id INTEGER PRIMARY KEY, order_id INTEGER, loai TEXT, chi_tiet TEXT)',
      "INSERT INTO pos_orders VALUES (1, 'D1', 25000, 0), (2, 'D2', 0, 20000)",
      `INSERT INTO pos_order_log VALUES (1, 1, 'doi', '{"sang":"transfer","so_tien":25000}'), (2, 1, 'thu', NULL), (3, 1, 'doi', '{"sang":"cash","so_tien":25000}'),
        (4, 2, 'doi', '{"sang":"transfer","so_tien":20000}')`],
    I17: ['CREATE TABLE pos_refund_requests (id INTEGER PRIMARY KEY, order_id INTEGER, customer_phone TEXT, refund_amount REAL, status TEXT, balance_transaction_id INTEGER)',
      'CREATE TABLE pos_balance_transactions (id INTEGER PRIMARY KEY, type TEXT, order_id INTEGER, customer_phone TEXT, amount REAL)',
      "INSERT INTO pos_refund_requests VALUES (1, 7, 'S', 30000, 'approved', 9), (2, 8, 'S', 5000, 'pending', NULL)",
      "INSERT INTO pos_balance_transactions VALUES (9, 'refund', 7, 'S', 30000)"],
  };
  // P26c: I11 (dòng 'hoan_goi'), I18 (cột tổng ví), I19 (khách nhận ≤ đã trả).
  KHUNG.I11 = ['CREATE TABLE pos_balance_transactions (id INTEGER PRIMARY KEY, type TEXT, order_id INTEGER, customer_phone TEXT, amount REAL, payment_method TEXT)',
    "INSERT INTO pos_balance_transactions VALUES (1, 'purchase', 7, 'S', -100000, 'cash'), (2, 'refund', 7, 'S', 100000, 'cash'), (3, 'refund', 7, 'S', 80000, 'hoan_goi')"];
  KHUNG.I18 = ['CREATE TABLE pos_wallets (phone TEXT, total_topup REAL, total_spent REAL)',
    'CREATE TABLE pos_balance_transactions (id INTEGER PRIMARY KEY, type TEXT, customer_phone TEXT, amount REAL, payment_method TEXT)',
    "INSERT INTO pos_wallets VALUES ('S', 105000, 35000)",
    "INSERT INTO pos_balance_transactions (type, customer_phone, amount) VALUES ('topup', 'S', 100000), ('adjust', 'S', 5000), ('purchase', 'S', -50000),"
      + " ('refund', 'S', 20000), ('adjust', 'S', -5000), ('compensation', 'S', 7000), ('debt_payment', 'S', 9000)",
    // H2: phần tiền mặt của đơn mua gói hoàn vào ví — dòng 'hoan_goi' không giảm tổng chi (soát vòng 1 lỗi 4).
    "INSERT INTO pos_balance_transactions (type, customer_phone, amount, payment_method) VALUES ('refund', 'S', 80000, 'hoan_goi')"];
  KHUNG.I19 = ['CREATE TABLE pos_orders (id INTEGER PRIMARY KEY, code TEXT, total REAL, debt_amount REAL)',
    'CREATE TABLE pos_balance_transactions (id INTEGER PRIMARY KEY, type TEXT, order_id INTEGER, amount REAL)',
    "INSERT INTO pos_orders VALUES (1, 'D1', 50000, 0), (2, 'D2', 50000, 30000)",
    "INSERT INTO pos_balance_transactions (type, order_id, amount) VALUES ('compensation', 1, 10000), ('refund', 1, 40000), ('compensation', 2, 20000), ('purchase', 1, -50000)"];
  // VOUCHER-3 I20 (voucher từng đơn). D1 không mã chung: giảm 30.000 = hạng 5.000 + voucher món 20.000 + 5.000; voucher ship 8.000 = giam_ship.
  // D2 mã chung KM: voucher món 10.000 ≤ 15.000. D3 ô mã cũ (discount_code = voucher của chính đơn): 7.000 = 7.000. D4 huỷ (voucher đã trả) còn giam_ship.
  // D5 dữ liệu trước VOUCHER-2 (so_tien_giam NULL) — không xét. D6 không voucher, không giảm phí giao.
  KHUNG.I20 = ['CREATE TABLE pos_orders (id INTEGER PRIMARY KEY, code TEXT, status TEXT, discount_code TEXT, discount REAL, flash_discount REAL, tier_discount REAL, giam_ship REAL)',
    'CREATE TABLE pos_discount_codes (code TEXT, giam_ship INTEGER)',
    'CREATE TABLE pos_voucher_grants (id INTEGER PRIMARY KEY, code TEXT, used_order_id INTEGER, so_tien_giam INTEGER)',
    "INSERT INTO pos_orders VALUES (1, 'D1', 'completed', NULL, 30000, 0, 5000, 8000), (2, 'D2', 'completed', 'KM', 15000, 0, 0, 0),"
      + " (3, 'D3', 'completed', 'VA', 7000, 0, 0, 0), (4, 'D4', 'cancelled', NULL, 0, 0, 0, 5000), (5, 'D5', 'completed', NULL, 9000, 0, 0, 0), (6, 'D6', 'completed', NULL, 0, 0, 0, 0)",
    "INSERT INTO pos_discount_codes VALUES ('V1', 0), ('V2', 0), ('VS', 1), ('V3', 0), ('VA', 0), ('VC', 0), ('KM', 0)",
    "INSERT INTO pos_voucher_grants (code, used_order_id, so_tien_giam) VALUES ('V1', 1, 20000), ('V2', 1, 5000), ('VS', 1, 8000), ('V3', 2, 10000), ('VA', 3, 7000), ('VC', 5, NULL)"];
  // KENH-1b I6 (đơn sàn: tiền sàn thu hộ san_tra là một cột tiền của đơn) — Q1 đơn quầy tiền mặt 25.000; S1 đơn sàn 92.000 (cột quầy 0, san_tra 92.000).
  KHUNG.I6 = ['CREATE TABLE pos_orders (id INTEGER PRIMARY KEY, code TEXT, total REAL, cash_amount REAL, transfer_amount REAL, balance_amount REAL,'
      + ' parent_balance_amount REAL, debt_amount REAL, san_tra INTEGER DEFAULT 0)',
    "INSERT INTO pos_orders VALUES (1, 'Q1', 25000, 25000, 0, 0, 0, 0, 0), (2, 'S1', 92000, 0, 0, 0, 0, 0, 92000)"];
  // KENH-1b I22 (đơn sàn) — số TAY: S1 GrabFood 2 Trà + 1 Cà phê = giá kênh 102.000, giảm quán 10.000 → tổng 92.000, phí 25.500, thuế 4.590, về 61.910.
  // S2 đơn sàn "Sàn huỷ" 31.000 (phí 7.750, thuế 1.395, về 21.855) — không hoàn. Q1 đơn quầy tiền mặt có SĐT, có dòng ví, đã huỷ hoàn tiền mặt (không xét).
  KHUNG.I22 = ['CREATE TABLE pos_orders (id INTEGER PRIMARY KEY, code TEXT, total REAL, cash_amount REAL, transfer_amount REAL, balance_amount REAL,'
      + ' parent_balance_amount REAL, debt_amount REAL, san_tra INTEGER DEFAULT 0, customer_phone TEXT, status TEXT, huy_ly_do_ma TEXT)',
    'CREATE TABLE pos_don_kenh (id INTEGER PRIMARY KEY, order_id INTEGER UNIQUE, kenh_id INTEGER, tong_gia_kenh INTEGER, giam_quan INTEGER, phi INTEGER, thue INTEGER, du_kien_ve INTEGER)',
    'CREATE TABLE pos_balance_transactions (id INTEGER PRIMARY KEY, customer_phone TEXT, type TEXT, amount REAL, order_id INTEGER)',
    'CREATE TABLE pos_hoan_tien_mat (id INTEGER PRIMARY KEY, order_id INTEGER UNIQUE, so_tien INTEGER, ly_do_ma TEXT)',
    "INSERT INTO pos_orders VALUES (1, 'Q1', 25000, 25000, 0, 0, 0, 0, 0, '0900000001', 'cancelled', 'khach_doi_y'),"
      + " (2, 'S1', 92000, 0, 0, 0, 0, 0, 92000, NULL, 'completed', NULL), (3, 'S2', 31000, 0, 0, 0, 0, 0, 31000, '', 'cancelled', 'san_huy')",
    'INSERT INTO pos_don_kenh VALUES (1, 2, 1, 102000, 10000, 25500, 4590, 61910), (2, 3, 1, 31000, 0, 7750, 1395, 21855)',
    "INSERT INTO pos_balance_transactions VALUES (1, '0900000001', 'purchase', -5000, 1)", "INSERT INTO pos_hoan_tien_mat VALUES (1, 1, 25000, 'khach_doi_y')"];
  KHUNG.I12 = KHUNG.I8.slice(2).concat(['CREATE TABLE pos_discount_codes (code TEXT, discount_type TEXT, discount_value REAL, usage_limit INTEGER, max_discount REAL)',
    "INSERT INTO pos_discount_codes VALUES ('MA1', 'fixed', 5000, 1, 2000)"]);
  // P22-23 (I8 luật thu đủ): P1 thu đủ 5 điểm · N1 ghi nợ 0 điểm · F1 Flash đã thu, đã nhận mã, 0 điểm. 10.000đ/điểm, hệ số mặc định 2.
  // DIEM-THAT-1: đơn đã thu trả tiền mặt bằng total (giữ nghĩa ca cũ), đơn ghi nợ chưa thu 0 đồng.
  const DON_I8 = (nNo = "'2026-11-01T10:00:00'") => ["INSERT INTO pos_orders (id, code, total, customer_phone, flash_discount, payment_status, created_at, cash_amount)"
    + " VALUES (11, 'P1', 50000, 'S', 0, 'paid', '2026-11-01T10:00:00', 50000),"
    + ` (12, 'N1', 50000, 'S', 0, 'pending', ${nNo}, 0), (13, 'F1', 50000, 'S', 5000, 'paid', '2026-11-01T10:00:00', 50000)`,
  "INSERT INTO pos_point_transactions VALUES (11, 'S', 'earn', 5, 11)", "INSERT INTO pos_signup_codes VALUES (13, 13, '2026-11-01T11:00:00')"];
  const NO_CO_DIEM = "INSERT INTO pos_point_transactions VALUES (12, 'S', 'earn', 5, 12)";
  // P24: H1 đơn đã thu 5 điểm rồi huỷ lúc `luc` (mặc định sau mốc) — thêm dòng trừ −5 thì sạch, thiếu thì đơn huỷ còn điểm.
  const HUY_I8 = (luc = "'2026-11-02T10:00:00'", tao = "'2026-11-01T10:00:00'", tt = 'paid') => [...DON_I8(), 'INSERT INTO pos_orders (id, code, total, customer_phone,'
    + ` flash_discount, payment_status, created_at, status, cancelled_at, cash_amount) VALUES (14, 'H1', 50000, 'S', 0, '${tt}', ${tao}, 'cancelled', ${luc},`
    + ` ${tt === 'paid' ? 50000 : 0})`, "INSERT INTO pos_point_transactions VALUES (14, 'S', 'earn', 5, 14)"];
  const TRU_I8 = "INSERT INTO pos_point_transactions VALUES (15, 'S', 'adjust', -5, 14)";
  // DIEM-THAT-1: V1 trả trọn bằng ví 50.000 (tiền thật 0 → 0 điểm) · G1 tiền mặt 30.000 có phí giao 5.000 (tiền thật 25.000 → 2 điểm, total → 3).
  const THAT_I8 = (tao = "'2026-11-01T10:00:00'") => ['INSERT INTO pos_orders (id, code, total, customer_phone, flash_discount, payment_status, created_at,'
    + ` cash_amount, transfer_amount, shipping_fee) VALUES (21, 'V1', 50000, 'S', 0, 'paid', ${tao}, 0, 0, 0),`
    + " (22, 'G1', 30000, 'S', 0, 'paid', '2026-11-01T10:00:00', 30000, 0, 5000)", "INSERT INTO pos_point_transactions VALUES (22, 'S', 'earn', 2, 22)"];
  const V1_CO_DIEM = "INSERT INTO pos_point_transactions VALUES (21, 'S', 'earn', 5, 21)";
  const truocMocThat = MOC_THAT ? `'${new Date(Date.parse(MOC_THAT + 'T00:00:00Z') - 1000).toISOString().slice(0, 19)}'` : "'(chưa có mốc)'";
  const truocMocHuy = MOC_HUY ? `'${new Date(Date.parse(MOC_HUY + 'T00:00:00Z') - 1000).toISOString().slice(0, 19)}'` : "'(chưa có mốc)'";
  const truocMoc = MOC ? `'${new Date(Date.parse(MOC + 'T00:00:00Z') - 1000).toISOString().slice(0, 19)}'` : "'(chưa có mốc)'";
  const QUAY = (tang = [], giao = []) => ({ soQuay: { tangMa: new Map(tang), giaoGoi: new Map(giao) } });
  const CA = [
    ['I7 sạch: đơn bán ↔ đúng một phiếu bán da_duyet trừ đúng 2', 'I7', 'I7', [], null, {}],
    ['I7 hai phiếu bán cho một đơn', 'I7', 'I7', ["INSERT INTO kho_phieu VALUES (12, 'PS', 'da_duyet', 'ban_hang', 1, NULL)"], /^đơn D1: 2 phiếu bán/, {}],
    ['I7 đơn bán KHÔNG có phiếu bán (không trừ kho)', 'I7', 'I7', ['DELETE FROM kho_phieu_dong WHERE phieu_id = 11', 'DELETE FROM kho_phieu WHERE id = 11',
      'UPDATE pos_order_items SET quantity = 0'], /^đơn D1: 0 phiếu bán/, {}],
    ['I7 đơn đã huỷ mà phiếu bán vẫn da_duyet (không trả kho)', 'I7', 'I7', ["UPDATE pos_orders SET status = 'cancelled'"], /^đơn D1 \(cancelled\): phiếu bán da_duyet, phải huy$/, {}],
    ['I7 sạch: đơn huỷ — phiếu bán huy (trả kho)', 'I7', 'I7', ["UPDATE pos_orders SET status = 'cancelled'", "UPDATE kho_phieu SET trang_thai = 'huy' WHERE id = 11"], null, {}],
    ['I7 sạch: đơn huỷ "bỏ đi" — phiếu giữ da_duyet, ghi hao hụt', 'I7', 'I7', ["UPDATE pos_orders SET status = 'cancelled'",
      "UPDATE kho_phieu SET ghi_chu = 'Đơn #1 · hao hụt: huỷ đơn — đồ đã pha bỏ đi' WHERE id = 11"], null, {}],
    ['I7 đơn còn hiệu lực mà phiếu bán đã huy', 'I7', 'I7', ["UPDATE kho_phieu SET trang_thai = 'huy' WHERE id = 11"], /^đơn D1 \(completed\): phiếu bán huy, phải da_duyet$/, {}],
    ['I7 đơn đã xoá mà phiếu bán vẫn da_duyet', 'I7', 'I7', ['DELETE FROM pos_order_items', 'DELETE FROM pos_orders'], /^phiếu bán #11 của đơn #1 không còn — vẫn da_duyet$/, {}],
    ['I7 sạch: đơn đã xoá — phiếu bán huy', 'I7', 'I7', ['DELETE FROM pos_order_items', 'DELETE FROM pos_orders', "UPDATE kho_phieu SET trang_thai = 'huy' WHERE id = 11"], null, {}],
    ['I7 phiếu bán trừ thiếu (1 thay vì 2)', 'I7', 'I7', ['UPDATE kho_phieu_dong SET so_luong = -1 WHERE id = 2'], /^đơn D1: món #5 bán 2, phiếu bán trừ 1$/, {}],
    ['I7 phiếu bán trừ thừa (3 thay vì 2)', 'I7', 'I7', ['UPDATE kho_phieu_dong SET so_luong = -3 WHERE id = 2'], /^đơn D1: món #5 bán 2, phiếu bán trừ 3$/, {}],
    ['I7 lô thành phẩm âm (bán 6 từ lô 5)', 'I7', 'I7', ['UPDATE kho_phieu_dong SET so_luong = -6 WHERE id = 2', 'UPDATE pos_order_items SET quantity = 6'],
      /^lô thành phẩm #1 âm -1$/, {}],
    ['I7 sạch: lô về 0 đúng ngưỡng (bán 5 từ lô 5)', 'I7', 'I7', ['UPDATE kho_phieu_dong SET so_luong = -5 WHERE id = 2', 'UPDATE pos_order_items SET quantity = 5'], null, {}],
    ['I7 sạch: món pha tại chỗ không soát lượng thành phẩm', 'I7', 'I7', ["UPDATE kho_san_pham SET kieu = 'pha_tai_cho'", 'DELETE FROM kho_phieu_dong WHERE id = 2'], null, {}],
    ['I7 sạch: đơn chỉ gói / thẻ (dòng ảo product_id < 0) không cần phiếu bán', 'I7', 'I7', ["INSERT INTO pos_orders VALUES (2, 'G1', 'completed')",
      'INSERT INTO pos_order_items VALUES (2, 2, -3, 1)'], null, {}],
    ['I8 sạch: dòng đổi điểm −3 ↔ một quà giá 3', 'I8', 'I8', [], null, {}],
    ['I8 đổi trừ 2 điểm (ít hơn giá)', 'I8', 'I8', ['UPDATE pos_point_transactions SET points = -2'], /-2 điểm, 1 quà trỏ tới, quà giá 3/, {}],
    ['I8 đổi trừ 4 điểm (nhiều hơn giá)', 'I8', 'I8', ['UPDATE pos_point_transactions SET points = -4'], /-4 điểm, 1 quà trỏ tới, quà giá 3/, {}],
    ['I8 dòng đổi không quà nào trỏ tới', 'I8', 'I8', ['UPDATE pos_voucher_grants SET point_tx_id = 99'], /0 quà trỏ tới/, {}],
    ['I8 dòng đổi 0 điểm không quà nào trỏ tới (chỉ vế số quà)', 'I8', 'I8', ['UPDATE pos_point_transactions SET points = 0', 'UPDATE pos_voucher_grants SET point_tx_id = 99'], /0 điểm, 0 quà trỏ tới/, {}],
    ['I8 hai quà trỏ một dòng đổi', 'I8', 'I8', ["INSERT INTO pos_voucher_grants VALUES (2, 'MA2', 'S', 1, 1)"], /2 quà trỏ tới/, {}],
    ['I8 loại dòng điểm lạ', 'I8', 'I8', ["INSERT INTO pos_point_transactions VALUES (2, 'S', 'tang', 5, NULL)"], /loại dòng điểm lạ "tang"/, {}],
    ['I8 dòng điểm không có loại (NULL)', 'I8', 'I8', ["INSERT INTO pos_point_transactions VALUES (2, 'S', NULL, 5, NULL)"], /loại dòng điểm lạ "null"/, {}],
    ['I8 sạch (P22-23): đơn thu đủ 5 điểm; đơn ghi nợ 0; đơn Flash đã nhận mã 0', 'I8', 'I8', DON_I8(), null, {}],
    ['I8 đơn ghi nợ có điểm', 'I8', 'I8', [...DON_I8(), NO_CO_DIEM], /^đơn N1: 5 điểm, đúng luật là 0$/, {}],
    ['I8 đơn thu đủ thiếu điểm', 'I8', 'I8', [...DON_I8(), 'DELETE FROM pos_point_transactions WHERE id = 11'], /^đơn P1: 0 điểm, đúng luật là 5$/, {}],
    ['I8 đơn Flash nhận mã bill có điểm (luật cũ round(g×k))', 'I8', 'I8', [...DON_I8(), "INSERT INTO pos_point_transactions VALUES (13, 'S', 'earn', 10, 13)"],
      /^đơn F1: 10 điểm, đúng luật là 0$/, {}],
    ['I8 sạch Đối soát thật: đơn ghi nợ tạo 1 giây trước mốc, có điểm theo luật cũ', 'I8', 'I8', [...DON_I8(truocMoc), NO_CO_DIEM], null, { thuc: true }],
    ['I8 Đối soát thật: đơn ghi nợ có điểm tạo ĐÚNG mốc', 'I8', 'I8', [...DON_I8(`'${MOC}T00:00:00'`), NO_CO_DIEM], /^đơn N1: 5 điểm/, { thuc: true }],
    ['I8 Đối soát thật: đơn trước mốc sai cả luật cũ (7 điểm)', 'I8', 'I8',
      [...DON_I8(truocMoc), "INSERT INTO pos_point_transactions VALUES (12, 'S', 'earn', 7, 12)"], /^đơn N1: 7 điểm, đúng luật là 0$/, { thuc: true }],
    ['I8 giả lập (không ctx.thuc): đơn ghi nợ trước mốc có điểm', 'I8', 'I8', [...DON_I8(truocMoc), NO_CO_DIEM], /^đơn N1: 5 điểm/, {}],
    ['I8 sạch (P24): đơn huỷ có earn 5 + dòng adjust −5 gắn đơn', 'I8', 'I8', [...HUY_I8(), TRU_I8], null, {}],
    ['I8 (P24) đơn đã huỷ còn điểm (không dòng trừ)', 'I8', 'I8', HUY_I8(), /^đơn H1: 5 điểm, đúng luật là 0$/, {}],
    ['I8 (P24) dòng trừ thiếu: −4 cho earn 5', 'I8', 'I8', [...HUY_I8(), TRU_I8.replace('-5', '-4')], /^đơn H1: 1 điểm, đúng luật là 0$/, {}],
    ['I8 sạch Đối soát thật (P24): đơn huỷ 1 giây trước mốc huỷ còn điểm (luật cũ)', 'I8', 'I8', HUY_I8(truocMocHuy), null, { thuc: true }],
    ['I8 sạch Đối soát thật (P24, ngày gộp): đơn huỷ 1 giây trước mốc huỷ, ĐÃ có dòng trừ', 'I8', 'I8', [...HUY_I8(truocMocHuy), TRU_I8], null, { thuc: true }],
    ['I8 sạch Đối soát thật (P24): đơn huỷ dữ liệu cũ KHÔNG cancelled_at, còn điểm', 'I8', 'I8', HUY_I8('NULL'), null, { thuc: true }],
    ['I8 Đối soát thật (P24): đơn huỷ trước mốc huỷ, dòng trừ thiếu (−4)', 'I8', 'I8', [...HUY_I8(truocMocHuy), TRU_I8.replace('-5', '-4')],
      /^đơn H1: 1 điểm, đúng luật là 5$/, { thuc: true }],
    ['I8 Đối soát thật (P24): đơn huỷ ĐÚNG mốc huỷ còn điểm', 'I8', 'I8', HUY_I8(`'${MOC_HUY}T00:00:00'`), /^đơn H1: 5 điểm, đúng luật là 0$/, { thuc: true }],
    ['I8 giả lập (P24, không ctx.thuc): đơn huỷ trước mốc huỷ còn điểm', 'I8', 'I8', HUY_I8(truocMocHuy), /^đơn H1: 5 điểm, đúng luật là 0$/, {}],
    ['I8 Đối soát thật (P24): đơn TẠO trước mốc thu đủ nhưng huỷ sau mốc huỷ, còn điểm', 'I8', 'I8', HUY_I8(undefined, truocMoc),
      /^đơn H1: 5 điểm, đúng luật là 0$/, { thuc: true }],
    // Đơn GHI NỢ (pending): luật cũ P22-23 cho 5, luật mới cho 0 — hai luật KHÁC số, khoá vế `huyCu ||` của phép tha luật cũ.
    ['I8 sạch Đối soát thật (P24): đơn ghi nợ tạo trước mốc thu đủ, huỷ trước mốc huỷ, còn điểm luật cũ', 'I8', 'I8',
      HUY_I8(truocMocHuy, truocMoc, 'pending'), null, { thuc: true }],
    ['I8 Đối soát thật (P24): đơn ghi nợ tạo trước mốc thu đủ, huỷ trước mốc huỷ, 7 điểm (sai cả hai luật)', 'I8', 'I8',
      [...HUY_I8(truocMocHuy, truocMoc, 'pending'), "UPDATE pos_point_transactions SET points = 7 WHERE id = 14"], /^đơn H1: 7 điểm, đúng luật là 0$/, { thuc: true }],
    // Đơn CHƯA huỷ (cancelled_at NULL) thiếu điểm ở Đối soát thật phải lệch — khoá vế `r.status === 'cancelled'` của huyCu (soát vòng 3).
    ['I8 Đối soát thật (P24): đơn thu đủ CHƯA huỷ thiếu điểm', 'I8', 'I8', [...DON_I8(), 'DELETE FROM pos_point_transactions WHERE id = 11'],
      /^đơn P1: 0 điểm, đúng luật là 5$/, { thuc: true }],
    ['I8 (P24) dòng adjust KHÔNG gắn đơn', 'I8', 'I8', ["INSERT INTO pos_point_transactions VALUES (2, 'S', 'adjust', -1, NULL)"], /loại dòng điểm lạ "adjust"/, {}],
    ['I8 sạch (DIEM-THAT-1): đơn ví trọn 0 điểm; đơn tiền mặt có phí giao 2 điểm (tiền thật / per)', 'I8', 'I8', THAT_I8(), null, {}],
    ['I8 (DIEM-THAT-1) đơn ví trọn có điểm theo total', 'I8', 'I8', [...THAT_I8(), V1_CO_DIEM], /^đơn V1: 5 điểm, đúng luật là 0$/, {}],
    // Soát vòng 1: cột tiền LẺ (nợ lẻ thu đủ, chiết khấu %) — 24.999,6 − 5.000 = 19.999,6 → làm tròn 20.000 → 2 điểm như tienTinhDiem (bỏ làm tròn → 1).
    ['I8 sạch (DIEM-THAT-1): tiền mặt lẻ 24.999,6 − phí giao 5.000 làm tròn như tienTinhDiem → 2 điểm', 'I8', 'I8',
      [...THAT_I8(), 'UPDATE pos_orders SET cash_amount = 24999.6 WHERE id = 22'], null, {}],
    ['I8 (DIEM-THAT-1) đơn có phí giao, điểm theo total (3)', 'I8', 'I8', [...THAT_I8(), 'UPDATE pos_point_transactions SET points = 3 WHERE id = 22'],
      /^đơn G1: 3 điểm, đúng luật là 2$/, {}],
    ['I8 sạch Đối soát thật (DIEM-THAT-1): đơn ví trọn tạo 1 giây trước mốc, điểm theo total (luật cũ)', 'I8', 'I8', [...THAT_I8(truocMocThat), V1_CO_DIEM], null, { thuc: true }],
    ['I8 Đối soát thật (DIEM-THAT-1): đơn ví trọn tạo ĐÚNG mốc, điểm theo total', 'I8', 'I8', [...THAT_I8(`'${MOC_THAT}T00:00:00'`), V1_CO_DIEM],
      /^đơn V1: 5 điểm, đúng luật là 0$/, { thuc: true }],
    ['I8 giả lập (DIEM-THAT-1, không ctx.thuc): đơn ví trọn trước mốc, điểm theo total', 'I8', 'I8', [...THAT_I8(truocMocThat), V1_CO_DIEM],
      /^đơn V1: 5 điểm, đúng luật là 0$/, {}],
    ['I12 sạch: quà ↔ dòng redeem cùng SĐT, mã đúng trị giá, dùng 1 lần', 'I12', 'I12', [], null, {}],
    ['I12 quà trỏ dòng không phải redeem', 'I12', 'I12', ["UPDATE pos_point_transactions SET type = 'earn'"], /dòng điểm earn/, {}],
    ['I12 dòng redeem của SĐT khác', 'I12', 'I12', ["UPDATE pos_point_transactions SET customer_phone = 'KHAC'"], /mã MA1/, {}],
    ['I12 dòng redeem −2 (ít hơn giá)', 'I12', 'I12', ['UPDATE pos_point_transactions SET points = -2'], /dòng điểm redeem -2 \(giá 3\)/, {}],
    ['I12 dòng redeem −4 (nhiều hơn giá)', 'I12', 'I12', ['UPDATE pos_point_transactions SET points = -4'], /dòng điểm redeem -4 \(giá 3\)/, {}],
    ['I12 mã trùng hai dòng (chỉ vế số mã)', 'I12', 'I12', ["INSERT INTO pos_discount_codes VALUES ('MA1', 'fixed', 5000, 1, 2000)"], /, 2 mã fixed 5000/, {}],
    ['I12 mã mất trần giảm (0 thay vì 2.000)', 'I12', 'I12', ['UPDATE pos_discount_codes SET max_discount = 0'], /trần 0 \(quà 2000\)/, {}],
    ['I12 mã trần 1.999 (thấp hơn quà 1)', 'I12', 'I12', ['UPDATE pos_discount_codes SET max_discount = 1999'], /trần 1999 \(quà 2000\)/, {}],
    ['I12 mã trần 2.001 (cao hơn quà 1 — khách được giảm thêm)', 'I12', 'I12', ['UPDATE pos_discount_codes SET max_discount = 2001'], /trần 2001 \(quà 2000\)/, {}],
    ['I12 mã trị giá 4.999', 'I12', 'I12', ['UPDATE pos_discount_codes SET discount_value = 4999'], /fixed 4999 \(quà fixed 5000\)/, {}],
    ['I12 mã trị giá 5.001', 'I12', 'I12', ['UPDATE pos_discount_codes SET discount_value = 5001'], /fixed 5001 \(quà fixed 5000\)/, {}],
    ['I12 mã loại % thay cố định', 'I12', 'I12', ["UPDATE pos_discount_codes SET discount_type = 'percent'"], /percent 5000/, {}],
    ['I12 mã dùng tối đa 2', 'I12', 'I12', ['UPDATE pos_discount_codes SET usage_limit = 2'], /dùng tối đa 2/, {}],
    ['I12 mã dùng tối đa 0 (không giới hạn)', 'I12', 'I12', ['UPDATE pos_discount_codes SET usage_limit = 0'], /dùng tối đa 0/, {}],
    ['I13 sạch: đơn đã áp + lượt tay; đơn gõ mã không áp (trống / cùng loại khác trị giá / khác loại cùng trị giá) không tính; mã không giới hạn dùng 2 lần', 'I13', 'I13', [], null, QUAY([['B', 1]])],
    ['I13 dùng 0, có 1 đơn đã áp (phía dưới)', 'I13', 'I13', ["UPDATE pos_discount_codes SET used_count = 0 WHERE code = 'A'"], /mã A: đã dùng 0\/1, đơn đã áp 1/, QUAY([['B', 1]])],
    ['I13 dùng 3, 1 đơn + 1 tay (phía trên)', 'I13', 'I13', ["UPDATE pos_discount_codes SET used_count = 3 WHERE code = 'B'"], /mã B: đã dùng 3\/5, đơn đã áp 1 \+ quầy tăng tay 1/, QUAY([['B', 1]])],
    ['I13 vượt giới hạn dù khớp số đơn', 'I13', 'I13', ["UPDATE pos_discount_codes SET used_count = 2 WHERE code = 'A'", "INSERT INTO pos_orders (id, discount_code, discount_type, discount_value, discount_amount) VALUES (5, 'A', 'percent', 10, 2500)"], /mã A: đã dùng 2\/1, đơn đã áp 2/, QUAY([['B', 1]])],
    ['I13 (P26c) huỷ / hoàn mà KHÔNG trả lượt: dùng 3, 1 đơn còn + 1 tay', 'I13', 'I13', ["UPDATE pos_discount_codes SET used_count = 3 WHERE code = 'B'"],
      /mã B: đã dùng 3\/5, đơn đã áp 1 \+ quầy tăng tay 1/, QUAY([['B', 1]])],
    ['I14 sạch: mua lấy ngay, lấy (+ thẻ 0đ), lấy đã huỷ, gói tay + /deliver, gói huỷ, đơn lẻ, mua không lấy ngay', 'I14', 'I14', [], null, QUAY([], [[2, 1]])],
    ['I14 đã giao 4 > đơn 3 (phía trên)', 'I14', 'I14', ['UPDATE pos_customer_packages SET delivered_qty = 4 WHERE id = 1'], /gói #1: đã giao 4, đơn lấy từ gói 3/, QUAY([], [[2, 1]])],
    ['I14 đã giao 2 < đơn 3 (phía dưới)', 'I14', 'I14', ['UPDATE pos_customer_packages SET delivered_qty = 2 WHERE id = 1'], /gói #1: đã giao 2, đơn lấy từ gói 3/, QUAY([], [[2, 1]])],
    ['I14 /deliver không ghi sổ quầy', 'I14', 'I14', [], /gói #2: đã giao 1, đơn lấy từ gói 0 \+ quầy giao tay 0/, QUAY()],
    ['I14 đã giao vượt tổng', 'I14', 'I14', ["INSERT INTO pos_customer_packages VALUES (4, 'cancelled', 2, 3, NULL)"], /gói #4: đã giao 3 > tổng 2/, QUAY([], [[2, 1]])],
    ['I14 gói của đơn mua đã huỷ còn dùng được', 'I14', 'I14', ["INSERT INTO pos_customer_packages VALUES (5, 'active', 3, 0, 13)"], /gói #5 \(active\) của đơn mua #13 đã huỷ/, QUAY([], [[2, 1]])],
    ['I14 gói của đơn mua đã xoá còn dùng được', 'I14', 'I14', ["INSERT INTO pos_customer_packages VALUES (5, 'active', 3, 0, 99)"], /của đơn mua #99 đã xoá/, QUAY([], [[2, 1]])],
    ['I14 đơn trỏ gói không còn', 'I14', 'I14', ["INSERT INTO pos_orders VALUES (14, 'MOCOI', 'cancelled', 77)"], /đơn MOCOI trỏ gói #77 không còn/, QUAY([], [[2, 1]])],
    ['I14 đơn mua gói lấy ngay không trỏ gói của nó', 'I14', 'I14', ["INSERT INTO pos_customer_packages VALUES (6, 'active', 3, 0, 15)",
      "INSERT INTO pos_orders VALUES (15, 'MUA2', 'completed', NULL)", 'INSERT INTO pos_order_items VALUES (9, 15, 5, 0, 1)'], /đơn mua gói MUA2 lấy ngay/, QUAY([], [[2, 1]])],
    ['I15 sạch: đơn thẻ có 1 dòng mua; đơn thẻ đã huỷ / không SĐT / đơn thường không có', 'I15', 'I15', [], null, {}],
    ['I15 đơn thẻ 0 dòng mua (phía dưới)', 'I15', 'I15', ['DELETE FROM pos_membership_purchases'], /đơn mua thẻ THE: 0 dòng/, {}],
    ['I15 đơn thẻ 2 dòng mua (phía trên)', 'I15', 'I15', ['INSERT INTO pos_membership_purchases VALUES (2, 1)'], /đơn mua thẻ THE: 2 dòng/, {}],
    ['I15 dòng mua thẻ của đơn đã huỷ', 'I15', 'I15', ['INSERT INTO pos_membership_purchases VALUES (2, 2)'], /dòng mua thẻ #2 của đơn #2 đã huỷ/, {}],
    ['I15 dòng mua thẻ của đơn không còn', 'I15', 'I15', ['INSERT INTO pos_membership_purchases VALUES (2, 99)'], /dòng mua thẻ #2 của đơn #99 không còn/, {}],
    ['I16 sạch: dòng đổi CUỐI khớp tiền trên đơn (đổi sang tiền mặt; đổi sang chuyển khoản)', 'I16', 'I16', [], null, {}],
    ['I16 đổi sang chuyển khoản mà tiền mặt chưa về 0', 'I16', 'I16', ['UPDATE pos_orders SET cash_amount = 1, transfer_amount = 19999 WHERE id = 2'], /đơn D2: nhật ký đổi sang transfer 20000, đơn ghi tiền mặt 1 · CK 19999/, {}],
    ['I16 đơn vẫn chuyển khoản sau khi đổi sang tiền mặt', 'I16', 'I16', ['UPDATE pos_orders SET cash_amount = 0, transfer_amount = 25000 WHERE id = 1'], /đổi sang cash 25000, đơn ghi tiền mặt 0/, {}],
    ['I16 số tiền đổi 24.999', 'I16', 'I16', [`UPDATE pos_order_log SET chi_tiet = '{"sang":"cash","so_tien":24999}' WHERE id = 3`], /đổi sang cash 24999/, {}],
    ['I16 số tiền đổi 25.001', 'I16', 'I16', [`UPDATE pos_order_log SET chi_tiet = '{"sang":"cash","so_tien":25001}' WHERE id = 3`], /đổi sang cash 25001/, {}],
    ['I16 đổi sang tiền mặt mà CK chưa về 0', 'I16', 'I16', ['UPDATE pos_orders SET cash_amount = 24999, transfer_amount = 1 WHERE id = 1'], /tiền mặt 24999 · CK 1/, {}],
    ['I17 sạch: duyệt gắn đúng dòng refund; yêu cầu chờ không cần', 'I17', 'I17', [], null, {}],
    ['I17 duyệt không gắn dòng sổ', 'I17', 'I17', ['UPDATE pos_refund_requests SET balance_transaction_id = NULL WHERE id = 1'], /gắn dòng sổ \(không có\)/, {}],
    ['I17 gắn dòng không phải refund', 'I17', 'I17', ["UPDATE pos_balance_transactions SET type = 'topup'"], /gắn dòng sổ #9 topup/, {}],
    ['I17 gắn dòng của đơn khác', 'I17', 'I17', ['UPDATE pos_balance_transactions SET order_id = 8'], /yêu cầu hoàn #1/, {}],
    ['I17 gắn dòng của SĐT khác', 'I17', 'I17', ["UPDATE pos_balance_transactions SET customer_phone = 'KHAC'"], /yêu cầu hoàn #1/, {}],
    ['I17 dòng sổ 29.999 (ít hơn)', 'I17', 'I17', ['UPDATE pos_balance_transactions SET amount = 29999'], /refund 29999, hoàn 30000/, {}],
    ['I17 dòng sổ 30.001 (nhiều hơn)', 'I17', 'I17', ['UPDATE pos_balance_transactions SET amount = 30001'], /refund 30001, hoàn 30000/, {}],
    ['I11 sạch (P26c, H2): hoàn ví = ví đã trả; phần tiền mặt của đơn mua gói ghi hoan_goi không tính', 'I11', 'I11', [], null, {}],
    ['I11 hoàn 100.001 > ví đã trả 100.000 (dòng thường)', 'I11', 'I11', ['UPDATE pos_balance_transactions SET amount = 100001 WHERE id = 2'],
      /hoàn 100\.001đ > ví này đã trả 100\.000đ/, {}],
    ['I11 dòng hoan_goi ghi nhầm cách thường → tính vào', 'I11', 'I11', ["UPDATE pos_balance_transactions SET payment_method = 'cash' WHERE id = 3"],
      /hoàn 180\.000đ > ví này đã trả 100\.000đ/, {}],
    ['I18 sạch: nạp 100.000 + điều chỉnh +5.000; chi 50.000 − hoàn 20.000 + điều chỉnh −5.000; đền / trả nợ / hoan_goi không tính', 'I18', 'I18', [], null, {}],
    ['I18 hoàn hoan_goi mà giảm tổng chi (−45.000)', 'I18', 'I18', ['UPDATE pos_wallets SET total_spent = -45000'], /tổng chi -45\.000đ \(sổ 35\.000đ\)/, {}],
    ['I18 tổng chi 35.001 (phía trên)', 'I18', 'I18', ['UPDATE pos_wallets SET total_spent = 35001'], /tổng chi 35\.001đ \(sổ 35\.000đ\)/, {}],
    ['I18 tổng chi 34.999 (phía dưới)', 'I18', 'I18', ['UPDATE pos_wallets SET total_spent = 34999'], /tổng chi 34\.999đ \(sổ 35\.000đ\)/, {}],
    ['I18 hoàn không giảm tổng chi (đổi dấu soCot) → 75.000', 'I18', 'I18', ['UPDATE pos_wallets SET total_spent = 75000'], /tổng chi 75\.000đ/, {}],
    ['I18 tổng nạp 105.001', 'I18', 'I18', ['UPDATE pos_wallets SET total_topup = 105001'], /tổng nạp 105\.001đ \(sổ 105\.000đ\)/, {}],
    ['I19 sạch: đơn 50.000 đền 10.000 + hoàn 40.000 = đã trả; đơn nợ 30.000 đền 20.000 = đã trả 20.000', 'I19', 'I19', [], null, {}],
    ['I19 hoàn 40.001 → nhận 50.001 > 50.000', 'I19', 'I19', ["UPDATE pos_balance_transactions SET amount = 40001 WHERE type = 'refund'"],
      /đơn D1: khách nhận lại 50\.001đ > đã trả 50\.000đ/, {}],
    ['I19 đơn còn nợ: đền 20.001 > đã trả 20.000', 'I19', 'I19', ["UPDATE pos_balance_transactions SET amount = 20001 WHERE order_id = 2"],
      /đơn D2: khách nhận lại 20\.001đ > đã trả 20\.000đ/, {}],
    ['I20 sạch: không mã chung (= BẰNG) · mã chung (≤) · ô mã cũ · đơn huỷ · dữ liệu cũ NULL · đơn không voucher', 'I20', 'I20', [], null, {}],
    ['I20 voucher ship 8.000 ≠ giam_ship 8.001', 'I20', 'I20', ['UPDATE pos_orders SET giam_ship = 8001 WHERE id = 1'], /^đơn D1: voucher ship 8\.000đ ≠ giảm phí giao 8\.001đ$/, {}],
    ['I20 không mã chung: tổng giảm 30.001 (phía trên)', 'I20', 'I20', ['UPDATE pos_orders SET discount = 30001 WHERE id = 1'],
      /^đơn D1: giảm 30\.001đ − flash 0đ − hạng 5\.000đ ≠ voucher món 25\.000đ \(không mã chung\)$/, {}],
    ['I20 không mã chung: tổng giảm 29.999 (phía dưới)', 'I20', 'I20', ['UPDATE pos_orders SET discount = 29999 WHERE id = 1'], /^đơn D1: giảm 29\.999đ .*≠ voucher món 25\.000đ/, {}],
    ['I20 có mã chung: voucher món 10.000 > giảm 9.999', 'I20', 'I20', ['UPDATE pos_orders SET discount = 9999 WHERE id = 2'],
      /^đơn D2: voucher món 10\.000đ > giảm 9\.999đ − flash 0đ − hạng 0đ \(có mã chung KM\)$/, {}],
    ['I20 có mã chung: phần mã chung đúng 0 (giảm 10.000) — sạch', 'I20', 'I20', ['UPDATE pos_orders SET discount = 10000 WHERE id = 2'], null, {}],
    ['I20 ô mã cũ là voucher của đơn → so BẰNG (7.001 lệch)', 'I20', 'I20', ['UPDATE pos_orders SET discount = 7001 WHERE id = 3'], /^đơn D3: giảm 7\.001đ .*≠ voucher món 7\.000đ/, {}],
    // KHOP-TIEN-2b: tiền đợt giảm giá nằm trong cột discount — đơn đợt + voucher không được báo lệch oan, và vẫn bắt khi cột giảm sai
    ['I20 đợt 2.000 + hạng 5.000 + voucher 25.000 = giảm 32.000 — sạch', 'I20', 'I20',
      ['ALTER TABLE pos_orders ADD COLUMN giam_dot REAL', 'UPDATE pos_orders SET giam_dot = 2000, discount = 32000 WHERE id = 1'], null, {}],
    ['I20 đợt 2.000 mà cột giảm thiếu phần đợt → lệch', 'I20', 'I20', ['ALTER TABLE pos_orders ADD COLUMN giam_dot REAL', 'UPDATE pos_orders SET giam_dot = 2000 WHERE id = 1'],
      /^đơn D1: giảm 30\.000đ − flash 0đ − hạng 5\.000đ − đợt 2\.000đ ≠ voucher món 25\.000đ \(không mã chung\)$/, {}],
    ['I20 giảm phí giao không có voucher ship', 'I20', 'I20', ['UPDATE pos_orders SET giam_ship = 3000 WHERE id = 6'], /^đơn D6: giảm phí giao 3\.000đ không có voucher ship$/, {}],
    ['I20 số voucher âm (tổng không đổi: −5 và +5)', 'I20', 'I20', ["INSERT INTO pos_voucher_grants (code, used_order_id, so_tien_giam) VALUES ('V1', 2, -5), ('V2', 2, 5)"],
      /^đơn D2: 1 voucher ghi số giảm âm \/ lẻ$/, {}],
    // soát vòng 2 VOUCHER-3: duyệt hoàn (refunds.js đổi 'refunded'; traLuotMa gỡ used_order_id của voucher, giữ giam_ship) — đơn hoàn KHÔNG xét.
    ['I20 đơn đã hoàn (refunded) còn giảm phí giao 8.000, voucher ship đã gỡ → KHÔNG báo', 'I20', 'I20',
      ["INSERT INTO pos_orders VALUES (7, 'D7', 'refunded', NULL, 0, 0, 0, 8000)"], null, {}],
    // KENH-1b — I6 cộng tiền sàn thu hộ (san_tra); ±1đ như mọi đơn (orders.js POST /: `Math.abs(paymentSum - total) > 1`).
    ['I6 sạch: đơn quầy tiền mặt + đơn sàn (cột quầy 0, san_tra = tổng 92.000)', 'I6', 'I6', [], null, {}],
    ['I6 đơn sàn san_tra 92.001 (lệch 1đ — trong ±1) → không báo', 'I6', 'I6', ['UPDATE pos_orders SET san_tra = 92001 WHERE id = 2'], null, {}],
    ['I6 đơn sàn san_tra 92.002 (lệch 2đ) → báo', 'I6', 'I6', ['UPDATE pos_orders SET san_tra = 92002 WHERE id = 2'], /^đơn S1: đã ghi 92\.002đ ≠ tổng 92\.000đ, lệch 2đ$/, {}],
    ['I6 đơn sàn san_tra 0 (mất tiền sàn) → báo', 'I6', 'I6', ['UPDATE pos_orders SET san_tra = 0 WHERE id = 2'], /^đơn S1: đã ghi 0đ ≠ tổng 92\.000đ/, {}],
    // KENH-1b — I22 đơn sàn: mỗi ca CHỈ vi phạm một vế (K3). (b)(c) số nguyên tất định → so BẰNG: lệch 1đ là lệch, cả hai phía.
    ['I22 sạch: đơn sàn completed + đơn "Sàn huỷ" không hoàn + đơn quầy có SĐT / ví / hoàn tiền mặt (không xét)', 'I22', 'I22', [], null, {}],
    ['I22 (a) đơn sàn ghi tiền mặt 1đ', 'I22', 'I22', ['UPDATE pos_orders SET cash_amount = 1 WHERE id = 2'], /^đơn S1: đơn sàn ghi tiền quầy \(tiền mặt 1đ · CK 0đ · ví 0đ · ví mẹ 0đ · nợ 0đ\)$/, {}],
    ['I22 (a) đơn sàn ghi nợ 1đ', 'I22', 'I22', ['UPDATE pos_orders SET debt_amount = 1 WHERE id = 3'], /^đơn S2: đơn sàn ghi tiền quầy \(.*nợ 1đ\)$/, {}],
    // soát vòng 2: mỗi cột tiền quầy một ca (I6 cho ±1đ nên không đỡ được ca 1đ — đột biến bỏ từng cột phải đỏ)
    ['I22 (a) đơn sàn ghi CK 1đ', 'I22', 'I22', ['UPDATE pos_orders SET transfer_amount = 1 WHERE id = 2'], /^đơn S1: đơn sàn ghi tiền quầy \(tiền mặt 0đ · CK 1đ · ví 0đ · ví mẹ 0đ · nợ 0đ\)$/, {}],
    ['I22 (a) đơn sàn ghi ví 1đ', 'I22', 'I22', ['UPDATE pos_orders SET balance_amount = 1 WHERE id = 2'], /^đơn S1: đơn sàn ghi tiền quầy \(tiền mặt 0đ · CK 0đ · ví 1đ · ví mẹ 0đ · nợ 0đ\)$/, {}],
    ['I22 (a) đơn sàn ghi ví mẹ 1đ', 'I22', 'I22', ['UPDATE pos_orders SET parent_balance_amount = 1 WHERE id = 2'], /^đơn S1: đơn sàn ghi tiền quầy \(tiền mặt 0đ · CK 0đ · ví 0đ · ví mẹ 1đ · nợ 0đ\)$/, {}],
    ['I22 (a) đơn sàn san_tra 91.999 ≠ tổng 92.000', 'I22', 'I22', ['UPDATE pos_orders SET san_tra = 91999 WHERE id = 2'], /^đơn S1: đơn sàn san_tra 91\.999đ ≠ tổng 92\.000đ$/, {}],
    ['I22 (a) đơn sàn có SĐT khách', 'I22', 'I22', ["UPDATE pos_orders SET customer_phone = '0900000009' WHERE id = 2"], /^đơn S1: đơn sàn gắn SĐT khách 0900000009$/, {}],
    ['I22 (b) tổng giá kênh 102.001 (ngay trên) → tổng ≠ giá kênh − giảm', 'I22', 'I22', ['UPDATE pos_don_kenh SET tong_gia_kenh = 102001 WHERE order_id = 2'],
      /^đơn S1: tổng 92\.000đ ≠ tổng giá kênh 102\.001đ − giảm quán chịu 10\.000đ$/, {}],
    ['I22 (b) giảm quán chịu 10.001 (ngay dưới phía tổng) → lệch', 'I22', 'I22', ['UPDATE pos_don_kenh SET giam_quan = 10001 WHERE order_id = 2'],
      /^đơn S1: tổng 92\.000đ ≠ tổng giá kênh 102\.000đ − giảm quán chịu 10\.001đ$/, {}],
    ['I22 (c) dự kiến về 61.911 (ngay trên)', 'I22', 'I22', ['UPDATE pos_don_kenh SET du_kien_ve = 61911 WHERE order_id = 2'],
      /^đơn S1: dự kiến về 61\.911đ ≠ tổng 92\.000đ − phí 25\.500đ − thuế 4\.590đ$/, {}],
    ['I22 (c) dự kiến về 21.854 (ngay dưới, đơn Sàn huỷ)', 'I22', 'I22', ['UPDATE pos_don_kenh SET du_kien_ve = 21854 WHERE order_id = 3'],
      /^đơn S2: dự kiến về 21\.854đ ≠ tổng 31\.000đ − phí 7\.750đ − thuế 1\.395đ$/, {}],
    ['I22 (d) đơn quầy có san_tra 1đ', 'I22', 'I22', ['UPDATE pos_orders SET san_tra = 1 WHERE id = 1'], /^đơn Q1: không phải đơn sàn mà ghi tiền sàn thu hộ 1đ$/, {}],
    ['I22 (d) lý do "Sàn huỷ" trên đơn quầy', 'I22', 'I22', ["UPDATE pos_orders SET huy_ly_do_ma = 'san_huy' WHERE id = 1"], /^đơn Q1: lý do "Sàn huỷ" trên đơn không phải đơn sàn$/, {}],
    ['I22 (e) đơn sàn có dòng sổ ví gắn đơn (hoàn vào ví)', 'I22', 'I22', ["INSERT INTO pos_balance_transactions VALUES (2, '0900000002', 'refund', 31000, 3)"],
      /^đơn S2: đơn sàn có 1 dòng sổ ví gắn đơn \(sàn giữ tiền — không hoàn\)$/, {}],
    ['I22 (e) đơn sàn có dòng hoàn tiền mặt / CK', 'I22', 'I22', ["INSERT INTO pos_hoan_tien_mat VALUES (2, 3, 0, 'san_huy')"],
      /^đơn S2: đơn sàn có 1 dòng hoàn tiền mặt \/ CK \(sàn giữ tiền — không hoàn\)$/, {}],
  ];
  for (const [i, [tenCa, bb, khung, them, mau, ctx]] of CA.entries()) {
    let ten = tenCa;
    const kt = createClient({ url: 'file:' + path.join(TAM, `luoi1_${i}.db`) });
    let ra;
    try {
      for (const sql of [...KHUNG[khung], ...them]) await kt.execute(sql);
      ra = await BAT_BIEN[bb]((sql, a = []) => kt.execute({ sql, args: a }).then((r) => r.rows), ctx);
    } catch (e) { ra = null; ten += ` — SẬP: ${e.message}`; }
    kt.close();
    k(ten, !!ra && (mau ? ra.length === 1 && mau.test(ra[0]) : ra.length === 0), JSON.stringify(ra));
  }
  return ket();
}

main().catch((e) => { k('bài thử sập', false, e.stack || e.message); ket(); });
