/**
 * BAN-MOI-1 — máy chủ nói mình đang phục vụ bản quầy nào: tên tệp mã + tệp kiểu chính trong client/dist/index.html (Vite đặt theo nội dung). Trang so với tệp mã CỦA MÌNH
 * (client/src/utils/banMoi.js) để biết mình đã cũ. Đọc một lần lúc khởi động — dist đi cùng bản máy chủ. Không đọc được → không gửi, trang không tự tải lại.
 */
const fs = require('fs');
const path = require('path');

const ten = (html, duoi) => new RegExp(`/assets/(index-[\\w-]+)\\.${duoi}`).exec(String(html))?.[1];
const docBan = (html) => [ten(html, 'js'), ten(html, 'css')].filter(Boolean).join('+') || null;   // bản chỉ đổi CSS cũng là bản mới

function banDangChay(tep = path.join(__dirname, '../../client/dist/index.html')) {
  try { return docBan(fs.readFileSync(tep, 'utf8')); } catch { return null; }
}

/** Middleware cho /api/pos. */
function noiBan(ban = banDangChay()) {
  return (req, res, next) => { if (ban) res.set('X-Ban', ban); next(); };
}

module.exports = { docBan, banDangChay, noiBan };
