/**
 * BAN-THAT-2 — nút "Bán thật (xoá số liệu thử)": CHỈ chủ quán bấm, MỘT lần trong đời quán. Xem trước (không ghi gì) → chọn Giữ / Xoá từng đơn vị (donVi.js) →
 * tải bản sao → gõ chữ + PIN → xoá trong MỘT giao dịch. Hỏng ở bất kỳ câu nào → không xoá gì.
 * Câu đầu của giao dịch ghi dấu pos_ban_that (id = 1): bấm đôi, hai máy cùng bấm → máy sau đụng khoá. Danh sách đọc lại TRONG giao dịch và so `ma`: có đơn / nạp mới từ
 * lúc xem → 409, xem lại. Số tự tăng của mọi bảng giữ nguyên: mã đơn, mã phiên cũ không bao giờ trỏ sang đơn mới.
 * Kho ở xa (Turso): giao dịch chỉ gửi vài lượt (tx.nhieu) — mỗi câu một lượt thì gần tám mươi vòng mạng, kho cắt giữa chừng và quầy khác phải chờ.
 */
const { query, queryOne, beginTransaction } = require('../database');
const { getNow } = require('../utils/helpers');
const { LOAI_BAO } = require('../utils/tienVeDaXuLy');
const hoDuLieu = require('../ho/duLieu');
const ket = require('../ho/ket');
const { laTrungKhoa } = require('../kho/tinh');
const { dangBanKhongKiem } = require('../kho/banHang');
const B = require('./bang');
const { docDonVi, docNhieu, keoTheo } = require('./donVi');
const P = require('./phien');

const CHU_XAC_NHAN = 'BÁN THẬT';
const GIO_DANG_DO = 12;   // đơn App, chuyến giao mới hơn chừng này mà chưa xong = khách đang chờ; cũ hơn là việc bỏ dở lúc chạy thử
const so = (v) => Number(v || 0);
const loi = (status, code, error) => ({ loi: { status, code, error } });
const dsSo = (a) => `(${a.map(Number).join(',')})`;
const dau = (a) => `(${a.map(() => '?').join(', ')})`;
const gonChu = (s) => String(s ?? '').normalize('NFC').trim().replace(/\s+/g, ' ').toUpperCase();

const daBanThat = async (q = { query }) => (await q.query('SELECT luc, nguoi, tom_tat FROM pos_ban_that WHERE id = 1')).map((r) => ({ luc: r.luc, nguoi: r.nguoi, ...JSON.parse(r.tom_tat) }))[0] || null;

/** Giờ VN lùi `gio` giờ. */
function luiGio(now, gio) { return new Date(Date.parse(`${now}Z`) - gio * 3600000).toISOString().slice(0, 19); }

/** Việc của khách đang chạy: [câu đọc] và cách đọc kết quả → mảng câu nói. Còn thì chưa cho bấm. */
const cauDangDo = (now) => [`SELECT (SELECT COUNT(*) FROM pos_phien_thanh_toan WHERE trang_thai = 'cho' AND het_han > ?) AS qr,
    (SELECT COUNT(*) FROM pos_don_app a JOIN pos_phien_thanh_toan p ON p.id = a.phien_id JOIN pos_orders o ON o.id = p.order_id
      WHERE p.trang_thai = 'da_thu' AND a.tien_trinh_quay <> 'xong' AND o.status NOT IN ('cancelled', 'refunded') AND a.tao_luc >= ?) AS app,
    (SELECT COUNT(*) FROM pos_giao_chuyen c JOIN pos_orders o ON o.id = c.order_id
      WHERE c.trang_thai NOT IN ('xong', 'huy', 'da_dong') AND o.status NOT IN ('cancelled', 'refunded') AND o.created_at >= ?) AS giao`, [now, luiGio(now, GIO_DANG_DO), luiGio(now, GIO_DANG_DO)]];
const noiDangDo = ([r]) => [so(r.qr) && `${so(r.qr)} mã QR đang chờ khách trả`, so(r.app) && `${so(r.app)} đơn App chưa làm xong`, so(r.giao) && `${so(r.giao)} chuyến giao chưa xong`].filter(Boolean);

