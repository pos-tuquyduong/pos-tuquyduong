/**
 * HD-1 — MỘT cửa dữ liệu hoá đơn: GET /api/pos/hoa-don/:id (nhân viên đăng nhập), CHỈ ĐỌC.
 * Hoá đơn ngay sau thanh toán và in lại đều vẽ từ đây (cùng số; màn hình không tự tính tiền).
 * Mọi số tiền lấy từ cột của pos_orders do POST /orders ghi; ở đây chỉ sắp xếp lại và bảo đảm: giá gốc − các khoản giảm + phí giao = tổng
 * hoá đơn, tổng các dòng thanh toán = tổng hoá đơn (đơn cũ ghi thiếu cột → phần lệch dồn vào cách trả chính).
 * N điểm của mã nhận điểm = CÙNG hàm với /signup-codes/nhan-diem (utils/nhanDiem.js).
 */
const express = require('express');
const { query, queryOne } = require('../database');
const { authenticate } = require('../middleware/auth');
const { getNow, soHdCuaMa } = require('../utils/helpers');   // số in to trên bill = so_hd của cửa App (một hàm)
const { tienTinhDiem, heSoDong, loaiDonTichDiem, tienMoiDiem } = require('../utils/diemThat');
const { docDuLieuNhanDiem, tinhDiemNhanMa } = require('../utils/nhanDiem');
const { docCauHinhNhanDiem, heSoNhapMa } = require('./signup-codes');
const { conHanMa, hetHanMaDon, conHanMaDon } = require('../utils/maBill');   // LAM-TRON-1b · TIEN-THUA-2 (hạn theo đơn)
const { giaoTrenHoaDon } = require('../utils/giaoHang');   // GIAO-1
const { temCuaDon } = require('../utils/temDon');
const { demLanIn } = require('../utils/soHoaDonIn');        // P17: một chỗ đếm số lần in (trạm chốt số này vào lệnh in lại)
const { tongTheoDot } = require('../utils/dotGiam');         // GIAM-DOT-1: dòng "Ưu đãi <tên đợt>"
const { laDonKenh } = require('../kenh/duLieu');            // KENH-1a: đơn sàn — một vị từ (dòng pos_don_kenh, không đọc payment_method)
const { dongHoBill } = require('../ho/duLieu');             // DONVI-1b
const { docComboDon } = require('../utils/combo');   // COMBO-1a / 1b: combo của đơn — MỘT hàm đọc cho bill, tem, chi tiết đơn

const router = express.Router();

// Mục KHÔNG ẩn được khỏi hoá đơn; cài đặt (PUT /settings) từ chối khoá `invoice_an_<mục>`. Client giữ bản sao ở utils/hoaDon.js KHONG_AN.
// Gồm MỌI dòng tiền / thanh toán (ẩn một dòng làm chuỗi giá gốc → tổng và tổng các dòng thanh toán không cân với tổng hoá đơn) và
// các dòng nói tình trạng đơn (huỷ / hoàn, IN LẠI).
const KHONG_AN_DUOC = [
  'ten_quan', 'so_bill', 'lien_khach', 'lien_luu', 'in_lai', 'da_huy', 'da_hoan',
  'gia_goc', 'giam_hang', 'giam_flash', 'giam_ma', 'phi_giao', 'tong',
  'tieu_de_tt', 'tu_tk', 'tu_tk_me', 'ck', 'tm', 'ghi_no', 'dua_tra',
  'tem_in_lai',
  'ct_o', 'ct_tieu_de_mien', 'ct_tieu_de_giam', 'ct_tieu_de_ca_don', 'ct_dong_mien', 'ct_dong_giam',   // CT-1c: chỉ ct_da_xem, ct_khong_diem ẩn được
];

const so = (v) => Math.round(Number(v) || 0);
const cheSdt = (p) => { const s = String(p || '').replace(/\D/g, ''); return s.length >= 7 ? `${s.slice(0, 4)} ••• ${s.slice(-3)}` : s; };

