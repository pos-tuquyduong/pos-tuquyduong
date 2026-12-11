/**
 * GIAM-DOT-1 — đợt giảm giá theo món: kiểm, lưu, đọc đợt đang chạy. Giá cuối của dòng do tinhUuDai (uuDai.js) quyết — ở đây chỉ dữ liệu.
 * Đợt chạy theo NGÀY lịch VN, gồm trọn ngày đầu và ngày cuối (tu_ngay ≤ ngày ≤ den_ngay); đơn qua phiên xét theo ngày TẠO phiên (chủ quán Q3).
 * Một món trong nhiều đợt cùng chạy (cùng kênh) → đợt % CAO nhất; bằng % → đợt tạo trước (id nhỏ).
 */
const db = require('../database');
const { getNow } = require('./helpers');

const KENH = ['quay', 'app', 'ca_hai'];
const PT_TOI_DA = 90;   // cùng trần với hạng (giaHang.js HANG_TOI_DA)
const TEN_TOI_DA = 60;
const MON_TOI_DA = 300;
const loi = (status, code, error) => ({ loi: { status, body: { error, code } } });

/** 'YYYY-MM-DD' có thật trên lịch (tháng 13, 30/02 → sai; ngày không có thì toISOString ném). */
const ngayHopLe = (s) => {
  try { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && new Date(`${s}T00:00:00Z`).toISOString().slice(0, 10) === s; } catch { return false; }
};

/** 'tat' | 'sap_chay' | 'dang_chay' | 'da_het' theo ngày VN `ngay`. */
function trangThai(dot, ngay = getNow().slice(0, 10)) {
  if (!Number(dot.bat)) return 'tat';
  if (ngay < dot.tu_ngay) return 'sap_chay';
  return ngay > dot.den_ngay ? 'da_het' : 'dang_chay';
}

/** Đợt đang chạy theo món ở `kenh` ('quay' | 'app') ngày `ngay` → Map(product_id → { id, ten, pt, cong_hang, den }). */
async function docDotChay({ query }, ngay, kenh) {
  const ds = await query(`SELECT m.product_id, m.pt, m.cong_hang, d.id, d.ten, d.den_ngay FROM pos_dot_giam_mon m JOIN pos_dot_giam d ON d.id = m.dot_id
    WHERE d.bat = 1 AND d.tu_ngay <= ? AND d.den_ngay >= ? AND d.kenh IN (?, 'ca_hai') ORDER BY m.pt DESC, d.id ASC`, [ngay, ngay, kenh]);
  const theoMon = new Map();
  for (const r of ds) {
    const pid = Number(r.product_id);
    if (!theoMon.has(pid)) theoMon.set(pid, { id: Number(r.id), ten: r.ten, pt: Number(r.pt), cong_hang: !!Number(r.cong_hang), den: r.den_ngay });
  }
  return theoMon;
}

/** Thân yêu cầu → { dot } đã chuẩn hoá, hoặc { loi }. Món: có thật, đang bán, giá > 0, không lặp; topping được (chủ quán Q2). */
async function kiemDot(b) {
  const ten = typeof b?.ten === 'string' ? b.ten.trim() : '';
  if (!ten || ten.length > TEN_TOI_DA) return loi(400, 'DOT_TEN_SAI', `Tên đợt từ 1 tới ${TEN_TOI_DA} ký tự`);
  if (!ngayHopLe(b.tu_ngay) || !ngayHopLe(b.den_ngay) || b.den_ngay < b.tu_ngay) return loi(400, 'DOT_NGAY_SAI', 'Ngày bắt đầu / kết thúc không hợp lệ (ngày kết thúc không trước ngày bắt đầu)');
  const kenh = b.kenh ?? 'ca_hai';
  if (!KENH.includes(kenh)) return loi(400, 'DOT_KENH_SAI', 'Kênh phải là quầy, App hoặc cả hai');
  if (![undefined, true, false].includes(b.bat)) return loi(400, 'DOT_BAT_SAI', 'Bật / tắt đợt không hợp lệ');
  if (!Array.isArray(b.mon) || b.mon.length > MON_TOI_DA) return loi(400, 'DOT_MON_SAI', `Danh sách món không hợp lệ (tối đa ${MON_TOI_DA} món)`);
  const mon = [];
  for (const m of b.mon) {
    if (!m || typeof m !== 'object' || !Number.isInteger(m.product_id)) return loi(400, 'DOT_MON_SAI', 'Món không hợp lệ');
    if (!Number.isInteger(m.pt) || m.pt < 1 || m.pt > PT_TOI_DA) return loi(400, 'DOT_PT_SAI', `% giảm là số nguyên từ 1 tới ${PT_TOI_DA}`);
    if (![undefined, true, false].includes(m.cong_hang)) return loi(400, 'DOT_MON_SAI', 'Ô "+ Hạng thẻ" không hợp lệ');
    mon.push({ product_id: m.product_id, pt: m.pt, cong_hang: m.cong_hang !== false });
  }
  const ids = mon.map((m) => m.product_id);
  if (new Set(ids).size !== ids.length) return loi(400, 'DOT_MON_SAI', 'Một món chỉ được thêm một lần vào đợt');
  if (ids.length) {
    // Đợt BẬT: món phải còn bán và có giá. Đợt TẮT: chỉ cần món có thật — món đã ngừng bán / về giá 0 không chặn thao tác Tắt (K5).
    const conBan = b.bat === false ? '' : 'is_active = 1 AND price > 0 AND ';
    const co = await db.query(`SELECT id FROM pos_products WHERE ${conBan}id IN (${ids.map(() => '?').join(',')})`, ids);
    if (co.length !== ids.length) return loi(400, 'DOT_MON_SAI', 'Có món không tồn tại, đã ngừng bán hoặc chưa có giá');
  }
  return { dot: { ten, tu_ngay: b.tu_ngay, den_ngay: b.den_ngay, kenh, bat: b.bat === false ? 0 : 1, mon } };
}

