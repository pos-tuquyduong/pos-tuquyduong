/**
 * XOA-TK-1 — khách tự xoá tài khoản trên App (Apple 5.1.1). ẨN DANH HOÁ, KHÔNG xoá sổ (chủ quán 29.11 6a + 01.12 "1a 2a 3a"):
 * - SĐT P của khách được thay bằng khoá K = `XOA-<id>` ở MỌI bảng (BANG_AN_DANH, CHU_TU_DO, câu riêng ở anDanh), tên → "Khách đã xoá #<id>",
 *   địa chỉ / ngày sinh / email / mật khẩu / PIN / mã QR / ghi chú cá nhân xoá trắng; mã đăng nhập + lượt thử của P xoá. Số tiền, điểm, ngày giờ,
 *   mã đơn KHÔNG đổi. Bản chép `_sao_luu_<NNN>_<bảng>` của bước nâng cấp (mọi bảng ở trên, kể cả câu riêng: giao, màn khách, mã đăng nhập) cũng được
 *   ẩn danh (cột nào còn).
 * - Thứ sẽ MẤT (không hoàn): số dư ví (tiền nạp + thưởng nạp + quà chào mừng còn hạn — quà đã hết hạn chốt dòng `qua_het_han` TRƯỚC) → MỘT dòng sổ
 *   ví `xoa_tai_khoan` = −số dư, đủ ba ngăn (qua ghiVi); điểm còn hạn → dòng `expire` mỗi nhóm hạn (tổng luôn 0, kể cả sau khi nhóm khác hết hạn);
 *   voucher chưa dùng → `huy`; phiếu quà hiện vật chưa nhận → `huy`, quà về kho (không hoàn điểm); gói trả trước còn → kết thúc (ketThucGoi); thẻ
 *   hạng còn hạn → thu hồi.
 * - Tất cả trong MỘT giao dịch; chặn B1 (đơn / phiên / chuyến giao / yêu cầu hoàn đang làm, ví gia đình) viết NGAY trong câu đổi pos_customers
 *   (changes = 0 → rollback). Tăng phien_so trong cùng câu → mọi token App của khách 401 (middleware/khachAuth.js).
 * - Nhật ký pos_xoa_tai_khoan (bước 046) chỉ giữ id + số đã bỏ — KHÔNG SĐT / tên. Khôi phục sao lưu cũ → chayLaiAnDanh (backup.js).
 * - XOA-TB-1: máy nhận thông báo (tb_thiet_bi theo khach_id + bản chép) xoá HẲN, cùng giao dịch, sau câu chặn. tb_thiet_bi không khôi phục bằng file
 *   (backup.js BANG_KHONG_KHOI_PHUC) → chayLaiAnDanh không cần đụng. THONG-BAO-KM-2 (B11): hộp tin tb_km_nhan cùng chỗ — khôi phục bỏ qua trang
 *   tin ưu đãi (backup.js BANG_TIN_KM) nên cũng không cần chayLaiAnDanh.
 * SĐT mới cùng số đăng ký lại = khách MỚI: pos_customers.phone UNIQUE không vướng (bản cũ đã là K).
 */
const { query, queryOne, beginTransaction } = require('../database');
const { getNow, isValidPhone, TIEN_TO_XOA_TK } = require('./helpers');
const { BALANCE_SQL } = require('./diemKhach');   // MỘT vị từ "điểm còn hạn" với /diem
const { ghiVi, chotQuaHetHan } = require('../routes/wallets');
const { hanCacHang } = require('./membershipStatus');
const { DK_GOI_CON_DUNG, ketThucGoi } = require('../routes/packages');
const { ghiDongThe } = require('../routes/membership');
const { soTienHoanGoi } = require('./tienDaTra');

const KHOA_CONG_TAC = 'kh_cho_xoa_tai_khoan';   // pos_settings: '0' = tắt (hai cửa App 404); thiếu / khác = bật (mặc định BẬT)
const TIEN_TO = TIEN_TO_XOA_TK;   // một chỗ — utils/helpers.js (cùng vị từ coTaiKhoan)
const LY_DO = 'khách tự xoá tài khoản';
const NGUOI = 'app_kh';
const khoaAnDanh = (id) => `${TIEN_TO}${id}`;
const tenAnDanh = (id) => `Khách đã xoá #${id}`;

// Cột cá nhân của pos_customers xoá trắng (NULL). pin_sai NOT NULL → 0 ở câu riêng.
const COT_XOA_KHACH = ['notes', 'relationship', 'qr_code', 'pin_code', 'email', 'password', 'address', 'xung_ho', 'ngay_sinh', 'mat_khau_bam',
  'pin_khoa_den', 'discount_note', 'requested_product', 'sx_group_name', 'sx_product', 'gioi_tinh', 'ma_gioi_thieu'];   // HO-SO-2 · GIOI-THIEU-1 (mã cũ không mời được nữa)

