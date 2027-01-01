/**
 * BAN-THAT-2 — hàm thuần của phần chọn Giữ / Xoá. Máy chủ kiểm lại đúng luật này (server/ban_that/donVi.js, xoaThu.js docChon): giữ A mà A cần B (`can`) thì B cũng giữ.
 * chon = { [id]: 'giu' | 'xoa' } — chỉ các dòng hiện trên màn (`an` = máy tự lo). Bấm sau thắng: chọn một dòng thì các dòng dính theo tự đổi cho khớp, không bao giờ kẹt.
 */
const diHet = (dau, buoc) => {
  const ra = new Set(), cho = [...dau];
  while (cho.length) { const x = cho.pop(); if (!ra.has(x)) { ra.add(x); cho.push(...(buoc.get(x) || [])); } }
  return ra;
};

/** → { chon, keo: số dòng khác đã chọn mà bị đổi theo, them: số dòng khác chưa chọn mà được chọn theo } */
export function datChon(donVi, chon, ids, gia) {
  const buoc = new Map();
  for (const d of donVi) for (const c of d.can) { const [tu, den] = gia === 'giu' ? [d.id, c] : [c, d.id]; buoc.set(tu, [...(buoc.get(tu) || []), den]); }
  const hien = new Set(donVi.filter((d) => !d.an).map((d) => d.id)), bam = new Set(ids), moi = { ...chon };
  let keo = 0, them = 0;
  for (const id of diHet(ids, buoc)) { if (!hien.has(id)) continue; if (!bam.has(id) && moi[id] !== gia) { if (moi[id]) keo++; else them++; } moi[id] = gia; }
  return { chon: moi, keo, them };
}

export const NHOM = [
  { ma: 'khach', ten: 'Khách còn số', giu: 'Giữ', xoa: 'Về 0', phu: 'Ví, điểm, thẻ, gói, voucher. Đơn trả bằng ví, gói đi theo khách.' },
  { ma: 'ngan_hang', ten: 'Đơn chuyển khoản, App, sàn', giu: 'Giữ', xoa: 'Xoá', phu: 'Có tiền vào tài khoản. Đơn của khách thật thì nên giữ: vẫn là doanh thu phải khai.' },
  { ma: 'tien_mat', ten: 'Đơn tiền mặt', giu: 'Giữ', xoa: 'Xoá', phu: '' },
];
export const chuaChon = (donVi, chon) => donVi.filter((d) => !d.an && !chon[d.id]).length;
export const thanGui = (chon) => ({ giu: Object.keys(chon).filter((k) => chon[k] === 'giu'), xoa: Object.keys(chon).filter((k) => chon[k] === 'xoa') });
/** Gõ thường, dư khoảng trắng, dấu tổ hợp kiểu iPhone đều nhận (cùng luật gonChu của máy chủ). */
export const dungChu = (go, chu) => String(go || '').normalize('NFC').trim().replace(/\s+/g, ' ').toUpperCase() === chu;
/** Cộng theo lựa chọn (đơn lẻ + đơn đi theo khách) → { don, tien }. */
export const cong = (donVi, chon, gia) => donVi.reduce((t, d) => (chon[d.id] === gia ? { don: t.don + d.so_don, tien: t.tien + d.tien } : t), { don: 0, tien: 0 });
/** Danh sách vừa đọc lại (có đơn mới): dòng nào y như cũ thì giữ lựa chọn cũ, chỉ hỏi dòng mới hoặc đã đổi. */
export function giuLuaChon(cu, moi, chon) {
  const truoc = new Map((cu || []).map((d) => [d.id, JSON.stringify(d)]));
  return Object.fromEntries(moi.filter((d) => !d.an && chon[d.id] && truoc.get(d.id) === JSON.stringify(d)).map((d) => [d.id, chon[d.id]]));
}
/** Chưa bấm xoá được vì còn thiếu gì — câu nói với chủ quán, '' = đủ. */
export function conThieu({ x, chon, daTai, go }) {
  if (x.dang_test) return 'Quầy đang test. Kết thúc test trước';
  if (x.dang_do.length) return `Còn ${x.dang_do.join(', ')}. Làm xong rồi mở lại trang này`;
  const con = chuaChon(x.don_vi, chon);
  if (con) return `Còn ${con.toLocaleString('vi-VN')} dòng chưa chọn Giữ hay Xoá`;
  if (!daTai) return 'Tải bản sao về máy trước';
  return dungChu(go, x.chu) ? '' : `Gõ chữ ${x.chu}`;
}
