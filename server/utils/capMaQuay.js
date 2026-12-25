/**
 * OTP-QUAY-2 (chủ quán duyệt 24.12) — cấp mã đăng nhập App ở quầy có kiểm. Mã quầy mở được tài khoản đã có (token `xm` đặt lại mật khẩu / PIN
 * không cần cái cũ), nên:
 *   1. Số ĐÃ CÓ tài khoản (daCoTaiKhoan): người KHÔNG có quyền "Cấp mã App" (qt_cap_ma_app — chủ quán 25.12; nhân viên, quản lý chưa được trao) → 403
 *      SO_DA_CO_TAI_KHOAN + ghi một dòng "bị chặn"; chủ quán / quản lý được trao → bắt buộc PIN
 *      (quản lý PIN duyệt 6 số, chủ quán PIN chủ quán — xacNhanNguoiDuyet, cùng bộ đếm sai). Thiếu PIN → 400 CAN_PIN, không tốn lượt.
 *   2. Trần ngày (Cài đặt ma_quay_nguoi_ngay / ma_quay_sdt_ngay, mặc định 30 / 5; chủ quán không bị trần): kiểm TRƯỚC PIN; đủ trần → 429
 *      QUA_GIOI_HAN_CAP_MA, trừ khi có lượt vượt đã duyệt (người xin chọn đích danh người có quyền — Cần duyệt `vuot_cap_ma`: đúng người xin · đúng SĐT · duyệt hôm nay ·
 *      chưa có mã nào dùng nó). Lượt vượt KHÔNG mở chặn ở bước 1.
 *   3. Chèn mã: trần + lượt vượt nằm TRONG câu INSERT … SELECT (một câu — gửi dồn cùng lúc chỉ qua đúng số lượt).
 * Bảng mã: pos_kh_ma_dang_nhap (so_cu, vuot_yc_id — nang_cap/104). Mã chỉ lưu băm (maKhach.bamMa); log / dòng chặn không chứa mã.
 */
const { queryOne, run } = require('../database');
const { getNow } = require('./helpers');
const { chuanSdt, bamMa, sinhMa, capMaQuay, GIOI_HAN } = require('./maKhach');
const { DAU_VET_KHACH, VI_CO_GIA_TRI } = require('./dauVetKhach');
const { xacNhanNguoiDuyet } = require('./xacNhanDuyet');
const { duocLam } = require('./quyenThem');

const GIOI_HAN_MA_QUAY = {   // khoá Cài đặt (pos_settings) → mặc định chủ quán chốt 24.12. CHỈ chủ quán ghi (routes/settings.js).
  ma_quay_nguoi_ngay: 30,    // mã một người cấp / ngày
  ma_quay_sdt_ngay: 5,       // mã một SĐT nhận ở quầy / ngày
};
const GIOI_HAN_MAX = 999;
/** Giá trị trần hợp lệ: số nguyên 1…999 (chuỗi số hoặc số) — MỘT vị từ cho cổng ghi Cài đặt và chỗ đọc trần. */
const gioiHanHopLe = (v) => /^\d+$/.test(String(v ?? '').trim()) && Number(v) >= 1 && Number(v) <= GIOI_HAN_MAX;

const GIO = "strftime('%Y-%m-%dT%H:%M:%S', ?, ?)";
const dauNgay = (luc) => `${luc.slice(0, 10)}T00:00:00`;
const loi = (status, code, error, them = {}) => ({ loi: { status, body: { error, code, ...them } } });

/** Trần đang áp: Cài đặt hợp lệ, không thì mặc định. → { nguoi_ngay, sdt_ngay } */
async function docGioiHan(q = { queryOne }) {
  const doc = async (khoa) => {
    const v = (await q.queryOne('SELECT value FROM pos_settings WHERE key = ?', [khoa]))?.value;
    return gioiHanHopLe(v) ? Number(v) : GIOI_HAN_MA_QUAY[khoa];
  };
  return { nguoi_ngay: await doc('ma_quay_nguoi_ngay'), sdt_ngay: await doc('ma_quay_sdt_ngay') };
}

