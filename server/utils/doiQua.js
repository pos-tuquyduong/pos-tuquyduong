/**
 * DOI-DIEM-1 — đổi điểm lấy quà: MỘT hàm cho quầy (/loyalty/doi-qua, /loyalty/redeem cũ) và App (/api/kh/qua/:id/doi).
 * - Quà: voucher (phát qua phatVoucher như trước) | hiện vật (phiếu có mã, chua_nhan → da_nhan, trừ "còn"). Mỗi lần đổi một dòng pos_doi_qua.
 * - Trừ điểm + phát voucher / ghi phiếu + trừ còn trong MỘT giao dịch; điều kiện chặn đua (còn quà, đủ điểm) nằm NGAY trong câu ghi, kiểm changes.
 *   ma_bam (mỗi lần mở hộp đổi một mã) UNIQUE → bấm đôi chỉ ghi một lần.
 * - PIN khách kiểm NGOÀI giao dịch (bcrypt chậm — khuôn giuCho.js). Quầy (nhân viên) luôn cần PIN; App (token khách — chủ quán 15:57) và khoá dịch
 *   vụ của App cũ thì không. Hiện vật chỉ đổi ở quầy (chiVoucher → 403).
 * - Quá hạn chưa dùng → hoàn điểm KHI ĐỌC (không hẹn giờ — Render ngủ): dòng 'hoan_qua' MỚI, không hạn (triệt dòng 'redeem' vĩnh viễn); voucher chuyển
 *   'hoan_diem' bằng CÙNG điều kiện status = 'available' mà đơn dùng để tiêu (orders.js) → đơn và hoàn loại trừ nhau. Voucher đang giữ cho phiên chuyển
 *   khoản (Q16) không hoàn. Hiện vật hoàn thì "còn" + 1 (Q3). Chỉ lượt đổi có dòng pos_doi_qua (từ bước 050) mới hoàn — dữ liệu cũ giữ nguyên.
 */
const { query, queryOne, run, beginTransaction } = require('../database');
const { getNow, addDaysToDateString } = require('./helpers');
const { phatVoucher, mauTuQua, moTaVoucher, generateVoucherCode, voucherDangGiu } = require('./voucherCode');
const { kiemPin } = require('./pinKhach');
const { BALANCE_SQL } = require('./diemKhach');
const { kemAnh } = require('./anhThe');   // ANH-APP-1: `anh` của quà (quầy + App cùng hàm)

const LOAI_QUA = ['voucher', 'hien_vat'];
const TIEN_TO_PHIEU = 'QA-';
const SO_PHIEU_DA_DOI = 100;   // "quà đã đổi" trả tối đa 100 phiếu mới nhất
const KHOA_DOI_QUA = 'doi_qua_bat';   // pos_settings — Cài đặt › App khách hàng, chỉ chủ quán ('0' | '1'); DOI-QUA-TAT-1
const LOI = {
  QUA_KHONG_CO: [404, 'Quà không có hoặc đã tắt'],
  QUA_DOI_O_QUAY: [403, 'Quà này đổi tại quầy'],
  KHONG_DU_DIEM: [400, 'Chưa đủ điểm để đổi quà này'],
  HET_QUA: [409, 'Quà này vừa hết'],
  DA_DOI_ROI: [409, 'Lượt đổi này đã ghi — xem Quà đã đổi'],
  DOI_QUA_TAT: [403, 'Quán đang tạm dừng đổi quà.'],   // đứng TRƯỚC QUA_KHONG_GIAO_DUOC: thu_HOPDONG_KH.js quét bảng này tới dòng đó
  QUA_KHONG_GIAO_DUOC: [409, 'Phiếu này không giao được (đã giao, đã hoàn điểm vì quá hạn, hoặc không phải quà hiện vật)'],
  PIN_KHONG_HOP_LE: [400, 'Mời khách nhập PIN 4 số'],
};
const loi = (code, error = LOI[code][1]) => ({ status: LOI[code] ? LOI[code][0] : 400, body: { error, code } });
const homNay = () => getNow().slice(0, 10);
const laHienVat = (q) => q.loai === 'hien_vat';

