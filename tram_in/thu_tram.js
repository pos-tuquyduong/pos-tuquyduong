#!/usr/bin/env node
/**
 * P17 — bài thử chương trình trạm in (tram_in/). Chạy: node tram_in/thu_tram.js
 *   [M] byte gửi máy in (ESC/POS bill, TSPL tem) + đọc trạng thái — hàm thuần
 *   [N] mạng: máy in giả (TCP) — hỏi trạng thái, gửi lệnh, máy tắt → mất kết nối
 *   [T] tĩnh: trạm CHỈ gọi ra ngoài, nhịp báo ≤ 15 giây, bộ cài kiểm mã băm node.exe, tệp tải về khớp danh sách công khai
 *   [E] trọn vòng: POS giả (phục vụ client/dist thật + cửa /may/*) + máy in giả + trình duyệt thật (Chromium của máy mây thay Edge)
 *       → khoá sai: báo khay "khoa_sai", không in · khoá đúng: bill 2 liên + tem in ra ĐÚNG MỘT lần, có chữ · máy hết giấy sau khi in →
 *       báo lỗi, KHÔNG tự in lại · tắt trạm → trình duyệt ẩn tắt theo · trạm bị giết thẳng → trình duyệt tự thoát.
 *       Không có Chromium → [E] ghi CHƯA KIỂM (không đếm là đạt).
 */
const fs = require('fs');
const http = require('http');
const net = require('net');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
const DIST = path.join(GOC, 'client', 'dist');
const CHROMIUM = '/opt/pw-browsers/chromium';
const M = require('./may_in');

