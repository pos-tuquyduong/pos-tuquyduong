/**
 * POS System - User Routes
 * Quản lý nhân viên và phân quyền
 */

const express = require('express');
const bcrypt = require('bcryptjs');
const { query, queryOne } = require('../database');
const { authenticate, checkPermission, loiMayChu } = require('../middleware/auth');
const quyenKho = require('../kho/quyenKho');   // KHO-SUA-LOAT-1: luật vai trò của quyền kho — MỘT chỗ
const { NHOM, QUYEN, CHI_CHU_QUAN } = require('../utils/danhSachQuyen');   // QUYEN-RA-1: danh sách quyền — MỘT nguồn
const { getNow } = require('../utils/helpers');
const { kiemMatKhauMoi } = require('../utils/gioiHanMatKhau');
const nk = require('../utils/nhatKyCaiDat');

const router = express.Router();

// BAO-MAT-POS-1 — đúng 3 vai trò database.js gieo quyền + màn Nhân viên có (Settings.jsx); vai trò lạ → 400.
const VAI_TRO = ['owner', 'manager', 'staff'];
const bao = (res, [status, code, error]) => res.status(status).json({ error, code });
const KHONG_TIM_THAY = [404, 'KHONG_TIM_THAY', 'Không tìm thấy nhân viên'];
// Nhật ký Cài đặt: tài khoản (mật khẩu chỉ "đã đổi"); quyền của một vai trò (cửa K 'quyen' — khôi phục từng quyền).
const nkNv = (id) => ({ cua: 'nhan_vien', man: 'Tài khoản nhân viên', chup: (tx, kq) => (id ?? kq?.lastInsertRowid) == null ? {} : nk.chupDong(tx,
  "SELECT 'nv:' || id AS _id, username AS _ten, display_name, role, is_active, password FROM pos_users WHERE id = ?", [Number(id ?? kq.lastInsertRowid)]) });
// Quyền chưa có dòng = TẮT (checkPermission đọc thiếu dòng là không cho) → chụp đủ danh sách QUYEN với allowed 0: bật lần đầu ghi "0 → 1" (khôi phục được), không "thêm mới".
const TEN_VAI = { manager: 'Quản lý', staff: 'Nhân viên', owner: 'Chủ quán' };
const nkQuyen = (role) => ({ cua: 'quyen', man: 'Ai được làm gì', chup: async (tx) => {
  const co = await nk.chupDong(tx, "SELECT role || '.' || permission AS _id, permission AS _ten, allowed FROM pos_permissions WHERE role = ?", [role]);
  for (const { key } of QUYEN) co[`${role}.${key}`] ??= { ten: key, cot: { allowed: 0 } };
  const tenQuyen = Object.fromEntries(QUYEN.map((q) => [q.key, q.ten]));
  for (const o of Object.values(co)) o.ten = `${TEN_VAI[role] || role} · ${tenQuyen[o.ten] || o.ten}`;   // "Quản lý · Xem nhật ký Cài đặt"
  return co;
} });

/** BAO-MAT-POS-1 — tài khoản chủ quán chỉ chủ quán chạm: người gọi KHÔNG phải owner mà người bị chạm là owner, hoặc vai trò mới là owner
 *  → 403 CHI_CHU_QUAN (quyền manage_users chủ quán cấp được cho quản lý — không được thành lối tự nâng lên chủ quán). Trả true khi đã trả lời. */
function chanChamChuQuan(req, res, dich, vaiTroMoi) {
  if (req.user.role === 'owner' || (dich?.role !== 'owner' && vaiTroMoi !== 'owner')) return false;
  bao(res, [403, 'CHI_CHU_QUAN', 'Chỉ chủ quán được tạo, sửa, đặt lại mật khẩu hoặc xoá tài khoản chủ quán']);
  return true;
}

/** BAO-MAT-POS-3 — vai trò QUẢN TRỊ: owner, manager, hoặc vai trò đang có manage_users / manage_permissions (chủ quán bật được ở "Ai được làm gì").
 *  MỘT vị từ cho mọi chỗ chặn + cờ quan_tri của GET / (màn ẩn nút). */
async function vaiTroQuanTri() {
  const ds = await query("SELECT DISTINCT role FROM pos_permissions WHERE allowed = 1 AND permission IN ('manage_users', 'manage_permissions')");
  return new Set(['owner', 'manager', ...ds.map((d) => d.role)]);
}

