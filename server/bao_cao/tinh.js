/**
 * BAOCAO-MON-1 — phép tính THUẦN của Báo cáo › Món & người bán (không đọc CSDL). Bài thử cong_cu/thu_BAOCAOMON1.js.
 */
const { addDaysToDateString: congNgay } = require('../utils/helpers');

/** Khung giờ BAN ĐẦU chủ quán duyệt 30.12.2026 (D4): [tu, den) theo giờ bán. Ngoài các khung → "Ngoài giờ", không mất ly nào. Khung đang dùng do chủ quán sửa: khungGio.docKhung (BAOCAO-KM-1)
 *  → mọi phép dưới đây nhận `K`, không tự lấy hằng này trừ khi nơi gọi bỏ trống. */
const KHUNG_GIO = Object.freeze([
  { ten: 'Sáng', tu: 8, den: 11 }, { ten: 'Trưa', tu: 11, den: 14 }, { ten: 'Chiều', tu: 14, den: 17 }, { ten: 'Tối', tu: 17, den: 22 },
]);
const khungCua = (gio, K = KHUNG_GIO) => K.findIndex((k) => gio >= k.tu && gio < k.den);

// Gợi ý chỉ nói khi có đủ số: xét 28 ngày trước hôm nay, ít nhất 20 ngày có bán.
const SO_NGAY_XET = 28, NGAY_CO_BAN_TOI_THIEU = 20;
const SO_MON_CHUAN_BI = 3, PHAN_TOI_THIEU = 3;                     // mai chuẩn bị: tối đa ba món, từ 3 phần trở lên
const DON_CHUNG_TOI_THIEU = 10, TI_LE_KEM = 0.2, HON_BINH_THUONG = 1.2;   // bán kèm: ≥ 10 đơn mua chung, ≥ 2 trên 10 khách, hơn hẳn mức tình cờ
const NHIP_MO_CUA = 0.1;                                           // dưới 1 ly / 10 giờ: coi như quán chưa mở buổi đó
const TI_LE_VANG = 0.6;                                            // buổi vắng: tính theo MỖI GIỜ (khung tối dài hơn), ≤ 6 phần 10 buổi đông nhất

const cuoiThang = (ngay) => congNgay(`${congNgay(`${ngay.slice(0, 8)}01`, 31).slice(0, 8)}01`, -1);

/** Kỳ để so: trọn một tháng → trọn tháng trước; còn lại → đúng số ngày liền trước. Kỳ đang xem có hôm nay (chưa hết ngày) → kỳ trước chỉ tính tới CÙNG GIỜ của ngày cuối. */
function kyTruoc(tu, den, bayGio) {
  const tron = tu.slice(8) === '01' && den === cuoiThang(tu);
  const so = Math.round((Date.parse(den) - Date.parse(tu)) / 86400000) + 1;
  const d = congNgay(tu, -1);
  return { tu: tron ? `${d.slice(0, 8)}01` : congNgay(tu, -so), den: d, tron_thang: tron, so_ngay: so, toi_gio: den === bayGio.slice(0, 10) ? bayGio.slice(11) : null };
}

const so = (v) => Number(v) || 0;
const o = () => ({ ly: 0, tien: 0 });
const cong = (a, d) => { a.ly += so(d.ly); a.tien += so(d.tien); };

/** Dòng { mon_id, ten, gio, kenh ('QUAY' | 'APP' | tiền tố sàn), ly, tien, ly_goi } → { mon[], khung[4], ngoai, ly, ly_goi }. Món: nhiều ly trước, bằng nhau thì nhiều tiền, rồi theo tên. */
function xepMon(dong, K = KHUNG_GIO) {
  const theo = new Map(), khung = K.map(o), ngoai = o();
  for (const d of dong) {
    const id = Number(d.mon_id), m = theo.get(id) || { id, ten: d.ten, ...o(), ly_goi: 0, khung: K.map(o), ngoai: o(), kenh: { quay: 0, app: 0, san: 0 } };
    const i = khungCua(Number(d.gio), K);
    cong(m, d); cong(i < 0 ? m.ngoai : m.khung[i], d); cong(i < 0 ? ngoai : khung[i], d);
    m.ly_goi += so(d.ly_goi);
    m.kenh[d.kenh === 'QUAY' ? 'quay' : d.kenh === 'APP' ? 'app' : 'san'] += so(d.ly);
    theo.set(id, m);
  }
  const mon = [...theo.values()].filter((m) => m.ly > 0).sort((a, b) => b.ly - a.ly || b.tien - a.tien || String(a.ten).localeCompare(String(b.ten), 'vi'));
  return { mon, khung, ngoai, ly: mon.reduce((t, m) => t + m.ly, 0), ly_goi: mon.reduce((t, m) => t + m.ly_goi, 0) };
}

