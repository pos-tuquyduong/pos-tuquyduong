/**
 * GIAO-VIEC-1 — đọc / ghi CSDL của GIAO VIỆC (chủ quán / quản lý giao cho nhân viên). Dữ liệu nằm trong bảng việc của Kho (bước 033 + 075): bản việc = dòng
 * kho_viec có nguoi_giao; việc lặp lại = MẪU trong kho_viec_mau (gộp mẫu Kho — một chỗ), bản hôm nay sinh khi có người mở POS (không cron — Render ngủ).
 * Ảnh khi xong: kho_anh_viec (một ảnh / việc), dọn sau tinh.GIU_ANH_NGAY; dòng giao dọn sau tinh.GIU_DONG_THANG. Quyền xem: MỘT vị từ tinh.xemDuoc — máy
 * chủ lọc, màn không lọc quyền. Hàm nhận `csdl` = module database hoặc giao dịch (cùng query / queryOne / run). Lỗi trả { loi: [http, code, lời] }.
 */
const { theoKho } = require('../ban_that/nguCanh');
const tinh = require('./tinh');
const duLieu = require('./duLieu');
const { DUNG_THU } = require('../kho/viec');
const { thuCua } = require('../utils/gioHoatDong');

const loi = (http, code, error) => ({ loi: [http, code, error] });
const COT = `id, ngay, mau_id, ten, giao, nguoi_giao, nguoi_nhan, ai_xem, ghi_chu, can_anh, can_kiem, han_luc, tao_luc, nguoi_xong, xong_luc, co_anh,
  kiem_tt, nguoi_kiem, kiem_luc, ly_do_lam_lai`;
const docMot = (csdl, id) => csdl.queryOne(`SELECT ${COT} FROM kho_viec WHERE id = ? AND nguoi_giao IS NOT NULL`, [id]);
const laNguoiKiem = (v, ai) => ai.vaiTro === 'owner' || v.nguoi_giao === ai.nguoi;
const chuan = (v) => ({ ...v, id: Number(v.id), mau_id: v.mau_id == null ? null : Number(v.mau_id), can_anh: Number(v.can_anh), can_kiem: Number(v.can_kiem),
  co_anh: Number(v.co_anh) });
/** Dòng cho màn: cờ máy chủ tính (quá hạn, nhắc, vai của người xem) — màn không tự tính lại. */
const choMan = (v, ai, luc) => ({ ...chuan(v), qua_han: tinh.quaHan(v, luc), la_nguoi_lam: tinh.laNguoiLam(v, ai),
  duoc_kiem: v.kiem_tt === 'cho' && laNguoiKiem(v, ai) && v.nguoi_xong !== ai.nguoi, lap: Number(v.con_lap) === 1,
  duoc_ngung_lap: Number(v.con_lap) === 1 && laNguoiKiem(v, ai) });
const phutNhac = async (csdl) => (await duLieu.docCaiDat(csdl)).giao_viec.het_han_phut;

/** Sinh bản HÔM NAY của mọi mẫu giao đúng thứ — INSERT OR IGNORE trên ux_kho_viec_ngay_mau: mở bao nhiêu lần cũng MỘT bản / mẫu / ngày. */
const sinh = (csdl, luc) => {
  const ngay = luc.slice(0, 10);
  return csdl.run(`INSERT OR IGNORE INTO kho_viec (ngay, mau_id, ten, giao, gio_han, han_luc, loai, thu_tu, tao_luc, nguoi_giao, nguoi_nhan, can_anh, can_kiem, ai_xem, ghi_chu)
    SELECT ?, id, ten, giao, gio_han, CASE WHEN gio_han IS NULL THEN NULL ELSE ? || 'T' || gio_han || ':00' END, 'thuong', thu_tu, ?, nguoi_giao, nguoi_nhan,
    can_anh, can_kiem, ai_xem, ghi_chu FROM kho_viec_mau WHERE nguoi_giao IS NOT NULL AND ${DUNG_THU}`, [ngay, ngay, luc, String(thuCua(ngay))]);
};