/** Các dòng thanh toán có thật của đơn; tổng luôn bằng tổng hoá đơn. KENH-1a: đơn sàn (dk = dòng pos_don_kenh) → MỘT dòng "san" (sàn thu hộ), không dồn vào tiền mặt. */
function dungThanhToan(o, dk = null) {
  const tong = so(o.total);
  if (dk) return tong > 0 ? [{ loai: 'san', so_tien: tong, ten: dk.kenh_ten }] : [];
  const t = { tien_mat: so(o.cash_amount), chuyen_khoan: so(o.transfer_amount), tai_khoan: so(o.balance_amount), tai_khoan_me: so(o.parent_balance_amount), ghi_no: so(o.debt_amount) };
  let lech = tong - Object.values(t).reduce((s, x) => s + x, 0);
  const chinh = o.payment_method === 'transfer' ? 'chuyen_khoan' : o.payment_method === 'balance' ? 'tai_khoan' : 'tien_mat';
  if (lech > 0) t[chinh] += lech;
  for (const k of ['tien_mat', 'chuyen_khoan']) if (lech < 0) { const bot = Math.min(t[k], -lech); t[k] -= bot; lech += bot; }
  return ['tai_khoan', 'tai_khoan_me', 'chuyen_khoan', 'tien_mat', 'ghi_no'].filter((k) => t[k] > 0).map((k) => ({ loai: k, so_tien: t[k] }));
}

/** Điểm của ĐÚNG đơn này (in lại không đổi theo số dư lúc in): trước − đổi quà + cộng = hiện có. Khách lẻ → null. */
async function dungDiem(o) {
  if (!o.customer_phone) return null;
  // Cộng RÒNG (earn + 'adjust' gắn đơn) — bill không hứa điểm đã bị trừ: đơn rời 'completed' (huỷ / xoá — orders.js truDiemDon; duyệt hoàn), và
  // NAP-1 (chủ quán 07.11) đơn còn 'completed' mà có tiền trả vào tài khoản (sổ ví 'refund' / 'compensation' — CÙNG tập loại với utils/diemThat.js
  // truDiemHoan: đền bù, kết thúc gói, kèm phần trừ ngay sau nhận điểm mã bill). Đơn hoàn tất không có khoản đó: chỉ dòng earn như trước.
  // HOAN-TIEN-2: khoản hoàn có duyệt (pos_hoan_tien — mọi cách) cũng trừ điểm của đơn còn 'completed' (diemThat.truDiemHoan) → bill in lại tính ròng
  const traTK = o.status !== 'completed' || !!(await queryOne(
    "SELECT 1 AS c FROM pos_balance_transactions WHERE order_id = ? AND type IN ('refund', 'compensation') UNION ALL SELECT 1 FROM pos_hoan_tien WHERE order_id = ? LIMIT 1",
    [o.id, o.id]));
  const loaiCong = traTK ? "type IN ('earn', 'adjust')" : "type = 'earn'";
  const cong = so((await queryOne(`SELECT COALESCE(SUM(points), 0) AS n FROM pos_point_transactions WHERE order_id = ? AND customer_phone = ? AND ${loaiCong}`, [o.id, o.customer_phone]))?.n);
  // VOUCHER-2: quà của đơn = grant mang mã ở ô mã (đơn cũ) HOẶC grant đơn đã tiêu (used_order_id — nhiều voucher); mỗi grant đếm một lần.
  const doi = so((await queryOne(
    `SELECT COALESCE(-SUM(t.points), 0) AS n FROM pos_voucher_grants g JOIN pos_point_transactions t ON t.id = g.point_tx_id
      WHERE g.customer_phone = ? AND (g.used_order_id = ? OR UPPER(g.code) = UPPER(?))`, [o.customer_phone, o.id, o.discount_code || '']))?.n);
  const truoc = so((await queryOne(
    `SELECT COALESCE(SUM(points), 0) AS n FROM pos_point_transactions
      WHERE customer_phone = ? AND created_at <= ? AND (order_id IS NULL OR order_id < ?) AND (expires_at IS NULL OR expires_at > ?)`,
    [o.customer_phone, o.created_at, o.id, o.created_at]))?.n);
  return { truoc: truoc + doi, doi_qua: doi, cong, hien_co: truoc + cong };
}

