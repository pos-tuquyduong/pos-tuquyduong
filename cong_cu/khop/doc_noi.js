/**
 * KHOP-TIEN-1 — đọc số của MỘT đơn ở MỌI nơi nó hiện, quy về cùng tên đại lượng để so (so.js). Mỗi nơi một hàm, đọc đúng cửa màn hình đọc;
 * hoá đơn dựng bằng ĐÚNG hàm của quầy (client/src/utils/hoaDon.js dungHoaDon — cùng file trạm in / App nạp).
 * Đại lượng: tam_tinh · giam_gv · giam_dot · giam_hang · giam_ma · giam_voucher · giam_ship · giam_aha · phi_goc · phi_khach · tong · thanh_toan
 *   (tổng + làm tròn) · tru_vi · tru_vi_me · qua_dung · con_lai · lam_tron · tien_mat_thu · chuyen_khoan · tra_lai · diem · vi_doi · tien_mon.
 * Nơi không in một dòng giảm (bill bỏ dòng 0đ) → 0. Nơi không có đại lượng → không ghi (không so) — trừ BAT_BUOC: nơi / số mọi đơn của kênh phải có.
 */
const path = require('path');
const { pathToFileURL } = require('url');

/** "45.000đ" → 45000 · "−1.000đ" (dấu trừ U+2212) → −1000 · "+23.000đ" → 23000 · không có chữ số → NaN. */
function soTien(chu) {
  const s = String(chu ?? '');
  const so = s.replace(/[^\d]/g, '');
  if (!so) return NaN;
  return (/^\s*[−-]/.test(s) ? -1 : 1) * Number(so);
}
const cong = (a) => a.reduce((s, x) => s + x, 0);

/** KHAI BÁO mọi nơi + số đọc được (so.js soKhaiBao): "k" = mọi đơn của kênh phải có; "k?" = phải có khi trọng tài mong ≠ 0 (dòng chỉ hiện khi có tiền).
 *  Số đọc được mà không khai ở đây = HỎNG "Chưa khai báo" → thêm số mới vào docDon thì PHẢI quyết nó ở đây. Quầy: giỏ (khi có tính thử), phiên + màn khách
 *  (khi qua phiên), đơn, hoá đơn, tờ in, báo cáo; có khách: sổ ví, sổ điểm, điểm ở giỏ / hoá đơn / tờ in; đơn App: thêm năm nơi phía App. */
const TO = ['tong', 'tam_tinh', 'thanh_toan', 'tien_mon', 'giam_hang', 'giam_gv', 'giam_dot', 'giam_ma', 'giam_voucher', 'phi_goc', 'giam_aha', 'giam_ship',
  'lam_tron', 'tien_mat_thu', 'chuyen_khoan', 'tru_vi', 'tru_vi_me', 'tien_le_vi', 'tien_thua', 'tra_lai?', 'vi_doi?tien_le_vi'];
// tuTo: dòng giảm / tiền lẻ / tiền thừa vắng = 0đ (tờ bỏ dòng 0đ); "đưa / trả lại" có điều kiện; "Số dư ví sau đơn" (→ ví đổi) chỉ in khi tiền lẻ vào ví
function batBuoc(kq, kh) {
  const cachCamOn = kq.man?.cach === 'tien_mat' || kq.man?.cach === 'tai_khoan' ? 'tien_mat_thu' : 'chuyen_khoan';
  const b = {
    ...(kq.tinh ? { 'giỏ quầy': ['tam_tinh', 'tong', 'tien_mon', ...(kh ? ['diem'] : []), 'giam_gv?', 'giam_hang?', 'giam_dot?', 'giam_ma?', 'giam_voucher?',
      'giam_ship?', 'giam_aha?', 'phi_khach?'] } : {}),
    ...(kq.phien ? { 'phiên thu': ['tong', 'con_lai', 'lam_tron', 'tru_vi?', 'tru_vi_me?'], 'màn khách cảm ơn': ['tru_vi', cachCamOn, 'tra_lai?', 'tien_thua?'] } : {}),
    ...(kq.man?.qr ? { 'màn khách đang thu': ['tong', 'con_lai', 'tru_vi', 'tam_tinh', 'phi_goc'] } : {}),
    'đơn đã ghi': ['tam_tinh', 'tong', 'giam_tong', 'tru_vi', 'tien_mat_thu', 'chuyen_khoan', 'tien_mon', 'giam_gv?', 'giam_hang?', 'giam_dot?', 'giam_ship?', 'phi_khach?',
      'tru_vi_me?', 'qua_dung?', 'lam_tron?', 'tra_lai?'],
    'hoá đơn máy chủ': ['tong', 'tien_mat_thu', 'chuyen_khoan', 'tru_vi', 'tien_mon', 'giam_hang?', 'giam_gv?', 'tru_vi_me?', 'tra_lai?', ...(kh ? ['diem'] : [])],
    'tờ in quầy': [...TO, kh ? 'diem' : 'diem_ma?'],   // khách: mục "Điểm thưởng"; vãng lai: ô "MÃ NHẬN ĐIỂM +N điểm" khi đơn có điểm
    'báo cáo ngày': ['tong', 'tien_mat_thu', 'chuyen_khoan', 'tru_vi', 'thuc_thu'],
    ...(kh ? { 'sổ ví': ['vi_doi'], 'sổ điểm': ['diem'] } : {}),
  };
  if (kq.ma) Object.assign(b, { 'báo giá App': ['tam_tinh', 'tong', 'diem', 'giam_gv', 'giam_dot', 'giam_hang', 'giam_ma', 'giam_voucher', 'giam_ship', 'giam_aha', 'phi_goc?'],
    'đặt đơn App': ['tong', 'con_lai', 'tru_vi?'], 'danh sách đơn App': ['tong', 'con_lai', 'tru_vi?'], 'bill trong App': [...TO, 'diem'], 'món trong App': ['tien_mon'] });   // đơn App luôn có khách
  return b;
}

