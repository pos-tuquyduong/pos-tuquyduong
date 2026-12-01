/**
 * KHO-DON-VI-1 — quy cách đóng gói (bảng kho_quy_cach, bước 040) + đổi số gõ theo đơn vị ở MÁY CHỦ (một phép đổi: tinh.doiVeLuu).
 * - boDoi: MỘT chỗ cho mọi đường ghi (nhận · phát sinh · chỉnh tay · kiểm kê / bàn giao): đọc nguyên liệu + quy cách đang bật của mọi dòng có
 *   `don_vi` bằng 2 truy vấn cho cả phiếu (không mỗi dòng một lượt Turso); dòng có `don_vi` → đổi `so` (bỏ qua số màn gửi kèm); không có
 *   `don_vi` → giá trị cũ (đã ở đơn vị lưu) để hàm gọi đọc y như hôm nay (máy quầy chưa tải lại — K5).
 * - ganDonVi: gắn `don_vi_chon` (tinh.donViChon) vào dữ liệu gửi màn — màn không chép bảng hệ số.
 * - them / sua: chủ quán / quản lý (quyền kiểm ở duongQuyCach.js). Số gõ theo đơn vị của nguyên liệu → lưu so_luu (đơn vị lưu).
 */
const tinh = require('./tinh');
const { dauHoi } = require('./duLieu');

const loi = (http, code, error) => ({ loi: [http, { error, code }] });
const COT_NL = 'id, ten, don_vi_luu, don_vi_hien, he_so_doi';
const docNL = (csdl, id) => csdl.queryOne(`SELECT ${COT_NL} FROM kho_nguyen_lieu WHERE id = ?`, [id]);
/** MỘT vị từ "dòng gõ theo đơn vị" — dùng chung ở mọi chỗ (cả chỗ chọn lô để đọc trước — phatSinh.js). */
const coDonVi = (d) => d?.don_vi != null && d.don_vi !== '';
const laSo = (x) => ['number', 'string'].includes(typeof x) && String(x).trim() !== '';

/** Quy cách ĐANG BẬT theo nguyên liệu: Map id → [{ don_vi, so_luu }]. */
async function dsBat(csdl, ids) {
  const ra = new Map();
  if (!ids.length) return ra;
  for (const q of await csdl.query(`SELECT nguyen_lieu_id, don_vi, so_luu FROM kho_quy_cach WHERE dang_dung = 1 AND nguyen_lieu_id IN (${dauHoi(ids)}) ORDER BY id`, ids)) {
    const id = Number(q.nguyen_lieu_id);
    ra.set(id, [...(ra.get(id) || []), { don_vi: q.don_vi, so_luu: Number(q.so_luu) }]);
  }
  return ra;
}

/** Nguyên liệu (Map id → dòng) + quy cách đang bật (Map id → [...]) của các id — 2 truy vấn, 0 khi danh sách rỗng. */
async function docNLQC(csdl, cacId) {
  const ids = [...new Set(cacId.filter((x) => Number(x) > 0).map(Number))];
  const nl = new Map(ids.length ? (await csdl.query(`SELECT ${COT_NL} FROM kho_nguyen_lieu WHERE id IN (${dauHoi(ids)})`, ids)).map((n) => [Number(n.id), n]) : []);
  return { nl, qc: await dsBat(csdl, [...nl.keys()]) };
}

/** Gắn don_vi_chon vào từng mục có id nguyên liệu (layId(mục) → id | null). Mục không có nguyên liệu (thành phẩm, món) giữ nguyên. Trả lại ds. */
async function ganDonVi(csdl, ds, layId = (x) => x.nguyen_lieu_id) {
  const { nl, qc } = await docNLQC(csdl, (ds || []).map(layId));
  for (const x of ds || []) {
    const id = Number(layId(x));
    if (nl.has(id)) x.don_vi_chon = tinh.donViChon(nl.get(id), qc.get(id) || []);
  }
  return ds;
}

/** "so × đơn vị" → { so } theo đơn vị lưu (tinh.doiVeLuu) hoặc { loi } khi không đổi được. */
function doi(nl, so, donVi, quyCach) {
  try { return { so: tinh.doiVeLuu(nl, so, donVi, quyCach) }; } catch (e) {
    if (e.code !== 'DON_VI_KHONG_DOI_DUOC') throw e;
    return loi(400, 'DON_VI_KHONG_DOI_DUOC', `Không đổi được "${donVi}" cho ${nl.ten}`);
  }
}

/**
 * Bộ đổi cho MỘT lần ghi: ds = các dòng màn gửi, layId(dòng) → id nguyên liệu, cotCu = trường dạng cũ ('luong' | 'thuc').
 * Trả hàm (dòng) → { so } | { loi }. Không dòng nào có don_vi → 0 truy vấn.
 */
async function boDoi(tx, ds, layId, cotCu) {
  const { nl, qc } = await docNLQC(tx, (ds || []).filter(coDonVi).map(layId));
  return (d) => {
    if (!coDonVi(d)) return { so: d?.[cotCu] };
    if (d.so == null || String(d.so).trim() === '') return { so: '' };   // ô trống — hàm gọi hiểu như dạng cũ (bàn giao: = đúng chốt)
    const id = Number(layId(d));
    if (!nl.has(id)) {
      return id > 0 ? loi(400, 'KHONG_THAY', 'Nguyên liệu không có')
        : loi(400, 'DON_VI_KHONG_DOI_DUOC', 'Dòng này không chọn đơn vị được (thành phẩm / món gõ theo phần, hoặc nguyên liệu / lô không có)');
    }
    return doi(nl.get(id), laSo(d.so) ? d.so : NaN, d.don_vi, qc.get(id) || []);
  };
}