/** Công tắc "Cho khách đổi điểm lấy quà": TẮT khi và chỉ khi giá trị đúng '0'; chưa có dòng = BẬT (dữ liệu cũ như hôm nay). MỘT vị từ cho App + quầy. */
const doiQuaBat = async () => (await queryOne('SELECT value FROM pos_settings WHERE key = ?', [KHOA_DOI_QUA]))?.value !== '0';

/** Hoàn điểm các lượt đổi của SĐT đã QUÁ hạn (het_han < hôm nay) mà chưa dùng / chưa nhận. Mỗi lượt một giao dịch, đúng một lần. Trả số lượt hoàn.
 * Dòng hoàn ghi SĐT của CHÍNH phiếu (d.customer_phone), không SĐT người đang đọc (soát vòng 3). */
async function hoanQuaHetHan(phone) {
  const ds = await query(`SELECT d.* FROM pos_doi_qua d LEFT JOIN pos_voucher_grants g ON d.loai = 'voucher' AND UPPER(g.code) = UPPER(d.ma)
    WHERE d.customer_phone = ? AND d.hoan_luc IS NULL AND d.het_han < ?
      AND ((d.loai = 'hien_vat' AND d.trang_thai = 'chua_nhan') OR (d.loai = 'voucher' AND g.status = 'available'))`, [phone, homNay()]);
  let n = 0;
  for (const d of ds) {
    const tx = await beginTransaction();
    try {
      const now = getNow();
      const giu = d.loai === 'voucher' && (await voucherDangGiu(tx, [d.ma])).length;
      const doiVe = giu ? { changes: 0 } : d.loai === 'voucher'
        ? await tx.run("UPDATE pos_voucher_grants SET status = 'hoan_diem' WHERE UPPER(code) = UPPER(?) AND status = 'available'", [d.ma])
        : { changes: 1 };
      if (doiVe.changes !== 1) { await tx.rollback(); continue; }
      const pt = await tx.run(`INSERT INTO pos_point_transactions (customer_phone, type, points, order_id, expires_at, reason, created_by, created_at)
        VALUES (?, 'hoan_qua', ?, NULL, NULL, ?, 'tu_dong', ?)`, [d.customer_phone, Number(d.diem), `Hoàn điểm quà quá hạn: ${d.ten_qua}`, now]);
      const ghi = await tx.run(`UPDATE pos_doi_qua SET hoan_luc = ?, hoan_point_tx_id = ? WHERE id = ? AND hoan_luc IS NULL
        AND (loai <> 'hien_vat' OR trang_thai = 'chua_nhan')`, [now, Number(pt.lastInsertRowid), d.id]);
      if (ghi.changes !== 1) { await tx.rollback(); continue; }
      if (d.loai === 'hien_vat') await tx.run('UPDATE pos_reward_catalog SET con = con + 1 WHERE id = ? AND con IS NOT NULL', [d.reward_id]);
      await tx.commit();
      n++;
    } catch (err) {
      await tx.rollback();
      throw err;
    }
  }
  return n;
}

/** Hoàn trước khi đọc — lỗi hoàn chỉ ghi log, không làm hỏng màn đọc (lần đọc sau hoàn tiếp). */
async function hoanTruocKhiDoc(phone) {
  try { await hoanQuaHetHan(phone); } catch (err) { console.error('hoanQuaHetHan:', err && err.message); }
}

/** Quà đang đổi được (bật; hiện vật còn > 0) + điểm hiện có + công tắc đổi quà (TẮT → data rỗng). Quầy và App cùng gọi; App không đưa `doi_qua_bat` ra ngoài. */
async function dsQua(phone) {
  await hoanTruocKhiDoc(phone);
  const diem = Number((await query(BALANCE_SQL, [phone, getNow()]))[0]?.points || 0);
  const bat = await doiQuaBat();
  const qua = !bat ? [] : await query(`SELECT * FROM pos_reward_catalog WHERE is_active = 1 AND NOT (loai = 'hien_vat' AND COALESCE(con, 0) <= 0)
    ORDER BY points_cost ASC, id ASC`);
  return {
    diem,
    doi_qua_bat: bat,
    data: await kemAnh({ query }, 'qua', qua.map((q) => ({
      id: q.id, ten: q.name, loai: q.loai, diem: Number(q.points_cost), du_diem: diem >= Number(q.points_cost),
      con: laHienVat(q) ? Number(q.con) : null, mo_ta: laHienVat(q) ? null : moTaVoucher(mauTuQua(q)), doi_o: laHienVat(q) ? 'quay' : 'app',
    }))),
  };
}