/** Xem trước. → { da_ban_that } hoặc { don_vi, dem, dang_do, ma, chu } */
async function xem() {
  const da = await daBanThat();
  if (da) return { da_ban_that: da };
  const now = getNow(), q = { query };
  const { donVi, ma, don_an: donAn } = await docDonVi(q, { now, theoKhach: B.THEO_KHACH });
  const [dem] = await query(`SELECT (SELECT COUNT(*) FROM pos_orders) AS don, (SELECT COUNT(*) FROM kho_phieu) AS phieu_kho, (SELECT COUNT(*) FROM kho_lo) AS lo, (SELECT COUNT(*) FROM pos_thue_so) AS so_thue,
    (SELECT COUNT(*) FROM pos_doi_soat_ghi) AS dem_ket, (SELECT COUNT(*) FROM pos_yeu_cau) AS yeu_cau, (SELECT COUNT(*) FROM kho_viec WHERE ngay < ?) AS viec_cu,
    (SELECT COUNT(*) FROM pos_customers) AS khach`, [now.slice(0, 10)]);
  return { da_ban_that: null, don_vi: donVi, dem: { ...Object.fromEntries(Object.entries(dem).map(([k, v]) => [k, so(v)])), don_an: donAn }, dang_do: noiDangDo((await docNhieu(q, [cauDangDo(now)]))[0]),
    can_hang: !(await dangBanKhongKiem({ queryOne })), dang_test: !!P.phienNay(), ma, chu: CHU_XAC_NHAN };
}

/** Lựa chọn của chủ quán → { giu: Set id } | { loi }. Mọi đơn vị hiện trên màn phải được chọn; giữ A mà A cần B thì B cũng phải là Giữ. */
function docChon(donVi, than) {
  const giu = new Set(Array.isArray(than?.giu) ? than.giu : []), xoa = new Set(Array.isArray(than?.xoa) ? than.xoa : []);
  const hien = donVi.filter((d) => !d.an);
  const thieu = hien.filter((d) => giu.has(d.id) === xoa.has(d.id)).length, hienId = new Set(hien.map((d) => d.id));
  if (thieu || [...giu, ...xoa].some((id) => !hienId.has(id))) return loi(400, 'CHUA_CHON_HET', thieu ? `Còn ${thieu} dòng chưa chọn Giữ hay Xoá` : 'Danh sách đã đổi, mở lại trang rồi chọn');
  const du = keoTheo(donVi, giu);
  if ([...du].some((id) => xoa.has(id))) return loi(400, 'CHON_LECH', 'Có đơn được giữ mà khách của đơn lại bị xoá. Mở lại trang rồi chọn');
  return { giu: du };
}

/** Chốt của từng câu ghi: chỉ chạy khi dấu "đã bán thật" của CHÍNH giao dịch này còn đó. Cả loạt gửi cùng lúc nên nếu kho tự huỷ giao dịch giữa loạt (hết giờ, đầy đĩa) thì các câu
 *  sau sẽ chạy NGOÀI giao dịch; dấu đã mất theo giao dịch → chúng không đụng dòng nào. */
const CON_DAU = 'EXISTS (SELECT 1 FROM pos_ban_that WHERE id = 1)';