// Bảng ánh xạ — MỘT câu UPDATE mỗi bảng cho dòng có SĐT = P ở một cột `sdt`. `sdt[0]` là cột "của khách": ten / xoa / rong / json chỉ đổi khi cột
// này = P (dòng mà P chỉ là ví mẹ thì tên là của con — giữ). json: [cột, [[đường, giá trị]]] — 'TEN' = tên ẩn danh; json_replace không tạo khoá thiếu.
const BANG_AN_DANH = [
  // bảng thật: dòng của khách đã đổi bằng câu riêng (chặn B1) — câu này chỉ còn bắt parent_phone = P (khôi phục file cũ) và bản _sao_luu_
  { bang: 'pos_customers', sdt: ['phone', 'parent_phone'], ten: ['name'], xoa: COT_XOA_KHACH },
  { bang: 'pos_wallets', sdt: ['phone'] },
  { bang: 'pos_balance_transactions', sdt: ['customer_phone'], ten: ['customer_name'] },
  { bang: 'pos_point_transactions', sdt: ['customer_phone'] },
  { bang: 'pos_voucher_grants', sdt: ['customer_phone'] },
  { bang: 'pos_promotion_usage', sdt: ['customer_phone'] },
  { bang: 'pos_customer_packages', sdt: ['customer_phone'] },
  { bang: 'pos_membership_purchases', sdt: ['customer_phone'] },
  { bang: 'pos_refund_requests', sdt: ['customer_phone'] },
  { bang: 'pos_orders', sdt: ['customer_phone', 'parent_phone'], ten: ['customer_name'] },
  { bang: 'pos_don_ct', sdt: ['sdt'] },   // CT-1b: sổ lượt chương trình theo SĐT
  { bang: 'pos_damage_logs', sdt: ['customer_phone'], ten: ['customer_name'] },
  { bang: 'pos_registrations', sdt: ['phone', 'parent_phone'], ten: ['name'], xoa: ['notes', 'relationship', 'requested_product'] },
  { bang: 'pos_signup_codes', sdt: ['order_customer_phone', 'claimed_phone', 'diem_nhan_phone', 'nhap_phone'] },   // LAM-TRON-1b (S2): người nhập mã App
  { bang: 'pos_phien_thanh_toan', sdt: ['phone', 'phone_me'],
    json: ['than', [['$.customer_name', 'TEN'], ['$.giao.ten', ''], ['$.giao.sdt', ''], ['$.giao.ghi_chu', null]]] },
  { bang: 'pos_don_app', sdt: ['phone'], json: ['than', [['$.giao.dia_chi', '']]] },
  { bang: 'pos_ngay_sinh_sua', sdt: ['phone'], xoa: ['cu', 'ly_do'], rong: ['moi'] },
  { bang: 'pos_nhat_ky_pin', sdt: ['phone'] },
  { bang: 'pos_nhat_ky_hoat_dong', sdt: ['khach_sdt'] },   // NHAT-KY-1: dòng sửa thông tin khách (chỉ tên ô, không giá trị — Q2)
  { bang: 'pos_hoan_tien', sdt: ['khach_sdt'], xoa: ['tai_khoan'] },   // HOAN-TIEN-2: SĐT + số tài khoản ngân hàng khách nhận hoàn CK
  // HOAN-TIEN-2 (soát vòng 1): yêu cầu (mọi loại) mang SĐT khách; yêu cầu hoàn CK chép số tài khoản vào du_lieu.tai_khoan → null
  { bang: 'pos_yeu_cau', sdt: ['khach_sdt'], json: ['du_lieu', [['$.tai_khoan', null]]] },
  { bang: 'pos_doi_qua', sdt: ['customer_phone'] },   // DOI-DIEM-1 phiếu đổi quà (dòng hoan_qua cùng SĐT với phiếu — bất biến B5)
  { bang: 'pos_gioi_thieu', sdt: ['duoc_moi', 'nguoi_moi'] },   // GIOI-THIEU-1: khách là người được mời / người mời
  { bang: 'pos_gift_card', sdt: ['mua_sdt', 'nhap_sdt'] },   // QUA-TANG-1: người mua / người nhập — trạng thái thẻ KHÔNG đổi (## Câu hỏi Q12)
];
// Chữ tự do có thể chứa SĐT (ghi chú, nhật ký, thân JSON, sự kiện ngân hàng — chủ quán Q8: chỉ thay SĐT, giữ phần còn lại) — REPLACE(P → K) dòng có P.
const CHU_TU_DO = {
  pos_balance_transactions: ['notes'], pos_point_transactions: ['reason'], pos_customer_packages: ['notes'],
  pos_refund_requests: ['reason', 'rejection_reason'], pos_orders: ['notes', 'cancelled_reason', 'discount_reason'], pos_order_items: ['notes'],
  pos_damage_logs: ['reason_note'], pos_phien_thanh_toan: ['than', 'noi_dung'], pos_don_app: ['than'], pos_nhat_ky_pin: ['ly_do'],
  pos_promotions: ['applicable_customers'], pos_discount_codes: ['notes'], pos_sync_logs: ['details'], pos_order_log: ['noi_dung', 'chi_tiet'],
  pos_payos_su_kien: ['du_lieu'], pos_hoan_tien_mat: ['ly_do'], pos_doi_soat_ghi: ['ghi_chu'], pos_export_logs: ['notes'],
  pos_gift_card: ['huy_ly_do'], pos_yeu_cau: ['ly_do', 'ly_do_tu_choi'],   // HOAN-TIEN-2
  pos_kenh_chuyen: ['ghi_chu'],   // KENH-1b: ghi chú sổ "sàn đã chuyển" (chữ tự do — cùng khuôn pos_doi_soat_ghi)
  pos_tien_ve_xu_ly: ['ghi_chu'],   // DOISOAT-XULY-1: ghi chú "đã xử lý" tiền về (chữ tự do — có thể ghi SĐT khách)
  pos_khoa_khach: ['ly_do'],   // KHOA-KH-1: lý do khoá / mở do chủ quán gõ (chữ tự do — có thể ghi SĐT khách)
};
// Bảng có câu riêng trong anDanh (không theo khuôn trên) — kể vào đây để khôi phục biết trang nào mang dữ liệu khách.
const BANG_RIENG = ['pos_customers', 'pos_giao_chuyen', 'pos_giao_bao_phi', 'pos_man_khach_quay', 'pos_kh_ma_dang_nhap', 'pos_kh_lan_thu', 'pos_khach_hoa_don',
  'pos_khach_dia_chi'];   // SO-DIA-CHI-1: sổ địa chỉ (theo khach_id)
