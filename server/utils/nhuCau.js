/**
 * NHU-CAU-1 — luật của danh sách nhu cầu (bảng pos_nhu_cau, bước 068). Món giữ mảng MÃ ở pos_products.nhu_cau (chuỗi JSON).
 * - Mã chữ cố định (6 mã cũ gieo ở 068; mã mới `nc_<hex>`), đổi tên / biểu tượng không đổi mã → món giữ tick.
 * - Ẩn ≠ xoá: món GIỮ mã ẩn (quầy, form Nhập vẫn thấy); chỉ App KH (/api/kh/menu — choApp) lọc ra mã đang hiện.
 * - Xoá = gỡ mã khỏi MỌI món + xoá ảnh + xoá dòng, trong giao dịch của chỗ gọi.
 * - Hàm ghi nhận `tx`, kiểm HẾT rồi mới ghi; lỗi trả { huy: true, loi: [status, code, lời] } (trongGiaoDich rollback). Mỗi thay đổi một dòng
 *   kho_nhat_ky_sua (đối tượng 'nhu_cau' — id số của bảng; 'mon' — id món) qua ghiNhatKy dùng chung của kho.
 * - Ảnh: kiểu THẬT theo byte đầu (loaiAnh), cỡ chặn ở bộ đọc thân (products.js, GIOI_HAN_ANH_NGUYEN_LIEU — vừa ô Excel sao lưu); đường dẫn mang phiên bản.
 */
const crypto = require('crypto');
const { getNow, truGiay } = require('./helpers');
const { DO_DAI_PHIEN_BAN, loaiAnh } = require('./anhMon');
const { docMang } = require('./thongTinMon');

const BIEU_TUONG = ['moon', 'blossom', 'flame', 'sun', 'swirl', 'drop', 'leaf', 'heart', 'tea'];   // bộ mã App KH (thư 06.12 mục 2); màn POS: BieuTuongNhuCau.jsx
const TEN_TOI_DA = 24;
const KHOA_SO_NGAY = 'so_ngay_mon_moi';   // nhãn "Mới" của App: món tạo trong N ngày; 0 = tắt
const SO_NGAY_MAC_DINH = 7;
const SO_NGAY_TOI_DA = 365;
const MAU_MA = /^[a-z0-9_]{1,40}$/;
const LY_DO = 'Cài đặt quán › App khách hàng › Nhu cầu';

const loi = (status, code, chu) => ({ huy: true, loi: [status, code, chu] });
const duongAnh = (ma, phienBan) => `/api/pos/products/nhu-cau/anh/${ma}/${phienBan}`;
const chuanTen = (t) => { const s = typeof t === 'string' ? t.trim() : ''; const n = [...s].length; return n >= 1 && n <= TEN_TOI_DA ? s : null; };
/** Số ngày "Mới": số nguyên 0…365 (chuỗi hoặc số) → số; khác → null. PUT /settings và choApp cùng gọi. */
const chuanSoNgay = (v) => (/^\d{1,3}$/.test(String(v ?? '').trim()) && Number(v) <= SO_NGAY_TOI_DA ? Number(v) : null);
const timNhuCau = (tx, ma) => (MAU_MA.test(String(ma || '')) ? tx.queryOne('SELECT * FROM pos_nhu_cau WHERE ma = ?', [ma]) : null);

/** Bút ghi nhật ký của MỘT lượt ghi (cùng mã lượt). lyDo: NHAN-MON-1 dùng lại cho nhãn món. */
function moNhatKy(tx, ai, luc, lyDo = LY_DO) {
  const { ghiNhatKy, maLuotMoi } = require('../kho/ghiNguyenLieu');   // nạp muộn — chuỗi nạp của kho nặng (cùng cách các mục kho khác)
  const maLuot = maLuotMoi(luc);
  return (doiTuong, id, ten, truong, cu, moi) => ghiNhatKy(tx, { id, ten, truong, cu: cu == null ? null : String(cu), moi: moi == null ? null : String(moi) },
    { doiTuong, lyDo, nguoi: ai, luc, maLuot });
}

