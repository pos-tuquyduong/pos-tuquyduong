/**
 * AM-THANH-1 — tiếng báo ở quầy. Chủ quán tải vài tiếng ngắn lên (≤ 100 KB, tối đa 12), gán cho từng việc ở màn Quản lý › Âm thanh.
 * Khuôn ảnh món (routes/products.js ANH-MON-1): bảng pos_am_thanh (bước 044) giữ base64, đường dẫn mang phiên bản = băm nội dung → nhớ lâu an toàn.
 *   GET    /                    đăng nhập (quầy nào cũng cần để kêu): tiếng tải lên + việc đã gộp cài đặt + giới hạn cho màn
 *   POST   /?ten=&thoi_luong_ms= manage_settings — thân = byte tiếng (mp3 · m4a · aac · wav · ogg thật, kiểm theo BYTE ĐẦU)
 *   DELETE /:id                 manage_settings — tiếng đang gán cho việc nào thì việc đó về "ding" NGAY trong giao dịch
 *   GET    /:id/:phienBan       CÔNG KHAI — chỉ byte tiếng; phiên bản không khớp → 404
 * Việc nào kêu tiếng nào nằm ở pos_settings (3 khoá mỗi việc, utils/amThanh.js VIEC) — lưu qua PUT /settings như mọi cài đặt.
 */
const express = require('express');
const crypto = require('crypto');
const { query, queryOne, traLoiKho } = require('../database');
const { authenticate, checkPermission } = require('../middleware/auth');
const { getNow } = require('../utils/helpers');
const { loiGhi } = require('./wallets');
const {
  GIOI_HAN_AM_THANH, SO_TIENG_TOI_DA, THOI_LUONG_TOI_DA_MS, TEN_TOI_DA, DO_DAI_PHIEN_BAN, CACHE_AM_THANH, AM_LUONG_MAC_DINH,
  TIENG_CO_SAN, VIEC, khoaCuaViec, loaiAmThanh, loiQuaLon, loiQuaDai,
} = require('../utils/amThanh');

const router = express.Router();

const duongTieng = (id, phienBan) => `/api/pos/am-thanh/${id}/${phienBan}`;
const loi = (res, status, code, error) => res.status(status).json({ error, code });
const dangApi = (r) => ({ id: r.id, ten: r.ten, loai: r.loai, kich_thuoc: r.kich_thuoc, thoi_luong_ms: r.thoi_luong_ms, phien_ban: r.phien_ban, duong: duongTieng(r.id, r.phien_ban), tao_luc: r.tao_luc });

// Bộ đọc thân thô đứng SAU xác thực + quyền (không quyền thì không đọc byte nào); quá giới hạn → 413 AM_THANH_QUA_LON (MỘT chỗ chặn).
const docThan = express.raw({ type: () => true, limit: GIOI_HAN_AM_THANH });
const nhanTep = (req, res, next) => docThan(req, res, (e) => {
  if (!e) return next();
  if (e.type === 'entity.too.large') return loi(res, 413, 'AM_THANH_QUA_LON', loiQuaLon());
  return loi(res, 400, 'AM_THANH_KHONG_HOP_LE', 'Không đọc được tệp tiếng');
});

