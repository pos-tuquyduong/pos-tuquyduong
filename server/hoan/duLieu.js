/**
 * HOAN-TIEN-2 — đọc / ghi CSDL của hoàn tiền có duyệt (sổ pos_hoan_tien, bước 093). Hàm nhận `tx` của nơi gọi (giao dịch ghi) hoặc module database (đọc).
 * - Xin: nhân viên / quản lý gửi, CHỌN người duyệt (viec/duLieu.timNguoiDuyetChon — MỘT hàm với LAM-LAI-1); một đơn một yêu cầu chờ (ux_yeu_cau_cho).
 *   Chủ quán làm thẳng bằng PIN (route kiểm PIN): dòng yêu cầu 'duyet' + làm việc trong CÙNG giao dịch.
 * - Duyệt: viec/duLieu.lamViec gọi thucHien trong giao dịch câu chốt — kiểm lại đơn + trần LÚC DUYỆT (đơn đã đổi → hết hiệu lực).
 * - Trần hộp (3 cách một trần): phần khách còn được nhận (chiaHoan của huỷ — cùng phép, đã trừ đền / hoàn trước) nhưng không quá tiền mặt + CK khách đã
 *   đưa còn lại; phần khách trả bằng ví chỉ về ví qua Huỷ đơn.
 * Quy tắc tiền dùng lại: tienDaTra (tienMatHoan, hoanNgoaiDaGhi, traLuotMa), orders.chiaHoan / huyTienLe, wallets.ghiHoan, diemThat.truDiemHoan.
 */
const tinh = require('./tinh');
const { tienMatHoan, coGoi, hoanNgoaiDaGhi, traLuotMa } = require('../utils/tienDaTra');
const { ghiHoan } = require('../routes/wallets');
const { truDiemHoan } = require('../utils/diemThat');
const { laDonNap, LOI_NAP_KHONG_HOAN } = require('../utils/viKhach');
const { laDonKenh } = require('../kenh/duLieu');
const { donGiaoDangChay, dongChuyenKhiHoan } = require('../utils/giaoHang');
const { ghiNhatKy } = require('../utils/nhatKyDon');
const viecTinh = require('../viec/tinh');
const { coTaiKhoan } = require('../utils/helpers');
const { MA_THU } = require('../utils/danhDauThu');
// require lười (vòng): viec/duLieu nạp file này (thucHien); routes/orders nạp viec/duLieu
const O = () => require('../routes/orders');
const V = () => require('../viec/duLieu');

const congHo = require('../ho/cong');   // DONVI-1b
const { duocLam, QT_DON_HO_KHAC } = require('../utils/quyenThem');
const LOAI = 'hoan_tien';
const NHAT_KY = 'hoan_tien';
const loi = (http, code, error) => ({ loi: [http, code, error] });
const docJson = (s) => { if (s && typeof s === 'object') return s; try { return JSON.parse(s); } catch { return {}; } };

/** Đơn còn hoàn được không (trạng thái lúc này) → loi | null. Cùng các chặn của duyệt hoàn cũ (refunds.js) + đơn sàn + đơn còn nợ. */
async function chanDon(tx, o) {
  if (!o) return loi(404, 'KHONG_THAY_DON', 'Không thấy đơn');
  if (await laDonNap(tx, o.id)) return loi(400, LOI_NAP_KHONG_HOAN.code, LOI_NAP_KHONG_HOAN.error);
  if (await laDonKenh(tx, o.id)) return loi(400, 'DON_SAN_KHONG_HOAN', 'Đơn sàn — tiền do sàn giữ, không hoàn ở quầy');
  if (o.status !== 'completed') return loi(409, 'DON_KHONG_HOAN_DUOC', 'Đơn đã hoàn hết / đã huỷ — không hoàn thêm được');
  if (Number(o.debt_amount || 0) > 0 || (o.payment_status && o.payment_status !== 'paid')) return loi(400, 'DON_CHUA_THU', 'Đơn còn nợ — thu nợ trước rồi mới hoàn');
  if (await coGoi(tx, o.id)) return loi(400, 'DON_CO_GOI', 'Đơn có gói / thẻ hội viên — không hoàn tiền, hãy dùng Huỷ đơn');
  if (await donGiaoDangChay(tx, o.id)) return loi(409, 'DON_GIAO_DANG_CHAY', 'Đơn giao đang có chuyến Ahamove — huỷ chuyến trước rồi mới hoàn');
  return null;
}

