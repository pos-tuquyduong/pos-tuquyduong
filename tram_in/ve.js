/**
 * P17 — vẽ tờ in bằng Edge có sẵn trên Windows, chạy ẩn, điều khiển qua ống (`--remote-debugging-pipe`: không mở cổng nào).
 * Mở trang POS `/tram-in/ve` (client/src/pages/TramIn/VeTrang.jsx) → bơm lệnh → chụp từng tờ → trang đổi ra ảnh 1-bit.
 * Cùng mẫu với đường in qua trình duyệt — trạm không tự vẽ bill / tem.
 */
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const CHO_MS = 30000;
const RONG_KHUNG = 420;
const CHO_TRANG_MS = 20000;

const EDGE_MAC_DINH = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];
const timEdge = (chiDinh) => chiDinh || EDGE_MAC_DINH.find((p) => fs.existsSync(p)) || null;

/** Mở trình duyệt ẩn. `thuMuc` = hồ sơ riêng của trạm. `tuy` = { exe, khongHopCat } (chỉ bài thử truyền). Trả { ve(lenh), dong(), song() }. */
async function moTrinhDuyet(pos, thuMuc, tuy = {}) {
  const exe = timEdge(tuy.exe);
  if (!exe) throw new Error('KHONG_THAY_EDGE');
  // Mỗi lần mở một hồ sơ riêng: trình duyệt cũ sót lại (trạm tắt ngang) đang giữ hồ sơ cũ — mở chung hồ sơ thì trình duyệt mới chuyển việc
  // sang cái cũ rồi thoát, ống điều khiển đóng, trạm vẽ hỏng mãi. Hồ sơ cũ xoá được thì xoá (đang bị giữ thì để lần sau).
  const goc = path.join(thuMuc, 'edge');
  fs.mkdirSync(goc, { recursive: true });
  for (const d of fs.readdirSync(goc)) { try { fs.rmSync(path.join(goc, d), { recursive: true, force: true }); } catch { /* đang bị giữ */ } }
  const hoSo = path.join(goc, `${process.pid}-${Date.now()}`);
  const co = ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--mute-audio',
    '--force-device-scale-factor=1', '--disable-background-networking', '--disable-component-update', '--disable-sync',
    '--remote-debugging-pipe', `--user-data-dir=${hoSo}`];
  if (tuy.khongHopCat) co.push('--no-sandbox');   // chỉ bài thử (máy Linux chạy root)
  const tr = spawn(exe, [...co, 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'], windowsHide: true });
  const vao = tr.stdio[3];
  const ra = tr.stdio[4];
  let so = 0;
  const cho = new Map();
  let du = Buffer.alloc(0);
  let chet = null;
  tr.on('exit', () => { chet = new Error('EDGE_TAT'); for (const [, c] of cho) c.loi(chet); cho.clear(); });
  ra.on('data', (d) => {
    du = Buffer.concat([du, d]);
    let i;
    while ((i = du.indexOf(0)) >= 0) {
      const m = JSON.parse(du.subarray(0, i).toString('utf8'));
      du = du.subarray(i + 1);
      if (m.id && cho.has(m.id)) {
        const c = cho.get(m.id);
        cho.delete(m.id);
        if (m.error) c.loi(new Error(`CDP ${m.error.message}`)); else c.xong(m.result);
      }
    }
  });
  const goi = (method, params = {}, sessionId) => new Promise((xong, loi) => {
    if (chet) return loi(chet);
    const id = ++so;
    const h = setTimeout(() => { cho.delete(id); loi(new Error(`CDP quá giờ ${method}`)); }, CHO_MS);
    cho.set(id, { xong: (r) => { clearTimeout(h); xong(r); }, loi: (e) => { clearTimeout(h); loi(e); } });
    vao.write(`${JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })}\0`);
    return undefined;
  });

  const { targetId } = await goi('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await goi('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, p) => goi(m, p, sessionId);
  await s('Emulation.setDeviceMetricsOverride', { width: RONG_KHUNG, height: 1200, deviceScaleFactor: 1, mobile: false });
  const tinh = async (bieuThuc) => {
    const r = await s('Runtime.evaluate', { expression: bieuThuc, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(`Trang vẽ lỗi: ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`);
    return r.result.value;
  };
  await s('Page.navigate', { url: `${pos}/tram-in/ve` });
  const bd = Date.now();
  while (!(await tinh('!!window.veTrang').catch(() => false))) {
    if (Date.now() - bd > CHO_TRANG_MS) throw new Error('KHONG_MO_DUOC_TRANG_VE');
    await new Promise((r) => setTimeout(r, 200));
  }

  /** Lệnh → [{ rong, cao, bits: Buffer }] (mỗi phần tử một tờ: liên bill / tem / phiếu). */
  async function ve(lenh) {
    const vung = await tinh(`window.veTrang.ve(${JSON.stringify(lenh)})`);
    const ds = [];
    for (const v of vung) {
      const chup = await s('Page.captureScreenshot', {
        format: 'png', captureBeyondViewport: true, clip: { x: v.x, y: v.y, width: v.w, height: v.h, scale: v.rong / v.w },
      });
      const a = await tinh(`window.veTrang.mot(${JSON.stringify(chup.data)}, ${v.rong}, ${v.cao === null ? 'null' : v.cao})`);
      ds.push({ rong: a.rong, cao: a.cao, bits: Buffer.from(a.bits, 'base64') });
    }
    return ds;
  }
  const dong = () => { try { tr.kill(); } catch { /* đã tắt */ } };
  return { ve, dong, song: () => !chet };
}

module.exports = { moTrinhDuyet, timEdge };
