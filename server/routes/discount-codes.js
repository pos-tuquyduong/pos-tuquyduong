/**
 * POS System - Discount Codes Routes
 * CRUD mã chiết khấu
 * 
 * TURSO MIGRATION: Tất cả database calls dùng await
 */

const express = require('express');
const { query, queryOne, run } = require('../database');
const { authenticate, checkPermission } = require('../middleware/auth');
const { getNow, getToday } = require('../utils/helpers');
const { findEligibleItemForGroup, computeItemDiscountAmount } = require('../utils/itemScopeDiscount');
const nk = require('../utils/nhatKyCaiDat');   // NHATKY-CAIDAT-1: id có sẵn (sửa / xoá) hoặc id vừa thêm
const nkMa = (id) => ({ cua: 'ma_giam', man: 'Mã giảm giá', chup: (tx, kq) => ((id ?? kq?.lastInsertRowid) == null ? {}
  : nk.chupDong(tx, `SELECT id AS _id, code AS _ten, code, discount_type, discount_value, min_order, max_discount, usage_limit, valid_from, valid_to,
    is_active, notes FROM pos_discount_codes WHERE id = ?`, [Number(id ?? kq.lastInsertRowid)])) });
const { kiemDonCuaMa, maBillCuaVoucher } = require('./signup-codes'); // MA-GIAM-1: /validate dùng CÙNG phép kiểm đơn gốc với POST /orders
const { loiHienApp } = require('../thong_bao/maSanSale');

// THONG-BAO-KM-2: ô "Hiện trên App" (mã săn sale) — mã riêng của khách / mã có ký tự không đặt vào tin được thì không hiện. Lỗi → câu cho màn.
const LOI_HIEN_APP = {
  MA_RIENG_KHONG_HIEN_APP: 'Mã này là mã riêng của khách (voucher / mã in bill / chính chủ) — không hiện trên App được',
  MA_KY_TU_LA: 'Mã hiện trên App chỉ gồm chữ không dấu, số, "_" và "-" (không dấu cách)',
};
/** Mã sẽ hiện trên App → { error, code } | null. */
const kiemHienApp = async (code, chinhChu = 0) => {
  const ma = await loiHienApp({ queryOne }, code, chinhChu);
  return ma ? { error: LOI_HIEN_APP[ma], code: ma } : null;
};

const router = express.Router();

/**
 * GET /api/pos/discount-codes
 * Lấy danh sách mã chiết khấu
 */
