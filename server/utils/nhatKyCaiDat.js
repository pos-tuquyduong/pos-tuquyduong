/**
 * NHATKY-CAIDAT-1 — MỘT hàm ghi nhật ký thay đổi Cài đặt: ai · lúc · màn › mục: cũ → mới (bảng pos_nhat_ky_cai_dat, bước nâng cấp 076).
 * - `boc(tx, req, { cua, man, chup }, lam)`: chụp TRƯỚC → `lam(tx)` ghi thật → chụp SAU → ghi CHỈ mục thật đổi, CÙNG giao dịch (khuôn nhatKyDon.js:
 *   truyền tx → lỗi thì ném, rollback cả lượt). `ghi(req, opts, lam)` = boc trong một giao dịch mới (trongGiaoDich) cho cửa chưa có giao dịch.
 * - `chup(tx, kq)` trả { [doi_tuong]: { ten, man?, cot: { khoa: giá trị } } } — dựng bằng chupKhoa (pos_settings) / chupDong (dòng cấu hình). Lần chụp
 *   TRƯỚC chạy với kq = undefined: cửa TẠO mới trả {} khi chưa có id.
 * - Bí mật (BI_MAT, so ĐÚNG tên — `tai_khoan` chứa "khoa") và ảnh (ANH) không bao giờ ghi giá trị: "đã đổi" / "đã xoá".
 * - Giữ GIU_THANG tháng: mỗi lần ghi xoá dòng cũ hơn trong CÙNG giao dịch (khuôn chongTrung.donMaCu — Render ngủ, không hẹn giờ).
 * - Khôi phục (chủ quán + PIN) đi CHÍNH cửa cũ: `choKhoiPhuc(cua)` đứng trong chuỗi của cửa K, kiểm trước giao dịch → req.khoiPhuc; boc kiểm
 *   TRONG giao dịch: giá trị trước = `moi` của dòng (người khác vừa đổi / vừa khôi phục → 409 DA_DOI_SAU), sau khi ghi CHỈ đúng mục đó đổi và bằng `cu`
 *   (→ 400 KHOI_PHUC_SAI). Cửa không có choKhoiPhuc bỏ qua `khoi_phuc_tu` (lưu như thường, không ghi là khôi phục).
 */
const { queryOne } = require('../database');
const { getNow } = require('./helpers');
const { kiemPinChuQuan } = require('./pinChuQuan');

const BANG = 'pos_nhat_ky_cai_dat';
const GIU_THANG = 12;
const BI_MAT = new Set(['password', 'pin_bam', 'ma_bam', 'khoa_bam', 'khoa_sao_luu_pos']);
const ANH = new Set(['phien_ban', 'store_logo', 'am_thanh']);
const TIEN = new Set(['price', 'gia_ban_rieng', 'khach_tra', 'vao_tk', 'max_discount', 'min_order', 'don_toi_thieu', 'tran', 'kho_han_muc_dat_hang',
  'kho_han_muc_noi_bo']);
// Cửa có "Khôi phục" (chủ quán duyệt 10.12, Q2 + Q3: Giờ vàng từng khoá) → mục nào khôi phục được.
const KHOI_PHUC_DUOC = {
  cai_dat: (k) => k.startsWith('flash_'),
  tiers: (k) => !k.startsWith('tier_') && k !== 'is_active', goi_nap: () => true, menh_gia: () => true, mau_voucher: () => true, quyen: () => true,
  gia_loat: (k) => k === 'price', mon: (k) => k === 'price' || k === 'gia_ban_rieng',
};
// Màn của khoá pos_settings (PUT /settings dùng chung ~20 màn) — tiền tố đầu tiên khớp thắng; không khớp → 'Cài đặt chung'.
const MAN_THEO_KHOA = [
  [/^flash_/, 'Giờ vàng'], [/^gio_hd_/, 'Giờ mở cửa'], [/^man_khach_/, 'Màn khách'], [/^giao_/, 'Giao hàng'], [/^(invoice_|store_logo$)/, 'In bill & tem'],
  [/^store_/, 'Thông tin quán'], [/^danh_gia_/, 'Đánh giá Google'], [/^qua_chao_mung_/, 'Quà chào mừng'], [/^gioi_thieu_/, 'Giới thiệu bạn bè'],
  [/^(nhandiem_|signup_|uudai_)/, 'Điểm & quà'], [/^voucher_/, 'Mẫu voucher'], [/^tb_/, 'Thông báo khách'], [/^(kho_|in_phieu_|topping_)/, 'Kho › Thiết lập'],
  [/^(am_thanh_|chuong_|don_app_chuong_)/, 'Âm thanh'], [/^(the_vi_bat|hoa_don_hien|so_ngay_mon_moi|kh_cho_xoa_tai_khoan)$/, 'App khách hàng'],
  [/^(tier_)/, 'Hạng thành viên'], [/^(ct_tuoi_)/, 'Chương trình'], [/^quang_cao_/, 'Quảng cáo trên App'],
];
const manCuaKhoa = (k) => (MAN_THEO_KHOA.find(([re]) => re.test(k)) || [null, 'Cài đặt chung'])[1];

