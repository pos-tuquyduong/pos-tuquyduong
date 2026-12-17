/**
 * NHAN-MON-1 — nhãn món (Mới · Hot · Bán chạy · Đặc biệt…) là DỮ LIỆU (bảng pos_nhan_mon, bước *_nhan_mon.js). Món giữ mảng ID ở pos_products.nhan
 * (chuỗi JSON — ghi qua PUT /products/thong-tin, kiểm ở thongTinMon.chuanThongTin). Khuôn nhuCau.js:
 * - id số cố định: đổi tên / màu không đổi id → món giữ tích. Ẩn ≠ xoá: món GIỮ id nhãn ẩn, chỉ không hiện ở quầy / App.
 * - Xoá = gỡ id khỏi MỌI món + xoá dòng, trong giao dịch của chỗ gọi. Hàm ghi kiểm HẾT rồi mới ghi; lỗi { huy, loi: [status, code, lời] }.
 * - MỘT hàm quyết nhãn của món (chonNhan) cho CẢ quầy (layMenuQuay → nhan_hien) lẫn App (/api/kh/menu → nhan): chỉ nhãn đang hiện, theo thứ tự danh
 *   sách, tối đa TOI_DA_NHAN_MON. Nhãn ma_he_thong 'moi': món tạo trong N ngày (nhuCau.hamLaMoi — Cài đặt so_ngay_mon_moi) TỰ có nếu chưa đủ số nhãn
 *   tích đang hiện; tích tay thì giữ tới khi bỏ tích.
 */
const { getNow } = require('./helpers');
const { TOI_DA_NHAN_MON, docId } = require('./thongTinMon');
const { hamLaMoi, moNhatKy } = require('./nhuCau');
const anhThe = require('./anhThe');   // ANH-O-2: xoá nhãn có mã cố định → xoá luôn ảnh nhóm của mã đó (cùng khuôn xoá nhóm / quà ở anhThe.js)

const TEN_TOI_DA = 20;
const MA_MOI = 'moi';
const LY_DO = 'Cài đặt quán › Nhãn món';
/** Bộ màu cố định — phiếu A: đỏ / vàng / kem, không đen. mã → [tên, nền, chữ]. App nhận thẳng mã hex. */
const MAU_NHAN = { do: ['Đỏ', '#b91c1c', '#ffffff'], vang: ['Vàng', '#f59e0b', '#7f1d1d'], kem: ['Kem', '#fef3c7', '#92400e'] };

const loi = (status, code, chu) => ({ huy: true, loi: [status, code, chu] });
const chuanTen = (t) => { const s = typeof t === 'string' ? t.trim() : ''; const n = [...s].length; return n >= 1 && n <= TEN_TOI_DA ? s : null; };
const veMau = (ma) => { const m = MAU_NHAN[ma] || MAU_NHAN.do; return { mau: m[1], mau_chu: m[2] }; };

/** Danh sách theo thứ tự: [{ id, ten, mau (mã), thu_tu, hien, ma_he_thong }]. */
const docDs = async (csdl) => (await csdl.query('SELECT id, ten, mau, thu_tu, hien, ma_he_thong FROM pos_nhan_mon ORDER BY thu_tu, id'))
  .map((r) => ({ id: Number(r.id), ten: r.ten, mau: r.mau, thu_tu: Number(r.thu_tu), hien: Number(r.hien), ma_he_thong: r.ma_he_thong ?? null }));

const dsId = async (csdl) => (await csdl.query('SELECT id FROM pos_nhan_mon')).map((r) => Number(r.id));

/** Màn Cài đặt + form trang món: danh sách (kèm so_mon đang gắn) + bộ màu + toi_da. */
async function docCaiDat(csdl) {
  const [ds, mon] = await Promise.all([docDs(csdl), csdl.query("SELECT nhan FROM pos_products WHERE COALESCE(nhan, '') <> ''")]);
  const dem = new Map();
  for (const m of mon) for (const id of docId(m.nhan)) dem.set(id, (dem.get(id) || 0) + 1);
  return { nhan: ds.map((x) => ({ ...x, so_mon: dem.get(x.id) || 0 })), mau: Object.entries(MAU_NHAN).map(([ma, [ten, nen, chu]]) => ({ ma, ten, nen, chu })),
    toi_da: TOI_DA_NHAN_MON };
}

