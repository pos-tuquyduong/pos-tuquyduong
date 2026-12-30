/**
 * MANKHACH-1 — màn khách (máy tính bảng quay về phía khách) ghép với máy quầy. Chỉ HIỂN THỊ: không ghi tiền / đơn / phiên.
 * - Quầy xin mã ghép 6 số (có hạn); màn khách nhập mã → máy chủ cấp khoá riêng, kho chỉ giữ BĂM của khoá.
 * - "Quầy X đang hiện gì": quầy báo id phiên QR; trạng thái luôn suy từ HÀNG PHIÊN thật (chờ → thu · vừa thu → cảm ơn · còn lại → rảnh),
 *   nên huỷ / hết hạn / chốt không cần quầy báo thêm. Danh sách món do máy chủ tự dựng lại từ giỏ đã lưu của phiên (không tin màn hình).
 * - Số tiền, mã QR lấy NGUYÊN từ phiên; màn khách không tính gì.
 * - QUET-2: trước lúc thu, khách chọn voucher của mình trên màn khách — chỉ ĐỔI danh sách chọn (giữ trong bộ nhớ); giá vẫn do taoDon tính.
 * - MANKHACH-2b: nhân viên chạm nút thu tiền mặt / trừ tài khoản → quầy báo "bước thu" (giữ trong bộ nhớ, không giữ chỗ gì); số phải trả,
 *   làm tròn, trả lại do MÁY CHỦ tính bằng hàm của phiên. Tài khoản trước PIN: chỉ hoá đơn + "mời nhập PIN" (chủ quán Q5 b) — không số dư / số trừ.
 * - MANKHACH-3 (chủ quán 23.12): giỏ hiện từ món đầu cho MỌI khách (khách lẻ: không thẻ voucher); chào tên + hạng (khi bật); "được N điểm" — N là số
 *   máy chủ tính như lúc ghi đơn, chỉ hiện khi CHẮC đúng (C3); gợi ý ăn kèm + thông điệp; cảm ơn: điểm đã cộng / QR nhận điểm khách lẻ (C2 a).
 */
const { mapTheoKho } = require('../ban_that/nguCanh');
const crypto = require('crypto');
const { query, queryOne, run } = require('../database');
const { getNow, normalizePhone } = require('./helpers');
const { layVoucherKhach } = require('./diemKhach');
const { layToiDaVoucher } = require('./voucherCode');
const chuKhach = require('./chuKhach');   // CHU-KHACH-1: chữ dòng giảm màn khách
const { gomRes, tienMatThu } = require('./giuCho');
const { readFlashState, dungDuoc, tomTatPt } = require('./flashState');
const { menuQuay } = require('../routes/products');
const { taoDon } = require('../routes/orders');
const { docChuongTrinhChay } = require('./chuongTrinh');   // CT-1c: chương trình đang bật có cho voucher không
const { tenCo } = require('./coLy');   // CO-LY-1
const { gioHetChu } = require('./maBill');   // MANKHACH-2b: giờ hết hạn mã bill — cùng chữ tờ bill
const giftCard = require('./giftCard');
const { ID_NAP_TU, ID_GIFT_TU, tenDongNap, quaConHan, donKhongDungQua } = require('./viKhach');
const { getMembershipStatus, isTierUsable } = require('./membershipStatus');   // MANKHACH-3: hạng để chào — CÙNG hàm orders.js dùng
const { ID_THE_TU } = require('./diemThat');   // dòng thẻ hạng = ID_THE_TU − mã hạng (orders.js membership_buy)
const { LOAI_PHAT, TOI_DA_MUC_PHAT, maYoutube, kiemMuc } = require('./danhSachPhat');   // MANKHACH-2a: mục ảnh / video của danh sách trang
const { kemAnh } = require('./anhThe');
const { aoHomNay } = require('../ao/aoHomNay');   // AO-MANKHACH-1: áo theo bản nội dung App đang chạy
const { trangThaiPin } = require('./pinManKhach');   // MANKHACH-2c: lượt PIN khách gõ trên màn khách

const SO_CHU_SO_MA = 6;
const HAN_MA_PHUT = 10;              // mã ghép sống bao lâu; quầy mở lại màn là được mã mới
const CAM_ON_GIAY = 8;               // "Cảm ơn" hiện bao lâu sau khi chốt
const TOI_DA_SAI = 5;                // số lần nhập sai mã / cửa sổ / IP
const CUA_SO_SAI_PHUT = 10;
const TOI_DA_TRANG = 12;                // trang loại cũ (menu, Giờ vàng, QR App, chữ); ảnh / video đếm riêng: TOI_DA_MUC_PHAT
const GIAY_TOI_THIEU = 3;
const GIAY_TOI_DA = 120;
const TIEU_DE_TOI_DA = 80;
const NOI_DUNG_TOI_DA = 500;
const TEN_MAY_TOI_DA = 40;
const DIA_CHI_TOI_DA = 300;
// MANKHACH-3: khối "lúc chọn món" — gợi ý lưu MÃ món (unique_id), tên / giá / ảnh / còn hàng đọc menu lúc vẽ
const GOI_Y_TOI_DA = 3;
const MA_MON_TOI_DA = 80;
const THONG_DIEP_TOI_DA = 200;
const TIEU_DE_GOI_Y_MAC_DINH = 'Ăn kèm cho ngon?';
const LOAI_TRANG = ['menu', 'flash', 'qr_app', 'chu', ...LOAI_PHAT];
const TRANG_MAC_DINH = [{ loai: 'menu', giay: 15 }, { loai: 'flash', giay: 10 }, { loai: 'qr_app', giay: 10 }];

// QUET-2: chọn voucher trên màn khách trước lúc thu — trạng thái giữ trong BỘ NHỚ (chủ quán 05.12 câu 3: không ghi SĐT vào kho)
const { SONG_GIAY, TOI_DA_QUAY_NHO, bayMs, chamQuaNhanh } = require('./nhipManKhach');   // nhịp chung màn khách (MANKHACH-2c gom một chỗ)
// MANKHACH-2b: bước thu — cách màn khách hiểu, trần "khách đưa"
const CACH_BUOC_THU = ['tien_mat', 'tai_khoan'];
const KHACH_DUA_TOI_DA = 1000000000;

const loi = (status, code, error, them = {}) => ({ loi: { status, code, error, ...them } });
const bam = (khoa) => crypto.createHash('sha256').update(String(khoa)).digest('hex');
const epoch = (gio) => Date.parse(gio + 'Z') / 1000;                       // giờ VN không hậu tố → số giây (chỉ để TRỪ nhau)
const cong = (giay) => new Date(Date.parse(getNow() + 'Z') + giay * 1000).toISOString().slice(0, 19);

// ── Mã ghép ──────────────────────────────────────────────────────────────────
async function capMaMoi(quayId) {
  const dangDung = new Set((await query('SELECT ma FROM pos_man_khach_quay WHERE ma_het_han > ? AND id != ?', [getNow(), quayId])).map((r) => r.ma));
  let ma;
  do { ma = String(crypto.randomInt(0, 10 ** SO_CHU_SO_MA)).padStart(SO_CHU_SO_MA, '0'); } while (dangDung.has(ma));
  await run('UPDATE pos_man_khach_quay SET ma = ?, ma_het_han = ? WHERE id = ?', [ma, cong(HAN_MA_PHUT * 60), quayId]);
}