/** Trần hoàn (một số cho cả 3 cách) + `conLai` = mọi thứ khách còn được nhận (cả phần ví — chỉ về ví qua Huỷ). Đơn đã có khoản hoàn: soTienHoan
 *  (qua chiaHoan) đã trừ. Hoàn HẾT ⇔ khoản hoàn bằng conLai (đơn trả một phần bằng ví hoàn hết tiền mặt vẫn huỷ được để trả phần ví). */
async function tranHoan(tx, o) {
  const { me, con } = await O().chiaHoan(tx, o, { ma: LOAI });
  return { tran: Math.max(0, Math.min(me + con, tienMatHoan(o) + Number(o.transfer_amount || 0) - await hoanNgoaiDaGhi(tx, o.id))), conLai: me + con };
}

/** Cách hoàn được chọn của đơn — MỘT vị từ cho hộp (GET), lúc xin và lúc duyệt: "vào tài khoản" chỉ khi khách CÒN tài khoản (không SĐT trống / khoá XOA-). */
const cachCua = (o) => [...tinh.CACH.filter((c) => c !== 'vao_vi'), ...(coTaiKhoan(o.customer_phone) ? ['vao_vi'] : [])];

/** GET /hoan/don/:id — số còn hoàn được, cách được chọn, người duyệt người xem chọn được, các khoản đã hoàn. Đơn không hoàn được → tran 0 + lý do.
 *  Mỗi khoản có `duoc_anh` = CHÍNH vị từ duocAnh của gắn / xem ảnh (Q2 C, chat 18.12) — màn chỉ hiện nút ảnh theo cờ này. */
async function docDon(csdl, orderId, user) {
  const o = await csdl.queryOne('SELECT * FROM pos_orders WHERE id = ?', [orderId]);
  if (!o) return loi(404, 'KHONG_THAY_DON', 'Không thấy đơn');
  const chan = await chanDon(csdl, o);
  const hoKhac = await congHo.hoKhac(csdl, o);   // DONVI-1b: đơn của hộ khác → người duyệt phải có quyền làm đơn hộ khác
  const da = await csdl.query(`SELECT id, so_tien, cach, nguoi, luc, lan_in, anh IS NOT NULL AS co_anh FROM pos_hoan_tien WHERE order_id = ? ORDER BY id`, [o.id]);
  return { ma_don: o.code, tran: chan ? 0 : (await tranHoan(csdl, o)).tran, khong_hoan: chan ? { code: chan.loi[1], error: chan.loi[2] } : null, cach: cachCua(o),
    nguoi_duyet: await V().nguoiDuyetChon(csdl, LOAI, user.username, hoKhac ? QT_DON_HO_KHAC : null), ho_khac: hoKhac && { ho: hoKhac.ho, ten: hoKhac.ten, duoc_lam: duocLam(user, QT_DON_HO_KHAC) },
    da_hoan: da.map((h) => ({ ...h, id: Number(h.id), so_tien: Number(h.so_tien), lan_in: Number(h.lan_in), co_anh: Number(h.co_anh) === 1, duoc_anh: duocAnh(user, h) })) };
}

/**
 * Xin hoàn (`lamThang` = chủ quán đã gõ đúng PIN ở route → làm ngay). `k` = tinh.kiemThan. → { yeu_cau: { id, trang_thai } } | { loi }.
 * Kết quả được lưu ở sổ chống trùng → chỉ mã + trạng thái, không SĐT / số tài khoản.
 */
