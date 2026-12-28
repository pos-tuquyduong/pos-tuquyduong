/**
 * THUE-MAU-1 — nhịp chốt sổ doanh thu (khuôn nd/hen.js): chạy lúc khởi động (máy vừa thức → chốt bù) rồi mỗi NHIP_MS. Đã chốt đủ thì mỗi nhịp chỉ là vài câu
 * đọc nhẹ (danh sách hộ + tháng chốt cuối của từng hộ). Lỗi chỉ ghi log: nhịp sau chạy lại, và mở màn Thuế cũng chốt bù — quầy không bị ảnh hưởng.
 */
const csdl = require('../database');
const { chotBu } = require('./soThue');

const NHIP_MS = 10 * 60 * 1000;

async function chayNhip() {
  try {
    const n = await chotBu(csdl);
    if (n) console.log(`🧾 Sổ doanh thu: vừa chốt ${n} sổ tháng`);
  } catch (e) {
    console.error('Chốt sổ doanh thu: lỗi nhịp —', e && e.message);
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
