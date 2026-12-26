/**
 * KHACH-TQ-1 (D) — tiền của khách trong câu trả NHIỀU khách: chỉ người được xem báo cáo (view_reports) nhận. MỘT danh sách trường, MỘT phép bỏ cho
 * mọi cửa danh sách (customers.js, customers-v2.js, khach/duong.js, refunds/pending ở index.js). Mở MỘT khách thì không qua đây (nhân viên vẫn thấy ví để bán).
 */
const express = require('express');
const { query } = require('../database');
const { quaO, authenticate, checkPermission } = require('../middleware/auth');

const TRUONG_TIEN = ['balance', 'total_topup', 'total_spent', 'parent_balance', 'total_balance', 'total_debt', 'current_balance'];

const xemTien = (user) => quaO({ query }, user, 'view_reports');

/** Mảng khách → bản không có các trường tiền (bỏ hẳn khoá, không đặt 0 — 0 là một con số sai). */
const boTien = (ds) => ds.map((x) => Object.fromEntries(Object.entries(x).filter(([k]) => !TRUONG_TIEN.includes(k))));
const theoQuyen = async (user, ds) => ((await xemTien(user)) ? ds : boTien(ds));

/** Bọc câu trả là MẢNG của một cửa có sẵn (file cửa đó ngoài việc này) — gắn SAU đăng nhập. */
async function locTienCuaMang(req, res, next) {
  try {
    if (await xemTien(req.user)) return next();
    const json = res.json.bind(res);
    res.json = (than) => json(Array.isArray(than) ? boTien(than) : than);
    return next();
  } catch (e) { return next(e); }
}

// Cổng là ROUTER gắn cùng tiền tố với cửa thật (index.js): hai bên khớp đường dẫn y như nhau. Khớp cả đường ở app.get thì `/wallets//` lọt cổng mà vẫn tới cửa.
const congMoiVi = express.Router(); congMoiVi.get('/', authenticate, checkPermission('view_reports'));
const congHoan = express.Router(); congHoan.get('/pending', authenticate, locTienCuaMang);

module.exports = { xemTien, boTien, theoQuyen, congMoiVi, congHoan };
