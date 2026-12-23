/**
 * POS System - User Routes
 * Quản lý nhân viên và phân quyền
 */

const express = require('express');
const bcrypt = require('bcryptjs');
const { query, queryOne, beginTransaction } = require('../database');
const { authenticate, checkPermission, loiMayChu } = require('../middleware/auth');
const quyenKho = require('../kho/quyenKho');   // KHO-SUA-LOAT-1: luật vai trò của quyền kho — MỘT chỗ
const { NHOM, QUYEN, CHI_CHU_QUAN } = require('../utils/danhSachQuyen');   // QUYEN-RA-1: danh sách quyền — MỘT nguồn
const { getNow } = require('../utils/helpers');
const { kiemMatKhauMoi } = require('../utils/gioiHanMatKhau');
const { dangNhapDung } = require('../utils/gioiHanDangNhap');
const nk = require('../utils/nhatKyCaiDat');
const { QUYEN_THEM, docQuyenThem, datPinDuyet, ghiNkQuyenThem } = require('../utils/quyenThem');   // QUYEN-THEM-1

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

/** QUYEN-THEM-1 (mục 7): cửa chỉ chủ quán — trao quyền thêm, đặt lại PIN duyệt, "Ai được làm gì". */
const chiChu = (req, res, next) => (req.user.role === 'owner' ? next() : bao(res, [403, 'CHI_CHU_QUAN', 'Chỉ chủ quán làm được việc này']));

/** is_active gửi lên → 0 / 1; không gửi → null. Chuỗi "0" / "false" là TẮT (trước đây `"0" ? 1 : 0` ghi thành bật, `0` lọt luật owner cuối). */
const docBat = (v) => (v === undefined || v === null ? null : ([false, 0, '0', 'false', ''].includes(v) ? 0 : 1));

/**
 * GET /api/pos/users
 * Danh sách nhân viên
 */
