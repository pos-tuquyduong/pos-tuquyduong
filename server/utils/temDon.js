/**
 * TEM-LY-2 — phần của TEM LY mà chỉ máy chủ biết: gọi khách thế nào ("Chị Lan") và khách nhận ở đâu. Gắn vào hoá đơn của QUẦY (`hoa_don.tem`,
 * routes/hoaDon.js hoaDonCuaQuay) nên in qua trình duyệt, trạm in và tờ làm lại cùng một tem; bill trong App KH (dungHoaDon) không có khối này.
 * Tem dán ngoài ly, ai cũng đọc được → không bao giờ trả họ tên đầy đủ; bốn số cuối điện thoại chỉ ở đơn giao (shipper đối chiếu người nhận).
 */
const { queryOne } = require('../database');
const { XUNG_HO, tachXung } = require('../thong_bao/loiGoi');

const GOI_TOI_DA = 24;   // ký tự — dài hơn thì chỉ giữ chữ cuối của tên
const boDau = (x) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
// Họ đứng đầu tên thì không in. Họ hay làm tên đệm / tên gọi (Mai, Hà, Thái, Châu, Kim…) KHÔNG kê: thà in "Chị Mai Lan" còn hơn gọi sai tên.
const HO = new Set(('nguyễn trần lê phạm hoàng huỳnh phan vũ võ đặng bùi đỗ hồ ngô dương lý đinh trịnh đoàn lương trương đào cao lưu tạ phùng tô từ vương tống quách nghiêm khuất kiều lại doãn đàm thân chử '
  + 'triệu hứa mạc văn cù viên ninh giáp khổng la lâm').split(' '));
const HO_TRUOC_SAU = new Set('nguyễn trần phạm huỳnh đặng bùi đỗ ngô'.split(' '));   // không ai đặt làm tên gọi → đứng CUỐI ("Lan Anh Nguyễn") cũng là họ
const LOT = new Set(['thị', 'văn']);
const HO_TRON = new Set([...HO].map(boDau)), TRUOC_SAU_TRON = new Set([...HO_TRUOC_SAU].map(boDau)), LOT_TRON = new Set([...LOT].map(boDau));
const TO_CHUC = /^(công ty|cty|văn phòng|vp|cửa hàng|quán|nhà hàng|nhà thuốc|khách sạn|shop|spa|bệnh viện|trường (mầm non|mẫu giáo|tiểu học|trung học|thcs|thpt|đại học|cao đẳng|học|quốc tế))(\s|$)/i;   // không phải tên người
// Danh xưng hay gõ sẵn ở quầy, ngoài bảy xưng hô của App (thong_bao/loiGoi.js) — chỉ tem dùng.
const DANH = [[/^(bác sĩ|bác sỹ|bs\.?|dr\.?)\s+/i, 'Bác sĩ'], [/^(ông|bà|dì|cậu|mợ|thím|dượng|thầy|mẹ|bố|ba|má|bé|cháu|sếp)\s+/i, null]];
const GHI_CHU = new Set('tầng lầu phòng nhà toà tòa ngõ ngách số kế lễ bên ở cty công chung khu quận phường đường cạnh gần'.split(' '));   // chữ mở đầu ghi chú vị trí / việc làm sau tên
const hoaDau = (x) => x.charAt(0).toUpperCase() + x.slice(1);
const laHoa = (x) => x.charAt(0) !== x.charAt(0).toLowerCase();