async function bangQuay(quayId) {
  const q = await queryOne('SELECT id, ma, ma_het_han FROM pos_man_khach_quay WHERE id = ?', [quayId]);
  const may = await query('SELECT id, ten, tao_luc FROM pos_man_khach_may WHERE quay_id = ? AND thu_hoi_luc IS NULL ORDER BY id', [quayId]);
  return { success: true, quay_id: q.id, ma: q.ma, ma_het_han: q.ma_het_han, may };
}

/** Quầy mở màn: quay_id lạ / không gửi → tạo quầy mới. Còn hạn → giữ mã; hết hạn → cấp mã mới. */
async function moQuay(quayId) {
  let q = typeof quayId === 'string' && quayId ? await queryOne('SELECT id, ma_het_han FROM pos_man_khach_quay WHERE id = ?', [quayId]) : null;
  if (!q) {
    const id = crypto.randomBytes(8).toString('hex');
    await run("INSERT INTO pos_man_khach_quay (id, ma, ma_het_han, tao_luc) VALUES (?, '', '', ?)", [id, getNow()]);
    q = { id, ma_het_han: '' };
  }
  if (q.ma_het_han <= getNow()) await capMaMoi(q.id);
  return bangQuay(q.id);
}

async function doiMa(quayId) {
  if (!await queryOne('SELECT id FROM pos_man_khach_quay WHERE id = ?', [quayId])) return loi(404, 'KHONG_THAY_QUAY', 'Không tìm thấy máy quầy này — mở lại màn Bán hàng');
  await capMaMoi(quayId);
  return bangQuay(quayId);
}

// ── Ghép máy (công khai, chống dò mã theo IP) ────────────────────────────────
const lanSai = new Map();   // ip → { n, tu } (tu = mốc bắt đầu cửa sổ, ms)
function dangBiChan(ip) {
  const e = lanSai.get(ip);
  if (!e) return false;
  if (Date.now() - e.tu > CUA_SO_SAI_PHUT * 60000) { lanSai.delete(ip); return false; }
  return e.n >= TOI_DA_SAI;
}
function ghiSai(ip) {
  if (lanSai.size > 1000) lanSai.clear();   // chặn phình bộ nhớ khi bị quét từ nhiều IP
  const e = lanSai.get(ip);
  lanSai.set(ip, e ? { n: e.n + 1, tu: e.tu } : { n: 1, tu: Date.now() });
}

async function ghep(ma, ten, ip) {
  if (dangBiChan(ip)) return loi(429, 'QUA_NHIEU_LAN', 'Nhập sai quá nhiều lần — đợi vài phút rồi thử lại');
  const q = typeof ma === 'string' && /^\d+$/.test(ma) ? await queryOne('SELECT id FROM pos_man_khach_quay WHERE ma = ? AND ma_het_han > ?', [ma, getNow()]) : null;
  if (!q) { ghiSai(ip); return loi(400, 'MA_GHEP_SAI', 'Mã ghép không đúng hoặc đã hết hạn — xem mã mới ở góc màn Bán hàng'); }
  lanSai.delete(ip);
  const khoa = crypto.randomBytes(24).toString('hex');
  const tenGon = (typeof ten === 'string' ? ten.trim() : '').slice(0, TEN_MAY_TOI_DA) || 'Màn khách';
  await run('INSERT INTO pos_man_khach_may (quay_id, ten, khoa_bam, tao_luc) VALUES (?, ?, ?, ?)', [q.id, tenGon, bam(khoa), getNow()]);
  await run('UPDATE pos_man_khach_quay SET ma_het_han = ? WHERE id = ?', [getNow(), q.id]);   // chủ quán 01.11: mã ghép dùng MỘT lần — ghép xong là hết hiệu lực
  return { khoa, ten: tenGon };
}

/** Khoá màn khách → máy đã ghép, hoặc lý do từ chối. */
async function xacThucKhoa(khoa) {
  const may = typeof khoa === 'string' && khoa ? await queryOne('SELECT id, quay_id, thu_hoi_luc FROM pos_man_khach_may WHERE khoa_bam = ?', [bam(khoa)]) : null;
  if (!may) return loi(401, 'KHOA_KHONG_HOP_LE', 'Màn khách chưa được ghép');
  if (may.thu_hoi_luc) return loi(401, 'KHOA_THU_HOI', 'Màn khách đã bị thu hồi — ghép lại bằng mã mới');
  return { may };
}

const danhSachMay = () => query('SELECT id, quay_id, ten, tao_luc FROM pos_man_khach_may WHERE thu_hoi_luc IS NULL ORDER BY id');
async function thuHoiMay(id, nguoi, q = { run }) {
  const r = await q.run('UPDATE pos_man_khach_may SET thu_hoi_luc = ?, thu_hoi_boi = ? WHERE id = ? AND thu_hoi_luc IS NULL', [getNow(), nguoi, id]);
  if (!r.changes && !await queryOne('SELECT id FROM pos_man_khach_may WHERE id = ?', [id])) return loi(404, 'KHONG_THAY_MAY', 'Không tìm thấy màn khách này');
  return { ok: true };
}

// ── Menu (dùng chung layMenuQuay) — KHO-3a: bỏ bộ nhớ 20 s (chỉ có vì hỏi SX chậm); "hết" cùng một con số với quầy và App ngay lúc đó ──
async function layMenu() {
  // TOPPING-1: topping chỉ hiện khi bán riêng (giá bán riêng) — cùng luật menu App (routes/kh/index.js menuKhach). NHOM-MON-1: theo "hiện ở quầy".
  // MAN-KHACH-MENU-1: cột category chỉ là MÃ nhóm → đổi sang TÊN (pos_nhom_mon) và xếp theo thứ tự nhóm như quầy; mã lạ (không có dòng nhóm) → tên rỗng, xếp cuối.
  const nhom = await query('SELECT ma, ten FROM pos_nhom_mon ORDER BY thu_tu, id');
  const hang = new Map(nhom.map((g, i) => [g.ma, i]));
  const tenNhom = new Map(nhom.map((g) => [g.ma, g.ten]));
  return (await menuQuay()).filter((p) => p.sellable && (!p.la_topping || p.gia_ban_rieng > 0))
    .map((p) => ({ key: p.unique_id, ten: p.name, gia: p.la_topping ? p.gia_ban_rieng : p.price, nhom: tenNhom.get(p.category) ?? '', anh: p.anh ?? null,
      het: !p.khong_quan_kho && p.stock_quantity === 0, la_topping: !!p.la_topping, hang: hang.get(p.category) ?? nhom.length }))
    .sort((a, b) => a.hang - b.hang);   // sắp ổn định: trong nhóm giữ thứ tự sort_order của menuQuay
}

