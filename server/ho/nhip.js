/**
 * DONVI-1b — nhịp quầy: máy nào đang có giỏ dở. CHỈ trong bộ nhớ (Render một tiến trình; không ghi Turso mỗi nhịp). Mỗi máy gửi 30 giây một lần
 * và NGAY lúc giỏ đổi trống ↔ có món; nhịp quá NHIP_HET_GIAY = máy đã tắt, không tính. Mốc ở đây là mili-giây của chính tiến trình (không lưu CSDL).
 */
const { theoKho } = require('../ban_that/nguCanh');

const NHIP_HET_GIAY = 75;
const CHO_DOI_HO_PHUT = 15;   // quá số phút này còn giỏ dở thì quầy hiện dải nhắc (chủ quán Q2 — không tự ép đổi)
const MAY_TOI_DA = 100;       // trần số máy nhớ cùng lúc
const TEN_MAY_DAI = 40;

// may: tên máy → { coGio, luc } · cho: { ho, tu, luc } hộ đích đang chờ, từ lúc nào (mili-giây · giờ VN). Theo KHO: giỏ thử không giữ chân lịch đổi hộ thật
const nho = theoKho(() => ({ may: new Map(), cho: null }));
let batDau = Date.now();

/** Bắt đầu lại từ đầu (tiến trình vừa lên; bài thử dựng cảnh "vừa khởi động"). */
function khoiDong(ms = Date.now()) { const n = nho(); n.may.clear(); n.cho = null; batDau = ms; }

const conSong = (m, ms) => ms - m.luc <= NHIP_HET_GIAY * 1000;

function ghi(ten, coGio, ms = Date.now()) {
  const ma = String(ten ?? '').slice(0, TEN_MAY_DAI);
  if (!ma) return;
  const { may } = nho();
  for (const [k, m] of may) if (!conSong(m, ms)) may.delete(k);
  if (!may.has(ma) && may.size >= MAY_TOI_DA) may.delete(([...may].find(([, m]) => !m.coGio) || [...may][0])[0]);   // đầy: bỏ máy không có giỏ trước
  may.set(ma, { coGio: coGio === true, luc: ms });
}

const coGioDo = (ms = Date.now()) => [...nho().may.values()].some((m) => m.coGio && conSong(m, ms));

/** Tiến trình đủ tuổi để đã nghe hết nhịp của mọi máy đang mở. */
const duTuoi = (ms = Date.now()) => ms - batDau > NHIP_HET_GIAY * 1000;

/** Đang chờ đổi sang `ho` từ lúc nào → { ho, tu_luc, qua_tran }. `now` = giờ VN của lần gọi (getNow). */
function dangCho(ho, now, ms = Date.now()) {
  const n = nho();
  if (!n.cho || n.cho.ho !== ho) n.cho = { ho, tu: ms, luc: now };
  return { ho, tu_luc: n.cho.luc, qua_tran: ms - n.cho.tu >= CHO_DOI_HO_PHUT * 60000 };
}
const thoiCho = () => { nho().cho = null; };

module.exports = { NHIP_HET_GIAY, CHO_DOI_HO_PHUT, MAY_TOI_DA, TEN_MAY_DAI, khoiDong, ghi, coGioDo, duTuoi, dangCho, thoiCho };