router.get('/', authenticate, async (req, res) => {
  try {
    const { active_only } = req.query;

    let sql = `SELECT * FROM pos_discount_codes`;
    const params = [];

    if (active_only === 'true') {
      sql += ` WHERE is_active = 1`;
    }

    sql += ` ORDER BY created_at DESC`;

    const codes = await query(sql, params);

    res.json(codes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/pos/discount-codes/:id
 * Lấy chi tiết mã chiết khấu
 */
router.get('/:id', authenticate, async (req, res) => {
  try {
    const code = await queryOne('SELECT * FROM pos_discount_codes WHERE id = ?', [req.params.id]);
    
    if (!code) {
      return res.status(404).json({ error: 'Không tìm thấy mã chiết khấu' });
    }

    res.json(code);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/pos/discount-codes/validate
 * Kiểm tra mã chiết khấu có hợp lệ không
 */
router.post('/validate', authenticate, async (req, res) => {
  try {
    const { code, order_subtotal, items } = req.body;

    if (!code) {
      return res.status(400).json({ error: 'Vui lòng nhập mã chiết khấu' });
    }

    const discountCode = await queryOne(
      'SELECT * FROM pos_discount_codes WHERE UPPER(code) = UPPER(?) AND is_active = 1',
      [code.trim()]
    );

    if (!discountCode) {
      return res.status(400).json({ error: 'Mã chiết khấu không tồn tại hoặc đã hết hiệu lực' });
    }

    // MA-GIAM-1 (A2): voucher sinh từ mã in bill — cùng câu tra + cùng hàm kiểm đơn gốc với cổng P20b của POST /orders (orders.js),
    // để màn Bán hàng báo hỏng ngay lúc kiểm mã thay vì lúc tạo đơn. Tra bằng mã CHUẨN trong kho, không bằng chữ người gõ.
    const maBill = await maBillCuaVoucher(discountCode.code);   // VOUCHER-2: cùng hàm với POST /orders (voucher mới qua grant khach_moi)
    if (maBill) {
      const kqDon = await kiemDonCuaMa(maBill);
      if (kqDon.loi) return res.status(400).json({ error: kqDon.loi.error, code: 'MA_DON_GOC_KHONG_HOP_LE' });
    }

    // Kiểm tra ngày hiệu lực
    // BUG-FIX (09.08.2026): dùng đúng hàm dùng chung getToday() (đã có sẵn trong helpers.js,
    // đang được reports.js dùng đúng) thay vì tự viết new Date().toISOString() (giờ UTC, sai).
    const today = getToday();
    
    if (discountCode.valid_from && today < discountCode.valid_from) {
      return res.status(400).json({ error: 'Mã chiết khấu chưa có hiệu lực' });
    }
    
    if (discountCode.valid_to && today > discountCode.valid_to) {
      return res.status(400).json({ error: 'Mã chiết khấu đã hết hạn' });
    }

    // Kiểm tra giới hạn sử dụng
    if (discountCode.usage_limit > 0 && discountCode.used_count >= discountCode.usage_limit) {
      return res.status(400).json({ error: 'Mã chiết khấu đã hết lượt sử dụng' });
    }

    // Bước 5: voucher "giảm 1 món" — rẽ nhánh hoàn toàn khác voucher giảm-cả-đơn thường
    if (discountCode.discount_scope === 'item') {
      const eligibleItem = await findEligibleItemForGroup(query, discountCode.applicable_group_id, items || []);
      if (!eligibleItem) {
        return res.status(400).json({
          error: 'Đơn này chưa có món nào được áp mã này',
        });
      }
      const discount_amount = computeItemDiscountAmount(
        discountCode.discount_type, discountCode.discount_value, eligibleItem.unit_price
      );
      return res.json({
        valid: true,
        code: discountCode.code,
        discount_type: discountCode.discount_type,
        discount_value: discountCode.discount_value,
        discount_scope: 'item',
        discount_amount,
        message: `Giảm ${discount_amount.toLocaleString('vi-VN')}đ (1 món)`,
        applies_to: {
          sx_product_type: eligibleItem.sx_product_type,
          sx_product_id: eligibleItem.sx_product_id,
          unit_price: eligibleItem.unit_price,
        },
      });
    }

    // Kiểm tra đơn tối thiểu (chỉ áp dụng cho voucher giảm-cả-đơn)
    if (discountCode.min_order > 0 && order_subtotal < discountCode.min_order) {
      return res.status(400).json({ 
        error: `Đơn hàng tối thiểu ${discountCode.min_order.toLocaleString('vi-VN')}đ để áp dụng mã này` 
      });
    }

    // Tính số tiền chiết khấu
    let discount_amount = 0;
    
    if (discountCode.discount_type === 'percent') {
      discount_amount = order_subtotal * discountCode.discount_value / 100;
      
      // Áp dụng giới hạn giảm tối đa
      if (discountCode.max_discount > 0 && discount_amount > discountCode.max_discount) {
        discount_amount = discountCode.max_discount;
      }
    } else {
      // fixed
      discount_amount = discountCode.discount_value;
    }

    res.json({
      valid: true,
      code: discountCode.code,
      discount_type: discountCode.discount_type,
      discount_value: discountCode.discount_value,
      discount_amount: discount_amount,
      message: discountCode.discount_type === 'percent' 
        ? `Giảm ${discountCode.discount_value}%` 
        : `Giảm ${discountCode.discount_value.toLocaleString('vi-VN')}đ`
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/pos/discount-codes
 * Tạo mã chiết khấu mới
 */
router.post('/', authenticate, checkPermission('manage_promotions'), async (req, res) => {
  try {
    const {
      code,
      discount_type,
      discount_value,
      min_order,
      max_discount,
      usage_limit,
      valid_from,
      valid_to,
      notes,
      hien_app
    } = req.body;

    // Validate
    if (!code || code.trim().length === 0) {
      return res.status(400).json({ error: 'Vui lòng nhập mã chiết khấu' });
    }

    if (!discount_value || discount_value <= 0) {
      return res.status(400).json({ error: 'Giá trị chiết khấu phải lớn hơn 0' });
    }

    if (discount_type === 'percent' && discount_value > 100) {
      return res.status(400).json({ error: 'Phần trăm chiết khấu không được vượt quá 100%' });
    }

    // Kiểm tra mã đã tồn tại
    const existing = await queryOne('SELECT id FROM pos_discount_codes WHERE UPPER(code) = UPPER(?)', [code.trim()]);
    if (existing) {
      return res.status(400).json({ error: 'Mã chiết khấu đã tồn tại' });
    }
    const loiApp = hien_app ? await kiemHienApp(code) : null;
    if (loiApp) return res.status(400).json(loiApp);

    const result = await nk.ghi(req, nkMa(), (tx) => tx.run(`
      INSERT INTO pos_discount_codes (
        code, discount_type, discount_value, min_order, max_discount,
        usage_limit, valid_from, valid_to, notes, created_by, created_at, hien_app
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      code.trim().toUpperCase(),
      discount_type || 'percent',
      discount_value,
      min_order || 0,
      max_discount || 0,
      usage_limit || 0,
      valid_from || null,
      valid_to || null,
      notes || null,
      req.user.username,
      getNow(),
      hien_app ? 1 : 0
    ]));

    res.json({
      success: true,
      id: result.lastInsertRowid,
      message: 'Đã tạo mã chiết khấu thành công'
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * PUT /api/pos/discount-codes/:id
 * Cập nhật mã chiết khấu
 */
router.put('/:id', authenticate, checkPermission('manage_promotions'), async (req, res) => {
  try {
    const { id } = req.params;
    const {
      code,
      discount_type,
      discount_value,
      min_order,
      max_discount,
      usage_limit,
      valid_from,
      valid_to,
      is_active,
      notes,
      hien_app
    } = req.body;

    // Kiểm tra tồn tại
    const existing = await queryOne('SELECT * FROM pos_discount_codes WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Không tìm thấy mã chiết khấu' });
    }

    // Kiểm tra mã trùng (nếu đổi mã). Chỉ khác hoa / thường (form Sửa luôn viết hoa, dữ liệu cũ có thể lưu chữ thường) KHÔNG phải đổi tên —
    // mọi câu nối mã với ví / mã bill so UPPER (THONG-BAO-KM-2 vòng sửa 4).
    if (code && code.trim().toUpperCase() !== String(existing.code).toUpperCase()) {
      // MA-GIAM-1 (A8): voucher mã in bill không đổi tên — cổng đơn gốc tra theo chữ mã, đổi tên là lách cổng. Trường khác sửa như cũ.
      // VOUCHER-2 (Q2): voucher khách mới nay là mã RIÊNG nối mã bill qua ví (grant khach_moi) — đổi tên làm đứt nối đó, cũng chặn.
      const maBill = await queryOne('SELECT id FROM pos_signup_codes WHERE UPPER(code) = UPPER(?)', [existing.code])
        || await queryOne("SELECT id FROM pos_voucher_grants WHERE nguon = 'khach_moi' AND UPPER(code) = UPPER(?)", [existing.code]);
      if (maBill) {
        return res.status(400).json({ error: 'Mã này sinh từ mã in bill — không đổi tên được', code: 'MA_BILL_KHONG_DOI_TEN' });
      }
      // THONG-BAO-KM-2 (soát lần 1): voucher trong ví khách MỌI nguồn — ví trỏ theo chữ mã, đổi tên làm khách mất voucher và chữ mới thành mã
      // CHUNG (cổng "mã riêng không hiện App" không còn nhận ra) → chặn. Mã tay không có dòng ví đổi tên như cũ.
      // Giữ mã lỗi riêng với MA_BILL_KHONG_DOI_TEN: bài cũ khoá mã đó cho mã bill.
      if (await queryOne('SELECT id FROM pos_voucher_grants WHERE UPPER(code) = UPPER(?)', [existing.code])) {
        return res.status(400).json({ error: 'Voucher đang nằm trong ví khách — không đổi tên được', code: 'VOUCHER_KHONG_DOI_TEN' });
      }
      const duplicate = await queryOne(
        'SELECT id FROM pos_discount_codes WHERE UPPER(code) = UPPER(?) AND id != ?', 
        [code.trim(), id]
      );
      if (duplicate) {
        return res.status(400).json({ error: 'Mã chiết khấu đã tồn tại' });
      }
    }

    // THONG-BAO-KM-2: kiểm khi BẬT hiện App, hoặc đổi chữ mã đang hiện (sửa trường khác của mã riêng không bị chặn — dữ liệu cũ)
    const maMoi = code ? code.trim().toUpperCase() : existing.code;
    const hienMoi = hien_app !== undefined ? (hien_app ? 1 : 0) : Number(existing.hien_app) || 0;
    const loiApp = hien_app || (hienMoi && maMoi !== existing.code) ? await kiemHienApp(maMoi, existing.chinh_chu) : null;
    if (loiApp) return res.status(400).json(loiApp);

    await nk.ghi(req, nkMa(id), (tx) => tx.run(`
      UPDATE pos_discount_codes SET
        code = ?,
        discount_type = ?,
        discount_value = ?,
        min_order = ?,
        max_discount = ?,
        usage_limit = ?,
        valid_from = ?,
        valid_to = ?,
        is_active = ?,
        notes = ?,
        hien_app = ?,
        updated_at = ?
      WHERE id = ?
    `, [
      maMoi,
      discount_type || existing.discount_type,
      discount_value !== undefined ? discount_value : existing.discount_value,
      min_order !== undefined ? min_order : existing.min_order,
      max_discount !== undefined ? max_discount : existing.max_discount,
      usage_limit !== undefined ? usage_limit : existing.usage_limit,
      valid_from !== undefined ? valid_from : existing.valid_from,
      valid_to !== undefined ? valid_to : existing.valid_to,
      is_active !== undefined ? is_active : existing.is_active,
      notes !== undefined ? notes : existing.notes,
      hienMoi,
      getNow(),
      id
    ]));

    res.json({
      success: true,
      message: 'Đã cập nhật mã chiết khấu'
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * DELETE /api/pos/discount-codes/:id
 * Xóa mã chiết khấu
 */
router.delete('/:id', authenticate, checkPermission('manage_promotions'), async (req, res) => {
  try {
    const { id } = req.params;

    // MA-GIAM-1 (A1): "đã dùng hay chưa" chốt trong CÙNG câu xoá — phép kiểm tách rời để lọt đơn dùng mã chen giữa (mã đã dùng bị xoá
    // cứng). NULL tính như 0, như /reset (signup-codes.js). Không xoá được → chỉ vô hiệu hoá; không có dòng nào → 404.
    const { xoa, tat } = await nk.ghi(req, nkMa(id), async (tx) => {
      const x = await tx.run('DELETE FROM pos_discount_codes WHERE id = ? AND COALESCE(used_count, 0) = 0', [id]);
      return { xoa: x, tat: x.changes === 0 ? await tx.run('UPDATE pos_discount_codes SET is_active = 0, updated_at = ? WHERE id = ?', [getNow(), id]) : null };
    });
    if (xoa.changes === 0) {
      if (tat.changes === 0) {
        return res.status(404).json({ error: 'Không tìm thấy mã chiết khấu' });
      }
      return res.json({
        success: true,
        message: 'Mã đã được sử dụng, đã vô hiệu hóa thay vì xóa'
      });
    }

    res.json({
      success: true,
      message: 'Đã xóa mã chiết khấu'
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/pos/discount-codes/:id/increment-usage
 * Tăng số lần sử dụng (gọi khi tạo đơn hàng thành công)
 */
router.post('/:id/increment-usage', authenticate, checkPermission('manage_promotions'), async (req, res) => { // MA-GIAM-1 (A6)
  try {
    const { id } = req.params;

    await run('UPDATE pos_discount_codes SET used_count = used_count + 1, updated_at = ? WHERE id = ?', [getNow(), id]);

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
