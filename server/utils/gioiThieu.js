/**
 * GIOI-THIEU-1 — giới thiệu bạn bè qua App (chủ quán 10.11; chat bàn 46 duyệt kế hoạch 05.12). MỘT chỗ cho mọi luật giới thiệu:
 * - Mỗi khách một mã riêng (pos_customers.ma_gioi_thieu), sinh khi cần, ngẫu nhiên — không dựa SĐT.
 * - Người được mời: đăng ký App lần đầu kèm mã + là khách mới thật (cùng vị từ VI-QUA-1: hồ sơ tạo mới ở xacMinhMa + coDonChuaHuy) → ghi quan hệ
 *   (pos_gioi_thieu, UNIQUE duoc_moi) + voucher theo mẫu "được mời" TRONG giao dịch đăng ký. Mọi nhánh không đủ điều kiện → bỏ qua, không chặn đăng ký.
 * - Người giới thiệu: đơn ĐẦU hoàn tất của người được mời (laDonDau — đã thu đủ, tiền thật > 0 theo tienTraDon, có ít nhất một dòng món) →
 *   chốt quan hệ MỘT lần (UPDATE … AND don_id IS NULL + changes) → voucher mẫu "cảm ơn" nếu chưa vượt trần tháng (giờ VN). Chốt SAU khi đơn đã ghi, giao
 *   dịch riêng; lỗi chỉ log — thưởng không bao giờ làm hỏng đơn (CLAUDE.md §5.2–3). Huỷ / hoàn sau đó KHÔNG thu hồi (phiếu B2).
 * - Cài đặt (chỉ chủ quán đổi — settings.js): gioi_thieu_bat ('1' bật) · gioi_thieu_mau_moi · gioi_thieu_mau_thuong (id mẫu voucher) ·
 *   gioi_thieu_tran_thang (rỗng = TRAN_MAC_DINH). Bật mà một mẫu thiếu / đang tắt → coi như tắt (Q2: không phát, không phát bù).
 * Voucher phát qua voucherCode.phatVoucher (gọi qua module — bài thử thay được), nguon 'gioi_thieu', nguon_id = id quan hệ.
 */
const crypto = require('crypto');
const csdl = require('../database');
const { getNow } = require('./helpers');
const voucherCode = require('./voucherCode');
const { coDonChuaHuy } = require('./khachMoi');
const { tienTinhDiem } = require('./diemThat');

const KHOA = { bat: 'gioi_thieu_bat', mauMoi: 'gioi_thieu_mau_moi', mauThuong: 'gioi_thieu_mau_thuong', tran: 'gioi_thieu_tran_thang' };
const TRAN_MAC_DINH = 10;
const NGUON = 'gioi_thieu';
const CHU_MA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';   // cùng bảng chữ mã voucher: bỏ O/0/I/1/L
const DAI_MA = 8, DAI_NHAP_TOI_DA = 16;
const soMau = (v) => (/^\d{1,9}$/.test(String(v ?? '').trim()) && Number(v) >= 1 ? Number(v) : null);
const soTran = (v) => (/^\d{1,3}$/.test(String(v ?? '').trim()) && Number(v) >= 1 ? Number(v) : null);   // 1–999
const docMau = async (q, id) => (id ? q.queryOne('SELECT * FROM pos_mau_voucher WHERE id = ? AND bat = 1', [id]) : null);
const thangNay = () => getNow().slice(0, 7);

async function docCaiDat(q = csdl) {
  const doc = async (k) => (await q.queryOne('SELECT value FROM pos_settings WHERE key = ?', [k]))?.value;
  const mauMoi = await docMau(q, soMau(await doc(KHOA.mauMoi))), mauThuong = await docMau(q, soMau(await doc(KHOA.mauThuong)));
  return { bat: (await doc(KHOA.bat)) === '1' && !!mauMoi && !!mauThuong, mauMoi, mauThuong, tran: soTran(await doc(KHOA.tran)) ?? TRAN_MAC_DINH };
}

/** PUT /settings — khoá gioi_thieu_* sai → lời báo | null. Trạng thái SAU khi lưu (gửi kèm hoặc đã lưu) mà đang bật thì hai mẫu phải có + đang bật. */
async function kiemCaiDat(settings, q = csdl) {
  const sau = async (k) => (k in settings ? settings[k] : (await q.queryOne('SELECT value FROM pos_settings WHERE key = ?', [k]))?.value);
  const trong = (k) => String(settings[k] ?? '').trim() === '';
  if (KHOA.bat in settings && !['0', '1'].includes(String(settings[KHOA.bat]))) return 'Công tắc giới thiệu bạn bè chỉ nhận bật / tắt';
  if ([KHOA.mauMoi, KHOA.mauThuong].some((k) => k in settings && !trong(k) && soMau(settings[k]) === null)) return 'Mẫu voucher giới thiệu không hợp lệ';
  if (KHOA.tran in settings && !trong(KHOA.tran) && soTran(settings[KHOA.tran]) === null) return 'Số lần thưởng tối đa mỗi tháng phải là số nguyên từ 1 đến 999 (để trống = 10)';
  if (String(await sau(KHOA.bat)) === '1') {
    for (const k of [KHOA.mauMoi, KHOA.mauThuong]) {
      if (!(await docMau(q, soMau(await sau(k))))) return 'Bật giới thiệu bạn bè cần chọn hai mẫu voucher đang bật (người được mời, người giới thiệu)';
    }
  }
  return null;
}

