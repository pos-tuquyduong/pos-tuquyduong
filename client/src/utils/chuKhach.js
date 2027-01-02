/**
 * CHU-KHACH-1 — danh mục MỘT NGUỒN của chữ POS in / gửi cho KHÁCH (đợt 1). HÀM THUẦN: không React, không mạng, không đồng hồ.
 * Quầy import thẳng (hoaDon.js, inPhieu.js, màn Cài đặt › Chữ gửi khách); máy chủ nạp CHÍNH file này bằng import() (server/utils/chuKhach.js — khuôn
 * dongHoaDon.js), nên luật ô, mặc định, thẻ cho phép chỉ viết một lần. Lưu ở pos_settings, khoá `chu_khach_<khoá>`; thiếu / chỉ khoảng trắng → mặc định.
 * Mặc định = ĐÚNG chữ đang chạy trước việc này (bài thử cong_cu/thu_CHUKHACH1.js so BẰNG với chữ viết tay).
 * Chữ đã có ô sửa ở màn khác (In bill & tem, Màn khách, Thông báo, Đánh giá Google) KHÔNG nằm ở đây — `NHOM_CHU_KHACH[].da_co` trỏ tới màn đó.
 */

export const TIEN_TO_CHU_KHACH = 'chu_khach_';
// MỐC DỮ LIỆU, không phải chữ in: tên máy chủ GHI vào đơn khi khách không có tên (orders.js, routes/hoaDon.js) — bill so với mốc này rồi in chữ `khach_le`.
export const TEN_KHACH_LE_LUU = 'Khách lẻ';
const BILL = 42;   // ký tự / dòng giấy 58 mm — cùng số với GIOI_HAN_CHU của hoaDon.js
const MAN = 40;
const c = (khoa, nhom, nhan, mac_dinh, tran, the = [], bat_buoc = []) => ({ khoa, nhom, nhan, mac_dinh, tran, the, bat_buoc });

export const CHU_KHACH = [
  c('khach_le', 'Hoá đơn', 'Tên dòng khách khi khách lẻ', 'Khách lẻ', BILL),
  c('quy_khach', 'Hoá đơn', 'Chữ thay {ten_khach} khi khách lẻ (bill + tem)', 'quý khách', 20),
  c('dot', 'Hoá đơn', 'Dòng giảm đợt giảm giá', 'Ưu đãi {ten}', BILL, ['ten'], ['ten']),   // GIAM-DOT-1: {ten} = tên đợt lúc bán
  c('voucher', 'Hoá đơn', 'Dòng giảm voucher', 'Voucher {ma}', BILL, ['ma'], ['ma']),
  c('ma_ahamove', 'Hoá đơn', 'Dòng giảm mã Ahamove', 'Mã Ahamove', BILL),
  c('giam_ship', 'Hoá đơn', 'Dòng giảm phí giao (voucher)', 'Giảm phí giao', BILL),
  c('ma_gd', 'Hoá đơn', 'Nhãn mã giao dịch ngân hàng', 'Mã GD', BILL),
  c('giao_hang', 'Hoá đơn', 'Dòng địa chỉ đơn giao', 'GIAO HÀNG: {dia_chi}', BILL, ['dia_chi'], ['dia_chi']),
  c('tem_ly', 'Tem ly', 'Số ly của đơn', 'Ly {so}', 12, ['so'], ['so']),   // TEM-LY-2: {so} = "2/3"
  c('tem_quay', 'Tem ly', 'Đơn bán tại quầy', 'Tại quầy', 20),
  c('tem_app', 'Tem ly', 'Đơn App khách tự lấy', 'App, tự lấy', 20),
  c('tem_giao', 'Tem ly', 'Đơn giao hàng', 'Giao hàng', 20),
  c('tem_lan', 'Tem ly', 'Số lần trên tem in lại (sau "IN LẠI · ")', 'LẦN {lan}', 20, ['lan'], ['lan']),
  c('ck', 'Chuyển khoản', 'Nội dung chuyển khoản trong QR', '{ma}', 25, ['ma'], ['ma']),
  c('mk_gio_vang', 'Màn khách', 'Dòng giảm Giờ vàng', 'Giờ vàng', MAN),
  c('mk_dot', 'Màn khách', 'Dòng giảm đợt giảm giá', 'Ưu đãi {ten}', MAN, ['ten'], ['ten']),
  c('mk_hang', 'Màn khách', 'Dòng giảm giá hạng', 'Hạng {hang}', MAN, ['hang']),
  c('mk_hang_chung', 'Màn khách', 'Dòng giảm giá hạng (không rõ tên hạng)', 'Hạng thành viên', MAN),
  c('mk_uu_dai', 'Màn khách', 'Dòng giảm không có mã', 'Ưu đãi', MAN),
  c('mk_ma', 'Màn khách', 'Dòng giảm theo mã', 'Mã {ma}', MAN, ['ma']),
  c('mk_voucher', 'Màn khách', 'Dòng voucher (không hiện mã)', 'Voucher giảm {muc}', MAN, ['muc']),
  c('mk_voucher_ship', 'Màn khách', 'Dòng voucher phí giao', 'Voucher giảm phí giao {muc}', MAN, ['muc']),
];