/** Mã in trên bill + số điểm mã sẽ cộng (0 nếu không cộng được / đã dùng / hết hạn). Khách có SĐT → null (mã gắn SĐT, không in ô). */
async function dungMaNhanDiem(o) {
  if (o.customer_phone) return null;
  const m = await queryOne('SELECT code, issued_at, diem_nhan_luc, claimed_at, nhap_luc FROM pos_signup_codes WHERE order_id = ? ORDER BY id LIMIT 1', [o.id]);
  if (!m) return null;
  const ch = await docCauHinhNhanDiem();
  const cfg = {};
  for (const r of await query("SELECT key, value FROM pos_settings WHERE key IN ('signup_enabled')")) cfg[r.key] = r.value;
  // CT-1c: đơn chương trình tắt điểm → không mời "ưu đãi khách mới" (mã vẫn in khi có tiền thừa / tiền trả lại chờ nhận)
  const ctTatDiem = await queryOne('SELECT 1 AS co FROM pos_don_ct WHERE order_id = ? AND COALESCE(tich_diem, 0) = 0', [o.id]);
  const uuDai = !ctTatDiem && (cfg.signup_enabled === 'true' || cfg.signup_enabled === '1');
  // LAM-TRON-1b: MỘT vị từ hạn với cửa nhập mã. TIEN-THUA-2: đơn bấm "không đủ tiền trả lại" → hạn theo đơn (N ngày) cho điểm + tiền; ưu đãi khách mới
  // (/claim — cửa riêng, không đổi) giữ hạn giờ in + hanGio.
  const conHan = conHanMaDon(o, m.issued_at, ch.hanGio, getNow());
  const conHanUuDai = conHanMa(m.issued_at, ch.hanGio, getNow());
  // Đơn phải hoàn tất + đã thu (cùng danh sách trắng với signup-codes.js kiemDonCuaMa). Mỗi loại ưu đãi có cột "đã dùng" và hạn RIÊNG,
  // đúng như đường dùng nó: điểm = diem_nhan_luc / nhap_luc (cửa nhập mã App) + hạn cấu hình; ưu đãi khách mới (/claim) = claimed_at + CÙNG hạn.
  const donHopLe = o.status === 'completed' && o.payment_status === 'paid';
  const dungDuocDiem = donHopLe && !m.diem_nhan_luc && !m.nhap_luc && conHan;
  const dungDuocUuDai = donHopLe && !m.claimed_at && conHanUuDai;
  let diem = 0;
  if (dungDuocDiem) {
    // S6: CÙNG hệ số cửa nhập mã (nhân điểm tắt → ×1). Bill không biết ai sẽ nhập → hứa như người nhận lần đầu.
    const { loy, daCong } = await docDuLieuNhanDiem(o.id);
    const kq = tinhDiemNhanMa({ don: o, tienDiem: tienTinhDiem(o), ch: { ...ch, heSo: heSoNhapMa(ch, false).heSo }, loy, daCong });
    diem = kq.loi ? 0 : kq.diemCong;
  }
  // LAM-TRON-1: tiền thừa chờ nhận (vãng lai tròn lên) còn hạn → ô mã LUÔN in (kể cả nhân điểm tắt); cùng hạn mã bill
  const tienThua = o.tien_le_trang_thai === 'cho' && o.status === 'completed' && conHan ? so(o.lam_tron) : 0;
  // TIEN-THUA-2: tiền trả lại khách để lại, còn chờ + còn hạn → ô mã LUÔN in (như tiền thừa làm tròn)
  const tienThoi = o.tien_thoi_trang_thai === 'cho' && o.status === 'completed' && conHan ? so(o.tien_thoi) : 0;
  return { ma: m.code, diem, uu_dai: uuDai && dungDuocUuDai, han_gio: ch.hanGio, han_gio_uu_dai: ch.hanGio, het_han_luc: hetHanMaDon(o, m.issued_at, ch.hanGio),
    ...(tienThua > 0 ? { tien_thua: tienThua } : {}), ...(tienThoi > 0 ? { tien_thoi: tienThoi } : {}) };
}

/** LAM-TRON-1: khối làm tròn tiền mặt của đơn (chỉ khi lam_tron ≠ 0 — đơn khác giữ y bố cục cũ). thanh_toan = tổng + làm tròn (số khách thật trả);
 *  so_du_vi_sau = số dư sau dòng ví 'tien_le' của đơn (in lại không đổi theo số dư lúc in). */