/** Quà đã đổi của SĐT (mới trước). trang_thai: hiện vật cho_nhan / da_nhan · voucher chua_dung / da_dung · cả hai hoan_diem. */
async function dsQuaDaDoi(phone) {
  await hoanTruocKhiDoc(phone);
  const ds = await query(`SELECT d.*, g.status AS g_status FROM pos_doi_qua d
    LEFT JOIN pos_voucher_grants g ON d.loai = 'voucher' AND UPPER(g.code) = UPPER(d.ma)
    WHERE d.customer_phone = ? ORDER BY d.id DESC LIMIT ${SO_PHIEU_DA_DOI}`, [phone]);
  return ds.map((d) => ({
    id: d.id, ten: d.ten_qua, loai: d.loai, diem: Number(d.diem), ma: d.ma, het_han: d.het_han, tao_luc: d.tao_luc,
    nhan_luc: d.nhan_luc || null, hoan_luc: d.hoan_luc || null,
    trang_thai: d.hoan_luc ? 'hoan_diem' : d.loai === 'hien_vat' ? (d.trang_thai === 'da_nhan' ? 'da_nhan' : 'cho_nhan')
      : (d.g_status === 'available' ? 'chua_dung' : 'da_dung'),
  }));
}

/** Mã phiếu hiện vật chưa trùng (cùng bảng chữ của mã voucher — bỏ ký tự dễ nhầm). */
async function maPhieuMoi(tx) {
  for (let i = 0; i < 5; i++) {
    const ma = TIEN_TO_PHIEU + generateVoucherCode();
    if (!(await tx.queryOne('SELECT id FROM pos_doi_qua WHERE ma = ?', [ma]))) return ma;
  }
  throw new Error('Không sinh được mã phiếu quà, thử lại');
}

/**
 * Đổi một quà. o: { phone, rewardId, pin, canPin, maBam, chiVoucher, nguoi }. Trả { status, body } — 200 body.data = kết quả (kèm các trường cũ
 * của /loyalty/redeem cho App cũ).
 */