router.get('/', authenticate, checkPermission('manage_users'), async (req, res) => {
  try {
    const users = await query(`
      SELECT *
      FROM pos_users
      ORDER BY role, username
    `);
    const qt = await vaiTroQuanTri();
    const chu = req.user.role === 'owner';
    // QUYEN-THEM-1 luật 9: người gọi không phải chủ quán chỉ thấy MÌNH + cấp dưới — CÙNG vị từ vaiTroQuanTri với chanQuanTri của 4 cửa ghi.
    // Chủ quán thấy quyền thêm (mã) + đã có PIN duyệt chưa của mỗi quản lý; vai khác không có hai trường này (luật 2).
    const thay = chu ? users : users.filter((u) => Number(u.id) === Number(req.user.id) || !qt.has(u.role));
    res.json(thay.map(({ id, username, display_name, role, is_active, created_at, last_login, ...u }) => ({ id, username, display_name, role, is_active,
      created_at, last_login, quan_tri: qt.has(role),
      ...(chu && role === 'manager' ? { quyen_them: docQuyenThem({ role, quyen_them: u.quyen_them }), co_pin_duyet: !!u.pin_duyet_bam } : {}) })));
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
    const cot = new Set(Object.keys(user));   // QUYEN-THEM-1: rời vai quản lý → xoá quyền thêm (lên lại không tự sống lại); máy chưa chạy bước 103 không có cột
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

    await nk.ghi(req, nkNv(user.id), async (tx) => {
      const kq = await tx.run(`
      UPDATE pos_users SET
        display_name = COALESCE(?, display_name),
        role = COALESCE(?, role),
        is_active = COALESCE(?, is_active),
        phien_so = phien_so + ?${doiVaiTro && vaiTroMoi !== 'manager' && cot.has('quyen_them') ? ", quyen_them = ''" : ''}
      WHERE id = ?
    `, [display_name ?? null, vaiTroMoi, batMoi, doiVaiTro || doiBat ? 1 : 0, req.params.id]);
      // QUYEN-THEM-1 (luật 1): rời vai quản lý = thu ngầm mọi quyền thêm → mỗi mã một dòng "tắt" trong nhật ký riêng
      if (doiVaiTro && vaiTroMoi !== 'manager') for (const ma of docQuyenThem(user)) await ghiNkQuyenThem(tx, user, ma, false, req.user.username);
      return kq;
    });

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
router.get('/permissions', authenticate, chiChu, async (req, res) => {   // QUYEN-THEM-1 luật 4: màn "Ai được làm gì" chỉ chủ quán mở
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
router.put('/permissions/:role', authenticate, chiChu, nk.choKhoiPhuc('quyen'), async (req, res) => {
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

    await nk.ghi(req, nkNv(id), async (tx) => {
      for (const ma of docQuyenThem(user)) await ghiNkQuyenThem(tx, user, ma, false, req.user.username);   // QUYEN-THEM-1: xoá = thu ngầm, ghi nhật ký riêng
      return tx.run('DELETE FROM pos_users WHERE id = ?', [id]);
    });

    res.json({ success: true, message: 'Đã xóa nhân viên' });
  } catch (err) {
    loiMayChu(res, err, 'quản lý nhân viên');
  }
});

/**
 * QUYEN-THEM-1 — trao quyền thêm (chỉ chủ quán; luật 1–2). GET /quyen-them: danh sách trao được (tên hiển thị). PUT /:id/quyen-them { ma, bat }: bật / tắt
 * MỘT mã cho MỘT quản lý — ghi có điều kiện theo giá trị vừa đọc (hai lần bấm cùng lúc không mất mã nào) + nhật ký pos_quyen_them_nk trong cùng giao dịch.
 */
router.get('/quyen-them', authenticate, chiChu, (req, res) => res.json({ success: true, data: QUYEN_THEM.map(({ ma, ten, tien }) => ({ ma, ten, tien: !!tien })) }));

router.put('/:id/quyen-them', authenticate, chiChu, async (req, res) => {
  try {
    const { ma, bat } = req.body || {};
    if (!QUYEN_THEM.some((q) => q.ma === ma) || typeof bat !== 'boolean') return bao(res, [400, 'QUYEN_THEM_SAI', 'Quyền thêm không có trong danh sách']);
    for (let lan = 0; lan < 5; lan++) {
      const u = await queryOne('SELECT id, username, role, quyen_them, is_active FROM pos_users WHERE id = ?', [req.params.id]);
      if (!u) return bao(res, KHONG_TIM_THAY);
      if (u.role !== 'manager') return bao(res, [400, 'CHI_TRAO_QUAN_LY', 'Chỉ trao quyền thêm cho tài khoản quản lý']);
      if (bat && !Number(u.is_active)) return bao(res, [400, 'CHI_TRAO_QUAN_LY', 'Tài khoản quản lý này đang tắt — bật lại rồi mới trao quyền thêm']);   // ke_hoach 1.3
      const cu = String(u.quyen_them ?? '');
      const ds = new Set(docQuyenThem(u));
      if (bat) ds.add(ma); else ds.delete(ma);
      const moi = QUYEN_THEM.map((q) => q.ma).filter((m) => ds.has(m)).join(',');
      const tx = await beginTransaction();
      try {
        const r = await tx.run("UPDATE pos_users SET quyen_them = ? WHERE id = ? AND role = 'manager' AND quyen_them = ?", [moi, u.id, cu]);
        if (r.changes !== 1) { await tx.rollback(); continue; }   // người khác vừa đổi — đọc lại
        await ghiNkQuyenThem(tx, u, ma, bat, req.user.username);
        await tx.commit();
      } catch (e) { await tx.rollback(); throw e; }
      return res.json({ success: true, quyen_them: docQuyenThem({ role: 'manager', quyen_them: moi }) });
    }
    return bao(res, [409, 'DANG_DOI', 'Đang có người đổi cùng lúc — thử lại']);
  } catch (err) {
    loiMayChu(res, err, 'trao quyền thêm');
  }
});

/** QUYEN-THEM-1 luật 8 — chủ quán "Đặt lại PIN duyệt" (quản lý quên PIN): xoá băm, lần Duyệt tới người đó đặt lại. Ghi nhật ký riêng (quyen = 'pin_duyet', bat 0). */
router.delete('/:id/pin-duyet', authenticate, chiChu, async (req, res) => {
  try {
    const u = await queryOne('SELECT id, username FROM pos_users WHERE id = ?', [req.params.id]);
    if (!u) return bao(res, KHONG_TIM_THAY);
    const tx = await beginTransaction();
    try {
      await tx.run('UPDATE pos_users SET pin_duyet_bam = NULL WHERE id = ?', [u.id]);
      await ghiNkQuyenThem(tx, u, 'pin_duyet', false, req.user.username);
      await tx.commit();
    } catch (e) { await tx.rollback(); throw e; }
    dangNhapDung(`nv#${u.id}`, 'pin_duyet');   // xoá đếm sai cũ — người vừa bị khoá đặt PIN mới là duyệt được ngay (CÙNG khoá với kiemPinDuyet)
    res.json({ success: true });
  } catch (err) {
    loiMayChu(res, err, 'đặt lại PIN duyệt');
  }
});

/** QUYEN-THEM-1 luật 8 — quản lý tự đặt PIN duyệt lần đầu { mat_khau, pin, pin_lai } (utils/quyenThem.js datPinDuyet). */
router.post('/toi/pin-duyet', authenticate, async (req, res) => {
  try {
    const sai = await datPinDuyet(req.user, req.body);
    if (sai) return bao(res, sai);   // nhật ký riêng ghi TRONG giao dịch của datPinDuyet
    res.json({ success: true });
  } catch (err) {
    loiMayChu(res, err, 'đặt PIN duyệt');
  }
});

module.exports = router;