async function dungLamTron(o) {
  const lt = so(o.lam_tron);
  if (!lt) return null;
  const vi = o.tien_le_trang_thai === 'vao_vi' && o.customer_phone ? await queryOne(
    "SELECT balance_after FROM pos_balance_transactions WHERE order_id = ? AND type = 'tien_le' AND amount > 0 ORDER BY id LIMIT 1", [o.id]) : null;
  return { so_tien: lt, thanh_toan: so(o.total) + lt, trang_thai: o.tien_le_trang_thai || null, ...(vi ? { so_du_vi_sau: so(vi.balance_after) } : {}),
    ...(o.tien_le_trang_thai === 'cho' ? { han_gio: (await docCauHinhNhanDiem()).hanGio } : {}) };
}

/** TIEN-THUA-2: khối tiền trả lại khách để lại (CHỈ đơn bấm nút — đơn khác giữ y bố cục cũ). vao_vi → so_du_vi_sau = số dư sau dòng ví 'tien_thua' của
 *  đơn (in lại không đổi theo số dư lúc in); cho → het_han (giờ VN, ghi theo đơn). */
async function dungTienThoi(o) {
  const x = so(o.tien_thoi);
  if (!x || !o.tien_thoi_trang_thai) return null;
  const vi = o.tien_thoi_trang_thai === 'vao_vi' && o.customer_phone ? await queryOne(
    "SELECT balance_after FROM pos_balance_transactions WHERE order_id = ? AND type = 'tien_thua' AND amount > 0 ORDER BY id LIMIT 1", [o.id]) : null;
  return { so_tien: x, trang_thai: o.tien_thoi_trang_thai, ...(vi ? { so_du_vi_sau: so(vi.balance_after) } : {}),
    ...(o.tien_thoi_trang_thai === 'cho' && o.tien_thoi_het_han ? { het_han: o.tien_thoi_het_han } : {}) };
}

/** Các khoản giảm của MỘT đơn (dòng pos_orders): hoá đơn và tóm tắt đơn của App KH (utils/donApp.js) cùng gọi hàm này.
 *  Khoản giảm bằng mã / quà suy ra từ tổng: giá gốc − hạng − Flash + phí giao − tổng (đơn cũ ghi cột `discount` không thống nhất). */
function tinhGiam(o) {
  const giamHang = so(o.tier_discount);
  const giamFlash = so(o.flash_discount);
  const giamDot = so(o.giam_dot);   // GIAM-DOT-1: đợt tách riêng — không lẫn vào giảm mã
  const giamCt = so(o.giam_ct);   // CT-1b: chương trình đặc biệt tách riêng — không lẫn vào giảm mã (dòng bill "Chương trình <tên>")
  const giamMa = Math.max(0, so(o.subtotal) - giamHang - giamFlash - giamDot - giamCt + so(o.shipping_fee) - so(o.total));
  return { giamHang, giamFlash, giamDot, giamCt, giamMa, tong: giamHang + giamFlash + giamDot + giamCt + giamMa };
}