async function doiQua({ phone, rewardId, pin, canPin, maBam, chiVoucher, nguoi }) {
  if (!(await doiQuaBat())) return loi('DOI_QUA_TAT');   // TRƯỚC tra quà và kiểm PIN: tắt thì không tốn lượt thử PIN của khách
  const q = (await query('SELECT * FROM pos_reward_catalog WHERE id = ? AND is_active = 1', [rewardId]))[0];
  if (!q || !LOAI_QUA.includes(q.loai)) return loi('QUA_KHONG_CO');
  if (chiVoucher && laHienVat(q)) return loi('QUA_DOI_O_QUAY');
  const cost = parseInt(q.points_cost, 10);
  if (!Number.isFinite(cost) || cost < 1) return loi('QUA_KHONG_CO', 'Quà cấu hình sai giá điểm');
  if (canPin) {
    if (!/^\d{4}$/.test(String(pin ?? ''))) return loi('PIN_KHONG_HOP_LE');
    const kq = await kiemPin(phone, pin);
    if (kq.loi) return { status: kq.loi[0], body: { error: kq.loi[2], code: kq.loi[1] } };
  }
  await hoanTruocKhiDoc(phone);
  const bam = maBam == null || maBam === '' ? null : String(maBam).slice(0, 100);
  const tx = await beginTransaction();
  try {
    const now = getNow();
    // Câu ĐẦU của giao dịch ghi (khoá ghi độc quyền): bấm đôi cùng ma_bam → lần sau thấy lần đầu.
    if (bam && await tx.queryOne('SELECT id FROM pos_doi_qua WHERE ma_bam = ? AND customer_phone = ?', [bam, phone])) { await tx.rollback(); return loi('DA_DOI_ROI'); }
    if (laHienVat(q)) {
      const bot = await tx.run("UPDATE pos_reward_catalog SET con = con - 1 WHERE id = ? AND loai = 'hien_vat' AND is_active = 1 AND con > 0", [q.id]);
      if (bot.changes !== 1) { await tx.rollback(); return loi('HET_QUA'); }
    }
    const tru = await tx.run(`INSERT INTO pos_point_transactions (customer_phone, type, points, order_id, expires_at, reason, created_by, created_at)
      SELECT ?, 'redeem', ?, NULL, NULL, ?, ?, ? WHERE (SELECT COALESCE(SUM(points), 0) FROM pos_point_transactions
        WHERE customer_phone = ? AND (expires_at IS NULL OR expires_at > ?)) >= ?`,
    [phone, -cost, `Đổi quà: ${q.name}`, nguoi, now, phone, now, cost]);
    if (tru.changes !== 1) { await tx.rollback(); return loi('KHONG_DU_DIEM'); }
    const ptId = Number(tru.lastInsertRowid);
    let ma, hetHan, grantId = null;
    if (laHienVat(q)) {
      ma = await maPhieuMoi(tx);
      hetHan = addDaysToDateString(now, parseInt(q.valid_days, 10) || 30);   // cùng cách tính hạn với phatVoucher
    } else {
      const v = await phatVoucher(tx, mauTuQua(q), phone, 'doi_diem', { reward_id: q.id, point_tx_id: ptId, ghi_chu: `Đổi điểm: ${q.name} (${phone})`, nguoi });
      ma = v.code; hetHan = v.het_han; grantId = v.grant_id;
    }
    await tx.run(`INSERT INTO pos_doi_qua (ma_bam, customer_phone, reward_id, ten_qua, loai, diem, point_tx_id, ma, trang_thai, het_han, tao_luc, tao_boi)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [bam, phone, q.id, q.name, q.loai, cost, ptId, ma, laHienVat(q) ? 'chua_nhan' : null, hetHan, now, nguoi]);
    const diemCon = Number((await tx.queryOne(BALANCE_SQL, [phone, now]))?.points || 0);
    await tx.commit();
    return {
      status: 200,
      body: {
        success: true,
        message: `Đã đổi ${cost} điểm lấy "${q.name}"`,
        data: {
          ma, loai: q.loai, ten: q.name, het_han: hetHan, diem_da_tru: cost, diem_con: diemCon,
          code: ma, grant_id: grantId, reward_name: q.name, discount_type: q.discount_type, discount_value: q.discount_value,
          expires_at: hetHan, points_spent: cost, points_left: diemCon,
        },
      },
    };
  } catch (err) {
    await tx.rollback();
    if (bam && /UNIQUE/i.test(String(err && err.message)) && (await query('SELECT id FROM pos_doi_qua WHERE ma_bam = ? AND customer_phone = ?', [bam, phone])).length) return loi('DA_DOI_ROI');
    throw err;
  }
}

/** Quầy bấm "Đã giao quà": chỉ phiếu hiện vật chưa nhận, chưa hoàn, còn hạn. Bấm đôi → lần sau 409. */
async function giaoQua(id, nguoi) {
  const r = await run(`UPDATE pos_doi_qua SET trang_thai = 'da_nhan', nhan_luc = ?, nhan_boi = ? WHERE id = ? AND loai = 'hien_vat'
    AND trang_thai = 'chua_nhan' AND hoan_luc IS NULL AND het_han >= ?`, [getNow(), nguoi, Number(id) || 0, homNay()]);
  if (r.changes !== 1) return loi('QUA_KHONG_GIAO_DUOC');
  return { status: 200, body: { success: true, message: 'Đã giao quà' } };
}

module.exports = { KHOA_DOI_QUA, doiQuaBat, doiQua, dsQua, dsQuaDaDoi, giaoQua, hoanQuaHetHan, hoanTruocKhiDoc, LOAI_QUA };