const BANG_CO_KHACH = new Set([...BANG_AN_DANH.map((b) => b.bang), ...Object.keys(CHU_TU_DO), ...BANG_RIENG]);

// ── B1: MỘT vị từ "còn việc đang làm" + MỘT vị từ "ví gia đình" cho xem trước, chặn trước và câu ghi (đếm; 0 = không chặn) ──
// Phiên thanh toán đang chờ (quầy / App, cả phần ví mẹ) · đơn App đã trả mà quầy chưa xong, đơn chưa huỷ — CÙNG JOIN + vị từ màn quầy (donApp.js dsQuay,
// DON_CON — hằng không xuất, file Cấm sửa): đơn quầy không thấy thì không chặn · chuyến giao chưa kết thúc ·
// yêu cầu hoàn đang chờ duyệt (chủ quán Q7).
const SQL_DANG_LAM = `(SELECT COUNT(*) FROM pos_phien_thanh_toan WHERE trang_thai = 'cho' AND het_han > ? AND (phone = ? OR phone_me = ?))
  + (SELECT COUNT(*) FROM pos_don_app a JOIN pos_phien_thanh_toan p ON p.id = a.phien_id JOIN pos_orders o ON o.id = p.order_id
      WHERE a.phone = ? AND p.trang_thai = 'da_thu' AND o.status NOT IN ('cancelled', 'refunded') AND a.tien_trinh_quay <> 'xong')
  + (SELECT COUNT(*) FROM pos_giao_chuyen c JOIN pos_orders o ON o.id = c.order_id
      WHERE o.customer_phone = ? AND c.trang_thai NOT IN ('xong', 'huy', 'da_dong'))
  + (SELECT COUNT(*) FROM pos_refund_requests WHERE customer_phone = ? AND status = 'pending')
  + (SELECT COUNT(*) FROM pos_yeu_cau WHERE khach_sdt = ? AND loai = 'hoan_tien' AND trang_thai = 'cho' AND het_han > ?)`;   // HOAN-TIEN-2: cùng Q7 — yêu cầu hoàn đang chờ
const thamDangLam = (p, now) => [now, p, p, p, p, p, p, now];
// XOA-TB-1: MỘT vị từ "phiếu quà hiện vật sẽ huỷ khi xoá" (tham số: SĐT) cho xem trước (tinhTrang) và câu huỷ (boGiaTri).
const DK_QUA_CHO_NHAN = "customer_phone = ? AND loai = 'hien_vat' AND trang_thai = 'chua_nhan' AND hoan_luc IS NULL";
// Đang dùng ví người khác (parent_phone của chính khách) hoặc là chủ ví gia đình (khách khác trỏ parent_phone về P).
const SQL_GIA_DINH = `(SELECT COUNT(*) FROM pos_customers WHERE id = ? AND COALESCE(parent_phone, '') <> '')
  + (SELECT COUNT(*) FROM pos_customers WHERE parent_phone = ?)`;