/** Dữ liệu hoá đơn của MỘT đơn (dòng pos_orders). Quầy (GET /:id) và App KH (utils/dongHoaDon.js) cùng gọi hàm này. */
async function dungHoaDon(o) {
  const st = {};
  for (const r of await query("SELECT key, value FROM pos_settings WHERE key IN ('store_name','store_address','store_phone','loyalty_enabled','loyalty_earn_per_amount')")) st[r.key] = r.value;
  const items = await query('SELECT * FROM pos_order_items WHERE order_id = ? ORDER BY id', [o.id]);
  const gocTong = so(o.subtotal);
  const tongDon = so(o.total);
  // % hạng THẬT đã giảm lúc bán, suy từ giá đã lưu của từng dòng (không lấy % hiện tại của hạng: hạng có thể đã đổi, món nhóm đặc biệt bỏ qua thẻ).
  // Mọi dòng có giảm cùng một % → số đó; các dòng khác % hoặc không dòng nào giảm → null (bill chỉ in tên hạng, không kèm %).
  // TOPPING-1: % hạng suy từ dòng LY (dòng topping làm tròn riêng có thể lệch 1 % — không làm mất % trên bill).
  // GIAM-DOT-1: dòng có đợt — tier_unit_price là giá CUỐI, % hạng tính trên giá đợt; dòng chỉ đợt (không hạng) không có % hạng.
  const nenHang = (m) => so(m.gia_ct ?? m.dot_unit_price ?? m.unit_price);   // CT-1b: đơn chương trình — % hạng tính trên giá chương trình
  const phanTramDong = items.filter((m) => m.dong_cha_id == null && m.tier_unit_price != null && so(m.tier_unit_price) < nenHang(m)).map((m) => Math.round((nenHang(m) - so(m.tier_unit_price)) * 100 / nenHang(m)));
  const phanTramHang = phanTramDong.length && phanTramDong.every((p) => p === phanTramDong[0]) ? phanTramDong[0] : null;
  const { giamHang, giamFlash, giamMa, giamCt } = tinhGiam(o);
  // CT-1b: đơn chương trình — chữ LÚC BÁN đọc từ sổ pos_don_ct (đổi tên / xoá chương trình sau không đổi bill in lại). Đơn thường: không có khối này.
  const dct = await queryOne('SELECT ten_ct, ten_nguoi, giay_to, giam_pt, nv, tien_mien, tien_giam, tich_diem, da_xem_giay_to FROM pos_don_ct WHERE order_id = ?', [o.id]);
  // COMBO-1a: mỗi combo một mục — chữ + giá LÚC BÁN từ sổ pos_don_combo (đổi tên / giá combo sau không đổi bill in lại). Đơn không combo: không có khối này.
  const combo = await docComboDon({ query }, o.id);
  // VOUCHER-2: từng voucher món của đơn (grant đã tiêu) + giảm phí giao (giam_ship; cột shipping_fee là phần khách trả) — CHỈ THÊM để xem.
  // giam_ma / phi_giao GIỮ nghĩa cũ (giam_ma gồm voucher, phi_giao = phần khách trả); tờ (client/src/utils/hoaDon.js) tách dòng voucher + phí giao gốc (Q14).
  // Voucher ở ô mã (discount_code — đơn kiểu cũ) giữ nguyên trong giảm mã như trước, không tách dòng.
  const vouchers = (await query(`SELECT g.code AS ma, g.so_tien_giam AS so_tien FROM pos_voucher_grants g
    JOIN pos_discount_codes d ON UPPER(d.code) = UPPER(g.code) WHERE g.used_order_id = ? AND COALESCE(d.giam_ship, 0) = 0
      AND UPPER(g.code) <> UPPER(?) ORDER BY g.id`, [o.id, o.discount_code || '']))
    .filter((v) => so(v.so_tien) > 0).map((v) => ({ ma: v.ma, so_tien: so(v.so_tien) }));
  const giamShip = so(o.giam_ship);
  const phiGiao = so(o.shipping_fee);
  const soLan = await demLanIn(o.id);
  const dot = tongTheoDot(items);
  const dk = await laDonKenh({ queryOne }, o.id);   // KENH-1a: khối `kenh` CHỈ có ở đơn sàn — đơn khác (và App KH) giữ y bố cục cũ
  const lamTron = await dungLamTron(o);   // LAM-TRON-1: khối `lam_tron` CHỈ khi đơn có làm tròn tiền mặt
  const tienThoi = await dungTienThoi(o);   // TIEN-THUA-2: khối `tien_thoi` CHỈ khi đơn bấm "không đủ tiền trả lại"
  // DIEM-HESO-3 (5B): nhãn ×k cạnh tên món CHỈ khi đơn có tích điểm — công tắc đọc CÙNG hàm với lúc bán (tienMoiDiem) + CÙNG vị từ
  // loaiDonTichDiem (không Giờ vàng / Flash). Đơn không SĐT vẫn in (điểm nhận qua mã bill). Đơn nạp / gift / sàn: dòng không mang hệ số > 1
  // (tich_diem NULL / 0) nên không cần cờ riêng.
  // Giới hạn: công tắc đọc LÚC IN — chủ quán tắt tích điểm thì tờ in lại của đơn cũ không còn nhãn (chữ in, không đổi điểm đã cộng).
  const inHeSo = tienMoiDiem(st) != null && loaiDonTichDiem({ flash: so(o.flash_discount) }) && !(dct && !so(dct.tich_diem));   // CT-1b: chương trình tắt điểm → không nhãn ×k

  return {
    quan: { ten: st.store_name || '', dia_chi: st.store_address || '', sdt: st.store_phone || '' },
    don: { id: o.id, code: o.code, so_bill: soHdCuaMa(o.code), gio: o.created_at, nhan_vien: o.created_by || '', trang_thai: o.status, thanh_toan_trang_thai: o.payment_status,
      ma_gd: o.ma_gd || null },   // CK-NOIDUNG-1: mã giao dịch ngân hàng (dòng "Mã GD")
    khach: {
      ten: o.customer_name || 'Khách lẻ', sdt_che: cheSdt(o.customer_phone), la_khach_le: !o.customer_phone,
      hang: o.customer_tier || null, phan_tram: o.customer_tier ? phanTramHang : null,
    },
    mon: items.map((m) => {
      const sl = so(m.quantity);
      const goc = so(m.unit_price);
      const hang = m.tier_unit_price != null && so(m.tier_unit_price) < goc ? so(m.tier_unit_price) : null;
      // TOPPING-1: dòng topping → topping_cua = vị trí dòng ly trong mon[], so_phan = phần / ly (số lượng ÷ số ly của cha). Dòng thường không có hai khoá này.
      const cha = m.dong_cha_id != null ? items.findIndex((x) => Number(x.id) === Number(m.dong_cha_id)) : -1;
      return {
        so_luong: sl, ten: m.product_name, ghi_chu: m.notes || '', gia_goc: goc, gia_hang: hang,
        thanh_tien_goc: goc * sl, thanh_tien: (hang ?? goc) * sl,
        ...(cha >= 0 ? { topping_cua: cha, so_phan: Math.round(sl / Math.max(1, so(items[cha].quantity))) } : {}),
        // DIEM-HESO-3: hệ số áp dụng (đã gồm đợt) — đúng số ghi ở tich_diem; dòng 0đ (lấy từ gói — cột from_package không lưu) không sinh điểm → không nhãn
        ...(inHeSo && goc > 0 && heSoDong(m) > 1 ? { he_so_diem: heSoDong(m) } : {}),
        // CT-1b: giá + phần chương trình của dòng. CT-1c: thanh_tien_ct = số dòng in trên bill quầy (thanh_tien giữ nghĩa cũ — bill trong App đọc nó)
        ...(m.gia_ct != null ? { gia_ct: so(m.gia_ct), ct_phan: m.ct_phan, thanh_tien_ct: (hang ?? so(m.gia_ct)) * sl } : {}),
        ...(m.combo_so != null ? { combo_so: so(m.combo_so) } : {}),   // COMBO-1a: dòng thuộc combo số mấy (bill / tem gom ở 1b)
      };
    }),
    tien: { gia_goc: gocTong, ...(dot.length ? { dot } : {}), giam_hang: giamHang, giam_flash: giamFlash, giam_ma: giamMa, ma_giam: o.discount_code || null,   // GIAM-DOT-1: dot[] chỉ khi có
      // VOUCHER-2: hai trường mới CHỈ có khi đơn dùng voucher / voucher ship — đơn không voucher giữ y bố cục cũ (K5).
      ...(vouchers.length ? { vouchers } : {}), phi_giao: phiGiao, ...(giamShip ? { giam_ship: giamShip } : {}), ...(dct ? { giam_ct: giamCt } : {}), tong: tongDon },
    thanh_toan: dungThanhToan(o, dk),
    khach_dua: o.payment_method === 'cash' ? so(o.cash_received) : 0,
    tra_lai: o.payment_method === 'cash' ? so(o.change_amount) : 0,
    diem: await dungDiem(o),
    ma_nhan_diem: await dungMaNhanDiem(o),
    so_lan_in: soLan,
    giao: await giaoTrenHoaDon(o.id),   // GIAO-1: đơn giao → dòng "GIAO HÀNG: <địa chỉ>"; không giao → null
    ...(dk ? { kenh: khoiKenh(dk, items, combo) } : {}),
    ...(lamTron ? { lam_tron: lamTron } : {}),
    ...(combo.length ? { combo } : {}),
    ...(tienThoi ? { tien_thoi: tienThoi } : {}),
    ...(dct ? { chuong_trinh: { ten: dct.ten_ct, ten_nguoi: dct.ten_nguoi, giay_to: dct.giay_to, nv: dct.nv, da_xem: !!so(dct.da_xem_giay_to),
      so_mien: items.filter((m) => m.ct_phan === 'mien' && m.dong_cha_id == null).reduce((t, m) => t + so(m.quantity), 0), pt: so(dct.giam_pt),   // so_mien: số món THẬT được miễn của đơn
      tien_mien: so(dct.tien_mien), tien_giam: so(dct.tien_giam), giam: giamCt, tich_diem: !!so(dct.tich_diem) } } : {}),   // tich_diem: tờ in chọn khối điểm / "không tích điểm"
  };
}

