/** LICH-HO-2 — phép thuần của màn "Lịch bán bằng <hộ>" (CaiDat/LichHo.jsx, HoKinhDoanh.jsx). Khuôn khung của máy chủ (server/ho/tinh.js):
 *  { tu, den, ho } mọi ngày · thêm thu [1–7, 1 = thứ Hai] · { ngay, tu, den, ho } · { ngay, nghi: true } = cả ngày hộ mặc định.
 *  Máy chủ kiểm lại mọi giá trị — ở đây chỉ để màn báo sớm. */
import { docGioVN } from './ngayVN';

export const TEN_THU = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const MOI_THU = TEN_THU.map((_, i) => i + 1);

/** Tên hộ gọn: bỏ chữ "Hộ kinh doanh" đứng đầu. */
export const tenNgan = (h) => String(h.ten_ho_kd || '').replace(/^hộ kinh doanh\s+/i, '').trim() || `Hộ ${h.id}`;

/** [1,2,3,4,5] → "T2 đến T6"; đủ bảy → "Mọi ngày"; rời → "T2, T4". */
export function gomThu(thu) {
  if (thu.length === TEN_THU.length) return 'Mọi ngày';
  const doan = [];
  for (const t of thu) { const d = doan[doan.length - 1]; if (d && d[d.length - 1] === t - 1) d.push(t); else doan.push([t]); }
  const ten = (t) => TEN_THU[t - 1];
  return doan.map((d) => (d.length > 2 ? `${ten(d[0])} đến ${ten(d[d.length - 1])}` : d.map(ten).join(', '))).join(', ');
}

/** Thứ 1–7 của ngày "YYYY-MM-DD": đếm ngày từ 01/01/1970 (thứ Năm) theo giờ VN, không theo múi giờ của máy. */
const thuCua = (ngay) => ((Math.floor(docGioVN(ngay).getTime() / 36e5 + 7) / 24 + 3) % 7) + 1;

/** "T4 30/12: 08:00–22:00 bán bằng …" · "T5 31/12: cả ngày bán bằng <hộ mặc định>". `ten(id)` → tên hộ. */
export function cauNgay(k, ten, macDinh = 1) {
  const dau = `${TEN_THU[thuCua(k.ngay) - 1]} ${k.ngay.slice(8, 10)}/${k.ngay.slice(5, 7)}`;
  return k.nghi ? `${dau}: cả ngày bán bằng ${ten(macDinh)}` : `${dau}: ${k.tu}–${k.den} bán bằng ${ten(k.ho)}`;
}

/** Dữ liệu GET /ho → lịch màn gọn { ho1, ho2, tu, den, thu, ngay } — hoặc null khi màn gọn không diễn tả được (không đúng hai hộ đang dùng, hộ mặc
 *  định không phải hộ 1, nhiều khung, khung của hộ 1): khi đó giữ màn nhiều khung, không làm mất lịch đã cài. */
export function docLichGon({ ho, lich, mac_dinh: macDinh }) {
  const dung = ho.filter((h) => h.dang_dung);
  if (dung.length !== 2 || Number(macDinh) !== 1) return null;
  const [ho1, ho2] = dung;   // máy chủ trả hộ 1 đầu tiên, hộ 1 luôn đang dùng
  const tuan = lich.filter((k) => !k.ngay), ngay = lich.filter((k) => k.ngay);
  if (tuan.length > 1 || lich.some((k) => !k.nghi && Number(k.ho) !== ho2.id)) return null;
  const [k] = tuan;
  return { ho1, ho2, tu: k?.tu || '', den: k?.den || '', thu: k ? k.thu || MOI_THU : [], ngay };
}

/** Lịch màn gọn → khung gửi máy chủ. Đủ bảy thứ = khung không kèm `thu` (đúng dạng lịch cũ); không thứ nào = không khung tuần. */
export function ghiLichGon({ ho2, tu, den, thu, ngay }) {
  const tuan = { tu, den, ho: ho2.id };
  return [...(thu.length ? [thu.length === TEN_THU.length ? tuan : { ...tuan, thu }] : []), ...ngay];
}

/** Màn nhiều khung (HoKinhDoanh.jsx): thêm một khung nối theo khung tuần cuối (cùng các thứ), đứng trước các ngày cụ thể. */
export function themKhungTuan(ds, ho) {
  const tuan = ds.filter((k) => !k.ngay), cuoi = tuan[tuan.length - 1];
  return [...tuan, { tu: cuoi?.den || '06:00', den: '', ho, ...(cuoi?.thu ? { thu: cuoi.thu } : {}) }, ...ds.filter((k) => k.ngay)];
}
/** Sửa một ô của khung `i`; đổi "Đến" thì khung tuần kế tự lấy làm "Từ" (khung nối liền — Q1), không chạm dòng ngày cụ thể. */
export const suaKhungTuan = (ds, i, truong, v) => ds.map((k, j) => (j === i ? { ...k, [truong]: v } : truong === 'den' && j === i + 1 && !k.ngay ? { ...k, tu: v } : k));

const loiGio = ({ tu, den }) => (!tu || !den || tu >= den ? 'Giờ "Đến" phải sau giờ "Từ".' : '');
/** Lời báo của lịch tuần ('' = lưu được). Chưa chọn thứ nào và để trống giờ = chỉ dùng ngày cụ thể. */
export const loiLich = (l) => (!l.thu.length && !l.tu && !l.den ? '' : loiGio(l));
/** Lời báo khi thêm ngày cụ thể `k` vào danh sách `ds` ('' = thêm được). */
export function loiNgay(k, ds, homNay) {
  if (!k.ngay) return 'Chọn ngày.';
  if (k.ngay < homNay) return 'Ngày này đã qua.';
  if (ds.some((x) => x.ngay === k.ngay)) return 'Ngày này đã có trong danh sách. Bỏ dòng cũ rồi thêm lại.';
  return k.nghi ? '' : loiGio(k);
}
