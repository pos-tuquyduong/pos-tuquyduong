/**
 * POS System - Auth Routes
 */

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query, queryOne } = require('../database');
const { authenticate, loiMayChu } = require('../middleware/auth');
const { getNow } = require('../utils/helpers');
const { giuLuot, dangNhapDung } = require('../utils/gioiHanDangNhap');
const { soMatKhauNhanVien, kiemMatKhauMoi } = require('../utils/gioiHanMatKhau');
const nk = require('../utils/nhatKyCaiDat');
const { docQuyenThem, tenQuyenThem, MO_O } = require('../utils/quyenThem');
const nhatKy = require('../nhat_ky/duLieu');   // NHAT-KY-1
const { trongGiaoDich } = require('./wallets');

/** Ô theo vai + quyền thêm của CHÍNH người này (QUYEN-THEM-1) → { quyền: bool } — quầy dùng hasPermission('<mã>') như mọi ô.
 *  Mã mở ô (MO_O, Q4) bật luôn ô đó — CÙNG bảng với cổng middleware/auth.js, để menu / route quầy hiện đúng màn máy chủ đã cho. */
const quyenCua = async (role, ma) => ({
  ...(await query('SELECT permission, allowed FROM pos_permissions WHERE role = ?', [role])).reduce((acc, p) => { acc[p.permission] = !!p.allowed; return acc; }, {}),
  ...Object.fromEntries(ma.map((m) => [m, true])),
  ...Object.fromEntries(Object.entries(MO_O).filter(([, m]) => ma.includes(m)).map(([o]) => [o, true])),
});

const router = express.Router();
const BAM_GIA = bcrypt.hashSync('khong-ai-co-mat-khau-nay', 10);   // DANG-NHAP-2: tên không tồn tại vẫn chạy một lần bcrypt
const bao = (res, [status, code, error]) => res.status(status).json({ error, code });

/** Ký vé quầy. BAO-MAT-POS-1: `pv` = phien_so lúc ký — đổi / đặt lại mật khẩu, đổi vai trò, tắt / bật tăng số này → vé cũ 401 (middleware/auth.js). */
const kyVe = (user, pv = Number(user.phien_so) || 0) => jwt.sign(
  { userId: user.id, role: user.role, pv },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN || '30d' }   // BAN-HANG-1 (DANG-NHAP-1): mặc định 30 ngày, biến môi trường vẫn ưu tiên
);

/**
 * POST /api/pos/auth/login
 * Đăng nhập
 */
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ 
        error: 'Vui lòng nhập tên đăng nhập và mật khẩu' 
      });
    }

    // DANG-NHAP-2: giữ lượt TRƯỚC khi so mật khẩu; quá giới hạn → 429 (kể cả khi gõ đúng)
    const luot = giuLuot(req.ip, username);
    if (luot.chan) {
      return res.status(429).json({
        error: `Gõ sai quá nhiều lần — thử lại sau ${luot.phut} phút`,
        code: 'QUA_NHIEU_LAN'
      });
    }

    // Tìm user. Không có user vẫn so với băm giả: thời gian phản hồi không lộ tên có thật.
    const user = await queryOne(
      'SELECT * FROM pos_users WHERE username = ?',
      [String(username)]
    );
    const validPassword = await bcrypt.compare(String(password), user ? String(user.password) : BAM_GIA);

    if (!user || !validPassword) {
      return res.status(401).json({
        error: 'Tên đăng nhập hoặc mật khẩu không đúng'
      });
    }

    // Chỉ người biết ĐÚNG mật khẩu mới được biết tài khoản bị khoá
    if (!user.is_active) {
      return res.status(401).json({
        error: 'Tài khoản đã bị vô hiệu hóa'
      });
    }

    dangNhapDung(req.ip, username);

    // Cập nhật last_login + NHAT-KY-1 (chủ quán Q1): một dòng "Đăng nhập" mỗi lần ĐÚNG — cùng giao dịch (sai mật khẩu / tài khoản tắt đã trả ở trên)
    await trongGiaoDich(async (tx) => {
      await tx.run('UPDATE pos_users SET last_login = ? WHERE id = ?', [getNow(), user.id]);
      await nhatKy.ghi(tx, user, { loai: 'dang_nhap' });
    });

    // Tạo token
    const token = kyVe(user);

    const ma = docQuyenThem(user);
    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        username: user.username,
        display_name: user.display_name,
        role: user.role,
        quyen_them: tenQuyenThem(ma),   // QUYEN-THEM-1: chỉ của chính mình (dòng nhỏ "★ Bạn được trao thêm quyền: …")
      },
      permissions: await quyenCua(user.role, ma),
    });
  } catch (err) {
    loiMayChu(res, err, 'đăng nhập');   // BAO-MAT-POS-3: không lộ chữ lỗi nội bộ
  }
});

/**
 * POST /api/pos/auth/logout
 * Đăng xuất (client-side xóa token)
 */
router.post('/logout', authenticate, async (req, res) => {
  res.json({ success: true, message: 'Đã đăng xuất' });
});

/**
 * GET /api/pos/auth/me
 * Lấy thông tin user hiện tại
 */
router.get('/me', authenticate, async (req, res) => {
  try {
    res.json({
      user: { ...req.user, quyen_them: tenQuyenThem(req.user.quyen_them) },   // QUYEN-THEM-1: chỉ của chính mình
      permissions: await quyenCua(req.user.role, req.user.quyen_them),
    });
  } catch (err) {
    loiMayChu(res, err, 'đọc người dùng');   // BAO-MAT-POS-1: không lộ chữ lỗi nội bộ
  }
});

/**
 * PUT /api/pos/auth/password — đổi mật khẩu của chính mình. BAO-MAT-POS-1: so mật khẩu cũ qua soMatKhauNhanVien (5 lần sai / 15 phút theo tài khoản,
 * chung bộ đếm với đặt PIN chủ quán); ghi CÓ ĐIỀU KIỆN theo phien_so vừa đọc (chủ quán đặt lại xen giữa → 409, không ký vé); trả vé MỚI.
 */
router.put('/password', authenticate, async (req, res) => {
  try {
    const { current_password: cu, new_password: moi } = req.body || {};
    if (typeof cu !== 'string' || !cu) return bao(res, [400, 'YEU_CAU_KHONG_HOP_LE', 'Vui lòng nhập đầy đủ mật khẩu cũ và mới']);
    const kiem = kiemMatKhauMoi(moi);
    if (kiem.loi) return bao(res, kiem.loi);
    const so = await soMatKhauNhanVien(req.user.id, cu);
    if (so.loi) return bao(res, so.loi);
    const pv = so.phien + 1;
    const bamMoi = await bcrypt.hash(moi, 10);   // băm NGOÀI giao dịch
    const ghi = await nk.ghi(req, { cua: 'mat_khau_cua_minh', man: 'Tài khoản nhân viên', chup: (tx) => nk.chupDong(tx,
      "SELECT 'nv:' || id AS _id, username AS _ten, password FROM pos_users WHERE id = ?", [req.user.id]) },
    (tx) => tx.run('UPDATE pos_users SET password = ?, phien_so = ? WHERE id = ? AND phien_so = ?', [bamMoi, pv, req.user.id, so.phien]));
    if (ghi.changes !== 1) return bao(res, [409, 'THU_LAI', 'Tài khoản vừa được đổi ở nơi khác — đăng nhập lại rồi thử lại']);
    res.json({ success: true, message: 'Đã đổi mật khẩu thành công', token: kyVe(req.user, pv) });
  } catch (err) {
    loiMayChu(res, err, 'đổi mật khẩu');
  }
});

module.exports = router;