/** Người gọi không phải chủ quán mà một trong `vaiTro` là vai trò quản trị → 403 KHONG_DU_QUYEN. Trả true khi đã trả lời. */
async function chanQuanTri(req, res, ...vaiTro) {
  if (req.user.role === 'owner') return false;
  const qt = await vaiTroQuanTri();
  if (!vaiTro.some((v) => qt.has(v))) return false;
  bao(res, [403, 'KHONG_DU_QUYEN', 'Chỉ chủ quán được tạo, sửa, đặt lại mật khẩu hoặc xoá tài khoản quản lý']);
  return true;
}

/** is_active gửi lên → 0 / 1; không gửi → null. Chuỗi "0" / "false" là TẮT (trước đây `"0" ? 1 : 0` ghi thành bật, `0` lọt luật owner cuối). */
const docBat = (v) => (v === undefined || v === null ? null : ([false, 0, '0', 'false', ''].includes(v) ? 0 : 1));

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
    const qt = await vaiTroQuanTri();

    res.json(users.map((u) => ({ ...u, quan_tri: qt.has(u.role) })));
  } catch (err) {
    loiMayChu(res, err, 'quản lý nhân viên');
  }
});

/**
 * POST /api/pos/users
 * Thêm nhân viên mới (không gửi role → staff)
 */