/** Công tắc (A3): '0' = tắt. Đọc mỗi lần gọi. */
async function dangBat() {
  const r = await queryOne('SELECT value FROM pos_settings WHERE key = ?', [KHOA_CONG_TAC]);
  return String(r?.value ?? '1') !== '0';
}

/** Xem trước phần riêng của việc xoá: gói còn + đếm việc đang làm + phiếu quà chờ nhận + mã chặn. kh = hàng pos_customers. */
async function tinhTrang(kh) {
  const now = getNow();
  const [dem, goi] = await Promise.all([
    queryOne(`SELECT (${SQL_DANG_LAM}) AS dang_lam, (${SQL_GIA_DINH}) AS gia_dinh, (SELECT COUNT(*) FROM pos_doi_qua WHERE ${DK_QUA_CHO_NHAN}) AS qua_cho`,
      [...thamDangLam(kh.phone, now), kh.id, kh.phone, kh.phone]),
    query(`SELECT p.name AS ten, cp.total_qty - COALESCE(cp.delivered_qty, 0) AS con_lai FROM pos_customer_packages cp
      LEFT JOIN pos_packages p ON p.id = cp.package_id WHERE cp.customer_phone = ? AND ${DK_GOI_CON_DUNG('cp')} ORDER BY cp.id`, [kh.phone]),
  ]);
  const dangLam = Number(dem.dang_lam), giaDinh = Number(dem.gia_dinh);
  return { goi: goi.map((g) => ({ ten: g.ten, con_lai: Number(g.con_lai) })), dangLam, quaCho: Number(dem.qua_cho),
    chan: giaDinh > 0 ? 'TK_GIA_DINH' : dangLam > 0 ? 'CON_DON_DANG_LAM' : null };
}

// ── Ẩn danh: dựng câu theo cột CÓ THẬT của bảng (bản _sao_luu_ có thể thiếu cột) ──
/** Bản chép của bước nâng cấp → [[tên bản chép, bảng gốc]] (khuôn themCot: _sao_luu_<NNN>_<bảng>). */
const bangChepCua = async (tx) => (await tx.query("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '\\_sao\\_luu\\_%' ESCAPE '\\'"))
  .map((r) => [r.name, r.name.replace(/^_sao_luu_\d+_/, '')]);
async function cotCua(tx, bang) {
  return new Set((await tx.query(`PRAGMA table_info(${bang})`)).map((c) => c.name));
}

/** Câu UPDATE của một mục BANG_AN_DANH trên bảng `ten` (bảng thật hoặc bản chép). Không cột SĐT nào → null. */
function cauAnh(muc, ten, co, p, k, t) {
  const sdt = muc.sdt.filter((c) => co.has(c));
  if (!sdt.length || !co.has(muc.sdt[0])) return null;
  const chu = muc.sdt[0], set = [], args = [];
  const khiCua = (gia) => `CASE WHEN ${chu} = ? THEN ${gia} ELSE`;
  for (const c of sdt) { set.push(`${c} = CASE WHEN ${c} = ? THEN ? ELSE ${c} END`); args.push(p, k); }
  for (const c of (muc.ten || []).filter((x) => co.has(x))) { set.push(`${c} = ${khiCua('?')} ${c} END`); args.push(p, t); }
  for (const c of (muc.xoa || []).filter((x) => co.has(x))) { set.push(`${c} = ${khiCua('NULL')} ${c} END`); args.push(p); }
  for (const c of (muc.rong || []).filter((x) => co.has(x))) { set.push(`${c} = ${khiCua("''")} ${c} END`); args.push(p); }
  if (muc.json && co.has(muc.json[0])) {
    const [c, duong] = muc.json;
    set.push(`${c} = CASE WHEN ${chu} = ? AND json_valid(${c}) THEN json_replace(${c}, ${duong.map(() => '?, ?').join(', ')}) ELSE ${c} END`);
    args.push(p, ...duong.flatMap(([d, v]) => [d, v === 'TEN' ? t : v]));
  }
  return { sql: `UPDATE ${ten} SET ${set.join(', ')} WHERE ${sdt.map((c) => `${c} = ?`).join(' OR ')}`, args: [...args, ...sdt.map(() => p)] };
}

/** REPLACE(P → K) trong cột chữ tự do của bảng `ten`. */
function cauChu(cot, ten, co, p, k) {
  const c = cot.filter((x) => co.has(x));
  if (!c.length) return null;
  return { sql: `UPDATE ${ten} SET ${c.map((x) => `${x} = REPLACE(${x}, ?, ?)`).join(', ')} WHERE ${c.map((x) => `${x} LIKE ?`).join(' OR ')}`,
    args: [...c.flatMap(() => [p, k]), ...c.map(() => `%${p}%`)] };
}