/** Mọi quy cách (cả đã tắt — màn Nguyên liệu bật lại được) + so_hien = số theo đơn vị hiện của nguyên liệu. */
async function docTatCa(csdl) {
  return (await csdl.query(`SELECT q.id, q.nguyen_lieu_id, q.don_vi, q.so_luu, q.dang_dung, l.don_vi_luu, l.don_vi_hien, l.he_so_doi FROM kho_quy_cach q
    JOIN kho_nguyen_lieu l ON l.id = q.nguyen_lieu_id ORDER BY q.nguyen_lieu_id, q.id`)).map(({ don_vi_luu, don_vi_hien, he_so_doi, ...q }) => ({ ...q,
    so_hien: soHien({ don_vi_luu, don_vi_hien, he_so_doi }, q.so_luu) }));
}
/** so_luu → số theo đơn vị hiện; nguyên liệu thiếu đơn vị → null (không làm hỏng cả danh sách). */
function soHien(nl, soLuu) {
  try { return tinh.doiRaDonVi(nl, soLuu, nl.don_vi_hien || nl.don_vi_luu); } catch { return null; }
}

/** Màn Nguyên liệu (chủ quán / quản lý): mọi quy cách + tên còn thêm được theo từng nguyên liệu (máy chủ lọc — màn không chuẩn hoá tên). */
async function choManNguyenLieu(csdl, dsNL) {
  const quy_cach = await docTatCa(csdl);
  return { quy_cach, ten_quy_cach_them: Object.fromEntries(dsNL.map((n) => [n.id,
    tinh.tenQuyCachThemDuoc(n, quy_cach.filter((q) => Number(q.nguyen_lieu_id) === Number(n.id)).map((q) => q.don_vi))])) };
}

/** "1 <quy cách> = so <so_don_vi>" → so_luu. so_don_vi trống = đơn vị hiện. Quy cách KHÔNG lồng quy cách (chủ quán 30.11: thùng gõ theo gam). */
function soQuyCach(nl, b) {
  const so = laSo(b?.so) ? Number(b.so) : NaN;
  if (!(so > 0) || !Number.isFinite(so)) return loi(400, 'SO_SAI', 'Số của quy cách phải lớn hơn 0');
  return doi(nl, so, b.so_don_vi || nl.don_vi_hien || nl.don_vi_luu, []);
}

async function them(csdl, b, nguoi, luc) {
  const nl = Number(b?.nguyen_lieu_id) > 0 ? await docNL(csdl, Number(b.nguyen_lieu_id)) : null;
  if (!nl) return loi(404, 'KHONG_THAY', 'Không thấy nguyên liệu');
  const ten = tinh.chuanDonVi(b.don_vi);
  const daCo = (await csdl.query('SELECT don_vi FROM kho_quy_cach WHERE nguyen_lieu_id = ?', [nl.id])).map((q) => q.don_vi);
  if (!tinh.tenQuyCachThemDuoc(nl, daCo).includes(ten)) {   // cùng hàm với danh sách màn chọn
    if (daCo.some((x) => tinh.chuanDonVi(x) === ten)) return loi(409, 'TEN_TRUNG', `Nguyên liệu đã có quy cách "${ten}" — sửa / bật lại dòng đó`);
    return loi(400, 'DON_VI_SAI', `Tên quy cách chọn trong: ${tinh.TEN_QUY_CACH.join(', ')} (không trùng đơn vị của nguyên liệu)`);
  }
  const s = soQuyCach(nl, b);
  if (s.loi) return s;
  const kq = await csdl.run('INSERT INTO kho_quy_cach (nguyen_lieu_id, don_vi, so_luu, nguoi, tao_luc) VALUES (?, ?, ?, ?, ?)', [nl.id, ten, s.so, nguoi, luc]);
  return { id: Number(kq.lastInsertRowid) };
}

/** Sửa số (so + so_don_vi) và / hoặc bật / tắt (dang_dung). Tên quy cách không đổi (đổi tên = tắt rồi thêm mới). */
async function sua(csdl, id, b, luc) {
  const q = await csdl.queryOne('SELECT id, nguyen_lieu_id, so_luu, dang_dung FROM kho_quy_cach WHERE id = ?', [id]);
  const nl = q && await docNL(csdl, Number(q.nguyen_lieu_id));
  if (!nl) return loi(404, 'KHONG_THAY', 'Không thấy quy cách');
  let soMoi = Number(q.so_luu);
  if (b?.so !== undefined) {
    const s = soQuyCach(nl, b);
    if (s.loi) return s;
    soMoi = s.so;
  }
  const bat = b?.dang_dung === undefined ? Number(q.dang_dung) : (Number(b.dang_dung) ? 1 : 0);
  await csdl.run('UPDATE kho_quy_cach SET so_luu = ?, dang_dung = ?, sua_luc = ? WHERE id = ?', [soMoi, bat, luc, id]);
  return {};
}

/** Nguyên liệu vừa xoá hẳn (cùng giao dịch) → dọn quy cách của nó (chỉ khi nguyên liệu không còn). */
const donMoCoi = (tx, nguyenLieuId) => tx.run('DELETE FROM kho_quy_cach WHERE nguyen_lieu_id = ? AND NOT EXISTS (SELECT 1 FROM kho_nguyen_lieu WHERE id = ?)',
  [nguyenLieuId, nguyenLieuId]);

module.exports = { coDonVi, boDoi, ganDonVi, choManNguyenLieu, them, sua, donMoCoi };
