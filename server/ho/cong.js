/**
 * DONVI-1b (chủ quán duyệt Q6 26.12) — MỘT cổng cho huỷ / hoàn / đền / xoá đơn của hộ KHÁC hộ đang bán: làm được mà không phải đổi hộ quầy, nhưng người bấm
 * phải có quyền "Huỷ / hoàn / đền đơn của hộ kinh doanh khác" và gõ PIN của mình (chủ quán PIN chủ quán, quản lý PIN duyệt). Không có quyền → gửi xin duyệt
 * đích danh ở mục Việc (viec/duLieu.js xinHuy, hoan/duLieu.js xin). Tiền luôn trừ vào hộ của ĐƠN (ho/ket.js) — cổng này không đụng con số nào.
 * KHÔNG qua cổng: thu bill cũ (pay-debt — Q5), duyệt ở mục Việc (đã qua lúc xin), đánh dấu đơn thử (đã có PIN chủ quán).
 */
const { getNow } = require('../utils/helpers');
const { duocLam, QT_DON_HO_KHAC } = require('../utils/quyenThem');
const { xacNhanNguoiDuyet } = require('../utils/xacNhanDuyet');
const { ghiNhatKy } = require('../utils/nhatKyDon');
const duLieu = require('./duLieu');

/** Đơn `order` ({ ho_id }) thuộc hộ khác hộ đang bán → { ho, ten } (hộ của đơn) | null (cùng hộ, hoặc không có đơn). */
async function hoKhac(q, order) {
  if (!order) return null;
  const ho = Number(order.ho_id) || 1;
  const dangBan = await duLieu.hoLuc(q, getNow());
  if (ho === dangBan) return null;
  const ds = await duLieu.dsHo(q);
  return { ho, ten: duLieu.tenHo(ds, ho), dang_ban: dangBan, ten_dang_ban: duLieu.tenHo(ds, dangBan) };
}

/** Một dòng nhật ký đơn (cùng giao dịch): đơn của hộ nào, quầy lúc đó bán hộ nào, ai duyệt. */
const ghiHoKhac = (tx, orderId, k, nguoi) => ghiNhatKy(orderId, 'ho_khac', `Đơn của ${k.ten} — làm lúc quầy đang bán ${k.ten_dang_ban} · duyệt: ${nguoi}`, nguoi,
  { ho: k.ho, dang_ban: k.dang_ban }, tx);
/** Duyệt ở mục Việc (đã qua cổng lúc xin): đơn hộ khác hộ đang bán LÚC DUYỆT thì ghi nhật ký như làm ở quầy. */
async function ghiDuyetTuXa(tx, orderId, nguoi) {
  const k = await hoKhac(tx, await tx.queryOne('SELECT ho_id FROM pos_orders WHERE id = ?', [orderId]));
  if (k) await ghiHoKhac(tx, orderId, k, nguoi);
}

/** `xac_nhan` = màn hỏi ô nào: 'pin' (chủ quán — PIN chủ quán) | 'mat_khau' (quản lý — PIN duyệt), cùng chữ với cachHuyDon của utils/giaoHang.js. */
const loiHoKhac = (k, duoc, user) => ({ status: 409, body: { code: 'DON_HO_KHAC', ho_khac: { ho: k.ho, ten: k.ten, duoc_lam: duoc, xac_nhan: user?.role === 'owner' ? 'pin' : 'mat_khau' },
  error: `Đơn của ${k.ten} — ${duoc ? 'gõ PIN của bạn để làm' : 'cần người được trao quyền làm đơn của hộ kinh doanh khác'}` } });

/** NGOÀI giao dịch (PIN ghi bộ đếm riêng): đơn hộ khác → kiểm quyền rồi PIN người bấm; thiếu PIN không ăn lượt gõ. `daCoPin` = route đã kiểm PIN của
 *  chính người này vì lý do khác. → { chan: { status, body } } | { daXacNhan } — đưa `daXacNhan` vào kiemHoDon trong giao dịch. */
async function xacNhanHoDon(q, orderId, user, body, daCoPin = false) {
  const k = await hoKhac(q, (await q.query('SELECT ho_id FROM pos_orders WHERE id = ?', [orderId]))[0]);
  if (!k) return { daXacNhan: daCoPin };
  const duoc = duocLam(user, QT_DON_HO_KHAC);
  const pin = user?.role === 'owner' ? body?.pin : body?.pin_duyet;
  if (!duoc || (!daCoPin && String(pin ?? '').trim() === '')) return { chan: loiHoKhac(k, duoc, user) };
  const sai = daCoPin ? null : await xacNhanNguoiDuyet(user, body);
  return sai ? { chan: { status: sai[0], body: { error: sai[2], code: sai[1] } } } : { daXacNhan: true };
}

/** TRONG giao dịch, đơn vừa đọc ({ id, ho_id }): quyền kiểm lại; qua thì ghi nhật ký đơn; hộ đang bán đổi đúng giữa hai câu (chưa gõ PIN) → chặn, màn hỏi PIN rồi gửi lại. → { status, body } | null. */
async function kiemHoDon(tx, order, user, daXacNhan) {
  const k = await hoKhac(tx, order);
  if (!k) return null;
  const duoc = duocLam(user, QT_DON_HO_KHAC);
  if (!duoc || daXacNhan !== true) return loiHoKhac(k, duoc, user);
  await ghiHoKhac(tx, order.id, k, user.username);
  return null;
}

module.exports = { QT_DON_HO_KHAC, hoKhac, loiHoKhac, xacNhanHoDon, kiemHoDon, ghiDuyetTuXa };