/** Danh sách theo thứ tự: [{ ma, ten, icon, anh (đường dẫn | null), thu_tu, hien }]. */
async function docDs(csdl, { chiHien = false } = {}) {
  const ds = await csdl.query(`SELECT n.ma, n.ten, n.icon, n.thu_tu, n.hien, a.phien_ban FROM pos_nhu_cau n LEFT JOIN pos_anh_nhu_cau a ON a.ma = n.ma
    ${chiHien ? 'WHERE n.hien = 1 ' : ''}ORDER BY n.thu_tu, n.id`);
  return ds.map((r) => ({ ma: r.ma, ten: r.ten, icon: r.icon, anh: r.phien_ban ? duongAnh(r.ma, r.phien_ban) : null, thu_tu: Number(r.thu_tu), hien: Number(r.hien) }));
}

const dsMa = async (csdl) => (await csdl.query('SELECT ma FROM pos_nhu_cau')).map((r) => r.ma);

/**
 * Màn Cài đặt + form Nhập + ⓘ quầy: danh sách + MỌI món có thể gắn nhu cầu (kể cả giá 0, tắt bán, nhóm tắt App — rộng hơn menuKhach; chỉ loại topping không giá bán riêng). Mảng mã của món chỉ giữ
 * mã CÒN trong bảng (cả mã ẩn): mã đã xoá còn sót (khôi phục sao lưu cũ, đua với xoá) không ra màn → bảng tick gửi lại danh sách sạch, không kẹt 400.
 */
async function docCaiDat(csdl) {
  const [ds, mon] = await Promise.all([docDs(csdl), csdl.query(`SELECT id, name, category, is_active, nhu_cau FROM pos_products
    WHERE COALESCE(la_topping, 0) = 0 OR COALESCE(gia_ban_rieng, 0) > 0 ORDER BY sort_order, name`)]);
  const co = new Set(ds.map((x) => x.ma));
  return { nhu_cau: ds, mon: mon.map((m) => ({ id: Number(m.id), name: m.name, category: m.category, is_active: Number(m.is_active), nhu_cau: docMang(m.nhu_cau).filter((x) => co.has(x)) })) };
}

/** Lưu CẢ danh sách theo thứ tự gửi: [{ ma?, ten, icon, hien }] — dòng không `ma` = thêm mới. Phải đủ mọi mã đang có, không trùng (xoá đi cửa riêng). */
async function luuDs(tx, ds, ai) {
  if (!Array.isArray(ds) || !ds.length) return loi(400, 'YEU_CAU_KHONG_HOP_LE', 'Danh sách nhu cầu không hợp lệ');
  const cu = await tx.query('SELECT * FROM pos_nhu_cau');
  const theoMa = new Map(cu.map((r) => [r.ma, r]));
  const maGui = ds.map((d) => d?.ma).filter((m) => m != null);
  if (maGui.length !== cu.length || new Set(maGui).size !== maGui.length || maGui.some((m) => !theoMa.has(m))) {
    return loi(400, 'MA_KHONG_HOP_LE', 'Danh sách nhu cầu đã đổi ở máy khác — tải lại trang rồi sửa');
  }
  const moi = [];
  for (const d of ds) {
    const ten = chuanTen(d?.ten);
    if (!ten) return loi(400, 'TEN_KHONG_HOP_LE', `Tên nhu cầu từ 1 đến ${TEN_TOI_DA} ký tự`);
    if (!BIEU_TUONG.includes(d.icon) || ![0, 1, true, false].includes(d.hien)) return loi(400, 'YEU_CAU_KHONG_HOP_LE', 'Biểu tượng hoặc ẩn / hiện không hợp lệ');
    moi.push({ ma: d.ma ?? null, ten, icon: d.icon, hien: Number(d.hien) });
  }
  const luc = getNow();
  const nk = moNhatKy(tx, ai, luc);
  for (const [i, d] of moi.entries()) {
    if (!d.ma) {
      const ma = `nc_${crypto.randomBytes(4).toString('hex')}`;
      const r = await tx.run('INSERT INTO pos_nhu_cau (ma, ten, icon, thu_tu, hien, tao_luc, sua_luc) VALUES (?, ?, ?, ?, ?, ?, ?)', [ma, d.ten, d.icon, i + 1, d.hien, luc, luc]);
      await nk('nhu_cau', Number(r.lastInsertRowid), d.ten, 'them', null, ma);
      continue;
    }
    const c = theoMa.get(d.ma);
    const doi = [['ten', d.ten], ['icon', d.icon], ['thu_tu', i + 1], ['hien', d.hien]].filter(([cot, v]) => String(c[cot]) !== String(v));
    if (!doi.length) continue;
    await tx.run(`UPDATE pos_nhu_cau SET ${doi.map(([cot]) => `${cot} = ?`).join(', ')}, sua_luc = ? WHERE id = ?`, [...doi.map((x) => x[1]), luc, c.id]);
    for (const [cot, v] of doi) await nk('nhu_cau', Number(c.id), d.ten, cot, c[cot], v);
  }
  return { nhu_cau: await docDs(tx) };
}

