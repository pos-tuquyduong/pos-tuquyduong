/**
 * P17 — chương trình trạm in (chạy ẩn trên máy Windows ở quầy, khay.ps1 khởi động).
 *   node tram_in.js <địa chỉ POS> <thư mục dữ liệu>     — khoá trạm đọc từ dòng đầu của stdin (khay.ps1 giải DPAPI rồi đưa vào).
 *   Cờ CHỈ cho bài thử (tram_in/thu_tram.js): --cong-may=<cổng> --edge=<đường dẫn trình duyệt> --khong-hop-cat
 * Vòng lặp: hỏi trạng thái từng máy in → POST /api/pos/in/may/nhan (báo trạng thái + nhận MỘT lệnh) → vẽ (ve.js) → in (may_in.js)
 * → POST /may/xong/:id. CHỈ gọi ra ngoài, không mở cổng nào. In lỗi → báo lỗi, KHÔNG tự in lại (luật 5 bản mẫu).
 * Trạng thái cho khay: <thư mục dữ liệu>/trang_thai.json.
 */
const fs = require('fs');
const path = require('path');
const M = require('./may_in');
const V = require('./ve');

const NHIP_TOI_DA_GIAY = 15;          // A3: báo trạng thái ít nhất 15 giây một lần
const NHIP_MAC_DINH_GIAY = 5;
const CHO_POS_MS = 15000;
const CHO_SAU_IN_MS = 1500;           // in xong chờ chút rồi hỏi lại máy (hết giấy giữa chừng)

const [pos, thuMuc] = [String(process.argv[2] || '').replace(/\/+$/, ''), process.argv[3]];
const co = (ten) => process.argv.slice(4).find((a) => a.startsWith(`--${ten}=`))?.slice(ten.length + 3);
const CONG_MAY = Number(co('cong-may')) || M.CONG;
const TUY_EDGE = { exe: co('edge') || null, khongHopCat: process.argv.includes('--khong-hop-cat') };
if (!/^https?:\/\/[^\s/]+$/.test(pos) || !thuMuc) {
  console.error('Cách chạy: node tram_in.js <https://địa-chỉ-POS> <thư mục dữ liệu>  (khoá trạm qua stdin)');
  process.exit(2);
}
fs.mkdirSync(thuMuc, { recursive: true });

let khoa = '';
let cauHinh = { che_do: 2, ip: {}, nhip_giay: NHIP_MAC_DINH_GIAY };
let trinhDuyet = null;
const trangThai = { luc: null, tram: 'khoi_dong', may: {}, loi_cuoi: null };

const ghiTrangThai = (them) => {
  Object.assign(trangThai, them, { luc: new Date().toISOString() });
  try { fs.writeFileSync(path.join(thuMuc, 'trang_thai.json'), JSON.stringify(trangThai)); } catch { /* khay chỉ để xem */ }
};
const nhipMs = () => Math.min(NHIP_TOI_DA_GIAY, Math.max(1, Number(cauHinh.nhip_giay) || NHIP_MAC_DINH_GIAY)) * 1000;
const ngu = (ms) => new Promise((r) => setTimeout(r, ms));

async function goiPos(duong, than) {
  const ac = new AbortController();
  const h = setTimeout(() => ac.abort(), CHO_POS_MS);
  try {
    const r = await fetch(`${pos}/api/pos/in${duong}`, {
      method: 'POST', signal: ac.signal,
      headers: { Authorization: `Tram ${khoa}`, 'Content-Type': 'application/json' }, body: JSON.stringify(than),
    });
    const j = await r.json().catch(() => ({}));
    return { ma: r.status, j };
  } catch {
    return { ma: 0, j: {} };
  } finally { clearTimeout(h); }
}

const cacMay = () => (Number(cauHinh.che_do) === 3 ? ['bill', 'tem', 'pc'] : ['bill', 'tem']);
async function hoiMay() {
  const may = {};
  await Promise.all(cacMay().map(async (k) => { may[k] = await M.hoiTrangThai(k, cauHinh.ip?.[k], CONG_MAY); }));
  return may;
}

async function inLenh(lenh) {
  const ip = cauHinh.ip?.[lenh.may];
  try {
    if (!trinhDuyet || !trinhDuyet.song()) trinhDuyet = await V.moTrinhDuyet(pos, thuMuc, TUY_EDGE);
    const dsAnh = await trinhDuyet.ve(lenh);
    if (dsAnh.length && !(await M.gui(lenh.may, ip, dsAnh, CONG_MAY))) return { ok: false, ma_loi: 'mat_ket_noi' };
    await ngu(CHO_SAU_IN_MS);
    const sau = await M.hoiTrangThai(lenh.may, ip, CONG_MAY);
    return sau === 'san_sang' ? { ok: true } : { ok: false, ma_loi: sau };
  } catch (e) {
    ghiTrangThai({ loi_cuoi: String(e.message).slice(0, 200) });
    if (trinhDuyet) { trinhDuyet.dong(); trinhDuyet = null; }
    return { ok: false, ma_loi: 'VE_LOI' };
  }
}

/** Một vòng. true = vừa in một lệnh (hỏi tiếp ngay, không chờ nhịp). */
async function motVong() {
  const may = await hoiMay();
  const r = await goiPos('/may/nhan', { may });
  if (r.ma === 401) { ghiTrangThai({ tram: 'khoa_sai', may }); return false; }
  if (r.ma !== 200) { ghiTrangThai({ tram: 'mat_mang', may }); return false; }
  if (r.j.cau_hinh) cauHinh = r.j.cau_hinh;
  ghiTrangThai({ tram: 'chay', may });
  const lenh = r.j.lenh;
  if (!lenh) return false;
  const kq = await inLenh(lenh);
  await goiPos(`/may/xong/${lenh.id}`, kq);   // báo hỏng mạng: lệnh "đang in" quá giờ → máy chủ tự chuyển LỖI, không in lại
  return true;
}

async function chay() {
  for (;;) {
    let vuaIn = false;
    try { vuaIn = await motVong(); } catch (e) { ghiTrangThai({ loi_cuoi: String(e.message).slice(0, 200) }); }
    if (!vuaIn) await ngu(nhipMs());
  }
}

// Trạm tắt (khay bấm tắt / khởi động lại, Ctrl+C, lỗi lạ) → tắt luôn trình duyệt ẩn, không để sót tiến trình. Bị giết thẳng thì không
// kịp chạy: khay tắt cả cây tiến trình (taskkill /T); trình duyệt cũng tự thoát khi ống điều khiển đóng (bài thử: giết thẳng → không sót).
process.on('exit', () => { if (trinhDuyet) trinhDuyet.dong(); });
for (const tin of ['SIGINT', 'SIGTERM', 'SIGHUP', 'SIGBREAK']) process.on(tin, () => process.exit(0));
process.on('uncaughtException', (e) => { ghiTrangThai({ loi_cuoi: String(e?.message).slice(0, 200) }); process.exit(1); });

let vao = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (d) => { vao += d; });
process.stdin.on('end', () => {
  khoa = vao.split(/\r?\n/)[0].trim();
  if (!/^\S{1,200}$/.test(khoa)) { ghiTrangThai({ tram: 'chua_co_khoa' }); process.exit(3); }
  chay();
});
