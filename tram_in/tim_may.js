/**
 * TRAM-MAC-1 — tìm lại máy in theo MAC khi modem cấp IP khác (DHCP). CHỈ gọi ra ngoài (thử nối cổng máy in), không mở cổng nào.
 *   Dải dò = mạng nội bộ của CHÍNH máy trạm (theo mặt nạ thật, trần TRAN_DIA_CHI; mạng chứa IP cũ của máy in xếp trước, rồi mạng nhỏ trước — card ảo
 *   WSL / Hyper-V / VPN thường là mạng lớn); MAC đọc từ bảng ARP (`arp -a`) — máy vừa được thử nối là có trong bảng. Mỗi lượt dò MỘT lần cho mọi máy đang mất.
 *   Hàm thuần để tram_in.js gọi và cong_cu/thu_TRAMMAC1.js thử thẳng; docArp nhận tệp thay `arp -a` khi thử.
 */
const fs = require('fs');
const net = require('net');
const { execFile } = require('child_process');

const MAT_LIEN_TIEP = 2;        // máy mất kết nối chừng này lượt liên tiếp ở IP đang lưu → dò (mới bật trạm / đổi mạng: lượt mất đầu tiên)
const DO_LAI_MS = 60000;        // mỗi máy dò lại không dày hơn — không làm nghẽn mạng quán
const TRAN_DIA_CHI = 1024;      // tối đa số địa chỉ một lần dò (mạng lớn hơn: khối 1 024 ô, căn theo bội 1 024, chứa địa chỉ của trạm) — lũy thừa của 2
const DO_SONG_SONG = 64;        // số lần thử nối cùng lúc
const CHO_DO_MS = 700;          // chờ một địa chỉ; CHƯA đo trên máy in thật (máy in dây mạng trong mạng quán thường trả lời dưới 100 ms)

const NOI_BO = /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/;   // cùng ba dải với server/utils/hangDoiIn.js ipNoiBo
const soIp = (ip) => ip.split('.').reduce((a, x) => a * 256 + Number(x), 0);
const chuIp = (n) => [24, 16, 8, 0].map((d) => Math.floor(n / 2 ** d) % 256).join('.');

/** MAC → một dạng `AA:BB:CC:DD:EE:FF`; sai → null. */
function chuanMac(s) {
  const m = /^([0-9a-f]{2})[-:]([0-9a-f]{2})[-:]([0-9a-f]{2})[-:]([0-9a-f]{2})[-:]([0-9a-f]{2})[-:]([0-9a-f]{2})$/i.exec(String(s || ''));
  return m ? m.slice(1).join(':').toUpperCase() : null;
}

/** Văn bản `arp -a` (Windows `ip  6c-c1-…  dynamic`, Linux `? (ip) at 6c:c1:…`) → Map ip → MAC. Dòng rác, MAC 00…, quảng bá / multicast → bỏ. */
function phanTichArp(txt) {
  const bang = new Map();
  for (const d of String(txt || '').split(/\r?\n/)) {
    const m = /(\d{1,3}(?:\.\d{1,3}){3})\)?\s+(?:at\s+)?(\S+)/.exec(d);
    const mac = m && net.isIPv4(m[1]) && chuanMac(m[2]);
    if (mac && mac !== '00:00:00:00:00:00' && !(parseInt(mac, 16) & 1)) bang.set(m[1], mac);
  }
  return bang;
}

/** Giao diện mạng của máy (os.networkInterfaces()) → các cidr IPv4 NỘI BỘ đang dùng (bỏ loopback, công khai, 169.254, /31, /32), xếp thứ tự. */
const mangNoiBo = (gd) => Object.values(gd || {}).flat()
  .filter((g) => g && !g.internal && (g.family === 'IPv4' || g.family === 4) && NOI_BO.test(g.address || '') && Number(String(g.cidr).split('/')[1]) <= 30)
  .map((g) => g.cidr).sort();

/**
 * Các địa chỉ cần thử: mỗi mạng theo mặt nạ thật, bỏ địa chỉ mạng / quảng bá / chính máy; mạng lớn → khối TRAN_DIA_CHI ô chứa máy; tổng ≤ trần.
 * Thứ tự mạng: chứa một IP trong `uuTien` (IP cũ của máy in) trước, rồi mặt nạ dài (mạng nhỏ) trước.
 */
