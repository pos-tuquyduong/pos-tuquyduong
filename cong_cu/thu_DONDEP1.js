#!/usr/bin/env node
/**
 * ════════════════════════════════════════════════════════════════════════════
 *  THỬ DON-DEP-1 — dọn: khởi động bớt lượt gọi kho · bài cũ dùng hàm kiểm số bước · giả lập hết đỏ oan vì data/
 * ════════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:   node cong_cu/thu_DONDEP1.js [--may-chu <thư mục server>]
 *  A3  khởi động HAI lần trên cùng kho tạm (cong_cu/do_khoi_dong.js — bộ đếm dùng chung với số đo của việc): lần 2 (kho đã có dữ liệu = hình
 *      dạng thật trên Render) không gửi ALTER ADD COLUMN nào, không INSERT / ROLLBACK pos_nang_cap, mỗi PRAGMA table_info ≤ 1 lần.
 *      K5: cột thật sự thiếu (ở ba bảng khác nhau) VẪN được thêm lại; bước chưa ghi VẪN chạy; bước ghi tên khác VẪN hỏng.
 *  A1  hai bài cũ (thu_KHACHAPP1 R6, thu_KHO1 B1) dùng kiemSoBuoc, không tự đếm.
 *  A4  thu_gia_lap.js --chi-kiem-data: tiến trình KHÁC ghi data/ giữa chừng → bài vẫn xanh; giả lập ghi vào kho riêng của bài → đỏ.
 *  H   (vòng sửa thêm) KHOÁ kho thật: giả lập TỪ CHỐI (thoát 3) khi thư mục tạm / --kho nằm TRONG hoặc TRÙNG data/ của kho thật — kể cả qua
 *      liên kết; thư mục cạnh data/ (tiền tố giống) và --kho hợp lệ KHÔNG bị chặn oan. Nhận --gia-lap <thư mục giả lập> như thu_gia_lap.js.
 * ════════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn, fork } = require('child_process');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = fs.realpathSync(path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server')));
const iGL = process.argv.indexOf('--gia-lap');
const GIA_LAP = path.resolve(iGL > 0 ? process.argv[iGL + 1] : path.join(GOC, 'cong_cu', 'gia_lap'));

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const doc = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return ''; } };
const dem = (cau, re) => [...cau].filter(([s]) => re.test(s)).reduce((t, [, n]) => t + n, 0);

/** Chạy một tiến trình con tới hết; trả { status, ra }. */
const chay = (args, han = 240000, env) => new Promise((xong) => {
  const c = spawn(process.execPath, args, { cwd: GOC, env });
  let ra = '';
  c.stdout.setEncoding('utf8'); c.stderr.setEncoding('utf8');
  c.stdout.on('data', (d) => { ra += d; }); c.stderr.on('data', (d) => { ra += d; });
  const hen = setTimeout(() => c.kill('SIGKILL'), han);
  c.on('close', (status) => { clearTimeout(hen); xong({ status, ra: ra.replace(/\x1b\[[0-9;]*m/g, '') }); });
});
const dongHong = (r) => r.ra.split('\n').filter((l) => /✗/.test(l)).map((l) => l.trim().slice(0, 160)).join(' | ');

async function main() {
  // ── A3 ────────────────────────────────────────────────────────────────────
  muc('[A3] khởi động bớt lượt gọi kho (kho tạm, hai lần liền)');
  const { dungMay } = require('./do_khoi_dong');
  const may = dungMay(MAY_CHU);
  const db = may.db;
  const cauTruc = async () => JSON.stringify(await db.query("SELECT type, name, sql FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' ORDER BY name"));
  const lan1 = await may.khoiDong();
  const ct1 = await cauTruc();
  const lan2 = await may.khoiDong();
  k('C0 kho mới khởi động không hỏng, lần 2 cấu trúc y hệt lần 1', db.layNangCapHong() === null && (await cauTruc()) === ct1, String(db.layNangCapHong()));
  const nAlter = dem(lan2.cau, /^ALTER TABLE \w+ ADD COLUMN/);
  k('C1 lần 2: không ALTER ADD COLUMN nào gửi xuống kho (mọi cột đã có)', nAlter === 0, `${nAlter} câu ALTER`);
  const nIns = dem(lan2.cau, /^INSERT INTO pos_nang_cap/), nRb = dem(lan2.cau, /^ROLLBACK$/), nCm = dem(lan2.cau, /^COMMIT$/);
  k('C2 lần 2: không INSERT pos_nang_cap, không ROLLBACK, không COMMIT (bước đã ghi không mở giao dịch)', nIns === 0 && nRb === 0 && nCm === 0, `INSERT ${nIns} · ROLLBACK ${nRb} · COMMIT ${nCm}`);
  const pragma = [...lan2.cau].filter(([s]) => /^PRAGMA table_info/.test(s));
  const lap = pragma.filter(([, n]) => n > 1).map(([s, n]) => `${s} ×${n}`);
  k('C3 lần 2: mỗi PRAGMA table_info đọc đúng MỘT lần (không đọc lại cho từng cột)', pragma.length >= 1 && !lap.length, lap.join(' · ') || 'không có PRAGMA nào');
  k(`C4 lần 2 ít lượt hơn gốc đo được (261) tối thiểu 40 — đo ${lan2.luot}`, lan2.luot <= 261 - 40, `lần 1: ${lan1.luot} · lần 2: ${lan2.luot}`);

  // K5 — cột THẬT SỰ thiếu ở ba bảng khác nhau vẫn được thêm lại, và chỉ ba câu ALTER (không ALTER thừa)
  const cot = async (bang) => (await db.query(`PRAGMA table_info(${bang})`)).map((c) => c.name);
  const hu = [['pos_orders', 'tier_discount'], ['pos_products', 'ton_luc'], ['pos_customers', 'pin_khoa_den']];
  for (const [b, c] of hu) await db.run(`ALTER TABLE ${b} DROP COLUMN ${c}`);
  const conThieu = [];
  for (const [b, c] of hu) if ((await cot(b)).includes(c)) conThieu.push(`${b}.${c}`);
  k('D0 dựng ca: ba cột đã bị xoá thật', !conThieu.length, 'còn: ' + conThieu.join(', '));
  const lan3 = await may.khoiDong();
  const sau = [];
  for (const [b, c] of hu) if (!(await cot(b)).includes(c)) sau.push(`${b}.${c}`);
  k('D1 khởi động lại: ba cột thiếu (ba bảng khác nhau) được thêm lại đủ', !sau.length && db.layNangCapHong() === null, 'vẫn thiếu: ' + sau.join(', '));
  k('D2 chỉ đúng ba câu ALTER ADD COLUMN gửi xuống kho (một cột thiếu = một câu; không ALTER thừa)', dem(lan3.cau, /^ALTER TABLE \w+ ADD COLUMN/) === 3, `${dem(lan3.cau, /^ALTER TABLE \w+ ADD COLUMN/)} câu`);

  // K5 — câu ALTER KHÔNG phải ADD COLUMN (RENAME COLUMN của kho cũ còn min_spend) vẫn phải chạy thẳng, không bị hàm đọc-một-lần nuốt
  await db.run('ALTER TABLE pos_membership_tiers RENAME COLUMN card_price TO min_spend');
  await may.khoiDong();
  const cotHang = await cot('pos_membership_tiers');
  k('D2b kho cũ còn cột min_spend → khởi động đổi lại thành card_price (câu RENAME đi thẳng xuống kho)', cotHang.includes('card_price') && !cotHang.includes('min_spend'), cotHang.join(','));

  // K5 — bước nâng cấp
  const so19 = await db.queryOne('SELECT so, ten FROM pos_nang_cap WHERE so = 19');
  await db.run('DELETE FROM pos_nang_cap WHERE so = 19');
  const lan4 = await may.khoiDong();
  const ghiLai = await db.queryOne('SELECT ten FROM pos_nang_cap WHERE so = 19');
  k('D3 bước CHƯA ghi (xoá dòng 19) vẫn chạy lại và ghi đủ — không ghi nhầm là đã chạy', ghiLai?.ten === so19?.ten && db.layNangCapHong() === null, JSON.stringify(ghiLai));
  k('D4 đúng MỘT INSERT pos_nang_cap và một COMMIT (chỉ bước thiếu)', dem(lan4.cau, /^INSERT INTO pos_nang_cap/) === 1 && dem(lan4.cau, /^COMMIT$/) === 1,
    `INSERT ${dem(lan4.cau, /^INSERT INTO pos_nang_cap/)} · COMMIT ${dem(lan4.cau, /^COMMIT$/)}`);
  await db.run("UPDATE pos_nang_cap SET ten = '019_ten_khac' WHERE so = 19");
  await may.khoiDong();
  const hongTen = db.layNangCapHong();
  k('D5 số đã ghi với TÊN KHÁC tệp hiện tại → hỏng "đánh số lại" (không bỏ qua im lặng)', /019_ten_khac/.test(String(hongTen)) && /đánh số lại/.test(String(hongTen)), String(hongTen));
  await db.run('UPDATE pos_nang_cap SET ten = ? WHERE so = 19', [so19?.ten ?? '019_so_hoa_don']);
  await may.khoiDong();
  k('D6 sửa lại tên → khởi động sạch', db.layNangCapHong() === null, String(db.layNangCapHong()));

  // ── A1 ────────────────────────────────────────────────────────────────────
  muc('[A1] bài cũ dùng hàm kiểm số bước của BUOC-KHOA-1');
  const kha = doc(path.join(__dirname, 'thu_KHACHAPP1.js'));
  const r6 = kha.slice(kha.indexOf("thu('R6'"), kha.indexOf("thu('", kha.indexOf("thu('R6'") + 8));
  k('G1 thu_KHACHAPP1 R6 gọi kiemSoBuoc và đòi kết quả rỗng, không tự Set(so).size', /kiemSoBuoc\(/.test(r6) && /!loiBuoc\.length/.test(r6) && !/new Set\(/.test(r6), r6.slice(0, 80));
  const kho = doc(path.join(__dirname, 'thu_KHO1.js'));
  const b1 = kho.slice(kho.indexOf("k('B1 khởi động lần 1"), kho.indexOf("k('B1c"));
  k('G2 thu_KHO1 B1 có điều kiện kiemSoBuoc rỗng', /kiemSoBuoc\(/.test(kho) && /!loiSoBuoc\.length/.test(b1), b1.slice(0, 80));

  // ── A4 ────────────────────────────────────────────────────────────────────
  muc('[A4] thu_gia_lap.js --chi-kiem-data: không đỏ oan vì tiến trình khác ghi data/');
  const GL = path.join(__dirname, 'thu_gia_lap.js');
  const thuTam = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_dondep1_'));
  const DATA = path.join(GOC, 'data');
  const coSanData = fs.existsSync(DATA);
  const rieng = await chay([GL, '--chi-kiem-data']);
  k('F1 chạy riêng → xanh, có dòng tổng', rieng.status === 0 && /\d+ đạt · 0 hỏng/.test(rieng.ra), `thoát ${rieng.status} · ${dongHong(rieng)}`);
  // Một tiến trình khác (như bài dựng máy chủ thật với kho thử) ghi data/ GIỮA lúc bài chạy.
  const ghiNgoai = path.join(DATA, `thu_dondep1_${process.pid}.tmp`);
  fs.mkdirSync(DATA, { recursive: true });
  let nhip = 0;
  const hen = setInterval(() => { try { fs.writeFileSync(ghiNgoai, String(++nhip)); } catch { /* data/ vừa bị dọn */ } }, 40);
  const chung = await chay([GL, '--chi-kiem-data']);
  clearInterval(hen);
  try { fs.rmSync(ghiNgoai, { force: true }); if (!coSanData) fs.rmSync(DATA, { recursive: true, force: true }); } catch { /* */ }
  k('F2 tiến trình khác ghi data/ giữa chừng (≥ 5 lần ghi) → bài VẪN xanh (K5: luồng hợp lệ không bị chặn oan)', nhip >= 5 && chung.status === 0 && /\d+ đạt · 0 hỏng/.test(chung.ra), `ghi ${nhip} lần · thoát ${chung.status} · ${dongHong(chung)}`);
  // Giả lập GIẢ (chỉ theo hợp đồng dòng lệnh --may-chu) ghi vào data/ cạnh bản chép server/ của bài → bài phải ĐỎ đúng câu.
  const glRo = path.join(thuTam, 'gia_lap_ro');
  fs.mkdirSync(glRo);
  fs.writeFileSync(path.join(glRo, 'chay.js'), `const fs = require('fs'), path = require('path');
const i = process.argv.indexOf('--may-chu');
const d = path.join(path.resolve(process.argv[i + 1]), '..', 'data');
fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'pos_thu.db'), 'ro ri');
console.log('Giả lập: 33 kịch bản · 18 bất biến · ĐẠT');\n`);
  const ro = await chay([GL, '--chi-kiem-data', '--gia-lap', glRo]);
  k('F3 giả lập ghi vào data/ cạnh server/ của bài → ĐỎ đúng câu "data/ của bản chép KHÔNG đổi"', ro.status === 1 && /✗ .*data\/ của bản chép.*không đổi/i.test(ro.ra), `thoát ${ro.status} · ${dongHong(ro) || ro.ra.trim().split('\n').pop()}`);

  // ── H · KHOÁ kho thật (vòng sửa thêm) ──────────────────────────────────────
  muc('[H] giả lập TỪ CHỐI khi thư mục tạm / --kho nằm trong data/ của kho thật');
  // Cây dựng sẵn: goc/ = "kho POS" (giả lập chép vào goc/cong_cu/gia_lap, goc/data/ là data/ của cây chứa giả lập); may/ = máy chủ ĐANG chạy
  // (--may-chu may/server → ketNoiKho trỏ may/data/); data_ke_ben/ cạnh data/ (tiền tố giống, KHÔNG phải kho thật); duong_data → liên kết về may/data.
  const cay = path.join(thuTam, 'cay');
  const glChep = path.join(cay, 'goc', 'cong_cu', 'gia_lap');
  const mayCayThat = path.join(cay, 'may', 'server');
  fs.mkdirSync(path.join(cay, 'goc', 'data'), { recursive: true });
  fs.mkdirSync(path.join(cay, 'may', 'server'), { recursive: true });
  fs.mkdirSync(path.join(cay, 'may', 'data', 'sau'), { recursive: true });
  fs.mkdirSync(path.join(cay, 'may', 'data', '..x'));   // tên bắt đầu bằng hai chấm NHƯNG nằm trong data/ (không phải thư mục cha)
  fs.mkdirSync(path.join(cay, 'may', 'data_ke_ben'), { recursive: true });
  fs.symlinkSync(path.join(cay, 'may', 'data'), path.join(cay, 'duong_data'));
  fs.writeFileSync(path.join(cay, 'may', 'data', 'pos_thu.db'), 'kho that');
  fs.mkdirSync(path.join(cay, 'ngoai', 'kho_that'), { recursive: true });   // máy chủ 2: data/ của nó là LIÊN KẾT tới kho_that (nơi khác)
  fs.mkdirSync(path.join(cay, 'may2', 'server'), { recursive: true });
  fs.symlinkSync(path.join(cay, 'ngoai', 'kho_that'), path.join(cay, 'may2', 'data'));
  fs.symlinkSync(mayCayThat, path.join(cay, 'lk_server'));   // --may-chu là LIÊN KẾT: `..` theo chữ ≠ `..` thật
  fs.mkdirSync(path.join(cay, 'may4', 'server'), { recursive: true });   // máy chủ 4: CHƯA có data/ (bản clone mới)
  fs.cpSync(GIA_LAP, glChep, { recursive: true, dereference: true });
  const mayCay = path.join(cay, 'may', 'server');
  const cauHinh = path.join(GOC, 'tu_chay', 'cau_hinh.json');
  const moiTruong = (tmp) => ({ PATH: process.env.PATH, TMPDIR: tmp || os.tmpdir() });   // sạch: không biến máy thật, không REPL_ID; TMPDIR LUÔN tường minh (máy có TMPDIR ≠ /tmp)
  const khoaTmp = (tmp, mayChu = mayCay) => chay([path.join(glChep, 'chay.js'), '--may-chu', mayChu, '--cau-hinh', cauHinh, '--chi-kiem-an-toan'], 60000, moiTruong(tmp));
  const tuChoi = /TỪ CHỐI chạy — .*nằm trong data\/ của kho thật/;
  const h0 = await khoaTmp('');
  k('H0 thư mục tạm bình thường → qua ("an toàn: qua", thoát 0) — luồng hợp lệ không bị chặn', h0.status === 0 && /an toàn: qua/.test(h0.ra), `thoát ${h0.status} · ${h0.ra.trim().slice(-120)}`);
  const h1 = await khoaTmp(path.join(cay, 'may', 'data'));
  k('H1 thư mục tạm CHÍNH LÀ data/ của máy chủ đang chạy → TỪ CHỐI, thoát 3', h1.status === 3 && tuChoi.test(h1.ra), `thoát ${h1.status} · ${h1.ra.trim().slice(-120)}`);
  const h2 = await khoaTmp(path.join(cay, 'may', 'data', 'sau'));
  k('H2 thư mục tạm nằm SÂU trong data/ → TỪ CHỐI, thoát 3', h2.status === 3 && tuChoi.test(h2.ra), `thoát ${h2.status} · ${h2.ra.trim().slice(-120)}`);
  const h12 = await khoaTmp(path.join(cay, 'may', 'data', '..x'));
  k('H12 thư mục tạm tên "..x" NẰM TRONG data/ (không phải ".." lên cha) → TỪ CHỐI', h12.status === 3 && tuChoi.test(h12.ra), `thoát ${h12.status} · ${h12.ra.trim().slice(-120)}`);
  const h3 = await khoaTmp(path.join(cay, 'goc', 'data'));
  k('H3 thư mục tạm trong data/ của cây chứa giả lập (máy chủ chạy là cây KHÁC) → TỪ CHỐI, thoát 3', h3.status === 3 && tuChoi.test(h3.ra), `thoát ${h3.status} · ${h3.ra.trim().slice(-120)}`);
  const h4 = await khoaTmp(path.join(cay, 'duong_data'));
  k('H4 thư mục tạm là LIÊN KẾT về data/ → TỪ CHỐI (so realpath, không so chuỗi)', h4.status === 3 && tuChoi.test(h4.ra), `thoát ${h4.status} · ${h4.ra.trim().slice(-120)}`);
  const h5 = await khoaTmp(path.join(cay, 'may', 'data_ke_ben'));
  k('H5 thư mục CẠNH data/ có tiền tố giống (data_ke_ben) → KHÔNG chặn oan (K5)', h5.status === 0 && /an toàn: qua/.test(h5.ra), `thoát ${h5.status} · ${h5.ra.trim().slice(-120)}`);
  const h8 = await chay([path.join(glChep, 'chay.js'), '--cau-hinh', cauHinh, '--chi-kiem-an-toan', '--may-chu'], 60000, moiTruong(''));
  k('H8 --may-chu đứng cuối, THIẾU giá trị → khoá không ném lỗi thô (không thoát 1 kèm stack); phép an toàn vẫn qua', h8.status === 0 && !/ERR_INVALID_ARG_TYPE/.test(h8.ra), `thoát ${h8.status} · ${h8.ra.trim().slice(0, 140)}`);
  const h9 = await khoaTmp(path.join(cay, 'ngoai', 'kho_that'), path.join(cay, 'may2', 'server'));
  k('H9 data/ của máy chủ là LIÊN KẾT tới nơi khác; thư mục tạm nằm ở nơi đó → TỪ CHỐI (realpath CẢ data/)', h9.status === 3 && tuChoi.test(h9.ra), `thoát ${h9.status} · ${h9.ra.trim().slice(-120)}`);
  const h10 = await khoaTmp(path.join(cay, 'may', 'data'), path.join(cay, 'lk_server'));
  k('H10 --may-chu là LIÊN KẾT (../data theo chữ là cây khác) → vẫn TỪ CHỐI khi thư mục tạm nằm trong data/ THẬT của nó (realpath --may-chu)', h10.status === 3 && tuChoi.test(h10.ra), `thoát ${h10.status} · ${h10.ra.trim().slice(-120)}`);
  const h11 = await khoaTmp('', path.join(cay, 'may4', 'server'));
  k('H11 máy chủ CHƯA có data/ (bản clone mới) + thư mục tạm bình thường → KHÔNG ném, qua (K5)', h11.status === 0 && /an toàn: qua/.test(h11.ra), `thoát ${h11.status} · ${h11.ra.trim().slice(-120)}`);
  // --kho của lượt: chỉ nhận qua kênh IPC (fork) và chỉ tên gia_lap_xxxxxx nằm NGAY trong thư mục tạm — liên kết gia_lap_xxxxxx → data/ vẫn lọt phép tên.
  const chayKho = (kho) => new Promise((xong) => {
    const c = fork(path.join(glChep, 'chay.js'), ['--may-chu', mayCay, '--cau-hinh', cauHinh, '--luot', '1', '--kho', kho], { cwd: GOC, env: moiTruong(''), silent: true });
    let ra = '';
    c.stdout.setEncoding('utf8'); c.stderr.setEncoding('utf8');
    c.stdout.on('data', (d) => { ra += d; }); c.stderr.on('data', (d) => { ra += d; });
    const hen = setTimeout(() => c.kill('SIGKILL'), 60000);
    c.on('close', (status) => { clearTimeout(hen); xong({ status, ra }); });
  });
  const lienKet = path.join(os.tmpdir(), 'gia_lap_' + Math.random().toString(36).slice(2, 8).padEnd(6, 'x'));
  fs.symlinkSync(path.join(cay, 'may', 'data'), lienKet);
  const h6 = await chayKho(lienKet);
  try { fs.rmSync(lienKet, { force: true }); } catch { /* */ }
  k('H6 --kho là liên kết gia_lap_xxxxxx → data/ (qua được phép kiểm tên) → TỪ CHỐI, thoát 3, nói rõ --kho', h6.status === 3 && /TỪ CHỐI chạy — --kho nằm trong data\/ của kho thật/.test(h6.ra), `thoát ${h6.status} · ${h6.ra.trim().slice(-140)}`);
  const khoThat = fs.mkdtempSync(path.join(os.tmpdir(), 'gia_lap_'));
  const h7 = await chayKho(khoThat);
  try { fs.rmSync(khoThat, { recursive: true, force: true }); } catch { /* */ }
  k('H7 --kho hợp lệ (thư mục tạm thật, rỗng) → khoá KHÔNG chặn: đi qua tới main() rồi SẬP thoát 2 (cây thử không có máy chủ thật)', h7.status === 2 && /Giả lập: SẬP/.test(h7.ra), `thoát ${h7.status} · ${h7.ra.trim().slice(-140)}`);
  // kho.db CÓ SẴN trong --kho là liên kết về data/pos_thu.db: thư mục --kho nằm ngoài data/ nên phép trong/bằng lọt; kho của cha luôn là thư mục MỚI, rỗng.
  const khoCoDb = fs.mkdtempSync(path.join(os.tmpdir(), 'gia_lap_'));
  fs.symlinkSync(path.join(cay, 'may', 'data', 'pos_thu.db'), path.join(khoCoDb, 'kho.db'));
  const h13 = await chayKho(khoCoDb);
  const khoSauKhiChay = fs.readFileSync(path.join(cay, 'may', 'data', 'pos_thu.db'), 'utf8');
  try { fs.rmSync(khoCoDb, { recursive: true, force: true }); } catch { /* */ }
  k('H13 --kho đã có kho.db (liên kết về data/pos_thu.db) → TỪ CHỐI, thoát 3, nói rõ kho.db; kho thật không bị chạm', h13.status === 3 && /TỪ CHỐI chạy — --kho đã có kho\.db/.test(h13.ra) && khoSauKhiChay === 'kho that', `thoát ${h13.status} · ${h13.ra.trim().slice(-140)}`);
  try { fs.rmSync(cay, { recursive: true, force: true }); } catch { /* */ }

  try { fs.rmSync(thuTam, { recursive: true, force: true }); } catch { /* */ }
  console.log(`\n  ${dat} đạt · ${hong} hỏng\n`);
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { console.error('✗ Bài thử sập:', e.stack || e.message); process.exit(2); });
