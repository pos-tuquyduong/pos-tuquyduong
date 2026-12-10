#!/usr/bin/env node
process.env.TZ = 'UTC';   // như Render
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ WALLET-2 — GET /api/kh/toi trả `khach.the_vi` (true khi thẻ Ví Apple dùng được = công tắc bật VÀ chứng chỉ dùng được)
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có `the_vi`, chưa có theViDungDuoc, hợp đồng v42). Xanh ngay = vô giá trị (K3).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_WALLET2.js [--may-chu <thư mục server>]   (--may-chu: bản sao đột biến, viec/WALLET-2/dot_bien.py;
 *  hợp đồng đọc ở <thư mục cha của --may-chu>/HOP_DONG_API_KH.md)
 *
 *  Khuôn thu_WALLET1.js: database.js thật + kho TẠM, CHỨNG CHỈ GIẢ tự sinh (không chứng chỉ thật). Không dùng Chromium — số ca cố định.
 *  Đếm lần đọc chứng chỉ: bọc forge.pkcs12.pkcs12FromAsn1 (một bản node-forge chung). Lỗi đọc cài đặt: bọc db.queryOne TRƯỚC khi nạp route.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_wallet2_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
process.env.JWT_SECRET = 'thu_wallet2_nv_' + Date.now();
process.env.KH_JWT_SECRET = 'thu_wallet2_kh_' + Date.now();
process.env.POS_SERVICE_API_KEY = 'khoa_dich_vu_thu_wallet2';

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };

