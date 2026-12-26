/**
 * KHACH-TQ-1 (D) — tiền của khách trong câu trả NHIỀU khách: chỉ người được xem báo cáo (view_reports) nhận. MỘT danh sách trường, MỘT phép bỏ cho
 * mọi cửa danh sách (customers.js, customers-v2.js, khach/duong.js, refunds/pending ở index.js). Mở MỘT khách thì không qua đây (nhân viên vẫn thấy ví để bán).
 */
const { query } = require('../database');
const { quaO, authenticate, checkPermission } = require('../middleware/auth');

const TRUONG_TIEN = ['balance', 'total_topup', 'total_spent', 'parent_balance', 'total_balance', 'total_debt', 'current_balance'];

const xemTien = (user) => quaO({ query }, user, 'view_reports');

/** Mảng khách → bản không có các trường tiền (bỏ hẳn khoá, không đặt 0 — 0 là một con số sai). */
const boTien = (ds) => ds.map((x) => Object.fromEntries(Object.entries(x).filter(([k]) => !TRUONG_TIEN.includes(k))));
const theoQuyen = async (user, ds) => ((await xemTien(user)) ? ds : boTien(ds));

/** Bọc câu trả là MẢNG của một cửa có sẵn (file cửa đó ngoài việc này) — gắn SAU đăng nhập ở index.js. */
async function locTienCuaMang(req, res, next) {
  try {
    if (await xemTien(req.user)) return next();
    const json = res.json.bind(res);
    res.json = (than) => json(Array.isArray(than) ? boTien(than) : than);
    return next();
  } catch (e) { return next(e); }
}

module.exports = { xemTien, boTien, theoQuyen, canXemTien: [authenticate, checkPermission('view_reports')], locTien: [authenticate, locTienCuaMang] };
