/**
 * POS System - Authentication Middleware
 * 
 * TURSO MIGRATION: Tất cả database calls phải dùng await
 * Middleware phải là async function
 */

const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { query, traLoiKho } = require('../database');
const { docQuyenThem, duocLam, MO_O } = require('../utils/quyenThem');
const { voiThat } = require('../ban_that/nguCanh');

/**
 * So sánh chuỗi bí mật theo thời gian hằng số (chống dò timing).
 */
function safeEqual(a, b) {
  const ba = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

/**
 * BAO-MAT-POS-1 — MỘT chỗ trả lỗi 500 không lộ chữ lỗi nội bộ (LUAT §4): lỗi mạng tới kho → 503 KHO_MAT_KET_NOI (KET-NOI-1), còn lại ghi log
 * + { error, code: 'LOI_MAY_CHU' }. Dùng ở middleware này và các route nhân viên / sao lưu.
 */
function loiMayChu(res, err, viec = 'xử lý') {
  if (traLoiKho(res, err)) return undefined;
  console.error(`Lỗi ${viec}:`, err);
  return res.status(500).json({ error: 'Lỗi máy chủ — thử lại sau', code: 'LOI_MAY_CHU' });
}

/**
 * Middleware xác thực JWT token (ASYNC cho Turso)
 */
async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        error: 'Không có token xác thực',
        code: 'NO_TOKEN'
      });
    }

    const token = authHeader.split(' ')[1];
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Đọc lại người dùng MỖI lần (khoá / đổi vai trò là có hiệu lực ngay). SELECT * rồi chọn trường: máy chưa chạy bước 045 (chưa có cột
    // phien_so) vẫn đăng nhập được; req.user chỉ mang 5 trường + quyen_them (không password / phien_so / pin_duyet_bam).
    // QUYEN-THEM-1: quyen_them = mã quyền thêm hợp lệ của CHÍNH người này (vai khác manager → []) — trao / thu có hiệu lực ở lần gọi kế tiếp.
    // BAN-THAT-1: người dùng luôn đọc ở kho THẬT — khoá tài khoản, đổi mật khẩu giữa lúc test có hiệu lực ngay.
    const dong = (await voiThat(() => query('SELECT * FROM pos_users WHERE id = ?', [decoded.userId])))[0];
    const user = dong && { id: dong.id, username: dong.username, display_name: dong.display_name, role: dong.role, is_active: dong.is_active,
      quyen_them: docQuyenThem(dong) };

    if (!user) {
      return res.status(401).json({ 
        error: 'Người dùng không tồn tại',
        code: 'USER_NOT_FOUND'
      });
    }

    if (!user.is_active) {
      return res.status(401).json({ 
        error: 'Tài khoản đã bị vô hiệu hóa',
        code: 'USER_INACTIVE'
      });
    }

    // BAO-MAT-POS-1: vé mang pv = phien_so lúc ký; đổi / đặt lại mật khẩu, đổi vai trò, tắt / bật tăng phien_so → vé cũ 401.
    // Vé ký trước việc này không có pv = 0 = mặc định của cột → vẫn chạy. INVALID_TOKEN nằm trong danh sách "phiên chết" của quầy (utils/api.js).
    if ((Number(decoded.pv) || 0) !== (Number(dong.phien_so) || 0)) {
      return res.status(401).json({
        error: 'Phiên đăng nhập đã hết — vui lòng đăng nhập lại',
        code: 'INVALID_TOKEN'
      });
    }

    // Gắn thông tin user vào request
    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        error: 'Token đã hết hạn',
        code: 'TOKEN_EXPIRED'
      });
    }
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        error: 'Token không hợp lệ',
        code: 'INVALID_TOKEN'
      });
    }
    return loiMayChu(res, err, 'xác thực');
  }
}

/** Vai trò có quyền `permission` — MỘT vị từ cho middleware dưới và các cổng trong thân hàm (huỷ đơn, mục Việc — HOAN-TIEN-2 C2). Chủ quán luôn có.
 *  `csdl` = module database hoặc giao dịch (cùng query). */
async function coQuyen(csdl, role, permission) {
  if (role === 'owner') return true;
  const perm = (await csdl.query('SELECT allowed FROM pos_permissions WHERE role = ? AND permission = ?', [role, permission]))[0];
  return !!perm?.allowed;
}

/** Người dùng qua ô `permission`: quyền thêm mở ô (MO_O — QUYEN-THEM-1 Q4, chủ quán duyệt, chỉ 3 ô) hoặc vai trò có ô (coQuyen).
 *  MỘT vị từ cho checkPermission dưới và cờ khôi phục của Nhật ký Cài đặt (nhatKyCaiDat.nguoiKhoiPhucDong). */
async function quaO(csdl, user, permission) {
  return !!(MO_O[permission] && duocLam(user, MO_O[permission])) || coQuyen(csdl, user?.role, permission);
}

/**
 * Middleware kiểm tra quyền (ASYNC cho Turso)
 */
function checkPermission(permission) {
  return async (req, res, next) => {
    try {
      if (!(await quaO({ query }, req.user, permission))) {
        return res.status(403).json({ 
          error: 'Bạn không có quyền thực hiện thao tác này',
          code: 'PERMISSION_DENIED',
          required_permission: permission
        });
      }

      next();
    } catch (err) {
      return loiMayChu(res, err, 'kiểm quyền');
    }
  };
}

/**
 * Middleware kiểm tra role (không cần async - không có DB call)
 */
function checkRole(...allowedRoles) {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ 
        error: 'Bạn không có quyền truy cập',
        code: 'ROLE_NOT_ALLOWED'
      });
    }
    next();
  };
}

/**
 * Xác thực cho MÁY-GỌI-MÁY (vd worker đồng bộ của web) — POS-1.
 *
 * - Nếu request có header `X-Service-Key`:
 *     + Khớp với biến môi trường POS_SERVICE_API_KEY -> coi là "service principal"
 *       (chỉ đọc), gắn req.user role='service'. KHÔNG phải người dùng thật.
 *     + Không khớp / chưa cấu hình key -> 401.
 * - Nếu KHÔNG có header đó -> chuyển sang xác thực JWT người dùng như bình thường
 *   (luồng đăng nhập nhân viên giữ nguyên, không đổi một chữ).
 *
 * CHỈ gắn middleware này vào các endpoint CHỈ-ĐỌC mà máy thật sự cần
 * (hiện tại: GET /api/pos/products). Các route khác vẫn dùng `authenticate`,
 * nên service key không mở được cửa nào ngoài phạm vi cho phép.
 */
async function authenticateServiceOrUser(req, res, next) {
  const serviceKey = req.headers['x-service-key'];
  if (serviceKey !== undefined) {
    const configured = process.env.POS_SERVICE_API_KEY || '';
    if (!configured) {
      return res.status(401).json({
        error: 'Service auth chưa được cấu hình',
        code: 'SERVICE_AUTH_NOT_CONFIGURED'
      });
    }
    if (!safeEqual(serviceKey, configured)) {
      return res.status(401).json({
        error: 'Service key không hợp lệ',
        code: 'INVALID_SERVICE_KEY'
      });
    }
    req.user = { id: 0, username: 'web-sync', role: 'service', is_active: 1 };
    return next();
  }
  return authenticate(req, res, next);
}

module.exports = {
  loiMayChu,
  authenticate,
  authenticateServiceOrUser,
  checkPermission,
  checkRole,
  coQuyen,
  quaO
};