// Chứng chỉ GIẢ (cùng cách thu_WALLET1.js): "WWDR" tự ký + "Pass Type ID" do nó ký, gói .p12 base64 + mật khẩu giả
function dungChungChiGia(forge) {
  const khoa = () => { const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
    return { sk: forge.pki.privateKeyFromPem(privateKey.export({ type: 'pkcs1', format: 'pem' })), pk: forge.pki.publicKeyFromPem(publicKey.export({ type: 'spki', format: 'pem' })) }; };
  let so = 0;
  const cap = (pk, ten) => { const c = forge.pki.createCertificate(); c.publicKey = pk; c.serialNumber = '0' + (++so); const t = new Date();
    c.validity.notBefore = new Date(t.getTime() - 86400e3); c.validity.notAfter = new Date(t.getTime() + 86400e3 * 365);
    c.setSubject([{ name: 'commonName', value: ten }]); return c; };
  const ca = khoa(), ky = khoa();
  const cCa = cap(ca.pk, 'WWDR GIA (bai thu)'); cCa.setIssuer(cCa.subject.attributes); cCa.setExtensions([{ name: 'basicConstraints', cA: true }]); cCa.sign(ca.sk, forge.md.sha256.create());
  const cKy = cap(ky.pk, 'Pass Type ID GIA (bai thu)'); cKy.setIssuer(cCa.subject.attributes); cKy.sign(ca.sk, forge.md.sha256.create());
  const matKhau = 'mat-khau-gia-' + crypto.randomBytes(6).toString('hex');
  const der = forge.asn1.toDer(forge.pkcs12.toPkcs12Asn1(ky.sk, [cKy], matKhau, { algorithm: '3des' })).getBytes();
  return { p12: forge.util.encode64(der), matKhau, wwdrPem: forge.pki.certificateToPem(cCa) };
}
const BIEN = ['PASS_CHUNG_CHI_P12', 'PASS_MAT_KHAU', 'PASS_TYPE_ID', 'PASS_TEAM_ID', 'PASS_WWDR_PEM'];
// 16 khoá `khach` của /toi TRƯỚC WALLET-2 (thu_KH1.js E1, công tắc hoá đơn tắt) — WALLET-2 thêm ĐÚNG một: the_vi. SO-DIA-CHI-1 (LUAT §6.7): + dia_chi_ds
const KHOA_CU = ['co_mat_khau', 'co_pin', 'dia_chi', 'dia_chi_ds', 'dong_y_phien_ban', 'email', 'gioi_thieu', 'gioi_tinh', 'hang', 'ngay_sinh', 'ngay_tao', 'qr', 'qua_chao_mung', 'sdt',
  'so_du_vi', 'ten', 'xung_ho'];

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const forge = require(path.join(GOC, 'node_modules', 'node-forge'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  let hongCaiDat = false;   // T7: đọc công tắc the_vi_bat ném lỗi (bọc TRƯỚC khi nạp route — theVi.js lấy queryOne lúc nạp)
  const queryOneGoc = db.queryOne;
  db.queryOne = (sql, p) => (hongCaiDat && Array.isArray(p) && p.includes('the_vi_bat') ? Promise.reject(new Error('kho hỏng (bài thử)')) : queryOneGoc(sql, p));
  let docP12 = 0;   // số lần mở .p12 (= số lần đọc chứng chỉ)
  const moP12 = forge.pkcs12.pkcs12FromAsn1;
  forge.pkcs12.pkcs12FromAsn1 = (...a) => { docP12++; return moP12(...a); };
  const { kyTokenKhach } = require(path.join(MAY_CHU, 'middleware', 'khachAuth.js'));
  const { taoKhach } = require(path.join(MAY_CHU, 'utils', 'khachMoi.js'));
  await db.initDatabase();
  const app = express();
  app.use(express.json());
  app.use('/api/kh', require(path.join(MAY_CHU, 'routes', 'kh')));
  app.use('/api/kh', require(path.join(MAY_CHU, 'routes', 'kh', 'loi.js')).loiTangKh);
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/kh`;
  noiLai();

  const gia = dungChungChiGia(forge);
  const caiChungChi = (co) => {
    const day = { PASS_CHUNG_CHI_P12: gia.p12, PASS_MAT_KHAU: gia.matKhau, PASS_TYPE_ID: 'pass.vn.thu.tuquyduong', PASS_TEAM_ID: 'ABCDE12345', PASS_WWDR_PEM: gia.wwdrPem };
    for (const t of BIEN) { if (co) process.env[t] = day[t]; else delete process.env[t]; }
  };
  const congTac = (v) => (v === null ? db.run("DELETE FROM pos_settings WHERE key = 'the_vi_bat'")
    : db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', ['the_vi_bat', v]));
  const goi = async (url, tk) => {
    imLang();
    try {
      const r = await fetch(goc + url, { headers: tk ? { Authorization: 'Bearer ' + tk } : {} });
      const raw = Buffer.from(await r.arrayBuffer());
      let j = {}; try { j = JSON.parse(raw.toString('utf8')); } catch { /* tệp .pkpass */ }
      return { status: r.status, j };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}`;
  let dem = 0;
  const khachMoi = async (ten) => {
    const sdt = '09' + String(71000000 + (++dem) * 7919).slice(0, 8);
    const kq = await taoKhach({ phone: sdt, name: ten }, db);
    return { id: kq.khach.id, tk: kyTokenKhach(kq.khach.id) };
  };
  const A = await khachMoi('Khách Ví A');

  // ── T1. MỘT hàm ──────────────────────────────────────────────────────────────────────────────────────────
  muc('[T1] MỘT hàm theViDungDuoc() cho /toi và /the-vi');
  const theVi = require(path.join(MAY_CHU, 'utils', 'theVi.js'));
  const nguon = fs.readFileSync(path.join(MAY_CHU, 'routes', 'kh', 'index.js'), 'utf8').replace(/\/\/[^\n]*/g, '');
  const thanToi = nguon.slice(nguon.indexOf("router.get('/toi',"), nguon.indexOf("router.post('/toi/dong-y'"));
  const thanCua = nguon.slice(nguon.indexOf('async function cuaTheVi('), nguon.indexOf("router.get('/the-vi', cuaTheVi)"));
  k('T1 theVi.js xuất theViDungDuoc (hàm)', typeof theVi.theViDungDuoc === 'function');
  k('T1 cửa /the-vi quyết 404 / 503 bằng theViDungDuoc, không tự gọi theViBat() / docChungChi()',
    /theVi\.theViDungDuoc\(\)/.test(thanCua) && !/theViBat\(|docChungChi\(|daCai\(/.test(thanCua), thanCua.slice(0, 120));
  const goiToi = /theVi\.theViDungDuoc\(\)/.test(thanToi) || [...nguon.matchAll(/const (\w+) = [^\n]*theVi\.theViDungDuoc\(\)/g)].some((m) => new RegExp(`\\b${m[1]}\\(`).test(thanToi));
  k('T1 /toi lấy the_vi từ theViDungDuoc (trực tiếp hoặc qua hàm bọc), không tự gọi theViBat() / daCai() / docChungChi()',
    goiToi && !/theViBat\(|daCai\(|docChungChi\(/.test(thanToi), thanToi.slice(0, 80));

  // ── T2–T5. Bảng chân lý ──────────────────────────────────────────────────────────────────────────────────
  muc('[T2–T5] bảng chân lý: công tắc × chứng chỉ → /toi.the_vi và /the-vi');
  const BANG = [
    ['công tắc CHƯA đặt (mặc định) + đã cài', null, true, false, 404],
    ['tắt + chưa cài', '0', false, false, 404],
    ['tắt + đã cài', '0', true, false, 404],
    ['bật + chưa cài', '1', false, false, 503],
    ['bật + đã cài', '1', true, true, 200],
  ];
  for (const [ten, ct, cai, mong, ma] of BANG) {
    await congTac(ct); caiChungChi(cai);
    docP12 = 0;
    const t = await goi('/toi', A.tk);
    const doToi = docP12;
    const tv = t.j.khach?.the_vi;
    k(`T2 ${ten}: /toi 200, khach.the_vi === ${mong} (boolean)`, t.status === 200 && typeof tv === 'boolean' && tv === mong, `${moTa(t)} · ${JSON.stringify(tv)}`);
    docP12 = 0;
    const c = await goi('/the-vi', A.tk);
    const doCua = docP12;
    k(`T4 ${ten}: /the-vi → ${ma}${ma === 404 ? ' KHONG_TIM_THAY' : ma === 503 ? ' THE_VI_CHUA_CAI' : ''} (như trước WALLET-2)`, c.status === ma
      && (ma === 404 ? c.j.code === 'KHONG_TIM_THAY' : ma === 503 ? c.j.code === 'THE_VI_CHUA_CAI' : true), moTa(c));
    // chưa cài: không có .p12 để mở — không đếm (K3: ca đếm phải có thứ để đọc)
    if (ct !== '1' && cai) k(`T5 ${ten}: /toi KHÔNG đọc chứng chỉ khi công tắc chưa bật (0 lần mở .p12)`, t.status === 200 && 'the_vi' in (t.j.khach || {}) && doToi === 0, `${doToi} lần`);
    if (ct === '1' && cai) k(`T5 ${ten}: /toi rồi /the-vi (200) mở .p12 TỔNG ĐÚNG 1 lần (đọc một lần, nhớ theo biến môi trường)`, t.status === 200
      && 'the_vi' in (t.j.khach || {}) && c.status === 200 && doToi + doCua === 1, `${doToi} + ${doCua} lần`);
  }

  // ── T3. Token ────────────────────────────────────────────────────────────────────────────────────────────
  muc('[T3] /toi không token');
  const kt = await goi('/toi');
  k('T3 /toi không token → 401 KH_TOKEN_SAI (như cũ)', kt.status === 401 && kt.j.code === 'KH_TOKEN_SAI', moTa(kt));

  // ── T6. Không tốn lượt /the-vi ───────────────────────────────────────────────────────────────────────────
  muc('[T6] /toi không tốn lượt tải thẻ (10 lần / khách / giờ)');
  await congTac('1'); caiChungChi(true);
  const L = await khachMoi('Khách Ví Lượt');
  const toiL = [];
  const dungTheGoc = theVi.dungThe;
  let dungThe = 0;   // index.js gọi theVi.dungThe qua đối tượng module → bọc được
  theVi.dungThe = (...a) => { dungThe++; return dungTheGoc(...a); };
  docP12 = 0;
  for (let i = 0; i < 10; i++) toiL.push(await goi('/toi', L.tk));
  k('T6 10 lần /toi cùng biến môi trường → 0 lần mở .p12 (kết quả đã nhớ — /toi là cửa App gọi nhiều nhất, mở .p12 chặn tiến trình ~10–25 ms)',
    toiL.every((r) => r.j.khach?.the_vi === true) && docP12 === 0, `${docP12} lần`);
  const dungTheToi = dungThe;
  const cuaL = await goi('/the-vi', L.tk);
  theVi.dungThe = dungTheGoc;
  k('T6 10 lần /toi KHÔNG dựng tệp thẻ (0 lần dungThe); đối chứng: /the-vi dựng 1 lần', toiL.every((r) => 'the_vi' in (r.j.khach || {})) && dungTheToi === 0
    && dungThe === 1, `${dungTheToi} · ${dungThe}`);
  k('T6 10 lần /toi (đều the_vi true) rồi /the-vi → 200 (nếu /toi đếm lượt thì đây là lượt 11 → 429)',
    toiL.every((r) => r.status === 200 && r.j.khach?.the_vi === true) && cuaL.status === 200, `${toiL.map((r) => r.status).join(',')} · ${moTa(cuaL)}`);

  // ── T7. Lỗi đọc cài đặt ──────────────────────────────────────────────────────────────────────────────────
  muc('[T7] lỗi đọc cài đặt → the_vi false, /toi vẫn 200');
  hongCaiDat = true;
  const loi = await goi('/toi', A.tk);
  hongCaiDat = false;
  k('T7 đọc công tắc ném lỗi → /toi 200, the_vi === false, các khoá khác vẫn đủ', loi.status === 200 && loi.j.khach?.the_vi === false
    && KHOA_CU.every((x) => x in loi.j.khach), `${moTa(loi)} · ${JSON.stringify(loi.j.khach?.the_vi)}`);
  const sau = await goi('/toi', A.tk);
  k('T7 đối chứng: hết lỗi → the_vi true lại (công tắc bật + đã cài)', sau.status === 200 && sau.j.khach?.the_vi === true, moTa(sau));

  // ── T5c. Nhớ theo biến: đổi biến thì đọc lại ─────────────────────────────────────────────────────────────
  // Soát vòng 3: đổi RIÊNG từng biến sang giá trị KHÁC VỀ NGHĨA và kiểm HẬU QUẢ (không đếm lần mở — bản băm giá trị đã chuẩn hoá cũng đúng):
  // P12 / mật khẩu / WWDR hỏng → the_vi false ngay; TYPE_ID / TEAM_ID khác → chứng chỉ /the-vi dùng ký thẻ (theViDungDuoc().cc) mang giá trị MỚI.
  muc('[T5c] đổi biến môi trường → đọc lại chứng chỉ (không dùng kết quả nhớ cũ)');
  const DOI = {
    PASS_CHUNG_CHI_P12: { moi: 'khong-phai-p12' },
    PASS_MAT_KHAU: { moi: 'sai-mat-khau-' + crypto.randomBytes(4).toString('hex') },
    PASS_TYPE_ID: { moi: 'pass.vn.thu.khac', truong: 'typeId' },
    PASS_TEAM_ID: { moi: 'ZYXWV98765', truong: 'teamId' },
    PASS_WWDR_PEM: { moi: 'khong-phai-pem' },
  };
  for (const t of BIEN) {
    const d = DOI[t];
    caiChungChi(true);
    const truoc = await goi('/toi', A.tk);   // nhớ với bộ biến đúng
    process.env[t] = d.moi;
    const r = await goi('/toi', A.tk);
    const cc = theVi.theViDungDuoc ? (await theVi.theViDungDuoc()).cc : undefined;   // gốc chưa có hàm → ca ĐỎ, không sập
    const dung = d.truong ? r.j.khach?.the_vi === true && cc?.[d.truong] === d.moi : r.j.khach?.the_vi === false && !cc;
    k(`T5c đổi RIÊNG ${t} → ${d.truong ? `chứng chỉ ký thẻ mang ${d.truong} MỚI` : 'the_vi false ngay'} (không dùng kết quả nhớ của bộ biến cũ)`,
      truoc.j.khach?.the_vi === true && r.status === 200 && dung,
      `${moTa(r)} · the_vi ${JSON.stringify(r.j.khach?.the_vi)} · ${d.truong ? cc?.[d.truong] : (cc ? 'còn chứng chỉ' : 'không chứng chỉ')}`);
  }
  caiChungChi(true);
  const traLai = await goi('/toi', A.tk);
  k('T5c trả lại đủ 5 biến đúng → the_vi true', traLai.status === 200 && traLai.j.khach?.the_vi === true, moTa(traLai));

  // ── T8. Bộ khoá ──────────────────────────────────────────────────────────────────────────────────────────
  muc('[T8] bộ khoá khach của /toi');
  const khoa = Object.keys(sau.j.khach || {}).sort();
  k(`T8 khoá khach = ĐÚNG ${KHOA_CU.length} khoá cũ + the_vi (công tắc hoá đơn tắt)`, JSON.stringify(khoa) === JSON.stringify([...KHOA_CU, 'the_vi'].sort()), khoa.join(','));

  // ── T9. Hợp đồng ─────────────────────────────────────────────────────────────────────────────────────────
  muc('[T9] hợp đồng v44');
  const md = fs.readFileSync(path.join(path.dirname(MAY_CHU), 'HOP_DONG_API_KH.md'), 'utf8');
  const khoi = md.slice(md.indexOf('<!-- HOP_DONG_MAY_DOC -->'));
  let HD = {}; try { HD = JSON.parse(khoi.slice(khoi.indexOf('{'), khoi.indexOf('\n```', khoi.indexOf('{')))); } catch { /* để rỗng */ }
  const cua = (pt, d) => (HD.cua || []).find((c) => c.pt === pt && c.duong === d) || {};
  const pb = Number((md.match(/^PHIEN_BAN: (\d+)$/m) || [])[1]);
  k('T9 PHIEN_BAN ≥ 44 và = phien_ban của khối máy đọc', pb >= 44 && pb === HD.phien_ban, `${pb} · ${HD.phien_ban}`);
  k('T9 khối máy đọc: GET /toi `tra` có khach.the_vi', (cua('GET', '/toi').tra || []).includes('khach.the_vi'));
  const dongToi = md.split('\n').find((l) => l.startsWith('| `GET /toi` |')) || '';
  k('T9 dòng bảng `GET /toi` có the_vi', /\bthe_vi\b/.test(dongToi), dongToi.slice(0, 80));
  const ghi = md.slice(md.indexOf('### Ghi chú v44'), md.indexOf('\n### ', md.indexOf('### Ghi chú v44') + 5));
  k('T9 có "### Ghi chú v44" nhắc `khach.the_vi` + /the-vi', md.includes('### Ghi chú v44') && ghi.includes('khach.the_vi') && ghi.includes('/the-vi'), ghi.slice(0, 80));
  k('T9 nhật ký có dòng "- v44 · … WALLET-2"', /^- v44 · [^\n]*WALLET-2/m.test(md.slice(md.indexOf('## Nhật ký'))));
  const cv = cua('GET', '/the-vi');
  k('T9 cửa /the-vi trong khối máy đọc KHÔNG đổi (token true, tep pkpass, tra rỗng)', cv.token === true && cv.tep === 'application/vnd.apple.pkpass' && (cv.tra || []).length === 0, JSON.stringify(cv));

  sv.close();
  return ket();
}

function ket() {
  console.log(`\n  ${C.dam}${dat} đạt · ${hong} hỏng${C.het}\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => {
  noiLai();
  console.error(`\n${C.do}✖ Bài thử sập: ${e.stack || e.message}${C.het}\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(2);
});
