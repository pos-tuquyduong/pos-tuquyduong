/** BAOCAO-MON-1 — câu chữ của tab Món & người bán: hàm thuần, số do máy chủ tính (server/bao_cao/). Bài thử cong_cu/thu_BAOCAOMON1.js. */
import { dinhDangTien } from '../../utils/hoaDon.js';

export const so = (n) => (Number(n) || 0).toLocaleString('vi-VN');
/** 12.345.678 → "12,3 triệu"; dưới một triệu ghi đủ. */
export const tienGon = (n) => (Math.abs(n) >= 1e6 ? `${(Math.round(n / 1e5) / 10).toLocaleString('vi-VN')} triệu` : dinhDangTien(n));
export const gioKhung = (k) => `${k.tu} – ${k.den} giờ`;
/** Tên buổi đứng giữa câu: "Sáng" → "buổi sáng", "Buổi khuya" → "buổi khuya", tên tự đặt khác → giờ "Cao điểm". */
export const tenBuoi = (ten) => { const t = ten.toLowerCase(); return /^buổi\s/.test(t) ? t : /^(sáng|trưa|chiều|tối|đêm|khuya)(\s|$)/.test(t) ? `buổi ${t}` : `giờ "${ten}"`; };
const hoa = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const ngayThang = (d) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;

const TEN_NUT = { today: 'Hôm nay', yesterday: 'Hôm qua', '7days': '7 ngày qua', thisMonth: 'Tháng này', lastMonth: 'Tháng trước' };
export const tenKy = (ky) => TEN_NUT[ky.nut] || (ky.tu === ky.den ? `Ngày ${ngayThang(ky.tu)}` : `Từ ${ngayThang(ky.tu)} đến ${ngayThang(ky.den)}`);

/** Kỳ đem ra so, bằng lời: "hôm qua tới giờ này" · "7 ngày trước đó" · "tháng 11". */
export function tenKyTruoc(t) {
  if (t.tron_thang) return `tháng ${Number(t.tu.slice(5, 7))}${t.toi_gio ? ' tới giờ này' : ''}`;
  if (t.so_ngay === 1) return t.toi_gio ? 'hôm qua tới giờ này' : 'hôm trước đó';
  return `${t.so_ngay} ngày trước đó`;
}
/** "Tăng 12% so với …" · "Bằng …" · kỳ trước chưa bán → câu riêng, không chia cho 0. */
export function soSanh(nay, truoc, ten) {
  if (!truoc) return nay ? `Kỳ trước (${ten}) chưa bán ly nào` : `Cả ${ten} cũng chưa bán ly nào`;
  const pt = Math.round(((nay - truoc) / truoc) * 100);
  return pt > 0 ? `Tăng ${so(pt)}% so với ${ten}` : pt < 0 ? `Giảm ${so(-pt)}% so với ${ten}` : nay === truoc ? `Bằng ${ten}` : `Gần bằng ${ten}`;
}

/** Vị trí lớn nhất của một dãy khung; chưa bán gì → -1. */
export const dinh = (ds) => { const m = Math.max(0, ...ds.map((x) => x.ly)); return m > 0 ? ds.findIndex((x) => x.ly === m) : -1; };

const CHUA_BAN_HIEN = 3;
export const cauChuaBan = (ds) => (ds.length <= CHUA_BAN_HIEN + 1 ? ds.join(', ') : `${ds.slice(0, CHUA_BAN_HIEN).join(', ')} và ${ds.length - CHUA_BAN_HIEN} món khác`);

/** "Bán tại quầy 5 ly, trên App 2 ly." — chỉ kể chỗ có bán. */
export const cauNoiBan = (k) => `Bán ${[[k.quay, 'tại quầy'], [k.app, 'trên App'], [k.san, 'trên sàn']].filter(([n]) => n > 0).map(([n, t]) => `${t} ${so(n)} ly`).join(', ')}.`;

const THU = ['Chủ nhật', 'thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy'];
/** Gợi ý của máy chủ → [{ khoa, chu, vi }]: nên làm gì + dựa vào đâu. null (chưa đủ bốn tuần) → [] . */
export function cauGoiY(g, khung) {
  if (!g) return [];
  const ra = [], thu = THU[g.thu], buoi = (i) => tenBuoi(khung[i].ten);
  for (const c of g.chuan_bi) {
    ra.push({ khoa: `cb${c.mon_id}`, chu: `Mai ${thu}, chuẩn bị ${so(c.phan)} phần ${c.ten}${c.truoc_gio === null ? '' : ` trước ${c.truoc_gio} giờ`}.`,
      vi: `Bốn ${thu} gần đây bán ${c.it === c.nhieu ? so(c.it) : `${so(c.it)} đến ${so(c.nhieu)}`} phần một ngày${c.khung === null ? '' : `, nhiều nhất ${buoi(c.khung)}`}.` });
  }
  const k = g.ban_kem;
  if (k) ra.push({ khoa: 'kem', chu: `Mời thêm ${k.ten_b} khi khách mua ${k.ten_a}.`, vi: `Bốn tuần qua, cứ 10 đơn có ${k.ten_a} thì ${so(k.tren_10)} đơn mua thêm món này. Có thể làm combo.` });
  const v = g.buoi_vang;
  if (v) ra.push({ khoa: 'vang', chu: `${buoi(v.khung)} vắng nhất, thử Giờ vàng ${gioKhung(khung[v.khung])}.`, vi: `Bốn tuần qua mỗi giờ bán ${so(v.ly_gio)} ly, ${buoi(v.dong)} bán ${so(v.ly_gio_dong)} ly.` });
  return ra.map((x) => ({ ...x, chu: hoa(x.chu) }));
}