/** GET / — danh sách + việc đã gộp cài đặt. Khoá trỏ tiếng đã mất / lạ → "ding" (một chỗ rơi về Ding, quầy không bao giờ nhận đường chết). */
router.get('/', authenticate, async (req, res) => {
  try {
    const dong = await query('SELECT id, ten, loai, phien_ban, kich_thuoc, thoi_luong_ms, tao_luc FROM pos_am_thanh ORDER BY id');
    const khoa = VIEC.flatMap((v) => Object.values(khoaCuaViec(v)));
    const cai = new Map((await query(`SELECT key, value FROM pos_settings WHERE key IN (${khoa.map(() => '?').join(',')})`, khoa)).map((r) => [r.key, r.value]));
    const tieng = dong.map(dangApi);
    const viec = VIEC.map((v) => {
      const kh = khoaCuaViec(v);
      const luu = cai.get(kh.khoa_tieng);
      const tai = tieng.find((t) => `tai:${t.id}` === luu);
      const amLuong = cai.get(kh.khoa_am_luong);
      return {
        ma: v.ma, ten: v.ten, ...kh,
        bat: cai.get(kh.khoa_bat) === '1' ? true : (cai.get(kh.khoa_bat) === '0' ? false : v.batMacDinh),   // thiếu / lạ → mặc định của việc (khoá cũ: lạ vẫn BẬT như mã cũ `!== '0'`)
        tieng: tai ? luu : (TIENG_CO_SAN.some(([ma]) => ma === luu) ? luu : v.tiengMacDinh || 'ding'),   // VIEC-DUYET-1: việc có tiếng mặc định riêng
        am_luong: /^\d{1,3}$/.test(amLuong || '') && Number(amLuong) <= 100 ? Number(amLuong) : AM_LUONG_MAC_DINH,
        duong: tai ? tai.duong : null,
      };
    });
    res.json({
      success: true,
      data: {
        co_san: TIENG_CO_SAN.map(([ma, ten]) => ({ ma, ten })), tieng, viec,
        gioi_han: { byte: GIOI_HAN_AM_THANH, thoi_luong_ms: THOI_LUONG_TOI_DA_MS, so_tieng: SO_TIENG_TOI_DA, ten: TEN_TOI_DA },
      },
    });
  } catch (err) {
    if (traLoiKho(res, err)) return;   // mất kết nối tới kho → 503 như các đường đọc khác
    console.error('GET /am-thanh:', err.message);
    loi(res, 500, 'LOI_MAY_CHU', 'Lỗi máy chủ, thử lại sau');
  }
});

// NHATKY-CAIDAT-1: tiếng = tệp → chỉ ghi tên + "đã đổi" (phien_ban là ẢNH trong nhatKyCaiDat); xoá kèm các khoá tiếng về 'ding'.
const nk = require('../utils/nhatKyCaiDat');
const nkTieng = (id) => ({ cua: 'am_thanh', man: 'Âm thanh', chup: async (tx, kq) => ({
  ...((id ?? (kq?.changes ? kq.lastInsertRowid : null)) == null ? {}   // câu thêm có điều kiện (đầy) → changes 0: không có dòng mới
    : await nk.chupDong(tx, 'SELECT id AS _id, ten AS _ten, ten, phien_ban FROM pos_am_thanh WHERE id = ?', [Number(id ?? kq.lastInsertRowid)])),
  ...(id == null ? {} : await nk.chupKhoa(tx, VIEC.map((v) => khoaCuaViec(v).khoa_tieng))) }) });
