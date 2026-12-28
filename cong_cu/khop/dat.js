/**
 * KHOP-TIEN-1 — đặt MỘT đơn đúng đường màn hình gọi.
 *  Quầy: POST /orders/tinh-thu → POST /thanh-toan/phien → chốt (tiền mặt / trả TK: /chot · CK tay: /xac-nhan-tay · QR: tiền về giả có chữ ký) — như
 *        BanHangMoi.jsx; đơn chỉ tiền mặt không phiên thì POST /orders thẳng (đường thứ tư).
 *  App:  POST /api/kh/gio/bao-gia → POST /api/kh/don (tong_da_xem, khoa_gui) → QR: tiền về giả · ví: chốt ngay.
 * Không tự tính tiền: số gửi lên (khách đưa, tổng đã xem) lấy từ chính câu trả lời trước của máy chủ, như màn hình làm.
 */
const { PIN, chonCombo } = require('./dung.js');

const dongQuay = (K, g) => {
  if (g.combo) return { combo_id: K.combo[g.combo].id, quantity: g.sl, chon: chonCombo(g).map((x) => { const { quantity, ...d } = dongQuay(K, { mon: x.mon, sl: 1, co: x.co, topping: x.topping }); return { o: x.o, ...d }; }) };   // COMBO-1c
  const p = K.mon[g.mon];
  return { product_id: p.id, sx_product_type: p.sx_product_type, sx_product_id: p.sx_product_id, quantity: g.sl,
    ...(g.co ? { co: g.co } : {}), ...(g.topping ? { topping: g.topping.map((t) => ({ product_id: K.mon[t.mon].id, so_phan: t.phan })) } : {}) };
};
const dongApp = (K, g) => {
  if (g.combo) return { ma: K.combo[g.combo].ma, so_luong: g.sl, chon: chonCombo(g).map((x) => { const { so_luong, ...d } = dongApp(K, { mon: x.mon, sl: 1, co: x.co, topping: x.topping }); return { o: x.o, ...d }; }) };   // COMBO-1c
  const ma = (p) => `${p.sx_product_type}_${p.sx_product_id}`;
  return { ma: ma(K.mon[g.mon]), so_luong: g.sl, ...(g.co ? { co: g.co } : {}),
    ...(g.topping ? { topping: g.topping.map((t) => ({ ma: ma(K.mon[t.mon]), so_phan: t.phan })) } : {}) };
};

/** Màn khách thật (MANKHACH-1): quầy mở → màn ghép bằng mã → khoá. Một màn cho cả lượt chạy. */
async function ghepMan(K) {
  if (K.man) return K.man;
  const q = await K.ctx.goiThang('chu', 'POST', '/man-khach/quay/mo', {});
  const g = await (await fetch(K.m.goc + '/man-khach/ghep', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ma: q.ma }) })).json();
  if (!g.khoa) throw new Error(`không ghép được màn khách: ${JSON.stringify(g).slice(0, 120)}`);
  K.man = { quay_id: q.quay_id, khoa: g.khoa };
  return K.man;
}
/** Màn khách đang hiện gì (đúng cửa màn khách gọi: GET /man-khach/trang-thai + khoá màn). */
const xemMan = async (K) => (await fetch(K.m.goc + '/man-khach/trang-thai', { headers: { 'X-Man-Khach-Khoa': K.man.khoa } })).json();

/** Đơn quầy. kh = khách (hoặc null = vãng lai), ma / vouchers = mã đã dựng, tra = { cach: 'tien_mat' | 'ck_tay' | 'payos' | 'tai_khoan' | 'thang',
 *  tru_vi, khach_dua (null = vừa đủ) }. Trả { ok, id, tinh, phien, chot, thang, khach_dua, man, tra_loi, loi } — loi = câu trả lời bị từ chối (status + code). */