/** Dọn: ảnh gửi từ GIU_ANH_NGAY ngày trước trở về trước (dòng việc + co_anh ở lại); dòng việc GIAO cũ hơn GIU_DONG_THANG tháng. Việc Kho không đụng. */
async function don(csdl, luc) {
  const m = tinh.mocDon(luc);
  await csdl.run('DELETE FROM kho_anh_viec WHERE luc <= ?', [m.anh]);
  await csdl.run('DELETE FROM kho_viec WHERE nguoi_giao IS NOT NULL AND ngay < ?', [m.dong]);
}
const daLam = theoKho(() => ({ ngay: '' }));   // BAN-THAT-1: theo kho — sinh việc ở bản test không được tính là đã sinh ở kho thật
/** Nhịp hỏi (tóm tắt) chạy ở mọi máy mỗi 20 giây — sinh + dọn chỉ MỘT lần / ngày / máy chủ (danh sách thì luôn chạy). */
async function moiNgay(csdl, luc) {
  if (daLam().ngay === luc.slice(0, 10)) return;
  await sinh(csdl, luc);
  await don(csdl, luc);
  daLam().ngay = luc.slice(0, 10);
}

/** MỘT vị từ "chưa xong còn phải làm" cho danh sách VÀ nhắc: việc một lần; bản lặp của hôm nay (bỏ lỡ hôm qua không kéo sang); bản bị "Làm lại" (mọi ngày). */
const CON_LAM = "xong_luc IS NULL AND (mau_id IS NULL OR ngay = ? OR kiem_tt = 'lam_lai')";
/** Việc còn hiện: còn phải làm (CON_LAM), xong hôm nay, hoặc đang chờ kiểm. con_lap = mẫu lặp còn (chưa "Ngừng lặp"). */
const docHien = (csdl, luc) => csdl.query(`SELECT ${COT}, EXISTS (SELECT 1 FROM kho_viec_mau m WHERE m.id = kho_viec.mau_id AND m.nguoi_giao IS NOT NULL) AS con_lap
  FROM kho_viec WHERE nguoi_giao IS NOT NULL AND ((${CON_LAM}) OR xong_luc >= ? OR kiem_tt = 'cho') ORDER BY id DESC`, [luc.slice(0, 10), luc.slice(0, 10) + 'T00:00:00']);

async function danhSach(csdl, ai, luc) {
  await sinh(csdl, luc);
  await don(csdl, luc);
  return { viec: (await docHien(csdl, luc)).filter((v) => tinh.xemDuoc(v, ai)).map((v) => choMan(v, ai, luc)) };
}

const nguoiNhan = async (csdl) => ({ nguoi: await csdl.query('SELECT username, display_name AS ten, role FROM pos_users WHERE is_active = 1 ORDER BY role, display_name, username') });

/** Tạo việc (một lần) hoặc mẫu lặp + bản hôm nay. `dong` = giờ đóng cửa hôm nay cho "Cuối ca". */
async function tao(tx, than, ai, luc, dong) {
  const g = tinh.kiemGiao(than, luc, dong);
  if (g.loi) return loi(400, 'GIAO_KHONG_HOP_LE', g.loi);
  if (g.nguoi_nhan && !(await tx.queryOne('SELECT 1 AS c FROM pos_users WHERE username = ? AND is_active = 1', [g.nguoi_nhan]))) {
    return loi(400, 'GIAO_KHONG_HOP_LE', 'Không có nhân viên này');
  }
  const chung = [g.ten, g.giao, g.gio_han, ai.nguoi, g.nguoi_nhan, g.can_anh, g.can_kiem, g.ai_xem, g.ghi_chu];
  if (g.lap) {
    const cuoi = await tx.queryOne('SELECT COALESCE(MAX(thu_tu), 0) AS n FROM kho_viec_mau');
    const r = await tx.run(`INSERT INTO kho_viec_mau (ten, giao, gio_han, nguoi_giao, nguoi_nhan, can_anh, can_kiem, ai_xem, ghi_chu, loai, thu_tu, sua_luc, thu_lap)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'thuong', ?, ?, ?)`, [...chung, Number(cuoi.n) + 1, luc, g.thu_lap]);
    await sinh(tx, luc);
    const v = await tx.queryOne(`SELECT ${COT} FROM kho_viec WHERE mau_id = ? AND ngay = ?`, [Number(r.lastInsertRowid), luc.slice(0, 10)]);
    return { mau_id: Number(r.lastInsertRowid), viec: v ? chuan(v) : null };
  }
  const r = await tx.run(`INSERT INTO kho_viec (ten, giao, gio_han, nguoi_giao, nguoi_nhan, can_anh, can_kiem, ai_xem, ghi_chu, ngay, han_luc, loai, thu_tu, tao_luc)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'thuong', 0, ?)`, [...chung, luc.slice(0, 10), g.han_luc, luc]);
  return { viec: chuan(await docMot(tx, Number(r.lastInsertRowid))) };
}

