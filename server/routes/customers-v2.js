/**
 * POS System - Customers V2 Routes
 * API tra cứu khách. KHACH-APP-1: khách MỘT nguồn pos_customers — bốn đường đọc gọi docKhach (utils/docKhach.js), KHÔNG gọi SX;
 * khách SX còn thiếu chép MỘT lần ở nang_cap/020. Tạo khách (ghi địa chỉ / ghi chú cho SĐT chưa là khách) qua taoKhach (utils/khachMoi.js).
 * Phase B: Thêm API cập nhật chiết khấu + ghi chú
 */

const express = require("express");
const { query, queryOne } = require("../database");
const { authenticate, checkPermission } = require("../middleware/auth");
const { duocLam } = require("../utils/quyenThem");   // QUYEN-THEM-1
const { normalizePhone, isValidPhone, getNow } = require("../utils/helpers");
const { datNgaySinh, thanLoi } = require("./chuong-trinh");   // CT-1a
const { docKhach, timKhach } = require("../utils/docKhach");
const { theoQuyen } = require("../khach/tien");   // KHACH-TQ-1: danh sách / tìm không trả tiền cho người không được xem báo cáo
const { taoKhach } = require("../utils/khachMoi");
const { loiGhi } = require("./wallets");
const hoSoKhach = require("../utils/hoSoKhach");   // HO-SO-2
const gioiThieu = require("../utils/gioiThieu");   // GIOI-THIEU-1
const { thanLoi: thanLoiKh } = require("./kh/loi");   // HO-SO-2: cùng mã + lời với App (EMAIL_SAI, GIOI_TINH_SAI, HOA_DON_*)
const soDiaChi = require("../utils/soDiaChi");   // SO-DIA-CHI-1: sổ địa chỉ (cùng hàm với App)
const { chuanDiaChi } = require("../utils/maKhach");
const { COT_MON_THE } = require("../utils/donQuay");   // COMBO-1c: chữ món của "Lịch sử đơn", combo một mục
const nhatKy = require("../nhat_ky/duLieu");   // NHAT-KY-1: dòng "Sửa thông tin khách" trong giao dịch của cửa

const router = express.Router();

/** Khách theo SĐT (một dòng của docKhach — đăng ký mọi trạng thái, như trước) hoặc null. */
const motKhach = async (phone) => (await docKhach({ dangKy: "tat_ca", sdt: [phone] }))[0] || null;

/** SĐT chưa là khách → tạo qua hàm chung (tên "Khách hàng") trước khi ghi một trường. Trùng (vừa tạo ở nơi khác) cũng được. → loi | null */
async function chacCoKhach(phone, nguoi) {
  if (await queryOne("SELECT id FROM pos_customers WHERE phone = ?", [phone])) return null;
  const t = await taoKhach({ phone, name: "Khách hàng", created_by: nguoi });
  return t.loi || null;
}

// ══════════════════════════════════════════════════════
// ROUTES CỤ THỂ - ĐẶT TRƯỚC /:phone
// ══════════════════════════════════════════════════════

/**
 * GET /api/pos/v2/customers/search/:query — tên (gõ không dấu cũng ra) / SĐT, tối đa 20 dòng
 */