router.post('/', authenticate, checkPermission('manage_users'), async (req, res) => {
  try {
    const { username, password, display_name } = req.body || {};
    const role = req.body?.role ?? 'staff';

    if (typeof username !== 'string' || !username.trim() || password === undefined || password === null || password === '') {
      return bao(res, [400, 'YEU_CAU_KHONG_HOP_LE', 'Vui lòng nhập tên đăng nhập và mật khẩu']);
    }
    if (!VAI_TRO.includes(role)) return bao(res, [400, 'VAI_TRO_KHONG_HOP_LE', 'Vai trò không hợp lệ']);
    if (chanChamChuQuan(req, res, null, role)) return;
    if (await chanQuanTri(req, res, role)) return;
    const kiem = kiemMatKhauMoi(password);
    if (kiem.loi) return bao(res, kiem.loi);

    // Kiểm tra username trùng
    const existing = await queryOne('SELECT id FROM pos_users WHERE username = ?', [username]);
    if (existing) {
      return bao(res, [400, 'TEN_DA_CO', 'Tên đăng nhập đã tồn tại']);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await nk.ghi(req, nkNv(), (tx) => tx.run(`
      INSERT INTO pos_users (username, password, display_name, role, is_active, created_at)
      VALUES (?, ?, ?, ?, 1, ?)
    `, [username, hashedPassword, (typeof display_name === 'string' && display_name) || username, role, getNow()]));

    const user = await queryOne('SELECT id, username, display_name, role, is_active FROM pos_users WHERE id = ?', [result.lastInsertRowid]);

    res.status(201).json({ success: true, user });
  } catch (err) {
    loiMayChu(res, err, 'quản lý nhân viên');
  }
});

/**
 * PUT /api/pos/users/:id
 * Cập nhật nhân viên (màn Sửa gửi { display_name, role }, nút bật / tắt gửi { is_active }).
 * BAO-MAT-POS-1: chuẩn hoá role / is_active MỘT lần rồi dùng chung cho mọi phép kiểm và câu ghi; đổi vai trò hoặc bật / tắt → tăng phien_so
 * (vé cũ của người đó 401); không ai tự đổi vai trò của mình.
 */
router.put('/:id', authenticate, checkPermission('manage_users'), async (req, res) => {
  try {
    const { display_name } = req.body || {};
    const vaiTroMoi = req.body?.role ?? null;
    const batMoi = docBat(req.body?.is_active);

    if (display_name !== undefined && display_name !== null && typeof display_name !== 'string') {
      return bao(res, [400, 'YEU_CAU_KHONG_HOP_LE', 'Tên hiển thị không hợp lệ']);
    }

    const user = await queryOne('SELECT * FROM pos_users WHERE id = ?', [req.params.id]);
    if (!user) return bao(res, KHONG_TIM_THAY);
    if (chanChamChuQuan(req, res, user, vaiTroMoi)) return;

    const doiVaiTro = vaiTroMoi !== null && vaiTroMoi !== user.role;
    const doiBat = batMoi !== null && batMoi !== (user.is_active ? 1 : 0);
    // chỉ kiểm danh sách khi vai trò ĐỔI: tài khoản cũ mang vai trò ngoài danh sách (dữ liệu trước việc này) vẫn sửa được tên — màn luôn gửi lại role
    if (doiVaiTro && !VAI_TRO.includes(vaiTroMoi)) return bao(res, [400, 'VAI_TRO_KHONG_HOP_LE', 'Vai trò không hợp lệ']);
    const laMinh = Number(user.id) === Number(req.user.id);
    if (doiVaiTro && laMinh) {
      return bao(res, [403, 'KHONG_TU_DOI_VAI_TRO', 'Không tự đổi vai trò của chính mình — nhờ chủ quán khác đổi']);
    }
    // người KHÁC đang là vai trò quản trị (mọi thay đổi) hoặc vai trò mới là vai trò quản trị → chỉ chủ quán; tự sửa tên mình vẫn được
    if (await chanQuanTri(req, res, laMinh ? null : user.role, doiVaiTro ? vaiTroMoi : null)) return;

    // Bảo vệ chủ tài khoản (owner) cuối cùng: không HẠ QUYỀN, không VÔ HIỆU HÓA owner đang bật duy nhất (vẫn cho đổi tên hiển thị)
    if (user.role === 'owner' && (doiVaiTro || batMoi === 0)) {
      const ownerCountResult = await queryOne("SELECT COUNT(*) as count FROM pos_users WHERE role = 'owner' AND is_active = 1");
      const ownerCount = ownerCountResult?.count || 0;
      if (ownerCount <= 1) {
        return bao(res, [400, 'CHU_QUAN_CUOI', 'Không thể vô hiệu hóa hoặc hạ quyền chủ tài khoản (owner) cuối cùng']);
      }
    }

    await nk.ghi(req, nkNv(user.id), (tx) => tx.run(`
      UPDATE pos_users SET
        display_name = COALESCE(?, display_name),
        role = COALESCE(?, role),
        is_active = COALESCE(?, is_active),
        phien_so = phien_so + ?
      WHERE id = ?
    `, [display_name ?? null, vaiTroMoi, batMoi, doiVaiTro || doiBat ? 1 : 0, req.params.id]));

    const updated = await queryOne('SELECT id, username, display_name, role, is_active FROM pos_users WHERE id = ?', [req.params.id]);

    res.json({ success: true, user: updated });
  } catch (err) {
    loiMayChu(res, err, 'quản lý nhân viên');
  }
});

/**
 * PUT /api/pos/users/:id/password
 * Đặt lại mật khẩu — BAO-MAT-POS-1: tài khoản chủ quán chỉ chủ quán đặt lại; đặt xong tăng phien_so (vé cũ của người đó 401).
 */
router.put('/:id/password', authenticate, checkPermission('manage_users'), async (req, res) => {
  try {
    if (Number(req.params.id) === Number(req.user.id)) {
      return bao(res, [403, 'DUNG_DOI_MAT_KHAU_CUA_MINH', 'Đổi mật khẩu của chính mình ở ô "Đổi mật khẩu của tôi" (Cài đặt › Tài khoản nhân viên, cần mật khẩu cũ)']);
    }
    const kiem = kiemMatKhauMoi(req.body?.new_password);
    if (kiem.loi) return bao(res, kiem.loi);

    const user = await queryOne('SELECT * FROM pos_users WHERE id = ?', [req.params.id]);
    if (!user) return bao(res, KHONG_TIM_THAY);
    if (chanChamChuQuan(req, res, user, null)) return;
    if (await chanQuanTri(req, res, user.role)) return;

    const hashedPassword = await bcrypt.hash(req.body.new_password, 10);
    await nk.ghi(req, nkNv(user.id), (tx) => tx.run('UPDATE pos_users SET password = ?, phien_so = phien_so + 1 WHERE id = ?', [hashedPassword, req.params.id]));

    res.json({ success: true, message: 'Đã đặt lại mật khẩu' });
  } catch (err) {
    loiMayChu(res, err, 'quản lý nhân viên');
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

    // QUYEN-RA-1: danh sách MỘT nguồn (utils/danhSachQuyen.js), xếp theo nhóm; dòng chỉ-chủ-quán (chi_chu) đứng cuối nhóm của nó.
    // KHO-SUA-LOAT-1 B1 / B3: khong_cho = vai trò máy chủ LUÔN chặn (màn hiện "—"); luon = vai trò LUÔN được (màn hiện "luôn") — cùng luật kho/quyenKho.js.
    const allPermissions = NHOM.flatMap((nhom) => [
      ...QUYEN.filter((x) => x.nhom === nhom).map(({ key, ten, mo_ta }) => ({ key, label: ten, mo_ta, nhom,
        ...theoVai(quyenKho.KHONG_BAO_GIO, key, 'khong_cho'), ...theoVai(quyenKho.LUON, key, 'luon') })),
      ...CHI_CHU_QUAN.filter((x) => x.nhom === nhom).map(({ key, ten }) => ({ key, label: ten, nhom, chi_chu: true })),
    ]);

    res.json({
      permissions: grouped,
      all_permissions: allPermissions
    });
  } catch (err) {
    loiMayChu(res, err, 'quản lý nhân viên');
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
router.put('/permissions/:role', authenticate, checkPermission('manage_permissions'), nk.choKhoiPhuc('quyen'), async (req, res) => {
  if (req.user.role !== 'owner') return res.status(403).json({ error: 'Chỉ chủ quán lưu "Ai được làm gì"', code: 'CHI_CHU_QUAN' });
  try {
    const { role } = req.params;
    const { permissions } = req.body;

    if (role === 'admin') {
      return res.status(400).json({ error: 'Không thể sửa quyền của admin', code: 'VAI_TRO_KHONG_HOP_LE' });
    }

    if (!permissions || typeof permissions !== 'object') {
      return res.status(400).json({ error: 'Dữ liệu không hợp lệ', code: 'YEU_CAU_KHONG_HOP_LE' });
    }

    // Cập nhật từng quyền — MỘT giao dịch cùng Nhật ký Cài đặt
    await nk.ghi(req, nkQuyen(role), async (tx) => {
      for (const [permission, allowed] of Object.entries(permissions)) {
        const existing = await tx.queryOne(
          'SELECT id FROM pos_permissions WHERE role = ? AND permission = ?',
          [role, permission]
        );

        if (existing) {
          await tx.run(
            'UPDATE pos_permissions SET allowed = ? WHERE role = ? AND permission = ?',
            [allowed ? 1 : 0, role, permission]
          );
        } else {
          await tx.run(
            'INSERT INTO pos_permissions (role, permission, allowed, created_at) VALUES (?, ?, ?, ?)',
            [role, permission, allowed ? 1 : 0, getNow()]
          );
        }
      }
    });

    res.json({ success: true, message: 'Đã cập nhật phân quyền' });
  } catch (err) {
    if (nk.traLoi(res, err)) return;
    loiMayChu(res, err, 'phân quyền');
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
    if (!user) return bao(res, KHONG_TIM_THAY);
    if (chanChamChuQuan(req, res, user, null)) return;

    // Không cho tự xóa chính mình (tránh tự khóa quyền)
    if (req.user.id === id) {
      return res.status(400).json({ error: 'Không thể xóa chính tài khoản đang đăng nhập', code: 'KHONG_XOA_CHINH_MINH' });
    }
    if (await chanQuanTri(req, res, user.role)) return;

    // Không cho xóa chủ tài khoản (owner) cuối cùng — BAO-MAT-POS-1 (Q6, chủ quán 02.12): đếm owner ĐANG BẬT còn lại sau khi xoá (owner đã tắt
    // không đăng nhập được, không tính). Sau A3 người xoá owner luôn là một owner đang bật khác → phép này là lớp giữ thêm.
    if (user.role === 'owner') {
      const ownerCountResult = await queryOne("SELECT COUNT(*) as count FROM pos_users WHERE role = 'owner' AND is_active = 1 AND id != ?", [id]);
      const ownerCount = ownerCountResult?.count || 0;
      if (ownerCount < 1) {
        return res.status(400).json({ error: 'Không thể xóa chủ tài khoản (owner) cuối cùng', code: 'CHU_QUAN_CUOI' });
      }
    }

    await nk.ghi(req, nkNv(id), (tx) => tx.run('DELETE FROM pos_users WHERE id = ?', [id]));

    res.json({ success: true, message: 'Đã xóa nhân viên' });
  } catch (err) {
    loiMayChu(res, err, 'quản lý nhân viên');
  }
});

module.exports = router;