/** Điểm trên tờ in: khách — mục "Điểm thưởng" (dòng "Cộng đơn này" chỉ in khi ≠ 0; có tiêu đề mà không dòng → 0); vãng lai — ô "MÃ NHẬN ĐIỂM +N điểm".
 *  Không có mục / ô → undefined (soKhaiBao xét bắt buộc). */
function diemTo(to, kh) {
  if (kh) return to.diem?.some((d) => d.khoa === 'tieu_de_diem') ? soTien(to.diem.find((d) => d.khoa === 'diem_cong')?.tien ?? '0') : undefined;
  const m = /\+([\d.]+) điểm/.exec(to.ma_diem?.chu || '');
  return m ? soTien(m[1]) : undefined;
}
const tienMonDong = (items) => cong((items || []).map((i) => Number(i.flash_unit_price || i.tier_unit_price || i.dot_unit_price || i.unit_price) * i.quantity));

/** Dòng tiền của tờ hoá đơn (quầy: cây của dungHoaDon; App: hoa_don[] phẳng) → đại lượng. viTruoc = số dư ví trước đơn ("Số dư ví sau đơn" → ví đổi). */
function tuTo(dong, viTruoc = 0) {
  const lay = (k) => dong.filter((d) => d.khoa === k).map((d) => soTien(d.tien));
  const tong1 = (k) => cong(lay(k).map(Math.abs));
  const kq = {
    tong: lay('tong')[0], tam_tinh: lay('gia_goc')[0], giam_hang: tong1('giam_hang'), giam_gv: tong1('giam_flash'), giam_dot: tong1('uu_dai_dot'), giam_ma: tong1('giam_ma'),
    giam_voucher: tong1('voucher'), phi_goc: tong1('phi_giao'), giam_aha: tong1('ma_ahamove'), giam_ship: tong1('giam_ship'),
    lam_tron: lay('lam_tron')[0] ?? 0, tien_mat_thu: tong1('tm'), chuyen_khoan: tong1('ck'), tru_vi: tong1('tu_tk'), tru_vi_me: tong1('tu_tk_me'),
  };
  kq.thanh_toan = lay('phai_tra')[0] ?? kq.tong;
  kq.tien_le_vi = tong1('tien_le_vi');
  const thua = dong.find((d) => d.khoa === 'tien_thua');   // "Tiền thừa +500đ — nhập mã bill trong App …" (số nằm trong chữ, cột tiền rỗng)
  kq.tien_thua = thua ? soTien((/\+([\d.]+)đ/.exec(thua.ten || '') || [])[1]) : 0;
  const sd = dong.find((d) => d.khoa === 'so_du_vi');
  if (sd) kq.vi_doi = soTien(sd.tien) - viTruoc;
  const dua = dong.find((d) => d.khoa === 'dua_tra');
  if (dua) kq.tra_lai = soTien(String(dua.tien).split('/')[1]);
  const mon = dong.filter((d) => d.khoa === 'mon');
  if (mon.length) kq.tien_mon = cong(mon.map((d) => soTien(d.tien)));
  return kq;
}

async function caiDatHoaDon(db) {
  const o = {};
  for (const r of await db.query("SELECT key, value FROM pos_settings WHERE key LIKE 'invoice%' OR key LIKE 'chu_khach%' OR key IN ('store_name','store_address','store_phone')")) o[r.key] = r.value;
  return o;
}

