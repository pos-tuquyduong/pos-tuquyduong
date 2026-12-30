/**
 * THONG-BAO-POS-1 — tin báo về điện thoại chủ quán / quản lý / nhân viên (Web Push), kể cả khi đã đóng POS.
 * Cửa /api/pos/thong-bao-nv (đăng nhập; mỗi người chỉ thấy / xoá máy của mình):
 *   GET    /khoa-web   → { khoa_cong_khai: <VAPID công khai> | null, loai: [{ ma, ten, duoc, sap_co }] }
 *   GET    /may        → { data: [{ id, ten_may, loai_tin, luc_tao, luc_dung }] }   (không endpoint / khoá)
 *   POST   /may        { subscription, ten_may?, loai_tin: [] } → { id }   (đăng ký hoặc đổi loại tin — gộp theo endpoint)
 *   DELETE /may/:id    → { da_xoa: true }; máy không phải của mình → 404 KHONG_TIM_THAY
 * Gửi: quet() đọc sự kiện mới (duLieu.suKien), giành từng sự kiện MỘT lần (nv_tb_da_gui), người nhận Cần duyệt = viec/duLieu.tomTat của chính chủ máy
 * (cùng vị từ với huy hiệu Cần duyệt), xếp vào hàng đợi chung của utils/thongBao.js (guiMayTho — nhịp, hết giờ, gỡ máy hỏng như tin khách).
 * quetSau (server/index.js gắn ở '/api' TRƯỚC mọi route): sau MỌI lần ghi thành công + nhịp GET /viec/tom-tat (lưới). Không bao giờ làm hỏng câu trả lời.
 * Hai lượt quét cách nhau ≥ NV.QUET_NHIP_MS dù ai gọi (trạm in POST mỗi 5 giây): gọi trong khoảng giãn → hẹn MỘT lượt bù ở cuối khoảng.
 * Log chỉ mã sự kiện + số máy + mã kết quả — không endpoint, khoá, nội dung.
 */
const { voiThat } = require('../ban_that/nguCanh');
const { performance } = require('perf_hooks');
const express = require('express');
const csdl = require('../database');
const { authenticate } = require('../middleware/auth');
const { getNow, truGiay } = require('../utils/helpers');
const { khoaWeb } = require('../utils/khoaThongBao');
const { guiMayTho, xep } = require('../utils/thongBao');
const { docWebPush } = require('../routes/kh/thietBi');
const { loiMayChu } = require('../routes/kh/loi');
const viec = require('../viec/duLieu');
const tinh = require('./tinh');
const duLieu = require('./duLieu');

const router = express.Router();
router.use(authenticate);
const SAI = { error: 'Máy hoặc loại tin gửi lên không hợp lệ', code: 'YEU_CAU_KHONG_HOP_LE' };
const KHONG_CO = { error: 'Không tìm thấy máy này trong danh sách của bạn', code: 'KHONG_TIM_THAY' };

router.get('/khoa-web', (req, res) => res.json({ success: true, khoa_cong_khai: khoaWeb()?.congKhai ?? null, loai: tinh.loaiDuoc(req.user.role) }));

router.get('/may', async (req, res) => {
  try { res.json({ success: true, data: await duLieu.dsMay(req.user.id) }); } catch (e) { loiMayChu(res, e, 'thong-bao-nv may'); }
});

router.post('/may', async (req, res) => {
  try {
    const b = req.body || {};
    const w = docWebPush(b.subscription);
    const loaiTin = tinh.kiemLoaiTin(b.loai_tin, req.user.role);
    const ten = b.ten_may ?? null;
    if (!w || !loaiTin || (ten !== null && (typeof ten !== 'string' || [...ten].length > tinh.NV.TEN_MAY_TOI_DA))) return res.status(400).json(SAI);
    res.json({ success: true, id: await duLieu.ghiMay(req.user.id, { ...w, ten_may: (ten || '').trim() || null, loai_tin: loaiTin }, getNow()) });
  } catch (e) { loiMayChu(res, e, 'thong-bao-nv dang-ky'); }
});

router.delete('/may/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const r = Number.isInteger(id) && id > 0 ? await duLieu.xoaMay(id, req.user.id) : { changes: 0 };
    if (r.changes !== 1) return res.status(404).json(KHONG_CO);
    res.json({ success: true, da_xoa: true });
  } catch (e) { loiMayChu(res, e, 'thong-bao-nv xoa'); }
});