/**
 * Ẩn danh mọi dữ liệu nhận diện của khách `id` (SĐT cũ `p`) — KHÔNG đụng tiền / điểm. `chiBang` (Set) = chỉ các bảng này (khôi phục); null = tất
 * cả + bản _sao_luu_. Câu pos_customers (không chặn) chỉ chạy khi `datKhach` — đường xoá đã đổi dòng khách bằng câu có chặn trước đó; phien_so
 * đặt ≥ `phienSo` (số lúc xoá + 1 — dòng khôi phục từ file cũ mang số nhỏ hơn, token cũ không được khớp lại).
 */
async function anDanh(tx, id, p, { chiBang = null, datKhach = false, phienSo = 0, now = getNow() } = {}) {
  const k = khoaAnDanh(id), t = tenAnDanh(id);
  const co = (b) => !chiBang || chiBang.has(b);
  const chay = async (c) => { if (c) await tx.run(c.sql, c.args); };
  if (datKhach && co('pos_customers')) {
    await tx.run(`UPDATE pos_customers SET phone = ?, name = ?, ${COT_XOA_KHACH.map((c) => `${c} = NULL`).join(', ')}, pin_sai = 0,
      phien_so = MAX(COALESCE(phien_so, 0) + 1, ?), updated_at = ? WHERE id = ?`, [k, t, phienSo, now, id]);
  }
  // SO-DIA-CHI-1: sổ địa chỉ là hồ sơ theo khach_id (không theo SĐT — chạy cả khi SĐT hỏng) → xoá hẳn ở bảng thật + mọi bản _sao_luu_ của nó.
  if (co('pos_khach_dia_chi')) {
    const saoLuu = chiBang ? [] : (await tx.query("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '\\_sao\\_luu\\_%\\_pos\\_khach\\_dia\\_chi' ESCAPE '\\'"))
      .map((r) => r.name);
    for (const ten of ['pos_khach_dia_chi', ...saoLuu]) await tx.run(`DELETE FROM ${ten} WHERE khach_id = ?`, [id]);
  }
  if (!isValidPhone(String(p ?? ''))) return;   // SĐT rỗng / ' ' / '0' (file cũ chỉnh tay): chỉ đổi dòng khách theo id — câu theo SĐT sẽ khớp nhầm hàng loạt
  const bangChep = chiBang ? [] : await bangChepCua(tx);
  const dich = (bang) => [...(co(bang) ? [bang] : []), ...bangChep.filter(([, goc]) => goc === bang).map(([ten]) => ten)];
  for (const muc of BANG_AN_DANH) for (const ten of dich(muc.bang)) await chay(cauAnh(muc, ten, await cotCua(tx, ten), p, k, t));
  for (const [bang, cot] of Object.entries(CHU_TU_DO)) for (const ten of dich(bang)) await chay(cauChu(cot, ten, await cotCua(tx, ten), p, k));
  // Câu riêng: chọn dòng trên bảng THẬT (theo đơn / khách / phiên — bản chép có thể thiếu cột chọn), rồi xoá trắng ĐÚNG các id đó ở bảng thật + mọi bản
  // _sao_luu_ của nó (bước 030 / 039 themCot đã chép pos_giao_chuyen / pos_giao_bao_phi).
  const xoaTrang = async (bang, gan, chon, args) => {
    const ids = (await tx.query(`SELECT id FROM ${bang} WHERE ${chon}`, args)).map((r) => r.id);
    for (const ten of ids.length ? dich(bang) : []) {
      const coCot = await cotCua(tx, ten), g = Object.entries(gan).filter(([c]) => coCot.has(c));
      if (g.length && coCot.has('id')) await tx.run(`UPDATE ${ten} SET ${g.map(([c, v]) => `${c} = ${v}`).join(', ')} WHERE id IN (${ids.map(() => '?').join(', ')})`, ids);
    }
  };
  // Giao hàng: người nhận / địa chỉ / toạ độ của đơn khách (giữ phí, km, trạng thái, tài xế) + chuyến mà P là người nhận đơn của khách khác.
  await xoaTrang('pos_giao_chuyen', { ten_nhan: "''", sdt_nhan: "''", dia_chi: "''", lat: 'NULL', lng: 'NULL', ghi_chu: 'NULL', giao_ve: 'NULL' },
    'order_id IN (SELECT id FROM pos_orders WHERE customer_phone = ?) OR sdt_nhan = ?', [k, p]);
  await xoaTrang('pos_giao_bao_phi', { dia_chi: "''", lat: 'NULL', lng: 'NULL' }, 'khach_id = ? OR order_id IN (SELECT id FROM pos_orders WHERE customer_phone = ?)', [id, k]);
  await xoaTrang('pos_man_khach_quay', { hien: 'NULL' }, 'hien IS NOT NULL AND phien_id IN (SELECT id FROM pos_phien_thanh_toan WHERE phone = ? OR phone_me = ?)', [k, k]);
  // Mã đăng nhập + lượt thử + thông tin xuất hoá đơn (HO-SO-2 — hồ sơ, cột NOT NULL): xoá ở bảng thật (không phải sổ); bản chép chỉ đổi SĐT.
  for (const [bang, sdt] of [['pos_kh_ma_dang_nhap', 'sdt'], ['pos_kh_lan_thu', 'sdt'], ['pos_khach_hoa_don', 'phone']]) {
    for (const ten of dich(bang)) await tx.run(ten === bang ? `DELETE FROM ${ten} WHERE ${sdt} = ?` : `UPDATE ${ten} SET ${sdt} = ? WHERE ${sdt} = ?`, ten === bang ? [p] : [k, p]);
  }
}

