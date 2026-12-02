/**
 * POS System - User Routes
 * Quản lý nhân viên và phân quyền
 */

const express = require('express');
const bcrypt = require('bcryptjs');
const { query, queryOne, run } = require('../database');
const { authenticate, checkPermission } = require('../middleware/auth');
const quyenKho = require('../kho/quyenKho');   // KHO-SUA-LOAT-1: luật vai trò của quyền kho — MỘT chỗ
const { getNow } = require('../utils/helpers');

const router = express.Router();

/**
 * GET /api/pos/users
 * Danh sách nhân viên
 */
router.get('/', authenticate, checkPermission('manage_users'), async (req, res) => {
  try {
    const users = await query(`
      SELECT id, username, display_name, role, is_active, created_at, last_login
      FROM pos_users
      ORDER BY role, username
    `);

    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/pos/users
 * Thêm nhân viên mới
 */
router.post('/', authenticate, checkPermission('manage_users'), async (req, res) => {
  try {
    const { username, password, display_name, role = 'staff' } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Vui lòng nhập tên đăng nhập và mật khẩu' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Mật khẩu phải có ít nhất 6 ký tự' });
    }

    // Kiểm tra username trùng
    const existing = await queryOne('SELECT id FROM pos_users WHERE username = ?', [username]);
    if (existing) {
      return res.status(400).json({ error: 'Tên đăng nhập đã tồn tại' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);

    const result = await run(`
      INSERT INTO pos_users (username, password, display_name, role, is_active, created_at)
      VALUES (?, ?, ?, ?, 1, ?)
    `, [username, hashedPassword, display_name || username, role, getNow()]);

    const user = await queryOne('SELECT id, username, display_name, role, is_active FROM pos_users WHERE id = ?', [result.lastInsertRowid]);

    res.status(201).json({ success: true, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * PUT /api/pos/users/:id
 * Cập nhật nhân viên
 */
router.put('/:id', authenticate, checkPermission('manage_users'), async (req, res) => {
  try {
    const { display_name, role, is_active } = req.body;

    const user = await queryOne('SELECT * FROM pos_users WHERE id = ?', [req.params.id]);
    if (!user) {
      return res.status(404).json({ error: 'Không tìm thấy nhân viên' });
    }

    // Bảo vệ chủ tài khoản (owner) cuối cùng:
    // - Không cho HẠ QUYỀN owner duy nhất (role được gửi và khác 'owner')
    // - Không cho VÔ HIỆU HÓA owner duy nhất (is_active === false)
    // (vẫn cho phép đổi tên hiển thị của owner)
    const isDemotingOwner = user.role === 'owner' && role !== undefined && role !== 'owner';
    const isDeactivatingOwner = user.role === 'owner' && is_active === false;
    if (isDemotingOwner || isDeactivatingOwner) {
      const ownerCountResult = await queryOne("SELECT COUNT(*) as count FROM pos_users WHERE role = 'owner' AND is_active = 1");
      const ownerCount = ownerCountResult?.count || 0;
      if (ownerCount <= 1) {
        return res.status(400).json({ error: 'Không thể vô hiệu hóa hoặc hạ quyền chủ tài khoản (owner) cuối cùng' });
      }
    }

    await run(`
      UPDATE pos_users SET
        display_name = COALESCE(?, display_name),
        role = COALESCE(?, role),
        is_active = COALESCE(?, is_active)
      WHERE id = ?
    `, [display_name, role, is_active !== undefined ? (is_active ? 1 : 0) : null, req.params.id]);

    const updated = await queryOne('SELECT id, username, display_name, role, is_active FROM pos_users WHERE id = ?', [req.params.id]);

    res.json({ success: true, user: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * PUT /api/pos/users/:id/password
 * Reset mật khẩu
 */
router.put('/:id/password', authenticate, checkPermission('manage_users'), async (req, res) => {
  try {
    const { new_password } = req.body;

    if (!new_password || new_password.length < 6) {
      return res.status(400).json({ error: 'Mật khẩu phải có ít nhất 6 ký tự' });
    }

    const user = await queryOne('SELECT * FROM pos_users WHERE id = ?', [req.params.id]);
    if (!user) {
      return res.status(404).json({ error: 'Không tìm thấy nhân viên' });
    }

    const hashedPassword = bcrypt.hashSync(new_password, 10);
    await run('UPDATE pos_users SET password = ? WHERE id = ?', [hashedPassword, req.params.id]);

    res.json({ success: true, message: 'Đã đặt lại mật khẩu' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/pos/users/permissions
 * Danh sách quyền
 */
router.get('/permissions', authenticate, checkPermission('manage_permissions'), async (req, res) => {
  try {
    const permissions = await query(`
      SELECT * FROM pos_permissions
      ORDER BY role, permission
    `);

    // Nhóm theo role
    const grouped = {};
    permissions.forEach(p => {
      if (!grouped[p.role]) grouped[p.role] = {};
      grouped[p.role][p.permission] = !!p.allowed;
    });

    // Danh sách tất cả quyền
    const allPermissions = [
      { key: 'view_customer_balance', label: 'Xem số dư khách hàng' },
      { key: 'topup_balance', label: 'Nạp tiền cho khách' },
      { key: 'adjust_balance', label: 'Điều chỉnh số dư' },
      { key: 'view_reports', label: 'Xem báo cáo' },
      { key: 'manage_products', label: 'Quản lý sản phẩm' },
      { key: 'manage_users', label: 'Quản lý nhân viên' },
      { key: 'approve_refund', label: 'Phê duyệt hoàn tiền' },
      { key: 'export_data', label: 'Export dữ liệu' },
      { key: 'import_data', label: 'Import dữ liệu' },
      { key: 'cancel_order', label: 'Hủy đơn hàng' },
      { key: 'view_all_orders', label: 'Xem tất cả đơn hàng' },
      { key: 'manage_promotions', label: 'Quản lý khuyến mãi' },
      { key: 'manage_permissions', label: 'Quản lý phân quyền' },
      { key: 'manage_settings', label: 'Quản lý cài đặt hệ thống (sản phẩm, ưu đãi khách mới, nhóm SP...)' },
      { key: 'manage_orders', label: 'Xử lý sự cố đơn hàng (hàng hỏng/hoàn trả)' },
      // ND-API-1: nhóm quyền của /admin App KH (server/nd/, bước 027 gieo: chỉ chủ quán) — nhãn đúng thư App 11.11
      { key: 'nd_xem', label: 'Xem Chế độ sửa App', nhom: 'App khách hàng — nội dung' },
      { key: 'nd_sua', label: 'Sửa nội dung App (Lưu nháp)', nhom: 'App khách hàng — nội dung' },
      { key: 'nd_cap_nhat', label: 'Cập nhật toàn bộ + quay lại phiên bản', nhom: 'App khách hàng — nội dung' },
      { key: 'nd_xuat_nhap', label: 'Xuất / nhập toàn bộ', nhom: 'App khách hàng — nội dung' },
      // KHO-SUA-LOAT-1 B1 / B3: quyền kho (bước 044 gieo, chép lựa chọn cũ). khong_cho = vai trò máy chủ LUÔN chặn (màn hiện "—"); luon = vai trò
      // LUÔN được (màn hiện "luôn") — cùng luật kho/quyenKho.js. chi_chu: dòng chữ, không ô tick.
      ...[['kho_sua_nguyen_lieu', 'Sửa thông tin nguyên liệu & nhà cung cấp'], ['kho_chinh_tay', 'Chỉnh tồn tay'], ['kho_xuat_khong_duyet', 'Xuất kho không cần duyệt']]
        .map(([key, label]) => ({ key, label, nhom: 'Kho', ...theoVai(quyenKho.KHONG_BAO_GIO, key, 'khong_cho'), ...theoVai(quyenKho.LUON, key, 'luon') })),
      { key: 'kho_chi_chu_quan', label: 'Sửa công thức món · % hao hụt · sửa / huỷ phiếu — chỉ chủ quán', nhom: 'Kho', chi_chu: true }
    ];

    res.json({
      permissions: grouped,
      all_permissions: allPermissions
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/** { [ten]: [vai trò có quyền này trong bang] } (bỏ owner — chủ quán luôn đủ quyền), rỗng thì {} — màn hiện "—" / "luôn" (Settings.jsx oQuyen). */
function theoVai(bang, key, ten) {
  const vai = Object.keys(bang).filter((v) => v !== 'owner' && bang[v].includes(key));
  return vai.length ? { [ten]: vai } : {};
}

/**
 * PUT /api/pos/users/permissions/:role (ND-API-1: đường thật — /api/pos/permissions/:role rơi vào PUT /:id của nhân viên)
 * Cập nhật quyền cho role. KHO-SUA-LOAT-1 B4 (chủ quán P2 A): CHỈ chủ quán lưu "Ai được làm gì" — có manage_permissions cũng không (403 trước mọi ghi).
 */
router.put('/permissions/:role', authenticate, checkPermission('manage_permissions'), async (req, res) => {
  if (req.user.role !== 'owner') return res.status(403).json({ error: 'Chỉ chủ quán lưu "Ai được làm gì"', code: 'CHI_CHU_QUAN' });
  try {
    const { role } = req.params;
    const { permissions } = req.body;

    if (role === 'admin') {
      return res.status(400).json({ error: 'Không thể sửa quyền của admin' });
    }

    if (!permissions || typeof permissions !== 'object') {
      return res.status(400).json({ error: 'Dữ liệu không hợp lệ' });
    }

    // Cập nhật từng quyền
    for (const [permission, allowed] of Object.entries(permissions)) {
      const existing = await queryOne(
        'SELECT id FROM pos_permissions WHERE role = ? AND permission = ?',
        [role, permission]
      );

      if (existing) {
        await run(
          'UPDATE pos_permissions SET allowed = ? WHERE role = ? AND permission = ?',
          [allowed ? 1 : 0, role, permission]
        );
      } else {
        await run(
          'INSERT INTO pos_permissions (role, permission, allowed, created_at) VALUES (?, ?, ?, ?)',
          [role, permission, allowed ? 1 : 0, getNow()]
        );
      }
    }

    res.json({ success: true, message: 'Đã cập nhật phân quyền' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * DELETE /api/pos/users/:id
 * Xóa hẳn nhân viên khỏi hệ thống
 * (Lịch sử đơn hàng/giao dịch cũ vẫn giữ tên người tạo vì lưu dạng văn bản)
 */
router.delete('/:id', authenticate, checkPermission('manage_users'), async (req, res) => {
  try {
    const id = Number(req.params.id);

    const user = await queryOne('SELECT * FROM pos_users WHERE id = ?', [id]);
    if (!user) {
      return res.status(404).json({ error: 'Không tìm thấy nhân viên' });
    }

    // Không cho tự xóa chính mình (tránh tự khóa quyền)
    if (req.user.id === id) {
      return res.status(400).json({ error: 'Không thể xóa chính tài khoản đang đăng nhập' });
    }

    // Không cho xóa chủ tài khoản (owner) cuối cùng
    if (user.role === 'owner') {
      const ownerCountResult = await queryOne("SELECT COUNT(*) as count FROM pos_users WHERE role = 'owner'");
      const ownerCount = ownerCountResult?.count || 0;
      if (ownerCount <= 1) {
        return res.status(400).json({ error: 'Không thể xóa chủ tài khoản (owner) cuối cùng' });
      }
    }

    await run('DELETE FROM pos_users WHERE id = ?', [id]);

    res.json({ success: true, message: 'Đã xóa nhân viên' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
