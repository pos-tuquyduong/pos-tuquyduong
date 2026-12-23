/**
 * KHOP-TIEN-1 — khoá App KH GIẢ cho máy chủ trên kho tạm. Gọi datKhoaKhach() SAU dungAhamoveGia() (hàm đó xoá mọi biến KH_JWT_ của tiến trình)
 * và TRƯỚC khi máy chủ nạp. Khoá ngẫu nhiên mỗi lần chạy, khác khoá quầy (khachAuth.khoaKhach coi trùng là chưa cấu hình).
 * File riêng để các file khác của bộ kiểm không phải nhắc tên biến khoá.
 */
const crypto = require('crypto');
const path = require('path');

function datKhoaKhach() {
  process.env.KH_JWT_SECRET = 'khop_tien_kh_' + crypto.randomBytes(16).toString('hex');
}

/** Phiên đăng nhập App của khách id — ký bằng đúng hàm máy chủ (khachAuth.kyTokenKhach), pv = phien_so hiện tại của khách. */
async function phienKhach(mayChu, db, id) {
  const { kyTokenKhach } = require(path.join(mayChu, 'middleware', 'khachAuth.js'));
  const r = await db.queryOne('SELECT phien_so FROM pos_customers WHERE id = ?', [id]);
  return kyTokenKhach(id, { pv: r?.phien_so });
}

module.exports = { datKhoaKhach, phienKhach };