router.get("/search/:query", authenticate, async (req, res) => {
  try {
    const q = req.params.query?.trim().toLowerCase();
    if (!q || q.length < 1) {
      return res.status(400).json({ error: "Từ khóa quá ngắn" });
    }
    const khop = (await timKhach(q)).slice(0, 20).map((c) => c.phone);
    res.json({ results: khop.length ? await theoQuyen(req.user, await docKhach({ dangKy: "tat_ca", sdt: khop })) : [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/pos/v2/customers/da-xoa — XOA-TK-1 (B5a): khách đã tự xoá tài khoản trên App, mới trước. Chủ quán hoặc quản lý được trao qt_xoa_tk_khach. Nhật ký không có SĐT / tên.
 */
router.get("/da-xoa", authenticate, async (req, res) => {
  try {
    if (!duocLam(req.user, "qt_xoa_tk_khach")) return res.status(403).json({ error: "Chỉ chủ quán xem danh sách này", code: "CHI_CHU_QUAN" });
    res.json({ data: await query(`SELECT khach_id, luc, so_du_bo, diem_bo, so_voucher, so_goi, gia_tri_goi, so_the FROM pos_xoa_tai_khoan
      ORDER BY id DESC LIMIT 200`) });
  } catch (err) {
    loiGhi(res, err);
  }
});

// ══════════════════════════════════════════════════════
// ROUTES CHUNG
// ══════════════════════════════════════════════════════

/**
 * GET /api/pos/v2/customers
 */
router.get("/", authenticate, async (req, res) => {
  try {
    const customers = await theoQuyen(req.user, await docKhach());
    res.json({ customers, total: customers.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ══════════════════════════════════════════════════════
// ROUTES CÓ PARAMETER - ĐẶT SAU CÙNG
// ══════════════════════════════════════════════════════

/**
 * PUT /api/pos/v2/customers/:phone/address
 * Cập nhật địa chỉ khách hàng — SO-DIA-CHI-1: đường CŨ một ô, ghi qua sổ (soDiaChi.datTuChuoiCu, cùng hàm PUT /toi của App cũ): có chữ → sửa địa chỉ
 * mặc định (sổ trống → tạo "Nhà"), rỗng → xoá mặc định. Kiểm TRƯỚC khi tạo khách / ghi gì. Màn quầy mới dùng sổ (/:phone/dia-chi).
 */
router.put("/:phone/address", authenticate, checkPermission('sua_khach'), async (req, res) => {
  try {
    const phone = normalizePhone(req.params.phone);
    if (!phone) {
      return res.status(400).json({ error: "SĐT không hợp lệ" });
    }

    const address = chuanDiaChi((req.body || {}).address === "" ? null : (req.body || {}).address);
    const cu = await queryOne("SELECT address FROM pos_customers WHERE phone = ?", [phone]);
    const kt = address && address.loi ? { loi: { code: address.loi } } : soDiaChi.chuoiCuHopLe(address, cu ? cu.address : undefined);
    if (kt.loi) { const t = thanLoiKh(kt.loi.code); return res.status(t.status).json(t.body); }
    if (kt.giu) return res.json({ success: true, phone, address: cu.address });   // gửi lại nguyên địa chỉ đang có → không đổi gì (soát lần 1)
    if (await chacCoKhach(phone, req.user.username)) return res.status(400).json({ error: "SĐT không hợp lệ", code: "SDT_KHONG_HOP_LE" });
    const kh = await queryOne("SELECT id FROM pos_customers WHERE phone = ?", [phone]);
    const kq = await soDiaChi.datTuChuoiCu(kh.id, address, req.user.username, { sauKhi: nhatKy.sauKhiSuaKhach(req, phone, 'địa chỉ') });
    if (kq.loi) { const t = thanLoiKh(kq.loi.code); return res.status(t.status).json(t.body); }

    res.json({ success: true, phone, address: kq.address });
  } catch (err) {
    loiGhi(res, err);
  }
});

/**
 * PUT /api/pos/v2/customers/:phone/discount
 * KHACH-CK-1: chỉ còn ghi "Ghi chú khách" (cột discount_note, in trên hoá đơn) — đường màn Khách hàng dùng. Chiết khấu riêng từng
 * khách đã bỏ (chủ quán 29.10) → mức > 0 trả 400 CHIET_KHAU_RIENG_DA_BO (cùng câu, cùng mã với customers.js); mức luôn ghi 0.
 */
router.put("/:phone/discount", authenticate, checkPermission('sua_khach'), async (req, res) => {
  try {
    const phone = normalizePhone(req.params.phone);
    if (!phone) {
      return res.status(400).json({ error: "SĐT không hợp lệ" });
    }

    const { discount_value, discount_note } = req.body;
    if (Number(discount_value) > 0) {
      return res.status(400).json({ error: 'Đã bỏ chiết khấu riêng từng khách — dùng hạng thành viên hoặc mã giảm', code: 'CHIET_KHAU_RIENG_DA_BO' });
    }

    if (await chacCoKhach(phone, req.user.username)) return res.status(400).json({ error: "SĐT không hợp lệ", code: "SDT_KHONG_HOP_LE" });
    await nhatKy.suaKhach(req, { phone }, (tx) => tx.run(`UPDATE pos_customers SET discount_type = 'percent', discount_value = 0, discount_note = ?, updated_at = ?
      WHERE phone = ?`, [discount_note || null, getNow(), phone]));

    res.json({ 
      success: true, 
      phone,
      discount_type: 'percent',
      discount_value: 0,
      discount_note: discount_note || null
    });
  } catch (err) {
    loiGhi(res, err);
  }
});

/**
 * PUT /api/pos/v2/customers/:phone/ngay-sinh   (CT-1a)
 * Ngày sinh nhập MỘT lần: đang trống → nhân viên nào cũng nhập được; ĐÃ CÓ → chỉ người có quyền sua_ngay_sinh (mặc định chỉ chủ quán),
 * bắt `ly_do`. Cùng hàm datNgaySinh với App (routes/chuong-trinh.js): kiểm ngày, giao dịch, sổ pos_ngay_sinh_sua. KHÔNG tạo khách mới,
 * KHÔNG lưu số căn cước.
 */
const quyenSuaNgaySinh = checkPermission('sua_ngay_sinh');
const traLoiNgaySinh = (res, l) => res.status(l.status).json({ success: false, error: l.error, code: l.code });
router.put("/:phone/ngay-sinh", authenticate, async (req, res, next) => {
  try {
    const phone = normalizePhone(req.params.phone);
    if (!phone || !isValidPhone(phone)) return traLoiNgaySinh(res, thanLoi('SDT_KHONG_HOP_LE'));
    req.phoneNgaySinh = phone;
    const kh = await queryOne("SELECT ngay_sinh FROM pos_customers WHERE phone = ?", [phone]);
    if (!kh) return traLoiNgaySinh(res, thanLoi('KHACH_KHONG_TON_TAI'));
    if (kh.ngay_sinh == null) return next();   // đang trống: nhân viên nào cũng nhập được
    return quyenSuaNgaySinh(req, res, () => { req.duocSuaNgaySinh = true; next(); });   // đã có: cần quyền riêng
  } catch (err) {
    console.error('Ngày sinh lỗi:', err.message);
    res.status(500).json({ success: false, error: 'Lỗi máy chủ', code: 'LOI_MAY_CHU' });
  }
}, async (req, res) => {
  try {
    const kq = await datNgaySinh({ phone: req.phoneNgaySinh, ngaySinh: (req.body || {}).ngay_sinh, lyDo: (req.body || {}).ly_do,
      nguoi: req.user.username, choPhepSua: req.duocSuaNgaySinh === true });
    if (kq.loi) return traLoiNgaySinh(res, kq.loi);
    res.json({ success: true, phone: req.phoneNgaySinh, ngay_sinh: kq.ngay_sinh });
  } catch (err) {
    console.error('Ngày sinh lỗi:', err.message);
    res.status(500).json({ success: false, error: 'Lỗi máy chủ', code: 'LOI_MAY_CHU' });
  }
});

/**
 * HO-SO-2 — email, giới tính, thông tin xuất hoá đơn (hàm chung utils/hoSoKhach.js với App KH). Xem: mọi nhân viên (như hồ sơ khách); sửa: quyền
 * sửa khách đang có (sua_khach — cùng cửa địa chỉ; QUYEN-RA-1 tách khỏi manage_users). Công tắc hoa_don_hien tắt → không trả `hoa_don`, gửi `hoa_don` → 400 HOA_DON_DANG_TAT.
 * Khách chưa có → 404 (không tạo khách cho ba ô này).
 */
const traHoSo = async (res, phone) => {
  const kh = await queryOne("SELECT email, gioi_tinh FROM pos_customers WHERE phone = ?", [phone]);
  if (!kh) return res.status(404).json({ error: "Không tìm thấy khách hàng", code: "KHACH_KHONG_TON_TAI" });
  const bat = await hoSoKhach.hoaDonBat();
  res.json({ success: true, phone, email: kh.email ?? null, gioi_tinh: kh.gioi_tinh ?? null, hoa_don_hien: bat, ...(bat ? { hoa_don: await hoSoKhach.docHoaDon(phone) } : {}),
    gioi_thieu: await gioiThieu.choQuay(phone) });   // GIOI-THIEU-1 (B3): chỉ xem — quầy không nhập người giới thiệu
};
router.get("/:phone/ho-so", authenticate, async (req, res) => {
  try {
    await traHoSo(res, normalizePhone(req.params.phone));
  } catch (err) {
    loiGhi(res, err);
  }
});
router.put("/:phone/ho-so", authenticate, checkPermission('sua_khach'), async (req, res) => {
  try {
    const phone = normalizePhone(req.params.phone);
    if (!(await queryOne("SELECT id FROM pos_customers WHERE phone = ?", [phone]))) {
      return res.status(404).json({ error: "Không tìm thấy khách hàng", code: "KHACH_KHONG_TON_TAI" });
    }
    const hs = await hoSoKhach.docThanHoSo(req.body || {});
    if (hs.loi) { const t = thanLoiKh(hs.loi); return res.status(t.status).json(t.body); }
    const cot = Object.keys(hs.cot);
    // NHAT-KY-1: email / giới tính / hoá đơn + dòng nhật ký trong MỘT giao dịch (trước: hai câu trần riêng)
    await nhatKy.suaKhach(req, { phone }, async (tx) => {
      if (cot.length) {
        await tx.run(`UPDATE pos_customers SET ${cot.map((c) => `${c} = ?`).join(", ")}, updated_at = ? WHERE phone = ?`, [...cot.map((c) => hs.cot[c]), getNow(), phone]);
      }
      if (hs.hoaDon !== undefined) await hoSoKhach.ghiHoaDon(phone, hs.hoaDon, req.user.username, tx);
    }, { hoaDon: hs.hoaDon !== undefined });
    await traHoSo(res, phone);
  } catch (err) {
    loiGhi(res, err);
  }
});

// ─── SO-DIA-CHI-1: sổ địa chỉ ở quầy — xem (mọi nhân viên), thêm / sửa chữ + ghi chú (sua_khach). KHÔNG có ma_vi_tri trong câu trả (quầy không hiện
// mã làm chữ; không gửi ma_vi_tri riêng — mã DÁN trong chữ thì máy chủ tách làm vị trí, SDC-MA-1), không xoá, không đổi mặc định
// (chủ quán câu 7 — việc của khách trong App). SĐT chưa là khách → 404, không tạo khách.
const idKhach = async (req) => (await queryOne("SELECT id FROM pos_customers WHERE phone = ?", [normalizePhone(req.params.phone)]))?.id ?? null;
const KHONG_KHACH = { error: "Không tìm thấy khách hàng", code: "KHACH_KHONG_TON_TAI" };
const traSo = async (res, khachId, kq, status = 200) => {
  if (kq && kq.loi) { const { code, ...them } = kq.loi; const t = thanLoiKh(code, them); return res.status(t.status).json(t.body); }
  res.status(status).json({ success: true, data: await soDiaChi.dsChoQuay(khachId) });
};
router.get("/:phone/dia-chi", authenticate, async (req, res) => {
  try {
    const id = await idKhach(req);
    if (!id) return res.status(404).json(KHONG_KHACH);
    await traSo(res, id);
  } catch (err) {
    loiGhi(res, err);
  }
});
router.post("/:phone/dia-chi", authenticate, checkPermission('sua_khach'), async (req, res) => {
  try {
    const id = await idKhach(req);
    if (!id) return res.status(404).json(KHONG_KHACH);
    await traSo(res, id, await soDiaChi.them(id, req.body, req.user.username,
      { sauKhi: nhatKy.sauKhiSuaKhach(req, normalizePhone(req.params.phone), 'thêm địa chỉ') }), 201);
  } catch (err) {
    loiGhi(res, err);
  }
});
router.put("/:phone/dia-chi/:id", authenticate, checkPermission('sua_khach'), async (req, res) => {
  try {
    const id = await idKhach(req);
    if (!id) return res.status(404).json(KHONG_KHACH);
    const dc = /^\d{1,9}$/.test(req.params.id) ? Number(req.params.id) : 0;
    await traSo(res, id, await soDiaChi.sua(id, dc, req.body, req.user.username,
      { sauKhi: nhatKy.sauKhiSuaKhach(req, normalizePhone(req.params.phone), 'sửa địa chỉ') }));
  } catch (err) {
    loiGhi(res, err);
  }
});

/**
 * GET /api/pos/v2/customers/:phone — khách / đăng ký; chỉ có ví → khách lẻ; không gì → 404
 */
router.get("/:phone", authenticate, async (req, res) => {
  try {
    const phone = normalizePhone(req.params.phone);
    if (!phone) {
      return res.status(400).json({ error: "SĐT không hợp lệ" });
    }
    const customer = await motKhach(phone);
    if (customer) return res.json(customer);
    const wallet = await queryOne("SELECT * FROM pos_wallets WHERE phone = ?", [phone]);
    if (!wallet) return res.status(404).json({ error: "Không tìm thấy khách hàng" });
    res.json({ phone, source: "pos", is_retail: true, balance: wallet.balance || 0, total_topup: wallet.total_topup || 0,
      total_spent: wallet.total_spent || 0, discount_type: null, discount_value: 0, discount_note: null, address: null, customer_type: null });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/pos/v2/customers/:phone/full — như /:phone + 20 giao dịch ví + 20 đơn gần nhất
 */
router.get("/:phone/full", authenticate, async (req, res) => {
  try {
    const phone = normalizePhone(req.params.phone);
    if (!phone) {
      return res.status(400).json({ error: "SĐT không hợp lệ" });
    }
    let customer = await motKhach(phone);
    if (!customer) {
      const wallet = await queryOne("SELECT balance FROM pos_wallets WHERE phone = ?", [phone]);
      if (!wallet) return res.status(404).json({ error: "Không tìm thấy" });
      customer = { phone, source: "pos", is_retail: true, balance: wallet.balance || 0, discount_type: null, discount_value: 0,
        discount_note: null, address: null, customer_type: null };
    }
    const transactions = await query(
      "SELECT * FROM pos_balance_transactions WHERE customer_phone = ? ORDER BY created_at DESC LIMIT 20",
      [phone],
    );
    // SO-DIA-CHI-1: "▾ Lịch sử đơn" của thẻ khách — thêm giao_ve (tên địa chỉ đã giao về), co_giao (đơn có chuyến giao — gõ tay / đơn cũ không có
    // giao_ve vẫn là đơn giao, soát lần 2) + mon_tom_tat (một câu cho cả trang, không N+1).
    const orders = await query(
      `SELECT o.*, (SELECT c.giao_ve FROM pos_giao_chuyen c WHERE c.order_id = o.id) AS giao_ve,
        EXISTS (SELECT 1 FROM pos_giao_chuyen c WHERE c.order_id = o.id) AS co_giao,
        ${COT_MON_THE('o')}
       FROM pos_orders o WHERE o.customer_phone = ? ORDER BY o.created_at DESC LIMIT 20`,
      [phone],
    );

    res.json({ customer, transactions, orders });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;