/** Bỏ mọi thứ còn giá trị của khoá K (đã ẩn danh) → số đã bỏ cho nhật ký. Ghi sổ, không xoá dòng sổ nào. `ai` = { nguoi, lyDo } ghi vào sổ
 *  (khách tự xoá: NGUOI / LY_DO; chủ quán xoá — KHOA-KH-1: tên đăng nhập + lý do). */
async function boGiaTri(tx, id, now, { nguoi, lyDo }) {
  const k = khoaAnDanh(id);
  const ra = { so_du_bo: 0, diem_bo: 0, so_voucher: 0, so_goi: 0, gia_tri_goi: 0, so_the: 0 };
  // VI-QUA-1: quà đã hết hạn mà sổ chưa ghi → dòng qua_het_han TRƯỚC (ghiVi tự chốt ở đầu — đọc số dư sau chốt, khỏi trừ quá tay); dòng xoá mang ĐỦ
  // ba ngăn (tiền nạp, thưởng, quà) — ghiVi tự chia thì khoản trừ khác 'purchase' không lấy vào quà (wallets.js khoaQua) → ngăn quà kẹt lại.
  await chotQuaHetHan(tx, k, now);
  const w = await tx.queryOne('SELECT balance, thuong, qua FROM pos_wallets WHERE phone = ?', [k]);
  if (Number(w?.balance || 0) > 0) {
    ra.so_du_bo = Number(w.balance);
    await ghiVi(tx, { phone: k, ten: tenAnDanh(id), loai: 'xoa_tai_khoan', soTien: -ra.so_du_bo, thuong: -Number(w.thuong || 0), qua: -Number(w.qua || 0),
      cachTra: null, ghiChu: lyDo, nguoi, luc: now });
  }
  // Điểm: mỗi nhóm hạn còn sống một dòng −Σ nhóm, CÙNG hạn → tổng bằng 0 ở mọi thời điểm sau (nhóm âm → dòng dương).
  const conHan = '(expires_at IS NULL OR expires_at > ?)';   // cùng vế của BALANCE_SQL (câu nhóm theo hạn không dùng lại được câu tổng)
  ra.diem_bo = Math.max(0, Number((await tx.queryOne(BALANCE_SQL, [k, now])).points));
  await tx.run(`INSERT INTO pos_point_transactions (customer_phone, type, points, order_id, expires_at, reason, created_by, created_at)
    SELECT ?, 'expire', -SUM(points), NULL, expires_at, ?, ?, ? FROM pos_point_transactions WHERE customer_phone = ? AND ${conHan}
    GROUP BY expires_at HAVING SUM(points) <> 0`, [k, lyDo, nguoi, now, k, now]);
  ra.so_voucher = (await tx.run("UPDATE pos_voucher_grants SET status = 'huy' WHERE customer_phone = ? AND status = 'available'", [k])).changes;
  // DOI-DIEM-1: phiếu quà hiện vật chưa nhận MẤT như voucher (đếm cùng so_voucher) — 'huy' chặn cả giao quà lẫn hoàn điểm khi đọc (doiQua.js chỉ xét
  // 'chua_nhan'); quà chưa trao về kho như khi hoàn (DOI-DIEM-1 Q3).
  for (const d of await tx.query(`SELECT id, reward_id FROM pos_doi_qua WHERE ${DK_QUA_CHO_NHAN}`, [k])) {
    if ((await tx.run("UPDATE pos_doi_qua SET trang_thai = 'huy' WHERE id = ? AND trang_thai = 'chua_nhan' AND hoan_luc IS NULL", [d.id])).changes) {
      await tx.run('UPDATE pos_reward_catalog SET con = con + 1 WHERE id = ? AND con IS NOT NULL', [d.reward_id]);
      ra.so_voucher++;
    }
  }
  for (const cp of await tx.query(`SELECT * FROM pos_customer_packages WHERE customer_phone = ? AND ${DK_GOI_CON_DUNG()}`, [k])) {
    const tien = await soTienHoanGoi(tx, cp);
    const ghi = `${cp.notes ? cp.notes + '\n' : ''}Kết thúc gói (không hoàn): ${lyDo} — ${nguoi} ${now} (đã lấy ${cp.delivered_qty}/${cp.total_qty})`;
    if (await ketThucGoi(tx, cp.id, ghi, now)) { ra.so_goi++; ra.gia_tri_goi += tien.loi ? 0 : tien.tong; }
  }
  for (const [tierId, { han, ten }] of hanCacHang(await tx.query('SELECT * FROM pos_membership_purchases WHERE customer_phone = ? ORDER BY purchased_at, id', [k]))) {
    if (han && han > now) { await ghiDongThe(tx, k, { id: tierId, name: ten }, 'thu_hoi', null, nguoi, now); ra.so_the++; }
  }
  return ra;
}