async function datQuay(K, gio, kh, { ma = null, vouchers = [], tra, ct = null, me = null }) {
  const goi = K.ctx.goiThang;
  const don = { items: gio.map((g) => dongQuay(K, g)), ...(kh ? { customer_phone: kh.sdt } : {}), ...(ma ? { discount_code: ma } : {}),
    ...(vouchers.length ? { vouchers } : {}), ...(ct ? { chuong_trinh_id: K.ct[ct], da_xem_giay_to: true } : {}), ...(me ? { parent_phone: me.sdt } : {}), ...(tra.them || {}) };   // KHOP-TIEN-2b: SĐT mẹ · trường lạ gửi kèm (chiết khấu gõ tay). CT-1c: đúng hai trường màn Bán hàng gửi
  const tinh = await goi('chu', 'POST', '/orders/tinh-thu', don);
  if (tinh.status !== 200) return { ok: false, loi: tinh, tinh };
  if (tra.cach === 'thang') {   // POST /orders thẳng — chỉ tiền mặt (cổng taoDon chặn ví / CK)
    const khachDua = tra.khach_dua ?? Math.ceil(tinh.total / 1000) * 1000;   // thu ngân đưa tờ chẵn — đủ cả khi làm tròn lên
    const r = await goi('chu', 'POST', '/orders', { ...don, payment_method: 'cash', cash_amount: tinh.total, cash_received: khachDua });
    return r.status === 200 ? { ok: true, id: r.order.id, tinh, chot: r, thang: true, khach_dua: khachDua } : { ok: false, loi: r, tinh };
  }
  let p = await goi('chu', 'POST', '/thanh-toan/phien', { cach: tra.cach, don, ...(tra.tru_vi ? { tru_tai_khoan: true, pin: PIN } : {}), ...(tra.tru_vi_me ? { tru_tai_khoan_me: true, pin_me: PIN } : {}) });
  if (p.code === 'CACH_KHONG_KHOP' && tra.tru_vi) {   // tài khoản đủ trả cả đơn → màn chuyển sang "trả đủ bằng tài khoản" (máy chủ đòi đúng vậy)
    tra = { ...tra, cach: 'tai_khoan' };
    p = await goi('chu', 'POST', '/thanh-toan/phien', { cach: 'tai_khoan', don, tru_tai_khoan: true, pin: PIN });
  }
  if (p.status !== 200) return { ok: false, loi: p, tinh };
  const ph = p.phien;
  const man = await ghepMan(K);   // quầy báo phiên cho màn khách như màn Bán hàng (client ManKhach/MaGhep.jsx baoPhien)
  await goi('chu', 'POST', '/man-khach/quay/phien', { quay_id: man.quay_id, phien_id: ph.id });
  const manThu = await xemMan(K);
  if (tra.truocChot && !(await tra.truocChot(K, ph))) return { ok: false, boQua: true, tinh };   // ca không dựng được lúc này (vd vừa qua nửa đêm)
  let chot, khachDua;   // câu trả lời giữ NGUYÊN (danh sách trắng quét mọi lá) — tờ tiền thu ngân đưa để riêng
  if (tra.cach === 'tien_mat' || tra.cach === 'tai_khoan') {
    khachDua = tra.cach === 'tien_mat' ? (tra.khach_dua ?? ph.con_lai + ph.lam_tron) : undefined;
    chot = await goi('chu', 'POST', `/thanh-toan/phien/${ph.id}/chot`, khachDua != null ? { cash_received: khachDua } : {});
  } else if (tra.cach === 'ck_tay') {
    chot = await goi('chu', 'POST', `/thanh-toan/phien/${ph.id}/xac-nhan-tay`, { ly_do: 'Khớp tiền: khách chuyển khoản' });
  } else {
    const dong = await K.db.queryOne('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [ph.id]);
    const st = await K.m.nganHang.tienVe(K.m.gocGoc, dong);
    chot = { status: st };
  }
  const xong = await K.db.queryOne('SELECT order_id FROM pos_phien_thanh_toan WHERE id = ?', [ph.id]);
  const manXong = await xemMan(K);
  const kqMan = { cach: tra.cach, thu: manThu.che_do === 'thu' ? manThu : null, cam_on: manXong.che_do === 'cam_on' ? manXong : null };   // trả lời màn khách nguyên vẹn
  return xong?.order_id ? { ok: true, id: Number(xong.order_id), tinh, phien: ph, chot, khach_dua: khachDua, man: kqMan, tra_loi: { phien: p } }
    : { ok: false, loi: chot, tinh, phien: ph };
}

/** Đơn App. kh bắt buộc (App luôn có tài khoản). tra = { cach_tra: 'qr' | 'vi' | 'vi_qr' }. Trả { ok, id, ma, bao, dat, loi }. */
async function datApp(K, gio, kh, { ma = null, vouchers = [], tra, khoa = null, giao = null }) {
  const gioApp = { cach_nhan: giao ? 'giao' : 'tai_quan', mon: gio.map((g) => dongApp(K, g)), ...(ma ? { ma_giam: ma } : {}), ...(vouchers.length ? { vouchers } : {}),
    ...(giao ? { giao: { ma_bao_phi: giao.ma_bao_phi, ten: 'Khách khớp', sdt: kh.sdt } } : {}) };
  let bao = await K.m.goiKh(kh.tk, 'POST', '/gio/bao-gia', gioApp);
  if (bao.status !== 200) return { ok: false, loi: bao, bao };
  const than = () => ({ ...gioApp, khoa_gui: khoa || `khop-${kh.id}-${++K.so}-${Date.now().toString(36)}`, cach_tra: tra.cach_tra, tong_da_xem: bao.tong,
    ...(tra.cach_tra !== 'qr' ? { pin: PIN } : {}) });
  let lanDau = null;
  const datMot = async () => {
    const d = await K.m.goiKh(kh.tk, 'POST', '/don', than());
    if (d.code !== 'CACH_KHONG_KHOP' || tra.cach_tra !== 'vi_qr') return d;
    tra = { ...tra, cach_tra: 'vi' };   // ví đủ trả cả đơn → App chỉ cho "trả bằng ví"
    return K.m.goiKh(kh.tk, 'POST', '/don', than());
  };
  if (tra.truocDat) {   // giá đổi giữa báo giá và đặt: máy chủ phải từ chối (409 GIA_DA_DOI), App báo giá lại rồi đặt
    await tra.truocDat(K);
    lanDau = await datMot();
    bao = await K.m.goiKh(kh.tk, 'POST', '/gio/bao-gia', gioApp);
  }
  const dat = await datMot();
  if (dat.status !== 200) return { ok: false, loi: dat, bao, lanDau };
  if (dat.con_lai > 0) {
    const ph = await K.db.queryOne('SELECT p.* FROM pos_phien_thanh_toan p JOIN pos_don_app d ON d.phien_id = p.id WHERE d.ma = ?', [dat.ma_don]);
    if (ph) await K.m.nganHang.tienVe(K.m.gocGoc, ph);
  }
  const o = await K.db.queryOne('SELECT p.order_id FROM pos_don_app d JOIN pos_phien_thanh_toan p ON p.id = d.phien_id WHERE d.ma = ?', [dat.ma_don]);
  const { pin: _pin, khoa_gui: _khoa, ...guiDat } = than();   // mẫu cho App KH: không kèm PIN thử, khoá gửi mỗi lần một khác
  const yeu_cau = { bao_gia: gioApp, dat: guiDat };
  return o?.order_id ? { ok: true, id: Number(o.order_id), ma: dat.ma_don, bao, dat, lanDau, yeu_cau } : { ok: false, loi: { status: 0, error: 'đơn App không thành đơn sau tiền về' }, bao, dat };
}

module.exports = { datQuay, datApp, dongQuay, dongApp };
