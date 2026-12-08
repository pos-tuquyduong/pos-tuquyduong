/**
 * NHU-CAU-BANG-1 — bảng "Gắn nhu cầu cho món": nhóm, lọc, xếp (phép tính thuần; NhuCau.jsx vẽ, cong_cu/thu_NHUCAUBANG1.js thử).
 *  ncCua(m) = nhu cầu HIỆN TẠI của món (kể cả thay đổi chưa lưu) — lọc "chỉ món chưa gắn" (phiếu A8) và số món mỗi cột (A4) cùng đọc nó.
 *  Xếp "Ít nhu cầu" theo nhu cầu ĐÃ LƯU (m.nhu_cau): bấm một ô thì hàng KHÔNG nhảy chỗ dưới ngón tay (vòng soát 1 — chủ quán xác nhận khi thử tay).
 */
import { boDau } from '../Kho/chung.js';

export const KIEU_XEP = [['nhom', 'Theo nhóm'], ['ten', 'Tên A–Z'], ['it', 'Ít nhu cầu trước'], ['ban', 'Đang bán trước']];
const theoTen = (a, b) => a.name.localeCompare(b.name, 'vi');
const dangBan = (m) => (Number(m.is_active) ? 1 : 0);

/** Nhóm CÓ món, theo thứ tự nhóm thật (GET /products/nhom); mã không có trong danh sách (tải tên nhóm hỏng) → tên = mã, xếp sau theo mã. */
export function dsNhom(mon, nhom) {
  const co = new Set(mon.map((m) => m.category));
  const that = nhom.filter((g) => co.has(g.ma)).map((g) => ({ ma: g.ma, ten: g.ten }));
  const biet = new Set(that.map((g) => g.ma));
  return [...that, ...[...co].filter((c) => !biet.has(c)).sort((a, b) => a.localeCompare(b, 'vi')).map((c) => ({ ma: c, ten: c }))];
}

/** Dòng của bảng: { mon } — và khi xếp Theo nhóm, trước mỗi nhóm một { nhom: { ma, ten, so } } (so = số món nhóm đó còn sau lọc). */
export function locXep(mon, nhomDs, ncCua, { tim = '', locNhom = '', xep = 'nhom', chiChuaGan = false } = {}) {
  const q = boDau(tim.trim());
  const viTri = new Map(nhomDs.map((g, i) => [g.ma, i]));
  const thuTu = {
    nhom: (a, b) => viTri.get(a.category) - viTri.get(b.category) || dangBan(b) - dangBan(a),
    ten: theoTen,
    it: (a, b) => (a.nhu_cau || []).length - (b.nhu_cau || []).length || theoTen(a, b),
    ban: (a, b) => dangBan(b) - dangBan(a),
  }[xep];
  const ds = mon.filter((m) => (!q || boDau(m.name).includes(q)) && (!locNhom || m.category === locNhom) && (!chiChuaGan || !ncCua(m).length)).sort(thuTu);
  if (xep !== 'nhom') return ds.map((m) => ({ mon: m }));
  const so = new Map();
  ds.forEach((m) => so.set(m.category, (so.get(m.category) || 0) + 1));
  return ds.flatMap((m, i) => (i && ds[i - 1].category === m.category ? [{ mon: m }]
    : [{ nhom: { ...nhomDs[viTri.get(m.category)], so: so.get(m.category) } }, { mon: m }]));
}
