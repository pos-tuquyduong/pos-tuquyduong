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
 * ════════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = fs.realpathSync(path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server')));

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const doc = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return ''; } };
const dem = (cau, re) => [...cau].filter(([s]) => re.test(s)).reduce((t, [, n]) => t + n, 0);

/** Chạy một tiến trình con tới hết; trả { status, ra }. */
const chay = (args, han = 240000) => new Promise((xong) => {
  const c = spawn(process.execPath, args, { cwd: GOC });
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

  try { fs.rmSync(thuTam, { recursive: true, force: true }); } catch { /* */ }
  console.log(`\n  ${dat} đạt · ${hong} hỏng\n`);
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { console.error('✗ Bài thử sập:', e.stack || e.message); process.exit(2); });