const sinhMa = () => Array.from({ length: DAI_MA }, () => CHU_MA[crypto.randomInt(CHU_MA.length)]).join('');

/** Mã của khách (sinh lần đầu cần) → chuỗi | null (không phải khách). Hai lần đọc chồng nhau → một mã (UPDATE … IS NULL). */
async function layMa(phone) {
  for (let i = 0; i < 5; i++) {
    const kh = await csdl.queryOne('SELECT ma_gioi_thieu FROM pos_customers WHERE phone = ?', [phone]);
    if (!kh || kh.ma_gioi_thieu) return kh ? kh.ma_gioi_thieu : null;
    try {
      await csdl.run('UPDATE pos_customers SET ma_gioi_thieu = ? WHERE phone = ? AND ma_gioi_thieu IS NULL', [sinhMa(), phone]);
    } catch (err) {
      if (!/UNIQUE/i.test(err.message)) throw err;   // trùng mã khách khác (hiếm) → thử mã khác
    }
  }
  throw new Error('Không sinh được mã giới thiệu, thử lại');
}

/** Mã khách gõ → IN HOA đã cắt khoảng trắng | null (không phải chuỗi, rỗng, quá DAI_NHAP_TOI_DA, ký tự lạ). Sai thì BỎ QUA, không báo — chống dò mã. */
function chuanMaNhap(v) {
  const ma = typeof v === 'string' ? v.trim().toUpperCase() : '';
  return ma && ma.length <= DAI_NHAP_TOI_DA && /^[A-Z0-9]+$/.test(ma) ? ma : null;
}

/**
 * B1 — gọi TRONG giao dịch đăng ký (maKhach.js xacMinhMa), CHỈ ở nhánh hồ sơ tạo MỚI, ngay sau phatQua. → id quan hệ | null.
 * Thêm điều kiện: mã hợp lệ của khách khác · cài đặt bật · SĐT chưa từng mua (coDonChuaHuy — phần 2 của "khách mới thật" VI-QUA-1) · chiếm quan hệ
 * bằng ON CONFLICT(duoc_moi) DO NOTHING + changes. Lỗi CSDL thật → ném (cả đăng ký rollback, khách bấm lại).
 */
async function ghiKhiDangKy(tx, sdt, maNhap, luc = getNow()) {
  const ma = chuanMaNhap(maNhap);
  if (!ma) return null;
  const cd = await docCaiDat(tx);
  if (!cd.bat) return null;
  const nguoi = await tx.queryOne('SELECT phone FROM pos_customers WHERE ma_gioi_thieu = ?', [ma]);
  if (!nguoi || nguoi.phone === sdt || await coDonChuaHuy(sdt, null, tx)) return null;
  const chiem = await tx.run('INSERT INTO pos_gioi_thieu (nguoi_moi, duoc_moi, tao_luc) VALUES (?, ?, ?) ON CONFLICT(duoc_moi) DO NOTHING', [nguoi.phone, sdt, luc]);
  if (chiem.changes !== 1) return null;
  const id = Number(chiem.lastInsertRowid);
  await voucherCode.phatVoucher(tx, cd.mauMoi, sdt, NGUON, { nguon_id: id, nguoi: 'app_kh', ghi_chu: `Voucher giới thiệu — bạn được mời (${sdt})` });
  return id;
}

// Đơn đầu hoàn tất (Q1 chat bàn 46 05.12): đã thu đủ · tiền thật > 0 · có món (product_id > 0 — đơn chỉ nạp / chỉ thẻ / chỉ gói không tính).
// Tiền thật = tienTraDon (diemThat.js — MỘT hàm "tiền khách trả" dùng cho điểm: tiền mặt + CK + tài khoản khách / mẹ − phần quà chào mừng, trần total,
// KHÔNG tính phí giao) — không chép công thức (LUAT §2). diemThat.js chỉ xuất tienTinhDiem (ngoài Phạm vi phiếu); với tien_hang_diem null nó trả ĐÚNG
// tienTraDon (diemThat.js tienTinhDiem: `if (dong.tien_hang_diem == null) return tra`) — không để cờ điểm theo món làm lệch "tiền thật".
async function laDonDau(q, orderId) {
  const o = await q.queryOne(`SELECT o.*, EXISTS (SELECT 1 FROM pos_order_items i WHERE i.order_id = o.id AND i.product_id > 0) AS co_mon
    FROM pos_orders o WHERE o.id = ? AND o.status = 'completed' AND o.payment_status = 'paid'`, [orderId]);
  return !!o && Number(o.co_mon) === 1 && tienTinhDiem({ ...o, tien_hang_diem: null }) > 0;
}