/** Lưu CẢ danh sách theo thứ tự gửi: [{ id?, ten, mau, hien }] — dòng không `id` = thêm mới. Phải đủ mọi id đang có, không trùng (xoá đi cửa riêng). */
async function luuDs(tx, ds, ai) {
  if (!Array.isArray(ds) || !ds.length) return loi(400, 'YEU_CAU_KHONG_HOP_LE', 'Danh sách nhãn không hợp lệ');
  const cu = await tx.query('SELECT * FROM pos_nhan_mon');
  const theoId = new Map(cu.map((r) => [Number(r.id), r]));
  const idGui = ds.map((d) => d?.id).filter((x) => x != null);
  if (idGui.length !== cu.length || new Set(idGui).size !== idGui.length || idGui.some((x) => !theoId.has(x))) {
    return loi(400, 'MA_KHONG_HOP_LE', 'Danh sách nhãn đã đổi ở máy khác — tải lại trang rồi sửa');
  }
  const moi = [];
  for (const d of ds) {
    const ten = chuanTen(d?.ten);
    if (!ten) return loi(400, 'TEN_KHONG_HOP_LE', `Tên nhãn từ 1 đến ${TEN_TOI_DA} ký tự`);
    if (!Object.hasOwn(MAU_NHAN, d.mau) || ![0, 1, true, false].includes(d.hien)) return loi(400, 'YEU_CAU_KHONG_HOP_LE', 'Màu hoặc ẩn / hiện không hợp lệ');
    moi.push({ id: d.id ?? null, ten, mau: d.mau, hien: Number(d.hien) });
  }
  const luc = getNow();
  const nk = moNhatKy(tx, ai, luc, LY_DO);
  for (const [i, d] of moi.entries()) {
    if (!d.id) {
      const r = await tx.run('INSERT INTO pos_nhan_mon (ten, mau, thu_tu, hien, tao_luc, sua_luc) VALUES (?, ?, ?, ?, ?, ?)', [d.ten, d.mau, i + 1, d.hien, luc, luc]);
      await nk('nhan_mon', Number(r.lastInsertRowid), d.ten, 'them', null, d.ten);
      continue;
    }
    const c = theoId.get(d.id);
    const doi = [['ten', d.ten], ['mau', d.mau], ['thu_tu', i + 1], ['hien', d.hien]].filter(([cot, v]) => String(c[cot]) !== String(v));
    if (!doi.length) continue;
    await tx.run(`UPDATE pos_nhan_mon SET ${doi.map(([cot]) => `${cot} = ?`).join(', ')}, sua_luc = ? WHERE id = ?`, [...doi.map((x) => x[1]), luc, c.id]);
    for (const [cot, v] of doi) await nk('nhan_mon', Number(c.id), d.ten, cot, c[cot], v);
  }
  return { nhan: (await docCaiDat(tx)).nhan };
}

/** Xoá một nhãn: gỡ id khỏi mọi món, xoá dòng. Trả { so_mon } = số món đã gỡ. */
async function xoa(tx, idGui, ai) {
  const id = /^\d+$/.test(String(idGui)) ? Number(idGui) : 0;
  const r = id ? await tx.queryOne('SELECT * FROM pos_nhan_mon WHERE id = ?', [id]) : null;
  if (!r) return loi(404, 'KHONG_THAY', 'Không thấy nhãn');
  const luc = getNow();
  const nk = moNhatKy(tx, ai, luc, LY_DO);
  const mon = (await tx.query("SELECT id, name, nhan FROM pos_products WHERE COALESCE(nhan, '') <> ''")).filter((m) => docId(m.nhan).includes(id));
  for (const m of mon) {
    const cu = docId(m.nhan);
    const con = cu.filter((x) => x !== id);
    await tx.run('UPDATE pos_products SET nhan = ?, updated_at = ? WHERE id = ?', [con.length ? JSON.stringify(con) : null, luc, m.id]);
    await nk('mon', Number(m.id), m.name, 'nhan', JSON.stringify(cu), JSON.stringify(con));
  }
  await tx.run('DELETE FROM pos_nhan_mon WHERE id = ?', [id]);
  if (Object.prototype.hasOwnProperty.call(anhThe.O_CO_DINH, r.ma_he_thong)) await anhThe.xoaTheoMa(tx, 'o', anhThe.O_CO_DINH[r.ma_he_thong]);   // ANH-O-2: Ẩn giữ ảnh, Xoá hẳn bỏ ảnh (không để ảnh mồ côi không ai xoá được)
  await nk('nhan_mon', id, r.ten, 'xoa', r.ten, null);
  return { so_mon: mon.length };
}

/** HÀM QUYẾT NHÃN (thuần). idTich = id món đã tích; dsHien = nhãn ĐANG HIỆN theo thứ tự; moi = món tạo trong N ngày → [{ id, ma, ten, mau, mau_chu }]
 *  (ma = ma_he_thong cố định cho App — nhãn chủ quán tự thêm → null). */
function chonNhan(idTich, dsHien, moi) {
  const tich = new Set(idTich);
  const nhanMoi = dsHien.find((x) => x.ma_he_thong === MA_MOI);
  const soTich = dsHien.filter((x) => tich.has(x.id)).length;
  if (nhanMoi && moi && soTich < TOI_DA_NHAN_MON) tich.add(nhanMoi.id);
  return dsHien.filter((x) => tich.has(x.id)).slice(0, TOI_DA_NHAN_MON).map((x) => ({ id: x.id, ma: x.ma_he_thong, ten: x.ten, ...veMau(x.mau) }));
}

/** Menu (quầy + App): đọc danh sách + số ngày "Mới" MỘT lần → (hàng pos_products) => nhãn hiện. Bảng hỏng → [] + log: menu KHÔNG chết vì nhãn (CLAUDE.md §5.3). */
async function choMenu(csdl) {
  let ds = [];
  try { ds = (await docDs(csdl)).filter((x) => x.hien === 1); } catch (e) { console.error('nhãn món (menu vẫn trả, không nhãn):', e.message); }
  const laMoi = await hamLaMoi(csdl);
  return (p) => chonNhan(docId(p.nhan), ds, laMoi(p.created_at));
}

module.exports = { TEN_TOI_DA, MAU_NHAN, MA_MOI, dsId, docCaiDat, luuDs, xoa, chonNhan, choMenu };
