/**
 * DOC-BAO-CAO-1 — cửa CHỈ ĐỌC /api/chimai/* cho máy chủ app Chi Mai (khoá riêng `Authorization: Bearer cmk_…`).
 * Gắn trong index.js TRƯỚC cors chung → không có tiêu đề CORS: trình duyệt không gọi được, chỉ máy chủ Chi Mai.
 * Thứ tự: trần lượt theo IP thật (đếm TRƯỚC khi so khoá, đúng lẫn sai) → chỉ GET đúng cửa trong tinh.CUA (còn lại 404 KHONG_CO_CUA — không có cửa ghi)
 * → khoá → tham số → đọc → một dòng nhật ký → trả. Không ghi khoá hay tiêu đề Authorization ra log.
 */
const express = require('express');
const { query, queryOne, traLoiKho } = require('../database');
const { khoangNgay } = require('../kho/haoHut');
const T = require('./tinh');
const K = require('./khoa');
const DOC = { ...require('./duLieu').DOC, ...require('./baoCaoBan').DOC };

const router = express.Router();
const CUA_SO_MS = 60 * 1000;
const TRAN_MUC = 5000;   // số IP nhớ tối đa
const luot = new Map();   // ip → { dem, hetHan }

/** Giữ một lượt cho IP. true = đã quá trần. */
function chanLuot(ip, now = Date.now()) {
  for (const [k, m] of luot) if (m.hetHan <= now) luot.delete(k);
  const m = luot.get(ip);
  if (m) return m.dem++ >= T.TRAN_LUOT;
  if (luot.size >= TRAN_MUC) luot.delete(luot.keys().next().value);
  luot.set(ip, { dem: 1, hetHan: now + CUA_SO_MS });
  return false;
}

const csdl = { query, queryOne };

router.use(async (req, res) => {
  if (chanLuot(req.ip)) return res.status(429).json({ error: 'Gọi quá nhiều lần — thử lại sau một phút', code: 'QUA_NHIEU_LAN' });
  const cua = req.method === 'GET' ? T.CUA.find((c) => c.cua === req.path) : null;
  if (!cua) return res.status(404).json({ error: 'Không có cửa này', code: 'KHONG_CO_CUA' });
  try {
    const m = /^Bearer (\S+)$/.exec(String(req.headers.authorization || ''));
    const khoa = m ? await K.khoaDung(m[1]) : null;
    if (!khoa) return res.status(401).json({ error: 'Thiếu khoá hoặc khoá không còn dùng được', code: 'CHUA_DANG_NHAP' });
    const trang = T.docTrang(req.query.trang);
    if (trang === null) return res.status(400).json({ error: 'trang phải là số nguyên từ 1', code: 'TRANG_SAI' });
    let khoang = {};
    if (cua.ngay) {
      khoang = khoangNgay({ tu: req.query.tu, den: req.query.den }, '');
      if (!khoang) return res.status(400).json({ error: 'Cần tu, den dạng YYYY-MM-DD, tu ≤ den, tối đa 366 ngày', code: 'NGAY_SAI' });
    }
    const kq = T.catTrang(await DOC[cua.cua](csdl, khoang), trang);
    await K.ghiNhatKy({ khoaId: khoa.id, cua: cua.cua, tu: khoang.tu, den: khoang.den, trang, soDong: kq.data.length, ip: req.ip });
    return res.json({ success: true, data: T.theoTruong(cua.cua, kq.data), trang: kq.trang, con_nua: kq.con_nua });
  } catch (e) {
    if (traLoiKho(res, e)) return undefined;
    console.error('Cửa Chi Mai:', req.path, e.message);
    return res.status(500).json({ error: 'Lỗi máy chủ — thử lại sau', code: 'LOI_MAY_CHU' });
  }
});

module.exports = router;
