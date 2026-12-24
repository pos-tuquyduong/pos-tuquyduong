/**
 * LAM-TRON-1b — POST /api/kh/nhap-ma-bill { ma }: khách vãng lai nhập mã 8 số in trên bill → nhận CÙNG LÚC điểm của đơn × hệ số và tiền thừa làm
 * tròn (đơn `cho`) vào ví. SĐT LUÔN từ token. Cổng đồng ý + giữ lượt ở kh/index.js (nhanQuaToken) TRƯỚC hàm này.
 * Thứ tự: lỗi trước khi ghi không tiêu mã, không ghi gì. Ghi trong MỘT giao dịch: chốt mã (nhap_luc IS NULL + đơn còn completed) → tiền thừa (cổng
 * `= 'cho'`) → điểm (ghiDiemMaBill — CÙNG đường với /nhan-diem) → nhap_kq. Thua đua → rollback, đọc lại, làm lại MỘT lần.
 * Gửi lại cùng SĐT → 200 y kết quả lần trước (da_nhan_truoc). Hợp đồng: HOP_DONG_API_KH.md (cửa nhap-ma-bill).
 */
const { queryOne, beginTransaction } = require('../../database');
const { getNow, soHdCuaMa } = require('../../utils/helpers');
const { chuanMa, dangMa, gioHetChu, hetHanMaDon, conHanMaDon } = require('../../utils/maBill');
const { tienTinhDiem } = require('../../utils/diemThat');
const { docDuLieuNhanDiem, tinhDiemNhanMa } = require('../../utils/nhanDiem');
const { BALANCE_SQL } = require('../../utils/diemKhach');
const { ghiVi } = require('../wallets');
const { kiemDonCuaMa, billSdtKhac, docCauHinhNhanDiem, ghiDiemMaBill, heSoNhapMa, hanDiemMaBill, LY_DO_DIEM, LOI_RONG_AM } = require('../signup-codes');
const { loiMayChu } = require('./loi');

const loi = (status, code, error) => ({ status, body: { error, code } });

