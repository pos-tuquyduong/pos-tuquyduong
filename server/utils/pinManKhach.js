/**
 * MANKHACH-2c — khách gõ PIN trên MÀN KHÁCH. Máy chủ chỉ CHUYỂN PIN từ màn khách sang máy quầy: giữ trong BỘ NHỚ, một lần, tối đa HAN_PIN_GIAY;
 * không ghi kho, không log, không so PIN — kiểm PIN vẫn ở taoPhien (giuCho.js → pinKhach.kiemPin, cùng giới hạn sai). Màn khách không bao giờ
 * biết PIN đúng hay sai (không có đường dò). Một lượt R theo máy quầy:
 *   quầy mở (luot bí mật + ma_luot công khai + tài khoản mở) → màn khách gửi PIN / huỷ theo ma_luot (quầy lấy từ KHOÁ màn) → quầy lấy MỘT lần
 *   (đúng luot + đúng tài khoản) → quầy đóng. Quầy thôi hỏi quá SONG_GIAY → lượt chết.
 */
const crypto = require('crypto');
const { queryOne } = require('../database');

const SONG_GIAY = 10;            // như QUET-2 / bước thu: quầy hỏi mỗi ~1 s
const HAN_PIN_GIAY = 60;         // PIN nằm trong bộ nhớ tối đa bấy nhiêu giây (phiếu MANKHACH-2c)
const NHIP_CHAM_MS = 300;        // mỗi màn khách gửi tối đa 1 lần / bấy nhiêu ms (như chạm voucher)
const TOI_DA_QUAY_NHO = 50;
const DANG_PIN = /^\d{4}$/;      // chỉ kiểm DẠNG (cùng pinKhach.kiemDangPin) — không so PIN
const BUOC = ['khach', 'me'];

// quay_id → R = { luot, ma_luot, nguoi, buoc, lai, pin, da_lay, huy, luc, hen }
const boNhoPin = new Map();
const lanGui = new Map();        // id màn khách → mốc gửi cuối (ms)
const bayMs = () => performance.now();
const loi = (status, code, error) => ({ loi: { status, code, error } });
const ngauNhien = (n) => crypto.randomBytes(n).toString('hex');

function boPin(R) { R.pin = null; clearTimeout(R.hen); R.hen = null; }
function xoa(quayId) { const R = boNhoPin.get(quayId); if (R) { boPin(R); boNhoPin.delete(quayId); } }
/** Lượt còn sống của quầy (quầy hỏi trong SONG_GIAY) — chết thì xoá hẳn. */
function laySong(quayId) {
  const R = boNhoPin.get(quayId);
  if (R && bayMs() - R.luc > SONG_GIAY * 1000) { xoa(quayId); return null; }
  return R || null;
}

/** Quầy mở lượt mới (thay lượt cũ của chính quầy đó). */
async function moPin(quayId, { buoc, lai } = {}, nguoi) {
  if (!BUOC.includes(buoc)) return loi(400, 'BUOC_PIN_KHONG_HOP_LE', 'Bước PIN không hợp lệ');
  if (typeof quayId !== 'string' || !await queryOne('SELECT id FROM pos_man_khach_quay WHERE id = ?', [quayId])) {
    return loi(404, 'KHONG_THAY_QUAY', 'Không tìm thấy máy quầy này — mở lại màn Bán hàng');
  }
  xoa(quayId);
  if (boNhoPin.size >= TOI_DA_QUAY_NHO) {
    for (const [id] of boNhoPin) laySong(id);
    if (boNhoPin.size >= TOI_DA_QUAY_NHO) xoa(boNhoPin.keys().next().value);
  }
  const R = { luot: ngauNhien(16), ma_luot: ngauNhien(8), nguoi, buoc, lai: lai === true, pin: null, da_lay: false, huy: false, luc: bayMs(), hen: null };
  boNhoPin.set(quayId, R);
  return { luot: R.luot };
}

/** Màn khách gửi PIN hoặc huỷ — quầy lấy từ KHOÁ màn (may.quay_id), không từ thân. Ghi MỘT lần; không bao giờ trả lại PIN. */
function ghiPin(may, than) {
  const truoc = lanGui.get(may.id) ?? -Infinity;
  if (bayMs() - truoc < NHIP_CHAM_MS) return loi(429, 'CHAM_QUA_NHANH', 'Chạm chậm lại một chút');
  if (lanGui.size > 1000) lanGui.clear();
  lanGui.set(may.id, bayMs());
  const R = laySong(may.quay_id);
  if (!R || R.da_lay || R.huy || R.pin || typeof than?.ma_luot !== 'string' || than.ma_luot !== R.ma_luot) {
    return loi(409, 'KHONG_CHO_PIN', 'Quầy không còn chờ PIN — nhờ nhân viên');
  }
  if (than.huy === true) { R.huy = true; return { ok: true }; }
  if (typeof than.pin !== 'string' || !DANG_PIN.test(than.pin)) return loi(400, 'PIN_KHONG_HOP_LE', 'PIN phải đúng 4 chữ số');
  R.pin = than.pin;
  R.hen = setTimeout(() => boPin(R), HAN_PIN_GIAY * 1000);
  R.hen.unref?.();
  return { ok: true };
}

/** Quầy hỏi: { pin } (MỘT lần — xoá ngay) | { huy } | { cho } | { het } (không lượt / sai luot / sai tài khoản). */
function layPin(quayId, luot, nguoi) {
  const R = laySong(quayId);
  if (!R || typeof luot !== 'string' || R.luot !== luot || R.nguoi !== nguoi) return { het: true };
  R.luc = bayMs();
  if (R.huy) { xoa(quayId); return { huy: true }; }
  if (!R.pin) return { cho: true };
  const pin = R.pin;
  boPin(R);
  R.da_lay = true;   // màn khách: "Đang kiểm tra PIN…" tới khi quầy đóng lượt
  return { pin };
}

/** Quầy đóng lượt (nhập trên máy quầy / bỏ / xong). Chỉ đúng luot + đúng tài khoản. */
function dongPin(quayId, luot, nguoi) {
  const R = boNhoPin.get(quayId);
  if (R && typeof luot === 'string' && R.luot === luot && R.nguoi === nguoi) xoa(quayId);
  return { ok: true };
}

/** Phần màn khách được thấy — KHÔNG pin, KHÔNG luot. null = không mời nhập PIN. */
function trangThaiPin(quayId) {
  const R = laySong(quayId);
  return R && !R.huy ? { ma_luot: R.ma_luot, buoc: R.buoc, lai: R.lai, da_gui: !!(R.pin || R.da_lay) } : null;
}

module.exports = { moPin, ghiPin, layPin, dongPin, trangThaiPin, boNhoPin };