/** Chữ gọn để so / lưu: null giữ null; JSON đối tượng / mảng → xếp khoá cố định, không khoảng trắng. */
function gon(v) {
  if (v === null || v === undefined) return null;
  const s = typeof v === 'object' ? JSON.stringify(v) : String(v);
  if (!/^\s*[[{]/.test(s)) return s;
  try { return JSON.stringify(xep(JSON.parse(s))); } catch (e) { return s; }
}
const xep = (o) => (Array.isArray(o) ? o.map(xep) : o && typeof o === 'object'
  ? Object.fromEntries(Object.keys(o).sort().map((k) => [k, xep(o[k])])) : o);
const kieuCua = (k) => (BI_MAT.has(k) ? 'bi_mat' : ANH.has(k) ? 'anh' : TIEN.has(k) ? 'tien' : null);

/** Ảnh chụp các khoá pos_settings (khoá vắng = null). */
async function chupKhoa(tx, khoa) {
  const ds = [...new Set(khoa)];
  if (!ds.length) return {};
  const co = new Map((await tx.query(`SELECT key, value FROM pos_settings WHERE key IN (${ds.map(() => '?').join(', ')})`, ds)).map((r) => [r.key, r.value]));
  return Object.fromEntries(ds.map((k) => [k, { ten: k, man: manCuaKhoa(k), cot: { [k]: co.has(k) ? co.get(k) : null } }]));
}
/** Ảnh chụp dòng cấu hình: câu SELECT trả `_id` (đối tượng), `_ten` (tên hiển thị) + các cột cần theo dõi. */
async function chupDong(tx, sql, thamSo = []) {
  return Object.fromEntries((await tx.query(sql, thamSo)).map(({ _id, _ten, ...cot }) => [String(_id), { ten: _ten == null ? String(_id) : String(_ten), cot }]));
}

// Tên đời thường của cột / khoá cho dòng "Màn › Mục: cũ → mới" (N2/N5: "Hồng Tân Sinh · giá: 25.000 → 27.000"); khoá vắng → giữ tên máy.
const TEN_COT = {
  price: 'giá', gia_ban_rieng: 'giá bán riêng', khach_tra: 'khách trả', vao_tk: 'vào tài khoản', is_active: 'đang bật', bat: 'bật', allowed: 'cho phép',
  name: 'tên', ten: 'tên', thu_tu: 'thứ tự', sort_order: 'thứ tự', unit: 'bán theo', category: 'nhóm', discount_percent: '% giảm',
  special_discount_percent: '% giảm nhóm đặc biệt', discount_value: 'mức giảm', discount_type: 'kiểu giảm', max_discount: 'giảm tối đa', min_order: 'đơn tối thiểu',
  don_toi_thieu: 'đơn tối thiểu', tran: 'trần', gia_tri: 'giá trị', han_ngay: 'hạn (ngày)', goi: 'gói thời hạn', quyen_loi: 'quyền lợi', password: 'mật khẩu',
  pin_bam: 'PIN', ma_bam: 'khoá trạm in', is_special_group: 'nhóm đặc biệt', flash_enabled: 'bật Giờ vàng', flash_start: 'giờ bắt đầu',
  flash_end: 'giờ kết thúc', flash_percent: '% giảm Giờ vàng', flash_product_keys: 'món áp dụng',
};
const tenMuc = (ten, khoa) => { const t = TEN_COT[khoa] || khoa; return ten === khoa ? t : `${ten} · ${t}`; };
const giauGiaTri = (k, moi) => (kieuCua(k) === 'bi_mat' || kieuCua(k) === 'anh' ? [null, moi === null ? 'đã xoá' : 'đã đổi'] : null);
const dongGon = (cot) => gon(Object.fromEntries(Object.entries(cot).filter(([k]) => !kieuCua(k) || kieuCua(k) === 'tien')));

/** Hai ảnh chụp → các mục thật đổi. Đối tượng mới / mất → MỘT mục `_tao` / `_xoa` (giá trị = cả dòng, bỏ bí mật / ảnh). */
function khac(truoc, sau, man) {
  const ra = [];
  for (const id of new Set([...Object.keys(truoc), ...Object.keys(sau)])) {
    const a = truoc[id], b = sau[id];
    const o = b || a;
    const chung = { doi_tuong: id, man: o.man || man };
    if (!a || !b) { ra.push({ ...chung, khoa: a ? '_xoa' : '_tao', ten_muc: o.ten, cu: a ? dongGon(a.cot) : null, moi: b ? dongGon(b.cot) : null, kieu: null }); continue; }
    for (const k of new Set([...Object.keys(a.cot), ...Object.keys(b.cot)])) {
      const cu = gon(a.cot[k]), moi = gon(b.cot[k]);
      if (cu === moi) continue;
      const giau = giauGiaTri(k, moi);
      ra.push({ ...chung, khoa: k, ten_muc: tenMuc(o.ten, k), cu: giau ? giau[0] : cu, moi: giau ? giau[1] : moi, kieu: kieuCua(k) });
    }
  }
  return ra;
}

const loiNk = (status, code, error) => Object.assign(new Error(error), { nhatKy: [status, code, error] });
/** Lỗi khôi phục ném từ boc → gửi { error, code }; trả true nếu đã gửi (catch của cửa K gọi đầu tiên). */
const traLoi = (res, err) => !!(err && err.nhatKy && res.status(err.nhatKy[0]).json({ error: err.nhatKy[2], code: err.nhatKy[1] }));

function kiemKhoiPhuc(d, dong, truoc) {
  const ma = (x) => `${x.doi_tuong}|${x.khoa}`;
  const dangCo = gon(truoc[d.doi_tuong]?.cot?.[d.khoa]);
  if (dangCo !== d.moi) throw loiNk(409, 'DA_DOI_SAU', 'Mục này đã được đổi sau dòng nhật ký đó — tải lại để xem giá trị đang dùng');
  if (dong.length !== 1 || ma(dong[0]) !== ma(d) || dong[0].moi !== d.cu) throw loiNk(400, 'KHOI_PHUC_SAI', 'Khôi phục chỉ được đưa đúng mục này về giá trị cũ');
}

async function boc(tx, req, { cua, man, chup }, lam) {
  const truoc = await chup(tx);
  const kq = await lam(tx);
  if (kq && (kq.huy || kq.loi)) return kq;
  const dong = khac(truoc, await chup(tx, kq), man);
  const kp = req.khoiPhuc || null;
  if (kp) kiemKhoiPhuc(kp, dong, truoc);
  const luc = getNow();
  for (const d of dong) {
    await tx.run(`INSERT INTO ${BANG} (luc, ai, vai_tro, man, cua, doi_tuong, khoa, ten_muc, cu, moi, kieu, khoi_phuc_tu) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [luc, req.user?.username ?? null, req.user?.role ?? null, d.man, cua, d.doi_tuong, d.khoa, d.ten_muc, d.cu, d.moi, d.kieu, kp ? Number(kp.id) : null]);
  }
  if (dong.length) await tx.run(`DELETE FROM ${BANG} WHERE luc < strftime('%Y-%m-%dT%H:%M:%S', ?, ?)`, [luc, `-${GIU_THANG} months`]);
  return kq;
}
const ghi = (req, opts, lam) => require('../routes/wallets').trongGiaoDich((tx) => boc(tx, req, opts, lam));   // nạp lười: wallets.js nạp gián tiếp file này

/** Dòng này khôi phục được không (cửa K, mục cho phép, có giá trị cũ, không bí mật / ảnh, không phải tạo / xoá cả đối tượng). */
const khoiPhucDuoc = (d) => !!(d && KHOI_PHUC_DUOC[d.cua] && KHOI_PHUC_DUOC[d.cua](d.khoa) && d.cu !== null && !d.kieu?.match(/^(bi_mat|anh)$/)
  && !String(d.khoa).startsWith('_'));

/** Chặn trước cửa K: thân có `khoi_phuc_tu` → chủ quán + PIN + dòng của ĐÚNG cửa này, khôi phục được → req.khoiPhuc. Không có → đi tiếp như thường. */
const choKhoiPhuc = (cua) => async (req, res, next) => {
  const id = req.body?.khoi_phuc_tu;
  if (id === undefined || id === null) return next();
  try {
    if (req.user?.role !== 'owner') return res.status(403).json({ error: 'Chỉ chủ quán khôi phục giá trị cũ', code: 'CHI_CHU_QUAN' });
    const pin = await kiemPinChuQuan(req.body?.pin);
    if (pin.loi) return res.status(pin.loi[0]).json({ error: pin.loi[2], code: pin.loi[1] });
    const d = Number.isSafeInteger(Number(id)) ? await queryOne(`SELECT * FROM ${BANG} WHERE id = ?`, [Number(id)]) : null;
    if (!d || d.cua !== cua || !khoiPhucDuoc(d)) return res.status(400).json({ error: 'Dòng nhật ký này không khôi phục được ở đây', code: 'KHONG_KHOI_PHUC_DUOC' });
    req.khoiPhuc = d;
    return next();
  } catch (e) {
    return require('../routes/wallets').loiGhi(res, e);
  }
};

/** Giá trị cũ của dòng ở dạng thân yêu cầu: Cài đặt chung giữ chữ (pos_settings là chữ); cửa khác: số → số, JSON → đối tượng. */
const COT_CHU = new Set(['ten', 'name', 'tieu_de']);
function giaTriCu(d) {
  if (d.cua === 'cai_dat' || COT_CHU.has(d.khoa)) return d.cu;   // tên gói "2024" vẫn là chữ
  if (/^-?\d+(\.\d+)?$/.test(d.cu)) return Number(d.cu);
  if (/^[[{]/.test(d.cu)) { try { return JSON.parse(d.cu); } catch (e) { return d.cu; } }
  return d.cu;
}
/** Yêu cầu khôi phục dòng `d` qua CHÍNH cửa cũ (N3): { method, url (sau /api/pos), body } — quầy gửi lại kèm pin + khoi_phuc_tu. Đối tượng không còn → null.
 *  Hạng thẻ gửi lại CẢ hạng (cửa đòi đủ) + cách làm tròn đang dùng; giá loạt cần khoá SX + "nhóm đặc biệt" đang có (cửa ghi cả hai). */
async function yeuCauKhoiPhuc(d, csdl) {
  const v = giaTriCu(d), id = String(d.doi_tuong).split(':').pop();
  const put = (url, body) => ({ method: 'PUT', url, body });
  switch (d.cua) {
    case 'cai_dat': return put('/settings', { settings: { [d.khoa]: v } });
    case 'goi_nap': return put(`/goi-nap/${id}`, { [d.khoa]: v });
    case 'menh_gia': return put(`/gift-card/menh-gia/${id}`, { [d.khoa]: v });
    case 'mau_voucher': return put(`/rewards/mau/${id}`, { [d.khoa]: v });
    case 'mon': return put(`/kho/mon/${id}`, { [d.khoa]: v });
    case 'quyen': {
      const [vai, ...quyen] = String(d.doi_tuong).split('.');
      return put(`/users/permissions/${vai}`, { permissions: { [quyen.join('.')]: v === 1 } });
    }
    case 'gia_loat': {
      const p = await csdl.queryOne('SELECT sx_product_type, sx_product_id, is_special_group FROM pos_products WHERE id = ?', [Number(id)]);
      return p && put('/products/batch/prices', { products: [{ ...p, price: v }] });
    }
    case 'tiers': {
      const t = await csdl.queryOne(`SELECT id, name, discount_percent, special_discount_percent, sort_order, cach_co, goi, quyen_loi FROM pos_membership_tiers
        WHERE id = ? AND is_active = 1`, [Number(id)]);
      if (!t) return null;
      const cd = Object.fromEntries((await csdl.query("SELECT key, value FROM pos_settings WHERE key IN ('tier_round_to', 'tier_round_mode')")).map((r) => [r.key, r.value]));
      let goi = [];
      try { goi = JSON.parse(t.goi || '[]'); } catch (e) { goi = []; }
      return put('/tiers', { tiers: [{ ...t, goi, [d.khoa]: v }], round_to: cd.tier_round_to, round_mode: cd.tier_round_mode });
    }
    default: return null;
  }
}

module.exports = { yeuCauKhoiPhuc, BANG, GIU_THANG, BI_MAT, KHOI_PHUC_DUOC, MAN_THEO_KHOA, manCuaKhoa, gon, chupKhoa, chupDong, khac, boc, ghi, traLoi, khoiPhucDuoc, choKhoiPhuc };