// ── Bản hiển thị của phiên (dựng một lần khi quầy báo) ───────────────────────
/** Tên dòng voucher cho màn khách — KHÔNG hiện mã (chủ quán 05.12 câu 4: người đứng sau nhìn mã là dùng được). */
async function tenDongVoucher(v, chu) {
  const d = await queryOne('SELECT discount_type, discount_value FROM pos_discount_codes WHERE UPPER(code) = UPPER(?)', [v.ma]);
  const gt = Number(d?.discount_value) || 0;
  const muc = !gt ? '' : d.discount_type === 'percent' ? `${gt}%` : `${gt.toLocaleString('vi-VN')}đ`;
  return chuKhach.chuDien(v.ship ? 'mk_voucher_ship' : 'mk_voucher', { muc }, chu);   // CHU-KHACH-1: chữ ở Cài đặt › Chữ gửi khách
}

/** Dựng lại giỏ bằng ĐÚNG đường tính của máy chủ; lệch tổng với phiên (Giờ vàng đổi…) → bỏ danh sách, chỉ giữ tổng. */
async function dungHien(phien, nguoi) {
  // phiên đang GIỮ voucher của chính nó (Q16) → tính như lúc chốt (id + ngày tạo), không thì voucher "đang bị giữ" và danh sách món mất
  return (await dungTuThan(JSON.parse(phien.than), nguoi, { tong: phien.tong, id: phien.id, taoLuc: phien.tao_luc,
    ctChup: phien.ct_chup ? JSON.parse(phien.ct_chup) : null,   // CT-1b: cùng bản chụp chương trình với lúc chốt (giuCho.chotPhien)
    comboChup: phien.combo_chup ? JSON.parse(phien.combo_chup) : null })).hien;   // COMBO-1a: cùng bản chụp combo với lúc chốt
}

/** MANKHACH-2b: tên dòng gift card / gói nạp (CÙNG hàm tên taoDon ghi vào đơn — dải id ở viKhach.js) / thẻ hạng (chữ như dòng đơn orders.js —
 * ở đó dựng tại chỗ, chưa có hàm chung); dòng khác → null. */
async function tenDongRieng(id, than) {
  if (id <= ID_GIFT_TU) { const mg = await giftCard.docMenhGia(ID_GIFT_TU - id); return mg ? giftCard.tenDong(mg) : null; }
  if (id <= ID_NAP_TU) { const g = await queryOne('SELECT * FROM pos_goi_nap WHERE id = ?', [ID_NAP_TU - id]); return g ? tenDongNap(g) : null; }
  if (id <= ID_THE_TU) {
    const h = await queryOne('SELECT name FROM pos_membership_tiers WHERE id = ?', [ID_THE_TU - id]);
    return h ? `🎟️ Thẻ hội viên ${h.name} · ${Number(than?.membership_buy?.so_thang)} tháng` : null;
  }
  return null;
}

/** Bản hiển thị từ thân đơn (phiên hoặc giỏ quầy báo — QUET-2) → { hien, voucherLoi, xet }. tong có → lệch thì bỏ danh sách.
 * xet: vouchers_xet của máy chủ (VOUCHER-3 — voucher ví không dùng được cho giỏ này: mờ + lý do). */
async function dungTuThan(than, nguoi, { tong = null, id, taoLuc, ctChup, comboChup } = {}) {
  const hien = { mon: null, tam_tinh: null, giam: [], ten_khach_goc: String(than.customer_name || '').trim() || null };
  let voucherLoi = [], xet = [];
  try {
    const r = gomRes();
    const tinh = await taoDon({ body: { ...than }, user: { username: nguoi } }, r, { chiTinh: true, tinhThu: true, ...(id ? { id, taoLuc, ctChup, comboChup } : {}) });
    if (r.body !== undefined) return { hien, voucherLoi, xet };
    voucherLoi = tinh.chiTiet.voucher_loi || [];
    xet = tinh.chiTiet.vouchers_xet || [];
    if (tong !== null && Math.round(tinh.total) !== tong) return { hien, voucherLoi, xet };
    const ct = tinh.chiTiet;
    const sp = new Map((await query('SELECT id, name, sx_product_type, sx_product_id FROM pos_products')).map((p) => [p.id, p]));
    const menu = new Map((await layMenu()).map((m) => [m.key, m.ten]));
    hien.mon = [];
    // COMBO-1b: combo là MỘT dòng (tên, số lượng, tiền cả combo gồm topping); món + topping bên trong đứng ngay dưới, `con: true`, không có thanh_tien
    const combo = new Map((ct.combo || []).map((c) => [c.so, c]));
    let soDang = null;
    for (const it of ct.items) {
      const c = it.combo_so != null ? combo.get(it.combo_so) : null;
      if (c && soDang !== c.so) hien.mon.push({ ten: c.ten, so_luong: c.so_luong,
        thanh_tien: Math.round(ct.items.filter((x) => x.combo_so === c.so).reduce((t, x) => t + x.unit_price * x.quantity, 0)) });
      soDang = c ? c.so : null;
      const p = sp.get(it.product_id);
      const ten = tenCo(menu.get(`${p?.sx_product_type}_${p?.sx_product_id}`) || p?.name || await tenDongRieng(it.product_id, than) || 'Món', it.co_ten_ngan);   // CO-LY-1: "Trà (L)" như bill
      hien.mon.push({ ten: it.cha != null ? `+ ${ten}` : ten, so_luong: it.quantity, ...(c ? { con: true } : { thanh_tien: Math.round(it.unit_price * it.quantity) }) });   // TOPPING-1: dòng topping ngay dưới ly
    }
    hien.tam_tinh = Math.round(ct.subtotal);
    hien.tong = Math.round(tinh.total);   // QUET-2: "tạm tính sau giảm" — số máy chủ, màn khách không tự trừ
    hien.diem = Number(ct.diem_du_kien) || 0;   // MANKHACH-3: điểm đơn này (orders.js DIEM-HESO-2 — cùng hàm lúc ghi đơn); ra màn qua diemHien
    hien.phi_giao = Math.round((ct.shipping_fee || 0) + (ct.giam_ship || 0));   // phí giao đủ; phần voucher bù nằm ở dòng "Voucher giảm phí giao"
    const dongVc = [];
    const chu = await chuKhach.docCaiDatChu();   // CHU-KHACH-1: đọc MỘT lần cho mọi dòng giảm
    const ten = (khoa, bien) => chuKhach.chuDien(khoa, bien, chu);
    for (const v of ct.vouchers || []) dongVc.push([await tenDongVoucher(v, chu), v.so_tien]);   // VOUCHER-2: từng voucher
    // voucher gõ ở ô mã (đường cũ, orders.js ghi vào discount_code) cũng là voucher → không hiện mã (câu 4)
    const laVcOMa = ct.discount_code && await queryOne('SELECT 1 AS co FROM pos_voucher_grants WHERE UPPER(code) = UPPER(?) LIMIT 1', [ct.discount_code]);
    const tenMa = !ct.discount_code ? await ten('mk_uu_dai') : laVcOMa ? await tenDongVoucher({ ma: ct.discount_code }, chu) : await ten('mk_ma', { ma: ct.discount_code });
    const tenHang = ct.customer_tier ? await ten('mk_hang', { hang: ct.customer_tier }) : await ten('mk_hang_chung');
    for (const d of ct.dot || []) hien.giam.push({ ten: await ten('mk_dot', { ten: d.ten }), tien: Math.round(d.so_tien) });   // GIAM-DOT-1: mỗi đợt một dòng
    if (ct.chuong_trinh?.giam_ct > 0) hien.giam.push({ ten: ct.chuong_trinh.ten, tien: Math.round(ct.chuong_trinh.giam_ct) });   // CT-1b: món miễn + % giảm của chương trình
    for (const [tenDong, tien] of [[await ten('mk_gio_vang'), ct.flash_discount], [tenHang, ct.tier_discount],
      [tenMa, ct.discount_amount], ...dongVc]) if (tien > 0) hien.giam.push({ ten: tenDong, tien: Math.round(tien) });
  } catch (e) { console.error('Màn khách: không dựng được danh sách món:', e.message); }
  return { hien, voucherLoi, xet };
}