let dat = 0;
let hong = 0;
const k = (ten, ok, chiTiet = '') => {
  if (ok) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${chiTiet ? `\n      ${String(chiTiet).slice(0, 400)}` : ''}`); }
};
const muc = (t) => console.log(`\n${t}`);
const ngu = (ms) => new Promise((r) => setTimeout(r, ms));
const anh = (rong, cao, den = []) => {
  const bits = Buffer.alloc((rong / 8) * cao);
  for (const [x, y] of den) bits[y * (rong / 8) + (x >> 3)] |= 0x80 >> (x & 7);
  return { rong, cao, bits };
};
const demDen = (b) => { let n = 0; for (const x of b) for (let i = 0; i < 8; i++) n += (x >> i) & 1; return n; };

/** Máy in giả: trả lời câu hỏi trạng thái theo `tt()`, gom byte in của từng kết nối. */
function mayGia(tt) {
  const lenh = [];
  const sv = net.createServer((s) => {
    const phan = [];
    s.on('data', (d) => {
      if (d[0] === 0x10 && d[1] === 0x04) return s.write(Buffer.from(tt().escpos));
      if (d[0] === 0x1b && d[1] === 0x21 && d[2] === 0x3f) return s.write(Buffer.from([tt().tspl]));
      phan.push(d);
      return undefined;
    });
    s.on('end', () => { if (phan.length) lenh.push(Buffer.concat(phan)); s.end(); });
    s.on('error', () => {});
  });
  return new Promise((r) => sv.listen(0, '127.0.0.1', () => r({ sv, cong: sv.address().port, lenh })));
}

async function main() {
  // ═══ M · byte + trạng thái ═══
  muc('[M] Byte gửi máy in + đọc trạng thái (hàm thuần)');
  const a1 = anh(576, 300, [[0, 0], [575, 299]]);
  const b1 = M.escposLien(a1);
  k('M1 bill: bắt đầu ESC @, ảnh GS v 0 rộng 72 byte (576 chấm), chia khối 256 + 44 hàng', b1.subarray(0, 2).equals(Buffer.from([0x1b, 0x40]))
    && b1.subarray(2, 10).equals(Buffer.from([0x1d, 0x76, 0x30, 0, 72, 0, 0, 1])) && b1.indexOf(Buffer.from([0x1d, 0x76, 0x30, 0, 72, 0, 44, 0])) === 10 + 72 * 256,
    b1.subarray(0, 12).toString('hex'));
  k('M2 bill: dữ liệu ảnh nguyên vẹn (chấm đen đầu + cuối) và kết thúc bằng cắt giấy GS V', b1[10] === 0x80 && b1[10 + 72 * 256 + 8 + 72 * 44 - 1] === 0x01
    && b1.subarray(-4).equals(Buffer.from([0x1d, 0x56, 0x42, 0x00])));
  const hai = M.escposLenh([anh(576, 10), anh(576, 10)]);
  const demCat = (b) => { let n = 0; let i = -1; while ((i = b.indexOf(Buffer.from([0x1d, 0x56, 0x42]), i + 1)) >= 0) n++; return n; };
  k('M3 bill 2 liên → cắt 2 lần (mỗi liên một nhát — A2)', demCat(hai) === 2, demCat(hai));
  k('M4 ESC/POS trạng thái: giấy hết (DLE EOT 4 bit 5-6) → het_giay; sắp hết (bit 2-3) vẫn san_sang', M.escposTrangThai([0, 0, 0x60]) === 'het_giay'
    && M.escposTrangThai([0, 0, 0x20]) === 'het_giay' && M.escposTrangThai([0, 0, 0x0c]) === 'san_sang');
  k('M5 ESC/POS: nắp mở → nap_mo; dao kẹt → ket_giay; lỗi không tự hồi → loi; im lặng → mat_ket_noi; bình thường → san_sang',
    M.escposTrangThai([0x04, 0, 0]) === 'nap_mo' && M.escposTrangThai([0, 0x08, 0]) === 'ket_giay' && M.escposTrangThai([0, 0x20, 0]) === 'loi'
    && M.escposTrangThai(null) === 'mat_ket_noi' && M.escposTrangThai(Buffer.alloc(2)) === 'mat_ket_noi' && M.escposTrangThai([0x12, 0x12, 0x12]) === 'san_sang');
  const t1 = M.tsplTem(anh(400, 240, [[0, 0]]));
  const dau = 'SIZE 50 mm,30 mm\r\nGAP 2 mm,0 mm\r\nDIRECTION 1\r\nCLS\r\nBITMAP 0,0,50,240,0,';
  k('M6 tem TSPL: SIZE 50×30 mm (mặc định), BITMAP 50 byte × 240 hàng, kết thúc PRINT 1,1', t1.subarray(0, dau.length).toString('ascii') === dau
    && t1.length === dau.length + 50 * 240 + '\r\nPRINT 1,1\r\n'.length && t1.subarray(-13).toString('ascii') === '\r\nPRINT 1,1\r\n');
  k('M7 tem TSPL: bit đảo (TSPL in chấm ở bit 0) — chấm đen đầu → 0x7F, ô trắng → 0xFF', t1[dau.length] === 0x7f && t1[dau.length + 1] === 0xff, t1.subarray(dau.length, dau.length + 2).toString('hex'));
  k('M8 TSPL trạng thái: 0x04 het_giay · 0x01 / 0x40 nap_mo · 0x02 ket_giay · 0x80 loi · 0x20 (đang in) san_sang · rỗng mat_ket_noi',
    M.tsplTrangThai([0x04]) === 'het_giay' && M.tsplTrangThai([0x01]) === 'nap_mo' && M.tsplTrangThai([0x40]) === 'nap_mo' && M.tsplTrangThai([0x02]) === 'ket_giay'
    && M.tsplTrangThai([0x80]) === 'loi' && M.tsplTrangThai([0x20]) === 'san_sang' && M.tsplTrangThai([0]) === 'san_sang' && M.tsplTrangThai(Buffer.alloc(0)) === 'mat_ket_noi');

  // ═══ N · mạng ═══
  muc('[N] Mạng: máy in giả');
  let ttMay = { escpos: [0, 0, 0], tspl: 0 };
  const may = await mayGia(() => ttMay);
  k('N1 hỏi máy bill sẵn sàng → san_sang', (await M.hoiTrangThai('bill', '127.0.0.1', may.cong)) === 'san_sang');
  ttMay = { escpos: [0, 0, 0x60], tspl: 0x04 };
  k('N2 máy bill hết giấy → het_giay; máy tem hết giấy → het_giay', (await M.hoiTrangThai('bill', '127.0.0.1', may.cong)) === 'het_giay'
    && (await M.hoiTrangThai('tem', '127.0.0.1', may.cong)) === 'het_giay');
  ttMay = { escpos: [0, 0, 0], tspl: 0 };
  const lenhN = [anh(576, 20, [[3, 3]])];
  k('N3 gửi lệnh: máy nhận đúng từng byte', (await M.gui('bill', '127.0.0.1', lenhN, may.cong)) === true, '');
  await ngu(100);
  k('N3b byte máy nhận = escposLenh', may.lenh.length === 1 && may.lenh[0].equals(M.escposLenh(lenhN)), may.lenh.length);
  const congChet = await new Promise((r) => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const c = s.address().port; s.close(() => r(c)); }); });
  k('N4 máy tắt / sai địa chỉ → mat_ket_noi; gửi lệnh trả false; chưa cài địa chỉ → mat_ket_noi', (await M.hoiTrangThai('bill', '127.0.0.1', congChet)) === 'mat_ket_noi'
    && (await M.gui('bill', '127.0.0.1', lenhN, congChet)) === false && (await M.hoiTrangThai('bill', '', may.cong)) === 'mat_ket_noi');
  may.sv.close();

  // ═══ T · tĩnh ═══
  muc('[T] Tĩnh: chỉ gọi ra ngoài, nhịp báo, bộ cài');
  const tep = ['tram_in.js', 've.js', 'may_in.js', 'tim_may.js'].map((t) => (fs.existsSync(path.join(__dirname, t)) ? fs.readFileSync(path.join(__dirname, t), 'utf8') : ''));
  k('T1 trạm (đủ 4 tệp mã) KHÔNG mở cổng nào (không createServer / listen / remote-debugging-port)', tep.every((s) => s && !/createServer|\.listen\(|remote-debugging-port/.test(s))
    && /--remote-debugging-pipe/.test(tep[1]));
  const nhip = /const NHIP_TOI_DA_GIAY = (\d+);/.exec(tep[0]);
  k('T2 nhịp báo trạng thái tối đa 15 giây (A3) và mọi nhịp đều bị kẹp bởi hằng này', nhip && Number(nhip[1]) <= 15
    && /Math\.min\(NHIP_TOI_DA_GIAY,/.test(tep[0]), nhip?.[1]);
  const cmd = fs.readFileSync(path.join(__dirname, 'cai_tram_in.cmd'), 'utf8');
  k('T3 bộ cài: tải node.exe từ nodejs.org + so SHA-256 với SHASUMS256.txt, sai thì xoá và dừng', /https:\/\/nodejs\.org\/dist\//.test(cmd)
    && /SHASUMS256\.txt/.test(cmd) && /Get-FileHash[^\n]*SHA256/.test(cmd) && /-ne \$that\) \{ Remove-Item/.test(cmd));
  const inJs = fs.readFileSync(path.join(GOC, 'server', 'routes', 'in.js'), 'utf8');
  const congKhai = JSON.parse((/const TEP_TRAM = (\[[^\]]*\])/.exec(inJs)?.[1] || '[]').replace(/'/g, '"'));
  const taiVe = JSON.parse(`[${/foreach \(\$t in ([^)]*)\)/.exec(cmd)?.[1] || ''}]`.replace(/'/g, '"'));
  k('T4 tệp bộ cài tải về = đúng danh sách công khai của server/routes/in.js', congKhai.length === 5 && JSON.stringify(congKhai) === JSON.stringify(taiVe),
    JSON.stringify([congKhai, taiVe]));
  k('T5 bộ cài: khoá lưu mã hoá DPAPI (ConvertFrom-SecureString), hỏi MỘT lần; khay đưa khoá qua stdin', /Read-Host[^\n]*-AsSecureString/.test(cmd)
    && /ConvertFrom-SecureString/.test(cmd) && /StandardInput\.WriteLine\(\$khoa\)/.test(fs.readFileSync(path.join(__dirname, 'khay.ps1'), 'utf8'))
    && /process\.stdin/.test(tep[0]) && !/process\.env/.test(tep[0]));
  const khay = fs.readFileSync(path.join(__dirname, 'khay.ps1'));
  k('T6 khay.ps1 chỉ chữ ASCII (PowerShell 5.1 đọc tệp không BOM theo ANSI)', khay.every((b) => b < 128));

  // ═══ E · trọn vòng ═══
  muc('[E] Trọn vòng: POS giả + máy in giả + trình duyệt thật');
  if (!fs.existsSync(CHROMIUM) || !fs.existsSync(path.join(DIST, 'index.html'))) {
    console.log(`  … CHƯA KIỂM [E]: không có ${fs.existsSync(CHROMIUM) ? 'client/dist' : CHROMIUM}`);
    return;
  }
  const HD = await import(pathToFileURL(path.join(GOC, 'client', 'src', 'utils', 'hoaDon.js')).href);
  const P = await import(pathToFileURL(path.join(GOC, 'client', 'src', 'utils', 'inPhieu.js')).href);
  const duLieu = { order: { ...P.DON_MAU, id: 7, status: 'completed' }, hoa_don: HD.HOA_DON_MAU_LE, settings: {}, nhom: P.NHOM_MAU };
  ttMay = { escpos: [0, 0, 0], tspl: 0 };
  const mayE = await mayGia(() => ttMay);
  const hang = [
    { id: 1, loai: 'bill', may: 'bill', to_so: 0, so_lien: 2, lan: 1, in_lai: false, du_lieu: duLieu },
    { id: 2, loai: 'tem', may: 'tem', to_so: 0, so_lien: 1, lan: 1, in_lai: false, du_lieu: duLieu },
  ];
  const nhan = [];
  const xong = [];
  const hongXong = new Set();   // id lệnh mà lần báo xong ĐẦU bị POS trả 503 (mạng chập)
  const KHOA = 'tram_dung_thu';
  const loai = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.png': 'image/png' };
  const pos = http.createServer((req, res) => {
    let than = '';
    req.on('data', (d) => { than += d; });
    req.on('end', () => {
      if (req.url.startsWith('/api/pos/in/may/')) {
        if (req.headers.authorization !== `Tram ${KHOA}`) { res.writeHead(401, { 'Content-Type': 'application/json' }); return res.end('{"code":"KHOA_TRAM_SAI"}'); }
        const b = JSON.parse(than || '{}');
        if (req.url === '/api/pos/in/may/nhan') {
          nhan.push({ luc: Date.now(), may: b.may });
          const l = hang.shift() || null;
          res.writeHead(200, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ success: true, cau_hinh: { che_do: 2, ip: { bill: '127.0.0.1', tem: '127.0.0.1' }, nhip_giay: 1 }, lenh: l }));
        }
        const idXong = Number(req.url.split('/').pop());
        if (hongXong.delete(idXong)) { res.writeHead(503); return res.end('{}'); }
        xong.push({ id: idXong, ...b });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end('{"success":true}');
      }
      if (req.url.startsWith('/api/')) { res.writeHead(404); return res.end('{}'); }
      const p = path.join(DIST, path.normalize(decodeURIComponent(req.url.split('?')[0])).replace(/^([/\\])+/, ''));
      const tepDung = p.startsWith(DIST) && fs.existsSync(p) && fs.statSync(p).isFile() ? p : path.join(DIST, 'index.html');
      res.writeHead(200, { 'Content-Type': loai[path.extname(tepDung)] || 'application/octet-stream' });
      return res.end(fs.readFileSync(tepDung));
    });
  });
  await new Promise((r) => pos.listen(0, '127.0.0.1', r));
  const goc = `http://127.0.0.1:${pos.address().port}`;
  const thuMuc = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_tram_'));
  const chayTram = (khoa) => {
    const p = spawn(process.execPath, [path.join(__dirname, 'tram_in.js'), goc, thuMuc, `--cong-may=${mayE.cong}`, `--edge=${CHROMIUM}`, '--khong-hop-cat'],
      { stdio: ['pipe', 'ignore', 'pipe'] });
    let loi = '';
    p.stderr.on('data', (d) => { loi += d; });
    p.stdin.end(`${khoa}\n`);
    return { p, loi: () => loi };
  };
  // tiến trình trình duyệt của trạm thử (Linux: /proc) — nhận ra bằng hồ sơ nằm trong thư mục dữ liệu của trạm
  const conSot = () => fs.readdirSync('/proc').filter((d) => /^\d+$/.test(d)).filter((d) => {
    try { return fs.readFileSync(`/proc/${d}/cmdline`, 'utf8').includes(`--user-data-dir=${path.join(thuMuc, 'edge')}`); } catch { return false; }
  }).map(Number);
  const docTT = () => { try { return JSON.parse(fs.readFileSync(path.join(thuMuc, 'trang_thai.json'), 'utf8')); } catch { return {}; } };
  const doi = async (dk, ms) => { const bd = Date.now(); while (!dk() && Date.now() - bd < ms) await ngu(100); return dk(); };

  try {
    // khoá sai
    const sai = chayTram('khoa_sai_roi');
    const daBaoSai = await doi(() => docTT().tram === 'khoa_sai', 15000);
    sai.p.kill();
    k('E1 khoá sai → POS trả 401 → khay hiện "khoa_sai"; không nhận lệnh, máy in không nhận byte nào', daBaoSai && nhan.length === 0 && mayE.lenh.length === 0,
      JSON.stringify(docTT()) + sai.loi());

    // khoá đúng: bill 2 liên + tem
    const dung = chayTram(KHOA);
    await doi(() => xong.length >= 2, 60000);
    k('E2 hai lệnh báo xong ok (bill, tem)', xong.length === 2 && xong.every((x) => x.ok === true) && xong.map((x) => x.id).join() === '1,2',
      JSON.stringify(xong) + dung.loi() + JSON.stringify(docTT()));
    await ngu(300);
    const bill = mayE.lenh.find((b) => b[0] === 0x1b && b[1] === 0x40);
    const tem = mayE.lenh.find((b) => b.subarray(0, 4).toString('ascii') === 'SIZE');
    k('E3 máy bill nhận ĐÚNG MỘT lệnh: 2 liên → 2 nhát cắt, ảnh rộng 576 chấm', mayE.lenh.filter((b) => b[0] === 0x1b && b[1] === 0x40).length === 1
      && bill && demCat(bill) === 2 && bill.indexOf(Buffer.from([0x1d, 0x76, 0x30, 0, 72, 0])) === 2, bill ? `cắt ${demCat(bill)}` : 'không có bill');
    const denBill = bill ? demDen(bill) : 0;
    k('E4 bill có chữ thật (vẽ từ trang /tram-in/ve, không phải tờ trắng)', denBill > 5000, `chấm đen ≈ ${denBill}`);
    const n = tem ? dau.length : 0;
    const temSoTo = mayE.lenh.filter((b) => b.subarray(0, 4).toString('ascii') === 'SIZE').length;
    const soLy = P.dungTem(duLieu.order, P.NHOM_MAU, P.docBoIn({}), false).length;
    const soToTem = tem ? tem.toString('latin1').split('PRINT 1,1').length - 1 : 0;
    k('E5 máy tem nhận ĐÚNG MỘT lệnh, mỗi ly một tem 50 byte × 240 hàng (khổ mặc định 50 × 30), tem có chữ', temSoTo === 1 && soToTem === soLy && soLy > 0
      && tem.subarray(0, n).toString('ascii') === dau && tem.subarray(n, n + 50 * 240).some((b) => b !== 0xff), `${temSoTo} lệnh, ${soToTem} tem / ${soLy} ly`);
    const nhipThat = nhan.slice(1).map((x, i) => x.luc - nhan[i].luc);
    k('E6 hỏi POS đều theo nhịp (máy chủ đặt 1 giây ≤ 15) — có ≥ 2 lượt hỏi, khoảng cách ≤ 15 giây', nhan.length >= 2 && nhipThat.every((d) => d <= 15000), JSON.stringify(nhipThat));

    // hết giấy sau khi in: báo lỗi, KHÔNG in lại
    const truoc = mayE.lenh.length;
    hang.push({ id: 3, loai: 'bill', may: 'bill', to_so: 0, so_lien: 1, lan: 1, in_lai: false, du_lieu: duLieu });
    const henHet = setInterval(() => { if (mayE.lenh.length > truoc) { ttMay = { escpos: [0, 0, 0x60], tspl: 0 }; clearInterval(henHet); } }, 20);
    await doi(() => xong.length >= 3, 30000);
    clearInterval(henHet);
    await ngu(3000);
    k('E7 máy hết giấy giữa chừng → báo lệnh LỖI "het_giay" (không báo ok)', xong[2]?.id === 3 && xong[2]?.ok === false && xong[2]?.ma_loi === 'het_giay', JSON.stringify(xong[2]));
    k('E8 lỗi rồi KHÔNG tự in lại: máy nhận đúng 1 lệnh mới; lượt hỏi sau báo may.bill = het_giay (thanh đỏ ở quầy)', mayE.lenh.length === truoc + 1
      && nhan[nhan.length - 1]?.may?.bill === 'het_giay', `${mayE.lenh.length - truoc} lệnh · ${JSON.stringify(nhan[nhan.length - 1])}`);

    // số bản bill (Cài đặt in: bill.ban) — cùng số tờ với đường trình duyệt (bản × liên)
    ttMay = { escpos: [0, 0, 0], tspl: 0 };
    const truoc11 = mayE.lenh.length;
    const duLieu2Ban = { ...duLieu, settings: { invoice_print_set: JSON.stringify({ bill: { ban: 2 } }) } };
    hang.push({ id: 5, loai: 'bill', may: 'bill', to_so: 0, so_lien: 2, lan: 1, in_lai: false, du_lieu: duLieu2Ban });
    await doi(() => xong.some((x) => x.id === 5), 30000);
    const bill2 = mayE.lenh.slice(truoc11).find((b) => b[0] === 0x1b && b[1] === 0x40);
    k('E11 Cài đặt bill 2 bản × 2 liên → máy bill nhận MỘT lệnh, 4 nhát cắt (như in qua trình duyệt)', xong.find((x) => x.id === 5)?.ok === true && bill2 && demCat(bill2) === 4,
      bill2 ? `cắt ${demCat(bill2)}` : JSON.stringify(xong));

    // báo xong gặp mạng chập (POS 503) → gọi lại; KHÔNG in lại
    const truoc12 = mayE.lenh.length;
    hongXong.add(6);
    hang.push({ id: 6, loai: 'bill', may: 'bill', to_so: 0, so_lien: 1, lan: 1, in_lai: false, du_lieu: duLieu });
    await doi(() => xong.some((x) => x.id === 6), 30000);
    k('E12 báo xong lần đầu lỗi mạng (503) → trạm gọi lại tới khi POS nhận (ok = true); máy in nhận đúng MỘT lệnh', xong.find((x) => x.id === 6)?.ok === true
      && !hongXong.has(6) && mayE.lenh.length === truoc12 + 1, `${JSON.stringify(xong.filter((x) => x.id === 6))} · ${mayE.lenh.length - truoc12} lệnh`);

    // khổ tem cài khác mặc định (Cài đặt hoá đơn: 60 × 40, khe 3) đi trong du_lieu.settings của lệnh → trình duyệt vẽ 480 × 320 chấm, TSPL ra khổ đó
    const truoc13 = mayE.lenh.length;
    const duLieu60 = { ...duLieu, settings: { invoice_print_set: JSON.stringify({ tem: { rong: 60, cao: 40, khe: 3 } }) } };
    hang.push({ id: 7, loai: 'tem', may: 'tem', to_so: 0, so_lien: 1, lan: 1, in_lai: false, du_lieu: duLieu60 });
    await doi(() => xong.some((x) => x.id === 7), 30000);
    await ngu(300);
    const tem60 = mayE.lenh.slice(truoc13).find((b) => b.subarray(0, 4).toString('ascii') === 'SIZE');
    const dau60 = 'SIZE 60 mm,40 mm\r\nGAP 3 mm,0 mm\r\nDIRECTION 1\r\nCLS\r\nBITMAP 0,0,60,320,0,';
    k('E13 khổ cài 60 × 40 khe 3 → mỗi ly một tem SIZE 60 mm,40 mm · GAP 3 mm · ảnh 60 byte × 320 hàng (480 × 320 chấm), tem có chữ',
      xong.find((x) => x.id === 7)?.ok === true && !!tem60 && tem60.subarray(0, dau60.length).toString('ascii') === dau60
      && tem60.length === soLy * (dau60.length + 60 * 320 + 13) && tem60.subarray(dau60.length, dau60.length + 60 * 320).some((b) => b !== 0xff),
      tem60 ? `${tem60.length} byte, ${tem60.subarray(0, 60).toString('ascii').replace(/\r\n/g, ' | ')}` : JSON.stringify(xong.find((x) => x.id === 7)));

    // tắt trạm (khay bấm tắt / khởi động lại) → trình duyệt ẩn tắt theo
    const coTruoc = conSot().length;
    dung.p.kill('SIGTERM');
    const sach = await doi(() => conSot().length === 0, 10000);
    k('E9 tắt trạm → trình duyệt ẩn tắt theo, không sót tiến trình', coTruoc > 0 && sach, `trước ${coTruoc} · còn ${conSot().join(',')}`);


    // trạm bị giết thẳng (Windows TerminateProcess / tắt ngang) → không kịp tắt trình duyệt; trình duyệt phải tự thoát khi ống điều khiển đóng
    ttMay = { escpos: [0, 0, 0], tspl: 0 };
    const lan2 = chayTram(KHOA);
    hang.push({ id: 4, loai: 'bill', may: 'bill', to_so: 0, so_lien: 1, lan: 1, in_lai: false, du_lieu: duLieu });
    await doi(() => xong.some((x) => x.id === 4), 30000);
    const moTruoc = conSot().length;
    lan2.p.kill('SIGKILL');
    const tuThoat = await doi(() => conSot().length === 0, 10000);
    k('E10 trạm bị giết thẳng → trình duyệt ẩn tự thoát (không sót tiến trình giữ hồ sơ, lần bật sau vẽ được)', xong.find((x) => x.id === 4)?.ok === true && moTruoc > 0 && tuThoat,
      `${JSON.stringify(xong.find((x) => x.id === 4))} · trước ${moTruoc} · còn ${conSot().join(',')}`);
  } finally {
    for (const pid of conSot()) { try { process.kill(pid, 'SIGKILL'); } catch { /* đã tắt */ } }
    pos.close();
    mayE.sv.close();
    try { fs.rmSync(thuMuc, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  }
}

main().catch((e) => k('bài sập', false, e.stack)).finally(() => {
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
});