// Số đã có tài khoản / giá trị (ke_hoach mục 1): đã đăng nhập App (mã quầy / App ĐÃ dùng, hồ sơ tạo từ App, mật khẩu App, máy nhận thông báo)
// hoặc có giá trị / lịch sử (ví khác 0, bảng DAU_VET_KHACH — trừ bảng mã, vì mã CHƯA dùng không tính). KHÔNG tính: hồ sơ vừa "Thêm khách", PIN
// thanh toán, ví toàn 0, mã chưa dùng, dòng "bị chặn".
const DAU_VET_KHAC = DAU_VET_KHACH.filter(([bang]) => bang !== 'pos_kh_ma_dang_nhap');
const CAU_SO_CU = `SELECT CASE WHEN
    EXISTS (SELECT 1 FROM pos_kh_ma_dang_nhap WHERE sdt = ? AND nguon IN ('quay', 'gui') AND dung_luc IS NOT NULL)
    OR EXISTS (SELECT 1 FROM pos_customers WHERE phone = ? AND (created_by = 'app_kh' OR COALESCE(mat_khau_bam, '') <> ''))
    OR EXISTS (SELECT 1 FROM tb_thiet_bi t JOIN pos_customers c ON c.id = t.khach_id WHERE c.phone = ?)
    OR ${VI_CO_GIA_TRI}
    ${DAU_VET_KHAC.map(([bang, cot]) => `OR EXISTS (SELECT 1 FROM ${bang} WHERE ${cot} = ?)`).join('\n    ')}
  THEN 1 ELSE 0 END AS co`;
const daCoTaiKhoan = async (sdt, q = { queryOne }) => Number((await q.queryOne(CAU_SO_CU, [sdt, sdt, sdt, sdt, ...DAU_VET_KHAC.map(() => sdt)])).co) === 1;

// Đếm trong ngày CHỈ mã quầy thật (nguon 'quay' — dòng cũ trước bước 104 cũng tính); dòng "bị chặn" ('quay_chan') và mã App ('gui') không tính.
const DEM_NGUOI = "(SELECT COUNT(*) FROM pos_kh_ma_dang_nhap WHERE nguon = 'quay' AND cap_boi = ? AND tao_luc >= ?)";
const DEM_SDT = "(SELECT COUNT(*) FROM pos_kh_ma_dang_nhap WHERE nguon = 'quay' AND sdt = ? AND tao_luc >= ?)";
// Lượt vượt còn dùng được: MỘT vị từ cho kiểm trước PIN và câu chèn. "Đã dùng" = đã có mã mang vuot_yc_id = id đó (ux_kh_ma_vuot giữ một-một).
const LUOT_VUOT = `FROM pos_yeu_cau y WHERE y.loai = 'vuot_cap_ma' AND y.trang_thai = 'duyet' AND y.nguoi_xin = ? AND y.khach_sdt = ? AND y.xu_ly_luc >= ?
    AND NOT EXISTS (SELECT 1 FROM pos_kh_ma_dang_nhap m WHERE m.vuot_yc_id = y.id)`;

/** Trần nào đã đủ (người cấp trước) → 'nguoi_cap' | 'sdt' | null. */
async function tranDaDu(nguoi, sdt, now, gh) {
  const d = await queryOne(`SELECT ${DEM_NGUOI} AS nguoi, ${DEM_SDT} AS sdt`, [nguoi, dauNgay(now), sdt, dauNgay(now)]);
  return Number(d.nguoi) >= gh.nguoi_ngay ? 'nguoi_cap' : Number(d.sdt) >= gh.sdt_ngay ? 'sdt' : null;
}
const coLuotVuot = async (nguoi, sdt, now) => !!(await queryOne(`SELECT 1 AS c ${LUOT_VUOT} LIMIT 1`, [nguoi, sdt, dauNgay(now)]));

const COT_CHEN = '(sdt, ma_bam, nguon, cap_boi, ip, tao_luc, het_han, so_cu, vuot_yc_id)';
const loiTran = (gioiHan, gh) => loi(429, 'QUA_GIOI_HAN_CAP_MA', gioiHan === 'nguoi_cap'
  ? `Bạn đã cấp đủ ${gh.nguoi_ngay} mã đăng nhập App hôm nay — bấm "Xin cấp thêm"`
  : `Số này đã được cấp đủ ${gh.sdt_ngay} mã hôm nay — bấm "Xin cấp thêm"`, { gioi_han: gioiHan });
const thieuPin = (v) => v === undefined || v === null || String(v).trim() === '';