async function baoPhien(quayId, phienId, nguoi) {
  if (!await queryOne('SELECT id FROM pos_man_khach_quay WHERE id = ?', [quayId])) return loi(404, 'KHONG_THAY_QUAY', 'Không tìm thấy máy quầy này — mở lại màn Bán hàng');
  const phien = await queryOne('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [phienId]);
  if (!phien) return loi(404, 'KHONG_THAY_PHIEN', 'Không tìm thấy phiên thanh toán');
  await run('UPDATE pos_man_khach_quay SET phien_id = ?, hien = ? WHERE id = ?', [phien.id, JSON.stringify(await dungHien(phien, nguoi)), quayId]);
  return { ok: true };
}

// ── Trạng thái cho màn khách ─────────────────────────────────────────────────
const caiDat = async (key) => (await queryOne('SELECT value FROM pos_settings WHERE key = ?', [key]))?.value;
const hienTenKhach = async () => (await caiDat('man_khach_hien_ten')) === '1';
const batTrungCaiDat = async (key) => (await caiDat(key)) !== '0';   // MANKHACH-3: công tắc thiếu dòng = BẬT

/** MANKHACH-3: khách (hoặc tài khoản mẹ) còn quà chào mừng — CÙNG vị từ quaConHan của ví. */
async function coQuaConHan(phone) {
  const ds = await query('SELECT qua, qua_het_han FROM pos_wallets WHERE phone IN (?, (SELECT parent_phone FROM pos_customers WHERE phone = ?))', [phone, phone]);
  return ds.some((w) => quaConHan(w, getNow()));
}

/** MANKHACH-3 (C3 — chủ quán 23.12: số CHÍNH XÁC, không "khoảng"): N = diem_du_kien của máy chủ, CHỈ ở giỏ (bản mẫu: giỏ + cảm ơn; lúc thu không hiện).
 * Chỉ phần trả bằng quà chào mừng làm điểm thật khác N (diemThat.js tienTraDon) và lúc giỏ chưa biết cách trả → khách / mẹ còn quà thì KHÔNG hiện
 * (không hứa số có thể sai); cảm ơn hiện điểm THẬT đã cộng. Tắt / 0 → null. */
async function diemHien(h, than) {
  if (!(h?.diem > 0) || !than?.customer_phone || !await batTrungCaiDat('man_khach_hien_diem')) return null;
  if (!donKhongDungQua(than) && await coQuaConHan(normalizePhone(than.customer_phone))) return null;
  return h.diem;
}

/** MANKHACH-3: hạng đang dùng được của khách (để chào) — hoặc null. */
async function hangKhach(phone) {
  try {
    const m = await getMembershipStatus(query, queryOne, getNow, phone);
    return isTierUsable(m.status) ? m.tier_name || null : null;
  } catch { return null; }
}

/** Phiên QR của quầy đang chờ tiền (màn khách hiện "thu") — hoặc null. */
async function phienDangThu(quayId) {
  const q = await queryOne('SELECT phien_id, hien FROM pos_man_khach_quay WHERE id = ?', [quayId]);
  const p = q?.phien_id ? await queryOne('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [q.phien_id]) : null;
  return { q, p, dangThu: !!(p && p.trang_thai === 'cho' && p.het_han > getNow() && p.qr) };
}

async function trangThai(quayId) {
  const bay = getNow();
  const goc = { success: true, che_do: 'ranh', gio_vn: bay };
  const { q, p, dangThu } = await phienDangThu(quayId);
  if (dangThu) {
    const h = JSON.parse(q.hien || '{}');
    return { ...goc, che_do: 'thu', thu: { phien_id: p.id, qr: p.qr, noi_dung: p.noi_dung, tong: p.tong, con_lai: p.con_lai, tru_tai_khoan: p.giu_vi + p.giu_vi_me,
      con_giay: Math.max(0, Math.round(epoch(p.het_han) - epoch(bay))), mon: h.mon, tam_tinh: h.tam_tinh, phi_giao: h.phi_giao || 0, giam: h.giam || [], ten_khach: (await hienTenKhach()) ? h.ten_khach_goc : null } };
  }
  // MANKHACH-2c: mời nhập PIN — SAU phiên QR (lượt sót không che mã), TRƯỚC "Cảm ơn" (đơn trước < 8 s không che bàn phím đơn sau). Hoá đơn chỉ từ bước thu tài khoản.
  const P = trangThaiPin(quayId);
  const B = laySongThu(quayId);
  if (P) return { ...goc, che_do: 'thu', thu: { ...(B?.cach === 'tai_khoan' ? await dungBuocThu(B) : { cach: 'tai_khoan' }), nhap_pin: P } };
  if (p && p.trang_thai === 'da_thu' && p.luc_chot && epoch(bay) - epoch(p.luc_chot) <= CAM_ON_GIAY) return { ...goc, che_do: 'cam_on', cam_on: await dungCamOn(p) };
  if (B) return { ...goc, che_do: 'thu', thu: await dungBuocThu(B) };
  const S = laySong(quayId);
  if (!S || S.hien.tong == null) return goc;   // MANKHACH-3: giỏ từ món đầu — kể cả khách lẻ / khách không voucher (the rỗng)
  const choCham = !S.khoa && await choKhachCham();
  const chao = S.phone && await hienTenKhach();   // chào chỉ khi nhân viên đã chọn khách — không bao giờ SĐT / số dư
  return { ...goc, che_do: 'chon_voucher', chon_voucher: { mon: S.hien.mon, tam_tinh: S.hien.tam_tinh, phi_giao: S.hien.phi_giao || 0, tong: S.hien.tong, giam: S.hien.giam,
    ten_khach: chao ? S.hien.ten_khach_goc : null, hang_khach: chao ? await hangKhach(S.phone) : null, diem: await diemHien(S.hien, S.than),
    the: S.ds.filter((v) => choCham || S.chon.includes(v.code)).map((v) => ({ id: v.id, mo_ta: v.mo_ta, chon: S.chon.includes(v.code),
      loi: S.loi[v.code] || S.mo?.[maIn(v.code)]?.ly_do || null })),   // VOUCHER-3: thẻ mờ — lý do NGAY DƯỚI thẻ (màn khách vẽ t.loi)
    so_chon: S.chon.length, toi_da: await layToiDaVoucher(), cho_cham: choCham } };
}

/** "Cảm ơn": số đã nhận (tiền mặt = số đã tròn — LAM-TRON-1), số trừ tài khoản (SAU chốt — Q3), khách đưa / trả lại / tiền thừa của ĐƠN đã ghi.
 * Tiền thừa vãng lai: số + giờ hết hạn của mã bill (CÙNG hàm tờ bill), KHÔNG mã (MANKHACH-3 C2 a). Khách lẻ không tiền thừa: mã nhận điểm (+ url QR) khi bill
 * có ô mã còn hạn. Khách thành viên: điểm ĐÃ cộng. */
async function dungCamOn(p) {
  const c = { so_tien: tienMatThu(p), tru_tai_khoan: p.giu_vi + p.giu_vi_me };
  const o = p.order_id ? await queryOne('SELECT * FROM pos_orders WHERE id = ?', [p.order_id]) : null;
  if (!o) return c;
  if (o.cash_received > 0) Object.assign(c, { khach_dua: o.cash_received, tra_lai: o.change_amount || 0 });
  // TIEN-THUA-2: đơn bấm "không đủ tiền trả lại" không làm tròn → số đã nhận là tiền mặt CHÍNH XÁC của đơn; khách có TK → "đã vào tài khoản" (ManThu vẽ
  // sau MANKHACH-3); khách lẻ → gộp vào tiền thừa chờ nhận (cùng mã, cùng hạn của mã — dungMaNhanDiem), KHÔNG bao giờ mã.
  if (o.tien_thoi_trang_thai) c.so_tien = Number(o.cash_amount || 0);
  if (o.tien_thoi_trang_thai === 'vao_vi') c.tien_thoi_vao_tk = Number(o.tien_thoi || 0);
  if (o.customer_phone) {   // MANKHACH-3: điểm ĐÃ cộng thật (dòng earn của đơn) — không tính lại
    const d = await queryOne("SELECT COALESCE(SUM(points), 0) AS n FROM pos_point_transactions WHERE order_id = ? AND type = 'earn'", [o.id]);
    if (Number(d?.n) > 0 && await batTrungCaiDat('man_khach_hien_diem')) c.diem_da_cong = Number(d.n);
    return c;
  }
  const m = await require('../routes/hoaDon').dungMaNhanDiem(o);   // tự xét trạng thái 'cho' + hạn của tiền thừa / tiền trả lại
  const thua = (m?.tien_thua || 0) + (m?.tien_thoi || 0);
  // MANKHACH-3 C2 a: còn tiền chờ nhận → KHÔNG mã. TIEN-THUA-2: đơn bấm nút → cờ tien_thua_tra_lai để màn khách ghi "Tiền trả lại" (chủ quán 12:55)
  if (thua) return Object.assign(c, { tien_thua: thua, het_han_chu: gioHetChu(m.het_han_luc), ...(m?.tien_thoi > 0 ? { tien_thua_tra_lai: true } : {}) });
  if (m?.ma && (m.diem > 0 || m.uu_dai)) {   // CÙNG điều kiện ô mã trên bill (client/src/utils/hoaDon.js) khi không có tiền thừa
    const diaChi = (await caiDat('man_khach_dia_chi_app') || '').trim().replace(/\/+$/, '');
    c.nhan_diem = { ma: m.ma, het_han_chu: gioHetChu(m.het_han_luc),
      ...(diaChi && await batTrungCaiDat('man_khach_qr_cam_on') ? { url: `${diaChi}${diaChi.includes('?') ? '&' : '/?'}ma=${encodeURIComponent(m.ma)}` } : {}) };
  }
  return c;
}

// ── MANKHACH-2b: bước thu (nhân viên vừa chạm nút thu, chưa có phiên) — bộ nhớ, sống SONG_GIAY như QUET-2 ─────────────────────
// B = { than, khoaThan, hien, tinhLuc, cach, khach_dua, phone, luc }
const boNhoThu = mapTheoKho();         // quay_id → B
const laySongThu = (quayId) => { const B = boNhoThu.get(quayId); return B && B.hien?.tong != null && bayMs() - B.luc <= SONG_GIAY * 1000 ? B : null; };

/** Bản màn khách của bước thu: hoá đơn (máy chủ dựng) + tiền mặt theo ĐÚNG hàm của phiên; tài khoản → chỉ "mời nhập PIN". */
async function dungBuocThu(B) {
  const h = B.hien;
  const thu = { cach: B.cach, mon: h.mon, tam_tinh: h.tam_tinh, phi_giao: h.phi_giao || 0, giam: h.giam || [], tong: h.tong,
    ten_khach: (await hienTenKhach()) ? h.ten_khach_goc : null };
  if (B.cach === 'tai_khoan') return { ...thu, cho_pin: true };   // Q5 b: không số trừ / còn lại trước PIN
  const phaiTra = tienMatThu({ cach: 'tien_mat', than: B.khoaThan, con_lai: h.tong, phone: B.phone });
  const lamTron = phaiTra - h.tong;
  return { ...thu, phai_tra: phaiTra, lam_tron: lamTron, khach_dua: B.khach_dua, tra_lai: B.khach_dua >= phaiTra ? B.khach_dua - phaiTra : null,
    ...(lamTron > 0 ? (B.phone ? { vao_tk: true } : { tien_thua: lamTron }) : {}) };
}

/** Quầy báo bước thu: thu = { cach: 'tien_mat' | 'tai_khoan', khach_dua } hoặc null (đổi giỏ / đổi cách / xong) → xoá. Cùng thân → không tính lại. */
async function baoThu(quayId, than, thu, nguoi) {
  if (!await queryOne('SELECT id FROM pos_man_khach_quay WHERE id = ?', [quayId])) return loi(404, 'KHONG_THAY_QUAY', 'Không tìm thấy máy quầy này — mở lại màn Bán hàng');
  if (!thu || !than || typeof than !== 'object' || (!(Array.isArray(than.items) && than.items.length) && !than.gift_card && !than.goi_nap_id && !than.membership_buy)) {
    boNhoThu.delete(quayId);
    return { ok: true };
  }
  if (!CACH_BUOC_THU.includes(thu.cach)) return loi(400, 'CACH_KHONG_HOP_LE', 'Cách trả không hợp lệ');
  const khachDua = thu.khach_dua ?? 0;
  if (!Number.isInteger(khachDua) || khachDua < 0 || khachDua > KHACH_DUA_TOI_DA) return loi(400, 'KHACH_DUA_SAI', 'Số tiền khách đưa không hợp lệ');
  const khoaThan = JSON.stringify(than);
  let B = boNhoThu.get(quayId);
  if (!B || B.khoaThan !== khoaThan) {
    if (!B && boNhoThu.size >= TOI_DA_QUAY_NHO) {
      for (const [id] of boNhoThu) if (!laySongThu(id)) boNhoThu.delete(id);
      if (boNhoThu.size >= TOI_DA_QUAY_NHO) boNhoThu.delete(boNhoThu.keys().next().value);
    }
    B = { than, khoaThan, phone: typeof than.customer_phone === 'string' ? normalizePhone(than.customer_phone) : null, hien: null, tinhLuc: -Infinity };
    boNhoThu.set(quayId, B);
  }
  // Đầu vào của LẦN BÁO NÀY ghi TRƯỚC khi chờ tính: lần báo đang tính dở (cùng thân) về sau không được ghi đè khách đưa mới hơn (soát lần 1 lỗi 2)
  Object.assign(B, { cach: thu.cach, khach_dua: khachDua, luc: bayMs() });
  // Tính lại khi thân mới, lần trước hỏng, hoặc số đã cũ quá SONG_GIAY (Giờ vàng hết giữa chừng) — nhịp nhắc lại trong hạn chỉ giữ sống
  if (!B.hien ? B.tinhLuc === -Infinity : (B.hien.tong == null || bayMs() - B.tinhLuc > SONG_GIAY * 1000)) {
    B.tinhLuc = bayMs();
    B.hien = (await dungTuThan(than, nguoi)).hien;   // sau khi chờ CHỈ ghi phần vừa tính — B gắn MỘT thân: kết quả nào về cũng đúng thân đó
  }
  return { ok: true };
}

// ── QUET-2: chọn voucher — MỘT nguồn sự thật theo máy quầy (quầy và màn khách cùng lật ở đây) ───────────────────────────────
// S = { phone, than, nguoi, ds: [{ id, code, mo_ta }], chon: [code IN HOA], loi: { code: lời }, lan, luc, khoa, hien }. Không mã / SĐT nào ra màn khách.
const boNhoChonVc = mapTheoKho();      // quay_id → S
let lanChung = Date.now();          // số lần đổi — CHUNG mọi quầy, chỉ tăng, khởi động lại vẫn lớn hơn số cũ (quầy bỏ bản về muộn theo số này)
const laySong = (quayId) => { const S = boNhoChonVc.get(quayId); return S && bayMs() - S.luc <= SONG_GIAY * 1000 ? S : null; };
const choKhachCham = async () => (await caiDat('man_khach_chon_voucher')) !== '0';   // thiếu dòng = BẬT
// VOUCHER-3: ly_do gồm lý do voucher MỜ (S.mo — không dùng được cho giỏ này, chưa chọn) + lý do voucher vừa bị bỏ ra (S.loi).
const trangThaiChon = (S) => ({ chon: S ? [...S.chon] : [], ly_do: S ? { ...Object.fromEntries(Object.entries(S.mo || {}).map(([c, m]) => [c, m.ly_do])), ...S.loi } : {},
  ...(S?.viCombo?.length ? { vi_combo: [...S.viCombo] } : {}),   // COMBO-1b: mã bị bỏ VÌ giỏ có combo — quầy báo "đã gỡ"
  lan: S ? S.lan : 0 });   // không đặt tên `loi` — bao() coi là lỗi
const maIn = (c) => String(c ?? '').trim().toUpperCase();

/** Dựng lại hiển thị theo `chon` hiện tại; voucher máy chủ báo không dùng được → bỏ khỏi `chon` + lý do. Kết quả về muộn (S đã đổi) thì bỏ. */
async function dungLai(quayId, S) {
  const lan = S.lan;
  const { hien, voucherLoi, xet } = await dungTuThan({ ...S.than, ...(S.chon.length ? { vouchers: S.chon } : {}) }, S.nguoi);
  if (boNhoChonVc.get(quayId) !== S || S.lan !== lan) return;
  S.hien = hien;
  // VOUCHER-3 (chủ quán 10.12): voucher chưa chọn mà máy chủ xét không dùng được cho giỏ này → MỜ, không lật được (lat), lý do ngay dưới thẻ.
  S.mo = Object.fromEntries(xet.filter((x) => !x.dung_duoc && !S.chon.includes(maIn(x.ma))).map((x) => [maIn(x.ma), { code: x.code, ly_do: x.ly_do }]));
  const hong = voucherLoi.filter((l) => S.chon.includes(maIn(l.ma)));
  if (!hong.length) return;
  for (const l of hong) S.loi[maIn(l.ma)] = String(l.error).replace(new RegExp(`Voucher\\s*${maIn(l.ma)}\\s*:?\\s*|${maIn(l.ma)}`, 'gi'), '').trim();   // lời ra màn khách: bỏ mã
  S.viCombo = hong.filter((l) => l.code === 'COMBO_CHI_VOUCHER_TIEN').map((l) => maIn(l.ma));
  S.chon = S.chon.filter((c) => !hong.some((l) => maIn(l.ma) === c));
  S.lan = ++lanChung;
}

/** Quầy báo giỏ (mỗi lần giỏ / khách / voucher đổi). Không món · giỏ nạp → xoá. Cùng khách → GIỮ chon của máy chủ.
 * MANKHACH-3: khách lẻ (không SĐT) cũng giữ giỏ — màn khách hiện giỏ từ món đầu, không có thẻ voucher. */
async function baoGio(quayId, than, nguoi) {
  if (!await queryOne('SELECT id FROM pos_man_khach_quay WHERE id = ?', [quayId])) return loi(404, 'KHONG_THAY_QUAY', 'Không tìm thấy máy quầy này — mở lại màn Bán hàng');
  const phone = than && typeof than.customer_phone === 'string' ? normalizePhone(than.customer_phone) || null : null;
  if (!than || !Array.isArray(than.items) || !than.items.length || than.goi_nap_id) { boNhoChonVc.delete(quayId); return trangThaiChon(null); }
  let S = boNhoChonVc.get(quayId);
  const thanGio = { ...than };
  delete thanGio.vouchers;
  // CT-1c: đang bật chương trình → danh sách voucher khách chạm được đổi theo (không cho voucher → rỗng; cho → chỉ voucher TIỀN cả đơn, cùng luật orders.js);
  // bật / bỏ / đổi chương trình = lập lại danh sách. Đọc chương trình từ DB, không tin thân quầy gửi.
  const ct = than.chuong_trinh_id == null ? null : await docChuongTrinhChay({ queryOne }, than.chuong_trinh_id, getNow().slice(0, 10));
  const luatVc = than.chuong_trinh_id == null ? 'thuong' : ct?.cho_voucher ? 'chi_tien' : 'khong';
  if (!S || S.phone !== phone || S.luatVc !== luatVc) {
    const vi = phone && luatVc !== 'khong' ? await layVoucherKhach(phone, false) : [];
    const ds = vi.filter((v) => luatVc === 'thuong' || (v.kieu === 'tien' && (!v.ap_dung || v.ap_dung === 'tat_ca'))).map((v) => ({ id: v.id, code: maIn(v.code), mo_ta: v.mo_ta }));
    if (boNhoChonVc.size >= TOI_DA_QUAY_NHO) {
      for (const [id] of boNhoChonVc) if (!laySong(id)) boNhoChonVc.delete(id);
      if (boNhoChonVc.size >= TOI_DA_QUAY_NHO) boNhoChonVc.delete(boNhoChonVc.keys().next().value);
    }
    const gieo = (Array.isArray(than.vouchers) ? than.vouchers : []).map(maIn).filter((c) => ds.some((v) => v.code === c));
    S = { phone, luatVc, ds, chon: [...new Set(gieo)], loi: {}, lan: ++lanChung, hien: { mon: null, tam_tinh: null, tong: null, giam: [] } };
    boNhoChonVc.set(quayId, S);
  }
  Object.assign(S, { than: thanGio, nguoi, luc: bayMs(), khoa: false });   // báo lại giỏ = mở khoá (thu hỏng / huỷ QR)
  S.lan = ++lanChung;
  await dungLai(quayId, S);
  return trangThaiChon(S);
}

/** Quầy hỏi nhịp (không truy vấn kho): giữ màn khách "sống" + biết khách vừa chạm. */
function hoiChon(quayId) {
  const S = boNhoChonVc.get(quayId);
  if (!S) return { ...trangThaiChon(null), chua_co_gio: true };   // máy chủ khởi động lại / chưa báo → quầy báo lại giỏ
  S.luc = bayMs();
  return trangThaiChon(S);
}

/** Lật một voucher (đã kiểm là của khách đang chọn). Kiểm + đổi chạy ĐỒNG BỘ (không await giữa) — hai lần chạm sát nhau không lệch. */
async function lat(quayId, timVoucher, tuQuay = false) {
  const toiDa = await layToiDaVoucher();
  const { dangThu } = await phienDangThu(quayId);
  const S = tuQuay ? boNhoChonVc.get(quayId) : laySong(quayId);   // nhân viên chạm = quầy còn sống → giỏ quá hạn mà còn vẫn lật được
  if (S && tuQuay) S.luc = bayMs();
  if (!S) return loi(409, 'KHONG_CON_GIO', 'Quầy chưa có giỏ cho khách — đợi nhân viên chọn món');
  if (S.khoa || dangThu) return loi(409, 'DANG_THU', 'Đang thanh toán — không đổi voucher được nữa');
  const v = S.ds.find(timVoucher);
  if (!v) return loi(403, 'VOUCHER_KHONG_CUA_KHACH', 'Voucher này không thuộc khách đang chọn');
  const mo = S.mo?.[v.code];
  if (S.chon.includes(v.code)) S.chon = S.chon.filter((c) => c !== v.code);
  else if (mo) return loi(409, mo.code, mo.ly_do);   // VOUCHER-3: voucher mờ — máy chủ vẫn là chốt chặn, không chỉ màn vẽ mờ
  else if (S.chon.length >= toiDa) return loi(409, 'QUA_SO_VOUCHER', `Mỗi đơn dùng tối đa ${toiDa} voucher`);
  else S.chon = [...S.chon, v.code];
  delete S.loi[v.code];
  S.lan = ++lanChung;
  await dungLai(quayId, S);
  return trangThaiChon(S);
}

const latTuQuay = (quayId, ma) => lat(quayId, (v) => v.code === maIn(ma), true);

/** Màn khách chạm thẻ (id = grant). Quầy lấy từ khoá màn, không từ thân yêu cầu. */
async function latTuMan(may, id) {
  if (chamQuaNhanh(may.id)) return loi(429, 'CHAM_QUA_NHANH', 'Chạm chậm lại một chút');
  if (!await choKhachCham()) return loi(403, 'TAT_CHON_VOUCHER', 'Quán chưa bật cho khách tự chọn voucher — nhờ nhân viên chọn hộ');
  return lat(may.quay_id, (v) => v.id === Number(id));
}

/** Quầy bấm thu: danh sách quầy định gửi phải khớp nguồn chung; khớp → khoá màn khách tới khi quầy báo lại giỏ. */
async function chotVoucher(quayId, chon) {
  const S = boNhoChonVc.get(quayId);   // khoá theo bản ĐANG CÓ, không theo bản "còn sống" — hoiChon hồi sinh S quá hạn thì vẫn khoá
  if (!S) return { ok: true };
  const gui = new Set((Array.isArray(chon) ? chon : []).map(maIn));
  if (gui.size !== S.chon.length || S.chon.some((c) => !gui.has(c))) {
    return loi(409, 'VOUCHER_VUA_DOI', 'Khách vừa đổi voucher — kiểm lại rồi thu', trangThaiChon(S));
  }
  S.khoa = true;
  return { ok: true };
}

// ── Nội dung lúc rảnh + cài đặt ──────────────────────────────────────────────
const docJson = (s) => { try { return JSON.parse(s); } catch { return undefined; } };
const laDiaChiWeb = (s) => /^https?:\/\/\S+$/i.test(s) && s.length <= DIA_CHI_TOI_DA;

/** Kiểm các khoá man_khach_* của PUT /settings: trả lời báo lỗi (tiếng Việt) hoặc null. Sai một khoá → settings.js không ghi khoá nào. */
function kiemCaiDat(settings) {
  if ('man_khach_hien_ten' in settings && !['0', '1'].includes(String(settings.man_khach_hien_ten))) return 'Cài đặt hiện tên khách trên màn khách chỉ nhận 0 hoặc 1';
  if ('man_khach_chon_voucher' in settings && !['0', '1'].includes(String(settings.man_khach_chon_voucher))) return 'Cài đặt cho khách tự chọn voucher chỉ nhận 0 hoặc 1';
  // MANKHACH-3: công tắc hiện điểm / QR cảm ơn · gợi ý ăn kèm (tối đa GOI_Y_TOI_DA mã món, không trùng) · tiêu đề · thông điệp
  for (const [key, ten] of [['man_khach_hien_diem', 'hiện điểm'], ['man_khach_qr_cam_on', 'QR nhận điểm lúc cảm ơn']]) {
    if (key in settings && !['0', '1'].includes(String(settings[key]))) return `Cài đặt ${ten} trên màn khách chỉ nhận 0 hoặc 1`;
  }
  if ('man_khach_goi_y' in settings) {
    const ds = docJson(String(settings.man_khach_goi_y ?? ''));
    if (!Array.isArray(ds)) return 'Gợi ý ăn kèm phải là danh sách món';
    if (ds.length > GOI_Y_TOI_DA) return `Gợi ý ăn kèm tối đa ${GOI_Y_TOI_DA} món`;
    if (ds.some((x) => typeof x !== 'string' || !x || x.length > MA_MON_TOI_DA)) return 'Gợi ý ăn kèm có món không hợp lệ';
    if (new Set(ds).size !== ds.length) return 'Gợi ý ăn kèm có món bị trùng';
  }
  if ('man_khach_goi_y_tieu_de' in settings && String(settings.man_khach_goi_y_tieu_de ?? '').length > TIEU_DE_TOI_DA) return `Tiêu đề gợi ý tối đa ${TIEU_DE_TOI_DA} ký tự`;
  if ('man_khach_thong_diep' in settings && String(settings.man_khach_thong_diep ?? '').length > THONG_DIEP_TOI_DA) return `Thông điệp tối đa ${THONG_DIEP_TOI_DA} ký tự`;
  if ('man_khach_dia_chi_app' in settings) {
    const d = String(settings.man_khach_dia_chi_app ?? '').trim();
    if (d && !laDiaChiWeb(d)) return 'Địa chỉ App phải bắt đầu bằng http:// hoặc https://';
  }
  if ('man_khach_trang' in settings) {
    const ds = docJson(String(settings.man_khach_trang ?? ''));
    const soPhat = Array.isArray(ds) ? ds.filter((t) => t && LOAI_PHAT.includes(t.loai)).length : 0;
    if (!Array.isArray(ds) || ds.length - soPhat > TOI_DA_TRANG) return `Danh sách trang màn khách phải là danh sách tối đa ${TOI_DA_TRANG} trang`;
    if (soPhat > TOI_DA_MUC_PHAT) return `Tối đa ${TOI_DA_MUC_PHAT} ảnh / video trong danh sách màn khách`;
    const anhDaDung = new Set();
    for (const t of ds) {
      if (!t || typeof t !== 'object' || !LOAI_TRANG.includes(t.loai)) return 'Có trang màn khách thuộc loại không biết';
      if (typeof t.bat !== 'boolean') return 'Mỗi trang màn khách phải có bật / tắt';
      if (!Number.isInteger(t.giay) || t.giay < GIAY_TOI_THIEU || t.giay > GIAY_TOI_DA) return `Số giây mỗi trang từ ${GIAY_TOI_THIEU} đến ${GIAY_TOI_DA}`;
      const loiPhat = LOAI_PHAT.includes(t.loai) ? kiemMuc(t) : null;
      if (loiPhat) return loiPhat;
      if (t.loai === 'anh' && t.ma !== undefined) {   // hai dòng chung một ảnh: xoá một dòng sẽ xoá nhầm ảnh của dòng kia
        if (anhDaDung.has(t.ma)) return 'Hai mục ảnh không được dùng chung một ảnh';
        anhDaDung.add(t.ma);
      }
      if (t.tieu_de != null && (typeof t.tieu_de !== 'string' || t.tieu_de.length > TIEU_DE_TOI_DA)) return `Tiêu đề tối đa ${TIEU_DE_TOI_DA} ký tự`;
      if (t.noi_dung != null && (typeof t.noi_dung !== 'string' || t.noi_dung.length > NOI_DUNG_TOI_DA)) return `Nội dung tối đa ${NOI_DUNG_TOI_DA} ký tự`;
    }
  }
  return null;
}

/** MANKHACH-3: gợi ý ăn kèm — danh sách MÃ món (Cài đặt) → món của menu lúc vẽ; tối đa GOI_Y_TOI_DA; món tắt bán (không có trong menu) / hết hàng / mã lạ
 * tự ẩn. Phép thuần (bài thử dựng menu giả). */
function chonGoiY(dsMa, menu) {
  const theoMa = new Map(menu.map((m) => [m.key, m]));
  return (Array.isArray(dsMa) ? dsMa : []).slice(0, GOI_Y_TOI_DA).map((k) => theoMa.get(k)).filter((m) => m && !m.het)
    .map(({ ten, gia, anh }) => ({ ten, gia, anh: anh ?? null }));
}

async function noiDung() {
  const cai = Object.fromEntries((await query(`SELECT key, value FROM pos_settings WHERE key IN ('man_khach_trang', 'man_khach_dia_chi_app',
    'man_khach_goi_y', 'man_khach_goi_y_tieu_de', 'man_khach_thong_diep', 'store_name')`)).map((r) => [r.key, r.value]));
  const ds = Array.isArray(docJson(cai.man_khach_trang)) ? docJson(cai.man_khach_trang) : TRANG_MAC_DINH.map((t) => ({ ...t, bat: true }));
  // MANKHACH-2a: mục ảnh → đường dẫn HIỆN CÓ trong kho (một truy vấn cột nhỏ); mục video → mã YouTube; mục thiếu ảnh / mã hỏng thì BỎ QUA (như Giờ vàng chưa chạy)
  const anhCua = new Map((await kemAnh({ query }, 'mk', ds.filter((t) => t.bat && t.loai === 'anh').map((t) => ({ id: t.ma })))).map((x) => [x.id, x.anh]));
  const trang = ds.filter((t) => t.bat).flatMap((t) => {
    if (t.loai === 'anh') return anhCua.get(t.ma) ? [{ loai: 'anh', giay: t.giay, anh: anhCua.get(t.ma) }] : [];
    if (t.loai === 'video') return maYoutube(t.link) ? [{ loai: 'video', giay: t.giay, video: maYoutube(t.link) }] : [];
    return [{ loai: t.loai, giay: t.giay, tieu_de: t.tieu_de || '', noi_dung: t.noi_dung || '' }];
  });
  const menu = await layMenu();
  const f = await readFlashState(query, getNow);
  const dangChay = !!(f.is_flash_now && f.co_giam);   // GIOVANG-1: CÙNG vị từ co_giam với đơn (orders.js F2)
  const tt = tomTatPt(f);
  const ten = new Map(menu.map((m) => [m.key, m.ten]));
  // Trang Thực đơn: BỎ topping (kể cả bán riêng) và món hết hàng (ẩn hẳn, chủ quán 03.12); `menu` rộng ở trên vẫn dùng cho tên món Giờ vàng.
  const thucDon = menu.filter((m) => !m.la_topping && !m.het).map(({ ten: t, gia, nhom, anh }) => ({ ten: t, gia, nhom, anh }));
  // MANKHACH-3: gợi ý ăn kèm — mã món → menu lúc vẽ; món tắt bán (không còn trong menu) / hết hàng tự ẩn; mã lạ bỏ qua
  const goiY = chonGoiY(docJson(cai.man_khach_goi_y), menu);
  return { success: true, ao: await aoHomNay(), trang, menu: thucDon, dia_chi_app: (cai.man_khach_dia_chi_app || '').trim(),
    ten_quan: (cai.store_name || '').trim(),   // MANKHACH-3: đầu màn giỏ — "Tên quán" ở Thông tin quán (thongTinQuan.js KHOA_QUAN.ten); tờ bill ưu tiên chữ riêng invoice_chu_ten_quan nếu có
    goi_y: goiY, tieu_de_goi_y: (cai.man_khach_goi_y_tieu_de || '').trim() || TIEU_DE_GOI_Y_MAC_DINH, thong_diep: (cai.man_khach_thong_diep || '').trim(),
    // GIOVANG-1 Q1: phan_tram = % cao nhất, cung_muc = mọi món cùng một % (TrangRanh.jsx: khác → "giảm đến X%"); chỉ món giảm được
    flash: dangChay ? { dang_chay: true, phan_tram: tt.cao_nhat, cung_muc: tt.cung, den: f.end,
      mon: Object.keys(f.mon_gia).filter((k) => dungDuoc(f.mon_gia[k])).map((k) => ten.get(k)).filter(Boolean) } : { dang_chay: false } };
}

module.exports = { dungHien, moQuay, doiMa, ghep, xacThucKhoa, danhSachMay, thuHoiMay, baoPhien, trangThai, noiDung, kiemCaiDat,
  baoGio, hoiChon, latTuQuay, latTuMan, chotVoucher, boNhoChonVc, baoThu, boNhoThu, chonGoiY,
  dungCamOn };   // TIEN-THUA-2: bài thử soi thẳng phần "Cảm ơn" (chỉ đọc)