/** Một lượt đọc → kiểm → ghi. → { status, body } | { lai: true } (thua đua — đã rollback). */
async function motLuot(ma, phone) {
  const dong = await queryOne('SELECT * FROM pos_signup_codes WHERE UPPER(code) = ?', [ma]);
  if (!dong) return loi(404, 'MA_KHONG_TON_TAI', 'Mã không tồn tại');
  const ch = await docCauHinhNhanDiem();
  // TIEN-THUA-2: đơn bấm "không đủ tiền trả lại" → mã nhận cả điểm lẫn tiền tới hạn ghi theo đơn (N ngày); đơn khác giờ in + hanGio (MỘT hàm — maBill)
  const donHan = dong.order_id ? await queryOne('SELECT tien_thoi_het_han FROM pos_orders WHERE id = ?', [dong.order_id]) : null;
  const het = hetHanMaDon(donHan, dong.issued_at, ch.hanGio);
  if (dong.nhap_luc) {
    if (dong.nhap_phone !== phone) return loi(409, 'MA_DA_DUNG', 'Mã này đã được sử dụng');
    return { status: 200, body: await traLoi(JSON.parse(dong.nhap_kq || '{}'), phone, het, true, dong.order_id) };
  }
  // S4: người khác đã nhận điểm mã này qua cửa cũ → mã đã là của người đó (cả tiền thừa)
  if (dong.diem_nhan_luc && dong.diem_nhan_phone !== phone) return loi(409, 'MA_DA_DUNG', 'Mã này đã được sử dụng');
  if (!conHanMaDon(donHan, dong.issued_at, ch.hanGio, getNow())) return loi(400, 'MA_HET_HAN', `Mã đã hết hạn lúc ${gioHetChu(het)}`);
  const kqDon = await kiemDonCuaMa(dong);
  if (kqDon.loi) return loi(kqDon.loi.status, kqDon.loi.code, kqDon.loi.error);
  if (billSdtKhac(dong, phone)) return loi(400, 'BILL_SDT_KHAC', 'Mã này thuộc bill của số điện thoại khác.');
  if (dong.order_customer_phone) return loi(409, 'DON_DA_TICH_DIEM', 'Đơn này đã tích điểm vào tài khoản lúc mua');
  const don = kqDon.don;

  // Hai phần (chỉ đọc). Tiền thừa = lam_tron khi đơn còn chờ nhận.
  // TIEN-THUA-2: + tiền trả lại khách để lại (đơn bấm nút, còn chờ) — phần riêng, cổng riêng; trả lời gộp vào tien_thua (hợp đồng không thêm trường).
  const tron = await queryOne('SELECT lam_tron, tien_le_trang_thai, tien_thoi, tien_thoi_trang_thai FROM pos_orders WHERE id = ?', [don.id]);
  const tienThua = tron?.tien_le_trang_thai === 'cho' && Number(tron.lam_tron) > 0 ? Number(tron.lam_tron) : 0;
  const tienThoi = tron?.tien_thoi_trang_thai === 'cho' && Number(tron.tien_thoi) > 0 ? Number(tron.tien_thoi) : 0;
  const { loy, daCong } = await docDuLieuNhanDiem(don.id);
  let diemCong = 0, heSo = 1, lyDo = null, sdtGhi = null, chanLanDau = false;
  if (dong.diem_nhan_luc) lyDo = { code: 'MA_DA_NHAN_DIEM', error: LY_DO_DIEM.MA_DA_NHAN_DIEM };
  else {
    const daNhanTruoc = !!(await queryOne('SELECT id FROM pos_signup_codes WHERE diem_nhan_phone = ? AND id <> ? LIMIT 1', [phone, dong.id]));
    const hs = heSoNhapMa(ch, daNhanTruoc);
    const kq = tinhDiemNhanMa({ don, tienDiem: tienTinhDiem(don), ch: { ...ch, heSo: hs.heSo }, loy, daCong });
    if (kq.loi) lyDo = { code: kq.loi.code, error: kq.loi.error };
    else {
      diemCong = kq.diemCong; heSo = hs.heSo; sdtGhi = hs.ghiSdt ? phone : null; chanLanDau = hs.ghiSdt && ch.chiLanDau;
      lyDo = hs.lyDo ? { code: hs.lyDo, error: LY_DO_DIEM[hs.lyDo] } : null;
    }
  }
  if (!diemCong && !tienThua && !tienThoi) return loi(400, lyDo.code, lyDo.error);   // không có gì để nhận — mã KHÔNG bị tiêu

  const now = getNow();
  const kqLuu = { diem: 0, he_so: heSo, ly_do_diem: lyDo, tien_thua: 0 };
  const tx = await beginTransaction();
  try {
    const chot = await tx.run(`UPDATE pos_signup_codes SET nhap_luc = ?, nhap_phone = ? WHERE id = ? AND nhap_luc IS NULL
      AND EXISTS (SELECT 1 FROM pos_orders WHERE id = ? AND status = 'completed')`, [now, phone, dong.id, don.id]);
    if (!chot || chot.changes !== 1) { await tx.rollback(); return { lai: true }; }
    if (tienThua) {
      const r = await tx.run("UPDATE pos_orders SET tien_le_trang_thai = 'da_nhan' WHERE id = ? AND tien_le_trang_thai = 'cho' AND status = 'completed'", [don.id]);
      if (r.changes === 1) {
        await ghiVi(tx, { phone, ten: null, loai: 'tien_thua', soTien: tienThua, orderId: don.id, cachTra: 'cash', ghiChu: `Tiền thừa đơn #${soHdCuaMa(don.code)}`,
          nguoi: 'app_kh', luc: now });
        kqLuu.tien_thua = tienThua;
      }
    }
    if (tienThoi) {   // TIEN-THUA-2: chặn đua trong câu ghi (= 'cho' + changes) — hai người / huỷ đơn cùng lúc chỉ một bên thắng
      const r = await tx.run("UPDATE pos_orders SET tien_thoi_trang_thai = 'da_nhan' WHERE id = ? AND tien_thoi_trang_thai = 'cho' AND status = 'completed'", [don.id]);
      if (r.changes === 1) {
        await ghiVi(tx, { phone, ten: null, loai: 'tien_thua', soTien: tienThoi, orderId: don.id, cachTra: 'cash', ghiChu: `Tiền trả lại đơn #${soHdCuaMa(don.code)}`,
          nguoi: 'app_kh', luc: now });
        kqLuu.tien_thua += tienThoi;
      }
    }
    if (diemCong > 0) {
      const g = await ghiDiemMaBill(tx, { dongId: dong.id, don, phone, sdtGhi, chanLanDau, cuaMoi: true, diemCong, hanDiem: hanDiemMaBill(loy, now), nguoi: 'app_kh', now,
        lyDo: `Điểm đơn #${soHdCuaMa(don.code)} (×${heSo})`, ghiChuTru: `Nhận điểm mã bill ${dong.code}` });
      if (g.chiemHong) return { lai: true };
      if (g.rongAm) return loi(400, LOI_RONG_AM.code, LOI_RONG_AM.error);
      kqLuu.diem = diemCong - g.diemTru;
    }
    if (!kqLuu.diem && !kqLuu.tien_thua) { await tx.rollback(); return { lai: true }; }
    await tx.run('UPDATE pos_signup_codes SET nhap_kq = ? WHERE id = ?', [JSON.stringify(kqLuu), dong.id]);
    await tx.commit();
  } catch (e) {
    try { await tx.rollback(); } catch { /* đã rollback */ }
    throw e;
  }
  return { status: 200, body: await traLoi(kqLuu, phone, het, false, don.id) };
}

/** Lời 200: kết quả (lần này hoặc đã lưu) + số dư ví / điểm SAU giao dịch. */
async function traLoi(kq, phone, het, daNhanTruoc, donId) {
  const vi = await queryOne('SELECT balance FROM pos_wallets WHERE phone = ?', [phone]);
  const diem = await queryOne(BALANCE_SQL, [phone, getNow()]);
  const don = await queryOne('SELECT code FROM pos_orders WHERE id = ?', [donId]);
  return { success: true, diem: Number(kq.diem) || 0, he_so: Number(kq.he_so) || 1, ly_do_diem: kq.ly_do_diem || null, tien_thua: Number(kq.tien_thua) || 0,
    so_du_vi: Number(vi?.balance || 0), tong_diem: Number(diem?.points || 0), het_han_luc: het, da_nhan_truoc: daNhanTruoc, ma_don: don?.code || null };
}

async function nhapMaBill(req, res) {
  try {
    const phone = req.khach.phone;
    const ma = chuanMa(req.body.code);
    if (!dangMa(ma)) return res.status(400).json({ error: 'Mã gồm 8 chữ số in trên bill', code: 'MA_SAI_DANG' });
    for (let lan = 0; lan < 2; lan++) {
      const kq = await motLuot(ma, phone);
      if (!kq.lai) return res.status(kq.status).json(kq.body);
    }
    return res.status(409).json({ error: 'Mã này vừa được sử dụng', code: 'MA_DA_DUNG' });
  } catch (err) {
    return loiMayChu(res, err, 'kh nhap-ma-bill');
  }
}

module.exports = { nhapMaBill };