/**
 * POST /api/pos/kh/cap-ma — người cấp `user` (req.user), thân `body` ({ sdt, pin?, pin_duyet? }), `ip`. → { ma, het_han_giay } | { loi: { status, body } }.
 * Thứ tự (ke_hoach mục 2): SĐT → số cũ? → chặn vai → thiếu PIN → trần (trước PIN) → PIN → chèn có điều kiện.
 */
const QUYEN_CAP_MA = require('../viec/tinh').LOAI.vuot_cap_ma.quyenThem;   // chủ quán 25.12: "Cấp mã App" — MỘT mã cho cửa này và người duyệt cấp thêm

async function capMaCoKiem(user, body, ip) {
  const sdt = chuanSdt(body?.sdt);
  if (!sdt) return loi(400, 'SDT_KHONG_HOP_LE', 'Số điện thoại không hợp lệ');
  const now = getNow();
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/.test(now)) throw new Error('getNow sai dạng');   // đầu ngày sai → mọi phép trần thành MỞ (khuôn maKhach.bayGio)
  const chu = user.role === 'owner';
  const soCu = await daCoTaiKhoan(sdt);
  if (soCu && !duocLam(user, QUYEN_CAP_MA)) {   // chủ quán luôn; quản lý được trao đích danh (★ Quyền thêm); còn lại bị chặn
    // dấu vết lần bị chặn: nhân viên nào, số nào, IP, lúc nào — dòng chết ngay (đã dùng = hết hạn = lúc tạo), không có mã
    await run(`INSERT INTO pos_kh_ma_dang_nhap (sdt, ma_bam, nguon, cap_boi, ip, tao_luc, het_han, dung_luc, so_cu) VALUES (?, 'chan', 'quay_chan', ?, ?, ?, ?, ?, 1)`,
      [sdt, user.username, ip, now, now, now]);
    return loi(403, 'SO_DA_CO_TAI_KHOAN', 'Số này đã có tài khoản App — nhờ người có quyền "Cấp mã App" cấp mã (cần PIN)');
  }
  if (soCu && thieuPin(chu ? body?.pin : body?.pin_duyet)) {
    return loi(400, 'CAN_PIN', chu ? 'Số này đã có tài khoản App — gõ PIN chủ quán để cấp mã' : 'Số này đã có tài khoản App — gõ PIN duyệt 6 số của bạn để cấp mã',
      { pin: chu ? 'chu_quan' : 'duyet' });
  }
  const gh = chu ? null : await docGioiHan();
  if (!chu) {
    const du = await tranDaDu(user.username, sdt, now, gh);
    if (du && !(await coLuotVuot(user.username, sdt, now))) return loiTran(du, gh);
  }
  if (soCu) {
    const sai = await xacNhanNguoiDuyet(user, body);
    if (sai) return loi(sai[0], sai[1], sai[2]);
  }
  if (chu) return capMaQuay(sdt, user.username, ip, soCu ? 1 : 0);   // chủ quán: không trần — bước chèn chung của maKhach
  const ma = sinhMa();
  const giaTri = [sdt, bamMa(sdt, ma), user.username, ip, now, now, `+${GIOI_HAN.HAN_MA_PHUT} minutes`, soCu ? 1 : 0];
  const trong = await run(`INSERT INTO pos_kh_ma_dang_nhap ${COT_CHEN} SELECT ?, ?, 'quay', ?, ?, ?, ${GIO}, ?, NULL
    WHERE ${DEM_NGUOI} < ? AND ${DEM_SDT} < ?`, [...giaTri, user.username, dauNgay(now), gh.nguoi_ngay, sdt, dauNgay(now), gh.sdt_ngay]);
  if (trong.changes !== 1) {   // đủ trần → dùng MỘT lượt vượt đã duyệt, cùng câu chèn
    const vuot = await run(`INSERT INTO pos_kh_ma_dang_nhap ${COT_CHEN} SELECT ?, ?, 'quay', ?, ?, ?, ${GIO}, ?, y.id
      ${LUOT_VUOT} ORDER BY y.id LIMIT 1`, [...giaTri, user.username, sdt, dauNgay(now)]);
    if (vuot.changes !== 1) return loiTran((await tranDaDu(user.username, sdt, now, gh)) || 'nguoi_cap', gh);
  }
  return { ma, het_han_giay: GIOI_HAN.HAN_MA_PHUT * 60 };
}

module.exports = { capMaCoKiem, daCoTaiKhoan, docGioiHan, gioiHanHopLe, GIOI_HAN_MA_QUAY };
