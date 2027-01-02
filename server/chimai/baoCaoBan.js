/**
 * BAOCAO-KM-1 (bản 5) — ba cửa Linh Mai lấy từ báo cáo Món & người bán: khung giờ, ly theo giờ, hiệu quả khuyến mãi. Chỉ SELECT. Tách khỏi duLieu.js vì bao_cao/ và thue/
 * đã dùng hàm của duLieu.js (gọi ngược lại là vòng).
 */
const { dsHo } = require('../ho/duLieu');
const { hoDong, kinhHo } = require('../ho/loc');
const { docKhung } = require('../bao_cao/khungGio');
const { DK_LY, GIO } = require('../bao_cao/duLieu');
const KM = require('../bao_cao/khuyenMai');
const { so } = require('./tinh');

const HO = hoDong('o.');

const khungGio = async (csdl) => (await docKhung(csdl)).map((k, i) => ({ ma: `kg:${i + 1}`, thu_tu: i + 1, ten: k.ten, tu: k.tu, den: k.den }));
/** Ly theo giờ — CÙNG điều kiện với tab Món & người bán (DK_LY): không topping, không dòng bán gói / thẻ. */
const banGio = async (csdl, { tu, den }) => (await csdl.query(`SELECT DATE(o.created_at) AS ngay, ${HO} AS ho, ${GIO} AS gio, SUM(oi.quantity) AS so_ly, SUM(oi.total_price) AS tien_mon
  FROM pos_order_items oi JOIN pos_orders o ON oi.order_id = o.id WHERE ${DK_LY} AND DATE(o.created_at) BETWEEN ? AND ? GROUP BY 1, 2, 3`, [tu, den]))
  .map((d) => ({ ma: `bg:${d.ngay}:${d.ho}:${String(d.gio).padStart(2, '0')}`, ngay: d.ngay, ho: so(d.ho), gio: so(d.gio), so_ly: so(d.so_ly), tien_mon: so(d.tien_mon) }));
const CUNG_LUC = 6;   // số khuyến mãi đọc cùng lúc: kho ở xa, đọc nối đuôi thì một lần lấy mất cả phút
/** Làm `lam` cho từng phần tử, không quá `toiDa` việc cùng lúc; kết quả theo đúng thứ tự `ds`. */
async function cungLuc(ds, toiDa, lam) {
  const ra = new Array(ds.length);
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(toiDa, ds.length) }, async () => { while (i < ds.length) { const j = i++; ra[j] = await lam(ds[j]); } }));
  return ra;
}
/** Cùng hàm với màn (bao_cao/khuyenMai) cho TỪNG hộ; không tên khách, không số điện thoại. */
async function khuyenMai(csdl) {
  const chung = KM.docChung(csdl), [hos] = await Promise.all([dsHo(csdl), chung]), cacHo = hos.length > 1 ? hos.map((h) => so(h.id)) : [null];   // kể cả hộ đã tắt
  const viec = (await Promise.all(cacHo.map(async (ho) => { const doc = kinhHo(csdl.query, ho); return (await KM.danhSach(doc, csdl, chung)).map((km) => ({ ho, doc, km })); }))).flat();
  return cungLuc(viec, CUNG_LUC, async ({ ho, doc, km }) => {
    const k = await KM.xem(km, { doc, csdl, ho }), cap = (x, i) => (x ? x[i] : null);
    return { ma: `km:${ho ?? 1}:${km.ma}`, ho: ho ?? 1, loai: km.loai, ten: km.ten, gio_tu: cap(km.gio, 0), gio_den: cap(km.gio, 1), tu_ngay: km.tu, den_ngay: km.den, dang_chay: km.dang_chay === undefined ? null : Number(km.dang_chay),
      ket_luan: k.ket_luan ?? null, ly_do: k.ly_do ?? null, so_ngay_so: k.so_ngay_so ?? null, ly_truoc: cap(k.ly, 0), ly_sau: cap(k.ly, 1), ly_ngay_truoc: cap(k.ly_ngay, 0), ly_ngay_sau: cap(k.ly_ngay, 1),
      tien_ngay_truoc: cap(k.tien_ngay, 0), tien_ngay_sau: cap(k.tien_ngay, 1), da_giam: k.da_giam, so_don: k.so_don ?? null, khach_tra: k.khach_tra ?? null, khach_moi: k.khach_moi ?? null };
  });
}

module.exports = { cungLuc, DOC: { '/khung-gio': khungGio, '/ban-gio': banGio, '/khuyen-mai': khuyenMai } };