/**
 * B — xoá tài khoản khách `kh` (hàng pos_customers của token). → { daXoa: true } | { loi: 'TK_GIA_DINH' | 'CON_DON_DANG_LAM' | 'DA_XOA' }.
 * Câu đầu đổi pos_customers MANG chặn B1 (điều kiện trong câu, đọc trong giao dịch ghi) → hai lần bấm cùng lúc: lần sau thấy phone ≠ P → DA_XOA.
 * KHOA-KH-1: chủ quán xoá dùng ĐÚNG hàm này, chỉ truyền { nguoi, lyDo } ghi vào sổ; lời gọi App giữ dạng cũ (mặc định = khách tự xoá).
 */
async function xoaTaiKhoan(kh, { nguoi = NGUOI, lyDo = LY_DO } = {}) {
  const now = getNow(), id = kh.id, p = kh.phone;
  const tx = await beginTransaction();
  try {
    const doi = await tx.run(`UPDATE pos_customers SET phone = ?, name = ?, ${COT_XOA_KHACH.map((c) => `${c} = NULL`).join(', ')}, pin_sai = 0,
        phien_so = COALESCE(phien_so, 0) + 1, updated_at = ?
      WHERE id = ? AND phone = ? AND (${SQL_GIA_DINH}) = 0 AND (${SQL_DANG_LAM}) = 0`,
    [khoaAnDanh(id), tenAnDanh(id), now, id, p, id, p, ...thamDangLam(p, now)]);
    if (doi.changes !== 1) {
      const r = await tx.queryOne(`SELECT phone, (${SQL_GIA_DINH}) AS gia_dinh FROM pos_customers WHERE id = ?`, [id, p, id]);
      await tx.rollback();
      return { loi: !r || r.phone !== p ? 'DA_XOA' : Number(r.gia_dinh) > 0 ? 'TK_GIA_DINH' : 'CON_DON_DANG_LAM' };
    }
    // CAN-DUYET-2 (chủ quán Q9): yêu cầu chờ duyệt theo SĐT của khách (chỉnh ví · Kim Cương) tự từ chối — duyệt sau khi xoá sẽ ghi ví / thẻ cho SĐT đã bỏ
    await tx.run(`UPDATE pos_yeu_cau SET trang_thai = 'tu_choi', ly_do_tu_choi = 'Khách đã xoá tài khoản', nguoi_xu_ly = 'he_thong', xu_ly_luc = ?
      WHERE khach_sdt = ? AND trang_thai = 'cho' AND loai IN ('chinh_vi', 'kim_cuong', 'tang_tay')`, [now, p]);   // TANG-TAY-1: duyệt sau khi xoá sẽ tặng cho SĐT đã bỏ
    await anDanh(tx, id, p, { now });
    // XOA-TB-1 (Chính sách riêng tư Điều 7): máy nhận thông báo của khách — bảng thật + bản chép — xoá hẳn, SAU câu chặn, trong giao dịch.
    // THONG-BAO-KM-2 (B11): hộp tin ưu đãi của khách (tb_km_nhan) xoá cùng chỗ. Sổ đồng ý tb_km_dong_y GIỮ (chỉ-thêm, không SĐT / tên — bước 083).
    const chep = await bangChepCua(tx);
    for (const goc of ['tb_thiet_bi', 'tb_km_nhan', 'pos_kh_passkey']) {   // FACEID-1: khoá Face ID / vân tay xoá hẳn cùng tài khoản
      for (const ten of [goc, ...chep.filter(([, g]) => g === goc).map(([t]) => t)]) await tx.run(`DELETE FROM ${ten} WHERE khach_id = ?`, [id]);
    }
    const bo = await boGiaTri(tx, id, now, { nguoi, lyDo });
    await tx.run(`INSERT INTO pos_xoa_tai_khoan (khach_id, luc, so_du_bo, diem_bo, so_voucher, so_goi, gia_tri_goi, so_the, phien_so)
      SELECT ?, ?, ?, ?, ?, ?, ?, ?, phien_so FROM pos_customers WHERE id = ?`, [id, now, bo.so_du_bo, bo.diem_bo, bo.so_voucher, bo.so_goi, bo.gia_tri_goi, bo.so_the, id]);
    await tx.commit();
    return { daXoa: true };
  } catch (err) {
    try { await tx.rollback(); } catch { /* đã đóng */ }
    throw err;
  }
}