/** Xoá theo bang.js, ba lượt gửi: đọc trước · mọi câu xoá · xong. → { bảng: số dòng đã xoá } */
async function xoa(tx, { don, sdt, tienVe }, now) {
  const ngoai = (cot, tap) => `(${cot} IS NULL OR ${cot} NOT IN ${tap})`;
  const D = dsSo(don), homNay = now.slice(0, 10), cau = [], xoaO = new Map();   // xoaO: số thứ tự câu xoá → tên bảng
  const ghi = (dau2, dk, ts = []) => cau.push([`${dau2} WHERE ${dk ? `(${dk}) AND ` : ''}${CON_DAU}`, ts]);   // MỌI câu ghi của loạt đi qua đây
  const bo = (bang, dk, ts) => { xoaO.set(cau.length, bang); ghi(`DELETE FROM ${bang}`, dk, ts); };

  const [quaTra, maBo, phien] = await docNhieu(tx, [
    // quà hiện vật đã phát ở lượt thử trả lại kho quà
    [`SELECT reward_id, COUNT(*) AS n FROM pos_doi_qua WHERE loai = 'hien_vat' AND trang_thai IN ('chua_nhan', 'da_nhan') AND hoan_luc IS NULL AND ${ngoai('customer_phone', dau(sdt))} GROUP BY reward_id`, sdt],
    // mã riêng của voucher, mã bill bị bỏ
    [`SELECT UPPER(code) AS m FROM pos_voucher_grants WHERE ${ngoai('customer_phone', dau(sdt))} UNION SELECT UPPER(code) FROM pos_signup_codes WHERE ${ngoai('order_id', D)}`, sdt],
    // phiên phải giữ: của đơn được giữ · của khoản tiền chưa rõ đơn được giữ · khoản đã tự cộng vào ví của khách được giữ
    [`SELECT p.id FROM pos_phien_thanh_toan p WHERE p.order_id IN ${D}
      OR p.ma_payos IN (SELECT s.ma_payos FROM pos_payos_su_kien s WHERE s.id IN ${dsSo(tienVe)} AND s.ma_payos IS NOT NULL)
      OR (p.phone IN ${dau(sdt)} AND p.ma_payos IN (SELECT s.ma_payos FROM pos_payos_su_kien s WHERE s.ket_qua = 'vao_vi'))`, sdt],
  ]);
  const PH = dsSo(phien.map((r) => r.id)), ma = maBo.map((r) => r.m);

  bo('pos_payos_su_kien', `NOT (id IN ${dsSo(tienVe)} OR COALESCE(ma_payos, '') IN (SELECT COALESCE(ma_payos, '-') FROM pos_phien_thanh_toan WHERE id IN ${PH}))`);
  bo('pos_tien_ve_xu_ly', `su_kien_id NOT IN (SELECT id FROM pos_payos_su_kien WHERE ket_qua IN ${LOAI_BAO})`);
  bo('pos_don_app', `phien_id IS NULL OR phien_id NOT IN ${PH}`);
  ghi('UPDATE pos_man_khach_quay SET phien_id = NULL, hien = NULL', ngoai('phien_id', PH));
  bo('pos_phien_thanh_toan', `id NOT IN ${PH}`);
  // số hoá đơn của HÔM NAY giữ hết: cấp lại cùng số trong ngày thì nội dung chuyển khoản trùng nhau trên sao kê
  bo('pos_so_hoa_don', `ngay <> ? AND ${ngoai('order_id', D)} AND ${ngoai('phien_id', PH)}`, [homNay]);
  // mã Ahamove đã gọi xe thật thì Ahamove tính là đã dùng (giaoHang.js nhaMa) — trước khi xoá chuyến
  bo('pos_ma_ahamove_dung', `${ngoai('order_id', D)} AND ${ngoai('order_id', '(SELECT order_id FROM pos_giao_chuyen WHERE ma_ahamove IS NOT NULL)')}`);
  // "sàn đã chuyển" của tuần còn đơn sàn được giữ
  bo('pos_kenh_chuyen', `NOT EXISTS (SELECT 1 FROM pos_don_kenh k JOIN pos_orders o ON o.id = k.order_id WHERE o.id IN ${D} AND k.kenh_id = pos_kenh_chuyen.kenh_id
    AND DATE(o.created_at) BETWEEN pos_kenh_chuyen.tuan_tu AND DATE(pos_kenh_chuyen.tuan_tu, '+6 days'))`);

  for (const [bang, cot] of Object.entries(B.THEO_DON)) bo(bang, ngoai(cot, D));
  for (const [bang, cot] of Object.entries(B.THEO_KHACH)) bo(bang, ngoai(cot, dau(sdt)), sdt);
  for (const bang of B.XOA) bo(bang);
  bo('pos_giao_tin', 'ma_ahamove NOT IN (SELECT ma_ahamove FROM pos_giao_chuyen WHERE ma_ahamove IS NOT NULL)');
  bo('pos_gioi_thieu', `don_id IS NOT NULL AND don_id NOT IN ${D}`);   // lời mời chưa chốt thưởng giữ nguyên
  bo('pos_yeu_cau', 'id NOT IN (SELECT yeu_cau_id FROM pos_hoan_tien WHERE yeu_cau_id IS NOT NULL)');
  bo('kho_viec', 'ngay < ?', [homNay]);
  bo('kho_anh_viec', 'viec_id NOT IN (SELECT id FROM kho_viec)');
  bo('pos_orders', `id NOT IN ${D}`);

  // ── lượt dùng đếm lại theo các đơn còn. Mã của voucher / mã bill đã bỏ thì xoá hẳn; mã voucher khách được giữ không đụng
  const conGiu = '(SELECT UPPER(code) FROM pos_voucher_grants UNION SELECT UPPER(code) FROM pos_signup_codes)';
  for (let i = 0; i < ma.length; i += 500) { const lo = ma.slice(i, i + 500); bo('pos_discount_codes', `UPPER(code) IN ${dau(lo)} AND UPPER(code) NOT IN ${conGiu}`, lo); }
  ghi(`UPDATE pos_discount_codes SET used_count = (SELECT COUNT(*) FROM pos_orders o WHERE o.status = 'completed' AND (o.discount_code_id = pos_discount_codes.id OR UPPER(o.discount_code) = UPPER(pos_discount_codes.code)))`,
    `UPPER(code) NOT IN ${conGiu}`);
  for (const r of quaTra) ghi('UPDATE pos_reward_catalog SET con = con + ?', 'id = ? AND con IS NOT NULL', [so(r.n), r.reward_id]);

  const dem = {};
  for (const [i, k] of (await tx.nhieu(cau)).entries()) if (xoaO.has(i) && k.changes) dem[xoaO.get(i)] = (dem[xoaO.get(i)] || 0) + k.changes;
  return { dem, tong: Object.values(dem).reduce((t, n) => t + n, 0) };
}