/** POST /?ten=&thoi_luong_ms= — thân = byte tiếng. Kiểu theo byte đầu; thời lượng là số máy đã đọc (máy chủ không giải mã — giới hạn thật là 100 KB). */
router.post('/', authenticate, checkPermission('manage_settings'), nhanTep, async (req, res) => {
  const kieu = Buffer.isBuffer(req.body) ? loaiAmThanh(req.body) : null;   // kiểu THẬT theo byte đầu, bỏ qua Content-Type khách khai
  if (!kieu) return loi(res, 400, 'AM_THANH_KHONG_HOP_LE', 'Tệp phải là tiếng mp3, m4a, aac, wav hoặc ogg thật');
  const ten = typeof req.query.ten === 'string' ? req.query.ten.trim() : '';
  if (!ten || [...ten].length > TEN_TOI_DA) return loi(res, 400, 'AM_THANH_TEN_KHONG_HOP_LE', `Tên tiếng phải từ 1 đến ${TEN_TOI_DA} ký tự`);
  const tho = req.query.thoi_luong_ms === undefined ? '0' : req.query.thoi_luong_ms;
  if (typeof tho !== 'string' || !/^\d{1,9}$/.test(tho)) return loi(res, 400, 'AM_THANH_KHONG_HOP_LE', 'Thời lượng tiếng không hợp lệ');
  if (Number(tho) > THOI_LUONG_TOI_DA_MS) return loi(res, 400, 'AM_THANH_QUA_DAI', loiQuaDai());
  try {
    const phienBan = crypto.createHash('sha256').update(req.body).digest('hex').slice(0, DO_DAI_PHIEN_BAN);
    // Đếm NGAY trong câu ghi: hai người cùng tải khi còn một chỗ thì chỉ một câu ghi được (changes = 0 → đầy).
    const ghi = await nk.ghi(req, nkTieng(), (tx) => tx.run(`INSERT INTO pos_am_thanh (ten, loai, du_lieu, phien_ban, kich_thuoc, thoi_luong_ms, tao_luc)
      SELECT ?, ?, ?, ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM pos_am_thanh) < ?`,
    [ten, kieu, req.body.toString('base64'), phienBan, req.body.length, Number(tho), getNow(), SO_TIENG_TOI_DA]));
    if (!ghi.changes) return loi(res, 400, 'AM_THANH_DAY', `Đã đủ ${SO_TIENG_TOI_DA} tiếng — xoá bớt một tiếng rồi tải lại`);
    res.json({ success: true, tieng: dangApi(await queryOne('SELECT id, ten, loai, phien_ban, kich_thuoc, thoi_luong_ms, tao_luc FROM pos_am_thanh WHERE id = ?', [ghi.lastInsertRowid])) });
  } catch (err) { loiGhi(res, err); }
});

/** DELETE /:id — xoá tiếng + đưa mọi việc đang gán tiếng đó về "ding" trong MỘT giao dịch (không để việc nào trỏ vào tiếng đã mất). Xoá lại cũng 200. */
router.delete('/:id', authenticate, checkPermission('manage_settings'), async (req, res) => {
  if (!/^\d+$/.test(req.params.id)) return loi(res, 404, 'AM_THANH_KHONG_CO', 'Không có tiếng này');
  const id = Number(req.params.id);
  try {
    const veDing = await nk.ghi(req, nkTieng(id), async (tx) => {
      const ve = [];
      for (const v of VIEC) {
        const r = await tx.run('UPDATE pos_settings SET value = ?, updated_at = ? WHERE key = ? AND value = ?', ['ding', getNow(), khoaCuaViec(v).khoa_tieng, `tai:${id}`]);
        if (r.changes) ve.push({ ma: v.ma, ten: v.ten });
      }
      await tx.run('DELETE FROM pos_am_thanh WHERE id = ?', [id]);
      return ve;
    });
    res.json({ success: true, ve_ding: veDing });
  } catch (err) { loiGhi(res, err); }
});

/** GET /:id/:phienBan — CÔNG KHAI (quầy), không lộ gì ngoài byte tiếng. Phiên bản không khớp bản hiện tại → 404. */
router.get('/:id/:phienBan', async (req, res) => {
  const { id, phienBan } = req.params;
  const khongCo = () => loi(res, 404, 'AM_THANH_KHONG_CO', 'Không có tiếng này');
  if (!/^\d+$/.test(id) || !/^[0-9a-f]+$/.test(phienBan)) return khongCo();
  try {
    const t = await queryOne('SELECT loai, du_lieu FROM pos_am_thanh WHERE id = ? AND phien_ban = ?', [Number(id), phienBan]);
    if (!t) return khongCo();
    res.set({ 'Content-Type': t.loai, 'Cache-Control': CACHE_AM_THANH, 'X-Content-Type-Options': 'nosniff' }).send(Buffer.from(t.du_lieu, 'base64'));
  } catch (err) {
    console.error('GET /am-thanh:', err.message);
    loi(res, 500, 'LOI_MAY_CHU', 'Lỗi máy chủ, thử lại sau');
  }
});

module.exports = router;