/** KENH-1a: khối đơn sàn cho bill gắn túi + bill nội bộ. SỐ TIỀN và % là số chụp lúc bán (pos_don_kenh); tên / tiền tố / màu kênh đọc từ pos_kenh
 *  HIỆN TẠI (đổi tiền tố thì tờ in lại của đơn cũ mang tiền tố mới). Ô số = tiền tố + 10 ký tự cuối mã sàn chuẩn (Q6). */
function khoiKenh(dk, items, combo) {
  // COMBO-1d: combo sửa giá = MỘT dòng (giá kênh cũ → giá mới của cả combo, chưa gồm topping), không liệt kê từng món bên trong
  const dongSua = new Map();
  for (const m of items.filter((x) => x.sua_gia_boi != null)) {
    const khoa = m.combo_so != null ? `c${m.combo_so}` : m.id;
    const d = dongSua.get(khoa) || { ten: m.combo_so != null ? combo.find((c) => c.so === so(m.combo_so))?.ten || 'Combo' : m.product_name, gia_kenh: 0, gia: 0, nguoi: m.sua_gia_boi };
    d.gia_kenh += so(m.gia_kenh); d.gia += so(m.unit_price);
    dongSua.set(khoa, d);
  }
  return {
    ten: dk.kenh_ten, tien_to: dk.tien_to, mau: dk.mau, ma_san: dk.ma_san, o_so: `${dk.tien_to} ${String(dk.ma_san_chuan).slice(-10)}`,
    ten_khach: dk.ten_khach || null, tong_gia_kenh: so(dk.tong_gia_kenh), giam_quan: so(dk.giam_quan), phi_pn: so(dk.phi_pn), thue_pn: so(dk.thue_pn),
    phi: so(dk.phi), thue: so(dk.thue), du_kien_ve: so(dk.du_kien_ve),
    dong_sua: [...dongSua.values()],
  };
}

