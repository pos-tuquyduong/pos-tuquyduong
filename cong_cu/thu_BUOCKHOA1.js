#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ BUOC-KHOA-1 — khoá trùng số bước nâng cấp: hàm kiemSoBuoc (chay.js) dùng chung cho bộ kiểm + bộ chạy
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:   node cong_cu/thu_BUOCKHOA1.js
 *  Khuôn thu_KHO1.js: database.js thật + libsql thật trên kho TẠM (không đụng server/nang_cap thật — thư mục bước GIẢ số 9xx trong
 *  mkdtemp). Ca C13 cắt đúng khối bộ kiểm giữa hai dấu "BUOC-KHOA-1 khối bước nâng cấp" (khuôn thu_TOCDO1 cắt khối) chạy với GOC giả.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..');
const MAY_CHU = path.join(GOC, 'server');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_buockhoa1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');

const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: {
    laMayThu: () => true,
    cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }),
    diaChiSX: () => '',
    FILE_THU: FILE_KHO,
  },
};

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const J = (x) => JSON.stringify(x);

let soThuMuc = 0;
const dirBuoc = (tep) => {
  const d = path.join(THU_MUC, 'buoc_' + (++soThuMuc)); fs.mkdirSync(d);
  for (const [f, than] of Object.entries(tep)) fs.writeFileSync(path.join(d, f), than);
  return d;
};
// Bước giả: tạo bảng thu_<so> và ghi một dòng vào thu_dem (đếm số lần chạy).
const buoc = (so) => `module.exports.chay = async (tx) => { await tx.run('CREATE TABLE IF NOT EXISTS thu_${so} (x)'); await tx.run('INSERT INTO thu_dem VALUES (${so})'); };`;

