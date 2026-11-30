/**
 * KHO-DON-VI-1 — quy cách đóng gói (bảng kho_quy_cach, bước 040) + đổi số gõ theo đơn vị ở MÁY CHỦ.
 * - soLuu: MỘT chỗ cho mọi đường ghi (nhận · phát sinh · chỉnh tay · kiểm kê / bàn giao): dòng có `don_vi` → máy chủ đổi `so` (bỏ qua số màn gửi kèm);
 *   không có `don_vi` → giá trị cũ (đã ở đơn vị lưu) để hàm gọi đọc y như hôm nay (máy quầy chưa tải lại — K5).
 * - ganDonVi: gắn `don_vi_chon` (tinh.donViChon) vào dữ liệu gửi màn — màn không chép bảng hệ số.
 * - them / sua: chủ quán / quản lý (quyền kiểm ở duong.js). Số gõ theo đơn vị của nguyên liệu → lưu so_luu (đơn vị lưu).
 */
const tinh = require('./tinh');

const loi = (http, code, error) => ({ loi: [http, { error, code }] });
const dauHoi = (ds) => ds.map(() => '?').join(', ');
const docNL = (csdl, id) => csdl.queryOne('SELECT id, ten, don_vi_luu, don_vi_hien, he_so_doi FROM kho_nguyen_lieu WHERE id = ?', [id]);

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

/** Gắn don_vi_chon vào từng mục có id nguyên liệu (layId(mục) → id | null). Mục không có nguyên liệu (thành phẩm, món) giữ nguyên. Trả lại ds. */
async function ganDonVi(csdl, ds, layId = (x) => x.nguyen_lieu_id) {
  const ids = [...new Set((ds || []).map(layId).filter((x) => Number(x) > 0).map(Number))];
  if (!ids.length) return ds;
  const nl = new Map((await csdl.query(`SELECT id, don_vi_luu, don_vi_hien, he_so_doi FROM kho_nguyen_lieu WHERE id IN (${dauHoi(ids)})`, ids)).map((n) => [Number(n.id), n]));
  const qc = await dsBat(csdl, ids);
  for (const x of ds) {
    const id = Number(layId(x));
    if (nl.has(id)) x.don_vi_chon = tinh.donViChon(nl.get(id), qc.get(id) || []);
  }
  return ds;
}

/** Số theo đơn vị LƯU của một dòng. d = dòng màn gửi, cotCu = tên trường dạng cũ ('luong' | 'thuc'). Trả { so } | { loi }. */
async function soLuu(tx, nguyenLieuId, d, cotCu) {
  const donVi = d?.don_vi;
  if (donVi == null || donVi === '') return { so: d?.[cotCu] };
  if (d.so == null || String(d.so).trim() === '') return { so: '' };   // ô trống — hàm gọi hiểu như dạng cũ (bàn giao: = đúng chốt)
  const nl = Number(nguyenLieuId) > 0 ? await docNL(tx, Number(nguyenLieuId)) : null;
  if (!nl) {
    return Number(nguyenLieuId) > 0 ? loi(400, 'KHONG_THAY', 'Nguyên liệu không có')
      : loi(400, 'DON_VI_KHONG_DOI_DUOC', 'Thành phẩm / món gõ theo phần — không chọn đơn vị');
  }
  const he = tinh.heSoVeLuu(nl, donVi, (await dsBat(tx, [Number(nl.id)])).get(Number(nl.id)) || []);
  if (he == null) return loi(400, 'DON_VI_KHONG_DOI_DUOC', `Không đổi được "${donVi}" cho ${nl.ten}`);
  return { so: ['number', 'string'].includes(typeof d.so) ? Number(d.so) * he : NaN };
}

/** Mọi quy cách (cả đã tắt — màn Nguyên liệu bật lại được) + so_hien = số theo đơn vị hiện của nguyên liệu. */
async function docTatCa(csdl) {
  return (await csdl.query(`SELECT q.id, q.nguyen_lieu_id, q.don_vi, q.so_luu, q.dang_dung, l.don_vi_luu, l.don_vi_hien, l.he_so_doi FROM kho_quy_cach q
    JOIN kho_nguyen_lieu l ON l.id = q.nguyen_lieu_id ORDER BY q.nguyen_lieu_id, q.id`)).map(({ don_vi_luu, don_vi_hien, he_so_doi, ...q }) => ({ ...q,
    so_hien: tinh.doiRaDonVi({ don_vi_luu, don_vi_hien, he_so_doi }, q.so_luu, don_vi_hien || don_vi_luu) }));
}

/** "1 <quy cách> = so <so_don_vi>" → so_luu. so_don_vi trống = đơn vị hiện. Quy cách KHÔNG lồng quy cách (chủ quán 30.11: thùng gõ theo gam). */
function soQuyCach(nl, b) {
  const so = ['number', 'string'].includes(typeof b?.so) && String(b.so).trim() !== '' ? Number(b.so) : NaN;
  if (!(so > 0) || !Number.isFinite(so)) return loi(400, 'SO_SAI', 'Số của quy cách phải lớn hơn 0');
  const he = tinh.heSoVeLuu(nl, b.so_don_vi || nl.don_vi_hien || nl.don_vi_luu, []);
  if (he == null) return loi(400, 'DON_VI_KHONG_DOI_DUOC', `Không đổi được "${b.so_don_vi}" cho ${nl.ten}`);
  return { so: so * he };
}

async function them(csdl, b, nguoi, luc) {
  const nl = Number(b?.nguyen_lieu_id) > 0 ? await docNL(csdl, Number(b.nguyen_lieu_id)) : null;
  if (!nl) return loi(404, 'KHONG_THAY', 'Không thấy nguyên liệu');
  const ten = tinh.chuanDonVi(b.don_vi);
  if (!tinh.TEN_QUY_CACH.includes(ten) || [nl.don_vi_luu, nl.don_vi_hien].some((x) => tinh.chuanDonVi(x) === ten)) {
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

/** Nguyên liệu đã xoá hẳn → dọn quy cách của nó (chỉ khi nguyên liệu không còn). */
const donMoCoi = (csdl, nguyenLieuId) => csdl.run('DELETE FROM kho_quy_cach WHERE nguyen_lieu_id = ? AND NOT EXISTS (SELECT 1 FROM kho_nguyen_lieu WHERE id = ?)',
  [nguyenLieuId, nguyenLieuId]);

module.exports = { soLuu, ganDonVi, docTatCa, them, sua, donMoCoi };
