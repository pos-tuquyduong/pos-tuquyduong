/**
 * THONG-BAO-1 — gửi tin "Đơn đã sẵn sàng" tới điện thoại khách (App iPhone: APNs · App web: Web Push) + cài đặt tin của quán.
 * Móc DUY NHẤT: routes/kh/quay.js gọi donXong(id) SAU khi đã trả lời nút "Xong" (doiTienTrinh 'xong' = true), không chờ.
 * - Chỉ đơn App nhận tại quán (đơn có thẻ giao: tài xế lấy, không phải khách) · công tắc tb_bat = '1' · khách còn tài khoản.
 * - MỘT tin / đơn: INSERT OR IGNORE tb_da_gui (ma_don, loại tin) — bấm lại / hai máy cùng bấm / gọi đôi vẫn một tin.
 * - Hàng đợi trong bộ nhớ, gửi tuần tự, ngoài mọi giao dịch; máy chủ khởi động lại thì tin chưa gửi mất (chấp nhận — phiếu).
 *   Mọi lỗi bắt tại đây, không ném ra route. Hết giờ mỗi máy HET_GIO_GUI_MS; giãn cách theo GUI_TOI_DA_MOI_GIAY.
 * - APNs 410 / 400 BadDeviceToken|Unregistered, Web Push 404 / 410 → gỡ máy.
 * - Log chỉ ma_don + loại máy + mã kết quả — KHÔNG token, endpoint, khoá, nội dung đơn.
 */
const http2 = require('http2');
const { query, queryOne, run } = require('../database');
const { getNow, soHdCuaMa } = require('./helpers');
const khoa = require('./khoaThongBao');

const LOAI_TIN = 'don_san_sang';
const TB = {
  TOI_DA_HANG_DOI: 200,        // đơn chờ gửi; quá thì bỏ tin (ghi lỗi hang_doi_day)
  HET_GIO_GUI_MS: 5000,        // mỗi máy
  GUI_TOI_DA_MOI_GIAY: 20,     // tin (máy) / giây
  TTL_GIAY: 3600,              // Web Push: dịch vụ đẩy giữ tin tối đa 1 giờ (máy tắt)
  TIEU_DE_TOI_DA: 120,
  NOI_DUNG_TOI_DA: 200,
};
const MAC_DINH = { tieu_de: 'Đơn đã sẵn sàng', noi_dung: 'Đơn {ma} đã xong, mời bạn đến quầy nhận' };
const KHOA_CAI_DAT = ['tb_bat', 'tb_tieu_de', 'tb_noi_dung'];

/** Cài đặt tin (Quản lý › Cài đặt quán › App khách hàng): { bat, tieu_de, noi_dung } — trống → câu mặc định, cắt độ dài lúc đọc. */
async function docCaiDat() {
  const m = Object.fromEntries((await query('SELECT key, value FROM pos_settings WHERE key IN (?, ?, ?)', KHOA_CAI_DAT)).map((r) => [r.key, r.value]));
  const chu = (v, toiDa, md) => [...String(v ?? '').trim()].slice(0, toiDa).join('') || md;
  return { bat: m.tb_bat === '1', tieu_de: chu(m.tb_tieu_de, TB.TIEU_DE_TOI_DA, MAC_DINH.tieu_de), noi_dung: chu(m.tb_noi_dung, TB.NOI_DUNG_TOI_DA, MAC_DINH.noi_dung) };
}

// ── Hàng đợi ────────────────────────────────────────────────────────────────
const hangDoi = [];
let dangChay = false;
let lanGuiCuoi = 0;
const ngu = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function choLuot() {
  const cach = Math.ceil(1000 / TB.GUI_TOI_DA_MOI_GIAY) - (Date.now() - lanGuiCuoi);
  if (cach > 0) await ngu(cach);
  lanGuiCuoi = Date.now();
}
async function chayHang() {
  dangChay = true;
  try {
    while (hangDoi.length) {
      const viec = hangDoi.shift();
      try { await viec(); } catch (e) { console.error('Thông báo (hàng đợi chung khách + nhân viên): lỗi gửi —', e.message); }
    }
  } finally { dangChay = false; }
}
function xep(viec) {
  if (hangDoi.length >= TB.TOI_DA_HANG_DOI) return false;
  hangDoi.push(viec);
  if (!dangChay) chayHang();
  return true;
}

// ── Gửi một máy ─────────────────────────────────────────────────────────────
/** → { ma: <HTTP>, ly: <reason APNs> } hoặc { loi: 'het_gio' | 'mang' } */
function guiApns(c, may, than) {
  return new Promise((ok) => {
    let xong = false;
    const phien = http2.connect(c.mayChu);
    const ket = (kq) => { if (xong) return; xong = true; clearTimeout(hen); phien.destroy(); ok(kq); };
    const hen = setTimeout(() => ket({ loi: 'het_gio' }), TB.HET_GIO_GUI_MS);
    phien.on('error', () => ket({ loi: 'mang' }));
    const yc = phien.request({ ':method': 'POST', ':path': '/3/device/' + may.dia_chi, authorization: 'bearer ' + khoa.jwtApns(c),
      'apns-topic': c.bundleId, 'apns-push-type': 'alert', 'apns-priority': '10', 'content-type': 'application/json' });
    let ma = 0, chu = '';
    yc.setEncoding('utf8');
    yc.on('response', (h) => { ma = h[':status']; });
    yc.on('data', (d) => { chu += d; });
    yc.on('end', () => { let ly = ''; try { ly = JSON.parse(chu).reason || ''; } catch { /* thân rỗng */ } ket({ ma, ly }); });
    yc.on('error', () => ket({ loi: 'mang' }));
    yc.end(JSON.stringify(than));
  });
}