async function main() {
  const chay = require(path.join(MAY_CHU, 'nang_cap', 'chay.js'));
  const kiem = typeof chay.kiemSoBuoc === 'function' ? chay.kiemSoBuoc : () => ['thiếu kiemSoBuoc'];

  console.log('\nA1 — hàm thuần kiemSoBuoc');
  let r = kiem(['001_a.js', '002_b.js', 'chay.js', 'ghi.txt', '003_c.js']);
  k('C1 thư mục đúng (kèm chay.js + tệp không .js) → không lỗi', J(r) === '[]', J(r));
  r = kiem(['001_a.js', '002_c.js', '002_b.js']);
  k('C2 hai tệp cùng số → đúng một câu "trùng số 002: 002_b.js, 002_c.js"', J(r) === J(['trùng số 002: 002_b.js, 002_c.js']), J(r));
  r = kiem(['007_a.js', '007_b.js', '007_c.js', '008_d.js']);
  k('C2b ba tệp cùng số → một câu đủ 3 tên', J(r) === J(['trùng số 007: 007_a.js, 007_b.js, 007_c.js']), J(r));
  const sai = ['44_x.js', '044-x.js', '044_X.js', '0440_x.js', 'x_044.js', '045_x.JS'];
  r = kiem(['001_a.js', ...sai]);
  k('C3 tên sai mẫu (44_x, 044-x, 044_X, 0440_x, x_044, đuôi .JS hoa) → mỗi tệp đúng một câu "tên sai mẫu NNN_ten.js: <tệp>"',
    J([...r].sort()) === J(sai.map((f) => 'tên sai mẫu NNN_ten.js: ' + f).sort()), J(r));
  r = kiem(['chay.js', '044_x.txt', 'README', '044_x.js.truoc_X', 'ghichu.md']);
  k('C3c chay.js, tệp không đuôi .js → không lỗi', J(r) === '[]', J(r));
  r = kiem(['010_a.js', '011_b.js', '012_c.js']);
  k('C3b chung 2 số đầu, khác số thứ 3 → KHÔNG trùng', J(r) === '[]', J(r));

  imLang();
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  noiLai();
  const nc = { beginTransaction: db.beginTransaction, query: db.query };
  const chayNC = async (csdl, thuMuc) => { imLang(); try { return await chay.chayNangCap(csdl, thuMuc); } catch (e) { return { hong: 'NÉM: ' + e.message }; } finally { noiLai(); } };
  const coBang = async (b) => (await db.query("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?", [b])).length > 0;
  const soDaGhi = async (tu, den) => (await db.query('SELECT so FROM pos_nang_cap WHERE so BETWEEN ? AND ? ORDER BY so', [tu, den])).map((d) => Number(d.so));
  const dem = async (tu, den) => (await db.query('SELECT x FROM thu_dem WHERE x BETWEEN ? AND ? ORDER BY x', [tu, den])).map((d) => Number(d.x));
  await db.run('CREATE TABLE IF NOT EXISTS thu_dem (x INTEGER)');

  console.log('\nA6 / K5 — kho thật đã chạy đủ bước thật');
  const tepThat = fs.readdirSync(path.join(MAY_CHU, 'nang_cap')).filter((f) => /^\d{3}_[a-z0-9_]+\.js$/.test(f));
  const dongThat = await db.query('SELECT so, ten FROM pos_nang_cap WHERE so < 900 ORDER BY so');
  const khongTruoc = tepThat.filter((f) => typeof require(path.join(MAY_CHU, 'nang_cap', f)).truoc !== 'function');
  k('C11 initDatabase trên kho mới: không hỏng, mỗi dòng pos_nang_cap đúng tên tệp, đủ mọi bước không truoc',
    db.layNangCapHong() === null && dongThat.length >= khongTruoc.length && tepThat.length >= 40
    && dongThat.every((d) => tepThat.includes(d.ten + '.js') && Number(d.ten.slice(0, 3)) === Number(d.so))
    && khongTruoc.every((f) => dongThat.some((d) => d.ten + '.js' === f)), `${db.layNangCapHong()} · ${dongThat.length}/${tepThat.length}`);
  r = await chayNC(nc, path.join(MAY_CHU, 'nang_cap'));
  k('C11b chạy lại bộ chạy trên thư mục thật (quầy đã có pos_nang_cap đủ) → hong null', r.hong === null, r.hong);

  console.log('\nA3 — bộ chạy kiểm TRƯỚC khi chạy bước nào');
  r = await chayNC(nc, dirBuoc({ '901_a.js': buoc(901), '902_b.js': buoc(902), '902_c.js': buoc(902) }));
  k('C4 hai tệp cùng số → hong "trùng số 902: 902_b.js, 902_c.js"', r.hong === 'trùng số 902: 902_b.js, 902_c.js', r.hong);
  k('C4b không ghi pos_nang_cap, bước số NHỎ hơn (901) cũng KHÔNG chạy', J(await soDaGhi(901, 902)) === '[]' && !(await coBang('thu_901'))
    && J(await dem(901, 902)) === '[]', `${J(await soDaGhi(901, 902))} · ${J(await dem(901, 902))}`);
  r = await chayNC(nc, dirBuoc({ '903_a.js': buoc(903), '04_x.js': buoc(904) }));
  k('C5 tệp tên sai mẫu → hong "tên sai mẫu NNN_ten.js: 04_x.js", không bước nào chạy',
    r.hong === 'tên sai mẫu NNN_ten.js: 04_x.js' && J(await soDaGhi(903, 904)) === '[]' && !(await coBang('thu_903')), `${r.hong} · ${J(await soDaGhi(903, 904))}`);

  console.log('\nK5 — luồng hợp lệ không đổi');
  const dHop = dirBuoc({ '911_a.js': buoc(911), '912_b.js': buoc(912), '913_c.js': buoc(913), 'ghichu.txt': 'không phải bước' });
  r = await chayNC(nc, dHop);
  const ten911 = (await db.query('SELECT so, ten FROM pos_nang_cap WHERE so BETWEEN 911 AND 913 ORDER BY so')).map((d) => `${d.so}=${d.ten}`).join(',');
  k('C6 không trùng → chạy đủ 911..913, ghi đúng tên', r.hong === null && ten911 === '911=911_a,912=912_b,913=913_c'
    && J(await dem(911, 913)) === '[911,912,913]', `${r.hong} · ${ten911}`);
  r = await chayNC(nc, dHop);
  k('C7 chạy lại lần 2 → hong null, không chạy lại bước nào', r.hong === null && J(await dem(911, 913)) === '[911,912,913]', `${r.hong} · ${J(await dem(911, 913))}`);

  console.log('\nA4 — số đã chạy với tên khác');
  const ghiSan = (so, ten) => db.run('INSERT INTO pos_nang_cap (so, ten, luc) VALUES (?, ?, ?)', [so, ten, '2026-12-01T00:00:00']);
  await ghiSan(922, '922_cu');
  r = await chayNC(nc, dirBuoc({ '921_a.js': buoc(921), '922_moi.js': buoc(922), '923_c.js': buoc(923) }));
  k('C8 số 922 đã ghi tên 922_cu, tệp 922_moi → hong đúng câu, 922 + 923 không chạy',
    r.hong === 'bước 922 đã chạy là 922_cu, tệp hiện là 922_moi — đánh số lại' && J(await dem(921, 923)) === '[921]'
    && J(await soDaGhi(921, 923)) === '[921,922]', `${r.hong} · ${J(await dem(921, 923))}`);
  await ghiSan(932, '932_moi');
  r = await chayNC(nc, dirBuoc({ '932_moi_hon.js': buoc(932) }));
  const tienTo1 = r.hong;
  await ghiSan(933, '933_moi_hon');
  r = await chayNC(nc, dirBuoc({ '933_moi.js': buoc(933) }));
  k('C8b tên cũ là tiền tố tên mới (và ngược lại) → vẫn hong',
    tienTo1 === 'bước 932 đã chạy là 932_moi, tệp hiện là 932_moi_hon — đánh số lại'
    && r.hong === 'bước 933 đã chạy là 933_moi_hon, tệp hiện là 933_moi — đánh số lại' && J(await dem(932, 933)) === '[]', `${tienTo1} | ${r.hong}`);
  // Máy kia ghi số 982 (tên khác) SAU lúc bộ chạy đọc bảng: bước 981 tự ghi dòng đó trong giao dịch của nó → 982 đụng khoá, phải đọc lại.
  r = await chayNC(nc, dirBuoc({ '981_a.js': "module.exports.chay = async (tx) => { await tx.run(\"INSERT INTO pos_nang_cap (so, ten, luc) VALUES (982, '982_khac', 'x')\"); };",
    '982_moi.js': buoc(982), '983_c.js': buoc(983) }));
  k('C8c số chưa có lúc đọc bảng, máy kia vừa ghi tên khác → đọc lại, hong đúng câu, 982 + 983 không chạy',
    r.hong === 'bước 982 đã chạy là 982_khac, tệp hiện là 982_moi — đánh số lại' && J(await dem(982, 983)) === '[]', `${r.hong} · ${J(await dem(982, 983))}`);
  await ghiSan(942, '942_b');
  r = await chayNC(nc, dirBuoc({ '941_a.js': buoc(941), '942_b.js': buoc(942), '943_c.js': buoc(943) }));
  k('C9 số đã ghi CÙNG tên → bỏ qua (không chạy lại), bước sau chạy, hong null', r.hong === null && J(await dem(941, 943)) === '[941,943]',
    `${r.hong} · ${J(await dem(941, 943))}`);

  // Bước có truoc: số đã ghi tên khác → hong, truoc KHÔNG gọi; cùng tên → bỏ qua, truoc KHÔNG gọi (K4: đường song song "số đã chạy").
  await db.run('CREATE TABLE IF NOT EXISTS thu_goi_truoc (so INTEGER)');
  const coTruoc = (so) => `module.exports.truoc = async () => { const { query } = require(${J(path.join(MAY_CHU, 'database.js'))}); `
    + `await require(${J(path.join(MAY_CHU, 'database.js'))}).run('INSERT INTO thu_goi_truoc VALUES (${so})'); return { du_lieu: 1 }; };\n`
    + `module.exports.chay = async (tx) => { await tx.run('INSERT INTO thu_dem VALUES (${so})'); };`;
  await ghiSan(952, '952_cu');
  r = await chayNC(nc, dirBuoc({ '952_moi.js': coTruoc(952), '953_c.js': buoc(953) }));
  const goiTruoc = async (so) => (await db.query('SELECT so FROM thu_goi_truoc WHERE so = ?', [so])).length;
  k('C9b bước có truoc, số đã ghi tên KHÁC → hong đúng câu, truoc không gọi, bước sau không chạy',
    r.hong === 'bước 952 đã chạy là 952_cu, tệp hiện là 952_moi — đánh số lại' && (await goiTruoc(952)) === 0 && J(await dem(952, 953)) === '[]',
    `${r.hong} · truoc ${await goiTruoc(952)} · ${J(await dem(952, 953))}`);
  await ghiSan(955, '955_moi');
  r = await chayNC(nc, dirBuoc({ '955_moi.js': coTruoc(955), '956_c.js': buoc(956) }));
  k('C9c bước có truoc, số đã ghi CÙNG tên → bỏ qua, truoc không gọi, bước sau chạy', r.hong === null && (await goiTruoc(955)) === 0
    && J(await dem(955, 956)) === '[956]', `${r.hong} · truoc ${await goiTruoc(955)} · ${J(await dem(955, 956))}`);

  console.log('\nK5 — hai máy, bước hoãn');
  const duongDB = require.resolve(path.join(MAY_CHU, 'database.js'));
  const dbGoc = require.cache[duongDB];
  delete require.cache[duongDB];
  const db2 = require(duongDB);
  require.cache[duongDB] = dbGoc;
  imLang(); await db2.initDatabase(); noiLai();
  const cham = (so) => `module.exports.chay = async (tx) => { await tx.run('INSERT INTO thu_dem VALUES (${so})'); await new Promise((r) => setTimeout(r, 150)); };`;
  const dSS = dirBuoc({ '961_cham.js': cham(961), '962_cham.js': cham(962) });
  imLang();
  const ss = await Promise.all([chay.chayNangCap(nc, dSS), chay.chayNangCap({ beginTransaction: db2.beginTransaction, query: db2.query }, dSS)])
    .catch((e) => [{ hong: 'NÉM: ' + e.message }, {}]);
  noiLai();
  k('C10 hai bộ chạy song song cùng thư mục → mỗi bước đúng 1 lần, không bên nào hong',
    J(await dem(961, 962)) === '[961,962]' && J(await soDaGhi(961, 962)) === '[961,962]' && !ss[0]?.hong && !ss[1]?.hong,
    `${J(await dem(961, 962))} · ${ss.map((x) => x?.hong).join(' | ')}`);
  r = await chayNC(nc, dirBuoc({ '971_hoan.js': "module.exports.truoc = async () => ({ hoan: 'chưa sẵn' }); module.exports.chay = async (tx) => { await tx.run('INSERT INTO thu_dem VALUES (971)'); };",
    '972_b.js': buoc(972) }));
  k('C12 bước truoc trả { hoan } → không ghi, không hong, bước sau chạy', r.hong === null && J(await dem(971, 972)) === '[972]'
    && J(await soDaGhi(971, 972)) === '[972]', `${r.hong} · ${J(await dem(971, 972))}`);

  console.log('\nA2 — bộ kiểm');
  const kt = fs.readFileSync(path.join(GOC, 'kiem_tra_truoc_khi_giao.js'), 'utf8');
  const DAU = '// BUOC-KHOA-1 khối bước nâng cấp — đầu', HET = '// BUOC-KHOA-1 khối bước nâng cấp — hết';
  const a = kt.indexOf(DAU), b = kt.indexOf(HET);
  const khoi = a >= 0 && b > a && kt.indexOf(DAU, a + 1) < 0 ? kt.slice(a, b) : null;
  const chayKhoi = (gocGia) => {
    const ghi = [];
    try {
      new Function('fs', 'path', 'GOC', '__dirname', 'require', 'chac', khoi)(fs, path, gocGia, GOC, require, (ten, dk, ghiChu) => ghi.push({ ten, dk: !!dk, ghiChu }));
    } catch (e) { ghi.push({ ten: 'NÉM', dk: false, ghiChu: e.message }); }
    return ghi;
  };
  if (khoi) {
    const gia = path.join(THU_MUC, 'goc_gia');
    fs.mkdirSync(path.join(gia, 'server', 'nang_cap'), { recursive: true });
    for (const f of ['001_a.js', '007_b.js', '007_c.js', 'chay.js']) fs.writeFileSync(path.join(gia, 'server', 'nang_cap', f), '');
    const ghiGia = chayKhoi(gia), ghiThat = chayKhoi(GOC);
    k('C13 khối bộ kiểm: GOC giả có trùng số → một phép SAI, ghi chú in đúng câu "trùng số 007: 007_b.js, 007_c.js"',
      ghiGia.length === 1 && !ghiGia[0].dk && ghiGia[0].ghiChu === 'trùng số 007: 007_b.js, 007_c.js', J(ghiGia));
    k('C13b khối bộ kiểm: thư mục thật → một phép ĐÚNG', ghiThat.length === 1 && ghiThat[0].dk, J(ghiThat));
  } else {
    k('C13 bộ kiểm có đúng một khối giữa hai dấu BUOC-KHOA-1', false, `đầu ${a} · hết ${b}`);
  }
  k('C14 bộ kiểm chạy bài này ở mọi npm test (dòng đứng đầu dòng, không bị chú thích hoá)', /^chayBaiThat\('cong_cu\/thu_BUOCKHOA1\.js'\);/m.test(kt));

  fs.rmSync(THU_MUC, { recursive: true, force: true });
  console.log(`\nTỔNG: ${dat}/${dat + hong} ca đạt · ${dat} đạt · ${hong} hỏng`);
  console.log(hong ? `✗ CÓ ${hong} CA HỎNG` : '✓ ĐẠT');
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.log(`\n✗ BÀI SẬP: ${e.stack}`); console.log(`\nTỔNG: ${dat}/${dat + hong + 1} ca đạt · ${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
