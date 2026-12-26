/**
 * ND-HEN-1 — nhịp đăng nội dung App đã hẹn giờ (khuôn thong_bao/gui.js batNhip: chạy ngay lúc khởi động — máy chủ ngủ dậy thì đăng bù — rồi mỗi phút).
 * Mỗi lịch tới giờ (theo giờ hẹn, rồi số lịch): đọc lại người hẹn + quyền từ POS (cauNoi) → đăng trong MỘT giao dịch (duLieu.dangHen giành lịch bằng câu
 * ghi có điều kiện: hai nhịp / hai máy chủ đua thì một bên thắng).
 *   · người hẹn bị khoá / mất quyền, hoặc gộp lại quá 1 MB → lịch 'loi' + lý do, không đăng;
 *   · lỗi khác (mạng, kho bận) → lịch vẫn 'cho', nhịp sau thử lại. Lịch SAU có khoá trùng cũng chờ — đăng trước thì lần thử lại đè giá trị cũ lên.
 * Mọi lỗi bắt ở đây, không ném ra ngoài nhịp.
 */
const { getNow } = require('../utils/helpers');
const cauNoi = require('./cauNoi');
const D = require('./duLieu');
const T = require('./tinh');

const NHIP_MS = 60000;

async function dangMot(h, bay) {
  const u = await cauNoi.timNguoiDung(h.nguoi);
  if (!u || !Number(u.is_active) || !(await cauNoi.coQuyen(u.role, 'nd_cap_nhat'))) return D.henLoi(h.id, T.LY_DO_HEN.nguoi_hen, bay);
  const kq = await D.dangHen(h.id, bay);
  return kq.loi === 'QUA_LON' ? D.henLoi(h.id, T.LY_DO_HEN.qua_lon, bay) : kq;
}

/** Một nhịp. gio = đồng hồ (mặc định getNow) — bài thử truyền đồng hồ giả. Không ném. */
async function chayNhip(gio = getNow) {
  try {
    const khoaCho = new Set();   // khoá của các lịch chưa đăng được trong nhịp này
    for (const h of await D.henToiGio(gio())) {
      let xong = false;
      if (!h.khoa.some((k) => khoaCho.has(k))) {
        try { await dangMot(h, gio()); xong = true; } catch (e) { console.error(`Hẹn giờ nội dung App: lịch ${h.id} chưa đăng được, nhịp sau thử lại —`, e && e.message); }
      }
      if (!xong) h.khoa.forEach((k) => khoaCho.add(k));
    }
  } catch (e) {
    console.error('Hẹn giờ nội dung App: lỗi nhịp —', e && e.message);
  }
}

let henNhip = null;
/** Gọi MỘT lần sau initDatabase (index.js). */
function batNhip() {
  if (henNhip) return;
  chayNhip();
  henNhip = setInterval(() => { chayNhip(); }, NHIP_MS);
}

module.exports = { chayNhip, batNhip };
