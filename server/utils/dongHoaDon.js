/**
 * HD-KH-1 — dòng hoá đơn cho App KH: cùng hàm dựng tờ GIAO KHÁCH của quầy (client/src/utils/hoaDon.js dungHoaDon, nạp bằng import()
 * động — một nguồn, không chép) trên cùng dữ liệu (routes/hoaDon.js dungHoaDon) + cùng cài đặt chữ. Ở đây chỉ DẸT tờ thành danh sách dòng
 * { loai, trai, phai, dam, gach, ghi_chu } theo đúng thứ tự HoaDonTo vẽ, để App vẽ theo, không tự tính / tự xếp.
 * Bỏ có chủ ý: QR + ô mã nhận điểm (của quầy / khách lẻ, không phải của khách đang xem), dòng IN LẠI, tờ lưu.
 */
const path = require('path');
const { pathToFileURL } = require('url');
const { query, queryOne } = require('../database');
const hoaDonQuay = require('../routes/hoaDon');
const { laDongThe, HAN_VO_HAN } = require('./membershipStatus');

const FILE_HOA_DON = path.join(__dirname, '..', '..', 'client', 'src', 'utils', 'hoaDon.js');
let nap = null;
const hamQuay = () => (nap ||= import(pathToFileURL(FILE_HOA_DON).href).catch((e) => { nap = null; throw e; }));

/** Cài đặt mà hàm quầy đọc: mọi khoá invoice_* (chữ, ẩn, khoá cũ) + tên / địa chỉ / SĐT quán.
 *  KHÔNG đọc chu_khach_* (CHU-KHACH-1): bill App đi ra /api/kh — phiếu đợt 1 "không đổi /api/kh", hợp đồng ghi chữ cố định (v15) → App giữ chữ
 *  MẶC ĐỊNH tới đợt 2 (đợt 2 thêm khoá vào đây + sửa HOP_DONG_API_KH.md cùng PR). */
async function docCaiDat() {
  const s = {};
  for (const r of await query("SELECT key, value FROM pos_settings WHERE key LIKE 'invoice%' OR key IN ('store_name', 'store_address', 'store_phone')")) s[r.key] = r.value;
  return s;
}

const dong = (loai, trai = '', phai = '', them = {}) => ({ loai, trai, phai, dam: false, gach: '', ghi_chu: '', ...them });

/** Dòng hàng của đơn theo VỊ TRÍ (cùng ORDER BY id với routes/hoaDon.js — tờ quầy giữ thứ tự, mon[i] ↔ dòng i): MỘT câu cho dòng thẻ và nhãn ưu đãi. */
const dongHangCua = (oid) => query(`SELECT product_id, unit_price, flash_unit_price, dot_unit_price, ten_dot, tier_unit_price
  FROM pos_order_items WHERE order_id = ? ORDER BY id`, [oid]);

/** KH-THE-1 (G): dòng thẻ hạng → ghi chú "Hạn mới: dd/mm/yyyy" lấy từ sổ thẻ của đơn (đơn đã huỷ không còn dòng sổ → ghi chú rỗng); dòng không phải thẻ → null. */
async function dongTheCua(oid, ds) {
  if (!ds.some((d) => laDongThe(d.product_id))) return [];
  const han = (await queryOne('SELECT expires_at FROM pos_membership_purchases WHERE order_id = ? ORDER BY id DESC LIMIT 1', [oid]))?.expires_at;
  // Không thời hạn (HAN_VO_HAN — hanCacHang giữ nguyên hằng này khi cộng nối) → chữ, không in ngày (membershipStatus: "mọi chỗ trả ra đổi thành null").
  const voHan = han === HAN_VO_HAN;
  const ghiChu = !han ? '' : voHan ? 'Hạn mới: không thời hạn' : `Hạn mới: ${han.slice(8, 10)}/${han.slice(5, 7)}/${han.slice(0, 4)}`;
  return ds.map((d) => (laDongThe(d.product_id) ? ghiChu : null));
}

/**
 * KH-THEM-TT-1 (v67) — nhãn ưu đãi của MỘT dòng hàng, CHỈ từ giá LƯU trong đơn lúc bán (không đọc giá / đợt / hạng hôm nay). % = (gốc − giá cuối) ÷ gốc,
 * làm tròn như `pt` của /menu. Giờ vàng (dòng Giờ vàng không bao giờ có giá hạng — orders.js) → đợt (+ hạng: % là tổng) → chỉ hạng. Không giảm → null.
 */
function nhanUuDai(d, hang) {
  const goc = Number(d.unit_price), gia = (x) => (x == null ? null : Number(x));
  if (!(goc > 0)) return null;
  const pt = (g) => `−${Math.round((goc - g) * 100 / goc)}%`;
  const gv = gia(d.flash_unit_price), dot = gia(d.dot_unit_price), cuoi = gia(d.tier_unit_price);
  if (gv != null && gv < goc) return `Giờ vàng ${pt(gv)}`;
  if (dot != null && dot < goc && d.ten_dot) return cuoi != null && cuoi < dot && hang ? `Ưu đãi ${d.ten_dot} + hạng ${hang} ${pt(cuoi)}` : `Ưu đãi ${d.ten_dot} ${pt(dot)}`;
  return cuoi != null && cuoi < goc && hang ? `Giá hạng ${hang} ${pt(cuoi)}` : null;
}