/** Mai chuẩn bị bao nhiêu phần: món LÀM SẴN, số bán đúng thứ đó của bốn tuần gần đây; bán ít nhất ba trong bốn tuần mới nói. Số gợi ý = ngày bán nhiều nhất trong bốn.
 *  khung = buổi bán nhiều nhất (null khi bán nhiều nhất ở ngoài các khung); truoc_gio chỉ có khi KHÔNG ly nào bán sớm hơn buổi đó — sáng đã cần hàng thì không bảo "trước 14 giờ"; buổi mở từ 0 giờ cũng không có "trước 0 giờ". */
function chuanBi({ mai, dong, lamSan, K = KHUNG_GIO }) {
  const ngay = [7, 14, 21, 28].map((n) => congNgay(mai, -n)), theo = new Map();
  for (const d of dong) {
    const j = ngay.indexOf(d.ngay), id = Number(d.mon_id);
    if (j < 0 || !lamSan.has(id)) continue;
    const m = theo.get(id) || { id, ten: d.ten, ngay: [0, 0, 0, 0], khung: K.map(() => 0), ngoai: 0, som: 24 }, gio = Number(d.gio), i = khungCua(gio, K);
    m.ngay[j] += so(d.ly); m.som = Math.min(m.som, gio); if (i >= 0) m.khung[i] += so(d.ly); else m.ngoai += so(d.ly);
    theo.set(id, m);
  }
  const chay = (m) => { const n = Math.max(...m.khung); return n > m.ngoai ? m.khung.indexOf(n) : null; };
  return [...theo.values()].map((m) => ({ k: chay(m), m })).map(({ k, m }) => ({ mon_id: m.id, ten: m.ten, phan: Math.max(...m.ngay), it: Math.min(...m.ngay), nhieu: Math.max(...m.ngay), tong: m.ngay.reduce((a, b) => a + b, 0), so_tuan: m.ngay.filter((n) => n > 0).length,
    khung: k, truoc_gio: k !== null && K[k].tu > 0 && m.som >= K[k].tu ? K[k].tu : null }))
    .filter((m) => m.so_tuan >= 3 && m.phan >= PHAN_TOI_THIEU).sort((a, b) => b.tong - a.tong || a.mon_id - b.mon_id).slice(0, SO_MON_CHUAN_BI);
}

/** Bán kèm: cap = [{ a, b, don }] (đơn có cả hai), donMon = Map(món → số đơn), tongDon. → cặp "mua a thì hay mua thêm b" rõ nhất, hoặc null. */
function banKem({ cap, donMon, tongDon }) {
  const ds = cap.map((c) => ({ a: Number(c.a), b: Number(c.b), don: so(c.don), ti_le: so(c.don) / (donMon.get(Number(c.a)) || Infinity) }))
    .filter((c) => c.don >= DON_CHUNG_TOI_THIEU && c.ti_le >= TI_LE_KEM && c.don * tongDon >= HON_BINH_THUONG * donMon.get(c.a) * (donMon.get(c.b) || 0))
    .sort((x, y) => y.ti_le - x.ti_le || y.don - x.don || x.a - y.a || x.b - y.b);
  return ds.length ? { a: ds[0].a, b: ds[0].b, don: ds[0].don, tren_10: Math.round(ds[0].ti_le * 10) } : null;
}

/** Buổi vắng nhất so với buổi đông nhất, tính ly MỖI GIỜ. Buổi gần như không bán (quán chưa mở) và buổi đã có Giờ vàng đang bật → không gợi ý. gioVang = { tu, den } phút | null. */
function buoiVang({ dong, soNgay, gioVang, K = KHUNG_GIO }) {
  const ly = K.map(() => 0);
  for (const d of dong) { const i = khungCua(Number(d.gio), K); if (i >= 0) ly[i] += so(d.ly); }
  const nhip = ly.map((n, i) => n / soNgay / (K[i].den - K[i].tu));
  const mo = nhip.map((n, i) => ({ n, i })).filter((x) => x.n >= NHIP_MO_CUA);
  if (mo.length < 2) return null;
  const vang = mo.reduce((a, b) => (b.n < a.n ? b : a)), dong_ = mo.reduce((a, b) => (b.n > a.n ? b : a)), k = K[vang.i];
  const trung = gioVang && (gioVang.tu < gioVang.den ? gioVang.tu < k.den * 60 && gioVang.den > k.tu * 60 : gioVang.tu < k.den * 60 || gioVang.den > k.tu * 60);
  return vang.n / dong_.n > TI_LE_VANG || trung ? null
    : { khung: vang.i, dong: dong_.i, ly_gio: Math.round(vang.n * 10) / 10, ly_gio_dong: Math.round(dong_.n * 10) / 10 };
}

module.exports = { KHUNG_GIO, khungCua, SO_NGAY_XET, NGAY_CO_BAN_TOI_THIEU, kyTruoc, xepMon, chuanBi, banKem, buoiVang };