function daiDo(dsCidr, uuTien = []) {
  const ra = new Set();
  const hop = dsCidr.map((c) => String(c).split('/')).filter(([ip, p]) => net.isIPv4(ip) && Number(p) >= 8 && Number(p) <= 30);
  const chua = ([ip, p]) => (uuTien.some((u) => net.isIPv4(String(u)) && Math.floor(soIp(u) / 2 ** (32 - p)) === Math.floor(soIp(ip) / 2 ** (32 - p))) ? 1 : 0);
  hop.sort((a, b) => chua(b) - chua(a) || Number(b[1]) - Number(a[1]));
  for (const [ip, p] of hop) {
    const may = soIp(ip);
    const co = 2 ** (32 - Number(p));
    const dau = Math.floor(may / co) * co;
    const o = Math.min(co, TRAN_DIA_CHI);
    for (let a = Math.floor(may / o) * o, het = a + o; a < het; a++) if (a !== dau && a !== dau + co - 1 && a !== may) ra.add(chuIp(a));
  }
  return [...ra].slice(0, TRAN_DIA_CHI);
}

/** Thử nối cổng máy in (nối được hay bị từ chối đều làm máy kia vào bảng ARP); xong hoặc quá CHO_DO_MS thì thôi. */
const thuNoi = (ip, cong) => new Promise((xong) => {
  const s = net.createConnection({ host: ip, port: cong });
  const ket = () => { clearTimeout(h); s.destroy(); xong(); };
  const h = setTimeout(ket, CHO_DO_MS);
  s.on('connect', ket);
  s.on('error', ket);
});
/** Thử cả danh sách, tối đa DO_SONG_SONG cùng lúc. `thu` tiêm được khi thử. */
async function goNhieu(ds, cong, thu = thuNoi) {
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(DO_SONG_SONG, ds.length) }, async () => { while (i < ds.length) await thu(ds[i++], cong); }));
}

/** Bảng ARP của máy: `arp -a` (Windows); `tep` = đọc tệp thay (CHỈ bài thử). Lỗi → bảng rỗng. */
function docArp(tep) {
  if (tep) return Promise.resolve(phanTichArp(fs.existsSync(tep) ? fs.readFileSync(tep, 'utf8') : ''));
  return new Promise((xong) => execFile('arp', ['-a'], { timeout: 5000, windowsHide: true }, (e, ra) => xong(phanTichArp(e ? '' : ra))));
}

/**
 * MỘT lần dò dải `mang` + đọc ARP cho mọi MAC đang tìm → Map MAC → IP trong dải. `uuTien[i]` = IP cũ của máy `dsMac[i]`: bỏ IP cũ của CHÍNH máy đó
 * (mục ARP cũ còn sót trên Windows); IP cũ của máy khác vẫn nhận (dây chuyền: bill .4 → .11 khi tem .11 → .12).
 */
async function timTheoMac(dsMac, { mang, cong, docArp: doc, uuTien = [] }) {
  const ds = daiDo(mang, uuTien);
  await goNhieu(ds, cong);
  const trong = new Set(ds);
  const ra = new Map();
  for (const [ip, m] of await doc()) if (dsMac.includes(m) && trong.has(ip) && uuTien[dsMac.indexOf(m)] !== ip && !ra.has(m)) ra.set(m, ip);
  return ra;
}

/** Luật dò một máy: đã học MAC · mất ≥ MAT_LIEN_TIEP lượt liên tiếp · cách lần dò trước ≥ DO_LAI_MS. */
const nenDo = ({ coMac, mat, doLuc, bayGio }) => !!coMac && mat >= MAT_LIEN_TIEP && bayGio - doLuc >= DO_LAI_MS;

module.exports = { MAT_LIEN_TIEP, DO_LAI_MS, TRAN_DIA_CHI, DO_SONG_SONG, chuanMac, phanTichArp, mangNoiBo, daiDo, goNhieu, docArp, timTheoMac, nenDo };