/** Gửi một sự kiện tới các máy đã chọn (trong hàng đợi chung); máy hỏng (404 / 410) gỡ; ghi số máy vào nhật ký sự kiện. */
async function guiSuKien(c, s, ds) {
  const than = tinh.noiDung(s);
  let ok = 0;
  const loi = [];
  for (const m of ds) {
    const kq = await guiMayTho(c, { loai: 'webpush', dia_chi: m.dia_chi, p256dh: m.p256dh, auth: m.auth }, than);
    if (kq.ok) { ok++; continue; }
    loi.push(String(kq.loi || kq.ma));
    if (kq.go) await duLieu.goMay(m.id, m.dia_chi);
  }
  await duLieu.ghiKetQua(s.ma, ds.length, ok, loi.join(' ') || null);
  console.log(`Thông báo NV ${s.ma}: ${ok}/${ds.length} máy${loi.length ? ' · lỗi ' + loi.join(' ') : ''}`);
}

/** Một lượt quét (bài thử gọi thẳng để thử hai lượt đua). Chưa cài khoá Web Push / chưa máy nào bật → không đọc, không giành gì.
 *  Mọi câu ĐỌC có thể hỏng (sự kiện, tóm tắt người duyệt) chạy TRƯỚC khi giành; rồi giành + xếp gửi TỪNG sự kiện — lệnh giành thứ k hỏng chỉ dừng
 *  lượt ở sự kiện k (các sự kiện trước đã vào hàng đợi; k và sau chưa giành → lượt sau làm lại). Giới hạn còn lại: lệnh giành đã ghi mà mất câu
 *  trả lời → sự kiện đó không gửi (nhiều nhất MỘT lần — thà thiếu một tin hơn báo trùng). */
async function quetThat() {
  const c = khoaWeb();
  if (!c) return;
  const may = await duLieu.mayNhan();
  if (!may.length) return;
  const luc = getNow();
  const chua = await duLieu.chuaGui(await duLieu.suKien(luc, truGiay(tinh.NV.CUA_SO_PHUT * 60)));
  if (!chua.length) return;
  const tt = new Map();   // user_id → tóm tắt Cần duyệt của người đó (chỉ khi có sự kiện Cần duyệt chưa báo)
  if (chua.some((s) => s.loai === 'can_duyet')) {
    for (const m of may) {
      if (!tt.has(m.user_id) && tinh.laNguoiDuyet(m.role)) tt.set(m.user_id, await viec.tomTat(csdl, { nguoi: m.username, vaiTro: m.role, luc }));
    }
  }
  for (const s of chua) {
    if (!(await duLieu.gianh(s.ma, luc))) continue;   // lượt khác đã giành
    const ds = may.filter((m) => tinh.nhanDuoc(s, m.loai_tin, tt.get(m.user_id), m.role));
    if (ds.length && !xep(() => guiSuKien(c, s, ds))) console.warn(`Thông báo NV ${s.ma}: hàng đợi đầy — bỏ tin`);
  }
}

let dangQuet = null, quetLai = false, lanQuet = -Infinity, hen = null;   // lanQuet theo performance.now() — đồng hồ máy lùi (NTP) không hoãn quét
/** Quét + gửi. Đang quét → nhớ MỘT lượt nữa sau khi xong; chưa đủ khoảng giãn → hẹn MỘT lượt ở cuối khoảng (≤ QUET_NHIP_MS) — sự kiện ghi
 *  giữa chừng không lỡ. Không ném. */
function quet() {
  if (dangQuet) { quetLai = true; return dangQuet; }
  const con = lanQuet + tinh.NV.QUET_NHIP_MS - performance.now();
  if (con > 0) {
    if (!hen) hen = setTimeout(() => { hen = null; quet(); }, con).unref();
    return null;
  }
  lanQuet = performance.now();
  dangQuet = quetThat().catch((e) => console.error('Thông báo NV: lỗi quét —', e && e.message)).finally(() => {
    dangQuet = null;
    if (quetLai) { quetLai = false; quet(); }
  });
  return dangQuet;
}

/** Middleware gắn ở '/api' (server/index.js, TRƯỚC mọi route): lần ghi (không phải GET) trả < 400 → quét SAU khi đã trả lời;
 *  GET /api/pos/viec/tom-tat (nhịp máy đang mở) → quét (lưới). Mọi đường tạo Cần duyệt / đơn App đã trả đều là lần ghi. Khoảng giãn: quet(). */
function quetSau(req, res, next) {
  const nhip = req.method === 'GET' && req.originalUrl.startsWith('/api/pos/viec/tom-tat');
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method) && !nhip) return next();   // đọc / hỏi trước CORS: không quét
  res.on('finish', () => { if (res.statusCode < 400) voiThat(quet); });   // BAN-THAT-1: lượt quét luôn ở kho thật
  return next();
}

module.exports = { router, quetSau, quet, quetThat };
