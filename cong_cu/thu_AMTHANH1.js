#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ AM-THANH-1 — tiếng báo ở quầy: tải lên (100 KB · 12 tiếng · kiểm byte đầu) · gán cho từng việc · xoá thì về Ding · khoá chuông cũ giữ nguyên
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có bảng, chưa có cửa /am-thanh, chưa có keuViec / AmThanh.jsx). Xanh ngay = vô giá trị (K3).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_AMTHANH1.js [--may-chu <thư mục server>]
 *  (--may-chu: bản sao đột biến của viec/AM-THANH-1/dot_bien.py; giao diện đọc <may-chu>/../client/src)
 *
 *  Khuôn thu_ANHMON1.js: database.js thật + libsql thật trên file kho TẠM, chỉ thay ketNoiKho (P8). Quyền: chủ tải được; nhân viên bị gỡ manage_settings → 403.
 *  Giới hạn (100 KB, 12 tiếng, 6 giây, tên 40) là số cứng Ở ĐÂY cố ý: bài khoá đúng con số chủ quán chốt (phiếu 02.12), không đọc lại từ code.
 *  Phía quầy: dựng DonAppNoi.jsx / AmThanh.jsx THẬT bằng esbuild (chỉ thay react · api · các import khác bằng khối giả) rồi đo hành vi, không dò chuỗi mã
 *  — trừ ManQr.jsx (cần React để chạy) → quét CẤU TRÚC mã, ghi rõ ở tên ca.
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const CLIENT = path.join(MAY_CHU, '..', 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_amthanh1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const KHOA_NV = 'thu_amthanh1_nv_' + Date.now();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_amthanh1_kh_' + Date.now();
process.env.POS_SERVICE_API_KEY = 'khoa_dich_vu_thu_amthanh1';

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };

const KB = 1024;
const TRAN = 100 * KB;          // A3: 100 KB / tệp
const SO_TOI_DA = 12;           // A3: tối đa 12 tiếng
const MS_TOI_DA = 6000;         // A3: thời lượng ghi nhận tối đa 6 giây
const TEN_TOI_DA = 40;          // A3: tên ≤ 40 ký tự

// Byte giả: ĐÚNG byte đầu của từng kiểu, thân ngẫu nhiên theo hạt.
const nho = (hat) => crypto.createHash('sha256').update(String(hat)).digest();
const dem = (n, hat) => { const b = Buffer.alloc(Math.max(0, n)); for (let i = 0; i < n; i += 32) nho(hat + ':' + i).copy(b, i); return b; };
const vao = (dau, n, hat) => Buffer.concat([dau, dem(n - dau.length, hat)]);
const mp3Id3 = (n, hat = 'm') => vao(Buffer.concat([Buffer.from('ID3'), Buffer.from([3, 0, 0, 0, 0, 0, 0])]), n, hat);
const mp3Khung = (n, hat = 'k') => vao(Buffer.from([0xff, 0xfb, 0x90, 0x64]), n, hat);
const aacAdts = (n, hat = 'a') => vao(Buffer.from([0xff, 0xf1, 0x50, 0x80]), n, hat);
const m4a = (n, hat = 'm4') => vao(Buffer.concat([Buffer.from([0, 0, 0, 0x20]), Buffer.from('ftypM4A '), Buffer.from([0, 0, 0, 0])]), n, hat);
const wav = (n, hat = 'w') => vao(Buffer.concat([Buffer.from('RIFF'), Buffer.from([0, 0, 0, 0]), Buffer.from('WAVE')]), n, hat);
const ftyp = (nhan, n, hat = 'ft') => vao(Buffer.concat([Buffer.from([0, 0, 0, 0x18]), Buffer.from('ftyp' + nhan), Buffer.from([0, 0, 0, 0])]), n, hat);
const ogg = (n, hat = 'o') => vao(Buffer.from('OggS\0\x02'), n, hat);
const png = (n) => vao(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), n, 'png');
const jpeg = (n) => vao(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 16]), n, 'jpg');
const webpAnh = (n) => vao(Buffer.concat([Buffer.from('RIFF'), Buffer.from([0, 0, 0, 0]), Buffer.from('WEBP')]), n, 'webp');
const chu = (n) => Buffer.from('xin chao day khong phai tieng '.repeat(Math.ceil(n / 30))).subarray(0, n);

/** Dựng một tệp .jsx / .js của quầy THẬT thành module; mọi import (react, lucide, api…) thay bằng khối giả do bài điều khiển qua globalThis.__gia. */
async function dungModul(tep, { giaChung = true } = {}) {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const kq = await esbuild.build({
    entryPoints: [tep], bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', loader: { '.js': 'jsx', '.jsx': 'jsx' },
    plugins: [{ name: 'gia', setup(b) {
      b.onResolve({ filter: /.*/ }, (a) => (a.kind === 'entry-point' ? undefined : ((giaChung || /utils\/api$|^react|lucide|router/.test(a.path)) ? { path: a.path, namespace: 'gia' } : undefined)));
      b.onLoad({ filter: /.*/, namespace: 'gia' }, (a) => ({
        loader: 'js',
        contents: /utils\/api$/.test(a.path)
          ? 'const g = () => globalThis.__gia.api; module.exports = { api: new Proxy({}, { get: (_, p) => (...a) => g()[p](...a) }) };'
          : 'module.exports = new Proxy(function () {}, { get: (_, p) => (p === "__esModule" ? false : (p === "useState" ? (v) => [typeof v === "function" ? v() : v, () => {}] : () => null)) });',
      }));
    } }],
  });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports;
}