/** Xoá một nhu cầu: gỡ mã khỏi mọi món, xoá ảnh, xoá dòng. Trả { so_mon } = số món đã gỡ. */
async function xoa(tx, ma, ai) {
  const r = await timNhuCau(tx, ma);
  if (!r) return loi(404, 'KHONG_THAY', 'Không thấy nhu cầu');
  const luc = getNow();
  const nk = moNhatKy(tx, ai, luc);
  const mon = (await tx.query('SELECT id, name, nhu_cau FROM pos_products WHERE nhu_cau LIKE ?', [`%"${ma}"%`])).filter((m) => docMang(m.nhu_cau).includes(ma));
  for (const m of mon) {
    const cu = docMang(m.nhu_cau);
    const con = cu.filter((x) => x !== ma);
    await tx.run('UPDATE pos_products SET nhu_cau = ?, updated_at = ? WHERE id = ?', [con.length ? JSON.stringify(con) : null, luc, m.id]);
    await nk('mon', Number(m.id), m.name, 'nhu_cau', JSON.stringify(cu), JSON.stringify(con));
  }
  await tx.run('DELETE FROM pos_anh_nhu_cau WHERE ma = ?', [ma]);
  await tx.run('DELETE FROM pos_nhu_cau WHERE id = ?', [r.id]);
  await nk('nhu_cau', Number(r.id), r.ten, 'xoa', r.ten, null);
  return { so_mon: mon.length };
}

/** Bảng tick: [{ id (món), nhu_cau[] }] — kiểm HẾT (món có thật, mã ∈ bảng, không trùng) rồi chỉ ghi món đổi. Trả { so_mon } = số món đã đổi. */
async function luuBang(tx, ds, ai) {
  const id = Array.isArray(ds) ? ds.map((d) => Number(d?.id)) : [];
  if (!id.length || id.some((x) => !Number.isInteger(x) || x <= 0) || new Set(id).size !== id.length) return loi(400, 'YEU_CAU_KHONG_HOP_LE', 'Danh sách món không hợp lệ');
  const maCo = new Set(await dsMa(tx));
  if (ds.some((d) => !Array.isArray(d.nhu_cau) || d.nhu_cau.some((m) => !maCo.has(m)) || new Set(d.nhu_cau).size !== d.nhu_cau.length)) {
    return loi(400, 'MA_KHONG_HOP_LE', 'Có nhu cầu không còn trong danh sách — tải lại trang rồi tick lại');
  }
  const mon = new Map((await tx.query(`SELECT id, name, nhu_cau FROM pos_products WHERE id IN (${id.map(() => '?').join(', ')})`, id)).map((m) => [Number(m.id), m]));
  if (id.some((x) => !mon.has(x))) return loi(404, 'KHONG_THAY', 'Có món không còn — tải lại trang');
  const luc = getNow();
  const nk = moNhatKy(tx, ai, luc);
  let soMon = 0;
  for (const d of ds) {
    const m = mon.get(Number(d.id));
    const cu = docMang(m.nhu_cau);
    if (JSON.stringify(cu) === JSON.stringify(d.nhu_cau)) continue;
    await tx.run('UPDATE pos_products SET nhu_cau = ?, updated_at = ? WHERE id = ?', [d.nhu_cau.length ? JSON.stringify(d.nhu_cau) : null, luc, m.id]);
    await nk('mon', Number(m.id), m.name, 'nhu_cau', JSON.stringify(cu), JSON.stringify(d.nhu_cau));
    soMon++;
  }
  return { so_mon: soMon };
}