// Sáu nhóm theo nơi khách thấy. da_co: chữ của nhóm đã sửa được ở màn khác (không làm lại ở đây).
const IN_BILL = { ten: 'In bill & tem', to: '/invoice-settings' };
export const NHOM_CHU_KHACH = [
  { ten: 'Hoá đơn', da_co: IN_BILL }, { ten: 'Tem ly', da_co: IN_BILL }, { ten: 'Chuyển khoản' },
  { ten: 'Màn khách', da_co: { ten: 'Màn khách (trang chữ)', to: '/settings?the=manKhach' } },
  { ten: 'Thông báo', da_co: { ten: 'App khách hàng › tin "Đơn đã sẵn sàng"', to: '/settings?the=appKh' } },
  { ten: 'Đánh giá Google', da_co: { ten: 'Đánh giá Google › câu mời', to: '/settings?the=danhGia' } },
];

const MUC = Object.fromEntries(CHU_KHACH.map((m) => [m.khoa, m]));
export const mucChu = (khoa) => (Object.prototype.hasOwnProperty.call(MUC, khoa) ? MUC[khoa] : null);
const THE = /\{([a-z_]+)\}/g;

/** Chữ đang dùng của một khoá: cài đặt (đã bỏ khoảng trắng hai đầu) hoặc mặc định. */
export function chuKhach(settings, khoa) {
  const v = String(settings?.[TIEN_TO_CHU_KHACH + khoa] ?? '').trim();
  return v || mucChu(khoa)?.mac_dinh || '';
}

/** Điền thẻ {x} bằng bien[x] (thiếu → rỗng), bỏ khoảng trắng hai đầu. */
export const dienThe = (mau, bien = {}) => String(mau ?? '').replace(THE, (_, x) => String(bien[x] ?? '')).trim();
export const chuDien = (settings, khoa, bien) => dienThe(chuKhach(settings, khoa), bien);

// Nội dung CK: chuỗi chuẩn TQD<MMM><DD> <HD|APP><4 số> (máy chủ helpers.noiDungCk) — quầy HD dài 15, App APP dài 16; webhook đọc ngược bằng sepay.docNoiDung.
// Trần tính theo mã DÀI NHẤT (App 16). Đợt 1 chỉ QR quầy (HD 15) dùng mẫu — QR App giữ chuỗi chuẩn (giuCho.js, /api/kh không đổi) — nên trần chặt
// hơn 1 ký tự; GIỮ 16 cho đợt 2 (mở mẫu cho QR App): mẫu đã lưu khi đó vẫn đúng trần, không phải kiểm lại.
const DAI_MA_CK = 16;
/** Độ dài nội dung CK SAU khi điền mã dài nhất — luật trần và ô đếm trên màn dùng chung. */
export const daiCk = (mau) => dienThe(mau, { ma: 'X'.repeat(DAI_MA_CK) }).length;
/** LUẬT NGÂN HÀNG của mẫu CK: ngoài thẻ {ma} chỉ A–Z 0–9 dấu cách (không dấu, không ký tự lạ); dài ≤ trần SAU khi điền mã (VietQR 62/08).
 *  Luật ĐỐI SOÁT (webhook đọc ngược ra đúng mã — vd chữ số dính sau {ma}) nằm ở máy chủ: server/utils/chuKhach.js docNguocDung. */
export const dungLuatCk = (mau) => /^[A-Z0-9 ]*$/.test(String(mau).replace(/\{ma\}/g, ''))
  && daiCk(mau) <= MUC.ck.tran;

/** Kiểm thân sửa { khoá: chữ }: null = hợp lệ; không thì { code, error } (lời cho người dùng). Ô trống = về mặc định (hợp lệ). */
export function kiemChuKhach(chu) {
  if (!chu || typeof chu !== 'object' || Array.isArray(chu)) return { code: 'CHU_SAI', error: 'Thiếu danh sách chữ' };
  for (const [khoa, v] of Object.entries(chu)) {
    const m = mucChu(khoa);
    if (!m) return { code: 'KHOA_LA', error: `Không có ô chữ "${khoa}"` };
    if (typeof v !== 'string') return { code: 'CHU_SAI', error: `${m.nhan}: phải là chữ` };
    const t = v.trim();
    if (!t) continue;
    const the = [...t.matchAll(THE)].map((x) => x[1]);
    const la = the.find((x) => !m.the.includes(x));
    if (la || /[{}]/.test(t.replace(THE, ''))) return { code: 'THE_LA', error: `${m.nhan}: thẻ không dùng được${la ? ` {${la}}` : ''} — chỉ được ${m.the.map((x) => `{${x}}`).join(' ') || 'không thẻ nào'}` };
    const thieu = m.bat_buoc.find((x) => !the.includes(x));
    if (thieu) return { code: 'THIEU_THE', error: `${m.nhan}: phải có {${thieu}}` };
    if (khoa === 'ck') {
      if (!dungLuatCk(t)) return { code: 'CK_SAI_LUAT', error: `Nội dung chuyển khoản: chỉ chữ IN HOA không dấu, số, dấu cách; tối đa ${m.tran} ký tự sau khi điền mã (mã dài ${DAI_MA_CK})` };
    } else if ([...t].length > m.tran) return { code: 'QUA_DAI', error: `${m.nhan}: tối đa ${m.tran} ký tự` };
  }
  return null;
}

/** Nội dung CK trong QR: mẫu đã điền chuỗi chuẩn; mẫu trong kho sai luật (ghi lách cửa) → chuỗi chuẩn (đối soát không lệch). */
export function dienCk(settings, chuan) {
  const mau = chuKhach(settings, 'ck');
  return dungLuatCk(mau) ? dienThe(mau, { ma: chuan }) : chuan;
}