/** Số lần người giới thiệu đã được thưởng trong tháng `thang` ('YYYY-MM', giờ VN) — MỘT chỗ cho luật trần (chốt thưởng + /toi). */
const demThuongThang = async (q, sdt, thang) => Number((await q.queryOne(
  `SELECT COUNT(*) AS n FROM pos_gioi_thieu WHERE nguoi_moi = ? AND ket_qua = 'da_phat' AND SUBSTR(chot_luc, 1, 7) = ?`, [sdt, thang])).n);

/**
 * B2 — gọi SAU khi đơn đã ghi (orders.js: sau giao dịch tạo đơn, sau thu nợ đủ). → 'da_phat' | 'vuot_tran' | 'tat' | null. Không bao giờ ném.
 * Giao dịch GHI (database.js beginTransaction: khoá ghi từ câu ĐẦU) → đọc đơn, chốt, đếm trần đều sau khoá: thấy mọi lần chốt đã commit, hai
 * đơn cùng chốt chỉ một lần, hai bạn cùng chốt không vượt trần.
 */
async function chotDonDau(orderId) {
  try {
    const ql = await csdl.queryOne(`SELECT g.id FROM pos_gioi_thieu g JOIN pos_orders o ON o.customer_phone = g.duoc_moi
      WHERE o.id = ? AND g.don_id IS NULL`, [orderId]);
    if (!ql) return null;   // đã chốt (hoặc không được mời) → không mở giao dịch ghi; chốt thật vẫn do UPDATE … don_id IS NULL + changes dưới đây
    const tx = await csdl.beginTransaction();
    try {
      const luc = getNow();
      if (!(await laDonDau(tx, orderId))) { await tx.rollback(); return null; }
      const chiem = await tx.run('UPDATE pos_gioi_thieu SET don_id = ?, chot_luc = ? WHERE id = ? AND don_id IS NULL', [orderId, luc, ql.id]);
      if (chiem.changes !== 1) { await tx.rollback(); return null; }
      const { nguoi_moi: nguoiMoi } = await tx.queryOne('SELECT nguoi_moi FROM pos_gioi_thieu WHERE id = ?', [ql.id]);
      const cd = await docCaiDat(tx);
      let ketQua = 'tat';
      if (cd.bat) {
        ketQua = (await demThuongThang(tx, nguoiMoi, luc.slice(0, 7))) >= cd.tran ? 'vuot_tran' : 'da_phat';
        if (ketQua === 'da_phat') {   // máy tự phát (đơn quầy hay App) → không ghi người phát, như ưu đãi khách mới (signup-codes.js)
          await voucherCode.phatVoucher(tx, cd.mauThuong, nguoiMoi, NGUON, { nguon_id: ql.id, ghi_chu: `Voucher giới thiệu — cảm ơn (${nguoiMoi})` });
        }
      }
      await tx.run('UPDATE pos_gioi_thieu SET ket_qua = ? WHERE id = ?', [ketQua, ql.id]);
      await tx.commit();
      return ketQua;
    } catch (err) {
      try { await tx.rollback(); } catch { /* đã đóng */ }
      throw err;
    }
  } catch (err) {
    console.error('⚠️ GIOI-THIEU-1: lỗi chốt thưởng giới thiệu (bỏ qua, đơn vẫn xong — đơn sau tự chốt):', err.message);
    return null;
  }
}

const daMoi = async (phone) => Number((await csdl.queryOne('SELECT COUNT(*) AS n FROM pos_gioi_thieu WHERE nguoi_moi = ?', [phone])).n);

/** App /toi — khách.gioi_thieu (5 khoá, hợp đồng v36). Tắt → ma null (không sinh mã). Bật mà khách chưa có mã → sinh ở đây (lệnh đọc có ghi — chủ ý:
 *  mã chỉ sinh cho khách thật sự mở mục giới thiệu, không gieo cho mọi khách). choQuay cũng vậy. */
async function choKhach(phone) {
  const cd = await docCaiDat();
  return { ma: cd.bat ? await layMa(phone) : null, da_moi: await daMoi(phone), da_thuong_thang: await demThuongThang(csdl, phone, thangNay()), tran_thang: cd.tran,
    bat: cd.bat };
}

/** Quầy — hồ sơ khách (chỉ xem): mã (khi bật), người giới thiệu { sdt, ten } | null, số người đã giới thiệu. */
async function choQuay(phone) {
  const cd = await docCaiDat();
  const moi = await csdl.queryOne(`SELECT g.nguoi_moi AS sdt, COALESCE(c.name, '') AS ten FROM pos_gioi_thieu g LEFT JOIN pos_customers c ON c.phone = g.nguoi_moi
    WHERE g.duoc_moi = ?`, [phone]);
  return { ma: cd.bat ? await layMa(phone) : null, duoc_moi_boi: moi ? { sdt: moi.sdt, ten: moi.ten } : null, da_moi: await daMoi(phone) };
}

module.exports = { KHOA_GIOI_THIEU: KHOA, TRAN_MAC_DINH, docCaiDat, kiemCaiDat, layMa, chuanMaNhap, ghiKhiDangKy, chotDonDau, choKhach, choQuay };