/** Bỏ phần không phải tên: trong ngoặc, sau dấu "-" "," "/", số điện thoại, ghi chú ("Lan nhà thuốc", "Lan tầng 3"). Nhân viên hay gõ thêm vào ô tên. */
function chiConTen(tho) {
  const s = String(tho || '').normalize('NFC').replace(/\([^)]*\)?/g, ' ').split(/\s[-–—]+\s*|[,;/|:]/).find((x) => /\p{L}/u.test(x)) || '';
  const ten = s.replace(/[^\p{L}\p{N}\s.'-]/gu, ' ').replace(/\s+/g, ' ').trim();
  if (TO_CHUC.test(ten)) return ten.replace(/\d[\d .-]{4,}/g, ' ').replace(/\s+/g, ' ').trim();
  const chu = ten.split(' ').filter((x, i, ds) => !/\d/.test(x) || ds.slice(0, i).some((y) => /\p{L}/u.test(y)));
  const het = chu.findIndex((x, i) => /\d/.test(x) || (i > 0 && (GHI_CHU.has(x.toLowerCase()) || (!laHoa(x) && laHoa(chu[i - 1]) && !(i === 1 && DANH.some(([m]) => m.test(`${chu[0]} ${x} `)))))));
  return (het < 0 ? chu : chu.slice(0, het)).join(' ');
}

/**
 * Tên lưu ở quầy + mã xưng hô (pos_customers.xung_ho) → "Chị Lan". Bỏ họ + "Thị" / "Văn", giữ tối đa hai chữ tên ("Anh Minh Tuấn"); "Lan Anh" giữ nguyên.
 * Chưa có xưng hô → "Bạn …" (chủ quán 02.01.2027, G2). Khách lẻ / "Khách mới" / chỉ có xưng hô / không có chữ → ''.
 */
function goiTrenTem(tenTho, ma) {
  let ten = chiConTen(tenTho);
  if (!/\p{L}/u.test(ten)) return '';
  if (TO_CHUC.test(ten)) return [...ten].length > GOI_TOI_DA ? [...ten].slice(0, GOI_TOI_DA - 1).join('') + '…' : ten;
  if (/^khách(\s|$)/i.test(ten)) return '';   // tên máy tự đặt ("Khách", "Khách lẻ") lẫn "Khách mới" nhân viên gõ
  if (ten === ten.toUpperCase() || ten === ten.toLowerCase()) ten = ten.toLowerCase().split(' ').map(hoaDau).join(' ');
  const danh = DANH.find(([m]) => m.test(ten));
  const { xung, rieng } = danh ? { xung: danh[1] || ten.split(' ')[0], rieng: ten.replace(danh[0], '') } : tachXung(ten, ma);
  const laXungHo = (x) => Object.values(XUNG_HO).some((y) => y.toLowerCase() === x.toLowerCase());
  if (!rieng.includes(' ') && laXungHo(rieng) && (!xung || xung.toLowerCase() === rieng.toLowerCase())) return '';   // ô tên chỉ gõ "Anh" / "Chị"
  const tron = ten === ten.normalize('NFD') && !/đ/i.test(ten);   // gõ không dấu ("Nguyen Van Nam") → so họ không dấu
  const co = (tap, tapTron, x) => (tron ? tapTron.has(boDau(x)) : tap.has(x.toLowerCase()));
  let chu = rieng.split(' ');
  const lot = chu.findLastIndex((x, i) => i < chu.length - 1 && co(LOT, LOT_TRON, x));
  if (lot >= 0) chu = chu.slice(lot + 1);   // trước "Thị" / "Văn" luôn là họ, kể cả họ không kê ở trên ("Mai Thị Lan")
  else if (chu.length > 1 && co(HO_TRUOC_SAU, TRUOC_SAU_TRON, chu.at(-1)) && !co(HO, HO_TRON, chu[0])) chu.pop();
  else if (chu.length > 2 ? co(HO, HO_TRON, chu[0]) || chu.length > 3 : chu.length === 2 && co(HO, HO_TRON, chu[0]) && !laXungHo(chu[1])) chu.shift();   // "Hoàng Anh" giữ đủ: "Anh Hoàng Anh", không "Anh Anh"
  chu = chu.slice(-2);
  const dau = hoaDau(xung || XUNG_HO.ban);
  const goi = `${dau} ${chu.map(hoaDau).join(' ')}`;
  return [...goi].length > GOI_TOI_DA ? `${dau} ${[...chu.at(-1)].slice(0, GOI_TOI_DA - 7).join('')}` : goi;
}

const chuCuoi = (x) => boDau(chiConTen(x)).split(' ').pop();
const so10 = (s) => String(s || '').replace(/\D/g, '');

/** Đơn (dòng pos_orders) + hoá đơn đã dựng → { goi, nhan: 'quay' | 'app' | 'giao' | 'san', san?, duoi_sdt? }. Hỏng thì { goi: '', nhan: null }: tem vẫn in đủ món. */
async function temCuaDon(o, hd) {
  try {
    if (hd.kenh) return { goi: goiTrenTem(hd.kenh.ten_khach, null), nhan: 'san', san: hd.kenh.ten };
    const giao = hd.giao || null;
    const ten = giao ? giao.nguoi_nhan || o.customer_name : o.customer_name;
    // giao cho người khác (khác số, hoặc cùng số mà khác tên gọi) → không lấy xưng hô của người đặt
    const chinhKhach = !giao || ((!so10(giao.sdt) || so10(giao.sdt) === so10(o.customer_phone)) && chuCuoi(ten) === chuCuoi(o.customer_name));
    const kh = o.customer_phone && chinhKhach ? await queryOne('SELECT xung_ho FROM pos_customers WHERE phone = ?', [o.customer_phone]) : null;
    return { goi: goiTrenTem(ten, kh?.xung_ho), nhan: giao ? 'giao' : /-APP\d+$/.test(o.code || '') ? 'app' : 'quay',
      ...(giao && so10(giao.sdt || o.customer_phone) ? { duoi_sdt: so10(giao.sdt || o.customer_phone).slice(-4) } : {}) };
  } catch (e) {
    console.error('temCuaDon:', e.message);   // tên trên tem không đáng làm hỏng hoá đơn / việc in
    return { goi: '', nhan: null };
  }
}

module.exports = { goiTrenTem, temCuaDon };
