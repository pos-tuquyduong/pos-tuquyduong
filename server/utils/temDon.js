/**
 * TEM-LY-2 — phần của TEM LY mà chỉ máy chủ biết: gọi khách thế nào ("Chị Lan") và khách nhận ở đâu. Gắn vào hoá đơn của QUẦY (`hoa_don.tem`,
 * routes/hoaDon.js hoaDonCuaQuay) nên in qua trình duyệt, trạm in và tờ làm lại cùng một tem; bill trong App KH (dungHoaDon) không có khối này.
 * Tem dán ngoài ly, ai cũng đọc được → không bao giờ trả họ tên đầy đủ; bốn số cuối điện thoại chỉ ở đơn giao (shipper đối chiếu người nhận).
 */
const { queryOne } = require('../database');
const { XUNG_HO, TEN_MAC_DINH, tachXung } = require('../thong_bao/loiGoi');

const GOI_TOI_DA = 24;   // ký tự — dài hơn thì chỉ giữ chữ cuối của tên
const HO = new Set('nguyễn trần lê phạm hoàng huỳnh phan vũ võ đặng bùi đỗ hồ ngô dương lý'.split(' '));
const LOT = new Set(['thị', 'văn']);
const TO_CHUC = /^(công ty|cty|văn phòng|vp|cửa hàng|quán|nhà hàng|shop|trường|bệnh viện)(\s|$)/i;   // không phải tên người → không xưng hô, không cắt họ
const hoaDau = (x) => x.charAt(0).toUpperCase() + x.slice(1);

/**
 * Tên lưu ở quầy + mã xưng hô (pos_customers.xung_ho) → "Chị Lan". Bỏ họ + "Thị" / "Văn", giữ tối đa hai chữ tên ("Anh Minh Tuấn"); "Lan Anh" giữ nguyên
 * (chữ đầu không phải họ thường gặp) để không thành "Chị Anh". Chưa có xưng hô → "Bạn …" (chủ quán 02.01.2027, G2). Khách lẻ / không có chữ → ''.
 */
function goiTrenTem(tenTho, ma) {
  let ten = String(tenTho || '').normalize('NFC').replace(/\([^)]*\)?/g, ' ').replace(/[^\p{L}\p{N}\s.'-]/gu, ' ').replace(/\s+/g, ' ').trim();
  if (!/\p{L}/u.test(ten) || TEN_MAC_DINH.has(ten.toLowerCase())) return '';
  if (TO_CHUC.test(ten)) return [...ten].length > GOI_TOI_DA ? [...ten].slice(0, GOI_TOI_DA - 1).join('') + '…' : ten;
  if (ten === ten.toUpperCase() || ten === ten.toLowerCase()) ten = ten.toLowerCase().split(' ').map(hoaDau).join(' ');
  const { xung, rieng } = tachXung(ten, ma);
  let chu = rieng.split(' ');
  if (chu.length > 2 || (chu.length === 2 && HO.has(chu[0].toLowerCase()))) chu.shift();
  chu = chu.filter((x, i) => i === chu.length - 1 || !LOT.has(x.toLowerCase())).slice(-2);
  const goi = `${hoaDau(xung || XUNG_HO.ban)} ${chu.map(hoaDau).join(' ')}`;
  return [...goi].length > GOI_TOI_DA ? `${hoaDau(xung || XUNG_HO.ban)} ${[...chu.at(-1)].slice(0, GOI_TOI_DA - 5).join('')}` : goi;
}

const so10 = (s) => String(s || '').replace(/\D/g, '');

/** Đơn (dòng pos_orders) + hoá đơn đã dựng → { goi, nhan: 'quay' | 'app' | 'giao' | 'san', san?, duoi_sdt? }. Hỏng thì { goi: '', nhan: null }: tem vẫn in đủ món. */
async function temCuaDon(o, hd) {
  try {
    if (hd.kenh) return { goi: goiTrenTem(hd.kenh.ten_khach, null), nhan: 'san', san: hd.kenh.ten };
    const giao = hd.giao || null;
    const ten = giao ? giao.nguoi_nhan || o.customer_name : o.customer_name;
    const chinhKhach = !giao || !so10(giao.sdt) || so10(giao.sdt) === so10(o.customer_phone);   // giao cho người khác → không lấy xưng hô của người đặt
    const kh = o.customer_phone && chinhKhach ? await queryOne('SELECT xung_ho FROM pos_customers WHERE phone = ?', [o.customer_phone]) : null;
    return { goi: goiTrenTem(ten, kh?.xung_ho), nhan: giao ? 'giao' : /-APP\d+$/.test(o.code || '') ? 'app' : 'quay',
      ...(giao && so10(giao.sdt || o.customer_phone) ? { duoi_sdt: so10(giao.sdt || o.customer_phone).slice(-4) } : {}) };
  } catch (e) {
    console.error('temCuaDon:', e.message);   // tên trên tem không đáng làm hỏng hoá đơn / việc in
    return { goi: '', nhan: null };
  }
}

module.exports = { goiTrenTem, temCuaDon };