/** Ảnh riêng của nhu cầu (tải lại = thay). buf = byte thô đã qua bộ đọc thân có trần. */
async function ghiAnh(tx, ma, buf, ai) {
  const r = await timNhuCau(tx, ma);
  if (!r) return loi(404, 'KHONG_THAY', 'Không thấy nhu cầu');
  const kieu = Buffer.isBuffer(buf) ? loaiAnh(buf) : null;   // kiểu THẬT theo byte đầu, bỏ qua Content-Type khai
  if (!kieu) return loi(400, 'ANH_KHONG_HOP_LE', 'Ảnh phải là JPEG, PNG hoặc WebP thật');
  const phienBan = crypto.createHash('sha256').update(buf).digest('hex').slice(0, DO_DAI_PHIEN_BAN);
  const luc = getNow();
  await tx.run(`INSERT INTO pos_anh_nhu_cau (ma, kieu, du_lieu, co, phien_ban, sua_luc) VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(ma) DO UPDATE SET kieu = excluded.kieu, du_lieu = excluded.du_lieu, co = excluded.co, phien_ban = excluded.phien_ban, sua_luc = excluded.sua_luc`,
  [ma, kieu, buf.toString('base64'), buf.length, phienBan, luc]);
  await moNhatKy(tx, ai, luc)('nhu_cau', Number(r.id), r.ten, 'anh', null, phienBan);
  return { anh: duongAnh(ma, phienBan), co: buf.length };
}

async function xoaAnh(tx, ma, ai) {
  const r = await timNhuCau(tx, ma);
  if (!r) return loi(404, 'KHONG_THAY', 'Không thấy nhu cầu');
  const x = await tx.run('DELETE FROM pos_anh_nhu_cau WHERE ma = ?', [ma]);
  if (x.changes) await moNhatKy(tx, ai, getNow())('nhu_cau', Number(r.id), r.ten, 'anh', 'có ảnh', null);
  return {};
}

/** Byte ảnh cho đường đọc công khai — phiên bản không khớp bản hiện tại → null. */
const docAnh = (csdl, ma, phienBan) => csdl.queryOne('SELECT kieu, du_lieu FROM pos_anh_nhu_cau WHERE ma = ? AND phien_ban = ?', [ma, phienBan]);

/**
 * /api/kh/menu: ds = nhu cầu ĐANG HIỆN theo thứ tự, ĐÚNG khoá hợp đồng { id (= mã chữ), ten, anh, icon, thu_tu }; loc(mảng mã món) = chỉ mã đang hiện;
 * laMoi(created_at) = tạo trong N ngày (KHOA_SO_NGAY, vắng = 7, 0 = tắt; so chuỗi giờ VN dạng T — bước 012 / khôi phục sao lưu đã chuẩn hoá cột này,
 * server/utils/chuanHoaGio.js). Bảng nhu cầu hỏng → ds [] + log:
 * menu KHÔNG chết vì nhu cầu (CLAUDE.md §5.3).
 */
async function choApp(csdl) {
  let ds = [];
  try { ds = await docDs(csdl, { chiHien: true }); } catch (e) { console.error('nhu cầu (menu vẫn trả, không nhu cầu):', e.message); }
  const hien = new Set(ds.map((x) => x.ma));
  return {
    ds: ds.map((x) => ({ id: x.ma, ten: x.ten, anh: x.anh, icon: x.icon, thu_tu: x.thu_tu })),
    loc: (maMon) => (maMon || []).filter((m) => hien.has(m)),
    laMoi: await hamLaMoi(csdl),
  };
}

/** laMoi(created_at) = món tạo trong N ngày (KHOA_SO_NGAY, vắng = 7, 0 = tắt). choApp (`moi` của App) và nhãn "Mới" (utils/nhanMon.js) cùng gọi. */
async function hamLaMoi(csdl) {
  const soNgay = chuanSoNgay((await csdl.queryOne('SELECT value FROM pos_settings WHERE key = ?', [KHOA_SO_NGAY]))?.value) ?? SO_NGAY_MAC_DINH;
  const moc = soNgay > 0 ? truGiay(soNgay * 86400) : null;
  return (tao) => !!moc && !!tao && String(tao).slice(0, 19) >= moc;
}

module.exports = { BIEU_TUONG, TEN_TOI_DA, KHOA_SO_NGAY, SO_NGAY_MAC_DINH, MAU_MA, chuanSoNgay, dsMa, docCaiDat, luuDs, xoa, luuBang, ghiAnh, xoaAnh, docAnh, choApp, hamLaMoi, moNhatKy };