/** Món của đợt vừa lưu trùng món của đợt BẬT khác giao ngày và kênh → cảnh báo (không chặn). */
async function canhBaoTrung(dot, id) {
  if (!dot.bat || !dot.mon.length) return [];
  const ids = dot.mon.map((m) => m.product_id);
  return (await db.query(`SELECT m.product_id, p.name AS ten_mon, d.id AS dot_id, d.ten AS dot_ten, m.pt FROM pos_dot_giam_mon m
    JOIN pos_dot_giam d ON d.id = m.dot_id LEFT JOIN pos_products p ON p.id = m.product_id
    WHERE d.id <> ? AND d.bat = 1 AND d.tu_ngay <= ? AND d.den_ngay >= ? AND (d.kenh = 'ca_hai' OR ? = 'ca_hai' OR d.kenh = ?)
      AND m.product_id IN (${ids.map(() => '?').join(',')}) ORDER BY m.product_id, d.id`, [id, dot.den_ngay, dot.tu_ngay, dot.kenh, dot.kenh, ...ids]))
    .map((r) => ({ product_id: Number(r.product_id), ten_mon: r.ten_mon, dot_id: Number(r.dot_id), dot_ten: r.dot_ten, pt: Number(r.pt) }));
}

const dangMon = (m) => ({ product_id: Number(m.product_id), pt: Number(m.pt), cong_hang: !!Number(m.cong_hang) });
const dangDot = (d, mon) => ({ id: Number(d.id), ten: d.ten, tu_ngay: d.tu_ngay, den_ngay: d.den_ngay, kenh: d.kenh, bat: !!Number(d.bat), tao_luc: d.tao_luc,
  sua_luc: d.sua_luc, nguoi_sua: d.nguoi_sua, trang_thai: trangThai(d), so_mon: mon.length, mon });

/** Một đợt (kèm món + trạng thái) — null nếu không có. */
async function docDot(id) {
  const d = await db.queryOne('SELECT * FROM pos_dot_giam WHERE id = ?', [id]);
  if (!d) return null;
  return dangDot(d, (await db.query('SELECT product_id, pt, cong_hang FROM pos_dot_giam_mon WHERE dot_id = ? ORDER BY product_id', [id])).map(dangMon));
}

/** Mọi đợt (mới trước) kèm món — HAI câu rồi gom trong bộ nhớ (đợt không xoá, chỉ tắt → không đọc từng đợt). */
async function dsDot() {
  const [dots, mons] = await Promise.all([db.query('SELECT * FROM pos_dot_giam ORDER BY id DESC'),
    db.query('SELECT dot_id, product_id, pt, cong_hang FROM pos_dot_giam_mon ORDER BY product_id')]);
  const theoDot = new Map();
  for (const m of mons) theoDot.set(Number(m.dot_id), [...(theoDot.get(Number(m.dot_id)) || []), dangMon(m)]);
  return dots.map((d) => dangDot(d, theoDot.get(Number(d.id)) || []));
}

/** Lưu đợt (id null = tạo mới) trong MỘT giao dịch: đầu đợt + thay CẢ danh sách món. Sửa đợt không có → { loi 404 }. */
async function luuDot(dot, id, nguoi) {
  const now = getNow();
  const tx = await db.beginTransaction();
  try {
    let dotId = id;
    if (id == null) {
      dotId = Number((await tx.run('INSERT INTO pos_dot_giam (ten, tu_ngay, den_ngay, kenh, bat, tao_luc, nguoi_sua) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [dot.ten, dot.tu_ngay, dot.den_ngay, dot.kenh, dot.bat, now, nguoi])).lastInsertRowid);
    } else {
      const r = await tx.run('UPDATE pos_dot_giam SET ten = ?, tu_ngay = ?, den_ngay = ?, kenh = ?, bat = ?, sua_luc = ?, nguoi_sua = ? WHERE id = ?',
        [dot.ten, dot.tu_ngay, dot.den_ngay, dot.kenh, dot.bat, now, nguoi, id]);
      if (r.changes !== 1) { await tx.rollback(); return loi(404, 'DOT_KHONG_CO', 'Không tìm thấy đợt giảm giá này'); }
      await tx.run('DELETE FROM pos_dot_giam_mon WHERE dot_id = ?', [id]);
    }
    for (const m of dot.mon) {
      await tx.run('INSERT INTO pos_dot_giam_mon (dot_id, product_id, pt, cong_hang) VALUES (?, ?, ?, ?)', [dotId, m.product_id, m.pt, m.cong_hang ? 1 : 0]);
    }
    await tx.commit();
    return { id: dotId };
  } catch (e) {
    await tx.rollback();
    throw e;
  }
}

/** Dòng đơn → [{ ten, so_tien }] giảm theo đợt (tên LÚC bán), giữ thứ tự gặp. so_tien = (giá gốc − giá đợt) × số lượng. */
function tongTheoDot(items) {
  const theoTen = new Map();
  for (const it of items) {
    if (it.dot_unit_price == null || !it.ten_dot) continue;
    const g = Math.round((Number(it.unit_price) - Number(it.dot_unit_price)) * Number(it.quantity));
    if (g > 0) theoTen.set(it.ten_dot, (theoTen.get(it.ten_dot) || 0) + g);
  }
  return [...theoTen].map(([ten, so_tien]) => ({ ten, so_tien }));
}

module.exports = { KENH, PT_TOI_DA, trangThai, docDotChay, kiemDot, canhBaoTrung, docDot, dsDot, luuDot, tongTheoDot };