let webPush = null;   // gói ESM — nạp bằng import() (chạy cả Node chưa có require ESM)
async function guiWeb(c, may, than) {
  const wp = await (webPush ||= import('web-push'));
  const yc = wp.generateRequestDetails({ endpoint: may.dia_chi, keys: { p256dh: may.p256dh, auth: may.auth } }, JSON.stringify(than),
    { vapidDetails: { subject: c.lienHe, publicKey: c.congKhai, privateKey: c.biMat }, TTL: TB.TTL_GIAY, urgency: 'high' });
  delete yc.headers['Content-Length'];
  // redirect 'manual': không theo chuyển hướng (endpoint đã qua danh sách trắng lúc đăng ký — chuyển hướng không được dẫn đi nơi khác)
  const r = await fetch(yc.endpoint, { method: yc.method, headers: yc.headers, body: yc.body, redirect: 'manual', signal: AbortSignal.timeout(TB.HET_GIO_GUI_MS) });
  await r.body?.cancel().catch(() => {});
  return { ma: r.status };
}

const canGo = (loai, kq) => (loai === 'apns' ? kq.ma === 410 || (kq.ma === 400 && ['BadDeviceToken', 'Unregistered'].includes(kq.ly))
  : kq.ma === 404 || kq.ma === 410);

/** Gửi MỘT máy theo nhịp chung (choLuot) → { ma?, ly?, loi?, ok, go } (go = máy hỏng, người gọi gỡ). Không ném.
 *  Dùng chung: tin khách (guiDon) và tin nhân viên (server/thong_bao_nv — THONG-BAO-POS-1). */
async function guiMay(c, may, than) {
  await choLuot();
  let kq;
  try { kq = may.loai === 'apns' ? await guiApns(c, may, than) : await guiWeb(c, may, than); }
  catch (e) { kq = { loi: e && e.name === 'TimeoutError' ? 'het_gio' : 'mang' }; }
  return { ...kq, ok: kq.ma >= 200 && kq.ma < 300, go: canGo(may.loai, kq) };
}

/** Gửi một tin tới mọi máy cho phép của khách; đọc máy LÚC GỬI (máy gỡ trong lúc chờ thì thôi). Ghi kết quả vào tb_da_gui. */
async function guiDon(khachId, tin) {
  const ds = await query('SELECT id, loai, dia_chi, p256dh, auth FROM tb_thiet_bi WHERE khach_id = ? AND cho_phep = 1 ORDER BY id', [khachId]);
  const cfg = { apns: khoa.khoaApns(), webpush: khoa.khoaWeb() };
  const apns = { aps: { alert: { title: tin.tieu_de, body: tin.noi_dung }, sound: 'default' }, loai: LOAI_TIN, ma_don: tin.ma_don };
  const web = { tieu_de: tin.tieu_de, noi_dung: tin.noi_dung, loai: LOAI_TIN, ma_don: tin.ma_don };
  let so = 0, thanhCong = 0;
  const loi = [];
  for (const may of ds) {
    const c = cfg[may.loai];
    if (!c) continue;
    so++;
    const kq = await guiMay(c, may, may.loai === 'apns' ? apns : web);
    if (kq.ok) { thanhCong++; continue; }
    loi.push(`${may.loai}:${kq.loi || kq.ma}`);
    if (kq.go) await run('DELETE FROM tb_thiet_bi WHERE id = ? AND dia_chi = ?', [may.id, may.dia_chi]);
  }
  await run('UPDATE tb_da_gui SET so_may = ?, so_thanh_cong = ?, loi = ? WHERE ma_don = ? AND loai_tin = ?', [so, thanhCong, loi.join(' ') || null, tin.ma_don, LOAI_TIN]);
  console.log(`Thông báo khách ${tin.ma_don}: ${thanhCong}/${so} máy${loi.length ? ' · lỗi ' + loi.join(' ') : ''}`);
}

/** Quầy vừa bấm "Xong" đơn App id (đổi thật). Không bao giờ ném. */
async function donXong(id) {
  try {
    const cd = await docCaiDat();
    if (!cd.bat) return;
    const d = await queryOne(`SELECT a.ma, o.code, c.id AS khach_id, EXISTS (SELECT 1 FROM pos_giao_chuyen g WHERE g.order_id = p.order_id) AS co_giao
      FROM pos_don_app a JOIN pos_phien_thanh_toan p ON p.id = a.phien_id JOIN pos_orders o ON o.id = p.order_id
      LEFT JOIN pos_customers c ON c.phone = a.phone WHERE a.id = ?`, [id]);
    if (!d || Number(d.co_giao) || !d.khach_id) return;
    if ((await run('INSERT OR IGNORE INTO tb_da_gui (ma_don, loai_tin, luc) VALUES (?, ?, ?)', [d.ma, LOAI_TIN, getNow()])).changes !== 1) return;
    const tin = { ma_don: d.ma, tieu_de: cd.tieu_de, noi_dung: cd.noi_dung.replaceAll('{ma}', soHdCuaMa(d.code) || d.ma) };
    if (!xep(() => guiDon(d.khach_id, tin))) {
      console.warn(`Thông báo khách ${d.ma}: hàng đợi đầy (${TB.TOI_DA_HANG_DOI}) — bỏ tin`);
      await run("UPDATE tb_da_gui SET loi = 'hang_doi_day' WHERE ma_don = ? AND loai_tin = ?", [d.ma, LOAI_TIN]);
    }
  } catch (e) {
    console.error('Thông báo khách: lỗi xếp tin —', e && e.message);
  }
}

module.exports = { donXong, docCaiDat, MAC_DINH, TB, guiMay, xep };   // guiMay + xep: THONG-BAO-POS-1 (tin nhân viên — cùng hàng đợi, cùng nhịp)
