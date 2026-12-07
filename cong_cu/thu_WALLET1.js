#!/usr/bin/env node
process.env.TZ = 'UTC';   // như Render
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ WALLET-1 — GET /api/kh/the-vi → tệp .pkpass (thẻ hội viên trong Ví Apple: tên khách + mã QR thành viên)
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có cửa /the-vi, server/utils/theVi.js). Xanh ngay = vô giá trị (K3).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_WALLET1.js [--may-chu <thư mục server>]   (--may-chu: bản sao đột biến, viec/WALLET-1/dot_bien.py)
 *
 *  Khuôn thu_KHAPI2.js: database.js thật + kho TẠM, chỉ thay ketNoiKho. CHỨNG CHỈ GIẢ tự sinh trong bài (RSA + node-forge, KHÔNG dùng
 *  chứng chỉ thật): "WWDR" giả tự ký, "Pass Type ID" giả do nó ký, gói .p12 base64 + mật khẩu giả. Kiểm chữ ký bằng `openssl smime -verify`.
 *  Tệp .pkpass đọc bằng bộ giải zip viết tại chỗ (không thêm thư viện).
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_wallet1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const KHOA_NV = 'thu_wallet1_nv_' + Date.now();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_wallet1_kh_' + Date.now();
process.env.POS_SERVICE_API_KEY = 'khoa_dich_vu_thu_wallet1';

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
let nhat = null;   // gom mọi dòng log trong lúc gọi — để kiểm KHÔNG in chứng chỉ / mật khẩu
const imLang = () => { const g = (...a) => { if (nhat) nhat.push(a.map(String).join(' ')); }; console.log = g; console.error = g; console.warn = g; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };

// ── Bộ giải zip tối thiểu: mục lục cuối tệp → { tên: Buffer } ──────────────────────────────────────────────
function giaiZip(buf) {
  let e = buf.length - 22;
  while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e--;
  if (e < 0) return null;
  const n = buf.readUInt16LE(e + 10);
  let p = buf.readUInt32LE(e + 16);
  const ra = {};
  for (let i = 0; i < n; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) return null;
    const pt = buf.readUInt16LE(p + 10), nen = buf.readUInt32LE(p + 20), tl = buf.readUInt16LE(p + 28), el = buf.readUInt16LE(p + 30), cl = buf.readUInt16LE(p + 32);
    const goc = buf.readUInt32LE(p + 42), ten = buf.toString('utf8', p + 46, p + 46 + tl);
    const dau = goc + 30 + buf.readUInt16LE(goc + 26) + buf.readUInt16LE(goc + 28), thanh = buf.subarray(dau, dau + nen);
    ra[ten] = pt === 0 ? Buffer.from(thanh) : zlib.inflateRawSync(thanh);
    p += 46 + tl + el + cl;
  }
  return ra;
}
const boTrang = (s) => String(s).replace(/\s+/g, '');   // PEM của node-forge xuống dòng bằng \r\n, openssl bằng \n
const kichPng = (b) => (b && b.length > 24 && b.toString('latin1', 1, 4) === 'PNG' ? [b.readUInt32BE(16), b.readUInt32BE(20)] : null);

// ── Chứng chỉ GIẢ ───────────────────────────────────────────────────────────────────────────────────────────
function dungChungChiGia(forge) {
  const khoa = () => { const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
    return { sk: forge.pki.privateKeyFromPem(privateKey.export({ type: 'pkcs1', format: 'pem' })), pk: forge.pki.publicKeyFromPem(publicKey.export({ type: 'spki', format: 'pem' })) }; };
  let so = 0;   // số sê-ri KHÁC nhau: openssl chọn người ký theo (nơi cấp, sê-ri) — trùng thì chọn nhầm chứng chỉ WWDR
  const cap = (pk, ten) => { const c = forge.pki.createCertificate(); c.publicKey = pk; c.serialNumber = '0' + (++so); const t = new Date();
    c.validity.notBefore = new Date(t.getTime() - 86400e3); c.validity.notAfter = new Date(t.getTime() + 86400e3 * 365);
    c.setSubject([{ name: 'commonName', value: ten }]); return c; };
  const ca = khoa(), ky = khoa();
  const cCa = cap(ca.pk, 'WWDR GIA (bai thu)'); cCa.setIssuer(cCa.subject.attributes); cCa.setExtensions([{ name: 'basicConstraints', cA: true }]); cCa.sign(ca.sk, forge.md.sha256.create());
  const cKy = cap(ky.pk, 'Pass Type ID GIA (bai thu)'); cKy.setIssuer(cCa.subject.attributes); cKy.sign(ca.sk, forge.md.sha256.create());
  const matKhau = 'mat-khau-gia-' + crypto.randomBytes(6).toString('hex');
  const der = forge.asn1.toDer(forge.pkcs12.toPkcs12Asn1(ky.sk, [cKy], matKhau, { algorithm: '3des' })).getBytes();
  // .p12 xuất từ Keychain có thể kèm cả chứng chỉ trung gian (đứng TRƯỚC người ký) — K5
  const derKem = forge.asn1.toDer(forge.pkcs12.toPkcs12Asn1(ky.sk, [cCa, cKy], matKhau, { algorithm: '3des' })).getBytes();
  return { p12: forge.util.encode64(der), p12KemTrungGian: forge.util.encode64(derKem), matKhau, wwdrPem: forge.pki.certificateToPem(cCa), signerPem: forge.pki.certificateToPem(cKy) };
}