async function xin(tx, { orderId, k, nguoiDuyet, user, luc, lamThang }) {
  const o = await tx.queryOne('SELECT * FROM pos_orders WHERE id = ?', [orderId]);
  const chan = await chanDon(tx, o);
  if (chan) return chan;
  // DONVI-1b: làm thẳng đơn hộ khác cần quyền (PIN đã kiểm ở route); không quyền → chỉ gửi xin, người duyệt phải có quyền đó
  const chanHo = lamThang ? await congHo.kiemHoDon(tx, o, user, true) : null;
  if (chanHo) return loi(chanHo.status, chanHo.body.code, chanHo.body.error);
  const hoKhac = !lamThang && await congHo.hoKhac(tx, o);
  if (!cachCua(o).includes(k.cach)) return loi(400, 'VAO_VI_KHONG_DUOC', 'Khách không có tài khoản — chọn Tiền mặt hoặc Chuyển khoản');
  const { tran } = await tranHoan(tx, o);
  if (tran <= 0) {   // chưa hoàn đồng nào mà trần 0 = khách trả bằng ví / quà — tiền đó chỉ về ví qua Huỷ đơn
    return await hoanNgoaiDaGhi(tx, o.id) > 0 ? loi(409, 'DON_DA_HOAN_HET', 'Đơn không còn tiền để hoàn')
      : loi(409, 'DON_TRA_BANG_VI', 'Đơn không có tiền mặt / chuyển khoản để hoàn — trả lại ví bằng Huỷ đơn');
  }
  if (k.soTien > tran) return loi(400, 'VUOT_TRAN', `Chỉ hoàn được tối đa ${tinh.tien(tran)}`);
  const chon = lamThang ? null : await V().timNguoiDuyetChon(tx, LOAI, user.username, nguoiDuyet, hoKhac ? QT_DON_HO_KHAC : null);
  if (!lamThang && !chon) return loi(400, 'NGUOI_DUYET_SAI', 'Chọn người duyệt trong danh sách (không chọn chính mình)');
  // soát vòng 3 (C4): làm thẳng → người duyệt = chính chủ quán (KHÔNG để trống: trống = "ai cũng thấy" của CHON → lộ số TK khách ở "Đã xử lý hôm nay")
  const duyetBoi = lamThang ? user.username : chon.username;
  await V().ghiHetHan(tx, luc);
  if (lamThang && await tx.queryOne("SELECT 1 AS c FROM pos_yeu_cau WHERE loai = ? AND doi_tuong_id = ? AND trang_thai = 'cho'", [LOAI, o.id])) {
    return loi(409, 'DANG_CHO_DUYET', 'Đơn này đang có yêu cầu hoàn chờ duyệt — duyệt hoặc từ chối nó ở Việc › Cần duyệt');
  }
  const phut = (await V().docCaiDat(tx))[LOAI].het_han_phut;
  const duLieu = JSON.stringify({ so_tien: k.soTien, cach: k.cach, tai_khoan: k.taiKhoan, ma_don: o.code });
  const r = await tx.run(`INSERT INTO pos_yeu_cau (loai, doi_tuong_id, khach_sdt, ma_cuoi, ly_do_ma, ly_do, nguoi_xin, xin_luc, het_han, du_lieu, nguoi_duyet_chon,
    trang_thai, nguoi_xu_ly, xu_ly_luc) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING`,
  [LOAI, o.id, o.customer_phone || null, o.code, LOAI, k.lyDo, user.username, luc, lamThang ? luc : viecTinh.congPhut(luc, phut), duLieu, duyetBoi,
    lamThang ? 'duyet' : 'cho', lamThang ? user.username : null, lamThang ? luc : null]);
  if (r.changes !== 1) return loi(409, 'DANG_CHO_DUYET', 'Đơn này đang có yêu cầu hoàn chờ duyệt — chờ người duyệt, không gửi lại');
  const id = Number(r.lastInsertRowid);
  if (lamThang) {
    const l = await thucHien(tx, { id, doi_tuong_id: o.id, du_lieu: duLieu }, { nguoi: user.username, luc });
    return l.loi ? l : { yeu_cau: { id, trang_thai: 'duyet' }, hoan: l.hoan };
  }
  await ghiNhatKy(o.id, NHAT_KY, `Xin hoàn ${tinh.tien(k.soTien)} ${tinh.TEN_CACH[k.cach]} · chờ ${chon.ten || chon.username} duyệt`, user.username, { yeu_cau_id: id }, tx);
  return { yeu_cau: { id, trang_thai: 'cho' } };
}