/** Q5 — chặn khôi phục khi máy KHÔNG BIẾT SĐT cũ của khách đã tự xoá để ẩn danh lại (đã có khách tự xoá). `idsKhach` = id các dòng trang Khách hàng.
 *  (1) trang Khách hàng có dòng id không đọc được (thiếu cột id → NaN, chữ, ô trống → 0): dòng chèn với id MỚI, chayLaiAnDanh không nhận ra → chặn, kể cả
 *      khi file CHỈ có trang Khách hàng (xét TRƯỚC mọi return sớm);
 *  (2) file mang trang dữ liệu khách khác (đăng ký, mã đăng nhập, khuyến mãi…) mà trang Khách hàng THIẾU, hoặc thiếu dòng của một khách đã xoá mà LÚC CHỤP đã
 *      tồn tại (id ≤ id lớn nhất của trang) và dòng XOA-<id> còn trong bảng. Khách tạo SAU ngày chụp (id lớn hơn) không chặn: file không có dòng khách của họ.
 *  CÒN LỖ (chủ quán Q10 = a, 02.12: chấp nhận ca hiếm): đăng ký chờ duyệt / mã đăng nhập App có TRƯỚC khi tạo khách có thể nằm trong file.
 *  → { bang: các bảng bị chặn, ly_do: 'id_hong' | 'thieu_khach' } | null. */
async function thieuTrangKhach(bangKhoiPhuc, idsKhach = new Set()) {
  const coTrangKhach = bangKhoiPhuc.includes('pos_customers');
  const bangKhach = bangKhoiPhuc.filter((b) => b !== 'pos_customers' && BANG_CO_KHACH.has(b));
  if (!coTrangKhach && !bangKhach.length) return null;
  const daXoa = (await query('SELECT khach_id FROM pos_xoa_tai_khoan')).map((r) => Number(r.khach_id));
  if (!daXoa.length) return null;
  const idHong = coTrangKhach && [...idsKhach].some((x) => !(Number.isInteger(x) && x > 0));
  if (idHong) return { bang: ['pos_customers', ...bangKhach], ly_do: 'id_hong' };
  if (!bangKhach.length) return null;
  // thiếu dòng chỉ xét khách đã xoá mà dòng XOA-<id> CÒN trong bảng (quầy xoá hẳn dòng đó thì file sau này thiếu là đúng — không chặn mãi)
  const conDong = new Set((await query('SELECT x.khach_id FROM pos_xoa_tai_khoan x JOIN pos_customers c ON c.id = x.khach_id')).map((r) => Number(r.khach_id)));
  const lonNhat = [...idsKhach].reduce((m, x) => (x > m ? x : m), 0);   // không dàn Set thành đối số (trang rất dài)
  const thieu = !coTrangKhach || [...conDong].some((id) => id <= lonNhat && !idsKhach.has(id));
  return thieu ? { bang: bangKhach, ly_do: 'thieu_khach' } : null;
}

/** B5b — sau khi khôi phục file (CÙNG giao dịch, khoiPhuc.thucHien): khách trong nhật ký xoá mà dòng vừa khôi phục còn SĐT thật → ẩn danh lại
 *  CHỈ trên các bảng vừa khôi phục; tăng phien_so (token cũ không sống lại). Bảng tiền chỉ được chép ở chế độ sổ tiền (KHOIPHUC-1, máy trống) — ở đó
 *  khách đã xoá mà tệp còn SĐT thật bị chặn TRƯỚC (KHOI_PHUC_KHACH_DA_XOA), nên hàm này không viết lại ví / điểm vừa chép. */
async function chayLaiAnDanh(tx, bangKhoiPhuc) {
  const chiBang = new Set(bangKhoiPhuc);
  if (![...chiBang].some((b) => BANG_CO_KHACH.has(b))) return;
  for (const { khach_id: id, phien_so: phienSo } of await tx.query('SELECT khach_id, phien_so FROM pos_xoa_tai_khoan ORDER BY id')) {
    // SO-DIA-CHI-1: file mang sổ địa chỉ → xoá lại sổ của MỌI khách đã xoá TK, kể cả khi dòng khách đã là XOA- (anDanh dưới không chạy cho dòng đó)
    if (chiBang.has('pos_khach_dia_chi')) await tx.run('DELETE FROM pos_khach_dia_chi WHERE khach_id = ?', [id]);
    const kh = await tx.queryOne('SELECT phone FROM pos_customers WHERE id = ?', [id]);
    if (kh && !String(kh.phone ?? '').startsWith(TIEN_TO)) await anDanh(tx, id, kh.phone, { chiBang, datKhach: true, phienSo: Number(phienSo) + 1 });
  }
}

module.exports = { KHOA_CONG_TAC, TIEN_TO, dangBat, tinhTrang, xoaTaiKhoan, thieuTrangKhach, chayLaiAnDanh };
