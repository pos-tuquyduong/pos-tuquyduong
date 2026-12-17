/**
 * KHO-2b / KHO-2c — chủ quán sửa phiếu (màn XemPhieu): ô ban đầu + thân gửi máy chủ. Hàm thuần — bài thử cong_cu/thu_KHO2c.js nạp bằng import().
 * Phiếu nhận: giá (đ / đơn vị hiện) và hạn (ngày) từng dòng, ghi chú phiếu; ô không đổi thì gửi nguyên số cũ. Giá đổi → gửi { gia, don_vi_gia },
 * máy chủ đổi về đ / đơn vị lưu (server/kho/quyCach.js — cùng đường màn Nhận hàng, KHO-THE-1 A4); màn không tự đổi / làm tròn giá.
 */
import { veLuu } from './chung.js';

const heSoHien = (d) => d.luong / d.luong_hien || 1;   // đơn vị lưu / 1 đơn vị hiện của dòng (máy chủ trả luong + luong_hien)
export const giaHien = (d) => (d.don_gia == null ? '' : String(Number((d.don_gia * heSoHien(d)).toFixed(3))));   // chỉ để hiện
export const ngayHan = (d) => String(d.han_dung || '').slice(0, 10);
/** Ô ban đầu khi bấm Sửa phiếu nhận: { ghi_chu, [dòng id]: { gia, han } }. */
export const themBanDau = (dl) => ({ ghi_chu: dl.phieu.ghi_chu || '', ...Object.fromEntries(dl.dong.map((d) => [d.id, { gia: giaHien(d), han: ngayHan(d) }])) });
/** " · đã dùng X" của dòng / món (máy chủ: phan_da_dung — cùng hàm với phép chặn huỷ); không dùng → ''. */
export function chuDaDung(dl, d) {
  const x = (dl.phan_da_dung || []).find((y) => (d.nguyen_lieu_id != null ? y.nguyen_lieu_id === d.nguyen_lieu_id : y.san_pham_id === d.san_pham_id));
  return x ? ` · đã dùng ${x.luong_hien} ${x.don_vi}` : '';
}

/** Thân sửa theo loại: số mới từng dòng (đơn vị hiện) → đúng dạng thân của đường tạo phiếu loại đó. */
export function thanSua(dl, sua, them) {
  const p = dl.phieu;
  const dong = dl.dong.filter((d) => Number(sua[d.id]) > 0).map((d) => ({ ...d, moi: veLuu(sua[d.id], heSoHien(d)) }));
  if (p.loai === 'DH') return { nguyen_lieu: dong.map((d) => ({ nguyen_lieu_id: d.nguyen_lieu_id, luong: d.moi })) };
  if (p.loai === 'PN') {
    return { ghi_chu: them.ghi_chu, dong: dong.map((d) => ({ nguyen_lieu_id: d.nguyen_lieu_id, luong: d.moi,
      ...(them[d.id].gia === giaHien(d) ? { don_gia: d.don_gia ?? null } : { gia: them[d.id].gia, don_vi_gia: d.don_vi }),
      han_dung: them[d.id].han === ngayHan(d) ? d.han_dung : them[d.id].han || null })) };
  }
  return { su_co: p.su_co, ghi_chu: p.ghi_chu, muc: dong.map((d) => (p.su_co === 'het_han' && d.lo_id ? { lo_id: d.lo_id, luong: d.moi }
    : d.nguyen_lieu_id ? { nguyen_lieu_id: d.nguyen_lieu_id, luong: d.moi, cho_mon_id: d.cho_mon_id } : { san_pham_id: d.san_pham_id, luong: d.moi })) };
}