/** Hộ thứ hai đang bán lúc xoá sổ két → mở lại khay của hộ đó (két hai hộ tính từ lần mở này — ho/ket.js mocHaiKhay); không thì hai hộ chung một khay mãi. */
async function moLaiKet(tx, now) {
  const c = await hoDuLieu.docCauHinh(tx);
  if (c.dangBan && c.dangBan.ho !== 1) await ket.moKet(tx, c.dangBan.ho, c.dauKet, now);
}

/** than = { ma, giu: [id], xoa: [id], go } (PIN kiểm ở cửa). */
async function lam(than, nguoi) {
  if (gonChu(than?.go) !== CHU_XAC_NHAN) return loi(400, 'CHU_XAC_NHAN_SAI', `Gõ đúng chữ ${CHU_XAC_NHAN}`);
  if (P.phienNay()) return loi(409, 'DANG_TEST', 'Quầy đang test. Kết thúc test rồi bấm lại');
  const tx = await beginTransaction(), now = getNow();
  const thoi = async (kq) => { await tx.rollback(); return kq; };
  try {
    try { await tx.run("INSERT INTO pos_ban_that (id, luc, nguoi, tom_tat) VALUES (1, ?, ?, '{}')", [now, nguoi]); } catch (e) {
      if (laTrungKhoa(e)) return await thoi(loi(409, 'DA_BAN_THAT', 'Quán đã bấm Bán thật rồi'));
      throw e;
    }
    const [bang, dangDo] = await docNhieu(tx, [["SELECT name FROM sqlite_master WHERE type = 'table'"], cauDangDo(now)]), la = B.bangLa(bang.map((r) => r.name));
    if (la.length) return await thoi(loi(500, 'BANG_CHUA_KE', `Chưa xoá gì: có phần số liệu mới máy chưa biết nên giữ hay xoá (${la.join(', ')}). Nhắn người làm máy`));
    const ban = noiDangDo(dangDo);
    if (ban.length) return await thoi(loi(409, 'DANG_DO', `Còn ${ban.join(', ')}. Làm xong rồi bấm lại`));
    const { donVi, trong, ma } = await docDonVi(tx, { now, theoKhach: B.THEO_KHACH });
    if (ma !== than.ma) return await thoi(loi(409, 'DANH_SACH_DA_DOI', 'Vừa có đơn hoặc số liệu mới. Chưa xoá gì, xem lại danh sách rồi bấm'));
    const c = docChon(donVi, than);
    if (c.loi) return await thoi(c);
    const gom = (o) => [...c.giu].flatMap((id) => trong.get(id)[o]);
    const giu = { don: gom('don'), sdt: gom('sdt'), tienVe: gom('tienVe') };
    const kq = await xoa(tx, giu, now);
    await moLaiKet(tx, now);
    const tomTat = { da_xoa: kq.dem, tong_dong: kq.tong, giu_don: giu.don.length, giu_khach: donVi.filter((d) => d.nhom === 'khach' && !d.an && c.giu.has(d.id)).length, giu_tien_ve: giu.tienVe.length };
    await tx.run('UPDATE pos_ban_that SET tom_tat = ? WHERE id = 1', [JSON.stringify(tomTat)]);
    await tx.commit();
    return { luc: now, nguoi, ...tomTat };
  } catch (e) { await tx.rollback(); throw e; }
}

module.exports = { CHU_XAC_NHAN, xem, lam, daBanThat, docChon };