function taoDoc(K) {
  const goi = K.ctx.goiThang;
  let P = null;
  const hamQuay = async () => (P = P || await import(pathToFileURL(path.join(K.m.goc_kho, 'client', 'src', 'utils', 'hoaDon.js')).href));

  /** Ảnh chụp trước / sau một đơn (đại lượng cộng dồn: ví, điểm, báo cáo ngày). */
  async function chup(kh) {
    const bc = await goi('chu', 'GET', '/reports/daily');
    const s = bc.order_stats || {};
    // cửa màn hình đọc (quầy: /wallets/:phone — số dư; /loyalty/points/:phone); số vắng → NaN (so.js báo HỎNG), không tự thành 0 (soát vòng 2)
    const vi = kh ? await goi('chu', 'GET', `/wallets/${kh.sdt}`) : null;
    const diem = kh ? await goi('chu', 'GET', `/loyalty/points/${kh.sdt}`) : null;
    const so = (x) => (x === null ? 0 : Number(x));   // null = SUM trên 0 dòng (ngày chưa có đơn loại đó)
    return { vi: kh ? Number(vi?.balance) : 0, diem: kh ? Number(diem?.points) : 0,
      bc: { tong: so(s.total_revenue), tien_mat: so(s.cash_revenue), ck: so(s.transfer_revenue), tk: so(s.balance_revenue), thuc_thu: so(bc.thuc_thu) } };
  }

  /** Mọi nơi của đơn quầy / App đã ghi (id), kèm câu trả lời lúc đặt (kq của dat.js) và hai ảnh chụp. Trả { '<nơi>': { đại lượng: số } }. */
  async function docDon(kq, truoc, sau, kh) {
    const n = {};
    const t = kq.tinh;
    if (t) {   // màn Bán hàng vẽ "Ưu đãi <mã> −discount_amount" + từng dòng "Voucher <mã>" (BanHangMoi.jsx khối tiền) — đọc đúng số màn vẽ
      n['giỏ quầy'] = { tam_tinh: t.subtotal, giam_gv: t.flash_discount, giam_hang: t.tier_discount, giam_dot: t.giam_dot, giam_ma: t.discount_amount,
        giam_voucher: cong((t.vouchers || []).filter((v) => !v.ship).map((v) => Number(v.so_tien))), giam_ship: t.giam_ship, giam_aha: t.giam_aha, phi_khach: t.shipping_fee, tong: t.total, ...(kh ? { diem: t.diem_du_kien } : {}),
        tien_mon: tienMonDong(t.items) };
    }
    if (kq.phien) n['phiên thu'] = { tong: kq.phien.tong, tru_vi: kq.phien.giu_vi, tru_vi_me: kq.phien.giu_vi_me, con_lai: kq.phien.con_lai, lam_tron: kq.phien.lam_tron };
    // màn khách (MANKHACH-1, manKhach.js trangThai): đang thu = phiên QR chờ tiền; cảm ơn = số đã nhận (tiền mặt đã tròn) + trừ tài khoản + khách đưa / trả lại
    const mt = kq.man?.thu, mc = kq.man?.cam_on;
    if (mt) n['màn khách đang thu'] = { tong: mt.tong, con_lai: mt.con_lai, tru_vi: mt.tru_tai_khoan, tam_tinh: mt.tam_tinh, phi_goc: mt.phi_giao };
    if (mc) n['màn khách cảm ơn'] = { tru_vi: mc.tru_tai_khoan, [kq.man.cach === 'tien_mat' || kq.man.cach === 'tai_khoan' ? 'tien_mat_thu' : 'chuyen_khoan']: mc.so_tien,
      ...(mc.khach_dua > 0 ? { tra_lai: mc.tra_lai } : {}), tien_thua: mc.tien_thua };
    const o = await goi('chu', 'GET', `/orders/${kq.id}`);
    n['đơn đã ghi'] = { tam_tinh: o.subtotal, tong: o.total, giam_tong: o.discount_amount, giam_gv: o.flash_discount, giam_hang: o.tier_discount, giam_dot: o.giam_dot,
      giam_ship: o.giam_ship, phi_khach: o.shipping_fee, tru_vi: o.balance_amount, tru_vi_me: o.parent_balance_amount, qua_dung: o.qua_amount,
      lam_tron: o.lam_tron, tien_mat_thu: Number(o.cash_amount) + Number(o.lam_tron), chuyen_khoan: o.transfer_amount,
      ...(Number(o.cash_received) > 0 ? { tra_lai: o.change_amount } : {}),
      tien_mon: tienMonDong(o.items) };
    const hd = await goi('chu', 'GET', `/hoa-don/${kq.id}`);
    const h = hd.hoa_don || {};
    const tt = (l) => cong((h.thanh_toan || []).filter((x) => x.loai === l).map((x) => Number(x.so_tien)));
    n['hoá đơn máy chủ'] = { tong: h.tien?.tong, giam_hang: h.tien?.giam_hang, giam_gv: h.tien?.giam_flash, tien_mat_thu: tt('tien_mat') + Number(h.lam_tron?.so_tien || 0),
      chuyen_khoan: tt('chuyen_khoan'), tru_vi: tt('tai_khoan'), tru_vi_me: tt('tai_khoan_me'), ...(h.khach_dua > 0 ? { tra_lai: h.tra_lai } : {}),
      ...(kh && h.diem ? { diem: h.diem.cong } : {}), tien_mon: cong((h.mon || []).map((m) => Number(m.thanh_tien))) };
    const to = (await hamQuay()).dungHoaDon(h, await caiDatHoaDon(K.db), { lien: 'khach' });
    const dongTo = [...to.mon.map((m) => ({ khoa: 'mon', tien: m.tien })), ...to.tien, ...to.thanh_toan];
    n['tờ in quầy'] = { ...tuTo(dongTo, truoc.vi), [kh ? 'diem' : 'diem_ma']: diemTo(to, kh) };
    Object.defineProperty(n, '_to', { value: [...dongTo, ...(to.diem || [])].map((d) => `${d.khoa} ${d.tien}`).concat(to.ma_diem ? [to.ma_diem.chu] : []), enumerable: false });   // chỉ cho --soi
    if (kh) {
      n['sổ ví'] = { vi_doi: sau.vi - truoc.vi };
      n['sổ điểm'] = { diem: sau.diem - truoc.diem };
    }
    n['báo cáo ngày'] = { tong: sau.bc.tong - truoc.bc.tong, tien_mat_thu: sau.bc.tien_mat - truoc.bc.tien_mat, chuyen_khoan: sau.bc.ck - truoc.bc.ck,
      tru_vi: sau.bc.tk - truoc.bc.tk, thuc_thu: sau.bc.thuc_thu - truoc.bc.thuc_thu };
    if (kq.ma) {
      const app = await docApp(kq, kh, truoc.vi);
      Object.assign(n, app);
      Object.defineProperty(n, '_kh', { value: app._kh, enumerable: false });   // câu trả lời thô cho --xuat
    }
    Object.defineProperty(n, '_batBuoc', { value: batBuoc(kq, kh), enumerable: false });
    return n;
  }

  /** Nơi phía App của đơn App: báo giá, đặt, danh sách đơn, chi tiết đơn (mon[] + hoa_don[]). */
  async function docApp(kq, kh, truocVi) {
    const n = {};
    const b = kq.bao;
    const giam = (l) => cong((b.giam || []).filter((g) => g.loai === l).map((g) => Math.abs(Number(g.so_tien ?? g.tien ?? 0))));
    n['báo giá App'] = { tam_tinh: b.tam_tinh, tong: b.tong, phi_goc: b.phi_giao, diem: b.diem_du_kien, giam_gv: giam('gio_vang'), giam_dot: giam('dot'),
      giam_hang: giam('hang'), giam_ma: giam('ma_giam'), giam_voucher: giam('voucher'), giam_ship: giam('voucher_ship'), giam_aha: giam('ma_ahamove') };
    n['đặt đơn App'] = { tong: kq.dat.tong, tru_vi: kq.dat.giu_vi, con_lai: kq.dat.con_lai };
    const ds = await K.m.goiKh(kh.tk, 'GET', '/don');
    const d = (ds.data || []).find((x) => x.ma === kq.ma);
    if (d) n['danh sách đơn App'] = { tong: d.tong, tru_vi: d.giu_vi, con_lai: d.con_lai };
    const ct = await K.m.goiKh(kh.tk, 'GET', `/don/${kq.ma}`);
    const don = ct.don || {};
    if (Array.isArray(don.hoa_don)) {   // mục điểm (đường dẹt bỏ tiêu đề): có dòng điểm trước / hiện có / cộng → điểm cộng (vắng dòng cộng = 0)
      const hd = don.hoa_don;
      const coDiem = hd.some((x) => ['diem_truoc', 'diem_co', 'diem_cong'].includes(x.loai));
      n['bill trong App'] = { ...tuTo(hd.map((x) => ({ khoa: x.loai, ten: x.trai, tien: x.phai })), truocVi),
        diem: coDiem ? soTien(hd.find((x) => x.loai === 'diem_cong')?.phai ?? '0') : undefined };
    }
    Object.defineProperty(n, '_kh', { value: { danh_sach: d || null, chi_tiet: ct }, enumerable: false });
    if (Array.isArray(don.mon)) n['món trong App'] = { tien_mon: cong(don.mon.map((m) => Number(m.thanh_tien) + cong((m.topping || []).map((t) => Number(t.thanh_tien))))) };   // topping gom trong ly
    return n;
  }

  return { chup, docDon };
}

module.exports = { taoDoc, soTien, tuTo, batBuoc, diemTo };