/** Báo xong: chỉ người làm; cần ảnh mà không ảnh → chặn; tên + giờ do máy chủ ghi; câu ghi khoá xong_luc IS NULL (hai người bấm → một lần ghi); ảnh CÙNG giao dịch.
 *  Cần kiểm lại → chờ kiểm, TRỪ khi chủ quán tự làm việc chính mình giao (không còn ai kiểm — TU_DUYET chặn chủ quán, quản lý không phải người giao). */
async function xong(tx, id, ai, anh, luc) {
  const v = await docMot(tx, id);
  if (!v) return loi(404, 'KHONG_THAY', 'Không thấy việc');
  if (!tinh.laNguoiLam(v, ai)) return loi(403, 'VIEC_KHONG_CUA_BAN', 'Việc này không giao cho bạn');
  if (v.xong_luc) return loi(409, 'VIEC_DA_XONG', `${v.nguoi_xong} đã báo xong lúc ${v.xong_luc.slice(11, 16)}`);
  if (Number(v.can_anh) === 1 && !anh) return loi(400, 'CAN_ANH', 'Việc này cần ảnh — chụp hoặc chọn ảnh rồi báo xong');
  const chuTuLam = ai.vaiTro === 'owner' && v.nguoi_giao === ai.nguoi;
  const u = await tx.run(`UPDATE kho_viec SET nguoi_xong = ?, xong_luc = ?, co_anh = ?, kiem_tt = CASE WHEN can_kiem = 1 AND ? = 0 THEN 'cho' ELSE NULL END
    WHERE id = ? AND xong_luc IS NULL`, [ai.nguoi, luc, anh ? 1 : 0, chuTuLam ? 1 : 0, id]);
  if (u.changes !== 1) return loi(409, 'VIEC_DA_XONG', 'Việc đã xong — tải lại');
  if (anh) {
    await tx.run(`INSERT INTO kho_anh_viec (viec_id, kieu, du_lieu, co, luc) VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(viec_id) DO UPDATE SET kieu = excluded.kieu, du_lieu = excluded.du_lieu, co = excluded.co, luc = excluded.luc`,
    [id, anh.kieu, anh.buf.toString('base64'), anh.buf.length, luc]);
  }
  return { viec: chuan(await docMot(tx, id)) };
}

/** Ảnh của việc — chỉ người xem được việc đó (ảnh là dữ liệu theo người, không có đường công khai). */
async function docAnh(csdl, id, ai) {
  const v = await docMot(csdl, id);
  if (!v) return loi(404, 'KHONG_THAY', 'Không thấy việc');
  if (!tinh.xemDuoc(v, ai)) return loi(403, 'KHONG_CO_QUYEN', 'Bạn không xem được việc này');
  const a = await csdl.queryOne('SELECT kieu, du_lieu FROM kho_anh_viec WHERE viec_id = ?', [id]);
  return a ? { anh: `data:${a.kieu};base64,${a.du_lieu}` } : loi(404, 'ANH_KHONG_CO', `Không có ảnh (ảnh việc giữ ${tinh.GIU_ANH_NGAY} ngày)`);
}

