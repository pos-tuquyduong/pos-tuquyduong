/**
 * THONG-BAO-POS-1 — đọc / ghi CSDL của tin báo nhân viên: máy (nv_tb_may), sự kiện mới, giành sự kiện (nv_tb_da_gui). Bước 076.
 * Đơn App "mới" đọc qua utils/donApp.dsDonMoi (cùng nghĩa với quầy) — không chép câu SQL đơn App.
 */
const { query, run, beginTransaction } = require('../database');
const { soHdCuaMa } = require('../utils/helpers');
const { dsDonMoi } = require('../utils/donApp');
const khoaSaoLuu = require('../utils/khoaSaoLuuPos');
const { NV } = require('./tinh');

/** Gộp trùng theo endpoint + chuyển chủ sang người đang đăng nhập + giữ tối đa NV.TOI_DA_MAY máy / người — MỘT giao dịch. → id */
async function ghiMay(userId, m, luc) {
  const tx = await beginTransaction();
  try {
    await tx.run(`INSERT INTO nv_tb_may (user_id, dia_chi, p256dh, auth, ten_may, loai_tin, luc_tao, luc_dung) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (dia_chi) DO UPDATE SET user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth, ten_may = excluded.ten_may,
        loai_tin = excluded.loai_tin, luc_dung = excluded.luc_dung`,
    [userId, m.dia_chi, m.p256dh, m.auth, m.ten_may, JSON.stringify(m.loai_tin), luc, luc]);
    const { id } = await tx.queryOne('SELECT id FROM nv_tb_may WHERE dia_chi = ?', [m.dia_chi]);
    await tx.run(`DELETE FROM nv_tb_may WHERE id IN (SELECT id FROM nv_tb_may WHERE user_id = ? AND id <> ?
      ORDER BY luc_dung DESC, id DESC LIMIT -1 OFFSET ?)`, [userId, id, NV.TOI_DA_MAY - 1]);
    await tx.commit();
    return Number(id);
  } catch (e) {
    await tx.rollback();
    throw e;
  }
}

const docLoai = (s) => { try { const a = JSON.parse(s); return Array.isArray(a) ? a : []; } catch { return []; } };

/** Máy của MỘT người cho màn — không endpoint / khoá. */
const dsMay = async (userId) => (await query('SELECT id, ten_may, loai_tin, luc_tao, luc_dung FROM nv_tb_may WHERE user_id = ? ORDER BY id', [userId]))
  .map((m) => ({ ...m, id: Number(m.id), loai_tin: docLoai(m.loai_tin) }));

/** Chỉ máy của chính người đó → changes 1; khác → 0. */
const xoaMay = (id, userId) => run('DELETE FROM nv_tb_may WHERE id = ? AND user_id = ?', [id, userId]);

/** Máy nhận tin: chỉ của tài khoản còn hoạt động; vai trò đọc LÚC gửi. */
const mayNhan = async () => (await query(`SELECT m.id, m.user_id, m.dia_chi, m.p256dh, m.auth, m.loai_tin, u.username, u.role
  FROM nv_tb_may m JOIN pos_users u ON u.id = m.user_id WHERE u.is_active = 1 ORDER BY m.id`)).map((m) => ({ ...m, user_id: Number(m.user_id), loai_tin: docLoai(m.loai_tin) }));

// Câu đọc của lượt quét — xuất ra để bài thử soi kế hoạch (EXPLAIN QUERY PLAN) đúng câu chạy thật.
const SQL_YEU_CAU = "SELECT id, loai FROM pos_yeu_cau WHERE trang_thai = 'cho' AND het_han > ? AND xin_luc >= ? ORDER BY id";
const SQL_PHIEU_CHO = "SELECT id FROM kho_phieu WHERE trang_thai = 'cho_duyet' AND tao_luc >= ? ORDER BY id";

/** Sự kiện từ `moc`: yêu cầu Cần duyệt còn chờ · phiếu kho chờ duyệt · đơn App mới đã trả · sao lưu đêm trễ (từ 8 giờ sáng, mỗi ngày một tin). */
async function suKien(luc, moc) {
  const yc = await query(SQL_YEU_CAU, [luc, moc]);
  const pk = await query(SQL_PHIEU_CHO, [moc]);
  const app = await dsDonMoi(moc);
  const treSaoLuu = luc.slice(11, 13) >= '08' && await khoaSaoLuu.dangTre();
  return [
    ...(treSaoLuu ? [{ ma: `sl:${luc.slice(0, 10)}`, loai: 'sao_luu' }] : []),
    ...yc.map((y) => ({ ma: `yc:${y.id}`, loai: 'can_duyet', nhom: 'cho_ids', id: Number(y.id), loai_viec: y.loai })),
    ...pk.map((p) => ({ ma: `pk:${p.id}`, loai: 'can_duyet', nhom: 'phieu_ids', id: Number(p.id), loai_viec: 'phieu_kho' })),
    ...app.map((a) => ({ ma: `app:${a.id}`, loai: 'don_app', so: soHdCuaMa(a.code) || a.ma })),
  ];
}

/** Sự kiện chưa có dòng nv_tb_da_gui (chỉ ĐỌC — khỏi ghi lại mỗi nhịp). */
async function chuaGui(ds) {
  if (!ds.length) return [];
  const da = new Set((await query(`SELECT su_kien FROM nv_tb_da_gui WHERE su_kien IN (${ds.map(() => '?').join(',')})`, ds.map((s) => s.ma))).map((r) => r.su_kien));
  return ds.filter((s) => !da.has(s.ma));
}

/** Giành MỘT sự kiện (INSERT OR IGNORE quyết khi hai lượt đua) → true nếu lượt này giành được. duong.quetThat giành + xếp gửi từng sự kiện. */
const gianh = async (ma, luc) => (await run('INSERT OR IGNORE INTO nv_tb_da_gui (su_kien, luc) VALUES (?, ?)', [ma, luc])).changes === 1;

const goMay = (id, diaChi) => run('DELETE FROM nv_tb_may WHERE id = ? AND dia_chi = ?', [id, diaChi]);
const ghiKetQua = (ma, so, thanhCong, loi) => run('UPDATE nv_tb_da_gui SET so_may = ?, so_thanh_cong = ?, loi = ? WHERE su_kien = ?', [so, thanhCong, loi, ma]);

module.exports = { ghiMay, dsMay, xoaMay, mayNhan, suKien, chuaGui, gianh, goMay, ghiKetQua, SQL_YEU_CAU, SQL_PHIEU_CHO };
