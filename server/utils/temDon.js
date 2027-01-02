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
const HO_TRON = new Set([...HO].map(boDau)), TRUOC_SAU_TRON = new Set(['nguyen', 'pham', 'huynh']), LOT_TRON = new Set([...LOT].map(boDau));
const TO_CHUC = /^(công ty|cty|văn phòng|vp|cửa hàng|quán|nhà hàng|nhà thuốc|khách sạn|shop|spa|bệnh viện|trường (mầm non|mẫu giáo|tiểu học|trung học|thcs|thpt|đại học|cao đẳng|học|quốc tế))(\s|$)/i;   // không phải tên người
// Danh xưng hay gõ sẵn ở quầy, ngoài bảy xưng hô của App (thong_bao/loiGoi.js) — chỉ tem dùng.
const DANH = [[/^(bác sĩ|bác sỹ|bs\.?|dr\.?)\s+/i, 'Bác sĩ'], [/^(ông|bà|dì|cậu|mợ|thím|dượng|thầy|mẹ|bố|ba|má|bé|cháu|sếp)\s+/i, null]];
// Ghi chú nhân viên hay gõ sau tên — CHỈ cụm chắc chắn không phải tên người ("Công", "Chung", "Đường" là tên thật nên không kê chữ đơn).
const GHI_CHU = /\s(nhà thuốc|kế toán|lễ tân|bảo vệ|công ty|cty|công an|vp|chung cư|toà nhà|tòa nhà|cơ quan|ngân hàng|hàng xóm|giáo viên|nhân viên|khách quen|đối diện|zalo|sđt|đt|(?:văn phòng|bán|tầng|lầu)(?=\s)|spa|shop)(\s.*)?$/i;
const VI_TRI = new Set('phòng p số nhà toà tòa khu lô căn ngõ ngách bàn lớp quận kiot'.split(' '));   // chỉ là ghi chú khi đứng ngay trước con số ("phòng 302")
const hoaDau = (x) => x.charAt(0).toUpperCase() + x.slice(1);

/** Bỏ phần không phải tên: trong ngoặc, sau dấu "-" "," "/", số điện thoại, ghi chú ("Lan nhà thuốc", "Lan tầng 3"). Nhân viên hay gõ thêm vào ô tên. */
function chiConTen(tho) {
  const s = String(tho || '').normalize('NFKC').replace(/\([^)]*\)?/g, ' ').replace(/\+?\d[\d ._-]{6,}/g, ' ').split(/\s[-–—]+\s*|[,;/|:]/).find((x) => /\p{L}/u.test(x)) || '';
  const ten = s.replace(/[^\p{L}\p{N}\s.'-]/gu, ' ').replace(/\s+/g, ' ').replace(/^[\d .-]+|[ .-]+$/g, '').trim();
  if (TO_CHUC.test(ten)) return ten;
  const chu = ten.replace(GHI_CHU, '').split(' ');
  let het = chu.findIndex((x) => /\d/.test(x));
  if (het > 1 && VI_TRI.has(chu[het - 1].toLowerCase())) het--;
  const con = het < 0 ? chu : chu.slice(0, het);
  return het >= 0 && con.length === 1 && VI_TRI.has(con[0].toLowerCase()) ? '' : con.join(' ');   // "Phòng 302" không phải tên người
}

/**
 * Tên lưu ở quầy + mã xưng hô (pos_customers.xung_ho) → "Chị Lan". Bỏ họ + "Thị" / "Văn", giữ tối đa hai chữ tên ("Anh Minh Tuấn"); "Lan Anh" giữ nguyên.
 * Chưa có xưng hô → "Bạn …" (chủ quán 02.01.2027, G2). Khách lẻ / "Khách mới" / chỉ có xưng hô / không có chữ → ''.
 */
function goiTrenTem(tenTho, ma) {
  let ten = chiConTen(tenTho);
  if (!/\p{L}/u.test(ten)) return '';
  if (TO_CHUC.test(ten)) return [...ten].length > GOI_TOI_DA ? [...ten].slice(0, GOI_TOI_DA - 1).join('') + '…' : ten;
  if (/^kh[áa]ch(\s|$)/i.test(ten)) return '';   // tên máy tự đặt ("Khách", "Khách lẻ") lẫn "Khách mới" nhân viên gõ
  if (ten === ten.toUpperCase() || ten === ten.toLowerCase()) ten = ten.toLowerCase().split(' ').map(hoaDau).join(' ');
  const danh = DANH.find(([m]) => m.test(ten));
  const { xung, rieng } = danh ? { xung: danh[1] || ten.split(' ')[0], rieng: ten.replace(danh[0], '') } : tachXung(ten, ma);
  const laXungHo = (x) => Object.values(XUNG_HO).some((y) => y.toLowerCase() === x.toLowerCase());
  if (!rieng.includes(' ') && laXungHo(rieng) && (!xung || xung.toLowerCase() === rieng.toLowerCase())) return '';   // ô tên chỉ gõ "Anh" / "Chị"
  const tron = ten === ten.normalize('NFD') && !/đ/i.test(ten);   // gõ không dấu ("Nguyen Van Nam") → so họ không dấu
  const co = (tap, tapTron, x) => (tron ? tapTron.has(boDau(x)) : tap.has(x.toLowerCase()));
  let chu = rieng.split(' ');
  const lot = chu.findLastIndex((x, i) => i < chu.length - 1 && co(LOT, LOT_TRON, x) && (i > 0 || boDau(x) === 'thi'));
  if (lot >= 0) chu = chu.slice(lot + 1);   // trước "Thị" / "Văn" luôn là họ, kể cả họ không kê ở trên ("Mai Thị Lan"); "Van Anh" giữ đủ
  else if (chu.length > 1 && co(HO_TRUOC_SAU, TRUOC_SAU_TRON, chu.at(-1)) && !co(chu.length > 2 ? HO : HO_TRUOC_SAU, chu.length > 2 ? HO_TRON : TRUOC_SAU_TRON, chu[0])) chu.pop();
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