/** DONVI-1b: bill của QUẦY (màn, in, in lại, trạm in) = dungHoaDon + dòng hộ kinh doanh theo hộ của ĐƠN khi chủ quán bật công tắc. Bill trong App KH gọi
 *  thẳng dungHoaDon — không có dòng này. */
async function hoaDonCuaQuay(o) {
  const hd = await dungHoaDon(o);
  const dongHo = await dongHoBill({ query }, o.ho_id);
  if (dongHo) hd.quan.dong_ho = dongHo;
  hd.tem = await temCuaDon(o, hd);   // TEM-LY-2: tên gọi + cách nhận trên tem ly — chỉ hoá đơn của quầy
  return hd;
}

router.get('/:id', authenticate, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const o = /^[1-9]\d{0,14}$/.test(req.params.id) && Number.isSafeInteger(id) ? await queryOne('SELECT * FROM pos_orders WHERE id = ?', [id]) : null;
    if (!o) return res.status(404).json({ error: 'Không tìm thấy đơn hàng', code: 'KHONG_THAY_DON' });
    res.json({ success: true, hoa_don: await hoaDonCuaQuay(o) });
  } catch (err) {
    console.error('hoa-don error:', err.message);
    res.status(500).json({ error: 'Lỗi máy chủ, thử lại sau', code: 'LOI_MAY_CHU' });
  }
});

module.exports = router;
module.exports.KHONG_AN_DUOC = KHONG_AN_DUOC;
module.exports.dungHoaDon = dungHoaDon;
module.exports.hoaDonCuaQuay = hoaDonCuaQuay;
module.exports.dungMaNhanDiem = dungMaNhanDiem;   // LAM-TRON-1b: tờ dự phòng (POST /orders) dùng CÙNG vị từ ô mã
module.exports.dungThanhToan = dungThanhToan;
module.exports.tinhGiam = tinhGiam;