const BIEN = ['PASS_CHUNG_CHI_P12', 'PASS_MAT_KHAU', 'PASS_TYPE_ID', 'PASS_TEAM_ID', 'PASS_WWDR_PEM'];

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const forge = require(path.join(GOC, 'node_modules', 'node-forge'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  const { kyTokenKhach } = require(path.join(MAY_CHU, 'middleware', 'khachAuth.js'));
  const { taoKhach } = require(path.join(MAY_CHU, 'utils', 'khachMoi.js'));
  await db.initDatabase();
  const R = (f) => path.join(MAY_CHU, 'routes', f);
  const app = express();
  app.use(express.json());
  app.use('/api/pos/settings', require(R('settings.js')));
  app.use('/api/pos/kh', require(R('kh/quay.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  const gia = dungChungChiGia(forge);
  const datBien = (b = {}) => {   // cài đủ 5 biến, rồi áp thay đổi (null = xoá)
    const day = { PASS_CHUNG_CHI_P12: gia.p12, PASS_MAT_KHAU: gia.matKhau, PASS_TYPE_ID: 'pass.vn.thu.tuquyduong', PASS_TEAM_ID: 'ABCDE12345', PASS_WWDR_PEM: gia.wwdrPem, ...b };
    for (const t of BIEN) { if (day[t] === null) delete process.env[t]; else process.env[t] = day[t]; }
  };
  const datCaiDat = (key, v) => db.run('INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)', [key, String(v)]);
  const chu = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const tkChu = jwt.sign({ userId: chu.id }, KHOA_NV, { expiresIn: '1h' });
  const goi = async (method, url, tk, body) => {
    const headers = body !== undefined ? { 'Content-Type': 'application/json' } : {};
    if (tk) headers.Authorization = 'Bearer ' + tk;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      const raw = Buffer.from(await r.arrayBuffer());
      let j = {}; try { j = JSON.parse(raw.toString('utf8')); } catch { /* tệp, không phải JSON */ }
      return { status: r.status, j, raw, kieu: r.headers.get('content-type') || '', ten: r.headers.get('content-disposition') || '', cache: r.headers.get('cache-control') || '' };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}`;
  let dem = 0;
  const khachMoi = async (ten, qr) => {   // qr: undefined = để mã tự sinh · null = NULL · chuỗi = ghi đè
    const sdt = '09' + String(70000000 + (++dem) * 7919).slice(0, 8);
    const kq = await taoKhach({ phone: sdt, name: ten }, db);
    if (qr !== undefined) await db.run('UPDATE pos_customers SET qr_code = ? WHERE id = ?', [qr, kq.khach.id]);
    return { id: kq.khach.id, sdt, ten, tk: kyTokenKhach(kq.khach.id) };
  };
  const qrDb = async (kh) => (await db.queryOne('SELECT qr_code FROM pos_customers WHERE id = ?', [kh.id])).qr_code;
  const qrToi = async (kh) => (await goi('GET', '/kh/toi', kh.tk)).j.khach?.qr;
  const TV = '/kh/the-vi';

  const A = await khachMoi('Nguyễn Thị Hương'), B = await khachMoi('Trần Văn Bình'), M = await khachMoi('Lê Mới');
  datBien();

  // ── A. Cổng: token, công tắc, chứng chỉ ──────────────────────────────────────────────────────────────────
  muc('[A] cổng: token · công tắc · chứng chỉ');
  await datCaiDat('the_vi_bat', '1');
  let r = await goi('GET', TV);
  k('A6 không token → 401 KH_TOKEN_SAI', r.status === 401 && r.j.code === 'KH_TOKEN_SAI', moTa(r));
  r = await goi('GET', TV, 'khong.phai.token');
  k('A6 token sai → 401 KH_TOKEN_SAI', r.status === 401 && r.j.code === 'KH_TOKEN_SAI', moTa(r));
  await db.run("DELETE FROM pos_settings WHERE key = 'the_vi_bat'");
  r = await goi('GET', TV, A.tk);
  k('A4 công tắc CHƯA đặt (mặc định TẮT) → 404 KHONG_TIM_THAY', r.status === 404 && r.j.code === 'KHONG_TIM_THAY', moTa(r));
  await datCaiDat('the_vi_bat', '0');
  r = await goi('GET', TV, A.tk);
  k('A4 công tắc = "0" → 404 KHONG_TIM_THAY', r.status === 404 && r.j.code === 'KHONG_TIM_THAY', moTa(r));
  datBien({ PASS_CHUNG_CHI_P12: null });
  r = await goi('GET', TV, A.tk);
  k('A4 công tắc tắt + thiếu chứng chỉ → 404 (công tắc xét TRƯỚC chứng chỉ)', r.status === 404 && r.j.code === 'KHONG_TIM_THAY', moTa(r));
  await datCaiDat('the_vi_bat', '1');
  for (const t of BIEN) {
    datBien({ [t]: null });
    r = await goi('GET', TV, A.tk);
    k(`A3 công tắc bật, thiếu ${t} → 503 THE_VI_CHUA_CAI`, r.status === 503 && r.j.code === 'THE_VI_CHUA_CAI', moTa(r));
  }
  datBien({ PASS_TEAM_ID: '' });
  r = await goi('GET', TV, A.tk);
  k('A3 biến để RỖNG (PASS_TEAM_ID = "") → 503 THE_VI_CHUA_CAI', r.status === 503 && r.j.code === 'THE_VI_CHUA_CAI', moTa(r));
  nhat = [];
  datBien({ PASS_MAT_KHAU: 'sai-mat-khau-' + crypto.randomBytes(4).toString('hex') });
  const matKhauSai = process.env.PASS_MAT_KHAU;
  r = await goi('GET', TV, A.tk);
  k('A3 mật khẩu .p12 SAI → 503 THE_VI_CHUA_CAI (chứng chỉ không dùng được = chưa cài), không 500', r.status === 503 && r.j.code === 'THE_VI_CHUA_CAI', moTa(r));
  datBien({ PASS_CHUNG_CHI_P12: 'khong-phai-base64-p12' });
  r = await goi('GET', TV, A.tk);
  k('A3 .p12 hỏng → 503 THE_VI_CHUA_CAI', r.status === 503 && r.j.code === 'THE_VI_CHUA_CAI', moTa(r));
  const logLoi = nhat.join('\n'); nhat = null;
  k('A3 ca lỗi chứng chỉ (503) KHÔNG in mật khẩu / .p12 / khoá riêng ra log',
    r.status === 503 && !logLoi.includes(matKhauSai) && !logLoi.includes(gia.matKhau) && !logLoi.includes(gia.p12.slice(0, 40)) && !/PRIVATE KEY/.test(logLoi), logLoi.slice(0, 120));
  datBien({ PASS_WWDR_PEM: gia.wwdrPem.replace(/\n/g, '\\n') });
  r = await goi('GET', TV, A.tk);
  k('A3 PASS_WWDR_PEM dán trên MỘT dòng (xuống dòng viết "\\n", cách dán biến ở Render) vẫn dùng được → 200', r.status === 200, moTa(r));
  datBien();

  // ── B. Tệp .pkpass ───────────────────────────────────────────────────────────────────────────────────────
  muc('[B] tệp .pkpass của khách A');
  nhat = [];
  r = await goi('GET', TV, A.tk);
  const logOk = nhat.join('\n'); nhat = null;
  k('A1 200 + Content-Type application/vnd.apple.pkpass', r.status === 200 && r.kieu.startsWith('application/vnd.apple.pkpass'), `${moTa(r)} · ${r.kieu}`);
  k('A1 Content-Disposition: attachment; filename="tuquyduong.pkpass"', /^attachment;\s*filename="tuquyduong\.pkpass"$/.test(r.ten), r.ten);
  k('A1 Cache-Control: no-store (thẻ có mã QR thành viên — không để proxy / trình duyệt giữ)', r.status === 200 && /\bno-store\b/.test(r.cache), r.cache);
  k('A3 ca thành công (200) KHÔNG in mật khẩu / .p12 / khoá riêng ra log', r.status === 200 && !logOk.includes(gia.matKhau) && !logOk.includes(gia.p12.slice(0, 40)) && !/PRIVATE KEY/.test(logOk), logOk.slice(0, 120));
  const zip = giaiZip(r.raw) || {};
  const TEN_TEP = ['pass.json', 'manifest.json', 'signature', 'icon.png', 'icon@2x.png', 'logo.png', 'logo@2x.png'];
  k(`A2 là zip có đủ ${TEN_TEP.length} tệp (${TEN_TEP.join(', ')})`, TEN_TEP.every((t) => zip[t] && zip[t].length > 0), 'có: ' + Object.keys(zip).join(', '));
  k('A1 ảnh: icon 29/58 px, logo 50/100 px (PNG thật)', JSON.stringify([kichPng(zip['icon.png']), kichPng(zip['icon@2x.png']), kichPng(zip['logo.png']), kichPng(zip['logo@2x.png'])])
    === JSON.stringify([[29, 29], [58, 58], [50, 50], [100, 100]]));
  let pass = null; try { pass = JSON.parse((zip['pass.json'] || Buffer.alloc(0)).toString('utf8')); } catch { /* để null */ }
  pass = pass || {};
  const qrA = await qrToi(A);
  k('A1 /toi trả khach.qr dạng TQD-…', /^TQD-[A-Z2-9]{12}$/.test(qrA || ''), String(qrA));
  const mA = pass.barcodes?.[0] || {};
  k('A1 barcodes: 1 mã, PKBarcodeFormatQR, messageEncoding iso-8859-1', pass.barcodes?.length === 1 && mA.format === 'PKBarcodeFormatQR' && mA.messageEncoding === 'iso-8859-1', JSON.stringify(pass.barcodes));
  k('A1/A6 message QR = ĐÚNG khach.qr của /toi', !!qrA && mA.message === qrA, `${mA.message} ≠ ${qrA}`);
  k('A1 kiểu storeCard + formatVersion 1', !!pass.storeCard && pass.formatVersion === 1 && !pass.generic && !pass.coupon);
  k('A1 passTypeIdentifier / teamIdentifier lấy từ biến môi trường', pass.passTypeIdentifier === 'pass.vn.thu.tuquyduong' && pass.teamIdentifier === 'ABCDE12345');
  k('A1/A6 serialNumber = id khách (không SĐT)', pass.serialNumber === String(A.id) && !String(pass.serialNumber).includes(A.sdt), String(pass.serialNumber));
  k('A1 organizationName "Tứ Quý Đường" + có description', pass.organizationName === 'Tứ Quý Đường' && typeof pass.description === 'string' && pass.description.length > 0);
  const lieu = JSON.stringify(pass);
  const truongTen = [...(pass.storeCard?.primaryFields || []), ...(pass.storeCard?.secondaryFields || []), ...(pass.storeCard?.auxiliaryFields || []), ...(pass.storeCard?.headerFields || [])];
  k('A1 tên khách có trên thẻ (một trường của storeCard)', truongTen.some((f) => f.value === A.ten), JSON.stringify(truongTen));
  const sc = pass.storeCard || {};
  k('A1/A6 storeCard CHỈ có một trường chữ: primaryFields = [tên khách], các nhóm khác rỗng (không nhãn nào khác như "tích lũy" lọt vào)',
    !!pass.serialNumber && sc.primaryFields?.length === 1 && sc.primaryFields[0].value === A.ten && ['secondaryFields', 'auxiliaryFields', 'headerFields', 'backFields'].every((g) => !(sc[g] || []).length), JSON.stringify(sc));
  k('A1 màu theo bộ màu quán: backgroundColor / foregroundColor / labelColor dạng rgb(r, g, b)',
    ['backgroundColor', 'foregroundColor', 'labelColor'].every((t) => /^rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)$/.test(pass[t] || '')), `${pass.backgroundColor} ${pass.foregroundColor} ${pass.labelColor}`);
  const coThe = !!pass.serialNumber && !!pass.storeCard;   // ca "KHÔNG có X" chỉ có nghĩa khi thẻ có thật (K3: thẻ rỗng thì mọi ca KHÔNG-X xanh suông)
  k('A1/A6 pass.json KHÔNG chứa SĐT (cả dạng 0… lẫn 84…)', coThe && !lieu.includes(A.sdt) && !lieu.includes(A.sdt.slice(1)), '');
  k('A1/A6 không có điểm / hạng / số dư trong pass.json (khoá hay giá trị)', coThe && !/diem|điểm|point|hang|hạng|tier|balance|so_du|số dư|ví|vi_/i.test(lieu), (lieu.match(/diem|điểm|point|hang|hạng|tier|balance|so_du|số dư|ví/i) || [''])[0]);
  k('A1 thẻ TĨNH: không webServiceURL / authenticationToken', coThe && !('webServiceURL' in pass) && !('authenticationToken' in pass));
  const kyTu = (zip['pass.json'] || Buffer.alloc(0)).toString('utf8');
  k('A1/A6 trong CẢ gói không tệp chữ nào chứa SĐT', coThe && Object.entries(zip).filter(([t]) => /\.(json|strings)$/.test(t)).every(([, b]) => !b.toString('utf8').includes(A.sdt)) && !kyTu.includes(A.sdt));

  // ── C. Manifest + chữ ký ─────────────────────────────────────────────────────────────────────────────────
  muc('[C] manifest SHA-1 + chữ ký PKCS#7 (chứng chỉ giả)');
  let manifest = null; try { manifest = JSON.parse((zip['manifest.json'] || Buffer.alloc(0)).toString('utf8')); } catch { /* null */ }
  const tepKhac = Object.keys(zip).filter((t) => t !== 'manifest.json' && t !== 'signature').sort();
  k('A2 manifest liệt kê ĐÚNG mọi tệp (trừ manifest, signature)', !!manifest && JSON.stringify(Object.keys(manifest).sort()) === JSON.stringify(tepKhac) && tepKhac.length >= 5, Object.keys(manifest || {}).join(','));
  const sai = tepKhac.filter((t) => !manifest || manifest[t] !== crypto.createHash('sha1').update(zip[t]).digest('hex'));
  k(`A2/A6 manifest băm SHA-1 ĐÚNG từng tệp (${tepKhac.length} tệp)`, !!manifest && tepKhac.length > 0 && sai.length === 0, 'lệch: ' + sai.join(', '));
  const thuMucKy = fs.mkdtempSync(path.join(THU_MUC, 'ky_'));
  const ghi = (t, b) => { const f = path.join(thuMucKy, t); fs.writeFileSync(f, b); return f; };
  const xacThuc = (manifestBuf, sigBuf) => spawnSync('openssl', ['smime', '-verify', '-binary', '-inform', 'DER', '-in', ghi('sig', sigBuf), '-content', ghi('manifest.json', manifestBuf),
    '-noverify', '-signer', path.join(thuMucKy, 'nguoiky.pem'), '-out', path.join(thuMucKy, 'ra.bin')], { encoding: 'utf8' });
  const openssl = spawnSync('openssl', ['version'], { encoding: 'utf8' });
  k('máy có openssl để kiểm chữ ký', openssl.status === 0, String(openssl.error || openssl.stderr));
  const kyOk = zip['manifest.json'] && zip.signature && openssl.status === 0 ? xacThuc(zip['manifest.json'], zip.signature) : { status: 1, stderr: 'không có manifest / signature / openssl' };
  k('A2/A6 signature (PKCS#7 tách rời) kiểm ĐƯỢC với manifest.json', kyOk.status === 0, (kyOk.stderr || '').trim().slice(0, 120));
  const nguoiKy = fs.existsSync(path.join(thuMucKy, 'nguoiky.pem')) ? fs.readFileSync(path.join(thuMucKy, 'nguoiky.pem'), 'utf8').trim() : '';
  k('A2 người ký là chứng chỉ Pass Type ID (giả) của bài', boTrang(nguoiKy) === boTrang(gia.signerPem), nguoiKy.slice(0, 40));
  if (zip['manifest.json'] && zip.signature && openssl.status === 0) {
    const hong1 = Buffer.from(zip['manifest.json']); hong1[hong1.length - 3] ^= 1;
    k('A2 ĐỐI CHỨNG: đổi MỘT byte manifest → chữ ký KHÔNG còn kiểm được', xacThuc(hong1, zip.signature).status !== 0);
  } else k('A2 ĐỐI CHỨNG: đổi MỘT byte manifest → chữ ký KHÔNG còn kiểm được', false, 'chưa có tệp để thử');
  const dsCert = zip.signature && openssl.status === 0 ? spawnSync('openssl', ['pkcs7', '-inform', 'DER', '-in', ghi('sig2', zip.signature), '-print_certs'], { encoding: 'utf8' }).stdout || '' : '';
  k('A2 chữ ký kèm cả chứng chỉ trung gian WWDR (giả)', boTrang(dsCert).includes(boTrang(gia.wwdrPem)) && boTrang(dsCert).includes(boTrang(gia.signerPem)));
  datBien({ PASS_CHUNG_CHI_P12: gia.p12KemTrungGian });
  r = await goi('GET', TV, A.tk);
  const kemZip = giaiZip(r.raw) || {};
  const kemKy = kemZip['manifest.json'] && kemZip.signature && openssl.status === 0 ? xacThuc(kemZip['manifest.json'], kemZip.signature) : { status: 1 };
  const kemNguoi = fs.existsSync(path.join(thuMucKy, 'nguoiky.pem')) ? fs.readFileSync(path.join(thuMucKy, 'nguoiky.pem'), 'utf8') : '';
  k('K5 .p12 kèm cả chứng chỉ trung gian (đứng trước): vẫn 200, ký bằng ĐÚNG chứng chỉ cùng khoá riêng (không lấy nhầm chứng chỉ đầu)', r.status === 200 && kemKy.status === 0 && boTrang(kemNguoi) === boTrang(gia.signerPem), `${moTa(r)} ${(kemKy.stderr || '').trim().slice(0, 80)}`);
  datBien({ PASS_WWDR_PEM: 'khong-phai-chung-chi-pem' });
  r = await goi('GET', TV, A.tk);
  k('A3 PASS_WWDR_PEM rác (có chữ nhưng không mở được thành chứng chỉ) → 503 THE_VI_CHUA_CAI, không 500', r.status === 503 && r.j.code === 'THE_VI_CHUA_CAI', moTa(r));
  datBien();

  // ── D. Khách nào nhận thẻ của khách đó ───────────────────────────────────────────────────────────────────
  muc('[D] khách A chỉ nhận thẻ của A (lấy khách từ token, không từ tham số)');
  const rB = await goi('GET', TV, B.tk);
  const passB = JSON.parse((giaiZip(rB.raw) || { 'pass.json': Buffer.from('{}') })['pass.json'].toString('utf8'));
  const qrB = await qrToi(B);
  k('A6 khách B: serialNumber = id B, QR = qr B, khác của A', passB.serialNumber === String(B.id) && passB.barcodes?.[0]?.message === qrB && qrB !== qrA && passB.serialNumber !== pass.serialNumber,
    `${passB.serialNumber} ${passB.barcodes?.[0]?.message}`);
  const lenSai = await goi('GET', `${TV}?id=${B.id}&sdt=${B.sdt}&khach=${B.id}`, A.tk);
  const passLen = JSON.parse((giaiZip(lenSai.raw) || { 'pass.json': Buffer.from('{}') })['pass.json'].toString('utf8'));
  k('A6 khách A gọi kèm ?id=B&sdt=B → VẪN thẻ của A (không đọc khách từ tham số)', passLen.serialNumber === String(A.id) && passLen.barcodes?.[0]?.message === qrA, `${passLen.serialNumber}`);
  const tenB = (passB.storeCard?.primaryFields || []).concat(passB.storeCard?.secondaryFields || [], passB.storeCard?.auxiliaryFields || [], passB.storeCard?.headerFields || []).map((f) => f.value);
  k('A6 thẻ B mang tên B, không lẫn tên A', tenB.includes(B.ten) && !tenB.includes(A.ten));

  // ── E. Mã QR: dùng hàm sinh của /toi (K5: luồng hợp lệ không bị chặn) ────────────────────────────────────
  muc('[E] khách chưa có mã / còn mã cũ: sinh bằng ĐÚNG cách của /toi');
  const duyet = async (ten, kh, qrDau) => {
    const x = await goi('GET', TV, kh.tk);
    const p = x.status === 200 ? JSON.parse(giaiZip(x.raw)['pass.json'].toString('utf8')) : {};
    const sau = await qrDb(kh);
    k(`K5 ${ten}: 200, message = mã MỚI dạng TQD-… = cột qr_code = /toi`, x.status === 200 && /^TQD-[A-Z2-9]{12}$/.test(p.barcodes?.[0]?.message || '') && p.barcodes[0].message === sau && sau === await qrToi(kh), `${moTa(x)} · ${p.barcodes?.[0]?.message} · ${sau}`);
    return sau;
  };
  const sau1 = await duyet('khách qr NULL', await khachMoi('Khách Không Mã', null), null);
  const ky2 = await khachMoi('Khách Mã Cũ', null); await db.run('UPDATE pos_customers SET qr_code = ? WHERE id = ?', ['QR-' + ky2.sdt, ky2.id]);
  const sau2 = await duyet('khách mã cũ QR-<SĐT> (đổi MỘT lần như /toi)', ky2, 'QR-' + ky2.sdt);
  k('K5 mã mới của khách mã cũ KHÔNG chứa SĐT', !sau2.includes(ky2.sdt) && sau2 !== sau1);
  const lan1 = await qrDb(M); const t1 = await goi('GET', TV, M.tk); const lan2 = await qrDb(M); const t2 = await goi('GET', TV, M.tk);
  k('K5 khách đã có mã TQD-…: tải thẻ nhiều lần (200) KHÔNG đổi mã', t1.status === 200 && t2.status === 200 && lan1 === lan2 && lan2 === await qrDb(M) && /^TQD-/.test(lan1), `${lan1} ${lan2}`);

  // ── F. Giới hạn lượt ─────────────────────────────────────────────────────────────────────────────────────
  muc('[F] giới hạn lượt tải: 10 lần / khách / giờ');
  const F = await khachMoi('Khách Tải Nhiều'), G = await khachMoi('Khách Khác');
  const ma = [];
  for (let i = 0; i < 10; i++) ma.push((await goi('GET', TV, F.tk)).status);
  k('A4 10 lượt đầu trong hạn → đều 200 (ngay DƯỚI ngưỡng)', ma.every((s) => s === 200), ma.join(','));
  r = await goi('GET', TV, F.tk);
  k('A4 lượt thứ 11 → 429 QUA_NHIEU_LAN (ngay TRÊN ngưỡng)', r.status === 429 && r.j.code === 'QUA_NHIEU_LAN', moTa(r));
  r = await goi('GET', TV, G.tk);
  k('A4 khách KHÁC vẫn tải được (đếm theo khách, không theo IP chung)', r.status === 200, moTa(r));
  datBien({ PASS_CHUNG_CHI_P12: null });
  const H = await khachMoi('Khách Chưa Cài');
  for (let i = 0; i < 12; i++) await goi('GET', TV, H.tk);
  datBien();
  r = await goi('GET', TV, H.tk);
  k('A4 lượt bị 503 (chưa cài chứng chỉ) KHÔNG tính vào hạn mức: sau 12 lần 503, lần có chứng chỉ → 200', r.status === 200, moTa(r));

  // ── G. Công tắc & trạng thái ở Cài đặt (nhân viên) ───────────────────────────────────────────────────────
  muc('[G] Cài đặt quán: công tắc `the_vi_bat` + trạng thái "đã cài / chưa cài"');
  await db.run("DELETE FROM pos_settings WHERE key = 'the_vi_bat'");
  const TT = '/pos/kh/the-vi/trang-thai';
  r = await goi('GET', TT);
  k('A3 trạng thái: không token nhân viên → 401', r.status === 401, moTa(r));
  r = await goi('GET', TT, A.tk);
  k('A3 trạng thái: token KHÁCH không dùng được cửa nhân viên → 401/403', r.status === 401 || r.status === 403, moTa(r));
  r = await goi('GET', TT, tkChu);
  k('A3/A4 trạng thái (chủ quán): đủ chứng chỉ → da_cai true, công tắc chưa đặt → bat false', r.status === 200 && r.j.da_cai === true && r.j.bat === false, JSON.stringify(r.j));
  datBien({ PASS_WWDR_PEM: null });
  r = await goi('GET', TT, tkChu);
  k('A3 trạng thái: thiếu một biến → da_cai false', r.status === 200 && r.j.da_cai === false, JSON.stringify(r.j));
  datBien({ PASS_WWDR_PEM: 'khong-phai-chung-chi-pem' });
  r = await goi('GET', TT, tkChu);
  k('A3 trạng thái: PASS_WWDR_PEM rác → da_cai false (cùng vị từ với cổng 503)', r.status === 200 && r.j.da_cai === false, JSON.stringify(r.j));
  datBien({ PASS_MAT_KHAU: 'sai-mat-khau' });
  r = await goi('GET', TT, tkChu);
  k('A3 trạng thái: mật khẩu .p12 sai → da_cai false (không báo "đã cài" khi chứng chỉ không dùng được)', r.status === 200 && r.j.da_cai === false, JSON.stringify(r.j));
  datBien();   // chứng chỉ ĐÚNG: có thật mới có thể lộ (ca trước chạy lúc mật khẩu sai → chứng chỉ rỗng, đột biến "lộ chứng chỉ" SỐNG)
  nhat = [];
  r = await goi('GET', TT, tkChu);
  const toanBo = JSON.stringify(r.j) + nhat.join('\n'); nhat = null;
  k('A3 trạng thái KHÔNG trả / in chứng chỉ, mật khẩu, mã đội', r.status === 200 && !toanBo.includes(gia.matKhau) && !toanBo.includes(gia.p12.slice(0, 40)) && !toanBo.includes('ABCDE12345') && !/PRIVATE KEY/.test(toanBo));
  datBien();
  r = await goi('PUT', '/pos/settings', tkChu, { settings: { the_vi_bat: '1' } });
  k('A4 chủ quán bật công tắc qua PUT /api/pos/settings có sẵn (khoá the_vi_bat)', r.status === 200, moTa(r));
  r = await goi('GET', TT, tkChu);
  k('A4 trạng thái sau khi bật: bat true', r.j.bat === true && r.j.da_cai === true, JSON.stringify(r.j));
  const khachMoiBat = await khachMoi('Khách Sau Bật');
  r = await goi('GET', TV, khachMoiBat.tk);
  const batOk = r.status === 200;
  k('A4 công tắc bật qua Cài đặt → khách tải được thẻ (200)', batOk, moTa(r));
  await goi('PUT', '/pos/settings', tkChu, { settings: { the_vi_bat: '0' } });
  const lai = await goi('GET', TV, khachMoiBat.tk);
  k('A4 tắt lại (sau khi đã 200) → 404 KHONG_TIM_THAY', batOk && lai.status === 404 && lai.j.code === 'KHONG_TIM_THAY', moTa(lai));

  // Công tắc CHỈ chủ quán đổi (chủ quán 06.12, chat bàn 47 — cùng khuôn hoa_don_hien / danh_gia_* của main). Quản lý được cấp manage_settings để qua cổng chung:
  // 403 chỉ có thể đến từ phép "chỉ chủ quán" (K3 — mỗi ca chặn chỉ vi phạm đúng một phép). Đối chứng: quản lý đổi khoá khác → 200 (K5).
  const nhanVien = async (ten, vai) => {
    await db.run('INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, ?, ?, ?, 1)', [ten, 'x', ten, vai]);
    return jwt.sign({ userId: (await db.queryOne('SELECT id FROM pos_users WHERE username = ?', [ten])).id }, KHOA_NV, { expiresIn: '1h' });
  };
  const tkQl = await nhanVien('ql_wallet1', 'manager'), tkNv = await nhanVien('nv_wallet1', 'staff');
  await db.run(`INSERT INTO pos_permissions (role, permission, allowed, created_at) VALUES ('manager', 'manage_settings', 1, '2026-12-06T00:00:00')
    ON CONFLICT(role, permission) DO UPDATE SET allowed = excluded.allowed`);
  const congTac = async () => (await db.queryOne("SELECT value FROM pos_settings WHERE key = 'the_vi_bat'"))?.value ?? null;
  const khoaKhac = async () => (await db.queryOne("SELECT value FROM pos_settings WHERE key = 'voucher_toi_da'"))?.value ?? null;
  r = await goi('PUT', '/pos/settings', tkQl, { settings: { voucher_toi_da: '4' } });
  k('A4 đối chứng: quản lý (manage_settings) đổi cài đặt KHÁC → 200 (quản lý qua được cổng chung)', r.status === 200 && (await khoaKhac()) === '4', moTa(r));
  r = await goi('PUT', '/pos/settings', tkQl, { settings: { the_vi_bat: '1' } });
  k("A4 chỉ chủ quán: quản lý BẬT the_vi_bat → 403 CHI_CHU_QUAN, công tắc vẫn '0'", r.status === 403 && r.j.code === 'CHI_CHU_QUAN' && (await congTac()) === '0', `${moTa(r)} · ${await congTac()}`);
  r = await goi('PUT', '/pos/settings', tkQl, { settings: { voucher_toi_da: '5', the_vi_bat: '1' } });
  k('A4 chỉ chủ quán: quản lý gửi the_vi_bat KÈM khoá khác → 403, KHÔNG khoá nào được ghi', r.status === 403 && r.j.code === 'CHI_CHU_QUAN' && (await khoaKhac()) === '4'
    && (await congTac()) === '0', `${moTa(r)} · ${await khoaKhac()} · ${await congTac()}`);
  r = await goi('PUT', '/pos/settings', tkChu, { settings: { the_vi_bat: '1' } });
  k("A4 chủ quán bật lại → 200, công tắc '1'", r.status === 200 && (await congTac()) === '1', moTa(r));
  r = await goi('PUT', '/pos/settings', tkQl, { settings: { the_vi_bat: '0' } });
  k("A4 chỉ chủ quán: quản lý TẮT the_vi_bat → 403 CHI_CHU_QUAN, công tắc vẫn '1'", r.status === 403 && r.j.code === 'CHI_CHU_QUAN' && (await congTac()) === '1', `${moTa(r)} · ${await congTac()}`);
  r = await goi('PUT', '/pos/settings', tkNv, { settings: { the_vi_bat: '0' } });
  // CANH (không phải ca của phép mới): nhân viên bị cổng chung manage_settings chặn TRƯỚC — kiểm đúng mã của cổng đó.
  k("A4 nhân viên (staff) đổi the_vi_bat → 403 PERMISSION_DENIED (cổng chung manage_settings), công tắc vẫn '1'", r.status === 403 && r.j.code === 'PERMISSION_DENIED'
    && (await congTac()) === '1', `${moTa(r)} · ${await congTac()}`);
  r = await goi('PUT', '/pos/settings', tkChu, { settings: { the_vi_bat: '0' } });
  k("A4 chủ quán tắt → 200, công tắc '0'", r.status === 200 && (await congTac()) === '0', moTa(r));
  // Cùng khuôn hoa_don_hien ĐỦ hai vế: chỉ chủ quán + chỉ nhận '0' / '1' (giá trị lạ như 'true' trước đây được 200 mà công tắc lặng lẽ TẮT — theViBat so === '1').
  for (const la of ['true', '', 'on', '2']) {
    r = await goi('PUT', '/pos/settings', tkChu, { settings: { the_vi_bat: la } });
    k(`A4 chủ quán gửi the_vi_bat = ${JSON.stringify(la)} → 400 CAI_DAT_KHONG_HOP_LE, công tắc vẫn '0'`, r.status === 400 && r.j.code === 'CAI_DAT_KHONG_HOP_LE'
      && (await congTac()) === '0', `${moTa(r)} · ${await congTac()}`);
  }
  r = await goi('PUT', '/pos/settings', tkChu, { settings: { voucher_toi_da: '6', the_vi_bat: 'true' } });
  k('A4 chủ quán gửi the_vi_bat lạ KÈM khoá khác → 400, KHÔNG khoá nào được ghi', r.status === 400 && r.j.code === 'CAI_DAT_KHONG_HOP_LE' && (await khoaKhac()) === '4'
    && (await congTac()) === '0', `${moTa(r)} · ${await khoaKhac()} · ${await congTac()}`);

  // ── H. Mã lỗi, nguồn đọc chứng chỉ, giao diện, hợp đồng ──────────────────────────────────────────────────
  muc('[H] mã lỗi chung · chứng chỉ đọc ở MỘT module · giao diện · hợp đồng');
  const doc = (...p) => fs.readFileSync(path.join(...p), 'utf8');
  const loi = doc(MAY_CHU, 'routes', 'kh', 'loi.js');
  k('A3 loi.js có THE_VI_CHUA_CAI = [503, …]', /THE_VI_CHUA_CAI:\s*\[503,/.test(loi));
  const duyetTep = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.name === 'node_modules' ? [] : e.isDirectory() ? duyetTep(path.join(d, e.name)) : /\.js$/.test(e.name) ? [path.join(d, e.name)] : []));
  const doTep = duyetTep(MAY_CHU).filter((f) => /PASS_CHUNG_CHI_P12|PASS_MAT_KHAU|PASS_WWDR_PEM/.test(doc(f)));
  k('A3 mọi biến chứng chỉ chỉ được đọc ở MỘT file (server/utils/theVi.js)', doTep.length === 1 && path.basename(doTep[0]) === 'theVi.js', doTep.map((f) => path.relative(MAY_CHU, f)).join(', ') || 'không file nào');
  const caiDat = path.join(GOC, 'client', 'src', 'pages', 'CaiDat', 'AppKhachHang.jsx'), apiJs = path.join(GOC, 'client', 'src', 'utils', 'api.js');
  const uiTep = fs.existsSync(caiDat) ? doc(caiDat) : '';
  k('A3/A4 giao diện: thẻ "App khách hàng" có mục "Thẻ Ví Apple" (đã cài / chưa cài) + nút bật / tắt', /Thẻ Ví Apple/.test(uiTep) && /đã cài/.test(uiTep) && /chưa cài/.test(uiTep) && /theViApi\.bat/.test(uiTep));
  k('A3 giao diện gọi cửa trạng thái qua utils/api.js (không fetch trần)', /the-vi\/trang-thai/.test(doc(apiJs)) && /the_vi_bat/.test(doc(apiJs)) && !/\bfetch\(/.test(uiTep));
  const hd = doc(GOC, 'HOP_DONG_API_KH.md');
  const bang = hd.slice(hd.indexOf('## Các cửa'), hd.indexOf('## Mã lỗi'));
  k('A5 hợp đồng: `GET /the-vi` đã lên bảng cửa, ghi tệp .pkpass + 503 THE_VI_CHUA_CAI', /`GET \/the-vi`/.test(bang) && /pkpass/.test(bang) && /THE_VI_CHUA_CAI/.test(hd.slice(hd.indexOf('## Mã lỗi'))));
  k('A5 hợp đồng: "Đã hẹn" không còn dòng WALLET-1', !/WALLET-1 — thẻ hội viên/.test(hd.slice(hd.indexOf('## Đã hẹn'), hd.indexOf('## Phần máy đọc'))));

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