/**
 * Làm khoản hoàn của yêu cầu `y` (đã chốt 'duyet', CÙNG giao dịch): kiểm lại đơn + trần → sổ hoàn → (vào tài khoản) ví → điểm (không âm) → hoàn hết thì
 * đơn 'refunded' + trả lượt mã + đóng chuyến giao + đóng yêu cầu chờ khác → nhật ký đơn. → { hoan } | { loi } (nơi gọi rollback).
 */
async function thucHien(tx, y, { nguoi, luc }) {
  const d = docJson(y.du_lieu);
  const o = await tx.queryOne('SELECT * FROM pos_orders WHERE id = ?', [Number(y.doi_tuong_id)]);
  const chan = await chanDon(tx, o);
  if (chan) return chan;
  // LAM-TRON-1: tiền thừa còn chờ nhận đi theo khoản hoàn (trần đã gồm) — đóng lại để khỏi nhận lần hai qua mã bill
  // TIEN-THUA-2: tiền trả lại khách để lại còn chờ nhận — cùng luật, cùng hàm (trần tienMatHoan đã gồm)
  if (o.tien_le_trang_thai === 'cho' || o.tien_thoi_trang_thai === 'cho') await O().huyTienLe(tx, o, { thu: false, nguoi, now: luc });
  const daHoan = await hoanNgoaiDaGhi(tx, o.id);
  const { tran, conLai } = await tranHoan(tx, o);
  if (!(d.so_tien > 0) || d.so_tien > tran) return loi(400, 'VUOT_TRAN', `Đơn đã đổi — chỉ còn hoàn được ${tinh.tien(tran)}`);
  if (!cachCua(o).includes(d.cach)) return loi(400, 'VAO_VI_KHONG_DUOC', 'Khách không còn tài khoản — chọn Tiền mặt hoặc Chuyển khoản');
  const h = await tx.run(`INSERT INTO pos_hoan_tien (order_id, yeu_cau_id, ma_don, ngay_ban, nguoi_ban, khach_sdt, so_tien, cach, tai_khoan, nguoi, luc)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [o.id, Number(y.id), o.code, String(o.created_at || '').slice(0, 10), o.created_by || null, o.customer_phone || null,
    d.so_tien, d.cach, d.tai_khoan || null, nguoi, luc]);
  const hoanId = Number(h.lastInsertRowid);
  // yêu cầu hoàn VÍ cũ còn chờ của đơn không duyệt được nữa (refunds.js DON_DA_HOAN_TIEN) → từ chối ngay, cùng giao dịch (khuôn huỷ đơn, orders.js A4) —
  // không treo yêu cầu, không chặn khách xoá tài khoản
  await tx.run(`UPDATE pos_refund_requests SET status = 'rejected', rejection_reason = 'Đơn đã hoàn tiền có duyệt — trả phần còn lại bằng Huỷ đơn',
    processed_by = ?, processed_at = ? WHERE order_id = ? AND status = 'pending'`, [nguoi, luc, o.id]);
  if (d.cach === 'vao_vi') {   // phần tiền mặt khách đưa trước (≤ phần tiền mặt chưa hoàn), còn lại là CK — cùng cách ghi của huỷ đơn
    const tm = Math.min(d.so_tien, Math.max(0, tienMatHoan(o) - daHoan));
    await ghiHoan(tx, o, { me: 0, tuVi: 0, tienMat: tm, ck: d.so_tien - tm, huy: true }, { nguoi, luc, ghiChu: `Hoàn tiền đơn ${o.code}` });
  }
  const diem = await truDiemHoan(tx, o, nguoi, luc, `Hoàn tiền đơn ${o.code}`, { khongAm: true, duoi: `trừ điểm phần ${tinh.DUOI_DIEM[d.cach]}` });
  if (diem) await tx.run('UPDATE pos_hoan_tien SET diem_tru = ? WHERE id = ?', [diem, hoanId]);
  const het = conLai - d.so_tien === 0;
  if (het) {
    const u = await tx.run("UPDATE pos_orders SET status = 'refunded' WHERE id = ? AND status = 'completed'", [o.id]);
    if (u.changes !== 1) return loi(409, 'DON_KHONG_HOAN_DUOC', 'Đơn vừa đổi trạng thái — tải lại');
    await traLuotMa(tx, o);
    await dongChuyenKhiHoan(tx, o.id, luc);
    await V().dongYeuCauHuy(tx, o.id, nguoi, luc, 'Đơn đã hoàn hết tiền');
  }
  await ghiNhatKy(o.id, NHAT_KY, `Hoàn ${tinh.tien(d.so_tien)} ${tinh.TEN_CACH[d.cach]}${het ? ' · hoàn hết' : ''} · duyệt: ${nguoi}`, nguoi,
    { hoan_id: hoanId, yeu_cau_id: Number(y.id), so_tien: d.so_tien, cach: d.cach, diem_tru: diem }, tx);
  return { hoan: { id: hoanId, so_tien: d.so_tien, cach: d.cach, het } };
}

const docKhoan = (tx, id) => tx.queryOne('SELECT id, order_id, ma_don, so_tien, cach, lan_in, nguoi, luc, yeu_cau_id, anh IS NOT NULL AS co_anh FROM pos_hoan_tien WHERE id = ?', [id]);

/** Phiếu chi (chỉ tiền mặt): mỗi lần in +1 lần in, tờ từ lần 2 có "IN LẠI · LẦN n" (DAC_TA luật 4), nhật ký đơn một dòng. */
async function inPhieuChi(tx, id, nguoi, luc) {
  const h = await docKhoan(tx, id);
  if (!h) return loi(404, 'KHONG_THAY', 'Không thấy khoản hoàn');
  if (h.cach !== 'tien_mat') return loi(409, 'KHONG_PHIEU_CHI', 'Phiếu chi chỉ cho khoản hoàn tiền mặt');
  await tx.run('UPDATE pos_hoan_tien SET lan_in = lan_in + 1 WHERE id = ?', [id]);
  const lan = Number(h.lan_in) + 1;
  const o = await tx.queryOne('SELECT customer_name, created_at FROM pos_orders WHERE id = ?', [h.order_id]);
  const y = await tx.queryOne('SELECT ly_do, nguoi_xin FROM pos_yeu_cau WHERE id = ?', [h.yeu_cau_id]);
  await ghiNhatKy(Number(h.order_id), NHAT_KY, `In phiếu chi ${tinh.tien(h.so_tien)} · lần ${lan}`, nguoi, { hoan_id: Number(id), lan_in: lan }, tx);
  return { phieu: { id: Number(id), lan_in: lan, in_lai: tinh.inLai(lan), so_tien: Number(h.so_tien), ma_don: h.ma_don, ngay_ban: String(o?.created_at || '').slice(0, 10),
    ten_khach: o?.customer_name || null, ly_do: y?.ly_do || null, nguoi_xin: y?.nguoi_xin || null, nguoi_duyet: h.nguoi, luc: h.luc, in_luc: luc, nguoi_in: nguoi } };
}

/** Ảnh biên lai chuyển khoản — gắn MỘT lần (câu ghi có điều kiện `anh IS NULL`). */
/** Q10: chỉ người duyệt khoản (pos_hoan_tien.nguoi) hoặc quản lý / chủ quán gắn ảnh — ảnh gắn một lần, nhân viên gắn nhầm là khoá mất chỗ ảnh thật.
 *  C5 (chat 17.12): người XEM ảnh (thường có số TK + tên khách) = người được gắn — MỘT vị từ cho gắn + xem. */
const QUYEN_ANH = ['owner', 'manager'];
const duocAnh = (user, h) => QUYEN_ANH.includes(user.role) || h.nguoi === user.username;
const KHONG_QUYEN_ANH = [403, 'KHONG_QUYEN_ANH'];
async function ganAnh(tx, id, anh, user, luc) {
  const nguoi = user.username;
  const h = await docKhoan(tx, id);
  if (!h) return loi(404, 'KHONG_THAY', 'Không thấy khoản hoàn');
  if (!duocAnh(user, h)) return loi(...KHONG_QUYEN_ANH, 'Chỉ người duyệt khoản hoàn, quản lý hoặc chủ quán gắn ảnh biên lai');
  if (h.cach !== 'chuyen_khoan') return loi(409, 'KHONG_PHAI_CK', 'Ảnh biên lai chỉ cho khoản hoàn chuyển khoản');
  const u = await tx.run('UPDATE pos_hoan_tien SET anh = ?, anh_kieu = ?, anh_nguoi = ?, anh_luc = ? WHERE id = ? AND anh IS NULL', [anh.buf, anh.kieu, nguoi, luc, id]);
  if (u.changes !== 1) return loi(409, 'DA_CO_ANH', 'Khoản này đã có ảnh biên lai');
  await ghiNhatKy(Number(h.order_id), NHAT_KY, 'Gắn ảnh biên lai chuyển khoản', nguoi, { hoan_id: Number(id) }, tx);
  return { ok: true };
}

async function docAnh(csdl, id, user) {
  const h = await csdl.queryOne('SELECT nguoi, anh, anh_kieu FROM pos_hoan_tien WHERE id = ?', [id]);
  if (h && !duocAnh(user, h)) return loi(...KHONG_QUYEN_ANH, 'Chỉ người duyệt khoản hoàn, quản lý hoặc chủ quán xem ảnh biên lai');
  if (!h?.anh) return loi(404, 'KHONG_CO_ANH', 'Khoản này chưa có ảnh biên lai');
  return { anh: `data:${h.anh_kieu};base64,${Buffer.from(h.anh).toString('base64')}` };
}

/** T12 (chủ quán 28.12): đơn MUA GÓI mà khách đã lấy một phần → chỉ huỷ. Huỷ trả khách phần chưa lấy và giữ đơn làm căn cứ cho phần quán giữ; xoá hẳn thì
 *  phần quán giữ biến mất khỏi doanh thu, sổ thuế. Đã lấy = delivered_qty > 0 (cùng số mà huỷ đơn dùng để tính tiền trả). */
async function chanXoaGoi(tx, o) {
  if (!(await tx.queryOne('SELECT 1 AS co FROM pos_customer_packages WHERE order_id = ? AND delivered_qty > 0 LIMIT 1', [o.id]))) return null;
  return loi(409, 'DON_GOI_DA_LAY', `Khách đã lấy một phần gói mua ở đơn này nên không xoá hẳn được, xoá thì mất phần tiền quán được giữ. ${
    o.status === 'completed' ? 'Muốn bỏ đơn thì dùng Huỷ đơn, máy trả khách phần chưa lấy.' : 'Cứ để lại trong lịch sử.'}`);
}

/** XOA-HOAN-1 (chủ quán T10 28.12) — đơn đã trả lại khách đồng nào chưa: hoàn có duyệt, tiền mặt / chuyển khoản lúc huỷ đơn khách lẻ, hoặc đã cộng vào ví.
 *  Có thì không xoá hẳn được: dòng thu mất theo đơn mà dòng trả còn nguyên → két, đối soát lệch oan. Đơn THỬ không tính vào két → không chặn. → loi | null */
async function chanXoa(tx, o) {
  if (o.huy_ly_do_ma === MA_THU) return null;
  const { co } = await tx.queryOne(`SELECT EXISTS (SELECT 1 FROM pos_hoan_tien WHERE order_id = ?) OR EXISTS (SELECT 1 FROM pos_hoan_tien_mat WHERE order_id = ?)
    OR EXISTS (SELECT 1 FROM pos_balance_transactions WHERE order_id = ? AND type = 'refund' AND amount > 0) AS co`, [o.id, o.id, o.id]);
  if (!Number(co)) return chanXoaGoi(tx, o);
  return loi(409, 'DON_DA_HOAN_TIEN', `Đơn này đã hoàn tiền cho khách nên không xoá hẳn được, xoá thì két báo lệch oan. ${
    o.status === 'completed' ? 'Muốn bỏ đơn thì dùng Huỷ đơn.' : 'Cứ để lại trong lịch sử.'}`);
}

module.exports = { LOAI, chanXoa, chanDon, tranHoan, docDon, xin, thucHien, inPhieuChi, ganAnh, docAnh };