/** Kiểm lại: người giao / chủ quán, không phải người làm. Đạt → dat · Làm lại → mở lại việc, ghi lý do, xoá ảnh cũ. Câu ghi khoá kiem_tt = 'cho'. */
async function kiem(tx, id, ai, dat, lyDo, luc) {
  const v = await docMot(tx, id);
  if (!v) return loi(404, 'KHONG_THAY', 'Không thấy việc');
  if (!laNguoiKiem(v, ai)) return loi(403, 'KHONG_CO_QUYEN', 'Chỉ người giao hoặc chủ quán kiểm việc này');
  if (v.kiem_tt !== 'cho') return loi(409, 'DA_XU_LY', 'Việc không còn chờ kiểm — tải lại');
  if (v.nguoi_xong === ai.nguoi) return loi(403, 'TU_DUYET', 'Người làm không tự kiểm việc của mình — nhờ người khác');
  const u = dat
    ? await tx.run("UPDATE kho_viec SET kiem_tt = 'dat', nguoi_kiem = ?, kiem_luc = ? WHERE id = ? AND kiem_tt = 'cho' AND nguoi_xong <> ?", [ai.nguoi, luc, id, ai.nguoi])
    : await tx.run(`UPDATE kho_viec SET kiem_tt = 'lam_lai', nguoi_kiem = ?, kiem_luc = ?, ly_do_lam_lai = ?, nguoi_xong = NULL, xong_luc = NULL, co_anh = 0
      WHERE id = ? AND kiem_tt = 'cho' AND nguoi_xong <> ?`, [ai.nguoi, luc, lyDo, id, ai.nguoi]);
  if (u.changes !== 1) return loi(409, 'DA_XU_LY', 'Việc không còn chờ kiểm — tải lại');
  if (!dat) await tx.run('DELETE FROM kho_anh_viec WHERE viec_id = ?', [id]);
  return { viec: chuan(await docMot(tx, id)) };
}

/** Ngừng lặp: xoá MẪU của bản việc (người giao / chủ quán). Bản hôm nay giữ nguyên. */
async function ngungLap(tx, id, ai) {
  const v = await docMot(tx, id);
  if (!v || v.mau_id == null) return loi(404, 'KHONG_THAY', 'Không thấy việc lặp lại');
  if (!laNguoiKiem(v, ai)) return loi(403, 'KHONG_CO_QUYEN', 'Chỉ người giao hoặc chủ quán ngừng việc lặp lại');
  const u = await tx.run('DELETE FROM kho_viec_mau WHERE id = ? AND nguoi_giao IS NOT NULL', [Number(v.mau_id)]);
  return u.changes === 1 ? {} : loi(404, 'KHONG_THAY', 'Việc này đã ngừng lặp lại');
}

/** Việc chờ kiểm của người xem (hộp Cần duyệt): chủ quán mọi việc, quản lý việc mình giao. */
async function choKiem(csdl, ai) {
  const ds = await csdl.query(`SELECT ${COT} FROM kho_viec WHERE nguoi_giao IS NOT NULL AND kiem_tt = 'cho' ORDER BY xong_luc`);
  return ds.filter((v) => laNguoiKiem(v, ai)).map((v) => ({ ...chuan(v), duoc_kiem: v.nguoi_xong !== ai.nguoi }));
}

/** Nhắc cho NGƯỜI hỏi: việc mình làm sắp / quá hạn; việc mình giao (chủ quán: mọi việc) quá hạn. */
async function nhac(csdl, ai, luc, phut) {
  const ds = await csdl.query(`SELECT ${COT} FROM kho_viec WHERE nguoi_giao IS NOT NULL AND han_luc IS NOT NULL AND ${CON_LAM}`, [luc.slice(0, 10)]);
  const ra = [];
  for (const v of ds) {
    const lam = tinh.laNguoiLam(v, ai);
    const m = lam ? tinh.trangThaiNhac(v, luc, phut) : laNguoiKiem(v, ai) && tinh.quaHan(v, luc) ? 'qua' : null;
    if (m) ra.push({ id: Number(v.id), ten: v.ten, muc: m, han_luc: v.han_luc, vai: lam ? 'lam' : 'giao', nguoi_nhan: v.nguoi_nhan, giao: v.giao });
  }
  return ra;
}

/** Phần giao việc của GET /viec/tom-tat. */
async function tomTat(csdl, ai, luc) {
  await moiNgay(csdl, luc);
  return { nhac: await nhac(csdl, ai, luc, await phutNhac(csdl)), kiem_ids: (await choKiem(csdl, ai)).filter((v) => v.duoc_kiem).map((v) => v.id) };
}

module.exports = { sinh, don, moiNgay, danhSach, nguoiNhan, tao, xong, docAnh, kiem, ngungLap, choKiem, nhac, tomTat };