/** AudioContext giả: đếm dao động (tiếng có sẵn), nguồn đệm (tiếng tải lên), tiếng nào được giải mã. */
function dungAm({ giaiMaLoi = false } = {}) {
  const n = { dao: 0, nguon: 0, giaiMa: 0, gain: [] };
  class AC {
    constructor() { n.tao = (n.tao || 0) + 1; this.currentTime = 0; this.destination = {}; }
    resume() { n.resume = (n.resume || 0) + 1; }
    close() { n.dong = (n.dong || 0) + 1; }
    createOscillator() { n.dao++; return { frequency: {}, connect() {}, start() {}, stop() {} }; }
    createBufferSource() { n.nguon++; return { buffer: null, connect() {}, start() { n.batDau = (n.batDau || 0) + 1; }, stop() {} }; }
    createGain() { return { gain: { setValueAtTime: (v) => n.gain.push(v), exponentialRampToValueAtTime() {}, value: 0 }, connect() {} }; }
    decodeAudioData(ab, ok, loi) {
      n.giaiMa++;
      if (giaiMaLoi) { if (loi) loi(new Error('giai ma loi')); return Promise.reject(new Error('giai ma loi')); }
      const kq = { duration: 1 };
      if (ok) ok(kq);
      return Promise.resolve(kq);
    }
  }
  globalThis.window = globalThis;
  globalThis.AudioContext = AC;
  return n;
}
const doi = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  const R = (f) => path.join(MAY_CHU, 'routes', f);
  const app = express();
  app.use(express.json({ limit: '5mb' }));   // như server/index.js — bộ đọc JSON đứng trước mọi route
  let coRoute = true;
  try { app.use('/api/pos/am-thanh', require(R('am-thanh.js'))); } catch (e) { coRoute = false; }
  app.use('/api/pos/settings', require(R('settings.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}`;
  noiLai();

  const chuQuan = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const tkChu = jwt.sign({ userId: chuQuan.id }, KHOA_NV, { expiresIn: '1h' });
  await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES ('thu_ngan_amthanh1', 'x', 'Thu ngân', 'staff', 1)");
  const nv = await db.queryOne("SELECT id FROM pos_users WHERE username = 'thu_ngan_amthanh1'");
  const tkNv = jwt.sign({ userId: nv.id }, KHOA_NV, { expiresIn: '1h' });
  await db.run("DELETE FROM pos_permissions WHERE role = 'staff' AND permission = 'manage_settings'");
  await db.run("INSERT INTO pos_permissions (role, permission, allowed) VALUES ('staff', 'manage_settings', 0)");

  const goi = async (method, url, o = {}) => {
    const headers = {};
    if (o.tk) headers.Authorization = 'Bearer ' + o.tk;
    if (o.kieu) headers['Content-Type'] = o.kieu;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: o.than });
      const buf = Buffer.from(await r.arrayBuffer());
      let j = {}; try { j = JSON.parse(buf.toString('utf8')); } catch { /* không phải JSON */ }
      return { status: r.status, j, buf, h: r.headers };
    } finally { noiLai(); }
  };
  const tai = (than, q = {}, tk = tkChu) => {
    const tham = new URLSearchParams({ ten: 'Tieng thu', thoi_luong_ms: '1200', ...q });
    for (const [a, b] of Object.entries(q)) if (b === undefined) tham.delete(a);
    return goi('POST', '/api/pos/am-thanh?' + tham.toString(), { tk, kieu: 'application/octet-stream', than });
  };
  const xoa = (id, tk = tkChu) => goi('DELETE', `/api/pos/am-thanh/${id}`, { tk });
  const ds = async () => (await goi('GET', '/api/pos/am-thanh', { tk: tkChu })).j.data || {};
  const datCaiDat = (o, tk = tkChu) => goi('PUT', '/api/pos/settings', { tk, kieu: 'application/json', than: JSON.stringify({ settings: o }) });
  const docCaiDat = async () => (await goi('GET', '/api/pos/settings', { tk: tkChu })).j.data || {};
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const moTa = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}`;
  const soHang = async () => Number((await db.queryOne('SELECT COUNT(*) AS n FROM pos_am_thanh').catch(() => ({ n: -1 }))).n);
  const xoaHet = () => db.run('DELETE FROM pos_am_thanh').catch(() => {});
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.message); } };
  const docCl = (f) => { try { return fs.readFileSync(path.join(CLIENT, f), 'utf8'); } catch { return ''; } };
  const docSv = (f) => { try { return fs.readFileSync(path.join(MAY_CHU, f), 'utf8'); } catch { return ''; } };
  const doc = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A] Bảng + cửa tải lên');
  await chay('A', async () => {
    k('A0 server/routes/am-thanh.js nạp được', coRoute);
    const cot = (await db.query('PRAGMA table_info(pos_am_thanh)').catch(() => [])).map((c) => c.name);
    k('A1 bảng pos_am_thanh đủ cột id, ten, loai, du_lieu, phien_ban, kich_thuoc, thoi_luong_ms, tao_luc',
      ['id', 'ten', 'loai', 'du_lieu', 'phien_ban', 'kich_thuoc', 'thoi_luong_ms', 'tao_luc'].every((c) => cot.includes(c)), cot.join(','));
    const buoc = await db.query("SELECT ten FROM pos_nang_cap WHERE ten LIKE '%_am_thanh'").catch(() => []);
    k('A2 có đúng một bước nâng cấp *_am_thanh đã chạy', buoc.length === 1, JSON.stringify(buoc));
    const tep = fs.readdirSync(path.join(MAY_CHU, 'nang_cap')).find((f) => /_am_thanh\.js$/.test(f));
    if (tep) {
      const truoc = await soHang();
      const tx = { run: (...a) => db.run(...a), query: (...a) => db.query(...a), queryOne: (...a) => db.queryOne(...a) };
      let khongNo = true;
      try { imLang(); await require(path.join(MAY_CHU, 'nang_cap', tep)).chay(tx, { themCot: async () => {} }); await require(path.join(MAY_CHU, 'nang_cap', tep)).chay(tx, { themCot: async () => {} }); } catch { khongNo = false; } finally { noiLai(); }
      k('A3 chạy lại bước nâng cấp lần 2 không nổ, không đổi số dòng', khongNo && (await soHang()) === truoc);
    } else k('A3 chạy lại bước nâng cấp lần 2 không nổ, không đổi số dòng', false, 'chưa có file nang_cap/*_am_thanh.js');

    await xoaHet();
    const r = await tai(wav(TRAN));
    k('A4 tải wav ĐÚNG 100 KB → 200', la(r, 200), moTa(r));
    const t = r.j.tieng || {};
    k('A5 trả { id, ten, loai: audio/wav, kich_thuoc = 102400, thoi_luong_ms = 1200, phien_ban 12 hex, duong, tao_luc }',
      t.id > 0 && t.ten === 'Tieng thu' && t.loai === 'audio/wav' && t.kich_thuoc === TRAN && t.thoi_luong_ms === 1200 && /^[0-9a-f]{12}$/.test(t.phien_ban || '')
      && t.duong === `/api/pos/am-thanh/${t.id}/${t.phien_ban}`, JSON.stringify(t));
    k('A6 tao_luc dạng giờ VN không hậu tố YYYY-MM-DDTHH:mm:ss (getNow)', /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(t.tao_luc || ''), String(t.tao_luc));
    const r2 = await tai(wav(TRAN + 1, 'w2'));
    k('A7 100 KB + 1 byte → 413 AM_THANH_QUA_LON, lời tiếng Việt nhắc "KB" và ".mp3", KHÔNG nhắc "giây" (AM-THANH-SUA-1: lỗi nặng ≠ lỗi dài)', la(r2, 413, 'AM_THANH_QUA_LON') && /100 KB/.test(r2.j.error || '') && /\.mp3/.test(r2.j.error || '') && !/giây/.test(r2.j.error || ''), moTa(r2) + ' ' + (r2.j.error || ''));
    k('A8 bị 413 thì KHÔNG ghi dòng nào (còn đúng 1)', (await soHang()) === 1);

    await xoaHet();
    const loaiThat = [['mp3 (ID3)', mp3Id3(3000), 'audio/mpeg'], ['mp3 (khung 0xFFFB)', mp3Khung(3000), 'audio/mpeg'], ['m4a (ftyp)', m4a(3000), 'audio/mp4'],
      ['aac (ADTS)', aacAdts(3000), 'audio/aac'], ['wav', wav(3000, 'w3'), 'audio/wav'], ['ogg/opus', ogg(3000), 'audio/ogg'],
      ['m4a (nhãn mp42)', ftyp('mp42', 3000), 'audio/mp4'], ['3gp (nhãn 3gp4)', ftyp('3gp4', 3000), 'audio/mp4'], ['mp3 MPEG-2 (FF F3 90 64)', vao(Buffer.from([0xff, 0xf3, 0x90, 0x64]), 3000, 'm2'), 'audio/mpeg'],
      ['mp3 MPEG-2.5 (FF E3 90 64)', vao(Buffer.from([0xff, 0xe3, 0x90, 0x64]), 3000, 'm25'), 'audio/mpeg'], ['mp3 khung bitrate tự do (FF FB 00 64)', vao(Buffer.from([0xff, 0xfb, 0x00, 0x64]), 3000, 'mf'), 'audio/mpeg']];
    for (const [ten, buf, loai] of loaiThat) {
      const x = await tai(buf, { ten });
      k(`A9 K5 luồng hợp lệ: ${ten} → 200 và loai = ${loai}`, la(x, 200) && x.j.tieng && x.j.tieng.loai === loai, moTa(x) + ' ' + (x.j.tieng && x.j.tieng.loai));
    }
    await xoaHet();
    const NHAN_HOP_LE = ['M4A ', 'M4B ', 'M4P ', 'f4a ', 'mp41', 'mp42', 'isom', 'iso2', 'iso3', 'iso4', 'iso5', 'iso6', 'dash', '3gp1', '3gp2', '3gp4', '3gp5', '3gp6', '3g2a', '3g2b', '3g2c'];
    let veDu = 0;
    for (const [i, nhan] of NHAN_HOP_LE.entries()) {
      if (i % 10 === 0) await xoaHet();
      const x = await tai(ftyp(nhan, 2000, 'nh' + nhan), { ten: 'nhan ' + nhan.trim() });
      if (la(x, 200) && x.j.tieng && x.j.tieng.loai === 'audio/mp4') veDu++;
      else k(`A9b K5 luồng hợp lệ: tệp mp4 / m4a / 3gp nhãn "${nhan}" → 200 audio/mp4`, false, moTa(x));
    }
    k(`A9b K5 mọi nhãn ftyp hợp lệ (${NHAN_HOP_LE.length} nhãn: m4a · mp4 · iso2–iso6 · 3gp · 3g2) đều qua`, veDu === NHAN_HOP_LE.length, `${veDu}/${NHAN_HOP_LE.length}`);
    await xoaHet();
    for (const [ten, buf] of [['ảnh PNG đổi đuôi .mp3', png(3000)], ['ảnh JPEG', jpeg(3000)], ['ảnh WebP (RIFF…WEBP, không phải WAVE)', webpAnh(3000)], ['chữ thường', chu(3000)], ['tệp rỗng', Buffer.alloc(0)], ['4 byte', Buffer.from([0xff, 0xfb, 0x90, 0x64])],
      ['ảnh HEIC (ftyp heic — cùng họ ISO-BMFF với m4a)', ftyp('heic', 3000)], ['ảnh AVIF (ftyp avif)', ftyp('avif', 3000)],
      ['khung MPEG bitrate cấm (FF FB F0 64) — chỉ sai bitrate', vao(Buffer.from([0xff, 0xfb, 0xf0, 0x64]), 3000, 'mb')], ['khung MPEG tần số cấm (FF FB 9C 64)', vao(Buffer.from([0xff, 0xfb, 0x9c, 0x64]), 3000, 'mt')],
      ['khung MPEG thiếu bit đồng bộ (FF 9B 90 64)', vao(Buffer.from([0xff, 0x9b, 0x90, 0x64]), 3000, 'ms')],
      ['khung MPEG phiên bản cấm (FF EB 90 64) — chỉ sai phiên bản', vao(Buffer.from([0xff, 0xeb, 0x90, 0x64]), 3000, 'mv')], ['khung MPEG lớp cấm (FF E1 90 64)', vao(Buffer.from([0xff, 0xe1, 0x90, 0x64]), 3000, 'ml')]]) {
      const x = await tai(buf, { ten: 'gia-' + ten.length + '.mp3' });   // tên hợp lệ (≤ 40): ca đỏ phải đỏ vì KIỂU tệp, không vì tên quá dài
      k(`A10 ${ten} → 400 AM_THANH_KHONG_HOP_LE`, la(x, 400, 'AM_THANH_KHONG_HOP_LE') && !!x.j.error, moTa(x));
    }
    const NHAN_KHONG = ['heic', 'heix', 'hevc', 'heim', 'heis', 'hevm', 'hevs', 'mif1', 'msf1', 'avif', 'avis', 'qt  ', 'M4V ', 'cmfc'];
    const lot = [];
    for (const nhan of NHAN_KHONG) { const x = await tai(ftyp(nhan, 2000, 'k' + nhan), { ten: 'k ' + nhan.trim() }); if (!la(x, 400, 'AM_THANH_KHONG_HOP_LE')) lot.push(nhan); }
    k(`A10b nhãn ftyp của ảnh (heic · heix · mif1 · msf1 · avif · avis…) / mov / video (qt · M4V · cmfc) → từ chối (${NHAN_KHONG.length} nhãn)`, !lot.length, 'lọt: ' + lot.join(', '));
    const kieuKhai = await goi('POST', '/api/pos/am-thanh?ten=Gia&thoi_luong_ms=100', { tk: tkChu, kieu: 'audio/mpeg', than: png(3000) });
    k('A11 khai Content-Type audio/mpeg mà thân là ảnh → vẫn 400 (kiểm theo BYTE, bỏ qua lời khai)', la(kieuKhai, 400, 'AM_THANH_KHONG_HOP_LE'), moTa(kieuKhai));
    k('A12 các ca bị từ chối KHÔNG ghi gì', (await soHang()) === 0);

    const ten40 = await tai(mp3Id3(2000, 'a'), { ten: 'x'.repeat(TEN_TOI_DA) });
    const ten41 = await tai(mp3Id3(2000, 'b'), { ten: 'x'.repeat(TEN_TOI_DA + 1) });
    const tenRong = await tai(mp3Id3(2000, 'c'), { ten: '   ' });
    const khongTen = await tai(mp3Id3(2000, 'd'), { ten: undefined });
    k('A13 tên đúng 40 ký tự → 200', la(ten40, 200), moTa(ten40));
    k('A14 tên 41 ký tự → 400 AM_THANH_TEN_KHONG_HOP_LE', la(ten41, 400, 'AM_THANH_TEN_KHONG_HOP_LE'), moTa(ten41));
    k('A15 tên toàn dấu cách / thiếu tên → 400 AM_THANH_TEN_KHONG_HOP_LE', la(tenRong, 400, 'AM_THANH_TEN_KHONG_HOP_LE') && la(khongTen, 400, 'AM_THANH_TEN_KHONG_HOP_LE'), moTa(tenRong) + ' / ' + moTa(khongTen));
    const ms6000 = await tai(mp3Id3(2000, 'e'), { thoi_luong_ms: String(MS_TOI_DA) });
    const ms6001 = await tai(mp3Id3(2000, 'f'), { thoi_luong_ms: String(MS_TOI_DA + 1) });
    const msAm = await tai(mp3Id3(2000, 'g'), { thoi_luong_ms: '-5' });
    const msChu = await tai(mp3Id3(2000, 'h'), { thoi_luong_ms: '1e3' });
    k('A16 thời lượng ghi nhận đúng 6000 ms → 200', la(ms6000, 200), moTa(ms6000));
    k('A17 6001 ms → 400 AM_THANH_QUA_DAI', la(ms6001, 400, 'AM_THANH_QUA_DAI') && /5 giây/.test(ms6001.j.error || ''), moTa(ms6001));
    k('A18 âm / dạng "1e3" → 400 AM_THANH_KHONG_HOP_LE', la(msAm, 400, 'AM_THANH_KHONG_HOP_LE') && la(msChu, 400, 'AM_THANH_KHONG_HOP_LE'), moTa(msAm) + ' / ' + moTa(msChu));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B] Tối đa 12 tiếng — kể cả hai người cùng tải');
  await chay('B', async () => {
    await xoaHet();
    for (let i = 0; i < SO_TOI_DA - 1; i++) await tai(mp3Id3(1500, 'b' + i), { ten: 'T' + i });
    k('B1 11 tiếng đã có', (await soHang()) === SO_TOI_DA - 1, String(await soHang()));
    const [x, y] = await Promise.all([tai(mp3Id3(1500, 'dua1'), { ten: 'Dua 1' }), tai(mp3Id3(1500, 'dua2'), { ten: 'Dua 2' })]);
    const so200 = [x, y].filter((r) => r.status === 200).length;
    k('B2 hai người cùng tải khi còn ĐÚNG 1 chỗ → đúng 1 qua, 1 bị 400 AM_THANH_DAY', so200 === 1 && [x, y].some((r) => la(r, 400, 'AM_THANH_DAY')), moTa(x) + ' / ' + moTa(y));
    k('B3 sau đó có đúng 12 dòng (không vượt)', (await soHang()) === SO_TOI_DA, String(await soHang()));
    const them = await tai(mp3Id3(1500, 'thu13'), { ten: 'Thu 13' });
    k('B4 tiếng thứ 13 → 400 AM_THANH_DAY, lời tiếng Việt', la(them, 400, 'AM_THANH_DAY') && !!them.j.error, moTa(them));
    const d = await ds();
    k('B5 GET /am-thanh trả đúng giới hạn để màn dùng (byte, thời lượng, số tiếng, tên)', !!d.gioi_han && d.gioi_han.byte === TRAN && d.gioi_han.thoi_luong_ms === MS_TOI_DA && d.gioi_han.so_tieng === SO_TOI_DA && d.gioi_han.ten === TEN_TOI_DA, JSON.stringify(d.gioi_han));
    const mot = (d.tieng || [])[0];
    await xoa(mot && mot.id);
    const lai = await tai(mp3Id3(1500, 'lai'), { ten: 'Lai' });
    k('B6 xoá bớt một tiếng → tải lại được (đếm theo số đang có, không theo số từng tải)', la(lai, 200), moTa(lai));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[C] Quyền');
  await chay('C', async () => {
    await xoaHet();
    const ok = await tai(mp3Id3(2000, 'q0'));
    const id = ok.j.tieng && ok.j.tieng.id;
    const nvTai = await tai(mp3Id3(2000, 'q1'), {}, tkNv);
    const nvXoa = await xoa(id, tkNv);
    const khongTkTai = await tai(mp3Id3(2000, 'q2'), {}, null);   // null (không phải undefined: undefined rơi về tài khoản chủ)
    const khongTkXoa = await xoa(id, null);
    k('C1 nhân viên không manage_settings tải → 403', la(nvTai, 403), moTa(nvTai));
    k('C2 nhân viên không manage_settings xoá → 403 và tiếng còn nguyên', la(nvXoa, 403) && (await soHang()) === 1, moTa(nvXoa));
    k('C3 không đăng nhập: tải → 401, xoá → 401, tiếng còn nguyên', la(khongTkTai, 401) && la(khongTkXoa, 401) && (await soHang()) === 1, moTa(khongTkTai) + ' / ' + moTa(khongTkXoa));
    const nvDoc = await goi('GET', '/api/pos/am-thanh', { tk: tkNv });
    const khongDoc = await goi('GET', '/api/pos/am-thanh');
    k('C4 K5: nhân viên thường ĐỌC được danh sách (quầy nào cũng cần để kêu) → 200', la(nvDoc, 200) && !!(nvDoc.j.data && nvDoc.j.data.viec), moTa(nvDoc));
    k('C5 không đăng nhập đọc danh sách → 401', la(khongDoc, 401), moTa(khongDoc));
    const l = JSON.stringify((await goi('GET', '/api/pos/am-thanh', { tk: tkChu })).j);
    k('C6 danh sách (có ≥ 1 tiếng) KHÔNG chứa byte / base64 (du_lieu)', JSON.parse(l).data.tieng.length === 1 && !/du_lieu/.test(l) && l.length < 6000, String(l.length));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[D] Phát công khai theo phiên bản');
  await chay('D', async () => {
    await xoaHet();
    const buf = mp3Khung(40 * KB, 'phat');
    const r = await tai(buf, { ten: 'Phat' });
    const t = r.j.tieng || {};
    const g = t.duong ? await goi('GET', t.duong) : { status: 0, buf: Buffer.alloc(0), h: new Map() };
    k('D1 đọc KHÔNG token → 200, đúng từng byte', g.status === 200 && Buffer.compare(g.buf, buf) === 0, `HTTP ${g.status}, ${g.buf.length} byte`);
    k('D2 Content-Type = audio/mpeg (theo byte đã kiểm lúc lưu)', g.h.get && g.h.get('content-type') === 'audio/mpeg', String(g.h.get && g.h.get('content-type')));
    const cc = String((g.h.get && g.h.get('cache-control')) || '');
    k('D3 Cache-Control ≥ 1 năm + immutable', /max-age=(\d+)/.test(cc) && Number(cc.match(/max-age=(\d+)/)[1]) >= 31536000 && /immutable/.test(cc), cc);
    k('D4 nosniff', !!(g.h.get && /nosniff/i.test(g.h.get('x-content-type-options') || '')));
    const cu = await goi('GET', `/api/pos/am-thanh/${t.id}/${t.phien_ban === 'aaaaaaaaaaaa' ? 'bbbbbbbbbbbb' : 'aaaaaaaaaaaa'}`);
    k('D5 phiên bản sai → 404 (còn đường đúng → 200)', la(cu, 404) && g.status === 200, moTa(cu));
    const khongSo = await goi('GET', `/api/pos/am-thanh/abc/${t.phien_ban}`);
    const hex = await goi('GET', `/api/pos/am-thanh/${t.id}/ZZZ`);
    k('D6 id không phải số / phiên bản không phải hex → 404 (không 500; còn đường đúng → 200)', la(khongSo, 404) && la(hex, 404) && g.status === 200, moTa(khongSo) + ' / ' + moTa(hex));
    const r2 = await tai(mp3Khung(40 * KB, 'phat2'), { ten: 'Phat 2' });
    const cuVan = await goi('GET', t.duong);
    k('D7 id này + phiên bản của id kia → 404 (không đọc chéo)', la(await goi('GET', `/api/pos/am-thanh/${t.id}/${r2.j.tieng.phien_ban}`), 404) && cuVan.status === 200);
    await xoa(t.id);
    const daXoa = await goi('GET', t.duong);
    k('D8 xoá xong thì đường cũ → 404', la(daXoa, 404), moTa(daXoa));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[E] Việc ↔ tiếng · khoá chuông cũ · xoá thì về Ding');
  await chay('E', async () => {
    await xoaHet();
    await db.run("DELETE FROM pos_settings WHERE key LIKE 'don_app_chuong_%' OR key LIKE 'am_thanh_%'");
    const mo = await ds();
    const vDa = (mo.viec || []).find((v) => v.ma === 'don_app'), vCk = (mo.viec || []).find((v) => v.ma === 'ck_ve');
    k('E1 chưa cài gì: "Đơn App mới" BẬT · ding · 70 (như hôm nay); "Tiền CK về" TẮT · ding · 70 (hôm nay không kêu)',
      !!vDa && vDa.bat === true && vDa.tieng === 'ding' && vDa.am_luong === 70 && !!vCk && vCk.bat === false && vCk.tieng === 'ding' && vCk.am_luong === 70, JSON.stringify([vDa, vCk]));
    k('E2 có đúng 8 việc (don_app, ck_ve, in_loi — P17 thêm "Máy in báo lỗi"; duyet_gift, duyet_kho, viec_moi — VIEC-DUYET-1; duyet_tien — CAN-DUYET-2; duyet_huy — HUY-LIEN-2 B6) và 3 tiếng có sẵn (ding, chuong, bip)',
      JSON.stringify((mo.viec || []).map((v) => v.ma)) === '["don_app","ck_ve","in_loi","duyet_gift","duyet_kho","duyet_tien","duyet_huy","viec_moi"]' && JSON.stringify((mo.co_san || []).map((c) => c.ma)) === '["ding","chuong","bip"]', JSON.stringify((mo.viec || []).map((v) => v.ma)));

    // khoá CŨ đặt trước (như quầy đang chạy): GET phải đọc đúng
    await datCaiDat({ don_app_chuong_bat: '0', don_app_chuong_tieng: 'bip', don_app_chuong_am_luong: '35' });
    const cu = ((await ds()).viec || []).find((v) => v.ma === 'don_app');
    k('E3 khoá CŨ don_app_chuong_* (0 · bip · 35) vẫn đọc đúng ở việc "Đơn App mới" (không mất cài đặt đang có)', !!cu && cu.bat === false && cu.tieng === 'bip' && cu.am_luong === 35, JSON.stringify(cu));
    const hop = await datCaiDat({ don_app_chuong_bat: '1', don_app_chuong_tieng: 'chuong', don_app_chuong_am_luong: '100' });
    const hop0 = await datCaiDat({ don_app_chuong_am_luong: '0', am_thanh_ck_ve_bat: '1', am_thanh_ck_ve_tieng: 'bip', am_thanh_ck_ve_am_luong: '0' });
    k('E4 K5: khoá cũ hợp lệ (1 · chuong · 100) và âm lượng 0 vẫn PUT được; khoá mới ck_ve (1 · bip · 0) cũng qua', la(hop, 200) && la(hop0, 200), moTa(hop) + ' / ' + moTa(hop0));

    const a = await tai(mp3Id3(2000, 'e1'), { ten: 'Chuong quan' });
    const idA = a.j.tieng.id;
    const b = await tai(mp3Id3(2000, 'e2'), { ten: 'Tieng khac' });
    const idB = b.j.tieng.id;
    const gan = await datCaiDat({ don_app_chuong_tieng: `tai:${idA}`, am_thanh_ck_ve_tieng: `tai:${idA}`, am_thanh_ck_ve_bat: '1' });
    k('E5 PUT /settings nhận tiếng gán dạng tai:<id>', la(gan, 200), moTa(gan));
    const sau = (await ds()).viec || [];
    const dDa = sau.find((v) => v.ma === 'don_app'), dCk = sau.find((v) => v.ma === 'ck_ve');
    k('E6 hai việc cùng gán tiếng tải lên: viec[].tieng = tai:<id> + duong đúng /api/pos/am-thanh/<id>/<phien_ban>',
      !!dDa && dDa.tieng === `tai:${idA}` && dDa.duong === a.j.tieng.duong && !!dCk && dCk.tieng === `tai:${idA}` && dCk.duong === a.j.tieng.duong, JSON.stringify([dDa, dCk]));
    for (const [ten, gt] of [['tai:abc', 'tai:abc'], ['tai:', 'tai:'], ['chuong2', 'chuong2'], ['rỗng', ''], ['tai:1 OR 1', 'tai:1 OR 1']]) {
      const x = await datCaiDat({ don_app_chuong_tieng: gt });
      k(`E7 giá trị tiếng lạ "${ten}" → 400 CAI_DAT_KHONG_HOP_LE`, la(x, 400, 'CAI_DAT_KHONG_HOP_LE'), moTa(x));
    }
    const sai = [await datCaiDat({ don_app_chuong_am_luong: '101' }), await datCaiDat({ am_thanh_ck_ve_am_luong: '-1' }), await datCaiDat({ am_thanh_ck_ve_bat: '2' }), await datCaiDat({ am_thanh_ck_ve_tieng: 'tai:x' })];
    k('E8 âm lượng 101 · -1 · bật "2" · tiếng ck_ve lạ → cả 4 đều 400', sai.every((x) => la(x, 400, 'CAI_DAT_KHONG_HOP_LE')), sai.map(moTa).join(' | '));
    const conNguyen = await docCaiDat();
    k('E9 PUT sai một khoá thì KHÔNG ghi khoá nào (giá trị đang gán còn nguyên)', conNguyen.don_app_chuong_tieng === `tai:${idA}`);

    // xoá tiếng đang gán
    const chua = await xoa(idB);
    k('E10 xoá tiếng CHƯA gán → 200, ve_ding rỗng, khoá khác không đổi', la(chua, 200) && JSON.stringify(chua.j.ve_ding) === '[]' && (await docCaiDat()).don_app_chuong_tieng === `tai:${idA}`, JSON.stringify(chua.j));
    const dang = await xoa(idA);
    const ve = (dang.j.ve_ding || []).map((v) => v.ma).sort();
    k('E11 xoá tiếng ĐANG gán cho 2 việc → 200 và trả đúng 2 việc đã về Ding (có tên tiếng Việt để báo rõ)',
      la(dang, 200) && JSON.stringify(ve) === '["ck_ve","don_app"]' && (dang.j.ve_ding || []).every((v) => typeof v.ten === 'string' && v.ten.length > 2), JSON.stringify(dang.j));
    const cs = await docCaiDat();
    k('E12 khoá thật đã đổi về ding (không chỉ câu trả lời); âm lượng + bật / tắt GIỮ NGUYÊN', cs.don_app_chuong_tieng === 'ding' && cs.am_thanh_ck_ve_tieng === 'ding' && cs.am_thanh_ck_ve_bat === '1' && cs.don_app_chuong_am_luong === '0', JSON.stringify(cs));
    const lai = await xoa(idA);
    k('E13 xoá lần hai (đã mất) → không nổ 5xx', lai.status < 500, moTa(lai));

    // dữ liệu lạ: khoá trỏ tiếng không còn (sau khôi phục sao lưu / sửa tay) → trả ding, không trả đường chết
    await db.run("INSERT INTO pos_settings (key, value, updated_at) VALUES ('am_thanh_ck_ve_tieng', 'tai:99999', '2026-12-02T00:00:00') ON CONFLICT(key) DO UPDATE SET value = excluded.value");
    const mat = ((await ds()).viec || []).find((v) => v.ma === 'ck_ve');
    k('E14 A5: khoá trỏ tiếng đã mất (tai:99999) → GET /am-thanh trả ding, duong null (không để quầy tải đường chết)', !!mat && mat.tieng === 'ding' && !mat.duong, JSON.stringify(mat));
    await db.run("UPDATE pos_settings SET value = 'ding' WHERE key = 'am_thanh_ck_ve_tieng'");
    // giá trị HỎNG nằm sẵn trong pos_settings (sửa tay / khôi phục) → GET trả mặc định, không trả số rác
    const datTho = (khoa, gt) => db.run("INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, '2026-12-02T00:00:00') ON CONFLICT(key) DO UPDATE SET value = excluded.value", [khoa, gt]);
    const viecDa = async (ma) => ((await ds()).viec || []).find((v) => v.ma === ma);
    await datTho('am_thanh_ck_ve_am_luong', '150');
    const a150 = await viecDa('ck_ve');
    await datTho('am_thanh_ck_ve_am_luong', 'abc');
    const aAbc = await viecDa('ck_ve');
    k('E15 âm lượng hỏng trong CSDL (150 · "abc") → GET trả 70 (không trả số rác cho quầy)', !!a150 && a150.am_luong === 70 && !!aAbc && aAbc.am_luong === 70, JSON.stringify([a150 && a150.am_luong, aAbc && aAbc.am_luong]));
    await datTho('don_app_chuong_bat', 'x'); await datTho('am_thanh_ck_ve_bat', 'x');
    const bDa = await viecDa('don_app'), bCk = await viecDa('ck_ve');
    k('E16 cờ bật hỏng ("x"): "Đơn App mới" vẫn BẬT như mã cũ (!== "0"), "Tiền CK về" TẮT (mặc định) — không đổi hành vi hôm nay', !!bDa && bDa.bat === true && !!bCk && bCk.bat === false, JSON.stringify([bDa && bDa.bat, bCk && bCk.bat]));
    await db.run("DELETE FROM pos_settings WHERE key LIKE 'don_app_chuong_%' OR key LIKE 'am_thanh_%'");
    // GET / gặp lỗi kho (giả lập: bảng mất) → 500 LOI_MAY_CHU, câu nói đúng nghĩa ĐƯỜNG ĐỌC (không phải "xem lại đã ghi chưa" của đường ghi), không treo
    await db.run('ALTER TABLE pos_am_thanh RENAME TO pos_am_thanh_hong');
    let hong;
    try { imLang(); hong = await goi('GET', '/api/pos/am-thanh', { tk: tkChu }); } finally { noiLai(); await db.run('ALTER TABLE pos_am_thanh_hong RENAME TO pos_am_thanh'); }
    k('E17 GET / lỗi kho → 500 + code LOI_MAY_CHU + lời không nhắc "đã ghi chưa" (đường đọc), không treo', la(hong, 500, 'LOI_MAY_CHU') && !!hong.j.error && !/ghi/.test(hong.j.error), moTa(hong) + ' ' + (hong.j.error || ''));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[F] Quầy: keuChuong / keuViec (DonAppNoi.jsx dựng THẬT, AudioContext + api giả)');
  await chay('F', async () => {
    const M = await dungModul(path.join(CLIENT, 'components', 'DonAppNoi.jsx'));
    k('F0 DonAppNoi vẫn xuất keuChuong · mayOQuan · datMayOQuan · AM_LUONG_MAC_DINH, có thêm keuViec, và HẾT TIENG_CHUONG (danh sách tiếng do máy chủ trả — một chỗ)',
      ['keuChuong', 'mayOQuan', 'datMayOQuan', 'AM_LUONG_MAC_DINH', 'keuViec'].every((x) => x in M) && !('TIENG_CHUONG' in M), Object.keys(M).join(','));
    k('F0b AM_LUONG_MAC_DINH quầy = máy chủ (một quy tắc — hai bản chép phải bằng nhau)', M.AM_LUONG_MAC_DINH === require(path.join(MAY_CHU, 'utils', 'amThanh.js')).AM_LUONG_MAC_DINH, String(M.AM_LUONG_MAC_DINH));
    if (typeof M.keuChuong !== 'function') return;
    let goiLayByte = [];
    const byte = new ArrayBuffer(16);
    globalThis.__gia = { api: { layByte: async (d) => { goiLayByte.push(d); return byte.slice(0); }, get: async () => ({}) } };
    let am = dungAm();
    await M.keuChuong('ding', 70);
    k('F1 tiếng có sẵn như cũ: ding → 1 dao động, không tải gì, không nguồn đệm', am.dao === 1 && am.nguon === 0 && !goiLayByte.length, JSON.stringify(am));
    am = dungAm();
    await M.keuChuong('chuong', 70); await M.keuChuong('bip', 70);
    k('F2 chuong → 2 dao động; bip → 3 dao động (không đổi so với hôm nay)', am.dao === 5, String(am.dao));
    am = dungAm(); goiLayByte = [];
    await M.keuChuong('tai:7', 70, '/api/pos/am-thanh/7/abcdef012345');
    await M.keuChuong('tai:7', 70, '/api/pos/am-thanh/7/abcdef012345');
    await M.keuChuong('tai:7', 70, '/api/pos/am-thanh/7/abcdef012345');
    k('F3 tiếng tải lên: phát 3 lần nhưng TẢI byte đúng 1 lần (giữ trong máy), 3 lần phát qua nguồn đệm, không dao động', goiLayByte.length === 1 && (am.batDau || 0) === 3 && am.dao === 0, JSON.stringify({ tai: goiLayByte.length, ...am }));
    k('F4 âm lượng truyền xuống nguồn phát (70 → 0,7)', am.gain.some((v) => Math.abs(v - 0.7) < 1e-9), JSON.stringify(am.gain));
    am = dungAm(); goiLayByte = [];
    await M.keuChuong('tai:7', 0, '/api/pos/am-thanh/7/abcdef012345');
    k('F5 âm lượng 0 → im hẳn (không tải, không phát)', am.dao === 0 && (am.batDau || 0) === 0 && !goiLayByte.length, JSON.stringify(am));
    am = dungAm();
    let thu6 = 0;
    globalThis.__gia.api.layByte = async () => { thu6++; throw new Error('mat mang'); };
    await M.keuChuong('tai:8', 70, '/api/pos/am-thanh/8/ffffffffffff');
    k('F6 A4: tải byte lỗi → KÊU DING (không im lặng, không ném lỗi ra ngoài)', thu6 === 1 && am.dao === 1 && (am.batDau || 0) === 0 && am.tao === 1, JSON.stringify({ thu6, ...am }));
    am = dungAm({ giaiMaLoi: true });
    globalThis.__gia.api.layByte = async () => byte.slice(0);
    await M.keuChuong('tai:9', 70, '/api/pos/am-thanh/9/eeeeeeeeeeee');
    k('F7 A4: giải mã / phát lỗi (định dạng máy này không đọc được) → KÊU DING (có thử giải mã thật)', am.giaiMa === 1 && am.dao === 1 && (am.batDau || 0) === 0 && am.tao === 1, JSON.stringify(am));
    let thuLai = 0;
    am = dungAm();
    globalThis.__gia.api.layByte = async () => { thuLai++; if (thuLai === 1) throw new Error('lan 1 hong'); return byte.slice(0); };
    await M.keuChuong('tai:10', 70, '/api/pos/am-thanh/10/dddddddddddd');
    await M.keuChuong('tai:10', 70, '/api/pos/am-thanh/10/dddddddddddd');
    k('F8 lần tải đầu lỗi KHÔNG bị nhớ mãi: lần sau tải lại và phát được', thuLai === 2 && (am.batDau || 0) === 1, JSON.stringify({ thuLai, ...am }));

    am = dungAm(); let luc = null;
    globalThis.__gia.api.layByte = async () => { luc = { tao: am.tao || 0, resume: am.resume || 0 }; return byte.slice(0); };
    await M.keuChuong('tai:11', 70, '/api/pos/am-thanh/11/cccccccccccc');
    k('F16 iPad / iPhone: AudioContext tạo + resume() NGAY trong cú bấm, TRƯỚC khi chờ mạng tải byte (sau await Safari coi là hết cú bấm → câm)', !!luc && luc.tao === 1 && luc.resume === 1 && (am.batDau || 0) === 1, JSON.stringify({ luc, ...am }));
    // keuViec
    const cauHinh = (v) => ({ data: { co_san: [], tieng: [], viec: v } });
    const viecCk = (o) => ({ ma: 'ck_ve', ten: 'Tiền chuyển khoản đã về', bat: true, tieng: 'ding', am_luong: 70, duong: null, ...o });
    if (typeof M.keuViec !== 'function') { k('F9 keuViec có mặt', false); return; }
    am = dungAm(); goiLayByte = [];
    globalThis.__gia.api = { layByte: async (d) => { goiLayByte.push(d); return byte.slice(0); }, get: async () => cauHinh([viecCk({})]) };
    await M.keuViec('ck_ve');
    k('F9 việc BẬT, tiếng có sẵn → kêu đúng 1 lần', am.dao === 1, JSON.stringify(am));
    am = dungAm();
    globalThis.__gia.api.get = async () => cauHinh([viecCk({ bat: false })]);
    await M.keuViec('ck_ve');
    k('F10 việc TẮT → im', am.dao === 0 && (am.batDau || 0) === 0, JSON.stringify(am));
    am = dungAm();
    await M.keuViec('ck_ve', { thu: true });
    k('F11 nút ▶ thử: việc TẮT vẫn kêu thử', am.dao === 1, JSON.stringify(am));
    am = dungAm(); goiLayByte = [];
    globalThis.__gia.api.get = async () => cauHinh([viecCk({ tieng: 'tai:5', duong: '/api/pos/am-thanh/5/012345abcdef' })]);
    await M.keuViec('ck_ve');
    k('F12 việc gán tiếng tải lên → phát tiếng đó (tải đúng đường server trả)', goiLayByte[0] === '/api/pos/am-thanh/5/012345abcdef' && (am.batDau || 0) === 1, JSON.stringify({ goiLayByte, ...am }));
    am = dungAm();
    globalThis.__gia.api.get = async () => cauHinh([viecCk({ ma: 'viec_la' })]);
    await M.keuViec('ck_ve');
    k('F13 máy chủ không có việc đó → im, không nổ', am.dao === 0);
    am = dungAm(); let nem = false;
    globalThis.__gia.api.get = async () => { throw new Error('khong doc duoc cau hinh'); };
    try { await M.keuViec('ck_ve'); } catch { nem = true; }
    k('F14 không đọc được cấu hình (mạng) → im lặng + KHÔNG ném lỗi (đài báo hỏng không được làm hỏng màn)', !nem && am.dao === 0, JSON.stringify(am));
    am = dungAm(); let taoLucDoc = null;
    globalThis.__gia.api.get = async () => { taoLucDoc = { tao: am.tao || 0, resume: am.resume || 0 }; return cauHinh([viecCk({ bat: false })]); };
    await M.keuViec('ck_ve', { thu: true });
    k('F17 iOS: nút thử qua keuViec tạo + resume AudioContext TRƯỚC khi chờ máy chủ trả cấu hình (không chỉ keuChuong trực tiếp), và vẫn kêu đúng 1 lần', !!taoLucDoc && taoLucDoc.tao === 1 && taoLucDoc.resume === 1 && am.dao === 1 && am.tao === 1, JSON.stringify({ taoLucDoc, ...am }));
    am = dungAm();
    globalThis.__gia.api.get = async () => cauHinh([viecCk({})]);
    await M.keuViec('ck_ve');
    k('F18 việc tự kêu (không phải nút thử) vẫn chỉ tạo đúng 1 AudioContext', am.tao === 1 && am.dao === 1, JSON.stringify(am));
    globalThis.__gia.api.get = async () => { throw new Error('khong doc duoc cau hinh'); };
    am = dungAm();
    globalThis.__gia.api.get = async () => cauHinh([viecCk({ ma: 'viec_la' })]);
    await M.keuViec('ck_ve', { thu: true });
    k('F19 nút thử, máy chủ không có việc đó → AudioContext đã tạo trong cú bấm được ĐÓNG (không để rò)', am.tao === 1 && am.dong === 1 && am.dao === 0, JSON.stringify(am));
    am = dungAm();
    globalThis.__gia.api.get = async () => { throw new Error('khong doc duoc cau hinh'); };
    try { await M.keuViec('ck_ve', { thu: true }); } catch { /* đúng: thử thì ném */ }
    k('F20 nút thử, không đọc được cấu hình → AudioContext của cú bấm được ĐÓNG', am.tao === 1 && am.dong === 1, JSON.stringify(am));
    am = dungAm(); goiLayByte = [];
    const acBam = new globalThis.AudioContext();
    await M.keuChuong('tai:7', 0, '/api/pos/am-thanh/7/abcdef012345', acBam);
    k('F21 âm lượng 0 mà đã có AudioContext của cú bấm → ĐÓNG, không tải, không phát', am.dong === 1 && !goiLayByte.length && am.dao === 0 && (am.batDau || 0) === 0, JSON.stringify(am));
    am = dungAm();
    globalThis.__gia.api.get = async () => { throw new Error('khong doc duoc cau hinh'); };
    let nemThu = false;
    try { await M.keuViec('ck_ve', { thu: true }); } catch { nemThu = true; }
    k('F15 nút thử: không đọc được cấu hình → NÉM lỗi để màn Đơn App báo (giữ hành vi "thử chuông" cũ, BAO-1a)', nemThu);
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[G] Quầy: kiểm trước khi gửi · màn Âm thanh · chỗ gắn tiếng · menu');
  await chay('G', async () => {
    const tepAm = path.join(CLIENT, 'pages', 'CaiDat', 'AmThanh.jsx');
    k('G0 client/src/pages/CaiDat/AmThanh.jsx có mặt', fs.existsSync(tepAm));
    if (fs.existsSync(tepAm)) {
      const A = await dungModul(tepAm);
      const gh = { byte: TRAN, thoi_luong_ms: MS_TOI_DA, so_tieng: SO_TOI_DA, ten: TEN_TOI_DA };
      const f = A.kiemTepTruocKhiGui;
      k('G1 AmThanh.jsx xuất kiemTepTruocKhiGui', typeof f === 'function');
      if (typeof f === 'function') {
        k('G2 đúng 100 KB + đúng 6000 ms → qua (chuỗi rỗng)', f(TRAN, MS_TOI_DA, gh) === '', String(f(TRAN, MS_TOI_DA, gh)));
        const quaByte = f(TRAN + 1, 1000, gh), quaGio = f(1000, MS_TOI_DA + 1, gh);
        k('G3 100 KB + 1 → báo, KHÔNG gửi; câu báo nhắc "KB" và ".mp3", KHÔNG nhắc "giây" (AM-THANH-SUA-1)', typeof quaByte === 'string' && /KB/.test(quaByte) && /\.mp3/.test(quaByte) && !/giây/.test(quaByte), quaByte);
        k('G4 6001 ms → báo, KHÔNG gửi; câu báo nhắc "5 giây"', typeof quaGio === 'string' && /5 giây/.test(quaGio), quaGio);
        k('G5 K5: tệp nhỏ 1 KB, 100 ms → qua', f(KB, 100, gh) === '');
        k('G6 không đọc được thời lượng (NaN / null) → báo, không gửi', !!f(KB, NaN, gh) && !!f(KB, null, gh));
      }
      const nguon = fs.readFileSync(tepAm, 'utf8');
      k('G7 màn có danh sách "Tiếng của quán" (tên · thời lượng · dung lượng), nút ▶ nghe thử, nút Xoá, nút "+ Tải tiếng lên"',
        /Tiếng của quán/.test(nguon) && /thoi_luong_ms/.test(nguon) && /kich_thuoc/.test(nguon) && /\+ Tải tiếng lên/.test(nguon) && /Xoá/.test(nguon) && /Nghe thử|▶/.test(nguon));
      k('G8 bảng "Việc nào kêu tiếng nào": chọn tiếng · âm lượng (range) · bật / tắt (checkbox) · thử; đọc việc từ GET /am-thanh (không chép danh sách việc)',
        /Việc nào kêu tiếng nào/.test(nguon) && /type="range"/.test(nguon) && /type="checkbox"/.test(nguon) && /'\/am-thanh'/.test(nguon) && !/'ck_ve'/.test(nguon));
      k('G9 màn lưu qua PUT /settings bằng khoá do máy chủ trả (khoa_bat / khoa_tieng / khoa_am_luong), không viết cứng tên khoá', /khoa_bat/.test(nguon) && /khoa_tieng/.test(nguon) && !/'don_app_chuong_/.test(nguon));
      k('G10 xoá tiếng đang gán: màn nêu tên các việc đã về Ding (đọc ve_ding)', /ve_ding/.test(nguon));
      const catTen = A.catTen;
      let khongNem = false;
      try { khongNem = typeof catTen === 'function' && encodeURIComponent(catTen('a' + '😀'.repeat(45), TEN_TOI_DA)).length > 0; } catch { khongNem = false; }
      k('G25 tên tệp cắt theo KÝ TỰ (cùng cách máy chủ đếm), không cắt giữa cặp emoji: 41 emoji → 40; encodeURIComponent không ném', khongNem === true && catTen('😀'.repeat(41), TEN_TOI_DA) === '😀'.repeat(TEN_TOI_DA) && catTen('abc', TEN_TOI_DA) === 'abc');
      const tron = A.tronNhap;
      const V = (bat, tieng, am) => ({ bat, tieng, am_luong: am });
      const goc1 = { don_app: V(true, 'ding', 70), ck_ve: V(false, 'ding', 70) };   // bản máy chủ lần tải TRƯỚC
      const moi = [{ ma: 'don_app', bat: true, tieng: 'bip', am_luong: 70 }, { ma: 'ck_ve', bat: false, tieng: 'ding', am_luong: 70 }];   // máy chủ lần tải SAU (người khác đổi don_app → bip)
      if (typeof tron === 'function') {
        const r1 = tron({ don_app: V(true, 'ding', 70), ck_ve: V(true, 'chuong', 40) }, moi, goc1);   // don_app chưa chạm; ck_ve ĐANG sửa
        k('G26a tronNhap: việc CHƯA chạm lấy giá trị máy chủ mới (không giữ bản chép cũ — Lưu sẽ ghi đè thay đổi của người khác)', JSON.stringify(r1.don_app) === JSON.stringify(V(true, 'bip', 70)), JSON.stringify(r1.don_app));
        k('G26b tronNhap: việc ĐANG sửa dở (khác bản chụp lần trước) được GIỮ nguyên', JSON.stringify(r1.ck_ve) === JSON.stringify(V(true, 'chuong', 40)), JSON.stringify(r1.ck_ve));
        const r2 = tron({}, moi, null);
        k('G26c tronNhap: lần nạp đầu (chưa có nháp, chưa có bản chụp) → lấy hết từ máy chủ', JSON.stringify(r2) === JSON.stringify({ don_app: V(true, 'bip', 70), ck_ve: V(false, 'ding', 70) }), JSON.stringify(r2));
        const nhap1 = (khac) => tron({ don_app: { ...V(true, 'ding', 70), ...khac }, ck_ve: V(false, 'ding', 70) }, moi, goc1).don_app;
        k('G26g tronNhap: CHỈ sửa dở âm lượng (kéo thanh trượt) → giữ', JSON.stringify(nhap1({ am_luong: 30 })) === JSON.stringify(V(true, 'ding', 30)), JSON.stringify(nhap1({ am_luong: 30 })));
        k('G26h tronNhap: CHỈ sửa dở bật / tắt → giữ', JSON.stringify(nhap1({ bat: false })) === JSON.stringify(V(false, 'ding', 70)), JSON.stringify(nhap1({ bat: false })));
        k('G26i tronNhap: CHỈ sửa dở tiếng → giữ', JSON.stringify(nhap1({ tieng: 'chuong' })) === JSON.stringify(V(true, 'chuong', 70)), JSON.stringify(nhap1({ tieng: 'chuong' })));
        const r3 = tron({ don_app: V(true, 'ding', 70) }, moi, goc1);
        k('G26d tronNhap: việc mới xuất hiện ở máy chủ mà nháp chưa có → lấy từ máy chủ', JSON.stringify(r3.ck_ve) === JSON.stringify(V(false, 'ding', 70)), JSON.stringify(r3));
      } else k('G26a–d tronNhap có xuất', false);
      k('G26e xoá tiếng: nháp trỏ tiếng vừa xoá được đưa về ding (xoá trong hàm xoa)', /const xoa = [\s\S]*?setNhap\([\s\S]*?'ding'/.test(nguon));
      k('G26f nút ▶ nghe thử tiếng tải lên dùng AM_LUONG_MAC_DINH, không viết cứng 70', !/nghe\(`tai:\$\{t\.id\}`, 70\)/.test(nguon) && /AM_LUONG_MAC_DINH/.test(nguon));
      k('G27 BAO-1b như thẻ chuông cũ: chữ đỏ <LoiO> dưới nút Lưu; lỗi tải có nút "Thử lại"', /<LoiO\b/.test(nguon) && /Thử lại/.test(nguon));
      k('G28 chữ trên màn không nói "dưới 6 giây" (mã nhận đến đúng 6 giây, lời lỗi nói 5 giây): ghi "tối đa"', !/dưới \{du\.gioi_han\.thoi_luong_ms/.test(nguon) && /tối đa \{du\.gioi_han\.thoi_luong_ms/.test(nguon));
    }
    k('G11 CaiDatChuong.jsx đã chuyển vào AmThanh.jsx (file cũ xoá — mỗi thứ một chỗ, không code chết)', !fs.existsSync(path.join(CLIENT, 'components', 'CaiDatChuong.jsx')));
    const st = docCl('pages/Settings.jsx');
    k('G12 Settings.jsx: thẻ gioHoatDong không còn CaiDatChuong; có nhánh amThanh → <AmThanh />', !/CaiDatChuong\b/.test(st) && /tab === 'amThanh'/.test(st) && /<AmThanh\s*\/>/.test(st));
    k('G13 Settings.jsx: màn Sao lưu nói rõ ảnh và tiếng báo nằm ở đâu (SAOLUU-NHE-1: Google Drive cất riêng; trước đó: không nằm trong sao lưu)', /Ảnh và tiếng báo của quán không nằm trong tệp này, Google Drive cất riêng \(xem ngay dưới\)/.test(st));
    const dc = docCl('pages/Orders/ThanhDonApp.jsx');
    k('G14 Orders/ThanhDonApp.jsx (DON-GOP-1: thay DonApp.jsx): nút thử chuông gọi keuViec(\'don_app\', { thu: true }) — không tự đọc /settings nữa', /keuViec\('don_app', \{ thu: true \}\)/.test(dc) && !/don_app_chuong_/.test(dc));
    const dn = docCl('components/DonAppNoi.jsx');
    k('G15 useDonApp kêu qua keuViec(\'don_app\') và GIỮ điều kiện mayOQuan() + chỉ đơn MỚI đã trả (da_tra / vao_vi)', /keuViec\('don_app'\)/.test(dn) && /!mayOQuan\(\)/.test(dn) && /da_tra/.test(dn) && /vao_vi/.test(dn));

    const qr = docCl('pages/BanHang/ManQr.jsx');
    const iHoi = qr.indexOf('const hoi = useCallback'), iHet = qr.indexOf('}, [phien.id', iHoi);
    const khoiHoi = iHoi >= 0 && iHet > iHoi ? qr.slice(iHoi, iHet) : '';
    const soLan = (qr.match(/keuViec\('ck_ve'\)/g) || []).length;
    const iDa = khoiHoi.indexOf('daXong.current = true'), iKeu = khoiHoi.indexOf("keuViec('ck_ve')"), iOnXong = khoiHoi.indexOf('onXong(');
    k('G16 ManQr (quét CẤU TRÚC, không chạy React): keuViec(\'ck_ve\') đúng MỘT chỗ, trong hoi(), sau daXong.current = true, trong nhánh viec === \'xong\', trước onXong',
      soLan === 1 && iDa >= 0 && iKeu > iDa && iOnXong > iKeu && /viec === 'xong'/.test(khoiHoi.slice(iDa, iOnXong + 8)), `${soLan} lần; vị trí ${iDa}/${iKeu}/${iOnXong}`);
    const khoiTay = qr.slice(qr.indexOf('const xacNhanTay'), qr.indexOf('return (', qr.indexOf('const xacNhanTay')));
    const khoiHuy = qr.slice(qr.indexOf('const huy ='), qr.indexOf('const xacNhanTay'));
    k('G17 ManQr: "Xác nhận tay" và "Huỷ" KHÔNG kêu tiếng "tiền đã về"', !/keuViec/.test(khoiTay) && !/keuViec/.test(khoiHuy) && khoiTay.length > 50 && khoiHuy.length > 20);

    const tcd = docCl('pages/CaiDat/theCaiDat.js'), mn = docCl('pages/QuanLy/menu.js');
    k('G18 theCaiDat.js: amThanh = manage_settings', /amThanh:\s*'manage_settings'/.test(tcd));
    const menu = await dungModul(path.join(CLIENT, 'pages', 'QuanLy', 'menu.js'), { giaChung: false });
    const tenNut = (l) => l.flatMap((g) => g.nut.map((n) => n.ten));
    const chuQ = () => true, khongQ = (q) => q !== 'manage_settings';
    k('G19 menu: người có manage_settings thấy nút "Âm thanh" trỏ /settings?the=amThanh', tenNut(menu.luoiQuanLy(chuQ)).includes('Âm thanh') && menu.luoiQuanLy(chuQ).flatMap((g) => g.nut).some((n) => n.ten === 'Âm thanh' && n.to === '/settings?the=amThanh'));
    k('G20 menu: người KHÔNG có manage_settings không thấy "Âm thanh"', !tenNut(menu.luoiQuanLy(khongQ)).includes('Âm thanh'));
    const tim = (q) => tenNut(menu.timMuc(q, chuQ));
    k('G21 tìm "am thanh" · "tieng bao" · "chuong" · "chuong don app" → ra "Âm thanh"', ['am thanh', 'tieng bao', 'chuong', 'chuong don app'].every((q) => tim(q).includes('Âm thanh')), JSON.stringify(['am thanh', 'tieng bao', 'chuong', 'chuong don app'].map(tim)));
    k('G22 "chuong don app" KHÔNG còn ra "Thông tin quán & giờ mở cửa" (tuKhoa chuyển chỗ)', !tim('chuong don app').includes('Thông tin quán & giờ mở cửa'), JSON.stringify(tim('chuong don app')));
    k('G23 K5: "gio mo cua" vẫn ra "Thông tin quán & giờ mở cửa"', tim('gio mo cua').includes('Thông tin quán & giờ mở cửa'));

    const api = docCl('utils/api.js');
    const iBy = api.indexOf('async layByte('), thanBy = iBy >= 0 ? api.slice(iBy, api.indexOf('\n  }\n', iBy)) : '';   // chỉ THÂN hàm layByte (không lẫn download bên cạnh)
    k('G24 api.js có layByte, thân hàm lấy byte QUA goiFetch và không có fetch trần (bánh cóc NGUONG_FETCH canh phần còn lại)', thanBy.length > 40 && /\bgoiFetch\(/.test(thanBy) && !/(^|[^\w.])fetch\(/.test(thanBy));
    k('G29 layByte có hạn giờ (AbortController) — mạng treo thì rơi về Ding, không treo mãi trong bộ nhớ', /AbortController/.test(thanBy) && /abort\(\)/.test(thanBy) && /clearTimeout/.test(thanBy));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[H] Máy chủ: sao lưu · dùng chung một chỗ');
  await chay('H', async () => {
    const bk = docSv('routes/backup.js');
    k('H1 A5: pos_am_thanh nằm trong BANG_KHONG_XUAT_EXCEL (kèm lý do cạnh dòng)', /BANG_KHONG_XUAT_EXCEL\s*=\s*\[[^\]]*'pos_am_thanh'[^\]]*\]/.test(bk) && /pos_am_thanh[^\n]*(AM-THANH-1|tiếng)/i.test(bk));
    const nguon = [docSv('database.js'), ...fs.readdirSync(path.join(MAY_CHU, 'nang_cap')).filter((f) => /^\d{3}_.*\.js$/.test(f)).map((f) => docSv('nang_cap/' + f))].join('\n');
    const taoBang = [...nguon.matchAll(/CREATE TABLE IF NOT EXISTS\s+(\w+)/g)].map((m) => m[1]);
    const tenBangCoDinh = [...bk.matchAll(/name:\s*'([a-z_0-9]+)'/g)].map((m) => m[1]);
    k('H2 A5: pos_am_thanh có trong bước nâng cấp và KHÔNG nằm trong BACKUP_TABLES (không vào Excel, không bị khôi phục đè)', taoBang.includes('pos_am_thanh') && !tenBangCoDinh.includes('pos_am_thanh'));
    const st = docSv('routes/settings.js');
    k('H3 settings.js kiểm khoá chuông qua utils/amThanh.js (hết mảng TIENG_CHUONG chép riêng)', /require\('\.\.\/utils\/amThanh'\)/.test(st) && !/const TIENG_CHUONG\s*=/.test(st));
    const idx = docSv('index.js');
    k('H4 index.js gắn /api/pos/am-thanh', /^app\.use\('\/api\/pos\/am-thanh',\s*require\('\.\/routes\/am-thanh'\)\)/m.test(idx));   // neo đầu dòng: dòng bị chú thích (//) không được tính
    const rt = docSv('routes/am-thanh.js');
    k('H5 route: POST / DELETE đều đi qua authenticate + checkPermission(\'manage_settings\'); GET công khai theo :id/:phienBan KHÔNG có authenticate',
      (rt.match(/checkPermission\('manage_settings'\)/g) || []).length >= 2 && /router\.get\('\/:id\/:phienBan',\s*async/.test(rt));
    k('H7 bài này được nối vào bộ kiểm npm test (chayBaiThat) — không nối thì cổng không chạy 100+ ca', /^chayBaiThat\('cong_cu\/thu_AMTHANH1\.js'\)/m.test(doc('kiem_tra_truoc_khi_giao.js')));
    k('H6 route dùng getNow (không CURRENT_TIMESTAMP / datetime(\'now\'))', /getNow/.test(rt) && !/CURRENT_TIMESTAMP|datetime\('now'\)/.test(rt + docSv('utils/amThanh.js')));
  });

  sv.close();
  ket();
}

function ket() {
  console.log(`\n  ${C.dam}${dat} đạt · ${hong} hỏng${C.het}\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => {
  noiLai();
  console.error(`\n${C.do}✖ Bài thử sập: ${e.message}${C.het}\n`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(2);
});