/** KH-THEM-TT-1 (v67) — điểm quán đã thu lại của ĐƠN NÀY (sổ điểm: dòng 'adjust' âm gắn đơn — chỉ truDiemDon / truDiemHoan ghi), của chính SĐT đơn. */
async function diemThuHoiCua(o) {
  if (!o.customer_phone) return 0;
  const r = await queryOne(`SELECT COALESCE(SUM(points), 0) AS n FROM pos_point_transactions
    WHERE order_id = ? AND customer_phone = ? AND type = 'adjust' AND points < 0`, [o.id, o.customer_phone]);
  return -Number(r?.n || 0);
}

/** Dẹt một tờ (kết quả dungHoaDon của quầy) thành danh sách dòng, đúng thứ tự vẽ của HoaDonTo. the[i] ≠ null → dòng hàng i là thẻ hạng;
 *  nhan[i] → khoá `nhan_uu_dai` của dòng món i (KH-THEM-TT-1 — chỉ khi có); nhanCombo(m) → nhãn của dòng tên combo. */
function detTo(to, the = [], nhan = [], nhanCombo = () => null) {
  const { dau } = to;
  const ds = [];
  if (to.canh_bao) ds.push(dong('canh_bao', to.canh_bao, '', { dam: true }));
  ds.push(dong('ten_quan', dau.ten_quan, '', { dam: true }));
  if (dau.dia_chi) ds.push(dong('dia_chi', dau.dia_chi));
  ds.push(dong('so_bill', dau.chu_so_bill, dau.so_bill, { dam: true }));
  if (to.nhan) ds.push(dong('nhan', to.nhan, '', { dam: true }));
  ds.push(dong('gio', dau.gio, dau.nhan_vien ? `${dau.nhan_nv ? dau.nhan_nv + ': ' : ''}${dau.nhan_vien}` : ''));
  ds.push(dong('khach', dau.nhan_khach, dau.khach, { dam: true }));
  // COMBO-1c: tờ GOM combo — dòng tên combo và dòng "không tích điểm" là dòng thêm, mọi dòng khác ↔ dòng hàng thứ i (the / nhan theo vị trí dòng hàng).
  let i = -1;
  for (const m of to.mon) {
    const them = m.combo || m.khong_diem;
    if (!them) i++;
    const laThe = !them && the[i] != null;
    const nhanDong = m.combo ? nhanCombo(m) : m.khong_diem || (m.con && !m.topping) ? null : nhan[i];   // món trong combo: ưu đãi nằm ở dòng combo
    ds.push(dong(laThe ? 'the' : 'mon', m.topping || m.khong_diem ? m.ten : m.con ? `· ${m.ten}` : `${m.sl} x ${m.ten}`, m.tien, { gach: m.tien_goc, ghi_chu: (laThe && the[i]) || m.ghi_chu,
      ...(!laThe && nhanDong ? { nhan_uu_dai: nhanDong } : {}) }));   // TOPPING-1: dòng "+ topping x<phần>" như tờ quầy
  }
  for (const d of to.tien) ds.push(dong(d.khoa, d.ten, d.tien, { dam: d.dam }));
  for (const d of [...to.thanh_toan, ...to.diem]) ds.push(d.khoa.startsWith('tieu_de') ? dong('tieu_de', d.ten) : dong(d.khoa, d.ten, d.tien, { dam: d.dam }));
  for (const c of to.chan) ds.push(dong('chan', c.chu));
  return ds;
}

/** Dòng hoá đơn tờ giao khách của MỘT đơn thật (dòng pos_orders của chính khách đang xem).
 *  anNhanVien (đơn App, chủ quán chốt 03.11): bỏ tên người tạo đơn khỏi dòng giờ — người tạo đơn App là "app_kh" hoặc nhân viên xác nhận tay. */
async function dongHoaDonKhach(o, { anNhanVien = false } = {}) {
  const dongHang = await dongHangCua(o.id);
  const [{ dungHoaDon: dungTo, dinhDangSo }, hd, caiDat, the, thuHoi] = await Promise.all([hamQuay(), hoaDonQuay.dungHoaDon(o), docCaiDat(), dongTheCua(o.id, dongHang),
    diemThuHoiCua(o)]);
  if (anNhanVien) hd.don.nhan_vien = '';
  // CT-1c: ctGon = đơn chương trình giữ bố cục một dòng "Chương trình <tên>" như App đang hiện (hợp đồng /api/kh không đổi trong đợt này).
  // COMBO-1c: gom = cùng tờ với bill quầy — combo một dòng, món bên trong ngay dưới. Đơn không combo: tờ y như không gom.
  const ds = detTo(dungTo(hd, caiDat, { lien: 'khach', inLai: false, gom: true, ctGon: true }), the, dongHang.map((d) => nhanUuDai(d, o.customer_tier)),
    (m) => nhanUuDai({ unit_price: m.gia_goc, tier_unit_price: m.gia_hang }, o.customer_tier));
  // KH-THEM-TT-1 (v67): dòng giải thích điểm thu lại — ngay trước "Điểm hiện có" (không có thì sau dòng điểm cuối); quán ẩn mục điểm (không dòng diem_*) → không thêm
  const viTri = ds.findIndex((d) => d.loai === 'diem_co');
  const cuoi = ds.map((d) => d.loai.startsWith('diem_')).lastIndexOf(true);
  if (thuHoi > 0 && cuoi >= 0) {
    ds.splice(viTri >= 0 ? viTri : cuoi + 1, 0, dong('diem_thu_hoi', 'Điểm quán thu lại', dinhDangSo(-thuHoi).replace('−', '-'), { ghi_chu: 'Đã trừ sẵn trong số Cộng đơn này' }));
  }
  return ds;
}

module.exports = { dongHoaDonKhach };
